# Architektur

Mathub ist bewusst **modular** gebaut: Jede Funktion ist ein Modul, das sich in einer Registry anmeldet. Der Kern (Navigation, Design, Backup, Erinnerungen) fragt die Module ab, statt sie zu kennen. Aktuell gibt es vier Tabs: Home, Filme, Kochen, Mehr. Neue Bereiche kommen als neue Module dazu, ohne bestehenden Code umzubauen.

```
index.html, manifest.webmanifest, sw.js   PWA-Hülle + Offline-Cache
css/app.css                                Design (CSS-Variablen; Farben/Form/Schrift setzt core/theme.js)
js/app.js                                  Start: DB → Migrationen → Einstellungen → Router
js/version.js                              App-Version (synchron mit sw.js)
js/core/
  db.js         IndexedDB: entries / items / kv, Migrationen, Export/Import
  merge.js      Konflikte: Änderungszeit je Feld, zwei Fassungen zusammenführen (siehe „Verbinden“)
  registry.js   Bereiche + Module, loadDays(), goalsForDay(), summarizeDay()
  router.js     Hash-Router (#/pfad?d=YYYY-MM-DD)
  ui.js         h()-Helfer, Icons, Sheets, Toasts, Formularfelder, Ring, Balken
  settings.js   Einstellungen mit Defaults
  theme.js      Farbschemata (Vorschläge), eigene Akzentfarbe, Form, Schrift → CSS-Variablen
  dates.js      Datums-Helfer (lokale Tages-Schlüssel)
  update.js     Service-Worker-Registrierung + Update-Banner; fertig geladene Updates gelten ab dem nächsten Start
  push.js       Push einrichten (VAPID-Schlüssel lokal erzeugen, Abo, Code für GitHub-Secret)
  reminders.js  Text der Erinnerungen aus reminderNote() der Module, sonst ein Spruch (läuft im Service Worker)
js/modules/
  index.js      ← hier werden Bereiche und Module eingebunden
  hub/          home (Begrüßung, „Heute“-Board aus homeToday() der Module, Zitat), unternehmungen (Liste Ausflüge/Ideen, items kind `unternehmung`),
                rueckblick (Jahresrückblick, liest nur), mehr (Reiter „Mehr“: Bestenliste & Auswertungen aus den Bewertungen – Filter dafür in `FILTERS` –, Links), home (Startseite mit Begrüßung & Spruch), home-quotes, benachrichtigung (Neues vom gekoppelten Handy melden: im Hintergrund über den Abgleich, bei geschlossener App per Periodic Background Sync im Service Worker → `verbindung.peekNew`), pinnwand (oben auf der Startseite, Zettel in Handschrift `fonts/caveat.woff2`; eine geteilte Nachricht pro Person, items kind `notiz`, id `notiz:u:<name>`), zettel-store + zettelglas (alle früheren Zettel, Seite `#/zettelglas`, ab und zu einer auf der Startseite), settings (inkl. Design)
  fitness/      Bereich „Kochen“ (Ordnername historisch): kochen (Rezeptliste wie Filme, Einkaufsliste), kochmodus,
                food-data (Zutaten & Rezepte; angezeigt nur vegane), rezept-bild (gezeichnete Rezeptbilder aus den Zutaten),
                rezept-log (gegessen), ratings (Bewertungen), rezept-wahl + matchen (Rezept-Matching, items kind `rezeptwahl`) – gegessen, Bewertungen & Einkaufsliste werden geteilt
  freizeit/     karlsruhe (Veranstaltungen von keepkarlsruheboring.org), filme (Seite), filme-data (Startliste & Infos), filme-store (Datenzugriff), verbindung (automatischer Abgleich), stand (Prüfsumme),
                sync-knopf, teilen (Paket bauen & übernehmen, WhatsApp-Link), filme-wiki (Wikipedia/Wikidata-Abgleich), filme-poster (Titelbilder)
