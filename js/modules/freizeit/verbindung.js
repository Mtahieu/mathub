// Automatischer Abgleich zwischen gekoppelten Handys – ohne Konto, Ende-zu-Ende verschlüsselt.
//
// Koppeln: Handy A erzeugt ein Geheimnis (32 Zufallsbytes) und zeigt es als QR-Code/Link (#/koppeln?k=…).
// Handy B scannt ihn → beide kennen das Geheimnis. Daraus entstehen
//   • ein geheimer Kanal auf öffentlichen ntfy-Servern (quelloffener Nachrichtendienst ohne Anmeldung)
//   • ein AES-GCM-Schlüssel – die Server (und alle anderen) sehen nur verschlüsselten Datensalat.
// Nicht ntfy.sh selbst: Das nimmt seit 16.12.2026 keine Nachrichten von Webseiten mehr an (Missbrauch, 403 ohne CORS →
// „Failed to fetch“). Gemeinschafts-Server aus der offiziellen Liste (docs.ntfy.sh/integrations) sind davon nicht betroffen.
// Gesendet wird an zwei Server gleichzeitig, der dritte springt ein; gelesen wird überall. Doppeltes fällt über die Nachrichten-id weg.
//
// Drei Wege, damit beide Handys denselben Stand haben:
//   1. Sofort: Nach jeder Änderung gehen die Datensätze raus, die der Kanal noch nicht kennt (kv 'verbindung:gesendet').
//      Beim Öffnen und alle 15 s (solange sichtbar) werden neue Nachrichten geholt. ntfy hebt sie ca. 12 h auf.
//   2. Ablage: Beim Verlassen der App legt jedes Handy seinen kompletten Stand als „geplante“ Nachricht ab (Zustellung in
//      3 Tagen, bis dahin mit sched=1 abrufbar). So kommt alles an, auch wenn ihr Mathub nie gleichzeitig offen habt.
//   3. Prüfsumme: Jede Nachricht trägt die Prüfsumme des eigenen Stands (stand.js). Passt sie nicht zusammen, obwohl beide
//      da sind, tauschen die Handys von selbst den kompletten Stand aus. Der Sync-Knopf (sync-knopf.js) macht das sofort.
//
// kv 'verbindung' {secret, deviceId, partners:{deviceId: name}, geraete:{deviceId:{name, app, stand, nr, seen}}, app, nr,
//                  lastIds:{server: id}, lastPollAt, lastDeepAt, lastSentAt, lastError, pauseUntil, fails,
//                  hallo (Stand der anderen anfragen), owes:{seit} (uns wurde gefragt), announced, ablage:{stand, at, slot}, ablageFail, askedAt, retry,
//                  joining, alt:{secret, at} (beide haben sich gegenseitig gescannt)}
// kv 'verbindung:gesendet' {datensatzId: Prüfsumme} · kv 'verbindung:gelesen' {nachrichtenId: Zeit}

import { registerModule } from '../../core/registry.js';
import { kv } from '../../core/db.js';
import { emit, on } from '../../core/events.js';
import { APP_VERSION } from '../../version.js';
import { h, icon, card, pageHeader, toast, confirmDialog, openSheet, textInput } from '../../core/ui.js';
import { payloadOf, importPayload, summarize, appUrl } from './teilen.js';
import { collect, checksum, sharedId, sigOf } from './stand.js';
import { me, SHARED_KV, EXTRA_SYNC_KINDS } from './filme-store.js';
import { userKey } from '../fitness/ratings.js';
import { qrSvg } from './qr.js';
import { describe, notifyLines } from '../hub/benachrichtigung.js';
import { runSync } from './sync-knopf.js';

const HOSTS = ['ntfy.adminforge.de', 'ntfy.envs.net', 'ntfy.mzte.de'];   // alle in Deutschland
const COPIES = 2;                      // auf so vielen Servern liegt jede Nachricht
const MIN = 60 * 1000; const DAY = 864e5;
const POLL_MS = 15 * 1000;
const POLL_HIDDEN_MS = 30 * 1000;      // im Hintergrund seltener – solange der Browser Mathub laufen lässt
const DEEP_MS = 5 * MIN;               // so oft auch in die Ablage schauen
const SEND_GAP_MS = 10 * 1000;         // bei vielen Änderungen hintereinander bündeln (öffentliche Server schonen)
const ABLAGE_GAP_MS = 3 * MIN;         // Ablage, solange die App offen ist
const CHUNK = 3600;                    // ntfy: Nachricht max. 4 KB
const RESYNC_MS = 11 * 3600 * 1000;    // Gegenüber mit App vor 0.36: länger weg → kompletten Stand schicken
const ZETTEL_PUFFER_MS = 30 * DAY;     // Sicherheitsabstand, falls ein Abgleich verloren ging
const ABLAGE_DAYS = 2;                 // danach erneuern (sie verfällt nach 3,5 Tagen)
const ABLAGE_ZETTEL_MS = 45 * DAY;     // Ablage klein halten: nur neuere Zettel (das Zettelglas wächst über Jahre)
const LIVE_MS = 2 * MIN;               // Gegenüber gilt als „gerade da“
const GESENDET = 'verbindung:gesendet'; const GELESEN = 'verbindung:gelesen';

