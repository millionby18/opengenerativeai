// Pantalla de entrenamiento: registro de series, sugerencias, temporizador y récords.
import * as store from '../store.js';
import { getEx, incFor } from '../library.js';
import { suggest, history, records, e1rm, warmups, plates, fmt, workSets, round, rxText } from '../logic.js';
import { defaultsFor } from '../parser.js';
import { ic, esc, sheet, toast, confirmBox, tierBadge, fmtClock, fmtDur, $$ } from '../ui.js';
import { vibrate, scheduleRestDone, cancelRestDone, ensureNotifPermission, unlockAudio, beep, isNative } from '../native.js';
import { showExercise, pickExercise } from './library.js';

// ── Crear un entrenamiento nuevo a partir de un día de la rutina ──
export function startWorkout(routine, dayIdx) {
  const st = store.get();
  const day = routine && dayIdx >= 0 ? routine.days[dayIdx] : null;
  const items = day ? day.items : [];
  const firstComp = items.findIndex((it) => { const e = getEx(it.exId); return e && e.mech === 'comp' && !it.timed; });
  const entries = items.map((it, i) => buildEntry(st, it, i === firstComp));
  store.update((s) => {
    s.draft = { id: store.uid(), routineId: routine ? routine.id : null, dayId: day ? day.id : null, dayIdx, dayName: day ? day.name : 'Entrenamiento libre', start: Date.now(), entries, notes: '' };
  }, { silent: true });
  ensureNotifPermission();
}

function buildEntry(st, it, first) {
  const ex = getEx(it.exId);
  const inc = incFor(it.exId);
  const sug = it.exId ? suggest(st, it, ex, inc) : null;
  const w = sug && sug.weight != null ? sug.weight : (it.weight ?? '');
  const sets = [];
  if (first && ex && ex.mech === 'comp' && w) warmups(w, inc, ex.eq === 'barra' ? st.profile.barWeight : 0).forEach((x) => sets.push({ w: x.w, r: x.r, rir: null, warm: true, done: false }));
  const n = it.scheme && it.scheme.length ? it.scheme.length : (it.sets || 3);
  for (let i = 0; i < n; i++) {
    const wi = sug && sug.weights ? sug.weights[i] : w;
    const target = it.scheme ? it.scheme[i] : sug && sug.targets ? sug.targets[i] ?? sug.reps : (sug ? sug.reps : it.hi);
    const sr = it.setRir; let rir = it.rir ?? 2;
    if (sr && i === 0 && sr.first != null) rir = sr.first;
    if (sr && i === n - 1 && n > 1 && sr.last != null) rir = sr.last;
    sets.push({ w: wi ?? '', r: '', rir, warm: false, done: false, target, ...(it.dropLast && i === n - 1 ? { drop: true } : {}) });
  }
  return { exId: it.exId, name: it.name, item: { sets: n, lo: it.lo, hi: it.hi, rir: it.rir, rest: it.rest, timed: !!it.timed, scheme: it.scheme || null, side: !!it.side, group: it.group || null, fail: !!it.fail, fromDefaults: !!it.fromDefaults, setRir: it.setRir || null, dropLast: !!it.dropLast }, sets, note: it.note || '', sug: sug ? { kind: sug.kind, text: sug.text } : null };
}

