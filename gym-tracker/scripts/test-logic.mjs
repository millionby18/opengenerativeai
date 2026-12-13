import { parseRoutine, parseLine } from '../www/js/parser.js';
import { EXERCISES } from '../www/data/exercises.js';
import fs from 'node:fs';
const ext = JSON.parse(fs.readFileSync(new URL('../www/data/extended.json', import.meta.url)));
const samples = [`DÍA 1 - PECHO Y TRÍCEPS
1. Press banca 4x8-10
2. Press inclinado con mancuernas 3 x 10
- Aperturas en polea 3x12-15 RIR 1
Fondos 3 x al fallo
Extensión de tríceps con cuerda 3 series de 12 repeticiones
Press francés barra z 3x10 (codos cerrados)

Día 2: Espalda y bíceps
Dominadas 4x6-8 @8
Remo con barra 4 series de 8 a 12 repeticiones
Jalón al pecho agarre neutro 3x10-12 descanso 2 min
Curl inclinado 3x10
Curl martillo 3x12 12kg

Pierna
Sentadilla 5x5 100kg
Prensa 4x12
Peso muerto rumano 3x8
Curl femoral 3x12
Extensiones de cuadriceps 3x15
Pantorrillas 4x15`, `Lunes
press militar 4x6
elevaciones laterales 4x15
pajaros 3x15
Martes
hip thrust 4x10
bulgaras 3x10
abductores 3x20
crunch en polea 3x12`];
let ok = true;
for (const s of samples) {
  const days = parseRoutine(s, EXERCISES, ext, 'hipertrofia');
  for (const d of days) {
    console.log('##', d.name);
    for (const i of d.items) console.log(`  ${i.name.padEnd(42)} → ${(i.exId || '¿?').padEnd(30)} ${i.sets}x${i.lo}-${i.hi} rir${i.rir} ${i.weight ?? ''} ${i.rest ?? ''} s=${i.score}`);
  }
}

import { suggest, stagnation, plates, warmups, analyzeRoutine, routineVolume, e1rm } from '../www/js/logic.js';
import { EX_BY_ID } from '../www/data/exercises.js';
const assert = (c, m) => { if (!c) { console.error('FALLO:', m); process.exitCode = 1; } else console.log('ok -', m); };
const mk = (date, exId, sets) => ({ id: date, date, start: 0, entries: [{ exId, sets: sets.map(([w, r, rir]) => ({ w, r, rir, done: true })) }] });
const item = { exId: 'press_banca', sets: 3, lo: 8, hi: 10, rir: 2 };
let st = { sessions: [mk('2026-11-01', 'press_banca', [[80, 10, 2], [80, 10, 2], [80, 10, 1]])] };
let s = suggest(st, item, EX_BY_ID.press_banca, 2.5);
assert(s.kind === 'up' && s.weight === 82.5, 'sube peso al completar el tope: ' + s.text);
st = { sessions: [mk('2026-11-01', 'press_banca', [[80, 10, 2], [80, 9, 2], [80, 8, 1]])] };
s = suggest(st, item, EX_BY_ID.press_banca, 2.5);
assert(s.kind === 'keep' && s.weight === 80, 'mantiene peso si no completó: ' + s.text);
st = { sessions: [mk('2026-11-01', 'press_banca', [[85, 6, 0], [85, 5, 0]]), mk('2026-11-04', 'press_banca', [[85, 6, 0], [85, 5, 0]])] };
s = suggest(st, item, EX_BY_ID.press_banca, 2.5);
assert(s.kind === 'down' && s.weight < 85, 'baja si dos sesiones bajo el mínimo: ' + s.text);
st = { sessions: [] };
assert(suggest(st, item, EX_BY_ID.press_banca, 2.5).kind === 'first', 'primera vez');
st = { sessions: ['2026-10-01', '2026-10-06', '2026-10-11', '2026-10-16', '2026-10-21'].map((d, i) => mk(d, 'sentadilla', [[100, i === 0 ? 5 : 5, 1]])) };
assert(!!stagnation(st, 'sentadilla'), 'detecta estancamiento');
const p = plates(100, 20, [25, 20, 15, 10, 5, 2.5, 1.25]);
assert(p.per.join() === '25,15' && p.rest === 0, 'discos 100 kg = 25+15 por lado');
assert(warmups(100, 2.5).length === 3, 'calentamiento 3 series');
assert(Math.round(e1rm(100, 5, 1)) === 120, 'e1RM 100x5 @1RIR = 120');
const days = parseRoutine(samples[0], EXERCISES, ext, 'hipertrofia');
const routine = { days: days.map((d) => ({ name: d.name, items: d.items })) };
const recs = analyzeRoutine(routine, (id) => EX_BY_ID[id], { daysPerWeek: 3 });
console.log(recs.map((r) => `[${r.level}] ${r.title}`).join('\n'));
console.log(routineVolume(routine, (id) => EX_BY_ID[id], 3).vol);