tools/          check.mjs, bump-version.mjs, send-push.mjs (für den Workflow)
.github/workflows/reminders.yml   Zeitplan der Push-Erinnerungen
```

## Datenmodell

| Store | Inhalt | Beispiel |
|---|---|---|
| `entries` | alles, was zu einem **Tag** gehört: `{id, type, date, data, createdAt, updatedAt}` | `type:'body'`, `type:'exercise'`, `type:'sleep'` |
| `items` | **Stammdaten**: `{id, kind, …}` | `kind:'exercise'`, `kind:'food-fav'` |
| `kv` | Schlüssel/Wert | `settings`, `installedAt`, `dataVersion` |

Indizes auf `entries`: `type`, `date`, `[type, date]`. Ein neues Feature braucht in der Regel **nur einen neuen `type`/`kind`** – keine Schema-Änderung.

Aktuelle Typen:

| type / kind | data |
|---|---|
| `body` (1/Tag) — **nicht mehr genutzt** seit 0.13.0 | `{weight, bodyFat, measures:{chest,…}, note}` |
| `exercise` | `{exerciseId, sets:[…], done, pain, note}` – **nicht mehr genutzt** seit 0.8.0 (Training entfernt, Altdaten bleiben erhalten) |
| `food` (1/Tag) | `{items:[{id, name, kcal, protein, t}]}` |
| `water` (1/Tag) | `{ml}` – **nicht mehr genutzt** seit 0.3.0 (Altdaten bleiben erhalten) |
| `sleep` (1/Tag) — **nicht mehr genutzt** seit 0.13.0 | `{hours, quality}` – Nacht *vor* dem Datum |
| `job` (1/Tag) — **nicht mehr genutzt** seit 0.13.0 | `{leistung, zufriedenheit, gebraucht, highlight, lowlight}` – Werte 1–10 oder `null` |
| item `exercise` | **nicht mehr genutzt** seit 0.8.0 |
| `mealplan` (1/Woche) — **nicht mehr genutzt** seit 0.17.0 (Wochenplan entfernt) | `{days:{0–6:{fruehstueck, mittag, abend, snack[]}}, checked, extras, shopDays?}` – Slot `{r: rezeptId|'kantine'|'auswaerts', rest?, locked?}` |
| `food` (1/Tag) | **nicht mehr genutzt** seit 0.5.0 |
| item `food-fav` | **nicht mehr genutzt** seit 0.5.0 |
| `supplements` (1/Tag) — **nicht mehr genutzt** seit 0.13.0 | `{taken:{itemId: Zeitstempel}}` |
| item `supplement` — **nicht mehr genutzt** seit 0.13.0 | `{catalogId?, name, dose, slot, days[0–6], mode:'plan'|'bedarf'}` |
| item `rating` | `{id:'rating:<key>@<person>', key, user, name, score 1–10, date, updatedBy, deleted?}` – eine Bewertung pro Person; key = `rezept:<id>` oder `film:<filmId>`; Person = normalisierter Profilname; wird geteilt |
| item `zettel` | `{id:'zettel:<person>:<createdAt>', text, author, updatedBy, deleted?}` – Zettelglas: jeder je angepinnte Satz; feste id, beide Handys legen denselben Datensatz an (`zettel-store.js`); wird geteilt, beim kompletten Stand nur ab der letzten Anwesenheit des anderen Handys minus 30 Tage |
| item `rezeptwahl` | `{id:'rezeptwahl:<rezeptId>@<person>', recipeId, user, name, vote: 1\|-1, updatedBy, deleted?}` – Rezept-Matching; Match = ≥2 Personen wollen, niemand lehnt ab; wird geteilt |
| item `unternehmung` | `{id:'unternehmung:<zufall>' oder 'unternehmung:idee-<schlüssel>', title, emoji, cat, note?, done, doneAt?, updatedBy, deleted?}` – Bewertungen mit key `unternehmung:<id>`; wird geteilt |
| item `gegessen` | `{id:'gegessen:<datum>:<rezeptId>', recipeId, date, slot?, updatedBy, deleted?}` – wird geteilt |
| kv `kochen:fotos2` / `kochen:fotoAus` | gemerkte Foto-Treffer je Rezept / ausgeblendete Fotos (nur Gerät) |
| item `film` | `{catalogId?, title, year?, runtime?, genres:[], moods:[], intensity 1–3, emoji?, note?, watched, watchedAt?, stars?, wiki?, wikidata?, deTitle?, origTitle?, director?, cast?, country?, desc?, wikiCheckedAt?, wikiNeedsChoice?, deleted?}` |
| kv `filme:poster` | gemerkte Wikipedia-Treffer `{<schlüssel>: {url, page, pageTitle, at}}` – Bilddateien im SW-Cache `posters-v1` |
| kv `filme:heute` | `{value:{date, filmId}, updatedAt, updatedBy}` – Entscheidung für den Abend (geteilt); kv `filme:seeded` = Startliste angelegt |
| kv `filme:sync` | gemeinsame Liste: `{clientId, fileId, fileName, account, me, version, lastSync, lastError, pending}`; `tmp:filme:token` nicht im Backup |
| kv `gcal`, `gcal:events` | **nicht mehr genutzt** seit 0.10.0 (Google Kalender entfernt; Altdaten bleiben liegen) |
| kv `tmp:…` | kurzlebig, **nicht im Backup** (z. B. Anmelde-Token) |
| kv `push` | Push-Abo + lokal erzeugter VAPID-Schlüssel (verlässt das Gerät nur als GitHub-Secret) |

### Schema & Migrationen
- Neuer Store/Index → `DB_VERSION` in `db.js` erhöhen und Block in `upgradeSchema()` ergänzen.
- Daten umbauen → `DATA_VERSION` erhöhen und Eintrag in `MIGRATIONS` (`{to, run}`). Läuft beim Start und nach Backup-Import automatisch.
- Niemals Felder stillschweigend umdeuten – immer per Migration.

## Ein Modul

```js
import { registerModule } from '../../core/registry.js';

