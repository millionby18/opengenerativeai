// Rutina: importar desde texto, editar días y ejercicios, y análisis basado en evidencia.
import * as store from '../store.js';
import { getEx, allMain, allExtended, MUSCLES, incFor } from '../library.js';
import { parseRoutine, defaultsFor } from '../parser.js';
import { analyzeRoutine, routineVolume, volumeStatus, bestFor, fmt, round, rxText, rirText } from '../logic.js';
import { ic, esc, sheet, toast, confirmBox, refChips, tierBadge, thumb, $$ } from '../ui.js';
import { pickExercise, showExercise } from './library.js';
import { incSheet } from './workout.js';

let importText = '';
let parsed = null;
let tabSel = 'days';

export function renderRoutine(params, ctx) {
  const st = store.get();
  const r = store.activeRoutine();
  if (params.import || !r) return importView(params, ctx);
  return routineView(r, ctx);
}

// ───────── Importar ─────────
function importView(params, { go, back, rerender }) {
  const st = store.get();
  const hasRoutine = !!store.activeRoutine();
  const preview = parsed ? parsed.map((d, di) => `<div class="parsed-day"><div class="hd">${ic('calendar').replace('<svg', '<svg style="width:18px;color:var(--blue-2)"')}<input value="${esc(d.name)}" data-dname="${di}"><button class="icon-btn" style="width:32px;height:32px" data-ddel="${di}">${ic('trash')}</button></div>
    ${d.items.map((it, ii) => { const ex = getEx(it.exId); return `<div class="pi ${ex ? '' : 'unmatched'} tap" data-pedit="${di}:${ii}">${ex ? thumb(ex) : `<div class="thumb none">${ic('alert')}</div>`}<div class="grow"><div style="font-weight:600">${esc(ex ? ex.n : it.name)}</div>
      <div class="small">${it.group ? `<span class="ss-tag">Superserie ${it.group}</span> ` : ''}<span class="num" style="font-size:15px">${rxText(it, { rir: false })}</span> <span class="muted">· ${rirText(it)}${it.weight ? ` · ${fmt(it.weight)} ${st.profile.unit}` : ''}${it.rest ? ` · desc. ${Math.round(it.rest / 6) / 10} min` : ''}</span></div>
      ${it.note ? `<div class="tiny" style="color:var(--text-2)">${esc(it.note)}</div>` : ''}<div class="raw">"${esc(it.raw)}"${!ex ? ' <span class="badge-warn">· Toca para identificarlo</span>' : it.score < 0.75 ? ' <span class="badge-warn">· Revisa si es correcto</span>' : ''}${it.fromDefaults ? ' <span class="muted">· rango sugerido por tu objetivo</span>' : ''}</div></div>${tierBadge(ex && ex.tier)}</div>`; }).join('')}
    <div class="pi"><button class="btn sm ghost" data-padd="${di}">${ic('plus')}Añadir ejercicio</button></div></div>`).join('') : '';
  const unmatched = parsed ? parsed.reduce((a, d) => a + d.items.filter((i) => !i.exId).length, 0) : 0;

  const html = `<header class="topbar">${hasRoutine || params.import ? `<button class="icon-btn" data-back aria-label="Atrás">${ic('back')}</button>` : ''}<div class="grow"><h1>${parsed ? 'Revisa tu rutina' : 'Pega tu rutina'}</h1><div class="sub">${parsed ? `${parsed.length} ${(parsed.length) === 1 ? 'día' : 'días'} · ${parsed.reduce((a, d) => a + d.items.length, 0)} ${(parsed.reduce((a, d) => a + d.items.length, 0)) === 1 ? 'ejercicio' : 'ejercicios'}` : 'Escríbela como la tengas'}</div></div></header>
    <main class="page">
      ${!parsed ? `<p class="muted small" style="margin:0">Copia y pega tu rutina desde donde la tengas. La app reconoce días (por ejemplo, "Día 1", "Lunes", "Pierna" o "Push"), ejercicios, series × repeticiones (4x8-10, "3 series de 12"), RIR o RPE, pesos (60 kg) y descansos ("descanso 2 min").</p>
        <textarea class="input" id="rt" placeholder="Día 1 – Pecho y tríceps&#10;Press banca 4x6-8&#10;Press inclinado mancuernas 3x10&#10;Cruce de poleas 3x12-15 RIR 1&#10;Extensión de tríceps sobre la cabeza 3x10-12&#10;&#10;Día 2 – Espalda&#10;Dominadas 4x6-10&#10;Remo con mancuerna 3x8-12&#10;…">${esc(importText)}</textarea>
        <button class="btn primary lg block" data-parse>${ic('bolt')}Organizar rutina</button>
        <details class="card tight small"><summary style="font-weight:600">${ic('info').replace('<svg', '<svg style="width:15px;vertical-align:-3px;color:var(--blue-2)"')} Consejos de formato</summary><ul class="muted" style="margin:8px 0 0;padding-left:18px">
          <li>Pon cada ejercicio en su propia línea.</li><li>Los títulos de día pueden ser cualquier texto corto: "Día 2", "Torso", "Lunes:".</li>
          <li>Si no indicas repeticiones, la app usa rangos según tu objetivo y lo marca.</li><li>Después podrás corregir cualquier ejercicio que no reconozca.</li></ul></details>`
      : `${unmatched ? `<div class="rec warn"><div class="t">${unmatched} ejercicio${unmatched > 1 ? 's' : ''} sin identificar</div><p>Tócalos para elegir el ejercicio correcto, o crea uno personalizado. Así la app puede analizar tu volumen y sugerirte pesos.</p></div>` : `<div class="rec"><div class="t">Todo identificado</div><p>Revisa que cada ejercicio sea correcto. Toca uno para cambiarlo o ajustar series, repeticiones y RIR.</p></div>`}
        <label class="f">Nombre de la rutina<input class="input" id="rn" value="${esc(params.name || `Rutina ${st.routines.length + 1}`)}"></label>
        ${preview}
        <div class="grid2"><button class="btn" data-redo>${ic('edit')}Editar texto</button><button class="btn primary" data-save>${ic('check')}Guardar</button></div>`}
    </main>`;

  return {
    html, hideNav: !!parsed,
    bind(root) {
      const t = root.querySelector('#rt');
      if (t) t.addEventListener('input', () => { importText = t.value; });
      const p = root.querySelector('[data-parse]');
      if (p) p.onclick = () => {
        if (!importText.trim()) { toast('Pega primero tu rutina'); return; }
        parsed = parseRoutine(importText, allMain(), allExtended(), st.profile.goal, st.profile.unit);
        if (!parsed.length) { toast('No encontré ejercicios. Revisa el formato.'); parsed = null; return; }
        rerender(); window.scrollTo(0, 0);
      };
      const redo = root.querySelector('[data-redo]'); if (redo) redo.onclick = () => { parsed = null; rerender(); };
      $$('[data-dname]', root).forEach((i) => i.addEventListener('input', () => { parsed[+i.dataset.dname].name = i.value; }));
      $$('[data-ddel]', root).forEach((b) => b.onclick = () => { parsed.splice(+b.dataset.ddel, 1); rerender(); });
      $$('[data-pedit]', root).forEach((b) => b.onclick = () => { const [di, ii] = b.dataset.pedit.split(':').map(Number); itemSheet(parsed[di].items[ii], (upd) => { if (upd === null) parsed[di].items.splice(ii, 1); else Object.assign(parsed[di].items[ii], upd); rerender(); }); });
      $$('[data-padd]', root).forEach((b) => b.onclick = () => pickExercise((id) => { const ex = getEx(id); const d = defaultsFor(st.profile.goal, ex.mech); parsed[+b.dataset.padd].items.push({ exId: id, name: ex.n, raw: ex.n, score: 1, sets: 3, ...d }); rerender(); }));
      const sv = root.querySelector('[data-save]');
      if (sv) sv.onclick = () => {
        const name = root.querySelector('#rn').value.trim() || 'Mi rutina';
        const routine = { id: store.uid(), name, created: Date.now(), nextIdx: 0, sourceText: importText,
          days: parsed.map((d) => ({ id: store.uid(), name: d.name, items: d.items.map((it) => ({ id: store.uid(), exId: it.exId, name: it.name, sets: it.sets, lo: it.lo, hi: it.hi, rir: it.rir, rest: it.rest || null, weight: it.weight || null, note: it.note || '', timed: !!it.timed, scheme: it.scheme || null, side: !!it.side, group: it.group || null, fail: !!it.fail, setRir: it.setRir || null, dropLast: !!it.dropLast })) })) };
        store.update((s) => { s.routines.push(routine); s.activeRoutine = routine.id; if (parsed.length && s.profile.daysPerWeek < parsed.length) s.profile.daysPerWeek = Math.min(7, parsed.length); });
        parsed = null; importText = ''; tabSel = 'analysis';
        toast('Rutina guardada');
        go('routine', {}, { replace: true });
      };
    },
  };
}

