 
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
 
 
const CardReview = (() => {
  const get = id => document.getElementById(id);
  function seats(cfg, count, redraw, partners = false) {
    const T = cfg.t, words = T.cardSeats, you = T.you;
    const key = 'solicards-' + cfg.game + '-names';
    const read = k => { try { return JSON.parse(Soli.store.getItem(k)); } catch { return []; } };
    const write = (k,v) => { try { Soli.store.setItem(k,JSON.stringify(v)); } catch {} };
    const panel = get('rulesBox'), names = [], model = {names,playerNames:words.playerNames};
    let size = count, paired = partners, shared = false;
    const positions = n => T.durakSeat && (shared || n>2) ?
      Array.from({length:n},(_,i)=>!shared && !i ? you : !shared && paired && i===2 ? words.partner : T.durakSeat+' '+(i+1)) :
      cfg.game === 'bridge' ? T.seats :
      n === 2 ? [you,words.opponent] :
      n === 3 ? [you,words.left,words.right] :
      n === 5 && T.five ? [you,...T.five] :
      n === 5 ? [you,'Ouest','Nord-Ouest','Nord-Est','Est'] :
      [you,words.left,paired ? words.partner : words.top,words.right];
    const editor = EndShow.seats(model,key,read,write,() => { apply(size); redraw(); },positions);
    function apply(n) {
      size = n;
      editor.apply(n);
      names.splice(0,names.length,...model.names);
      T.you = names[0];
      if (n === 2) T.cpu = T.rival = names[1];
      for (const p of [0,1]) {
        const node = get('p'+p)?.previousSibling;
        if (node?.nodeType === Node.TEXT_NODE) node.data = names[p]+' ';
      }
    }
    apply(size);
    const edit = () => editor.edit(panel,size,(name,i) => {
      if (T.durakSeat || !i || size === 2 || paired && i === 2) return name;
      return words.descriptions?.[name] || words.opponent+' ('+name+')';
    });
    if (cfg.game === 'bridge') {
      panel.innerHTML = '<button class="done">'+T.done+'</button>';
      get('rules').onclick = () => panel.showModal();
      panel.querySelector('button').onclick = () => panel.close();
    }
     
    new MutationObserver(() => {
      if (panel.open && !panel.querySelector('.seatNames') && !document.body.classList.contains('far-hand')) edit();
    }).observe(panel,{childList:true,attributes:true,attributeFilter:['open']});
    return {names, resize(n, teams = partners, local = false) {
      if (n !== size || paired !== teams || shared !== local) {
        shared = local;
        paired = teams;
        apply(n);
        if (panel.open) edit();
      }
    }};
  }
   
   
   
  function light(seats,them,hands = [],pieces = [],trick = [],on = seats.findIndex(e => e?.matches('.on,.active'))) {
    const by = new Map(trick.map(([p,c]) => [c,p])), dark = p => (hands.length || seats.length) > 2 && on >= 0 && p > 0 && p !== on;
    const shade = new Set(hands.flatMap((h,p) => dark(p) ? h : []));
    seats.forEach((e,p) => { if (e) { e.dataset.seat = p; e.classList.toggle('them',!!them && !!them(p)); e.classList.toggle('shade',dark(p)); } });
    pieces.forEach((e,c) => { by.has(c) ? e.dataset.by = by.get(c) : e.removeAttribute('data-by'); e.classList.toggle('shade',shade.has(c)); });
  }
  function show(T,line,won,evidence = '',short = false,cards = true) {
    let bar = get('handReview');
    if (!bar) {
      bar = document.createElement('section');
      bar.id = 'handReview';
      bar.innerHTML = '<div class="evidence"></div><p dir="auto"></p>';
      get('board').after(bar);
    }
    const style = getComputedStyle(get('board'));
    for (const key of ['--deck','--ratio','--cols']) bar.style.setProperty(key,style.getPropertyValue(key));
    bar.firstChild.innerHTML = evidence;
    EndShow.present(T.ending,line,won,false,{bar,cards,short});
  }
  function cards(list,face,value) {
    return list.map(c => '<span>'+face(c)+(value ? '<b>'+value(c)+'</b>' : '')+'</span>').join('');
  }
  const mini = EndShow.card;
  const joker = (label,black) => '<i class="mini joker'+(black ? ' black' : '')+'" role="img" aria-label="'+label+'"></i>';
  function rows(hands,names,face,value) {
    return hands.map((h,p) => h.length ? '<div class="reviewCards"><strong>'+names[p]+'</strong><div>'+cards(h,face,value)+'</div></div>' : '').join('');
  }
   
  function tricks(history,names,face,value,players=false) {
    return history.map(({trick,winner,number},i) => '<div class="reviewCards"><strong>'+(number ?? i+1)+'. '+names[winner]+'</strong><div>'+
      laid(trick,winner,names,face,players)+'</div>'+(value ? '<b>'+value(trick,i)+'</b>' : '')+'</div>').join('');
  }
   
  const laid = (trick,winner,names,face,all) => trick.map(([seat,c])=>
    '<span title="'+names[seat]+'" class="'+(all ? 'by-seat ' : '')+(seat===0 ? 'my-play ' : '')+(seat===winner ? 'took' : '')+'">'+face(c)+
    (all || seat===0 ? '<small dir="auto">'+names[seat]+'</small>' : '')+'</span>').join('');
   
  const last = (trick,winner,names,face) => '<div class="reviewCards"><div>'+laid(trick,winner,names,face,true)+'</div></div>';
   
  const confirmNew = (T, needed, start) => needed ? Soli.confirmNew(T, start) : start();
   
  function pack(day, size, index=0) {
    let seed = Date.parse(day)/86400000 + 7919*index + 104729*size;
    const cards = Array.from({length:size}, (_,i)=>i);
    for(let i=size-1; i>0; i--) {
      seed=(Math.imul(seed,1664525)+1013904223) >>> 0;
      const j=Math.floor(seed*(i+1)/4294967296);
      [cards[i],cards[j]]=[cards[j],cards[i]];
    }
    return cards;
  }
  function deal(T, key, day, saved) {
    const resume=()=>location.assign(location.pathname);
    get('day').setAttribute('aria-pressed',String(!!day));
    get('day').onclick=()=>day===Soli.dealDate() ? resume() : location.assign('?daily');
    if (day) {
      get('new').onclick=resume;
      get('new').textContent=T.again=T.keep;
    }
    Soli.challenge(T,null,()=>({started:!!saved,resume:Soli.store.getItem(key)?resume:null}))(day);
  }
  return {pack,deal,seats,light,show,mini,joker,rows,tricks,last,cards,confirmNew};
})();
 
 
const HandEnd = (() => {
  const get = (id) => document.getElementById(id);
   
  const line = (names, points, winner = -1) => [...names.keys()].filter((p) => points[p] != null).sort((a, b) => (b === winner) - (a === winner))
    .map((p) => (names[p] + ' ' + points[p]).trim()).join(' · ');
   
 
 
 
  function rank(names, points, low = false, show = (n) => n < 0 ? '−' + -n : (points.some((v) => v < 0) && n > 0 ? '+' : '') + n) {
    const order = [...names.keys()].filter((p) => points[p] != null).sort((a, b) => low ? points[a] - points[b] : points[b] - points[a]);
    const best = order.filter((p) => points[p] === points[order[0]]).length;
    return [order.map((p) => names[p] + ' ' + show(points[p])).join(' · '), best < order.length ? best : 0];
  }
   
 
 
 
  function place(room) {
    const bar = get('handReview'), board = get('board');
    if (!bar) return;
    bar.classList.toggle('onTable', !!room);
    if (!room) return;
    const box = board.getBoundingClientRect(), k = box.width / board.offsetWidth || 1, set = (name, v) => bar.style.setProperty(name, Math.round(v) + 'px');
    const high = room.bottom - room.top;
    set('--left', room.left || 0); set('--right', room.right || 0); set('--up', 0); set('--down', 0);
    const own = (bar.getBoundingClientRect().top - box.top) / k, tall = bar.offsetHeight, spare = Math.max(0, high - tall);
    set('--up', room.top + spare / 2 - own); set('--down', Math.max(10, own - room.top - spare / 2 - tall));
  }
   
  function from(e) {
    if (!e) return null;
    const b = get('board').getBoundingClientRect(), r = e.getBoundingClientRect(), wide = r.width > 240;
    return { top: r.top - b.top, bottom: get('board').clientHeight, left: wide ? r.left - b.left : 0, right: wide ? b.right - r.right : 0 };
  }
   
  function show(T, text, { won, short = false, cards = true, room = null, named = true }) {
    CardReview.show(T, text, won, '', short, cards);
    const words = get('handReview').querySelector('p').firstChild;
    if (named && words && !words.querySelector('b')) {
      const parts = [...words.childNodes], dots = parts.flatMap((n, i) => n.textContent.includes('·') ? [i] : []), b = document.createElement('b');
      b.append(...parts.slice(0, dots[named - 1] ?? parts.length)); words.prepend(b);
    }
    place(room);
  }
  return { line, rank, from, place, show };
})();
 
 
const Travel = (() => {
  const board = document.getElementById('board'), still = matchMedia('(prefers-reduced-motion: reduce)');
  const easing = 'cubic-bezier(.25,.7,.3,1)';
  const frame = (a,b,zoom) => 'translate('+(a.left-b.left)/zoom+'px,'+(a.top-b.top)/zoom+'px) scale('+(a.width/b.width || 1)+')';
  const slide = (e,frames,duration) => e.animate(frames.map(transform => ({transform,transformOrigin:'0 0',zIndex:9})),{duration,easing});
   
  function spot(hand,width) {
    if (!hand) return;
    const r = hand.getBoundingClientRect(), one = [...hand.children].reverse().find(e => !e.matches('small,.heap'))?.getBoundingClientRect(), w = one?.width || width || r.width;
    return {left:r.left+(r.width-w)/2,top:r.top+(r.height-(one?.height || r.height))/2,width:w};
  }
   
 
  function draw(render,{from,to,time = 340} = {}) {
    if (still.matches || document.hidden) return render();
    const before = new Map([...board.querySelectorAll('[data-c]')].map(e => [e.dataset.c,{e,r:e.getBoundingClientRect()}]));
    render();
    const base = board.getBoundingClientRect(), zoom = base.width/board.offsetWidth || 1;
    for (const e of board.querySelectorAll('[data-c]')) {
      const c = e.dataset.c, a = before.get(c)?.r || from?.(+c), b = e.getBoundingClientRect();
      before.delete(c);
      if (a && b.width && Math.abs(a.left-b.left)+Math.abs(a.top-b.top)+Math.abs(a.width-b.width) > 1.5) slide(e,[frame(a,b,zoom),'none'],time);
    }
    const layer = document.createElement('div'), ways = [];
    layer.className = 'underway'; layer.inert = true;
    layer.style.cssText = 'position:absolute;inset:0;pointer-events:none';
    for (const [c,{e,r}] of before) {
      const way = to?.(+c), goal = way?.getBoundingClientRect?.() || way;
      if (!goal || !r.width) continue;
      const copy = e.cloneNode(true);
      copy.removeAttribute('data-c');
      copy.style.cssText = 'position:absolute;margin:0;translate:none;left:'+((r.left-base.left)/zoom-board.clientLeft)+'px;top:'+((r.top-base.top)/zoom-board.clientTop)+'px;width:'+r.width/zoom+'px';
      layer.append(copy);
      ways.push([copy,['none',frame(goal,r,zoom)]]);
    }
    if (!ways.length) return;
    board.append(layer);
    Promise.all(ways.map(([copy,frames]) => slide(copy,frames,time*1.3).finished)).then(() => layer.remove(),() => {});
  }
  return {draw,spot,still};
})();
 
