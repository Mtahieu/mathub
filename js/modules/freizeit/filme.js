// Filme: Merkliste mit „gesehen“-Haken, „Hilf mir zu entscheiden!“; Teilen per WhatsApp (teilen.js).
// items kind 'film': {catalogId?, title, year?, runtime?, genres:[], moods:[], intensity?, emoji?, note?, watched, watchedAt?,
//   list? ('unknown' = Liste „The Unknown“: kennt noch keiner, könnte cool sein), wiki?, deTitle?, director?, cast?, country?, desc?, updatedBy?, deleted?} – alle Felder werden geteilt.
//   catalogId verweist auf FILM_CATALOG (filme-data.js) für Beschreibung, Regie usw.
// kv 'filme:seeded'  Startliste angelegt (danach nie wieder, auch wenn Filme gelöscht werden)
// kv 'filme:heute'   {value:{date, filmId}, updatedAt, updatedBy} – Entscheidung für den heutigen Abend (geteilt)
// Datenzugriff: filme-store.js · Teilen: teilen.js · Wikipedia-Infos: filme-wiki.js · Titelbilder: filme-poster.js

import { registerModule } from '../../core/registry.js';
import { parseHash } from '../../core/router.js';
import { on } from '../../core/events.js';
import {
  h, icon, card, pageHeader, openSheet, toast, field, textInput, intInput, readNum, textarea, segmented, confirmDialog,
  starRating, emptyState,
} from '../../core/ui.js';
import { today, formatDate } from '../../core/dates.js';
import { MOODS, INTENSITY, GENRES, catalogFilm } from './filme-data.js';
import { findPoster, forgetPoster } from './filme-poster.js';
import { ratingsBlock, loadRatings, scoreText, filmRatingKey } from '../fitness/ratings.js';
import { changedOnly } from '../../core/merge.js';
import { seedOnce, allFilms, getFilm, saveFilm, patchFilm, deleteFilm, getShared, setShared } from './filme-store.js';
import { lookupFilm, findCandidates, candidateThumbs, infoFor, applyLookup, WIKI_FIELDS } from './filme-wiki.js';

const selected = new Set();   // Auswahl für die Entscheidung (bleibt beim Neuzeichnen erhalten)

// ---------- Daten ----------
/** Item + Katalog-Infos zusammengeführt (eigene Angaben haben Vorrang). */
function view(it) {
  const c = catalogFilm(it.catalogId) || {};
  return {
    ...c, ...it,
    moods: it.moods?.length ? it.moods : (c.moods || []),
    genres: it.genres?.length ? it.genres : (c.genres || []),
    hue: c.hue ?? hueOf(it.title),
  };
}
function hueOf(s = '') {
  let x = 0;
  for (const ch of s) x = (x * 31 + ch.charCodeAt(0)) % 360;
  return x;
}

async function loadFilms() {
  await seedOnce();
  const list = (await allFilms()).map(view);
  list.sort((a, b) => a.title.localeCompare(b.title, 'de'));
  return list;
}

async function setWatched(f, watched) {
  const it = await getFilm(f.id);
  if (!it) return;
  await patchFilm(f.id, { watched, watchedAt: watched ? (it.watchedAt || today()) : null });
  selected.delete(f.id);
  const tonight = await getShared('filme:heute');
  if (watched && tonight?.filmId === f.id) await setShared('filme:heute', null);
}

// ---------- Wikipedia-Abgleich ----------
const enriching = new Set();
const triedThisSession = new Set();   // automatischer Abgleich: höchstens ein Versuch pro Film und App-Start

/** Gewählten Treffer übernehmen: Wikipedia-Felder ersetzen, offizieller (deutscher) Titel. */
async function applyCandidate(id, cand) {
  const info = await infoFor(cand);
  const fresh = await getFilm(id);
  if (!fresh) return null;
  await forgetPoster(fresh);
  const rec = applyLookup(fresh, info, { overwrite: true });
  rec.title = cand.deTitle || cand.title || fresh.title;
  return saveFilm(rec);
}

/**
 * Infos von Wikipedia holen und am Film speichern (wird geteilt).
 * mode 'auto': sicherer Treffer wird übernommen, sonst als „Zuordnung nötig“ markiert (Hintergrund).
 * mode 'ask':  sicherer Treffer wird übernommen, sonst sofort Auswahl anzeigen (gerade hinzugefügt).
 * mode 'pick': immer Auswahl anzeigen (Knopf „Mit Wikipedia abgleichen“).
 */
async function enrich(id, { mode = 'auto', ctx } = {}) {
  if (enriching.has(id)) return false;
  if (navigator.onLine === false) { if (mode !== 'auto') toast('Ohne Internet – Abgleich folgt später'); return false; }
  enriching.add(id);
  try {
    const it = await getFilm(id);
    if (!it || it.deleted) return false;
    const res = await lookupFilm(it.title);
    if (res.status === 'sure' && mode !== 'pick') {
      await applyCandidate(id, res.candidate);
      if (mode === 'ask') toast(`Infos zu „${res.candidate.title}“ übernommen`);
      return true;
    }
    if (mode === 'auto') {
      await saveFilm({ ...(await getFilm(id)), wikiNeedsChoice: true });
      return true;
    }
    openWikiPicker(id, ctx, res.candidates);
    return false;
  } catch {
    if (mode !== 'auto') toast('Wikipedia gerade nicht erreichbar');
    return false;
  } finally {
    enriching.delete(id);
  }
}

