// Automatischer Abgleich zwischen gekoppelten Handys – ohne Konto, Ende-zu-Ende verschlüsselt.
//
// Koppeln: Handy A erzeugt ein Geheimnis (32 Zufallsbytes) und zeigt es als QR-Code/Link (#/koppeln?k=…).
// Handy B scannt ihn → beide kennen das Geheimnis. Daraus entstehen
//   • ein geheimer Kanal auf ntfy.sh (öffentlicher, quelloffener Nachrichtendienst ohne Anmeldung)
//   • ein AES-GCM-Schlüssel – ntfy (und alle anderen) sehen nur verschlüsselten Datensalat.
// Abgleich: Nach jeder Änderung (Filme, Bewertungen, gegessen, „Heute Abend“) schickt die App die Änderungen
// seit dem letzten Senden; beim Öffnen und alle 15 s (solange sichtbar) holt sie neue Nachrichten.
// ntfy hebt Nachrichten ca. 12 h auf – war ein Gerät länger weg, schickt es beim Öffnen den kompletten Stand
// und bittet die anderen um ihren („hallo“). Zusammenführen wie beim WhatsApp-Link (teilen.js: importPayload).
//
// kv 'verbindung' {secret, deviceId, partners:{deviceId: name}, lastId, lastPollAt, lastSentAt, lastError}

import { registerModule } from '../../core/registry.js';
import { kv } from '../../core/db.js';
import { emit, on } from '../../core/events.js';
import { h, icon, card, pageHeader, toast, confirmDialog } from '../../core/ui.js';
import { buildPayload, importPayload, summarize, appUrl } from './teilen.js';
import { me, SHARED_KV, EXTRA_SYNC_KINDS } from './filme-store.js';
import { qrSvg } from './qr.js';
import { describe, notifyLines } from '../hub/benachrichtigung.js';

const NTFY = 'https://ntfy.sh';
const POLL_MS = 15 * 1000;
const POLL_HIDDEN_MS = 30 * 1000;      // im Hintergrund seltener – solange der Browser Mathub laufen lässt
const CHUNK = 3600;                     // ntfy: Nachricht max. 4 KB
const RESYNC_MS = 11 * 3600 * 1000;     // länger weg → kompletten Stand schicken
const ZETTEL_PUFFER_MS = 30 * 864e5;   // Sicherheitsabstand, falls ein Abgleich verloren ging

// ---------- Zustand ----------
export async function connection() { return kv.get('verbindung', null); }
export const isPaired = async () => !!(await connection())?.secret;
async function saveConnection(patch) {
  const c = { ...(await connection()), ...patch };
  await kv.set('verbindung', c);
  emit('verbindung:changed', c);
  return c;
}

// ---------- Kodierung & Verschlüsselung ----------
const enc = new TextEncoder();
const b64url = (bytes) => {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
const unb64url = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const randomB64 = (n) => b64url(crypto.getRandomValues(new Uint8Array(n)));
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');

async function derive(secret) {
  const topic = 'mathub_' + hex(await crypto.subtle.digest('SHA-256', enc.encode('topic:' + secret))).slice(0, 32);
  const raw = await crypto.subtle.digest('SHA-256', enc.encode('key:' + secret));
  const key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
  return { topic, key };
}
let derived = null;
async function keys(secret) {
  if (!derived || derived.secret !== secret) derived = { secret, ...(await derive(secret)) };
  return derived;
}

const pipe = async (bytes, stream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());

async function seal(obj, key) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const packed = await pipe(enc.encode(JSON.stringify(obj)), new CompressionStream('deflate-raw'));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, packed));
  const all = new Uint8Array(12 + ct.length); all.set(iv); all.set(ct, 12);
  return b64url(all);
}
async function open(text, key) {
  const all = unb64url(text);
  const plain = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: all.slice(0, 12) }, key, all.slice(12)));
  return JSON.parse(new TextDecoder().decode(await pipe(plain, new DecompressionStream('deflate-raw'))));
}

// ---------- ntfy ----------
async function publish(topic, body) {
  const res = await fetch(`${NTFY}/${topic}`, { method: 'POST', body });
  if (!res.ok) throw new Error(`ntfy ${res.status}`);
}

