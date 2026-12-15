// Zutaten- und Rezeptdatenbank für Ernährung (Rezepte, Wochenplan, Einkaufsliste).
// Nährwerte sind Richtwerte pro 100 g bzw. 100 ml (gerundete Durchschnittswerte) – Kalorien der Rezepte werden daraus geschätzt.
// IDs nie ändern: Wochenpläne und Bewertungen hängen daran. Neue Rezepte einfach anhängen.

// ---------- Einkaufs-Kategorien (Reihenfolge = Reihenfolge in der Einkaufsliste) ----------
export const CATEGORIES = [
  { id: 'obst', label: 'Obst & Gemüse' },
  { id: 'kuehl', label: 'Kühlregal' },
  { id: 'fleisch', label: 'Fleisch & Fisch' },
  { id: 'brot', label: 'Brot & Backwaren' },
  { id: 'trocken', label: 'Nudeln, Reis & Getreide' },
  { id: 'konserve', label: 'Konserven & Gläser' },
  { id: 'tk', label: 'Tiefkühl' },
  { id: 'nuss', label: 'Nüsse, Saaten & Süßes' },
  { id: 'vorrat', label: 'Vorrat & Gewürze' },
];

// ---------- Zutaten ----------
// id: [Name, kcal, Protein, Kohlenhydrate, Fett, Kategorie, Emoji, Optionen]
// Optionen: pc = Gramm pro Stück, pcName = Einheit (Standard 'Stk'), ml = Flüssigkeit, pantry = meist vorrätig
const I = {
  haferflocken: ['Haferflocken', 370, 13.5, 59, 7, 'trocken', '🌾'],
  reis: ['Reis (Basmati/Vollkorn)', 350, 7.5, 77, 1, 'trocken', '🍚'],
  risottoreis: ['Risottoreis', 350, 7, 78, 0.6, 'trocken', '🍚'],
  vollkornnudeln: ['Vollkornnudeln', 350, 13, 64, 2.5, 'trocken', '🍝'],
  nudeln: ['Nudeln', 355, 12.5, 71, 1.5, 'trocken', '🍝'],
  reisnudeln: ['Reisnudeln', 360, 6, 80, 1, 'trocken', '🍜'],
  quinoa: ['Quinoa', 368, 14, 64, 6, 'trocken', '🌾'],
  couscous: ['Couscous', 360, 12.8, 72, 0.6, 'trocken', '🌾'],
  bulgur: ['Bulgur', 340, 12, 69, 1.3, 'trocken', '🌾'],
  rote_linsen: ['Rote Linsen', 340, 24, 50, 1.5, 'trocken', '🫘'],
  sojagranulat: ['Sojagranulat', 340, 48, 30, 1.5, 'trocken', '🫘'],
  gnocchi: ['Gnocchi', 140, 3.5, 30, 0.5, 'kuehl', '🥔'],
  kartoffeln: ['Kartoffeln', 77, 2, 17, 0.1, 'obst', '🥔'],
  suesskartoffel: ['Süßkartoffel', 86, 1.6, 20, 0.1, 'obst', '🍠', { pc: 300 }],
  vollkornbrot: ['Vollkornbrot', 220, 7.5, 38, 1.5, 'brot', '🍞', { pc: 50, pcName: 'Scheibe' }],
  tortilla: ['Weizen-Tortillas', 300, 8, 50, 7, 'brot', '🫓', { pc: 60 }],
  kichererbsen: ['Kichererbsen (Dose)', 120, 7, 16, 2.5, 'konserve', '🫘'],
  kidneybohnen: ['Kidneybohnen (Dose)', 105, 7.5, 14, 0.5, 'konserve', '🫘'],
  schwarze_bohnen: ['Schwarze Bohnen (Dose)', 110, 7, 15, 0.5, 'konserve', '🫘'],
  weisse_bohnen: ['Weiße Bohnen (Dose)', 100, 7, 13, 0.5, 'konserve', '🫘'],
  mais: ['Mais (Dose)', 86, 3.2, 19, 1.2, 'konserve', '🌽'],
  passierte_tomaten: ['Passierte Tomaten', 32, 1.5, 6, 0.2, 'konserve', '🍅', { ml: true }],
  gehackte_tomaten: ['Gehackte Tomaten (Dose)', 22, 1.2, 4, 0.2, 'konserve', '🍅'],
  kokosmilch: ['Kokosmilch', 180, 2, 3, 18, 'konserve', '🥥', { ml: true }],
  thunfisch: ['Thunfisch (Dose, naturell)', 110, 25, 0, 1, 'konserve', '🐟'],
  hummus: ['Hummus', 250, 7, 14, 19, 'kuehl', '🫘'],
  currypaste: ['Rote Currypaste', 120, 2, 12, 6, 'vorrat', '🌶️'],
  pesto: ['Pesto', 450, 5, 6, 45, 'konserve', '🌿'],
  edamame: ['Edamame (TK)', 120, 11, 9, 5, 'tk', '🫛'],
  erbsen: ['Erbsen (TK)', 81, 5.4, 14, 0.4, 'tk', '🫛'],
  beeren: ['Beeren (TK)', 45, 1, 9, 0.3, 'tk', '🫐'],
  tofu: ['Tofu natur', 125, 13, 1.5, 7.5, 'kuehl', '🧊'],
  raeuchertofu: ['Räuchertofu', 160, 16, 2, 10, 'kuehl', '🧊'],
  tempeh: ['Tempeh', 190, 19, 9, 11, 'kuehl', '🟫'],
  seitan: ['Seitan', 140, 25, 5, 2, 'kuehl', '🟫'],
  sojajoghurt: ['Sojajoghurt natur', 50, 4, 2.5, 2.3, 'kuehl', '🥛'],
  sojadrink: ['Sojadrink', 39, 3.3, 2.5, 1.8, 'kuehl', '🥛', { ml: true }],
  proteinpulver: ['Proteinpulver (vegan)', 380, 80, 3, 6, 'vorrat', '💪'],
  haehnchen: ['Hähnchenbrust', 110, 23, 0, 1.5, 'fleisch', '🍗'],
  putenhack: ['Putenhack', 150, 20, 0, 7.5, 'fleisch', '🥩'],
  rinderhack: ['Rinderhack (mager)', 170, 21, 0, 9.5, 'fleisch', '🥩'],
  lachs: ['Lachsfilet', 200, 20, 0, 13, 'fleisch', '🐟'],
  garnelen: ['Garnelen', 85, 19, 0, 1, 'tk', '🦐'],
  eier: ['Eier', 150, 13, 0.7, 10, 'kuehl', '🥚', { pc: 60 }],
  skyr: ['Skyr', 63, 11, 4, 0.2, 'kuehl', '🥛'],
  magerquark: ['Magerquark', 67, 12, 4, 0.3, 'kuehl', '🥛'],
  joghurt: ['Joghurt 1,5 %', 47, 4, 4.5, 1.5, 'kuehl', '🥛'],
  huettenkaese: ['Hüttenkäse', 98, 12, 3, 4.3, 'kuehl', '🧀'],
  feta: ['Feta', 260, 16, 0.7, 21, 'kuehl', '🧀'],
  parmesan: ['Parmesan', 390, 35, 0, 28, 'kuehl', '🧀'],
  milch: ['Milch 1,5 %', 47, 3.4, 4.8, 1.5, 'kuehl', '🥛', { ml: true }],
  brokkoli: ['Brokkoli', 34, 2.8, 7, 0.4, 'obst', '🥦', { pc: 400, pcName: 'Kopf' }],
  blumenkohl: ['Blumenkohl', 25, 1.9, 5, 0.3, 'obst', '🥦'],
  spinat: ['Babyspinat', 23, 2.9, 3.6, 0.4, 'obst', '🥬'],
  paprika: ['Paprika', 31, 1, 6, 0.3, 'obst', '🫑', { pc: 150 }],
  zucchini: ['Zucchini', 17, 1.2, 3, 0.3, 'obst', '🥒', { pc: 250 }],
  tomaten: ['Tomaten', 18, 0.9, 3.9, 0.2, 'obst', '🍅', { pc: 100 }],
  kirschtomaten: ['Kirschtomaten', 20, 0.9, 4, 0.2, 'obst', '🍅'],
  zwiebel: ['Zwiebeln', 40, 1.1, 9, 0.1, 'obst', '🧅', { pc: 80 }],
  rote_zwiebel: ['Rote Zwiebeln', 40, 1.1, 9, 0.1, 'obst', '🧅', { pc: 80 }],
  fruehlingszwiebel: ['Frühlingszwiebeln', 32, 1.8, 7, 0.2, 'obst', '🌱', { pc: 15 }],
  knoblauch: ['Knoblauch', 149, 6.4, 33, 0.5, 'obst', '🧄', { pc: 4, pcName: 'Zehe' }],
  ingwer: ['Ingwer', 80, 1.8, 18, 0.8, 'obst', '🫚'],
  karotten: ['Karotten', 41, 0.9, 10, 0.2, 'obst', '🥕', { pc: 80 }],
  gurke: ['Gurke', 15, 0.7, 3.6, 0.1, 'obst', '🥒', { pc: 400 }],
  salat: ['Romanasalat', 17, 1.2, 3, 0.3, 'obst', '🥬'],
  rucola: ['Rucola', 25, 2.6, 3.7, 0.7, 'obst', '🥬'],
  champignons: ['Champignons', 22, 3.1, 3.3, 0.3, 'obst', '🍄'],
  aubergine: ['Aubergine', 25, 1, 6, 0.2, 'obst', '🍆', { pc: 300 }],
  rotkohl: ['Rotkohl', 29, 1.4, 7, 0.2, 'obst', '🥬'],
  kuerbis: ['Hokkaido-Kürbis', 26, 1, 6.5, 0.1, 'obst', '🎃'],
  avocado: ['Avocado', 160, 2, 9, 15, 'obst', '🥑', { pc: 150 }],
  banane: ['Bananen', 89, 1.1, 23, 0.3, 'obst', '🍌', { pc: 120 }],
  apfel: ['Äpfel', 52, 0.3, 14, 0.2, 'obst', '🍎', { pc: 150 }],
  mango: ['Mango', 60, 0.8, 15, 0.4, 'obst', '🥭', { pc: 300 }],
  zitrone: ['Zitronen', 29, 1.1, 9, 0.3, 'obst', '🍋', { pc: 80 }],
  limette: ['Limetten', 30, 0.7, 10, 0.2, 'obst', '🍋', { pc: 60 }],
  olivenoel: ['Olivenöl', 884, 0, 0, 100, 'vorrat', '🫒', { ml: true, pantry: true }],
  rapsoel: ['Rapsöl', 884, 0, 0, 100, 'vorrat', '🫒', { ml: true, pantry: true }],
  leinoel: ['Leinöl', 884, 0, 0, 100, 'vorrat', '🫒', { ml: true }],
  erdnussbutter: ['Erdnussmus', 600, 25, 16, 50, 'nuss', '🥜'],
  mandeln: ['Mandeln', 600, 21, 22, 50, 'nuss', '🌰'],
  walnuesse: ['Walnüsse', 650, 15, 14, 65, 'nuss', '🌰'],
  kuerbiskerne: ['Kürbiskerne', 560, 30, 15, 45, 'nuss', '🌰'],
  chiasamen: ['Chiasamen', 486, 17, 42, 31, 'nuss', '⚫'],
  leinsamen: ['Leinsamen (geschrotet)', 534, 18, 29, 42, 'nuss', '🌰'],
  sesam: ['Sesam', 573, 18, 23, 50, 'nuss', '⚪', { pantry: true }],
  tahini: ['Tahini', 595, 17, 21, 54, 'nuss', '🥜'],
  datteln: ['Datteln', 280, 2.5, 75, 0.4, 'nuss', '🟤'],
  kakao: ['Backkakao', 228, 20, 58, 14, 'nuss', '🍫', { pantry: true }],
  ahornsirup: ['Ahornsirup', 260, 0, 67, 0, 'vorrat', '🍯', { pantry: true }],
  hefeflocken: ['Hefeflocken', 350, 50, 30, 5, 'vorrat', '✨', { pantry: true }],
  sojasauce: ['Sojasauce', 53, 8, 5, 0, 'vorrat', '🥢', { ml: true, pantry: true }],
  miso: ['Misopaste', 200, 12, 26, 6, 'kuehl', '🥣'],
  bruehe: ['Gemüsebrühe', 5, 0.2, 0.5, 0.2, 'vorrat', '🥣', { ml: true, pantry: true, buyAs: 'Gemüsebrühe (Pulver)' }],
  gewuerze: ['Gewürze', 0, 0, 0, 0, 'vorrat', '🧂', { pantry: true }],
  // ---------- seit 0.31 ----------
  tomatenmark: ['Tomatenmark', 80, 4, 13, 0.5, 'konserve', '🍅'],
  berglinsen: ['Berglinsen (Dose)', 110, 8, 15, 0.5, 'konserve', '🫘'],
  rote_bete: ['Rote Bete (vorgegart)', 45, 1.5, 8, 0.1, 'obst', '🟣'],
  ananas: ['Ananas', 50, 0.5, 12, 0.1, 'obst', '🍍'],
  lauch: ['Lauch', 30, 1.5, 6, 0.3, 'obst', '🥬', { pc: 200, pcName: 'Stange' }],
  polenta: ['Polenta (Maisgrieß)', 350, 8, 74, 1.5, 'trocken', '🌽'],
  erdnuesse: ['Erdnüsse (geröstet)', 590, 26, 13, 49, 'nuss', '🥜'],
  cashews: ['Cashewkerne', 580, 18, 30, 44, 'nuss', '🌰'],
  kokosraspeln: ['Kokosraspeln', 660, 6.5, 7, 63, 'nuss', '🥥'],
  pak_choi: ['Pak Choi', 13, 1.5, 2, 0.2, 'obst', '🥬'],
  oliven: ['Schwarze Oliven', 150, 1, 3, 15, 'konserve', '🫒'],
  vollkornmehl: ['Dinkel-Vollkornmehl', 340, 13, 63, 2.5, 'trocken', '🌾'],
};

