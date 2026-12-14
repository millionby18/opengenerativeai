// Ajustes: perfil, descansos, discos, respaldo y datos.
import * as store from '../store.js';
import { ic, esc, toast, confirmBox, $$ } from '../ui.js';
import { saveFile } from '../native.js';
import { fmt } from '../logic.js';
import { inClaude } from '../cloud.js';

export function renderSettings(_p, { go, rerender }) {
  const st = store.get(); const p = st.profile;
  const seg = (key, opts) => `<div class="seg">${opts.map(([v, l]) => `<button data-k="${key}" data-v="${v}" class="${String(p[key]) === String(v) ? 'on' : ''}">${l}</button>`).join('')}</div>`;
  const html = `<header class="topbar"><button class="icon-btn" data-back>${ic('back')}</button><div class="grow"><h1>Ajustes</h1></div></header>
    <main class="page">
      <div class="card col" style="gap:12px"><div class="card-title" style="margin:0">${ic('target')}Perfil</div>
        <label class="f">Objetivo${seg('goal', [['hipertrofia', 'Músculo'], ['fuerza', 'Fuerza'], ['ambos', 'Ambos']])}</label>
        <label class="f">Experiencia${seg('level', [['principiante', '< 1 año'], ['intermedio', '1–3 años'], ['avanzado', '3+ años']])}</label>
        <label class="f">Días de gimnasio por semana${seg('daysPerWeek', [[2, '2'], [3, '3'], [4, '4'], [5, '5'], [6, '6'], [7, '7']])}</label>
        <label class="f">Unidad${seg('unit', [['kg', 'kg'], ['lb', 'lb']])}</label></div>
      <div class="card col" style="gap:12px"><div class="card-title" style="margin:0">${ic('timer')}Descanso por defecto</div>
        <p class="small muted" style="margin:0">Descansar 2–3 min o más en compuestos produjo más fuerza e hipertrofia que 1 min. Se usan cuando el ejercicio no tiene un descanso propio.</p>
        <div class="grid2"><label class="f">Compuestos (s)<input class="input kbd-num" type="number" inputmode="numeric" data-n="restComp" value="${p.restComp}"></label><label class="f">Aislamientos (s)<input class="input kbd-num" type="number" inputmode="numeric" data-n="restIso" value="${p.restIso}"></label></div></div>
      <div class="card col" style="gap:12px"><div class="card-title" style="margin:0">${ic('disc')}Barra y discos</div>
        <label class="f">Peso de la barra (${p.unit})<input class="input kbd-num" type="number" inputmode="decimal" data-n="barWeight" value="${p.barWeight}"></label>
        <label class="f">Discos disponibles (separados por coma)<input class="input" data-plates value="${p.plates.map(fmt).join(', ')}"></label></div>
      <div class="card col" style="gap:10px"><div class="card-title" style="margin:0">${ic('download')}Respaldo</div>
        <p class="small muted" style="margin:0">${inClaude() ? 'Tus datos se guardan en tu espacio privado de tu cuenta de Claude y se sincronizan entre tus dispositivos. Además puedes descargar una copia.' : 'Tus datos viven solo en este teléfono. Exporta un respaldo y guárdalo en Google Drive o en tu correo. Para restaurarlo, impórtalo aquí.'} ${st.lastBackup ? `Último respaldo: ${new Date(st.lastBackup).toLocaleDateString('es')}.` : 'Aún no has hecho ningún respaldo.'}</p>
        <button class="btn primary block" data-export>${ic('download')}Exportar respaldo</button>
        <label class="btn block">${ic('upload')}Importar respaldo<input type="file" accept="application/json,.json,text/plain" data-import hidden></label></div>
      <div class="card col" style="gap:10px"><div class="card-title" style="margin:0">${ic('info')}Acerca de</div>
        <p class="small muted" style="margin:0">GymLog 1.0. Imágenes de ejercicios: Free Exercise DB (dominio público). Tipografías: Inter y Barlow Condensed (SIL Open Font License).</p>
        <p class="small muted" style="margin:0">${st.sessions.length} ${(st.sessions.length) === 1 ? 'sesión' : 'sesiones'} · ${st.routines.length} ${(st.routines.length) === 1 ? 'rutina' : 'rutinas'} · ${st.custom.length} ${(st.custom.length) === 1 ? 'ejercicio' : 'ejercicios'} personalizados</p>
        <button class="btn danger block" data-reset>${ic('trash')}Borrar todos los datos</button></div>
      <p class="disclaimer">La información de esta app se basa en evidencia científica y no reemplaza el consejo médico. Si tienes una lesión o una condición de salud, consulta a un profesional.</p>
    </main>`;
  return {
    html, hideNav: true,
    bind(root) {
      $$('[data-k]', root).forEach((b) => b.onclick = () => { const v = b.dataset.v; store.update((s) => { s.profile[b.dataset.k] = isNaN(+v) ? v : +v; }); rerender(); });
      $$('[data-n]', root).forEach((i) => i.addEventListener('change', () => { const v = parseFloat(i.value.replace(',', '.')); if (!isNaN(v)) store.update((s) => { s.profile[i.dataset.n] = v; }, { silent: true }); }));
      root.querySelector('[data-plates]').addEventListener('change', (e) => { const arr = e.target.value.split(/[,;\s]+/).map((x) => parseFloat(x.replace(',', '.'))).filter((x) => x > 0); if (arr.length) store.update((s) => { s.profile.plates = arr.sort((a, b) => b - a); }, { silent: true }); });
      root.querySelector('[data-export]').onclick = async () => {
        try {
          await saveFile(`gymlog-respaldo-${store.todayISO()}.json`, store.exportJSON());
          store.update((s) => { s.lastBackup = Date.now(); }, { silent: true });
          toast('Respaldo listo');
        } catch (e) { toast('No se pudo exportar: ' + e.message); }
      };
      root.querySelector('[data-import]').addEventListener('change', async (e) => {
        const file = e.target.files[0]; if (!file) return;
        const text = await file.text();
        if (!(await confirmBox('¿Restaurar respaldo?', 'Reemplazará todos los datos actuales por los del archivo.', 'Restaurar', true))) return;
        try { store.importJSON(text); toast('Respaldo restaurado'); go('today', {}, { replace: true }); } catch (err) { toast(err.message); }
      });
      root.querySelector('[data-reset]').onclick = async () => {
        if (!(await confirmBox('¿Borrar todo?', 'Se eliminarán rutinas, historial y ajustes. Esta acción no se puede deshacer. Exporta un respaldo antes.', 'Borrar todo', true))) return;
        store.resetAll(); go('onboarding', {}, { replace: true });
      };
    },
  };
}
