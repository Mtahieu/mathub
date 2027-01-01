# Changelog

## 0.39.0 – 2027-01-01

- **Bestenliste filtern:** Über dem Treppchen lassen sich Filme nach Genre filtern, Rezepte nach Mahlzeit und Küche (auch beides zusammen). Die Zahl am Filter zeigt, wie viele bewertete Einträge es dort gibt.
- **Eigenes Treppchen je Filter:** Die Plätze zählen innerhalb der Auswahl, also euer bester Horrorfilm oder euer bestes Frühstück. Das geht für „Ø Alle“ und für jede Person einzeln.
- Der Filter bleibt, wenn ihr einen Film oder ein Rezept öffnet und zurückgeht.

## 0.38.1 – 2026-12-29

- Knöpfe unter „Handys verbinden“ reagieren zuverlässig, auch während Mathub nach dem anderen Handy sucht.

## 0.38.0 – 2026-12-29

- **Der Abgleich läuft wieder.** Der bisherige Nachrichtendienst ntfy.sh nimmt seit dem 16. Dezember 2026 wegen Missbrauchs keine Nachrichten von Webseiten mehr an – deshalb kam auf dem anderen Handy nichts mehr an. Mathub nutzt jetzt drei öffentliche Server in Deutschland (adminforge.de, envs.net, mzte.de), weiterhin ohne Konto und Ende-zu-Ende verschlüsselt.
- **Ausfallsicher:** Jede Nachricht liegt auf zwei Servern, der dritte springt ein. Fällt einer aus, merkt ihr nichts davon.
- „Verbindung prüfen“ testet jeden Server einzeln.
- Neu koppeln ist nicht nötig. Beide Handys brauchen diese Version.

## 0.37.0 – 2026-12-29

- **„Verbinden“ aktualisiert sich selbst:** Sobald das andere Handy da ist, steht dort „Verbunden mit …“ – ohne Neuladen.
- **Kennung:** Vier Zeichen unter „Handys verbinden“. Nur wenn sie auf beiden Handys gleich ist, sind sie miteinander gekoppelt.
- **Verbindung prüfen:** Testet Empfangen, Senden und euren Kanal und zeigt, woran es hakt. „Details“ in der Meldung öffnet das direkt.
- **Link einfügen:** Zum Koppeln in der App, falls die Kamera beim Scannen einen anderen Browser öffnet.

## 0.36.2 – 2026-12-29

- Klappt der Abgleich gerade nicht, steht unter „Handys verbinden“ jetzt genauer, woran es liegt.

## 0.36.1 – 2026-12-29

- **Behoben:** Senden konnte in manchen Browsern mit „Gerade offline“ abbrechen.

## 0.36.0 – 2026-12-29

- **Sync-Knopf** auf der Startseite oben rechts: Ein Tipp holt den kompletten Stand vom anderen Handy – auch wenn Mathub dort gerade zu ist. Der Punkt am Knopf ist grün, wenn beide Handys nachweislich gleich sind (Prüfsumme), sonst orange. Mehr dazu unter „Handys verbinden“: Stand, letzte Anwesenheit und App-Version des anderen Handys.
- **Abgleich, auch wenn ihr nie gleichzeitig in der App seid:** Bisher verfielen Änderungen nach 12 Stunden. Jetzt legt jedes Handy beim Verlassen der App seinen kompletten Stand verschlüsselt ab, gut 3 Tage lang abrufbar.
- **Handys reparieren sich selbst:** Passen die Prüfsummen nicht zusammen, tauschen beide von allein alles aus – ebenso einmal nach jedem App-Update, weil eine ältere Version neue Bereiche (z. B. Unternehmungen) nicht kannte und verwarf.
- **Konflikte lösen sich von selbst:** Ändert ihr gleichzeitig denselben Eintrag, bleiben beide Änderungen (z. B. „gesehen“ und eine neue Notiz). Bei derselben Angabe gewinnt die spätere, zwei gleichzeitig geschriebene Notizen stehen untereinander. Tragt ihr beide dasselbe ein (Film, Unternehmung, „Hafermilch“), wird daraus ein Eintrag; Bewertungen ziehen mit um. Bearbeiten-Fenster überschreiben nichts mehr, was inzwischen vom anderen Handy kam.
- **Behoben:** Änderungen gingen verloren, wenn man während des Sendens weitertippte, die App mitten im Empfang schloss, die Uhr eines Handys falsch ging, der Nachrichtendienst kurz überlastet war oder sich beide gegenseitig gescannt hatten. Eine unlesbare Nachricht blockiert den Abgleich nicht mehr.
- **Updates** werden beim nächsten Start automatisch übernommen, damit beide Handys dieselbe Version haben.

## 0.35.0 – 2026-12-21

- **Zettelglas:** Kein Satz geht mehr verloren. Löst ein neuer Zettel den alten auf der Pinnwand ab, wandert der alte ins Zettelglas (Link unter der Pinnwand oder Mehr → Zettelglas). Das Glas füllt sich mit gefalteten Zetteln in euren Farben; antippen zieht zufällig einen heraus. Darunter stehen alle Zettel nach Monaten.
- **Wiedersehen auf der Startseite:** Etwa jeden dritten Tag taucht ein mindestens eine Woche alter Zettel der anderen Person wieder auf – und genau ein Jahr später garantiert.
- ✕ auf der Pinnwand nimmt einen Zettel nur ab, er bleibt im Glas. Eigene lassen sich dabei gleich „Ganz löschen“, sonst im Zettelglas. Löschen gilt auf beiden Handys.
- Das Zettelglas wird automatisch abgeglichen; ein neu gekoppeltes Handy bekommt alle Zettel.

## 0.34.0 – 2026-12-21