export const INGREDIENTS = Object.fromEntries(Object.entries(I).map(([id, [name, kcal, p, c, f, cat, emoji, o = {}]]) =>
  [id, { id, name, kcal, p, c, f, cat, emoji, ...o }]));

// ---------- Rezepte ----------
// meals: fruehstueck | mittag | abend | snack · diet: vegan | vegetarisch | pesc | fleisch
// ing: [zutat, Gramm/ml pro Portion, optional Hinweis] · spice: Gewürze (nur Text, Vorrat)
// tags: mealprep (hält 2–3 Tage), onepot, guenstig, ohnekochen, kalt
// Alle Rezepte (auch nicht-vegane – alte Wochenpläne verweisen evtl. noch darauf). Angezeigt/geplant wird nur RECIPES.
const ALL_RECIPES = [
  // ---------- Frühstück ----------
  {
    id: 'overnight-oats-protein', name: 'Protein-Overnight-Oats mit Beeren', emoji: '🥣', hue: 265,
    meals: ['fruehstueck'], diet: 'vegan', time: 5, cuisine: 'international', tags: ['ohnekochen', 'mealprep', 'kalt'],
    ing: [['haferflocken', 70], ['sojadrink', 200], ['sojajoghurt', 100], ['proteinpulver', 20], ['chiasamen', 10], ['beeren', 100]],
    steps: ['Haferflocken, Chiasamen und Proteinpulver mischen.', 'Sojadrink und Sojajoghurt unterrühren.', 'Über Nacht abgedeckt in den Kühlschrank stellen.', 'Morgens mit den (aufgetauten) Beeren toppen.'],
  },
  {
    id: 'skyr-bowl', name: 'Skyr-Bowl mit Beeren & Walnüssen', emoji: '🫐', hue: 230,
    meals: ['fruehstueck', 'snack'], diet: 'vegetarisch', time: 5, cuisine: 'international', tags: ['ohnekochen', 'kalt'],
    ing: [['skyr', 300], ['beeren', 120], ['haferflocken', 30], ['walnuesse', 15], ['ahornsirup', 10]],
    steps: ['Skyr in eine Schale geben.', 'Beeren, Haferflocken und grob gehackte Walnüsse darüber.', 'Mit etwas Ahornsirup beträufeln.'],
  },
  {
    id: 'tofu-ruehrei', name: 'Tofu-Rührei mit Spinat auf Vollkornbrot', emoji: '🍳', hue: 48,
    meals: ['fruehstueck', 'mittag'], diet: 'vegan', time: 15, cuisine: 'international', tags: [],
    ing: [['tofu', 200], ['spinat', 50], ['tomaten', 100], ['hefeflocken', 10], ['vollkornbrot', 100], ['rapsoel', 5]],
    spice: 'Kurkuma, Salz, Pfeffer (optional Kala Namak)',
    steps: ['Tofu mit der Gabel zerdrücken.', 'Im Öl 5 Min. anbraten, mit Kurkuma, Salz und Pfeffer würzen.', 'Spinat und gewürfelte Tomaten kurz mitgaren, Hefeflocken unterrühren.', 'Auf dem Brot servieren.'],
  },
  {
    id: 'ruehrei-brot', name: 'Rührei mit Vollkornbrot & Tomate', emoji: '🍳', hue: 40,
    meals: ['fruehstueck'], diet: 'vegetarisch', time: 10, cuisine: 'deutsch', tags: ['guenstig'],
    ing: [['eier', 180, '3 Eier'], ['milch', 30], ['vollkornbrot', 100], ['tomaten', 150], ['rapsoel', 5]],
    spice: 'Salz, Pfeffer, Schnittlauch',
    steps: ['Eier mit Milch, Salz und Pfeffer verquirlen.', 'In der Pfanne bei mittlerer Hitze stocken lassen.', 'Mit Brot und Tomatenscheiben servieren.'],
  },
  {
    id: 'pb-porridge', name: 'Erdnuss-Bananen-Porridge', emoji: '🥜', hue: 30,
    meals: ['fruehstueck'], diet: 'vegan', time: 10, cuisine: 'international', tags: ['guenstig'],
    ing: [['haferflocken', 80], ['sojadrink', 250], ['banane', 120], ['erdnussbutter', 20], ['proteinpulver', 15]],
    spice: 'Zimt, Prise Salz',
    steps: ['Haferflocken mit Sojadrink aufkochen und 3–4 Min. köcheln.', 'Vom Herd nehmen, Proteinpulver einrühren.', 'Mit Bananenscheiben, Erdnussmus und Zimt toppen.'],
  },
  {
    id: 'quark-apfel', name: 'Quark-Apfel-Zimt-Bowl', emoji: '🍎', hue: 5,
    meals: ['fruehstueck', 'snack'], diet: 'vegetarisch', time: 5, cuisine: 'deutsch', tags: ['ohnekochen', 'guenstig', 'kalt'],
    ing: [['magerquark', 250], ['apfel', 150], ['haferflocken', 30], ['mandeln', 15]],
    spice: 'Zimt',
    steps: ['Quark mit einem Schuss Wasser cremig rühren.', 'Apfel würfeln und mit Haferflocken unterheben.', 'Mit gehackten Mandeln und Zimt bestreuen.'],
  },
  {
    id: 'protein-pancakes', name: 'Protein-Pancakes mit Beeren', emoji: '🥞', hue: 35,
    meals: ['fruehstueck'], diet: 'vegetarisch', time: 20, cuisine: 'international', tags: [],
    ing: [['haferflocken', 60], ['eier', 120, '2 Eier'], ['banane', 120], ['magerquark', 100], ['beeren', 80], ['rapsoel', 5]],
    spice: 'Backpulver (1 TL), Zimt',
    steps: ['Haferflocken, Eier, Banane, Quark und Backpulver pürieren.', 'In wenig Öl kleine Pancakes von beiden Seiten goldbraun backen.', 'Mit warmen Beeren servieren.'],
  },
  {
    id: 'smoothie-bowl', name: 'Mango-Spinat-Smoothie-Bowl', emoji: '🥭', hue: 85,
    meals: ['fruehstueck', 'snack'], diet: 'vegan', time: 5, cuisine: 'international', tags: ['ohnekochen', 'kalt'],
    ing: [['mango', 150], ['banane', 100], ['spinat', 40], ['sojajoghurt', 150], ['proteinpulver', 25], ['leinsamen', 10]],
    steps: ['Mango, Banane, Spinat, Sojajoghurt und Proteinpulver cremig mixen.', 'In eine Schale füllen.', 'Mit Leinsamen bestreuen.'],
  },
  {
    id: 'avocado-toast', name: 'Avocado-Kichererbsen-Toast', emoji: '🥑', hue: 95,
    meals: ['fruehstueck', 'mittag'], diet: 'vegan', time: 10, cuisine: 'international', tags: ['ohnekochen'],
    ing: [['vollkornbrot', 100], ['avocado', 75], ['kichererbsen', 80], ['zitrone', 10], ['kirschtomaten', 80]],
    spice: 'Chiliflocken, Salz, Pfeffer',
    steps: ['Avocado und Kichererbsen mit Zitronensaft grob zerdrücken.', 'Mit Salz, Pfeffer und Chili abschmecken.', 'Auf geröstetes Brot streichen, halbierte Tomaten darauf.'],
  },
  {
    id: 'chia-pudding', name: 'Kokos-Chia-Pudding mit Mango', emoji: '🥥', hue: 50,
    meals: ['fruehstueck', 'snack'], diet: 'vegan', time: 5, cuisine: 'international', tags: ['ohnekochen', 'mealprep', 'kalt'],
    ing: [['chiasamen', 25], ['sojadrink', 180], ['kokosmilch', 20], ['sojajoghurt', 60], ['mango', 80]],
    steps: ['Chiasamen mit Sojadrink und Kokosmilch verrühren.', 'Nach 10 Min. nochmal umrühren, über Nacht quellen lassen.', 'Mit Sojajoghurt und Mangowürfeln servieren.'],
  },

  // ---------- Mittag & Abend ----------
  {
    id: 'linsen-dal', name: 'Linsen-Dal mit Spinat & Reis', emoji: '🍛', hue: 38,
    meals: ['mittag', 'abend'], diet: 'vegan', time: 30, cuisine: 'indisch', tags: ['mealprep', 'onepot', 'guenstig'],
    ing: [['rote_linsen', 80], ['reis', 60], ['kokosmilch', 50], ['passierte_tomaten', 150], ['spinat', 80], ['zwiebel', 80], ['knoblauch', 8], ['ingwer', 10], ['bruehe', 250], ['rapsoel', 5]],
    spice: 'Curry, Kurkuma, Kreuzkümmel, Salz',
    steps: ['Reis nach Packung kochen.', 'Zwiebel, Knoblauch und Ingwer im Öl anschwitzen, Gewürze kurz mitrösten.', 'Linsen, Tomaten, Brühe und Kokosmilch zugeben, 15 Min. köcheln.', 'Spinat unterrühren, abschmecken und mit Reis servieren.'],
  },
  {
    id: 'chili-sin-carne', name: 'Chili sin Carne mit Reis', emoji: '🌶️', hue: 8,
    meals: ['mittag', 'abend'], diet: 'vegan', time: 35, cuisine: 'mexikanisch', tags: ['mealprep', 'onepot', 'guenstig'],
    ing: [['sojagranulat', 40], ['kidneybohnen', 120], ['mais', 60], ['gehackte_tomaten', 200], ['paprika', 150], ['zwiebel', 80], ['knoblauch', 8], ['reis', 60], ['rapsoel', 5]],
    spice: 'Paprikapulver, Kreuzkümmel, Chili, Salz',
    steps: ['Sojagranulat 10 Min. in heißer Brühe/Wasser einweichen, ausdrücken.', 'Zwiebel, Knoblauch und Granulat anbraten, Gewürze zugeben.', 'Paprika, Tomaten, Bohnen und Mais zugeben, 20 Min. köcheln.', 'Mit Reis servieren.'],
  },
  {
    id: 'chili-con-carne', name: 'Chili con Carne mit Reis', emoji: '🌶️', hue: 2,
    meals: ['mittag', 'abend'], diet: 'fleisch', time: 35, cuisine: 'mexikanisch', tags: ['mealprep', 'onepot'],
    ing: [['rinderhack', 150], ['kidneybohnen', 120], ['mais', 60], ['gehackte_tomaten', 200], ['paprika', 150], ['zwiebel', 80], ['knoblauch', 8], ['reis', 60]],
    spice: 'Paprikapulver, Kreuzkümmel, Chili, Salz',
    steps: ['Hack krümelig anbraten, Zwiebel und Knoblauch mitbraten.', 'Gewürze, Paprika, Tomaten, Bohnen und Mais zugeben.', '20 Min. köcheln, mit Reis servieren.'],
  },
  {
    id: 'tofu-brokkoli', name: 'Knuspertofu mit Brokkoli & Reis', emoji: '🥦', hue: 120,
    meals: ['mittag', 'abend'], diet: 'vegan', time: 25, cuisine: 'asiatisch', tags: [],
    ing: [['tofu', 200], ['brokkoli', 200], ['paprika', 100], ['reis', 75], ['sojasauce', 20], ['ingwer', 10], ['knoblauch', 8], ['sesam', 5], ['rapsoel', 10]],
    spice: 'Speisestärke (1 EL), Chili',
    steps: ['Reis kochen.', 'Tofu würfeln, in Stärke wenden und im Öl knusprig braten.', 'Brokkoli, Paprika, Knoblauch und Ingwer 5 Min. mitbraten.', 'Mit Sojasauce ablöschen, mit Sesam bestreuen.'],
  },
  {
    id: 'haehnchen-pfanne', name: 'Hähnchen-Gemüse-Pfanne mit Reis', emoji: '🍗', hue: 28,
    meals: ['mittag', 'abend'], diet: 'fleisch', time: 25, cuisine: 'asiatisch', tags: ['mealprep'],
    ing: [['haehnchen', 180], ['paprika', 150], ['zucchini', 150], ['reis', 75], ['sojasauce', 15], ['knoblauch', 4], ['rapsoel', 10]],
    spice: 'Paprikapulver, Pfeffer',
    steps: ['Reis kochen.', 'Hähnchen in Streifen schneiden und scharf anbraten.', 'Gemüse zugeben und 6–8 Min. braten.', 'Mit Sojasauce und Gewürzen abschmecken.'],
  },
  {
    id: 'linsen-bolognese', name: 'Vollkornpasta mit Linsen-Bolognese', emoji: '🍝', hue: 12,
    meals: ['mittag', 'abend'], diet: 'vegan', time: 30, cuisine: 'italienisch', tags: ['mealprep', 'guenstig'],
    ing: [['vollkornnudeln', 100], ['rote_linsen', 50], ['passierte_tomaten', 250], ['karotten', 80], ['zwiebel', 80], ['knoblauch', 8], ['olivenoel', 10], ['hefeflocken', 10]],
    spice: 'Oregano, Basilikum, Salz, Pfeffer',
    steps: ['Zwiebel, Karotte und Knoblauch fein würfeln und im Öl anschwitzen.', 'Linsen und Tomaten mit 150 ml Wasser zugeben, 15 Min. köcheln.', 'Nudeln kochen.', 'Sauce würzen, mit Hefeflocken über die Pasta geben.'],
  },
  {
    id: 'pasta-putenhack', name: 'Pasta mit Putenhack-Zucchini-Sauce', emoji: '🍝', hue: 18,
    meals: ['mittag', 'abend'], diet: 'fleisch', time: 25, cuisine: 'italienisch', tags: ['mealprep'],
    ing: [['nudeln', 100], ['putenhack', 150], ['passierte_tomaten', 250], ['zwiebel', 80], ['zucchini', 150], ['parmesan', 15], ['olivenoel', 5]],
    spice: 'Oregano, Salz, Pfeffer',
    steps: ['Nudeln kochen.', 'Putenhack mit Zwiebel anbraten, Zucchini zugeben.', 'Tomaten zugeben, 10 Min. köcheln, würzen.', 'Mit Parmesan servieren.'],
  },
  {
    id: 'kichererbsen-curry', name: 'Kichererbsen-Süßkartoffel-Curry', emoji: '🍛', hue: 25,
    meals: ['mittag', 'abend'], diet: 'vegan', time: 35, cuisine: 'indisch', tags: ['mealprep', 'onepot'],
    ing: [['kichererbsen', 150], ['suesskartoffel', 200], ['kokosmilch', 80], ['gehackte_tomaten', 200], ['spinat', 60], ['zwiebel', 80], ['currypaste', 20], ['reis', 50]],
    steps: ['Reis kochen.', 'Zwiebel anschwitzen, Currypaste kurz mitrösten.', 'Süßkartoffelwürfel, Tomaten und Kokosmilch zugeben, 20 Min. köcheln.', 'Kichererbsen und Spinat unterheben, 5 Min. ziehen lassen.'],
  },
  {
    id: 'lachs-ofenkartoffeln', name: 'Lachs mit Ofenkartoffeln & Brokkoli', emoji: '🐟', hue: 15,
    meals: ['abend'], diet: 'pesc', time: 35, cuisine: 'deutsch', tags: [],
    ing: [['lachs', 150], ['kartoffeln', 300], ['brokkoli', 200], ['olivenoel', 10], ['zitrone', 20]],
    spice: 'Rosmarin, Salz, Pfeffer',
    steps: ['Kartoffeln vierteln, mit Öl und Gewürzen 25 Min. bei 200 °C backen.', 'Brokkoli und Lachs für die letzten 12–15 Min. aufs Blech legen.', 'Mit Zitrone beträufeln.'],
  },
  {
    id: 'ofengemuese-tempeh', name: 'Ofengemüse mit Tempeh & Tahini', emoji: '🫑', hue: 32,
    meals: ['mittag', 'abend'], diet: 'vegan', time: 35, cuisine: 'mediterran', tags: ['mealprep'],
    ing: [['tempeh', 150], ['suesskartoffel', 200], ['paprika', 150], ['rote_zwiebel', 80], ['zucchini', 150], ['tahini', 20], ['olivenoel', 10], ['zitrone', 15]],
    spice: 'Paprikapulver, Kreuzkümmel, Salz',
    steps: ['Gemüse und Tempeh würfeln, mit Öl und Gewürzen mischen.', '25–30 Min. bei 200 °C backen.', 'Tahini mit Zitronensaft und Wasser zu einer Sauce rühren und darübergeben.'],
  },
  {
    id: 'buddha-bowl', name: 'Buddha-Bowl mit Quinoa & Kichererbsen', emoji: '🥗', hue: 140,
    meals: ['mittag', 'abend'], diet: 'vegan', time: 25, cuisine: 'international', tags: ['mealprep', 'kalt'],
    ing: [['quinoa', 70], ['kichererbsen', 120], ['rotkohl', 80], ['karotten', 80], ['avocado', 60], ['spinat', 30], ['tahini', 15], ['zitrone', 10]],
    spice: 'Paprikapulver, Salz',
    steps: ['Quinoa kochen.', 'Kichererbsen mit Paprikapulver in der Pfanne rösten.', 'Rotkohl fein hobeln, Karotte raspeln, Avocado in Scheiben.', 'Alles in einer Schale anrichten, Tahini-Zitronen-Dressing darüber.'],
  },
  {
    id: 'thunfisch-salat', name: 'Thunfisch-Bohnen-Salat', emoji: '🐟', hue: 200,
    meals: ['mittag', 'abend'], diet: 'pesc', time: 10, cuisine: 'mediterran', tags: ['ohnekochen', 'kalt', 'guenstig'],
    ing: [['thunfisch', 130], ['kidneybohnen', 120], ['mais', 60], ['rote_zwiebel', 40], ['paprika', 100], ['olivenoel', 10], ['zitrone', 15], ['vollkornbrot', 60]],
    spice: 'Salz, Pfeffer, Petersilie',
    steps: ['Bohnen und Mais abspülen.', 'Paprika und Zwiebel würfeln.', 'Alles mit Thunfisch, Öl, Zitrone und Gewürzen mischen.', 'Mit Brot servieren.'],
  },
  {
    id: 'griech-couscous', name: 'Griechischer Couscous-Salat mit Feta', emoji: '🥗', hue: 60,
    meals: ['mittag', 'abend'], diet: 'vegetarisch', time: 15, cuisine: 'mediterran', tags: ['mealprep', 'kalt'],
    ing: [['couscous', 70], ['gurke', 150], ['tomaten', 150], ['rote_zwiebel', 40], ['feta', 60], ['kichererbsen', 80], ['olivenoel', 10], ['zitrone', 15]],
    spice: 'Oregano, Minze, Salz',
    steps: ['Couscous mit kochendem Wasser übergießen, 5 Min. quellen lassen.', 'Gemüse würfeln, Kichererbsen abspülen.', 'Alles mischen, Feta darüberbröseln, mit Öl und Zitrone anmachen.'],
  },
  {
    id: 'seitan-gyros', name: 'Seitan-Gyros-Wrap mit Soja-Tzatziki', emoji: '🌯', hue: 22,
    meals: ['mittag', 'abend'], diet: 'vegan', time: 20, cuisine: 'mediterran', tags: [],
    ing: [['seitan', 150], ['tortilla', 120, '2 Wraps'], ['sojajoghurt', 80], ['gurke', 80], ['knoblauch', 4], ['tomaten', 100], ['salat', 40], ['rote_zwiebel', 30], ['rapsoel', 5]],
    spice: 'Gyros-Gewürz oder Paprika, Oregano, Knoblauch',
    steps: ['Seitan in Streifen schneiden und mit Gyros-Gewürz knusprig braten.', 'Gurke raspeln, mit Sojajoghurt und Knoblauch zu Tzatziki rühren.', 'Wraps mit Salat, Tomate, Zwiebel, Seitan und Tzatziki füllen.'],
  },
  {
    id: 'haehnchen-wrap', name: 'Hähnchen-Hummus-Wrap', emoji: '🌯', hue: 30,
    meals: ['mittag', 'abend'], diet: 'fleisch', time: 20, cuisine: 'mediterran', tags: [],
    ing: [['haehnchen', 150], ['tortilla', 120, '2 Wraps'], ['hummus', 50], ['salat', 40], ['tomaten', 100], ['gurke', 80], ['rapsoel', 5]],
    spice: 'Paprikapulver, Salz, Pfeffer',
    steps: ['Hähnchen würzen und durchbraten, in Streifen schneiden.', 'Wraps mit Hummus bestreichen.', 'Mit Salat, Tomate, Gurke und Hähnchen füllen und einrollen.'],
  },
  {
    id: 'linsensuppe', name: 'Orientalische Rote-Linsen-Suppe', emoji: '🍲', hue: 24,
    meals: ['mittag', 'abend'], diet: 'vegan', time: 30, cuisine: 'orientalisch', tags: ['mealprep', 'onepot', 'guenstig'],
    ing: [['rote_linsen', 90], ['karotten', 120], ['zwiebel', 80], ['kartoffeln', 100], ['bruehe', 500], ['zitrone', 15], ['vollkornbrot', 60], ['rapsoel', 5]],
    spice: 'Kreuzkümmel, Paprikapulver, Salz',
    steps: ['Zwiebel, Karotten und Kartoffeln würfeln und anschwitzen.', 'Linsen, Gewürze und Brühe zugeben, 20 Min. köcheln.', 'Pürieren, mit Zitrone abschmecken, mit Brot servieren.'],
  },
  {
    id: 'shakshuka', name: 'Shakshuka mit Kichererbsen & Feta', emoji: '🍅', hue: 4,
    meals: ['fruehstueck', 'mittag', 'abend'], diet: 'vegetarisch', time: 25, cuisine: 'orientalisch', tags: ['onepot'],
    ing: [['eier', 180, '3 Eier'], ['gehackte_tomaten', 300], ['paprika', 150], ['zwiebel', 80], ['kichererbsen', 100], ['feta', 30], ['vollkornbrot', 80], ['olivenoel', 5]],
    spice: 'Kreuzkümmel, Paprikapulver, Chili',
    steps: ['Zwiebel und Paprika anbraten, Gewürze zugeben.', 'Tomaten und Kichererbsen zugeben, 10 Min. köcheln.', 'Mulden formen, Eier hineinschlagen, abgedeckt stocken lassen.', 'Mit Feta und Brot servieren.'],
  },
  {
    id: 'gnocchi-spinat', name: 'Gnocchi-Pfanne mit Spinat & weißen Bohnen', emoji: '🥔', hue: 75,
    meals: ['mittag', 'abend'], diet: 'vegan', time: 15, cuisine: 'italienisch', tags: [],
    ing: [['gnocchi', 250], ['weisse_bohnen', 120], ['spinat', 100], ['kirschtomaten', 150], ['knoblauch', 8], ['olivenoel', 10], ['hefeflocken', 10]],
    spice: 'Salz, Pfeffer, Chiliflocken',
    steps: ['Gnocchi im Öl goldbraun braten.', 'Knoblauch, Tomaten und Bohnen zugeben, 3 Min. braten.', 'Spinat zusammenfallen lassen, mit Hefeflocken und Gewürzen abschmecken.'],
  },
  {
    id: 'erdnuss-tofu-nudeln', name: 'Erdnuss-Tofu mit Reisnudeln', emoji: '🥜', hue: 34,
    meals: ['mittag', 'abend'], diet: 'vegan', time: 25, cuisine: 'asiatisch', tags: [],
    ing: [['tofu', 200], ['reisnudeln', 80], ['brokkoli', 150], ['karotten', 80], ['erdnussbutter', 25], ['sojasauce', 20], ['limette', 20], ['ingwer', 10], ['rapsoel', 5]],
    spice: 'Chili, Knoblauch',
    steps: ['Reisnudeln nach Packung einweichen.', 'Tofu würfeln und anbraten, Gemüse zugeben.', 'Erdnussmus mit Sojasauce, Limette, Ingwer und etwas Wasser verrühren.', 'Nudeln und Sauce unterheben.'],
  },
  {
    id: 'garnelen-pasta', name: 'Garnelen-Zucchini-Pasta', emoji: '🍤', hue: 10,
    meals: ['abend'], diet: 'pesc', time: 20, cuisine: 'italienisch', tags: [],
    ing: [['garnelen', 180], ['vollkornnudeln', 90], ['zucchini', 200], ['kirschtomaten', 150], ['knoblauch', 8], ['olivenoel', 10], ['zitrone', 15]],
    spice: 'Chili, Petersilie, Salz',
    steps: ['Nudeln kochen.', 'Garnelen mit Knoblauch und Chili im Öl braten.', 'Zucchini und Tomaten 4 Min. mitbraten.', 'Mit Nudeln und Zitrone vermengen.'],
  },
  {
    id: 'burrito-bowl', name: 'Burrito-Bowl mit schwarzen Bohnen', emoji: '🌮', hue: 45,
    meals: ['mittag', 'abend'], diet: 'vegan', time: 25, cuisine: 'mexikanisch', tags: ['mealprep'],
    ing: [['reis', 70], ['schwarze_bohnen', 150], ['mais', 60], ['paprika', 100], ['avocado', 60], ['tomaten', 100], ['limette', 15], ['sojajoghurt', 50]],
    spice: 'Kreuzkümmel, Paprikapulver, Koriander',
    steps: ['Reis kochen, mit Limettensaft mischen.', 'Bohnen mit Kreuzkümmel erwärmen, Paprika anbraten.', 'Alles mit Mais, Tomate und Avocado in einer Schale anrichten.', 'Einen Klecks Sojajoghurt darauf.'],
  },
  {
    id: 'ofen-suesskartoffel', name: 'Ofen-Süßkartoffel mit Hüttenkäse & Bohnen', emoji: '🍠', hue: 20,
    meals: ['mittag', 'abend'], diet: 'vegetarisch', time: 45, cuisine: 'international', tags: ['guenstig'],
    ing: [['suesskartoffel', 350], ['huettenkaese', 200], ['schwarze_bohnen', 100], ['fruehlingszwiebel', 15]],
    spice: 'Paprikapulver, Salz, Pfeffer',
    steps: ['Süßkartoffel einstechen und ca. 40 Min. bei 200 °C backen.', 'Aufschneiden, Bohnen erwärmen.', 'Mit Hüttenkäse, Bohnen und Frühlingszwiebeln füllen.'],
  },
  {
    id: 'kuerbissuppe', name: 'Kürbis-Kokos-Suppe mit Linsen', emoji: '🎃', hue: 28,
    meals: ['mittag', 'abend'], diet: 'vegan', time: 30, cuisine: 'international', tags: ['mealprep', 'onepot', 'guenstig'],
    ing: [['kuerbis', 400], ['rote_linsen', 50], ['kokosmilch', 80], ['zwiebel', 80], ['ingwer', 10], ['bruehe', 400], ['kuerbiskerne', 15]],
    spice: 'Curry, Salz, Pfeffer',
    steps: ['Kürbis (mit Schale) und Zwiebel würfeln, anschwitzen.', 'Linsen, Ingwer, Brühe und Curry zugeben, 20 Min. köcheln.', 'Kokosmilch zugeben, pürieren.', 'Mit gerösteten Kürbiskernen servieren.'],
  },
  {
    id: 'edamame-nudelsalat', name: 'Edamame-Nudelsalat mit Erdnussdressing', emoji: '🫛', hue: 110,
    meals: ['mittag', 'abend'], diet: 'vegan', time: 20, cuisine: 'asiatisch', tags: ['mealprep', 'kalt'],
    ing: [['vollkornnudeln', 80], ['edamame', 150], ['karotten', 80], ['rotkohl', 80], ['fruehlingszwiebel', 15], ['erdnussbutter', 20], ['sojasauce', 15], ['limette', 15]],
    steps: ['Nudeln kochen, Edamame die letzten 3 Min. mitkochen, kalt abschrecken.', 'Karotte raspeln, Rotkohl fein schneiden.', 'Erdnussmus mit Sojasauce, Limette und Wasser verrühren.', 'Alles mischen.'],
  },
  {
    id: 'pilzrisotto', name: 'Pilz-Erbsen-Risotto', emoji: '🍄', hue: 42,
    meals: ['abend'], diet: 'vegan', time: 35, cuisine: 'italienisch', tags: ['onepot'],
    ing: [['risottoreis', 80], ['champignons', 200], ['erbsen', 100], ['zwiebel', 60], ['bruehe', 400], ['hefeflocken', 15], ['olivenoel', 10]],
    spice: 'Salz, Pfeffer, Thymian',
    steps: ['Zwiebel und Pilze im Öl anbraten.', 'Reis zugeben, glasig dünsten.', 'Nach und nach heiße Brühe zugeben und rühren (ca. 20 Min.).', 'Erbsen und Hefeflocken unterrühren.'],
  },
  {
    id: 'haehnchen-bulgur', name: 'Mediterrane Hähnchen-Bulgur-Bowl', emoji: '🍗', hue: 55,
    meals: ['mittag', 'abend'], diet: 'fleisch', time: 25, cuisine: 'mediterran', tags: ['mealprep'],
    ing: [['haehnchen', 160], ['bulgur', 70], ['gurke', 100], ['tomaten', 100], ['rote_zwiebel', 30], ['joghurt', 60], ['feta', 30], ['zitrone', 10], ['olivenoel', 5]],
    spice: 'Oregano, Knoblauch, Minze',
    steps: ['Bulgur kochen.', 'Hähnchen mit Oregano braten.', 'Gemüse würfeln, Joghurt mit Knoblauch und Minze verrühren.', 'In einer Bowl anrichten, Feta darüber.'],
  },
  {
    id: 'raeuchertofu-kartoffeln', name: 'Räuchertofu-Bratkartoffeln mit Spinat', emoji: '🥔', hue: 36,
    meals: ['mittag', 'abend'], diet: 'vegan', time: 30, cuisine: 'deutsch', tags: ['guenstig'],
    ing: [['raeuchertofu', 175], ['kartoffeln', 300], ['paprika', 100], ['zwiebel', 80], ['spinat', 60], ['rapsoel', 10]],
    spice: 'Majoran, Paprikapulver, Salz',
    steps: ['Kartoffeln kochen (oder Reste vom Vortag nehmen), in Scheiben schneiden.', 'Im Öl knusprig braten, Zwiebel und Räuchertofu zugeben.', 'Paprika und Spinat kurz mitbraten, würzen.'],
  },
  {
    id: 'gefuellte-paprika', name: 'Gefüllte Paprika mit Quinoa & Bohnen', emoji: '🫑', hue: 0,
    meals: ['abend'], diet: 'vegan', time: 45, cuisine: 'mexikanisch', tags: ['mealprep'],
    ing: [['paprika', 300, '2 Paprika'], ['quinoa', 60], ['kidneybohnen', 100], ['mais', 50], ['passierte_tomaten', 150], ['hefeflocken', 10]],
    spice: 'Kreuzkümmel, Paprikapulver, Salz',
    steps: ['Quinoa kochen und mit Bohnen, Mais und Gewürzen mischen.', 'Paprika halbieren, entkernen und füllen.', 'In eine Form mit den Tomaten setzen, 25 Min. bei 200 °C backen.', 'Mit Hefeflocken bestreuen.'],
  },
  {
    id: 'kartoffel-quark', name: 'Pellkartoffeln mit Kräuterquark & Leinöl', emoji: '🥔', hue: 70,
    meals: ['mittag', 'abend'], diet: 'vegetarisch', time: 25, cuisine: 'deutsch', tags: ['guenstig'],
    ing: [['kartoffeln', 350], ['magerquark', 250], ['leinoel', 10], ['gurke', 100], ['fruehlingszwiebel', 15]],
    spice: 'Schnittlauch, Petersilie, Salz, Pfeffer',
    steps: ['Kartoffeln 20 Min. kochen.', 'Quark mit Wasser, Kräutern und Gewürzen cremig rühren.', 'Mit Gurkenscheiben servieren, Leinöl über den Quark.'],
  },
  {
    id: 'miso-nudelsuppe', name: 'Miso-Nudelsuppe mit Tofu', emoji: '🍜', hue: 90,
    meals: ['mittag', 'abend'], diet: 'vegan', time: 20, cuisine: 'asiatisch', tags: ['onepot'],
    ing: [['reisnudeln', 70], ['tofu', 150], ['brokkoli', 100], ['champignons', 100], ['miso', 20], ['ingwer', 10], ['fruehlingszwiebel', 15], ['bruehe', 500]],
    steps: ['Brühe mit Ingwer aufkochen, Pilze und Brokkoli 4 Min. garen.', 'Nudeln und Tofuwürfel zugeben, 3 Min. ziehen lassen.', 'Vom Herd nehmen, Miso einrühren (nicht mehr kochen).', 'Mit Frühlingszwiebeln servieren.'],
  },
  {
    id: 'tempeh-bowl', name: 'Teriyaki-Tempeh-Bowl', emoji: '🍱', hue: 15,
    meals: ['mittag', 'abend'], diet: 'vegan', time: 25, cuisine: 'asiatisch', tags: ['mealprep'],
    ing: [['tempeh', 150], ['reis', 70], ['edamame', 80], ['karotten', 80], ['gurke', 80], ['sojasauce', 20], ['ahornsirup', 10], ['ingwer', 5], ['sesam', 5], ['rapsoel', 5]],
    steps: ['Reis kochen.', 'Tempeh in Scheiben braten.', 'Sojasauce, Ahornsirup und Ingwer zugeben und einkochen lassen.', 'Mit Edamame, Karotte und Gurke anrichten, Sesam darüber.'],
  },
  {
    id: 'aubergine-curry', name: 'Auberginen-Linsen-Curry', emoji: '🍆', hue: 280,
    meals: ['abend'], diet: 'vegan', time: 35, cuisine: 'indisch', tags: ['mealprep', 'onepot', 'guenstig'],
    ing: [['aubergine', 200], ['rote_linsen', 60], ['gehackte_tomaten', 200], ['kokosmilch', 60], ['zwiebel', 80], ['knoblauch', 8], ['reis', 60], ['rapsoel', 10]],
    spice: 'Garam Masala, Kurkuma, Salz',
    steps: ['Reis kochen.', 'Aubergine würfeln und im Öl anbraten, Zwiebel und Knoblauch zugeben.', 'Gewürze, Linsen, Tomaten, Kokosmilch und 150 ml Wasser zugeben.', '20 Min. köcheln.'],
  },
  {
    id: 'blumenkohl-bowl', name: 'Geröstete Blumenkohl-Bowl mit Hummus', emoji: '🥦', hue: 160,
    meals: ['mittag', 'abend'], diet: 'vegan', time: 30, cuisine: 'orientalisch', tags: ['mealprep'],
    ing: [['blumenkohl', 300], ['kichererbsen', 120], ['bulgur', 60], ['hummus', 60], ['rucola', 30], ['olivenoel', 10], ['zitrone', 10]],
    spice: 'Kreuzkümmel, Paprikapulver, Salz',
    steps: ['Blumenkohl in Röschen mit Kichererbsen, Öl und Gewürzen 25 Min. bei 210 °C rösten.', 'Bulgur kochen.', 'Mit Rucola und Hummus anrichten, Zitrone darüber.'],
  },

  // ---------- Heißluftfritteuse ----------
  {
    id: 'af-suesskartoffel-tofu', name: 'Süßkartoffel-Pommes mit Knuspertofu & Knoblauch-Dip', emoji: '🍟', hue: 22,
    meals: ['mittag', 'abend'], diet: 'vegan', time: 30, cuisine: 'international', tags: [],
    ing: [['suesskartoffel', 300], ['tofu', 200], ['sojajoghurt', 100], ['knoblauch', 4], ['rapsoel', 10]],
    spice: 'Paprikapulver (geräuchert), Speisestärke (1 EL), Salz, Pfeffer',
    steps: ['Süßkartoffel in Stifte schneiden, mit der Hälfte des Öls und Paprika mischen.', 'Tofu würfeln, mit Stärke, Salz und restlichem Öl mischen.', 'Pommes 18–20 Min. bei 200 °C in der Heißluftfritteuse, nach 10 Min. schütteln; Tofu die letzten 10 Min. dazugeben.', 'Sojajoghurt mit gepresstem Knoblauch und Salz verrühren.'],
  },
  {
    id: 'af-falafel-bowl', name: 'Falafel-Bowl aus der Heißluftfritteuse', emoji: '🧆', hue: 70,
    meals: ['mittag', 'abend'], diet: 'vegan', time: 35, cuisine: 'orientalisch', tags: ['mealprep'],
    ing: [['kichererbsen', 200], ['haferflocken', 20], ['zwiebel', 40], ['knoblauch', 4], ['bulgur', 60], ['gurke', 100], ['tomaten', 100], ['tahini', 15], ['zitrone', 10]],
    spice: 'Kreuzkümmel, Koriander, Petersilie, Salz',
    steps: ['Kichererbsen, Haferflocken, Zwiebel, Knoblauch, Kräuter und Gewürze im Mixer grob pürieren.', '8 kleine Bällchen formen, leicht flach drücken, mit wenig Öl besprühen.', '14–16 Min. bei 190 °C in der Heißluftfritteuse, nach der Hälfte wenden.', 'Bulgur kochen, mit Gurke und Tomate anrichten, Tahini-Zitronen-Sauce darüber.'],
  },
  {
    id: 'af-haehnchen-kartoffeln', name: 'Knusper-Hähnchen mit Kartoffeln & Gemüse', emoji: '🍗', hue: 35,
    meals: ['mittag', 'abend'], diet: 'fleisch', time: 30, cuisine: 'deutsch', tags: [],
    ing: [['haehnchen', 180], ['kartoffeln', 250], ['zucchini', 150], ['paprika', 150], ['rapsoel', 10]],
    spice: 'Paprikapulver, Knoblauchpulver, Rosmarin, Salz',
    steps: ['Kartoffeln würfeln, mit der Hälfte des Öls und Gewürzen mischen, 10 Min. bei 200 °C vorgaren.', 'Hähnchen und Gemüse würzen, dazugeben.', 'Weitere 12–15 Min. garen, zwischendurch schütteln, bis das Hähnchen durch ist.'],
  },
  {
    id: 'af-lachs-brokkoli', name: 'Zitronen-Lachs mit Brokkoli & Drillingen', emoji: '🐟', hue: 195,
    meals: ['abend'], diet: 'pesc', time: 25, cuisine: 'mediterran', tags: [],
    ing: [['lachs', 150], ['brokkoli', 200], ['kartoffeln', 250], ['zitrone', 15], ['olivenoel', 5]],
    spice: 'Dill, Knoblauch, Salz, Pfeffer',
    steps: ['Halbierte Kartoffeln mit Öl und Salz 12 Min. bei 200 °C garen.', 'Lachs mit Zitrone und Dill würzen, mit dem Brokkoli dazulegen.', '10–12 Min. bei 180 °C fertig garen.'],
  },
  {
    id: 'af-blumenkohl-wings', name: 'Blumenkohl-Wings mit Hummus & Couscous', emoji: '🥦', hue: 45,
    meals: ['mittag', 'abend'], diet: 'vegan', time: 30, cuisine: 'international', tags: [],
    ing: [['blumenkohl', 300], ['sojadrink', 50], ['haferflocken', 30], ['kichererbsen', 100], ['hummus', 50], ['couscous', 60]],
    spice: 'Paprikapulver, Knoblauchpulver, Chili, Salz',
    steps: ['Haferflocken fein mahlen und mit Gewürzen mischen.', 'Blumenkohlröschen durch den Sojadrink ziehen und in der Mischung wälzen.', 'Mit den Kichererbsen 16–18 Min. bei 200 °C in der Heißluftfritteuse, nach der Hälfte schütteln.', 'Couscous mit kochendem Wasser quellen lassen, mit Hummus servieren.'],
  },
  {
    id: 'af-kichererbsen-snack', name: 'Knusper-Kichererbsen', emoji: '🫘', hue: 38,
    meals: ['snack'], diet: 'vegan', time: 15, cuisine: 'international', tags: ['guenstig', 'mealprep'],
    ing: [['kichererbsen', 150], ['rapsoel', 5]],
    spice: 'Paprikapulver, Salz (oder Zimt & Ahornsirup für süß)',
    steps: ['Kichererbsen abspülen und gut trocken tupfen.', 'Mit Öl und Gewürzen mischen.', '12–15 Min. bei 200 °C in der Heißluftfritteuse, mehrmals schütteln.'],
  },

  // ---------- Snacks & Desserts ----------
  {
    id: 'protein-shake', name: 'Schoko-Bananen-Proteinshake', emoji: '🥤', hue: 25,
    meals: ['snack'], diet: 'vegan', time: 3, cuisine: 'international', tags: ['ohnekochen', 'kalt'],
    ing: [['sojadrink', 300], ['proteinpulver', 30], ['banane', 120], ['kakao', 5]],
    steps: ['Alles im Mixer oder Shaker kräftig mixen.'],
  },
  {
    id: 'hummus-sticks', name: 'Hummus mit Gemüsesticks', emoji: '🥕', hue: 30,
    meals: ['snack'], diet: 'vegan', time: 5, cuisine: 'orientalisch', tags: ['ohnekochen', 'kalt'],
    ing: [['hummus', 100], ['karotten', 100], ['paprika', 100], ['gurke', 100]],
    steps: ['Gemüse in Sticks schneiden.', 'Mit Hummus dippen.'],
  },
  {
    id: 'schoko-quark', name: 'Schoko-Quark-Creme mit Beeren', emoji: '🍫', hue: 20,
    meals: ['snack'], diet: 'vegetarisch', time: 5, cuisine: 'deutsch', tags: ['ohnekochen', 'kalt'],
    ing: [['magerquark', 250], ['kakao', 10], ['ahornsirup', 10], ['beeren', 60]],
    steps: ['Quark mit Kakao, Ahornsirup und einem Schuss Wasser cremig rühren.', 'Mit Beeren toppen.'],
  },
  {
    id: 'energy-balls', name: 'Dattel-Mandel-Energy-Balls', emoji: '🟤', hue: 28,
    meals: ['snack'], diet: 'vegan', time: 15, cuisine: 'international', tags: ['ohnekochen', 'mealprep'],
    ing: [['datteln', 40], ['mandeln', 20], ['haferflocken', 20], ['kakao', 5]],
    steps: ['Datteln, Mandeln, Haferflocken und Kakao im Mixer zerkleinern.', 'Zu 3 Kugeln formen (eine Portion), kühl lagern.'],
  },
  {
    id: 'edamame-snack', name: 'Edamame mit Meersalz', emoji: '🫛', hue: 115,
    meals: ['snack'], diet: 'vegan', time: 5, cuisine: 'asiatisch', tags: ['guenstig'],
    ing: [['edamame', 200]],
    spice: 'Meersalz, Chili',
    steps: ['Edamame 4 Min. in Salzwasser kochen.', 'Mit Meersalz und Chili bestreuen.'],
  },
  {
    id: 'apfel-erdnuss', name: 'Apfel mit Erdnussmus', emoji: '🍏', hue: 100,
    meals: ['snack'], diet: 'vegan', time: 2, cuisine: 'international', tags: ['ohnekochen', 'guenstig', 'kalt'],
    ing: [['apfel', 150], ['erdnussbutter', 20]],
    steps: ['Apfel in Spalten schneiden und ins Erdnussmus dippen.'],
  },
  {
    id: 'sojajoghurt-nuss', name: 'Sojajoghurt mit Nüssen & Banane', emoji: '🍌', hue: 52,
    meals: ['snack', 'fruehstueck'], diet: 'vegan', time: 3, cuisine: 'international', tags: ['ohnekochen', 'kalt'],
    ing: [['sojajoghurt', 200], ['banane', 100], ['walnuesse', 15], ['proteinpulver', 15]],
    steps: ['Proteinpulver in den Sojajoghurt rühren.', 'Banane und Walnüsse darüber.'],
  },
  {
    id: 'huettenkaese-snack', name: 'Hüttenkäse mit Gurke & Vollkornbrot', emoji: '🧀', hue: 150,
    meals: ['snack', 'fruehstueck'], diet: 'vegetarisch', time: 3, cuisine: 'deutsch', tags: ['ohnekochen', 'kalt'],
    ing: [['huettenkaese', 200], ['gurke', 100], ['vollkornbrot', 50]],
    spice: 'Pfeffer, Schnittlauch',
    steps: ['Brot mit Hüttenkäse belegen.', 'Mit Gurkenscheiben, Pfeffer und Schnittlauch servieren.'],
  },  // ---------- Neue vegane Rezepte (0.31) ----------
  {
    id: 'bananen-pancakes', name: 'Dinkel-Bananen-Pancakes mit Beeren', emoji: '🥞', hue: 35,
    meals: ['fruehstueck'], diet: 'vegan', time: 20, cuisine: 'international', tags: [],
    ing: [['vollkornmehl', 60], ['banane', 120], ['sojadrink', 120], ['beeren', 80], ['ahornsirup', 10], ['rapsoel', 5]],
    spice: '1 TL Backpulver, Prise Salz, Zimt',
    steps: ['Eine Banane zerdrücken, mit Mehl, Backpulver, Salz, Zimt und Sojadrink zu einem dicken Teig verrühren.', '5 Min. quellen lassen.', 'In wenig Öl kleine Pancakes backen, je Seite 2–3 Min., bis sie goldbraun sind.', 'Mit warmen Beeren und Ahornsirup servieren.'],
  },
  {
    id: 'bratapfel-porridge', name: 'Bratapfel-Porridge mit Walnüssen', emoji: '🍎', hue: 22,
    meals: ['fruehstueck'], diet: 'vegan', time: 10, cuisine: 'deutsch', tags: ['guenstig'],
    ing: [['haferflocken', 70], ['sojadrink', 250], ['apfel', 150], ['walnuesse', 15], ['ahornsirup', 10]],
    spice: 'Zimt, Prise Salz, optional Vanille',
    steps: ['Apfel würfeln und mit Zimt und Ahornsirup 3 Min. in einem Topf karamellisieren.', 'Haferflocken und Sojadrink dazugeben, 4–5 Min. cremig köcheln.', 'Mit gehackten Walnüssen und einer Prise Zimt toppen.'],
  },
  {
    id: 'fruehstuecks-burrito', name: 'Frühstücks-Burrito mit Tofu & Bohnen', emoji: '🌯', hue: 20,
    meals: ['fruehstueck', 'mittag'], diet: 'vegan', time: 15, cuisine: 'mexikanisch', tags: [],
    ing: [['tortilla', 60], ['tofu', 150], ['schwarze_bohnen', 80], ['paprika', 75], ['avocado', 50], ['rapsoel', 5]],
    spice: 'Kurkuma, Paprikapulver, Kreuzkümmel, Salz, Chiliflocken',
    steps: ['Paprika würfeln und im Öl 3 Min. anbraten.', 'Tofu hineinkrümeln, mit Kurkuma, Paprika und Kreuzkümmel 5 Min. braten.', 'Bohnen kurz mit erwärmen.', 'Alles mit Avocadoscheiben in die Tortilla rollen und kurz in der Pfanne anrösten.'],
  },
  {
    id: 'granola-joghurt', name: 'Knusper-Granola mit Sojajoghurt & Beeren', emoji: '🥣', hue: 40,
    meals: ['fruehstueck', 'snack'], diet: 'vegan', time: 25, cuisine: 'international', tags: ['mealprep'],
    ing: [['haferflocken', 50], ['mandeln', 15], ['kokosraspeln', 10], ['ahornsirup', 10], ['sojajoghurt', 200], ['beeren', 80]],
    spice: 'Zimt, Prise Salz',
    steps: ['Haferflocken, gehackte Mandeln, Kokos, Zimt und Salz mit Ahornsirup mischen.', 'Auf einem Blech 15 Min. bei 170 °C goldbraun rösten, nach der Hälfte wenden.', 'Abkühlen lassen – erst dann wird es knusprig.', 'Mit Sojajoghurt und Beeren schichten. Rest hält in einem Glas 2 Wochen.'],
  },
  {
    id: 'thai-curry-ananas', name: 'Rotes Thai-Curry mit Tofu & Ananas', emoji: '🍍', hue: 12,
    meals: ['mittag', 'abend'], diet: 'vegan', time: 25, cuisine: 'asiatisch', tags: [],
    ing: [['tofu', 150], ['kokosmilch', 120], ['currypaste', 20], ['ananas', 100], ['paprika', 100], ['pak_choi', 80], ['reis', 70], ['limette', 15]],
    spice: 'Sojasauce, Thai-Basilikum oder Koriander',
    steps: ['Reis kochen.', 'Tofu würfeln und 5 Min. scharf anbraten.', 'Currypaste 1 Min. mitrösten, mit Kokosmilch ablöschen.', 'Paprika und Ananas 5 Min. darin köcheln, Pak Choi die letzten 2 Min. dazu.', 'Mit Limette und Sojasauce abschmecken, mit Kräutern auf dem Reis servieren.'],
  },
  {
    id: 'polenta-pilze', name: 'Cremige Polenta mit Pilzragout', emoji: '🍄', hue: 45,
    meals: ['mittag', 'abend'], diet: 'vegan', time: 25, cuisine: 'italienisch', tags: [],
    ing: [['polenta', 70], ['bruehe', 300], ['champignons', 200], ['zwiebel', 40], ['knoblauch', 4], ['spinat', 50], ['hefeflocken', 10], ['olivenoel', 10]],
    spice: 'Thymian, Salz, Pfeffer, Schuss Sojasauce',
    steps: ['Brühe aufkochen, Polenta einrühren und bei kleiner Hitze 10 Min. quellen lassen, öfter rühren.', 'Pilze in Scheiben im Öl 6–8 Min. kräftig braun braten, Zwiebel und Knoblauch dazu.', 'Mit Thymian und etwas Sojasauce würzen, Spinat zusammenfallen lassen.', 'Hefeflocken unter die Polenta rühren und das Ragout darauf anrichten.'],
  },
  {
    id: 'pasta-puttanesca', name: 'Pasta Puttanesca mit weißen Bohnen', emoji: '🍝', hue: 8,
    meals: ['mittag', 'abend'], diet: 'vegan', time: 20, cuisine: 'italienisch', tags: ['guenstig'],
    ing: [['vollkornnudeln', 100], ['gehackte_tomaten', 200], ['weisse_bohnen', 100], ['oliven', 30], ['tomatenmark', 20], ['knoblauch', 4], ['olivenoel', 10]],
    spice: 'Kapern, Chiliflocken, Oregano, Petersilie',
    steps: ['Nudeln kochen.', 'Knoblauch und Chili im Öl 1 Min. anschwitzen, Tomatenmark 2 Min. mitrösten.', 'Tomaten, Oliven, Kapern und Bohnen dazu, 10 Min. einköcheln.', 'Nudeln untermischen, mit Petersilie servieren.'],
  },
  {
    id: 'linsensalat-rote-bete', name: 'Berglinsen-Salat mit Roter Bete & Walnüssen', emoji: '🥗', hue: 335,
    meals: ['mittag', 'abend'], diet: 'vegan', time: 10, cuisine: 'mediterran', tags: ['ohnekochen', 'mealprep', 'kalt'],
    ing: [['berglinsen', 200], ['rote_bete', 150], ['rucola', 40], ['apfel', 75], ['walnuesse', 20], ['olivenoel', 10]],
    spice: 'Senf, Apfelessig, Ahornsirup, Salz, Pfeffer',
    steps: ['Linsen abspülen, Rote Bete und Apfel würfeln.', 'Dressing aus Öl, Senf, Essig, etwas Ahornsirup, Salz und Pfeffer rühren.', 'Alles mischen, Rucola und grob gehackte Walnüsse kurz vor dem Essen darauf.'],
  },
  {
    id: 'pad-thai', name: 'Veganes Pad Thai mit Tofu & Erdnüssen', emoji: '🍜', hue: 30,
    meals: ['mittag', 'abend'], diet: 'vegan', time: 25, cuisine: 'asiatisch', tags: [],
    ing: [['reisnudeln', 80], ['tofu', 150], ['karotten', 80], ['fruehlingszwiebel', 15], ['erdnuesse', 20], ['limette', 15], ['sojasauce', 20], ['ahornsirup', 5], ['rapsoel', 10]],
    spice: 'Knoblauch, Chili, Tamarinde oder Limettensaft, Koriander',
    steps: ['Reisnudeln nach Packung einweichen.', 'Sauce aus Sojasauce, Ahornsirup, Limettensaft und Chili rühren.', 'Tofu zerbröseln und im Öl 5 Min. knusprig braten, Karotten-Streifen 2 Min. mitbraten.', 'Nudeln und Sauce dazu, 2 Min. schwenken.', 'Mit Frühlingszwiebeln, gehackten Erdnüssen und Limette servieren.'],
  },
  {
    id: 'kartoffel-lauch-suppe', name: 'Kartoffel-Lauch-Suppe mit Räuchertofu', emoji: '🥣', hue: 70,
    meals: ['mittag', 'abend'], diet: 'vegan', time: 30, cuisine: 'deutsch', tags: ['onepot', 'mealprep', 'guenstig'],
    ing: [['kartoffeln', 250], ['lauch', 150], ['bruehe', 400], ['raeuchertofu', 100], ['sojadrink', 100], ['rapsoel', 5]],
    spice: 'Majoran, Muskat, Salz, Pfeffer',
    steps: ['Lauch in Ringe, Kartoffeln in Würfel schneiden.', 'Lauch im Öl 3 Min. andünsten, Kartoffeln und Brühe dazu, 20 Min. köcheln.', 'Mit Sojadrink fein pürieren, mit Majoran und Muskat abschmecken.', 'Räuchertofu würfeln, knusprig braten und als Topping darüber.'],
  },
  {
    id: 'cashew-curry', name: 'Cremiges Cashew-Blumenkohl-Curry', emoji: '🍛', hue: 38,
    meals: ['mittag', 'abend'], diet: 'vegan', time: 30, cuisine: 'indisch', tags: ['mealprep'],
    ing: [['blumenkohl', 200], ['kichererbsen', 120], ['erbsen', 80], ['cashews', 30], ['kokosmilch', 80], ['passierte_tomaten', 100], ['zwiebel', 40], ['reis', 70]],
    spice: 'Garam Masala, Kurkuma, Ingwer, Knoblauch, Salz',
    steps: ['Reis kochen. Cashews 10 Min. in heißem Wasser einweichen.', 'Zwiebel, Ingwer und Knoblauch 3 Min. anbraten, Gewürze 1 Min. mitrösten.', 'Cashews mit Kokosmilch und Tomaten glatt pürieren, in den Topf geben.', 'Blumenkohlröschen und Kichererbsen 12 Min. darin garen, Erbsen die letzten 3 Min. dazu.'],
  },
  {
    id: 'ofen-gnocchi', name: 'Ofen-Gnocchi mit Kirschtomaten & Kichererbsen', emoji: '🍅', hue: 10,
    meals: ['mittag', 'abend'], diet: 'vegan', time: 30, cuisine: 'mediterran', tags: [],
    ing: [['gnocchi', 250], ['kirschtomaten', 200], ['kichererbsen', 120], ['zucchini', 125], ['knoblauch', 4], ['olivenoel', 10]],
    spice: 'Oregano, Basilikum, Salz, Pfeffer, Chiliflocken',
    steps: ['Ofen auf 220 °C vorheizen.', 'Gnocchi, Tomaten, Kichererbsen, Zucchiniwürfel und Knoblauch mit Öl und Gewürzen auf ein Blech geben.', '25 Min. backen, bis die Gnocchi goldbraun sind und die Tomaten aufplatzen.', 'Mit frischem Basilikum servieren.'],
  },
  {
    id: 'bibimbap', name: 'Bibimbap-Bowl mit Tofu', emoji: '🍚', hue: 355,
    meals: ['mittag', 'abend'], diet: 'vegan', time: 30, cuisine: 'asiatisch', tags: [],
    ing: [['reis', 75], ['tofu', 150], ['spinat', 60], ['karotten', 80], ['gurke', 100], ['sojasauce', 15], ['sesam', 5], ['rapsoel', 5]],
    spice: 'Gochujang oder Sriracha, Knoblauch, Reisessig',
    steps: ['Reis kochen.', 'Tofu in Scheiben schneiden, 8 Min. goldbraun braten, mit Sojasauce glasieren.', 'Spinat mit Knoblauch 1 Min. zusammenfallen lassen, Karotten und Gurke in feine Streifen schneiden, Gurke mit Reisessig marinieren.', 'Alles nebeneinander auf dem Reis anrichten, mit Gochujang und Sesam servieren.'],
  },
  {
    id: 'linsen-tacos', name: 'Linsen-Tacos mit Rotkohl & Avocado', emoji: '🌮', hue: 0,
    meals: ['mittag', 'abend'], diet: 'vegan', time: 20, cuisine: 'mexikanisch', tags: [],
    ing: [['tortilla', 120], ['berglinsen', 200], ['tomatenmark', 15], ['rotkohl', 80], ['avocado', 75], ['limette', 15]],
    spice: 'Kreuzkümmel, geräuchertes Paprikapulver, Chili, Salz, Koriander',
    steps: ['Linsen mit Tomatenmark, Gewürzen und einem Schuss Wasser 5 Min. einköcheln.', 'Rotkohl fein hobeln, mit Limettensaft und Salz durchkneten.', 'Tortillas kurz in der Pfanne erwärmen.', 'Mit Linsen, Rotkohl und Avocado füllen, mit Koriander und Limette servieren.'],
  },
  {
    id: 'minestrone', name: 'Minestrone mit weißen Bohnen', emoji: '🥣', hue: 18,
    meals: ['mittag', 'abend'], diet: 'vegan', time: 35, cuisine: 'italienisch', tags: ['onepot', 'mealprep', 'guenstig'],
    ing: [['vollkornnudeln', 40], ['weisse_bohnen', 150], ['karotten', 80], ['zucchini', 125], ['lauch', 50], ['gehackte_tomaten', 200], ['bruehe', 300], ['olivenoel', 5]],
    spice: 'Oregano, Lorbeer, Basilikum, Salz, Pfeffer',
    steps: ['Karotten, Zucchini und Lauch würfeln und im Öl 4 Min. andünsten.', 'Tomaten, Brühe und Lorbeer dazu, 15 Min. köcheln.', 'Nudeln und Bohnen dazugeben und weitere 10 Min. garen.', 'Mit Basilikum abschmecken – am nächsten Tag noch besser.'],
  },
  {
    id: 'shepherds-pie', name: 'Linsen-Shepherd’s-Pie mit Süßkartoffelhaube', emoji: '🥧', hue: 28,
    meals: ['mittag', 'abend'], diet: 'vegan', time: 50, cuisine: 'international', tags: ['mealprep'],
    ing: [['berglinsen', 200], ['suesskartoffel', 300], ['karotten', 80], ['erbsen', 60], ['zwiebel', 40], ['tomatenmark', 20], ['bruehe', 100], ['sojadrink', 50]],
    spice: 'Thymian, Rosmarin, Sojasauce, Muskat, Salz, Pfeffer',
    steps: ['Süßkartoffel würfeln, 15 Min. weich kochen und mit Sojadrink und Muskat zerstampfen.', 'Zwiebel und Karotten 5 Min. anbraten, Tomatenmark 1 Min. mitrösten.', 'Linsen, Erbsen, Brühe und Kräuter dazu, 5 Min. einköcheln.', 'In eine Form geben, Püree darauf verstreichen und 20 Min. bei 200 °C überbacken.'],
  },
  {
    id: 'erdnuss-suppe', name: 'Erdnuss-Süßkartoffel-Eintopf mit Spinat', emoji: '🥜', hue: 25,
    meals: ['mittag', 'abend'], diet: 'vegan', time: 30, cuisine: 'international', tags: ['onepot', 'mealprep'],
    ing: [['suesskartoffel', 250], ['kichererbsen', 120], ['gehackte_tomaten', 200], ['erdnussbutter', 25], ['spinat', 50], ['bruehe', 300], ['ingwer', 5], ['zwiebel', 40]],
    spice: 'Kreuzkümmel, Koriander, Chili, Limette, Salz',
    steps: ['Zwiebel und Ingwer 3 Min. anschwitzen, Gewürze 1 Min. mitrösten.', 'Süßkartoffelwürfel, Tomaten und Brühe dazu, 15 Min. köcheln.', 'Erdnussmus und Kichererbsen einrühren, weitere 5 Min. garen.', 'Spinat unterheben, mit Limette und Chili abschmecken.'],
  },
  {
    id: 'af-tofu-nuggets', name: 'Knusper-Tofu-Nuggets mit Pommes', emoji: '🍟', hue: 42,
    meals: ['mittag', 'abend'], diet: 'vegan', time: 35, cuisine: 'international', tags: [],
    ing: [['tofu', 200], ['kartoffeln', 300], ['vollkornmehl', 15], ['haferflocken', 20], ['sojadrink', 30], ['rapsoel', 10]],
    spice: 'Paprikapulver, Knoblauchpulver, Salz, Pfeffer – dazu Ketchup oder Senf',
    steps: ['Kartoffeln in Stifte schneiden, mit 1 TL Öl und Salz mischen, 20 Min. bei 200 °C in der Heißluftfritteuse, zwischendurch schütteln.', 'Tofu gut ausdrücken und in Stücke zupfen.', 'Erst in Mehl, dann in gewürztem Sojadrink, dann in zerdrückten Haferflocken wenden.', 'Mit wenig Öl besprühen und 12–14 Min. bei 190 °C knusprig backen.'],
  },
  {
    id: 'chana-saag', name: 'Kichererbsen-Spinat-Pfanne (Chana Saag)', emoji: '🥬', hue: 95,
    meals: ['mittag', 'abend'], diet: 'vegan', time: 20, cuisine: 'indisch', tags: ['guenstig'],
    ing: [['kichererbsen', 240], ['spinat', 150], ['gehackte_tomaten', 150], ['zwiebel', 40], ['knoblauch', 4], ['ingwer', 5], ['sojajoghurt', 50], ['reis', 60]],
    spice: 'Garam Masala, Kreuzkümmel, Kurkuma, Chili, Salz',
    steps: ['Reis kochen.', 'Zwiebel, Knoblauch und Ingwer 3 Min. anbraten, Gewürze 1 Min. mitrösten.', 'Tomaten und Kichererbsen 8 Min. köcheln.', 'Spinat portionsweise zusammenfallen lassen, mit einem Klecks Sojajoghurt servieren.'],
  },
  {
    id: 'quinoa-mango-salat', name: 'Quinoa-Mango-Salat mit schwarzen Bohnen', emoji: '🥭', hue: 45,
    meals: ['mittag', 'abend'], diet: 'vegan', time: 20, cuisine: 'mexikanisch', tags: ['mealprep', 'kalt'],
    ing: [['quinoa', 70], ['mango', 150], ['schwarze_bohnen', 150], ['paprika', 100], ['rote_zwiebel', 30], ['avocado', 50], ['limette', 15]],
    spice: 'Koriander, Kreuzkümmel, Chili, Salz, Olivenöl',
    steps: ['Quinoa 15 Min. kochen und abkühlen lassen.', 'Mango, Paprika und rote Zwiebel würfeln, Bohnen abspülen.', 'Mit Limettensaft, Gewürzen und etwas Öl mischen.', 'Avocado erst kurz vor dem Essen darauf geben.'],
  },
  {
    id: 'nicecream', name: 'Schoko-Bananen-Nicecream', emoji: '🍨', hue: 25,
    meals: ['snack'], diet: 'vegan', time: 5, cuisine: 'international', tags: ['ohnekochen'],
    ing: [['banane', 200, 'gefroren'], ['kakao', 10], ['sojadrink', 50], ['erdnussbutter', 10]],
    steps: ['Bananen in Scheiben schneiden und mindestens 3 Std. einfrieren.', 'Mit Kakao und einem Schuss Sojadrink im Mixer cremig pürieren.', 'Sofort mit einem Klecks Erdnussmus essen.'],
  },
  {
    id: 'rote-bete-hummus', name: 'Rote-Bete-Hummus auf Vollkornbrot', emoji: '🫓', hue: 335,
    meals: ['snack', 'mittag'], diet: 'vegan', time: 10, cuisine: 'orientalisch', tags: ['ohnekochen'],
    ing: [['kichererbsen', 120], ['rote_bete', 80], ['tahini', 15], ['zitrone', 10], ['vollkornbrot', 50]],
    spice: 'Knoblauch, Kreuzkümmel, Salz',
    steps: ['Kichererbsen, Rote Bete, Tahini, Zitronensaft, Knoblauch und Gewürze fein pürieren.', 'Mit etwas Wasser cremig rühren.', 'Dick auf das Brot streichen – Rest hält 3 Tage im Kühlschrank.'],
  },
  {
    id: 'tamari-mandeln', name: 'Geröstete Tamari-Mandeln', emoji: '🌰', hue: 30,
    meals: ['snack'], diet: 'vegan', time: 10, cuisine: 'international', tags: ['mealprep'],
    ing: [['mandeln', 30], ['sojasauce', 5]],
    spice: 'Prise Rauchpaprika',
    steps: ['Mandeln ohne Öl in der Pfanne 5 Min. rösten.', 'Sojasauce und Rauchpaprika dazugeben, 1 Min. schwenken, bis alles trocken glänzt.', 'Auf einem Teller auskühlen lassen.'],
  },
  {
    id: 'kokos-ananas-bowl', name: 'Kokos-Ananas-Joghurt-Bowl', emoji: '🥥', hue: 50,
    meals: ['fruehstueck', 'snack'], diet: 'vegan', time: 5, cuisine: 'international', tags: ['ohnekochen', 'kalt'],
    ing: [['sojajoghurt', 200], ['ananas', 120], ['kokosraspeln', 10], ['haferflocken', 30], ['chiasamen', 10]],
    steps: ['Sojajoghurt in eine Schale geben.', 'Ananas würfeln und mit Haferflocken darauf verteilen.', 'Mit Kokosraspeln und Chiasamen bestreuen.'],
  },
];

