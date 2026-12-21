// Pinnwand ganz oben auf der Startseite: kurze, selbst geschriebene Sätze, mit denen ihr euch eine Freude macht.
// Zettel in Handschrift (fonts/caveat.woff2): der andere groß zuerst, der eigene kleiner darunter.
// Bewusst keine fertigen Sätze zum Antippen – nur wechselnde Denkanstöße als Platzhalter.
// Eine Nachricht pro Person: items kind 'notiz' {id:'notiz:u:<name>', text, author} – neue Nachricht ersetzt die alte;
// die alte bleibt im Zettelglas (zettel-store.js, zettelglas.js).
// Geteilt wie Filme, Löschen = {deleted:true}. (Ältere Einträge mit Zufalls-id werden beim Posten entfernt.)
// Neue Nachrichten anderer bekommen ein „neu“, bis du die Startseite gesehen hast (kv 'pinnwand:gesehen').

import { registerModule } from '../../core/registry.js';
import { on } from '../../core/events.js';
import { items, kv } from '../../core/db.js';
import { h, icon, toast, textarea, confirmDialog } from '../../core/ui.js';
import { me } from '../freizeit/filme-store.js';
import { ensureName, userKey } from '../fitness/ratings.js';
import { archive, boardNotes, deleteZettel, isMine, jarNotes, noteColors, sizeCls } from './zettel-store.js';
import { connection } from '../freizeit/verbindung.js';

const MAX_LEN = 280;
const SHOW = 5;

const noteId = (name) => 'notiz:u:' + userKey(name);

async function post(text) {
  const author = me();
  const id = noteId(author);
  const createdAt = Date.now();
  text = text.slice(0, MAX_LEN);
  for (const n of await items.all('notiz')) await archive(n);   // erst aufheben, dann ersetzen
  await archive({ text, author, createdAt });
  // ältere eigene Nachrichten (andere ids) wegräumen
  for (const n of await items.all('notiz')) {
    if (!n.deleted && n.id !== id && userKey(n.author) === userKey(author)) await remove(n);
  }
  // createdAt neu setzen: Zeitpunkt der aktuellen Nachricht (für „neu“ und die Zeitangabe)
  return items.put({ id, kind: 'notiz', text, author, updatedBy: author, createdAt });
}
async function remove(n) {
  await archive(n);
  await items.put({ id: n.id, kind: 'notiz', author: n.author, createdAt: n.createdAt, deleted: true, updatedBy: me() });
}

function when(ts) {
  const d = new Date(ts); const now = new Date();
  const mins = Math.round((now - d) / 60000);
  const time = d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
  if (mins < 1) return 'gerade eben';
  if (mins < 60) return `vor ${mins} Min.`;
  const day = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((day(now) - day(d)) / 864e5);
  if (diff === 0) return `heute ${time}`;
  if (diff === 1) return `gestern ${time}`;
  if (diff < 7) return `${d.toLocaleDateString('de-DE', { weekday: 'long' })} ${time}`;
  return d.toLocaleDateString('de-DE', { day: 'numeric', month: 'short' });
}

/** Denkanstöße – täglich ein anderer. */
const PROMPTS = [
  'Was magst du gerade besonders an uns?',
  'Worauf freust du dich mit mir?',
  'Welcher Moment war neulich schön?',
  'Wofür möchtest du Danke sagen?',
  'Was hat dich zuletzt zum Lachen gebracht?',
  'Was wünschst du mir für heute?',
  'Woran hast du heute gedacht?',
];
const prompt = () => { const d = new Date(); return PROMPTS[Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) % PROMPTS.length]; };

let current = null;      // angezeigte Pinnwand, für Live-Aktualisierung
let expanded = false;
let seenAtOpen = 0;      // Stand beim Öffnen der Startseite – „Neu für dich“ bleibt so lange stehen
let composing = false;   // Schreibzettel offen
let draft = '';          // bleibt erhalten, wenn man die Startseite kurz verlässt

