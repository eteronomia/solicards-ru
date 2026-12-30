 
const Congkak = (() => {
  const sides = [0,1];
  const home = p => 8*p+7;
  const open = (s,i) => i%8 !== 7 && 7-i%8 <= s.width[i>>3];
  const moves = (s,p) => {
    const pits = [];
    for (let i=home(p)-s.width[p]; i<home(p); i++) if (s.b[i]) pits.push(i);
    return pits;
  };
  const circuit = s => s.width[0]+s.width[1]+1;
  const choices = s => s.winner == null ? sides.filter(p=>s.live[p] && !s.hand[p]) : [];
  function start(long=false) {
    return {long, round:1, b:Array.from({length:16},(_,i)=>i%8===7?0:7), width:[7,7],
      live:[true,true], pos:[null,null], hand:[0,0], drops:[0,0], first:null, priority:0,
      opening:true, winner:null, ended:false};
  }
  function next(s,p) {
    let i = s.pos[p];
    do i=(i+1)%16; while (i!==home(p) && !open(s,i));
    return i;
  }
  function refill(s) {
    if (s.winner == null || s.ended) throw Error('Round cannot be refilled');
    const t = start(true);
    t.round=s.round+1;
    t.previous=[s.b[7],s.b[15]];
    t.width=s.width.map((n,p)=>Math.min(n,Math.floor(t.previous[p]/7)));
    t.b=t.b.map((_,i)=>open(t,i)?7:0);
    for (const p of sides) t.b[home(p)]=t.previous[p]-7*t.width[p];
    t.opening=false;
    t.live=sides.map(p=>p===Math.max(0,s.winner));
    return t;
  }
  function finish(s) {
    const diff=s.b[7]-s.b[15] || s.width[0]-s.width[1];
    s.winner=diff>0?0:diff<0?1:-1;
    s.ended=!s.long || Math.min(s.b[7],s.b[15])<7;
  }
   
  function after(state,picks,frames) {
    const need=choices(state);
    if (!need.length || !need.every(p=>moves(state,p).includes(picks[p]))) throw Error('Invalid kampung');
    const s={...state};
    for (const k of ['b','pos','hand','live','drops']) s[k]=state[k].slice();
    const frame=(kind,active,events=[])=>{
      if (frames) frames.push({kind,active,events,b:s.b.slice(),hand:s.hand.slice(),pos:s.pos.slice(),drops:s.drops.slice()});
    };
    const lift=(p,i)=>{
      s.pos[p]=i;
      s.hand[p]=s.b[i];
      s.b[i]=0;
    };
    for (const p of need) lift(p,picks[p]);
    frame('lift',need);
    s.last={takes:[0,0],extra:[],stopped:[],passed:null};
    while (s.live.some(Boolean)) {
      const active=sides.filter(p=>s.live[p]);
      for (const p of active) {
        const i=next(s,p);
        s.pos[p]=i;
        s.hand[p]--;
        s.b[i]++;
        s.drops[p]++;
      }
       
      const claims=[];
      const stop=new Set();
      for (const p of active) {
        if (s.hand[p]) continue;
        const i=s.pos[p];
        if (i===home(p)) continue;
        if (s.b[i]>1) claims.push({p,i,kind:'relay'});
        else {
          stop.add(p);
          if ((i>>3)===p && s.drops[p]>=circuit(s) && s.b[14-i])
            claims.push({p,i:14-i,kind:'capture',n:s.b[14-i]});
        }
      }
      const priority=s.priority;
      if (claims.length===2 && claims[0].i===claims[1].i) {
        stop.add(1-priority);
        claims.splice(1-priority,1);
        claims[0].clash=true;
        s.priority=1-priority;
      }
      frame('drop',active,claims);
      for (const a of claims) {
        if (a.kind==='relay') lift(a.p,a.i);
        else {
          s.last.takes[a.p]+=a.n;
          s.b[home(a.p)]+=a.n;
          s.b[a.i]=0;
        }
      }
      if (claims.length) frame(claims.some(a=>a.kind==='capture')?'capture':'relay',active,claims);
      for (const p of active) if (!s.hand[p] && !moves(s,p).length) stop.add(p);
      for (const p of [priority,1-priority]) if (stop.has(p)) {
        s.live[p]=false;
        s.last.stopped.push(p);
        if (s.first==null) s.first=p;
      }
      s.last.extra=choices(s);
      if (s.last.extra.length) return s;
    }
    let turn=s.opening?s.first:1-s.first;
    s.first=null;
    s.opening=false;
    if (!moves(s,turn).length) {
      s.last.passed=turn;
      turn=1-turn;
    }
    if (!moves(s,turn).length) finish(s);
    else s.live[turn]=true;
    s.drops=[0,0];
    return s;
  }

  const balance=(s,p)=>s.b[home(p)]-s.b[home(1-p)];
  function play(s,p,i,j) {
    return after(s,p?[j,i]:[i,j]);
  }
   
   
  function search(s,p,depth) {
    const need=choices(s);
    if (!need.length || !depth) return balance(s,p);
    if (need.length===2) return Math.max(...moves(s,p).map(i=>
      Math.min(...moves(s,1-p).map(j=>search(play(s,p,i,j),p,depth-1)))));
    const q=need[0];
    const scores=moves(s,q).map(i=>search(play(s,q,i),p,depth-1));
    return q===p?Math.max(...scores):Math.min(...scores);
  }
  function choose(s,p,level,random=Math.random) {
    const pits=moves(s,p);
    if (level===1) return pits[Math.floor(random()*pits.length)];
    const other=choices(s).length===2?moves(s,1-p):[null];
    let best=-Infinity, pick;
    for (const i of pits) {
      const scores=other.map(j=>{
        const t=play(s,p,i,j);
        if (level===2) return t.last.takes[p]*2 + (t.last.extra.includes(p)?3:0) + t.b[home(p)]-s.b[home(p)];
        return search(t,p,s.opening?1:2);
      });
      const average=scores.reduce((a,b)=>a+b)/scores.length;
      const score=level===3?Math.min(...scores)+average/1000:average;
      if (score>best) { best=score; pick=i; }
    }
    return pick;
  }
  return {start,moves,choices,open,circuit,after,choose,refill,balance};
})();
if (typeof module!=='undefined') module.exports=Congkak;
 
 
const Sowing = (() => {
  const shell='<path fill="#fbe8bc" stroke="#351c12" stroke-width="1.3" d="M-10 0Q-12-5-6-6C-1-8 9-7 10-1Q12 4 6 6C-1 8-11 6-10 0Z"/><path fill="#c39259" d="M-9 2Q1 8 9 1Q7 6 0 6T-9 2"/><path fill="none" stroke="#64371e" stroke-width="1.2" d="M-9 0Q-2-2 9 1M-5-2v3m3-4v4m3-4v4m3-3v4"/>';
  function pile(n,store,capacity=27) {
    let html='';
    if (!n) return html;
     
    const scale=Math.min(1.13,(store?49:42)/(10*Math.sqrt(n-1)+12));
    for (let k=0;k<n;k++) {
      const t=k*2.4, r=10*Math.sqrt(k)*scale;
      const x=Math.round(r*Math.cos(t)), y=Math.round(r*Math.sin(t)*(store?1.32:1));
      html+='<use href="#cowrie" transform="translate('+x+' '+y+') rotate('+(k*71+32)%180+') scale('+scale.toFixed(2)+')"/>';
    }
    return html;
  }
  function board(layout,counts) {
    const w=layout.width, h=336, x=w-128;
    const body=layout.body||'M128 4H'+x+'Q'+(w-4)+' 8 '+(w-4)+' 168T'+x+' 332H128Q4 328 4 168T128 4Z';
    let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'" aria-hidden="true"><defs><g id="cowrie">'+(layout.shell||shell)+'</g><clipPath id="rim"><path d="'+body+'"/></clipPath></defs>'+
      '<path stroke="#482619" stroke-width="7" fill="#c88346" d="'+body+'"/><g clip-path="url(#rim)" fill="none">';
    for (let j=0;j<52;j++) {
      const y=j*6.6, v=Math.round(9*Math.sin(2*j));
      svg+='<path stroke="'+(j%3?'#7b371b':'#f9cd87')+'" opacity=".32" stroke-width="'+(1+j%2)+'" d="M0 '+y.toFixed(1)+'q115 '+v+' 230 0t230 0 230 0 230 0 230 0"/>';
    }
    svg+='</g><path fill="none" stroke="#f8c677" stroke-width="3" transform="translate(9 5) scale('+(1-18/w)+' .97)" d="'+body+'"/>';
    svg+=layout.trim||'';
    layout.slots.forEach(([col,row],i)=>{
      const store=row===.5, rx=store?51:44, ry=store?71:44;
      const ellipse=(adjust,fill,dy=0)=>'<ellipse rx="'+(rx+adjust)+'" ry="'+(ry+adjust)+'" cy="'+dy+'" fill="'+fill+'"/>';
      svg+='<g data-hole="'+i+'" transform="translate('+col+' '+(row===0?104:store?168:232)+')">'+
        ellipse(4,'#edb974',2)+ellipse(3,'#6a3017')+ellipse(0,'#391e15')+ellipse(-4,'#63331f',4)+ellipse(-9,'#804529',8)+
        '<ellipse class="edge" rx="'+(rx+2)+'" ry="'+(ry+2)+'" fill="none"/><g>'+pile(counts[i],store,layout.storeCapacity)+'</g></g>';
    });
    return svg+'</svg>';
  }
  function mount(el,layout,counts) {
    el.innerHTML=board(layout,counts);
    const holes=[...el.querySelectorAll('[data-hole]')], previous=counts.slice();
    const keys=layout.slots.map(([col,row],i)=>{
      const button=document.createElement(row===.5?'span':'button');
      button.dataset.i=i;
      button.style.left=100*col/layout.width+'%';
      button.className=row===.5?'bowl':row?'near':'far';
      button.append(document.createElement('b'));
      el.append(button);
      return button;
    });
    function paint(b,active,marked,enabled,label) {
      keys.forEach((key,i)=>{
        const store=layout.slots[i][1]===.5, n=b[i];
        if (previous[i]!==n) holes[i].lastChild.innerHTML=pile(n,store,layout.storeCapacity);
        previous[i]=n;
        key.firstChild.textContent=n;
        key.setAttribute('aria-label',label(i,n,store));
        if (!store) key.disabled=!enabled.includes(i);
        holes[i].classList.toggle('selected',i===active);
        holes[i].classList.toggle('marked',marked.includes(i));
        holes[i].classList.toggle('playable',enabled.includes(i));
      });
    }
    return {paint,keys};
  }
   
   
  function animate(frames,index,paint,done,pace=ms=>ms) {
    let timer;
    function step() {
      if (index===frames.length) return done();
      const f=frames[index];
      paint(f,index++);
      const ms=f.kind==='capture'?1000:f.kind!=='drop'?480:f.hand?175:420;
      timer=setTimeout(step,pace(ms));
    }
    step();
    return {stop:()=>clearTimeout(timer),skip:()=>{ clearTimeout(timer); done(); }};
  }
  function counter(el,size,lap,ready) {
    el.innerHTML='<span></span><i aria-hidden="true">'+'<i></i>'.repeat(size)+'</i><span></span>';
    return count=>{
      el.firstChild.textContent=count>=size?ready:lap;
      el.lastChild.textContent=count>=size?count+' ✓':count+' / '+size;
      for (const [i,dot] of [...el.children[1].children].entries()) dot.classList.toggle('filled',count>i);
    };
  }
  function clockwise(size) {
    const width=240+size*100, slots=[];
    for (let p=0;p<2;p++) {
      for (let j=0;j<size;j++) slots.push([p?170+100*j:width-170-100*j,1-p]);
      slots.push([p?width-66:66,.5]);
    }
    return {width,slots};
  }
  return {board,mount,animate,counter,clockwise};
})();
if (typeof module!=='undefined') module.exports=Sowing;
(() => {
  const $=id=>document.getElementById(id);
  const cfg=JSON.parse($('cfg').textContent), T=cfg.t, C=Congkak;
  const key='solicards-congkak-'+Soli.edition;
  function read(k,d) { try { return JSON.parse(Soli.store.getItem(k))??d; } catch { return d; } }
  function write(k,v) { try { Soli.store.setItem(k,JSON.stringify(v)); } catch {} }
  const board=$('board'), level=$('opt'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
  board.innerHTML='<div class="cg-round"></div><div class="cg-seat"></div><div class="cg-tray"></div>'+
    '<div class="cg-seat"></div><div class="cg-note" role="status"></div><div class="cg-actions">'+
    '<button hidden></button><button hidden></button><button hidden></button></div>';
  const [round,far,tray,near,note,actions]=board.children;
  const [pause,skip,advance]=actions.children;
  const surface=Sowing.mount(tray,Sowing.clockwise(7),C.start().b);
  const holes=[...tray.querySelectorAll('[data-hole]')];
  for (const hole of holes) {
    const cross=document.createElementNS('http://www.w3.org/2000/svg','path');
    cross.setAttribute('d','M-20 -20L20 20M-20 20L20 -20');
    hole.insertBefore(cross,hole.lastChild);
  }
  let s,record,motion,timer,hint,secret=null;
  level.value=read(key+'-level',2);
  const shared=()=>level.value==='0';
  const name=p=>shared()?(p?T.upper:T.bottom):p?T.cpu:T.you;
  const need=()=>C.choices(s);
  const seat=()=>secret==null?need()[0]:1;
  const human=()=>!motion && seat()!=null && (!seat() || shared());
  const home=p=>8*p+7;
  const result=()=>s.winner<0?T.draw:shared()?name(s.winner)+' '+T.victor:s.winner?T.lost:T.won;
  function status(f,cap) {
    if (f) {
      if (cap) return T.take+' · '+(f.kind==='capture'?cap.n+' '+T.toStore:name(cap.p)+' · '+cap.n+' '+T.seeds);
      const clash=f.events.find(a=>a.clash);
      if (clash) return T.priority+' · '+name(clash.p);
      return (f.kind==='drop'?T.sow:f.kind==='relay'?T.relay:T.lift)+' · '+T.lap+' '+
        f.active.map(p=>Math.min(f.drops[p],C.circuit(s))+'/'+C.circuit(s)).join(' · ');
    }
    if (s.winner!=null) {
      return result()+(s.long && s.ended?' · '+T.short:'');
    }
    const p=seat(), last=s.last;
    const prompt=human()?(p?T.tapFar:T.tapNear):T.thinking;
    if (secret!=null) return prompt;
    if (!last) return s.opening?T.together+' · '+prompt:prompt;
    if (last.extra.includes(p)) return (last.extra.length===2?T.together:name(p))+' · '+T.chooseAgain;
    if (last.passed!=null && !last.takes.some(Boolean)) return T.skipRow+' · '+prompt;
    const taker=last.takes.findIndex(Boolean);
    return (taker>=0?T.take+' '+last.takes[taker]+' · ':T.dead+' · ')+prompt;
  }
  function paint() {
    const f=motion?.frames[motion.index], b=f?.b||s.b;
    const done=!f && s.winner!=null, enabled=human()?C.moves(s,seat()):[];
    const cap=f?.events.find(a=>a.kind==='capture');
    const active=f?f.active:done?[s.winner]:secret==null && s.opening?need():[seat()];
    const marked=cap?[cap.i,home(cap.p)]:[];
    const selected=f?f.active.map(p=>f.pos[p]):hint==null?[]:[hint];
    board.dataset.turn=f?'sow':done?'end':human()?'me':'other';
    board.dataset.phase=f?.kind||'rest';
    board.dataset.round=s.round;
    board.dataset.paused=!!motion?.paused;
    board.dataset.hands=(f?.hand||s.hand).join(',');
    board.dataset.capture=cap?.i??'';
    $('hint').disabled=!human() || secret!=null;
    level.disabled=!!motion || secret!=null;
    Computer.free(!motion && secret==null && (human() || done),human() && secret==null);
    const refilled=s.previous && !s.last;
    const closed=s.width.some(n=>n<7)?'× '+T.burnt:'';
    round.textContent=[s.long?T.roundName+' '+s.round:'',closed].filter(Boolean).join(' · ');
    surface.paint(b,selected[0],marked,enabled,(i,n,store)=>name(i>>3)+', '+
      (store?T.store:T.pit+' '+(7-i%8))+', '+(store||C.open(s,i)?n+' '+T.seeds:T.burnt));
    holes.forEach((hole,i)=>{
      const burnt=i%8!==7 && !C.open(s,i);
      hole.classList.toggle('burnt',burnt);
      hole.classList.toggle('selected',selected.includes(i));
      hole.classList.toggle('received',f?.kind==='capture' && i===home(cap.p));
      if (burnt) surface.keys[i].firstChild.textContent='×';
    });
    for (const [el,p] of [[far,1],[near,0]]) {
      const hand=(f?.hand||s.hand)[p];
      const middle=hand?T.inHand+' '+hand:refilled?T.previous+' '+s.previous[p]:
        done && !s.ended?Math.min(s.width[p],Math.floor(b[home(p)]/7))+' '+T.refillCount:'';
      el.innerHTML='<strong>'+name(p)+'</strong><span>'+middle+'</span>'+
        '<span>'+T.store+' <b>'+b[home(p)]+'</b></span>';
      el.classList.toggle('current',active.includes(p));
    }
    note.textContent=status(f,cap);
    pause.hidden=!f && (!record || secret!=null);
    pause.textContent=f?motion.paused?T.resumeMove:T.pauseMove:T.watch;
    skip.hidden=!f;
    skip.textContent=T.skipMove;
    advance.hidden=!done;
    advance.textContent=s.ended?T.again:T.nextRound;
  }
  function save() {
    write(key,{s,record,secret,index:motion?.index,paused:motion?.paused,replay:motion?.replay});
  }
  function settle() {
    clearTimeout(timer);
    motion=null;
    paint();
    save();
    if (!shared() && seat()===1) timer=setTimeout(()=>commit(C.choose(s,1,+level.value)),Computer.delay(1000));
  }
  function show() {
    const f=motion.frames[motion.index];
    const take=f.events.some(a=>a.kind==='capture');
    if (motion.replay && take) motion.paused=true;
    paint();
    save();
    if (motion.paused) return;
    const delay=take?1350:f.kind==='drop'?145:390;
    timer=setTimeout(step,Computer.delay(delay));
  }
  function step() {
    if (++motion.index===motion.frames.length) settle();
    else show();
  }
  function run(replay=false,index=0,paused=false) {
    clearTimeout(timer);
    const frames=[];
    s=C.after(record.before,record.picks,frames);
    if (!replay && reduced.matches && !paused) return settle();
    motion={frames,index,paused,replay};
    show();
  }
  function commit(i) {
    const picks=[null,null];
    if (need().length===2) {
      if (shared() && secret==null) {
        secret=i;
        document.activeElement?.blur();
        return settle();
      }
      picks[0]=secret??i;
      picks[1]=shared()?i:C.choose(s,1,+level.value);
    } else picks[seat()]=i;
    if (secret!=null) {
       
      secret=null;
      Computer.free(false,true);
    }
    record={before:s,picks};
    run();
  }
  tray.onclick=e=>{
    const button=e.target.closest('button');
    if (!button || button.disabled || !human()) return;
    hint=null;
    Soli.played();
    commit(+button.dataset.i);
  };
  pause.onclick=()=>{
    clearTimeout(timer);
    hint=null;
    if (!motion) return run(true);
    if (motion.paused) { motion.paused=false; step(); }
    else { motion.paused=true; paint(); save(); }
  };
  skip.onclick=settle;
  function fresh() {
    Computer.reset();
    Computer.forget();
    motion=hint=record=secret=null;
    s=C.start(!!read(key+'-long',0));
    settle();
  }
  advance.onclick=()=>{
    if (s.ended) return fresh();
    s=C.refill(s);
    record=null;
    settle();
  };
  $('new').onclick=()=>!s.ended && (record || secret!=null || s.round>1)?Soli.confirmNew(T,fresh):fresh();
  $('hint').onclick=()=>{
    hint=C.choose(s,seat(),3);
    paint();
    surface.keys[hint].focus({preventScroll:true});
  };
  level.onchange=()=>{
    write(key+'-level',+level.value);
    hint=null;
    settle();
  };
  const panel=$('rulesBox'), option=cfg.options[0];
  $('rules').onclick=()=>{
    panel.innerHTML='<h2>'+T.rules+'</h2><label class="opt"><span>'+option.label+'<small>'+
      option.note+'</small></span><select>'+option.values.map((v,i)=>'<option value="'+v+'">'+option.names[i]+'</option>').join('')+
      '</select></label><button class="done">'+T.done+'</button>';
    const list=panel.querySelector('select');
    list.value=read(key+'-long',0);
    list.onchange=()=>{
      write(key+'-long',+list.value);
      if (!record && s.round===1 && secret==null) fresh();
    };
    panel.showModal();
  };
  panel.onclick=e=>{ if (e.target===panel || e.target.closest('.done')) panel.close(); };
  const sty=$('sty'), look=read('solicards-look',{table:'green'});
  document.documentElement.dataset.table=look.table;
  sty.innerHTML='<div data-row="table">'+['green','blue','wine','night'].map(v=>
    '<button class="sw sw-table" data-k="table" data-v="'+v+'" aria-label="'+T.styles.table+' '+T.styles[v]+'"></button>').join('')+'</div>';
  sty.onclick=e=>{
    if (e.target===sty) sty.close();
    if (!e.target.dataset.v) return;
    document.documentElement.dataset.table=look.table=e.target.dataset.v;
    write('solicards-look',look);
  };
  $('style').onclick=()=>sty.showModal();
  const saved=read(key,null);
  Computer.undo(()=>({s,record,secret}),was=>{
    motion=hint=null;
    ({s,record,secret}=was);
    settle();
  });
  if (!saved) fresh();
  else {
    ({s,record,secret}=saved);
    if (saved.index!=null) run(saved.replay,saved.index,saved.paused);
    else settle();
  }
})();
