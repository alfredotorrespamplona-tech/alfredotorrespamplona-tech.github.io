// Va aparte de index.html (v100) para que la política de seguridad (CSP) pueda prohibir el código escrito dentro de la página.
// Modo claro u oscuro antes de pintar (sin destello). Lo mismo hace js/theme.js al arrancar.
try {
  var t = ((JSON.parse(localStorage.getItem('charla.v1') || '{}').settings) || {}).theme || 'light';
  if (t !== 'auto') document.documentElement.dataset.theme = t === 'dark' ? 'dark' : 'light';
} catch (e) { document.documentElement.dataset.theme = 'light'; }
