// Each encoded character stands for one complete cell. Search physical lines
// once, putting both readings into the index (a palindrome has only one).
const WordSearch = (() => {
  const reverse = s => s.split('').reverse().join('');
  const cache = new Map();
  function lines(n) {
    if (cache.has(n)) return cache.get(n);
    const all = [];
    for (const [dx,dy] of [[1,0],[0,1],[1,1],[-1,1]]) {
      for (let i=0; i<n*n; i++) {
        let x=i%n, y=Math.floor(i/n);
        if (x-dx>=0 && x-dx<n && y>=dy) continue;
        const line=[];
        for (; x>=0 && x<n && y<n; x+=dx,y+=dy) line.push(y*n+x);
        all.push(line);
      }
    }
    cache.set(n,all);
    return all;
  }

  function make({alphabet,groups,blocked},theme,n,seed) {
    function random(limit) {
      seed = (Math.imul(seed,1664525)+1013904223) >>> 0;
      return Math.floor(seed / 4294967296 * limit);
    }
    const count = n===8 ? 5 : n===10 ? 7 : 9;
    const pool = groups[theme].words.filter(w=>w.length<=n);
    const index = Object.create(null);
    function add(s,id) {
      let node = index;
      for (const c of s) node = node[c] ||= {};
      node.id = id;
    }
    for (const s of blocked) add(s,-1);
    const grid = Array(n*n);
    const decode = c => alphabet[c.charCodeAt(0)-256];
    // Repair an accidental match by replacing a filler on that segment.
    // If every cell is fixed, retry the placements with the next random draws.
    function check(fixed,paths) {
      const seen = new Set();
      for (const line of lines(n)) for (let i=0; i<line.length; i++) {
        let node=index;
        for (let j=i; j<line.length; j++) {
          node=node[grid[line[j]]];
          if (!node) break;
          if (node.id===undefined) continue;
          const path=paths[node.id];
          if (path && (path[0]===line[i] && path.at(-1)===line[j] ||
                       path[0]===line[j] && path.at(-1)===line[i])) {
            seen.add(node.id);
            continue;
          }
          for (let k=j; k>=i; k--) if (!fixed[line[k]]) return line[k];
          return -1;
        }
      }
      return seen.size===count ? null : -1;
    }
    for (let round=0; round<300; round++) {
      grid.fill('');
      const paths=[], chosen=[];
      const order=pool.slice();
      for (let i=order.length-1;i>0;i--) {
        const j=random(i+1);
        [order[i],order[j]]=[order[j],order[i]];
      }
      for (const w of order) {
        if (chosen.some(v=>[v,reverse(v)].some(r=>r.includes(w)||w.includes(r)))) continue;
        chosen.push(w);
        if (chosen.length===count) break;
      }
      if (chosen.length<count) continue;
      chosen.sort((a,b)=>b.length-a.length);
      for (const word of chosen) {
        for (let attempt=0; attempt<100; attempt++) {
          const [dx,dy]=[[1,0],[0,1],[1,1],[-1,1]][random(4)];
          const x=random(n-Math.abs(dx)*(word.length-1))+(dx<0 ? word.length-1 : 0);
          const y=random(n-dy*(word.length-1));
          const path=Array.from(word,(_,j)=>x+y*n+j*(dx+n*dy));
          if (random(2)) path.reverse();
          if (path.some((p,j)=>grid[p] && grid[p]!==word[j])) continue;
          path.forEach((p,j)=>grid[p]=word[j]);
          paths.push(path);
          break;
        }
        if (paths.length!==chosen.indexOf(word)+1) break;
      }
      if (paths.length!==count) continue;
      chosen.forEach((w,i)=>{ add(w,i); add(reverse(w),i); });
      const fixed=grid.slice();
      const filler=()=>String.fromCharCode(256+random(alphabet.length));
      for (let i=0;i<grid.length;i++) if (!grid[i]) grid[i]=filler();
      for (let k=0;k<100;k++) {
        const p=check(fixed,paths);
        if (p===null) return {n,theme,cells:grid.map(decode),paths,words:chosen.map(w=>[...w].map(decode).join(''))};
        if (p<0) break;
        grid[p]=filler();
      }
      chosen.forEach(w=>{ add(w,undefined); add(reverse(w),undefined); });
    }
    throw Error('Cannot place '+groups[theme].name+' on '+n);
  }
  function daily(data,date) {
    const day = Date.parse(date+'T00:00:00Z')/86400000;
    return make(data,day%data.groups.length,10,day);
  }
  return {make,daily};
})();
if (typeof module !== 'undefined') module.exports = WordSearch;
(() => {
  const $ = id=>document.getElementById(id);
  const t=JSON.parse($('cfg').textContent), lang=document.documentElement.lang;
  const board=$('ws-board'), list=$('ws-words'), theme=$('ws-theme'), size=$('opt'), big=$('ws-big');
  const key='solicards-wordsearch-v1-'+lang;
  const fresh=(theme=0,n=10)=>({theme,n,seed:Math.floor(Math.random()*4294967296),found:[]});
  let state={regular:fresh()};
  try {
    const saved=JSON.parse(Soli.store.getItem(key));
    if (t.data.groups[saved?.regular?.theme] && [8,10,12].includes(saved.regular.n)) state=saved;
  } catch {}
  const save=()=>{try { Soli.store.setItem(key,JSON.stringify(state)); } catch {}};
  let game, slot, cells, marks, start, press, cursor=0, hint=-1;

  function stroke(a,b,color) {
    const n=game.n;
    return `<line x1="${a%n+.5}" y1="${Math.floor(a/n)+.5}" x2="${b%n+.5}" y2="${Math.floor(b/n)+.5}" stroke="${color}" stroke-width=".89" stroke-linecap="round"/>`;
  }
  function overlay(lines) {
    return `<svg viewBox="0 0 ${game.n} ${game.n}" aria-hidden="true">${lines}</svg>`;
  }
  function highlight(i) {
    const path=game.paths[i];
    return stroke(path[0],path.at(-1),['#83d9ae','#ffd47d','#99d4ec','#f6ada1'][i%4]);
  }
  function aligned(a,b) {
    const dx=Math.abs(b%game.n-a%game.n);
    const dy=Math.abs(Math.floor(b/game.n)-Math.floor(a/game.n));
    return !dx || !dy || dx===dy;
  }
  function paint(end=start) {
    let lines=slot.found.map(highlight).join('');
    if (start!=null) lines+=stroke(start,aligned(start,end) ? end : start,'#f9c657');
    marks.innerHTML=lines;
  }
  function update() {
    start=press=null;
    paint();
    for (const [i,li] of [...list.children].entries()) li.classList.toggle('ws-found',slot.found.includes(i));
    const done=slot.found.length===game.words.length;
    $('hint').disabled=done;
    $('ws-status').textContent=done ? '✓ '+t.won : '';
    if (done && slot.date) Soli.finish('wordsearch',slot.date);
    save();
  }
  function open(daily) {
    if (daily && state.daily?.date!==Soli.dealDate()) state.daily={date:Soli.dealDate(),found:[]};
    slot=daily ? state.daily : state.regular;
    game=daily ? WordSearch.daily(t.data,slot.date) : WordSearch.make(t.data,slot.theme,slot.n,slot.seed);
    const url=new URL(location.href);
    if (daily && !url.searchParams.has('daily')) {
      url.searchParams.set('daily','');
      history.replaceState(history.state,'',url);
    } else if (!daily && url.searchParams.has('daily')) {
      url.searchParams.delete('daily');
      history.replaceState(history.state,'',url);
    }
    $('day').setAttribute('aria-pressed',String(daily));
    $('ws-date').hidden=!daily;
    $('ws-date').textContent=daily ? t.daily+' · '+new Date(slot.date).toLocaleDateString(lang,{timeZone:'UTC'}) : '';
    theme.selectedIndex=game.theme;
    size.value=game.n;
    board.style.setProperty('--n',game.n);
    board.innerHTML=overlay('')+game.cells.map((c,i)=>`<button tabindex="${i?-1:0}" aria-label="${c}, ${Math.floor(i/game.n)+1}, ${i%game.n+1}">${c}</button>`).join('');
    marks=board.firstElementChild;
    cells=[...board.querySelectorAll('button')];
    cursor=0;
    hint=-1;
    list.innerHTML=game.words.map(w=>`<li>${w}</li>`).join('');
    update();
  }

  function focus(p) {
    cells[cursor].tabIndex=-1;
    cursor=p;
    cells[p].tabIndex=0;
    cells[p].focus({preventScroll:true});
  }
  function choose(a,b) {
    Soli.played();
    if (a==null) {
      start=b;
      paint();
      return;
    }
    const i=game.paths.findIndex(path=>path[0]===a && path.at(-1)===b || path[0]===b && path.at(-1)===a);
    if (i>=0 && !slot.found.includes(i)) {
      slot.found.push(i);
      if (hint===i) clearHint();
    }
    update();
  }
  function point(e,from) {
    const r=board.getBoundingClientRect(), n=game.n;
    const x=(e.clientX-r.left)*n/r.width, y=(e.clientY-r.top)*n/r.height;
    const inside=x>=0 && y>=0 && x<n && y<n;
    const cell=inside ? Math.floor(x)+Math.floor(y)*n : null;
    if (from==null || (inside && aligned(from,cell))) return cell;
    // Let a drag finish just past an edge, but allow dragging away to cancel.
    if (x<-.5 || y<-.5 || x>n+.5 || y>n+.5) return null;
    const col=from%n, row=Math.floor(from/n);
    const dx=x-col-.5, dy=y-row-.5, ax=Math.abs(dx), ay=Math.abs(dy);
    // Project the pointer onto the closest of the eight allowed directions.
    const slope=Math.tan(Math.PI/8);
    const sx=ax<ay*slope ? 0 : Math.sign(dx);
    const sy=ay<ax*slope ? 0 : Math.sign(dy);
    const steps=Math.round((dx*sx+dy*sy)/(sx*sx+sy*sy));
    const limit=(v,d)=>d<0 ? v : d>0 ? n-1-v : n;
    return from+Math.min(steps,limit(col,sx),limit(row,sy))*(sx+sy*n);
  }
  board.onpointerdown=e=>{
    if (!e.isPrimary || e.button || press) return;
    const p=point(e);
    if (p==null) return;
    e.preventDefault();
    focus(p);
    board.setPointerCapture(e.pointerId);
    press={id:e.pointerId,p,previous:start};
    if (start==null) start=p;
    paint(p);
  };
  board.onpointermove=e=>{
    if (press?.id!==e.pointerId) return;
    const p=point(e,press.p);
    if (p!==press.p) start=press.p;
    paint(p ?? press.p);
  };
  board.onpointerup=e=>{
    if (press?.id!==e.pointerId) return;
    // The shared phone handler scrolls the table after a tap. Keep the
    // letters under the player's finger between the two endpoints.
    e.stopPropagation();
    const down=press, p=point(e,down.p);
    press=null;
    if (p==null) return update();
    choose(p===down.p ? down.previous : down.p,p);
  };
  board.onlostpointercapture=board.onpointercancel=e=>{ if (press?.id===e.pointerId) update(); };
  board.onclick=e=>{
    if (!e.detail && cells.includes(e.target)) choose(start,cells.indexOf(e.target));
  };
  board.onkeydown=e=>{
    if (e.key==='Escape') { clearHint(); update(); return; }
    const n=game.n, x=cursor%n;
    const delta={ArrowLeft:x>0?-1:0,ArrowRight:x<n-1?1:0,ArrowUp:-n,ArrowDown:n}[e.key];
    if (delta==null) return;
    e.preventDefault();
    const p=cursor+delta;
    if (cells[p]) { focus(p); paint(p); }
  };
  function clearHint() {
    board.querySelector('.ws-tip')?.classList.remove('ws-tip');
    list.querySelector('.ws-tip')?.classList.remove('ws-tip');
  }
  $('hint').onclick=()=>{
    update();
    clearHint();
    do { hint=(hint+1)%game.words.length; } while (slot.found.includes(hint));
    const p=game.paths[hint][0];
    cells[p].classList.add('ws-tip');
    list.children[hint].classList.add('ws-tip');
    focus(p);
  };
  $('day').onclick=()=>open(slot.date!==Soli.dealDate());
  function startNew() {
    state.regular=fresh(theme.selectedIndex,Number(size.value));
    open(false);
  }
  size.onchange=theme.onchange=$('new').onclick=startNew;
  big.checked=!!state.large;
  big.onchange=()=>{ state.large=big.checked; save(); };
  $('ws-print').onclick=()=>window.print();
  addEventListener('beforeprint',()=>{
    const title=(slot.date?t.daily:t.name)+' · '+t.data.groups[game.theme].name;
    $('ws-sheets').innerHTML=[false,true].map(answer=>`<section>
      <h2>${answer?t.solution:title}</h2>
      <div class="ws-board" dir="ltr" style="--n:${game.n}">${overlay(answer?game.paths.map((_,i)=>highlight(i)).join(''):'')}
      ${game.cells.map(c=>`<span>${c}</span>`).join('')}</div>
      <ul>${game.words.map(w=>`<li>${w}</li>`).join('')}</ul></section>`).join('');
  });
  addEventListener('afterprint',()=> $('ws-sheets').replaceChildren());
  open(new URLSearchParams(location.search).has('daily'));
})();
