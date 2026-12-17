// Rezept-Matching („Was essen wir?“): Rezepte wischen wie bei einer Dating-App – rechts = Lust drauf,
// links = eher nicht. Wollen beide dasselbe Rezept, ist es ein Match (mit Feier und Benachrichtigung
// auf dem anderen Handy). Nur für Rezepte – Filme werden weiterhin gemeinsam besprochen.
// Daten: rezept-wahl.js (items 'rezeptwahl', geteilt).

import { registerModule } from '../../core/registry.js';
import { on } from '../../core/events.js';
import { parseHash } from '../../core/router.js';
import { h, icon, card, pageHeader, toast, emptyState, fmtInt } from '../../core/ui.js';
import { me } from '../freizeit/filme-store.js';
import { RECIPES, recipeById, MEALS } from './food-data.js';
import { ensureName, userKey } from './ratings.js';
import { teaser } from './rezept-texte.js';
import { recipeImage, addToCart } from './kochen.js';
import { loadVotes, matchesOf, castVote, resetMine } from './rezept-wahl.js';
import { eatenIndex } from './rezept-log.js';

const SWIPE_PX = 90;

// Reihenfolge bleibt für die Sitzung stabil (sonst springt der Stapel bei jedem Neuzeichnen)
let order = null;
let swiped = [];   // zuletzt gewischt (für „Rückgängig“)

