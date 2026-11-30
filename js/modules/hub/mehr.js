// Reiter „Mehr“: Bestenliste & Auswertungen (Filme und Rezepte, aus den Bewertungen) und Wege zu weiteren Seiten.
// Neue Funktion für „Mehr“ → Eintrag in LINKS (oder eigene Karte in renderMehr).

import { registerModule } from '../../core/registry.js';
import { h, icon, card, pageHeader, segmented, emptyState } from '../../core/ui.js';
import { loadRatings, scoreBadge, userKey } from '../fitness/ratings.js';
import { allFilms, me } from '../freizeit/filme-store.js';
import { GENRES } from '../freizeit/filme-data.js';
import { poster } from '../freizeit/filme.js';
import { RECIPES, recipeById, CUISINES } from '../fitness/food-data.js';
import { recipeImage } from '../fitness/kochen.js';
import { eatenIndex } from '../fitness/rezept-log.js';

const LINKS = [
  ['#/bestenliste', 'trophy', 'Bestenliste & Auswertungen', 'Eure Lieblingsfilme und -rezepte, wer strenger bewertet, was am häufigsten gekocht wird'],
  ['#/kino', 'film', 'Kino-Vorschau', 'Kinostarts des Monats & Vorführzeiten in Karlsruhe'],
  ['#/karlsruhe', 'calendar', 'Heute in Karlsruhe', 'Veranstaltungen heute & morgen'],
  ['#/verbinden', 'share', 'Handys verbinden', 'Automatisch & verschlüsselt teilen'],
  ['#/einstellungen', 'settings', 'Einstellungen', 'Design, Name, Benachrichtigungen, Daten'],
];

const fmt1 = (x) => x.toLocaleString('de-DE', { maximumFractionDigits: 1, minimumFractionDigits: 1 });

// ---------- Mehr ----------
async function renderMehr(el) {
  el.append(pageHeader('Mehr', { eyebrow: 'Mathub' }));
  // Vorschau: Platz 1 bei Filmen und Rezepten
  const { films, recipes } = await rankings();
  if (films.length || recipes.length) {
    el.append(h('a', { class: 'card mehr-teaser', href: '#/bestenliste' },
      h('div', { class: 'mehr-teaser-head' }, icon('trophy', 22), h('strong', null, 'Eure Nummer 1')),
      films[0] ? h('div', { class: 'mehr-teaser-row' }, h('span', { class: 'muted small' }, 'Film'), h('span', null, films[0].title), scoreBadge(Math.round(films[0].avg))) : null,
      recipes[0] ? h('div', { class: 'mehr-teaser-row' }, h('span', { class: 'muted small' }, 'Rezept'), h('span', null, recipes[0].title), scoreBadge(Math.round(recipes[0].avg))) : null,
      h('span', { class: 'link small' }, 'Ganze Bestenliste ›')));
  }
  el.append(card(null, {}, h('div', { class: 'list' }, LINKS.map(([href, ic, title, sub]) => h('a', { class: 'list-item', href },
    h('span', { class: 'mehr-ic' }, icon(ic, 20)),
    h('span', { class: 'list-main' }, h('span', { class: 'list-title' }, title), h('span', { class: 'list-sub' }, sub)),
    icon('chevR', 18))))));
}

// ---------- Daten ----------
async function rankings() {
  const ratings = await loadRatings();
  const films = (await allFilms()).map((f) => ({ f, s: ratings.get('film:' + f.id) })).filter((x) => x.s?.count)
    .map(({ f, s }) => ({ id: f.id, title: f.title, film: f, ...s }));
  const recipes = RECIPES.map((r) => ({ r, s: ratings.get('rezept:' + r.id) })).filter((x) => x.s?.count)
    .map(({ r, s }) => ({ id: r.id, title: r.name, recipe: r, ...s }));
  const byAvg = (a, b) => b.avg - a.avg || b.count - a.count || a.title.localeCompare(b.title, 'de');
  return { films: films.sort(byAvg), recipes: recipes.sort(byAvg) };
}

