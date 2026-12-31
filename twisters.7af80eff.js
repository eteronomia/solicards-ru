(() => {
  const $ = id => document.getElementById(id);
  const {deck,face,t} = JSON.parse($('cfg').textContent);
  const lang = Soli.edition;
  const table = document.querySelector('.twisters .felt'), paper = $('tw-card'), viewport = $('tw-viewport'), text = $('tw-text'), pages = $('tw-pages');
  const prompt = $('tw-prompt'), team = $('tw-team'), tempo = $('tempo'), pile = $('opt');
  const clock = $('tw-clock'), result = $('tw-result'), arm = document.querySelector('.tw-arm');
  const setup = $('tw-setup'), muteKey = 'solicards-twisters-mute';
  const save = (key,v) => { try { Soli.store.setItem(key,String(v)); } catch {} };
   
  const load = key => {
    try { const n=Number(Soli.store.getItem(key)); return Number.isSafeInteger(n) && n>0?n:0; } catch { return 0; }
  };
  const bestKey = () => 'solicards-twisters-'+lang+'-'+card;
  const numberFormat=new Intl.NumberFormat(lang,{minimumFractionDigits:1,maximumFractionDigits:1});
  const decimal=ms=>numberFormat.format(ms/1000);
  const seconds=ms=>t.time.replace('{n}',decimal(ms));
  const player = (phrase,n) => phrase.replace('{name}',()=>'\u2068'+players[n].name+'\u2069');
  let card, beats, panels, panel, active, day='', large=false, muted=!!load(muteKey);
  let players=[], turn=0, phase, timer, tick, started, elapsed, audio, lock;
  const group = () => players.length>0;
  const bags = new Map();
  const showDay = Soli.challenge(t,null,()=>({started:phase==='playing'}));

  function take(first) {
    const kind = pile.value;
    let bag = bags.get(kind);
    if (!bag?.length) {
      bag = deck.map((_,i)=>i).filter(i=>kind==='mixed'||deck[i].kind===kind);
      for (let i=bag.length-1;i>0;i--) {
        const j=Math.floor(Math.random()*(i+1));
        [bag[i],bag[j]]=[bag[j],bag[i]];
      }
      if (bag.at(-1)===card) [bag[0],bag[bag.length-1]]=[bag.at(-1),bag[0]];
      bags.set(kind,bag);
    }
    if (first!=null && bag.includes(first)) bag.splice(bag.indexOf(first),1);
    return first??bag.pop();
  }

   
   
  function clause(words) {
    const cost=[0], before=[];
    for (let end=1;end<=words.length;end++) {
      const tail=words[end-1].trim().toLowerCase();
      const join=end<words.length && (tail.length<=2 || lang==='en' && /^(the|and|are|for|from|with|that)$/.test(tail));
      cost[end]=Infinity;
      let letters=0;
      for (let i=end-1;i>=Math.max(0,end-3);i--) {
        letters+=words[i].match(/[\p{L}\p{N}]/gu)?.length||0;
        const score=cost[i]+(letters-(lang==='ko'?5:10))**2+(join?45:0);
        if (score<cost[end]) { cost[end]=score; before[end]=i; }
      }
    }
    const groups=[];
    for (let j=words.length;j>0;j=before[j]) groups.unshift(words.slice(before[j],j).join(''));
    return groups;
  }

  function phrases(c) {
    if (c.units) return c.units;
    const groups=[];
    const words=[];
     
    for (const word of c.text.match(/[^ \n]+[ \n]*/gu)) {
      words.push(word);
      if (/[,.!?:;…][”"»’]*\s*$|\n/u.test(word)) {
        groups.push(...clause(words));
        words.length=0;
      }
    }
    groups.push(...clause(words));
    return groups;
  }

  function put(start,end) {
    const nodes=[];
    for (let i=start;i<end;i++) {
      const span=document.createElement('span');
      if (lang==='ja') span.innerHTML=beats[i].trimEnd();
      else span.textContent=beats[i].trimEnd();
      nodes.push(span);
      if (i<end-1) nodes.push(document.createTextNode(beats[i].match(/\s*$/)[0]));
    }
    text.replaceChildren(...nodes);
  }
  function fits(el,box,size) {
    el.style.fontSize=size+'px';
    return el.scrollHeight<=box.clientHeight && el.scrollWidth<=box.clientWidth;
  }
  function largest(lo,hi,ok) {
    while (lo<hi) {
      const mid=Math.ceil((lo+hi)/2);
      if (ok(mid)) lo=mid;
      else hi=mid-1;
    }
    return lo;
  }
  function showPanel(n) {
    panel=n;
    const [start,end,size]=panels[n];
    put(start,end);
    text.style.fontSize=size+'px';
    pages.querySelector('b').textContent=(n+1)+' / '+panels.length;
    pages.firstElementChild.setAttribute('aria-label',Math.max(1,n)+' / '+panels.length);
    pages.lastElementChild.setAttribute('aria-label',Math.min(panels.length,n+2)+' / '+panels.length);
    pages.firstElementChild.disabled=!n || phase==='playing';
    pages.lastElementChild.disabled=n===panels.length-1 || phase==='playing';
    if (active!=null && active>=start && active<end) text.children[active-start].className='tw-hit';
  }
  function measure() {
    const floor=innerWidth>=900 ? (large?40:28) : (large?29:19);
    const ok=size=>fits(text,viewport,size);
    text.style.overflowWrap='normal';
    const from=active??panels?.[panel]?.[0]??0;
    pages.hidden=true;
    put(0,beats.length);
     
     
    if (!ok(floor)) {
      if (text.scrollWidth>viewport.clientWidth) text.style.overflowWrap='anywhere';
      if (!ok(floor)) pages.hidden=false;
    }
    panels=[];
    for(let i=0;i<beats.length;) {
      let end=beats.length;
      if (i) put(i,end);
      if (!pages.hidden && !ok(floor)) {
        end=largest(i+1,end-1,j=>{ put(i,j); return ok(floor); });
        for(let j=end;j>i+(end-i)*.6;j--) if (beats[j-1].includes('\n')) { end=j; break; }
        put(i,end);
      }
      panels.push([i,end,largest(1,viewport.clientHeight,ok)]);
      i=end;
    }
    showPanel(Math.max(0,panels.findIndex(([,end])=>end>from)));
  }
  pages.firstElementChild.onclick=()=>showPanel(panel-1);
  pages.lastElementChild.onclick=()=>showPanel(panel+1);
  $('tw-large').onclick=()=>{
    large=!large;
    $('tw-large').setAttribute('aria-pressed',large);
    paper.classList.toggle('tw-big',large);
    measure();
    Soli.show(true);
  };

  function initAudio() {
    if (muted) return;
    try {
      audio || (audio = new (window.AudioContext||window.webkitAudioContext)());
      audio.resume().catch(()=>{});
    } catch {}
  }
  function click() {
    if (!audio || muted || document.hidden || audio.state!=='running') return;
    const at=audio.currentTime, tone=audio.createOscillator(), gain=audio.createGain();
    tone.frequency.setValueAtTime(1150,at);
    tone.frequency.exponentialRampToValueAtTime(520,at+.035);
    gain.gain.setValueAtTime(.09,at);
    gain.gain.exponentialRampToValueAtTime(.0001,at+.055);
    tone.connect(gain).connect(audio.destination);
    tone.start(at); tone.stop(at+.06);
  }
  const sound=()=>$('tw-audio').setAttribute('aria-pressed',!muted);
  $('tw-audio').onclick=()=>{
    muted=!muted;
    save(muteKey,Number(muted));
    sound();
    if (muted) audio?.suspend().catch(()=>{});
    else {
      initAudio();
      if (phase!=='playing') click();
    }
  };
  async function wake() {
    if (lock || document.hidden || phase!=='playing') return;
    try {
      const held=await navigator.wakeLock.request('screen');
      if (document.hidden || phase!=='playing' || lock) return held.release();
      lock=held;
      held.onrelease=()=>{ if (held===lock) lock=null; };
    } catch {}
  }
   
   
  function interrupt() {
    audio?.suspend().catch(()=>{});
    if (phase==='playing') ready(card,day);
  }
  document.addEventListener('visibilitychange',()=>{ if (document.hidden) interrupt(); });
  addEventListener('pagehide',interrupt);
  function stop() {
    clearTimeout(timer);
    clearInterval(tick);
    lock?.release().catch(()=>{});
    lock=null;
    active=null;
    arm.style.transform='';
    text.querySelector('.tw-hit')?.classList.remove('tw-hit');
  }

  function seats() {
    team.hidden=!group();
    team.replaceChildren();
    players.forEach(({name,left},i)=>{
      const seat=document.createElement('div'), label=document.createElement('bdi');
      label.textContent=name;
      seat.append(label);
      seat.setAttribute('aria-label',name+' '+left+'/3');
      if (turn===i) seat.setAttribute('aria-current','true');
      for (let j=0;j<3;j++) {
        const pin=document.createElement('i');
        if (j>=left) pin.className='tw-hole';
        seat.append(pin);
      }
      team.append(seat);
    });
  }
  function controls(state,...buttons) {
    phase=state;
    for (const b of document.querySelectorAll('.tw-actions button')) b.hidden=!buttons.includes(b.id.slice(3));
    result.hidden=!['won','finished'].includes(state);
     
    table.classList.toggle('tw-talk',!result.hidden || group());
    table.classList.toggle('tw-solo',!group());
    $('tw-meter').hidden=!result.hidden;
    const busy=['playing','judge'].includes(state);
    tempo.disabled=busy;
    pile.disabled=busy;
    $('new').disabled=busy||group() && state!=='won';
    $('tw-mode').textContent=group()?t.alone:t.together;
    $('tw-mode').style.order=phase==='won'?'1':'';
    clock.hidden=group();
  }
  function record() {
    const best=load(bestKey());
    return best?t.best+' '+seconds(best):'';
  }
  function ready(id,date='') {
    stop();
    if (card!=null && id!==card && (location.hash.startsWith('#say-') || location.search)) {
      history.replaceState(history.state,'',location.pathname+(date?'?daily':''));
    }
    day=date;
    card=id;
    if (date) take(id);
    beats=phrases(deck[id]);
    panels=null;
    $('day').setAttribute('aria-pressed',!!day);
    prompt.textContent=group()?player(t.turn,turn):t.three;
    $('tw-round').textContent=group()?t.three:t.round.replace('{n}',1);
    clock.textContent=record()||t.clock+' '+decimal(0);
    clock.dir='auto';
    seats();
    controls('ready','start','mode');
    showDay(day);
    measure();
  }
  function play() {
    if (phase!=='ready' || document.hidden) return;
    if (!group()) Soli.round?.();
    Soli.played();
    initAudio();
    controls('playing','good','slip');
    wake();
    started=performance.now();
    elapsed=null;
     
    $('tw-good').disabled=true;
    const update=()=>Soli.write(clock,decimal(performance.now()-started));
    if (!group()) { clock.dir='ltr'; update(); tick=setInterval(update,100); }
    let count=0;
    function pulse() {
      if (document.hidden) return interrupt();
      if (count) $('tw-good').disabled=false;
      const round=Math.floor(count/beats.length);
      if (round===3) {
        elapsed=Math.round(performance.now()-started);
        stop();
        phase='judge';
        if (!group()) clock.textContent=decimal(elapsed);
        table.classList.add('tw-talk');
        prompt.textContent=t.question;
        showPanel(panel);
        return;
      }
      const ms=[1000,820,640][tempo.selectedIndex]-round*90;
      active=count%beats.length;
      const n=panels.findIndex(([,end])=>end>active);
      if (n!==panel) showPanel(n);
      text.querySelector('.tw-hit')?.classList.remove('tw-hit');
      text.children[active-panels[panel][0]].className='tw-hit';
      $('tw-round').textContent=t.round.replace('{n}',round+1);
      arm.style.transitionDuration=ms+'ms';
      arm.style.transform='rotate('+(count%2?-28:28)+'deg)';
      click();
      count++;
      timer=setTimeout(pulse,ms);
    }
    pulse();
    Soli.show(true);
  }
  function judge(good) {
    if (!['playing','judge'].includes(phase)) return;
    elapsed?? (elapsed =Math.max(1,Math.round(performance.now()-started)));
    stop();
    if (good && day) Soli.finish('twisters',day);
    if (group()) {
      if (!good) players[turn].left--;
      const previous=turn;
      do { turn=(turn+1)%players.length; } while (!players[turn].left);
      if (players.filter(p=>p.left).length===1) {
        seats();
        prompt.textContent=player(t.out,previous);
        Soli.told?.(false);
        result.textContent=player(t.last,turn);
        controls('won','again','mode');
        showPanel(panel);
      } else ready(good?take():card,good?'':day);
    } else {
      const best=load(bestKey());
      Soli.told?.(good);
      const improved=good && (!best || elapsed<best);
      if (improved) save(bestKey(),elapsed);
      prompt.textContent=good?t.done:t.slipped;
      result.textContent=good ? (improved?record()||seconds(elapsed):seconds(elapsed)+' · '+record())
        : $('tw-round').textContent+' · '+seconds(elapsed);
      controls('finished','again','next');
      showPanel(panel);
    }
  }
  $('tw-start').onclick=play;
  $('tw-good').onclick=()=>judge(true);
  $('tw-slip').onclick=()=>judge(false);
  $('tw-again').onclick=()=>{
    if (group()) { Soli.round?.(); players.forEach(p=>p.left=3); turn=0; ready(take()); }
    else { ready(card,day); play(); }
  };
  function change(fn) {
    if (['playing','judge'].includes(phase) || group() && phase!=='won') Soli.confirmNew(t,fn);
    else fn();
  }
  function solo(id,date) {
    players=[];
    ready(id,date);
  }
  pile.onchange=()=>{
    if (phase==='won') solo(take());
    else ready(take());
  };
  $('new').onclick=$('tw-next').onclick=()=>solo(take());
  const today=()=>solo(Soli.dayIndex(Soli.dealDate(),deck.length),Soli.dealDate());
  $('day').onclick=()=>change(()=>day===Soli.dealDate()?solo(take()):today());

  const names=$('tw-names'), number=$('tw-count');
  number.onchange=()=>{
    while (names.children.length>+number.value) names.lastChild.remove();
    while (names.children.length<+number.value) {
      const input=document.createElement('input');
      input.placeholder=String(names.children.length+1);
      input.setAttribute('aria-label',t.players+' '+input.placeholder);
      input.maxLength=18;
      input.autocomplete='off';
      input.dir='auto';
      names.append(input);
    }
  };
  number.onchange();
  setup.querySelector('button').onclick=()=>setup.close();
  setup.querySelector('form').onsubmit=e=>{
    e.preventDefault();
    Soli.round?.();
    players=[...names.children].map(input=>({name:input.value.trim()||input.placeholder,left:3}));
    turn=0;
    setup.close();
    ready(card,day);
    Soli.show(true);
  };
  $('tw-mode').onclick=()=>group()?change(()=>solo(card,day)):setup.showModal();

  function openCard(id) {
    change(()=>{
      pile.value=deck[id].kind;
      solo(take(id));
      history.replaceState(history.state,'','#say-'+(id+1));
      window.scrollTo({top:0,behavior:'instant'});
      $('tw-start').focus({preventScroll:true});
      if (Soli.sideways()) Soli.show(true);
    });
  }
  const list=$('tw-list');
  if (list && !navigator.share) {
    for (const b of list.querySelectorAll('[data-send]')) {
      b.title=t.copy;
      b.setAttribute('aria-label',t.copy);
      b.querySelector('path').setAttribute('d','M8 8h12v13H8zM15 5V3H3v13h2');
    }
  }
  list?.addEventListener('click',async e=>{
    const a=e.target.closest('a[data-card]'), b=e.target.closest('[data-send],[data-copy]');
    if (a && !e.metaKey && !e.ctrlKey && !e.shiftKey) { e.preventDefault(); openCard(+a.dataset.card); }
    if (!b) return;
    const id=b.dataset.send;
    const message=id!=null ? deck[id].text : [...b.closest('section').querySelectorAll('[data-card]')]
      .map(link=>deck[link.dataset.card].text).join('\n\n');
    if (id!=null && navigator.share) {
      const url=location.origin+location.pathname+'#say-'+(+id+1);
      try { await navigator.share({text:message,url}); return; } catch(err) { if(err.name==='AbortError') return; }
    }
    try {
      await navigator.clipboard.writeText(message);
      list.querySelector('.tw-copied')?.remove();
      const note=document.createElement('span');
      note.className='tw-copied';
      note.setAttribute('role','status');
      note.textContent=t.copied;
      b.append(note);
      setTimeout(()=>note.remove(),2000);
    } catch { window.prompt(t.copy,message); }
  });

  function printCards() {
    $('tw-paper')?.remove();
    const sheet=document.createElement('div');
    sheet.id='tw-paper';
    document.body.append(sheet);
    let page;
    for (const [i,a] of document.querySelectorAll('[data-card]').entries()) {
      if (!(i%8)) { page=document.createElement('section'); sheet.append(page); }
      const box=document.createElement('article'), inset=document.createElement('div'), words=document.createElement('div');
      words.innerHTML=a.innerHTML;
      inset.append(words);
      box.append(inset);
      page.append(box);
      words.style.fontSize=largest(1,38,size=>fits(words,inset,size))+'px';
    }
    window.print();
  }
  $('tw-print')?.addEventListener('click',printCards);
  $('tw-wall')?.addEventListener('click',()=>window.print());
  list?.querySelector('[data-wall]')?.addEventListener('click',()=>window.print());
  addEventListener('afterprint',()=>$('tw-paper')?.remove());

  function link() {
    const id=Number(location.hash.match(/^#say-(\d+)$/)?.[1])-1;
    if (deck[id]) openCard(id);
    return !!deck[id];
  }
  sound();
  const search=new URLSearchParams(location.search);
  if (!link()) {
    if (search.has('daily')) today();
    else {
      ready(take(face));
      if (search.has('friend')) {
        history.replaceState(history.state,'',location.pathname);
        if (search.get('friend')==='local') setup.querySelector('form').requestSubmit();
        else setup.showModal();
      }
    }
  }
  addEventListener('hashchange',link);
  document.fonts.ready.then(measure);
  new ResizeObserver(measure).observe(paper);
})();
