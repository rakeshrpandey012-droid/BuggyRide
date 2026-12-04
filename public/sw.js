const CACHE_NAME = 'buggyride-pwa-v4';
const ROOT_URL = new URL('/', self.location.origin).href;
const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/manifest.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key.startsWith('buggyride-pwa-') && key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const requestUrl = new URL(event.request.url);
  if (requestUrl.origin !== self.location.origin) return;

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_NAME);

      if (event.request.mode === 'navigate') {
        try {
          const response = await fetch(event.request);
          if (response.ok && response.type === 'basic') {
            try {
              await cache.put(event.request, response.clone());
              await cache.put(ROOT_URL, response.clone());
            } catch (error) {
              console.warn('Unable to refresh the cached app shell:', error);
            }
          }
          return response;
        } catch (error) {
          const cachedRoute = await cache.match(event.request);
          if (cachedRoute) return cachedRoute;
          const cachedRoot = await cache.match(ROOT_URL);
          if (cachedRoot) return cachedRoot;
          throw error;
        }
      }

      const cachedResponse = await cache.match(event.request);

      if (cachedResponse) return cachedResponse;

      const response = await fetch(event.request);
      if (response.ok && response.type === 'basic') {
        try {
          await cache.put(event.request, response.clone());
        } catch (error) {
          console.warn('Unable to cache an app resource for offline use:', error);
        }
      }
      return response;
    })()
  );
});