/** Auswahl „Welcher Film ist gemeint?“ – mit Postern zum Überprüfen und eigener Suche. */
async function openWikiPicker(id, ctx, initial) {
  const film = await getFilm(id);
  if (!film) return;
  document.querySelectorAll('.toast').forEach((t) => t.remove());   // „suche …“-Hinweis würde die Auswahl verdecken
  const list = h('div', { class: 'list pick-list' });
  const q = textInput({ value: film.title, placeholder: 'Titel, Originaltitel oder „Titel 2021“' });
  const after = () => ctx?.refresh();
  const manual = async () => {
    const fresh = await getFilm(id);
    const rec = { ...fresh, wikiCheckedAt: Date.now(), wikiMiss: true };
    delete rec.wikiNeedsChoice;
    const saved = await saveFilm(rec);
    sheet.close(); after();
    openEditor(saved, ctx, { hint: 'Wikipedia kennt den Film nicht – wähle Kategorien, Stimmung und Laufzeit selbst, damit die Entscheidungshilfe ihn gut einordnet.' });
  };
  const show = (cands) => {
    if (!cands.length) {
      list.replaceChildren(h('p', { class: 'small muted' }, 'Nichts gefunden. Versuch den Originaltitel, eine andere Schreibweise oder eine Jahreszahl (z. B. „Dune 2021“).'),
        h('button', { type: 'button', class: 'btn small', onclick: manual }, icon('edit', 16), ' Infos selbst eintragen'));
      return;
    }
    const thumbs = new Map();
    list.replaceChildren(...cands.map((c) => {
      const th = h('span', { class: 'poster poster-sm', style: `--hue: ${(c.year || 0) % 360}` }, '🎬');
      thumbs.set(c.enwiki, th);
      return h('button', {
        class: 'list-item',
        onclick: async () => {
          sheet.close();
          toast('Übernehme Infos …');
          try {
            const saved = await applyCandidate(id, c);
            toast(`„${saved.title}“ – Infos von Wikipedia übernommen`);
          } catch { toast('Wikipedia gerade nicht erreichbar'); }
          after();
        },
      }, th, h('span', { class: 'list-main' },
        h('span', { class: 'list-title' }, c.title, c.year ? ` (${c.year})` : ''),
        c.enTitle && normalizeTitle(c.enTitle) !== normalizeTitle(c.title) ? h('span', { class: 'list-sub' }, `Original: ${c.enTitle}`) : null,
        c.description ? h('span', { class: 'list-sub' }, c.description) : null), icon('chevR', 18));
    }));
    candidateThumbs(cands).then((map) => {
      for (const [t, url] of Object.entries(map)) {
        const el = thumbs.get(t);
        if (!el) continue;
        const img = new Image(); img.alt = ''; img.onload = () => { el.classList.add('has-img'); el.replaceChildren(img); }; img.src = url;
      }
    }).catch(() => {});
  };
  const search = async () => {
    list.replaceChildren(h('p', { class: 'small muted' }, 'Suche …'));
    try { show(await findCandidates(q.value.trim() || film.title)); } catch { list.replaceChildren(h('p', { class: 'small muted' }, 'Wikipedia gerade nicht erreichbar.')); }
  };
  q.addEventListener('keydown', (e) => { if (e.key === 'Enter') search(); });
  const sheet = openSheet({
    title: 'Welcher Film ist gemeint?',
    body: [
      h('p', { class: 'small muted' }, `Bitte den passenden Treffer zu „${film.title}“ antippen – dann übernimmt Mathub Beschreibung, Jahr, Laufzeit, Regie, Besetzung, Kategorien und Titelbild.`),
      h('div', { class: 'search-row' }, q, h('button', { type: 'button', class: 'btn small', onclick: search }, icon('search', 16), ' Suchen')),
      list,
    ],
    footer: [
      h('button', { class: 'btn', onclick: manual }, 'Ohne Wikipedia'),
      h('button', { class: 'btn', onclick: () => sheet.close() }, 'Später'),
    ],
  });
  if (initial) show(initial); else search();
}
const normalizeTitle = (t) => String(t || '').toLowerCase().replace(/[^a-z0-9äöüß]+/g, '');

/** Eigene Filme, die noch nie abgeglichen wurden (z. B. offline hinzugefügt), nachholen. */
async function enrichPending(films, after) {
  const todo = films.filter((f) => !f.catalogId && !f.wikiCheckedAt && !f.wikiNeedsChoice && !triedThisSession.has(f.id)).slice(0, 3);
  let changed = false;
  for (const f of todo) {
    triedThisSession.add(f.id);
    if (await enrich(f.id)) changed = true;
  }
  if (changed) after();
}

function markWatched(f, after) {
  setWatched(f, true).then(() => {
    toast(`„${f.title}“ als gesehen markiert`, { action: 'Rückgängig', onAction: async () => { await setWatched(f, false); after(); } });
    after();
  });
}

