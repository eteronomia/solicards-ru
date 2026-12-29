 
 
const Computer = (() => {
  const $ = id => document.getElementById(id);
  const board = $('board'), panel = $('rulesBox') || $('sty');
  const {computer,t} = JSON.parse($('cfg').textContent);
  const [title,slow,normal,fast,last] = computer;
  const key = 'solicards-computer-speed', speed = document.createElement('select');
  speed.id = 'computer-speed';
  for (const [value,name] of Object.entries({slow,normal,fast})) speed.add(new Option(name,value));
  speed.value = 'normal';
  try {
     
    const value = Soli.store.getItem(key);
    if (value === 'slow' || value === 'fast') speed.value = value;
  } catch {}
  const row = document.createElement('label');
  row.className = 'opt computer-speed';
  const label = document.createElement('span');
  label.textContent = title;
  row.append(label,speed);
  row.onclick = e => e.stopPropagation();
  row.onchange = e => {
    e.stopPropagation();
    try { Soli.store.setItem(key,speed.value); } catch {}
  };
   
  new MutationObserver(() => {
    if (!panel.open || panel.contains(row)) return;
    const first = panel.querySelector('.done');
    if (first) first.before(row);
    else panel.append(row);
  }).observe(panel,{childList:true,attributeFilter:['open']});

  const button = document.createElement('button');
  button.id = 'last-move'; button.type = 'button'; button.hidden = true;
  button.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3.5"/></svg>';
  button.append(last);
  board.before(button);
   
   
  const table = board.parentElement, line = table.querySelector(':scope > .score');
  function middle() {
    if (!line?.offsetWidth || getComputedStyle(button).position !== 'absolute' || !matchMedia('(max-width: 760px) and (orientation: portrait)').matches) return;
    const box = table.getBoundingClientRect(), pad = parseFloat(getComputedStyle(table).paddingLeft), take = $('undo'), corner = take?.parentElement === table && take.getBoundingClientRect(), last = button.getBoundingClientRect();
    const left = (corner.width ? corner.right-box.left : 0)+8-pad, right = (last.width ? box.right-last.left : 0)+8-pad, room = box.width-2*pad, side = Math.max(left,right);
    const put = (from,to) => { line.style.setProperty('--from',from+'px'); line.style.setProperty('--to',to+'px'); return line.offsetHeight; };
    line.style.width = 'max-content'; const long = line.getBoundingClientRect().width+1; line.style.width = '';
    if (long <= room-2*side) put(side,side);
    else if (long <= room-left-right) right > left ? put(room-right-long,right) : put(left,room-left-long);
    else if (put(side,side) > put(left,right)) {  
      const rows = document.createRange(); rows.selectNodeContents(line);
      const free = room-left-right-rows.getBoundingClientRect().width-1;
      if (free > 0) put(left+(right > left ? free : 0),right+(right > left ? 0 : free));
    } else put(side,side);
  }
  if (line) new MutationObserver(middle).observe(line,{childList:true,characterData:true,subtree:true,attributeFilter:['data-whole']});
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(() => { table.style.setProperty('--look',button.offsetWidth+'px'); middle(); }).observe(button);
  addEventListener('resize',middle); document.fonts?.ready.then(middle);
  let frames = [], from = 0, recording = false, overlay, timeout;
  const trick = t?.tablePlay?.last || t?.trick;
  let previous;
  function stop() {
    clearTimeout(timeout);
    if (!overlay) return;
    overlay.remove(); overlay = null;
    board.inert = false;
    button.removeAttribute('aria-busy');
  }
  function reset() {
    stop(); frames = []; recording = false; button.hidden = true;
  }
  function begin(more) {
    if (trick) return;
    if (more && recording) { from = frames.length; return; }
    from = 1;
    reset();
    frames.push(board.cloneNode(true));
    recording = true;
  }
  function capture() {
    if (trick) return;
    const mine = ['me','you'].includes(board.dataset.turn);
    if (recording) {
       
      if (frames.length < from + 3) frames.push(board.cloneNode(true));
      else frames[frames.length-1] = board.cloneNode(true);
      if (mine) recording = false;
    }
    const finished = board.dataset.turn === 'end' && (board.matches('.pencil') || !!board.querySelector('.sheet'));
    button.hidden = !(mine || finished) || frames.length < 2;
    if (!mine) stop();
  }
  new MutationObserver(capture).observe(board,{attributeFilter:['data-turn']});
  button.onclick = () => {
    if (overlay) return stop();
    overlay = document.createElement('div');
    overlay.className = 'move-copy'; overlay.inert = true;
     
    const root = overlay.attachShadow({mode:'open'});
    for (const sheet of document.querySelectorAll('link[rel=stylesheet]')) root.append(sheet.cloneNode());
    const still = document.createElement('style');
    still.textContent = '* { animation: none !important; transition: none !important; }';
    root.append(still);
     
    let stage = root;
    const around = [];
    for (let e = board.parentElement; e; e = e.parentElement) around.unshift(e);
    for (const e of around) {
      const copy = e.cloneNode();
      copy.style.setProperty('display','contents','important');
      stage.append(copy);
      stage = copy;
    }
    board.parentNode.append(overlay);
    overlay.style.top = board.offsetTop+'px';
    overlay.style.left = board.offsetLeft+'px';
    overlay.style.width = board.offsetWidth+'px';
    overlay.style.height = board.offsetHeight+'px';
    board.inert = true;
    button.setAttribute('aria-busy','true');
    let i = 0;
    function next() {
      if (i === frames.length) return stop();
      const frame = frames[i++], copy = frame.querySelector('#last-move');
      if (copy) { copy.hidden = false; copy.dataset.shown = ''; }  
      stage.replaceChildren(frame);
      timeout = setTimeout(next, i === 1 ? 650 : 1250);
    }
    next();
  };
  if (trick) {
    previous = document.createElement('div');
    previous.className = 'previousTrick';
    previous.setAttribute('popover','auto');
    previous.setAttribute('aria-label',trick);
    document.body.append(previous);
    button.lastChild.textContent = trick;
    button.onclick = null;
    button.popoverTargetElement = previous;
  }
  function review(draw) {
    if (!previous) return;
    button.hidden = !draw;
    if (!draw && previous.matches(':popover-open')) previous.hidePopover();
    previous.onbeforetoggle = event => {
      if (event.newState !== 'open' || !draw) return;
      const style = getComputedStyle(board), close = document.createElement('button');
      for (const name of ['--deck','--ratio','--cols']) previous.style.setProperty(name,style.getPropertyValue(name));
      previous.innerHTML = '<strong>'+trick+'</strong>'+draw();
      close.type = 'button'; close.className = 'rules-close'; close.textContent = '\u00d7';
      close.setAttribute('aria-label',$('sty')?.dataset.close || '\u00d7');
      close.onclick = () => previous.hidePopover();
      previous.prepend(close);
    };
  }
  addEventListener('resize',stop);
  addEventListener('keydown',e => { if (e.key === 'Escape') stop(); });
   
  const back = $('undo');
  let past = [], way;
   
  const same = (a,b) => a?.replace(/"cursor":\d+/,'') === b.replace(/"cursor":\d+/,'');
  const now = () => JSON.stringify(way.look());
  const keep = () => { if (way && past.push(now()) > 300) past.shift(); };
  const drop = () => past.pop(), forget = () => { past = []; };
   
  const skip = () => { if (way && same(past.at(-1),now())) past.pop(); };
   
  const free = (on,here) => {
    if (!way) return;
    if (here) { skip(); keep(); }
    const some = past.length > Number(!!here);
    back.disabled = !on || !some;
    back.toggleAttribute('data-none',!some);
  };
   
  function undo(look,go,before = []) {
    if (!back) return;
    way = {look,go}; past = before.map(s => JSON.stringify(s));
     
    const place = () => {
       
      const upright = matchMedia('(max-width: 760px) and (orientation: portrait)').matches;
      const goal = upright ? button.closest('#board') || button.closest('#board') || button : $('hint') || $('new');  
      if (goal.previousElementSibling !== back) { goal.before(back); middle(); }
    };
    addEventListener('resize',place); place(); free(false);
    back.onclick = () => {
      skip();
      const was = past.pop();
      if (was) { reset(); go(JSON.parse(was)); }
    };
  }
  const delay = ms => ms * (speed.value === 'slow' ? 2 : speed.value === 'fast' ? .4 : 1);
  const schedule = (move,ms,more) => setTimeout(() => {
    if (typeof Friends !== 'undefined' && Friends.active) return;
    begin(more); move();
  },delay(ms));
  return { reset, begin, delay, schedule, review, undo, keep, drop, skip, forget, free };
})();
 