const PackControls = (() => {
  const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
  function rules(OPTS,rules,T) {
    return `<h2>${esc(T.rules)}</h2>${OPTS.map((o) => (o.values ? `<label class="opt"><span>${esc(o.label)}${o.note ? `<small>${esc(o.note)}</small>` : ''}</span><select data-o="${o.id}">${o.values.map((v, i) => `<option value="${v}"${String(rules[o.id]) === String(v) ? ' selected' : ''}>${esc(o.names?.[i] ?? v)}</option>`).join('')}</select></label>` : `<label class="opt"><input type="checkbox" data-o="${o.id}"${rules[o.id] ? ' checked' : ''}> <span>${esc(o.label)}${o.note ? `<small>${esc(o.note)}</small>` : ''}</span></label>`)).join('')}<p class="note">${esc(T.rulesNote)}</p><button type="button" class="done">${esc(T.done)}</button>`;
  }
  function swatches(T) {
    return Object.entries({ table: ['green', 'blue', 'wine', 'night'], back: ['red', 'blue', 'green', 'black'], cards: ['classic', 'holdem', 'four', 'big', 'old'] }).map(([k, v]) => `<div data-row="${k}">${v.map((x) => `<button type="button" class="sw sw-${k}" data-k="${k}" data-v="${x}" aria-label="${T.styles[k]} · ${T.styles[x]}"></button>`).join('')}</div>`).join('');
  }
  return {rules,swatches};
})();
 
