// Stand = alles, was gekoppelte Handys gemeinsam haben, samt Prüfsumme.
// Zwei Handys mit derselben Prüfsumme haben Datensatz für Datensatz dasselbe – so lässt sich „gleicher Stand“
// wirklich prüfen, statt es nur anzunehmen. Benutzt von teilen.js (Paket bauen, zusammenführen) und verbindung.js.

import { items } from '../../core/db.js';
import { canon } from '../../core/merge.js';
import { getSharedRecord, seedOnce, SHARED_KV, EXTRA_SYNC_KINDS } from './filme-store.js';

/** Schnelle 53-Bit-Prüfsumme (cyrb53) – kein Schutz gegen Absicht, nur zum Vergleichen. */
function hash(str) {
  let a = 0xdeadbeef; let b = 0x41c6ce57;
  for (let i = 0; i < str.length; i++) {
    const c = str.charCodeAt(i);
    a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}
export const sigOf = (rec) => hash(canon(rec));

/** Schlüssel eines geteilten kv-Werts in Listen und Prüfsummen. */
export const sharedId = (key) => 'kv:' + key;

/** Alle gemeinsamen Datensätze (auch Lösch-Markierungen): [{id, kind, rec, sig}] – kind 'kv' = geteilter Wert. */
export async function collect() {
  await seedOnce();
  const out = [];
  for (const kind of ['film', ...EXTRA_SYNC_KINDS]) for (const rec of await items.all(kind)) out.push({ id: rec.id, kind, rec, sig: sigOf(rec) });
  for (const key of SHARED_KV) {
    const rec = await getSharedRecord(key);
    if (rec) out.push({ id: sharedId(key), kind: 'kv', key, rec, sig: sigOf(rec) });
  }
  return out;
}

export const checksum = (list) => hash(list.map((x) => `${x.id}=${x.sig}`).sort().join('\n'));
