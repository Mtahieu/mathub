// Reiter „Mehr“: Bestenliste & Auswertungen (Filme und Rezepte, aus den Bewertungen) und Wege zu weiteren Seiten.
// Neue Funktion für „Mehr“ → Eintrag in LINKS (oder eigene Karte in renderMehr).

import { registerModule } from '../../core/registry.js';
import { h, icon, card, pageHeader, segmented, emptyState } from '../../core/ui.js';
import { buildHash } from '../../core/router.js';
import { loadRatings, scoreBadge, userKey } from '../fitness/ratings.js';
import { allFilms, me } from '../freizeit/filme-store.js';
import { GENRES } from '../freizeit/filme-data.js';
import { poster } from '../freizeit/filme.js';
import { RECIPES, recipeById, CUISINES, MEALS } from '../fitness/food-data.js';
import { recipeImage } from '../fitness/kochen.js';
import { eatenIndex } from '../fitness/rezept-log.js';

const LINKS = [
  ['#/zettelglas', 'heart', 'Zettelglas', 'Alle Sätze von eurer Pinnwand zum Wiederlesen'],
  ['#/unternehmungen', 'star', 'Unternehmungen', 'Ausflüge, Date-Ideen & neue Hobbys – merken, machen, bewerten'],
  ['#/rueckblick', 'calendar', 'Jahresrückblick', 'Euer Jahr in Filmen, Essen und Erlebnissen'],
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
      films[0] ? h('div', { class: 'mehr-teaser-row' }, h('span', { class: 'muted small' }, 'Film'), h('span', null, films[0].title), scoreBadge(films[0].avg, films[0])) : null,
      recipes[0] ? h('div', { class: 'mehr-teaser-row' }, h('span', { class: 'muted small' }, 'Rezept'), h('span', null, recipes[0].title), scoreBadge(recipes[0].avg, recipes[0])) : null,
      h('span', { class: 'link small' }, 'Ganze Bestenliste ›')));
  }
  const mine = userKey(me());
  const todo = [...await toRate('filme', films, mine), ...await toRate('rezepte', recipes, mine)];
  if (todo.length) {
    el.append(h('a', { class: 'banner rate-banner', href: '#/bestenliste' + (todo[0].film ? '' : '?was=rezepte') },
      h('span', { class: 'rate-todo-star' }, '⭐'),
      h('div', { style: { flex: 1 } }, h('strong', null, todo.length === 1 ? `„${todo[0].title}“ wartet auf deine Wertung` : `${todo.length} Wertungen von dir fehlen noch`),
        h('div', { class: 'small muted' }, 'Gesehen oder gegessen, aber noch ohne deine Punkte.')),
      icon('chevR', 18)));
  }
  el.append(card(null, {}, h('div', { class: 'list' }, LINKS.map(([href, ic, title, sub]) => h('a', { class: 'list-item', href },
    h('span', { class: 'mehr-ic' }, icon(ic, 20)),
    h('span', { class: 'list-main' }, h('span', { class: 'list-title' }, title), h('span', { class: 'list-sub' }, sub)),
    icon('chevR', 18))))));
}

// ---------- Startseite: bester Film & bestes Essen ----------
async function homeTop() {
  const { films, recipes } = await rankings();
  const f = films[0]; const r = recipes[0];
  if (!f && !r) return null;
  const tile = (x, kind) => h('a', { class: 'home-best-tile', href: x.film ? `#/filme?film=${encodeURIComponent(x.id)}` : `#/kochen?r=${encodeURIComponent(x.id)}` },
    h('div', { class: 'home-best-pic' }, x.film ? poster(x.film, 'md') : recipeImage(x.recipe, { size: 'sm' }), h('span', { class: 'home-best-medal' }, '🥇')),
    h('span', { class: 'home-best-kind' }, kind),
    h('span', { class: 'home-best-title' }, x.title),
    scoreBadge(x.avg, x));
  return h('section', { class: 'card home-best' },
    h('a', { class: 'home-best-head', href: '#/bestenliste' + (f ? '' : '?was=rezepte') },
      icon('trophy', 18), h('strong', null, 'Eure Nummer 1'), h('span', { class: 'link small' }, 'Bestenliste ›')),
    h('div', { class: 'home-best-grid' }, f ? tile(f, '🎬 Bester Film') : null, r ? tile(r, '🍽 Bestes Essen') : null));
}

// ---------- Daten ----------
async function rankings() {
  const ratings = await loadRatings();
  const films = (await allFilms()).map((f) => ({ f, s: ratings.get('film:' + f.id) })).filter((x) => x.s?.count)
    .map(({ f, s }) => ({ id: f.id, title: f.title, film: f, ...s }));
  const recipes = RECIPES.map((r) => ({ r, s: ratings.get('rezept:' + r.id) })).filter((x) => x.s?.count)
    .map(({ r, s }) => ({ id: r.id, title: r.name, recipe: r, ...s }));
  return { films: fairSort(films), recipes: fairSort(recipes) };
}