// ---------- Zustand ----------
export async function connection() { return kv.get('verbindung', null); }
export const isPaired = async () => !!(await connection())?.secret;
async function saveConnection(patch) {
  const c = { ...(await connection()), ...patch };
  await kv.set('verbindung', c);
  emit('verbindung:changed', c);
  return c;
}

/** Alles, was senden/empfangen will, läuft nacheinander. */
let chain = Promise.resolve();
function queue(fn) { const p = chain.then(fn); chain = p.catch(() => {}); return p; }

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
/** Anfrage an einen Server. Antwortet er nicht oder lehnt er ab, wird er 5 Min. übersprungen. */
const down = new Map();   // Server → bis wann überspringen
async function request(host, path, opts, what) {
  const skip = () => down.set(host, Date.now() + 5 * MIN);
  let res;
  try { res = await fetch(`https://${host}/${path}`, { ...opts, ...(AbortSignal.timeout ? { signal: AbortSignal.timeout(12000) } : {}) }); }
  catch (err) { skip(); throw Object.assign(new Error(`offline: ${what} (${host}: ${err.message || err.name})`), { offline: true }); }
  if (!res.ok) { skip(); throw new Error(`${host} antwortet mit ${res.status}`); }
  down.delete(host);
  return res;
}
/** Server in Reihenfolge, die gerade übersprungenen zuletzt. */
const hostsNow = () => [...HOSTS].sort((a, b) => (down.get(a) > Date.now()) - (down.get(b) > Date.now()));

const publishTo = (host, topic, body, params) => request(host, topic + (params ? '?' + new URLSearchParams(params) : ''), { method: 'POST', body }, 'Senden');
/** Auf alle warten – aber höchstens 4 s länger als auf den ersten Erfolg, damit ein hängender Server nicht bremst. */
function settle(promises) {
  return Promise.race([
    Promise.allSettled(promises),
    Promise.any(promises).then(() => new Promise((res) => setTimeout(res, 4000)), () => {}),
  ]);
}
/** An zwei Server zugleich senden; klappt es bei einem nicht, springt der nächste ein. Fehler nur, wenn keiner annimmt. */
async function publish(topic, body, params) {
  const left = hostsNow(); let ok = 0; let error = null;
  await settle(Array.from({ length: COPIES }, async () => {
    while (left.length) {
      try { await publishTo(left.shift(), topic, body, params); ok++; return; } catch (err) { error ||= err; }
    }
    throw error;
  }));
  if (!ok) throw error;
}

/** Nachricht verschlüsselt senden (bei Bedarf in Teile zerlegt). slot: in die Ablage statt sofort. */
async function send(msg, { slot } = {}) {
  const c = await connection();
  const { topic, key } = await keys(c.secret);
  const nr = (c.nr || 0) + 1;
  await saveConnection({ nr });
  const sealed = await seal({ v: 1, device: c.deviceId, name: me(), app: APP_VERSION, nr, ...msg }, key);
  const id = randomB64(6);
  const parts = Math.ceil(sealed.length / CHUNK) || 1;
  for (let i = 0; i < parts; i++) {
    // Gleiche sequence-id ersetzt die bisherige geplante Nachricht. Zwei Plätze im Wechsel: Bricht das Ablegen ab, gilt der alte noch.
    const params = slot == null ? null : { delay: '3d', 'sequence-id': `${c.deviceId}-${slot}-${i}` };
    await publish(topic, `m1|${id}|${i}|${parts}|${sealed.slice(i * CHUNK, (i + 1) * CHUNK)}`, params);
  }
}

async function fetchFrom(host, topic, since, { deep = false } = {}) {
  const res = await request(host, `${topic}/json?poll=1&since=${encodeURIComponent(since)}${deep ? '&sched=1' : ''}`, { cache: 'no-store' }, 'Empfangen');
  return (await res.text()).split('\n').filter(Boolean).map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter((m) => m?.event === 'message');
}
/** Von allen Servern holen (den Reserve-Server nur bei deep). since: {server: letzte id}. → {server: [Nachrichten]} */
async function fetchMessages(topic, since, { deep = false } = {}) {
  const up = HOSTS.filter((host) => !(down.get(host) > Date.now()));
  const hosts = deep ? (up.length ? up : HOSTS) : hostsNow().slice(0, COPIES);
  const out = {}; let error = null;
  await settle(hosts.map((host) => fetchFrom(host, topic, since?.[host] || '12h', { deep })
    .then((list) => { out[host] = list; }, (err) => { error ||= err; throw err; })));
  const got = { ...out };   // was jetzt noch nachkommt, holt der nächste Durchgang
  if (!Object.keys(got).length) throw error;
  return got;
}

/**
 * Teile zusammensetzen (auch über Server hinweg) und entschlüsseln. skip: schon gelesene Nachrichten-ids.
 * → {msgs: [{id, time, msg}], lastIds}: lastIds rückt nie über eine noch unvollständige Nachricht hinaus,
 *   sonst ginge sie verloren, wenn die App vor dem letzten Teil geschlossen wird.
 */
