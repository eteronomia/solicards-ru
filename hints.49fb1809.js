// A search owns its piles. Return ordinary moves, including every individual draw.
function path(node) {
  const moves = [];
  for (; node.prev; node = node.prev) moves.push(node.move);
  return moves.reverse();
}

// Keep several ways through each row of Spider. Intern columns so moving a run
// usually needs just two lookups. Copies of the same rank and suit are identical.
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
    // Fewer separate pieces leave room to manoeuvre. A mixed join is
    // useful for uncovering a card but still needs to be dismantled.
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
  // Column order matters until the last row has been dealt.
  const key = (cols, left) => {
    const ids = cols.map(c => c.id);
    if (!left) ids.sort((x,y)=>x-y);
    return ids.every(id=>id<65535) ? String.fromCharCode(left,...ids) : [left,...ids].join();
  };
  const banned = past.map(p => key(table(p), p.stock.length));
  const prior = past.length && table(past.at(-1));
  const root = { cols:table(P), left:stock.length };
  root.value = root.cols.reduce((v,c) => v+c.value, -root.left*12);
  banned.push(key(root.cols,root.left));
  let best = root;
  for (const width of [4, 16, 64, 256]) {
    const seen = new Set(banned);
    let beam = [root], stalled = 0, high = -Infinity;
    for (let depth = 1; beam.length && depth <= 260 && stalled < 26; depth++) {
      const next = [];
      for (const prev of beam) {
        if (expired()) return path(best);
        const { cols, left } = prev;
        const before = prev.prev?.cols || prior;
        function add(b, n, move) {
          const k = key(b,n);
          if (seen.has(k)) return;
          seen.add(k);
          const value = b.reduce((v,c) => v+c.value, -n*12);
          const node = { cols:b, left:n, move, prev, value };
          next.push(node);
          if (value > best.value) best = node;
        }
        let gap = -1;
        for (let j = 0; j < 10; j++) {
          const dest = cols[j];
          if (!dest.top) { if (gap >= 0 && !left) continue; gap = j; }
          for (let k = 0; k < 10; k++) {
            const { a, i, top } = cols[k];
            if (j === k || !top) continue;
            // A split may join a longer suited run or make room for a deal.
            const start = dest.top ? a.length - (r(dest.top)-r(top)) : i || (left && a.length > 1 ? 1 : 0);
            if (start < i || start >= a.length || (!dest.top && !start)) continue;
            // A flip can make undoing the last transfer look like progress.
            // Reject moves restoring both column heights even after a flip.
            if (before && before[k].a.length === start && before[j].a.length === dest.a.length + a.length - start) continue;
            if (dest.top && start > i && a[start]+1 !== dest.top) continue;
            if (dest.top && start === i && start && a[start-1] === dest.top) continue;
            const b = cols.slice();
            b[k] = cut(a,start);
            b[j] = column(dest.a.concat(a.slice(start)));
            add(b,left,[TAB[k],start,TAB[j]]);
          }
        }
        // A manually played joker can have taken a card from the stock.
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
      // Also try dealing earlier, even if it temporarily breaks good runs.
      const rows = new Set(beam.map(b => b.left));
      for (const b of next) if (!rows.has(b.left)) { beam.push(b); rows.add(b.left); }
    }
  }
  return path(best);
}

function searchHints({ cfg, level, P, past, ms, grid }) {
  const until = performance.now()+ms, expired = () => performance.now() >= until;
  if (grid) {
    const proof = P.proof.length && Mahjong.solve(grid,P.tiles,P.proof);
    return (proof || Mahjong.solve(grid,P.tiles,null,5000,until) || []).map(([i,j]) => i<j ? [i,j] : [j,i]);
  }
  const a = solitaire(cfg,level);
  const previous = past.map(p => JSON.parse(p));
  if (cfg.game === 'spider') return spider(P,previous,a,expired);
  if (a.Q.length || cfg.game === 'golf') return clearTable(P,previous,a,cfg.game,level,expired);
  return searchCards(P,previous,a,cfg.game,level,expired);
}