/** Sortiert nach rankValue (siehe dort) – dieselbe Reihenfolge wie die Bestenliste „Ø Alle“. */
function fairSort(list) {
  const scores = list.flatMap((x) => x.list.map((r) => r.score));
  const mean = scores.reduce((a, v) => a + v, 0) / (scores.length || 1);
  const raters = new Set(list.flatMap((x) => x.list.map((r) => r.user))).size;
  for (const x of list) x.rank = rankValue(x, mean, raters);
  return list.sort((a, b) => b.rank - a.rank || b.count - a.count || a.title.localeCompare(b.title, 'de'));
}

/** Personen, die in dieser Liste bewertet haben (plus ich selbst, sobald ein Name gesetzt ist): [{user, name}] */
function people(list) {
  const m = new Map();
  const mine = userKey(me());
  if (mine) m.set(mine, me().trim());
  for (const x of list) for (const r of x.list) if (!m.has(r.user)) m.set(r.user, r.name);
  return [...m].map(([user, name]) => ({ user, name }));
}

/**
 * Sortierwert für „Ø Alle“: Durchschnitt, leicht zum Gesamt-Ø gezogen, solange nur wenige bewertet haben
 * (Bayes-Mittel mit Gewicht 1). So landet eine einzelne 10 nicht automatisch vor einem Film, den alle mit 9 lieben.
 * Angezeigt wird weiterhin der echte Ø.
 */
export function rankValue(x, mean, people = 2) {
  const weight = Math.max(0, people - x.count) > 0 ? 1 : 0;
  return (x.avg * x.count + mean * weight) / (x.count + weight);
}

/** Platzierungen mit Gleichstand (1, 2, 2, 4 …) – gleich gute Einträge teilen sich den Platz. */
export function places(list, key) {
  let place = 0;
  return list.map((x, i) => {
    if (i === 0 || Math.abs(key(x) - key(list[i - 1])) > 1e-9) place = i + 1;
    return place;
  });
}

/** Wer fehlt noch bei diesem Eintrag? */
const missing = (x, persons) => persons.filter((p) => !x.list.some((r) => r.user === p.user));

// ---------- Bestenliste ----------
/**
 * Filter je Liste – eine Zeile Chips pro Eintrag, mehrere Zeilen gelten zusammen. Neuer Filter → hier ergänzen.
 * param = Name in der Adresse (#/bestenliste?g=horror), of = Werte eines Eintrags. Plätze zählen innerhalb der Auswahl.
 */
const FILTERS = {
  filme: [{ param: 'g', all: 'Alle Genres', labels: GENRES, of: (x) => x.film.genres || [] }],
  rezepte: [
    { param: 'm', all: 'Jede Mahlzeit', labels: MEALS, of: (x) => x.recipe.meals || [] },
    { param: 'k', all: 'Alle Küchen', labels: CUISINES, of: (x) => [x.recipe.cuisine] },
  ],
};

