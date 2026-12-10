// Service Worker: 缓存所有静态资源，加速二次加载
const CACHE_NAME = 'pokemon-battle-v3';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './css/common.css',
  './css/mode.css',
  './css/select.css',
  './css/battle.css',
  './css/challenge.css',
  './css/showcase.css',
  './css/lottery.css',
  './js/data/typechart.js',
  './js/data/moves.js',
  './js/data/pokemon.js',
  './js/data/game-data.js',
  './js/core/damage.js',
  './js/core/ai.js',
  './js/core/battle.js',
  './js/core/challenge-mode.js',
  './js/core/controller.js',
  './js/audio.js',
  './js/pokemon-bgm.js',
  './js/sync.js',
  './js/ui/animator.js',
  './js/ui/sprite-animator.js',
  './js/ui/move-effects.js',
  './js/ui/battle-ui.js',
  './js/ui/select-ui.js',
  './js/ui/challenge-ui.js',
  './js/ui/team-showcase-ui.js',
  './js/ui/evolution-animation.js',
  './js/ui/lottery-ui.js',
  './js/ui/mode-ui.js',
  './js/main.js',
  './assets/pmd/sprites.json',
];

// install: 预缓存核心文件
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS_TO_CACHE))
  );
  self.skipWaiting();
});

// activate: 清理旧缓存
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// fetch: 缓存优先，缓存未命中时从网络获取并缓存
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;

  e.respondWith(
    caches.match(req).then(cached => {
      if (cached) return cached;
      return fetch(req).then(resp => {
        // 只缓存同源的成功响应
        if (resp.ok && resp.type === 'basic') {
          const clone = resp.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(req, clone));
        }
        return resp;
      }).catch(() => cached);
    })
  );
});