// ── Temporizador de descanso ──
const timer = { end: 0, total: 0, iv: null, fired: false };
function startTimer(sec) {
  timer.total = sec; timer.end = Date.now() + sec * 1000; timer.fired = false;
  scheduleRestDone(sec);
  tick();
}
function stopTimer() { timer.end = 0; cancelRestDone(); clearInterval(timer.iv); timer.iv = null; const el = document.querySelector('.timer'); if (el) el.remove(); }
function tick() {
  clearInterval(timer.iv);
  const draw = () => {
    let el = document.querySelector('.timer');
    if (!timer.end) { if (el) el.remove(); return; }
    const left = Math.round((timer.end - Date.now()) / 1000);
    if (!el) {
      el = document.createElement('div'); el.className = 'timer workout';
      el.innerHTML = `<div class="grow"><div class="tiny muted" style="font-weight:600;text-transform:uppercase;letter-spacing:.08em">Descanso</div><div class="big" id="tbig"></div></div>
        <button class="btn sm" data-t="-15">−15</button><button class="btn sm" data-t="15">+15</button><button class="icon-btn" data-t="x">${ic('x')}</button><div class="bar"></div>`;
      document.body.appendChild(el);
      el.addEventListener('click', (e) => { const b = e.target.closest('[data-t]'); if (!b) return; if (b.dataset.t === 'x') { stopTimer(); return; } timer.end += +b.dataset.t * 1000; timer.total = Math.max(timer.total, Math.round((timer.end - Date.now()) / 1000)); scheduleRestDone(Math.max(1, (timer.end - Date.now()) / 1000)); draw(); });
    }
    el.querySelector('#tbig').textContent = left >= 0 ? fmtClock(left) : `+${fmtClock(-left)}`;
    el.querySelector('.bar').style.width = `${Math.max(0, Math.min(100, (1 - left / timer.total) * 100))}%`;
    el.classList.toggle('done', left <= 0);
    if (left <= 0 && !timer.fired) { timer.fired = true; vibrate('long'); if (!isNative() && store.get().profile.timerSound) beep(); }
    if (left < -120) stopTimer();
  };
  draw();
  timer.iv = setInterval(draw, 500);
}

