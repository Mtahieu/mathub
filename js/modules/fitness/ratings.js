// Bewertungen (1–10 Punkte) für Filme und Rezepte – eine Bewertung pro Person.
// Person = der Name, den jede*r lokal in der App angibt (Einstellungen → Profil bzw. beim ersten Bewerten).
//
// items kind 'rating': {id:'rating:<key>@<person>', key, user:<person>, name, score 1–10, date, updatedBy, deleted?}
//   key: 'rezept:<rezeptId>' oder 'film:<filmId>' · person = normalisierter Name (klein, ohne doppelte Leerzeichen)
// Jede Person ändert nur ihren eigenen Datensatz – beim Teilen per WhatsApp überschreibt niemand die Bewertung
// eines anderen. Entfernen = Markierung {deleted:true}. Alte Einzel-Bewertungen mit 1–5 Sternen (bis 0.19)
// übernimmt Migration 7 (Sterne × 2 = Punkte).

import { items } from '../../core/db.js';
import { today } from '../../core/dates.js';
import { updateSettings } from '../../core/settings.js';
import { h, field, toast, openSheet, textInput, fmt } from '../../core/ui.js';
import { me } from '../freizeit/filme-store.js';

export const userKey = (name) => String(name || '').trim().toLowerCase().replace(/\s+/g, ' ');
export const filmRatingKey = (film) => 'film:' + film.id;
const recId = (key, user) => `rating:${key}@${user}`;

export const MAX_SCORE = 10;
/** Punktzahl eines Datensatzes (ältere Form mit 1–5 Sternen wird umgerechnet). */
const scoreOf = (r) => (r.score != null ? Number(r.score) : r.stars != null ? Number(r.stars) * 2 : null);

/**
 * Alle Bewertungen zusammengefasst: Map key → {avg, score (gerundeter Ø), count, list:[{user, name, score, date}], mine}
 */
export async function loadRatings() {
  const best = new Map();   // key|user → neuester Datensatz
  for (const r of await items.all('rating')) {
    if (!r.key) continue;
    const user = r.user || userKey(r.updatedBy) || '?';   // ältere Form (von Geräten vor 0.20)
    const k = `${r.key}|${user}`;
    const prev = best.get(k);
    // Auch Löschungen zählen mit: Ist die neueste Fassung gelöscht, lebt keine ältere wieder auf.
    if (!prev || (r.updatedAt || 0) > (prev.updatedAt || 0)) best.set(k, { ...r, user, name: r.name || r.updatedBy || 'Unbekannt' });
  }
  const mineUser = userKey(me());
  const out = new Map();
  for (const r of best.values()) {
    if (r.deleted) continue;
    const score = scoreOf(r);
    if (!score) continue;
    const s = out.get(r.key) || { list: [], count: 0, avg: 0, score: 0, mine: null };
    s.list.push({ user: r.user, name: r.name, score, date: r.date || null });
    if (mineUser && r.user === mineUser) s.mine = { score, date: r.date || null };
    out.set(r.key, s);
  }
  for (const s of out.values()) {
    s.count = s.list.length;
    s.avg = s.list.reduce((a, x) => a + x.score, 0) / s.count;
    s.score = Math.round(s.avg);
    s.list.sort((a, b) => (a.user === mineUser ? -1 : b.user === mineUser ? 1 : a.name.localeCompare(b.name, 'de')));
  }
  return out;
}

/** Eigene Bewertung setzen (score 1–10; null entfernt sie). Braucht einen Namen. */
export async function rate(key, score) {
  const name = me().trim();
  if (!key || !name) return null;
  const user = userKey(name);
  const id = recId(key, user);
  const existing = await items.get(id);
  if (!score) {
    if (existing && !existing.deleted) await items.put({ id, kind: 'rating', key, user, name, deleted: true, createdAt: existing.createdAt, updatedBy: name });
    return null;
  }
  const rec = { ...(existing || {}), id, kind: 'rating', key, user, name, score: Math.max(1, Math.min(MAX_SCORE, Math.round(score))), date: today(), updatedBy: name };
  delete rec.deleted;
  delete rec.stars;
  return items.put(rec);
}

/** Name geändert: eigene Bewertungen auf den neuen Namen umziehen. */
export async function renameRatings(oldName, newName) {
  const from = userKey(oldName); const to = userKey(newName);
  if (!from || !to || from === to) return;
  for (const r of await items.all('rating')) {
    if (r.deleted || r.user !== from) continue;
    const id = recId(r.key, to);
    if (!(await items.get(id))) await items.put({ id, kind: 'rating', key: r.key, user: to, name: newName.trim(), score: scoreOf(r), date: r.date, updatedBy: newName.trim() });
    await items.put({ id: r.id, kind: 'rating', key: r.key, user: from, name: r.name, deleted: true, createdAt: r.createdAt, updatedBy: newName.trim() });
  }
}

