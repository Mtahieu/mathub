// Gezeichnete Rezeptbilder – aus den Zutaten erzeugt, komplett offline, für jedes Rezept immer gleich.
// Stil wie ein Food-Foto von oben: dunkler Holztisch, Leinenserviette, Garnitur daneben, glasierte Keramik
// (Schüssel/Teller), Brett oder Glas; Grundfarbe aus der Hauptzutat mit Struktur (feTurbulence), Toppings
// mit kleinem Schatten, Glanzlichter, weicher Dampf, Vignette. Pro Rezept immer gleich (fester Zufall).

import { INGREDIENTS } from './food-data.js';

const NS = 'http://www.w3.org/2000/svg';
let uid = 0;

// ---------- Zutaten: Farbe & Form ----------
// form: base (Grundmasse) · leaf · chunk · round · floret · slice · sprinkle · drizzle · noodle · grain · skip
const LOOK = {
  haferflocken: ['#d8bf8f', 'base'], reis: ['#f3eee2', 'grain'], risottoreis: ['#efe4c8', 'base'],
  vollkornnudeln: ['#d9a868', 'noodle'], nudeln: ['#e8c46a', 'noodle'], reisnudeln: ['#f1e9d6', 'noodle'],
  quinoa: ['#e3d3a6', 'grain'], couscous: ['#e9cf8e', 'grain'], bulgur: ['#cfa865', 'grain'],
  rote_linsen: ['#df8a3e', 'base'], sojagranulat: ['#9b6a43', 'sprinkle'], gnocchi: ['#f0dca0', 'round'],
  kartoffeln: ['#e9c36a', 'chunk'], suesskartoffel: ['#ec8a35', 'chunk'], vollkornbrot: ['#a06a3a', 'bread'],
  tortilla: ['#ecd29a', 'bread'], kichererbsen: ['#e2bf7a', 'round'], kidneybohnen: ['#8a2d2a', 'round'],
  schwarze_bohnen: ['#2d2424', 'round'], weisse_bohnen: ['#f1ead8', 'round'], mais: ['#f6cd34', 'round'],
  passierte_tomaten: ['#c83a26', 'base'], gehackte_tomaten: ['#cf4a2c', 'base'], kokosmilch: ['#f4ecd9', 'base'],
  hummus: ['#e4c995', 'base'], currypaste: ['#d8642a', 'drizzle'], pesto: ['#5f8f2f', 'drizzle'],
  edamame: ['#7fbf4a', 'round'], erbsen: ['#86c449', 'round'], beeren: ['#5a2d73', 'round'],
  tofu: ['#f4ead2', 'chunk'], raeuchertofu: ['#b98a52', 'chunk'], tempeh: ['#b88c4f', 'chunk'], seitan: ['#a5683a', 'chunk'],
  sojajoghurt: ['#f6f3ec', 'base'], sojadrink: ['#f1ebdf', 'base'], proteinpulver: ['#e8dcc6', 'skip'],
  brokkoli: ['#3f8f3a', 'floret'], blumenkohl: ['#f0e6c8', 'floret'], spinat: ['#2f7a35', 'leaf'],
  paprika: ['#d93a2b', 'chunk'], zucchini: ['#6aa33f', 'slice'], tomaten: ['#e0452f', 'slice'],
  kirschtomaten: ['#e2392b', 'round'], zwiebel: ['#efe3c8', 'skip'], rote_zwiebel: ['#8e3a6a', 'ring'],
  fruehlingszwiebel: ['#59a83b', 'sprinkle'], knoblauch: ['#f2ead6', 'skip'], ingwer: ['#d9b46a', 'skip'],
  karotten: ['#ef7f22', 'slice'], gurke: ['#7dbb5a', 'slice'], salat: ['#5ba63f', 'leaf'], rucola: ['#3e8a35', 'leaf'],
  champignons: ['#b99470', 'slice'], aubergine: ['#5b2f5c', 'chunk'], rotkohl: ['#7a2f6e', 'leaf'],
  kuerbis: ['#ee8a2a', 'base'], avocado: ['#8cbf4a', 'slice'], banane: ['#f4dc7a', 'slice'], apfel: ['#cf3b33', 'slice'],
  mango: ['#f6a92e', 'chunk'], zitrone: ['#f5d73b', 'slice'], limette: ['#8fc23f', 'slice'],
  olivenoel: ['#c9b03a', 'skip'], rapsoel: ['#d9b93a', 'skip'], leinoel: ['#c7a43a', 'drizzle'],
  erdnussbutter: ['#b5793a', 'drizzle'], mandeln: ['#b07a4a', 'sprinkle'], walnuesse: ['#8b5a2b', 'sprinkle'],
  kuerbiskerne: ['#4f6b33', 'sprinkle'], chiasamen: ['#3a3a3a', 'sprinkle'], leinsamen: ['#8a5a32', 'sprinkle'],
  sesam: ['#efe2bf', 'sprinkle'], tahini: ['#d9b77f', 'drizzle'], datteln: ['#6a3a1f', 'round'], kakao: ['#5a3624', 'base'],
  ahornsirup: ['#b8641e', 'drizzle'], hefeflocken: ['#f2d16a', 'sprinkle'], sojasauce: ['#4a2a18', 'drizzle'],
  tomatenmark: ['#b8321f', 'skip'], berglinsen: ['#6b5a3a', 'round'], rote_bete: ['#8e1f45', 'chunk'], ananas: ['#f6d04d', 'chunk'],
  lauch: ['#a9cf6a', 'ring'], polenta: ['#f2c84b', 'base'], erdnuesse: ['#c98d4a', 'sprinkle'], cashews: ['#e8cf9a', 'round'],
  kokosraspeln: ['#f7f2e6', 'sprinkle'], pak_choi: ['#5fae4a', 'leaf'], oliven: ['#2e2a26', 'round'], vollkornmehl: ['#d9bf8f', 'skip'],
  miso: ['#c9975a', 'base'], bruehe: ['#d6a55a', 'base'], gewuerze: ['#a0522d', 'skip'],
};

