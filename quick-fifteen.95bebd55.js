const Fifteen = (() => {
  const goal = n => Array.from({length:n*n},(_,i)=>(i+1)%(n*n));
  const finished = a => a.every((v,i)=>v===(i+1)%a.length);

  function mix(n, random=Math.random) {
    const a=goal(n);
    do {
      for (let i=a.length-1;i>0;i--) {
        const j=Math.floor(random()*(i+1));
        [a[i],a[j]]=[a[j],a[i]];
      }
      let parity=n%2 ? 0 : (n-1-Math.floor(a.indexOf(0)/n))%2;
      for (let i=1;i<a.length;i++) if (a[i])
        for (let j=0;j<i;j++) if (a[j]>a[i]) parity^=1;
      if (parity) {
        const i=a.indexOf(1), j=a.indexOf(2);
        [a[i],a[j]]=[2,1];
      }
    } while (finished(a));
    return a;
  }

  function daily(n,day) {
    let seed=Number(day.replaceAll('-',''))*31+n;
    return mix(n,()=>{
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      return seed/4294967296;
    });
  }

  function step(n,gap,at) {
    if (at<0 || at>=n*n || at===gap) return 0;
    if (gap%n===at%n) return Math.sign(at-gap)*n;
    return Math.floor(gap/n)===Math.floor(at/n) ? Math.sign(at-gap) : 0;
  }
  function slide(a,n,at) {
    let gap=a.indexOf(0);
    const d=step(n,gap,at);
    if (!d) return false;
    while (gap!==at) {
      a[gap]=a[gap+d];
      gap+=d;
    }
    a[at]=0;
    return true;
  }
  const adjacent = (n,i) => [i-1,i+1,i-n,i+n].filter(j=>step(n,i,j));

   
   
  const powers=goal(3).map((_,i)=>9**i), edges=powers.map((_,i)=>adjacent(3,i));
  const encode = a => a.reduce((s,v,i)=>s+v*powers[i],0);
  const end=encode(goal(3)), near=new Map([[end,-1]]);
  function expand(state,gap,next) {
    const digit= Math.floor(state/powers[next])%9;
    return state+digit*(powers[gap]-powers[next]);
  }
  function exact(a) {
    const start=encode(a), gap=a.indexOf(0);
    if (near.size===1) {
      let layer=[end,8];
      for (let depth=0;depth<15;depth++) {
        const more=[];
        for (let i=0;i<layer.length;i+=2) {
          const s=layer[i], g=layer[i+1];
          for (const j of edges[g]) {
            const v=expand(s,g,j);
            if (!near.has(v)) { near.set(v,g); more.push(v,j); }
          }
        }
        layer=more;
      }
    }
    if (near.has(start)) return near.get(start);
    const queue=[start,gap,-1], visited=new Set([start]);
    for (let i=0;i<queue.length;i+=3) {
      const g=queue[i+1];
      for (const j of edges[g]) {
        const s=expand(queue[i],g,j), first=i===0 ? j : queue[i+2];
        if (near.has(s)) return first;
        if (!visited.has(s)) { visited.add(s); queue.push(s,j,first); }
      }
    }
  }

   
   
  const plans={};
  function rows(n) {
    const count=n*n, locked=new Set(), stages=[];
    function place(x,y=x) {
      const free=goal(n).map((_,i)=>i).filter(i=>!locked.has(i));
      const links=free.reduce((m,i)=>{
        m[i]=adjacent(n,i).filter(j=>!locked.has(j));
        return m;
      },[]);
      const index=(g,u,v)=>(g*count+u)*count+v;
      const next=new Int8Array(count**3).fill(-1), queue=[];
      for (const g of free) if (g!==x && g!==y) {
        next[index(g,x,y)]=g;
        queue.push(g,x,y);
      }
      for (let i=0;i<queue.length;i+=3) {
        const g=queue[i], u=queue[i+1], v=queue[i+2];
        for (const j of links[g]) {
          const p=u===j ? g : u, q=v===j ? g : v, k=index(j,p,q);
          if (next[k]===-1) { next[k]=g; queue.push(j,p,q); }
        }
      }
      stages.push({x,y,next,index});
      locked.add(x).add(y);
    }
    for (let i=0;i<count-2*n;i+=n) {
      for (let j=i;j<i+n-2;j++) place(j);
      place(i+n-2,i+n-1);
    }
    for (let i=count-2*n;i<count-n-2;i++) place(i,i+n);
    place(count-n-2,count-n-1);
    place(count-2);
    return stages;
  }

  function show(a,n) {
    if (n===3) return exact(a);
    for (const {x,y,next,index} of (plans[n] || (plans[n] = rows(n)))) {
      if (a[x]!==x+1 || a[y]!==y+1)
        return next[index(a.indexOf(0),a.indexOf(x+1),a.indexOf(y+1))];
    }
    return -1;
  }
  return {mix,daily,step,slide,finished,show};
})();
 
