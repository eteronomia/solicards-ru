 
(() => {
  function method(target,name,value) {
    if (!target[name]) Object.defineProperty(target,name,{value,writable:true,configurable:true});
  }
  function at(index) {
    const n=Math.trunc(index)||0, i=n<0 ? this.length+n : n;
    if (i>=0 && i<this.length) return this[i];
  }
  for (const prototype of [Array.prototype,String.prototype,Object.getPrototypeOf(Uint8Array.prototype)]) {
    method(prototype,'at',at);
    if (prototype===String.prototype) continue;
    method(prototype,'findLastIndex',function(test,that) {
      for (let i=this.length-1;i>=0;i--) if (test.call(that,this[i],i,this)) return i;
      return -1;
    });
    method(prototype,'findLast',function(test,that) {
      const i=this.findLastIndex(test,that);
      if (i>=0) return this[i];
    });
  }
  method(String.prototype,'replaceAll',function(find,put) {
    return this.replace(find instanceof RegExp ? find : new RegExp(String(find).replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'g'),put);
  });
  if (globalThis.Element) {
    for (const prototype of [Element.prototype,Document.prototype,DocumentFragment.prototype]) method(prototype,'replaceChildren',function(...nodes) {
      while (this.lastChild) this.removeChild(this.lastChild);
      this.append(...nodes);
    });
    method(Element.prototype,'getAnimations',()=>[]);
  }
  if (typeof Intl!=='undefined' && !Intl.Segmenter) Intl.Segmenter=class { segment(text) { return [...text].map(segment=>({segment})); } };
  method(Object,'hasOwn',(o,k)=>Object.prototype.hasOwnProperty.call(o,k));
   
  method(globalThis,'structuredClone',value=>{
    const copies=new Map();
    function copy(x) {
      if (!x || typeof x!=='object') return x;
      if (copies.has(x)) return copies.get(x);
      if (ArrayBuffer.isView(x) || x instanceof ArrayBuffer) return x.slice();
      const out=Array.isArray(x)?new Array(x.length):{};
      copies.set(x,out);
      for (const k of Object.keys(x)) out[k]=copy(x[k]);
      return out;
    }
    return copy(value);
  });
})();
 
function path(node) {
  const moves = [];
  for (; node.prev; node = node.prev) moves.push(node.move);
  return moves.reverse();
}

 
 
