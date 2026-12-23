 
 
const Cube = (() => {
  const faces = 'RLUDFB', cache = {};
  const axis = c => faces.indexOf(c.toUpperCase()) >> 1;
  const sign = c => faces.indexOf(c.toUpperCase()) % 2 ? -1 : 1;
  const inverse = m => m.length === 1 ? m+"'" : m[0];
  const reverse = seq => seq.slice().reverse().map(inverse);
  function rotate(v,a,d) {
    const b=(a+1)%3, c=(a+2)%3, w=v.slice();
    w[b]=-d*v[c]; w[c]=d*v[b];
    return w;
  }
  function model(n) {
    if (cache[n]) return cache[n];
    const r=n-1, spots=[], ids=new Map(), turns={}, groups=new Map();
    for (const f of faces) {
      const a=axis(f), s=sign(f);
      for (let i=-r;i<=r;i+=2) for (let j=-r;j<=r;j+=2) {
        const p=[0,0,0], v=p.slice();
        p[a]=s*r; p[(a+1)%3]=i; p[(a+2)%3]=j; v[a]=s;
        const id=spots.length, key=p.join();
        if (!groups.has(key)) groups.set(key,[]);
        const piece=groups.get(key);
        piece.push(id);
        spots.push({id,p,v,f,piece});
        ids.set([p,v].join(),id);
      }
    }
    const home=spots.map(s=>s.id);
     
    const apply=(state,map)=>state.map(i=>map[i]);
    const play=(state,seq)=>seq.reduce((s,m)=>apply(s,turns[m].map),state);
    for (const f of faces+(n>2?faces.toLowerCase():'')) for (const suffix of ['',"'"]) {
      const a=axis(f), d=sign(f)*(suffix?1:-1), k=sign(f)*(r-(faces.includes(f)?0:2));
      const map=spots.map(({id,p,v})=>p[a]!==k?id:ids.get([rotate(p,a,d),rotate(v,a,d)].join()));
      turns[f+suffix]={a,k,d,map};
    }
    const colors=state=>{
      const c=[];
      state.forEach((at,i)=>c[at]=spots[i].f);
      return c;
    };
    function solved(state) {
      const c=colors(state);
      return c.every((f,i)=>i%(n*n)===0 || f===c[i-1]);
    }
    return cache[n]={n,home,spots,turns,apply,play,colors,solved,pieces:[...groups.values()]};
  }
  function scramble(n,day) {
    let seed=1;
    if (day) for (const c of day) seed=(Math.imul(seed,31)+c.charCodeAt(0))>>>0;
    const random=day?()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296 : Math.random;
    const options=Object.keys(model(n).turns).filter(m=>n===4 || faces.includes(m[0]));
    let moves=[], last=-1;
    while (moves.length < [0,0,14,25,42][n]) {
      const m=options[Math.floor(random()*options.length)];
      if (axis(m[0])===last) continue;
      moves.push(m);
      last=axis(m[0]);
    }
    const g=model(n);
    if (g.solved(g.play(g.home,moves))) moves.push('F');
    return moves;
  }
  const palette={U:'#ffda18',D:'#fffefa',F:'#13c585',B:'#2784ff',R:'#ff4346',L:'#ff8622'};
  return {palette,faces,model,scramble,inverse,reverse,axis,sign};
})();
if (typeof module!=='undefined') module.exports=Cube;
 
 
const CubeSolver = (C => {
  const {reverse,faces,model}=C;
  const parse=s=>s.split(' ');
  const tables=new Map();
  function variants(sequence) {
    const sides='FRBL', out=[];
    for (let i=0;i<4;i++) {
      const seq=parse(sequence.replace(/[FRBL]/g,c=>sides[(sides.indexOf(c)+i)%4]));
      out.push(seq,reverse(seq));
    }
    return out;
  }

   
   
  function cycles(g,kind) {
    if (tables.has(kind)) return tables.get(kind);
    const base=parse(kind===1?"r U l' U' r' U l U'":"r U R' U' r' U R U'");
    const effect=g.play(g.home,base), a=effect.findIndex((v,i)=>v!==i);
    const index=g.spots.map(s=>s.piece[0]);
    const key=([x,y,z])=>(index[x]*100+index[y])*100+index[z];
    const start=[a,effect[a],effect[effect[a]]], paths=new Map([[key(start),[]]]);
    const queue=[start], turns=Object.entries(g.turns);
    for (const triple of queue) {
      const path=paths.get(key(triple));
      for (const [m,t] of turns) {
        const next=g.apply(triple,t.map), k=key(next);
        if (!paths.has(k)) { paths.set(k,[...path,m]); queue.push(next); }
      }
    }
    const cycle=(x,y,z)=>{
      const setup=paths.get(key([x,y,z]));
      return [...reverse(setup),...base,...setup];
    };
    tables.set(kind,cycle);
    return cycle;
  }
  function odd(p) {
    let parity=0;
    for (let i=0;i<p.length;i++) for (let j=i+1;j<p.length;j++) if (p[i]>p[j]) parity^=1;
    return parity;
  }
  function solve(n,state) {
    const g=model(n), {home,spots,play,apply}=g;
    const plan=[];
    let stage=0;
    function doMoves(seq) {
      state=play(state,seq);
      for (const move of seq) {
        const last=plan.at(-1);
        if (last?.stage===stage && last.move===C.inverse(move)) plan.pop();
        else plan.push({move,stage});
      }
    }
    if (g.solved(state)) return plan;
    const pieces=k=>g.pieces.filter(ids=>ids.length===k).map(ids=>ids[0]);
    const centers=pieces(1), edges=pieces(2), corners=pieces(3);
    const position=i=>spots[state[i]].piece[0];
    const side=(i,y)=>spots[i].p[1]===y;
    const up=i=>spots[i].piece.find(j=>spots[j].f==='U');
    const top=ids=>ids.filter(i=>side(i,n-1)).map(up);
    const bottom=ids=>ids.filter(i=>side(i,1-n));
    const u=[['U'],["U'"]];
    function find(ids,seqs,done,locked=[]) {
      const start=ids.map(i=>state[i]);
      if (done(start)) return;
      const moves=seqs.map(seq=>[seq,play(home,seq)]).filter(([,p])=>locked.every(i=>p[i]===i));
      const queue=[[start,[]]], seen=new Set([start.join()]);
      for (const [at,path] of queue) for (const [seq,map] of moves) {
        const next=apply(at,map), key=next.join();
        if (seen.has(key)) continue;
        if (done(next)) return doMoves([...path,...seq]);
        queue.push([next,[...path,...seq]]);
        seen.add(key);
      }
      throw Error('Cube step '+stage);
    }
    const exact=ids=>at=>ids.every((id,i)=>at[i]===id);
    function insert(ids,seqs) {
      const locked=[];
      for (const id of ids) {
        find([id],seqs,exact([id]),locked);
        locked.push(id);
      }
    }
    if (n===3) find(centers,['r',"r'",'u',"u'",'f',"f'"].map(m=>[m]),exact(centers));
    if (n===4) {
      if (odd(edges.map(position))) doMoves(['r']);
       
       
      const target=home.slice(), available=new Set(centers);
      for (const i of centers) if (spots[i].f===spots[state[i]].f) {
        target[i]=state[i]; available.delete(state[i]);
      }
      for (const i of centers) if (spots[i].f!==spots[state[i]].f) {
        target[i]=[...available].find(j=>spots[j].f===spots[i].f);
        available.delete(target[i]);
      }
      if (odd(centers.map(position))!==odd(centers.map(i=>target[i]))) {
        const [a,b]=centers;
        [target[a],target[b]]=[target[b],target[a]];
      }
      function group(ids,kind) {
        const cycle=cycles(g,kind);
        for (;;) {
          const left=ids.filter(i=>position(i)!==spots[target[i]].piece[0]);
          if (!left.length) break;
          const i=left[0], j=left.find(j=>position(j)===spots[target[i]].piece[0]);
          const k=left.find(k=>k!==i && position(k)===spots[target[j]].piece[0]) ?? left.find(k=>k!==i && k!==j);
          doMoves(cycle(position(i),position(j),position(k)));
        }
      }
      group(centers,1);
      stage=1;
       
       
      if (odd(corners.map(position))) for (const i of edges) target[i]=g.turns.U.map[i];
      group(edges,2);
    }
    stage=2;
    const cross=[...u,...variants('F'),...variants("F U F'"),...variants("F' U F")];
    insert(bottom(edges),cross);
    stage=3;
    insert(bottom(corners),[...u,...variants("R U R' U'")]);
    stage=4;
    insert(edges.filter(i=>Math.abs(spots[i].p[1])<n-1),
      [...u,...variants("U R U' R' U' F' U F"),...variants("U' L' U L U F U' F'")]);
    stage=5;
    const ring=top(edges), tips=top(corners);
    find(ring,[...u,...variants("F R U R' U' F'")],at=>at.every(i=>spots[i].f==='U'));
    stage=6;
    find(ring,[...u,...variants("R U R' U R U U R'")],exact(ring));
    stage=7;
    find(tips,[...(n===2?u:[]),...variants("U R U' L' U R' U' L")],
      at=>at.every((i,k)=>spots[i].piece===spots[tips[k]].piece));
    stage=8;
    const twist=parse("R' D' R D R' D' R D");
    const corner=tips.find(i=>spots[i].p[0]>0 && spots[i].p[2]>0);
    if (!g.solved(state)) for (let i=0;i<4;i++) {
      for (let t=0;t<2 && g.colors(state)[corner]!=='U';t++) doMoves(twist);
      doMoves(['U']);
    }
    if (!g.solved(state)) throw Error('Unfinished cube');
    return plan;
  }
  return solve;
})(typeof module!=='undefined'?require('./cube-rules.js'):Cube);
if (typeof module!=='undefined') module.exports=CubeSolver;
const cubeViewURL="/cube-view.70f0eca9.js";
(async () => {
   
  await new Promise(resolve=>requestAnimationFrame(resolve));
  const {default:cubeView}=await import(cubeViewURL);
  const $=id=>document.getElementById(id);
  const t=JSON.parse($('cfg').textContent), board=$('magic'), view=cubeView(board);
  const result=$('cube-result'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const key='solicards-cube';
   
  Soli.store.register(key,b=>{
    if (![2,3,4].includes(b?.size)) return false;
    return ['daily','board2','board3','board4'].every(k=>{
      const g=b[k], valid=k==='board2'?/^[RLUDFB]'?$/:/^[RLUDFBrludfb]'?$/;
      const moves=a=>Array.isArray(a) && a.length<=50000 && a.every(m=>typeof m==='string' && valid.test(m));
      return g===undefined || moves(g?.seq) && g.seq.length>0 && moves(g.moves) && Number.isFinite(g.ms) && g.ms>=0 &&
        typeof g.started==='boolean' && (k==='daily'?/^\d{4}-\d{2}-\d{2}$/.test(g.date):g.date==='');
    });
  });
  const book=JSON.parse(Soli.store.getItem(key)) || {};
  let game,g,state,day,won,slot,drag,frame,last,opened,plan=[],guiding=false;
  const queued=[];
  let seen=false;  
  const challenge=Soli.challenge(t,'cube',()=>({
    started:game.moves.length,
    resume:book['board'+book.size]?.moves.length?()=>open(book.size):null
  }));
  function tick() {
    const now=performance.now();
    if (last!=null) game.ms+=now-last;
    last=game.started && !won && !document.hidden?now:null;
    const sec=Math.floor(game.ms/1000);
    Soli.write($('cube-time'),Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0'));
  }
  function save() { Soli.store.setItem(key,JSON.stringify(book)); }
  function stats() {
    tick();
    Soli.write($('cube-count'),String(game.moves.length));
    $('cube-clock').checked=!book.hide;
    $('cube-time').hidden=book.hide && !won;
    $('undo').disabled=won || !game.moves.length;
    $('hint').disabled=won;
    $('hint').setAttribute('aria-pressed',guiding);
    $('cube-see').hidden=!won;
    $('cube-help').hidden=won || guiding;
    $('cube-turn').hidden=!guiding;
    view.show(state,guiding?plan[0].move:null);
    describe();
  }
  function describe() {
    if (guiding) {
      const {stage,move}=plan[0];
      $('cube-step').textContent=t.steps[stage];
      const shown=view.letter(move);
      $('cube-face').textContent=t.faces[Cube.faces.indexOf(shown[0].toUpperCase())];
      $('cube-letter').textContent=shown;
    }
  }
  function report() {
    challenge(day,won?Math.max(1,Math.floor(game.ms/1000)):undefined,game.moves.length);
  }
  function open(n,date='',fresh=false) {
    cancelAnimationFrame(frame);
    queued.length=0;
    seen=false;
    frame=last=drag=null; plan=[]; guiding=false;
    day=date;
    book.size??=3;
    if (!day) book.size=n;
    book.active=slot=day?'daily':'board'+n;
    if (fresh || !book[slot] || book[slot].date!==date) {
      book[slot]={date,seq:Cube.scramble(n,date),moves:[],ms:0,started:false};
    }
    game=book[slot]; g=Cube.model(n);
    state=g.play(g.play(g.home,game.seq),game.moves);
    won=g.solved(state);
    $('shape').value=n;
    $('shape').disabled=!!day;
    $('day').setAttribute('aria-pressed',!!day);
    view.open(g,state);
    stats(); report(); save();
  }
  function restart() { open(g.n,day?Soli.dealDate():'',true); }
  function animate(ms,draw,end) {
    const start=performance.now();
    function step(now) {
      const t=reduced.matches?1:Math.max(0,Math.min(1,(now-start)/ms));
      draw(t*t*(3-2*t));
      if (t<1) frame=requestAnimationFrame(step);
      else { frame=null; end(); }
    }
    frame=requestAnimationFrame(step);
  }
  function finish() {
    report();
    view.home(); view.show(state);
    let previous=0;
     
    animate(3400,t=>{
      view.orbit((t-previous)*Math.PI*2,0);
      previous=t;
    },()=>{ view.show(state); if (!reduced.matches && !result.open) setTimeout(()=>{ if (won && !seen) showResult(); },500); });
  }
  function turn(move,from=0,undo=false) {
    if (frame || won || !move) return;
    if (undo) game.moves.pop(); else game.moves.push(move);
    const expected=g.turns[plan[0]?.move], actual=g.turns[move];
    if (expected && expected.a===actual.a && expected.k===actual.k && expected.d===actual.d) plan.shift();
    else { plan=[]; guiding=false; }
    game.started=true;
    tick();
    const {map,d}=g.turns[move];
    state=g.apply(state,map);
    won=g.solved(state);
    if (won) { tick(); guiding=false; }
    save();
    const to=d*Math.PI/2;
    animate(Math.max(85,185*Math.abs(to-from)/1.57),t=>view.paint(move,from+(to-from)*t),()=>{
      stats();
      if (won) finish();
      else if (queued.length) turn(queued.shift());
    });
  }
  function showResult() {
    if (!won || !$('hint').disabled || result.open) return;
    cancelAnimationFrame(frame); frame=null;
    view.home(); view.show(state);
    Soli.write($('cube-score'),t.time+' '+$('cube-time').textContent+' · '+t.moves+' '+game.moves.length);
    opened=performance.now();
    seen=true;
    result.showModal();
  }
  result.addEventListener('click',e=>{
    if (performance.now()-opened<350) { e.preventDefault(); e.stopImmediatePropagation(); }
  },true);
  $('again').onclick=()=>{ result.close(); restart(); };
  $('cube-back').onclick=()=>result.close();
  $('cube-see').onclick=showResult;
  board.onclick=showResult;
  $('cube-clock').onchange=e=>{ book.hide=!e.target.checked; $('cube-time').hidden=book.hide && !won; save(); };
  $('day').onclick=()=>open(day?book.size||3:3,day?'':Soli.dealDate());
  $('shape').onchange=e=>open(+e.target.value);
  $('new').onclick=()=>{
    if (won || !game.moves.length) restart();
    else Soli.confirmNew(t,restart);
  };
  $('undo').onclick=()=>{ if (!drag && game.moves.length) turn(Cube.inverse(game.moves.at(-1)),0,true); };
  $('hint').onclick=()=>{
    if (frame || drag || won) return;
    if (plan.length) { guiding=!guiding; stats(); return; }
     
    $('hint').setAttribute('aria-pressed',true);
    requestAnimationFrame(()=>setTimeout(()=>{
      if (!plan.length && !frame && !drag && !won) { plan=CubeSolver(g.n,state); guiding=true; }
      stats();
    }));
  };
  $('cube-turn').onclick=()=>{ if (guiding && !drag) turn(plan[0].move); };
  board.onpointerdown=e=>{
    if (won || drag || frame || e.button!==0) return;
    board.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,tile:view.pick(e)};
  };
  board.onpointermove=e=>{
    if (drag?.id!==e.pointerId) return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if (!drag.tile) {
      view.orbit(dx*.009,-dy*.009);
      describe();
      drag.x=e.clientX; drag.y=e.clientY;
    } else if (drag.turn || Math.hypot(dx,dy)>6) {
      drag.turn=view.drag(drag.tile,dx,dy,drag.turn?.a);
    }
  };
  board.onlostpointercapture=board.onpointercancel=board.onpointerup=e=>{
    if (drag?.id!==e.pointerId) return;
    const twist=drag.turn;
    drag=null;
    if (e.type==='pointerup' && twist && Math.abs(twist.distance)>16) turn(twist.move,twist.angle);
    else if (twist) animate(130,t=>view.paint(twist.move,(1-t)*twist.angle),stats);
  };
  document.addEventListener('keydown',e=>{
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || drag ||
        e.target.matches('select,input,textarea') || document.querySelector('dialog[open]')) return;
    if (won) {
      if (e.key==='Enter' && e.target===board) showResult();
      return;
    }
    if (/^[rludfb]$/i.test(e.key)) {
      const face=[...Cube.faces].find(f=>view.letter(f)===e.key.toUpperCase());
      const move=face+(e.shiftKey?"'":'');
      if (!frame) turn(move);
      else if (!e.repeat && queued.length<20) queued.push(move);
    } else if (!frame && e.target===board && e.key.startsWith('Arrow')) {
      e.preventDefault();
      view.orbit(({ArrowLeft:-1,ArrowRight:1}[e.key]||0)*.25,({ArrowUp:1,ArrowDown:-1}[e.key]||0)*.25);
      describe();
    }
  });
  const today=Soli.dealDate();
  if (new URLSearchParams(location.search).has('daily') || book.active==='daily' && book.daily?.date===today) open(3,today);
  else open(book.size||3);
  setInterval(tick,500);
  document.addEventListener('visibilitychange',()=>{ tick(); save(); });
  addEventListener('pagehide',()=>{ tick(); save(); });
  new ResizeObserver(view.resize).observe(board);
  $('cube-still').hidden=true;
})();