const minutes = (f) => (f.runtime ? `ca. ${f.runtime} Min.` : null);
const moodEmojis = (f) => f.moods.map((m) => MOODS[m]?.emoji).filter(Boolean).join(' ');
const genreText = (f, max = 2) => f.genres.slice(0, max).map((g) => GENRES[g] || g).join(', ');

// ---------- Bausteine ----------
/** Kachel mit Emoji; das echte Titelbild wird nachgeladen, sobald es da ist. */
export function poster(f, size = 'sm') {
  const tile = h('span', { class: `poster poster-${size}`, style: `--hue: ${Number(f.hue) || 0}` }, f.emoji || '🎬');
  findPoster(f).then((r) => {
    if (!r?.url) return;
    const img = new Image();
    img.alt = '';
    img.decoding = 'async';
    img.onload = () => { tile.classList.add('has-img'); tile.replaceChildren(img); };
    img.src = r.url;
  });
  return tile;
}

/**
 * Langes Drücken (≈ 0,45 s) löst onLong aus (mit kurzer Vibration), ein normaler Tipp onTap.
 * Bewegt sich der Finger (Scrollen), passiert nichts.
 */
function onLongPress(el, onLong, onTap) {
  let timer = null; let fired = false; let sx = 0; let sy = 0;
  const cancel = () => clearTimeout(timer);
  el.addEventListener('pointerdown', (e) => {
    fired = false; sx = e.clientX; sy = e.clientY; cancel();
    timer = setTimeout(() => { fired = true; navigator.vibrate?.(15); onLong(); }, 450);
  });
  el.addEventListener('pointermove', (e) => { if (Math.abs(e.clientX - sx) > 10 || Math.abs(e.clientY - sy) > 10) cancel(); });
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(ev, cancel);
  el.addEventListener('contextmenu', (e) => e.preventDefault());
  el.addEventListener('click', (e) => {
    if (fired) { e.preventDefault(); fired = false; return; }
    onTap();
  });
}

function filmRow(f, ctx, bar) {
  const isSel = selected.has(f.id);
  const row = h('div', { class: 'film-row' + (isSel ? ' sel' : '') });
  const body = h('button', { class: 'film-body', type: 'button', 'aria-pressed': String(isSel), 'aria-label': `${f.title} – lange drücken zum Auswählen` },
      poster(f),
      h('span', { class: 'list-main' },
        h('span', { class: 'list-title' }, f.title),
        h('span', { class: 'list-sub' }, [f.year, minutes(f)].filter(Boolean).join(' · ')),
        h('span', { class: 'list-sub' }, [genreText(f), moodEmojis(f)].filter(Boolean).join(' · '))));
  const toggle = () => {
    if (selected.has(f.id)) selected.delete(f.id); else selected.add(f.id);
    const on = selected.has(f.id);
    row.classList.toggle('sel', on);
    body.setAttribute('aria-pressed', String(on));
    bar.update();
  };
  // Lang drücken = auswählen; sobald etwas ausgewählt ist, reicht ein kurzer Tipp zum An-/Abwählen.
  onLongPress(body, toggle, () => (selected.size ? toggle() : openFilm(f, ctx)));
  row.append(body,
    h('button', { class: 'film-seen', type: 'button', 'aria-label': `${f.title} als gesehen markieren`, onclick: () => markWatched(f, () => ctx.refresh()) },
      icon('eye', 18), h('span', null, 'Gesehen')));
  return row;
}

function unknownRow(f, ctx) {
  return h('div', { class: 'film-row' },
    h('button', { class: 'film-body', type: 'button', onclick: () => openFilm(f, ctx) },
      poster(f),
      h('span', { class: 'list-main' },
        h('span', { class: 'list-title' }, f.title),
        h('span', { class: 'list-sub' }, [f.year, minutes(f)].filter(Boolean).join(' · ')),
        h('span', { class: 'list-sub' }, [genreText(f), f.updatedBy ? `von ${f.updatedBy}` : null].filter(Boolean).join(' · ')))),
    h('button', { class: 'film-seen', type: 'button', 'aria-label': `${f.title} auf die Merkliste`, onclick: async () => { await moveToList(f, null); ctx.refresh(); } },
      icon('plus', 18), h('span', null, 'Merken')));
}

/** Gesehen, aber von mir noch nicht bewertet? (Ohne Namen zählt jede fehlende Wertung.) */
const needsMyRating = (sum) => !sum?.mine;

function watchedRow(f, ctx, sum) {
  const todo = needsMyRating(sum);
  return h('button', { class: 'list-item film-done' + (todo ? ' needs-rating' : ''), onclick: () => openFilm(f, ctx) },
    poster(f),
    h('span', { class: 'list-main' },
      h('span', { class: 'list-title' }, f.title),
      h('span', { class: 'list-sub' }, [f.watchedAt ? `gesehen am ${formatDate(f.watchedAt)}` : 'gesehen', scoreText(sum) || null].filter(Boolean).join(' · '))),
    todo ? h('span', { class: 'rate-me' }, '⭐ Bewerten') : icon('chevR', 18));
}