function shuffled(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/** Noch nicht von mir gewischt – zuerst, was die anderen schon wollen (so gibt’s schnell Matches). */
function queue(votes) {
  if (!order) order = shuffled(RECIPES.map((r) => r.id));
  const mineUser = userKey(me());
  const open = order.filter((id) => !votes.mine.has(id) && recipeById(id));
  const wanted = (id) => (votes.byRecipe.get(id)?.likes || []).some((l) => l.user !== mineUser);
  return [...open.filter(wanted), ...open.filter((id) => !wanted(id))];
}

/** Kachel-Liste der Matches – auch für die Kochen-Seite und die Startseite. */
export async function matchSummary() {
  const votes = await loadVotes(me());
  const list = matchesOf(votes).filter((m) => recipeById(m.recipeId));
  return { votes, matches: list, open: queue(votes).length };
}

function celebrate(r, ctx) {
  const close = () => { ov.classList.remove('open'); setTimeout(() => ov.remove(), 250); };
  const ov = h('div', { class: 'match-overlay', role: 'dialog', 'aria-label': 'Match' },
    h('div', { class: 'match-pop' },
      h('div', { class: 'match-hearts', 'aria-hidden': 'true' }, '💚'),
      h('div', { class: 'match-title' }, 'It’s a Match!'),
      h('p', { class: 'match-sub' }, 'Ihr habt beide Lust auf'),
      recipeImage(r, { size: 'md' }),
      h('strong', { class: 'match-name' }, r.name),
      h('div', { class: 'btn-row' },
        h('button', { class: 'btn', onclick: close }, 'Weiter wischen'),
        h('button', { class: 'btn btn-primary', onclick: async () => { await addToCart(r, 2); toast('Für 2 Personen auf die Einkaufsliste'); close(); ctx.refresh(); } }, icon('list', 18), ' Einkaufen'))));
  ov.addEventListener('click', (e) => { if (e.target === ov) close(); });
  (document.getElementById('overlay-root') || document.body).append(ov);
  requestAnimationFrame(() => ov.classList.add('open'));
  try { navigator.vibrate?.([30, 60, 30]); } catch { /* egal */ }
}

function swipeCard(r, votes, mineUser) {
  const others = (votes.byRecipe.get(r.id)?.likes || []).filter((l) => l.user !== mineUser);
  return h('article', { class: 'swipe-card' },
    h('div', { class: 'swipe-pic' }, recipeImage(r, { size: 'lg' }),
      h('span', { class: 'swipe-stamp yes' }, 'LECKER'),
      h('span', { class: 'swipe-stamp no' }, 'NÖ'),
      others.length ? h('span', { class: 'swipe-wants' }, `💚 ${others.map((o) => o.name).join(', ')} will das`) : null),
    h('div', { class: 'swipe-body' },
      h('strong', { class: 'swipe-title' }, r.name),
      teaser(r) ? h('p', { class: 'swipe-teaser' }, teaser(r)) : null,
      h('div', { class: 'swipe-meta' }, `⏱ ${r.time} Min. · ${fmtInt(r.nut.kcal)} kcal · ${r.nut.p} g Protein`),
      h('div', { class: 'chips' }, r.meals.map((m) => h('span', { class: 'tag' }, MEALS[m])))));
}

async function render(el, ctx) {
  shown = ctx;
  const myName = me().trim();
  const mineUser = userKey(myName);
  const votes = await loadVotes(myName);
  const matches = matchesOf(votes).filter((m) => recipeById(m.recipeId));
  const eaten = await eatenIndex();
  const q = queue(votes);

  el.append(pageHeader('Was essen wir?', {
    eyebrow: 'Rezept-Matching',
    actions: h('a', { class: 'icon-btn', href: '#/kochen', 'aria-label': 'Zurück' }, icon('x')),
  }));

  const matchCard = !matches.length ? null : (card(`Eure Matches (${matches.length})`, { iconName: 'heart', cls: 'match-card' },
      h('div', { class: 'match-strip' }, matches.map((m) => {
        const r = recipeById(m.recipeId);
        const ate = (eaten.byRecipe.get(r.id) || []).some((e) => Date.parse(e.date) >= m.at - 864e5);
        return h('a', { class: 'match-tile' + (ate ? ' ate' : ''), href: `#/kochen?r=${encodeURIComponent(r.id)}` },
          recipeImage(r, { size: 'md' }),
          ate ? h('span', { class: 'match-ate' }, '✓ gekocht') : null,
          h('span', { class: 'match-tile-title' }, r.name));
      }))));

  const stage = h('div', { class: 'swipe-stage' });
  el.append(stage);

  if (!q.length) {
    stage.append(card(null, {}, emptyState(
      votes.mine.size ? 'Alles durchgewischt! Sobald die andere Person mitzieht, tauchen hier eure Matches auf.' : 'Keine Rezepte gefunden.',
      [...votes.mine.values()].some((v) => v < 0)
        ? h('button', { class: 'btn', onclick: async () => { const n = await resetMine(myName, { onlyNopes: true }); order = null; toast(`${n} abgelehnte Rezepte kommen nochmal`); ctx.refresh(); } }, 'Abgelehnte nochmal zeigen') : null,
      h('a', { class: 'btn btn-primary', href: '#/kochen' }, 'Zu den Rezepten'))));
  } else {
    const r = recipeById(q[0]);
    const next = q[1] ? recipeById(q[1]) : null;
    const top = swipeCard(r, votes, mineUser);
    if (next) stage.append(h('div', { class: 'swipe-under' }, swipeCard(next, votes, mineUser)));
    stage.append(top);

    let busy = false;
    const decide = async (v) => {
      if (busy) return;
      if (!(await ensureName())) return;
      busy = true;
      top.classList.add(v > 0 ? 'fly-right' : 'fly-left');
      const isMatch = v > 0 && (votes.byRecipe.get(r.id)?.likes || []).some((l) => l.user !== userKey(me()))
        && !(votes.byRecipe.get(r.id)?.nopes || []).length;
      await castVote(r.id, v, me());
      swiped.push(r.id);
      setTimeout(() => { ctx.refresh(); if (isMatch) celebrate(r, ctx); }, 220);
    };

    // Wischen mit dem Finger
    let x0 = null; let dx = 0;
    top.addEventListener('pointerdown', (e) => { x0 = e.clientX; dx = 0; top.setPointerCapture(e.pointerId); top.classList.add('dragging'); });
    top.addEventListener('pointermove', (e) => {
      if (x0 == null) return;
      dx = e.clientX - x0;
      top.style.transform = `translateX(${dx}px) rotate(${dx / 18}deg)`;
      top.style.setProperty('--yes', String(Math.max(0, Math.min(1, dx / SWIPE_PX))));
      top.style.setProperty('--no', String(Math.max(0, Math.min(1, -dx / SWIPE_PX))));
    });
    const end = () => {
      if (x0 == null) return;
      x0 = null; top.classList.remove('dragging');
      if (Math.abs(dx) >= SWIPE_PX) { top.style.transform = ''; decide(dx > 0 ? 1 : -1); return; }
      top.style.transform = ''; top.style.setProperty('--yes', '0'); top.style.setProperty('--no', '0');
      if (Math.abs(dx) < 6) location.hash = `#/kochen?r=${encodeURIComponent(r.id)}`;   // Antippen = Rezept ansehen
    };
    top.addEventListener('pointerup', end);
    top.addEventListener('pointercancel', end);

    el.append(h('div', { class: 'swipe-actions' },
      h('button', {
        class: 'swipe-btn undo', type: 'button', 'aria-label': 'Rückgängig', disabled: !swiped.length,
        onclick: async () => { const id = swiped.pop(); if (!id) return; await castVote(id, null, me()); order = [id, ...order.filter((x) => x !== id)]; ctx.refresh(); },
      }, '↩'),
      h('button', { class: 'swipe-btn no', type: 'button', 'aria-label': 'Eher nicht', onclick: () => decide(-1) }, icon('x', 30)),
      h('button', { class: 'swipe-btn yes', type: 'button', 'aria-label': 'Lust drauf', onclick: () => decide(1) }, icon('heart', 30))));
    el.append(h('p', { class: 'small muted center' }, `Rechts = Lust drauf · links = eher nicht · antippen = Rezept ansehen · noch ${q.length}`));
  }

  if (matchCard) el.append(matchCard);
  const partners = [...votes.users].filter(([u]) => u !== mineUser);
  if (!partners.length) {
    el.append(h('a', { class: 'banner', href: '#/verbinden' }, h('span', { class: 'li-emoji' }, '💞'),
      h('div', { style: { flex: 1 } }, h('strong', null, 'Matches gibt’s zu zweit'),
        h('div', { class: 'small muted' }, 'Verbindet eure Handys – dann wischt jede*r für sich, und gemeinsame Treffer erscheinen hier.')),
      icon('chevR', 18)));
  }
}

let shown = null;
on('teilen:import', () => { if (shown && parseHash().path === shown.path) shown.refresh(); });

/** Kachel fürs „Heute“-Board der Startseite. */
async function homeToday() {
  const { matches, open } = await matchSummary();
  if (matches.length) {
    const r = recipeById(matches[0].recipeId);
    return { order: 20, kicker: '🍽 Essen', title: r.name, sub: matches.length > 1 ? `Match · +${matches.length - 1} weitere` : 'Euer Match 💚', href: '#/matchen', pic: recipeImage(r, { size: 'md' }) };
  }
  return { order: 20, kicker: '🍽 Essen', title: 'Was essen wir?', sub: open ? 'Rezepte wischen & matchen' : 'Warte auf eure Matches', href: '#/matchen', emoji: '💚' };
}

registerModule({
  id: 'matchen',
  area: 'fitness',
  title: 'Was essen wir?',
  description: 'Rezepte wischen – bei gemeinsamer Lust gibt’s ein Match',
  order: 31,
  homeToday,
  routes: [{ path: '/matchen', render }],
});