/** Grundfarbe von Suppen/Currys etwas „angedickt“ mischen (z. B. Tomate + Kokos = Orange-Rosé). */
function mix(a, b, t) {
  const p = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
}

// ---------- Zufall mit festem Startwert pro Rezept ----------
function rng(seedStr) {
  let h = 1779033703 ^ seedStr.length;
  for (let i = 0; i < seedStr.length; i++) { h = Math.imul(h ^ seedStr.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

const el = (tag, attrs, ...kids) => {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs || {})) if (v != null) n.setAttribute(k, v);
  for (const c of kids.flat()) if (c) n.append(c);
  return n;
};

// ---------- Gefäß wählen ----------
function vesselOf(r) {
  const s = `${r.id} ${r.name}`.toLowerCase();
  if (/shake|smoothie(?!-bowl)/.test(s) && !/bowl/.test(s)) return 'glass';
  if (/toast|brot|wrap|gyros|sticks|apfel-erdnuss|energy|snack/.test(s) && !/edamame-nudel/.test(s)) return 'board';
  if (r.ing.length <= 3) return 'bowl';   // kleine Snacks (Edamame, Kichererbsen) im Schälchen statt verloren auf dem Brett
  if (/suppe|curry|dal|chili|bowl|risotto|porridge|oats|pudding|joghurt|salat|bolognese|nudelsuppe|creme/.test(s)) return 'bowl';
  return 'plate';
}

// ---------- Formen ----------
function leaf(x, y, s, rot, color) {
  return el('g', { transform: `translate(${x} ${y}) rotate(${rot}) scale(${s})` },
    el('path', { d: 'M0 -9 C7 -6 8 4 0 9 C-8 4 -7 -6 0 -9Z', fill: color }),
    el('path', { d: 'M0 -8 L0 8', stroke: 'rgba(255,255,255,.35)', 'stroke-width': 0.8, fill: 'none' }));
}
function chunk(x, y, s, rot, color) {
  return el('rect', { x: x - 5 * s, y: y - 5 * s, width: 10 * s, height: 10 * s, rx: 2.6 * s, fill: color, transform: `rotate(${rot} ${x} ${y})`, stroke: 'rgba(0,0,0,.12)', 'stroke-width': 0.6 });
}
function round(x, y, s, color) {
  return el('g', null,
    el('circle', { cx: x, cy: y, r: 3.6 * s, fill: color }),
    el('circle', { cx: x - 1.1 * s, cy: y - 1.2 * s, r: 1.1 * s, fill: 'rgba(255,255,255,.35)' }));
}
function floret(x, y, s, color) {
  const g = el('g');
  for (const [dx, dy, rr] of [[0, 0, 4], [-4, -2, 3.2], [4, -2, 3.2], [-2, 3.5, 3], [3, 3.5, 3]]) {
    g.append(el('circle', { cx: x + dx * s, cy: y + dy * s, r: rr * s, fill: color }));
  }
  g.append(el('circle', { cx: x - 1 * s, cy: y - 2 * s, r: 1.4 * s, fill: 'rgba(255,255,255,.25)' }));
  return g;
}
function slice(x, y, s, rot, color, half) {
  const g = el('g', { transform: `translate(${x} ${y}) rotate(${rot}) scale(${s})` });
  if (half) g.append(el('path', { d: 'M-7 0 A7 7 0 0 1 7 0 Z', fill: color, stroke: 'rgba(0,0,0,.12)', 'stroke-width': 0.6 }));
  else {
    g.append(el('circle', { r: 6.5, fill: color, stroke: 'rgba(0,0,0,.12)', 'stroke-width': 0.6 }));
    g.append(el('circle', { r: 4.2, fill: 'rgba(255,255,255,.22)' }));
  }
  return g;
}
function ring(x, y, s, color) {
  return el('ellipse', { cx: x, cy: y, rx: 6 * s, ry: 4 * s, fill: 'none', stroke: color, 'stroke-width': 1.8 * s });
}
function sprinkle(x, y, s, color) {
  return el('ellipse', { cx: x, cy: y, rx: 1.4 * s, ry: 0.9 * s, fill: color });
}
function noodles(cx, cy, R, color, rand, k = 1) {
  const g = el('g', { fill: 'none', 'stroke-linecap': 'round' });
  const dark = mix(color, '#7a4a1a', 0.25); const light = mix(color, '#ffffff', 0.45);
  for (let i = 0; i < 30; i++) {
    const a = rand() * Math.PI * 2; const d = Math.sqrt(rand()) * R * 0.75;
    const x = cx + Math.cos(a) * d; const y = cy + Math.sin(a) * d * 0.9;
    const w = (6 + rand() * 9) * k; const bend = (-5 + rand() * 10) * k; const rot = rand() * 180;
    const path = `M${(x - w).toFixed(1)} ${y.toFixed(1)} q${(w / 2).toFixed(1)} ${bend.toFixed(1)} ${w.toFixed(1)} 0 t${w.toFixed(1)} 0`;
    g.append(el('path', { d: path, stroke: dark, 'stroke-width': 4.6 * k, transform: `rotate(${rot} ${x} ${y})` }));
    g.append(el('path', { d: path, stroke: color, 'stroke-width': 3.6 * k, transform: `rotate(${rot} ${x} ${y})` }));
    g.append(el('path', { d: path, stroke: light, 'stroke-width': 1, opacity: 0.7, transform: `rotate(${rot} ${x} ${y}) translate(-0.6 -0.8)` }));
  }
  return g;
}
function grains(cx, cy, R, color, rand, k = 1, count = 80) {
  const g = el('g');
  for (let i = 0; i < count; i++) {
    const a = rand() * Math.PI * 2; const d = Math.sqrt(rand()) * R;
    g.append(el('ellipse', { cx: cx + Math.cos(a) * d, cy: cy + Math.sin(a) * d, rx: 2.2 * k, ry: 1 * k, fill: color, transform: `rotate(${rand() * 180} ${cx + Math.cos(a) * d} ${cy + Math.sin(a) * d})` }));
  }
  return g;
}
function drizzle(cx, cy, R, color, rand, k = 1) {
  let d = `M${cx - R * 0.7} ${cy - R * 0.3}`;
  for (let i = 0; i < 4; i++) d += ` q${R * 0.2} ${(rand() - 0.5) * R * 0.9} ${R * 0.35} ${(rand() - 0.2) * R * 0.25}`;
  return el('path', { d, fill: 'none', stroke: color, 'stroke-width': 2.6 * k, 'stroke-linecap': 'round', opacity: 0.9 });
}

/** Punkte in einem Kreis verteilen, nicht zu dicht. */
function spots(n, cx, cy, R, rand, taken, k = 1) {
  const out = [];
  for (let i = 0, guard = 0; out.length < n && guard < n * 40; guard++) {
    const a = rand() * Math.PI * 2; const d = Math.sqrt(rand()) * R;
    const p = [cx + Math.cos(a) * d, cy + Math.sin(a) * d];
    if (taken.some(([x, y]) => (x - p[0]) ** 2 + (y - p[1]) ** 2 < 70 * k * k)) continue;
    taken.push(p); out.push(p); i++;
  }
  return out;
}

// ---------- Zusammenbauen ----------
function toppingsFor(r) {
  return [...r.ing]
    .filter(([id]) => LOOK[id] && LOOK[id][1] !== 'skip')
    .sort((a, b) => b[1] - a[1]);
}

function drawFood(g, r, cx, cy, R, rand, id) {
  const k = Math.max(0.75, R / 40);          // Stücke wachsen mit der Portion
  const list = toppingsFor(r);
  // Grundmasse: schwerste base-Zutat; Kokosmilch hellt auf
  const bases = list.filter(([i]) => LOOK[i][1] === 'base');
  let baseColor = bases[0] ? LOOK[bases[0][0]][0] : null;
  const creamy = bases.some(([i]) => ['kokosmilch', 'sojajoghurt'].includes(i)) && bases[0] && !['kokosmilch', 'sojajoghurt', 'sojadrink'].includes(bases[0][0]);
  if (baseColor && creamy) baseColor = mix(baseColor, '#f4ecd9', 0.25);
  // Helle Grundmassen (Joghurt, Pflanzendrink) mit Haferflocken/Chia → cremig-beige statt grau
  if (baseColor && ['sojajoghurt', 'sojadrink', 'kokosmilch'].includes(bases[0]?.[0])) {
    if (list.some(([i]) => i === 'haferflocken')) baseColor = '#e2cc9f';
    else if (list.some(([i]) => i === 'chiasamen')) baseColor = '#e8dcc4';
    else if (list.some(([i]) => i === 'kakao')) baseColor = '#8a5a3c';
    else baseColor = '#f3ead8';
  }
  const grainIng = list.find(([i]) => LOOK[i][1] === 'grain');
  const noodleIng = list.find(([i]) => LOOK[i][1] === 'noodle');
  const tex = id ? `url(#${id}-tex)` : null;
  if (baseColor) {
    // Sauce mit Tiefe: dunkler Rand, heller Kern, Struktur
    g.append(el('circle', { cx, cy, r: R * 1.05, fill: mix(baseColor, '#3a1c0c', 0.28), filter: tex }));
    g.append(el('circle', { cx: cx - R * 0.08, cy: cy - R * 0.06, r: R * 0.86, fill: baseColor, filter: tex }));
    g.append(el('circle', { cx: cx - R * 0.2, cy: cy - R * 0.22, r: R * 0.5, fill: mix(baseColor, '#ffffff', 0.12), opacity: 0.8 }));
    if (creamy) {   // Kokos-/Joghurt-Schlieren
      const w = mix('#fbf6ea', baseColor, 0.12);
      g.append(el('path', { d: `M${cx - R * 0.55} ${cy + R * 0.1} c${R * 0.25} ${-R * 0.35} ${R * 0.55} ${R * 0.3} ${R * 0.8} ${-R * 0.05} s${R * 0.3} ${R * 0.25} ${R * 0.35} ${R * 0.05}`, fill: 'none', stroke: w, 'stroke-width': 2.4 * k, 'stroke-linecap': 'round', opacity: 0.9 }));
    }
  }
  if (baseColor && list.some(([i]) => i === 'haferflocken')) {   // Haferflocken sichtbar machen
    for (let i = 0; i < 46; i++) {
      const a = rand() * Math.PI * 2; const d = Math.sqrt(rand()) * R * 0.95;
      const x = cx + Math.cos(a) * d; const y = cy + Math.sin(a) * d;
      g.append(el('ellipse', { cx: x, cy: y, rx: (2.2 + rand() * 1.4) * k, ry: (1.5 + rand()) * k, fill: i % 3 ? mix(baseColor, '#fff7e6', 0.45) : mix(baseColor, '#8a6232', 0.2), transform: `rotate(${rand() * 180} ${x} ${y})`, opacity: 0.9 }));
    }
  }
  if (grainIng) {
    const gr = baseColor ? R * 0.5 : R * 0.95;
    const gx = baseColor ? cx + R * 0.32 : cx; const gy = baseColor ? cy + R * 0.22 : cy;
    const c = LOOK[grainIng[0]][0];
    g.append(el('circle', { cx: gx, cy: gy, r: gr, fill: mix(c, '#000000', 0.08), filter: tex }));
    g.append(grains(gx, gy, gr * 0.95, mix(c, '#ffffff', 0.5), rand, k));
    g.append(grains(gx, gy, gr * 0.9, mix(c, '#8a6a3a', 0.25), rand, k * 0.9, 30));
  }
  if (noodleIng) g.append(noodles(cx, cy, R, LOOK[noodleIng[0]][0], rand, k));

  const pieces = el('g', { filter: id ? `url(#${id}-pc)` : null });
  g.append(pieces);
  const taken = [];
  const top = list.filter(([i]) => !['base', 'grain', 'noodle', 'bread'].includes(LOOK[i][1])).slice(0, 6);
  top.forEach(([zid, grams], idx) => {
    const [color, form] = LOOK[zid];
    const few = top.length <= 2;
    const n = form === 'sprinkle' ? 0 : Math.max(2, Math.min(few ? 14 : 7, Math.round(grams / (few ? 12 : 28)) + (idx < 2 ? 2 : 0)));
    const s = (0.9 + rand() * 0.3) * k;
    if (form === 'sprinkle') {
      for (let i = 0; i < 30; i++) { const a = rand() * Math.PI * 2; const d = Math.sqrt(rand()) * R * 0.85; g.append(sprinkle(cx + Math.cos(a) * d, cy + Math.sin(a) * d, (1 + rand() * 0.6) * k, color)); }
      return;
    }
    if (form === 'drizzle') { g.append(drizzle(cx, cy + (idx - 2) * 4 * k, R, color, rand, k)); return; }
    for (const [x, y] of spots(n, cx, cy, R * 0.78, rand, taken, k)) {
      const rot = rand() * 360;
      if (form === 'leaf') pieces.append(leaf(x, y, s * 1.1, rot, color));
      else if (form === 'chunk') pieces.append(chunk(x, y, s, rot, color));
      else if (form === 'round') pieces.append(round(x, y, s, color));
      else if (form === 'floret') pieces.append(floret(x, y, s, color));
      else if (form === 'slice') pieces.append(slice(x, y, s, rot, color, ['avocado', 'apfel', 'zitrone', 'limette'].includes(zid)));
      else if (form === 'ring') pieces.append(ring(x, y, s, color));
    }
  });
  // frische Kräuter obendrauf
  if (!/shake|pudding|oats|porridge|balls|quark|joghurt|skyr/.test(r.id)) {
    for (let i = 0; i < 4; i++) {
      const a = rand() * Math.PI * 2; const d = rand() * R * 0.55;
      pieces.append(leaf(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 0.5 * k, rand() * 360, i % 2 ? '#3f8a2f' : '#5aa83f'));
    }
  }
}

// Keramik: gedeckte Glasuren, wie auf Food-Fotos
const GLAZES = [
  ['#2f3a44', '#465563'],   // Schiefer
  ['#ece6da', '#fbf8f2'],   // Creme
  ['#3a3633', '#56504b'],   // Anthrazit
  ['#7d9188', '#a2b4ab'],   // Salbei
  ['#c8b296', '#e2d3bd'],   // Sand
  ['#a8573c', '#c6795c'],   // Terrakotta
];
const TABLES = [
  ['#4a3324', '#2c1d14'],   // dunkles Holz
  ['#6b4a31', '#3e2a1c'],   // Nussbaum
  ['#3b3f44', '#24272b'],   // Schiefer
  ['#8a6a4c', '#5a412d'],   // helles Eichenholz
];

function defsFor(id, hue, rand) {
  const [t1, t2] = TABLES[Math.floor(rand() * TABLES.length)];
  return el('defs', null,
    el('linearGradient', { id: `${id}-tbl`, x1: '0', y1: '0', x2: '1', y2: '1' },
      el('stop', { offset: '0', 'stop-color': t1 }), el('stop', { offset: '1', 'stop-color': t2 })),
    el('radialGradient', { id: `${id}-vig`, cx: '45%', cy: '50%', r: '75%' },
      el('stop', { offset: '.55', 'stop-color': '#000', 'stop-opacity': '0' }),
      el('stop', { offset: '1', 'stop-color': '#000', 'stop-opacity': '.45' })),
    el('radialGradient', { id: `${id}-light`, cx: '30%', cy: '20%', r: '60%' },
      el('stop', { offset: '0', 'stop-color': '#fff6e0', 'stop-opacity': '.28' }),
      el('stop', { offset: '1', 'stop-color': '#fff6e0', 'stop-opacity': '0' })),
    el('radialGradient', { id: `${id}-inner`, cx: '50%', cy: '50%', r: '50%' },
      el('stop', { offset: '.72', 'stop-color': '#000', 'stop-opacity': '0' }),
      el('stop', { offset: '1', 'stop-color': '#000', 'stop-opacity': '.38' })),
    el('linearGradient', { id: `${id}-wall`, x1: '0', y1: '0', x2: '1', y2: '1' },
      el('stop', { offset: '0', 'stop-color': '#000', 'stop-opacity': '.28' }),
      el('stop', { offset: '.6', 'stop-color': '#000', 'stop-opacity': '0' }),
      el('stop', { offset: '1', 'stop-color': '#fff', 'stop-opacity': '.18' })),
    el('filter', { id: `${id}-sh`, x: '-30%', y: '-30%', width: '160%', height: '160%' },
      el('feDropShadow', { dx: '4', dy: '7', stdDeviation: '6', 'flood-color': '#000', 'flood-opacity': '.5' })),
    el('filter', { id: `${id}-pc`, x: '-10%', y: '-10%', width: '120%', height: '120%' },
      el('feDropShadow', { dx: '.7', dy: '1.3', stdDeviation: '.8', 'flood-color': '#2a1608', 'flood-opacity': '.45' })),
    el('filter', { id: `${id}-tex`, x: '0', y: '0', width: '100%', height: '100%' },
      el('feTurbulence', { type: 'fractalNoise', baseFrequency: '.9', numOctaves: '2', seed: String(Math.floor(rand() * 50)), result: 'n' }),
      el('feColorMatrix', { in: 'n', type: 'saturate', values: '0', result: 'g' }),
      el('feComponentTransfer', { in: 'g', result: 'gg' },
        el('feFuncR', { type: 'linear', slope: '.5', intercept: '.64' }),
        el('feFuncG', { type: 'linear', slope: '.5', intercept: '.64' }),
        el('feFuncB', { type: 'linear', slope: '.5', intercept: '.62' })),
      el('feBlend', { in: 'SourceGraphic', in2: 'gg', mode: 'multiply', result: 'b' }),
      el('feComposite', { in: 'b', in2: 'SourceGraphic', operator: 'in' })),
    el('filter', { id: `${id}-blur`, x: '-50%', y: '-50%', width: '200%', height: '200%' },
      el('feGaussianBlur', { stdDeviation: '2.2' })),
    el('linearGradient', { id: `${id}-wood`, x1: '0', y1: '0', x2: '1', y2: '1' },
      el('stop', { offset: '0', 'stop-color': '#d2a46c' }), el('stop', { offset: '1', 'stop-color': '#a06c3c' })),
    el('linearGradient', { id: `${id}-drink`, x1: '0', y1: '0', x2: '1', y2: '0' },
      el('stop', { offset: '0', 'stop-color': '#ffffff', 'stop-opacity': '0' }),
      el('stop', { offset: '.2', 'stop-color': '#ffffff', 'stop-opacity': '.45' }),
      el('stop', { offset: '.35', 'stop-color': '#ffffff', 'stop-opacity': '0' })));
}

/** Holztisch mit Maserung, Leinenserviette und etwas Deko. */
function table(svg, id, hue, rand) {
  svg.append(el('rect', { width: 200, height: 125, fill: `url(#${id}-tbl)` }));
  const grain = el('g', { fill: 'none', 'stroke-linecap': 'round' });
  for (let i = 0; i < 14; i++) {
    const y = i * 9 + rand() * 4;
    grain.append(el('path', { d: `M-5 ${y.toFixed(1)} C50 ${(y + rand() * 6 - 3).toFixed(1)} 120 ${(y + rand() * 6 - 3).toFixed(1)} 205 ${(y + rand() * 4 - 2).toFixed(1)}`, stroke: i % 3 ? 'rgba(0,0,0,.16)' : 'rgba(255,255,255,.07)', 'stroke-width': 0.6 + rand() }));
  }
  for (const y of [40, 84]) grain.append(el('path', { d: `M0 ${y} H200`, stroke: 'rgba(0,0,0,.35)', 'stroke-width': 1.2 }));
  svg.append(grain);
  // Leinenserviette unten rechts
  const nap = el('g', { transform: `rotate(${-14 + rand() * 8} 170 100)` });
  const nc = `hsl(${(hue + 160) % 360} 22% 80%)`;
  nap.append(el('rect', { x: 140, y: 70, width: 90, height: 70, rx: 3, fill: nc }));
  for (let i = 0; i < 6; i++) nap.append(el('path', { d: `M140 ${76 + i * 10} H230`, stroke: 'rgba(0,0,0,.07)', 'stroke-width': 1 }));
  nap.append(el('path', { d: 'M146 70 V140', stroke: `hsl(${(hue + 160) % 360} 35% 55%)`, 'stroke-width': 2, opacity: 0.6 }));
  svg.append(nap);
  // Besteck auf der Serviette
  svg.append(el('g', { stroke: '#cfd3d8', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: 0.9 },
    el('path', { d: 'M166 82 L186 122' }), el('path', { d: 'M174 80 L193 117', 'stroke-width': 2.2 })));
}

/** Etwas Garnitur neben dem Gefäß (Kräuter, Pfeffer, eine Zutat). */
function scatter(svg, r, rand) {
  const g = el('g');
  const top = toppingsFor(r).filter(([i]) => ['round', 'slice', 'chunk', 'leaf', 'floret'].includes(LOOK[i][1]));
  const spotsOut = [[22, 18], [30, 104], [176, 22], [14, 62]];
  spotsOut.forEach(([x, y], i) => {
    if (i === 0 && top[0]) {
      const [c, f] = LOOK[top[0][0]];
      if (f === 'round') { g.append(round(x, y, 1.4, c)); g.append(round(x + 8, y + 5, 1.3, c)); }
      else if (f === 'slice') g.append(slice(x, y, 1.3, rand() * 360, c, ['avocado', 'apfel', 'zitrone', 'limette'].includes(top[0][0])));
      else if (f === 'chunk') g.append(chunk(x, y, 1.2, rand() * 360, c));
      else if (f === 'floret') g.append(floret(x, y, 1.2, c));
      else g.append(leaf(x, y, 1.2, rand() * 360, c));
    } else if (i === 1) {
      for (let j = 0; j < 5; j++) g.append(el('circle', { cx: x + rand() * 12, cy: y + rand() * 8, r: 1.2, fill: '#1e1712' }));
    } else {
      g.append(leaf(x, y, 0.9, rand() * 360, '#4f9a3a'));
      g.append(leaf(x + 6, y + 4, 0.7, rand() * 360, '#3f8a2f'));
    }
  });
  svg.append(el('g', { filter: 'none', opacity: 0.95 }, g));
}

/** SVG-Bild eines Rezepts (viewBox 200×125, skaliert frei). */
export function recipeSvg(r) {
  const id = `rb${++uid}`;
  const rand = rng(r.id || r.name || 'x');
  const hue = r.hue ?? 30;
  const vessel = vesselOf(r);
  const svg = el('svg', { viewBox: '0 0 200 125', preserveAspectRatio: 'xMidYMid slice', class: 'rsvg', 'aria-hidden': 'true' }, defsFor(id, hue, rand));
  table(svg, id, hue, rand);
  scatter(svg, r, rand);
  const finish = () => {
    svg.append(el('rect', { width: 200, height: 125, fill: `url(#${id}-light)` }));
    svg.append(el('rect', { width: 200, height: 125, fill: `url(#${id}-vig)` }));
    return svg;
  };

  if (vessel === 'glass') {
    const drink = toppingsFor(r).find(([i]) => ['kakao', 'beeren', 'mango', 'banane'].includes(i));
    const color = drink ? (drink[0] === 'banane' ? '#f0d98a' : LOOK[drink[0]][0]) : '#e9d7b8';
    const g = el('g', { filter: `url(#${id}-sh)` });
    g.append(el('path', { d: 'M68 8 L132 8 L123 118 L77 118 Z', fill: 'rgba(255,255,255,.18)', stroke: 'rgba(255,255,255,.75)', 'stroke-width': 1.6 }));
    g.append(el('path', { d: 'M70.5 26 L129.5 26 L123 116 L77 116 Z', fill: mix(color, '#ffffff', 0.1), filter: `url(#${id}-tex)` }));
    g.append(el('path', { d: 'M70.5 26 L129.5 26 L128.6 36 L71.4 36 Z', fill: mix(color, '#ffffff', 0.55) }));
    g.append(el('path', { d: 'M68 8 L132 8 L123 118 L77 118 Z', fill: `url(#${id}-drink)` }));
    g.append(el('path', { d: 'M112 -4 L100 66', stroke: '#e35d5b', 'stroke-width': 4.5, 'stroke-linecap': 'round' }));
    g.append(el('path', { d: 'M112 -4 L100 66', stroke: 'rgba(255,255,255,.4)', 'stroke-width': 1.2, transform: 'translate(-1 0)' }));
    if (r.ing.some(([i]) => i === 'banane')) g.append(slice(132, 14, 1.5, 0, '#f4dc7a', false));
    if (r.ing.some(([i]) => i === 'beeren')) { g.append(round(80, 22, 1.4, '#5a2d73')); g.append(round(88, 20, 1.3, '#7a2033')); }
    svg.append(g);
    return finish();
  }

  if (vessel === 'board') {
    const g = el('g', { filter: `url(#${id}-sh)` });
    g.append(el('rect', { x: 12, y: 8, width: 152, height: 108, rx: 12, fill: `url(#${id}-wood)` }));
    g.append(el('rect', { x: 156, y: 50, width: 24, height: 16, rx: 8, fill: '#a06c3c' }));
    for (let i = 0; i < 6; i++) g.append(el('path', { d: `M18 ${20 + i * 17} q66 ${rand() * 6 - 3} 140 0`, stroke: 'rgba(80,40,10,.15)', 'stroke-width': 1, fill: 'none' }));
    svg.append(g);
    const bread = r.ing.find(([i]) => i === 'vollkornbrot' || i === 'tortilla');
    const food = el('g');
    if (bread) {
      const isWrap = bread[0] === 'tortilla';
      const shapes = isWrap ? [[62, 62, -18], [112, 64, 14]] : [[60, 62, -8], [114, 62, 9]];
      for (const [x, y, rot] of shapes) {
        const piece = el('g', { transform: `rotate(${rot} ${x} ${y})`, filter: `url(#${id}-pc)` });
        if (isWrap) {
          piece.append(el('rect', { x: x - 23, y: y - 34, width: 46, height: 68, rx: 20, fill: '#ecd29a', stroke: '#c9a565', 'stroke-width': 1.5 }));
          for (let j = 0; j < 4; j++) piece.append(el('circle', { cx: x - 12 + rand() * 24, cy: y + rand() * 26, r: 2 + rand() * 2, fill: '#c98f4a', opacity: 0.55 }));
          piece.append(el('ellipse', { cx: x, cy: y - 25, rx: 19, ry: 9, fill: '#e9efd8' }));
          drawFood(piece, { ...r, ing: r.ing.filter(([i]) => i !== 'tortilla') }, x, y - 25, 15, rand, id);
        } else {
          piece.append(el('path', { d: `M${x - 25} ${y + 30} L${x - 25} ${y - 16} Q${x - 25} ${y - 34} ${x} ${y - 34} Q${x + 25} ${y - 34} ${x + 25} ${y - 16} L${x + 25} ${y + 30} Z`, fill: '#6a3c1a' }));
          piece.append(el('path', { d: `M${x - 21} ${y + 26} L${x - 21} ${y - 14} Q${x - 21} ${y - 30} ${x} ${y - 30} Q${x + 21} ${y - 30} ${x + 21} ${y - 14} L${x + 21} ${y + 26} Z`, fill: '#b98048', filter: `url(#${id}-tex)` }));
          drawFood(piece, { ...r, ing: r.ing.filter(([i]) => i !== 'vollkornbrot') }, x, y, 19, rand, id);
        }
        food.append(piece);
      }
    } else {
      const dip = toppingsFor(r).find(([i]) => ['hummus', 'erdnussbutter', 'tahini'].includes(i));
      if (dip) {
        food.append(el('circle', { cx: 56, cy: 62, r: 29, fill: GLAZES[1][1], filter: `url(#${id}-sh)` }));
        food.append(el('circle', { cx: 56, cy: 62, r: 22, fill: LOOK[dip[0]][0], filter: `url(#${id}-tex)` }));
        food.append(el('circle', { cx: 56, cy: 62, r: 22, fill: `url(#${id}-inner)` }));
        food.append(el('path', { d: 'M42 58 q14 -10 28 2', stroke: 'rgba(255,255,255,.35)', 'stroke-width': 2.2, fill: 'none' }));
        food.append(el('circle', { cx: 56, cy: 62, r: 3, fill: '#c9b03a', opacity: 0.8 }));
        drawFood(food, { ...r, ing: r.ing.filter(([i]) => i !== dip[0]) }, 114, 62, 34, rand, id);
      } else {
        drawFood(food, r, 88, 62, 46, rand, id);
      }
    }
    svg.append(food);
    return finish();
  }

  // Schüssel oder Teller – Nahaufnahme, das Essen füllt das Bild
  const cx = 92; const cy = 63;
  const bowl = vessel === 'bowl';
  const [gDark, gLight] = GLAZES[Math.floor(rand() * GLAZES.length)];
  const R = bowl ? 60 : 64;
  const plate = el('g', { filter: `url(#${id}-sh)` });
  plate.append(el('circle', { cx, cy, r: R, fill: gDark }));
  plate.append(el('circle', { cx: cx - 1, cy: cy - 1, r: R - 1.5, fill: gLight }));
  if (bowl) plate.append(el('circle', { cx, cy, r: R - 5, fill: `url(#${id}-wall)` }));
  else plate.append(el('circle', { cx, cy, r: R - 13, fill: 'none', stroke: 'rgba(0,0,0,.08)', 'stroke-width': 1.5 }));
  svg.append(plate);
  const food = el('g');
  const foodR = bowl ? R - 9 : R - 13;
  if (!bowl) {
    const shape = blob(cx, cy, foodR, rand);
    const clip = el('clipPath', { id: `${id}-clip` }, el('path', { d: shape }));
    svg.querySelector('defs').append(clip);
    food.append(el('path', { d: shape, fill: 'rgba(0,0,0,.25)', transform: 'translate(1.5 2.5)' }));
    const inner = el('g', { 'clip-path': `url(#${id}-clip)` });
    inner.append(el('path', { d: shape, fill: '#efe1c4' }));
    drawFood(inner, r, cx, cy, foodR, rand, id);
    food.append(inner);
  } else {
    const clip = el('clipPath', { id: `${id}-clip` }, el('circle', { cx, cy, r: foodR }));
    svg.querySelector('defs').append(clip);
    const inner = el('g', { 'clip-path': `url(#${id}-clip)` });
    inner.append(el('circle', { cx, cy, r: foodR, fill: '#e9dcc0' }));
    drawFood(inner, r, cx, cy, foodR, rand, id);
    inner.append(el('circle', { cx, cy, r: foodR, fill: `url(#${id}-inner)` }));
    food.append(inner);
  }
  svg.append(food);
  // Glanzlichter
  const gl = el('g', { fill: 'none', stroke: '#fff', 'stroke-linecap': 'round' });
  gl.append(el('path', { d: `M${cx - foodR * 0.62} ${cy - foodR * 0.2} q${foodR * 0.12} ${-foodR * 0.38} ${foodR * 0.45} ${-foodR * 0.48}`, 'stroke-width': 2.2, opacity: 0.35 }));
  gl.append(el('path', { d: `M${cx - foodR * 0.3} ${cy - foodR * 0.62} q${foodR * 0.1} -2 ${foodR * 0.2} -1`, 'stroke-width': 1.6, opacity: 0.3 }));
  if (bowl) gl.append(el('path', { d: `M${cx - R * 0.72} ${cy - R * 0.55} a${R - 2} ${R - 2} 0 0 1 ${R * 0.55} ${-R * 0.38}`, 'stroke-width': 1.8, opacity: 0.4 }));
  svg.append(gl);
  // Dampf über warmen Gerichten – weich gezeichnet
  const hot = !(r.allTags || []).some((t) => ['kalt', 'ohnekochen'].includes(t));
  if (hot) {
    const steam = el('g', { class: 'rsvg-steam', fill: 'none', stroke: 'rgba(255,255,255,.55)', 'stroke-width': 5, 'stroke-linecap': 'round', filter: `url(#${id}-blur)` });
    [-16, 2, 18].forEach((dx, i) => steam.append(el('path', {
      d: `M${cx + dx} ${cy - 14} q-7 -10 0 -20 q7 -10 0 -20`, style: `animation-delay:${i * 0.6}s`,
    })));
    svg.append(steam);
  }
  return finish();
}

/** Unregelmäßiger, weicher Umriss für Essen auf dem Teller. */
function blob(cx, cy, R, rand) {
  const n = 9; const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2; const rr = R * (0.82 + rand() * 0.22);
    pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.92]);
  }
  let d = `M${(pts[0][0] + pts[n - 1][0]) / 2} ${(pts[0][1] + pts[n - 1][1]) / 2}`;
  for (let i = 0; i < n; i++) {
    const p = pts[i]; const q = pts[(i + 1) % n];
    d += ` Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${((p[0] + q[0]) / 2).toFixed(1)} ${((p[1] + q[1]) / 2).toFixed(1)}`;
  }
  return d + 'Z';
}

export const hasIngredientLook = (r) => !!r?.ing?.some(([i]) => LOOK[i] && INGREDIENTS[i]);
