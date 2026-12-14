// Lógica de entrenamiento basada en evidencia: progresión, 1RM estimado, volumen,
// estancamiento y recomendaciones. Funciones puras (reciben el estado).
import { EXERCISES, MUSCLES } from '../data/exercises.js';

export const round = (v, step) => (step > 0 ? Math.round(v / step) * step : Math.round(v * 10) / 10);
export const fmt = (v) => (v == null || isNaN(v) ? '–' : (Math.round(v * 100) / 100).toString().replace('.', ','));

// 1RM estimado (Epley) ajustado por RIR: se suman las repeticiones en reserva.
// Fiable hasta ~12-15 repeticiones totales; por encima es solo orientativo.
export function e1rm(w, r, rir = 0) {
  if (!w || !r) return 0;
  const reps = r + (rir || 0);
  if (reps <= 1) return w;
  return w * (1 + reps / 30);
}

export const workSets = (entry) => (entry ? entry.sets.filter((s) => !s.warm && s.done !== false && s.r > 0) : []);

export function entryBest(entry) {
  let best = 0; let top = null;
  if (entry && entry.timed) { for (const s of workSets(entry)) if (!top || s.r > top.r) top = s; return { e1rm: 0, top }; }
  for (const s of workSets(entry)) { const v = e1rm(s.w, s.r, s.rir); if (v > best || (!best && s.r > (top?.r || 0))) { best = v; top = s; } }
  return { e1rm: best, top };
}

// Historial de un ejercicio: [{date, e1rm, topW, topR, vol, entry}]
export function history(state, exId) {
  const out = [];
  const sessions = [...state.sessions].sort((a, b) => a.date.localeCompare(b.date) || (a.start || 0) - (b.start || 0));
  for (const s of sessions) {
    for (const e of s.entries) {
      if (e.exId !== exId) continue;
      const ws = workSets(e);
      if (!ws.length) continue;
      const { e1rm: best, top } = entryBest(e);
      out.push({ date: s.date, e1rm: best, topW: Math.max(...ws.map((x) => x.w || 0)), topR: Math.max(...ws.map((x) => x.r)), reps: ws.reduce((a, x) => a + x.r, 0), vol: e.timed ? 0 : ws.reduce((a, x) => a + (x.w || 0) * x.r, 0), timed: !!e.timed, sets: ws.length, top, entry: e, sessionId: s.id });
    }
  }
  return out;
}

export function records(hist) {
  if (!hist.length) return null;
  const best = hist.reduce((a, h) => (h.e1rm > a.e1rm ? h : a), hist[0]);
  const heavy = hist.reduce((a, h) => (h.topW > a.topW ? h : a), hist[0]);
  const reps = hist.reduce((a, h) => (h.topR > a.topR ? h : a), hist[0]);
  return { e1rm: best.e1rm, e1rmDate: best.date, topW: heavy.topW, topWDate: heavy.date, topR: reps.topR };
}