function spider(P, past, { TAB, s, r }, expired) {
  const columns = new Map(), card = c => Math.sign(c) * (s(c) * 13 + r(c));
  function column(a) {
    const key = String.fromCharCode(...a);
    if (columns.has(key)) return columns.get(key);
    let i = a.length - 1, hidden = 0, breaks = 0, mixed = 0;
    while (i > 0 && a[i-1] === a[i]+1 && r(a[i]) !== 13) i--;
    if (a.length - i === 13) return cut(a, i);
    for (let k = 0; k < a.length; k++) {
      if (a[k] < 0) hidden++;
      else if (!k || a[k-1] < 0 || r(a[k-1]) !== r(a[k])+1) breaks++;
      else if (a[k-1] !== a[k]+1) mixed++;
    }
     
     
    const value = -hidden*18 - breaks*14 - mixed*11 - a.length + (a.length ? 0 : 22);
    const col = { a, i, value, top:a.at(-1), id:columns.size+1 };
    columns.set(key, col);
    return col;
  }
  function cut(a, i) {
    const b = a.slice(0, i);
    if (b.at(-1) < 0) b.push(-b.pop());
    return column(b);
  }
  const table = p => TAB.map(t => column(p[t].map(card)));
  const stock = P.stock.map(c => -card(c));
   
  const key = (cols, left) => {
    const ids = cols.map(c => c.id);
    if (!left) ids.sort((x,y)=>x-y);
    return ids.every(id=>id<65535) ? String.fromCharCode(left,...ids) : [left,...ids].join();
  };
   
   
  const old = new Set(past.map(p => key(table(p), p.stock.length)));
  const prior = past.length && table(past.at(-1));
  const root = { cols:table(P), left:stock.length };
  root.value = root.cols.reduce((v,c) => v+c.value, -root.left*12);
  let best = root;
  for (const width of [4, 16, 64, 256]) {
    const seen = new Set([key(root.cols,root.left)]);
    let beam = [root], stalled = 0, high = -Infinity;
    for (let depth = 1; beam.length && depth <= 260 && stalled < 26; depth++) {
      const next = [];
      for (const prev of beam) {
        if (expired()) return path(best);
        const { cols, left } = prev;
        const before = prev.prev?.cols || prior;
        function add(b, n, move, back) {
          const k = key(b,n);
          if (seen.has(k)) return;
          seen.add(k);
          const value = b.reduce((v,c) => v+c.value, -n*12);
          const node = { cols:b, left:n, move, prev, value, stale:prev.stale || back || old.has(k) };
          next.push(node);
          if (value > best.value && !node.stale) best = node;
        }
        let gap = -1;
        for (let j = 0; j < 10; j++) {
          const dest = cols[j];
          if (!dest.top) { if (gap >= 0 && !left) continue; gap = j; }
          for (let k = 0; k < 10; k++) {
            const { a, i, top } = cols[k];
            if (j === k || !top) continue;
             
            const start = dest.top ? a.length - (r(dest.top)-r(top)) : i || (left && a.length > 1 ? 1 : 0);
            if (start < i || start >= a.length || (!dest.top && !start)) continue;
             
             
            const back = before && before[k].a.length === start && before[j].a.length === dest.a.length + a.length - start;
            if (back && prev !== root) continue;
            if (dest.top && start > i && a[start]+1 !== dest.top) continue;
            if (dest.top && start === i && start && a[start-1] === dest.top) continue;
            const b = cols.slice();
            b[k] = cut(a,start);
            b[j] = column(dest.a.concat(a.slice(start)));
            add(b,left,[TAB[k],start,TAB[j]],back);
          }
        }
         
        if (gap < 0 && left) {
          const dealt = cols.map((c,j) => j < left ? column(c.a.concat(stock[left-1-j])) : c);
          add(dealt,Math.max(0,left-10),['stock']);
        }
      }
      next.sort((a,b) => b.value-a.value);
      if (!next.length) break;
      if (!next[0].left && next[0].cols.every(c => !c.top)) return path(next[0]);
      if (next[0].value > high) { high = next[0].value; stalled = 0; } else stalled++;
      beam = next.slice(0,width);
       
      const rows = new Set(beam.map(b => b.left));
      for (const b of next) if (!rows.has(b.left)) { beam.push(b); rows.add(b.left); }
    }
  }
  return path(best);
}

 
 
function lookBack(data) {
  const {cfg, level, past, ms, rise} = data;
  const start = performance.now(), until = start+ms, a = solitaire(cfg,level), all = past.map(p => JSON.parse(p));
   
  let left = -1, way;
  for (const t of trails(data,a)) { const [i,,rest] = leaves(a,cfg.game,all,t,rise); if (i > left) { left = i; way = rest; } }
  if (left >= 0) postMessage({soon:true,at:left});
  let seed = 7;
  const dice = () => { seed = (Math.imul(seed,1664525)+1013904223) >>> 0; return seed >>> 8; };
  function wins(i, share) {
    if (i <= left) return true;
    const end = Math.min(until, performance.now()+share), expired = () => performance.now() >= end;
    const proof = line => { line = line?.length && walk(a,all[i],line,rise); if (line) way = line; return !!line; };
    if (cfg.game === 'klondike' || cfg.game === 'yukon') {
      const half = performance.now()+share/2;  
      do { a.use(copy(all[i])); if (proof(a.plain(8,dice))) return true; } while (performance.now() < Math.min(end, half));
    } else if (a.more) {
      const line = a.more.solve(copy(all[i]),12);
      if (line) return proof(line);
    }
    const P = copy(all[i]);
    a.use(P);
    return proof(cfg.game === 'spider' ? spider(P,[],a,expired) : searchCards(P,[],a,cfg.game,level,expired));
  }
  let bad = all.length, good = -1;
  for (let step = 1; bad > 0 && performance.now() < until; step *= 2) {
    const i = Math.max(0, all.length-step);
    if (wins(i, ms/9)) { good = i; break; }
    bad = i;
  }
  if (good < 0) good = left;
  if (good < 0) return null;
  while (bad-good > 1 && performance.now() < until) {
    const i = (bad+good) >> 1;
    if (wins(i, ms/9)) good = i; else bad = i;
  }
  return {at:good,way};
}

 
 
