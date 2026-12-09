// Dzięki temu tryb na jednym telefonie działa bez internetu.
// Najpierw sieć, potem kopia: nowa wersja gry pojawia się od razu po wejściu na stronę.
const CACHE = 'impostor-2';
const FILES = [
  './', 'css/style.css', 'manifest.webmanifest', 'img/icon.svg', 'img/icon-192.png',
  'fonts/rammetto-latin.woff2', 'fonts/rammetto-latin-ext.woff2', 'fonts/gabarito-latin.woff2', 'fonts/gabarito-latin-ext.woff2',
  'vendor/preact-htm.js', 'vendor/uqr.js',
  ...['app', 'art', 'avatars', 'config', 'engine', 'help', 'home', 'icons', 'mqtt', 'net', 'online', 'result', 'room', 'session', 'settings', 'solo', 'sound', 'store', 'ui', 'words'].map((f) => `js/${f}.js`),
];

self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('impostor-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await fetch(e.request);
      if (res.ok) cache.put(e.request, res.clone());
      return res;
    } catch (err) {
      const hit = await cache.match(e.request, { ignoreSearch: true });
      if (hit) return hit;
      throw err;
    }
  })());
});
