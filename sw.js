const CACHE = 'sabonetes-pwa-v3';
const toCache = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  'https://cdn.tailwindcss.com',
  'https://unpkg.com/react@18/umd/react.development.js',
  'https://unpkg.com/react-dom@18/umd/react-dom.development.js',
  'https://unpkg.com/@babel/standalone/babel.min.js',
];
self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(toCache);
    self.skipWaiting();
  })());
});
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.map(k => k !== CACHE ? caches.delete(k) : null));
    self.clients.claim();
  })());
});
self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.headers.get('accept')?.includes('text/html')) {
    e.respondWith(fetch(request).then(resp => {
      const copy = resp.clone(); caches.open(CACHE).then(c => c.put(request, copy)); return resp;
    }).catch(() => caches.match(request)));
  } else {
    e.respondWith(caches.match(request).then(res => res || fetch(request).then(resp => {
      const copy = resp.clone(); caches.open(CACHE).then(c => c.put(request, copy)); return resp;
    })));
  }
});
