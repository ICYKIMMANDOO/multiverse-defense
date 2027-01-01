// 매직넘버 — 앱으로 깔기: 항상 새 버전을 먼저 받고, 인터넷이 끊겼을 때만 저장해 둔 파일로 연다. 이 폴더(baseball/)만 맡는다
const C = 'magicnumber-v1', HOME = new URL('./', self.registration.scope).href;
const FONT = /^https:\/\/fonts\.(googleapis|gstatic)\.com\//;
const put = async (k, r) => { const c = await caches.open(C); await c.put(k, r); };
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(C), r = await fetch(HOME, { cache: 'no-cache' }); if (!r.ok) throw Error('index');
  const h = await r.clone().text(), L = [...h.matchAll(/(?:src|href)="([^":]+\.(?:js|css|png|webmanifest))"/g)].map(m => new URL(m[1], HOME).href);
  await c.addAll([...new Set([...L, new URL('icon-512.png', HOME).href])].map(u => new Request(u, { cache: 'no-cache' }))); await c.put(HOME, r);
  for (const m of h.matchAll(/href="(https:\/\/fonts\.googleapis\.com[^"]+)"/g)) { const u = m[1].replace(/&amp;/g, '&'); try { const f = await fetch(u); if (f.ok) await c.put(u, f); } catch {} }
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request, u = r.url.split('#')[0]; if (r.method !== 'GET') return;
  const font = FONT.test(u); if (!font && !u.startsWith(HOME)) return;
  const key = r.mode === 'navigate' ? HOME : u.split(font ? '#' : '?')[0], old = async () => (await caches.open(C)).match(key);
  e.respondWith((async () => {
    if (font && u.includes('gstatic')) { const m = await old(); if (m) return m; }
    try {
      const n = await (r.mode === 'navigate' ? fetch(u, { cache: 'no-cache' }) : font ? fetch(u) : fetch(r));
      if (n.ok) { e.waitUntil(put(key, n.clone()).catch(() => {})); return n; } // 저장 공간이 모자라도 게임은 그대로 열린다
      return (n.status >= 500 && await old()) || n;
    } catch { return (await old()) || Response.error(); }
  })());
});