// ---------- Küchengeräte ----------
// eq: benötigte Geräte (herd | ofen | airfryer, leer = ohne Kochen) · af: Variante für die Heißluftfritteuse
export const EQUIPMENT = { herd: 'Herd', ofen: 'Backofen', airfryer: 'Heißluftfritteuse' };
const EQ = {
  'bananen-pancakes': ['herd'], 'bratapfel-porridge': ['herd'], 'fruehstuecks-burrito': ['herd'], 'granola-joghurt': ['ofen'],
  'polenta-pilze': ['herd'], 'linsensalat-rote-bete': [], 'ofen-gnocchi': ['ofen'], 'shepherds-pie': ['herd', 'ofen'],
  'af-tofu-nuggets': ['airfryer'], 'quinoa-mango-salat': ['herd'], 'nicecream': [], 'rote-bete-hummus': [],
  'tamari-mandeln': ['herd'], 'kokos-ananas-bowl': [],
  'overnight-oats-protein': [], 'skyr-bowl': [], 'tofu-ruehrei': ['herd'], 'ruehrei-brot': ['herd'], 'pb-porridge': ['herd'],
  'quark-apfel': [], 'protein-pancakes': ['herd'], 'smoothie-bowl': [], 'avocado-toast': [], 'chia-pudding': [],
  'linsen-dal': ['herd'], 'chili-sin-carne': ['herd'], 'chili-con-carne': ['herd'], 'linsen-bolognese': ['herd'],
  'pasta-putenhack': ['herd'], 'kichererbsen-curry': ['herd'], 'thunfisch-salat': [], 'griech-couscous': ['herd'],
  'linsensuppe': ['herd'], 'shakshuka': ['herd'], 'erdnuss-tofu-nudeln': ['herd'], 'garnelen-pasta': ['herd'],
  'burrito-bowl': ['herd'], 'kuerbissuppe': ['herd'], 'edamame-nudelsalat': ['herd'], 'pilzrisotto': ['herd'],
  'kartoffel-quark': ['herd'], 'miso-nudelsuppe': ['herd'], 'tempeh-bowl': ['herd'], 'aubergine-curry': ['herd'],
  'protein-shake': [], 'hummus-sticks': [], 'schoko-quark': [], 'energy-balls': [], 'edamame-snack': ['herd'],
  'apfel-erdnuss': [], 'sojajoghurt-nuss': [], 'huettenkaese-snack': [],
  'tofu-brokkoli': ['herd'], 'haehnchen-pfanne': ['herd'], 'lachs-ofenkartoffeln': ['ofen'], 'ofengemuese-tempeh': ['ofen'],
  'buddha-bowl': ['herd'], 'seitan-gyros': ['herd'], 'haehnchen-wrap': ['herd'], 'gnocchi-spinat': ['herd'],
  'ofen-suesskartoffel': ['ofen'], 'haehnchen-bulgur': ['herd'], 'raeuchertofu-kartoffeln': ['herd'],
  'gefuellte-paprika': ['ofen'], 'blumenkohl-bowl': ['ofen'],
  'af-suesskartoffel-tofu': ['airfryer'], 'af-falafel-bowl': ['airfryer', 'herd'], 'af-haehnchen-kartoffeln': ['airfryer'],
  'af-lachs-brokkoli': ['airfryer'], 'af-blumenkohl-wings': ['airfryer', 'herd'], 'af-kichererbsen-snack': ['airfryer'],
};
const AF = {
  'ofen-gnocchi': 'Alles zusammen 15–18 Min. bei 200 °C, nach der Hälfte schütteln.',
  'granola-joghurt': 'Granola 8–10 Min. bei 160 °C, zweimal umrühren – wird schnell dunkel.',
  'shepherds-pie': 'In einer kleinen Form 12–15 Min. bei 180 °C überbacken.',
  'tofu-brokkoli': 'Tofuwürfel mit Stärke und 1 TL Öl 12–15 Min. bei 200 °C knusprig machen, Brokkoli & Paprika die letzten 6 Min. dazu – dann nur noch mit der Sauce mischen.',
  'haehnchen-pfanne': 'Hähnchenstreifen und Gemüse mit 1 TL Öl 14–16 Min. bei 190 °C, nach der Hälfte schütteln.',
  'lachs-ofenkartoffeln': 'Kartoffelspalten 15 Min. bei 200 °C, dann Lachs und Brokkoli dazu und 10–12 Min. bei 180 °C.',
  'ofengemuese-tempeh': 'In zwei Durchgängen je 15–18 Min. bei 190 °C, nach der Hälfte schütteln.',
  'buddha-bowl': 'Kichererbsen mit Paprikapulver 12 Min. bei 200 °C knusprig rösten.',
  'seitan-gyros': 'Seitanstreifen mit Gewürz und 1 TL Öl 8–10 Min. bei 200 °C.',
  'haehnchen-wrap': 'Gewürzte Hähnchenbrust 12–14 Min. bei 190 °C, dann aufschneiden.',
  'gnocchi-spinat': 'Gnocchi mit 1 TL Öl 12–14 Min. bei 200 °C knusprig – dann kurz mit Spinat, Bohnen & Tomaten in der Pfanne mischen.',
  'ofen-suesskartoffel': 'Süßkartoffel längs halbieren, 25–30 Min. bei 190 °C.',
  'haehnchen-bulgur': 'Hähnchen mit Oregano 12–14 Min. bei 190 °C.',
  'raeuchertofu-kartoffeln': 'Gekochte Kartoffelwürfel 15 Min. bei 200 °C, Räuchertofu & Paprika die letzten 6 Min. – Spinat danach unterheben.',
  'gefuellte-paprika': 'Gefüllte Paprikahälften 15–18 Min. bei 180 °C (ohne Tomatensauce, die separat erwärmen).',
  'blumenkohl-bowl': 'Blumenkohl und Kichererbsen 15–18 Min. bei 200 °C, zweimal schütteln.',
  'edamame-snack': 'Aufgetaute Edamame mit etwas Öl und Salz 8 Min. bei 200 °C rösten.',
  'protein-pancakes': null,
};