registerModule({
  id: 'beispiel',              // eindeutig
  area: 'fitness',             // Bereich (siehe modules/index.js)
  title: 'Beispiel',
  description: 'Kurzbeschreibung für „Mehr“',
  order: 40,                   // Reihenfolge auf der Startseite
  nav: { tab: 3, label: 'Beispiel', icon: 'chart' }   // Tab unten (max. 5) – oder:
  // nav: { more: 3, icon: 'chart' }                   // Eintrag unter „Mehr“
  routes: [{ path: '/beispiel', render: async (el, ctx) => { … } }],

  // alles optional:
  todayCard(date, data, ctx) { return card(…) },       // Schnell-Eingabe auf „Heute“
  goals(date, data) { return [{ id, label, detail, done, progress, route }] },  // zählt für Serien
  summarizeDay(date, data) { return ['Kurzer Text'] }, // Kalender-Tagesdetails
  reminderNote(slot, date) { return 'Zeile' },         // Zusatzzeile in Push-Erinnerungen (async ok)
  charts: [{ id, title, render(el, { from, to, data }) {} }],  // Diagramme (derzeit ohne eigene Seite)
  loadData(from, to) { return … },                     // Zusatzdaten außerhalb von entries → data.ext[id] (async ok)
  launch() {},                                          // beim Start vor dem Router (z. B. geteilter WhatsApp-Link)
  homeCard() { return card(…) },                        // Karte auf der Startseite (async ok, lädt im Hintergrund)
  homeFirst() { return element },                        // ganz oben, noch vor dem „Heute“-Board (Pinnwand, Zettelglas-Erinnerung)
  homeTop() { return card(…) },                         // Karte direkt unter der Begrüßung (z. B. „Eure Nummer 1“ in mehr.js)
  homeToday() { return {order, kicker, title, sub, href, pic?, emoji?} },  // Kachel im „Heute“-Board der Startseite (Film, Essen, Unternehmung)
});
```

`ctx` in `render`: `{ path, query, date, navigate(path, query, {replace}), refresh() }`.
`data` (aus `loadDays`): `{ get(date, type), first(date, type), byDay, itemsOf(kind), ext, settings }`.

### Neues Modul hinzufügen – Checkliste
1. Datei unter `js/modules/<bereich>/` anlegen.
2. In `js/modules/index.js` importieren (ggf. `registerArea` für neuen Bereich).
3. Datei in `PRECACHE` in `sw.js` eintragen.
4. `node tools/check.mjs`
5. `node tools/bump-version.mjs X.Y.Z "Beschreibung"` → committen → pushen.

## Push-Erinnerungen

```
GitHub Actions (cron, UTC) ──leeres Signal (VAPID)──▶ Push-Dienst ──▶ Service Worker auf dem Handy
                                                                      └─ reminders.js liest IndexedDB → Text
