const engineHashes = {"/stockfish/stockfish-17.1-lite-single-03e3232.js":"1c8265e52fdaef797684b4979b42c5dcfe0350df3e11a87e48e4ec5f86e0ca5c","/stockfish/stockfish-17.1-lite-single-03e3232.wasm":"7ca31bedd166148931a1cc84dbd8dd9cf001744e9994caf23a3c6ff4988d7086","/fairy-2090da95/fairy-stockfish.js":"23f02a72b208b92ee494e949ad75b272d0bd270dd70d86398be4bac441f595be","/fairy-2090da95/fairy-stockfish.wasm":"486ed322595b87289d30b247f1588e6bdaaf8c76d073e1bb0091ce3017e77f32"};
const offlineIndex = {"/offline-games/":{"file":"/offline-offline-games.e2f7c87b.json","hash":"e2f7c87b9e20fe634ba22cd093e3f201dccce16a3a6f4e5bc53438b7f15b37e9","urls":["/hearts/","/dominoes/","/nonogram/","/word-search/","/sudoku/","/tic-tac-toe/","/minesweeper/"]},"/es/juegos-sin-internet/":{"file":"/offline-es.1d6f4b47.json","hash":"1d6f4b470b8912207b1f9ca4bd4d1ebf49a1959faf5a54603e8e8ccb28eee891","urls":["/es/domino/","/es/timbiriche/","/es/parchis/","/es/sopa-de-letras/","/es/sudoku/","/es/tres-en-raya/","/es/buscaminas/"]},"/pt/jogos-offline/":{"file":"/offline-pt.6b690f9f.json","hash":"6b690f9f4df6ee0f2794add728a17d971b1268a07db47e451e237cc3919401fe","urls":["/pt/truco/","/pt/domino/","/pt/jogo-dos-pontinhos/","/pt/caca-palavras/","/pt/sudoku/","/pt/jogo-da-velha/","/pt/campo-minado/"]},"/fr/jeux-hors-ligne/":{"file":"/offline-fr.7d720383.json","hash":"7d720383bc569e2847f84347f342b6700cfb94a14360ea533ed86e2854ecee7e","urls":["/fr/belote/","/fr/jeu-de-dames/","/fr/pipopipette/","/fr/mots-meles/","/fr/sudoku/","/fr/morpion/","/fr/demineur/"]},"/de/offline-spiele/":{"file":"/offline-de.b0ed4d7e.json","hash":"b0ed4d7e5d75b78ec5f5e14f463fa1b254885ba3b3a4bb40fd85725dc681bc32","urls":["/de/muehle/","/de/skat/","/de/kaesekaestchen/","/de/wortsuche/","/de/sudoku/","/de/tic-tac-toe/","/de/minesweeper/"]},"/it/giochi-offline/":{"file":"/offline-it.2e743e8d.json","hash":"2e743e8d34977aa4fa2209cabe8f669774c8e9bedff1ac21e8a276a9e9ec5d07","urls":["/it/scopa/","/it/dama/","/it/punti-e-linee/","/it/cerca-parole/","/it/sudoku/","/it/tris/","/it/campo-minato/"]},"/tr/internetsiz-oyunlar/":{"file":"/offline-tr.d38192e0.json","hash":"d38192e03b1236ec7b678667eee5f0c90c8a18475676b62cbe03e4145b1c4445","urls":["/tr/okey/","/tr/tavla/","/tr/kare-kapmaca/","/tr/kelime-bulmaca/","/tr/sudoku/","/tr/xox/","/tr/mayin-tarlasi/"]},"/ja/offline-game/":{"file":"/offline-ja.f3b24b15.json","hash":"f3b24b1510f01bbf4d186dc3baf94dcc156e3c46b59826b5e757a73870c8f4a9","urls":["/ja/gomoku/","/ja/igo/","/ja/suji-e-puzzle/","/ja/kotoba-sagashi/","/ja/sudoku/","/ja/marubatsu-game/","/ja/minesweeper/"]}};
 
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
 
 
 