function decideBar(films, ctx) {
  const btn = h('button', { class: 'btn btn-primary decide-btn' });
  const hint = h('span', { class: 'small muted' });
  const el = h('div', { class: 'decide-bar' }, hint, btn);
  const update = () => {
    const n = films.filter((f) => selected.has(f.id)).length;
    btn.disabled = n < 2;
    btn.hidden = n < 2;
    el.classList.toggle('active', n >= 2);
    btn.replaceChildren('🎲 Hilf mir zu entscheiden!', n >= 2 ? ` (${n})` : '');
    hint.textContent = n === 0 ? 'Lange auf einen Film drücken, um ihn für heute auszuwählen.' : n === 1 ? 'Tippe mindestens noch einen Film an.' : '';
    hint.hidden = n >= 2;
  };
  btn.addEventListener('click', () => openDecider(films.filter((f) => selected.has(f.id)), ctx));
  update();
  return { el, update };
}

// ---------- Film-Details ----------
function openFilm(f, ctx) {
  const after = () => ctx.refresh();
  const source = h('p', { class: 'small muted' });
  findPoster(f).then((r) => {
    if (r?.page) source.replaceChildren('Titelbild & mehr: ', h('a', { class: 'link', href: r.page, target: '_blank', rel: 'noopener' }, `Wikipedia – ${r.pageTitle || f.title}`));
  });
  const body = [
    h('div', { class: 'film-head' }, poster(f, 'xl'),
      h('div', { class: 'film-facts' },
        f.deTitle ? h('div', { class: 'small' }, h('em', null, f.deTitle)) : null,
        h('div', { class: 'small muted' }, [f.year, f.country, minutes(f)].filter(Boolean).join(' · ')),
        f.director ? h('div', { class: 'small' }, 'Regie: ', f.director) : null,
        f.cast ? h('div', { class: 'small muted' }, f.cast) : null)),
    f.genres.length ? h('div', { class: 'chips' }, f.genres.map((g) => h('span', { class: 'tag genre' }, GENRES[g] || g))) : null,
    f.desc ? h('p', null, f.desc) : null,
    f.why ? h('div', { class: 'summary' }, h('strong', { class: 'small' }, 'Warum anschauen?'), h('span', { class: 'small' }, f.why)) : null,
    f.desc && f.descLang === 'en' ? h('p', { class: 'small muted' }, 'Beschreibung aus der englischen Wikipedia.') : null,
    f.note ? h('p', { class: 'small muted pre' }, f.note) : null,
    f.moods.length || f.intensity ? h('div', { class: 'chips' },
      f.moods.map((m) => h('span', { class: 'tag' }, `${MOODS[m]?.emoji || ''} ${MOODS[m]?.label || m}`)),
      f.intensity ? h('span', { class: 'tag' }, `Intensität: ${INTENSITY[f.intensity]}`) : null) : null,
    source,
    f.updatedBy ? h('p', { class: 'small muted' }, `Zuletzt geändert von ${f.updatedBy}${f.updatedAt ? ' · ' + formatDate(new Date(f.updatedAt).toISOString().slice(0, 10)) : ''}`) : null,
  ];
  if (f.watched) {
    const slot = h('div', { class: 'rating-slot' });
    body.push(h('p', { class: 'small muted' }, `Gesehen${f.watchedAt ? ' am ' + formatDate(f.watchedAt) : ''}`), slot);
    ratingsBlock(filmRatingKey(f), { onChange: after }).then((b) => slot.replaceWith(b));
  }
  const sheet = openSheet({
    title: f.title,
    body,
    footer: [
      h('button', { class: 'btn', onclick: () => { sheet.close(); openEditor(f, ctx); } }, icon('edit', 18), ' Bearbeiten'),
      f.watched
        ? h('button', { class: 'btn', onclick: async () => { await setWatched(f, false); sheet.close(); toast('Wieder auf der Liste'); after(); } }, 'Nicht gesehen')
        : f.list === 'unknown'
          ? h('button', { class: 'btn btn-primary', onclick: async () => { sheet.close(); await moveToList(f, null); after(); } }, icon('plus', 18), ' Merken')
          : h('button', { class: 'btn btn-primary', onclick: () => { sheet.close(); markWatched(f, after); } }, icon('check', 18), ' Gesehen'),
    ],
  });
}

/** Zwischen Merkliste (null) und „The Unknown“ ('unknown') verschieben. */
async function moveToList(f, list) {
  await patchFilm(f.id, { list });
  selected.delete(f.id);
  toast(list === 'unknown' ? `„${f.title}“ liegt jetzt in The Unknown` : `„${f.title}“ ist jetzt auf der Merkliste`);
}

/** Wikipedia hat zu diesem Film nichts geliefert (oder der Nutzer wollte es ohne) → Details selbst wählen. */
const needsManual = (f) => !!f && !f.catalogId && !!f.wikiMiss;

