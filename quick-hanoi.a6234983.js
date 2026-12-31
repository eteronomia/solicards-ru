const Hanoi = (() => {
   
  function move(pegs,from,to) {
    const top=pegs.indexOf(from), below=pegs.indexOf(to);
    if (!Number.isInteger(to) || to<0 || to>2 || top<0 || from===to || (below>=0 && below<top)) return false;
    pegs[top]=to;
    return true;
  }
  function solution(pegs) {
    const a=pegs.slice(), steps=[];
     
     
    function gather(i,to) {
      if (i<0) return;
      const from=a[i];
      if (from!==to) {
        gather(i-1,3-from-to);
        steps.push([from,to]);
        a[i]=to;
      }
      gather(i-1,to);
    }
    gather(a.length-1,2);
    return steps;
  }
  return {move,solution};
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
  const {$,t,say,number,motion,played,ring,records,report,restart,press}=Quick;
  const count=$('q-count-discs'), speed=$('q-speed'), undo=$('q-undo'), solution=$('q-solution');
  const board=$('q-pegs'), pins=[...board.querySelectorAll('button')], stand=$('q-stand');
  const discs=Array.from({length:8},(_,i)=>$('disc-'+i));
  const tools=board.parentElement.querySelector('.q-tools');
  const pace=()=>({slow:1500,normal:850,fast:360})[speed.value];
  const transform=(x,y)=>'translate('+x+'px,'+y+'px)';
  let pegs,history,selected,drag,auto,timer,assisted,done;

  function position(i) {
    const n=pegs.slice(i).filter(p=>p===pegs[i]).length;
    return {x:130+230*pegs[i],y:340-26*n};
  }
  function draw() {
    pegs.forEach((p,i)=>{
      const {x,y}=position(i);
      discs[i].style.transform=transform(x,y-(selected===p && pegs.indexOf(p)===i ? 16 : 0));
    });
    pins.forEach((pin,p)=>{
      const stack=pegs.flatMap((v,i)=>v===p?[number(i+1)]:[]);
      pin.setAttribute('aria-pressed',selected===p);
      pin.setAttribute('aria-label','ABC'[p]+' · '+t.discs+' '+(stack.join(', ')||'0'));
    });
    $('q-moves').textContent=number(history.length);
    undo.disabled=!history.length;
  }
  function clearMotion() {
    for (const disc of discs) {
      for (const a of disc.getAnimations()) a.cancel();
      disc.classList.remove('loose');
    }
  }
  function stop() {
    clearTimeout(timer);
    auto=null;
    solution.textContent=t.solution;
  }
  function begin() {
    Soli.round?.();
    stop();
    clearMotion();
    report();
    drag=null;
    selected=-1;
    done=assisted=tools.hidden=false;
    const n=Number(count.value);
    pegs=Array(n).fill(0);
    history=[];
    discs.forEach((disc,i)=>disc.toggleAttribute('hidden',i>=n));
    $('q-least').textContent=say('least',number(2**n-1));
    records(n,number);
    draw();
  }
  function finish() {
    stop();
    done=tools.hidden=true;
    report(t.tower,true);
    Soli.told?.(!assisted);
    if (!assisted) records(pegs.length,number,history.length);
    Soli.hintFocus($('q-retry'));
  }
  function swing(i,from,up,wrong=false) {
    const disc=discs[i], to=position(i);
    const duration=motion.matches ? 0 : auto ? Math.min(490,pace()*.78) : wrong?210:340;
    if (!duration) {
      disc.classList.remove('loose');
      if (!wrong) ring(false,true);
      return;
    }
    const frames=[{transform:transform(from.x,from.y)}];
    if (!wrong || up) {
      if (up && from.y>26) frames.push({transform:transform(from.x,26),offset:.23});
      if (!up) frames.push({transform:transform(from.x,26),offset:.32});
      frames.push({transform:transform(to.x,26),offset:.66});
    }
    frames.push({transform:transform(to.x,to.y)});
    disc.classList.add('loose');
    const move=disc.animate(frames,{duration,easing:'ease-in-out'});
    move.onfinish=()=>{
      disc.classList.remove('loose');
      if (!wrong) ring(false,true);
    };
  }
  function transfer(from,to,back=false,held=null) {
    clearMotion();
    const i=pegs.indexOf(from), origin=held || position(i);
    if (!held && selected===from) origin.y-=16;
    selected=-1;
    const valid=Hanoi.move(pegs,from,to);
    report(valid?'':t.wrong);
    if (valid) {
      if (!history.length && !back) played();
      if (!back) history.push([from,to]);
    }
    draw();
    swing(i,origin,!!held,!valid);
    if (pegs.every(p=>p===2)) finish();
  }
  function tap(p) {
    if (done) return;
    stop();
    clearMotion();
    report();
    if (selected>=0 && p!==selected) return transfer(selected,p);
    selected=selected===p || !pegs.includes(p) ? -1 : p;
    draw();
  }
  pins.forEach((button,p)=>{
    button.onpointerdown=e=>{
      if (done || drag || e.button || !e.isPrimary) return;
      e.preventDefault();
      if (selected>=0 || !pegs.includes(p)) return tap(p);
      button.setPointerCapture(e.pointerId);
      drag={p,id:e.pointerId,x:e.clientX,y:e.clientY,rect:stand.getBoundingClientRect()};
      tap(p);
    };
    button.onpointermove=e=>{
      if (drag?.id!==e.pointerId) return;
      if (!drag.held && Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6) return;
      const i=pegs.indexOf(p), disc=discs[i], origin=position(i);
      const dx=(e.clientX-drag.x)*720/drag.rect.width;
      const edge=38+9*i;
      const x=Math.max(edge,Math.min(720-edge,origin.x+dx));
      if (!drag.held) {
        disc.classList.add('loose');
         
        if (!motion.matches) disc.animate([
          {transform:transform(0,origin.y-16-26)}, {transform:transform(0,0)}
        ],{composite:'add',duration:125,easing:'ease-out'});
      }
      drag.held={x,y:26};
      disc.style.transform=transform(x,26);
    };
    button.onpointerup=button.onpointercancel=button.onlostpointercapture=e=>{
      if (drag?.id!==e.pointerId) return;
       
      if (!drag.held && e.type==='pointerup') button.onpointermove(e);
      const {held,rect:r}=drag;
      drag=null;
      if (!held && e.type==='pointerup') return;
      const i=pegs.indexOf(p), to=Math.floor(3*(e.clientX-r.left)/r.width);
      if (held) held.y=new DOMMatrix(getComputedStyle(discs[i]).transform).m42;
      if (e.type==='pointerup' && to!==p && to>=0 && to<3 && e.clientY>=r.top-40 && e.clientY<=r.bottom+20)
        return transfer(p,to,false,held);
      selected=-1;
      clearMotion();
      draw();
      if (held) swing(i,held,true,true);
    };
    button.onclick=e=>{ if (!drag && !e.detail && !e.pointerType) tap(p); };
    button.onkeydown=e=>{
      if (e.key==='ArrowRight' || e.key==='ArrowLeft') {
        e.preventDefault();
        pins[(p+(e.key==='ArrowRight'?1:2))%3].focus();
      } else if (e.key==='Escape') { selected=-1; draw(); }
    };
  });
  function next() {
    const [from,to]=auto.shift();
    transfer(from,to);
    if (auto?.length) timer=setTimeout(next,pace());
  }
  press(solution,()=>{
    if (drag || done) return;
    if (auto) return stop();
    solution.textContent=t.stop;
    assisted=true;
    auto=Hanoi.solution(pegs);
    next();
  });
  press(undo,()=>{
    if (drag || !history.length) return;
    stop();
    const [from,to]=history.pop();
    transfer(to,from,true);
  });
  count.onchange=begin;
  press($('q-reset'),begin);
  restart(begin);
  begin();
})();
