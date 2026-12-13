// Configuración inicial (sin registros ni cuentas: solo para ajustar la app a ti).
import * as store from '../store.js';
import { ic, $$ } from '../ui.js';

let step = 0;
const tmp = {};

export function renderOnboarding(_p, { go, rerender }) {
  const pr = { ...store.get().profile, ...tmp };
  const seg = (key, opts) => `<div class="seg">${opts.map(([v, l]) => `<button data-k="${key}" data-v="${v}" class="${String(pr[key]) === String(v) ? 'on' : ''}">${l}</button>`).join('')}</div>`;
  const steps = [
    `<div class="logo"><div class="mark">${ic('dumbbell')}</div>GYM<b>LOG</b></div>
     <h1 style="font-size:36px;line-height:1.05">Tu progreso,<br><span style="color:var(--blue-2)">basado en evidencia.</span></h1>
     <p class="muted">Registra tus pesos, la app te dice cuándo subir, analiza tu rutina y te explica cada recomendación con estudios científicos verificables.</p>
     <div class="col" style="gap:12px;margin-top:6px">
       ${[['trend', 'Progresión automática', 'Te indica cuándo subir el peso según tus repeticiones y esfuerzo.'], ['list', 'Pega tu rutina', 'Escríbela como quieras; la app la ordena por días y ejercicios.'], ['flask', 'Ciencia verificable', 'Cada consejo enlaza al estudio original en PubMed.'], ['disc', 'Privado y sin conexión', 'Todo se guarda en tu teléfono. Sin cuentas ni registros.']]
         .map(([i, t, s]) => `<div class="row" style="align-items:flex-start;gap:14px"><div class="icon-btn" style="color:var(--blue-2)">${ic(i)}</div><div><div style="font-weight:700">${t}</div><div class="muted small">${s}</div></div></div>`).join('')}
     </div>`,
    `<h2>¿Cuál es tu objetivo principal?</h2><p class="muted small">Define los rangos de repeticiones que la app sugiere cuando tu rutina no los indica.</p>
     ${seg('goal', [['hipertrofia', 'Músculo'], ['fuerza', 'Fuerza'], ['ambos', 'Ambos']])}
     <h2 style="margin-top:12px">¿Cuánto llevas entrenando?</h2>
     ${seg('level', [['principiante', '< 1 año'], ['intermedio', '1–3 años'], ['avanzado', '3+ años']])}
     <h2 style="margin-top:12px">¿Cuántos días vas por semana?</h2>
     ${seg('daysPerWeek', [[2, '2'], [3, '3'], [4, '4'], [5, '5'], [6, '6']])}
     <h2 style="margin-top:12px">Unidad de peso</h2>
     ${seg('unit', [['kg', 'Kilos (kg)'], ['lb', 'Libras (lb)']])}`,
    `<h2>Listo</h2><p class="muted">Ahora pega tu rutina tal como la tengas escrita (notas del teléfono, WhatsApp, PDF copiado…). La app detecta días, ejercicios, series, repeticiones, RIR, peso y descanso.</p>
     <div class="card tight small muted">Ejemplo:<br><span style="color:var(--text-2)">Día 1 – Pecho<br>Press banca 4x8-10<br>Aperturas en polea 3x12 RIR 1</span></div>
     <p class="disclaimer" style="text-align:left;padding:0">Aviso: la app ofrece información basada en evidencia científica y no reemplaza el consejo médico. Si tienes una lesión o una condición de salud, consulta a un profesional.</p>`,
  ];
  const html = `<div class="onb">
    <div class="row">${[0, 1, 2].map((i) => `<div style="flex:1;height:4px;border-radius:2px;background:${i <= step ? 'var(--blue)' : 'var(--line-2)'}"></div>`).join('')}</div>
    ${steps[step]}
    <div style="flex:1"></div>
    <div class="col">
      ${step < 2 ? `<button class="btn primary lg block" data-next>Continuar</button>` : `<button class="btn primary lg block" data-done="paste">${ic('list')}Pegar mi rutina</button><button class="btn ghost block" data-done="skip">Explorar primero</button>`}
      ${step > 0 ? '<button class="btn ghost block" data-prev>Atrás</button>' : ''}
    </div></div>`;
  return {
    html, hideNav: true,
    bind(root) {
      $$('[data-k]', root).forEach((b) => b.onclick = () => { const v = b.dataset.v; tmp[b.dataset.k] = isNaN(+v) ? v : +v; rerender(); });
      const n = root.querySelector('[data-next]'); if (n) n.onclick = () => { step++; rerender(); };
      const p = root.querySelector('[data-prev]'); if (p) p.onclick = () => { step--; rerender(); };
      $$('[data-done]', root).forEach((b) => b.onclick = () => {
        store.update((s) => { Object.assign(s.profile, tmp, { onboarded: true }); });
        step = 0;
        if (b.dataset.done === 'paste') go('routine', { import: true }, { replace: true }); else go('today', {}, { replace: true });
      });
    },
  };
}
