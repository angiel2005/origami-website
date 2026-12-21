
const CACHE_NAME = "fold-flourish-v1";

// Important files to save for offline access
const FILES_TO_CACHE = [
    "./",
  "./index.html",
  "./manifest.json",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./images/heart-step-1.png",
  "./images/heart-step-2.png",
  "./images/heart-step-3.png",
  "./images/heart-step-4.png"
];

// Install service worker and cache files
self.addEventListener("install", event => {

  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(FILES_TO_CACHE);
    })
  );

  self.skipWaiting();

});

// Activate service worker
self.addEventListener("activate", event => {

  event.waitUntil(
    caches.keys().then(cacheNames => {

      return Promise.all(
        cacheNames.map(cacheName => {

          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }

        })
      );

    })
  );

  self.clients.claim();

});

// Handle offline requests
self.addEventListener("fetch", event => {

  const request = event.request;

  // Only handle GET requests
  if (request.method !== "GET") {
    return;
  }

  // Only handle requests from this website
  const url = new URL(request.url);

  if (url.origin !== self.location.origin) {
    return;
  }

  // For HTML pages, try the network first.
  // If offline, use the cached homepage.
  if (request.mode === "navigate") {

    event.respondWith(
      fetch(request)
        .then(response => {
          return response;
        })
        .catch(() => {
          return caches.match("./index.html");
        })
    );

    return;
  }

  // For other files, try the cache first.
  event.respondWith(
    caches.match(request).then(cachedResponse => {

      if (cachedResponse) {
        return cachedResponse;
      }

      return fetch(request);
    })
  );

});