const CardDeal = (rand) => {
  function shuffle(a) {
    for (let i=a.length-1;i>0;i--) { const j=Math.floor(rand()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; }
    return a;
  }
  function deal(stock, hand, seats, count) {
    for (let i=0; i<count; i++) hand[seats[i % seats.length]].push(stock.pop());
  }
  function leaders(scores) {
    const top=Math.max(...scores);
    return scores.map((_,p)=>p).filter(i=>scores[i]===top);
  }
  function finish(S, scores, over=true) {
    const winners=leaders(scores);
    S.result={winner:winners.length===1?winners[0]:-1,winners,over};
  }
  function collect(S,p,group,size) {
    const counts=[], made=[];
    for (const card of S.hand[p]) {
      const set=group(card);
      counts[set]=(counts[set]||0)+1;
    }
    counts.forEach((count,set)=>{
      if (count!==size) return;
      made.push(set);
      S.books?.[p].push(set);
      S.points[p]++;
    });
    if (made.length) S.hand[p]=S.hand[p].filter(c=>counts[group(c)]!==size);
    return made;
  }
  return {shuffle,deal,leaders,finish,collect};
};
if (typeof module === 'object') module.exports = CardDeal;
 
function MeldSearch(h, list, value, drops, reply) {
   
   
  const path = [], scores = [], loose = [];
  let count = Infinity, best, defense;
  function visit(from, mask, n) {
    if (n < count) { best = path.slice(); count = n; defense = undefined; }
    else if (reply && n === count && n > 0) {
      defense ?? (defense = reply(best));
      const score = reply(path);
      if (score > defense) { best = path.slice(); defense = score; }
    }
    if (drops) for (let b = mask; b; b &= b - 1) {
      const bit = b & -b, i = 31 - Math.clz32(bit), v = n - value(h[i]);
      if (scores[i] == null || v < scores[i]) { scores[i] = v; loose[i] = mask ^ bit; }
    }
    for (let i = from; i < list.length; i++) {
      const g = list[i]; if ((mask & g.mask) !== g.mask) continue;
      path.push(g); visit(i + 1, mask ^ g.mask, n - g.points); path.pop();
    }
  }
  visit(0, (1 << h.length) - 1, h.reduce((n,c) => n + value(c), 0));
  return {best, count, scores, loose};
}
if (typeof module === 'object') module.exports = MeldSearch;
 
 
 
 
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
 
 
var Baraja = (() => {
  let rand = Math.random;
  const {shuffle,deal} = (typeof CardDeal === 'undefined' ? require('./card-deal.js') : CardDeal)(()=>rand());
  const search = typeof MeldSearch === 'undefined' ? require('./meld-search.js') : MeldSearch;
  const range = n => Array.from({length:n}, (_,i)=>i);
  const suit = c => Math.floor(c/12), rank = c => c%12;
  const number = (c,o) => rank(c)+1+(o.size===40 && rank(c)>=7 ? 2 : 0);
  const wild = (c,o) => c>=48 || (o.jokers===-1 && c===36);
  const value = (c,o) => wild(c,o) ? 25 : o.river && o.size===40 ? rank(c)+1 : number(c,o);
  const pack = o => range(4).flatMap(s=>range(o.size/4).map(r=>s*12+r)).concat(range(Math.max(o.jokers,0)).map(i=>48+i));
  const defaults = {
    chinchon:{players:2,size:40,jokers:0,limit:3,river:0,rejoin:false},
    cinquillo:{players:4,size:40,jokers:0,clockwise:false,target:0}
  };
  function start(g,options={},prev) {
    const o={...defaults[g],...options}, seats=range(o.players), active=prev?.result.left || seats;
    const stock=shuffle(pack(o)), hand=seats.map(()=>[]), totals=prev?.totals.slice() || seats.map(()=>0);
    const dealer=prev ? next(prev.dealer,active,o) : Math.floor(rand()*seats.length);
    const order=[];
    for (let p=dealer; order.length<active.length;) order.push(p=next(p,active,o));
    const S={g,o,hand,active,dealer,totals,round:(prev?.round||0)+1,turn:order[0],moves:0};
    if (g==='cinquillo') {
      deal(stock,hand,order,stock.length);
      S.turn=hand.findIndex(h=>h.includes(40));
      S.rows=range(4).map(()=>[]);
    } else {
      deal(stock,hand,order,7*active.length);
      Object.assign(S,{stock,pile:[stock.pop()],phase:'draw',used:prev?.used.slice()||[],recycled:false});
    }
    return S;
  }
  function next(p,active,o) {
    do { p=(p+(o.clockwise ? 1 : o.players-1))%o.players; } while (!active.includes(p));
    return p;
  }
   
   
  function split(h,o,drops=false,closing=false) {
    const list=[], js=[], suits=[[],[],[],[]], ranks=[];
    h.forEach((c,i)=>{
      if (wild(c,o)) js.push(i);
      else {
        suits[suit(c)].push(i);
        (((o$,k$,v$)=>o$[k$] ?? (o$[k$]=v$()))(ranks,rank(c),()=>([]))).push(i);
      }
    });
    function group(ix,set) {
      const n=ix.length;
      for (let bits=3;bits<1<<n;bits++) {
        if (!(bits & (bits-1))) continue;
        const real=[];
        let mask=0, points=0;
        for (let j=0;j<n;j++) if (bits>>j&1) {
          const i=ix[j]; real.push(h[i]); mask|=1<<i; points+=value(h[i],o);
        }
        const first=real[0], last=real.at(-1), gap=set ? 0 : last-first+1-real.length;
        if (gap>js.length || real.length+js.length<3) continue;
        for (let b=(1<<js.length)-1;b>=0;b--) {
          const count=(b&1)+(b>>1), size=real.length+count;
          if (size<3 || count<gap || count>1 && o.river || size>(set?4:o.size/4)) continue;
          const lo=set ? first : Math.max(first-rank(first),last-size+1);
          if (!set && rank(lo)+size>o.size/4) continue;
          let m=mask;
          for(let j=0;j<js.length;j++) if(b>>j&1) m|=1<<js[j];
          list.push({mask:m,points:points+25*count,set,lo,size,count});
        }
      }
    }
    for (const ix of suits) if (ix.length>=2) group(ix.sort((a,b)=>h[a]-h[b]),false);
    for (const ix of ranks) if (ix?.length>=2) group(ix,true);
     
    list.sort((a,b)=>b.size-a.size);
    const points=c=>value(c,o);
    let {best,count,scores,loose}=search(h,list,points,drops);
     
    if (closing && !o.river && count>0 && count<=o.limit) {
      const cost=h.reduce((n,c)=>n+points(c),0);
      for (const a of list) {
        const choices=a.size===6 ? [null] : a.size===3 ? list.filter(b=>b.size===3 && !(a.mask&b.mask)) : [];
        for (const b of choices) {
          const v=cost-a.points-(b?.points||0);
          if (v<=o.limit && (best.reduce((n,g)=>n+g.size,0)<6 || v<count)) {
            best=b?[a,b]:[a]; count=v;
          }
        }
      }
    }
    const melds=best.map(m=>{
      const cards=h.filter((_,i)=>m.mask>>i&1), js=cards.filter(c=>wild(c,o));
      return {...m,cards:m.set ? cards : range(m.size).map(i=>cards.includes(m.lo+i) && !wild(m.lo+i,o) ? m.lo+i : js.shift())};
    });
    const used=best.reduce((mask,g)=>mask|g.mask,0), dead=h.filter((_,i)=>!(used>>i&1));
    return {melds,dead,count,scores,loose,can:count<=o.limit && (!!o.river || dead.length<=1)};
  }
  function bonus(plan,o) {
    if (plan.dead.length) return plan.count;
    const g=plan.melds[0];
    if (g.size!==7) return -10;
    if (!g.count) return 'chinchon';
    return o.river ? -10 : g.count===1 ? -50 : -25;
  }
  function layoffs(plans,order,o) {
    const groups=order.flatMap(p=>plans[p].melds.map(m=>({...m,p})));
    let changed;
    do {
      changed=false;
      for (const p of order) {
        const a=plans[p];
        for (const c of [...a.dead]) {
          const j=wild(c,o);
          for (const m of groups) {
            if (j && o.river && m.count) continue;
            const left=rank(m.lo)>0 && (j || c===m.lo-1);
            const right=rank(m.lo)+m.size<o.size/4 && (j || c===m.lo+m.size);
            if (m.set ? m.size===4 || !j && rank(c)!==rank(m.lo) : !left && !right) continue;
            if (!m.set && left) m.lo--;
            m.size++; m.count+=+j;
            a.laid.push({c,onto:m.p}); a.dead.splice(a.dead.indexOf(c),1);
            a.count-=value(c,o); changed=true; break;
          }
        }
      }
    } while (changed);
  }
  function settle(S,closer) {
    const {hand,o,active,totals,used}=S;
    const plans=hand.map((h,p)=>{
      const {melds,dead,count}=split(h,o,false,p===closer);
      return {melds,dead,count,laid:[]};
    });
    const award=closer<0 ? null : bonus(plans[closer],o);
    if (award>0) {
      const order=[closer];
      while (order.length<active.length) order.push(next(order.at(-1),active,o));
      layoffs(plans,order,o);
    }
    const instant=award==='chinchon';
    const points=plans.map((a,p)=>instant ? 0 : p===closer && award<0 ? award : a.count);
    for (const p of active) totals[p]+=points[p];
    let left=instant ? [closer] : active.filter(p=>totals[p]<100);
    const returned=[];
    if (!left.length) {
      const min=Math.min(...active.map(p=>totals[p]));
      left=active.filter(p=>totals[p]===min);
    } else if (left.length>1 && o.rejoin) {
      const high=Math.max(...left.map(p=>totals[p]));
      for (const p of active) if (totals[p]>=100 && !used.includes(p)) {
        totals[p]=high; returned.push(p); used.push(p); left.push(p);
      }
    }
    S.result={closer,plans,points,award,left,returned,over:left.length===1 || totals[left[0]]>=100};
  }
  function allowed(S) {
    if (S.result) return [];
    if (!S.moves) return [40];
    return S.hand[S.turn].filter(c=>{
      const row=S.rows[suit(c)];
      return rank(c)===4 || c===row[0]-1 || c===row.at(-1)+1;
    });
  }
  function place(S,c) {
    const legal=allowed(S), p=S.turn, h=S.hand[p];
    if (legal.length ? !legal.includes(c) : c!==-1) return false;
    S.last={p,c}; S.moves++;
    if (c!==-1) {
      h.splice(h.indexOf(c),1);
      const row=S.rows[suit(c)];
      if (c<row[0]) row.unshift(c); else row.push(c);
      S.finalCard=c;
    }
    if (!h.length) {
      const points=S.hand.map(a=>-a.length);
      points[p]=5-points.reduce((a,b)=>a+b,0);
      points.forEach((v,i)=>S.totals[i]+=v);
      S.result={closer:p,points,left:S.active,over:!S.o.target || S.totals[p]>=S.o.target};
    } else S.turn=next(p,S.active,S.o);
    return true;
  }
  function close(S,c) {
    return S.phase==='play' && S.moves>=S.active.length && S.took!==c &&
      S.hand[S.turn].includes(c) && split(S.hand[S.turn].filter(x=>x!==c),S.o,false,true).can;
  }
  function play(S,a) {
    if (S.result || !a) return false;
    if (S.g==='cinquillo') return place(S,a.c);
    const {turn:p,stock,pile}=S,h=S.hand[p];
    if (S.phase==='draw') {
      if (!['take','draw'].includes(a.type)) return false;
      const took=a.type==='take', c=(took ? pile : stock).pop();
      if (took) (S.pickups?? (S.pickups ={}))[p]=c;
      S.took=took?c:null; h.push(c); S.phase='play'; S.last={p,type:a.type,c:took?c:null};
    } else {
      const {c,type}=a;
      if (!h.includes(c) || c===S.took || !['discard','close'].includes(type) || type==='close' && !close(S,c)) return false;
      h.splice(h.indexOf(c),1); pile.push(c); S.moves++; S.phase='draw'; S.last={p,type,c};
      if (S.pickups?.[p]===c) delete S.pickups[p];
      if (type==='close') settle(S,p);
      else if (!stock.length && S.recycled) settle(S,-1);
      else {
        if (!stock.length) {
          S.stock=shuffle(pile.splice(0,pile.length-1)); S.recycled=true;
        }
        S.turn=next(p,S.active,S.o);
      }
    }
    return true;
  }
   
  function view(S) {
    const after=next(S.turn,S.active,S.o);
    return {g:S.g,o:S.o,h:S.hand[S.turn],phase:S.phase,took:S.took,top:S.pile?.at(-1),
      first:S.moves<S.active.length,legal:S.rows && allowed(S),pickup:S.pickups?.[after],
      total:S.totals[S.turn],lastChance:S.rows && S.hand.some((h,p)=>p!==S.turn && h.length===1)};
  }
  function decide({g,o,h,phase,took,top,first,legal,pickup,total=0,lastChance},level) {
    const pick=a=>a[Math.floor(rand()*a.length)];
    if (g==='cinquillo') {
      if (!legal.length) return {c:-1};
       
       
      const cost=c=>{
        const r=rank(c), dir=Math.sign(r-4);
         
        let score=level===1 ? (dir?0:1) : r===0 || r===9 ? 2 : dir ? 0 : -1;
         
        if (level>=3 && lastChance && (dir ? r===0 || r===9 || h.includes(c+dir) :
          h.includes(c-1) && h.includes(c+1))) score+=100;
        for (const x of h) if (x!==c && suit(x)===suit(c) && (!dir || (x-c)*dir>0)) {
          score+=level===1 ? -1 : level===2 || Math.abs(x-c)===1 ? 1 : 1+Math.abs(x-c)*2;
        }
        if (level===4) {
           
           
          for (const step of dir?[dir]:[-1,1]) {
            let gaps=0;
            for (let x=c+step;suit(x)===suit(c) && rank(x)<10;x+=step) {
              if (h.includes(x)) score+=gaps*5;
              else gaps++;
            }
            if (!h.includes(c+step) && suit(c+step)===suit(c) && rank(c+step)<10) score-=2;
          }
        }
        return score;
      };
      return {c:legal.reduce((a,b)=>cost(a)>=cost(b)?a:b)};
    }
    const draw=phase==='draw', cards=draw?[...h,top]:h, plan=split(cards,o,true);
    const candidates=cards.map((c,i)=>({c,i,v:plan.scores[i]})).filter(x=>x.c!==(draw?top:took));
    const min=Math.min(...candidates.map(x=>x.v));
     
     
    if (!first && min<=o.limit && (!draw || level===3)) {
      let closing, best=Infinity;
      if (draw && plan.scores[h.length]===0) {
        const held=bonus(split(h,o),o);
        best=held==='chinchon' ? -Infinity : held;
      }
      for (const {c,v} of candidates) if (v<=o.limit && v<=Math.max(0,best)) {
        const layout=split(cards.filter(x=>x!==c),o,false,true);
        if (!layout.can) continue;
        const award=bonus(layout,o), cost=award==='chinchon' ? -Infinity : award;
        if (cost<best) { best=cost; closing=c; }
      }
      if (closing!=null && (level!==3 || total+best<100)) {
        if (!draw) return {type:'close',c:closing};
        if (best<=plan.scores[h.length]) return {type:'take'};
      }
      if (draw && plan.scores[h.length]===0) return {type:'draw'};
    }
    if (draw) {
      const gain=plan.scores[h.length]-min;
      const take=wild(top,o) || (level===1 ? gain>0 && rand()<.45 :
        gain>0 && (level===2 || !(plan.loose[candidates.find(x=>x.v===min).i]>>h.length&1) ||
          h.some(c=>rank(c)===rank(top) || suit(c)===suit(top) && Math.abs(c-top)===1)));
      return {type:take?'take':'draw'};
    }
    if (level===1) return {type:'discard',c:pick(candidates.filter(x=>x.v<25+min)).c};
    for (const x of candidates) {
      x.cost=x.v;
      if (level===3) {
         
         
        const left=plan.loose[x.i];
        if (left & (left-1)) x.cost+=3;
        if (wild(x.c,o)) x.cost+=25;
        if (pickup!=null && !wild(pickup,o) && (rank(x.c)===rank(pickup) ||
          suit(x.c)===suit(pickup) && Math.abs(x.c-pickup)===1)) x.cost+=4;
      }
      if (level===3) for (const y of candidates) if (x!==y && (plan.loose[x.i]>>y.i&1)) {
        const gap=Math.abs(rank(x.c)-rank(y.c));
        if (!gap) x.cost+=5;
        else if (suit(x.c)===suit(y.c)) x.cost+=gap===1?6:gap===2?2:0;
      }
    }
    return {type:'discard',c:candidates.reduce((a,b)=>a.cost<=b.cost?a:b).c};
  }
  const choose=Levels.wrap(S=>S.g,(S,level)=>decide(view(S),level),()=>rand(),1);
  return {start,play,allowed,close,choose,view,decide,split,bonus,settle,rank,suit,wild,number,value,pack,defaults,random:f=>{rand=f;}};
})();
if (typeof module === 'object') module.exports = Baraja;
 
 
 
function deckPick({ decks, now, choose, caption }) {
  const sty = document.getElementById('sty'), open = document.getElementById('style');
  if (!sty || decks.length < 2) return;
  const row = document.createElement('div');
  row.className = 'deck-choices'; row.dataset.caption = caption; row.style.setProperty('--n', decks.length === 4 ? 2 : Math.min(3, decks.length)); row.style.setProperty('--all', decks.length);
  sty.classList.toggle('many-decks', decks.length % 4 === 3 && decks.length > 3);
  const mark = () => { for (const b of row.children) b.setAttribute('aria-pressed', b.dataset.deck === now().id); };
  for (const d of decks) {
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.deck = d.id;
    b.innerHTML = `<img src="/img/finder/${d.pic}.webp" width="132" height="132" loading="lazy" alt="">`; b.append(d.name);
    b.onclick = ev => { ev.stopPropagation(); sty.close(); if (d.id !== now().id) choose(d); mark(); };
    row.append(b);
  }
   
  const backs = sty.querySelector('[data-k="back"]')?.parentElement;
  sty.prepend(row, ...(backs ? [backs] : [])); mark();
  open.addEventListener('click', mark, true);
}
 
 
function deckView(cfg) {
  const localStorage = Soli.store;
  const decks = cfg.decks?.length ? cfg.decks : [{cols:13,ratio:1.454}], key = 'solicards-deck-' + Soli.edition;
   
   
  let pack = !cfg.own && (decks.find(d => d.id === localStorage.getItem(key)) || decks.find(d => d.home?.split(' ').includes(globalThis.soliCountry))) || decks[0];
  const board = document.getElementById('board'), end = document.getElementById('end');
  const style = document.getElementById('sty'), root = document.documentElement;
  const symbols = ['♠︎','♥︎','♣︎','♦︎'];
   
  const national = () => !!pack.signs || !!pack.printed || pack.cols === 10;
   
  const marks = [
    '<path fill="#16559b" d="M12 0l4 5-1 10H9L8 5z"/><path fill="#103862" d="M3 13h18v4h-7v4h1v3H9v-3h1v-4H3z"/>',
    '<path fill="#b22225" d="M2 2h20c-1 9-3 12-8 13v4l6 2v2H4v-2l6-2v-4C5 14 3 11 2 2"/>',
    '<path fill="#216526" d="M2 20L12 7l1-4 5-2 4 3-1 6-5 3-4 1-7 10zM8 11Q2 10 3 4q6 0 5 7m5 5q5-2 8 3-6 3-8-3"/>',
    '<circle cx="12" cy="12" r="10" stroke="#92550b" stroke-width="2.5" fill="#ffca16"/><circle cx="12" cy="12" r="5" fill="#a9630a"/>',
  ].map(path => `<svg viewBox="0 0 24 24" aria-hidden="true">${path}</svg>`);
   
  const light = d => d.light || d.letters && d.src?.replace('.webp','-s.webp') || d.src;
   
  const source = () => { const src = innerWidth <= 900 ? light(pack) : pack.src; return src && !national() ? Soli.front(src) : src; };
  const suit = s => (pack.suitNames || pack.suits || symbols)[s];
  const escape = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
  function text(s) {
    const plain = escape(s ?? '');
    if (!pack.signs) return plain;
    return plain.replace(/[♠♥♣♦]\uFE0E?/g, sign => {
      const i = '♠♥♣♦'.indexOf(sign[0]);
      const name = escape(suit(i));
      const description = plain.includes(name) ? 'aria-hidden="true"' : `role="img" aria-label="${name}"`;
      return `<span class="suit-sign" ${description} style="--s:${i}"></span>`;
    });
  }
  function label(r,s) {
    const rank = pack.ranks[r], name = pack.suits[s];
    if (pack.order === 'sr') return [name, pack.lower === false ? rank : rank.toLocaleLowerCase(root.lang)].join(pack.join ?? ' ');
    return [rank, pack.of, name].filter(Boolean).join(' ');
  }
   
  function face(element, rank, sign) {
    const mark = pack.cols === 10 ? marks['♠♥♣♦'.indexOf(sign[0])] : text(sign);
    element.querySelector('b').textContent = rank;
    element.querySelector('u').innerHTML = mark;
    element.querySelector('em').innerHTML = element.classList.contains('pic') && !national() ? escape(rank) : mark;
  }
  function choose(d) {
    pack = d;
    try { if (!cfg.own) localStorage.setItem(key,d.id); } catch {   }
  }
  let worn;
  function dress() {
    worn = root.dataset.cards;
    Soli.back(pack);
    for (const e of [board,end,style]) {
      e.style.setProperty('--ratio',pack.ratio);
      e.style.setProperty('--cols',pack.cols);
      if (pack.signs) e.style.setProperty('--signs', `url(/img/${pack.signs}.svg)`);
      else e.style.removeProperty('--signs');
    }
    const guide = document.querySelector('.leaflet .guide');
    if (guide && decks.length > 1) {
      guide.style.setProperty('--sheet', pack.letters && pack === decks[0] || !pack.src && !decks[0].letters
        ? 'var(--deck)' : 'url(' + (source() || Soli.front('/img/cards.webp')) + ')');
       
      if (decks[0].cols === 10) {
        for (const card of guide.querySelectorAll('.pile i[style]')) {
          const rank = Number(card.dataset.rank ?? (card.dataset.rank = card.style.getPropertyValue('--r')));
          card.style.setProperty('--r', rank >= 7 && pack.cols === 13 ? rank + 3 : rank);
        }
      }
      guide.style.setProperty('--reverse', 'url(' + (pack.back || '/img/backs/solid-red.webp') + ')');
      guide.style.setProperty('--proportion', pack.ratio);
      guide.style.setProperty('--cols', pack.cols);
    }
     
    const own = national(), sample = style.querySelector('.sw-cards[data-v="big"]'), col = pack.cols - 2;
    board.classList.toggle('national',own);
    style.classList.toggle('national',own);
    if (own) style.style.setProperty('--printed', `url(${source()})`);
    else style.style.setProperty('--fronts', `url(/img/front-row-${(pack.indices?.[11] || pack.letters?.[1] || 'Q').codePointAt(0).toString(16)}.webp)`);  
    if (sample) sample.innerHTML = own ? (pack.indices?.[col] || 9) + (pack.signs ? text(symbols[0]) : marks[0]) : '';
    for (const b of style.querySelectorAll('[data-deck]')) b.setAttribute('aria-pressed', b.dataset.deck === pack.id);
     
    for (const e of document.querySelectorAll('[data-deck-copy]')) {
      e.dataset.original ?? (e.dataset.original = e.textContent);
      e.textContent = cfg.deckCopy?.[pack.signs || 'french']?.[e.dataset.deckCopy] || e.dataset.original;
    }
  }
   
  function layout(cw, small) {
    if (decks.length > 1 && worn !== root.dataset.cards) dress();
    const own = national(), src = source(), large = Soli.ownPrint(own);
    if (own) style.style.setProperty('--printed', `url(${src})`);
    for (const e of [board,end]) {
      if (src && (!pack.letters || pack !== decks[0])) e.style.setProperty('--deck', `url(${src})`);
      else e.style.removeProperty('--deck');
    }
    board.classList.toggle('jumbo', large || !own && !!small);
    Soli.styleRow('cards', !own && (!small || pack.cols === 13 && Soli.real(cw)), !own);
  }
  function palette(change) {
    deckPick({ decks, now:() => pack, choose:d => { choose(d); change(d); }, caption:cfg.pickCards });
  }
   
  const view = { get pack() { return pack; }, decks, symbols, suit, text, label, face, choose, dress, source, light, layout, palette, national, held:null };
  Soli.peek(board, () => national() && !board.classList.contains('jumbo'), () => view.held?.());
  return view;
}
 
 
(() => {
  const $=id=>document.getElementById(id), cfg=JSON.parse($('cfg').textContent);
  const {game:G,t:T,options}=cfg, view=deckView(cfg), R=Baraja, chin=G==='chinchon';
  const board=$('board'), panel=$('rulesBox'), end=$('end'), root=document.documentElement;
  const key='solicards-'+G, read=(k,d)=>{try{return JSON.parse(Soli.store.getItem(k))??d;}catch{return d;}};
  const write=(k,v)=>Soli.store.setItem(k,JSON.stringify(v));
  const okRules=o=>o && options.every(a=>a.values?a.values.includes(o[a.id]):typeof o[a.id]==='boolean');
  Soli.store.register(key+'-rules',okRules);
  Soli.store.register(key+'-names',Array.isArray);
  Soli.store.register(key+'-opt',n=>[1,2,3].includes(n));
  const dailyKey=key+'-daily';
  let daily=!!$('day') && new URLSearchParams(location.search).has('daily'), today=Soli.dealDate();
  const valid=v=>{
    const s=v.S;
    const seats=ps=>Array.isArray(ps) && new Set(ps).size===ps.length && ps.every(p=>Number.isInteger(p) && p>=0 && p<s.o.players);
    if (s.g!==G || !okRules(s.o) || !seats(s.active) || s.active.length<2 || !s.active.includes(s.turn) ||
      !seats([s.dealer]) || !Number.isInteger(s.moves) || s.moves<0 || !Number.isInteger(s.round) || s.round<1 ||
      s.hand.length!==s.o.players ||
      !s.hand.every(Array.isArray) || !s.totals.every(Number.isFinite) || s.totals.length!==s.hand.length) return false;
    if (chin && (!['draw','play'].includes(s.phase) || !seats(s.used) || !Array.isArray(s.stock) || !Array.isArray(s.pile) ||
      !s.result && s.phase==='draw' && (!s.stock.length || !s.pile.length) ||
      s.phase==='play' && s.took!=null && !s.hand[s.turn].includes(s.took) || !s.hand.every((h,i)=>
      h.length===(s.active.includes(i)?7+Number(i===s.turn && s.phase==='play'):0)))) return false;
    if (!chin && (s.active.length!==s.o.players || s.rows.length!==4 || !s.rows.every((row,i)=>Array.isArray(row) &&
      (!row.length || row.includes(12*i+4) && row.every((c,j)=>R.suit(c)===i && c===row[0]+j))) ||
      (!s.moves ? !s.hand[s.turn].includes(40) : !s.rows[3].length) || !s.result && s.hand.some(h=>!h.length))) return false;
    const cards=s.hand.flat().concat(chin?[...s.stock,...s.pile]:s.rows.flat()), all=R.pack(s.o);
    if (cards.length!==all.length || !all.every(c=>cards.includes(c))) return false;
    const r=s.result;
    if (!r) return true;
    return seats(r.left) && r.left.length>0 && r.left.every(p=>s.active.includes(p)) &&
      (r.over || r.left.length>1) && (r.closer===s.turn || chin && r.closer===-1) &&
      r.points.length===s.hand.length && r.points.every(Number.isFinite) && (!chin ||
      seats(r.returned) && r.plans.length===s.hand.length && r.plans.every((a,p)=>{
        const shown=a.melds.flatMap(m=>m.cards).concat(a.dead,a.laid.map(x=>x.c));
        return shown.length===s.hand[p].length && s.hand[p].every(c=>shown.includes(c));
      }));
  };
  for (const k of [key,dailyKey]) Soli.store.register(k,valid);
  const position=()=>daily?dailyKey:key;
  const rules={...R.defaults[G],...read(key+'-rules',{})};
  const restore=()=>{
    const v=read(position(),{});
    return daily && v.day!==today ? {} : v;
  };
  const saved=restore();
  let seed=saved.seed;
  R.random(()=>daily?(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296:Math.random());
  let S=saved.S, byRank=saved.byRank||false, selected=null, hint, timer, note='', level=read(key+'-opt',2);
  Soli.round?.(S?.moves);
  const arrived=Soli.arrivals();
  const you=T.you;
  const seats=CardReview.seats(cfg,S?.o.players||rules.players,render);
  const look={table:'green',back:'red',cards:'classic',...read('solicards-look',{})};
  const linked=chin && !!cfg.friends;
  let names=seats.names, parked, pause='', away='', revision, started=false;
  const mine=()=>!pause && !S.result && S.turn===0;
  Soli.watchStatus(board);
  board.classList.add('baraja','national');
   
  function dress() {
    const {eights}=view.pack;
    view.dress(); view.layout();
    root.style.setProperty('--deck','url('+view.source()+')');
    if (eights) root.style.setProperty('--eights','url('+eights+')'); else root.style.removeProperty('--eights');
  }
  dress();
  board.closest('.felt').classList.add('baReplay');
  const signs = [
    '<path fill="#16559b" d="M12 0l4 5-1 10H9L8 5z"/><path fill="#103862" d="M3 13h18v4h-7v4h1v3H9v-3h1v-4H3z"/>',
    '<path fill="#b22225" d="M2 2h20c-1 9-3 12-8 13v4l6 2v2H4v-2l6-2v-4C5 14 3 11 2 2"/>',
    '<path fill="#216526" d="M2 20L12 7l1-4 5-2 4 3-1 6-5 3-4 1-7 10zM8 11Q2 10 3 4q6 0 5 7m5 5q5-2 8 3-6 3-8-3"/>',
    '<circle cx="12" cy="12" r="10" stroke="#92550b" stroke-width="2.5" fill="#ffca16"/><circle cx="12" cy="12" r="5" fill="#a9630a"/>',
  ].map((path) => `<svg viewBox="0 0 24 24" aria-hidden="true">${path}</svg>`);
  const label=c=>{
    if (c>=48) return T.printed;
    const n=R.number(c,S.o), deck=view.pack;
    const name=(n===1 || n>=10?deck.ranks[n===1?0:n-3]:n)+' '+deck.of+' '+deck.suits[R.suit(c)];
    return R.wild(c,S.o)?name+' ('+T.printed+')':name;
  };
  const withArticle=c=>(c>=48?T.aJoker:(R.number(c,S.o)===10?T.sotaArticle:T.article).toLowerCase()+' '+label(c));
  const back='<span class="card"><i class="back"></i></span>';
  function card(c,extra='',open) {
    const n=R.number(c,S.o), s=R.suit(c), j=c>=48, pair=n===8 || n===9;
    const r=pair?n-8:n>9?n-3:n-1;
    return '<span role="img"'+(open==null?'':' data-c="'+c+'"'+(S.whose?.[c]==null?'':' data-by="'+S.whose[c]+'"'))+' aria-label="'+label(c)+'" class="card up '+extra+(j?' joker'+(c%2?' black':''):pair?' extraRank':'')+'">'+
      '<i class="face" style="--s:'+s+';--r:'+r+'"></i></span>';
  }
   
  const did=p=>{ const c=S.did?.[p]; return c==null || S.result?'':'<small>'+(c<0?T.passed:R.number(c,S.o)+signs[R.suit(c)])+'</small>'; };
  function opponents() {
    return '<div class="baSeats">'+S.hand.slice(1).map((h,i)=>{
      const p=i+1, on=S.turn===p && !S.result;
      return '<div><div class="baBacks" style="--n:'+Math.max(1,h.length-1)+'">'+h.map(()=>back).join('')+(chin?'':did(p))+'</div><span class="tag'+(on?' on':'')+'">'+names[p]+' · '+
        (S.active.includes(p)?h.length:T.out)+'</span></div>';
    }).join('')+'</div>';
  }
  function hand(legal) {
    const order=c=>R.wild(c,S.o)?100:byRank?R.rank(c)*4+R.suit(c):c;
    const h=S.hand[0].slice().sort((a,b)=>order(a)-order(b)), split=h.length>10;
    const n=split?Math.ceil(h.length/2):h.length, news=arrived(S.hand[0]);
    return '<div class="baHand">'+h.map((c,i)=>{
      const sel=selected===c, dim=mine() && (chin ? S.phase==='play' && S.took===c : !legal.includes(c));
      return (i%n?'':'<div>')+'<button data-c="'+c+'" aria-label="'+label(c)+'"'+
        (chin?' aria-pressed="'+sel+'"':'')+(mine() && (!chin || S.phase==='play')?'':' disabled')+'>'+
        card(c,(sel || hint?.c===c?'sel':dim?'no':'')+(news.has(c)?' drawn':''))+'</button>'+((i+1)%n && i<h.length-1?'':'</div>');
    }).join('')+'</div>';
  }
  function rows() {
    return '<div class="baRows">'+[3,1,0,2].map(s=>{
      const row=S.rows[s];
      const slots=row.length?row.map(c=>card(c,(c===S.finalCard?'sel':'')+(S.fresh?.includes(c)?' drawn':''),c)).join('') :
        '<span class="baFive">5'+signs[s]+'</span>';
      return '<div style="--start:'+(row.length?R.rank(row[0])+1:5)+'">'+slots+'</div>';
    }).join('')+'</div>';
  }
  function piles() {
    const c=parked?S.top:S.pile.at(-1), count=parked?S.stock:S.stock.length;
    const draw=mine() && S.phase==='draw';
    return '<div class="baPiles">'+
      '<button data-do="draw"'+(draw?'':' disabled')+'>'+(count?back:'<span class="slot"></span>')+'<span>'+T.deck+' · '+count+'</span></button>'+
      '<button data-do="'+(draw?'take':'discard')+'"'+(draw || mine() && selected!=null?'':' disabled')+'>'+
      (c==null?'<span class="slot"></span>':card(c))+'<span>'+(S.o.river?T.pozo:T.pile)+'</span></button></div>';
  }
  function message(legal) {
    if (pause || away) return pause || away;
    if (note) return note;
    if (!mine()) {
      if (chin && S.phase==='play') return names[S.turn]+' · '+(S.took==null?T.lastDraw:T.took+' '+withArticle(S.took));
      return names[S.turn]+' · '+T.turnOf;
    }
    if (!chin) {
      if (!S.moves) return T.openGold;
      if (!legal.length) return T.noMove;
      const fives=legal.filter(c=>R.rank(c)===4).length;
      return !fives?T.extend:fives===legal.length?T.playFive:T.chooseCard;
    }
    if (S.phase==='draw') return S.o.river?T.riverDraw:T.drawBoth;
    if (selected==null || hint) return (S.took==null?T.picked:T.taken)+' '+withArticle(S.hand[0].at(-1))+' · '+T.pick;
    const a=R.split(S.hand[0].filter(c=>c!==selected),S.o,false,true);
    if (a.can && S.moves<S.active.length) return S.o.river?T.firstCut:T.firstRound;
    if (!a.dead.length) return combination(a);
    if (a.count<=S.o.limit && !a.can) return T.oneLoose;
    return T.loose+' · '+a.count+' '+(a.count===1?T.point:T.pointsMany)+(a.can?'':' · '+(S.o.river?T.cutLimit:T.closeLimit)+' '+S.o.limit);
  }
  function combination(a) {
    const m=a.melds[0];
    return m.size===7?[T.run,T.wildRun,T.wildRuns][m.count]:T.all;
  }
  const action=(id,text,disabled=false)=>'<button data-do="'+id+'"'+(disabled?' disabled':'')+'>'+text+'</button>';
  function actions(legal) {
    const line='<div role="status" id="message">'+message(legal)+'</div>';
    if (!chin) return '<div class="baAction">'+line+(mine()&&!legal.length?action('pass',T.pass):'')+'</div>';
    return '<div class="baAction">'+line+'<div>'+action('sort',byRank?T.sortSuit:T.sortRank)+
      action('discard',T.discard,selected==null)+(selected!=null && R.close(S,selected)?action('close',S.o.river?T.cut:T.close):'')+'</div></div>';
  }
   
  function leftOver() {
    const open=(h,kind='')=>'<div class="baLeft'+kind+'">'+h.slice().sort((a,b)=>a-b).map(c=>'<span>'+card(c)+'</span>').join('')+'</div>';
    return '<div class="baSeats">'+S.hand.slice(1).map((h,i)=>'<div>'+open(h)+'<span class="tag">'+names[i+1]+' · '+h.length+'</span></div>').join('')+'</div>'+
      rows()+(S.hand[0].length?open(S.hand[0],' mine'):'');
  }
  function review() {
    const {closer,award,plans,points,over,left,returned}=S.result;
    const winners=chin?left:[closer], win=over?winners.includes(0):closer===0;
    Soli.told?.(!parked && closer===0);
    const group=(list,kind='')=>'<span class="baGroup '+kind+'">'+list.map(c=>card(c)).join('')+'</span>';
    let reason;
    if (!chin) {
      const who=names[closer], seat=T.cardSeats.descriptions?.[who];
      const winner=who===T.cardSeats.opponent?T.yourRival:typeof seat==='string'?T.article+' '+seat.toLowerCase():who;
      const card=withArticle(S.finalCard);
      reason=(!closer && who===you?T.yourLast:winner+' '+T.winsWith)+' '+card;
      if (S.o.target && over) reason+=' · '+S.totals[closer]+' '+T.pointsMany;
    }
    else if (closer===-1) reason=T.noCards;
    else reason=names[closer]+' · '+(award==='chinchon'?T.run:
      (award<0?combination(plans[closer]):S.o.river?T.cutDone:T.closed)+' · '+points[closer]+' '+(points[closer]===1?T.point:T.pointsMany));
    if (!parked && chin && over && award!=='chinchon' && left.length===1) {
      const out=S.active.filter(p=>p!==left[0]);
      const p=out[0], who=names[p]===T.cardSeats.opponent?T.yourRival:names[p];
      if (S.totals[left[0]]>=100) reason=names[left[0]]+' · '+T.lowest+' · '+S.totals[left[0]];
      else if (out.length===1) reason=(!p && who===you?T.youOut:who+' '+T.isOut)+' '+S.totals[p]+' '+T.pointsMany+'.';
      else reason=names[left[0]]+' · '+T.wonAtLimit;
    } else if (chin && over && left.length>1) {
      reason=T.tieLow+' '+S.totals[left[0]]+' '+T.pointsMany+' · '+left.map(i=>names[i]).join(', ');
    } else if (chin && !over && S.active.includes(0) && !left.includes(0)) {
      reason=T.youOut+' '+S.totals[0]+' '+T.pointsMany+'. '+T.stillPlaying+' '+left.map(i=>names[i]).join(', ')+'.';
    }
    const order=S.active.slice().sort((a,b)=>Number(b===closer)-Number(a===closer));
    const evidence=chin?order.map(p=>{
      const a=plans[p];
      return '<section><strong>'+names[p]+' · '+points[p]+'</strong><div>'+a.melds.map(m=>group(m.cards)).join('')+
        (a.laid.length?group(a.laid.map(x=>x.c),'baLaid'):'')+(a.dead.length?group(a.dead,'baDead'):'')+'</div></section>';
    }).join(''):parked?rows():leftOver();
    const keyLine=chin && award!=='chinchon' ? [plans.some(a=>a.dead.length) && T.markedLoose,
      plans.some(a=>a.laid.length) && T.markedLaid].filter(Boolean).join(' · ') : '';
     
     
    const pair=board.classList.contains('baPair');
    if (pair) {
      const row=(list,kind='')=>'<span class="baGroup '+kind+'">'+list.map(c=>'<span>'+card(c)+'</span>').join('')+'</span>';
      const lying=p=>{
        const {melds,laid,dead}=plans[p];
        return '<div class="baOpen">'+melds.map(m=>row(m.cards)).join('')+(laid.length?row(laid.map(x=>x.c),'baLaid'):'')+(dead.length?row(dead,'baDead'):'')+'</div>';
      };
      const foot=board.querySelector('.baDone') || Object.assign(document.createElement('div'),{className:'baAction baDone',innerHTML:'<div role="status" id="message"></div><div id="actions"></div>'});
      board.innerHTML='<div class="baSeats"><div>'+lying(1)+'<span class="tag">'+names[1]+' · '+points[1]+'</span></div></div>'+piles()+'<div class="baHand">'+lying(0)+'</div>';
      board.querySelector('.baPiles').after(foot);
      if (!over && closer>=0) reason+=' · '+names[1-closer]+' '+points[1-closer];
    } else board.innerHTML='<div class="baReveal">'+evidence+(keyLine?'<small>'+keyLine+'</small>':'')+'</div>';
    if (!parked && daily && over) Soli.finish(G,today);
    const heading=over?(!win?T.lost:winners.length>1?T.draw:T.wonMatch):T.handEnd;
    Soli.write($('endh'),heading);
    const scored=chin || S.o.target, total=scored && !parked;
     
     
    const last=chin?'':'<div class="fan baLast" aria-hidden="true">'+CardReview.mini(R.rank(S.finalCard),R.suit(S.finalCard),label(S.finalCard))+'</div>';
    $('endb').innerHTML=last+'<p>'+reason+'</p><table><thead><tr><th></th><th>'+(scored?T.thisHand:T.remaining)+'</th>'+
      (total?'<th>'+T.sum+'</th>':'')+'</tr></thead><tbody>'+order.map(p=>{
        const state=!chin?'':returned.includes(p)?T.backIn:!left.includes(p)&&S.totals[p]>=100?T.out:'';
        return '<tr><th>'+names[p]+(state?' · '+state:'')+'</th><td>'+(scored?points[p]:S.hand[p].length)+'</td>'+
          (total?'<td>'+S.totals[p]+'</td>':'')+'</tr>';
      }).join('')+'</tbody></table>'+(chin?order.map(p=>{
        const {dead,laid}=plans[p];
        return dead.length || laid.length ? '<div class="baDetail">'+names[p]+
          (dead.length?' · '+T.loose+' · '+dead.map(label).join(', '):'')+
          (laid.length?' · '+T.laid+' · '+laid.map(x=>label(x.c)+' ('+names[x.onto]+')').join(', '):'')+'</div>':'';
      }).join(''):'');
    Soli.write($('endgo'),over?T.again:T.next);
    $('endgo').onclick=()=>deal(!over);
    if (pair) { EndShow.present(T.ending,reason,win,false,{short:!over,draw:!!T.draw && heading===T.draw}); EndShow.whole(board); }
    else CardReview.show(T,reason,!parked && win,'',!over);
  }
  function render() {
    if (!parked) seats.resize(S.hand.length);
    board.dataset.turn=mine()?'me':S.result?'end':parked?'other':'cpu';
    $('hint').disabled=!!parked || !mine();
    Computer.free(mine() || !!S.result,mine());
    const totals=S.active.map(p=>'<span>'+names[p]+' <b>'+S.totals[p]+'</b></span>').join('');
    $('scoreline').innerHTML=chin || S.o.target?'<span>'+T.thisHand+' '+S.round+'</span>'+totals:
      S.result?'':S.last?.c===-1?(!S.last.p && names[0]===you?T.youPassed:names[S.last.p]+' · '+T.passed):S.finalCard!=null?names[S.last.p]+' · '+label(S.finalCard):'';
    board.classList.toggle('baTwoRows',S.hand[0].length>10);
    board.classList.toggle('baFour',chin && S.active.length===4 && !!S.result);
    board.classList.toggle('baPair',chin && !parked && S.hand.length===2 && !!S.result);
    if (S.result) return review();
    const legal=chin?[]:R.allowed(S);
    board.innerHTML=opponents()+(chin?piles():rows())+actions(legal)+hand(legal);
    if (hint?.type) for (const b of board.querySelectorAll('[data-do="'+hint.type+'"]')) b.classList.add('baHint');
    CardReview.light([null,...board.querySelectorAll('.baSeats .tag')],null,[],[],[],S.turn);
    board.querySelectorAll('.baSeats>div').forEach((e,i)=>e.classList.toggle('shade',S.hand.length>2 && !S.result && S.turn!==i+1));
  }
  function advance() {
    clearTimeout(timer);
    selected=null; note=''; hint=null;
    write(position(),{S,byRank,day:daily?today:'',seed}); render();
    schedule();
  }
  function schedule() {
    clearTimeout(timer);
    if (!S.result && S.turn) timer=Computer.schedule(()=>move(R.choose(S,level)),chin?780:900,chin && S.phase==='play');
  }
  function move(a) {
    if (parked) return Friends.play({type:a.type,c:a.c});
    const p=S.turn, c=a.c;
    if (!R.play(S,a)) return;
    if (a.human) Soli.played();
    if (chin) return advance();
    S.did={...S.did,[p]:c};
    if (c>=0) S.whose={...S.whose,[c]:p};
    S.fresh=p?[...S.fresh || [],...(c<0?[]:[c])]:[];  
     
    const from=p && Travel.spot(board.querySelectorAll('.baBacks')[p-1],30);
    Travel.draw(advance,{from:()=>from});
  }
  function deal(again=false) {
    arrived([]); EndShow.reset(); Computer.reset(); Computer.forget();
    if (daily && !again) seed=(Date.parse(today)/86400000)*7919+G.length;
    S=R.start(G,again?S.o:daily?{}:rules,again?S:null);
    end.hidden=true; board.inert=false; advance();
  }
  board.onclick=e=>{
    const b=e.target.closest('button');
    if (!b || b.disabled || S.result) return;
    const type=b.dataset.do;
    note=''; hint=null;
    if (type==='sort') { byRank=!byRank; if (!parked) write(position(),{S,byRank,day:daily?today:'',seed}); return render(); }
    if (!mine()) return;
    if (type) return move({human:true,type,c:type==='pass'?-1:selected});
    const c=Number(b.dataset.c);
    if (!chin) {
      if (R.allowed(S).includes(c)) return move({human:true,c});
      note=T.bad;
    } else if (S.took===c) { selected=null; note=T.keepDraw; }
    else selected=c===selected?null:c;
    if (parked) Friends.draft(selected==null?[]:[selected]);
    render();
  };
  $('hint').onclick=()=>{
    if (parked || !mine()) return;
    hint=R.choose(S,3); note='';
    if (chin) selected=hint.c??null;
    else if (hint.c===-1) hint.type='pass';
    render();
  };
  Computer.undo(()=>({S,seed}),was=>{
    arrived([]); EndShow.reset(); end.hidden=true; board.inert=false; board.closest('.desk').inert=false;
    ({S,seed}=was); advance();
  });
  $('new').onclick=()=>{
    if (parked) return Friends.leaveHand();
    if (daily) return switchMode(false);
    if ((S.moves || S.round>1 || S.phase==='play') && !S.result?.over) {
      clearTimeout(timer);
      Soli.confirmNew(T,()=>deal(),'',()=>{ if (S.turn && !S.result) advance(); });
    } else deal();
  };
  $('opt').value=String(level);
  $('opt').onchange=e=>write(key+'-opt',level=Number(e.target.value));
  $('rules').onclick=()=>{
    panel.innerHTML=PackControls.rules(options,daily?S.o:rules,T);
    if (daily) panel.querySelectorAll('[data-o]').forEach(x=>x.disabled=true);
    panel.showModal();
  };
  panel.onclick=e=>{if (e.target===panel || e.target.closest('.done')) panel.close();};
  panel.onchange=e=>{
    const o=e.target.dataset.o;
    if (!o) return;
    rules[o]=e.target.type==='checkbox'?e.target.checked:Number(e.target.value);
    if (o==='river') panel.querySelector('[data-o="limit"]').value=rules.limit=rules.river?5:3;
    write(key+'-rules',rules);
  };
  const sty=$('sty');
  sty.classList.add('national');
  sty.innerHTML=PackControls.swatches(T);
  view.palette(()=>{ dress(); render(); });
  const paint=()=>{
    for (const k of ['table','back','cards','marks']) if (look[k]) root.dataset[k]=look[k];
    board.classList.toggle('jumbo',Soli.ownPrint(true));
  };
  paint();
  sty.onclick=e=>{
    const b=e.target.closest('button');
    if (!b) { if (e.target===sty) sty.close(); return; }
    look[b.dataset.k]=b.dataset.v; write('solicards-look',look); paint();
  };
  $('style').onclick=()=>sty.showModal();
  if ($('printScores')) $('printScores').onclick=()=>window.print();
  let opened=-Infinity;
  new MutationObserver(()=>{ if (!end.hidden) opened=performance.now(); }).observe(end,{attributeFilter:['hidden']});
  end.addEventListener('click',e=>{
    if (performance.now()-opened<350) { e.preventDefault(); e.stopImmediatePropagation(); }
  },true);
  const challenge=$('day') && Soli.challenge(T,null,()=>({
    started:!!(S?.moves || S?.phase==='play'),
    resume:read(key)?.S.moves?()=>switchMode(false):null
  }));
  function switchMode(active) {
    started=true;
    arrived([]); EndShow.reset(); Computer.reset(); Computer.forget(); end.hidden=true; board.inert=false;
    daily=active; today=Soli.dealDate();
    const v=restore(); S=v.S; seed=v.seed; byRank=v.byRank||false;
    Soli.round?.(S?.moves);
    if ($('day')) {
      $('day').setAttribute('aria-pressed',String(daily));
      challenge(daily?today:'');
    }
    if (S) advance(); else deal();
  }
  if ($('day')) $('day').onclick=()=>{switchMode(!daily || today!==Soli.dealDate()); board.scrollIntoView({block:'center'});};
  function fitTable() {
    if (innerWidth<=760 || innerHeight<=500) return;
    const top=board.getBoundingClientRect().top+scrollY;
    const room=Soli.height()-top-Math.max(8,56-Soli.spare());
    board.style.setProperty('--space',Math.max(435,Math.min(935,room))+'px');
     
    const w=board.clientWidth, wing=Math.min(145,Math.max(88,w*.1));
    board.style.setProperty('--ten',Math.floor((w-2*wing-48)/10)+'px');
  }
  addEventListener('resize',fitTable);
  new ResizeObserver(fitTable).observe(document.querySelector('.bar'));
   
   
  function showHand(table,waiting,rev,absent) {
    if (!parked) {
      clearTimeout(timer);
      parked={S,byRank,selected,hint,note};
      names=[you,T.friend];
      Computer.reset();
      EndShow.reset();
      end.hidden=true;
      $('endgo').hidden=true;
      $('new').textContent=T.returnSolo;
    }
    if (revision===rev && pause===waiting && away===absent) return;
    away=absent;
    if (revision!==rev) { selected=Friends.draft()[0]??null; hint=null; note=''; }
    revision=rev;
    pause=waiting;
    if (!table) {
      board.innerHTML='<div role="status">'+waiting+'</div>';
      return;
    }
    if (S?.result && !table.result) EndShow.reset();
    S={...table,active:[0,1],round:1,totals:table.result?.points || [0,0],
      hand:[table.hand,Array(table.other).fill(null)]};
    render();
  }
  function resume() {
    if (parked) {
      EndShow.reset();
      end.hidden=true;
      $('endgo').hidden=false;
      $('new').textContent=T.neu;
      ({S,byRank,selected,hint,note}=parked);
      names=seats.names;
      parked=revision=undefined;
      pause=away='';
      if (started) render();
    }
    if (!started) switchMode(daily);
    else schedule();
  }
  if (linked) {
    Friends.mount(R,{pause:()=>clearTimeout(timer),resume},showHand);
    Friends.solo(()=>switchMode(daily));
  } else switchMode(daily);
  fitTable();
})();