async function assemble(lists, key, skip = {}) {
  const store = new Map(); const msgs = []; const live = {};
  const now = Date.now() / 1000;
  for (const [host, list] of Object.entries(lists)) {
    live[host] = [];
    for (const m of list) {
      const planned = m.time > now + 3600;   // aus der Ablage – noch nicht zugestellt
      const entry = { ntfyId: m.id, part: null };
      if (!planned) live[host].push(entry);
      const [tag, id, i, n, chunk] = String(m.message || '').split('|');
      if (tag !== 'm1' || !chunk || skip[id]) continue;
      const p = store.get(id) || { parts: [], n: Number(n), time: m.time, planned, done: false };
      p.parts[Number(i)] = chunk; store.set(id, p); entry.part = p;
      if (p.done || p.parts.filter(Boolean).length < p.n) continue;
      p.done = true;
      try { msgs.push({ id, time: planned ? now : m.time, planned, msg: await open(p.parts.join(''), key) }); } catch { /* fremd/defekt → ignorieren */ }
    }
  }
  const lastIds = {};
  for (const [host, list] of Object.entries(live)) {
    for (const l of list) {
      if (l.part && !l.part.done && now - l.part.time < 15 * 60) break;   // Rest kommt noch (nach 15 Min. aufgeben)
      lastIds[host] = l.ntfyId;
    }
  }
  // Sofort-Nachrichten vor der Ablage, jeweils nach Zeit – unabhängig vom Server
  msgs.sort((a, b) => a.planned - b.planned || a.time - b.time);
  return { msgs, lastIds };
}

/** Fürs Melden: Neues seit der letzten Meldung nur ansehen, nicht übernehmen (Service Worker, App geschlossen). */
export async function peekNew() {
  const c = await connection();
  if (!c?.secret) return [];
  const { topic, key } = await keys(c.secret);
  const since = { ...c.lastIds, ...(await kv.get('notify:lastIds', {})) };
  const { msgs, lastIds } = await assemble(await fetchMessages(topic, since), key, await kv.get(GELESEN, {}));
  const lines = [];
  for (const { msg } of msgs) if (msg.device !== c.deviceId && msg.payload) lines.push(...await describe(msg.payload, msg.name).catch(() => []));
  await kv.set('notify:lastIds', { ...since, ...lastIds });
  return lines;
}

/** Diese Datensätze kennt der Kanal jetzt – nicht noch einmal (zurück)schicken. */
async function markKnown(entries) {
  const sent = await kv.get(GESENDET, {});
  for (const [id, sig] of entries) sent[id] = sig;
  await kv.set(GESENDET, sent);
}
const sigsOf = (p) => [
  ...(p.films || []).map((r) => [r.id, sigOf({ ...r, kind: 'film' })]),
  ...Object.entries(p.items || {}).flatMap(([kind, l]) => l.map((r) => [r.id, sigOf({ ...r, kind })])),
  ...Object.entries(p.shared || {}).map(([k, r]) => [sharedId(k), sigOf(r)]),
];

/** Neues holen und übernehmen. deep: auch die Ablage. → {changed, from:Set} */
async function receive({ deep = false } = {}) {
  const c = await connection();
  const { topic, key } = await keys(c.secret);
  const read = await kv.get(GELESEN, {});
  const { msgs, lastIds } = await assemble(await fetchMessages(topic, c.lastIds, { deep }), key, read);
  const since = { ...c.lastIds, ...lastIds };
  let changed = 0; const from = new Set(); const news = [];
  const partners = { ...(c.partners || {}) }; const geraete = { ...(c.geraete || {}) };
  const alone = !Object.keys(partners).length;
  let owes = c.owes || null;
  for (const { id, time, planned, msg } of msgs) {
    read[id] = Math.round(time);
    if (!msg || msg.device === c.deviceId) continue;
    // Eine unbrauchbare Nachricht darf den Abgleich nicht aufhalten.
    try {
      if (msg.payload) {
        if (typeof document !== 'undefined' && document.visibilityState !== 'visible') news.push(...await describe(msg.payload, msg.name).catch(() => []));
        const r = await importPayload(msg.payload, { oldPeer: !msg.stand });
        await markKnown(sigsOf(msg.payload));
        if (r.changed) { changed += r.changed; from.add(msg.name || 'jemandem'); }
      }
      if (msg.type === 'hallo') owes = { seit: Math.min(owes?.seit ?? Infinity, msg.seit || 0), stand: owes ? null : msg.stand || null };
      const g = geraete[msg.device];
      if (!g || !msg.nr || msg.nr > (g.nr || 0)) {
        geraete[msg.device] = { name: msg.name || g?.name || '', app: msg.app || null, stand: msg.stand || null, nr: msg.nr || 0, seen: Math.max(g?.seen || 0, planned ? msg.at || 0 : time * 1000) };
        partners[msg.device] = msg.name || partners[msg.device] || '';
      }
    } catch (err) { console.warn('Nachricht übersprungen:', err); }
  }
  if (alone && Object.keys(partners).length) toast(`Verbunden mit ${Object.values(partners).filter(Boolean).join(', ') || 'dem anderen Handy'} 🎉`, { duration: 4000 });
  if (msgs.length) await kv.set(GELESEN, Object.fromEntries(Object.entries(read).filter(([, t]) => t > Date.now() / 1000 - 5 * 86400)));
  await saveConnection({ partners, geraete, owes, lastPollAt: Date.now(), ...(deep ? { lastDeepAt: Date.now() } : {}), lastIds: since });
  await kv.set('notify:lastIds', since);    // Gesehenes nicht noch einmal aus dem Hintergrund melden
  if (news.length) await notifyLines(news).catch(() => {});
  return { changed, from };
}

