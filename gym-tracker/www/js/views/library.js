// Biblioteca de ejercicios: búsqueda, filtros, detalle con técnica y evidencia.
import * as store from '../store.js';
import { search, getEx, imgFor, MUSCLES, EQUIP, allExtended } from '../library.js';
import { MUSCLE_GROUPS } from '../../data/exercises.js';
import { history, records, fmt } from '../logic.js';
import { ic, esc, sheet, refChips, tierBadge, thumb, lineChart, bindCharts, toast, $$ } from '../ui.js';

const f = { q: '', muscle: '', eq: '', scope: 'main' };

const row = (e, action = 'data-ex') => `<div class="ex-row tap" ${action}="${e.id}">${thumb(e)}<div class="grow"><div style="font-weight:600">${esc(e.n)}</div>
  <div class="muted small">${esc(MUSCLES[e.m] || '')} · ${esc(EQUIP[e.eq] || '')}${e.cat && e.cat !== 'Fuerza' ? ' · ' + esc(e.cat) : ''}${e.custom ? ' · Personalizado' : ''}</div></div>${tierBadge(e.tier)}</div>`;

function filters(scopeToggle = true) {
  return `<div class="search">${ic('search')}<input class="input" placeholder="Buscar ejercicio…" value="${esc(f.q)}" data-q></div>
    ${scopeToggle ? `<div class="seg"><button data-scope="main" class="${f.scope === 'main' ? 'on' : ''}">Principal (${search({ scope: 'main' }).length})</button><button data-scope="ext" class="${f.scope === 'ext' ? 'on' : ''}">Ampliada (${allExtended().length})</button></div>` : ''}
    <div class="chips"><span class="chip ${!f.muscle ? 'on' : ''}" data-m="">Todos</span>${MUSCLE_GROUPS.flatMap(([, ms]) => ms).map((m) => `<span class="chip ${f.muscle === m ? 'on' : ''}" data-m="${m}">${MUSCLES[m]}</span>`).join('')}</div>
    <div class="chips"><span class="chip ${!f.eq ? 'on' : ''}" data-e="">Todo el equipo</span>${Object.entries(EQUIP).map(([k, v]) => `<span class="chip ${f.eq === k ? 'on' : ''}" data-e="${k}">${v}</span>`).join('')}</div>`;
}
function bindFilters(root, redraw) {
  const q = root.querySelector('[data-q]');
  q.addEventListener('input', () => { f.q = q.value; redraw(true); });
  $$('[data-scope]', root).forEach((b) => b.onclick = () => { f.scope = b.dataset.scope; redraw(); });
  $$('[data-m]', root).forEach((b) => b.onclick = () => { f.muscle = b.dataset.m; redraw(); });
  $$('[data-e]', root).forEach((b) => b.onclick = () => { f.eq = b.dataset.e; redraw(); });
}

export function renderLibrary(_p, { rerender }) {
  const res = search(f);
  const shown = res.slice(0, 120);
  const html = `<header class="topbar"><div class="grow"><h1>Ejercicios</h1><div class="sub">${res.length} resultados</div></div><button class="icon-btn" data-new aria-label="Nuevo ejercicio">${ic('plus')}</button></header>
    <main class="page">
      <div class="col" style="gap:10px" id="flt">${filters()}</div>
      ${f.scope === 'main' ? `<div class="card tight small muted">${ic('info').replace('<svg', '<svg style="width:15px;vertical-align:-3px;color:var(--blue-2)"')} <b style="color:var(--text-2)">Niveles:</b> <span class="tier tier-A" style="width:18px;height:18px;font-size:12px">A</span> mejor respaldo científico o mejor perfil (tensión en estiramiento, estabilidad, progresión) · <span class="tier tier-B" style="width:18px;height:18px;font-size:12px">B</span> muy buena opción · <span class="tier tier-C" style="width:18px;height:18px;font-size:12px">C</span> funcional con limitaciones.</div>`
        : `<div class="card tight small muted">Biblioteca ampliada de Free Exercise DB (dominio público), con nombres e instrucciones en inglés. Las imágenes necesitan conexión a internet.</div>`}
      <div class="card tight" id="res">${shown.map((e) => row(e)).join('') || '<div class="empty">Sin resultados.</div>'}${res.length > shown.length ? `<div class="muted small" style="text-align:center;padding:10px">Mostrando ${shown.length} de ${res.length}. Usa la búsqueda o los filtros.</div>` : ''}</div>
    </main>`;
  return {
    html,
    bind(root) {
      bindFilters(root, (keepFocus) => {
        if (keepFocus) {
          const r2 = search(f); const s2 = r2.slice(0, 120);
          root.querySelector('#res').innerHTML = s2.map((e) => row(e)).join('') || '<div class="empty">Sin resultados.</div>';
          root.querySelector('.topbar .sub').textContent = `${r2.length} resultados`;
          bindRows(root);
        } else rerender();
      });
      bindRows(root);
      root.querySelector('[data-new]').onclick = () => customExerciseSheet(() => rerender());
    },
  };
}
function bindRows(root) { $$('[data-ex]', root).forEach((r) => r.onclick = () => showExercise(r.dataset.ex)); }

