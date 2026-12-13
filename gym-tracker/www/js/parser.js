// Lector de rutinas en texto libre. Pegas tu rutina como la tengas escrita y la app
// detecta días, ejercicios, series, repeticiones, RIR/RPE, peso y descanso.

const STOP = new Set(['de', 'con', 'en', 'la', 'el', 'los', 'las', 'a', 'al', 'y', 'del', 'para', 'por', 'un', 'una', 'o', 'tipo', 'estilo']);
const DAY_RE = /^(d[ií]a|day|lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo|sesi[oó]n|rutina|entreno|entrenamiento|workout|push|pull|legs?|piernas?|torso|full\s*body|upper|lower|empuje|tir[oó]n|brazos?|pecho|espalda|hombros?|gl[uú]teos?|semana|bloque)\b/i;
const EQUIP_HINTS = [
  [/\bbarra z\b|\bez\b/, 'ez'], [/\bmancuerna/, 'mancuerna'], [/\bpolea|\bcable/, 'polea'], [/\bmaquina|\bmaq\b/, 'maquina'],
  [/\bsmith\b|\bmultipower/, 'smith'], [/\bkettlebell|\bpesa rusa/, 'kettlebell'], [/\bbanda|\bliga\b/, 'banda'], [/\bbarra\b/, 'barra'],
];