// Both ladders and Pyramid have monotone tableaux. Encode the remaining
// cards in 28 bits (seven base-six heights for Golf). For a ladder only
// the top waste rank matters. Pyramid can expose earlier waste cards.
function clearTable(P, past, a, game, level, expired) {
  const { TAB, Q, SPOT, KING, r } = a;
  const pyr = game === 'pyramid', golf = game === 'golf', names = golf ? TAB : Q;
  const covers = SPOT.map(([x,y]) => SPOT.reduce((m,[u,v],j) =>
    v === y+1 && Math.abs(x-u) === .5 ? m | (1<<j) : m,0));
  const unit = names.map((_,i) => golf ? 6**i : 1<<i);
  const code = p => names.reduce((m,t,i) => m+p[t].length*unit[i],0);
  const height = names.map(t => P[t].length);
  const stock = P.stock.map(Math.abs), waste = P.waste.slice(), path = [], seen = new Map();
  const key = (table,stock,waste) => pyr ? table+'|'+stock.join()+'|'+waste.join() : (table*14+r(waste.at(-1)))*32+stock.length;
  if (pyr) for (const p of past) seen.set(key(code(p),p.stock.map(Math.abs),p.waste),0);
  let stop = false, best = [], least = Infinity;
  function visit(table, remaining, passes) {
    if (!table) return true;
    if (remaining < least) { least = remaining; best = path.slice(); }
    if (expired()) { stop = true; return false; }
    const k = key(table,stock,waste);
    if (seen.get(k) <= passes) return false;
    seen.set(k,passes);
    const open = r(waste.at(-1)), free = [];
    for (let i=0; i<names.length; i++) {
      if (!height[i] || (!golf && (table & covers[i]))) continue;
      const t = names[i], c = P[t][height[i]-1], rank = r(c);
      if (pyr) {
        if (rank === KING) {
          height[i]--; path.push([t,0,'out']);
          const ok = visit(table-unit[i],remaining-1,passes);
          if (ok || stop) return ok;
          height[i]++; path.pop();
          return false;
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
        if ((level === 3 && open === KING) || (d !== 1 && !(d === 12 && level === 1))) continue;
      }
      const old = pyr ? waste.pop() : waste.push(c);
      path.push([t,--height[i],'waste']);
      const ok = visit(table-unit[i],remaining-1,passes);
      if (ok || stop) return ok;
      if (pyr) waste.push(old); else waste.pop();
      height[i]++; path.pop();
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
  return visit(code(P),height.reduce((x,y)=>x+y),P.turns.length) ? path : stop ? best : [];
}

// Best first graph search. FreeCell keeps every distinct successor, including
// partial runs, parking cards and pulling cards back from the foundations.
// Equivalent cells, columns and foundations only need one representative.
function searchCards(P, past, a, game, level, expired) {
  const { TAB, FND, CELL, more, r, s } = a;
  const free = game === 'freecell', scorpion = game === 'scorpion';
  const suited = scorpion || game === 'russian' || game === 'yukon' && level === 3;
  const fixed = game === 'addiction' || game === 'clock';
  const piles = [...TAB,...CELL,...FND,...(P.waste ? ['waste'] : [])];
  function reverses(before, p, [from,i,to]) {
    return before && to && before[from].length === i && before[to][p[to].length] === p[from][i];
  }
  function key(p) {
    const cols = TAB.map(t=>String.fromCharCode(...p[t]));
    if (!fixed && !(scorpion && p.stock.length)) cols.sort();
    const home = FND.map(t=>String.fromCharCode(...p[t]));
    if (game !== 'crescent') home.sort();
    return cols.join('|')+';'+home.join('|')+';'+CELL.map(t=>p[t][0]).sort().join()+
      ';'+[p.stock,p.waste,p.reserve,p.active].map(v=>v?.toString()).join('|');
  }
  function score(p) {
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
  const seen = new Set(past.map(key));
  seen.add(key(P));
  // Try the same quick playouts that find fair extra deals, then branch
  // from the actual position if they fail or would revisit a previous board.
  if (more && game !== 'russian') {
    const line = more.solve(P,4);
    if (line) {
      const visited = new Set(seen), p = structuredClone(P);
      if (line.every((m,i) => {
        if (!i && reverses(past.at(-1),p,m)) return false;
        more.put(p,m);
        const k = key(p);
        if (visited.has(k)) return false;
        visited.add(k); return true;
      })) return line;
    }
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
      if (reverses(prev.prev?.p || past.at(-1),prev.p,move)) continue;
      const p = { ...prev.p };
      for (const t in p) if (Array.isArray(p[t])) p[t] = p[t].slice();
      a.use(p); a.play(move);
      const k = key(p);
      if (seen.has(k)) continue;
      seen.add(k);
      const value = score(p), depth = prev.depth+1, node = { p, prev, value, depth, move };
      if (a.gone()) return path(node);
      if (value > best.value) best = node;
      const priority = value - Math.floor(depth/4);
      if (!frontier.has(priority)) frontier.set(priority,[]);
      frontier.get(priority).push(node);
      high = Math.max(high,priority);
    }
  }
  return free && !frontier.size ? [] : path(best);
}

if (typeof self !== 'undefined') self.onmessage = ({data}) => {
  importScripts(...data.scripts);
  postMessage(searchHints(data));
};
