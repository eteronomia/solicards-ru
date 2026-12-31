 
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
 
const Carrom = (() => {
  const size=740, mid=370, radius=15.8, striker=20.5, max=2720, drag=1190, rebound=.92;
  const holes=[[22,22],[718,22],[22,718],[718,718]];
  const base=p=>p?120:620, sq=x=>x*x, dist=(a,b)=>sq(a.x-b.x)+sq(a.y-b.y);
  const piece=(k,x,y)=>({k,x,y,r:k===3?striker:radius,m:k===3?2.65:1,u:0,v:0});
   
  function start(mode=0,score=[0,0],log=[],breaker=0,toss=0) {
    const family=+(mode===1), white=breaker&1;
    const b=[piece(2,mid,mid)];
    for (let i=0;i<6;i++) {
      const t=i*Math.PI/3+Math.PI/2;
      const add=(k,a,d)=>b.push(piece(k,mid+Math.round(d*Math.cos(a)*1e7)/1e7,mid+Math.round(d*Math.sin(a)*1e7)/1e7));
      add(i%2,t,2*radius);
      add(i%2,t,4*radius);
      add(1-i%2,t+Math.PI/6,Math.sqrt(12)*radius);
    }
    return {mode,family,breaker,first:breaker,games:[0,0],shift:0,history:[],tally:[[0,0,0,0],[0,0,0,0]],score,log,white,toss,b,turn:breaker,attempt:0,red:-1,cover:false,due:[0,0],returns:[0,0],paid:[false,false],place:[],shots:0};
  }
   
   
  function rotate(x,y,n,size=740) {
    switch(n&3) {
      case 1:return [size-y,x];
      case 2:return [size-x,size-y];
      case 3:return [y,size-x];
      default:return [x,y];
    }
  }
  const side=(s,p=s.turn)=>s.mode>=2?(p+s.shift)&3:p*2;
  const right=(s,p)=>(p+1)%(s.mode>=2?4:2);
  function local(s) {
    if(s.mode<2) return s;
    const n=side(s);
    return {...s,mode:0,turn:0,white:s.white^(s.turn&1),due:[s.due[s.turn&1]],paid:[s.paid[s.turn&1]],
      b:s.b.map(a=>{const [x,y]=rotate(a.x,a.y,n); return {...a,x,y};})};
  }
  const count=(b,k)=>b.reduce((n,a)=>n+(a.k===k),0);
   
  function free(s,x) {
    if(s.mode>=2) s=local(s);
    const d=Math.abs(x-mid);
    return d<=182 || d===219 ? s.b.every(a=>sq(x-a.x)+sq(base(s.turn)-a.y)>=sq(striker+radius)) : false;
  }
  function position(s,x) {
    if(s.mode>=2) s=local(s);
    x=Math.round(Math.max(151,Math.min(589,x)));
    for(let i=0;i<=470;i++) {
      if(free(s,x+i)) return x+i;
      if(free(s,x-i)) return x-i;
    }
  }

   
  function range(speed) {
    const n=Math.floor(speed*60/drag);
    return n*(speed-drag*(n+1)/120)/60;
  }

   
   
  function simulate(b,frame,trace) {
    const sunk=[], dt=1/60;
    let hit=false;
    for(let step=0;;step++) {
      let left=dt, moving=false;
      for(const a of b) {
        const speed=Math.sqrt(a.u*a.u+a.v*a.v);
        if(!speed) continue;
        const f=Math.max(0,1-drag*dt/speed);
        a.u*=f; a.v*=f;
        if(f) moving=true;
      }
      if(!moving) break;
      while(left>1e-10) {
        let t=left, A,B,wall,pocket;
        for(let i=0;i<b.length;i++) {
          const a=b[i], {u,v,x,y,r}=a;
          if(!u && !v) continue;
          const tx=u>0?(size-r-x)/u:u<0?(r-x)/u:Infinity;
          const ty=v>0?(size-r-y)/v:v<0?(r-y)/v:Infinity;
          if(tx<t || ty<t) { t=Math.max(0,Math.min(tx,ty)); A=a; B=null; wall=tx<ty; pocket=null; }
           
          if(Math.min(x,size-x)<48+Math.abs(u*t) && Math.min(y,size-y)<48+Math.abs(v*t)) {
            const h=holes[+(x>mid)+2*(y>mid)], dx=x-h[0], dy=y-h[1];
            const q=dx*u+dy*v, c=dx*dx+dy*dy-21*21, w=u*u+v*v;
            if(c<=0 || q<0 && q*q>=c*w) {
              const f=c<=0?0:c/(-q+Math.sqrt(q*q-c*w));
              if(f<=t) { t=f; A=a; B=null; pocket=h; }
            }
          }
          for(let j=0;j<b.length;j++) {
            const d=b[j];
            if(j===i || j<i && (d.u || d.v)) continue;
            const dx=x-d.x, dy=y-d.y, R=r+d.r, du=u-d.u, dv=v-d.v;
            if(Math.abs(dx)>R+Math.abs(du*t) || Math.abs(dy)>R+Math.abs(dv*t)) continue;
            const q=dx*du+dy*dv;
            if(q>=-1e-7) continue;
            const c=dx*dx+dy*dy-R*R, D=q*q-c*(du*du+dv*dv);
            if(D<=0) continue;
            const f=Math.max(0,c/(-q+Math.sqrt(D)));
            if(f<=t) { t=f; A=a; B=d; pocket=null; }
          }
        }
        for(const a of b) { a.x+=a.u*t; a.y+=a.v*t; }
        left-=t;
        if(!A) break;
        if(trace) { trace(A); if(B) trace(B); }
        if(pocket) {
          sunk.push({k:A.k,h:pocket,step,...(A.id!=null && {id:A.id})});
          b.splice(b.indexOf(A),1);
        } else if(B) {
          if(A.k===3 || B.k===3) hit=true;
          const x=A.x-B.x, y=A.y-B.y;
          const j=1.89*((B.u-A.u)*x+(B.v-A.v)*y)/((x*x+y*y)*(1/A.m+1/B.m));
          A.u+=j*x/A.m; A.v+=j*y/A.m; B.u-=j*x/B.m; B.v-=j*y/B.m;
        } else if(wall) A.u*=-rebound;
        else A.v*=-rebound;
      }
      frame?.(b,sunk);
    }
    return {hit,sunk};
  }
   
   
  function dueFits(b,p) {
    const d=sq(p.x-mid)+sq(p.y-mid);
    if(d<sq(16+radius) || d>sq(85-radius) || b.some(c=>dist(c,p)<sq(2*radius))) return false;
    const q=b.find(c=>c.k===2);
    if(!q) return true;
    const dx=p.x-q.x, dy=p.y-q.y;
    return !holes.some(([x,y])=>sq(dx*(y-q.y)-dy*(x-q.x))<=sq(21)*(dx*dx+dy*dy));
  }
   
  function spot(b,x=mid,y=mid,queen=false) {
    let best, cost=Infinity;
    for(let r=queen?0:33;r<= (queen?150:69);r+=3) {
      for(let i=0;i<=r;i++) {
        const a=i*6.283185307/(r+1), p={x:Math.round(mid+r*Math.cos(a)),y:Math.round(mid+r*Math.sin(a))};
        const d=dist(p,{x,y});
        if(d<cost && (queen ? b.every(c=>dist(c,p)>=sq(2*radius)) : dueFits(b,p))) { best=p; cost=d; }
      }
      if(best && (queen || cost===0)) return best;
    }
     
    if(!best && !queen) {
      for(let i=301;i<=439;i++) for(let j=301;j<=439;j++) if(dueFits(b,{x:i,y:j})) return {x:i,y:j};
    }
    return best;
  }
  function restore(s,k,p) { s.b.push(piece(k,p.x,p.y)); }
  function award(s,w,men,bonus,why,extra=0) {
    const queen=bonus && s.score[w]<22 ? 3 : 0;
    const points=Math.min(12,Math.max(1,men+queen)+extra);
    s.score[w]=Math.min(25,s.score[w]+points);
    s.log.push({w,men,queen,extra,points,why});
    s.over=true;
    if(s.score[w]===25 || s.log.length>=8 && s.score[0]!==s.score[1]) s.winner=+(s.score[1]>s.score[0]);
    s.turn=right(s,s.breaker);
    if(s.winner==null && s.log.length===8) s.turn=s.toss&3;
    if(s.mode===3 && s.winner!=null) {
      s.games[s.winner]++;
      if(s.games[s.winner]<2) {
        s.gameOver=true; delete s.winner;
        s.turn=s.history.length?s.first:right(s,s.first);
      }
    }
  }
  function nextBoard(s) {
    const {mode,first,history,games,gameOver}=s;
    let {shift,toss,log,score,changed}=s;
    if(gameOver) {
      history.push({log,score});
      log=[]; score=[0,0]; shift=(shift+1)%4;
      toss>>=2; changed=false;
    } else if(s.over && history.length===2 && !changed && (log.length===4 || Math.max(...score)>=13)) {
      shift=(shift+1)%4; changed=true;
    }
    const breaker=s.over?s.turn:s.breaker;
    Object.assign(s,start(mode,score,log,breaker,toss),{first,history,games,shift,changed,
      note:'',last:[],over:false,gameOver:false});
  }
  function family(s,pots,scratch,q) {
    const p=s.turn, coins=pots.filter(k=>k<2);
    if(scratch) {
      s.score[p]-=10; s.tally[p][3]-=10;
      for(const k of coins) restore(s,k,spot(s.b,mid,mid,true));
    } else {
      if(!q && !s.cover && s.red<0 && !s.b.some(a=>a.k<2)) {
        restore(s,coins.pop(),spot(s.b,mid,mid,true)); s.note='lastBack';
      }
      for(const k of coins) { s.tally[p][k]+=k?10:20; s.score[p]+=k?10:20; }
    }
    if(q || s.cover) {
      if(scratch || !coins.length && s.cover) {
        restore(s,2,spot(s.b,mid,mid,true)); s.cover=false; s.note='redBack';
      } else if(coins.length) {
        s.red=p; s.cover=false; s.score[p]+=50; s.tally[p][2]=50; s.note='covered';
      } else s.cover=true;
    }
    if(scratch) s.note='minus';
    if(scratch || !coins.length && !s.cover) s.turn=1-p;
    if(!s.b.length) {
      s.over=true; s.winner=s.score[0]===s.score[1]?-1:+(s.score[1]>s.score[0]);
    }
  }
   
   
  function settle(s,{hit,sunk},foul=false) {
    const shooter=s.turn, next=right(s,shooter), p=shooter&1, o=1-p, k=p^s.white, pots=sunk.map(a=>a.k);
    const scratch=pots.includes(3), q=pots.includes(2), mine=pots.filter(c=>c===k).length;
    const own=count(s.b,k), other=count(s.b,1-k), all=own+mine===9;
    s.shots++; s.lastTurn=shooter; s.last=sunk; s.note='';
    if(!s.family && s.attempt>=0 && !hit) {
      if(++s.attempt===3 || scratch || foul) { s.turn=next; s.attempt=0; s.note='missBreak'; }
      else s.note='retry';
      return;
    }
    s.attempt=-1;
    if(s.family) return family(s,pots,scratch,q);
    const penalty=+scratch + +foul, open=s.red<0 && !q && !s.cover;
    if(!other) {
      if(!own && !open && !penalty) {
        if(q || s.cover) { s.red=p; s.cover=false; }
        return award(s,p,0,s.red===p,'both');
      }
      return award(s,o,own,s.red!==p,own?'theirLast':'both',penalty);
    }
    if(!own && open) return award(s,o,0,true,'tooSoon',penalty);
    const owed=s.due[p]>0, early=q && (owed || all && !mine && !s.paid[p]);
    const returnRed=()=>{ restore(s,2,spot(s.b,mid,mid,true)); s.cover=false; s.note='redBack'; };
    let again=mine>0;
    if(penalty) {
      if(q || s.cover && (!mine || foul)) returnRed();
       
       
      s.returns[p]+=mine;
      s.due[p]+=penalty+mine;
      again=!foul && !(q && owed) && (mine>0 || q && !all);
      s.note=foul?'foul':'scratch';
    } else if(early) {
      returnRed(); again=false;
    } else if(q || s.cover) {
      if(mine && !(q && all && mine===1)) { s.red=p; s.cover=false; s.note='covered'; }
      else if(q) { s.cover=true; again=true; }
      else returnRed();
    }
    if(!own && !penalty && s.red>=0) return award(s,p,other,s.red===p,'cleared');
    s.turn=again?shooter:next;
     
     
    s.placer=[];
    s.placer[p]=next; s.placer[o]=shooter;
    s.resume=s.turn;
    for(const seat of [p,o]) {
      const colour=seat^s.white;
      let available=9-count(s.b,colour);
      while(available-->0 && s.due[seat]) { s.place.push(seat); s.due[seat]--; }
    }
    placing(s,true);
  }
  function placing(s,first) {
    if(s.place.length && !spot(s.b)) {
      for(const seat of s.place) s.due[seat]++;
      s.place=[];
    }
    const seat=s.place[0];
    s.canWaive=!!first && seat!=null && s.place.filter(p=>p===seat).length+s.due[seat]>s.returns[seat];
    s.turn=s.place.length?s.placer[seat]:s.resume;
  }
   
  function legal(s,m) {
    if(s.winner!=null || !Array.isArray(m) || !m.every(Number.isSafeInteger)) return false;
    if(s.over) return m.length===0;
    if(s.place.length) return m.length===0 ? s.canWaive : m.length===2 && dueFits(s.b,{x:m[0],y:m[1]});
    if(position(s,mid)==null) return m.length===0;
    const [x,u,v]=m, speed=sq(u)+sq(v);
    return m.length===3 && free(s,x) && speed>=sq(100) && speed<=sq(max);
  }
  function play(s,m,frame,trace) {
    if(!legal(s,m)) return false;
    if(!m.length && !s.place.length) nextBoard(s);
    else if(s.place.length) {
      const seat=s.place[0];
      if(!m.length) {
         
        const available=s.place.filter(p=>p===seat).length;
        s.place.splice(s.returns[seat],Math.max(0,available-s.returns[seat]));
        s.due[seat]=Math.max(0,s.returns[seat]-available);
      } else {
        s.place.shift();
        if(s.returns[seat]) s.returns[seat]--;
        restore(s,seat^s.white,{x:m[0],y:m[1]}); s.paid[seat]=true;
      }
      s.note='';
      placing(s,s.place[0]!==seat);
    } else {
      const [x,u,v]=m;
      const n=s.mode>=2?-side(s):0;
      const [U,V]=rotate(u,v,n,0);
      s.b.push({...piece(3,...rotate(x,base(s.mode>=2?0:s.turn),n)),u:U,v:V});
      if(trace) trace(s.b.at(-1));
      const result=simulate(s.b,frame,trace);
      if(trace) s.b.forEach(trace);
      s.b=s.b.filter(a=>a.k!==3);
      settle(s,result);
    }
    return true;
  }
  function shot(x,angle,power) {
    const v=Math.max(101,Math.min(max-1,power));
    return [x,Math.round(v*Math.cos(angle))||0,Math.round(v*Math.sin(angle))||0];
  }
   
   
  function choose(s,level,rand=Math.random) {
    if(s.over) return [];
    if(s.place.length) {
      const {x,y}=spot(s.b,mid+100*rand()-50,mid+100*rand()-50);
      return [x,y];
    }
    s=local(s);
    const p=s.turn, y=base(p), k=p^s.white, own=count(s.b,k);
    const gear=Levels.gear('carrom',level,rand);
    const start=position(s,mid+rand()*380-190);
    if(start==null) return [];
    if(!s.shots || s.attempt>=0) return shot(start,Math.atan2(mid-y,mid-start)+(rand()-.5)*.24,max);
    const targets=s.b.filter(a=>s.family || (a.k===2 ? !s.due[p] && (own<9 || s.paid[p]) : a.k===k && (own>1 || s.red>=0 || s.cover)));
    const xs=[...new Set(Array.from({length:11},(_,i)=>position(s,151+i*43.8)))];
    function clear(a,x,y,X,Y,r) {
      const u=X-x,v=Y-y,d=u*u+v*v;
      for(const c of s.b) if(c!==a) {
        const f=Math.min(1,Math.max(0,((c.x-x)*u+(c.y-y)*v)/d));
        if(sq(x+u*f-c.x)+sq(y+v*f-c.y)<r*r) return false;
      }
      return true;
    }
    let best=-Infinity, aim;
    for(const a of targets) for(const [X,Y] of holes) {
      const d=Math.hypot(X-a.x,Y-a.y), nx=(X-a.x)/d, ny=(Y-a.y)/d;
      const gx=a.x-(striker+radius)*nx, gy=a.y-(striker+radius)*ny;
      if(gx<striker || gy<striker || gx>size-striker || gy>size-striker || !clear(a,a.x,a.y,X,Y,2*radius)) continue;
      for(const x of xs) {
        const u=gx-x,v=gy-y,len=Math.sqrt(u*u+v*v), cos=(u*nx+v*ny)/len;
        if(cos<.38 || !clear(a,x,y,gx,gy,striker+radius)) continue;
        const value=cos*1.1-(len+d)/990+(a.k===2 ? .32 : 0)+rand()*.16;
        if(value<=best) continue;
        const speed=Math.sqrt(2*drag*(len+(d+135)/sq(1.37*cos)))+60;
        best=value; aim={x,angle:Math.atan2(v,u),speed};
      }
    }
    if(!aim) {
      const a=targets[Math.floor(rand()*targets.length)]||s.b[0];
      return shot(start,Math.atan2(a.y-y,a.x-start)+(rand()-.5)*.115,1400+rand()*860);
    }
    const error=[0,.036,.012,.002][gear];
    return shot(aim.x,aim.angle+error*(rand()+rand()-1),aim.speed*(.94+.14*rand()));
  }
  return {start,side,rotate,local,choose,play,position,base,free,spot,legal,settle,shot,range,piece,simulate,holes,size,striker,radius,max,count};
})();
if(typeof module!=='undefined') module.exports=Carrom;
 
