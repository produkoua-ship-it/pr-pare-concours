const CACHE_NAME = 'prep-concours-v3';
const DATA_CACHE = 'prep-concours-data-v1';
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/src/css/style.css',
  '/src/js/main.js',
  '/src/js/utils/AIUtils.js',
  '/src/js/utils/QuizUtils.js',
  '/src/js/utils/SmartLearn.js',
  '/src/js/views/OpajView.js',
  '/src/js/views/FrenchView.js',
  '/src/js/views/QuizView.js',
  '/src/js/views/CourseSelectionView.js',
  '/src/data/opaj.json',
  '/src/data/french.json',
  '/src/data/quizzes.json',
  '/assets/icons/icon-192.png',
  '/assets/icons/icon-512.png'
];

// Cache external font stylesheets by URL pattern
const CDN_CACHE = 'prep-concours-cdn-v1';
const CDN_URLS = [
  'https://fonts.googleapis.com',
  'https://cdnjs.cloudflare.com'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    (async () => {
      // Cache all static assets
      const cache = await caches.open(CACHE_NAME);
      // Add all local assets; skip failures (e.g. missing icons)
      const results = await Promise.allSettled(
        STATIC_ASSETS.map(url =>
          cache.add(url).catch(err => {
            console.warn(`[SW] Failed to cache ${url}:`, err);
          })
        )
      );
      const failed = results.filter(r => r.status === 'rejected').length;
      console.log(`[SW] Installed: ${STATIC_ASSETS.length - failed}/${STATIC_ASSETS.length} assets cached`);
    })()
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      // Delete old caches
      const cacheNames = await caches.keys();
      await Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME && cache !== DATA_CACHE && cache !== CDN_CACHE) {
            return caches.delete(cache);
          }
        })
      );
      // Take control of all clients immediately
      await self.clients.claim();
    })()
  );
});

// Helper: is this a CDN/external request?
function isCDNRequest(url) {
  return CDN_URLS.some(cdn => url.startsWith(cdn));
}

// Helper: is this a local static asset?
function isLocalStatic(url) {
  try {
    const u = new URL(url, self.location.origin);
    return u.origin === self.location.origin;
  } catch {
    return false;
  }
}

// Helper: is this an API/network-only request?
function isAPIRequest(url) {
  return url.includes('api.groq.com');
}

self.addEventListener('fetch', (event) => {
  const requestUrl = event.request.url;

  // Strategy 1: API calls (Groq) - Network only, with offline fallback
  if (isAPIRequest(requestUrl)) {
    event.respondWith(
      fetch(event.request).catch(() => {
        return new Response(
          JSON.stringify({ error: 'offline', message: 'Vous êtes hors ligne. Prof Concour n\'est pas disponible pour le moment.' }),
          { status: 503, headers: { 'Content-Type': 'application/json' } }
        );
      })
    );
    return;
  }

  // Strategy 2: CDN resources (fonts, fontawesome) - Cache First, with local fallback
  if (isCDNRequest(requestUrl)) {
    event.respondWith(
      caches.open(CDN_CACHE).then((cache) => {
        return cache.match(event.request).then((cachedResponse) => {
          const fetchPromise = fetch(event.request).then((networkResponse) => {
            cache.put(event.request, networkResponse.clone());
            return networkResponse;
          }).catch(() => null);
          return cachedResponse || fetchPromise;
        });
      })
    );
    return;
  }

  // Strategy 3: Local resources - Cache First, then network, then offline page
  if (isLocalStatic(requestUrl)) {
    event.respondWith(
      caches.match(event.request).then((cachedResponse) => {
        if (cachedResponse) {
          // Return cached, but update cache in background
          fetch(event.request).then((response) => {
            if (response && response.status === 200) {
              caches.open(CACHE_NAME).then((cache) => {
                cache.put(event.request, response);
              });
            }
          }).catch(() => { });
          return cachedResponse;
        }

        // Not in cache, try network
        return fetch(event.request).then((response) => {
          if (response && response.status === 200) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, clone);
            });
          }
          return response;
        }).catch(() => {
          // If it's a navigation request, show offline page
          if (event.request.mode === 'navigate') {
            return caches.match('/');
          }
          return new Response('Ressource indisponible hors ligne', { status: 503 });
        });
      })
    );
    return;
  }

  // Strategy 4: Everything else - Network first, fallback to cache
  event.respondWith(
    fetch(event.request).then((response) => {
      const clone = response.clone();
      caches.open(DATA_CACHE).then((cache) => {
        cache.put(event.request, clone);
      });
      return response;
    }).catch(() => {
      return caches.match(event.request).then((cached) => {
        return cached || new Response('Ressource indisponible', { status: 503 });
      });
    })
  );
});