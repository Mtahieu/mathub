// Konflikte lösen: Zwei Handys haben denselben Datensatz geändert, ohne voneinander zu wissen.
//
// Zusammengeführt wird Feld für Feld: Wer „gesehen“ antippt und wer gleichzeitig die Notiz ändert, behält beides.
// Dafür merkt sich jeder Datensatz, wann welches Feld zuletzt geändert wurde (items.put → stamp):
//   ft {feld: Zeit, '*': Zeit aller übrigen Felder, '=': updatedAt beim Stempeln}
//      Fehlt ft oder passt '=' nicht (geschrieben von einer App vor 0.36), gelten alle Felder als zuletzt geändert.
//   tb {note: {by, base}} – auf welcher Fassung des anderen ein Text aufbaut (siehe joinText)
// Regeln:
//   • verschiedene Felder → beide Änderungen bleiben    • dasselbe Feld → die spätere gewinnt
//   • Notiz von beiden gleichzeitig geändert → beide Texte untereinander
//   • gelöscht gegen geändert → die spätere Handlung gewinnt, der Datensatz als Ganzes
// Das Ergebnis hängt nicht von der Reihenfolge ab – alle Handys kommen auf dasselbe. Ohne DOM, ohne Datenbank.

const META = new Set(['id', 'kind', 'updatedAt', 'updatedBy', 'ft', 'tb']);
const TEXT = ['note'];
/** Felder, die nur gemeinsam Sinn ergeben: Ändert sich eins aus „when“, zählen alle aus „all“ als geändert. */
const LINKED = [
  { when: ['watched', 'watchedAt'], all: ['watched', 'watchedAt'] },
  { when: ['done', 'doneAt'], all: ['done', 'doneAt'] },
  { when: ['title', 'wiki', 'wikidata'], all: ['title', 'wiki', 'wikidata', 'deTitle', 'origTitle', 'year', 'runtime', 'director', 'cast', 'country', 'genres', 'desc', 'descLang', 'wikiCheckedAt', 'wikiMiss', 'wikiNeedsChoice'] },
];

/** JSON mit sortierten Schlüsseln (ohne undefined) – gleicher Inhalt ergibt immer denselben Text. */
export function canon(v) {
  if (Array.isArray(v)) return '[' + v.map((x) => canon(x === undefined ? null : x)).join(',') + ']';
  if (v && typeof v === 'object') return '{' + Object.keys(v).filter((k) => v[k] !== undefined).sort().map((k) => JSON.stringify(k) + ':' + canon(v[k])).join(',') + '}';
  return JSON.stringify(v) ?? 'null';
}
const val = (v) => (v === undefined ? '' : canon(v));
/** Bei gleicher Zeit entscheidet der Inhalt – auf jedem Handy gleich. */
const bigger = (a, b) => (a.length !== b.length ? a.length > b.length : a > b);

const ts = (r) => Number(r?.updatedAt) || 0;
const stamped = (r) => r.ft?.['='] === r.updatedAt;
const timeOf = (r, f) => (stamped(r) ? r.ft[f] ?? r.ft['*'] : ts(r));
const fieldsOf = (...recs) => [...new Set(recs.flatMap((r) => [...Object.keys(r), ...(stamped(r) ? Object.keys(r.ft) : [])]))].filter((f) => !META.has(f) && f !== '*' && f !== '=');

/** ft nur mit Feldern, deren Zeit von '*' abweicht. */
function writeTimes(out, times, rest) {
  const ft = { '*': rest };
  for (const [f, t] of times) if (t !== rest) ft[f] = t;
  ft['='] = out.updatedAt;
  out.ft = ft;
}

