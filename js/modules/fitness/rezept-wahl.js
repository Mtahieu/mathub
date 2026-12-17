// Rezept-Matching – Daten. Jede Person wischt Rezepte nach rechts (Lust drauf) oder links (eher nicht).
// Ein Match ist ein Rezept, das mindestens zwei Personen wollen und niemand abgelehnt hat.
//
// items kind 'rezeptwahl': {id:'rezeptwahl:<rezeptId>@<person>', recipeId, user, name, vote: 1 | -1, updatedBy, deleted?}
//   person = normalisierter Name (wie bei Bewertungen) · jede Person ändert nur ihre eigenen Datensätze
//   Zurücknehmen = {deleted:true}. Wird wie Bewertungen mit gekoppelten Handys geteilt (EXTRA_SYNC_KINDS).
// Kein DOM hier – wird auch vom Service Worker (Benachrichtigungen) geladen.

import { items } from '../../core/db.js';

export const voteKind = 'rezeptwahl';
const norm = (name) => String(name || '').trim().toLowerCase().replace(/\s+/g, ' ');
const idOf = (recipeId, user) => `rezeptwahl:${recipeId}@${user}`;

/**
 * Alle Stimmen: {byRecipe: Map(recipeId → {likes:[{user,name,at}], nopes:[…], at}), mine: Map(recipeId → 1|-1), users: Map(user → name)}
 */
export async function loadVotes(myName = '') {
  const mineUser = norm(myName);
  const byRecipe = new Map(); const mine = new Map(); const users = new Map();
  for (const v of await items.all(voteKind)) {
    if (v.deleted || !v.recipeId || !v.user || !v.vote) continue;
    users.set(v.user, v.name || v.user);
    const r = byRecipe.get(v.recipeId) || { likes: [], nopes: [], at: 0 };
    (v.vote > 0 ? r.likes : r.nopes).push({ user: v.user, name: v.name || v.user, at: v.updatedAt || 0 });
    r.at = Math.max(r.at, v.updatedAt || 0);
    byRecipe.set(v.recipeId, r);
    if (v.user === mineUser) mine.set(v.recipeId, v.vote);
  }
  return { byRecipe, mine, users };
}

/** Matches, neueste zuerst: [{recipeId, likes, at}] */
export function matchesOf(votes) {
  return [...votes.byRecipe].filter(([, r]) => r.likes.length >= 2 && !r.nopes.length)
    .map(([recipeId, r]) => ({ recipeId, likes: r.likes, at: r.at }))
    .sort((a, b) => b.at - a.at);
}

/** Eigene Stimme setzen (1, -1) oder zurücknehmen (null). */
export async function castVote(recipeId, value, myName) {
  const user = norm(myName);
  if (!user || !recipeId) return null;
  const id = idOf(recipeId, user);
  if (!value) {
    const old = await items.get(id);
    if (old && !old.deleted) await items.put({ id, kind: voteKind, recipeId, user, name: myName.trim(), deleted: true, createdAt: old.createdAt, updatedBy: myName.trim() });
    return null;
  }
  return items.put({ id, kind: voteKind, recipeId, user, name: myName.trim(), vote: value > 0 ? 1 : -1, updatedBy: myName.trim() });
}

/** Eigene Stimmen zurücksetzen (nur die „Nein“ oder alle) – die der anderen bleiben. */
export async function resetMine(myName, { onlyNopes = false } = {}) {
  const user = norm(myName);
  let n = 0;
  for (const v of await items.all(voteKind)) {
    if (v.deleted || v.user !== user || (onlyNopes && v.vote > 0)) continue;
    await castVote(v.recipeId, null, myName); n++;
  }
  return n;
}

/** Hat jemand anderes als `user` dieses Rezept schon gewollt? (für Match-Meldungen, auch im Service Worker) */
export async function likedByOther(recipeId, user) {
  const list = await items.all(voteKind);
  return list.some((v) => !v.deleted && v.recipeId === recipeId && v.vote > 0 && v.user !== user);
}