/** Personen, die in dieser Liste bewertet haben: [{user, name}] */
function people(list) {
  const m = new Map();
  for (const x of list) for (const r of x.list) if (!m.has(r.user)) m.set(r.user, r.name);
  return [...m].map(([user, name]) => ({ user, name }));
}

// ---------- Bestenliste ----------
async function renderBest(el, ctx) {
  const what = ctx.query.was === 'rezepte' ? 'rezepte' : 'filme';
  const who = ctx.query.wer || '';
  el.append(pageHeader('Bestenliste', { eyebrow: 'Mehr', actions: h('a', { class: 'icon-btn', href: '#/mehr', 'aria-label': 'Zurück' }, icon('x')) }));
  el.append(segmented([{ value: 'filme', label: '🎬 Filme' }, { value: 'rezepte', label: '🍽 Rezepte' }], what,
    (v) => ctx.navigate('/bestenliste', { was: v === 'filme' ? undefined : v, wer: who || undefined }, { replace: true })));

  const all = (await rankings())[what === 'filme' ? 'films' : 'recipes'];
  const persons = people(all);
  if (!all.length) {
    el.append(card(null, {}, emptyState(what === 'filme' ? 'Noch keine Filme bewertet. Nach dem Schauen im Film „Gesehen“ tippen und bewerten.' : 'Noch keine Rezepte bewertet. Nach dem Essen im Rezept bewerten.',
      h('a', { class: 'btn btn-primary', href: what === 'filme' ? '#/filme' : '#/kochen' }, what === 'filme' ? 'Zu den Filmen' : 'Zu den Rezepten'))));
    return;
  }
  // Wessen Wertung? Ø aller oder eine Person
  if (persons.length > 1) {
    el.append(h('div', { class: 'chips best-who' },
      [{ user: '', name: 'Ø Alle' }, ...persons].map((p) => h('button', {
        type: 'button', class: 'chip' + (p.user === who ? ' active' : ''),
        onclick: () => ctx.navigate('/bestenliste', { was: what === 'filme' ? undefined : what, wer: p.user || undefined }, { replace: true }),
      }, p.user && p.user === userKey(me()) ? `${p.name} (ich)` : p.name))));
  }
  const scored = all.map((x) => {
    const own = who ? x.list.find((r) => r.user === who) : null;
    return { ...x, val: who ? own?.score ?? null : x.avg };
  }).filter((x) => x.val != null).sort((a, b) => b.val - a.val || b.count - a.count || a.title.localeCompare(b.title, 'de'));

  const pic = (x, size) => (x.film ? poster(x.film, size === 'lg' ? 'md' : 'sm') : recipeImage(x.recipe, { size: size === 'lg' ? 'sm' : 'xs' }));
  const href = (x) => (x.film ? '#/filme' : '#/kochen');
  const valText = (x) => (who || x.count === 1 ? `${Math.round(x.val)}/10` : `Ø ${fmt1(x.val)}`);

  // Siegertreppchen
  const podium = scored.slice(0, 3);
  const order = podium.length === 3 ? [podium[1], podium[0], podium[2]] : podium;
  el.append(h('div', { class: 'podium' }, order.map((x) => {
    const place = scored.indexOf(x) + 1;
    return h('a', { class: `podium-step p${place}`, href: href(x) },
      h('div', { class: 'podium-pic' }, pic(x, 'lg'), h('span', { class: 'podium-medal' }, ['🥇', '🥈', '🥉'][place - 1])),
      h('div', { class: 'podium-title' }, x.title),
      h('div', { class: 'podium-score' }, valText(x)));
  })));

  const rest = scored.slice(3);
  if (rest.length) {
    el.append(card(null, {}, h('ol', { class: 'list best-list', start: 4 }, rest.map((x, i) => h('li', null, h('a', { class: 'list-item', href: href(x) },
      h('span', { class: 'best-rank' }, String(i + 4)),
      pic(x, 'sm'),
      h('span', { class: 'list-main' }, h('span', { class: 'list-title' }, x.title),
        h('span', { class: 'list-sub' }, x.list.map((r) => `${r.name} ${r.score}`).join(' · '))),
      scoreBadge(Math.round(x.val))))))));
  }
  el.append(await statsCard(what, all, persons));
}

