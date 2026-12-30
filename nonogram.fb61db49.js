 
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
  const grade = passes => passes<=3 ? 0 : passes<=5 ? 1 : 2;
  const unpack = (n,rows) => rows.map(([id,grade,text])=>({
    id,n,grade,clues:text.split('.').map(line=>Array.from(line,v=>parseInt(v,36)))
  }));

   
   
  const dailyIndex=(index,length)=>((index*17+13)%length+length)%length;
  function daily(date) {
    const days=(Date.parse(date)-Date.UTC(2026,11,28))/86400000;
    const cycle=Math.floor(days/399), offset=days-cycle*399;
    const used={5:59*cycle,10:120*cycle,15:120*cycle,20:60*cycle,25:40*cycle};
    for (let week=0;week<57;week++) {
      const w=week*23%57;
      const sizes=[5,w<2?5:10,10,w<8?10:15,15,w<14?15:20,w<17?20:25];
      for (const [weekday,n] of sizes.entries()) {
        const index=used[n]++;
        if (week*7+weekday===offset) return {n,index};
      }
    }
  }

  const cache = new Map();
  function placements(n,c) {
    if (c[0] === 0) return [0];
    const key = n+':'+c;
    if (cache.has(key)) return cache.get(key);
    const out = [], end=[];
    let remaining=n;
    for (let k=c.length-1;k>=0;k--) {
      end[k]=remaining-c[k];
      remaining=end[k]-1;
    }
    function place(k,start,mask) {
      if (k === c.length) return out.push(mask);
      for (let i=start;i<=end[k];i++) place(k+1,i+c[k]+1,mask | ((1<<c[k])-1)<<i);
    }
    place(0,0,0);
    if (cache.size>=256) cache.delete(cache.keys().next().value);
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

  let lastClues,proof;
  function hint(c,board) {
     
     
    if (c!==lastClues) { proof=solve(c); lastClues=c; }
     
    const {board:answer,trace}=proof;
    const find=(fits,more)=>{
      for (const {l,count,kind,cells} of trace) {
        const at=cells.find(fits);
        if (at!==undefined) return {at,l,count,kind,mark:answer[at],...more};
      }
    };
    return find(i=>board[i] && board[i]!==answer[i],{wrong:true}) || find(i=>!board[i]);
  }
  return {runs,clues,line,matches,solved,deduce,solve,hint,grade,unpack,daily,dailyIndex};
})();
if (typeof module!=='undefined') module.exports=Nonogram;