// ── Render ──
export function renderWorkout(_p, { go, back, rerender }) {
  const st = store.get();
  const d = st.draft;
  if (!d) { setTimeout(() => go('today', {}, { replace: true })); return { html: '' }; }
  const elapsed = (Date.now() - d.start) / 1000;
  const unit = st.profile.unit;

  const cards = d.entries.map((en, ei) => {
    const ex = getEx(en.exId);
    const hist = en.exId ? history(st, en.exId) : [];
    const lastEntry = hist.length ? hist[hist.length - 1].entry : null;
    const lastWork = lastEntry ? workSets(lastEntry) : [];
    const rec = records(hist);
    const allDone = en.sets.length && en.sets.every((s) => s.done);
    let wi = 0;
    const rows = en.sets.map((s, si) => {
      const idx = s.warm ? 'C' : ++wi;
      const prev = s.warm ? '' : (lastWork[wi - 1] ? `${fmt(lastWork[wi - 1].w)}×${lastWork[wi - 1].r}` : '–');
      const isPr = s.done && !s.warm && rec && !(en.item && en.item.timed) && e1rm(+s.w, +s.r, s.rir) > rec.e1rm * 1.001;
      return `<tr class="${s.done ? 'done' : ''}">
        <td class="idx ${s.warm ? 'warm' : ''}" data-setmenu="${ei}:${si}">${idx}${s.drop ? '<br><span class="tiny accent">+drop</span>' : ''}</td>
        <td class="prev">${prev}${isPr ? '<br><span class="pr-badge">Récord</span>' : ''}</td>
        <td><input type="number" inputmode="decimal" step="any" value="${s.w === '' || s.w == null ? '' : s.w}" placeholder="${unit}" data-f="w" data-i="${ei}:${si}"></td>
        <td><input type="number" inputmode="numeric" value="${s.r === '' || s.r == null ? '' : s.r}" placeholder="${s.target || (s.warm ? '' : en.item.hi || '')}" data-f="r" data-i="${ei}:${si}"></td>
        <td>${s.warm ? '<span class="tiny muted">calent.</span>' : `<select data-f="rir" data-i="${ei}:${si}">${[0, 1, 2, 3, 4, 5].map((v) => `<option value="${v}" ${+s.rir === v ? 'selected' : ''}>${v === 5 ? '5+' : v}</option>`).join('')}</select>`}</td>
        <td><button class="check ${s.done ? 'on' : ''}" data-done="${ei}:${si}">${ic('check')}</button></td></tr>`;
    }).join('');
    const rx = en.item && en.item.lo ? rxText({ ...en.item, sets: en.item.sets || en.sets.filter((s) => !s.warm).length }) : '';
    return `<section class="wk-ex ${allDone ? 'done' : ''}">
      <div class="wk-head">${tierBadge(ex && ex.tier)}<div class="grow tap" data-info="${ei}"><h3>${esc(ex ? ex.n : en.name || 'Ejercicio')}</h3><div class="muted small">${en.item && en.item.group ? `<span class="ss-tag">Superserie ${en.item.group}</span> ` : ''}${rx}${rec && !(en.item && en.item.timed) ? ` · Récord ${fmt(rec.topW)} ${unit}` : ''}</div></div>
        <button class="icon-btn" data-exmenu="${ei}" aria-label="Opciones">${ic('dots')}</button></div>
      ${en.sug ? `<div class="wk-sug ${en.sug.kind}">${ic(en.sug.kind === 'up' ? 'up' : en.sug.kind === 'down' ? 'alert' : 'trend')}<span>${esc(en.sug.text)}</span></div>` : ''}
      ${!ex && en.name ? `<div class="wk-sug down">${ic('alert')}<span>No identifiqué "${esc(en.name)}". Toca ⋯ para elegir el ejercicio correcto y que la app pueda darte sugerencias.</span></div>` : ''}
      <table class="sets"><thead><tr><th>#</th><th>Anterior</th><th>${unit}</th><th>${en.item && en.item.timed ? 'Seg' : 'Reps'}</th><th>RIR</th><th></th></tr></thead><tbody>${rows}</tbody></table>
      ${en.note ? `<div class="small muted" style="padding:4px 14px">${ic('note').replace('<svg', '<svg style="width:13px;vertical-align:-2px"')} ${esc(en.note)}</div>` : ''}
      <div class="wk-foot"><button class="btn sm" data-addset="${ei}">${ic('plus')}Serie</button><button class="btn sm ghost" data-addwarm="${ei}">Calentamiento</button><button class="btn sm ghost" data-plates="${ei}">${ic('disc')}Discos</button></div>
    </section>`;
  }).join('');

  const html = `<header class="topbar"><button class="icon-btn" data-min aria-label="Minimizar">${ic('back')}</button>
      <div class="grow"><h1 style="font-size:22px">${esc(d.dayName)}</h1><div class="sub"><span id="elapsed">${fmtClock(elapsed).replace(/^(\d+):/, (m, a) => a >= 60 ? `${Math.floor(a / 60)}:${String(a % 60).padStart(2, '0')}:` : m)}</span> · ${d.entries.reduce((a, e) => a + e.sets.filter((s) => s.done && !s.warm).length, 0)} ${(d.entries.reduce((a, e) => a + e.sets.filter((s) => s.done && !s.warm).length, 0)) === 1 ? 'serie' : 'series'} hechas</div></div>
      <button class="btn primary sm" data-finish>Terminar</button></header>
    <main class="page" style="padding-bottom:110px">
      ${cards || `<div class="empty">${ic('dumbbell')}<div>Añade ejercicios para empezar.</div></div>`}
      <button class="btn block" data-addex>${ic('plus')}Añadir ejercicio</button>
      <label class="f">Notas de la sesión<textarea class="input" style="min-height:80px" data-notes placeholder="Sueño, energía, molestias…">${esc(d.notes)}</textarea></label>
      <button class="btn danger block" data-cancel>${ic('trash')}Descartar entrenamiento</button>
    </main>`;

  return {
    html, hideNav: true,
    bind(root) {
      if (timer.end) tick();
      const el = root.querySelector('#elapsed');
      const iv = setInterval(() => { if (!document.body.contains(el)) { clearInterval(iv); return; } const t = Math.floor((Date.now() - d.start) / 1000); el.textContent = t >= 3600 ? `${Math.floor(t / 3600)}:${String(Math.floor((t % 3600) / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}` : fmtClock(t); }, 1000);

      const at = (s) => s.split(':').map(Number);
      // Entradas: se guardan sin redibujar para no perder el foco
      $$('[data-f]', root).forEach((inp) => {
        const ev = inp.tagName === 'SELECT' ? 'change' : 'input';
        inp.addEventListener(ev, () => {
          const [ei, si] = at(inp.dataset.i); const f = inp.dataset.f;
          const v = inp.value === '' ? '' : parseFloat(inp.value.replace(',', '.'));
          store.update((s) => {
            const set = s.draft.entries[ei].sets[si];
            set[f] = v;
            // Al cambiar el peso de la primera serie de trabajo, propaga a las siguientes vacías
            if (f === 'w' && !set.warm) s.draft.entries[ei].sets.forEach((o, k) => { if (k > si && !o.warm && !o.done) o.w = v; });
          }, { silent: true });
          if (inp.dataset.f === 'w') $$(`[data-f="w"]`, root).forEach((o) => { const [e2, s2] = at(o.dataset.i); if (e2 === at(inp.dataset.i)[0] && s2 > at(inp.dataset.i)[1]) { const ss = store.get().draft.entries[e2].sets[s2]; if (!ss.done && !ss.warm) o.value = ss.w; } });
        });
      });
      $$('[data-done]', root).forEach((b) => b.onclick = () => {
        const [ei, si] = at(b.dataset.done);
        const set = store.get().draft.entries[ei].sets[si];
        if (!set.done && (set.r === '' || set.r == null)) {
          // Si no escribiste reps, usa el objetivo
          const tgt = set.target || store.get().draft.entries[ei].item.hi;
          if (!tgt) { toast('Escribe las repeticiones'); return; }
          set.r = tgt;
        }
        let nowDone = false;
        store.update((s) => { const x = s.draft.entries[ei].sets[si]; x.done = !x.done; nowDone = x.done; }, { silent: true });
        if (nowDone) {
          unlockAudio();
          vibrate('light');
          const en = store.get().draft.entries[ei]; const ex = getEx(en.exId);
          if (!set.warm) {
            // Superserie: sin descanso hasta terminar la ronda (el último ejercicio del grupo)
            const all = store.get().draft.entries;
            const g = en.item.group;
            const partner = g ? all.find((o, k) => k > ei && o.item && o.item.group === g && o.sets.some((x) => !x.warm && !x.done)) : null;
            if (partner) { const pe = getEx(partner.exId); toast(`Superserie: ahora ${pe ? pe.n : partner.name}, sin descanso`); stopTimer(); }
            else {
              const first = g ? all.find((o) => o.item && o.item.group === g) : en;
              const fx = getEx(first.exId);
              const rest = en.item.rest || (first.item && first.item.rest) || ((fx || ex) && (fx || ex).mech === 'ais' ? store.get().profile.restIso : store.get().profile.restComp);
              startTimer(rest);
            }
          }
        }
        rerender();
      });
      $$('[data-addset]', root).forEach((b) => b.onclick = () => { const ei = +b.dataset.addset; store.update((s) => { const sets = s.draft.entries[ei].sets; const last = [...sets].reverse().find((x) => !x.warm) || {}; sets.push({ w: last.w ?? '', r: '', rir: last.rir ?? 2, warm: false, done: false, target: last.target }); }, { silent: true }); rerender(); });
      $$('[data-addwarm]', root).forEach((b) => b.onclick = () => { const ei = +b.dataset.addwarm; store.update((s) => { const sets = s.draft.entries[ei].sets; const firstW = sets.find((x) => !x.warm); const w = firstW && firstW.w ? round(firstW.w * 0.5, 2.5) : ''; const k = sets.findIndex((x) => !x.warm); sets.splice(k < 0 ? sets.length : k, 0, { w, r: 8, rir: null, warm: true, done: false }); }, { silent: true }); rerender(); });
      $$('[data-setmenu]', root).forEach((b) => b.onclick = () => setMenu(...at(b.dataset.setmenu), rerender));
      $$('[data-info]', root).forEach((b) => b.onclick = () => { const id = store.get().draft.entries[+b.dataset.info].exId; if (id) showExercise(id); });
      $$('[data-exmenu]', root).forEach((b) => b.onclick = () => exMenu(+b.dataset.exmenu, rerender));
      $$('[data-plates]', root).forEach((b) => b.onclick = () => { const en = store.get().draft.entries[+b.dataset.plates]; const s = en.sets.find((x) => !x.warm && !x.done) || en.sets[en.sets.length - 1]; plateSheet(s ? +s.w : 0); });
      root.querySelector('[data-addex]').onclick = () => pickExercise((id) => {
        const ex = getEx(id); const dft = defaultsFor(store.get().profile.goal, ex ? ex.mech : 'comp');
        const it = { exId: id, name: ex ? ex.n : '', sets: 3, lo: dft.lo, hi: dft.hi, rir: dft.rir };
        store.update((s) => { s.draft.entries.push(buildEntry(s, it, false)); }, { silent: true }); rerender();
        setTimeout(() => window.scrollTo(0, document.body.scrollHeight), 50);
      });
      root.querySelector('[data-notes]').addEventListener('input', (e) => store.update((s) => { s.draft.notes = e.target.value; }, { silent: true }));
      root.querySelector('[data-min]').onclick = () => { stopTimerUi(); back() || go('today', {}, { replace: true }); };
      root.querySelector('[data-cancel]').onclick = async () => { if (await confirmBox('¿Descartar entrenamiento?', 'Se perderán las series de esta sesión.', 'Descartar', true)) { stopTimer(); store.update((s) => { s.draft = null; }); go('today', {}, { replace: true }); } };
      root.querySelector('[data-finish]').onclick = () => finish(go);
    },
  };
}
function stopTimerUi() { const el = document.querySelector('.timer'); if (el) el.remove(); clearInterval(timer.iv); }

