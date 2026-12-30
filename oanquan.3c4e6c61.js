 
const OAnQuan = (() => {
  const rows=[[0,1,2,3,4],[10,9,8,7,6]], end=i=>i===5 || i===11;
  const step=(i,dir)=>(i+dir+12)%12;
  const count=(s,i)=>s.b[i]+s.q[i];
  const points=(s,p)=>s.finish ? s.finish.totals[p] : s.dan[p]+s.value*s.quan[p];
  const net=(s,p)=>points(s,p)+s.owed[1-p]-s.owed[p];
  function start(value=10) {
    return {value,turn:0,b:Array.from({length:12},(_,i)=>end(i)?0:5),
      q:Array.from({length:12},(_,i)=>+end(i)),dan:[0,0],quan:[0,0],owed:[0,0]};
  }
  function moves(s) {
    if (s.finish) return [];
    return rows[s.turn].filter(i=>s.b[i]).flatMap(i=>[{i,dir:-1},{i,dir:1}]);
  }
  const copy=s=>({...s,b:s.b.slice(),q:s.q.slice(),dan:s.dan.slice(),quan:s.quan.slice(),owed:s.owed.slice()});

   
  function after(before,{i,dir},frames) {
    const s=copy(before), p=s.turn, other=1-p;
    if (s.finish || !rows[p].includes(i) || !s.b[i] || ![-1,1].includes(dir)) throw Error('Illegal move');
    let hand=0;
    function frame(kind,at,extra) {
      if (frames) frames.push({...copy(s),kind,at,hand,...extra});
    }
    function collect(at,who) {
      s.dan[who]+=s.b[at];
      s.quan[who]+=s.q[at];
      s.b[at]=s.q[at]=0;
    }
    let kind='lift';
    for (;;) {
      hand=s.b[i];
      s.b[i]=0;
      frame(kind,i);
      while (hand) {
        i=step(i,dir);
        s.b[i]++;
        hand--;
        frame('drop',i);
      }
      i=step(i,dir);
      if (!count(s,i) || end(i)) break;
      kind='relay';
    }
     
    while (!count(s,i)) {
      const target=step(i,dir);
      frame('gap',i,{target});
      if (!count(s,target)) break;
      const gain=s.b[target]+s.value*s.q[target];
      collect(target,p);
      frame('capture',target,{gap:i,gain});
      if (!count(s,5) && !count(s,11)) break;
      i=step(target,dir);
    }
    frame('stop',i);
    if (!count(s,5) && !count(s,11)) {
      const base=[points(s,0),points(s,1)], row=[0,0], paid=s.owed.slice();
      for (const seat of [0,1]) {
        s.turn=seat;
        for (const at of rows[seat]) {
          row[seat]+=s.b[at];
          collect(at,seat);
          frame('row',at,{total:row[seat]});
        }
      }
       
      const totals=[net(s,0),net(s,1)];
      s.owed=[0,0];
      s.finish={base,row,paid,totals,winner:totals[0]===totals[1]?-1:Number(totals[1]>totals[0])};
      if (paid.some(Boolean)) frame('pay',null);
    } else {
      s.turn=other;
      if (rows[other].every(at=>!s.b[at])) {
        const loan=Math.max(0,5-s.dan[other]);
        s.dan[other]-=5-loan;
        hand=5;
        if (loan) {
          s.dan[p]-=loan;
          s.owed[other]+=loan;
          frame('borrow',null,{loan});
        } else frame('return',null);
        for (const at of rows[other]) {
          hand--;
          s.b[at]++;
          frame('refill',at);
        }
      }
    }
    return s;
  }

  function choose(s,level,random=Math.random) {
    const options=moves(s), p=s.turn;
    if (level===1) return options[Math.floor(random()*options.length)];
    let best=-Infinity, pick;
     
    const margin=t=>net(t,p)-net(t,1-p);
    for (const move of options) {
      const t=after(s,move);
      const score=level===2 ? points(t,p) : t.finish ? margin(t) :
        Math.min(...moves(t).map(reply=>margin(after(t,reply))));
      if (score>best) { best=score; pick=move; }
    }
    return pick;
  }
  return {start,moves,after,choose,points,net,count,end,rows,step};
})();
if (typeof module!=='undefined') module.exports=OAnQuan;
 
 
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
  const cfg=JSON.parse($('cfg').textContent), T=cfg.t, C=OAnQuan;
  const board=$('board'), level=$('opt'), option=cfg.options[0];
  board.innerHTML='<div class="oq-value"></div><div class="oq-seat"></div><div class="oq-track"></div>'+
    '<div class="oq-seat"></div><div class="oq-note" role="status"></div><div class="oq-actions">'+
    '<button data-dir="-1"></button><button data-dir="1"></button><button class="oq-step"></button>'+
    '<button class="oq-pause"></button><button class="oq-skip"></button></div>';
  const [worth,far,tray,near,note,actions]=board.children;
  const [left,right,step,pause,skip]=actions.children;
  left.textContent='← '+T.left;
  right.textContent=T.right+' →';
  step.textContent=T.step;
  skip.textContent=T.skip;
  let value=option.def, state=C.start(value), selected=null, hint=null, last=null, motion=null, timer;
  const shared=()=>level.value==='0';
   
  const key='solicards-oanquan-'+Soli.edition;
  function save() { try { Soli.store.setItem(key,JSON.stringify({state,two:shared()})); } catch {} }
  function load() { try { const kept=JSON.parse(Soli.store.getItem(key)); return kept.state.b.length===state.b.length && !kept.state.finish?kept:null; } catch { return null; } }
  const name=p=>shared()?(p?T.upper:T.bottom):p?T.cpu:T.you;
  const human=()=>!motion && !state.finish && (!state.turn || shared());
  const rate=n=>'1 '+T.quan+' = '+n+' '+T.dan;

   
  function mount() {
    const slots=state.b.map((_,i)=>C.end(i)?[i===5?856:88,.5]:[216+128*(i<5?i:10-i),+(i<5)]);
    const surface=Sowing.mount(tray,{
      width:944,slots,body:'M168 4H776A164 164 0 0 1 776 332H168A164 164 0 0 1 168 4Z',
      shell:'<circle r="5.2" fill="#331c10"/><circle cy="-1" r="4.8" fill="#e1bf8c"/>'+
        '<circle cy="-1.7" r="4.1" fill="#fff1d2"/><circle cx="-1" cy="-3" r="1.7" fill="#fff"/>'
    },state.b);
    const holes=[...tray.querySelectorAll('[data-hole]')];
    holes.forEach((hole,i)=>{
      const shape=C.end(i)?'<path transform="scale('+(i===5?-1:1)+' 1)" d="M58 -121V121A121 121 0 0 1 58 -121Z"':
        '<rect x="-58" y="-58" width="116" height="116" rx="8"';
      const pile=hole.lastElementChild;
      hole.innerHTML=shape+' fill="#f3bd79" stroke="#f3bd79" stroke-width="8"/>'+
        shape+' fill="#67341e" stroke="#421f14" stroke-width="6"/>'+shape+' class="edge" fill="none"/>'+
        (C.end(i)?'<g class="oq-quan"><circle r="35" fill="#401f0f"/><circle cy="-2" r="33" fill="#d1841b"/>'+
          '<circle cy="-6" r="29" fill="#ffce50"/><path d="M-21 -12Q-15 -28 4 -27" fill="none" stroke="#fff1aa" stroke-width="6" stroke-linecap="round"/></g>':'');
      hole.append(pile);
    });
    function paint(f,active,marked,enabled) {
      surface.paint(f.b,active,marked,enabled,(i,n,end)=>
        (end?T.endPit+' '+(i===5?T.right:T.left)+', '+f.q[i]+' '+T.quan:
          name(+(i>5))+', '+T.pit+' '+(i<5?i+1:11-i))+', '+n+' '+T.dan);
      holes.forEach((hole,i)=>{
        const q=f.q[i], end=C.end(i), key=surface.keys[i];
        if (end) {
          const large=hole.querySelector('.oq-quan');
          large.style.display=q?'':'none';
          large.setAttribute('transform',f.b[i]?'translate(0 -35)':'translate(0 0)');
          key.firstChild.textContent=C.count(f,i);
          key.setAttribute('role','img');
        } else key.setAttribute('aria-pressed',String(selected===i));
        const scale=end?(q?1:1.04):f.b[i]>9?1.32:1.58;
        hole.lastElementChild.setAttribute('transform','translate(0 '+(q?41:0)+') scale('+scale+')');
        hole.classList.toggle('oq-taken',f.kind==='capture' && f.at===i);
        key.classList.toggle('oq-lit',active===i || marked.includes(i));
      });
    }
    return paint;
  }
  const draw=mount();
  function seat(el,p,f) {
    const done=f.finish, score=C.points(f,p);
    let extra='';
    if (done) {
      const delta=done.paid[1-p]-done.paid[p];
      const adjustment=delta?' '+(delta<0?'−':'+')+' '+Math.abs(delta):'';
      extra=done.base[p]+' + '+done.row[p]+adjustment+' = ';
    }
    el.innerHTML='<strong>'+name(p)+'</strong><span>'+extra+'<b>'+score+'</b> '+T.points+
      (f.owed[p]?' · '+T.owes+' '+f.owed[p]+' '+T.dan:'')+'</span>';
    el.classList.toggle('oq-turn',!done && f.turn===p);
    el.classList.toggle('oq-gain',f.turn===p && f.kind==='capture');
  }
  function message(f) {
    if (f.kind==='borrow') return T.borrow+' '+f.loan+' '+T.dan;
    if (f.kind==='row') return T.row+' · '+name(f.turn)+' +'+f.total;
    if (f.kind==='capture') return T.capture+' · +'+f.gain+' '+T.points;
    if (f.kind==='gap') return C.count(f,f.target)?T.gap:T.blank;
    if (f.kind==='stop') return T.stop;
    if (f.finish) {
      const {winner,paid}=f.finish, debt=paid[0]-paid[1];
      const result=winner<0?T.draw:shared()?name(winner)+' '+T.victor:winner?T.lost:T.won;
      const payment=debt?name(+(debt<0))+' '+T.pay.toLowerCase()+' '+Math.abs(debt)+' '+T.dan:'';
      return f.kind==='pay'?payment:[result,payment].filter(Boolean).join(' · ');
    }
    if (f.kind==='return' || f.kind==='refill') return T.refill+' · '+(5-f.hand)+'/5';
    if (f.kind) return T[f.kind]+(f.hand?' · '+T.hand.toLowerCase()+' '+f.hand:'');
    if (!human()) return T.thinking;
    return selected!=null?T.direction:f.turn?T.far:T.near;
  }
  function paint() {
    const f=motion?last[motion.index]:state;
    const enabled=human()?C.rows[f.turn].filter(i=>f.b[i]):[];
    const active=motion?f.at:selected??hint?.i;
    const marked=f.kind==='gap'?[f.target]:f.kind==='capture'?[f.gap]:hint?[C.step(hint.i,hint.dir)]:[];
    if (!motion && state.finish) Soli.told?.(!shared() && state.finish.winner===0);
    board.dataset.turn=motion?'sow':state.finish?'end':human()?'me':'other';
    board.dataset.phase=f.kind || 'rest';
    board.dataset.paused=!!motion?.paused;
    board.dataset.seat=f.turn;
    board.dataset.at=active??'';
    $('hint').disabled=!human();
    level.disabled=!!motion;
    draw(f,active,marked,enabled);
    seat(near,0,f);
    seat(far,1,f);
    worth.textContent=rate(state.value);
    note.textContent=message(f);
    left.hidden=right.hidden=selected==null;
    for (const b of [left,right]) b.classList.toggle('hint',!!hint && hint.i===selected && +b.dataset.dir*(state.turn?-1:1)===hint.dir);
    pause.hidden=!last || selected!=null;
    pause.textContent=!motion?T.watch:motion.paused?T.resume:T.pause;
    step.hidden=skip.hidden=!motion;
  }
  function settle() {
    clearTimeout(timer);
    motion=hint=selected=null;
    save();
    paint();
    Computer.free(human() || !!state.finish,human());
    if (!human() && !state.finish) timer=setTimeout(()=>move(C.choose(state,+level.value)),Computer.delay(850));
  }
  function show() {
    clearTimeout(timer);
    if (motion.index===last.length) return settle();
    const f=last[motion.index];
    paint();
    if (motion.paused) return;
    const delay=f.kind==='capture'?1250:f.kind==='gap'?880:f.kind==='drop' && f.hand?175:
      f.kind==='refill' || f.kind==='row'?320:f.kind==='borrow' || f.kind==='pay'?1200:520;
    timer=setTimeout(advance,Computer.delay(delay));
  }
  function advance() { motion.index++; show(); }
  function run(paused) {
    Computer.free(false);
    selected=hint=null;
    motion={index:0,paused};
    show();
  }
  function move(m) {
    last=[];
    state=C.after(state,m,last);
    run(false);
  }
  tray.onclick=e=>{
    const key=e.target.closest('button');
    if (!human() || !key || key.disabled) return;
    const i=+key.dataset.i;
    selected=selected===i?null:i;
    if (selected==null || hint?.i!==selected) hint=null;  
    paint();
  };
  for (const button of [left,right]) button.onclick=()=>{
    if (!human() || selected==null) return;
    if (shared()) Soli.moved?.();
    else Soli.played();
    move({i:selected,dir:+button.dataset.dir*(state.turn?-1:1)});
  };
  pause.onclick=()=>{
    if (!motion) return run(true);
    motion.paused=!motion.paused;
    show();
  };
  step.onclick=()=>{ motion.paused=true; advance(); };
  skip.onclick=settle;
  $('hint').onclick=()=>{
    hint=C.choose(state,3);
    if (selected!=null) selected=hint.i;
    paint();
    tray.querySelector('[data-i="'+hint.i+'"]').focus({preventScroll:true});
  };
  level.onchange=settle;
  function fresh() {
    Computer.reset();
    Computer.forget();
    last=null;
    state=C.start(value);
    settle();
  }
  $('new').onclick=()=>{
    if (!last || state.finish && value===state.value && !motion) return fresh();
    const running=motion && !motion.paused;
    if (motion) motion.paused=true;
    clearTimeout(timer);
    Soli.confirmNew(T,fresh,rate(value),()=>{
      if (!motion) settle();
      else { motion.paused=!running; show(); }
    });
  };
  const panel=$('rulesBox'), style=$('sty');
  $('rules').onclick=()=>{
    panel.innerHTML='<h2>'+T.rules+'</h2><label class="opt"><span>'+option.label+'<small>'+option.note+
      '</small></span><select>'+option.values.map((v,i)=>'<option value="'+v+'">'+option.names[i]+'</option>').join('')+
      '</select></label><button class="done">'+T.done+'</button>';
    const list=panel.querySelector('select');
    list.value=value;
    list.onchange=()=>{
      value=+list.value;
      if (!last) fresh();
    };
    panel.showModal();
  };
  panel.onclick=e=>{ if (e.target===panel || e.target.closest('.done')) panel.close(); };
  style.innerHTML='<div data-row="table">'+['green','blue','wine','night'].map(v=>
    '<button class="sw sw-table" data-k="table" data-v="'+v+'" aria-label="'+T.styles.table+' '+T.styles[v]+'"></button>').join('')+'</div>';
  style.onclick=e=>{
    if (e.target===style) style.close();
    if (e.target.dataset.v) document.documentElement.dataset.table=e.target.dataset.v;
  };
  $('style').onclick=()=>style.showModal();
  Computer.undo(()=>({state,last}),old=>{
    state=old.state;
    last=old.last;
    settle();
  });
  const kept=load();
  if (kept) {
    state=kept.state;
    value=state.value;
    if (kept.two) level.value='0';
    settle();
  } else fresh();
})();