export function norm(s) {
  return (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
}
const stem = (w) => (w.length > 4 && w.endsWith('es') && !w.endsWith('ces') ? w.slice(0, -2) : w.length > 3 && w.endsWith('s') ? w.slice(0, -1) : w);
const tokens = (s) => norm(s).split(' ').filter((w) => w && !STOP.has(w)).map(stem);
function trigrams(s) {
  const t = ` ${norm(s)} `;
  const g = new Set();
  for (let i = 0; i < t.length - 2; i++) g.add(t.slice(i, i + 3));
  return g;
}
const dice = (a, b) => {
  if (!a.size || !b.size) return 0;
  let n = 0; a.forEach((x) => { if (b.has(x)) n++; });
  return (2 * n) / (a.size + b.size);
};

// Índice de búsqueda precalculado por ejercicio.
const cache = new WeakMap();
function indexOf(ex) {
  let ix = cache.get(ex);
  if (!ix) {
    const names = [ex.n, ...(ex.a || [])];
    ix = names.map((n) => ({ tok: new Set(tokens(n)), tri: trigrams(n), n: norm(n) }));
    cache.set(ex, ix);
  }
  return ix;
}

export function scoreName(input, ex) {
  const tok = new Set(tokens(input));
  const tri = trigrams(input);
  const ni = norm(input);
  let best = 0;
  for (const c of indexOf(ex)) {
    let s = 0.55 * dice(tok, c.tok) + 0.45 * dice(tri, c.tri);
    if (c.n === ni) s = 1;
    else if (c.n.length > 3 && (` ${ni} `.includes(` ${c.n} `))) s += 0.18;
    if (s > best) best = s;
  }
  for (const [re, eq] of EQUIP_HINTS) {
    if (re.test(ni)) { best += ex.eq === eq ? 0.08 : -0.06; break; }
  }
  return Math.min(best, 1);
}

export function matchExercise(input, pool, extPool = []) {
  let best = null; let bestS = 0; let second = null;
  for (const ex of pool) {
    const s = scoreName(input, ex);
    if (s > bestS) { second = best; best = ex; bestS = s; }
  }
  if (bestS < 0.62 && extPool.length) {
    for (const ex of extPool) {
      const s = scoreName(input, ex) - 0.05;
      if (s > bestS) { best = ex; bestS = s; }
    }
  }
  return { ex: bestS >= 0.45 ? best : null, score: bestS, alt: second };
}

const num = (s) => parseFloat(String(s).replace(',', '.'));

// Extrae prescripción de una línea. Devuelve null si no hay nada parecido a un ejercicio.
export function parseLine(raw) {
  let line = raw.replace(/^\s*(?:[-•*·▪►>–—]+|\d{1,2}\s*[.)\-:]|[a-z]\d?\s*[.)])\s*/i, '').trim();
  if (!line) return null;
  const out = { name: '', sets: null, lo: null, hi: null, rir: null, weight: null, rest: null, fail: false, note: '' };
  let rest = line;
  const take = (re, fn) => { const m = rest.match(re); if (m) { fn(m); rest = rest.replace(m[0], ' '); } return !!m; };

  // Notas entre paréntesis que no sean prescripción
  take(/\b(?:rir)\s*(\d)(?:\s*[-–a]\s*(\d))?/i, (m) => { out.rir = m[2] ? Math.round((+m[1] + +m[2]) / 2) : +m[1]; });
  take(/(?:\brpe|@)\s*(\d{1,2}(?:[.,]5)?)(?:\s*[-–]\s*(\d{1,2}(?:[.,]5)?))?/i, (m) => { const v = m[2] ? (num(m[1]) + num(m[2])) / 2 : num(m[1]); if (v >= 5 && v <= 10 && out.rir == null) out.rir = Math.max(0, Math.round(10 - v)); });
  take(/(?:desc(?:anso|\.)?|rest)\s*:?\s*(\d+(?:[.,]\d+)?)\s*(min(?:utos?)?|m\b|'|s\b|seg(?:undos)?|")?/i, (m) => { const v = num(m[1]); const u = (m[2] || '').toLowerCase(); out.rest = /s|"/.test(u) && !u.startsWith('m') ? v : (u ? v * 60 : (v <= 10 ? v * 60 : v)); });
  take(/(\d+(?:[.,]\d+)?)\s*(?:min(?:utos?)?|')\s*(?:de\s*)?(?:descanso|desc)?/i, (m) => { if (out.rest == null) out.rest = num(m[1]) * 60; });
  take(/(\d+(?:[.,]\d+)?)\s*(kg|kgs|kilos?|lbs?|libras)\b/i, (m) => { out.weight = num(m[1]); });

  // Series x repeticiones
  const R = '(\\d{1,3})(?:\\s*(?:-|–|a|al|\\/|o)\\s*(\\d{1,3}))?';
  const patterns = [
    [new RegExp(`(\\d{1,2})\\s*(?:x|×|\\*|series?\\s*(?:de|x|×)?|sets?\\s*(?:of|de|x)?)\\s*(?:al\\s*)?fallo`, 'i'), (m) => { out.sets = +m[1]; out.fail = true; }],
    [new RegExp(`(\\d{1,2})\\s*(?:x|×|\\*)\\s*${R}`, 'i'), (m) => { out.sets = +m[1]; out.lo = +m[2]; out.hi = m[3] ? +m[3] : +m[2]; }],
    [new RegExp(`(\\d{1,2})\\s*(?:series?|sets?|s)\\s*(?:de|x|×|:|,)?\\s*${R}\\s*(?:repeticiones|reps?|r\\b)?`, 'i'), (m) => { out.sets = +m[1]; out.lo = +m[2]; out.hi = m[3] ? +m[3] : +m[2]; }],
    [new RegExp(`${R}\\s*(?:repeticiones|reps?)\\s*(?:x|×|por|,)?\\s*(\\d{1,2})\\s*(?:series?|sets?)`, 'i'), (m) => { out.lo = +m[1]; out.hi = m[2] ? +m[2] : +m[1]; out.sets = +m[3]; }],
  ];
  for (const [re, fn] of patterns) { if (take(re, fn)) break; }
  if (out.sets == null) take(/(\d{1,2})\s*(?:series?|sets?)\b/i, (m) => { out.sets = +m[1]; });
  if (out.lo == null) take(new RegExp(`${R}\\s*(?:repeticiones|reps?)`, 'i'), (m) => { out.lo = +m[1]; out.hi = m[2] ? +m[2] : +m[1]; });
  if (/\bal\s*fallo\b|\bfallo\b|\bamrap\b/i.test(rest)) { out.fail = true; rest = rest.replace(/\bal\s*fallo\b|\bfallo\b|\bamrap\b/ig, ' '); }

  // "10x4" probablemente es reps x series si el primero es grande y el segundo pequeño
  if (out.sets && out.lo && out.lo === out.hi && out.sets > 8 && out.lo <= 6) { const t = out.sets; out.sets = out.lo; out.lo = t; out.hi = t; }
  if (out.lo && out.hi && out.lo > out.hi) { const t = out.lo; out.lo = out.hi; out.hi = t; }

  const paren = rest.match(/\(([^)]*)\)/g);
  if (paren) { out.note = paren.map((p) => p.slice(1, -1).trim()).filter(Boolean).join('; '); rest = rest.replace(/\([^)]*\)/g, ' '); }
  out.name = rest.replace(/[|:;,.\-–—@]+/g, ' ').replace(/\b(reps?|repeticiones|series?|sets?|x|de)\s*$/i, ' ').replace(/\s+/g, ' ').trim();
  out.hasRx = out.sets != null || out.lo != null || out.fail;
  return out;
}

function isHeader(raw, parsed) {
  const t = raw.trim();
  if (!t) return false;
  if (/^#+\s*/.test(t) || /^[=*_]{2,}/.test(t)) return true;
  if (parsed && parsed.hasRx) return false;
  const words = norm(t).split(' ').length;
  if (DAY_RE.test(norm(t)) && words <= 7) return true;
  if (/:\s*$/.test(t) && words <= 7) return true;
  if (/^[A-ZÁÉÍÓÚÑ0-9\s\-–:/&+]+$/.test(t) && t.length <= 40 && /[A-Z]/.test(t)) return true;
  return false;
}

// Defaults según objetivo, usados cuando la rutina no indica rangos.
export function defaultsFor(goal, mech) {
  if (goal === 'fuerza') return mech === 'comp' ? { lo: 3, hi: 6, rir: 2 } : { lo: 8, hi: 12, rir: 1 };
  if (goal === 'hipertrofia') return mech === 'comp' ? { lo: 6, hi: 10, rir: 2 } : { lo: 10, hi: 15, rir: 1 };
  return mech === 'comp' ? { lo: 5, hi: 8, rir: 2 } : { lo: 8, hi: 12, rir: 1 };
}

export function parseRoutine(text, pool, extPool = [], goal = 'ambos') {
  const lines = text.replace(/\r/g, '').split('\n');
  const days = [];
  let cur = null;
  const ensureDay = () => { if (!cur) { cur = { name: `Día ${days.length + 1}`, items: [] }; days.push(cur); } return cur; };
  for (const raw of lines) {
    if (!raw.trim()) continue;
    const p = parseLine(raw);
    if (isHeader(raw, p)) {
      const name = raw.replace(/^#+\s*/, '').replace(/[:=*_]+\s*$/, '').replace(/^[=*_]+/, '').trim();
      cur = { name: name || `Día ${days.length + 1}`, items: [] };
      days.push(cur);
      continue;
    }
    if (!p || !p.name || p.name.length < 3) continue;
    const m = matchExercise(p.name, pool, extPool);
    // Una línea sin prescripción y que no se parece a ningún ejercicio es probablemente un título o una nota
    if (!p.hasRx && (!m.ex || m.score < 0.6)) {
      if (norm(raw).split(' ').length <= 5) { cur = { name: raw.trim(), items: [] }; days.push(cur); }
      continue;
    }
    const mech = m.ex ? m.ex.mech : 'comp';
    const d = defaultsFor(goal, mech);
    ensureDay().items.push({
      raw: raw.trim(), name: p.name, exId: m.ex ? m.ex.id : null, score: +m.score.toFixed(2),
      sets: p.sets || 3,
      lo: p.fail && !p.lo ? d.lo : (p.lo || d.lo),
      hi: p.fail && !p.hi ? d.hi : (p.hi || d.hi),
      rir: p.fail ? 0 : (p.rir ?? d.rir),
      weight: p.weight, rest: p.rest, note: p.note, fromDefaults: !p.lo && !p.fail,
    });
  }
  return days.filter((d) => d.items.length);
}