function setMenu(ei, si, rerender) {
  const set = store.get().draft.entries[ei].sets[si];
  const s = sheet(`<h2>Serie</h2><div class="col">
    <button class="btn block" data-a="warm">${set.warm ? 'Marcar como serie de trabajo' : 'Marcar como calentamiento'}</button>
    <button class="btn block" data-a="dup">Duplicar serie</button>
    <button class="btn danger block" data-a="del">${ic('trash')}Eliminar serie</button></div>`);
  s.el.onclick = (e) => {
    const a = e.target.closest('[data-a]'); if (!a) return;
    store.update((st) => {
      const sets = st.draft.entries[ei].sets;
      if (a.dataset.a === 'warm') sets[si].warm = !sets[si].warm;
      if (a.dataset.a === 'dup') sets.splice(si + 1, 0, { ...sets[si], done: false });
      if (a.dataset.a === 'del') sets.splice(si, 1);
    }, { silent: true });
    s.close(); rerender();
  };
}

function exMenu(ei, rerender) {
  const en = store.get().draft.entries[ei];
  const ex = getEx(en.exId);
  const s = sheet(`<h2>${esc(ex ? ex.n : en.name)}</h2><div class="col">
    ${ex ? `<button class="btn block" data-a="info">${ic('book')}Técnica y evidencia</button>` : ''}
    <button class="btn block" data-a="swap">${ic('swap')}${ex ? 'Cambiar ejercicio' : 'Elegir ejercicio'}</button>
    <button class="btn block" data-a="note">${ic('note')}Nota del ejercicio</button>
    <button class="btn block" data-a="inc">${ic('weight')}Incremento de peso (${fmt(incFor(en.exId))})</button>
    <div class="grid2"><button class="btn" data-a="upx">Subir</button><button class="btn" data-a="downx">Bajar</button></div>
    <button class="btn danger block" data-a="del">${ic('trash')}Quitar de esta sesión</button></div>`);
  s.el.onclick = async (e) => {
    const a = e.target.closest('[data-a]'); if (!a) return;
    const act = a.dataset.a;
    if (act === 'info') { s.close(); showExercise(en.exId); return; }
    if (act === 'swap') { s.close(); pickExercise((id) => { store.update((st) => { const x = st.draft.entries[ei]; const it = { ...x.item, exId: id, name: getEx(id).n }; const fresh = buildEntry(st, it, false); x.exId = id; x.sug = fresh.sug; x.sets.forEach((set, k) => { if (!set.done && !set.warm) set.w = fresh.sets.find((f) => !f.warm)?.w ?? set.w; }); }, { silent: true }); rerender(); }); return; }
    if (act === 'note') {
      s.close();
      const n = sheet(`<h2>Nota</h2><textarea class="input" style="min-height:100px" id="nt" placeholder="Ajuste del asiento, agarre, molestias…">${esc(en.note)}</textarea><button class="btn primary block" style="margin-top:12px" id="ns">Guardar</button>`);
      n.el.querySelector('#ns').onclick = () => { store.update((st) => { st.draft.entries[ei].note = n.el.querySelector('#nt').value; }, { silent: true }); n.close(); rerender(); };
      return;
    }
    if (act === 'inc') { s.close(); incSheet(en.exId, rerender); return; }
    store.update((st) => {
      const arr = st.draft.entries;
      if (act === 'del') arr.splice(ei, 1);
      if (act === 'upx' && ei > 0) [arr[ei - 1], arr[ei]] = [arr[ei], arr[ei - 1]];
      if (act === 'downx' && ei < arr.length - 1) [arr[ei + 1], arr[ei]] = [arr[ei], arr[ei + 1]];
    }, { silent: true });
    s.close(); rerender();
  };
}

