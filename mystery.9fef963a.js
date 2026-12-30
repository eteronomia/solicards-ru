(() => {
  const $ = id => document.getElementById('m-'+id);
  const t = JSON.parse(document.getElementById('cfg').textContent);
  const lang = Soli.edition;
  const key = 'solicards-mystery-'+lang;
   
  Soli.store.register?.(key,v=>v && typeof v==='object' && !Array.isArray(v) &&
    Object.entries(v).every(([id,n])=>/^[a-z]\d{2}$/.test(id) && Number.isInteger(n) && n>=0 && n<=12));
  const scores = () => {
    try { return JSON.parse(Soli.store.getItem(key)) || {}; } catch { return {}; }
  };
  const decode = id => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(MysteryAnswers[id]),c=>c.charCodeAt(0))));
  const ink = {y:t.yes,n:t.no,x:t.nomatter};
  const cards = [...$('list').querySelectorAll('article')].map((el,i)=>({
    el, id:el.dataset.id, n:i+1, title:el.querySelector('b').textContent,
    story:el.querySelector('p').textContent, info:el.querySelector('small').textContent,
    questions:[...el.querySelectorAll('li')].map(li=>li.textContent)
  }));
  function make(tag,text) {
    const el = document.createElement(tag);
    el.textContent = text;
    return el;
  }
  function focus(el,block='nearest') {
    el.focus({preventScroll:true});
    el.scrollIntoView({block});
  }
  function shuffle(items) {
    for (let i=items.length-1;i>0;i--) {
      const j = Math.floor(Math.random()*(i+1));
      [items[i],items[j]] = [items[j],items[i]];
    }
    return items;
  }
  const params = new URLSearchParams(location.search);
  let card, file, day, group = params.has('friend'), finished, asked, hints, stamps;
  const challenge = Soli.challenge(t,null,()=>({started:asked.size>0 || finished}));
  function mode(together) {
    cover();
    group = together;
    $('case').classList.toggle('reading',group);
    $('list').classList.toggle('reading',group);
    $('mode').value = group ? 'together' : 'alone';
    $('solo').hidden = group;
    $('host').hidden = $('read').hidden = !group;
    $('end').hidden = true;
    $('end').querySelector('p').textContent = '';
    $('secret').replaceChildren();
    $('hints').replaceChildren();
    $('log').replaceChildren();
    hints = stamps = 0;
    for (const id of ['clue','hint']) {
      $(id).textContent = t.hint;
      $(id).hidden = false;
    }
    $('hold').hidden = $('reveal').hidden = $('stamps').hidden = false;
  }
  function tick() {
    const best = scores();
    for (const m of cards) {
      const a = m.el.querySelector('a');
      a.querySelector('em')?.remove();
      if (best[m.id] != null) {
        const check = make('em',' ✓');
        check.title = t.done;
        check.setAttribute('aria-label',t.done);
        a.append(check);
      }
    }
  }
   
  const progress = key+'-daily';
  function remember() {
    if (!day || group || finished) return;
    const order = [...$('slips').children].map(el=>Number(el.dataset.q));
    try { Soli.store.setItem(progress,JSON.stringify({day,id:card.id,order,asked:[...asked]})); } catch {}
  }
  function start(m,date='',initial=false,stay=false) {
    Soli.round?.();
    card = m;
    file = decode(m.id);
    if ($('duplex')) $('duplex').hidden = true;
    $('print')?.setAttribute('aria-expanded','false');
    day = date;
    finished = false;
    asked = new Set();
    $('case').dataset.id = m.id;
    $('title').textContent = m.title;
    $('story').replaceChildren(...m.el.querySelector('p').cloneNode(true).childNodes);
    $('no').textContent = m.n+' / '+cards.length;
    $('meta').textContent = m.info;
    mode(group);
    $('theories').hidden = $('evidence').hidden = true;
    $('options').replaceChildren();
    $('evidence').replaceChildren();
    $('solve').setAttribute('aria-expanded','false');
    $('solve').hidden = $('guess').hidden = false;
    const slips = [...$('slips').children];
    for (const slip of slips) {
      slip.replaceChildren(make('span',m.questions[slip.dataset.q]));
      slip.removeAttribute('aria-disabled');
      slip.className = '';
    }
    let saved;
    if (day && !group) {
      try { saved = JSON.parse(Soli.store.getItem(progress)); } catch {}
    }
    const byId = new Map(slips.map(el=>[Number(el.dataset.q),el]));
    if (saved?.day===day && saved.id===m.id && Array.isArray(saved.order) &&
        saved.order.length===slips.length && new Set(saved.order).size===slips.length &&
        saved.order.every(i=>byId.has(i)) && Array.isArray(saved.asked)) {
      $('slips').replaceChildren(...saved.order.map(i=>byId.get(i)));
      for (const i of saved.asked) if (byId.has(i)) open(i);
    } else if (!initial) $('slips').replaceChildren(...shuffle(slips));
    updateCount();
    const path = location.pathname.replace(/^\/embed\//,'/');
    Soli.shareButton($('send'),t.share,t.copied,t.section+' · '+m.title,location.origin+path+(day?Soli.dailyQuery(day):'?case='+m.id));
    if (!initial) {
      try { history.replaceState(history.state,'',location.pathname+(day?Soli.dailyQuery(day):'?case='+m.id)+(group?'&friend':'')); } catch {}
      if (!stay) {
        document.querySelector('.bar').scrollIntoView();
        $('title').focus({preventScroll:true});
      }
    }
    challenge(day);
  }
  const daily = (initial=false) => {
    const date = Soli.dealDate();
    start(cards[Soli.dayIndex(date,cards.length)],date,initial);
  };
  const available = () => cards.filter(m=>!m.el.hidden);
  function random() {
    const options = available().filter(m=>m!==card);
    start(options[Math.floor(Math.random()*options.length)] || available()[0]);
  }
  function filter() {
    const level = Number($('level').value);
    for (const {el} of cards) {
      el.hidden = !!(level && Number(el.dataset.level)!==level || $('kids').checked && el.dataset.kids!=='1');
    }
    for (const section of $('list').querySelectorAll(':scope > details')) {
      section.hidden = !section.querySelector('article:not([hidden])');
      section.open = !section.hidden;
    }
    const n = available().length;
    $('list').querySelector('h2 span').textContent = n;
    $('any').disabled = $('random').disabled = !n;
    if ($('print')) $('print').disabled = !n;
  }
  for (const m of cards) m.el.querySelector('a').onclick = e=>{
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    start(m);
  };
  $('kids').onchange = $('level').onchange = filter;
  $('return').onclick = () => document.querySelector('.bar').scrollIntoView();
  document.getElementById('day').onclick = () => {
    $('level').value = '0';
    $('kids').checked = false;
    filter();
    daily();
  };
   
  document.getElementById('new').onclick = () => {
    const parts = [...$('list').querySelectorAll(':scope > details:not([hidden])')];
    if (parts.length && !parts.some(d=>d.open)) parts[0].open = true;
    focus($('list').querySelector('h2'),'start');
  };
  $('any').onclick = $('random').onclick = random;
  document.getElementById('again').onclick = () => {
    const pool = available();
    start(pool[(pool.indexOf(card)+1)%pool.length] || cards[card.n%cards.length]);
  };
  $('mode').onchange = () => {
    group = $('mode').value === 'together';
    start(card,day,false,true);  
  };

  function updateCount() {
    $('count').textContent = asked.size || finished ? t.asked.replace('{n}',asked.size) : t.pick;
  }
  function answer(i) {
    const [code,note] = file.answers[i];
    const stamp = make('b',ink[code]);
    stamp.dataset.ink = code;
    const back = document.createElement('span');
    back.className = 'm-answer';
    back.append(stamp);
    if (note) back.append(make('span',note));
    return back;
  }
  function open(i,count=true) {
    const slip = $('slips').querySelector('[data-q="'+i+'"]');
    if (slip.children.length>1) return;
    if (count) { asked.add(i); remember(); }
    slip.append(answer(i));
    slip.setAttribute('aria-disabled','true');
    slip.classList.add('turned');
    updateCount();
  }
  $('slips').onclick = e=>{
    const button = e.target.closest('button');
    if (!button || finished || button.classList.contains('turned')) return;
    Soli.played();
    open(Number(button.dataset.q));
    button.scrollIntoView({block:'nearest'});
  };
  function explain(button,indices) {
    button.classList.add('ruled-out');
    const evidence = $('evidence');
    evidence.replaceChildren(make('h3',t.wrongEnd),make('q',button.textContent));
    for (const i of indices) {
      open(i);
      const row = make('p',card.questions[i]);
      row.dataset.q = i;
      row.append(answer(i));
      evidence.append(row);
    }
    evidence.hidden = false;
    focus(evidence);
  }
  function choose() {
    Soli.played(true);
    if (!$('options').children.length) {
      for (const [text,indices] of shuffle([[file.right],...file.wrong])) {
        const option = make('button',text);
        option.onclick = () => {
          if (finished) return;
          Soli.moved?.();
          if (indices) explain(option,indices);
          else finish();
        };
        $('options').append(option);
      }
    }
    $('solve').setAttribute('aria-expanded','true');
    $('theories').hidden = false;
    $('guess').hidden = true;
    focus($('theories').querySelector('h3'),'nearest');
    $('theories').scrollIntoView({block:'nearest'});
  }
  $('solve').onclick = $('guess').onclick = choose;
  $('hint').onclick = $('clue').onclick = e=>{
    Soli.played(true);
    const note = make('p',file.hints[hints++]);
    $('hints').append(note);
    if (hints===2) e.currentTarget.hidden = true;
    else e.currentTarget.textContent = t.secondHint;
    note.scrollIntoView({block:'nearest'});
  };
  function finish() {
    cover();
    finished = true;
    Soli.played(true);
    const end = $('end');
    const seenKey='solicards-seen-'+Soli.dailyKey('mystery');
    if (group && day) Soli.store.setItem(seenKey,day);
    const seen=group || day && Soli.store.getItem(seenKey)===day;
    Soli.told?.(!seen);
    end.querySelector('h3').textContent = seen ? t.solution : t.rightEnd;
    const copy = end.querySelector('p');
    copy.replaceChildren();
    const sentences = file.solution.replace(/[。！？]|[.!?] (?=[A-ZÀ-ŽА-ЯІЇЄ가-힣])/gu,'$&\n').split('\n');
    let length = 0;
    for (const sentence of sentences) {
      const size = /[。！？]/.test(file.solution) ? 62 : 140;
      if (length>size/3 && length+sentence.length>size) {
        copy.append(document.createElement('br'));
        length = 0;
      }
      copy.append(sentence);
      length += sentence.length;
    }
    const line = end.querySelector('strong');
    line.hidden = !!seen;
    if (group) {
      $('read').hidden = $('hold').hidden = $('clue').hidden = $('reveal').hidden = $('stamps').hidden = true;
    } else {
      for (let i=0;i<12;i++) open(i,false);
      $('hint').hidden = $('theories').hidden = $('solve').hidden = $('guess').hidden = true;
      if (!seen) {
        const best = scores();
        best[card.id] = Math.min(asked.size,best[card.id] ?? 12);
        try { Soli.store.setItem(key,JSON.stringify(best)); } catch {}
        line.textContent = t.solvedWith.replace('{n}',asked.size)+' · '+t.fewest.replace('{n}',best[card.id]);
        tick();
      }
      if (day) try { Soli.store.setItem(progress,'null'); } catch {}
    }
    if (day) Soli.finish('mystery',day);
    end.hidden = false;
    focus(end,'center');
  }

   
  const hold = $('hold');
  let pending, touch;
  function cover() {
    clearTimeout(pending);
    touch = null;
    $('secret').hidden = true;
    $('secret').replaceChildren();
  }
  function peek() {
    if (!group || finished) return;
    Soli.played();
    $('secret').textContent = file.solution;
    const secret = $('secret');
    secret.style.fontSize = '';
    secret.hidden = false;
    let size = parseFloat(getComputedStyle(secret).fontSize);
    while (secret.scrollHeight>secret.clientHeight && size>13) secret.style.fontSize = --size+'px';
  }
  hold.onpointerdown = e=>{
    if (!e.isPrimary || e.button!==0) return;
    cover();
    hold.setPointerCapture(e.pointerId);
    touch = {id:e.pointerId,x:e.clientX,y:e.clientY};
    pending = setTimeout(peek,350);
  };
  hold.onpointermove = e=>{
    if (touch?.id===e.pointerId && Math.hypot(e.clientX-touch.x,e.clientY-touch.y)>16) cover();
  };
  hold.oncontextmenu = e=>e.preventDefault();
  hold.onkeydown = e=>{
    if (e.code==='Space' || e.code==='Enter') {
      e.preventDefault();
      if (!e.repeat) {
        cover();
        pending = setTimeout(peek,350);
      }
    }
  };
  hold.onblur = cover;
  for (const type of ['pointerup','pointercancel','lostpointercapture']) addEventListener(type,e=>{
    if (touch?.id===e.pointerId) cover();
  },true);
  for (const type of ['keyup','blur','orientationchange','resize','pagehide','popstate','hashchange','beforeprint']) addEventListener(type,cover,type!=='blur');
   
  addEventListener('pagehide',()=>{
    if (group && finished) {
      finished = false;
      mode(true);
    }
  });
  document.addEventListener('visibilitychange',cover);
  screen.orientation?.addEventListener('change',cover);
  $('stamps').onclick = e=>{
    const code = e.target.dataset.ink;
    if (!code) return;
    Soli.played();
    const item = make('li',++stamps+'. '+ink[code]);
    item.dataset.ink = code;
    $('log').append(item);
    if ($('log').children.length>6) $('log').firstChild.remove();
    $('host').scrollIntoView({block:'nearest'});
  };
  $('reveal').onclick = ()=>{
    cover();
    Soli.confirmNew({sure:t.confirmReveal,keep:t.no,neu:t.yes},()=>{ Soli.round?.(); finish(); });
  };

   
  function sheets() {
    const pool = available(), pages = $('pages');
    const first = Math.max(0,pool.indexOf(card));
    const eight = pool.slice(first).concat(pool.slice(0,first)).slice(0,8);
    pages.replaceChildren();
    for (const back of [false,true]) {
      const side = document.createElement('section');
      for (let i=0;i<8;i++) {
        const m = eight[back ? i^1 : i];
        const part = document.createElement('article');
        if (m) {
          part.dataset.id = m.id;
          part.dir = 'auto';
          part.append(make('b',m.n+'. '+m.title),make('p',back ? decode(m.id).solution : m.story));
        }
        side.append(part);
      }
      pages.append(side);
    }
    pages.classList.add('measuring');
    for (const el of pages.querySelectorAll('article')) {
      for (let size=12;size>=8;size-=.25) {
        el.style.fontSize = size+'pt';
        if (el.scrollHeight<=el.clientHeight) break;
      }
    }
    pages.classList.remove('measuring');
  }
  addEventListener('beforeprint',sheets);
  addEventListener('afterprint',()=>$('pages').replaceChildren());
  if ($('print')) $('print').onclick = ()=>{
    $('duplex').hidden = !$('duplex').hidden;
    $('print').setAttribute('aria-expanded',String(!$('duplex').hidden));
    if (!$('duplex').hidden) $('duplex').scrollIntoView({block:'nearest'});
  };
  if ($('duplex')) $('duplex').querySelector('button').onclick = ()=>window.print();
  tick();
  if (params.has('daily')) daily(true);
  else start(cards.find(m=>m.id===params.get('case')) || cards.find(m=>m.id===$('case').dataset.id),'',true);
})();
