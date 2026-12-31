 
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
 
const Billiards = (() => {
  const W=2000,H=1000,R=26,D=2*R,dt=1/120;
  const holes=[[0,0],[1000,0],[2000,0],[0,1000],[1000,1000],[2000,1000]];
  const jaws=[];
  for(const y of [0,H]) for(const x of [83,932,1068,1917]) jaws.push([x,y]);
  for(const x of [0,W]) for(const y of [83,917]) jaws.push([x,y]);
  const pins=[[1000,500],[942,500],[1058,500],[1000,442],[1000,558]];
  const ball=(n,x,y)=>({n,x,y,u:0,v:0,a:0,b:0,z:0});
  const sq=x=>x*x,dist=(a,b)=>Math.sqrt(sq(a.x-b.x)+sq(a.y-b.y));
  const group=n=>!n||n===8?0:n<8?1:2;
  const cue=s=>s.b.find(c=>c.n===(s.pool?0:s.turn));
  function start(mode='eight') {
    const pool=['eight','black','nine'].includes(mode);
    const s={mode,pool,b:[],turn:0,shots:0,groups:[0,0],score:[0,0],hand:false,open:true,free:false};
    if(pool) {
      const nine=mode==='nine',black=mode==='black';
      const order=nine?[1,3,7,5,9,2,6,4,8]:black?
        [9,1,10,11,8,2,3,12,4,13,14,5,6,15,7]:[1,10,3,12,8,5,6,14,2,11,15,4,9,13,7];
      s.b.push(ball(0,black?385:475,500));
      for(let i=0;i<5;i++) {
        const size=nine?3-Math.abs(2-i):i+1;
        for(let j=0;j<size;j++) s.b.push(ball(order.shift(),1500+(i-(black||nine?2:0))*Math.sqrt(3)*R,500+D*(j-(size-1)/2)));
      }
    } else {
      s.b=[ball(0,500,365),ball(1,500,500),ball(2,1500,500)];
      if(mode==='kr'||mode==='jp') {
        s.b[1].x=1500; s.b[1].y=635;
        s.b.push(ball(3,500,500));
        if(mode==='jp') { s.b[0].x=250; s.b[1].x=1750; }
      }
      if(mode==='pins') { s.b[1].x=1870; s.hand=true; s.b[0].y=200; }
    }
    return s;
  }

   
   
  function cloth(c,drag=190) {
    const x=c.u-c.a,y=c.v-c.b,d=Math.sqrt(x*x+y*y);
    if(d>.000001) {
      const f=Math.min(2/7,1900*dt/d);
      c.u-=x*f; c.v-=y*f; c.a+=2.5*x*f; c.b+=2.5*y*f;
    } else {
      const v=Math.sqrt(c.u*c.u+c.v*c.v), f=v>drag*dt?1-drag*dt/v:0;
      c.a=c.u*=f; c.b=c.v*=f;
    }
    c.z=Math.sign(c.z)*Math.max(0,Math.abs(c.z)-330*dt);
  }
  function impact(a,b) {
    const x=a.x-b.x,y=a.y-b.y,j=((b.u-a.u)*x+(b.v-a.v)*y)/(x*x+y*y);
    a.u+=j*x; a.v+=j*y; b.u-=j*x; b.v-=j*y;
  }
  function rail(c,x,y) {
    const n=c.u*x+c.v*y;
    const t=(c.v*x-c.u*y-c.z)*.18;
    c.u+=t*y-1.78*n*x; c.v-=t*x+1.78*n*y; c.z+=2.5*t;
  }
   
  function simulate(b,player,pool,frame,castle=false) {
    const hit=[],pots=[],rails=new Set(),cross=new Set(),down=[];
    const out={hit,pots,rails,cross,down,after:false,red:null,early:false};
    let cushions=0;
    const standing=castle?pins.map(([x,y])=>!b.some(a=>sq(x-a.x)+sq(y-a.y)<=sq(R+6))):null;
    for(let step=0;;step++) {
      let moving=false;
      for(const a of b) if(a.u||a.v||a.a||a.b) {
        cloth(a,pool?190:130);
        if(a.u||a.v||a.a||a.b) moving=true;
      }
      if(!moving) break;
      let left=dt,events=0;
      while(left>1e-10) {
        if(++events>1000) throw Error('Contact loop '+JSON.stringify(b));
        let t=left,A,B,nx,ny,pocket;
        for(let i=0;i<b.length;i++) {
          const a=b[i],{x,y,u,v}=a;
          if(!u&&!v) continue;
          const tx=u>0?(W-R-x)/u:u<0?(R-x)/u:Infinity;
          const ty=v>0?(H-R-y)/v:v<0?(R-y)/v:Infinity;
          if(tx<=t||ty<=t) {
            const side=tx<ty;
            t=Math.max(0,Math.min(tx,ty)); A=a; B=null;
            nx=side?-Math.sign(u):0; ny=side?0:-Math.sign(v);
            const X=x+u*t,Y=y+v*t;
            const col=Math.round(X/1000),row=Math.round(Y/1000);
            pocket=pool && (side?Math.abs(Y-row*1000)<83:Math.abs(X-col*1000)<(col===1?68:83)) ? col+3*row : -1;
          }
           
          if(pool && (x<75||x>1925||y<75||y>925)) for(const h of jaws) {
            const dx=x-h[0],dy=y-h[1];
            if(Math.abs(dx)>76||Math.abs(dy)>76) continue;
            const q=dx*u+dy*v,c=dx*dx+dy*dy-sq(R+10),det=q*q-c*(u*u+v*v);
            if(q>=-1e-7||det<=0) continue;
            const f=Math.max(0,c/(-q+Math.sqrt(det)));
            if(f<=t) {
              t=f; A=a; B=null; pocket=-1;
              nx=(dx+u*t)/(R+10); ny=(dy+v*t)/(R+10);
            }
          }
          for(let j=0;j<b.length;j++) {
            const d=b[j];
            if(i===j||j<i&&(d.u||d.v)) continue;
            const dx=x-d.x,dy=y-d.y,du=u-d.u,dv=v-d.v;
            if(Math.abs(dx)>D+Math.abs(du*t)||Math.abs(dy)>D+Math.abs(dv*t)) continue;
            const q=dx*du+dy*dv;
            if(q>=-1e-7) continue;
            const c=dx*dx+dy*dy-D*D,det=q*q-c*(du*du+dv*dv);
            if(det<=0) continue;
            const f=Math.max(0,c/(-q+Math.sqrt(det)));
            if(f<=t) { t=f; A=a; B=d; pocket=-1; }
          }
        }
        for(const a of b) {
          if(!a.u&&!a.v) continue;
           
          if(castle && Math.abs(a.x-1000)<=90+Math.abs(a.u*t) && Math.abs(a.y-500)<=90+Math.abs(a.v*t)) {
            for(let i=0;i<5;i++) if(standing[i]) {
              const x=pins[i][0]-a.x,y=pins[i][1]-a.y;
              const f=Math.max(0,Math.min(t,(x*a.u+y*a.v)/(a.u*a.u+a.v*a.v)));
              if(sq(x-a.u*f)+sq(y-a.v*f)>sq(R+6)) continue;
              down.push({i,n:a.n}); standing[i]=false;
              if(!hit.length) out.early=true;
            }
          }
          a.x+=a.u*t; a.y+=a.v*t;
          if(a.n && a.x<1000) cross.add(a.n);
        }
        left-=t;
        if(!A) break;
        if(pocket>=0) {
          pots.push({n:A.n,pocket}); b.splice(b.indexOf(A),1);
        } else if(B) {
          if(A.n===player||B.n===player) {
            const other=A.n===player?B:A;
            if(!hit.some(h=>h.n===other.n)) hit.push({n:other.n,cushions});
          }
          if(castle && out.red==null && (A.n===2||B.n===2)) out.red=A.n===2?B.n:A.n;
          impact(A,B);
        } else {
          if(A.n===player) cushions++;
          else rails.add(A.n);
          if(hit.length) out.after=true;
          rail(A,nx,ny);
        }
      }
      if(frame && step%2===0) frame(b,down);
    }
    for(const a of b) a.z=0;
    return out;
  }

  function targets(s) {
    const other=s.b.filter(a=>a!==cue(s));
    if(!s.pool) {
      if(s.mode==='pins') return other.filter(a=>a.n===1-s.turn);
      if(s.open && s.mode!=='jp') return other.filter(a=>a.n===2);
      return s.mode==='kr'?other.filter(a=>a.n>1):other;
    }
    if(s.mode==='nine') return [other.reduce((a,b)=>a.n<b.n?a:b)];
    if(s.free) return other;
    const g=s.groups[s.turn],own=other.filter(a=>group(a.n)&&(!g||group(a.n)===g));
    return own.length?own:other.filter(a=>a.n===8);
  }
  function placeable(s,x,y) {
    if(x<R||x>W-R||y<R||y>H-R) return false;
    if(s.mode==='black' && x>400) return false;
    if(s.mode==='pins') {
      const other=s.b.find(a=>a.n===1-s.turn);
      if(other.x>=1000?x>974:x<1026) return false;
      if(pins.some(([u,v])=>sq(x-u)+sq(y-v)<=sq(R+6))) return false;
    }
    if(s.pool && (holes.some(([u,v])=>sq(x-u)+sq(y-v)<sq(87)) ||
        jaws.some(([u,v])=>sq(x-u)+sq(y-v)<sq(R+10)))) return false;
    return s.b.every(a=>a===cue(s)||sq(x-a.x)+sq(y-a.y)>=D*D);
  }
  function spot(s,n,x,y) {
    for(let i=0;i<40;i++) for(const sign of [1,-1]) {
      const X=x+i*sign*D;
      if(X>=R&&X<=W-R&&s.b.every(a=>sq(a.x-X)+sq(a.y-y)>=D*D)) {
        s.b.push(ball(n,X,y)); return;
      }
    }
  }
  function settle(s,r,allowed) {
    const {mode,turn:p,groups,open}=s, q=1-p;
    const {pots,hit,down}=r, first=hit[0]?.n;
    s.shots++; s.open=false; s.note=''; s.hand=false; s.last=r;
    if(s.pool) {
      const nine=mode==='nine',black=mode==='black',free=s.free;
      s.free=false;
      const sunk=pots.filter(a=>a.n),win=sunk.find(a=>a.n===(nine?9:8));
      const scratch=pots.some(a=>!a.n);
      const weak=open&&!sunk.length&&(black?r.cross.size<2:r.rails.size<4);
      const colours=new Set(sunk.map(a=>group(a.n)).filter(Boolean));
      if(black&&open&&win) {
        Object.assign(s,start(mode),{turn:p,shots:s.shots,note:'rerack'}); return;
      }
      const wrong=!allowed.includes(first)&&(!open||nine);
      const foul=scratch?'scratch':!hit.length?'blank':wrong?'miss':
        weak?(black?'shortBreak':'breakShort'):!sunk.length&&!r.after?'rail':
        black&&groups[p]&&colours.size&&!colours.has(groups[p])?'wrong':'';
      if(win) {
        if(nine&&!foul || !nine&&!open) {
          const early=!nine && (!groups[p] || (black?!s.b.every(a=>group(a.n)!==groups[p]):!allowed.includes(8)));
          s.winner=foul||early?q:p; s.note=foul|| (early?'early':'finish'); s.mark=win.pocket; return;
        }
        spot(s,win.n,1500,500);
      }
      if(scratch) spot(s,0,320,500);
      if(foul) { s.turn=q; s.hand=true; s.free=black; s.note=foul; return; }
      if(!open&&!nine&&!groups[p]&&!free&&colours.size && (!black||colours.size===1)) {
        groups[p]=[...colours][0]; groups[q]=3-groups[p];
      }
      if(!free && !(open||nine||!groups[p]?sunk.length:colours.has(groups[p]))) s.turn=q;
      return;
    }
    if(mode==='pins') {
      const foul=first!==q||r.early;
      const red=down.some(a=>!a.i), own=down.some(a=>a.n===p);
      const points=(red?(down.length===1?10:4):0)+2*(down.length-Number(red))+
        (foul?(first===2||r.early&&r.red!=null?4:2):r.red==null?0:r.red===p?4:3);
      const side=foul||open||own?q:p;
      s.score[side]+=points; s.turn=q; s.hand=foul;
      s.note=foul?(r.early?'pinFirst':first===2?'pinRed':'pinMiss'):
        points?(own?'against':open?'openingPoints':'pinsPoint'):'';
      s.points=points;
      if(s.score[side]>=20) s.winner=side;
      return;
    }
    const foul=!hit.length?'blank':open&&mode!=='jp'&&first!==2?'redFirst':
      mode==='kr'&&hit.some(a=>a.n===q)?'redMiss':'';
    if(!foul && hit.length>=2 && (mode!=='three'||hit[1].cushions>=3)) {
      s.score[p]+=mode==='kr'?10:1; s.note='point';
      if(s.score[p]>=(mode==='kr'?30:3)) s.winner=p;
    } else { s.turn=q; s.note=foul||(mode==='three'&&hit.length>=2?'short':''); }
  }
  function legal(s,m) {
    return s.winner==null && Array.isArray(m)&&m.length===6&&m.every(Number.isSafeInteger)&&
      sq(m[0])+sq(m[1])>=sq(100)&&sq(m[0])+sq(m[1])<=sq(4301)&&sq(m[2])+sq(m[3])<=sq(101)&&
      (m[4]===0&&m[5]===0?!(s.hand&&s.mode==='pins'):s.hand&&placeable(s,m[4],m[5]));
  }
  function play(s,m,frame) {
    if(!legal(s,m)) return false;
    const c=cue(s),allowed=targets(s).map(a=>a.n);
    const [u,v,side,top,x,y]=m;
    if(x) { c.x=x; c.y=y; }
     
    c.u=u; c.v=v; c.a=u*top*.012; c.b=v*top*.012; c.z=-side*.008*Math.sqrt(u*u+v*v);
    settle(s,simulate(s.b,c.n,s.pool,frame,s.mode==='pins'),allowed);
    return true;
  }
  function shot(angle,speed,side=0,top=0,x=0,y=0) {
    return [Math.cos(angle)*speed,Math.sin(angle)*speed,side,top,x,y].map(n=>Math.round(n)||0);
  }
  function placement(s) {
    if(!s.hand) return [0,0];
    if(s.mode==='pins'&&s.open) return [650,659];
    const x=s.mode==='pins'&&targets(s)[0].x<1000?1500:300;
    for(let i=0;i<20;i++) for(let j=0;j<16;j++) {
      const X=x+(x>1000?-1:1)*i*55,Y=60+55*((j+8)%16);
      if(placeable(s,X,Y)) return [X,Y];
    }
    return [0,0];
  }
  function copy(s) {
    return {...s,b:s.b.map(a=>({...a})),groups:s.groups.slice(),score:s.score.slice()};
  }
  function clear(s,a,b,ignore) {
    const c=cue(s);
    const u=b.x-a.x,v=b.y-a.y;
    return !s.b.some(d=>{
      if(d===c||d===ignore) return false;
      const t=Math.max(0,Math.min(1,((d.x-a.x)*u+(d.y-a.y)*v)/(u*u+v*v)));
      return sq(a.x+t*u-d.x)+sq(a.y+t*v-d.y)<D*D;
    });
  }
  function choose(s,level,rand=Math.random) {
    const c=cue(s),goals=targets(s.free?{...s,free:false}:s),p=s.turn, best=level===3;
    let [x,y]=placement(s),from=x?{x,y}:c;
    const bearing=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
    const noise=()=> (rand()+rand()-1)*[.08,.045,.023,.009][level];
    if(s.pool&&s.open) {
      const cut=rand()-.5;
      if(s.mode==='nine'&&level>1) return shot(Math.sign(cut)*.015+noise()*.3,3900);
      return shot(cut*.021,s.mode==='black'?4230+rand()*70:3700+rand()*500);
    }
     
    function withError([u,v,side,top,X,Y]) {
      return shot(Math.atan2(v,u)+noise(),Math.hypot(u,v),side,top,X,Y);
    }
     
    let choice,high=-Infinity;
    if(s.pool) for(const a of goals) for(const [X,Y] of holes) {
      const pocket={x:X,y:Y},d=dist(a,pocket),u=(X-a.x)/d,v=(Y-a.y)/d;
      const ghost={x:a.x-D*u,y:a.y-D*v};
      if(ghost.x<R||ghost.x>W-R||ghost.y<R||ghost.y>H-R||!clear(s,a,pocket,a)) continue;
      let start=from;
      if(s.hand) for(const gap of [205,115,70]) {
        const X=Math.round(ghost.x-u*gap),Y=Math.round(ghost.y-v*gap);
        if(placeable(s,X,Y)) { start={x:X,y:Y}; break; }
      }
      const travel=dist(start,ghost),cos=((ghost.x-start.x)*u+(ghost.y-start.y)*v)/travel;
      if(!(cos>.39)||!clear(s,start,ghost,a)) continue;
      let value=cos*1200-travel-.9*d+rand()*100;
      const m=shot(bearing(start,ghost),Math.min(3200,Math.sqrt((d+400)*810/sq(cos)+travel*900)),0,0,s.hand?start.x:0,s.hand?start.y:0);
      if(best) {
        const t=copy(s);
        if(!play(t,m)||t.hand||t.winner===1-p) continue;
        if(t.winner===p) return withError(m);
        if(t.turn!==p) continue;
        value-=.32*Math.min(...targets(t).map(b=>dist(b,cue(t))));
      }
      if(value>high) {
        high=value;
        choice=m;
      }
    }
    if(choice) return withError(choice);
     
     
    const tries=s.pool?[1,2,5,14][level]:[3,5,11,23][level];
    for(let i=0;i<tries;i++) {
      const a=goals[i%goals.length];
      if(s.mode==='pins'&&s.hand) {
        x=a.x>1000?650:1350; y=90+Math.round(820*rand());
        if(!placeable(s,x,y)) [x,y]=placement(s);
        from={x,y};
      }
      let angle=bearing(from,a)+(rand()-.5)*1.95*Math.asin(Math.min(1,D/dist(from,a)));
      if(s.pool && !clear(s,from,a,a)) {
        const banks=[{x:-a.x+D,y:a.y},{x:2*W-D-a.x,y:a.y},{x:a.x,y:D-a.y},{x:a.x,y:2*H-D-a.y}];
        angle=bearing(from,banks[Math.floor(rand()*4)]);
      }
      const speed=s.mode==='three'?3200+rand()*1050:(s.pool?1250:1350)+rand()*1100;
      const spin=s.mode==='three'?rand()*150-75:0;
      const m=shot(angle,speed,spin,s.mode==='three'?65:0,x,y),t=copy(s);
      if(!play(t,m)) continue;
      let value=rand()*.1+(t.score[p]-s.score[p])-(t.score[1-p]-s.score[1-p]);
      if(t.hand) value-=10;
      if(t.winner!=null) value+=t.winner===p?100:-100;
      else if(s.pool) {
        if(p===t.turn) value+=3;
        else value+=Math.min(...targets(t).map(b=>dist(b,cue(t))))/1500;
      } else if(t.last.hit.length) value+=.2;
      if(value>high) { high=value; choice=m; }
    }
    return s.mode==='three'?choice:withError(choice);
  }
  function restore(v) {
    if(!['eight','nine','black','free','three','kr','jp','pins'].includes(v?.mode)||
        ![0,1,2,3].includes(v.level)||!Array.isArray(v.moves)||v.moves.length>1024) return;
    const s=start(v.mode);
    if(v.moves.every(m=>play(s,m))) return s;
  }
  return {start,cue,clear,targets,group,placeable,placement,shot,legal,play,restore,choose,ball,simulate,impact,rail,cloth,settle,holes,jaws,pins,W,H,R,D,dist};
})();
if(typeof module!=='undefined') module.exports=Billiards;
 
