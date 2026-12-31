 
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
 
const Crokinole = (() => {
  const size=787.4, surface=330.2, inner=101.6, outer=203.2, line=304.8;
  const radius=16, peg=5, hole=17.4625, ink=.5, max=2000, drag=1190;
  const sq=x=>x*x, norm=a=>sq(a.x)+sq(a.y), dist=(a,b)=>sq(a.x-b.x)+sq(a.y-b.y);
  const pegs=Array.from({length:8},(_,i)=>{
    const a=(i+.5)*Math.PI/4;
    return {x:+(inner*Math.sin(a)).toFixed(7),y:+(inner*Math.cos(a)).toFixed(7)};
  });
  const piece=(k,x,y,id)=>({k,x,y,id,u:0,v:0});
  const count=(b,k)=>b.reduce((n,a)=>n+(a.k===k),0);
  const players=mode=>mode===2?4:2;
  const supply=mode=>[8,12,6][mode];
  const side=(s,p=s.turn)=>s.mode===2?p:p*2;
  function rotate(x,y,n) {
    switch(n&3) {
      case 1:return [-y,x];
      case 2:return [-x,-y];
      case 3:return [y,-x];
      default:return [x,y];
    }
  }
  function start(mode=0,first=0) {
    if(![0,1,2].includes(mode) || !Number.isInteger(first) || first<0 || first>=players(mode)) throw RangeError('seat or mode');
    return {mode,first,turn:first,starter:first,b:[],shots:0,bank:[0,0],out:[0,0],
      score:[0,0],log:[],over:false,winner:null,last:null};
  }
  function left(s,p=s.turn) {
    const n=players(s.mode), index=(p+n-s.starter)%n;
    return supply(s.mode)-Math.floor((s.shots+n-1-index)/n);
  }
   
  const places=Array.from({length:967},(_,i)=>{
    const t=(i-483)*Math.PI/1800;
    return [Math.sin(t),Math.cos(t)].map(v=>+v.toFixed(10));
  });
  function base(s,a,r=0) {
    const [u,v]=places[a+483], [x,y]=rotate((line+r)*u,(line+r)*v,side(s));
    return {x,y};
  }
  function free(s,a,r=0) {
    if(!Number.isInteger(a) || Math.abs(a)>483 || !Number.isInteger(r) || Math.abs(r)>radius) return false;
    const p=base(s,a,r);
    if(Math.abs(a)>450) {
      const t=(Math.abs(a)-450)*Math.PI/1800;
      const q=base(s,Math.sign(a)*450,Math.min(0,(line+r)*Math.cos(t)-line));
      if(dist(p,q)>sq(radius+ink)) return false;
    }
    return s.b.every(d=>dist(p,d)>=sq(2*radius));
  }
  function position(s,a=0,r=0) {
    a=Math.round(Math.max(-483,Math.min(483,a)));
    for(let i=0;i<places.length;i++) {
      if(free(s,a+i,r)) return a+i;
      if(free(s,a-i,r)) return a-i;
    }
  }
  function shot(a,angle,power,r=0) {
    const v=Math.max(101,Math.min(max-1,power));
    const m=[a===0?0:a,Math.round(v*Math.cos(angle))||0,Math.round(v*Math.sin(angle))||0];
    if(r) m.push(r);
    return m;
  }
   
  function pull(a,u,v,r=0) {
    const d=Math.hypot(u,v);
    return d>12 ? shot(a,Math.atan2(v,u),(d-6)*max/151,r) : null;
  }
  function range(speed) {
    const n=Math.floor(speed*60/drag);
    return n*(speed-drag*(n+1)/120)/60;
  }
  function legal(s,m) {
    if(s.winner!=null || !Array.isArray(m)) return false;
    if(s.over) return m.length===0;
    if(m.length!==3 && m.length!==4) return false;
    for(const v of m) if(!Number.isSafeInteger(v) || Object.is(v,-0)) return false;
    const [a,u,v,r]=m, speed=u*u+v*v;
    return speed>=10000 && speed<=max*max && free(s,a,r);
  }
  const value=a=>norm(a)>=sq(line-radius-ink)?0:norm(a)>=sq(outer-radius-ink)?5:norm(a)>=sq(inner-radius-ink)?10:15;
  function total(s) {
    const points=s.bank.map(n=>20*n);
    for(const a of s.b) points[a.k]+=value(a);
    return points;
  }
   
   
  function impact(x,y,u,v,r,t) {
    if(Math.abs(x)>r+Math.abs(u*t) || Math.abs(y)>r+Math.abs(v*t)) return Infinity;
    const q=x*u+y*v;
    if(q>=-1e-7) return Infinity;
    const c=x*x+y*y-r*r, D=q*q-c*(u*u+v*v);
    return D>0?Math.max(0,c/(-q+Math.sqrt(D))):Infinity;
  }
  function simulate(b,frame,trace) {
    const shooter=b.at(-1), touched=new Set([shooter.id]), ditch=[];
    let hit=false, sunk=null, posts=0, entered=false;
    const edge=sq(line-radius-ink), dt=1/60;
    for(let step=0;;step++) {
      let moving=false;
      for(const d of b) {
        const speed=Math.sqrt(sq(d.u)+sq(d.v));
        if(!speed) continue;
        const f=Math.max(0,1-drag*dt/speed);
        d.u*=f; d.v*=f;
        if(f) moving=true;
      }
      if(!moving) break;
      let t=dt;
      while(t>1e-10) {
        let best=t,A,B,type;
        for(const a of b) {
          const {x,y,u,v}=a;
          if(!u && !v) continue;
          const w=u*u+v*v, q=x*u+y*v, c=x*x+y*y-edge;
           
          if(a!==shooter || entered || c<0 || q>=0) {
            if(a===shooter) entered=true;
            const f=c>=0?0:(Math.sqrt(q*q-w*c)-q)/w;
            if(f<=best) { best=f; A=a; type='out'; }
          }
          if(!sunk && w<sq(490) && x*x+y*y<sq(20)) {
             
            const lip=hole-radius+8*(1-w/sq(490));
            const f=x*x+y*y<=lip*lip?0:impact(x,y,u,v,lip,best);
            if(f<=best) { best=f; A=a; type='hole'; }
          }
          if(x*x+y*y<sq(165)) for(const p of pegs) {
            const f=impact(x-p.x,y-p.y,u,v,radius+peg,best);
            if(f<=best) { best=f; A=a; B=p; type='peg'; }
          }
          for(const d of b) {
            if(d===a || (d.u || d.v) && d.id<a.id) continue;
            const f=impact(x-d.x,y-d.y,u-d.u,v-d.v,2*radius,best);
            if(f<=best) { best=f; A=a; B=d; type='disc'; }
          }
        }
        for(const a of b) { a.x+=a.u*best; a.y+=a.v*best; }
        t-=best;
        if(!A) break;
        trace?.(A,type);
        if(type==='out') {
          ditch.push(A.id); b.splice(b.indexOf(A),1);
        } else if(type==='hole') {
          sunk=A; A.u=A.v=0;
        } else {
          const fixed=type==='peg' || B===sunk;
          if(type==='disc') {
            touched.add(A.id); touched.add(B.id);
            if(A.k!==B.k) hit=true;
            trace?.(B,type);
          } else posts++;
          const x=A.x-B.x, y=A.y-B.y;
          const j=(fixed?1.79:.945)*(((B.u||0)-A.u)*x+((B.v||0)-A.v)*y)/(x*x+y*y);
          A.u+=j*x; A.v+=j*y;
          if(!fixed) { B.u-=j*x; B.v-=j*y; }
        }
      }
      frame?.(b,sunk,ditch);
    }
    if(sunk) b.splice(b.indexOf(sunk),1);
    return {hit,sunk,ditch,touched:[...touched],posts};
  }
  function settle(s,required,{hit,sunk,ditch,touched,posts}) {
    const p=s.turn;
    const valid=required?hit:!!sunk || s.b.some(a=>touched.includes(a.id) && norm(a)<=sq(inner+radius+ink));
    const credit=valid && sunk?sunk.k:null;
    if(credit!=null) s.bank[credit]++;
    for(const a of s.b) if(!value(a)) ditch.push(a.id);
    s.b=s.b.filter(a=>value(a) && (valid || !touched.includes(a.id)));
    s.last={p,required,valid,hit,credit,ditch,touched,posts,note:!valid?(required?'miss':'shortShot'):sunk?'twenty':ditch.length?'ditch':''};
    s.shots++;
    s.turn=(p+1)%players(s.mode);
    for(let i=0;i<2;i++) s.out[i]=Math.floor((s.shots+Number((s.starter&1)===i))/2)-s.bank[i]-count(s.b,i);
    if(s.shots!==players(s.mode)*supply(s.mode)) return;
    const points=total(s), w=points[0]===points[1]?-1:+(points[1]>points[0]);
    const award=w<0?[1,1]:w?[0,2]:[2,0];
    s.score[0]+=award[0]; s.score[1]+=award[1];
    s.log.push({starter:s.starter,points,award,w,bank:s.bank.slice()});
    s.over=true;
    s.turn=(s.starter+1)%players(s.mode);
    if(s.log.length===4) s.winner=s.score[0]===s.score[1]?-1:+(s.score[1]>s.score[0]);
  }
  function play(s,m,frame,trace) {
    if(!legal(s,m)) return false;
    if(s.over) {
      const {mode,first,turn,score,log}=s;
      Object.assign(s,start(mode,turn),{first,score,log});
      return true;
    }
    const [a,u,v,r]=m, {x,y}=base(s,a,r), k=s.turn&1, [U,V]=rotate(u,v,side(s));
    const required=s.b.some(d=>d.k!==k);
    const d=piece(k,x,y,s.shots);
    d.u=U; d.v=V; s.b.push(d);
    trace?.(d,'start');
    const result=simulate(s.b,frame,trace);
    for(const c of s.b) { c.u=c.v=0; trace?.(c,'stop'); }
    settle(s,required,result);
    return true;
  }
  function replay(data) {
    const {mode,first,moves}=data||{};
    if(![0,1,2].includes(mode) || !Number.isInteger(first) || first<0 || first>=players(mode) ||
      !Array.isArray(moves) || moves.length>99) return null;
    const s=start(mode,first);
    for(const m of moves) if(!play(s,m)) return null;
    return s;
  }

   
  const days=32;
  function daily(index) {
    if(!Number.isInteger(index) || index<0 || index>=days) return null;
    const s=start(0,1), a=[-450,0,450,0][index%4];
    const off=((index*13)%32-15.5)*.003;
    play(s,shot(a,-Math.PI/2-a*Math.PI/1800+off,738+(index*37)%77));
    return s;
  }
  function success(s) {
    return s.shots===2 && s.last.valid && !s.bank[1] && !count(s.b,1) && !!count(s.b,0);
  }
   
   
  function choose(s,level,rand=Math.random) {
    if(s.winner!=null) return null;
    if(s.over) return [];
    const gear=Levels.gear('crokinole',level,rand);
    const targets=s.b.filter(a=>a.k!==(s.turn&1)), open=!targets.length;
    if(open) targets.push({x:0,y:0});
    let best=-Infinity, aim;
    for(const a of targets) for(let i=-6;i<=6;i++) {
      const angle=i*75;
      if(!free(s,angle)) continue;
      const p=base(s,angle), x=a.x-p.x, y=a.y-p.y, len=Math.sqrt(x*x+y*y);
      const u=x/len,v=y/len;
      let merit=open?0:value(a)*.1-len/600;
      function blocked(d,r) {
        const dx=d.x-p.x,dy=d.y-p.y,z=dx*u+dy*v;
        return z>0 && z<len && Math.abs(dx*v-dy*u)<r;
      }
      if(pegs.some(d=>blocked(d,radius+peg+3))) merit-=6;
      if(s.b.some(d=>d!==a && blocked(d,radius*2))) merit-=5;
      if(!open) {
        if(blocked({x:0,y:0},10)) merit-=.25;
        if(a.x*u+a.y*v<0 && Math.abs(a.x*v-a.y*u)<12) merit-=.7;
      }
      merit+=rand()*.45;
      if(merit<=best) continue;
      best=merit;
      const [U,V]=rotate(u,v,-side(s));
      aim={angle,dir:Math.atan2(V,U),power:open?915:Math.sqrt(2*drag*(len+580))};
    }
    if(!aim) return [0,0,-920,16];
    const error=[0,.148,.086,.029][gear], spread=[0,.19,.12,.068][gear];
    return shot(aim.angle,aim.dir+error*(rand()+rand()-1),aim.power*(1+spread*(rand()+rand()-1)));
  }
  return {start,days,daily,success,side,rotate,players,supply,left,position,base,free,legal,play,replay,choose,
    total,value,piece,count,shot,pull,range,simulate,settle,pegs,size,surface,inner,outer,line,radius,peg,hole,ink,max,drag};
})();
if(typeof module!=='undefined') module.exports=Crokinole;
 
