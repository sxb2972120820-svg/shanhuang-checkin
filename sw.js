const CACHE_NAME = 'shanhuang-cute-v22';
const ASSETS = [
  './',
  './index.html',
  './css/style.css?v=22',
  './css/park.css?v=22',
  './css/journal.css?v=22',
  './css/closet.css?v=22',
  './css/garden.css?v=22',
  './css/coach.css?v=22',
  './css/backup.css?v=22',
  './css/studio.css?v=22',
  './js/park.js',
  './js/tailor.js?v=22',
  './js/palette.js?v=22',
  './js/outfits.js?v=22',
  './js/props.js?v=22',
  './js/recess.js?v=22',
  './js/daydream.js?v=22',
  './js/tricks.js?v=22',
  './js/bunny.js?v=22',
  './js/diary.js?v=22',
  './js/botany.js?v=22',
  './js/garden.js?v=22',
  './js/prints.js?v=22',
  './js/studio.js?v=22',
  './js/journal.js?v=22',
  './js/coach.js?v=22',
  './js/archive.js?v=22',
  './js/backup.js?v=22',
  './js/app.js?v=22',
  './manifest.json',
  './icons/favicon.svg',
  './icons/icon-180.png',
  './icons/icon-512.png',
  './icons/gacha.svg',
  './icons/rabbit-looks.webp',
  './icons/rabbit-tones.webp',
  './icons/park.webp',
  './icons/park-summer.webp',
  './icons/park-autumn.webp',
  './icons/park-winter.webp',
  './icons/stand.webp',
  './icons/rabbit-base.webp'
];

self.addEventListener('install', (event) => {
  // 重新取回整套资源，避免更新时把旧的衣服坐标和新版小兔混进同一份缓存。
  const requests = ASSETS.map(path => new Request(path, { cache: 'reload' }));
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(requests)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k.startsWith('shanhuang-cute-') && k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// 新版本的图片、衣片与动作坐标需要成套使用。安装成功后优先读这一版的静态资源，
// 避免重开时再次等待网络，或在弱网下只换掉其中一部分。网站更新时同步递增版本。
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request);
    if (cached) return cached;
    try {
      return await fetch(request);
    } catch (error) {
      if (request.mode === 'navigate') {
        const home = await cache.match('./index.html');
        if (home) return home;
      }
      return Response.error();
    }
  })());
});
