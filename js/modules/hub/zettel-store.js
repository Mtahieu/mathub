// Gemeinsame Daten und Helfer für Pinnwand und Zettelglas.
// Pinnwand: items kind 'notiz' – je Person nur der aktuelle Zettel.
// Zettelglas: items kind 'zettel' {id:'zettel:<person>:<createdAt>', text, author} – jeder je angepinnte Satz.
// Die id ergibt sich aus Person und Zeitpunkt, deshalb legen beide Handys unabhängig denselben Datensatz an.
// Endgültig löschen = {deleted:true}, wird geteilt.

import { items } from '../../core/db.js';
import { me } from '../freizeit/filme-store.js';
import { userKey } from '../fitness/ratings.js';

const KEEP_DAYS = 30;          // so lange hängt ein Zettel höchstens an der Pinnwand

export const zettelId = (n) => `zettel:${userKey(n.author || '?')}:${n.createdAt}`;
export const isMine = (n) => !!me() && userKey(n.author) === userKey(me());

/** Pinnwand: je Person nur die neueste Nachricht. */
export async function boardNotes() {
  const since = Date.now() - KEEP_DAYS * 864e5;
  const all = (await items.all('notiz')).filter((n) => !n.deleted && n.text && (n.createdAt || 0) > since)
    .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  const seen = new Set();
  return all.filter((n) => { const k = userKey(n.author); if (seen.has(k)) return false; seen.add(k); return true; });
}

/**
 * Zettel aufheben, falls noch nicht geschehen. Endgültig Gelöschtes kommt nicht wieder.
 * source 'import': zählt nicht als eigene Änderung (die Nachricht selbst löst das Teilen schon aus).
 */
export async function archive(n) {
  if (!n?.text || n.deleted || !n.createdAt) return;
  const id = zettelId(n);
  if (await items.get(id)) return;
  await items.putRaw({ id, kind: 'zettel', text: n.text, author: n.author, updatedBy: n.author, createdAt: n.createdAt, updatedAt: n.createdAt }, { source: 'import' });
}
export async function archiveBoard() {
  for (const n of await items.all('notiz')) await archive(n);
}

/** Endgültig löschen (auf allen gekoppelten Handys). */
export const deleteZettel = (n) => items.put({ id: zettelId(n), kind: 'zettel', author: n.author, createdAt: n.createdAt, deleted: true, updatedBy: me() });

/** Inhalt des Zettelglases: alles, was nicht mehr an der Pinnwand hängt – neueste zuerst. */
export async function jarNotes() {
  const onBoard = new Set((await boardNotes()).map(zettelId));
  return (await items.all('zettel')).filter((z) => !z.deleted && z.text && !onBoard.has(z.id))
    .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}

const HUES = [46, 345, 200, 140, 24, 268];
/** Feste Zettelfarbe pro Person; zwei Personen bekommen nie dieselbe. Liefert name → CSS-Style. */
export async function noteColors() {
  const names = [...(await items.all('zettel')), ...(await items.all('notiz'))].map((n) => n.author || '?');
  const map = new Map(); const used = new Set();
  for (const k of [...new Set([...names, me() || '?'].map(userKey))].sort()) {
    let x = 0;
    for (const ch of k) x = (x * 31 + ch.charCodeAt(0)) >>> 0;
    let i = x % HUES.length;
    for (let t = 0; used.has(i) && t < HUES.length; t++) i = (i + 1) % HUES.length;
    used.add(i); map.set(k, HUES[i]);
  }
  return (name) => `--pin-h: ${map.get(userKey(name || '?')) ?? HUES[0]}`;
}

/** Kurze Sätze groß, längere kleiner. */
export const sizeCls = (t) => (t.length <= 60 ? ' big' : t.length > 150 ? ' long' : '');