/** Nachricht verschlüsselt senden (bei Bedarf in Teile zerlegt). */
async function send(obj) {
  const c = await connection();
  if (!c?.secret) return;
  const { topic, key } = await keys(c.secret);
  const sealed = await seal(obj, key);
  const id = randomB64(6);
  const parts = Math.ceil(sealed.length / CHUNK) || 1;
  for (let i = 0; i < parts; i++) await publish(topic, `m1|${id}|${i}|${parts}|${sealed.slice(i * CHUNK, (i + 1) * CHUNK)}`);
}

const partial = new Map();   // id → {parts:[], n}

async function fetchMessages(topic, since) {
  const res = await fetch(`${NTFY}/${topic}/json?poll=1&since=${encodeURIComponent(since)}`);
  if (!res.ok) throw new Error(`ntfy ${res.status}`);
  return (await res.text()).split('\n').filter(Boolean).map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter((m) => m?.event === 'message');
}

/** Teile zusammensetzen und entschlüsseln; liefert fertige Nachrichten (null, solange Teile fehlen). */
async function assemble(m, key, store) {
  const [tag, id, i, n, chunk] = String(m.message || '').split('|');
  if (tag !== 'm1' || !chunk) return null;
  const p = store.get(id) || { parts: [], n: Number(n) };
  p.parts[Number(i)] = chunk; store.set(id, p);
  if (p.parts.filter(Boolean).length < p.n) return null;
  store.delete(id);
  try { return await open(p.parts.join(''), key); } catch { return null; }   // fremd/defekt → ignorieren
}

/** Fürs Melden: Neues seit der letzten Meldung nur ansehen, nicht übernehmen (Service Worker, App geschlossen). */
export async function peekNew() {
  const c = await connection();
  if (!c?.secret) return [];
  const { topic, key } = await keys(c.secret);
  const since = (await kv.get('notify:lastId', null)) || c.lastId || '12h';
  const list = await fetchMessages(topic, since);
  const store = new Map(); const lines = [];
  for (const m of list) {
    const msg = await assemble(m, key, store);
    if (msg && msg.device !== c.deviceId && msg.payload) lines.push(...await describe(msg.payload, msg.name));
  }
  if (list.length) await kv.set('notify:lastId', list[list.length - 1].id);
  return lines;
}

async function poll() {
  const c = await connection();
  if (!c?.secret) return 0;
  const { topic, key } = await keys(c.secret);
  const lines = await fetchMessages(topic, c.lastId || '12h');
  let changed = 0; let lastId = c.lastId; const from = new Set();
  let wantsFull = false; let seit = Infinity; const news = [];
  for (const m of lines) {
    lastId = m.id;
    const msg = await assemble(m, key, partial);
    if (!msg || msg.device === c.deviceId) continue;
    const partners = { ...((await connection())?.partners || {}) };
    if (msg.name) partners[msg.device] = msg.name;
    await saveConnection({ partners });
    if (msg.type === 'hallo') { wantsFull = true; seit = Math.min(seit, msg.seit || 0); }
    if (msg.payload) {
      if (typeof document !== 'undefined' && document.visibilityState !== 'visible') news.push(...await describe(msg.payload, msg.name).catch(() => []));
      const r = await importPayload(msg.payload);
      if (r.changed) { changed += r.changed; from.add(msg.name || 'jemandem'); }
    }
  }
  await saveConnection({ lastId, lastPollAt: Date.now(), lastError: null });
  if (lastId) await kv.set('notify:lastId', lastId);    // Gesehenes nicht noch einmal aus dem Hintergrund melden
  if (news.length) await notifyLines(news).catch(() => {});
  if (wantsFull) await sendState({ full: true, seit });
  if (changed) toast(`Neu von ${[...from].join(', ')}: ${changed} ${changed === 1 ? 'Änderung' : 'Änderungen'}`, { duration: 3500 });
  return changed;
}