- **Pinnwand ganz oben:** Sie steht jetzt direkt unter der Begrüßung, noch vor dem „Heute“-Board – für kurze, selbst geschriebene Sätze, mit denen ihr euch eine Freude macht.
- **Neuer Look:** Papierzettel mit Klebestreifen in Handschrift, leicht schräg angepinnt. Der Zettel der anderen Person steht groß oben, deiner kleiner darunter; jede*r hat eine eigene Farbe. Kurze Sätze werden größer geschrieben, neue Zettel tragen „Neu für dich“.
- **Schreiben direkt auf dem Zettel:** Antippen und losschreiben. Als Denkanstoß steht dort jeden Tag eine andere Frage („Worauf freust du dich mit mir?“) – fertige Sätze gibt es bewusst nicht. Ein angefangener Satz bleibt beim Wechsel in einen anderen Reiter erhalten.
- Module können mit `homeFirst` etwas ganz oben auf der Startseite zeigen. Schrift „Caveat“ (SIL Open Font License) liegt in `fonts/` und funktioniert offline.

## 0.33.0 – 2026-12-17

- **Jahresrückblick „Euer 2026“** (Mehr → Jahresrückblick, im Dezember und Januar auch auf der Startseite): bunte Folien zum Durchscrollen – gesehene Filme mit Stunden auf dem Sofa und Monatsbalken, Film des Jahres, gekochte Essen und Dauerbrenner, Gericht des Jahres, Unternehmungen, wer großzügiger bewertet und euer größter Streitfall. Mit „Rückblick teilen“. Ältere Jahre über die Pfeile oben.
- **Rezept-Matching „Was essen wir?“** (Kochen → grünes Banner): Jede*r wischt Rezepte für sich – rechts = Lust drauf, links = eher nicht, antippen = Rezept ansehen, ↩ nimmt die letzte Entscheidung zurück. Wollen beide dasselbe, gibt’s ein Match mit Feier und „Einkaufen“-Knopf, auf dem anderen Handy kommt „💚 Match!“ als Benachrichtigung. Was die andere Person schon will, kommt zuerst. Nur für Rezepte – Filme besprecht ihr weiter gemeinsam.
- **Unternehmungen** (Mehr → Unternehmungen): gemeinsame Liste für Ausflüge, Date-Ideen und neue Hobbys – merken, „Gemacht“ abhaken, 1–10 bewerten. 25 Ideen zum Antippen (Vierordtbad, Turmberg, ZKM, Bouldern, Straßburg …), eigene Einträge mit +, 🎲 zieht zufällig etwas von der Liste. Wird geteilt; neue Einträge melden sich auf dem anderen Handy (Benachrichtigungen → 🎯 Unternehmungen).
- **Einkaufsliste – schnell dazu:** Unter „Sonstiges“ stehen Haushalts-Klassiker (Spülmittel, Klopapier, Müllbeutel, Spülmaschinentabs …) und früher Eingetragenes (↺) zum Antippen.
- **Neue Startseite:** Datum statt „MATHUB“-Schriftzug und ein „Heute“-Board mit drei Kacheln: Film für heute Abend (oder Weg zur Merkliste), euer neuestes Rezept-Match und eine Idee von eurer Unternehmungen-Liste. Das Zitat steht jetzt ruhig und gut lesbar ganz unten. Pinnwand kompakter, ohne langen Erklärtext. Einstellungen nur noch unter „Mehr“ (kein doppeltes Zahnrad).
- **Kochen:** Jedes Rezept steht nur noch in einer Reihe (vorher tauchte z. B. der Erdnuss-Porridge dreimal auf) – die Reihen sind ausgeglichen, das Tagesrezept fehlt darunter.

## 0.32.0 – 2026-12-15

- **Startseite:** Gleich unter der Begrüßung zeigt „Eure Nummer 1“ den besten Film und das beste Essen aus der Bestenliste (mit Poster bzw. Bild und Ø-Punkten). Antippen öffnet Film oder Rezept, „Bestenliste ›“ führt zur ganzen Liste. Erscheint, sobald etwas bewertet ist. Module können dafür `homeTop` anbieten.

## 0.31.0 – 2026-12-15

- **24 neue vegane Rezepte** (jetzt 61): Dinkel-Bananen-Pancakes, Bratapfel-Porridge, Frühstücks-Burrito, Knusper-Granola, Rotes Thai-Curry mit Ananas, Polenta mit Pilzragout, Pasta Puttanesca, Berglinsen-Rote-Bete-Salat, Pad Thai, Kartoffel-Lauch-Suppe, Cashew-Blumenkohl-Curry, Ofen-Gnocchi, Bibimbap, Linsen-Tacos, Minestrone, Linsen-Shepherd’s-Pie, Erdnuss-Süßkartoffel-Eintopf, Tofu-Nuggets aus der Heißluftfritteuse, Chana Saag, Quinoa-Mango-Salat, Schoko-Nicecream, Rote-Bete-Hummus, Tamari-Mandeln, Kokos-Ananas-Bowl. Neue Zutaten u. a. Tomatenmark, Berglinsen, Rote Bete, Ananas, Lauch, Polenta, Cashews, Pak Choi.
- **Bestenliste:** Auswertungen stehen jetzt oben, danach Treppchen und Liste.
- **Faireres Scoring:** Bei „Ø Alle“ rückt ein Eintrag, den erst eine Person bewertet hat, ein Stück zur Mitte – eine einzelne 10 schlägt nicht mehr automatisch einen Film, den alle mit 9 lieben. Gleichstand teilt sich den Platz (4, 4, 6 …). Plaketten zeigen den echten Ø (9,5 statt gerundet 10/10). „Großzügiger“ vergleicht nur gemeinsam Bewertetes. Gelöschte Bewertungen leben nicht mehr über alte Datensätze wieder auf.
- **Zum Bewerten animieren:** Gesehene Filme ohne deine Wertung leuchten in „Schon gesehen“ mit pulsierendem „⭐ Bewerten“, dazu ein Hinweis-Banner auf der Filmseite und im Mehr-Reiter. In der Bestenliste zeigt eine Karte alles, was noch auf deine Punkte wartet (Filme und Rezepte), und in der Liste steht „Du fehlst noch“ bzw. „Anna fehlt“. Antippen öffnet den Film bzw. das Rezept direkt.

## 0.30.1 – 2026-11-30

- **App-Icon:** Vor der Popcorn-Tüte steht jetzt ein kleines Pärchen von hinten und hält Händchen – mit warmem Lichtsaum vom Popcorn. (Das Symbol in der Statusleiste bleibt die schlichte Popcorn-Tüte.)

## 0.30.0 – 2026-11-30

