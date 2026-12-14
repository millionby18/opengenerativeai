// Progreso: calendario de asistencia, récords, gráficas por ejercicio, volumen e historial.
import * as store from '../store.js';
import { getEx, MUSCLES } from '../library.js';
import { history, records, actualVolume, volumeStatus, weekStreak, trainedDates, workSets, fmt, round } from '../logic.js';
import { ic, esc, sheet, confirmBox, lineChart, bindCharts, fmtDate, fmtDur, tierBadge, thumb, toast, $$ } from '../ui.js';
import { showExercise } from './library.js';

let monthOffset = 0;
let section = 'resumen';

export function renderProgress(params, { go, rerender }) {
  const st = store.get();
  if (params.session) { const sid = params.session; delete params.session; setTimeout(() => sessionSheet(sid, rerender), 0); }
  const unit = st.profile.unit;
  const dates = trainedDates(st);
  const { streak, thisWeek, perWeek } = weekStreak(st, st.profile.daysPerWeek);
  const total = dates.size;
  const last30 = [...dates].filter((d) => d >= store.todayISO(new Date(Date.now() - 30 * 86400000))).length;
  const weeksTracked = Object.keys(perWeek).length;
  const avgWeek = weeksTracked ? (total / weeksTracked) : 0;

  // Calendario mensual
  const base = new Date(); base.setDate(1); base.setMonth(base.getMonth() + monthOffset);
  const y = base.getFullYear(); const mo = base.getMonth();
  const first = (new Date(y, mo, 1).getDay() + 6) % 7; const nd = new Date(y, mo + 1, 0).getDate();
  const today = store.todayISO();
  const sessDates = new Set(st.sessions.map((s) => s.date));
  let cells = ['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((d) => `<div class="h">${d}</div>`).join('');
  for (let i = 0; i < first; i++) cells += '<div class="c out"></div>';
  for (let d = 1; d <= nd; d++) {
    const iso = `${y}-${String(mo + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    cells += `<div class="c ${sessDates.has(iso) ? 'on' : st.attendance[iso] ? 'manual' : ''} ${iso === today ? 'today' : ''}" data-day="${iso}">${d}</div>`;
  }
  const monthName = base.toLocaleDateString('es', { month: 'long', year: 'numeric' });

  // Ejercicios con historial
  const exIds = [...new Set(st.sessions.flatMap((s) => s.entries.map((e) => e.exId)).filter(Boolean))];
  const exList = exIds.map((id) => { const h = history(st, id); const rec = records(h); const first = h[0]; const last = h[h.length - 1]; const delta = first && last && first.e1rm ? ((last.e1rm - first.e1rm) / first.e1rm) * 100 : 0; return { id, h, rec, delta, lastDate: last ? last.date : '' }; })
    .filter((x) => x.h.length).sort((a, b) => b.lastDate.localeCompare(a.lastDate));

  // Volumen real (7 días)
  const av = actualVolume(st, getEx, 7);
  const avM = Object.keys(av).filter((m) => av[m] > 0).sort((a, b) => av[b] - av[a]);
  const maxV = Math.max(26, ...avM.map((m) => av[m]));

  // Peso corporal
  const bwPts = st.bodyweight.map((b) => ({ t: new Date(b.date + 'T12:00:00').getTime(), y: b.w }));

  const sessions = [...st.sessions].sort((a, b) => b.date.localeCompare(a.date) || b.start - a.start);

  const resumen = `
    <div class="grid2"><div class="stat"><div class="v">${streak}<small>sem</small></div><div class="l">Racha cumpliendo objetivo</div></div><div class="stat"><div class="v">${thisWeek}<small>/ ${st.profile.daysPerWeek}</small></div><div class="l">Días esta semana</div></div>
      <div class="stat"><div class="v">${last30}</div><div class="l">Días en los últimos 30</div></div><div class="stat"><div class="v">${fmt(round(avgWeek, 0.1))}</div><div class="l">Promedio días/semana</div></div></div>
    <div class="card"><div class="row" style="margin-bottom:10px"><button class="icon-btn" data-mo="-1">${ic('back')}</button><h3 class="grow" style="text-align:center;text-transform:capitalize">${monthName}</h3><button class="icon-btn" data-mo="1" ${monthOffset >= 0 ? 'disabled style="opacity:.3"' : ''}>${ic('chev')}</button></div>
      <div class="cal">${cells}</div>
      <div class="row small muted" style="margin-top:10px;gap:14px"><span><span class="tag" style="background:var(--blue);color:#fff">&nbsp;</span> Sesión registrada</span><span><span class="tag" style="background:#1b2f52">&nbsp;</span> Marcado a mano</span></div></div>
    <div class="card"><div class="card-title">${ic('stack')}<span class="grow">Series de los últimos 7 días</span></div>
      ${avM.length ? avM.map((m) => { const v = av[m]; const s2 = volumeStatus(v); return `<div class="vbar"><span>${MUSCLES[m]}</span><div class="track"><div class="zone" style="left:${(10 / maxV) * 100}%;width:${(10 / maxV) * 100}%"></div><div class="fill ${s2.cls}" style="width:${(v / maxV) * 100}%"></div></div><span class="val">${fmt(round(v, 0.5))}</span></div>`; }).join('') : '<div class="muted small">Aún no hay series esta semana.</div>'}</div>
    <div class="card"><div class="card-title">${ic('scale')}<span class="grow">Peso corporal</span>${st.bodyweight.length ? `<span class="num" style="font-size:18px">${fmt(st.bodyweight[st.bodyweight.length - 1].w)} ${unit}</span>` : ''}</div>${st.bodyweight.length >= 2 ? lineChart(bwPts, { unit: ' ' + unit, fmtY: (v) => fmt(round(v, 0.1)) }) : '<div class="muted small">Regístralo desde "Hoy" para ver la tendencia.</div>'}</div>`;

  const ejercicios = exList.length ? `<div class="card tight">${exList.map((x) => { const e = getEx(x.id); const noLoad = !x.rec.e1rm; const tu = x.h[x.h.length - 1].timed ? 's' : 'reps'; return `<div class="ex-row tap" data-exh="${x.id}">${thumb(e)}<div class="grow"><div style="font-weight:600">${esc(e ? e.n : 'Ejercicio')}</div><div class="muted small">${x.h.length} ${(x.h.length) === 1 ? 'sesión' : 'sesiones'} · ${noLoad ? `mejor serie ${x.rec.topR} ${tu}` : `máx. ${fmt(x.rec.topW)} ${unit}`}</div></div>
      <div style="text-align:right">${noLoad ? `<div class="num" style="font-size:18px">${x.rec.topR}</div><div class="tiny muted">${tu === 's' ? 'segundos' : 'reps máx.'}</div>` : `<div class="num" style="font-size:18px">${fmt(Math.round(x.rec.e1rm))}</div><div class="tiny" style="color:${x.delta > 0 ? 'var(--blue-3)' : 'var(--muted)'}">${x.h.length > 1 ? `${x.delta >= 0 ? '+' : ''}${fmt(Math.round(x.delta))} %` : '1RM est.'}</div>`}</div></div>`; }).join('')}</div>`
    : `<div class="empty">${ic('chart')}<div>Cuando registres entrenamientos, aquí verás la evolución de cada ejercicio.</div></div>`;

  const historial = sessions.length ? `<div class="card tight">${sessions.slice(0, 100).map((s) => `<div class="ex-row tap" data-sess="${s.id}"><div class="grow"><div style="font-weight:600">${esc(s.dayName || 'Entrenamiento')}</div><div class="muted small">${fmtDate(s.date)} · ${s.entries.length} ${(s.entries.length) === 1 ? 'ejercicio' : 'ejercicios'} · ${s.entries.reduce((a, e) => a + workSets(e).length, 0)} ${(s.entries.reduce((a, e) => a + workSets(e).length, 0)) === 1 ? 'serie' : 'series'}${s.end ? ' · ' + fmtDur((s.end - s.start) / 1000) : ''}</div></div>${ic('chev').replace('<svg', '<svg style="width:18px;color:var(--muted)"')}</div>`).join('')}</div>`
    : `<div class="empty">${ic('calendar')}<div>Todavía no hay sesiones.</div></div>`;

  const html = `<header class="topbar"><div class="grow"><h1>Progreso</h1><div class="sub">${total} días entrenados</div></div></header>
    <main class="page">
      <div class="seg">${[['resumen', 'Resumen'], ['ejercicios', 'Ejercicios'], ['historial', 'Historial']].map(([k, l]) => `<button data-sec="${k}" class="${section === k ? 'on' : ''}">${l}</button>`).join('')}</div>
      ${section === 'resumen' ? resumen : section === 'ejercicios' ? ejercicios : historial}
    </main>`;

  return {
    html,
    bind(root) {
      $$('[data-sec]', root).forEach((b) => b.onclick = () => { section = b.dataset.sec; rerender(); });
      $$('[data-mo]', root).forEach((b) => b.onclick = () => { const n = monthOffset + +b.dataset.mo; if (n <= 0) { monthOffset = n; rerender(); } });
      $$('[data-day]', root).forEach((c) => c.onclick = () => {
        const iso = c.dataset.day; const ss = st.sessions.filter((s) => s.date === iso);
        if (ss.length) { sessionSheet(ss[0].id, rerender); return; }
        if (iso > today) return;
        store.update((x) => { if (x.attendance[iso]) delete x.attendance[iso]; else x.attendance[iso] = true; });
        toast(st.attendance[iso] ? 'Día desmarcado' : 'Día marcado como entrenado');
      });
      $$('[data-exh]', root).forEach((b) => b.onclick = () => exerciseHistorySheet(b.dataset.exh));
      $$('[data-sess]', root).forEach((b) => b.onclick = () => sessionSheet(b.dataset.sess, rerender));
    },
  };
}

function exerciseHistorySheet(id) {
  const st = store.get(); const e = getEx(id); const h = history(st, id); const unit = st.profile.unit;
  const pts = h.filter((x) => x.e1rm > 0).map((x) => ({ t: new Date(x.date + 'T12:00:00').getTime(), y: x.e1rm, label: `${fmt(x.top.w)}×${x.top.r}` }));
  const wPts = h.map((x) => ({ t: new Date(x.date + 'T12:00:00').getTime(), y: x.topW }));
  const timed = h.length && h[h.length - 1].timed;
  const rPts = h.map((x) => ({ t: new Date(x.date + 'T12:00:00').getTime(), y: x.topR }));
  const charts = pts.length ? `<div class="card tight"><div class="card-title">${ic('trend')}1RM estimado (${unit})</div>${lineChart(pts, { unit: ' ' + unit })}</div>
    <div class="card tight" style="margin-top:10px"><div class="card-title">${ic('weight')}Peso máximo por sesión</div>${lineChart(wPts, { unit: ' ' + unit, fmtY: (v) => fmt(round(v, 0.5)) })}</div>`
    : `<div class="card tight"><div class="card-title">${ic('trend')}${timed ? 'Mejor tiempo por sesión (s)' : 'Mejor serie por sesión (reps)'}</div>${lineChart(rPts, { unit: timed ? ' s' : ' reps', fmtY: (v) => fmt(Math.round(v)) })}</div>`;
  const s = sheet(`<div class="row"><h2 class="grow" style="text-transform:none;font-size:23px">${esc(e ? e.n : '')}</h2>${tierBadge(e && e.tier)}</div>
    ${charts}
    <div class="card tight" style="margin-top:10px"><div class="card-title">${ic('list')}Sesiones</div>${[...h].reverse().map((x) => `<div class="row small" style="padding:7px 0;border-bottom:1px solid var(--line)"><span class="muted" style="width:86px">${fmtDate(x.date, { day: 'numeric', month: 'short' })}</span><span class="grow num" style="font-size:15px">${workSets(x.entry).map((s) => `${s.w ? `${fmt(s.w)}×` : ''}${s.r}${x.timed ? 's' : ''}${s.rir != null ? `<span class="muted" style="font-size:11px">@${s.rir}</span>` : ''}`).join('  ')}</span></div>`).join('')}</div>
    <button class="btn ghost block" style="margin-top:10px" data-info>${ic('book')}Técnica y evidencia</button>`);
  bindCharts(s.el);
  s.el.querySelector('[data-info]').onclick = () => { s.close(); showExercise(id); };
}

function sessionSheet(sid, rerender) {
  const st = store.get(); const s0 = st.sessions.find((x) => x.id === sid); if (!s0) return;
  const unit = st.profile.unit;
  const s = sheet(`<h2 style="margin-bottom:2px">${esc(s0.dayName || 'Entrenamiento')}</h2><p class="muted small" style="margin:0 0 12px">${fmtDate(s0.date, { weekday: 'long', day: 'numeric', month: 'long' })}${s0.end ? ' · ' + fmtDur((s0.end - s0.start) / 1000) : ''}</p>
    ${s0.entries.map((e) => { const ex = getEx(e.exId); return `<div class="card tight" style="margin-bottom:8px"><div style="font-weight:700;margin-bottom:6px">${esc(ex ? ex.n : e.name)}</div>${e.sets.map((x, i) => `<div class="row small" style="padding:3px 0"><span class="muted" style="width:26px">${x.warm ? 'C' : i + 1 - e.sets.filter((y, k) => k < i && y.warm).length}</span><span class="num grow" style="font-size:16px">${x.w ? `${fmt(x.w)} ${unit} × ` : ''}${x.r}${e.timed ? ' s' : x.w ? '' : ' reps'}</span><span class="muted">${x.rir != null ? `RIR ${x.rir}` : ''}</span></div>`).join('')}${e.note ? `<div class="tiny muted">${esc(e.note)}</div>` : ''}</div>`; }).join('')}
    ${s0.notes ? `<div class="card tight small"><b>Notas:</b> ${esc(s0.notes)}</div>` : ''}
    <button class="btn danger block" style="margin-top:12px" data-del>${ic('trash')}Eliminar sesión</button>`);
  s.el.querySelector('[data-del]').onclick = async () => {
    if (!(await confirmBox('¿Eliminar sesión?', 'Se borrará del historial y de las estadísticas.', 'Eliminar', true))) return;
    store.update((x) => { x.sessions = x.sessions.filter((y) => y.id !== sid); x.deletedSessions = [...(x.deletedSessions || []), sid].slice(-500); }); s.close(); rerender && rerender();
  };
}