const catalogues = typeof offlineIndex==='undefined' ? {} : offlineIndex;
const downloads='solicards-downloads', record='/_saved/index', blob=hash=>'/_saved/'+hash;
const readSet=async cache=>(await (await cache.match(record))?.json()) || {};
const entries=set=>[...new Set([...set.common,...set.selected.flatMap(url=>set.games[url])])];
const hex=async data=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),b=>b.toString(16).padStart(2,'0')).join('');
let queue=Promise.resolve();
function change(job) {
  const run=async()=>{
    const cache=await caches.open(downloads);
    return job(cache,await readSet(cache));
  };
  const task=()=>self.navigator?.locks ? self.navigator.locks.request(downloads,run) : run();
  const result=queue.then(task);
  queue=result.catch(()=>{});
  return result;
}
async function collect(cache,sets) {
  const used=new Set([record]);
  for(const set of Object.values(sets)) for(const path of entries(set)) used.add(blob(set.files[path][1]));
  for(const key of await cache.keys()) if(!used.has(new URL(key.url).pathname)) await cache.delete(key);
}
async function commit(cache,sets) {
  if(Object.keys(sets).length) await cache.put(record,new Response(JSON.stringify(sets)));
  else await cache.delete(record);
  await collect(cache,sets);
}
async function retrieve(path,hash) {
  const response=await fetch(path,{cache:'no-store',redirect:'manual'});
  if(response.status!==200 || response.redirected || response.headers.has('Content-Range') ||
    /\bno-store\b/i.test(response.headers.get('Cache-Control')) || await hex(await response.clone().arrayBuffer())!==hash) throw Error(path);
  return response;
}
const current=new Map();
async function catalogue(root) {
  const {file,hash}=catalogues[root];
  if(!current.has(root)) current.set(root,await (await retrieve(file,hash)).json());
  return current.get(root);
}
async function valid(cache,hash) {
  const response=await cache.match(blob(hash));
  return response && await hex(await response.arrayBuffer())===hash;
}
async function saveSet(cache,sets,root,selected,port) {
  const data=await catalogue(root), next={...data,version:catalogues[root].hash,selected};
  const paths=entries(next);
  let count=0;
  try {
    for(const path of paths) {
      const [,hash]=data.files[path];
      if(!await valid(cache,hash)) {
        const response=await retrieve(path,hash);
        await cache.put(blob(hash),response);
        if(!await valid(cache,hash)) throw Error(path);
      }
      port?.postMessage({progress:++count,total:paths.length});
    }
    const stored=new Set((await cache.keys()).map(key=>new URL(key.url).pathname));
    if(paths.some(path=>!stored.has(blob(next.files[path][1])))) throw Error(root);
    await commit(cache,{...sets,[root]:next});
    for(const url of [root,...selected]) await (await caches.open(pages)).delete(url);
  } catch(error) {
    await collect(cache,await readSet(cache));
    throw error;
  }
}
async function remove(cache,sets,root,urls) {
  const set=sets[root];
  if(!set) return;
  set.selected=set.selected.filter(url=>!urls.includes(url));
  if(!set.selected.length) delete sets[root];
  const recent=await caches.open(pages);
  for(const url of urls) await recent.delete(url);
  await commit(cache,sets);
}
async function inspect(cache,sets,root,previous) {
  const set=sets[root], have=new Set(), ready=[];
  let bytes=0;
  for(const copy of Object.values(sets)) {
    for(const path of entries(copy)) {
      const [size,hash]=copy.files[path];
      if(!have.has(hash) && await valid(cache,hash)) { have.add(hash); bytes+=size; }
    }
  }
  if(set) {
    const ok=path=>have.has(set.files[path][1]);
    if(set.common.every(ok)) for(const url of set.selected) if(set.games[url].every(ok)) ready.push(url);
  }
  let data;
  try { data=await catalogue(root); } catch { data=set || previous; }
  if(!data) throw Error(root);
  const size=paths=>{
    const counted=new Set(have);
    let sum=0;
    for(const path of [...data.common,...paths]) {
      const [length,hash]=data.files[path];
      if(!counted.has(hash)) sum+=length;
      counted.add(hash);
    }
    return sum;
  };
  const upgrade=size((set?.selected || []).flatMap(url=>data.games[url] || []));
  const sizes=Object.fromEntries(Object.entries(data.games).map(([url,list])=>[url,size(list)]));
  return {bytes,ready,sizes,upgrade,total:size(Object.values(data.games).flat()),saved:Object.keys(sets).length>0,update:!!set && set.version!==catalogues[root].hash};
}
async function refresh(cache,sets,root) {
  const set=sets[root], index=catalogues[root];
  if(!set) return;
  const retired=[];
  for(const url of [root,...set.selected]) {
    if(!index || url!==root && !index.urls.includes(url)) retired.push(url);
    else try {
      if(gone(await fetch(url,{method:'HEAD',redirect:'manual',cache:'no-store'}))) retired.push(url);
    } catch {}
  }
  if(retired.length) await remove(cache,sets,root,retired.includes(root) ? [root,...set.selected] : retired);
  if(sets[root] && set.version!==index.hash) await saveSet(cache,sets,root,set.selected);
}
async function reconnect() {
  if(!await caches.has(downloads)) return;
  await change(async(cache,sets)=>{
    for(const root of Object.keys(sets)) {
      await refresh(cache,sets,root).catch(()=>{});
      sets=await readSet(cache);
    }
    await collect(cache,sets);
  });
}
async function action(root,{op,url},port) {
  await change(async(cache,sets)=>{
    let failed=false;
     
     
    const previous=sets[root];
    if(previous?.version===catalogues[root].hash) {
      const {files,games,common}=previous;
      current.set(root,{files,games,common});
    }
    try {
      const selected=previous?.selected || [];
      if(op==='list' || op==='update') await refresh(cache,sets,root);
      if(op==='list') await collect(cache,await readSet(cache));
      if(op==='save') {
        const allowed=catalogues[root].urls;
        if(url && !allowed.includes(url)) throw Error();
        await saveSet(cache,sets,root,url ? [...new Set([...selected,url])] : allowed,port);
      }
      if(op==='remove' && url && selected.includes(url)) await remove(cache,sets,root,[url]);
      if(op==='remove' && !url) {
        const recent=await caches.open(pages);
        for(const set of Object.values(sets)) for(const path of set.selected) await recent.delete(path);
        await commit(cache,{});
      }
    } catch { failed=true; }
    port.postMessage({...await inspect(cache,await readSet(cache),root,previous),failed});
  }).catch(()=>port.postMessage({unavailable:true}));
}
 
 
let reviewOnVisit=true;
async function pinned(path,home=false,referrer='') {
  if(!await caches.has(downloads)) return;
  const cache=await caches.open(downloads), sets=await readSet(cache);
  const from=referrer && new URL(referrer,location.origin).pathname;
  const order=Object.entries(sets);
  if(from) order.sort(([,a],[,b])=>Number(!!b.files[from])-Number(!!a.files[from]));
  for(const [root,set] of order) {
    if(home && path===(root.split('/').length===3 ? '/' : '/'+root.split('/')[1]+'/') && await cache.match(blob(set.files[root][1])))
      return Response.redirect(new URL(root,location.origin));
    if(set.files[path] && entries(set).includes(path)) {
      const hit=await cache.match(blob(set.files[path][1]));
      if(hit) return hit;
    }
  }
}

