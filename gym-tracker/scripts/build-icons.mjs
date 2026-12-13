// Genera el ícono de la app y la pantalla de inicio (negro y azul) para Android.
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const res = path.join(root, 'android/app/src/main/res');
const BG = '#05070b'; const BLUE = '#2f7dff';
const dumbbell = (stroke) => `<g fill="none" stroke="${stroke}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/></g>`;
// Marca: cuadrado azul redondeado con mancuerna blanca
const mark = (size, inner) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 108 108">
  <rect x="${54 - inner / 2}" y="${54 - inner / 2}" width="${inner}" height="${inner}" rx="${inner * 0.24}" fill="${BLUE}"/>
  <g transform="translate(${54 - inner * 0.32},${54 - inner * 0.32}) scale(${(inner * 0.64) / 24})">${dumbbell('#fff')}</g></svg>`;
const full = (size) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 108 108"><rect width="108" height="108" fill="${BG}"/>${mark(108, 62).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>`;
const round = (size) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 108 108"><circle cx="54" cy="54" r="54" fill="${BG}"/>${mark(108, 58).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>`;
const dens = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };
for (const [d, k] of Object.entries(dens)) {
  const dir = path.join(res, `mipmap-${d}`); fs.mkdirSync(dir, { recursive: true });
  await sharp(Buffer.from(full(48 * k))).png().toFile(path.join(dir, 'ic_launcher.png'));
  await sharp(Buffer.from(round(48 * k))).png().toFile(path.join(dir, 'ic_launcher_round.png'));
  await sharp(Buffer.from(mark(108 * k, 50))).png().toFile(path.join(dir, 'ic_launcher_foreground.png'));
}
fs.writeFileSync(path.join(res, 'values/ic_launcher_background.xml'), `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">${BG}</color>\n</resources>\n`);
// Pantallas de inicio
for (const dir of fs.readdirSync(res).filter((x) => x.startsWith('drawable'))) {
  const f = path.join(res, dir, 'splash.png');
  if (!fs.existsSync(f)) continue;
  const { width, height } = await sharp(f).metadata();
  const s = Math.round(Math.min(width, height) * 0.28);
  const logo = await sharp(Buffer.from(mark(s, 108))).png().toBuffer();
  await sharp({ create: { width, height, channels: 4, background: BG } }).composite([{ input: logo, gravity: 'center' }]).png().toFile(f + '.tmp');
  fs.renameSync(f + '.tmp', f);
}
// Íconos para la web / iPhone (PWA)
for (const n of [180, 192, 512]) await sharp(Buffer.from(full(n))).png().toFile(path.join(root, `www/icon-${n}.png`));
await sharp(Buffer.from(full(512))).png().toFile(path.join(root, 'www/icon-maskable.png'));
console.log('íconos generados');
