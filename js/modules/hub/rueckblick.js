// Jahresrückblick „Euer 2026“ – wie ein Spotify-Wrapped für Filme, Essen und Unternehmungen.
// Liest nur vorhandene Daten (Filme mit watchedAt, gegessen, Bewertungen, Unternehmungen) – speichert nichts.
// Seite #/rueckblick?j=2026 · Hinweis auf der Startseite im Dezember und Januar.

import { registerModule } from '../../core/registry.js';
import { h, icon, pageHeader, toast, fmt } from '../../core/ui.js';
import { MONTHS } from '../../core/dates.js';
import { items } from '../../core/db.js';
import { allFilms, me } from '../freizeit/filme-store.js';
import { GENRES } from '../freizeit/filme-data.js';
import { poster } from '../freizeit/filme.js';
import { RECIPES, recipeById, CUISINES } from '../fitness/food-data.js';
import { recipeImage } from '../fitness/kochen.js';
import { allEaten } from '../fitness/rezept-log.js';
import { userKey } from '../fitness/ratings.js';
import { allActivities } from './unternehmungen.js';

/** Standardjahr: im Januar noch das Vorjahr, sonst das laufende. */
const defaultYear = () => { const d = new Date(); return d.getMonth() === 0 ? d.getFullYear() - 1 : d.getFullYear(); };
const inYear = (date, y) => typeof date === 'string' && date.startsWith(String(y));
const fmt1 = (x) => fmt(x, 1);
const plural = (n, one, many) => `${n.toLocaleString('de-DE')} ${n === 1 ? one : many}`;

/** Bewertungen (neueste Fassung je Person) – Map key → [{user, name, score, date}] */
async function ratingsByKey() {
  const best = new Map();
  for (const r of await items.all('rating')) {
    if (!r.key) continue;
    const user = r.user || userKey(r.updatedBy) || '?';
    const k = `${r.key}|${user}`;
    const prev = best.get(k);
    if (!prev || (r.updatedAt || 0) > (prev.updatedAt || 0)) best.set(k, { ...r, user });
  }
  const out = new Map();
  for (const r of best.values()) {
    const score = r.score != null ? Number(r.score) : r.stars != null ? Number(r.stars) * 2 : null;
    if (r.deleted || !score) continue;
    (out.get(r.key) || out.set(r.key, []).get(r.key)).push({ user: r.user, name: r.name || r.updatedBy || r.user, score, date: r.date || null });
  }
  return out;
}
const avgOf = (list) => list.reduce((a, x) => a + x.score, 0) / (list.length || 1);
const best = (list) => list.filter((x) => x.r?.length).sort((a, b) => avgOf(b.r) - avgOf(a.r) || b.r.length - a.r.length)[0] || null;

