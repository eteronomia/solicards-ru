 
const Quick = (() => {
  const $ = id => document.getElementById(id);
  const {game,t} = JSON.parse($('cfg').textContent);
  const lang = document.documentElement.lang;
  const formats = [];
  function number(n,digits=0) {
    formats[digits] ||= new Intl.NumberFormat(lang,{minimumFractionDigits:digits,maximumFractionDigits:digits,useGrouping:false});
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
      audio ||= new AudioContext();
      if (audio.state==='suspended') audio.resume().catch(()=>{});
    } catch {}
  }
  function ring(bell=false) {
    if (!enabled || !audio) return;
    const at = audio.currentTime;
    for (const pitch of bell ? [870,1743,2240] : [460]) {
      const o=audio.createOscillator(), gain=audio.createGain(), end=at+(bell ? .58 : .04);
      o.frequency.value=pitch;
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
  function played() {
    unlock();
    Soli.played();
  }
  function records(mode,format,score,higher=false) {
    const key='solicards-quick-'+game+'-'+mode;
    const day=new Date().toDateString(), fair=n=>Number.isFinite(n) && n>=0;
    Soli.store.register?.(key,v=>v && typeof v.day==='string' && fair(v.best) && Array.isArray(v.last) && v.last.length<6 && v.last.every(fair));
    let row=JSON.parse(load(key));
    if (score!==undefined) {
      const best = row?.day===day ? (higher ? Math.max : Math.min)(row.best,score) : score;
      row={day,best,last:[score,...(row?.last||[]).slice(0,4)]};
      keep(key,JSON.stringify(row));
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
  return {$,t,number,say,motion,played,ring,records,report,restart,press,keys};
})();
(() => {
  const {$,t,say,number,played,ring,records,report,restart,press}=Quick;
  const grid=$('q-grid'), size=$('q-size'), mode=$('q-mode'), easy=$('q-easy');
  const next=$('q-next'), clock=$('q-time'), sequence=$('q-sequence');
  const format=ms=>say('shortSec',number(ms/1000,1));
  let wrong,order,step,width,started,frame,key,dual;
  function tick() {
    Soli.write(clock,format(performance.now()-started));
    frame=requestAnimationFrame(tick);
  }
  function prompt() {
    const n=order[step];
    next.textContent=n && !dual ? say('next',n) : step+' / '+order.length;
    if (!dual) return;
    sequence.replaceChildren();
     
    const start=Math.min(step,order.length-4);
    for (const value of order.slice(start,start+4)) {
      const item=document.createElement('b');
      item.className=value%2?'q-up':'q-down';
      if (value===n) item.classList.add('q-current');
      item.textContent=(value===n?say('next',value):value)+(value%2?' ↑':' ↓');
      sequence.append(item);
    }
  }
  function take(cell,n,at) {
    if (step===order.length) return;
    if (order[step]!==n) {
      grid.classList.add('q-wrong');
      clearTimeout(wrong);
      wrong=setTimeout(()=>grid.classList.remove('q-wrong'),220);
      return;
    }
    if (!step) {
      started=at;
      $('q-retry').hidden=false;  
      played();
      frame=requestAnimationFrame(tick);
    }
    cell.classList.add('q-found');
    step++;
    prompt();
    if (step===order.length) {
      cancelAnimationFrame(frame);
      cell.classList.add('q-last');
      const ms=at-started;
      clock.textContent=format(ms);
      easy.disabled=true;
      report(t.time+' '+format(ms),true);
      records(key,format,ms);
      ring(true);
    } else ring();
  }
  function reset() {
    cancelAnimationFrame(frame);
    step=0;
    width=Number(size.value);
    const count=width*width;
    dual=mode.value==='twoColours';
    easy.disabled=false;
    const values=Array.from({length:count},(_,i)=>i+1);
     
    order=dual ? values.map(n=>n%2?n:count-count%2+2-n) : mode.value==='order' ? [...values] : [...values].reverse();
    for (let i=count-1;i>0;i--) {
      const j=Math.floor(Math.random()*(i+1));
      [values[i],values[j]]=[values[j],values[i]];
    }
    clock.textContent=format(0);
    sequence.hidden=!dual;
    prompt();
    grid.classList.remove('q-wrong');
    grid.style.setProperty('--size',width);
    grid.replaceChildren();
    values.forEach((n,i)=>{
      const cell=document.createElement('button');
      cell.textContent=n;
      cell.tabIndex=i===0?0:-1;
      if (dual && n%2) cell.className='q-red';
      cell.onfocus=()=>{
        grid.querySelector('[tabindex="0"]').tabIndex=-1;
        cell.tabIndex=0;
      };
      press(cell,at=>take(cell,n,at));
      grid.append(cell);
    });
    report();
    marking();
  }
  function marking() {
    grid.classList.toggle('q-simple',easy.checked);
     
    if (!step || easy.checked) key=[width,mode.value,Number(easy.checked)].join('-');
    records(key,format);
  }
  grid.onkeydown=e=>{
    const delta={ArrowUp:-width,ArrowDown:width,ArrowLeft:-1,ArrowRight:1}[e.key];
    if (!delta) return;
    e.preventDefault();
    const i=Array.prototype.indexOf.call(grid.children,e.target);
    grid.children[i+delta]?.focus({preventScroll:true});
  };
  easy.onchange=marking;
  mode.onchange=size.onchange=reset;
  restart(()=>{reset();grid.firstChild.focus({preventScroll:true});});
  reset();
})();
