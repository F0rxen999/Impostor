// Dzięki temu tryb na jednym telefonie działa bez internetu.
// Zawsze najpierw pytamy serwer, czy plik się zmienił (bez zmian odpowiada jednym krótkim "304"),
// więc nowa wersja jest u graczy od razu, a nie po kilku minutach. Kopia z telefonu wchodzi, gdy sieć milczy.
const CACHE = 'impostor-5';
const PATIENCE = 4000;
const FILES = [
  './', 'css/style.css', 'manifest.webmanifest', 'img/icon.svg', 'img/icon-192.png',
  'fonts/bricolage-latin.woff2', 'fonts/bricolage-latin-ext.woff2', 'fonts/gabarito-latin.woff2', 'fonts/gabarito-latin-ext.woff2',
  'vendor/preact-htm.js', 'vendor/uqr.js',
  ...['app', 'art', 'avatars', 'config', 'engine', 'help', 'home', 'icons', 'keyboard', 'motion', 'mqtt', 'net', 'online', 'pairs', 'result', 'room', 'session', 'settings', 'share', 'sky', 'solo', 'sound', 'store', 'ui', 'words'].map((f) => `js/${f}.js`),
];

self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('impostor-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const copy = async () => (await caches.open(CACHE)).match(e.request, { ignoreSearch: true });
  // Czcionki, biblioteki i obrazki prawie się nie zmieniają (a przy zmianie rośnie numer CACHE),
  // więc biorą się prosto z telefonu i nie czekają na sieć. Na słabym zasięgu to kilka zapytań mniej.
  if (/\/(fonts|vendor|img)\//.test(new URL(e.request.url).pathname)) {
    e.respondWith(copy().then((hit) => hit || fetch(e.request)));
    return;
  }
  const fresh = fetch(e.request, { cache: 'no-cache' }).then(async (res) => {
    if (res.ok) { const c = res.clone(); e.waitUntil(caches.open(CACHE).then((cache) => cache.put(e.request, c)).catch(() => {})); }
    return res;
  });
  e.respondWith(new Promise((done, fail) => {
    const late = setTimeout(async () => { const hit = await copy(); if (hit) done(hit); }, PATIENCE);
    fresh.then((res) => { clearTimeout(late); done(res); }, async (err) => { clearTimeout(late); const hit = await copy(); if (hit) done(hit); else fail(err); });
  }));
});
