# Mathub

Persönlicher Hub als installierbare Web-App (PWA) mit zwei Bereichen: **Filme** (gemeinsame Merkliste & Entscheidungshilfe für den Filmabend) und **Kochen** (Rezepte, gemeinsame Einkaufsliste). Design frei wählbar.

**Datenschutz:** Mathub hat keinen Server und kein Konto. Alle Einträge liegen ausschließlich im Speicher deines Browsers auf deinem Handy (IndexedDB). Dieses Repository enthält nur den Programmcode, niemals deine Daten.

## Auf dem Handy installieren (Android)

1. In Chrome öffnen: **https://mtahieu.github.io/mathub/**
2. Menü (⋮) → **„App installieren“** bzw. **„Zum Startbildschirm hinzufügen“**.
3. Mathub erscheint als App-Symbol und funktioniert danach auch **offline**.

> Wichtig: Immer über das installierte App-Symbol öffnen. Daten in einem anderen Browser oder Inkognito-Tab sind getrennt.

## Updates

Neue Versionen werden automatisch erkannt. Beim Öffnen erscheint oben **„Neue Version verfügbar“** → *Aktualisieren*. Deine Daten bleiben erhalten.

## Daten sichern

Alle Daten liegen nur auf dem Handy. Filme, gegessene und bewertete Rezepte sowie die Einkaufsliste gleichen gekoppelte Handys automatisch ab (QR-Code, verschlüsselt über öffentliche ntfy-Server); ohne Kopplung geht es per WhatsApp-Link. Einstellungen gehen verloren, wenn die Browserdaten gelöscht werden.

## Funktionen (Version 0.23)

| Bereich | Was du machen kannst |
|---|---|
| **Home** | Begrüßung, bei jedem Start ein neues englisches Filmzitat oder ein alberner Spruch, darunter die **Pinnwand** für kurze Nachrichten aneinander (geteilt) und „Heute in Karlsruhe“ (Veranstaltungen von keepkarlsruheboring.org, heute & morgen, offline mit letztem Stand); Zahnrad → Einstellungen |
| **Filme** | „🍿 Vorschau“: alle Kinostarts eines Monats in Deutschland (Wikidata) mit Poster, direkt „Merken“ oder in „The Unknown“, dazu Links zu Filmpalast am ZKM, Schauburg und Universum City; Eingeklappte Liste „🔮 The Unknown“ für Filme, die noch keiner kennt, die aber cool sein könnten („Merken“ setzt sie auf die Merkliste); neue Filme automatisch mit Wikipedia-Infos; Merkliste mit Titelbildern (von Wikipedia, offline gespeichert), Kategorien & Filter, ausführlichen Infos, „gesehen“-Haken, Bewertung und eigenen Filmen; mehrere auswählen → „Hilf mir zu entscheiden!“ fragt Stimmung, Zeit und Energie ab und lost den Film für heute Abend aus |
| **Mehr** | Bestenliste für Filme und Rezepte (Siegertreppchen, Ø aller oder je Person) und Auswertungen: Ø je Person, wer großzügiger bewertet, am uneinigsten, Lieblings-Genre/-Küche, am häufigsten gegessen; Wege zu Kino-Vorschau, Karlsruhe, Verbinden, Einstellungen |
| **Kochen** | Appetitliche Rezeptübersicht: „Lust auf …?“-Rezept des Tages, Themen-Karussells (Schnell, Wohlfühlessen, Proteinbomben, Heißluftfritteuse, Frühstück, Snacks), großes Bildraster mit Kurztexten; gezeichnete Bilder mit Licht & Dampf; „Gegessen“ per ✓ (schon gegessene eingeklappt), danach bewerten; Personenzahl wählbar; Kochmodus (Schritt für Schritt, Bildschirm bleibt an, Timer); gemeinsame Einkaufsliste mit eigenen Einträgen |
| **Bewertungen** | Filme und Rezepte mit 1–10 Punkten – jede Person bewertet unter ihrem eigenen Namen; alle Bewertungen mit Namen und Durchschnitt sichtbar, werden mit geteilt |
| **Verbinden** | Handys einmal per QR-Code koppeln – danach werden Filme, Bewertungen, gegessene Rezepte und „Heute Abend“ automatisch und Ende-zu-Ende-verschlüsselt abgeglichen (über öffentliche ntfy-Server in Deutschland, ohne Konto), auch wenn nie beide gleichzeitig in der App sind. Sync-Knopf auf der Startseite: holt den kompletten Stand, grüner Punkt = beide gleich |
| **Teilen** | Nach jeder Änderung Banner „Jetzt teilen“ → WhatsApp öffnet sich (auf Wunsch direkt im Chat) mit Link; die andere Person tippt ihn an und Mathub übernimmt Filme, Gesehen, Bewertungen, „Heute Abend“ und gegessene Rezepte – ohne Konto |
| **Design** | 9 Farbschemata (Mint, Kino, Popcorn, Ozean, Lavendel, Neon, Retro, Wald, Tomate) oder eigene Akzentfarbe, Hell/Dunkel/System, Form (rund, extra weich, kantig), Schrift (modern, klassisch, Schreibmaschine, verspielt) |
| **Erinnerungen** | Push um 7:30 und 20:30 Uhr: Film für heute Abend, sonst ein Spruch |
| **Einstellungen** | Design, Name, Erinnerungen |

## Entwicklung

Kein Build-Schritt, keine Abhängigkeiten – reines HTML/CSS/JavaScript (ES-Module).

```bash
python3 -m http.server 8000      # lokal starten → http://localhost:8000
node tools/check.mjs             # Syntax, Versionen, Offline-Cache prüfen
node tools/bump-version.mjs 0.2.0 "Was ist neu"
```

Aufbau und Erweiterung: [docs/ARCHITEKTUR.md](docs/ARCHITEKTUR.md) · Änderungen: [CHANGELOG.md](CHANGELOG.md)