async function collect(y) {
  const ratings = await ratingsByKey();
  // Filme
  const films = (await allFilms()).filter((f) => f.watched && inYear(f.watchedAt, y));
  const minutes = films.reduce((a, f) => a + (Number(f.runtime) || 0), 0);
  const byMonth = new Array(12).fill(0);
  for (const f of films) byMonth[Number(f.watchedAt.slice(5, 7)) - 1]++;
  const genreCount = new Map();
  for (const f of films) for (const g of f.genres || []) genreCount.set(g, (genreCount.get(g) || 0) + 1);
  const topGenre = [...genreCount].sort((a, b) => b[1] - a[1])[0] || null;
  const topFilm = best(films.map((f) => ({ f, r: ratings.get('film:' + f.id) })));
  const firstFilm = [...films].sort((a, b) => a.watchedAt.localeCompare(b.watchedAt))[0] || null;

  // Essen
  const eaten = (await allEaten()).filter((e) => inYear(e.date, y) && recipeById(e.recipeId));
  const perRecipe = new Map();
  for (const e of eaten) perRecipe.set(e.recipeId, (perRecipe.get(e.recipeId) || 0) + 1);
  const mostEaten = [...perRecipe].sort((a, b) => b[1] - a[1])[0] || null;
  const topRecipe = best([...perRecipe.keys()].map((id) => ({ recipe: recipeById(id), r: ratings.get('rezept:' + id) })));
  const cuisineCount = new Map();
  for (const e of eaten) { const c = recipeById(e.recipeId).cuisine; cuisineCount.set(c, (cuisineCount.get(c) || 0) + 1); }
  const topCuisine = [...cuisineCount].sort((a, b) => b[1] - a[1])[0] || null;

  // Unternehmungen
  const acts = (await allActivities()).filter((u) => u.done && inYear(u.doneAt, y));
  const topAct = best(acts.map((u) => ({ u, r: ratings.get('unternehmung:' + u.id) })));

  // Bewertungen dieses Jahres: wer ist großzügiger, wo seid ihr uneinig?
  const yearRatings = [...ratings].map(([key, list]) => [key, list.filter((x) => inYear(x.date, y))]).filter(([, l]) => l.length);
  const people = new Map();
  for (const [, list] of yearRatings) for (const r of list) {
    const p = people.get(r.user) || { name: r.name, sum: 0, n: 0 };
    p.sum += r.score; p.n++; people.set(r.user, p);
  }
  const persons = [...people.values()].map((p) => ({ ...p, avg: p.sum / p.n })).sort((a, b) => b.avg - a.avg);
  const title = (key) => key.startsWith('film:') ? films.find((f) => 'film:' + f.id === key)?.title
    : key.startsWith('rezept:') ? recipeById(key.slice(7))?.name
      : key.startsWith('unternehmung:') ? acts.find((u) => 'unternehmung:' + u.id === key)?.title : null;
  const disputes = yearRatings.filter(([, l]) => l.length > 1).map(([key, l]) => ({ key, l, d: Math.max(...l.map((x) => x.score)) - Math.min(...l.map((x) => x.score)), t: title(key) }))
    .filter((x) => x.t).sort((a, b) => b.d - a.d);
  const totalRatings = yearRatings.reduce((a, [, l]) => a + l.length, 0);

  return { y, films, minutes, byMonth, topGenre, topFilm, firstFilm, eaten, perRecipe, mostEaten, topRecipe, topCuisine, acts, topAct, persons, dispute: disputes[0]?.d >= 2 ? disputes[0] : null, totalRatings };
}

function slide(cls, ...children) {
  return h('section', { class: `rb-slide ${cls}` }, children);
}
const big = (n, label) => h('div', { class: 'rb-big' }, h('span', { class: 'rb-num' }, n), h('span', { class: 'rb-label' }, label));

