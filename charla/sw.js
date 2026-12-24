// Guarda la app en el teléfono para que abra rápido y sin conexión (la IA sigue necesitando internet).
// Cambie CACHE cada vez que publique una versión nueva para que los teléfonos la descarguen.
const CACHE = 'charla-v108';
const FILES = ['./', 'index.html', 'styles.css', 'manifest.json', 'icon.svg',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png',
  'js/app.js', 'js/avatar.js', 'js/conversation.js', 'js/data.js', 'js/hints.js', 'js/lessons.js', 'js/topics.js', 'js/coins.js', 'js/people.js', 'js/vocab.js', 'js/stats.js', 'js/customtopics.js', 'js/inbox.js', 'js/icons.js', 'js/srs.js', 'js/phrases.js', 'js/cerebro.js', 'js/essentials.js', 'js/frases-ej.js', 'js/llm.js', 'js/natural-voice.js', 'js/natural-worker.js', 'js/prompts.js',
  'js/pronounce.js', 'js/review.js', 'js/scoring.js', 'js/speech.js', 'js/store.js', 'js/transcript.js', 'js/ui.js', 'js/words.js', 'js/recap.js', 'js/seasons.js', 'js/tutorial.js', 'js/drills.js', 'js/workshop.js', 'js/budget.js', 'js/safety.js', 'js/bitacora.js', 'js/grammar.js', 'js/grammarscreen.js', 'js/dashboard.js', 'js/mil.js', 'js/milwords.js', 'js/milscreen.js', 'js/lipsync.js', 'js/cast.js', 'js/version.js', 'js/update.js', 'js/levelscreen.js', 'js/temario.js', 'js/temario-a.js', 'js/temario-b.js', 'js/temario-c.js', 'js/temarioscreen.js', 'js/tecnicas.js', 'js/tecnicasscreen.js', 'js/whisper.js', 'js/escuchar.js', 'js/escucharscreen.js', 'js/chart.js', 'js/entrevista.js', 'js/entrevistascreen.js', 'js/nivel.js', 'js/nivelscreen.js', 'js/practica.js', 'js/practicascreen.js', 'js/audiostore.js', 'js/coach.js', 'js/sidenav.js', 'js/sync.js', 'js/oferta.js', 'js/ofertascreen.js', 'js/ruta.js', 'js/rutascreen.js', 'js/tecnicasmas.js', 'js/tecnicasmasscreen.js', 'js/theme.js', 'js/badges.js', 'js/wordimage.js', 'js/wordimages.js', 'js/conjwords.js', 'js/sencillo.js', 'js/sencilloscreen.js', 'js/ayuda.js', 'js/pomodoro.js', 'js/pomodoroui.js', 'js/profesor.js', 'js/claves.js', 'js/minado.js', 'js/minadoscreen.js', 'js/microfono.js', 'js/colores.js', 'js/fiesta.js',
  'scenes/mundos/violeta.svg', 'scenes/mundos/violeta-barra.svg', 'scenes/mundos/violeta-pie.svg', 'scenes/mundos/aqua.svg', 'scenes/mundos/aqua-barra.svg', 'scenes/mundos/aqua-pie.svg', 'scenes/mundos/rosa.svg', 'scenes/mundos/rosa-barra.svg', 'scenes/mundos/rosa-pie.svg', 'scenes/mundos/azul.svg', 'scenes/mundos/azul-barra.svg', 'scenes/mundos/azul-pie.svg', 'scenes/mundos/verde.svg', 'scenes/mundos/verde-barra.svg', 'scenes/mundos/verde-pie.svg', 'scenes/mundos/sol.svg', 'scenes/mundos/sol-barra.svg', 'scenes/mundos/sol-pie.svg', 'scenes/mundos/fucsia.svg', 'scenes/mundos/fucsia-barra.svg', 'scenes/mundos/fucsia-pie.svg', 'scenes/mundos/ciudad-amanecer-lejos.svg', 'scenes/mundos/ciudad-amanecer-cerca.svg', 'scenes/mundos/ciudad-dia-lejos.svg', 'scenes/mundos/ciudad-dia-cerca.svg', 'scenes/mundos/ciudad-atardecer-lejos.svg', 'scenes/mundos/ciudad-atardecer-cerca.svg', 'scenes/mundos/ciudad-noche-lejos.svg', 'scenes/mundos/ciudad-noche-cerca.svg', 'scenes/mundos/nubes.svg', 'scenes/mundos/estrellas.svg', 'scenes/mundos/barco.svg', 'scenes/mundos/globo.svg', 'scenes/mundos/ovni.svg', 'scenes/mundos/aves.svg', 'scenes/mundos/avion.svg', 'scenes/mundos/avion-noche.svg', 'scenes/mundos/rayos.svg', 'scenes/mundos/nieve.svg', 'scenes/mundos/carro.svg', 'scenes/mundos/bus.svg',
  'js/vivo.js', 'js/loro.js', 'js/sonidos.js', 'js/atajos.js', 'js/atajos-a.js', 'js/atajos-b.js', 'js/atajos-c.js', 'js/atajosscreen.js', 'js/desafio.js', 'js/desafioscreen.js', 'js/firma.js', 'js/profe.js', 'js/profescreen.js', 'js/recordatorios.js', 'js/pronunciacion.js', 'js/pronunciacionscreen.js', 'js/fonemas.js', 'js/fonemas-worker.js', 'js/tema-inicial.js', 'js/registro-sw.js', 'vendor/nunito/nunito.woff2', 'vendor/nunito/nunito-cursiva.woff2',
  'vendor/kokoro/kokoro.web.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== 'charla-fonemas').map(k => caches.delete(k))))   // v101: el modelo de sonidos (140 MB) no se borra al actualizar
    .then(() => self.clients.claim()));
});

// Aislamiento (COOP/COEP): permite que la voz natural use varios núcleos del procesador (mucho más rápida).
// "credentialless" deja seguir cargando cosas de otros sitios que usan CORS (DeepSeek, el modelo de voz).
function isolate(r) {
  if (!r || r.type === 'opaque' || r.status === 0) return r;
  const h = new Headers(r.headers);
  h.set('Cross-Origin-Opener-Policy', 'same-origin');
  h.set('Cross-Origin-Embedder-Policy', 'credentialless');
  return new Response(r.body, { status: r.status, statusText: r.statusText, headers: h });
}

self.addEventListener('fetch', e => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return; // nunca tocar las llamadas a DeepSeek
  if (/\/(avatars|scenes|vendor)\//.test(url.pathname)) {
    // Imágenes y librerías: primero la copia guardada (no cambian), si no, se descargan y se guardan.
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return r;
    })).then(isolate));
    return;
  }
  // Código: primero la red (para recibir actualizaciones), si no hay conexión, la copia guardada.
  // "no-cache" pregunta al servidor si cambió, para no quedarse con una versión vieja del navegador.
  e.respondWith((req.mode === 'navigate' ? fetch(req) : fetch(req, { cache: 'no-cache' })).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return r;
  }).catch(() => caches.match(req).then(hit => hit || caches.match('index.html'))).then(isolate));
});
