// Unternehmungen: gemeinsame Liste mit Ausflügen, Date-Ideen und neuen Hobbys – aufgebaut wie die Filme.
// Merken → machen → bewerten (1–10, wie Filme und Rezepte). Ideen-Vorschläge lassen sich mit einem Tipp übernehmen.
//
// items kind 'unternehmung': {id:'unternehmung:<zufall>', title, emoji, cat, note?, done, doneAt?, updatedBy, deleted?}
//   Vorschläge bekommen die feste id 'unternehmung:idee-<schlüssel>' – zwei Handys, die dieselbe Idee merken,
//   landen beim selben Eintrag. Löschen = {deleted:true}. Geteilt über EXTRA_SYNC_KINDS.
// Bewertungen: ratings.js mit key 'unternehmung:<id>'.

import { registerModule } from '../../core/registry.js';
import { on } from '../../core/events.js';
import { parseHash } from '../../core/router.js';
import { items } from '../../core/db.js';
import { changedOnly } from '../../core/merge.js';
import { today, formatDate } from '../../core/dates.js';
import { h, icon, card, pageHeader, openSheet, toast, textInput, textarea, field, confirmDialog, emptyState } from '../../core/ui.js';
import { me } from '../freizeit/filme-store.js';
import { loadRatings, ratingsBlock, scoreText } from '../fitness/ratings.js';

export const KIND = 'unternehmung';
const rKey = (u) => 'unternehmung:' + u.id;

export const CATS = {
  draussen: { label: 'Draußen', emoji: '🌳' },
  sport: { label: 'Bewegung', emoji: '🏃' },
  kultur: { label: 'Kultur', emoji: '🎭' },
  essen: { label: 'Essen & Trinken', emoji: '🍜' },
  ausflug: { label: 'Ausflug', emoji: '🚆' },
  zuhause: { label: 'Zuhause', emoji: '🏠' },
  neu: { label: 'Mal was Neues', emoji: '✨' },
};

/** Vorschläge – rund um Karlsruhe und zum Ausprobieren. */
const IDEAS = [
  ['vierordtbad', '🧖', 'Sauna-Abend im Vierordtbad', 'sport'],
  ['turmberg', '⛰️', 'Auf den Turmberg in Durlach laufen', 'draussen'],
  ['schlossgarten', '🧺', 'Picknick im Schlossgarten', 'draussen'],
  ['rhein-rad', '🚲', 'Radtour durch die Rheinauen', 'draussen'],
  ['zoo', '🦒', 'Zoo Karlsruhe', 'draussen'],
  ['zkm', '🖼️', 'Ausstellung im ZKM', 'kultur'],
  ['theater', '🎭', 'Abend im Staatstheater', 'kultur'],
  ['schauburg', '🎞️', 'Film in der Schauburg', 'kultur'],
  ['konzert', '🎶', 'Konzert oder Live-Musik', 'kultur'],
  ['bouldern', '🧗', 'Bouldern ausprobieren', 'neu'],
  ['tanzkurs', '💃', 'Tanzkurs zu zweit', 'neu'],
  ['yoga', '🧘', 'Yoga-Stunde zusammen', 'sport'],
  ['tischtennis', '🏓', 'Tischtennis oder Badminton', 'sport'],
  ['eislaufen', '⛸️', 'Eislaufen', 'sport'],
  ['wandern', '🥾', 'Wandern im Nordschwarzwald', 'ausflug'],
  ['heidelberg', '🏰', 'Tagesausflug nach Heidelberg', 'ausflug'],
  ['strassburg', '🥨', 'Tagesausflug nach Straßburg', 'ausflug'],
  ['baden-baden', '♨️', 'Therme in Baden-Baden', 'ausflug'],
  ['restaurant', '🍜', 'Neues veganes Restaurant testen', 'essen'],
  ['brunch', '🥐', 'Sonntags-Brunch', 'essen'],
  ['markt', '🥕', 'Wochenmarkt & zusammen kochen', 'essen'],
  ['spieleabend', '🎲', 'Brettspiel-Abend', 'zuhause'],
  ['kochabend', '👩‍🍳', 'Neues Rezept zu zweit kochen', 'zuhause'],
  ['escape', '🔐', 'Escape Room', 'neu'],
  ['sonnenaufgang', '🌅', 'Sonnenaufgang anschauen', 'draussen'],
];
const ideaId = (key) => 'unternehmung:idee-' + key;

