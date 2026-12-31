 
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
 
 
 
var Checkers = (() => {
  const sets = {
    ru:{ back:true, fly:true, crown:true, quiet:15 },
    en:{ first:-1, quiet:40 },
    pl:{ back:true, fly:true, most:true, quiet:15 },
    it:{ flip:true, most:true, italian:true, quality:true, quiet:40 },
    nl:{ n:10, back:true, fly:true, most:true, quiet:25 },
    es:{ flip:true, light:true, fly:true, most:true, quality:true, quiet:20 },
    'pt-PT':{ flip:true, fly:true, most:true, quality:true, quiet:20 },
    pt:{ back:true, fly:true, most:true, quiet:25 },
    tr:{ straight:true, fly:true, most:true, quiet:25 },
    th:{ rows:2, fly:true, immediate:true, remove:true, stopOnCrown:true, quiet:20 },
    de:{ immediate:true, fly:true, quiet:25 },
     
    cs:{ fly:true, kingFirst:true, quietPlies:15 },
    sk:{ fly:true, kingFirst:true, quietPlies:15, rows:2, blockedDraw:true },
    he:{ back:true, fly:true, stopOnCrown:true, quiet:15 },
    'he-most':{ back:true, fly:true, most:true, quiet:15 },
    sr:{ singleKing:true, quiet:25 },
    hr:{ first:-1, fly:true, continueKing:true, quiet:25 },
    no:{ back:true, fly:true, quiet:25 },
    ro:{ fly:true, quiet:25 }
  };
  Object.assign(sets,{
    uk:sets.ru, fr:sets.nl, lt:sets.ru, lv:sets.ru, et:sets.ru,
    ja:sets.en, vi:sets.en, ko:sets.en, fi:sets.en, sv:sets.ru,
    da:sets.de, el:sets.de, bg:sets.cs, hu:sets.ro
  });
   
  const other = {sk:'cs',fi:'ro',sv:'en',he:'he-most',ro:'no',hu:'no',bg:'ru',hr:'ru',sr:'ru'};
  const board = (lang,big) => big===2 ? other[lang] || lang : big ? 'nl' : lang;
  for (const [id,r] of Object.entries(sets)) {
    if (r.strength) continue;
    const n = r.n || (r.n = 8);
    r.first || (r.first = 1);
     
    const own = 'checkers-'+id;
    r.strength = Levels.mix[own] ? own : 'checkers-'+(r.straight ? 'tr' : n>8 ? 'nl' : r.fly ? 'ru' : 'en');
    const dirs = r.straight ? [[-1,0],[0,-1],[0,1],[1,0]] : [[-1,-1],[-1,1],[1,-1],[1,1]];
    r.next = dirs.map(([dy,dx]) => Array.from({length:n*n},(_,i) => {
      const y = Math.floor(i/n)+dy, x = i%n+dx;
      return x<0 || y<0 || x>=n || y>=n ? -1 : y*n+x;
    }));
    r.cells = r.next[0].map((_,i) => i).filter(i => r.straight || (i%n+Math.floor(i/n))%2 !== +!!r.flip);
  }
  function start(id,twenty=true) {
    const { n, first:turn, cells, straight, rows=n/2-1 } = sets[id], b = Array(n*n).fill(0);
    for (const i of cells) {
      const y = Math.floor(i/n);
      if (!straight || y && y<n-1) b[i] = y<rows ? -1 : y>=n-rows ? 1 : 0;
    }
    const s = { id,b,turn,quiet:0,limit:0,history:[],last:null };
    if (id==='th') s.twenty=twenty;
    return s;
  }
   
   
  function opening(id,seed) {
    let s=start(id);
    for (let i=0;i<6;i++) {
      const ms=moves(s);
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      s=after(s,ms[Math.floor(seed*ms.length/4294967296)]);
    }
    return s;
  }
  const edge = (i,p,n) => p>0 ? i<n : i>=n*(n-1);
  function moves({id,b,turn:p}) {
    const r = sets[id], { n, next } = r, jumps = [], steps = [], path = [], take = [];
    const remove = r.straight || r.remove;
    let best = -1;
    function jump(i,king,prev,kings,first) {
      const fly = king && r.fly;
      const stop = take.length && (king ? r.singleKing : r.stopOnCrown && edge(i,p,n));
      let more = false;
      for (let d=0; !stop && d<4; d++) {
        if (!king && !r.back && (r.straight ? d===(p>0?3:0) : (d<2)!==(p>0))) continue;
        if (remove && prev===3-d) continue;
        const line = next[d];
        let j = line[i];
        if (fly) while (b[j]===0) j = line[j];
        const victim = -p*b[j];
        if (!(victim>0) || !king && r.italian && victim===2 || take.includes(j)) continue;
         
         
        const start = jumps.length;
        let continues = false;
        for (let k=line[j]; b[k]===0; k=line[k]) {
          more = true;
          if (remove) b[j] = 0;
          path.push(k); take.push(j);
          jump(k,king || r.crown && edge(k,p,n),d,kings+victim-1,first || (victim===2 ? take.length : 0));
          take.pop(); path.pop();
          if (remove) b[j] = -p*victim;
          if (!fly || r.immediate) break;
          if (r.crown || r.kingFirst || r.stopOnCrown || r.continueKing) {
            const n = take.length+1;
            if (jumps.at(-1).take.length>n) {
              if (!continues) while (jumps[start].take.length===n) jumps.splice(start,1);
              continues = true;
            } else if (continues) jumps.pop();
          }
        }
      }
      if (more || !take.length) return;
       
      let rank = r.most ? take.length*10000 : 0;
      if (r.quality) rank += kings*100 + (r.italian ? (king ? 5000 : 0)-first : 0);
      if (rank<best) return;
      if (rank>best) { best = rank; jumps.length = 0; }
      jumps.push({path:path.slice(),take:take.slice(),piece:p*(king || edge(i,p,n) ? 2 : 1)});
    }
    for (const i of r.cells) {
      if (b[i]*p<=0) continue;
      const king = b[i]===2*p;
      b[i] = 0; path.push(i);
      jump(i,king,-1,0,0);
      path.pop(); b[i] = king ? 2*p : p;
      if (jumps.length) continue;
      for (let d=0; d<4; d++) {
        if (!king && (r.straight ? d===(p>0?3:0) : (d<2)!==(p>0))) continue;
        const line = next[d];
        for (let j=line[i]; b[j]===0; j=line[j]) {
          steps.push({path:[i,j],take:[],piece:king || edge(j,p,n) ? 2*p : p});
          if (!king || !r.fly) break;
        }
      }
    }
    if (r.kingFirst && jumps.some(m=>b[m.path[0]]===2*p))
      return jumps.filter(m=>b[m.path[0]]===2*p);
    return jumps.length ? jumps : steps;
  }
   
  const key = s => String.fromCharCode(s.turn,...s.b);
  function repeated(s) {
    if (s.history.length<4) return false;
    const k=key(s), i=s.history.indexOf(k);
    return i>=0 && s.history.indexOf(k,i+1)>=0;
  }
  function drawReason(s) {
    if (!moves(s).length) return 'blocked';
    if (!s.draw) return null;
    if (repeated(s)) return 'repeat';
    const r=sets[s.id];
    if (s.lone || r.n===10 && s.b.filter(Boolean).length===2) return 'lone';
    if (s.limit===10 && s.b.filter(Boolean).length===3) return 'fiveMoves';
    if (r.n===10 && s.limit===32 || r.crown && s.limit===15) return 'material';
    return 'quiet';
  }
   
  function escapes(s) {
    const list=moves(s);
    if (list[0]?.take.length) return false;
    return list.some(({path:[from,to],piece})=>{
      const b=s.b.slice();
      b[from]=0; b[to]=piece;
      return !moves({id:s.id,b,turn:-s.turn})[0]?.take.length;
    });
  }
  function after(s,m) {
    const {id,turn:p} = s, b = s.b.slice(), from = m.path[0], capture = m.take.length;
    const king = b[from]===2*p, reversible = !capture && (king || id==='tr' && (from>>3)===(m.path.at(-1)>>3));
    b[from] = 0;
    for (const i of m.take) b[i] = 0;
    b[m.path.at(-1)] = m.piece;
    const t = { id,b,turn:-p,last:m,quiet:reversible ? s.quiet+1 : 0,
      history:reversible ? s.history.concat(key(s)) : [],limit:0 };
    const r = sets[id];
    if (id==='th') {
      t.twenty=s.twenty!==false;
       
      const pieces=b.filter(Boolean);
      if (pieces.some(v=>Math.abs(v)===1)) t.quiet=0;
      t.draw=t.twenty && t.quiet>=2*r.quiet;
      if (pieces.length===2 && pieces.includes(2) && pieces.includes(-2) && escapes(t))
        t.draw=t.lone=true;
    } else t.draw = t.quiet>=(r.quietPlies ?? 2*r.quiet);
    if (repeated(t)) t.draw=true;
     
    if ((id==='es' || id==='pt-PT') && !capture && king) {
      const pieces=r.cells.filter(i=>s.b[i]);
      if (pieces.length===4 && pieces.every(i=>Math.abs(s.b[i])===2)) {
        const strong=pieces.reduce((v,i)=>v+s.b[i],0)/2;
        if (Math.abs(strong)===2 && pieces.some(i=>i%9===0 && s.b[i]===strong)) {
          t.limit=s.limit+1;
          if (t.limit>=24) t.draw=true;
        }
      }
    }
    if (r.crown || r.n===10 || r.straight || id==='pt') {
      let a=0, z=0, aw=0, zw=0;
      for (const i of r.cells) {
        if (b[i]>0) { a++; if (b[i]===2) aw++; }
        if (b[i]<0) { z++; if (b[i]===-2) zw++; }
      }
      if (a===1 && z===1 && (r.straight ? aw || zw : !r.crown && aw && zw) && !moves(t)[0]?.take.length) t.draw = true;
      const strong = z===1 && zw ? 1 : a===1 && aw ? -1 : 0;
      const many = strong>0 ? a : z, kings = strong>0 ? aw : zw;
      if (strong && many===2 && kings && !r.straight) {
        t.limit = capture || !king && m.piece!==p && (p!==strong || kings===1) ? 0 : s.limit+1;
        if (t.limit>=10) t.draw = true;
      } else if (strong && (r.crown ? kings>=3 : r.n===10 && many===3 && kings)) {
        const established = !capture && (king || m.piece===p || p===strong && kings>(r.crown ? 3 : 1));
        t.limit = established ? s.limit + (r.crown ? +(p===strong) : 1) : 0;
        if (t.limit >= (r.crown ? 15 : 32)) t.draw = true;
      }
    }
    return t;
  }
  function result(s,list=moves(s)) {
    if (list.length) return s.draw ? 0 : null;
    return sets[s.id].blockedDraw && s.b.some(v=>v*s.turn>0) ? 0 : -s.turn;
  }
  function value(s,positional) {
    const { n,cells,fly } = sets[s.id];
    let score=0, count=0, balance=0;
    for (const i of cells) {
      const v = s.b[i];
      if (!v) continue;
      const p = v>0 ? 1 : -1, king = v===2*p;
      count++; balance+=p;
      score += p*(king ? (fly ? 290 : 175) : 100);
      if (!positional) continue;
      const x = i%n, y = Math.floor(i/n), advance = p>0 ? n-1-y : y;
      const centre = n-1-Math.abs(x-(n-1)/2)-Math.abs(y-(n-1)/2);
      score += p*(king ? centre*3 : centre + (advance ? advance*advance*.65 : 9));
    }
    return s.turn*(score + (positional ? 65*balance/count : 0));
  }
   
   
  function careless(s,list,rand) {
    const looks = rand()<.5;
    let best = -Infinity, pick;
    for (const m of list) {
      const t = after(s,m), ms = moves(t);
      if (result(t,ms)===s.turn) return m;
      const lost = looks ? 100*Math.max(...ms.map(r => r.take.length)) : 0;
      const v = 60*rand()-value(t,true)-lost;
      if (v>best) { best=v; pick=m; }
    }
    return pick;
  }
   
   
   
   
   
  function choose(s,level,rand=Math.random,positional=true) {
    const list = moves(s);
    if (list.length<2) return list[0];
    const thai = s.id==='th';
    if (thai ? level===0 : level===1) return careless(s,list,rand);
     
     
    if (thai && level===1) positional=false;
    const small = s.b.filter(Boolean).length<=5;
    const wide = level===4 || thai && level===3 && small;
    const end = performance.now()+(wide ? 700 : 80);
    let left = wide ? (small ? 32000 : 7200) : small ? 5000 : 1350;
    const stop = {}, win = 100000;
    function search(t,d,lo,hi,ply) {
      if (--left<0 || !(left%32) && performance.now()>end) throw stop;
      const ms = moves(t);
      const outcome=result(t,ms);
      if (outcome!=null) return outcome ? ply-win : 0;
      if (d<=0 && !ms[0].take.length) return value(t,positional);
      let best = -Infinity;
      for (const m of ms) {
        const v = -search(after(t,m),d-1,-hi,-lo,ply+1);
        if (v>best) best=v;
        if (v>lo) lo=v;
        if (lo>=hi) break;
      }
      return best;
    }
    for (let i=list.length-1;i;i--) {
      const j = Math.floor(rand()*(i+1));
      [list[i],list[j]]=[list[j],list[i]];
    }
    const depth = thai && level===1 ? 1 : thai && level===2 ? 3 : small ? 18 : 8;
    let pick = list[0];
    try {
      for (let d=1;d<=depth;d++) {
        let best = -Infinity, next;
        for (const m of list) {
          const v = -search(after(s,m),d-1,-Infinity,-best,1);
          if (v>best) { best=v; next=m; }
        }
        pick = next;
        if (Math.abs(best)>win-100) break;
        list.splice(list.indexOf(pick),1); list.unshift(pick);
      }
    } catch (e) { if (e!==stop) throw e; }
    return pick;
  }
   
   
  function prepare(s,level,rand=Math.random) {
    level=Levels.gear(sets[s.id].strength,level,rand);
    const list=moves(s);
    if (list.length<2) return {move:list[0]};
    if (level===1) return {move:careless(s,list,rand)};
    return {level,rolls:Array.from({length:list.length-1},()=>rand())};
  }
  function search(s,level,rolls) {
    let i=0;
    return choose(s,level,()=>rolls[i++]);
  }
   
  return { sets,board,start,opening,moves,after,result,drawReason,prepare,search,
    choose:(s,level,rand=Math.random,...a) => choose(s,s.id==='th' ? level : Levels.gear(sets[s.id].strength,level,rand),rand,...a) };
})();
if (typeof module !== 'undefined') module.exports = Checkers;