/*
 Progresión doble (double progression):
  - Trabajas en un rango de repeticiones [lo, hi] con un RIR objetivo.
  - Cuando completas TODAS las series de trabajo en el tope del rango (hi) sin pasarte
    de esfuerzo (RIR registrado >= objetivo - 1), subes la carga. La ACSM recomienda
    aumentos del 2-10 % al superar el rango objetivo (ACSM 2009). Aquí: el mayor entre
    el incremento mínimo del equipo y ~2,5 % (compuestos) / el incremento mínimo (aislamientos).
  - Si en las dos últimas sesiones con ese peso la primera serie no llegó al mínimo (lo),
    se sugiere bajar ~5-10 %.
  - Si no, mantener el peso e intentar sumar repeticiones (Plotkin 2022: progresar en
    repeticiones también produce hipertrofia).
*/
export function suggest(state, item, ex, inc) {
  const hist = history(state, item.exId);
  const lo = item.lo || 8; const hi = item.hi || Math.max(lo, 12); const rirT = item.rir ?? 2;
  const nSets = item.sets || 3;
  if (!hist.length) {
    return {
      kind: 'first', weight: item.weight ?? null, reps: hi, sets: nSets,
      text: item.timed ? `Primera vez: aguanta ${lo === hi ? lo : `${lo}–${hi}`} s por serie con buena técnica. Anota los segundos en la columna Seg.`
        : item.scheme ? `Primera vez (pirámide ${item.scheme.join('-')}): elige un peso para cada serie que te deje a ${rirT}–${rirT + 1} reps del fallo; sube el peso a medida que bajan las reps.`
        : item.weight ? `Primera vez: empieza con ${fmt(item.weight)} y busca ${lo}–${hi} reps quedando a ${rirT} RIR.`
        : `Primera vez: elige un peso con el que hagas unas ${hi} reps quedando a ${rirT}–${rirT + 1} repeticiones del fallo. Anótalo y la app ajusta desde ahí.`,
    };
  }
  const last = hist[hist.length - 1];
  const ws = workSets(last.entry);
  const u = item.timed ? 's' : 'reps';
  // Pirámide: cada serie tiene su objetivo de reps y su propio peso
  if (item.scheme && item.scheme.length) {
    const sc = item.scheme;
    const weights = sc.map((_, i) => (ws[i] ? ws[i].w || 0 : (ws.length ? ws[ws.length - 1].w || 0 : 0)));
    const ups = [];
    const next = weights.map((w, i) => {
      const s = ws[i];
      if (s && s.r >= sc[i] && (s.rir == null || s.rir >= rirT - 1) && w > 0) { ups.push(i + 1); return round(w + (inc || 2.5), inc || 0.5); }
      return w;
    });
    return {
      kind: ups.length ? 'up' : 'keep', weights: next.map((w) => w || ''), targets: sc.slice(), sets: sc.length, weight: null,
      text: ups.length ? `Pirámide: sube el peso en la${ups.length > 1 ? 's' : ''} serie${ups.length > 1 ? 's' : ''} ${ups.join(', ')} (cumpliste las reps). El resto, igual.`
        : `Pirámide ${sc.join('-')}: mismos pesos que la última vez e intenta cumplir las reps de cada serie.`,
    };
  }
  const w = mostCommonWeight(ws);
  const atW = ws.filter((s) => (s.w || 0) === w);
  const allTop = atW.length >= Math.min(nSets, ws.length) && atW.every((s) => s.r >= hi);
  const tooEasy = atW.every((s) => s.rir == null || s.rir >= rirT - 1);
  const bodyweight = !w;

  if (allTop && tooEasy) {
    if (item.timed && bodyweight) return { kind: 'up', weight: '', reps: hi + 10, sets: nSets, text: `Aguantaste ${hi} s en todas las series. Sube a ${hi + 10} s o añade peso / una variante más difícil.` };
    if (bodyweight) return { kind: 'up', weight: 0, reps: hi, sets: nSets, text: `Completaste ${hi} reps en todas las series. Añade lastre (${fmt(inc || 2.5)} kg) o una variante más difícil.` };
    const pct = ex && ex.mech === 'comp' ? 0.025 : 0;
    const next = round(Math.max(w + (inc || 2.5), w * (1 + pct)), inc || 0.5);
    return { kind: 'up', weight: next, reps: lo, sets: nSets, prev: w, text: `¡Sube el peso! Hiciste ${hi} reps en todas las series con ${fmt(w)}. Prueba con ${fmt(next)} y apunta a ${lo}+ reps.` };
  }
  // Bajar si dos sesiones seguidas con el mismo peso la primera serie quedó por debajo del mínimo
  const prev = hist[hist.length - 2];
  const firstLow = (h) => { const s = workSets(h.entry).find((x) => (x.w || 0) === w); return s && s.r < lo; };
  if (prev && mostCommonWeight(workSets(prev.entry)) === w && firstLow(last) && firstLow(prev) && w > 0) {
    const next = round(w * 0.92, inc || 0.5);
    return { kind: 'down', weight: next, reps: hi, sets: nSets, prev: w, text: `Dos sesiones seguidas por debajo de ${lo} reps con ${fmt(w)}. Baja a ${fmt(next)} y vuelve a subir desde ahí.` };
  }
  const target = atW.map((s) => Math.min(hi, s.r + 1));
  if (item.timed) {
    const tt = atW.map((s) => Math.min(hi, s.r + 5));
    return { kind: 'keep', weight: bodyweight ? '' : w, reps: tt[0] || lo, targets: tt, sets: nSets, text: `Mantén ${bodyweight ? 'la variante' : fmt(w)} e intenta sumar unos 5 s por serie (objetivo: ${hi} s en todas). La última vez: ${atW.map((s) => s.r).join(' · ')} s.` };
  }
  return { kind: 'keep', weight: w, reps: target[0] || lo, targets: target, sets: nSets, text: `Mantén ${bodyweight ? 'la carga' : fmt(w)} e intenta sumar 1 rep por serie (objetivo: ${hi} reps en todas). La última vez: ${atW.map((s) => s.r).join(' · ')} reps.` };
}

