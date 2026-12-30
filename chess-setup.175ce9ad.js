 
var ChessPractice = (C => {
  const empty = '8/8/8/8/8/8/8/8 w - - 0 1';
  const home = C.parse(), rows = [[1,-1],[4,2,3,-4,-2,-3],[5,6,-5,-6]];
  const targets = (s,p) => C.squares.filter(i=>!s.b[i] && home.b[i]===p);
  function setup(s) {
    for (const [stage,pieces] of rows.entries()) {
      const tray = pieces.filter(p=>targets(s,p).length);
      if (tray.length) return {stage,tray};
    }
    return {stage:3,tray:[]};
  }
  const drills = [
    ['d2','c3','d4','e5'], ['b1','c3','e4','f6'], ['c1','e3','c5','e7'],
    ['a1','a5','e5','e2'], ['d1','d5','g5','e7'], ['d3','c4','d5','e6']
  ];
  const examples = [
    ['4k3/8/8/8/8/8/8/4K2R w K - 0 1','4k3/8/8/8/8/8/8/R3K3 w Q - 0 1'],
    ['8/4P2k/8/8/8/8/8/K7 w - - 0 1','2r5/3P3k/8/8/8/8/8/K7 w - - 0 1'],
    ['4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 2','4k3/8/8/5Pp1/8/8/8/4K3 w - g6 0 2'],
    ['7k/8/5K2/8/8/8/8/7R b - - 0 1'],
    ['7k/6Q1/5K2/8/8/8/8/8 b - - 0 1'],
    ['7k/5Q2/6K1/8/8/8/8/8 b - - 0 1']
  ];
  function position(i,n=0) {
    if (i>=6) return C.parse(examples[i-6][n]);
    const s = C.parse(empty);
    drills[i].forEach((sq,j)=>s.b[C.index(sq)]=j ? -1 : i+1);
    s.w = s.b.indexOf(6);
    return s;
  }
   
  const moves = s => s.w<0 ? C.pseudo(s) : C.moves(s);
  const step = (s,m) => ({...C.after(s,m),turn:1,ep:-1});
  function solutions(i,s) {
    return C.moves(s).filter(m=>i===6 ? s.b[C.from(m)]===6 && Math.abs(C.from(m)-C.to(m))===2
      : i===7 ? C.promo(m) && (!s.b.includes(-4) || s.b[C.to(m)]===-4) : C.to(m)===s.ep);
  }
   
  function hint(s) {
    const queue = [[s,0]], seen = new Set();
    for (const [pos,first] of queue) for (const m of moves(pos)) {
      const j = C.to(m);
      if (pos.b[j]) return first || m;
      if (!seen.has(j)) {
        seen.add(j);
        queue.push([step(pos,m),first || m]);
      }
    }
  }
   
  function notation(s,m,letters) {
    if (s.k>=0) return C.san(s,m,letters);
    const from=C.from(m), to=C.to(m), piece=s.b[from], capture=s.b[to];
    const prefix=piece===1 ? (capture?C.name(from)[0]:'') : letters[piece];
    return prefix+(capture?'x':'')+C.name(to);
  }
  return {notation,empty,setup,targets,position,moves,step,solutions,hint};
})(typeof module==='undefined' ? Chess : require('./chess-rules.js'));
if (typeof module!=='undefined') module.exports=ChessPractice;
((C,Board,P,art)=>{
  const t=JSON.parse(document.getElementById('cs-words').textContent);
  const one=(el,selector)=>el.querySelector(selector);
  const lessons=[...document.querySelectorAll('.cs-lesson')];
  const home=document.querySelector('.cs-home');
  const squares=C.parse().b;
  const name=v=>t.words.pieces[Math.abs(v)-1];
  const label=v=>(v>0?t.words.white:t.words.black)+' · '+name(v);
  const linkFor=v=>'#'+lessons[Math.abs(v)-1].id;
  for (const cell of home.children) {
    const piece=squares[C.index(cell.dataset.sq)];
    if (!piece) { cell.setAttribute('aria-disabled','true'); continue; }
    cell.title=label(piece);
    cell.onclick=()=>jump(linkFor(piece));
    cell.onpointerenter=()=>home.querySelectorAll('[data-sq]').forEach(e=>{
      e.classList.toggle('cs-pair',Math.abs(squares[C.index(e.dataset.sq)])===Math.abs(piece));
    });
    cell.onpointerleave=()=>home.querySelectorAll('.cs-pair').forEach(e=>e.classList.remove('cs-pair'));
  }
  const paper=document.querySelector('[data-print]');  
  if (paper) paper.onclick=()=>print();

  function mount(el) {
    const i=+el.dataset.drill, setup=i===-1, special=i>=6 && i<=8;
    const hint=one(el,'[data-hint]'), reset=one(el,'[data-reset]'), undo=one(el,'[data-undo]'), next=one(el,'[data-next]');
    const status=one(el,'.cs-status'), tray=one(el,'.cs-tray'), grid=one(el,'.cs-grid');
    let pos,stage,held,finished,example=0,history=[],marks,task;
    const board=Board(grid,{words:t.words,position:P.empty,onPlace:place,onMove:move,
      onRefuse:()=>{status.textContent=task;showHint();}});
    function start() {
      history=[];
      pos=setup?C.parse(P.empty):P.position(i,example);
      if (setup) layout(); else draw();
    }
    function select(v) {
      held=v;
      for (const b of tray.children) b.setAttribute('aria-pressed',+b.dataset.piece===v);
      board.hold(v);
      board.set({marks:{}});
      status.textContent=task;
    }
    function layout(last) {
      const row=P.setup(pos);
      stage=row.stage;
      finished=stage===3;
      task=finished?t.done+' · '+t.words.white:'';
      if (!finished) task=(stage+1)+'/3 · '+t.steps[stage];
      board.set({position:pos,movable:[],marks:last===undefined?{}:{good:[last]}});
      tray.replaceChildren();
      for (const v of row.tray) {
        const b=document.createElement('button');
        b.dataset.piece=v;
        b.title=label(v);
        b.setAttribute('aria-label',b.title);
        b.innerHTML=art(v)+'<span>'+P.targets(pos,v).length+'</span>';
        b.onpointerdown=e=>{
          if (!e.isPrimary || e.button!==0) return;
          select(v);
          board.carry(v,e);
        };
        b.onclick=e=>{if (!e.detail) select(v);};
        tray.append(b);
      }
      held=row.tray.includes(held)?held:row.tray[0];
      board.hold(held);
      for (const b of tray.children) b.setAttribute('aria-pressed',+b.dataset.piece===held);
      status.textContent=last===undefined?'1/3 · '+t.place:task;
      hint.hidden=finished;
      next.hidden=!finished;
      const list=document.querySelector('#setup ol');
      [...list.children].forEach((li,n)=>li.classList.toggle('cs-now',stage===n));
    }
    function place(_,j,v) {
      if (j<0 || finished) return;
      if (squares[j]!==v || pos.b[j]) {
        const target=C.name(P.targets(pos,v)[0]);
        status.textContent=pos.b[j]?t.occupied:t.wrong.replace('{square}',target);
        board.set({marks:{bad:[j]}});
        return;
      }
      pos.b[j]=v;
      layout(j);
    }
    function draw(last) {
      const count=pos.b.filter(x=>x===-1).length;
      const capture=i<6, end=i>=10;
      finished=end || (capture?!count:!!last);
      const stranded=capture && count && pos.b.includes(1) && !P.hint(pos);
      const moves=finished || stranded?[]:special?P.solutions(i,pos):P.moves(pos);
      marks={last};
      if (!last && i===8) marks.last=pos.ep+16+128*(pos.ep-16);
      if (i>=9 && !last) {
        if (C.check(pos)) marks.check=pos.k;
        marks.danger=C.pseudo(pos).filter(m=>!moves.includes(m)).map(C.to);
      }
      if (capture && i===5 && C.check(pos)) marks.check=pos.w;
      board.set({position:pos,movable:moves,marks},{still:!last});
      const san=last?P.notation(history.at(-1),last,['',...t.letters]):'';
      const progress=capture?(3-count)+'/3':special?(example+1)+'/2':'';
      task=end?'':finished?t.done:capture?t.take:special?t.tasks[2*(i-6)+example]:t.words.black;
      if (stranded) task=t.missed;
      status.textContent=[progress,san,task].filter(Boolean).join(' · ');
      if (hint) hint.hidden=finished || stranded;
      if (undo) undo.disabled=!history.length;
      if (next) next.hidden=!finished;
      if (end) status.hidden=true;
    }
    function move(m) {
      history.push(pos);
      pos=i<6?P.step(pos,m):C.after(pos,m);
      draw(m);
    }
    function showHint() {
      if (finished) return;
      if (setup) {
        const j=P.targets(pos,held)[0];
        status.textContent=label(held)+' · '+C.name(j)+' · '+citeSetup;
        board.set({marks:{dots:[j],good:[j]}});
      } else {
        const m=i<6?P.hint(pos):special?P.solutions(i,pos)[0]:C.moves(pos)[0];
        if (!m) {status.textContent=t.missed; return;}
        const from=C.from(m),to=C.to(m);
        board.set({selected:from,marks:{...marks,arrows:[{from,to,kind:'hint'}]}});
        status.textContent=task+' '+C.name(from)+' → '+C.name(to);
      }
    }
    const citeSetup='FIDE 2.3';
    if (hint) hint.onclick=showHint;
    if (reset) reset.onclick=()=>{example=0;held=0;start();};
    if (undo) undo.onclick=()=>{pos=history.pop();draw();};
    if (next) next.onclick=()=>{
      if (special && !example) {example++;start();return;}
      jump('#'+lessons[i+1].id);
    };
    start();
  }
  function open(el) {
    const work=one(el,'.cs-work');
    if (!one(work,'.ch-board')) mount(work);
    if (el.id!=='setup') el.open=true;
    const target=el.id==='setup'?work:el;
    target.scrollIntoView({block:'start'});
    if (work.getBoundingClientRect().bottom>innerHeight) work.scrollIntoView({block:'end'});
  }
  function jump(hash) {
    const el=document.getElementById(hash.slice(1));
    if (el?.matches('.cs-lesson,#setup')) {
      if (location.hash!==hash) history.pushState(null,'',hash);
      open(el);
    }
  }
  mount(document.querySelector('#setup .cs-work'));
  for (const el of lessons) {
    el.ontoggle=()=>{
      if (el.open && location.hash!=='#'+el.id) jump('#'+el.id);
      if (!el.open && location.hash==='#'+el.id) history.replaceState(null,'',location.pathname+location.search);
    };
  }
  document.querySelector('.cs-page').addEventListener('click',e=>{
    const a=e.target.closest('a[href^="#"]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    jump(a.hash);
  });
  addEventListener('hashchange',()=>jump(location.hash));
  if (location.hash) document.fonts.ready.then(()=>jump(location.hash));
})(Chess,ChessBoard,ChessPractice,ChessArt);
