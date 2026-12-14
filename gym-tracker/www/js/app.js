// Arranque, navegación y pantallas principales.
import * as store from './store.js';
import { loadExtended } from './library.js';
import { ic, $, $$, showRef, closeTopSheet, bindCharts, toast } from './ui.js';
import { onBack, onResume, exitApp, isNative } from './native.js';
import { initCloud, schedule, inClaude } from './cloud.js';
import { renderToday } from './views/today.js';
import { renderRoutine } from './views/routine.js';
import { renderWorkout } from './views/workout.js';
import { renderProgress } from './views/progress.js';
import { renderLibrary } from './views/library.js';
import { renderScience } from './views/science.js';
import { renderSettings } from './views/settings.js';
import { renderOnboarding } from './views/onboarding.js';

const TABS = [
  ['today', 'Hoy', 'home'], ['routine', 'Rutina', 'list'], ['progress', 'Progreso', 'chart'], ['library', 'Ejercicios', 'book'], ['science', 'Ciencia', 'flask'],
];
const VIEWS = { today: renderToday, routine: renderRoutine, workout: renderWorkout, progress: renderProgress, library: renderLibrary, science: renderScience, settings: renderSettings, onboarding: renderOnboarding };

const nav = { stack: [], cur: { name: 'today', params: {} } };
export function go(name, params = {}, { replace = false } = {}) {
  if (!replace && nav.cur) nav.stack.push(nav.cur);
  nav.cur = { name, params };
  render(true);
}
export function back() {
  if (closeTopSheet()) return true;
  if (nav.stack.length) { nav.cur = nav.stack.pop(); render(true); return true; }
  return false;
}
export function tab(name) { nav.stack = []; nav.cur = { name, params: {} }; render(true); }
export const current = () => nav.cur;

let scrollMemo = {};
export function render(resetScroll = false) {
  const app = $('#app');
  const st = store.get();
  if (!st.profile.onboarded && nav.cur.name !== 'onboarding') nav.cur = { name: 'onboarding', params: {} };
  const key = nav.cur.name;
  if (!resetScroll) scrollMemo[key] = window.scrollY;
  const view = VIEWS[key] || renderToday;
  try {
    const out = view(nav.cur.params, { go, back, tab, rerender: () => render(false) });
    app.innerHTML = out.html + (out.hideNav ? '' : navHtml(key));
    app.style.paddingBottom = out.hideNav ? '24px' : '';
    bindCharts(app);
    out.bind && out.bind(app);
    window.scrollTo(0, resetScroll ? 0 : (scrollMemo[key] || 0));
    window.__gymlogOk = true;
  } catch (e) {
    console.error('Error al mostrar', key, e);
    if (key !== 'today') { nav.stack = []; nav.cur = { name: 'today', params: {} }; if (!render.retry) { render.retry = true; try { render(true); return; } finally { render.retry = false; } } }
    showCrash(e);
  }
}

// Si algo falla, nunca una pantalla negra: se muestra el error y cómo seguir.
function showCrash(e) {
  window.__gymlogOk = true;
  const msg = String((e && (e.stack || e.message)) || e).slice(0, 600).replace(/[<&>]/g, (c) => ({ '<': '&lt;', '&': '&amp;', '>': '&gt;' }[c]));
  const app = $('#app');
  app.innerHTML = `<div class="crash"><h1>Algo salió mal</h1><p class="muted">Tus datos siguen guardados. Prueba estas opciones:</p>
    <button class="btn primary block" data-crash="reload">Reintentar</button>
    ${store.get().draft ? '<button class="btn ghost block" data-crash="draft">Descartar el entrenamiento en curso</button>' : ''}
    <button class="btn ghost block" data-crash="prev">Volver a la copia anterior de tus datos</button>
    <p class="muted small">Si se repite, copia este texto y mándamelo:</p><pre>${msg}</pre></div>`;
  app.querySelectorAll('[data-crash]').forEach((b) => b.onclick = () => {
    const a = b.dataset.crash;
    if (a === 'draft') store.update((s) => { s.draft = null; }, { silent: true });
    if (a === 'prev') store.restorePrev();
    nav.stack = []; nav.cur = { name: 'today', params: {} };
    try { render(true); } catch (err) { showCrash(err); }
  });
}

function navHtml(active) {
  const activeTab = TABS.some((t) => t[0] === active) ? active : (nav.stack.find((s) => TABS.some((t) => t[0] === s.name)) || {}).name;
  return `<nav class="nav">${TABS.map(([k, l, i]) => `<button data-tab="${k}" class="${k === activeTab ? 'on' : ''}">${ic(i)}<span>${l}</span></button>`).join('')}</nav>`;
}

store.subscribe(() => render(false));

// Delegación global
document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-tab]');
  if (t) { tab(t.dataset.tab); return; }
  const r = e.target.closest('[data-ref]');
  if (r) { e.stopPropagation(); showRef(r.dataset.ref); return; }
  const b = e.target.closest('[data-back]');
  if (b) { back(); }
});

onBack(() => {
  if (back()) return;
  if (nav.cur.name !== 'today') { tab('today'); return; }
  exitApp();
});
onResume(() => { if (nav.cur.name === 'workout') render(false); });

// Avisa si hay un entrenamiento sin terminar
async function boot() {
  // La biblioteca ampliada no detiene el arranque: se espera como mucho 3 s y se termina de cargar después.
  const ext = loadExtended().then(() => { if (extWaited) render(false); });
  let extWaited = false;
  await Promise.race([ext, new Promise((r) => setTimeout(r, 3000))]);
  extWaited = true;
  const st = store.get();
  if (st.draft && st.profile.onboarded) {
    nav.cur = { name: 'workout', params: {} };
    toast('Recuperado tu entrenamiento en curso');
  }
  render(true);
  store.setPersistHook(schedule);
  initCloud(() => {
    const s2 = store.get();
    if (nav.cur.name === 'onboarding' && s2.profile.onboarded) { nav.stack = []; nav.cur = { name: s2.draft ? 'workout' : 'today', params: {} }; }
    render(false);
  });
}
window.addEventListener('error', (e) => console.error(e.message));
boot().catch((e) => { console.error(e); showCrash(e); });

// Fuera de Android (iPhone / navegador): modo sin conexión y almacenamiento persistente
if (!isNative() && !inClaude()) {
  try { if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (_) { /* sin modo sin conexión */ }
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (_) { /* nada */ }
}