export function showExercise(id) {
  const e = getEx(id);
  if (!e) return;
  const st = store.get();
  const hist = history(st, id);
  const rec = records(hist);
  const imgs = [imgFor(e, 0), imgFor(e, 1)].filter(Boolean);
  const pts = hist.filter((h) => h.e1rm > 0).map((h) => ({ t: new Date(h.date + 'T12:00:00').getTime(), y: h.e1rm, label: `${fmt(h.top.w)}×${h.top.r}` }));
  const s = sheet(`<div class="row" style="align-items:flex-start;margin-bottom:10px"><div class="grow"><h2 style="margin:0;text-transform:none;font-size:24px;letter-spacing:.01em">${esc(e.n)}</h2>
      <div class="row wrap" style="gap:6px;margin-top:6px"><span class="tag">${esc(MUSCLES[e.m] || '')}</span>${(e.s || []).map((m) => `<span class="tag" style="opacity:.75">${esc(MUSCLES[m])}</span>`).join('')}<span class="tag">${esc(EQUIP[e.eq] || '')}</span><span class="tag">${e.mech === 'comp' ? 'Compuesto' : 'Aislamiento'}</span></div></div>${tierBadge(e.tier)}</div>
    ${imgs.length ? `<div class="ex-imgs">${imgs.map((src) => `<img src="${src}" alt="" loading="lazy" onerror="this.style.display='none'">`).join('')}</div>` : ''}
    ${e.note ? `<div class="card tight" style="margin-top:12px"><div class="card-title">${ic('flask')}Evidencia</div><p class="small" style="margin:0;color:var(--text-2)">${esc(e.note)}</p>${refChips(e.refs)}</div>` : ''}
    ${(e.cues || e.ins) ? `<div class="card tight" style="margin-top:12px"><div class="card-title">${ic('target')}Técnica</div><ol class="cues small">${(e.cues || e.ins).map((c) => `<li>${esc(c)}</li>`).join('')}</ol>${e.ins ? '<p class="tiny muted">Instrucciones originales en inglés (Free Exercise DB).</p>' : ''}</div>` : ''}
    ${rec ? `<div class="card tight" style="margin-top:12px"><div class="card-title">${ic('trophy')}Tus récords</div><div class="grid3"><div><div class="num" style="font-size:24px">${fmt(rec.topW)}</div><div class="tiny muted">Peso máx.</div></div><div><div class="num" style="font-size:24px">${fmt(Math.round(rec.e1rm * 10) / 10)}</div><div class="tiny muted">1RM estimado</div></div><div><div class="num" style="font-size:24px">${hist.length}</div><div class="tiny muted">Sesiones</div></div></div>
      <div style="margin-top:10px">${lineChart(pts, { unit: ' ' + st.profile.unit })}</div><p class="tiny muted">1RM estimado con la fórmula de Epley, ajustada por tus RIR. Es orientativo, sobre todo por encima de 12 repeticiones.</p></div>` : ''}
    <a class="btn ghost block" style="margin-top:12px" href="https://www.youtube.com/results?search_query=${encodeURIComponent((e.n) + ' técnica')}" target="_blank" rel="noopener">${ic('play')}Buscar video de técnica</a>
    ${e.custom ? `<button class="btn danger block" style="margin-top:8px" data-delc>${ic('trash')}Eliminar ejercicio personalizado</button>` : ''}`);
  bindCharts(s.el);
  const del = s.el.querySelector('[data-delc]');
  if (del) del.onclick = () => { store.update((x) => { x.custom = x.custom.filter((c) => c.id !== id); }); s.close(); toast('Ejercicio eliminado'); };
}

// Selector de ejercicio reutilizable (rutina, entrenamiento)
export function pickExercise(cb, { muscle = '' } = {}) {
  const prev = { ...f };
  f.muscle = muscle; f.q = ''; f.eq = '';
  const body = () => { const r = search({ ...f, scope: f.scope }).slice(0, 80); return r.map((e) => row(e, 'data-pick')).join('') || '<div class="empty">Sin resultados.</div>'; };
  const s = sheet(`<h2>Elegir ejercicio</h2><div class="col" style="gap:10px">${filters()}</div><button class="btn ghost block" style="margin-top:8px" data-new>${ic('plus')}Crear ejercicio personalizado</button><div id="pk" style="margin-top:6px">${body()}</div>`, { onClose: () => Object.assign(f, prev) });
  const wire = () => $$('[data-pick]', s.el).forEach((r) => r.onclick = () => { const id = r.dataset.pick; s.close(); cb(id); });
  const redraw = (keep) => {
    if (!keep) {
      const fl = s.el.querySelector('.col'); fl.innerHTML = filters(); bindFilters(s.el, redraw);
    }
    s.el.querySelector('#pk').innerHTML = body(); wire();
  };
  bindFilters(s.el, redraw); wire();
  s.el.querySelector('[data-new]').onclick = () => { s.close(); customExerciseSheet((id) => cb(id)); };
}

export function customExerciseSheet(done) {
  const s = sheet(`<h2>Nuevo ejercicio</h2><div class="col" style="gap:12px">
    <label class="f">Nombre<input class="input" id="cn" placeholder="Ej.: Remo pendlay en máquina"></label>
    <label class="f">Músculo principal<select class="input" id="cm">${Object.entries(MUSCLES).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label>
    <label class="f">Equipo<select class="input" id="ce">${Object.entries(EQUIP).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label>
    <label class="f">Tipo<select class="input" id="ct"><option value="comp">Compuesto (varias articulaciones)</option><option value="ais">Aislamiento (una articulación)</option></select></label>
    <button class="btn primary block" id="cs">Guardar</button></div>`);
  s.el.querySelector('#cs').onclick = () => {
    const n = s.el.querySelector('#cn').value.trim();
    if (!n) { toast('Escribe un nombre'); return; }
    const ex = { id: 'c_' + store.uid(), n, a: [], m: s.el.querySelector('#cm').value, s: [], eq: s.el.querySelector('#ce').value, mech: s.el.querySelector('#ct').value, img: '', tier: '', note: '', refs: [], cues: [], custom: true };
    store.update((x) => { x.custom.push(ex); });
    s.close(); toast('Ejercicio creado'); done && done(ex.id);
  };
}
