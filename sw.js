// Service worker Hall4zik : fonctionnement hors ligne.
// À CHAQUE NOUVELLE VERSION DE L'APPLI, incrémenter CACHE pour que l'appli installée se mette à jour.
const CACHE = 'hall4zik-v2';
const FILES = ['./', 'index.html', 'manifest.json', 'hall4zik-192.png', 'hall4zik-512.png', 'hall4zik-maskable-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  // Page : réseau d'abord (pour recevoir les mises à jour), cache si hors ligne.
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put('index.html', copy)); return r; })
        .catch(() => caches.match('index.html'))
    );
    return;
  }
  // Autres fichiers (icônes, polices) : cache d'abord, puis réseau.
  e.respondWith(
    caches.match(req).then(hit => hit || fetch(req).then(r => {
      if (r.ok && (new URL(req.url).origin === location.origin || req.url.includes('fonts.g'))) {
        const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy));
      }
      return r;
    }))
  );
});
