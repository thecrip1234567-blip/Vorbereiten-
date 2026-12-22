const CACHE = "werkstatt-v1.0.90";
const FILES = ["./", "./index.html", "./beispiel.html", "./manifest.webmanifest", "./icon-180.png", "./icon-512.png", "./logo.png",
  "./bild-schifterschnitt.webp", "./bild-vorboden.webp", "./bild-steigung.webp", "./bild-kreisbogen.webp", "./bild-segmentierung.webp", "./bild-ecken.webp", "./bild-gsprung.webp", "./bild-wandanschluss.webp", "./bild-tstueck.webp", "./bild-beispiel.webp", "./bild-foto.webp", "./bild-fensterbank.webp"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
const fromCache = req => caches.match(req).then(m => m || caches.match("./index.html"));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  /* Offline (z. B. Flugmodus): gar nicht erst ins Netz gehen, sondern direkt den gespeicherten Stand nehmen.
     So versucht die App keine Verbindung und iPadOS meldet nicht „Flugmodus ist aktiviert“. */
  if (self.navigator && self.navigator.onLine === false) { e.respondWith(fromCache(e.request)); return; }
  e.respondWith(
    fetch(e.request).then(r => {
      const copy = r.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
      return r;
    }).catch(() => fromCache(e.request))
  );
});
