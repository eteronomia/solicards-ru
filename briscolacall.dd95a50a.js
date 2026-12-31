 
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
 
const BriscolaCall = (() => {
  const ranks = [0,2,9,8,7,6,5,4,3,1], points = [11,0,10,0,0,0,0,2,3,4];
  const suit = c => Math.floor(c/10), rank = c => c%10, value = c => points[rank(c)];
  const strength = c => 9-ranks.indexOf(rank(c)), next = p => (p+1)%5;
  const seats = [0,1,2,3,4], pack = Array.from({length:40},(_,i)=>i);
  function shuffle(cards,random) {
    for (let i=cards.length-1;i>0;i--) {
      const j = Math.floor(random()*(i+1));
      [cards[i],cards[j]] = [cards[j],cards[i]];
    }
    return cards;
  }
  function deal({mode=0,rounds=1,dealer=4,number=1,totals=seats.map(()=>0)}={},random=Math.random) {
    const cards = shuffle(pack.slice(),random);
    const hands = seats.map(()=>[]);
    for (let i=0;i<10;i++) hands[(dealer+1+i)%5].push(...cards.splice(0,4));
    for (const h of hands) h.sort((a,b)=>suit(a)-suit(b)||strength(b)-strength(a));
    return {mode,rounds,dealer,number,totals,hands,turn:next(dealer),phase:'bid',
      bid:-1,target:61,caller:-1,passed:[],bids:[],called:-1,trump:-1,revealed:-1,
      trick:[],history:[],scores:seats.map(()=>0)};
  }
  function again(s,random) {
    const done = s.phase==='end';
    if (!done && s.phase!=='redeal' || done && s.number>=s.rounds) return;
    return deal({...s,dealer:next(s.dealer),number:s.number+Number(done)},random);
  }
   
  const minimum = s => Math.max(s.mode ? 9 : 0,s.bid+1);
  const maximum = s => s.mode || s.bid>=9 ? 68 : 9;
  function calls(s,hand) {
    const choices = [];
    for (let i=0;i<4;i++) {
      const c = i*10+ranks[Math.min(9,s.bid)];
      choices.push(c);
      if (!s.mode && s.bid>=9 && hand.includes(c))
        choices.push(i*10+ranks.slice().reverse().find(r=>!hand.includes(i*10+r)));
    }
    return choices;
  }
  const beats = (a,b,t) => suit(a)===suit(b) ? strength(a)>strength(b) : suit(a)===t;
  const best = (trick,t) => trick.reduce((a,b)=>beats(b.card,a.card,t)?b:a);
  const sum = trick => trick.reduce((n,x)=>n+value(x.card),0);
  function score(s) {
    const side = seats.map(p=>p===s.caller || p===s.revealed);
    const total = s.scores.reduce((n,v,p)=>n+(side[p]?v:0),0), made = total>=s.target;
    const tricks = s.history.filter(t=>side[t.winner]).length;
    const sweep = tricks===8 || tricks===0;
    const unit = Math.min(5,1+Math.floor((s.target-61)/10));
    const multiplier = unit*(sweep?2:1), solo = s.caller===s.revealed;
    const changes = seats.map(p=>(p===s.caller?(solo?4:2):side[p]?1:-1)*multiplier*(made?1:-1));
    return {side,total,made,tricks,sweep,unit,multiplier,solo,changes};
  }
  function play(s,a) {
    const p = s.turn;
    if (s.phase==='bid') {
      if (a.pass) s.passed.push(p);
      else {
        if (!Number.isInteger(a.bid) || a.bid<minimum(s) || a.bid>maximum(s)) return false;
        s.bid=a.bid; s.target=Math.max(61,a.bid+52); s.caller=p;
      }
      s.bids.push({by:p,bid:a.pass?-1:s.bid});
      if (s.passed.length===5) s.phase='redeal';
      else {
        do s.turn=next(s.turn); while (s.passed.includes(s.turn));
        if (s.turn===s.caller || s.target===120) { s.phase='call'; s.turn=s.caller; }
      }
    } else if (s.phase==='call') {
      if (!calls(s,s.hands[p]).includes(a.call)) return false;
      s.called=a.call; s.trump=suit(a.call); s.turn=next(s.dealer); s.phase='play';
    } else if (s.phase==='play') {
      const i = s.hands[p].indexOf(a.card);
      if (i<0) return false;
      s.hands[p].splice(i,1);
      s.trick.push({by:p,card:a.card});
      if (a.card===s.called) s.revealed=p;
      s.turn=next(p);
      if (s.trick.length===5) {
        s.turn=best(s.trick,s.trump).by;
        s.phase='take';
      }
    } else if (s.phase==='take' && a.take) {
      s.scores[p]+=sum(s.trick);
      s.history.push({winner:p,plays:s.trick});
      s.phase=s.history.length===8?'end':'play';
      if (s.phase==='end') {
        s.result=score(s);
        s.totals=s.totals.map((v,i)=>v+s.result.changes[i]);
      } else s.trick=[];
    } else return false;
    return true;
  }

   
  function view(s) {
    const {turn,phase,mode,bid,target,caller,called,trump,revealed,trick,history,bids} = s;
    return {turn,phase,mode,bid,target,caller,called,trump,revealed,trick,history,bids,hand:s.hands[turn]};
  }
  function estimate(hand,t,r,level) {
    const trumps=hand.filter(c=>suit(c)===t), missing=!hand.includes(t*10+r);
    const weight = trumps.reduce((n,c)=>n+strength(c)*.67+value(c)*.57,0);
    const outside = hand.reduce((n,c)=>n+(suit(c)!==t && rank(c)===0?4:0),0);
    if (level===3) {
       
       
      const controls=trumps.filter(c=>strength(c)>=8).length;
      return 37 + 5*trumps.length + weight*.85 + outside + controls*2 +
        (missing?value(r)*.75:-32);
    }
    return 32 + 5*trumps.length + weight + outside + (missing?value(r)*.65: -23);
  }
  function auction(v,level) {
    const {hand}=v;
    if (v.phase==='call') {
      const merit=c=>estimate(hand,suit(c),rank(c),level);
      return {call:calls(v,hand).sort((a,b)=>merit(b)-merit(a))[0]};
    }
    const bid=minimum(v), r=ranks[Math.min(9,bid)];
    let limit=0;
    for (let t=0;t<4;t++) {
      const alt = !v.mode && bid>=9 ? ranks.slice().reverse().find(k=>!hand.includes(t*10+k)) : r;
      limit=Math.max(limit,estimate(hand,t,alt,level));
    }
    const ceiling=Math.floor(limit)-(level===1?10:level===3?3:2);
    if (bid>maximum(v) || ceiling<Math.max(61,bid+52)) return {pass:true};
     
    return {bid:bid<9?bid:Math.min(maximum(v),Math.max(bid,Math.min(18,ceiling-55)))};
  }
   
   
  function search(v,friendly) {
    const {hand,trick,turn,caller,called,revealed,target}=v;
    const pool=remaining(v), cards=seats.map(()=>[]), wins=hand.map(()=>0);
    let seed=hand.reduce((n,c)=>n*31+c|0,turn+target);
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const count=hand.length<=3?32:target>70?24:12;
    const already=seats.map(()=>0);
    for(const t of v.history) already[t.winner]+=sum(t.plays);
    for(let i=0;i<count;i++) {
      shuffle(pool,random);
      let offset=0;
      for(const p of seats) if(p!==turn) {
        const n=hand.length-Number(trick.some(x=>x.by===p));
        cards[p]=pool.slice(offset,offset+n); offset+=n;
      }
      cards[turn]=hand;
      const partner=revealed>=0?revealed:cards.findIndex(h=>h.includes(called));
      const side=p=>p===partner || p===caller;
      const weight=revealed>=0 || hand.includes(called)?1:
        .4+2*(turn===caller?friendly[partner]:1-friendly[partner]);
      for(let j=0;j<hand.length;j++) {
        const s={...v,phase:'play',hands:cards.map(h=>h.slice()),history:v.history.slice(),trick:trick.slice(),scores:already.slice(),totals:seats.map(()=>0)};
        play(s,{card:hand[j]});
        while(s.phase!=='end') {
          if(s.phase==='take') play(s,{take:true});
          else play(s,choose(view(s),2));
        }
        const margin=(s.result.total-target+.5)*(side(turn)?1:-1);
        wins[j]+=weight*(margin+Math.sign(margin)*24);
      }
    }
    return {card:hand[wins.indexOf(Math.max(...wins))]};
  }
  function allies(v,level) {
    const {caller,turn,called,revealed,hand}=v;
    const holder = revealed>=0 ? revealed : hand.includes(called)?turn:-1;
    if (holder>=0) {
      const team=p=>p===caller || p===holder;
      return seats.map(p=>team(p)===team(turn)?1:0);
    }
     
    const weights=seats.map(p=>p===turn && turn!==caller?0:p===caller?.22:1);
    for (const {winner,plays} of v.history) for (const {by,card} of plays) {
      if (by===caller || by===turn) continue;
      if (winner===caller && value(card)>=10) weights[by]*=level===3?4:2;
      if (winner!==caller && winner!==by && value(card)>=10) weights[by]*=.65;
      if (winner===by && suit(card)===v.trump && plays.some(x=>x.by===caller && value(x.card)>=10)) weights[by]*=.25;
    }
    const total=weights.reduce((a,b)=>a+b);
    return weights.map((w,p)=>p===turn?1:turn===caller?w/total:p===caller?0:1-w/total);
  }
  const remaining = v => {
    const known=new Set([...v.hand,...v.trick.map(x=>x.card)]);
    for (const t of v.history) for (const x of t.plays) known.add(x.card);
    return pack.filter(c=>!known.has(c));
  };
  function choose(v,level=2) {
    if (v.phase==='take') return {take:true};
    if (v.phase!=='play') return auction(v,level);
    const {trick,hand,trump,turn}=v;
    if (hand.length===1) return {card:hand[0]};
    const high=trick.length && best(trick,trump), pot=sum(trick);
    const friendly=allies(v,level);
    const cost=c=>value(c)+strength(c)*.12+(suit(c)===trump?5:0);
    if (level===1) {
      const wins=hand.filter(c=>high && beats(c,high.card,trump));
      return {card:(pot && wins.length && friendly[high.by]<.9 ? wins : hand).slice().sort((a,b)=>cost(a)-cost(b))[0]};
    }
    if(level===3) return search(v,friendly);
    function merit(c) {
      const win=!high || beats(c,high.card,trump), leader=win?turn:high.by;
      const left=4-trick.length, isTrump=suit(c)===trump, price=value(c);
      const safe=1-left*.18;
      const odds=friendly[leader]*safe;
      const save=(isTrump?5.8:0)+strength(c)*.18;
      return (pot+price)*odds-price*.55-save-(win && high?friendly[high.by]*3:0);
    }
    let card,top=-Infinity;
    for (const c of hand) { const n=merit(c); if (n>top) { top=n; card=c; } }
    return {card};
  }
  return {ranks,suit,rank,value,strength,deal,again,minimum,maximum,calls,play,score,view,choose};
})();
if (typeof module!=='undefined') module.exports=BriscolaCall;
(() => {
  const $=id=>document.getElementById(id);
  const cfg=JSON.parse($('cfg').textContent), {t:T,options}=cfg, R=BriscolaCall;
  const board=$('board'), panel=$('rulesBox'), sty=$('sty'), deck=deckView(cfg);
  const key='solicards-'+cfg.game;
  const read=(k,fallback)=>{ try { return JSON.parse(Soli.store.getItem(k))??fallback; } catch { return fallback; } };
  const write=(k,v)=>Soli.store.setItem(k,JSON.stringify(v));
  const valid=o=>o && [1,5].includes(o.rounds) && [0,1].includes(o.mode);
  Soli.store.register(key+'-rules',valid);
  Soli.store.register(key+'-opt',n=>[1,2,3].includes(n));
  Soli.store.register(key+'-names',Array.isArray);
  Soli.store.register(key,s=>valid(s) && s.hands?.length===5 && Array.isArray(s.history) && Array.isArray(s.trick));
  const rules=read(key+'-rules',Object.fromEntries(options.map(o=>[o.id,o.def])));
  let level=read(key+'-opt',2), s=read(key,null)||R.deal(rules), timer, hint;
  const you=T.you, seats=CardReview.seats(cfg,5,render);
  const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
  const name=p=>esc(seats.names[p?5-p:0]);
  Soli.round(!!s.bids.length);
  const mine=()=>s.turn===0 && ['bid','call','play'].includes(s.phase);
  const done=()=>s.phase==='end';
  const col=c=>R.rank(c)+(deck.pack.cols===13 && R.rank(c)>=7?3:0);
  const rank=r=>r===8 && deck.pack.cols===13?deck.pack.ranks[11]:T.ranks[r];
  const label=c=>esc(deck.label(col(c),R.suit(c)));
  const callLabel=c=>label(c).replace(/^\d+/,rank(R.rank(c)));
  const bidName=b=>b<0?T.pass:b<9?rank(R.ranks[b]):b===9 && !s.mode?rank(1):String(b+52);
  const hands=p=>s.history.map(t=>t.plays.find(x=>x.by===p).card);
  const sheet=document.createElement('dialog');
  sheet.id='bcResult';
  sheet.setAttribute('aria-label',T.ending.see);
  sheet.className='rules';
  board.after(sheet);

  function card(c,by,extra='') {
    if(c==null) return '<span class="card" role="img" aria-label="'+T.covered+'"><i class="back"></i></span>';
    const r=col(c), u=R.suit(c), french=deck.pack.cols===13;
    const corner=french && r===0?' bcAce':french && r===3?' bcFour':'';
    const signs=french?'<b>'+esc(deck.pack.indices?.[r] || 'A23456789TJQK'[r])+'</b><u>'+deck.symbols[u]+'</u><em>'+(r>=10?'JQK'[r-10]:deck.symbols[u])+'</em>':'';
    return '<span class="card up '+extra+(u%2?' red':'')+(french && r>=10?' pic':'')+'" role="img" aria-label="'+
      (by==null?'':name(by)+' · ')+label(c)+'" data-c="'+c+'"'+(by==null?'':' data-by="'+by+'"')+'>'+
      '<i class="face'+corner+'" style="--s:'+u+';--r:'+r+'">'+signs+'</i></span>';
  }
  function tag(p) {
    const on=!done() && s.phase!=='redeal' && s.turn===p;
    const bid=s.phase==='bid' && s.bids.findLast(a=>a.by===p);
    const role=p===s.revealed?(p===s.caller?T.alone:T.partner):p===s.caller && s.called>=0?T.caller:'';
    return '<span class="bcName'+(on?' on':'')+'" data-seat="'+p+'"><span>'+name(p)+'</span>'+
      (bid?'<small>'+bidName(bid.bid)+'</small>':role?'<small>'+role+'</small>':'')+'</span>';
  }
  function pile(p) {
    const n=s.history.filter(t=>t.winner===p).length;
    return '<div class="bcPile" data-won="'+p+'" data-count="'+n+'">'+(n && !done()?card(null):'')+'</div>';
  }
  function opponent(p) {
    const hand=done()?hands(p):s.hands[p];
    return '<section class="bcSeat bcP'+p+'"><div data-hand="'+p+'" class="bcFan'+
      (s.turn!==p && !done()?' shade':'')+'">'+hand.map(c=>card(done()?c:null)).join('')+'</div>'+tag(p)+pile(p)+'</section>';
  }
  function own() {
    const active=mine() && s.phase==='play';
    return '<section class="bcOwn">'+tag(0)+pile(0)+'<div data-hand="0">'+(done()?hands(0):s.hands[0]).map(c=>
      '<button data-card="'+c+'" aria-label="'+label(c)+'"'+(active?'':' disabled')+'>'+
      card(c,null,(active?'mine':'')+(hint?.card===c?' lit':''))+'</button>').join('')+'</div></section>';
  }
  function auction() {
    if(s.phase==='redeal') return T.allPass;
    const call=s.phase==='call', min=R.minimum(s);
    const heading=call?T.chooseSuit:s.mode && s.bid<0?T.firstPoints:min>=10?T.bidPoints:T.bidRank;
    if(!mine()) return '<strong>'+name(s.turn)+'</strong><span>'+heading+'</span>';
    const offers=call?R.calls(s,s.hands[0]):Array.from({length:R.maximum(s)-min+1},(_,i)=>min+i);
    const text=x=>call?callLabel(x):bidName(x);
    return '<label for="bcBid">'+heading+'</label><select id="bcBid">'+offers.map(x=>
      '<option value="'+x+'"'+(x===(hint?.bid??hint?.call)?' selected':'')+'>'+text(x)+'</option>').join('')+
      '</select><button data-a="bid" class="primary'+(hint && !hint.pass?' lit':'')+'">'+T.bid+'</button>'+
      (call?'':'<button data-a="pass" class="'+(hint?.pass?'lit':'')+'">'+T.pass+'</button>');
  }
  function verdict() {
    const {made,total,solo,side}=s.result, a=s.caller, b=s.revealed;
    if(!made) return (side[0]?T.defence:T.wonDefence)+' · '+T.failed+', '+total+' '+T.outOf+' '+s.target;
    const winner=solo?
      (!a && name(0)===you?T.wonAlone:T.winner+' '+name(a)):
      ((!a || !b) && name(0)===you?T.wonPair+' '+name(a||b):T.winners+' '+name(a)+' '+T.and+' '+name(b));
    return winner+' '+T.having+' '+total+' '+T.pointsWon;
  }
  function status() {
    const round=s.rounds===5?T.handNo+' '+s.number+'/5 · ':'';
    if(done()) return '<strong>'+verdict()+'</strong><div><button data-a="result">'+T.ending.see+'</button>'+
      (s.number<s.rounds?' <button data-a="next">'+T.nextHand+'</button>':'')+'</div>';
    if(s.called<0) return round+(s.bid<0?(s.mode?T.sub:T.auction)+' · '+T.dealer+' '+name(s.dealer):
      name(s.caller)+' · '+(s.bid>=9?rank(1)+' · '+s.target:bidName(s.bid)));
    const who=s.turn===0 && name(0)===you?T.myTrick:T.takes+' '+name(s.turn);
    return '<strong>'+callLabel(s.called)+' · '+T.target+' '+s.target+'</strong><span>'+round+
      (s.phase==='take'?who:T.trick+' '+(s.history.length+1)+'/8')+'</span>';
  }
  function render() {
    const finished=done(), playing=s.called>=0;
    board.dataset.turn=finished?'end':mine()?'me':'other';
    board.dataset.phase=s.phase;
    board.classList.toggle('finished',finished);
    const trick=s.trick.map(({by,card:c},i)=>'<div class="bcSlot bcP'+by+'">'+
      card(c,by,finished && i===4?'bcLast':'')+'</div>').join('');
    board.innerHTML=[1,2,3,4].map(opponent).join('')+
      (playing?'<div class="bcTrick">'+trick+(hint?.card!=null?'<div class="bcSlot bcP0 target"></div>':'')+'</div>':
        '<div class="bcActions">'+auction()+'</div>')+
      '<div class="bcStatus" role="status">'+status()+'</div>'+own();
    if(finished) board.querySelector('.bcLast').setAttribute('aria-label',T.last+' · '+name(s.trick[4].by)+' · '+label(s.trick[4].card));
    $('hint').disabled=!mine();
    Computer.free(mine() || finished);
    fit();
  }
  function fit() {
    const w=board.clientWidth, top=board.getBoundingClientRect().top+scrollY;
    const flat=matchMedia('(max-height:510px) and (min-width:570px)').matches;
    const room=flat?Math.max(260,innerHeight-top-10):Math.max(380,Math.min(860,Soli.height()-top-21));
    board.style.setProperty('--room',room+'px');
    const wide=w>=900 && innerHeight>=600;
    const cw=Math.floor(Math.min((w-31)/8,room*(flat ? .22 : wide ? .27 : .18)/deck.pack.ratio,102));
    const font=parseFloat(getComputedStyle(board).fontSize);
    const floor=cw*deck.pack.ratio+2.45*font+7;
     
    const upper=w>610 ? 12 : room*.115+2.4*font+23;
    const lower=room-floor-(flat?font:done()?font+43:2.4*font)-10;
    const middle=(upper+lower)/2;
    board.style.setProperty('--centre',middle+'px');
    board.style.setProperty('--laid',Math.floor(Math.min(wide?cw-4:Infinity,w*(w>610 ? .07 : .1145),(lower-upper)/2.14/deck.pack.ratio))+'px');
    board.style.setProperty('--ownWidth',cw+'px');
    deck.layout(cw,cw<84);
    for(const node of board.querySelectorAll('.bcName > span,.bcStatus > strong')) {
      node.style.fontSize='';
      if(node.scrollWidth>node.clientWidth) node.style.fontSize=Math.max(10,Math.floor(parseFloat(getComputedStyle(node).fontSize)*node.clientWidth/node.scrollWidth))+'px';
    }
  }
  function result() {
    const {side,total,sweep,multiplier,changes}=s.result;
    const signed=x=>x>0?'+'+x:String(x);
    const leaders=s.totals.map((v,p)=>v===Math.max(...s.totals)?name(p):'').filter(Boolean);
    sheet.innerHTML='<h2>'+verdict()+'</h2><p>'+T.caller+' · '+name(s.caller)+' · '+callLabel(s.called)+'<br>'+
      (s.result.solo?T.alone:T.partner+' · '+name(s.revealed))+'</p>'+
      '<table><thead><tr><th></th><th>'+T.points+'</th><th>'+T.change+'</th>'+(s.rounds===5?'<th>'+T.total+'</th>':'')+'</tr></thead><tbody>'+
      side.map((_,p)=>'<tr><th>'+name(p)+'</th><td>'+s.scores[p]+'</td><td>'+signed(changes[p])+'</td>'+
        (s.rounds===5?'<td>'+signed(s.totals[p])+'</td>':'')+'</tr>').join('')+'</tbody></table>'+
      '<p>'+T.team+' · '+total+' / 120<br>'+T.factor+' ×'+multiplier+(sweep?' · '+T.sweep:'')+'</p>'+
      (s.number===5?'<p>'+T.roundWin+' · '+(leaders.length>1?T.equal+' · ':'')+leaders.join(', ')+'</p>':'')+
      '<button class="done">'+T.ending.back+'</button>'+
      side.map((_,p)=>'<div class="bcShow">'+name(p)+'<div>'+hands(p).map(c=>card(c,null)).join('')+'</div></div>').join('');
    sheet.classList.toggle('national',deck.national());
    sheet.classList.toggle('jumbo',board.classList.contains('jumbo'));
    for(const k of ['--ratio','--deck','--cols']) sheet.style.setProperty(k,getComputedStyle(board).getPropertyValue(k));
    sheet.showModal(); sheet.scrollTop=0;
  }
  sheet.onclick=e=>{if(e.target===sheet || e.target.closest('button')) sheet.close();};
  function advance() {
    clearTimeout(timer);
    write(key,s);
    if(mine() || done()) return;
    timer=setTimeout(()=>{
      if(s.phase==='redeal') { s=R.again(s); render(); advance(); }
      else move(R.choose(R.view(s),level));
    },Computer.delay(s.phase==='take'?2100:s.phase==='redeal'?1600:s.phase==='play'?1050:760));
  }
  function move(a) {
    const p=s.turn, from=Travel.spot(board.querySelector('[data-hand="'+p+'"]'));
    if(mine()) { Computer.keep(); Soli.played(); }
    if(!R.play(s,a)) return;
    hint=null;
    if(done()) {
      Soli.told(s.result.made===s.result.side[0]);
      render();
    }
    else if(a.card!=null || a.take) Travel.draw(render,{from:()=>from,to:()=>board.querySelector('[data-won="'+p+'"]')});
    else render();
    advance();
  }
  board.onclick=e=>{
    const b=e.target.closest('button:enabled');
    if(!b) return;
    if(done() && b.dataset.a==='result') return result();
    if(done() && b.dataset.a==='next') {
      Computer.keep(); Soli.round(); s=R.again(s); render(); advance(); return;
    }
    if(!mine()) return;
    if(b.dataset.card) move({card:Number(b.dataset.card)});
    else if(b.dataset.a==='pass') move({pass:true});
    else if(b.dataset.a==='bid') move({[s.phase]:Number($('bcBid').value)});
  };
  board.onchange=e=>{
    if(e.target.id==='bcBid') {
      hint=null;
      board.querySelector('.bcActions .lit')?.classList.remove('lit');
    }
  };
  $('hint').onclick=()=>{ hint=R.choose(R.view(s),3); render(); };
  Computer.undo(()=>s,was=>{s=was; hint=null; render(); advance();});
  $('new').onclick=()=>{
    clearTimeout(timer);
    const start=()=>{
      Computer.forget(); hint=null;
      s=R.deal({...rules,dealer:(s.dealer+1)%5}); render(); advance();
    };
    if(s.bids.length && (!done() || s.number<s.rounds)) Soli.confirmNew(T,start,'',advance);
    else start();
  };
  $('opt').value=String(level);
  $('opt').onchange=e=>write(key+'-opt',level=Number(e.target.value));
  $('rules').onclick=()=>{panel.innerHTML=PackControls.rules(options,rules,T); panel.showModal();};
  panel.onclick=e=>{if(e.target===panel || e.target.closest('.done')) panel.close();};
  panel.onchange=e=>{
    const k=e.target.dataset.o;
    if(!k) return;
    rules[k]=Number(e.target.value); write(key+'-rules',rules);
  };
  const look={table:'green',back:'red',cards:'classic',...read('solicards-look',{})};
  function dress() {
    for(const k of ['table','back','cards','marks']) if(look[k]) document.documentElement.dataset[k]=look[k];
    deck.dress(); render();
  }
  sty.innerHTML=PackControls.swatches(T);
  deck.palette(dress);
  sty.onclick=e=>{
    const b=e.target.closest('button[data-k]');
    if(!b) { if(e.target===sty) sty.close(); return; }
    look[b.dataset.k]=b.dataset.v; write('solicards-look',look); dress();
  };
  $('style').onclick=()=>sty.showModal();
  addEventListener('resize',fit);
  new ResizeObserver(fit).observe(document.querySelector('.bar'));
  dress(); advance();
})();
