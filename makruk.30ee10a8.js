 
var Makruk = (() => {
  const P=1, N=2, S=3, M=4, R=5, K=6, F=7, CLAIM=16384;
  const squares=Array.from({length:64},(_,i)=>i+(i&56));
  const index=a=>a.charCodeAt(0)-97+16*(+a[1]-1);
  const name=i=>String.fromCharCode(97+(i&7))+((i>>4)+1);
  const from=m=>m&127, to=m=>(m>>7)&127;
  const diag=[15,-15,17,-17], straight=[1,-1,16,-16], around=diag.concat(straight);
  const horse=[14,-14,18,-18,31,-31,33,-33], values=[0,10,30,25,18,50,0,18];
  const steps=[[],[],horse,diag,diag,straight,around,diag];
  const material=p=>Math.sign(p)*values[Math.abs(p)];
  const key=s=>s.turn+':'+squares.map(i=>String.fromCharCode(72+s.b[i])).join('');

  function check(b,side) {
    const k=b.indexOf(side*K);
    for (const d of horse) if (!((k+d)&136) && b[k+d]===-side*N) return true;
    for (const d of diag) {
      if ((k+d)&136) continue;
      const t=-side*b[k+d];
      if (t===K || t===S || t===M || t===F || (t===P && d*side>0)) return true;
    }
    for (const d of straight) {
      for (let j=k+d; !(j&136); j+=d) {
        if (!b[j]) continue;
        if (b[j]===-side*R || (j===k+d && (b[j]===-side*K || (d===16*side && b[j]===-side*S)))) return true;
        break;
      }
    }
    return false;
  }

  function moves(s,first=false) {
    const {b,turn}=s, out=[];
    if (s.result) return out;
    function tryMove(i,j) {
      const p=b[i], q=b[j];
      if (q*turn>=1 || q===-turn*K) return;
      b[j]=p; b[i]=0;
      if (!check(b,turn)) out.push(i+128*j);
      b[i]=p; b[j]=q;
    }
    for (const i of squares) {
      const t=turn*b[i];
      if (t<=0) continue;
      if (t===P || t===S) {
        const j=i+16*turn;
        if (!(j&136) && (!b[j] || t===S)) tryMove(i,j);
        if (t===P) for (const h of [j-1,j+1]) if (!(h&136) && b[h]*turn<0) tryMove(i,h);
      }
      for (const d of steps[t]) {
        for (let j=i+d; !(j&136); j+=d) {
          tryMove(i,j);
          if (b[j] || t!==R) break;
        }
      }
      if (first && out.length) break;
    }
    return out;
  }

  function countFor(s,previous) {
    let balance=0, size=0, boats=0, khon=0, horses=0, white=0;
    for (const i of squares) {
      const p=s.b[i];
      if (!p) continue;
      if (Math.abs(p)===P) return null;
      balance+=material(p);
      size++;
      if (p>0) white++;
      if (Math.abs(p)===R) boats++;
      if (Math.abs(p)===S) khon++;
      if (Math.abs(p)===N) horses++;
    }
    if (size===2) return null;
    const bare=white===1 || size-white===1;
    const side=balance ? -Math.sign(balance) : previous?.side || s.turn;
    if (previous && previous.side===side && previous.bare===bare) return {...previous};
    const limit=!bare ? 64 : boats===2 ? 8 : boats ? 16 : khon===2 ? 22 : horses===2 ? 32 : khon ? 44 : 64;
     
    return {side,bare,limit,value:bare ? size : 0,active:!!s.auto || !!previous?.active && previous.side===side,started:false};
  }
  const canClaim=s=>!!s.count && !s.result && !s.count.active && s.count.side===s.turn;
  const finalReply=s=>!!s.count?.started && s.count.side===s.turn && s.count.value===s.count.limit;
  function remaining(s) {
    const c=s.count;
    if (!c?.active) return null;
    if (s.result) return 0;
    return c.limit-c.value+Number(s.turn!==c.side);
  }
  function finish(s,why,winner=0) { s.result={why,winner}; }
  function settle(s,expired=false) {
    if (!moves(s,true).length) {
      if (check(s.b,s.turn)) finish(s,'mate',-s.turn);
      else finish(s,'stalemate');
    } else if (expired) finish(s,'count');
    else if (s.count && !s.count.started && s.count.value>=s.count.limit) finish(s,'overLimit');
    else if (!s.count && s.b.filter(Boolean).length===2) finish(s,'kings');
    else if (s.history.filter(x=>x===s.history.at(-1)).length>=3) finish(s,'repeat');
    return s;
  }
  function position(b,turn=1,auto=1) {
    const s={b,turn,auto,last:0,result:null};
    s.count=countFor(s,null);
    s.history=[key(s)];
    return settle(s);
  }
  function start(o={}) {
    const b=Array(128).fill(0);
    [R,N,S,K,M,S,N,R].forEach((p,i)=>{
      b[i]=p; b[119-i]=-p; b[32+i]=P; b[87-i]=-P;
    });
    return position(b,1,o.auto??1);
  }
  function after(s,m) {
    const b=s.b.slice(), i=from(m), j=to(m), side=s.turn;
    const pawn=b[i]===P*side, take=b[j];
    b[j]=pawn && j>>4===(side>0?5:2) ? side*F : b[i];
    b[i]=0;
    const next={b,turn:-side,auto:s.auto,last:m,result:null};
    const old=s.count;
    const expired=old?.started && old.side!==side && old.value===old.limit;
    const c=next.count=!expired && (pawn || take) ? countFor(next,old) : old && {...old};
     
    if (c && old && old.side===side && c.side===side && old.bare===c.bare) {
      if (m&CLAIM) c.active=true;
      if (c.active) { c.started=true; c.value++; }
    }
    next.history=pawn || take ? [key(next)] : [...s.history,key(next)];
    return settle(next,expired);
  }
  function play(s,m) {
    if (!Number.isInteger(m) || m<0 || m>=2*CLAIM || (m&CLAIM) && !canClaim(s) || !moves(s).includes(m&16383)) return false;
    Object.assign(s,after(s,m));
    return true;
  }

  const center=i=>7-Math.abs(3.5-(i&7))-Math.abs(3.5-(i>>4));
  function score(s) {
    let score=0;
    for (const i of squares) {
      const p=s.b[i];
      if (!p) continue;
      const t=Math.abs(p), side=Math.sign(p);
      score+=material(p)*10+side*(t===P ? 6*(side>0?i>>4:7-(i>>4)) : t===K && !s.count ? 0 : center(i)*2);
    }
     
    if (s.count?.bare) {
      const side=s.count.side, a=s.b.indexOf(side*K), b=s.b.indexOf(-side*K);
      const distance=Math.max(Math.abs((a&7)-(b&7)),Math.abs((a>>4)-(b>>4)));
      score+=side*(center(a)*5+distance*3);
    }
    return score*s.turn;
  }
  const win=100000;
  function ordered(s) {
    const claim=canClaim(s)?CLAIM:0;
    const priority=m=>10*Math.abs(material(s.b[to(m)]))+center(to(m))-center(from(m));
    return moves(s).sort((a,b)=>priority(b)-priority(a)).map(m=>m+claim);
  }
  function choose(s,level,random=Math.random) {
    const list=ordered(s);
    if (!list.length) return null;
    if (level===1) {
      const takes=list.filter(m=>s.b[to(m)]);
      const pool=takes.length?takes:list;
      return pool[Math.floor(random()*pool.length)];
    }
     
    let budget=45000, best=list[0];
    function search(node,depth,alpha,beta,ply) {
      if (node.result) return node.result.winner ? ply-win : 0;
      if (!depth) return score(node)-(check(node.b,node.turn)?6:0);
      let value=-Infinity;
      for (const m of ordered(node)) {
        if (--budget<0) break;
        value=Math.max(value,-search(after(node,m),depth-1,-beta,-alpha,ply+1));
        alpha=Math.max(alpha,value);
        if (alpha>=beta || value===win-ply-1) break;
      }
      return value;
    }
    const replies=remaining(s);
    const depth=level===2 ? 2 : replies===null ? 3 :
      Math.min(7,2*replies-Number(s.count.side!==s.turn));
    for (let d=1;d<=depth;d++) {
      let high=-Infinity, pick=best;
      for (const m of list) {
        const value=-search(after(s,m),d-1,-Infinity,-high,1);
        if (budget<0) return best;
        if (value>high) { high=value; pick=m; }
        if (high===win-1) break;
      }
      best=pick;
      if (Math.abs(high)>win-100) break;
      list.splice(list.indexOf(best),1); list.unshift(best);
    }
    return best;
  }
  return {P,N,S,M,R,K,F,CLAIM,squares,index,name,from,to,check,start,position,moves,after,play,remaining,finalReply,canClaim,choose};
})();
if (typeof module!=='undefined') module.exports=Makruk;
 
 
var ChessBoard = ((C, art) => function(el, options = {}) {
  const {name, from, to, promo} = C, pack = (i, j, p = 0) => i + 128 * j + (p << 14);
  const o = {side:1, movable:[], marks:{}, look:{}, words:{}, coords:true};
  const cells = [], drawn = [];  
  let selected, shown = Array(128).fill(0), way = 0, drag, settle, chooser, hand = 0, sketch, cursor = 0, typed = false, painted = '', touched;  
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const free = () => o.movable === 'free', list = () => Array.isArray(o.movable) ? o.movable : [];
  const mine = () => o.mine ?? o.position?.turn ?? 0;
  const picture = v => (o.art || art)(v, o.look.pieces);
  const xy = i => o.side > 0 ? [i & 7, 7 - (i >> 4)] : [7 - (i & 7), i >> 4];
  const label = v => (v > 0 ? o.words.white : o.words.black) + ', ' + o.words.pieces?.[Math.abs(v) - 1];

  el.classList.add('ch-board');
  for (const i of C.squares) {
    const cell = document.createElement('button');
    cell.type = 'button'; cell.tabIndex = -1;
    cell.dataset.i = i; cell.dataset.sq = name(i);
    cells[i] = {cell, piece:0, look:'', text:''};
  }
  const overlay = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  overlay.setAttribute('viewBox', '0 0 800 800'); overlay.setAttribute('aria-hidden', 'true');
  overlay.classList.add('ch-arrow');

   
  function reach(i) {
    if (free() || i === undefined) return [];
    const now = list().filter(m => from(m) === i);
    if (now.length || !o.ahead || list().length) return now;
    const v = shown[i], a = Math.abs(v), p = Math.sign(v), out = [];
    for (const j of C.squares) {
      const dx = Math.abs((j & 7) - (i & 7)), dy = (j >> 4) - (i >> 4), up = dy * p, h = Math.abs(dy);
      if (j === i) continue;
      const first = (i >> 4) === (p > 0 ? 1 : 6), home = (i & 7) === 4 && (i >> 4) === (p > 0 ? 0 : 7);
      if (a === 1 ? up === 1 && dx < 2 || up === 2 && !dx && first : a === 2 ? dx * h === 2 : a === 3 ? dx === h
        : a === 4 ? !dx || !h : a === 5 ? dx === h || !dx || !h : dx < 2 && h < 2 || home && !h && dx === 2)
        out.push(pack(i, j, a === 1 && (j >> 4) % 7 === 0 ? 5 : 0));
    }
    return out;
  }
  const can = i => free() ? shown[i] !== 0 : !!shown[i] && (!mine() || shown[i] * mine() > 0) && (list().length > 0 || !!o.ahead);

  function orient() {
    if (way === o.side) return;
    way = o.side;
    el.replaceChildren(...C.squares.map((_, n) => cells[C.squares[way > 0 ? n ^ 56 : n ^ 7]].cell), overlay);
    for (const i of C.squares) {
      const [x, y] = xy(i), {cell} = cells[i];
      cell.classList.toggle('ch-dark', !(((i >> 4) + i) & 1));
      cells[i].dark = !(((i >> 4) + i) & 1);
      cell.querySelectorAll('small').forEach(e => e.remove());
      if (!o.coords) continue;
      if (!x) cell.insertAdjacentHTML('afterbegin', '<small>' + name(i)[1] + '</small>');
      if (y === 7) cell.insertAdjacentHTML('afterbegin', '<small class="file">' + name(i)[0] + '</small>');
    }
  }
  function put(i, v) {
    const c = cells[i], look = v + '/' + (o.look.pieces || '');
    if (c.piece === look) return;
    c.piece = look;
    c.svg?.remove(); c.svg = null;
    if (v) { c.cell.insertAdjacentHTML('beforeend', picture(v)); c.svg = c.cell.lastElementChild; }
  }
   
  function glide(old, next) {
    if (o.still || calm()) return;
    const gone = C.squares.filter(i => old[i] && old[i] !== next[i]), come = C.squares.filter(i => next[i] && old[i] !== next[i]);
    if (gone.length > 12) return;
    const far = (i, j) => Math.hypot((i & 7) - (j & 7), (i >> 4) - (j >> 4));
    for (const j of come) {
      const same = gone.filter(i => old[i] === next[j]);
      const start = (same.length ? same : gone.filter(i => Math.abs(old[i]) === 1 && old[i] * next[j] > 0 && (j >> 4) % 7 === 0))
        .sort((a, b) => far(a, j) - far(b, j))[0];
      if (start === undefined) continue;
      gone.splice(gone.indexOf(start), 1);
      const [x, y] = xy(j), [u, v] = xy(start), {cell, svg} = cells[j];
      const back = settle?.to === j ? settle : null;
      const first = back ? {translate:back.x + 'px ' + back.y + 'px', scale:back.scale} : {translate:(u - x) * 100 + '% ' + (v - y) * 100 + '%', scale:1};
      if (old[j] && old[j] * next[j] < 0 && !back) {
        cell.insertAdjacentHTML('afterbegin', picture(old[j]));
        const ghost = cell.firstElementChild;
        ghost.classList.add('ch-gone');
        ghost.animate([{opacity:1}, {opacity:1, offset:.6}, {opacity:0}], {duration:180, fill:'forwards'}).finished.then(() => ghost.remove(), () => ghost.remove());
      }
      cell.classList.add('ch-moving');
      svg.animate([first, {translate:'0 0', scale:1}], {duration:back ? 90 : 175, easing:'ease-out'})
        .finished.catch(() => {}).then(() => cell.classList.remove('ch-moving'));
    }
  }
  function arrows() {
    const all = [...(o.marks.arrows || []), ...drawn], key = all.map(a => [a.from, a.to, a.kind, way]).join('|');
    if (key === painted) return;
    painted = key;
     
    const far = a => { const [x, y] = xy(a.from), [u, v] = xy(a.to); return Math.hypot(u - x, v - y); };
    overlay.innerHTML = all.sort((a, b) => far(b) - far(a)).map(a => {
      const [x, y] = xy(a.from), [u, v] = xy(a.to), len = 100 * far(a), kind = 'ch-' + (a.kind || 'hint');
      if (!len) return `<circle class="${kind} ch-ring" cx="${x * 100 + 50}" cy="${y * 100 + 50}" r="44"/>`;
      const turn = `translate(${x * 100 + 50} ${y * 100 + 50}) rotate(${Math.atan2(v - y, u - x) * 180 / Math.PI})`;
      if (a.kind === 'line' && len < 150) return '';  
      return a.kind === 'line' ? `<path class="${kind}" transform="${turn}" d="M34 0H${len - 34}"/>`
        : `<path class="${kind}" transform="${turn}" d="M20 -8H${len - 40}V-23L${len - 6} 0L${len - 40} 23V8H20Z"/>`;
    }).join('');
  }
  function draw() {
    orient();
    const m = o.marks, moves = reach(selected), has = (all, i) => !!all?.includes(i);
    const last = m.last ? [from(m.last), to(m.last)] : [], ahead = o.next ? [from(o.next), to(o.next)] : [];
    const passing = Math.abs(shown[selected] || 0) === 1 ? o.position?.ep : -1;
    const targets = new Map(moves.map(m => [to(m), shown[to(m)] || to(m) === passing]));
    for (const i of C.squares) {
      const c = cells[i], v = shown[i], capture = targets.get(i), aim = targets.has(i);
      put(i, v);
      const look = [c.dark && 'ch-dark', i === m.check && 'ch-check', has(m.mate, i) && 'ch-mate', i === selected ? 'ch-picked'
        : has(ahead, i) ? 'ch-ahead' : has(last, i) && 'ch-last', aim && (capture ? 'ch-take' : 'ch-dot'), has(m.dots, i) && 'ch-dot',
      has(m.danger, i) && 'ch-danger', has(m.good, i) && 'ch-good', has(m.bad, i) && 'ch-bad', can(i) && 'ch-ready'].filter(Boolean).join(' ');
      if (look !== c.look) c.cell.className = c.look = look;
      const text = name(i) + (v ? ' ' + label(v) : '') + (aim ? capture ? ' ×' : ' ·' : '') + '/' + (i === selected);
      if (text !== c.text) {
        c.text = text;
        c.cell.setAttribute('aria-label', text.slice(0, text.lastIndexOf('/')));
        c.cell.setAttribute('aria-pressed', i === selected);
      }
    }
    if (cells[cursor].cell.tabIndex) cells[cursor].cell.tabIndex = 0;
    arrows();
  }

   
  function set(change = {}, {still = false} = {}) {
    const before = shown, turned = change.side && change.side !== o.side, looks = JSON.stringify(o.look);
    if (typeof change.position === 'string') change = {...change, position:C.parse(change.position)};
    Object.assign(o, change);
    if (change.look && JSON.stringify(o.look) !== looks) {
      el.dataset.board = o.look.board || ''; el.dataset.pieces = o.look.pieces || '';
    }
    if (change.position || change.movable || turned) { if (chooser) dismiss(); if (drag?.svg) release(); }
    if (change.position) {
      shown = change.position.b.slice();
      if (!('selected' in change)) selected = touched = undefined;
      drawn.length = 0;
    }
    if ('selected' in change) { selected = change.selected; if (selected !== touched) touched = undefined; }
    if (selected !== undefined && !shown[selected]) selected = undefined;
    if (!cells[cursor].cell.isConnected) cursor = C.index(o.side > 0 ? 'e2' : 'e7');
    const old = before.slice();
    draw();
    if (change.position && !still && !turned) glide(old, shown);
  }
  function select(i) {
    if (selected === i) return;
    selected = touched = i; draw();
    o.onSelect?.(i);
  }

  function commit(moves, dragged) {
    if (moves.length > 1) return choose(moves, dragged);
    const m = moves[0], before = o.position;
    if (o.ahead && !list().length) { settle = null; selected = undefined; o.next = m; draw(); o.onAhead?.(m); return; }
    const answer = o.onMove?.(m, {dragged});
    settle = null;
    if (answer === false || o.position !== before) return;
     
    shown = C.after(before, m).b; selected = undefined; draw();
  }
  function attempt(i, j, dragged = false) {
    if (free()) { selected = undefined; o.onPlace?.(i, j, shown[i]); settle = null; draw(); return true; }
    const moves = reach(i).filter(m => to(m) === j);
    if (moves.length) { commit(moves, dragged); return true; }
    settle = null;
    o.onRefuse?.(i, j);
    return false;
  }
   
  function choose(moves, dragged) {
    const goal = to(moves[0]), [x, y] = xy(goal), p = Math.sign(shown[from(moves[0])]);
    settle = null;
    dismiss();
    chooser = document.createElement('div');
    chooser.className = 'ch-promo'; chooser.setAttribute('role', 'group'); chooser.setAttribute('aria-label', o.words.promote || '');
    chooser.innerHTML = [5, 2, 4, 3].map((a, n) => {
      const m = moves.find(m => promo(m) === a), row = y ? 8 - n : n + 1;
      return m ? `<button type="button" data-m="${m}" aria-label="${label(a * p)}" style="grid-area:${row}/${x + 1}">${picture(a * p)}</button>` : '';
    }).join('');
     
    let begun = false;
    chooser.onpointerdown = () => { begun = true; };
    chooser.onclick = e => {
      if (e.detail && !begun) return;
      const b = e.target.closest('button');
      dismiss();
      if (b) commit([+b.dataset.m], dragged); else { selected = undefined; draw(); o.onSelect?.(); }
    };
    el.append(chooser);
    cells[from(moves[0])].cell.classList.add('ch-away');
    cells[from(moves[0])].look = '';
    if (typed) chooser.querySelector('button').focus({preventScroll:true});
    o.onChoose?.(moves);
  }
  function dismiss() { chooser?.remove(); chooser = null; }
  function tap(i) {
    if (hand) { o.onPlace?.(-1, i, hand); return; }
    if (chooser) { dismiss(); draw(); }
    if (selected !== undefined && selected !== i && reach(selected).some(m => to(m) === i)) return attempt(selected, i);
    if (selected !== undefined && free() && selected !== i) return attempt(selected, i);
     
    if (can(i) && selected === i && touched !== i) { touched = i; return; }
    if (can(i)) return select(selected === i ? undefined : i);
    if (o.next) { o.next = 0; draw(); o.onAhead?.(0); return; }
    if (selected !== undefined) return attempt(selected, i);
    o.onTap?.(i);
  }

  const square = (x, y) => {
    const u = Math.floor((x - drag.box.left) * 8 / drag.box.width), v = Math.floor((y - drag.box.top) * 8 / drag.box.height);
    if (u < 0 || v < 0 || u > 7 || v > 7) return -1;
    return o.side > 0 ? u + 16 * (7 - v) : 7 - u + 16 * v;
  };
  function light(i) {
    if (drag.over === i) return;
    cells[drag.over]?.cell.classList.remove('ch-over');
    drag.over = i;
    cells[i]?.cell.classList.add('ch-over');
  }
  function release() {
    light(-1);
    const {svg, i} = drag;
    drag.svg = null;
    if (svg) { svg.classList.remove('ch-drag', 'ch-touch'); svg.style.translate = ''; }
    cells[i]?.cell.classList.remove('ch-lift');
  }
  el.addEventListener('pointerdown', e => {
    typed = false;
    if (e.target.closest('.ch-promo')) return;
    const cell = e.target.closest('button');
    if (!cell || !e.isPrimary) return;
    if (drag) { if (drag.svg) release(); drag = null; }
    const i = +cell.dataset.i;
    if (e.button === 2) { sketch = i; return; }
    if (e.button !== 0) return;
    if (drawn.length) { drawn.length = 0; arrows(); }
    drag = {i, x:e.clientX, y:e.clientY, id:e.pointerId, box:el.getBoundingClientRect(), own:!hand && can(i), was:selected === i && touched === i, over:-1, touch:e.pointerType !== 'mouse'};
    try { el.setPointerCapture(e.pointerId); } catch {}
     
    if (drag.own && !free() && selected !== i) { if (chooser) dismiss(); select(i); }
  });
  function follow(e) {
    if (!drag || drag.id !== e.pointerId || !drag.own) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.svg) {
      if (Math.hypot(dx, dy) < 4) return;
      const c = cells[drag.i];
      if (!c.svg || !can(drag.i)) return;
      if (selected !== drag.i) select(drag.i);
      drag.svg = c.svg;
      c.cell.classList.add('ch-lift');
      c.svg.classList.add('ch-drag');
      if (drag.touch) c.svg.classList.add('ch-touch');
    }
    const size = drag.box.width / 8, [x, y] = xy(drag.i);
     
    drag.dx = e.clientX - drag.box.left - (x + .5) * size;
    drag.dy = e.clientY - drag.box.top - (y + .5) * size - (drag.touch ? size * .62 : 0);
    drag.svg.style.translate = drag.dx + 'px ' + drag.dy + 'px';
    light(square(e.clientX, e.clientY));
  }
  el.addEventListener('pointermove', follow);
  function end(e, lost) {
    if (!drag || drag.id !== e.pointerId) return;
    if (!lost && drag.touch) follow(e);
    const d = drag, j = lost ? -1 : square(e.clientX, e.clientY), svg = d.svg, away = [e.clientX - d.x, e.clientY - d.y];
    if (svg) release();
    drag = null;
    if (!svg) {
      if (lost) return;
      if (!d.own && Math.abs(away[0]) > 36 && Math.abs(away[0]) > 2 * Math.abs(away[1])) return o.onStep?.(away[0] < 0 ? 1 : -1);
      if (j !== d.i) return;
       
      if (d.own && !d.was && selected === d.i) { touched = d.i; return; }
      return tap(d.i);
    }
    const size = d.box.width / 8, [x, y] = xy(d.i), scale = d.touch ? 1.5 : 1.12;
    if (j >= 0 && j !== d.i || free()) {
      const [u, v] = xy(Math.max(0, j));
      settle = {to:j, x:d.dx + (x - u) * size, y:d.dy + (y - v) * size, scale};
      if (attempt(d.i, j, true) && !(free() && shown[d.i])) return;
    }
    if (cells[d.i].svg === svg && !calm()) {
      cells[d.i].cell.classList.add('ch-moving');
      svg.animate([{translate:d.dx + 'px ' + d.dy + 'px', scale}, {translate:'0 0', scale:1}], {duration:140, easing:'ease-out'})
        .finished.catch(() => {}).then(() => cells[d.i].cell.classList.remove('ch-moving'));
    }
  }
  el.addEventListener('pointerup', e => {
    if (e.button === 2 && sketch !== undefined) {
      drag = {box:el.getBoundingClientRect()};
      const j = square(e.clientX, e.clientY), n = drawn.findIndex(a => a.from === sketch && a.to === j);
      drag = null;
      if (n >= 0) drawn.splice(n, 1); else if (j >= 0) drawn.push({from:sketch, to:j, kind:'mine'});
      sketch = undefined; arrows();
      return;
    }
    end(e);
  });
  el.addEventListener('pointercancel', e => end(e, true));
  el.addEventListener('contextmenu', e => { if (!e.target.closest('.ch-promo')) e.preventDefault(); });
  el.addEventListener('dragstart', e => e.preventDefault());

   
  el.addEventListener('click', e => {
    const cell = e.target.closest('[data-i]');
    if (cell && !e.detail) { typed = true; tap(+cell.dataset.i); }
  });
  el.addEventListener('focusin', e => {
    const cell = e.target.closest('[data-i]');
    if (!cell) return;
    cells[cursor].cell.tabIndex = -1;
    cell.tabIndex = 0;
    cursor = +cell.dataset.i;
    if (Soli.keyed(cell)) typed = true;
  });
  el.addEventListener('keydown', e => {
    if (e.key === 'Escape' && (chooser || selected !== undefined)) {
      const back = chooser ? from(+chooser.querySelector('button').dataset.m) : selected;
      dismiss(); selected = undefined; draw(); o.onSelect?.(); focus(back);
      e.preventDefault(); e.stopPropagation();
      return;
    }
    const d = {ArrowLeft:-1, ArrowRight:1, ArrowUp:16, ArrowDown:-16}[e.key];
    if (!d || !typed) return;
    e.preventDefault(); e.stopPropagation();
    if (chooser) {
      const all = [...chooser.children], n = all.indexOf(document.activeElement);
      all.at((n + (d > 0 ? 1 : -1)) % all.length).focus({preventScroll:true});
    } else {
      const next = cells[cursor + d * o.side]?.cell;
      next?.focus({preventScroll:true});
      next?.scrollIntoView({block:'nearest',inline:'nearest'});  
    }
  });
  const focus = i => cells[i]?.cell.focus({preventScroll:true});

   
  function carry(v, e) {
    const box = el.getBoundingClientRect(), size = box.width / 8, touch = e.pointerType !== 'mouse';
    const fly = document.createElement('div');
    fly.className = 'ch-fly'; fly.innerHTML = picture(v); el.append(fly);
    const at = e => { fly.style.translate = e.clientX - box.left - size / 2 + 'px ' + (e.clientY - box.top - size / 2 - (touch ? size * .62 : 0)) + 'px'; light(square(e.clientX, e.clientY)); };
    drag = {box, over:-1, id:-1};
    at(e);
    const id = e.pointerId;
    const move = e => { if (e.pointerId === id) at(e); }, done = e => {
      if (e.pointerId !== id) return;
      const j = e.type === 'pointerup' ? square(e.clientX, e.clientY) : -1;
      light(-1); drag = null; fly.remove();
      removeEventListener('pointermove', move); removeEventListener('pointerup', done); removeEventListener('pointercancel', done);
      o.onPlace?.(-1, j, v);
    };
    addEventListener('pointermove', move); addEventListener('pointerup', done); addEventListener('pointercancel', done);
  }

  set(options, {still:true});
  return {set, select, tap, focus, carry, choose, xy, element:el,
    hold(v) { hand = v || 0; selected = undefined; draw(); },  
    cell:i => cells[i].cell,
    get selected() { return selected; }, get choosing() { return !!chooser; }, get position() { return o.position; }, get side() { return o.side; }};
})(Makruk, MakrukArt);
 
