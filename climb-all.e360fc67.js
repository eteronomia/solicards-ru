 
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
 
var Climb = (() => {
  let rand = Math.random;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const shuffle = (a) => { for (let i = a.length - 1; i; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const su = (c) => Math.floor(c / 13), rk = (c) => c % 13, J = 52;
  const same = (a, b) => a.length === b.length && a.every((c) => b.includes(c));
  const top = (S) => S.pile.at(-1), active = (S, p) => !S.order.includes(p);

  function engine(id, spec) {
    const sitsOut = S => spec.passOut || S.o.sitOut || S.o.out;
    const next = (S, p) => (p + 1) % S.hand.length;
    function start(o = {}, prev, hands) {
      const options = { ...spec.defaults, ...o }, seats = range(options.players ?? spec.seats);
      const S = { o: options, round: (prev?.round || 0) + 1, prev: prev?.order || [],
        totals: prev?.totals || seats.map(() => 0), order: seats.map(() => -1), hand: seats.map(() => []),
        rev: false, pile: [], seen: [], passed: [], events: [], give: [], turns: 0, phase: prev && spec.trade ? 'trade' : 'play' };
      spec.clear?.(S);
      if (hands) S.hand = hands.map(h => h.slice());
      else {
        const dealer = S.prev[spec.dealer ?? S.prev.length - 1] ?? Math.floor(rand() * seats.length);
        const pack = shuffle(spec.pack ? spec.pack(options) : range(spec.deck)), first = dealer + (spec.offset ?? 1);
        pack.slice(0, spec.deal ? spec.deal * seats.length : pack.length).forEach((c, i) => S.hand[(first + i) % seats.length].push(c));
      }
      S.lead = spec.lead(S, prev); S.turn = S.phase === 'trade' ? 0 : S.lead;
      if (S.phase === 'trade') spec.tribute?.(S);
      return S;
    }
    const legal = (S) => S.result || S.phase !== 'play' ? [] : spec.groups(S.hand[S.turn], S.o).filter((m) => !spec.reason(S, m));
    function exchange(S, cards) {
      if (spec.exchange) return spec.exchange(S, cards);
      const p = S.turn, { n, required } = spec.trade(S, p);
      if (cards.length !== n || (required.length && !same(cards, required))) return false;
      S.give[p] = cards.slice(); S.turn = next(S, p);
      if (!S.turn) {
        S.hand = S.hand.map((h, i) => h.filter((c) => !S.give[i].includes(c)).concat(S.give[spec.trade(S, i).to]));
        S.phase = 'play'; S.turn = S.lead;
      }
      return true;
    }
    function advance(S, p, clear) {
       
      let q = next(S, p);
      S.reentry = false;
      while (q !== top(S).p) {
        if (active(S,q)) {
          if (!sitsOut(S) || !S.passed.includes(q)) {
            if (!S.skip) break;
            S.skip = false; S.skipped = q; S.events.push('skip');
          }
          const b=top(S);
          if (S.o.reenter && (b.bomb || b.rank===12) &&
              spec.groups(S.hand[q]).some(m=>m.bomb && !spec.reason(S,m))) {
            S.reentry = true;
            break;
          }
        }
        q = next(S,q);
      }
      if (clear || q === top(S).p) {
        q = top(S).p; S.pile = []; S.passed = []; spec.clear?.(S);
        while (!active(S, q)) q = next(S, q);
      }
      S.turn = q;
    }
    function play(S, a) {
      const p = S.turn, h = S.hand[p], { cards } = a;
      if (S.result || !Array.isArray(cards) || new Set(cards).size !== cards.length || !cards.every((c) => h.includes(c))) return false;
      if (S.phase === 'trade') return exchange(S, cards);
      if (S.phase === 'discard') {
        if (cards.length > S.limit) return false;
        S.phase = 'play'; S.hand[p] = h.filter((c) => !cards.includes(c));
      } else if (!cards.length) {
        if (!top(S)) return false;
        S.events = []; if (!S.passed.includes(p)) S.passed.push(p); advance(S, p, false); S.turns++; return true;
      } else {
        const m = legal(S).find((x) => same(x.cards, cards) && x.as === (a.as ?? -1));
        if (!m) return false;
        S.events = []; if (!sitsOut(S)) S.passed = []; else if (S.reentry) S.passed = S.passed.filter(q=>q!==p); S.turns++;
        S.limit = spec.effects(S, m); S.pile.push({ ...m, p }); S.seen.push(...cards);
        S.hand[p] = h.filter((c) => !cards.includes(c));
        if (S.limit && S.hand[p].length) { S.phase = 'discard'; return true; }
      }
      if (!S.hand[p].length) spec.finish(S, p, top(S));
      if (!S.result) advance(S, p, spec.cut?.(S, top(S)) || S.o.spadeCut && S.events.includes('spade'));
      return true;
    }
     
    function computer(S, level, variant) {
      const p = S.turn, { o, rev, back, pending, lock, pile, seen, phase, limit } = S;
      const sizes = S.hand.map((_, i) => i === p || !active(S, i) ? 0 : S.hand[i].length);
      return spec.choose({ turn:p, passed:S.passed, o, rev, back, pending, lock, pile, seen, phase, limit, sizes, lastOut: !!top(S) && !active(S,top(S).p), reentry: S.reentry, opening: S.opening,
        trade: phase === 'trade' ? spec.trade(S, p) : null }, S.hand[p].slice(), level, variant, rand);
    }
     
    return { spec, start, legal, play, choose: Levels.wrap(spec.level || id, computer, () => rand(), 1) };
  }

  return { engine, range, active, random: f => { rand = f; }, draw: () => rand(), su, rk, top, same };
})();

 
Object.assign(Climb, (() => {
  const { engine, range, active, draw:rand, su, rk, top, same } = Climb, J = 52;
   
  const rank = (c) => c === J ? 13 : (c + 11) % 13, face = (r, s) => s * 13 + (r + 2) % 13;
  const reverse = (S) => S.rev !== S.back;
  const power = (r, rev) => rev && r !== 13 ? 12 - r : r;
  const strength = (S, c) => power(rank(c), reverse(S));
  const has = (m, r) => m.rank <= r && r < m.rank + (m.run ? m.cards.length : 1);
   
   
  function groups(h) {
    const out = [], wild = h.includes(J), masks = new Uint8Array(13);
    for (const c of h) {
      const r = rank(c), suits = c === J ? 0 : 1 << su(c);
      if (c !== J) masks[r] |= suits;
      out.push({ cards: [c], rank: r, suits, run: false, as: -1 });
    }
    for (let r = 0; r < 13; r++) {
      for (let bits = masks[r]; bits; bits = (bits - 1) & masks[r]) {
        const cards = [];
        for (let s = 0; s < 4; s++) if (bits & (1 << s)) cards.push(face(r, s));
        if (cards.length > 1) out.push({ cards, rank: r, suits: bits, run: false, as: -1 });
        if (wild) for (let s = 0; s < 4; s++) if (!(bits & (1 << s))) {
          out.push({ cards: [...cards, J], rank: r, suits: bits | (1 << s), run: false, as: face(r, s) });
        }
      }
    }
    for (let s = 0; s < 4; s++) for (let r = 0; r <= 10; r++) {
      const suits = 1 << s, cards = [];
      let gap = -1;
      for (let k = r; k < 13; k++) {
        if (!(masks[k] & suits)) {
          if (!wild || gap >= 0) break;
          gap = k - r;
        }
        cards.push(face(k, s));
        if (cards.length < 3) continue;
        if (gap < 0) out.push({ cards: cards.slice(), rank: r, suits, run: true, as: -1 });
        if (wild) for (let i = 0; i < cards.length; i++) if (gap < 0 || gap === i) {
          const a = cards.slice(); a[i] = J;
          out.push({ cards: a, rank: r, suits, run: true, as: cards[i] });
        }
      }
    }
    return out;
  }
  function reason(S, m) {
    const b = top(S);
    if (!b) return '';
    if (m.cards.length !== b.cards.length) return 'count';
    if (m.run !== b.run) return 'shape';
    if (b.rank === 13) return S.o.spade && m.cards[0] === 2 ? '' : 'weak';
    if (S.lock && m.suits && m.suits !== S.lock) return 'locked';
    if (m.rank === 13) return '';
    return (reverse(S) ? m.rank < b.rank : m.rank > b.rank) ? '' : 'weak';
  }
  const quad = (S, m) => S.o.revolution && !m.run && m.cards.length === 4;
  const cut = (S, m) => S.o.eight && has(m, 5);
  const lock = (S, m) => S.lock || (S.o.bind && !m.cards.includes(J) && !top(S)?.cards.includes(J) && top(S)?.suits === m.suits ? m.suits : 0);
  const foul = (S, m) => S.o.foul && (m.rank === 13 || has(m, S.rev ? 0 : 12) || has(m, 5));
  const tens = (S, m) => S.o.ten && has(m, 7) ? m.run ? 1 : m.cards.length : 0;
  function effects(S, m) {
    const events = S.events, suit = lock(S, m);
    if (top(S)?.rank === 13) events.push('spade');
    if (suit && !S.lock) events.push('bind');
    S.lock = suit;
    if (quad(S, m)) { S.pending = !S.pending; events.push('revolution'); }
    if (S.o.jack && has(m, 8)) { S.back = !S.back; events.push('jack'); }
    if (cut(S, m)) events.push('eight');
    return tens(S, m);
  }
  function clear(S) {
    if (S.pending) S.rev = !S.rev;
    S.pending = S.back = false; S.lock = 0;
  }
  function finish(S, p, m) {
    const last = (q) => { S.order[S.order.lastIndexOf(-1)] = q; };
    const king = S.prev[0];
     
    if (king != null && S.order.includes(king) && S.hand[king].length) S.fallen = king;
    if (foul(S, m)) {
       
      if (S.fallen != null) {
        S.order[S.order.indexOf(S.fallen)] = p;
        last(S.fallen);
      } else last(p);
      (S.fouls ?? (S.fouls = [])).push({p,cards:m.cards});
      S.events.push('foul');
    }
    else S.order[S.order.indexOf(-1)] = p;
    if (S.o.fall && king != null && S.order[0] >= 0 && active(S, king)) {
      S.fallen = king; last(king); S.events.push('fall');
    }
    if (S.order.indexOf(-1) !== S.order.lastIndexOf(-1)) return;
    S.order[S.order.indexOf(-1)] = S.hand.findIndex((_, i) => active(S, i));
    const pts = S.hand.map((_, i) => 3 - S.order.indexOf(i));
    S.totals = S.totals.map((v, i) => v + pts[i]);
    S.result = { pts, winners: S.round < S.o.rounds ? [] : range(4).filter((i) => S.totals[i] === Math.max(...S.totals)) };
  }
  function trade(S, p) {
    const i = S.prev.indexOf(p), n = i === 0 || i === 3 ? 2 : 1;
    const required = i < 2 ? [] : S.hand[p].slice().sort((a, b) => rank(b) - rank(a)).slice(0, n);
    return { n, required, to: S.prev[3 - i] };
  }
  const japan = {
    seats: 4, deck: 53, groups, reason, strength, foul, effects, clear, cut, finish, trade,
    defaults: { rounds: 5, revolution: true, eight: true, spade: true, spadeCut: true, bind: true, fall: true, jack: false, ten: false, foul: false },
    lead: (S) => S.prev[3] ?? Math.floor(rand() * 4), choose
  };

   
  const value = (c) => 4 * rank(c) + [0,3,1,2][su(c)];
  function southern(h) {
    const out = [], ranks = range(13).map(() => []), pairs = ranks.map(() => []);
    const add = (cards, run, bomb = 0) => {
      const high = cards.at(-1);
      out.push({ cards, rank: rank(high), high: value(high), run, bomb, as: -1 });
    };
    for (const c of h.slice().sort((a,b) => value(a) - value(b))) ranks[rank(c)].push(c);
    for (const [r, row] of ranks.entries()) {
      for (let bits = 1; bits < 1 << row.length; bits++) {
        const cards = row.filter((_, i) => bits & (1 << i));
        add(cards, false, cards.length === 4 ? 2 : 0);
        if (cards.length === 2) pairs[r].push(cards);
      }
    }
     
    function extend(r, cards, double) {
      if (r >= 12) return;
      for (const part of (double ? pairs : ranks)[r]) {
        const a = cards.concat(part), n = a.length / (double ? 2 : 1);
        if (n >= 3) add(a, true, double ? (n === 3 ? 1 : n - 1) : 0);
        extend(r + 1, a, double);
      }
    }
    for (let r = 0; r <= 9; r++) { extend(r, [], false); extend(r, [], true); }
    return out;
  }
  function southReason(S, m) {
    const b = top(S), n = b?.cards.length;
    if (!b) return S.opening != null && !m.cards.includes(S.opening) ? 'opening' : '';
    if (m.bomb && (b.bomb ? m.bomb > b.bomb : b.rank === 12 && m.bomb >= [0,1,2,4][n])) return '';
    if (S.reentry && !m.bomb) return 'onlyBomb';
    if (m.cards.length !== n) return 'count';
    if (m.run !== b.run || m.bomb !== b.bomb) return 'shape';
    return m.high > b.high ? '' : 'weak';
  }
  function instant(h, first) {
    const counts = range(13).map(() => 0);
    for (const c of h) counts[rank(c)]++;
    const pairs = counts.reduce((n, k) => n + (k >> 1), 0);
    if (first) return counts[0] === 4 || (h.includes(2) && counts.slice(0,3).every((n) => n >= 2)) ||
      counts.filter((n) => n >= 3).length >= 3 || (pairs === 6 && counts.includes(3));
    return counts[12] === 4 || pairs === 6 || counts.slice(0,12).every(Boolean) ||
      counts.slice(0,12).map((n) => +(n >= 2)).join('').includes('11111') ||
      h.every((c) => su(c) % 2 === su(h[0]) % 2) || !counts.slice(8,11).some(Boolean);
  }
   
  function stale(h) {
    const twos = h.reduce((n,c) => n + (rank(c) === 12 ? value(c) - 47 : 0), 0);
     
    const groups = southern(h.filter(c=>rank(c)!==12)).filter(m=>m.bomb);
    const bombs = groups.map((m) => m.cards.reduce((v,c) => v | 1 << h.indexOf(c), 0));
     
    if (groups.filter(m=>m.cards.length===4).length===3) return twos+12;
    return twos + (bombs.some((a) => bombs.some((b) => !(a & b))) ? 8 : bombs.length ? 4 : 0);
  }
   
  const chopPays = (S) => S.o.penalty && !S.o.oldPenalty;
  function settleChop(S) {
    if (!S.chain) return;
    if (S.hand[S.chain.from].length) (S.chops ?? (S.chops = [])).push(S.chain);
    S.chain=null;
  }
  function settle(S) {
    const n = S.order.length, last = S.order.at(-1);
    const pts = S.hand.map((_, i) => S.instant && i !== S.order[0] ? 0 : n - 1 - S.order.indexOf(i));
    if (S.o.penalty && !S.instant) {
      settleChop(S);
      for (const {from,to,cost} of S.chops || []) { pts[from]-=cost; pts[to]+=cost; }
      S.leftPenalty=stale(S.hand[last]);
      pts[last] -= S.leftPenalty;
    }
    S.totals = S.totals.map((v, i) => v + pts[i]);
    S.result = { pts, winners: S.round < S.o.rounds ? [] : range(n).filter((i) => S.totals[i] === Math.max(...S.totals)) };
  }
  const south = {
    deck: 52, deal: 13, offset: 0, dealer: 0, passOut: true, groups: southern, reason: southReason,
    strength: (_, c) => value(c), choose: southMove, instant, clear:settleChop,
    defaults: { players: 4, rounds: 5, instant: true, penalty: false, reenter: true },
    lead(S, prev) {
      const first = !prev || prev.instant, n = S.hand.length;
      let p = S.prev[0];
      if (first) {
        S.opening = S.hand.flat().reduce((a,b) => value(a) < value(b) ? a : b);
        p = S.hand.findIndex((h) => h.includes(S.opening));
      }
      if (S.o.instant) {
        const order = range(n).map((i) => (p + i) % n), win = order.find((q) => instant(S.hand[q], first));
        if (win != null) {
          S.instant = true; S.order = [win, ...order.filter((q) => q !== win)];
          S.events.push('instant'); settle(S);
        }
      }
      return p;
    },
    effects(S, m) {
      S.opening = null;
      const b=top(S);
      if (m.bomb && b && (b.bomb || b.rank===12)) {
        if (!b.bomb || chopPays(S)) S.events.push('chop');
        if (chopPays(S)) {
          const cost=(S.chain?.cost || 0)+(b.bomb ? 4 : b.cards.reduce((n,c)=>n+value(c)-47,0));
          S.chain={from:b.p,to:S.turn,cost,cards:[...(S.chain?.cards || []),...b.cards],reply:m.cards};
        }
      }
      return 0;
    },
    finish(S, p) {
      S.order[S.order.indexOf(-1)] = p;
      if (S.order.indexOf(-1) !== S.order.length - 1) return;
      S.order[S.order.length - 1] = S.hand.findIndex((_, i) => active(S, i));
      settle(S);
    }
  };

   
   
  function careless(S, moves, cost) {
    const plain = moves.filter((m) => m.as < 0 && !m.bomb), pool = plain.length ? plain : moves;
    const low = pool.reduce((a, b) => cost(a) <= cost(b) ? a : b);
    if (!top(S) && rand() < .6) return pool.reduce((a, b) => !b.run && b.rank === low.rank && b.cards.length > a.cards.length ? b : a, low);
    const other = pool.filter((m) => m.cards.length === low.cards.length && cost(m) >= cost(low) + 1 && cost(m) < 9);
    return other.length && rand() < .15 ? other[Math.floor(rand() * other.length)] : low;
  }
   
   
  function exitPlan(all,mask,master,last) {
    for (const a of all) if ((a.mask&mask)===a.mask && a.mask!==mask && master(a)) {
      if (all.some(b=>b.mask===(mask^a.mask) && last(b))) return true;
    }
    return false;
  }
  function southMove(S, h, level, variant = true) {
    const all = southern(h), moves = all.filter((m) => !southReason(S, m)), pass = { cards: [] };
    if (!moves.length) return pass;
    const win = moves.find((m) => m.cards.length === h.length);
    if (win) return win;
    if (level === 1) return careless(S, moves, (m) => m.high / 4);
    if (chopPays(S) && top(S) && moves.some(m=>m.bomb) && !S.lastOut)
      return moves.filter(m=>m.bomb).sort((a,b)=>a.bomb-b.bomb || a.high-b.high)[0];
    const danger = Math.min(...S.sizes.filter(Boolean)), follow = !!top(S);
    let best = pass, score = -Infinity;
    function consider(m, x) { if (x > score) { score = x; best = m; } }
    if (level === 2) {
      for (const m of moves) consider(m, m.cards.length * 22 - m.high);
      return best;
    }
     
    const full = (1 << h.length) - 1, memo = new Map([[0,0]]), byCard = h.map(() => []);
    const known = new Set([...S.seen, ...h]);
    let highest = 51;
    while (highest >= 0 && known.has(face(highest >> 2, [0,2,3,1][highest % 4]))) highest--;
    for (const m of all) {
      m.mask = m.cards.reduce((v,c) => v | 1 << h.indexOf(c), 0);
      m.price = m.bomb ? .04 : 1.5 - m.high * .026 - (m.cards.length > 1 ? .26 : 0);
      byCard[31 - Math.clz32(m.mask)].push(m);
    }
    function left(mask) {
      if (memo.has(mask)) return memo.get(mask);
      let v = Infinity;
      for (const m of byCard[31 - Math.clz32(mask)]) if ((m.mask & mask) === m.mask) v = Math.min(v, m.price + left(mask ^ m.mask));
      memo.set(mask, v); return v;
    }
    const base = left(full);
     
    if (follow && danger > 2) score = S.sizes.filter(Boolean).length > 1 ? 0 : -1;
    for (const m of moves) {
      const n = m.cards.length, rest = full ^ m.mask;
      let x = base - left(rest) + n * .07;
      if (variant) {
        const safe = m.high > highest || n > Math.max(...S.sizes);
        const end = byCard[31 - Math.clz32(rest)].some((b) => b.mask === rest);
        if (!follow) x += n * .28;
        if (follow && n > 1) x += .5;
        if (level===4 && safe && !end && h.length<=9 &&
          exitPlan(all,rest,b=>b.high>highest || b.cards.length>Math.max(...S.sizes),()=>true)) x+=6;
        if (end) x += safe ? 10 : .9;
        if (follow && (safe || m.bomb)) x += .8;
        if (!follow && m.bomb && !end) x -= 1;
        if (danger === 1 && n === 1) x += m.high * .055 - 2.4;
        if (danger <= 2 && safe) x += .9;
      }
      consider(m, x);
    }
    return best;
  }

   
   
  function counter(S, h) {
    const unseen = new Set(range(53)), max = Math.max(...S.sizes);
    for (const c of [...S.seen, ...h]) unseen.delete(c);
    return (m) => {
      const n = m.cards.length;
      if (n > max || cut(S, m)) return true;
      const suits = lock(S, m), joker = Number(unseen.has(J));
      if (m.rank === 13) return !(S.o.spade && unseen.has(2));
      if (n === 1 && joker) return false;
      const step = reverse(S) !== (S.o.jack && has(m, 8)) ? -1 : 1;
      for (let r = m.rank + step; r >= 0 && r <= (m.run ? 13 - n : 12); r += step) {
        let count = joker;
        for (let s = 0; s < 4; s++) if (!suits || suits & (1 << s)) {
          if (m.run) {
            count = joker;
            for (let k = r; k < r + n; k++) if (unseen.has(face(k, s))) count++;
          } else if (unseen.has(face(r, s))) count++;
          if (count >= n) return false;
        }
      }
      return true;
    };
  }
  function choose(S, h, level, variant = true) {
    const all = groups(h), together = new Set();
    if (level === 2 || S.phase !== 'play') for (const m of all) {
      if (m.as < 0 && m.cards.length > 1) for (const c of m.cards) together.add(c);
    }
    const value = (c) => strength(S, c) + (level > 1 && together.has(c) ? 5 : 0) +
      (level >= 3 && ((S.o.eight && rank(c) === 5) || (S.o.ten && rank(c) === 7)) ? 10 : 0);
    if (S.phase !== 'play') {
      if (S.trade?.required.length) return { cards: S.trade.required };
      return { cards: h.sort((a, b) => value(a) - value(b)).slice(0, S.trade?.n ?? S.limit) };
    }
    const moves = all.filter((m) => !reason(S, m)), pass = { cards: [] };
    if (!moves.length) return pass;
    if (S.o.spadeCut && top(S)?.rank===13 && !foul(S,moves[0])) return moves[0];
    const rev = reverse(S), cost = (m) => power(m.rank, rev);
    const win = moves.find((m) => m.cards.length === h.length && !foul(S, m));
    if (win) return win;
    if (level === 1) return careless(S, moves, cost);
    const follow = !!top(S), danger = Math.min(...S.sizes.filter(Boolean)) <= 2;
    let best = pass, score = follow && !danger ? 0 : -Infinity;
    function consider(m, x) { if (x > score) { score = x; best = m; } }
    if (level === 2) {
      for (const m of moves) {
        const n = m.cards.length;
        let x = 12 - cost(m) + (n - 1) * 7 - (m.as >= 0 ? 11 : 0);
        if (n === 1 && together.has(m.cards[0])) x -= 9;
        if (n === h.length) x -= 100;
        consider(m, x);
      }
      return best;
    }
     
     
    const full = (1 << h.length) - 1, byCard = h.map(() => []), memo = [new Map(), new Map()], safe = counter(S, h);
    for (const m of all) {
      m.mask = m.cards.reduce((v, c) => v | (1 << h.indexOf(c)), 0);
      byCard[31 - Math.clz32(m.mask)].push(m);
    }
    function left(mask, flip) {
      if (!mask) return 0;
      const cache = memo[+flip];
      if (cache.has(mask)) return cache.get(mask);
      let v = Infinity;
      for (const m of byCard[31 - Math.clz32(mask)]) if ((mask & m.mask) === m.mask) {
        const r = power(m.rank, flip);
        const price = cut(S, m) ? .06 : m.rank === 13 ? 0 : 1.45 - r * .105 - (m.cards.length > 1 ? .24 : 0);
        v = Math.min(v, price + left(mask ^ m.mask, flip));
      }
      cache.set(mask, v); return v;
    }
    const base = left(full, S.rev);
    for (const m of moves) {
      const n = m.cards.length, rest = full ^ m.mask, flip = (S.rev !== S.pending) !== quad(S, m);
      const master = safe(m), drop = tens(S, m);
      let x = base - left(rest, flip) + drop * .95 + n * .07;
      if (master) x += follow ? .78 : .12;
      if (follow && !master && !danger) x -= .28;
      if (!rest) x -= 100;
      if (variant && rest) {
         
         
        const end = byCard[31 - Math.clz32(rest)].filter((b) => b.mask === rest);
        if (end.length) {
          if (end.every((b) => foul({ o: S.o, rev: flip }, b))) x -= 4;
          else x += master ? 10 : .5;
        }
        if (level===4 && master && !end.length && h.length<=9 && !quad(S,m) &&
          exitPlan(all,rest,b=>!quad(S,b) && safe(b),b=>!foul({o:S.o,rev:flip},b))) x+=6;
        if (m.cards.includes(J) && h.length > 4) x -= .45;
        if (!follow && !danger && n === 1 && (master || cost(m) >= 11)) x -= .6;
        if (danger && master) x += .8;
      }
      consider(m, x);
    }
    return best;
  }
  return { daifugo: engine('daifugo', japan), tienlen: engine('tienlen', south) };
})());
if (typeof module !== 'undefined') {
  Climb.bigtwo = require('./bigtwo-rules.js')(Climb);
  Climb.president = require('./president-rules.js')(Climb);
  module.exports = Climb;
}
 
(() => {
  const localStorage = Soli.store;
  const $ = (id) => document.getElementById(id), cfg = JSON.parse($('cfg').textContent), G = cfg.game, T = cfg.t;
  const R = Climb[G], { spec } = R, { rk, su, top, same } = Climb, pack = cfg.decks[0];
   
  const day = T.daymatch && new URLSearchParams(location.search).has('daily') ? Soli.dealDate() : '';
  const board = $('board'), HOME = 'solicards-' + G + (spec.local ? '-' + Soli.edition : ''), KEY = HOME + (day ? '-daily' : ''), RKEY = HOME + '-rules', OPTS = cfg.options;
  const read = (key, def) => { try { return JSON.parse(localStorage.getItem(key)) ?? def; } catch { return def; } };
  const write = (key, v) => { try { return localStorage.setItem(key, JSON.stringify(v)); } catch { return false; } };
   
  const usual = { ...spec.defaults, ...Object.fromEntries(OPTS.filter(o => o.def != null).map(o => [o.id, o.def])) };
  const rules = { ...usual, ...read(RKEY, {}) }, labels = Object.fromEntries(OPTS.map((o) => [o.id, o.label]));
  const suit = ['♠︎','♥︎','♣︎','♦︎'], ranks = [pack.letters?.[3] || 'A','2','3','4','5','6','7','8','9','10',...(pack.letters || 'JQK').slice(0, 3)];
  const lang = document.documentElement.lang, wild = (c) => c > 51;
   
  const label = (c) => {
    if (wild(c)) return pack.joker || T.joker;
    const name = pack.ranks[rk(c)];
    if (pack.order !== 'sr') return name + (pack.join ?? ' '+pack.of+' ') + pack.suits[su(c)];
    if (!pack.letters || pack.lower === false) return pack.suits[su(c)] + (pack.join ?? ' ') + name;
    return (pack.suits[su(c)] + (/^\d/.test(name) ? ' ' : pack.join ?? ' ') + name).toLocaleLowerCase(lang);
  };
  const arrived = Soli.arrivals();
  let S, size, cleared, pause, level = read(HOME + '-opt', 2), picked = [], moves = [], receipt = false, receivedAt = -Infinity, timer, flash, shout = '', hint;
  const ui = R.ui?.(T,pack,{KEY,read,write,rules});
  ui?.init?.();
  const save = () => write(KEY, ui ? { S, receipt, picked } : day ? { S, receipt, day } : { S, receipt });
  const mine = () => !S.result && (receipt || S.turn === 0);
  const phase = () => receipt ? 'begin' : S.phase;
  const place = (i) => i === S.hand.length - 1 ? T.places.at(-1) : T.places[i];
  const standing = (p) => S.instant ? p === S.order[0] ? T.instant : T.tied : place(S.order.indexOf(p));
  const jp = lang === 'ja', comma = jp ? '、' : ', ', gap = jp ? '　' : ' · ';
  const previous = (p) => spec.trade ? place(S.prev.indexOf(p)) || '' : '';
  const opening = () => T.opening.replace('{}', label(S.opening));
  const say = (text) => { $('message').textContent = text; $('message').classList.toggle('shout', !!shout && text === shout); Soli.dots($('message')); };
  const selected = () => moves.filter((m) => same(picked, m.cards));
  document.documentElement.style.setProperty('--back', 'url(' + pack.back + ')');
  board.innerHTML = '<div id="seats"></div><div id="state"></div><div id="pile"></div><div id="message" aria-live="polite"></div><div id="actions"><button id="submit" class="act"></button><button id="pass"></button></div><div id="hand"></div><div id="event" role="status"></div><dialog class="rules declare" id="declare"></dialog>';
  $('end').classList.add('climbEnd'); $('end').classList.toggle('titledEnd', !!spec.tribute); board.classList.toggle('titled', !!spec.tribute);
   
  function card(c, extra = '', as = -1) {
    if (wild(c)) return `<span class="card up ${extra} joker${c === 53 ? ' black' : ''}" aria-label="${label(c)}${as < 0 ? '' : '（' + label(as) + '）'}"><i class="face"></i></span>`;
    const s = su(c), r = rk(c);
    return `<span class="card up ${extra}${s % 2 ? ' red' : ''}${r > 9 ? ' pic' : ''}" aria-label="${label(c)}"><i class="face" style="--s:${s};--r:${r}"><b>${ranks[r]}</b><u>${suit[s]}</u><em>${suit[s]}</em></i></span>`;
  }
   
  const done = () => board.classList.contains('finished');
  const tidy = (h) => h.slice().sort((a, b) => spec.strength(S, a) - spec.strength(S, b) || a - b);
  function turned(h) {
    const low = innerHeight <= 500, cw = low ? 28 : innerWidth <= 760 ? 30 : innerHeight <= 820 ? 40 : 50, room = Math.min(290, $('seats').clientWidth * .32) - 6;
    const step = (n) => Math.min(cw + 2, (room - cw) / Math.max(1, n - 1)), rows = step(h.length) < cw * .4 ? 2 : 1, count = Math.ceil(h.length / rows);
    const list = tidy(h), row = (from) => '<div>' + list.slice(from, from + count).map((c) => card(c)).join('') + '</div>';
    return `<div class="held open" style="--cw:${cw}px;--ch:${(cw * pack.ratio).toFixed(1)}px;--step:${step(count).toFixed(2)}px">${row(0)}${rows > 1 ? row(count) : ''}</div>`;
  }
  function seats() {
    $('seats').innerHTML = S.hand.slice(1).map((h, i) => {
      const p = i + 1, n = h.length, out = S.order.includes(p), active = !receipt && !S.result && S.phase !== 'trade' && p === S.turn;
      const status = ui ? n : out ? standing(p) : n + T.cards;
      const note = S.events.includes('skip') && S.skipped === p ? '<b>' + T.skip + '</b>' : (cleared?.passed || S.passed).includes(p) ? '<b>' + (T.passed || T.pass) + '</b>' : '';
      const backs = out ? '' : h.map(() => '<span class="card"><i class="back"></i></span>').join('');
      const lying = done() && n ? turned(h) : `<div class="backs" style="--n:${Math.max(1, n - 1)}">${backs}</div>`;
       
      if (spec.tribute) return `<div>${lying}<span class="tag${active ? ' on' : ''}">${T.names[p]}${out ? '' : gap + n}</span><small>${out ? '<b>' + standing(p) + '</b>' : note || previous(p)}</small></div>`;
      return `<div>${lying}<span class="tag${active ? ' on' : ''}">${T.names[p]}${gap}${status}</span><small>${previous(p)} ${note}</small></div>`;
    }).join('');
    const all = [$('hand'), ...$('seats').children], turn = receipt || S.result || S.phase === 'trade' ? -1 : S.turn;
    all.forEach((e, p) => e.classList.toggle('active', p === turn));
    CardReview.light(all);
    if (ui) return ui.status(S,cleared);
    const marks = suit.filter((s, i) => S.lock & (1 << i)).join('');
    $('state').textContent = [S.rev && (T.turned || labels.revolution), S.pending && (S.rev ? T.reset : T.pending),
      S.back && labels.jack, marks && T.bind + ' ' + marks].filter(Boolean).join(gap) || (spec.tribute && S.o.four === 2 ? '\u00a0' : '');  
     
    const own = spec.tribute && previous(0) && !S.order.includes(0) ? gap + previous(0) : '';
    $('scoreline').innerHTML = '<span>' + T.round.replace('{}', S.round) + (jp ? ' ／ ' : '/') + S.o.rounds + '</span>' +
      S.totals.map((v, i) => '<span>' + T.names[i] + (i ? '' : own) + ' <b>' + v + '</b></span>' + (i || !spec.tribute ? '' : '<i></i>')).join('');
  }
   
  const putAway = document.createElement('span'); putAway.className = 'putAway'; putAway.setAttribute('aria-hidden', 'true'); $('actions').append(putAway);
  function drawPile() {
    const area = $('pile');
     
    if (G === 'daifugo') {
      board.classList.toggle('has-plays',!!(cleared || S.pile.length));
      area.style.marginRight = $('event').textContent ? ($('event').offsetWidth + 10) + 'px' : '';
    }
    const w = area.clientWidth - 16;
    const beaten = S.result || receipt ? 0 : S.seen.length - (cleared?.pile || S.pile).reduce((n, m) => n + m.cards.length, 0);
    putAway.innerHTML = '<span class="card"><i class="back"></i></span>'.repeat(beaten > 0 ? Math.min(6, Math.ceil(beaten / 6)) : 0);
    if (receipt) {
      const row = (title, cards) => '<div class="dealt"><small>' + title + '</small><div class="group">' + cards.map((c) => card(c)).join('') + '</div></div>';
      area.innerHTML = row(T.gave, S.give[0]) + row(T.got, S.give[spec.trade(S, 0).to]); return;
    }
    if (S.phase === 'trade' && spec.tribute) {
      area.innerHTML = '<div class="dealt"><small>' + T.got + '</small><div class="group">' + S.give[spec.trade(S, 0).to].map((c) => card(c)).join('') + '</div></div>'; return;
    }
    if (!S.pile.length && !cleared) {
      area.innerHTML = ui?.empty?.(S) || (S.phase === 'trade' ? '<strong>' + previous(0) + gap + T.trade + '</strong>' : '<span class="slot"></span>'); return;
    }
     
    const pile = ui && S.result ? S.pile.slice(-1) : cleared?.pile || S.pile, n = pile.at(-1).cards.length, cw = parseFloat(board.style.getPropertyValue('--cw'));
    const pileGap = Math.round(cw * .36);
    const previousCount = pile.at(-2)?.cards.length || 0;
    const reserve = previousCount ? Math.min(w * .34, pileGap + cw + (previousCount - 1) * cw * .46) : 0;
    const step = Math.min(cw + 4, (w - cw - reserve) / Math.max(1, n - 1)), width = cw + (n - 1) * step;
     
    let count = 0, start = pile.length - 1;
    while (start && pile.length - start < 8) {
      const next = count + pile[start - 1].cards.length;
      if (width + pileGap + cw + (next - 1) * cw * .42 > w) break;
      count = next; start--;
    }
    const history = pile.slice(start);
    const fan = Math.min(cw * .56, (w - width - pileGap - cw) / Math.max(1,count - 1)), places = [];
    let left = 0;
    area.innerHTML = history.map((m, i) => {
      const old = i < history.length - 1;
      const cards = m.cards.map((c) => card(c, '', wild(c) ? m.as : -1)).join('');
      const spread = old ? fan : step;
      const overlap = i === history.length - 2 ? pileGap : fan - cw;
      m.cards.forEach((c, k) => places.push(left + k * spread));
      left = places.at(-1) + cw + overlap;
      return `<div class="group" style="--spread:${spread}px;--offset:${overlap}px;--depth:${history.length - 1 - i}">${cards}</div>`;
    }).join('');
     
    history.forEach((m, i) => {
      const group = area.children[i];
      m.cards.forEach((c, k) => Object.assign(group.children[k].dataset, { c, by: m.p }));
      if (i > history.length - 3) group.insertAdjacentHTML('beforeend', '<small>' + T.names[m.p] + '</small>');
    });
    const [last, other] = [...area.querySelectorAll('small')].reverse();
    if (other && other.getBoundingClientRect().right > last.getBoundingClientRect().left - 6) other.remove();
    Soli.faces([...area.querySelectorAll('.card')].map((e, i) => [e, places[i], 0]), cw, cw * pack.ratio);
  }
  function hand() {
    const h = S.hand[0].slice().sort((a, b) => spec.strength(S, a) - spec.strength(S, b) || a - b);
    const w = board.clientWidth, count = w < 660 && h.length > Math.floor(w / 44) ? Math.ceil(h.length / 2) : h.length;
    const rows = count < h.length ? 2 : 1, cw = Math.min(innerHeight<=500 ? 46 : w < 660 ? innerHeight<=700 ? 44 : 60 : size, Math.floor((w - 12) / Math.max(count, 1)) - 4);
     
    const width = Math.max(Soli.real(52) ? 52 : 44, cw), gap = Math.min(5, (w - 10 - count * width) / Math.max(1, count - 1));
    const area = $('hand'), legal = new Set(moves.flatMap((m) => m.cards)), news = arrived(S.hand[0]);
    board.style.setProperty('--height', (rows * (width * pack.ratio + 17) + 6) + 'px');
    area.style.cssText = `--cw:${width}px;--ch:${width * pack.ratio}px;--gap:${gap}px`;
    area.innerHTML = h.map((c, i) => {
      const sel = picked.includes(c), dim = mine() && S.phase === 'play' && !receipt && !legal.has(c);
      return (i % count ? '' : '<div>') + `<button data-id="${c}"${spec.local && S.opening===c ? ' class="opener"' : ''} aria-label="${label(c)}" aria-pressed="${sel}"${!mine() || receipt ? ' disabled' : ''}>${card(c, (sel ? hint ? 'sel hint' : 'sel' : dim ? 'no' : '') + (news.has(c) ? ' drawn' : ''))}</button>` +
        ((i + 1) % count && i < h.length - 1 ? '' : '</div>');
    }).join('');
    Soli.faces([...area.querySelectorAll('.card')].map((e, i) => [e, i % count * (width + gap), Math.floor(i / count) * width * 2]), width, width * pack.ratio);
    return width;
  }
  function explain() {
     
    if (ui) return ui.explain(S,hint ? [] : picked,moves);
    if (receipt) return spec.tribute ? T.sent[spec.trade(S, 0).n - 1].replace('{}', T.to[S.prev.indexOf(spec.trade(S, 0).to)]) : previous(0) + gap + T.round.replace('{}', S.round);
    if (!mine()) return S.order.includes(0) ? standing(0) : S.events.includes('skip') && S.skipped === 0 ? T.skipped : spec.tribute && S.o.out && S.passed.includes(0) ? T.sitting : spec.passOut && S.passed.includes(0) ? T.pass : '';
    if (S.phase === 'trade') {
      const { required, n } = spec.trade(S, 0);
      if (spec.tribute) return T.giveBack[n - 1];
      return (required.length ? T.auto : T.give).replace('{}', n);
    }
    if (S.phase === 'discard') return T.limit.replace('{}', S.limit);
    const none = hint || !picked.length;
    if (S.reentry && none) return T.onlyBomb;
    if (none) return S.opening != null ? opening() : !top(S) ? T.lead : moves.length ? T.select : T.none;
    const options = selected();
    if (options.length) return options.every((m) => picked.length === S.hand[0].length && spec.foul?.(S, m)) ? T.warning || T.penalty : T.turn;
    if (S.opening != null && !picked.includes(S.opening)) return opening();
     
    if (moves.some((m) => (spec.passOut || S.o.four === 1 && m.cards.length === 4) && picked.every((c) => m.cards.includes(c)))) return T.select;
    if (top(S) && picked.length !== top(S).cards.length) return T.count;
    const m = spec.groups(picked, S.o).find((x) => x.cards.length === picked.length);
    return m ? T[spec.reason(S, m)] : T.invalid;
  }
   
  if (G==='tienlen' || spec.right) [T.cardSeats.left,T.cardSeats.right]=[T.cardSeats.right,T.cardSeats.left];
  const players = CardReview.seats(cfg,4,render);
  function render() {
    if (S.closing) cleared=S.closing;
    players.resize(S.hand.length);
    T.names = players.names;
    const w = board.clientWidth, room = Soli.height() - board.getBoundingClientRect().top - scrollY - 68;
    size = Math.max(54, Math.min(90, Math.floor((room + Soli.spare() - 287) / (2 * pack.ratio))));
    const cw = Math.min(innerHeight<=500 ? 48 : w < 660 && innerHeight<=700 ? 44 : w < 660 ? 75 : size, Math.floor(w * .17));
    board.style.setProperty('--cw', cw + 'px'); board.style.setProperty('--ch', cw * pack.ratio + 'px');
     
    const free = innerHeight<=500 || w<660 && innerHeight<=700;
    board.style.height = S.result || free ? 'auto' : room + 'px'; board.style.minHeight = S.result && !free ? room + 'px' : '';
    board.dataset.turn = mine() ? 'me' : ''; board.dataset.phase = phase();
    moves = mine() && !receipt ? R.legal(S) : [];
    seats(); drawPile();
    const handWidth = hand();
    Soli.cardPrint(board, Math.min(cw, handWidth));
    const play = phase() === 'play', discard = phase() === 'discard';
    $('submit').textContent = T[phase()]; $('submit').disabled = !mine() || (play ? !selected().length : discard ? !picked.length : !receipt && picked.length !== spec.trade(S, 0).n);
    $('pass').hidden = !discard && !play; $('pass').disabled = !mine() || (play && !top(S));
    $('pass').textContent = discard ? T.skip : T.pass;
    $('pass').classList.toggle('suggest', !picked.length && (!!hint || !!spec.tribute && mine() && play && !moves.length));
    $('submit').classList.toggle('hint', !!hint && !!picked.length);
    $('hint').disabled = !mine() || receipt;
     
    Computer.free(mine() || !!S.result, mine() && !receipt && !(S.phase === 'trade' && spec.trade(S, 0).required?.length));
    if (done()) finish(); else say(shout || explain());
  }
  $('hand').onclick = (ev) => {
    const b = ev.target.closest('button');
    if (!b || !mine() || receipt) return;
    const c = +b.dataset.id, trade = S.phase === 'trade' && spec.trade(S, 0); shout = '';
    if (trade.required?.length) return say(explain());
    hint = null;
    if (picked.includes(c)) picked = picked.filter((x) => x !== c);
    else if (ui) {
      if (picked.length===5) return say(T.limit);
      picked.push(c);
    } else if (S.phase === 'play') {
      const choices = moves.filter((m) => m.cards.includes(c));
      if (!choices.length) {
        if (S.opening != null) return say(opening());
        const possible = spec.groups(S.hand[0], S.o).filter((m) => m.cards.includes(c)).map((m) => spec.reason(S, m));
        return say(T[['locked','weak','shape','count'].find((s) => possible.includes(s)) || 'invalid']);
      }
      if (picked.length && !choices.some((m) => picked.every((x) => m.cards.includes(x)))) {
        if (!top(S)) return say(T.invalid);
        picked = [];
      }
      picked.push(c);
    } else {
      if (picked.length >= (trade.n || S.limit)) picked.shift();
      picked.push(c);
    }
    if (ui) save();
    render(); $('hand').querySelector('[data-id="' + c + '"]').focus({ preventScroll: true });
  };
  $('hint').onclick = () => { hint = R.choose(S, 3); picked = hint.cards.slice(); if (ui) save(); render(); };
  $('pass').onclick = () => move({ cards: [] });
  $('submit').onclick = () => {
    if (receipt) {
      if (performance.now() - receivedAt < 400) return;
      receipt = false; return update();
    }
    if (S.phase !== 'play') return move({ cards: picked });
    const choices = selected();
    if (choices.length === 1) return move(choices[0]);
    const d = $('declare');
    d.innerHTML = '<p>' + T.as + '</p>' + choices.map((m, i) => `<button data-n="${i}" data-as="${m.as}"${hint?.as >= 0 && hint.as === m.as ? ' class="hint"' : ''}>${label(m.as)}</button>`).join('') + '<button>' + T.cancel + '</button>';
    d.onclick = (ev) => {
      if (!ev.target.matches('button')) return;
      d.close(); if (ev.target.dataset.n != null) move(choices[+ev.target.dataset.n]);
    };
    d.showModal();
  };
  function announce(events) {
    clearTimeout(flash);
     
     
    const words = events.filter((k) => (!spec.tribute || k !== 'skip') && (k !== 'clear' || !events.includes('foul'))).map((k) => T[k] || labels[k]).join(gap);
    if (spec.tribute) shout = words;
    else $('event').textContent = G === 'daifugo' ? words.split(gap).join('\n') : words;
    flash = setTimeout(() => {
      $('event').textContent = '';
      if (G === 'daifugo' && words) drawPile();
      if (shout) { shout = ''; if (!done()) say(explain()); }
    }, 1050);
  }
  function move(a) {
    const human = mine(), before = S.phase, pile = S.pile, passed = S.passed, backs = $('seats').children[S.turn - 1]?.querySelector('.backs');
     
    const from = new Map(a.cards.map((c) => [c, backs ? Travel.spot(backs) : $('hand').querySelector('[data-id="' + c + '"] .card')?.getBoundingClientRect()]));
    clearTimeout(pause); cleared = null;
    if (!R.play(S, a)) return say(T.invalid);
    if (human) Soli.played();
     
     
    if (pile.length && !S.pile.length) {
      cleared = { pile, passed: a.cards.length ? [] : passed };
      if (S.result) S.closing = cleared;
      else pause = setTimeout(() => { cleared = null; seats(); drawPile(); }, S.events.length ? 850 : 380);
    }
    if (before === 'trade') {
      while (S.phase === 'trade') R.play(S, R.choose(S, level));
       
      receipt = !spec.tribute; receivedAt = performance.now();
    }
    if (before !== 'discard' || S.events.includes('fall')) announce(S.events);
    Travel.draw(update, { from: (c) => from.get(c) });
  }
  function update(selection = []) {
    clearTimeout(timer); picked = selection; hint = null;
    if (S.phase === 'trade') picked = spec.trade(S, 0).required;
     
    if ((save() !== false || !Soli.store.saved(KEY)) && S.result && ui?.record) { ui.record(S); save(); }
    render();
    if (S.result) timer = setTimeout(finish, S.events.length ? 800 : 360);
    else if (!mine()) {
      const ms = S.events.length ? 970 : S.passed.length ? 400 : 620;
      timer = Computer.schedule(() => move(R.choose(S, level)), spec.tribute && !S.hand[0].length ? ms * .45 : ms);  
    }
  }
   
  function shuffled(o, last) {
    if (!day) return R.start(o, last);
    let seed = Date.parse(day) / 86400000 * 7919 + 65537 * (last?.round || 0);
    Climb.random(() => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
    const s = R.start(o, last);
    Climb.random(Math.random);
    return s;
  }
  function deal(fresh, session) {
    arrived([]); EndShow.reset(); Computer.reset(); Computer.forget();
    clearTimeout(pause); cleared = null; receipt = false; S = session?.S || (fresh ? shuffled(day ? { ...usual, rounds: 3 } : rules) : shuffled(S.o, S));
    if (spec.tribute && S.phase === 'trade') {
      while (S.phase === 'trade' && S.turn) R.play(S, R.choose(S, level));
      receipt = S.phase !== 'trade' && !!S.give[0]; receivedAt = performance.now();
    }
    announce(S.events); update(session?.picked);
  }
  function finish() {
    if (ui) {
      ui.finish(S,label,() => {
        $('end').hidden = true;
        board.closest('.desk').inert = false;
        deal(true,S.resume);
      });
      seats();
      return EndShow.whole(board);
    }
    const { pts, winners } = S.result, over = !!winners.length, end = $('end');

    $('endh').textContent = over && spec.tribute && winners.length === 1 && !winners[0] ? T.won : over ? T.winner.replace('{}', winners.map((p) => T.names[p]).join(comma)) : T.result.replace('{}', S.round);
     
    const list = over ? S.order.slice().sort((a, b) => S.totals[b] - S.totals[a]) : S.order;
    const rank = (p) => over && !spec.tribute ? place(S.totals.filter((n) => n > S.totals[p]).length) : standing(p);
    $('endb').innerHTML = '<table><thead><tr>' + [T.place,T.name,T.points,T.total].map((v) => '<th>' + v + '</th>').join('') +
      '</tr></thead><tbody>' + list.map((p) => `<tr class="${over ? winners.includes(p) ? 'ahead' : '' : p ? '' : 'you'}"><th>${rank(p)}</th><th>${T.names[p]}</th><td>${pts[p]}</td><td>${S.totals[p]}</td></tr>`).join('') + '</tbody></table>';
    if (over && day) Soli.finish(G, day);
    $('endgo').textContent = over ? T.again : T.next;
    $('endgo').onclick = () => { if (over && day) return location.assign(location.pathname); end.hidden = true; board.closest('.desk').inert = false; deal(over); };
    const first = S.order[0];
    const face=c=>wild(c) ? CardReview.joker(label(c),c===53) : CardReview.mini(rk(c),su(c),label(c),ranks[rk(c)],suit[su(c)]);
    const details=[];
    let evidence='';
    for (const {p,cards} of S.fouls || []) {
      const line=T.names[p]+' · '+(T.foul || labels.foul)+' · '+standing(p);
      details.push(line);
      evidence+=CardReview.rows([cards],[line],face);
    }
    if (S.fallen!=null) details.push(T.names[S.fallen]+' · '+labels.fall+' · '+standing(S.fallen));
    for (const {from,to,cost,cards,reply} of S.chops || []) {
      const line=T.chop+' '+T.names[from]+' −'+cost+' · '+T.names[to]+' +'+cost;
      evidence+=CardReview.rows([cards,reply || []],[line,T.names[to]],face);
    }
    if (S.leftPenalty) details.push(T.names[S.order.at(-1)]+' · '+labels.penalty+' −'+S.leftPenalty);
    const why=[T.names[first]+' · '+standing(first)+(spec.tribute ? '' : ' · '+T.points+' '+pts[first]),...details,over && $('endh').textContent].filter(Boolean).join(' · ');
     
    const seated = S.instant ? S.order : S.hand.map((_, p) => p);
    $('endb').innerHTML += evidence + CardReview.rows(seated.map((p) => tidy(S.hand[p])), seated.map((p) => T.names[p]), face);
    Soli.told?.(first===0);
    EndShow.present(T.ending, why, over ? winners.length === 1 && winners[0] === 0 : first === 0, false,
      { short: !over || [T.draw, T.tie].some((x) => x && $('endh').textContent.startsWith(x)) });
    seats();
    EndShow.whole(board);
  }
  $('new').onclick = () => CardReview.confirmNew(T, (S.turns || S.prev?.length) && !S.result?.winners.length || !!S.resume?.S.turns && !S.resume.S.result, () => deal(true));
  $('opt').value = level;
  $('opt').onchange = () => { level = +$('opt').value; write(HOME + '-opt', level); };
  const panel = $('rulesBox');
  $('rules').onclick = () => {
    if (ui?.settings) {
       
      if (!S.result && !mine()) {
        clearTimeout(timer);
        const paused = S;
        panel.addEventListener('close', () => {
          if (S === paused) update();
        }, {once:true});
      }
      return ui.settings(panel,S,picked,session => deal(true,session));
    }
    if (ui) {
      panel.innerHTML = ui.guide()+'<button class="done">'+T.done+'</button>';
      return panel.showModal();
    }
    panel.innerHTML = '<h2>' + T.rules + '</h2>' + OPTS.map((o, i) => {
      const name = '<span>' + o.label + '<small>' + o.note + '</small></span>';
      const input = o.values ? name + `<select data-o="${o.id}"${day ? ' disabled' : ''}>` + o.values.map((v, i) => `<option value="${v}"${(day ? S.o : rules)[o.id] === v ? ' selected' : ''}>${o.names[i]}</option>`).join('') + '</select>' :
        `<input type="checkbox" data-o="${o.id}"${(day ? S.o : rules)[o.id] ? ' checked' : ''}${day ? ' disabled' : ''}>` + name;
      return '<label class="opt">' + input + '</label>' + (o.values && !OPTS[i + 1]?.values ? '<h2>' + T.local + '</h2>' : '');
    }).join('') + '<p class="note">' + T.rulesNote + '</p><button class="done">' + T.done + '</button>';
    panel.showModal();
  };
  panel.onclick = (e) => { if (e.target === panel || e.target.closest('.done')) panel.close(); };
  if (!ui?.settings) panel.onchange = ({ target: b }) => { rules[b.dataset.o] = b.type === 'checkbox' ? b.checked : +b.value; write(RKEY, rules); };
  const root = document.documentElement, look = { table: 'green', back: 'red', cards: 'classic' }; try { Object.assign(look, JSON.parse(localStorage.getItem('solicards-look') || '{}')); } catch {   }
  const paint = () => { for (const k in look) root.dataset[k] = look[k]; }; paint();
  const sty = $('sty');
  $('style').setAttribute('aria-label', T.style);
  sty.innerHTML = Object.entries({ table: ['green', 'blue', 'wine', 'night'], back: ['red', 'blue', 'green', 'black'], cards: ['classic', 'holdem', 'four', 'big', 'old'] }).map(([k, v]) => `<div data-row="${k}">${v.map((x) => `<button type="button" class="sw sw-${k}" data-k="${k}" data-v="${x}" aria-label="${T.styles[k]}${comma}${T.styles[x]}"></button>`).join('')}</div>`).join('');
  sty.onclick = (ev) => { const b = ev.target.closest('button'); if (!b) { if (ev.target === sty) sty.close(); return; } look[b.dataset.k] = b.dataset.v; try { localStorage.setItem('solicards-look', JSON.stringify(look)); } catch {   } paint(); render(); };
  $('style').onclick = () => sty.showModal();
  addEventListener('resize', render);
  Computer.undo(() => ({ S }), was => {
    arrived([]); EndShow.reset(); $('end').hidden = true; board.closest('.desk').inert = false;
    clearTimeout(pause); cleared = null; receipt = false; announce([]);
    ui?.reopen?.(S); ({ S } = was); update();
  });
  const saved = read(KEY);
  if (T.daymatch && $('day')) CardReview.deal(T, HOME, day, saved?.day === day && saved.S.turns);
  if (saved?.S && (!day || saved.day === day)) {
    ({ S, receipt } = saved);
    Soli.round?.(S.turns);
     
    if (Array.isArray(saved.picked)) {
      update(mine() ? saved.picked.filter(c => S.hand[0].includes(c)) : []);
    } else {
      if (jp) S.o.spadeCut ?? (S.o.spadeCut = false);
      else if (G === 'tienlen' && S.o.reenter == null) Object.assign(S.o, { reenter: false, oldPenalty: true });
      update();
    }
  } else deal(true);
})();
