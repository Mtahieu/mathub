// Startseite: kurze Begrüßung mit Sync-Knopf (freizeit/sync-knopf.js), Pinnwand (homeFirst), „Heute“-Board (Film, Essen, Unternehmung – Kacheln der Module über homeToday()),
// darunter Karten der Module (homeTop / homeCard) und zum Schluss ein Film-Zitat, das bei jedem App-Start wechselt.
// Einstellungen gibt es unter „Mehr“.

import { registerModule, getModules } from '../../core/registry.js';
import { h } from '../../core/ui.js';
import { getSettingsSync } from '../../core/settings.js';
import { kv } from '../../core/db.js';
import { QUOTES, pickQuote } from './home-quotes.js';
import { syncButton } from '../freizeit/sync-knopf.js';

let quoteIndex = null;   // pro App-Start einmal gezogen

async function quoteOfThisStart() {
  if (quoteIndex == null) {
    const last = await kv.get('home:lastQuote', null);
    quoteIndex = pickQuote(last);
    await kv.set('home:lastQuote', quoteIndex);
  }
  return QUOTES[quoteIndex];
}

function greeting() {
  const hr = new Date().getHours();
  const name = getSettingsSync().profile.name;
  const g = hr < 5 ? 'Gute Nacht' : hr < 11 ? 'Guten Morgen' : hr < 18 ? 'Hallo' : 'Guten Abend';
  return name ? `${g}, ${name}!` : `${g}!`;
}

function subline() {
  const hr = new Date().getHours();
  if (hr < 11) return 'Schön, dass du da bist.';
  if (hr < 17) return 'Was gibt’s heute zu essen?';
  if (hr < 22) return 'Zeit für einen guten Film?';
  return 'Noch ein Film oder schon ins Bett?';
}

const dateLine = () => new Date().toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });

/** Kachel: {kicker, title, sub, href, pic? (Element), emoji?} */
function tile(t) {
  return h('a', { class: 'today-tile', href: t.href },
    h('div', { class: 'today-pic' + (t.pic ? '' : ' only-emoji') }, t.pic || h('span', { class: 'today-emoji' }, t.emoji || '✨')),
    h('div', { class: 'today-text' },
      h('span', { class: 'today-kicker' }, t.kicker),
      h('span', { class: 'today-title' }, t.title),
      t.sub ? h('span', { class: 'today-sub' }, t.sub) : null));
}

async function todayBoard() {
  const list = (await Promise.all(getModules().filter((m) => m.homeToday).map((m) => Promise.resolve(m.homeToday()).catch(() => null))))
    .filter(Boolean).sort((a, b) => (a.order ?? 50) - (b.order ?? 50));
  if (!list.length) return null;
  return h('section', { class: 'today-board', 'aria-label': 'Heute' }, list.map(tile));
}

/** Platzhalter, der sich selbst durch die Karte des Moduls ersetzt (oder verschwindet). */
function slot(el, promise) {
  const s = h('div', { class: 'home-slot' });
  el.append(s);
  Promise.resolve(promise).then((c) => { if (c) s.replaceWith(c); else s.remove(); }).catch(() => s.remove());
}

async function render(el) {
  const q = await quoteOfThisStart();
  el.classList.add('home');
  el.append(h('header', { class: 'home-hero' },
    h('div', { class: 'eyebrow' }, dateLine()),
    h('h1', { class: 'home-greet' }, greeting()),
    h('p', { class: 'home-sub' }, subline()),
    await syncButton().catch(() => null)));
  // Ganz oben (homeFirst): die Pinnwand
  for (const m of getModules()) if (m.homeFirst) slot(el, m.homeFirst());
  slot(el, todayBoard());
  // Gleich unter dem Board (homeTop), z. B. Rückblick-Hinweis und „Eure Nummer 1“
  for (const m of getModules()) if (m.homeTop) slot(el, m.homeTop());
  // Karten der Module (homeCard), z. B. „Heute in Karlsruhe“ – laden im Hintergrund
  for (const m of getModules()) if (m.homeCard) slot(el, m.homeCard());
  // Zitat als ruhiger Abschluss (lädt nicht nach – steht immer ganz unten)
  const quote = h('figure', { class: 'home-quote' },
    h('blockquote', { lang: 'en' }, `“${q.text}”`),
    h('figcaption', null, q.src ? `— ${q.src}` : '— Mathub-Weisheit'));
  el.append(quote);
}

registerModule({
  id: 'home',
  area: 'hub',
  title: 'Home',
  order: 0,
  nav: { tab: 1, label: 'Home', icon: 'home' },
  routes: [{ path: '/heute', render }, { path: '/home', render }],
});
