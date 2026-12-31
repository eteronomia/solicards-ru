 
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
 
var Crib = (() => {
  const rk = (c) => c % 13, su = (c) => Math.floor(c / 13), pip = (c) => Math.min(10, rk(c) + 1);
  const deck = Array.from({ length: 52 }, (_, i) => i), sort = (h) => h.sort((a,b) => rk(a) - rk(b) || a - b);
  let rand = Math.random;
  function shuffle() {
    const d = deck.slice();
    for (let i = 51; i; i--) { const j = Math.floor(rand() * (i + 1)); [d[i],d[j]] = [d[j],d[i]]; }
    return d;
  }

   
  function show(h, starter, crib = false) {
    const a = starter == null ? h : [...h, starter], steps = [];
    let total = 0;
    const add = (kind, cards, n) => steps.push({ kind, cards, n, total: total += n });
    const sums = [0], runs = [], pairs = [], fifteens = [];
    let longest = 3;
    for (let m = 1; m < 1 << a.length; m++) {
      const i = 31 - Math.clz32(m), rest = m ^ (1 << i);
      sums[m] = sums[rest] + pip(a[i]);
      const cards = a.filter((_, j) => m & (1 << j)), n = cards.length;
      if (sums[m] === 15) fifteens.push(cards);
      if (n === 2 && rk(cards[0]) === rk(cards[1])) pairs.push(cards);
      if (n < longest) continue;
      const r = cards.map(rk);
      if (new Set(r).size === n && Math.max(...r) - Math.min(...r) === n - 1) {
        if (n > longest) { runs.length = 0; longest = n; }
        runs.push(cards);
      }
    }
    for (const f of fifteens.sort((x,y) => x.length - y.length)) add('fifteen', f, 2);
    for (const p of pairs) add('pair', p, 2);
    for (const r of runs) add('run', r, r.length);
    if (h.every((c) => su(c) === su(h[0]))) {
      if (starter != null && su(starter) === su(h[0])) add('flush', a, 5);
      else if (!crib) add('flush', h, 4);
    }
    const jack = h.find((c) => rk(c) === 10 && su(c) === su(starter));
    if (jack != null) add('nobs', [jack,starter], 1);
    return { steps, total };
  }

   
  const cache = new Uint8Array(13 ** 5), freq = new Uint8Array(13), sums = new Uint8Array(32);
  function ranks(a,b,c,d,e) {
    const key = (((a * 13 + b) * 13 + c) * 13 + d) * 13 + e;
    if (cache[key]) return cache[key] - 1;
    let n = 0, size = 1, len = 0, copies = 1;
    for (const r of [a,b,c,d,e]) {
      n += 2 * freq[r]++;
      for (let i = 0; i < size; i++) if ((sums[size+i] = sums[i] + Math.min(10,r+1)) === 15) n += 2;
      size *= 2;
    }
    for (const f of freq) {
      if (f) { len++; copies *= f; }
      else { if (len >= 3) n += len * copies; len = 0; copies = 1; }
    }
    freq.fill(0);
    if (len >= 3) n += len * copies;
    cache[key] = n + 1;
    return n;
  }
  function score(h, s, crib = false) {
    const [a,b,c,d] = h, suit = su(s);
    let n = ranks(rk(a),rk(b),rk(c),rk(d),rk(s));
    if (su(a) === su(b) && su(a) === su(c) && su(a) === su(d)) n += suit === su(a) ? 5 : crib ? 0 : 4;
    return n + h.includes(13 * suit + 10);
  }

   
  function combination(pile, c) {
    const r = rk(c);
    let hi = r, lo = r, seen = 1 << r, run = 0, n = 1;
    for (let i = pile.length - 1; i >= 0; i--) {
      const k = rk(pile[i]);
      if (n === 1 && k === r) {
        while (i >= 0 && rk(pile[i--]) === r) n++;
        return n * (n - 1);
      }
      if (seen & (1 << k)) break;
      seen |= 1 << k; hi = Math.max(hi,k); lo = Math.min(lo,k);
      if (++n >= 3 && hi - lo === n - 1) run = n;
    }
    return run;
  }
  const bonus = (n) => n === 15 || n === 31 ? 2 : 0;
  const fits = (h, count) => h.some((c) => pip(c) + count <= 31);
  const defaults = { target: 121, manual: 0 };
  function start(o = {}) {
    const S = { o: { ...defaults, ...o }, scores: [0,0], pegs: [[-1,0],[-1,0]], cuts: [], round: 0 };
    do { S.cut = shuffle().slice(0,2); S.cuts.push(S.cut); } while (rk(S.cut[0]) === rk(S.cut[1]));
    S.dealer = +(rk(S.cut[0]) > rk(S.cut[1]));
    deal(S); return S;
  }
  function deal(S) {
    if (S.round++) S.dealer = 1 - S.dealer;
    Object.assign(S, { phase: 'throw', turn: 0, hand: [[],[]], discard: [[],[]], starter: null,
      ledger: [], history: [], count: 0, pile: [], events: [], go: null, index: 0, claim: null });
    const d = shuffle();
    for (let i = 0; i < 12; i++) S.hand[(1 - S.dealer + i) % 2].push(d.pop());
    S.hand.forEach(sort);
     
    S.stock = d[Math.floor(rand() * (d.length - 4)) + 1];
  }
  function award(S, p, n, kind) {
    if (!n || S.result) return;
    const samePlay = S.events.at(-1)?.p === p;
    S.events.push({ p, n, kind });
    (S.ledger || (S.ledger = [])).push({p,n,kind});
    S.scores[p] = Math.min(S.o.target, S.scores[p] + n);
    S.pegs[p][+(S.pegs[p][0] > S.pegs[p][1]) ^ +samePlay] = S.scores[p];
    if (S.scores[p] === S.o.target) S.result = { winner: p, skunk: S.o.target - S.scores[1-p] > 30 };
  }
  function discard(S, cards) {
    const p = S.turn, h = S.hand[p];
    if (!Array.isArray(cards) || cards.length !== 2 || cards[0] === cards[1] || !cards.every((c) => h.includes(c))) return false;
    S.discard[p] = cards.slice(); S.hand[p] = h.filter((c) => !cards.includes(c));
    if (!p) { S.turn = 1; return true; }
    S.starter = S.stock; delete S.stock;
    S.phase = 'play'; S.turn = 1 - S.dealer;
    if (rk(S.starter) === 10) award(S,S.dealer,2,'heels');
    return true;
  }
  function peg(S, c) {
    const p = S.turn, q = 1-p, h = S.hand[p], i = h.indexOf(c);
    if (i < 0 || S.count + pip(c) > 31) return false;
    h.splice(i,1); S.events = []; S.go = null;
    const extra = combination(S.pile,c), same = S.pile.length && rk(S.pile.at(-1)) === rk(c);
    S.pile.push(c); S.count += pip(c); S.history.push({ p, c });
    const other = fits(S.hand[q],S.count), close = !other && !fits(h,S.count);
    if (!other && S.hand[q].length && S.count < 31) S.go = q;
    if (extra) award(S,p,extra,same ? ({2:'pair',6:'royal',12:'quad'})[extra] : 'run');
    award(S,p,bonus(S.count),S.count === 15 ? 'fifteen' : 'thirty');
    if (!S.result && close && S.count < 31) award(S,p,1,'last');
    S.turn = other ? q : p;
    if (close && !S.result) S.phase = 'reset';
    return true;
  }
  function reset(S) {
    S.pile = []; S.count = 0; S.go = null; S.events = [];
    if (!S.hand[0].length && !S.hand[1].length) { S.phase = 'show'; S.turn = 1 - S.dealer; }
    else { S.phase = 'play'; if (S.hand[1-S.turn].length) S.turn = 1-S.turn; }
    return true;
  }
  const held = (S,p) => S.history.filter((x) => x.p === p).map((x) => x.c);
  function reveal(S) {
    const crib = S.index === 2, cards = sort(crib ? S.discard.flat() : held(S,S.turn));
    return { crib, cards, ...show(cards,S.starter,crib) };
  }
  function count(S, claim) {
    const { total, crib } = reveal(S), manual = !S.turn && S.o.manual;
    if (manual && (!Number.isInteger(claim) || claim < 0 || claim > total)) return false;
    S.claim = manual ? claim : total;
    S.events = []; award(S,S.turn,S.claim,crib ? 'crib' : 'hand');
    if (manual) award(S,1,total-claim,'muggins');
    S.phase = 'shown'; return true;
  }
  function play(S,a) {
    if (S.result) return false;
    switch (S.phase) {
      case 'throw': return discard(S,a);
      case 'play': return peg(S,a);
      case 'reset': return reset(S);
      case 'show': return count(S,a);
      case 'shown':
        if (++S.index === 3) deal(S);
        else { S.turn = S.dealer; S.phase = 'show'; S.events = []; S.claim = null; }
        return true;
    }
  }

   
   
   
  function cribValues(six) {
    const unknown = deck.filter((c) => !six.includes(c)), f = Array(13).fill(0), suits = [0,0,0,0];
    for (const c of unknown) { f[rk(c)]++; suits[su(c)]++; }
    const triples = new Uint16Array(455*4);
    let size = 0;
    for (let i = 0; i < 13; i++) for (let j = i; j < 13; j++) for (let k = j; k < 13; k++) {
      const ways = f[i] * (f[j] - (j === i)) * (f[k] - (k === j) - (k === i)) / (i === k ? 6 : i === j || j === k ? 2 : 1);
      if (ways) { triples[size++] = i; triples[size++] = j; triples[size++] = k; triples[size++] = ways; }
    }
    const nobs = suits.reduce((n,v,s) => n + (unknown.includes(13*s+10) ? 2*(v-1)/(46*45) : 0),0);
    function value(a,b) {
      let n = 0;
      for (let t = 0; t < size; t += 4) n += triples[t+3] * ranks(rk(a),rk(b),triples[t],triples[t+1],triples[t+2]);
      const m = suits[su(a)];
      if (su(a) === su(b)) n += 5 * m*(m-1)*(m-2)/6;
      return n / 15180 + nobs + (rk(a) === 10 ? m/46 : 0) + (rk(b) === 10 ? suits[su(b)]/46 : 0);
    }
    return { unknown, value };
  }
  function toss(h, own, level, need, danger, endgame) {
    const crib = level === 3 && cribValues(h);
     
    const late = crib && endgame && Math.min(need,danger) <= 10;
    const samples = late && crib.unknown.map((s) => {
      const pool = crib.unknown.filter((c) => c !== s), other = [];
      while (other.length < 4) other.push(pool.splice(Math.floor(rand()*pool.length),1)[0]);
      return { other, pts: score(other,s) };
    });
    let best, high = -Infinity;
    for (let i = 0; i < 5; i++) for (let j = i+1; j < 6; j++) {
      const keep = h.filter((_,k) => k !== i && k !== j), pair = [h[i],h[j]];
      let v = 0;
       
      if (!crib) v = show(keep).total + (level === 1 ? rand()*8 : 0);
      else {
        const box = crib.value(...pair);
        for (let k = 0; k < 46; k++) {
          const s = crib.unknown[k], hand = score(keep,s);
          v += hand;
          if (!late) continue;
          const { other, pts } = samples[k], heels = rk(s) === 10 ? 2 : 0;
          const left = need - (own ? heels : 0), threat = danger - (own ? 0 : heels);
          const outcome = trial(keep,other,[],0,greedy(own ? other : keep,[],0),left,threat,own,hand,pts,box);
          v += outcome;
        }
        v = v / 46 + (own ? box : -box);
      }
      if (v > high) { high = v; best = pair; }
    }
    return best;
  }
  function greedy(h, pile, count) {
    let high = -1, best;
    for (const c of h) if (count + pip(c) <= 31) {
      const v = combination(pile,c) + bonus(count+pip(c));
      if (v > high) { best = c; high = v; }
    }
    return best;
  }
   
  const hands = [[],[]], sequence = [], points = [0,0];
  function trial(mine, other, pile, count, first, need, danger, dealer = false, hand = null, opp = 0, box = 0) {
    const h = hands, a = sequence, pts = points;
    h[0].length = h[1].length = a.length = pts[0] = pts[1] = 0;
    for (const x of mine) h[0].push(x);
    for (const x of other) h[1].push(x);
    for (const x of pile) a.push(x);
    let p = +dealer, c = first;
    if (need <= 0) return 50;
    if (danger <= 0) return -50;
    while (c != null) {
      const handNow = h[p];
      for (let i = handNow.indexOf(c); i < handNow.length-1; i++) handNow[i] = handNow[i+1];
      handNow.pop();
      count += pip(c); pts[p] += combination(a,c) + bonus(count); a.push(c);
      c = greedy(h[1-p],a,count);
      if (c != null) p = 1-p;
      else if ((c = greedy(h[p],a,count)) == null) {
        if (count < 31) pts[p]++;
        count = a.length = 0;
        if (h[1-p].length) p = 1-p;
        c = greedy(h[p],a,count);
      }
      if (pts[0] >= need) return 50;
      if (pts[1] >= danger) return -50;
    }
    if (hand != null) {
      if (dealer && pts[1]+opp >= danger) return -50;
      if (pts[0]+hand+(dealer ? box : 0) >= need) return 50;
      if (!dealer && pts[1]+opp+box >= danger) return -50;
    }
    return pts[0] - pts[1];
  }
  function choose(S, level, endgame = true) {
    const p = S.turn, h = S.hand[p], need = S.o.target-S.scores[p], danger = S.o.target-S.scores[1-p];
    if (S.phase === 'throw') return toss(h,p === S.dealer,level,need,danger,endgame);
    const legal = h.filter((c) => pip(c)+S.count <= 31);
    if (legal.length < 2) return legal[0];
     
    if (level === 1) {
      const c = greedy(h,S.pile,S.count), n = combination(S.pile,c) + bonus(S.count+pip(c));
      return n && (n >= need || rand() < .5) ? c : legal[Math.floor(rand()*legal.length)];
    }
    if (level === 2) return greedy(h.slice().reverse(),S.pile,S.count);
    const seen = [...h,...S.discard[p],S.starter,...S.history.map((x) => x.c)];
    const pool = deck.filter((c) => !seen.includes(c) && (S.go !== 1-p || pip(c)+S.count > 31));
    const n = 4 - held(S,1-p).length, values = legal.map(() => 0);
    for (let t = 0; t < (n ? 48 : 1); t++) {
      for (let i = 0; i < n; i++) {
        const j = i + Math.floor(rand()*(pool.length-i));
        [pool[i],pool[j]] = [pool[j],pool[i]];
      }
      const other = pool.slice(0,n);
      legal.forEach((c,i) => { values[i] += trial(h,other,S.pile,S.count,c,endgame ? need : Infinity,endgame ? danger : Infinity); });
    }
    return legal[values.indexOf(Math.max(...values))];
  }
   
  return { start, play, choose: Levels.wrap('cribbage', choose, () => rand(), 1), reveal, show, score, combination, cribValues, rk, su, pip, defaults, random: (f) => { rand = f; } };
})();
if (typeof module !== 'undefined') module.exports = Crib;
 