export function incSheet(exId, after) {
  const cur = incFor(exId);
  const s = sheet(`<h2>Incremento de peso</h2><p class="muted small">El salto mínimo que puedes hacer en este ejercicio (por ejemplo, 2,5 kg en barra, o el salto entre placas de la máquina). La app lo usa para sugerirte el siguiente peso.</p>
    <div class="chips" style="flex-wrap:wrap">${[0.5, 1, 1.25, 2, 2.5, 4, 5, 10].map((v) => `<span class="chip ${v === cur ? 'on' : ''}" data-v="${v}">${fmt(v)}</span>`).join('')}</div>`);
  s.el.onclick = (e) => { const c = e.target.closest('[data-v]'); if (!c) return; store.update((st) => { st.exPrefs[exId] = { ...(st.exPrefs[exId] || {}), inc: +c.dataset.v }; }); s.close(); after && after(); };
}

export function plateSheet(initial) {
  const st = store.get();
  const draw = (el) => {
    const total = parseFloat(el.querySelector('#pt').value.replace(',', '.')) || 0;
    const bar = parseFloat(el.querySelector('#pb').value.replace(',', '.')) || 0;
    const r = plates(total, bar, st.profile.plates);
    el.querySelector('#pr').innerHTML = total <= bar ? '<span class="muted">Solo la barra.</span>'
      : `<div class="muted small" style="margin-bottom:8px">Por lado:</div><div class="row wrap">${r.per.map((p) => `<span class="tag num" style="font-size:18px;padding:8px 12px;background:var(--blue-dim);color:var(--blue-3)">${fmt(p)}</span>`).join('')}</div>${r.rest ? `<p class="small" style="color:var(--warn)">Faltan ${fmt(r.rest)} ${st.profile.unit} que no se pueden formar con tus discos.</p>` : ''}`;
  };
  const s = sheet(`<h2>Calculadora de discos</h2><div class="grid2"><label class="f">Peso total<input class="input kbd-num" id="pt" type="number" inputmode="decimal" value="${initial || ''}"></label><label class="f">Barra<input class="input kbd-num" id="pb" type="number" inputmode="decimal" value="${st.profile.barWeight}"></label></div><div id="pr" style="margin-top:14px"></div><p class="tiny muted">Discos disponibles: ${st.profile.plates.map(fmt).join(', ')} (edítalos en Ajustes).</p>`);
  s.el.querySelectorAll('input').forEach((i) => i.addEventListener('input', () => draw(s.el)));
  draw(s.el);
}

