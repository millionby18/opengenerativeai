// Integración con Android (Capacitor) con alternativas para navegador.
const Cap = () => window.Capacitor;
const plug = (n) => (Cap() && Cap().Plugins ? Cap().Plugins[n] : null);
export const isNative = () => !!(Cap() && Cap().isNativePlatform && Cap().isNativePlatform());

// Pitido con Web Audio (iPhone no permite vibrar desde la web). Se activa con el primer toque.
let actx = null;
export function unlockAudio() {
  try { if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); } catch (_) { /* sin audio */ }
}
export function beep() {
  if (!actx) return;
  try {
    [0, 0.25, 0.5].forEach((t) => {
      const o = actx.createOscillator(); const g = actx.createGain();
      o.frequency.value = 880; o.connect(g); g.connect(actx.destination);
      g.gain.setValueAtTime(0.0001, actx.currentTime + t); g.gain.exponentialRampToValueAtTime(0.4, actx.currentTime + t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + t + 0.18);
      o.start(actx.currentTime + t); o.stop(actx.currentTime + t + 0.2);
    });
  } catch (_) { /* nada */ }
}

export async function vibrate(pattern = 'medium') {
  try {
    const H = plug('Haptics');
    if (H && isNative()) {
      if (pattern === 'long') { await H.vibrate({ duration: 600 }); return; }
      await H.impact({ style: pattern === 'light' ? 'LIGHT' : 'MEDIUM' });
      return;
    }
    if (navigator.vibrate) navigator.vibrate(pattern === 'long' ? [300, 120, 300] : 30);
  } catch (_) { /* sin vibración */ }
}

let notifReady = false;
export async function ensureNotifPermission() {
  const N = plug('LocalNotifications');
  if (!N || !isNative()) return false;
  try {
    let p = await N.checkPermissions();
    if (p.display !== 'granted') p = await N.requestPermissions();
    notifReady = p.display === 'granted';
    if (notifReady && N.createChannel) {
      await N.createChannel({ id: 'rest', name: 'Descanso entre series', importance: 5, vibration: true, sound: undefined, visibility: 1 });
    }
  } catch (e) { console.warn(e); }
  return notifReady;
}
export async function scheduleRestDone(seconds) {
  const N = plug('LocalNotifications');
  if (!N || !isNative()) return;
  try {
    if (!notifReady) await ensureNotifPermission();
    await N.cancel({ notifications: [{ id: 7001 }] }).catch(() => {});
    await N.schedule({ notifications: [{ id: 7001, title: 'Descanso terminado', body: 'Toca para registrar tu siguiente serie.', channelId: 'rest', schedule: { at: new Date(Date.now() + seconds * 1000), allowWhileIdle: true } }] });
  } catch (e) { console.warn(e); }
}
export async function cancelRestDone() {
  const N = plug('LocalNotifications');
  if (!N || !isNative()) return;
  try { await N.cancel({ notifications: [{ id: 7001 }] }); } catch (_) { /* nada */ }
}

// Guardar y compartir un archivo (respaldo). En Android: escribe en caché y abre "Compartir"
// para guardarlo en Drive, Descargas, WhatsApp, etc.
export async function saveFile(name, text) {
  if (window.claude && typeof window.claude.use === 'function') {
    const dl = await window.claude.use('downloads');
    if (dl) { await dl.save({ filename: name, data: text }); return true; }
  }
  const FS = plug('Filesystem'); const Sh = plug('Share');
  if (FS && Sh && isNative()) {
    const res = await FS.writeFile({ path: name, data: text, directory: 'CACHE', encoding: 'utf8' });
    await Sh.share({ title: 'Respaldo de GymLog', text: 'Respaldo de mis entrenamientos', url: res.uri, dialogTitle: 'Guardar respaldo' });
    // Copia adicional en Documentos (si el sistema lo permite)
    try { await FS.writeFile({ path: `GymLog/${name}`, data: text, directory: 'DOCUMENTS', encoding: 'utf8', recursive: true }); } catch (_) { /* opcional */ }
    return true;
  }
  const blob = new Blob([text], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  return true;
}

export function openUrl(url) {
  const B = plug('Browser');
  if (B && isNative()) return B.open({ url });
  window.open(url, '_blank', 'noopener');
}

export function onBack(handler) {
  const A = plug('App');
  if (A && isNative()) A.addListener('backButton', handler);
}
export function onResume(handler) {
  const A = plug('App');
  if (A && isNative()) A.addListener('resume', handler);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) handler(); });
}
export function exitApp() { const A = plug('App'); if (A && isNative()) A.exitApp(); }