function dailyLine(day,P,a,level,expired) {
  const index = Math.floor(Date.parse(day)/86400000), n = a.bank.length;
  const start = a.shuffle(String(a.bank[(index%n+n)%n]));
  const columns = {};
  for (const t of a.TAB) {
    columns[t] = a.TAB.find(p=>P[p].length===start[t].length && start[t].every((c,i)=>P[p][i]===c));
    if (!columns[t]) return;
  }
  return searchCards(start,[],a,'freecell',level,expired).map(([p,i,to])=>[columns[p] || p,i,columns[to] || to]);
}

 
const copy = p => JSON.parse(JSON.stringify(p));
const face = (a, c) => Math.sign(c)*(a.s(c)*13+a.r(c));
 
 
function tableKey(p, a, game) {
  const text = t => p[t].map(c => face(a,c)).join();
  const fixed = a.Q.length || ['golf','addiction','clock'].includes(game) || ['spider','scorpion','easthaven','acesup'].includes(game) && p.stock.length;
  const group = (names, loose) => { const all = names.map(text); return (loose ? all.sort() : all).join('|'); };
  return [group(a.TAB,!fixed), group(a.CELL,true), group(a.FND,game !== 'crescent'), group(a.Q),
    ...['stock','waste','reserve'].map(t => p[t] ? text(t) : '')].join(';');
}
 
const walk = (a, from, line, rise, part) => { a.use(from); return a.replayed(line,rise,part); };
 
const paths = new Map();
function trail(a, game, level, {from, way}, rise) {
  const id = [game,level,rise,JSON.stringify(from),JSON.stringify(way)].join();
  if (paths.has(id)) return paths.get(id);
  const line = walk(a,from,way,rise);
  if (!line) return null;
  const p = copy(from), keys = [], cards = [];
  a.use(p);
  for (const m of line) {
    keys.push(tableKey(p,a,game));
    cards.push(m[2] ? [p[m[0]][m[1]],p[m[2]].at(-1)] : []);
    a.step(m);
  }
  paths.set(id,{from, line, keys, cards});
  return paths.get(id);
}
 
 
const twice = make => { for (let n = 0; n < 2; n++) try { const t = make(); if (t) return t; } catch {   } return null; };
 
function trails(data, a) {
  const {cfg:{game}, level, known = [], rise} = data;
  const list = known.map(({from,way}) => twice(() => trail(a,game,level,{from:JSON.parse(from),way},rise))).reverse();
  if (data.ways) list.push(twice(() => {
    if (!self.WAYS?.[game+level]) importScripts(data.ways);
    const {name,from,base,column} = a.dressed(data.no,data.day), way = unfold(a,base,self.WAYS[game+level][name]);
    return trail(a,game,level,{from, way:way.map(([p,i,to]) => to ? [column[p] || p,i,column[to] || to] : [p])},rise);
  }));
  return list.filter(Boolean);
}
 
function unfold(a, from, signs) {
  const way = [];
  a.use(copy(from));
  for (const sign of signs) { const k = sign.charCodeAt(0), m = a.moves()[k < 127 ? k-35 : k-69]; if (!m) break; way.push(m); a.step(m); }
  return way;
}
 
function along(a, game, P, t, rise) {
  const key = tableKey(P,a,game);
  for (let at = t.keys.lastIndexOf(key); at >= 0; at = at ? t.keys.lastIndexOf(key,at-1) : -1) {
    const q = copy(t.from), name = {}, text = (p,x) => p[x].map(c => face(a,c)).join();
    a.use(q);
    for (const m of t.line.slice(0,at)) a.step(m);
     
    for (const group of [a.TAB,a.CELL,a.FND]) {
      const free = group.filter(x => text(q,x) !== text(P,x));
      for (const x of group) name[x] = free.includes(x) ? free.find(y => !Object.values(name).includes(y) && text(P,y) === text(q,x)) : x;
    }
    const line = walk(a,P,t.line.slice(at).map(([p,i,to]) => to ? [name[p] || p,i,name[to] || to] : [p]),rise);
    if (line) return line;
  }
  return null;
}
 
function leaves(a, game, all, t, rise) {
  for (let i = all.length-1; i >= 0; i--) {
    const at = t.keys.lastIndexOf(tableKey(all[i],a,game)), rest = at >= 0 && along(a,game,all[i],t,rise);
    if (rest) return [i,at,rest];
  }
  return [-1,-1];
}
 
