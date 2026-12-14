// Estado de la app y persistencia local (todo vive en tu teléfono).
const KEY = 'gymlog.v1';
const BACKUP_KEY = 'gymlog.v1.prev';

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
export const todayISO = (d = new Date()) => {
  const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return z.toISOString().slice(0, 10);
};

function fresh() {
  return {
    v: 1,
    profile: {
      onboarded: false,
      goal: 'ambos',          // hipertrofia | fuerza | ambos
      level: 'intermedio',    // principiante | intermedio | avanzado
      unit: 'kg',
      daysPerWeek: 4,
      restComp: 150,          // s (compuestos)
      restIso: 90,            // s (aislamientos)
      barWeight: 20,
      plates: [25, 20, 15, 10, 5, 2.5, 1.25],
      timerSound: true,
    },
    routines: [],
    activeRoutine: null,
    sessions: [],
    attendance: {},           // fecha -> true (días marcados a mano sin registrar sesión)
    custom: [],               // ejercicios creados por ti
    exPrefs: {},              // exId -> { inc }
    bodyweight: [],           // { date, w }
    draft: null,              // entrenamiento en curso
    dismissed: {},            // avisos descartados
    lastBackup: null,
    deletedSessions: [],
    savedAt: 0,
  };
}

let state = load();
const listeners = new Set();

function load() {
  try {
    if (typeof localStorage === 'undefined') return fresh();
    const raw = localStorage.getItem(KEY);
    if (!raw) return fresh();
    return normalize(JSON.parse(raw));
  } catch (e) {
    console.error('Error leyendo datos', e);
    try { const prev = localStorage.getItem(BACKUP_KEY); if (prev) return normalize(JSON.parse(prev)); } catch (_) { /* nada */ }
    return fresh();
  }
}

// Completa lo que falte y corrige tipos, para que unos datos dañados nunca impidan abrir la app.
function normalize(d) {
  const base = fresh();
  if (!d || typeof d !== 'object') return base;
  const s = { ...base, ...d, profile: { ...base.profile, ...(d.profile && typeof d.profile === 'object' ? d.profile : {}) } };
  for (const k of ['routines', 'sessions', 'custom', 'bodyweight', 'deletedSessions']) if (!Array.isArray(s[k])) s[k] = [];
  for (const k of ['attendance', 'exPrefs', 'dismissed']) if (!s[k] || typeof s[k] !== 'object' || Array.isArray(s[k])) s[k] = {};
  if (!Array.isArray(s.profile.plates)) s.profile.plates = base.profile.plates;
  s.routines = s.routines.filter((r) => r && typeof r === 'object').map((r) => ({ ...r, days: Array.isArray(r.days) ? r.days.filter(Boolean).map((dy) => ({ ...dy, items: Array.isArray(dy.items) ? dy.items.filter(Boolean) : [] })) : [] }));
  s.sessions = s.sessions.filter((x) => x && typeof x === 'object' && typeof x.date === 'string').map((x) => ({ ...x, entries: Array.isArray(x.entries) ? x.entries.filter(Boolean).map((en) => ({ ...en, sets: Array.isArray(en.sets) ? en.sets.filter(Boolean) : [] })) : [] }));
  if (s.draft && (typeof s.draft !== 'object' || !Array.isArray(s.draft.entries))) s.draft = null;
  else if (s.draft) { s.draft.entries = s.draft.entries.filter((en) => en && Array.isArray(en.sets)); if (typeof s.draft.start !== 'number') s.draft.start = Date.now(); }
  return s;
}

let saveTimer = null;
let persistHook = null;
export const setPersistHook = (fn) => { persistHook = fn; };
export function save(now = false) {
  state.savedAt = Date.now();
  const write = () => {
    try {
      const json = JSON.stringify(state);
      const old = localStorage.getItem(KEY);
      if (old) localStorage.setItem(BACKUP_KEY, old);
      localStorage.setItem(KEY, json);
    } catch (_) { /* almacenamiento local no disponible */ }
    persistHook && persistHook();
  };
  clearTimeout(saveTimer);
  if (now) write(); else saveTimer = setTimeout(write, 150);
}

export const get = () => state;
export function update(fn, { silent = false } = {}) {
  fn(state);
  save();
  if (!silent) listeners.forEach((l) => l(state));
}
export const subscribe = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };

export function exportJSON() {
  return JSON.stringify({ app: 'GymLog', exportedAt: new Date().toISOString(), data: state }, null, 1);
}
export function importJSON(text) {
  const obj = JSON.parse(text);
  const data = obj && obj.data ? obj.data : obj;
  if (!data || !Array.isArray(data.sessions) || !Array.isArray(data.routines)) throw new Error('El archivo no es un respaldo válido de GymLog.');
  state = normalize(data);
  save(true);
  listeners.forEach((l) => l(state));
}
// Reemplaza el estado (al cargar desde la nube) sin marcarlo como cambio nuevo
export function replace(data) {
  state = normalize(data);
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (_) { /* nada */ }
  listeners.forEach((l) => l(state));
}
// Vuelve a la copia anterior guardada en el teléfono (por si los datos actuales están dañados)
export function restorePrev() {
  try { const prev = localStorage.getItem(BACKUP_KEY); if (prev) { state = normalize(JSON.parse(prev)); save(true); } } catch (_) { /* nada */ }
}
export function resetAll() { state = fresh(); save(true); listeners.forEach((l) => l(state)); }

// Utilidades de consulta
export const activeRoutine = () => state.routines.find((r) => r.id === state.activeRoutine) || state.routines[0] || null;
export const sessionsFor = (exId) => state.sessions.filter((s) => s.entries.some((e) => e.exId === exId)).sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start);