async function buildCard() {
  const list = await boardNotes();
  const seen = seenAtOpen;
  const mine = me();
  const paired = Object.keys((await connection())?.partners || {}).length > 0;
  const hueOf = await noteColors();
  const kept = (await jarNotes()).length;

  const myNote = list.find(isMine);
  const others = list.filter((n) => !isMine(n));
  const shown = expanded ? others : others.slice(0, SHOW);

  const noteEl = (n) => {
    const own = isMine(n);
    const fresh = !own && (n.createdAt || 0) > seen;
    return h('article', { class: 'pin-note' + (own ? ' own' : '') + (fresh ? ' fresh' : ''), style: hueOf(n.author) },
      fresh ? h('span', { class: 'pin-new' }, 'Neu für dich') : null,
      h('p', { class: 'pin-text' + sizeCls(n.text) }, n.text),
      h('div', { class: 'pin-meta' },
        h('span', { class: 'pin-from' }, own ? 'Von dir' : n.author || 'Jemand'), h('span', null, when(n.createdAt)),
        h('button', {
          class: 'icon-btn small pin-del', type: 'button', 'aria-label': 'Zettel abnehmen',
          onclick: async () => {
            if (!own && !(await confirmDialog(`Zettel von ${n.author || 'jemandem'} abnehmen? Er bleibt im Zettelglas.`, { title: 'Zettel abnehmen', okLabel: 'Abnehmen' }))) return;
            await remove(n); refresh();
            toast('Liegt jetzt im Zettelglas', own ? { duration: 5000, action: 'Ganz löschen', onAction: async () => { await deleteZettel(n); refresh(); } } : {});
          },
        }, icon('x', 16))));
  };

  const compose = () => {
    const input = textarea({ value: draft, placeholder: prompt(), rows: 3 });
    input.className = 'pin-input';
    input.maxLength = MAX_LEN;
    input.setAttribute('aria-label', 'Dein Satz');
    const counter = h('span', { class: 'pin-count' });
    const send = h('button', { class: 'btn pin-send', type: 'button' }, icon('send', 16), ' Anpinnen');
    const upd = () => {
      draft = input.value;
      send.disabled = !draft.trim();
      counter.textContent = draft.length > MAX_LEN - 60 ? `noch ${MAX_LEN - draft.length}` : '';
    };
    input.addEventListener('input', upd); upd();
    const doSend = async () => {
      const t = input.value.trim();
      if (!t || send.disabled) return;
      if (!(await ensureName())) return;
      send.disabled = true;
      await post(t);
      draft = ''; composing = false;
      toast(paired ? 'Angepinnt – wird geteilt' : 'Angepinnt');
      refresh();
    };
    send.addEventListener('click', doSend);
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) doSend(); });
    return h('div', { class: 'pin-note own writing', style: hueOf(mine) }, input,
      myNote ? h('p', { class: 'pin-hint' }, 'Dein jetziger Zettel wandert ins Zettelglas.') : null,
      h('div', { class: 'pin-form-row' }, counter,
        h('button', { class: 'btn pin-cancel', type: 'button', onclick: () => { draft = ''; composing = false; refresh(); } }, 'Abbrechen'), send));
  };
  const openCompose = async () => { composing = true; await refresh(true); current?.querySelector('.pin-input')?.focus(); };

  const c = h('section', { class: 'pinboard', 'aria-label': 'Pinnwand' },
    h('div', { class: 'pin-head' },
      h('h2', null, 'Pinnwand'),
      myNote && !composing ? h('button', { class: 'pin-write', type: 'button', onclick: openCompose }, icon('edit', 16), ' Neuer Zettel') : null),
    shown.map(noteEl),
    others.length > SHOW ? h('button', { class: 'link pin-more', type: 'button', onclick: () => { expanded = !expanded; refresh(); } }, expanded ? 'Weniger' : `Alle ${others.length}`) : null,
    composing ? compose()
      : myNote ? noteEl(myNote)
        : h('button', { class: 'pin-blank', type: 'button', style: hueOf(mine), onclick: openCompose },
          h('span', { class: 'pin-blank-q' }, prompt()),
          h('span', { class: 'pin-blank-cta' }, icon('edit', 16), ' Schreib einen Satz')),
    kept ? h('a', { class: 'link pin-jar', href: '#/zettelglas' }, `Zettelglas mit ${kept} ${kept === 1 ? 'altem' : 'alten'} Zettel${kept === 1 ? '' : 'n'} ›`) : null,
    paired ? null : h('a', { class: 'link small pin-pair', href: '#/verbinden' }, 'Handys verbinden, damit der Zettel ankommt ›'));

  // Als gesehen merken
  const newest = others[0]?.createdAt || 0;
  if (newest > (await kv.get('pinnwand:gesehen', 0))) kv.set('pinnwand:gesehen', newest);
  return c;
}

async function refresh(force = false) {
  if (!current?.isConnected) return;
  // nicht unter den Fingern neu aufbauen – nach dem Anpinnen/Abbrechen kommt alles nach
  if (!force && composing && current.querySelector('.pin-input')) return;
  const next = await buildCard();
  if (!current?.isConnected) return;
  current.replaceWith(next);
  current = next;
}

async function homeFirst() {
  composing = !!draft.trim();
  seenAtOpen = await kv.get('pinnwand:gesehen', 0);
  current = await buildCard();
  return current;
}

on('data:changed', (e) => { if (e?.kind === 'notiz' && e.source !== undefined) refresh(); });
on('teilen:import', () => refresh());

registerModule({
  id: 'pinnwand',
  area: 'hub',
  title: 'Pinnwand',
  description: 'Kurze Sätze, die Freude machen',
  order: 5,
  homeFirst,
});