const CrokinoleArt=(()=>{
  const box='viewBox="-393.7 -393.7 787.4 787.4" xmlns="http://www.w3.org/2000/svg"';
  const ring=(x,y,r,fill='none',edge='none',w=1)=>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${edge}" stroke-width="${w}"/>`;
  function defs() {
    return '<defs>'+['#b2281d','#26211c'].map((c,k)=>
      '<g id="ck-d'+k+'">'+ring(1,2,16,'#3a160fb0')+ring(0,0,15.5,c,k?'#100e0b':'#6b160f')+
      ring(0,0,12.7,'none',k?'#75685b':'#ed8052',1.4)+ring(0,0,10.8,'none','#10070055')+
      '<path d="M-14 -4a15 15 0 0 1 17 -10" fill="none" stroke="#fff4cc99" stroke-width="2"/></g>'
    ).join('')+'</defs>';
  }
  const coins=b=>b.map(d=>`<use href="#ck-d${d.k}" x="${d.x.toFixed(2)}" y="${d.y.toFixed(2)}"/>`).join('');
  function wood(C) {
     
    let grain='';
    for(let i=0;i<78;i++) {
      const y=Math.round(i*8.6+Math.sin(i*37)*3)-334, d=Math.round(12*Math.cos(i*.21));
      grain+=`M-340 ${y}q140 ${d} 275 0t420 ${d}`;
    }
    const ink='#56311d';
    const dividers=Array.from({length:4},(_,i)=>
      `<path transform="rotate(${45+i*90})" d="M0 203.2V304.8" stroke="${ink}" stroke-width="2.6"/>`).join('');
    const posts=C.pegs.map(({x,y})=>ring(x+2,y+4,6,'#48280965')+
      ring(x,y,5,'#201713','#532e14')+ring(x-1,y-1,2.7,'#e1ae61','#1b1209')).join('');
    return ring(0,0,392,'#744225','#3a2016',3)+ring(0,0,387,'#d19c62','#f0c380',2)+
      ring(0,0,381,'#352219','#71452c',3)+ring(0,0,370,'none','#604130',1)+
      ring(0,5,334,'#20150f')+ring(0,3,331,'#995429')+ring(0,0,C.surface,'#efca8f','#482c18',2)+
      '<defs><clipPath id="ck-face">'+ring(0,0,329,'white')+'</clipPath></defs>'+
      '<g clip-path="url(#ck-face)" transform="rotate(-8)">'+
      '<path d="M-335 -227H335M-335 72H335M-335 263H335" stroke="#edb368" stroke-width="96" opacity=".19"/>'+
      '<path d="'+grain+'" fill="none" stroke="#a8642a" stroke-width="1.5" opacity=".16"/>'+
      '<path d="'+grain+'" transform="translate(0 3)" fill="none" stroke="#fff7d6" stroke-width="2" opacity=".32"/></g>'+
      ring(0,0,327,'none','#fff1be',3)+[C.line,C.outer,C.inner].map(r=>ring(0,0,r,'none',ink,2.6)).join('')+
      dividers+posts+ring(0,0,C.hole,'#281911','#f5e1b5',2)+ring(0,2,14,'#483022','#0f0b08',1.6);
  }
  const board=C=>'<svg '+box+'>'+wood(C)+'</svg>';
  const sample=C=>'<svg id="ck-sample" '+box+'>'+wood(C)+defs()+
    coins([C.piece(0,0,C.line),C.piece(1,-43,-32),C.piece(0,-153,97),C.piece(1,126,-77)])+'</svg>';
  return {box,ring,defs,coins,board,sample};
})();
if(typeof module!=='undefined') module.exports=CrokinoleArt;
(() => {
  const C=Crokinole, A=CrokinoleArt, $=id=>document.getElementById(id);
  const {t:T,options:[mode]}=JSON.parse($('cfg').textContent);
  const board=$('board'), wood=$('ck-wood'), tip=$('ck-tip'), next=$('ck-next'), day=$('day');
  const pieces=$('ck-pieces'), marks=$('ck-marks'), guide=$('ck-guide');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)'), rules={family:0};
  const key='solicards-crokinole-'+Soli.edition;
  let s, daily, saving=false, moves=[], view=0, angle, offset, aim, drag, timer, film, roomPly=-1, closed=false;
  const mine=()=>Friends.active?Friends.mine:!s.turn;
  const player=p=>T.player.replace('{}',p+1);
  const defaults=()=>rules.family===2?[T.you,player(1),player(2),player(3)]:[T.you,T.cpu];
  const editor=EndShow.boardSeats({playerNames:T.editNames},defaults,()=>{scores(); Soli.write(tip,message());});
  const seat=p=>Friends.active?Friends.name(p):editor.name(p,defaults()[p]);
  const colour=k=>k?T.blackDisc:T.redDisc;
  const names=k=>s.mode===2?seat(k)+' + '+seat(k+2):seat(k);
  const snapshot=()=>({mode:s.mode,first:s.first,moves});
  Soli.store.register(key,v=>!!C.replay(v));
  function save() {
    if(!daily && !Friends.active) Soli.store.setItem(key,JSON.stringify({...snapshot(),level:+$('opt').value}));
  }
  function report(game) {
    const row=(name,a,b)=>'<tr><th>'+name+'</th><td>'+a+'</td><td>'+b+'</td></tr>';
    const rows=game.log.map((round,i)=>row(i+1,...round.points.map((n,k)=>n+' (+'+round.award[k]+')')));
    const line=(game.winner==null?T.roundPoints:game.winner<0?T.tieGame:T.lead.replace('{}',names(game.winner)))+' · '+game.score.join(' : ');
    const table='<table><thead>'+row(T.boardNo,names(0),names(1))+'</thead><tbody>'+rows.join('')+
      '</tbody><tfoot>'+row(T.roundPoints,...game.score)+'</tfoot></table>';
    return {line,table};
  }
  function scores() {
    board.dataset.daily=daily?'yes':'no';
    Soli.write($('ck-round'),daily?(daily.practice?T.practice:T.firstShot):T.boardNo+' '+(s.log.length+!s.over));
    const total=C.total(s);
    board.querySelectorAll('.ck-seat').forEach((el,k)=>{
      const name=names(k), n=s.score[k], count=s.bank[k];
      el.classList.toggle('ck-active',s.over?s.log.at(-1).w===k:(s.turn&1)===k);
      Soli.write(el.children[1],name);
      Soli.write(el.children[2],String(n));
      const bank=count+' × 20', rest=total[k]-count*20;
      Soli.write(el.lastChild,!count && !rest?T.bank+' · 0':rest?bank+' + '+rest+' = '+total[k]:bank+' = '+total[k]);
      el.title=[name,colour(k),T.roundPoints+' '+n,T.bank+' '+count,T.sum+' '+total[k]].join(', ');
      el.setAttribute('aria-label',el.title);
    });
  }
  function position(a=0,r=0) {
    offset=r; angle=C.position(s,a,r);
    if(angle==null) { offset=16; angle=C.position(s,a,16); }
  }
   
  function path(p) {
    const [u,v]=C.rotate(aim[1],aim[2],C.side(s)), power=Math.hypot(u,v), dx=u/power, dy=v/power;
    let length=C.range(power);
    for(const d of [...s.b,...C.pegs]) {
      const x=d.x-p.x,y=d.y-p.y,z=x*dx+y*dy, r=C.radius+(d.id==null?C.peg:C.radius);
      const h=r*r-(x*dy-y*dx)**2;
      if(z>0 && h>0) length=Math.min(length,z-Math.sqrt(h));
    }
    const z=p.x*dx+p.y*dy;
    length=Math.min(length,Math.sqrt(z*z+C.surface**2-p.x**2-p.y**2)-z);
    const x=p.x+length*dx,y=p.y+length*dy;
    return `<path d="M${p.x} ${p.y}L${x} ${y}" stroke="#124f56" stroke-width="5" stroke-dasharray="11 8"/>`+
      A.ring(x,y,16,'#fff6d477','#124f56',3);
  }
  function draw() {
    const active=!s.over && !closed && !daily?.result, disc=C.base(s,angle,offset);
    const side=C.side(s);
    marks.innerHTML=active?`<path transform="rotate(${90*side})" d="M-215.5 215.5A304.8 304.8 0 0 0 215.5 215.5" stroke="#156677" stroke-width="5" fill="none"/>`:'';
    if(s.mode===2) marks.innerHTML+=Array.from({length:4},(_,i)=>{
      const [x,y]=C.rotate(0,356,i);
      return `<text x="${x}" y="${y}" transform="rotate(${90*view} ${x} ${y})" text-anchor="middle" dominant-baseline="central" fill="${active&&i===s.turn?'#ffe08e':'#ffefd8'}" font-size="33" font-weight="700">${i+1}</text>`;
    }).join('');
    let highlights='';
    for(const d of s.b) {
      if(s.over || s.last?.touched.includes(d.id)) highlights+=A.ring(d.x,d.y,19,'none','#fff9de',4);
      if(s.over) highlights+=`<text x="${d.x}" y="${d.y}" transform="rotate(${90*view} ${d.x} ${d.y})" fill="white" text-anchor="middle" dominant-baseline="central" font-size="18" font-weight="700">${C.value(d)}</text>`;
    }
    pieces.innerHTML=A.coins(s.b)+(active?A.coins([{...disc,k:s.turn&1}]):'');
    guide.innerHTML=highlights+(active?A.ring(disc.x,disc.y,21,'none','#fff9de',5)+(aim?path(disc):''):'');
  }
  function message() {
    if(daily) return daily.result?T[daily.result]:T.goal+'\n'+T.aim;
    if(s.over) {
      const r=s.log.at(-1);
      return r.points.join(' : ')+' · '+(r.w<0?T.tieRound:T.wonRound.replace('{}',colour(r.w))+' +2')+
        (s.winner==null?'\n'+T.nextBreak.replace('{}',seat(s.turn)):'');
    }
    if(closed) return '';
    if(Friends.active && !Friends.started) return s.mode===2?T.pairs:T.wait;
    const note=s.last?.note;
    const why=note==='twenty'?T.twenty.replace('{}',colour(s.last.credit)):T[note];
    const turn=(s.shots?T.turnSeat:T.breaks)+' · '+seat(s.turn);
    const target=s.b.some(d=>d.k!==(s.turn&1)), task=target?T.contact:T.open;
    const left=T.left+' '+C.left(s);
    const first=C.left(s)===C.supply(s.mode) && !s.log.length;
    const instruction=first?T.aim:task;
    return [why,turn+' · '+left,mine() && first && target?task:'',mine()?instruction:''].filter(Boolean).join('\n');
  }
  function render() {
    if(day) day.hidden=Friends.active || !!daily;
    const active=mine() && !s.over && !closed && !daily?.result;
    board.dataset.turn=closed || s.winner!=null || daily?.result?'end':s.over?'next':active?'me':'cpu';
    $('hint').disabled=!active;
    Computer.free(!daily && !Friends.active && (active || s.over),!daily && !Friends.active && active);
    if(!s.over) view=Friends.active?C.side(s,Friends.facing()):0;
    wood.style.rotate=-view*90+'deg';
    wood.tabIndex=active?0:-1;
    aim=drag=null; position();
    scores(); draw(); Soli.write(tip,message());
    next.hidden=daily?!daily.result:closed || s.winner!=null || !s.over || Friends.active && !mine();
    Soli.write(next,daily?T.tryShot:T.againBoard);
    if(Friends.active || daily) return;
    save();
    if(s.winner!=null) {
      const {line,table}=report(s);
      $('endb').innerHTML=table;
      Soli.write($('endh'),s.winner<0?T.draw:s.winner?T.lost:T.won);
      Soli.write($('endgo'),T.again);
      EndShow.review(T,line,{won:s.winner===0,draw:s.winner<0});
    } else if(!s.over && s.turn) {
      timer=setTimeout(()=>{
        aim=C.choose(s,+$('opt').value);
        position(aim[0],aim[3]); draw();
        timer=setTimeout(()=>play(aim),Computer.delay(630));
      },Computer.delay(s.last?.note?1100:750));
    }
  }
  function stop() {
    clearTimeout(timer);
    if(film) { cancelAnimationFrame(film.id); film.done(); film=null; }
    drag=null;
  }
  function roll(m,remote) {
    stop();
    const frames=[];
    const frame=reduced.matches?null:(b,sunk)=>{
      frames.push(A.coins(b)+(sunk?A.ring(0,0,C.hole,'none','#fff7cd',4):''));
    };
    C.play(s,m,frame);
    if(daily) daily.result=outcome();
    if(!remote && !daily) { moves.push(m); save(); }
    const settle=()=>{ if(remote) s=remote; render(); };
    if(!frames.length) { settle(); return; }
    guide.replaceChildren(); $('hint').disabled=true; board.dataset.turn='rolling';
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
  const ready=()=>s && !film && !saving && !daily?.result && !closed && mine() && !s.over;
  function point(e) {
    const r=wood.getBoundingClientRect();
    const coord=n=>(n/r.width-.5)*C.size;
    return C.rotate(coord(e.clientX-r.left),coord(e.clientY-r.top),view-C.side(s));
  }
  wood.onpointerdown=e=>{
    if(!ready() || drag || e.button!==0 || !e.isPrimary) return;
    const [x,y]=point(e), a=Math.round(Math.atan2(x,y)*1800/Math.PI), d=Math.hypot(x,y)-C.line;
    if(Math.abs(a)>550 || Math.abs(d)>58) return;
    const close=Math.abs(a-angle)<65 && Math.abs(d-offset)<38;
    drag={x,y,a,id:e.pointerId,suggested:close?aim:null};
    if(!close) position(a);
    aim=null; draw(); wood.setPointerCapture(e.pointerId);
  };
  function showPower() {
    const power=Math.round(100*Math.hypot(aim[1],aim[2])/C.max);
    Soli.write(tip,(drag?T.shoot+' · ':'')+T.force+' '+power+'%');
  }
  wood.onpointermove=e=>{
    if(!drag || drag.id!==e.pointerId) return;
    const [x,y]=point(e), u=drag.x-x,v=drag.y-y;
    aim=C.pull(angle,u,v,offset);
    if(aim && e.pointerType==='touch' && Math.hypot(u,v)*wood.getBoundingClientRect().width/C.size<8) aim=null;
    if(aim) { drag.suggested=null; showPower(); } else Soli.write(tip,message());
    draw();
  };
  wood.onpointerup=e=>{
    if(!drag || drag.id!==e.pointerId) return;
    wood.onpointermove(e);
    aim || (aim = drag.suggested);
    if(!aim) {
      const d=Math.hypot(drag.x,drag.y)-C.line;
      position(drag.a,Math.abs(d)>22?16*Math.sign(d):0); draw();
    }
    drag=null;
    if(aim) play(aim);
  };
  wood.onpointercancel=e=>{
    if(e && drag?.id!==e.pointerId) return;
    drag=aim=null; draw(); Soli.write(tip,message());
  };
  wood.onkeydown=e=>{
    if(!ready() || !['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter','Escape',' '].includes(e.key)) return;
    e.preventDefault();
    const h=+(e.key==='ArrowRight')-+(e.key==='ArrowLeft'), v=+(e.key==='ArrowUp')-+(e.key==='ArrowDown');
    if(e.key==='Escape') return wood.onpointercancel();
    if(!h && !v && aim) { if(!e.repeat) play(aim); return; }
    if(h && !e.shiftKey) {
      for(let i=8;i<967;i++) if(C.free(s,angle+h*i,offset)) { angle+=h*i; break; }
    }
    const dir=aim?Math.atan2(aim[2],aim[1]):-Math.PI/2-angle*Math.PI/1800;
    aim=C.shot(angle,dir+(e.shiftKey?h*.008:0),(aim?Math.hypot(aim[1],aim[2]):920)+v*20,offset);
    draw(); showPower();
  };
  $('hint').onclick=()=>{
    if(!ready()) return;
    aim=C.choose(s,3); position(aim[0],aim[3]); draw();
    Soli.write(tip,message()); Soli.speak(T.hintShot); wood.focus({preventScroll:true}); Soli.show(true);
  };
  function fresh(family=rules.family) {
    stop(); EndShow.reset(); Computer.reset(); Computer.forget();
    moves=[]; rules.family=family;
    s=C.start(family,Math.floor(Math.random()*C.players(family))); render();
  }
  const restart=family=>moves.length && s.winner==null ?
    Soli.confirmNew(T,()=>fresh(family),mode.names[family]) : fresh(family);
  $('new').onclick=()=>restart(rules.family);
  $('endgo').onclick=()=>fresh();
  $('opt').onchange=save;
  const panel=$('rulesBox');
  $('rules').onclick=()=>{
    panel.innerHTML='<h2>'+T.rules+'</h2><label class="opt">'+mode.label+'<select id="ck-mode">'+
      mode.names.map((n,i)=>'<option value="'+i+'">'+n+'</option>').join('')+'</select></label><p class="note">'+
      T.modeNote+(s.mode===2?' '+T.partner:'')+'</p><button class="done">'+T.done+'</button>';
    $('ck-mode').value=rules.family;
    $('ck-mode').onchange=e=>{ panel.close(); restart(+e.target.value); };
    editor.edit(panel);
    panel.querySelector('.done').onclick=()=>panel.close();
    panel.showModal();
  };
  if($('ck-print')) $('ck-print').onclick=()=>window.print();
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
    const date=daily?.date || Soli.dealDate(), index=Soli.dayIndex(date,C.days);
    const key='solicards-daily-crokinole-shot-'+date;
    daily={date,key,practice};
    s=C.daily(index);
    if(!practice) {
      const opening=structuredClone(s);
      Soli.store.register(key,v=>v?.day===date && C.legal(opening,v.move));
      const saved=JSON.parse(Soli.store.getItem(key));
      if(saved && C.play(s,saved.move)) daily.result=outcome();
      challenge(date);
      for(const id of ['opt','rules','hint','play-friend','undo']) if($(id)) $(id).hidden=true;
      $('new').onclick=back; Soli.write($('new'),T.backGame);
    }
    render();
  }
  function attempt(m) {
    saving=true;
    const claim=()=>{
      if(!daily.practice && !Soli.store.getItem(daily.key)) {
         
        if (Soli.store.setItem(daily.key,JSON.stringify({day:daily.date,move:m}))!==false) Soli.finish('crokinole',daily.date);
      } else daily.practice=true;
      saving=false;
      Soli.played(); roll(m);
    };
    if(navigator.locks && !daily.practice) navigator.locks.request(daily.key,claim).catch(()=>{ if(saving) claim(); });
    else claim();
  }
  function outcome() {
    return C.success(s)?'onTarget':!s.last.hit?'noContact':s.bank[1]?'wrongHole':C.count(s.b,1)?'stillIn':'lostDisc';
  }
  Computer.undo(snapshot,was=>{
    stop(); EndShow.reset(); $('end').hidden=true; board.closest('.desk').inert=false;
    s=C.replay(was); moves=was.moves; render();
  });
  Friends.mount(C,rules,(game,r)=>{
    stop();
    closed=r.end!=null;
    const animate=roomPly+1===r.moves.length && roomPly>=0 && r.moves.at(-1)?.length>=3;
    roomPly=r.moves.length;
    if(animate) return roll(r.moves.at(-1),game);
    s=game; render();
  },()=>'',n=>Array.from({length:n},(_,i)=>player(i)),r=>{
    if(r.end===-1) return T.draw;
    if(r.options.players===4 && r.end>=0) return T.pairWin.replace('{}',T.teams[r.end]);
    if(r.end==null && s.over) return T.nextBreak.replace('{}',player(r.turn));
  },report);
  Friends.solo(()=>{
    if(day && linked) return openShot();
    const v=JSON.parse(Soli.store.getItem(key));
    s=C.replay(v);
    $('opt').value=s && [1,2,3].includes(v.level)?v.level:2;
    if(!s) return fresh();
    moves=v.moves; rules.family=s.mode; render();
  });
})();