function slides(d) {
  const out = [];
  const names = d.persons.map((p) => p.name);
  out.push(slide('rb-intro',
    h('div', { class: 'rb-kicker' }, 'Mathub präsentiert'),
    h('h2', { class: 'rb-title' }, `Euer ${d.y}`),
    h('p', { class: 'rb-text' }, names.length > 1 ? `${names.slice(0, -1).join(', ')} & ${names.at(-1)} – ein Jahr in Filmen, Essen und Erlebnissen.` : 'Ein Jahr in Filmen, Essen und Erlebnissen.'),
    h('div', { class: 'rb-scroll-hint' }, 'Nach unten wischen ↓')));

  if (d.films.length) {
    const peak = d.byMonth.indexOf(Math.max(...d.byMonth));
    const maxM = Math.max(...d.byMonth, 1);
    out.push(slide('rb-films',
      h('div', { class: 'rb-kicker' }, '🎬 Filmabende'),
      big(d.films.length, d.films.length === 1 ? 'Film zusammen geschaut' : 'Filme zusammen geschaut'),
      d.minutes ? h('p', { class: 'rb-text' }, `Das sind rund ${plural(Math.round(d.minutes / 60), 'Stunde', 'Stunden')} auf dem Sofa.`) : null,
      h('div', { class: 'rb-bars', 'aria-hidden': 'true' }, d.byMonth.map((n, i) => h('div', { class: 'rb-bar' + (i === peak ? ' peak' : ''), style: `--v:${(n / maxM).toFixed(3)}` }, h('span', null, MONTHS[i][0])))),
      h('p', { class: 'rb-text small' }, `Kinoreichster Monat: ${MONTHS[peak]} (${d.byMonth[peak]})`),
      d.topGenre ? h('p', { class: 'rb-text small' }, `Am häufigsten: ${GENRES[d.topGenre[0]] || d.topGenre[0]}`) : null));
  }
  if (d.topFilm) {
    out.push(slide('rb-film-top',
      h('div', { class: 'rb-kicker' }, '🏆 Euer Film des Jahres'),
      h('div', { class: 'rb-pic' }, poster(d.topFilm.f, 'lg')),
      h('h3', { class: 'rb-name' }, d.topFilm.f.title),
      h('p', { class: 'rb-text' }, d.topFilm.r.map((x) => `${x.name}: ${x.score}/10`).join(' · ')),
      d.firstFilm && d.firstFilm !== d.topFilm.f ? h('p', { class: 'rb-text small' }, `Angefangen hat alles mit „${d.firstFilm.title}“.`) : null));
  }
  if (d.eaten.length) {
    const [mid, mn] = d.mostEaten;
    out.push(slide('rb-food',
      h('div', { class: 'rb-kicker' }, '🍽 Gekocht & gegessen'),
      big(d.eaten.length, d.eaten.length === 1 ? 'veganes Essen' : 'vegane Essen'),
      h('p', { class: 'rb-text' }, `${plural(d.perRecipe.size, 'Rezept', 'verschiedene Rezepte')} ausprobiert – von ${RECIPES.length} in der App.`),
      mn > 1 ? h('div', { class: 'rb-row' }, recipeImage(recipeById(mid), { size: 'xs' }), h('span', null, h('strong', null, recipeById(mid).name), h('br'), `${mn}× – euer Dauerbrenner`)) : null,
      d.topCuisine ? h('p', { class: 'rb-text small' }, `Lieblingsküche: ${CUISINES[d.topCuisine[0]] || d.topCuisine[0]}`) : null));
  }
  if (d.topRecipe) {
    out.push(slide('rb-food-top',
      h('div', { class: 'rb-kicker' }, '🥇 Euer Gericht des Jahres'),
      h('div', { class: 'rb-pic' }, recipeImage(d.topRecipe.recipe, { size: 'md' })),
      h('h3', { class: 'rb-name' }, d.topRecipe.recipe.name),
      h('p', { class: 'rb-text' }, d.topRecipe.r.map((x) => `${x.name}: ${x.score}/10`).join(' · '))));
  }
  if (d.acts.length) {
    out.push(slide('rb-acts',
      h('div', { class: 'rb-kicker' }, '🎯 Zusammen erlebt'),
      big(d.acts.length, d.acts.length === 1 ? 'Unternehmung' : 'Unternehmungen'),
      h('div', { class: 'rb-emojis' }, d.acts.slice(0, 12).map((u) => h('span', { title: u.title }, u.emoji || '🎯'))),
      d.topAct ? h('p', { class: 'rb-text' }, `Highlight: ${d.topAct.u.title} (Ø ${fmt1(avgOf(d.topAct.r))})`) : null));
  }
  if (d.totalRatings) {
    const gap = d.persons.length > 1 ? d.persons[0].avg - d.persons.at(-1).avg : 0;
    out.push(slide('rb-ratings',
      h('div', { class: 'rb-kicker' }, '⭐ Eure Wertungen'),
      big(d.totalRatings, d.totalRatings === 1 ? 'Wertung vergeben' : 'Wertungen vergeben'),
      d.persons.length > 1
        ? h('p', { class: 'rb-text' }, gap >= 0.3 ? `${d.persons[0].name} ist mit Ø ${fmt1(d.persons[0].avg)} großzügiger als ${d.persons.at(-1).name} (Ø ${fmt1(d.persons.at(-1).avg)}) 😇` : `Ihr bewertet fast gleich streng – Ø ${fmt1(d.persons[0].avg)} 🤝`)
        : d.persons.length ? h('p', { class: 'rb-text' }, `Dein Ø: ${fmt1(d.persons[0].avg)} von 10`) : null,
      d.dispute ? h('p', { class: 'rb-text small' }, `Größter Streitfall: „${d.dispute.t}“ – ${d.dispute.l.map((x) => `${x.name} ${x.score}`).join(' vs. ')}`) : null));
  }
  out.push(slide('rb-outro',
    h('div', { class: 'rb-kicker' }, `Danke für ${d.y}`),
    h('h2', { class: 'rb-title' }, `Auf ${d.y + 1}! 🥂`),
    h('p', { class: 'rb-text' }, 'Neue Filme, neue Rezepte, neue Abenteuer.'),
    h('button', { class: 'btn btn-primary', onclick: () => share(d) }, icon('share', 16), ' Rückblick teilen')));
  return out;
}