```
- Zeiten: `REMINDER_TIMES` und cron-Zeilen in `.github/workflows/reminders.yml` (je Zeit eine Winter- und eine Sommerzeit-Zeile).
- Secret `PUSH_CONFIG` = Code aus der App (Einstellungen → Erinnerungen). Mehrere Geräte: JSON-Array.
- Abo abgelaufen → Workflow schlägt fehl (GitHub schickt eine Mail) → in der App neu einrichten.
- GitHub pausiert Zeitpläne in Repos ohne Commits nach 60 Tagen – dann im Actions-Tab wieder aktivieren.

## Kino-Vorschau

`freizeit/kino.js` (Seite `#/kino`, Knopf „🍿 Vorschau“ auf der Filme-Seite): Kinostarts in Deutschland eines Monats per SPARQL von `query.wikidata.org` (P577 mit Qualifikator P291 = Deutschland, frühester Start je Film), 1 Tag gemerkt in kv `kino:starts`. „Merken“/„🔮“ legt den Film mit `infoFor()` (alle Wikipedia-Infos) auf Merkliste bzw. The Unknown. Spielzeiten haben keine offene Schnittstelle → Links zu den Kinoseiten (`KINOS`): Filmpalast am ZKM (filmpalast.net/demnaechst), Schauburg (schauburg.de/vorschau), Universum City (Kinopolis).

## The Unknown

Filme mit `list: 'unknown'` stehen nicht auf der Merkliste (und nicht in „Hilf mir zu entscheiden!“), sondern eingeklappt unter „🔮 The Unknown“ – Filme, die noch keiner kennt. „Merken“ setzt `list` auf `null`. Das Feld wird wie alle Film-Felder geteilt.

## Verbinden (automatischer Abgleich)

`freizeit/verbindung.js` (Seite `#/verbinden`, Teilen-Knopf auf Filme/Kochen): Handy A erzeugt ein Geheimnis (32 Zufallsbytes) und zeigt `#/koppeln?k=<geheimnis>` als QR-Code (`qr.js`, eigener Erzeuger, geprüft gegen die Python-Bibliothek `qrcode`). Daraus abgeleitet: Kanal `mathub_<sha256('topic:'+k)[:32]>` und AES-GCM-Schlüssel `sha256('key:'+k)`.
- Nachricht: `{v, device, name, app, nr, type: neu|voll|hallo|ablage, stand, at, payload}` → JSON → deflate-raw → AES-GCM (zufälliger IV) → Base64url; über 3600 Zeichen in Teile `m1|<id>|<i>|<n>|<teil>` zerlegt (ntfy-Limit 4 KB). Alles läuft nacheinander durch `queue()`; ein Durchgang ist `cycle()`.
- **Sofort:** 2,5 s nach einer Änderung (höchstens alle 10 s) gehen die Datensätze raus, deren Prüfsumme der Kanal noch nicht kennt (kv `verbindung:gesendet`; Empfangenes zählt als bekannt). Keine Zeitstempel-Grenze – deshalb geht nichts verloren, wenn beim Senden weitergetippt wird oder die Uhr springt. Empfangen: beim Öffnen und alle 15 s `GET https://<server>/<kanal>/json?poll=1&since=<letzte id>`. `lastIds` (je Server) rückt nie über eine unvollständige mehrteilige Nachricht hinaus, gelesene stehen in kv `verbindung:gelesen`.
- **Ablage:** ntfy hält Nachrichten nur ca. 12 h. Beim Verlassen der App (und alle paar Minuten, wenn sich etwas geändert hat) legt jedes Handy seinen kompletten Stand als geplante Nachricht ab (`?delay=3d&sequence-id=<gerät>-<platz>-<teil>`; dieselbe id ersetzt die alte, zwei Plätze im Wechsel). Beim Öffnen, bei Rückkehr und alle 5 min wird mit `&sched=1` auch die Ablage gelesen – sie gilt gut 3 Tage. So kommt alles an, ohne dass beide gleichzeitig da sind.
- **Prüfsumme (`stand.js`):** Jede Nachricht trägt die Prüfsumme aller gemeinsamen Datensätze. Verschieden, obwohl beide da sind und nichts mehr zu senden haben → `hallo` mit komplettem Stand, das andere Handy antwortet mit seinem (`repair()`, höchstens 3 Versuche je Zustand). Nach einem App-Update tauscht jedes Handy einmal alles aus, weil neue Versionen neue Datenarten kennen.
- **Sync-Knopf (`sync-knopf.js`, Startseite oben rechts; auch auf `#/verbinden`):** `fetchPeers()` holt Ablage und Neues, fragt bei Unterschieden nach und meldet das Ergebnis. Punkt: grün = Prüfsumme gleich, orange = noch nicht gleich oder andere App-Version (`syncStatus()`).
- **Server (`HOSTS`):** öffentliche ntfy-Server der Gemeinschaft (adminforge.de, envs.net, mzte.de; Liste: docs.ntfy.sh/integrations). **Nicht ntfy.sh** – das nimmt seit 16.12.2026 keine Nachrichten von Webseiten mehr an (403 ohne CORS, im Browser nur „Failed to fetch“; blog.ntfy.sh/2026/12/16/abuse-cross-site-publishing). Jede Nachricht geht an zwei Server, der dritte springt ein; gelesen wird überall, Doppeltes fällt über die Nachrichten-id weg, Teile dürfen von verschiedenen Servern kommen. Wer nicht antwortet, wird 5 min übersprungen. Neuer Server: Host in `HOSTS` eintragen – mindestens einer muss zwischen alter und neuer App-Version gleich bleiben.
- **Prüfen:** Die Seite zeigt eine Kennung (4 Zeichen des Kanals) – nur bei gleicher Kennung sind zwei Handys miteinander gekoppelt. „Verbindung prüfen“ (`diagnose()`) testet jeden Server mit einer Testnachricht und den eigenen Kanal. Die Zustandskarte aktualisiert sich selbst (`verbindung:changed`).
- Dienst überlastet (429 o. Ä.) → Pausen verdoppeln (30 s bis 15 min). Offene Anfragen (`hallo`, `owes`) bleiben gespeichert, bis das Senden geklappt hat.
- Handys mit App vor 0.36 (ohne `stand`) funktionieren weiter wie früher; Mathub zeigt dann, dass dort ein Update fehlt.

