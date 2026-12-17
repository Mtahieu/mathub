// Benachrichtigungen bei Neuem vom gekoppelten Handy – ohne Zusatz-App, ohne Server.
//
// Zwei Wege:
//  1. Läuft Mathub (auch im Hintergrund), meldet der Abgleich (verbindung.js → poll) Neues sofort.
//  2. Ist Mathub geschlossen, weckt Android den Service Worker ab und zu („Periodic Background Sync“,
//     nur installierte App; wie oft, entscheidet Chrome – meist alle paar Stunden). Der schaut dann bei ntfy
//     nach (verbindung.js → peekNew) und meldet Neues.
// Echte Sofort-Push bei geschlossener App ginge nur mit Server oder Zusatz-App (z. B. ntfy).
//
// kv 'benachrichtigung' {on, aus:{pinnwand|filme|kochen|einkauf|unternehmungen: true}} · kv 'notify:done' [Schlüssel bereits gemeldet]
// Dieses Modul wird auch im Service Worker geladen – kein DOM beim Laden benutzen.

import { kv, items } from '../../core/db.js';
import { recipeById } from '../fitness/food-data.js';
import { likedByOther } from '../fitness/rezept-wahl.js';

export const CATEGORIES = [
  ['pinnwand', '📌 Pinnwand'],
  ['filme', '🎬 Filme'],
  ['kochen', '🍽 Rezepte'],
  ['einkauf', '🛒 Einkaufsliste'],
  ['unternehmungen', '🎯 Unternehmungen'],
];
export const SYNC_TAG = 'mathub-neues';
const FRESH_MS = 36 * 3600 * 1000;   // nur Frisches melden (auch wenn der komplette Stand kommt)

export async function notifyConfig() { return { on: false, aus: {}, ...(await kv.get('benachrichtigung', {})) }; }
export async function setNotifyConfig(patch) { const c = { ...(await notifyConfig()), ...patch }; await kv.set('benachrichtigung', c); return c; }

const quote = (t) => `„${t}“`;
const short = (t, n = 80) => (t.length > n ? t.slice(0, n - 1) + '…' : t);

async function filmTitle(id) { return (await items.get(id))?.title || 'einen Film'; }

/** Aus einem empfangenen Paket die meldenswerten Zeilen bauen: [{key, cat, text, url}] */
export async function describe(payload, from) {
  const who = from || 'Jemand';
  const now = Date.now();
  const fresh = (r) => r && !r.deleted && now - (Number(r.updatedAt) || 0) < FRESH_MS;
  const out = [];
  for (const n of payload.items?.notiz || []) {
    if (fresh(n) && n.text) out.push({ key: `notiz:${n.id}:${n.updatedAt}`, cat: 'pinnwand', text: `📌 ${n.author || who}: ${short(n.text, 120)}`, url: './#/heute' });
  }
  for (const f of payload.films || []) {
    if (!fresh(f) || !f.title) continue;
    const isNew = !f.catalogId && Math.abs((f.updatedAt || 0) - (f.createdAt || 0)) < 10 * 60 * 1000;
    if (isNew) out.push({ key: `film-neu:${f.id}`, cat: 'filme', text: `🎬 ${who}: ${quote(f.title)} ${f.list === 'unknown' ? 'zu The Unknown' : 'auf die Merkliste'}`, url: './#/filme' });
    else if (f.watched && f.watchedAt && now - Date.parse(f.watchedAt) < FRESH_MS) out.push({ key: `film-gesehen:${f.id}`, cat: 'filme', text: `✅ ${who} hat ${quote(f.title)} gesehen`, url: './#/filme' });
  }
  for (const r of payload.items?.rating || []) {
    if (!fresh(r) || !r.score) continue;
    const act = r.key?.startsWith('unternehmung:');
    const name = r.key?.startsWith('rezept:') ? recipeById(r.key.slice(7))?.name : r.key?.startsWith('film:') ? await filmTitle(r.key.slice(5))
      : act ? (await items.get(r.key.slice(13)))?.title : null;
    if (!name) continue;
    const film = r.key.startsWith('film:');
    out.push({ key: `rating:${r.id}:${r.score}`, cat: film ? 'filme' : act ? 'unternehmungen' : 'kochen', text: `⭐ ${r.name || who}: ${quote(name)} – ${r.score}/10`, url: film ? './#/filme' : act ? './#/unternehmungen' : './#/kochen' });
  }
  for (const g of payload.items?.gegessen || []) {
    const name = fresh(g) && recipeById(g.recipeId)?.name;
    if (name) out.push({ key: `gegessen:${g.id}`, cat: 'kochen', text: `🍽 ${g.updatedBy || who} hat ${quote(name)} gegessen`, url: './#/kochen' });
  }
  // Rezept-Matching: die andere Person will, was hier schon jemand anderes wollte → Match
  for (const v of payload.items?.rezeptwahl || []) {
    const name = fresh(v) && v.vote > 0 && recipeById(v.recipeId)?.name;
    if (name && await likedByOther(v.recipeId, v.user)) out.push({ key: `match:${v.recipeId}`, cat: 'kochen', text: `💚 Match! Ihr habt beide Lust auf ${quote(name)}`, url: './#/matchen' });
  }
  for (const u of payload.items?.unternehmung || []) {
    if (!fresh(u) || !u.title) continue;
    const isNew = Math.abs((u.updatedAt || 0) - (u.createdAt || 0)) < 10 * 60 * 1000;
    if (isNew && !u.done) out.push({ key: `unternehmung-neu:${u.id}`, cat: 'unternehmungen', text: `🎯 ${u.updatedBy || who}: ${quote(u.title)} auf die Liste`, url: './#/unternehmungen' });
    else if (u.done && u.doneAt) out.push({ key: `unternehmung-gemacht:${u.id}`, cat: 'unternehmungen', text: `✅ ${quote(u.title)} gemacht – jetzt bewerten`, url: './#/unternehmungen' });
  }
  const shop = [];
  for (const e of payload.items?.einkauf || []) {
    if (!fresh(e)) continue;
    if (e.type === 'rezept' && recipeById(e.recipeId)) shop.push({ key: `einkauf:${e.id}:${e.n}`, label: recipeById(e.recipeId).name });
    else if (e.type === 'eigen' && e.text) shop.push({ key: `einkauf:${e.id}`, label: e.text });
  }
  if (shop.length) {
    out.push({ key: shop.map((s) => s.key).join('|'), cat: 'einkauf', text: `🛒 ${who} – Einkaufsliste: ${short(shop.map((s) => s.label).join(', '))}`, url: './#/kochen?v=einkauf' });
  }
  const tonight = payload.shared?.['filme:heute'];
  if (tonight?.value?.filmId && now - (tonight.updatedAt || 0) < FRESH_MS) {
    out.push({ key: `heute:${tonight.value.date}:${tonight.value.filmId}`, cat: 'filme', text: `🍿 Heute Abend: ${quote(await filmTitle(tonight.value.filmId))} (von ${tonight.updatedBy || who})`, url: './#/filme' });
  }
  return out;
}

