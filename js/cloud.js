// Sincronización con tu cuenta de Claude (cuando la app se abre dentro de Claude).
// Los datos van a tu espacio privado: data/users/<tu id>/. Nadie más puede leerlos.
import * as store from './store.js';

let db = null; let base = ''; let ready = false; let timer = null;
const synced = new Map(); // id de sesión -> JSON guardado
let lastCore = '';

const coreOf = (s) => { const { sessions, ...rest } = s; return rest; };

export const inClaude = () => !!(window.claude && typeof window.claude.use === 'function');

export async function initCloud(onLoaded) {
  if (!inClaude()) return;
  try {
    const [d, u] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
    if (!d || !u) return;
    const id = await u.id();
    if (!id) return;
    db = d; base = `data/users/${id}`;
    const timeout = new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 10000));
    const [coreSnap, sessSnap] = await Promise.race([Promise.all([db.doc(`${base}/core`).get(), db.collection(`${base}/lists/sessions`).get()]), timeout]);
    if (coreSnap.metadata && coreSnap.metadata.fromCache) { console.warn('Datos de la nube desde caché; no se sobrescribe nada'); }
    const local = store.get();
    const cloudCore = coreSnap.exists ? coreSnap.data().state : null;
    const cloudSessions = sessSnap.docs.map((x) => x.data().s).filter(Boolean);
    sessSnap.docs.forEach((x) => { const v = x.data().s; if (v) synced.set(v.id, JSON.stringify(v)); });
    const deleted = new Set([...(cloudCore?.deletedSessions || []), ...(local.deletedSessions || [])]);
    const byId = new Map();
    [...cloudSessions, ...local.sessions].forEach((s) => { if (!deleted.has(s.id) && !byId.has(s.id)) byId.set(s.id, s); });
    const useCloud = cloudCore && (cloudCore.savedAt || 0) >= (local.savedAt || 0);
    const merged = { ...(useCloud ? cloudCore : coreOf(local)), sessions: [...byId.values()], deletedSessions: [...deleted].slice(-500) };
    if (useCloud) lastCore = JSON.stringify(cloudCore);
    store.replace(merged);
    ready = true;
    schedule();
    onLoaded && onLoaded();
  } catch (e) { console.warn('Sin sincronización', e); }
}

export function schedule() {
  if (!ready) return;
  clearTimeout(timer);
  timer = setTimeout(flush, 800);
}

async function flush() {
  const s = store.get();
  try {
    const core = JSON.stringify(coreOf(s));
    if (core !== lastCore) { await db.doc(`${base}/core`).set({ state: JSON.parse(core) }); lastCore = core; }
    const ids = new Set();
    for (const x of s.sessions) {
      ids.add(x.id);
      const j = JSON.stringify(x);
      if (synced.get(x.id) !== j) { await db.doc(`${base}/lists/sessions/${x.id}`).set({ s: x }); synced.set(x.id, j); }
    }
    for (const id of [...synced.keys()]) if (!ids.has(id)) { await db.doc(`${base}/lists/sessions/${id}`).delete(); synced.delete(id); }
  } catch (e) { console.warn('Error al sincronizar', e); }
}
