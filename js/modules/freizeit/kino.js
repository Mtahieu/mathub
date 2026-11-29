// Kino-Vorschau: alle Kinostarts in Deutschland eines Monats (Wikidata, ohne Anmeldung), mit Poster,
// „Merken“ bzw. „🔮 Unknown“ (Film inkl. Wikipedia-Infos auf die jeweilige Liste) und Link zu den Spielzeiten.
// Spielzeiten der Karlsruher Kinos gibt es nicht als offene Schnittstelle – daher Knöpfe zu den Programm-/Vorschau-Seiten
// von Filmpalast am ZKM (CineStar), Schauburg und Universum City (Kinopolis).
//
// Quelle: query.wikidata.org (SPARQL) – Erscheinungsdatum (P577) mit Ort der Veröffentlichung Deutschland (P291 = Q183).
// Gemerkt in kv 'kino:starts' {<YYYY-MM>: {at, films:[…]}} (1 Tag frisch, offline der letzte Stand).

import { registerModule } from '../../core/registry.js';
import { kv } from '../../core/db.js';
import { h, icon, card, pageHeader, toast, emptyState } from '../../core/ui.js';
import { today, formatDate, monthKey, monthStart, monthEnd, addMonths, addDays } from '../../core/dates.js';
import { allFilms, saveFilm } from './filme-store.js';
import { infoFor, applyLookup, normalize } from './filme-wiki.js';
import { findPoster } from './filme-poster.js';

const SPARQL = 'https://query.wikidata.org/sparql';
const KINOS = [
  { name: 'Filmpalast am ZKM', sub: 'CineStar · Brauerstraße 40', url: 'https://www.cinestar.de/kino-karlsruhe-filmpalast-am-zkm' },
  { name: 'Schauburg', sub: 'Programmkino · Marienstraße 16', url: 'https://www.schauburg.de/vorschau' },
  { name: 'Universum City', sub: 'Kinopolis · Kaiserstraße 152–154', url: 'https://app.kinopolis.de/ka/filmstarts' },
];
const FRESH_MS = 24 * 3600 * 1000;

function query(mk) {
  const from = `${monthStart(mk)}T00:00:00Z`;
  const to = `${addDays(monthEnd(mk), 1)}T00:00:00Z`;
  return `SELECT ?film ?filmLabel ?date ?enwiki ?dewiki ?descr WHERE {
  VALUES ?type { wd:Q11424 wd:Q202866 wd:Q24869 wd:Q229390 }
  ?film wdt:P31 ?type ; p:P577 ?st .
  ?st ps:P577 ?date ; pq:P291 wd:Q183 .
  FILTER(?date >= "${from}"^^xsd:dateTime && ?date < "${to}"^^xsd:dateTime)
  OPTIONAL { ?enwiki schema:about ?film ; schema:isPartOf <https://en.wikipedia.org/> . }
  OPTIONAL { ?dewiki schema:about ?film ; schema:isPartOf <https://de.wikipedia.org/> . }
  OPTIONAL { ?film schema:description ?descr . FILTER(LANG(?descr) = "de") }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "de,en". }
} ORDER BY ?date LIMIT 300`;
}

const titleFromUrl = (u) => (u ? decodeURIComponent(u.split('/wiki/')[1] || '').replace(/_/g, ' ') : null);
const clean = (t) => (t ? t.replace(/\s*\((?:[^)]*[Ff]ilm[^)]*|\d{4})\)\s*$/, '').trim() : null);

/** Kinostarts eines Monats: {films:[{qid, title, deTitle, enTitle, enwiki, dewiki, date, description}], at, offline?, error?} */
export async function kinostarts(mk, { force = false } = {}) {
  const cache = await kv.get('kino:starts', {});
  const hit = cache[mk];
  if (hit && !force && Date.now() - hit.at < FRESH_MS) return hit;
  try {
    if (navigator.onLine === false) throw new TypeError('offline');
    const res = await fetch(`${SPARQL}?format=json&query=${encodeURIComponent(query(mk))}`, { headers: { Accept: 'application/sparql-results+json' } });
    if (!res.ok) throw new Error(`Fehler ${res.status}`);
    const rows = (await res.json()).results?.bindings || [];
    const byQ = new Map();
    for (const b of rows) {
      const qid = b.film.value.split('/').pop();
      const date = b.date.value.slice(0, 10);
      const prev = byQ.get(qid);
      if (prev && prev.date <= date) continue;   // frühester Deutschlandstart zählt
      const enwiki = titleFromUrl(b.enwiki?.value);
      const dewiki = titleFromUrl(b.dewiki?.value);
      byQ.set(qid, {
        qid, date, enwiki, dewiki, description: b.descr?.value || '',
        title: clean(dewiki) || b.filmLabel?.value || clean(enwiki) || qid,
        deTitle: clean(dewiki) || null, enTitle: clean(enwiki) || null,
      });
    }
    const films = [...byQ.values()].filter((f) => !/^Q\d+$/.test(f.title)).sort((a, b) => a.date.localeCompare(b.date) || a.title.localeCompare(b.title, 'de'));
    const rec = { films, at: Date.now() };
    await kv.set('kino:starts', Object.fromEntries(Object.entries({ ...cache, [mk]: rec }).filter(([k]) => k >= addMonths(monthKey(today()), -3))));
    return rec;
  } catch (err) {
    if (hit) return { ...hit, offline: true };
    return { films: [], at: null, error: err instanceof TypeError ? 'offline' : String(err.message || err) };
  }
}

