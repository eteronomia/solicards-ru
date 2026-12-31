 
 
const Computer = (() => {
  const $ = id => document.getElementById(id);
  const board = $('board'), panel = $('rulesBox') || $('sty');
  const {computer,t,moveWorker,game} = JSON.parse($('cfg').textContent);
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
    const box = table.getBoundingClientRect(), pad = parseFloat(getComputedStyle(table).paddingLeft), last = button.getBoundingClientRect();
    const left = 8-pad, right = (last.width ? box.right-last.left : 0)+8-pad, room = box.width-2*pad, side = Math.max(left,right);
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
  let running = null, hurried = false, own = false, left = -Infinity, pressed = '', waiting = null, stock = '', drawing = false;
  let trick, previous;
  function stop() {
    clearTimeout(timeout);
    if (!overlay) return;
    overlay.remove(); overlay = null;
    board.inert = false;
    button.removeAttribute('aria-busy');
  }
  function clear() { stop(); frames = []; recording = false; button.hidden = true; }
  function reset() { cancel(); running = null; hurried = false; dropEarly(); clear(); }
  function begin(more) {
    if (trick) return;
    if (more && recording) { from = frames.length; return; }
    from = 1;
    clear();
    frames.push(board.cloneNode(true));
    recording = true;
  }
  function capture() {
    const mine = ['me','you'].includes(board.dataset.turn);
    if (mine) hurried = false;
    else if (own) left = performance.now();
    own = mine;
    if (trick) return;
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
   
  function lastTrick(name) {
    trick = name;
    previous = document.createElement('div');
    previous.className = 'previousTrick';
    previous.setAttribute('popover','auto');
    previous.setAttribute('aria-label',trick);
    document.body.append(previous);
    button.lastChild.textContent = trick;
    button.onclick = null;
    button.popoverTargetElement = previous;
  }
   
  if (t?.tablePlay?.last || t?.seeTrick && !['tarot','marias'].includes(game)) lastTrick(t.tablePlay?.last || t.seeTrick);
  function review(draw) {
    if (!previous) return;
    button.hidden = !draw;
    if (!draw && previous.hidePopover && previous.matches(':popover-open')) previous.hidePopover();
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
   
  const back = $('undo');
  let past = [], way;
   
  const same = (a,b) => a?.replace(/"cursor":\d+/,'') === b.replace(/"cursor":\d+/,'');
  const now = () => JSON.stringify(way.look());
  const keep = () => { if (way && past.push(now()) > 300) past.shift(); };
  const drop = () => past.pop(), forget = (same = false) => { past = []; if (!same) Soli.round?.(); };
   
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
    free(false);  
    back.onclick = () => {
      skip();
      const was = past.pop();
      if (was) { reset(); go(JSON.parse(was)); }
    };
  }
   
  function seats(n) {
    try { history.replaceState({...history.state,players:n},''); } catch {}
    location.reload();
  }
   
  function changeSeats(n, rules, key, words, started) {
    rules.players = n===4 ? 2 : 4;
    const change = () => {
      rules.players = n;
      try { Soli.store.setItem(key,JSON.stringify(rules)); } catch {}
      seats(n);
    };
    if (started) Soli.confirmNew({sure:words.switchTable, keep:words.keep, neu:words.switchGo},change);
    else change();
  }
  const delay = ms => ms * (speed.value === 'slow' ? 2 : speed.value === 'fast' ? .4 : 1);
  const schedule = (move,ms,more) => setTimeout(() => {
    if (typeof Friends !== 'undefined' && Friends.active) return;
    begin(more); move();
  },delay(ms));

   
   
   
   
  function after(done,ms) {
    const wait = { end() { clearTimeout(wait.id); if (running === wait) running = null; done(); } };
    const full = pace.delay(ms);
    wait.id = setTimeout(wait.end,hurried && ms < 800 ? Math.min(120,full*.3) : full);
    running = wait;
    return wait.id;
  }
  const pause = ms => new Promise(done => after(done,ms));
   
  const next = (move,ms,more) => after(() => {
    if (typeof Friends !== 'undefined' && Friends.active) return;
    begin(more); move();
  },ms);
   
  function cancel(id) {
    if (id !== undefined) {
      clearTimeout(id);
      if (running?.id === id) running = null;
      return;
    }
    if (!pending) return;
    clearTimeout(pending.timer);
    pending=null;
    worker?.terminate();
    worker=null;
  }
   
  function hurry() {
    if (!running && !pending) return;
    hurried = true; running?.end();
  }
  addEventListener('pointerdown',e => {
    pressed = '';
    if (!running && !pending) { hurried = false; return; }
    if (!e.isPrimary || !board.contains(e.target)) return;
    const r = !own && stock && $(stock)?.getBoundingClientRect();
    if (r && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) pressed = 'stock';
     
    else if (performance.now()-left > 350 && !e.target.closest('.mine,button,a,input,select,label')) pressed = 'cloth';
  },true);
  addEventListener('click',() => {
    if (pressed === 'cloth') hurry();
    if (pressed === 'stock') drawNext(!drawing);
    pressed = '';
  });

   
   
   
  function drawNext(on = false) {
    const before = drawing;
    drawing = on;
    if (before !== on) board.classList.toggle('drawNext',on);
    return before;
  }
  function dropEarly() {
    waiting?.classList.remove('waitingCard');
    waiting?.removeAttribute('aria-pressed');
    waiting = null;
    drawNext();
  }
  function early(card) {
    const same = waiting === card;
    dropEarly();
    if (same) return;
    waiting = card;
    card.classList.add('waitingCard');
    card.setAttribute('aria-pressed','true');
  }
  function due(hand) {
    const card = waiting && Number(waiting.dataset.c);
    dropEarly();
    if (card !== null && hand.includes(card)) return card;
  }
  addEventListener('keydown',e => {
    if (e.key === 'Escape') { stop(); dropEarly(); }
    if ((running || pending) && !e.repeat && (e.key === ' ' || e.key === 'Enter') && e.target === document.body) { e.preventDefault(); hurry(); }
  });
  for (const event of ['pagehide','online','pageshow']) addEventListener(event,dropEarly);

   
   
  function marks(position, places) {
    const at=JSON.stringify(position);
    if (places!==undefined) {
      try { window.history.replaceState({...window.history.state,boardMarks:{at,places}},''); } catch {}
      return places;
    }
    const saved=window.history?.state?.boardMarks;
    return saved?.at===at && Array.isArray(saved.places)?saved.places:[];
  }
   
   
  const menu=$('opt'), fifth=menu?.querySelector('option[value="4"]');
  const beginner=menu?.querySelector('option[value="0"]');
  function variant(id,level) {
    menu.dataset.variant=id;
    if (beginner && Levels.beginner.has(id)) {
      if (!beginner.parentNode) menu.prepend(beginner);
    } else {
      beginner?.remove();
      if (level===0) { level=1; menu.value='1'; }
    }
    if (fifth && Levels.expert.has(id)) {
      if (!fifth.parentNode) menu.append(fifth);
    } else {
      fifth?.remove();
      if (level===4) {
        menu.value='3';
        return 3;
      }
    }
    return level;
  }
  let worker, pending;
  if (typeof window!=='undefined' && window.oops) window.oops.thinking=()=>!!(pending);
   
  function visible(rules,s,p) {
    if (!Array.isArray(s.hand)) return s;
    const open=game==='briscola' && s.o.open;
    const partner=rules.seePartner?.(s,p);
    const hand=s.hand.map((h,q)=>q===p || open || q===s.dummy || p===s.dummy && q===s.taker || partner && q===(p^2) ||
      game==='skat' && s.ann===3 && q===s.solo ? h : Array(h.length));
    const view={...s,hand};
    if (game==='mus') {
      delete view.values;
      delete view.bin;
    }
    if (s.stock) view.stock=Array(s.stock.length);
    if (s.deck) {
      view.deck=Array(s.deck.length);
      if (open && s.deck.length) view.deck[s.deck.length-1]=s.deck.at(-1);
    }
    if (game==='skat' && (s.solo!==p || s.blind)) view.skat=[];
    return view;
  }
   
   
  function reply(rules,s,level,method='choose',extra,seat) {
    const args=n=>seat==null ? [s,n,extra] : [s,seat,n,extra];
    const draughts=game==='checkers' && method==='search';
    if (!moveWorker || level<4 && game!=='xiangqi' && !draughts) return rules[method](...args(level));
    cancel();
    return new Promise(resolve=>{
      const job=pending={};
      const fail=()=>{
        if (job!==pending) return;
        cancel();
        resolve(rules[method](...args(game==='xiangqi' || draughts && level<4 ? level : 3)));
      };
      job.timer=setTimeout(fail,1100);
      try {
        worker || (worker = new Worker(moveWorker));
        worker.onerror=e=>{ e.preventDefault(); fail(); };
        worker.onmessage=({data})=>{
          if (job!==pending) return;
          clearTimeout(job.timer);
          pending=null;
          if (data.cache) Object.assign(extra,data.cache);
          resolve(data.move);
        };
        const values=args(level);
        values[0]=visible(rules,s,seat ?? s.turn);
        worker.postMessage({game,method,args:values});
      } catch { fail(); }
    });
  }

  const pace = { reset, begin, delay, schedule, pause, next, cancel, early, due, dropEarly, drawNext, stock: id => { stock = id; }, marks, reply, variant,
    review, lastTrick, seats, changeSeats, undo, keep, drop, skip, forget, free };
  return pace;
})();
 
const TablePlay = (() => {
  const $ = id => document.getElementById(id);
  const {game, options=[], t:{tablePlay:words}, friends} = JSON.parse($('cfg').textContent);
  const board=$('board'), panel=$('rulesBox');
  const local=()=>!friends && !document.body.classList.contains('with-friend');
  const solo=()=>local() && !location.search;  
   
  const fields=game==='hearts' && !options.some(o=>o.id==='subtract') ? [...options,{id:'subtract',def:false}] : options;
   
  const early=()=>local() || document.body.classList.contains('far-hand');
  const values=o=>o.values || [false,true];
  const prefix='#hand=1.'+game+'.';
  function readHand() {
    if (!solo() || !location.hash.startsWith(prefix) || location.hash.length>300) return;
    const raw=location.hash.slice(prefix.length).split('.');
    if (raw.some(x=>!/^-?[a-z0-9]{1,7}$/.test(x))) return;
    const [seed,sent,...data]=raw.map(x=>parseInt(x,36));
    if (!(seed>=0 && seed<=0xffffffff && sent>=0 && sent<=5)) return;
     
    const offered=[...$('opt').options].map(o=>Number(o.value)), level=[sent,sent>3 ? 3 : 1].find(n=>offered.includes(n));
    if (level===undefined) return;
    const rules={};
    for (const o of fields) {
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
    S.dealNumber=[seed,level,...fields.map(o=>values(o).indexOf(rules[o.id] ?? o.def)),first,round,...rest];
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
     
    const hash=prefix+S.dealNumber.map((n,i)=>(i===1 ? Number($('opt').value) : n).toString(36)).join('.');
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
    $('endb').querySelector('.dealActions')?.remove();
    $('endb').prepend(actions);
    if (replay) {
      $('endgo').textContent=$('new').textContent;
      $('endgo').onclick=exit;
    }
  }

   
  let forced=false;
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
  const clear=()=>Computer.dropEarly();
  const select=e=>early() ? Computer.early(e) : clear();
  function choice(hand,legal) {
    const card=Computer.due(hand);
    if (!early()) return;
    if (card!=null) return card;
    if (forced && legal.length===1) { Computer.skip(); return legal[0]; }
  }
  function drag(play,canPlay) {
    let held;
    board.addEventListener('pointerdown',e=>{
      const card=e.target.closest('.card.mine');
      if (held || !card || e.button || !e.isPrimary || !canPlay()) return;
      held={id:e.pointerId,x:e.clientX,y:e.clientY,card};
    });
    function follow(e) {
      if (held?.id!==e.pointerId) return;
      const {x,y,card}=held, dx=e.clientX-x, dy=e.clientY-y;
      if (!held.moved) {
        if (Math.hypot(dx,dy)<8) return;
         
        if (e.pointerType==='touch' && -dy<Math.abs(dx)) { held=null; return; }
        held.moved=true;
        held.zoom=board.getBoundingClientRect().width/board.offsetWidth;
        if (e.type==='pointermove') card.setPointerCapture(e.pointerId);
        card.classList.add('drag');
      }
      card.style.translate=dx/held.zoom+'px '+dy/held.zoom+'px';
    }
    board.addEventListener('pointermove',follow);
    function release(e) {
      if (held?.id!==e.pointerId) return;
      if (e.type==='pointerup') follow(e);
      if (!held) return;
      const {card,moved,y}=held;
      held=null;
      if (!moved) return;
      const rect=card.getBoundingClientRect(), zoom=board.getBoundingClientRect().width/board.offsetWidth;
      card.style.translate='';
      card.classList.remove('drag');
      if (e.type==='pointerup') {
        const cancel=event=>{ if (event.detail) event.stopImmediatePropagation(); };
        board.addEventListener('click',cancel,{once:true,capture:true});
        setTimeout(()=>board.removeEventListener('click',cancel,true),0);
        if (y-e.clientY>30 && canPlay() && card.classList.contains('mine')) return play(Number(card.dataset.c));
      }
      Soli.land(card,rect,zoom);
    }
    for (const type of ['pointerup','pointercancel']) addEventListener(type,release);
  }
  $('undo')?.addEventListener('click',clear,true);
  function reset() { clear(); review(null); $('endb').querySelector('.dealActions')?.remove(); }
  return {replay,deal,drag,restore,review,opening,exit,finish,reset,select,choice,clear};
})();
