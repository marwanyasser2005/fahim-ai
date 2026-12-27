const CACHE = 'takhta-shell-v1';
const SHELL = ['/', '/manifest.webmanifest', '/favicon.svg', '/brand/takhta-icon-192.png', '/fonts/alexandria-arabic-wght-normal.woff2', '/fonts/ibm-plex-sans-arabic-arabic-400-normal.woff2', '/fonts/ibm-plex-sans-arabic-arabic-500-normal.woff2', '/fonts/ibm-plex-sans-arabic-arabic-700-normal.woff2', '/fonts/ibm-plex-sans-arabic-latin-400-normal.woff2', '/fonts/aref-ruqaa-arabic-700-normal.woff2'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))).then(() => self.clients.claim()));
});

const keep = (request, response) => {
  // Clone before the page consumes the body.
  if (response.ok) { const copy = response.clone(); void caches.open(CACHE).then((cache) => cache.put(request, copy)); }
  return response;
};

// The page sends the hashed files behind the exam tools, so they work offline
// after the first visit even if the learner never opened them.
self.addEventListener('message', (event) => {
  if (event.data?.type !== 'precache' || !Array.isArray(event.data.urls)) return;
  const urls = event.data.urls.filter((url) => typeof url === 'string' && url.startsWith('/assets/'));
  event.waitUntil(caches.open(CACHE).then((cache) => Promise.all(urls.map(async (url) => { if (!(await cache.match(url, { ignoreVary: true }))) await cache.add(url).catch(() => undefined); }))));
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api/') || url.pathname.startsWith('/auth/') || request.headers.has('authorization')) return;
  if (request.mode === 'navigate') {
    // Every route is the same document, so the latest one serves all of them offline.
    event.respondWith(fetch(request).then((response) => keep('/', response)).catch(() => caches.match('/', { ignoreVary: true })));
    return;
  }
  if (['style', 'script', 'font', 'image'].includes(request.destination)) event.respondWith(caches.match(request, { ignoreVary: true }).then((cached) => cached || fetch(request).then((response) => keep(request, response))));
});