// ---------- Auswertungen ----------
async function statsCard(what, all, persons) {
  const rows = [];
  const row = (label, value) => rows.push(h('div', null, h('span', { class: 'muted' }, label), h('span', null, value)));

  // Wer bewertet wie?
  const per = persons.map((p) => {
    const mine = all.map((x) => x.list.find((r) => r.user === p.user)?.score).filter((v) => v != null);
    return { ...p, n: mine.length, avg: mine.reduce((a, v) => a + v, 0) / (mine.length || 1) };
  }).filter((p) => p.n);
  for (const p of per) row(`Ø von ${p.name}`, `${fmt1(p.avg)} (${p.n} ${p.n === 1 ? 'Wertung' : 'Wertungen'})`);
  if (per.length > 1) {
    const sorted = [...per].sort((a, b) => b.avg - a.avg);
    if (sorted[0].avg - sorted[sorted.length - 1].avg >= 0.3) row('Großzügiger', `${sorted[0].name} 😇`);
  }
  // Uneinig
  const disputed = all.filter((x) => x.count > 1).map((x) => ({ x, d: Math.max(...x.list.map((r) => r.score)) - Math.min(...x.list.map((r) => r.score)) }))
    .sort((a, b) => b.d - a.d)[0];
  if (disputed?.d >= 2) row('Am uneinigsten', `${disputed.x.title} (${disputed.x.list.map((r) => `${r.name} ${r.score}`).join(' vs. ')})`);
  const agree = all.filter((x) => x.count > 1 && new Set(x.list.map((r) => r.score)).size === 1 && x.avg >= 8)[0];
  if (agree) row('Einig begeistert', `${agree.title} (alle ${agree.list[0].score}/10)`);

  if (what === 'filme') {
    const films = await allFilms();
    row('Gesehen', `${films.filter((f) => f.watched).length} von ${films.length} Filmen · ${all.length} bewertet`);
    const genre = groupAvg(all, (x) => x.film.genres || []);
    if (genre) row('Lieblings-Genre', `${GENRES[genre.k] || genre.k} (Ø ${fmt1(genre.avg)})`);
  } else {
    const eaten = await eatenIndex();
    const most = [...eaten.byRecipe].map(([id, l]) => ({ r: recipeById(id), n: l.length })).filter((x) => x.r).sort((a, b) => b.n - a.n).slice(0, 3);
    if (most.length) row('Am häufigsten gegessen', most.map((x) => `${x.r.name} (${x.n}×)`).join(', '));
    row('Ausprobiert', `${eaten.byRecipe.size} von ${RECIPES.length} Rezepten · ${all.length} bewertet`);
    const cuisine = groupAvg(all, (x) => [x.recipe.cuisine]);
    if (cuisine) row('Lieblingsküche', `${CUISINES[cuisine.k] || cuisine.k} (Ø ${fmt1(cuisine.avg)})`);
  }
  return card('Auswertungen', { iconName: 'chart' }, h('div', { class: 'kv-list small best-stats' }, rows));
}

/** Bester Ø je Gruppe (mind. 2 Einträge, sonst bester überhaupt). */
function groupAvg(all, keysOf) {
  const m = new Map();
  for (const x of all) for (const k of keysOf(x)) { const g = m.get(k) || { sum: 0, n: 0 }; g.sum += x.avg; g.n++; m.set(k, g); }
  const list = [...m].map(([k, g]) => ({ k, avg: g.sum / g.n, n: g.n }));
  const pool = list.some((g) => g.n >= 2) ? list.filter((g) => g.n >= 2) : list;
  return pool.sort((a, b) => b.avg - a.avg || b.n - a.n)[0] || null;
}

registerModule({
  id: 'mehr',
  area: 'hub',
  title: 'Mehr',
  description: 'Bestenliste, Auswertungen und weitere Seiten',
  order: 95,
  nav: { tab: 4, label: 'Mehr', icon: 'more' },
  routes: [{ path: '/mehr', render: renderMehr }, { path: '/bestenliste', render: renderBest }],
});