**Konflikte (`core/merge.js`):** `items.put` merkt sich je Feld die Änderungszeit (`ft`), `importPayload` führt Feld für Feld zusammen (`mergeRecords`):
- verschiedene Felder → beides bleibt; dasselbe Feld → die spätere Änderung gewinnt (zusammengehörige Felder wie `watched`/`watchedAt` nur gemeinsam, siehe `LINKED`)
- Notiz von beiden gleichzeitig geändert → beide Texte untereinander (`tb` merkt sich, worauf eine Fassung aufbaut)
- gelöscht gegen geändert → die spätere Handlung gewinnt, der Datensatz als Ganzes
- derselbe Film, dieselbe offene Unternehmung oder derselbe offene Einkaufseintrag von beiden → ein Eintrag; Bewertungen ziehen mit um (`mergedInto`)
- `items.put` macht jede eigene Änderung mindestens 1 ms neuer als die ersetzte Fassung – auch wenn die Uhr des anderen Handys vorgeht.
- Bearbeiten-Fenster speichern nur wirklich geänderte Felder (`changedOnly`) auf die neueste Fassung.

- Gekoppelt und Partner bekannt → kein „Jetzt teilen“-Banner mehr; WhatsApp bleibt als Notlösung (`#/teilen`).
- kv `verbindung`: siehe Kopf von `verbindung.js` (`secret, deviceId, partners, geraete, lastId, …`).

## Teilen per WhatsApp

```
Handy A: Änderung → Banner „Jetzt teilen“ → whatsapp://send?phone=…&text=<Nachricht mit Link>
Link:    https://mtahieu.github.io/mathub/#/teilen?d=<komprimierte Datensätze>
Handy B: Link in WhatsApp antippen → Mathub öffnet sich → übernimmt automatisch → #/filme
```
- Kein Konto, kein Server. Der Link enthält die Datensätze (JSON, `deflate-raw`, Base64url; Präfix `z`, ohne Kompression `j`).
- Inhalt: Film-Datensätze (inkl. `deleted`), weitere Arten aus `EXTRA_SYNC_KINDS` (Rezept-Bewertungen `rating`, `gegessen`) und Werte aus `SHARED_KV` („Heute Abend“). **Alle Felder werden unverändert übertragen** – neue Attribute brauchen keine Anpassung.
- Standard: nur Datensätze mit `updatedAt` nach dem letzten Teilen (`teilen.lastSharedAt`); „Alles senden“ schickt alles.
- Übernehmen: pro id gewinnt der neuere `updatedAt`; danach werden gleiche Filme mit unterschiedlicher id (gleicher Katalogfilm oder Titel) zusammengeführt. Übernommene Daten lösen kein neues Banner aus (`source: 'import'`).
- Alle Änderungen an diesen Daten laufen über `filme-store.js`, `ratings.js`, `rezept-log.js` (setzen `updatedAt`, `updatedBy` = Profil-Name, Löschen als Markierung).
- Eine Web-App kann nicht selbst in den WhatsApp-Download-Ordner schauen – deshalb Link statt Datei.

