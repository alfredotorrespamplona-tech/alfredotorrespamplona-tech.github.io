// Va aparte de index.html (v100) para que la política de seguridad (CSP) pueda prohibir el código escrito dentro de la página.
// El modo sin conexión solo funciona en https (o en localhost para pruebas).
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
  // La primera vez, la página no pasa por el service worker y la voz natural usaría un solo núcleo:
  // se recarga una vez cuando él toma el control.
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!self.crossOriginIsolated && !sessionStorage.getItem('charla.coi')) {
      sessionStorage.setItem('charla.coi', '1');
      location.reload();
    }
  });
}
