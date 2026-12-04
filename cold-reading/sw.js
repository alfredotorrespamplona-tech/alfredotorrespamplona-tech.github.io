const CACHE_NAME = "cold-reading-lab-v10";
const CORE_ASSETS = [
  "./",
  "index.html",
  "styles.css",
  "app.js",
  "memory.js",
  "manifest.json",
  "data/curriculum.json",
  "data/forensic_cards.json",
  "data/cases.json",
  "data/verbal_lab.json",
  "data/reference.json"
];

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Red primero para código y datos (así ves siempre la versión nueva); caché como respaldo offline.
// Caché primero para imágenes/GIFs pesados.
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || req.url.includes("/api/")) return;
  const isMedia = /\.(gif|png|jpg|jpeg|webp|mp4)(\?|$)/i.test(req.url);

  if (isMedia) {
    event.respondWith(
      caches.match(req).then((cached) => cached || fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        return res;
      }))
    );
    return;
  }

  event.respondWith(
    fetch(req)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        return res;
      })
      .catch(() => caches.match(req))
  );
});
