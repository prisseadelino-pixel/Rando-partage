const CACHE_NAME = 'rando-offline-v3';
const TILE_CACHE = 'rando-tiles-v1';
const urlsToCache = ['./','./index.html','./config.json','./manifest.json','https://unpkg.com/leaflet@1.9.4/dist/leaflet.css','https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'];
self.addEventListener('install', (event) => { self.skipWaiting(); event.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(urlsToCache).catch(()=>{}))); });
self.addEventListener('activate', (event) => { event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME && k !== TILE_CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  const isTile = url.hostname.includes('tile.openstreetmap.org') || url.hostname.includes('tile.opentopomap.org');
  if (isTile) {
    event.respondWith(caches.open(TILE_CACHE).then(async (cache) => {
      const cached = await cache.match(event.request);
      const network = fetch(event.request).then((res) => { if (res.ok) cache.put(event.request, res.clone()); return res; }).catch(() => cached);
      return cached || network;
    }));
    return;
  }
  event.respondWith(fetch(event.request).then((res) => { const copy = res.clone(); caches.open(CACHE_NAME).then(c => c.put(event.request, copy)); return res; }).catch(() => caches.match(event.request)));
});
