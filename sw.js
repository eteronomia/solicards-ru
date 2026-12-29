const engineHashes = {"/stockfish/stockfish-17.1-lite-single-03e3232.js":"1c8265e52fdaef797684b4979b42c5dcfe0350df3e11a87e48e4ec5f86e0ca5c","/stockfish/stockfish-17.1-lite-single-03e3232.wasm":"7ca31bedd166148931a1cc84dbd8dd9cf001744e9994caf23a3c6ff4988d7086","/fairy-2090da95/fairy-stockfish.js":"23f02a72b208b92ee494e949ad75b272d0bd270dd70d86398be4bac441f595be","/fairy-2090da95/fairy-stockfish.wasm":"486ed322595b87289d30b247f1588e6bdaaf8c76d073e1bb0091ce3017e77f32"};
 
const pages = 'solicards-pages', files = 'solicards-files', hashed = /^\/[\w-]+\.[a-f0-9]{8}\.(css|js|txt)$|^\/fairy-[a-f0-9]{8}\/fairy-stockfish\.(js|wasm)$|^\/stockfish\/stockfish-[\d.]+-lite-single-[a-f0-9]+\.(js|wasm)$/;
const asset = (path) => hashed.test(path) || /^\/(img|fonts)\//.test(path);
const documentPath = path => path.endsWith('/') && !/^\/(api|embed)\//.test(path);
const types = {js:['text/javascript','application/javascript'],css:['text/css'],txt:['text/plain'],
  wasm:['application/wasm'],woff2:['font/woff2'],svg:['image/svg+xml'],webp:['image/webp'],jpg:['image/jpeg'],png:['image/png']};
async function usable(path,r) {
  if (!r || r.status!==200 || r.redirected || r.headers.has('Content-Range') ||
      /\bno-store\b/i.test(r.headers.get('Cache-Control'))) return false;
  const type = r.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase();
  if (documentPath(path)) return type==='text/html' && (await r.clone().text()).trimEnd().endsWith('</html>');
  if (!types[path.split('.').pop()]?.includes(type)) return false;
  if (!hashed.test(path)) return true;
   
  const expected = path.match(/^\/[\w-]+\.([a-f0-9]{8})\.(?:css|js|txt)$/)?.[1] || engineHashes[path];
  if (!expected) return false;
  const digest = await crypto.subtle.digest('SHA-256',await r.clone().arrayBuffer());
  return Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('').startsWith(expected);
}
async function save(name,url,response) {
  if (!await usable(new URL(url,location.origin).pathname,response)) return;
  const cache = await caches.open(name);
   
   
   
   
  await cache.put(String(url).split('#')[0],response);
  const keys = await cache.keys(), limit = name === pages ? 10 : 120;
  if (keys.length <= limit) return;
  let candidates = keys;
  if (name === files) {
    const saved = await (await caches.open(pages)).matchAll();
    const html = (await Promise.all(saved.map(r => r.text()))).join('\n');
    candidates = keys.filter(key => !html.includes(new URL(key.url).pathname));
  }
  for (const key of candidates.slice(0,keys.length-limit)) await cache.delete(key);
}
self.addEventListener('install',(e) => {
  e.waitUntil(self.skipWaiting());
});
 
const gone = r => r.type === 'opaqueredirect' || r.redirected || r.status === 404 || r.status === 410;
let retryWeed = false;
async function weed() {
  retryWeed = false;
  const cache = await caches.open(pages);
  await Promise.allSettled((await cache.keys()).map(async (key) => {
    try {
      const result = await fetch(key.url,{ method:'HEAD', redirect:'manual', cache:'no-cache' });
      if (gone(result)) await cache.delete(key);
      else if (result.status>=500) retryWeed = true;
    } catch { retryWeed = true; }
  }));
}
self.addEventListener('activate',(e) => e.waitUntil(self.clients.claim().then(weed)));
 
self.addEventListener('message',(e) => {
  const { page, assets } = e.data || {};
  if (typeof page!=='string' || !documentPath(page) || !Array.isArray(assets) || !e.source?.url) return;
  const source = new URL(e.source.url);
  if (source.origin!==location.origin || source.pathname!==page) return;
  e.waitUntil(Promise.allSettled([...new Set([page,...assets])].map(async (item) => {
    const url = new URL(item,location.origin);
    if (url.origin !== location.origin || (item !== page && !asset(url.pathname))) return;
    const r = await fetch(url);
    await save(item === page ? pages : files,url,r);
  })));
});
self.addEventListener('fetch',(e) => {
  const req = e.request, { origin, pathname } = new URL(req.url), page = req.mode === 'navigate';
  if (req.method !== 'GET' || origin !== location.origin || !(page ? documentPath(pathname) : asset(pathname))) return;
  const name = page ? pages : files, key = page ? pathname : req.url;
  const cached = async () => {
    const hit = await caches.match(key,{ cacheName:name });
    if (await usable(pathname,hit)) return hit;
  };
  let write;
  const answer = (async () => {
    if (hashed.test(pathname)) { const hit = await cached().catch(() => null); if (hit) return hit; }
    let r;
    try { r = page ? await fetch(req,{ cache: 'no-cache' }) : await fetch(req); }
    catch {
      const hit = await cached();
      if (hit) return hit;
      if (page && (pathname === '/' || /^\/[a-z]{2,3}(?:-[a-z]+)?\/$/.test(pathname))) {
        const keys = await (await caches.open(pages)).keys();
        for (const key of keys.reverse()) {
          const url = new URL(key.url);
          if (url.origin===location.origin && url.pathname!=='/' && documentPath(url.pathname) &&
              await usable(url.pathname,await caches.match(key,{cacheName:pages}))) return Response.redirect(key.url);
        }
      }
      return Response.error();
    }
    if (r.status >= 500) {
      const hit = await cached().catch(() => null);
      if (hit) return hit;
    }
    if (page && gone(r)) write = caches.open(pages).then(cache => cache.delete(key));
    else if (r.ok && !r.redirected) write = save(name,key,r.clone());
     
    if (page && retryWeed && r.status<500) write = Promise.allSettled([write,weed()]);
    return r;
  })();
  e.respondWith(answer); e.waitUntil(answer.then(() => write).catch(() => {}));
});
