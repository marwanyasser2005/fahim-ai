const CACHE = 'rassikhli-shell-v2';
const SHELL = ['/', '/mobile-app', '/manifest.webmanifest', '/brand/rassikhli.png', '/brand/rassikhli-mask.png', '/fonts/cairo-arabic.woff2', '/fonts/cairo-latin.woff2', '/fonts/noto-kufi-arabic-variable.ttf'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(SHELL).then(async () => {
    const shell = await cache.match('/');
    const html = await shell.text();
    const assets = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+\.(?:js|css))"/g)].map(entry => entry[1]);
    await cache.addAll([...new Set(assets)]);
  })).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((key) => /^(fahim-shell-|rassikhli-shell-)/.test(key) && key !== CACHE).map((key) => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api/') || url.pathname.startsWith('/auth/') || request.headers.has('authorization')) return;
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).then((response) => { if (response.ok && !url.search && ['/','/practice','/mobile-app','/how-it-works','/pricing','/about'].includes(url.pathname)) caches.open(CACHE).then((cache) => cache.put(request, response.clone())); return response; }).catch(() => caches.match(request).then((cached) => cached || caches.match('/'))));
    return;
  }
  if (['style', 'script', 'font', 'image'].includes(request.destination)) event.respondWith(caches.match(request).then((cached) => cached || fetch(request).then((response) => { if (response.ok) caches.open(CACHE).then((cache) => cache.put(request, response.clone())); return response; })));
});