/** Senden, was der Kanal noch nicht kennt – oder den kompletten Stand, wenn gefragt wurde (owes) bzw. wir fragen (hallo). */
async function sendState({ full = false } = {}) {
  const c = await connection();
  const all = await collect();
  const stand = checksum(all);
  const sent = await kv.get(GESENDET, {});
  const isNew = (x) => sent[x.id] !== x.sig;
  const owes = c.owes && c.owes.stand !== stand ? c.owes : null;   // hat denselben Stand → Prüfsumme melden genügt
  let list = all.filter(isNew); let type = 'neu';
  if (full || c.hallo || owes) {
    type = c.hallo ? 'hallo' : 'voll';
    // Ältere Zettel hat das andere Handy schon, wenn es seit … dabei ist
    const since = !full && !c.hallo && owes?.seit ? owes.seit - ZETTEL_PUFFER_MS : 0;
    list = all.filter((x) => isNew(x) || x.kind !== 'zettel' || (x.rec.updatedAt || 0) > since);
  }
  if (!list.length && type === 'neu' && c.announced === stand && !c.owes) return;   // nichts Neues, Prüfsumme schon gemeldet
  const payload = list.length ? payloadOf(list) : null;
  await send({ type, stand, at: Date.now(), payload, info: payload ? summarize(payload) : '', ...(type === 'hallo' && c.joining ? { join: true } : {}) });
  await markKnown(list.map((x) => [x.id, x.sig]));
  await saveConnection({ announced: stand, hallo: false, joining: false, owes: null, lastSentAt: Date.now() });
}

/** Kompletten Stand in die Ablage legen, falls dort noch ein anderer liegt (oder er bald verfällt). */
async function deposit() {
  const c = await connection();
  if (!Object.keys(c.partners || {}).length) return;
  const all = await collect();
  const stand = checksum(all);
  if (c.ablage?.stand === stand && Date.now() - c.ablage.at < ABLAGE_DAYS * DAY) return;
  const slot = 1 - (c.ablage?.slot || 0);
  const since = Date.now() - ABLAGE_ZETTEL_MS;
  await send({ type: 'ablage', stand, at: Date.now(), payload: payloadOf(all.filter((x) => x.kind !== 'zettel' || (x.rec.updatedAt || 0) > since)) }, { slot });
  await saveConnection({ ablage: { stand, at: Date.now(), slot } });
}

/** Beide Handys sind da, haben nichts mehr zu senden und trotzdem verschiedene Prüfsummen → kompletten Stand austauschen. */
async function repair() {
  const c = await connection();
  const g = Object.values(c.geraete || {}).find((x) => x.stand && x.app === APP_VERSION && Date.now() - x.seen < LIVE_MS && x.stand !== c.announced);
  if (!g) { if (c.retry) await saveConnection({ retry: null }); return; }
  const key = c.announced + g.stand;
  if (c.retry?.key !== key) { await saveConnection({ retry: { key, at: Date.now(), n: 0 } }); return; }
  if (c.retry.n >= 3 || Date.now() - c.retry.at < 40 * 1000 * (1 + c.retry.n)) return;
  await saveConnection({ hallo: true, retry: { key, at: Date.now(), n: c.retry.n + 1 } });
  await sendState();
}

/** Haben sich beide gleichzeitig gegenseitig gescannt, sitzt jeder im Kanal des anderen → beide nehmen denselben (den kleineren). */
async function healCrossing() {
  const c = await connection();
  if (!c.alt) return;
  if (Date.now() - c.alt.at > DAY) { await saveConnection({ alt: null }); return; }
  const old = await derive(c.alt.secret);
  const { msgs } = await assemble(await fetchMessages(old.topic, {}), old.key);
  // Nur ein Beitritt zur selben Zeit zählt – nicht jemand, mit dem der alte Kanal schon länger verbunden war
  if (!msgs.some(({ msg, time }) => msg.join && msg.device !== c.deviceId && Math.abs(time * 1000 - c.alt.at) < 10 * MIN)) return;
  const secret = [c.secret, c.alt.secret].sort()[0];
  if (secret === c.secret) { await saveConnection({ alt: null }); return; }
  await kv.set(GESENDET, {});
  await saveConnection({ secret, alt: null, lastIds: {}, hallo: true });
  await receive({ deep: true });
  await sendState();
}

