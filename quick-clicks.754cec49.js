 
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
  const {$,t,number,say,motion,played,ring,records,report,restart,press,keys}=Quick;
  const pad=$('q-count'), action=pad.querySelector('.q-action'), left=$('q-left'), menu=$('q-duration');
  const wheels=[...pad.querySelectorAll('.q-wheels b')], lever=pad.querySelector('.q-lever');
  const format=n=>number(n,1);
  const rateLabel=n=>format(n)+' CPS';
  let frame,end,seconds,count,done,stroke;
   
  for (const wheel of wheels) {
    wheel.replaceChildren();
    for (let digit=0;digit<10;digit++) {
      const face=document.createElement('span');
      face.textContent=digit;
      face.style.transform='rotateX('+digit*36+'deg) translateZ(34cqw)';
      wheel.append(face);
    }
  }
  function show() {
    wheels.forEach((wheel,i)=>{
      const turns=Math.floor(count/10**(3-i));
      const digit=String(turns%10);
      if (wheel.dataset.digit===digit && count) return;
      wheel.dataset.digit=digit;
      wheel.style.transition=count && !motion.matches ? 'transform 60ms ease-out' : 'none';
      wheel.style.transform='translateZ(-34cqw) rotateX('+(-36*turns)+'deg)';
    });
    if (!motion.matches && count) {
      stroke?.cancel();
      stroke=lever.animate([{transform:'translateY(0)'},{transform:'translateY(17px)'},{transform:'translateY(0)'}],65);
    }
  }
  function reset() {
    Soli.round?.();
    cancelAnimationFrame(frame);
    seconds=Number(menu.value);
    done=pad.disabled=action.hidden=false;
    end=count=0;
    show();
    action.textContent=t.tap;
    left.textContent=menu.selectedOptions[0].text;
    report();
    records(seconds,rateLabel);
  }
  function finish() {
    done=pad.disabled=action.hidden=true;
    ring(true);
    cancelAnimationFrame(frame);
    left.textContent=t.over;
    const rate=count/seconds;
    report(t.clicks+' '+count+' · '+say('perSecond',format(rate)),true);
    Soli.told?.(false);
    records(seconds,rateLabel,rate,true);
  }
  function tick() {
    const remaining=end-performance.now();
    if (remaining<=0) return finish();
    const label=say('shortSec',format(Math.ceil(remaining/100)/10));
    Soli.write(left,label);
    frame=requestAnimationFrame(tick);
  }
  function hit(at) {
    if (done) return;
    if (!end) {
      end=at+seconds*1000;
      played();
      frame=requestAnimationFrame(tick);
    }
    if (at>=end) return finish();
    count++;
    show();
    ring();
  }
  function cancelAttempt() {
    if (end && !done) reset();
  }
  Soli.onCover(()=>{ if (Soli.covered()) cancelAttempt(); });
  addEventListener('pagehide',cancelAttempt);
  press(pad,hit);
  keys((at,key)=>{if (key===' ' || key==='Enter') hit(at);});
  menu.onchange=()=>{reset();pad.focus({preventScroll:true});};
  restart(()=>{reset();pad.focus({preventScroll:true});});
  reset();
})();
