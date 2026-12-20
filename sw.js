const V = '2e872ef2597e', FILES = ['manifest.webmanifest', 'icon.png'];
// 방금 화면을 열며 받은 페이지를 다시 쓴다(두 번 받지 않게). 옛 판이면 새로 받고, 그래도 다르면 저장하지 않는다
const page = async cache => { const r = await fetch('./', {cache}); return r.ok && (await r.clone().text()).includes('content="' + V + '"') ? r : null; };
addEventListener('install', e => e.waitUntil((async () => { const r = await page('default') || await page('reload'); if (!r) throw new Error('새 판을 받지 못함'); const c = await caches.open(V); await c.addAll(FILES.map(f => new Request(f, {cache: 'reload'}))); await c.put('./', r); await skipWaiting(); })()));
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => clients.claim())));
addEventListener('fetch', e => { if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(V).then(c => c.match(e.request.mode === 'navigate' ? './' : e.request)).then(r => r || fetch(e.request))); });
