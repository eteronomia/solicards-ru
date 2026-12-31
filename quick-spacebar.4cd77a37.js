 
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
  const {$,t,say,number,played,ring,report,restart,press,keys}=Quick;
  const mode=$('q-mode'), duration=$('q-duration'), pad=$('q-space'), retry=$('q-retry');
  const total=$('q-total'), caption=$('q-caption'), action=pad.querySelector('.q-action');
  const tiles=[...pad.querySelectorAll('use')], colors=['q-laid','q-blue','q-gold'];
  const players=[t.p1,t.p2];
  let seconds,duel,first,count,end,frame,restFrom,lastTap;
  const rate=n=>say('pressRate',number(n/seconds,2));
  const key=()=>'solicards-quick-spacebar-'+Soli.edition+'-'+seconds;
   
  function best() {
    Soli.store.register(key(),n=>Number.isSafeInteger(n) && n>0);
    return Number(Soli.store.getItem(key()));
  }
  function time(left) {
    const clock=say('shortSec',number(left,Number(!Number.isInteger(left))));
    Soli.write(caption,duel ? players[Number(first!==null)]+' · '+clock : clock);
  }
  function reset(next=false) {
    if (!next) Soli.round?.();
    cancelAnimationFrame(frame);
    if (!next) first=null;
    duel=mode.value==='duel';
    duration.hidden=mode.value==='free';
    seconds=duration.hidden ? 0 : Number(duration.value);
    count=end=lastTap=0;
    pad.disabled=false;
    for (const tile of tiles) tile.removeAttribute('class');
    total.classList.remove('q-long');
    Soli.write(total,0);
    action.textContent=t.space;
    if (seconds) time(seconds);
    else caption.textContent=t.pattern;
    const record=seconds && !duel && best();
    report(next ? t.p1+' · '+number(first) : record ? say('record',rate(record)) : '');
  }
  function stop(message,label) {
    pad.disabled=true;
    retry.textContent=label;
    report(message,true);
  }
  function finish() {
    if (!duel || first!==null) Soli.told?.(false);
    cancelAnimationFrame(frame);
    ring(true);
    action.textContent=rate(count);
    caption.textContent=duel ? players[Number(first!==null)] : t.over;
    if (!duel) {
      const previous=best();
      if (count>previous) Soli.store.setItem(key(),String(count));
      stop(count>previous ? t.newBest : count===previous ? t.equalBest : say('record',rate(previous)),t.again);
    } else if (first===null) {
      first=count;
      stop('',t.nextPlayer);
    } else {
      caption.textContent=t.p1+' · '+number(first)+'  /  '+t.p2+' · '+number(count);
      stop(first===count ? t.draw : say('wins',players[Number(count>first)]),t.again);
      first=null;
    }
  }
  function tick() {
    const left=end-performance.now();
    if (left<=0) return finish();
    time(Math.ceil(left/100)/10);
    frame=requestAnimationFrame(tick);
  }
  function hit(at) {
    if (pad.disabled) return;
    if (end && at>=end) return finish();
    if (!count && seconds) {
      end=at+seconds*1000;
      frame=requestAnimationFrame(tick);
    }
    const tile=tiles[count%100], color=colors[Math.floor(count/100)%colors.length];
    count++;
    Soli.write(total,number(count));
    if (count===10000) total.classList.add('q-long');
    tile.setAttribute('class',color);
    if (count===1) played();
    ring();
    if (!seconds) {
      if (count%100===0) Soli.write(caption,t.complete);
      if (count>100 && count%100===1) Soli.write(caption,say('nextPattern',number(count+99)));
       
      if (!lastTap || at-lastTap>10000) restFrom=at;
      lastTap=at;
      if (at-restFrom>=120000) {
        action.textContent=t.rest;
        stop('',t.resume);
        lastTap=0;
      }
    }
  }
  function focusPad() { pad.focus({preventScroll:true}); }
  mode.onchange=duration.onchange=$('q-reset').onclick=()=>{reset(); focusPad();};
  $('q-sound').addEventListener('click',focusPad);
  restart(()=>{
    if (seconds) reset(first!==null);
    else {
      pad.disabled=false;
      action.textContent=t.space;
      report();
    }
    focusPad();
  });
  press(pad,hit);
  keys((at,key)=>{
    if (key===' ' || key==='Enter') hit(at);
  });
  if (new URLSearchParams(location.search).has('friend')) mode.value='duel';
  reset();
})();