async function renderBest(el, ctx) {
  const what = ctx.query.was === 'rezepte' ? 'rezepte' : 'filme';
  const who = ctx.query.wer || '';
  el.append(pageHeader('Bestenliste', { eyebrow: 'Mehr', actions: h('a', { class: 'icon-btn', href: '#/mehr', 'aria-label': 'Zurück' }, icon('x')) }));
  el.append(segmented([{ value: 'filme', label: '🎬 Filme' }, { value: 'rezepte', label: '🍽 Rezepte' }], what,
    (v) => ctx.navigate('/bestenliste', { ...ctx.query, was: v === 'filme' ? undefined : v }, { replace: true })));

  const all = (await rankings())[what === 'filme' ? 'films' : 'recipes'];
  const persons = people(all);
  const mine = userKey(me());
  const todo = await toRate(what, all, mine);
  if (todo.length) el.append(todoCard(what, todo));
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
        onclick: () => ctx.navigate('/bestenliste', { ...ctx.query, wer: p.user || undefined }, { replace: true }),
      }, p.user && p.user === userKey(me()) ? `${p.name} (ich)` : p.name))));
  }
  // Auswertungen zuerst – danach Treppchen und Liste
  el.append(await statsCard(what, all, persons));

  const raters = new Set(all.flatMap((x) => x.list.map((r) => r.user))).size;
  const scored = all.map((x) => {
    const own = who ? x.list.find((r) => r.user === who) : null;
    const val = who ? own?.score ?? null : x.avg;
    return { ...x, val, rank: who ? val : x.rank };   // x.rank: fairer Ø aus rankings()
  }).filter((x) => x.val != null).sort((a, b) => b.rank - a.rank || b.count - a.count || a.title.localeCompare(b.title, 'de'));
  if (!scored.length) {
    el.append(card(null, {}, emptyState(`${persons.find((p) => p.user === who)?.name || 'Diese Person'} hat hier noch nichts bewertet.`)));
    return;
  }

  // Filter: tauscht nur Treppchen und Liste aus (kein Neuaufbau der Seite, damit sie nicht nach oben springt).
  const filters = FILTERS[what];
  const active = (f) => (Object.hasOwn(f.labels, ctx.query[f.param] || '') ? ctx.query[f.param] : null);
  const matches = (x, except) => filters.every((f) => f === except || !active(f) || f.of(x).includes(active(f)));
  const rows = filters.map(() => h('div', { class: 'chips scroll best-filter' }));
  const out = h('div', { class: 'best-out' });
  const setFilter = (patch) => {
    Object.assign(ctx.query, patch);   // dieselbe Abfrage nutzt ctx.refresh() – der Filter übersteht den Abgleich
    history.replaceState(null, '', buildHash('/bestenliste', ctx.query));
    draw();
  };
  const draw = () => {
    filters.forEach((f, i) => {
      const cur = active(f);
      const pool = scored.filter((x) => matches(x, f));   // Anzahl passend zu den anderen Filtern
      const options = Object.keys(f.labels).map((k) => ({ k, n: pool.filter((x) => f.of(x).includes(k)).length })).filter((o) => o.n || o.k === cur);
      const left = rows[i].scrollLeft;
      rows[i].hidden = options.length < 2 && !cur;
      rows[i].replaceChildren(...[{ k: null, n: pool.length }, ...options].map(({ k, n }) => h('button', {
        type: 'button', class: 'chip' + (k === cur ? ' active' : ''), 'aria-pressed': String(k === cur),
        onclick: () => setFilter({ [f.param]: k || undefined }),
      }, k ? f.labels[k] : f.all, h('span', { class: 'chip-n' }, String(n)))));
      rows[i].scrollLeft = left;
    });
    const shown = scored.filter((x) => matches(x));
    out.replaceChildren(...(shown.length ? ranking(shown, { who, persons, mine, raters }) : [card(null, {}, emptyState('Mit diesem Filter ist noch nichts bewertet.',
      h('button', { class: 'btn', onclick: () => setFilter(Object.fromEntries(filters.map((f) => [f.param, undefined]))) }, 'Filter zurücksetzen')))]));
  };
  draw();
  el.append(...rows, out);
  // Beim Öffnen mit Filter (z. B. zurück vom Film): gewählten Chip ins Bild holen
  requestAnimationFrame(() => rows.forEach((r) => {
    const c = r.querySelector('.chip.active');
    if (!c || c === r.firstChild) return;
    const [cr, rr] = [c.getBoundingClientRect(), r.getBoundingClientRect()];
    r.scrollLeft += cr.left + cr.width / 2 - rr.left - rr.width / 2;
  }));
}

/** Siegertreppchen, Plätze dahinter und Hinweis zur Reihenfolge – als Liste von Elementen. */
function ranking(scored, { who, persons, mine, raters }) {
  const els = [];
  const place = places(scored, (x) => x.rank);

  const pic = (x, size) => (x.film ? poster(x.film, size === 'lg' ? 'md' : 'sm') : recipeImage(x.recipe, { size: size === 'lg' ? 'sm' : 'xs' }));
  const href = (x) => (x.film ? `#/filme?film=${encodeURIComponent(x.id)}` : `#/kochen?r=${encodeURIComponent(x.id)}`);
  const valText = (x) => (who || x.count === 1 ? `${Math.round(x.val)}/10` : `Ø ${fmt1(x.val)}`);

  // Siegertreppchen
  const podium = scored.slice(0, 3);
  const order = podium.length === 3 ? [podium[1], podium[0], podium[2]] : podium;
  els.push(h('div', { class: 'podium' }, order.map((x) => {
    const i = scored.indexOf(x);
    return h('a', { class: `podium-step p${i + 1}`, href: href(x) },
      h('div', { class: 'podium-pic' }, pic(x, 'lg'), h('span', { class: 'podium-medal' }, ['🥇', '🥈', '🥉'][place[i] - 1])),
      h('div', { class: 'podium-title' }, x.title),
      h('div', { class: 'podium-score' }, valText(x)));
  })));

  const rest = scored.slice(3);
  if (rest.length) {
    els.push(card(null, {}, h('ol', { class: 'list best-list', start: 4 }, rest.map((x, i) => h('li', null, h('a', { class: 'list-item', href: href(x) },
      h('span', { class: 'best-rank' }, String(place[i + 3])),
      pic(x, 'sm'),
      h('span', { class: 'list-main' }, h('span', { class: 'list-title' }, x.title),
        h('span', { class: 'list-sub' }, x.list.map((r) => `${r.name} ${r.score}`).join(' · '),
          missing(x, persons).map((p) => h('span', { class: 'rate-missing' + (p.user === mine ? ' me' : '') }, p.user === mine ? 'Du fehlst noch' : `${p.name} fehlt`)))),
      scoreBadge(x.val, who ? {} : x)))))));
  }
  if (!who && persons.length > 1 && scored.some((x) => x.count < raters)) {
    els.push(h('p', { class: 'small muted best-note' }, 'Reihenfolge: Ø aller Wertungen – wer erst von einer Person bewertet ist, rückt ein Stück zur Mitte, bis alle bewertet haben.'));
  }
  return els;
}