function mend(a, P, t, at, rise) {
  const p = copy(P), line = [], piles = [...a.TAB,...a.CELL,'waste','reserve',...a.FND].filter(x => p[x]);
  const find = c => { for (const x of piles) { const i = p[x].indexOf(c); if (i >= 0) return [x,i]; } };
  const play = m => { if (!a.step(m)) return false; line.push(m); if (rise) line.push(...a.settle(m)); return true; };
  a.use(p);
  for (const [k,m] of [...t.line.entries()].slice(at)) {
    const [c,onto] = t.cards[k];
    if (!m[2]) { if (m[0] !== 'stock' || !p.waste) play(m); continue; }
    let spot = find(c);
    for (let n = p.waste ? p.stock.length+p.waste.length+2 : 0; n && (!spot || spot[0] === 'waste' && spot[1] < p.waste.length-1) && play(['stock']); n--) spot = find(c);
    if (!spot || spot[0][0] === 'f' && m[2][0] === 'f') continue;
    const group = m[2][0] === 'f' ? a.FND : onto ? [find(onto)?.[0]] : (m[2][0] === 'c' ? a.CELL : a.TAB).filter(x => !p[x].length);
    group.some(to => to && play([...spot,to]));
  }
  line.push(...a.homeward());
  return a.gone() ? line : null;
}
 
 
function back(a, game, P, t, at, rise, steps) {
  const goal = t.keys.lastIndexOf.bind(t.keys), under = p => { const m = new Map(); for (const x of [...a.TAB,...a.CELL,...a.FND,'reserve','waste']) p[x]?.forEach((c,i,col) => m.set(Math.abs(c),i ? Math.abs(col[i-1]) : x[0])); return m; };
  const there = copy(t.from);
  a.use(there);
  for (const m of t.line.slice(0,at)) a.step(m);
  const place = under(there), apart = p => { let n = 0; for (const [c,b] of under(p)) if (place.get(c) !== b) n++; return n; };
  const start = tableKey(P,a,game), seen = new Set([start]), open = [[{p:P}]];
  for (let n = 0, low = 0; n < steps && low < open.length;) {
    const node = open[low]?.shift();
    if (!node) { low++; continue; }
    n++;
    a.use(node.p);
    for (const move of a.moves()) {
      if (move[0] === 'joker') continue;
      const p = {...node.p};
      for (const x in p) if (Array.isArray(p[x])) p[x] = p[x].slice();
      a.use(p); a.step(move); if (rise) a.settle(move);
      const key = tableKey(p,a,game);
      if (seen.has(key)) continue;
      seen.add(key);
      const next = {p, prev:node, move};
      if (goal(key) >= 0) {
        const line = walk(a,P,path(next),rise,true), q = copy(P);
        a.use(q);
        for (const m of line) a.step(m);
        const rest = along(a,game,q,t,rise);
        if (rest) return [...line,...rest];
      }
      const far = apart(p)+(node.depth = node.depth || 0);
      next.depth = node.depth+1;
      (open[far] || (open[far] = [])).push(next);
      if (far < low) low = far;
    }
  }
  return null;
}

 
const BACK = 200, STEPS = { spider1:2500, spider2:1500, spider3:600, crescent:200, golf:60000, tripeaks:60000, pyramid:60000 };
 
 
 