/** Eigene Änderungen (oder alles) senden. seit: wann das andere Handy zuletzt da war – ältere Zettel hat es schon. */
async function sendState({ full = false, hallo = false, seit = 0 } = {}) {
  const c = await connection();
  if (!c?.secret) return;
  const payload = await buildPayload({ since: full ? 0 : (c.lastSentAt || 0), zettelSince: full && seit ? seit - ZETTEL_PUFFER_MS : 0 });
  const count = payload.films.length + Object.values(payload.items).reduce((a, l) => a + l.length, 0) + Object.keys(payload.shared).length;
  if (!count && !hallo) return;
  await send({ v: 1, device: c.deviceId, name: me(), ...(hallo ? { seit } : {}), type: hallo ? 'hallo' : full ? 'voll' : 'neu', payload: count ? payload : null, info: count ? summarize(payload) : '' });
  await saveConnection({ lastSentAt: payload.at });
}

// ---------- Ablauf ----------
let busy = null;
export function syncNow() {
  if (busy) return busy;
  busy = (async () => {
    const c = await connection();
    if (!c?.secret || navigator.onLine === false) return;
    try {
      const away = !c.lastPollAt || Date.now() - c.lastPollAt > RESYNC_MS;
      await poll();
      if (away) await sendState({ full: true, hallo: true, seit: c.lastPollAt || 0 });   // lange weg: alles schicken, die anderen um ihren Stand bitten
      else await sendState();
    } catch (err) {
      await saveConnection({ lastError: err instanceof TypeError ? 'offline' : String(err.message || err) });
    }
  })().finally(() => { busy = null; });
  return busy;
}

let started = false; let debounce = null;
function start() {
  if (started || typeof document === 'undefined') return;
  started = true;
  const tick = () => { if (document.visibilityState === 'visible') syncNow(); };
  setInterval(tick, POLL_MS);
  // Im Hintergrund weiter nachsehen (für Benachrichtigungen), solange der Browser Mathub laufen lässt
  setInterval(() => { if (document.visibilityState !== 'visible') syncNow(); }, POLL_HIDDEN_MS);
  document.addEventListener('visibilitychange', tick);
  addEventListener('online', tick);
  on('data:changed', async (e) => {
    const relevant = (e?.store === 'items' && (e.kind === 'film' || EXTRA_SYNC_KINDS.includes(e.kind)))
      || (e?.store === 'kv' && SHARED_KV.includes(e.type));
    if (!relevant || ['import', 'seed'].includes(e.source) || !(await isPaired())) return;
    clearTimeout(debounce);
    debounce = setTimeout(() => syncNow(), 2500);
  });
  setTimeout(tick, 1200);
}

// ---------- Koppeln ----------
export async function createPairing() {
  const c = (await connection()) || {};
  const secret = c.secret || randomB64(32);
  await saveConnection({ secret, deviceId: c.deviceId || randomB64(8), partners: c.partners || {}, lastId: c.lastId || null, lastSentAt: c.secret ? c.lastSentAt : 0 });
  return `${appUrl()}#/koppeln?k=${secret}`;
}

async function joinPairing(secret) {
  const c = (await connection()) || {};
  await kv.set('verbindung', { secret, deviceId: c.deviceId || randomB64(8), partners: {}, lastId: null, lastPollAt: null, lastSentAt: 0 });
  derived = null;
  await syncNow();   // holt Vorhandenes, schickt eigenen Stand und bittet um den der anderen
}

export async function unpair() {
  const c = await connection();
  await kv.set('verbindung', c?.deviceId ? { deviceId: c.deviceId } : null);
  emit('verbindung:changed', null);
}