/** Zeilen (aus mehreren Nachrichten) filtern, Doppeltes weglassen und als eine Benachrichtigung zeigen. */
export async function notifyLines(lines, reg) {
  const cfg = await notifyConfig();
  if (!cfg.on || !lines.length) return false;
  if (typeof Notification !== 'undefined' && Notification.permission !== 'granted') return false;
  const done = new Set(await kv.get('notify:done', []));
  const todo = lines.filter((l) => !cfg.aus?.[l.cat] && !done.has(l.key));
  if (!todo.length) return false;
  for (const l of todo) done.add(l.key);
  await kv.set('notify:done', [...done].slice(-300));
  const body = todo.slice(0, 4).map((l) => l.text).join('\n') + (todo.length > 4 ? `\n… und ${todo.length - 4} weitere` : '');
  const title = todo.length === 1 ? 'Mathub' : `Mathub · ${todo.length} Neuigkeiten`;
  const opts = { body, tag: 'mathub-neu', renotify: true, icon: './icons/icon-192.png', badge: './icons/badge-96.png', data: { url: todo[0].url } };
  const r = reg || (typeof self !== 'undefined' && self.registration)
    || (typeof navigator !== 'undefined' && navigator.serviceWorker && await Promise.race([navigator.serviceWorker.ready, new Promise((res) => setTimeout(() => res(null), 2000))]));
  if (r?.showNotification) { await r.showNotification(title, opts); return true; }
  try { const n = new Notification(title, opts); n.onclick = () => { focus(); location.hash = todo[0].url.slice(2); }; return true; } catch { return false; }
}

/** Benachrichtigungen einschalten (Erlaubnis + Hintergrund-Prüfung anmelden). → {ok, background} */
export async function enableNotifications() {
  if (!('Notification' in window)) throw new Error('Dieser Browser kann keine Benachrichtigungen zeigen.');
  const perm = await Notification.requestPermission();
  if (perm !== 'granted') throw new Error('Benachrichtigungen wurden nicht erlaubt. Das lässt sich in den Chrome-Einstellungen der Seite ändern.');
  await setNotifyConfig({ on: true });
  return { ok: true, background: await registerBackground() };
}
export async function disableNotifications() {
  await setNotifyConfig({ on: false });
  try { const reg = await navigator.serviceWorker.ready; await reg.periodicSync?.unregister(SYNC_TAG); } catch { /* egal */ }
}

/** 'aktiv' | 'nicht-installiert' | 'nicht-unterstuetzt' */
export async function registerBackground() {
  try {
    const reg = await Promise.race([navigator.serviceWorker.ready, new Promise((_, rej) => setTimeout(() => rej(new Error('kein SW')), 2000))]);
    if (!('periodicSync' in reg)) return 'nicht-unterstuetzt';
    const st = await navigator.permissions.query({ name: 'periodic-background-sync' });
    if (st.state !== 'granted') return 'nicht-installiert';
    await reg.periodicSync.register(SYNC_TAG, { minInterval: 60 * 60 * 1000 });
    return 'aktiv';
  } catch { return 'nicht-unterstuetzt'; }
}