const Quick = (() => {
  const $ = id => document.getElementById(id);
  const {game,t} = JSON.parse($('cfg').textContent);
  const lang = document.documentElement.lang;
  const formats = [];
  function number(n,digits=0) {
    formats[digits] || (formats[digits] = new Intl.NumberFormat(lang,{minimumFractionDigits:digits,maximumFractionDigits:digits,useGrouping:false}));
    return formats[digits].format(n);
  }
  const say = (key,n) => t[key].replace(/\{(n|name)\}/,()=>n);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const sound = $('q-sound'), soundKey = 'solicards-quick-sound';
  function load(k) { try { return Soli.store.getItem(k); } catch { return null; } }
  function keep(k,v) { try { Soli.store.setItem(k,v); } catch {} }
  Soli.store.register?.(soundKey,v=>v===0 || v===1);
  let audio, enabled = load(soundKey)==='1';
  sound.setAttribute('aria-pressed',enabled);
  function unlock() {
    if (!enabled) return;
    try {
      audio || (audio = new AudioContext());
      if (audio.state==='suspended') audio.resume().catch(()=>{});
    } catch {}
  }
  function ring(bell=false,wood=false) {
    if (!enabled || !audio) return;
    const at = audio.currentTime;
    for (const pitch of bell ? [870,1743,2240] : wood ? [326,786,1592] : [460]) {
      const o=audio.createOscillator(), gain=audio.createGain(), end=at+(bell ? .58 : .04);
      o.frequency.value=pitch;
      if (wood) o.frequency.exponentialRampToValueAtTime(pitch*.72,end);
      gain.gain.setValueAtTime(.055,at);
      gain.gain.exponentialRampToValueAtTime(.0001,end);
      o.connect(gain).connect(audio.destination);
      o.start(at);
      o.stop(end);
    }
  }
  sound.onclick = () => {
    enabled=!enabled;
    sound.setAttribute('aria-pressed',enabled);
    keep(soundKey,enabled?'1':'0');
    unlock();
    ring();
  };
  function played(passive) {
    unlock();
    Soli.played(passive);
  }
  function records(mode,format,score,higher=false,day=new Date().toDateString()) {
    const key='solicards-quick-'+game+'-'+mode;
    const daily=mode.startsWith?.('daily'), fair=n=>Number.isFinite(n) && (n>=0 || game==='mole');
    Soli.store.register?.(key,v=>v && typeof v.day==='string' && fair(v.best) && Array.isArray(v.last) && v.last.length<6 && v.last.every(fair));
    const kept=JSON.parse(load(key));
    let row=daily && kept?.day!==day ? null : kept;  
    if (score!==undefined) {
      const best = row?.day===day ? (higher ? Math.max : Math.min)(row.best,score) : score;
      row={day,best,last:[score,...(row?.last||[]).slice(0,4)]};
      if (!daily || !(Date.parse(kept?.day)>Date.parse(day))) keep(key,JSON.stringify(row));
    }
    const log=$('q-records');
    log.hidden=!row;
    log.replaceChildren();
    if (!row) return;
     
    const previous=score===undefined ? row.last : row.last.slice(1);
    for (const [label,value] of [[t.best,row.day===day && format(row.best)],[t.last,previous.map(v=>format(v)).join(' · ')]]) {
      if (!value) continue;
      const item=document.createElement('span'), b=document.createElement('b');
      b.textContent=value;
      item.append(label+' ',b);
      log.append(item);
    }
  }
  function report(message='',done=false) {
    $('q-report').hidden=!message;
    $('q-report').textContent=message;
    $('q-retry').hidden=!done;
  }
  function restart(fn) { $('q-retry').onclick=fn; }
   
  function stamp(e) {
    const ts=e.timeStamp;
    return ts>1e12 ? ts-performance.timeOrigin : ts;
  }
  function press(el,fn,keyboard=fn) {
    el.addEventListener('pointerdown',e=>{
      if (e.button!==0) return;
      e.preventDefault();
      if (document.activeElement!==el) el.focus({preventScroll:true});
      fn(stamp(e),e);
    });
    el.oncontextmenu=e=>e.preventDefault();
     
    el.onkeydown=e=>{
      if (e.key!==' ' && e.key!=='Enter') return;
      e.preventDefault();
      if (!e.repeat) keyboard(stamp(e),e);
    };
    el.onclick=e=>{ if (!e.detail && !e.pointerType) fn(stamp(e),e); };
  }
  function keys(fn) {
    addEventListener('keydown',e=>{
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.isComposing ||
          document.querySelector('dialog[open]') || e.target.closest('input,textarea,select,a,button:not(.q-pad),summary')) return;
      if ([' ','Enter','ArrowLeft','ArrowRight'].includes(e.key)) {
        e.preventDefault();
        if (!e.repeat) fn(stamp(e),e.key);
      }
    });
  }
  return {$,t,number,say,motion,played,ring,records,report,restart,stamp,press,keys,stamp};
})();
(() => {
  const {$,t,number,report,restart,records,played,ring,stamp,press}=Quick;
  const box=$('q-box'), grid=$('q-tiles'), mode=$('q-mode'), size=$('q-size');
  const art=$('q-art'), daily=$('q-daily'), undo=$('q-undo'), tools=document.querySelector('.q-tools');
  let board,n,day,start,timer,history,tiles,drag,done,away;

   
  Soli.onCover(()=>{
    if (start==null || done) return;
    if (Soli.covered()) away?? (away =performance.now());
    else if (away!=null) { start+=performance.now()-away; away=null; }
  });
  function clock(now) {
    if (away!=null) return;
    const s=Math.floor(Math.max(0,now-start)/1000);
    Soli.write($('q-time'),Math.floor(s/60)+':'+String(s%60).padStart(2,'0'));
  }
  function picture() {
    const painting=mode.value==='picture', item=t.art[art.selectedIndex];
    $('q-paint').hidden=!painting;
    box.classList.toggle('painted',painting);
    box.classList.toggle('indexed',$('q-index').checked);
    box.style.setProperty('--ratio',painting?item.ratio:1);
    grid.style.setProperty('--art',painting?'url(/img/jigsaw/'+item.id+'.webp)':'none');
  }
  function place(tile,i,dx=0,dy=0) {
    tile.style.transform='translate('+((i%n+dx)*100)+'%,'+((Math.floor(i/n)+dy)*100)+'%)';
  }
  function draw() {
    const gap=board.indexOf(0);
    for (let i=0;i<board.length;i++) {
      const tile=tiles[board[i]];
      if (!tile) continue;
      place(tile,i);
      tile.classList.toggle('free',!!Fifteen.step(n,gap,i));
      tile.classList.remove('hint');
      tile.setAttribute('aria-pressed','false');
    }
    $('q-moves').textContent=number(history.length);
    undo.disabled=!history.length;
  }
  function begin(isDaily) {
    Soli.round?.();
    clearInterval(timer);
    day=isDaily ? Soli.dealDate() : '';
    daily.setAttribute('aria-pressed',!!day);
    n=Number(size.value);
    board=day ? Fifteen.daily(n,day) : Fifteen.mix(n);
    start=drag=away=null;
    history=[];
    done=tools.hidden=false;
    report();
    records(n,number);
    $('q-time').textContent='0:00';
    box.classList.remove('whole');
    grid.inert=false;
    grid.style.setProperty('--n',n);
    grid.replaceChildren();
    tiles=[null];
    for (let v=1;v<n*n;v++) {
      const tile=document.createElement('button'), face=document.createElement('span');
      face.textContent=number(v);
      tile.append(face);
      tile.setAttribute('aria-label',number(v));
      tile.style.backgroundPosition=((v-1)%n*100/(n-1))+'% '+(Math.floor((v-1)/n)*100/(n-1))+'%';
      tile.onclick=e=>{ if (!drag && !e.detail && !e.pointerType) move(board.indexOf(v),stamp(e)); };
      grid.append(tile);
      tiles.push(tile);
    }
    picture();
    draw();
  }
  function move(at,time,back=false) {
    const gap=board.indexOf(0);
    if (done || !Fifteen.slide(board,n,at)) return;
    if (start===null) {
      played();
      start=time;
      timer=setInterval(()=>clock(performance.now()),200);
    }
    if (!back) history.push(gap);
    ring(false,true);
    draw();
    if (Fifteen.finished(board)) {
      clearInterval(timer);
      clock(time);
      done=tools.hidden=true;
      box.classList.add('whole');
      grid.inert=true;
      Soli.told?.(true);
      records(n,number,history.length);
      report(t.solved,true);
      if (day) Soli.finish('fifteen',day);
      Soli.hintFocus($('q-retry'));
    }
  }

  grid.onpointerdown=e=>{
    if (done || drag || e.button || !e.isPrimary) return;
    const tile=e.target.closest('button');
    if (!tile) return;
    const at=board.indexOf(tiles.indexOf(tile)), gap=board.indexOf(0), d=Fifteen.step(n,gap,at);
    if (!d) return;
    e.preventDefault();
    grid.setPointerCapture(e.pointerId);
    const group=[];
    for (let i=at;i!==gap;i-=d) group.push([tiles[board[i]],i]);
    const across=Math.abs(d)===1;
    const rect=tile.getBoundingClientRect(), distance=across?rect.width:rect.height;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,at,d,across,distance,group,time:stamp(e)};
  };
  function track(e) {
    const {x,y,d,across,distance,group}=drag;
    const dx=e.clientX-x, dy=e.clientY-y;
    if (Math.hypot(dx,dy)>=6) drag.moved=true;
    const amount=Math.max(0,Math.min(1,-Math.sign(d)*(across?dx:dy)/distance));
    drag.ready=amount>.2;
    const delta=-Math.sign(d)*amount;
    for (const [tile,i] of group) {
      tile.classList.add('sliding');
      place(tile,i,across?delta:0,across?0:delta);
    }
  }
  grid.onpointermove=e=>{
    if (drag?.id===e.pointerId) track(e);
  };
  grid.onpointerup=grid.onpointercancel=grid.onlostpointercapture=e=>{
    if (drag?.id!==e.pointerId) return;
     
    if (e.type==='pointerup' && (drag.moved || e.clientX!==drag.x || e.clientY!==drag.y)) track(e);
    const {at,time,moved,ready,group}=drag;
    if (moved) grid.getBoundingClientRect();  
    for (const [tile] of group) tile.classList.remove('sliding');
    drag=null;
    if (e.type==='pointerup' && (!moved || ready)) move(at,moved?stamp(e):time);
    else draw();
  };
  addEventListener('keydown',e=>{
    if (done || drag || e.altKey || e.ctrlKey || e.metaKey || !Soli.gameKey(e,grid)) return;
    const d={ArrowUp:n,ArrowDown:-n,ArrowLeft:1,ArrowRight:-1}[e.key];
    if (!d) return;
    e.preventDefault();
    move(board.indexOf(0)+d,stamp(e));
  });
  press(undo,time=>{ if (!drag && history.length) move(history.pop(),time,true); });
  press($('q-show'),()=>{
    if (done || drag) return;
    const tile=tiles[board[Fifteen.show(board,n)]];
    tile.classList.add('hint');
    tile.setAttribute('aria-pressed','true');
    Soli.hintFocus(tile);
  });
  press(daily,()=>begin(day!==Soli.dealDate()));
  press($('q-mix'),()=>begin(false));
  restart(()=>begin(false));
  mode.onchange=art.onchange=$('q-index').onchange=picture;
  size.onchange=()=>begin(!!day);
  begin(new URLSearchParams(location.search).has('daily'));
})();
