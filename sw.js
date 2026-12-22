// Only immutable bundles are served without checking the network.
const pages = 'solicards-pages', files = 'solicards-files', hashed = /^\/[\w-]+\.[a-f0-9]{8}\.(css|js|txt)$|^\/fairy-[a-f0-9]{8}\/fairy-stockfish\.(js|wasm)$|^\/stockfish\/stockfish-[\d.]+-lite-single-[a-f0-9]+\.(js|wasm)$/;
const asset = (path) => hashed.test(path) || /^\/(img|fonts)\//.test(path);
async function save(name,url,response) {
  const cache = await caches.open(name);
  if (name === pages) await cache.delete(url);
  await cache.put(url,response);
  const keys = await cache.keys(), limit = name === pages ? 10 : 120;
  for (const key of keys.slice(0,Math.max(0,keys.length-limit))) await cache.delete(key);
}
self.addEventListener('install',(e) => {
  // The visit record never passes through here: Chrome drops a page's last message when the page goes before this has answered.
  e.addRoutes?.({ condition: { urlPattern: new URLPattern({ pathname: '/api/visit' }) }, source: 'network' });
  e.waitUntil(self.skipWaiting());
});
self.addEventListener('activate',(e) => e.waitUntil(self.clients.claim()));
// The first document and its resources loaded before the worker took control.
self.addEventListener('message',(e) => {
  const { page, assets } = e.data;
  if (!page?.endsWith('/') || new URL(e.source.url).pathname !== page || page.startsWith('/embed/')) return;
  e.waitUntil(Promise.allSettled([...new Set([page,...assets])].map(async (item) => {
    const url = new URL(item,location.origin);
    if (url.origin !== location.origin || (item !== page && !asset(url.pathname))) return;
    const r = await fetch(url);
    if (r.ok && !r.redirected) await save(item === page ? pages : files,url,r);
  })));
});
self.addEventListener('fetch',(e) => {
  const req = e.request, { origin, pathname } = new URL(req.url), page = req.mode === 'navigate';
  if (req.method !== 'GET' || origin !== location.origin || pathname.startsWith('/embed/') || !(page ? pathname.endsWith('/') : asset(pathname))) return;
  const name = page ? pages : files, key = page ? pathname : req.url;
  const cached = () => caches.match(key,{ cacheName: name });
  let write;
  const answer = (async () => {
    if (hashed.test(pathname)) { const hit = await cached().catch(() => null); if (hit) return hit; }
    let r;
    try { r = page ? await fetch(req,{ cache: 'no-cache' }) : await fetch(req); }
    catch {
      const hit = await cached();
      if (hit) return hit;
      if (page && pathname === '/') {
        const keys = await (await caches.open(pages)).keys();
        if (keys.length) return Response.redirect(keys.at(-1).url);
      }
      return Response.error();
    }
    if (r.ok && !r.redirected) write = save(name,key,r.clone());
    return r;
  })();
  e.respondWith(answer); e.waitUntil(answer.then(() => write).catch(() => {}));
});