function openEditor(f, ctx, { unknown = false, hint = '' } = {}) {
  let list = f ? (f.list === 'unknown' ? 'unknown' : 'merk') : (unknown ? 'unknown' : 'merk');
  const title = textInput({ value: f?.title || '', placeholder: 'Filmtitel', maxlength: 80 });
  const runtime = intInput({ value: f?.runtime ?? null, placeholder: 'z. B. 110' });
  const note = textarea({ value: f?.note || '', placeholder: 'Notiz, z. B. wer ihn empfohlen hat', rows: 2 });
  const moods = new Set(f?.moods || []);
  const moodChips = h('div', { class: 'chips' }, Object.entries(MOODS).map(([k, m]) => {
    const c = h('button', {
      type: 'button', class: 'chip' + (moods.has(k) ? ' active' : ''),
      onclick: () => { if (moods.has(k)) moods.delete(k); else moods.add(k); c.classList.toggle('active', moods.has(k)); },
    }, `${m.emoji} ${m.label}`);
    return c;
  }));
  const genres = new Set(f?.genres || []);
  const genreChips = h('div', { class: 'chips' }, Object.entries(GENRES).map(([k, label]) => {
    const c = h('button', {
      type: 'button', class: 'chip' + (genres.has(k) ? ' active' : ''),
      onclick: () => { if (genres.has(k)) genres.delete(k); else genres.add(k); c.classList.toggle('active', genres.has(k)); },
    }, label);
    return c;
  }));
  let intensity = String(f?.intensity || 2);
  let intensityTouched = false;
  // Neue Filme: nur Titel, Liste, Notiz – den Rest holt Wikipedia. Details nur zum Auswählen, wenn Wikipedia nichts liefert.
  const details = [
    field('Laufzeit (Minuten)', runtime, 'Optional – hilft bei „max. 2 Stunden“.'),
    field('Kategorien', genreChips),
    field('Stimmung', moodChips),
    field('Intensität', segmented(Object.entries(INTENSITY).map(([v, l]) => ({ value: v, label: l })), intensity, (v) => { intensity = v; intensityTouched = true; })),
  ];
  const showDetails = needsManual(f);
  let detailsUsed = showDetails;
  const detailBox = h('div', { class: 'stack' }, showDetails ? details : []);
  const sheet = openSheet({
    title: f ? 'Film bearbeiten' : unknown ? 'Film für The Unknown' : 'Film hinzufügen',
    body: [
      field('Titel', title),
      field('Liste', segmented([{ value: 'merk', label: 'Merkliste' }, { value: 'unknown', label: '🔮 The Unknown' }], list, (v) => { list = v; }),
        'The Unknown: kennt noch keiner – könnte aber cool sein.'),
      hint ? h('p', { class: 'small muted' }, hint) : null,
      f ? detailBox : null,
      f && !showDetails ? h('button', {
        type: 'button', class: 'btn small',
        onclick: (e) => { detailsUsed = true; detailBox.replaceChildren(...details); e.currentTarget.remove(); },
      }, icon('edit', 16), ' Laufzeit, Kategorien & Stimmung anpassen') : null,
      field('Notiz', note),
      f && !f.catalogId ? h('button', {
        type: 'button', class: 'btn small',
        onclick: async () => { sheet.close(); toast('Suche auf Wikipedia …'); await enrich(f.id, { mode: 'pick', ctx }); },
      }, icon('search', 16), ' Mit Wikipedia abgleichen / anderen Treffer wählen')
        : !f ? h('p', { class: 'small muted' }, 'Beschreibung, Jahr, Laufzeit, Regie, Besetzung, Kategorien, Stimmung und Titelbild holt Mathub automatisch von Wikipedia. Passt der Titel nicht genau, wählst du den Treffer – nur wenn Wikipedia gar nichts findet, trägst du die Infos selbst ein.') : null,
    ],
    footer: [
      f ? h('button', {
        class: 'btn btn-danger',
        onclick: async () => {
          if (!await confirmDialog(`„${f.title}“ von der Liste löschen?`, { okLabel: 'Löschen', danger: true })) return;
          await deleteFilm(f.id);
          selected.delete(f.id);
          sheet.close();
          ctx.refresh();
        },
      }, 'Löschen') : h('button', { class: 'btn', onclick: () => sheet.close() }, 'Abbrechen'),
      h('button', {
        class: 'btn btn-primary',
        onclick: async () => {
          const t = title.value.trim();
          if (!t) { toast('Bitte einen Titel eingeben'); return; }
          const existing = f ? await getFilm(f.id) : null;
          const renamed = existing && !existing.catalogId && f.title !== t && existing.title !== t;
          const base = { ...(existing || { kind: 'film', watched: false }) };
          if (renamed) {   // anderer Film → Wikipedia-Infos neu holen
            await forgetPoster(existing);
            for (const k of [...WIKI_FIELDS, 'wikiCheckedAt', 'wikiMiss', 'wikiNeedsChoice']) delete base[k];
          }
          const saved = await saveFilm({
            ...base,
            // nur, was hier wirklich geändert wurde – das andere Handy kann den Film inzwischen auch bearbeitet haben
            ...changedOnly(f, {
              title: t, note: note.value.trim(),
              ...(detailsUsed ? { runtime: readNum(runtime), genres: [...genres], moods: [...moods], intensity: Number(intensity) } : {}),
              list: list === 'unknown' ? 'unknown' : null,
            }),
            ...(intensityTouched ? { intensityManual: true } : {}),
          });
          sheet.close();
          toast(f ? 'Gespeichert' : `„${t}“ hinzugefügt – suche Infos auf Wikipedia …`);
          ctx.refresh();
          if (!saved.catalogId && (!f || renamed)) enrich(saved.id, { mode: 'ask', ctx }).then((ok) => { if (ok) ctx.refresh(); });
        },
      }, f ? 'Speichern' : 'Hinzufügen'),
    ],
  });
  if (!f) setTimeout(() => title.focus(), 250);
}