// ---------- Daten ----------
export async function allActivities() {
  return (await items.all(KIND)).filter((u) => !u.deleted && u.title);
}
async function save(rec) {
  const out = { ...rec, kind: KIND, ...(me() ? { updatedBy: me() } : {}) };
  if (!rec.deleted) delete out.deleted;
  return items.put(out);
}
const randomId = () => 'unternehmung:' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
/** Neueste Fassung – das andere Handy kann sie geändert haben, während hier ein Fenster offen war. */
const current = async (u) => { const it = await items.get(u.id); return it && !it.deleted ? it : u; };
async function remove(u) {
  await save({ id: u.id, title: u.title, createdAt: u.createdAt, deleted: true });
}
async function setDone(u, done) {
  await save({ ...(await current(u)), done, doneAt: done ? (u.doneAt || today()) : null });
}

// ---------- Ansichten ----------
let shown = null;
let doneOpen = false;
on('teilen:import', () => { if (shown && parseHash().path === shown.path) shown.refresh(); });

function openEditor(u, ctx) {
  const title = textInput({ value: u?.title || '', placeholder: 'z. B. Bouldern ausprobieren', maxlength: 80 });
  const emoji = textInput({ value: u?.emoji || '', placeholder: '🎯', maxlength: 4 });
  const note = textarea({ value: u?.note || '', placeholder: 'Wo, wann, Link, Kosten …', rows: 2 });
  let cat = u?.cat || 'neu';
  const catRow = h('div', { class: 'chips' });
  const drawCats = () => catRow.replaceChildren(...Object.entries(CATS).map(([k, c]) => h('button', {
    type: 'button', class: 'chip' + (k === cat ? ' active' : ''), onclick: () => { cat = k; drawCats(); },
  }, `${c.emoji} ${c.label}`)));
  drawCats();
  const sheet = openSheet({
    title: u ? 'Bearbeiten' : 'Neue Unternehmung',
    body: [field('Was?', title), field('Symbol (Emoji)', emoji), field('Art', catRow), field('Notiz', note)],
    footer: [
      u ? h('button', { class: 'btn btn-danger', onclick: async () => {
        if (!(await confirmDialog(`„${u.title}“ löschen?`, { okLabel: 'Löschen', danger: true }))) return;
        await remove(u); sheet.close(); toast('Gelöscht'); ctx.refresh();
      } }, icon('trash', 18)) : h('button', { class: 'btn', onclick: () => sheet.close() }, 'Abbrechen'),
      h('button', { class: 'btn btn-primary', onclick: async () => {
        const t = title.value.trim();
        if (!t) { toast('Bitte einen Titel eingeben'); return; }
        const next = { title: t, emoji: emoji.value.trim() || CATS[cat].emoji, cat, note: note.value.trim() || null };
        await save(u ? { ...(await current(u)), ...changedOnly(u, next) } : { id: randomId(), done: false, ...next });
        sheet.close(); toast(u ? 'Gespeichert' : 'Auf die Liste gesetzt'); ctx.refresh();
      } }, 'Speichern'),
    ],
  });
  if (!u) setTimeout(() => title.focus(), 250);
}

async function openDetail(u, ctx) {
  const body = [
    h('div', { class: 'act-hero' }, h('span', { class: 'act-hero-emoji' }, u.emoji || CATS[u.cat]?.emoji || '🎯'),
      h('div', null, h('div', { class: 'small muted' }, CATS[u.cat]?.label || ''), h('strong', { class: 'act-hero-title' }, u.title))),
    u.note ? h('p', { class: 'act-note' }, u.note) : null,
    h('p', { class: 'small muted' }, u.done ? `Gemacht${u.doneAt ? ' am ' + formatDate(u.doneAt) : ''}` : `Auf der Liste${u.updatedBy ? ' · zuletzt geändert von ' + u.updatedBy : ''}`),
  ];
  if (u.done) {
    const slot = h('div');
    body.push(slot);
    ratingsBlock(rKey(u), { onChange: () => ctx.refresh() }).then((b) => slot.replaceWith(b));
  }
  const sheet = openSheet({
    title: u.title,
    body,
    footer: [
      h('button', { class: 'btn', onclick: () => { sheet.close(); openEditor(u, ctx); } }, icon('edit', 18), ' Bearbeiten'),
      u.done
        ? h('button', { class: 'btn', onclick: async () => { await setDone(u, false); sheet.close(); ctx.refresh(); } }, 'Doch nicht gemacht')
        : h('button', { class: 'btn btn-primary', onclick: async () => {
          await setDone(u, true); sheet.close(); ctx.refresh();
          toast('Gemacht 🎉 – wie war’s?', { action: 'Bewerten', onAction: async () => openDetail({ ...u, done: true, doneAt: today() }, ctx) });
        } }, icon('check', 18), ' Gemacht'),
    ],
  });
}

