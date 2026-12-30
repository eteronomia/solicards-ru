 
 
var ChessArt = piece => {
  const white=piece>0, type=Math.abs(piece);
  const ink='#201d21', detail=white?ink:'#f3ddb2', body=white?'#fffaf0':'#28252b';
  const base='M9 42Q9 38 13 36H35Q39 38 39 42Z';
  const paths=[
    null,
    ['M12 42Q12 37 17 35Q21 30 20 24A8 8 0 1 1 28 24Q27 30 31 35Q36 37 36 42Z','M19 24H29M17 35H31'],
    ['M13 36Q13 30 22 24L24 19Q20 23 16 24L12 28Q6 28 6 22L14 12L19 10L18 4L24 8L28 5L29 10Q41 16 37 36Z '+base,
      'M26 12Q34 16 33 30M10 23L11 22M17 16L19 15M14 36H34'],
    ['M13 36Q19 33 19 27Q8 19 21 10L24 7L27 10Q40 19 29 27Q29 33 35 36Z '+base,
      'M29 13L23 20M18 26H30M19 30H29M14 36H34'],
    ['M13 36L16 18L11 15V7H17V12H21V7H27V12H31V7H37V15L32 18L35 36Z '+base,
      'M16 19H32M16 32H32M14 36H34'],
    ['M13 36L7 14L16 22L15 10L21 20L24 7L27 20L33 10L32 22L41 14L35 36Z '+base,
      'M13 27Q24 23 35 27M14 31Q24 28 34 31M14 36H34'],
    ['M13 36Q12 29 9 25Q3 12 16 14Q16 10 24 10Q32 10 32 14Q45 12 39 25Q36 29 35 36Z '+base,
      'M16 15Q23 17 24 25Q25 17 32 15M13 28Q24 24 35 28M14 32Q24 29 34 32M14 36H34']
  ];
  const [outline,lines]=paths[type];
  const balls=type===5?[[7,13],[15,9],[24,6],[33,9],[41,13]]:type===3?[[24,6]]:[];
  return `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 48 48" fill="${body}" stroke="${ink}" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round">
    ${type===6?'<path d="M24 3V11M20 6H28" stroke-width="3"/>':''}
    <path d="${outline}"/><path d="${lines}" fill="none" stroke="${detail}" stroke-width="1.7"/>
    ${balls.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.25"/>`).join('')}</svg>`;
};
if(typeof module!=='undefined') module.exports=ChessArt;
 
var Chaturanga = (() => {
  const squares = Array.from({length:64}, (_,i) => i + (i & 56));
  const name = i => 'abcdefgh'[i&7] + (1+(i>>4));
  const index = s => 'abcdefgh'.indexOf(s[0]) + 16*(+s[1]-1);
  const from = m => m&127, to = m => m>>7;
  const straight = [1,-1,16,-16], diagonal = [15,17,-15,-17];
  const jumps = [[],[],[14,18,31,33,-14,-18,-31,-33],[30,34,-30,-34],[],diagonal,[...diagonal,...straight]];
  const steps = jumps.map(offsets => Array.from({length:128},(_,i) =>
    offsets.map(d=>i+d).filter(j=>!(j&136))));
  function attacked(b,i,p) {
    if (b[i-16*p+1]===p || b[i-16*p-1]===p) return true;
    for (const a of [2,3,5,6]) {
      const targets=steps[a][i], piece=a*p;
      for(let n=0;n<targets.length;n++) if(b[targets[n]]===piece) return true;
    }
    for (const d of straight) {
      let j=i+d;
      while (!(j&136) && !b[j]) j+=d;
      if (b[j]===4*p) return true;
    }
    return false;
  }
  const check = (b,p) => attacked(b,b.indexOf(p*6),-p);
  const promoted = (v,j) => Math.abs(v)===1 && (j<8 || j>=112) ? 5*v : v;
  function moves(b,p) {
    const out=[], king=b.indexOf(6*p);
    function add(i,j) {
      const take=b[j], v=b[i];
      if(take*p>0 || take===-6*p) return;
      b[i]=0; b[j]=v;
      if(!attacked(b,i===king?j:king,-p)) out.push(i+128*j);
      b[i]=v; b[j]=take;
    }
    for(const i of squares) {
      const a=b[i]*p;
      if(a<=0) continue;
      if(a===1) {
        const f=i+16*p;
        if(!(f&136) && !b[f]) add(i,f);
        if(b[f-1]*p<0) add(i,f-1);
        if(b[f+1]*p<0) add(i,f+1);
      } else if(a===4) {
        for(const d of straight) for(let j=i+d;!(j&136);j+=d) {
          add(i,j);
          if(b[j]) break;
        }
      } else for(const j of steps[a][i]) add(i,j);
    }
    return out;
  }
  function position(b,turn=1,options={},seen=new Map()) {
    const {stuckWins=false,bare=false}=options;
    const legal=moves(b,turn), inCheck=check(b,turn);
    const key=turn+' '+b.join(',');
    seen.set(key,(seen.get(key)||0)+1);
    const white=b.some(v=>v>0 && v!==6), black=b.some(v=>v<0 && v!==-6);
    let winner=0, end='';
    if(!white && !black) end='kings';
    else if(bare && (!white || !black)) {
      end='bareWin'; winner=white?1:-1;
    } else if(!legal.length) {
      end=inCheck?'mate':stuckWins?'stuckWin':'stuckLoss';
      winner=!inCheck && stuckWins?turn:-turn;
    } else if(seen.get(key)>=3) end='repeated';
    return {b,turn,stuckWins,bare,seen,inCheck,legal:end?[]:legal,winner,end};
  }
  function start(options) {
    const b=Array(128).fill(0);
    for(const [i,v] of [4,2,3,5,6,3,2,4].entries()) {
      b[i]=v; b[119-i]=-v; b[16+i]=1; b[96+i]=-1;
    }
    return position(b,1,options);
  }
  function after(s,m) {
    if(!s.legal.includes(m)) throw Error('Illegal move');
    const b=s.b.slice(), i=from(m), j=to(m);
    const irreversible=b[j] || Math.abs(b[i])===1;
    b[j]=promoted(b[i],j); b[i]=0;
    return position(b,-s.turn,s,irreversible?new Map():new Map(s.seen));
  }

   
  const value=[0,100,315,155,525,175,0], win=30000;
  function worth(v,i,late) {
    const a=Math.abs(v), rank=v>0?i>>4:7-(i>>4);
    const centre=7-Math.abs(3.5-(i&7))-Math.abs(3.5-rank);
    return value[a]+(a===1?rank*6+centre*2:a===6?(late?5:-3)*centre:centre*(a===4?2:5));
  }
  function choose(s,level,random=Math.random) {
    const b=s.b, late=b.filter(Boolean).length<=10;
    let best=-Infinity, pick;
    function search(p,list,depth,alpha,beta,score,root) {
      if(!list.length) return (!s.stuckWins || check(b,p)?-1:1)*(win+depth);
      if(!root && s.bare && !b.some(v=>v*p>0 && v!==p*6)) return -win;
       
      const priority=m=>value[Math.abs(b[to(m)])]*10-value[Math.abs(b[from(m)])];
      if(level===2) list.sort((a,b)=>priority(b)-priority(a));
      for(const m of list) {
        const i=from(m),j=to(m),v=b[i],take=b[j],next=promoted(v,j);
        const gain=worth(next,j,late)-worth(v,i,late)+(take?worth(take,j,late):0);
        b[i]=0; b[j]=next;
        let result=score+gain;
        if(level===0) {
          result=(take?value[Math.abs(take)]-value[Math.abs(v)]*.16:0)+(v!==next?75:0)+random()*42;
        } else {
          const checking=check(b,-p);
          if(root) result+=random()*(level===1?20:8);
          if(depth>1 || (level===2 && depth===1 && checking)) {
            const replies=moves(b,-p);
            result=-search(-p,replies,depth-1,-beta,-alpha,-result,false);
          } else {
            if(checking) result+=level===2?24:12;
            if(level===2 && attacked(b,j,-p)) {
              const cost=value[Math.abs(next)];
              result-=attacked(b,j,p)?Math.max(0,cost-145):cost;
            }
          }
        }
        b[i]=v; b[j]=take;
        if(root && result>best) { best=result; pick=m; }
        alpha=Math.max(alpha,result);
        if(alpha>=beta) break;
      }
      return alpha;
    }
    search(s.turn,s.legal.slice(),level+1,-Infinity,Infinity,0,true);
    return pick;
  }
  return {squares,name,index,from,to,attacked,check,position,start,after,choose};
})();
if(typeof module==='object') module.exports=Chaturanga;
 
 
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
})(Chaturanga, ChessArt);
function chaturangaArt(piece) {
  function man(v) {
    const kind=Math.abs(v);
    if(kind!==3 && kind!==5) return piece(v);
    const ink='#201d21', detail=v>0?ink:'#f3ddb2', body=v>0?'#fffaf0':'#28252b';
    const elephant=kind===3;
    const shape=elephant ?
      'M15 12Q24 4 33 12Q46 6 43 23L40 33Q35 37 31 30L28 32V35Q28 44 19 42Q13 41 16 35Q21 39 21 33L17 30Q13 37 8 33L5 23Q2 6 15 12Z' :
      'M13 36Q20 29 18 24Q7 19 14 12L24 5L34 12Q41 19 30 24Q28 29 35 36ZM9 42Q9 38 13 36H35Q39 38 39 42Z';
    const lines=elephant ?
      'M15 12Q9 19 17 30M33 12Q39 19 31 30M24 12L21 16L24 20L27 16ZM17 23L20 24M31 23L28 24M21 33V29M28 32V29' :
      'M13 19L31 11M24 14L35 19M18 24H30M18 28H30M14 36H34';
    return `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 48 48" fill="${body}" stroke="${ink}" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round">
      <path d="${shape}"/><path d="${lines}" fill="none" stroke="${detail}" stroke-width="1.8"/>
      ${elephant?'<path d="M17 27L13 37Q18 36 20 30M31 27L35 37Q30 36 28 30" fill="#fff3cd" stroke-width="1.5"/>':'<circle cx="24" cy="5" r="2.7"/>'}</svg>`;
  }
   
  function diagram(stage) {
    const leap=stage==='leap', choices=stage==='choices';
    let svg='';
    for(let y=0;y<5;y++) for(let x=0;x<5;x++){
      const sq='cdefg'[x]+(5-y);
      const mark=choices?['c1','c5','g5'].includes(sq):['c1','e3'].includes(sq);
      const v=({c1:leap?3:0,d1:5,e1:6,f1:3,g1:2,e3:leap?0:3})[sq] || (y===3?1:0);
      svg+='<g transform="translate('+48*x+' '+48*y+')"><rect width="48" height="48" stroke="#996634" fill="'+(mark?'#ffe570':'#eec78f')+'"/>'+(v?man(v).replace('<svg ','<svg width="48" height="48" '):mark?'<circle cx="24" cy="24" r="7" fill="#186453"/>':'')+'</g>';
    }
    if(leap) svg+='<path d="M42 198L111 129M94 129H111V146" stroke="#ad3721" stroke-width="6" fill="none"/>';
    return svg;
  }
  return {man,diagram};
}
if(typeof module==='object') module.exports=chaturangaArt(require('./chess-art.js'));
else (() => {
  const G=Chaturanga, {from,to,name}=G;
  const $=id=>document.getElementById(id), el=id=>$('ct-'+id);
  const {t}=JSON.parse($('cfg').textContent);
  const settings=el('settings'), record=el('record'), level=el('level');
  const colour=p=>p===1?t.white:t.black;
  const piece=v=>t.pieces[Math.abs(v)-1];
  let seat=new URLSearchParams(location.search).get('friend')==='local'?0:1;
  let s=G.start(), log=[], timer;
  const manual=()=>!seat || seat===s.turn;
  const outcome=()=>s.end?t[s.end].replace('{}',colour(s.winner)):'';
  const board=ChessBoard(el('grid'),{
    words:t,art:chaturangaArt(ChessArt).man,
    onMove(m,{dragged}) {
      if(manual() && s.legal.includes(m)) play(m,dragged);
      return false;
    },
    onSelect(){ board.set({marks:marks()}); }
  });
  function marks() {
    const king=s.end==='bareWin'?-s.winner:s.turn;
    return {last:log.at(-1)?.m,check:s.inCheck?s.b.indexOf(6*s.turn):-1,
      mate:s.end && s.winner?[s.b.indexOf(6*king)]:[]};
  }
  function show(still=false) {
    const ready=!s.end && manual();
    const bottom=seat||1;
    board.set({side:bottom,position:s,movable:ready?s.legal:[],marks:marks()},{still});
    for(const p of [bottom,-bottom]){
      const row=el(p===bottom?'bottom':'top');
      row.classList.toggle('on',!s.end && s.turn===p);
      row.querySelector('strong').textContent=colour(p)+(seat?' · '+(p===seat?t.you:t.cpu):'');
      const last=log.at(s.turn===p?-2:-1);
      row.querySelector('span').textContent=last?.caption||'';
    }
    el('status').textContent=outcome() || (s.inCheck?t.check:t.turn).replace('{}',colour(s.turn));
    el('see').textContent=s.end?t.result:t.record;
    el('see').disabled=!log.length;
    level.disabled=!seat;
    $('undo').disabled=!(manual() || s.end) || !log.some(entry=>!seat || entry.before.turn===seat);
    $('hint').disabled=!ready;
    if(!s.end && !ready) timer=setTimeout(()=>play(G.choose(s,+level.value)),650);
  }
  function play(m,still=false) {
    if(manual()) Soli.played();
    const i=from(m),j=to(m),take=s.b[j],v=s.b[i],next=G.after(s,m);
    const caption=piece(v)+' '+name(i)+(take?' × ':' → ')+name(j)+(next.b[j]!==v?' = '+piece(next.b[j]):'');
    log.push({before:s,m,caption,take});
    s=next;
    if(s.end) Soli.told(!!seat && s.winner===seat);
    show(still);
  }
  $('hint').onclick=()=>{
    const m=G.choose(s,2);
    board.set({selected:undefined,marks:{...marks(),good:[from(m),to(m)]}});
  };
  $('undo').onclick=()=>{
    do { s=log.pop().before; } while(!manual());
    show(true);
  };
  function fresh(options=s) {
    clearTimeout(timer);
    log=[];
    Soli.round();
    s=G.start(options);
    show(true);
  }
  $('new').onclick=()=>log.length && !s.end?Soli.confirmNew(t,()=>fresh()):fresh();
  const sty=$('sty');
  document.documentElement.dataset.table='green';
  $('style').onclick=()=>sty.showModal();
  sty.onclick=e=>{
    if(e.target.dataset.v) document.documentElement.dataset.table=e.target.dataset.v;
    if(e.target===sty) sty.close();
  };
  el('options').onclick=()=>{
    el('mode').selectedIndex=[1,-1,0].indexOf(seat);
    el('stalemate').selectedIndex=+s.stuckWins;
    el('bare').checked=s.bare;
    settings.returnValue='';
    settings.showModal();
  };
  settings.onclose=()=>{
    if(settings.returnValue!=='apply') return;
    seat=[1,-1,0][el('mode').selectedIndex];
    fresh({stuckWins:!!el('stalemate').selectedIndex,bare:el('bare').checked});
  };
  el('see').onclick=()=>{
    el('title').textContent=outcome() || t.record;
    el('why').textContent=s.end?t.why[s.end]:'';
    el('taken').textContent=t.taken+' · '+(log.filter(e=>e.take).map(e=>colour(Math.sign(e.take))+' '+piece(e.take)).join(', ') || t.none);
    const list=record.querySelector('ol');
    list.replaceChildren();
    for(const {before,caption} of log) {
      const row=document.createElement('li');
      row.textContent=colour(before.turn)+' '+caption;
      list.append(row);
    }
    record.showModal();
    list.scrollTop=list.scrollHeight;
  };
  record.querySelector('button').onclick=()=>record.close();
  show(true);
})();
