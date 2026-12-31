// Service Worker: 预缓存所有资源，支持完全离线运行
const CACHE_NAME = 'pokemon-battle-v135';

// 核心 JS/CSS（必须先缓存）
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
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
  './js/ui/elite-reward-ui.js',
  './js/ui/mode-ui.js',
  './js/main.js',
  './assets/pmd/sprites.json',
  './assets/bg/pokeball-icon-192.png',
  './assets/bg/pokeball-icon-512.png',
  // BGM 音频文件（预缓存确保离线可播放）
  './assets/bgm/battle-gsc.m4a',
  './assets/bgm/battle-wild-frlg.m4a',
  './assets/bgm/battle-trainer-frlg.m4a',
  './assets/bgm/select-cerulean.m4a',
  './assets/bgm/ending-gen1.m4a',
  './assets/bgm/opening-yellow.m4a',
  './assets/bgm/victory-trainer.m4a',
  './assets/bgm/defeat-challenge.m4a',
];

// install: 预缓存核心文件 + 通知客户端缓存进度
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE_NAME).then(async cache => {
      // 核心文件逐个缓存（addAll 一旦有一个失败就全部回滚）
      for (const url of CORE_ASSETS) {
        try { await cache.add(url); } catch {}
      }
      // 通知客户端可以开始缓存图片/音频了
      const clients = await self.clients.matchAll();
      clients.forEach(c => c.postMessage({ type: 'sw-core-cached' }));
      // 通知客户端有新版本
      clients.forEach(c => c.postMessage({ type: 'sw-new-version', version: CACHE_NAME }));
    })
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

// fetch: 代码文件网络优先（保证更新及时生效），静态资源缓存优先（离线可用）
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // 只处理同源请求
  if (url.origin !== self.location.origin) return;

  // SW 脚本自身：必须网络优先（否则新版本装不上）
  if (url.pathname.endsWith('/sw.js')) {
    e.respondWith(fetch(req, { cache: 'no-store' }).catch(() => caches.match(req)));
    return;
  }

  // 代码/文档类：网络优先，失败回退缓存
  const isCode = /\.(js|css|html|json)$/i.test(url.pathname) || url.pathname === '/' || url.pathname.endsWith('/');
  if (isCode) {
    e.respondWith(
      fetch(req, { cache: 'no-store' }).then(resp => {
        if (resp && resp.ok && resp.type === 'basic') {
          const clone = resp.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(req, clone));
        }
        return resp;
      }).catch(() => caches.match(req).then(cached => cached || caches.match('./index.html')))
    );
    return;
  }

  // 静态资源（图片/音频）：缓存优先，未命中再走网络
  // 音频文件需确保 Content-Type 正确，否则浏览器无法解码
  e.respondWith(
    caches.match(req).then(cached => {
      if (cached) {
        // 确保 .m4a 响应有正确的 Content-Type
        if (url.pathname.endsWith('.m4a') && (!cached.headers.get('Content-Type') || !cached.headers.get('Content-Type').includes('audio'))) {
          // 缓存中的响应类型不正确，重新从网络获取
          return fetch(req).then(resp => {
            if (resp.ok && resp.type === 'basic') {
              const clone = resp.clone();
              caches.open(CACHE_NAME).then(cache => cache.put(req, clone));
            }
            return resp;
          }).catch(() => cached);
        }
        return cached;
      }
      return fetch(req).then(resp => {
        // 只缓存同源的成功响应
        if (resp.ok && resp.type === 'basic') {
          const clone = resp.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(req, clone));
        }
        return resp;
      }).catch(() => cached)
    })
  );
});

// 接收客户端消息：批量缓存指定URL列表
self.addEventListener('message', e => {
  if (e.data && e.data.type === 'cache-resources' && Array.isArray(e.data.urls)) {
    caches.open(CACHE_NAME).then(async cache => {
      let cached = 0;
      const total = e.data.urls.length;
      const client = e.source;
      for (const url of e.data.urls) {
        try {
          await cache.add(url);
          cached++;
        } catch {}
        // 每缓存5个发一次进度
        if (cached % 5 === 0 || cached === total) {
          if (client) client.postMessage({ type: 'sw-cache-progress', cached, total });
        }
      }
      if (client) client.postMessage({ type: 'sw-cache-done', cached, total });
    });
  }
});