;(function checkersLanguage(engine, lang) {
  engine.sets[lang] ?? (engine.sets[lang] = lang === 'uz' ? engine.sets.ru : engine.sets.en);
})(Checkers,Soli.edition);
 
 
function boardPress(area, hit, preview, commit) {
  let press;
  function escape(e) { if (e.key === 'Escape') cancel(); }
  function cancel() {
    if (!press) return;
    press = null;
    window.removeEventListener('keydown', escape);
    window.removeEventListener('blur', cancel);
    preview(null);
  }
  area.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return cancel();
    const source = hit(e);
    if (!source || source.disabled) return;
    area.setPointerCapture(e.pointerId);
    press = {id:e.pointerId, source};
    window.addEventListener('keydown', escape);
    window.addEventListener('blur', cancel);
    preview(source);
  });
  area.addEventListener('pointerup', e => {
    if (press?.id !== e.pointerId) return;
    const {source} = press, end = hit(e);
    cancel();
    if (area.contains(source) && !source.disabled) commit(source, end, e);
  });
  area.addEventListener('lostpointercapture', cancel);
  area.addEventListener('pointercancel', cancel);
  area.addEventListener('click', e => {
     
    if (e.detail && e.isTrusted) return;
    const source = e.target.closest('button:enabled');
    if (source) commit(source, source, e);
  });
}
 
 
(() => {
  const $ = id => document.getElementById(id), cfg = JSON.parse($('cfg').textContent), T = cfg.t;
  const lang = Soli.edition, key = 'solicards-checkers-'+lang, board = $('board');
  const read = (k,d) => { try { return JSON.parse(Soli.store.getItem(key+k)) ?? d; } catch { return d; } };
  const write = (k,v) => { try { Soli.store.setItem(key+k,JSON.stringify(v)); } catch {} };
  const day=$('day'), today=day && new URLSearchParams(location.search).has('daily') ? Soli.dealDate() : '';
  const slot=today?'-daily':'', stored=read(slot,{});
  const variants = cfg.options.find(o=>o.id==='variant')?.sets;
  const rules = { first:0,mark:true,big:0,variant:0,...read('-rules',{}) }, saved = today && stored.today!==today ? {} : stored;
  if (lang==='th') rules.twenty ?? (rules.twenty = true);
   
  const kind = () => !rules.big && variants?.[rules.variant] || Checkers.board(lang,rules.big);
  const wins = saved.wins || [0,0];
  let { S,me,mark,path=[] } = saved, level = read('-opt',2), timer, list, winner, hint, plan, hintSearch, keys;
   
  if (S?.id==='es' && S.b.some((v,i)=>v && !Checkers.sets.es.cells.includes(i))) S=null;
  if (S && path.length && !Checkers.moves(S).some(m=>path.every((i,k)=>i===m.path[k]))) path=[];
  const save = () => !Friends.active && write(slot,{S,me,mark,path,wins,today,started});
  let started=!!saved.started;
  Soli.round?.(started);
  const challenge=day && Soli.challenge(T,null,()=>({
    started,resume:read('',{}).S?.last?()=>location.assign(location.pathname):null
  }));
  if (day) {
    day.setAttribute('aria-pressed',String(!!today));
    day.onclick=()=>location.assign(location.pathname+(today===Soli.dealDate()?'':'?daily'));
  }
  const stone = v => v ? '<i class="stone'+(v<0?' dark':'')+(Math.abs(v)===2?' king':'')+'"></i>' : '';
   
  const heaped = (n,man) => n>0 ? '<span class="heaped" aria-hidden="true" style="grid-template-columns:repeat('+(n-1)+',minmax(0,7px)) 14px">'+man.repeat(n)+'</span>' : '';
  const full = () => Checkers.start(S.id).b.filter(v=>v>0).length;
  const routes = () => list.filter(m => path.every((i,k) => i===m.path[k]));
  board.innerHTML = '<div class="players"></div><div class="squares"></div><div class="message" role="status"></div>';
  const grid = board.children[1], score = $('scoreline');
  grid.dir='ltr';
  function drawPath(grid,trail,n,forward=true) {
    const points=trail.map(i=>{
      const k=forward?i:n*n-1-i;
      return [k%n+.5,Math.floor(k/n)+.5];
    }).join(' ');
    const line='<polyline points="'+points+'"/>';
    grid.insertAdjacentHTML('beforeend','<svg class="jump-path" aria-hidden="true" viewBox="0 0 '+n+' '+n+'">'+line+line+'</svg>');
  }
   
  if (lang==='th') {
    const book=document.querySelector('.leaflet .rulebook');
    if (book) {
      const pair=document.createElement('div');
      pair.style.cssText='display:flex;flex-wrap:wrap;justify-content:center;gap:24px;margin:24px auto';
      for (const capture of [false,true]) {
        const from=49, to=capture?21:7;  
        const example=document.createElement('figure');
        example.style.cssText='width:min(100%,224px);margin:0;text-align:center';
        example.innerHTML='<div class="checkers" aria-hidden="true" inert><div class="squares" style="--n:8;width:calc(100% - 16px)"></div></div>'+
          '<figcaption style="margin-top:16px">b2 → '+(capture?'f6':'h8')+'</figcaption>';
        const cells=example.querySelector('.squares');
        cells.innerHTML=Array.from({length:64},(_,i)=>
          '<button disabled class="'+((i%8+(i>>3))%2?'walnut':'maple')+(i===to?' target':'')+'">'+
          stone(i===from?2:capture && i===28?-1:0)+'</button>').join('');
        drawPath(cells,[from,to],8);
        pair.append(example);
      }
      book.after(pair);
    }
  }
  function render() {
    const r = Checkers.sets[S.id], n = r.n, b = S.b.slice(), pos = path.at(-1), chain = path.length>1;
    const mine = S.turn===me && winner==null, taking = list[0]?.take.length, options = routes();
    const starts = new Set(list.map(m=>m.path[0]));
    const only = !path.length && taking && mark && starts.size===1;
    const targets = new Set(options.map(m=>m.path[path.length || 1]));
    const hit = chain ? options[0].take.slice(0,path.length-1) : [];
    if (chain) {
      let v = b[path[0]];
      b[path[0]]=0;
      if (r.straight || r.remove) for (const i of hit) b[i]=0;
      if (r.crown && path.some(i=>Math.floor(i/n)===(S.turn>0?0:n-1))) v=S.turn*2;
      b[pos]=v;
    }
    const side = p => '<span'+(S.id==='th' && winner==null && p===S.turn?' style="color:var(--color-focus)"':'')+'>'+stone(p)+(Friends.active?Friends.name(p):p===me?T.you:T.cpu)+' <b>'+b.filter(v=>v*p>0).length+'</b>'+heaped(full()-b.filter(v=>v*p<0).length,stone(-p))+'</span>';
    board.firstChild.innerHTML = side(me)+side(-me);
    score.innerHTML = Soli.record(T,wins,true);
    board.lastChild.textContent = winner!=null ? '' : !mine ? T.thinking : chain ? T.chain : path.length && hint==null ? T.land : taking && mark ? T.must : Friends.active ? '' : T.turn;
    $('hint').disabled = !mine;
    Computer.free(!Friends.active && (mine || winner!=null),!Friends.active && mine);
    grid.style.setProperty('--n',n);
    grid.classList.toggle('straight',!!r.straight);
    const forward=(Friends.active?Friends.facing():me)>0;
    grid.querySelector('.jump-path')?.remove();
    if (grid.childElementCount!==b.length) grid.replaceChildren();
     
    else for (const cell of grid.querySelectorAll('button:active,button:focus')) cell.replaceWith(document.createElement('button'));
    b.forEach((_,k) => {
      const i = forward ? k : b.length-1-k, v=b[i], x=i%n, y=Math.floor(i/n);
      const start = mine && !chain && starts.has(i), target = mine && (path.length || only) && targets.has(i);
      const marked = mine && (path.length ? i===pos : start);
      const cls = [(x+y+!!r.flip+!!r.light)%2?'walnut':'maple', i===pos?'chosen':'',
        marked && (!taking || mark) ? taking && !path.length?'forced':'ready':'',target?'target':'',hint===i?'tip':'',
        !r.remove && hit.includes(i)?'taken':'',S.last?.path.includes(i)?'recent':'',S.last?.take?.includes(i) && !v && !S.last.path.includes(i)?'vacated':''].join(' ');
      const label = String.fromCharCode(97+x)+(n-y)+(v?' '+(Friends.active?Friends.name(Math.sign(v)):v*me>0?T.you:T.cpu)+' '+(Math.abs(v)===2?T.king:T.man):'');
      let cell=grid.children[k];
      if (!cell) { cell=document.createElement('button'); grid.append(cell); }
      if (+cell.dataset.i!==i) cell.dataset.i=i;
      if (cell.className!==cls) cell.className=cls;
      if (cell.getAttribute('aria-label')!==label) cell.setAttribute('aria-label',label);
      if (i===pos) cell.setAttribute('aria-pressed','true');
      else cell.removeAttribute('aria-pressed');
      const disabled=!(start || target);
      if (cell.disabled!==disabled) cell.disabled=disabled;
      if (cell.piece!==v) { cell.piece=v; cell.innerHTML=stone(v); }
    });
    const trail=chain?path:!path.length?S.last?.path:null;
    if(trail?.length>1) drawPath(grid,trail,n,forward);
    board.dataset.turn = mine?'me':winner==null?'cpu':'end';
    board.dataset.step = path.length;
    if(keys && mine && !path.length && document.activeElement===document.body)
      grid.querySelector('button:enabled')?.focus({preventScroll:true});
  }
  function reason() {
    if (winner) return S.b.some(v=>v*S.turn>0) ? T.ending.blocked : T.ending.captured;
    if (S.id==='es' && S.limit===24) return T.forzosa;
    const why=Checkers.drawReason(S);
    return why==='fiveMoves' ? T.fiveMoves : T.ending[why];
  }
  function finish() {
    const end = $('end'), title=winner ? winner===me ? T.won : T.lost : T.draw;
    const detail=reason();
    end.querySelector('.fan').hidden = true;
    $('endh').textContent = title;
    $('endb').innerHTML = (winner ? '<div class="checkers-end">'+stone(winner*2)+'</div>' : '')+
      (detail && !winner ? '<p>'+detail+'</p>' : '')+'<p>'+T.wins+' '+wins[0]+' · '+T.losses+' '+wins[1]+'</p>';
    $('endgo').textContent = T.again;
    EndShow.review(T,[title,detail].filter(Boolean).join(' · '),{won:winner===me});
  }
  function search(level) {
    const id = ['en','ru'].find(k=>Checkers.sets[k]===Checkers.sets[S.id]);
    const state = id ? {...S,id} : S;
    const job = Checkers.prepare(state,level);
    return job.move || Computer.reply(Checkers,state,job.level,'search',job.rolls);
  }
  function update(count=false) {
    level=Computer.variant(Checkers.sets[S.id].strength,level);
    clearTimeout(timer); Computer.cancel();
    hintSearch=plan=null; list = Checkers.moves(S); winner = Checkers.result(S,list);
    if (today && winner!=null) {
      Soli.finish('checkers',today);
      challenge(today,true);
    }
    if (count && winner) wins[+(winner!==me)]++;
    save(); render();
    if (winner!=null) timer=setTimeout(finish,650);
    else if (S.turn!==me) timer=Computer.schedule(async () => {
      const position=S, move=await search(level);
      if (S!==position || Friends.active) return;
      const n=Checkers.sets[S.id].n;
      Soli.speak(T.cpu,move.path.map(i=>String.fromCharCode(97+i%n)+(n-Math.floor(i/n))).join(' → '));
      path=[move.path[0]];
      function jump() {
        path.push(move.path[path.length]);
        if (path.length===move.path.length) return play(move);
        render(); timer=setTimeout(jump,Computer.delay(520));
      }
      jump();
    },650);
  }
  function play(m) { if (Friends.play(m.path)) return; if (S.turn===me) { started=true; Soli.played(); } S=Checkers.after(S,m); path=[]; hint=null; update(true); }
  const square=i=>grid.querySelector('[data-i="'+i+'"]');
  function select(i,keyboard) {
    hint=null;
    if (!path.length && square(i).classList.contains('target')) path=[list[0].path[0]];
    if (path.length && routes().some(m=>m.path[path.length]===i)) {
      path.push(i);
      const m=routes()[0];
      if (m.path.length===path.length) return play(m);
    } else path = path[0]===i ? [] : [i];
    save(); render();
    if (keyboard) (path.length?grid.querySelector('.target'):square(i))?.focus({preventScroll:true});
  }
  function preview(source) {
    grid.classList.toggle('aiming',!!source && !source.classList.contains('target'));
    grid.querySelectorAll('.aim,.option').forEach(el=>el.classList.remove('aim','option'));
    if(!source || source.classList.contains('target')) return;
    source.classList.add('aim');
    for(const m of list) if(m.path[0]===+source.dataset.i) square(m.path[1]).classList.add('option');
  }
  boardPress(grid,e=>document.elementFromPoint(e.clientX,e.clientY)?.closest('.squares button'),preview,
    (source,end,e)=>{
      keys=e.type==='click' && !e.detail;
      const i=+source.dataset.i;
      if(source===end) return select(i,keys);
      if(!end || !grid.contains(end) || source.classList.contains('target')) return;
      const to=+end.dataset.i;
      if(list.some(m=>m.path[0]===i && m.path[1]===to)) {
        path=[i];
        select(to,false);
      }
    });
  grid.addEventListener('keydown',e=>{
    if(e.key==='Escape' && path.length===1) select(path[0],true);
  });
  $('hint').onclick = async () => {
    if (!plan) {
       
       
      const position=S, steps=path, length=steps.length;
      const suggestion=await (hintSearch || (hintSearch = search(3)));
      if (S!==position || path!==steps || path.length!==length || plan) return;
      plan=suggestion;
    }
    if (path.length<2) path=[plan.path[0]];
    else if (!path.every((i,k)=>plan.path[k]===i))
      plan=routes().reduce((a,b)=>b.take.length>a.take.length?b:a);
    hint=plan.path[path.length]; save(); render(); Soli.hintFocus(square(hint));
  };
  function fresh() {
    EndShow.reset();
    Computer.reset();
    Computer.forget();
    $('end').hidden=true; board.closest('.desk').inert=false;
    started=false;
    S=today ? Checkers.opening(lang,Soli.dayIndex(today,0x100000000)) : Checkers.start(kind(),rules.twenty);
    me=!today && rules.first?-S.turn:S.turn;
    if (today) challenge(today);
    mark=rules.mark; path=[]; hint=null; update();
  }
  const sure = document.createElement('dialog');
  sure.className='sure'; sure.setAttribute('aria-label',T.sure);
  sure.innerHTML='<p>'+T.sure+'</p><div><button>'+T.keep+'</button><button class="go">'+T.neu+'</button></div>';
  document.body.append(sure);
  sure.onclick = e => {
    if (e.target===sure || e.target.closest('button')) sure.close();
    if (e.target.closest('.go')) fresh();
  };
  $('new').onclick = () => (today?started:S.last) && winner==null ? sure.showModal() : fresh();
  $('endgo').onclick = fresh;
  $('opt').value=level;
  $('opt').onchange = e => { level=+e.target.value; write('-opt',level); };
  const panel=$('rulesBox');
  $('rules').onclick = () => {
    panel.innerHTML='<h2>'+T.rules+'</h2>'+cfg.options.filter(o=>!today || o.id==='mark').map(o => '<label class="opt">'+
      (o.values?'':'<input type="checkbox" data-o="'+o.id+'"'+(rules[o.id]?' checked':'')+'>')+
      '<span>'+o.label+(o.note?'<small>'+o.note+'</small>':'')+'</span>'+(o.values?'<select data-o="'+o.id+'">'+o.values.map((v,i)=>
        '<option value="'+v+'"'+(rules[o.id]===v?' selected':'')+'>'+o.names[i]+'</option>').join('')+'</select>':'')+'</label>').join('')+
      '<p class="note">'+T.rulesNote+'</p><button class="done">'+T.done+'</button>';
    panel.showModal();
  };
  panel.onchange = ({target:b}) => {
    const key=b.dataset.o;
    if (!key) return;
    rules[key]=b.type==='checkbox'?b.checked:+b.value;
    const other=key==='big'?'variant':key==='variant'?'big':null;
    if (other && rules[key]) {
      rules[other]=0;
      const field=panel.querySelector('[data-o="'+other+'"]');
      if (field) field.value='0';
    }
    write('-rules',rules);
  };
  panel.onclick = e => { if (e.target===panel || e.target.closest('.done')) panel.close(); };
  const root=document.documentElement, sty=$('sty'), look={table:'green',back:'red',cards:'classic'};
  try { Object.assign(look,JSON.parse(Soli.store.getItem('solicards-look'))); } catch {}
  const paint = () => { for (const k in look) root.dataset[k]=look[k]; };
  paint();
  sty.innerHTML=Object.entries({table:['green','blue','wine','night']}).map(([k,vs]) =>
    '<div data-row="'+k+'">'+vs.map(v=>'<button class="sw sw-'+k+'" data-k="'+k+'" data-v="'+v+'" aria-label="'+(T.styles?.[k]||k)+' '+(T.styles?.[v]||v)+'"></button>').join('')+'</div>').join('');
  sty.onclick = e => {
    if (e.target===sty) return sty.close();
    const b=e.target.closest('button'); if (!b) return;
    look[b.dataset.k]=b.dataset.v; paint();
    try { Soli.store.setItem('solicards-look',JSON.stringify(look)); } catch {}
  };
  $('style').onclick=()=>sty.showModal();
   
  Computer.undo(() => ({S,me,mark,wins,path:path.length>1?path:[]}),was=>{
    EndShow.reset(); $('end').hidden=true; board.closest('.desk').inert=false;
    ({S,me,mark,path}=was); [wins[0],wins[1]]=was.wins; hint=null; update();
  });
  Friends.mount(Checkers,rules,s=>{
    if (day) { day.hidden=true; challenge(''); }
    hintSearch=plan=null; Computer.cancel(); clearTimeout(timer); S=s; me=Friends.me(); mark=rules.mark;
    path=[]; hint=null; list=Checkers.moves(S); winner=Checkers.result(S,list); render();
  },({id},route)=>{
    const n=Checkers.sets[id].n;
    if(id==='es' && !Checkers.sets.es.cells.includes(route[0])) route=route.map(i=>i^7);
    return route.map(i=>String.fromCharCode(97+i%n)+(n-Math.floor(i/n))).join(' → ');
  },()=>Checkers.sets[kind()].first<0
    ? [cfg.friends[19],cfg.friends[18]] : [cfg.friends[18],cfg.friends[19]]);
  Friends.solo(()=>{
    if (S) {
      if (today) challenge(today);
      update();
    } else fresh();
  });
})();
