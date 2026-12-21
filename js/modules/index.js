// Zentrale Liste aller Bereiche und Module.
// Neues Modul: Datei anlegen → hier importieren → in sw.js (PRECACHE) eintragen → `node tools/check.mjs`.
// Tabs unten: Home (1), Filme (2), Kochen (3), Mehr (4). Einstellungen unter „Mehr“.

import { registerArea } from '../core/registry.js';

registerArea({ id: 'freizeit', title: 'Filme', icon: 'film', order: 10 });
registerArea({ id: 'fitness', title: 'Kochen', icon: 'food', order: 20 });   // Ordner heißt historisch „fitness“
registerArea({ id: 'hub', title: 'Allgemein', icon: 'home', order: 90 });

// Allgemein
import './hub/home.js';
import './hub/settings.js';
import './hub/pinnwand.js';
import './hub/zettelglas.js';

// Filme
import './freizeit/filme.js';
import './freizeit/teilen.js';
import './freizeit/verbindung.js';
import './freizeit/karlsruhe.js';
import './freizeit/kino.js';

// Kochen (vegane Rezepte, gegessen & bewertet, Einkaufsliste)
import './fitness/kochen.js';
import './fitness/matchen.js';

// Mehr (Bestenliste & Auswertungen, Wege zu weiteren Seiten)
import './hub/mehr.js';
import './hub/unternehmungen.js';
import './hub/rueckblick.js';