// ---------- Kantine & auswärts (Schätzwerte) ----------
export const EATING_OUT = {
  id: 'auswaerts', name: 'Auswärts essen', emoji: '🍽️', hue: 260,
  note: 'Schätzung für ein Restaurant-Essen: ≈ 1.000 kcal / 35 g Protein (anpassbar).',
};
export const CANTEEN = {
  id: 'kantine', name: 'Kantine: Salatbowl + Dessert', emoji: '🥗', hue: 135, sides: ['🍮'],
  note: 'Schätzung: Salatbowl mit Dressing ≈ 550 kcal / 22 g Protein, Dessert ≈ 300 kcal / 6 g Protein.',
};

// ---------- Berechnungen ----------
export function nutrition(recipe) {
  const t = { kcal: 0, p: 0, c: 0, f: 0 };
  for (const [id, g] of recipe.ing) {
    const z = INGREDIENTS[id];
    if (!z) continue;
    t.kcal += (z.kcal * g) / 100; t.p += (z.p * g) / 100; t.c += (z.c * g) / 100; t.f += (z.f * g) / 100;
  }
  return { kcal: Math.round(t.kcal / 10) * 10, p: Math.round(t.p), c: Math.round(t.c), f: Math.round(t.f) };
}

const DIET_RANK = { vegan: 0, vegetarisch: 1, pesc: 2, fleisch: 3 };
export const dietFits = (recipeDiet, wanted) => (wanted === 'alle' ? true : DIET_RANK[recipeDiet] <= DIET_RANK[wanted]);

