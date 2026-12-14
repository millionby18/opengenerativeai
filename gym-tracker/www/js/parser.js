// Lector de rutinas en texto libre. Pegas tu rutina como la tengas escrita y la app
// detecta días, ejercicios, series, repeticiones (también pirámides y tiempo), RIR/RPE,
// peso, descanso, superseries y ejercicios por lado.

const STOP = new Set(['de', 'con', 'en', 'la', 'el', 'los', 'las', 'a', 'al', 'y', 'del', 'para', 'por', 'un', 'una', 'o', 'tipo', 'estilo', 'sobre']);

// Palabras que, solas o combinadas, forman un título de día ("Pecho y tríceps", "PUSH", "Pierna – glúteo").
const SPLIT_WORDS = new Set(('dia dias day lunes martes miercoles jueves viernes sabado domingo sesion rutina entreno entrenamiento workout semana bloque fase ' +
  'push pull leg legs pierna piernas torso full body fullbody upper lower empuje tiron traccion brazo brazos pecho espalda hombro hombros deltoides ' +
  'gluteo gluteos biceps triceps cuadriceps femoral femorales isquios isquiotibiales gemelo gemelos pantorrilla pantorrillas abdomen abdominal abdominales abs core ' +
  'aductor aductores abductor abductores pierna trapecio trapecios antebrazo antebrazos dorsal dorsales tren superior inferior posterior anterior cadena cardio descanso off rest ' +
  'a b c d e f 1 2 3 4 5 6 7 i ii iii iv v vi vii y e mas con parte enfoque foco primero segundo tercero cuarto quinto uno dos tres cuatro cinco seis siete pesado ligero fuerza hipertrofia').split(' '));
const DAY_START = /^(d[ií]a|day|lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo|sesi[oó]n|semana|bloque|fase|entreno|entrenamiento|workout|rutina)\b/i;
// Vocabulario de ejercicios: si una línea lo contiene, no es un título.
const EX_WORDS = /\b(press|curl|remo|jalon|extension|extensiones|elevacion|elevaciones|sentadilla|sentadillas|peso muerto|prensa|apertura|aperturas|fondo|fondos|dominada|dominadas|zancada|zancadas|desplante|desplantes|estocada|hip thrust|patada|patadas|crunch|plancha|face pull|pullover|pull over|flexion|flexiones|lagartija|lagartijas|encogimiento|encogimientos|cruce|cruces|pajaro|pajaros|vuelo|vuelos|laterales|frontales|hack|bulgara|rumano|nordico|swing|pec deck|peck deck|contractor|maquina|polea|mancuerna|mancuernas|barra|smith|multipower)\b/;
// Líneas que no son ejercicios de fuerza ni títulos.
const NON_EX = /^(calentamiento|calentar|cardio|caminadora|cinta|eliptica|bici|bicicleta estatica|spinning|correr|trote|estiramiento|estiramientos|estirar|movilidad|enfriamiento|vuelta a la calma|descanso entre|descansar|descanso|nota|notas|observacion|observaciones|importante|tip|tips|recuerda|objetivo|duracion|tiempo total|hidratacion|comida|dieta|ejercicio series|ejercicios series|ejercicio reps|series reps)\b/;

const EQUIP_HINTS = [
  [/\bbarra z\b|\bez\b/, 'ez'], [/\bmancuerna|\bmanc\b|\bdb\b/, 'mancuerna'], [/\bpolea|\bcable|\bcuerda\b/, 'polea'], [/\bmaquina|\bmaq\b/, 'maquina'],
  [/\bsmith\b|\bmultipower/, 'smith'], [/\bkettlebell|\bpesa rusa/, 'kettlebell'], [/\bbanda|\bliga\b/, 'banda'], [/\bbarra\b|\bbb\b/, 'barra'],
];
// Palabras que distinguen variantes: si el texto las trae y el ejercicio no (o al revés), baja la coincidencia.
const QUALIFIERS = ['ez', 'tbar', 'cuerda', 'inclinado', 'inclinada', 'declinado', 'declinada', 'sentado', 'tumbado', 'acostado', 'pie', 'unilateral', 'mano', 'maquina', 'polea', 'mancuerna',
  'barra', 'smith', 'multipower', 'cerrado', 'estrecho', 'supino', 'neutro', 'frontal', 'sumo', 'rumano', 'bulgara', 'hack', 'lastrada', 'asistida', 'inverso', 'invertido',
  'martillo', 'predicador', 'scott', 'concentrado', 'arana', 'bayesiano', 'nordico', 'pendulo', 'prensa', 'cabeza', 'nuca', 'banco', 'disco', 'baja', 'bajo', 'alta', 'posterior', 'lateral', 'laterales'];
const QSTEM = (w) => w.replace(/(as|os|es|a|o|s)$/, '');
const QSET = new Set(QUALIFIERS.map(QSTEM));

