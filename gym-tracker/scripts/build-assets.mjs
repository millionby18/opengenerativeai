// Genera los recursos de la biblioteca a partir de Free Exercise DB (dominio público):
//  - imágenes WebP comprimidas de los ejercicios de la biblioteca principal (offline)
//  - www/data/extended.json: biblioteca ampliada (imágenes cargadas en línea)
// Uso: node scripts/build-assets.mjs
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { EXERCISES } from '../www/data/exercises.js';

const RAW = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const imgDir = path.join(root, 'www/img/ex');
fs.mkdirSync(imgDir, { recursive: true });

const db = await (await fetch(`${RAW}/dist/exercises.json`)).json();

const MUSCLE = { abdominals: 'abdomen', abductors: 'abductores', adductors: 'aductores', biceps: 'biceps', calves: 'gemelos', chest: 'pecho', forearms: 'antebrazo', glutes: 'gluteos', hamstrings: 'isquios', lats: 'dorsales', 'lower back': 'lumbar', 'middle back': 'espalda_alta', neck: 'cuello', quadriceps: 'cuadriceps', shoulders: 'hombro_ant', traps: 'trapecio', triceps: 'triceps' };
const EQ = { 'body only': 'corporal', barbell: 'barra', dumbbell: 'mancuerna', cable: 'polea', machine: 'maquina', kettlebells: 'kettlebell', bands: 'banda', 'e-z curl bar': 'ez', 'medicine ball': 'otro', 'exercise ball': 'otro', 'foam roll': 'otro', other: 'otro' };
const CAT = { strength: 'Fuerza', stretching: 'Estiramiento', plyometrics: 'Pliometría', powerlifting: 'Powerlifting', 'olympic weightlifting': 'Halterofilia', cardio: 'Cardio', strongman: 'Strongman' };

// 1) Imágenes de la biblioteca principal
const want = [...new Set(EXERCISES.map((e) => e.img).filter(Boolean))];
let done = 0;
for (const id of want) {
  for (const n of [0, 1]) {
    const out = path.join(imgDir, `${id}_${n}.webp`);
    if (fs.existsSync(out)) continue;
    const r = await fetch(`${RAW}/exercises/${id}/${n}.jpg`);
    if (!r.ok) { console.warn('sin imagen', id, n); continue; }
    const buf = Buffer.from(await r.arrayBuffer());
    await sharp(buf).resize({ width: 480, withoutEnlargement: true }).webp({ quality: 62 }).toFile(out);
  }
  if (++done % 20 === 0) console.log(`imágenes ${done}/${want.length}`);
}

// 2) Biblioteca ampliada (lo que no está ya en la principal)
const used = new Set(want);
const ext = db.filter((d) => !used.has(d.id)).map((d) => ({
  id: 'x_' + d.id,
  n: d.name,
  m: MUSCLE[d.primaryMuscles[0]] || 'abdomen',
  s: d.secondaryMuscles.map((m) => MUSCLE[m]).filter(Boolean),
  eq: EQ[d.equipment] || 'otro',
  mech: d.mechanic === 'isolation' ? 'ais' : 'comp',
  cat: CAT[d.category] || d.category,
  lvl: d.level,
  img: d.images[0] ? d.id : '',
  ins: d.instructions,
}));
fs.writeFileSync(path.join(root, 'www/data/extended.json'), JSON.stringify(ext));
console.log('principal:', EXERCISES.length, 'ampliada:', ext.length);