const BilliardsArt=(()=>{
  const dot=(x,y,r,fill,attr='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${attr}/>`;
  const line=(x,y,X,Y,w=4,colour='#fff9dc',extra='')=>`<path d="M${x} ${y}L${X} ${Y}" stroke="${colour}" stroke-width="${w}" ${extra}/>`;
  const paint=['#fff9e6','#ffc12a','#2053ae','#df3324','#612d86','#ee7421','#15754e','#8b281e','#18171b'];
  function marble(n,mode) {
    const black=mode==='black',number=n&&!black&&['eight','nine'].includes(mode);
    const color=!n?paint[0]:black?n===8?paint[8]:n<8?paint[3]:paint[1]:
      number?paint[n>8?n-8:n]:n===1?paint[1]:paint[3];
    return dot(2,5,27,'#05141166')+dot(0,0,26,number&&n>8?paint[0]:color,'stroke="#20160b" stroke-width="1.6"')+
      (number&&n>8?`<path fill="${color}" d="M-20 -16H20Q32 0 20 16H-20Q-32 0 -20 -16"/>`:'')+
      '<path d="M-25 1A25 25 0 0 0 25 1Q7 34 -25 1" fill="#200e0944"/>'+
      (number?dot(0,0,17,'#fffbed')+`<text x="0" y="10" text-anchor="middle" fill="#111" font-family="Arial,sans-serif" font-weight="bold" font-size="${n>=10?23:28}">${n}</text>`:'')+
      dot(-13,-16,4,'#ffffffaa');
  }
  const at=(x,y,inside)=>`<g transform="translate(${x} ${y})">${inside}</g>`;
  function bed(B,s) {
    let html='<rect x="-96" y="-96" width="2192" height="1192" rx="66" fill="#382012"/><rect x="-87" y="-87" width="2174" height="1174" rx="58" fill="#794427" stroke="#b37a44" stroke-width="8"/>';
    for(let i=0;i<5;i++) {
      const d=42+i*8;
      html+=`<rect x="-${d}" y="-${d}" width="${2000+2*d}" height="${1000+2*d}" rx="40" fill="none" stroke="#47200e60" stroke-width="${i%2+1}"/>`;
    }
    html+='<rect x="-32" y="-32" width="2064" height="1064" fill="#105039" stroke="#d4ae64" stroke-width="5"/><rect width="2000" height="1000" fill="#197055" stroke="#093b2d" stroke-width="6"/>';
    for(let i=1;i<8;i++) for(const j of [-60,1060]) {
      if(i!==4||!s.pool) html+=at(250*i,j,'<path d="M0 -12L7 0 0 12 -7 0Z" fill="#f3d9a1"/>');
      if(i<4) html+=dot(j<0?j:2060,250*i,7,'#f3d9a1');
    }
    if(s.pool) {
      for(const [x,y] of B.holes) {
        const a=x===1000?0:x===0?1:-1,b=y===0?1:-1;
        html+=dot(x-15*a,y-15*b,69,'#d3a657','stroke="#4a2d18" stroke-width="6"')+
          dot(x-10*a,y-10*b,58,'#291c16')+dot(x,y,49,'#0e100f');
      }
      for(const [x,y] of B.jaws) html+=dot(x,y,10,'#115440');
      const x=s.mode==='black'?400:500;
      html+=line(x,0,x,1000,3,'#f2ffe151')+dot(1500,500,6,'#e1efd5aa');
    } else for(const x of [500,1000,1500]) html+=dot(x,500,5,'#fff6d8aa');
    return html;
  }
  function castle(B,b,down=[]) {
    return B.pins.map(([x,y],i)=>b.some(a=>Math.hypot(a.x-x,a.y-y)<32)||down.some(p=>p.i===i)?
      dot(x,y,9,'none','stroke="#fff2bc" stroke-width="3"'):
      dot(x,y,12,i?'#fffae4':'#da3524','stroke="#1d291d" stroke-width="2"')+dot(x-2,y-2,5,'#fff9')).join('');
  }
  function aim(B,b,c,angle,short=false,pull=0) {
    const u=Math.cos(angle),v=Math.sin(angle),{x,y}=c;
    let d=Math.min(u>0?(1974-x)/u:u<0?(26-x)/u:Infinity,v>0?(974-y)/v:v<0?(26-y)/v:Infinity),target;
    for(const a of b) if(a.n!==c.n) {
      const dx=a.x-x,dy=a.y-y,along=dx*u+dy*v;
      const t=along-Math.sqrt(B.D**2-(dx*v-dy*u)**2);
      if(along>0&&t<d) { d=Math.max(0,t); target=a; }
    }
    const X=x+d*u,Y=y+d*v,k=short?1.7:3.4;
    let html=line(x,y,X,Y,4,'#fffae4dd','stroke-dasharray="14 9"')+dot(X,Y,26,'#ffffee22','stroke="#fff8d6" stroke-width="4"');
    if(target) html+=line(target.x,target.y,target.x+k*(target.x-X),target.y+k*(target.y-Y),6,'#ffe493');
    const end=40+pull*130;
    for(const [a,z,w,color] of [[end,end+800,19,'#351e15'],[end,end+800,13,'#edc586'],[end,end+24,14,'#fff3d4'],[end,end+7,15,'#417dab']])
      html+=line(x-a*u,y-a*v,x-z*u,y-z*v,w,color);
    return html;
  }
  function sample(B,mode,example=false) {
    const s=B.start(mode);
    if(example&&s.pool&&mode!=='black') s.b=[B.ball(0,496,788),B.ball(1,720,438),mode==='nine'?B.ball(9,860,219):B.ball(8,1580,630)];
    const c=B.cue(s),a=B.targets(s)[0];
    let angle=Math.atan2(a.y-c.y,a.x-c.x),trace='';
    if(example&&!s.pool&&mode!=='pins') {
       
      const trial=B.start(mode),points=[[c.x,c.y]];
      const move=mode==='three'?[4077,717,-73,65,0,0]:mode==='jp'?[2226,897,0,0,0,0]:[3170,437,0,0,0,0];
      const second=mode==='kr'?3:mode==='jp'?2:1;
      let reached=false;
      angle=Math.atan2(move[1],move[0]);
      B.play(trial,move,b=>{
        if(b[second].u||b[second].v) reached=true;
        if(!reached) points.push([Math.round(b[0].x),Math.round(b[0].y)]);
      });
      trace='<polyline fill="none" stroke="#ffe59e" stroke-width="8" points="'+points.join(' ')+'"/>';
    }
    if(example&&mode==='pins') { c.x=650; c.y=659; angle=Math.atan2(-200,1972); }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-96 -96 2192 1192">'+bed(B,s)+trace+
      (mode==='pins'?castle(B,s.b):'')+aim(B,s.b,c,angle)+s.b.map(o=>at(o.x,o.y,marble(o.n,mode))).join('')+'</svg>';
  }
  return {bed,aim,castle,marble,dot,line,sample};
})();
if(typeof module!=='undefined') module.exports=BilliardsArt;
(() => {
  const B=Billiards,A=BilliardsArt,$=id=>document.getElementById(id);
  const {t:T,options:[mode],steps}=JSON.parse($('cfg').textContent);
  const board=$('board'),table=$('bi-table'),power=$('bi-power'),spin=$('bi-spin'),tip=$('bi-tip');
  const select=$('bi-mode'),balls=$('bi-balls'),guide=$('bi-guide'),bed=$('bi-bed'),pins=$('bi-pins');
  const region=globalThis.soliCountry || navigator.languages.find(l=>l.toLowerCase().startsWith(Soli.edition.toLowerCase()+'-'))?.split('-').pop().toUpperCase();
  const options={mode:mode.def},key='solicards-billiards-'+Soli.edition;
  const local=T.regions?.[region];
  if(local) {
    options.mode=mode.values[local[0]]; T.aim=local[1];
    if(local[2]) T.groups=local[2];
    if(local[3]) T.hand=local[3];
    table.setAttribute('aria-label',T.aim);
    const example=T.stepsByRegion?.[region]?.example;
    const label=document.querySelector('.bi-guide figcaption');
    if(example && label) label.lastChild.textContent=' '+example;
  }
  const paragraphs=[...document.querySelectorAll('[data-bi-step]')];
  const defaults=steps||paragraphs.map(p=>p.textContent);
  function instructions(game) {
     
    const regional=local && mode.values[local[0]]===game && T.stepsByRegion?.[region];
    const variant=T.variants?.[game] || (game==='black' && T.stepsByRegion.GB);
    return defaults.map((text,i)=>regional?.[i]||variant?.[i]||text);
  }
  const level=()=>+$('opt').value;
  const mine=()=>Friends.active?Friends.mine:!s.turn;
  const name=p=>Friends.active?Friends.name(p):p?T.cpu:T.you;
  const ready=()=>s&&!film&&!closed&&s.winner==null&&mine();
  let s,moves=[],angle,force,side,top,place,drag,timer,film,closed=false,ply=-1,undo=-1;
  let rotation=0,painted;
  const nodes=new Map();
  const restore=v=>mode.values.includes(v?.mode)&&B.restore(v);
  Soli.store.register(key,v=>!!restore(v));
  function save() {
    if(!Friends.active) Soli.store.setItem(key,JSON.stringify({mode:s.mode,moves,level:level(),undo}));
  }
  function fit() {
    const upright=innerHeight>innerWidth;
    const flip=Friends.active&&Friends.facing()===1;
    rotation=(upright?-90:0)+(flip?180:0);
    table.setAttribute('viewBox',upright?'-96 -96 1192 2192':'-96 -96 2192 1192');
    for(const g of [bed,guide,pins,balls]) g.setAttribute('transform',
      'translate('+(upright?'500 1000':'1000 500')+') rotate('+rotation+') translate(-1000 -500)');
    if(!film&&s) draw();
  }
  function point(e) {
    return new DOMPoint(e.clientX,e.clientY).matrixTransform(bed.getScreenCTM().inverse());
  }
  function position(b,down=[]) {
    for(const [n,g] of nodes) {
      const o=b.find(a=>a.n===n);
      g.style.display=o?'':'none';
      if(o) g.setAttribute('transform','translate('+o.x+' '+o.y+') rotate('+(-rotation)+')');
    }
    if(s.mode==='pins') pins.innerHTML=A.castle(B,b,down);
  }
  const cue=()=>place[0]?{...B.cue(s),x:place[0],y:place[1]}:B.cue(s);
  function draw() {
    const c=cue(),done=closed||s.winner!=null;
    position(s.b.map(a=>a.n===c?.n?c:a),done?s.last?.down:[]);
    let marks='';
    if(!done) {
      marks=A.aim(B,s.b,c,angle,level()===3&&!Friends.active,force);
      if(s.hand) {
        marks+=A.dot(c.x,c.y,39,'none','stroke="#ffe799" stroke-width="5" stroke-dasharray="10 8"');
        if(s.mode==='pins') marks+=A.line(1000,0,1000,1000,3,'#fff8');
      }
    } else if(s.mark!=null) marks=A.dot(...B.holes[s.mark],75,'none','stroke="#ffde7f" stroke-width="12"');
    else if(s.last) {
      const numbers=s.mode==='pins'?s.last.down.map(a=>a.n):s.last.hit.map(a=>a.n);
      if(s.mode==='pins'&&s.last.red!=null) numbers.push(2,s.last.red);
      if(s.note==='pinMiss') numbers.push(s.turn);
      for(const a of s.b) if(numbers.includes(a.n)) marks+=A.dot(a.x,a.y,37,'none','stroke="#ffde7f" stroke-width="6"');
      for(const p of s.last.down) marks+=A.dot(...B.pins[p.i],19,'none','stroke="#ffde7f" stroke-width="5"');
    }
    if(s.last && !done) {
      const struck=s.b.filter(a=>s.last.hit.some(h=>h.n===a.n));
      const pockets=s.last.pots.map(p=>B.holes[p.pocket]);
      const balls=struck.length || pockets.length?struck:c?[c]:[];
      marks+='<g class="move-paper">'+balls.map(a=>A.dot(a.x,a.y,38,'none')).join('')+
        pockets.map(h=>A.dot(...h,67,'none')).join('')+'</g>';
    }
    guide.innerHTML=marks;
    spin.firstChild.style.translate=(side*.16)+'px '+(-top*.16)+'px';
    power.style.setProperty('--pull',Math.round(force*100)+'%');
    power.setAttribute('aria-valuenow',Math.round(force*100));
  }
  function reason(game) {
    const note=game.mode==='nine'&&game.note==='finish'?T.nineWin:
      game.note==='pinsPoint'&&!game.last.down.length?T.pallino:T[game.note];
    if(!note) return '';
    if(game.mode==='pins'&&game.points) {
      const side=game.note==='pinsPoint'?1-game.turn:game.turn;
      return note+' · '+name(side)+' +'+game.points;
    }
    if(game.note==='short') return note+' ('+game.last.hit[1].cushions+'/3)';
    return note;
  }
  function message() {
    const turn=!Friends.active&&!s.turn?T.turn:name(s.turn);
    const opening=T.opening?.[s.mode]||T.aim;
    const action=s.open?opening:s.hand?(s.mode==='pins'?T.pinHand:s.free?T.freeShot:T.hand):'';
    const target=s.mode==='nine'?T.first+' '+B.targets(s)[0].n:'';
    Soli.write(tip,[s.open&&mine()?'':turn,reason(s),mine()?action:'',target].filter(Boolean).join(' · '));
  }
  function report(game) {
    return {line:[reason(game),!game.pool&&game.score.join(' : ')].filter(Boolean).join(' · '),table:''};
  }
  function labels() {
    for(let i=0;i<2;i++) {
      const el=i?$('bi-two'):$('bi-one');
      const g=s.groups[i],groups=s.mode==='black'?T.colours:T.groups;
      const text=!s.pool?s.score[i]:g?groups[g-1]:'';
      el.classList.toggle('bi-active',i===(s.winner??s.turn));
      el.setAttribute('aria-current',String(i===(s.winner??s.turn)));
      el.textContent=name(i);
      if(text!=='') {
        const small=document.createElement('span');
        small.textContent=text;
        if(!s.pool) {
          small.textContent='● '+text;
          small.style.color=i?'#ffdc62':'#fff';
        }
        el.append(' ',small);
      }
    }
  }
  function controls() {
    $('hint').disabled=!ready();
    spin.disabled=!ready();
    select.disabled=Friends.active||!!film||mode.values.length===1;
    $('bi-undo').hidden=Friends.active||level()>1||undo<0||!!film||s.winner!=null;
    power.setAttribute('aria-disabled',!ready());
    board.dataset.turn=ready()?'me':'wait';
  }
  function aimAt(m) {
    angle=Math.atan2(m[1],m[0]); force=Math.hypot(m[0],m[1])/4300;
    [,,side,top,...place]=m;
    draw();
  }
  function render() {
    select.value=s.mode;
    if(painted!==s.mode) {
      painted=s.mode; bed.innerHTML=A.bed(B,s);
      const guideText=instructions(s.mode);
      paragraphs.forEach((p,i)=>p.textContent=guideText[i]);
      const cloth=bed.querySelector('rect[width="2000"]');
      cloth.insertAdjacentHTML('afterend','<defs><pattern id="bi-weave" patternUnits="userSpaceOnUse" width="560" height="560"><image href="/img/felt.svg" width="560" height="560"/></pattern></defs><rect width="2000" height="1000" fill="url(#bi-weave)" opacity=".55"/>');
      pins.replaceChildren(); balls.replaceChildren(); nodes.clear();
      for(const a of B.start(s.mode).b) {
        const g=document.createElementNS(table.namespaceURI,'g');
        g.innerHTML=A.marble(a.n,s.mode); nodes.set(a.n,g); balls.append(g);
      }
    }
    force=side=top=0; drag=null;
    place=s.hand&&s.mode==='pins'?B.placement(s):[0,0];
    const c=cue();
    if(s.winner==null) {
       
      const goals=B.targets(s.free?{...s,free:false}:s).sort((a,b)=>B.dist(a,c)-B.dist(b,c));
      const a=goals.find(target=>B.clear(s,c,target,target))||goals[0];
      angle=s.pool&&s.open?0:s.mode==='pins'&&s.open?Math.atan2(-200,1972):Math.atan2(a.y-c.y,a.x-c.x);
    }
    labels(); controls(); fit();
    $('bi-info').hidden=s.winner!=null||closed;
    if(!closed&&s.winner==null) message();
    if(Friends.active) return;
    if(s.winner!=null) {
      Soli.write($('endh'),s.winner?T.lost:T.won);
      Soli.write($('endgo'),T.again);
      const {line}=report(s);
      Soli.write($('endb'),line);
      EndShow.review(T,line,{won:!s.winner});
    } else if(s.turn) {
      timer=setTimeout(()=>{
        const m=B.choose(s,level());
        aimAt(m);
        timer=setTimeout(()=>roll(m),Computer.delay(520));
      },Math.max(s.note?1750:0,Computer.delay(650)));
    }
  }
  function stop() {
    clearTimeout(timer);
    if(film) { cancelAnimationFrame(film.id); film.resolve(); film=null; }
    drag=null;
  }
   
  function roll(m,remote) {
    stop();
    const frames=[],fast=matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(!remote&&!s.turn) undo=level()<=1?moves.length:-1;
    B.play(s,m,fast?null:(b,down)=>frames.push([b.map(({x,y,n})=>({x,y,n})),down.slice()]));
    if(!remote) { moves.push(m); save(); }
    const finish=()=>{ if(remote) s=remote; render(); };
    if(!frames.length) return finish();
    guide.replaceChildren(); Soli.write(tip,'');
    return new Promise(resolve=>{
      const start=performance.now();
      function tick(now) {
        const i=Math.max(0,Math.floor((now-start)*.06));
        if(i>=frames.length) { film=null; finish(); resolve(); }
        else { position(...frames[i]); film.id=requestAnimationFrame(tick); }
      }
      film={resolve,id:requestAnimationFrame(tick)}; controls();
    });
  }
  function fire() {
    if(!ready()||force<.03) return;
    const m=B.shot(angle,Math.min(1,force)*4300,side,top,...place);
    if(!B.legal(s,m)) return;
    Soli.played();
    if(!Friends.play(m)) roll(m);
  }
  function update(e) {
    if(!drag||drag.id!==e.pointerId||!ready()) return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(drag.kind==='turn') {
       
      if(!dx&&!dy) return;
      drag.axis?? (drag.axis =Math.abs(dx)>=Math.abs(dy)?'x':'y');
      const delta=drag.axis==='x'?dx:-dy;
      const speed=Math.abs(delta)/Math.max(12,e.timeStamp-drag.t);
      const gain=Math.max(0,Math.min(1,(speed-.16)/1.1));
      angle+=delta*(.00085+.019*gain*gain);
      drag.x=e.clientX; drag.y=e.clientY; drag.t=e.timeStamp;
      if(dx||dy) drag.moved=true;
    } else if(drag.kind==='spin') {
      const r=spin.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=r.top+r.height/2-e.clientY;
      const k=100/Math.max(17,Math.hypot(x,y));
      side=Math.round(x*k); top=Math.round(y*k);
      Soli.write(tip,T.spin);
    } else if(drag.kind==='place') {
      const {x,y}=point(e),X=Math.round(x),Y=Math.round(y);
      if(B.placeable(s,X,Y)) place=[X,Y];
    } else {
      force=e.pointerType==='touch' && dy<9 ? 0 : Math.max(0,Math.min(1,dy/drag.range));
      Soli.write(tip,T.power+' '+Math.round(force*100)+'%');
    }
    draw();
  }
  for(const el of [table,power,spin]) {
    el.onpointerdown=e=>{
      if(!ready()||drag||e.button!==0||!e.isPrimary) return;
      const kind=el===power?'pull':el===spin?'spin':s.hand&&B.dist(point(e),cue())<100?'place':'turn';
      el.setPointerCapture(e.pointerId);
      drag={x:e.clientX,y:e.clientY,id:e.pointerId,t:e.timeStamp,kind};
      if(kind==='pull') {
        const r=power.getBoundingClientRect();
        drag.range=Math.max(55,Math.min(power.clientHeight*.69,r.bottom-e.clientY-6));
      }
      update(e);
    };
    el.onpointermove=update;
    el.onpointercancel=e=>{ if(drag?.id!==e.pointerId) return; drag=null; force=0; draw(); message(); };
    el.onpointerup=e=>{
      if(!drag||drag.id!==e.pointerId) return;
      update(e);
      const {kind,moved}=drag; drag=null;
      if(kind==='pull'&&force>=.03) return fire();
      if(kind==='turn'&&!moved) {
        const a=point(e),c=cue();
        if(s.hand && B.placeable(s,Math.round(a.x),Math.round(a.y))) place=[Math.round(a.x),Math.round(a.y)];
        else if(B.dist(c,a)>5) angle=Math.atan2(a.y-c.y,a.x-c.x);
      }
      draw(); message();
    };
    el.onkeydown=e=>{
      if(!ready()||!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter',' ','Escape'].includes(e.key)) return;
      e.preventDefault();
      const h=Number(e.key==='ArrowRight')-Number(e.key==='ArrowLeft'),v=Number(e.key==='ArrowUp')-Number(e.key==='ArrowDown');
      if(el===spin) {
        side=h||v?side+10*h:0; top=h||v?top+10*v:0;
        const k=Math.max(1,Math.hypot(side,top)/100);
        side=Math.round(side/k); top=Math.round(top/k);
      } else if(h) angle+=h*(e.shiftKey?.001:.012);
      else if(v) force=Math.min(1,Math.max(0,force+v*.05));
      else if(e.key==='Escape') force=0;
      else if(!e.repeat) return fire();
      draw(); Soli.write(tip,el===spin?T.spin:T.power+' '+Math.round(force*100)+'%');
    };
  }
  $('hint').onclick=e=>{
    if(!ready()) return;
    aimAt(B.choose(s,3));
    Soli.speak(T.power+' '+Math.round(force*100)+'%');
     
    if(!e.detail) table.focus({preventScroll:true});
  };
  $('bi-undo').onclick=()=>{
    if(Friends.active||film||level()>1||undo<0||s.winner!=null) return;
    stop(); moves.length=undo; undo=-1;
    s=B.restore({mode:s.mode,moves,level:level()}); render(); save();
  };
  function fresh(v=options.mode) {
    Soli.round?.();
    stop(); EndShow.reset(); Computer.reset();
    options.mode=v; moves=[]; undo=-1; closed=false; s=B.start(v); render(); save();
  }
  function restart(v) {
    select.value=s.mode;
    if(moves.length&&s.winner==null) Soli.confirmNew(T,()=>fresh(v),mode.names[mode.values.indexOf(v)]);
    else fresh(v);
  }
  select.onchange=()=>restart(select.value);
  $('new').onclick=()=>restart(options.mode);
  $('endgo').onclick=()=>fresh();
  $('opt').onchange=()=>{ if(level()>1) undo=-1; controls(); save(); if(!film) draw(); };
  const panel=$('rulesBox');
  $('rules').onclick=()=>{
    const [goal,...steps]=instructions(s.mode);
    panel.innerHTML='<h2>'+mode.names[mode.values.indexOf(s.mode)]+'</h2><div class="note"><strong>'+goal+
      '</strong><ol>'+steps.map(text=>'<li>'+text+'</li>').join('')+'</ol></div><button class="done">'+T.done+'</button>';
    panel.querySelector('.done').onclick=()=>panel.close(); panel.showModal();
  };
  const sty=$('sty'),look={table:'green'};
  try { Object.assign(look,JSON.parse(Soli.store.getItem('solicards-look'))); } catch {}
  document.documentElement.dataset.table=look.table;
  sty.innerHTML='<div data-row="table">'+['green','blue','wine','night'].map(v=>
    '<button class="sw sw-table" data-v="'+v+'" aria-label="'+T.styles.table+' '+T.styles[v]+'"></button>').join('')+'</div>';
  $('style').onclick=()=>sty.showModal();
  sty.onclick=e=>{
    if(e.target===sty) return sty.close();
    if(!e.target.dataset.v) return;
    document.documentElement.dataset.table=look.table=e.target.dataset.v;
    Soli.store.setItem('solicards-look',JSON.stringify(look));
  };
  addEventListener('resize',fit);
   
  const reveal=()=>{
    if(matchMedia('(pointer:coarse)').matches) requestAnimationFrame(()=>Soli.show());
  };
  if(!location.hash) addEventListener('pageshow',reveal,{once:true});
  Friends.mount(B,options,(game,r)=>{
    stop(); closed=r.end!=null;
    if(ply<0) reveal();
    const animate=ply>=0&&ply+1===r.moves.length;
    ply=r.moves.length;
    if(animate) return roll(r.moves.at(-1),game);
    s=game; render();
  },()=>'',T.players,undefined,report);
  Friends.solo(()=>{
    const v=JSON.parse(Soli.store.getItem(key));
    s=restore(v); $('opt').value=s?Math.max(1,v.level):2;
    Soli.round?.(s && v.moves.length);
    if(!s) return fresh();
    moves=v.moves; options.mode=s.mode;
    if(Number.isInteger(v.undo)&&v.undo>=0&&v.undo<moves.length) undo=v.undo;
    render();
  });
})();
