// Adapted from LDNOOBW, © 2012-2020 Shutterstock, Inc., CC BY 4.0.
 
 
const Decent = (() => {
  const cache = new Map();
  function words(lang) {
    const list = require('./wordsearch/filter.json');
    const local = require('./languages.json')[lang]?.blocked.join(' ') ?? list[lang.split('-')[0]];
    if (!local) throw Error('Missing filter for '+lang);
    return [...new Set((local+' '+list.en).split(/\s+/).filter(Boolean))];
  }
   
  function dictionary(lang) {
    if (typeof document !== 'undefined') {
      const bytes = Uint8Array.from(atob(JSON.parse(document.getElementById('letter-filter').textContent)),c=>c.charCodeAt(0));
      return new TextDecoder().decode(bytes).split(' ');
    }
    return words(lang);
  }
   
  const small = lang => lang==='el'
    ? s=>s.toLowerCase().normalize('NFD').replace(/\u0301/g,'').replace(/ς/g,'σ')
    : s=>s.normalize().toLowerCase();
  function compile(lang) {
    if (cache.has(lang)) return cache.get(lang);
    const lower = small(lang);
    const dotted=lang==='tr'||lang==='az';
    const entries=dictionary(lang);
    if (dotted) entries.push(...entries.map(w=>w.toUpperCase()));
    const patterns = [...new Set(entries.map(lower))].map(s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));
    const match = new RegExp(patterns.join('|'),'u');
    const test=s=>match.test(lower(s)) || (dotted && match.test(s.normalize().toLocaleLowerCase(lang)));
    const blocked=cells=>test(cells.join('')) || test([...cells].reverse().join(''));
    cache.set(lang,blocked);
    return blocked;
  }
   
   
  function typed(lang) {
    const plain = lang==='en' ? [] : ['negro','jajko','saco'], lower = small(lang);
    const list = new Set(dictionary(lang).map(lower).filter(w=>!plain.includes(w)));
    return text=>[lower(text.normalize('NFKC')),lower(text.normalize('NFKC').toLocaleLowerCase(lang))]
      .some(s=>s.split(/[^\p{L}\p{M}]+/u).some(w=>list.has(w)));
  }
   
  function grid(cells,width,blocked) {
    for (const [dx,dy] of [[1,0],[0,1],[1,1],[-1,1]]) {
      for (let i=0;i<cells.length;i++) {
        const x=i%width;
        if (x-dx>=0 && x-dx<width && i>=dy*width) continue;
        const line=[];
        for (let j=i,col=x; j<cells.length && col>=0 && col<width; j+=dy*width+dx,col+=dx) line.push(cells[j]);
        if (blocked(line)) return true;
      }
    }
    return false;
  }
  function arrange(cells,blocked,random=Math.random) {
    const a=[...cells];
    for (let k=0;k<100;k++) {
      for (let i=a.length-1;i>0;i--) {
        const j=Math.floor(random()*(i+1));
        [a[i],a[j]]=[a[j],a[i]];
      }
      if (!blocked(a)) return a;
    }
    return null;
  }
   
  const digits = cells => /69|96|666|1488|8841|80085|58008|5318008|8008135|420|024/.test(cells.join(''));
   
  const numbers = cells => digits(cells) || (cells.length>1 && digits([...cells].reverse()));
  function numberGrid(width,random=Math.random) {
    const cells=Array.from({length:width*width},(_,i)=>i+1);
    const bad=a=>grid(a,width,numbers);
    const shuffled=arrange(cells,bad,random);
    if (shuffled) return shuffled;
     
    let seed=9430;
    const spare=arrange(cells,bad,()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    if (!spare) throw Error('No safe number grid');
    return spare;
  }
  function roomCode(pick) {
    let code;
    do code=String(1000000+pick(9000000)); while (numbers([code]));
    return code;
  }
   
   
  function cells(text,lang) {
    const out=[];
    for (const {segment} of new Intl.Segmenter(lang).segment(text)) {
      if (out.length && /[\u094d\u09cd\u0a4d\u0acd\u0c4d\u0ccd\u0d4d]$/.test(out.at(-1)) && /^\p{L}/u.test(segment)) out[out.length-1]+=segment;
      else out.push(segment);
    }
    return out;
  }
  return {words,compile,typed,grid,arrange,numbers,numberGrid,roomCode,cells};
})();
if (typeof module!=='undefined') module.exports=Decent;
 
 
const Mazes = (() => {
  const valid = id => Number.isInteger(id) && id > 0 && id <= 20000000;
   
   
  function number(seed,shape,level) {
    const guard=typeof Decent==='undefined' ? require('./decent.js') : Decent;
    for (;;) {
      const id=seed%1000000*20+shape*4+level+1;
      if (!guard.numbers([id])) return id;
      seed+=7919;
    }
  }
  function daily(day, level) {
    const seed = Math.floor(Date.parse(day)/86400000) + 500000;
    return number(seed, seed % 5, level);
  }
  function inside(shape,x,y) {
    switch (shape) {
      case 1: return x*x+y*y <= 1;
      case 2: return y >= Math.abs(x)-1 && (y < 0 || Math.abs(x)<.84) ||
        x>.48 && x<.8 && y>-.83 && y<0;
      case 3: return x*x+y*y+1.12*Math.abs(x+y) < 1.62 && Math.abs(x-y)<1.86;
      case 4: return (x*x + ((y-.2)/.8)**2 <= 1) ||
        (Math.abs(x)<.9 && Math.abs(x) > -y-.2 && y<0);
      default: return true;
    }
  }
  function layout(shape,level) {
    const n = [7,11,15,19][level] + [0,1,2,level>=2?3:2,2][shape];
    const cells = [], around = [];
    for (let i=0;i<n*n;i++) {
      if (!inside(shape,(i%n+.5)*2/n-1,(Math.floor(i/n)+.5)*2/n-1)) continue;
      cells.push(i);
      around[i] = [];
    }
    for (const i of cells) {
      for (const j of [i-n,i+n,i-1,i+1]) {
        if (around[j] && Math.abs(i%n-j%n)<=1) around[i].push(j);
      }
    }
    const start = shape===1 || shape===4 ? Math.floor(n/2)*n :
      shape===3 ? cells.at(-1) : cells[0];
    const goal = shape===1 || shape===4 ? start+n-1 :
      shape===3 ? cells[0] : cells.at(-1);
    return {shape,level,n,cells,around,start,goal};
  }
  function measure({cells,start,goal},links) {
    const parent=[], depth=[], queue=[start];
    parent[start]=start;
    for (const i of queue) for (const j of links[i]) {
      if (parent[j]!==undefined) continue;
      parent[j]=i;
      queue.push(j);
    }
    if (queue.length!==cells.length) throw Error('Disconnected maze');
    const route=[];
    for (let i=goal;;i=parent[i]) {
      route.push(i);
      depth[i]=0;
      if (i===start) break;
    }
    let ends=0, sum=0, deepest=0;
    for (const i of queue) {
      if (depth[i]===0) continue;
      depth[i]=depth[parent[i]]+1;
      if (links[i].length===1) {
        ends++;
        sum+=depth[i];
        deepest=Math.max(deepest,depth[i]);
      }
    }
     
    const length=route.length-1, mean=sum/ends;
    return {route:route.reverse(), length, ends, deepest, mean, difficulty:length+ends+mean*2};
  }
   
   
  function hooked({n,cells,around},links) {
    const stride=n+1, edges=new Uint8Array(stride*stride);
    for (const i of cells) {
      const v=i+Math.floor(i/n);
      for (const [k,j] of [i-n,i+1,i+n,i-1].entries()) {
        if (around[i].includes(j) && links[i].includes(j)) continue;
        const a=v+[0,1,stride+1,stride][k], b=v+[1,stride+1,stride,0][k];
        edges[a]|=1<<k;
        edges[b]|=1<<((k+2)%4);
      }
    }
    const step=[1,stride,-1,-stride];
    for (let i=0;i<edges.length;i++) if (edges[i]===15) {
      const tips=[i,i,i,i];
      for (;;) {
        if (!tips.every((v,k)=>edges[v] & (1<<k))) break;
        for (let k=0;k<4;k++) tips[k]+=step[k];
        if ([1,3].some(turn=>tips.every((v,k)=>edges[v] & (1<<((k+turn)%4))))) return true;
      }
    }
    return false;
  }
  function make(id) {
    if (!valid(id)) throw RangeError('Maze number');
    const level=(id-1)%4, shape=Math.floor((id-1)%20/4);
    const grid=layout(shape,level), {start,around}=grid;
    let state=id;
    function pick(n) {
      state=(Math.imul(state,1664525)+1013904223)>>>0;
      return Math.floor(state*n/4294967296);
    }
     
     
    let best, error=Infinity;
    for (let attempt=0;attempt<180;attempt++) {
      const links=[], active=[start];
      links[start]=[];
      const bias=pick(6)+4;
      while (active.length) {
        const k=pick(10)<bias ? active.length-1 : pick(active.length);
        const i=active[k], free=around[i].filter(j=>!links[j]);
        if (!free.length) {
          active[k]=active.at(-1);
          active.pop();
          continue;
        }
        const j=free[pick(free.length)];
        links[i].push(j);
        links[j]=[i];
        active.push(j);
      }
      const m=measure(grid,links);
      if (!m.ends) continue;
      const distance=Math.abs(m.difficulty-(36+43*level));
      const steps=Math.abs(m.length-(16+23*level));
      const diff=Math.max(distance,steps*1.35);
      if (diff<error && !hooked(grid,links)) {
        best={...grid,...m,id,links};
        error=diff;
        if (error<=8 || attempt>=24 && error<=12) break;
      }
    }
    return best;
  }
  function step(board,path,next) {
    const current=path.at(-1);
    if (current===board.goal || !board.links[current].includes(next)) return false;
    if (next===path.at(-2)) path.pop();
    else path.push(next);
    return true;
  }
  function restore(board,path) {
    return Array.isArray(path) && path.length<=board.cells.length && path[0]===board.start &&
      new Set(path).size===path.length && path.every((i,k)=>!k || board.links[path[k-1]].includes(i))
      ? path.slice() : [board.start];
  }
   
   
   
  function trace({n,links},at) {
    let fits=new Map([[at,0]]);
    return (x,y)=>{
      const next=new Map();
      for (const [i,old] of fits) for (const j of [i,...links[i]]) {
        const off=old*.85+(x-j%n-.5)**2+(y-Math.floor(j/n)-.5)**2;
        if (!(next.get(j)<=off)) next.set(j,off);
      }
      const least=Math.min(...next.values());
      fits=new Map([...next].filter(([,off])=>off<=least+6));
      let value=(fits.get(at) ?? Infinity)-.1;
      for (const [i,off] of fits) if (off<value) { value=off; at=i; }
      return at;
    };
  }
   
  function between({links},from,to) {
    const came=new Map([[to,to]]), queue=[to], way=[];
    for (const i of queue) {
      if (i===from) break;
      for (const j of links[i]) if (!came.has(j)) { came.set(j,i); queue.push(j); }
    }
    for (let i=from;i!==to;) way.push(i=came.get(i));
    return way;
  }
  return {make,valid,number,daily,step,restore,hooked,trace,between};
})();
if (typeof module!=='undefined') module.exports=Mazes;
 