// ---------- Ablauf ----------
/** deep: auch die Ablage der anderen holen · store: eigenen Stand gleich ablegen · quick: App wird verlassen, nur noch senden */
async function cycle({ deep = false, manual = false, store = false, quick = false } = {}) {
  let c = await connection();
  if (!c?.secret) return { changed: 0, from: new Set() };
  if (navigator.onLine === false) { await saveConnection({ lastError: 'offline' }); return { changed: 0, from: new Set(), error: 'offline' }; }
  if (!manual && c.app === APP_VERSION && c.pauseUntil > Date.now()) return { changed: 0, from: new Set(), error: c.lastError };
  let res = { changed: 0, from: new Set() }; let error = null;
  try {
    // Neue App-Version (kennt evtl. mehr Datenarten) → einmal alles austauschen
    if (c.app !== APP_VERSION) { await kv.set(GESENDET, {}); c = await saveConnection({ app: APP_VERSION, hallo: true, pauseUntil: 0, fails: 0, ablageFail: 0 }); }
    // Gegenüber mit App vor 0.36 hat keine Ablage → nach langer Pause wie früher nachfragen
    const peers = Object.values(c.geraete || {});
    if ((!peers.length || peers.some((g) => !g.stand && Date.now() - g.seen < 30 * DAY)) && !(Date.now() - c.lastPollAt < RESYNC_MS)) await saveConnection({ hallo: true });
    if (!quick) {
      deep ||= !(Date.now() - c.lastDeepAt < DEEP_MS);
      res = await receive({ deep });
      if (deep || Date.now() - c.alt?.at < 10 * MIN) await healCrossing();
    }
    await sendState();
    if (!quick) await repair();
    c = await connection();
    const age = Date.now() - (c.ablage?.at || 0);
    const due = age > ABLAGE_DAYS * DAY || (c.ablage?.stand !== c.announced && age > ABLAGE_GAP_MS && Date.now() - lastChange > MIN);
    // Klappt das Ablegen nicht, läuft der direkte Abgleich trotzdem weiter (nächster Versuch frühestens in 30 Min.)
    if ((store || due) && !(Date.now() - c.ablageFail < 30 * MIN)) {
      try { await deposit(); } catch (err) { console.warn('Ablage:', err); if (!err.offline) await saveConnection({ ablageFail: Date.now() }); }
    }
  } catch (err) {
    error = String(err.message || err);
    console.warn('Abgleich:', err);
  }
  c = await connection();
  if (c?.secret) {
    // Dienst überlastet → Pausen verdoppeln (30 s … 15 Min.), statt ihn weiter zu belasten
    const fails = error && !error.startsWith('offline') ? (c.fails || 0) + 1 : 0;
    await saveConnection({ lastError: error, fails, pauseUntil: fails ? Date.now() + Math.min(15 * MIN, 15000 * 2 ** fails) : 0 });
  }
  if (res.changed && !manual) toast(`Neu von ${[...res.from].join(', ')}: ${res.changed} ${res.changed === 1 ? 'Änderung' : 'Änderungen'}`, { duration: 3500 });
  return { ...res, error };
}

let busy = null; let lastChange = 0;
export function syncNow(opts) {
  if (opts) return queue(() => cycle(opts));
  if (!busy) busy = queue(() => cycle()).finally(() => { busy = null; });
  return busy;
}

/** Aktuelles Gerät je Person (nach Neuinstallation hat dieselbe Person eine neue deviceId). */
function peersOf(c) {
  const byName = new Map();
  for (const g of Object.values(c?.geraete || {})) {
    const k = userKey(g.name); const old = byName.get(k);
    if (Date.now() - g.seen < 60 * DAY && (!old || g.seen > old.seen)) byName.set(k, g);
  }
  return [...byName.values()].sort((a, b) => b.seen - a.seen);
}

/** Für die Anzeige: {paired, peers:[{name, app, seen, same: true|false|null}], same, outdated:[Namen], error} – same null = noch unbekannt. */
export async function syncStatus() {
  const c = await connection();
  if (!c?.secret) return { paired: false, peers: [], same: null, outdated: [], error: null };
  const mine = checksum(await collect());
  const peers = peersOf(c).map((g) => ({ ...g, same: g.stand ? g.stand === mine : null }));
  const older = (v) => !v || v.split('.').map(Number).reduce((r, n, i) => r || n - Number(APP_VERSION.split('.')[i]), 0) < 0;
  return {
    paired: true, peers, error: c.lastError || null, checkedAt: c.lastPollAt || null,
    same: !peers.length || peers.some((p) => p.same === null) ? null : peers.every((p) => p.same),
    outdated: peers.filter((p) => older(p.app)).map((p) => p.name || 'Das andere Handy'),
    sameName: peers.some((p) => userKey(p.name) && userKey(p.name) === userKey(me())),
  };
}

/**
 * Sync-Knopf: kompletten Stand der anderen Handys holen – aus der Ablage (auch wenn Mathub dort zu ist) und, falls gerade
 * jemand da ist, direkt. Der eigene Stand geht dabei mit. → {changed, from:Set, error, status, answered}
 */
