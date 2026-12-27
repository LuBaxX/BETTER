const CACHE = 'better-v3.0.0';
const FILES = [
  './', './index.html', './BETTER.css?v=3', './javascript.js?v=3',
  './moteur.js', './recits.js', './manifest.json',
  './Icons/icon-192.png', './Icons/icon-512.png', './coeurs.svg',
  './outfit.ttf', './manrope.ttf', './horizon.webp',
  './chapter-0.webp', './chapter-1.webp', './chapter-2.webp', './chapter-3.webp'
];
const urls = new Set(FILES.map(f => new URL(f,self.registration.scope).href));
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(FILES.map(url=>new Request(url,{cache:'reload'})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k=>/^better-v\d/.test(k) && k!==CACHE).map(k=>caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(async ()=>(await caches.open(CACHE)).match('./index.html')));
  } else if (urls.has(request.url)) {
    event.respondWith((async ()=>(await (await caches.open(CACHE)).match(request)) || fetch(request))());
  }
});
