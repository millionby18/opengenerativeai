// Red de seguridad: si la app no logra arrancar, muestra un aviso en lugar de una pantalla negra.
(function () {
  var errs = [];
  window.addEventListener('error', function (e) { errs.push((e.message || 'Error') + (e.filename ? ' (' + e.filename.split('/').pop().split('?')[0] + ':' + e.lineno + ')' : '')); });
  window.addEventListener('unhandledrejection', function (e) { errs.push(String(e.reason && (e.reason.message || e.reason))); });
  setTimeout(function () {
    if (window.__gymlogOk) return;
    var app = document.getElementById('app');
    if (!app || app.children.length) return;
    var esc = function (t) { return String(t).replace(/[<&>]/g, function (c) { return { '<': '&lt;', '&': '&amp;', '>': '&gt;' }[c]; }); };
    app.innerHTML = '<div class="crash"><h1>La app no terminó de abrir</h1><p class="muted">Tus datos siguen guardados. Cierra y vuelve a abrir, o toca Reintentar.</p>' +
      '<button class="btn primary block" onclick="location.reload()">Reintentar</button>' +
      (errs.length ? '<p class="muted small">Si se repite, copia este texto y mándamelo:</p><pre>' + esc(errs.slice(0, 5).join('\n')) + '</pre>' : '') + '</div>';
  }, 12000);
})();
