 
 
var ChessReason = (C => {
  const {from, to, promo, check, moves, after, attacked, squares} = C;
  const worth = [0, 1, 3, 3, 5, 9, 0], lost = 1000, abs = Math.abs;
  const sum = s => squares.reduce((n, i) => n + Math.sign(s.b[i]) * worth[abs(s.b[i])], 0) * s.turn;
  const takes = (s, m) => s.b[to(m)] ? abs(s.b[to(m)]) : to(m) === s.ep && abs(s.b[from(m)]) === 1 ? 1 : 0;
  const pass = s => ({...s, turn:-s.turn, ep:-1});
  const order = (s, list) => list.map(m => [m, 10 * worth[takes(s, m)] + promo(m) - worth[abs(s.b[from(m)])]]).sort((a, b) => b[1] - a[1]).map(x => x[0]);

   
  function quiet(s, a = -Infinity, b = Infinity, n = 0) {
    const list = moves(s), danger = check(s);
    if (!list.length) return danger ? n - lost : 0;
    let best = -Infinity;
    if (!danger || n > 6) {
      best = sum(s);
      if (best >= b || n > 8) return best;
      a = Math.max(a, best);
    }
    for (const m of order(s, danger ? list : list.filter(m => takes(s, m) || promo(m) === 5))) {
      const v = -quiet(after(s, m), -b, -a, n + 1);
      if (v > best) best = v;
      if (v > a) a = v;
      if (a >= b) break;
    }
    return best;
  }
   
  function sure(s, m) {
    const t = after(s, m), list = moves(t);
    if (!list.length) return {v:check(t) ? lost : 0};
    if (t.half >= 100) return {v:0};
    let v = Infinity, reply;
    for (const r of order(t, list)) {
      const x = quiet(after(t, r), -Infinity, v);
      if (x < v) { v = x; reply = r; }
    }
    return {v, reply};
  }
  const mates = s => moves(s).filter(m => { const t = after(s, m); return check(t) && !moves(t).length; });
   
  function prey(s) {
    const now = sum(s), out = new Map();
    for (const m of moves(s)) {
      if (!takes(s, m) || abs(s.b[to(m)]) === 6) continue;
      const v = -quiet(after(s, m)) - now;
      if (v > (out.get(to(m)) ?? .5)) out.set(to(m), Math.min(v, 99));
    }
    return out;
  }
   
  function hanging(s, p = s.turn) {
    const t = s.turn === p ? pass(s) : s;
    if (s.turn === p && check(s)) return [];
    return [...prey(t)].filter(([, v]) => v >= .9).sort((a, b) => b[1] - a[1]).map(x => x[0]);
  }
   
  function gives(s, m) {
    const now = sum(s), {v, reply} = sure(s, m);
    if (reply === undefined || now - v < 1.9) return -1;
    const j = to(reply), t = after(s, m), a = abs(t.b[j]);
    return takes(t, reply) && a > 1 && now - v >= worth[a] - 1.1 && now - v <= worth[a] + .1 ? j : -1;
  }

   
  function lines(b, j, a) {
    const out = [];
    for (const d of [1, -1, 16, -16, 15, -15, 17, -17]) {
      if (a === 3 && abs(d) % 16 < 2 && abs(d) !== 15 && abs(d) !== 17 || a === 4 && (abs(d) === 15 || abs(d) === 17)) continue;
      const seen = [];
      for (let k = j + d; !(k & 136) && seen.length < 2; k += d) if (b[k]) seen.push(k);
      out.push(seen);
    }
    return out;
  }
  function touches(t, j) {  
    const u = {...t, turn:Math.sign(t.b[j]), ep:-1};
    return C.pseudo(u, true).filter(m => from(m) === j && t.b[to(m)]).map(to);
  }
  const home = (i, p) => (i >> 4) === (p > 0 ? 0 : 7);
  const free = (b, i, p) => {  
    for (let y = (i >> 4) + p; y >= 0 && y < 8; y += p) for (let x = (i & 7) - 1; x <= (i & 7) + 1; x++)
      if (x >= 0 && x < 8 && b[16 * y + x] === -p) return false;
    return true;
  };

   
 
  function good(s, m, {score, before, last} = {}) {
    const p = s.turn, i = from(m), j = to(m), a = abs(s.b[i]), t = after(s, m), now = sum(s), prize = takes(s, m), ended = !moves(t).length;
    if (ended) return check(t) ? {key:'mate'} : null;
    if (t.half >= 100) return null;
    if (score >= 29000) { const n = Math.ceil((30000 - score) / 2); return n < 2 ? null : n < 6 ? {key:'mateIn', n} : null; }
    const {v} = sure(s, m), win = v - now, agree = score === undefined || score - before >= 60 * win - 45, still = !check(s);
    const other = pass(s), risk = still ? prey(other) : new Map(), answer = check(t), hits = touches(t, j);
    if (win >= 1 && agree) {
      if (prize && win >= worth[prize] - .1 && !promo(m)) return {key:last !== undefined && to(last) === j && worth[prize] <= win ? 'retake' : 'take', at:[s.b[j] || -p]};
      const aims = hits.filter(k => abs(t.b[k]) > 1 && (abs(t.b[k]) === 6 || worth[abs(t.b[k])] > worth[abs(t.b[j])] || !attacked(t.b, k, -p)));
      if (win >= 2 && aims.length > 1) return {key:'fork', at:aims.map(k => t.b[k]).sort((x, y) => abs(y) - abs(x)).slice(0, 3)};
      if (promo(m) === 5) return {key:'promote'};
      if (win >= 2 && prize) return {key:'win'};
    }
    if (still && mates(other).length && !mates(t).length) return {key:'stop'};
    if (prize && last !== undefined && to(last) === j && win > -.5) return {key:'retake', at:[s.b[j]]};
    const [k, loss] = [...risk].sort((x, y) => y[1] - x[1])[0] || [];
    if (loss >= 1.9 && win > -.5 && !answer) {
      if (k === i) return {key:'save', at:[s.b[i]]};
      if (t.b[k] === s.b[k] && !((prey(t).get(k) || 0) >= .9)) return {key:'protect', at:[s.b[k]]};
    }
    if (win < -.5) return null;
    if (!answer && mates(pass(t)).length) return {key:'threat'};
     
    if (a > 2 && a < 6) for (const [x, y] of lines(t.b, j, abs(t.b[j]))) {
      if (y === undefined || t.b[x] * p > 0 || t.b[y] * p > 0) continue;
      const front = abs(t.b[x]), back = abs(t.b[y]);
      if (front > 1 && front < 6 && (back === 6 || worth[back] > worth[front] && worth[back] > worth[a])) return {key:'pin', at:[t.b[x]]};
    }
    if (!answer) {
      const next = prey(pass(t)), old = prey(s), fresh = hits.filter(k => (next.get(k) || 0) >= 1.9 && !((old.get(k) || 0) >= .9));
      if (fresh.length) return {key:'attack', at:fresh.map(k => t.b[k]).sort((x, y) => abs(y) - abs(x)).slice(0, 2)};
    }
    if (a === 6 && abs(j - i) === 2) return {key:'castle'};
    if (prize) return null;
    const pieces = squares.reduce((n, k) => n + (abs(s.b[k]) > 1 && abs(s.b[k]) < 6 ? 1 : 0), 0);
    if (a === 1 && !promo(m) && (j >> 4) * p + (p > 0 ? 0 : 7) > 3 && free(t.b, j, p) && pieces < 9) return {key:'run'};
    if (s.full <= 12 && pieces > 9) {
      if ((a === 2 || a === 3) && home(i, p) && !home(j, p)) return {key:'develop', at:[s.b[i]]};
      if (a === 1 && s.full <= 8 && [51, 52, 67, 68].includes(j)) return {key:'centre'};
    }
    if (a === 4 && (i & 7) !== (j & 7) && !squares.some(k => (k & 7) === (j & 7) && t.b[k] === p)) return {key:'file', at:[s.b[i]]};
    const middle = k => Math.max(abs((k & 7) - 3.5), abs((k >> 4) - 3.5));
    if (a === 6 && pieces < 5 && middle(j) < middle(i) && !squares.some(k => abs(s.b[k]) === 5)) return {key:'king'};
    return null;
  }
   
  function bad(s, m, better) {
    const t = after(s, m), mate = mates(t);
    if (t.half >= 100) return null;
    if (mate.length && !(better && mates(after(s, better)).length)) return {key:'allows', n:1};
    const j = gives(s, m);
    if (j < 0) return null;
    if (better && sum(s) - sure(s, better).v > sum(s) - sure(s, m).v - 1) return null;
    return {key:'costs', at:[t.b[j]]};
  }

   
  function refuse(s, i, j) {
    const p = Math.sign(s.b[i]), a = abs(s.b[i]), dx = (j & 7) - (i & 7), dy = (j >> 4) - (i >> 4), h = abs(dy), w = abs(dx);
    if (s.b[j] * p > 0) return 'own';
    if (C.pseudo(s).some(m => from(m) === i && to(m) === j)) return check(s) ? 'inCheck' : 'exposed';
    if (a === 6 && !dy && w === 2 && (i & 7) === 4 && home(i, p)) {
      if (check(s)) return 'inCheck';
      if (!(s.mask & (p > 0 ? dx > 0 ? 1 : 2 : dx > 0 ? 4 : 8))) return 'moved';
      return s.b[i + dx / 2] || s.b[j] || dx < 0 && s.b[i - 3] ? 'blocked' : 'exposed';
    }
    const shape = a === 1 ? !dx && (dy === p || dy === 2 * p && (i >> 4) === (p > 0 ? 1 : 6)) : a === 3 ? w === h : a === 4 ? !w || !h : a === 5 ? w === h || !w || !h : false;
    return shape ? 'blocked' : 'way' + a;
  }
  return {quiet, sure, prey, hanging, gives, good, bad, refuse, mates, sum, worth};
})(typeof Chess === 'undefined' ? require('./chess-rules.js') : Chess);
if (typeof module !== 'undefined') module.exports = ChessReason;