function searchHints(data) {
  const { cfg, level, P, past, grid, rise = false, steps = STEPS[cfg?.game+level] || STEPS[cfg?.game] || 1000 } = data;
  if (grid) {
    const proof = P.proof.length && Mahjong.solve(grid,P.tiles,P.proof);
    return (proof || Mahjong.solve(grid,P.tiles,null,5000) || []).map(([i,j]) => i<j ? [i,j] : [j,i]);
  }
  const a = solitaire(cfg,level), game = cfg.game, all = past.map(p => JSON.parse(p)), ways = trails(data,a);
  for (const t of ways) { const line = twice(() => along(a,game,P,t,rise)); if (line) return line; }
  if (!a.Q.length && game !== 'golf') for (const t of ways) {
    const [,at] = leaves(a,game,all,t,rise), line = at >= 0 && (mend(a,P,t,at,rise) || back(a,game,P,t,at,rise,BACK));
    if (line) return line;
  }
  let left = steps;
   
  const kept = data.day && !all.length && game === 'freecell' && dailyLine(data.day,P,a,level,() => --left < 0);
  if (kept?.length) { const line = walk(a,P,kept,rise); if (line) return line; left = steps; }
  const line = seek(P,all,a,game,level,() => --left < 0,steps);
  return line.length && walk(a,P,line,rise) || walk(a,P,line,rise,true);
}
function seek(P, past, a, game, level, expired, steps) {
  a.use(copy(P));
  const way = a.through(steps);  
  if (way) return way;
  if (a.Q.length || game === 'golf') return P.jok.length && clearTable(copy(P),a,game,level,expired,new Map()) || clearTable(copy(P),a,game,level,expired);
  if (game === 'spider') return spider(P,past,a,expired);
  return searchCards(P,past,a,game,level,expired);
}

 
 
 
function clearTable(P, a, game, level, expired, proof) {
  const { TAB, Q, SPOT, KING, r } = a;
  const pyr = game === 'pyramid', golf = game === 'golf', names = golf ? TAB : Q;
  const covers = SPOT.map(([x,y]) => SPOT.reduce((m,[u,v],j) =>
    v === y+1 && Math.abs(x-u) === .5 ? m | (1<<j) : m,0));
  const unit = names.map((_,i) => golf ? 6**i : 1<<i);
  const code = p => names.reduce((m,t,i) => m+p[t].length*unit[i],0);
  const height = names.map(t => P[t].length);
  const stock = P.stock.map(Math.abs), waste = P.waste.slice(), path = [], seen = proof || new Map();
   
  let jokers = proof ? P.jok?.length || 0 : 0;
  const key = table => pyr ? (table*4+jokers)+'|'+stock.join()+'|'+waste.join() : ((table*4+jokers)*14+r(waste.at(-1)))*32+stock.length;
   
  let stop = false, best = [], least = Infinity;
  function visit(table, remaining, passes) {
    if (!table) return true;
    if (!proof && remaining < least) { least = remaining; best = path.slice(); }
    if (expired()) { stop = true; return false; }
    const k = key(table);
    if (seen.get(k) <= passes) return false;
    seen.set(k,passes);
    const open = r(waste.at(-1)), free = [];
    let target = -1;
    for (let i=0; i<names.length; i++) {
      if (!height[i] || (!golf && (table & covers[i]))) continue;
       
      if (jokers && (target < 0 || height[i] > height[target])) target = i;
      const t = names[i], c = P[t][height[i]-1], rank = r(c);
      if (pyr) {
        if (rank === KING) {
          height[i]--; path.push([t,0,'out']);
          const ok = visit(table-unit[i],remaining-1,passes);
          if (ok || stop) return ok;
          height[i]++; path.pop();
          if (!jokers) return false;
          continue;
        }
        for (const j of free) if (rank+r(P[names[j]][0]) === KING) {
          height[i]--; height[j]--; path.push([t,0,names[j]]);
          const ok = visit(table-unit[i]-unit[j],remaining-2,passes);
          if (ok || stop) return ok;
          height[i]++; height[j]++; path.pop();
        }
        free.push(i);
        if (rank+open !== KING) continue;
      } else {
        const d = Math.abs(rank-open);
        if ((level === 3 && open === 13) || (d !== 1 && !(d === 12 && level === 1))) continue;  
      }
      const old = pyr ? waste.pop() : waste.push(c);
      path.push([t,--height[i],'waste']);
      const ok = visit(table-unit[i],remaining-1,passes);
      if (ok || stop) return ok;
      if (pyr) waste.push(old); else waste.pop();
      height[i]++; path.pop();
    }
    if (target >= 0) {
      const card = P[names[target]][--height[target]];
      if (!pyr) waste.push(card);
      jokers--; path.push(['joker']);
      const ok = visit(table-unit[target],remaining-1,passes);
      if (ok || stop) return ok;
      jokers++; path.pop();
      if (!pyr) waste.pop();
      height[target]++;
    }
    if (pyr && open === KING) {
      const c = waste.pop(); path.push(['waste',waste.length,'out']);
      const ok = visit(table,remaining,passes);
      if (ok || stop) return ok;
      waste.push(c); path.pop();
    }
    if (stock.length) {
      waste.push(stock.pop()); path.push(['stock']);
      const ok = visit(table,remaining,passes);
      if (ok || stop) return ok;
      stock.push(waste.pop()); path.pop();
    } else if (pyr && waste.length && (level !== 3 || passes < 2)) {
      stock.push(...waste.splice(0).reverse()); path.push(['stock']);
      const ok = visit(table,remaining,passes+1);
      if (ok || stop) return ok;
      waste.push(...stock.splice(0).reverse()); path.pop();
    }
    return false;
  }
  const won = visit(code(P),height.reduce((x,y)=>x+y),P.turns.length);
  if (proof) return stop ? null : won && path;
  return won ? path : best;
}

 
 
 
 