/** Fragt einmal nach dem Namen, falls noch keiner gesetzt ist. */
export function ensureName() {
  if (me().trim()) return Promise.resolve(true);
  return new Promise((resolve) => {
    const input = textInput({ placeholder: 'z. B. Mathieu', maxlength: 40 });
    let ok = false;
    const sheet = openSheet({
      title: 'Wie heißt du?',
      body: [
        h('p', { class: 'small muted' }, 'Deine Bewertungen stehen mit deinem Namen in der App – so sehen alle, wer wie bewertet hat (auch beim Teilen per WhatsApp).'),
        field('Dein Name', input),
      ],
      footer: [
        h('button', { class: 'btn', onclick: () => sheet.close() }, 'Abbrechen'),
        h('button', {
          class: 'btn btn-primary',
          onclick: async () => {
            const n = input.value.trim();
            if (!n) { toast('Bitte einen Namen eingeben'); return; }
            await updateSettings({ profile: { name: n } });
            ok = true;
            sheet.close();
          },
        }, 'Speichern'),
      ],
      onClose: () => resolve(ok),
    });
    setTimeout(() => input.focus(), 250);
  });
}

/** Kurztext für Listen/Karten, z. B. „8/10“ bzw. „Ø 7,5/10 (2)“. */
export function scoreText(sum) {
  if (!sum?.count) return '';
  return sum.count === 1 ? `${sum.score}/10` : `Ø ${fmt(sum.avg, 1)}/10 (${sum.count})`;
}

/** Auswahl 1–10 (erneutes Tippen auf die gewählte Zahl entfernt die Bewertung). */
export function scorePicker(value, onChange) {
  let current = value || 0;
  const el = h('div', { class: 'score-picker', role: 'radiogroup', 'aria-label': 'Bewertung 1 bis 10' });
  const render = () => el.replaceChildren(...Array.from({ length: MAX_SCORE }, (_, i) => i + 1).map((n) => h('button', {
    type: 'button', class: 'score-btn' + (n <= current ? ' on' : '') + (n === current ? ' cur' : ''), style: `--n:${n}`,
    'aria-label': `${n} von 10`, 'aria-pressed': String(n === current),
    onclick: () => { current = current === n ? 0 : n; render(); onChange?.(current || null); },
  }, n)));
  render();
  return el;
}

/** Punktzahl als kleines Abzeichen, z. B. für die Bewertungen der anderen. */
/** Punkte-Plakette; mit avg/count zeigt sie den echten Ø (z. B. „Ø 9,5“ statt gerundet „10/10“). */
export const scoreBadge = (score, { avg, count } = {}) => h('span', { class: 'score-badge', style: `--n:${Math.round(score)}` },
  count > 1 && avg != null ? `Ø ${fmt(avg, 1)}` : `${Math.round(score)}/10`);

/** Bewertungs-Block für Detailansichten: eigene Punkte + alle anderen mit Namen + Durchschnitt. */
export async function ratingsBlock(key, { onChange } = {}) {
  const sum = (await loadRatings()).get(key);
  const myName = me().trim();
  const mineUser = userKey(myName);
  const others = (sum?.list || []).filter((x) => x.user !== mineUser);
  const box = h('div', { class: 'rating-block' });
  box.append(field(myName ? `Deine Bewertung (${myName})` : 'Deine Bewertung', scorePicker(sum?.mine?.score || null, async (v) => {
    if (!(await ensureName())) { onChange?.(); return; }
    await rate(key, v);
    toast(v ? `Bewertung gespeichert: ${v}/10` : 'Bewertung entfernt');
    onChange?.();
  })));
  if (others.length) {
    box.append(h('div', { class: 'rating-others' }, others.map((o) => h('div', { class: 'rating-other' },
      h('span', { class: 'rating-name' }, o.name), scoreBadge(o.score)))));
  }
  if ((sum?.count || 0) > 1) box.append(h('p', { class: 'small muted rating-avg' }, `Ø ${fmt(sum.avg, 1)} von 10 aus ${sum.count} Bewertungen`));
  return box;
}

export const isFavorite = (sum) => (sum?.avg ?? 0) >= 8;
export const isDisliked = (sum) => sum?.avg != null && sum.count > 0 && sum.avg <= 4;