function mostCommonWeight(sets) {
  const c = new Map();
  for (const s of sets) c.set(s.w || 0, (c.get(s.w || 0) || 0) + 1);
  let best = 0; let n = -1;
  for (const [w, k] of c) if (k > n || (k === n && w > best)) { best = w; n = k; }
  return best;
}

// Estancamiento: sin nuevo mejor 1RM estimado en las últimas 3 sesiones y >= 14 días.
export function stagnation(state, exId) {
  const h = history(state, exId);
  if (h.length < 4) return null;
  const recent = h.slice(-3);
  const before = h.slice(0, -3);
  const bestBefore = Math.max(...before.map((x) => x.e1rm));
  const bestRecent = Math.max(...recent.map((x) => x.e1rm));
  const days = (new Date(recent[2].date) - new Date(recent[0].date)) / 86400000;
  const repsBefore = Math.max(...before.map((x) => x.reps));
  const repsRecent = Math.max(...recent.map((x) => x.reps));
  if (bestBefore > 0 ? bestRecent <= bestBefore * 1.005 : repsRecent <= repsBefore) {
    if (days >= 10) return { since: recent[0].date, bestBefore, bestRecent, declining: bestRecent < bestBefore * 0.97 };
  }
  return null;
}

// Volumen semanal por músculo a partir de la rutina.
// Series directas cuentan 1 y las de músculos secundarios 0,5 (método fraccional,
// una convención práctica; la ciencia no tiene un método de conteo definitivo).
export function routineVolume(routine, lookup, daysPerWeek) {
  const vol = {}; const freq = {};
  if (!routine) return { vol, freq, factor: 1 };
  const nDays = routine.days.length || 1;
  const factor = daysPerWeek ? daysPerWeek / nDays : 1;
  for (const d of routine.days) {
    const hit = new Set();
    for (const it of d.items) {
      const ex = lookup(it.exId);
      if (!ex) continue;
      const n = it.sets || 0;
      vol[ex.m] = (vol[ex.m] || 0) + n;
      hit.add(ex.m);
      for (const s of ex.s || []) vol[s] = (vol[s] || 0) + n * 0.5;
    }
    hit.forEach((m) => { freq[m] = (freq[m] || 0) + 1; });
  }
  for (const k in vol) vol[k] *= factor;
  for (const k in freq) freq[k] *= factor;
  return { vol, freq, factor };
}

// Volumen real hecho en los últimos 7 días (series de trabajo).
export function actualVolume(state, lookup, days = 7) {
  const since = new Date(Date.now() - days * 86400000).toISOString().slice(0, 10);
  const vol = {};
  for (const s of state.sessions) {
    if (s.date < since) continue;
    for (const e of s.entries) {
      const ex = lookup(e.exId); if (!ex) continue;
      const n = workSets(e).length;
      vol[ex.m] = (vol[ex.m] || 0) + n;
      for (const m of ex.s || []) vol[m] = (vol[m] || 0) + n * 0.5;
    }
  }
  return vol;
}

