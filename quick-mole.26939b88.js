 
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
const Garden = (() => {
   
  function round(seconds,difficulty,random=Math.random) {
    const duration=seconds*1000, slots=[], uses=Array(9).fill(0), free=Array(9).fill(0);
    const gap=[1650,875,530][difficulty], count=Math.floor(duration/gap);
    const limit=difficulty+1, shrink=[560,670,780][difficulty];
    const interval=(duration+shrink)/(count+limit-1.08);
    let previous=-1, nextHedge=3+Math.floor(random()*3);
    for (let i=0;i<count;i++) {
      const start=i*interval;
      const length=Math.min(duration-start,interval*(limit-.08)-i/(count-1)*shrink);
      const choices=free.map((until,k)=>({until,k})).filter(v=>v.until<=start && v.k!==previous);
      const least=Math.min(...choices.map(v=>uses[v.k]));
      const pool=choices.filter(v=>uses[v.k]===least);
      const hill=i===0?4:pool[Math.floor(random()*pool.length)].k;
      const hedge=i===nextHedge;
      if (hedge) nextHedge+=5+Math.floor(random()*4);
      slots.push({hill,hedge,start,end:start+length});
      uses[hill]++;
      previous=hill;
      free[hill]=start+length+160;
    }
    return {duration,slots,hits:0,penalties:0};
  }
  function tap(s,hill,ms) {
    const v=s.slots.find(v=>v.hill===hill && ms>=v.start && ms<v.end && v.hit==null);
    if (!v) return;
    v.hit=ms;
    if (v.hedge) s.penalties++;
    else s.hits++;
    return v;
  }
  const score=s=>s.hits-s.penalties*2;
  const missed=s=>s.slots.filter(v=>!v.hedge && v.hit==null).length;
  return {round,tap,score,missed};
})();

if (typeof document!=='undefined') (() => {
  const {$,t,say,number,played,ring,records,report,restart,press}=Quick;
  const hills=[...document.querySelectorAll('.q-hill')];
  const duration=$('q-duration'),speed=$('q-speed'),go=$('q-go');
  const states=[],dent=[];
  let s,mode,frame,start,paused,done,seconds;
  function show(i,state) {
    if (states[i]===state) return;
    states[i]=state;
    const animal=hills[i].querySelector('.q-animal');
    animal.hidden=!state;
    animal.className='q-animal '+state;
    hills[i].setAttribute('aria-label',hills[i].dataset.key+(state?' '+(state==='hedge'?t.hedgehog:t.moles):''));
  }
  function draw(ms) {
    const left=Math.max(0,Math.ceil((s.duration-ms)/1000));
    if (seconds!==left) {
      seconds=left;
      $('q-clock').textContent=say('shortSec',number(left));
    }
    for (let i=0;i<9;i++) {
      const v=s.slots.find(v=>v.hill===i && v.start<=ms && (v.hit==null?ms<v.end:ms<v.hit+180));
      show(i,!v?'':v.hedge?'hedge':v.hit==null?'mole':'duck');
      hills[i].classList.toggle('q-touched',dent[i]>ms);
    }
  }
  function reset() {
    Soli.round?.();
    cancelAnimationFrame(frame);
    mode=duration.value+'-'+speed.value;
    s=null;
    paused=done=false;
    seconds=null;
    report(t.hedgehog);  
    records(mode,number);
    go.hidden=false;
    go.textContent=t.start;
    go.removeAttribute('data-playing');
    $('q-clock').textContent=say('shortSec',duration.value);
    $('q-score').textContent=number(0);
    for (let i=0;i<9;i++) {
      show(i,i===4?'mole':'');
      dent[i]=0;
      hills[i].classList.remove('q-touched');
    }
  }
  function tick(now) {
    if (now-start<s.duration) {
      draw(now-start);
      frame=requestAnimationFrame(tick);
      return;
    }
    done=true;
    go.hidden=true;
    draw(s.duration+200);
    report(t.over+' · '+t.moles+' '+number(s.hits)+' · '+t.missed+' '+number(Garden.missed(s)),true);
    Soli.told?.(false);
    records(mode,number,Garden.score(s),true);
  }
  function pause() {
    if (!s || done || paused) return;
    cancelAnimationFrame(frame);
    paused=performance.now();
    go.textContent=t.continueGame || t.on;
    go.removeAttribute('data-playing');
  }
  function begin(now) {
    if (done) return;
    if (paused) {
      start+=now-paused;
      paused=false;
    } else if (s) {pause();return;}
    else {
      played(true);
      s=Garden.round(+duration.value,+speed.value);
      start=now;
    }
    go.textContent=t.pause;
    go.setAttribute('data-playing','');
    tick(now);
  }
  function tap(i,now) {
    if (done || paused) return;
    if (!s) begin(now);
    const ms=now-start;
    if (ms<0 || ms>=s.duration) return;
    Soli.moved?.();
    const v=Garden.tap(s,i,ms);
    dent[i]=ms+180;
    if (v) {
      $('q-score').textContent=number(Garden.score(s));
      ring();
    }
    draw(ms);
  }
  hills.forEach((hill,i)=>press(hill,now=>tap(i,now)));
  press(go,begin);
  addEventListener('keydown',e=>{
    if (e.altKey || e.ctrlKey || e.metaKey || e.repeat || e.isComposing || document.querySelector('dialog[open]') ||
        e.target.closest('input,textarea,select') || !/^[1-9]$/.test(e.key)) return;
    e.preventDefault();
    tap(hills.findIndex(h=>h.dataset.key===e.key),Quick.stamp(e));
  });
  addEventListener('blur',pause);
  Soli.onCover(()=>{if (Soli.covered()) pause();});
  restart(reset);
  speed.onchange=duration.onchange=reset;
  reset();
})();
