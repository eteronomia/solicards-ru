 
const NineHouses = (() => {
  const seat = i => +(i >= 9);
  const number = i => i % 9 + 1;
  function start(turn = 0) {
    return {b:Array(18).fill(9), stores:[0,0], marks:[-1,-1], turn, winner:null};
  }
  function moves(s) {
    const list=[];
    if (s.winner == null) for (let i=9*s.turn; i<9*s.turn+9; i++) if (s.b[i]) list.push(i);
    return list;
  }
   
  function after(s,from,frames) {
    const p=s.turn, q=1-p;
    if (s.winner!=null || !Number.isInteger(from) || seat(from)!==p || !s.b[from]) return;
    const b=s.b.slice(), stores=s.stores.slice(), marks=s.marks.slice();
    const next={b,stores,marks,turn:q,winner:null};
    let hand=b[from], i=from, claim=-1, take=0, sweep=0;
    function frame(kind,owner=-1,count=0) {
      if (frames) frames.push({b:b.slice(),stores:stores.slice(),marks:marks.slice(),turn:p,hand,i,kind,owner,count});
    }
    b[i]=0;
    frame('lift');
    if (hand>1) { b[i]++; hand--; frame('drop'); }
    while (hand) {
      i=(i+1)%18;
      hand--;
      const owner=marks.indexOf(i);
      if (owner<0) { b[i]++; frame('drop'); }
      else { stores[owner]++; frame('route',owner,1); }
    }
    if (seat(i)===q && b[i]) {
      if (b[i]===3 && number(i)!==9 && marks[p]<0 && number(marks[q])!==number(i)) {
        marks[p]=claim=i;
      }
      if (claim>=0 || b[i]%2===0) {
        take=b[i]; b[i]=0; stores[p]+=take;
        frame(claim>=0?'claim':'capture',p,take);
      }
    }
    if (!moves(next).length) {
      for (let j=p*9;j<p*9+9;j++) { sweep+=b[j]; b[j]=0; }
      stores[p]+=sweep;
      frame('sweep',p,sweep);
    }
    if (Math.max(...stores)>=82 || stores[0]+stores[1]===162)
      next.winner=stores[0]===stores[1]?-1:+(stores[1]>stores[0]);
    next.last={p,from,i,take,claim,sweep,gains:stores.map((n,k)=>n-s.stores[k])};
    return next;
  }

  const margin=(s,p)=>s.stores[p]-s.stores[1-p];
  function value(s,p) {
    const diff=margin(s,p);
    if (s.winner!=null) return Math.sign(diff)*1000+diff;
    let score=diff;
    for (const k of [0,1]) {
      const row=s.b.slice(k*9,k*9+9);
      const mobility=row.filter(Boolean).length;
      score+=(k===p?1:-1)*((s.marks[k]>=0?10:0)+mobility*.32+row.reduce((a,b)=>a+b)*.1);
    }
    return score;
  }
   
  function choose(s,level) {
    let budget=18000;
    function search(node,depth,alpha,beta) {
      if (--budget<0 || !depth || node.winner!=null) return value(node,node.turn);
      let best=-Infinity;
      for (const i of moves(node)) {
        const child=after(node,i);
        best=Math.max(best,-search(child,depth-1,-beta,-alpha));
        alpha=Math.max(alpha,best);
        if (alpha>=beta || budget<0) break;
      }
      return best;
    }
    const p=s.turn, choices=moves(s).map(i=>after(s,i));
    const remaining=162-s.stores[0]-s.stores[1];
    let best;
    const limit=level<3?1:remaining<=12?30:remaining<=30?6:4;
    for (let d=1;d<=limit;d++) {
      let high=-Infinity, pick;
      for (const child of choices) {
        let score;
        if (level===1) score=child.last.take+child.last.sweep;
        else if (level===2) {
          score=value(child,p);
          if (child.marks[p]<0 && child.winner==null) {
            const future={...child,turn:p};
            if (moves(future).some(i=>after(future,i).last.claim>=0)) score+=4;
          }
        } else score=-search(child,d-1,-Infinity,-high);
        if (score>high) { high=score; pick=child.last.from; }
      }
      if (budget<0) break;
      best=pick;
      if (high>=1000) break;
    }
    return best;
  }
  return {start,moves,after,choose,seat,number};
})();
if (typeof module!=='undefined') module.exports=NineHouses;
 
 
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
  const cfg=JSON.parse($('cfg').textContent), T=cfg.t, C=NineHouses;
  const board=$('board'), panel=$('rulesBox'), level=$('opt'), option=cfg.options[0];
  const key='solicards-ninehouses-'+Soli.edition;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function load(k,otherwise) { try { return JSON.parse(Soli.store.getItem(k))??otherwise; } catch { return otherwise; } }
  function save(k,x) { try { Soli.store.setItem(k,JSON.stringify(x)); } catch {} }
  let first=load(key+'-first',0), s=C.start(first), facing=0, motion, timer, selected, hint;
  let ply, roomEnd, finishMotion;
  const name=p=>Friends.active?Friends.name(p):p?T.cpu:T.you;
  const canPlay=()=>!motion && s.winner==null && (Friends.active?roomEnd==null && Friends.mine:s.turn===0);
  const num=i=>'№'+C.number(i);
  const icon=p=>p===facing?'▼':'▲';
  const player=p=>icon(p)+' '+name(p);
  level.value=load(key+'-level',2);
  level.onchange=()=>save(key+'-level',+level.value);

   
  const row=()=>'<div class="nh-row">'+('<button type="button"><small></small><span></span><b></b></button>').repeat(9)+'</div>';
  const store=()=>'<div class="nh-store"><strong></strong><span></span><b></b></div>';
  board.innerHTML='<div class="nh-seat"></div><div class="nh-wood">'+row()+store()+store()+row()+
    '</div><div class="nh-seat"></div><div class="nh-info"><div role="status"></div><button hidden>'+T.skip+'</button></div>';
  const [upper,wood,lower,info]=board.children, [note,skip]=info.children;
  const [topRow,topStore,bottomStore,bottomRow]=wood.children;
  const pits=[], stores=[];
  const bead='<circle r="4.6" fill="#321b12"/><circle cy="-.6" r="4.3" fill="#c6a575"/>'+
    '<circle cy="-1.2" r="3.7" fill="#ffebbc"/><circle cx="-1" cy="-2.5" r="1.6" fill="white"/>';
  function pile(el,n,long=false) {
    if (el.dataset.n===String(n)) return;
    el.dataset.n=n;
    const cols=long?Math.max(18,Math.ceil(n/3)):n<=12?2:Math.ceil(Math.sqrt(n/2));
    const rows=Math.max(1,Math.ceil(n/cols)), height=long?24:60;
    const step=Math.min(11,height/rows), width=long?cols*step:Math.max(cols*step,22);
    let svg='<svg aria-hidden="true" viewBox="0 0 '+width+' '+height+'">';
    for (let k=0;k<n;k++) {
      const col=k%cols, line=Math.floor(k/cols);
      const x=width/2+(col-(Math.min(n-line*cols,cols)-1)/2)*step;
      const y=height/2+(line-(rows-1)/2)*step;
      svg+='<g transform="translate('+x+' '+y+') scale('+step/11+')">'+bead+'</g>';
    }
    el.innerHTML=svg+'</svg>';
  }
  function seatLabel(label,p,f,over) {
    label.textContent=player(p)+(f.marks[p]<0?'':' · '+T.mark+' '+num(f.marks[p]));
    label.dataset.seat=p;
    label.classList.toggle('nh-on',!over && f.turn===p);
  }
  function totals(last) {
    if (last.claim>=0) return T.mark+' '+num(last.i)+' · 2 + 1 = 3 → '+player(last.p);
    const gains=last.gains.map((n,p)=>n?player(p)+' +'+n:'').filter(Boolean).join(' · ');
    if (last.sweep) return T.sweep+' · '+player(last.p)+' +'+last.sweep;
    return (last.take?T.pit+' '+num(last.i)+' → ':'')+gains;
  }
  function message(f) {
    if (motion) {
      if (f.kind==='claim') return totals(s.last);
      if (f.owner>=0) return (f.kind==='sweep'?T.sweep:(f.kind==='route'?T.mark:T.pit)+' '+num(f.i))+
        ' → '+player(f.owner)+' +'+f.count;
      if (f.hand) return T.hand+' · '+f.hand;
      return T.lastSeed+' → '+player(C.seat(f.i))+' '+num(f.i);
    }
    if (selected!=null) {
      const next=C.after(s,selected), {i,claim}=next.last;
      let text=T.lastSeed+' → '+player(C.seat(i))+' '+num(i);
      if (claim>=0) text=T.mark+' '+num(i)+' · 2 + 1 = 3 → '+player(s.turn);
      else if (s.marks.includes(i)) text=T.mark+' '+num(i)+' → '+player(s.marks.indexOf(i));
      else if (C.seat(i)!==s.turn && next.b[i]===3)
        text=C.number(i)===9?T.ninth:s.marks[s.turn]>=0?T.already:T.same;
      return text+'\n'+T.againTap;
    }
    const last=s.last?totals(s.last):'';
    if (s.winner!=null) {
      const first=s.winner<0?facing:s.winner;
      return (s.winner<0?T.draw:T.victor+' · '+name(first))+
        '  '+s.stores[first]+' : '+s.stores[1-first]+(last?'\n'+last:'');
    }
    if (last) return last;
    if (s.last && C.seat(s.last.i)!==s.last.p && s.b[s.last.i]===3)
      return C.number(s.last.i)===9?T.ninth:s.marks[s.last.p]>=0?T.already:T.same;
    return !Friends.active && !s.turn?T.pick:'';
  }
  function paint(f=s) {
    const over=!motion && (s.winner!=null || roomEnd!=null);
    const source=selected??hint, dest=source!=null?C.after(s,source).last.i:null;
    const enabled=canPlay()?C.moves(s):[];
    board.classList.toggle('nh-room',Friends.active);
    board.dataset.turn=motion?'sow':over?'end':canPlay()?'me':'other';
    seatLabel(upper,1-facing,f,over);
    seatLabel(lower,facing,f,over);
    for (const p of [0,1]) {
      const near=p===facing, row=near?bottomRow:topRow, store=near?bottomStore:topStore;
      stores[p]=store;
      store.dataset.store=p;
      store.firstChild.textContent=icon(p)+' '+T.store;
      store.lastChild.textContent=f.stores[p];
      store.setAttribute('aria-label',name(p)+', '+T.store+' '+f.stores[p]);
      pile(store.children[1],f.stores[p],true);
      for (let j=0;j<9;j++) {
        const i=p*9+j, el=row.children[near?j:8-j], well=el.children[1], owner=f.marks.indexOf(i);
        pits[i]=el;
        el.dataset.i=i;
        el.firstChild.textContent=C.number(i);
        el.lastChild.textContent=f.b[i];
        el.disabled=!enabled.includes(i);
        el.className=[source===i?'origin':'',dest===i?'goal':'',
          (motion?f.i:source==null?s.last?.i:null)===i?'landed':'',owner>=0?'marked':''].join(' ');
        el.setAttribute('aria-pressed',String(selected===i));
        el.setAttribute('aria-label',name(p)+', '+T.pit+' '+C.number(i)+', '+T.seed+' '+f.b[i]+
          (owner>=0?', '+T.mark+' · '+name(owner):'')+(dest===i?', '+T.lastSeed:''));
        if (owner>=0) {
          well.dataset.n='mark';
          well.textContent='✕'+icon(owner);
          el.dataset.owner=owner;
        } else {
          delete el.dataset.owner;
          pile(well,f.b[i]);
        }
      }
    }
    note.textContent=message(f);
    skip.hidden=!motion;
    $('hint').disabled=!canPlay();
    if (!Friends.active) Computer.free(!motion && (canPlay() || s.winner!=null));
  }
  function transfer(f) {
    if (f.owner<0 || reduced.matches) return;
    const goal=stores[f.owner].children[1].getBoundingClientRect();
    const origins=f.kind==='sweep'?pits.filter(el=>C.seat(+el.dataset.i)===f.owner && +el.lastChild.textContent):[pits[f.i]];
    for (const el of origins) {
      const r=el.children[1].getBoundingClientRect();
      const n=f.kind==='sweep'?+el.lastChild.textContent:f.count;
      for (let k=0;k<n;k++) {
        const stone=document.createElement('i');
        stone.className='nh-flying';
        board.append(stone);
        const point=(rect,dx,dy)=>'translate('+(rect.x+rect.width/2+dx-5)+'px,'+(rect.y+rect.height/2+dy-5)+'px)';
        const move=stone.animate([{transform:point(r,k%2*8-4,Math.floor(k/2)%5*9-12)},
          {transform:point(goal,(k-n/2)*Math.min(11,goal.width/n),0)}],{duration:380,delay:k*6,fill:'both'});
        move.onfinish=()=>stone.remove();
      }
    }
  }
  function cancel() {
    clearTimeout(timer);
    motion?.stop();
    motion=selected=hint=null;
    finishMotion?.();
    finishMotion=null;
    board.querySelectorAll('.nh-flying').forEach(el=>el.remove());
  }
  function settle() {
    if (!Friends.active && s.winner!=null) Soli.told?.(s.winner===0);
    cancel();
    facing=Friends.active?Friends.facing():0;
    paint();
    if (!Friends.active && s.winner==null && s.turn)
      timer=setTimeout(()=>{ if (!Friends.active) play(C.choose(s,+level.value)); },Computer.delay(s.last?.claim>=0?2000:950));
  }
  function play(i) {
    const frames=[], before=s;
    cancel();
    s=C.after(before,i,frames);
    if (!Friends.active) save(key,s);
    if (reduced.matches) return settle();
    let index=0;
    motion={};
    const result=new Promise(resolve=>{finishMotion=resolve;});
    motion=Sowing.animate(frames,0,f=>{
      transfer(f);
      paint(f);
      index++;
    },settle,ms=>{
      const f=frames[index-1];
      if (f.owner>=0) return f.kind==='route'?570:1150;
      if (!f.hand) return 650;
      return Computer.delay(ms*Math.min(1,13/frames.length));
    });
    return result;
  }
  skip.onclick=()=>motion?.skip();
  wood.onclick=e=>{
    const button=e.target.closest('button');
    if (!canPlay() || !button || button.disabled) return;
    const i=+button.dataset.i;
    hint=null;
    if (selected!==i) { selected=i; return paint(); }
    if (Friends.play(i)) return;
    Computer.keep();
    Soli.played();
    play(i);
  };
  $('hint').onclick=()=>{
    if (!canPlay()) return;
    selected=null;
    hint=C.choose(s,3);
    paint();
  };
  function fresh() {
    Computer.reset();
    Computer.forget();
    s=C.start(first);
    save(key,s);
    settle();
  }
  $('new').onclick=()=>{
    if (!s.last || s.winner!=null) return fresh();
    Soli.confirmNew(T,fresh);
  };
  Computer.undo(()=>s,old=>{s=old;save(key,s);settle();});
  const style=$('sty'), look=load('solicards-look',{table:'green'});
  document.documentElement.dataset.table=look.table;
  style.innerHTML='<div data-row="table">'+['green','blue','wine','night'].map(v=>
    '<button class="sw sw-table" data-k="table" data-v="'+v+'" aria-label="'+T.styles.table+' '+T.styles[v]+'"></button>').join('')+'</div>';
  style.onclick=e=>{
    if (e.target===style) return style.close();
    if (!e.target.dataset.v) return;
    document.documentElement.dataset.table=look.table=e.target.dataset.v;
    save('solicards-look',look);
  };
  $('style').onclick=()=>style.showModal();
  panel.innerHTML='<h2>'+T.rules+'</h2><label class="opt"><span>'+option.label+'<small>'+option.note+
    '</small></span><select>'+option.names.map((n,i)=>'<option value="'+i+'">'+n+'</option>').join('')+
    '</select></label><button class="done">'+T.done+'</button>';
  const start=panel.querySelector('select');
  start.value=first;
  start.onchange=()=>{
    first=+start.value;
    save(key+'-first',first);
    if (!s.last) fresh();
  };
  $('rules').onclick=()=>panel.showModal();
  panel.onclick=e=>{ if (e.target===panel || e.target.closest('.done')) panel.close(); };

  function room(state,r) {
    const freshMove=ply!=null && r.moves.length===ply+1;
    ply=r.moves.length;
    roomEnd=r.end;
    board.inert=false;
    if (freshMove) {
      s=FriendRules.replay(C,{...r,moves:r.moves.slice(0,-1)}).s;
      facing=Friends.facing(s.turn);
      return play(r.moves.at(-1));
    }
    s=state;
    settle();
  }
  option.names=T.players;
  option.label=T.firstSeat;
  Friends.mount(C,{first:0},room,(_,i)=>T.pit+' '+num(i),T.players,
    (r,{done})=>done && r.end>=0 ? T.victor+' · '+T.players[r.end] : undefined);
  Friends.solo(()=>{ s=load(key,C.start(first)); save(key,s); Soli.round?.(s.last); settle(); },()=>paint());
})();
