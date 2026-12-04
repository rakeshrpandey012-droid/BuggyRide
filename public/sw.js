const CACHE_NAME = 'buggyride-pwa-v3';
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
      const cachedResponse = await cache.match(event.request);

      if (cachedResponse) return cachedResponse;

      try {
        const response = await fetch(event.request);
        if (response.ok && response.type === 'basic') {
          try {
            await cache.put(event.request, response.clone());
          } catch (error) {
            console.warn('Unable to cache an app resource for offline use:', error);
          }
        }
        return response;
      } catch (error) {
        if (event.request.mode === 'navigate') {
          const cachedRoot = await cache.match('/');
          if (cachedRoot) return cachedRoot;
        }
        throw error;
      }
    })()
  );
});
