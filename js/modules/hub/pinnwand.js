// Pinnwand auf der Startseite: kurze Nachrichten füreinander („Bin um 7 da – Film?“).
// Eine Nachricht pro Person: items kind 'notiz' {id:'notiz:u:<name>', text, author} – neue Nachricht ersetzt die alte.
// Geteilt wie Filme, Löschen = {deleted:true}. (Ältere Einträge mit Zufalls-id werden beim Posten entfernt.)
// Neue Nachrichten anderer bekommen ein „neu“, bis du die Startseite gesehen hast (kv 'pinnwand:gesehen').

import { registerModule } from '../../core/registry.js';
import { on } from '../../core/events.js';
import { items, kv } from '../../core/db.js';
import { h, icon, card, toast, textarea, confirmDialog } from '../../core/ui.js';
import { me } from '../freizeit/filme-store.js';
import { ensureName, userKey } from '../fitness/ratings.js';
import { connection } from '../freizeit/verbindung.js';

const MAX_LEN = 280;
const KEEP_DAYS = 30;          // ältere Nachrichten werden nicht mehr angezeigt
const SHOW = 5;

const noteId = (name) => 'notiz:u:' + userKey(name);

/** Je Person nur die neueste Nachricht. */
async function notes() {
  const since = Date.now() - KEEP_DAYS * 864e5;
  const all = (await items.all('notiz')).filter((n) => !n.deleted && n.text && (n.createdAt || 0) > since)
    .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  const seen = new Set();
  return all.filter((n) => { const k = userKey(n.author); if (seen.has(k)) return false; seen.add(k); return true; });
}

async function post(text) {
  const author = me();
  const id = noteId(author);
  // ältere eigene Nachrichten (andere ids) wegräumen
  for (const n of await items.all('notiz')) {
    if (!n.deleted && n.id !== id && userKey(n.author) === userKey(author)) await remove(n);
  }
  // createdAt neu setzen: Zeitpunkt der aktuellen Nachricht (für „neu“ und die Zeitangabe)
  return items.put({ id, kind: 'notiz', text: text.slice(0, MAX_LEN), author, updatedBy: author, createdAt: Date.now() });
}
async function remove(n) {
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

/** Feste Zettelfarbe pro Person. */
function hue(name) {
  let x = 0;
  for (const ch of String(name || '?')) x = (x * 31 + ch.charCodeAt(0)) >>> 0;
  return [48, 140, 200, 330, 25, 270][x % 6];
}

let current = null;     // angezeigte Karte, für Live-Aktualisierung
let expanded = false;

async function buildCard() {
  const list = await notes();
  const seen = await kv.get('pinnwand:gesehen', 0);
  const mine = me();
  const paired = Object.keys((await connection())?.partners || {}).length > 0;

  const myNote = list.find((n) => mine && userKey(n.author) === userKey(mine));
  const input = textarea({ placeholder: myNote ? 'Neue Nachricht – ersetzt deine alte …' : 'Kurze Nachricht hinterlassen …', rows: 2 });
  input.maxLength = MAX_LEN;
  const counter = h('span', { class: 'small muted pin-count' });
  const send = h('button', { class: 'btn btn-primary small', type: 'button', disabled: true }, icon('send', 16), myNote ? ' Ersetzen' : ' Anpinnen');
  const upd = () => { const l = input.value.trim().length; send.disabled = !l; counter.textContent = l > MAX_LEN - 60 ? `${MAX_LEN - input.value.length}` : ''; };
  input.addEventListener('input', upd);
  const doSend = async () => {
    const t = input.value.trim();
    if (!t) return;
    if (!(await ensureName())) return;
    send.disabled = true;
    await post(t);
    input.value = '';
    toast((myNote ? 'Nachricht ersetzt' : 'Angepinnt') + (paired ? ' – wird geteilt' : ''));
    refresh();
  };
  send.addEventListener('click', doSend);
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) doSend(); });

  const shown = expanded ? list : list.slice(0, SHOW);
  const noteEl = (n) => {
    const own = n.author && n.author === mine;
    const fresh = !own && (n.createdAt || 0) > seen;
    return h('article', { class: 'pin-note' + (fresh ? ' fresh' : ''), style: `--pin-h: ${hue(n.author)}` },
      h('p', { class: 'pin-text' }, n.text),
      h('div', { class: 'pin-meta' },
        h('strong', null, n.author || 'Jemand'), h('span', null, ' · ' + when(n.createdAt)),
        fresh ? h('span', { class: 'pin-new' }, 'neu') : null,
        h('button', {
          class: 'icon-btn small pin-del', type: 'button', 'aria-label': 'Nachricht entfernen',
          onclick: async () => {
            if (!own && !(await confirmDialog(`Nachricht von ${n.author || 'jemandem'} entfernen?`, { okLabel: 'Entfernen', danger: true }))) return;
            await remove(n); refresh();
          },
        }, icon('x', 16))));
  };

  const c = card('Pinnwand', { iconName: 'pin', cls: 'pin-card', actions: list.length > SHOW
    ? h('button', { class: 'link', type: 'button', onclick: () => { expanded = !expanded; refresh(); } }, expanded ? 'Weniger' : `Alle ${list.length}`) : null },
    list.length ? h('div', { class: 'pin-list' }, shown.map(noteEl))
      : h('p', { class: 'small muted' }, 'Noch leer. Hinterlasst euch hier kurze Nachrichten – „Heute Pizza?“, „Film um 8?“ …'),
    h('div', { class: 'pin-form' }, input, h('div', { class: 'pin-form-row' }, counter, send)),
    paired ? null : h('p', { class: 'small muted' }, 'Damit die andere Person deine Nachrichten sieht: Filme → Teilen-Symbol → „Verbinden“.'));

  // Als gesehen merken (das „neu“ bleibt für diese Ansicht stehen)
  const newest = list.find((n) => n.author !== mine)?.createdAt || 0;
  if (newest > seen) kv.set('pinnwand:gesehen', newest);
  return c;
}

async function refresh() {
  if (!current?.isConnected) return;
  const active = document.activeElement;
  const typing = active && current.contains(active) && active.tagName === 'TEXTAREA' ? active.value : null;
  if (typing) return;   // nicht unter den Fingern neu aufbauen – beim nächsten Mal
  const next = await buildCard();
  if (!current?.isConnected) return;
  current.replaceWith(next);
  current = next;
}

async function homeCard() {
  current = await buildCard();
  return current;
}

on('data:changed', (e) => { if (e?.kind === 'notiz' && e.source !== undefined) refresh(); });
on('teilen:import', () => refresh());

registerModule({
  id: 'pinnwand',
  area: 'hub',
  title: 'Pinnwand',
  description: 'Kurze Nachrichten füreinander',
  order: 5,
  homeCard,
});