export async function fetchPeers({ wait = 9000 } = {}) {
  const r = await syncNow({ deep: true, manual: true });
  let { changed, error } = r; const from = new Set(r.from); let answered = false;
  let status = await syncStatus();
  if (!error && status.paired && status.same !== true) {
    const before = (await connection()).geraete || {};
    // höchstens alle 20 s nachfragen, auch wenn jemand mehrmals tippt
    if (!((await connection()).askedAt > Date.now() - 20000)) await saveConnection({ hallo: true, askedAt: Date.now() });
    const until = Date.now() + wait;
    for (;;) {
      const x = await syncNow({ manual: true, store: true });
      changed += x.changed; x.from.forEach((n) => from.add(n)); error = x.error;
      status = await syncStatus();
      answered = Object.entries((await connection()).geraete || {}).some(([id, g]) => g.nr > (before[id]?.nr || 0) || (!g.nr && g.seen > (before[id]?.seen || 0)));
      if (error || status.same === true || Date.now() > until) break;
      await new Promise((res) => setTimeout(res, 2200));
    }
  }
  return { changed, from, error, status, answered };
}

let started = false; let debounce = null;
function start() {
  if (started || typeof document === 'undefined') return;
  started = true;
  const visible = () => document.visibilityState === 'visible';
  setInterval(() => { if (visible()) syncNow(); }, POLL_MS);
  // Im Hintergrund weiter nachsehen (für Benachrichtigungen), solange der Browser Mathub laufen lässt
  setInterval(() => { if (!visible()) syncNow(); }, POLL_HIDDEN_MS);
  // Zurück in der App: gleich nachsehen, auch in der Ablage. Beim Verlassen: eigenen Stand ablegen.
  document.addEventListener('visibilitychange', () => { isPaired().then((p) => { if (p) syncNow(visible() ? { deep: true } : { store: true, quick: true }); }); });
  addEventListener('online', () => syncNow({ deep: true }));
  on('data:changed', async (e) => {
    const relevant = (e?.store === 'items' && (e.kind === 'film' || EXTRA_SYNC_KINDS.includes(e.kind)))
      || (e?.store === 'kv' && SHARED_KV.includes(e.type));
    if (!relevant || ['import', 'seed'].includes(e.source)) return;
    lastChange = Date.now();
    const c = await connection();
    if (!c?.secret) return;
    clearTimeout(debounce);
    debounce = setTimeout(() => syncNow(), Math.max(2500, (c.lastSentAt || 0) + SEND_GAP_MS - Date.now()));
  });
  setTimeout(() => { if (visible()) syncNow({ deep: true }); }, 1200);
}

// ---------- Koppeln ----------
export async function createPairing() {
  const c = (await connection()) || {};
  const secret = c.secret || randomB64(32);
  if (!c.secret) await kv.set(GESENDET, {});
  await saveConnection({ secret, deviceId: c.deviceId || randomB64(8), partners: c.partners || {} });
  return `${appUrl()}#/koppeln?k=${secret}`;
}

async function joinPairing(secret) {
  await queue(async () => {
    const c = (await connection()) || {};
    if (c.secret === secret) { await saveConnection({ hallo: true }); return; }   // schon gekoppelt, nur noch einmal gescannt
    await kv.set(GESENDET, {});
    await kv.set('verbindung', {
      secret, deviceId: c.deviceId || randomB64(8), nr: c.nr || 0, app: APP_VERSION, partners: {}, geraete: {}, lastIds: {}, lastPollAt: null,
      hallo: true, joining: true, ...(c.secret ? { alt: { secret: c.secret, at: Date.now() } } : {}),
    });
  });
  derived = null;
  await syncNow({ deep: true, manual: true });   // holt Vorhandenes, schickt eigenen Stand und bittet um den der anderen
}

export async function unpair() {
  const c = await connection();
  await kv.set('verbindung', c?.deviceId ? { deviceId: c.deviceId, nr: c.nr || 0 } : null);
  await kv.set(GESENDET, {});
  emit('verbindung:changed', null);
}

async function joined() {
  const names = Object.values((await connection())?.partners || {}).filter(Boolean);
  toast(names.length ? `Verbunden mit ${names.join(', ')} 🎉` : 'Gekoppelt – jetzt Mathub auf dem anderen Handy öffnen', { duration: 4500 });
}

/** Kurze Kennung des Kanals: Nur wenn sie auf beiden Handys gleich ist, sind sie miteinander gekoppelt. */
async function channelCode(secret) { return (await keys(secret)).topic.slice(7, 11).toUpperCase(); }

