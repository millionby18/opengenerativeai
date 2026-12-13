// Genera www/sw.js con la lista de archivos para que la app funcione sin conexión (iPhone / web).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const www = path.join(root, 'www');
const files = [];
const walk = (d) => { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else files.push(path.relative(www, p)); } };
walk(www);
const list = files.filter((f) => f !== 'sw.js').sort();
const hash = crypto.createHash('sha1');
for (const f of list) hash.update(f).update(fs.readFileSync(path.join(www, f)));
const version = hash.digest('hex').slice(0, 10);
const sw = `// Generado por scripts/build-sw.mjs. No editar a mano.
const CACHE = 'gymlog-${version}';
const ASSETS = ${JSON.stringify(['./', ...list])};
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE && k !== 'gymlog-img').map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (u.origin === location.origin) {
    e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((r) => r || fetch(e.request)));
  } else if (u.hostname === 'raw.githubusercontent.com') {
    // Imágenes de la biblioteca ampliada: se guardan al verlas por primera vez
    e.respondWith(caches.open('gymlog-img').then(async (c) => (await c.match(e.request)) || fetch(e.request).then((r) => { if (r.ok) c.put(e.request, r.clone()); return r; })));
  }
});
`;
fs.writeFileSync(path.join(www, 'sw.js'), sw);
console.log('sw.js', version, list.length, 'archivos');