function lastChance(data) {
  const {cfg, level, past, ms, explain} = data;
  let {P} = data;
  const until = performance.now()+ms, dead = new Map();
  const expired = () => performance.now() >= until || dead.size >= 120000;
  const a = solitaire(cfg,level);
  const prove = p => clearTable(p,a,cfg.game,level,expired,dead);
   
   
  const piles = [...a.TAB,...a.Q,'stock','waste','turns','jok'];
  if (cfg.game === 'pyramid') piles.push('out');
  function follows(p, after) {
    a.use(p);
    if (p.jok.length > after.jok.length) {
      const m = a.jokerMove();
      if (!m) return false;
      p[m.to].push(p[m.p].pop());
      p.jok.pop();
    } else if (p.stock.length !== after.stock.length) {
      if (!a.available()) return false;
      a.play(['stock']);
    } else {
      const taken = piles.filter(t => p[t].length > after[t].length);
      const from = p.out ? taken.find(t => p[t].at(-1) === after.out.at(-1)) : taken[0];
      if (!from) return false;
      const to = p.out ? taken.find(t => t !== from) || 'out' : 'waste';
      const i = p[from].length-1, cards = a.run(from,i);
      if (!cards || !a.can(cards,to,from)) return false;
      a.play([from,i,to]);
    }
    return piles.every(t => p[t].join() === after[t].join());
  }
  if (prove(P) !== false) return null;
  for (let i=past.length-1; i>=0; i--) {
    if (!follows(JSON.parse(past[i]),P)) return null;
    P = JSON.parse(past[i]);
    const win = prove(P);
    if (win === null) return null;
    if (win) {
      data.way = win;
      if (explain && cfg.game === 'pyramid') {
        const pair = pyramidPair(a,P,win);
        if (pair && !expired()) return {i,pair};
      }
      return i;
    }
  }
  return null;
}

 
 