const CarromArt = (() => {
  const box='viewBox="-38 -38 816 816" xmlns="http://www.w3.org/2000/svg"';
  const ring=(x,y,r,fill='none',edge='none',w=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+edge+'" stroke-width="'+w+'"/>';
  const repeat=(n,part)=>Array.from({length:n},(_,i)=>'<g transform="rotate('+360*i/n+' 370 370)">'+part+'</g>').join('');
  const ink='#40271c', red='#b43324';
  const ramp=(id,colours)=>'<linearGradient id="cr-'+id+'" x2=".28" y2="1">'+colours.map((c,i)=>'<stop offset="'+i/(colours.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>';
  const shade=id=>'url(#cr-'+id+')';
  function board() {
     
    let grain='',seed=81;
    const random=n=>Math.floor((seed=seed*16807%2147483647)/2147483647*n);
    for(let i=0;i<195;i++) {
      const x=random(740),y=random(745)-4;
      grain+='<path d="M'+x+' '+y+'q'+(random(170)+35)+' '+(random(13)-6)+' 350 0t390 1M'+x+' '+y+'q-160 '+(random(12)-6)+' -360 0t-400 1" stroke="'+(i%3?'#ae6226':'#fff9e2')+'" stroke-width="'+(random(6)*.3+.3)+'"/>';
    }
    const rail='<path d="M-38-38H778L740 0H0Z" fill="#57301e" stroke="#29160e" stroke-width="2"/>'+
      '<path d="M-34-34H774L766-26H-26Z" fill="#79432a"/><path d="M-26-26H766M-9-9H749" stroke="#b57a48" stroke-width="2"/>'+
      '<path d="M-33-33H773M-20-20H760M-15-15H755M-7-7H747" stroke="#35170e" stroke-width="2"/><path d="M-5-5H745L740 0H0Z" fill="#28150e"/>';
    const side='<path d="M151 105H589" stroke="'+ink+'" stroke-width="5"/><path d="M151 135H589" stroke="'+ink+'" stroke-width="2.2"/>'+
      [151,589].map(x=>ring(x,120,16,'#f8dca0',ink,2.4)+ring(x,120,12.5,red)).join('')+
      '<g fill="none" stroke="'+ink+'" stroke-width="2.3"><path d="M79 79L235 235M218 207a31 31 0 1 1-11 11"/><path d="M67 67l28 12 -14 2 -2 14Z" fill="'+ink+'"/></g>'+
      ring(22,22,24,'#351e15','#6b3d21',2)+ring(22,23,21,'#120e0c')+'<path d="M4 29A20 20 0 0 0 40 29" fill="none" stroke="#875534" stroke-width="2"/>';
    return '<svg '+box+'><defs>'+ramp('maple',['#e8bb7e','#fae0aa','#efd093','#f9dca0','#e9ba78'])+'</defs>'+
      '<rect width="740" height="740" fill="'+shade('maple')+'"/><g opacity=".077">'+grain+'</g>'+
      repeat(4,rail+'<path d="M0 0H740L731 9H9Z" fill="#5a2a12" opacity=".14"/>'+side)+
      ring(370,370,85,'none',ink,3.8)+ring(370,370,78,'none',red,1.8)+
      repeat(8,'<path d="M370 299L384 338L370 354L356 338Z" fill="'+ink+'"/><path d="M370 303V351L359 337Z" fill="#fbe1ad"/><path d="M384 336L394 314L393 339L379 351Z" fill="'+red+'"/>'+
        ring(396,306,3,ink))+ring(370,370,16,red,ink,2)+'</svg>';
  }
  function defs() {
    return '<defs>'+[['#fffcdd','#ffedbe','#e2b47c','#82502b'],['#514439','#221f1c','#0e0b0b','#120c08'],['#ff7053','#d21d17','#9e1015','#751811'],['#3ea6ab','#176374','#0b3f53','#182b31']].map(([light,face,dark,edge],i)=>{
      const r=i===3?20.5:15.8;
      return ramp(i,[light,face,dark])+'<g id="cr-man'+i+'">'+ring(.6,2.6,r+.9,'#33150350')+ring(0,1.4,r,edge)+
        ring(0,0,r-.5,shade(i),edge,1.3)+ring(0,-.8,r-3,'none',light,1.2)+ring(0,0,r-5,'none',i===3?'#ffe9b7':edge,1.4)+
        (i===3?'<path fill="#fff3c9" d="M0-14L3-4L10-10L4-3L14 0L4 3L10 10L3 4L0 14L-3 4L-10 10L-4 3L-14 0L-4-3L-10-10L-3-4Z"/>'+ring(0,0,3,face):ring(0,-.3,7,face,light,.8))+'</g>';
    }).join('')+'</defs>';
  }
  const coins=b=>b.map(a=>'<use href="#cr-man'+a.k+'" x="'+a.x+'" y="'+a.y+'"/>').join('');
  const sample=C=>board().replace('</svg>',defs()+coins([...C.start().b,C.piece(3,370,C.base(0))])+'</svg>');
  return {box,board,defs,coins,sample,ring};
})();
if(typeof module!=='undefined') module.exports=CarromArt;
 
 
const CarromDay = (() => {
  const layouts = [
    [350,32,-2719,17,1],[302,966,-2541,17,3],[494,-1220,-2430,9,0],[266,1048,-2509,5,2],
    [316,509,-2671,9,1],[330,655,-2639,3,2],[273,1243,-2418,5,0],[367,-258,-2707,17,3],
    [386,-291,-2703,15,1],[235,1083,-2494,3,2],[437,-754,-2612,5,3],[531,-1433,-2311,15,1],
    [507,-1228,-2426,15,1],[471,-927,-2556,15,1],[251,1148,-2465,15,1],[373,219,-2710,3,1],
    [267,1325,-2374,5,0],[322,761,-2610,15,1],[390,-140,-2715,9,0],[316,747,-2614,5,0],
    [190,1405,-2328,3,0],[188,1814,-2025,5,2],[463,-857,-2581,15,1],[291,868,-2577,17,1],
    [274,1202,-2439,11,3],[221,1172,-2454,3,2],[320,372,-2693,5,0],[425,-808,-2596,9,0],
    [433,-564,-2660,5,3],[354,135,-2716,17,3],[355,158,-2714,17,3],[286,951,-2547,17,1],
    [454,-946,-2549,5,3],[552,-1763,-2070,15,1],[506,-1546,-2237,3,3],[552,-1780,-2056,15,1],
    [459,-670,-2635,15,1],[442,-789,-2602,5,2],[454,-764,-2609,15,1],[481,-1185,-2447,17,1],
    [404,-96,-2717,5,3],[196,1689,-2131,11,1],[371,-245,-2708,3,3],[213,1711,-2113,17,1],
    [435,-658,-2638,5,3],[552,-1463,-2292,5,0],[522,-1212,-2434,16,1],[548,-1634,-2174,15,1],
    [288,954,-2546,17,1],[206,1323,-2375,5,0],[312,857,-2581,5,2],[248,1455,-2297,3,2],
    [462,-1014,-2523,5,3],[188,1581,-2212,5,0],[291,948,-2549,15,1],[426,-367,-2694,15,1],
    [331,333,-2699,15,1],[488,-1075,-2498,15,1],[188,1845,-1998,5,2],[273,819,-2593,5,0],
    [194,1624,-2181,3,2],[504,-1072,-2499,17,1],[216,1651,-2160,5,0],[211,1695,-2126,5,0],
    [528,-1692,-2128,3,2],[322,642,-2642,16,1],[319,437,-2684,5,0],[533,-1552,-2233,15,1],
    [191,1813,-2026,11,3],[253,1101,-2486,3,2],[479,-1071,-2499,15,1],[223,1476,-2284,5,2],
    [525,-1443,-2304,15,1],[340,133,-2716,17,1],[449,-959,-2544,3,3],[355,279,-2705,3,2],
    [294,636,-2643,5,2],[359,37,-2719,3,2],[202,1275,-2402,4,0],[200,1459,-2295,5,0],
    [431,-755,-2612,3,2],[277,1198,-2441,5,0],[239,1462,-2292,15,1],[303,597,-2653,5,0],
    [509,-1481,-2280,17,1],[382,189,-2712,5,3],[188,1583,-2211,17,3],[199,1780,-2055,5,2],
    [243,1260,-2409,5,2],[206,1385,-2340,5,0],[483,-1062,-2503,15,1],[509,-1131,-2473,15,1],
    [533,-1280,-2399,15,1],[361,156,-2715,3,2],[254,1400,-2331,17,3],[473,-927,-2556,15,1],
    [268,871,-2576,3,2],[314,756,-2612,16,1],[347,7,-2719,9,1],[211,1540,-2241,3,2],
    [309,727,-2620,17,1],[381,-401,-2689,3,2],[275,1182,-2449,15,1],[280,681,-2632,3,2],
    [211,1287,-2395,15,1],[397,-510,-2671,5,2],[337,319,-2700,5,0],[336,154,-2715,11,2],
    [535,-1709,-2114,3,2],[459,-1023,-2519,5,2],[247,1445,-2303,17,1],[358,371,-2694,9,0],
    [465,-840,-2586,15,1],[393,-467,-2679,5,2],[295,881,-2572,17,1],[351,-2,-2719,17,1],
    [212,1708,-2115,15,1],[250,1115,-2480,3,2],[399,-230,-2709,9,0],[453,-588,-2655,15,1],
    [543,-1728,-2099,17,1],[265,809,-2596,5,0],[285,1000,-2529,15,1],[476,-759,-2611,17,1],
    [195,1714,-2111,5,2],[278,991,-2532,5,2],[328,343,-2697,3,0],[214,1500,-2268,3,2]
  ];
  function open(C,index) {
    const [x,u,v,id,h]=layouts[index];
    const s=C.start(2,[0,0],[],3);
    C.play(s,[x,u,v]);
    const target=s.b[id];
    target.id=id;
    return {s,id,h,origin:[target.x,target.y]};
  }
  function reason(C,{s,h,id},struck) {
    if(s.last.some(a=>a.k===3)) return 'scratch';
    if(s.note==='redBack') return 'earlyRed';
    if(s.note==='foul' || s.over && s.log.at(-1).w!==0) return 'foul';
    const coin=s.last.find(a=>a.id===id);
    if(!coin) return struck?'shortShot':'noContact';
    return C.holes.indexOf(coin.h)===h?'onTarget':'wrongPocket';
  }
  function shoot(C,day,move,frame) {
    const path=[], coin=[];
     
    const trace=a=>{
      if(a.k===3) path.push([a.x,a.y]);
      if(a.id===day.id) coin.push([a.x,a.y]);
    };
    if(!C.play(day.s,move,frame,trace)) return;
    const struck=coin.length>1;
    return {path,coin:struck?coin:[],reason:reason(C,day,struck)};
  }
  return {open,shoot,reason,length:layouts.length};
})();
if(typeof module!=='undefined') module.exports=CarromDay;
(() => {
  const C=Carrom, A=CarromArt, $=id=>document.getElementById(id);
  const {t:T,options:[mode]}=JSON.parse($('cfg').textContent);
  const board=$('board'), wood=$('cr-wood'), guide=$('cr-guide'), pieces=$('cr-pieces'), tip=$('cr-tip');
  const next=$('cr-next'), key='solicards-carrom-'+Soli.edition;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)'), rules={family:0};
  const day=$('day'), rails=$('cr-rails'), trace=$('cr-trace');
  const rotate=document.createElement('button');
  rotate.id='cr-rotate'; rotate.textContent='↻'; rotate.hidden=true;
  rotate.title=T.rotate; rotate.setAttribute('aria-label',T.rotate);
  next.after(rotate);
  let daily, saving=false, first, toss;
  const pairs=()=>!daily && s.mode>=2;
  const player=p=>T.player.replace('{}',p+1);
  const names=p=>pairs()?T.teams[p]:Friends.active?Friends.name(p):p?T.cpu:T.you;
  const mine=()=>Friends.active?Friends.mine:!s.turn;
  let s, moves=[], x, aim, drag, due, view=0, offset=0, timer, film, roomPly=-1, closed=false;
   
  function restore(v) {
    if(![0,1,2,3].includes(v?.family) || !Number.isInteger(v.toss) || v.toss<0 ||
        v.toss>(v.family>=2?63:1) || v.family>=2 && ![0,1,2,3].includes(v.first) || ![0,1,2,3].includes(v.level) ||
        !Array.isArray(v.moves) || v.moves.length>4096) return;
    const game=C.start(v.family,[0,0],[],v.first??0,v.toss);
    if(v.moves.every(m=>C.play(game,m))) return game;
  }
  Soli.store.register(key,v=>!!restore(v));
  function save() {
    if(!daily && !Friends.active) Soli.store.setItem(key,JSON.stringify({family:s.mode,first,toss,moves,level:+$('opt').value}));
  }
  const score=s=>s.score.join(' : ');
  function report(s) {
    const row=(name,a,b)=>'<tr><th>'+name+'</th><td>'+a+'</td><td>'+b+'</td></tr>';
    const line=s.mode===3?T.gamesWon+' · '+s.games.join(' : '):(s.family && s.over?T.clearBoard:T.sum)+' · '+score(s);
    const breakdown=v=>{
      const terms=[Math.max(v.men,+!v.queen),v.queen,v.extra].filter(Boolean);
      return terms.length>1 && terms.reduce((a,b)=>a+b)===v.points ? terms.join(' + ')+' = '+v.points : v.points;
    };
    const rows=s.family?[T.whiteCoin,T.blackCoin,T.queen,T.scratch].map((t,i)=>row(t,s.tally[0][i],s.tally[1][i])):
      s.log.map((a,i)=>row(i+1,a.w?'0':breakdown(a),a.w?breakdown(a):'0'));
    const capped=!s.family && s.log.reduce((n,r)=>n+r.points,0)>s.score[0]+s.score[1];
    const table='<table>'+(capped?'<caption>'+T.targetPoints+'</caption>':'')+'<thead>'+row(s.family?T.points:T.boardNo,names(0),names(1))+'</thead><tbody>'+rows.join('')+
      '</tbody><tfoot>'+row(T.sum,...s.score)+'</tfoot></table>';
    const previous=s.history.map((g,i)=>row(T.gameNo+' '+(i+1),...g.score)).join('');
    return {line,table:previous?'<table><thead>'+row(T.gameNo,names(0),names(1))+'</thead><tbody>'+previous+row(T.gameNo+' '+(s.history.length+1),...s.score)+'</tbody></table>'+table:table};
  }
  function scores() {
    board.dataset.daily=daily?'yes':'no';
    board.dataset.pairs=pairs()?'yes':'no';
    rotate.hidden=!pairs();
    if(daily) {
      Soli.write($('cr-board'),daily.practice?T.practice:T.firstShot);
      return;
    }
    const games=s.mode===3?T.gamesWon+' '+s.games.join(' : '):'';
    Soli.write($('cr-board'),s.family?T.familyMode:s.log.length===8 && !s.over?T.extraBoard:T.boardNo+' '+(s.log.length+!s.over));
    if(games) $('cr-board').append(Object.assign(document.createElement('small'),{textContent:games}));
    board.querySelectorAll('.cr-seat').forEach((el,p)=>{
      const colour=p^s.white, coin=el.firstChild;
      coin.hidden=!!s.family;
      coin.dataset.colour=colour;
      coin.title=colour?T.blackCoin:T.whiteCoin;
      el.classList.toggle('cr-active',s.over?(s.winner??s.log.at(-1)?.w)===p:(s.turn&1)===p);
      el.classList.toggle('cr-red',s.red===p);
      Soli.write(el.children[1],names(p));
      Soli.write(el.lastChild,String(s.score[p]));
      el.setAttribute('aria-label',[names(p),!s.family&&coin.title,T.points+' '+s.score[p],s.red===p&&T.queen].filter(Boolean).join(', '));
    });
    const log=$('cr-log');
    log.replaceChildren();
    if(s.log.length) {
      const row=(label,list)=>'<tr><th>'+label+'</th>'+list.map(v=>'<td>'+v+'</td>').join('')+'</tr>';
      log.innerHTML='<table>'+row(T.boardNo,s.log.map((_,i)=>i+1))+[0,1].map(p=>row(names(p),s.log.map(v=>v.w===p?v.points:'·'))).join('')+'</table>';
    }
  }
  const line=(x,y,X,Y,colour,width,extra='')=>'<path d="M'+x+' '+y+' L'+X+' '+Y+'" fill="none" stroke="'+colour+'" stroke-width="'+width+'" '+extra+'/>';
  function edges() {
    rails.innerHTML=pairs()?Array.from({length:4},(_,p)=>{
      const active=!s.over && p===s.turn, n=C.side(s,p), k=(p&1)^s.white;
      const fill=active?'#ffe19f':'#532b17', ink=active?'#33190f':'#fff3d4';
      return '<g transform="rotate('+(-90*n)+' 370 370)" data-seat="'+p+'">'+
        '<rect x="320" y="741" width="100" height="35" rx="8" fill="'+fill+'"/>'+
        A.ring(348,758,12,k?'#201711':'#fff2cd','#b78551',2)+
        '<text x="390" y="758" text-anchor="middle" dominant-baseline="central" font-size="31" font-weight="700" fill="'+ink+'" transform="rotate('+90*(n-view)+' 390 758)">'+(p+1)+'</text></g>';
    }).join(''):'';
  }
  rotate.onclick=()=>{
    if(film || drag) return;
    offset=(offset+1)%4; view=(view+1)%4; wood.style.rotate=view*90+'deg'; edges();
  };
  function targetMarks() {
    const target=s.b.find(a=>a.id===daily.id);
    const [a,b]=daily.result && target?[target.x,target.y]:daily.origin, [x,y]=C.holes[daily.h];
    const ring=(x,y,r)=>A.ring(x,y,r,'none','#fff9de',10)+A.ring(x,y,r,'none','#006273',6);
    return ring(a,b,24)+ring(x,y,30);
  }
  function paths() {
    if(pairs() && !s.over && !s.place.length && !closed) {
      return '<path transform="rotate('+(-90*C.side(s))+' 370 370)" d="M151 640H589" stroke="#156677" stroke-width="6" stroke-linecap="round"/>';
    }
    if(!daily?.result) {
      const m=moves.at(-1);
      if (daily || Friends.active || !s.shots || m?.length!==3 || pairs()) return '';
      const [x,u,v]=m, y=C.base(s.lastTurn), scale=92/Math.max(1,Math.hypot(u,v));
      const shot='<path d="M'+x+' '+y+'l'+u*scale+' '+v*scale+'"/>';
      const path=shot+A.ring(x,y,22)+(s.last||[]).map(({h})=>A.ring(...h,30)).join('');
      return '<g class="move-paper"><g>'+path+'</g><g>'+path+'</g></g>';
    }
    const path=(points,ink)=>points.length?'<polyline points="'+points.map(p=>p.join(',')).join(' ')+'" fill="none" stroke="'+ink+'" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>':'';
    const {path:shot,coin}=daily.result;
    const [x,y]=shot.at(-1);
    return path(shot,'#08616e')+path(coin,'#a82614')+A.ring(...shot[0],17,'none','#08616e',4)+A.ring(x,y,7,'#08616e');
  }
  function draw() {
    const local=C.local(s), y=C.base(local.turn), placing=s.place.length, active=!s.over && !closed && !daily?.result;
    const n=s.mode>=2?C.side(s):0;
    const [a,b]=C.rotate(x,y,-n);
    trace.innerHTML=paths();
    pieces.innerHTML=A.coins(s.b)+(active && !placing && x!=null?A.coins([C.piece(3,a,b)]):'');
    let marks='';
    if(daily?.result) {
      marks=targetMarks();
    } else if(!active) {
      for(const {h} of s.last||[]) marks+=A.ring(...h,29,'none','#fff6cf',5);
    } else if(placing) {
      marks=A.ring(370,370,85,'none','#10636b',5)+A.ring(370,370,16,'none','#10636b',3);
      if(due) marks+=A.coins([C.piece(s.place[0]^s.white,...due)]);
    } else if(aim) {
      const [,u,v]=aim, power=Math.hypot(u,v), dx=u/power, dy=v/power;
      let d=Math.min(C.range(power),(dx<0?21-x:719-x)/dx || Infinity,(dy<0?21-y:719-y)/dy || Infinity);
      let target;
      for(const a of local.b) {
        const along=(a.x-x)*dx+(a.y-y)*dy, cross=(a.x-x)*dy-(a.y-y)*dx;
        const contact=along-Math.sqrt((C.striker+C.radius)**2-cross**2);
        if(contact>=0 && contact<d) { d=contact; target=a; }
      }
      const X=x+d*dx,Y=y+d*dy;
      if(d>22) marks=line(x+22*dx,y+22*dy,X,Y,'#13505d',5,'stroke-dasharray="10 8"');
      marks+=A.ring(X,Y,20,'#fff7dd55','#13505d',3);
      if(target) marks+=line(target.x,target.y,target.x+2.2*(target.x-X),target.y+2.2*(target.y-Y),'#13505d',4);
      const n=88*power/C.max;
      marks+=line(x-24*dx,y-24*dy,x-(n+24)*dx,y-(n+24)*dy,'#a22714',10,'stroke-linecap="round"');
    }
    if(aim && active && !placing && n) marks='<g transform="rotate('+(-90*n)+' 370 370)">'+marks+'</g>';
    guide.innerHTML=(daily && !daily.result?targetMarks():'')+marks;
  }
  function message() {
    if(daily) return daily.result?T[daily.result.reason]:T.goal;
    if(s.over) {
      if(s.family) return s.winner<0?T.draw:T.boardWin+' · '+names(s.winner);
      const r=s.log.at(-1);
      const why=r.why==='cleared'?T.cleared.replace('{}',r.w^s.white?T.blackCoin:T.whiteCoin):
        r.why==='both' && s.last.some(a=>a.k===3)?T.bothScratch:
        r.why==='both' && s.b.some(a=>a.k===2)?T.stillOpen:T[r.why];
      const team=p=>names(p).replaceAll(' ','\u00a0');
      let outcome='';
       
      if(pairs() && (s.gameOver || s.winner!=null)) {
        const w=+(s.score[1]>s.score[0]);
        const reason=s.log.length>8?T.winTie:s.score[w]===25?T.win25:T.winEight;
        outcome='\n'+reason.replace('{}',team(w));
      }
      return T.boardWin+' · '+team(r.w)+' · +'+r.points+'\n'+why+
        (r.queen?' · '+T.queen+'\u00a0+3':'')+(r.extra?' · '+T.due+'\u00a0+'+r.extra:'')+outcome;
    }
    const note=s.note?T[s.note]:'';
    const action=s.place.length?T.returnCoin:s.cover?T.cover:s.due[s.turn&1]?T.due+' '+s.due[s.turn&1]:'';
    if(pairs() && !closed) {
      if(Friends.active && !Friends.started) return T.pairs;
      const toss=!s.shots && (!s.log.length && !s.history.length || s.log.length===8);
      const who=!Friends.active && s.turn===0?T.you+' (1)':player(s.turn);
      const again=s.shots && s.turn===s.lastTurn && !s.place.length && !s.cover;
      const turn=(toss?T.toss:s.attempt>=0?T.breaks:again?T.againTurn:T.turnSeat)+' · '+who;
      if(s.place.length && !mine()) return turn+'\n'+T.placing;
      if(!mine() && s.cover) return turn+'\n'+T.covering;
      if(s.note==='redBack' && s.last.some(a=>a.k===2) && !s.place.length) {
        const team=s.lastTurn&1;
        return turn+'\n'+T.redBack+' · '+(s.due[team]?T.payFirst:T.startRed);
      }
      const hint=mine()?T.aim:Friends.active?T.pairs:T.partner;
      return turn+'\n'+([note,action].filter(Boolean).join(' · ') || hint);
    }
    if(closed) return '';
    if(s.place.length && !mine()) return T.otherPlaces;
    if(!mine()) return [note,Friends.active && !Friends.started?T.wait:T.otherTurn].filter(Boolean).join(' · ');
    return [note,action].filter(Boolean).join(' · ') || (s.shots?T.turn:T.aim);
  }
  function render() {
    if(day) day.hidden=Friends.active || !!daily;
    if(daily) {
      board.dataset.turn=daily.result?'end':'me';
      wood.tabIndex=daily.result?-1:0;
      aim=drag=due=null; x=C.position(s,370);
      scores(); edges(); draw(); Soli.write(tip,message());
      next.hidden=!daily.result; Soli.write(next,T.tryShot);
      return;
    }
    const active=mine() && !s.over && !closed;
    board.dataset.turn=closed || s.winner!=null?'end':s.over?'next':active?'me':'cpu';
    $('hint').disabled=!active;
    Computer.free(!Friends.active && (active || s.over || s.winner!=null),!Friends.active && active);
    if(!s.over) view=((Friends.active?C.side(s,Friends.facing()):0)+offset)%4;
    wood.style.rotate=view*90+'deg';
    edges();
    wood.tabIndex=active?0:-1;
    aim=drag=due=null; x=C.position(s,370);
    scores(); draw();
    Soli.write(tip,message());
    next.hidden=closed || s.winner!=null || !(s.over && (!Friends.active || mine()) || active && (s.place.length?s.canWaive:x==null));
    Soli.write(next,s.gameOver?T.nextGame:s.over?T.againBoard:s.place.length?T.waive:T.blocked);
     
     
    if(pairs() && s.winner==null && (!s.shots || s.over)) requestAnimationFrame(()=>{
      const r=wood.getBoundingClientRect();
      if(r.bottom>0 && r.top<innerHeight) Soli.show(true);
    });
    if(Friends.active) return;
    save();
    if(s.winner!=null) {
      const {line,table}=report(s);
      $('endb').innerHTML=table;
      Soli.write($('endh'),s.winner<0?T.draw:s.winner?T.lost:T.won);
      Soli.write($('endgo'),T.again);
      EndShow.review(T,line,{won:s.winner===0});
    } else if(!s.over && s.turn) {
      timer=setTimeout(()=>{
        const m=C.choose(s,+$('opt').value);
        if(m.length===3) { x=m[0]; aim=m; }
        else if(m.length) due=m;
        draw();
        timer=setTimeout(()=>play(m),Computer.delay(610));
      },Computer.delay(740));
    }
  }

   
   
  function stop() {
    clearTimeout(timer); rotate.disabled=false;
    if(film) { cancelAnimationFrame(film.id); film.done(); film=null; }
    drag=null;
  }
  function roll(m,remote) {
    stop();
    const frames=[];
    const frame=reduced.matches?null:(b,pots)=>{
      let frame=A.coins(b);
      for(const a of pots) {
        const age=frames.length-a.step;
        if(age<7) frame+=A.ring(...a.h,18-age*2,['#ffedbe','#221f1c','#c22013','#176374'][a.k]);
      }
      frames.push(frame);
    };
    if(daily) daily.result=CarromDay.shoot(C,daily,m,frame);
    else C.play(s,m,frame);
    if(!remote && !daily) { moves.push(m); save(); }
    const settle=()=>{ rotate.disabled=false; if(remote) s=remote; render(); };
    if(!frames.length) { settle(); return; }
    guide.innerHTML=daily?targetMarks():'';
    rotate.disabled=true; $('hint').disabled=true; board.dataset.turn='rolling';
    Soli.write(tip,daily?T.daily:T.move+' '+s.shots);
    return new Promise(done=>{
      const start=performance.now();
      function tick(now) {
        const i=Math.max(0,Math.floor((now-start)*.06));
        if(i>=frames.length) { film=null; settle(); done(); }
        else { pieces.innerHTML=frames[i]; film.id=requestAnimationFrame(tick); }
      }
      film={done,id:requestAnimationFrame(tick)};
    });
  }
  function play(m) {
    if(film || saving || daily?.result || !C.legal(s,m)) return;
    if(daily) return attempt(m);
    if(mine()) Soli.played();
    if(!Friends.play(m)) roll(m);
  }
  next.onclick=()=>daily?openShot(true):play([]);
  const ready=()=>s && !film && !saving && !daily?.result && !closed && mine() && !s.over && (s.place.length || x!=null);
  function point(e) {
    const r=wood.getBoundingClientRect();
    const coord=n=>n*816/r.width-38;
    const n=s.mode>=2 && !s.place.length?C.side(s):0;
    return C.rotate(coord(e.clientX-r.left),coord(e.clientY-r.top),n-view);
  }
  function place(a,b) {
    const p=C.spot(s.b,a,b);
    if(p) due=[p.x,p.y];
    draw();
  }
  wood.onpointerdown=e=>{
    if(!ready() || drag || e.button!==0 || !e.isPrimary) return;
    const [a,b]=point(e);
    const suggested=aim && Math.abs(a-x)<=31 ? aim : null;
    if(s.place.length) {
      if(Math.hypot(a-370,b-370)>105) return;
      place(a,b);
    } else {
      if(Math.abs(b-C.base(s.mode>=2?0:s.turn))>55) return;
      if(Math.abs(a-x)>31) x=C.position(s,a);
      aim=null; draw();
    }
    wood.setPointerCapture(e.pointerId);
    drag={a,b,id:e.pointerId,suggested};
  };
  function showPower() {
    const power=Math.round(100*Math.hypot(aim[1],aim[2])/C.max);
    const label=pairs()?player(s.turn)+(s.cover?' · '+T.cover:''):daily?T.goal:'';
    Soli.write(tip,(label?label+'\n':'')+(drag?T.shoot+' · ':'')+T.force+' '+power+'%');
  }
  wood.onpointermove=e=>{
    if(!drag || drag.id!==e.pointerId) return;
    const [a,b]=point(e);
    if(s.place.length) return place(a,b);
    const u=drag.a-a,v=drag.b-b,d=Math.hypot(u,v);
    const pull=d>(e.pointerType==='touch'?Math.max(12,9*816/wood.getBoundingClientRect().width):12);
    if(pull) drag.suggested=null;
    aim=pull?C.shot(x,Math.atan2(v,u),(d-6)*C.max/151):null;
    if(aim) showPower(); else Soli.write(tip,message());
    draw();
  };
  wood.onpointerup=e=>{
    if(!drag || drag.id!==e.pointerId) return;
    wood.onpointermove(e);
    aim || (aim = drag.suggested);
     
     
    if(!aim && !s.place.length) {
      x=C.position(s,drag.a);
      draw();
    }
    drag=null;
    if(aim || due) play(aim||due);
  };
  wood.onpointercancel=e=>{ if(e && drag?.id!==e.pointerId) return; drag=aim=due=null; draw(); Soli.write(tip,message()); };
  wood.onkeydown=e=>{
    if(!ready() || !['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter','Escape',' '].includes(e.key)) return;
    e.preventDefault();
    const h=(+(e.key==='ArrowRight')-(e.key==='ArrowLeft'))*(s.mode<2 && view===2?-1:1);
    const v=+(e.key==='ArrowUp')-(e.key==='ArrowDown');
    if(e.key==='Escape') return wood.onpointercancel();
    if(s.place.length) {
      const [a,b]=due||[370,370];
      const [dx,dy]=C.rotate(h*10,-v*10,s.mode>=2?-view:0,0);
      place(a+dx,b+dy*(s.mode<2 && view===2?-1:1));
      if(!h && !v) play(due);
      return;
    }
    if(!h && !v && aim) { if(!e.repeat) play(aim); return; }
    const top=s.mode<2 && s.turn;
    const angle=aim?Math.atan2(aim[2],aim[1]):top?Math.PI/2:-Math.PI/2;
    const power=aim?Math.hypot(aim[1],aim[2]):1850;
    if(h && !e.shiftKey) {
      for(let i=8;i<480;i++) if(C.free(s,x+h*i)) { x+=h*i; break; }
    }
    aim=C.shot(x,angle+(e.shiftKey?h*.008*(top?-1:1):0),power+v*80);
    draw(); showPower();
  };
  $('hint').onclick=()=>{
    if(!ready()) return;
    const m=C.choose(s,3);
    if(m.length===3) { x=m[0]; aim=m; Soli.speak(s.cover?T.cover:T.hintShot); }
    else { due=m; Soli.speak(T.returnCoin); }
    draw(); wood.focus({preventScroll:true});
  };
  function fresh(family=rules.family) {
    stop(); EndShow.reset(); Computer.reset(); Computer.forget();
    moves=[]; offset=0; rules.family=family;
    first=family>=2?Math.floor(Math.random()*4):0;
    toss=Math.floor(Math.random()*(family>=2?64:2));
    s=C.start(family,[0,0],[],first,toss); render();
  }
  const restart=family=>moves.length && s.winner==null ?
    Soli.confirmNew(T,()=>fresh(family),mode.names[family]) : fresh(family);
  $('new').onclick=()=>restart(rules.family);
  $('endgo').onclick=()=>fresh();
  $('opt').onchange=save;
  const panel=$('rulesBox');
  $('rules').onclick=()=>{
    panel.innerHTML='<h2>'+T.rules+'</h2><label class="opt">'+mode.label+'<select id="cr-mode">'+
      mode.names.map((n,i)=>'<option value="'+i+'">'+n+'</option>').join('')+'</select></label><p class="note">'+T.modeNote+'</p><button class="done">'+T.done+'</button>';
    $('cr-mode').value=rules.family;
    $('cr-mode').onchange=e=>{ panel.close(); restart(+e.target.value); };
    panel.querySelector('.done').onclick=()=>panel.close();
    panel.showModal();
  };
  const sty=$('sty'), look={table:'green'};
  try { Object.assign(look,JSON.parse(Soli.store.getItem('solicards-look'))); } catch {}
  document.documentElement.dataset.table=look.table;
  sty.innerHTML='<div data-row="table">'+['green','blue','wine','night'].map(v=>
    '<button class="sw sw-table" data-k="table" data-v="'+v+'" aria-label="'+T.styles.table+' '+T.styles[v]+'"></button>').join('')+'</div>';
  $('style').onclick=()=>sty.showModal();
  sty.onclick=e=>{
    if(e.target===sty) return sty.close();
    if(!e.target.dataset.v) return;
    document.documentElement.dataset.table=look.table=e.target.dataset.v;
    Soli.store.setItem('solicards-look',JSON.stringify(look));
  };
  let opened=0;
  new MutationObserver(()=>{ if(!$('end').hidden) opened=performance.now(); }).observe($('end'),{attributeFilter:['hidden']});
  $('end').addEventListener('click',e=>{
    if(e.detail && performance.now()-opened<350) { e.preventDefault(); e.stopImmediatePropagation(); }
  },true);
  const linked=new URLSearchParams(location.search).has('daily');
  const challenge=day && Soli.challenge(T,null,()=>({started:!!daily?.result,resume:back}));
  function back() { location.assign(location.pathname); }
  if(day) day.onclick=()=>location.assign(Soli.dailyQuery(Soli.dealDate()));
  function openShot(practice=false) {
    const date=daily?.date || Soli.dealDate(), index=Soli.dayIndex(date,CarromDay.length);
    const key='solicards-daily-carrom-shot-'+date;
    daily={...CarromDay.open(C,index),date,key,practice};
    s=daily.s;
    if(!practice) {
      const opening=structuredClone(s);
      Soli.store.register(key,v=>v?.day===date && v.move?.length===3 && C.legal(opening,v.move));
      const saved=JSON.parse(Soli.store.getItem(key));
      if(saved) daily.result=CarromDay.shoot(C,daily,saved.move);
      challenge(date);
      for(const id of ['opt','rules','hint','play-friend']) if($(id)) $(id).hidden=true;
      $('new').onclick=back; Soli.write($('new'),T.backGame);
    }
    render();
  }
  function attempt(m) {
    saving=true;
    const claim=()=>{
      if(!daily.practice && !Soli.store.getItem(daily.key)) {
         
        if (Soli.store.setItem(daily.key,JSON.stringify({day:daily.date,move:m}))!==false) Soli.finish('carrom',daily.date);
      } else daily.practice=true;
      saving=false;
      Soli.played(); roll(m);
    };
    if(navigator.locks && !daily.practice) navigator.locks.request(daily.key,claim).catch(()=>{ if(saving) claim(); });
    else claim();
  }
   
  Computer.undo(()=>({family:s.mode,first,toss,moves,level:2}),was=>{
    stop(); EndShow.reset(); $('end').hidden=true; board.closest('.desk').inert=false;
    s=restore(was); moves=was.moves; render();
  });
  Friends.mount(C,rules,(game,r)=>{
    stop();
    closed=r.end!=null;
    if(!r.moves.length) offset=0;
    const animate=roomPly+1===r.moves.length && roomPly>=0 && r.moves.at(-1)?.length===3;
    roomPly=r.moves.length;
    if(animate) return roll(r.moves.at(-1),game);
    s=game; render();
  },()=>'',n=>Array.from({length:n},(_,i)=>player(i)),r=>{
    if(r.options.players!==4) return;
    if(r.end>=0) return T.pairWin.replace('{}',T.teams[r.end]);
    if(r.end==null && s.over) return T.nextBreak.replace('{}',player(r.turn));
  },report);
  Friends.solo(()=>{
    if(day && linked) return openShot();
    const v=JSON.parse(Soli.store.getItem(key));
    s=restore(v);
    Soli.round?.(s && v.moves.length);
    $('opt').value=s?Math.max(1,v.level):2;
    if(!s) return fresh();
    moves=v.moves; rules.family=s.mode; first=v.first??0; toss=v.toss; render();
  });
})();
