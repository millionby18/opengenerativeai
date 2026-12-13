// Ciencia: principios con nivel de evidencia y todas las fuentes.
import { PRINCIPLES, REFS, refUrl } from '../../data/science.js';
import { ic, esc, refChips, $$ } from '../ui.js';
import { openUrl } from '../native.js';

let view = 'principios';

export function renderScience(_p, { rerender }) {
  const principles = PRINCIPLES.map((p) => `<div class="card tight"><div class="card-title">${ic(p.icon)}<span class="grow" style="color:var(--text)">${esc(p.title)}</span><span class="ev ev-${p.ev}">${p.ev}</span></div><p class="small" style="margin:0;color:var(--text-2)">${esc(p.text)}</p>${refChips(p.refs)}</div>`).join('');
  const refs = Object.entries(REFS).sort((a, b) => b[1].y - a[1].y).map(([id, r]) => `<div class="ex-row tap" data-open="${id}" style="align-items:flex-start"><div class="grow"><div class="small" style="font-weight:600;line-height:1.35">${esc(r.t)}</div><div class="tiny muted" style="margin-top:3px">${esc(r.a)} · <i>${esc(r.j)}</i> ${r.y}</div></div><span class="tag" style="flex:none">${esc(r.type)}</span></div>`).join('');
  const html = `<header class="topbar"><div class="grow"><h1>Ciencia</h1><div class="sub">${Object.keys(REFS).length} fuentes revisadas por pares</div></div></header>
    <main class="page">
      <div class="seg"><button data-v="principios" class="${view === 'principios' ? 'on' : ''}">Principios</button><button data-v="fuentes" class="${view === 'fuentes' ? 'on' : ''}">Fuentes</button><button data-v="criterio" class="${view === 'criterio' ? 'on' : ''}">Criterio</button></div>
      ${view === 'principios' ? principles : view === 'fuentes' ? `<div class="card tight">${refs}</div>` : `
      <div class="card"><div class="card-title">${ic('flask')}Cómo se eligieron las fuentes</div><div class="small" style="color:var(--text-2)">
        <p style="margin-top:0">Solo se usan <b>metaanálisis, revisiones sistemáticas, posturas oficiales</b> (American College of Sports Medicine, International Society of Sports Nutrition) y <b>ensayos controlados</b> publicados en revistas científicas con revisión por pares.</p>
        <p>No se usan blogs, influencers, rankings basados solo en electromiografía (EMG) ni estudios sin grupo de comparación.</p>
        <p>Cada fuente abre una búsqueda del título exacto en <b>PubMed</b>, la base de datos de la Biblioteca Nacional de Medicina de EE. UU., para que puedas verificarla tú mismo.</p></div></div>
      <div class="card"><div class="card-title">${ic('gauge')}Niveles de evidencia</div><div class="col small">
        <div><span class="ev ev-Alta">Alta</span> <span style="color:var(--text-2)">Varios metaanálisis concordantes.</span></div>
        <div><span class="ev ev-Moderada">Moderada</span> <span style="color:var(--text-2)">Metaanálisis con pocos estudios o ensayos controlados consistentes.</span></div>
        <div><span class="ev ev-Limitada">Limitada</span> <span style="color:var(--text-2)">Pocos estudios, evidencia indirecta o consenso de expertos.</span></div></div></div>
      <div class="card"><div class="card-title">${ic('target')}Niveles de ejercicio (A, B, C)</div><div class="small" style="color:var(--text-2)">
        <p style="margin-top:0"><span class="tier tier-A" style="width:20px;height:20px;font-size:13px">A</span> Respaldo directo de ensayos longitudinales, o el mejor perfil según los principios con evidencia: tensión en posición estirada, estabilidad para acercarse al fallo con seguridad y facilidad para progresar.</p>
        <p><span class="tier tier-B" style="width:20px;height:20px;font-size:13px">B</span> Muy buena opción, sin evidencia directa de superioridad.</p>
        <p><span class="tier tier-C" style="width:20px;height:20px;font-size:13px">C</span> Funcional, pero con limitaciones: poca tensión en el estiramiento, difícil de progresar o más exigente técnicamente para el mismo estímulo.</p>
        <p style="margin-bottom:0"><b>Importante:</b> las comparaciones directas entre ejercicios son escasas y las diferencias suelen ser modestas. El esfuerzo, el volumen semanal y la constancia importan más que elegir "el ejercicio perfecto".</p></div></div>
      <div class="card"><div class="card-title">${ic('info')}Lógica de la app</div><div class="small" style="color:var(--text-2)">
        <p style="margin-top:0"><b>Progresión doble:</b> trabajas en un rango de repeticiones. Cuando completas todas las series en el máximo sin pasarte del esfuerzo objetivo, la app sugiere subir la carga (la ACSM recomienda aumentos del 2–10 %). Si dos sesiones seguidas quedas por debajo del mínimo, sugiere bajar alrededor de un 8 %.</p>
        <p><b>1RM estimado:</b> fórmula de Epley, sumando tus RIR a las repeticiones. Es orientativo, sobre todo por encima de 12 repeticiones.</p>
        <p><b>Estancamiento:</b> tres sesiones seguidas, a lo largo de 10 días o más, sin superar tu mejor 1RM estimado anterior.</p>
        <p style="margin-bottom:0"><b>Volumen:</b> series semanales por músculo. Las de músculos secundarios cuentan como media serie, una convención práctica: la ciencia no tiene un método de conteo definitivo.</p></div></div>
      <p class="disclaimer">La información de esta app se basa en evidencia científica y no reemplaza el consejo médico ni el de un profesional del ejercicio.</p>`}
    </main>`;
  return {
    html,
    bind(root) {
      $$('[data-v]', root).forEach((b) => b.onclick = () => { view = b.dataset.v; rerender(); });
      $$('[data-open]', root).forEach((b) => b.onclick = () => openUrl(refUrl(b.dataset.open)));
    },
  };
}
