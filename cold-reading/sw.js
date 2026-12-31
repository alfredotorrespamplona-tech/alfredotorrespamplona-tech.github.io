const CACHE_NAME = "cold-reading-lab-v65";
const CORE_ASSETS = [
  "./",
  "index.html",
  "styles.css",
  "practica.css",
  "grafico.css",
  "voice-live.css",
  "tones-lab.css",
  "planes.css",
  "respira.css",
  "app.js",
  "bateria.js",
  "memory.js",
  "senses.js",
  "imagery.js",
  "ai.js",
  "reprog.js",
  "voice-engine.js",
  "voice-live.js",
  "voice.js",
  "voice-pro.js",
  "tones.js",
  "tones-lab.js",
  "calib.js",
  "search.js",
  "brain.js",
  "voz.js",
  "prof.js",
  "prof-temas.js",
  "repos.js",
  "practica.js",
  "grafico.js",
  "leccion.js",
  "miedo-tecnicas.js",
  "miedo-datos.js",
  "miedo.js",
  "miedo.css",
  "mente-voz.js",
  "mente-datos.js",
  "mente-trucos.js",
  "mente-matrix.js",
  "mente-raiz.js",
  "mente-fe.js",
  "mente-ejemplos.js",
  "mente-practica.js",
  "mente-raiz-practica.js",
  "mente-spec.js",
  "mente-neville.js",
  "mente-coraje.js",
  "mente-trance.js",
  "miedo-ejemplos.js",
  "mente-fe-practica.js",
  "mente-fe-versiculos.js",
  "pilares-practica.js",
  "mente-herramientas.js",
  "mente-jugador.js",
  "mente-taller.js",
  "mente.js",
  "mente.css",
  "planes.js",
  "tests.js",
  "dojo.js",
  "figura.js",
  "respira.js",
  "daily.js",
  "estoicos.js",
  "manifest.json",
  "data/curriculum.json",
  "data/practica.json",
  "data/lecciones.json",
  "data/forensic_cards.json",
  "data/cases.json",
  "data/verbal_lab.json",
  "data/reference.json"
];

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)));
});

// Al tocar el aviso de la frase estoica: vuelve a la app (o la abre).
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
    const win = list.find((c) => "focus" in c);
    return win ? win.focus() : self.clients.openWindow("./");
  }));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Guarda la copia solo si cambió: así abrir la app no reescribe todo el almacenamiento cada vez.
async function keep(req, res) {
  const cache = await caches.open(CACHE_NAME), old = await cache.match(req), tag = res.headers.get("etag");
  if (old && tag && old.headers.get("etag") === tag) { res.body?.cancel(); return; }
  await cache.put(req, res);
}

// Red primero para código y datos (así ves siempre la versión nueva); caché como respaldo offline.
// Caché primero para imágenes/GIFs pesados. Solo se guardan respuestas correctas (nunca un 404).
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || req.url.includes("/api/") || req.url.includes("://api.")) return;
  const isMedia = /\.(gif|png|jpg|jpeg|webp|mp4)(\?|$)/i.test(req.url);

  if (isMedia) {
    event.respondWith(
      caches.match(req).then((cached) => cached || fetch(req).then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      }))
    );
    return;
  }

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) event.waitUntil(keep(req, res.clone()).catch(() => {}));
        return res;
      })
      .catch(() => caches.match(req))
  );
});
