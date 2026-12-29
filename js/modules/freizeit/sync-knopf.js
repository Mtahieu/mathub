// Kleiner Sync-Knopf (Startseite, oben rechts): holt per Tipp den kompletten Stand der gekoppelten Handys.
// Der Punkt zeigt, ob beide gleich sind: grün = geprüft gleich, orange = noch nicht gleich bzw. andere App-Version.

import { on } from '../../core/events.js';
import { h, icon, toast } from '../../core/ui.js';
import { errorText, fetchPeers, openCheck, statusText, syncStatus } from './verbindung.js';

const changes = (n) => `${n} ${n === 1 ? 'Änderung' : 'Änderungen'}`;

function resultText({ changed, from, error, status, answered }) {
  if (error) return errorText(error);
  const [cls, head, sub] = statusText(status);
  const names = status.peers.map((p) => p.name || 'dem anderen Handy').join(', ');
  const got = changed ? `${changes(changed)} von ${[...from].join(', ')} geholt` : '';
  if (cls === 'ok') return got ? `${got} – jetzt gleicher Stand ✓` : `Gleicher Stand wie ${names} ✓`;
  if (status.outdated.length || !status.peers.length) return `${got ? got + '. ' : ''}${head}: ${sub}`;
  return `${got || 'Nichts Neues'}. ${answered ? 'Der Rest gleicht sich gleich ab.' : `Dein Stand liegt für ${names} bereit.`}`;
}

let running = null;
/** Abgleichen mit Drehsymbol am Knopf und kurzer Rückmeldung. */
export function runSync(btn) {
  btn?.classList.add('syncing'); btn?.setAttribute('aria-busy', 'true');
  running ||= fetchPeers().finally(() => { running = null; });
  return running
    .then((r) => toast(resultText(r), { duration: 5000, action: 'Details', onAction: () => { if (r.error || /verbinden/.test(location.hash)) openCheck(); else location.hash = '/verbinden'; } }))
    .catch((err) => toast(errorText(String(err.message || err))))
    .finally(() => { btn?.classList.remove('syncing'); btn?.removeAttribute('aria-busy'); });
}

/** Der Knopf; null, solange keine Handys gekoppelt sind. */
export async function syncButton() {
  if (!(await syncStatus()).paired) return null;
  const dot = h('span', { class: 'sync-dot' });
  const btn = h('button', { type: 'button', class: 'icon-btn sync-btn', onclick: () => runSync(btn).then(draw) }, icon('refresh', 22), dot);
  async function draw() {
    const [cls, head] = statusText(await syncStatus());
    btn.dataset.state = cls;
    btn.setAttribute('aria-label', `Jetzt abgleichen (${head})`);
  }
  let timer = null;
  const soon = () => { if (!btn.isConnected) { off(); off2(); return; } clearTimeout(timer); timer = setTimeout(draw, 300); };
  const off = on('verbindung:changed', soon); const off2 = on('data:changed', soon);
  await draw();
  if (running) { btn.classList.add('syncing'); running.finally(() => btn.classList.remove('syncing')); }
  return btn;
}
