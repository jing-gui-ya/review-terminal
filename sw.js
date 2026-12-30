// 复习终端 离线缓存 Service Worker（网络优先，离线回退缓存）
const CACHE = 'review-terminal-v5';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './vendor/katex.min.js', './vendor/mhchem.min.js', './vendor/smiles-drawer.min.js', './icon-192.png', './icon-512.png', './icon-180.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  // 网络优先：在线拿到最新版并回填缓存；离线回退到缓存，保证断网也能打开
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((cache) => cache.put(event.request, copy));
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});
