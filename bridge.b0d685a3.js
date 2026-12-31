 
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
 
 
var Bridge = (() => {
  const range = n => Array.from({length:n}, (_,i) => i);
  const seats = range(4), suit = c => Math.floor(c / 13), rank = c => c % 13;
  const strain = b => (b-1)%5, level = b => Math.ceil(b/5), bid = (n,s) => 5*n-4+s;
  const hcp = h => h.reduce((v,c) => v+Math.max(0,rank(c)-8),0);
  const shape = h => seats.map(s => h.filter(c => suit(c) === s).length);
  const balanced = a => Math.min(...a)>=2 && a.filter(n=>n===2).length<=1;
  function shuffle(a,random=Math.random) {
    for(let i=a.length-1;i;i--) {
      const j = Math.floor(random()*(i+1));
      [a[i],a[j]]=[a[j],a[i]];
    }
    return a;
  }
  function deal(mini=true, round=0, total=[0,0], part=[0,0], pack=shuffle(range(52))) {
    const hands=seats.map(p=>pack.slice(13*p,13*p+13).sort((a,b)=>b-a));
    const dealer=(round+2)%4;
    const g={mini,round,total,part,dealer,hands,turn:dealer,calls:[],contract:0,x:0,
      phase:mini?'choose':'auction',played:[],trick:[],taken:[0,0]};
    if(mini) {
      const pts=g.points=hands.map(hcp), sum=pts[0]+pts[2];
      if(sum===20) return deal(mini,round,total,part);
      const side=Number(sum<20);
       
      const first=(dealer+((dealer^side)&1))%4;
      g.turn=g.dec=pts[first]>=pts[first^2]?first:first^2;
    }
    return g;
  }
  function next(g) {
    if(g.round===3) return deal(g.mini);
    const total=g.total.slice();
    total[g.result.side]+=g.result.sum;
    return deal(g.mini,g.round+1,total,g.result.part);
  }
  function legal(g,b) {
    if(!Number.isInteger(b)) return false;
    if(g.phase==='choose') return b>0 && b<=35;
    if(g.phase!=='auction') return false;
    const theirs=(g.turn^g.bidder)&1;
    return b===0 || b>g.contract && b<=35 || !!g.contract &&
      (b===-1 && theirs===1 && !g.x || b===-2 && !theirs && g.x===1);
  }
  function start(g) {
    g.phase='play'; g.turn=(g.dec+1)%4; g.dummy=g.dec^2;
  }
  function call(g,b) {
    if(!legal(g,b)) throw Error('Illegal call');
    if(g.mini) { g.contract=b; start(g); return; }
    g.calls.push(b);
    if(b>0) { g.bidder=g.turn; g.contract=b; g.x=0; }
    if(b<0) g.x=-b;
    g.turn=(g.turn+1)%4;
    if(g.calls.length>=4 && g.calls.slice(-3).every(v=>!v)) {
      if(!g.contract) { Object.assign(g,deal(false,g.round,g.total,g.part)); return; }
      const i=g.calls.findIndex((v,i)=>v>0 && strain(v)===strain(g.contract) && !((g.dealer+i+g.bidder)&1));
      g.dec=(g.dealer+i)%4; start(g);
    }
  }
  function miniBid(g) {
    const a=shape(g.hands[g.dec]), d=shape(g.hands[g.dec^2]);
    const fit=[3,2,1,0].sort((i,j)=>a[j]+d[j]-a[i]-d[i])[0];
    const s=a[fit]+d[fit]>=8?fit:4, pts=g.points[g.dec]+g.points[g.dec^2];
    if(s<2 && pts>=25 && pts<28) {
      const major=[3,2].find(i=>a[i]+d[i]>=8);
      return major===undefined ? 15 : bid(4,major);
    }
    return bid(pts>=37?7:pts>=33?6:pts>=(s<2?28:25)?[5,5,4,4,3][s]:pts>=23?2:1,s);
  }

   
   
  function meaning(c,b) {
    const s=strain(b), n=level(b), first=c.findIndex(v=>v>0);
    if(b===-1 && first===c.length-1 && first>=0 && c[first]<5) return ['takeout'];
    if(b===20 && c.at(-1)===0 && [5,10].includes(c.at(-2))) return ['invite'];
    if(b<=0) return [b===0?'pass':b===-1?'double':'redouble'];
    if(first<0) {
      if(b===5 || b===10) return ['balanced',b===5?'15-17':'20-21'];
      if(s===4) return ['nt3'];
      if(b===6) return ['strong'];
      if(n===2) return ['weak',s];
      if(n===1) return ['open',s,s>=2?5:3];
      return ['long',s];
    }
    const a=c.slice(first), partner=a.at(-2);
    if(a[0]===5 && a[1]===0) {
      if(a.length===2 && b>=6 && b<=8) return b===6?['ask']:['transfer',s+1];
      if(a.length===4 && !a[3]) {
        if(a[2]===6 && b>=7 && b<=9) return b===7?['none']:['major',s];
        if([7,8].includes(a[2]) && b===a[2]+1) return ['accept',s];
      }
    }
    if(a.length===2 && a[0]===6 && !a[1] && b===7) return ['waiting'];
    if(s===4) {
      if(a.length===4 && a[0]===6 && !a[1] && a[2]===7 && !a[3] && b===10) return ['strong'];
      if(a.length===2 && !a[1] && a[0]<=5 && n<=2) return ['nt'+n];
      return ['nt3'];
    }
    if(partner>0 && strain(partner)===s) return ['support',s];
    return ['natural',s];
  }
  function suggest(c,h) {
    const p=hcp(h), a=shape(h), bal=balanced(a);
    const order=[3,2,1,0].sort((i,j)=>a[j]-a[i]), best=order[0];
    const f=c.findIndex(v=>v>0), r=c.slice(f), last=c.findLast(v=>v>0)||0;
    if(f<0) {
      if(p>=22) return 6;
      if(bal && (p===20||p===21)) return 10;
      if(bal && p>=15 && p<=17) return 5;
      if(p>=12) return bid(1,a[3]>=5 && a[3]>=a[2]?3:a[2]>=5?2:a[1]>a[0] || a[1]===a[0] && a[1]>=4?1:0);
      if(p>=6 && p<=10 && best && a[best]===6) return bid(2,best);
      return 0;
    }
    const o=r[0], s=strain(o), game=t=>bid(t<2?5:t===4?3:4,t);
     
     
    const cheapest=t=>bid(level(last)+(t<=strain(last)),t);
    if(o<5 && r.length===1 && p>=13 && a[s]<=2 && seats.every(t=>t===s || a[t]>=3)) return -1;
    if(o<5 && r.length===3 && r[1]===-1 && !r[2]) {
      const t=order.find(i=>i!==s);
      return p>=13 && bal && a[s]>=3 ? 15 : p>=12 && t>=2 ? game(t) : cheapest(t)+(p>=9 ? 5 : 0);
    }
    if(r.length===2 && r[1] && last<15) {
      if(o===5 && p>=10) return a[best]>=6 && best>=2 ? game(best) : 15;
      if(o<5) {
        if(s>=2 && a[s]>=3 && p>=6) return p>=13 ? game(s) : Math.max(cheapest(s),bid(p>=10?3:2,s));
        if(p>=10 && best!==s && a[best]>=5 && best!==strain(last)) return cheapest(best);
        if(p>=13) return 15;
        if(r[1]===-1 && p>=10) return -2;
      }
    }
    if(r.length===3 && r[1]>0 && last<15) {
       
      const t=strain(r[1]);
      if(t<4 && a[t]>=3 && p>=8) return p>=13 ? game(t) : cheapest(t);
      if(p>=13) return 15;
    }
    if(r.length===4 && r[1] && !r[2] && !r[3] && last<15) {
      if(o===6) return a[best]>=5 && best>=2 ? game(best) : 15;
      if(o===5 && strain(last)<4 && a[strain(last)]>=4 && p>=16) return -1;
      if(o<5 && p>=16 && a[s]>=6) return cheapest(s);
    }
     
     
    if(r.length>=4 && !r.at(-1) && r.at(-2)===20 &&
        [5,10].includes(r.at(-4))) return p>=(r.at(-4)===10?21:17) ? 30 : 0;
    if(r.length>=4 && !r.at(-1) && r.at(-2)>=11 && r.at(-2)<15 &&
        r.at(-4)>0 && !r.slice(0,-2).some(b=>b>0 && strain(b)===strain(last))) {
      const t=strain(last);
      return t>=2 && a[t]>=3 ? game(t) : 15;
    }
    if(r.length===1 && o<5 && p>=12 && a[best]>=5 && best!==s) return bid(best>s?1:2,best);
    if(r.length===1 && level(o)>=3 && p>=17 && (s===4 || a[s]>=4)) return -1;
    if(r.length===2 && !r[1]) {
      if(o===5) {
        const major=a[3]>=a[2]?3:2;
        if(a[major]>=5) return bid(2,major-1);
        if(p>=8 && a[major]===4) return 6;
        return p>=16?30:p>=10?15:p>=8?10:0;
      }
      if(o===10) return p>=12?30:p>=4?15:0;
      if(o===6) return 7;
      if(o>10) return 0;
      if(o>5) {
         
        if(s>=2 && a[s]>=2 && p>=19) return game(s);
        if(p>=19 && bal && seats.every(t=>t===s || h.some(c=>suit(c)===t && rank(c)>=11))) return 15;
        return a[s]>=3 && p>=16?game(s):0;
      }
      if(p<6) return 0;
      if(s>=2 && a[s]>=3) return bid(p>=13?4:p>=10?3:2,s);
      for(const t of [2,3]) if(t>s && a[t]>=4) return bid(1,t);
      if(a[best]>=5 && p>=11 && best!==s) return bid(2,best);
      if(s<2 && a[s]>=5 && p<13) return bid(p>=10?3:2,s);
      return p>=13?15:p>=10?10:5;
    }
    if(r.length===4 && !r[1] && !r[3] && r[2]) {
      const b=r[2], t=strain(b);
      if(o===5) {
        if(b===6) return a[2]>=4?8:a[3]>=4?9:7;
        if(b===7 || b===8) return b+1;
        return b===10 && p===17?15:0;
      }
      if(o===6 && b===7) return a[best]>=5?bid(best===0||best===1?3:2,best):10;
      if(o<5 && b<15) {
        if(t===s) return p+(level(b)===3?10:6)>=25?game(s):0;
        if(t>=2 && t<4 && a[t]>=4) return Math.max(b+5,bid(p>=19?4:p>=16?3:2,t));
        if(t===4 && p+(b===10?10:6)>=25) return 15;
        if(a[s]>=6 && b<bid(2,s)) return bid(2,s);
        if(t<4) return p>=15?15:b<5?5:10;
      }
    }
    if(r.length===6 && !r[1] && !r[3] && !r[5] && r[4]>0) {
      const t=strain(r[4]);
      if(o===5 && [7,8].includes(r[2]) && r[4]===r[2]+1)
        return p<8?0:a[t]>=6?bid(p>=10?4:3,t):p>=10?15:10;
      if(o===5 && r[2]===6 && r[4]<10)
        return t>=2 && a[t]>=4?bid(p>=10?4:3,t):p>=10?15:10;
      if(o===6 && r[2]===7 && p>=4 && last<15) return t>=2 && t<4 && a[t]>=3?game(t):15;
      if(o<5 && last<15 && p>=13) return t>=2 && t<4 && a[t]>=4?game(t):15;
    }
    if(r.length===8 && o===5 && !r[1] && !r[3] && !r[5] && !r[7]) {
      const t=strain(r[4]), b=r[6];
      if([7,8].includes(r[2]) && t>=2 && t<4 && a[t]>=3 && [10,15].includes(b))
        return bid(p===17 || b===15?4:3,t);
      if(b===10 && p===17) return 15;
      if([13,14].includes(b) && p===17) return b+5;
    }
    return 0;
  }
  function hint(g) {
    const b=suggest(g.calls,g.hands[g.turn]);
    return legal(g,b)?b:0;
  }
  const vulnerable=(round,side)=>round===3 || round===side+1;
  function score({contract,dec,x,taken,round,part}) {
    part=part.slice();
    const side=dec&1, v=vulnerable(round,side), s=strain(contract), n=level(contract);
    const extra=taken[side]-6-n, lines={}, rate=s<2?20:30;
    if(extra<0) {
      let penalty=0;
      for(let i=1;i<=-extra;i++) penalty+=!x?v?100:50:x*(i===1?v?200:100:v||i>3?300:200);
      lines.down=penalty;
    } else {
      lines.base=(rate*n+(s===4?10:0))*(1<<x);
      part[side]+=lines.base;
      if(extra) lines.over=extra*(x?x*(v?200:100):rate);
      if(x) lines.bonus=50*x;
      if(n>=6) lines.slam=(n-5)*(v?750:500);
      if(part[side]>=100) { lines.game=v?500:300; part=[0,0]; }
      else if(round===3) lines.partial=100;
    }
    return {side:side^Number(extra<0),part,lines,sum:Object.values(lines).reduce((a,b)=>a+b,0)};
  }
  function moves(h,trick) {
    if(!trick.length) return h;
    const follow=h.filter(c=>suit(c)===suit(trick[0]));
    return follow.length?follow:h;
  }
  const beats=(c,b,t)=>suit(c)===suit(b)?c>b:suit(c)===t;
  function winner(trick,t) {
    let w=0;
    for(let i=1;i<trick.length;i++) if(beats(trick[i],trick[w],t)) w=i;
    return w;
  }
  function play(g,c) {
    const h=g.hands[g.turn];
    if(g.phase!=='play' || !moves(h,g.trick).includes(c)) throw Error('Illegal card');
    h.splice(h.indexOf(c),1);
    g.played.push([g.turn,c]); g.trick.push(c);
    g.turn=(g.turn+1)%4;
    if(g.trick.length===4) {
      g.turn=(g.turn+winner(g.trick,strain(g.contract)))%4;
      g.taken[g.turn&1]++; g.trick=[];
      if(g.played.length===52) { g.phase='end'; g.result=score(g); }
    }
  }
   
  function visible(g) {
    const {turn,dec,dummy,played,trick,contract,calls,dealer,points}=g;
    const hands=seats.map(p=>p===turn || (g.mini || played.length) && (p===dummy || turn===dummy && p===dec)?g.hands[p]:null);
    return {turn,dec,played,trick,contract,calls,dealer,points,hands};
  }
   
  const gear=(n,random)=>Levels.gear('bridge',n,random);
  return {range,seats,suit,rank,strain,level,shuffle,shape,hcp,balanced,deal,next,call,legal,meaning,suggest,hint,miniBid,
    vulnerable,score,moves,beats,winner,play,visible,gear};
})();
if(typeof module!=='undefined') module.exports=Bridge;
 
 
 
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
  const B=Bridge, $=id=>document.getElementById(id), cfg=JSON.parse($('cfg').textContent);
  const T=cfg.t, board=$('board'), deck=deckView(cfg), store=Soli.store, key='solicards-bridge';
  Soli.watchStatus(board);
  const signs=['♣︎','♦︎','♥︎','♠︎',T.nt], seats=CardReview.seats(cfg,4,draw,true).names, pairs=[T.us,T.them];
  const ranks=['2','3','4','5','6','7','8','9','10',...(deck.pack.letters||'JQK').slice(0,3),deck.pack.letters?.[3]||'A'];
  const look={table:'green',back:'red',cards:'classic'};
  let g, timer, due, worker, seq=0, selected=1, note='', redealt=false, last=false, review=false, best;
  const back=$('undo');
  let past=[];
  try {
    Object.assign(look,JSON.parse(store.getItem('solicards-look')));
    $('opt').value=store.getItem(key+'-level')||'2';
    g=JSON.parse(store.getItem(key));
  } catch {}
  if(!g) g=B.deal(false);
  Soli.round?.(g.calls?.length || g.trick?.length || g.taken?.some(Boolean));
  function save() {
    try { store.setItem(key,JSON.stringify(g)); store.setItem(key+'-level',$('opt').value); } catch {}
  }
  const human=()=>!g.turn || g.phase==='play' && !(g.dec&1) && g.turn===2;
  const name=b=>b>0?B.level(b)+signs[B.strain(b)]:b===0?T.pass:b===-1?'X':'XX';
  function contract() {
    const label=name(g.contract)+'X'.repeat(g.x)+' · '+seats[g.dec];
    return g.mini?label:button('history',1,label+' ▾');
  }
  function explain(c,b) {
    const [k,s,n]=B.meaning(c,b);
    return name(b)+' · '+T.mean[k].replace('{}',signs[s]||s).replace('#',n);
  }
  const button=(key,value,label,active=false,off=false)=>`<button data-${key}="${value}" ${active?'aria-pressed="true"':''} ${off?'disabled':''}>${label}</button>`;
  function card(c,can=false,dim=false,won=false) {
    const r=B.rank(c), s=B.suit(c), face=[2,3,1,0][s];
    return `<button class="card up${face%2?' red':''}${r>=9&&r<=11?' pic':''}${dim?' no':''}${won?' closing':''}" data-c="${c}"
      aria-label="${deck.label((r+1)%13,face)}" ${can?'':'disabled'}>
      <i class="face" style="--s:${face};--r:${(r+1)%13}"><b>${ranks[r]}</b><u>${signs[s]}</u><em>${signs[s]}</em></i></button>`;
  }
  function hand(p) {
    const active=g.phase==='play' && g.turn===p && human() && !last;
    const legal=active?B.moves(g.hands[p],g.trick):[];
    return `<div class="br-hand" style="--gaps:${Math.max(1,g.hands[p].length-1)}">${g.hands[p].map(c=>card(c,legal.includes(c),active&&!legal.includes(c))).join('')}</div>`;
  }
  const line=(a,b)=>`<div class="br-line"><span>${a}</span><strong>${b}</strong></div>`;
  const message=text=>`<div class="br-msg" data-spoken>${text}</div>`;
  function calls() {
    return `<div class="br-auction"><div>${B.seats.map(i=>`<strong>${seats[(i+g.dealer)%4]}</strong>`).join('')}
      ${g.calls.map((b,i)=>button('why',i,name(b))).join('')}</div></div>`;
  }
   
  const history=document.createElement('dialog');
  history.className='br-history';
  board.after(history);
  history.onclick=e=>{
    const i=e.target.closest('button')?.dataset.why;
    if(i!=null) history.querySelector('.br-msg').textContent=explain(g.calls.slice(0,+i),g.calls[+i]);
    else if(e.target===history || e.target.closest('[data-close]')) history.close();
  };
  function bidding() {
    const mini=g.mini, mine=mini?g.dec===0:human();
    const points=mini?`<div class="br-points">${B.seats.map(i=>(g.dealer+i)%4).map(p=>`<div>${seats[p]}<strong>${g.points[p]}</strong></div>`).join('')}</div>`:calls();

    const auto=mini && !mine && B.miniBid(g);
    const action=auto?button('begin',1,T.play+' · '+name(auto)+' · '+T.tricks+' '+(6+B.level(auto))):
      `<div class="br-row">${B.range(7).map(i=>button('level',i+1,i+1,i+1===selected,!mine||(i+1)*5<=g.contract)).join('')}</div>
       <div class="br-row">${signs.map((s,i)=>{
         const b=5*selected-4+i;
         return button('bid',b,name(b),false,!mine||!B.legal(g,b));
       }).join('')}</div>${mini?'':`<div class="br-row">${[0,-1,-2].map(b=>button('bid',b,name(b),false,!mine||!B.legal(g,b))).join('')}</div>`}`;
    return `<div class="br-panel"><div>${mini?T.mini:redealt?T.redeal:T.auction}</div>${points}
      ${message(note||(mini?seats[g.dec]+' · '+(mine?T.pick+' · '+T.tricks+' 6 + '+selected+' = '+(6+selected):T.declarer):mine?T.turn:seats[g.turn]+' …'))}
      ${action}</div>${mini&&mine?'<div>'+seats[2]+'</div>'+hand(2):''}
      <div>${seats[0]} · ${B.hcp(g.hands[0])} ${T.hcp}</div>${hand(0)}`;
  }
   
   
  const backs=n=>B.range(n).map(i=>`<i class="back" style="--i:${i}"></i>`).join('');
  function around(shown) {
    const open=g.mini||g.played.length, busy=last||g.phase==='end';
    const seat=p=>`<aside class="br-side ${p===2?'top at'+(4-shown):'at'+p}" aria-hidden="true"><span>${seats[p]}</span>${backs(g.hands[p].length)}</aside>`;
    const won=i=>{
      const n=g.taken[i]-(busy && (g.turn&1)===i?1:0);
      return n?`<aside class="br-won at${i?3:1}" aria-hidden="true"><span>${pairs[i]}</span>${backs(n)}</aside>`:'';
    };
    return [1,2,3].filter(p=>p!==shown && g.hands[p].length).map(seat).join('')+(open?won(0)+won(1):'');
  }
  function play() {
    const shown=g.dummy===0?2:g.dummy;
    const counts=pairs.map((pair,i)=>pair+' '+g.taken[i]+(i===(g.dec&1)?'/'+(6+B.level(g.contract)):'')).join(' · ');
    const current=last||g.phase==='end'?g.played.slice(-4):g.trick.length?g.played.slice(-g.trick.length):[];
    const who=p=>seats[p]+(p===g.dummy?' · '+T.dummy:p===g.dec?' · '+T.declarer:'');
    return `<div class="br-strip"><strong>${contract()}</strong><span>${T.tricks} · ${counts}</span></div>
      ${g.mini || g.played.length?`<div>${who(shown)}</div>${hand(shown)}`:`<div>${seats[shown]}</div><div class="br-hand" style="--gaps:12">${'<span class="card"><i class="back"></i></span>'.repeat(13)}</div>`}
      <div class="br-trick">${current.map(([p,c])=>`<div class="br-pos${p}" data-by="${p}">${card(c,false,false,(last||g.phase==='end') && p===g.turn)}<span${p%2?' class="them"':''}>${seats[p]}</span></div>`).join('')}${around(shown)}</div>
      ${message(last||g.phase==='end'?seats[g.turn]+' · '+T.tricks+' +1':who(g.turn)+(human()?' · '+(g.trick.length?T.tap:T.leadTip):' …'))}
      <div>${who(0)}</div>${hand(0)}`;
  }
  const original=()=>B.seats.map(p=>g.played.filter(([q])=>q===p).map(([,c])=>c).sort((a,b)=>b-a));
  function end() {
    const {side,lines,sum}=g.result, totals=g.total.slice();
    totals[side]+=sum;
    const result=totals[0]===totals[1]?T.draw:totals[0]>totals[1]?T.won:T.lost;
    const detail=review?original().map((h,p)=>line(seats[p], [3,2,1,0].map(s=>signs[s]+(h.filter(c=>B.suit(c)===s).map(c=>ranks[B.rank(c)]).join('')||'·')).join(' '))).join('')+
      message(best==null?T.computing:best===false?T.timeout:T.best+' · '+best+' / 13'):
      Object.entries(lines).map(([k,v])=>line(T[k],v)).join('')+line(pairs[side],'+'+sum);
    return `<div class="br-panel br-end"><h2>${g.round===3?result:T.handEnd}</h2>
      ${line(T.contract,contract())}${line(T.tricks,g.taken[g.dec&1]+' / '+(6+B.level(g.contract)))}
      <hr>${detail}<hr>${line(pairs[0],totals[0])}${line(pairs[1],totals[1])}
      ${button('review',1,review?T.total:T.show)} ${button('next',1,g.round===3?T.again:T.next,true)}</div>`;
  }
  function draw() {
     
    board.dataset.turn=g.phase==='end'?'end':last || g.phase==='choose' || human()?'me':'cpu';
    const biddingNow=['choose','auction'].includes(g.phase);
    const tabs=`<div class="br-tabs">${button('mode',1,T.miniName,g.mini)}${button('mode',0,T.full,!g.mini)}</div>`;
    board.innerHTML=tabs+(biddingNow?bidding():play());
    paint();
    if (g.phase==='end' && !last) {
      const {side,sum}=g.result;
      $('endb').innerHTML=end();
      const title=$('endb').querySelector('h2');
      $('endh').textContent=title.textContent; title.remove();
      const next=$('endb').querySelector('[data-next]');
      $('endgo').textContent=next.textContent; next.remove();
      $('endgo').onclick=()=>restart(g.mini,true);
      const why=(sum ? pairs[side]+' +'+sum+' · ' : '')+seats[g.dec]+' '+name(g.contract)+'X'.repeat(g.x)+' · '+T.tricks+' '+g.taken[g.dec&1]+'/'+(6+B.level(g.contract))+(g.round===3 ? ' · '+$('endh').textContent : '');
      Soli.told?.(side===0 && sum>0);
      HandEnd.show(T,why,{won:g.round===3 ? $('endh').textContent===T.won : side===0 && sum>0,short:g.round!==3,room:HandEnd.from(board.lastElementChild),named:+!!sum});
    }
    $('scoreline').innerHTML=`<span>${T.dealOf} <b>${g.round+1}/4</b></span><span>${T.vul} <b>${[T.neither,pairs[0],pairs[1],T.both][g.round]}</b></span>`+
      (g.phase==='end'?'':pairs.map((a,i)=>`<span>${a} <b>${g.total[i]}</b> (${g.part[i]})</span>`).join(''));
    $('hint').disabled=last||g.phase==='end'||!human();
    if(back) {
      back.disabled=last||g.phase!=='end'&&!human()||!past.length;
      back.toggleAttribute('data-none',!past.length);
    }
    const a=board.querySelector('.br-auction');
    if(a) {
       
      const bid=a.querySelector('[data-why]'), head=a.querySelector('strong').offsetHeight;
      if(bid && a.scrollHeight>a.clientHeight+1) a.style.maxHeight=head+Math.max(1,Math.floor((a.clientHeight-head)/(bid.offsetHeight+4)))*(bid.offsetHeight+4)+'px';
      a.scrollTop=a.scrollHeight;
    }
  }
  function ask(hint=false) {
    const id=++seq;
    if (typeof window!=='undefined' && window.oops) window.oops.thinking=()=>seq===id;
    clearTimeout(timer);
    const failed=()=>{
      if(seq!==id) return;
      seq++;
      clearTimeout(timer);
      worker?.terminate(); worker=null;
      if(g.phase==='end') {best=false; draw();}
      else if(!hint) move(B.moves(g.hands[g.turn],g.trick).at(-1));
    };
    try { worker ?? (worker = new Worker(cfg.worker)); }
    catch { return failed(); }
    worker.onerror=e=>{ e.preventDefault?.(); failed(); };
    worker.onmessageerror=failed;
    worker.onmessage=({data})=>{
      if(id!==data.id || seq!==id) return;
      seq++; clearTimeout(timer);
      if(data.best!=null) { best=data.best; draw();}
      else if(hint) board.querySelector(`[data-c="${data.card}"]`)?.classList.add('hint');
      else move(data.card);
    };
    timer=setTimeout(failed,g.phase==='end'?15000:8000);
    const request=g.phase==='end'?{id,review:{hands:original(),dec:g.dec,contract:g.contract}}:
      {id,v:B.visible(g),level:hint?3:B.gear(+$('opt').value)};
    try { worker.postMessage(request); }
    catch { failed(); }
  }
   
  function hurry() {
    const what=due;
    if(!what) return;
    clearTimeout(timer); due=null; what();
  }
  function later(what,ms) { due=what; timer=setTimeout(hurry,ms); }
  function advance() {
    seq++; clearTimeout(timer); due=null; note=''; last=false;
    selected=Math.min(7,Math.floor(g.contract/5)+1);
    save(); draw();
    if(g.phase==='auction' && !human()) later(()=>move(B.hint(g)),550);
    if(g.phase==='play' && !human()) later(ask,350);
  }
  function move(value) {
    if(human()) past.push(JSON.stringify(g));
    if(g.phase==='play') {
      B.play(g,value);
      if(!g.trick.length) {
        last=true; seq++; save(); draw(); timer=setTimeout(advance,950); return;
      }
    } else {
      if(human()) redealt=false;
      B.call(g,value);
      if(!g.mini && !g.calls.length) redealt=true;
    }
    advance();
  }
  function restart(mini,next=false) {
    const ask=!next && (g.round || g.played.length || g.calls.length) && !(g.phase==='end' && g.round===3);
    CardReview.confirmNew(T,ask,()=>{
      EndShow.reset(); worker?.terminate(); worker=null; redealt=false; review=false; best=undefined; past=[];
      Soli.round?.();
      g=next?B.next(g):B.deal(mini); advance();
    });
  }
  $('endb').onclick=board.onclick=e=>{
    if(last) return advance();  
    const d=e.target.closest('button:not(:disabled)')?.dataset;
    if(!d) return e.detail>1 || hurry();  
    if(d.mode!=null) { if(!!+d.mode!==g.mini) restart(!!+d.mode); }
    else if(d.history) {
      history.innerHTML=calls()+message(T.auction)+button('close',1,T.done);
      history.showModal();
    }
    else if(d.level) {selected=+d.level; note=T.tricks+' · 6 + '+selected+' = '+(6+selected); draw();}
    else if(d.why) {
      board.querySelector('.hint')?.classList.remove('hint');
      note=explain(g.calls.slice(0,+d.why),g.calls[+d.why]);
      board.querySelector('.br-msg').textContent=note;
    }
    else if(d.review) {review=!review; draw(); if(review && best===undefined) {best=null; ask();}}
    else if(d.next) restart(g.mini,true);
    else if(d.begin) move(B.miniBid(g));
    else if(d.bid || d.c) {Soli.played(); move(+(d.bid||d.c));}
  };
  $('hint').onclick=()=>{
    if(g.phase==='play') {if(!board.querySelector('.hint')) ask(true); return;}
    const b=g.mini?B.miniBid(g):B.hint(g);
    if(b>0) selected=B.level(b);
    draw();
    board.querySelector(`[data-bid="${b}"]`)?.classList.add('hint');
    Soli.speak(g.mini?name(b)+' · '+(g.points[0]+g.points[2])+' '+T.hcp+' · '+T.tricks+' '+(6+selected):explain(g.calls,b));
  };
  $('new').onclick=()=>restart(g.mini);
  $('opt').onchange=save;
  const sty=$('sty');
  sty.innerHTML=Object.entries({table:['green','blue','wine','night'],cards:['classic','holdem','four','big','old']})
    .map(([k,v])=>`<div data-row="${k}">${v.map(x=>`<button class="sw sw-${k}" data-k="${k}" data-v="${x}" aria-label="${T.styles[k]} · ${T.styles[x]}"></button>`).join('')}</div>`).join('');
  function paint() {
    Object.assign(document.documentElement.dataset,look);
    const card=board.querySelector('.br-hand .card');
    const width=card ? parseFloat(getComputedStyle(card).width) : 0;
     
    deck.layout(width,width<84 || !!board.querySelector('.br-trick'));
     
    for (const hand of board.querySelectorAll('.br-hand')) {
      const held=[...hand.querySelectorAll('.card')];
      if (held.length) Soli.faces(held.map(e=>[e,e.offsetLeft,e.offsetTop]),held[0].offsetWidth,held[0].offsetHeight);
    }
  }
  sty.onclick=e=>{
    if(e.target===sty) sty.close();
    if(!e.target.dataset.k) return;
    look[e.target.dataset.k]=e.target.dataset.v; paint();
    try { store.setItem('solicards-look',JSON.stringify(look)); } catch {}
  };
  $('style').onclick=()=>sty.showModal();
  addEventListener('resize',paint);
   
  if(back) {
    back.onclick=()=>{
      EndShow.reset(); $('end').hidden=true; board.closest('.desk').inert=false;
      worker?.terminate(); worker=null; redealt=false; review=false; best=undefined;
      g=JSON.parse(past.pop()); advance();
    };
  }
  deck.dress(); advance();
})();
