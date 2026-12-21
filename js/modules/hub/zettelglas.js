// Zettelglas: hebt alle Sätze auf, die von der Pinnwand verschwunden sind (Seite #/zettelglas).
// Ziehen = zufälliger Zettel. Startseite: ab und zu taucht ein älterer Zettel der anderen Person wieder auf.

import { registerModule } from '../../core/registry.js';
import { on } from '../../core/events.js';
import { h, icon, pageHeader, emptyState, confirmDialog, toast } from '../../core/ui.js';
import { archiveBoard, jarNotes, noteColors, sizeCls, isMine, deleteZettel } from './zettel-store.js';

const MIN_AGE = 7 * 864e5;     // so alt muss ein Zettel sein, um auf der Startseite wieder aufzutauchen
const EVERY = 3;               // etwa jeden dritten Tag

const fullDate = (ts) => new Date(ts).toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' });

function ago(ts) {
  const days = Math.round((Date.now() - ts) / 864e5);
  if (days < 14) return `vor ${days} Tagen`;
  if (days < 60) return `vor ${Math.round(days / 7)} Wochen`;
  if (days < 345) return `vor ${Math.round(days / 30.4)} Monaten`;
  const y = Math.max(1, Math.round(days / 365));
  return y === 1 ? 'vor einem Jahr' : `vor ${y} Jahren`;
}

function paper(n, colors, { cls = '', kicker, onDelete } = {}) {
  return h('article', { class: 'pin-note ' + cls, style: colors(n.author) },
    kicker ? h('span', { class: 'pin-new' }, kicker) : null,
    h('p', { class: 'pin-text' + sizeCls(n.text) }, n.text),
    h('div', { class: 'pin-meta' },
      h('span', { class: 'pin-from' }, isMine(n) ? 'Von dir' : n.author || 'Jemand'), h('span', null, fullDate(n.createdAt)),
      onDelete ? h('button', { class: 'icon-btn small pin-del', type: 'button', 'aria-label': 'Zettel endgültig löschen', onclick: onDelete }, icon('x', 16)) : null));
}

/** Glas mit gefalteten Zetteln in den Farben der Personen; füllt sich mit der Zeit. */
function jar(list, colors) {
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); return e; };
  const svg = el('svg', { viewBox: '0 0 200 220', class: 'jar', 'aria-hidden': 'true' });
  svg.append(el('path', { class: 'jar-glass', d: 'M52 42 C52 56 26 58 26 84 V182 Q26 208 52 208 H148 Q174 208 174 182 V84 C174 58 148 56 148 42 Z' }));
  const slips = el('g', { class: 'jar-slips' });
  list.slice(0, 30).forEach((n, i) => {
    const row = Math.floor(i / 5); const col = i % 5;
    const x = 38 + col * 25 + (row % 2 ? 5 : -2); const y = 184 - row * 19 + ((i * 7) % 5);
    const g = el('g', { transform: `translate(${x} ${y}) rotate(${((i * 47) % 50) - 25} 13 8)`, style: colors(n.author) });
    g.append(el('rect', { class: 'slip', width: 27, height: 17, rx: 2 }), el('path', { class: 'slip-fold', d: 'M0 2 L13.5 10 L27 2' }));
    slips.append(g);
  });
  svg.append(slips,
    el('path', { class: 'jar-shine', d: 'M40 92 V170' }),
    el('rect', { class: 'jar-lid', x: 44, y: 18, width: 112, height: 24, rx: 6 }));
  return svg;
}

let bag = [];   // gemischt; erst wenn alle dran waren, geht es von vorn los
function draw(list) {
  bag = bag.filter((id) => list.some((n) => n.id === id));
  if (!bag.length) {
    bag = list.map((n) => n.id);
    for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; }
  }
  const id = bag.pop();
  return list.find((n) => n.id === id);
}

async function render(el, ctx) {
  await archiveBoard();
  const list = await jarNotes();
  const colors = await noteColors();
  el.append(pageHeader('Zettelglas', {
    eyebrow: list.length === 1 ? 'Ein Zettel' : list.length ? `${list.length} Zettel` : 'Eure Sätze',
    actions: h('a', { class: 'icon-btn', href: '#/home', 'aria-label': 'Zurück' }, icon('x')),
  }));

  const glass = jar(list, colors);
  if (!list.length) {
    el.append(h('div', { class: 'jar-stage' }, glass),
      emptyState('Noch leer. Sobald ein neuer Zettel einen alten von der Pinnwand ablöst, landet der alte hier.', h('a', { class: 'btn', href: '#/home' }, 'Zur Pinnwand')));
    return;
  }

  const out = h('div', { class: 'jar-out', 'aria-live': 'polite' });
  const btn = h('button', { class: 'btn btn-primary', type: 'button' }, 'Zettel ziehen');
  const pull = () => {
    glass.classList.remove('shake'); void glass.getBoundingClientRect(); glass.classList.add('shake');
    out.replaceChildren(paper(draw(list), colors, { cls: 'drawn' }));
    btn.textContent = 'Noch einen ziehen';
  };
  btn.addEventListener('click', pull);
  el.append(h('div', { class: 'jar-stage' }, h('button', { class: 'jar-btn', type: 'button', 'aria-label': 'Zettel aus dem Glas ziehen', onclick: pull }, glass), btn), out);

  let month = '';
  const all = h('section', { class: 'jar-list', 'aria-label': 'Alle Zettel' });
  for (const n of list) {
    const m = new Date(n.createdAt).toLocaleDateString('de-DE', { month: 'long', year: 'numeric' });
    if (m !== month) { month = m; all.append(h('h2', null, m)); }
    all.append(paper(n, colors, {
      cls: 'flat',
      onDelete: async () => {
        if (!(await confirmDialog('Diesen Zettel endgültig löschen? Er verschwindet auch auf dem anderen Handy.', { okLabel: 'Löschen', danger: true }))) return;
        await deleteZettel(n); toast('Zettel gelöscht'); ctx.refresh();
      },
    }));
  }
  el.append(all);
}

/** Startseite: Zettel der anderen Person von genau vor einem Jahr, sonst etwa jeden dritten Tag ein zufälliger älterer. */
async function homeFirst() {
  const now = new Date();
  const old = (await jarNotes()).filter((n) => !isMine(n) && Date.now() - n.createdAt > MIN_AGE);
  if (!old.length) return null;
  const sameDay = old.find((n) => { const d = new Date(n.createdAt); return d.getDate() === now.getDate() && d.getMonth() === now.getMonth() && d.getFullYear() < now.getFullYear(); });
  const day = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 864e5);
  if (!sameDay && day % EVERY) return null;
  old.sort((a, b) => a.id.localeCompare(b.id));
  const n = sameDay || old[(Math.imul(day, 2654435761) >>> 0) % old.length];
  const colors = await noteColors();
  return h('a', { class: 'jar-memory', href: '#/zettelglas', style: colors(n.author) },
    h('span', { class: 'jar-memory-k' }, `Aus dem Zettelglas, ${ago(n.createdAt)}`),
    h('span', { class: 'jar-memory-t' }, n.text),
    h('span', { class: 'jar-memory-f' }, n.author || 'Jemand'));
}

on('teilen:import', () => archiveBoard());

registerModule({
  id: 'zettelglas',
  area: 'hub',
  title: 'Zettelglas',
  description: 'Alle Sätze von eurer Pinnwand, zum Wiederlesen',
  order: 6,
  homeFirst,
  launch: archiveBoard,
  routes: [{ path: '/zettelglas', render }],
});
