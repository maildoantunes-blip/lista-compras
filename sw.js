const CACHE_NAME = "lista-partilhada-v6";
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./css/styles.css",
  "./js/main.js",
  "./js/config/firebase.js",
  "./js/services/auth.service.js",
  "./js/services/room.service.js",
  "./js/ui/dashboard.view.js",
  "./js/ui/list.view.js",
  "./js/ui/modals.view.js",
  "./js/utils/helpers.js",
  "./assets/logos/action.png",
  "./assets/logos/aldi.svg",
  "./assets/logos/continente.png",
  "./assets/logos/lidl.svg",
  "./assets/logos/mercadona.png",
  "./assets/logos/pingo_doce.svg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  // Ignora pedidos ao Firebase / Google APIs para manter dados sempre em tempo real
  if (!event.request.url.startsWith(self.location.origin)) return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const clone = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});