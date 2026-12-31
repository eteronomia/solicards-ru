 
 
function solipack(game, level, suited) {
  const cres = game === 'crescent', gaps = game === 'addiction', thieves = game === 'fortythieves', can = game === 'canfield',
    alaska = game === 'alaska', rus = game === 'russian' || alaska, eight = game === 'eightoff', clock = game === 'clock', double = game === 'doubleklondike';
  const n = cres || thieves || double ? 104 : 52, stock = thieves || can || double, draw = thieves || level === 1 ? 1 : 3;
  const cols = cres || eight ? 8 : gaps ? 13 : clock ? 7 : can || rus ? 7 : 10;
  const names = (p, k) => Array.from({ length: k }, (_, i) => p + i);
  const tab = names('t', cres ? 16 : gaps ? 52 : clock ? 13 : can ? 4 : double ? 9 : cols), fnd = names('f', gaps || clock ? 0 : n / 13),
    cell = names('c', eight ? 8 : 0), src = [...tab, ...cell, ...can ? ['reserve'] : [], ...stock ? ['waste'] : []],
    all = [...stock ? ['stock'] : [], ...src, ...fnd], dest = [...fnd, ...tab, ...cell];
  const abs = Math.abs, r = (c) => (abs(c) - 1) % 13 + 1, s = (c) => Math.floor((abs(c) - 1) / 13) % 4, last = (a) => a[a.length - 1];
  const mix = (d, rnd) => { for (let i = d.length - 1; i; i--) { const j = rnd() % (i + 1); [d[i], d[j]] = [d[j], d[i]]; } };
  function random(seed) {
    return () => { seed = (seed + 0x6D2B79F5) >>> 0; let x = Math.imul(seed ^ (seed >>> 15), 1 | seed); x ^= x + Math.imul(x ^ (x >>> 7), 61 | x); return (x ^ (x >>> 14)) >>> 0; };
  }
  if (game === 'easthaven' || game === 'acesup') {
    const aces = game === 'acesup', cols = aces ? 4 : 7, tab = names('t', cols);
    const fnd = aces ? [] : names('f', 4), goals = aces ? ['out'] : fnd;
    const dest = [...goals, ...tab], all = ['stock', ...dest];
    const down = (c, b) => b > 0 && r(c) + 1 === r(b) && s(c) % 2 !== s(b) % 2;
    const high = c => r(c) === 1 ? 14 : r(c);
    function row(P, sign = 1) {
      for (const t of tab) if (P.stock.length) P[t].push(-sign * P.stock.pop());
    }
    function deal(rnd) {
      const P = Object.fromEntries(all.map(p => [p, []]));
      P.jok = []; P.turns = [];
      P.stock = Array.from({length:52}, (_, i) => -i - 1);
      mix(P.stock, rnd);
      if (!aces) { row(P, -1); row(P, -1); }
      row(P);
      return P;
    }
    function run(P, p, i) {
      if (!tab.includes(p) || !(P[p][i] > 0)) return;
      const a = P[p].slice(i);
      if (aces ? a.length === 1 : a.every((c,j) => !j || down(c,a[j-1]))) return a;
    }
    function fits(P, a, to, from) {
      if (from === to || !tab.includes(from)) return false;
      const c = a[0], b = last(P[to] || []);
      if (tab.includes(to)) return b ? !aces && down(c,b) : aces || level === 2 || r(c) === 13;
      if (a.length !== 1 || !goals.includes(to)) return false;
      if (!aces) return b ? s(c) === s(b) && r(c) === r(b)+1 : r(c) === 1;
      return tab.some(t => {
        const d = last(P[t]);
        return d && s(c) === s(d) && high(c) < high(d);
      });
    }
    function available(P) {
      return !!P.stock.length && (aces || level === 2 || tab.every(t => P[t].length) ||
        !tab.some(t => P[t].some((c,i) => i && c > 0 && r(c) === 13 && run(P,t,i))));
    }
    function put(P, [p,i,to]) {
      if (p === 'stock') {
        if (!available(P)) return false;
        row(P);
      } else {
        const a = run(P,p,i);
        if (!a || !fits(P,a,to,p)) return false;
        P[to].push(...P[p].splice(i));
        if (last(P[p]) < 0) P[p][P[p].length-1] *= -1;
      }
      return true;
    }
    const progress = P => goals.reduce((n,t) => n + P[t].length,0);
    const won = P => !P.stock.length && (aces ? P.out.length === 48 &&
      tab.every(t => P[t].length === 1 && r(P[t][0]) === 1) : progress(P) === 52);
    function choices(P) {
      const moves = [], gap = tab.find(t => !P[t].length);
      for (const p of tab) {
        const a = P[p];
        for (let i = a.length-1; i >= 0; i--) {
          const group = run(P,p,i);
          if (!group) break;
          const goal = goals.find(t => fits(P,group,t,p));
          if (goal) moves.push([p,i,goal]);
          for (const t of tab) {
            if (!P[t].length && (!i || t !== gap)) continue;
            if (fits(P,group,t,p)) moves.push([p,i,t]);
          }
        }
      }
      return moves;
    }
     
    function solve(start, effort = 1) {
      const seen = new Set(), path = [];
      let budget = effort * 180;
      function visit(P) {
        if (won(P)) return true;
        if (--budget < 0 || path.length > 130) return false;
        const cols = tab.map(t => P[t].join(','));
        if (!P.stock.length) cols.sort();
        const key = P.stock.length + ':' + cols.join('/');
        if (seen.has(key)) return false;
        seen.add(key);
        const moves = choices(P);
        if (available(P)) moves.push(['stock']);
        function priority([p,i,t]) {
          if (!t) return 0;
          if (goals.includes(t)) return 100 - r(P[p][i]);
          if (aces) return high(P[p][i]) + i;
          if (P[p][i-1] < 0) return 50;
          if (i && down(P[p][i],P[p][i-1])) return -2;
          return P[t].length ? 10+i : 5;
        }
        for (const m of moves.sort((a,b) => priority(b)-priority(a))) {
          if (budget <= 0) break;
          const Q = {...P};
          for (const t of m[2] ? [m[0],m[2]] : all) Q[t] = P[t].slice();
          put(Q,m);
          path.push(m);
          if (visit(Q)) return true;
          path.pop();
        }
      }
      if (visit(start)) return path;
    }
     
     
    function blocked(P) {
      if (available(P)) return false;
      if (aces || P.stock.length) return !choices(P).length;
      const todo = [P], seen = new Set();
      while (todo.length) {
        const Q = todo.pop(), key = tab.map(t => Q[t].join(',')).sort().join('/');
        if (seen.has(key)) continue;
        if (seen.size >= 300) return false;
        seen.add(key);
        for (const [p,i,t] of choices(Q)) {
          if (goals.includes(t) || Q[p][i-1] < 0) return false;
          const next = {...Q, [p]:Q[p].slice(), [t]:Q[t].slice()};
          put(next,[p,i,t]);
          todo.push(next);
        }
      }
      return true;
    }
    return { blocked, random, n:52, cols, tab, fnd, cell:[], src:tab, dest, all, draw:1, deal, run, fits, put,
      available, left:() => 0, progress, won, score:P => 10*progress(P), finish:() => false, choices, solve };
  }
  function deal(rnd) {
    const P = Object.fromEntries(all.map((p) => [p, []])), d = Array.from({ length: n }, (_, i) => i + 1);
    if (cres) fnd.forEach((f, i) => P[f].push(...d.splice(d.indexOf(i % 4 * 13 + (i < 4 ? 13 : 1)), 1)));
    mix(d, rnd); P.turns = []; P.jok = !clock && level === 3 ? [1, 1, 1] : [];
    if (can) { P.reserve = d.splice(0, 13).map((c, i) => i < 12 ? -c : c); P.f0.push(d.pop()); }
    if (gaps) { P.out = []; P.seed = rnd(); }
    tab.forEach((p, i) => {
      const k = cres || eight ? 6 : clock || thieves ? 4 : double ? i + 1 : rus && i ? i + 5 : 1;
      const hide = cres || double ? k - 1 : clock ? k : rus ? level === 1 ? 0 : level === 2 ? Math.floor(i / 2) : i : 0;
      P[p] = d.splice(0, k).map((c, j) => j < hide ? -c : c);
      if (gaps && r(P[p][0]) === 1) P.out.push(P[p].pop());
    });
    if (stock) P.stock = d.map((c) => -c);
    if (can) clearReserve(P);
    if (eight) d.forEach((c, i) => P[cell[i]].push(c));
    if (clock) { P.active = 't12'; P.t12.push(-P.t12.pop()); }
    return P;
  }
   
  function fixed(P) {
    const good = new Set();
    for (let i = 0; i < 52; i += 13) for (let j = 0; j < 12; j++) {
      const c = P[tab[i + j]][0]; if (r(c) !== j + 2 || s(c) !== s(P[tab[i]][0])) break;
      good.add(tab[i + j]);
    }
    return good;
  }
  const left = (P) => (cres ? level === 1 ? 4 : 3 : gaps ? 5 - level : thieves ? level === 1 ? 1 : 0 : level === 3 ? 2 : Infinity) - P.turns.length;
  const available = (P) => cres || gaps ? left(P) > 0 : stock && (P.stock.length || P.waste.length && left(P) > 0);
  function turn(P) {
    if (cres) tab.forEach((p) => { if (P[p].length) P[p].push(abs(P[p].shift())); });
    else if (gaps) {
      const good = fixed(P), spots = tab.filter((p) => !good.has(p)), cards = spots.flatMap((p) => P[p]);
      const rnd = random(P.seed); mix(cards, rnd); P.seed = rnd();
      spots.forEach((p) => { const i = +p.slice(1); P[p] = !(i % 13) || good.has(tab[i - 1]) ? [] : [cards.pop()]; });
    } else if (P.stock.length) {
      for (let i = 0; i < draw && P.stock.length; i++) P.waste.push(-P.stock.pop());
      return;
    } else P.stock = P.waste.splice(0).reverse().map((c) => -c);
    P.turns.push(1);
  }
  const down = (c, t) => (r(c) + 1 === r(t) || alaska && r(c) === r(t) + 1 || can && r(c) === 13 && r(t) === 1) && (can || double ? s(c) % 2 !== s(t) % 2 : s(c) === s(t));
  function run(P, p, i) {
    const a = P[p].slice(i);
    if (!(a[0] > 0) || clock && p !== P.active || p[0] === 'f' && (!cres || !i)) return null;
    if (a.length === 1) return a;
    if (p[0] !== 't' || cres || clock || thieves && level === 3 || can && i) return null;
    return rus || a.every((c, j) => !j || down(c, a[j - 1])) ? a : null;
  }
  function fits(P, a, to, p) {
    if (p === to && !clock) return false;
    const c = a[0], t = last(P[to]);
    if (clock) return to === tab[r(c) - 1];
    if (gaps) {
      const i = +to.slice(1), b = last(P[tab[i - 1]] || []);
      return !t && (i % 13 ? b === c - 1 && r(c) > 2 : r(c) === 2);
    }
    if (to[0] === 'f') {
      if (a.length !== 1 || P[to].length >= 13) return false;
      if (!t) return r(c) === (can ? r(P.f0[0]) : 1);
      return s(c) === s(t) && (cres && +to[1] < 4 ? r(c) + 1 === r(t) : r(c) === r(t) % 13 + 1);
    }
    if (p[0] === 'f') return false;
    if (to[0] === 'c') return !t && a.length === 1 && !(level === 3 && to === 'c7');
    if (to === 'reserve') return can && p === 'waste' && !t && a.length === 1;
    if (to[0] !== 't') return false;
    if (cres) return !!t && s(c) === s(t) && [1, 12].includes(Math.abs(r(c) - r(t)));
    if (eight && a.length > 1 + cell.filter((x) => !P[x].length && (level < 3 || x !== 'c7')).length) return false;
    return t ? down(c, t) : thieves || can || eight && level === 1 || r(c) === 13;
  }
  const flip = (a) => { if (last(a) < 0) a.push(-a.pop()); };
  function clearReserve(P) {
    while (P.reserve.length) {
      flip(P.reserve);
      const f = fnd.find((x) => fits(P, [last(P.reserve)], x, 'reserve'));
      if (!f) break;
      P[f].push(P.reserve.pop());
    }
  }
  function put(P, [p, i, to]) {
    if (p === 'stock') return turn(P);
    if (clock) {
      P[to].unshift(P[p].pop()); P.active = last(P[to]) < 0 ? to : '';
      flip(P[to]); return;
    }
    P[to].push(...P[p].splice(i));
    if (can && !P[p].length && p[0] === 't' && P.reserve.length) P[p].push(P.reserve.pop());
    if (can) clearReserve(P);
    if (p[0] === 't') flip(P[p]);
  }
  const progress = (P) => clock ? tab.reduce((k, p) => k + P[p].filter((c) => c > 0).length, P.active ? -1 : 0)
    : gaps ? fixed(P).size : fnd.reduce((k, f) => k + P[f].length, 0);
  const won = (P) => progress(P) === (gaps ? 48 : n);
  const score = (P) => 10 * (progress(P) - (cres ? 8 : can ? 1 : 0)) + 5 * (double || rus || can ? (double ? 36 : can ? 12 : [0, 0, 9, 21][level]) - src.reduce((k, p) => k + P[p].filter((c) => c < 0).length, 0) : 0);
   
  const copy = (P) => Object.fromEntries(Object.entries(P).map(([k, a]) => [k, Array.isArray(a) ? a.slice() : a]));
  function finish(P) {
    if (!fnd.length || P.stock?.length || P.reserve?.length || tab.some((p) => P[p][0] < 0)) return;
    const B = copy(P); let first;
    while (!won(B)) {
      let m;
      for (const p of src) {
        const c = last(B[p]); if (!c) continue;
        const f = fnd.find((x) => fits(B, [c], x, p)); if (f) { m = [p, B[p].length - 1, f]; break; }
      }
      if (!m) return;
      first || (first = m); put(B, m);
    }
    return first;
  }
  function gapMoves(P) {
    const good = fixed(P), moves = [];
    tab.forEach((to, i) => {
      if (P[to].length) return;
      const b = i % 13 ? P[tab[i - 1]][0] : 0;
      for (const p of tab) if (P[p].length && !good.has(p) && fits(P, P[p], to, p)) {
        const j = +p.slice(1), before = j % 13 ? P[tab[j - 1]][0] : 0;
        moves.push([p, 0, to, (!b || good.has(tab[i - 1]) ? 60 : 0) + (!before || good.has(tab[j - 1]) ? 25 : r(before) === 13 ? -20 : 0)]);
      }
    });
    return moves;
  }
   
  function choices(P, used = new Set()) {
    if (clock) return P.active ? [[P.active, P[P.active].length - 1, tab[r(last(P[P.active])) - 1], 100]] : [];
    if (gaps) return gapMoves(P);
    const moves = [], gap = tab.find((t) => !P[t].length), free = cell.find((t) => !P[t].length && (level < 3 || t !== 'c7'));
    const home = (c) => c && fnd.find((x) => fits(P, [abs(c)], x, ''));
    for (const p of src) {
      const a = P[p], c = last(a); if (!c) continue;
      const f = home(c);
      if (f) moves.push([p, a.length - 1, f, 200 + (p === 'reserve' ? 20 : 0) - (can || cres ? 0 : r(c))]);
    }
    if (moves.length) return moves;
    for (const p of src) {
      const a = P[p], waste = p === 'waste', reserve = p === 'reserve', col = p[0] === 't';
      for (let i = a.length - 1; i >= 0 && a[i] > 0; i--) {
        if (i < a.length - 1 && (!col || cres || thieves && level === 3 || !rus && !down(a[i + 1], a[i]))) break;
        if (can && i && i < a.length - 1) continue;
        const c = a[i], b = a[i - 1], next = home(b), ready = b > 0 && down(c, b);
        if (used.has(c) || ready && !next && !cres && !(thieves && level === 3 && gap && a.slice(0, i).some(home))) continue;
        const value = next ? 115 : reserve ? 95 : waste ? 44 : !col ? 76 : b < 0 ? 80 + i : !i ? 70 : 35 + i;
        const group = a.slice(i);
        for (const t of tab) {
          if (t === p || !P[t].length && (t !== gap || col && !i)) continue;
          if (P[t].length && !cres && !down(c, last(P[t]))) continue;
          if (!fits(P, group, t, p)) continue;
          const empty = !P[t].length;
          if (cres && !b || empty && waste && thieves && !next && P.stock.length) continue;
          if (thieves && empty && col && !next && !a.slice(0, i).some(home) && !tab.some((x) => down(last(P[x]), b))) continue;
          if (cres && used.has(last(P[t])) && !next) continue;
          moves.push([p, i, t, value - (empty ? 20 : 0)]);
        }
        if (col && free && i === a.length - 1 && (!ready || next)) moves.push([p, i, free, next ? 92 : 12 + i]);
      }
    }
    if (cres) for (const f of fnd) {
      const c = last(P[f]), t = home(c);
      if (t && P[f].length > 1 && tab.some((p) => last(P[p]) && last(P[p]) % 52 === c % 52)) moves.push([f, P[f].length - 1, t, 125]);
    }
    return moves;
  }
   
  function solve(start, tries = 1, dice = 0, jokers = 0) {
    if (rus && !dice) {
      const home = [0, 0, 0, 0]; for (const f of fnd) if (start[f].length) home[s(start[f][0])] += start[f].length;
      const path = suited(tab.map((p) => start[p]), [], true, 1500, alaska, home);
      if (!path) return null;
      const P = copy(start);
      return path.map(([m, i, k, j]) => {
        const p = tab[i], move = m === 'home' ? [p, P[p].length - 1, fnd.find((x) => fits(P, [last(P[p])], x, p))] : [p, k, tab[j]];
        put(P, move); return move;
      });
    }
    let seed = dice || 42;
    for (let z = 0; z < tries; z++) {
      const P = copy(start), way = [], used = new Set(); let idle = 0, jok = jokers;
      for (let k = 0; k < 750; k++) {
        if (won(P)) return way;
        let best, high = -Infinity;
        for (const m of choices(P, used)) {
          seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
          const v = m[3] + (seed >>> 24) / 256 * (z || dice ? 48 : 5);
          if (v > high) { high = v; best = m; }
        }
        if (!best) {
          if (!available(P) || ++idle > 2 + Math.ceil(70 / draw)) { if (!jok || !packJoker(game, api, P)) break; jok--; idle = 0; used.clear(); continue; }
          best = ['stock']; if (!stock) used.clear();
        } else {
          const [p, i, to] = best;
          if (to[0] === 'f' || p === 'waste' || p === 'reserve') { used.clear(); idle = 0; }
          else used.add(P[p][i]);
        }
        put(P, best); way.push(best.slice(0, 3));
      }
    }
    return null;
  }
  const api = { random, n, cols, tab, fnd, cell, src, dest, all, draw, deal, run, fits, put, available, left, progress, won, score, finish, choices, solve, fixed, clearReserve };
  return api;
}


 
function packLayout(game, a, at, x, cw, ch, gap, cols, lip) {
  const { tab, fnd, cell } = a, row = ch + Math.max(12, gap * 1.4);
  if (game === 'addiction') {
    const fold = cols === 7, space = cw < 48 ? 6 : 16;
    tab.forEach((p, i) => {
      const col = i % 13, line = Math.floor(i / 13);
      at[p] = [x(fold && col >= 7 ? col - 6 : col), line * (fold ? 2 * ch + 23 : ch + space) + (fold && col >= 7 ? ch + 3 : 0)];
    });
    return at.t51[1] + ch;
  }
  if (game === 'clock') {
    const cx = x(3), cy = row * 2.15;
    tab.forEach((p, i) => { const angle = Math.PI * (i + 1) / 6; at[p] = i === 12 ? [cx, cy] : [cx + (cw + gap) * 2.7 * Math.sin(angle), cy - cy * Math.cos(angle)]; });
    return cy * 2 + ch;
  }
  if (game === 'crescent') {
    if (cw >= 75) {
      tab.forEach((p, i) => { at[p] = [x(i % 8), i < 8 ? 0 : row * 2.45]; });
      fnd.forEach((p, i) => { at[p] = [x(i), row * 1.22]; });
      return row * 2.45 + ch + 20;
    }
    tab.forEach((p, i) => { at[p] = [x(i % 8), (i < 8 ? 0 : 3.3) * row]; });
    fnd.forEach((p, i) => { at[p] = [x(i % 4 + 2), (i < 4 ? 1.15 : 2.15) * row]; });
    return row * 3.3 + ch + 20;
  }
  if (game === 'acesup') at.out = [x(3), 0];
  const off = game === 'canfield' ? 3 : game === 'doubleklondike' ? .5 : 0;
  if (a.all.includes('stock')) { at.stock = [x(0), 0]; if (a.all.includes('waste')) at.waste = [x(1), 0]; }
  if (game === 'canfield') at.reserve = [x(0), row];
  cell.forEach((p, i) => { at[p] = [x(i), row]; });
  fnd.forEach((p, i) => { at[p] = [x(i + (cell.length ? 2 : cols - fnd.length)), 0]; });
  const y = row * (cell.length ? 2 : 1) + (game === 'doubleklondike' && a.draw === 3 ? 2 * lip : 0);
  tab.forEach((p, i) => { at[p] = [x(i + off), y]; });
  return y + ch;
}

function packJoker(game, a, P) {
  if (game === 'clock') return false;
  if (game === 'addiction') {
    const good = a.fixed(P);
    for (const [i, to] of a.tab.entries()) if (!good.has(to) && i % 13 < 12) {
      const p = a.tab.find((p) => P[p].length && !good.has(p) && (i % 13 ? P[p][0] === P[a.tab[i - 1]][0] + 1 : P[p][0] % 13 === 2));
      if (p) { [P[to], P[p]] = [P[p], P[to]]; return true; }
    }
    return false;
  }
  for (const f of a.fnd.slice().sort((x, y) => P[x].length - P[y].length)) for (const p of a.all) {
    if (p[0] === 'f') continue;
    const i = P[p].findIndex((c) => a.fits(P, [Math.abs(c)], f, p));
    if (i < 0) continue;
    const c = Math.abs(P[p].splice(i, 1)[0]);
    if (p === 'stock') { P[f].push(c); if (P.reserve) a.clearReserve(P); }
    else { P[p].push(c); a.put(P, [p, P[p].length - 1, f]); }
    return true;
  }
  return false;
}

if (typeof module !== 'undefined') module.exports = Object.assign(solipack, { joker: packJoker });
