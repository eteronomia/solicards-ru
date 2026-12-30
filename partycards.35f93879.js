 
 
function fitPartyText(faces,large,pair) {
  if (!faces.length) return;
  const max=Math.min(...faces.map(f=>Math.min(f.clientWidth*(pair ? .164 : .108),f.clientHeight*.31)));
  let low=16, high=Math.ceil(Math.min(large?76:54,max*(large?1.32:1)));
  const set=n=>faces.forEach(f=>f.style.fontSize=n+'px');
  faces.forEach(f=>f.style.overflowWrap='normal');
  while (low<high) {
    const mid=Math.ceil((low+high)/2);
    set(mid);
    if (faces.some(f=>f.scrollHeight>f.clientHeight || f.scrollWidth>f.clientWidth)) high=mid-1;
    else low=mid;
  }
  faces.forEach(f=>f.style.overflowWrap='anywhere');
  set(low);
  while (low>10 && faces.some(f=>f.scrollHeight>f.clientHeight || f.scrollWidth>f.clientWidth)) set(--low);
}
(() => {
  const $ = id=>document.getElementById('pc-'+id);
  const {kind,t,groups,player,marks,name} = JSON.parse(document.getElementById('cfg').textContent);
  const choice=kind==='truthdare', pair=kind==='rather'||kind==='this', mime=kind==='mime';
  const stacks=$('stacks'), piles=[...stacks.querySelectorAll('button')], types=['truth','dare'];
  const key='solicards-party-'+Soli.edition+'-'+kind;
  const fresh = {group:Object.keys(groups)[0],seen:[],card:null,pick:null,names:[],hands:[],seat:0,random:false,fingers:false,large:false};
  const matches = (i,g)=>g==='mixed'||PartyCards[i][0]===g;
  const index=n=>Number.isInteger(n) && n>=0 && n<1000;
  const valid=s=>s && typeof s.group==='string' && Array.isArray(s.seen) && s.seen.every(index) &&
    new Set(s.seen).size===s.seen.length && (s.card===null || s.card===s.seen.at(-1) && index(s.card)) &&
    [null,'truth','dare'].includes(s.pick) && Array.isArray(s.names) && s.names.length<=50 &&
    s.names.every(n=>typeof n==='string' && n.length<=64) && index(s.seat) && s.seat<Math.max(1,s.names.length) &&
    Array.isArray(s.hands) && s.hands.length===s.names.length && s.hands.every(n=>index(n) && n<=10) &&
    [s.random,s.fingers,s.large].every(b=>typeof b==='boolean');
  function restore() {
    try {
      const s=JSON.parse(sessionStorage.getItem(key));
      if (valid(s) && Object.hasOwn(groups,s.group) && s.seen.every(i=>PartyCards[i]) &&
          (!s.pick || choice && (s.card!==null || PartyCards.some(([g,k],i)=>matches(i,s.group) && k===s.pick && !s.seen.includes(i)))) &&
          (s.card===null || matches(s.card,s.group) && (!choice || PartyCards[s.card][1]===s.pick))) return s;
    } catch {}
    return fresh;
  }
   
  try { localStorage.removeItem(key); } catch {}
  const state=restore();
  function save() { try { sessionStorage.setItem(key,JSON.stringify(state)); } catch {} }
  const ids=PartyCards.map((_,i)=>i);
  const pool=()=>ids.filter(i=>matches(i,state.group));
  const remaining=()=>pool().filter(i=>!state.seen.includes(i));
  const sample=list=>list[Math.floor(Math.random()*list.length)];
  const current=()=>PartyCards[state.card];
  Soli.round?.(pool().length>remaining().length);
  let selected=-1, holding=false, clock, lock, requesting=false, playing=false;
  async function wake() {
    if (!playing || document.hidden || requesting || lock && !lock.released) return;
    requesting=true;
    try {
      lock=await navigator.wakeLock.request('screen');
      if (!playing) lock.release();
    } catch { $('sleep').hidden=false; }
    finally { requesting=false; }
  }
  function stop() { playing=false; lock?.release(); }
  function start() {
    if (!remaining().length && !mime) return;
    playing=true;
    Soli.played();
    wake();
  }
  $('sleep').hidden=!!navigator.wakeLock;
  document.addEventListener('visibilitychange',()=>document.hidden?hideWord():wake());
  addEventListener('pagehide',()=>{ hideWord(); stop(); });
  addEventListener('blur',hideWord);

  function resetClock() {
    clearInterval(clock);
    clock=null;
    if (mime) {
      $('clock').textContent='▷ 1:00';
      $('clock').setAttribute('aria-pressed','false');
    }
    if (kind==='likely') $('point').textContent='1 · 2 · 3';
  }
  if (mime) $('clock').onclick=()=>{
    if (clock) { resetClock(); if (!remaining().length) stop(); return; }
    start();
    const until=Date.now()+60000;
    $('clock').setAttribute('aria-pressed','true');
    const tick=()=>{
      const n=Math.max(0,Math.ceil((until-Date.now())/1000));
      Soli.write($('clock'),n===60?'1:00':'0:'+String(n).padStart(2,'0'));
      if (!n) { resetClock(); $('clock').textContent='0:00'; if (!remaining().length) stop(); }
    };
    clock=setInterval(tick,200);
    tick();
  };
  if (kind==='likely') $('point').onclick=()=>{
    resetClock();
    let n=1;
    $('point').textContent='1';
    clock=setInterval(()=>{
      $('point').textContent=String(++n)+(n===3?'!':'');
      if (n===3) { clearInterval(clock); clock=null; }
    },850);
  };

  function fit() {
    const faces=piles.filter(p=>!p.hidden && p.classList.contains('pc-open')).map(p=>p.querySelector('strong'));
    fitPartyText(faces,state.large,pair);
  }
  new ResizeObserver(fit).observe(stacks);
  document.fonts.ready.then(fit);
  function fingerResult() {
    if (kind!=='never' || !state.fingers || state.names.length<2) return '';
    const left=state.names.filter((_,i)=>state.hands[i]>0);
    if (left.length>1) return '';
    return left.length?t.wins.replace('{name}',()=>'\u2068'+left[0]+'\u2069'):t.tie;
  }
  function draw(animate=false) {
    const result=fingerResult();
    const row=current(), left=remaining(), finished=!left.length;
    const showing=!!row && (!mime || holding);
    const focus=piles.indexOf(document.activeElement);
    const turns=!result && (!finished || row) && state.names[state.seat];
    $('seat').textContent=turns?t.turn.replace('{name}',()=>'\u2068'+turns+'\u2069'):'';
    $('lead').textContent=choice && state.pick?t[state.pick]:kind==='rather'||kind==='likely'?t[kind]:'';
    stacks.classList.toggle('pc-double',pair||choice && !state.pick);
    stacks.classList.toggle('pc-big',state.large);
    stacks.classList.toggle('pc-done',finished);
    stacks.hidden=finished && !row;
    $('lead').hidden=stacks.hidden;
    const reduction=matchMedia('(prefers-reduced-motion: reduce)').matches;
    piles.forEach((pile,i)=>{
      const up=pile.querySelector('.pc-up'), down=pile.querySelector('.pc-down');
      const available=choice?left.filter(j=>PartyCards[j][1]===types[i]):left;
      pile.hidden=choice && !!state.pick && state.pick!==types[i];
      pile.disabled=choice && !state.pick && !available.length;
      const open=showing && !pile.hidden;
      const word=open?row[pair?2+i:2]:'';
      up.querySelector('strong').textContent=word;
      up.querySelectorAll('i').forEach(e=>e.textContent=marks[i]);
      const action=choice && !state.pick?t[types[i]]:mime?t.hold:t.flip;
      down.firstChild.textContent=pair?marks[i]:action;
      pile.setAttribute('aria-label',open?word:action);
      up.setAttribute('aria-hidden',String(!open));
      down.setAttribute('aria-hidden',String(open));
      pile.classList.toggle('pc-open',open);
      if (pair) pile.setAttribute('aria-pressed',String(selected===i));
      const count=available.length-(row?0:1);
      const depth=Math.max(0,Math.ceil(5*count/pool().length));
      pile.style.setProperty('--depth',depth+'px');
      pile.classList.toggle('pc-last',count<=0);
      if (open && animate && !reduction && !mime)
        pile.firstChild.animate([{transform:'rotateY(0)'},{transform:'rotateY(180deg)'}],{duration:380,easing:'ease-in-out'});
    });
    if (focus>=0 && piles[focus].hidden) piles.find(p=>!p.hidden)?.focus({preventScroll:true});
    $('left').hidden=finished || !!result;
    $('left').textContent=t.left.replace('{n}',left.length);
    $('next').hidden=!!result || finished || !row && (mime||choice && !state.pick);
    $('next').textContent=row?t.next:t.flip;
    if ($('point')) $('point').hidden=kind!=='likely'||!row;
     
    if (mime) $('clock').hidden=stacks.hidden;
     
    $('skip').hidden=!!result || stacks.hidden;
    $('skip').style.visibility=row || state.pick ? '' : 'hidden';
    $('next').style.visibility=row || pair ? '' : 'hidden';
    const over=finished || !!result;
    if (over) Soli.told?.(false);
    $('again').hidden=!over;
    $('clear').hidden=!over || !state.names.length;
    $('end').textContent=result || t.empty;
    $('end').hidden=!over;
    if (over && !holding && !clock) stop();
    renderHands();
    if (showing) fit();
  }
  function take() {
    const n=sample(remaining().filter(i=>!state.pick || PartyCards[i][1]===state.pick));
    if (n===undefined) return;
    state.card=n;
    state.seen.push(n);
  }
  function advance(skip) {
    resetClock();
    start();
    selected=-1;
    if (skip && !current() && !state.pick) take();
    if (!skip && current() && state.names.length>1) {
      const next=state.names.map((_,i)=>(state.seat+i+1)%state.names.length)
        .filter(i=>i!==state.seat && (!state.fingers || state.hands[i]));
      if (next.length) state.seat=state.random?sample(next):next[0];
    }
    state.pick=state.card=null;
    holding=false;
    if (!choice && !mime) take();
    save();
    draw(true);
  }
  function reveal(i) {
    if (fingerResult()) return;
    start();
    if (choice && !state.pick) {
      state.pick=types[i];
      save();
      draw();
    } else if (current() && pair) {
      selected=i;
      piles.forEach((p,j)=>p.setAttribute('aria-pressed',String(i===j)));
    } else if (current()) {
      if (remaining().length) advance(false);
    } else { take(); save(); draw(true); }
  }
  if (!mime) piles.forEach((p,i)=>p.onclick=()=>reveal(i));
  $('skip').onclick=()=>advance(true);
  $('next').onclick=()=>current()?advance(false):reveal(state.pick==='dare'?1:0);
  $('again').onclick=()=>{
    state.seen=state.seen.filter(i=>!matches(i,state.group));
    state.hands.fill(10);
    changeDeck(state.group);
    piles[0].focus({preventScroll:true});
  };
  function changeDeck(group) {
    Soli.round?.();
    resetClock();
    selected=-1;
    holding=false;
    if (fingerResult()) state.hands.fill(10);
    state.group=group;
    state.card=state.pick=null;
    save(); draw();
  }
  if ($('group')) {
    $('group').value=state.group;
    $('group').onchange=e=>changeDeck(e.target.value);
  }

   
  function hideWord() {
    if (!holding) return;
    holding=false;
    draw();
  }
  if (mime) {
    const card=piles[0];
    const show=()=>{
      if (holding) return;
      start();
      holding=true;
      if (!current()) { take(); save(); }
      draw();
    };
    card.oncontextmenu=e=>e.preventDefault();
    card.onpointerdown=e=>{
      if (!e.isPrimary || e.button!==0) return;
      card.setPointerCapture(e.pointerId);
      show();
    };
    card.onlostpointercapture=card.onpointercancel=card.onpointerup=card.onblur=hideWord;
    card.onkeydown=e=>{
      if ([' ','Enter'].includes(e.key)) { e.preventDefault(); if (!e.repeat) show(); }
    };
    card.onkeyup=e=>{ if ([' ','Enter'].includes(e.key)) hideWord(); };
  }

  function renderHands() {
    const tray=$('hands');
    if (!tray) return;
    tray.hidden=!state.fingers;
    tray.replaceChildren();
    if (tray.hidden) return;
    tray.append(t.fingers);
    state.names.forEach((who,i)=>{
      const row=document.createElement('div'), label=document.createElement('bdi');
      label.textContent=who;
      row.append(label);
      for (const delta of [-1,1]) {
        const b=document.createElement('button');
        b.textContent=delta<0?'−':'+';
        b.setAttribute('aria-label',who+' '+b.textContent);
        b.disabled=state.hands[i]+delta<0 || state.hands[i]+delta>10;
        b.onclick=()=>{
          state.hands[i]+=delta;
          save(); draw();
          if (fingerResult()) $('end').scrollIntoView({block:'nearest'});
          tray.children[i].querySelectorAll('button')[delta<0?0:1].focus({preventScroll:true});
        };
        if (delta>0) row.append(String(state.hands[i]));
        row.append(b);
      }
      tray.append(row);
    });
    if (state.hands.some(n=>n<10)) {
      const reset=document.createElement('button');
      reset.textContent=t.fingers+' ↻ 10';
      reset.onclick=()=>{ state.hands.fill(10); save(); draw(); };
      tray.append(reset);
    }
  }
  function field(value='') {
    const input=document.createElement('input');
    input.type='text'; input.dir='auto'; input.maxLength=64;
    input.placeholder=player.replace('{}',$('inputs').childElementCount+1);
    input.setAttribute('aria-label',input.placeholder);
    input.autocomplete='off'; input.spellcheck=false;
    input.value=value;
    $('inputs').append(input);
    $('add').disabled=$('inputs').childElementCount>=50;
    return input;
  }
  document.getElementById('new').onclick=()=>{
    $('inputs').replaceChildren();
    (state.names.length?state.names:['','']).forEach(n=>field(n));
    $('random').checked=state.random;
    $('large').checked=state.large;
    if ($('fingers')) $('fingers').checked=state.fingers;
    $('setup').showModal();
  };
  $('add').onclick=()=>field().focus();
  function sit() {
    const fingers=!!$('fingers')?.checked;
    const names=[...$('inputs').children].map(input=>input.value.trim() || (fingers?input.placeholder:'')).filter(Boolean);
    const random=$('random').checked;
    if (names.join('\n')!==state.names.join('\n') || random!==state.random) {
      state.seat=random && names.length?Math.floor(Math.random()*names.length):0;
      state.hands=names.map((n,i)=>state.names[i]===n?state.hands[i]:10);
    }
    Object.assign(state,{names,random,fingers,large:$('large').checked});
    save(); draw();
    $('setup').close();
  }
  function clearNames() {
    Object.assign(state,{names:[],hands:[],seat:0,fingers:false});
    $('inputs').replaceChildren();
    save();draw();
  }
  $('clear').onclick=clearNames;
  $('none').onclick=()=>{clearNames();$('setup').close();};
  $('setup').querySelector('form').onsubmit=e=>{ e.preventDefault(); sit(); };
  document.querySelectorAll('.pc-close').forEach(b=>b.onclick=()=>b.closest('dialog').close());

  function sheets(group,backs) {
    const rows=PartyCards.filter((_,i)=>matches(i,group));
    const paper=$('sheets');
    paper.replaceChildren();
    for (let i=0;i<rows.length;i+=12) {
      const sheet=document.createElement('section');
      for (const [g,type,a,b] of rows.slice(i,i+12)) {
        const cell=document.createElement('div'), title=document.createElement('small');
        title.textContent=(choice?t[type]:type==='rather'||type==='likely'?t[type]:name)+(kind==='this'?'':' · '+groups[g]);
        cell.append(title,a);
        if (b) {
          const or=document.createElement('em');
          or.textContent=t.or;
          cell.append(or,b);
        }
        sheet.append(cell);
      }
       
      while (sheet.childElementCount<12) sheet.append(document.createElement('div'));
      paper.append(sheet);
      if (backs) {
        const back=document.createElement('section');
        back.className='pc-reverse';
        for (let j=0;j<12;j++) back.append(document.createElement('div'));
        paper.append(back);
      }
    }
  }
  if (!$('print')) return draw();
  $('print').onclick=()=>{
    if ($('pages')) $('pages').value=state.group;
    $('paper').showModal();
  };
  $('paper').querySelector('form').onsubmit=e=>{
    e.preventDefault();
    $('paper').close();
    sheets($('pages')?.value || state.group,$('backs').checked);
    window.print();
  };
  addEventListener('beforeprint',()=>{ if (!$('sheets').childElementCount) sheets(state.group,false); });
  addEventListener('afterprint',()=>$('sheets').replaceChildren());
  draw();
})();
