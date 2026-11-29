// Kochmodus: Rezept Schritt für Schritt im Vollbild, Bildschirm bleibt an (Wake Lock),
// Zeitangaben in den Schritten („20 Min.“) lassen sich als Timer starten.
// Timer laufen weiter, wenn der Kochmodus geschlossen wird (Ende = Vibration, Ton, Hinweis).

import { h, icon, toast } from '../../core/ui.js';
import { INGREDIENTS, formatAmount } from './food-data.js';

// ---------- Timer (modulweit, überleben das Schließen) ----------
const timers = [];          // {id, label, end, total, done}
let tick = null;
const listeners = new Set();
const notify = () => listeners.forEach((fn) => fn());

/** Zeitangaben in einem Schritt finden: „5 Min.“, „6–8 Min.“, „1 Std.“ → [{text, sec, label}] */
export function findTimes(step) {
  const out = [];
  const re = /(\d+)(?:\s*[–-]\s*(\d+))?\s*(Min|Std|Stunde|Sek)/g;
  let m;
  while ((m = re.exec(step))) {
    const unit = m[3] === 'Sek' ? 1 : m[3] === 'Min' ? 60 : 3600;
    const a = Number(m[1]);
    if (!a) continue;
    const u = m[3] === 'Sek' ? 'Sek.' : m[3] === 'Min' ? 'Min.' : 'Std.';
    out.push({ sec: a * unit, label: m[2] ? `${a}–${m[2]} ${u}` : `${a} ${u}`, range: !!m[2] });
  }
  return out;
}

const fmt = (s) => {
  s = Math.max(0, Math.ceil(s));
  const hh = Math.floor(s / 3600), mm = Math.floor((s % 3600) / 60), ss = s % 60;
  return (hh ? hh + ':' + String(mm).padStart(2, '0') : mm) + ':' + String(ss).padStart(2, '0');
};

function beep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [0, 0.35, 0.7].forEach((t) => {
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.frequency.value = 880; o.connect(g); g.connect(ctx.destination);
      g.gain.setValueAtTime(0.0001, ctx.currentTime + t);
      g.gain.exponentialRampToValueAtTime(0.4, ctx.currentTime + t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + t + 0.25);
      o.start(ctx.currentTime + t); o.stop(ctx.currentTime + t + 0.3);
    });
    setTimeout(() => ctx.close(), 1500);
  } catch { /* kein Ton möglich */ }
}

function runTick() {
  const now = Date.now();
  for (const t of timers) {
    if (!t.done && now >= t.end) {
      t.done = true;
      navigator.vibrate?.([300, 150, 300, 150, 300]);
      beep();
      toast(`⏰ ${t.label} sind um${t.range ? ' – kurz prüfen' : ''}`);
    }
  }
  if (!timers.some((t) => !t.done)) { clearInterval(tick); tick = null; }
  notify();
}

export function startTimer(label, sec, range = false) {
  timers.push({ id: Math.random().toString(36).slice(2), label, total: sec, end: Date.now() + sec * 1000, done: false, range });
  if (!tick) tick = setInterval(runTick, 500);
  document.addEventListener('visibilitychange', runTick, { once: true });
  notify();
}
const stopTimer = (id) => { const i = timers.findIndex((t) => t.id === id); if (i >= 0) timers.splice(i, 1); notify(); };

// ---------- Bildschirm anlassen ----------
function keepAwake() {
  let lock = null; let active = true;
  const req = async () => { try { if (active && document.visibilityState === 'visible' && 'wakeLock' in navigator) lock = await navigator.wakeLock.request('screen'); } catch { /* nicht erlaubt */ } };
  const onVis = () => { if (document.visibilityState === 'visible') req(); };
  document.addEventListener('visibilitychange', onVis);
  req();
  return () => { active = false; document.removeEventListener('visibilitychange', onVis); lock?.release().catch(() => {}); };
}