// ---------- Entscheidungshilfe ----------
/** Gewicht eines Films für die Antworten + Begründungen. */
export function scoreFilm(f, a) {
  let w = 1;
  const why = [];
  if (a.mood !== 'egal') {
    if (f.moods.includes(a.mood)) { w *= 4; why.push(`passt zur Stimmung „${MOODS[a.mood].label}“`); } else w *= 0.5;
  }
  if (a.time === 'kurz' && f.runtime) {
    if (f.runtime <= 120) { w *= 2; why.push(`unter 2 Stunden (${minutes(f)})`); } else w *= 0.25;
  }
  if (a.energy === 'muede' && f.intensity) {
    if (f.intensity === 1) { w *= 3; why.push('leichte Kost für einen müden Abend'); } else if (f.intensity === 3) w *= 0.25;
  }
  if (a.energy === 'wach' && f.intensity === 3) { w *= 2; why.push('darf heute ruhig heftig sein'); }
  return { w, why };
}

function pickWeighted(scored) {
  const sum = scored.reduce((s, x) => s + x.w, 0);
  let r = Math.random() * sum;
  for (const x of scored) { r -= x.w; if (r <= 0) return x; }
  return scored[scored.length - 1];
}

function choiceRow(label, options, value, onChange) {
  return field(label, segmented(options, value, onChange));
}

function openDecider(films, ctx) {
  const a = { mood: 'egal', time: 'egal', energy: 'egal' };
  const moodsHere = Object.keys(MOODS).filter((m) => films.some((f) => f.moods.includes(m)));
  const moodChips = h('div', { class: 'chips' });
  const renderMood = () => moodChips.replaceChildren(...[['egal', '🤷 Egal'], ...moodsHere.map((m) => [m, `${MOODS[m].emoji} ${MOODS[m].label}`])].map(([k, l]) => h('button', {
    type: 'button', class: 'chip' + (a.mood === k ? ' active' : ''), onclick: () => { a.mood = k; renderMood(); },
  }, l)));
  renderMood();

  const body = h('div', { class: 'decide-body' },
    h('p', { class: 'small muted' }, `Zur Wahl: ${films.map((f) => f.title).join(', ')}`),
    field('Worauf habt ihr Lust?', moodChips),
    choiceRow('Wie viel Zeit?', [{ value: 'egal', label: 'Egal' }, { value: 'kurz', label: 'Max. 2 Std.' }], a.time, (v) => { a.time = v; }),
    choiceRow('Wie wach seid ihr?', [{ value: 'egal', label: 'Egal' }, { value: 'muede', label: 'Eher müde' }, { value: 'wach', label: 'Hellwach' }], a.energy, (v) => { a.energy = v; }));

  const foot = h('div', { class: 'sheet-foot-inner' });
  const sheet = openSheet({ title: 'Hilf mir zu entscheiden!', body, footer: foot });
  const showQuestions = () => {
    foot.replaceChildren(
      h('button', { class: 'btn', onclick: () => run(true) }, '🎲 Zufall'),
      h('button', { class: 'btn btn-primary', onclick: () => run(false) }, 'Entscheiden'));
  };
  showQuestions();

  function run(pureRandom) {
    const scored = films.map((f) => ({ f, ...(pureRandom ? { w: 1, why: [] } : scoreFilm(f, a)) }));
    // Nur Filme, die mindestens halb so gut passen wie der beste, kommen in die Lostrommel.
    const max = Math.max(...scored.map((x) => x.w));
    const pool = scored.filter((x) => x.w >= max * 0.5);
    const rest = scored.filter((x) => x.w < max * 0.5);
    const sum = pool.reduce((s, x) => s + x.w, 0);
    const winner = pickWeighted(pool);
    const stage = h('div', { class: 'spin-stage' });
    body.replaceChildren(stage);
    foot.replaceChildren();
    const show = (f, final = false) => stage.replaceChildren(h('div', { class: 'spin-card' + (final ? ' final' : '') }, poster(f, 'lg'), h('strong', null, f.title)));
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const steps = reduce ? [] : [60, 60, 70, 80, 90, 110, 130, 160, 200, 250, 320, 400];
    let i = Math.floor(Math.random() * films.length);
    const tick = (k) => {
      if (k >= steps.length) return finish();
      i = (i + 1) % films.length;
      if (films.length > 1 && k === steps.length - 1 && films[i].id === winner.f.id) i = (i + 1) % films.length;
      show(films[i]);
      setTimeout(() => tick(k + 1), steps[k]);
    };
    const finish = () => {
      show(winner.f, true);
      const others = pool.filter((x) => x !== winner).sort((x, y) => y.w - x.w);
      const pct = (x) => `${Math.round((x.w / sum) * 100)} %`;
      stage.append(...[
        h('p', { class: 'center' }, '🍿 Heute Abend läuft ', h('strong', null, winner.f.title), '!'),
        winner.why.length ? h('ul', { class: 'caution-list' }, winner.why.map((w) => h('li', null, w))) : null,
        h('p', { class: 'small muted center' }, pureRandom
          ? 'Reiner Zufall – alle hatten die gleiche Chance.'
          : [`Chance: ${pct(winner)}`, ...others.map((x) => `${x.f.title} ${pct(x)}`)].join(' · ')),
        rest.length ? h('p', { class: 'small muted center' }, `Passt heute weniger: ${rest.map((x) => x.f.title).join(', ')}`) : null,
      ].filter(Boolean));
      foot.replaceChildren(
        h('button', { class: 'btn', onclick: () => run(pureRandom) }, icon('refresh', 18), ' Nochmal'),
        h('button', {
          class: 'btn btn-primary',
          onclick: async () => {
            await setShared('filme:heute', { date: today(), filmId: winner.f.id });
            selected.clear();
            sheet.close();
            ctx.refresh();
          },
        }, 'Den schauen wir!'));
    };
    tick(0);
  }
}

