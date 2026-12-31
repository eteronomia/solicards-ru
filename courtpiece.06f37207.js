 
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
 
var CourtPiece = (() => {
  const right=p=>(p+3)%4, suit=c=>Math.floor(c/13), high=c=>c%13 || 13;
  const hokm=mode=>mode==='hokm' || mode==='baam';
  const four=fn=>Array.from({length:4},(_,i)=>fn(i));
  function deck(rand) {
    const a=Array.from({length:52},(_,i)=>i);
    for(let i=51;i;i--) {
      const j=Math.floor(rand()*(i+1));
      [a[i],a[j]]=[a[j],a[i]];
    }
    return a;
  }
  function start(mode='open',deals=hokm(mode)?7:14,rand=Math.random) {
    const s={mode,deals,number:0,run:[0,0],score:[0,0],winner:-1};
    if(!hokm(mode)) return deal(s,Math.floor(rand()*4),rand);
     
    const flips=[];
    let first=-1, p=0;
    for(const c of deck(rand)) {
      flips.push([p,c]);
      if(c%13===0) {
        if(first>=0) break;
        first=p;
      }
      do { p=right(p); } while(p===first);
    }
    return Object.assign(s,{phase:'aces',turn:0,flips,index:1,first,second:p});
  }
  function seat(s) {
     
    const a=s.first,b=s.second;
    if((a+2)%4===b) return a;
    if(!b) return 2;
    if(!a || a!==2) return a;
    return (b+2)%4;
  }
  const order=(a,b)=>suit(a)-suit(b) || high(b)-high(a);
  function give(s,p,n) {
    const hand=s.hands[p];
    hand.push(...s.stock.splice(0,n));
    hand.sort(order);
  }
  function deal(s,dealer,rand) {
    const caller=right(dealer);
    Object.assign(s,{number:s.number+1,dealer,caller,turn:caller,phase:'call',stock:deck(rand),
      hands:four(()=>[]),trick:[],history:[],taken:[0,0],held:null,trump:-1,must:false,
      exposed:null,points:0,nextDealer:null});
    for(let p=caller;;p=right(p)) {
      give(s,p,5);
      if(hokm(s.mode) || p===dealer) break;
    }
    return s;
  }
  function call(s,n) {
    if(s.mode==='hidden') {
      const h=s.hands[s.caller];
      if(!h.includes(n)) throw Error('Choose a card from the first five');
      s.held=h.splice(h.indexOf(n),1)[0];
    } else {
      if(![0,1,2,3].includes(n)) throw Error('Choose a suit');
      s.trump=n;
    }
    if(hokm(s.mode)) for(let p=right(s.caller);p!==s.caller;p=right(p)) give(s,p,5);
    for(let i=0;i<2;i++) for(let p=s.caller;;p=right(p)) {
      give(s,p,4);
      if(p===s.dealer) break;
    }
    s.phase='play';
  }
  const led=t=>t.length?suit(t[0][1]):-1;
  function legal(v) {
    const required=v.must?v.trump:led(v.trick);
    const follow=v.hand.filter(c=>suit(c)===required);
    return follow.length?follow:v.hand;
  }
  function canReveal(v) {
    return v.hidden && (v.trick.length?!v.hand.some(c=>suit(c)===led(v.trick)):v.turn===v.caller);
  }
   
  function best(t) {
    const value=([,c,trump])=>high(c)+(suit(c)===led(t)?14:trump?28:0);
    return t.reduce((a,b)=>value(a)>value(b)?a:b);
  }
  function settle(s) {
    const team=+(s.taken[1]>s.taken[0]), n=s.taken[team], sweep=!s.taken[1-team];
    if(n<7 || ['long','baam'].includes(s.mode) && sweep && n<13) return;
    const called=team===(s.caller&1);
    s.phase='end';
    s.nextDealer=called?s.dealer:s.caller;
    if(hokm(s.mode)) {
       
      const shutout=sweep || s.mode==='baam' && s.history.length>=7 &&
        s.history.slice(0,7).every(h=>(h.winner&1)===team);
      s.points=shutout?(called?2:3):1;
      s.score[team]+=s.points;
      if(s.score[team]>=7) s.winner=team;
    } else {
      s.run[1-team]=0;
      s.run[team]++;
      if(sweep || s.run[team]===7) {
        s.points=1;
        s.score[team]++;
        s.run[team]=0;
        if(called) s.nextDealer=(s.dealer+2)%4;
      }
      if(s.number===s.deals) s.winner=s.score[0]===s.score[1]?2:+(s.score[1]>s.score[0]);
    }
  }
  function view(s) {
    const {turn,caller,trump,trick,history,must,mode,phase}=s;
    return {turn,caller,trump,trick,history,must,mode,phase,hand:s.hands[turn],
      hidden:s.held!==null,own:turn===caller?s.held:null};
  }
  function move(s,n,rand=Math.random) {
    if(s.phase==='aces') {
      if(s.index<s.flips.length) { s.turn=s.flips[s.index++][0]; return; }
      return deal(s,(seat(s)+1)%4,rand);
    }
    if(s.phase==='end' && s.winner<0) return deal(s,s.nextDealer,rand);
    if(s.phase==='call') return call(s,n);
    if(s.phase==='between') { s.phase='play'; return; }
    if(s.phase!=='play') throw Error('Game over');
    const v=view(s);
    if(n==='show') {
      if(!canReveal(v)) throw Error('Follow suit');
      s.trump=suit(s.held);
      s.hands[s.caller].push(s.held);
      s.hands[s.caller].sort(order);
      s.exposed={card:s.held,at:s.history.length,index:s.trick.length,by:s.turn};
      s.held=null; s.must=true;
      return;
    }
    if(!legal(v).includes(n)) throw Error('Illegal play');
    v.hand.splice(v.hand.indexOf(n),1);
    s.trick.push([s.turn,n,suit(n)===s.trump]);
    s.must=false;
    s.turn=right(s.turn);
    if(s.trick.length===4) {
      const winner=best(s.trick)[0];
      s.history.push({winner,trick:s.trick});
      s.turn=winner;
      s.taken[winner&1]++;
      s.trick=[];
      s.phase='between';
      settle(s);
    }
  }
  function choose(v,level,rand=Math.random) {
    const gear=Levels.gear('courtpiece',level,rand), pick=a=>a[Math.floor(rand()*a.length)];
    if(v.phase==='call') {
      const weight=four(t=>v.hand.reduce((n,c)=>n+(suit(c)===t?1+(gear===3?Math.max(0,high(c)-9)*.26:0):0),0));
      const t=gear===1?suit(pick(v.hand)):pick([0,1,2,3].filter(t=>weight[t]===Math.max(...weight)));
      return v.mode==='hidden'?v.hand.filter(c=>suit(c)===t).at(-1):t;
    }
    const a=legal(v), t=v.trick, now=t.length && best(t), ally=now && now[0]===(v.turn+2)%4;
    if(canReveal(v) && (!a.length || t.length && !ally || !t.length && gear===3 && v.hand.some(c=>suit(c)===suit(v.own) && high(c)===13))) return 'show';
    if(gear===1) return pick(a);
    const trump=c=>suit(c)===v.trump;
    const cost=c=>high(c)+(trump(c)?14:0);
    const cheap=cards=>cards.reduce((x,y)=>cost(x)<cost(y)?x:y);
    if(!t.length) {
      if(gear===3) {
        const seen=new Set(v.history.flatMap(h=>h.trick.map(x=>x[1])));
        const masters=a.filter(c=>Array.from({length:13-high(c)},(_,i)=>13*suit(c)+(13-i)%13).every(x=>seen.has(x)));
        if(masters.length) return masters.find(trump)??pick(masters);
        return cheap(a);
      }
      return pick(a);
    }
    const winning=a.filter(c=>best([...t,[v.turn,c,trump(c)]])[0]===v.turn);
    if(!winning.length) return cheap(a);
     
    if(ally && (t.length===3 || gear===2 || trump(cheap(winning)))) return cheap(a);
    if(gear===3 && t.length===2 && !trump(cheap(winning))) return winning.reduce((x,y)=>high(x)>high(y)?x:y);
    return cheap(winning);
  }
  return {start,move,view,legal,canReveal,best,choose,suit,settle};
})();
if (typeof module === 'object') module.exports = CourtPiece;
 
 
 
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
  const R=CourtPiece, T=cfg.t, hokm=cfg.game==='hokm', pack=deckView(cfg);
  const board=$('board'), level=$('opt'), rules=$('rulesBox'), style=$('sty');
  const signs=pack.symbols, rank=c=>c%13, label=c=>pack.label(rank(c),R.suit(c));
  const names=CardReview.seats(cfg,4,render,true).names, teams=[T.us,T.them];
  const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
  const name=p=>'<bdi>'+esc(names[p])+'</bdi>', mini=c=>CardReview.mini(rank(c),R.suit(c),esc(label(c)));
  const lang=document.documentElement.lang;
  const numbers=new Intl.NumberFormat(lang,{numberingSystem:{ur:'arabext',hi:'deva'}[lang]});
  const num=n=>numbers.format(n);
  const key='solicards-'+cfg.game;
  const read=k=>{ try { return JSON.parse(Soli.store.getItem(k)); } catch { return null; } };
  const write=(k,x)=>{ try { Soli.store.setItem(k,JSON.stringify(x)); } catch {} };
  const day=new URLSearchParams(location.search).has('daily')?Soli.dealDate():'';
  const save=key+(day?'-daily':'');
  let s=read(save), timer, arrived=Soli.arrivals();
  Soli.round?.(s?.started);
  const daily=Soli.challenge(T,null,()=>({started:!!s?.started,resume:day && read(key)?()=>location.assign(location.pathname):null}));
  function shuffleSource(n) {
    if(!day) return Math.random;
    let seed=Date.parse(day)/86400000+n*65537;
    return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  }
  const mine=()=>!s.turn && ['call','play'].includes(s.phase);
  function fresh(mode,deals) {
    EndShow.reset(); Computer.reset(); Computer.forget();
    arrived=Soli.arrivals();
    s=R.start(mode,deals,shuffleSource(0));
    s.day=day;
    advance();
  }
  function advance() {
    clearTimeout(timer);
    write(save,s);
    if(day && s.winner>=0) Soli.finish(cfg.game,day);  
    render();
    if(mine()) return;
    const wait={call:1500,play:s.must?1450:780,between:1450,end:1200,
      aces:s.index===s.flips?.length?1550:380}[s.phase];
    function step() {
      if(rules.open || style.open || document.hidden) { timer=setTimeout(step,300); return; }
      if(s.phase==='end') return finish();
      Computer.begin(true);
      act(['call','play'].includes(s.phase)?R.choose(R.view(s),Number(level.value)):null);
    }
    timer=setTimeout(step,Computer.delay(wait));
  }
  function act(n) {
    if(mine()) { Soli.played(); s.started=true; }
    R.move(s,n,shuffleSource(s.number+1));
    advance();
  }
  function face(c,cls='') {
    const t=R.suit(c);
    return `<span data-c="${c}" class="card up ${cls} ${t%2?'red':''}" role="img" aria-label="${esc(label(c))}"><i class="face" style="--s:${t};--r:${rank(c)}"><b></b><u></u><em></em></i></span>`;
  }
  function seat(p) {
    const draw=s.phase==='aces';
    const flip=draw && s.flips.slice(0,s.index).findLast(a=>a[0]===p);
    const open=s.phase==='end';
    const cards=flip?face(flip[1],!rank(flip[1])?'sel':''):draw?'':s.hands[p].map(c=>open?face(c):'<i class="back"></i>').join('');
     
    const who=draw?[T.you,T.cardSeats.left,T.cardSeats.top,T.cardSeats.right][p]:names[p];
    const role=open && !p?'':draw?(flip && !rank(flip[1])?(p===s.first?T.caller:T.cardSeats.partner):''):s.dealer===p?T.dealer:'';
    return `<div class="cp-seat cp-s${p} ${s.turn===p?'cp-active':''}"><div dir="ltr"${open?' class="cp-open"':''}>${cards}</div><span class="tag"><bdi>${esc(who)}</bdi>${role?' · '+role:''}</span></div>`;
  }
  function heading() {
    const mark=s.held!==null?`<i class="back cp-held" role="img" aria-label="${T.secret}"></i>`:
      s.trump<0?'':`<strong role="img" aria-label="${pack.suit(s.trump)}">${signs[s.trump]}</strong>`;
    const chase=s.mode==='baam' && Math.max(...s.taken)>=7 && s.phase!=='end';
    return `<div class="cp-head">
      <div class="cp-score tag"><span>${teams[0]} <strong>${num(s.taken[0])}</strong></span>
      <span>${T.tricks}</span><span><strong>${num(s.taken[1])}</strong> ${teams[1]}</span></div>
      <div class="cp-call tag">${T.caller} · ${name(s.caller)} ${mark}${chase?' · '+T.chase:''}</div>
    </div>`;
  }
  function centre() {
    const last=['between','end'].includes(s.phase)?s.history.at(-1):null;
    const trick=(last?.trick||s.trick).map(([p,c])=>face(c,'cp-p'+p+(p===last?.winner?' sel':''))).join('');
    const own=s.phase==='end' && s.hands[0].length?seat(0):'';
    return `<div class="cp-centre">${seat(1)+seat(2)+seat(3)+own}<div class="cp-trick" dir="ltr">${trick}</div></div>`;
  }
  function hand() {
    const legal=!mine()?[]:s.phase==='play'?R.legal(R.view(s)):s.mode==='hidden'?s.hands[0]:[];
    const news=arrived(s.hands[0]);
    const cards=s.hands[0].map(c=>{
      const enabled=legal.includes(c);
      return `<span data-card="${c}"${enabled?' role="button" tabindex="0"':''} aria-label="${esc(label(c))}" class="cp-card${enabled?' cp-live':legal.length?' cp-off':''}">${face(c,news.has(c)?'drawn':'')}</span>`;
    }).join('');
    return `<div class="cp-hand" dir="ltr">${cards}</div>`;
  }
  function controls() {
    if(s.phase==='call') {
      if(!mine()) return [''];
      if(s.mode==='hidden') return [T.hold];
      return [T.choose,signs.map((sign,i)=>`<button data-choice="${i}" aria-label="${pack.suit(i)}" title="${pack.suit(i)}" class="${i%2?'cp-red':''}">${sign}</button>`).join('')];
    }
    if(s.phase!=='play') {
      const [,card,trump]=R.best(s.history.at(-1).trick);
      const reason=trump?T.highTrump:T.highLead;
      return [name(s.turn)+' · '+reason+' · <bdi>'+esc(label(card))+'</bdi>'];
    }
    const v=R.view(s), can=R.canReveal(v);
    if(s.must) {
      const action=v.hand.some(c=>R.suit(c)===v.trump)?T.must:T.free;
      return [T.shown+' · <bdi>'+esc(label(s.exposed.card))+'</bdi> · '+(mine()?action:name(s.turn))];
    }
    if(!mine()) return [name(s.turn)+' …'];
    const t=R.suit(s.trick[0]?.[1]), follow=v.hand.some(c=>R.suit(c)===t);
    return [!v.hand.length?'':!s.trick.length?T.lead:follow?T.follow+' '+signs[t]:T.free,can?`<button data-choice="show">${T.show}</button>`:''];
  }
   
  function spread(seat,reserve) {
    const fan=seat.querySelector('.cp-open');
    if(!fan?.childElementCount) return;
    const row=[...fan.children], w=row[0].offsetWidth, h=row[0].offsetHeight;
    const room=seat.clientWidth-reserve;
     
    const across=room<w+15*(row.length-1)?Math.ceil(row.length/2):row.length;
    const step=Math.min(w+3,Math.max(15,(room-w)/Math.max(1,across-1)));
    fan.style.setProperty('--across',across);
    fan.style.setProperty('--step',step+'px');
    Soli.faces(row.map((el,i)=>[el,i%across*step,Math.floor(i/across)*(h+3)]),w,h);
  }
  function layout() {
    const width=board.clientWidth, flat=Soli.sideways(), top=board.getBoundingClientRect().top+scrollY;
    const height=Math.min(830,Math.max(flat?265:384,Soli.height()-top-(flat?15:29)));
    const cw=Math.floor(Math.min(118,width/4.7,height*(flat?.176:.184)));
    board.style.height=(s.phase==='end'?Math.max(212,Math.min(height-95,480)):height)+'px';
    board.style.setProperty('--cw',cw+'px');
    const ch=Math.round(cw*pack.pack.ratio);
    board.style.setProperty('--ch',ch+'px');
    const cards=[...board.querySelectorAll('.cp-hand .card')];
    const step=Math.min(cw+6,(width-cw-8)/Math.max(cards.length-1,1));
    board.style.setProperty('--cp-step',step+'px');
    pack.layout(cw,cw<84);
    Soli.faces(cards.map((el,i)=>[el,i*step,0]),cw,ch);
    for(const el of board.querySelectorAll('.cp-draw .card')) Soli.faces([[el,0,0]],cw,ch);
    const zone=board.querySelector('.cp-trick');
    if(!zone) return;
    const actions=board.querySelector('.cp-actions');
    const felt=board.parentElement;
    felt.style.setProperty('--beside',Math.round(actions.getBoundingClientRect().bottom-felt.getBoundingClientRect().top-46)+'px');
    const partner=board.querySelector('.cp-s2');
    if(s.phase==='end') {
      spread(partner,78);
      for(const p of [1,3]) spread(board.querySelector('.cp-s'+p),6);
    }
    zone.style.top=(flat?0:partner.offsetTop+partner.offsetHeight+6)+'px';
    const space=width-2*Math.max(...[1,3].map(p=>board.querySelector('.cp-s'+p).offsetWidth+width*.02+5));
    const size=Math.floor(Math.min(cw*.94,(zone.clientHeight-8)/(2.06*pack.pack.ratio),space/3.16));
    const play=Math.max(23,size), high=play*pack.pack.ratio;
    zone.style.setProperty('--cw',play+'px');
    zone.style.setProperty('--ch',high+'px');
    zone.classList.toggle('jumbo',play<84);
    for(const el of zone.children) Soli.faces([[el,0,0]],play,high);
    const own=board.querySelector('.cp-s0');
    if(own) {
      own.style.setProperty('--cp-play',play+'px');
      spread(own,40);
    }
  }
  function render() {
    board.dataset.phase=s.phase;
    if(s.phase==='aces') {
      const pair=s.index===s.flips.length, first=s.flips.slice(0,s.index).some(a=>!rank(a[1]));
      const text=pair?T.paired:first?T.secondAce:T.firstAce;
      board.innerHTML=`<div class="cp-opening tag" role="status">${text}</div><div class="cp-draw">${[0,1,2,3].map(seat).join('')}</div>`;
    } else {
      const [tip,buttons]=controls();
      board.innerHTML=heading()+centre()+`<div class="cp-actions"><div class="tag" role="status">${tip}</div>${buttons?'<div dir="ltr">'+buttons+'</div>':''}</div>`+(s.phase==='end'?'':hand());
    }
    for(const f of board.querySelectorAll('.face')) {
      const r=Number(f.style.getPropertyValue('--r')), t=Number(f.style.getPropertyValue('--s'));
      f.parentNode.classList.toggle('pic',r>9);
      pack.face(f.parentNode,['A',2,3,4,5,6,7,8,9,10,'J','Q','K'][r],signs[t]);
    }
    board.dataset.turn=mine()?'me':s.phase==='end'?'end':'cpu';
    Computer.free(mine() || s.phase==='end',mine());
    const past=['play','between'].includes(s.phase) && s.history.at(-1);
    Computer.review(past ? () => CardReview.last(past.trick,past.winner,names.map(esc),mini) : null);
    layout();
  }
  function finish() {
    const team=+(s.taken[1]>s.taken[0]), over=s.winner>=0, won=over?s.winner===0:!team;
    const reason=hokm?(s.taken[team]===13?T.baam:s.points===3?T.down:s.points===2?T.sweep:T.wonDeal):
      !s.taken[1-team]?T.sweep:s.points?T.seven:T.wonDeal;
    const result=T.score.replace('{}',num(s.taken[team])).replace('{}',num(s.taken[1-team]));
    const earned=hokm?num(s.points)+' '+T.points:s.points?T.oneCourt:'';
    const why=[teams[team],reason,result,earned].filter(Boolean).join(' · ');
    const deal=[T.deal+' '+num(s.number),teams[team],result,s.trump>=0?pack.suit(s.trump):''].filter(Boolean).join(' · ');
    const scores=(hokm?T.points:T.courts)+' · '+teams[0]+' '+num(s.score[0])+' · '+teams[1]+' '+num(s.score[1]);
    const streak=!hokm && s.run[team]?`<div>${T.run} · ${teams[team]} <bdi dir="ltr">${num(s.run[team])}/${num(7)}</bdi></div>`:'';
    const caller=(s.nextDealer+3)%4;
    $('endh').textContent=over?s.winner===2?T.draw:won?T.won:T.lost:T.handEnd;
    const summary=over?`<div>${scores}</div><div>${deal}</div>`:`<div>${T.deal} <bdi dir="ltr">${num(s.number)}${hokm?'':'/'+num(s.deals)}</bdi> · ${why}</div><div>${scores}</div>${streak}`;
    $('endb').innerHTML=summary+
      (over?'':`<div>${hokm && caller===s.caller?T.stays:T.nextCall} · ${name(caller)}</div>`)+
      CardReview.tricks(s.history,names.map(esc),mini,null,true);
    $('endb').querySelectorAll('.reviewCards').forEach((row,i)=>{
      const {winner,trick}=s.history[i];
      row.querySelector('strong').textContent=num(i+1)+'. '+names[winner];
      row.querySelectorAll('.by-seat').forEach((el,j)=>{
        el.classList.toggle('cp-winner',trick[j][0]===winner);
      });
    });
    $('endgo').textContent=over?T.again:T.nextDeal;
    $('endgo').onclick=()=>{
      if(over && day) return location.assign(location.pathname);
      if(over) return fresh(s.mode,s.deals);
      EndShow.reset(); Computer.reset(); Computer.forget(); act(null);
    };
    Soli.told?.(s.taken[0]>s.taken[1]);
    CardReview.show(T,over?scores:why,won,'',!over);
  }
  board.onclick=e=>{
    if(!mine()) return;
    const card=e.target.closest('.cp-live');
    if(card) return act(Number(card.dataset.card));
    const choice=e.target.closest('[data-choice]')?.dataset.choice;
    if(choice!==undefined) act(choice==='show'?choice:Number(choice));
  };
  board.onkeydown=e=>{
    if(e.target.matches('.cp-live') && ['Enter',' '].includes(e.key)) { e.preventDefault(); e.target.click(); }
  };
  $('hint').onclick=()=>{
    if(!mine()) return;
    const choice=R.choose(R.view(s),3);
    const attr=choice==='show'||s.phase==='call' && s.mode!=='hidden'?'choice':'card';
    const el=board.querySelector(`[data-${attr}="${choice}"]`);
    if(el) { el.classList.add('cp-hint'); Soli.hintFocus(el); setTimeout(()=>el.classList.remove('cp-hint'),2200); }
  };
  level.value=String(read(key+'-level')||2);
  level.onchange=()=>write(key+'-level',Number(level.value));
  $('new').onclick=()=>CardReview.confirmNew(T,s.winner<0 && s.started,()=>day?location.assign(location.pathname):fresh(s.mode,s.deals));
  $('rules').onclick=()=>{
    rules.innerHTML=`<h2>${T.rules}</h2>`+cfg.options.map(o=>
      `<label class="opt"><span>${o.label}</span><select data-o="${o.id}" ${day?'disabled':''}>${o.values.map((n,i)=>`<option value="${n}" ${s[o.id]===n?'selected':''}>${o.names[i]}</option>`).join('')}</select></label>`
    ).join('')+`<p class="note">${cfg.options[0].note}</p>`+`<button class="done">${T.done}</button>`;
    rules.showModal();
  };
  rules.onclick=e=>{
    if(e.target===rules) rules.close();
    if(e.target.closest('.done')) {
      rules.close();
      if(day) return;
      const mode=rules.querySelector('[data-o=mode]').value, deals=hokm?7:Number(rules.querySelector('[data-o=deals]').value);
      if(mode!==s.mode || deals!==s.deals) CardReview.confirmNew(T,s.winner<0 && s.started,()=>fresh(mode,deals));
    }
  };
  style.innerHTML=Object.entries({table:['green','blue','wine','night'],back:['red','blue','green','black'],cards:['classic','holdem','four','big','old']})
    .map(([k,a])=>`<div data-row="${k}">${a.map(v=>`<button class="sw sw-${k}" data-k="${k}" data-v="${v}"></button>`).join('')}</div>`).join('');
  const look=read('solicards-look')||{table:'green',back:'red',cards:'classic'};
  const paint=()=>{ for(const k in look) document.documentElement.dataset[k]=look[k]; pack.dress(); };
  style.onclick=e=>{
    const b=e.target.closest('[data-k]');
    if(!b) { if(e.target===style) style.close(); return; }
    look[b.dataset.k]=b.dataset.v;
    write('solicards-look',look); paint(); layout();
  };
  $('style').onclick=()=>style.showModal();
  $('scoreline').hidden=true;
  if(document.body.classList.contains('embed')) $('day').after(level);
  else $('day').classList.add('help');
  $('day').setAttribute('aria-pressed',String(!!day));
  $('day').onclick=()=>location.assign(location.pathname+(day===Soli.dealDate()?'':'?daily'));
  paint(); pack.palette(paint); daily(day);
  Computer.undo(()=>({s}),was=>{
    EndShow.reset(); $('end').hidden=true; board.closest('.desk').inert=false; arrived([]);
    ({s}=was); advance();
  });
  if(s && s.day===day) advance(); else fresh(cfg.options[0].def,cfg.options[1]?.def ?? 7);
  addEventListener('resize',layout);
  document.fonts.ready.then(layout);
  if(!location.hash && (Soli.sideways() || innerWidth<=760)) requestAnimationFrame(()=>Soli.show(true));
})();
