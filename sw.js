const CACHE = 'tiantian-day-v24';
const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './health.js',
  './gallery.js',
  './gallery-data.js',
  './vinyl.js',
  './vinyl-data.js',
  './letter.js',
  './manifest.webmanifest',
  './assets/icon-180.png',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/photo-1-desktop.avif',
  './assets/photo-1-desktop.webp',
  './assets/photo-1-mobile.avif',
  './assets/photo-1-mobile.webp'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

async function fetchNetwork(request, isPage) {
  const cache = await caches.open(CACHE);
  const response = await fetch(request);
  if (response.ok) {
    const url = new URL(request.url);
    url.search = '';
    url.hash = '';
    await cache.put(isPage ? './index.html' : url.href, response.clone());
  }
  return response;
}

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== location.origin) return;
  if (event.request.headers.has('range')) return;
  const isPage = event.request.mode === 'navigate';
  event.respondWith(
    (isPage ? caches.match('./index.html') : caches.match(event.request, { ignoreSearch: true }))
      .then(cached => cached || fetchNetwork(event.request, isPage))
  );
});