export function volumeStatus(v) {
  if (v < 0.5) return { k: 'none', label: 'Sin trabajo', cls: 'st-none' };
  if (v < 6) return { k: 'low', label: 'Muy bajo', cls: 'st-low' };
  if (v < 10) return { k: 'mid', label: 'Bajo', cls: 'st-mid' };
  if (v <= 20) return { k: 'ok', label: 'Óptimo', cls: 'st-ok' };
  if (v <= 25) return { k: 'high', label: 'Alto', cls: 'st-high' };
  return { k: 'vhigh', label: 'Muy alto', cls: 'st-vhigh' };
}

const MAIN_MUSCLES = ['pecho', 'dorsales', 'espalda_alta', 'hombro_lat', 'hombro_post', 'biceps', 'triceps', 'cuadriceps', 'isquios', 'gluteos', 'gemelos', 'abdomen'];

// Recomendaciones para TU rutina. Cada una: { level: 'swap'|'add'|'info'|'warn', title, text, refs, exIds, itemRef }
export function analyzeRoutine(routine, lookup, profile) {
  const recs = [];
  if (!routine || !routine.days.length) return recs;
  const items = routine.days.flatMap((d, di) => d.items.map((it, ii) => ({ ...it, di, ii, day: d.name })));
  const ids = new Set(items.map((i) => i.exId));
  const has = (...xs) => xs.some((x) => ids.has(x));
  const { vol, freq } = routineVolume(routine, lookup, profile.daysPerWeek);

  // 1. Reglas con ensayos directos
  if (has('jalon_triceps', 'jalon_triceps_cuerda', 'patada_triceps', 'fondos_banco') && !has('extension_triceps_cabeza_polea', 'extension_triceps_cabeza_mancuerna', 'press_frances')) {
    recs.push({ level: 'swap', title: 'Añade una extensión de tríceps sobre la cabeza', text: 'Tu rutina trabaja el tríceps solo con el brazo pegado al cuerpo. En un ensayo, la extensión sobre la cabeza produjo un 40 % más de hipertrofia total del tríceps. Cambia una parte de tus series de jalón por esta variante.', refs: ['maeo2023tri'], exIds: ['extension_triceps_cabeza_polea', 'extension_triceps_cabeza_mancuerna'] });
  }
  if (has('curl_femoral_tumbado', 'curl_femoral_pie') && !has('curl_femoral_sentado')) {
    recs.push({ level: 'swap', title: 'Prefiere el curl femoral sentado', text: 'Con la cadera flexionada, los isquiotibiales trabajan más estirados. En un ensayo, el curl sentado produjo más hipertrofia que el tumbado. Si tu gimnasio tiene la máquina, cámbialo.', refs: ['maeo2021ham'], exIds: ['curl_femoral_sentado'] });
  }
  const quadIso = has('extension_cuadriceps', 'sissy_squat');
  if ((vol.cuadriceps || 0) > 0 && !quadIso) {
    recs.push({ level: 'add', title: 'Añade extensión de cuádriceps', text: 'Las sentadillas y la prensa apenas hacen crecer el recto femoral; la extensión de rodilla sí lo trabaja. Unas 3–6 series semanales completan el desarrollo del cuádriceps.', refs: ['kubo2019', 'ema2013'], exIds: ['extension_cuadriceps'] });
  }
  if ((vol.isquios || 0) > 0 && !has('curl_femoral_sentado', 'curl_femoral_tumbado', 'curl_femoral_pie', 'nordico', 'glute_ham')) {
    recs.push({ level: 'add', title: 'Incluye un curl femoral', text: 'Los ejercicios de bisagra de cadera (como el peso muerto rumano) y el curl femoral trabajan los isquiotibiales de forma distinta. Lo ideal es combinar ambos; el curl sentado tiene la mejor evidencia.', refs: ['maeo2021ham'], exIds: ['curl_femoral_sentado'] });
  }
  if ((vol.gemelos || 0) > 0) {
    recs.push({ level: 'info', title: 'Gemelos: prioriza el estiramiento', text: 'Haz pausas de 1–2 s con el talón abajo. En un ensayo, entrenar en la mitad estirada del recorrido produjo más hipertrofia del gemelo que hacerlo en la mitad acortada.', refs: ['kassiano2023calf'], exIds: [] });
  }
  if (has('curl_barra', 'curl_ez', 'curl_mancuernas', 'curl_concentrado', 'curl_arana', 'curl_polea') && !has('curl_inclinado', 'curl_predicador', 'curl_predicador_maquina', 'curl_bayesiano')) {
    recs.push({ level: 'add', title: 'Añade un curl que cargue el bíceps estirado', text: 'El curl inclinado, el bayesiano y el predicador cargan el bíceps cerca de la extensión del codo. Un ensayo halló más hipertrofia entrenando en esa zona estirada.', refs: ['pedrosa2022'], exIds: ['curl_inclinado', 'curl_bayesiano', 'curl_predicador'] });
  }

  // 2. Volumen y frecuencia por músculo
  const low = []; const none = []; const high = []; const freq1 = [];
  for (const m of MAIN_MUSCLES) {
    const v = vol[m] || 0;
    if (v < 0.5) none.push(m); else if (v < 10) low.push(m); else if (v > 25) high.push(m);
    if (v >= 0.5 && (freq[m] || 0) < 1.5 && v >= 4) freq1.push(m);
  }
  if (none.length) recs.push({ level: 'warn', title: 'Músculos sin trabajo directo', text: `Tu rutina no incluye trabajo para: ${none.map((m) => MUSCLES[m]).join(', ')}. Si te importan, añade al menos 6–10 series semanales.`, refs: ['schoenfeld2017vol'], exIds: none.map((m) => bestFor(m)[0]?.id).filter(Boolean), muscles: none });
  if (low.length) recs.push({ level: 'add', title: 'Volumen bajo (menos de 10 series por semana)', text: `${low.map((m) => `${MUSCLES[m]} (${fmt(round(vol[m], 0.5))})`).join(', ')}. Hacer 10 o más series semanales por músculo produce más hipertrofia que hacer menos. Sube poco a poco: unas 2 series por semana.`, refs: ['schoenfeld2017vol', 'bazvalle2022'], exIds: [], muscles: low });
  if (high.length) recs.push({ level: 'info', title: 'Volumen alto (más de 25 series por semana)', text: `${high.map((m) => MUSCLES[m]).join(', ')}. Puede funcionar, pero vigila tu recuperación: si el rendimiento cae varias sesiones seguidas, baja series antes de bajar el peso.`, refs: ['bazvalle2022'], exIds: [], muscles: high });
  if (freq1.length) recs.push({ level: 'add', title: 'Músculos entrenados 1 vez por semana', text: `${freq1.map((m) => MUSCLES[m]).join(', ')}. Entrenarlos al menos 2 veces por semana dio mejores resultados que 1 vez. Reparte sus series en dos días.`, refs: ['schoenfeld2016freq', 'schoenfeld2019freq'], exIds: [], muscles: freq1 });

  // 3. Ejercicio a ejercicio: nivel C → sugerir alternativas A
  for (const it of items) {
    const ex = lookup(it.exId);
    if (!ex || !ex.tier || ex.tier !== 'C') continue;
    const alts = bestFor(ex.m, ex.eq).filter((a) => a.id !== ex.id).slice(0, 3);
    if (alts.length) recs.push({ level: 'swap', title: `Mejor alternativa a ${ex.n}`, text: `${ex.note} Opciones con mejor perfil para ${MUSCLES[ex.m].toLowerCase()}:`, refs: ex.refs || [], exIds: alts.map((a) => a.id), itemRef: [it.di, it.ii] });
  }

  // 4. Esfuerzo y rangos
  const noRir = items.filter((i) => i.rir == null).length;
  if (noRir) recs.push({ level: 'info', title: 'Define qué tan cerca del fallo', text: 'Para hipertrofia, termina las series a 0–3 repeticiones del fallo. Más lejos el estímulo baja. La app registra tus RIR para ajustar las sugerencias.', refs: ['refalo2023', 'robinson2024'], exIds: [] });

  return recs;
}

