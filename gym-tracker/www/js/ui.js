// Componentes de interfaz compartidos: iconos, modales, avisos, gráfica y fuentes.
import { REFS, refUrl, refShort } from '../data/science.js';
import { getEx, imgFor } from './library.js';
import { openUrl } from './native.js';

const P = {
  home: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1"/><circle cx="3.5" cy="12" r="1"/><circle cx="3.5" cy="18" r="1"/>',
  chart: '<path d="M3 3v18h18"/><path d="m7 15 4-5 3 3 5-7"/>',
  book: '<path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>',
  flask: '<path d="M9 3h6M10 3v6L4.5 18.5A2 2 0 0 0 6.2 21.5h11.6a2 2 0 0 0 1.7-3L14 9V3"/><path d="M7 15h10"/>',
  dumbbell: '<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', check: '<path d="m5 12.5 4.5 4.5L19 7"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>',
  back: '<path d="M15 18 9 12l6-6"/>', chev: '<path d="m9 18 6-6-6-6"/>', down: '<path d="m6 9 6 6 6-6"/>',
  play: '<path d="M7 4.5v15l12-7.5z"/>', timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M10 2h4"/>',
  trend: '<path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/>', stack: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>', flame: '<path d="M12 3s5 4.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-4 1.5-4s.5 2 2 2.5C10 9 12 3 12 3z"/>',
  gauge: '<path d="M4 18a9 9 0 1 1 16 0"/><path d="m12 14 4-5"/>', weight: '<path d="M6 8h12l2 12H4z"/><circle cx="12" cy="5" r="2.2"/>',
  arc: '<path d="M4 18A8 8 0 0 1 20 18"/><path d="M12 10v4"/>', metronome: '<path d="M8 21h8l-3-17h-2z"/><path d="m12 15 5-7"/>',
  shuffle: '<path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>', info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>', battery: '<rect x="2" y="7" width="17" height="10" rx="2"/><path d="M22 11v2M6 10v4"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  egg: '<path d="M12 3c3.5 0 6.5 6 6.5 10.5a6.5 6.5 0 0 1-13 0C5.5 9 8.5 3 12 3z"/>', bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>', trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>', swap: '<path d="M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>',
  up: '<path d="M12 19V5M5 12l7-7 7 7"/>', alert: '<path d="M12 3 2 21h20z"/><path d="M12 10v5M12 18v.5"/>', note: '<path d="M5 3h10l4 4v14H5z"/><path d="M9 12h6M9 16h6"/>',
  download: '<path d="M12 4v12M6 11l6 6 6-6M4 21h16"/>', upload: '<path d="M12 20V8M6 13l6-6 6 6M4 3h16"/>', disc: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>', fire: '<path d="M12 3s5 4.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-4 1.5-4s.5 2 2 2.5C10 9 12 3 12 3z"/>',
  dots: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>', drag: '<path d="M8 6h.01M8 12h.01M8 18h.01M16 6h.01M16 12h.01M16 18h.01"/>',
  scale: '<path d="M5 21h14M12 3v18M5 7h14M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0z"/>',
};
export const ic = (n, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || P.info}</svg>`;

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

export function toast(msg, ms = 2400) {
  const t = document.createElement('div');
  t.className = 'toast'; t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), ms);
}

// Modal inferior. Devuelve { el, close }. onClose opcional.
const sheets = [];
export function sheet(html, { onClose, onMount } = {}) {
  const bg = document.createElement('div');
  bg.className = 'sheet-bg';
  bg.innerHTML = `<div class="sheet" role="dialog"><div class="grab"></div>${html}</div>`;
  document.body.appendChild(bg);
  const api = { el: bg.firstElementChild, close: () => { bg.remove(); const i = sheets.indexOf(api); if (i >= 0) sheets.splice(i, 1); onClose && onClose(); } };
  bg.addEventListener('click', (e) => { if (e.target === bg) api.close(); });
  sheets.push(api);
  onMount && onMount(api.el, api);
  return api;
}
export const closeTopSheet = () => { const s = sheets[sheets.length - 1]; if (s) { s.close(); return true; } return false; };

export function confirmBox(title, text, okLabel = 'Confirmar', danger = false) {
  return new Promise((res) => {
    let answered = false;
    const s = sheet(`<h2>${esc(title)}</h2><p class="muted">${esc(text)}</p><div class="grid2" style="margin-top:14px"><button class="btn" data-a="no">Cancelar</button><button class="btn ${danger ? 'danger' : 'primary'}" data-a="ok">${esc(okLabel)}</button></div>`,
      { onClose: () => { if (!answered) res(false); } });
    s.el.addEventListener('click', (e) => { const a = e.target.closest('[data-a]'); if (!a) return; answered = true; s.close(); res(a.dataset.a === 'ok'); });
  });
}

export function refChips(ids = []) {
  if (!ids || !ids.length) return '';
  return `<div class="refs">${ids.filter((i) => REFS[i]).map((i) => `<span class="ref" data-ref="${i}">${ic('link', '')}${esc(refShort(i))}</span>`).join('')}</div>`.replace(/<svg class=""/g, '<svg style="width:11px;vertical-align:-1px;margin-right:3px"');
}

export function showRef(id) {
  const r = REFS[id];
  if (!r) return;
  const s = sheet(`<span class="tag">${esc(r.type)}</span><h3 style="margin:10px 0 6px;font-family:var(--body);font-size:16px;line-height:1.35">${esc(r.t)}</h3>
    <p class="muted small" style="margin:0 0 4px">${esc(r.a)}</p><p class="small" style="margin:0 0 14px"><b>${esc(r.j)}</b>, ${r.y}</p>
    <button class="btn primary block" data-open>${ic('link')}Ver en PubMed</button>
    <p class="tiny muted" style="margin-top:10px">PubMed es la base de datos de literatura biomédica de la Biblioteca Nacional de Medicina de EE. UU. (NIH).</p>`);
  s.el.querySelector('[data-open]').onclick = () => openUrl(refUrl(id));
}

export function tierBadge(t) { return t ? `<span class="tier tier-${t}" title="Nivel ${t}">${t}</span>` : ''; }
export function thumb(ex) {
  const src = imgFor(ex, 1) || imgFor(ex, 0);
  return src ? `<div class="thumb" style="background-image:url('${src}')"></div>` : `<div class="thumb none">${ic('dumbbell')}</div>`;
}
export function exLabel(id, fallback) { const e = getEx(id); return e ? e.n : (fallback || 'Ejercicio sin identificar'); }

// Gráfica de línea (una serie) en SVG con tooltip al tocar.
export function lineChart(points, { unit = '', fmtY = (v) => Math.round(v), height = 190 } = {}) {
  if (points.length < 2) return '<div class="empty small">Registra al menos 2 sesiones para ver la gráfica.</div>';
  const W = 340; const H = height; const pl = 34; const pr = 10; const pt = 12; const pb = 24;
  const ys = points.map((p) => p.y);
  let min = Math.min(...ys); let max = Math.max(...ys);
  const pad = (max - min) * 0.15 || max * 0.05 || 1; min -= pad; max += pad;
  const t0 = points[0].t; const t1 = points[points.length - 1].t || t0 + 1;
  const X = (t) => pl + ((t - t0) / (t1 - t0 || 1)) * (W - pl - pr);
  const Y = (v) => pt + (1 - (v - min) / (max - min)) * (H - pt - pb);
  const ticks = 4; let grid = '';
  for (let i = 0; i <= ticks; i++) { const v = min + ((max - min) * i) / ticks; const y = Y(v); grid += `<line class="grid" x1="${pl}" x2="${W - pr}" y1="${y}" y2="${y}"/><text class="axis" x="${pl - 6}" y="${y + 3}" text-anchor="end">${fmtY(v)}</text>`; }
  const d = points.map((p, i) => `${i ? 'L' : 'M'}${X(p.t).toFixed(1)},${Y(p.y).toFixed(1)}`).join('');
  const area = `${d}L${X(t1)},${H - pb}L${X(t0)},${H - pb}Z`;
  const fmtD = (t) => new Date(t).toLocaleDateString('es', { day: 'numeric', month: 'short' });
  const labels = `<text class="axis" x="${pl}" y="${H - 6}">${fmtD(t0)}</text><text class="axis" x="${W - pr}" y="${H - 6}" text-anchor="end">${fmtD(t1)}</text>`;
  const pts = points.length <= 30 ? points.map((p) => `<circle class="pt" cx="${X(p.t)}" cy="${Y(p.y)}" r="4"/>`).join('') : '';
  const data = esc(JSON.stringify(points.map((p) => [X(p.t), Y(p.y), `${fmtD(p.t)} · ${fmtY(p.y)}${unit}${p.label ? ' · ' + p.label : ''}`])));
  return `<div class="chart-wrap" data-chart='${data}'><svg class="chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" style="height:${H}px">
    <defs><linearGradient id="gfill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#2f7dff" stop-opacity=".28"/><stop offset="1" stop-color="#2f7dff" stop-opacity="0"/></linearGradient></defs>
    ${grid}${labels}<path class="area" d="${area}"/><path class="line" d="${d}"/>${pts}<line class="cross hidden" y1="${pt}" y2="${H - pb}"/></svg><div class="tip hidden"></div></div>`;
}
export function bindCharts(root) {
  $$('.chart-wrap', root).forEach((w) => {
    const pts = JSON.parse(w.dataset.chart); const svg = $('svg', w); const tip = $('.tip', w); const cross = $('.cross', w);
    const move = (e) => {
      const r = svg.getBoundingClientRect(); const vb = svg.viewBox.baseVal;
      const cx = ((e.touches ? e.touches[0].clientX : e.clientX) - r.left) * (vb.width / r.width);
      let best = pts[0]; for (const p of pts) if (Math.abs(p[0] - cx) < Math.abs(best[0] - cx)) best = p;
      cross.setAttribute('x1', best[0]); cross.setAttribute('x2', best[0]); cross.classList.remove('hidden');
      tip.textContent = best[2]; tip.classList.remove('hidden');
      tip.style.left = `${(best[0] / vb.width) * r.width}px`; tip.style.top = `${(best[1] / vb.height) * r.height}px`;
    };
    const leave = () => { tip.classList.add('hidden'); cross.classList.add('hidden'); };
    svg.addEventListener('pointermove', move); svg.addEventListener('pointerdown', move); svg.addEventListener('pointerleave', leave);
  });
}

export const fmtDate = (iso, opts = { weekday: 'short', day: 'numeric', month: 'short' }) => new Date(iso + 'T12:00:00').toLocaleDateString('es', opts);
export const fmtDur = (s) => { const m = Math.round(s / 60); return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`; };
export const fmtClock = (s) => `${Math.floor(s / 60)}:${String(Math.max(0, Math.floor(s % 60))).padStart(2, '0')}`;