/** Eigene Änderung: old → rec. Hält fest, welche Felder neu sind (rec.updatedAt ist schon gesetzt). */
export function stamp(old, rec) {
  const out = { ...rec };
  delete out.ft; delete out.tb;
  if (!old || old.deleted || out.deleted) return out;   // neu, gelöscht oder wieder angelegt → alles gilt ab jetzt
  const fields = fieldsOf(old, out);
  const changed = new Set(fields.filter((f) => val(old[f]) !== val(out[f])));
  for (const l of LINKED) if (l.when.some((f) => changed.has(f))) l.all.forEach((f) => { if (fields.includes(f)) changed.add(f); });
  writeTimes(out, fields.map((f) => [f, changed.has(f) ? out.updatedAt : timeOf(old, f)]), timeOf(old, '*'));
  const by = out.updatedBy || '';
  for (const f of TEXT) {
    const prev = old.tb?.[f];
    // Mehrere eigene Fassungen hintereinander bauen auf derselben fremden Fassung auf
    const cur = changed.has(f) && val(old[f]) !== val(out[f]) ? { by, base: prev && prev.by === by ? prev.base : timeOf(old, f) } : prev;
    if (cur) out.tb = { ...out.tb, [f]: cur };
  }
  return out;
}

/** Text von beiden gleichzeitig geändert? Dann neuere Fassung, darunter die Zeilen der anderen, die fehlen. Sonst null. */
function joinText(f, early, late) {
  const t = late.tb?.[f];
  if (!t || !early[f] || !(t.base < timeOf(early, f)) || t.by === (early.tb?.[f]?.by ?? early.updatedBy ?? '')) return null;
  const lines = String(late[f] || '').split('\n'); const have = new Set(lines.map((l) => l.trim()));
  const extra = String(early[f]).split('\n').filter((l) => l.trim() && !have.has(l.trim()));
  return extra.length ? [...lines.filter((l, i) => l.trim() || i < lines.length - 1), ...extra].join('\n').trim() : null;
}

const sameFields = (a, b) => fieldsOf(a, b).every((f) => val(a[f]) === val(b[f]));

/** Zwei Fassungen desselben Datensatzes zusammenführen. Bringt b nichts Neues, kommt a unverändert zurück. */
export function mergeRecords(a, b) {
  if (!a || !b) return a || b;
  const ca = canon(a); const cb = canon(b);
  if (ca === cb) return a;
  const aLate = ts(a) !== ts(b) ? ts(a) > ts(b) : bigger(ca, cb);
  const late = aLate ? a : b;
  if (a.deleted || b.deleted) return late;
  const out = { id: a.id, kind: a.kind, updatedAt: Math.max(ts(a), ts(b)) };
  if (late.updatedBy !== undefined) out.updatedBy = late.updatedBy;
  const times = []; let tb = null;
  for (const f of fieldsOf(a, b)) {
    const ta = timeOf(a, f); const tB = timeOf(b, f);
    const same = val(a[f]) === val(b[f]);
    const w = ta !== tB ? (ta > tB ? a : b) : bigger(val(a[f]), val(b[f])) ? a : b;
    let v = w[f]; let t = Math.max(ta, tB); let base = w.tb?.[f];
    const joined = !same && TEXT.includes(f) ? joinText(f, w === a ? b : a, w) : null;
    if (joined) { v = joined; base = { by: '', base: t }; t += 1; }
    if (v !== undefined) out[f] = v;
    if (TEXT.includes(f) && base) tb = { ...tb, [f]: base };
    times.push([f, t]);
  }
  if (tb) out.tb = tb;
  // Mischung aus beiden: minimal neuer als beide, damit auch Apps vor 0.36 sie übernehmen
  if (!sameFields(out, a) && !sameFields(out, b)) out.updatedAt += 1;
  const rest = Math.max(timeOf(a, '*'), timeOf(b, '*'));
  if (times.every(([, t]) => t === out.updatedAt) && rest === out.updatedAt) { /* alles gleich alt → kein ft nötig */ } else writeTimes(out, times, rest);
  return canon(out) === ca ? a : canon(out) === cb ? b : out;
}

/** Nur die Felder von next, die sich gegenüber base unterscheiden (Formular lange offen, Datensatz inzwischen neuer). */
export function changedOnly(base, next) {
  return Object.fromEntries(Object.entries(next).filter(([f, v]) => (val(v) || 'null') !== (val(base?.[f]) || 'null') && !(v === '' && base?.[f] == null)));
}