function MakrukArt(p) {
  const white=p>0, t=Math.abs(p), wood=white?'#fff5d5':'#392325', line=white?'#532e1c':'#211415';
  const rim=white?'#cea16a':'#854a38', cut=white?'#945827':'#f3c488';
  const foot='<path d="M8 40Q8 37 12 35L14 32H34L36 35Q40 37 40 40Q24 45 8 40Z"/>'+
    '<path d="M12 35Q24 38 36 35" fill="none" stroke="'+cut+'"/>';
  const dome='M10 26A14 8 0 1 1 38 26V30A14 8 0 0 1 10 30Z';
  let shape;
  if (t===1 || t===7) {
    shape='<g transform="translate(0 -3)"><path fill="'+rim+'" d="'+dome+'"/><ellipse cx="24" cy="25" rx="14" ry="8"/>'+
      (t===1?'<path d="M14 24Q24 16 34 24" fill="none" stroke="'+cut+'"/>':
        '<ellipse cx="24" cy="25" rx="9" ry="5" fill="'+rim+'"/><ellipse cx="24" cy="26" rx="6" ry="3" fill="'+wood+'"/>')+'</g>';
  } else if (t===5) {
    shape='<path d="M7 36Q10 32 10 27L6 18Q24 10 42 18L38 27Q38 32 41 36Q24 43 7 36Z"/>'+
      '<ellipse cx="24" cy="18" rx="18" ry="6"/><ellipse cx="24" cy="18" rx="11" ry="3" fill="'+rim+'"/>'+
      '<path d="M10 27Q24 32 38 27M10 31Q24 36 38 31" fill="none" stroke="'+cut+'"/>';
  } else if (t===2) {
    shape='<path d="M12 36Q13 30 24 22L20 20L12 25Q6 26 6 20L15 10L14 5L21 8L25 5L25 9Q39 12 37 35Z"/>'+
      '<path d="M25 10Q32 17 30 22L23 31M27 12L32 10M30 16L35 14M31 20L37 19M30 24L37 24" fill="none" stroke="'+cut+'"/>'+
      '<circle cx="18" cy="14" r="1.6" fill="'+cut+'" stroke="none"/>'+foot;
  } else {
    const crown=t===6?'M13 32Q19 27 14 23L10 19L16 17L13 14Q21 12 24 3Q27 12 35 14L32 17L38 19L34 23Q29 27 35 32Z':
      t===3?'M13 32Q19 29 14 25Q6 17 19 12L24 7L29 12Q42 17 34 25Q29 29 35 32Z':
      'M14 32Q18 30 14 26Q12 23 16 20L24 11L32 20Q36 23 34 26Q30 30 34 32Z';
    shape='<path d="'+crown+'"/><path stroke="'+cut+'" fill="none" d="'+
      (t===6?'M16 16Q24 19 32 16M14 21Q24 24 34 21M17 26H31':
       t===3?'M13 21Q24 25 35 21M16 26Q24 29 32 26':'M16 24Q24 21 24 14Q24 21 32 24M17 28H31')+'"/>'+foot;
  }
  return '<svg viewBox="0 0 48 48" aria-hidden="true" fill="'+wood+'" stroke="'+line+'" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+shape+'</svg>';
}

