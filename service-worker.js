const CACHE = 'better-v3.3.0';
const FILES = [
  './', './index.html', './BETTER.css?v=33', './javascript.js?v=33',
  './moteur.js?v=33', './recits.js?v=33', './roman.js?v=33', './manifest.json',
  './Icons/icon-192.png', './Icons/icon-512.png', './coeurs.svg',
  './outfit.ttf', './manrope.ttf', './horizon.webp',
  ...Array.from({length:12},(_,i)=>'./chapter-'+i+'.webp')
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