// Mejores ejercicios por músculo (nivel A primero; prioriza el mismo equipo si se indica)
export function bestFor(muscle, eq) {
  const rank = { A: 0, B: 1, C: 2 };
  return EXERCISES.filter((e) => e.m === muscle)
    .sort((a, b) => rank[a.tier] - rank[b.tier] || (eq ? (a.eq === eq ? 0 : 1) - (b.eq === eq ? 0 : 1) : 0) || (a.mech === 'comp' ? 0 : 1) - (b.mech === 'comp' ? 0 : 1));
}

// Calentamiento sugerido para el primer compuesto (práctica común: series de aproximación).
export function warmups(workW, inc, bar = 20) {
  if (!workW || workW <= bar) return [];
  const steps = [[0.4, 8], [0.6, 5], [0.8, 3]];
  const out = [];
  for (const [p, r] of steps) {
    const w = Math.max(bar, round(workW * p, inc || 2.5));
    if (!out.length || w > out[out.length - 1].w) out.push({ w, r });
  }
  return out.filter((s) => s.w < workW);
}

// Calculadora de discos (por lado)
export function plates(total, bar, available) {
  let side = (total - bar) / 2;
  if (side <= 0) return { per: [], rest: 0 };
  const per = [];
  for (const p of [...available].sort((a, b) => b - a)) {
    while (side >= p - 1e-9) { per.push(p); side -= p; }
  }
  return { per, rest: Math.round(side * 2 * 100) / 100 };
}