function pyramidPair(a,P,line) {
  const [move] = line;
  if (!move || !a.Q.includes(move[0]) || move[2] === 'out') return;
  a.use(P);
  const [from,i,to] = move, cards = a.run(from,i);
  if (!cards || !a.can(cards,to,from) || !a.run(to,P[to].length-1)) return;
  const covered = a.Q.filter(q => P[q][0] > 0 && !a.run(q,0));
  a.play(move);
  const free = covered.find(q => a.run(q,0));
  if (free && a.wins(line.slice(1))) return {move,free};
}

 
 
 
function searchCards(P, past, a, game, level, expired) {
  const { TAB, FND, CELL, more, r, s } = a;
  const free = game === 'freecell', scorpion = game === 'scorpion';
  const suited = scorpion || game === 'russian' || game === 'alaska' || game === 'yukon' && level === 3;
  const fixed = game === 'addiction' || game === 'clock';
  const piles = [...TAB,...CELL,...FND,...(P.waste ? ['waste'] : [])];
  function reverses(before, p, [from,i,to]) {
    return before && to && before[from].length === i && before[to][p[to].length] === p[from][i];
  }
  function key(p) {
    const cols = TAB.map(t=>String.fromCharCode(...p[t]));
    if (!fixed && !((scorpion || game==='easthaven' || game==='acesup') && p.stock.length)) cols.sort();
    const home = FND.map(t=>String.fromCharCode(...p[t]));
    if (game !== 'crescent') home.sort();
    return cols.join('|')+';'+home.join('|')+';'+CELL.map(t=>p[t][0]).sort().join()+
      ';'+[p.stock,p.waste,p.reserve,p.active].map(v=>v?.toString()).join('|');
  }
  function score(p) {
    if (game === 'acesup') return 20*p.out.length - p.stock.length;
    if (fixed) return more.progress(p);
    let value = 0;
    for (const t of FND) value += p[t].length*20;
    for (const c of CELL) if (p[c].length) value -= 8;
    if (p.reserve) value -= p.reserve.length*15;
    if (p.waste) value -= (p.stock.length+p.waste.length)*6;
    for (const t of TAB) {
      const col = p[t];
      if (!col.length) value += free ? 16 : 6;
      for (let i=0;i<col.length;i++) {
        const c = col[i], b = col[i-1];
        if (c < 0) value -= 17;
        else if (b > 0) {
          if (r(b) === r(c)+1 && (suited ? s(b) === s(c) : s(b)%2 !== s(c)%2)) value += 5;
          else if (free) value -= 3 + Math.max(0,r(c)-r(b));
        }
      }
    }
    return value;
  }
  function choices(p) {
    if (more) return more.choices(p);
    const moves = [], gap = TAB.find(t=>!p[t].length), cell = CELL.find(c=>!p[c].length);
    for (const t of piles) {
      if (scorpion && t[0]==='f') continue;
      for (let i=p[t].length-1;i>=0;i--) {
        const run = a.run(t,i);
        if (!run) break;
        if (t[0]!=='f') {
          const f = FND.find(f=>a.can(run,f,t));
          if (f) moves.push([t,i,f]);
        }
        for (const to of TAB) {
          if (!p[to].length && (to!==gap || !i && t[0]==='t')) continue;
          if (a.can(run,to,t)) moves.push([t,i,to]);
        }
        if (cell && t[0]!=='c' && a.can(run,cell,t)) moves.push([t,i,cell]);
      }
    }
    return moves;
  }
   
   
  const table = p => JSON.stringify([...TAB,...CELL,...FND].map(t=>p[t]).concat([p.reserve]));
  const here = P.waste && table(P);
  const old = new Set(past.filter(p=>!here || table(p)!==here).map(key)), seen = new Set([key(P)]);
   
   
  if (more && game !== 'russian' && game !== 'alaska') {
    const line = more.solve(P,40);
    if (line) return line;
  }
  let best = { p:P, value:score(P), depth:0 }, high = best.value;
  const frontier = new Map([[high,[best]]]);
  while (frontier.size && !expired()) {
    const bucket = frontier.get(high), prev = bucket.pop();
    if (!bucket.length) {
      frontier.delete(high);
      if (frontier.size) while (!frontier.has(high)) high--;
      else high = -Infinity;
    }
    a.use(prev.p);
    const moves = choices(prev.p);
    if (a.available()) moves.push(['stock']);
    for (const move of moves) {
      const back = reverses(prev.prev?.p || past.at(-1),prev.p,move);
      if (back && prev.prev) continue;
      const p = { ...prev.p };
      for (const t in p) if (Array.isArray(p[t])) p[t] = p[t].slice();
      a.use(p); a.play(move);
      const k = key(p);
      if (seen.has(k)) continue;
      seen.add(k);
      const value = score(p), depth = prev.depth+1, node = { p, prev, value, depth, move, stale:prev.stale || back || old.has(k) };
      if (a.gone()) return path(node);
      if (value > best.value && !node.stale) best = node;
      const priority = value - Math.floor(depth/4);
      if (!frontier.has(priority)) frontier.set(priority,[]);
      frontier.get(priority).push(node);
      high = Math.max(high,priority);
    }
  }
   
   
  return (free || game==='doubleklondike') && !frontier.size ? [] : path(best);
}

let loaded = false;
if (typeof self !== 'undefined') self.onmessage = ({data}) => {
  if (!loaded) { importScripts(...data.scripts); loaded = true; }
  if (data.warm) { if (data.ways) try { importScripts(data.ways); } catch {   } return; }
  postMessage(data.deal ? solitaire(data.cfg,data.level).prepare(data.day)
    : !data.review ? searchHints(data) : ['golf','tripeaks','pyramid'].includes(data.cfg.game) ? cleared(data) : lookBack(data));
};
const cleared = data => { const at = lastChance(data); return at === null ? null : {at:at.i ?? at,pair:at.pair,way:data.way}; };