// Hoja para editar un ejercicio de la rutina (exId, series, rango, RIR, descanso)
export function itemSheet(it, done, { allowDelete = true } = {}) {
  const tmp = { ...it };
  const draw = () => {
    const ex = getEx(tmp.exId);
    return `<h2>Editar ejercicio</h2>
    <div class="ex-row tap" data-change>${ex ? thumb(ex) : `<div class="thumb none">${ic('alert')}</div>`}<div class="grow"><div style="font-weight:700">${esc(ex ? ex.n : 'Sin identificar')}</div><div class="small" style="color:var(--blue-2)">${ex ? 'Cambiar ejercicio' : 'Elegir ejercicio'}</div>${it.raw ? `<div class="tiny muted">Texto original: "${esc(it.raw)}"</div>` : ''}</div>${ic('chev').replace('<svg', '<svg style="width:18px"')}</div>
    <div class="grid3" style="margin-top:12px">
      <label class="f">Series<input class="input kbd-num" type="number" inputmode="numeric" id="is" value="${tmp.sets}"></label>
      <label class="f">${tmp.timed ? 'Seg. mín.' : 'Reps mín.'}<input class="input kbd-num" type="number" inputmode="numeric" id="il" value="${tmp.lo}"></label>
      <label class="f">${tmp.timed ? 'Seg. máx.' : 'Reps máx.'}<input class="input kbd-num" type="number" inputmode="numeric" id="ih" value="${tmp.hi}"></label></div>
    <label class="f" style="margin-top:10px">Pirámide (opcional: reps de cada serie)<input class="input" id="isc" inputmode="numeric" placeholder="Ej.: 12-10-8-6" value="${tmp.scheme ? tmp.scheme.join('-') : ''}"></label>
    <div class="row" style="gap:16px;margin-top:10px;flex-wrap:wrap">
      <label class="chk"><input type="checkbox" id="itm" ${tmp.timed ? 'checked' : ''}> Por tiempo (segundos)</label>
      <label class="chk"><input type="checkbox" id="isd" ${tmp.side ? 'checked' : ''}> Por lado (unilateral)</label></div>
    <div class="grid2" style="margin-top:10px">
      <label class="f">RIR objetivo<select class="input" id="ir">${[0, 1, 2, 3, 4].map((v) => `<option ${+tmp.rir === v ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
      <label class="f">Descanso (s)<input class="input kbd-num" type="number" inputmode="numeric" id="it" value="${tmp.rest || ''}" placeholder="auto"></label></div>
    <label class="f" style="margin-top:10px">Nota<input class="input" id="inote" value="${esc(tmp.note || '')}" placeholder="Ej.: tempo 3-1-1, drop set en la última"></label>
    <p class="tiny muted">Rango de reps: cuando completes todas las series en el máximo, la app te dirá que subas el peso (progresión doble). RIR: repeticiones que te quedan en reserva al terminar la serie.</p>
    ${ex ? `<button class="btn ghost block" data-inc>${ic('weight')}Incremento de peso: ${fmt(incFor(tmp.exId))}</button>` : ''}
    <div class="grid2" style="margin-top:10px">${allowDelete ? `<button class="btn danger" data-del>${ic('trash')}Quitar</button>` : '<span></span>'}<button class="btn primary" data-ok>Guardar</button></div>`;
  };
  const s = sheet(draw());
  const wire = () => {
    const tm = s.el.querySelector('#itm'); if (tm) tm.onchange = () => { tmp.timed = tm.checked; tmp.lo = parseFloat(s.el.querySelector('#il').value) || tmp.lo; tmp.hi = parseFloat(s.el.querySelector('#ih').value) || tmp.hi; s.el.innerHTML = '<div class="grab"></div>' + draw(); wire(); };
    s.el.querySelector('[data-change]').onclick = () => pickExercise((id) => { tmp.exId = id; tmp.score = 1; s.el.innerHTML = '<div class="grab"></div>' + draw(); wire(); });
    const inc = s.el.querySelector('[data-inc]'); if (inc) inc.onclick = () => incSheet(tmp.exId, () => { s.el.innerHTML = '<div class="grab"></div>' + draw(); wire(); });
    const del = s.el.querySelector('[data-del]'); if (del) del.onclick = () => { s.close(); done(null); };
    s.el.querySelector('[data-ok]').onclick = () => {
      const v = (id) => parseFloat(s.el.querySelector(id).value);
      let lo = v('#il') || 8; let hi = Math.max(lo, v('#ih') || lo);
      let sets = Math.max(1, v('#is') || 3);
      const sc = (s.el.querySelector('#isc').value.match(/\d+/g) || []).map(Number).filter((n) => n > 0 && n <= 300);
      const scheme = sc.length >= 2 ? sc : null;
      if (scheme) { sets = scheme.length; lo = Math.min(...scheme); hi = Math.max(...scheme); }
      s.close();
      done({ exId: tmp.exId, sets, lo, hi, rir: v('#ir'), rest: v('#it') || null, score: tmp.score, fromDefaults: false, scheme, timed: s.el.querySelector('#itm').checked, side: s.el.querySelector('#isd').checked, note: s.el.querySelector('#inote').value.trim() });
    };
  };
  wire();
}

// ───────── Rutina guardada ─────────
function routineView(r, { go, rerender }) {
  const st = store.get();
  const lookup = getEx;
  const days = r.days.map((d, di) => `<div class="card tight"><div class="row" style="margin-bottom:4px"><div class="grow"><h3 style="font-size:20px;text-transform:uppercase">${esc(d.name)}</h3><div class="muted small">${d.items.length} ${(d.items.length) === 1 ? 'ejercicio' : 'ejercicios'} · ${d.items.reduce((a, i) => a + (i.sets || 0), 0)} ${(d.items.reduce((a, i) => a + (i.sets || 0), 0)) === 1 ? 'serie' : 'series'}${(r.nextIdx || 0) === di ? ' · <span style="color:var(--blue-3)">Siguiente</span>' : ''}</div></div><button class="icon-btn" data-dmenu="${di}">${ic('dots')}</button></div>
    ${d.items.map((it, ii) => { const ex = lookup(it.exId); return `<div class="ex-row tap" data-iedit="${di}:${ii}">${ex ? thumb(ex) : `<div class="thumb none">${ic('alert')}</div>`}<div class="grow"><div style="font-weight:600">${esc(ex ? ex.n : it.name)}</div><div class="muted small">${it.group ? `<span class="ss-tag">Superserie ${it.group}</span> ` : ''}<span class="num" style="font-size:15px;color:var(--text-2)">${rxText(it, { rir: false })}</span> · ${rirText(it)}${it.rest ? ` · ${Math.round(it.rest / 6) / 10} min` : ''}</div>${it.note ? `<div class="tiny muted">${esc(it.note)}</div>` : ''}</div>${tierBadge(ex && ex.tier)}</div>`; }).join('')}
    <button class="btn sm ghost" style="margin-top:6px" data-iadd="${di}">${ic('plus')}Añadir ejercicio</button></div>`).join('');

  // Análisis
  const { vol } = routineVolume(r, lookup, st.profile.daysPerWeek);
  const muscles = Object.keys(MUSCLES).filter((m) => (vol[m] || 0) > 0 || ['pecho', 'dorsales', 'espalda_alta', 'hombro_lat', 'hombro_post', 'biceps', 'triceps', 'cuadriceps', 'isquios', 'gluteos', 'gemelos', 'abdomen'].includes(m));
  const maxV = Math.max(26, ...muscles.map((m) => vol[m] || 0));
  const bars = muscles.sort((a, b) => (vol[b] || 0) - (vol[a] || 0)).map((m) => { const v = vol[m] || 0; const stt = volumeStatus(v); return `<div class="vbar"><span>${MUSCLES[m]}</span><div class="track"><div class="zone" style="left:${(10 / maxV) * 100}%;width:${(10 / maxV) * 100}%"></div><div class="fill ${stt.cls}" style="width:${(v / maxV) * 100}%"></div></div><span class="val">${fmt(round(v, 0.5))}</span></div>`; }).join('');
  const recs = analyzeRoutine(r, lookup, st.profile);
  const recHtml = recs.map((x) => `<div class="rec ${x.level === 'warn' ? 'warn' : x.level === 'info' ? 'info' : ''}"><div class="t">${esc(x.title)}</div><p>${esc(x.text)}</p>
    ${x.exIds && x.exIds.length ? `<div class="col" style="gap:0;margin-top:6px">${x.exIds.map((id) => { const e = getEx(id); return e ? `<div class="ex-row tap" data-exinfo="${id}" style="padding:6px 0">${thumb(e)}<div class="grow small" style="font-weight:600">${esc(e.n)}</div>${tierBadge(e.tier)}</div>` : ''; }).join('')}</div>` : ''}${refChips(x.refs)}</div>`).join('');
  const trained = [...new Set(r.days.flatMap((d) => d.items.map((i) => lookup(i.exId)?.m)).filter(Boolean))];
  const best = trained.map((m) => `<div class="card tight"><div class="card-title">${esc(MUSCLES[m])}</div>${bestFor(m).filter((e) => e.tier === 'A').slice(0, 4).map((e) => `<div class="ex-row tap" data-exinfo="${e.id}" style="padding:6px 0">${thumb(e)}<div class="grow"><div class="small" style="font-weight:600">${esc(e.n)}</div><div class="tiny muted">${r.days.some((d) => d.items.some((i) => i.exId === e.id)) ? '<span style="color:var(--blue-3)">En tu rutina</span>' : esc(e.note.split('.')[0])}</div></div>${tierBadge(e.tier)}</div>`).join('')}</div>`).join('');

  const analysis = `<div class="card"><div class="card-title">${ic('stack')}<span class="grow">Series semanales por músculo</span></div>
      <p class="small muted" style="margin:0 0 8px">Según tu rutina a ${st.profile.daysPerWeek} días por semana. La zona azul marca de 10 a 20 series, el rango con mejor respaldo para la mayoría. Los músculos secundarios cuentan como media serie.</p>${bars}${refChips(['schoenfeld2017vol', 'bazvalle2022'])}</div>
    <h2 style="margin-top:4px">Recomendaciones para tu rutina</h2>${recHtml || '<div class="card muted small">Tu rutina cumple con los principios principales. ¡Bien hecho!</div>'}
    <h2 style="margin-top:4px">Mejores ejercicios por músculo</h2><p class="small muted" style="margin:-6px 0 0">Ejercicios de nivel A para los músculos que entrenas: respaldo directo de ensayos, o el mejor perfil biomecánico (tensión en estiramiento, estabilidad, progresión).</p>${best}`;

  const html = `<header class="topbar"><div class="grow"><h1>Rutina</h1><div class="sub">${esc(r.name)}${st.routines.length > 1 ? ` · ${st.routines.length} ${(st.routines.length) === 1 ? 'rutina' : 'rutinas'}` : ''}</div></div><button class="icon-btn" data-rmenu>${ic('dots')}</button></header>
    <main class="page">
      <div class="seg"><button data-tabsel="days" class="${tabSel === 'days' ? 'on' : ''}">Días</button><button data-tabsel="analysis" class="${tabSel === 'analysis' ? 'on' : ''}">Análisis ${recs.filter((x) => x.level !== 'info').length ? `(${recs.filter((x) => x.level !== 'info').length})` : ''}</button></div>
      ${tabSel === 'days' ? days + `<button class="btn block" data-dadd>${ic('plus')}Añadir día</button>` : analysis}
    </main>`;

  const mutate = (fn) => { store.update((s) => { fn(s.routines.find((x) => x.id === r.id)); }); };
  return {
    html,
    bind(root) {
      $$('[data-tabsel]', root).forEach((b) => b.onclick = () => { tabSel = b.dataset.tabsel; rerender(); });
      $$('[data-exinfo]', root).forEach((b) => b.onclick = () => showExercise(b.dataset.exinfo));
      $$('[data-iedit]', root).forEach((b) => b.onclick = () => { const [di, ii] = b.dataset.iedit.split(':').map(Number); itemSheet(r.days[di].items[ii], (upd) => mutate((rr) => { if (upd === null) rr.days[di].items.splice(ii, 1); else Object.assign(rr.days[di].items[ii], upd); })); });
      $$('[data-iadd]', root).forEach((b) => b.onclick = () => pickExercise((id) => { const ex = getEx(id); const d = defaultsFor(st.profile.goal, ex.mech); mutate((rr) => rr.days[+b.dataset.iadd].items.push({ id: store.uid(), exId: id, name: ex.n, sets: 3, ...d })); }));
      const dadd = root.querySelector('[data-dadd]'); if (dadd) dadd.onclick = () => mutate((rr) => rr.days.push({ id: store.uid(), name: `Día ${rr.days.length + 1}`, items: [] }));
      $$('[data-dmenu]', root).forEach((b) => b.onclick = () => dayMenu(r, +b.dataset.dmenu, mutate));
      root.querySelector('[data-rmenu]').onclick = () => routineMenu(r, go, mutate);
    },
  };
}

function dayMenu(r, di, mutate) {
  const d = r.days[di];
  const s = sheet(`<h2>${esc(d.name)}</h2><div class="col"><label class="f">Nombre<input class="input" id="dn" value="${esc(d.name)}"></label><button class="btn primary block" data-a="ren">Guardar nombre</button>
    <div class="grid2"><button class="btn" data-a="up">Mover arriba</button><button class="btn" data-a="down">Mover abajo</button></div>
    <button class="btn block" data-a="next">Marcar como siguiente entrenamiento</button>
    <div class="divider"></div><p class="tiny muted" style="margin:0">Para reordenar ejercicios: edita cada uno y usa "Subir" o "Bajar" durante el entrenamiento, o quítalo y añádelo de nuevo.</p>
    <button class="btn danger block" data-a="del">${ic('trash')}Eliminar día</button></div>`);
  s.el.onclick = async (e) => {
    const a = e.target.closest('[data-a]'); if (!a) return;
    const act = a.dataset.a;
    if (act === 'del' && !(await confirmBox('¿Eliminar día?', `Se eliminará "${d.name}" de la rutina. Tu historial no se borra.`, 'Eliminar', true))) return;
    s.close();
    mutate((rr) => {
      if (act === 'ren') rr.days[di].name = s.el.querySelector('#dn').value.trim() || rr.days[di].name;
      if (act === 'up' && di > 0) [rr.days[di - 1], rr.days[di]] = [rr.days[di], rr.days[di - 1]];
      if (act === 'down' && di < rr.days.length - 1) [rr.days[di + 1], rr.days[di]] = [rr.days[di], rr.days[di + 1]];
      if (act === 'next') rr.nextIdx = di;
      if (act === 'del') { rr.days.splice(di, 1); rr.nextIdx = 0; }
    });
  };
}

function routineMenu(r, go, mutate) {
  const st = store.get();
  const s = sheet(`<h2>Rutinas</h2><div class="col">
    ${st.routines.map((x) => `<div class="ex-row tap" data-use="${x.id}"><div class="grow"><div style="font-weight:600">${esc(x.name)}</div><div class="muted small">${x.days.length} ${(x.days.length) === 1 ? 'día' : 'días'}</div></div>${x.id === r.id ? `<span class="tag" style="background:var(--blue);color:#fff">Activa</span>` : ''}</div>`).join('')}
    <button class="btn primary block" data-a="new">${ic('plus')}Nueva rutina desde texto</button>
    <button class="btn block" data-a="ren">${ic('edit')}Renombrar rutina actual</button>
    <button class="btn block" data-a="dup">Duplicar rutina actual</button>
    <button class="btn danger block" data-a="del">${ic('trash')}Eliminar rutina actual</button></div>`);
  s.el.onclick = async (e) => {
    const u = e.target.closest('[data-use]');
    if (u) { store.update((x) => { x.activeRoutine = u.dataset.use; }); s.close(); return; }
    const a = e.target.closest('[data-a]'); if (!a) return;
    const act = a.dataset.a;
    if (act === 'new') { s.close(); parsed = null; importText = ''; go('routine', { import: true }); return; }
    if (act === 'ren') { s.close(); const n = sheet(`<h2>Renombrar</h2><input class="input" id="nn" value="${esc(r.name)}"><button class="btn primary block" style="margin-top:12px" id="ok">Guardar</button>`); n.el.querySelector('#ok').onclick = () => { const v = n.el.querySelector('#nn').value.trim(); n.close(); if (v) mutate((rr) => { rr.name = v; }); }; return; }
    if (act === 'dup') { s.close(); store.update((x) => { const c = JSON.parse(JSON.stringify(r)); c.id = store.uid(); c.name = r.name + ' (copia)'; c.days.forEach((d) => { d.id = store.uid(); d.items.forEach((i) => { i.id = store.uid(); }); }); x.routines.push(c); x.activeRoutine = c.id; }); toast('Rutina duplicada'); return; }
    if (act === 'del') { if (!(await confirmBox('¿Eliminar rutina?', 'Tu historial de entrenamientos se conserva.', 'Eliminar', true))) return; s.close(); store.update((x) => { x.routines = x.routines.filter((y) => y.id !== r.id); x.activeRoutine = x.routines[0]?.id || null; }); }
  };
}
