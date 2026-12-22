// The game owns the final position and the score. Only this button opens the score.
const EndShow = (() => {
  const get = id => document.getElementById(id);
  let current;
  function reset() {
    if (!current) return;
    const {board, see, back} = current;
    board.classList.remove('finished');
    const review = get('handReview');
    if (review) {
      review.remove();
      if (current.scroll != null) scrollTo({top:current.scroll,behavior:'instant'});
    }
    current.hide();
    see.closest('.soloFinish,.boardFinish')?.remove(); see.remove(); back.remove(); get('trail')?.remove();
    current = null;
  }

  function gather(label, done) {
    const layer = document.createElement('button');
    layer.id = 'trail';
    layer.setAttribute('aria-label', label);
    layer.innerHTML = [-1.5,-.5,.5,1.5].map(i => '<i style="--offset:'+i+'"></i>').join('');
    document.body.append(layer);
    const finish = () => {
      if (!layer.isConnected) return;
      layer.remove(); done();
    };
    layer.onclick = finish;
    layer.onkeydown = e => { if (e.key === 'Escape') finish(); };
    layer.focus({preventScroll:true});
    setTimeout(finish, 950);
  }

  function present(words, line, won, solo = false, options = {}) {
    const {board = get('board'), panel = get(solo ? 'won' : 'end'), anchor, inline, bar} = options;
    const actions = solo || anchor ? null : bar || get('actions');
    if (!current) {
      const see = document.createElement('button'), back = document.createElement('button');
      const desk = board.closest('.desk'), dialog = panel instanceof HTMLDialogElement;
      function hide() {
        if (dialog) panel.close();
        else panel.hidden = true;
        if (!inline && !dialog) desk.inert = false;
        if (anchor && see.parentNode) see.parentNode.hidden = false;
      }
      current = {board, panel, see, back, hide, scroll:bar ? scrollY : null};
      board.classList.add('finished');
      see.id = 'seeResult'; see.textContent = words.see;
      back.id = 'seeTable'; back.textContent = words.back;
      if (anchor) {
        const bar = document.createElement('div'), why = document.createElement('span');
        bar.className = 'boardFinish'; bar.dir = 'auto'; why.setAttribute('role','status');
        current.why = why; bar.append(why,see); anchor.after(bar);
        panel.append(back);
      } else panel.querySelector(solo ? '#again' : '#endgo').after(back);
      // A tall table can grow as the last melds turn up. Keep the explanation
      // and its button on screen together, without hiding any part of the table.
      const reveal = () => requestAnimationFrame(() => {
        if (!see.isConnected || (dialog ? panel.open : !panel.hidden)) return;
        const top = board.getBoundingClientRect().top;
        // On a phone the home fleet sits beside the result button and can extend below it.
        const bottom = Math.max(see.getBoundingClientRect().bottom, board.querySelector('.seas .own')?.getBoundingClientRect().bottom || 0);
        if (bottom > innerHeight || top < 0 && bottom-top < innerHeight)
          scrollBy({top:Math.max(top-6,bottom-innerHeight+12),behavior:'instant'});
      });
      if (!solo) {
        // A restored hand can render before Chrome restores the scroll position.
        if (document.readyState === 'complete') reveal();
        else addEventListener('pageshow',() => document.fonts.ready.then(() => requestAnimationFrame(reveal)),{once:true});
      }
      let first = true;
      function open() {
        if (dialog) panel.showModal();
        else panel.hidden = false;
        if (inline) see.parentNode.hidden = true;
        else if (!dialog) desk.inert = true;
        back.focus({preventScroll:!inline}); panel.scrollTop = 0;
        if (bar) get('endb').scrollTop = 0;
        const list = panel.querySelector('.sk-list');
        if (list) list.scrollTop = list.scrollHeight;
      }
      back.onclick = () => {
        hide();
        see.focus({preventScroll:!solo});
        if (!solo) reveal();
      };
      see.onclick = () => {
        if (first && won && !matchMedia('(prefers-reduced-motion: reduce)').matches) gather(words.see,open);
        else open();
        first = false;
      };
      if (solo) {
        const bar = document.createElement('div');
        bar.className = 'soloFinish'; bar.setAttribute('role','status');
        bar.append(line,see); board.before(bar);
        bar.scrollIntoView({block:'nearest'});
      }
    }
    if (anchor) current.why.textContent = line;
    if (actions) {
      (bar ? bar.querySelector('p') : get('message')).textContent = line;
      if (!actions.contains(current.see)) actions.append(current.see);
    }
  }

  // A board can have its own score sheet, a native dialog, or the shared end panel.
  function review(T, line, {board = get('board'), anchor = board, panel = get('end'), inline = false, won = false} = {}) {
    if (current && (current.panel !== panel || !current.see.isConnected)) reset();
    present(T.ending,line,won,false,{board,anchor,panel,inline});
  }

  function hands(sets, names, points, face) {
    return '<div class="endHands">' + sets.map((hand,i) =>
      '<section><header>'+names[i]+' · '+points[i]+'</header><div>'+hand.map(c=>face(c)).join('')+'</div></section>'
    ).join('')+'</div>';
  }
  // The saved deal contains seat numbers only. Never copy a name into game state.
  function seats(T, key, read, write, refresh, positions) {
    const defaults = T.names.slice(), saved = read(key, []);
    const custom = Array.isArray(saved) ? saved : [];
    // These labels also appear in HTML attributes and move announcements.
    const clean = text => typeof text === 'string' ? text.replace(/[<>&"$]/g,'').trim().slice(0,20) : '';
    function labels(n) {
      if (positions) return positions(n);
      if (n === 2) return defaults.slice(0,2);
      const full = [defaults[0],T.firstSeat,defaults[2],defaults[3]];
      if (n === 3) full.splice(2,1);
      return full;
    }
    function apply(n) {
      T.seatLabels = labels(n);
      T.names = T.seatLabels.map((name,i) => clean(custom[i]) || name);
      T.tags = T.names.map((name,i) => {
        if (positions || innerWidth > 760 || !i || n === 2 || clean(custom[i]) || i === 2 && T.partner) return name;
        return T.shortSeats[n === 3 && i === 2 ? 2 : i-1];
      });
    }
    function edit(panel, n, describe = name => name) {
      const field = document.createElement('details'), title = document.createElement('summary');
      field.className = 'seatNames'; title.textContent = T.playerNames; field.append(title);
      labels(n).forEach((name,i) => {
        const label = document.createElement('label'), input = document.createElement('input');
        input.maxLength = 20; input.autocomplete = 'off'; input.value = clean(custom[i]);
        input.onchange = event => event.stopPropagation();
        input.oninput = () => { custom[i] = clean(input.value); write(key,custom); refresh(); };
        label.append(describe(name,i),input); field.append(label);
      });
      panel.querySelector('.seatNames')?.remove();
      panel.querySelector('.done').before(field);
    }
    return {apply,edit,name:(i,fallback) => clean(custom[i]) || fallback};
  }
  function boardSeats(T, labels, refresh) {
    const read = key => { try { return JSON.parse(Soli.store.getItem(key)); } catch {} };
    const write = (key,value) => { try { Soli.store.setItem(key,JSON.stringify(value)); } catch {} };
    const key = 'solicards-names-'+location.pathname;
    return seats({names:[],playerNames:T.playerNames},key,read,write,refresh,labels);
  }
  function tiles(S,T,line,tile,group,label,discard,c=S.result.c) {
    const {winners,p,pts,groups}=S.result;
    get('endb').insertAdjacentHTML('beforeend',hands(S.hand,T.names,pts,tile));
    const why=c>=0 ? line+' '+T.ending.last.replace('{}',label(c)) : line;
    present(T.ending,why,winners.length ? winners.length===1 && winners[0]===0 : p===0);
    get('rack').inert=true;
    get('sets').innerHTML=(groups || S.table).map(g=>{
      const closing=p>=0 && (groups || g.p===p || g.tiles.some(t=>S.fresh?.includes(t)));
      return '<button disabled class="'+(closing?'closing':'')+'">'+group(g)+'</button>';
    }).join('');
    if (c>=0) get(discard).classList.add('closing');
    get('sets').querySelector('.closing')?.scrollIntoView({block:'nearest'});
  }
  return {present, review, boardSeats, hands, reset, seats, tiles};
})();
// Tic-tac-toe on 3 × 3, 4 × 4 or 5 × 5 squares, and the nested game of nine small boards (9).
// X is 1 and moves first, O is 2. In the nested game a cell is board * 9 + square.
var Xo = (() => {
  const need = {3:3, 4:4, 5:4, 9:3};
  function linesOf(n, k) {
    const lines = [];
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) for (const [dx,dy] of [[1,0],[0,1],[1,1],[-1,1]]) {
      const X = x + dx*(k-1);
      if (X < 0 || X >= n || y + dy*(k-1) >= n) continue;
      lines.push(Array.from({length:k}, (_,j) => (y + dy*j)*n + x + dx*j));
    }
    return lines;
  }
  const lines = Object.fromEntries([3,4,5].map(n => [n, linesOf(n, need[n])]));
  const masks = Object.fromEntries([3,4,5].map(n => [n, lines[n].map(l => l.reduce((m,i) => m | 1 << i, 0))]));
  const three = Array.from({length:512}, (_,m) => masks[3].some(l => (m & l) === l));

  function start(o = {}) {
    const kind = need[o.kind] ? +o.kind : 3, cells = kind * kind;
    const s = { kind, b:Array(cells).fill(0), left:cells, turn:1, last:-1, winner:null, line:[] };
    // small: who has each board (3 is a drawn one). next: where the player has to go, -1 is anywhere.
    if (kind === 9) Object.assign(s, { small:Array(9).fill(0), next:-1 });
    return s;
  }
  const open = (s,q) => !s.small[q] && (s.next < 0 || s.next === q);
  const legal = (s,i) => Number.isInteger(i) && s.winner == null && s.b[i] === 0 && (s.kind !== 9 || open(s, i/9|0));
  const moves = s => s.b.flatMap((_,i) => legal(s,i) ? [i] : []);

  function play(s,i) {
    if (!legal(s,i)) return false;
    const p = s.turn;
    s.b[i] = p; s.last = i; s.left--; s.turn = 3-p;
    if (s.kind !== 9) {
      s.line = [...new Set(lines[s.kind].filter(l => l.includes(i) && l.every(j => s.b[j] === p)).flat())];
      if (s.line.length) s.winner = p;
      else if (!s.left) s.winner = 0;
      return true;
    }
    const q = i/9|0, part = s.b.slice(q*9, q*9+9);
    if (lines[3].some(l => l.every(j => part[j] === p))) s.small[q] = p;
    else if (!part.includes(0)) s.small[q] = 3;
    s.next = s.small[i%9] ? -1 : i%9;
    const won = lines[3].find(l => l.every(j => s.small[j] === p));
    if (won) { s.winner = p; s.line = won; }
    else if (!s.small.includes(0)) s.winner = 0;
    return true;
  }

  // Small boards as two bit masks. The search asks one question only: can the side "a" force a line?
  // Nobody ever has to lose on these three boards, so Hard keeps to moves after which the answer is no.
  function solver(kind) {
    const all = masks[kind], cells = lines[kind], goal = need[kind], table = new Map();
    const count = v => { let n = 0; while (v) { v &= v-1; n++; } return n; };
    let left = 0;
    // Squares that finish a line for "a" at once.
    function wins(a,b) {
      let w = 0;
      for (const l of all) if (!(l & b)) { const r = l & ~a; if (!(r & r-1)) w |= r; }
      return w;
    }
    // Squares worth looking at, the busiest first. A defender may leave out a square that touches no live
    // line of the attacker and makes no threat of his own.
    const mine = [1,8,40,40], his = [1,2,12,12], stop = [1,6,30,30], threaten = [1,5,25,25];
    const scores = new Int32Array(kind*kind);
    function order(a,b,defending) {
      let useful = 0;
      scores.fill(0);
      for (let k = 0; k < all.length; k++) {
        const l = all[k], p = l & a, q = l & b;
        if (p && q) continue;
        const n = count(p|q);
        let v = 0;
        if (!q) { v += (defending ? stop : mine)[n]; useful |= l; }
        if (!p) { v += (defending ? threaten : his)[n]; if (!defending || n === goal-2) useful |= l; }
        for (const i of cells[k]) scores[i] += v;
      }
      const list = [], full = a|b;
      for (let i = 0; i < scores.length; i++) {
        if (full >> i & 1 || defending && !(useful >> i & 1)) continue;
        const v = scores[i]*32 + i;
        let k = list.length;
        while (k && list[k-1] < v) { list[k] = list[k-1]; k--; }
        list[k] = v;
      }
      for (let k = 0; k < list.length; k++) list[k] &= 31;
      return list;
    }
    function force(a,b,defending) {
      if (!left--) throw table;
      let aw = 0, bw = 0, live = false;
      for (let k = 0; k < all.length; k++) {
        const l = all[k];
        if (!(l & b)) { live = true; const r = l & ~a; if (!(r & r-1)) aw |= r; }
        else if (!(l & a)) { const r = l & ~b; if (!(r & r-1)) bw |= r; }
      }
      if (defending) {
        if (bw) return false;
        if (aw) return aw & aw-1 ? true : force(a, b|aw, false);
      } else {
        if (aw) return true;
        if (bw) return bw & bw-1 ? false : force(a|bw, b, true);
      }
      if (!live) return false;
      const key = (a*33554432 + b)*2 + defending, seen = table.get(key);
      if (seen !== undefined) return seen;
      let result = defending;
      for (const i of order(a,b,defending)) {
        if ((defending ? force(a, b|1<<i, false) : force(a|1<<i, b, true)) !== defending) { result = !defending; break; }
      }
      table.set(key, result);
      return result;
    }
    // Undefined means "not found out within this many steps". What was learnt on the way stays in the table.
    const ask = (a,b,defending,steps = Infinity) => {
      left = steps;
      try { return force(a,b,defending); } catch (e) { if (e !== table) throw e; }
    };
    return { wins, order, ask };
  }
  const bits = m => { const list = []; for (let i = 0; m; i++, m >>>= 1) if (m & 1) list.push(i); return list; };
  const pick = (list,rand) => list[Math.floor(rand()*list.length)];

  function smallBoard(s,level,rand) {
    const n = s.kind, me = s.turn, free = moves(s);
    let a = 0, b = 0;
    s.b.forEach((p,i) => { if (p === me) a |= 1 << i; else if (p) b |= 1 << i; });
    const S = solver(n), win = bits(S.wins(a,b)), block = bits(S.wins(b,a));
    if (win.length && (level > 1 || rand() < .6)) return pick(win,rand);
    // On 4 × 4 every stopped threat is a draw, so Medium overlooks one now and then.
    if (block.length && (level === 3 || rand() < (level === 1 ? .35 : n === 4 ? .85 : 1))) return pick(block,rand);
    if (level === 1) return pick(free,rand);
    const middle = n === 3 ? [4] : n === 4 ? [5,6,9,10] : [12];
    if (level === 2) {
      // Sensible squares, but no look ahead: two threats at once still beat it.
      if (rand() < .3) return pick(free,rand);
      const busy = S.order(b,a,false);
      return busy[Math.floor(rand()*rand()*Math.min(5,busy.length))];
    }
    const early = free.length >= n*n-1;
    if (early) {
      // Any first move holds on 3 × 3 and 4 × 4. On 5 × 5 a stone in the middle must be answered beside it, diagonally.
      const centre = middle.filter(i => !s.b[i]);
      if (free.length === n*n) return n === 3 ? pick([4,0,2,6,8],rand) : pick(centre,rand);
      if (n === 5) return centre.length ? 12 : pick([6,8,16,18],rand);
      if (n === 3) return centre.length ? 4 : pick([0,2,6,8],rand);
      return pick(centre,rand);
    }
    // First try to force a win, then keep to squares that can't lose.
    const list = S.order(b,a,true);
    list.push(...free.filter(i => !list.includes(i)));
    if (a & a-1 && S.ask(a,b,false,12000)) for (const i of S.order(a,b,false)) if (S.ask(a|1<<i,b,true)) return i;
    if (n === 5) {
      for (const [steps,tries] of [[20000,3],[Infinity,25]]) {
        for (const i of list.slice(0,tries)) if (S.ask(b,a|1<<i,false,steps) === false) return i;
      }
    }
    // On the smaller boards take the safe square that leaves the most ways to go wrong.
    const safe = list.filter(i => !S.ask(b,a|1<<i,false)).slice(0, n === 3 ? 9 : 5);
    if (masks[n].every(l => l & b)) return safe[0];
    const traps = safe.map(i => free.filter(j => j !== i && S.ask(a|1<<i,b|1<<j,false)).length), best = Math.max(...traps);
    return pick(safe.filter((_,k) => traps[k] === best),rand);
  }

  // The nested game: random games from here, most of them along the branches that did well so far.
  function nested(s,level,rand) {
    const free = moves(s), me = s.turn, own = Array(9).fill(0), his = Array(9).fill(0);
    s.b.forEach((p,i) => { if (p) (p === me ? own : his)[i/9|0] |= 1 << i%9; });
    const big = p => s.small.reduce((m,v,q) => v === p ? m | 1 << q : m, 0);
    const takes = (side,i) => three[side[i/9|0] | 1 << i%9];
    const game = free.filter(i => takes(own,i) && three[big(me) | 1 << (i/9|0)]);
    if (game.length && (level > 1 || rand() < .6)) return pick(game,rand);
    if (level === 1) {
      const won = free.filter(i => takes(own,i));
      return pick(won.length && rand() < .5 ? won : free,rand);
    }
    if (level === 2) {
      let best = -Infinity, move;
      for (const i of free) {
        const q = i/9|0, to = i%9, after = own.slice(); after[q] |= 1 << to;
        const closed = s.small[to] || to === q && three[after[q]];
        let v = rand()*3 + (takes(own,i) ? 6 : 0) + (takes(his,i) ? 3 : 0) + (to === 4 ? 1 : to % 2 ? 0 : .5);
        if (closed) v -= 4;
        else for (let j = 0; j < 9; j++) {
          if (s.b[to*9+j] || to*9+j === i || !three[his[to] | 1 << j]) continue;
          v -= three[big(3-me) | 1 << to] ? 40 : 4;
          break;
        }
        if (v > best) { best = v; move = i; }
      }
      return move;
    }
    return search(s,rand,7000,performance.now() + 240);
  }
  // Boards are nine bit masks a side, so a whole random game costs a few microseconds.
  function search(s,rand,games,until) {
    const root = { own:[new Int16Array(9),new Int16Array(9)], big:[0,0], shut:0, next:s.next, side:s.turn-1 };
    s.b.forEach((p,i) => { if (p) root.own[p-1][i/9|0] |= 1 << i%9; });
    s.small.forEach((v,q) => { if (v) root.shut |= 1 << q; if (v === 1 || v === 2) root.big[v-1] |= 1 << q; });
    const own = [new Int16Array(9),new Int16Array(9)], big = [0,0], list = new Uint8Array(81);
    let shut, next, side;
    function step(i) {
      const q = i/9|0, m = own[side][q] |= 1 << i%9;
      let over = -1;
      if (three[m]) { shut |= 1 << q; big[side] |= 1 << q; if (three[big[side]]) over = side; }
      else if ((m | own[1-side][q]) === 511) shut |= 1 << q;
      if (over < 0 && shut === 511) over = 2;
      next = shut >> i%9 & 1 ? -1 : i%9;
      side = 1-side;
      return over;
    }
    function fill() {
      let n = 0;
      for (let q = next < 0 ? 0 : next, z = next < 0 ? 9 : next+1; q < z; q++) {
        if (shut >> q & 1) continue;
        const used = own[0][q] | own[1][q];
        for (let j = 0; j < 9; j++) if (!(used >> j & 1)) list[n++] = q*9+j;
      }
      return n;
    }
    const tree = { n:0, w:0, kids:null, move:-1 };
    for (let g = 0; g < games; g++) {
      if (!(g & 127) && g > 900 && performance.now() > until) break;
      own[0].set(root.own[0]); own[1].set(root.own[1]);
      big[0] = root.big[0]; big[1] = root.big[1]; shut = root.shut; next = root.next; side = root.side;
      let node = tree, over = -1;
      const path = [tree];
      while (over < 0) {
        if (!node.kids) {
          if (node !== tree && node.n < 2) break;
          const n = fill();
          node.kids = Array.from({length:n}, (_,k) => ({ n:0, w:0, kids:null, move:list[k] }));
        }
        let best = -1, kid;
        const log = Math.log(node.n+1);
        for (const k of node.kids) {
          const v = k.n ? k.w/k.n + .9*Math.sqrt(log/k.n) : 10 + rand();
          if (v > best) { best = v; kid = k; }
        }
        node = kid; path.push(node);
        over = step(node.move);
      }
      while (over < 0) {
        const n = fill();
        let i = list[rand()*n|0];
        // Finish the game when it is on the board. Random games miss that far too often.
        for (let k = 0; k < n; k++) {
          const q = list[k]/9|0;
          if (three[own[side][q] | 1 << list[k]%9] && three[big[side] | 1 << q]) { i = list[k]; break; }
        }
        over = step(i);
      }
      // A node keeps the result of the player who moved into it.
      let mover = 1-root.side;
      for (const v of path) { v.n++; v.w += over === 2 ? .5 : over === mover ? 1 : 0; mover = 1-mover; }
    }
    return tree.kids.reduce((x,y) => y.n > x.n ? y : x).move;
  }
  function choose(s,level,rand = Math.random) {
    if (s.winner == null) return (s.kind === 9 ? nested : smallBoard)(s,level,rand);
  }
  return { start, legal, moves, play, choose, lines, solver };
})();
if (typeof module !== 'undefined') module.exports = Xo;
// Shared by the paper and pencil games (tic-tac-toe, sea battle, dots and boxes, SOS): settings, the series,
// the dialogs, the end of a game and pens whose strokes draw themselves.
const Pencil = (() => {
  const $ = id => document.getElementById(id), cfg = JSON.parse($('cfg').textContent), T = cfg.t;
  const lang = document.documentElement.lang, key = 'solicards-'+cfg.game+'-'+lang, board = $('board');
  const read = (k,d) => { try { return JSON.parse(Soli.store.getItem(key+k)) ?? d; } catch { return d; } };
  const write = (k,v) => { try { Soli.store.setItem(key+k,JSON.stringify(v)); } catch { /* private window */ } };
  const rules = {...Object.fromEntries(cfg.options.map(o => [o.id,o.def])),...read('-rules',{})};
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const saved = read('',{});
  let level = read('-opt',2), series = saved.series || [0,0,0], starts = saved.starts || 0, game;
  board.classList.add('pencil');

  // Pens. Every path is one unit long, so one animation draws them all. Three hands take turns.
  const strokes = {
    x:[['M19 17C38 36 60 61 83 84','M81 16C62 37 39 60 17 83'],['M16 21C37 39 62 59 84 80','M83 19C60 38 41 62 20 85'],['M21 15C41 40 59 58 81 85','M85 21C64 41 37 58 16 80']],
    o:[['M57 15C32 11 14 30 16 53C18 75 37 87 56 84C77 81 88 63 84 43C80 24 65 14 47 16'],['M45 14C24 18 12 38 16 58C20 79 42 89 62 82C82 75 89 52 80 34C72 18 56 12 40 17'],['M61 17C39 9 17 23 15 47C13 70 31 87 53 85C75 83 88 65 85 44C82 26 69 14 52 15']],
    s:[['M73 27C65 12 36 12 30 29C25 44 43 48 53 51C68 55 79 62 72 77C64 90 33 88 26 72'],['M71 24C60 11 33 15 30 32C28 46 46 49 56 53C70 58 78 68 69 79C58 91 33 86 27 74'],['M75 29C68 14 40 10 31 26C24 41 41 47 52 50C66 54 77 60 74 74C69 90 37 90 25 75']]
  };
  const path = (d,n = 0) => `<path d="${d}" pathLength="1"${n ? ` style="--after:${n}"` : ''}/>`;
  const ink = (kind,i,cls = '') => `<svg class="ink ${cls}" viewBox="0 0 100 100" aria-hidden="true">${strokes[kind][(i*7+(i>>2))%3].map(path).join('')}</svg>`;
  // A ruler line that isn't quite straight, in any units.
  const rule = (x,y,X,Y,k = 0) => {
    const dx = X-x, dy = Y-y, bend = ((k*37%11)-5)/900;
    return path(`M${x} ${y}Q${(x+X)/2 + dy*bend} ${(y+Y)/2 - dx*bend} ${X} ${Y}`,k);
  };

  // Who begins: taking turns from game to game, always you, or always the computer.
  function first() {
    const you = rules.first === 1 || rules.first !== 2 && starts % 2 === 0;
    starts++;
    return you;
  }
  function count(result) { series[result]++; }
  const save = state => { if (!Friends.active) write('',{...state,series,starts}); };

  // A sure question before a game in progress is thrown away.
  const sure = document.createElement('dialog');
  let then;
  sure.className = 'sure';
  sure.innerHTML = `<p>${T.sure}</p><div><button>${T.keep}</button><button class="go">${T.neu}</button></div>`;
  document.body.append(sure);
  sure.onclick = e => {
    if (e.target === sure || e.target.closest('button')) sure.close();
    if (e.target.closest('.go')) then();
  };
  function ask(go) { if (game.busy()) { then = go; sure.showModal(); } else go(); }

  // Board sizes as buttons above the sheet, with one line that says what wins.
  const chips = cfg.options.find(o => o.chips), bar = document.createElement('div'), about = document.createElement('p');
  bar.className = 'chips'; about.className = 'about';
  if (chips) {
    bar.setAttribute('role','group'); bar.setAttribute('aria-label',chips.label);
    bar.innerHTML = chips.values.map((v,i) => `<button type="button" data-v="${v}">${chips.names?.[i] ?? v+' × '+v}</button>`).join('');
    bar.onclick = e => {
      const v = +e.target.dataset.v;
      if (!v || v === rules[chips.id]) return;
      ask(() => { rules[chips.id] = v; write('-rules',rules); game.fresh(); });
    };
  }
  function mark(value = rules[chips?.id]) {
    for (const b of bar.children) b.setAttribute('aria-pressed',+b.dataset.v === value);
    about.textContent = typeof T.about === 'string' ? T.about : T.about?.[value] ?? '';
    about.hidden = !about.textContent;
  }

  // Names, pens and the score of the series.
  const people = document.createElement('div');
  people.className = 'players';
  function players(list,label,value) {
    const one = p => `<span class="${p.pen}${p.on ? ' on' : ''}">${p.mark || ''}<em>${p.name}</em><b>${p.score}</b></span>`;
    people.innerHTML = one(list[0])+`<small>${label} <b dir="ltr">${value}</b></small>`+one(list[1]);
  }

  // The result takes the place of the status line. One tap starts the next game.
  const say = document.createElement('p'), end = $('end');
  say.className = 'tell'; say.setAttribute('role','status');
  end.setAttribute('role','status'); end.removeAttribute('aria-modal'); end.removeAttribute('aria-labelledby');
  end.querySelector('.fan').remove(); $('endb').remove();
  $('endgo').textContent = T.again;
  $('endgo').onclick = () => game.fresh();
  function tell(text,note = '') {
    // A room update (including a rematch request) must keep this player's review open.
    if (!Friends.active) { EndShow.reset(); end.hidden = true; }
    say.hidden = false; say.textContent = text;
    if (note) { const small = document.createElement('small'); small.textContent = note; say.append(small); }
  }
  function finish(text,detail) {
    say.hidden = true; $('endh').textContent = text;
    EndShow.review(T,[text,detail].filter(Boolean).join(' · '),{anchor:say,inline:true});
  }

  $('new').onclick = () => ask(() => game.fresh());
  $('opt').value = level;
  $('opt').onchange = e => write('-opt',level = +e.target.value);
  const panel = $('rulesBox');
  panel.innerHTML = `<h2>${T.rules}</h2>` + cfg.options.filter(o => !o.chips).map(o =>
    `<label class="opt"><span>${o.label}${o.note ? '<small>'+o.note+'</small>' : ''}</span><select data-o="${o.id}">${o.values.map((v,i) =>
      `<option value="${v}"${rules[o.id] === v ? ' selected' : ''}>${o.names?.[i] ?? v}</option>`).join('')}</select></label>`
  ).join('') + `<p class="note">${T.rulesNote}</p><button class="done">${T.done}</button>`;
  panel.onchange = e => {
    if (!e.target.dataset.o) return;
    rules[e.target.dataset.o] = +e.target.value;
    write('-rules',rules);
    if (!game.busy()) { if (e.target.dataset.o === 'first') starts = 0; game.fresh(); } // nothing played yet
  };
  panel.onclick = e => { if (e.target === panel || e.target.closest('.done')) panel.close(); };
  $('rules').onclick = () => panel.showModal();
  const sty = $('sty'), look = {table:'green',back:'red',cards:'classic'}, root = document.documentElement;
  try { Object.assign(look,JSON.parse(Soli.store.getItem('solicards-look'))); } catch { /* first visit */ }
  const paint = () => { for (const k in look) root.dataset[k] = look[k]; };
  paint();
  sty.innerHTML = '<div data-row="table">'+['green','blue','wine','night'].map(v =>
    `<button class="sw sw-table" data-v="${v}" aria-label="${T.styles?.table || 'Table'} ${T.styles?.[v] || v}"></button>`).join('')+'</div>';
  sty.onclick = e => {
    if (e.target === sty) return sty.close();
    if (!e.target.dataset.v) return;
    look.table = e.target.dataset.v; paint();
    try { Soli.store.setItem('solicards-look',JSON.stringify(look)); } catch { /* private window */ }
  };
  $('style').setAttribute('aria-label',T.style || 'Style');
  $('style').onclick = () => sty.showModal();

  // Arrow keys walk over a grid of buttons. The page keeps one tab stop per grid.
  function walk(grid,columns) {
    grid.addEventListener('keydown',e => {
      const step = { ArrowLeft:-1, ArrowRight:1, ArrowUp:-columns(), ArrowDown:columns() }[e.key];
      if (!step || !e.target.dataset.i) return;
      e.preventDefault();
      const list = [...grid.querySelectorAll('button')], from = list.indexOf(e.target), to = from+step;
      if (to < 0 || to >= list.length || Math.abs(step) === 1 && Math.floor(to/columns()) !== Math.floor(from/columns())) return;
      list[to].focus();
    });
  }
  // The computer waits a moment, so that your own stroke is finished first. When it goes on after a box, an SOS or a
  // hit, the whole turn counts as its last move.
  const think = (move,ms = 420,on = false) => {
    const wait = reduced.matches ? 70 : ms;
    return on ? setTimeout(move,Computer.delay(wait)) : Computer.schedule(move,wait);
  };

  // Friends: X and O, two colours, or plain players. The host stays on the left for the whole series.
  function pair(r) {
    const s = r.score || [0,0,0], done = r.end == null ? -1 : r.end < 0 ? 2 : r.end === r.host ? 0 : 1;
    const total = s.map((n,k) => n + (k === done ? 1 : 0)), host = r.host, mine = Friends.local || Friends.seat === host;
    const names = Friends.local ? [1,2].map(n => T.player.replace('{}',n)) : mine ? [T.you,T.friend] : [T.friend,T.you];
    const list = [{side:host+1,name:names[0],score:total[0]},{side:2-host,name:names[1],score:total[1]}];
    return { list:mine ? list : list.reverse(), draws:total[2] };
  }
  function begin(g) {
    game = g;
    board.append(tools,...(chips ? [bar,about] : []),people,...g.parts,say,end);
  }
  // "Play with a friend" and "Last move" sit among the other controls here, not above the sheet.
  const tools = document.createElement('div');
  tools.className = 'tools';
  function friends(...args) {
    Friends.mount(...args);
    tools.append($('friend-start'),$('last-move'));
  }
  return { $, cfg, T, lang, board, read, write, rules, saved, reduced, strokes, path, ink, rule, first, count, save, ask, mark, players, friends, tell, finish, walk, think, pair, begin,
    get level() { return level; }, get series() { return series; } };
})();
// Tic-tac-toe on squared paper. The position is saved after every mark; X is the blue pen and always begins.
(() => {
  const P = Pencil, {$,T,board,rules} = P, sheet = document.createElement('div');
  sheet.className = 'sheet';
  sheet.innerHTML = '<div class="grid"></div>';
  const grid = sheet.firstChild;
  let {S,me = 1} = P.saved, timer, cells, shown = -1, room;
  const pens = {1:'x',2:'o'};

  // The frame of each board in its own units. Boards of nine have one frame each and a bolder one around them.
  function frame() {
    const n = S.kind, lines = [];
    grid.style.setProperty('--n',n);
    sheet.dataset.kind = n;
    if (n !== 9) for (let k = 1; k < n; k++) lines.push(P.rule(k+.02,.05,k-.02,n-.05,k),P.rule(.05,k-.02,n-.05,k+.02,k+n));
    const cell = i => `<button type="button" data-i="${i}"></button>`;
    const thin = `<svg class="frame" viewBox="0 0 3 3" aria-hidden="true">${[1,2].map(k => P.rule(k,.16,k+.02,2.84,k)+P.rule(.16,k+.02,2.84,k,k+3)).join('')}</svg>`;
    grid.innerHTML = n === 9
      ? Array.from({length:9},(_,q) => `<div class="small" data-q="${q}">${Array.from({length:9},(_,j) => cell(q*9+j)).join('')}${thin}</div>`).join('')
      : S.b.map((_,i) => cell(i)).join('');
    grid.insertAdjacentHTML('beforeend',n === 9
      ? `<svg class="frame" viewBox="0 0 9 9" aria-hidden="true">${[3,6].map(k => P.rule(k+.02,.08,k-.02,8.92,k)+P.rule(.08,k-.02,8.92,k+.02,k+9)).join('')}</svg>`
      : `<svg class="frame" viewBox="0 0 ${n} ${n}" aria-hidden="true">${lines.join('')}</svg>`);
    cells = [...grid.querySelectorAll('button')];
    shown = -1;
  }
  const square = i => {
    const x = S.kind === 9 ? (i/9|0)%3*3 + i%3 : i%S.kind, y = S.kind === 9 ? (i/27|0)*3 + (i%9/3|0) : i/S.kind|0;
    return String.fromCharCode(65+x)+(y+1);
  };

  function render() {
    const done = S.winner != null, side = Friends.active ? Friends.me() : me, mine = !done && S.turn === side;
    const fresh = S.last >= 0 && S.last !== shown;
    for (const [i,e] of cells.entries()) {
      const p = S.b[i], ok = mine && Xo.legal(S,i);
      if (p && (!e.firstChild || i === S.last && fresh)) e.innerHTML = P.ink(pens[p],i,i === S.last && fresh ? 'draw' : '');
      else if (!p && e.firstChild) e.innerHTML = '';
      e.className = (p ? pens[p] : '')+(i === S.last ? ' last' : '')+(done && S.kind !== 9 && S.line.includes(i) ? ' won' : '');
      e.setAttribute('aria-label',square(i)+(p ? ' '+pens[p].toUpperCase() : ''));
      e.setAttribute('aria-disabled',!ok);
    }
    if (S.kind === 9) for (const box of grid.querySelectorAll('.small')) {
      const q = +box.dataset.q, p = S.small[q];
      const open = !done && !p && (S.next < 0 || S.next === q);
      box.className = 'small'+(open ? ' open' : '')+(p ? ' shut' : '')+(done && S.line.includes(q) ? ' won' : '');
      const mark = box.querySelector('.big');
      if ((p === 1 || p === 2) && !mark) box.insertAdjacentHTML('beforeend',P.ink(pens[p],q,'big '+pens[p]+(fresh ? ' draw' : '')));
      else if (!p && mark) mark.remove();
    }
    shown = S.last;
    const pen = p => `<svg class="ink pen" viewBox="0 0 100 100" aria-hidden="true">${P.strokes[pens[p]][0].map(P.path).join('')}</svg>`;
    if (Friends.active) {
      const {list,draws} = P.pair(room);
      P.players(list.map(p => ({...p,pen:pens[p.side],mark:pen(p.side),on:!done && S.turn === p.side})),T.draws,draws);
    } else {
      const [w,l,d] = P.series;
      P.players([{name:T.you,side:me,score:w},{name:T.cpu,side:3-me,score:l}].map(p => ({...p,pen:pens[p.side],mark:pen(p.side),on:!done && S.turn === p.side})),T.draws,d);
    }
    P.mark(S.kind);
    $('hint').disabled = !mine;
    if (!done) P.tell(Friends.active ? '' : mine ? T.turn : T.thinking);
    else if (!Friends.active) P.finish(!S.winner ? T.draw : S.winner === me ? T.won : T.lost,S.winner ? T.ending.row.replace('{}',S.kind===9?3:Xo.lines[S.kind][0].length) : '');
    else P.tell('');
    board.dataset.turn = done ? 'end' : mine ? 'me' : 'cpu';
  }
  function update() {
    clearTimeout(timer);
    P.save({S,me});
    render();
    if (S.winner == null && S.turn !== me) timer = P.think(() => play(Xo.choose(S,P.level)));
  }
  function play(i) {
    if (Friends.play(i)) return;
    const mine = S.turn === me;
    if (!Xo.play(S,i)) return;
    if (mine) Soli.played();
    if (S.winner != null) P.count(!S.winner ? 2 : S.winner === me ? 0 : 1);
    update();
  }
  grid.onclick = e => {
    const b = e.target.closest('button');
    if (!b || S.winner != null || S.turn !== (Friends.active ? Friends.me() : me)) return;
    const i = +b.dataset.i;
    if (Xo.legal(S,i)) play(i);
    else if (S.kind === 9 && !S.b[i]) { // show once more where the mark has to go
      for (const box of grid.querySelectorAll('.open')) { box.classList.remove('nudge'); void box.offsetWidth; box.classList.add('nudge'); }
    }
  };
  P.walk(grid,() => S.kind === 9 ? 9 : S.kind);
  $('hint').onclick = () => {
    for (const c of cells) if (c.classList.contains('tip')) { c.innerHTML = ''; c.classList.remove('tip'); }
    const i = Xo.choose(S,3), e = cells[i];
    e.innerHTML = P.ink(pens[me],i,'draw'); e.classList.add('tip');
  };
  function fresh() {
    Computer.reset();
    clearTimeout(timer);
    S = Xo.start({kind:rules.kind}); me = P.first() ? 1 : 2;
    frame(); update();
  }
  // Nothing is lost by leaving a board with one mark on it, or a small one at any time.
  P.begin({ parts:[sheet], fresh, busy:() => S.winner == null && (S.kind === 9 ? S.left < 79 : S.kind > 3 && S.left < S.kind**2-2) });
  P.friends(Xo,rules,(s,r) => {
    clearTimeout(timer);
    const other = !S || s.kind !== S.kind || !cells;
    S = s; room = r;
    if (other || S.last < 0 || S.b.some((p,i) => !p && cells[i].firstChild)) frame();
    render();
  },() => '',['X','O']);
  Friends.solo(() => { if (S) { frame(); shown = S.last; update(); } else fresh(); });
})();
