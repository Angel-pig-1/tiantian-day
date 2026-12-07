const CACHE = 'tiantian-day-v22';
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
  './assets/photo-1-mobile.webp',
  './assets/letter/salutation.webp',
  './assets/letter/line-1.webp',
  './assets/letter/line-2.webp',
  './assets/letter/line-3.webp',
  './assets/letter/line-4.webp',
  './assets/letter/signature.webp',
  './assets/letter/date.webp',
  './assets/letter/drawing-title.webp',
  './assets/letter/drawing-art.webp',
  './assets/letter/drawing-note.webp',
  './assets/letter/note-line-1.webp',
  './assets/letter/note-line-2.webp',
  './assets/letter/note-line-3.webp',
  './assets/letter/believe-full.webp',
  './assets/letter/love-page-1.webp',
  './assets/letter/love-page-2.webp',
  './assets/letter/love-page-3.webp',
  './assets/letter/snow-card.webp',
  './assets/gallery/photo-01-thumb.webp',
  './assets/gallery/photo-02-thumb.webp',
  './assets/gallery/photo-03-thumb.webp',
  './assets/gallery/photo-04-thumb.webp'
];
const CORE_FILES = ['styles.css', 'app.js', 'health.js', 'gallery.js', 'gallery-data.js', 'vinyl.js', 'vinyl-data.js', 'letter.js', 'manifest.webmanifest'];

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

async function networkFirst(request, isPage) {
  const cache = await caches.open(CACHE);
  const url = new URL(request.url);
  url.search = '';
  url.hash = '';
  const cacheKey = isPage ? './index.html' : url.href;
  try {
    const response = await fetch(request);
    if (response.ok) await cache.put(cacheKey, response.clone());
    return response;
  } catch {
    return (await cache.match(cacheKey)) || Response.error();
  }
}

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== location.origin) return;
  const url = new URL(event.request.url);
  if (event.request.headers.has('range')) return;
  const isPage = event.request.mode === 'navigate';
  const isCore = CORE_FILES.some(file => url.pathname.endsWith(`/${file}`));
  if (isPage || isCore) {
    event.respondWith(networkFirst(event.request, isPage));
    return;
  }
  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) return cached;
      return fetch(event.request).then(response => {
        if (response.ok) caches.open(CACHE).then(cache => cache.put(event.request, response.clone()));
        return response;
      });
    })
  );
});
