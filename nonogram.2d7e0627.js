 
const Nonogram = (() => {
  function runs(line) {
    const groups = [];
    let length = 0;
    for (const mark of line) {
      if (mark === 1) length++;
      else if (length) { groups.push(length); length = 0; }
    }
    if (length) groups.push(length);
    return groups.length ? groups : [0];
  }
   
  const index = (n,l,i) => l < n ? l*n+i : i*n+l-n;
  const line = (n,l,board) => Array.from({length:n},(_,i)=>board[index(n,l,i)]);
  const clues = (n,board) => Array.from({length:2*n},(_,l)=>runs(line(n,l,board)));
  const matches = (n,l,board,c) => runs(line(n,l,board)).join() === c[l].join();
  const solved = (c,board) => c.every((_,l)=>matches(c.length/2,l,board,c));

  const cache = new Map();
  function placements(n,c) {
    if (c[0] === 0) return [0];
    const key = n+':'+c;
    if (cache.has(key)) return cache.get(key);
    const out = [];
    function place(k,start,mask) {
      if (k === c.length) return out.push(mask);
      for (let i=start;i+c[k]<=n;i++) place(k+1,i+c[k]+1,mask | ((1<<c[k])-1)<<i);
    }
    place(0,0,0);
    cache.set(key,out);
    return out;
  }

  function deduce(c,marks) {
    const all = placements(marks.length,c);
    let ink=0, blank=0;
    marks.forEach((v,i)=>{ if (v===1) ink |= 1<<i; if (v===2) blank |= 1<<i; });
    const candidates = all.filter(p=>(p & ink)===ink && !(p & blank));
    if (!candidates.length) return null;
    const always = candidates.reduce((a,b)=>a & b), possible = candidates.reduce((a,b)=>a | b);
    const forced = marks.map((v,i)=>v ? 0 : always & 1<<i ? 1 : possible & 1<<i ? 0 : 2);
    return {forced,count:candidates.length,kind:all.length===1 ? 'exact' : candidates.length===all.length ? 'overlap' : 'intersection'};
  }

   
   
  function solve(c) {
    const n=c.length/2, board=Array(n*n).fill(0), trace=[];
    let pass=0;
    while (board.includes(0)) {
      const before=trace.length;
      for (const [l,groups] of c.entries()) {
        const d=deduce(groups,line(n,l,board));
        if (!d) return null;
        if ((pass===0 && d.kind!=='exact') || (pass===1 && d.kind==='intersection')) continue;
        const cells=[];
        d.forced.forEach((mark,i)=>{
          if (!mark) return;
          const at=index(n,l,i);
          cells.push(at);
          board[at]=mark;
        });
        if (cells.length) trace.push({pass,l,kind:d.kind,count:d.count,cells});
      }
      if (pass>=2 && before===trace.length) return null;
      pass++;
    }
    return solved(c,board) ? {board,trace,pass} : null;
  }

  function hint(c,board) {
     
     
    const {board:answer,trace}=solve(c);
    for (const {l,count,kind,cells} of trace) {
      const at=cells.find(i=>board[i]!==answer[i]);
      if (at!==undefined) return {at,l,count,kind,mark:answer[at]};
    }
  }
  return {runs,clues,line,matches,solved,deduce,solve,hint};
})();
if (typeof module!=='undefined') module.exports=Nonogram;