- **Neues App-Icon:** eine Popcorn-Tüte 🍿 auf dunklem Lila mit warmem Kinolicht – auch als passende runde/eckige Variante für Android und als kleines Symbol in der Statusleiste bei Benachrichtigungen. Bei der installierten App tauscht Android das Icon nach einiger Zeit von selbst aus (Chrome prüft das regelmäßig, kann bis zu einem Tag dauern).

## 0.29.0 – 2026-11-30

- **Neuer Reiter „Mehr“** unten: Wege zu Bestenliste, Kino-Vorschau, Heute in Karlsruhe, Handys verbinden und Einstellungen; oben „Eure Nummer 1“ bei Filmen und Rezepten.
- **Bestenliste** für Filme und Rezepte aus euren Bewertungen: Siegertreppchen 🥇🥈🥉 und die Plätze dahinter mit den Punkten jeder Person. Umschaltbar zwischen „Ø Alle“ und der Wertung einer einzelnen Person.
- **Auswertungen:** Ø je Person, wer großzügiger bewertet, wo ihr am uneinigsten seid, worüber ihr euch einig begeistert seid, Lieblings-Genre bzw. Lieblingsküche, wie viele Filme gesehen und Rezepte ausprobiert sind, was am häufigsten gegessen wurde.

## 0.28.0 – 2026-11-30

- **Benachrichtigungen bei Neuem vom gekoppelten Handy** (Einstellungen → Benachrichtigungen): z. B. „📌 Anna: Heute Pizza?“, „🎬 Anna: „Whiplash“ auf die Merkliste“, „⭐ Anna: „Linsen-Dal“ – 9/10“, „🛒 Einkaufsliste: …“, „🍿 Heute Abend: …“. Pro Bereich (Pinnwand, Filme, Rezepte, Einkaufsliste) abschaltbar, mit „Testen“-Knopf.
- Ohne Zusatz-App und ohne Server, über denselben verschlüsselten ntfy-Abgleich: Läuft Mathub im Hintergrund, kommt die Meldung nach spätestens ~30 Sekunden. Ist Mathub ganz geschlossen, schaut Android bei installierter App ab und zu nach (wie oft, entscheidet Chrome – meist alle paar Stunden). Ist Mathub offen, gibt es wie bisher nur den kurzen Hinweis in der App.

## 0.27.1 – 2026-11-29

- **Pinnwand: eine Nachricht pro Person.** Eine neue Nachricht ersetzt deine bisherige (Knopf „Ersetzen“) – auch auf dem gekoppelten Handy. Ältere Mehrfach-Nachrichten werden beim nächsten Posten aufgeräumt; bis dahin zeigt die Pinnwand je Person nur die neueste.

## 0.27.0 – 2026-11-29

- **Appetitlichere Rezeptbilder** im Stil eines Food-Fotos von oben: dunkler Holztisch mit Leinenserviette, Kräutern und Pfeffer daneben, glasierte Keramikschalen in wechselnden Farben, Nahaufnahme – das Essen füllt das Bild. Saucen haben Struktur, Tiefe und Glanz, Zutaten werfen kleine Schatten, Kokos-/Joghurt-Schlieren auf Currys, sichtbare Haferflocken, getoastetes Brot, weicher Dampf über warmen Gerichten. Kleine Snacks stehen im Schälchen statt verloren auf dem Brett. Weiterhin komplett offline gezeichnet.

## 0.26.0 – 2026-11-29

- **Pinnwand auf der Startseite:** Hinterlasst euch kurze Nachrichten („Heute Pizza?“, „Bin um 7 da“). Jede Person hat ihre eigene Zettelfarbe; Nachrichten von anderen sind als „neu“ markiert, bis du sie gesehen hast. Mit gekoppelten Handys kommen sie nach wenigen Sekunden an, sonst über den WhatsApp-Link. Nachrichten lassen sich entfernen (fremde mit Rückfrage); angezeigt werden die letzten 30 Tage.
- **Behoben:** „✨ Mehr in lokal ansehen“ öffnet auf Android jetzt die installierte lokal-App, statt immer den Play Store zu zeigen (der Link wurde in einem neuen Tab geöffnet – daraus darf Chrome keine App starten).

## 0.25.0 – 2026-11-29

- **Kochmodus:** Im Rezept „👩‍🍳 Kochmodus starten“ zeigt die Schritte groß und einzeln, mit Weiter/Zurück (oder wischen). Der Bildschirm bleibt dabei an. „🥕 Zutaten“ blendet die Mengen für die gewählte Personenzahl ein.
- **Timer direkt aus dem Rezept:** Steht in einem Schritt eine Zeit („20 Min.“), startet ein Tipp einen Timer – im Kochmodus und als ⏱-Chip in der Rezeptansicht. Mehrere Timer gleichzeitig; sie laufen weiter, wenn du den Kochmodus schließt, und melden sich mit Vibration, Ton und Hinweis. Bei Spannen („6–8 Min.“) klingelt es nach der kürzeren Zeit zum Prüfen.
- **Eigene Einträge auf der Einkaufsliste:** Unter „Sonstiges“ kannst du alles eintragen, was nicht im Rezept steht (z. B. „Spülmittel, Hafermilch“ – Komma trennt mehrere). Abhaken, entfernen, wird mit dem gekoppelten Handy geteilt und beim „Teilen“ als Text mitgeschickt.

## 0.24.0 – 2026-11-29

- **Einkaufsliste wird live geteilt:** Rezepte auf der Einkaufsliste, ihre Personenzahl und abgehakte Zutaten landen automatisch auf dem gekoppelten Handy (oder im WhatsApp-Link). Jede Zutat ist ein eigener Eintrag – ihr könnt im Laden gleichzeitig abhaken, ohne euch gegenseitig etwas zu überschreiben. „Leeren“ leert die Liste bei beiden.
- Die bisherige Einkaufsliste wird beim Update automatisch übernommen.
- **Film hinzufügen geht schneller:** nur noch Titel, Liste und Notiz. Laufzeit, Kategorien, Stimmung und Intensität kommen automatisch von Wikipedia. Nur wenn Wikipedia nichts findet („Infos selbst eintragen“ bzw. „Ohne Wikipedia“), öffnet sich die Auswahl zum Selbstausfüllen. Beim Bearbeiten lassen sich die Details weiterhin über „Laufzeit, Kategorien & Stimmung anpassen“ ändern.