/** Beim Start: per QR-Code/Link geöffnet? */
async function launch() {
  const m = location.hash.match(/^#\/koppeln\?k=([\w-]{40,})/);
  if (m) {
    history.replaceState(null, '', location.pathname + location.search + '#/verbinden');
    await joinPairing(m[1]);
    setTimeout(() => toast('Verbunden 🎉 – Änderungen werden ab jetzt automatisch geteilt.', { duration: 4000 }), 400);
  }
  start();
}

// ---------- Seite ----------
function ago(t) {
  if (!t) return 'noch nie';
  const s = Math.round((Date.now() - t) / 1000);
  return s < 60 ? 'gerade eben' : s < 3600 ? `vor ${Math.round(s / 60)} Min.` : `vor ${Math.round(s / 3600)} Std.`;
}

async function render(el, ctx) {
  if (ctx.query.k) {   // Link angetippt, während Mathub offen war
    await joinPairing(ctx.query.k);
    toast('Verbunden 🎉 – Änderungen werden ab jetzt automatisch geteilt.', { duration: 4000 });
    ctx.navigate('/verbinden', {}, { replace: true });
    return;
  }
  const c = await connection();
  el.append(pageHeader('Verbinden', {
    eyebrow: 'Automatisch teilen',
    actions: h('a', { class: 'icon-btn', href: '#/filme', 'aria-label': 'Zurück' }, icon('x')),
  }));
  const partners = Object.values(c?.partners || {});
  if (c?.secret) {
    el.append(card(partners.length ? `Verbunden mit ${partners.join(', ')}` : 'Bereit – warte auf das andere Handy', { iconName: 'share', cls: 'conn-card' },
      h('p', { class: 'small muted' }, partners.length
        ? 'Filme, Bewertungen, gegessene Rezepte und „Heute Abend“ werden automatisch abgeglichen – verschlüsselt, ohne Konto.'
        : 'Lass die andere Person den QR-Code unten mit der Handy-Kamera scannen.'),
      h('div', { class: 'kv-list small' },
        h('div', null, h('span', { class: 'muted' }, 'Zuletzt abgeglichen'), h('span', null, ago(c.lastPollAt))),
        c.lastError ? h('div', null, h('span', { class: 'muted' }, 'Hinweis'), h('span', null, c.lastError === 'offline' ? 'gerade offline' : c.lastError)) : null),
      h('div', { class: 'btn-row' },
        h('button', { class: 'btn', onclick: async () => { toast('Gleiche ab …'); await syncNow(); ctx.refresh(); } }, icon('refresh', 16), ' Jetzt abgleichen'),
        h('button', { class: 'btn', onclick: async () => { await sendState({ full: true }); toast('Kompletter Stand gesendet'); } }, 'Alles senden'))));
  }
  const link = await createPairing();
  el.append(card(c?.secret ? 'Weiteres Handy koppeln' : 'Handy koppeln', { iconName: 'plus' },
    h('ol', { class: 'steps small' },
      h('li', null, 'Die andere Person öffnet die ', h('strong', null, 'Kamera'), ' und scannt diesen Code.'),
      h('li', null, 'Mathub öffnet sich bei ihr – fertig. Ab dann wird alles automatisch geteilt.')),
    h('div', { class: 'qr-box' }, qrSvg(link, { px: 248 })),
    h('button', {
      class: 'btn block',
      onclick: async () => {
        const text = `Verbinde dein Mathub mit meinem – Link antippen:\n${link}`;
        try { if (navigator.share) { await navigator.share({ text }); return; } } catch (e) { if (e.name === 'AbortError') return; }
        try { await navigator.clipboard.writeText(link); toast('Link kopiert'); } catch { toast('Teilen nicht möglich'); }
      },
    }, icon('share', 16), ' Nicht beisammen? Link schicken'),
    h('p', { class: 'small muted' }, 'Der Code ist euer gemeinsamer Schlüssel – nur damit lassen sich eure Daten lesen. Gebt ihn nur Personen, mit denen ihr teilen wollt.')));
  el.append(h('a', { class: 'btn block', href: '#/teilen' }, '💬 Stattdessen per WhatsApp teilen'));
  el.append(card('So funktioniert’s', { iconName: 'info' },
    h('p', { class: 'small muted' }, 'Änderungen laufen verschlüsselt über ntfy.sh, einen kostenlosen, quelloffenen Nachrichtendienst ohne Anmeldung. Er sieht nur Datensalat. Nachrichten bleiben dort etwa 12 Stunden – war ein Handy länger offline, schicken sich die Apps beim nächsten Öffnen automatisch den kompletten Stand.'),
    c?.secret ? h('button', {
      class: 'btn btn-danger',
      onclick: async () => {
        if (!await confirmDialog('Verbindung trennen? Deine Daten bleiben auf diesem Handy. Zum erneuten Verbinden einfach wieder koppeln.', { okLabel: 'Trennen', danger: true })) return;
        await unpair(); toast('Verbindung getrennt'); ctx.refresh();
      },
    }, 'Verbindung trennen') : null));
}

registerModule({
  id: 'verbinden',
  area: 'freizeit',
  title: 'Verbinden',
  order: 97,
  routes: [{ path: '/verbinden', render }, { path: '/koppeln', render }],
  launch,
});
