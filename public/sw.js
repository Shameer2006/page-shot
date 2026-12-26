const CACHE_VERSION = 'v2';
const CACHE_NAME = `last-bench-duel-${CACHE_VERSION}`;
const SHELL_URLS = ['/', '/play', '/how-to-play', '/rules', '/daily', '/manifest.webmanifest'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(SHELL_URLS).catch(() => undefined))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith('last-bench-duel-') && key !== CACHE_NAME)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const {request} = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  // Only cache same-origin requests; never cache Supabase/PeerJS/external API traffic.
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/admin/')) return;

  const accept = request.headers.get('accept') || '';
  const isHtmlRequest = request.mode === 'navigate' || accept.includes('text/html');

  if (isHtmlRequest) {
    // Network-first for HTML so users always get fresh prerendered pages & asset hashes.
    event.respondWith(
      fetch(request)
        .then((response) => {
          const contentType = response.headers.get('content-type') || '';
          if (response && response.ok && contentType.includes('text/html')) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() =>
          caches.match(request).then((cached) => cached || caches.match('/')),
        ),
    );
    return;
  }

  // Versioned cache-first for static assets; never cache HTML fallback under asset URLs.
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        const contentType = response.headers.get('content-type') || '';
        const isAssetPath = url.pathname.startsWith('/assets/');
        const validAsset = !isAssetPath || !contentType.includes('text/html');
        if (response && response.ok && response.type === 'basic' && validAsset) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      });
    }),
  );
});