## 0.23.0 – 2026-11-29

- **Automatisch teilen statt WhatsApp:** Unter Filme/Kochen → Teilen-Symbol → „Verbinden“ zeigt dein Handy einen QR-Code. Deine Freundin scannt ihn mit der Kamera – fertig. Ab dann landen gesehene Filme, Bewertungen, gegessene Rezepte, neue Filme und „Heute Abend“ automatisch nach wenigen Sekunden auf dem anderen Handy (mit Hinweis „Neu von …“), sobald Mathub dort offen ist.
- **Ohne Konto, Ende-zu-Ende verschlüsselt:** Der Abgleich läuft über ntfy.sh, einen kostenlosen Nachrichtendienst ohne Anmeldung; der Schlüssel steckt nur im QR-Code, der Dienst sieht nur verschlüsselte Daten. Nach mehr als 12 Stunden Pause schicken sich die Apps automatisch den kompletten Stand.
- QR-Code wird in der App selbst erzeugt (offline). „Nicht beisammen? Link schicken“ zum Koppeln aus der Ferne. WhatsApp-Teilen bleibt als Notlösung; das Banner „Jetzt teilen“ erscheint nur noch ohne Kopplung.
- Behoben: Ist Wikipedia nicht erreichbar, wird ein neuer Film nicht mehr fälschlich als „Film zuordnen“ markiert – der Abgleich folgt später.

## 0.22.3 – 2026-11-29

- **Filme auswählen per langem Drücken** statt mit Kreisen links: lange auf einen Film drücken markiert ihn (kurze Vibration, Eintrag farbig hinterlegt, ✓ am Poster). Sobald etwas markiert ist, reicht ein kurzer Tipp zum An- und Abwählen; ohne Markierung öffnet ein Tipp wie gewohnt die Details. Mehr Platz in der Liste.

## 0.22.2 – 2026-11-29

- Der Filmpalast-Knopf in der Kino-Vorschau führt jetzt direkt zur „Demnächst“-Seite des Filmpalasts (filmpalast.net/demnaechst).

## 0.22.1 – 2026-11-29

- Der Schauburg-Knopf in der Kino-Vorschau führt jetzt direkt zur Vorschau-Seite der Schauburg (schauburg.de/vorschau).

## 0.22.0 – 2026-11-29

- **„🍿 Vorschau“ auf der Filme-Seite** (oben neben Teilen): alle Kinostarts in Deutschland des Monats, nach Startdatum, mit Poster, deutschem und Originaltitel; mit ‹ › durch die Monate blättern. Pro Film „Merken“ oder „🔮“ (The Unknown) – mit Beschreibung, Regie, Laufzeit, Kategorien von Wikipedia. Filme, die ihr schon habt, sind markiert.
- **Vorführzeiten in Karlsruhe:** Knöpfe zu Filmpalast am ZKM (CineStar), Schauburg und Universum City (Kinopolis). Die Zeiten selbst gibt es nicht als offene Schnittstelle, daher die Links zu den Kinoseiten.

## 0.21.0 – 2026-11-29

- **Neue Filmliste „🔮 The Unknown“** (eingeklappt über „Schon gesehen“): für Filme, die noch keiner von euch kennt, die aber cool sein könnten. Hinzufügen direkt in der Liste (mit Wikipedia-Abgleich), „Merken“ setzt einen Film auf die normale Merkliste; im Bearbeiten-Dialog lässt sich die Liste jederzeit wechseln. Wird per WhatsApp mitgeteilt.

## 0.20.1 – 2026-11-29

- Nach „💬 Jetzt teilen“ zeigt das Banner **„✓ Schon geteilt“** und bleibt stehen, bis du es mit „Schließen“ wegklickst. Kommt vorher eine neue Änderung dazu, erscheint wieder „Jetzt teilen“.

## 0.20.0 – 2026-11-29

- **Bewertungen pro Person, 1–10 Punkte:** Bei Filmen (nach dem Gucken) und Rezepten (nach dem Essen) bewertet jede Person unter ihrem eigenen Namen mit einer farbigen Leiste von 1 bis 10. Darunter stehen die Bewertungen der anderen mit Namen und der Durchschnitt; Listen und Karten zeigen z. B. „8/10“ oder „Ø 7,5/10 (2)“.
- Ohne Namen fragt die App beim ersten Bewerten einmal „Wie heißt du?“. Wer den Namen ändert, nimmt die eigenen Bewertungen mit.
- Beim Teilen per WhatsApp überschreibt niemand mehr die Bewertung eines anderen – jede Person hat ihren eigenen Eintrag.
- **Datenmigration 7:** Bisherige Sterne (1–5) werden zu Punkten (× 2) und der Person zugeordnet, die sie vergeben hat. Es geht nichts verloren.

## 0.19.3 – 2026-11-28

- „✨ Mehr in lokal ansehen“ öffnet jetzt direkt die App statt einer Webseite: auf Android die installierte lokal-App (fehlt sie, deren Seite im Play Store), auf dem iPhone den App Store.

## 0.19.2 – 2026-11-28

- **„✨ Mehr in lokal ansehen“** in „Heute in Karlsruhe“ (Startseite und Übersicht): öffnet die App „lokal“ – auf Android direkt die installierte App, sonst lokalapp.co im Browser.

## 0.19.1 – 2026-11-28

- Veranstaltungen kommen jetzt von der richtigen Adresse **keepkarlsruheboring.org** (vorher fälschlich .de). Zwischengespeicherte Termine werden neu geladen.

## 0.19.0 – 2026-11-28