// ---------- Seite ----------
async function tonightPick(films) {
  const t = await getShared('filme:heute');
  if (!t || t.date !== today()) return null;
  return films.find((f) => f.id === t.filmId && !f.watched) || null;
}

function tonightCard(f, ctx) {
  return card('Heute Abend', { iconName: 'film', cls: 'tonight' },
    h('div', { class: 'film-head' }, poster(f, 'lg'),
      h('div', null, h('strong', { class: 'tonight-title' }, f.title), h('div', { class: 'small muted' }, [f.year, minutes(f)].filter(Boolean).join(' · ')))),
    h('div', { class: 'btn-row' },
      h('button', { class: 'btn', onclick: async () => { await setShared('filme:heute', null); ctx.refresh(); } }, 'Doch nicht'),
      h('button', { class: 'btn btn-primary', onclick: () => markWatched(f, () => ctx.refresh()) }, icon('check', 18), ' Gesehen')));
}

// ---------- Aktualisieren, wenn per Link etwas übernommen wurde ----------
let current = null;
let seenOpen = false;   // „Schon gesehen“ aufgeklappt? (bleibt beim Neuzeichnen erhalten)
let unknownOpen = false;   // „The Unknown“ aufgeklappt?
on('teilen:import', () => {
  if (current && parseHash().path === current.path) current.refresh();
});

async function render(el, ctx) {
  current = ctx;
  const films = await loadFilms();
  for (const id of [...selected]) if (!films.some((f) => f.id === id && !f.watched && f.list !== 'unknown')) selected.delete(id);
  const open = films.filter((f) => !f.watched && f.list !== 'unknown');
  const unknownList = films.filter((f) => !f.watched && f.list === 'unknown');
  const seen = films.filter((f) => f.watched).sort((a, b) => String(b.watchedAt || '').localeCompare(String(a.watchedAt || '')));
  const ratings = await loadRatings();

  el.append(pageHeader('Filme', {
    eyebrow: 'Filmabend',
    actions: [
      h('a', { class: 'btn small vorschau-btn', href: '#/kino', 'aria-label': 'Vorschau: Kinostarts' }, '🍿 Vorschau'),
      h('a', { class: 'icon-btn', 'aria-label': 'Teilen & Verbinden', href: '#/verbinden' }, icon('share')),
      h('button', { class: 'icon-btn', 'aria-label': 'Film hinzufügen', onclick: () => openEditor(null, ctx) }, icon('plus')),
    ],
  }));

  const unsure = films.filter((f) => f.wikiNeedsChoice && !f.catalogId);
  if (unsure.length) {
    el.append(h('button', { class: 'banner', onclick: () => enrich(unsure[0].id, { mode: 'pick', ctx }) },
      icon('search'),
      h('div', { style: { flex: 1, textAlign: 'left' } },
        h('strong', null, unsure.length === 1 ? `„${unsure[0].title}“ zuordnen` : `${unsure.length} Filme zuordnen`),
        h('div', { class: 'small muted' }, 'Nicht eindeutig auf Wikipedia – kurz den richtigen Treffer wählen, dann gibt’s Beschreibung & Bild.')),
      icon('chevR', 18)));
  }

  const tonight = await tonightPick(films);
  if (tonight) el.append(tonightCard(tonight, ctx));

  const genresHere = Object.keys(GENRES).filter((g) => open.some((f) => f.genres.includes(g)));
  const g = genresHere.includes(ctx.query.g) ? ctx.query.g : null;
  const shown = g ? open.filter((f) => f.genres.includes(g)) : open;
  if (genresHere.length > 1) {
    el.append(h('div', { class: 'chips scroll' },
      [[null, 'Alle'], ...genresHere.map((x) => [x, GENRES[x]])].map(([k, label]) => h('button', {
        type: 'button', class: 'chip' + (g === k ? ' active' : ''),
        onclick: () => ctx.navigate('/filme', { g: k || undefined }, { replace: true }),
      }, label))));
  }

  const bar = decideBar(open, ctx);
  const allSel = shown.length && shown.every((f) => selected.has(f.id));
  el.append(card(g ? `${GENRES[g]} (${shown.length})` : `Noch nicht gesehen (${open.length})`, {
    iconName: 'film',
    actions: shown.length > 1 ? h('button', {
      class: 'link',
      onclick: () => { if (allSel) shown.forEach((f) => selected.delete(f.id)); else shown.forEach((f) => selected.add(f.id)); ctx.refresh(); },
    }, allSel ? 'Keine' : 'Alle wählen') : null,
  }, shown.length
    ? h('div', { class: 'list' }, shown.map((f) => filmRow(f, ctx, bar)))
    : emptyState('Alles gesehen! Füge neue Filme hinzu.', h('button', { class: 'btn', onclick: () => openEditor(null, ctx) }, 'Film hinzufügen'))));
  if (open.length >= 2) el.append(bar.el);

  el.append(h('details', { class: 'card collapse unknown', open: unknownOpen, ontoggle: (e) => { unknownOpen = e.currentTarget.open; } },
    h('summary', null, h('span', { class: 'unknown-icon' }, '🔮'), h('strong', null, `The Unknown (${unknownList.length})`), h('span', { class: 'collapse-hint small muted' }, 'antippen zum Aufklappen')),
    h('p', { class: 'small muted' }, 'Filme, die noch keiner von uns kennt – die aber cool sein könnten. „Merken“ setzt sie auf die Merkliste.'),
    unknownList.length ? h('div', { class: 'list' }, unknownList.map((f) => unknownRow(f, ctx))) : null,
    h('button', { class: 'btn block', onclick: () => openEditor(null, ctx, { unknown: true }) }, icon('plus', 18), ' Film zu The Unknown hinzufügen')));

  const unrated = seen.filter((f) => needsMyRating(ratings.get(filmRatingKey(f))));
  if (unrated.length) {
    el.append(h('button', { class: 'banner rate-banner', onclick: () => openFilm(unrated[0], ctx) },
      h('span', { class: 'rate-todo-star' }, '⭐'),
      h('div', { style: { flex: 1, textAlign: 'left' } },
        h('strong', null, unrated.length === 1 ? `Wie fandest du „${unrated[0].title}“?` : `${unrated.length} gesehene Filme warten auf deine Wertung`),
        h('div', { class: 'small muted' }, unrated.length === 1 ? 'Kurz Punkte vergeben – dann zählt er in der Bestenliste.' : `Los geht’s mit „${unrated[0].title}“ – dann stimmt die Bestenliste.`)),
      icon('chevR', 18)));
  }

  if (seen.length) {
    el.append(h('details', { class: 'card collapse', open: seenOpen, ontoggle: (e) => { seenOpen = e.currentTarget.open; } },
      h('summary', null, icon('check', 20), h('strong', null, `Schon gesehen (${seen.length})`),
        unrated.length ? h('span', { class: 'rate-count' }, `${unrated.length} ⭐ offen`) : h('span', { class: 'collapse-hint small muted' }, 'antippen zum Aufklappen')),
      h('div', { class: 'list' }, seen.map((f) => watchedRow(f, ctx, ratings.get(filmRatingKey(f)))))));
  }

  // Aus der Bestenliste: #/filme?film=<id> öffnet den Film direkt (zum Bewerten)
  if (ctx.query.film) {
    const f = films.find((x) => x.id === ctx.query.film);
    delete ctx.query.film;
    history.replaceState(null, '', '#/filme');
    if (f) setTimeout(() => openFilm(f, ctx), 0);
  }

  // Hintergrund: offline hinzugefügte Filme mit Wikipedia abgleichen, gemeinsame Liste abgleichen
  const refreshIfHere = () => { if (parseHash().path === ctx.path && !ctx.query.v) ctx.refresh(); };
  enrichPending(films, refreshIfHere);
}