/** Verbindung Schritt für Schritt prüfen, mit Testnachricht in einem eigenen Kanal. onStep(ok, Text) */
async function diagnose(onStep) {
  const c = await connection();
  const step = async (label, fn) => {
    const t = Date.now();
    try { const x = await fn(); onStep(true, `${label}${x ? `: ${x}` : ''} (${Date.now() - t} ms)`); return true; } catch (err) { onStep(false, `${label}: ${err.message || err}`); return false; }
  };
  onStep(navigator.onLine !== false, `Handy ist ${navigator.onLine === false ? 'offline' : 'online'}`);
  const test = 'mathubtest_' + hex(crypto.getRandomValues(new Uint8Array(10)));
  await Promise.all(HOSTS.map((host) => step(host.replace(/^ntfy\./, ''), async () => {
    await publishTo(host, test, 'test');
    for (let i = 0; i < 5; i++) {
      if ((await fetchFrom(host, test, '10m')).length) return 'Senden und Empfangen klappt';
      await new Promise((res) => setTimeout(res, 1200));
    }
    throw new Error('Testnachricht kam nicht zurück');
  })));
  if (!c?.secret) return;
  await step('Euer Kanal', async () => {
    const { topic, key } = await keys(c.secret);
    const { msgs } = await assemble(await fetchMessages(topic, {}, { deep: true }), key);
    const others = msgs.filter(({ msg }) => msg.device !== c.deviceId);
    return `${msgs.length} Nachrichten, davon ${others.length} von anderen Handys${others.length ? ` (${[...new Set(others.map(({ msg }) => msg.name || 'ohne Name'))].join(', ')})` : ''}`;
  });
}

