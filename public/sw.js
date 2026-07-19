const CACHE_NAME = "aegis-cache-v1";
const ASSETS_TO_CACHE = [
  "/",
  "/index.html",
  "/manifest.json"
];

// Install listener - pre-cache critical assets
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log("[AEGIS Service Worker] Caching application shell assets...");
      return cache.addAll(ASSETS_TO_CACHE).catch((err) => {
        console.warn("[AEGIS Service Worker] Pre-cache warning: some files could not be pre-cached.", err);
      });
    })
  );
  self.skipWaiting();
});

// Activate listener - clear old caches
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            console.log("[AEGIS Service Worker] Deleting obsolete cache:", key);
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Fetch listener - network first with cache fallback for dynamic/page resources
self.addEventListener("fetch", (event) => {
  const requestUrl = new URL(event.request.url);

  // Skip POST/PUT operations and external API requests
  if (
    event.request.method !== "GET" ||
    requestUrl.origin !== self.location.origin ||
    requestUrl.pathname.includes("/api/") ||
    requestUrl.pathname.includes("firestore.googleapis.com") ||
    requestUrl.pathname.includes("identitytoolkit.googleapis.com")
  ) {
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        // Stale-while-revalidate for local static assets
        fetch(event.request)
          .then((networkResponse) => {
            if (networkResponse && networkResponse.status === 200) {
              caches.open(CACHE_NAME).then((cache) => cache.put(event.request, networkResponse));
            }
          })
          .catch(() => {});
        return cachedResponse;
      }

      // Fallback to fetching over network and caching
      return fetch(event.request)
        .then((networkResponse) => {
          if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== "basic") {
            return networkResponse;
          }

          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache);
          });

          return networkResponse;
        })
        .catch(() => {
          if (event.request.mode === "navigate") {
            return caches.match("/");
          }
        });
    })
  );
});
