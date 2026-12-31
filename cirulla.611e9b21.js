 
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
const Cirulla = (() => {
   
  const matta = 16, suit = c => Math.floor(c / 10), rank = c => c % 10 + 1;
  const value = (c, wild) => c === matta ? wild : rank(c);
  const sum = (cards, wild) => cards.reduce((n,c) => n + value(c,wild), 0);
  const side = (s,p) => s.players === 4 ? p % 2 : p;
  const right = (s,p) => (p+1) % s.players;
  const seats = (n,fn) => Array.from({length:n}, (_,i) => fn(i));
  const pack = () => seats(40,i => i);
  const defaults = {players:4, early:false, low:true, tris:1, strict:false};
  function shuffle(a,random) {
    for (let i=a.length-1;i>0;i--) {
      const j = Math.floor(random()*(i+1));
      [a[i],a[j]] = [a[j],a[i]];
    }
    return a;
  }

  function bonuses(cards,o) {
    const out = [];
    if (cards.length !== 3) return out;
    for (const wild of cards.includes(matta) ? [7,1,2,3,4,5,6,8,9,10] : [7]) {
      const low = o.low && sum(cards,wild)<10;
      const tris = !!o.tris && cards.every(c => value(c,wild)===value(cards[0],wild));
      const points = (tris ? 10 : 0) + (low && (!tris || o.tris===2) ? 3 : 0);
      if (points) out.push({wild,points,low,tris});
    }
    return out;
  }
  function knocks(s) {
    return s.phase !== 'count' && !s.asked[s.turn] ? bonuses(s.hands[s.turn],s) : [];
  }
  function nextCall(s) {
    while (s.phase==='call' && !knocks(s).length) pass(s);
  }
  function pass(s) {
    s.asked[s.turn] = true;
    if (s.phase==='call') {
      s.turn=right(s,s.turn);
      if (s.turn===right(s,s.dealer)) s.phase='play';
    }
  }
  function packet(s) {
    s.hands = seats(s.players,()=>[]);
    s.open = seats(s.players,()=>false);
    s.asked = s.open.slice();
    s.turn = right(s,s.dealer);
    for (let i=0;i<3*s.players;i++) s.hands[(s.turn+i)%s.players].push(s.stock.pop());
    s.phase = s.early ? 'call' : 'play';
    nextCall(s);
  }
  function award(s,p,cards,b) {
    s.bonuses.push({...b,p,cards:cards.slice()});
    s.scope[side(s,p)] += b.points;
    if (cards.includes(matta)) s.wild = b.wild;
  }
  function deal(o={},random=Math.random,draw=()=>shuffle(pack(),random)) {
    const {players,early,low,tris,strict} = {...defaults,...o};
    const scores = o.scores?.slice() || seats(players===4 ? 2 : players,()=>0);
    const s = {players,early,low,tris,strict,scores,dealer:o.dealer ?? Math.floor(random()*players),
      scope:scores.map(()=>0),won:scores.map(()=>[]),piles:seats(players,()=>[]),markers:seats(players,()=>[]),
      bonuses:[],wild:7,last:null,taker:null,voids:0,moves:0};
    do {
      s.stock = draw();
      packet(s);
      s.table = s.stock.splice(-4).reverse();
      if (s.table.filter(c => rank(c)===1).length<2) break;
      s.voids++;
    } while (true);
    for (const points of [1,2]) {
      const wild = 7 + points*15 - sum(s.table,7);
      if (wild!==7 && (!s.table.includes(matta) || wild<1 || wild>10)) continue;
      award(s,s.dealer,s.table,{points,wild});
      s.opening=s.table;
      collect(s,s.dealer,s.table,points);
      s.table=[];
      break;
    }
    return s;
  }
  function next(s,random) {
    return deal({...s,dealer:right(s,s.dealer)},random);
  }

  function takes(table,card,wild=7,strict=false) {
    if (!table.length) return [[]];
    const v=value(card,wild), out=[], chosen=[];
    const sweep=v===1 && !table.some(c=>value(c,wild)===1);
    if (v===1) {
      const aces=table.filter(c=>value(c,wild)===1);
      if (!aces.length) out.push(table.slice());
      if (strict) return aces.length ? aces.map(c=>[c]) : out;
    }
    const limit=Math.max(v,15-v);
    function search(i,total) {
      for (;i<table.length;i++) {
        const n=total+value(table[i],wild);
        if (n>limit) continue;
        chosen.push(table[i]);
        if ((n===v || n===15-v) && !(sweep && chosen.length===table.length))
          out.push(chosen.slice());
        if (n<limit) search(i+1,n);
        chosen.pop();
      }
    }
    search(0,0);
    return out.length ? out : [[]];
  }
  function actions(s) {
    if (s.phase==='count') return [];
    const moves=knocks(s).map(b=>({knock:b.wild}));
    if (s.phase==='call') return moves.concat({pass:true});
    for (const card of s.hands[s.turn])
      for (const take of takes(s.table,card,s.wild,s.strict)) moves.push({card,take});
    return moves;
  }
  function collect(s,p,cards,points) {
    s.taker=p;
    s.piles[p].push(...cards);
    s.won[side(s,p)].push(...cards);
    s.markers[p].push(...cards.slice(0,points));
  }
  function play(s,a) {
    if (!a || s.phase==='count') return false;
    const p=s.turn, h=s.hands[p];
    if (a.knock || a.pass) {
      const b=knocks(s).find(b=>b.wild===a.knock);
      if (b) {
        award(s,p,h,b);
        s.open[p]=true;
      } else if (!a.pass || s.phase!=='call') return false;
      pass(s);
      nextCall(s);
      return true;
    }
    if (s.phase!=='play' || !h.includes(a.card) || !Array.isArray(a.take)) return false;
    const take=takes(s.table,a.card,s.wild,s.strict).find(t=>t.length===a.take.length && t.every(c=>a.take.includes(c)));
    if (!take) return false;
    s.asked[p]=true;
    h.splice(h.indexOf(a.card),1);
    const final=++s.moves===36;
    const sweep=take.length && take.length===s.table.length && !final ? 1 : 0;
    s.last={p,card:a.card,take,sweep};
    if (take.length) {
      collect(s,p,[a.card,...take],sweep);
      s.scope[side(s,p)]+=sweep;
      s.table=s.table.filter(c=>!take.includes(c));
      s.presa=s.last;
    } else s.table.push(a.card);
    s.turn=right(s,p);
    if (final) {
      s.rest=s.table;
      if (s.rest.length) collect(s,s.taker,s.rest,0);
      s.table=[];
      count(s);
    } else if (!s.hands[s.turn].length) packet(s);
    return true;
  }

  const prime = c => [0,16,12,13,14,15,18,21,10,10,10][rank(c)];
  function points(cards) {
    const best=[null,null,null,null];
    let denari=0;
    for (const c of cards) {
      const i=suit(c);
      if (i===3) denari++;
      if (best[i]===null || prime(c)>prime(best[i])) best[i]=c;
    }
    const primiera=best.includes(null) ? 0 : best.reduce((v,c)=>v+prime(c),0);
    let run=0;
    while (run<6 && cards.includes(30+run)) run++;
    return {cards:cards.length,denari,best,primiera,settebello:+cards.includes(36),
      piccola:run<3 ? 0 : run,grande:[37,38,39].every(c=>cards.includes(c)) ? 5 : 0};
  }
  function leader(values) {
    const max=Math.max(...values), i=values.indexOf(max);
    return values.lastIndexOf(max)===i ? i : null;
  }
  function count(s) {
    const rows=s.won.map(points);
    for (const key of ['cards','denari','primiera']) {
      const who=leader(rows.map(r=>r[key]));
      rows.forEach((r,i)=>r[key+'Point']=+(i===who && r[key]>0));
    }
    rows.forEach((r,i)=>{
      r.scope=s.scope[i];
      r.total=r.scope+r.cardsPoint+r.denariPoint+r.primieraPoint+r.settebello+r.piccola+r.grande;
      s.scores[i]+=r.total;
    });
    s.rows=rows;
    s.cappotto=rows.findIndex(r=>r.denari===10);
    s.winner=s.cappotto>=0 ? s.cappotto : Math.max(...s.scores)>=51 ? leader(s.scores) : null;
    s.phase='count';
  }

   
  function view(s) {
    return {...s,order:undefined,stock:s.stock.length,hands:s.hands.map((h,i)=>i===s.turn || s.open[i] ? h : h.map(()=>null))};
  }
  function unseen(v) {
    const seen=new Set([...v.won.flat(),...v.table,...v.hands.flat()]);
    return pack().filter(c=>!seen.has(c));
  }
  function greedy(v,moves,level) {
    const p=v.turn, team=side(v,p), hand=v.hands[p];
    const missing=level===3 ? unseen(v) : [];
    const sevens=missing.filter(c=>rank(c)===7).length;
    const worth=c=>1 + (suit(c)===3 ? 3 : 0) + (c===36 ? 8 : 0) +
      (level===3 ? (prime(c)-10)*0.22 + (rank(c)===7 ? (5-sevens)*0.45 : 0) : 0);
    function rating(a) {
      if (a.knock) {
        const b=bonuses(hand,v).find(b=>b.wild===a.knock);
        return 1000+b.points*100+(level>1 && a.knock===1 ? 12 : 0);
      }
      if (a.pass) return -1;
      const {card,take}=a;
      if (level===1) return take.length;
      const ace=value(card,v.wild)===1, clear=take.length && take.length===v.table.length;
      let score=take.length ? [card,...take].reduce((n,c)=>n+worth(c),0) : -worth(card)*0.6;
      if (clear && v.moves<35) score+=10;
      else if (ace) score-=4;
      if (level===2 || clear) return score;
      const left=take.length ? v.table.filter(c=>!take.includes(c)) : v.table.concat(card);
      const total=sum(left,v.wild);
      const danger=c=>{
        const n=value(c,v.wild);
        return n===total || n+total===15 || (n===1 && !left.some(x=>value(x,v.wild)===1));
      };
      const next=right(v,p), partner=(p+2)%v.players;
      if (v.moves<34) {
        const pool=v.open[next] ? v.hands[next] : missing;
        const risk=pool.filter(danger).length/Math.max(1,pool.length);
        score-=v.open[next] ? (risk ? 15 : 0) : 24*risk;
        if (v.players===4 && v.open[partner] && v.hands[partner].some(danger)) score+=3;
      }
      const coins=v.won[team];
      for (const c of [card,...take]) if (take.length && suit(c)===3) {
        const run=rank(c)<=3 ? [30,31,32] : rank(c)>=8 ? [37,38,39] : [];
        score+=run.filter(x=>coins.includes(x)).length*2;
      }
      return score;
    }
    let top=-Infinity, pick;
    for (const a of moves) {
      const score=rating(a);
      if (score>top) { top=score; pick=a; }
    }
    return pick;
  }
   
  function search(v,moves,seed) {
    const pool=unseen(v), team=side(v,v.turn);
    const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    const scores=moves.map(()=>0);
    for (let k=0;k<(pool.length>1 ? 6 : 1);k++) {
      shuffle(pool,random);
      let i=0;
      const hands=v.hands.map(h=>h.map(c=>c===null ? pool[i++] : c));
      moves.forEach((a,j)=>{
        const t={...v,stock:[],hands:hands.map(h=>h.slice()),table:v.table.slice(),
          scores:v.scores.slice(),scope:v.scope.slice(),won:v.won.map(h=>h.slice()),
          markers:v.markers.map(h=>h.slice()),piles:v.piles.map(h=>h.slice()),asked:v.asked.slice(),
          bonuses:v.bonuses.slice(),open:v.open.slice()};
        play(t,a);
        while (t.phase!=='count') {
          if (!play(t,greedy(t,actions(t),2))) throw Error('Invalid continuation');
        }
        const values=t.rows.map(r=>r.total);
        scores[j]+=values[team]-Math.max(...values.filter((_,x)=>x!==team))+
          (t.winner===null ? 0 : t.winner===team ? 24 : -24);
      });
    }
    return greedy(v,moves.filter((_,i)=>scores[i]===Math.max(...scores)),3);
  }
  function choose(v,level=2,seed=1) {
    const moves=actions(v);
    if (moves.length<2) return moves[0];
    if (level===3 && !v.stock && !moves[0].knock) return search(v,moves,seed);
    return greedy(v,moves,level);
  }
  return {matta,suit,rank,value,side,pack,defaults,bonuses,knocks,deal,next,takes,actions,
    play,prime,points,leader,count,view,choose};
})();
if (typeof module!=='undefined') module.exports=Cirulla;
(() => {
  const $ = id => document.getElementById(id);
  const cfg = JSON.parse($('cfg').textContent), {t:T,options} = cfg;
  const R = Cirulla, board=$('board'), panel=$('rulesBox'), sty=$('sty');
  const view=deckView(cfg), key='solicards-'+cfg.game;
  const read=(k,fallback)=>{
    try { return JSON.parse(Soli.store.getItem(k)) ?? fallback; } catch { return fallback; }
  };
  const write=(k,v)=>Soli.store.setItem(k,JSON.stringify(v));
  const valid=o=>o && options.every(({id,values})=>values ? values.includes(o[id]) : typeof o[id]==='boolean');
  const saved=s=>valid(s) && s.hands?.length===s.players && s.piles?.every(Array.isArray) && Array.isArray(s.table) && Array.isArray(s.stock);
  Soli.store.register(key,saved);
  Soli.store.register(key+'-rules',valid);
  Soli.store.register(key+'-names',Array.isArray);
  Soli.store.register(key+'-opt',n=>[1,2,3].includes(n));
  const rules=read(key+'-rules',{...R.defaults});
  let s=read(key,null), level=read(key+'-opt',2);
   
  function start(o) {
    const next=R.deal(o), order=[];
    for (let i=0;i<3*next.players;i++) order.push(next.hands[(next.dealer+1+i)%next.players][Math.floor(i/next.players)]);
    next.order=next.stock.concat((next.opening || next.table).slice().reverse(),order.reverse());
    return next;
  }
  const initial=!s;
  if (!s) s=start(rules);
  const seats=CardReview.seats(cfg,s.players,render,true);
  const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
  const name=p=>esc(seats.names[p && s.players>2 ? s.players-p : p]);
  const team=i=>s.players===4 ? (i?T.theirs:T.ours) : name(i);
  const label=c=>view.pack.ranks[R.rank(c)-1]+' '+view.pack.of+' '+view.pack.suits[R.suit(c)];
  const details=document.createElement('dialog');
  details.className='ciDetails rules';
  details.setAttribute('aria-label',T.result);
  board.parentElement.after(details);
  let timer, pending, selected, index, hint, waiting, choice, opening;
  const done=()=>s.phase==='count';
  const mine=()=>!done() && !s.turn && !waiting;
  const offers=()=>R.knocks(s).sort((a,b)=>b.points-a.points);
  const moves=()=>selected==null ? [] : R.takes(s.table,selected,s.wild,s.strict);
  const decl=(cards,wild)=>cards.includes(R.matta) && wild!==7 ? T.wild+' = '+wild : '';
  const points=n=>n+' '+(n===1?T.point:T.points);
  const row=cards=>cards.map(label).join(', ');
  function card(c,extra='',by) {
    if (c==null) return '<span class="card" role="img" aria-label="'+T.covered+'"><i class="back"></i></span>';
    return '<span class="card up '+extra+'" role="img" aria-label="'+label(c)+'" data-c="'+c+'"'+
      (by==null?'':' data-by="'+by+'"')+'><i class="face" style="--s:'+R.suit(c)+';--r:'+(R.rank(c)-1)+'"></i></span>';
  }
  function pile(p) {
    const n=opening ? 0 : s.piles[p].length, last=(s.presa?.p ?? (s.opening ? s.dealer : -1))===p;
    const marks=s.markers[p], show=marks.at(-1);
    if (done()) return '<div class="ciPile" data-pile="'+p+'">'+(last?T.lastTake:'')+'</div>';
    const count=last ? T.lastTake : '';
    return '<div class="ciPile" data-pile="'+p+'">'+(n ?
      card(show)+'<span>'+count+(marks.length ? (count?'<br>':'')+T.sweeps+' '+marks.length : '')+'</span>' : '')+'</div>';
  }
  function hand(p) {
    const h=s.hands[p].filter(c=>p!==s.turn || pending?.card!==c);
    const on=!done() && p===s.turn, seen=!p || s.open[p] || done();
    const bonus=s.open[p] && s.bonuses.findLast(b=>b.p===p && b.cards.length===3);
    const text=bonus ? (decl(h,s.wild) || (bonus.points===13?T.both:bonus.tris?T.three:T.bonus))+' · +'+bonus.points : '';
    const spread=done() ? s.piles[p].filter(c=>!s.rest.includes(c) && !s.last.take.includes(c) && c!==s.last.card) : [];
    const cards=done() ? spread.map(c=>card(c)).join('') : h.map(c=>{
      const mark=hint?.knock || c===selected || c===hint?.card ? 'ciLit' : '';
      if (p) return card(seen?c:null);
      return '<button data-pick="'+c+'" aria-label="'+label(c)+'" aria-pressed="'+(selected===c)+'"'+
        (mine() && s.phase==='play'?'':' disabled')+'>'+card(c,'mine '+mark)+'</button>';
    }).join('');
    const stamp='<div class="ciName'+(on?' on':'')+'" data-seat="'+p+'">'+name(p)+'</div>';
    const fan='<div style="--held:'+Math.max(1,spread.length)+'" class="ciHand'+(!on && !seen?' shade':'')+'" data-hand="'+p+'">'+cards+'</div>';
    const note='<div class="ciCall">'+(done() ? (s.piles[p].length ? T.cards+' '+s.piles[p].length : '') : text)+'</div>';
    return p ? '<section>'+stamp+fan+note+pile(p)+'</section>' :
      '<section class="ciMine"><div>'+stamp+note+'</div>'+fan+pile(p)+'</section>';
  }
  function centre() {
    const last=done()?s.last:pending;
    const table=opening ? s.opening : done() ? [...s.rest,...last.take].filter(c=>c!==last.card) : s.table.slice();
    if (last) {
      const left=last.p===s.players-1 && s.players>2;
      table.splice(left?0:last.p===1 && s.players>2 ? table.length : Math.floor(table.length/2),0,last.card);
    }
    const take=last?.take || hint?.take || moves()[index] || [];
    const lit=c=>take.includes(c) || last?.card===c || opening;
    const played=!last && s.last && !s.last.take.length ? s.last : last;
    const named=table.includes(R.matta) && s.wild!==7;
    const w=board.clientWidth*(innerHeight<=490 && innerWidth>=620 ? .64 : 1)-24;
    const cw=Math.min(named && !wide() ? unit-12 : unit,Math.floor((w+8)/Math.max(1,table.length)-8));
    return '<div class="ciTable'+(named?' ciDeclared':'')+(hint?.take && !take.length?' ciTarget':'')+'" style="--cw:'+Math.max(23,cw)+'px">'+
      table.map(c=>'<div class="'+(last?.card===c?(last.p===0?'ciSouth':s.players===2 || last.p===2 && s.players===4?'ciNorth':''):'')+'">'+
        card(c,lit(c)?'ciLit':played?.card===c?'drawn':'',played?.card===c?played.p:null)+
        (c===R.matta && s.wild!==7?'<span>'+T.wild+' '+s.wild+'</span>':'')+'</div>').join('')+'</div>';
  }
  function outcome() {
    const best=s.winner ?? R.leader(s.scores);
    if (best==null) return T.even+' · '+T.againDeal;
    const title=team(best);
    if (s.cappotto>=0) return T.coat+' · '+title;
    return (s.winner==null ? title+' '+T.ahead : s.players===4 ? T.won[best?2:1] : best ? T.won[3]+' '+title : T.won[0])+' · '+points(s.scores[best]);
  }
  function actions() {
    const button=(k,text,primary=false,lit=false)=>'<button data-do="'+k+'" class="'+(primary?'act primary ':'')+(lit?'ciLit':'')+'">'+text+'</button>';
    if (done()) return button('result',T.result,true)+(s.winner==null?button('next',T.nextDeal):'');
    if (!mine()) return '';
    if (selected!=null) {
      const list=moves();
      return button('confirm',list[index].length?T.take:T.leave,true,!!hint)+
        (list.length>1?button('cycle',T.other+' '+(index+1)+'/'+list.length):'');
    }
    const opts=offers(), b=opts[choice];
    if (!b) return '';
    return button('knock',T.knock+' +'+b.points,true,!!hint?.knock)+
      (opts.length>1 || b.wild!==7 ? '<label>'+T.wild+' <select data-value>'+opts.map((a,i)=>
        '<option value="'+i+'"'+(i===choice?' selected':'')+'>'+a.wild+'</option>').join('')+'</select></label>' : '')+
      (s.phase==='call'?button('pass',T.passKnock):'');
  }
  function render() {
    const names=s.hands.map((_,p)=>p).slice(1).reverse();
    const score=s.scores.map((n,i)=>team(i)+' '+n+(!done() && !opening && s.scope[i]?' +'+s.scope[i]:'')).join(' · ');
    const status=done()?outcome():opening?T.dealer+' · '+name(s.dealer)+' +'+s.bonuses[0].points :
      T.dealer+' · '+name(s.dealer);
    board.dataset.turn=done()?'end':mine()?'me':'other';
    board.dataset.phase=s.phase;
    board.classList.toggle('finished',done());
    board.innerHTML='<header class="ciScore"><span>'+status+'</span><span>'+score+'</span></header>'+
      '<div class="ciOthers">'+names.map(hand).join('')+'</div>'+centre()+
      '<div class="ciActions" role="status">'+actions()+'</div>'+hand(0);
    $('hint').disabled=!mine();
    Computer.free(mine() || done());
  }
  function advance() {
    write(key,s);
    if (!done() && !mine()) timer=setTimeout(()=>move(R.choose(R.view(s),level)),Computer.delay(850));
  }
  const pileAt=p=>board.querySelector('[data-pile="'+p+'"]');
  function clearChoice() { pending=selected=hint=null; index=choice=0; waiting=opening=false; }
  function move(a) {
    const p=s.turn, origin=Travel.spot(board.querySelector('[data-hand="'+p+'"]'));
    if (!p) { Computer.keep(); Soli.played(); }
    clearChoice();
    if (a.card==null) {
      R.play(s,a);
      render();
      advance();
      return;
    }
    pending={...a,p}; waiting=true;
    Travel.draw(render,{from:()=>origin});
    timer=setTimeout(()=>{
      R.play(s,a);
      if(done()) Soli.told((s.winner ?? R.leader(s.scores))===0);
      clearChoice();
      Travel.draw(render,{to:()=>pileAt(s.taker)});
      advance();
    },Computer.delay(a.take.length ? 880 : 510));
  }
  function reset(show=false) {
    clearTimeout(timer);
    clearChoice();
    seats.resize(s.players);
    fit();
    if (show && s.opening) {
      opening=waiting=true;
      render();
      write(key,s);
      timer=setTimeout(()=>{
        opening=waiting=false;
        Travel.draw(render,{to:()=>pileAt(s.dealer)});
        advance();
      },Computer.delay(1500));
    } else { render(); advance(); }
  }
  function result() {
    const last=s.last;
    let html='<h2>'+outcome()+'</h2><p>'+T.playedCard+' · '+name(last.p)+' · '+label(last.card)+
      (last.take.length?' + '+row(last.take):'')+'</p>';
    if (s.presa && !last.take.length) html+='<p>'+T.lastTake+' · '+name(s.presa.p)+' · '+row([s.presa.card,...s.presa.take])+'</p>';
    if (s.rest.length) html+='<p>'+T.rest+' · '+name(s.taker)+' · '+row(s.rest)+'</p>';
    html+=s.rows.map((r,i)=>{
      const list=s.bonuses.filter(b=>R.side(s,b.p)===i);
      const bonus=list.map(b=>{
        const title=b.cards.length===4?T.opening:b.tris && b.low?(b.points===13?T.both:T.onlyThree):b.tris?T.three:T.bonus;
        const wild=decl(b.cards,b.wild);
        const sum=b.cards.reduce((n,c)=>n+R.value(c,b.wild),0);
        return '<p><b>'+name(b.p)+' · '+title+(b.points===13?' · 3 + 10 = 13':' +'+b.points)+'</b><br>'+row(b.cards)+(b.low || b.cards.length===4?' = '+sum:'')+(wild?'<br>'+wild:'')+'</p>';
      }).join('');
      const line=(k,v)=>'<div><span>'+k+'</span><b>'+v+'</b></div>';
      const best=r.best.map((c,j)=>view.pack.suits[j]+' · '+(c==null?'0':view.pack.ranks[R.rank(c)-1]+' ('+R.prime(c)+')')).join(', ');
      const normal=r.scope-list.reduce((n,b)=>n+b.points,0);
      return '<section><h3>'+team(i)+' · '+points(s.scores[i])+'</h3>'+bonus+
        line(T.sweeps,normal)+line(T.cards+' ('+r.cards+')',r.cardsPoint)+line(T.coins+' ('+r.denari+')',r.denariPoint)+
        line(T.seven,r.settebello)+line(T.prime+' ('+(r.primiera || T.absent)+')',r.primieraPoint)+'<p>'+best+'</p>'+
        line(T.small+(r.piccola?' · '+Array.from({length:r.piccola},(_,j)=>view.pack.ranks[j]).join(', '):''),r.piccola)+
        line(T.great,r.grande)+line(T.deal,r.total)+line(T.match,(s.scores[i]-r.total)+' + '+r.total+' = '+s.scores[i])+
        '<p>'+row(s.won[i])+'</p></section>';
    }).join('');
    details.innerHTML='<button class="done">'+T.done+'</button>'+html;
    details.showModal();
    details.scrollTop=0;
  }
  details.onclick=e=>{if(e.target===details || e.target.closest('.done')) details.close();};
  board.onchange=e=>{if(e.target.matches('[data-value]')) {choice=+e.target.value; hint=null; render();}};
  board.onclick=e=>{
    const b=e.target.closest('button');
    if (!b || b.disabled || waiting) return;
    const action=b.dataset.do;
    if (action==='result') return result();
    if (action==='next') {
      Computer.forget();
      s=start({...s,dealer:(s.dealer+1)%s.players});
      return reset(true);
    }
    if (!mine()) return;
    hint=null;
    if (action==='knock') return move({knock:offers()[choice].wild});
    if (action==='pass') return move({pass:true});
    if (action==='confirm') return move({card:selected,take:moves()[index]});
    if (action==='cycle') {
      const list=moves();
      index=(index+1)%list.length;
      b.textContent=T.other+' '+(index+1)+'/'+list.length;
      for (const e of board.querySelectorAll('.ciTable [data-c]'))
        e.classList.toggle('ciLit',list[index].includes(+e.dataset.c));
      board.querySelector('[data-do="confirm"]').classList.remove('ciLit');
      return;
    }
    selected=selected===+b.dataset.pick ? null : +b.dataset.pick;
    index=0;
    render();
  };
  $('hint').onclick=()=>{
    hint=R.choose(R.view(s),3);
    if (hint.knock) {
      selected=null;
      choice=offers().findIndex(b=>b.wild===hint.knock);
    } else if (selected!=null) {
      selected=hint.card;
      index=moves().findIndex(a=>a.join()===hint.take.join());
    }
    render();
  };
  Computer.undo(()=>s,was=>{s=was;reset();});
  $('new').onclick=()=>{
    const fresh=()=>{Computer.forget();s=start(rules);reset(true);};
    if (!done() && (s.moves || s.bonuses.length || s.scores.some(Boolean))) Soli.confirmNew(T,fresh);
    else fresh();
  };
  $('opt').value=String(level);
  $('opt').onchange=e=>write(key+'-opt',level=+e.target.value);
  $('rules').onclick=()=>{
    panel.innerHTML=PackControls.rules(options,rules,T)+'<button data-replay>'+T.replay+'</button>';
    panel.querySelector('[data-replay]').disabled=rules.players!==s.players || !s.order;
    panel.showModal();
  };
  panel.onclick=e=>{
    if (e.target.closest('[data-replay]')) {
      panel.close();
      Soli.confirmNew(T,()=>{
        Computer.forget();
        const order=s.order;
        s=R.deal({...rules,dealer:s.dealer},Math.random,()=>order.slice());
        s.order=order;
        reset(true);
      });
    } else if (e.target===panel || e.target.closest('.done')) panel.close();
  };
  panel.onchange=e=>{
    const k=e.target.dataset.o;
    if (!k) return;
    rules[k]=e.target.type==='checkbox'?e.target.checked:+e.target.value;
    write(key+'-rules',rules);
    panel.querySelector('[data-replay]').disabled=rules.players!==s.players || !s.order;
  };
  const look={table:'green',back:'black',cards:'classic',...read('solicards-look',{})};
  const wide=()=>innerWidth>=1000 && innerHeight>=600;
  let unit;
  function fit() {
    const top=board.getBoundingClientRect().top+scrollY;
    const room=Math.max(346,Math.min(860,Soli.height()-top-(innerWidth>760?32:12)));
     
     
    const overhead=innerWidth>760 ? 205 : 184;
    unit=wide() ? Math.min(97,Math.floor((room-144)/(2.5*1.783))) :
      Math.max(32,Math.min(97,Math.floor((room-overhead)/5.5),Math.floor((board.clientWidth-38)/5)));
    board.style.setProperty('--ciRoom',room+'px');
    board.style.setProperty('--ciUnit',unit+'px');
    board.style.setProperty('--ciOther',Math.min(unit*(wide() ? .5 : .75),(board.clientWidth-50)/((s.players-1)*3))+'px');
    view.layout(unit,unit<84);
  }
  function dress() {
    for (const k of ['table','back','cards']) document.documentElement.dataset[k]=look[k];
    view.dress(); fit();
  }
  sty.innerHTML=PackControls.swatches(T);
  view.palette(dress);
  dress();
  sty.onclick=e=>{
    const b=e.target.closest('button[data-k]');
    if (!b) { if(e.target===sty) sty.close(); return; }
    look[b.dataset.k]=b.dataset.v; write('solicards-look',look); dress();
  };
  $('style').onclick=()=>sty.showModal();
  new ResizeObserver(()=>{fit();render();}).observe(document.querySelector('.bar'));
  addEventListener('resize',()=>{fit();render();});
  Soli.round(!initial && !!s.moves);
  reset(initial);
})();