async function share(d) {
  const lines = [`🍿🍲 Unser ${d.y} in Mathub`];
  if (d.films.length) lines.push(`🎬 ${plural(d.films.length, 'Film', 'Filme')}${d.topFilm ? ` – Nr. 1: ${d.topFilm.f.title}` : ''}`);
  if (d.eaten.length) lines.push(`🍽 ${d.eaten.length}× gekocht, ${plural(d.perRecipe.size, 'Rezept', 'Rezepte')}${d.topRecipe ? ` – Nr. 1: ${d.topRecipe.recipe.name}` : ''}`);
  if (d.acts.length) lines.push(`🎯 ${plural(d.acts.length, 'Unternehmung', 'Unternehmungen')}`);
  if (d.totalRatings) lines.push(`⭐ ${plural(d.totalRatings, 'Wertung', 'Wertungen')}`);
  const text = lines.join('\n');
  try { if (navigator.share) { await navigator.share({ text }); return; } } catch (e) { if (e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(text); toast('Rückblick kopiert'); } catch { toast('Teilen nicht möglich'); }
}

async function render(el, ctx) {
  const y = Number(ctx.query.j) || defaultYear();
  el.classList.add('rb-page');
  el.append(pageHeader(`Rückblick ${y}`, {
    eyebrow: 'Mehr',
    actions: [
      h('button', { class: 'icon-btn', 'aria-label': 'Jahr davor', onclick: () => ctx.navigate('/rueckblick', { j: y - 1 }, { replace: true }) }, icon('chevL')),
      y < new Date().getFullYear() ? h('button', { class: 'icon-btn', 'aria-label': 'Jahr danach', onclick: () => ctx.navigate('/rueckblick', { j: y + 1 }, { replace: true }) }, icon('chevR')) : null,
      h('a', { class: 'icon-btn', href: '#/mehr', 'aria-label': 'Zurück' }, icon('x')),
    ],
  }));
  const d = await collect(y);
  if (!d.films.length && !d.eaten.length && !d.acts.length && !d.totalRatings) {
    el.append(slide('rb-intro', h('h2', { class: 'rb-title' }, `${y}`), h('p', { class: 'rb-text' }, 'Für dieses Jahr gibt es noch keine Filme, Essen oder Unternehmungen in Mathub. Schaut, kocht und bewertet – dann füllt sich der Rückblick von selbst.')));
    return;
  }
  const list = slides(d);
  el.append(...list);
  // Folien beim Hineinscrollen einblenden
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.25 });
    list.forEach((s) => io.observe(s));
  } else list.forEach((s) => s.classList.add('in'));
}

/** Startseite: im Dezember und Januar ein Hinweis auf den Rückblick. */
async function homeTop() {
  const m = new Date().getMonth();
  if (m !== 11 && m !== 0) return null;
  const y = defaultYear();
  const d = await collect(y);
  if (!d.films.length && !d.eaten.length && !d.acts.length) return null;
  return h('a', { class: 'card rb-teaser', href: '#/rueckblick' },
    h('span', { class: 'rb-teaser-emoji', 'aria-hidden': 'true' }, '✨'),
    h('div', { style: { flex: 1 } }, h('strong', null, `Euer ${y} ist da`),
      h('div', { class: 'small' }, [d.films.length ? plural(d.films.length, 'Film', 'Filme') : '', d.eaten.length ? `${d.eaten.length}× gekocht` : '', d.acts.length ? plural(d.acts.length, 'Erlebnis', 'Erlebnisse') : ''].filter(Boolean).join(' · '))),
    icon('chevR', 18));
}

registerModule({
  id: 'rueckblick',
  area: 'hub',
  title: 'Rückblick',
  description: 'Euer Jahr in Filmen, Essen und Erlebnissen',
  order: 3,
  homeTop,
  routes: [{ path: '/rueckblick', render }],
});
