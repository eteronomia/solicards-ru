 
const EndShow = (() => {
  const get = id => document.getElementById(id);
  let current;
   
  if (typeof document==='undefined') return;  
  const result = document.createElement('span');
  result.className = 'game-result';
  result.setAttribute('role','status');
  result.setAttribute('aria-atomic','true');
  document.body.append(result);
  function reset() {
    stop();
    current?.settle?.();
    if (!current) return;
    const {board, see, back, panel} = current;
    const replay = panel.contains(document.activeElement) || document.activeElement===see;
    if (replay) document.activeElement.blur();
    current.keys?.abort();
    if (current.reveal) removeEventListener('resize',current.reveal);
    current.shape?.disconnect();
    current.watch?.disconnect();
    current.detach?.();
    board.classList.remove('finished');
    const review = get('handReview');
    if (review) {
      review.remove();
      if (current.scroll != null) scrollTo({top:current.scroll,behavior:'instant'});
    }
    current.hide();
    see?.closest('.soloFinish,.boardFinish')?.remove(); see?.remove(); back?.remove(); get('trail')?.remove();
    current = null;
    result.textContent = '';
     
    if (replay) Soli.returnToBoard(board);
    if (replay && !current) requestAnimationFrame(() => {
      if (current || !board.isConnected || document.body.classList.contains('embed')) return;
      const bar = document.querySelector('.bar');
      if (bar && bar.getBoundingClientRect().top < 0) bar.scrollIntoView({block:'start',behavior:'instant'});
       
      else if ((board.closest('.felt') || board).getBoundingClientRect().bottom <= innerHeight + 2) return;
      Soli.show(true);
    });
  }

   
   
  function rest(done) {
    stop();
    if (reduced()) return;
    const timer=setTimeout(()=>{ cancel=null; done(); },1500);
    cancel=()=>{ clearTimeout(timer); cancel=null; };
  }

   
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cancel;
  function stop() { cancel?.(); }
  function party({board, pictures, delay=900, label}, done) {
    stop();
    if (reduced()) return;
    let timer, frame, layer, hidden=[], active=true;
    function finish(show=true,event) {
      if (!active) return;
      active=false; cancel=null;
      clearTimeout(timer); cancelAnimationFrame(frame);
      removeEventListener('keydown',key,true);
      if (layer) { layer.remove(); layer.width=layer.height=0; }
      for (const el of hidden) el.style.visibility='';
      if (show) done?.(event);
    }
    function key(e) {
      if (['Escape','Enter',' '].includes(e.key)) {
        e.preventDefault(); e.stopImmediatePropagation(); finish();
      }
    }
    cancel=()=>finish(false);
     
    const start=performance.now();
    frame=requestAnimationFrame(async()=>{
      if (reduced() || !board.isConnected) return finish(false);
      const scale=Math.min(2,devicePixelRatio);
      let W=innerWidth, H=innerHeight;
      let items;
      try {
        items=await pictures();
      } catch (err) { console.error(err); return finish(); }
      if (!active) return;
      if (!items.length) return finish();
      timer=setTimeout(launch,Math.max(0,delay-(performance.now()-start)));
      function launch() {
        if (reduced() || !board.isConnected) return finish(false);
        const cv=layer=document.createElement('canvas'), x=cv.getContext('2d');
        cv.id='trail'; cv.width=W*scale; cv.height=H*scale;
        cv.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:9999;cursor:pointer;touch-action:none';
        cv.tabIndex=0; cv.setAttribute('role','button'); cv.setAttribute('aria-label',label || '✓');
        x.scale(scale,scale); x.strokeStyle='rgba(30,24,18,.55)';
        cv.onclick=e=>finish(true,e); addEventListener('keydown',key,true);
        document.body.append(cv); cv.focus({preventScroll:true});
        timer=setTimeout(()=>finish(),12000);
        let fly=[], n=0, tick=0;
        const count=Math.min(items.length,60);
        function resize() {
           
          const dx=(innerWidth-W)/2, dy=innerHeight-H;
          const trail=document.createElement('canvas');
          trail.width=cv.width; trail.height=cv.height;
          trail.getContext('2d').drawImage(cv,0,0);
          W=innerWidth; H=innerHeight;
          cv.width=W*scale; cv.height=H*scale;
          x.drawImage(trail,dx*scale,dy*scale);
          x.scale(scale,scale); x.strokeStyle='rgba(30,24,18,.55)';
          for (const c of fly) { c.x+=dx; c.y+=dy; }
          for (const c of items) {
            c.x=Math.max(0,Math.min(W-c.w,c.x+dx));
            c.y=Math.max(0,Math.min(H-c.h,c.y+dy));
          }
        }
        (function cascade() {
          if (innerWidth!==W || innerHeight!==H) resize();
          if (n<count && tick++%6===0) {
            const item=items[n++%items.length];
            if (item.hide) { item.hide.style.visibility='hidden'; hidden.push(item.hide); }
            fly.push({...item,vx:(Math.random()<.6?-1:1)*(2+Math.random()*5.5),vy:-Math.random()*5});
          }
          for (const c of fly) {
            c.x+=c.vx; c.vy+=.6; c.y+=c.vy;
            if (c.y+c.h>H) { c.y=H-c.h; c.vy*=-.86; }
            x.drawImage(c.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.w,c.h);
            if (c.border) x.strokeRect(c.x+.5,c.y+.5,c.w-1,c.h-1);
          }
          fly=fly.filter(c=>c.x>-c.w && c.x<W);
          if (n===count && !fly.length) return finish();
          frame=requestAnimationFrame(cascade);
        })();
      }
    });
  }

   
   
  function tuck(board, bar) {
    const box = board.getBoundingClientRect(), height = board.clientHeight;
    let low = 0;
    for (const e of board.children) {
      if (!e.getClientRects().length || getComputedStyle(e).visibility === 'hidden') continue;
       
      const move = /translate\((-?[\d.]+)px, ?(-?[\d.]+)px\)/.exec(e.style.transform), r = e.getBoundingClientRect();
      const x = move ? e.offsetLeft+Number(move[1]) : r.left-box.left, y = move ? e.offsetTop+Number(move[2]) : r.top-box.top;
      const w = move ? e.offsetWidth : r.width, h = move ? e.offsetHeight : r.height;
      if (w && h && x < box.width-2 && x+w > 2 && y < height-2 && y+h > 2) low = Math.max(low,y+h);
    }
    const free = height-low;
    bar.style.marginTop = low && free > 40 ? Math.round(24-free)+'px' : '';
  }

   
   
  function trim(list) {
    if (!list) return;
    list.classList.remove('trimmed'); list.style.maxHeight = '';
    if (list.scrollHeight <= list.clientHeight) return;
    const face = '.mini,.stone', box = e => e.getBoundingClientRect(), {top,bottom} = box(list), y = list.scrollTop;
    const card = [...list.querySelectorAll(face)].find(e => box(e).bottom+y > bottom);
    if (!card || box(card).top+y+box(card).height*.6 < bottom-18) return;
    const hand = card.closest('.endHands > section,.reviewCards'), first = hand && box(hand.querySelector(face)).top > box(card).top-6;
    const room = box(first ? hand : card.closest('.endGroup') || card).top+y-top-4;  
    if (room > 60 && room < list.clientHeight) { list.classList.add('trimmed'); list.style.maxHeight = room+'px'; }
  }

   
  function moreBelow(list) {
    if (!list) return;
    list.classList.toggle('more-below',list.scrollTop + list.clientHeight < list.scrollHeight - 1);
  }

   
   
  function alongside(board,panel,line,solo) {
    if (!current) {
      const place = solo && document.createComment('win panel');
      if (solo) {
        panel.before(place);
        panel.removeAttribute('role');
        panel.removeAttribute('aria-modal');
        board.after(panel);
      }
      panel.hidden = false;
      board.classList.add('finished');
      const reveal = () => requestAnimationFrame(() => {
        if (panel.hidden || current?.panel !== panel) return;
        const position = (solo ? board : board.querySelector('.sheet')).getBoundingClientRect();
        const row = panel.getBoundingClientRect();
        let top = Math.min(row.top, position.top - (board.classList.contains('clock') ? 18 : 0));
        const bottom = Math.max(row.bottom,position.bottom);
         
        const edge = innerHeight, undo = solo && get('undo');
        if (undo && bottom - undo.getBoundingClientRect().top + 4 <= edge)
          top = Math.min(top, undo.getBoundingClientRect().top - 4);
        if (bottom > edge || (top < 0 && bottom-top <= edge))
          scrollBy({top:Math.max(bottom-edge, Math.min(0,top)),behavior:'instant'});
      });
      current = {board,panel,reveal,hide() {
        panel.hidden = true;
        if (solo) {
          place.replaceWith(panel);
          panel.setAttribute('role','dialog');
          panel.setAttribute('aria-modal','true');
        }
      }};
      addEventListener('resize',reveal);
      if (document.readyState !== 'complete') addEventListener('pageshow',reveal,{once:true});
       
      if (Soli.keyboard) [...panel.querySelectorAll('button:enabled')].find(e => e.getClientRects().length)?.focus({preventScroll:true});
    }
    panel.hidden = false; Soli.dots(panel);
    if (!says(result,line)) result.textContent = line;
    current.reveal();
  }

   
  function whole(board) {
    if (innerWidth > 760 && !Soli.sideways()) return;
    requestAnimationFrame(() => {
      const button = get('seeResult'), r = board.parentNode.getBoundingClientRect(); if (!button || !get('end').hidden) return;
      const top = r.height > innerHeight + 8 ? Math.max(r.top, button.getBoundingClientRect().bottom + 10 - innerHeight) : Math.max(0, r.bottom - innerHeight) || Math.min(0, r.top);
      scrollBy({ top, behavior: 'instant' });
    });
  }
  function present(words, line, won, solo = false, options = {}) {
    Soli.told?.(won);
    const {board = get('board'), panel = get(solo ? 'won' : 'end'), anchor, inline, bar, cards = true, cascade = false} = options;
    for (const place of [panel, bar]) place?.classList.toggle('bigPrint', printed(board));
    if (options.direct) return alongside(board,panel,line,solo);
    const actions = solo || anchor ? null : bar || get('actions');
    const first = !current;
    if (!current) {
       
       
      const keep = !inline && !solo && typeof history !== 'undefined';
      const reopen = keep && history.state?.score === line;
      function remember(open) {
        if (!keep || !open && !history.state?.score) return;
        const state = {...history.state};
        if (open) state.score = line;
        else delete state.score;
        try { history.replaceState(state,''); } catch {}
      }
      const see = document.createElement('button'), back = document.createElement('button');
      const desk = board.closest('.desk'), dialog = typeof panel.showModal === 'function';
      function hide() {
        remember(false);
        document.documentElement.classList.remove('score-open');
        if (dialog) panel.close();
        else panel.hidden = true;
        if (!inline && !dialog) desk.inert = false;
        if (anchor && see.parentNode) see.parentNode.hidden = false;
      }
      current = {board, panel, see, back, hide, scroll:bar ? scrollY : null};
       
      board.classList.add('finished');
      if (bar) {
        tuck(board,bar);
         
        current.shape = new ResizeObserver(() => { tuck(board,bar); current?.reveal?.(); });
        current.shape.observe(board);
      }
      see.id = 'seeResult'; see.textContent = words.see;
      back.id = 'seeTable'; back.textContent = words.back;
      if (anchor) {
        const bar = document.createElement('div'), why = document.createElement('span');
        bar.className = 'boardFinish'; bar.dir = 'auto'; why.id = 'result-reason';
        current.why = why; bar.append(why,see); anchor.after(bar);
        const main = panel.querySelector('.go');
        if (main) main.after(back); else panel.append(back);
      } else panel.querySelector(solo ? '#again' : '#endgo').after(back);
       
       
      const reveal = () => requestAnimationFrame(() => {
        if (!see.isConnected) return;
        if (dialog ? panel.open : !panel.hidden) {
          const list = panel.querySelector('#endb');
          if (!list?.scrollTop) trim(list);
          moreBelow(list); return;
        }
        const {top,bottom:edge} = board.getBoundingClientRect();
         
         
         
        const foot = e => e?.getBoundingClientRect().bottom || 0;
        const must = Math.max(anchor===board ? edge : 0, ...[see, board.querySelector('.seas .own, :scope > .sheet')].map(foot));
        const bottom = Math.max(must, bar ? foot(get('scoreline')) : 0), whole = top < 0 && bottom-top < innerHeight;
        const cards = [...board.querySelectorAll('.card.up:not([hidden])')].map(e => e.getBoundingClientRect()).filter(r => r.height);
        const first = Math.min(...cards.map(r => r.top));
         
         
        if (bottom > innerHeight || whole || first < 0) scrollBy({behavior:'instant',
          top:whole ? top-6 : Math.max(must-innerHeight+6, Math.min(bottom-innerHeight+6, first-6))});
      });
      if (!solo) {
        current.reveal=reveal;
        addEventListener('resize',reveal);
         
        if (document.readyState === 'complete') reveal();
        else addEventListener('pageshow',() => document.fonts.ready.then(() => requestAnimationFrame(reveal)),{once:true});
      }

      function open(event) {
         
        const old = see.getBoundingClientRect();
         
        if (!inline && (event?.detail || !event && old.width)) {
          const guard = e => {
            if (!e.detail) return;
            const near = event ? Math.hypot(e.clientX-event.clientX,e.clientY-event.clientY)<24 :
              e.clientX>=old.left-12 && e.clientX<=old.right+12 && e.clientY>=old.top-12 && e.clientY<=old.bottom+12;
            if (near) { e.preventDefault(); e.stopImmediatePropagation(); }
          };
          panel.addEventListener('click',guard,true);
          setTimeout(()=>panel.removeEventListener('click',guard,true),event ? 320 : 650);
        }
        remember(true);
        stop(); current.settle?.(); delete see.dataset.celebrate;
        if (!inline && !dialog) document.documentElement.classList.add('score-open');
        if (dialog) panel.showModal();
        else panel.hidden = false;
        if (inline) see.parentNode.hidden = true;
        else if (!dialog) desk.inert = true;
        back.focus({preventScroll:!inline || !!options.summary});
        if (inline) (options.summary || panel).scrollIntoView({block:'nearest'});
        panel.scrollTop = 0;
        const report=panel.querySelector('#endb');
        if (report) report.scrollTop = 0;
        Soli.dots(panel); trim(report); moreBelow(report);
        const list = panel.querySelector('.sk-list');
        if (list) list.scrollTop = list.scrollHeight;
      }
      const report = panel.querySelector('#endb');
      if (report) {
        const update = () => moreBelow(report);
        report.addEventListener('scroll',update,{passive:true});
        current.watch = new ResizeObserver(update);
        current.watch.observe(report);
        const wheel = e => {
          if (report.contains(e.target) || e.ctrlKey || report.scrollHeight<=report.clientHeight) return;
          report.scrollTop += e.deltaY * (e.deltaMode===1 ? 18 : e.deltaMode===2 ? report.clientHeight : 1);
          e.preventDefault();
        };
        panel.addEventListener('wheel',wheel,{passive:false});
        current.detach = () => {
          report.removeEventListener('scroll',update);
          panel.removeEventListener('wheel',wheel);
        };
      }
      back.onclick = () => {
        hide();
        see.focus({preventScroll:!solo});
        if (!solo) reveal();
      };
      see.onclick = open;
       
      if (!dialog && !inline) {
        current.keys=new AbortController();
        panel.addEventListener('keydown',event=>{
          if (event.key==='Escape') {
            event.preventDefault(); event.stopPropagation(); back.onclick(); return;
          }
          if (event.key!=='Tab') return;
          const items=[...panel.querySelectorAll('button:enabled,a[href],input:enabled,select:enabled,[tabindex="0"]')]
            .filter(el=>el.tabIndex>=0 && el.getClientRects().length && !el.closest('[inert]'));
          const start=items[0], end=items.at(-1);
          if (event.target===(event.shiftKey ? start : end)) {
            event.preventDefault();
            (event.shiftKey ? end : start).focus();
          }
        },{signal:current.keys.signal});
      }
      if (won && (!reduced() || options.restored || reopen)) see.dataset.won='true';
      if (options.restored || reopen) open();
      else if (won && !options.manual && !reduced()) {
        if (cascade) {
          see.dataset.celebrate='true';
          party({...options,board,label:words.see},open);
        } else if (inline && !board.classList.contains('chess')) open();
         
        else rest(open);
      }
      if (solo) {
        const bar = document.createElement('div');
        bar.className = 'soloFinish';
        current.why = document.createElement('span');
        current.why.id = 'result-reason';
        bar.append(current.why,see); board.before(bar);
        if (panel.hidden) bar.scrollIntoView({block:'nearest'});
      }
    }
    if (current.why && !says(current.why,line)) { current.why.textContent = line; Soli.dots(current.why); }
     
    if ((solo || anchor || bar) && !says(result,line)) result.textContent=line;
    if (actions) {
      const message = bar ? bar.querySelector('p') : get('message');
      if (!says(message,line)) pieces(message,line);
      if (!actions.contains(current.see)) actions.append(current.see);
    }
    if (!first) return;
    const reason = current.why || (bar ? bar.querySelector('p') : get('message'));
    if (reason) {
      reason.id || (reason.id = 'result-reason');
      current.see.setAttribute('aria-describedby',reason.id);
    }
    if (Soli.keyboard && (document.activeElement===document.body || board.contains(document.activeElement)))
      current.see.focus({preventScroll:true});
  }

   
  const says = (e, line) => e.textContent===(globalThis.ownDigits?.(line) ?? line);

   
  function pieces(e, line) {
    const text = document.createElement('span'), parts = line.split(' · '), most = Math.min(26,(e.parentNode?.clientWidth || 999) / 9.5);  
    parts.forEach((part,i) => {
       
      const end = part.lastIndexOf('. ')+2, whole = document.createElement('span');
      const cut = part.length < most ? 0 : end > 1 && part.length-end < most ? end : part.lastIndexOf(' ')+1;
      whole.className = 'whole'; whole.textContent = part.slice(cut);
      if (i) text.append(' · ');
      text.append(part.slice(0,cut),whole);
    });
    e.replaceChildren(text); Soli.dots(e);
  }

   
  function review(T, line, {board = get('board'), anchor = board, panel = get('end'), inline = false, won = false, ...options} = {}) {
    const plain = options.plain || panel.classList.contains('endbox');
    if (current && (current.panel !== panel || (plain || options.direct ? current.see : !current.see?.isConnected))) reset();
    if (plain) {
      Soli.told?.(won);
      const first = !current;
      current = {board, panel, hide:() => { panel.hidden = true; }};
      board.classList.add('finished');
      panel.dataset.result = 'inline';
      panel.hidden = false;
      if (!says(result,line)) result.textContent = line;
      if (first && document.readyState === 'complete') {
        if (Soli.keyboard) { panel.tabIndex = -1; panel.focus({preventScroll:true}); }
        panel.scrollIntoView({block:'nearest',behavior:'instant'});
      }
      return;
    }
    present(T.ending,line,won,false,{board,anchor,panel,inline,cards:false,...options});
  }

   
   
   
  const card = (rank, suit, label, letter = '', sign = '') => '<i class="mini'+(letter ? ' marked'+(suit%2 ? ' red' : '')+(rank>9 ? ' pic' : '') : '')+
    '" role="img" aria-label="'+label+'" style="--r:'+rank+';--s:'+suit+'">'+(letter ? '<b>'+letter+'</b><u>'+sign+'</u><em>'+sign+'</em>' : '')+'</i>';
  const printed = board => board.classList.contains('jumbo') || !!board.querySelector('#melds.jumbo');
  function hands(sets, names, points, face, groups=[], first=0, left='') {
    const seats = sets.map((_,i) => i);
    if (first > 0) seats.unshift(...seats.splice(first,1));
    return '<div class="endHands">' + seats.map(i => {
      const laid = combinations(groups[i] || []), rest = '<div class="leftovers">'+sets[i].map(c=>face(c)).join('')+'</div>';
      return '<section data-seat="'+i+'"><header>'+names[i]+ ' · '+points[i]+'</header>'+(left && sets[i].length ? '<p>'+left+'</p>'+rest+laid : laid+rest)+'</section>';
    }).join('')+'</div>';
  }
   
  function seats(T, key, read, write, refresh, positions) {
    const defaults = T.names.slice(), saved = read(key, []);
    const custom = Array.isArray(saved) ? saved : [];
     
    const clean = text => typeof text === 'string' ? text.replace(/[<>&"$]/g,'').trim().slice(0,20) : '';
    function labels(n) {
      if (positions) return positions(n);
      if (n === 2) return defaults.slice(0,2);
      const full = [defaults[0],T.firstSeat,defaults[2],defaults[3]];
      if (n === 3) full.splice(2,1);
      return full;
    }
    function apply(n) {
      T.seatLabels = labels(n);
      T.names = T.seatLabels.map((name,i) => clean(custom[i]) || name);
       
      T.brief = T.names.map((name,i) => {
         
        if (positions || !i || n === 2 || clean(custom[i]) || i === 2 && T.partner && defaults[2].startsWith(T.partner)) return name;
        return T.shortSeats[n === 3 && i === 2 ? 2 : i-1];
      });
      T.tags = innerWidth > 760 && !Soli.sideways() ? T.names : T.brief;
    }
    function edit(panel, n, describe = name => name) {
      const field = document.createElement('details'), title = document.createElement('summary');
      field.className = 'seatNames'; title.textContent = T.playerNames; field.append(title);
      labels(n).forEach((name,i) => {
        const label = document.createElement('label'), input = document.createElement('input');
        input.maxLength = 20; input.autocomplete = 'off'; input.value = clean(custom[i]);
        input.onchange = event => event.stopPropagation();
        input.oninput = () => { custom[i] = clean(input.value); write(key,custom); refresh(); };
        label.append(describe(name,i),input); field.append(label);
      });
      panel.querySelector('.seatNames')?.remove();
      panel.querySelector('.done').before(field);
    }
    return {apply,edit,name:(i,fallback) => clean(custom[i]) || fallback};
  }
  function boardSeats(T, labels, refresh) {
    const read = key => { try { return JSON.parse(Soli.store.getItem(key)); } catch {} };
    const write = (key,value) => { try { Soli.store.setItem(key,JSON.stringify(value)); } catch {} };
    const key = 'solicards-names-'+location.pathname;
    return seats({names:[],playerNames:T.playerNames},key,read,write,refresh,labels);
  }
   
   
   
   
  async function playTurn(S,rules,level,move,reply) {
    const choose=t=>reply(rules,t,level);
    const first=level===4 ? await choose(S) : rules.choose(S,level);
    const lays=a=>a && ['lay','add','exchange'].includes(a.type);
    if (reduced() || !lays(first)) return move(first);
    const trial=structuredClone(S), actions=[first];
    for (let i=0;i<24;i++) {
      const action=actions[i];
      if (!rules.play(trial,structuredClone(action))) break;
      if (trial.result) {
        if ((trial.result.closer ?? trial.result.p)!==S.turn) break;
        for (const [j,a] of actions.entries()) move(a,j<actions.length-1);
        return;
      }
      if (trial.turn!==S.turn || !lays(action) || trial.phase!=='play') break;
      const next=level===4 ? await choose(trial) : rules.choose(trial,level);
      if (!lays(next) && next.type!=='discard') break;
      actions.push(next);
    }
    move(first);
  }

   
   
  function closingRow(seat,plays) {
    if (current.replayed) { current.settle?.(); return; }
    if (reduced() || !seat) return;
    const steps=plays.filter(step=>step.cards.length && step.target);
    if (!steps.length) return;
    current.replayed=true;
    const {board}=current, at=seat.getBoundingClientRect(), motions=[], fields=new Set();
    let delay=350;
    for (const step of steps) {
      const nodes=step.nodes?.length ? step.nodes : [step.target], pace=Math.min(140,560/nodes.length);
      for (const el of nodes) {
        const box=el.getBoundingClientRect(), dx=at.x+at.width/2-box.x-box.width/2, dy=at.y+at.height/2-box.y-box.height/2;
        const from={transform:'translate('+dx+'px,'+dy+'px) scale(.8)',zIndex:60};
        motions.push(el.animate([{...from,opacity:0},{...from,opacity:1,offset:.08},{transform:'none',zIndex:60,opacity:1}],
          {delay,duration:450,easing:'cubic-bezier(.3,.7,.3,1)',fill:'backwards'}));
        delay+=pace;
      }
      const field=step.target.closest('#melds,#sets');
      if (field) fields.add(field);
      delay+=300;
    }
    for (const field of fields) field.classList.add('arriving');
    const timer=setTimeout(()=>{ current?.settle?.(); current?.reveal?.(); },delay+450);
    const hurry=()=>current?.settle?.();
    board.addEventListener('pointerdown',hurry);
    current.settle=()=>{
      clearTimeout(timer); board.removeEventListener('pointerdown',hurry);
      for (const m of motions) m.cancel();
      for (const field of fields) field.classList.remove('arriving');
      current.settle=null;
    };
  }
  function combinations(groups) {
    return groups.map(({html,last,decided})=>'<div class="endGroup'+(last?' playedNow':'')+(decided?' decided':'')+'">'+html+'</div>').join('');
  }
   
  function tiles(S,T,line,tile,group,order,discard,c=S.result.c,short=false) {
    const {winners,p,pts,groups}=S.result;
    Soli.told?.(p===0 && !S.result.cancel);
    const won=winners.length ? winners.includes(0) && winners.length<S.hand.length : p===0;
     
    const why=short ? [line.replace(/[.]$/,''),...pts.map((v,p)=>v ? (T.tags || T.names)[p]+' '+(v>0 ? '+' : '')+v : '').filter(Boolean)].join(' · ') : line;
    present(T.ending,why,won,false,{cards:false,short});
    get('rack').inert=true;
    const all=groups || S.table, plays=[], bySeat=S.hand.map(()=>[]);
    get('sets').innerHTML=all.map(g=>{
      const cards=groups ? g.tiles : g.tiles.filter(t=>S.fresh?.includes(t));
      const last=p>=0 && cards.length>0, closing=p>=0 && (groups || g.p===p || last);
      if (closing) bySeat[p].push({html:group(g),last});
      else if (winners.includes(g.p)) bySeat[g.p].push({html:group(g),last:false});
      return '<button disabled class="'+(closing?'closing':'')+(last?' playedNow':'')+'">'+group(g)+'</button>';
    }).join('');
    all.forEach((g,i)=>{
      const target=get('sets').children[i], cards=groups ? g.tiles : g.tiles.filter(t=>S.fresh?.includes(t));
      if (cards.length) plays.push({cards,target,nodes:[...target.children].filter((_,k)=>cards.includes(g.tiles[k]))});
    });
    const leftovers=S.hand.map((h,i)=>groups && p===i ? [] : order(i));
    get('endb').insertAdjacentHTML('beforeend',hands(leftovers,T.names,pts,tile,bySeat,p>=0 ? p : winners[0]));
    if (c>=0) {
      get(discard).classList.add('closing');
      plays.push({cards:[c],target:get(discard).querySelector('.stone')});
    }
    if (!won && p>0) closingRow(get('rivals').children[get('out1')?3-p:p-1] || get('rivals'),plays);
    get('sets').querySelector('.closing')?.scrollIntoView({block:'nearest'});
  }
  return {whole, playTurn, closingRow, rest, stop, present, review, boardSeats, card, hands, reset, seats, tiles};
})();
var BGWeights={"hit":[-1.578109,1.393729,-0.051667,0.400906,-0.131029,0.111023,0.056632,-0.160727,0.014683,0.4,-0.4,-0.353305,-0.39282,0.303668,-0.084425,1.073167,1.586434,-1.049624,0.07063,-0.148622,0.033799,-0.068791,-0.015001,0.031598,-0.000108,-0.4,0.4,0.306677,0.449684,-0.145609,0.161727,-1.387449,-0.27809,1.506654,-0.021133,-0.115343,-0.048937,0.116224,0.196849,0.136604,-0.134822,0.139968,-0.016064,0.073406,-0.007565,0.073739,0.073154,0.025018,0.000137,0.042374,0.177529,-0.057269,-0.028594,0.145161,0.030681,-0.019808,0.0024,0.065075,0.091758,0.071834,0.065123,0.079205,0.086348,-0.146891,0.074705,0.004459,0.116585,-0.243634,0.005813,0.018716,-0.016586,0.214752,0.063671,0.176052,0.103625,-0.1657,-0.093708,0.037773,0.099921,-0.072522,0.028628,-0.088685,-0.071673,0.050994,-0.119971,-0.009598,0.022758,-0.126947,0.062002,-0.072488,-0.127642,0.109474,0.002596,0.04314,0.046119,0.080487,-0.087505,0.16243,0.013476,0.04594,0.066682,0.283347,-0.023424,-0.194626,0.17523,0.017905,0.0728,0.037516,0.044416,0.026279,-0.000958,0.056951,-0.072602,-0.035617,0.126209,0.086876,-0.108044,-0.05376,-0.155963,0.124409,-0.101674,0.175194,-0.20792,0.078027,-0.106022,-0.012444,-0.075691,-0.09529,-0.037088,0.003413,-0.237866,-0.162947,0.083625,0.233345,-0.049542,-0.349098,0.021778,0.056483,0.029381,0.139934,0.073559,0.006465,-0.081901,0.110605,0.077298,-0.046508,0.085914,-0.036399,-0.032925,-0.058462,-0.120363,-0.049991,0.028523,0.036759,-0.069651,-0.082466,0.02333,-0.018607,-0.090372,-0.015396,-0.065087,-0.076597,-0.109729,0.038007,-0.045891,0.045636,0.016669,0.116427,-0.04553,0.098712,-0.006762,-0.098948,-0.076498,-0.208325,0.141317,-0.00001,-0.126484,0.129226,-0.087398,0.104749,0.010953,0.026602,0.141062,-0.045516,-0.019852,-0.042404,0.05828,0.143546,-0.064228,-0.010084,-0.173299,0.04337,0.095765,0.036504,0.048859,-0.122704,-0.033056,-0.010563,-0.127095,-0.053181,0.099253,0.05076,0.093501,-0.161443],"race":[-2.108121,1.30654,-0.25,0.181026,0.260362,-0.045608,-0.110618,-0.2,-0.2,0.4,-0.4,-0.145451,-1.131382,0.229348,0.18153,0.804708,2.095257,-0.98567,0.25,-0.196439,-0.221626,0.047012,0.106795,0.2,0.2,-0.4,0.4,0.157564,1.111199,-0.193187,-0.118997,-1.147843,-0.089626,1.761625,-0.105053,-0.067843,-0.068925,0.150726,0.10197,0.140444,-0.222661,0.068288,-0.026354,0.073406,-0.007565,-0.033744,0.019107,-0.041911,-0.077927,0.158838,0.25034,-0.1973,-0.102233,0.134314,0.162159,-0.039579,0.080905,0.042383,0.079926,0.071834,0.065123,0.136853,0.088392,-0.178827,0.1156,-0.249119,0.015152,-0.446839,-0.065538,0.108021,0.002298,0.091778,0.003002,0.080761,0.06704,-0.115551,-0.066815,0.037773,0.099921,-0.147783,0.071771,0.035595,-0.09035,0.115886,-0.034404,-0.095753,0.01773,-0.040012,0.115435,-0.00965,-0.087984,0.120546,0.0158,0.04314,0.046119,0.128744,-0.053172,0.103985,0.007303,-0.052002,0.092711,-0.055763,-0.020489,-0.06956,0.12459,-0.060264,-0.08661,-0.019728,0.068237,-0.00494,-0.020078,0.056951,-0.072602,-0.079632,-0.012514,0.102349,-0.160094,0.127971,0.003017,-0.05804,-0.079281,0.114597,-0.102698,-0.012308,0.041269,-0.068086,-0.076834,-0.09529,-0.037088,0.007268,-0.083782,-0.155418,0.1577,-0.07811,-0.173525,-0.295699,-0.010384,0.058345,0.033357,0.046266,-0.009519,-0.045515,-0.062746,0.106493,0.070742,-0.046508,0.085914,-0.098681,-0.016094,-0.038689,-0.132192,-0.012998,0.038223,0.0192,-0.087439,-0.088541,-0.028739,-0.053396,-0.049422,-0.015013,-0.069514,-0.076597,-0.109729,0.077202,-0.11682,-0.014111,0.044915,0.06176,-0.123884,-0.044371,-0.063714,0.133921,-0.075436,-0.274098,-0.089433,-0.064972,-0.142736,0.064105,-0.079752,0.104749,0.010953,-0.031076,0.075262,0.101862,-0.072897,0.270676,0.116263,0.093746,-0.062092,-0.000673,-0.076373,0.031033,0.113256,0.032075,0.081491,-0.122704,-0.033056,0.039689,-0.089144,0.001411,0.154384,-0.116916,0.1059,-0.432512],"pin":[-1.88291,0.545897,-0.25,0.093397,0.197869,0.179393,-0.042841,-0.079937,-0.248687,0.350027,-0.319143,-0.314678,-0.412505,0.320445,-0.144919,0.616361,1.809256,-0.466954,0.25,-0.113539,-0.223446,-0.173989,-0.024397,0.016508,0.068933,-0.319143,0.350027,0.366211,0.445656,-0.276325,0.117777,-0.626157,-0.093687,0.0083,-0.534199,-0.211448,-0.068925,0.026934,0.466617,0.034276,-0.4681,-0.366767,0.049781,0.040064,0.00421,0.257346,0.323779,-0.170816,0.204247,-0.033997,0.30427,0.150861,-0.102233,0.105486,-0.335142,-0.046953,-0.230548,0.300586,-0.020913,0.083609,0.03178,-0.14889,-0.49442,0.091127,-0.212016,0.119979,0.038219,-0.627022,-0.046506,0.03912,0.002298,0.038825,0.071993,0.025567,0.267492,-0.015683,0.062625,0.019424,0.105934,-0.280673,-0.225163,-0.093664,0.028154,0.049218,0.138595,-0.293868,0.01773,-0.033101,0.005962,0.023233,0.102367,0.062878,-0.05535,0.049153,0.02777,0.231031,0.428082,-0.048169,-0.041114,-0.437635,-0.060213,-0.879451,-0.272985,-0.418871,0.12459,-0.126455,0.511689,-0.046499,0.251764,-0.309352,0.044171,-0.008253,-0.00297,0.277489,0.834455,-0.154696,0.318313,-0.243786,0.597376,0.403197,-0.079281,0.074447,-0.666814,0.057229,0.384916,0.378993,-0.082088,-0.025657,-0.102292,-0.343165,-0.770477,0.332318,-0.139062,0.287351,-0.116888,-1.023099,-0.269039,0.446112,0.033357,0.113254,0.14403,-0.083965,-0.124955,-0.076086,0.123223,-0.186771,0.077731,-0.169483,-0.537362,0.089673,-0.055403,0.345041,0.094953,-0.027954,-0.087439,0.035105,-0.094859,0.066406,-0.094384,-0.01995,-0.088222,-0.084779,-0.249992,0.23348,0.462828,0.055218,-0.112737,-0.135339,0.08187,-0.853891,-0.684868,-0.513531,-0.075436,-0.355142,0.56322,-0.007643,-0.105564,0.176225,-0.016696,0.018514,0.132903,0.294072,1.451928,-0.29154,0.541212,-0.318717,0.620236,0.575682,-0.062092,0.280251,-0.552418,0.031993,0.014881,-0.161798,0.014455,-0.000755,-0.11929,-0.280336,-1.48156,0.208518,-0.461883,0.339574,0.073194,-1.486309]}
;
 
 
 
 
var Levels = (() => {
  const mix = {
    sevenbridge: [0, 1], pageone: [0, 1],
    yut: [0, 1],
    pachisi: [0.99, 1.61],
    ur: [0, 1],
    senet: [0, 1],
    congkak: [0, 1],
    ninehouses: [0, 1],
    janggi: [0, 1],
    makruk: [0, 1],
    tafl: [0.65, 1.48],
    briscola: [0, 0.31, 1.28],
    riichi: [0, 0.55],
    belote: [0, 0.49, 1.24],
    burraco: [0.5, 1.52],
    buraco: [1.01, 1.29],
    bigtwo: [0, 1],
    daifugo: [0, 0.93],
    matgo: [0, 0.65],
    koikoi: [0, 0.79],
    truco: [0, 0.5, 1.38],
    trucobr: [0, 1.4],
    coinche: [1.13, 1.44],
    tienlen: [0, 0.75],
    gofish: [0, 0.95],
    families: [0, 0.63],
    schwimmen: [0.44, 0.74],
    thirtyone: [0.63, 0.84],
    cribbage: [0, 0.9],
    kings: [0, 0.83],
    'buraco-aberto': [1.49, 1.71],
    canasta: [0.88, 1.73],
    indian: [0.3, 0.59],
    gin: [0.57, 0.88],
    speed: [0, 1.45],
    basic: [1.11, 1.51],
    tongits: [0, 0.79],
    remi: [0, 0.5],
    romme: [0.3, 0.76],
    rami: [0, 1.16],
    zole: [0.25, 1.25],
    skat: [0, 1.07, 1.38],
    remik: [0.51, 1.23],
    zoliky: [0.86, 1.31],
    hearts: [0, 0.66, 1.24],
    carioca: [0.53, 1.26],
    spades: [0.18, 0.8, 1.42],
    okey: [0, 0.49, 1.25],
    beccaccino: [0.4, 0.94],
    machiavelli: [0, 0.56],
    scopa: [0, 0.33, 1.33],
    tablic: [0.41, 1.04],
    'tablic-4': [0.47, 1.04],
    'tablic-251': [0.65, 1.32],  
    'tablic-4-251': [0.7, 1.32],
    bridge: [0, 0.59],
    'okey-101': [0, 0.66, 1.59],
    durak: [0, 0.47, 1.12],
    perevodnoy: [0.28, 0.89],
    remiro: [0.3, 1.11],
    tute: [0, 1.24],
    hartenjagen: [0.3, 0.97],
    cruce: [0.3, 1.15],
    tarok: [0, 0.78],
    tarot: [0, 0.75],
    whist: [0.3, 1.14],
    brisca: [0, 0.86],
    euchre: [0.3, 0.82],
    escoba: [0, 0.85],
    scala40: [0.3, 0.87],
    tysiac: [1.01, 1.34],
    pisti: [0, 1.32],
    batak: [0, 0.44, 0.76],
    klaverjassen: [0.48, 1.1],
    sueca: [0, 0.56, 1.11],
    jass: [1.15, 1.5],
    prsi: [0, 0.62],
    courtpiece: [0.36, 0.84],
    fivehundred: [0.49, 1.12],
    twentyfive: [0, 1.05],
    'twentyfive-45': [0, 0.9],
    callbreak: [0.3, 0.83],
    rentz: [0.15, 0.85],
    whistro: [0.4, 1.05],
    ohhell: [0.51, 1.07],
    tarneeb: [0.3, 0.88],
    plump: [0.42, 1.45],
    boerenbridge: [0.42, 1.12],
    maumau: [0, 0.83],
    marias: [0, 1.23],
    belot: [0.98, 1.3],
    reversi: [0.34, 0.74, 1.04],
    maubr: [0, 0.8],
    huit: [0, 0.8],
    vriatter: [0, 0.8],
    onecard: [0, 0.8],
    crazy8: [0, 0.69],
    star: [0.54, 1.1],
    makao: [0, 0.81],
    pesten: [0, 0.67],
    schnapsen: [0, 1.37],
    pinochle: [0.3, 0.83],
    bela: [0.3, 0.81],
    chkobba: [0, 1.06],
    baloot: [0.59, 1.31],
    mill: [0, 0.5, 1.06],
    morabaraba: [0.35, 1.16],
    tressette: [1.27, 1.49, 1.71],
    king: [0.08, 0.49, 1.03],
    go: [0, 1],  
    gomoku: [0, 0.8, 1.61],
    kierki: [0.3, 1],
    santase: [0, 1.47],
    'xo-3': [0.3, 0.95],
    'xo-4': [0, 0.42],
    'xo-5': [0, 1.12],
    'xo-9': [1.34, 1.69],
    sea: [0, 0.55],
    'sos-6': [0.75, 1.17],
    'sos-8': [0.86, 1.35],
    'sos-10': [1.3, 1.66],
    mancala: [0, 0.54, 0.99],
    'ludo-tr': [0, 0.79],
    'yatzy-es': [0, 1.24],
    'truco-4': [0, 1.22],
    'trucobr-4': [0, 1.49],
    'pisti-4': [0, 1.33],
    'ludo-pt': [0.45, 0.91],
    'ludo-en': [0, 0.83],
    'ludo-de': [0, 0.62],
    'ludo-pl': [0, 0.84],
    parques: [0, 0.54],
    'ludo-es': [0.39, 1.03],
    'yatzy-north': [0.09, 1.44],
    'yatzy-boxes': [0, 1.47],
    'domino-0': [0.41, 0.94, 1.47],
    'domino-1': [0.51, 0.88, 1.41],
    'domino-2': [0, 0.51, 1.04],
    'domino-3': [0, 0.25, 1.17],
    'domino-4': [0, 0.31, 1.29],
    mexicantrain: [1.33, 1.72],
    pisyedili: [0, 0.72],
    whot: [0, 0.82],
    agonia: [0, 0.68],
    macao: [0.2, 0.74],
    'sedma-ro': [0, 1.31],
    'sedma-hu': [0, 1.41],
    'sedma-cs': [0.41, 1.23],
    'sedma-sk': [1.09, 1.54],
    xeri: [0.91, 1.5],
    tarot3: [0, 0.86],
    tysiac2: [1.25, 1.57],
    vandatta: [0, 0.62],
    schafkopf: [0, 1.16],
    doppelkopf: [0, 1.1],
    'backgammon-bg': [0.04, 0.3, 0.78],
    'checkers-en': [0.24, 0.58, 0.86],
    'checkers-tr': [0.31, 0.61, 0.86],
    'checkers-nl': [0.26, 0.59, 0.86],
    'checkers-ru': [0.24, 0.57, 0.83],
    'backgammon-tavla': [0.85, 1.06],
    'backgammon-shesh': [0.85, 1.06],
    'backgammon-portes': [0.85, 1.06],
    'dots-3': [0.38, 1.35],
    'dots-4': [0.15, 1.21],
    'dots-5': [0.61, 1.35],
    'dots-6': [0.62, 1.37],
    mangala: [0.59, 1.21],
    'backgammon-narde': [0, 0.65],
    'backgammon-moultezim': [0, 0.65],
    'backgammon-fevga': [0, 0.59],
    'backgammon-plakoto': [0.01, 0.81],
    'backgammon-tapa': [0.02, 0.86],
    'backgammon-gul': [0, 0.9],
    toc: [1.03, 1.46],
    jackaroo: [1.04, 1.46],
    dog: [1, 1.47],
    crokinole: [0.34, 1.25],
    carrom: [0.93, 1.4],
    chinchon: [0.78, 0.91],
    cinquillo: [0, 0.5],
    manillen: [0.62, 1.1],
    manille: [0.4, 0.87],
    botifarra: [0.87, 1.47],
    bauernschnapsen: [0.56, 0.81],
    watten: [0.52, 0.75],
    wiezen: [0, 0.53],
    rikken: [0, 0.49, 0.91],
    toepen: [0, 1],
    mus: [0, 0.45, 0.95],
    guinote: [0, 0.22, 1.11],
    'guinote-2': [0, 0.38, 0.76],
    burako: [0.55, 1.14],
    tranca: [0.97, 1.38],
    canastra: [0.42, 0.87],
    'canastra-2': [0.3, 0.87],
    jamb: [0, 1],
    farkle: [0, 1],
    liarsdice: [0.66, 1.15],
    handfoot: [.44, .82],
    sevens: [0, 1],
    bluffcards: [0, 1],
    maexchen: [0, 0.66, 1.31],
    shutbox: [0, 0.66],
    batakgomme: [0, 0.65],
    scopone: [0.86, 1.18],
    'ludo-bg': [0, 0.82],
    'ludo-nl': [0, 0.81],
    'ludo-sv': [0, 0.9],
    'ludo-da': [0.47, 1.2],
    'ludo-no': [0, 0.85],
    'ludo-hi': [0.39, 0.93],
    'ludo-cs': [0, 0.78],
    'ludo-ro': [0, 0.79],
    'ludo-lv': [0, 0.82],
    'ludo-ru': [0, 0.85],
    'ludo-uk': [0, 0.75],
    'ludo-el': [0, 0.86],
    'ludo-he': [0, 0.63],
    'checkers-pl': [0.24, 0.57, 0.83],
    'checkers-es': [0.24, 0.57, 0.83],
    'checkers-pt': [0.24, 0.57, 0.83],
    'checkers-pt-PT': [0.24, 0.57, 0.83],
    'checkers-de': [0.24, 0.57, 0.83],
    'checkers-it': [0.24, 0.58, 0.86],
    president: [0, 0.75],
    'president-de': [0, 0.9],
    'president-da': [0.17, 1.02],
    'president-fr': [0, 1.03],
    'president-nl': [0, 0.7],
    'tressette-4': [0.88, 1.44],
    'briscola-4': [0, 0.53],
    'brisca-4': [0.34, 0.7],
    'tute-4': [0, 0.62],
  };
   
   
  const beginner = new Set([
    'batak','scopa','okey','okey-101','briscola','tressette','king','durak',
    'hearts','spades','belote','skat','sueca','truco',
    'reversi','mill','gomoku','mancala','backgammon-bg',
    'mus','mus-4','guinote','guinote-2','maexchen','snapcards','ratmatch','nertz',
    ...Object.keys(mix).filter(id=>/^(checkers|domino)-/.test(id))
  ]);
   
  const expert = new Set([
    'belote','checkers-it','checkers-pl','checkers-es','checkers-pt-PT','checkers-pt','checkers-de','checkers-en','checkers-nl','checkers-ru','checkers-tr','domino-2','domino-3',
    'gomoku','guinote-2','king','maexchen','mus','mancala','reversi','scopa','spades'
  ]);
   
  const editions={
    guinote:['guinote','guinote-2'],
    checkers:Object.keys(mix).filter(id=>id.startsWith('checkers-')),
    domino:[0,1,2,3,4].map(i=>'domino-'+i), okey:['okey','okey-101'],
    truco:['truco','truco-4'], trucobr:['trucobr','trucobr-4'],
    backgammon:['backgammon-bg']
  };
  function offers(game,lang,choices=expert) {
    if (game==='mancala' && lang==='tr') return false;
    return (editions[game] || [game]).some(id=>choices.has(id));
  }
  function gear(game, level, rand = Math.random) {
    if (level===0 && (game==='batak' || game==='okey' || game==='okey-101' || game==='briscola' || game==='scopa' || game==='durak')) return 0;
    const m=mix[game];
    if (!m || level>2) return level===0 ? 1 : level;
    const x=m[level-(3-m.length)] ?? 0, low=x<1 ? 1 : 2;
    return rand() < x - low + 1 ? low + 1 : low;
  }
   
  const wrap = (game, player, rand, at = 2) => (...a) => {
    a[at] = gear(typeof game === 'function' ? game(a[0]) : game, a[at], rand);
    return player(...a);
  };
  return { mix, gear, wrap, beginner, expert, offers };
})();
if (typeof module === 'object') module.exports = Levels;
 
 
var Backgammon = (() => {
  const family = v => ['narde','moultezim','fevga','gul'].includes(v) ? 'race' : ['plakoto','tapa'].includes(v) ? 'pin' : 'hit';
  const cycle = ['portes','plakoto','fevga'];
  function start(o = {}, prev) {
    const round = prev ? prev.round + 1 : 0, v = o.game === 'tavli' ? cycle[round%3] : o.game==='tabla' ? ['portes','gul','tapa'][round%3] : o.game || 'bg', f = family(v);
    const a = Array(26).fill(0);
    if (f === 'hit') { a[24]=2; a[13]=5; a[8]=3; a[6]=5; } else a[24]=15;
    const winner = prev?.result?.p, repeat = winner >= 0 && ['tavla','portes','plakoto','tapa','fevga','narde','moultezim'].includes(v);
    const crawford = !!prev && !prev.crawford && !prev.post && prev.score.includes(o.target-1);
    return { o, crawford, post:!!(prev?.crawford || prev?.post), round, v, f, b:[a,a.slice()], pin:[0,0], score:prev ? prev.score.slice() : [0,0],
      p:repeat ? winner : -1, turn:0, cube:1, owner:-1, offer:false, dice:[], left:[], locks:0, heads:0 };
  }
  const other = (s,i) => s.f === 'race' ? (i+11)%24+1 : 25-i;
  const dieRoll=()=>1+Math.floor(Math.random()*6);
  function open(s,die=dieRoll) {
    if (s.p>=0) return;
    do s.open=[die(),die()]; while (s.open[0]===s.open[1]);
    s.p=+(s.open[1]>s.open[0]);
    if (s.v==='bg') setDice(s,...s.open);
  }
  function roll(s,die=dieRoll) {
    if(s.inherited) return;
    if (s.p<0) {
      open(s,die);
      if (s.v==='bg') return;
    }
    setDice(s,die(),die());
  }
  function setDice(s,a,b) {
    s.dice=[a,b]; s.left=a===b ? [a,a,a,a] : [a,b].sort((x,y)=>y-x);
  }
  function chain(s) {
    const [a,b]=s.dice;
    return s.v==='gul' && s.turn>=6 && !s.left.length && a===b && a<6 && !outcome(s);
  }
  function end(s,p,n) {
    const points=n*s.cube;
    if(p>=0) s.score[p]+=points;
    s.result={p,points,over:p>=0 && s.score[p]>=(s.o.target||1)};
  }
  function canDouble(s) {
    return s.v==='bg' && s.o.cube && s.o.target>1 && !s.crawford && s.turn>0 && !s.dice.length && !s.offer && !s.result && (s.owner<0 || s.owner===s.p);
  }
  const offerCube=s=>canDouble(s) && value(s)>.42 && s.score[s.p]+s.cube<s.o.target;
  const takeCube=s=>s.score[s.p]+s.cube>=s.o.target || value(s)<.61;
  function respond(s,take) {
    if(!s.offer) return;
    s.offer=false;
    if(take) { s.owner=1-s.p; s.cube*=2; } else end(s,s.p,1);
  }
   
  function outcome(s) {
    if(s.b[s.p][0]===15) return s.p+1;
    if(s.f==='pin') {
      const m=1<<24;
      if(s.pin[0]&s.pin[1]&m) return -1;
      for(let p=0;p<2;p++) if((s.pin[1-p]&m) && !s.b[p][24]) return p+1;
    }
    return 0;
  }
  function done(s) {
    const r=outcome(s), b=s.b[1-s.p];
     
     
    if(!r && s.turn>1 && s.f!=='hit' && s.left.length===(s.dice[0]===s.dice[1]?4:2)) {
      let mobile=false;
      for(let p=0;p<2 && !mobile;p++) for(let d=1;d<=6 && !mobile;d++)
        mobile=legal({...s,p,heads:0,left:[d]}).length>0;
      if(!mobile) return end(s,-1,0);
    }
    if(r<0 && s.v==='tapa') {
      s.score=s.score.map(n=>n+1);
      const over=Math.max(...s.score)>=(s.o.target||1);
      const p=over && s.score[0]!==s.score[1] ? +(s.score[1]>s.score[0]) : -1;
      s.result={p,points:1,over,bothPinned:true};
      return;
    }
    if(r) {
      const triple=s.v==='bg' ? b.slice(19).some(Boolean) : s.v==='shesh' && b[25];
      end(s,r<0 ? -1 : r-1,r<0 ? 0 : s.f==='pin' && s.b[r-1][0]!==15 ? 2 : b[0] ? 1 : triple ? 3 : 2);
    } else {
      const pass=s.v==='gul' && s.turn>=6 && !s.inherited && s.dice[0]===s.dice[1] &&
        s.left.length && (s.left.length<4 || s.series);
      if(!s.inherited) { s.p=1-s.p; s.turn++; }
      s.locks=s.heads=0; s.open=null; s.series=false;
      s.inherited=!!pass;
      if(!pass) { s.left=[]; s.dice=[]; }
    }
  }
  const pips = a => a.reduce((n,k,i)=>n+k*i,0);
  function far(a) { let i=25; while(i && !a[i]) i--; return i; }

   
   
  function blocked(s,a,b) {
    if(s.v==='moultezim') {
      let n=0; for(let i=7;i<=12;i++) if(a[i]) n++;
      return n>4;
    }
    if(s.v==='fevga') return a[24] && a[23] && a[22] && a[21] && a[20] && a[19];
    if(s.v!=='narde' || b[0]) return false;
    let run=0;
    for(let i=1;i<=24;i++) {
      if(b[i]) return false;
      run=a[other(s,i)] ? run+1 : 0;
      if(run===6) return true;
    }
    return false;
  }
  function shut(s,a,b) {
    if(s.v!=='fevga') return false;
    const k=far(b);
    if(k<=6 || b[k]!==15) return false;
    for(let i=k-6;i<k;i++) if(!a[other(s,i)]) return false;
    return true;
  }
  function put(s,i,j) {
    const p=s.p,q=1-p,a=s.b[p],b=s.b[q],k=other(s,j);
    if(!--a[i]) s.pin[q]&=~(1<<other(s,i));
    if(j && b[k] && !a[j]) {
      if(s.f==='pin') s.pin[q]|=1<<k;
      else { b[k]--; b[25]++; if(s.v==='tavla' && j<=6) s.locks|=1<<j; }
    }
    a[j]++; if(i===24) s.heads++;
  }
  function move(s,m) {
    put(s,m.i,m.j); s.left.splice(s.left.indexOf(m.d),1);
    if(chain(s)) { s.series=true; setDice(s,s.dice[0]+1,s.dice[0]+1); }
  }
   
   
  function plays(s,visit,all=false) {
    const p=s.p,q=1-p,a=s.b[p],b=s.b[q], dice=s.left, path=[], race=s.f==='race';
    const first=s.v==='narde' && s.turn<2, lead=s.v==='fevga'||s.v==='moultezim';
    const force=first && s.dice[0]===s.dice[1] && [3,4,6].includes(s.dice[0]) && !(s.turn===1 && s.dice[0]===4 && b[4]);
     
     
    const sorted=!all && dice.length>2 && (s.v==='gul' || s.f==='hit' && s.v!=='tavla');
    const seen=!all && !sorted && dice.length>2 ? new Set() : null;
    let best=-1;
    function walk(n,rev,hash) {
      const last=far(a), win=outcome(s);
      let found=false;
      if(n<dice.length && !win) {
        const d=dice[rev ? 1-n : n], low=last===25 ? 25 : 1;
        for(let i=sorted && n ? Math.min(last,path[n-1].i) : last;i>=low;i--) {
          if(!a[i] || (s.pin[p] & 1<<i) || ((s.locks & 1<<i) && a[i]===1)) continue;
          if(i===24 && ((s.v==='narde' && s.heads>=(force ? 2 : 1)) ||
            (lead && a[24]===14 && !a[0] && !a.slice(1,12).some(Boolean)))) continue;
          const j=Math.max(0,i-d),k=other(s,j);
          if(!j) {
            if(last>6 || (i<d && last>i)) continue;
          } else if(b[k] && (race || b[k]>=2 || (s.pin[p]&1<<j))) continue;
          if(s.v==='tavla' && last<=6 && j && dice.length===2 && !n && i<=dice[1] + dice[0]-d && (last===i || i===dice[1]+dice[0]-d)) continue;
          const pin=s.pin[q],lock=s.locks,h=s.heads,bar=b[25];
          put(s,i,j);
          if(!race || !blocked(s,a,b)) {
            found=true;
            const key=hash*primes[i];
             
            if(!seen || !seen.has(key)) {
              if(seen) seen.add(key);
              path[n]={i,j,d}; walk(n+1,rev,key);
            }
          }
          a[j]--; a[i]++; s.pin[q]=pin; s.locks=lock; s.heads=h;
          if(b[25]!==bar) { b[25]--; b[k]++; }
        }
      }
      if(!found) {
        const open=!shut(s,a,b);
         
         
        const pinEnd=win && a[0]!==15;
        const rank=(open ? 1000 : 0)+(force && s.heads===2 ? 100 : 0)+(pinEnd ? dice.length : n)*10+(!pinEnd && n===1 && dice.length===2 ? path[0].d : 0);
        if(rank>=best) { path.length=n; visit(path,rank>best); best=rank; }
      }
    }
    walk(0,false,1);
    if(dice.length===2) walk(0,true,0);
  }
  function legal(s) {
    const list=[];
    plays(s,(path,reset)=>{
      if(reset) list.length=0;
      const m=path[0];
      if(m && !list.some(x=>x.i===m.i && x.d===m.d)) list.push(m);
    },true);
    return list.sort((x,y)=>y.d-x.d);
  }
  const primes=[1,2,3,5,7,11,13,17,19,23,29,31,37,41,43,47,53,59,61,67,71,73,79,83,89,97];
   
   
  const N=33,H=6, x=new Float64Array(N), hidden=new Float64Array(H);
  function features(s,p,sides=2) {
    for(let side=0;side<sides;side++) {
      const t=p^side,a=s.b[t],b=s.b[1-t],race=s.f==='race',k=side*16;
      let pip=25*a[25], home=0, guard=0, run=0, prime=0, back=0, loose=0, risk=0, pins=0, trapped=0, stacks=0, gaps=0;
      const front=far(b);
      for(let i=1;i<=24;i++) {
        const c=a[i];
        if(!c) { run=0; if(i<=6) gaps++; continue; }
        pip+=c*i; if(i>18) back+=c;
        if(c>3) stacks+=c-3;
        const j=other(s,i);
        if(s.pin[t]&1<<i) { trapped+=i; run=0; continue; }
        if(race || c>1 || b[j]) {
          if(b[j]) pins+=j;
          guard++; if(i<=6) home++;
          if(++run>prime) prime=run;
        } else {
          run=0;
          if(front>j) {
            loose++;
            for(let u=j+1;u<=front && u<=j+6;u++) if(b[u]) risk+=i;
          }
        }
      }
      x[k]=pip/180; x[k+1]=a[0]/15; x[k+2]=a[25]/2; x[k+3]=home/6;
      x[k+4]=guard/8; x[k+5]=prime/6; x[k+6]=back/6; x[k+7]=loose/4;
      x[k+8]=risk/60; x[k+9]=pins/24; x[k+10]=trapped/24; x[k+11]=stacks/8;
      x[k+12]=far(a)/24; x[k+13]=gaps/6; x[k+14]=a[24]/15; x[k+15]=pip<60 ? (60-pip)/60 : 0;
    }
    x[N-1]=1; return x;
  }
  function net(w,input=x) {
    let v=0;
    for(let j=0,k=0;j<H;j++) {
      let z=0;
      for(let i=0;i<N;i++) z+=input[i]*w[k++];
      hidden[j]=z/(1+Math.abs(z)); v+=hidden[j]*w[k++];
    }
    return v;
  }
  const weights=typeof BGWeights!=='undefined' ? BGWeights : require('./backgammon-weights.json');
  function value(s,p=s.p) { return net(weights[s.f],features(s,p)); }
  function copy(s) { return {...s,score:s.score.slice(),b:s.b.map(a=>a.slice()),pin:s.pin.slice(),left:s.left.slice()}; }
   
   
  function naive(s,random) {
    const f=features(s,s.p,s.f==='race' ? 1 : 2);
    f[7]=f[8]=0;
    return net(weights[s.f],f)+slack*(random()-random());
  }
  const slack=.2;
  function candidates(s,count,random) {
    const top=[], race=s.f==='race';
     
     
    if(race) features(s,s.p);
    plays(s,(path,reset)=>{
      if(reset) top.length=0;
      const win=outcome(s), v=win ? (win<0 ? 0 : 10) : random ? naive(s,random) : race ? net(weights.race,features(s,s.p,1)) : value(s);
      if(top.length===count && v<=top[count-1].v) return;
      if(top.some(t=>t.v===v)) return;
      const i=top.findIndex(t=>t.v<v);
      top.splice(i<0 ? top.length : i,0,{v,path:path.slice()});
      if(top.length>count) top.pop();
    });
    return top;
  }
   
   
  function continuation(s,path) {
    while(path.length===4) {
      for(const m of path) move(s,m);
      if(s.left.length!==4) return outcome(s) ? 10 : value(s);
      const next=candidates(s,1)[0];
      if(next.path.length!==4) {
        for(const m of next.path) move(s,m);
        return next.v;
      }
      path=next.path;
    }
  }
   
  function choose(s,level,rand=Math.random,width=5) {
    level=Levels.gear('backgammon-'+s.v,level,rand);
    const top=candidates(s,level===4 ? 12 : level===3 ? width : 1,level===1 ? rand : null);
    if(top.length===1 || top[0].v===10) return top[0].path;
     
     
    const start=performance.now();
    let high=-Infinity, pick, searched=0;
    for(const t of top) {
      if(searched++>=2 && performance.now()-start>(level===4?850:145)) break;
      const r=copy(s);
      if(r.v==='gul' && t.path.length===4) {
        if(continuation(r,t.path)===10) return t.path;
      } else for(const m of t.path) move(r,m);
      if(outcome(r)) {
        if(t.v>high) { high=t.v; pick=t.path; }
        continue;
      }
       
      if(r.v==='gul' && r.inherited) {
        if(t.v>high) { high=t.v; pick=t.path; }
        continue;
      }
      done(r);
      if(r.inherited) {
        while(r.left.length) {
          const extra=candidates(r,1)[0].path;
          if(!extra.length) break;
          for(const m of extra) move(r,m);
        }
        if(outcome(r)) continue;
        done(r);
      }
      let sum=0;
      for(let a=1;a<=6;a++) for(let b=1;b<=a;b++) {
        setDice(r,a,b);
        const reply=candidates(r,1)[0];
        const v=r.v==='gul' && a===b && a<6 && r.turn>=6 && reply.path.length===4 ? continuation(copy(r),reply.path) : reply.v;
        sum-=(a===b ? 1 : 2)*Math.min(1,v);
      }
      if(sum>high) { high=sum; pick=t.path; }
    }
    return pick || top[0].path;
  }
  return {start,open,roll,setDice,canDouble,offerCube,takeCube,respond,move,legal,done,other,pips,choose,outcome,value,features,net,hidden,weights,N,H};
})();
if(typeof module!=='undefined') module.exports=Backgammon;
 
(() => {
  const B=Backgammon, $=id=>document.getElementById(id), cfg=JSON.parse($('cfg').textContent), T=cfg.t;
  const root=document.documentElement, key='solicards-backgammon-'+Soli.edition, board=$('board'), panel=$('rulesBox'), sty=$('sty');
  Soli.watchStatus(board);
  const read=(k,d)=>{ try { return JSON.parse(Soli.store.getItem(k))??d; } catch { return d; } };
  const write=(k,v)=>{ try { Soli.store.setItem(k,JSON.stringify(v)); } catch {} };
  const rules={game:T.variant,...Object.fromEntries(cfg.options.map(o=>[o.id,o.def])),...read(key+'-rules',{})};
  const look={table:'green',...read('solicards-look',{})};
  let {S,undo}=read(key,{S:B.start({...rules}),undo:[]}), level=read(key+'-opt',2), timer, pick, hint, moves, plan, steps=[];
  Soli.round?.(S.p>=0 || undo?.length);
   
  if (!('crawford' in S) && (S.o.cube || ['gul','narde','tapa'].includes(S.v))) {
    S=B.start({...rules}); undo=[];
  }
   
  let view=0, turn=0;
  const bar=$('undo');  
  const name=p=>Friends.active?Friends.name(p):p?T.cpu:T.you;
  const btn=(id,label)=>'<button id="'+id+'">'+label+'</button>';
  function die(n,used) {
    const dots=['','5','19','159','1379','13579','134679'][n];
    return '<span class="bgdie'+(used?' used':'')+'" aria-label="'+n+'">'+[...dots].map(x=>'<i style="grid-area:'+Math.ceil(x/3)+'/'+((x-1)%3+1)+'"></i>').join('')+'</span>';
  }
  let route=Computer.marks(S.b);
  function stepMark(m) {
    const from=S.p && m.i!==25?B.other(S,m.i):m.i;
    const to=S.p && m.j?B.other(S,m.j):m.j;
    if (S.p!==route[0] || !S.p && undo.length===1) route=[S.p];
    route.push(from,to);
    Computer.marks(S.b,route);
  }
  function pile(i,p,n,pinned=false) {
    const k=i===25 ? p===turn ? 25 : 26 : turn===view ? i : B.other(S,i);
    const can=moves.some(m=>m.i===k), lit=moves.some(m=>m.i===pick && m.j===k && (!hint || m.j===hint.j));
    const finalPin=S.result && pinned && (i===24 || B.other(S,i)===24);
    const col=i>12 ? i-12 : 13-i, pos=i===25 ? 7 : col+(col>6);
    let men='';
    for(let j=0;j<Math.min(n,5);j++) {
      const color=pinned && !j ? 1-p : p;
      men+='<i class="man c'+color+'">'+(n>5 && j===4 ? n-Number(pinned) : '')+'</i>';
    }
    const label=(i===25 ? T.bar : i)+(n ? ', '+name(p)+' '+(n-Number(pinned)) : '')+
      (pinned ? ', '+name(1-p)+' 1' : '');
    return '<button aria-label="'+label+'" class="point '+(i===25?'rail ':i%2?'light ':'dark ')+((i===25?p===view:i<=12)?'near ':'')+(pick===k?'picked ':'')+(lit?'dest ':'')+(can?'play':'')+(finalPin?' decisive':'')+(!Friends.active && route.slice(1).includes(i) && (i!==25 || route[0]===p)?route.lastIndexOf(i)%2?' move-paper departed':' move-paper':'')+
      '" style="--pos:'+pos+'" data-i="'+k+'" '+(can||lit?'':'disabled')+'>'+men+'</button>';
  }
  function paint(rolling=false) {
    const friend=Friends.active;
    if(friend) { view=Friends.facing(); turn=S.p; }
    const act=friend ? Friends.mine : !S.result, cpu=friend ? !act : S.p===1;
    const ask=S.offer && (friend ? act : cpu), mine=act && !S.offer && (friend || !cpu), rolled=S.dice.length;
    moves=mine && rolled ? B.legal(S) : [];
    let points='';
    for(let i=1;i<=24;i++) {
      const q=1-view,j=B.other(S,i),a=S.b[view][i],b=S.b[q][j],p=b && !(S.pin[q]&1<<j) ? q : view;
      points+=pile(i,p,a+b,!!(a&&b));
    }
     
    const first=(!friend || Friends.started) && !S.turn && !rolled && S.open;
    const dice=first ? S.open.map((d,p)=>'<i class="man c'+p+'"></i>'+die(d,p!==S.p)).join('') :
      S.dice.map((d,i)=>die(d,S.dice[0]===S.dice[1] ? S.left.length<=2*i : !S.left.includes(d))).join('');
    const off=moves.some(m=>!m.j && m.i===pick);
    const list=cfg.options.find(o=>o.id==='game'), cube=cfg.options.find(o=>o.id==='cube'), variant=list?.names[list.values.indexOf(['tavli','tabla'].includes(S.o.game)?S.v:S.o.game)]||'';
    $('scoreline').innerHTML=[0,1].map(p=>'<span><i class="man c'+p+'"></i>'+name(p)+' <b>'+S.score[p]+'</b>'+(look.pips?' ('+B.pips(S.b[p])+')':'')+'</span>').join('')+
      '<span>'+T.target+' <b>'+S.o.target+'</b></span>'+(S.crawford && S.o.cube && cube?'<span>'+cube.label.replace(/ *[(（].*/,'')+': '+cube.names[0]+'</span>':S.o.cube && S.o.target>1?'<b>×'+S.cube+'</b>':'')+(variant?'<span>'+variant+'</span>':'');
    const msg=S.result?'':S.inherited ? T.remainder : ask ? T.offer+' ×'+S.cube*2 : cpu ? friend ? '' : T.cpu : !rolled ? '' : !moves.length ? (S.left.length && !undo.length ? T.pass : '') :
      pick && !hint ? (off && !moves.some(m=>m.i===pick && m.j) ? '' : T.toPoint) : S.b[turn][25] ? T.bar :
      S.left.length===2 && S.left[0]!==S.left[1] ? (moves.some(m=>m.d===S.left[1]) ? T.both : T.high) : T.tap;
    let controls=ask ? btn('accept',T.accept)+btn('drop',T.drop) : '';
    if(mine) {
      if(!rolled) controls=btn('roll',T.roll)+(B.canDouble(S)?btn('double',T.double):'');
      if(undo.length && (friend || !bar)) controls+=btn('undo',T.cancel);
      if(off) controls+=btn('off',T.off);
      if(rolled && !moves.length) controls+=btn('done',T.endTurn);
    }
    board.innerHTML='<div class="frame"><div class="field">'+points+[1-view,view].map(p=>pile(25,p,S.b[p][25])).join('')+
      '<div class="dice '+(rolling?'roll':'')+'">'+dice+(rolled && S.dice[0]===S.dice[1]?'<b>×'+S.left.length+'</b>':'')+'</div>'+
      '<div class="tray">'+[1-view,view].map(p=>S.b[p][0]?'<i class="man c'+p+(S.b[p][0]===15?' decisive':'')+'">'+S.b[p][0]+'</i>':'').join('')+'</div></div></div>'+
      '<div class="actions" dir="auto"><span data-spoken>'+msg+'</span>'+controls+'</div>';
    $('hint').disabled=!moves.length;
    board.dataset.turn = mine || ask ? 'me' : '';
     
    Computer.free(!friend && (mine || ask || !!S.result),!friend && (ask || !!moves.length));
  }
  function multiplier(s) {
    if(!T.winValues || s.b[s.result.p]?.[0]!==15) return '';
    const n=s.result.points/s.cube;
    return T.winValues[n-1]+' ×'+n;
  }
  function detail(s) {
    const {p,points}=s.result;
    if(s.result.bothPinned) return T.bothPinned;
    if(p<0) return points ? T.bothPinned : s.v==='plakoto' && B.outcome(s)<0 ? T.bothPinned : '';
    const how=s.b[p][0]===15 ? multiplier(s) || T.ending.off : s.dice.length ? T.ending.pin : T.ending.declined;
    return s.o.target===1 ? how : how+' · +'+points;
  }
  function finish() {
    const {p,points,over}=S.result;
    $('end').querySelector('.fan').hidden=true;
    $('endh').textContent=p<0 ? T.draw : p ? T.lost : T.won;
     
    $('endb').innerHTML=S.o.target===1 ? '<p>'+detail(S)+'</p>' : (multiplier(S)?'<p>'+multiplier(S)+'</p>':'')+'<table><thead><tr><th>'+T.target+' '+S.o.target+'</th><th>'+T.you+'</th><th>'+T.cpu+'</th></tr></thead>'+
      '<tbody><tr><th>#'+(S.round+1)+'</th>'+[0,1].map(i=>'<td>'+(p===i || S.result.bothPinned || p<0 && points?'+'+points:0)+'</td>').join('')+'</tr>'+
      '<tr class="sum"><th></th><td>'+S.score[0]+'</td><td>'+S.score[1]+'</td></tr></tbody></table>';
    $('endgo').textContent=over ? T.again : T.nextGame;
    EndShow.review(T,[$('endh').textContent,detail(S)].filter(Boolean).join(' · '),{won:p===0,short:!over});
  }
  function update(rolling=false) {
    level=Computer.variant('backgammon-'+S.v,level);
    clearTimeout(timer); pick=hint=null;
    if(Friends.active) { Friends.draft(steps); return paint(); }
    if(T.openingRoll && S.p<0) B.open(S);
    write(key,{S,undo}); paint(rolling);
    if(S.result) return finish();
    if(S.p!==1 || S.offer) return;
    timer=setTimeout(async()=>{
      if(!S.dice.length) {
         
        Computer.begin(true);
        if(B.offerCube(S)) S.offer=true;
        else B.roll(S);
        return update(!S.offer);
      }
      plan || (plan = await Computer.reply(B,S,level));
      const m=plan.shift();
      if(m) { Soli.speak(T.cpu,m.i+' → '+Math.max(0,m.i-m.d)); Computer.begin(true); B.move(S,m); stepMark(m); if(!plan.length && S.left.length===4) plan=null; }
      else { B.done(S); plan=null; }
      update();
    },Computer.delay(!S.turn && S.open && !S.dice.length?1200:rolling?640:400));
  }
  board.onclick=e=>{
    const b=e.target.closest('button');
    if(!b || b.disabled || S.result) return;
    const friend=Friends.active;
    if(friend && !Friends.mine) return;
    if(b.id==='accept'||b.id==='drop') { if(friend) return Friends.play(b.id==='accept'?'take':'drop'); B.respond(S,b.id==='accept'); }
    else if(S.p===1 && !friend) return;
    else if(b.id==='roll') { if(friend) return Friends.roll(); Soli.moved?.(); if(S.p<0) B.open(S); else B.roll(S); return update(true); }
    else if(b.id==='double') { if(friend) return Friends.play('double'); S.offer=true; B.respond(S,B.takeCube(S)); }
    else if(b.id==='undo') { S=undo.pop(); steps.splice(-2); if(!friend) route=Computer.marks(S.b,route.slice(0,-2)); }
    else if(b.id==='done') { if(friend) return Friends.play(steps); B.done(S); undo=[]; }
    else {
      const i=+(b.dataset.i||0), m=moves.find(m=>m.i===pick && (i===pick || i===m.j) && (!hint || !i || m.d===hint.d));
      if(!m) { pick=i; hint=null; return paint(); }
      undo.push(structuredClone(S)); B.move(S,m); if(!friend) stepMark(m);
      if(friend) steps.push(m.i,m.d); else Soli.played();
    }
    update();
  };
  $('hint').onclick=()=>{ hint=B.choose(S,3)[0]; pick=hint.i; paint(); if(!hint.j) $('off')?.classList.add('hint'); };
  function fresh(prev) {
    EndShow.reset(); Computer.forget();
    Computer.reset(); S=B.start(prev?.o || {...rules},prev); route=Computer.marks(S.b,[]); plan=null; undo=[]; update(); }
  $('new').onclick=()=>{ if(S.result?.over || S.p<0 && !S.round) fresh(); else Soli.confirmNew(T,fresh); };
  $('endgo').onclick=()=>{ $('end').hidden=true; board.closest('.desk').inert=false; fresh(S.result.over?null:S); };
  $('opt').value=level;
  $('opt').onchange=()=>write(key+'-opt',level=+$('opt').value);
  $('rules').onclick=()=>{
    panel.innerHTML='<h2>'+T.rules+'</h2>'+cfg.options.map(o=>'<label class="opt"><span>'+o.label+'</span><select data-o="'+o.id+'">'+o.values.map((v,i)=>
      '<option value="'+i+'"'+(rules[o.id]===v?' selected':'')+'>'+o.names[i]+'</option>').join('')+'</select></label>').join('')+'<p class="note">'+[T.seriesNote,T.rulesNote].filter(Boolean).join(' ')+'</p><button class="done">'+T.done+'</button>';
    cubeSetting();
    panel.showModal();
  };
   
  function cubeSetting() {
    const cube=panel.querySelector('[data-o="cube"]');
    if (!cube || !cfg.options.some(o=>o.id==='game')) return;
    cube.disabled=rules.game!=='bg';
    if (cube.disabled) { cube.value='0'; rules.cube=false; }
  }
  panel.onchange=({target:b})=>{ const id=b.dataset.o; rules[id]=cfg.options.find(o=>o.id===id).values[b.value]; cubeSetting(); write(key+'-rules',rules); };
  panel.onclick=e=>{ if(e.target===panel||e.target.closest('.done')) panel.close(); };
  function dress() { root.dataset.table=look.table; }
  sty.innerHTML='<div data-row="table">'+['green','blue','wine','night'].map(v=>'<button class="sw sw-table" data-v="'+v+'" aria-label="'+(T.styles?.[v]||v)+'"></button>').join('')+'</div><label><input type="checkbox" '+(look.pips?'checked':'')+'> '+T.pips+'</label>';
  sty.onclick=({target:b})=>{ if(b===sty) sty.close(); if(b.dataset.v) { look.table=b.dataset.v; dress(); write('solicards-look',look); } };
  sty.onchange=({target:b})=>{ look.pips=b.checked; write('solicards-look',look); paint(); };
  $('style').onclick=()=>sty.showModal();
  board.closest('main').classList.add('backgammon-page');
  dress();
  Computer.undo(()=>({S,undo}),was=>{
    EndShow.reset(); $('end').hidden=true; board.closest('.desk').inert=false;
    ({S,undo}=was); plan=null; update();
  },undo.map((s,i)=>({S:s,undo:undo.slice(0,i)})));
   
  const room=$('friend-panel');
  if(room && T.singleLink) {
    new MutationObserver(()=>{
      const local=room.querySelector('.friend-local'), target=$('friend-target');
      if(!local || !target || local.contains(target)) return;
      $('friend-cube')?.closest('label').remove();
      target.id='local-target';
      local.prepend(target.closest('label'));
    }).observe(room,{childList:true});
    room.addEventListener('click',e=>{
      if(e.target.closest('[data-f="local"]')) $('local-target').id='friend-target';
    },true);
  }
  Friends.mount(B,T.singleLink?{game:rules.game,target:1,cube:false}:rules,(s,step)=>{
    clearTimeout(timer);
    if(s) { Computer.cancel(); S=s; undo=[]; steps=[]; pick=hint=null; }
    if (s && !step && Friends.mine) {
      const saved=Friends.draft();
      for (let k=0;k<saved.length;k+=2) {
        const m=B.legal(S).find(m=>m.i===saved[k] && m.d===saved[k+1]);
        if (!m) break;
        undo.push(structuredClone(S)); B.move(S,m); steps.push(m.i,m.d);
      }
    }
    paint(step?.roll);
    return step?.roll ? 640 : 430;
  },({did:m})=>{
    if(!m) return '';
    if(m.word) return T[m.word==='take'?'accept':m.word];
     
    const moved={};
    for(let k=0;k<m.steps.length;k+=2) {
      const step=m.steps[k]+'/'+Math.max(0,m.steps[k]-m.steps[k+1]);
      moved[step]=(moved[step]||0)+1;
    }
    return m.dice.join('-')+': '+(Object.entries(moved).map(([x,n])=>n>1?x+'('+n+')':x).join(' ')||T.pass);
  },undefined,undefined,detail);
  Friends.solo(update);
})();
