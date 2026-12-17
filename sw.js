const CACHE_NAME = "belluser-public-v1";
const PRECACHE_ASSETS = ["./assets/index-DZwV8EtX.js","./assets/index-DisCv9ZP.css"];
const APP_SHELL = ["./", "./fr/", "./manifest.webmanifest", "./icon.svg", ...(PRECACHE_ASSETS || [])];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys
      .filter((key) => /^(wissam-shell-|elsewhere-shell-|belluser-public-)/.test(key) && key !== CACHE_NAME)
      .map((key) => caches.delete(key)))),
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request).then(async (response) => {
      if (response.ok) {
        await caches.open(CACHE_NAME).then((cache) => cache.put(event.request, response.clone()));
      }
      return response;
    })),
  );
});