/** Kinostart auf eine Liste setzen – mit allen Infos aus Wikidata/Wikipedia. */
async function addFilm(k, list, after) {
  toast(`„${k.title}“ wird hinzugefügt …`);
  let rec = { kind: 'film', title: k.title, watched: false, list: list === 'unknown' ? 'unknown' : null, wiki: k.enwiki || undefined };
  try {
    const info = await infoFor({ qid: k.qid, enwiki: k.enwiki, dewiki: k.dewiki, deTitle: k.deTitle, enTitle: k.enTitle, title: k.title, year: Number(k.date.slice(0, 4)), description: k.description });
    rec = applyLookup(rec, info, { overwrite: true });
  } catch { /* ohne Netz: Infos kommen beim nächsten Öffnen der Filme über den normalen Abgleich */ }
  await saveFilm(rec);
  toast(list === 'unknown' ? `„${k.title}“ liegt jetzt in The Unknown` : `„${k.title}“ ist auf der Merkliste`);
  after();
}

function posterTile(k) {
  const tile = h('span', { class: 'poster poster-sm', style: `--hue: ${(parseInt(k.qid.slice(1), 10) * 37) % 360}` }, '🎬');
  if (k.enwiki) {
    findPoster({ wiki: k.enwiki, title: k.title }).then((r) => {
      if (!r?.url) return;
      const img = new Image(); img.alt = ''; img.onload = () => { tile.classList.add('has-img'); tile.replaceChildren(img); }; img.src = r.url;
    });
  }
  return tile;
}

async function render(el, ctx) {
  const mk = /^\d{4}-\d{2}$/.test(ctx.query.m || '') ? ctx.query.m : monthKey(today());
  const go = (m) => ctx.navigate('/kino', { m: m === monthKey(today()) ? undefined : m }, { replace: true });
  el.append(pageHeader('Vorschau', {
    eyebrow: 'Kinostarts',
    actions: h('a', { class: 'icon-btn', href: '#/filme', 'aria-label': 'Zurück zu den Filmen' }, icon('x')),
  }));
  el.append(h('div', { class: 'cal-nav card' },
    h('button', { class: 'icon-btn', 'aria-label': 'Voriger Monat', onclick: () => go(addMonths(mk, -1)) }, icon('chevL')),
    h('strong', null, formatDate(monthStart(mk), 'month')),
    h('button', { class: 'icon-btn', 'aria-label': 'Nächster Monat', onclick: () => go(addMonths(mk, 1)) }, icon('chevR'))));
  el.append(card('Vorführzeiten in Karlsruhe', { iconName: 'film' },
    h('div', { class: 'kino-links' }, KINOS.map((k) => h('a', { class: 'kino-link', href: k.url, target: '_blank', rel: 'noopener' },
      h('strong', null, '🎟️ ', k.name), h('span', { class: 'small muted' }, k.sub))))));

  const box = h('div', null, card(null, {}, h('p', { class: 'muted center' }, 'Lade Kinostarts …')));
  el.append(box);
  const r = await kinostarts(mk, { force: ctx.query.neu === '1' });
  const mine = new Map((await allFilms()).map((f) => [normalize(f.title), f]));
  const known = (k) => mine.get(normalize(k.title)) || (k.deTitle && mine.get(normalize(k.deTitle))) || (k.enTitle && mine.get(normalize(k.enTitle)));
  if (!r.films.length) {
    box.replaceChildren(card(null, {}, emptyState(r.error === 'offline' ? 'Gerade keine Verbindung – Kinostarts brauchen Internet.' : r.error ? `Wikidata antwortet nicht (${r.error}).` : 'Für diesen Monat sind (noch) keine Kinostarts eingetragen.')));
    return;
  }
  const groups = new Map();
  for (const k of r.films) (groups.get(k.date) || groups.set(k.date, []).get(k.date)).push(k);
  const after = () => ctx.refresh();
  box.replaceChildren(...[...groups].map(([date, list]) => card(`${date < today() ? '' : '🆕 '}${formatDate(date, 'long')}`, { cls: 'kino-day' },
    h('div', { class: 'list' }, list.map((k) => {
      const f = known(k);
      return h('div', { class: 'film-row kino-row' },
        posterTile(k),
        h('span', { class: 'list-main' },
          h('span', { class: 'list-title' }, k.title),
          k.enTitle && normalize(k.enTitle) !== normalize(k.title) ? h('span', { class: 'list-sub' }, `Original: ${k.enTitle}`) : null,
          k.description ? h('span', { class: 'list-sub' }, k.description) : null),
        f ? h('span', { class: 'kino-known small' }, f.watched ? '✓ gesehen' : f.list === 'unknown' ? '🔮 Unknown' : '✓ gemerkt')
          : h('span', { class: 'kino-actions' },
            h('button', { class: 'btn small btn-primary', onclick: () => addFilm(k, null, after) }, icon('plus', 14), ' Merken'),
            h('button', { class: 'btn small', onclick: () => addFilm(k, 'unknown', after) }, '🔮')));
    })))));
  box.append(h('p', { class: 'muted small center' }, 'Kinostarts in Deutschland laut Wikidata – kleinere Filme fehlen manchmal.', r.offline ? ' (gespeicherter Stand)' : ''));
}

registerModule({
  id: 'kino',
  area: 'freizeit',
  title: 'Kino-Vorschau',
  order: 72,
  routes: [{ path: '/kino', render }],
});