// ---------- Vollbild-Ansicht ----------
/** Kochmodus öffnen. n = Personenzahl für die Mengen. */
export function openCookMode(r, n = 1) {
  const steps = r.steps || [];
  let i = 0;
  let showIng = false;
  const release = keepAwake();

  const counter = h('span', { class: 'cook-count' });
  const stepBox = h('div', { class: 'cook-step' });
  const timerBar = h('div', { class: 'cook-timers' });
  const ingBox = h('ul', { class: 'ing-list cook-ing' }, r.ing.filter(([id]) => id !== 'gewuerze').map(([id, g, note]) => {
    const z = INGREDIENTS[id];
    return h('li', null, h('span', { class: 'ing-emoji' }, z.emoji),
      h('span', { class: 'ing-amt' }, n === 1 ? formatAmount(id, g, note) : formatAmount(id, g * n)), h('span', null, z.name));
  }), r.spice ? h('li', null, h('span', { class: 'ing-emoji' }, '🧂'), h('span', null, r.spice)) : null);
  const ingWrap = h('div', { class: 'cook-ing-wrap', hidden: true }, ingBox);
  const ingBtn = h('button', { class: 'btn small', onclick: () => { showIng = !showIng; ingWrap.hidden = !showIng; ingBtn.classList.toggle('active', showIng); } }, '🥕 Zutaten');
  const prev = h('button', { class: 'btn cook-nav', onclick: () => go(-1) }, icon('chevL', 20), ' Zurück');
  const next = h('button', { class: 'btn btn-primary cook-nav', onclick: () => go(1) });
  const dots = h('div', { class: 'cook-dots' });

  const renderTimers = () => {
    timerBar.replaceChildren(...timers.map((t) => h('div', { class: 'cook-timer' + (t.done ? ' done' : '') },
      h('span', null, '⏱'),
      h('strong', null, t.done ? 'Fertig!' : fmt((t.end - Date.now()) / 1000)),
      h('span', { class: 'small muted' }, t.label),
      h('button', { class: 'icon-btn small', 'aria-label': 'Timer entfernen', onclick: () => stopTimer(t.id) }, icon('x', 16)))));
    timerBar.hidden = !timers.length;
  };

  const render = () => {
    const st = steps[i] || '';
    counter.textContent = `Schritt ${i + 1} von ${steps.length}`;
    const times = findTimes(st);
    stepBox.replaceChildren(
      h('p', { class: 'cook-text' }, st),
      times.length ? h('div', { class: 'btn-row cook-start' }, times.map((t) => h('button', {
        class: 'btn', onclick: () => { startTimer(t.label, t.sec, t.range); toast(`Timer ${t.label} läuft`); },
      }, '⏱ ', t.label, ' starten'))) : null);
    prev.disabled = i === 0;
    next.replaceChildren(...(i === steps.length - 1 ? [icon('check', 20), ' Fertig'] : ['Weiter ', icon('chevR', 20)]));
    dots.replaceChildren(...steps.map((_, k) => h('span', { class: k === i ? 'on' : k < i ? 'past' : '' })));
  };
  const go = (d) => {
    if (d > 0 && i === steps.length - 1) { close(); toast('Guten Appetit! 🌱'); return; }
    i = Math.max(0, Math.min(steps.length - 1, i + d));
    render();
  };

  const root = h('div', { class: 'cook-mode', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Kochmodus: ' + r.name },
    h('div', { class: 'cook-head' },
      h('div', null, h('div', { class: 'eyebrow' }, 'Kochmodus · Bildschirm bleibt an'), h('h2', null, r.name)),
      h('button', { class: 'icon-btn', 'aria-label': 'Kochmodus beenden', onclick: () => close() }, icon('x'))),
    h('div', { class: 'cook-tools' }, counter, ingBtn),
    ingWrap, timerBar, stepBox, dots,
    h('div', { class: 'cook-foot' }, prev, next));

  // Wischen links/rechts = Schritt vor/zurück
  let x0 = null;
  stepBox.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  stepBox.addEventListener('touchend', (e) => {
    if (x0 == null) return;
    const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 60) go(dx < 0 ? 1 : -1);
  });
  const onKey = (e) => { if (e.key === 'ArrowRight') go(1); else if (e.key === 'ArrowLeft') go(-1); else if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);
  listeners.add(renderTimers);
  const onBack = () => close(true);
  history.pushState({ cook: true }, '');
  window.addEventListener('popstate', onBack);

  let closed = false;
  function close(fromBack = false) {
    if (closed) return;
    closed = true;
    release();
    listeners.delete(renderTimers);
    document.removeEventListener('keydown', onKey);
    window.removeEventListener('popstate', onBack);
    if (!fromBack && history.state?.cook) history.back();
    document.body.classList.remove('no-scroll');
    root.classList.remove('open');
    setTimeout(() => root.remove(), 200);
    if (timers.some((t) => !t.done)) toast('Timer laufen weiter');
  }

  document.body.append(root);
  document.body.classList.add('no-scroll');
  requestAnimationFrame(() => root.classList.add('open'));
  renderTimers();
  render();
  return { close };
}