const MazeArt = (() => {
  const centre = (n,i) => [i%n+.5,Math.floor(i/n)+.5];
  const line = (b,path) => 'M'+path.map(i=>centre(b.n,i)).join('L');
  const box = b => [-.85,-.85,b.n+1.7,b.n+1.7].join(' ');
  function plate(b,path=[b.start],show=false) {
    const {n,shape,start,goal,links}=b;
    const ink='#392c1c', paper='#fff6df', edge='#996e37';
    const width=Math.max(.098,n*.008);
    const exists=(x,y)=>x>=0 && x<n && !!links[x+y*n];
    function vertex(x,y) {
       
       
      const adjacent=[[-1,-1],[0,-1],[0,0],[-1,0]];
      const mask=adjacent.map(([i,j])=>exists(x+i,y+j));
      const count=mask.filter(Boolean).length;
      if (shape && count!==4) {
        if (shape===1) {
          const u=x-n/2,v=y-n/2, d=Math.hypot(u,v);
          const f=(n/2+.24-d)/d;
          x+=f*u; y+=f*v;
        } else if (count!==2 && !(shape===2 && (y>=n/2 || x>n*.68))) {
          const [i,j]=adjacent[mask.indexOf(count===1)];
          const end=[start,goal].some(id=>Math.abs(id%n+.5-x)<1 && Math.abs(Math.floor(id/n)+.5-y)<1);
          const cut=end ? .1 : .49;
          x+=(i+.5)*cut; y+=(j+.5)*cut;
        }
      }
      return [Number(x.toFixed(3)),Number(y.toFixed(3))];
    }
    let rim='', walls='';
    for (const i of b.cells) {
      const x=i%n,y=Math.floor(i/n);
      const points=[[x,y],[x+1,y],[x+1,y+1],[x,y+1]].map(p=>vertex(...p));
      const adjacent=[i-n,i+1,i+n,i-1];
      adjacent.forEach((j,k)=>{
        const d='M'+points[k]+'L'+points[(k+1)%4];
        if (!b.around[i].includes(j)) rim+=d;
        else if (i<j && !links[i].includes(j)) walls+=d;
      });
    }
    if (shape===1) {
      const r=n/2+.24;
      rim=`M-.24 ${n/2}a${r} ${r} 0 1 1 ${r*2} 0a${r} ${r} 0 1 1 -${r*2} 0Z`;
    }
    const [sx,sy]=centre(n,start), [gx,gy]=centre(n,goal);
    const scale=(n+1.7)/100;
    const star=Array.from({length:10},(_,i)=>{
      const angle=Math.PI*i/5, r=i%2 ? .18 : .36;
      return [r*Math.sin(angle),-r*Math.cos(angle)];
    }).join(' ');
    const corners=[0,90,180,270].map(a=>`<path transform="rotate(${a} 50 50)" d="M2 9V2H9M2 6Q6 6 6 2M2 4Q4 4 4 2M2.8 2.8l.6.6"/>`).join('');
    const base=shape===3 ? b.cells.find(i=>Math.floor(i/n)===Math.floor(start/n)) : 0;
    const ornament=shape===3 ? `<path d="M${base%n+.43} ${Math.floor(base/n)+.95}q-.34 .57 -.96 .58" stroke-width=".16"/>` :
      shape===4 ? [0,1].map(side=>`<path transform="translate(${side*n} ${n*.57}) scale(${side?-1:1} 1)" d="M-.15 0l-.48 -.17M-.15 .18h-.51M-.14 .36l-.47 .19" stroke-width=".055"/>`).join('') : '';
    return `<g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <g transform="translate(-.85 -.85) scale(${scale})" stroke="${edge}" stroke-width=".22">
        <rect width="100" height="100" fill="${paper}" stroke="none"/>
        <rect x="1" y="1" width="98" height="98"/>${corners}
      </g>
      <g stroke="${ink}">${ornament}
        <path d="${rim+walls}" stroke="#967046" stroke-width="${width*.52}" transform="translate(${width} ${width})"/>
        <path d="${rim}" stroke-width="${width*1.65}"/>
        <path d="${walls}" stroke-width="${width}"/>
      </g>
      <path data-answer="" d="${show?line(b,b.route):''}" stroke="#ab3b22" stroke-width=".24" stroke-dasharray=".1 .28"/>
      <path data-trail="" d="${line(b,path)}" stroke="${path.at(-1)===goal?'#00834d':'#126295'}" stroke-width=".27"/>
      <circle cx="${sx}" cy="${sy}" r=".24" stroke="#126295" stroke-width=".09"/>
      <circle data-tip="" cx="${centre(n,path.at(-1))[0]}" cy="${centre(n,path.at(-1))[1]}" r="${path.at(-1)===goal?0:.32}" fill="#126295" stroke="${paper}" stroke-width=".045"/>
      <polygon transform="translate(${gx} ${gy})" points="${star}" fill="#ba391f" stroke="#822912" stroke-width=".045"/>
    </g>`;
  }
  function svg(b,path,show) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box(b)}">${plate(b,path,show)}</svg>`;
  }
  return {centre,line,box,plate,svg};
})();
if (typeof module!=='undefined') module.exports=MazeArt;
(() => {
  const M=Mazes, A=MazeArt, $=id=>document.getElementById(id);
  const t=JSON.parse($('cfg').textContent), svg=$('maze'), key='solicards-mazes-v1';
  const options=new URLSearchParams(location.search);
  const book=read();
  let b, path, day, slot, answer, drag, unlock=0, batch=1;
   
  let shown=0, line=[], lean=null, frame=0, last=0, late=0, parts;
  const still=matchMedia('(prefers-reduced-motion: reduce)');
  function read() {
    try {
      const data=JSON.parse(Soli.store.getItem(key));
      if (data && typeof data==='object' && !Array.isArray(data)) {
        for (const k of Object.keys(data)) {
          if (k==='active' || k==='previous') continue;
          if (!/^(regular|board[0-9]*|daily[0-3])$/.test(k) || !M.valid(data[k]?.id) ||
              !Array.isArray(data[k].path)) delete data[k];
        }
        if (data.board) {
          const key='board'+data.board.id;
          data[key]=data.board;
          for (const k of ['active','previous']) if (data[k]==='board') data[k]=key;
          delete data.board;
        }
        return data;
      }
    } catch {}
    return {};
  }
  const done=()=>path.at(-1)===b.goal;
  const dailyLine=Soli.challenge(t,null,()=>({
    started:path.length>1, resume:book[previous()]?.path?.length>1 ? regular : null
  }));
  function save() {
    clearTimeout(late);
    late=0;
    book[slot]={id:b.id,path,day};
    book.active=slot;
    if (!day) book.previous=slot;
    Soli.store.setItem(key,JSON.stringify(book));
  }
   
  const keep=()=>{ late || (late = setTimeout(save,400)); };
  addEventListener('pagehide',()=>late && save());
  document.addEventListener('visibilitychange',()=>document.hidden && late && save());
  function display(id,which,date='',fresh=false) {
    b=M.make(id);
    slot=which;
    day=date;
    path=!fresh && book[slot]?.id===id ? M.restore(b,book[slot].path) : [b.start];
    Soli.round?.(path.length>1);
    drag=null;
    answer=false;
    unlock=0;
    batch=1;
    svg.setAttribute('viewBox',A.box(b));
    svg.innerHTML=A.plate(b,path);
    parts=Object.fromEntries(['trail','tip','answer'].map(k=>[k,svg.querySelector('[data-'+k+']')]));
    lean=null;
    line=path.slice();
    shown=path.length-1;
    $('opt').value=b.level;
    $('outline').value=b.shape;
    $('outline').disabled=!!day;
    $('day').setAttribute('aria-pressed',String(!!day));
    Soli.write($('mz-number').firstElementChild,'№ '+id);
    $('mz-number').setAttribute('aria-label',t.puzzle+' '+id+' · '+t.share);
    $('mz-answer').textContent=t.solution;
    $('mz-answer').setAttribute('aria-pressed','false');
    $('mz-pages').replaceChildren();
    render();
    save();
    dailyLine(day,done()?0:null,null,b.level);
    const url=new URL(location.href);
    url.searchParams.delete('maze');
    url.searchParams.delete('daily');
    if (slot.startsWith('board')) {
      url.searchParams.set('maze',id);
      Soli.carry('?maze='+id);
    }
    if (day) url.searchParams.set('daily',b.level);
    try { history.replaceState(history.state,'',url); } catch {}
  }
  function random(shape,level) {
    const seed=Math.floor(Math.random()*999999);
    const id=M.number(seed,shape,level);
    return id===b?.id ? M.number(seed+1,shape,level) : id;
  }
  function previous() {
    return /^board[0-9]+$/.test(book.previous) ? book.previous : 'regular';
  }
  function regular() {
    const target=previous(), id=book[target]?.id;
    if (M.valid(id)) display(id,target);
    else display(random(0,1),'regular');
  }
  function today(level) {
    const date=Soli.dealDate();
    display(M.daily(date,level),'daily'+level,date);
  }
  function ask(next,choice,target) {
    if (performance.now()<unlock) return;
    const old=book[target];
    const pending=target===slot ? path.length>1 && !done() :
      old?.path?.length>1 && M.valid(old.id) && old.path.at(-1)!==M.make(old.id).goal;
    if (pending) Soli.confirmNew(t,next,choice);
    else next();
  }
  function start(shape,level) {
    $('opt').value=b.level;
    $('outline').value=b.shape;
    const target='regular';
    ask(()=>display(random(shape,level),'regular','',true),t.shapes[shape]+' · '+t.sizes[level],target);
  }
  $('new').onclick=$('again').onclick=()=>start(b.shape,b.level);
  $('outline').onchange=e=>start(+e.target.value,b.level);
  $('opt').onchange=e=>day ? today(+e.target.value) : start(b.shape,+e.target.value);
  $('day').onclick=()=>day && day===Soli.dealDate() ? regular() : today(b.level);

   
  function along(k) {
    const i=Math.min(Math.floor(k),line.length-1), [x,y]=A.centre(b.n,line[i]);
    if (i===line.length-1) return [x,y];
    const [u,v]=A.centre(b.n,line[i+1]), f=k-i;
    return [x+(u-x)*f,y+(v-y)*f];
  }
  function paint() {
    const win=done() && shown===path.length-1, [x,y]=along(shown);
    parts.trail.setAttribute('d',A.line(b,line.slice(0,Math.floor(shown)+1))+(shown%1 ? 'L'+x+' '+y : ''));
    parts.trail.setAttribute('stroke',win?'#00834d':'#126295');
    parts.tip.setAttribute('cx',x);
    parts.tip.setAttribute('cy',y);
    parts.tip.setAttribute('r',win?0:.32);
  }
   
  function target() {
    if (!lean) return [path,path.length-1];
    return lean.to===path.at(-2) ? [path,path.length-1-lean.part] : [[...path,lean.to],path.length-1+lean.part];
  }
   
  function glide(now) {
    frame=0;
    const time=Math.min(.05,(now-last)/1000), [aim,end]=target();
    last=now;
    let common=0;
    while (common<line.length && common<aim.length && line[common]===aim[common]) common++;
    if (common===line.length || shown<=common-1) { line=aim.slice(); common=line.length; }
    const goal=common<line.length ? Math.min(common-1,end) : end, far=Math.abs(goal-shown), way=far+Math.abs(end-goal);
    const step=still.matches ? Infinity : time*Math.max(16,way*24);
    shown=step>=far ? goal : shown+Math.sign(goal-shown)*step;
    paint();
    if (shown!==end || line.length!==aim.length) frame=requestAnimationFrame(glide);
    else if (done()) finish();
  }
  function move() {
    if (still.matches) { const [aim,end]=target(); line=aim.slice(); shown=end; paint(); if (done()) finish(); }
    else if (!frame) { last=performance.now()-16; frame=requestAnimationFrame(glide); }
  }
   
  function finish() {
    unlock=performance.now()+350;
    render();
  }

  function render() {
    const win=done() && shown===path.length-1;
    paint();
    parts.answer.setAttribute('d',answer && !win ? A.line(b,b.route) : '');
    $('undo').disabled=done() || path.length===1;
    $('mz-tools').hidden=win;
    $('mz-finish').hidden=!win;
    $('mz-finish').firstElementChild.textContent=win?t.won:'';
  }
  function advance(next) {
    if (!M.step(b,path,next)) return false;
    lean=null;
    Soli.played();
    $('undo').disabled=done() || path.length===1;
    if (done()) {
      drag=null;
      save();
      Soli.told?.(true);
      if (day) Soli.finish('mazes',day);
    } else keep();
    move();
    return true;
  }
   
  function back() {
    do if (!advance(path.at(-2))) return;
    while (path.length>1 && b.links[path.at(-1)].length<3);
  }
  $('undo').onclick=back;
  $('mz-answer').onclick=()=>{
    answer=!answer;  
    $('mz-answer').setAttribute('aria-pressed',String(answer));
    $('mz-answer').textContent=answer?t.hide:t.solution;
    render();
  };
   
  document.addEventListener('keydown',e=>{
    if (e.altKey || e.ctrlKey || e.metaKey || document.querySelector('.lang[open]') || !Soli.gameKey(e,svg) || done()) return;
    const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-b.n,ArrowDown:b.n}[e.key];
    if (!delta && e.key!=='Backspace') return;
    e.preventDefault();
    if (delta) advance(path.at(-1)+delta);
    else back();
  });

  function point(e) {
    const r=svg.getBoundingClientRect(), scale=(b.n+1.7)/r.width;
    return [(e.clientX-r.left)*scale-.85,(e.clientY-r.top)*scale-.85];
  }
  const far=(i,x,y)=>{ const [u,v]=A.centre(b.n,i); return Math.hypot(x-u,y-v); };
   
  function follow(x,y) {
    if (drag.at!==path.at(-1)) drag.feel=M.trace(b,path.at(-1));
    for (const i of M.between(b,path.at(-1),drag.feel(x,y))) if (!advance(i) || done()) return;
    const here=drag.at=path.at(-1), [u,v]=A.centre(b.n,here), was=lean;
    lean=null;
    for (const to of b.links[here]) {
      const [m,n]=A.centre(b.n,to), part=Math.min(.8,(x-u)*(m-u)+(y-v)*(n-v));
      if (part>(lean?.part ?? .04)) lean={to,part};
    }
    if (lean || was) move();
  }
   
   
  function pull(x,y) {
    follow(x+drag.dx,y+drag.dy);
    if (!drag || drag.near) return;
    const [u,v]=A.centre(b.n,path.at(-1)), dx=x+drag.dx-u, dy=y+drag.dy-v, d=Math.hypot(dx,dy);
    if (d>1.5) { drag.dx-=dx*(1-1.5/d); drag.dy-=dy*(1-1.5/d); }
  }
   
  function tapped(x,y) {
    const from=path.at(-1), off=i=>{ const [u,v]=A.centre(b.n,i); return Math.hypot(x-u,y-v); };
    let best=path.find(i=>off(i)<.6);
    if (best===undefined) {
      const reach=Math.min(14,Math.ceil(off(from)*1.6)+1), seen=new Set([from]);
      let edge=[from], value=off(from)-.45;
      best=from;
      for (let k=1;k<=reach && edge.length;k++) {
        const next=[];
        for (const i of edge) for (const j of b.links[i]) if (!seen.has(j)) {
          seen.add(j);
          next.push(j);
          if (off(j)<value) { value=off(j); best=j; }
        }
        edge=next;
      }
    }
    for (const i of M.between(b,from,best)) if (!advance(i) || done()) return;
  }
  svg.onpointerdown=e=>{
    if (done() || !e.isPrimary || e.button!==0) return;
    svg.setPointerCapture(e.pointerId);
    svg.focus({preventScroll:true});
    const [x,y]=point(e), [u,v]=A.centre(b.n,path.at(-1)), near=Math.hypot(x-u,y-v)<(e.pointerType==='mouse' ? 1 : 2);
    drag={id:e.pointerId,x,y,x0:x,y0:y,near,dx:near ? 0 : u-x,dy:near ? 0 : v-y,since:e.timeStamp};
    if (near) follow(x,y);
  };
  svg.onpointermove=e=>{
    if (drag?.id!==e.pointerId) return;
    const all=e.getCoalescedEvents?.() ?? [];
    for (const m of all.length ? all : [e]) {
       
      const [x,y]=point(m), {x:a,y:c}=drag, steps=Math.min(200,Math.ceil(Math.hypot(x-a,y-c)*4));
      for (let k=1;k<=steps;k++) {
        pull(a+(x-a)*k/steps,c+(y-c)*k/steps);
        if (!drag) return;
      }
      Object.assign(drag,{x,y});
    }
  };
  svg.onlostpointercapture=svg.onpointercancel=svg.onpointerup=e=>{
    if (drag?.id!==e.pointerId) return;
    const {x,y,x0,y0,near,since}=drag;
    drag=null;
    if (e.type==='pointerup' && !near && e.timeStamp-since<400 && Math.hypot(x-x0,y-y0)<.6) tapped(x,y);
    if (lean) { lean=null; move(); }
  };

  $('mz-number').onclick=()=>{
    $('mz-id').value=b.id;
    $('mz-info').querySelectorAll('dd').forEach((el,i)=>Soli.write(el,String([b.length,b.ends,b.deepest][i])));
    const url=location.origin+location.pathname.replace(/^\/embed\//,'/')+(day?Soli.dailyQuery(day,b.level):'?maze='+b.id);
    Soli.shareButton($('mz-share'),t.share,t.copied,t.gameName+' № '+b.id,url);
    $('mz-info').showModal();
  };
  $('mz-load').onsubmit=e=>{
    e.preventDefault();
    const id=Number($('mz-id').value);
    if (!M.valid(id)) return;
    $('mz-info').close();
    display(id,'board'+id);
  };
  if ($('mz-print')) $('mz-print').onclick=()=>$('mz-sheet').showModal();
  function sheets() {
    if ($('mz-pages').childElementCount) return;
    const puzzles=[b], ids=new Set([b.id]);
    let seed=Math.floor((b.id-1)/20);
    while (puzzles.length<batch) {
      const id=M.number(++seed,b.shape,b.level);
      if (ids.has(id)) continue;
      puzzles.push(M.make(id));
      ids.add(id);
    }
    for (const answers of [false,true]) {
      const page=document.createElement('section');
      page.dataset.batch=batch;
      const title=document.createElement('h2');
      title.textContent=(answers?t.answers:t.gameName)+' · '+t.sizes[b.level];
      page.append(title);
      for (const puzzle of puzzles) {
        const fig=document.createElement('figure');
        fig.innerHTML=A.svg(puzzle,answers?puzzle.route:undefined)+'<figcaption>№ '+puzzle.id+'</figcaption>';
        page.append(fig);
      }
      $('mz-pages').append(page);
    }
  }
  addEventListener('beforeprint',sheets);
  $('mz-sheet')?.querySelectorAll('[data-count]').forEach(button=>button.onclick=()=>{
    batch=+button.dataset.count;
    $('mz-sheet').close();
    $('mz-pages').replaceChildren();
    sheets();
    window.print();
  });
  const shared=Number(options.get('maze')), level=options.get('daily');
  if (M.valid(shared)) display(shared,'board'+shared);
  else if (level!==null) today(/^[0-3]$/.test(level)?+level:1);
  else if (typeof book.active==='string' && /^daily[0-3]$/.test(book.active)) today(+book.active.at(-1));
  else regular();
})();