## Wikipedia-Abgleich neuer Filme

`filme-wiki.js` findet Filme auch, wenn der Titel nicht 1:1 passt:
1. **Kandidaten** (`findCandidates`): parallel Wikidata-Suche (de + en, inkl. Alternativtitel) sowie Volltextsuche in der deutschen und englischen Wikipedia; bei 0 Treffern der Tippfehler-Vorschlag von Wikipedia. Jahreszahl im Titel („Dune 2021“) wird erkannt.
2. **Nur Filme**: Wikidata „ist ein“ (P31) Film/Animationsfilm/Fernsehfilm …; Serien, Filmreihen, Bücher fliegen raus.
3. **Rangfolge**: exakter Titel (de/en/Alternativtitel, ohne Artikel/Sonderzeichen) > Titelanfang > Suchrang; passende Jahreszahl +, falsche −.
4. **Entscheidung** (`lookupFilm`): genau ein exakter Treffer → still übernehmen; sonst Auswahl „Welcher Film ist gemeint?“ mit Postern, Jahr, Kurzbeschreibung und eigenem Suchfeld; „Ohne Wikipedia“ möglich. Im Hintergrund (offline hinzugefügt) wird ein unsicherer Fall als `wikiNeedsChoice` markiert → Banner „Film zuordnen“.
5. **Infos** (`infoFor`): deutsche Wikipedia-Einleitung (6 Sätze, sonst englisch), deutscher & Originaltitel, Jahr, Laufzeit, Regie, Besetzung, Land, Kategorien; Poster über den englischen Artikel (`wiki`). Nach der Wahl heißt der Film wie im deutschen Wikipedia-Artikel.
„Mit Wikipedia abgleichen / anderen Treffer wählen“ im Bearbeiten-Dialog öffnet immer die Auswahl.

## Design

`prefs.design = {preset, accent, shape, font}` (Einstellungen → Design). `core/theme.js` berechnet daraus für Hell bzw. Dunkel alle Farb-Variablen (Hintergrund leicht in Richtung des Schemas getönt, Akzent im hellen Modus abgedunkelt für Kontrast), `--rs` (Faktor für alle Rundungen) und `--font`. Neues Schema = Eintrag in `PRESETS`.

## Rezeptbilder

`rezept-bild.js` zeichnet jedes Rezept als SVG aus seinen Zutaten (offline, ohne Netz): Gefäß nach Rezepttyp (Schüssel, Teller, Brett, Glas), Grundfarbe aus der Hauptzutat (`LOOK`: Farbe + Form je Zutat), Toppings als Röschen, Stücke, Scheiben, Blätter, Streusel, Soßen-Schwung; Anordnung mit festem Zufall pro Rezept-id. Neue Zutat → Eintrag in `LOOK`.

## Bewertungen

`fitness/ratings.js` (für Filme und Rezepte): 1–10 Punkte, **eine Bewertung pro Person** (Datensatz `rating:<key>@<person>`). Person = der lokal angegebene Name (fehlt er, fragt `ensureName()` beim ersten Bewerten). Jede Person ändert nur ihren eigenen Datensatz – beim Teilen kann niemand die Bewertung eines anderen überschreiben. `ratingsBlock(key)` zeigt die eigene Auswahl 1–10, die Bewertungen der anderen mit Namen und den Durchschnitt; `scoreText()` die Kurzform („8/10“, „Ø 7,5/10 (2)“). Namenswechsel → `renameRatings()` zieht eigene Bewertungen um. Migration 7: alte Sterne (1–5, ein Datensatz je Rezept bzw. `stars` am Film) → Punkte × 2, zugeordnet dem Namen in `updatedBy` (sonst eigener Name).

## Kochen