(() => {
  const localStorage = Soli.store;
  const $ = (id) => document.getElementById(id), cfg = JSON.parse($('cfg').textContent), T = cfg.t, pack = cfg.decks[0];
  const board = $('board'), KEY = 'solicards-cribbage', { rk, su, pip } = Crib;
  Soli.watchStatus(board);
  const read = (k,d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const write = (k,v) => { try { localStorage.setItem(k,JSON.stringify(v)); } catch {   } };
  const rules = { ...Crib.defaults,...read(KEY+'-rules',{}) };
  const look = { table:'green', back:'red', cards:'classic', ...read('solicards-look',{}) };
  const suit = ['♠︎','♥︎','♣︎','♦︎'], ranks = ['A','2','3','4','5','6','7','8','9','10',...(pack.letters||'JQK')];
  const label = (c) => pack.order === 'sr' ? pack.suits[su(c)] + pack.join + pack.ranks[rk(c)] : [pack.ranks[rk(c)],pack.of,pack.suits[su(c)]].filter(Boolean).join(' ');
  const short = (c) => ranks[rk(c)] + suit[su(c)];
  const player = (p) => p ? T.cpu : T.you;
  let S = read(KEY)?.S || Crib.start(rules), level = read(KEY+'-opt',2), picked = [], timer, step = -1, geometry;
  Soli.round?.(S.phase !== "throw");
  const quiet = matchMedia('(prefers-reduced-motion: reduce)');
  board.innerHTML = '<div id="wood" aria-hidden="true"></div><div id="scene"></div>';
  board.prepend($('scoreline'));
  const wood = $('wood'), scene = $('scene');
  const cribName = () => S.dealer ? T.theirCrib : T.yourCrib;
  const counting = () => S.phase === 'shown' && step < Crib.reveal(S).steps.length;
  const manual = () => S.phase === 'show' && !S.turn && S.o.manual;
  const mine = () => !S.result && S.turn === 0 && ['throw','play'].includes(S.phase);
  const px = (x) => x + 'px';
  const action = (id,t,off = false,may = false) => `<button id="${id}" class="act${may ? ' may' : ''}"${off ? ' disabled' : ''}>${t}</button>`;
  function card(c, extra = '') {
    if (c == null) return '<span class="card"><i class="back"></i></span>';
    const r = rk(c), s = su(c);
    return `<span class="card up ${extra}${s%2 ? ' red' : ''}${r > 9 ? ' pic' : ''}" role="img" aria-label="${label(c)}"><i class="face" style="--s:${s};--r:${r}"><b>${ranks[r]}</b><u>${suit[s]}</u><em>${suit[s]}</em></i></span>`;
  }
  const backs = (n) => '<div class="backs">' + card().repeat(n) + '</div>';
   
  const open = (list) => '<div class="backs open" style="--n:' + list.length + '">' + list.map((c) => card(c)).join('') + '</div>';

   
   
  function tracks() {
    const w = wood.clientWidth, h = wood.clientHeight, cols = w < 760 ? 30 : 60, rows = (S.o.target-1)/cols;
    const dx = (w-12)/(cols + cols/5 + 5), dy = (h-10)/(rows*2.35);
    const x = (n) => 6 + dx*(3.25 + n + Math.floor(n/5));
    function hole(p,n) {
      const row = Math.min(rows-1,Math.floor(Math.max(n-1,0)/cols)), back = row%2, k = Math.max(n-1,0)%cols;
      let left = x(back ? cols-1-k : k);
      if (n <= 0) left = x(0) + (n-1.5)*dx;
      if (n === S.o.target) left = back ? x(0)-1.5*dx : x(cols-1)+1.5*dx;
      return [left,5 + dy*(row*2.35 + .675 + (back ? 1-p : p))];
    }
    const key = [w,h,rows].join();
    if (key !== geometry) {
      geometry = key;
      const r = Math.min(dx,dy)*.26, parts = [];
      for (let p = 0; p < 2; p++) {
        for (let i = -1; i <= S.o.target; i++) {
          const [a,b] = hole(p,i);
          parts.push(`<circle cx="${a}" cy="${b}" r="${r}"/>`);
        }
        for (let j = 1; j < rows; j++) {
          const [a,b] = hole(p,j*cols), [,end] = hole(p,j*cols+1);
          parts.push(`<path d="M${a} ${b} q${(j%2 ? 1 : -1)*dx*(p ? 1.4 : 3.6)} ${(end-b)/2} 0 ${end-b}"/>`);
        }
      }
      for (let i = 5; i < cols; i += 5) parts.push(`<path d="M${x(i)-dx} 5v${h-10}"/>`);
      wood.innerHTML = '<svg width="100%" height="100%">' + parts.join('') + '</svg>' +
        [0,1].map((p) => `<i class="peg p${p}"></i>`.repeat(2)).join('');
      wood.style.setProperty('--pin',px(Math.min(dx,dy)*.88));
    }
    wood.querySelectorAll('i').forEach((el,i) => {
      const p = i >> 1, n = S.pegs[p][i%2], [a,b] = hole(p,n), prev = el.dataset.n;
      el.style.left = px(a); el.style.top = px(b); el.dataset.n = n;
      if (prev != null && +prev < n && !quiet.matches) {
        const [u,v] = hole(p,+prev);
        el.animate([{ transform:`translate(${u-a}px,${v-b}px)` },{ transform:`translate(${(u-a)/2}px,${(v-b)/2-15}px) scale(1.35)` },{ transform:'none' }],380);
      }
    });
    const side = (p) => `<span><i class="peg p${p}"></i>${player(p)} <b>${S.scores[p]}</b></span>`;
    $('scoreline').innerHTML = side(0) + '<span>' + T.target + ' ' + S.o.target + '</span>' + side(1);
  }
  function layout() {
    const w = board.clientWidth, top = board.getBoundingClientRect().top + scrollY;
    const room = Math.max(325,Math.min(760,Soli.height() - top - (innerWidth > 760 ? 36 : 16)));
    board.style.height = px(room);
    board.style.setProperty('--wood',px(Math.min(w < 760 ? 99 : 96,room*.16)));
    const space = room - wood.offsetHeight - 36;
    const cw = Math.max(34,Math.min(102,S.phase === 'throw' ? (space-(w < 760 ? 174 : 226))/2.7 : (space-(w < 760 ? 115 : 144))/4.2));
    const widths = { hand: Math.min(Math.max(40,cw),(w-32)/(S.phase === 'throw' ? 6 : 4)),
      small: Math.min(cw*.7,w*.145), pile: Math.min(cw,w*.18), show: Math.max(42,Math.min(125,(w-43)/5,(space-(w < 760 ? 181 : 239))/1.67)) };
    const pegging = S.phase === 'play' || S.phase === 'reset';
    Soli.cardPrint(board, pegging ? widths.small : S.phase === 'throw' ? widths.hand : widths.show);
    for (const [k,v] of Object.entries(widths)) board.style.setProperty('--'+k,px(v));
    tracks();
  }
  function hand() {
    return '<div id="hand">' + S.hand[0].map((c) => {
      const sel = picked.includes(c), dim = S.count + pip(c) > 31;
      return `<button data-id="${c}" aria-label="${label(c)}" aria-pressed="${sel}"${dim || !mine() ? ' disabled' : ''}>${card(c,sel ? 'sel' : dim ? 'no' : '')}</button>`;
    }).join('') + '</div>';
  }
   
  let told = '';
  const events = () => S.events.length ? `<b>${told}</b>` : told && `<b class="said" aria-hidden="true">${told}</b>`;
  function playArea() {
    const n = S.pile.length, prev = S.history.length-n, w = board.clientWidth;
    const spread = Math.min(w*.085,54,(w*.75 - Math.min(w*.18,102))/Math.max(1,n-1));
    const pile = S.pile.map((c,i) => {
      const a = i-(n-1)/2;
      return `<div style="--angle:${a*3}deg;--arc:${a*a*1.3}px">${card(c)}</div>`;
    }).join('');
    const tip = S.result ? '' : S.go === 0 ? T.go : S.go === 1 ? T.passed : S.phase === 'reset' ? (S.history.length === 8 ? T.show : T.reset) :
      S.turn ? T.thinking : n ? T.turn : T.lead;
    return `<div class="rack">
      <div>${S.result ? open(S.discard.flat()) : backs(4)}${cribName()}</div><div>${S.result ? open(S.hand[1]) : backs(S.hand[1].length)}${T.cpu}</div><div>${card(S.starter)}${T.starter}</div>
    </div><div class="pegging" style="--spread:${spread}px">
      <div class="played">${prev ? backs(prev) : ''}${pile}</div><strong>${S.count} <small>${T.limit}</small></strong>
    </div><div class="call" data-spoken>${events() || '<b></b>'}<div>${tip}</div></div>${hand()}`;
  }
  function throwArea() {
    const cuts = S.round === 1 ? T.cut.replace('{}',short(S.cut[0])).replace('{}',short(S.cut[1])) : '';
    return `<div class="opponent">${backs(6)}${T.cpu}</div>
      <div class="throwInfo">${cuts}<strong>${cribName()}</strong><div>${T.choose}</div></div>
      ${hand()}${action('throw',T.throw,picked.length !== 2)}`;
  }
  function spoken(s) {
    const phrase = T.count[s.kind];
    return (['run','flush'].includes(s.kind) ? phrase.replace('{}',s.n) : phrase).replace('{}',s.total);
  }
  function showArea() {
    const { cards, steps, total, crib } = Crib.reveal(S), s = steps[step], done = S.phase === 'shown' && !s;
    const name = crib ? cribName() : S.turn ? T.theirHand : T.yourHand;
    const points = S.phase === 'show' ? T.ask : (s ? s.total : total) + ' ' + ((s?.total ?? total) === 1 ? T.count.point : T.count.points);
    const missed = S.events.find((e) => e.kind === 'muggins');
    const faces = [...cards,S.starter].map((c) => card(c,s?.cards.includes(c) ? 'sel' : '')).join('');
    const recap = [...new Set(steps.map((x) => x.kind))].map((k) => {
      const pts = steps.reduce((n,x) => n + (x.kind === k ? x.n : 0),0);
      return T[k] + ' +' + pts;
    }).join(' · ');
    const words = s ? spoken(s) : done ? recap || T.none : '';
    const line = missed ? T.count.missed.replace('{}',S.claim).replace('{}',T.cpu).replace('{}',missed.n) : '';
    const button = manual() ? `<form id="claim"><button type="button" data-d="-1" aria-label="${T.count.subtract}">−</button><input id="amount" inputmode="numeric" maxlength="2" value="0" aria-label="${T.points}"><button type="button" data-d="1" aria-label="${T.count.add}">+</button>${action('submit',T.claim)}</form>` :
      done ? S.result || $('seeResult') ? '<span class="rest"></span>' : action('next',[T.nextShow,T.seeCrib,T.deal][S.index]) : action('skip',T.skip,false,true);
    return `<div class="showName">${name}<strong>${points}</strong></div>
      <div id="spread">${faces}<span>${T.starter}</span></div>
      <div class="call" data-spoken><b>${words}</b><div>${line}</div></div>${button}`;
  }
  const players = CardReview.seats(cfg,2,render);
  function render() {
    const phase = S.phase;
    board.dataset.phase = phase; board.dataset.turn = mine() ? 'me' : '';
    $('hint').disabled = !mine();
     
    if (phase === 'throw') told = '';
    else if (S.events.length) told = player(S.events[0].p) + ' · ' + S.events.map((e) => T[e.kind]+' +'+e.n).join(', ');
    Computer.free(mine() || manual() || S.phase === 'shown' || !!S.result,mine() || manual());
    layout();
    scene.innerHTML = phase === 'throw' ? throwArea() : ['play','reset'].includes(phase) ? playArea() : showArea();
     
    const laid = [...scene.querySelectorAll('.played > div:not(.backs)')];
    if (laid.length) Soli.faces(laid.map((e) => [e.firstElementChild, e.offsetLeft, e.offsetTop]), laid[0].offsetWidth, laid[0].offsetHeight);
  }
  function finish() {
    const {winner,skunk} = S.result || {};
    const final = !!S.result, title = final ? winner ? T.count.win.replace('{}',T.cpu) : T.victory : T.handEnd;

    $('endh').textContent = title;
    $('endb').innerHTML = '<p>' + (skunk ? T.skunk + '<br>' : '') + T.you + ' ' + S.scores[0] + ' · ' + T.cpu + ' ' + S.scores[1] + '</p>';
    const face = c => CardReview.mini(rk(c),su(c),label(c),ranks[rk(c)],suit[su(c)]);
    const hands = S.hand.map((h,p)=>h.concat(S.history.filter(x=>x.p===p).map(x=>x.c)));
    const ledger = S.ledger || S.events;
    const line = ({p,kind,n})=>player(p)+' · '+(kind==='hand' ? T.thisHand : kind==='crib' ? T.count.crib : T[kind])+' +'+n;
    let html = ledger.filter(e=>!['hand','crib','muggins'].includes(e.kind)).map(line).join('<br>');
    for (let i=0;i<3;i++) {
      const crib = i===2, p = i ? S.dealer : 1-S.dealer, cards = crib ? S.discard.flat() : hands[p];
      const shown = S.phase==='shown' && i<=S.index;
      const steps = shown ? Crib.show(cards,S.starter,crib).steps : [];
      html += CardReview.rows([[...cards,S.starter]],[player(p)+(crib?' · '+T.count.crib:'')],face);
      if (shown) html += steps.map(x=>T[x.kind]+' +'+x.n).join(' · ') || T.none;
    }
    $('endb').innerHTML += html + ledger.filter(e=>e.kind==='muggins').map(line).join('<br>');
    $('next')?.replaceWith(Object.assign(document.createElement('span'),{className:'rest'}));  
    $('endgo').textContent = final ? T.again : T.deal;
    $('endgo').onclick = () => { EndShow.reset(); if (final) fresh(); else { Computer.forget(); move(); } };
     
    const made = [0,1].map(p=>ledger.reduce((n,e)=>n+(e.p===p ? e.n : 0),0));
    const [words,named] = final ? HandEnd.rank([T.you,T.cpu],S.scores) : HandEnd.rank([T.you,T.cpu],made,false,n=>'+'+n);
    Soli.told?.(made[0]>made[1]);
    HandEnd.show(T,words+(final ? ' · '+title : ''),{won:final ? !winner : made[0]>made[1],short:!final,named,
      room:S.phase==='shown' || !S.hand[0].length ? HandEnd.from(scene.lastElementChild) : null});
  }
  function tick() {
    Computer.cancel(timer);
    step++;
    if (step && $('spread')) {
       
      const spread = $('spread'), cards = [...Crib.reveal(S).cards,S.starter], group = Crib.reveal(S).steps[step];
      for (const [i,c] of cards.entries()) spread.children[i].classList.toggle('sel',!!group?.cards.includes(c));
      const next = document.createElement('div'); next.innerHTML = showArea();
      scene.querySelector('.showName').replaceWith(next.firstElementChild);
      scene.querySelector('.call').innerHTML = next.querySelector('.call').innerHTML;
      if (!group) $('skip').replaceWith(next.lastElementChild);
    } else render();
    if (counting()) timer = setTimeout(tick,1200);
    else if (S.result || S.index===2) timer = setTimeout(finish,350);
  }
  function update() {
    Computer.cancel(timer); step = -1; picked = [];
    if (S.phase === 'throw' && S.turn) Crib.play(S,Crib.choose(S,level));
    if (S.phase === 'show' && !manual()) Crib.play(S);
    write(KEY,{ S });
    if (S.phase === 'shown') return tick();
    render();
    if (S.result) timer = setTimeout(finish,850);
    else if (S.phase === 'reset') timer = setTimeout(move,1800);
    else if (S.phase === 'play' && S.turn) timer = Computer.next(() => move(Crib.choose(S,level)), S.events.length || S.go != null ? 1600 : 850);
  }
  function move(a) { const human = !S.turn; if (Crib.play(S,a)) { if (human) Soli.played(); update(); } }
  let hold = 0;
  scene.onclick = (e) => {
    const b = e.target.closest('button');
    if (e.detail && e.timeStamp < hold) return;
    if (e.detail && (counting() || b && !b.disabled && !S.result &&
        (b.id === 'next' || b.id === 'throw' || S.phase === 'play' && mine() && b.dataset.id != null))) hold = e.timeStamp + 400;
    if (counting()) { step = Crib.reveal(S).steps.length-1; return tick(); }
    if (!b && S.phase === 'reset' && !S.result) return move();  
    if (!b || b.disabled || S.result) return;
    if (b.id === 'next') return S.index===2 ? finish() : move();
    if (b.id === 'throw') return move(picked);
    if (b.dataset.d) {
      const input = $('amount');
      input.value = Math.max(0,Math.min(29,(parseInt(input.value) || 0) + Number(b.dataset.d))); return;
    }
    if (!mine() || b.dataset.id == null) return;
    const c = +b.dataset.id;
    if (S.phase === 'play') return move(c);
    if (picked.includes(c)) picked = picked.filter((x) => x !== c);
    else { if (picked.length === 2) picked.shift(); picked.push(c); }
     
    scene.querySelectorAll('.hint').forEach(e => e.classList.remove('hint'));
    for (const card of $('hand').children) {
      const on = picked.includes(+card.dataset.id);
      card.setAttribute('aria-pressed',on);
      card.firstElementChild.classList.toggle('sel',on);
    }
    $('throw').disabled = picked.length !== 2;
     
    const chosen = b.cloneNode(true);
    b.replaceWith(chosen);
    chosen.focus({ preventScroll:true });
  };
  scene.onfocusin = (e) => { if (e.target.id === 'amount') e.target.select(); };
  scene.onsubmit = (e) => {
    e.preventDefault();
    const v = $('amount').value;
    if (/^\d+$/.test(v) && Crib.play(S,+v)) update();
    else { scene.querySelector('.call b').textContent = T.over; $('amount').select(); }
  };
  $('hint').onclick = () => {
    picked = [Crib.choose(S,3)].flat(); render();
    for (const c of picked) scene.querySelector('[data-id="'+c+'"] .card')?.classList.add('hint');
    $('throw')?.classList.add('hint');
  };
  function fresh() {
    EndShow.reset(); Computer.reset(); Computer.forget(); S = Crib.start(rules); update(); }
  $('new').onclick = () => CardReview.confirmNew(T, !S.result && (S.round !== 1 || S.phase !== 'throw'), () => fresh());

  $('opt').value = level;
  $('opt').onchange = () => { level = +$('opt').value; write(KEY+'-opt',level); };
  const panel = $('rulesBox');
  $('rules').onclick = () => {
    panel.innerHTML = '<h2>' + T.rules + '</h2>' + cfg.options.map((o) =>
      `<label class="opt"><span>${o.label}<small>${o.note}</small></span><select data-o="${o.id}">${o.values.map((v,i) =>
        `<option value="${v}"${v === rules[o.id] ? ' selected' : ''}>${o.names[i]}</option>`).join('')}</select></label>`
    ).join('') + '<p class="note">'+T.rulesNote+'</p><button class="done">'+T.done+'</button>';
    panel.showModal();
  };
  panel.onchange = ({target:b}) => { rules[b.dataset.o] = +b.value; write(KEY+'-rules',rules); };
  panel.onclick = (e) => { if (e.target === panel || e.target.closest('.done')) panel.close(); };
  const root = document.documentElement, sty = $('sty'), paint = () => { for (const k in look) root.dataset[k] = look[k]; }; paint();
  sty.innerHTML = Object.entries({ table: ['green', 'blue', 'wine', 'night'], back: ['red', 'blue', 'green', 'black'], cards: ['classic', 'holdem', 'four', 'big', 'old'] }).map(([k, v]) => `<div data-row="${k}">${v.map((x) => `<button type="button" class="sw sw-${k}" data-k="${k}" data-v="${x}" aria-label="${T.styles[k]} · ${T.styles[x]}"></button>`).join('')}</div>`).join('');
  sty.onclick = (ev) => { const b = ev.target.closest('button'); if (!b) { if (ev.target === sty) sty.close(); return; } look[b.dataset.k] = b.dataset.v; try { localStorage.setItem('solicards-look', JSON.stringify(look)); } catch {   } paint(); render(); };
  $('style').onclick = () => sty.showModal();
  root.style.setProperty('--back','url('+pack.back+')');
  Computer.undo(() => ({ S,told }),was => {
    EndShow.reset(); $('end').hidden = true; board.closest('.desk').inert = false;
    ({ S,told } = was); update();
  });
   
  addEventListener('resize',layout);
  document.fonts.ready.then(layout);
  update();
})();