// ---------- Heute & Kalender ----------
async function todayCard(date, data, ctx) {
  if (date !== today()) return null;
  const t = await getShared('filme:heute');
  if (!t || t.date !== date) return null;
  const it = data.itemsOf('film').find((f) => f.id === t.filmId && !f.watched && !f.deleted);
  return it ? tonightCard(view(it), ctx) : null;
}

/** Zeile für Erinnerungen: Film für heute Abend. */
async function reminderNote(slot, date) {
  const t = await getShared('filme:heute');
  if (!t || t.date !== date) return null;
  const f = await getFilm(t.filmId);
  if (!f || f.deleted || f.watched) return null;
  return `🎬 Heute Abend: ${f.title}`;
}

/** Kachel fürs „Heute“-Board der Startseite: Film für heute Abend oder Weg zur Merkliste. */
async function homeToday() {
  const films = await loadFilms();
  const pick = await tonightPick(films);
  if (pick) return { order: 10, kicker: '🍿 Heute Abend', title: pick.title, sub: [pick.year, minutes(pick)].filter(Boolean).join(' · ') || 'Film für heute', href: '#/filme', pic: poster(pick, 'md') };
  const open = films.filter((f) => !f.watched && f.list !== 'unknown').length;
  return { order: 10, kicker: '🍿 Filmabend', title: 'Noch kein Film', sub: open ? `${open} auf der Merkliste – aussuchen` : 'Merkliste füllen', href: '#/filme', emoji: '🎬' };
}

function summarizeDay(date, data) {
  return data.itemsOf('film').filter((f) => !f.deleted && f.watched && f.watchedAt === date).map((f) => `🎬 „${f.title}“ gesehen`);
}

registerModule({
  id: 'filme',
  area: 'freizeit',
  title: 'Filme',
  description: 'Merkliste & Entscheidungshilfe für den Filmabend',
  order: 70,
  nav: { tab: 2, label: 'Filme', icon: 'film' },
  routes: [{ path: '/filme', render }],
  todayCard, summarizeDay, reminderNote, homeToday,
});