const grids=[["house",0,"1.3.5.22.22.3.4.3.4.3"],["crown",0,"111.5.5.0.5.31.21.31.21.31"],["minus",0,"0.0.5.0.0.1.1.1.1.1"],["equals",0,"0.5.0.5.0.11.11.11.11.11"],["die",0,"5.111.5.111.5.5.111.5.111.5"],["pause",0,"22.22.22.22.22.5.5.0.5.5"],["book",0,"22.111.111.111.5.5.11.4.11.5"],["exclaim",0,"1.1.1.0.1.0.0.31.0.0"],["two",0,"5.1.5.1.5.13.111.111.111.31"],["five",0,"5.1.5.1.5.31.111.111.111.13"],["six",0,"5.1.5.11.5.5.111.111.111.13"],["eight",0,"5.11.5.11.5.5.111.111.111.5"],["nine",0,"5.11.5.1.5.31.111.111.111.5"],["ring",0,"3.5.22.5.3.3.5.22.5.3"],["lock",0,"3.11.5.22.5.3.5.111.5.3"],["cross",0,"11.22.3.22.11.22.3.1.3.22"],["box",0,"5.11.11.11.5.5.11.11.11.5"],["dot",0,"0.3.3.3.0.0.3.3.3.0"],["shirt",0,"22.5.3.3.3.2.5.4.5.2"],["ladder",0,"11.5.11.5.11.5.11.11.11.5"],["goblet",0,"5.5.3.1.3.2.31.5.31.2"],["e",0,"5.1.4.1.5.5.111.111.111.11"],["three",0,"5.1.4.1.5.11.111.111.111.5"],["plus",0,"1.1.5.1.1.1.1.5.1.1"],["stair",0,"1.2.3.4.5.1.2.3.4.5"],["tee",0,"5.1.1.1.1.1.1.5.1.1"],["el",0,"1.1.1.1.5.5.1.1.1.1"],["ef",0,"5.1.4.1.1.5.11.11.11.1"],["aitch",0,"11.11.5.11.11.5.1.1.1.5"],["boot",0,"2.2.2.4.5.5.5.2.2.1"],["rain",0,"3.3.5.0.111.11.3.31.3.11"],["hat",0,"0.3.3.3.5.1.4.4.4.1"],["pot",0,"0.5.5.3.3.2.4.4.4.2"],["bud",0,"3.3.3.1.1.0.3.5.3.0"],["hammer",0,"4.4.1.1.1.2.5.2.2.0"],["pyramid",0,"0.1.1.3.5.1.2.4.2.1"],["mallet",0,"0.5.5.1.1.2.2.4.2.2"],["cactus",0,"1.11.111.5.1.2.1.5.1.3"],["table",0,"0.5.5.11.11.4.2.2.2.4"],["bench",0,"0.5.0.5.11.12.11.11.11.12"],["arrow",0,"1.1.5.1.1.1.1.111.3.1"],["diamond",0,"1.3.22.3.1.1.3.22.3.1"],["four",0,"11.11.5.1.1.3.1.1.5.1"],["bell",0,"1.3.3.5.1.1.3.5.3.1"],["one",0,"1.2.1.1.3.0.11.5.1.0"],["mushroom",0,"3.5.5.1.1.2.3.5.3.2"],["spade",0,"1.3.5.111.1.2.2.5.2.2"],["yachtmini",0,"1.2.3.4.5.1.2.5.4.3"],["tulip",0,"111.5.3.1.1.2.2.5.2.2"],["seven",0,"5.1.1.1.1.1.1.1.13.2"],["fir",0,"1.3.1.5.1.1.11.5.11.1"],["chair",0,"1.1.4.11.11.5.1.1.3.0"],["sock",0,"3.3.3.4.2.0.2.5.4.4"],["alien",1,"11.5.111.5.11.4.21.3.21.4"],["cat",1,"11.5.111.5.3.4.12.4.12.4"],["music",1,"3.1.1.3.3.2.2.5.1.1"],["cup",1,"0.4.22.4.2.3.4.12.3.1"],["archmini",1,"3.5.11.11.11.4.2.2.2.4"],["heart",1,"11.5.5.3.1.2.4.4.4.2"],["cloud",1,"0.2.4.5.3.1.3.4.4.2"]];
(() => {
  const N=Nonogram, $=id=>document.getElementById(id);
  const t=JSON.parse($('cfg').textContent), view=$('ng-view'), sheet=$('ng-board');
  const key='solicards-nonogram-v1-'+Soli.edition, sizes=[5,10,15,20,25];
  const options=new URLSearchParams(location.search);
  const parts=new Map([[5,N.unpack(5,grids)]]);
  const puzzles=size=>parts.get(size);
  let book={};
  try {
    const saved=JSON.parse(Soli.store.getItem(key));
    if (saved && typeof saved==='object' && !Array.isArray(saved)) book=saved;
  } catch {}
  let n,game,day,slot,cells,strips,marks,history,last,stroke,zoom,tip,done,cursor,tool=1;
   
  $('undo').disabled=true;
  for (const b of document.querySelectorAll('[data-tool]')) b.disabled=true;
  const dailyLine=Soli.challenge(t,null,()=>({started:!cells || marks.some(Boolean)}));
  const sizeOf=value=>sizes.includes(+value)?+value:5;
  const label=l=>(l<n?t.row:t.col).replace('{}',l%n+1);
  const mode=i=>t.states[marks[i]];
  const spokenLine=l=>label(l)+' ('+game.clues[l].join(Soli.edition==='ja'?'、':', ')+')';
  const valid=s=>typeof s==='string' && s.length===n*n && /^[012]+$/.test(s);
   
   
  function recover(list) {
    for (const g of list) {
      if (book['won'+g.id]) continue;
      for (const s of [book['board'+g.id],book['daily'+g.n]]) {
        if (s?.id===g.id && valid(s.marks) && N.solved(g.clues,Array.from(s.marks,Number)))
          book['won'+g.id]=s.marks;
      }
    }
  }

  const album=$('ng-album'), picker=$('ng-puzzle');
  function collection() {
    const ids=Object.keys(book).filter(k=>k.startsWith('won') && Object.hasOwn(t.names,k.slice(3))).reverse();
    album.hidden=!ids.length;
    album.querySelector('span').textContent=ids.length+' / '+Object.keys(t.names).length;
    if (!album.open) return;
    const ul=album.querySelector('ul');
    ul.replaceChildren();
    for (const key of ids) {
      const pixels=book[key];
      if (typeof pixels!=='string') continue;
      const size=Math.sqrt(pixels.length);
      if (!sizes.includes(size)) continue;
      const li=document.createElement('li'), canvas=document.createElement('canvas');
      canvas.width=canvas.height=size;
      canvas.setAttribute('aria-hidden','true');
      const ctx=canvas.getContext('2d');
      ctx.fillStyle='#1b344c';
      for (let i=0;i<pixels.length;i++) if (pixels[i]==='1') ctx.fillRect(i%size,Math.floor(i/size),1,1);
      li.append(canvas,t.names[key.slice(3)]);
      ul.append(li);
    }
  }
  album.ontoggle=collection;
  function choices() {
    const list=puzzles(n);
    picker.replaceChildren(...list.map(({id,grade},i)=>{
      const label=(book['won'+id]?'✓ ':'')+t.puzzle+' '+(i+1)+' · '+t.grades[grade];
      return new Option(label,id);
    }));
    picker.value=game.id;
    picker.disabled=!!day;
    collection();
  }
  function save() {
    book[slot]={id:game.id,day,marks:marks.join(''),history:done?[]:history,last};
    if (!day) {
      book.active=n;
      book['free'+n]=game.id;
    }
    Soli.store.setItem(key,JSON.stringify(book));
  }
  let request=0;
  async function load(size,date='',target,legacyId) {
    const ticket=++request;
    if (!puzzles(size)) {
      try {
        const response=await fetch(t.parts[size]);
        if (!response.ok) throw Error();
        const rows=N.unpack(size,await response.json());
        if (!rows.length) throw Error();
        parts.set(size,rows);
      } catch {
        if (ticket!==request) return;
        if (!game) load(5);
        $('opt').value=n;
        $('ng-note').textContent=t.error;
        return;
      }
    }
    if (ticket!==request) return;
     
    if (slot && book[slot]?.history?.length>10) book[slot].history=history.slice(-10);
    n=size;
    day=date;
    const list=puzzles(n);
    recover(list);
    game=target || list.find(g=>g.id===legacyId) || (day ? list[N.dailyIndex(N.daily(day).index,list.length)] :
      list.find(g=>g.id===book['free'+n]) || list[0]);
    slot=day?'daily'+n:'board'+game.id;
    const saved=book[slot];
    const restore=saved?.id===game.id && saved.day===day && valid(saved.marks);
    marks=restore ? Array.from(saved.marks,Number) : Array(n*n).fill(0);
    Soli.round?.(marks.some(Boolean));
    history=restore && Array.isArray(saved.history) ? saved.history.filter(valid).slice(-250) : [];
    last=restore && Number.isInteger(saved.last) ? saved.last : -1;
    done=N.solved(game.clues,marks);
    zoom=false;
    tip=stroke=null;
    cursor=0;
    tool=1;
    $('opt').value=n;
    for (const b of document.querySelectorAll('[data-tool]')) b.disabled=false;
    $('day').setAttribute('aria-pressed',String(!!day));
    dailyLine(day,done?0:null,null,n);
    const url=new URL(location.href);
    if (day) url.searchParams.set('daily',legacyId?n:'1');
    else url.searchParams.delete('daily');
    try { window.history.replaceState(window.history.state,'',url); } catch {}
    draw(sheet);
    cells=[...sheet.querySelectorAll('.ng-cell')];
    strips=[...sheet.querySelectorAll('.ng-left'),...sheet.querySelectorAll('.ng-top')];
    $('ng-zoom').onclick=()=>magnify(!zoom);
    magnify(false);
    choices();
    render();
    save();
  }
  function choose(g) {
    if (!g) return;
    const old=book['board'+g.id];
    if (valid(old?.marks) && N.solved(g.clues,Array.from(old.marks,Number))) delete book['board'+g.id];
    load(n,'',g);
  }
  function change(step) {
    if (!game) return;
    const list=puzzles(n);
    choose(list[(list.indexOf(game)+step+list.length)%list.length]);
  }
  function today() {
    const date=Soli.dealDate();
     
    const size=N.daily(date).n, prior=book['daily'+size];
    const resume=prior?.day===date && /[12]/.test(prior.marks);
    load(size,date,null,resume ? prior.id : undefined);
  }
  picker.onchange=()=>choose(puzzles(n).find(g=>g.id===picker.value));
  $('new').onclick=$('again').onclick=()=>change(1);
  if ($('ng-previous')) $('ng-previous').onclick=()=>change(-1);
  $('opt').onchange=e=>load(sizeOf(e.target.value));
  $('day').onclick=()=>day===Soli.dealDate()?load(sizeOf(book.active)):today();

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
    grid.classList.toggle('ng-wide',n>15);
    grid.innerHTML=html;
  }

  function fit() {
    if (!game) return;
    const {clues}=game, w=view.clientWidth;
    const places=Math.max(...clues.map(c=>c.length));
    const textWidth=Math.max(...clues.slice(0,n).map(c=>c.join('').length*.62+(c.length-1)*.3));
    const units=Math.max(places*1.08,textWidth)+.6;
    const font=Math.min(25,Math.max(zoom?17:Math.min(11,Math.floor(w/(n+units)*.76)),Math.floor(w/(n+units)*.69)));
     
    const edge=Math.max(42,Math.ceil(units*font));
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
    $('ng-note').textContent=zoom?t.pan:'';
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
    $('hint').disabled=done;
    $('ng-keys').hidden=done;
    $('ng-finish').hidden=!done;
    sheet.classList.toggle('ng-done',done);
    $('ng-zoom').disabled=done;
    if (done) {
      $('ng-finish').querySelector('strong').textContent=t.names[game.id];
      $('ng-finish').querySelector('span').textContent=t.won;
    }
    for (const b of document.querySelectorAll('[data-tool]')) {
      b.setAttribute('aria-pressed',String(+b.dataset.tool===tool));
      b.classList.toggle('hint',tip?.mark===+b.dataset.tool);
    }
    note();
  }
  for (const b of document.querySelectorAll('[data-tool]')) b.onclick=()=>{tool=+b.dataset.tool; render();};
  $('hint').onclick=()=>{
    if (!game || done) return;
    tip=N.hint(game.clues,marks);
    cursor=tip.at;
    render();
    reveal(cursor);
    cells[cursor].focus({preventScroll:true});
    Soli.speak(label(tip.l)+' ('+game.clues[tip.l].join(' ')+') · '+(tip.mark===1?t.ink:t.blank));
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
      Soli.told?.(true);
      book['won'+game.id]=marks.join('');
      choices();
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
     
     
    const x=Math.abs(e.clientX-stroke.x), y=Math.abs(e.clientY-stroke.y);
    if (!stroke.axis && (dx||dy)) {
      if (e.type!=='pointerup' && Math.max(x,y)<r.width*.8) return;
      stroke.axis=x>=y?1:n;
    }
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
    stroke={id:e.pointerId,x:e.clientX,y:e.clientY,start:+cell.dataset.i,before:marks.join('')};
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
    if (!game || done || stroke || e.ctrlKey || e.altKey || e.metaKey || document.querySelector('dialog[open]') ||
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
    if (!game) return;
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
  const oldSize=Number(options.get('daily')), old=book['daily'+oldSize];
  if ([5,10,15].includes(oldSize) && old?.day===Soli.dealDate() && old.marks?.length===oldSize**2 && /[12]/.test(old.marks))
    load(oldSize,old.day,null,old.id);
  else if (options.has('daily')) today();
  else load(sizeOf(book.active));
})();