export function norm(s) {
  return (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
}
// Abreviaturas y sinónimos frecuentes en rutinas escritas a mano.
const SYN = [
  [/\bmanc\b|\bmancs\b|\bdb\b|\bdumbbell\b/g, 'mancuernas'], [/\bmaq\b/g, 'maquina'], [/\bbb\b/g, 'barra'], [/\bext\b/g, 'extension'], [/\belev\b/g, 'elevacion'],
  [/\btricep\b/g, 'triceps'], [/\bbicep\b/g, 'biceps'], [/\bcuadricep\b/g, 'cuadriceps'], [/\bisquiotibiales?\b|\bisquios?\b/g, 'femoral'], [/\bacostado\b/g, 'tumbado'],
  [/\bpeck\b/g, 'pec'], [/\bbarra (?:z|ez)\b/g, 'ez'], [/\b(?:barra t|t bar|tbar|en t|t)\b(?= row|$| con| apoyad| maquina)/g, 'tbar'], [/\binvertid([oa])s?\b/g, 'invers$1'], [/\btrasnuca\b/g, 'tras nuca'], [/\btras la nuca\b/g, 'tras nuca'], [/\bpolea alta\b/g, 'polea alta'], [/\bsmith machine\b/g, 'smith'], [/\bpress de banca\b/g, 'press banca'],
];
function canon(s) { let t = norm(s); for (const [re, v] of SYN) t = t.replace(re, v); return t; }
const stem = (w) => (w.length > 4 && w.endsWith('es') && !w.endsWith('ces') ? w.slice(0, -2) : w.length > 3 && w.endsWith('s') ? w.slice(0, -1) : w);
const tokens = (s) => canon(s).split(' ').filter((w) => w && !STOP.has(w)).map(stem);
function trigrams(s) {
  const t = ` ${canon(s)} `;
  const g = new Set();
  for (let i = 0; i < t.length - 2; i++) g.add(t.slice(i, i + 3));
  return g;
}
const dice = (a, b) => {
  if (!a.size || !b.size) return 0;
  let n = 0; a.forEach((x) => { if (b.has(x)) n++; });
  return (2 * n) / (a.size + b.size);
};
const qualsOf = (s) => new Set(canon(s).split(' ').map(QSTEM).filter((w) => QSET.has(w)));

// Índice de búsqueda precalculado por ejercicio.
const cache = new WeakMap();
function indexOf(ex) {
  let ix = cache.get(ex);
  if (!ix) {
    const names = [ex.n, ...(ex.a || [])];
    const quals = new Set(); names.forEach((n) => qualsOf(n).forEach((q) => quals.add(q)));
    ix = { quals, names: names.map((n) => { const c = canon(n); return { tok: new Set(tokens(n)), tri: trigrams(n), n: c, words: c.split(' ').length, q: qualsOf(n) }; }) };
    cache.set(ex, ix);
  }
  return ix;
}

export function scoreName(input, ex) {
  const tok = new Set(tokens(input));
  const tri = trigrams(input);
  const ni = canon(input);
  const ix = indexOf(ex);
  const qi = qualsOf(input);
  let best = 0;
  for (const c of ix.names) {
    let s = 0.55 * dice(tok, c.tok) + 0.45 * dice(tri, c.tri);
    if (c.n === ni) { best = 1; break; }
    // Un alias de 2+ palabras contenido en el texto es una señal fuerte ("triceps con cuerda" en "triceps en polea con cuerda").
    if (c.words >= 2 && c.n.length > 5 && ` ${ni} `.includes(` ${c.n} `)) s += 0.18;
    // Variantes: penaliza calificativos del texto que el ejercicio no tiene, y en menor medida los que sobran.
    let miss = 0; qi.forEach((q) => { if (!ix.quals.has(q)) miss++; });
    let extra = 0; c.q.forEach((q) => { if (!qi.has(q)) extra++; });
    s -= miss * 0.12 + Math.min(extra, 3) * 0.03;
    if (s > best) best = s;
  }
  if (best < 1) {
    for (const [re, eq] of EQUIP_HINTS) {
      if (re.test(ni)) { best += ex.eq === eq ? 0.06 : (eq === 'polea' && ex.eq === 'maquina') || (eq === 'maquina' && ex.eq === 'polea') ? -0.05 : -0.1; break; }
    }
  }
  return Math.max(0, Math.min(best, 1));
}

// Grupo muscular escrito como etiqueta ("Tríceps: … fondos") → ayuda a elegir la variante correcta.
const LABEL_MUSCLES = [[/hombro|deltoide/, ['hombro_ant', 'hombro_lat', 'hombro_post']], [/pecho|pectoral/, ['pecho']], [/tricep/, ['triceps']], [/bicep/, ['biceps', 'antebrazo']],
  [/espalda|dorsal/, ['dorsales', 'espalda_alta']], [/cuadricep/, ['cuadriceps']], [/femoral|isquio/, ['isquios']], [/pantorrilla|gemelo/, ['gemelos']],
  [/gluteo/, ['gluteos']], [/abductor/, ['abductores']], [/aductor/, ['aductores']], [/abdom|abs\b|core/, ['abdomen']], [/trapecio/, ['trapecio']], [/antebrazo/, ['antebrazo']]];
export function labelMuscles(label) {
  const t = norm(label); const out = new Set();
  for (const [re, ms] of LABEL_MUSCLES) if (re.test(t)) ms.forEach((m) => out.add(m));
  return out;
}
// Nombres genéricos ("Remo", "Curl", "Press"): se aceptan, pero se marcan para revisar.
const GENERIC = new Set(['remo', 'curl', 'press', 'jalon', 'extension', 'extensiones', 'elevaciones', 'elevacion', 'aperturas', 'triceps', 'biceps', 'abs']);
export function matchExercise(input, pool, extPool = [], hint = null) {
  let best = null; let bestS = 0; let second = null; let secondS = 0;
  for (const ex of pool) {
    let s = scoreName(input, ex);
    if (hint && hint.size && s > 0.4) s += hint.has(ex.m) ? 0.3 : -0.15;
    if (s > bestS) { second = best; secondS = bestS; best = ex; bestS = s; } else if (s > secondS) { second = ex; secondS = s; }
  }
  if (bestS < 0.7 && extPool.length) {
    // La biblioteca ampliada está en inglés: solo se usa si coincide claramente.
    for (const ex of extPool) {
      const s = scoreName(input, ex) - 0.08;
      if (s > bestS && s >= 0.7) { best = ex; bestS = s; }
    }
  }
  if (GENERIC.has(canon(input))) bestS = Math.min(bestS, 0.7);
  bestS = Math.min(bestS, 1);
  return { ex: bestS >= 0.5 ? best : null, score: bestS, alt: second, altScore: secondS };
}

const num = (s) => parseFloat(String(s).replace(',', '.'));
const TIME_U = /^(s|seg|segs|segundos?|sec|"|''|min|mins|minutos?|m|')$/i;
const toSec = (v, u) => (/^(min|mins|minutos?|m|')$/i.test(u) ? Math.round(v * 60) : Math.round(v));

// Extrae la prescripción de una línea. Devuelve null si está vacía.
export function parseLine(raw) {
  let line = raw.replace(/^\s*ejercicio\s*\d{1,2}\s*[:.\-)]\s*/i, '').replace(/^\s*(?:[-•*·▪►▶>✓✔☑️➤→–—]+|\d{1,2}\s*[.)\-:]|[a-h]\d\s*[.)\-:]?|[a-h]\s*[.)])\s*/i, '').trim();
  const grp = raw.match(/^\s*([a-h])(\d)\s*[.)\-:]?\s/i);
  if (!line) return null;
  const out = { name: '', sets: null, lo: null, hi: null, rir: null, weight: null, rest: null, fail: false, timed: false, scheme: null, side: false, notes: [], group: grp ? grp[1].toUpperCase() : null };
  let rest = ` ${line} `;
  const take = (re, fn) => { const m = rest.match(re); if (m) { if (fn(m) !== false) rest = rest.replace(m[0], ' '); else return false; } return !!m; };

  // Notas que no forman parte del nombre
  take(/\btempo\s*:?\s*[\dx]{1,2}(?:\s*[-–/]?\s*[\dx]{1,2}){2,3}/i, (m) => { out.notes.push(m[0].trim()); });
  take(/(\d+(?:[.,]\d+)?)\s*(kg|kgs|kilos?|lbs?|libras)\s*(?:por|x|c\/|cada)\s*lado\b/i, (m) => { out.notes.push(`${m[1]} ${m[2]} por lado (discos)`); });
  take(/(?:\+\s*\d?\s*)?\b(drop\s*-?\s*sets?|dropsets?|parciales|rest\s*-?\s*pause|myo\s*-?\s*reps?|cluster|isometric[oa]s?|pausa de \d+\s*s(?:eg)?|con pausa|excentric[oa]s? lent[oa]s?|negativas?)\b/i, (m) => { out.notes.push(m[0].replace(/^\+\s*\d?\s*/, '').trim()); });
  take(/(?:^|[\s(,;])(?:ultima|última|ult\.?)\s+(?:serie\s+)?(?:al|a)\s+fallo\b|\bal\s+fallo\s+(?:en\s+)?la\s+(?:ultima|última)(?:\s+serie)?/i, (m) => { out.notes.push('Última serie al fallo'); });
  take(/(?:\b|\/)(?:c\/u|c\/\s*(?:lado|pierna|brazo|mano)|\/\s*(?:lado|pierna|brazo|mano)|cada\s+(?:lado|pierna|brazo|mano|uno)|por\s+(?:lado|pierna|brazo|mano)|x\s+(?:lado|pierna|brazo))\b/i, () => { out.side = true; });
  take(/\b(\d{1,3})\s*pasos\b/i, (m) => { out.notes.push(`${m[1]} pasos`); out.lo = out.hi = +m[1]; });

  // Intensidad
  take(/\brir\s*:?\s*(\d)(?:\s*[-–a]\s*(\d))?/i, (m) => { out.rir = m[2] ? Math.round((+m[1] + +m[2]) / 2) : +m[1]; });
  take(/(?:\brpe\s*:?\s*|@\s*)(\d{1,2}(?:[.,]5)?)(?:\s*[-–]\s*(\d{1,2}(?:[.,]5)?))?(?!\s*(?:kg|kgs|kilos?|lbs?|libras|%))/i, (m) => { const v = m[2] ? (num(m[1]) + num(m[2])) / 2 : num(m[1]); if (v < 5 || v > 10) return false; if (out.rir == null) out.rir = Math.max(0, Math.round(10 - v)); });

  // Descanso: "descanso 90s", "desc. 2 min", "rest 1:30", "2' de descanso", "90'' descanso"
  take(/(?:\bdesc(?:anso|ansar|\.)?|\brest|\bpausa)?\s*(?:de|entre series)?\s*:?\s*(\d+(?:[.,]\d+)?)\s*(?:-|–|a)\s*(\d+(?:[.,]\d+)?)\s*(min(?:utos?)?|mins|'|s\b|seg(?:undos)?\b|segs\b|"|'')(?:\s*(?:de\s*)?(?:descanso|desc\b|rest\b))?/i, (m) => { const pre = m[0]; if (!/desc|rest|pausa/i.test(pre) && !/^(min|mins|minutos?|')$/i.test(m[3])) return false; const u = /^m|'$/.test(m[3]) && m[3] !== "''" ? 'min' : 's'; out.rest = Math.round((toSec(num(m[1]), u) + toSec(num(m[2]), u)) / 2); });
  take(/(?:\bdesc(?:anso|ansar|\.)?|\brest|\bpausa)\s*(?:de|entre series)?\s*:?\s*(\d{1,2}):(\d{2})/i, (m) => { out.rest = +m[1] * 60 + +m[2]; });
  take(/(?:\bdesc(?:anso|ansar|\.)?|\brest|\bpausa)\s*(?:de|entre series)?\s*:?\s*(\d+(?:[.,]\d+)?)\s*(min(?:utos?)?|mins|m\b|'|s\b|seg(?:undos)?\b|segs\b|"|'')?/i, (m) => { const v = num(m[1]); const u = (m[2] || '').toLowerCase(); out.rest = u ? toSec(v, u.startsWith('m') || u === "'" ? 'min' : 's') : (v <= 10 ? v * 60 : v); });
  take(/(\d+(?:[.,]\d+)?)\s*(min(?:utos?)?|mins|'|''|"|s|seg(?:undos)?)\s*(?:de\s*)?(?:descanso|desc\b|rest\b)/i, (m) => { if (out.rest == null) out.rest = toSec(num(m[1]), m[2].startsWith('m') || m[2] === "'" ? 'min' : 's'); });

  // Peso
  take(/(\d+(?:[.,]\d+)?)\s*(kg|kgs|kilos?|k\b|lbs?|libras)\b/i, (m) => { out.weight = num(m[1]); out.wUnit = /^l/i.test(m[2]) ? 'lb' : 'kg'; });

  if (out.weight == null) take(/\bcon\s+(\d{1,3}(?:[.,]\d+)?)\s*$/i, (m) => { out.weight = num(m[1]); });
  // Series × repeticiones
  const T = '(s|seg|segs|segundos?|sec|"|\'\'|min|mins|minutos?|\')';
  const X = '(?:x|×|\\*|por)';
  const pyr = (m, setsIdx, listIdx) => {
    const list = m[listIdx].split(/[^\d]+/).filter(Boolean).map(Number).filter((n) => n > 0 && n <= 100);
    if (list.length < 3) return false;
    out.scheme = list; out.sets = m[setsIdx] ? +m[setsIdx] : list.length;
    if (out.sets !== list.length) { while (list.length < out.sets) list.push(list[list.length - 1]); out.scheme = list.slice(0, out.sets); }
    out.lo = Math.min(...out.scheme); out.hi = Math.max(...out.scheme);
  };
  const patterns = [
    // al fallo / máximo
    [new RegExp(`(\\d{1,2})\\s*(?:${X}|series?\\s*(?:de|x|×|al)?|sets?\\s*(?:of|de|x|al)?)\\s*(?:al\\s*)?(?:fallo|m[aá]x(?:imo|imas?)?\\.?|amrap|max\\s*reps)`, 'i'), (m) => { out.sets = +m[1]; out.fail = true; }],
    // tiempo: 3x45 seg, 3 x 1 min, 3 series de 30 segundos
    [new RegExp(`(\\d{1,2})\\s*(?:${X}|series?\\s*(?:de|x|×)?|sets?\\s*(?:of|de|x)?)\\s*(\\d{1,3}(?:[.,]\\d)?)(?:\\s*(?:-|–|a)\\s*(\\d{1,3}))?\\s*${T}(?![a-z])`, 'i'), (m) => { out.sets = +m[1]; out.timed = true; const u = m[4]; out.lo = toSec(num(m[2]), u); out.hi = m[3] ? toSec(num(m[3]), u) : out.lo; }],
    // pirámide: 4x12,10,8,6 · 5x10-8-6-4-2 · 3x12/10/8 · 3 series: 12, 10, 8
    [new RegExp(`(\\d{1,2})\\s*(?:${X}|series?\\s*(?:de|x|×|:)?|sets?\\s*:?)\\s*:?\\s*(\\d{1,3}(?:\\s*[,/\\-–]\\s*\\d{1,3}){2,})`, 'i'), (m) => pyr(m, 1, 2)],
    [new RegExp(`(\\d{1,2})\\s*${X}\\s*(\\d{1,3})(?:\\s*(?:-|–|a|al|\\/|o)\\s*(\\d{1,3}))?(?:\\s*(?:repeticiones|reps?|r\\b))?`, 'i'), (m) => { out.sets = +m[1]; out.lo = +m[2]; out.hi = m[3] ? +m[3] : +m[2]; }],
    [new RegExp(`(\\d{1,2})\\s*(?:series?|sets?|s\\b)\\s*(?:de|x|×|:|,|of)?\\s*(\\d{1,3})(?:\\s*(?:-|–|a|al|\\/|o)\\s*(\\d{1,3}))?\\s*(?:repeticiones|reps?|r\\b)?`, 'i'), (m) => { out.sets = +m[1]; out.lo = +m[2]; out.hi = m[3] ? +m[3] : +m[2]; }],
    [new RegExp(`(\\d{1,3})(?:\\s*(?:-|–|a|al)\\s*(\\d{1,3}))?\\s*(?:repeticiones|reps?)\\s*(?:x|×|por|,|en)?\\s*(\\d{1,2})\\s*(?:series?|sets?)`, 'i'), (m) => { out.lo = +m[1]; out.hi = m[2] ? +m[2] : +m[1]; out.sets = +m[3]; }],
  ];
  for (const [re, fn] of patterns) { if (take(re, fn)) break; }
  if (out.sets == null && !out.lo) take(/(?:^|\s)(\d{1,2})\s*(?:al\s*)?(?:fallo|amrap)\b/i, (m) => { out.sets = +m[1]; out.fail = true; });
  if (out.sets == null) take(/(\d{1,2})\s*(?:series?|sets?|rondas?|vueltas?)\b/i, (m) => { out.sets = +m[1]; });
  if (out.lo == null && !out.fail) take(/(\d{1,3}(?:\s*[,/\-–]\s*\d{1,3}){2,})\s*(?:repeticiones|reps?)?/i, (m) => pyr(m, 99, 1));
  if (out.lo == null && !out.fail) take(/(\d{1,3})(?:\s*(?:-|–|a|al)\s*(\d{1,3}))?\s*(?:repeticiones|reps?)\b/i, (m) => { out.lo = +m[1]; out.hi = m[2] ? +m[2] : +m[1]; });
  if (out.lo == null && !out.fail) take(new RegExp(`(?:^|\\s)(\\d{1,3}(?:[.,]\\d)?)\\s*${T}(?![a-z])`, 'i'), (m) => { out.timed = true; out.lo = out.hi = toSec(num(m[1]), m[2]); });
  if (/\bal\s*fallo\b|\bfallo\b|\bamrap\b|\bm[aá]x(?:imo)?\b/i.test(rest)) { out.fail = true; rest = rest.replace(/\bal\s*fallo\b|\bfallo\b|\bamrap\b|\bm[aá]x(?:imo)?\b\.?/ig, ' '); }
  // Formato de tabla: "Press banca   4   8-10" (series y reps en columnas, sin "x")
  if (out.sets == null && out.lo == null) {
    take(/\s(\d{1,2})\s+(\d{1,3})(?:\s*[-–]\s*(\d{1,3}))?\s*(?:reps?)?\s*$/i, (m) => { if (+m[1] > 10 || +m[1] < 1) return false; out.sets = +m[1]; out.lo = +m[2]; out.hi = m[3] ? +m[3] : +m[2]; });
  }
  // Descanso suelto al final: "90s", "2 min" (ya hay series×reps)
  if (out.rest == null && (out.sets != null || out.lo != null)) take(/\s(\d{1,3}(?:[.,]\d)?)\s*(s|seg|segundos|"|''|min|minutos|')\s*$/i, (m) => { const v = toSec(num(m[1]), m[2]); if (v < 20 || v > 600) return false; out.rest = v; });

  if (out.weight == null) take(/\bcon\s+(\d{1,3}(?:[.,]\d+)?)\s*(?:$|[,;(])/i, (m) => { out.weight = num(m[1]); });
  // "10x4" probablemente es reps × series si el primero es grande y el segundo pequeño
  if (!out.timed && !out.scheme && out.sets && out.lo && out.lo === out.hi && out.sets > 8 && out.lo <= 6) { const t = out.sets; out.sets = out.lo; out.lo = t; out.hi = t; }
  if (out.lo && out.hi && out.lo > out.hi) { const t = out.lo; out.lo = out.hi; out.hi = t; }
  if (out.sets != null && (out.sets < 1 || out.sets > 12)) out.sets = null;

  const paren = rest.match(/[([]([^)\]]*)[)\]]/g);
  if (paren) { paren.map((p) => p.slice(1, -1).trim()).filter(Boolean).forEach((p) => out.notes.push(p)); rest = rest.replace(/[([][^)\]]*[)\]]/g, ' '); }
  out.name = rest
    .replace(/\+\s*\d*\s*$/g, ' ').replace(/[|:;,.\-–—@=_*~#"'“”‘’()[\]{}+/]+/g, ' ')
    .replace(/\b(reps?|repeticiones|series?|sets?|rondas?|vueltas?|seg|segundos|segs|min|minutos)\b/gi, ' ')
    .replace(/\s+(x|de|con|en|y|a)\s*$/i, ' ')
    .replace(/[\p{Extended_Pictographic}️‍]/gu, ' ')
    .replace(/\s+/g, ' ').trim();
  out.note = out.notes.join('; ');
  out.hasRx = out.sets != null || out.lo != null || out.fail;
  return out;
}

// ¿La línea es un título de día?
function headerKind(raw, p, match) {
  const t = raw.trim().replace(/^[\p{Extended_Pictographic}️‍\s]+/u, '');
  if (!t) return 0;
  if (/^#+\s*/.test(t) || /^[=*_]{2,}/.test(t)) return 2;
  if (p && p.hasRx) return 0;
  const n = norm(t);
  const words = n.split(' ').filter(Boolean);
  if (!words.length) return 0;
  const strong = match && match.ex && match.score >= 0.8;
  if (DAY_START.test(n) && words.length <= 9) return 2;
  if (strong) return 0;
  if (words.every((w) => SPLIT_WORDS.has(w) || /^\d+$/.test(w))) return 2;
  if (EX_WORDS.test(n)) return 0;
  if (/:\s*$/.test(t) && words.length <= 7) return 2;
  if (/^[A-ZÁÉÍÓÚÑ0-9\s\-–:/&+()]+$/.test(t) && t.length <= 40 && /[A-Z]/.test(t)) return 1;
  return 0;
}

// Defaults según objetivo, usados cuando la rutina no indica rangos.
export function defaultsFor(goal, mech) {
  if (goal === 'fuerza') return mech === 'comp' ? { lo: 3, hi: 6, rir: 2 } : { lo: 8, hi: 12, rir: 1 };
  if (goal === 'hipertrofia') return mech === 'comp' ? { lo: 6, hi: 10, rir: 2 } : { lo: 10, hi: 15, rir: 1 };
  return mech === 'comp' ? { lo: 5, hi: 8, rir: 2 } : { lo: 8, hi: 12, rir: 1 };
}

// Separa una línea en varios ejercicios: "press banca 4x10, aperturas 3x12", "curl barra 3x12 + press francés 3x12",
// "elevaciones laterales y pájaros 3x15". Solo separa si cada trozo parece un ejercicio.
function splitExercises(text, pool) {
  const t = text.trim().replace(/^\s*(?:[-•*·▪►▶>✓✔➤→–—]+|\d{1,2}\s*[.)\-:])\s*/, '');
  const ssMatch = t.match(/^(super\s*-?\s*series?|super\s*-?\s*sets?|bi\s*-?\s*series?|tri\s*-?\s*series?|giant\s*sets?|circuito|ss)\b\s*(\d+)?\s*[:.\-–]?\s*/i);
  const body = ssMatch ? t.slice(ssMatch[0].length) : t;
  const tryParts = (parts) => {
    if (parts.length < 2) return null;
    const ps = parts.map((s) => s.trim()).filter(Boolean);
    if (ps.length < 2) return null;
    const parsed = ps.map((s) => parseLine(s));
    const ok = parsed.every((pp) => pp && pp.name && pp.name.length >= 3 && matchExercise(pp.name, pool).score >= 0.62);
    return ok ? ps : null;
  };
  let parts = null;
  if (/\s\+\s|\s\+|\+\s/.test(body)) parts = tryParts(body.split(/\s*\+\s*/));
  if (!parts && /,|;/.test(body)) parts = tryParts(body.split(/\s*[;]\s*|\s*,\s*(?=[a-záéíóúñ])/i));
  if (!parts && /\s(y|e)\s|\s\/\s|\s&\s/i.test(body)) parts = tryParts(body.split(/\s+(?:y|e|&|\/)\s+/i));
  if (!parts) return { parts: [t], superset: false };
  return { parts, superset: !!ssMatch || /\+/.test(body) };
}

const LABEL = '\u0001';
export function parseRoutine(text, pool, extPool = [], goal = 'ambos', unit = 'kg') {
  PROFILE_UNIT = unit;
  const src = tableToText(text.replace(/\r/g, '').split('\n'));
  // 1) Separa "Lunes: press banca 4x10, aperturas 3x12" en título + ejercicios
  const lines = []; const globals = [];
  for (const raw of src) {
    const t = raw.trim();
    if (!t) continue;
    // Línea que aplica a toda la rutina: "Todas las series 2×6-8 (primera serie a 1 del fallo)…"
    if (/^(todas?\s+(las\s+)?series|todos\s+(los\s+)?ejercicios|en\s+todos|para\s+todos|todas?\s+las\s+series|cada\s+ejercicio|todo\s+a)\b/i.test(norm(t))) {
      const g = parseLine(t);
      if (g && (g.hasRx || /fallo|rir|rpe|drop/i.test(t))) { globals.push({ p: g, raw: t }); continue; }
    }
    const m = t.match(/^([^:;]{2,45})[:;]\s*(.+)$/);
    if (m) {
      const head = m[1];
      const nh = norm(head);
      const tailTxt = m[2].trim();
      const tail = parseLine(tailTxt);
      const isDay = DAY_START.test(nh);
      const isLabel = !isDay && nh.split(' ').filter(Boolean).every((w) => SPLIT_WORDS.has(w) || /^\d+$/.test(w));
      if (/^(super|bi|tri)\s*-?\s*serie|^circuito|^ss\b/i.test(nh)) { lines.push(t); continue; }
      // "Glúteo: no tengo" / "Cardio: nada" → se ignora
      if ((isLabel || isDay) && /^(no\s+tengo|ninguno|ninguna|nada|n\/?a|sin\s+ejercicios?|-+|—|libre|descanso)\.?$/i.test(norm(tailTxt))) continue;
      if (isDay && tail && (tail.hasRx || matchExercise(tail.name, pool).score >= 0.75)) { lines.push(head); lines.push(tailTxt); continue; }
      // "Hombro: press militar y elevaciones laterales" → etiqueta del grupo muscular + ejercicios del mismo día
      if (isLabel && tail && tail.name) { lines.push(LABEL + head.trim()); lines.push(tailTxt); continue; }
    }
    lines.push(t);
  }

  const days = [];
  let cur = null; let last = null; let gseq = 0; let pendingHeader = null; let hint = null;
  const ensureDay = () => { if (!cur) { cur = { name: pendingHeader || `Día ${days.length + 1}`, items: [] }; days.push(cur); pendingHeader = null; } return cur; };
  // Dos títulos seguidos ("Lunes" y debajo "Pecho") se juntan en uno: "Lunes · Pecho"
  const newDay = (name) => {
    hint = null;
    if (cur && !cur.items.length && cur.name && name) {
      if (/^(rutina|programa|plan|mi rutina|semana|bloque|fase)\b/.test(norm(cur.name)) || /\b(descanso|off|rest)\b/.test(norm(cur.name))) { cur.name = name; last = null; return; }
      cur.name = `${cur.name} · ${name}`; last = null; return;
    }
    cur = { name: name || `Día ${days.length + 1}`, items: [] }; days.push(cur); last = null;
  };

  for (const line of lines) {
    if (line.startsWith(LABEL)) { const d = ensureDay(); (d.labels = d.labels || []).push(line.slice(1)); hint = labelMuscles(line.slice(1)); last = null; continue; }
    const n = norm(line);
    if (!n) continue;
    const p0 = parseLine(line);
    // Línea con solo la prescripción ("4x10") debajo del nombre del ejercicio
    if (p0 && p0.hasRx && (!p0.name || p0.name.length < 3 || /^(x|series?|reps?)$/i.test(p0.name)) && last) {
      if (last.fromDefaults || last.noRx) applyRx(last, p0, goal); else if (p0.note) last.note = [last.note, p0.note].filter(Boolean).join('; ');
      last.noRx = false;
      continue;
    }
    // Notas / cardio / calentamiento
    if (NON_EX.test(n) && !(p0 && p0.name && matchExercise(p0.name, pool).score >= 0.85)) continue;

    const m0 = p0 && p0.name ? matchExercise(p0.name, pool) : null;
    const hk = headerKind(line, p0, m0);
    if (hk) {
      const name = line.replace(/^#+\s*/, '').replace(/[:=*_]+\s*$/, '').replace(/^[=*_]+/, '').trim();
      newDay(name);
      continue;
    }
    if (!p0 || !p0.name || p0.name.length < 2) continue;

    const { parts, superset } = splitExercises(line, pool);
    const group = superset ? String.fromCharCode(65 + (gseq++ % 26)) : null;
    const parsedParts = parts.map((s) => parseLine(s));
    // "elevaciones laterales y pájaros 3x15": la prescripción del último aplica a todos
    const shared = parsedParts.slice().reverse().find((pp) => pp && pp.hasRx);
    for (let k = 0; k < parsedParts.length; k++) {
      let p = parsedParts[k];
      if (!p || !p.name || p.name.length < 2) continue;
      if (!p.hasRx && shared && parts.length > 1) p = { ...shared, name: p.name, note: p.note || shared.note, side: p.side || shared.side, group: p.group };
      const m = hint && hint.size ? matchExercise(p.name, pool, extPool, hint) : parts.length > 1 ? matchExercise(p.name, pool, extPool) : (m0 && m0.score >= 0.7 ? m0 : matchExercise(p.name, pool, extPool));
      // Sin prescripción y sin parecido con un ejercicio: título corto o nota
      if (!p.hasRx && (!m.ex || m.score < 0.6) && !EX_WORDS.test(norm(p.name))) {
        if (norm(line).split(' ').length <= 5 && parts.length === 1) newDay(line.replace(/[:]+\s*$/, '').trim());
        continue;
      }
      const it = { raw: line, name: p.name, exId: m.ex ? m.ex.id : null, score: +m.score.toFixed(2), group: group || p.group || null };
      applyRx(it, p, goal, m.ex);
      it.noRx = !p.hasRx;
      ensureDay().items.push(it);
      last = it;
    }
  }
  // Grupos A1/A2: solo cuentan como superserie si hay 2 o más con la misma letra en el día
  for (const d of days) {
    const cnt = {}; d.items.forEach((i) => { if (i.group) cnt[i.group] = (cnt[i.group] || 0) + 1; });
    d.items.forEach((i) => { if (i.group && cnt[i.group] < 2) i.group = null; delete i.noRx; });
  }
  // Prescripción general ("Todas las series 2×6-8 …") para los ejercicios que no traen la suya
  if (globals.length) {
    const g = globals[globals.length - 1];
    const set = setRules(g.raw);
    for (const d of days) for (const it of d.items) {
      if (it.fromDefaults) applyRx(it, { ...g.p, fail: false, note: '' }, goal, null);
      if (set.first != null || set.last != null) { it.setRir = set; it.rir = set.first ?? it.rir; }
      if (set.drop) it.dropLast = true;
      const extra = (set.first != null || set.last != null) ? '' : set.text || g.p.note.replace(/\b(primera|ultima|última)[^;]*/gi, '').replace(/^[;\s]+|[;\s]+$/g, '');
      if (extra) it.note = [...new Set([it.note, extra].filter(Boolean))].join('; ');
    }
  }
  // Nombre del día con sus grupos musculares: "Día 1 · Hombro, Pecho, Tríceps"
  for (const d of days) {
    if (d.labels && d.labels.length) {
      const base = d.name.split(' · ')[0].replace(/^d[ií]a\s*(\d)/i, 'Día $1');
      const PRETTY = { triceps: 'Tríceps', biceps: 'Bíceps', cuadriceps: 'Cuádriceps', gluteo: 'Glúteo', gluteos: 'Glúteos', isquios: 'Isquios', abdomen: 'Abdomen' };
      d.name = `${base} · ${d.labels.map((l) => PRETTY[norm(l)] || (l.charAt(0).toUpperCase() + l.slice(1).toLowerCase())).join(', ')}`;
    } else d.name = d.name.replace(/^d[ií]a\s*(\d)/i, 'Día $1');
    delete d.labels;
  }
  return days.filter((d) => d.items.length);
}

// Reglas por serie escritas en texto: "primera serie una antes del fallo", "última serie al fallo", "dropset"
function setRules(raw) {
  const t = norm(raw);
  const words = { una: 1, uno: 1, dos: 2, tres: 3, cero: 0 };
  const out = { first: null, last: null, drop: /drop\s*set|dropset|serie descendente/.test(t), text: '' };
  let m = t.match(/primera(?: serie)?[^.;()]*?\b(una|uno|dos|tres|\d)\s*(?:rep\w*\s*)?(?:antes del|del|de|al)\s*fallo/) || t.match(/primera(?: serie)?[^.;()]*?\brir\s*(\d)/);
  if (m) out.first = words[m[1]] ?? +m[1];
  else if (/primera(?: serie)?[^.;()]*?\b(?:al|hasta el) fallo/.test(t)) out.first = 0;
  if (/(?:ultima|ultim)(?: serie)?[^.;()]*?\b(?:al|hasta el|a) fallo|fallo en la ultima/.test(t)) out.last = 0;
  m = t.match(/(?:ultima)(?: serie)?[^.;()]*?\brir\s*(\d)/); if (m) out.last = +m[1];
  const parts = [];
  if (out.first != null) parts.push(out.first === 0 ? '1.ª serie al fallo' : `1.ª serie a ${out.first} rep${out.first > 1 ? 's' : ''} del fallo`);
  if (out.last != null) parts.push(`última serie ${out.last === 0 ? 'al fallo' : `a ${out.last} del fallo`}${out.drop ? ' + drop set' : ''}`);
  else if (out.drop) parts.push('drop set en la última serie');
  out.text = parts.join(' · ').replace(/^./, (c) => c.toUpperCase());
  return out;
}

let PROFILE_UNIT = 'kg';
function applyRx(it, p, goal, exArg) {
  const ex = exArg || null;
  const mech = ex ? ex.mech : (it.mech || 'comp');
  const d = defaultsFor(goal, mech);
  it.sets = p.sets || it.sets || 3;
  it.lo = p.lo || (p.fail ? null : null) || d.lo;
  it.hi = p.hi || p.lo || d.hi;
  if (!p.lo) { it.lo = d.lo; it.hi = d.hi; }
  it.rir = p.fail ? 0 : (p.rir ?? it.rir ?? d.rir);
  let w = p.weight;
  if (w != null && p.wUnit && p.wUnit !== PROFILE_UNIT) w = p.wUnit === 'lb' ? Math.round(w * 0.4536 * 2) / 2 : Math.round(w / 0.4536);
  it.weight = w ?? it.weight ?? null;
  it.rest = p.rest ?? it.rest ?? null;
  it.timed = !!p.timed;
  it.scheme = p.scheme || null;
  it.side = !!(p.side || it.side);
  it.fail = !!p.fail;
  const notes = [it.note, p.note, p.fail && !p.lo ? 'Al fallo' : '', p.side ? 'Por lado' : ''].filter(Boolean);
  it.note = [...new Set(notes.join('; ').split('; ').filter(Boolean))].join('; ');
  it.fromDefaults = !p.lo;
  if (ex) it.mech = ex.mech;
}

// Tablas copiadas de Excel, Notion o Docs: "Press banca | 4 | 8-10 | 90s" o columnas separadas por tabuladores.
// Usa la fila de encabezados (Series, Reps, Descanso, Peso, RIR) si existe para saber qué es cada columna.
function tableToText(rows) {
  const isRow = (r) => /\t|\|/.test(r) || /\S\s{3,}\d/.test(r);
  const cols = (r) => r.replace(/^\s*\|/, '').replace(/\|\s*$/, '').split(/\s*\|\s*|\t+|\s{3,}/).map((c) => c.trim());
  let map = null;
  const out = [];
  for (const r of rows) {
    if (!isRow(r)) { out.push(r); if (r.trim()) map = map; continue; }
    if (/^[\s|:\-–+]+$/.test(r)) continue; // separador de tabla markdown
    const c = cols(r);
    const nc = c.map((x) => norm(x));
    if (nc.some((x) => /^(series?|sets?)$/.test(x)) || nc.some((x) => /^(reps?|repeticiones)$/.test(x))) {
      map = nc.map((x) => (/^(series?|sets?)$/.test(x) ? 'sets' : /^(reps?|repeticiones|rango)$/.test(x) ? 'reps' : /^(descanso|desc|rest|pausa)/.test(x) ? 'rest'
        : /^(peso|carga|kg|kilos?)$/.test(x) ? 'kg' : /^(rir|rpe)$/.test(x) ? x : /^(notas?|observaciones|comentarios?|tecnica)$/.test(x) ? 'note' : 'name'));
      continue;
    }
    if (c.length < 2) { out.push(c.join(' ')); continue; }
    const m = map || ['name', 'sets', 'reps', 'rest', 'note'];
    const v = {}; c.forEach((x, i) => { const k = m[i] || 'note'; v[k] = v[k] ? `${v[k]} ${x}` : x; });
    if (!v.name || !/[a-záéíóúñ]/i.test(v.name)) { out.push(c.join(' ')); continue; }
    if (!v.sets && !v.reps) { out.push(c.join(' ')); continue; }
    let line = v.name;
    if (v.sets && v.reps) line += ` ${v.sets.replace(/\s*(series?|sets?)$/i, '')}x${v.reps.replace(/\s*(reps?|repeticiones)$/i, '')}`;
    else if (v.sets) line += ` ${v.sets} series`; else line += ` ${v.reps} reps`;
    if (v.kg) line += /kg|lb/i.test(v.kg) ? ` ${v.kg}` : ` ${v.kg} kg`;
    if (v.rir) line += ` RIR ${v.rir}`;
    if (v.rpe) line += ` RPE ${v.rpe}`;
    if (v.rest) line += ` descanso ${v.rest}`;
    if (v.note) line += ` (${v.note})`;
    out.push(line);
  }
  return out;
}