async function finish(go) {
  const st = store.get();
  const d = st.draft;
  const done = d.entries.map((e) => ({ ...e, sets: e.sets.filter((s) => s.done && s.r !== '' && s.r != null).map((s) => ({ w: +s.w || 0, r: +s.r, rir: s.rir === '' || s.rir == null ? null : +s.rir, warm: !!s.warm, done: true })) })).filter((e) => e.sets.length);
  if (!done.length) { if (await confirmBox('Sin series completadas', 'No marcaste ninguna serie como hecha. ¿Descartar la sesión?', 'Descartar', true)) { stopTimer(); store.update((s) => { s.draft = null; }); go('today', {}, { replace: true }); } return; }
  // Récords
  const prs = [];
  for (const e of done) {
    if (!e.exId || (e.item && e.item.timed)) continue;
    const rec = records(history(st, e.exId));
    const best = Math.max(...e.sets.filter((s) => !s.warm).map((s) => e1rm(s.w, s.r, s.rir)), 0);
    if (rec && best > rec.e1rm * 1.001) prs.push({ id: e.exId, v: best });
  }
  const session = { id: d.id, date: store.todayISO(new Date(d.start)), start: d.start, end: Date.now(), routineId: d.routineId, dayId: d.dayId, dayName: d.dayName, notes: d.notes, entries: done.map((e) => ({ exId: e.exId, name: e.name, sets: e.sets, note: e.note, ...(e.item && e.item.timed ? { timed: true } : {}) })) };
  const nSets = done.reduce((a, e) => a + e.sets.filter((s) => !s.warm).length, 0);
  const vol = done.reduce((a, e) => a + (e.item && e.item.timed ? 0 : e.sets.filter((s) => !s.warm).reduce((b, s) => b + s.w * s.r, 0)), 0);
  stopTimer();
  store.update((s) => {
    s.sessions.push(session);
    delete s.attendance[session.date];
    if (d.routineId && d.dayIdx >= 0) { const r = s.routines.find((x) => x.id === d.routineId); if (r) r.nextIdx = (d.dayIdx + 1) % r.days.length; }
    s.draft = null;
  });
  vibrate('medium');
  const sh = sheet(`<div style="text-align:center"><div class="hero-num" style="color:var(--blue-2)">${ic('trophy').replace('<svg', '<svg style="width:52px;height:52px"')}</div><h2 style="margin:8px 0 4px">¡Sesión completada!</h2><p class="muted small">${fmtDur((session.end - session.start) / 1000)}</p></div>
    <div class="grid3" style="margin:14px 0"><div class="stat"><div class="v">${done.length}</div><div class="l">Ejercicios</div></div><div class="stat"><div class="v">${nSets}</div><div class="l">Series</div></div><div class="stat"><div class="v">${Math.round(vol).toLocaleString('es')}</div><div class="l">Volumen (${st.profile.unit})</div></div></div>
    ${prs.length ? `<div class="card tight" style="border-color:#1d3666"><div class="card-title">${ic('trophy')}Nuevos récords</div>${prs.map((p) => `<div class="row small" style="padding:4px 0"><span class="grow">${esc(getEx(p.id)?.n || '')}</span><span class="num" style="font-size:16px">1RM est. ${fmt(Math.round(p.v * 10) / 10)}</span></div>`).join('')}</div>` : ''}
    <button class="btn primary block" style="margin-top:14px" data-ok>Listo</button>`, { onClose: () => go('today', {}, { replace: true }) });
  sh.el.querySelector('[data-ok]').onclick = () => sh.close();
}