const grids=[{"n":5,"id":"house","clues":[[1],[3],[5],[2,2],[2,2],[3],[4],[3],[4],[3]]},{"n":5,"id":"arrow","clues":[[1],[1],[5],[1],[1],[1],[1],[1,1,1],[3],[1]]},{"n":5,"id":"diamond","clues":[[1],[3],[2,2],[3],[1],[1],[3],[2,2],[3],[1]]},{"n":5,"id":"cup","clues":[[0],[4],[2,2],[4],[2],[3],[4],[1,2],[3],[1]]},{"n":5,"id":"heart","clues":[[1,1],[5],[5],[3],[1],[2],[4],[4],[4],[2]]},{"n":10,"id":"mug","clues":[[2,2],[1,1],[1,1],[0],[7],[9],[7,2],[7,2],[9],[5],[5],[1,1,6],[2,6],[6],[6],[1,1,6],[2,5],[1,1],[4],[2]]},{"n":10,"id":"umbrella","clues":[[1],[5],[7],[9],[1,1,1,1,1],[1],[1],[1,1],[3],[0],[2],[2],[4,2],[3,1],[9],[3],[4],[2],[2],[0]]},{"n":10,"id":"pear","clues":[[2],[3],[1],[3],[4],[5],[7],[8],[8],[6],[0],[2],[4],[6],[1,7],[9],[2,7],[1,5],[3],[0]]},{"n":10,"id":"tree","clues":[[2],[4],[6],[4],[6],[8],[6],[10],[2],[4],[1],[1,1],[1,4],[7,1],[10],[10],[7,1],[1,4],[1,1],[1]]},{"n":10,"id":"fish","clues":[[0],[4,1],[8],[9],[2,6],[9],[9],[5,1],[2],[0],[2],[4],[2,3],[7],[8],[8],[7],[5],[5],[3,2]]},{"n":15,"id":"boat","clues":[[1],[2],[3,1],[3,2],[4,2],[5,3],[5,3],[6,4],[7,4],[1],[15],[13],[11],[0],[3,3,3],[1],[1,2,1],[2,3,1],[4,3,1],[5,3],[7,3],[8,3,1],[13,1],[3,1],[7,3],[6,3],[4,3,1],[2,3,1],[2,1],[1]]},{"n":15,"id":"castle","clues":[[0],[2,2,2,2],[2,2,2,2],[5,5],[3,3],[1,1,1,1],[3,1,1,1,3],[13],[13],[5,5],[4,4],[5,5],[5,5],[5,5],[0],[3,3],[13],[2,8],[13],[3,7],[4],[2],[3],[2],[4],[3,7],[13],[2,8],[13],[3,3]]},{"n":15,"id":"train","clues":[[5],[4,5],[2,1,1],[2,1,1],[2,5],[13],[13],[13],[15],[3,3],[5,5],[2,2,2,2],[5,5],[3,3],[15],[1,1],[1,4,3,1],[14],[10,3],[1,10],[4,3,1],[4,1],[4,1],[4,3,1],[15],[2,7,3],[2,11],[2,5,3,1],[9,1],[1,1]]},{"n":15,"id":"duck","clues":[[5],[7],[3,5],[6,5],[12],[7],[6,1],[10],[11],[3,5],[4,5],[11],[9],[7],[0],[2],[2],[2],[3,3],[5,5],[14],[2,5,4],[9,3],[9,3],[9,4],[13],[3,7],[6],[5],[4]]},{"n":15,"id":"apple","clues":[[4],[1,3],[4],[1],[9],[11],[3,8],[2,9],[2,10],[13],[11],[11],[9],[3,3],[0],[0],[4],[7],[3,4],[2,6],[2,7],[1,10],[11],[1,10],[3,10],[3,10],[2,9],[1,7],[4],[0]]}];
(() => {
  const N=Nonogram, $=id=>document.getElementById(id);
  const t=JSON.parse($('cfg').textContent), view=$('ng-view'), sheet=$('ng-board');
  const key='solicards-nonogram-v1-'+Soli.edition, sizes=[5,10,15];
  const options=new URLSearchParams(location.search);
  const puzzles=size=>grids.filter(g=>g.n===size);
  let book={};
  try {
    const saved=JSON.parse(Soli.store.getItem(key));
    if (saved && typeof saved==='object' && !Array.isArray(saved)) book=saved;
  } catch {}
  let n,game,day,slot,cells,strips,marks,history,last,stroke,zoom,tip,done,cursor,tool=1;
   
  const dailyLine=Soli.challenge(t,null,()=>({started:!cells || marks.some(Boolean)}));
  const sizeOf=value=>sizes.includes(+value)?+value:5;
  const label=l=>(l<n?t.row:t.col).replace('{}',l%n+1);
  const mode=i=>t.states[marks[i]];
  const spokenLine=l=>label(l)+' ('+game.clues[l].join(Soli.edition==='ja'?'、':', ')+')';
  const valid=s=>typeof s==='string' && s.length===n*n && /^[012]+$/.test(s);
  function save() {
    book[slot]={id:game.id,day,marks:marks.join(''),history,last};
    book.active=n;
    if (!day) book['free'+n]=game.id;
    Soli.store.setItem(key,JSON.stringify(book));
  }
  function load(size,date='',target) {
    n=size;
    day=date;
    const list=puzzles(n);
    game=day ? list[Soli.dayIndex(day,list.length)] : target || list.find(g=>g.id===book['free'+n]) || list[0];
    slot=day?'daily'+n:'board'+game.id;
    const saved=book[slot];
    const restore=saved?.id===game.id && saved.day===day && valid(saved.marks);
    marks=restore ? Array.from(saved.marks,Number) : Array(n*n).fill(0);
    history=restore && Array.isArray(saved.history) ? saved.history.filter(valid).slice(-250) : [];
    last=restore && Number.isInteger(saved.last) ? saved.last : -1;
    done=N.solved(game.clues,marks);
    zoom=false;
    tip=stroke=null;
    cursor=0;
    tool=1;
    $('opt').value=n;
    $('day').setAttribute('aria-pressed',String(!!day));
    dailyLine(day,done?0:null);
    const url=new URL(location.href);
    if (day) url.searchParams.set('daily',n);
    else url.searchParams.delete('daily');
    try { window.history.replaceState(window.history.state,'',url); } catch {}
    draw(sheet);
    cells=[...sheet.querySelectorAll('.ng-cell')];
    strips=[...sheet.querySelectorAll('.ng-left'),...sheet.querySelectorAll('.ng-top')];
    $('ng-zoom').onclick=()=>magnify(!zoom);
    magnify(false);
    render();
    save();
  }
  function change(step) {
    const list=puzzles(n);
    const g=list[(list.indexOf(game)+step+list.length)%list.length];
     
    const old=book['board'+g.id];
    if (valid(old?.marks) && N.solved(g.clues,Array.from(old.marks,Number))) delete book['board'+g.id];
    load(n,'',g);
  }
  $('new').onclick=$('again').onclick=()=>change(1);
  if ($('ng-previous')) $('ng-previous').onclick=()=>change(-1);
  $('opt').onchange=e=>load(sizeOf(e.target.value),day?Soli.dealDate():'');
  $('day').onclick=()=>load(n,day===Soli.dealDate()?'':Soli.dealDate());

  function draw(grid,answer) {
    const playing=grid===sheet, {clues}=game;
    const clue=(l,side)=>`<div class="ng-${side}" data-line="${l}">${clues[l].map(v=>'<span>'+v+'</span>').join('')}</div>`;
    const tag=playing?'button':'div';
    let html=playing?'<button id="ng-zoom"></button>':'<div></div>';
    for (let x=0;x<n;x++) html+=clue(n+x,'top');
    for (let y=0;y<n;y++) {
      html+=clue(y,'left');
      for (let x=0;x<n;x++) {
        const i=y*n+x;
        html+=`<${tag} data-i="${i}" class="ng-cell${x%5?'':' ng-v'}${y%5?'':' ng-h'}${answer?.[i]===1?' ng-ink':''}"></${tag}>`;
      }
    }
    grid.style.setProperty('--n',n);
    grid.innerHTML=html;
  }

  function fit() {
    const {clues}=game, w=view.clientWidth;
    const places=Math.max(...clues.map(c=>c.length));
    const font=Math.min(25,Math.max(zoom?17:11,Math.floor(w/(n+places)*.69)));
     
    const edge=Math.max(42,Math.ceil((places*1.08+.55)*font));
    const side=zoom ? Math.max(44,Math.round((w-edge)/n*1.65)) : (w-edge)/n;
    sheet.style.setProperty('--edge-size',edge+'px');
    sheet.style.setProperty('--cell',side+'px');
    sheet.style.setProperty('--digit',font+'px');
  }
  new ResizeObserver(fit).observe(view);
  function magnify(on) {
    zoom=on;
    const btn=$('ng-zoom');
    btn.title=t.zoom[+on];
    btn.setAttribute('aria-label',btn.title);
    btn.textContent=on?'−':'+';
    view.classList.toggle('ng-large',on);
    fit();
    view.scrollTo(0,0);
    if (tip) reveal(tip.at);
    note();
  }
  function reveal(i) {
    if (!zoom) return;
    const r=cells[i].getBoundingClientRect(), outer=view.getBoundingClientRect(), edge=$('ng-zoom').getBoundingClientRect();
    view.scrollBy(Math.min(0,r.left-edge.right)+Math.max(0,r.right-outer.right),
      Math.min(0,r.top-edge.bottom)+Math.max(0,r.bottom-outer.bottom));
  }
  function note() {
    if (!tip) { $('ng-note').textContent=zoom?t.pan:''; return; }
    const c=game.clues[tip.l];
    const filled=tip.mark===2 && c[0] && N.matches(n,tip.l,marks,game.clues);
    const reason=filled ? t.complete
      : tip.kind==='overlap' && c.length===1 && tip.mark===1 ? t.slide.replace('{}',c[0])
      : tip.kind!=='exact' ? (tip.mark===1?t.overlap:t.exclude)
      : c[0]===0?t.zero:c.length===1?t.full.replace('{}',n):t.fit;
    $('ng-note').textContent=label(tip.l)+' ('+c.join(' ')+') · '+reason+' '+(tip.mark===1?t.ink:t.blank);
  }
  function paint(i) {
    const b=cells[i];
    b.classList.toggle('ng-ink',marks[i]===1);
    b.textContent=marks[i]===2?'×':'';
    b.setAttribute('aria-label',spokenLine(Math.floor(i/n))+' · '+spokenLine(n+i%n)+' · '+mode(i));
    b.tabIndex=i===cursor?0:-1;
    b.classList.toggle('ng-focus',i===tip?.at || done && i===last);
  }
  function render() {
    cells.forEach((_,i)=>paint(i));
    strips.forEach((el,l)=>{
      el.classList.toggle('ng-met',N.matches(n,l,marks,game.clues));
      el.classList.toggle('ng-line',tip?.l===l);
    });
    $('undo').disabled=done || !history.length;
    $('ng-keys').hidden=done;
    $('ng-finish').hidden=!done;
    sheet.classList.toggle('ng-done',done);
    $('ng-zoom').disabled=done;
    if (done) {
      $('ng-finish').querySelector('strong').textContent=t.names[game.id];
      $('ng-finish').querySelector('span').textContent=t.won;
    }
    for (const b of document.querySelectorAll('[data-tool]')) b.setAttribute('aria-pressed',String(+b.dataset.tool===tool));
    note();
  }
  for (const b of document.querySelectorAll('[data-tool]')) b.onclick=()=>{tool=+b.dataset.tool; render();};
  $('hint').onclick=()=>{
    tip=N.hint(game.clues,marks);
    cursor=tip.at;
    render();
    reveal(cursor);
    cells[cursor].focus({preventScroll:true});
  };
  $('undo').onclick=()=>{
    if (done || !history.length) return;
    marks=Array.from(history.pop(),Number);
    last=-1;
    tip=null;
    render();
    save();
  };

  function commit(before,i) {
    if (before===marks.join('')) return render();
    history.push(before);
    if (history.length>250) history.shift();
    last=marks[i]!==+before[i] ? i : marks.findLastIndex((v,j)=>v!==+before[j]);
    tip=null;
    Soli.played();
    done=N.solved(game.clues,marks);
    if (done) {
      marks=marks.map(v=>v||2);
      if (zoom) magnify(false);
      if (day) Soli.finish('nonogram',day);
    }
    render();
    save();
  }

   
   
  function extend(e) {
    const r=cells[0].getBoundingClientRect();
    const coord=(v,start)=>Math.max(0,Math.min(n-1,Math.floor((v-start)/r.width)));
    const dx=coord(e.clientX,r.left)-stroke.start%n, dy=coord(e.clientY,r.top)-Math.floor(stroke.start/n);
    if (!stroke.axis && (dx||dy)) stroke.axis=Math.abs(dx)>=Math.abs(dy)?1:n;
    const distance=stroke.axis===n?dy:dx;
    const next=Array.from(stroke.before,Number);
    let end=stroke.start;
    for (let k=0;k<=Math.abs(distance);k++) {
      end=stroke.start+k*Math.sign(distance)*(stroke.axis||1);
      next[end]=tool;
    }
    cursor=end;
    next.forEach((v,i)=>{ if (marks[i]!==v) { marks[i]=v; paint(i); } });
  }
  sheet.onpointerdown=e=>{
    if (stroke || e.button!==0 || !e.isPrimary || e.target.closest('#ng-zoom')) return;
    const cell=e.target.closest('.ng-cell');
    if ((!cell && !zoom) || (cell && done)) return;
    sheet.setPointerCapture(e.pointerId);
    if (!cell) {
      stroke={id:e.pointerId,pan:true,x:view.scrollLeft+e.clientX,y:view.scrollTop+e.clientY};
      return;
    }
    cell.focus({preventScroll:true});
    stroke={id:e.pointerId,start:+cell.dataset.i,before:marks.join('')};
    extend(e);
  };
  sheet.onpointermove=e=>{
    if (stroke?.id!==e.pointerId) return;
    if (stroke.pan) view.scrollTo(stroke.x-e.clientX,stroke.y-e.clientY);
    else extend(e);
  };
  sheet.onpointerup=e=>{
    if (stroke?.id!==e.pointerId) return;
    const prev=stroke;
    if (!prev.pan) extend(e);
    stroke=null;
    if (!prev.pan) {
      cells[cursor].focus({preventScroll:true});
      commit(prev.before,cursor);
    }
  };
  sheet.onpointercancel=sheet.onlostpointercapture=e=>{
    if (stroke?.id!==e.pointerId) return;
    if (!stroke.pan) { cursor=stroke.start; marks=Array.from(stroke.before,Number); render(); }
    stroke=null;
  };
  function single(i,v) {
    const before=marks.join('');
    marks[i]=v;
    commit(before,i);
  }
  sheet.onclick=e=>{
    const b=e.target.closest('.ng-cell');
    if (b && !done && !e.detail) single(+b.dataset.i,tool);
  };
  document.addEventListener('keydown',e=>{
    if (done || stroke || e.ctrlKey || e.altKey || e.metaKey || document.querySelector('dialog[open]') ||
      e.target.closest('select,input,textarea') || e.target!==document.body && !e.target.matches('.ng-cell')) return;
    const delta={ArrowLeft:cursor%n?-1:0,ArrowRight:cursor%n===n-1?0:1,ArrowUp:cursor<n?0:-n,ArrowDown:cursor>=n*(n-1)?0:n}[e.key];
    const value={' ':1,x:2,X:2,Backspace:0,Delete:0}[e.key];
    if (delta===undefined && value===undefined) return;
    e.preventDefault();
    cells[cursor].tabIndex=-1;
    cursor+=delta||0;
    cells[cursor].tabIndex=0;
    cells[cursor].focus({preventScroll:true});
    reveal(cursor);
    if (value!==undefined) single(cursor,value);
  });

  function paper() {
    const pages=$('ng-paper');
    pages.replaceChildren();
    for (const answer of [false,true]) {
      const section=document.createElement('section'), heading=document.createElement('h2'), grid=document.createElement('div');
      heading.textContent=[t.name,n+'×'+n,'№ '+(puzzles(n).indexOf(game)+1),...(answer?[t.answer,t.names[game.id]]:[])].join(' · ');
      grid.className='ng-grid';
      draw(grid,answer?N.solve(game.clues).board:null);
      section.append(heading,grid);
      if (!answer) {
        const rules=document.createElement('p');
        rules.textContent=t.paper;
        section.append(rules);
      }
      pages.append(section);
    }
  }
  if ($('nonogram-print')) {
    $('nonogram-print').onclick=()=>{paper(); window.print();};
    addEventListener('beforeprint',paper);
  }
  load(sizeOf(options.get('daily')||book.active),options.has('daily')?Soli.dealDate():'');
})();
