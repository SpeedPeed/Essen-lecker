// Piatto Service Worker: App & Preise zuerst aus dem Netz (frische Deploys), offline aus dem Cache.
// Rezeptfotos (TheMealDB): einmal geladen bleiben sie im Cache – schnell und auch offline verfügbar.
const CACHE = 'piatto-v5';
const SHELL = ['./', 'index.html', 'styles.css', 'recipes.js', 'data.js', 'planner.js', 'app.js', 'prices.json', 'manifest.webmanifest', 'icon.svg',
  'fonts/inter-latin-wght-normal.woff2', 'fonts/fraunces-latin-wght-normal.woff2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).catch(() => {})); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
const keep = (req, r) => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return r; };
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (u.hostname === 'www.themealdb.com' && u.pathname.startsWith('/images/')) {
    // Bilder kommen ohne CORS („opaque“) – trotzdem cachen, damit sie offline da sind
    e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => {
      if (r.ok || r.type === 'opaque') { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return r;
    })));
    return;
  }
  if (u.origin !== location.origin) return; // Bring!, Links usw. nicht anfassen
  e.respondWith(fetch(e.request).then(r => keep(e.request, r))
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});