export const DIETS = { vegan: 'Vegan', vegetarisch: 'Vegetarisch', pesc: 'Mit Fisch', fleisch: 'Mit Fleisch' };
export const MEALS = { fruehstueck: 'Frühstück', mittag: 'Mittag', abend: 'Abend', snack: 'Snack' };
export const CUISINES = {
  international: 'International', deutsch: 'Deutsch', italienisch: 'Italienisch', mediterran: 'Mediterran',
  orientalisch: 'Orientalisch', indisch: 'Indisch', asiatisch: 'Asiatisch', mexikanisch: 'Mexikanisch',
};
export const TAGS = {
  highprotein: 'High Protein', schnell: 'Schnell', mealprep: 'Meal-Prep', guenstig: 'Günstig',
  ohnekochen: 'Ohne Kochen', onepot: 'One-Pot', kalt: 'Kalt / zum Mitnehmen', leicht: 'Leicht', airfryer: 'Heißluftfritteuse',
};

// Abgeleitete Felder einmalig berechnen
for (const r of ALL_RECIPES) {
  r.eq = EQ[r.id] ?? ['herd'];
  r.af = AF[r.id] || null;
  r.nut = nutrition(r);
  const auto = [];
  if (r.nut.p >= 30) auto.push('highprotein');
  if (r.time <= 15) auto.push('schnell');
  if (r.nut.kcal <= 450 && !r.meals.includes('snack')) auto.push('leicht');
  if (r.eq.includes('airfryer') || r.af) auto.push('airfryer');
  if (!r.eq.length) auto.push('ohnekochen');
  r.allTags = [...new Set([...r.tags, ...auto])];
}