const TablePlay = (() => {
  const $ = id => document.getElementById(id);
  const {game, options=[], t:{tablePlay:words}, friends} = JSON.parse($('cfg').textContent);
  const board=$('board'), panel=$('rulesBox');
  const solo=()=>!friends && !location.search && !document.body.classList.contains('with-friend');
  const values=o=>o.values || [false,true];
  const prefix='#hand=1.'+game+'.';
  function readHand() {
    if (!solo() || !location.hash.startsWith(prefix) || location.hash.length>300) return;
    const raw=location.hash.slice(prefix.length).split('.');
    if (raw.some(x=>!/^-?[a-z0-9]{1,7}$/.test(x))) return;
    const [seed,level,...data]=raw.map(x=>parseInt(x,36));
    if (!(seed>=0 && seed<=0xffffffff && level>=1 && level<=3)) return;
    const rules={};
    for (const o of options) {
      const v=values(o)[data.shift()];
      if (v===undefined) return;
      rules[o.id]=v;
    }
    const [first,round,...rest]=data;
    if (!(first>=-1 && first<=5 && round>=0 && round<10000)) return;
    if (rest.some(v=>Math.abs(v)>100000)) return;
    if (['batak','hearts','spades','belote'].includes(game)) {
      if (first<0 || game==='batak' && round>=rules.deals || rest.length!==7 && !(game==='belote' && rest.length===39)) return;
      const pack=rest.slice(7);
      if (new Set(pack).size!==pack.length || pack.some(c=>c<0 || c>=52 || c%13>0 && c%13<6)) return;
    } else if (['canasta','gin','basic'].includes(game)) {
      const count=rules.players || 2;
      const expected=game==='gin' ? 4 : game==='basic' ? count : 2;
      if (first>=count || rest.length!==(first<0 ? 0 : expected) || round>1) return;
    } else if (game==='truco' || game==='trucobr') {
      if (first<0 || first>=rules.players || rest.length!==2 || rest.some(n=>n<0 || n>30)) return;
    } else if (first>=(rules.players || 2) || first<0 && game!=='durak' || rest.length!==2) return;
    return {seed,level,rules,first,round,rest};
  }
  const replay=readHand();
  function restore(setRandom,S) {
    if (S.dealNumber && Number.isInteger(S.cursor)) stream(setRandom,S);
  }
  let introduced=false;
  function opening(n) {
    if (!words.opening || !solo() || introduced) return;
    const k='solicards-'+game+'-intro';
    try {
      if (n<3 && !Soli.store.getItem(k)) return words.opening;
      introduced=true;
      if (n>=3) Soli.store.setItem(k,'1');
    } catch {}
  }
  const review=Computer.review;
  function stream(setRandom,S) {
    setRandom(()=> (S.cursor=Math.imul(S.cursor,1664525)+1013904223>>>0)/4294967296);
  }
  function deal(setRandom,level,rules,first,round,rest,start) {
    const seed=replay?.seed ?? Math.floor(Math.random()*4294967296);
    const cursor={cursor:seed};
    stream(setRandom,cursor);
    const S=start();
    S.dealNumber=[seed,level,...options.map(o=>values(o).indexOf(rules[o.id] ?? o.def)),first,round,...rest];
    S.cursor=cursor.cursor;
    stream(setRandom,S);
    return S;
  }
  if (replay) {
    addEventListener('hashchange',()=>location.reload());
    $('new').addEventListener('click',e=>{ e.stopImmediatePropagation(); exit(); },true);
  }
  function exit() {
    history.replaceState(null,'',location.pathname);
    location.reload();
  }
  function finish(S) {
    if (!solo() || !Array.isArray(S.dealNumber) || !(S.phase==='done' || S.done || S.result)) return;
    const hash=prefix+S.dealNumber.map(n=>n.toString(36)).join('.');
    const actions=document.createElement('div'), retry=document.createElement('button'), send=document.createElement('button');
    actions.className='dealActions';
    retry.type=send.type='button';
    retry.textContent=words.retry;
    retry.onclick=()=>{
      if (!replay) history.pushState(null,'',hash);
      location.reload();
    };
    Soli.shareButton(send,words.share,words.copied,document.querySelector('h1')?.textContent || '',location.origin+location.pathname.replace(/^\/embed\//,'/')+hash);
    actions.append(retry,send);
    $('endb').prepend(actions);
    if (replay) {
      $('endgo').textContent=$('new').textContent;
      $('endgo').onclick=exit;
    }
  }

   
  let pending, resume, forced=false;
  const key='solicards-'+game+'-forced';
  if (words.forced && panel && !friends) {
    const row=document.createElement('label'), check=document.createElement('input');
    row.className='opt';
    check.type='checkbox'; check.id='play-forced';
    try { forced=check.checked=Soli.store.getItem(key)==='1'; } catch {}
    check.onchange=e=>{
      e.stopPropagation();
      forced=check.checked;
      try { Soli.store.setItem(key,forced?'1':'0'); } catch {}
    };
    row.append(check,words.forced);
    new MutationObserver(()=>{
      if (!panel.open || panel.contains(row)) return;
      const done=panel.querySelector('.done');
      if (done) done.before(row); else panel.append(row);
    }).observe(panel,{childList:true,attributeFilter:['open']});
  }
  function clear() {
    pending?.classList.remove('waitingCard');
    pending?.removeAttribute('aria-pressed');
    pending=null;
  }
  function select(e) {
    const same=pending===e;
    clear();
    if (same || !solo()) return;
    pending=e;
    e.classList.add('waitingCard');
    e.setAttribute('aria-pressed','true');
  }
  function choice(hand,legal) {
    const card=pending && Number(pending.dataset.c);
    clear();
    if (!solo()) return;
    if (card!=null && hand.includes(card)) return card;
    if (forced && legal.length===1) { Computer.skip(); return legal[0]; }
  }
  function drag(play,canPlay) {
    let held;
    board.addEventListener('pointerdown',e=>{
      const card=e.target.closest('.card.mine');
      if (held || !card || e.button || !e.isPrimary || !canPlay()) return;
      held={id:e.pointerId,x:e.clientX,y:e.clientY,card};
    });
    board.addEventListener('pointermove',e=>{
      if (held?.id!==e.pointerId) return;
      const {x,y,card}=held, dx=e.clientX-x, dy=e.clientY-y;
      if (!held.moved) {
        if (Math.hypot(dx,dy)<8) return;
         
        if (e.pointerType==='touch' && -dy<Math.abs(dx)) { held=null; return; }
        held.moved=true;
        held.zoom=board.getBoundingClientRect().width/board.offsetWidth;
        card.setPointerCapture(e.pointerId);
        card.classList.add('drag');
      }
      card.style.translate=dx/held.zoom+'px '+dy/held.zoom+'px';
    });
    function release(e) {
      if (held?.id!==e.pointerId) return;
      const {card,moved,y}=held;
      held=null;
      if (!moved) return;
      card.style.translate='';
      card.classList.remove('drag');
      if (e.type==='pointerup') {
        const cancel=event=>{ if (event.detail) event.stopImmediatePropagation(); };
        board.addEventListener('click',cancel,{once:true,capture:true});
        setTimeout(()=>board.removeEventListener('click',cancel,true),0);
        if (y-e.clientY>30 && canPlay() && card.classList.contains('mine')) play(Number(card.dataset.c));
      }
    }
    for (const type of ['pointerup','pointercancel']) addEventListener(type,release);
  }
  function skip() { resume?.(); }
  function pause(ms=950) {
    return new Promise(done=>{
      const finish=()=>{ clearTimeout(timer); resume=null; done(); };
      const timer=setTimeout(finish,Computer.delay(ms));
      resume=finish;
    });
  }
  board.addEventListener('click',e=>{
    if (resume && !e.target.closest('.mine,button')) skip();
  });
  document.addEventListener('keydown',e=>{
    if (e.key==='Escape') clear();
    if (resume && (e.key===' ' || e.key==='Enter') && e.target===document.body) { e.preventDefault(); skip(); }
  });
  $('undo')?.addEventListener('click',clear,true);
  for (const event of ['pagehide','online','pageshow']) addEventListener(event,clear);
  function reset() { clear(); skip(); review(null); $('endb').querySelector('.dealActions')?.remove(); }
  return {replay,deal,drag,restore,review,opening,exit,finish,reset,select,choice,pause,clear};
})();