`kochen.js`: bildbetonte Übersicht – Rezept des Tages (passend zur Tageszeit, bevorzugt noch nicht gegessen), Themen-Karussells (`SHELVES`), Raster „Alle Rezepte“ und eingeklappt „Schon gegessen“ (mind. ein Eintrag in `gegessen`). Kurztexte: `rezept-texte.js` (neues Rezept → Eintrag in `TEASER`). Bewertung erscheint wie bei Filmen erst nach dem Essen. Personenzahl: `prefs.food.servings` (Startwert im Rezept, dort änderbar). Einkaufsliste (geteilt, seit 0.24 / Migration 8): items kind `einkauf` – je Rezept `einkauf:r:<rezeptId>` `{type:'rezept', recipeId, n}`, je abgehakter Zutat `einkauf:c:<zutatId>` `{type:'haken', zid}`, eigene Einträge `einkauf:e:<zufall>` `{type:'eigen', text}` (Haken mit zid `eigen:<zufall>`); Entfernen/Abhaken-zurück = `{deleted:true}`. Einzelne Datensätze, damit gleichzeitiges Abhaken auf zwei Handys sich nicht überschreibt. `kochmodus.js`: Vollbild Schritt für Schritt, Wake Lock, Timer aus Zeitangaben in den Schritten (`findTimes`, „6–8 Min.“ startet mit 6); Timer laufen modulweit weiter. `food-data.js` enthält weiterhin alle Rezepte, exportiert als `RECIPES` nur vegane.

## Backup

Seit 0.14 gibt es keine Backup-Funktion mehr – Filme und Rezept-Daten liegen durch das Teilen auch bei den anderen. `exportAll`/`importAll` in db.js bleiben für Notfälle bestehen, sind aber nicht mehr in der App erreichbar.

## Veranstaltungen Karlsruhe

`karlsruhe.js` lädt Termine von [Keep Karlsruhe Boring](https://keepkarlsruheboring.org) (Gancio): `GET /api/events?start=<unix>&end=<unix>` für heute bzw. morgen, ohne Anmeldung. Startseite (`homeCard`): die noch kommenden Termine von heute (max. 4); Seite `#/karlsruhe`: ganzer Tag, Umschalter Heute/Morgen. Ergebnis 15 Min. gemerkt (kv `ka:events2`), ohne Netz der letzte Stand. Ein Tipp öffnet den Termin auf keepkarlsruheboring.org. Knopf „Mehr in lokal ansehen“: öffnet die App „lokal“ (Tobias Dierich; keine öffentliche Schnittstelle) – Android per `intent://` (Paket `co.lokalapp.app`, fehlt sie → Play Store), iPhone → App Store.

## Filmposter

Poster sind urheberrechtlich geschützt und liegen deshalb **nicht im Repo**. Das Handy fragt die Wikipedia-API (`en.wikipedia.org`, `origin=*`, `pilicense=any`) nach dem Bild des hinterlegten Artikels (`wiki` im Katalog) bzw. sucht bei eigenen Filmen nach „<Titel> film“. Der Service Worker speichert die Bilder von `upload.wikimedia.org` im Cache `posters-v1` (max. 200, bleibt über Updates erhalten). Ohne Netz oder Treffer zeigt die App die Emoji-Kachel – das ist die einzige bewusste Ausnahme von „alles offline“ und rein optional.

## Ideen für Erweiterungen
- **Kalender/Termine:** neues Modul mit `summarizeDay` (Monatsübersicht) und `reminderNote` (Morgen-Erinnerung). Die Hooks `loadData()` und `launch()` sind dafür schon vorhanden.
- **Erinnerungen:** Notification API (nur bei geöffneter/installierter App zuverlässig).
- **Weitere Bereiche:** eigener Ordner `js/modules/<bereich>/`, eigener `registerArea`.

## App-Icon
Quelle ist `icons/icon.svg` (Popcorn-Tüte, davor ein Pärchen von hinten, Händchen haltend – Gruppe `paar`, im Badge weggelassen). Daraus entstehen `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` (Inhalt auf 80 % verkleinert, damit runde/eckige Masken nichts abschneiden) und `badge-96.png` (weiße Silhouette für die Statusleiste). Neu erzeugen: SVG im Browser rendern (z. B. Headless-Chrome), PNGs auf 256 Farben reduzieren. Android übernimmt ein neues Icon bei installierter App nach einiger Zeit von selbst (Chrome prüft das Manifest regelmäßig).