/** Mathub kocht nur vegan (seit 0.14): nur diese Rezepte erscheinen in Liste, Suche und Wochenplan. */
export const RECIPES = ALL_RECIPES.filter((r) => r.diet === 'vegan');
export const isVeganRecipe = (id) => RECIPES.some((r) => r.id === id);

export const recipeById = (id) => ALL_RECIPES.find((r) => r.id === id) || null;

/** Lässt sich das Rezept mit den vorhandenen Geräten kochen? (Backofen ist durch Heißluftfritteuse ersetzbar, wenn es eine Variante gibt.) */
export function equipmentOk(r, available) {
  return r.eq.every((e) => available.includes(e) || (e === 'ofen' && r.af && available.includes('airfryer')));
}

/** Menge für Anzeige: Stück, ml oder g. */
export function formatAmount(id, grams, note) {
  if (note) return note;
  const z = INGREDIENTS[id];
  if (!z) return `${Math.round(grams)} g`;
  if (z.id === 'gewuerze') return '';
  if (z.pc) {
    const n = grams / z.pc;
    if (n >= 0.4) {
      const r = Math.round(n * 2) / 2;
      const unit = z.pcName || 'Stk';
      return `${String(r).replace('.', ',')} ${unit}${unit === 'Scheibe' && r > 1 ? 'n' : unit === 'Zehe' && r > 1 ? 'n' : ''}`;
    }
  }
  const v = grams >= 100 ? Math.round(grams / 10) * 10 : Math.round(grams);
  return `${v} ${z.ml ? 'ml' : 'g'}`;
}
