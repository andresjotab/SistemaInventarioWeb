const CACHE_NAME = 'inventario-cache-v1';
const urlsToCache = [
  './index.html',
  './assets/img/icons/icon-192.png',
  './assets/img/icons/icon-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Cache abierta correctamente');
        // addAll fallará si un solo archivo da error, por eso lo controlamos
        return cache.addAll(urlsToCache).catch(err => {
            console.warn('Algunos archivos no se pudieron guardar en caché:', err);
        });
      })
  );
});

self.addEventListener('fetch', event => {
  event.respondWith(
    fetch(event.request).catch(() => {
      return caches.match(event.request);
    })
  );
});