 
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
  const {$,t,say,number,played,ring,records,report,restart,press,keys}=Quick;
  const panel=$('q-signal'), mode=$('q-mode'), target=$('q-target');
  const pads=[$('q-main'),$('q-far')], tickets=$('q-tickets'), names=$('q-names');
  const clock=$('q-ten'), reading=$('q-reading'), hand=clock.querySelector('.q-hand');
  const standings=$('q-standings'), players=[t.p1,t.p2];
  const ms=n=>say('shortMs',number(n)), seconds=n=>say('shortSec',number(n/1000,3));
  let phase,deadline,frame,green,lockedUntil,times,points,duel,ten,started,turns,results;
  function set(state) {
    phase=panel.dataset.state=state;
    if (state==='idle' || state==='wait') for (const pad of pads) pad.classList.remove('q-point','q-early');
    for (const pad of [...pads,clock]) pad.disabled=state==='done';
  }
  function label(pad,who,action) {
    pad.querySelector('.q-who').textContent=who;
    pad.querySelector('.q-action').textContent=action;
  }
  function signal(action) {
    if (duel) pads.forEach((pad,i)=>label(pad,players[i]+' · '+points[i],action));
    else label(pads[0],say('of5',Math.min(5,times.length+1)),action);
  }
  function reset() {
    Soli.round?.();
    clearTimeout(deadline);
    cancelAnimationFrame(frame);
    panel.dataset.mode=mode.value;
    duel=mode.value==='duel';
    ten=mode.value==='ten';
    pads[0].hidden=ten;
    pads[1].hidden=target.hidden=!duel;
    clock.hidden=names.hidden=!ten;
    target.disabled=false;
    lockedUntil=0;
    times=[];
    points=[0,0];
    set('idle');
    results=[];
    turns=[];
    tickets.replaceChildren();
    standings.replaceChildren();
    report();
    $('q-records').hidden=true;
    $('q-records').replaceChildren();
    if (ten) {
      dial(0);
      label(clock,t.ten,t.start);
      records('ten',seconds);
    } else {
      signal(t.start);
      if (!duel) records('one',ms);
    }
  }
  function arm() {
    set('wait');
    signal(t.wait);
    report();
    target.disabled=true;
    played(true);
    const delay=2000+crypto.getRandomValues(new Uint32Array(1))[0]/4294967296*4000;
    deadline=setTimeout(()=>{
      frame=requestAnimationFrame(()=>{
         
        panel.dataset.state=phase='go';
        for (const pad of pads) if (!pad.hidden) pad.querySelector('.q-action').textContent=t.now;
        green=performance.now();
      });
    },delay);
  }
  function hit(at,side) {
    if (ten || at<lockedUntil || phase==='done') return;
    if (phase!=='wait' && phase!=='go') return arm();
     
    lockedUntil=at+350;
    clearTimeout(deadline);
    cancelAnimationFrame(frame);
    Soli.moved?.();
    const early=phase==='wait' || at<green;
    set(early?'early':'review');
    const elapsed=early?0:at-green;
    ring();
    if (duel) {
      const winner=early?1-side:side;
      const done=++points[winner]===Number(target.value);
      pads[winner].classList.add('q-point');
      if (early) pads[side].classList.add('q-early');
      const reason=early ? players[side]+' · '+t.early+' · '+players[winner]+' +1' : say('faster',players[winner])+' · '+ms(elapsed);
      signal(t.on);
      if (done) pads.forEach((pad,i)=>pad.querySelector('.q-action').textContent=i===winner?'+1':early?t.early:'');
      report(reason,done);
      if (done) Soli.told?.(false);
      if (done) set('done');
      return;
    }
    if (early) {
      signal(t.again);
      report(t.early);
      return;
    }
    times.push(elapsed);
    const ticket=document.createElement('span');
    ticket.textContent=ms(elapsed);
    tickets.append(ticket);
    if (times.length<5) {
      signal(t.on);
      report();
    } else {
      const mean=times.reduce((a,b)=>a+b)/5;
      set('done');
      label(pads[0],say('of5',5),'');
      report(t.average+' · '+ms(mean),true);
      Soli.told?.(false);
      records('one',ms,mean);
    }
  }
  names.querySelector('button').onclick=e=>{
    const input=names.querySelector('input').cloneNode();
    input.value='';
    input.placeholder=t.p1.replace('1',names.children.length);
    input.setAttribute('aria-label',input.placeholder);
    e.currentTarget.before(input);
    input.focus();
  };
  function dial(elapsed) {
    Soli.write(reading,number(elapsed/1000,3));
    hand.setAttribute('transform','rotate('+(elapsed*.006)+')');
  }
  function tick() {
    const elapsed=performance.now()-started;
    if (elapsed>=3000) {
      set('blank');
      reading.textContent='';
      report(t.hidden);
      return;
    }
    dial(elapsed);
    frame=requestAnimationFrame(tick);
  }
  function watch(at) {
    if (!ten || phase==='done' || at<lockedUntil) return;
    if (phase!=='running' && phase!=='blank') {
      if (!turns.length) turns=Array.from(names.querySelectorAll('input'),input=>input.value.trim()).filter(Boolean);
      names.hidden=true;
      started=at;
      set('running');
      label(clock,turns.length?say('turn',turns[results.length]):t.ten,t.stop);
      report();
      played();
      tick();
      return;
    }
    cancelAnimationFrame(frame);
    lockedUntil=at+350;
    const elapsed=Math.round(at-started), diff=Math.abs(10000-elapsed);
    const line=diff ? say('off',number(diff/1000,3)) : t.exact;
    const name=turns[results.length];
    results.push({name,elapsed,diff,line});
    results.sort((a,b)=>a.diff-b.diff);
    const done=results.length>=turns.length;
    set(done?'done':'review');
    dial(elapsed);
    label(clock,done ? t.ten : say('turn',turns[results.length]),done ? line : t.start);
    if (turns.length>1) {
      standings.replaceChildren();
      for (const row of results) {
        const li=document.createElement('li');
        li.textContent=row.name+' · '+seconds(row.elapsed)+' · '+row.line;
        standings.append(li);
      }
    }
    const leaders=results.filter(row=>row.diff===results[0].diff).map(row=>row.name);
    report(done ? turns.length>1 ? say('closest',leaders.join(' / ')) : '' : line,done);
    Soli.told?.(false);
    records('ten',seconds,diff);
    ring(true);
  }
   
  pads.forEach((pad,i)=>press(pad,at=>hit(at,i),(at,e)=>hit(at,Number(duel && e.key==='Enter'))));
  press(clock,watch);
  keys((at,key)=>{
    if (ten) {
      if (key===' ' || key==='Enter') watch(at);
    } else if (duel || key===' ' || key==='Enter') hit(at,Number(duel && (key==='ArrowRight' || key==='Enter')));
  });
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden && (phase==='wait' || phase==='go')) {
      clearTimeout(deadline);
      cancelAnimationFrame(frame);
      set('idle');
      target.disabled=points.some(Boolean);
      signal(t.start);
    }
  });
  mode.onchange=target.onchange=reset;
  if (new URLSearchParams(location.search).has('friend')) mode.value='duel';  
  restart(()=>{
    reset();
    (ten?clock:pads[0]).focus({preventScroll:true});
  });
  reset();
})();