(() => {
  const $=id=>document.getElementById(id), cfg=JSON.parse($('cfg').textContent), T=cfg.t, C=Makruk;
  const key='solicards-makruk-'+Soli.edition;
  function read(k,d) { try { return JSON.parse(Soli.store.getItem(k))??d; } catch { return d; } }
  function save(k,v) { try { Soli.store.setItem(k,JSON.stringify(v)); } catch {} }
  const options=read(key+'-rules',{auto:1}), menu=$('opt'), board=$('board');
  let s=read(key,null)||C.start(options), timer, claim=false, hint=null;
  menu.value=read(key+'-level',2);
  const color=p=>p>0?T.white:T.black;
  const moveName=(state,m)=>C.name(C.from(m))+' → '+C.name(C.to(m));
  const mine=()=>!s.result && (Friends.active ? Friends.mine : s.turn===1);
  board.innerHTML='<div class="mkSeat" id="mkTop"></div><div id="mkGrid"></div><div class="mkSeat" id="mkBottom"></div>';
  for (const row of board.querySelectorAll('.mkSeat')) row.setAttribute('aria-live','polite');
  const grid=ChessBoard($('mkGrid'),{words:T,coords:false,onMove(m) {
    if (!mine()) return false;
    if (claim) m+=C.CLAIM;
    if (!Friends.play(m)) { Soli.played(); s=C.after(s,m); update(); }
    return false;
  },onSelect() {
    if (hint) { hint=null; grid.set({marks:marks()}); }
  }});
  const claimButton=document.createElement('button');
  claimButton.type='button';
  claimButton.onclick=()=>{ claim=!claim; labels(); claimButton.focus(); };
  function marks() {
    const king=s.b.indexOf(s.turn*C.K);
    return {last:s.last,check:C.check(s.b,s.turn)?king:null,mate:s.result?.why==='mate'?[king]:[],
      good:hint?[C.from(hint),C.to(hint)]:[]};
  }
  const facing=()=>Friends.active?Friends.facing():1;
  function resultText() {
    const {winner,why}=s.result;
    if (!winner) return T.draw+' · '+T[why];
    return T.victory.replace('{}',color(winner))+' · '+(C.finalReply(s)?T.finalMate:T.mate);
  }
  function labels() {
    const c=s.count;
    for (const p of [1,-1]) {
      const row=$(p===facing()?'mkBottom':'mkTop'), turn=!s.result && p===s.turn;
      row.classList.toggle('mkTurn',turn);
      const show=text=>row.append(Object.assign(document.createElement('span'),{textContent:text}));
      const seat=Friends.active?color(p):(p>0?T.you:T.cpu)+' · '+color(p);
      row.innerHTML='<b>'+seat+'</b>';
      if (s.result && p===s.turn) {
        row.textContent=Friends.active?seat:resultText();
        if (c?.started && c.value===c.limit)
          show((c.bare?T.pieceCount:T.boardCount)+' '+c.value+'/'+c.limit);
      } else if (c?.side===p && !s.result) {
        const title=c.bare?T.pieceCount:T.boardCount;
        if (c.active) {
          const value=c.started?c.value:T.before+' '+(c.value+1);
          show(title+' '+value+'/'+c.limit);
        } else if (mine() && turn) {
          claimButton.textContent=claim?T.armed:T.claim;
          claimButton.setAttribute('aria-pressed',claim);
          row.append(title,claimButton);
        }
      } else if (c?.active && !s.result) {
        show(T.replies.replace('{}',C.remaining(s)));
      }
      if (!s.result && turn && C.check(s.b,p)) show(T.check);
      else if (turn && !c && !Friends.active) show(T.moveNow);
      if (s.last && p!==s.turn) show(moveName(s,s.last));
    }
  }
  function render(still=false) {
    const can=mine(), before=grid.position;
    hint=null; claim=false;
    grid.set({side:facing(),position:s,movable:can?C.moves(s):[],marks:marks()},{still});
    if (!still && s.last && before && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const j=C.to(s.last);
      if (Math.abs(s.b[j])===C.F && Math.abs(before.b[C.from(s.last)])===C.P)
        grid.cell(j).querySelector('svg')?.animate([{transform:'rotateX(170deg)'},{transform:'rotateX(0)'}],{duration:320});
    }
    labels();
    $('hint').disabled=!can;
    Computer.free(!Friends.active && (can || !!s.result),!Friends.active && can);
  }
  function update(still=false) {
    clearTimeout(timer);
    save(key,s);
    render(still);
    if (!s.result && s.turn<0) timer=Computer.schedule(()=>{
      const m=C.choose(s,+menu.value);
      s=C.after(s,m);
      update();
    },550);
  }
  $('hint').onclick=()=>{
    if (!mine()) return;
    hint=C.choose(s,3);
    grid.set({selected:C.from(hint),marks:marks()});
  };
  function fresh() {
    Computer.reset(); Computer.forget(); s=C.start(options); update(true);
  }
  $('new').onclick=()=>s.last && !s.result ? Soli.confirmNew(T,fresh) : fresh();
  menu.onchange=()=>save(key+'-level',+menu.value);
  const panel=$('rulesBox'), rule=cfg.options[0];
  $('rules').onclick=()=>{
    panel.innerHTML='<h2>'+T.rules+'</h2><label class="opt"><span>'+rule.label+'<small>'+rule.note+
      '</small></span><select>'+rule.values.map((v,i)=>'<option value="'+v+'">'+rule.names[i]+'</option>').join('')+
      '</select></label><button class="done">'+T.done+'</button>';
    const list=panel.querySelector('select');
    list.value=options.auto;
    list.onchange=()=>{
      options.auto=s.auto=+list.value;
      if (s.count && !s.count.started) s.count.active=!!s.auto;
      save(key+'-rules',options); save(key,s); labels();
    };
    panel.showModal();
  };
  panel.onclick=e=>{ if (e.target===panel || e.target.closest('.done')) panel.close(); };
  const sty=$('sty'), look=read('solicards-look',{table:'green'});
  const paint=()=>{ document.documentElement.dataset.table=look.table||'green'; };
  sty.innerHTML='<div>'+['green','blue','wine','night'].map(v=>
    '<button class="sw sw-table" data-v="'+v+'" aria-label="'+T.styles[v]+'"></button>').join('')+'</div>';
  sty.onclick=e=>{
    if (e.target===sty) sty.close();
    if (e.target.dataset.v) { look.table=e.target.dataset.v; save('solicards-look',look); paint(); }
  };
  $('style').onclick=()=>sty.showModal();
  paint();
  Computer.undo(()=>s,was=>{
    s=was;
    s.auto=options.auto;
    if (s.count && !s.count.started) s.count.active=!!s.auto;
    update(true);
  });
  Friends.mount(C,options,state=>{
    clearTimeout(timer); s=state; render();
  },()=>'',[T.white,T.black]);
  Friends.solo(()=>update(true),()=>render(true));
})();