/** Was sollte ich noch bewerten? Filme: gesehen, aber ohne meine Wertung · Rezepte: gegessen oder von anderen bewertet. */
async function toRate(what, all, mine) {
  if (!mine) return [];
  const rated = (id) => all.find((x) => x.id === id)?.list.some((r) => r.user === mine);
  if (what === 'filme') {
    return (await allFilms()).filter((f) => f.watched && !rated(f.id))
      .sort((a, b) => String(b.watchedAt || '').localeCompare(String(a.watchedAt || '')))
      .map((f) => ({ id: f.id, title: f.title, film: f, others: all.find((x) => x.id === f.id)?.list || [] }));
  }
  const eaten = await eatenIndex();
  const ids = new Set([...eaten.byRecipe.keys(), ...all.map((x) => x.id)]);
  return [...ids].filter((id) => !rated(id)).map((id) => recipeById(id)).filter((r) => r && RECIPES.includes(r))
    .map((r) => ({ id: r.id, title: r.name, recipe: r, others: all.find((x) => x.id === r.id)?.list || [] }));
}

function todoCard(what, todo) {
  const film = what === 'filme';
  const n = todo.length;
  return h('div', { class: 'card rate-todo' },
    h('div', { class: 'rate-todo-head' }, h('span', { class: 'rate-todo-star' }, '⭐'),
      h('div', null, h('strong', null, film ? (n === 1 ? '1 Film wartet auf deine Wertung' : `${n} Filme warten auf deine Wertung`) : (n === 1 ? '1 Rezept wartet auf deine Wertung' : `${n} Rezepte warten auf deine Wertung`)),
        h('div', { class: 'small muted' }, 'Erst mit allen Wertungen stimmt die Bestenliste.'))),
    h('div', { class: 'rate-todo-list' }, todo.slice(0, 8).map((x) => h('a', {
      class: 'rate-todo-item', href: film ? `#/filme?film=${encodeURIComponent(x.id)}` : `#/kochen?r=${encodeURIComponent(x.id)}`,
    }, film ? poster(x.film, 'sm') : recipeImage(x.recipe, { size: 'xs' }),
      h('span', { class: 'rate-todo-title' }, x.title),
      x.others.length ? h('span', { class: 'small muted' }, x.others.map((r) => `${r.name}: ${r.score}`).join(' · ')) : null,
      h('span', { class: 'rate-todo-btn' }, 'Bewerten')))),
    n > 8 ? h('p', { class: 'small muted' }, `… und ${n - 8} weitere`) : null);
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
    // Fair vergleichen: nur Einträge, die alle bewertet haben
    const shared = all.filter((x) => per.every((p) => x.list.some((r) => r.user === p.user)));
    if (shared.length >= 2) {
      const cmp = per.map((p) => ({ ...p, avg: shared.reduce((a, x) => a + x.list.find((r) => r.user === p.user).score, 0) / shared.length }))
        .sort((a, b) => b.avg - a.avg);
      if (cmp[0].avg - cmp[cmp.length - 1].avg >= 0.3) row('Großzügiger', `${cmp[0].name} 😇 (+${fmt1(cmp[0].avg - cmp[cmp.length - 1].avg)} bei ${shared.length} gemeinsamen)`);
      else row('Großzügiger', `Gleich streng 🤝 (${shared.length} gemeinsame)`);
    }
  }
  // Uneinig
  const disputed = all.filter((x) => x.count > 1).map((x) => ({ x, d: Math.max(...x.list.map((r) => r.score)) - Math.min(...x.list.map((r) => r.score)) }))
    .sort((a, b) => b.d - a.d)[0];
  if (disputed?.d >= 2) row('Am uneinigsten', `${disputed.x.title} (${disputed.x.list.map((r) => `${r.name} ${r.score}`).join(' vs. ')})`);
  const agree = all.filter((x) => x.count > 1 && new Set(x.list.map((r) => r.score)).size === 1 && x.avg >= 8).sort((a, b) => b.avg - a.avg)[0];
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
  homeTop,
  routes: [{ path: '/mehr', render: renderMehr }, { path: '/bestenliste', render: renderBest }],
});
