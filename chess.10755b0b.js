 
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
 
 
var ChessReason = (C => {
  const {from, to, promo, check, moves, after, attacked, squares} = C;
  const worth = [0, 1, 3, 3, 5, 9, 0], lost = 1000, abs = Math.abs;
  const sum = s => squares.reduce((n, i) => n + Math.sign(s.b[i]) * worth[abs(s.b[i])], 0) * s.turn;
  const takes = (s, m) => s.b[to(m)] ? abs(s.b[to(m)]) : to(m) === s.ep && abs(s.b[from(m)]) === 1 ? 1 : 0;
  const pass = s => ({...s, turn:-s.turn, ep:-1});
  const order = (s, list) => list.map(m => [m, 10 * worth[takes(s, m)] + promo(m) - worth[abs(s.b[from(m)])]]).sort((a, b) => b[1] - a[1]).map(x => x[0]);

   
  function quiet(s, a = -Infinity, b = Infinity, n = 0) {
    const list = moves(s), danger = check(s);
    if (!list.length) return danger ? n - lost : 0;
    let best = -Infinity;
    if (!danger || n > 6) {
      best = sum(s);
      if (best >= b || n > 8) return best;
      a = Math.max(a, best);
    }
    for (const m of order(s, danger ? list : list.filter(m => takes(s, m) || promo(m) === 5))) {
      const v = -quiet(after(s, m), -b, -a, n + 1);
      if (v > best) best = v;
      if (v > a) a = v;
      if (a >= b) break;
    }
    return best;
  }
   
  function sure(s, m) {
    const t = after(s, m), list = moves(t);
    if (!list.length) return {v:check(t) ? lost : 0};
    if (t.half >= 100) return {v:0};
    let v = Infinity, reply;
    for (const r of order(t, list)) {
      const x = quiet(after(t, r), -Infinity, v);
      if (x < v) { v = x; reply = r; }
    }
    return {v, reply};
  }
  const mates = s => moves(s).filter(m => { const t = after(s, m); return check(t) && !moves(t).length; });
   
  function prey(s) {
    const now = sum(s), out = new Map();
    for (const m of moves(s)) {
      if (!takes(s, m) || abs(s.b[to(m)]) === 6) continue;
      const v = -quiet(after(s, m)) - now;
      if (v > (out.get(to(m)) ?? .5)) out.set(to(m), Math.min(v, 99));
    }
    return out;
  }
   
  function hanging(s, p = s.turn) {
    const t = s.turn === p ? pass(s) : s;
    if (s.turn === p && check(s)) return [];
    return [...prey(t)].filter(([, v]) => v >= .9).sort((a, b) => b[1] - a[1]).map(x => x[0]);
  }
   
  function gives(s, m) {
    const now = sum(s), {v, reply} = sure(s, m);
    if (reply === undefined || now - v < 1.9) return -1;
    const j = to(reply), t = after(s, m), a = abs(t.b[j]);
    return takes(t, reply) && a > 1 && now - v >= worth[a] - 1.1 && now - v <= worth[a] + .1 ? j : -1;
  }

   
  function lines(b, j, a) {
    const out = [];
    for (const d of [1, -1, 16, -16, 15, -15, 17, -17]) {
      if (a === 3 && abs(d) % 16 < 2 && abs(d) !== 15 && abs(d) !== 17 || a === 4 && (abs(d) === 15 || abs(d) === 17)) continue;
      const seen = [];
      for (let k = j + d; !(k & 136) && seen.length < 2; k += d) if (b[k]) seen.push(k);
      out.push(seen);
    }
    return out;
  }
  function touches(t, j) {  
    const u = {...t, turn:Math.sign(t.b[j]), ep:-1};
    return C.pseudo(u, true).filter(m => from(m) === j && t.b[to(m)]).map(to);
  }
  const home = (i, p) => (i >> 4) === (p > 0 ? 0 : 7);
  const free = (b, i, p) => {  
    for (let y = (i >> 4) + p; y >= 0 && y < 8; y += p) for (let x = (i & 7) - 1; x <= (i & 7) + 1; x++)
      if (x >= 0 && x < 8 && b[16 * y + x] === -p) return false;
    return true;
  };

   
 
  function good(s, m, {score, before, last} = {}) {
    const p = s.turn, i = from(m), j = to(m), a = abs(s.b[i]), t = after(s, m), now = sum(s), prize = takes(s, m), ended = !moves(t).length;
    if (ended) return check(t) ? {key:'mate'} : null;
    if (t.half >= 100) return null;
    if (score >= 29000) { const n = Math.ceil((30000 - score) / 2); return n < 2 ? null : n < 6 ? {key:'mateIn', n} : null; }
    const {v} = sure(s, m), win = v - now, agree = score === undefined || score - before >= 60 * win - 45, still = !check(s);
    const other = pass(s), risk = still ? prey(other) : new Map(), answer = check(t), hits = touches(t, j);
    if (win >= 1 && agree) {
      if (prize && win >= worth[prize] - .1 && !promo(m)) return {key:last !== undefined && to(last) === j && worth[prize] <= win ? 'retake' : 'take', at:[s.b[j] || -p]};
      const aims = hits.filter(k => abs(t.b[k]) > 1 && (abs(t.b[k]) === 6 || worth[abs(t.b[k])] > worth[abs(t.b[j])] || !attacked(t.b, k, -p)));
      if (win >= 2 && aims.length > 1) return {key:'fork', at:aims.map(k => t.b[k]).sort((x, y) => abs(y) - abs(x)).slice(0, 3)};
      if (promo(m) === 5) return {key:'promote'};
      if (win >= 2 && prize) return {key:'win'};
    }
    if (still && mates(other).length && !mates(t).length) return {key:'stop'};
    if (prize && last !== undefined && to(last) === j && win > -.5) return {key:'retake', at:[s.b[j]]};
    const [k, loss] = [...risk].sort((x, y) => y[1] - x[1])[0] || [];
    if (loss >= 1.9 && win > -.5 && !answer) {
      if (k === i) return {key:'save', at:[s.b[i]]};
      if (t.b[k] === s.b[k] && !((prey(t).get(k) || 0) >= .9)) return {key:'protect', at:[s.b[k]]};
    }
    if (win < -.5) return null;
    if (!answer && mates(pass(t)).length) return {key:'threat'};
     
    if (a > 2 && a < 6) for (const [x, y] of lines(t.b, j, abs(t.b[j]))) {
      if (y === undefined || t.b[x] * p > 0 || t.b[y] * p > 0) continue;
      const front = abs(t.b[x]), back = abs(t.b[y]);
      if (front > 1 && front < 6 && (back === 6 || worth[back] > worth[front] && worth[back] > worth[a])) return {key:'pin', at:[t.b[x]]};
    }
    if (!answer) {
      const next = prey(pass(t)), old = prey(s), fresh = hits.filter(k => (next.get(k) || 0) >= 1.9 && !((old.get(k) || 0) >= .9));
      if (fresh.length) return {key:'attack', at:fresh.map(k => t.b[k]).sort((x, y) => abs(y) - abs(x)).slice(0, 2)};
    }
    if (a === 6 && abs(j - i) === 2) return {key:'castle'};
    if (prize) return null;
    const pieces = squares.reduce((n, k) => n + (abs(s.b[k]) > 1 && abs(s.b[k]) < 6 ? 1 : 0), 0);
    if (a === 1 && !promo(m) && (j >> 4) * p + (p > 0 ? 0 : 7) > 3 && free(t.b, j, p) && pieces < 9) return {key:'run'};
    if (s.full <= 12 && pieces > 9) {
      if ((a === 2 || a === 3) && home(i, p) && !home(j, p)) return {key:'develop', at:[s.b[i]]};
      if (a === 1 && s.full <= 8 && [51, 52, 67, 68].includes(j)) return {key:'centre'};
    }
    if (a === 4 && (i & 7) !== (j & 7) && !squares.some(k => (k & 7) === (j & 7) && t.b[k] === p)) return {key:'file', at:[s.b[i]]};
    const middle = k => Math.max(abs((k & 7) - 3.5), abs((k >> 4) - 3.5));
    if (a === 6 && pieces < 5 && middle(j) < middle(i) && !squares.some(k => abs(s.b[k]) === 5)) return {key:'king'};
    return null;
  }
   
  function bad(s, m, better) {
    const t = after(s, m), mate = mates(t);
    if (t.half >= 100) return null;
    if (mate.length && !(better && mates(after(s, better)).length)) return {key:'allows', n:1};
    const j = gives(s, m);
    if (j < 0) return null;
    if (better && sum(s) - sure(s, better).v > sum(s) - sure(s, m).v - 1) return null;
    return {key:'costs', at:[t.b[j]]};
  }

   
  function refuse(s, i, j) {
    const p = Math.sign(s.b[i]), a = abs(s.b[i]), dx = (j & 7) - (i & 7), dy = (j >> 4) - (i >> 4), h = abs(dy), w = abs(dx);
    if (s.b[j] * p > 0) return 'own';
    if (C.pseudo(s).some(m => from(m) === i && to(m) === j)) return check(s) ? 'inCheck' : 'exposed';
    if (a === 6 && !dy && w === 2 && (i & 7) === 4 && home(i, p)) {
      if (check(s)) return 'inCheck';
      if (!(s.mask & (p > 0 ? dx > 0 ? 1 : 2 : dx > 0 ? 4 : 8))) return 'moved';
      return s.b[i + dx / 2] || s.b[j] || dx < 0 && s.b[i - 3] ? 'blocked' : 'exposed';
    }
    const shape = a === 1 ? !dx && (dy === p || dy === 2 * p && (i >> 4) === (p > 0 ? 1 : 6)) : a === 3 ? w === h : a === 4 ? !w || !h : a === 5 ? w === h || !w || !h : false;
    return shape ? 'blocked' : 'way' + a;
  }
  return {quiet, sure, prey, hanging, gives, good, bad, refuse, mates, sum, worth};
})(typeof Chess === 'undefined' ? require('./chess-rules.js') : Chess);
if (typeof module !== 'undefined') module.exports = ChessReason;
 
 
((C,R,ours)=>{
  const $=id=>document.getElementById(id), {t:T,lessons,worker:url,uci,openings,sets,editor,erase}=JSON.parse($('cfg').textContent), X=T.x;
  const key='solicards-chess', earlier=key+'-'+Soli.edition;  
  const practice=/&practice=([wb])([1-9]|1[0-2])$/.exec(location.hash);
  const visit=practice?'solicards-chess-practice':'solicards-chesslink';  
  const kept=k=>{try{const a=JSON.parse(Soli.store.getItem(k));return Array.isArray(a?.moves)&&a;}catch{}};
   
  const read=()=>{const now=kept(key), old=kept(earlier);return old&&(!now||!now.moves.length&&!Object.keys(now.stats||{}).length)?old:now;};
  const save=()=>{if(g.friend) return;try{if(g.linked) return Soli.store.setItem(visit,JSON.stringify(g));Soli.store.setItem(key,JSON.stringify(g));if(kept(earlier)) Soli.store.setItem(earlier,'null');}catch{}};
   
  const {name,from,to,after,check,san,promo}=C, letters=['','',...T.letters];
   
  const drawn={}, chosen=()=>drawn[g.look?.pieces]?g.look.pieces:'', art=(v,set=chosen())=>drawn[set]?.[Math.abs(v)-(v>0?1:-5)]||ours(v);
  const fetchSet=set=>drawn[set]||!sets?.[set]?Promise.resolve():fetch(sets[set]).then(r=>r.ok?r.text():Promise.reject()).then(t=>{drawn[set]=t.trim().split('\n');}).catch(()=>{});
  const OWN=10, LAST=12;  
  const SAME=[0,5,6,8,9,10,11,12];  
  const TIMES=[[0,0],[3,2],[5,0],[10,0],[10,5],[15,10],[30,0]];  
  const board=$('board'), root=document.documentElement, dialog=document.createElement('dialog');
  dialog.className='sure chess-options';
  document.body.append(dialog);
  function localDate(d=new Date()) {
    return [d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,'0')).join('.');
  }
  const initial=(side,minutes,level,stats,look,plus=0,danger=false)=>({
    lv:LAST,side,minutes,plus,level,stats,look,danger,me:side||(Math.random()<.5?1:-1),moves:[],times:[],
    left:[minutes*60000,minutes*60000],since:stamp(),date:localDate()
  });
  function upgrade(a) {
    if(!a||a.lv===LAST) return a;
    const stats={};
    for(const [l,v] of Object.entries(a.stats||{})) if(SAME[l]&&Array.isArray(v)) stats[SAME[l]]=v.map((n,i)=>n+(stats[SAME[l]]?.[i]||0));
    const hint=Number.isInteger(a.hint)&&a.hint?{move:a.hint}:undefined;
    return {...a,lv:LAST,level:SAME[a.level],stats:a.stats&&stats,look:{board:a.wood?'walnut':'',pieces:''},hint,errors:undefined,wood:undefined};
  }
  const known=location.hash.startsWith('#game=')&&(!practice||history.state?.practice===location.hash)&&kept(visit);
  let g=upgrade(known&&known.linked===location.hash?known:read())||initial(1,0,3,{},{}),s,positions,notation,list,task,timer;
  Soli.round?.(g.moves.length);
  let at;           
  let moment;       
  let said='';      
  let doubt=0;      
  let ahead=0;      
  let asking=false, letter='';  
  const own=()=>!g.reason&&s.turn===g.me;
  const color=p=>p>0?T.white:T.black;
  const fishes=()=>g.level>OWN;
  const sideName=p=>Friends.active?(Friends.local||p!==g.me?'':T.you):p===g.me?T.you:fishes()&&Soli.edition!=='de'?'Stockfish':T.cpu;
  const canUndo=()=>!g.reason&&g.moves.length>=(own()?2:1);  
  const shown=()=>at??g.moves.length;
  const format=n=>String(Math.floor(n/60))+':'+String(n%60).padStart(2,'0');
  const ltr=x=>'<bdi dir="ltr">'+x+'</bdi>';
  const icon=d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>';
   
  const put=(id,html)=>{const e=$(id);if(e.now!==html) e.innerHTML=e.now=html;};
  board.innerHTML=`<div class="ch-play"><div id="rival"></div><div id="squares"></div><div id="player"></div></div>
    <div class="ch-sheet"><div id="notice" role="status"></div>
    <div class="ch-tools"><span class="ch-steps" dir="ltr"><button id="ch-prev" aria-label="${X.back}" title="${X.back}">${icon('M15.5 4.5 8 12l7.5 7.5')}</button>
      <button id="ch-next" aria-label="${X.forward}" title="${X.forward}">${icon('M8.5 4.5 16 12l-7.5 7.5')}</button></span>
      <button id="undo">${icon('M8.5 5 4 9.5 8.5 14M4.5 9.5H14a5 5 0 0 1 0 10H9')}<span>${X.undo}</span></button>
      <button id="hint">${icon('M9.5 18h5M10.5 21h3M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.2 1.1 2.2h5c0-1 .4-1.600 1.100-2.200A6 6 0 0 0 12 3')}<span>${T.hint}</span></button>
      <span id="ch-slots"></span>
      <button id="ch-menu">${icon('M4 7h16M4 12h16M4 17h16')}<span>${X.menu}</span></button></div>
    <div class="ch-more"><div id="ch-note" role="status"></div><div id="ch-options"></div><div id="ch-review"></div><div id="finish" hidden></div>
    <div class="ch-head"><strong>${T.moves}</strong><button id="ch-pgn">${T.copy}</button></div>
    <div id="record" dir="ltr"></div></div></div>`;
  Soli.raise();
  const grid=$('squares');
  const table=ChessBoard(grid,{words:{white:T.white,black:T.black,pieces:T.pieces,promote:T.promote},look:g.look||{},art,
    onMove:attempt,
     
    onSelect:i=>{
      const hinted=g.hint;
      cancelHint(); g.selected=i; delete g.hint; delete g.pending; later(); hush();
      if(hinted) table.set({marks:marks()});
    },
    onRefuse:(i,j)=>say(X.refuse[R.refuse(own()?s:{...s,turn:g.me},i,j)]),
    onChoose:moves=>{g.pending=moves;save();},
    onAhead:m=>{ahead=m;hush();},
    onStep:d=>step(shown()+d)
  });
  const revealBoard=()=>(grid.offsetParent&&innerWidth>innerHeight?grid:grid.parentElement).scrollIntoView({block:'nearest',behavior:'instant'});
  const clockValue=(m,p)=>p?m+'+'+p:String(m), clockName=(m,p)=>m?m+' '+(T.minute||'min')+(p?' + '+p+' '+X.sec:''):T.none;
  function options() {
    const now=clockValue(g.minutes,g.plus||0), all=TIMES.some(x=>clockValue(...x)===now)?TIMES:[...TIMES,[g.minutes,g.plus||0]].sort((a,b)=>a[0]-b[0]);
    return `<select aria-label="${T.side}" class="ch-color">${[1,-1,0].map(p=>`<option value="${p}" ${g.side===p?'selected':''}>${p?color(p):T.random}</option>`).join('')}</select>
    <select aria-label="${T.clock}" class="ch-time">${all.map(x=>`<option value="${clockValue(...x)}" ${clockValue(...x)===now?'selected':''}>${clockName(...x)}</option>`).join('')}</select>`;
  }
  const note=$('ch-note');
  let engine,request,saving;
  if (window.oops) window.oops.thinking=()=>!!(request || task);
  const later=()=>{saving|| (saving =setTimeout(()=>{saving=0;save();}));};  
  async function connect(signal) {
     
    const sw=!document.body.classList.contains('embed')&&navigator.serviceWorker;
    if(sw&&!sw.controller)
      await new Promise(ok=>{sw.addEventListener('controllerchange',ok,{once:true});setTimeout(ok,1500);});
    signal.throwIfAborted();
    const module=await import(uci);
    signal.throwIfAborted();
    return module.connect(signal);
  }
  async function stockfish() {
    const id=request={}, start=Date.now();
    try {
      if(!engine) {
        const controller=new AbortController();
        engine={controller,ready:connect(controller.signal)};
      }
      if(!engine.loaded) note.textContent=T.loading;
      const fish=await engine.ready;
      if(request!==id) return;
      const first=!engine.loaded;
      engine.loaded=true;
      if(first) note.textContent='';
      if(own()) {request=null;return;}
      id.searching=true;
      const move=await fish.play(g,s,g.level,budget());
      if(request!==id) return;
      request=null;
      answer(move,first?Date.now():start);
    } catch {
      if(request!==id) return;
      stopFish(true);
      note.textContent=T.fallback;
      g.level=OWN;
      update();
    }
  }
  function stopFish(release=false) {
     
    if(release||request?.searching) {
      engine?.controller.abort();
      engine=null;
    }
    request=null;
  }
  function stop(release=false) {
    stopFish(release);
    clearTimeout(timer);
    task?.terminate(); task=null;
  }
   
  function simple() {
    const worth=[0,1,3,3,5,9,0], sum=a=>a.b.reduce((n,p)=>n+Math.sign(p)*worth[Math.abs(p)],0)*s.turn;
    let pick=list[0], best=-Infinity;
    for(const m of list) {
      const a=after(s,m), next=C.moves(a);
      const v=next.length ? Math.min(...next.map(r=>sum(after(a,r)))) : C.check(a) ? 1000 : 0;
      if(v>best) { best=v; pick=m; }
    }
    return pick;
  }
  function ask(data,callback,retry=false) {
    let w;
    function failed() {
      if(w && task!==w) return;
      clearTimeout(timer);
      w?.terminate(); task=null;
       
      if(retry) { resume(); return callback(simple()); }
      pause();
      timer=setTimeout(()=>ask(data,callback,true),2000);
    }
    try { w=task=new Worker(url); } catch { return failed(); }
     
     
    timer=setTimeout(failed,10000);
    w.onerror=w.onmessageerror=failed;
    w.onmessage=e=>{
      if(task!==w) return;
      clearTimeout(timer);
      w.terminate(); task=null;
      if(retry) resume();
      callback(e.data.move);
    };
    try { w.postMessage({s:positions.at(-1),history:positions.slice(0,-1),moves:g.moves,...data}); }
    catch { failed(); }
  }
   
  function adviser(game=g,all=positions) {
    const fish=fishes()&&engine?.loaded&&engine.ready;
    if(fish) return {look:async(n,o={})=>({before:Math.round(100*R.sum(all[n])),...await (await fish).look(game,n,all[n],{...o,positions:5*(o.positions||30000)})}),end(){}};
    let w;
    return {
      look:(n,o={})=>new Promise((ok,no)=>{
        w|| (w =new Worker(url));
        const wait=setTimeout(()=>no(Error('no answer')),10000);
        w.onmessage=e=>{clearTimeout(wait);ok(e.data);};
        w.onerror=w.onmessageerror=()=>{clearTimeout(wait);no(Error('no worker'));};
        w.postMessage({s:all[n],...o});
      }),
      end(){w?.terminate();}
    };
  }
  function rebuild() {
    s=C.parse(g.fen);
    positions=[s];
    notation=[];
    for(const m of g.moves) {
      notation.push(san(s,m,letters));
      positions.push(s=after(s,m));
    }
    list=C.moves(s);
  }
  function fresh(container,level=g.level) {
    const side=container.querySelector('.ch-color'), time=container.querySelector('.ch-time');
     
    if(g.linked&&container!==dialog&&open()) {
      setup(level);
      for(const e of [side,time]) if(e) { dialog.querySelector('.'+e.className).value=e.value; e.value=[...e.options].find(x=>x.defaultSelected).value; }
      return;
    }
    const [minutes,plus=0]=time?time.value.split('+').map(Number):[g.minutes,g.plus||0];
    stop(level<=OWN); dialog.close(); note.textContent='';
    if(g.linked) { g.stats=upgrade(read())?.stats||{}; history.replaceState(null,'',location.pathname+location.search); }
    Soli.round?.();
    g=initial(side?+side.value:g.side,minutes,level,g.stats,g.look,plus,g.danger);
    present(); rebuild(); update(); revealBoard();
  }
   
  const open=()=>{const a=g.linked?read():g;return !!a&&a.moves.length>0&&!a.reason;};
  function setup(level=g.level) {
    dialog.classList.remove('ch-list');
    dialog.innerHTML=`<p>${open()?T.sure:T.neu}</p><div>${options()}</div>
      <div><button>${T.keep}</button><button class="go">${T.neu}</button></div>`;
    dialog.onclick=e=>{
      if(e.target.closest('.go')) fresh(dialog,level);
      else if(e.target===dialog||e.target.closest('button')) dialog.close();
    };
    if(!dialog.open) dialog.showModal();
  }
  $('new').onclick=()=>setup();
  $('opt').onchange=e=>{
    const level=+e.target.value;
     
    if(g.again&&!g.reason) { stop(level<=OWN); note.textContent=''; g.level=level; update(); }
    else if(open()) {e.target.value=g.level;setup(level);}
    else fresh(board,level);
  };
  $('ch-options').onchange=()=>fresh(board);
  $('notice').onclick=e=>{if(e.target.closest('.ch-up')) fresh(board,g.level+1);};

   
  $('undo').onclick=()=>{
    if(!canUndo()||tick()) return;
    stop();
    cut(g.moves.length-(own()?2:1));
  };
   
  function cut(n) {
    if(n<g.moves.length) g.left=g.times[n]||g.left;
    g.times.length=g.moves.length=n;
    if(g.reason) { delete g.reason; delete g.winner; g.again=true; }  
    delete g.review; look=null;
    g.since=stamp(); clear(); present(); rebuild(); update();
  }
  function present() { at=moment=undefined; ahead=doubt=0; said=letter=''; }
   
  function step(n,why) {
    n=Math.max(0,Math.min(g.moves.length,n));
    if(n===shown()&&!why) return;
    cancelHint(); doubt=ahead=0; said=letter='';
    at=n<g.moves.length||why?n:undefined; moment=why;
    render();
  }
  $('ch-prev').onclick=()=>step(shown()-1);
  $('ch-next').onclick=()=>step(shown()+1);
  $('record').onclick=e=>{const b=e.target.closest('[data-n]');if(b) {step(+b.dataset.n);revealBoard();}};
  const deeds={
    on:()=>{const n=at;stop();cut(n);},
    now:()=>step(g.moves.length),
    back:()=>{doubt=0;hush();draw();tools();},
    leave:()=>{const m=doubt;play(m);},
    again:()=>g.linked&&open()?setup():fresh(board),
    curve:()=>$('ch-review').scrollIntoView({block:'start',behavior:'smooth'})
  };
  $('ch-slots').onclick=e=>deeds[e.target.closest('button')?.dataset.do]?.();
   
  board.querySelector('.ch-tools').addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(b&&b.id!=='ch-menu'&&b.dataset.do!=='curve') revealBoard();
  });
  function cancelHint() {
    if(!asking) return;
    asking.end(); asking=false; tools();
  }
  $('hint').onclick=async()=>{
    if(!own()||at!==undefined||doubt||asking) return;
    if(g.hint) return;
    const who=asking=adviser(), n=g.moves.length, game=g;
    tools();
    try {
      const {move}=await who.look(n,{ms:900});
      if(asking!==who||g!==game||g.moves.length!==n||tick()) return;
      g.hint={move}; g.selected=from(move); save(); advise();
    } catch {}
    finally { who.end(); if(asking===who) { asking=false; tools(); } }
  };
   
  function advise() {
    const {move}=g.hint;
    draw();
    Soli.speak(name(from(move))+' → '+name(to(move)));
    Soli.hintFocus(table.cell(to(move)));
  }
   
  const took=n=>n&&positions[n-1].b[to(g.moves[n-1])]?g.moves[n-1]:undefined;
   
  function because({key,at=[],n}) {
    if(key==='mate') return T.mate;
    const form=key==='take'?X.win:key==='save'||key==='protect'?X.keep:X.hit, kinds=[...new Set(at.map(v=>Math.abs(v)))];
     
    if(key==='fork'&&kinds.length<2) key='attack';
    return X.reason[key].replace('{n}',n).replace('{x}',form[kinds[0]-1]).replace('{y}',form[kinds[1]-1]);
  }

   
  function say(text) { said=text; notice(); }
  function hush() { letter=''; if(said) { said=''; notice(); } }
  function endingLesson(){
    if(!lessons||g.friend)return '';
    const pieces=s.b.filter(p=>p&&Math.abs(p)!==6);
    if(!pieces.length||pieces.some(p=>p*g.me<0))return '';
    const material=pieces.map(Math.abs).sort().join('');
    const opposite=material==='33'&&new Set(C.squares.filter(i=>Math.abs(s.b[i])===3).map(i=>(i+(i>>4))&1)).size===2;
    const match=({5:'queen',4:'rook',44:'ladder'})[material]||(opposite&&'pair');
    if(!match)return '';
    return '<a class="ch-ending" href="'+lessons.path+'#'+match+'">'+lessons.titles[match]+' · '+lessons.practice+'</a>';
  }
  function notice() {
    const n=shown();
    let text=said, small='';
    if(!text&&moment) text=verdict(moment);
    if(!text&&at!==undefined) text=at?X.at.replace('{n}',1+(at-1>>1))+' · '+ltr(notation[at-1]):X.start;
    if(!text&&g.reason) text=(g.winner?g.winner===g.me?T.won:T.lost:T.draw)+' · '+T[g.reason];
    if(!text) text=(check(s)?T.check+' · ':'')+(own()?T.turn:T.thinking);
    if(!said&&!moment&&(!g.reason||at!==undefined)) small=opening(n);
     
    const up=!said&&!moment&&at===undefined&&g.reason&&g.winner===g.me&&!g.friend&&!g.linked&&g.level<LAST;
    const box=$('notice'), write=small=>{ box.className=small; put('notice',html()); return size()<45&&!up||box.scrollHeight<=box.clientHeight+1; };
    const size=()=>text.replace(/<[^>]+>/g,'').length, html=()=>'<span>'+text.replaceAll(' · ','<span class="dot"><span> ·</span> </span>')+'</span>'+(small?'<small>'+small+'</small>':'')+
      (up?'<button class="ch-up" title="'+X.levels[g.level]+'">'+T.level+' '+(g.level+1)+icon('M8.5 4.5 16 12l-7.5 7.5')+'</button>':'');
     
    for(let less=1;!write(size()>88?'ch-longer':size()>44?'ch-long':'')&&!write('ch-longer')&&moment&&!said&&less<3;less++) text=verdict(moment,less);
     
    if(g.friend) put('ch-note',said||moment||at!==undefined?box.innerHTML:small&&'<small>'+small+'</small>');
  }
  let names;
  function opening(n) {
    if(!names||n>24) return '';
    for(let i=n;i>0;i--) { const x=names.get(C.key(positions[i])); if(x) return x; }
    return '';
  }
  if(openings) fetch(openings).then(r=>r.json()).then(lines=>{
    names=new Map();
    for(const [line,label] of lines) {
      let p=C.parse();
      for(const u of line.split(' ')) p=after(p,C.moves(p).find(m=>C.uci(m)===u));
      names.set(C.key(p),label);
    }
    if(s) notice();
  }).catch(()=>{});
  function tools() {
    const looking=at!==undefined, over=!!g.reason, busy=looking||over||doubt;
    $('ch-prev').disabled=shown()<1; $('ch-next').disabled=!looking||shown()>=g.moves.length;
     
    for(const id of ['undo','hint']) $(id).classList.toggle('away',!!busy);
    $('undo').disabled=busy||!canUndo(); $('hint').disabled=busy||!own()||!!asking||!!g.hint;
    const b=(what,word,kind='')=>'<button data-do="'+what+'"'+(what==='again'?' id="again"':'')+' class="'+kind+'">'+word+'</button>';
    put('ch-slots',doubt?b('back',X.takeBack,'go')+b('leave',X.leave):looking?(g.friend?'':b('on',moment?X.tryHere:X.playOn,'go'))+b('now',X.now):
      over&&!g.friend?b('again',T.again,'go')+(g.moves.length>3?b('curve',X.curve,'ch-down'):''):'');
  }

   
   
  function remaining(p) {
    return Math.max(0,g.left[+(p<0)]-(s.turn===p&&!g.reason&&g.since?Math.max(0,Date.now()+(g.friend?Friends.offset:0)-g.since):0));
  }
  function tick() {
    if(!s||!g.minutes||g.reason) return false;
    if(!g.friend) { if(g.since&&away()) pause(); else if(!g.since&&!away()&&!halted) resume(); }
    if(at===undefined) for(const p of [1,-1]) Soli.write($('clock'+p),format(Math.ceil(remaining(p)/1000)));
    if(remaining(s.turn)>0) return false;
    if(Friends.active) { Friends.tick(); return true; }
    g.left[+(s.turn<0)]=0;
    finish('timeout'); return true;
  }
  setInterval(tick,150);
  let halted=false;  
   
  function away() { return document.hidden||!!document.querySelector('dialog[open]'); }
  function stamp() { return away() ? 0 : Date.now(); }
  function pause(wait=true) {
    halted=wait&&!away();
    if(!s||g.friend||!g.minutes||g.reason||!g.since) return;
    g.left[+(s.turn<0)]=remaining(s.turn);
    g.since=0; save();
  }
  function resume() {
    halted=false;
    if(!s||g.friend||g.reason||g.since||away()) return;
    g.since=stamp(); save(); people();
    if(g.pending&&!table.choosing) table.choose(g.pending);
  }
  addEventListener('pagehide',()=>{if(saving) {clearTimeout(saving);saving=0;save();}pause();});
  addEventListener('pageshow',resume);
  document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());
  function finish(reason) {
    stop(); dialog.close(); clear(); present();
    note.textContent='';
    g.reason=reason;
    const winner=-s.turn;
    const canMate=s.b.some(a=>a*winner>0&&a*winner<6);
    g.winner=(reason==='mate'||(reason==='timeout'&&canMate))?winner:0;
    Soli.told?.(g.winner===g.me);
    if(!g.again) {
      const stats=g.stats[g.level]?? (g.stats[g.level] =[0,0,0]);
      stats[!g.winner?1:g.winner===g.me?0:2]++;
    }
    save(); render();
    timer=setTimeout(lookBack,500);
  }
  function clear() {
    delete g.selected; delete g.hint; delete g.pending;
  }

   
   
  function attempt(m) {
    const j=!g.danger||Friends.active||doubt?-1:R.gives(s,m);
    if(j<0) return play(m);
    doubt=m; say(X.loses.replace('{x}',X.lose[Math.abs(after(s,m).b[j])-1])); draw(); tools();
  }
  function play(m) {
    if(g.reason||tick()||!list.includes(m)) return false;  
    if(Friends.play(m)) return;
    const mine=own();
    if(mine) Soli.played();
    cancelHint(); stop();
    clear(); present();
    g.times.push([...g.left]);
    g.left[+(s.turn<0)]=remaining(s.turn)+(g.minutes?1000*(g.plus||0):0); g.since=stamp();
    notation.push(san(s,m,letters,list));
    Soli.speak(sideName(s.turn),notation.at(-1));
    g.moves.push(m); positions.push(s=after(s,m)); list=C.moves(s);
    const reason=C.end(s,positions.slice(0,-1).map(C.key),list);
    if(reason) finish(reason); else update();
  }
   
  const budget=()=>g.minutes?Math.min(1500,Math.max(30,Math.floor(remaining(s.turn)/18))):1500;
  function answer(m,start) {
    const wait=Math.min(420-(Date.now()-start),g.minutes?remaining(s.turn)/4:420), asked=g;
    timer=setTimeout(()=>{
       
      if(g!==asked||Friends.active) return;
      const next=ahead;
      play(m);
      if(!next||g.reason||!own()) return;
      if(!list.includes(next)) return draw();
      ahead=next; draw();
      timer=setTimeout(()=>{if(ahead===next&&own()) attempt(next);},200);
    },wait);
  }
  function update() {
    save(); render();
    if(g.reason||tick()) return;
    if(g.pending) table.choose(g.pending);
    if(fishes()) return stockfish();
    if(!own()) {
      const start=Date.now();
      ask({level:g.level,ms:budget(),useBook:!g.fen},m=>answer(m,start));  
    }
  }
  const facing=()=> (g.flip?-1:1)*(Friends.active?Friends.facing():g.me);
  function marks() {
    const n=shown(), view=doubt?after(s,doubt):positions[n], king=check(view)?view.turn>0?view.w:view.k:-1, mate=[], over=g.reason&&n===g.moves.length;
    if(g.reason==='mate'&&over) C.attacked(view.b,king,-view.turn,mate);
    const arrows=mate.map(i=>({from:i,to:king,kind:'line'})), hint=at===undefined&&g.hint;
    if(hint) arrows.push({from:from(hint.move),to:from(hint.move)},{from:from(hint.move),to:to(hint.move)});
    if(moment) arrows.push({from:from(g.moves[at]),to:to(g.moves[at])},{from:from(moment.move),to:to(moment.move),kind:'good'});
    return {check:king,mate,arrows,last:doubt||g.moves[n-1],
      danger:g.danger&&!g.friend&&!doubt&&at===undefined&&own()?R.hanging(s,g.me):[]};
  }
  let stood=0;  
  function draw() {
    const live=at===undefined&&!doubt, n=shown(), still=Math.abs(n-stood)>2;
    stood=n;
    table.set({side:facing(),position:doubt?after(s,doubt):positions[shown()],movable:live&&own()?list:[],mine:g.me,
      ahead:live&&!g.reason&&!own()&&!g.friend,next:live?ahead:0,
      selected:live&&own()?g.selected:undefined,marks:marks(),look:{...g.look,pieces:chosen()}},{still});
    people();
  }
   
  function people() {
    const n=shown(), view=positions[n], ahead=R.sum({...view,turn:1}), bag={'1':[],'-1':[]};
    for(let i=0;i<n;i++) {
      const {b,ep,turn}=positions[i], m=g.moves[i], v=Math.abs(b[to(m)])||(to(m)===ep&&Math.abs(b[from(m)])===1?1:0);
      if(v) bag[turn].push(v);
    }
    for(const [id,p] of [['rival',-facing()],['player',facing()]]) {
      const time=at===undefined?remaining(p):g.times[at]?.[+(p<0)]??g.left[+(p<0)], lead=ahead*p;
      const more=!Friends.active&&p!==g.me?X.levels[g.level-1]:'', who=more&&g.level===LAST?T.cpu:sideName(p), got=bag[p].sort((a,b)=>b-a);
      $(id).classList.toggle('active',s.turn===p&&!g.reason); $(id).classList.toggle('ch-rich',!!got.length||lead>0||g.minutes>0);
      put(id,art(6*p)+'<span class="ch-who"><strong>'+(who||color(p))+'</strong>'+(more?'<small>'+more+'</small>':'')+(who?'<i class="spoken-only">'+color(p)+'</i>':'')+'</span>'+
        (got.length||lead>0?'<span class="ch-taken" role="img" aria-label="'+X.taken+': '+got.map(v=>T.pieces[v-1]).join(', ')+'">'+(got.length?'<span>'+got.map(v=>art(-p*v)).join('')+'</span>':'')+
          (lead>0?'<b dir="ltr">+'+lead+'</b>':'')+'</span>':'')+
        (g.minutes?'<b class="ch-clock" id="clock'+p+'">'+format(Math.ceil(time/1000))+'</b>':''));
      if(g.minutes) Soli.write($('clock'+p),format(Math.ceil(time/1000)));
    }
  }
  function render() {
    draw(); tools(); notice();
    board.dataset.turn=g.reason?'end':own()?'me':'cpu';
    board.classList.toggle('finished',!!g.reason&&!g.friend);
    board.classList.toggle('ch-looking',at!==undefined);
    board.classList.toggle('ch-begin',!canUndo()&&!g.reason);
    if(+$('opt').value!==g.level) $('opt').value=g.level;
    put('ch-options',g.practice&&lessons?'<a class="ch-return" href="'+location.pathname+'">'+lessons.back+'</a>':board.classList.contains('ch-begin')?options():'');  
    const box=$('finish'), done=!!g.reason&&!Friends.active, stats=g.stats[g.level]||[0,0,0];
    box.hidden=!done;
    if(done) box.dataset.result='inline'; else delete box.dataset.result;
    put('finish',done?(g.practice?'':`<table><caption>${T.level} ${g.level} · ${X.levels[g.level-1]}</caption><tr>${[T.games,T.wins,T.draws,T.losses].map(x=>'<th scope="col">'+x+'</th>').join('')}</tr>
      <tr>${[stats[0]+stats[1]+stats[2],...stats].map(n=>'<td>'+n+'</td>').join('')}</tr></table>`)+endingLesson()+`${T.forTwo?`<a class="for-two" href="${T.forTwo[0]}">${T.forTwo[1]}</a>`:''}`:'');
    record(); picture();
    $('ch-pgn').disabled=!g.moves.length; if($('ch-pgn').textContent!==T.copy) $('ch-pgn').textContent=T.copy;
  }
   
  function record() {
    const box=$('record'), cells=box.getElementsByTagName('button');
    if(notation.some((x,i)=>cells[i]&&cells[i].textContent!==x)) box.textContent='';
    while(cells.length>notation.length) { const b=cells[cells.length-1]; if(b.previousSibling?.nodeName==='SPAN') b.previousSibling.remove(); b.remove(); }
    const first=g.fen?C.parse(g.fen):null, shift=first?.turn<0?1:0, start=first?.full||1;
    box.insertAdjacentHTML('beforeend',notation.slice(cells.length).map((move,k)=>{
      const i=k+cells.length+shift;
      return (i%2&&k+cells.length?'':'<span>'+(start+(i>>1))+(i%2?'…':'.')+'</span>')+'<button type="button"'+(i%2?' class="ch-second"':'')+' data-n="'+(k+cells.length+1)+'"><b>'+move+'</b></button>';
    }).join(''));
    const now=cells[shown()-1], old=box.querySelector('[aria-current]');
    if(old!==now) old?.removeAttribute('aria-current');
    if(!now) { box.scrollTop=0; return; }
    now.setAttribute('aria-current','step');
    if(now.offsetTop<box.scrollTop||now.offsetTop+now.offsetHeight>box.scrollTop+box.clientHeight) box.scrollTop=now.offsetTop-(box.clientHeight-now.offsetHeight)/2;
  }

   
  let look=null;  
  const chance=v=>1/(1+Math.exp(-v/272));  
  async function lookBack() {
    if(!g.reason||g.review||g.moves.length<4||look) return;
    const run=look={curve:[]}, game=g, all=positions.slice(), n=g.moves.length, who=adviser(game,all);
    picture();
    const mover=i=>all[i].turn, gone=()=>look!==run||g!==game&&g.moves!==game.moves;
    try {
       
      for(let i=0;i<=n;i++) {
        const p=all[i];
        let v;
        if(i===n&&g.reason!=='timeout') v=g.reason==='mate'?p.turn>0?0:1:g.friend&&g.winner?g.winner>0?1:0:.5;
        else {
          const {score}=await who.look(i,{positions:9000,ms:350});
          if(gone()) return;
          v=chance(score*p.turn);
        }
        run.curve.push(v);
        if(i%3===0||i===n) picture();
      }
      const lost=i=>(run.curve[i]-run.curve[i+1])*mover(i);
      const moments=[], pick=g.moves.map((_,i)=>[i,lost(i)*(mover(i)===g.me?1.3:1)]).filter(x=>x[1]>=.1).sort((a,b)=>b[1]-a[1]).slice(0,9);
      for(const [i] of pick) {
        if(moments.length>2) break;
         
        const best=await who.look(i,{positions:60000,ms:1500});
        if(gone()) return;
        if(best.move===g.moves[i]) continue;
        const mine=await who.look(i,{positions:60000,ms:1500,forced:g.moves[i]});
        if(gone()) return;
        if(chance(best.score)-chance(mine.score)>=.1) moments.push({i,move:best.move,score:best.score,before:best.before});
      }
      g.review={curve:run.curve.map(v=>Math.round(1000*v)/1000),moments:moments.sort((a,b)=>a.i-b.i)};
      save();
    } catch {}
    finally { who.end(); if(look===run) { look=null; picture(); } }
  }
   
  function verdict({i,move,score,before},less=0) {
     
    const p=positions[i], m=g.moves[i], mine=p.turn===g.me, bad=less<2&&R.bad(p,m,move), good=mine&&!less&&R.good(p,move,{score,before,last:took(i)});
    const cost=!bad?'':bad.key==='allows'?mine?X.allows:'':(mine?X.loses:X.drops).replace('{x}',(mine?X.lose:X.win)[Math.abs(bad.at[0])-1]);
    const did=ltr(san(p,m,letters));
    return (!mine&&cost?did+' ·':(mine?X.you:X.they).replace('{m}',did))+(cost?' '+cost:'')+' '+X.better.replace('{m}',ltr(san(p,move,letters)))+(good?' '+because(good)+'.':'');
  }
  function picture() {
    const box=$('ch-review'), r=g.review||look;
    if(!g.reason||!r||g.moves.length<4) return put('ch-review','');
    const n=g.moves.length, me=g.friend?Friends.local?1:g.me:g.me, W=300, H=96, x=i=>Math.round(i/n*W*10)/10, y=v=>Math.round((1-(me>0?v:1-v))*H*10)/10;
    const c=r.curve, line=c.map((v,i)=>x(i)+' '+y(v)).join('L'), dots=g.review?.moments||[];
    const people=[me,-me].map(p=>g.friend?color(p):sideName(p));
    put('ch-review',`<h3>${X.curve}</h3>
      <div class="ch-curve" dir="ltr"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${c.length>1?`<path class="ch-mine" d="M0 ${H}L${line}L${x(c.length-1)} ${H}Z"/><path class="ch-line" d="M${line}"/>`:''}
      <path class="ch-even" d="M0 ${H/2}H${W}"/></svg><b>${people[0]}</b><b>${people[1]}</b>${dots.map((d,k)=>`<i style="left:${x(d.i+1)/W*100}%;top:${y(c[d.i+1])/H*100}%">${k+1}</i>`).join('')}<u hidden></u><em hidden></em></div>
      ${g.review?`<h3>${X.moments}</h3>${dots.length?'<ol>'+dots.map((d,k)=>{
        const p=positions[d.i], mine=p.turn===g.me;
        return `<li><button type="button" data-moment="${k}"><i>${k+1}</i><span>${(mine?X.you:X.they).replace('{m}',ltr(san(p,g.moves[d.i],letters)))} ${X.better.replace('{m}',ltr(san(p,d.move,letters)))}</span></button></li>`;
      }).join('')+'</ol>':`<p>${X.calm}</p>`}`:`<p>${X.reading}</p>`}`);
    const now=box.querySelector('u');
    now.hidden=at===undefined; now.style.left=100*(at||0)/n+'%';
    box.querySelectorAll('[data-moment]').forEach((b,k)=>b.setAttribute('aria-pressed',moment===dots[k]));
  }
  $('ch-review').onclick=e=>{
    const b=e.target.closest('[data-moment]'), c=e.target.closest('.ch-curve');
    if(b) { const d=g.review.moments[+b.dataset.moment]; step(d.i,d); revealBoard(); }
    else if(c) { const r=c.getBoundingClientRect(); step(Math.round((e.clientX-r.left)/r.width*g.moves.length)); }
  };

   
  $('ch-review').onpointermove=e=>{
    const c=e.target.closest('.ch-curve'), label=$('ch-review').querySelector('em');
    if(!label) return;
    const r=c?.getBoundingClientRect(), n=c&&Math.round((e.clientX-r.left)/r.width*g.moves.length);
    label.hidden=e.pointerType!=='mouse'||!n;
    if(!label.hidden) { label.textContent=positions[n-1].full+(positions[n-1].turn>0?'. ':'… ')+notation[n-1]; label.style.left=100*n/g.moves.length+'%'; }
  };
  $('ch-review').onpointerleave=()=>{const label=$('ch-review').querySelector('em');if(label) label.hidden=true;};

   
  function menu() {
    const row=(what,word)=>'<button type="button" data-do="'+what+'">'+word+'</button>', full=document.fullscreenElement||root.classList.contains('ch-full');
    dialog.classList.add('ch-list');
    dialog.innerHTML=row('flip',T.flip)+(document.fullscreenEnabled?row('full',full?X.unfull:X.full):'')+
      (g.friend||!C.moves(positions[shown()]).length?'':row('best',X.ask))+(g.friend||!editor?'':row('arrange',X.setUp))+(g.moves.length||g.fen?row('link',X.link)+row('pgn',T.copy):'')+
      (g.friend?'':'<label><input type="checkbox"'+(g.danger?' checked':'')+'><span>'+X.danger+'</span></label>')+row('close',T.done);
    const act={flip:()=>{dialog.close();g.flip=!g.flip;save();draw();},full:()=>{dialog.close();fill(!full);},pgn:()=>copy(dialog.querySelector('[data-do=pgn]')),link:()=>clip(dialog.querySelector('[data-do=link]'),address()),best,arrange,close:()=>dialog.close()};
    dialog.onclick=e=>{
      if(e.target===dialog) return dialog.close();
      act[e.target.closest('button')?.dataset.do]?.();
    };
    dialog.onchange=e=>{if(e.target.type==='checkbox') {g.danger=e.target.checked;save();draw();}};
    dialog.showModal();
  }
  $('ch-menu').onclick=menu;
   
 
  function load({fen,moves,lesson}) {
    let a=C.parse(fen); const keys=[];
    for(const m of moves) { keys.push(C.key(a)); a=after(a,m); }
    stop(true); clear(); note.textContent='';
    const side=lesson?(lesson[1]==='w'?1:-1):g.side;
    g={...initial(lesson?side:a.turn,0,lesson?+lesson[2]:g.level,lesson?{}:g.stats,g.look,0,g.danger),side,moves:[...moves],times:moves.map(()=>[0,0]),again:true};
    if(fen&&fen!==C.start) g.fen=fen;
    g.linked=hash()+(lesson?lesson[0]:'');
    if(lesson)g.practice=true;
    history.replaceState(lesson?{practice:g.linked}:null,'',location.pathname+location.search+g.linked);
    const over=C.end(a,keys);
    if(over) { g.reason=over; g.winner=over==='mate'?-a.turn:0; }
    present(); rebuild(); update(); revealBoard();
    if(over) lookBack();
  }
  async function arrange() {
    dialog.close(); stop(); cancelHint();
    const erased='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 16 15 5a2 2 0 0 1 3 0l3 3a2 2 0 0 1 0 3L11 21H8l-4-4zM9 11l7 6m-5 4h10"/></svg>';
    let made;
    try { made=await (await import(editor)).edit({C,Board:ChessBoard,dialog,T,X,letters:T.letters,art,look:{...g.look,pieces:chosen()},position:positions[shown()],side:facing(),erase,close:sty.dataset.close,icon:erased}); } catch {}
    if(made) load(made); else update();
  }
   
  const address=()=>(document.querySelector('link[rel=canonical]')?.href||location.origin+location.pathname)+hash(), hash=()=>'#game='+
    g.moves.map(m=>C.uci(m).replace(/[qrbn]$/,x=>x.toUpperCase())).join('')+(g.fen?'&fen='+g.fen.replaceAll(' ','_'):'');
  function fromAddress() {
    const part=/^#game=((?:[a-h][1-8][a-h][1-8][QRBN]?)*)(?:&fen=([\w/-]{20,99}))?$/.exec(practice?location.hash.slice(0,practice.index):location.hash);
    if(!part) return;
    try {
      const fen=part[2]&&C.read(part[2].replaceAll('_',' '))?.fen, moves=[];
      if(part[2]&&!fen) return;
      let a=C.parse(fen);
      const start=fen&&C.fen(a);  
      for(const u of part[1].match(/....[QRBN]?/g)||[]) {
        const m=C.moves(a).find(m=>C.uci(m)===u.toLowerCase());
        if(!m) return;
        moves.push(m); a=after(a,m);
      }
      return {fen:start,moves,lesson:practice};
    } catch {}
  }
  addEventListener('hashchange',()=>{if(location.hash.startsWith('#game=')) location.reload();});
   
  async function best() {
    const n=shown(), p=positions[n], all=Math.min(3,C.moves(p).length), who=adviser(), found=[];
    const value=v=>Math.abs(v)>29000?'#'+Math.ceil((30000-Math.abs(v))/2):(Math.abs(v)<5?'':v>0?'+':'−')+(Math.abs(v)/100).toFixed(1);
    const line=x=>{ let a=after(p,x.move), out=''; for(const u of (x.line||[]).slice(1,6)) { const m=typeof u==='number'?u:C.moves(a).find(m=>C.uci(m)===u); if(!m||!C.moves(a).includes(m)) break; out+=san(a,m,letters)+' '; a=after(a,m); } return out.trim(); };
    const show=busy=>{
      dialog.innerHTML='<ol class="ch-best" aria-label="'+X.ask+'">'+found.map(x=>'<li><b dir="ltr">'+san(p,x.move,letters)+'</b><span dir="ltr">'+line(x)+'</span><i dir="ltr">'+value(x.score*p.turn)+'</i></li>').join('')+
        (busy?'<li>'+T.thinking+'</li>':'')+'</ol><button type="button">'+T.done+'</button>';
    };
    dialog.classList.add('ch-list'); show(true);
    dialog.onclick=e=>{if(e.target===dialog||e.target.closest('button')) dialog.close();};
    if(!dialog.open) dialog.showModal();
    try {
      while(found.length<all&&dialog.open) {
        const r=await who.look(n,{positions:60000,ms:1500,count:all,skip:found.map(x=>x.move)});
        if(r.best) { found.push(...r.best.slice(0,all)); break; }
        found.push({move:r.move,score:r.score,line:r.pv});
        if(dialog.open&&dialog.querySelector('.ch-best')) show(found.length<all);
      }
    } catch {}
    finally { who.end(); if(dialog.open&&dialog.querySelector('.ch-best')) show(false); }
  }
   
  async function fill(on) {
    root.classList.toggle('ch-full',on);
    try { if(on) await root.requestFullscreen?.(); else if(document.fullscreenElement) await document.exitFullscreen(); } catch {}
    if(!on) revealBoard(); else scrollTo({top:0,behavior:'instant'});
  }
  document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement) {root.classList.remove('ch-full');revealBoard();}});
   
  const sty=$('sty'), samples=()=>sty.querySelectorAll('.ch-sw').forEach(b=>{
    const set=b.dataset.k==='pieces'?b.dataset.v:undefined, [,rook,king]=b.querySelectorAll('i');
    rook.innerHTML=art(-2,set); king.innerHTML=art(6,set);
  }), swatches=()=>{
    const row=(k,title,all)=>'<div data-row="'+k+'" data-caption="'+title+'">'+all.map((v,n)=>
      '<button class="sw ch-sw" data-k="'+k+'" data-v="'+v+'" aria-label="'+title+': '+(X[v]||n+1)+'" aria-pressed="'+((g.look?.[k]||'')===v)+'"><span class="ch-board" data-board="'+(k==='board'?v:g.look?.board||'')+'"><i></i><i class="ch-dark"></i><i class="ch-dark"></i><i></i></span></button>').join('')+'</div>';
    sty.innerHTML=row('board',X.board,['','walnut','book'])+row('pieces',X.set,['','engraved','carved']);
    samples();
  };
   
  $('style').onclick=()=>{swatches();sty.showModal();Promise.all(['engraved','carved'].map(fetchSet)).then(samples);};
  sty.onclick=e=>{
    const b=e.target.closest('[data-v]');
    if(b) { g.look={...g.look,[b.dataset.k]:b.dataset.v}; save(); draw(); fetchSet(b.dataset.v).then(draw); }
    if(b||e.target===sty) sty.close();
  };
  function copy(button) {
    const result=!g.reason?'*':!g.winner?'1/2-1/2':g.winner>0?'1-0':'0-1';
    const tags={Event:'SoliCards',Site:'https://solicards.com',Date:g.date,Round:'-',White:sideName(1)||T.white,Black:sideName(-1)||T.black,Result:result,...(g.fen?{SetUp:'1',FEN:C.fen(positions[0])}:{})};
    const pgn=Object.entries(tags).map(([k,v])=>'['+k+' "'+v+'"]').join('\n')+'\n\n'+
      g.moves.map((m,i)=>(positions[i].turn>0?positions[i].full+'. ':i?'':positions[i].full+'... ')+san(positions[i],m)).join(' ')+' '+result;
    clip(button,pgn);
  }
  async function clip(button,pgn) {
    try{await navigator.clipboard.writeText(pgn);button.textContent=T.copied;}
    catch{dialog.classList.remove('ch-list');dialog.innerHTML='<textarea readonly></textarea><button>'+T.done+'</button>';dialog.onclick=event=>{if(event.target.closest('button')) dialog.close();};
      if(!dialog.open) dialog.showModal();const field=dialog.querySelector('textarea');field.value=pgn;field.select();}
  }
  $('ch-pgn').onclick=()=>copy($('ch-pgn'));
  dialog.onpointerdown=e=>{ if(e.target===dialog) dialog.close(); };

   
  addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||!s||!Soli.gameKey(e,grid)) return;
    if(e.key==='Escape'&&!letter&&root.classList.contains('ch-full')&&!document.fullscreenElement&&!table.choosing) return fill(false);
    if(!own()||at!==undefined||doubt||table.choosing) { letter=''; return; }
    if(letter&&['Enter','Escape','Backspace'].includes(e.key)) {
      e.preventDefault(); e.stopPropagation();
      if(e.key==='Enter') {
        const typed=letter, m=C.find(s,typed,letters,list);
        letter='';
        if(m) return attempt(m);
        return say(ltr(typed)+' ?');
      }
      letter=e.key==='Escape'?'':letter.slice(0,-1);
    } else if(!e.repeat&&/^[\p{L}\p{M}\d=+#-]$/u.test(e.key)&&letter.length<9) letter+=e.key;
    else return;
    said=letter?ltr(letter)+' ⏎':''; notice();
  },true);
  addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.defaultPrevented||!s||!Soli.gameKey(e,grid)) return;
    const n={ArrowLeft:shown()-1,ArrowRight:shown()+1,Home:0,End:g.moves.length}[e.key];
    if(n===undefined||!g.moves.length) return;
    e.preventDefault(); step(n);
  });

  Friends.mount(C,{},(v,r)=>{
    pause(); stop(true); note.textContent=''; dialog.close();
    const old=g.friend&&g, same=old&&old.moves.length===r.moves.length&&old.moves.every((m,i)=>m===r.moves[i]);
    if(!same) look=null;  
    if(!same||r.end!=null&&!old.reason) present();
    const entering=!old&&Soli.keyboard;
     
     
    g={...initial(Friends.me(),r.minutes,g.level,{},g.look),friend:true,flip:old&&old.flip,moves:same?old.moves:r.moves.slice(),
      date:r.started ? localDate(new Date(r.started)) : old && r.moves.length ? old.date : localDate(),
      left:r.left,since:r.since,reason:r.end==null?'':r.reason||'draw',review:same?old.review:undefined,
      winner:r.end===0?1:r.end===1?-1:0};
    rebuild(); render();
    if(entering) grid.querySelector('[tabindex="0"]')?.focus(); fetchSet(g.look?.pieces).then(()=>chosen()&&draw());
    if(g.reason) lookBack();
  },()=>notation.at(-1),[T.white,T.black]);
  Friends.solo(()=>{
    try {
      const clocks=pair=>Array.isArray(pair) && pair.length===2 && pair.every(ms=>Number.isFinite(ms) && ms>=0);
      if (!Array.isArray(g.moves) || ![1,-1].includes(g.me) || !clocks(g.left) ||
          !Array.isArray(g.times) || g.times.length!==g.moves.length || !g.times.every(clocks) ||
          !g.stats || typeof g.stats!=='object' || !Number.isInteger(g.level) || g.level<1 || g.level>LAST) throw Error();
      let a=C.parse(g.fen);
      for (const m of g.moves) {
        if (!C.moves(a).includes(m)) throw Error();
        a=after(a,m);
      }
      rebuild();
       
      if (g.pending && (!Array.isArray(g.pending) || !g.pending.length ||
          !g.pending.every(m=>list.includes(m) && promo(m)))) delete g.pending;
      if (g.hint && !list.includes(g.hint.move)) delete g.hint;
      if (g.review && (g.review.curve?.length!==g.moves.length+1 || !g.review.moments?.every(d=>C.moves(positions[d.i]||s).includes(d.move)))) delete g.review;
    } catch {
      g=initial(1,0,+$('opt').dataset.initial || 3,{},{});
      rebuild();
    }
     
    const firstGame=location.hash==='#beginner';
    if (firstGame) g.level=1;
    const given=firstGame ? {moves:[]} : !g.linked&&fromAddress();
    if(given) { load(given); fetchSet(g.look?.pieces).then(()=>chosen()&&draw()); return; }
     
    if (!g.reason && g.minutes) g.since=stamp();
    update(); fetchSet(g.look?.pieces).then(()=>chosen()&&draw());
    if (!g.linked&&location.hash.startsWith('#game=')) note.textContent=X.badText;
    if (g.hint) advise();
    if (g.reason) lookBack();
  },()=>{
     
    const saved=g;
    g=initial(1,0,saved.level,{},saved.look);
    rebuild(); draw(); $('opt').value=g.level;
    g=saved; s=null;
  });
})(Chess,ChessReason,ChessArt);