// Semanas (lunes a domingo)
export function weekKey(dateStr) {
  const d = new Date(dateStr + 'T12:00:00');
  const day = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - day);
  return d.toISOString().slice(0, 10);
}
export function trainedDates(state) {
  const set = new Set(state.sessions.map((s) => s.date));
  Object.keys(state.attendance).forEach((d) => { if (state.attendance[d]) set.add(d); });
  return set;
}
export function weekStreak(state, target) {
  const dates = trainedDates(state);
  const perWeek = {};
  dates.forEach((d) => { const k = weekKey(d); perWeek[k] = (perWeek[k] || 0) + 1; });
  let streak = 0;
  const now = new Date();
  const cur = weekKey(now.toISOString().slice(0, 10));
  const d = new Date(cur + 'T12:00:00');
  // La semana actual cuenta solo si ya cumpliste el objetivo
  if ((perWeek[cur] || 0) >= target) streak++;
  d.setDate(d.getDate() - 7);
  for (;;) {
    const k = d.toISOString().slice(0, 10);
    if ((perWeek[k] || 0) >= target) { streak++; d.setDate(d.getDate() - 7); } else break;
  }
  return { streak, thisWeek: perWeek[cur] || 0, perWeek };
}

// Esfuerzo: "RIR 2" o, con reglas por serie, "RIR 1 → fallo"
export function rirText(it) {
  const sr = it && it.setRir;
  if (sr && sr.first != null && sr.last != null && sr.first !== sr.last) return `RIR ${sr.first} → ${sr.last === 0 ? 'fallo' : `RIR ${sr.last}`}`;
  return `RIR ${it && it.rir != null ? it.rir : 2}`;
}
// Texto de la prescripción: "4 × 8–10", "4 × 12·10·8·6", "3 × 45 s", "3 × al fallo", con "por lado" si aplica.
export function rxText(it, { rir = true } = {}) {
  if (!it) return '';
  const sets = it.sets || 3;
  let reps;
  if (it.scheme && it.scheme.length) reps = it.scheme.join('·');
  else if (it.fail && it.rir === 0 && it.fromDefaults) reps = 'al fallo';
  else reps = it.lo === it.hi ? `${it.lo}` : `${it.lo}–${it.hi}`;
  if (it.timed && !it.scheme) reps += ' s';
  let eff = it.dropLast ? ' + drop set' : '';
  if (rir && !it.timed) eff += ` · ${rirText(it)}`;
  return `${sets} × ${reps}${it.side ? ' por lado' : ''}${eff}`;
}