- **Heute in Karlsruhe:** Die Startseite zeigt unter dem Spruch die noch anstehenden Veranstaltungen von heute aus [Keep Karlsruhe Boring](https://keepkarlsruheboring.de) – mit Uhrzeit, Ort und Schlagworten; ein Tipp öffnet den Termin. „Mehr“ führt zur Übersicht mit Heute/Morgen und Bildern. Ohne Netz bleibt der zuletzt geladene Stand sichtbar. Keine Anmeldung nötig.

## 0.18.0 – 2026-11-28

- **Kochen appetitlich statt Liste:** oben ein großes „Lust auf …?“-Rezept des Tages (passend zur Tageszeit, bevorzugt etwas Neues), darunter wischbare Themen-Karussells – Schnell & einfach, Wohlfühlessen, Proteinbomben, Aus der Heißluftfritteuse, Frühstück, Kleine Snacks – und „Alle Rezepte“ als großes Bildraster mit Titel auf dem Bild.
- **Jedes Rezept hat einen appetitlichen Kurztext** (in Karten, Details und in der Suche).
- **Schönere Bilder:** warmes Licht, Glanz, sanfte Vignette und aufsteigender Dampf über warmen Gerichten.
- Gegessen per ✓ direkt auf der Karte (mit Rückgängig); gegessene Rezepte zeigen Anzahl und Sterne und stehen eingeklappt unter „Schon gegessen“. Personenzahl über 👥 oben.

## 0.17.0 – 2026-11-28

- **Kochen neu – wie die Filme:** Die Startseite zeigt alle veganen Rezepte als Liste mit Bild, Zeit, Kalorien und Protein. „Gegessen“ per Tipp (mit Rückgängig); schon gegessene Rezepte stehen eingeklappt unter „Schon gegessen“ – mit Anzahl, Datum und Sternen.
- **Bewertungen wie bei Filmen:** Nach dem Essen erscheint im Rezept „Deine Bewertung“; mit Namen, wer bewertet hat.
- **Personenzahl wählbar:** oben 1–6 Personen für alle Mengenangaben; im Rezept einzeln anpassbar, die Einkaufsliste übernimmt sie.
- **Wochenplan entfernt** (inkl. Kantine, Bürotage, Intervallfasten, Kalorienziele). Die Einkaufsliste füllst du direkt aus Rezepten („Einkaufsliste“ im Rezept), mit Personen pro Rezept, Abhaken und Teilen.
- **Filme:** „Schon gesehen“ ist jetzt ebenfalls eingeklappt; der Klapp-Zustand bleibt beim Neuzeichnen erhalten.
- Einstellungen aufgeräumt (nur noch Design, Name, Erinnerungen, Daten). Mehr Platz unten, solange das Teilen-Banner sichtbar ist.
- Alte Wochenpläne bleiben in der Datenbank, werden aber nicht mehr angezeigt. Keine Datenmigration nötig.

## 0.16.0 – 2026-11-28

- **Neue Filme finden immer den richtigen Wikipedia-Eintrag:** Die App sucht gleichzeitig in Wikidata (deutsche & englische Titel inkl. Alternativtitel), in der deutschen und der englischen Wikipedia; Tippfehler werden über den Suchvorschlag korrigiert, eine Jahreszahl im Titel („Dune 2021“) hilft bei Remakes. Serien, Filmreihen und Bücher werden aussortiert.
- **Eindeutig → automatisch, sonst nachfragen:** Passt genau ein Film exakt, werden die Infos still übernommen. Sonst erscheint „Welcher Film ist gemeint?“ mit Postern, Jahr und Kurzbeschreibung zum Überprüfen – plus Suchfeld für Originaltitel oder andere Schreibweise und „Ohne Wikipedia“.
- **Reichhaltigere Infos:** längere deutsche Beschreibung aus der Wikipedia, deutscher und Originaltitel, Jahr, Laufzeit, Regie, Besetzung, Land, Kategorien, Titelbild. Nach der Wahl heißt der Film wie im deutschen Wikipedia-Artikel.
- Offline hinzugefügte Filme werden später abgeglichen; unklare Fälle zeigt ein Banner „Film zuordnen“. Im Bearbeiten-Dialog: „Mit Wikipedia abgleichen / anderen Treffer wählen“.

## 0.15.1 – 2026-11-28

- **Neue Filme:** Sinners (2025, wieder dabei), Saw (2004, erster Teil), When Harry Met Sally… / Harry und Sally (1989), Whiplash (2014) und V/H/S (2012, erster Teil der Horror-Reihe) – mit Beschreibung, „Warum anschauen?“, Kategorien, Stimmung, Intensität und Titelbild über Wikipedia.
- Datenmigration 6 ergänzt sie auf Geräten mit bestehender Liste; schon selbst angelegte Filme mit gleichem Titel werden nicht verdoppelt.

## 0.15.0 – 2026-11-28

- **Teilen per WhatsApp statt Google Drive** – ohne Konto, ohne Registrierung: Nach jeder Änderung (Film gesehen, neuer Film, Bewertung, gegessen, „Heute Abend“) erscheint unten „Jetzt teilen“. Ein Tipp öffnet WhatsApp mit fertiger Nachricht und Link – mit hinterlegter Nummer direkt im richtigen Chat (Filme → Teilen-Symbol). Die andere Person tippt den Link an, Mathub übernimmt alles automatisch, auch wenn die App schon offen ist. Normalerweise werden nur die Änderungen seit dem letzten Teilen geschickt; „Alles senden“ für Neue.
- Gleiche Filme, die zwei Leute getrennt angelegt haben, werden beim Übernehmen zusammengeführt.
- Google-Drive-Anbindung und Einrichtung (Client-ID) entfernt.
- **Rezeptbilder neu gezeichnet:** Jedes Rezept bekommt ein eigenes, aus seinen Zutaten erzeugtes Bild – Schüssel, Teller, Brett oder Glas mit passender Grundfarbe (Tomatensauce, Kokos-Curry, Haferbrei …) und Toppings (Brokkoliröschen, Kichererbsen, Avocado, Sesam, Tahini-Schwung …). Komplett offline; Wikimedia-Fotos bei Rezepten entfernt.
- Keine Datenmigration nötig.

## 0.14.0 – 2026-11-28

- **Kochen nur noch vegan:** Rezeptliste, Suche und Wochenplan zeigen nur die 37 veganen Rezepte; die Diät-Filter sind weg. Nicht-vegane Mahlzeiten in dieser und künftigen Wochen werden beim Öffnen automatisch durch vegane ersetzt (Reste vom Vorabend bleiben stimmig).
- **Schönere Rezeptfotos:** gezielte Suche nach angerichteten Gerichten auf Wikimedia Commons, bevorzugt ausgezeichnete „Quality images“, nur hochauflösende Fotos im Querformat; mit Urheber und Lizenz im Rezept. Pro Rezept wird nur einmal gesucht.
- **„Gefällt mir nicht“:** blendet das Foto eines Rezepts aus und zeigt stattdessen die Icon-Illustration – ohne neue Abfrage; jederzeit rückgängig.
- **Gegessen & Bewertungen in der gemeinsamen Liste:** Rezepte im Wochenplan oder im Rezept als „gegessen“ abhaken; Bewertungen und Gegessen-Haken werden mit allen geteilt (mit Namen). Kacheln zeigen, wie oft ein Rezept gegessen wurde.
- **Backup-Funktion entfernt** (Einstellungen und Erinnerung auf der Startseite). Gesichert ist, was in der gemeinsamen Liste liegt; Wochenplan, Einkaufsliste und Einstellungen bleiben nur auf dem Gerät.
- Keine Datenmigration nötig.

## 0.13.0 – 2026-11-28

- **Mathub neu aufgestellt:** Unten gibt es nur noch **Home, Filme und Kochen**. Schlaf, Körperwerte, Supplements, Job, Fortschritt, Monatsübersicht und „Mehr“ sind entfernt – früher eingetragene Daten bleiben in der Datenbank und im Backup erhalten, werden aber nicht mehr angezeigt.
- **Neue Startseite:** Begrüßung je nach Tageszeit und bei jedem App-Start ein neues englisches Filmzitat oder ein alberner Spruch (nie zweimal hintereinander derselbe). Zahnrad oben rechts → Einstellungen.
- **Design frei wählbar** (Einstellungen → Design): 9 Farbschemata als Vorschläge – Mint, Kino, Popcorn, Ozean, Lavendel, Neon, Retro, Wald, Tomate – oder eine eigene Akzentfarbe; dazu Hell/Dunkel/System, Form (rund, extra weich, kantig) und Schrift (modern, klassisch, Schreibmaschine, verspielt). Änderungen wirken sofort.
- **Ernährung heißt jetzt „Kochen“.** Rezepte zeigen **echte Fotos der Gerichte** von Wikipedia/Wikimedia Commons (frei lizenziert, gebündelt geladen und offline gespeichert); ohne Netz bleibt die Illustration. Die Quelle steht im Rezept.
- **Erinnerungen** zeigen morgens das Essen des Tages und den Film für heute Abend, sonst einen Spruch.
- Einstellungen aufgeräumt: Gewicht fürs Profil (für den Kalorien-Richtwert), Ziele nur noch Kalorien & Protein fürs Kochen.
- Keine Datenmigration nötig.

## 0.12.0 – 2026-11-28

- **Gemeinsame Filmliste über Google Drive:** Jede Person meldet sich in ihrer App mit dem eigenen Google-Konto an; die Liste liegt als Datei in einem geteilten Drive-Ordner. Neue Filme, Gesehen-Haken, Bewertungen, Notizen, Löschungen und „Heute Abend“ sind nach wenigen Sekunden bei allen. Einrichtung unter Filme → ☁️: einmalig Client-ID anlegen, Liste erstellen, Einladungslink teilen – die anderen öffnen nur den Link.
- Beim Beitreten werden vorhandene Filme übernommen, ohne doppelt zu erscheinen. Ohne Netz geht nichts verloren – Änderungen werden später abgeglichen. Neue Film-Eigenschaften künftiger Versionen werden automatisch mitgeteilt.
- **Neue Filme werden automatisch mit Wikipedia abgeglichen:** Jahr, Laufzeit, Regie, Besetzung, Land, Kategorien, deutsche Beschreibung, Titelbild; Stimmung und Intensität werden vorgeschlagen. Knopf „Mit Wikipedia abgleichen“ im Bearbeiten-Dialog.
- In den Film-Details steht, wer zuletzt etwas geändert hat.
- Intern: Löschen von Filmen als Markierung, feste IDs für Katalogfilme (keine Dopplungen über Geräte hinweg), Zeitstempel für „Heute Abend“. Keine Datenmigration nötig.

## 0.11.1 – 2026-11-28

- **Filme: „Smile 2“** (2024, Parker Finn) aufgenommen – Horror/Thriller, Stimmung Gruseln & Spannung, Intensität „heftig“, mit Beschreibung und Titelbild von Wikipedia.
- Datenmigration 5 ergänzt den Film auf Geräten mit bestehender Liste (gesehene Filme und Bewertungen bleiben unverändert).

## 0.11.0 – 2026-11-25

- **Filme: „Puss in Boots: The Last Wish“** (Der gestiefelte Kater: Der letzte Wunsch, 2022) aufgenommen. Datenmigration 4 ergänzt ihn auf Geräten mit bestehender Liste.
- **Echte Titelbilder:** Die App lädt die Filmposter auf dem Handy von Wikipedia und speichert sie für offline. Auch für eigene Filme wird automatisch ein Bild gesucht. Ohne Netz erscheint wie bisher die Emoji-Kachel. Die Bilder liegen nicht im Repo (Urheberrecht).
- **Ausführliche Infos:** neue Beschreibungen (spoilerfrei), „Warum anschauen?“, Land, Besetzung, deutscher Titel und Link zum Wikipedia-Artikel.
- **Kategorien:** Komödie, Drama, Horror, Science-Fiction, Fantasy, Animation, Abenteuer, Action, Superhelden, Satire, Romantik, Krimi, Familie, Thriller – in der Liste, in den Details, als Filter oben auf der Filme-Seite und beim Anlegen eigener Filme.

## 0.10.1 – 2026-11-23

- **Filme:** „Sinners“ von der Liste genommen, **„Watchmen“** (2009, Zack Snyder) aufgenommen – mit Infos, Stimmung (Spannung, Nachdenken) und Intensität „heftig“.
- Datenmigration 3 übernimmt das auf Geräten, auf denen die Startliste schon angelegt ist (gesehene Filme, Bewertungen und eigene Filme bleiben unverändert).

## 0.10.0 – 2026-11-18

- **Termine (Google Kalender) entfernt:** Tab, Heute-Karte, Termine in Monatsübersicht und Morgen-Erinnerung sind weg. Tab-Leiste: Heute, Ernährung, Filme, Mehr.
- Früher geladene Termine bleiben ungenutzt in der lokalen Datenbank liegen; keine Datenmigration nötig.

## 0.9.1 – 2026-11-18

- **Fortschritt** ist jetzt unter **Mehr → Allgemein** statt als eigener Tab; die Tab-Leiste hat wieder 5 Einträge (Heute, Termine, Ernährung, Filme, Mehr).
- Die Serien-Flamme oben auf „Heute“ führt direkt zum Fortschritt.

## 0.9.0 – 2026-11-18

- **Neuer Tab „Filme“** (Bereich Freizeit):
  - Startliste: The Lobster, Poor Things, Lammbock, Sinners, The Substance – mit Jahr, Laufzeit, Regie, Besetzung, Kurzbeschreibung, Stimmung und Intensität. Eigene Filme hinzufügen, bearbeiten, löschen.
  - **Gesehen** mit einem Tipp abhaken (mit „Rückgängig“); gesehene Filme wandern nach unten, mit Datum und Sterne-Bewertung.
  - **„Hilf mir zu entscheiden!“** ab 2 ausgewählten Filmen: Stimmung (Lachen, Gruseln, Nachdenken, Skurril, Spannung), Zeit (max. 2 Std.) und Energie (müde/hellwach) abfragen, dann wird unter den passendsten Filmen ausgelost – mit Begründung und Chancen. Oder reiner Zufall.
  - Der Gewinner steht als „Heute Abend“ auf der Filme-Seite und auf „Heute“; gesehene Filme erscheinen in der Monatsübersicht.

## 0.8.1 – 2026-11-18

- **Supplements: Vitamin B6** im Katalog (Gesundheit → Supplements): Wirkung, Lebensmittelquellen, Studienlage, Bedarf (DGE 1,4/1,6 mg), aktuelle BfR-Höchstmenge 0,9 mg/Tag aus Nahrungsergänzung (2024, früher 3,5 mg), EFSA-Obergrenze 12 mg/Tag und Warnung vor Nervenschäden bei Überdosierung.
- Kombi-Check kennt B6 mit Magnesium (Vorsicht: viele Mg+B6-Präparate über der BfR-Höchstmenge), B12, Zink und Biotin; neuer Wirkungsbereich „Nerven“.
- Quellen ergänzt in docs/SUPPLEMENTS.md.

## 0.8.0 – 2026-11-18

- **Neues Modul „Termine“ – dein Google Kalender in Mathub** (Tab unten, ersetzt „Training“):
  - Agenda für die nächsten 7, 30 oder 90 Tage, nach Tagen gruppiert, mit Kalenderfarbe, Uhrzeit, Ort; ganztägige und mehrtägige Termine.
  - Termin antippen: Details, Ort in Karten öffnen, „In Google Kalender“. „+“ legt einen neuen Termin in Google Kalender an.
  - „Termine heute“ auf der Startseite, Termine in den Tagesdetails der Monatsübersicht und in der Morgen-Erinnerung.
  - Kalender einzeln ein-/ausblenden; Termine werden lokal gespeichert und sind offline verfügbar.
  - Nur Lesezugriff, kein Server: Einrichtung einmalig in der App mit einer eigenen Client-ID aus der Google Cloud Console (Schritt-für-Schritt-Anleitung unter Termine). Läuft der ca. 1-stündige Zugang ab, meldet Mathub beim Öffnen der Termine automatisch kurz neu an.
- **Training entfernt:** Training, Übungen, Physio-Katalog, Trainings-Wochenplan und Trainings-Diagramme sind weg. Früher eingetragene Übungen bleiben in der Datenbank und im Backup erhalten, werden aber nicht mehr angezeigt. Trainings-Ziele zählen nicht mehr für Serien und Fortschritt (auch rückwirkend).
- Bereich „Fitness“ heißt jetzt **„Gesundheit“**; der bisherige „Kalender“ heißt **„Monatsübersicht“**.
- Anmelde-Token landen nie im Backup (neu: kv-Schlüssel mit `tmp:` werden nicht exportiert).
- Keine Datenmigration nötig.

## 0.7.0 – 2026-11-17

- **Neues Modul „Supplements“** (Mehr → Supplements):
  - **Arsenal:** Mittel aus dem Katalog oder eigene anlegen – werktags, täglich, eigene Tage oder „bei Bedarf“, mit Zeitpunkt (vor der 1. Mahlzeit, zur Mahlzeit, abends, jederzeit) und Dosis.
  - **Heute:** nach Zeitpunkt gruppiert abhaken, Bedarfs-Mittel mit einem Tipp nachtragen; Hinweise, wenn heute etwas zeitlich getrennt werden sollte.
  - **Kombi-Check:** Mittel an-/abwählen – Wirkungsbereiche, Zeitplan (passend zum Intervallfasten), Kombinationshinweise und Höchstmengen passen sich live an.
  - **Wissen:** 9 Mittel mit Wirkung, Studienlage (gut/teilweise/schwach belegt), Dosierung, BfR-Höchstmengen und Warnhinweisen; Empfehlungen zu den Zielen (Kreatin, B12, Omega-3, Vitamin D, Magnesium) und was eher verzichtbar ist.
- Supplements zählen als Tagesziel, stehen auf „Heute“, in der Morgen-Erinnerung, im Kalender und als Diagramm im Fortschritt.
- Quellen der Wissensbasis: docs/SUPPLEMENTS.md.

## 0.6.0 – 2026-11-17

- **Intervallfasten:** Der Wochenplan enthält standardmäßig kein Frühstück mehr; die Kalorien verteilen sich auf Mittag, Abend und bis zu 3 Snacks (abschaltbar in den Plan-Einstellungen).
- **Küchengeräte:** Jedes Rezept kennt seine Geräte (Herd, Backofen, Heißluftfritteuse). 14 Rezepte haben eine Heißluftfritteusen-Variante, dazu 6 neue Rezepte speziell für die Heißluftfritteuse (jetzt 57 Rezepte). Neuer Filter „Küchengerät“; im Plan werden nur Rezepte mit vorhandenen Geräten genutzt, Heißluftfritteuse wird bevorzugt.
- **Auswärts essen:** Jede Mahlzeit lässt sich als „auswärts“ markieren (Schätzung ≈ 1.000 kcal), dazu ein Schnellschalter „🍽️ auswärts“ pro Tag und optional feste Auswärts-Abende.
- **Variable Einkaufsliste:** Tage auswählen, für die eingekauft wird (ab heute, ganze Woche, nur 2 Tage oder einzeln). Auswärts-Mahlzeiten und Kantine landen nie auf der Liste.
- Snacks wiederholen sich im Wochenplan seltener.

## 0.5.0 – 2026-11-17

- **Ernährung komplett neu – ohne manuelle Eingabe:** statt Mahlzeiten zu tracken gibt es jetzt
  - **Rezepte:** 51 Rezepte (33 vegan) mit illustrierten Bildern, Zutaten, Schritten, Portionsrechner und geschätzten Nährwerten. Filter: Suche (auch nach Zutaten), Mahlzeit, Vegan/Vegetarisch/Ohne Fleisch, Zeit, Kalorien, Protein, Küche, Eigenschaften (Meal-Prep, One-Pot, Günstig, Ohne Kochen …), Favoriten, Sortierung.
  - **Wochenplan:** generiert Frühstück, Mittag, Abend und Snacks passend zum Kalorien- und Proteinziel. An Bürotagen (Standard Di–Do) ist mittags die Kantine (Salatbowl + Dessert ≈ 850 kcal) eingeplant, an Remote-Tagen schnelle Rezepte oder Reste vom Vorabend. Mahlzeiten tauschen, auswählen, fixieren.
  - **Einkaufsliste** aus dem Wochenplan, nach Supermarkt-Bereichen sortiert, zum Abhaken und Teilen.
  - Rezepte bewerten: gute kommen öfter, schlechte nicht mehr in den Plan.
- „Heute“ zeigt die Mahlzeiten des Tages mit geschätzten Kalorien; die Morgen-Erinnerung nennt Mittag- und Abendessen.
- **Schlaf** ist jetzt ein eigener Bereich (Mehr → Schlaf), Daten unverändert.
- Kalorien/Protein sind keine Tagesziele mehr (nichts einzugeben); Fortschritt zeigt die geschätzten Werte laut Plan.
- Alte Ernährungseinträge bleiben gespeichert, werden aber nicht mehr angezeigt.

## 0.4.0 – 2026-11-17

- **Wassertracking entfernt** (Karte, Tagesziel, Diagramm, Einstellung). Früher eingetragene Werte bleiben gespeichert, werden aber nicht mehr angezeigt.
- **Wiegen ist optional:** kein tägliches Tagesziel mehr. Gewicht kann weiterhin auf „Heute“ und unter Körperwerte eingetragen werden; als Ziel lässt es sich in den Einstellungen wieder einschalten.
- Bereich heißt jetzt „Ernährung & Schlaf“.
- Datenmigration 2: übernimmt die beiden Änderungen in bestehende Einstellungen.

## 0.3.0 – 2026-11-17

- **Neuer Bereich „Job“** (Mehr → Job): täglicher Check-in mit drei Fragen auf einer 1–10-Skala mit Emojis – „Wie viel habe ich geleistet?“, „Wie zufrieden bin ich heute mit meinem Job?“, „Fühle ich mich gebraucht?“ – plus Highlight und Lowlight des Tages.
- Überblick mit Ø 7 und 30 Tagen, Verlauf je Frage (30 Tage / 90 Tage / 1 Jahr), Liste der letzten Highlights & Lowlights.
- **Schlaf & Zufriedenheit:** vergleicht die Job-Zufriedenheit nach genug und nach zu wenig Schlaf (ab 5 Tagen mit beiden Einträgen).
- Auf „Heute“: Job-Kachel mit Schnellzugriff; an Werktagen zählt der Check-in ab heute als Tagesziel (frühere Tage und Serien bleiben unverändert). Diagramme auch unter „Fortschritt“, Tageszusammenfassung im Kalender.
- Keine Datenmigration nötig: neuer Eintragstyp `job`.

## 0.2.0 – 2026-11-17

- **Physio-Katalog „Hüfte nach FAI-OP“** (Training → Katalog): 29 Übungen für Beweglichkeit, Aktivierung, Rumpf, Kraft, Stabilität und Sportvorbereitung, mit Anleitung, Tipps und Hinweisen; Filter nach Schwerpunkt und Level; mit einem Tipp in die eigenen Übungen übernehmen.
- **Bewertungen:** 1–5 Sterne im Katalog und beim Eintragen einer Übung. Favoriten stehen oben, schlecht bewertete Übungen rutschen nach unten; Verlauf der Bewertungen wird gespeichert.
- **Push-Erinnerungen** um 7:30 und 20:30 Uhr: GitHub-Workflow sendet ein leeres Wecksignal, der Text entsteht lokal aus den Tageszielen. Einrichtung unter Einstellungen → Erinnerungen.
- Service Worker läuft jetzt als ES-Modul; kein unnötiges Neuladen beim ersten Start.

## 0.1.0 – 2026-11-17

- Erste Version von Mathub mit dem Bereich **Fitness**.
- Startseite „Heute“ mit Tageszielen, Serie und Schnell-Eingaben; Tage nachtragen.
- Training: Übungsbibliothek (Physio, Kraft, Mobilität, Cardio), Sätze/Wiederholungen/Gewicht/Zeit, Beschwerden 0–10, Wochenplan, Kraft-Vorlagen.
- Ernährung & Alltag: Mahlzeiten mit Kalorien/Protein, Favoriten, Wasser, Schlaf.
- Körperwerte: Gewicht, Körperfett, Umfänge, Trend.
- Fortschritt: Serien, 16-Wochen-Übersicht, Zielquoten, Meilensteine, Diagramme.
- Kalender-Monatsansicht, Einstellungen mit Richtwert-Rechner, Backup/Wiederherstellung.
- Offline-fähige PWA mit Update-Hinweis.