/** Beim Start: per QR-Code/Link geöffnet? */
async function launch() {
  const m = location.hash.match(/^#\/koppeln\?k=([\w-]{40,})/);
  if (m) {
    history.replaceState(null, '', location.pathname + location.search + '#/verbinden');
    await joinPairing(m[1]);
    setTimeout(joined, 400);
  }
  start();
}

/** Eigenen kompletten Stand sofort schicken und ablegen. */
async function sendFull() {
  return queue(async () => {
    try { await sendState({ full: true }); await deposit(); return {}; }
    catch (err) { return { error: String(err.message || err) }; }
  });
}

// ---------- Seite ----------
export const errorText = (e) => (e.startsWith('offline') ? (navigator.onLine === false ? 'Gerade offline' : 'Server gerade nicht erreichbar – wird weiter versucht') : / 429$/.test(e) ? 'Die Server sind gerade ausgelastet – gleich nochmal' : e);

/** [CSS-Klasse, Überschrift, Erklärung] zum Abgleich-Zustand. */
export function statusText(st) {
  const names = st.peers.map((p) => p.name || 'dem anderen Handy').join(', ');
  if (st.outdated.length) return ['warn', 'Unterschiedliche App-Versionen', `${st.outdated.join(', ')}: Mathub dort öffnen und bei „Neue Version verfügbar“ auf „Aktualisieren“ tippen.`];
  if (!st.peers.length) return ['warn', 'Noch keine Rückmeldung', 'Mathub auf dem anderen Handy öffnen und dort ggf. „Aktualisieren“ antippen. Ist die Kennung dort eine andere, den QR-Code neu scannen.'];
  if (st.same) return ['ok', 'Gleicher Stand', `Alles stimmt mit ${names} überein – per Prüfsumme verglichen.`];
  const p = st.peers.find((x) => !x.same);
  return ['warn', 'Noch nicht gleich', `Gleicht sich ab, sobald ${p?.name || 'das andere Handy'} Mathub wieder öffnet.`];
}

function ago(t) {
  if (!t) return 'noch nie';
  const s = Math.round((Date.now() - t) / 1000);
  return s < 60 ? 'gerade eben' : s < 3600 ? `vor ${Math.round(s / 60)} Min.` : `vor ${Math.round(s / 3600)} Std.`;
}

/** Karte „Verbunden mit …“ mit Zustand, Anwesenheit und Knöpfen. */
async function stateCard() {
  const c = await connection();
  if (!c?.secret) return null;
  const st = await syncStatus();
  const partners = [...new Set(Object.values(c.partners || {}).filter(Boolean))];
  const [cls, head, sub] = statusText(st);
  const row = (k, v) => h('div', null, h('span', { class: 'muted' }, k), h('span', null, v));
  return card(partners.length ? `Verbunden mit ${partners.join(', ')}` : 'Bereit – warte auf das andere Handy', { iconName: 'share', cls: 'conn-card' },
    partners.length ? h('div', { class: `conn-state ${cls}` }, h('span', { class: 'sync-dot' }), h('div', null, h('strong', null, head), h('div', { class: 'small muted' }, sub)))
      : h('p', { class: 'small muted' }, 'Die Kennung unten muss auf beiden Handys gleich sein. Ist sie verschieden, scannt eine Person den QR-Code der anderen.'),
    h('div', { class: 'kv-list small' },
      row('Kennung (auf beiden gleich?)', h('strong', { class: 'conn-code' }, await channelCode(c.secret))),
      row('Zuletzt nachgesehen', ago(c.lastPollAt)),
      st.peers.map((p) => row(`${p.name || 'Anderes Handy'} war da`, `${ago(p.seen)}${p.app ? ` · v${p.app}` : ''}`)),
      row('Version auf diesem Handy', `v${APP_VERSION}`),
      c.lastError ? row('Hinweis', errorText(c.lastError)) : null,
      /^offline: /.test(c.lastError || '') ? row('Einzelheiten', c.lastError.slice(9)) : null),
    st.sameName ? h('div', { class: 'banner small' }, icon('info'), h('span', null, `Beide Handys heißen „${me()}“. Bewertungen und Zettel zählen dann als eine Person – gib einem Handy unter Einstellungen → Profil einen anderen Namen.`)) : null,
    h('div', { class: 'btn-row' },
      h('button', { class: 'btn btn-primary', onclick: (e) => runSync(e.currentTarget) }, icon('refresh', 16), ' Stand holen'),
      h('button', { class: 'btn', onclick: async () => { const r = await sendFull(); toast(r.error ? errorText(r.error) : 'Kompletter Stand gesendet'); } }, 'Alles senden')),
    h('button', { class: 'btn small', onclick: openCheck }, 'Verbindung prüfen'));
}

/** Fenster „Verbindung prüfen“: zeigt Schritt für Schritt, was geht und was nicht. */
export async function openCheck() {
  const c = await connection();
  const list = h('ul', { class: 'diag small' });
  openSheet({ title: 'Verbindung prüfen', body: [h('p', { class: 'small muted' }, `${c?.secret ? `Kennung ${await channelCode(c.secret)} · ` : ''}v${APP_VERSION}`), list] });
  await diagnose((ok, text) => list.append(h('li', { class: ok ? 'ok' : 'bad' }, `${ok ? '✓' : '✗'} ${text}`)));
  list.append(h('li', { class: 'muted' }, 'Fertig.'));
}

async function render(el, ctx) {
  if (ctx.query.k) {   // Link angetippt, während Mathub offen war
    await joinPairing(ctx.query.k);
    await joined();
    ctx.navigate('/verbinden', {}, { replace: true });
    return;
  }
  el.append(pageHeader('Verbinden', {
    eyebrow: 'Automatisch teilen',
    actions: h('a', { class: 'icon-btn', href: '#/filme', 'aria-label': 'Zurück' }, icon('x')),
  }));
  const link = await createPairing();
  const c = await connection();
  {
    const box = h('div'); el.append(box);
    let timer = null;
    const draw = async () => {
      if (box.querySelector('.syncing')) { clearTimeout(timer); timer = setTimeout(draw, 600); return; }   // Drehsymbol nicht abbrechen
      const x = await stateCard();
      if (x && box.firstElementChild?.outerHTML !== x.outerHTML) box.replaceChildren(x);   // nur bei Änderung – sonst ginge ein Tippen ins Leere
    };
    await draw();
    // Karte bleibt aktuell; solange noch niemand da ist, öfter nachsehen (höchstens 3 Min.)
    const since = Date.now(); let ran = false;
    const off = on('verbindung:changed', () => {
      if (ran && !box.isConnected) { off(); return; }
      clearTimeout(timer); timer = setTimeout(draw, 250);
    });
    const fast = setInterval(async () => {
      if (box.isConnected) ran = true; else if (ran) { clearInterval(fast); off(); return; }
      if (Date.now() - since > 3 * MIN || Object.keys((await connection())?.partners || {}).length) { clearInterval(fast); return; }
      if (document.visibilityState === 'visible') syncNow({ deep: true });
    }, 5000);
  }
  el.append(card(Object.keys(c.partners || {}).length ? 'Weiteres Handy koppeln' : 'Handy koppeln', { iconName: 'plus' },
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
  const paste = textInput({ placeholder: 'Link vom anderen Handy', 'aria-label': 'Link vom anderen Handy' });
  el.append(card('Link einfügen', { iconName: 'edit' },
    h('p', { class: 'small muted' }, 'Öffnet sich beim Scannen ein Browser statt deiner Mathub-App? Dann ist nur der Browser gekoppelt. Lass dir den Link schicken (Knopf oben auf dem anderen Handy) und füge ihn hier in der App ein.'),
    h('div', { class: 'search-row shop-own' }, paste, h('button', {
      type: 'button', class: 'btn small', onclick: async () => {
        const k = paste.value.match(/(?:k=|^\s*)([\w-]{40,})/)?.[1];
        if (!k) { toast('Das ist kein Mathub-Link'); return; }
        await joinPairing(k); await joined(); ctx.refresh();
      },
    }, 'Koppeln'))));
  el.append(h('a', { class: 'btn block', href: '#/teilen' }, '💬 Stattdessen per WhatsApp teilen'));
  el.append(card('So funktioniert’s', { iconName: 'info' },
    h('p', { class: 'small muted' }, 'Änderungen laufen verschlüsselt über öffentliche ntfy-Server in Deutschland (adminforge.de, envs.net, mzte.de) – quelloffen, kostenlos, ohne Anmeldung. Sie sehen nur Datensalat. Beim Verlassen der App legt jedes Handy außerdem seinen kompletten Stand verschlüsselt dort ab (bis zu 3½ Tage). So holt sich das andere alles, auch wenn ihr Mathub nie gleichzeitig offen habt. Eine Prüfsumme zeigt, ob beide wirklich gleich sind.'),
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