self.addEventListener('install',(e) => {
  e.waitUntil(self.skipWaiting());
});
 
const gone = r => r.type === 'opaqueredirect' || r.redirected || [301,302,303,307,308].includes(r.status) || r.status === 404 || r.status === 410;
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
self.addEventListener('activate',(e) => e.waitUntil(self.clients.claim().then(weed).then(()=>caches.has && reconnect())));
 
self.addEventListener('message',(e) => {
  if(e.data?.op && e.source?.url) {
    const {origin,pathname}=new URL(e.source.url);
    if(origin!==location.origin) return;
    if(e.data.op==='online') e.waitUntil(reconnect());
    else if(catalogues[pathname] && e.ports[0]) e.waitUntil(action(pathname,e.data,e.ports[0]));
    return;
  }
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
  const extra=/^\/(?:favicon\.svg|languages\.json|[\w.-]+\.webmanifest)$/.test(pathname);
  if (req.method !== 'GET' || origin !== location.origin || !(page ? documentPath(pathname) : asset(pathname) || extra)) return;
  const name = page ? pages : files, key = page ? pathname : req.url;
  const cached = async () => {
    const hit = await caches.match(key,{ cacheName:name });
    if (await usable(pathname,hit)) return hit;
  };
  let write;
  const answer = (async () => {
    if (hashed.test(pathname) && caches.has) {
      const saved=await pinned(pathname).catch(()=>null);
      if(saved) return saved;
    }
    if (hashed.test(pathname)) { const hit = await cached().catch(() => null); if (hit) return hit; }
    let r;
    try { r = page ? await fetch(req,{ cache: 'no-cache' }) : await fetch(req); }
    catch {
      if(page) reviewOnVisit=true;
      if(caches.has) {
        const saved=await pinned(pathname,page,req.referrer).catch(()=>null);
        if(saved) return saved;
      }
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
      const hit = caches.has && await pinned(pathname,false,req.referrer).catch(() => null) || await cached().catch(() => null);
      if (hit) return hit;
    }
    if (page && gone(r)) write = (async()=>{
      await (await caches.open(pages)).delete(key);
      if(caches.has && await caches.has(downloads)) await change(async(cache,sets)=>{
        for(const [root,set] of Object.entries(sets)) if(root===key || set.selected.includes(key))
          await remove(cache,sets,root,root===key ? [root,...set.selected] : [key]);
      });
    })();
    else if (r.ok && !r.redirected && !extra) {
      const copy=r.clone();
      write=(async()=>{
        if(page && caches.has) {
          const check=reviewOnVisit && !catalogues[pathname];
          reviewOnVisit=false;
          if(check) await reconnect().catch(()=>{});
          if(await pinned(pathname)) return;
        }
        await save(name,key,copy);
      })();
     
    if (page && retryWeed && r.status<500) write = Promise.allSettled([write,weed()]);
    }
    return r;
  })();
  e.respondWith(answer); e.waitUntil(answer.then(() => write).catch(() => {}));
});
