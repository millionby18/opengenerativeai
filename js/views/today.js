// Pantalla "Hoy": próximo entrenamiento, semana, alertas y accesos rápidos.
import * as store from '../store.js';
import { getEx, exName, incFor } from '../library.js';
import { suggest, stagnation, weekStreak, trainedDates, fmt, workSets, rxText } from '../logic.js';
import { PRINCIPLES } from '../../data/science.js';
import { ic, esc, refChips, fmtDate, fmtDur, sheet, toast, $$ } from '../ui.js';
import { startWorkout } from './workout.js';
import { inClaude } from '../cloud.js';

const DOW = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

export function renderToday(_p, { go, rerender }) {
  const st = store.get();
  const r = store.activeRoutine();
  const today = store.todayISO();
  const now = new Date();
  const dateStr0 = now.toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' });
  const dateStr = dateStr0.charAt(0).toUpperCase() + dateStr0.slice(1);

  // Semana actual
  const dates = trainedDates(st);
  const monday = new Date(now); monday.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  const week = DOW.map((d, i) => { const x = new Date(monday); x.setDate(monday.getDate() + i); const iso = store.todayISO(x); return { d, iso, n: x.getDate(), on: dates.has(iso), today: iso === today }; });
  const { streak, thisWeek } = weekStreak(st, st.profile.daysPerWeek);

  // Próximo día
  let nextHtml = '';
  if (!r) {
    nextHtml = `<div class="card accent"><div class="card-title">${ic('list')}Empieza aquí</div>
      <h2 style="margin-bottom:6px">Pega tu rutina</h2><p class="muted small" style="margin:0 0 14px">Escríbela como la tengas. La app la ordena, la analiza con evidencia científica y te guía sesión a sesión.</p>
      <button class="btn primary block" data-go-import>${ic('plus')}Pegar rutina</button></div>`;
  } else if (st.draft) {
    nextHtml = `<div class="card accent"><div class="card-title">${ic('timer')}Entrenamiento en curso</div><h2>${esc(st.draft.dayName)}</h2>
      <p class="muted small">Empezaste a las ${new Date(st.draft.start).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })}</p>
      <button class="btn primary lg block" data-resume>${ic('play')}Continuar</button></div>`;
  } else {
    const idx = Math.min(r.nextIdx || 0, r.days.length - 1);
    const day = r.days[idx];
    let ups = 0;
    const rows = day.items.map((it) => {
      const ex = getEx(it.exId);
      const s = it.exId ? suggest(st, it, ex, incFor(it.exId)) : null;
      if (s && s.kind === 'up') ups++;
      const right = s && s.kind === 'up' ? `<span class="tag" style="background:var(--blue-dim);color:var(--blue-3)">${ic('up').replace('<svg', '<svg style="width:12px"')}${fmt(s.weight)}</span>`
        : s && s.weight ? `<span class="muted small num" style="font-size:15px">${fmt(s.weight)}</span>` : '';
      return `<div class="li"><div class="grow"><div class="t">${esc(ex ? ex.n : it.name)}</div><div class="s">${rxText(it)}</div></div>${right}</div>`;
    }).join('');
    const estMin = Math.round(day.items.reduce((a, it) => { const ex = getEx(it.exId); const rest = it.rest || (ex && ex.mech === 'ais' ? st.profile.restIso : st.profile.restComp); return a + it.sets * (rest + 40); }, 0) / 60);
    nextHtml = `<div class="card accent">
      <div class="card-title">${ic('dumbbell')}<span class="grow">Próximo entrenamiento</span><span class="small muted">~${estMin} min</span></div>
      <div class="row" style="margin-bottom:4px"><h2 class="grow" style="font-size:26px">${esc(day.name)}</h2></div>
      ${ups ? `<p class="small" style="margin:0 0 6px;color:var(--blue-3)">${ic('up').replace('<svg', '<svg style="width:14px;vertical-align:-2px"')} Hoy toca subir peso en ${ups} ejercicio${ups > 1 ? 's' : ''}.</p>` : ''}
      <div class="list" style="margin-bottom:12px">${rows || '<div class="muted small">Este día no tiene ejercicios.</div>'}</div>
      <button class="btn primary lg block" data-start="${idx}">${ic('play')}Empezar</button>
      ${r.days.length > 1 ? `<div class="chips" style="margin-top:12px">${r.days.map((d, i) => `<span class="chip ${i === idx ? 'on' : ''}" data-pick="${i}">${esc(d.name)}</span>`).join('')}</div>` : ''}
    </div>`;
  }

  // Alertas
  const alerts = [];
  if (r) {
    const ids = [...new Set(r.days.flatMap((d) => d.items.map((i) => i.exId)).filter(Boolean))];
    const stag = ids.map((id) => ({ id, s: stagnation(st, id) })).filter((x) => x.s && !st.dismissed['stag_' + x.id + x.s.since]);
    if (stag.length >= 3) {
      alerts.push(`<div class="rec warn"><div class="t">${ic('battery').replace('<svg', '<svg style="width:16px;vertical-align:-3px;margin-right:6px"')}Considera una semana de descarga</div>
        <p>${stag.length} ${(stag.length) === 1 ? 'ejercicio' : 'ejercicios'} llevan varias sesiones sin mejorar. Cuando la fatiga se acumula, los expertos recomiendan una semana más ligera: mismo peso con la mitad de las series, o RIR 4–5.</p>${refChips(['bell2023deload'])}</div>`);
    }
    stag.slice(0, 3).forEach(({ id, s }) => alerts.push(`<div class="rec warn"><div class="row"><div class="t grow">Estancado: ${esc(exName(id))}</div><button class="icon-btn" style="width:30px;height:30px" data-dismiss="stag_${id}${s.since}">${ic('x')}</button></div>
      <p>Sin mejorar tu 1RM estimado desde el ${fmtDate(s.since, { day: 'numeric', month: 'short' })}${s.declining ? ', y bajando' : ''}. Opciones con respaldo: 1) baja un 10 % y vuelve a progresar; 2) cambia el rango de reps (por ejemplo, de 6–8 a 10–12); 3) ajusta el volumen o el descanso (2–3 min en compuestos); 4) revisa sueño y proteína.</p>${refChips(['plotkin2022', 'singer2024', 'morton2018'])}</div>`));
  }
  const daysSinceBackup = st.lastBackup ? (Date.now() - st.lastBackup) / 86400000 : Infinity;
  if (!inClaude() && st.sessions.length >= 3 && daysSinceBackup > 14) {
    alerts.push(`<div class="rec info"><div class="t">${ic('download').replace('<svg', '<svg style="width:16px;vertical-align:-3px;margin-right:6px"')}Haz un respaldo</div><p>Tus datos solo viven en este teléfono. Guarda una copia en Drive o en tu correo por si lo pierdes o cambias de teléfono.</p><button class="btn sm" style="margin-top:10px" data-go-settings>Ir a respaldo</button></div>`);
  }

  // Última sesión
  const last = [...st.sessions].sort((a, b) => b.date.localeCompare(a.date) || b.start - a.start)[0];
  const lastHtml = last ? `<div class="card tight tap" data-session="${last.id}"><div class="card-title">${ic('calendar')}<span class="grow">Última sesión</span><span class="small muted">${fmtDate(last.date)}</span></div>
    <div class="row"><div class="grow"><div style="font-weight:700">${esc(last.dayName || 'Entrenamiento')}</div><div class="muted small">${last.entries.length} ${(last.entries.length) === 1 ? 'ejercicio' : 'ejercicios'} · ${last.entries.reduce((a, e) => a + workSets(e).length, 0)} ${(last.entries.reduce((a, e) => a + workSets(e).length, 0)) === 1 ? 'serie' : 'series'}${last.end ? ' · ' + fmtDur((last.end - last.start) / 1000) : ''}</div></div>${ic('chev', '').replace('<svg', '<svg style="width:18px;color:var(--muted)"')}</div></div>` : '';

  const tip = PRINCIPLES[(Math.floor(Date.now() / 86400000)) % PRINCIPLES.length];

  const html = `<header class="topbar"><div class="grow"><h1>Hoy</h1><div class="sub">${dateStr}</div></div>
      <button class="icon-btn" data-go-settings aria-label="Ajustes">${ic('gear')}</button></header>
    <main class="page">
      ${nextHtml}
      <div class="card">
        <div class="card-title">${ic('calendar')}<span class="grow">Esta semana</span><span class="small muted">${thisWeek}/${st.profile.daysPerWeek} días</span></div>
        <div class="week">${week.map((w) => `<div class="d">${w.d}<div class="dot ${w.on ? 'on' : ''} ${w.today ? 'today' : ''}" data-mark="${w.iso}">${w.n}</div></div>`).join('')}</div>
        <div class="row" style="margin-top:12px"><div class="grow small muted">${streak ? `<span style="color:var(--blue-3);font-weight:600">${streak} semana${streak > 1 ? 's' : ''} seguidas</span> cumpliendo tu objetivo` : 'Toca un día para marcarlo como entrenado sin registrar la sesión.'}</div></div>
      </div>
      ${alerts.join('')}
      ${lastHtml}
      <div class="grid2">
        <button class="btn" data-free>${ic('plus')}Entreno libre</button>
        <button class="btn" data-bw>${ic('scale')}Peso corporal</button>
      </div>
      <div class="card tight">
        <div class="card-title">${ic(tip.icon)}<span class="grow">Consejo del día</span><span class="ev ev-${tip.ev}">${tip.ev}</span></div>
        <div style="font-weight:700;margin-bottom:4px">${esc(tip.title)}</div><p class="small muted" style="margin:0">${esc(tip.text)}</p>${refChips(tip.refs)}
      </div>
    </main>`;

  return {
    html,
    bind(root) {
      const q = (s) => root.querySelector(s);
      q('[data-go-import]') && (q('[data-go-import]').onclick = () => go('routine', { import: true }));
      $$('[data-go-settings]', root).forEach((b) => b.onclick = () => go('settings'));
      q('[data-resume]') && (q('[data-resume]').onclick = () => go('workout'));
      const s = q('[data-start]');
      if (s) s.onclick = () => { startWorkout(r, +s.dataset.start); go('workout'); };
      $$('[data-pick]', root).forEach((c) => c.onclick = () => { store.update((x) => { const rr = x.routines.find((y) => y.id === r.id); rr.nextIdx = +c.dataset.pick; }); rerender(); });
      $$('[data-dismiss]', root).forEach((b) => b.onclick = () => { store.update((x) => { x.dismissed[b.dataset.dismiss] = true; }); rerender(); });
      $$('[data-mark]', root).forEach((d) => d.onclick = () => {
        const iso = d.dataset.mark;
        if (st.sessions.some((x) => x.date === iso)) { toast('Ese día ya tiene una sesión registrada'); return; }
        if (iso > today) return;
        store.update((x) => { if (x.attendance[iso]) delete x.attendance[iso]; else x.attendance[iso] = true; });
        rerender();
      });
      q('[data-free]').onclick = () => { startWorkout(null, -1); go('workout'); };
      q('[data-bw]').onclick = () => bodyweightSheet(rerender);
      q('[data-session]') && (q('[data-session]').onclick = () => go('progress', { session: last.id }));
    },
  };
}

export function bodyweightSheet(after) {
  const st = store.get();
  const last = st.bodyweight[st.bodyweight.length - 1];
  const s = sheet(`<h2>Peso corporal</h2><p class="muted small">Pésate en condiciones similares (por ejemplo, al despertar) para comparar tendencias, no días sueltos.</p>
    <label class="f">Peso de hoy (${st.profile.unit})<input class="input kbd-num" type="number" inputmode="decimal" step="0.1" value="${last ? last.w : ''}" id="bwv"></label>
    <button class="btn primary block" style="margin-top:14px" id="bws">Guardar</button>`);
  s.el.querySelector('#bws').onclick = () => {
    const w = parseFloat(s.el.querySelector('#bwv').value.replace(',', '.'));
    if (!w) return;
    const d = store.todayISO();
    store.update((x) => { x.bodyweight = x.bodyweight.filter((b) => b.date !== d); x.bodyweight.push({ date: d, w }); x.bodyweight.sort((a, b) => a.date.localeCompare(b.date)); });
    s.close(); toast('Peso guardado'); after && after();
  };
}
