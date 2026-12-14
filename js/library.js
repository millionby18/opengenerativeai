// Biblioteca unificada: principal (español) + tus ejercicios + ampliada (Free Exercise DB).
import { EXERCISES, EX_BY_ID, MUSCLES, EQUIP, DEFAULT_INC } from '../data/exercises.js';
import { get } from './store.js';

const inClaude = () => !!(window.claude && typeof window.claude.use === 'function');

let extended = [];
let extById = {};
export async function loadExtended() {
  try {
    const r = await fetch('data/extended.json');
    extended = await r.json();
    extById = Object.fromEntries(extended.map((e) => [e.id, e]));
  } catch (e) { console.warn('Biblioteca ampliada no disponible', e); }
}

export const RAW_IMG = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/';

export function getEx(id) {
  if (!id) return null;
  return EX_BY_ID[id] || get().custom.find((c) => c.id === id) || extById[id] || null;
}
export function exName(id, fallback = 'Ejercicio') { const e = getEx(id); return e ? e.n : fallback; }

export function imgFor(ex, n = 0) {
  if (!ex || !ex.img) return '';
  if (ex.id.startsWith('x_')) return inClaude() ? '' : `${RAW_IMG}${ex.img}/${n}.jpg`;
  return `img/ex/${ex.img}_${n}.webp`;
}

export function incFor(exId) {
  const p = get().exPrefs[exId];
  if (p && p.inc != null) return p.inc;
  const e = getEx(exId);
  return DEFAULT_INC[e ? e.eq : 'otro'] ?? 2.5;
}

export const allMain = () => [...EXERCISES, ...get().custom];
export const allExtended = () => extended;

export function norm(s) {
  return (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
}

export function search({ q = '', muscle = '', eq = '', scope = 'main' } = {}) {
  const nq = norm(q);
  const pool = scope === 'all' ? [...allMain(), ...extended] : scope === 'ext' ? extended : allMain();
  const tierRank = { A: 0, B: 1, C: 2 };
  return pool
    .filter((e) => (!muscle || e.m === muscle || (e.s || []).includes(muscle)) && (!eq || e.eq === eq))
    .filter((e) => !nq || norm(e.n).includes(nq) || (e.a || []).some((a) => norm(a).includes(nq)))
    .sort((a, b) => (muscle ? (a.m === muscle ? 0 : 1) - (b.m === muscle ? 0 : 1) : 0)
      || (tierRank[a.tier] ?? 3) - (tierRank[b.tier] ?? 3) || a.n.localeCompare(b.n, 'es'));
}

export { MUSCLES, EQUIP };