function row(u, ctx, ratings) {
  const sc = scoreText(ratings.get(rKey(u)));
  return h('button', { type: 'button', class: 'list-item act-row', onclick: () => openDetail(u, ctx) },
    h('span', { class: 'act-emoji' }, u.emoji || CATS[u.cat]?.emoji || '🎯'),
    h('span', { class: 'list-main' }, h('span', { class: 'list-title' }, u.title),
      h('span', { class: 'list-sub' }, [CATS[u.cat]?.label, u.done && u.doneAt ? formatDate(u.doneAt) : null, sc, u.done && !sc ? '⭐ bewerten' : null, u.note].filter(Boolean).join(' · '))),
    icon('chevR', 18));
}

async function render(el, ctx) {
  shown = ctx;
  const list = await allActivities();
  const ratings = await loadRatings();
  const open = list.filter((u) => !u.done).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  const done = list.filter((u) => u.done).sort((a, b) => String(b.doneAt || '').localeCompare(String(a.doneAt || '')));

  el.append(pageHeader('Unternehmungen', {
    eyebrow: 'Zusammen erleben',
    actions: [
      h('button', { class: 'icon-btn', 'aria-label': 'Neue Unternehmung', onclick: () => openEditor(null, ctx) }, icon('plus')),
      h('a', { class: 'icon-btn', href: '#/mehr', 'aria-label': 'Zurück' }, icon('x')),
    ],
  }));

  if (open.length > 1) {
    el.append(h('button', {
      class: 'banner act-dice', type: 'button',
      onclick: () => { const u = open[Math.floor(Math.random() * open.length)]; toast(`🎲 Wie wär’s mit: ${u.title}?`, { duration: 3500, action: 'Ansehen', onAction: () => openDetail(u, ctx) }); },
    }, h('span', { class: 'li-emoji' }, '🎲'), h('div', { style: { flex: 1, textAlign: 'left' } }, h('strong', null, 'Was machen wir?'), h('div', { class: 'small muted' }, 'Zufällig etwas von eurer Liste ziehen')), icon('chevR', 18)));
  }

  el.append(card(`Wollen wir machen (${open.length})`, { iconName: 'star' },
    open.length ? h('div', { class: 'list' }, open.map((u) => row(u, ctx, ratings)))
      : emptyState('Noch nichts geplant. Unten gibt’s Ideen – oder mit + etwas Eigenes eintragen.')));

  if (done.length) {
    el.append(h('details', { class: 'card collapse', open: doneOpen, ontoggle: (e) => { doneOpen = e.currentTarget.open; } },
      h('summary', null, icon('check', 20), h('strong', null, `Schon gemacht (${done.length})`), h('span', { class: 'collapse-hint small muted' }, 'antippen zum Aufklappen')),
      h('div', { class: 'list' }, done.map((u) => row(u, ctx, ratings)))));
  }

  // Ideen, die noch nicht auf der Liste stehen
  const have = new Set(list.map((u) => u.id));
  const ideas = IDEAS.filter(([k]) => !have.has(ideaId(k)));
  if (ideas.length) {
    el.append(card('Ideen', { iconName: 'plus' },
      h('p', { class: 'small muted' }, 'Antippen, um es auf eure Liste zu setzen.'),
      h('div', { class: 'chips' }, ideas.map(([k, e, t, cat]) => h('button', {
        type: 'button', class: 'chip',
        onclick: async () => {
          const old = await items.get(ideaId(k));
          await save({ ...(old || {}), id: ideaId(k), title: t, emoji: e, cat, done: false, doneAt: null });
          toast(`„${t}“ gemerkt`); ctx.refresh();
        },
      }, `${e} ${t}`)))));
  }
}

/** Kachel fürs „Heute“-Board der Startseite: täglich eine andere Idee von der Liste. */
async function homeToday() {
  const open = (await allActivities()).filter((u) => !u.done);
  if (!open.length) return { order: 30, kicker: '🎯 Zusammen', title: 'Was erleben?', sub: 'Ideen für eure Liste', href: '#/unternehmungen', emoji: '🎯' };
  let x = 0;
  for (const ch of today()) x = (x * 31 + ch.charCodeAt(0)) >>> 0;
  const u = open.sort((a, b) => a.id.localeCompare(b.id))[x % open.length];
  return { order: 30, kicker: '🎯 Zusammen', title: u.title, sub: open.length > 1 ? `+${open.length - 1} auf eurer Liste` : 'auf eurer Liste', href: '#/unternehmungen', emoji: u.emoji || '🎯' };
}

registerModule({
  id: 'unternehmungen',
  area: 'hub',
  title: 'Unternehmungen',
  description: 'Ausflüge, Date-Ideen & neue Hobbys – merken, machen, bewerten',
  order: 40,
  homeToday,
  routes: [{ path: '/unternehmungen', render }],
});
