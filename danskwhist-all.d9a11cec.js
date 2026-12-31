 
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
 
function danskWhistRules(rand = Math.random) {
  const seats=[0,1,2,3], next=p=>(p+1)%4, deck=Array.from({length:55},(_,i)=>i);
  const suit=c=>Math.floor(c/13), rank=c=>c%13 || 13;
  const solos=['sol','ren sol','bordlægger','ren bordlægger'];
  const ladder=[];
  for(let n=7;n<=13;n++) {
    ladder.push({n,k:'',name:String(n)});
    const i=n-9;
    if(solos[i]) ladder.push({n,k:solos[i],name:solos[i],solo:true,limit:1-i%2,open:i>=2,price:50*2**i});
    for(const k of ['vip','gode','halve','sans']) ladder.push({n,k,name:n+' '+k});
  }
  function shuffle(a,random) {
    for(let i=a.length-1;i>0;i--) {
      const j=Math.floor(random()*(i+1));
      [a[i],a[j]]=[a[j],a[i]];
    }
    return a;
  }
  function start(dealer,o={},handNo=0,cards=shuffle(deck.slice(),rand)) {
    const fore=next(dealer),hand=seats.map(()=>[]);
    for(let i=0;i<52;i++) hand[(fore+i)%4].push(cards[i]);
    return {g:'danskwhist',dealer,fore,handNo,o:{...o,deals:12},hand,kitty:cards.slice(52),burial:[],
      turn:fore,phase:'bid',untried:[next(fore),next(next(fore)),dealer],high:-1,taker:-1,joined:[],auction:[],
      called:-1,partner:-1,trump:-1,turned:0,exchange:-1,lead:fore,trick:[],last:[],tricks:0,
      taken:[0,0,0,0],won:seats.map(()=>[]),voids:[0,0,0,0],failed:[]};
  }
  const contract=S=>ladder[S.high];
  const declarers=S=>[S.taker,...S.joined];
  const exposed=(S,p)=>S.phase==='done' || !!(S.tricks && contract(S)?.open && declarers(S).includes(p));
  function calls(S) {
    const aces=seats.filter(s=>s!==S.trump).map(s=>s*13), h=S.hand[S.turn];
    if(!aces.every(c=>h.includes(c))) return aces;
    const kings=aces.map(c=>c+12);
    return kings.every(c=>h.includes(c))?aces:kings;
  }
  function choices(S) {
    switch(S.phase) {
      case 'bid': {
        const a=[-1];
        if(contract(S)?.solo && !S.auction.some(b=>b.p===S.turn)) a.push(S.high);
        for(let i=S.high+1;i<ladder.length;i++) if(!S.o.eight || ladder[i].n>=8) a.push(i);
        return a;
      }
      case 'trump': return seats.filter(s=>s!==suit(S.called));
      case 'ask': return calls(S);
      case 'switch': return S.turned<3?[1,0]:[1];
      case 'exchange': return S.hand[S.turn].filter(c=>c!==S.called);
      case 'play': return legal(S,S.turn);
      default: return [];
    }
  }
  function exchange(S) {
    S.exchange=S.turn;
    S.phase='exchange';
  }
  function settle(S) {
    if(S.untried.length) { S.turn=S.untried.shift(); return; }
    if(S.high<0) { S.phase='redeal'; return; }
    S.turn=S.taker;
    const b=contract(S);
    if(b.solo) return exchange(S);
    if(b.k==='gode') S.trump=2;
    S.phase=b.k?'ask':'trump';
  }
  function bid(S,p,a) {
    if(p!==S.turn) throw Error('turn');
    const b=contract(S);
    if(S.phase==='exchange') {
      if(!Array.isArray(a) || !(a.length===3 || !a.length && b.k!=='vip') ||
        new Set(a).size!==a.length || a.some(c=>!choices(S).includes(c))) throw Error('exchange');
      if(a.length) {
        S.burial=a.slice();
        S.hand[p]=S.hand[p].filter(c=>!a.includes(c)).concat(S.kitty);
      }
      S.turn=S.fore;
      S.phase='play';
      return;
    }
    if(!choices(S).includes(a)) throw Error('bid');
    if(S.phase==='bid') {
      S.auction.push({p,a});
      if(a===-1) return settle(S);
      if(a===S.high) { S.joined.push(p); return settle(S); }
      const old=S.taker;
      S.high=a; S.taker=p; S.joined=[];
      if(old<0) return settle(S);
      S.turn=old;
    } else if(S.phase==='ask') {
      S.called=a;
      if(b.k==='halve') {
        const q=S.hand.findIndex(h=>h.includes(a));
        S.turn=S.partner=q<0?p:q;
        S.phase='trump';
      } else if(b.k==='vip') { S.phase='switch'; S.turned=1; }
      else exchange(S);
    } else if(S.phase==='switch') {
      if(!a) { S.turned++; return; }
      const c=S.kitty[S.turned-1];
      S.trump=c>=52?-1:suit(c);
      exchange(S);
    } else if(S.phase==='trump') {
      S.trump=a;
      if(b.k==='halve') exchange(S);
      else S.phase='ask';
    }
  }
  function legal(S,p) {
    const h=S.hand[p], call=S.called;
    if(!S.trick.length) return h.filter(c=>(S.tricks || c<52) &&
      (c===call || !h.includes(call) || suit(c)!==suit(call)));
    const s=suit(S.trick[0][1]);
    if(s===suit(call) && h.includes(call)) return [call];
    const must=s<4 && h.some(c=>suit(c)===s);
    const ok=h.filter(c=>c!==call && (!must || c>=52 || suit(c)===s));
    return ok.length?ok:[call];
  }
  function value(S,c,lead,first=false) {
    if(c>=52) return first?(S.o.overtrump?20:60):-1;
    const s=suit(c);
    return (s===S.trump?30:s===lead?0:-20)+(contract(S).solo?c%13:rank(c));
  }
  function winner(S,trick=S.trick) {
    const led=suit(trick[0][1]);
    let v=-Infinity,w;
    for(let i=0;i<trick.length;i++) {
      const [p,c]=trick[i], x=value(S,c,led,i===0);
      if(x>v) { v=x; w=p; }
    }
    return w;
  }
  function play(S,p,c) {
    if(S.phase!=='play' || p!==S.turn || !legal(S,p).includes(c)) throw Error('play');
    const led=S.trick.length?suit(S.trick[0][1]):4;
    if(led<4 && c<52 && suit(c)!==led) S.voids[p]|=1<<led;
    if(c===S.called) S.partner=p;
    S.hand[p].splice(S.hand[p].indexOf(c),1);
    S.trick.push([p,c]);
    S.turn=next(p);
    if(S.trick.length<4) return -1;
    const w=winner(S), b=contract(S);
     
    if(S.called>=0 && S.partner<0 && suit(S.trick[0][1])===suit(S.called)) S.missed=true;
    S.last=S.trick; S.trick=[]; S.tricks++;
    S.turn=S.lead=w; S.taken[w]++;
    S.won[w].push(...S.last.map(t=>t[1]));
    if(b.solo && declarers(S).includes(w) && S.taken[w]===b.limit+1) S.failed.push(w);
    if(S.tricks===13 || b.solo && S.failed.length===1+S.joined.length) {
      S.phase='done';
      if(!b.solo && S.partner<0) S.partner=S.taker;
    }
    return w;
  }
  function score(S) {
    const b=contract(S), pts=[0,0,0,0], results=[];
    for(const p of declarers(S)) {
      const pair=!b.solo && S.partner>=0 && S.partner!==p;
      const n=S.taken[p]+(pair?S.taken[S.partner]:0);
      const made=b.solo?n<=b.limit:n>=b.n;
      const amount=b.solo?b.price*(made?1:-2):
        10*2**(b.n-7+Number(!!b.k))*(1+Math.abs(n-b.n))*(made?1:-1);
      for(const q of seats) pts[q]+=amount*(q===p?(pair?1:3):pair && q===S.partner?1:-1);
      results.push({p,n,made,amount});
    }
    return {pts,results};
  }
  function best(list,price) {
    let pick,top=-Infinity;
    for(const c of list) {
      const v=price(c);
      if(v>top) { top=v; pick=c; }
    }
    return pick;
  }
   
  function strength(h,t,easy=false) {
    let n=0;
    for(const c of h) if(c>=52) n+=.9;
    for(const s of seats) {
      const a=s*13, length=h.filter(c=>suit(c)===s).length;
      const ace=h.includes(a), king=h.includes(a+12);
      if(ace) n++;
      if(king && length>1) n+=ace?1:easy?0:.56;
      if(h.includes(a+11) && length>=3) n+=ace && king?1:easy?0:.29;
      if(s===t && !easy) n+=Math.max(0,length-3)*.74;
    }
    return n;
  }
  function randomFor(S,p) {
    let n=S.hand[p].reduce((n,c)=>Math.imul(n^c,16777619),17+S.high+S.tricks);
    return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
  }
   
   
  function samples(S,p,count) {
    const random=randomFor(S,p), known=new Set([...S.won.flat(),...S.trick.map(x=>x[1])]);
    const fixed=S.hand.map((h,q)=>q===p || exposed(S,q)?h.slice():[]);
    fixed.push(S.exchange===p?S.burial.slice():[]);
    const silent=S.partner===S.taker && S.partner>=0 && !S.burial.length;
    const located=S.missed || silent && (p===S.taker && !S.hand[p].includes(S.called) ||
      S.voids[S.taker] & (1<<suit(S.called))) ? 4 : silent ? -1 : S.partner;
    if(located>=0 && !known.has(S.called) && !fixed[located].includes(S.called))
      fixed[located].push(S.called);
    if(S.turned && S.burial.length) for(const c of S.kitty.slice(0,S.turned))
      if(!known.has(c) && !fixed[S.exchange].includes(c)) fixed[S.exchange].push(c);
    fixed.flat().forEach(c=>known.add(c));
    const pool=deck.filter(c=>!known.has(c)), out=[];
    const sizes=[...S.hand.map(h=>h.length),3];
    for(let i=0;i<8*count && out.length<count;i++) {
      const a=fixed.map(h=>h.slice());
      shuffle(pool,random);
      let valid=true;
      for(const c of pool) {
        const choices=[];
        for(let q=0;q<5;q++) {
          if(a[q].length>=sizes[q] || (S.voids[q] & (1<<suit(c)))) continue;
          if(c===S.called && silent && q!==S.taker && q!==4) continue;
          if(c===S.called && S.burial.length && q===4) continue;
          choices.push(q);
        }
        if(!choices.length) { valid=false; break; }
        a[choices[Math.floor(random()*choices.length)]].push(c);
      }
      if(valid && a.every((h,i)=>h.length===sizes[i])) out.push(a);
    }
    return out;
  }
  const danger=c=>c>=52?1:Math.max(0,c%13-7)/5;
   
   
  function openRisk(hand) {
    const lengths=[0,0,0,0];
    let risk=0;
    for(const c of hand.slice().sort((a,b)=>a-b)) {
      if(c>=52) risk-=2;
      else risk+=Math.max(0,c%13-1-3*lengths[suit(c)]++);
    }
    return risk;
  }
  function openPlan(h,easy,canSwap) {
    const low=h.filter(c=>c<52 && c%13<=3).length;
    if(low<6) return;
    if(easy) {
      const highest=Math.max(...h.map(c=>c>=52?13:c%13));
      if(highest<=9) return {limit:highest<=6?0:1,discard:[]};
      return;
    }
    const risk=openRisk(h);
    if(risk<=0) return {limit:0,discard:[]};
    if(risk<=4 || risk<=9 && h.every(c=>c>=52 || c%13<=8)) return {limit:1,discard:[]};
    if(canSwap && low>=7) {
      const discard=h.filter(c=>c<52).sort((a,b)=>b%13-a%13).slice(0,3);
      if(openRisk(h.filter(c=>!discard.includes(c)))<=2) return {limit:1,discard};
    }
  }
  function chooseBid(S,p,l) {
    const h=S.hand[p], b=contract(S), a=choices(S), easy=l===1;
    const length=s=>h.filter(c=>suit(c)===s).length;
    const trump=s=>length(s)+h.filter(c=>suit(c)===s && rank(c)>=11).length*.5;
    if(S.phase==='exchange') {
      if(b.open) return openPlan(h,easy,true)?.discard || [];
      const cost=c=>b.solo?-(c>=52?13:c%13):c>=52?30:rank(c)+(easy?0:(suit(c)===S.trump?12:0)+length(suit(c))*.72);
      const out=a.sort((x,y)=>cost(x)-cost(y)).slice(0,3);
      return b.k!=='vip' && !b.solo && cost(out[2])>11?[]:out;
    }
    if(S.phase==='trump') return best(a,trump);
    if(S.phase==='ask') return best(a,c=>(h.includes(c)?-50:0)-length(suit(c))+(h.includes(suit(c)*13+12)?3:0));
    if(S.phase==='switch') {
      const s=suit(S.kitty[S.turned-1]);
      return S.turned===3 || s===4 || length(s)>=4?1:0;
    }
    if(a.some(i=>ladder[i]?.open)) {
       
      const plan=openPlan(h,easy,!b?.open);
      const open=plan && a.find(i=>ladder[i]?.open && ladder[i].limit===plan.limit);
      if(open!=null) return open;
    }
    const t=best(seats,trump), own=strength(h,t,easy), sans=strength(h,-1,easy);
    let target=own+(easy?3.5:2.55);
    if(l>=3) {
      const deals=samples(S,p,8);
      const ace=best(seats.filter(s=>s!==t),s=>(h.includes(13*s)?-50:0)-length(s))*13;
      const support=deals.map(d=>{
        const q=d.findIndex(k=>k.includes(ace));
        return q===4 || q===p?0:strength(d[q],-1);
      });
      target=own+.4+support.reduce((v,n)=>v+Math.min(n,4),0)/deals.length;
    }
    const risk=h.map(danger).sort((x,y)=>y-x).slice(b?.solo?0:3).reduce((x,y)=>x+y,0);
    const safe=!easy && risk<.55 && h.filter(c=>c<52 && c%13<=3).length>=6;
    const valid=a.filter(i=>{
      const x=ladder[i];
      if(!x) return false;
      if(x.solo) return safe && !x.open && (x.limit || risk===0);
      if(x.n>target) return false;
      if(!x.k) return true;
      if(easy) return false;
      if(x.k==='gode') return t===2;
      if(x.k==='sans') return sans+2.35>=x.n;
      return x.n<=sans+2.55 && (x.k==='halve' || length(t)<5);
    });
    if(!valid.length) return -1;
    if(safe && valid.some(i=>ladder[i].solo)) return valid.filter(i=>ladder[i].solo).at(-1);
     
    return l>=3 && target>=ladder[valid.at(-1)].n+.65?valid.at(-1):valid[0];
  }
  function choose(S,p,l) {
    const cards=legal(S,p);
    if(cards.length===1) return cards[0];
    const b=contract(S), h=S.hand[p], led=S.trick.length?suit(S.trick[0][1]):-1;
    const cost=c=>c>=52?40:rank(c)+(suit(c)===S.trump?15:0);
    if(l===1) return best(cards,c=>-cost(c));
    const live=declarers(S).filter(q=>!S.failed.includes(q));
    const holds=h.includes(S.called), partner=holds?p:S.partner;
    const friend=q=>q===p || partner>=0 && ([p,q].every(i=>i===partner || i===S.taker) ||
      [p,q].every(i=>i!==partner && i!==S.taker));
    const hard=l>=3, low=c=>c>=52?14:c%13;
    if(led<0) {
      if(b.solo) {
        if(!hard || live.includes(p)) return best(cards,c=>-low(c));
        const deals=samples(S,p,6);
        return best(cards,c=>-low(c)+deals.filter(d=>live.some(q=>{
          const follow=d[q].filter(x=>suit(x)===suit(c));
          return follow.length && follow.every(x=>low(x)>low(c)) && !d[q].some(x=>x>=52);
        })).length*5);
      }
      if(!hard) return best(cards,c=>c>=52?20:rank(c));
      const deals=samples(S,p,5);
      return best(cards,c=>{
        const s=suit(c);
        if(c>=52 && (!S.o.overtrump || S.trump<0)) return 50;
        const safe=deals.filter(d=>seats.every(q=>friend(q) ||
          !(d[q].some(x=>suit(x)===s && rank(x)>rank(c)) ||
          (!d[q].some(x=>suit(x)===s) && d[q].some(x=>suit(x)===S.trump))))).length;
        return safe*5+rank(c)*.45+(p===S.taker && suit(S.called)===s && partner<0?8:0);
      });
    }
    const ahead=winner(S);
    const wins=c=>winner(S,[...S.trick,[p,c]])===p;
    if(b.solo) {
      if(live.includes(p)) return best(cards,c=>low(c)-(wins(c)?30:0));
      if(hard && live.includes(ahead)) return best(cards,c=>low(c)-(wins(c)?30:0));
      return best(cards,c=>-low(c));
    }
    if(friend(ahead)) return best(cards,c=>-cost(c));
    const last=S.trick.length===3;
    return best(cards,c=>wins(c)?60+(hard && !last && suit(c)===led?rank(c):-cost(c)):-cost(c));
  }
  return {game:'danskwhist',spec:{dir:1},deck,ladder,next,start,choices,contract,exposed,legal,winner,
    choose,chooseBid,bid,play,score,samples,gather:()=>undefined};
}
if(typeof module==='object') module.exports=danskWhistRules;
 
 
 
 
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
 
 
 
 
 
var Table = (() => {
  let rand = Math.random;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const su = (c) => Math.floor(c / 13), rk = (c) => c % 13, pw = (c) => (rk(c) === 0 ? 13 : rk(c));
  const QS = 11, JD = 49, TWO_C = 27;
   
   
   
   
   
   
   
  const jass = { dir: 1, teams: true, jass: true };
  const GAMES = {
    schafkopf: { dir: 1 },
    wiezen: { dir: 1 }, whist: { dir: 1, teams: true }, ohhell: { dir: 1, bid: true, minBid: 0 },
    plump: { dir: 1, bid: true, minBid: 0, exact: true },
    boerenbridge: { dir: 1, bid: true, minBid: 0, exact: true },
    batak: { dir: 3 }, king: { dir: 3 },
    jass: { dir: 3, teams: true }, sueca: { dir: 3, teams: true },
    cruce: { dir: 1, teams: true }, pinochle: { dir: 1, teams: true },
    baloot: { ...jass, dir: 3 }, euchre: { dir: 1, teams: true },
    coinche: { ...jass, dir: 3 }, bela: { ...jass, dir: 3 }, belot: { ...jass, dir: 3 }, belote: { ...jass, dir: 3 }, klaverjassen: jass,
    hartenjagen: { dir: 1 }, kierki: { dir: 1 },
    hearts: { dir: 1, trump: -1, pass: true, bid: false, teams: false },
    spades: { dir: 1, trump: 0, pass: false, bid: true, teams: true, minBid: 0 },
    callbreak: { dir: 3, trump: 0, pass: false, bid: true, teams: false, minBid: 1, mustTrump: true },
  };
  const OPT = { schafkopf: { deals:4, ramsch:false }, coinche: {target:2000,special:true,bidOnly:false}, jass: { target: 2500, factors: true, large: true }, cruce: { players: 4, target: 11 }, bela: { target: 1001, count: true, prefer: false }, sueca: { top: false, show: false }, whist: {target:5}, ohhell: {deals:19}, baloot: { target: 152, double: true, ashkal: false }, pinochle: { target: 1500, exchange: true, extra: true }, euchre: { target: 10, stick: false, solo: 0, british: false }, hartenjagen: { mode: 0, target: 0 }, kierki: { deals: 11 }, belot: { target: 151, capot: false }, belote: { target: 501, annonces: false, litige: true }, klaverjassen: { deals: 8, compulsory: 0, amsterdam: 0 }, hearts: { target: 100, omnibus: false, firstClean: false }, spades: { target: 500, nil: true }, callbreak: { deals: 5, strict: false } };

  OPT.plump = { deals:22, hook:1, zero:5, highest:true, trumps:false };
  OPT.boerenbridge = { deals:17, hook:3, bonus:10, trumps:true };

   
   
   
  function careless(L, rule, takes) {
    let c = rule(L);
    if (takes) { const t = takes(c); L = L.filter((x) => takes(x) === t); }
    for (let n = Math.floor(rand() * 3); n-- && (L = L.filter((x) => x % 52 !== c % 52)).length;) c = rule(L);
    return c;
  }
  const heads = (S, p, best) => (c) => [best(Object.create(S, { trick: { value: [...S.trick, [p, c]] } }))].flat()[0] === p;  
  const lastCard = (S, p, best, n = 4) => S.trick.length === n - 1 && heads(S, p, best);
   
  const slip = (level, n) => (level === 1 ? (rand() * 2 - 1) * n : 0);

  const orderOf = S => S.g === 'belote' && S.o?.clockwise ? jass : GAMES[S.g];
  const nextOf = (G, p) => (p + G.dir) % 4;
  function start(game, dealer, o = {}, handNo = 0, pack) {
    const G = GAMES[game], S = { g: game, o: { ...OPT[game], ...o }, dealer, handNo, hand: [[], [], [], []], trick: [], last: [], lead: -1, turn: -1, taken: [0, 0, 0, 0], won: [[], [], [], []], bids: [-1, -1, -1, -1], broken: false, tricks: 0, phase: 'play', passDir: 0, shown: [[], [], [], []] };
    if (G.deal) return G.deal(S,pack);
    if (game === 'wiezen') return games.wiezen.deal(S,pack);
    if (game === 'schafkopf') return byDeal(S,pack);
    if (game === 'jass') return chDeal(S,pack);
    if (game === 'sueca') return ptDeal(S, pack);
    if (game === 'cruce') return crDeal(S, pack);
    if (game === 'pinochle') return dealPin(S, pack);
    if (game === 'baloot') return saDeal(S, pack);
    if (game === 'euchre') return dealEuchre(S, pack);
    if (G.jass) return dealJass(S, pack);
    const d = pack ? pack.slice() : shuffle(game === 'hartenjagen' ? short.slice() : range(52));
    if (G.exact) {
      const swedish = game === 'plump';
      S.size = swedish ? Math.max(1,10-handNo,11+handNo-S.o.deals) : Math.min(8,handNo+1,17-handNo);
      const turnUp = S.o.trumps && (swedish || handNo !== 8);
      S.up = turnUp ? d[S.size*4] : -1;
      S.trump = turnUp ? su(S.up) : -1;
      d.length = S.size*4;
    } else if (game === 'ohhell' || game === 'whist') {
      S.size = game === 'whist' ? 13 : 1 + Math.abs(9 - handNo);
      S.up = d[Math.min(51, S.size*4)]; S.trump = su(S.up); d.length = S.size*4;
    }
    for (let i = 0; i < d.length; i++) S.hand[(dealer + 1 + i) % 4].push(d[i]);
    if (G.pass) { S.passDir = [1, 3, 2, 0][handNo % 4]; if (S.passDir) S.phase = 'pass'; }
    if (G.bid) { S.phase = 'bid'; S.turn = nextOf(G, dealer); }
    if (S.phase === 'play') startPlay(S);
    return S;
  }
  function firstLead(S) {
    const first = (S.dealer+1)%4;
    if (S.g !== 'plump' || !S.o.highest) return first;
    const high = Math.max(...S.bids);
    for (let p=first; ; p=(p+1)%4) if (S.bids[p] === high) return p;
  }
  function startPlay(S) {
    const G = orderOf(S); S.phase = 'play';
    S.turn = S.lead = S.g === 'hearts' ? S.hand.findIndex((h) => h.includes(TWO_C)) : G.exact ? firstLead(S) : nextOf(G, S.dealer);
  }
   
  function pass(S, picks) {
    for (let p = 0; p < 4; p++) S.hand[p] = S.hand[p].filter((c) => !picks[p].includes(c));
    for (let p = 0; p < 4; p++) S.hand[(p + S.passDir) % 4].push(...picks[p]);
    S.received = picks[(4 - S.passDir) % 4].slice(); startPlay(S);
  }
  const minBid = S => S.g === 'spades' && !S.o.nil ? 1 : GAMES[S.g].minBid;
  function bid(S, p, n) {
    if (n < minBid(S) || n > 13) return false;
    if ((S.g === 'ohhell' || GAMES[S.g].exact) && (S.phase !== 'bid' || p !== S.turn || !bids(S,p).includes(n))) return false;
    const G = GAMES[S.g]; S.bids[p] = n; S.turn = nextOf(G, p);
    if (S.bids.every((b) => b >= 0)) startPlay(S);
  }
   
  function legal(S, p) {
    const G = GAMES[S.g], h = S.hand[p];
    if (G.jass) return jLegal(S, p, h);
    if (!S.trick.length) {
      if (S.g === 'hearts' && S.tricks === 0) return h.includes(TWO_C) ? [TWO_C] : h;
      const banned = S.g === 'hearts' ? 1 : S.g === 'spades' ? 0 : -1;  
      if (banned >= 0 && !S.broken) { const other = h.filter((c) => su(c) !== banned); if (other.length) return other; }
      return h;
    }
    const led = su(S.trick[0][1]), same = h.filter((c) => su(c) === led);
    if (same.length && G.mustTrump && S.o.beat) {
      const top = S.trick.find(([q]) => q === winner(S))[1];
      const higher = same.filter(c => su(top) === led && pw(c) > pw(top));
      if (higher.length) return higher;
    }
    if (same.length) return same;
    if (G.mustTrump) {  
      const spades = h.filter((c) => su(c) === 0); if (!spades.length) return h;
      const top = Math.max(0, ...S.trick.filter(([, c]) => su(c) === 0).map(([, c]) => pw(c))), over = spades.filter((c) => pw(c) > top);
      return over.length ? over : h;
    }
    if (S.g === 'hearts' && S.tricks === 0 && S.o.firstClean) { const clean = h.filter((c) => su(c) !== 1 && c !== QS); if (clean.length) return clean; }
    return h;
  }
  function winner(S) {
    if (GAMES[S.g].manille) return GAMES[S.g].winner(S);
    if (S.g === 'sueca') return ptBest(S)[0];
    if (GAMES[S.g].jass) return bestCard(S)[0];
    const G = S.g === 'kierki' || S.size ? S : GAMES[S.g], led = su(S.trick[0][1]);
    let best = S.trick[0]; for (const t of S.trick.slice(1)) { const [, c] = t, b = best[1]; const tr = G.trump >= 0 && su(c) === G.trump, btr = G.trump >= 0 && su(b) === G.trump; if ((tr && !btr) || (su(c) === su(b) && pw(c) > pw(b)) || (!btr && !tr && su(c) === led && su(b) !== led)) best = t; }
    return best[0];
  }
   
  function play(S, p, c) {
    if (GAMES[S.g].exact && (S.phase !== 'play' || p !== S.turn || !legal(S,p).includes(c))) return false;
    const G = orderOf(S);
    if (G.jass) declare(S, p, c);
    S.hand[p].splice(S.hand[p].indexOf(c), 1);
    if (S.trick.length && su(c) !== su(S.trick[0][1]) && !S.shown[p].includes(su(S.trick[0][1]))) S.shown[p].push(su(S.trick[0][1]));  
    S.trick.push([p, c]);
    if ((S.g === 'hearts' && su(c) === 1) || (G.trump >= 0 && su(c) === G.trump)) S.broken = true;
    if (S.trick.length < 4) { S.turn = nextOf(G, p); return -1; }
    const w = winner(S); S.taken[w]++; S.won[w].push(...S.trick.map(([, x]) => x)); S.last = S.trick; S.trick = []; S.tricks++; S.turn = S.lead = w;
    if (G.jass) {
      if (S.g === 'klaverjassen') {
        const bonus = roem(S.last.map((t) => t[1]), S.trump);
        if (bonus) { S.roem[w % 2] += bonus; S.calls.push([w, 'roem', bonus]); }
      }
      if (S.tricks === 8) S.phase = 'done';
    } else if (S.tricks === (S.g === 'sueca' ? 10 : S.size || 13)) S.phase = 'done';
    return w;
  }
   
  function score(S, bags = [0, 0]) {
    if (S.g === 'whist') return { pts: [0,1].map(p=>Math.max(0,S.taken[p]+S.taken[p+2]-6)), bags };
    if (S.g === 'plump') return { pts:S.taken.map((n,p) => n !== S.bids[p] ? 0 : n ? 10+n : S.o.zero) };
    if (S.g === 'boerenbridge') return { pts:S.taken.map((n,p) => n === S.bids[p] ? S.o.bonus+n : -S.o.bonus/5*Math.abs(n-S.bids[p])) };
    if (S.g === 'ohhell') return { pts:S.taken.map((n,p)=>n===S.bids[p]?10+n:S.o.blackout?0:n) };
    if (S.g === 'hearts') {
      const pts = S.won.map((w) => w.filter((c) => su(c) === 1).length + (w.includes(QS) ? 13 : 0));
      const moon = pts.indexOf(26); const out = moon < 0 ? pts : pts.map((_, p) => (p === moon ? 0 : 26) - (S.o.subtract ? 26 : 0));
      if (S.o.omnibus) S.won.forEach((w, p) => { if (w.includes(JD)) out[p] -= 10; });
      return { pts: out, moon };
    }
    if (S.g === 'spades') {
      const team = [0, 0], nb = bags.slice(), detail = [];
      for (const t of [0, 1]) {
        const seats = [t, t + 2], nils = seats.filter((p) => S.bids[p] === 0), rest = seats.filter((p) => S.bids[p] > 0);
        const bidSum = rest.reduce((n, p) => n + S.bids[p], 0), made = rest.reduce((n, p) => n + S.taken[p], 0), nilTricks = nils.reduce((n, p) => n + S.taken[p], 0);
        let v = 0; for (const p of nils) v += S.taken[p] ? -100 : 100;
        if (bidSum) { if (made >= bidSum) { v += 10 * bidSum + (made - bidSum); nb[t] += made - bidSum; } else v -= 10 * bidSum; }
        nb[t] += nilTricks; v += nilTricks;
        while (nb[t] >= 10) { v -= 100; nb[t] -= 10; }
        team[t] = v; detail.push({ bid: bidSum, made, nils: nils.length });
      }
      return { pts: team, bags: nb, detail };
    }
     
    const pts = S.bids.map((b, p) => {
      const t = S.taken[p];
      if (S.o.strict) return t === b || t === b + 1 ? (b >= 8 ? 13 : b) : -b;
      return t >= b ? Math.round((b + 0.1 * (t - b)) * 10) / 10 : -b;
    });
    return { pts };
  }

   
  const full = range(52), short = full.filter((c) => pw(c) >= 6), suits = range(4);
  const order = [[6, 7, 8, 10, 11, 12, 9, 0], [6, 7, 11, 12, 9, 0, 8, 10]];
  const value = [[0, 0, 0, 2, 3, 4, 10, 11], [0, 0, 3, 4, 10, 11, 14, 20]];
  const strength = (S, c) => order[+(S.trump === 5 || su(c) === S.trump)].indexOf(rk(c));
  const points = (S, c) => value[+(S.trump === 5 || su(c) === S.trump)][strength(S, c)];
  const beats = (S, c, b) => su(c) === su(b) ? strength(S, c) > strength(S, b) : su(c) === S.trump;
   
  const cardPoints = (S, f) => S.sum || S.won.reduce((a, h, p) => { for (const c of h) a[p % 2] += f(S, c); return a; }, [0, 0]);
  function bestCard(S) { return S.trick.reduce((b, t) => beats(S, t[1], b[1]) ? t : b); }
  function packet(S, n) {
    for (let i = 1; i <= 4; i++) {
      const p = (S.dealer + i * orderOf(S).dir) % 4;
      S.hand[p].push(...S.stock.splice(0, (S.g === 'belote' || S.g === 'baloot') && p === S.taker ? 2 : n));
    }
  }
  function dealJass(S, pack) {
    const cut = 1 + Math.floor(rand() * 31);
    Object.assign(S, { phase: 'trump', turn: nextOf(orderOf(S), S.dealer), passes: 0, taker: -1, trump: -1,
      stock: pack ? pack.slice(cut).concat(pack.slice(0, cut)) : shuffle(short.slice()),
      calls: [], roem: [0, 0], belote: [0, 0], announced: [0, 0], best: 0, owner: -1 });
    if (S.g === 'bela') {
      packet(S,3); packet(S,3);
      return Object.assign(S,{turn:right(S.dealer),known:{}});
    }
    packet(S, 3); packet(S, 2);
    if (S.g === 'belot') return Object.assign(S, { turn: nextOf(GAMES.belot, S.dealer), auction: [], factor: 1, melds: [], known: {}, winners: [] });
    if (S.g === 'coinche') Object.assign(S,{turn:right(S.dealer),high:0,auction:[],factor:1,known:{}});
    if (S.g === 'belote') S.up = S.stock.shift(); else packet(S, 3);
    return S;
  }
   
  const contracts = [2, 3, 1, 0, 4, 5];
  function bgOptions(S) {
    const a = contracts.slice(contracts.indexOf(S.trump) + 1), own = S.turn % 2 === S.taker % 2;
    if (S.taker >= 0 && !own && S.factor === 1) a.push(6);
    if (own && S.factor === 2) a.push(7);
    return [...a, -1];
  }
  function bgTake(S, b) {
    if (!bgOptions(S).includes(b)) throw Error('Invalid Belot bid');
    const p = S.turn;
    S.auction.push([p, b]); S.turn = nextOf(GAMES.belot, p);
    if (b >= 0) {
      S.passes = 0;
      if (b < 6) { S.trump = b; S.taker = p; S.factor = 1; }
      else S.factor *= 2;
    } else if (++S.passes === 4) Object.assign(S, start('belot', nextOf(GAMES.belot, S.dealer), S.o, S.handNo));
    else if (S.passes === 3 && S.taker >= 0) { packet(S, 3); startPlay(S); }
  }
  function options(S) {
    if (S.g === 'belote') return S.passes < 4 ? [su(S.up), -1] : [...suits.filter((s) => s !== su(S.up)), -1];
    return S.o.compulsory || S.passes === 4 ? suits : [...suits, -1];
  }
  function take(S, suit) {
    if (!options(S).includes(suit)) throw Error('Invalid trump choice');
    if (suit < 0) {
      S.turn = nextOf(orderOf(S), S.turn);
      if (++S.passes === 8) Object.assign(S, start(S.g, S.turn, S.o, S.handNo, [...S.hand.flat(), S.up, ...S.stock]));
      return;
    }
    S.taker = S.turn; S.trump = suit;
    if (S.g === 'belote') { S.hand[S.turn].push(S.up); packet(S, 3); }
    startPlay(S);
  }
  function jLegal(S, p, h) {
    if (!S.trick.length) return h;
    const led = su(S.trick[0][1]), same = h.filter((c) => su(c) === led);
    if (S.trump === 5) {
      const high = bestCard(S)[1], over = same.filter((c) => beats(S, c, high));
      return over.length ? over : same.length ? same : h;
    }
    if (same.length && led !== S.trump) return same;
    const tr = led === S.trump ? same : h.filter((c) => su(c) === S.trump);
    if (!tr.length) return h;
    const [q, b] = bestCard(S), over = tr.filter((c) => beats(S, c, b));
    if (led === S.trump || (S.g === 'klaverjassen' && !S.o.amsterdam)) return over.length ? over : tr;
    const mate = q % 2 === p % 2;
    if (!mate && over.length) return over;
    if (S.g === 'coinche') return mate ? h : tr;
    if (S.g === 'belot') return h;
     
    if (S.g === 'klaverjassen' || (mate && over.length)) {
      const allowed = h.filter((c) => su(c) !== S.trump || over.includes(c));
      return allowed.length ? allowed : tr;
    }
    return mate ? h : tr;
  }

   
  function combinations(h, french) {
    const out = [], used = new Set();
    for (const r of (french ? [10, 8, 0, 9, 12, 11] : [10, 0, 9, 12, 11])) {
      const four = suits.map((s) => 13 * s + r);
      if (four.every((c) => h.includes(c))) {
        out.push({ type: 'square', rank: r, pts: r === 10 ? 200 : r === 8 ? 150 : 100, key: 1000 + order[1].indexOf(r) });
        four.forEach((c) => used.add(c));
      }
    }
    const sorted = h.filter((c) => !used.has(c)).map((c) => su(c) * 13 + pw(c)).sort((a, b) => a - b);
    for (let i = 0; i < sorted.length;) {
      const start = i++;
      while (i < sorted.length && sorted[i] === sorted[i - 1] + 1) i++;
      const n = Math.min(5, i - start), high = sorted[i - 1];
      if (n >= 3) out.push({ type: 'run' + n, suit: Math.floor((high - 1) / 13), pts: n === 5 ? 100 : n === 4 ? 50 : 20, key: 100 * n + (high % 13 || 13) * 2 });
    }
    return out;
  }
  function declarations(h, trump) {
    const list = combinations(h, true);
    for (const a of list) if (a.suit === trump) a.key++;
    return list;
  }
  const pair = (h, t) => h.includes(t * 13 + 11) && h.includes(t * 13 + 12);
  function roem(h, trump) { return (pair(h, trump) ? 20 : 0) + (combinations(h, false)[0]?.pts || 0); }
  function declare(S, p, c) {
    S.calls = [];
    if (S.g === 'baloot') return saDeclare(S, p, c);
    if (S.g === 'coinche') return ccDeclare(S,p,c);
    if (S.g === 'belot') return bgDeclare(S, p, c);
    if (S.g !== 'belote') return;
    if (!S.tricks && S.o.annonces) for (const a of declarations(S.hand[p], S.trump)) {
      S.calls.push([p, a.type, a.rank]); S.announced[p % 2] += a.pts;
      if (a.key > S.best) { S.best = a.key; S.owner = p % 2; }
    }
    if (su(c) !== S.trump || rk(c) < 11) return;
    if (pair(S.hand[p], S.trump)) { S.pairSeat = p; S.calls.push([p, 'belote']); }
    else if (S.pairSeat === p) { S.belote[p % 2] = 20; S.calls.push([p, 'rebelote']); }
  }
   
  function bgMelds(h, trump) {
    if (trump === 4) return [];
    const squares = combinations(h, true).filter((a) => a.type === 'square');
    for (const a of squares) a.cards = suits.map((s) => s * 13 + a.rank);
    const runs = [];
    for (let mask = 0; mask < 1 << squares.length; mask++) {
      const left = h.filter((c) => !squares.some((a, i) => (mask & 1 << i) && a.cards.includes(c)));
      for (const s of suits) {
        const ranks = left.filter((c) => su(c) === s).map(pw).sort((a, b) => a - b);
        for (let i = 0; i < ranks.length;) {
          const start = i++;
          while (ranks[i] === ranks[i - 1] + 1) i++;
          const n = Math.min(5, i - start), high = ranks[i - 1], key = 100 * n + high;
          if (n < 3 || runs.some((a) => a.suit === s && a.key === key)) continue;
          runs.push({ type: 'run' + n, suit: s, key, pts: n === 5 ? 100 : n === 4 ? 50 : 20,
            cards: ranks.slice(i - n, i).map((r) => 13 * s + r % 13) });
        }
      }
    }
    return squares.concat(runs);
  }
  function bgDeclare(S, p, c) {
    if (S.trump === 4) return;
    if (!S.tricks) {
      const used = new Set();
      for (const a of (S.choice ?? bgMelds(S.hand[p], S.trump))) {
        if (a.cards.some((x) => used.has(x))) continue;
        for (const x of a.cards) { used.add(x); S.known[x] = p; }
        S.melds.push({ ...a, p }); S.calls.push([p, a.type, a]);
      }
      delete S.choice;
      if (S.trick.length === 3) for (const square of [true, false]) {
        const group = S.melds.filter((a) => (a.type === 'square') === square).sort((a, b) => b.key - a.key);
        if (!group.length) continue;
        const best = group[0], team = best.p % 2;
        if (group.some((a) => a.key === best.key && a.p % 2 !== team)) { S.winners.push(null); continue; }
        S.winners.push(best);
        for (const a of group) if (a.p % 2 === team) S.announced[team] += a.pts;
      }
    }
    const s = su(c);
    if (rk(c) >= 11 && pair(S.hand[p], s) && (s === S.trump || (S.trump === 5 && (!S.trick.length || su(S.trick[0][1]) === s)))) {
      S.belote[p % 2] += 20; S.known[s * 13 + (23 - rk(c))] = p; S.calls.push([p, 'belote']);
    }
  }
  function bgScore(S, carry = 0) {
    const t = S.taker % 2, d = 1 - t, mult = S.trump === 4 ? 2 : 1, teams = [0, 1];
    const sweep = teams.findIndex((i) => S.taken[i] + S.taken[i + 2] === 8);
    const cards = cardPoints(S, points).map((x) => mult * x), last = [0, 0], extra = [0, 0], bonus = S.announced.slice(), belote = S.belote;
    last[S.lead % 2] = 10 * mult;
    if (sweep >= 0) extra[sweep] = 90;
    const total = teams.map((i) => cards[i] + last[i] + extra[i] + bonus[i] + belote[i]);
    const failed = total[t] < total[d], dispute = total[t] === total[d], w = failed ? d : t;
    const pot = Math.round((total[0] + total[1]) / 10), pts = [0, 0], awarded = [0, 0];
    if (dispute) {
      if (S.factor === 1) pts[d] = Math.floor(pot / 2);
      carry += pot * S.factor - pts[d];
    } else {
       
       
      if (!failed && S.factor === 1) pts[d] = Math.floor((total[d] + (S.trump === 5 ? 6 : S.trump === 4 ? 5 : 3)) / 10);
      awarded[w] = carry; pts[w] = pot * S.factor - pts[d] + carry; carry = 0;
    }
    return { pts, total, cards, last, extra, bonus, belote, failed, dispute, sweep, carry, awarded };
  }
  function bgOver(S, totals, r) {
    return !S.o.target || ((S.o.capot || r.sweep < 0) && Math.max(...totals) >= S.o.target && totals[0] !== totals[1]);
  }
  function jScore(S, carry = 0) {
    const fr = S.g === 'belote', t = S.taker % 2, d = 1 - t, teams = [0, 1];
    const sweep = teams.findIndex((i) => S.taken[i] + S.taken[i + 2] === 8);
    const cards = cardPoints(S, points), last = [0, 0], extra = [0, 0], bonus = S.roem.slice();
    last[S.lead % 2] = 10;
    if (sweep >= 0) extra[sweep] = fr ? 90 : 100;
    if (S.owner >= 0 && !(sweep === t && S.owner === d)) bonus[S.owner] = S.announced[S.owner];
    const pts = teams.map((i) => cards[i] + last[i] + bonus[i] + extra[i] + S.belote[i]);
    const tied = sweep < 0 && pts[t] === pts[d], dispute = tied && fr && S.o.litige;
    const failed = sweep >= 0 ? sweep === d : pts[t] < pts[d] || (tied && !fr);
    const awarded = [0, 0];
    if (failed) { pts[d] += pts[t] - S.belote[t]; pts[t] = S.belote[t]; }
    if (dispute) { carry += pts[t] - S.belote[t]; pts[t] = S.belote[t]; }
    else { const w = failed ? d : t; awarded[w] = carry; pts[w] += carry; carry = 0; }
    return { pts, cards, last, extra, bonus, belote: S.belote, failed, dispute, sweep, carry, awarded };
  }

  function chooseTrump(S, p, level) {
    const choices = options(S), h = S.g === 'belote' ? [...S.hand[p], S.up] : S.hand[p];
    let best = -1, high = choices.includes(-1) ? (S.g === 'belote' ? 5 : 6) : -Infinity;
    for (const s of choices) if (s >= 0) {
      let v = 0;
      for (const c of h) v += su(c) === s ? 1 + (rk(c) === 10 ? 3 : rk(c) === 8 ? 2 : !rk(c) ? 1 : 0) : !rk(c) ? 1 : 0;
      if (pair(h, s) && S.g === 'belote') v += 2;
      v += slip(level, 2);
      if (v > high) { high = v; best = s; }
    }
    return best;
  }
   
  function bgBid(S, p, level) {
    const choices = bgOptions(S), h = S.hand[p];
    const own = p % 2 === S.taker % 2, hard = level === 3;
    if (own && S.factor === 1) return -1;
    const support = hard && S.auction.some(([q, b]) => q === (p + 2) % 4 && b >= 0 && b < 4);
    let best = -1, high = 0;
    for (const b of choices) {
      if (b < 0 || (!hard && b >= 6)) continue;
      const s = b >= 6 ? S.trump : b;
      let v = 0;
      for (const c of h) {
        const r = rk(c);
        if (s === 5) v += r === 10 ? 4 : r === 8 ? 2 : !r ? 1 : 0;
        else if (s === 4) v += !r ? 4 : r === 9 ? (h.includes(su(c) * 13) ? 3 : 1) : 0;
        else v += su(c) === s ? 1 + (r === 10 ? 3 : r === 8 ? 2 : !r ? 1 : 0) : !r ? 1 : 0;
      }
      if (hard && s !== 4) {
        for (const k of suits) if ((s === k || s === 5) && pair(h, k)) v += 2;
        if (bgMelds(h, s).length) v += 2;
      }
      v -= (s === 5 ? (support ? 5 : 7) : s === 4 ? 7 : 5) + (b >= 6 ? 1 : 0) + slip(level, 2);
      if (v > high) { high = v; best = b; }
    }
    return best;
  }
  function jQuick(S, p, L) {
    if (L.length === 1) return L[0];
    const cur = S.trick.length && bestCard(S), mate = cur && cur[0] % 2 === p % 2;
    let best, high = -Infinity;
    for (const c of L) {
      const tr = su(c) === S.trump, n = strength(S, c), cost = n + (tr ? 10 : 0);
       
      const v = !cur ? (n === 7 ? 30 + +tr : -cost) : mate ? points(S, c) - (tr ? 25 : 0) :
        beats(S, c, cur[1]) ? 30 - cost : -cost;
      if (v > high) { high = v; best = c; }
    }
    return best;
  }
   
  const POWER = range(6).map((trump) => full.map((c) => strength({ trump }, c))), WORTH = range(6).map((trump) => full.map((c) => points({ trump }, c)));
   
 
 
 
  function finish(T, p, c, value) {
    const { g, trump: t, hand: H, won } = T, { dir } = orderOf(T), power = POWER[t], worth = WORTH[t], strict = g === 'klaverjassen' && !T.o.amsterdam;
    const sum = [0, 0], trick = [];
    for (let q = 0; q < 4; q++) for (const x of won[q]) sum[q & 1] += value[x];
    let n = 0, led = -1, top = -1, w = -1, pot = 0;
    const beatsTop = (x, s) => s === SU[top] ? power[x] > power[top] : s === t;
    const add = (q, x) => {
      const s = SU[x];
      if (!n) led = s;
      if (!n || beatsTop(x, s)) { top = x; w = q; }
      trick[n++] = x; pot += value[x];
    };
    for (const [q, x] of T.trick) add(q, x);
    for (let q = p, x = c; ; x = -1) {
      const h = H[q];
      if (x < 0) {
        let same = 0, higher = 0, trumps = 0, over = 0, must = 0, high = -Infinity;
        const mate = n && (w & 1) === (q & 1);
        if (n) {
          for (const y of h) {
            const s = SU[y], beat = beatsTop(y, s);
            if (s === led) { same++; if (beat) higher++; }
            if (s === t) { trumps++; if (beat) over++; }
          }
           
          if (g === 'bela') must = same ? higher ? 2 : 1 : trumps ? over ? 4 : 3 : 0;
          else if (t === 5) must = higher ? 2 : same ? 1 : 0;
          else if (same && led !== t) must = 1;
          else if (!trumps) must = 0;
          else if (led === t || strict || (!mate && over)) must = over ? 4 : 3;
          else if (g === 'klaverjassen' || (g === 'belote' && mate && over)) must = h.length > trumps - over ? 5 : 3;
          else must = g === 'belot' || mate ? 0 : 3;
        }
        for (const y of h) {
          const s = SU[y], tr = s === t, beat = n && beatsTop(y, s);
          if (must === 1 ? s !== led : must === 2 ? s !== led || !beat : must === 3 ? !tr : must === 4 ? !tr || !beat : must === 5 && tr && !beat) continue;
          const cost = power[y] + (tr ? 10 : 0), v = !n ? (power[y] === 7 ? 30 + +tr : -cost) : mate ? worth[y] - (tr ? 25 : 0) : beat ? 30 - cost : -cost;
          if (v > high) { high = v; x = y; }
        }
      }
      if (x % 13 > 10 && g !== 'klaverjassen') {  
        const s = SU[x];
        if (g === 'belote' || g === 'coinche') declare(T, q, x);
        else if (pair(h, s) && (s === t || (t === 5 && (!n || led === s)))) T.belote[q & 1] = g === 'bela' ? 20 : T.belote[q & 1] + 20;
      }
      for (let i = h.indexOf(x) + 1; i < h.length; i++) h[i - 1] = h[i];  
      h.pop(); add(q, x);
      if (n < 4) { q = (q + dir) % 4; continue; }
      T.taken[w]++; sum[w & 1] += pot;
      if (g === 'klaverjassen') {  
        let a = 0, b = 0, run = 0; for (const y of trick) { if (SU[y] === led) a |= 1 << PW[y]; else b |= 1 << PW[y]; }
        run = a & a >> 1 & a >> 2 | b & b >> 1 & b >> 2;
        if (run || (trick[0] % 13 === trick[1] % 13 && trick[1] % 13 === trick[2] % 13) || pair(trick, t)) T.roem[w & 1] += roem(trick, t);
      }
      if (!h.length) break;
      n = pot = 0; q = w;
    }
    T.lead = w; T.sum = sum;
  }
  const refill = (a, b) => { a.length = b.length; for (let i = 0; i < b.length; i++) a[i] = b[i]; };
   
  function copyTable(S, hand, T = { ...S, hand: [[], [], [], []], taken: [], roem: [], belote: [], announced: [] }) {
    for (let q = 0; q < 4; q++) refill(T.hand[q], hand[q]);
    refill(T.taken, S.taken); refill(T.roem, S.roem); refill(T.belote, S.belote); refill(T.announced, S.announced);
    if (S.g === 'coinche' || S.g === 'belot') T.known = { ...S.known };
    T.pairSeat = S.pairSeat; T.sum = null;
    return T;
  }
  function search(S, p, L, expert) {
    const seen = new Set([...S.hand[p], ...S.won.flat(), ...S.trick.map((t) => t[1])]);
    const pool = short.filter((c) => !seen.has(c)), others = suits.filter((q) => q !== p);
     
    const bg = S.g === 'belot', cc = S.g === 'coinche';
    const allowed = pool.map((c) => others.filter((q) => !S.shown[q].includes(su(c)) &&
      (!(bg || cc) || S.known[c] == null || S.known[c] === q) && (c !== S.up || q === S.taker) && (S.pairSeat == null || su(c) !== S.trump || rk(c) < 11 || q === S.pairSeat)));
    const ids = range(pool.length).sort((a, b) => allowed[a].length - allowed[b].length);
    const hand = suits.map((q) => q === p ? S.hand[p] : []), sums = L.map(() => 0);
     
     
    const available = suits.map((q) => allowed.filter((a) => a.includes(q)).length);
     
    const likely = bg && pool.map((c) => S.auction.find(([, b]) =>
      b >= 0 && (b < 4 ? su(c) === b : b === 4 ? !rk(c) || rk(c) === 9 : b === 5 && [8, 10].includes(rk(c))))?.[0]);
    const samples = cc ? 12 : bg ? 24 : S.g === 'belote' ? (expert ? 64 : 16) : 32;
    const first = !S.tricks && (bg || S.g === 'belote'), table = first ? null : copyTable(S, hand), value = cc ? full.map((c) => ccValue(S, c)) : WORTH[S.trump];
    for (let k = 0; k < samples; k++) {
      for (const q of others) hand[q].length = 0;
      const left = available.slice(), need = S.hand.map((h) => h.length);
      for (const i of ids) {
        const seats = shuffle(allowed[i]);
        if (bg && seats.includes(likely[i]) && rand() < 0.5) seats.sort((a, b) => +(b === likely[i]) - +(a === likely[i]));
        const q = seats.find((q) => left[q] === need[q]) ?? seats.find((q) => need[q]);
        hand[q].push(pool[i]); need[q]--;
        for (const seat of seats) left[seat]--;
      }
      L.forEach((c, i) => {
        const T = copyTable(S, hand, first ? undefined : table);
        if (first) {  
          for (const key of ['won', 'shown', 'trick']) T[key] = S[key].map((h) => h.slice());
          if (bg) { T.melds = S.melds.slice(); T.winners = S.winners.slice(); }
          play(T, p, c);
          while (!T.tricks) play(T, T.turn, jQuick(T, T.turn, legal(T, T.turn)));
        }
        finish(T, first ? T.turn : p, first ? -1 : c, value);
        const r = (cc ? ccScore(T) : bg ? bgScore(T) : jScore(T)).pts; sums[i] += r[p % 2] - r[1 - p % 2];
      });
    }
    return L[sums.indexOf(Math.max(...sums))];
  }

   
   
  function estimate(S, h) {
    const G = GAMES[S.g]; let t = 0;
    for (let s2 = 0; s2 < 4; s2++) {
      const cs = h.filter((c) => su(c) === s2).map(pw).sort((a, b) => b - a), n = cs.length;
      if (s2 === G.trump) { t += cs.filter((v) => v >= 12).length + Math.max(0, n - 3) * 0.9 + (cs.includes(11) && n >= 3 ? 0.5 : 0); continue; }
      if (cs[0] === 13) t += 1; if (cs.includes(12) && n >= 2) t += n >= 6 ? 0.4 : 0.75; if (cs.includes(11) && n >= 3 && n <= 5) t += 0.3;
      if (G.trump >= 0 && n <= 1) t += (h.filter((c) => su(c) === G.trump).length >= 3 ? 0.6 : 0.2) * (2 - n) / 2;
    }
    return t;
  }
  function chooseBid(S, p, level) {
    const lo = minBid(S), e = estimate(S, S.hand[p]);
    if (level === 1) return Math.max(lo, Math.min(13, Math.round(e + (rand() - 0.5) * 2)));
    if (S.g === 'spades' && S.o.nil && e < 0.9 && !S.hand[p].some((c) => su(c) === 0 && pw(c) >= 12) && S.bids[(p + 2) % 4] !== 0) return 0;
    return Math.max(lo, Math.min(13, Math.round(e - (S.g === 'callbreak' ? 0.15 : 0.05))));
  }
  function choosePass(S, p) {
    const h = S.hand[p], danger = (c) => (c === QS ? 100 : su(c) === 0 && pw(c) >= 12 && !h.includes(QS) ? 60 : su(c) === 1 ? 20 + pw(c) * 3 : pw(c) * 2 + (h.filter((x) => su(x) === su(c)).length <= 2 ? 15 : 0));
    return h.slice().sort((a, b) => danger(b) - danger(a)).slice(0, 3);
  }
   
   
   
  const SU = full.map(su), PW = full.map(pw), free = full.map(() => 0);
  const bits = (cs) => { const m = [0, 0, 0, 0]; for (const c of cs) m[su(c)] |= 1 << pw(c); return m; };
  const at = (s, n) => s * 13 + n % 13, lo = (m) => 31 - Math.clz32(m & -m), hi = (m) => 31 - Math.clz32(m), any = (L) => L[0] | L[1] | L[2] | L[3];
  const count = (m) => { let n = 0; for (; m; m &= m - 1) n++; return n; };
   
  const highest = (L) => { const n = hi(any(L)), b = 1 << n; return at(L[0] & b ? 0 : L[1] & b ? 1 : L[2] & b ? 2 : 3, n); };
  const lowest = (L) => { const n = lo(any(L)), b = 1 << n; return at(L[3] & b ? 3 : L[2] & b ? 2 : L[1] & b ? 1 : 0, n); };
   
  function heartsRule(R, p, L) {
    const Q = 1 << 11, m = L[R.led];
    if (!R.k) {  
      const safe = [R.H[p][0] & Q ? L[0] & (Q - 1) : L[0], 0, L[2], L[3]];
      return lowest(any(safe) ? safe : L);
    }
    if (m) { const under = m & ((1 << R.tn) - 1); return at(R.led, under ? hi(under) : R.k === 3 && R.sum < 1 ? hi(m) : lo(m)); }
    return L[0] & Q ? QS : L[1] ? at(1, hi(L[1])) : highest(L);  
  }
   
  function bidRule(R, p, L) {
    const { bids, taken, k, ts, tn } = R, mate = R.g === 'spades' ? p ^ 2 : -1, left = (q) => Math.max(0, bids[q]) - taken[q];
    if (!bids[p]) {  
      const under = k ? L.map((m, s) => (s === ts ? m & ((1 << tn) - 1) : s ? m : 0)) : free;
      return any(under) ? highest(under) : lowest(L);
    }
     
    if (left(p) + (mate < 0 || !bids[mate] ? 0 : left(mate)) <= 0 || (k && R.w === mate)) return lowest(L);
    if (!k) {
      for (const s of [1, 2, 3]) if (L[s] >> 13) return s * 13;
      return L[1] | L[2] | L[3] ? highest([0, L[1], L[2], L[3]]) : highest(L);
    }
    const over = L[ts] & (-2 << tn);
    return over ? at(ts, lo(over)) : ts && L[0] ? at(0, lo(L[0])) : lowest(L);
  }
   
 
  function whistRule(R, p, L) {
    const { k, ts, tn } = R, team = R.g === 'whist' || R.g === 'tarneeb', h = R.H[p], mate = team && k && R.w === (p ^ 2);
    const want = team || R.bids[p] > R.taken[p] || (R.bids[p] < R.taken[p] && !R.S.o.blackout && !GAMES[R.g].exact);
    let pick, best = -Infinity;
    for (let s = 0; s < 4; s++) for (let m = L[s]; m; m &= m - 1) {
      const n = lo(m), tr = s === R.trump, price = n + (tr ? 14 : 0), win = k && (s === ts ? n > tn : tr);
      let v;
      if (!want) v = !k ? -price : win ? (k === 3 ? price : -price) - 100 : price;
      else if (!k && !team) v = n === 13 ? 40 + tr : n;
      else if (!k) v = n === 13 && !tr ? 60 : n === 12 && h[s] >> 13 ? 59 : tr ? (count(h[s]) > 4 ? 40 : -30) - n : count(h[s]) * 4 - n + (n === 11 && h[s] >> 10 & 1 ? 20 : 0);
      else if (mate) v = -price + (!win ? 0 : k === 2 && tn < 9 && n > tn + 1 ? 60 : -5);
      else if (team && k === 1) v = (win && (n === 13 || tr) ? 40 : 0) - price;
      else if (team && k === 2) v = !win ? -price : tr ? 60 - price : 40 + n;
      else v = (win ? 60 : 0) - price;
      if (v > best) { best = v; pick = at(s, n); }
    }
    return pick;
  }
   
  function familyRule(R, p, L) {
    const { k, ts, tn } = R, pays = R.trump >= 0, timed = R.S.handNo === 5 && R.g === 'kierki' && !trickValue(R.S, R.tricks + 1);
    let pick, best = -Infinity;
    for (let s = 0; s < 4; s++) for (let m = L[s]; m; m &= m - 1) {
      const n = lo(m), tr = s === R.trump, c = at(s, n), wins = k && (s === ts ? n > tn : tr);
      let v;
      if (pays) v = !k ? (n === 13 ? 30 : n) - 15 * tr : 40 * wins - n - 14 * tr;
      else if (timed) v = n - ((R.tricks === 5 || R.tricks === 11) && wins ? 20 : 0);
      else if (!k) v = -n - R.cost[c];
      else if (!wins) v = 50 + n + R.cost[c] * 10;
      else v = (k === 3 ? n : -n) - R.cost[c] * 10;
      if (v > best) { best = v; pick = c; }
    }
    return pick;
  }
  const rules = { hearts: heartsRule, spades: bidRule, callbreak: bidRule, whist: whistRule, ohhell: whistRule, plump: whistRule, boerenbridge: whistRule, kierki: familyRule, hartenjagen: familyRule };
  function put(R, q, c) {
    const s = SU[c], n = PW[c];
    if (!R.k++) { R.led = R.ts = s; R.tn = n; R.w = q; }
    else if (s === R.ts ? n > R.tn : s === R.trump) { R.ts = s; R.tn = n; R.w = q; }
    R.sum += R.cost[c];
  }
   
  function tableOf(S, p) {
    const g = S.g, H = [], cards = g === 'hearts' || S.pts; H[p] = bits(S.hand[p]);
    const price = cards ? full.map((c) => cost(S, c) + (S.o.omnibus && c === JD ? .01 : 0)) : free;
    const R = { S, g, H, dir: GAMES[g].dir, trump: S.trump ?? GAMES[g].trump, bids: S.bids, taken: S.taken, tricks: S.tricks, broken: S.broken,
      ban: g === 'hearts' || (g === 'kierki' && [1, 4, 6].includes(S.handNo)) ? 1 : g === 'spades' ? 0 : -1, rule: rules[g], cost: price,
      pts: S.pts || S.won.map((w) => w.reduce((n, c) => n + price[c], 0)), k: 0, led: 0, ts: 0, tn: 0, w: -1, sum: 0 };
    for (const [q, c] of S.trick) put(R, q, c);
    return R;
  }
   
  function playOut(T, H, p, c) {
    const R = { ...T, H: H.map((h) => h.slice()), taken: T.taken.slice(), pts: T.pts.slice() }, only = [0, 0, 0, 0];
    const some = (s, m) => { only[0] = only[1] = only[2] = only[3] = 0; only[s] = m; return only; };
    for (;;) {
      const h = R.H[p];
      if (c < 0) {
        let L = h;
        if (R.k) {
          if (h[R.led]) { const over = R.g === 'callbreak' && R.S.o.beat && R.ts === R.led ? h[R.led] & (-2 << R.tn) : 0; L = some(R.led, over || h[R.led]); }
          else if (R.g === 'callbreak') { const over = R.ts ? h[0] : h[0] & (-2 << R.tn); if (over) L = some(0, over); }
          else if (!R.tricks && R.g === 'hearts' && R.S.o.firstClean) { const clean = [h[0] & ~(1 << 11), 0, h[2], h[3]]; if (any(clean)) L = clean; }
        } else if (R.ban >= 0 && !R.broken) { const rest = h.slice(); rest[R.ban] = 0; if (any(rest)) L = rest; }
        c = R.rule(R, p, L);
      }
      h[SU[c]] &= ~(1 << PW[c]);
      if (SU[c] === R.ban && R.g !== 'kierki') R.broken = true;
      put(R, p, c); c = -1;
      if (R.k < 4) { p = (p + R.dir) % 4; continue; }
      p = R.w; R.taken[p]++; R.tricks++;
      R.pts[p] += R.g === 'kierki' ? trickValue(R.S, R.tricks) - R.sum : R.sum;
      R.k = R.sum = 0;
      if (!any(R.H[p])) return R;
    }
  }
   
  function unseen(S, p) {
    const seen = new Set([...S.won.flat(), ...S.hand[p], ...S.trick.map((t) => t[1])]); if (S.g === 'ohhell' || GAMES[S.g].exact && S.up >= 0) seen.add(S.up);
    const pool = (dutch(S) ? short : full).filter((c) => !seen.has(c)), room = S.hand.map((h, q) => (q === p ? 0 : h.length));
    room.push(pool.length - room.reduce((a, b) => a + b));  
    const seats = pool.map((c) => (S.g === 'whist' && c === S.up ? [S.dealer] : range(5).filter((q) => room[q] && !S.shown[q]?.includes(su(c)))));
    const ids = range(pool.length).sort((a, b) => seats[a].length - seats[b].length), open = room.map((_, q) => seats.filter((a) => a.includes(q)).length);
    const own = bits(S.hand[p]);
    return () => {
      const H = room.map((_, q) => (q === p ? own : [0, 0, 0, 0])), left = open.slice(), need = room.slice();
      for (const i of ids) {
        const a = seats[i], c = pool[i]; let q = a.find((x) => need[x] && left[x] === need[x]), r = rand() * a.reduce((n, x) => n + need[x], 0);
        q ?? (q = a.find((x) => (r -= need[x]) < 0) ?? need.findIndex((n) => n));
        H[q][SU[c]] |= 1 << PW[c]; need[q]--; for (const x of a) left[x]--;
      }
      H.length = 4; return H;
    };
  }
   
  function sampled(S, p, L, samples, value) {
    const T = tableOf(S, p), deal = unseen(S, p), sums = L.map(() => 0);
    while (samples--) { const H = deal(); L.forEach((c, i) => { sums[i] += value(playOut(T, H, p, c)); }); }
    return L[sums.indexOf(Math.max(...sums))];
  }
   
  function worth(S, p, { taken, pts }) {
    if (S.g === 'whist') { const n = taken[p] + taken[p ^ 2]; return n > 6 ? n - 6 : n - 7; }
    const D = { g: S.g, o: S.o, bids: S.bids, taken };
    if (S.g === 'spades') { const r = score(D).pts; return r[p % 2] - r[1 - (p % 2)]; }
    const moon = pts.findIndex((v) => v >= 26);
    const r = S.g !== 'hearts' ? score(D).pts : pts.map((v, q) => (v % 1 ? 10 : 0) - (moon < 0 ? Math.floor(v) : q === moon ? 0 : 26));
    return r[p] * (S.g === 'callbreak' ? 12 : 4) - r.reduce((a, b) => a + b);
  }
  function choose(S, p, level) {
    const L = legal(S, p), jass = GAMES[S.g].jass;
    if (L.length === 1) return L[0];
    if (level >= 3) return jass ? search(S, p, L, level===4) : sampled(S, p, L, level===4 ? 112 : S.g === 'ohhell' || GAMES[S.g].exact ? 24 : S.g === 'whist' ? 48 : 40, (R) => worth(S, p, R));
    const T = jass ? null : tableOf(S, p), rule = (a) => (jass ? jQuick(S, p, a) : T.rule(T, p, bits(a))), c = rule(L);
    return level === 2 || (S.g === 'hearts' && c === QS) ? c : careless(L, rule, lastCard(S, p, winner));
  }
  const game = (g) => ({ game: g, spec: GAMES[g], start: (...args) => start(g, ...args), pass, bid, minBid, legal, play, winner, score, choose, chooseBid, choosePass, estimate, next: (p) => nextOf(GAMES[g], p) });
  const jGame = (g) => ({ ...game(g), options, take, chooseTrump, score: jScore, roem, declarations });
  const belot = { ...game('belot'), contracts, options: bgOptions, take: bgTake, chooseTrump: bgBid, declarations: bgMelds, score: bgScore, over: bgOver };
   
  const ccSteps = [80,90,100,110,120,130,140,150,160,250];
  function ccOptions(S,p=S.turn) {
    if (S.phase !== 'trump') return [];
    const defend = S.taker >= 0 && p%2 !== S.taker%2;
    if (S.factor === 2) return p === S.turn ? [-4,-1] : [];
    const a = defend ? [-2] : [];
    if (p !== S.turn) return a;
    for (const n of ccSteps) if (n > S.high) for (const s of contracts) if (s < 4 || S.o.special) a.push(n+s);
    return [...a,-1];
  }
  function ccTake(S,b,p=S.turn) {
    if (!ccOptions(S,p).includes(b)) throw Error('Invalid coinche bid');
    S.auction.push([p,b]);
    if (b === -2) { S.factor = 2; S.turn = right(p); S.passes = 0; }
    else if (S.factor === 2) {
      if (b === -4) S.factor = 4;
      if (b === -4 || ++S.passes === 2) startPlay(S);
      else S.turn ^= 2;
    } else {
      S.turn = right(p);
      if (b > 0) { S.trump = b%10; S.high = b-S.trump; S.taker = p; S.passes = 0; }
      else if (++S.passes === 4) Object.assign(S,start('coinche',right(S.dealer),S.o,S.handNo));
      else if (S.passes === 3 && S.high) startPlay(S);
    }
  }
  function ccDeclare(S,p,c) {
    const s = su(c);
    if (rk(c)<11 || (S.trump !== 5 && S.trump !== s)) return;
    if (pair(S.hand[p],s)) {
      S.known[s*13+23-rk(c)] = p; S.calls.push([p,'belote']);
    } else if (S.known[c] === p) {
      S.belote[p%2] += Object.values(S.known).filter(q => q === p).length === 4 &&
        !S.hand[p].some(x => x !== c && S.known[x] === p) ? 40 : 20;
      S.calls.push([p,'rebelote']);
    }
  }
  const ccValue = (S,c) => S.trump === 5 ? [0,0,1,3,5,6,9,14][strength(S,c)] : S.trump === 4 && !rk(c) ? 19 : points(S,c);
  function ccScore(S) {
    const t = S.taker%2, d = 1-t, cards = cardPoints(S,ccValue), last = [0,0], extra = [0,0], belote = S.belote;
    last[S.lead%2] = 10;
    const sweep = [0,1].find(i => S.taken[i]+S.taken[i+2] === 8) ?? -1;
    if (sweep >= 0) extra[sweep] = 90;
    const total = cards.map((x,i) => x+last[i]+extra[i]+belote[i]);
    const failed = S.high === 250 ? sweep !== t : total[t] < S.high || total[t] <= total[d];
    const w = failed ? d : t, pts = belote.slice(), round = v => Math.round(v/10)*10;
    if (!failed && (S.factor === 1 || S.o.bidOnly)) pts[d] = round(total[d]);
    const base = failed ? (S.high === 250 ? 250 : 160)+belote[d] : round(total[t]);
    pts[w] = S.o.bidOnly ? base+S.high*S.factor : (base+S.high)*S.factor;
    return {pts,cards,last,extra,belote,total,failed,sweep,base,w};
  }

   
  function ccBid(S,p,level) {
    const h = S.hand[p], a = ccOptions(S,p), hard = level === 3, own = S.taker%2 === p%2;
    const min = S.high ? S.high+10 : 80;
    function rate(s) {
      let v = 0;
      for (const c of h) {
        const r = rk(c);
        if (s === 5) v += r === 10 ? 22 : r === 8 ? 11 : !r ? 4 : 0;
        else if (s === 4) v += !r ? 22 : r === 9 ? h.includes(c-9) ? 15 : 6 : 0;
        else if (su(c) === s) v += 9+(r === 10 ? 24 : r === 8 ? 15 : !r ? 6 : 0);
        else if (!r) v += 12;
      }
      for (const k of suits) if ((k === s || s === 5) && pair(h,k)) v += 20;
      return v;
    }
    const mate = S.auction.findLast(([q,b]) => q === (p^2) && b > 0);
    const support = mate ? mate[1]%10 : -1;
    const v = rate(S.trump), mine = S.auction.some(([q,b]) => q === p && b > 0);
    if (S.factor === 2) return hard && v+(mine ? 25 : 55) >= S.high ? -4 : -1;
    if (hard && a.includes(-2)) {
       
      const certain = suits.reduce((sum,s) => {
        if (S.trump < 4 && S.trump !== s) return sum;
        const top = 13*s+(S.trump === 4 ? 0 : 10);
        return sum+(h.includes(top) ? ccValue(S,top) : 0);
      },0);
      const blocked = S.trump === 4 || S.trump<4 && [11,12].some(r => h.includes(13*S.trump+r));
      if (certain && (S.high === 250 || blocked && certain+S.high > 162) || S.high+v >= 165) return -2;
    }
    if (min > 160) return -1;
    if (own) return hard && !mine && v >= 60 ? min+S.trump : -1;
    let best = -1, high = 0;
    for (const s of contracts) if (s<4 || S.o.special) {
      const n = rate(s)+(hard && s === support ? 22 : 0)+slip(level,20);
      if (n > high) { high = n; best = s; }
    }
    if (!hard) return high >= min-20 ? min+best : -1;
    if (high < min-40) return -1;
    if (best < 4 && h.every(c => su(c) === best)) return 250+best;
    return Math.max(min,Math.min(160,10*Math.floor((high-10)/10)))+best;
  }
  const coinche = { ...game('coinche'), options:ccOptions, take:ccTake, chooseTrump:ccBid, score:ccScore, value:ccValue,
    over:(S,totals) => Math.max(...totals) >= S.o.target && totals[0] !== totals[1] };

   
   
  const dutch = (S) => S.g === 'hartenjagen';
  function familyStart(g, dealer, o = {}, handNo = 0) {
    const nl = g === 'hartenjagen';
    if (nl ? o.mode === 1 : o.deals === 0) return start('hearts', dealer, o, handNo);
    const S = start(g, dealer, o, handNo);
    S.pts = [0, 0, 0, 0]; S.trump = -1;
    if (!nl && handNo >= 7) {
      S.turn = dealer;
      if (handNo === 11) Object.assign(S, { base: 0, low: [0, 0, 0, 0], high: [0, 0, 0, 0], out: [], excluded: suits.map(() => []) });
      else { S.phase = 'trump'; S.stock = S.hand.map((h) => h.splice(5)); }
    }
    return S;
  }
  function nameTrump(S, s) {
    if (!suits.includes(s)) throw Error('Invalid trump');
    S.trump = s; S.hand.forEach((h, p) => h.push(...S.stock[p])); delete S.stock; startPlay(S);
  }
  function cost(S, c) {
    if (dutch(S)) return c === QS ? 5 : c === 36 ? 2 : +(su(c) === 1);
    if (S.g === 'hearts') return c === QS ? 13 : +(su(c) === 1);
    const d = S.handNo, all = d === 6;
    return ((d === 1 || all) && su(c) === 1 ? 20 : 0) + ((d === 2 || all) && rk(c) === 11 ? 60 : 0) +
      ((d === 3 || all) && (rk(c) === 10 || rk(c) === 12) ? 30 : 0) + ((d === 4 || all) && c === 25 ? 150 : 0);
  }
  function trickValue(S, n = S.tricks + 1) {
    if (dutch(S)) return 0;
    const d = S.handNo;
    return d >= 7 ? 25 : -(d === 0 || d === 6 ? 20 : 0) - ((d === 5 || d === 6) && (n === 7 || n === 13) ? 75 : 0);
  }
  const fits = (S, c) => {
    const s = su(c), v = pw(c);
    return !S.base || (S.low[s] ? v === S.low[s] - 1 || v === S.high[s] + 1 : v === S.base);
  };
  function familyLegal(S, p) {
    if (S.g === 'hearts') return legal(S, p);
    const h = S.hand[p];
    if (S.low) return h.filter((c) => fits(S, c));
    if (S.trick.length) return legal(S, p);
    if (!dutch(S) && [1, 4, 6].includes(S.handNo)) {
      const rest = h.filter((c) => su(c) !== 1); if (rest.length) return rest;
    }
    return h;
  }
  function lottery(S, p, c) {
    if (c === -1) {
      if (familyLegal(S, p).length) throw Error('Illegal pass');
      if (S.excluded) S.excluded[p] = full.filter((x) => fits(S, x) || S.excluded[p].includes(x));
    } else {
      if (!fits(S, c) || !S.hand[p].includes(c)) throw Error('Illegal loteryjka card');
      const s = su(c), v = pw(c);
      S.base || (S.base = v); S.low[s] = Math.min(S.low[s] || v, v); S.high[s] = Math.max(S.high[s], v);
      S.hand[p].splice(S.hand[p].indexOf(c), 1); S.won[p].push(c);
      if (!S.hand[p].length) {
        S.pts[p] = S.out.length ? 500 : 800; S.out.push(p);
        if (S.out.length === 2) S.phase = 'done';
      }
    }
    do { p = (p + 1) % 4; } while (!S.hand[p].length);
    S.turn = p; return -1;
  }
  function familyPlay(S, p, c) {
    if (S.g === 'hearts') return play(S, p, c);
    if (S.low) return lottery(S, p, c);
    const w = play(S, p, c);
    if (w >= 0) {
      const points = S.last.reduce((n, t) => n + cost(S, t[1]), 0);
      S.pts[w] += dutch(S) ? points : trickValue(S, S.tricks) - points;
      if (dutch(S) && S.tricks === 8) S.phase = 'done';
    }
    return w;
  }
  function familyScore(S) {
    if (S.g === 'hearts') return score(S);
    const moon = dutch(S) ? S.pts.indexOf(15) : -1;
    return { pts: moon < 0 ? S.pts.slice() : suits.map((p) => p === moon ? 0 : 15), moon };
  }
  function familyOver(S, totals) {
    if (S.g === 'kierki') return S.o.deals === 7 ? S.handNo === 6 : !!S.low;
    return S.o.target ? Math.max(...totals) >= S.o.target : S.handNo === 7;
  }
   
  function lotChoice(S, h, L) {
    let best, high = -Infinity;
    for (const c of L) {
      const s = su(c), v = pw(c); let value = 0;
      for (const dir of [-1, 1]) {
        if (S.low[s] && (dir < 0 ? v > S.low[s] : v < S.high[s])) continue;
        const length = dir < 0 ? v - 1 : 13 - v;
        value -= length;
        for (const x of h) if (su(x) === s && (pw(x) - v) * dir > 0) value += 4;
      }
      if (!S.base) for (const x of h) value -= Math.abs(pw(x) - v);
      if (value > high) { high = value; best = c; }
    }
    return best;
  }
   
   
   
  function familySearch(S, p, L, totals) {
    const others = suits.filter((q) => q !== p), sign = dutch(S) ? -1 : 1;
    const rival = totals && totals.some((v) => v !== totals[0]) ? others.slice().sort((a, b) => (totals[b] - totals[a]) * sign)[0] : -1;
    const value = ({ pts }) => { const r = familyScore({ g: S.g, pts }).pts; return sign * (r[p] - r.reduce((a, b) => a + b) / 4 - (rival >= 0 ? r[rival] / 8 : 0)); };
    if (!S.low) return sampled(S, p, L, 16, value);
    const seen = new Set([...S.hand[p], ...S.won.flat()]), pool = full.filter((c) => !seen.has(c));
    const seats = pool.map((c) => others.filter((q) => !S.excluded[q].includes(c)));
    const ids = range(pool.length).sort((a, b) => seats[a].length - seats[b].length);
    const available = suits.map((q) => seats.filter((a) => a.includes(q)).length), sums = L.map(() => 0);
     
    const samples = 80;
    sums[L.indexOf(lotChoice(S, S.hand[p], L))] += 50 * samples;
    for (let k = 0; k < samples; k++) {
      const hand = suits.map((q) => q === p ? S.hand[p] : []), left = available.slice(), need = S.hand.map((h) => h.length);
      for (const i of ids) {
        const a = shuffle(seats[i]), q = a.find((x) => left[x] === need[x]) ?? a.find((x) => need[x]);
        hand[q].push(pool[i]); need[q]--;
        for (const x of a) left[x]--;
      }
      L.forEach((c, i) => {
        const D = { ...S, hand: hand.map((h) => h.slice()), pts: S.pts.slice(), won: [[], [], [], []], low: S.low.slice(), high: S.high.slice(), out: S.out.slice(), excluded: null };
        lottery(D, p, c);
        while (D.phase === 'play') { const q = D.turn, a = familyLegal(D, q); lottery(D, q, a.length ? lotChoice(D, D.hand[q], a) : -1); }
        sums[i] += value(D);
      });
    }
    return L[sums.indexOf(Math.max(...sums))];
  }
  function familyChoose(S, p, level, totals) {
    if (S.g === 'hearts') return choose(S, p, level);
    const L = familyLegal(S, p);
    if (L.length < 2) return L[0] ?? -1;
    if (level === 3) return familySearch(S, p, L, totals);
    const T = S.low ? null : tableOf(S, p), rule = (a) => (T ? T.rule(T, p, bits(a)) : lotChoice(S, S.hand[p], a)), c = rule(L);
     
    if (level === 2 || (T?.k && cost(S, c) >= (dutch(S) ? 5 : 30) && !heads(S, p, winner)(c))) return c;
    return careless(L, rule, lastCard(S, p, winner));
  }
  function familyTrump(S, p, level) {
    const v = suits.map(() => slip(level, 1.5));
    for (const c of S.hand[p]) v[su(c)] += 1 + (level === 3 ? pw(c) / 13 : 0);
    return v.indexOf(Math.max(...v));
  }
  const family = (g) => ({ ...game(g), start: (...a) => familyStart(g, ...a), cost, legal: familyLegal, play: familyPlay,
    choose: familyChoose, options: () => suits, take: nameTrump, chooseTrump: familyTrump, score: familyScore, over: familyOver });
   
  const ePack = short.filter((c) => pw(c) >= 8), britishPack = [...ePack, 52];
  const eSuit = (t, c) => c === 52 || (t >= 0 && c === (t ^ 2) * 13 + 10) ? t : su(c);
  const eRank = (t, c) => c === 52 ? 16 : rk(c) === 10 && eSuit(t, c) === t ? (su(c) === t ? 15 : 14) : pw(c);
  const eBeats = (t, c, b) => eSuit(t, c) === eSuit(t, b) ? eRank(t, c) > eRank(t, b) : eSuit(t, c) === t;
  const eNext = (p, out) => ((p + 1) % 4 === out ? p + 2 : p + 1) % 4;
  const eLead = (S, out) => eNext(S.o.british && out >= 0 ? out ^ 2 : S.dealer, out);
  const eForced = (S) => S.passes === 1 && (S.o.solo || S.o.british);
  function dealEuchre(S, pack) {
    if (S.o.british) S.o.target = 11;
    S.stock = pack ? pack.slice() : shuffle((S.o.british ? britishPack : ePack).slice());
    packet(S, 3); packet(S, 2);
    S.up = S.stock.shift();
    return Object.assign(S, { phase: 'trump', turn: S.up === 52 ? S.dealer : eNext(S.dealer), passes: 0,
      auction: [], trump: -1, taker: -1, out: -1, discard: -1 });
  }
  function eOptions(S) {
    if (S.up === 52) return suits;
    if (S.passes < 4) return [su(S.up), -1];
    const a = suits.filter((s) => s !== su(S.up));
    if (S.passes < 7 || !S.o.stick) a.push(-1);
    return a;
  }
  function eBegin(S) {
    S.phase = 'play'; S.turn = S.lead = eLead(S, S.out);
  }
  function eTake(S, t, alone = false) {
    if (S.phase !== 'trump' || !eOptions(S).includes(t)) throw Error('Invalid Euchre call');
    S.auction.push([S.turn, t]);
    if (t < 0) {
      S.turn = eNext(S.turn);
      if (++S.passes === 8) Object.assign(S, start('euchre', S.turn, S.o, S.handNo));
      return;
    }
    S.trump = t; S.taker = S.turn;
    if (alone || eForced(S)) S.out = S.taker ^ 2;
    if (S.passes >= 4 || S.dealer === S.out) return eBegin(S);
    S.turn = S.dealer; S.hand[S.turn].push(S.up); S.phase = 'discard';
  }
  function eDiscard(S, c, alone = false) {
    const h = S.hand[S.dealer];
    if (S.phase !== 'discard' || !h.includes(c) || (alone && S.taker !== S.dealer)) throw Error('Invalid Euchre discard');
    if (alone) S.out = S.dealer ^ 2;
    S.discard = c; h.splice(h.indexOf(c), 1); eBegin(S);
  }
  function eLegal(S, p) {
    const h = S.hand[p];
    if (p === S.out) return [];
    if (!S.trick.length) return h;
    const s = eSuit(S.trump, S.trick[0][1]), a = h.filter((c) => eSuit(S.trump, c) === s);
    return a.length ? a : h;
  }
  const eBest = (S) => S.trick.reduce((b, x) => eBeats(S.trump, x[1], b[1]) ? x : b);
  function ePlay(S, p, c) {
    if (S.phase !== 'play' || p !== S.turn || !eLegal(S, p).includes(c)) throw Error('Invalid Euchre play');
    if (S.trick.length) {
      const led = eSuit(S.trump, S.trick[0][1]);
      if (eSuit(S.trump, c) !== led && !S.shown[p].includes(led)) S.shown[p].push(led);
    }
    S.hand[p].splice(S.hand[p].indexOf(c), 1); S.trick.push([p, c]);
    if (S.trick.length < (S.out < 0 ? 4 : 3)) { S.turn = eNext(p, S.out); return -1; }
    const w = eBest(S)[0]; S.taken[w]++; S.won[w].push(...S.trick.map((x) => x[1]));
    S.last = S.trick; S.trick = []; S.turn = S.lead = w;
    if (++S.tricks === 5) S.phase = 'done';
    return w;
  }
  const ePoints = (n, out) => n < 3 ? -2 : n < 5 ? 1 : out < 0 ? 2 : 4;
  function eScore(S) {
    const tricks = [S.taken[0] + S.taken[2], S.taken[1] + S.taken[3]], t = S.taker % 2, pts = [0, 0];
    const v = ePoints(tricks[t], S.out);
    pts[v < 0 ? 1 - t : t] = Math.abs(v);
    return { tricks, pts, failed: v < 0 };
  }

   
  function eDrop(h, t) {
    let best, low = Infinity;
    for (const c of h) {
      const s = eSuit(t, c), v = eRank(t, c) + (s === t ? 20 : !rk(c) ? 8 : h.some((x) => x !== c && eSuit(t, x) === s) ? 4 : 0);
      if (v < low) { low = v; best = c; }
    }
    return best;
  }
  function eCount(h, t) {
    let n = 0;
    for (const c of h) n += eSuit(t, c) === t ? (eRank(t, c) >= 14 ? 3 : 2) : !rk(c) ? 1 : 0;
    return n;
  }
  function eBid(S, p, level, totals) {
    const a = eOptions(S);
    if (S.up === 52) return [Math.floor(rand() * 4), false];  
    if (level === 3) return eSearch(S, p, a, totals);
    const h = p === S.dealer && S.passes < 4 ? S.hand[p].concat(S.up) : S.hand[p];
    let best = -1, high = a.includes(-1) ? (eForced(S) ? 8 : 5) : -Infinity;
    for (const t of a) if (t >= 0) {
      const v = eCount(h, t) + slip(level, 2);
      if (v > high) { high = v; best = t; }
    }
    return [best, level > 1 && high >= 10];
  }
   
  function eQuick(h, t, p, led, top, w) {
    let best, high = -Infinity;
    for (const c of h) {
      const s = eSuit(t, c), n = eRank(t, c), cost = n + (s === t ? 12 : 0);
      const v = led < 0 ? (n >= 13 ? n : -cost) :
        (s === led ? 100 : 0) + (w !== (p ^ 2) && eBeats(t, c, top) ? 40 : 0) - cost;
      if (v > high) { high = v; best = c; }
    }
    return best;
  }
   
  function eRoll(S, hands, t, out, card) {
    const h = hands.map((a) => a.slice()), team = S.turn % 2, size = out < 0 ? 4 : 3;
    if (S.phase === 'trump' && S.passes < 4 && out !== S.dealer) {
      const d = h[S.dealer]; d.push(S.up); d.splice(d.indexOf(eDrop(d, t)), 1);
    }
    if (S.phase === 'discard') h[S.dealer].splice(h[S.dealer].indexOf(card), 1);
    let p = S.phase === 'play' ? S.turn : eLead(S, out), n = S.taken[team] + S.taken[team + 2];
    for (let i = S.tricks; i < 5; i++) {
      let w = -1, led = -1, top = -1;
      for (let j = 0; j < size; j++) {
        const old = i === S.tricks && S.trick[j];
        const q = old ? old[0] : p;
        const c = old ? old[1] : S.phase === 'play' && i === S.tricks && j === S.trick.length ? card : eQuick(h[q], t, q, led, top, w);
        if (!old) { h[q].splice(h[q].indexOf(c), 1); p = eNext(q, out); }
        if (!j) led = eSuit(t, c);
        if (!j || eBeats(t, c, top)) { w = q; top = c; }
      }
      if (w % 2 === team) n++;
      p = w;
    }
    return n;
  }
   
   
  function eSearch(S, p, choices, totals) {
    const bid = S.phase === 'trump', own = S.hand[p], seen = new Set([...own, ...S.won.flat(), ...S.trick.map((x) => x[1])]);
    if (p === S.dealer) seen.add(S.discard);
    const pickup = !bid && S.passes < 4 && !seen.has(S.up) && S.dealer !== S.out && !S.shown[S.dealer].includes(S.trump);
    seen.add(S.up);
    const pool = (S.o.british ? britishPack : ePack).filter((c) => !seen.has(c));
    const others = suits.filter((q) => q !== p && q !== S.out).sort((a,b) => S.shown[b].length - S.shown[a].length);
    const options = [];
    for (const x of choices) {
      if (bid && x < 0) continue;
      if (!bid || !eForced(S)) options.push([x, S.out]);
      if ((bid || S.phase === 'discard' && S.up === 52) && (totals?.[p % 2] + 2 < S.o.target || !totals || eForced(S))) options.push([x, p ^ 2]);
    }
    const sums = options.map(() => 0), h = suits.map((q) => q === p ? own : []);
    const samples = bid ? 64 : 32;
    let weight = 0;
    for (let k = 0; k < samples * 4 && weight < samples; k++) {
      shuffle(pool);
      let left = pool.length, valid = true, prob = 1;
      for (const q of others) {
        const a = h[q]; a.length = 0;
        if (pickup && q === S.dealer && rand() < .95) a.push(S.up);
        for (let j = left - 1; j >= 0 && a.length < S.hand[q].length; j--) {
          const c = pool[j];
          if (S.shown[q].includes(eSuit(S.trump, c))) continue;
          a.push(c); pool[j] = pool[--left]; pool[left] = c;
        }
        if (a.length < S.hand[q].length) { valid = false; break; }
         
        if (q === S.taker && S.up !== 52 && !(S.o.stick && S.passes === 7)) {
          if (eCount(a, S.trump) + 2 * (5 - a.length) < 6) prob *= .3;
        } else if (S.up !== 52 && (q - S.dealer + 3) % 4 < S.passes && eCount(a, su(S.up)) >= 6) prob *= .4;
      }
      if (!valid) continue;
      weight += prob;
      for (let j = 0; j < options.length; j++) {
        const [x, out] = options[j], n = eRoll(S, h, bid ? x : S.trump, out, x);
        const v = bid || S.taker % 2 === p % 2 ? ePoints(n, out) : -ePoints(5 - n, out);
        sums[j] += prob * (v + .025 * (n - 3));
      }
    }
    const high = Math.max(...sums), [x, out] = options[sums.indexOf(high)];
    if (!bid) return [x, out === (p ^ 2)];
     
    const pass = [0, .35, 0, -.2, -.15, 0, -.15, 0][S.passes];
    return choices.includes(-1) && high <= weight * pass ? [-1, false] : [x, out >= 0];
  }
  function eChoose(S, p, level, totals) {
    let a = eLegal(S, p);
    if (a.length === 1) return a[0];
    const [w, top] = S.trick.length ? eBest(S) : [-1, -1], led = top < 0 ? -1 : eSuit(S.trump, S.trick[0][1]);
    const rule = (h) => eQuick(h, S.trump, p, led, top, w);
    if (level < 3) return level === 2 ? rule(a) : careless(a, rule, lastCard(S, p, eBest, S.out < 0 ? 4 : 3));
    if (w === (p ^ 2) && led !== S.trump && a.some((c) => eSuit(S.trump, c) !== S.trump))
      a = a.filter((c) => eSuit(S.trump, c) !== S.trump);
    return eSearch(S, p, a, totals)[0];
  }
  const euchre = { ...game('euchre'), suit: eSuit, rank: eRank, options: eOptions, forced: eForced, take: eTake, discard: eDiscard,
    legal: eLegal, winner: (S) => eBest(S)[0], play: ePlay, score: eScore, over: (S, totals) => Math.max(...totals) >= S.o.target,
    chooseTrump: eBid, choose: eChoose, chooseDiscard: (S, p, level, totals) => level === 3 ? eSearch(S, p, S.hand[p], totals) :
      [level === 1 ? careless(S.hand[p], (h) => eDrop(h, S.trump)) : eDrop(S.hand[p], S.trump), S.up === 52 && level === 2 && eCount(S.hand[p], S.trump) >= 10] };
   
  const pDeck = range(104).filter(c => !rk(c) || rk(c) >= 8), ps = c => su(c % 52);
  const pRanks = [5,,,,,,,,0,4,1,2,3], pr = c => pRanks[rk(c)], counter = c => pr(c) >= 3 ? 10 : 0;
  function dealPin(S, pack = shuffle(pDeck.slice())) {
    pack.forEach((c,i) => S.hand[(S.dealer + 1 + Math.floor(i/3)) % 4].push(c));
    return Object.assign(S,{ phase:'auction', turn:(S.dealer+1)%4, high:0, taker:-1, trump:-1, sent:[], auction:[] });
  }
   
  const pCounts = new Uint8Array(52), pAround = [100,,,,,,,,,,40,60,80];
  function pMeld(h,t,extra = true,show = true) {
    const n = pCounts.fill(0), used = show && new Uint8Array(52);
    for (const c of h) n[c%52]++;
    let pts = 0, deece = 0;
    for (let s = 0; s < 4; s++) {
      const i = 13*s, k = n[i+12], q = n[i+11], m = Math.min(k,q);
      const run = s === t && Math.min(m,n[i],n[i+9],n[i+10]);
      if (run) {
        pts += run === 2 ? 1500 : 150 + 40*(extra ? k+q-2 : m-1);
        if (show) {
          used[i] = used[i+9] = used[i+10] = run;
          used[i+12] = extra ? k : m; used[i+11] = extra ? q : m;
        }
      } else {
        pts += m*(s === t ? 40 : 20);
        if (show) used[i+12] = used[i+11] = m;
      }
      if (s === t) { deece = 10*n[i+8]; pts += deece; if (show) used[i+8] = n[i+8]; }
    }
    const pin = Math.min(n[QS],n[JD]);
    pts += pin === 2 ? 300 : 40*pin;
    if (show) { used[QS] = Math.max(used[QS],pin); used[JD] = Math.max(used[JD],pin); }
    for (const r of [0,12,11,10]) {
      const a = Math.min(n[r],n[r+13],n[r+26],n[r+39]);
      pts += (a === 2 ? 10 : a)*pAround[r];
      if (show && a) for (let i = r; i < 52; i += 13) used[i] = Math.max(used[i],a);
    }
    if (!show) return pts;
    return { pts, deece, cards:h.filter(c => used[c%52] && used[c%52]--) };
  }
  const pSuits = h => [0,1,2,3].filter(s => h.some(c => ps(c) === s && rk(c) === 11) && h.some(c => ps(c) === s && rk(c) === 12));
  function pLay(S) {
    S.phase = 'meld'; S.turn = S.taker;
    S.meld = S.hand.map(h => pMeld(h,S.trump,S.o.extra));
    S.points = [0,1].map(i => S.meld[i].pts + S.meld[i+2].pts);
    S.set = S.trump < 0 || S.high > S.points[S.taker%2]+250;
  }
  function pBid(S,p,b) {
    if (S.phase !== 'auction' || p !== S.turn || (b !== 0 && b !== -2 &&
        (!Number.isSafeInteger(b) || b%10 || b < S.high+10 || b < 250 || !pSuits(S.hand[p]).length))) throw Error('Invalid bid');
    S.auction.push([p,b]); S.bids[p] = b;  
    if (b > 0) { S.high = b; S.taker = p; }
    do S.turn = (S.turn+1)%4; while ([0,-2].includes(S.bids[S.turn]));
    if (S.bids.filter(x => x === 0 || x === -2).length < 3) return;
    if (!S.high) { S.high = 250; S.taker = S.turn; S.bids[S.turn] = 250; }
    if (!pSuits(S.hand[S.turn]).length) return pLay(S);
    S.phase = 'name';
  }
  function pName(S,t) {
    if (S.phase !== 'name' || !pSuits(S.hand[S.turn]).includes(t)) throw Error('Trump needs a marriage');
    S.trump = t;
    if (!S.o.exchange) return pLay(S);
    S.turn ^= 2; S.phase = 'exchange';
  }
  function pPass(S,a) {
    const h = S.hand[S.turn];
    if (S.phase !== 'exchange' || a.length !== 4 || new Set(a).size !== 4 || !a.every(c => h.includes(c))) throw Error('Pass four cards');
    S.sent[S.turn] = a.slice(); S.hand[S.turn] = h.filter(c => !a.includes(c));
    S.turn ^= 2; S.hand[S.turn].push(...a);
    if (S.turn !== S.taker) pLay(S);
  }
  function pBegin(S,fold = false) {
    if (S.phase !== 'meld') throw Error('No meld to pick up');
    S.fold = S.set || fold; S.phase = S.fold ? 'done' : 'play'; S.lead = S.turn = S.taker;
  }
  const pBeats = (c,b,t) => ps(c) === ps(b) ? pr(c) > pr(b) : ps(c) === t;
  const pBest = S => S.trick.reduce((a,b) => pBeats(b[1],a[1],S.trump) ? b : a);
  function pLegal(S,p) {
    const h = S.hand[p], t = S.trump;
    if (!S.trick.length) return h;
    const s = ps(S.trick[0][1]), top = pBest(S)[1];
    let a = h.filter(c => ps(c) === s);
    if (!a.length) a = h.filter(c => ps(c) === t);
    if (!a.length) return h;
    const win = a.filter(c => pBeats(c,top,t));
    return win.length ? win : a;
  }
  function pPlay(S,p,c) {
    if (S.phase !== 'play' || S.turn !== p || !pLegal(S,p).includes(c)) throw Error('Invalid Pinochle play');
    S.hand[p].splice(S.hand[p].indexOf(c),1);
    if (S.trick.length && ps(c) !== ps(S.trick[0][1])) {
      S.shown[p].push(ps(S.trick[0][1]));
      if (ps(c) !== S.trump) S.shown[p].push(S.trump);
    }
    S.trick.push([p,c]); S.turn = (p+1)%4;
    if (S.trick.length < 4) return -1;
    const w = pBest(S)[0]; S.taken[w]++; S.won[w].push(...S.trick.map(x => x[1]));
    S.last = S.trick; S.trick = []; S.turn = S.lead = w;
    if (++S.tricks === 12) S.phase = 'done';
    return w;
  }
  function pScore(S) {
    const t = S.taker%2, d = 1-t, cards = [0,0], meld = S.points.slice();
    S.won.forEach((a,p) => { for (const c of a) cards[p%2] += counter(c); });
    if (!S.fold) {
      cards[S.lead%2] += 10;
      if (!cards[d] && meld[d] !== S.meld[d].deece + S.meld[d+2].deece) meld[d] = 0;
    }
    const pts = cards.map((v,i) => v+meld[i]), failed = S.fold || pts[t] < S.high;
    if (failed) pts[t] = -S.high;
    return { pts, cards, meld, failed };
  }
  function pMatch(S,totals) {
    const t = S.taker%2;
    if (!S.o.target) return S.handNo < 3 ? -1 : totals[0] === totals[1] ? 2 : Number(totals[1] > totals[0]);
    return totals[t] >= S.o.target ? t : totals[1-t] >= S.o.target ? 1-t : -1;
  }
   
  function pSend(h,t,back,extra,n = 4) {
    const a = h.slice(), out = [];
    if (!back) {
      const value = c => 20*(ps(c) === t) + 10*(!rk(c)) + pr(c) + 4*([QS,JD].includes(c%52));
      return a.sort((x,y) => value(y)-value(x)).slice(0,n);
    }
    while (out.length < n) {
      let best = -Infinity, pick;
      const count = [0,0,0,0];
      for (const c of a) count[ps(c)]++;
      for (let i = 0; i < a.length; i++) {
        const c = a[i], last = a.pop(); if (i < a.length) a[i] = last;
        const v = pMeld(a,t,extra,false) - 25*(ps(c) === t) - 20*(!rk(c)) - pr(c) - 2*count[ps(c)];
        a.push(last); a[i] = c;
        if (v > best) { best = v; pick = c; }
      }
      out.push(pick); a.splice(a.indexOf(pick),1);
    }
    return out;
  }
   
  function pQuick(h,t,p,led,top,w) {
    let best = -Infinity, card;
    for (const c of h) {
      const s = ps(c), r = pr(c);
      let v;
      if (led < 0) v = r === 5 ? 20 : s === t ? -5 : -r;
      else {
        const win = pBeats(c,top,t);
        v = (s === led ? 200 : s === t ? 100 : 0) + (win ? 40 + r : (w === (p^2) ? counter(c) : -counter(c)) - r);
      }
      if (v > best) { best = v; card = c; }
    }
    return card;
  }
   
  function pRoll(h,t,p,trick,first) {
    const side = p%2;
    let led = -1, w = -1, top, value = 0, points = 0, n = trick.length;
    for (const [q,c] of trick) {
      if (led < 0) led = ps(c);
      if (w < 0 || pBeats(c,top,t)) { w = q; top = c; }
      value += counter(c);
    }
    while (h[p].length) {
      const a = h[p], c = first ?? pQuick(a,t,p,led,top,w);
      first = null; a.splice(a.indexOf(c),1);
      if (led < 0 || pBeats(c,top,t)) { w = p; top = c; }
      if (led < 0) led = ps(c);
      value += counter(c);
      if (++n === 4) {
        if (w%2 === side) points += value + (a.length ? 0 : 10);
        led = -1; n = value = 0; p = w;
      } else p = (p+1)%4;
    }
    return points;
  }
  function pEstimate(S,p,t,level) {
    const h = S.hand[p], extra = S.o.extra;
    if (level < 3) return pMeld(h,t,extra,false) + 100 + 15*h.filter(c => !rk(c) || ps(c) === t).length + 60*S.o.exchange;
    const pool = pDeck.filter(c => !h.includes(c)), scores = [];
    for (let i = 0; i < 24; i++) {
      shuffle(pool);
      let a = h.slice(), b = pool.slice(0,12);
      if (S.o.exchange) {
        const give = pSend(b,t,false,extra); a.push(...give);
        const back = pSend(a,t,true,extra);
        b = b.filter(c => !give.includes(c)).concat(back); a = a.filter(c => !back.includes(c));
      }
      const meld = pMeld(a,t,extra,false) + pMeld(b,t,extra,false);
      scores.push(meld + pRoll([a,pool.slice(12,24),b,pool.slice(24)],t,0,[]));
    }
     
    return scores.sort((a,b) => a-b)[10];
  }
  function pCall(S,p,level) {
    const h = S.hand[p], suits = pSuits(h), bid = S.phase === 'auction', min = S.high ? S.high+10 : 250;
    const help = S.bids[p^2] === -2 ? 20 : 0;
    let limit = 0, suit;
    if (!bid || S.taker !== (p^2)) for (const t of suits) {
      const v = pEstimate(S,p,t,level)+slip(level,60);
      if (v > limit) { limit = v; suit = t; }
    }
    if (!bid) return suit;
    if (limit + help >= min) return min;
    return h.filter(c => !rk(c)).length >= 3 || pMeld(h,-1,true,false) >= 80 ? -2 : 0;
  }
  function pChoose(S,p,level) {
    const a = pLegal(S,p), t = S.trump;
    const L = a.filter((c,i) => !a.slice(0,i).includes((c+52)%104));
    if (L.length === 1) return L[0];
    const [w,top] = S.trick.length ? pBest(S) : [-1,-1];
    const rule = h => pQuick(h,t,p,w < 0 ? -1 : ps(S.trick[0][1]),top,w), quick = rule(a);
    if (level === 1) return careless(a,rule,lastCard(S,p,pBest));
    if (level === 2) return quick;
     
    const seen = new Set([...S.won.flat(),...S.trick.map(x => x[1]),...S.hand[p]]);
    const known = S.meld.map((m,q) => q === p ? S.hand[p] : m.cards.filter(c => !seen.has(c)));
    if (p%2 === S.taker%2 && S.sent[p]) for (const c of S.sent[p]) if (!seen.has(c) && !known[p^2].includes(c)) known[p^2].push(c);
    for (const c of known.flat()) seen.add(c);
    const pool = pDeck.filter(c => !seen.has(c)), others = [0,1,2,3].filter(q => q !== p).sort((x,y) => S.shown[y].length-S.shown[x].length);
    const sums = L.map(() => 0), team = S.taker%2;
    let need = S.high-S.points[team], left = 250;
    S.won.forEach((cards,q) => { for (const c of cards) { left -= counter(c); if (q%2 === team) need -= counter(c); } });
    let count = 0;
    for (let k = 0; k < 72 && count < 16; k++) {
      shuffle(pool);
      const h = known.map(v => v.slice());
      let end = pool.length;
      for (const q of others) for (let j = end-1; j >= 0 && h[q].length < S.hand[q].length; j--) {
        const c = pool[j]; if (S.shown[q].includes(ps(c))) continue;
        h[q].push(c); pool[j] = pool[--end]; pool[end] = c;
      }
      if (end) continue;
      count++;
      for (let i = 0; i < L.length; i++) {
        const points = pRoll(h.map(v => v.slice()),t,p,S.trick,L[i]);
        const made = (team === p%2 ? points : left-points) >= need;
        sums[i] += points + (made === (team === p%2) ? S.high : 0);
      }
    }
    const best = Math.max(...sums);
    return sums[L.indexOf(quick)] === best ? quick : L[sums.indexOf(best)];
  }
  const pinochle = { ...game('pinochle'), suit:ps, rank:pr, suits:pSuits, meld:pMeld, bid:pBid, name:pName, pass:pPass,
    begin:pBegin, legal:pLegal, winner:S => pBest(S)[0], play:pPlay, score:pScore, match:pMatch, chooseBid:pCall, choose:pChoose,
    choosePass:(S,p,l) => l === 1 ? shuffle(pSend(S.hand[p],S.trump,p === S.taker,S.o.extra,6)).slice(0,4) : pSend(S.hand[p],S.trump,p === S.taker,S.o.extra) };

   
  const right = (p) => (p + 3) % 4;
  function saDeal(S, pack) {
    S.stock = pack ? pack.slice() : shuffle(short.slice());
    packet(S, 3); packet(S, 2);
    return Object.assign(S, { phase:'trump', turn:right(S.dealer), up:S.stock.shift(), round:1, stage:'buy', queue:[],
      auction:[], taker:-1, trump:-1, factor:1, locked:false, calls:[], announced:[0,0], belote:[0,0], owner:-1,
      known:{}, played:[[],[],[],[]], projects:[], declared:[], best:0 });
  }
  function saOptions(S) {
    if (S.stage === 'suit') return suits.filter((s) => s !== su(S.up));
    if (S.stage === 'raise') {
      const b = ['','double','three','four','coffee'][S.factor];
      return S.trump !== 4 && S.factor % 2 ? [b,b+'Lock','pass'] : [b,'pass'];
    }
    if (S.stage === 'sun') return ['sun','pass'];
    const late = S.turn === S.dealer || right(S.turn) === S.dealer;
    return late && (S.round === 1 || S.o.ashkal) ? ['hokom','sun','ashkal','pass'] : ['hokom','sun','pass'];
  }
  function saTake(S, b, totals = [0,0]) {
    if (S.phase !== 'trump' || !saOptions(S).includes(b)) throw Error('Invalid Baloot bid');
    const p = S.turn, first = right(S.dealer), order = [first,S.dealer ^ 2,(S.dealer+1)%4,S.dealer];
    const i = (first - p + 4) % 4;
    S.auction.push([p,b,S.round,S.stage]);
    if (S.stage === 'raise') {
      if (b === 'pass') {
        if (S.queue.length) { S.turn = S.queue.shift(); return; }
      } else {
        if (S.factor === 1) S.doubler = p;
        S.factor++; S.locked = b.endsWith('Lock'); S.queue = [];
        if (S.trump !== 4 && S.factor < 5) { S.turn = S.factor === 3 ? S.doubler : S.taker; return; }
      }
      return startPlay(S);
    }
    if (S.stage === 'suit') S.trump = b;
    else {
      if (S.stage === 'buy' && b === 'pass') {
        S.turn = right(p);
        if (p === S.dealer && ++S.round === 3) Object.assign(S, start('baloot',first,S.o,S.handNo));
        return;
      }
       
      if (b !== 'pass') {
        S.taker = b === 'ashkal' ? p ^ 2 : p;
        S.trump = b === 'hokom' ? (S.round === 1 ? su(S.up) : -1) : 4;
        S.queue = b === 'hokom' ? order.slice(i+1) : [];
        if (S.round === 1) S.queue.push(...order.slice(0,i).reverse());
      }
      if (S.queue.length) { S.stage = 'sun'; S.turn = S.queue.shift(); return; }
      if (S.trump < 0) { S.stage = 'suit'; S.turn = S.taker; return; }
    }
    S.hand[S.taker].push(S.up); S.known[S.up] = S.taker; packet(S,3);
    if (S.o.double && (S.trump !== 4 || (totals[0]-100)*(totals[1]-100) < 0)) {
      S.stage = 'raise'; S.turn = right(S.taker); S.queue = [S.turn ^ 2];
    } else startPlay(S);
  }
  function saLegal(S, p) {
    const h = S.hand[p], t = S.trump;
    if (!S.trick.length) {
      if (!S.locked) return h;
      const plain = h.filter((c) => su(c) !== t);
      return plain.length ? plain : h;
    }
    const led = su(S.trick[0][1]), same = h.filter((c) => su(c) === led);
    if (led !== t && same.length) return same;
    if (t === 4) return h;
    const [w,b] = bestCard(S), mate = w === (p ^ 2);
    if (mate && (led === t || S.trick.length === 3 || !rk(b) || S.ekka)) return same.length ? same : h;
    const over = h.filter((c) => su(c) === t && beats(S,c,b));
    return over.length ? over : same.length ? same : h;
  }
   
  function saProjects(h, t) {
    const list = [], sun = t === 4;
    for (const r of [0,12,11,10,9]) {
      const cards = suits.map((s) => 13*s+r);
      if (cards.every((c) => h.includes(c))) list.push({cards, type:sun && !r ? 400 : 100, square:true, rank:r});
    }
    for (const s of suits) for (let hi = 13; hi >= 8; hi--) {
      const cards = [];
      for (let r = hi; r >= 6 && cards.length < 5; r--) {
        const c = 13*s + r%13;
        if (!h.includes(c)) break;
        cards.push(c);
        if (cards.length >= 3) list.push({cards:cards.slice(),type:[,,,20,50,100][cards.length],rank:hi%13});
      }
    }
    for (const a of list) {
      a.pts = a.type === 400 ? 40 : a.type / (sun ? 5 : 10);
      a.key = a.type * 100 + (a.square ? 20 : 0) + (a.rank || 13);
    }
    list.sort((a,b) => b.key-a.key);
    const second = list.find((a) => !a.cards.some((c) => list[0].cards.includes(c)));
    return second ? [list[0],second] : list.slice(0,1);
  }
  function saOffer(S,p) {
    const a = saProjects(S.hand[p],S.trump)[0];
    return a && a.type >= Math.floor(S.best/100) ? a : null;
  }
  function saDeclare(S,p,c) {
    const team = p%2, t = S.trump, h = S.hand[p];
    S.calls = [];
    if (!S.tricks) {
      const list = saProjects(h,t), a = list[0];
      S.projects[p] = list;
      if (a && S.choice !== false && a.type >= Math.floor(S.best/100)) {
        S.declared[p] = a.type; S.calls.push([p,'project',a.type]);
        if (a.key > S.best) { S.best = a.key; S.owner = team; S.bestSeat = p; }
      }
      delete S.choice;
      if (t !== 4 && pair(h,t)) S.pairSeat = p;
    }
    if (S.tricks === 1 && team === S.owner) for (const a of S.projects[p]) {
      S.calls.push([p,'show',a]); S.announced[team] += a.pts;
      for (const x of a.cards) S.known[x] = p;
      if (p !== S.pairSeat) continue;
      const both = pair(a.cards,t);
      if (a.type === 100 && (both || a.square && a.rank >= 11)) S.pairSeat = -1;
      else if (both) S.belote[team] = 2;
    }
    if (S.pairSeat === p && !S.belote[team] && su(c) === t && rk(c) >= 11 && !pair(h,t)) {
      S.belote[team] = 2; S.calls.push([p,'baloot']);
    }
    if (!S.trick.length) {
      S.ekka = t !== 4 && su(c) !== t && rk(c) !== 0 && order[0].slice(strength(S,c)+1).every((r) => S.won.some((a) => a.includes(13*su(c)+r)));
      if (S.ekka) S.calls.push([p,'ekka']);
    }
    S.played[p].push(c);
  }
  function saScore(S) {
    const t = S.taker%2, f = S.factor, sun = S.trump === 4, count = t ^ (f%2), base = sun ? 26 : 16;
    const raw = [0,0], cards = [0,0], extra = [0,0], bonus = S.announced.slice(), belote = S.belote.slice();
    S.won.forEach((h,p) => { for (const c of h) raw[p%2] += points(S,c); });
    raw[S.lead%2] += 10;
    const n = raw[count], digit = n%10;
    cards[count] = sun && digit === 5 ? n/5 : Math.floor((n+4)/10)*(sun ? 2 : 1);
    cards[1-count] = base - cards[count];
    const sweep = [0,1].findIndex((i) => S.taken[i]+S.taken[i+2] === 8);
    if (sweep >= 0) { bonus[1-sweep] = belote[1-sweep] = 0; extra[sweep] = sun ? 18 : 9; }
    const total = [0,1].map((i) => cards[i]+bonus[i]+belote[i]+extra[i]);
    const tie = sun ? digit === 0 || digit === 5 : digit === 1;
    const w = sweep >= 0 ? sweep : total[0] !== total[1] ? +(total[1] > total[0]) : tie ? t :
      digit > 0 && digit <= 5 ? count : 1-count;
    const split = f === 1 && w === t, pts = split ? total.slice() : [0,0];
    if (!split && f < 5) pts[w] = (base + extra[w])*f + (bonus[0]+bonus[1])*Math.min(f,2) + belote[0]+belote[1];
    return {raw,cards,bonus,belote,extra,total,pts,sweep,w,failed:w !== t};
  }
   
  function saCount(h,t) {
    let v = 0;
    for (const c of h) {
      const r = rk(c);
      if (su(c) === t) v += 2 + (r === 10 ? 6 : r === 8 ? 4 : !r ? 2 : 0);
      else if (!r) v += 4;
      else if (r === 9) v += h.includes(su(c)*13) ? 3 : 1;
    }
    return v;
  }
  function saBid(S,p,level,totals = [0,0]) {
    const a = saOptions(S), h = S.hand[p], hard = level === 3;
    const count = (h,t) => saCount(h,t) + slip(level,3) + (hard ? saProjects(h,t).reduce((n,x) => n+x.pts*(t === 4 ? .5 : 1),0) + (t !== 4 && pair(h,t) ? 2 : 0) : 0);
    if (S.stage === 'raise') {
      if (!hard) return 'pass';
      const n = count(h,S.trump), tr = h.filter((c) => su(c) === S.trump).length;
      if (n < (S.trump === 4 ? 15 : [0,18,23,25,27][S.factor]) && !(S.factor === 4 && totals[1-p%2] >= 136)) return 'pass';
      return a.length === 3 && tr < 3 ? a[1] : a[0];
    }
    const cards = h.concat(S.up), up = su(S.up);
    const choices = S.stage === 'suit' ? a : S.round === 1 ? [up] : suits.filter((s) => s !== up);
    const value = suits.map((s) => count(cards,s)), best = choices.reduce((x,y) => value[x] >= value[y] ? x : y);
    if (S.stage === 'suit') return best;
    if (S.stage === 'sun' && p%2 === S.taker%2) return 'pass';
    const sun = count(cards,4) - (hard ? 10 : 7);
    const hokom = S.stage === 'sun' ? -Infinity : value[best] - (hard ? 14 : 10);
    if (Math.max(sun,hokom) < 0) return 'pass';
    if (hokom > sun) return 'hokom';
    return hard && a.includes('ashkal') && count(h,4) >= 9 && rk(S.up) !== 0 && !saProjects(cards,4).length ? 'ashkal' : 'sun';
  }
   
  function saRoll(S,hand,p,c) {
    const D = {hand:hand.map((a) => a.slice()),trump:S.trump,locked:S.locked,trick:S.trick.slice(),ekka:S.trick.length && S.ekka};
    let q = p, margin = 0;
    for (let i = S.tricks; i < 8; i++) {
      let n = i === 7 ? 10 : 0;
      for (const x of D.trick) n += points(D,x[1]);
      while (D.trick.length < 4) {
        const x = c ?? jQuick(D,q,saLegal(D,q));
        c = null; D.hand[q].splice(D.hand[q].indexOf(x),1);
        D.trick.push([q,x]); n += points(D,x); q = right(q);
      }
      q = bestCard(D)[0]; margin += q%2 === p%2 ? n : -n;
      D.trick = []; D.ekka = false;
    }
    return margin;
  }
  function saChoose(S,p,level) {
    const L = saLegal(S,p);
    if (L.length === 1) return L[0];
    if (level === 1) return careless(L,(a) => jQuick(S,p,a),lastCard(S,p,bestCard));
    if (level === 2) return jQuick(S,p,L);
    const seen = new Set([...S.hand[p],...S.played.flat()]), pool = short.filter((c) => !seen.has(c));
    const seats = pool.map((c) => suits.filter((q) => q !== p && !S.shown[q].includes(su(c)) && (S.known[c] ?? q) === q));
    const ids = range(pool.length).sort((a,b) => seats[a].length-seats[b].length);
    const available = suits.map((q) => seats.filter((a) => a.includes(q)).length), sums = L.map(() => 0);
    let samples = 0;
    for (let k = 0; k < 96 && samples < 24; k++) {
      const hand = suits.map((q) => q === p ? S.hand[p] : []), left = available.slice(), need = S.hand.map((h) => h.length);
      let valid = true;
      for (const i of ids) {
        const a = shuffle(seats[i]), q = a.find((x) => left[x] === need[x] && need[x]) ?? a.find((x) => need[x]);
        if (q == null) { valid = false; break; }
        hand[q].push(pool[i]); need[q]--;
        for (const x of a) left[x]--;
      }
      if (!valid) continue;
      let weight = 1;
      for (const q of [S.taker,S.doubler]) if (q != null && q !== p) {
        const v = saCount(hand[q].concat(S.played[q]),S.trump);
        if (v < (S.trump === 4 ? 10 : 14)) weight *= .25;
      }
      samples++;
      for (let i = 0; i < L.length; i++) sums[i] += weight*saRoll(S,hand,p,L[i]);
    }
    return samples ? L[sums.indexOf(Math.max(...sums))] : jQuick(S,p,L);
  }
  const baloot = { ...game('baloot'), options:saOptions, take:saTake, legal:saLegal, chooseTrump:saBid, choose:saChoose,
    declarations:saProjects, offer:saOffer, score:saScore, strength, points,
    over:(S,totals) => S.factor === 5 || !S.o.target || Math.max(...totals) >= S.o.target && totals[0] !== totals[1] };
   
  const crDeck = pDeck.slice(0,24), crValue = c => [0,2,3,4,10,11][pr(c)];
  const crSeats = n => n === 2 ? [0,2] : n === 3 ? [0,1,3] : [0,1,2,3];
  const crMate = c => rk(c) === 11 ? c+1 : rk(c) === 12 ? c-1 : -1;
  const crPair = (h,c) => h.includes(crMate(c));
  function crDeal(S, pack = shuffle(crDeck.slice())) {
    const seats = crSeats(S.o.players), n = seats.length;
    if (!seats.includes(S.dealer)) S.dealer = seats.find(p => p > S.dealer) ?? 0;
    const i = seats.indexOf(S.dealer);
    const order = seats.slice(i+1).concat(seats.slice(0,i+1)), sides = n === 4 ? [0,1,0,1] : range(4).map(p => seats.indexOf(p));
    const next = range(4).map(p => seats[(seats.indexOf(p)+1)%n]), zeros = n === 3 ? [0,0,0] : [0,0];
    const stock = pack.slice();
    for (const p of order) S.hand[p] = stock.splice(0,n === 2 ? 8 : 12/n);
    return Object.assign(S,{seats,order,sides,next,stock,phase:'bid',turn:order[0],high:0,taker:-1,trump:-1,
      cards:zeros.slice(),bonus:zeros,known:[[],[],[],[]]});
  }
  function crLimit(h) {
    const pairs = h.filter(c => rk(c) === 12 && crPair(h,c)).length;
    return pairs >= 2 ? 6 : pairs ? 5 : 3;
  }
  function crBid(S,p,b) {
    if (S.phase !== 'bid' || p !== S.turn || !Number.isInteger(b) || b && (b <= S.high || b > crLimit(S.hand[p]))) throw Error('Invalid Cruce bid');
    S.bids[p] = b;
    if (b) { S.high = b; S.taker = p; }
    S.turn = S.next[p];
    if (p !== S.dealer && b !== 6) return;
    if (!S.high) { S.phase = 'redeal'; return; }
    if (S.seats.length > 2) for (const q of S.order) S.hand[q].push(...S.stock.splice(0,12/S.seats.length));
    S.phase = 'play'; S.turn = S.lead = S.taker;
  }
  const crLegal = (S,p) => S.stock.length ? S.hand[p] : pLegal(S,p);
  const crCall = (S,p,c) => !S.trick.length && S.hand[p].includes(c) && crPair(S.hand[p],c) ? S.trump < 0 || su(c) === S.trump ? 40 : 20 : 0;
  function crPlay(S,p,c) {
    if (S.phase !== 'play' || S.turn !== p || !crLegal(S,p).includes(c)) throw Error('Invalid Cruce play');
     
    if (!S.stock.length && S.trick.length) {
      const led = su(S.trick[0][1]), best = pBest(S)[1];
      if (su(c) !== led) {
        S.shown[p].push(...crDeck.filter(x => su(x) === led || (su(c) !== S.trump && su(x) === S.trump)));
      }
      if (su(c) === su(best) && pr(c) < pr(best)) S.shown[p].push(...crDeck.filter(x => su(x) === su(c) && pr(x) > pr(best)));
    }
    const call = crCall(S,p,c);
    if (call) S.known[p].push(crMate(c));
    return crStep(S,p,c,call);
  }
  function crStep(S,p,c,call) {
    if (S.trump < 0) S.trump = su(c);
    S.bonus[S.sides[p]] += call;
    S.hand[p].splice(S.hand[p].indexOf(c),1);
    S.trick.push([p,c]); S.turn = S.next[p];
    if (S.trick.length < S.seats.length) return -1;
    const w = pBest(S)[0];
    for (const [,x] of S.trick) {
      S.cards[S.sides[w]] += crValue(x);
      if (S.won) S.won[w].push(x);
    }
    S.last = S.trick; S.trick = []; S.turn = S.lead = w;
    if (S.stock.length) { S.hand[w].push(S.stock.shift()); S.hand[S.next[w]].push(S.stock.shift()); }
    if (S.taken) { S.taken[w]++; S.tricks++; if (!S.hand[w].length) S.phase = 'done'; }
    return w;
  }
  function crScore(S) {
    const raw = S.cards.map((v,i) => v+S.bonus[i]), pts = raw.map(v => Math.floor(v/33)), side = S.sides[S.taker];
    if (pts[side] < S.high) pts[side] = -S.high;
    return {raw,pts,side};
  }
  function crMatch(S,totals) {
    const a = totals.slice(0,S.cards.length).sort((a,b) => b-a);
    return a[0] >= S.o.target && a[0]-a[1] >= 2 ? totals.indexOf(a[0]) : -1;
  }
  function crOffer(S,p,level) {
    const h = S.hand[p], teams = S.seats.length === 4;
    if (teams && S.taker === (p^2)) return 0;
    const aces = h.filter(c => !rk(c)).length, pair = h.some(c => crPair(h,c));
    const strong = h.some(c => !rk(c) && h.includes(c+9));
    const value = (teams ? 1 : 0) + aces + Number(pair) + Number(strong);
    const support = pair || h.some(c => rk(c) === 9) || new Set(h.map(su)).size < 3;
    const bid = level < 3 ? Math.min(3,Math.round(value+slip(level,1))) : teams ? 1 + (aces || Number(support)) :
      Math.min(3,Number(aces > 0 || pair || strong)+Number(aces >= 2 || pair)+Number(pair && strong));
    return Math.min(bid,crLimit(h)) > S.high ? S.high+1 : 0;
  }
  function crQuick(S,p,L) {
    const h = S.hand[p], open = !S.trick.length, [w,top] = open ? [-1,-1] : pBest(S);
    let pick, best = -Infinity;
    for (const c of L) {
      const pair = crPair(h,c), t = su(c) === S.trump;
      let v;
      if (open) {
        v = (pair ? 50 : 0) + crValue(c);
        if (S.trump < 0) v += 9*h.filter(x => su(x) === su(c)).length;
      } else {
        const win = pBeats(c,top,S.trump), ours = S.sides[p] === S.sides[w];
        v = (win && !ours ? 25 : 0) + (ours || win ? 1 : -1)*crValue(c) - (pair ? 20 : 0) - (t ? 5 : 0);
      }
      if (v > best) { best = v; pick = c; }
    }
    return pick;
  }
  function crRoll(S,h,stock,p,c) {
    const X = {hand:h.map(a => a.slice()),stock:stock.slice(),cards:S.cards.slice(),bonus:S.bonus.slice(),
      seats:S.seats,next:S.next,sides:S.sides,trump:S.trump,trick:S.trick.slice(),taker:S.taker,high:S.high};
    for (;;) {
      crStep(X,p,c,crCall(X,p,c));
      p = X.turn;
      if (!X.hand[p].length) break;
      const a = crLegal(X,p); c = a.length === 1 ? a[0] : crQuick(X,p,a);
    }
    const {pts,raw} = crScore(X);
    return pts.map((v,i) => 33*v+raw[i]*.35);
  }
  function crChoose(S,p,level) {
    const L = crLegal(S,p);
    if (L.length === 1) return L[0];
    const quick = crQuick(S,p,L);
    if (level === 1) return careless(L,a => crQuick(S,p,a),lastCard(S,p,pBest,S.seats.length));
    if (level === 2) return quick;
    const seen = new Set([...S.won.flat(),...S.trick.map(x => x[1]),...S.hand[p]]);
    const known = S.known.map((a,q) => q === p ? S.hand[p] : a.filter(c => !seen.has(c)));
    for (const c of known.flat()) seen.add(c);
    const pool = crDeck.filter(c => !seen.has(c)), side = S.sides[p], sum = L.map(() => 0);
    const others = S.seats.filter(q => q !== p).sort((a,b) => S.shown[b].length-S.shown[a].length);
     
    let samples = 0;
    for (let k = 0; k < 96 && samples < 20; k++) {
      shuffle(pool);
      const h = known.map(a => a.slice());
      let end = pool.length;
      for (const q of others) for (let j = end-1; j >= 0 && h[q].length < S.hand[q].length; j--) {
        const c = pool[j]; if (S.shown[q].includes(c)) continue;
        h[q].push(c); pool[j] = pool[--end]; pool[end] = c;
      }
      if (end !== S.stock.length) continue;
      samples++;
      const stock = pool.slice(0,end);
      for (let i = 0; i < L.length; i++) {
        const score = crRoll(S,h,stock,p,L[i]);
        sum[i] += score[side]*score.length-score.reduce((a,b) => a+b);
      }
    }
    const best = Math.max(...sum);
    return sum[L.indexOf(quick)] === best ? quick : L[sum.indexOf(best)];
  }
  const cruce = { ...game('cruce'), seats:crSeats, value:crValue, limit:crLimit, bid:crBid, legal:crLegal, call:crCall,
    play:crPlay, score:crScore, match:crMatch, chooseBid:crOffer, choose:crChoose };

   
  const ptRanks = [9,0,1,2,3,4,8,,,,6,5,7], ptDeck = full.filter(c => ptRanks[rk(c)] != null);
  const ptRank = c => ptRanks[rk(c)], ptValue = c => [0,0,0,0,0,2,3,4,10,11][ptRank(c)];
  const ptBeats = (c,b,t) => su(c) === su(b) ? ptRank(c) > ptRank(b) : su(c) === t;
  const ptBest = S => S.trick.reduce((a,b) => ptBeats(b[1],a[1],S.trump) ? b : a);
  function ptDeal(S,d = shuffle(ptDeck.slice())) {
    for (let i=0; i<4; i++) S.hand[(S.dealer + (S.o.top ? 4-i : i+1))%4] = d.slice(i*10,i*10+10);
    S.up = d[S.o.top ? 0 : 39]; S.trump = su(S.up); startPlay(S); return S;
  }
  function ptScore(S,carry = 0) {
    const tricks = [0,0], cards = [0,0], pts = [0,0];
    S.won.forEach((h,p) => { tricks[p%2] += h.length/4; for (const c of h) cards[p%2] += ptValue(c); });
     
    const portugal = S.o?.portugal;
    if (portugal) carry = 0;
    const side = cards.findIndex(n => n > 60);
    if (side >= 0) pts[side] = (tricks[side] === 10 ? 4 : cards[side] >= 91 ? 2 : 1) + carry;
    return { tricks, cards, pts, side, carry:side < 0 && !portugal ? carry+1 : 0 };
  }
   
  function ptQuick(h,t,p,led,top,w,live) {
    let high = -Infinity, best, follow = false;
    for (const c of h) {
      const s = su(c), r = ptRank(c), trump = s === t;
      if (s === led && !follow) { high = -Infinity; follow = true; }
      if (follow && s !== led) continue;
      const cost = r + (trump ? 10 : 0);
      let v;
      if (led < 0) {
        const master = live && !(live[s] >> (r+1)), draw = trump && live && live[4] > 1;
        v = master && (r >= 8 || draw) ? 30+r : r === 9 ? 20-cost : -cost;
      } else if (w === (p^2)) v = ptValue(c) - (trump ? 12 : 0);
      else v = ptBeats(c,top,t) ? 30-cost : -cost;
      if (v > high) { high = v; best = c; }
    }
    return best;
  }
  function ptRoll(S,h,p,first,remaining) {
    const t = S.trump, live = remaining.slice(), hand = h.map(a => a.slice());
    let q = p, n = 0, led, top, w, points = 0, gain = 0;
    for (const [seat,c] of S.trick) {
      if (!n++) led = su(c);
      if (n === 1 || ptBeats(c,top,t)) { top = c; w = seat; }
      points += ptValue(c);
    }
    while (hand[q].length) {
      const a = hand[q], c = first ?? ptQuick(a,t,q,n ? led : -1,top,w,live);
      first = null; a.splice(a.indexOf(c),1);
      live[su(c)] &= ~(1 << ptRank(c)); if (su(c) === t) live[4]--;
      if (!n++) led = su(c);
      if (n === 1 || ptBeats(c,top,t)) { top = c; w = q; }
      points += ptValue(c);
      if (n < 4) q = right(q);
      else {
        if (w%2 === p%2) gain += points;
        n = points = 0; q = w;
      }
    }
    return gain;
  }
  function ptChoose(S,p,level) {
    const L = legal(S,p);
    if (L.length === 1) return L[0];
    if (level < 3) {
      const [w,top] = S.trick.length ? ptBest(S) : [-1,-1];
      const rule = h => ptQuick(h,S.trump,p,S.trick.length ? su(S.trick[0][1]) : -1,top,w);
      return level === 2 ? rule(L) : careless(L,rule,lastCard(S,p,ptBest));
    }
     
    const live = [1023,1023,1023,1023,10], seen = new Set(S.hand[p]);
    for (const c of [...S.won.flat(),...S.trick.map(x => x[1])]) {
      seen.add(c); live[su(c)] &= ~(1 << ptRank(c)); if (su(c) === S.trump) live[4]--;
    }
    const others = suits.filter(q => q !== p), h = suits.map(q => q === p ? S.hand[p] : []);
    const pool = ptDeck.filter(c => !seen.has(c)).map(c => [c,others.filter(q =>
      (c !== S.up || q === S.dealer) && !S.shown[q].includes(su(c)))]).sort((a,b) => a[1].length-b[1].length);
     
    const available = suits.map(q => pool.filter(([,a]) => a.includes(q)).length), sums = L.map(() => 0);
    for (let k=0; k<(level===4?80:24); k++) {
      const left = available.slice(), need = S.hand.map(a => a.length);
      for (const q of others) h[q].length = 0;
      for (const [c,seats] of pool) {
        let q = seats.find(x => left[x] === need[x]);
        if (q == null) {
          let r = rand()*seats.reduce((n,x) => n+need[x],0);
          q = seats.find(x => (r -= need[x]) < 0);
        }
        h[q].push(c); need[q]--;
        for (const x of seats) left[x]--;
      }
      for (let i=0; i<L.length; i++) sums[i] += ptRoll(S,h,p,L[i],live);
    }
    return L[sums.indexOf(Math.max(...sums))];
  }
  const sueca = { ...game('sueca'), score:ptScore, rank:ptRank, value:ptValue, choose:ptChoose,
    over:(S,totals) => Math.max(...totals) >= 4 };
   
  function bids(S,p) {
    if (GAMES[S.g].exact && (!S.o.hook || S.size < S.o.hook)) return range(S.size+1);
    const hook=S.size-S.bids.reduce((n,b)=>n+Math.max(0,b),0);
    return range(S.size+1).filter(n=>p!==S.dealer || n!==hook);
  }
   
  function predict(S,p,l) {
    const allowed=bids(S,p), up=bits(S.up < 0 ? [] : [S.up]);
    const guess=(own,easy)=>{
      let v=0;
      for (const s of suits) for (let m=own[s];m;m&=m-1) {
        const n=lo(m), trump=s===S.trump, above=13-n-count((own[s]|up[s])&(-2<<n));
        v+=easy ? +(n>11 || trump && n>7) : trump ? Math.max(.22,1-above*.095) : Math.max(0,.84-above*.29)*(S.size<4?.55:1);
      }
      return v;
    };
    const near=(a,v)=>a.reduce((x,y)=>Math.abs(x-v)<=Math.abs(y-v)?x:y), own=near(allowed,guess(bits(S.hand[p]),l===1)+slip(l,1.2));
    if (l<3) return own;
     
     
    const tries=GAMES[S.g].exact ? allowed : allowed.filter(b=>Math.abs(b-own)<2);
    const deal=unseen(S,p), T=tableOf(S,p), sums=tries.map(()=>0);
    for (let k=0;k<24;k++) {
      const H=deal();
      tries.forEach((b,i)=>{
        const D={...S,bids:S.bids.slice()}; D.bids[p]=b;
        for (let q=(p+1)%4;D.bids[q]<0;q=(q+1)%4) D.bids[q]=near(bids(D,q),guess(H[q]));
        sums[i]+=worth(D,p,playOut({...T,bids:D.bids},H,firstLead(D),-1));
      });
    }
    return tries[sums.indexOf(Math.max(...sums))];
  }
  function exactGame(id) {
    function daily(date, handNo) {
      let seed = Date.parse(date)/86400000 + 7919*handNo + (id === 'plump' ? 31 : id === 'tarneeb' ? 59 : 47);
      const deck = range(52);
      for (let i=51; i>0; i--) {
        seed = (Math.imul(seed,1664525)+1013904223) >>> 0;
        const j = Math.floor(seed*(i+1)/4294967296);
        [deck[i],deck[j]] = [deck[j],deck[i]];
      }
      return deck;
    }
    return { ...game(id), chooseBid:predict, bids, daily };
  }
  const whist=game('whist'), ohhell={...game('ohhell'),chooseBid:predict,bids};
   
   
  const penalty = [4,5,6,7,8,9], costs = [50,30,60,100,320,180], targets = [13,13,8,4,1,2];
  const trCost = (k,c) => k === 5 ? su(c) === 1 : k === 6 ? rk(c) === 10 || rk(c) === 12 : k === 7 ? rk(c) === 11 : k === 8 && c === 25;
  const trBest = S => S.trick.reduce((a,b) => (su(b[1]) === su(a[1]) ? pw(b[1]) > pw(a[1]) : su(b[1]) === S.trump) ? b : a);
  const trNext = (S,p) => S.buried && p===3 ? 1 : right(p);
  const nextDealer = S => trNext(S,S.dealer);
  function bury(S,cards) {
    const h=S.hand[S.turn];
    if (S.phase!=='bury' || cards.length!==4 || new Set(cards).size!==4 || cards.some(c=>!h.includes(c)))
      throw Error('Choose four distinct cards');
    S.kitty=cards.slice(); S.hand[S.turn]=h.filter(c=>!cards.includes(c)); S.phase='name';
  }
  function buryChoice(S) {
    const h=S.hand[S.turn];
    const lengths=suits.map(s=>h.filter(c=>su(c)===s).length);
    const trump=lengths.indexOf(Math.max(...lengths));
    const keep=c=>pw(c)+lengths[su(c)]*.6+10*(su(c)===trump)+8*(pw(c)>=13);
    return h.slice().sort((a,b)=>keep(a)-keep(b)).slice(0,4);
  }
  function trStart(g,dealer,o={},handNo=0,sheet=[],pack=shuffle(full.slice())) {
    const king = g === 'king', mode = o.mode || 0, hand = [[],[],[],[]];
    const buried=!king && mode===3;
    if (buried && dealer===2) dealer=1;
    let seat=dealer;
    for (const c of buried ? pack.slice(4) : pack) {
      seat=trNext({buried},seat); hand[seat].push(c);
    }
    const turn = king && !handNo ? hand.findIndex(h => h.includes(40)) : trNext({buried},dealer);
    const S = {g,dealer,handNo,o:{deals:king ? 20 : 5,...o},hand,turn,lead:turn,taker:king ? turn : -1,
      phase:king ? 'select' : 'bid', trump:-1, kind:-1, broken:false, dummy:-1, teams:mode === 1, fixed:mode === 2,
      bids:[-1,-1,-1,-1],taken:[0,0,0,0],pts:[0,0,0,0],won:[[],[],[],[]],shown:[[],[],[],[]],
      trick:[],last:[],tricks:0,left:[13,13,13,13],king:-1};
    if (buried) {
      S.buried=true; S.kitty=pack.slice(0,4); S.bids[2]=0;
    }
    if (king) {
      const short = S.o.deals === 10, first = sheet[0]?.p ?? turn;
      S.open = penalty.map(() => short ? 1 : 2);
      S.quota = suits.map(q => [short ? ((first-q+4)%4 < 2 ? 2 : 1) : 3,short ? 1 : 2]);
      for (const {p,k} of sheet) { S.quota[p][+(k<4)]--; if (k >= 4) S.open[k-4]--; }
    }
    return S;
  }
  function trOptions(S) {
    if (S.phase === 'bid') {
      if (S.fixed) return range(13).map(x => x+1);
      const min = Math.max(S.teams || S.buried ? 8 : 5,1+Math.max(...S.bids));
      return [...range((S.buried?17:14)-min).map(x => min+x),0];
    }
    if (S.phase === 'check') return [0,1];
    if (S.phase === 'select') {
      const [bad,good] = S.quota[S.turn];
      return [...(good ? suits : []),...(bad ? penalty.filter(k => S.open[k-4]) : [])];
    }
    return suits;
  }
  function trCheck(S,p) {
    if (S.kind < 4) return S.hand[p].every(c => pw(c)<10);
    const h = S.hand[p].filter(c => su(c) === 1);
    return S.kind === 8 && h.length && h.every(c => c === 25 || c === 13) && (p !== S.taker || h.length === 1);
  }
  function trBegin(S,k) {
    S.kind = k; S.trump = k < 4 ? k : -1; S.phase = 'play'; S.lead = S.turn = S.fixed ? right(S.dealer) : S.taker;
    if (S.teams) S.dummy = S.taker ^ 2;
    if (S.g === 'king') {
      S.remaining = targets[k-4] || 13;
      S.checks = suits.map(i => (S.taker+4-i)%4).filter(p => trCheck(S,p));
      if (S.checks.length) { S.phase = 'check'; S.turn = S.checks.shift(); }
    }
  }
  function trTake(S,b) {
    if (!trOptions(S).includes(b)) throw Error('Invalid choice');
    if (S.phase === 'check') {
      if (b) {
        S.hand = [[],[],[],[]]; shuffle(full.slice()).forEach((c,i) => S.hand[(S.taker+52-i)%4].push(c));
        S.phase = S.kind === 8 ? 'select' : 'name'; S.turn = S.taker; S.kind = S.trump = -1;
        delete S.remaining;
      } else if (S.checks.length) S.turn = S.checks.shift();
      else { S.turn = S.taker; S.phase = 'play'; }
      return;
    }
    if (S.phase !== 'bid') return trBegin(S,b);
    (S.auction || (S.auction = [])).push([S.turn,b]);
    S.bids[S.turn] = b; S.turn = trNext(S,S.turn);
    if (S.bids.includes(-1)) return;
    if (S.fixed) return trBegin(S,0);
    const high = Math.max(...S.bids);
    S.turn = S.taker = high ? S.bids.indexOf(high) : S.teams ? S.dealer : nextDealer(S);
    if (!high) S.bids[S.turn] = S.buried ? 8 : S.teams ? 7 : 4;
    if (S.buried) {
      S.hand[S.taker].push(...S.kitty); S.kitty=[]; S.phase='bury'; return;
    }
    S.phase = 'name';
  }
  function trChoices(S,p,attempt) {
     
    const requireCards = (cards,key,card) => {
      if (attempt === undefined) return cards;
      if (cards.includes(attempt)) return null;
      if (key === 'beat' && su(attempt) !== su(card)) return {key:'follow'};
      if (key === 'overcut' && su(attempt) !== S.trump) return {key:'cut'};
      return card === undefined ? {key} : {key,card};
    };
    const h = S.hand[p], k = S.kind, t = S.trump, heart = k === 5 || k === 8;
    if (!S.trick.length) {
      if (S.broken || (!heart && t < 0)) return h;
      const other = h.filter(c => su(c) !== (heart ? 1 : t));
      if (k === 8 && other.every(c => S.left[su(c)] === other.filter(x => su(x) === su(c)).length)) return h;
      if (other.length) return requireCards(other,'ban');
      return k === 5 ? [h.reduce((a,b) => pw(a)>pw(b) ? a : b)] : h;
    }
    const led = su(S.trick[0][1]), same = h.filter(c => su(c) === led), top = trBest(S)[1];
    if (same.length) {
      if (k === 6 || k === 7) {
        const forced = same.filter(c => trCost(k,c) && pw(c)<pw(top));
        if (forced.length) return forced;
      }
      if ((S.g === 'batak' && S.o.raise !== false || led === t) && su(top) === led) {
        const over = same.filter(c => pw(c)>pw(top)); if (over.length) return requireCards(over,'beat',top);
      }
      return requireCards(same,'follow');
    }
    if (t >= 0) {
      const tr = h.filter(c => su(c) === t);
      if (S.g === 'batak' && su(top) === t) {
        const over = tr.filter(c => pw(c)>pw(top)); if (over.length) return requireCards(over,'overcut',top);
      }
      return tr.length ? requireCards(tr,'cut') : h;
    }
    const forced = h.filter(c => trCost(k,c));
    if (forced.length) return forced;
    const hearts = k === 8 && h.filter(c => su(c) === 1);
    return hearts.length ? hearts : h;
  }
  const trLegal = (S,p) => trChoices(S,p);
  function trReason(S,p,c) {
    const answer=trChoices(S,p,c);
    return Array.isArray(answer) ? null : answer;
  }
  function trDecision(S) {
    const p=S.fixed ? 0 : S.taker, bid=S.bids[p], made=trTaken(S,p);
    const won=made>=bid, result={p,bid,made,won}, all=S.buried ? 16 : 13;
     
    let number=S.tricks, at=made;
    for (const {trick,winner} of (S.review || []).slice().reverse()) {
      const ours=winner===p || S.teams && winner===(p^2);
      if (won ? ours && at===bid : !ours && at+all-number===bid-1)
        return {...result,number,at,trick,winner};
      if (ours) at--;
      number--;
    }
    return result;
  }
  function trPlay(S,p,c) {
    const s = su(c), k = S.kind, led = S.trick.length ? su(S.trick[0][1]) : s;
    if (S.won && s !== led) {
      if (!S.shown[p].includes(led)) S.shown[p].push(led);
      const forced = k < 4 ? k : k === 5 || k === 8 ? 1 : -1;
      if (forced >= 0 && s !== forced && !S.shown[p].includes(forced)) S.shown[p].push(forced);
    }
    S.hand[p].splice(S.hand[p].indexOf(c),1); S.left[s]--;
    if (s === S.trump || ((k === 5 || k === 8) && s === 1)) S.broken = true;
    S.trick.push([p,c]);
    if (S.trick.length < (S.buried?3:4)) { S.turn = trNext(S,p); return -1; }
    const w = trBest(S)[0];
    S.turn = S.lead = w; S.tricks++; S.taken[w]++;
    if (S.won) for (const [,x] of S.trick) S.won[w].push(x);
    if (S.g === 'king') {
      if (k < 4) {
        S.pts[w] += 50;
        if (S.taken[w] === 10) { S.king = w; S.phase = 'done'; S.pts.fill(0); }
      } else {
        const n = k === 4 ? 1 : k === 9 ? +(S.tricks >= 12) : S.trick.reduce((a,b) => a+trCost(k,b[1]),0);
        S.pts[w] -= costs[k-4]*n;
        if (!(S.remaining -= n)) S.phase = 'done';
      }
    }
    S.last = S.trick; S.trick = [];
    if (S.tricks === (S.buried?16:13)) S.phase = 'done';
    return w;
  }
  const trTaken = (S,p) => S.taken[p]+(S.teams ? S.taken[p^2] : 0);
  function trScore(S) {
    if (S.g === 'king') return {pts:S.pts.slice()};
    return {pts:suits.map(p => {
      if (S.buried && p===2) return 0;
      const b = S.bids[S.fixed ? p : S.taker], n = trTaken(S,p);
      return S.fixed || p === S.taker || (S.teams && p === S.dummy) ? n >= b ? b : -b : n || -b;
    })};
  }
  const trOver = S => S.king >= 0 || S.handNo+1 >= S.o.deals;
  const trOut = (S,totals) => totals.map((v,p) => S.king >= 0 ? S.king === p : S.g === 'king' ? v >= 0 : S.buried ? p!==2 && v===Math.max(totals[0],totals[1],totals[3]) : v === Math.max(...totals));
  function trQuick(S,p,L) {
    if (L.length === 1) return L[0];
    const top = S.trick.length && trBest(S), mate = top && S.teams && top[0] === (p^2);
    let best, high = -Infinity;
    for (const c of L) {
      const n = pw(c), tr = su(c) === S.trump, bad = trCost(S.kind,c);
      const wins = top && (su(c) === su(top[1]) ? n>pw(top[1]) : tr);
      let v;
      if (S.trump >= 0) v = !top ? n-14*tr : 32*(wins && !mate)-n-14*tr;
      else if (S.kind === 9 && S.tricks < 10) v = n;
      else if (!top) v = -n-20*bad;
      else if (!wins) v = 50+n+20*bad;
      else v = (S.trick.length === 3 ? n : -n)-20*bad;
      if (v>high) { high = v; best = c; }
    }
    return best;
  }
   
   
  function trSample(S,p) {
    const known = [p,S.dummy,p === S.dummy ? S.taker : -1], hidden = suits.filter(q => !known.includes(q));
    const seen = new Set([...S.won.flat(),...S.trick.map(x => x[1])]);
    for (const q of known) if (q >= 0) for (const c of S.hand[q]) seen.add(c);
     
    if (S.buried && p===S.taker) for (const c of S.kitty) seen.add(c);
    const pool = full.filter(c => !seen.has(c)), seats = pool.map(c => hidden.filter(q => !S.shown[q].includes(su(c))));
    const ids = range(pool.length).sort((a,b) => seats[a].length-seats[b].length);
    const available = suits.map(q => seats.filter(a => a.includes(q)).length);
    return () => {
      const h = S.hand.map((a,q) => known.includes(q) ? a : []), need = S.hand.map(a => a.length), left = available.slice();
      if (S.buried && p!==S.taker) need[2]=4;
      for (const i of ids) {
        const a = shuffle(seats[i]), q = a.find(x => left[x] === need[x]) ?? a.find(x => need[x]);
        h[q].push(pool[i]); need[q]--;
        for (const x of a) left[x]--;
      }
      return h;
    };
  }
  const trCosts = range(10).map(k => full.map(c => +trCost(k,c)));
  const trEnd = {taken:[],pts:[],king:-1}, trHands = [[],[],[],[]], trLeft = [];
   
 
  function trRoll(S,hand,p,k,c = -1) {
    const H = trHands, {teams} = S, t = k<4 ? k : -1, batak = S.g === 'batak', heart = k === 5 || k === 8, cost = trCosts[k];
    const D = trEnd, {taken,pts} = D, left = trLeft;
    for (let q=0;q<4;q++) { refill(H[q],hand[q]); taken[q] = S.taken[q]; left[q] = S.left[q]; pts[q] = S.pts[q]; }
    D.g = S.g; D.buried=S.buried; D.teams = teams; D.king = -1;
    let remaining = S.remaining ?? targets[k-4], tricks = S.tricks, broken = S.broken, n = 0, led = -1, ts = -1, tn = 0, w = -1, bad = 0;
    const add = (q,x) => {
      const s = SU[x], v = PW[x];
      if (!n) led = s;
      if (!n || (s === ts ? v>tn : s === t)) { ts = s; tn = v; w = q; }
      n++; bad += cost[x];
    };
    for (const [q,x] of S.trick) add(q,x);
    for (let q = p, x = c; ; x = -1) {
      const h = H[q];
      if (x<0) {
        let high = -Infinity, ban = n || broken ? -1 : heart ? 1 : t;
        if (k === 8 && ban>=0) { const own = [0,0,0,0]; for (const y of h) own[SU[y]]++; if ([0,2,3].every(s => !own[s] || own[s] === left[s])) ban = -1; }
        const mate = n && teams && w === (q^2);
         
        for (const y of h) {
          const s = SU[y], m = PW[y], tr = s === t, b = cost[y], wins = n && (s === ts ? m>tn : tr);
          const z = !n ? +(s !== ban) : s === led ? 3 + +(k === 6 || k === 7 ? b && m<tn : (batak && S.o.raise !== false || led === t) && ts === led && m>tn) :
            t>=0 ? tr ? 1 + +(batak && ts === t && m>tn) : 0 : b ? 2 : +(k === 8 && s === 1);
          const v = 1000*z + (t>=0 ? !n ? m-14*tr : 32*(wins && !mate)-m-14*tr : k === 9 && tricks<10 || !z && k === 5 && !n ? m :
            !n ? -m-20*b : !wins ? 50+m+20*b : (n === 3 ? m : -m)-20*b);
          if (v>high) { high = v; x = y; }
        }
      }
      for (let i = h.indexOf(x)+1; i<h.length; i++) h[i-1] = h[i];
      h.pop(); left[SU[x]]--; add(q,x);
      if (SU[x] === t || heart && SU[x] === 1) broken = true;
      if (n<(S.buried?3:4)) { q = trNext(S,q); continue; }
      q = w; tricks++; taken[w]++; n = 0;
      if (!batak) {
        if (k<4) { pts[w] += 50; if (taken[w] === 10) { D.king = w; pts.fill(0); return D; } }
        else {
          const m = k === 4 ? 1 : k === 9 ? +(tricks>=12) : bad;
          pts[w] -= costs[k-4]*m;
          if (!(remaining -= m)) return D;
        }
      }
      bad = 0;
      if (tricks === (S.buried?16:13)) return D;
    }
  }
  function trChoose(S,p,level) {
    const L = trLegal(S,p);
    if (L.length < 2) return L[0];
     
     
    if (level===0) return L.reduce((a,b)=>pw(b)>pw(a)?b:a);
    if (level === 1) return careless(L,a => trQuick(S,p,a),lastCard(S,p,trBest));
    if (level === 2) return trQuick(S,p,L);
    const sample = trSample(S,p), sums = L.map(() => 0);
    for (let j=0;j<(level===4?48:12);j++) {
      const h = sample();
      L.forEach((c,i) => {
        const D = trRoll(S,h,p,S.kind,c);
        if (S.g === 'king') sums[i] += D.king < 0 ? D.pts[p] : D.king === p ? 1000 : -1000;
        else {
          const pts = trScore({...D,bids:S.bids,taker:S.taker,dummy:S.dummy,fixed:S.fixed}).pts;
          sums[i] += pts[p]-pts.reduce((a,b) => a+b)/(S.buried?3:4)+trTaken(D,p)/4;
        }
      });
    }
    return L[sums.indexOf(Math.max(...sums))];
  }
  function trCall(S,p,level) {
    const a = trOptions(S), h = S.hand[p];
    if (S.phase === 'check') return +(S.kind !== 8 || h.includes(25));
    if (a.length === 1) return a[0];
    if (level===0) {
       
      if (S.phase!=='bid') return a.reduce((x,y)=>h.filter(c=>su(c)===y).length>h.filter(c=>su(c)===x).length?y:x);
      const n=h.filter(c=>pw(c)>=13).length+(S.teams?3:1);
      return a.includes(n)?n:0;
    }
    const bid = S.phase === 'bid', king = S.g === 'king';
    const games = bid ? S.fixed ? [0] : suits : a, sample = level >= 3 && trSample(S,p);
    const values = games.map(k => {
      const len = h.filter(c => su(c) === k).length;
      return slip(level,1.5) + (k<4 ? h.reduce((v,c) => v+Math.max(0,pw(c)-10)/3,0)+Math.max(0,len-3)*.65+(S.teams ? 2.5 : 0)
        : 4-h.filter(c => trCost(k,c)).length);
    });
    let best = games[values.indexOf(Math.max(...values))], n = Math.round(Math.max(...values));
    if (sample) {
      const sums = games.map(() => 0), count = level===4 ? 72 : 24;
      for (let j=0;j<count;j++) {
        const hand = sample();
        games.forEach((k,i) => {
          const D = trRoll(S,hand,p,k);
          sums[i] += king ? D.king >= 0 ? D.king === p ? 1000 : -1000 :
            D.pts[p]-(k<4 ? 650 : -costs[k-4]*targets[k-4])/4 : trTaken(D,p);
        });
      }
      best = games[sums.indexOf(Math.max(...sums))];
      n = Math.floor(Math.max(...sums)/count-.45);
    }
    if (!bid) return best;
    if (S.buried) n=Math.min(16,n+2);
    return S.fixed ? Math.max(1,n) : a.includes(n) ? n : 0;
  }
  const turkish = g => ({...game(g),start:(...a) => trStart(g,...a),bury,buryChoice,nextDealer,options:trOptions,take:trTake,chooseTrump:trCall,
    ...(g==='batak' && {reason:trReason,decision:trDecision}),
    legal:trLegal,play:trPlay,winner:S => trBest(S)[0],score:trScore,over:trOver,out:trOut,choose:trChoose,cost:trCost});

   
  const hrOptions = S => S.passes === 3 ? suits.slice() : [...suits,-1];
  function hrTake(S,t) {
    if (S.phase !== 'trump' || !hrOptions(S).includes(t)) throw Error('Invalid Bela bid');
    if (t < 0) { S.passes++; S.turn = right(S.turn); return; }
    S.trump = t; S.taker = S.turn; packet(S,2); startPlay(S); S.phase = 'meld';
    S.belot = S.hand.findIndex(h => h.every(c => su(c) === t));
    if (S.belot >= 0) S.phase = 'done';
  }
   
  function hrMelds(h,t,prefer = false) {
    const list = combinations(h,true).filter(a => a.type === 'square');
    for (const a of list) a.cards = suits.map(s => s*13+a.rank);
    for (const s of suits) {
      const ranks = h.filter(c => su(c) === s).map(pw).sort((a,b) => a-b);
      for (let i = 0; i < ranks.length;) {
        const start = i++;
        while (ranks[i] === ranks[i-1]+1) i++;
        const n = i-start;
        if (n >= 3) list.push({type:'run'+n,suit:s,pts:n >= 5 ? 100 : n === 4 ? 50 : 20,
          key:100*Math.min(n,5)+ranks[i-1]*2+ +(prefer && s === t),cards:ranks.slice(start,i).map(r => s*13+r%13)});
      }
    }
    return list.sort((a,b) => b.key-a.key);
  }
  function hrShow(S,show = true) {
    const all = [];
    for (let i = 0, p = S.turn; i < 4; i++, p = right(p)) {
      if (!p && !show) continue;
      for (const a of hrMelds(S.hand[p],S.trump,S.o.prefer)) {
        all.push({...a,p});
        if (a.key > S.best) { S.owner = p%2; S.best = a.key; }
      }
    }
    S.winners = all.filter(a => a.p%2 === S.owner);
    for (const a of S.winners) {
      S.announced[S.owner] += a.pts;
      for (const c of a.cards) S.known[c] = a.p;
    }
    S.phase = 'play';
  }
  function hrLegal(S,p) {
    const h = S.hand[p];
    if (!S.trick.length) return h;
    const led = su(S.trick[0][1]), top = bestCard(S)[1];
    let follow = h.filter(c => su(c) === led);
    if (!follow.length) follow = h.filter(c => su(c) === S.trump);
    if (!follow.length) return h;
    const over = follow.filter(c => beats(S,c,top));
    return over.length ? over : follow;
  }
  function hrPlay(S,p,c) {
    const t = S.trump;
    if (S.trick.length && su(c) !== su(S.trick[0][1]) && su(c) !== t && !S.shown[p].includes(t)) S.shown[p].push(t);
    const bela = su(c) === t && rk(c) >= 11 && pair(S.hand[p],t), w = play(S,p,c);
    if (bela) {
      S.calls.push([p,'belote']); S.belote[p%2] = 20;
      S.known[t*13+23-rk(c)] = p;
    }
    return w;
  }
  function hrScore(S) {
    const pts = [0,0];
    if (S.belot >= 0) { pts[S.belot%2] = S.o.target; return {pts}; }
    const cards = cardPoints(S,points), last = [0,0], extra = [0,0], bonus = S.announced.slice(), belote = S.belote.slice();
    last[S.lead%2] = 10;
    const sweep = S.taken[0]+S.taken[2] === 8 ? 0 : S.taken[1]+S.taken[3] === 8 ? 1 : -1;
    if (sweep >= 0) { extra[sweep] = 90; belote[1-sweep] = bonus[1-sweep] = 0; }
    const total = [0,1].map(i => cards[i]+last[i]+extra[i]+bonus[i]+belote[i]);
    const t = S.taker%2, failed = total[t] <= total[1-t];
    pts[t] = failed ? 0 : total[t]; pts[1-t] = total[1-t]+(failed ? total[t] : 0);
    return {cards,last,extra,bonus,belote,total,pts,failed,sweep};
  }
  function hrBid(S,p,level) {
    const choices = hrOptions(S);
    let best = -1, high = S.passes === 3 ? -Infinity : 6;
    for (const s of suits) {
      let v = (pair(S.hand[p],s) ? 2 : 0)+slip(level,2);
      for (const c of S.hand[p]) v += su(c) === s ? 1+(rk(c) === 10 ? 3 : rk(c) === 8 ? 2 : !rk(c) ? 1 : 0) : +!rk(c);
      if (v > high) { high = v; best = s; }
    }
    return best;
  }
   
   
  function hrChoose(S,p,level) {
    const L = hrLegal(S,p);
    if (L.length === 1) return L[0];
    if (level === 1) return careless(L,a => jQuick(S,p,a),lastCard(S,p,bestCard));
    if (level === 2) return jQuick(S,p,L);
    const seen = new Set([...S.hand[p],...S.won.flat(),...S.trick.map(x => x[1])]);
    const pool = short.filter(c => !seen.has(c)), sums = L.map(() => 0);
    const seats = pool.map(c => suits.filter(q => q !== p && !S.shown[q].includes(su(c)) && (S.known[c] ?? q) === q));
    const ids = range(pool.length).sort((a,b) => seats[a].length-seats[b].length);
    const available = suits.map(q => seats.filter(a => a.includes(q)).length);
    const sizes = suits.map(q => 8-S.tricks- +S.trick.some(x => x[0] === q)), table = copyTable(S,[[],[],[],[]]);
    for (let k = 0; k < 32; k++) {
      const hand = suits.map(q => q === p ? S.hand[p] : []), left = available.slice(), need = sizes.slice();
      for (const i of ids) {
        const a = shuffle(seats[i]);
        if (S.passes < 3 && su(pool[i]) === S.trump && a.includes(S.taker) && rand() < .5)
          a.sort((x,y) => +(y === S.taker)- +(x === S.taker));
        const q = a.find(x => left[x] === need[x]) ?? a.find(x => need[x]);
        hand[q].push(pool[i]); need[q]--;
        for (const x of a) left[x]--;
      }
      L.forEach((c,i) => {
        const D = copyTable(S,hand,table);
        finish(D,p,c,WORTH[S.trump]);
        const r = hrScore(D).pts;
        sums[i] += r[p%2]-r[1-p%2];
      });
    }
    return L[sums.indexOf(Math.max(...sums))];
  }
  const bela = {...game('bela'),options:hrOptions,take:hrTake,declarations:hrMelds,show:hrShow,legal:hrLegal,play:hrPlay,
    chooseTrump:hrBid,choose:hrChoose,score:hrScore,points,strength,
    over:(S,totals) => S.belot >= 0 || Math.max(...totals) >= S.o.target && totals[0] !== totals[1]};
   
   
  const chDeck = full.filter(c => !rk(c) || rk(c)>=5), chSuits = [0,1,2,3], chModes = [...chSuits,4,5];
  const chRank = (c,t) => t===5 ? 13-pw(c) : su(c)!==t ? pw(c) : rk(c)===10 ? 15 : rk(c)===8 ? 14 : pw(c);
  function chValue(c,t) {
    const r = rk(c);
    if (t===5 && (!r || r===5)) return r ? 11 : 0;
    if (t>=4 && r===7) return 8;
    if (su(c)===t && (r===10 || r===8)) return r===10 ? 20 : 14;
    return !r ? 11 : r===9 ? 10 : r>=10 ? r-8 : 0;
  }
  const chFactor = (S,t) => S.o.factors ? [2,2,1,1,3,4][t] : 1;
  function chDeal(S,d=shuffle(chDeck.slice())) {
    for (let i=0;i<36;i++) S.hand[(S.dealer+3-Math.floor(i/3)%4)%4].push(d[i]);
    S.fore = S.handNo ? right(S.dealer) : S.hand.findIndex(h=>h.includes(32));
    S.turn = S.fore; S.phase = 'trump'; S.trump = S.taker = -1;
    S.cards = [0,0]; S.weis = [0,0]; S.stock = [0,0]; S.open = []; S.calls = [];
    return S;
  }
  const chOptions = S => S.pushed ? chModes : [...chModes,-1];
  function chTake(S,t,totals=[0,0]) {
    if (S.phase!=='trump' || !chOptions(S).includes(t)) return false;
    if (t<0) { S.pushed = true; S.turn ^= 2; return true; }
    S.trump = t; S.factor = chFactor(S,t); S.taker = S.turn;
    S.turn = S.lead = S.fore; S.phase = 'play';
    chClaim(S,totals);
    return true;
  }
  const chBeats = (c,b,t) => su(c)===su(b) ? chRank(c,t)>chRank(b,t) : su(c)===t;
  const chBest = S => S.trick.reduce((a,b)=>chBeats(b[1],a[1],S.trump) ? b : a);
  function chLegal(S,p) {
    const h = S.hand[p], t = S.trump;
    if (!S.trick.length) return h;
    const led = su(S.trick[0][1]), same = h.filter(c=>su(c)===led);
    if (led===t) return !same.length || same.length===1 && rk(same[0])===10 ? h : same;
    const b = chBest(S)[1];
    if (h.every(c=>su(c)===t)) return h;
    return h.filter(c=>su(c)===t ? chBeats(c,b,t) : !same.length || su(c)===led);
  }
   
   
  function chWeis(h,t,large) {
    const all = [], down = t===5;
    function add(cards,pts,square) {
      const high = down ? 13-Math.min(...cards.map(pw)) : Math.max(...cards.map(pw));
      const key = pts*1000+(square ? 0 : cards.length*100)+high*2+Number(!square && su(cards[0])===t);
      all.push({cards,pts,key,square});
    }
    for (const r of range(9).map(i=>(i+5)%13)) {
      if (!large && !(r>=9 || (down ? r===5 : !r))) continue;
      const a = h.filter(c=>rk(c)===r);
      if (a.length===4) add(a,r===10 ? 200 : r===8 ? 150 : 100,true);
    }
    for (const s of chSuits) {
      const a = h.filter(c=>su(c)===s).sort((a,b)=>pw(a)-pw(b));
      for (let i=0;i<a.length;i++) {
        let j=i+1;
        while (j<a.length && pw(a[j])===pw(a[j-1])+1) j++;
        for (let n=j-i;n>=3;n--) {
          add(a.slice(i,i+n),n===3 ? 20 : n===4 ? 50 : large ? 50*(n-3) : 100,false);
          if (large) break;
        }
        if (large) i=j-1;
      }
    }
    all.sort((a,b)=>b.key-a.key);
    if (large) return all;
    let best = [], total = 0;
    function find(i,used,list,sum) {
      if (sum>total) { best=list; total=sum; }
      for (;i<all.length;i++) {
        const a = all[i];
        if (!a.cards.some(c=>used.includes(c))) find(i+1,used.concat(a.cards),list.concat(a),sum+a.pts);
      }
    }
    find(0,[],[],0);
    return best;
  }
  function chScore(S) {
    const last = [0,0], extra = [0,0];
    if (S.tricks===9) {
      const k = S.lead%2;
      last[k] = 5;
      if (S.taken[k]+S.taken[k+2]===9) extra[k] = 100;
    }
    const pts = [0,1].map(k=>(S.cards[k]+last[k]+extra[k]+S.weis[k]+S.stock[k])*S.factor);
    return {cards:S.cards,last,extra,weis:S.weis,stock:S.stock,pts};
  }
   
   
  function chClaim(S,totals) {
    if (Math.max(totals[0],totals[1])+S.factor*(S.cards[0]+S.cards[1]+S.weis[0]+S.weis[1]+20+(S.tricks===9 ? 105 : 0))<S.o.target) return;
    const t = S.trump, pair = S.hand.findIndex((h,p)=>t<4 && [11,12].every(r=>h.includes(t*13+r) || S.played?.[p].includes(t*13+r)));
    const a = chScore(S).pts.map((v,k)=>v+totals[k]);
    if (pair>=0 && !S.stock[pair%2] && a[pair%2]+20*S.factor>=S.o.target) {
      S.stock[pair%2]=20; S.calls.push([pair,'stock',20]); a[pair%2]+=20*S.factor;
    }
    if (Math.max(...a)>=S.o.target) S.phase='done';
  }
  function chPlay(S,p,c,totals=[0,0]) {
    const t = S.trump, h = S.hand[p], led = S.trick.length && su(S.trick[0][1]);
    S.calls = []; S.played || (S.played = [[],[],[],[]]);
    if (!S.tricks) {
      const list = chWeis(h,t,S.o.large);
      if (list.length && (!S.best || list[0].pts>=S.best.pts)) {
        S.calls.push([p,'weis',list[0].pts]);
        if (!S.best || list[0].key>S.best.key) S.best = {p,key:list[0].key,pts:list[0].pts};
      }
    }
    if (su(c)===t && crMate(c)>=0 && S.played[p].includes(crMate(c)) && !S.stock[p%2]) {
      S.stock[p%2]=20; S.calls.push([p,'stock',20]);
    }
    if (S.trick.length && su(c)!==led && su(c)!==t && !S.shown[p].includes(led)) S.shown[p].push(led);
    h.splice(h.indexOf(c),1); S.played[p].push(c); S.trick.push([p,c]); S.turn=right(p);
    if (S.trick.length<4) { chClaim(S,totals); return -1; }
    const w = chBest(S)[0], cards = S.trick.map(x=>x[1]);
    S.last=S.trick; S.trick=[]; S.turn=S.lead=w; S.taken[w]++; S.won[w].push(...cards); S.tricks++;
    if (S.tricks===1 && S.best) {
      const k = S.best.p%2;
      for (const q of [S.best.p,S.best.p^2]) {
        const original = S.hand[q].concat(S.played[q]);
        for (const a of chWeis(original,t,S.o.large)) {
          S.open.push({...a,p:q}); S.weis[k]+=a.pts;
        }
      }
      const pair = [k,k+2].find(q=>[11,12].every(r=>S.open.some(a=>a.p===q && a.cards.includes(t*13+r))));
      if (pair!=null) { S.stock[k]=20; S.calls.push([pair,'stock',20]); }
      chClaim(S,totals);
      if (S.phase==='done') return w;
    }
    S.cards[w%2]+=cards.reduce((sum,c)=>sum+chValue(c,t),0);
    chClaim(S,totals);
    if (S.tricks===9) S.phase='done';
    return w;
  }
  function chBid(S,p,level) {
    const h=S.hand[p];
    const scores = chModes.map(t=>{
      let n=0, power=0;
      for (const c of h) {
        const r=chRank(c,t);
        if (su(c)===t) { n++; power+=r===15 ? 29 : r===14 ? 20 : r>=12 ? 9 : 4; }
        else power+=r===(t===5 ? 8 : 13) ? 14 : r===(t===5 ? 7 : 12) ? 6 : 0;
      }
      if (level<3) return n*10+power+slip(level,25);
      const bonus=chWeis(h,t,S.o.large).reduce((v,a)=>v+a.pts,0);
      if (t<4) power+=n*n*2+(h.includes(13*t+11) && h.includes(13*t+12) ? 20 : 0);
      else power+=h.filter(c=>chRank(c,t)===(t===5 ? 6 : 11)).length*3+13;
      return (power-55+bonus)*chFactor(S,t);
    });
    const high=Math.max(...scores);
    return !S.pushed && high<(level===3 ? 65 : 80) ? -1 : scores.indexOf(high);
  }
   
   
  function chQuick(h,t,p,led,b,w) {
    let same=false, other=false;
    for (const c of h) {
      if (su(c)!==t) other=true;
      if (su(c)===led && (led!==t || rk(c)!==10)) same=true;
    }
    let top=-Infinity, pick;
    for (const c of h) {
      const trump=su(c)===t, r=chRank(c,t), v=chValue(c,t);
      if (led>=0 && (same && !trump && su(c)!==led || trump && led!==t && other && !chBeats(c,b,t))) continue;
      const cost=r+v+Number(trump)*16;
      const a=led<0 ? r-(trump && r<14 ? 5 : 0) : w===(p^2) ? v*2-r-Number(trump)*45 : chBeats(c,b,t) ? 90-cost : -cost;
      if (a>top) { top=a; pick=c; }
    }
    return pick;
  }
  function chRoll(S,h,p,c) {
    const t=S.trump, side=p%2;
    let score=0, i=S.trick.length, points=0, led, b, w;
    for (const [q,x] of S.trick) {
      points+=chValue(x,t);
      if (b==null) led=su(x);
      if (b==null || chBeats(x,b,t)) { b=x; w=q; }
    }
    for (let k=S.tricks;k<9;k++) {
      for (;i<4;i++) {
        const a=h[p];
        if (c==null) c=chQuick(a,t,p,i ? led : -1,b,w);
        if (!i) led=su(c);
        if (!i || chBeats(c,b,t)) { b=c; w=p; }
        points+=chValue(c,t);
        const j=a.indexOf(c); a[j]=a[a.length-1]; a.pop();
        p=right(p); c=null;
      }
      if (w%2===side) score+=points+(k===8 ? 5 : 0);
      p=w; i=points=0;
    }
    return score;
  }
  function chChoose(S,p,level) {
    const L=chLegal(S,p), t=S.trump;
    if (L.length===1) return L[0];
    const b=S.trick.length && chBest(S), rule=h=>chQuick(h,t,p,b ? su(S.trick[0][1]) : -1,b[1],b[0]), quick=rule(L);
    if (level<3) return level===2 ? quick : careless(L,rule,lastCard(S,p,chBest));
     
     
    const seen=new Set([...S.won.flat(),...S.trick.map(x=>x[1]),...S.hand[p]]);
    const known=S.hand.map((_,q)=>q===p ? S.hand[p] : []);
    function show(q,c) { if (!seen.has(c)) { known[q].push(c); seen.add(c); } }
    if (!S.handNo) show(S.fore,32);
    for (const a of S.open) for (const c of a.cards) show(a.p,c);
    const pool=chDeck.filter(c=>!seen.has(c)), seats=chSuits.filter(q=>q!==p);
    const allowed=pool.map(c=>seats.filter(q=>!S.shown[q].includes(su(c)) || su(c)===t && rk(c)===10));
    const order=range(pool.length), scores=L.map(()=>0);
    let trials=0;
    for (let n=0;n<100 && trials<20;n++) {
      const hands=known.map(h=>h.slice());
      shuffle(order).sort((a,b)=>allowed[a].length-allowed[b].length);
      let good=true;
      for (const i of order) {
        const a=allowed[i], slots=a.map(q=>S.hand[q].length-hands[q].length);
        let x=rand()*slots.reduce((u,v)=>u+v,0), j=0;
        while (j<a.length && (x-=slots[j])>=0) j++;
        if (j===a.length) { good=false; break; }
        hands[a[j]].push(pool[i]);
      }
      if (!good) continue;
      trials++;
      L.forEach((c,i)=>scores[i]+=chRoll(S,hands.map(h=>h.slice()),p,c));
    }
    scores[L.indexOf(quick)]+=0.01;
    return L[scores.indexOf(Math.max(...scores))];
  }
  const schieber = { ...game('jass'), legal:chLegal, winner:S=>chBest(S)[0], play:chPlay, score:chScore, rank:chRank, value:chValue,
    options:chOptions, factor:chFactor, take:chTake, chooseTrump:chBid, choose:chChoose, weis:chWeis, claim:chClaim };

   
  const bySuits=[2,0,1,3], byPlain=[0,9,12,11,8,7,6], byLords=[37,11,24,50,36,10,23,49];
  const byTrumps=[...suits,4].map(t=>t===4 ? byLords.slice(4) : byLords.concat([0,9,12,8,7,6].map(r=>13*t+r)));
  const byRank=byTrumps.map(a=>range(52).map(c=>a.includes(c) ? 22-a.indexOf(c) : 7-byPlain.indexOf(rk(c))));
  const bySuit=(S,c)=>byRank[S.trump][c]>7 ? 4 : su(c);
  const byValue=c=>[11,0,0,0,0,0,0,0,0,10,2,3,4][rk(c)];
  function byDeal(S,pack=shuffle(short.slice())) {
    for (let i=0;i<8;i++) S.hand[(S.dealer+1+i)%4].push(...pack.slice(i*4,i*4+4));
    return Object.assign(S,{turn:(S.dealer+1)%4,phase:'auction',high:0,taker:-1,trump:1,ace:-1,mate:-1,
      kontra:-1,factor:1,seen:[[],[],[],[]],cards:[0,0,0,0]});
  }
   
  const byTier=b=>b===15 ? 6 : b>10 ? 5 : b===10 ? 4 : b>5 ? 3 : b===5 ? 2 : b ? 1 : 0;
  const byTrump=b=>b===5 || b===10 ? 4 : b>10 ? b-11 : b>5 ? b-6 : 1;
  function byBids(S,p) {
    const a=[0], h=S.hand[p];
    if (S.phase==='re') return [0,1];
    if (S.phase==='kontra') return h.includes(S.ace) || S.mate===p ? a : [0,1];
    if (S.phase!=='auction') return [];
    if (S.o.tout && byLords.every(c=>h.includes(c))) return [15];
    const min=S.high+(S.duel && p===S.duel[0] ? 0 : 1);
    for (const s of bySuits) if (h.some(c=>su(c)===s && !byLords.includes(c))) {
      if (!S.high && s!==1 && !h.includes(s*13)) a.push(1+s);
      if (min<=3) a.push(6+s);
      if (S.o.tout && min<=5) a.push(11+s);
    }
    if (min<=2) a.push(5);
    if (S.o.tout && min<=4) a.push(10);
    return a;
  }
  function byBid(S,p,b) {
    if (p!==S.turn || !byBids(S,p).includes(b)) return false;
    if (S.phase==='auction') {
      const previous=S.taker, higher=byTier(b)>S.high;
      if (b) { S.high=byTier(b); S.taker=p; S.bid=b; }
      if (b===15) { S.phase='done'; return true; }
       
       
      if (b && previous>=0 && (higher || S.high<(S.o.tout ? 5 : 3))) {
        S.duel || (S.duel = [previous,p]);
        S.turn=previous;
        return true;
      }
      const last=S.duel ? S.duel[1] : p;
      delete S.duel;
      S.turn=(last+1)%4;
      if (last!==S.dealer) return true;
      if (!S.high && !S.o.ramsch) { S.phase='redeal'; return true; }
      S.trump=byTrump(S.bid || 0);
      if (S.high===1) S.ace=(S.bid-1)*13;
      startPlay(S);
    } else {
      if (S.phase==='kontra') {
        if (b) { S.factor=2; S.kontra=p; S.phase='re'; S.turn=S.taker; return true; }
        S.turn=(p+1)%4;
        if (S.turn!==S.taker) return true;
      } else if (b) S.factor=4;
      S.phase='play'; S.turn=(S.lead+1)%4;
    }
    return true;
  }
  function byLegal(S,p) {
    const h=S.hand[p], a=S.ace, bound=a>=0 && S.mate<0 && h.includes(a) && h.length>1;
    if (!S.trick.length) {
      if (!bound || h.filter(c=>bySuit(S,c)===su(a)).length>=4) return h;
      return h.filter(c=>c===a || bySuit(S,c)!==su(a));
    }
    const s=bySuit(S,S.trick[0][1]);
    if (bound && s===su(a)) return [a];
    const same=h.filter(c=>bySuit(S,c)===s);
    return same.length ? same : bound ? h.filter(c=>c!==a) : h;
  }
  function byBest(S) {
    let best=S.trick[0];
    for (const pair of S.trick) {
      const c=pair[1], b=best[1], s=bySuit(S,c);
      if ((s===4 || s===bySuit(S,b)) && byRank[S.trump][c]>byRank[S.trump][b]) best=pair;
    }
    return best;
  }
  function byPlay(S,p,c,sim=false) {
    if (!sim) {
      if (S.phase!=='play' || S.turn!==p || !byLegal(S,p).includes(c)) return false;
      S.seen[p].push(c);
      if (S.trick.length) {
        const s=bySuit(S,S.trick[0][1]);
        if (bySuit(S,c)!==s && !S.shown[p].includes(s)) S.shown[p].push(s);
      }
    }
    S.hand[p].splice(S.hand[p].indexOf(c),1);
    if (c===S.ace) S.mate=p;
    S.trick.push([p,c]); S.turn=(p+1)%4;
    if (S.trick.length<4) {
       
      if (!sim && S.high && !S.tricks && S.trick.length===1) { S.phase='kontra'; S.turn=(S.taker+1)%4; }
      return -1;
    }
    const w=byBest(S)[0];
    if (S.mate<0 && S.ace>=0 && bySuit(S,S.trick[0][1])===su(S.ace)) S.mate=S.lead;  
    for (const [,x] of S.trick) { S.cards[w]+=byValue(x); if (!sim || !S.high) S.won[w].push(x); }
    S.taken[w]++; S.last=S.trick; S.trick=[]; S.turn=S.lead=w;
    if (++S.tricks===8) S.phase='done';
    return w;
  }
  const bySide=(S,p)=>p===S.taker || p===S.mate;
  function byScore(S) {
    if (!S.high) {
      const key=suits.map(p=>{
        const tr=S.won[p].filter(c=>bySuit(S,c)===4);
        return ((S.cards[p]*10+S.taken[p])*16+tr.length)*24+Math.max(0,...tr.map(c=>byRank[1][c]));
      });
       
      const worst=Math.max(...key), losers=key.filter(k=>k===worst).length, value=2**S.taken.filter(n=>!n).length;
      return {value,pts:key.map(k=>(k===worst ? losers-4 : losers)*value)};
    }
    if (S.high===6) return {win:true,run:8,bonus:0,value:52,pts:suits.map(p=>p===S.taker ? 156 : -52)};
    const side=suits.filter(p=>bySide(S,p)), cards=side.reduce((n,p)=>n+S.cards[p],0);
    const tricks=side.reduce((n,p)=>n+S.taken[p],0), win=S.high>=4 ? tricks===8 : cards>=61;
    const bonus=S.high>=4 ? 0 : !tricks || tricks===8 ? 2 : cards<=30 || cards>=91 ? 1 : 0;
    const top=byTrumps[S.trump], has=c=>side.some(p=>S.seen[p].includes(c));
    let run=0;
    while (run<top.length && has(top[run])===has(top[0])) run++;
    if (run<(S.trump===4 ? 2 : 3)) run=0;
    const value=((S.high===1 ? 1 : 5)+bonus+run)*S.factor*(S.high>=4 ? 2 : 1);
    return {cards,win,bonus,run,value,pts:suits.map(p=>(bySide(S,p)===win ? value : -value)*(p===S.taker && S.high>1 ? 3 : 1))};
  }

   
  function byPower(h,t) {
    let power=0;
    for (const c of h) {
      const r=byRank[t][c];
      power+=r>7 ? (t===4 ? 2.3 : 1)+(r-8)/16 : r===7 ? 1.15 : r===6 && h.includes(su(c)*13) ? .6 : 0;
    }
    return power;
  }
  function byOffer(S,p,level) {
    const a=byBids(S,p), h=S.hand[p];
    if (a.length<2) return a[0];
    const hard=level===3, lead=p===(S.dealer+1)%4;
    if (S.phase!=='auction') {
      const power=byPower(h,S.trump)+(S.trick[0][0]===p ? byPower([S.trick[0][1]],S.trump) : 0);
      return +(level>1 && power>=(S.phase==='re' ? S.high===1 ? 8 : 11 : S.high===1 ? 8 : 7.5));
    }
    let best=0, max=0;
    for (const b of a.slice(1)) {
      const t=byTrump(b), n=h.filter(c=>byRank[t][c]>7).length;
      if (b>=10) {
         
        const top=byTrumps[t], gap=top.findIndex(c=>!h.includes(c));
        if (lead && (gap<0 || gap>=top.length-n) && h.every(c=>top.includes(c) ||
          byPlain.slice(0,byPlain.indexOf(rk(c))).every(r=>h.includes(13*su(c)+r)))) return b;
        continue;
      }
      const power=byPower(h,t)+(lead ? .4 : 0)+slip(level,.8);
      const v=b<5 ? power-(hard ? 5.8 : 6.2)-h.filter(c=>su(c)===b-1 && !byLords.includes(c)).length*.18 :
        (power-(hard ? t===4 ? 11 : 10.6 : t===4 ? 10.1 : 9.35))*3+(n>=(t===4 ? 2 : 5) ? 2 : -5);
      if (v>max) { best=b; max=v; }
    }
    return best;
  }
  function byQuick(S,p,L) {
    const rank=byRank[S.trump], mate=S.hand[p].includes(S.ace) ? p : S.mate;
    const side=q=>q===S.taker || q===mate, ours=side(p), best=S.trick.length && byBest(S);
    let pick, max=-Infinity;
    for (const c of L) {
      const t=bySuit(S,c), tr=t===4, v=byValue(c), r=rank[c];
      let x;
      if (!best) x=!S.high ? -r : !ours && mate<0 && t===su(S.ace) ? 40-r :
        ours && tr ? 16+r : r===7 ? 26 : tr ? -r : 6-v;
      else {
        const b=best[1], wins=(tr || t===bySuit(S,b)) && r>rank[b];
        const safe=S.high && (ours || mate>=0 || S.ace<0) && ours===side(best[0]);
        x=!S.high ? (wins ? -40-r : v+r) : safe ? v-(tr ? r : 0) :
          wins ? 30+v-r : -v-r*.3;
      }
      if (x>max) { max=x; pick=c; }
    }
    return pick;
  }
   
  function bySample(S,p) {
    const h=S.hand[p], pool=short.filter(c=>!h.includes(c) && !S.seen.some(a=>a.includes(c)));
    const seats=suits.filter(q=>q!==p), hands=[[],[],[],[]];
    hands[p]=h.slice();
    const possible=[], searched=S.ace>=0 && S.mate<0 && S.trick.length && bySuit(S,S.trick[0][1])===su(S.ace);
    const canHold=q=>q!==S.taker && q!==S.kontra && (S.mate<0 || q===S.mate) &&
      !(searched && S.trick.slice(1).some(([s])=>s===q));
    for (const c of pool) possible[c]=seats.filter(q=>!S.shown[q].includes(bySuit(S,c)) &&
      (c!==S.ace || canHold(q)));
    const suit=S.high===1 ? su(S.ace) : S.high===3 || S.high===5 ? S.trump : -1;
    const matches=c=>su(c)===suit && !byLords.includes(c);
    const need=suit>=0 && S.taker!==p && !S.seen[S.taker].some(matches);
    for (let i=0;i<32;i++) {
      for (const q of seats) hands[q].length=0;
      shuffle(pool).sort((a,b)=>possible[a].length-possible[b].length);
      let good=true;
      for (const c of pool) {
        const a=possible[c].filter(q=>hands[q].length<S.hand[q].length);
        if (!a.length) { good=false; break; }
        hands[a[Math.floor(rand()*a.length)]].push(c);
      }
      if (!good || need && !hands[S.taker].some(matches)) continue;
      if (searched && hands[S.lead].includes(S.ace) && hands[S.lead].filter(matches).length<3) continue;
      return hands;
    }
  }
  function byChoose(S,p,level) {
    const L=byLegal(S,p);
    if (L.length<2) return L[0];
    if (level<3) return level===2 ? byQuick(S,p,L) : careless(L,a=>byQuick(S,p,a),lastCard(S,p,byBest));
    const sums=L.map(()=>0);
    for (let i=0;i<16;i++) {
      const hand=bySample(S,p);
      if (!hand) continue;
      for (let j=0;j<L.length;j++) {
        const X={...S,hand:hand.map(a=>a.slice()),trick:S.trick.slice(),cards:S.cards.slice(),taken:S.taken.slice(),
          won:S.high ? null : S.won.map(a=>a.slice())};
        byPlay(X,p,L[j],true);
        while (X.phase!=='done') {
          const q=X.turn, a=byLegal(X,q);
          byPlay(X,q,a.length===1 ? a[0] : byQuick(X,q,a),true);
        }
        if (S.high>=4) sums[j]+=(p===S.taker ? 1 : -1)*(X.taken[S.taker]+(X.taken[S.taker]===8 ? 100 : 0));
        else if (!S.high) sums[j]+=byScore(X).pts[p]*40-X.cards[p];
        else {
          const v=X.cards[X.taker]+(X.cards[X.mate]||0);
          sums[j]+=(bySide(X,p) ? 1 : -1)*(v+(v>=61 ? 45 : 0)+(v>=91 ? 10 : v<=30 ? -10 : 0));
        }
      }
    }
    return L[sums.indexOf(Math.max(...sums))];
  }
  const schafkopf={...game('schafkopf'),bids:byBids,bid:byBid,legal:byLegal,play:byPlay,winner:S=>byBest(S)[0],
    score:byScore,choose:byChoose,chooseBid:byOffer,rank:(S,c)=>byRank[S.trump][c],suit:bySuit,value:byValue,sample:bySample};

   
  const doppelkopf = (() => {
    const suit = c => su(c%52), next = p => (p+1)%4, queen = c => c%52===37;
    const deck = range(104).filter(c=>!rk(c) || rk(c)>=8), short = deck.filter(c=>rk(c)!==8);
    const value = c => [11,0,0,0,0,0,0,0,0,10,2,3,4][rk(c)];
     
    const rank = (c,t=3) => {
      const r=rk(c), s=suit(c), high=[3,2,4,1][s];
      if (t<4 && c%52===22) return 26;
      if (r===11 && t<=4) return 20+high;
      if (r===10 && (t<4 || t===5)) return 16+high;
      return (t===s ? 10 : 0)+[6,0,0,0,0,0,0,0,1,5,2,3,4][r];
    };
    const ranks=range(7).map(t=>range(104).map(c=>rank(c,t)));
    const suits=ranks.map(a=>a.map((r,c)=>r>10 ? 4 : suit(c)));
    function start(dealer,o={},handNo=0,pack,played=[]) {
      o={deals:4,nines:true,...o};
      const d=pack || shuffle((o.nines ? deck : short).slice()), seats=range(4).map(i=>(dealer+i+1)%4);
      const hand=range(4).map(()=>[]), pending=o.deals===24 ? seats.filter(p=>!played.includes(p)) : [];
      let i=0;
      for (const n of o.nines ? [3,3,3,3] : [3,4,3]) for (const p of seats) hand[p].push(...d.slice(i,i+=n));
      const forced=pending.length>0 && pending.length===o.deals-handNo;
      return {g:'doppelkopf',dealer,handNo,o,hand,size:d.length/4,seats,played:played.slice(),pending,forced,
        phase:'reserve',turn:forced ? pending[0] : seats[0],bids:[],trump:3,solo:-1,wedding:-1,clear:0,
        trick:[],last:[],tricks:0,won:hand.map(()=>[]),shown:hand.map(()=>[]),taken:[0,0,0,0],eyes:[0,0,0,0],
        old:[0,0,0,0],calls:[],level:[0,0],late:[false,false],special:[]};
    }
    const options = (S,p=S.turn) => S.forced ? range(7) : [-1,...(S.hand[p].filter(queen).length===2 ? [-2] : []),...range(7)];
    function bid(S,p,b) {
      if (S.phase!=='reserve' || p!==S.turn || !options(S).includes(b)) return false;
      S.bids.push([p,b]);
      if (!S.forced && S.bids.length<4) { S.turn=next(p); return true; }
      const solo=S.bids.find(([q,t])=>t>=0 && S.pending.includes(q)) || S.bids.find(([,t])=>t>=0);
      if (solo) {
        [S.solo,S.trump]=solo;
        if (S.pending.includes(S.solo)) { S.duty=true; S.played.push(S.solo); }
      } else S.wedding=S.bids.find(([,t])=>t===-2)?.[0] ?? -1;
      S.bids=[]; S.phase='play'; S.turn=S.lead=S.duty ? S.solo : S.seats[0];
      return true;
    }
    const nextDealer = S => S.duty && !S.forced ? S.dealer : next(S.dealer);
     
    function known(S,p=-1) {
      if (S.solo>=0) return range(4).map(q=>Number(q!==S.solo));
      if (S.wedding>=0) return range(4).map(q=>q===S.wedding || q===S.mate ? 0 : S.clear ? 1 : -1);
      const a=S.old.map((n,q)=>n ? 0 : S.shown[q].includes(4) ? 1 : -1);
      for (const [q,k] of S.calls) a[q]=k;
      if (p>=0) a[p]=Number(!S.old[p] && !S.hand[p].some(queen));
      if (a.filter(k=>k===1).length===3) return a.map(k=>k<0 ? 0 : k);
      if (a.filter(k=>k===0).length===2 || S.old.includes(2) || p>=0 && S.old[p]+S.hand[p].filter(queen).length===2)
        return a.map(k=>k<0 ? 1 : k);
      return a;
    }
    function offer(S,p) {
      if (S.phase!=='play' || S.wedding>=0 && !S.clear) return 0;
      const k=known(S,p)[p], n=S.level[k], used=S.size-S.hand[p].length-Math.max(0,S.clear-1);
      if (n===5 || S.late[k]) return 0;
      if (used<=n+1) return n+1;
      return !n && S.level[1-k] && used<=1+S.level[1-k] ? 1 : 0;
    }
    function call(S,p,n) {
      if (!n || offer(S,p)!==n) return false;
      const k=known(S,p)[p];
      if (n===1 && S.size-S.hand[p].length>Math.max(1,S.clear)) S.late[k]=true;
      S.calls.push([p,k,n]); S.level[k]=n; return true;
    }
    function legal(S,p) {
      const h=S.hand[p], s=suits[S.trump];
      if (!S.trick.length) return h;
      const same=h.filter(c=>s[c]===s[S.trick[0][1]]);
      return same.length ? same : h;
    }
    const beats = (s,r,c,b) => s[c]===s[b] ? r[c]>r[b] : s[c]===4;
    function best(S) {
      const s=suits[S.trump], r=ranks[S.trump];
      return S.trick.reduce((a,b)=>beats(s,r,b[1],a[1]) ? b : a);
    }
    function play(S,p,c) {
      const s=suits[S.trump], led=S.trick.length ? s[S.trick[0][1]] : s[c];
      if (s[c]!==led && !S.shown[p].includes(led)) S.shown[p].push(led);
      S.hand[p].splice(S.hand[p].indexOf(c),1);
      if (queen(c)) S.old[p]++;
      S.trick.push([p,c]); S.turn=next(p);
      if (S.trick.length<4) return -1;
      const [w,top]=best(S), points=S.trick.reduce((n,[,x])=>n+value(x),0);
      S.tricks++; S.taken[w]++; S.eyes[w]+=points;
      if (S.wedding>=0 && !S.clear && (w!==S.wedding || S.tricks===3)) {
        S.clear=S.tricks;
        if (w===S.wedding) S.solo=w; else S.mate=w;
      }
      if (points>=40) S.special.push([w,'double']);
      if (S.tricks===S.size && top%52===36) S.special.push([w,'karl']);
      for (const [q,x] of S.trick) {
        S.won[w].push(x);
        if (x%52===39) S.special.push([w,'fox',q]);
      }
      S.last=S.trick; S.trick=[]; S.turn=S.lead=w;
      if (S.tricks===S.size) S.phase='done';
      return w;
    }
    function score(S) {
      const side=known(S), solo=side.filter(k=>!k).length===1, eyes=[0,0], tricks=[0,0], marks=[[],[]];
      side.forEach((k,p)=>{ eyes[k]+=S.eyes[p]; tricks[k]+=S.taken[p]; });
      const level=S.level, made=k=>level[k]===5 ? !tricks[1-k] : eyes[k]>90+30*level[k];
      const win=level[0]>1 || level[1]>1 ? [0,1].find(k=>level[k]>1 ? made(k) : !made(1-k)) ?? -1
        : Number(eyes[0]<(level[1] && !level[0] ? 120 : 121));
      for (const k of [0,1]) {
        const a=marks[k], other=1-k;
        if (k===win) {
          a.push('base');
          if (k && !solo) a.push('against');
          if (level[0]) a.push('re','re');
          if (level[1]) a.push('contra','contra');
          for (const n of level) for (let i=2;i<=n;i++) a.push('pledge');
        }
        if (k===win || win<0) {
          for (const n of [90,60,30]) if (eyes[other]<n) a.push('under'+n);
          if (!tricks[other] && win===k) a.push('black');
          for (let i=2;i<=level[other];i++) if (eyes[k]>=180-30*i) a.push('reply');
        }
      }
      if (!solo) for (const [w,key,q] of S.special) if (key!=='fox' || side[q]!==side[w]) marks[side[w]].push(key);
      const net=marks[0].length-marks[1].length;
      return {win,side,solo,eyes,marks,pts:side.map(k=>k ? -net : solo ? 3*net : net)};
    }
    function chooseBid(S,p,l) {
      const h=S.hand[p], wedding=h.filter(queen).length===2;
      if (!S.forced && l<3) return wedding ? -2 : -1;
      const strength=range(7).map(t=>{
        const s=suits[t], r=ranks[t];
        let n=0;
        for (const c of h) {
          if (s[c]===4) n+=t<4 ? r[c]>=21 ? 1 : r[c]>=17 ? .65 : .35 : r[c]>=19 ? 1 : .75;
          else if (!rk(c)) n+=.8;
          else if (rk(c)===9 && h.filter(x=>x%52===13*s[c]).length===2) n+=.85;
        }
        return n;
      });
      const high=Math.max(...strength);
      return S.forced || high>=S.size*.8 ? strength.indexOf(high) : wedding ? -2 : -1;
    }
    function chooseCall(S,p,l) {
      const n=offer(S,p);
      if (!n || l<3 || S.solo>=0 || n>2) return 0;
      const h=S.hand[p], a=known(S,p), s=suits[S.trump];
      let power=0;
      for (const c of h) {
        if (s[c]===4) power+=rank(c)>=24 ? 3 : rank(c)>=21 ? 2 : 1;
        else if (!rk(c) && h.filter(x=>s[x]===s[c]).length<=2) power+=2;
      }
      const bank=S.eyes.reduce((v,x,q)=>v+(a[q]===a[p] ? x : 0),0);
      return power+bank/20 >= S.size+3+4*(n-1)+a[p] ? n : 0;
    }
     
    function quick(S,p,L) {
      const top=S.trick.length && best(S), s=suits[S.trump], r=ranks[S.trump];
      const cost=c=>value(c)+(s[c]===4 ? r[c] : 0);
      const key=c=>!top ? !rk(c) && s[c]!==4 ? -20 : cost(c) : beats(s,r,c,top[1]) ? r[c]-40 : cost(c);
      return L.reduce((a,b)=>key(a)<=key(b) ? a : b);
    }
     
    function roll(S,h,side,p,c) {
      const r=ranks[S.trump], s=suits[S.trump];
      let w=-1, top=-1, led=-1, points=0, ours=0, theirs=0, n=0, result=0;
      const take=(q,x)=>{
        if (!n) led=s[x];
        if (!n || beats(s,r,x,top)) { w=q; top=x; }
        points+=value(x);
        if (x%52===39 && S.solo<0) { if (side[q]===side[p]) ours++; else theirs++; }
        n++;
      };
      for (const [q,x] of S.trick) take(q,x);
      take(p,c); h[p].splice(h[p].indexOf(c),1);
      let q=next(p);
      for (;;) {
        if (n===4) {
          const sign=side[w]===side[p] ? 1 : -1;
          result+=sign*points;
          if (S.solo<0) {
            result+=sign*14*(sign>0 ? theirs : ours);
            if (points>=40) result+=sign*14;
            if (!h[p].length && top%52===36) result+=sign*14;
          }
          if (!h[p].length) return result;
          n=points=ours=theirs=0; q=w;
        }
        const hand=h[q], mate=n && side[q]===side[w];
        let index=0, high=-Infinity;
        for (let i=0;i<hand.length;i++) {
          const x=hand[i], tr=s[x]===4, v=value(x), cost=tr ? r[x]-10 : 0;
          let k=!n ? !tr && v===11 ? 50 : -cost-v
            : mate ? v-cost : beats(s,r,x,top) ? 40-cost : -v-cost;
          if (n && s[x]===led) k+=100;
          if (k>high) { high=k; index=i; }
        }
        take(q,hand[index]); hand.splice(index,1); q=next(q);
      }
    }
    function choose(S,p,l) {
      const L=legal(S,p);
      if (l===1) return careless(L,a=>quick(S,p,a),lastCard(S,p,best));
      const pick=quick(S,p,L), moves=L.filter((c,i)=>L.findIndex(x=>x%52===c%52)===i);
      if (l===2 || moves.length===1 || S.wedding>=0 && !S.clear) return pick;
      const seen=new Set([...S.won.flat(),...S.trick.map(t=>t[1]),...S.hand[p]]);
      const pool=(S.o.nines ? deck : short).filter(c=>!seen.has(c)), s=suits[S.trump], a=known(S,p);
      const normal=S.solo<0 && S.wedding<0, others=S.seats.filter(q=>q!==p);
      const allowed=pool.map(c=>others.filter(q=>!S.shown[q].includes(s[c]) && !(normal && queen(c) && a[q]===1)));
      const order=range(pool.length), scores=moves.map(c=>c===pick ? .1 : 0);
      let trials=0;
      for (let attempt=0;attempt<48 && trials<12;attempt++) {
        const h=[[],[],[],[]], side=a.slice(); h[p]=S.hand[p];
        shuffle(order).sort((i,j)=>allowed[i].length-allowed[j].length);
        let good=true;
        for (const i of order) {
          let count=0, seat=-1;
          for (const q of allowed[i]) {
            const slots=S.hand[q].length-h[q].length;
            if (slots && rand()*(count+=slots)<slots) seat=q;
          }
          if (seat<0) { good=false; break; }
          h[seat].push(pool[i]);
        }
        if (!good) continue;
        if (normal) {
          for (const q of others) side[q]=Number(!S.old[q] && !h[q].some(queen));
          if (a.some((k,q)=>k>=0 && side[q]!==k)) continue;
        }
        trials++;
        moves.forEach((c,i)=>scores[i]+=roll(S,h.map(x=>x.slice()),side,p,c));
      }
      return trials ? moves[scores.indexOf(Math.max(...scores))] : pick;
    }
    return {game:'doppelkopf',spec:{dir:1},start,nextDealer,suit,rank,color:(S,c)=>suits[S.trump][c],value,
      known,options,bid,offer,call,legal,winner:S=>best(S)[0],play,score,chooseBid,chooseCall,choose};
  })();

  function placing(totals,low=false) {
    const best=low ? Math.min(...totals) : Math.max(...totals);
    return totals[0]!==best ? 'lost' : totals.slice(1).includes(best) ? 'draw' : 'won';
  }
   
  const twentyeight = (() => {
    const ranks = [6,7,11,12,9,0,8,10], rank = c => ranks.indexOf(rk(c));
    const value = c => [0,0,0,0,1,1,2,3][rank(c)], points = h => h.reduce((n,c)=>n+value(c),0);
    const next = p => (p+3)%4, seats = range(4), deck = short.slice();
    const team = p => p%2, secondBid = S => S.phase==='auction';
    function packet(S) {
      for (let i=1;i<=16;i++) S.hand[(S.dealer+16-i)%4].push(S.stock.shift());
    }
    function start(dealer=1,o={},handNo=0,pack) {
      const S = {g:'twentyeight',dealer,o,handNo,stock:pack ? pack.slice() : shuffle(deck.slice()),
        hand:seats.map(()=>[]),won:seats.map(()=>[]),taken:[0,0],phase:'bid',turn:next(dealer),
        bidder:-1,bid:0,passes:0,calls:[],indicator:-1,trump:-1,shown:null,forced:-1,
        lead:next(dealer),tricks:0,trick:[],last:[],led:[],voids:[0,0,0,0],played:[]};
      packet(S);
      return S;
    }
    const minBid = S => Math.max(S.bid+1,secondBid(S) ? 24 : S.turn===(S.bidder+2)%4 && S.bidder>=0 ? 20 : 14);
    function bids(S) {
      const lo=minBid(S), list=range(29-lo).map(i=>lo+i);
      if (S.bid) list.push(0);
      else if (!points(S.hand[S.turn])) list.push(-1);
      return list;
    }
    function redeal(S,reason) { S.phase='redeal'; S.reason=reason; }
    function bid(S,p,n) {
      if (p!==S.turn || !['bid','auction'].includes(S.phase) || !bids(S).includes(n)) throw Error('Invalid bid');
      if (n<0) return redeal(S,'empty');
      S.calls.push([p,n]);
      if (secondBid(S)) {
        if (n) S.bid=n;
        if (p===S.bidder && S.bid<28) S.turn=(p+2)%4;
        else { S.turn=S.lead; S.phase='play'; }
        return;
      }
      if (n) { S.bidder=p; S.bid=n; S.passes=0; }
      else S.passes++;
      if (S.passes===3) { S.phase='name'; S.turn=S.bidder; }
      else S.turn=next(p);
    }
    function name(S,c) {
      const h=S.hand[S.bidder];
      if (S.phase!=='name' || !h.includes(c)) throw Error('Invalid indicator');
      S.indicator=c;
      packet(S);
      if (S.hand.some(cards=>cards.filter(x=>rk(x)===10).length===4)) return redeal(S,'jacks');
      h.splice(h.indexOf(c),1);
      if (S.bid<28) S.phase='auction';
      else { S.phase='play'; S.turn=S.lead; }
    }
    function canShow(S,p=S.turn) {
      if (S.phase!=='play' || S.shown || !S.trick.length) return false;
      const led=su(S.trick[0][1]);
      return !S.hand[p].some(c=>su(c)===led) && (p!==S.bidder || led!==su(S.indicator));
    }
    function expose(S,automatic=false) {
      if (!automatic && !canShow(S)) throw Error('Cannot show trump');
      S.trump=su(S.indicator);
      S.shown={trick:S.tricks,index:S.trick.length,seat:S.turn};
      S.hand[S.bidder].push(S.indicator);
      if (![...S.played,...S.hand.flatMap((h,p)=>h.map(c=>[p,c]))].some(([p,c])=>team(p)!==team(S.bidder) && su(c)===S.trump))
        return redeal(S,'allTrump');
      S.forced=automatic ? -1 : S.turn;
    }
    function legal(S,p=S.turn) {
      const h=S.hand[p], hidden=!S.shown && p===S.bidder, outside=c=>su(c)!==su(S.indicator);
      if (!S.trick.length) return hidden && h.some(outside) ? h.filter(outside) : h.slice();
      const led=su(S.trick[0][1]), follow=h.filter(c=>su(c)===led);
      if (follow.length) return follow;
      if (S.forced===p) {
        if (p===S.bidder) return [S.indicator];
        const trumps=h.filter(c=>su(c)===S.trump);
        if (trumps.length) return trumps;
      }
      const free=hidden ? h.filter(outside) : h.slice();
      if (!S.o.guardJack) return free;
      const safe=free.filter(c=>rk(c)!==10 || su(c)===S.trump || S.led.includes(su(c)));
      return safe.length || canShow(S,p) ? safe : free;
    }
     
    function winner(S,trick=S.trick) {
      const cut=S.shown ? S.shown.trick===S.tricks ? S.shown.index : 0 : 4;
      const power=(c,i)=>rank(c)+(i>=cut && su(c)===S.trump ? 16 : su(c)===su(trick[0][1]) ? 8 : 0);
      return trick[trick.reduce((b,[,c],i)=>power(c,i)>power(trick[b][1],b) ? i : b,0)][0];
    }
    function play(S,p,c) {
      if (p!==S.turn || S.phase!=='play') throw Error('Wrong turn');
      if (c==='show') { expose(S); return -1; }
      if (!legal(S,p).includes(c)) throw Error('Invalid card');
      const h=S.hand[p];
      h.splice(h.indexOf(c),1);
      if (!S.trick.length) S.led.push(su(c));
      else if (su(c)!==S.led.at(-1)) S.voids[p]|=1<<S.led.at(-1);
      S.forced=-1;
      S.trick.push([p,c]); S.played.push([p,c]);
      S.turn=next(p);
      let w=-1;
      if (S.trick.length===4) {
        S.turn=S.lead=w=winner(S);
        const cards=S.trick.map(x=>x[1]);
        S.won[w].push(...cards); S.taken[team(w)]+=points(cards);
        S.last=S.trick; S.trick=[]; S.tricks++;
        if (S.tricks===8) S.phase='done';
      }
       
      if (!S.shown && S.turn===S.bidder && !S.hand[S.turn].length && !canShow(S)) expose(S,true);
      return w;
    }
    function score(S) {
      const side=team(S.bidder), made=S.taken[side]>=S.bid, band=S.bid<20 ? 1 : S.bid<=24 ? 2 : 3;
      const pts=[0,0];
      pts[side]=made ? band : -band-1;
      return {pts,made,side};
    }
    function chooseBid(S,p,level) {
      const h=S.hand[p], length=Math.max(...suits.map(s=>h.filter(c=>su(c)===s).length));
      if (S.phase==='name') {
        const weight=c=>points(h.filter(x=>su(x)===su(c)))*10+(level>1 ? h.filter(x=>su(x)===su(c)).length*24 : 0)-rank(c);
        return h.reduce((b,c)=>weight(c)>weight(b) ? c : b);
      }
      if (!S.bid && !points(h)) return -1;
      const raw=points(h)+(secondBid(S) && S.bidder===p ? value(S.indicator) : 0);
      const target=(secondBid(S) ? 11 : 12)+raw+(level>1 ? length-1 : 0);
      const floor=minBid(S);
      return (S.bid && target<floor) || floor>28 ? 0 : floor;
    }
    const actions = S => legal(S).concat(canShow(S) ? ['show'] : []);

     
     
    function endings(S,p) {
      const hand=seats.map(q=>q===p ? S.hand[p].slice() : []);
      const known=S.shown || p===S.bidder, indicator=known ? S.indicator : -1;
      const seen=new Set([...hand[p],...S.played.map(x=>x[1]),indicator]);
      if (S.shown && !S.played.some(x=>x[1]===indicator) && p!==S.bidder) hand[S.bidder].push(indicator);
      const cards=deck.filter(c=>!seen.has(c)), states=[];
      function assign(i,cover) {
        if (i===cards.length) {
          if (cover<0 || hand.some((h,q)=>h.length!==S.hand[q].length)) return;
          const original=seats.map(q=>[...hand[q],...S.played.filter(x=>x[0]===q).map(x=>x[1])]);
          if (!S.shown) original[S.bidder].push(cover);
          if (original.some(h=>h.filter(c=>rk(c)===10).length===4)) return;
          if (!S.shown) {
            for (const [j,[q,c]] of S.played.entries()) {
              if (q!==S.bidder || su(c)!==su(cover)) continue;
              if (j%4 ? su(S.played[j-j%4][1])!==su(cover) :
                hand[q].some(x=>su(x)!==su(cover)) || S.played.slice(j+1).some(([r,x])=>q===r && su(x)!==su(cover))) return;
            }
          }
          states.push({hand:hand.map(h=>h.slice()),indicator:cover,phase:'play',o:S.o,turn:p,
            bid:S.bid,bidder:S.bidder,trump:S.trump,shown:S.shown,forced:S.forced,led:S.led,
            taken:S.taken,trick:S.trick,tricks:S.tricks,played:S.played,voids:S.voids});
          return;
        }
        const c=cards[i];
        if (cover<0) assign(i+1,c);
        for (const q of seats) if (q!==p && hand[q].length<S.hand[q].length && !(S.voids[q] & (1<<su(c)))) {
          hand[q].push(c); assign(i+1,cover); hand[q].pop();
        }
      }
      assign(0,indicator);
      return states;
    }
    function after(S,c) {
      const t={...S,hand:S.hand.map(h=>h.slice()),trick:S.trick.slice(),played:S.played.slice(),
        won:seats.map(()=>[]),led:S.led.slice(),voids:S.voids.slice(),taken:S.taken.slice()};
      play(t,t.turn,c);
      return t;
    }
     
     
    function guaranteed(S,p) {
      const side=team(p);
      if (S.phase==='redeal') return false;
      if (S.shown && S.taken[side]>=(side===team(S.bidder) ? S.bid : 29-S.bid)) return true;
      if (S.phase==='done') return false;
       
      const test=c=>guaranteed(after(S,c),p);
      return S.turn===p ? actions(S).some(test) : actions(S).every(test);
    }
    function choose(S,p,level) {
      const list=legal(S,p), show=canShow(S,p);
      if (!list.length) return 'show';
      const partner=(p+2)%4, ahead=S.trick.length && winner(S)===partner;
      const leads=!S.trick.length, winning=c=>winner(S,[...S.trick,[p,c]])===p;
      const cost=c=>rank(c)+value(c)*4;
      const weight=c=>{
        if (leads) {
          if (level===1) return -cost(c);
          const cut=level>=3 && S.shown && su(c)!==S.trump &&
            [next(p),next(partner)].some(q=>(S.voids[q] & (1<<su(c))) && !(S.voids[q] & (1<<S.trump)));
          return cost(c)-(cut ? 28 : 0);
        }
        if (level>1 && ahead) return (level>=3 && rk(c)===10 && S.trick.length<3 ? -30 : cost(c));
        return (winning(c) ? 50 : 0)-cost(c);
      };
      list.sort((a,b)=>weight(b)-weight(a));
      if (show) {
        const stake=points(S.trick.map(x=>x[1]));
        const risk=p===S.bidder ? value(S.indicator) : 0;
        if (level===1 || !ahead && (level===2 || stake>=2+risk || S.tricks>=6)) list.unshift('show');
        else list.push('show');
      }
      if (level>=3 && S.tricks>=6 && list.length>1) {
        const states=endings(S,p);
        if (states.length) for (const c of list) {
          if (states.every(t=>guaranteed(after(t,c),p))) return c;
        }
      }
      return list[0];
    }
    return {spec:{teams:true,dir:3},deck,next,rank,value,start,bids,minBid,bid,name,legal,canShow,
      play,winner,score,chooseBid,choose,endings};
  })();

  const games = { twentyeight, placing, points, counter, schafkopf, coinche, doppelkopf, jass: schieber, cruce, bela, sueca, whist, ohhell, plump:exactGame('plump'), boerenbridge:exactGame('boerenbridge'), batak: turkish('batak'), king: turkish('king'), baloot, pinochle, euchre, hartenjagen: family('hartenjagen'), kierki: family('kierki'), belot, belote: {
    ...jGame('belote'),
    next: (p,o) => nextOf(o?.clockwise ? jass : GAMES.belote,p),
    match({o},[a,b]) {
      if (Math.max(a,b)<o.target) return -1;
      if (o.shared && Math.min(a,b)>=o.target) return 2;
      return a===b ? -1 : Number(b>a);
    }
  }, klaverjassen: jGame('klaverjassen'), su, rk, pw, setRandom: (f) => { rand = f; }, hearts: game('hearts'), spades: game('spades'), callbreak: game('callbreak') };
  const familyRules = typeof module === 'object' && typeof require === 'function' ? require('./manille-rules.js') :
    typeof manilleFamily === 'function' && manilleFamily;
  if (familyRules) Object.assign(games,familyRules({game,GAMES,OPT,shuffle,full,short,su,rk,startPlay,random:()=>rand()}));
   
  if (typeof AustriaRules !== 'undefined' || typeof module === 'object' && typeof require === 'function') {
    const extend = typeof AustriaRules === 'undefined' ? require('./austria-rules.js') : AustriaRules;
    Object.assign(games,extend({GAMES,game,shuffle,su,rk,pr,pLegal,pBest,random:()=>rand()}));
  }
  const romanian = typeof romanianTables === 'function' ? romanianTables : typeof module === 'object' && require('./rentz-rules.js');
  if (romanian) Object.assign(games,romanian({game,GAMES,su,pw,range,shuffle,rand:()=>rand(),bids}));
  const belgian = typeof belgianWhist === 'function' ? belgianWhist : typeof module === 'object' && require('./wiezen-rules.js');
  if (belgian) games.wiezen = belgian(game('wiezen'), {su,pw,range,shuffle,rand:()=>rand()});
   
  const lastTrick = typeof toepRules === 'function' ? toepRules : typeof module === 'object' && require('./toepen-rules.js');
  if (lastTrick) games.toepen = lastTrick({}, {rand:()=>rand()});
  const brabant = typeof rikRules === 'function' ? rikRules : typeof module === 'object' && require('./rikken-rules.js');
  if (brabant) games.rikken = brabant({}, {rand:()=>rand()});
  const pageone = typeof PageOneRules==='function' ? PageOneRules : typeof module==='object' && require('./pageone-rules.js');
  if (pageone) games.pageone = pageone({rand:()=>rand()});
  const arabic = typeof tarneebRules === 'function' ? tarneebRules : typeof module === 'object' && typeof require === 'function' && require('./tarneeb-rules.js');
  if (arabic) {
    GAMES.tarneeb = {dir:3,teams:true};
    rules.tarneeb = whistRule;
    games.tarneeb = arabic(game('tarneeb'),{shuffle,full,su,pw,rand:()=>rand(),sampled,daily:exactGame('tarneeb').daily});
  }
   
  for (const G of Object.values(games)) for (const f of ['choose','chooseBid','chooseTrump','chooseDiscard','chooseCall']) if (G[f]) G[f] = Levels.wrap((S) => S.buried ? 'batakgomme' : S.g, G[f], () => rand());
  pinochle.choosePass = Levels.wrap('pinochle', pinochle.choosePass, () => rand());
   
  const court = typeof CourtPiece !== 'undefined' ? CourtPiece : typeof module === 'object' && require('./courtpiece-rules.js');
  if (court) games.courtpiece = games.hokm = court;
  const five = typeof FiveHundred !== 'undefined' ? FiveHundred : typeof module === 'object' && require('./fivehundred-rules.js');
  if (five) games.fivehundred = five;
  const irish = typeof TwentyFive !== 'undefined' ? TwentyFive : typeof module === 'object' && require('./twentyfive-rules.js');
  if (irish) games.twentyfive = irish;
  return games;
})();
if (typeof module === 'object') module.exports = Table;
 
 
 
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
  const localStorage = Soli.store;
  const cfg = JSON.parse(document.getElementById('cfg').textContent), G = ['batakgomme','batakihale'].includes(cfg.game)?'batak':cfg.game, T = cfg.t, $ = (id) => document.getElementById(id);
  const treseta = G === 'tressette-4' && document.documentElement.lang === 'hr';
  const play=T.tablePlay && TablePlay, replay=play?.replay;
  const portugal = G === 'sueca' && Soli.edition === 'pt-PT';
  const kind=cfg.game==='batak' ? new URLSearchParams(location.search).get('tur') : '';
  const preset=cfg.game==='batakgomme'?3:cfg.game==='batakihale'?0:kind==='esli'?1:kind==='koz'?2:null;
   
  const double = cfg.editionKey==='-hr' && G==='briscola-4' && Duel.briscola.double(Table);
  const danish = G === 'danskwhist';
  const ordinary = danish ? danskWhistRules() : G==='kasino' ? {spec:{}} : Table[G];
  const R = !double ? ordinary : {
    ...ordinary,
    start:(dealer,o,...rest)=>(o.double ? double : ordinary).start(dealer,o,...rest),
    play:(s,...args)=>(s.o.double ? double : ordinary).play(s,...args),
    choose:(s,...args)=>(s.o.double ? double : ordinary).choose(s,...args)
  };
  const board = $('board'), quiet = matchMedia('(prefers-reduced-motion: reduce)').matches, KEY = portugal ? 'solicards-sueca-pt-PT' : `solicards-${cfg.game}`+(cfg.editionKey || '')+(kind && preset!=null?'-'+kind:'');
  const AT = G==='bauernschnapsen' || G==='watten';
  const tute = G === 'tute-4', thirds = G === 'tressette-4', brisca = G === 'brisca-4', stockGame = brisca || G === 'briscola-4', paired = thirds || stockGame || tute;
  const shared = cfg.base ? 'solicards-'+cfg.base+(cfg.editionKey || '') : KEY;  
  const today = AT && new URLSearchParams(location.search).has('daily') ? Soli.dealDate() : '';
  const saveKey = today ? KEY+'-today' : KEY;
  const view = deckView(cfg), standard = ['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
  const DK = G === 'doppelkopf', CR = G === 'cruce', PIN = G === 'pinochle', su = DK || PIN ? R.suit : Table.su, { rk } = Table, TEAMS = R.spec.teams, SUIT = view.symbols, NAME = [...standard];
  let pack = view.pack;
  const RENT = G==='rentz', RW = G==='whistro', RO = RENT || RW;
  const TN = G === 'tarneeb';
  const exact = !!R.spec.exact;  
  const TP = G === 'toepen', RK = G === 'rikken';
  let day = (RO || G==='wiezen' || RK || TN || TP || exact) && new URLSearchParams(location.search).has('daily') ? Soli.dealDate() : '';
  const OPTS = (cfg.options || []).filter(o=>preset==null || o.id!=='mode'), RKEY = `${shared}-rules`;
  const BY = G === 'schafkopf';
  const CC = G === 'coinche', CH = G === 'jass', JASS = R.spec.jass, HR = G === 'bela', FR = G === 'belote', NL = G === 'klaverjassen', BG = G === 'belot', SA = G === 'baloot';
  const OH = exact || RW || G === 'ohhell', WH = G === 'whist', BE = G === 'wiezen' || RK, HOME = RO || OH || WH || BE || TN;
  const KING = G === 'king', BAT = G === 'batak', TR = KING || BAT;
  const MN = R.spec.manille, CAT = G === 'botifarra';
  const PT = G === 'sueca', EU = G === 'euchre', PL = G === 'kierki', FAMILY = PL || G === 'hartenjagen';
  const HAND = G === 'hearts' || FR || KING || FAMILY;  
  const rules = Object.fromEntries(OPTS.map((o) => [o.id, o.def])); try { Object.assign(rules, JSON.parse(localStorage.getItem(RKEY) || '{}')); } catch {   }
  if (paired) rules.players = 4;
  if (treseta) rules.hr = true;
  if (preset!=null) rules.mode=preset;
  if (G==='hearts' && !OPTS.some(o=>o.id==='subtract')) delete rules.subtract;  
  const col = c => paired && pack.cols !== 10 && rk(c) > 6 ? rk(c)+3 : rk(c);  
  const label = c => danish && c >= 52 ? T.joker : paired ? view.label(col(c),su(c)) : AT && c===44 ? 'Weli' : EU && c === 52 ? T.benny : CAT && document.documentElement.lang === 'ca' ? pack.ranks[rk(c)] + (su(c) === 0 || su(c) === 3 ? ' d’' : ' de ') + pack.suits[su(c)] :
    CAT || pack.ranks?.length === 13 ? view.label(rk(c),su(c)) : NAME[rk(c)] + SUIT[su(c)];
  const players = CardReview.seats(cfg,4,G==='kasino' ? ()=>render() : render,TEAMS), SEAT = TR ? players.names.slice() : players.names;
  const seat = (p,n) => SEAT[p] + ' · ' + n;
  const arrived = Soli.arrivals();
  let S = null, level = Number(localStorage.getItem(`${shared}-opt`) || '2'), totals = [0, 0, 0, 0], bags = [0, 0], handNo = 0, dealer = 0, wins = [0, 0], busy = true, gen = 0, geo = {}, picks = [], last = new Map(), lastHand = null;
  let sheet = [];
  if (replay) {
    level=replay.level;
    Object.assign(rules,replay.rules);
  }
  const STOP = {}, wait = (ms) => Computer.pause(quiet && ms < 500 ? Math.min(ms, 120) : ms);
  async function hold(ms) { const g = gen; await wait(ms); if (g !== gen) throw STOP; }
  async function think(ms) { await hold(ms); Computer.begin(true); }
  async function run(f) { try { await f(); } catch (x) { if (x !== STOP) throw x; } }
  const save = () => { if (replay) return; try { localStorage.setItem(AT ? saveKey : slot(), JSON.stringify({ day:day || undefined, S, totals, bags, handNo, dealer, wins, carry, sheet: RO || FAMILY || TR || BE ? sheet : undefined })); } catch {   } };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

   
  const els = Array.from({ length: danish ? 55 : DK || PIN ? 104 : EU ? 53 : 52 }, (_, c) => {
    const e = document.createElement('div'), pic = !CAT && rk(c) > (paired ? 6 : 9); e.className = `card${su(c) % 2 ? ' red' : ''}${pic ? ' pic' : ''}`; e.dataset.c = c;
    e.innerHTML = `<i class="face" style="--s:${su(c)};--r:${rk(c)}"><b></b><u></u><em></em></i><i class="back"></i>`;
    if (danish && c >= 52 || EU && c === 52) { e.className = 'card joker'; e.firstChild.innerHTML = ''; e.setAttribute('aria-label', danish ? T.joker : T.benny); }
    board.append(e); return e;
  });
  function dress() {
    last.clear();
    pack = view.pack;
    if (BY) { pack.suits=T.suits; pack.ranks[0]=T.sow; }
    if (HR && pack.id === 'francesi') pack.letters = pack.indices.slice(10);
    view.dress();
    NAME.splice(0,13,...(pack.indices || standard));
    if (pack.letters) { NAME.splice(-3,3,...pack.letters.slice(0,3)); NAME[0] = pack.letters[3] || 'A'; }
    els.forEach((e,c) => {
      if (danish && c >= 52 || EU && c === 52) return;
      if (CAT && rk(c) === 12 || paired && rk(c) > 9) return;
      if (paired) e.firstChild.style.setProperty('--r',col(c));
      view.face(e, paired && pack.cols === 10 ? rk(c)+1 : NAME[col(c)], SUIT[su(c)]);
      e.setAttribute('aria-label', label(c));
    });
  }
  const add = (tag, cls, text = '') => { const e = document.createElement(tag); e.className = cls; e.textContent = text; board.append(e); return e; };
  if (G==='kasino') {
    render = kasinoTable({cfg,board,view,dress,els,label,players,KEY,rules,esc});
    return;
  }
  const tags = SEAT.map((n) => add('span', 'tag', n || '')), say = add('p', 'say'), act = add('button', 'act'); say.setAttribute('aria-live', 'polite');
  if (HAND && $('scoreline')) $('scoreline').dataset.whole = T.game;
  const contract = (AT || BY || CH || JASS || EU || PIN || CR || PT || MN || HOME || TP) && add('span', 'contract'), call = (CH || JASS || paired) && add('span', 'calling');
  const ro = RO && romanianTable({R,T,SEAT,SUIT,NAME,tags,contract,board,esc,flash});
  if (RO) {
    board.classList.add('roTable');
    contract.setAttribute('aria-live','polite');
    if ($('printHand')) $('printHand').onclick=()=>window.print();
  }
  const tn = TN && tarneebTable({R,T,su,SEAT,SUIT,tags,contract,board,esc,flash});
  const wies = BE && (RK ? rikkenTable({R,T,SEAT,SUIT,NAME,tags,contract,board,esc,flash,add,tell,label}) : wiezenTable({R,T,SEAT,SUIT,NAME,tags,contract,board,esc,flash}));
  if (BE) contract.setAttribute('aria-live','polite');
  if (BY) { contract.setAttribute('aria-live','polite'); $('end').classList.add('schafkopfEnd'); }
  if (paired) { call.setAttribute('aria-live', 'polite'); $('end').classList.add('jass'); }
  if (CH || JASS) { contract.setAttribute('aria-live', 'polite'); call.setAttribute('aria-live', 'polite'); $('end').classList.add('jass'); }
  if (TR) { board.classList.add('turkish'); $('end').classList.add('turkishEnd'); }
  const info = (FAMILY || TR) && add('div', 'dealInfo'), grid = PL && add('div', 'lottery');
  if (FAMILY || TR) info.setAttribute('aria-live', 'polite');
  if (FAMILY) $('end').classList.add('familyEnd');
  if (MN) board.classList.add('manilleTable');
  if (EU || PIN || CR || PT || MN) { contract.setAttribute('aria-live', 'polite'); $('end').classList.add('jass'); }
  if (CR) $('end').classList.add('cruceEnd');
  if (SA) $('end').classList.add('balootEnd');
  if (HR) document.body.classList.add('bela-page');
  if (CC) $('end').classList.add('coinche-end');
  const counter = HR && add('span','played');
  const offers = (CC || SA || BG || EU || FR || HR || NL) && SEAT.map((_, p) => p && add('span', 'offer'));
  const bidName = (b) => b < 0 ? T.pass : (pack.signs && b < 4 ? view.suit(b) : T.bids[b]) + (b < 4 ? ' ' + SUIT[b] : '');
  const bgContract = () => [bidName(S.trump), SEAT[S.taker], S.factor > 1 && T.bids[S.factor === 2 ? 6 : 7]].filter(Boolean).join(' · ');
  const meldName = (a) => T[a.type] + ' ' + (a.type === 'square' ? NAME[a.rank] : NAME[rk(a.cards.at(-1))] + SUIT[a.suit]);
  act.type = 'button'; act.hidden = true; act.onclick = () => {
    if (brisca) {
      if (!busy && !S.turn && R.change(S,0)) { save(); render(); }
      return;
    }
    if (TR && S.phase==='bury') {
      R.bury(S,picks); picks=[]; busy=true; Soli.played(); save(); render(); return run(next);
    }
    if (!EU) return doPass(); S.out = S.out === 2 ? -1 : 2; render(); };
   
  function makeTwentyEight() {
    const line=add('div','bid28'), choices=add('div','calls28'), cue=add('div','move28');
    for (const e of [line,choices,cue]) {
      Object.assign(e.style,{position:'absolute',left:'50%',translate:'-50% -50%',zIndex:630,
        color:'var(--color-paper)',font:'600 16px/1.3 var(--font-body)',textAlign:'center',
        display:'flex',gap:'8px',justifyContent:'center',alignItems:'center',width:'max-content'});
      e.setAttribute('aria-live','polite');
    }
    const button=(row,text,action,minor=false)=>{
      const b=document.createElement('button');
      b.type='button'; b.className=minor ? 'act may' : 'act';
      Object.assign(b.style,{position:'static',translate:'none',minWidth:'44px',paddingInline:'10px'});
      b.textContent=text; b.onclick=action; row.append(b); return b;
    };
    function layout(W,H,g) {
       
      if (S?.phase==='done') H-=W<600 ? 108 : 74;
      H=Math.min(740,Math.max(330,H));
      const cw=Math.min(106,(W-20)/5.8,(H-124)/(3.5*pack.ratio)), ch=cw*pack.ratio;
      const rim=W<600 ? 18 : ch*.42, cx=W/2, bottom=H-ch-40, top=rim+57;
      geo={W,H,g,cw,ch,cx,cy:(top+30+bottom-31)/2,extra:0,peek:Math.min(W*.095,ch*.42),trim:ch*.42-rim};
      board.style.setProperty('--cw',cw+'px'); board.style.setProperty('--ch',ch+'px');
      board.style.height=H+'px';
      view.layout(cw,cw<84);
      for (let p=1;p<4;p++) {
        const t=tags[p];
        t.style.left=(t.home=W*(2*p-1)/6)+'px'; t.style.top=(t.homeY=rim+18)+'px';
      }
      tags[0].style.top=bottom+'px';
      line.style.top=top+'px'; choices.style.top=geo.cy+'px'; cue.style.top=bottom+'px';
      geo.trickScale=Math.min(1,(bottom-top-61)/(2.16*ch));
    }
    function trick(at) {
      const {ch,cy,trickScale}=geo;
      for (const pos of at) pos[1]=cy+(pos[1]+ch/2-cy)*trickScale-ch/2;
    }
    function openPiles(put) {
       
      const {W,cw,ch,cx,cy,peek,trim}=geo;
      for (const [p,pile] of S.won.entries()) {
        const cards=pile.filter(c=>!S.last.some(([,x])=>x===c));
        if (!cards.length) continue;
        const size=p===2 ? (.42*ch-trim)/ch : p ? Math.min(.66,(cx-cw*1.6-18)/cw,2*(peek-4)/cw) : .78;
        cards.forEach((c,i)=>{
          const dx=(i-(cards.length-1)/2)*Math.min(cw*size*.48,(W*.6-cw*size)/Math.max(1,cards.length-1));
          const dy=(i-(cards.length-1)/2)*Math.min(ch*size*.28,(geo.H-2*ch-86)/Math.max(1,cards.length-1));
          const v=put.get(c);
          v.up=true;
          v.z=100+i;
          v.rot=v.tilt=0; v.size=size;
          if (!p) {
            v.x=cx+dx-cw/2;
            v.y=geo.H-ch*(1+size)/2-5;
            return;
          }
          v.x=(p===2 ? cx+dx : p===1 ? peek : W-peek)-cw/2;
          v.y=(p===2 ? ch*size/2+1 : cy+dy)-ch/2;
        });
      }
    }
    function move(c) {
      if (busy || S.turn) return;
      busy=true; Soli.played();
      if (S.phase==='name') R.name(S,c);
      else if (S.phase==='play') R.play(S,0,c);
      else R.bid(S,0,c);
      save(); render(); run(next);
    }
    function bidButtons() {
      const list=R.bids(S), numbers=list.filter(n=>n>0);
      if (numbers.length) {
        const select=document.createElement('select');
        select.setAttribute('aria-label',T.bid);
        select.style.height='44px';
        for (const n of numbers) select.add(new Option(n,n));
        choices.append(select);
        button(choices,S.phase==='bid' ? T.bid : T.raise,()=>move(+select.value)).dataset.action='bid';
      }
      if (list.includes(0)) button(choices,T.pass,()=>move(0),true).dataset.action='pass';
      if (list.includes(-1)) button(choices,T.redeal,()=>move(-1),true).dataset.action='redeal';
    }
    function renderBid() {
      line.replaceChildren(); choices.replaceChildren(); cue.replaceChildren();
      const mine=!busy && !S.turn && !['done','redeal'].includes(S.phase);
      board.dataset.turn=mine ? 'me' : '';
      const during=S.phase==='play' || S.phase==='done';
      if (S.phase==='redeal') choices.textContent=T[S.reason]+' · '+T.redeal;
      else {
        if (S.bid) {
          line.textContent=seat(S.bidder,S.bid)+(S.bid>=20 && S.bid<=24 ? ' · '+T.honours : '');
          if (S.shown) line.append(' · '+SUIT[S.trump]);
          else if (S.indicator>=0) {
            const peek=!S.bidder;
            const back=document.createElement(peek ? 'button' : 'span');
            back.setAttribute('aria-label',peek ? T.peek : T.covered);
            Object.assign(back.style,{width:'29px',height:'40px',padding:0,border:0,borderRadius:'3px'});
            back.className='back';
            if (peek) {
              back.type='button'; back.setAttribute('aria-pressed','false');
              back.onclick=()=>{
                const see=back.classList.toggle('back')===false;
                back.classList.toggle('mini',see);
                back.style.setProperty('--s',see ? su(S.indicator) : '');
                back.style.setProperty('--r',see ? rk(S.indicator) : '');
                back.setAttribute('aria-pressed',String(see));
                back.setAttribute('aria-label',see ? label(S.indicator) : T.peek);
              };
            }
            line.append(back);
          }
          if (during) line.append(' · '+T.trick+' '+Math.min(8,S.tricks+(S.collect ? 0 : 1))+'/8');
          line.style.fontSize=geo.W<420 ? '14px' : '16px';
          line.style.maxWidth=geo.W-2*geo.peek-18+'px';
        }
        if (mine && S.phase==='name') choices.textContent=T.cover;
        else if (mine && !during) bidButtons();
        else if (!during && !mine) choices.textContent=S.phase==='auction' ? T.raise : T.bid;
        if (!during && S.calls.length) {
          const [p,n]=S.calls.at(-1);
          if (p!==S.bidder || n!==S.bid) cue.textContent=seat(p,n || T.pass);
        }
        if (mine && during) {
          const legal=R.legal(S);
          if (R.canShow(S)) {
            if (legal.length) {
              const discard=document.createElement('span');
              discard.textContent=T.discardOr; cue.append(discard);
            }
            button(cue,T.showTrump,()=>move('show')).dataset.action='show';
          } else if (S.forced===0) {
            if (!S.bidder) cue.textContent=T.playCover;
            else if (legal.some(c=>su(c)===S.trump)) cue.textContent=T.playTrump;
          } else if (S.trick.length && legal.some(c=>su(c)===su(S.trick[0][1]))) cue.textContent=T.followSuit+' '+SUIT[su(S.trick[0][1])];
          else if (!S.trick.length) cue.textContent=T.leadTip;
        } else if (S.shown?.trick===S.tricks && S.forced>=0) cue.textContent=SEAT[S.turn]+' · '+T.showed;
      }
      const {W,cw}=geo, right=W<600 && S.won[0].length ? cw+10 : 8;
      const spare=W-right-geo.peek-30-tags[0].offsetWidth;
      cue.style.fontSize=W<420 ? '14px' : '16px';
      if (cue.childNodes.length>1 && W<420) {
        const b=cue.lastChild;
        b.style.fontSize='14px'; b.style.paddingInline='7px';
      }
      cue.style.maxWidth=Math.max(110,spare)+'px';
      const span=cue.offsetWidth ? cue.offsetWidth+16 : 0;
      const x=(W-right+Math.min(geo.peek+8,right+20))/2;
      tags[0].style.left=(tags[0].home=x-span/2)+'px';
      cue.style.left=x+(tags[0].offsetWidth+16)/2+'px';
    }
    function hint() {
      if (busy || S.turn || ['done','redeal'].includes(S.phase)) return;
      const c=S.phase==='play' ? R.choose(S,0,3) : R.chooseBid(S,0,3);
      if (c!=='show' && ['play','name'].includes(S.phase)) {
        const target=S.phase==='name' ? choices : els[S.trick[0]?.[1]];
        flash([els[c],target]);
        if (target===choices) choices.animate([{color:'#ffd257'},{color:'white'}],{duration:700,iterations:2});
        return;
      }
      const action=c==='show' ? c : !c ? 'pass' : c<0 ? 'redeal' : 'bid';
      const b=board.querySelector('[data-action="'+action+'"]');
      if (action==='bid') choices.querySelector('select').value=c;
      if (b) { flash([b]); b.animate([{outline:'4px solid var(--color-brass)'},{outline:'4px solid transparent'}],{duration:700,iterations:2}); }
    }
    function review(trick) {
      if (!S.shown || trick!==S.shown.trick) return '';
      return '<p>'+esc(T.beforeCard+' '+(S.shown.index+1)+' · '+SEAT[S.shown.seat]+' · '+SUIT[S.trump])+'</p>';
    }
    function end(restore) {
      const r=S.result || (S.result = R.score(S));
      if (!restore) {
        totals[r.side]+=r.pts[r.side]; handNo++; dealer=R.next(S.dealer); save();
      }
      render();
      const title=r.made ? T.made : T.missed, team=[T.us,T.them];
      const detail=team[r.side]+' · '+T.bid+' '+S.bid+' · '+T.cardPoints+' '+S.taken[r.side]+' · '+(r.made ? '+' : '')+r.pts[r.side];
      finish(title,r.pts[0]>r.pts[1],'<p>'+esc(detail)+'</p><p>'+esc(T.gamePoints+' · '+team[0]+' '+totals[0]+' · '+team[1]+' '+totals[1])+'</p>',T.nextDeal,()=>newHand());
    }
    function markDecision() {
      const points=[0,0], side=S.bidder%2;
      for (const [i,{trick,winner}] of (S.review || []).entries()) {
        const team=winner%2;
        for (const [,c] of trick) points[team]+=R.value(c);
        if (points[team]<(team===side ? S.bid : 29-S.bid)) continue;
        const row=$('endb').querySelectorAll('.reviewCards')[i];
        row.classList.add('decided28');
        row.querySelector('strong').append(' · '+(team===side ? T.made : T.missed)+' · '+points[side]+'/'+S.bid);
        break;
      }
    }
    return {layout,trick,move,renderBid,hint,review,end,openPiles,markDecision};
  }
  const game28=G==='twentyeight' && makeTwentyEight();

  const phone = matchMedia('(max-width: 760px) and (orientation: portrait)');
   
  const handSize = () => S.hand[0].length + Number(!!play && !!(S.collect || S.trick)?.some(([p])=>!p));
  const twoRows = () => paired ? !stockGame && phone.matches : phone.matches && !TN && !BE && !(MN && !view.national()) && !PIN && S && !S.low && !(KING && S.phase === 'select') && !(TR && S.dummy > 0) &&
    (handSize() > 10 || HR && S.hand[0].length === 8 || MN && S.hand[0].length > 7) && (!DK || S.phase === 'play');
   
   
  const shortPlay = () => game28 ? false : paired ? Soli.sideways() : !TN && !TP && !AT && !MN && !BE && !RO && Soli.sideways() && (S?.phase === 'play' || S?.phase === 'done') && !S.low && !(TR && S.dummy > 0);
   
  let steady = 0;
  const keep = (H,extra) => phone.matches ? (steady = Math.max(steady,H+extra))-extra : H;
  let across = null;  
  function layout() {
    across = null;
     
    const W = board.clientWidth, top = board.getBoundingClientRect().top + scrollY, flat = Soli.sideways();
    if (danish) return whistLayout(W, top, flat);
    if (game28) return game28.layout(W,Soli.height()-top-50,Math.min(12,W*.014));
    if(TN) {
      const height=flat ? Math.max(282,innerHeight-46) : Math.max(390,Math.min(800,Soli.height()-top-42));
      geo=tn.layout(W,height,pack.ratio,flat);
      view.layout(geo.cw,geo.cw<84);
      return;
    }
     
    const regional = !flat && W>=760 && (MN || BE || RO || AT);
    const space = Soli.height()-top-Math.max(8,48-Soli.spare());
    const room = regional ? Math.max(435,space) : MN ? Math.max(366,Soli.height()-top-48) : PT && !flat ? Math.max(326, Soli.height() - top - 50) :
      Math.max(flat ? 290 : 430, Soli.height() + (CH ? 0 : CC ? Math.min(24, Soli.spare()) : Soli.spare()) - top - (flat ? 34 : HOME ? 70 : 64));
    const g = Math.max(5, Math.min(12, W * 0.011));
     
     
    const playing = shortPlay(), short = playing || flat && (DK || FR || TR || HOME || PT || MN || EU || FAMILY || CR || BY);
    board.classList.toggle('short-table',short);
    board.classList.toggle('short-play',playing);
    if (AT) return alpineLayout(W,room,g,flat);
    if (TP) return toepLayout(W,W<760 || flat ? room : Math.max(435,Soli.height()-top-46),g,flat);
    if (CR) {
       
      contract.style.left = short ? '16%' : '';
      contract.style.flexDirection = short ? 'column' : '';
    }
    if (short) {
      const H=innerHeight-42, cx=W/2, cw=playing ? Math.min(60,(H-52)/(2.65*pack.ratio)) : Math.min(MN ? 50 : 56,(H-36)/(3.55*pack.ratio)), ch=cw*pack.ratio;
      geo={W,H,g,cw,ch,cx,cy:(H-ch+46)/2,peek:ch*.30,trim:0};
      board.style.height=H+'px';
      board.style.setProperty('--cw',cw+'px');
      board.style.setProperty('--ch',ch+'px');
      view.layout(cw,true);
      tags.forEach((e,p)=>{
        e.style.left=(p ? W*(2*p-1)/6 : 94)+'px';
        e.style.top=(p ? ch*.42+(BE ? 22 : 15) : H-ch-(CR && playing ? 42 : 22))+'px';
      });
      if (playing) {
        if (offers) offers.forEach((e,p)=>{ if (p) { e.style.left=W*(2*p-1)/6+'px'; e.style.top=ch*.42+46+'px'; } });
        if (CC) { offers[2].style.left=(geo.peek+16+cx-2.08*cw)/2+'px'; offers[2].style.top=ch*.42+60+'px'; }  
      }
      if (CR) contract.style.top = (ch*.42+42)+'px';
      if (DK) dkCall.style.bottom=ch+10+'px';
      if (FR || HOME || PT || MN || EU) contract.style.bottom=ch+12+'px';
      geo.own=94;
      if (CH) { call.style.left=cx+'px'; call.style.top=(ch*.42+H-ch+22)/2+'px'; }  
      if (EU && !playing) offers.forEach((e,p)=>{ if (p) { e.style.left=W*(2*p-1)/6+'px'; e.style.top=ch*.42+46+'px'; } });
      if (EU || FAMILY) { act.style.left=cx+'px'; act.style.top=(EU ? geo.cy+40 : H-ch-55)+'px'; }
      if (box) placeBox();
      return;
    }
     
    const available = regional ? room : phone.matches ? Math.max(344, Soli.height() - top - 48) :
      !flat && W >= 760 ? Math.max(435, Soli.height() - top - 46) : Infinity;
    if (DK) return dkLayout(W,room,g,available);
     
    const eight = CC || HR || SA || BG, wide = eight && W >= 600 && !flat;
    const pad = W < 600 ? (CC ? 226 : HR ? 214 : SA || BG ? 220 : 168)
      : wide ? (CC ? 160 : HR ? 136 : SA ? 166 : 148)
      : CC ? 232 : HR ? 162 : SA ? 214 : BG ? 184 : 124;
    const pairs = TR && (S?.o || rules).mode === 1;
    const cw = RO ? Math.max(43,Math.min(108,(W-8)/6.7,(room-145)/(3.65*pack.ratio))) : paired ? twoRows() ? Math.max(46,Math.min(72,(W-28)/5,(available-90)/(4.16*pack.ratio))) : Math.max(46,Math.min(104,(W-8)/(stockGame ? 5 : 7.2),(room-84)/(3.65*pack.ratio))) : regional && (BE || MN) ? Math.min(120,(W-16)/(BE ? 9 : 8),(room-(BE ? 108 : 100))/(3.65*pack.ratio)) :
      MN ? Math.max(48,Math.min(104,W/6,(room-112)/(3.65*pack.ratio))) : BY ? Math.max(54,Math.min(96,W/5.5,(room-180)/5.5)) : CH ? Math.max(54,Math.min(104,W/5.5,(room-125)/5.25)) : CR ? Math.max(43,Math.min(110,(W-12)/(S?.o.players < 4 ? 8.35 : 6.35),(room-180)/(3.7*pack.ratio))) : PT ? Math.max(44,Math.min(102,W/6.1,(room-105)/5.3)) : pairs ? Math.max(50, Math.min(98, (W-8)/6.4, (room-182)/(4.6*pack.ratio))) : PIN ? Math.max(52,Math.min(96,W/6.6,(room-190)/4.7)) : EU ? Math.max(50, Math.min(108, (W - 20) / 5, (room - 140) / 5.25)) : FAMILY || HOME || TR ? Math.max(50, Math.min(108, (W - 8) / 6.4, (room - 186) / (3.65 * pack.ratio))) : JASS ? Math.max(W < 600 ? Math.min(44, (W - 22) / 8) : 34, Math.min(108, (W - 22) / 8, (room - pad) / (3.65 * pack.ratio))) : Math.max(52, Math.min(108, (W - 2 * g) / 7.2, (room - 20) / (4.4 * pack.ratio)));
     
    const ch = cw * pack.ratio, natural = Math.round(paired ? Math.min(room,ch*(twoRows() ? 4.2 : 3.8)+90) : regional ? Math.min(room,810) : BE && W<760 ? Math.max(406,Math.min(innerHeight-top-6, ch*3.65+186)) : MN ? Math.min(room,700) : BY ? Math.max(508,Math.min(room,730)) : CH ? Math.max(ch*1.42+372,Math.min(room,730)) : CR ? Math.max(469,Math.min(room,710)) : PT ? Math.min(room,680) : PIN ? Math.max(500,Math.min(room,710)) : EU ? Math.max(470, Math.min(room, 690)) : TR ? pairs ? ch*4.6+182 : Math.max(W < 600 && KING && S?.phase === 'select' ? 564 : 415, ch*3.65+154) : FAMILY || HOME ? Math.max(HOME ? 470 : 510, ch * 3.65 + 186) : JASS ? ch * 3.65 + pad : Math.max(ch * 4.4, Math.min(room, ch * 4.9)));
     
     
    const extra = twoRows() ? MN ? ch * .56 : ch + 7 : 0, H = keep(Math.min(natural, available - extra), extra);
    const peek = Math.min(ch * 0.42, W * 0.12), cx = W / 2, cy = RO ? (H-ch*.58+14)/2 : BE ? (H-ch*.58+12)/2 : MN ? (H-ch*.58)/2-5 : phone.matches && JASS ? (H-ch+22)/2 : BY ? (H-ch*.58)/2 : CH ? (H-ch*.58)/2-12 : CR ? (H-ch*.58+18)/2 : PT || paired ? (H-ch*.58)/2 : PIN ? (H-(W < 560 ? 160 : W < 760 ? 228 : ch)+ch*.42+8)/2 : EU ? (H - ch * .58 + 12) / 2 : TR ? (H - ch*.58 + 48)/2 : FAMILY || HOME ? (H - ch * .58 + 68) / 2 : JASS ? ch * 1.52 + pad / 2 + 2 - (wide ? HR ? 18 : CC ? 7 : 12 : 0) : G === 'hearts' ? (H - ch * .8) / 2 : ch * 0.62 + ch * 1.12;
    geo = { W, H, g, cw, ch, cx, cy, extra, peek: BY || CH || CR || PIN ? Math.min(peek,W*.075) : EU ? Math.min(peek, W * .08) : peek };
    board.style.setProperty('--cw', `${cw}px`); board.style.setProperty('--ch', `${ch}px`); board.style.height = `${H + extra}px`;
    view.layout(cw, cw < 84);
    const trim = phone.matches && !EU && !PT && !BE && (!MN || extra) ? Math.max(0,ch*.42-13) : 0;
    geo.trim = trim;
    if ((stockGame || tute) && phone.matches) geo.peek=Math.min(peek,32);
    const pin = (e, x, y) => { if (tags.indexOf(e)>0 || offers && offers.includes(e)) y -= trim; e.style.left = `${x}px`; e.style.top = `${y}px`; e.home = x; e.homeY = y; };
     
    const own = (phone, wide = 160) => geo.own = W < 760 ? phone : cx - wide;
    pin(tags[0], W >= 760 ? cx : Math.max(46, cx - Math.min(W * 0.36, cw * 3.2)), H - ch - 24); pin(tags[1], peek + 46, ch * 0.42 + 16); pin(tags[2], cx, ch * 0.42 + 16); pin(tags[3], W - peek - 46, ch * 0.42 + 16);
    if (CR) {
      for (let p = 1; p < 4; p++) pin(tags[p],W*(2*p-1)/6,ch*.42+21);
       
      pin(tags[0],own(46,170),H-ch-44);
      contract.style.top = (ch*.42+43)+'px';
      if (box) placeBox();
      return;
    }
    if (PT || MN) {
      pin(tags[0],own(MN ? 54 : 42,190),H-ch-26);
      const inset = Math.max(42,cw/2+12);
      for (let p=1; p<4; p++) pin(tags[p],MN ? W*(2*p-1)/6 : p === 2 ? cx : p === 1 ? inset : W-inset,ch*.42+19);
      contract.style.bottom = (ch+extra+12)+'px';
    }
    if (paired) pin(tags[0],own(38,190),H-ch-24);
    if (stockGame || tute) for (let p=1;p<4;p++) pin(tags[p],W*p/4,geo.peek+trim+20);
    if (HOME) contract.style.bottom = (ch+extra+12)+'px';
    if (FAMILY || HOME || TR) {
      pin(tags[0], BE ? Math.min(W/6,108) : HOME && W < 760 ? 56 : phone.matches && extra ? 84 : cx, H - ch - 26);
      for (let p = 1; p < 4; p++) pin(tags[p], W * (2 * p - 1) / 6, ch * .42 + (BE ? 21 : 13));
      if (info) info.style.top = (ch * .42 + 35 - trim) + 'px';
      if (TR) info.style.insetInline = (peek + 8) + 'px';  
      if (PL) { grid.style.top = (ch * .42 + 94) + 'px'; grid.style.bottom = (ch + 47) + 'px'; }
      if (box) placeBox();
    }
    if (BY) {
      for (let p=1;p<4;p++) pin(tags[p],W*(2*p-1)/6,ch*.42+17);
      pin(tags[0],cx,H-ch-72);
      contract.style.bottom=(ch+10)+'px';
      if (box) placeBox();
      return;
    }
    if (CH) {
      pin(tags[0],own(32),H-ch-25);
      for (let p=1;p<4;p++) pin(tags[p],W*(2*p-1)/6,ch*.42+17);
      contract.style.bottom=(ch+10)+'px';
      pin(call,cx,cy);
      if (box) placeBox();
      return;
    }
    if (JASS || EU) {
      pin(tags[0], own(CC ? 30 : HR ? 28 : SA ? 32 : BG ? 28 : EU ? 44 : 46), H - ch - (SA ? 34 : EU ? 31 : 26));
      for (let p = 1; p <= 3; p++) pin(tags[p], W * (2 * p - 1) / 6, ch * 0.42 + 17);
      contract.style.bottom = (ch + extra + (SA ? 20 : BG ? 14 : 12)) + 'px';
      if (HR) counter.style.top = (ch*.42+49)+'px';
      if (offers) for (let p = 1; p < 4; p++) pin(offers[p], W * (2 * p - 1) / 6, ch * 0.42 + 49);
      if (box) placeBox();
    }
    if (PIN) {
      for (let p = 1; p < 4; p++) pin(tags[p],W*(2*p-1)/6,ch*.42+20);
      if (box) placeBox();
      return;
    }
    if (G === 'hearts') {
      for (let p = 1; p < 4; p++) pin(tags[p], cx + (p - 2) * (W - 2 * peek) / 3, ch * .42 + 16);
      pin(tags[0], cx, H - ch * 1.22 - 23);
      pin(act, cx, cy + (extra ? 22 : 42));
    } else if (EU) pin(act, cx, cy + 40);
    else if (FAMILY) pin(act, cx, H - ch - 55); else pin(act, Math.min(W - 70, cx + Math.min(W * 0.34, cw * 3)), H - ch - 30);
  }
  function describe() {
    const us = S.g === 'hearts', d = S.handNo, k = Math.min(d, 7);
    let title = T.dealOf + ' ' + (d + 1), note = us ? T.american : T.dutch;
    if (S.g === 'kierki') {
      title = S.low ? T.lottery : title + ' z ' + S.o.deals + ' · ' + T.names[k];
      note = S.low ? (S.base ? T.base + ' ' + NAME[S.base % 13] : T.open) + ' · +800 / +500' : T.costs[k];
      if (S.trump >= 0) title += ' ' + SUIT[S.trump];
      if (!S.low && S.phase === 'play') note += ' · ' + T.trick + ' ' + (S.tricks + (S.collect ? 0 : 1));
      if (d === 6) note = T.all + '\n' + note;
    } else title += S.o.target ? ' · ' + T.target + ' ' + S.o.target : ' / 8';
    const whole = s => Soli.dotted(view.text(s));
    info.innerHTML = '<b>' + whole(title) + '</b><span>' + whole(note) + '</span>';
     
    tags[0].hidden = S.phase === 'pass' || !!S.low && !!say.textContent;
    if (!grid) return;
    grid.hidden = !S.low;
    if (!S.low) return;
    grid.innerHTML = SUIT.map((symbol, s) => {
      let col = '<b>' + view.text(symbol) + '</b>';
      for (let v = 13; v; v--) {
        const on = v >= S.low[s] && v <= S.high[s], base = v === S.base;
        col += '<span class="' + (on ? 'laid' : '') + (base ? ' base' : '') + '">' + (on || base ? NAME[v % 13] : '') + '</span>';
      }
      return '<div>' + col + '</div>';
    }).join('');
  }
   
  let waitSince = 0, waitTimer;
  let calling = false;  
  function showTurn() {
    clearTimeout(waitTimer);
    if (calling) return;
    const play = S?.phase === 'play';
    if (!S || S.phase === 'done' || S.collect || (play ? myTurn() : !S.turn)) {
      waitSince = 0;
      if (say.classList.contains('waiting')) tell('');
      return;
    }
    waitSince || (waitSince = performance.now());
    const delay = 950 - (performance.now() - waitSince);
    if (play && !say.classList.contains('waiting') && delay > 0) { waitTimer = setTimeout(showTurn, delay); return; }
    tell(T.turnOf.replace('{}', SEAT[S.turn]), false, true);
  }
   
   
  function stockScale({W,cx,cw,ch,peek}) {
    return Math.min(W<600 ? .68 : .86,(cx-peek-6-cw*.56)/(ch+cw*.6));
  }
  function around(set,put) {
    const { W, H, cw, ch, cx, g, peek, extra } = geo, small = !thirds || W >= 600, size = small ? peek/ch : 1, cb = cw*size, top = extra ? 13 : ch*.42;
    const place = (c,x,y,z,rot,tilt) => { if (put.has(c)) return; set(c,x,y,false,z,rot); Object.assign(put.get(c),{size:size < 1 ? size : 0, tilt}); };
    const tilts = [0,-2,1.5,-1,2.2,-1.6,.8,-2.2,1.2,-.6], heap = (p,x,y,dx,dy,whole) => S.won[p].forEach((c,i) => {
      const n = Math.floor(i/(S.o.double ? 8 : 4));
      place(c,x+n*dx,y+n*dy,20+i,p%2,tilts[n]);
      if (whole) put.get(c).size = 0;
    });
     
    const inset = (cw-cb)/2;
    const row = stockGame ? S.o.double ? 4 : 3 : extra ? 5 : 10, width = cw+Math.min(cw+g,(W-cw-(extra ? 6 : 8))/(row-1))*(row-1), right = cx+width/2+(extra ? 6 : 14), free = W-right-cw-3, rise = extra ? 27 : ch*.3;
    if (!thirds && !S.hand[0].length && S.phase==='done') {
       
       
      const half=Math.max(12,tags[0].offsetWidth/2);
      const x=Math.max(tags[0].offsetLeft,peek+8+half)+half+12;
      heap(0,x-inset,tags[0].offsetTop-ch/2,1.5,0);
    } else if (free >= 0) heap(0,right,H-ch-4+(extra || 0),Math.min(4,free/9),0,true); else heap(0,W-cw-13,H-ch-4-rise,1,0,true);
     
    const high = small ? ch*(size-1)/2+(thirds ? 0 : 3) : top-ch, step = small ? cb*.52 : Math.min(cb*.25,W*.056), hand = S.hand[2], span = hand.length && cb+step*(hand.length-1);
    hand.forEach((c,i) => place(c,cx-span/2+i*step-inset,high,100+i,0));
    heap(2,cx+span/2+(small ? 14 : 7)-inset,high,small ? 4 : 2,0);
     
    const rows = stockGame ? S.o.double ? 3 : 2 : 9, insetX = peek/2+(thirds ? 0 : 3);
    const space = Math.max(extra ? 40 : 12,free < 0 ? rise+12 : 12);
    for (const p of [1,3]) {
      const from = tags[p].offsetTop+tags[p].offsetHeight/2+(thirds ? 5 : 8);
      const to = H-ch-(!thirds ? space : p === 1 ? extra ? 40 : 12 : free < 0 ? rise+12 : 12);
      const move = small ? 3 : 1.5, gap = small ? 12 : 7;
      const each = Math.max(2,Math.min(cb*(small ? .52 : .42),(to-from-2*cb-gap-9*move)/rows));
      const edge = small ? insetX : peek-ch/2, x = (p === 1 ? edge : W-edge)-cw/2, lift = (cb-ch)/2;
      S.hand[p].forEach((c,i) => place(c,x,from+i*each+lift,100+i,1));
      heap(p,x,from+rows*each+cb+gap+lift,0,move);
    }
  }
   
  let lined = false;  
   
   
   
  const COUNTED = TR && !KING || HOME || EU || G === 'spades' || G === 'callbreak' || G === 'watten', TILT = [0, -2.2, 1.6, -.8, 2.4, -1.5, .9];
  const twoLines = () => RK && !board.classList.contains('short-table');  
  function heaps() {
    const { W, H, cw, ch, cx, cy, trim = 0, peek } = geo, narrow = W < 760, gap = narrow ? 7 : 14;
     
    const size = W < 600 ? 1 : Math.min(peek, ch * .42 - trim) / ch, cb = cw * size, part = size < 1 ? .52 : .42;  
    const cards = S.trick.length + [...S.hand, ...S.won].reduce((n, h) => n + h.length, 0), seats = S.hand.filter((h, p) => h.length || S.won[p]?.length || [...S.trick, ...S.last || []].some(([q]) => q === p)).length || 4;
    const full = Math.max(2, Math.ceil(cards / seats)), hand = PIN ? H - geo.hand - 5 : H - ch - 4;
    const long = (n, most) => cb + Math.min(cb * part, (most - cb) / Math.max(1, n - 1)) * Math.max(0, n - 1);
     
    const gapped = Math.min(cw + geo.g, (W - cw - 8) / Math.max(1, full - 1)), end = cx + (cw + gapped * (full - 1)) / 2 + gap, beside = !geo.extra && end + cw + 4 <= W;
    const mine = beside ? { x: end, y: hand } : { x: W - cw - 3, y: hand - ch * .42 };
     
    const aside = beside || DK && !S.won[0].length ? 0 : cw + 5;
    if (geo.aside !== aside) board.style.setProperty('--heap', (geo.aside = aside) + 'px');
     
     
    const rim = Math.max(0, ch * .42 - trim), low = hand - 6, foot = Math.max(beside ? 0 : ch * .42, DK ? 62 : narrow ? TP ? 90 : 36 : 0) + (twoLines() ? 18 : 0);
    const side = (p, above = 0) => {
      const top = Math.max(above, rim + (BE || TP || EU || DK && innerWidth < 390 ? 40 : 23)), flat = board.classList.contains('short-table'), right = low - foot - (EU || flat ? 21 : 0), most = p === 1 ? low : right;  
      const span = PT || MN ? Math.min(ch * 2.2, H - ch * 2.42 - 95) : AT || TP || DK || BY || CH || JASS || EU || PIN || CR || TR ? ch * 2.5 : H - ch * 2.6;
       
      const len = Math.max(cb, Math.min(span, right - top - gap - cb)), all = long(full, len), mid = AT || TP || DK || BY || CH || JASS || EU || PIN || CR || TR || PT || MN ? cy : H / 2 - ch * .8;
      return { at: Math.max(top, Math.min(mid - all / 2, (flat ? right : low - foot) - gap - cb - all)), len, most, top };
    };
     
    const strip = (p, n, above) => { const { at, len } = side(p, above), tall = long(n, len); return { y: at, step: n > 1 ? (tall - cb) / (n - 1) : 0 }; };
     
    const middle = p => p === 1 ? peek - ch * size / 2 : W - peek + ch * size / 2;
    const topHeap = () => Math.max(4, cx - (cb + Math.min(size < 1 ? cb * part : cw * .36, W * .56 / (full - 1)) * (full - 2)) / 2 - gap - cb);
    const lay = (w, p, put) => {
      if (!w.length) return;
      let x, y, dx = 0, dy = 0;
      const room = (space) => { const step = Math.min(narrow ? 4 : 7, space / Math.max(1, full - 1)); return COUNTED && step > 2.4 ? step : 0; };
       
      if (!p) { ({ x, y } = mine); dx = beside ? room(W - 4 - cw - x) : 0; }
      else if (p === 2) {
        const left = topHeap();
        x = left - (cw - cb) / 2; y = size < 1 ? ch * (size - 1) / 2 : ch * .42 - ch - trim; dx = -room(left - 4);
      }
      else {
        const { at, len, most } = side(p), tall = long(full - 1, len), edge = at + tall + gap;
        x = middle(p) - cw / 2; y = edge + (cb - ch) / 2;
        dy = room(most - edge - cb);
      }
      w.forEach((c, i) => {
        if (put.has(c)) return;
        const k = Math.floor(i / seats), d = Math.min(i, 24) * .22;
        put.set(c, { x: x + k * dx - (dx ? 0 : d), y: y + k * dy - (dy ? 0 : d), up: false, z: 20 + i, rot: p % 2, tilt: TILT[(k * 5 + p) % TILT.length], size: p && size < 1 ? size : 0 });
      });
    };
    return { side, strip, lay, middle, size, cb, mine, left: topHeap() + cb, room: p => long(full - 1, side(p).len) };
  }
   
   
  function turnOver(heap, at, put, sorted) {
    const { W, cw, ch, cx, trickScale: k = 1 } = geo, home = board.getBoundingClientRect(), covered = p => sorted((S.hand[p] || []).filter(c => put.has(c) && !put.get(c).up));
    const lay = (h, s, x, y, dx, dy, rot) => h.forEach((c,i) => put.set(c, { x:x+i*dx-cw/2, y:y+i*dy-ch/2, up:true, z:100+i, rot, scale:s }));
    const fan = (n, wide, room) => n > 1 ? Math.min(wide*.5, (room-wide)/(n-1)) : 0, middle = grid && !grid.hidden && grid.getBoundingClientRect();
    for (const p of [1,3]) {
      const h = covered(p); if (!h.length) continue;
      let free = (p === 1 ? at[1][0] : W-at[3][0]-cw) + cw*(1-k)/2;  
      if (middle) free = Math.min(free, p === 1 ? middle.left-home.left : home.right-middle.right);
      const s = Math.min(1, (free-10)/ch), wide = cw*s, { at:start, top } = heap.side(p), room = heap.room(p);
       
      const pair = AT && h.length === 2 && room < wide*1.5;
      const step = pair ? Math.max(0, Math.min(wide+6, room+start-top-wide)) : fan(h.length, wide, Math.max(wide, room));
      const rise = pair ? Math.max(0, wide+step-room) : 0;
      lay(h, s, p === 1 ? 3+ch*s/2 : W-3-ch*s/2, start-rise+wide/2, 0, step, 1);
    }
    const h = covered(2); if (!h.length) return;
     
    if (info) info.style.visibility = KING && !board.classList.contains('short-table') ? 'hidden' : '';
    let roof = at[2][1]+ch*(1-k)/2;
    for (const line of [info,contract,counter]) if (line?.offsetWidth && line.textContent.trim() && line.style.visibility !== 'hidden') {
      const top = line.getBoundingClientRect().top-home.top;
      if (top < geo.cy) roof = Math.min(roof, top);
    }
    const s = Math.max(.5, Math.min(1, (roof-7)/ch)), wide = cw*s, most = S.won[2]?.length ? 2*(cx-heap.left-6) : W*.6;
    const name = tags[2];
    let step = fan(h.length, wide, Math.max(wide, most)), all = wide+step*(h.length-1), left = cx-all/2;
    if (G === 'wiezen' && innerWidth < 390) {
       
      const start = Math.max(heap.left + 7, tags[1].offsetWidth + 16), end = W - name.offsetWidth - 16;
      step = fan(h.length, wide, Math.max(wide, end - start));
      all = wide + step * (h.length - 1);
      left = Math.max(start, Math.min(cx - all/2, end - all));
    } else if (RENT && !S.lanes && W < 760) {
       
       
      ro.render(S,geo);
      const start = tags[1].getBoundingClientRect().right-home.left+7;
      const end = tags[3].getBoundingClientRect().left-home.left-7;
      left = Math.max(start, Math.min(left, end-all-9-name.offsetWidth));
    } else if (W < 760) {
       
      const side = (tag,edge) => { const r = tag.getBoundingClientRect(); return r.width && r.bottom-home.top > 3 && r.top-home.top < 3+ch*s ? r[edge]-home.left : null; };
      const a = side(tags[1],'right'), b = side(tags[3],'left');
      const start = a === null || a > cx ? 3 : a+7, end = b === null || b < cx ? W-3 : b-7;
      if (h.length > 1 && all > end-start) { step = Math.max(12, (end-start-wide)/(h.length-1)); all = wide+step*(h.length-1); }
      left = Math.max(start, Math.min(left, end-all));
    }
    lay(h, s, left+wide/2, 3+ch*s/2, step, 0, 0);
    across = [name.style.left, name.style.top];
    name.style.left = left+all+9+name.offsetWidth/2+'px'; name.style.top = 3+ch*s*(G === 'wiezen' && innerWidth < 390 ? .25 : .5)+'px';
  }
   
  const ownPlace = () => {
    if (game28) return {top:geo.H+9,bottom:geo.H+9};
    if (stockGame || tute) return null;
    const held = S.out !== 0 && S.hand[0].length, right = held ? geo.W-geo.first+10 : S.won[0]?.some(c => !S.last.some(([,x]) => x === c)) ? geo.W-geo.heap.mine.x+10 : 0;
    return held && !(Soli.sideways() && geo.first > 290) ? null : { top:geo.H-(PIN ? geo.hand+5 : geo.ch+4), bottom:board.clientHeight, left:0, right };
  };
  function render() {
    if (danish) return whistRender();
    if (across) { [tags[2].style.left, tags[2].style.top] = across; across = null; if (info) info.style.visibility = ''; }
    if (tute) board.classList.toggle('tuteWon',!!S?.tute);
    if (busy) board.querySelectorAll('.hint').forEach(e => e.classList.remove('hint'));
    if (!!geo.extra !== !!twoRows() || !!shortPlay() !== board.classList.contains('short-play')) layout();
    if (CR && S) players.resize(S.o.players, S.o.players === 4);
    if (TR && S) {
      players.resize(S.buried?3:4, !!S.teams);
      SEAT.splice(0,4,...players.names);
      if (S.buried) SEAT.splice(2,0,'');
    }
    const { W, H, cw, ch, cx, cy, g } = geo, put = new Map(), set = (c, x, y, up, z, rot = 0, tilt = 0) => put.set(c, { x, y, up, z, rot, tilt });
     
    const own = view.national(), seen = new Set();
     
    const lying = !S ? [] : S.trick.length ? S.trick : S.collect || S.phase === 'done' && !(AT && S.result.why === 'go') && (TP ? S.decided : S.last) || [];
     
    const faces = (cards, w = cw, h = ch, lifted = 0) => { if (!own) Soli.faces(cards.filter(c => put.get(c)?.up).map(c => { seen.add(c); return [els[c], put.get(c).x, put.get(c).y + (picks.includes(c) ? lifted : 0)]; }), w, h); };
    if (S) {
      if (FAMILY) describe();
       
      const order = (c) => game28 ? su(c)*10-R.rank(c) : TN ? su(c)*20-Table.pw(c) : TP ? su(c)*20+R.power(c) : paired ? c : MN ? su(c)*20-R.rank(c) : DK ? (4-R.color(S,c))*30-R.rank(c,S.trump) : BY ? (R.suit(S,c)===4 ? 0 : [2,0,1,3].indexOf(su(c))+1)*30-R.rank(S,c) : CH ? su(c)*20-R.rank(c,S.trump) : CR ? su(c)*20+R.value(c) : PT ? c === S.up ? -1 : su(c)*10+9-R.rank(c) : PIN ? pinOrder(c) : EU && S.trump >= 0 ? R.suit(S.trump,c) * 20 + R.rank(S.trump,c) : su(c) * 20 + (rk(c) === 0 ? 13 : rk(c)), mine = [...(AT ? R.visible(S,0) : S.hand[0])].sort((a, b) => SA ? su(b)*20 + R.strength(S,b) - su(a)*20 - R.strength(S,a) : order(a) - order(b));
      const gap = PT && mine[0] === S.up && mine.length > 1 ? cw+g : 0, steps = mine.length-1-Number(!!gap);
      const sp = Math.min(cw + g, (W - cw - 8 - gap) / Math.max(1,steps)), x0 = Math.max(4, cx - (cw + gap + sp * steps) / 2);
      geo.first = x0;
      if (own && !geo.extra && (TN || BE || phone.matches || DK || G === 'hearts' || TR || PT || MN)) mine.forEach((c, i) => els[c].classList.toggle('overlap', sp < cw && i < mine.length - 1 && (!gap || i > 0)));
      const blind = TP ? S.fold[0] && S.phase !== 'done' : RENT ? S.hidden && !S.chooser : AT ? S.wat && ['schlag','trump'].includes(S.phase) && S.fore!==0 && S.dealer!==0 : MN && G === 'manillen' && S.dealer === 2 && S.taker < 0 || EU && S.up === 52 && S.phase === 'trump' && !S.dealer;
      if (PIN) {
        const low = board.classList.contains('short-play'), rows = mine.length > 6 && W < 760 && !low ? 2 : 1, n = Math.ceil(mine.length/rows);  
        const width = low ? cw : Math.min(cw, (W-10)/Math.max(n,1)-5, rows === 2 ? W > 560 ? 76 : S.phase === 'meld' ? 43 : 52 : 96), height = width*pack.ratio;
        const space = rows*height + (rows-1)*7;
        board.style.setProperty('--pinWidth',width+'px'); geo.hand = space;
        mine.forEach((c,i) => {
          const row = Math.floor(i/n), len = row ? mine.length-n : n, step = width + (rows === 2 ? 5 : g);
          set(c,cx-width/2+(i%n-(len-1)/2)*Math.min(step,(W-width-10)/Math.max(1,len-1)),
            H-space-5+row*(height+7)-(picks.includes(c) ? 4 : 0),true,300+i);
        });
        Soli.cardPrint(board, Math.min(cw, width)); faces(mine, width, height, 4);
      } else if (geo.extra) {
        const per = Math.ceil(mine.length / 2);
        mine.forEach((c,i) => {
          const row = Math.floor(i / per), n = row ? mine.length - per : per;
          const step = Math.min(cw + g, (W - cw - 6) / Math.max(1,n - 1));
          if (own) els[c].classList.toggle('overlap', step < cw && i % per < n - 1);
          set(c, cx - cw/2 + (i % per - (n-1)/2) * step,
            H - ch - 4 + row * geo.extra - (picks.includes(c) ? 5 : 0), true, 300+i);
        });
      } else if (S.out !== 0) mine.forEach((c, i) => set(c, x0 + (gap && i ? gap+(i-1)*sp : i*sp), H - ch - 4 - (picks.includes(c) ? ch * 0.22 : 0), !blind, 300 + i));
      if (!PIN) faces(mine, cw, ch, geo.extra ? 5 : ch * .22);
       
       
       
      const heap = geo.heap = heaps(), side = (p, h, above) => {
        const { y, step } = heap.strip(p, h.length, above), x = heap.middle(p) - cw / 2;
        h.forEach((c, i) => set(c, x, y + i * step + (heap.cb - ch) / 2, false, 100 + i, 1)); };
      if (PT || MN) {
        const open = S.hand[S.dealer].includes(S.up);
        tags[0].style.left = (tags[0].home = open && !S.dealer ? x0+cw/2 : geo.own)+'px';
        for (let p=1; p<4; p++) {
          const show = open && S.dealer === p, h = S.hand[p].filter(c => c !== S.up);
          if (p === 2) {
            const step = Math.min(cw*.36,W*.4/10), span = cw+step*(h.length-1);
            const trumpX = cx + Math.max(44,cw*.68);
            const left = show ? trumpX-span-8 : cx-span/2;
            h.forEach((c,i) => set(c,left+i*step,-ch*.58-(geo.trim||0),false,100+i));
            geo.trumpRight = show ? trumpX + cw : 0;
            if (show) set(S.up,trumpX,4,true,200);
          } else {
            side(p, h, show ? ch*1.42+46 : 0);
            if (show) set(S.up,p === 1 ? 12 : W-cw-12,ch*.42+38,true,200);
          }
        }
        if (MN) {
          const times = S.result?.times || R.factor(S);
          const name = S.taker < 0 ? '' : S.trump === 4 ? T.noTrump : T.trump+' '+SUIT[S.trump];
          contract.innerHTML = view.text(name+(name && times > 1 ? ' ×'+times : ''));
          contract.title = S.taker < 0 ? '' : SEAT[S.taker]+' · '+(pack.suits[S.trump] || T.noTrump);
        } else {
          contract.textContent = T.trump+' '+SUIT[S.trump];
          contract.title = pack.suits[S.trump];
        }
        board.style.setProperty('--step',sp+'px');
      } else if (paired) {
        around(set,put);
        if (S.deck?.length) {
           
          const narrow = W < 600, left = geo.peek+9, size = stockScale(geo);
          const y = narrow ? geo.peek+40+ch*size/2 : cy, x = left+ch*size/2;
          S.deck.forEach((c,i) => {
            set(c,x-cw/2+(i ? .52*ch*size : 0),y-ch/2-i*.09,!i,50+i,i ? 0 : 1);
            put.get(c).size=size;
          });
        }
      }
      else if (!(PIN && S.phase === 'meld')) {
        if (S.out !== 1) side(1, S.hand[1]);
        if (S.out !== 3) side(3, S.hand[3]);
        const tsp = Math.min(cw * 0.36, (W * 0.56) / Math.max(1, S.hand[2].length)); if (S.out !== 2) S.hand[2].forEach((c, i) => set(c, cx - (cw + tsp * (S.hand[2].length - 1)) / 2 + i * tsp, ch * 0.42 - ch - (geo.trim || 0), false, 100 + i));
      }
      if (CR && S.o.players === 2 && S.phase === 'play')
        S.stock.forEach((c,i) => set(c,W*.16-cw/2+i,(board.classList.contains('short-play') ? Math.min(cy-ch/2,H-2*ch-59) : cy-ch/2)-i,false,200-i));
      if (EU && S.phase === 'trump' && S.passes < 4)
        set(S.up, cx - cw / 2, S.up === 52 ? ch * .42 + 36 : board.classList.contains('short-table') ? ch * .52 + 31 : cy - ch - 3, true, 400);
      if (SA && S.phase === 'trump' && S.stage !== 'raise') set(S.up, cx - cw / 2, ch * .42 + 75 - geo.trim, true, 400);
      if (HR && S.phase === 'trump' && mine.length) {
        const i = ((S.dealer+3)%4)*2;
        for (let j=0; j<2; j++) set(S.stock[i+j],cx+cw*(j-1)+g*(j-.5),H-2*ch-13,false,200+j);
      }
      if (FR && S.phase === 'trump') set(S.up, (Soli.sideways()?W*.30:cx) - cw / 2, ch * 0.42 + (Soli.sideways()?46:64), true, 400);
       
      const at = [[cx - cw / 2, cy + ch * 0.08], [cx - cw * 1.55, cy - ch * 0.5], [cx - cw / 2, cy - ch * 1.08], [cx + cw * 0.55, cy - ch * 0.5]];
      if (G === 'spades' || G === 'callbreak') {
         
        const shift = Math.max(0, ch * .42 + 35 - at[2][1]);
        for (const pos of at) pos[1] += shift;
      }
      if (CH) { at[0][1]-=ch*.06; at[2][1]+=ch*.06; }
      if (TP) toepTrick(at);
      if (TR && S.dummy > 0) {
        const h = S.hand[S.dummy].slice().sort((a,b) => order(a)-order(b)), step = Math.min(cw+g,(W-cw-8)/Math.max(1,h.length-1));
        h.forEach((c,i) => {
          if (own) els[c].classList.toggle('overlap',step<cw && i<h.length-1);
          set(c,cx-cw/2+(i-(h.length-1)/2)*step,ch*.42+64,true,300+i);
        });
        faces(h);
        for (const a of at) a[1] += (H+ch*.42-6)/2-cy;
      }
       
      if (board.classList.contains('short-play')) {
         
         
        const top = ch*.42+32, bottom = H-ch-10;
        at.forEach((pos,p) => {
          pos[0] = cx + [0,-2.08,-1.03,1.05][p]*cw;
          pos[1] = p===2 ? top : !p ? bottom-ch : (top+bottom-ch)/2;
        });
      }
      if (BE && board.classList.contains('short-table')) {
         
        const top = ch*.42+36, bottom = H-ch*2-10;
        at[2][1] = top; at[0][1] = bottom; at[1][1] = at[3][1] = (top+bottom)/2;
      }
      if (game28) game28.trick(at);
      else if (DK && phone.matches && dkTrick(at)) geo.low = 0;
      else if ((phone.matches && !TN && !TP && !BE && !AT && !PT && !EU) || (SA || EU) && !Soli.sideways()) {
         
         
        if (DK) dkHead();
        const top = stockGame || tute ? geo.peek+40 : DK ? Math.max(innerHeight <= 640 ? 78 : 94, dkPanel.offsetTop+dkPanel.offsetHeight+5) : SA || EU ? ch*.42 + 70 - geo.trim : MN ? Math.max(48, parseFloat(tags[2].style.top) + 14) : 48 + (BY ? 42 : FAMILY ? 46 : TR && S.dummy > 0 ? ch+52 : TR || CC ? 31 : CR ? 53 : 0) + (RO ? 3 : 0);
        const mid = tags[0].homeY != null && Math.abs(parseFloat(tags[0].style.left)-cx) < cw;  
        const bottom = Math.min(mid ? tags[0].homeY-10 : H, SA ? H-ch-96 : EU ? H-ch-50 : PIN ? H-geo.hand-100 : H-ch-(DK ? 60 : BY || JASS || CH || HOME ? 81 : CR ? 64 : paired ? 34 : geo.extra ? 43 : 75));
        const scale = Math.max(.5,Math.min(1,(bottom-top)/(ch*2.16)));
         
        if (SA) geo.meldTop = (top+bottom+ch*scale)/2 + 5;
        at.forEach(pos => { pos[1] = (top+bottom)/2 + (pos[1]+ch/2-cy)*scale - ch/2; });
        if (DK && bottom-top < ch*scale*2.16) {
           
          at[2][0] -= cw*scale*.56;
          at[0][0] += cw*scale*.56;
          at[2][1] = top - ch*(1-scale)/2;
          at[0][1] = bottom - ch*(1+scale)/2;
          if (bottom-top < ch*scale) for (const pos of at) pos[1] = Math.max(pos[1], top+3-ch*(1-scale)/2);  
        }
        geo.trickScale = scale;
         
        const row = Math.min(1, (bottom-top)/(ch*1.16), (W-geo.peek*2-16)/(cw*4.24));
        if (scale < .72 && row > scale*1.25 && !(TR && S.dummy > 0)) {
          const room = bottom-top-ch*row;
          at.forEach((pos,p) => { pos[0] = cx + [.02,-2.12,-1.05,1.09][p]*cw*row - cw*(1-row)/2; pos[1] = top + room*[1,.5,0,.5][p] - ch*(1-row)/2; });
          geo.trickScale = row;
        }
      } else {
        geo.trickScale = 1;
         
        const name = tags[0], hand = H-ch, low = at[0][1]+ch;
        const between = name.homeY != null && Math.abs(parseFloat(name.style.left)-cx) < (cw+name.offsetWidth)/2;
        if (DK) {
          dkHead();
          const over = dkPanel.offsetLeft < cx && dkPanel.offsetLeft+dkPanel.offsetWidth > cx;  
          const down = over ? Math.max(0, dkPanel.offsetTop+dkPanel.offsetHeight+4-at[2][1]) : 0;
          for (const pos of at) pos[1] += down;
          geo.low = at[0][1]+ch; geo.side = at[3][1]+ch;
        }
        if (PIN) pinLine();
         
        let line = Infinity;
        if (contract?.offsetWidth && !Soli.sideways()) {
          const r = contract.getBoundingClientRect(), b = board.getBoundingClientRect();
          if (r.top-b.top > cy && Math.abs((r.left+r.right)/2-b.left-cx) < (cw+r.width)/2) line = r.top-b.top;
        }
         
        const foot = line - (between && name.homeY < line ? 20 : 0);
        const up = Math.max(0, between ? low+20-hand : 0, low-foot);
         
        at[0][1] -= up; at[1][1] -= up/2; at[3][1] -= up/2; at[2][1] -= Math.max(0, up-ch*.16+3);
        if (!up && tags[2].homeY && !Soli.sideways()) at[2][1] = Math.max(at[2][1], tags[2].homeY+(stockGame || tute ? 20 : 10));
        if (between) name.style.top = (geo.nameY = Math.max(name.homeY, low-up+10))+'px';
         
         
      }
      if (HR && level === 1 && S.o.count && S.phase === 'play') {  
        const top = at[2][1] + ch*(1-geo.trickScale)/2, down = Math.max(0, tags[2].homeY+32-top);
        at[2][1] += down; counter.style.top = Math.min(ch*.42+49, top+down-13)+'px';
      }
      if (G === 'whistro' && !Soli.sideways()) at[2][1] += Math.max(0, tags[2].homeY+48-at[2][1]-ch*(1-geo.trickScale)/2);  
       
      const edges = p => [at[p][0]+cw*(1+geo.trickScale)/2, at[p][1]+ch*(1-geo.trickScale)/2, at[p][1]+ch*(1+geo.trickScale)/2];
      if (stockGame && W<600) {
         
        const lower = geo.peek+40+ch*stockScale(geo)+6;
        const down = Math.max(0,lower-edges(1)[1]);
        at[1][1]+=down; at[3][1]+=down;
      }
      if (treseta && tags[2].homeY!=null) at[2][1] += Math.max(0,tags[2].homeY+20-edges(2)[1]);
      geo.partner = edges(2); geo.mine = edges(0); geo.at = at;
      if (BE) {
         
         
        const open=[1,2,3].filter(p=>R.exposed(S,p)), under=twoLines() ? 12 : 0;
        const extra=open.length?Math.max(0,ch*.42+36+under+open.length*(ch+4)-at[2][1]):0;
        board.style.height=H+extra+'px';
        tags[0].style.top=H+extra-ch-26+'px';
        heap.mine.y+=extra;  
        for(const c of mine) put.get(c).y+=extra;
        for(const pos of at) pos[1]+=extra;
        open.forEach((p,row)=>{
          const h=S.hand[p].slice().sort((a,b)=>order(a)-order(b)), step=Math.min(cw+g,(W-cw-8)/Math.max(1,h.length-1));
          h.forEach((c,i)=>{
            if (own) els[c].classList.toggle('overlap',step<cw && i<h.length-1);
            set(c,cx-cw/2+(i-(h.length-1)/2)*step,ch*.42+35+under+row*(ch+4),true,260+i);
          });
          faces(h);
        });
        board.style.setProperty('--open-space',extra+'px');
      }
      if (S.buried) S.kitty.forEach((c,i)=>set(c,cx-cw*.95+i*cw*.3,-ch*.62,false,100+i));
      if(RO && !S.lanes && !phone.matches) {
        const top=ch*.42+63, bottom=H-ch-53;
        const scale=Math.min(1,(bottom-top)/(ch*2.18));
        at.forEach(pos=>pos[1]=(top+bottom)/2+(pos[1]+ch/2-cy)*scale-ch/2);
        geo.trickScale=scale;
      }
      if (double && S.o.double) {
         
        const margin=geo.peek+12, stock=S.deck.length ? (1.02*ch+cw/2)*stockScale(geo)+6 : 0;
        const top=geo.peek+40, bottom=H-ch-42, room=W-2*margin-stock;
        const size=Math.min(.82,room/(cw*4.38),(bottom-top)/(ch*2.08));
        const dx=cw*size*1.1, dy=ch*size*1.07, x=cx+stock/2, y=(top+bottom)/2;
        geo.trickScale=size;
        lying.forEach(([p,c],i)=>{
          const second=i<4 ? -.5 : .5;
          set(c,x-cw/2+dx*[second,-1.5,second,1.5][p],y-ch/2+dy*[.5,second,-.5,second][p],true,400+i);
        });
      } else lying.forEach(([p, c], i) => set(c, at[p][0], at[p][1], !(RK && S.covered && !i), 400 + i));
      if(RENT && S.lanes) ro.layout(S,geo,put);
      if (TP) toepCards(put,set);
      if (heap.size < 1 && !paired) for (const p of [1,2,3]) {
        const h = (S.buried && p === 2 ? S.kitty : S.hand[p]).filter(c => put.has(c) && !put.get(c).up), all = h.map(c => put.get(c)); if (!h.length) continue;
        if (p === 2) {
          const mid = (all[0].x+all.at(-1).x)/2, step = Math.min(cw*heap.size*.52, h.length > 1 ? all[1].x-all[0].x : cw);
          all.forEach((v,i) => { v.x = mid+(i-(h.length-1)/2)*step; v.y = ch*(heap.size-1)/2; });
        }
        for (const v of all) v.size = heap.size;
      }
      if (!S.low && !paired) S.won.forEach((w, p) => heap.lay(w, p, put));
      if (game28 && S.phase==='done' && !S.collect) game28.openPiles(put);
      if (treseta && S.phase==='done' && !S.collect) {
         
        S.won.forEach((pile,p)=>{
          const cards=pile.filter(c=>!S.last.some(([,id])=>id===c));
          const side=p%2, roof=tags[2].homeY ?? 56, low=tags[0].homeY ?? H-54;
          const right=!p && W>=900;
          const size=Math.min(.68,(p===2 ? roof-19 : W<600 ? 38 : p || right ? 68 : 30)/ch);
          const span=side ? low-roof-42-ch*size : W*(right ? .26 : .65)-cw*size;
          const step=Math.min((side ? ch*.23 : cw*.55)*size,span/Math.max(1,cards.length-1));
          cards.forEach((c,i)=>{
            const shift=(i-(cards.length-1)/2)*step;
            const x=side ? (p===1 ? 7+cw*size/2 : W-7-cw*size/2) : (right ? W*.82 : cx)+shift;
            const y=side ? (low+roof)/2+shift : p===2 ? roof-17-ch*size/2 : low+13+ch*size/2;
            set(c,x-cw/2,y-ch/2,true,100+i);
            put.get(c).size=size;
          });
        });
      }
      if (S.phase === 'done') turnOver(heap, at, put, h => h.slice().sort((a,b) => order(a)-order(b)));
    }
    for (const c of put.keys()) if (!seen.has(c)) faces([c]);
    const winner = !S || !S.collect && S.phase !== 'done' || TP && !S.collect && S.reason !== 'last' || lying.length !== S.last?.length ? -1 : TP ? R.winner({...S,trick:lying}) : S.lead;  
    const legal = new Set(S && S.phase === 'play' && myTurn() && !busy ? R.legal(S, S.turn) : []), news = arrived(S ? AT ? R.visible(S,0) : S.hand[0] : []);
    const ahead = MN && S?.trick.length ? R.winner(S) : -1;
    for (let c = 0; c < els.length; c++) {
      const v = put.get(c), e = els[c];
      if (play && v && !v.up) {
        const old=last.get(c);
        if (old && !old.up && old.x===v.x && old.y===v.y && old.z===v.z && old.rot===v.rot && old.tilt===v.tilt && old.size===v.size) continue;
      }
      if (!v) {
        e.style.visibility = 'hidden';
        if (game28 || AT || BE || exact || RO || TN || TP) {
          e.classList.remove('mine','no','up','closing','hint','winningCard');
          e.removeAttribute('tabindex');
          e.removeAttribute('aria-label');
          e.setAttribute('aria-hidden','true');
        }
        continue;
      }
      e.style.visibility = '';
      e.style.transform = `translate(${v.x}px,${v.y}px)${v.rot || v.tilt ? ` rotate(${(v.rot ? 90 : 0) + (v.tilt || 0)}deg)` : ''}${v.size ? ` scale(${v.size})` : ''}`; e.style.zIndex = v.z; e.classList.toggle('small', !!v.size); e.classList.toggle('up', v.up); e.classList.toggle('drawn', v.up && news.has(c));
      if (play && (!BAT || !S.teams) && v.up && S.phase==='play' && last.get(c)?.mine && S.hand[0].includes(c)) {
        v.mine=true;
        const blocked=!busy && myTurn() && !legal.has(c);
        e.classList.toggle('no',blocked);
        if (e.getAttribute('aria-disabled')!==String(blocked)) e.setAttribute('aria-disabled',blocked);
        continue;
      }
      if(v.scale) e.style.transform+=' scale('+v.scale+')';
      else if (geo.trickScale < 1 && v.z >= 400 && (S.phase === 'play' || S.phase === 'done')) e.style.transform += ' scale('+geo.trickScale+')';
      if (e.getAttribute('aria-hidden')!==String(!v.up)) e.setAttribute('aria-hidden',String(!v.up));
      e.classList.toggle('winningCard',!!(S?.phase === 'done' && lying.some(([p,id])=>p===0 && id===c)));
       
      e.classList.toggle('closing',winner >= 0 && lying.some(([p,id])=>p === winner && id === c));
      if (MN) e.classList.toggle('ahead', ahead >= 0 && S.trick.some(([p,id])=>p === ahead && id === c));
      if (PT) e.classList.toggle('turned',c === S.up && S.hand[S.dealer].includes(c));
      if (own && (RO || TN || BE || TR) && v.z >= 400) e.classList.remove('overlap');
      if (v.up) { if (e.getAttribute('aria-label')!==label(c)) e.setAttribute('aria-label', label(c)); }
      else e.removeAttribute('aria-label');
      const mine = !!S && S.hand[TR && S.turn === S.dummy && !S.taker ? S.turn : 0].includes(c) && v.up; e.classList.toggle('mine', mine);
      if (play) v.mine=mine && S.phase==='play';
      e.classList.toggle('no', mine && S.phase === 'play' && myTurn() && !busy && !legal.has(c)); e.classList.toggle('sel', picks.includes(c));
      if (EU) {
        if (S.phase === 'trump' && S.up === c && c !== 52) e.style.transform += ' scale(1.2)';
        if (mine && S.hand[0].length === 6 && geo.W < 6 * (cw + 4)) e.style.transform += ' scale(' + (geo.W - cw - 8) / (5 * cw + 20) + ')';
        const left = S.trump >= 0 && c === (S.trump ^ 2) * 13 + 10;
        if (v.up && left) e.setAttribute('aria-label', label(c) + ', ' + T.bower + ', ' + pack.suits[S.trump]);
      }
      if (FAMILY) {
        const cost = v.up && R.cost(S, c);
        e.classList.toggle('penalty', !!cost);
        if (cost) e.setAttribute('aria-label', label(c) + ', ' + T.points + ' ' + cost);
      }
      if (CR) {
        const bonus = mine && legal.has(c) && R.call(S,0,c);
        e.dataset.call = bonus ? '+'+bonus : '';
        if (bonus) e.setAttribute('aria-label',label(c)+', '+T.call+' '+bonus);
      }
      if (DK || PIN) e.setAttribute('aria-label',v.up ? label(c) : '');
       
      if (mine && (S.phase==='pass' || S.phase==='bury' || PIN && S.phase==='exchange')) e.setAttribute('aria-pressed',picks.includes(c));
      else if (!e.classList.contains('waitingCard')) e.removeAttribute('aria-pressed');
      if (mine && v.up) {
        if (e.tabIndex!==0) e.tabIndex = 0;
        if (e.getAttribute('role')!=='button') e.setAttribute('role','button');
        e.setAttribute('aria-disabled',busy && S.phase!=='play' || game28 && !['play','name'].includes(S.phase) || e.classList.contains('no') || (TN || BE) && !['play','discard'].includes(S.phase));
      } else {
        e.removeAttribute('tabindex');
        e.removeAttribute('aria-disabled');
        e.setAttribute('role','img');
      }
    }
     
    tags.forEach((t, p) => { if (!SEAT[p]) { t.textContent = ''; return; } t.textContent = S && S.bids?.[p] >= 0 ? `${SEAT[p]} · ${S.taken[p]}/${S.bids[p] === 0 && G === 'spades' ? T.nil : S.bids[p]}` : S && FAMILY && S.pts ? seat(p,S.low ? S.hand[p].length : S.pts[p]) : S?.g === 'hearts' ? seat(p,S.won[p].filter((c) => su(c) === 1).length + (S.won[p].includes(11) ? 13 : 0) - (S.o.omnibus && S.won[p].includes(49) ? 10 : 0)) : SEAT[p]; t.classList.toggle('on', !!S && S.turn === p && S.phase !== 'done'); });
    act.hidden = !(S && S.phase === 'pass' && !busy); if (!act.hidden) { act.textContent = T.passBtn.replace('{}', T[['', 'toLeft', 'across', 'toRight'][S.passDir]]); act.disabled = picks.length !== 3; }
    if (brisca && S && !busy && !S.turn && R.offer(S,0)>=0) {
      act.hidden=false; act.disabled=false; act.textContent=T.change;
      act.style.left=(W<600 ? W-geo.peek-12-act.offsetWidth/2 : W*.8)+'px';
      act.style.top=(W<600 ? geo.peek+62 : cy-54)+'px';
    }
    board.dataset.turn = S && !busy && (((S.phase === 'play' || S.phase === 'discard' || S.phase === 'bury') && myTurn()) || S.phase === 'pass' || ((S.phase === 'bid' || TN && S.phase === 'name' || BE && ['switch','trump','ask'].includes(S.phase)) && S.turn === 0)) ? 'me' : '';
    if (JASS) {
      if (CC && S) ccInfo();
      else if (HR && S) {
        contract.innerHTML = S.trump < 0 ? '' : view.text(T.trump+' · '+view.suit(S.trump)+' '+SUIT[S.trump]+' · '+SEAT[S.taker]);
        counter.textContent = level <= 1 && S.o.count && S.phase === 'play' ? T.played+' '+(4*S.tricks+S.trick.length)+'/32' : '';
      } else if (SA && S) saInfo();
      else if (BG) {
        contract.innerHTML = view.text(S?.taker >= 0 ? bgContract() : '');
        for (let p = 1; p < 4; p++) {
          const bid = S && !S.tricks && !S.trick.length && S.auction.findLast(([q]) => p === q);
          offers[p].innerHTML = view.text(bid ? bidName(bid[1]) : '');
        }
      }
      if (FR || HR || NL) for (let p = 1; p < 4; p++) offers[p].innerHTML = view.text(S ? spoken(p) : '');
      if (FR || NL) contract.innerHTML = view.text(S?.taker >= 0 && (FR || S.phase !== 'done' || S.collect) ? T.trump + ' ' + SUIT[S.trump] + ' · ' + SEAT[S.taker] : '');
      contract.title = CC || SA ? contract.textContent : S?.taker >= 0 ? BG && (!pack.signs || S.trump >= 4) ? T.bids[S.trump] : pack.suits[S.trump] : '';
    }
    if (CH && S) contract.innerHTML=S.trump<0 ? '' : view.text(chName(S.trump)+chTimes(S.trump)+' · '+SEAT[S.taker]);
    if (RO && S) ro.render(S,geo);
    else if (TN && S) tn.render(S);
    else if (BE && S) wies.render(S,busy);
    else if (TP && S) toepInfo();
    else if (HOME && S) {
      const shown = OH || (!S.tricks && S.turn !== S.dealer);
      contract.textContent = S.trump < 0 ? T.noTrump : T.trump + ' ' + (shown ? NAME[rk(S.up)] : '') + SUIT[S.trump];
      if (WH) tags.forEach((e,p)=>{ e.textContent=seat(p,S.taken[p]); });
    }
    if (AT && S) alpineInfo();
    if (BY && S) byInfo();
    if (TR && S) trInfo();
    if (FR && S?.phase==='play') {
      tags.forEach((tag,p)=>{
        const points=S.won[p].reduce((n,c)=>n+Table.points(S,c),0);
        tag.textContent=seat(p,points);
      });
    }
    if (game28 && S) game28.renderBid();
    if (CR && S) crInfo();
    if (EU && S) eInfo();
    if (PIN && S) pinInfo();
    if (DK && S) dkInfo();
    if (TR || FR || BG || CH || PT || SA || exact) showTurn();
    Computer.review(S?.last?.length && S.phase==='play' ? ()=>{
      const {winner,trick}=S.review?.at(-1) || {winner:S.lead,trick:S.last};
      return (game28 ? game28.review(S.tricks-1) : '') + CardReview.last(trick,winner,CR ? [0,1,2,3].map(crSeat) : SEAT,c=>CardReview.mini(col(c),su(c),label(c),NAME[rk(c)],SUIT[su(c)]));
    } : null);
     
    if (S && HAND && !S.low) tags[0].textContent = tags[0].textContent.replace(' · ',' · '+T.thisHand+' ');
    stats(); last = put; mark(); light();
    if (!RO && !TN || geo?.W >= 760) seatNames();
     
    if (contract && !!contract.offsetWidth !== lined) { lined = !lined; if (S && (S.trick?.length || S.collect || S.phase === 'done')) return render(); }
    if (S?.phase === 'done') HandEnd.place(ownPlace());
  }
  const light = () => S && CardReview.light(tags, (TEAMS || S.teams || CR && S.o.players === 4) && (p => p%2),
    S.hand.map((h,p) => [...h, ...S.won[p] || []]), els, S.trick.length ? S.trick : S.collect || S.phase === 'done' && S.last || []);
   
  function seatNames() {
    const { W, peek } = geo, mine = tags[0], half = mine.offsetWidth / 2;
     
     
    const short = board.classList.contains('short-table');
    const sides = paired || !short ? [1,3].map(p => [p,tags[p].offsetWidth / 2]) : [];
     
    if (W < 480 && half) mine.style.left = Math.max(mine.home ?? parseFloat(mine.style.left), Math.min(peek + 8 + half, W / 2)) + 'px';  
     
    if (treseta) {
      const fit = (tag,width) => {
        Object.assign(tag.style,{maxWidth:width+'px',whiteSpace:'nowrap',fontSize:''});
        if (tag.scrollWidth>width) Object.assign(tag.style,{whiteSpace:'normal',fontSize:'12px',textAlign:'center'});
      };
      fit(tags[2],W*.4);
      const side = (W-tags[2].offsetWidth)/2-18;
      for (const p of [1,3]) fit(tags[p],side);
      for (const p of [1,3]) { const at = (W < 600 ? 8 : 0) + tags[p].offsetWidth / 2; tags[p].style.left = (p === 1 ? at : W - at) + 'px'; }
      return;
    } else if (paired) {
       
      if (stockGame && innerWidth < 390 && innerHeight < 580 && half) mine.style.left = 8 + half + 'px';
      for (const [p,width] of sides) { const at = (W < 600 || !thirds ? 8 : 0) + width; tags[p].style.left = (p === 1 ? at : W - at) + 'px'; }
      return;
    }
     
    if (BE && mine.homeY) mine.style.top = mine.homeY - (mine.children.length && !short ? 6 : 0) + 'px';
     
    if (W >= 760 && G === 'hearts' && mine.homeY) mine.style.top = (geo.nameY ?? mine.homeY) - (picks.length ? geo.ch * .22 : 0) + 'px';
    if (short) return;
     
    for (const [p,half] of sides) {
      const e = tags[p];
      if (e.home && half) {
         
        const inset = (DK && innerWidth < 390 ? 0 : peek) + 8 + half;
        let x = Math.max(inset, Math.min(W - inset, e.home));
         
        if (p === 3 && PT && geo.trumpRight) {
          x = Math.min(W - 7 - half, Math.max(x, geo.trumpRight + 10 + half));
        }
        if (G === 'wiezen' && across && innerWidth < 390) x = p === 1 ? 8 + half : W - 8 - half;
        e.style.left = x + 'px';
      }
    }
  }
  let scoreKey;
  function stats() {
    const line = $('scoreline'); if (!line) return;
    if (game28 && S) {
      line.innerHTML=[T.us,T.them].map((n,i)=>'<span>'+esc(n)+' <b>'+S.taken[i]+'</b></span>').join('')+
        '<span>'+esc(T.gamePoints)+' <b>'+totals[0]+' : '+totals[1]+'</b></span>';
      return;
    }
    if (TN && S) return tn.stats(S,line,totals);
    if (TP && S) {
      line.innerHTML = [[T.dealOf,S.handNo+1],[T.target,S.o.target]].map(([n,v])=>'<span>'+esc(n)+' <b>'+v+'</b></span>').join('')+Soli.record(T,wins);
      return;
    }
    if (play) {
      const key=JSON.stringify([SEAT,totals,wins,bags,S?.o.target,G==='spades' && [S?.phase,S?.bids,S?.taken]]);
      if (scoreKey===key) return;
      scoreKey=key;
    }
    if (CR && S) {
      line.innerHTML = [...crNames(),T.target].map((n,i) => '<span>'+n+' <b>'+(i === S.cards.length ? S.o.target : totals[i])+'</b></span>').join('');
      return;
    }
    const cells = TEAMS || TR && S?.teams ? [[T.us, totals[0]], [T.them, totals[1]]] : SEAT.map((n, p) => [n, Math.round(totals[p] * 10) / 10]);
    if (tute && S) {
      const shown = !S.tricks ? T.trump+' · '+label(S.up)+' ('+SEAT[S.dealer]+')' : T.trump+' · '+view.suit(S.trump);
      const scores = S.songs.some(Boolean) ? T.songs+' '+S.songs.join(' / ') : S.o.target>1 ? T.games+' '+totals.slice(0,2).join(' / ') : '';
      line.innerHTML = '<span>'+esc(shown)+'</span>'+(scores ? '<span>'+esc(scores)+'</span>' : '');
      return;
    }
    if (stockGame && S) {
      const status = S.deck.length ? T.deck+' '+S.deck.length : T.trump;
      line.innerHTML = '<span>'+esc(status)+' · <b>'+esc(view.suit(S.trump))+'</b></span>'+
        ((S.o.series || S.o.target) > 1 ? cells.map(([n,v])=>'<span>'+esc(n)+' <b>'+v+'</b></span>').join('') : '');
      return;
    }
    if (AT && S) {
      line.innerHTML=[...cells,[T.target,S.target]].map(([n,v])=>'<span>'+esc(n)+' <b>'+v+'</b></span>').join('');
      return;
    }
    if (BY && S) {
      line.innerHTML=cells.map(([n,v])=>'<span>'+n+' <b>'+v+'</b></span>').join('')+'<span>'+T.dealOf+' <b>'+(S.handNo+1)+'/'+S.o.deals+'</b></span>';
      return;
    }
    if (DK) {
      line.innerHTML=cells.map(([n,v])=>'<span>'+n+' <b>'+v+'</b></span>').join('');
      return;
    }
    if (CH && S) {
      const pts=S.result || S.trump<0 ? [0,0] : R.score(S).pts;
      line.innerHTML=cells.map(([n,v],i)=>'<span>'+esc(n)+' <b>'+(v+pts[i])+'</b></span>').join('')+
        '<span>'+T.target+' <b>'+S.o.target+'</b></span>';
      return;
    }
    if (MN) {
      if (S.phase !== 'trump') tags.forEach((tag,p) => {
        if (S.taken[p]) tag.textContent += ' · '+S.taken[p];
        tag.title = SEAT[p]+' · '+T.tricks+' '+S.taken[p];
      });
      else tags.forEach(tag => tag.removeAttribute('title'));
      line.innerHTML = [...cells,[T.target,S.o.target]].map(([n,v]) => '<span>'+esc(n)+' <b>'+v+'</b></span>').join('');
      return;
    }
    if (PT) {
      const cards = S?.o.show && R.score(S).cards;
      line.innerHTML = cells.map(([n,v],i) => '<span>'+esc(n)+' <b>'+v+'</b>'+(cards ? ' ('+cards[i]+' pt)' : '')+'</span>').join('') +
        '<span>'+esc(T.target)+' <b>4</b></span>' + (carry ? '<span>+'+carry+'</span>' : '');
      return;
    }
    if (G==='spades' && S?.phase==='play') {
      R.score(S,bags).detail.forEach(({made,bid},i)=>{ cells[i][0]+=' '+made+'/'+bid+' ·'; });
    }
    if (FAMILY || TR) {
      line.innerHTML = cells.filter((_,p)=>!S?.buried || p!==2).map(([n, v]) => '<span>' + esc(n) + ' <b>' + v + '</b></span>').join('');
      return;
    }
    const rounds = RO || BE || G === 'callbreak' || OH || NL || (PIN && !S?.o.target), deals = PIN ? 4 : S?.o.deals || 5;
    line.innerHTML = `${cells.map(([n, v]) => `<span>${esc(n)} <b>${v}</b></span>`).join('')}<span>${esc(rounds ? T.dealOf : (BG || SA) && !S?.o.target ? T.single : T.target)} <b>${rounds ? `${Math.min((S?.handNo ?? handNo) + 1, deals)}/${deals}` : S?.o.target || ''}</b></span>${Soli.record(T,wins)}`;
  }
  let told = '';
  function tell(text, big = false, waiting = false) {
    say.classList.toggle('waiting', waiting);
    if (TP) return toepSay(text);
    if (FAMILY && S?.low) tags[0].hidden = !!text;
    if (TN) {
      told=text;
      const cue=S?.phase==='play' && !!text;
      tags[0].hidden=cue;
      say.style.top=cue ? (geo.H-geo.ch-20)+'px' : '';
      say.textContent=text;
      return;
    }
    told = text; const { cx, cy, ch, W, peek } = geo; Object.assign(say.style, { left: `${cx}px`, top: `${AT ? geo.H-ch-geo.line : DK ? geo.H-ch-74 : BY ? geo.H-ch-72 : CH ? geo.H-ch-61 : CR ? geo.H-ch-44 : PT || paired ? geo.H-ch-26 : TR ? geo.H-ch-54 : PIN ? S?.phase === 'play' ? geo.H-geo.hand-88 : geo.ch*.42+56 : SA ? geo.H - ch - 76 : G === 'hearts' && S?.trick.length ? geo.H - ch - 30 : EU ? S?.trick.length || S?.phase === 'trump' ? ch * .42 + 51 : cy - 15 : FAMILY && S?.low ? geo.H - ch - 26 : FAMILY && S?.trick.length ? geo.H - ch - 59 : JASS && S?.phase === 'play' && S.trick.length ? geo.H - ch - (W < 760 ? 59 : 66) : cy - ch * 0.42}px`, maxWidth: `${W - peek * 2 - 24}px` });
    if (MN) {
      say.style.top = (geo.H-ch-27)+'px';
      say.style.left = (W < 760 ? (W-contract.offsetWidth)/2 : cx)+'px';
      say.style.maxWidth = (W < 760 ? Math.max(120,W-contract.offsetWidth-24) : 222)+'px';
      tags[0].hidden = !!text && W<760;
    }
    const message = view.text(text);
     
     
    const following = (HOME || G === 'spades' || G === 'callbreak') && !big && S?.trick.length && text;
    say.classList.toggle('following', !!following);
     
    if (!MN && board.classList.contains('short-table') && !DK && !KING && !big && S?.trick.length) say.style.top = (geo.H-ch-24)+'px';
    else if (following) {
      say.style.top = (geo.H-ch-63)+'px';
      say.style.maxWidth = Math.max(134,W*.35)+'px';
    }
    if (BE) {
      if(following) say.style.maxWidth=(W-geo.peek*2-24)+'px';
      say.style.top = 'calc('+ (S?.trick.length && !board.classList.contains('short-table') ? geo.H-ch-60-(twoLines() && W<760 && contract.textContent.includes('\n') ? 14 : 0) : geo.cy-12) +'px + var(--open-space,0px))';
      if (board.classList.contains('short-table') && S?.trick.length) {
        say.style.top='calc('+(geo.H-ch-24)+'px + var(--open-space,0px))';
         
        if (!big && S.trick.some(([p]) => p === 0)) { const from = cx+geo.cw/2+8, to = W-peek-6; say.style.left = (from+to)/2+'px'; say.style.maxWidth = (to-from)+'px'; }
      }
    } else if (geo.extra && !big && S?.phase === 'play' && (TR || FAMILY || DK || following && !HOME)) {
      say.style.top = (geo.H-ch-(DK ? 35 : 25))+'px';
      say.style.left = (cx+(DK ? 0 : 28))+'px';
      say.style.maxWidth = (DK ? W-206 : W-180)+'px';
      if (DK) dkSay();
      if (BAT) say.style.top=(geo.H-ch-29)+'px';
      if (BAT || following) {  
        const from=parseFloat(tags[0].style.left)+tags[0].offsetWidth/2+8, to=BAT ? W-peek-4 : W-4;
        say.style.left=(from+to)/2+'px';
        say.style.maxWidth=(to-from-6)+'px';
      }
    } else if (waiting || TR && text === T.turn) {
      const short = board.classList.contains('short-table'), y = geo.H - ch - (short ? 22 : SA ? 76 : CR ? 44 : 59);
      say.style.top = y+'px';
       
      if (!CR && !(exact && innerWidth < 390 && !short) && S.trick.some(([p]) => p === 0) && (TR || cy + 1.08 * ch > y - 22)) {
        const left = short ? parseFloat(tags[0].style.left) + 52 : peek + 6, right = cx - geo.cw / 2 - 8;
        say.style.left = (left + right) / 2 + 'px';
        say.style.maxWidth = (right - left) + 'px';
      }
    }
    if (board.classList.contains('short-play') && !big) {
       
       
      const from = cx+geo.cw*2.05+6, to = PT && S.dealer === 3 && S.hand[3].includes(S.up) ? W-geo.cw-18 : W-peek-6;
      say.style.left = (from+to)/2+'px';
      say.style.top = cy+'px';
      say.style.maxWidth = Math.min(W*.29,to-from)+'px';
    }
    if (say.innerHTML !== message) say.innerHTML = message;
     
    if (following && !BE && W < 760 && !(geo.extra && !HOME) && !board.classList.contains('short-play')) say.style.maxWidth = (W-geo.peek*2-24)+'px';
     
     
    if (CR && board.classList.contains('short-play') && !big) {
      const out = S.trick.some(([p]) => p === 0);
      if (out && S.o.players === 3) { say.style.left = W*.2+'px'; say.style.top = (geo.H-ch*.58-27)/2+'px'; }
      else if (out) say.style.top = contract.getBoundingClientRect().top-board.getBoundingClientRect().top-board.clientTop-say.offsetHeight/2-5+'px';
      else { say.style.left = cx+'px'; say.style.maxWidth = W*.42+'px'; say.style.top = geo.H-ch-(S.trick.length ? 18 : 42)+'px'; }
    }
     
    if (CR && !board.classList.contains('short-table')) say.style.left = Math.max(cx, parseFloat(tags[0].style.left)+(tags[0].offsetWidth+say.offsetWidth)/2+8)+'px';
    if(RO) {
      const flat=board.classList.contains('short-table');
      say.style.left=(flat?cx:W*.62)+'px';
      say.style.top=(geo.H-ch-25)+'px';
      say.style.maxWidth=(flat?W*.4:W*.68)+'px';
    }
    say.classList.toggle('big', big);
    if (DK && S) dkSay(); else giveWay();
    if (G === 'hearts') tags[0].hidden = !!(text && (S?.trick.length || geo.extra && S?.phase === 'pass')); }
   
   
  function giveWay() {
    if (geo.aside == null || !say.textContent || say.classList.contains('big') || board.classList.contains('short-table')) return;
    const home = board.getBoundingClientRect().left, s = say.getBoundingClientRect(), box = t => t.offsetWidth ? t.getBoundingClientRect() : null;
    const level = r => r && s.bottom - 4 > r.top && s.top + 4 < r.bottom, mine = box(tags[0]), right = box(tags[3]), middle = (s.left + s.right) / 2;
    const beside = level(mine) && mine.right < middle;
    const from = beside ? mine.right - home + 7 : geo.peek + 7;
    const trump = PT && box(contract);
    const to = Math.min(level(right) ? right.left - home - 7 : Infinity, beside && geo.aside ? geo.W - geo.aside - 7 : Infinity,
      level(trump) && trump.left > middle ? trump.left - home - 7 : Infinity);
    if (s.left >= from + home - 1 && s.right <= to + home + 1 || to === Infinity && !beside) return;
    const last = to === Infinity ? geo.W - 4 : to;
    if (s.width > last - from) say.style.maxWidth = last - from + 'px';
    const half = say.offsetWidth / 2;
    say.style.left = Math.max(from + half, Math.min(last - half, middle - home)) + 'px';
  }
  function flash(list) {
    board.querySelectorAll('.hint').forEach(e => e.classList.remove('hint'));
    for (const e of list) e?.classList.add('hint');
    Soli.hintFocus(list.find(Boolean));
  }

   
  let box = null;
  function dealerTop() {
    const { cy, ch } = geo;
    return S.up === 52 ? ch * 1.42 + 43 : S.passes >= 4 ? cy - 103 : cy + ch * .16 - (innerWidth < 390 && innerHeight < 580 ? 7 : 0);
  }
  function placeBox() {
    if(RO) {
      const flat=board.classList.contains('short-table');
      const top=geo.ch*.42-(geo.trim||0)+(flat || RENT && !S.kind?32:60);
      const bottom=geo.H-geo.ch-(RENT && !flat?12:44);
      box.style.top=(top+bottom)/2+'px';
      box.style.maxHeight=(bottom-top)+'px';
      return;
    }
    if (TN || TP) return;
    if (tute || brisca) { box.style.left=geo.cx+'px'; box.style.top=geo.cy+'px'; return; }
    if (BE) {
      const top=geo.ch*.42+50, bottom=geo.H-geo.ch-52;
      box.style.top=(top+bottom)/2+'px';
      box.style.maxHeight=(bottom-top)+'px';
      return;
    }
    if (BAT && S.phase==='bid' && !board.classList.contains('short-table')) {
      const upper=geo.ch*.42+62, lower=geo.H-geo.ch-(phone.matches ? 8 : 44);
      box.style.top=(upper+lower)/2+'px';
      box.style.maxHeight=(lower-upper)+'px';
      box.style.left=geo.cx+'px';
      return;
    }
    if (board.classList.contains('short-table')) {
      box.style.left=(FR ? geo.W*.67 : BY ? geo.cx : geo.W*.56)+'px';
      box.style.top=(EU ? geo.H-geo.ch-14-box.offsetHeight/2 : geo.cy+5)+'px';  
      return;
    }
    box.style.left = geo.cx + 'px';
    if (AT) {
      box.classList.toggle('answer',S.phase==='answer');
      box.style.top=(S.phase==='answer'?geo.H-geo.ch-28:geo.cy)+'px';
      return;
    }
    if (MN) { box.style.top = geo.cy+'px'; return; }
    const meld = SA && S.phase === 'play';
    if (meld || phone.matches && !EU && !FR && !NL && !(PIN && S.phase === 'meld')) {
      const upper = meld ? geo.meldTop : BG && innerWidth < 390 && S.phase === 'trump' ? geo.ch*.42+52 : SA ? geo.ch*.42 + 75 - geo.trim + (S.stage !== 'raise' ? geo.ch + 5 : 0) :
        KING && S.phase === 'select' ? 2 : DK ? 78 : TR || CC || CR ? 75 : 48;
      const lower = geo.H - (PIN ? geo.hand : geo.ch) - (CC ? 43 : HR || SA ? 49 : 8);
       
      box.style.top = (phone.matches ? (upper+lower)/2 : upper)+'px';
      box.style.maxHeight = (lower-upper)+'px';
      return;
    }
    box.style.maxHeight = '';
    if (CC) { box.style.top = ((geo.H - geo.ch * .58 + 18) / 2)+'px'; return; }
    if (BY) {
       
      const double = box.classList.contains('double'), foot = double && geo.at && Math.max(...S.trick.map(([p]) => geo.at[p][1] + geo.ch * (1 + geo.trickScale) / 2));
      box.style.top = (foot > 0 && phone.matches ? foot + 36 : geo.cy + (double ? (S.lead===0 ? -1 : 1)*geo.ch*.88 : 0))+'px';
      return;
    }
    if (DK || KING) {
       
      const line = DK ? dkPanel : info, upper = Math.max(geo.ch*.42+26,line.offsetTop+line.offsetHeight+8), lower = geo.H-geo.ch-12;
      box.style.top = (upper+lower)/2+'px'; box.style.maxHeight = (lower-upper)+'px';
      return;
    }
    if (CH || TR) { box.style.top = (CH ? Math.max(geo.cy,geo.ch*.42+181) : geo.cy)+'px'; return; }
    if (HR) { box.style.top = (S.phase === 'trump' ? (geo.H - geo.ch * 1.58 + 20) / 2 : geo.cy)+'px'; return; }
    if (CR) { box.style.top = geo.cy+'px'; return; }
    if (PIN) { box.style.top = (S.phase === 'meld' ? geo.H-geo.hand-(innerWidth<390 || Soli.sideways() && innerWidth<=760 ? 34 : 107) : geo.cy)+'px'; return; }
    if (SA) {
      box.style.top = (S.stage === 'raise' ? geo.cy - 60 : geo.ch * 1.42 + 90) + 'px';
      return;
    }
    if (EU) {
      const top = dealerTop() + 42;
      box.style.top = (phone.matches && innerWidth < 390 ? Math.min(top,geo.H-geo.ch-8-box.offsetHeight) : top)+'px';
      return;
    }
    if (OH) { box.style.top = (geo.cy - 98) + 'px'; return; }
    if (PL) { box.style.top = (geo.cy - 60) + 'px'; return; }
    if (BG) {
      box.style.top = (S.phase === 'trump' ? geo.ch * .42 + 66 : geo.H - geo.ch - 106) + 'px';
      return;
    }
    box.style.top = (FR ? geo.ch * 1.42 + 74 : NL ? geo.cy - 54 : geo.cy - geo.ch * 0.6) + 'px';
  }
   
  function mark(question) {
    if (question) box.dataset.choice = '';
    const mine = board.dataset.turn === 'me' || box?.dataset.choice === '';
     
    const between = (tute || brisca) && S?.pending;
    Computer.free(mine || S?.phase === 'done', mine && !between);
  }
  function ask(text, labels, choices, allowed) {
    return new Promise((ok) => {
      if (box) box.remove(); box = document.createElement('div'); box.className = choices ? 'pick suits' : 'pick bids'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', text);
      const p = document.createElement('p'); p.innerHTML = view.text(text); box.append(p); const row = document.createElement('div'); row.className = 'nums'; box.append(row);
      labels.forEach((l, i) => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = view.text(l);
        const suit = choices?.[i];
        if (suit >= 0 && l === SUIT[suit]) { b.className = suit % 2 ? 'r' : ''; b.setAttribute('aria-label', pack.suits[suit]); }
        b.dataset.bid = suit ?? i;
        if (CH) {
          const note=(suit===4 ? T.up : suit===5 ? T.down : '')+chTimes(suit);
          if (note) b.innerHTML+='<small>'+note+'</small>';
        }
        if (TP) b.innerHTML = b.innerHTML.replace(/\n(.+)/,'<small>$1</small>');  
        if (CR && suit) b.innerHTML = '<b>'+suit+'</b><span>= '+33*suit+' '+T.need+'</span>';
        if (SA && allowed) b.disabled = !allowed.includes(suit);
        if (OH) b.disabled = !R.bids(S,0).includes(i);
        if (BG && allowed) {
          b.disabled = !allowed.includes(suit);
          if (suit >= 0 && suit < 4 && suit % 2) b.className = 'r';
        }
        b.onclick = () => { box.remove(); box = null; Soli.moved?.(); ok(i); }; row.append(b); });
      if (MN) box.className = 'pick manillePick'+(choices.length>2 ? ' pickTrump' : '');
      if (AT || CH || CR) box.className = 'pick auction';
      if (HR) box.className = choices ? 'pick auction' : 'pick meld';
      if (SA || BG) box.className = allowed ? 'pick auction' : 'pick meld';
      if (TP) box.className = 'pick toepAsk';
      placeBox(); board.append(box);
      mark(true);
       
      if (board.getBoundingClientRect().bottom > 0) row.querySelector('button:enabled').focus(RO || AT || TP || MN || DK || CH || SA || HR || CR ? {preventScroll:true} : undefined);
    });
  }

   
  const dkPanel = DK && add('div','dkPanel'), dkCall = DK && add('button','dkCall');
  if (DK) {
    $('new').textContent=T.again;
    $('end').classList.add('dkEnd');
    dkPanel.setAttribute('aria-live','polite');
    dkCall.onclick=()=>{
      if (R.call(S,0,Number(dkCall.dataset.n))) { if (!S.collect) save(); render(); }
    };
  }
  function dkLayout(W,room,g,available) {
    const natural=Math.max(500,Math.min(720,room)), cw=Math.min(100,W/5.4,(natural-194)/5.27), ch=cw*pack.ratio;
     
    const extra=twoRows() ? ch+7 : 0, min=innerWidth<390 ? 2*ch+132 : 0;
    const H=keep(Math.min(natural,Math.max(min,available-extra)),extra);
    const cx=W/2, cy=(H-ch*.58+58)/2;
    const trim=phone.matches ? ch*.42-13 : 0;
    geo={W,H,g,cw,ch,cx,cy,extra,trim,peek:Math.min(W*.065,ch*.32)};
    board.style.setProperty('--cw',cw+'px'); board.style.setProperty('--ch',ch+'px'); board.style.height=H+extra+'px';
    view.layout(cw,cw<84);
    tags.forEach((e,p)=>{
      e.style.left=(p ? W*(2*p-1)/6 : e.home=Math.max(58,Math.min(cx-109,80)))+'px';
      e.style.top=(p ? ch*.42+21-trim : H-ch-35)+'px';
    });
    dkPanel.style.top=(ch*.42+40-trim)+'px';
    dkCall.style.bottom=ch+extra+13+'px';
    if (box) placeBox();
  }
  const dkName = (k,n)=>n===1 ? T.sides[k] : T.raises[n-2];
  function dkCalls(all) {
     
    const tight=!all && (phone.matches || Soli.sideways());
    return T.sides.map((name,k)=>{
      let list=S.calls.filter(a=>a[1]===k);
      if (tight && list.length>2) list=[list[0],list[list.length-1]];
      if (tight && geo.extra) list=list.slice(-1);  
      return list.length ? '<div>'+list.map(([p,,n])=>'<b>'+dkName(k,n)+'</b> '+((tight || list.length>3) && SEAT[p].length>3 ? SEAT[p][0]+'.' : SEAT[p])).join(' · ')+'</div>' : '';
    }).join('');
  }
  function dkContract() {
    if (S.solo>=0) return SEAT[S.solo]+' · '+T.solos[S.trump]+(S.duty ? ' ('+T.duty+')' : '');
    if (S.wedding>=0) return T.wedding+' · '+SEAT[S.wedding]+(S.clear ? ' + '+SEAT[S.mate] : '');
    return S.old.includes(2) ? T.silent : T.normal;
  }
   
  function dkHead() {
    const reserve=S.phase==='reserve', side=R.known(S,0), eyes=[0,0,0];
    S.eyes.forEach((n,p)=>{ eyes[side[p]<0 ? 2 : side[p]]+=n; });
     
    const head=T.thisHand+' '+(S.handNo+1)+'/'+S.o.deals, brief=phone.matches && !reserve;
    dkPanel.classList.toggle('line',brief && !!geo.extra);
     
    const parts=[...T.sides.map((name,k)=>name+' <b>'+eyes[k]+'</b>'),...(eyes[2] ? [T.open+' '+eyes[2]] : [])];
    dkPanel.innerHTML='<div>'+(reserve ? '<span>'+head+'</span>' : (brief ? '' : '<span>'+head+'</span><i> · </i>')+'<span>'+dkContract()+'</span>')+'</div>'+
      (reserve ? '' : '<div class="dkEyes">'+(dkPanel.matches('.line') ? '' : '<span class="dkWord">'+T.eyes+'</span> ')+parts.map((part,k)=>'<span>'+part+(k<parts.length-1 ? '<i> ·</i>' : '')+'</span>').join(' ')+'</div>'+dkCalls());
    return side;
  }
   
  function dkSeats() {
    const side=dkHead(), n=R.offer(S,0);
    tags.forEach((e,p)=>{
      e.textContent=SEAT[p]+(S.phase!=='reserve' && side[p]>=0 ? ' · '+T.sides[side[p]] : '');
       
      if (geo && p&1) { const x=geo.W*(2*p-1)/6, keep=(innerWidth<390 ? 0 : geo.peek)+9+e.offsetWidth/2; e.style.left=(p===1 ? Math.max(x,keep) : Math.min(x,geo.W-keep))+'px'; }
    });
    dkCall.hidden=!n; dkCall.dataset.n=n;
    if (n) dkCall.textContent=n===1 ? T.announce[side[0]] : dkName(side[0],n);
  }
  function dkInfo() { dkSeats(); dkSay(); }
   
  function dkTrick(at) {
    dkSeats(); seatNames();
    const { W, H, cw, ch, cx, peek }=geo, home=board.getBoundingClientRect(), top=dkPanel.offsetTop+dkPanel.offsetHeight+4, low=H-ch-9;
    const gap=innerWidth<390 ? 8 : 1;
    const walls=[...tags,dkCall].filter(e=>!e.hidden && e.offsetWidth).map(e=>{ const r=e.getBoundingClientRect(); return [r.left-home.left-5,r.top-home.top-gap,r.right-home.left+5,r.bottom-home.top+gap]; });
    if (geo.aside && S.won[0].length) walls.push([W-geo.aside-3,H-ch-ch*.42-8,W,H]);
    const free=(x,y,w,h)=>x>=peek+5 && x+w<=W-peek-5 && !walls.some(([l,t,r,b])=>x<r && x+w>l && y<b && y+h>t);
    const down=(from,to,f)=>{ for (let y=from;y>=to;y-=3) if (f(y)) return y; };
    for (let s=1;s>.5;s-=.03) for (const [d0,d2,side] of [[0,0,1.05],[.53,-.53,1.59],[-.53,.53,1.59]]) for (const move of [0,-9,9,-18,18,-27,27,-36,36,-48,48]) {
      const w=cw*s, h=ch*s, x=d=>cx+move+d*w-w/2, all=d0 ? low-h : low-2*h-3;
      if (all<top || !free(x(d2),top,w,h)) continue;
      const mine=down(low-h,d0 ? top : top+h+3,y=>free(x(d0),y,w,h));
      const sides=mine!=null && down(Math.max(top,(top+mine)/2),top,y=>free(x(-side),y,w,h) && free(x(side),y,w,h));
      if (mine==null || sides==null) continue;
      [[d0,mine],[-side,sides],[d2,top],[side,sides]].forEach(([d,y],p)=>{ at[p][0]=x(d)-cw*(1-s)/2; at[p][1]=y-ch*(1-s)/2; });
      geo.trickScale=s;
      return true;
    }
  }
   
  function dkSay() {
    if (say.classList.contains('big')) return;
    if (phone.matches && S.phase==='play') {
       
      const both=!dkCall.hidden && told, { W, H, ch, cx, peek }=geo;
      tags[0].style.visibility=both ? 'hidden' : '';
      const from=both ? peek+7 : parseFloat(tags[0].style.left)+tags[0].offsetWidth/2+7, to=dkCall.hidden ? W-(geo.aside || peek)-7 : dkCall.offsetLeft-7;
      say.style.maxWidth=to-from+'px';
      const half=say.offsetWidth/2;
      say.style.left=Math.max(from+half,Math.min(to-half,cx))+'px'; say.style.top=H-ch-8-say.offsetHeight/2+'px';
      return;
    }
    if (!geo.extra) {  
      const foot=S?.trick.some(([p])=>!p) ? geo.low+15 : S?.trick.some(([p])=>p%2) ? geo.side+18 : 0;
      if (geo.low && !Soli.sideways()) say.style.top=Math.max(geo.H-geo.ch-74,Math.min(foot,geo.H-geo.ch-17))+'px';
      return;
    }
    const from=parseFloat(tags[0].style.left)+tags[0].offsetWidth/2+7, to=geo.W-Math.max(23,geo.peek+4);
    const free=dkCall.hidden ? 0 : dkCall.offsetLeft-7;
    say.style.left=(free ? (from+free)/2 : geo.cx)+'px';
    say.style.maxWidth=(free ? free-from : Math.min(geo.W-206,2*(to-geo.cx)))+'px';
    if (S?.phase==='play') say.style.top=parseFloat(tags[0].style.top)+(say.offsetHeight>30 ? 11 : 0)+'px';  
  }
  async function dkReserve() {
    const p=S.turn, choices=R.options(S);
    let b;
    if (!p) {
      const labels=choices.map(t=>t===-1 ? T.healthy : t===-2 ? T.wedding : T.solos[t]);
      b=choices[await ask(S.forced ? T.forced : T.ask,labels,choices)];
    } else {
      await think(280); b=R.chooseBid(S,p,level);
    }
    R.bid(S,p,b); save(); render();
  }
  function dkEnd() {
    const r=R.score(S);
    if (handNo===S.handNo) {
      totals=totals.map((v,p)=>v+r.pts[p]); handNo++; dealer=R.nextDealer(S);
    }
    save(); render();
    const over=handNo>=S.o.deals, top=Math.max(...totals), win=totals[0]===top;
    const title=r.win<0 ? T.noWin : T.sides[r.win]+' '+T.winsDeal;
    const heading=over ? !win ? T.lost : totals.slice(1).includes(top) ? T.draw : T.won : title;
    const marks=r.marks.map(a=>[...new Set(a)].map(key=>T.marks[key]+' +'+a.filter(x=>x===key).length).join(' · '));
    const details=T.sides.map((name,k)=>'<section><b>'+name+' · '+r.eyes[k]+' '+T.eyes+'</b><div>'+marks[k]+'</div></section>').join('');
    const rows=SEAT.map((name,p)=>'<tr'+ahead(over,totals[p],top)+'><th>'+name+'</th><td>'+T.sides[r.side[p]]+'</td><td>'+r.pts[p]+'</td><td>'+totals[p]+'</td></tr>').join('');
    const html='<div>'+dkContract()+(over ? ' · '+title : '')+'</div>'+dkCalls(true)+details+
      '<table><thead><tr><th></th><th></th><th>'+T.thisHand+'</th><th>'+T.game+'</th></tr></thead><tbody>'+rows+'</tbody></table>';
    finish(heading,over && win && !totals.slice(1).includes(top),html,over ? T.again : T.next,()=>over ? newMatch() : newHand());
  }

   
  const crSeat = p => S.o.players === 4 ? SEAT[p] : players.names[S.seats.indexOf(p)];
  const crNames = () => S.o.players === 4 ? [T.us,T.them] : S.seats.map(crSeat);
  function crInfo() {
    contract.classList.toggle('three-seats', S.o.players === 3);
    tags.forEach((tag,p) => {
      tag.hidden = !S.seats.includes(p);
      if (tag.hidden) { tag.textContent = ''; return; }
      const b = S.bids[p];
      tag.textContent = crSeat(p) + (b < 0 ? '' : ' · '+(b || T.pass));
      tag.classList.toggle('bidder',p === S.taker);
    });
    const data = crNames().map((n,i) => n+' '+(S.cards[i]+S.bonus[i])+(S.sides[S.taker] === i ? '/'+33*S.high : ''));
    if (S.trump >= 0) data.splice(1,0,T.trump+' '+SUIT[S.trump]+' '+view.suit(S.trump));
    if (S.o.players === 2 && S.stock.length) data.push(T.draw+' '+S.stock.length);
    contract.innerHTML = data.map((x,i) => S.trump >= 0 && i === 1 ? '<span class="tromf">'+view.text(x)+'</span>' : '<span>'+view.text(x)+'</span>').join('');
  }
  async function crAuction() {
    const p = S.turn;
    busy = !!p; render();
    let b;
    if (p) { await think(500); b = R.chooseBid(S,p,level); }
    else {
      const bids = [0,...Array.from({length:R.limit(S.hand[0])},(_,i) => i+1).filter(n => n > S.high)];
      const i = await ask(T.bidAsk,bids.map(n => n || T.pass),bids);
      b = bids[i]; busy = true;
    }
    R.bid(S,p,b); save(); render();
    if (S.phase === 'play') await hold(380);
  }
  function crEnd() {
    const r = R.score(S), names = crNames();
    if (!S.result) {
      S.result = r; handNo++; dealer = S.next[S.dealer];
      r.pts.forEach((v,i) => totals[i] += v);
      const w = R.match(S,totals);
      if (w >= 0) wins[Number(w !== 0)]++;
      save();
    }
    render();
    const w = R.match(S,totals), over = w >= 0;
    const row = (label,a,cls = '') => '<tr class="'+cls+'"><th>'+esc(label)+'</th>'+names.map((_,i) => '<td>'+a[i]+'</td>').join('')+'</tr>';
    const html = '<p>'+T.bid+' · '+names[r.side]+' · '+S.high+' = '+S.high*33+' '+T.need+'</p>'+
      '<table><thead>'+row('',names)+'</thead><tbody>'+row(T.cards,S.cards)+row(T.calls,S.bonus)+row(T.points,r.raw,'sum')+
      row(T.written,r.pts.map(n => n > 0 ? '+'+n : n))+row(T.game,totals,'sum')+'</tbody></table>'+
      (!over && Math.max(...totals) >= S.o.target ? '<p>'+T.margin+'</p>' : '');
    finish(over ? w === 0 ? T.won : T.lost : T.handEnd,w === 0,html,over ? T.again : T.next,() => over ? newMatch() : newHand());
  }

   
  const saBid = (b) => typeof b === 'number' ? SUIT[b] : T[b];
  function saContract() {
    const b = ['','','double','three','four','coffee'][S.factor];
    return [S.trump === 4 ? T.sun : T.hokom + (S.trump < 0 ? '' : ' ' + SUIT[S.trump]),
      T.buyer + ' ' + SEAT[S.taker], b && T[b + (S.locked ? 'Lock' : '')]].filter(Boolean).join(' · ');
  }
  function saInfo() {
    const bidding = S.phase === 'trump', first = !S.trick.length && !S.tricks;
    for (let p = 1; p < 4; p++) {
      const bids = S.auction.filter(([q]) => q === p);
      const last = bids.findLast(([,b]) => b !== 'pass') || bids.at(-1);
      offers[p].innerHTML = view.text(first && last ? saBid(last[1]) : '');
    }
    contract.innerHTML = view.text(S.taker < 0 ? T.dealer + ' ' + SEAT[S.dealer] : saContract());
    tags[0].hidden = bidding;
    const trick = S.collect || S.trick, winning = trick.length ? R.winner({...S,trick}) : -1;
    for (const e of board.querySelectorAll('.winning')) e.classList.remove('winning');
    if (winning >= 0) els[trick.find(([q]) => q === winning)[1]].classList.add('winning');
  }
  async function saTrump() {
    busy = true; render();
    const p = S.turn, legal = R.options(S), stage = S.stage, old = S.dealer;
    let b;
    if (p) { await think(650); b = R.chooseTrump(S,p,level,totals); }
    else {
      const list = stage === 'suit' ? [0,1,2,3] : stage === 'raise' ? legal : ['hokom','sun','ashkal','pass'];
      const title = stage === 'suit' ? T.suit : stage === 'raise' ? T.raiseAsk : T.rounds[S.round];
      b = list[await ask(title,list.map((x) => legal.includes(x+'Lock') ? T[x]+' '+T.open : saBid(x)),list,legal)];
    }
    R.take(S,b,totals); dealer = S.dealer; save(); render();
    if (old !== dealer) { await announce(0,T.againDeal); await dealAnim(); }
    else if (S.phase === 'play') await hold(850);
  }
  function saTip() {
    if (!S.trick.length) return S.locked && R.legal(S,0).length < S.hand[0].length ? T.locked : T.leadTip;
    const led = su(S.trick[0][1]), same = S.hand[0].filter((x) => su(x) === led), L = R.legal(S,0);
    if (same.length) return L.length < same.length ? T.raise : T.follow;
    if (L.length < S.hand[0].length) return S.trick.some(([,x]) => su(x) === S.trump) ? T.overcut : T.cut;
    return T.free;
  }
  function saCall(key,a) {
    if (key === 'project') return T.projects[a];
    if (key !== 'show') return T[key];
    return T.projects[a.type] + '  \u2066' + a.cards.map((c) => NAME[rk(c)]+SUIT[su(c)]).join(' ') + '\u2069';
  }
  function saEnd(r,over,restore) {
    const w = S.factor === 5 || !S.o.target ? r.w : +(totals[1] > totals[0]);
    if (!restore && over) wins[w]++;
    save(); render();
    const line = S.factor === 5 ? T.gahwa[r.w] : r.sweep >= 0 ? T.sweep[r.w] : S.factor > 1 ? T.doubled[r.w] : (r.failed ? T.failed : T.made)[S.taker%2];
    const rows = [[T.raw,r.raw],[T.cardPts,r.cards],[T.bonus,r.bonus],[T.baloot,r.belote],[T.extra,r.extra],[T.total,r.total],[T.thisHand,r.pts],[T.game,totals]];
    const html = '<b>'+view.text(saContract())+'</b><p>'+esc(line)+'</p><table><thead><tr><th></th><th>'+T.us+'</th><th>'+T.them+
      '</th></tr></thead><tbody>'+rows.map(([name,v],i) => '<tr class="'+(i>=5?'sum':'')+'"><th>'+esc(name)+'</th>'+
      [0,1].map((j) => '<td>'+(S.factor === 5 && v === r.pts ? (j === w ? T.coffee : 0) : v[j])+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
    finish(over ? w ? T.lost : T.won : T.handEnd,over && !w,html,over ? T.again : T.next,() => over ? newMatch() : newHand());
  }

   
  async function announce(p, text) {
    calling = true; if (say.classList.contains('waiting')) tell('');
    call.style.left = p ? tags[p].style.left : CC || HR || BG || SA || text === T.againDeal ? '50%' : '70px';
    call.style.top = (p ? geo.ch * 0.42 - geo.trim + (CC ? 80 : BG || SA || HR ? 50 : 45) : geo.H - geo.ch - (SA ? 76 : 61)) + 'px';
    call.classList.toggle('bonus', text !== T.pass && text !== T.againDeal);
    call.innerHTML = view.text(text);
     
    const trick = S.collect || S.trick, laid = trick.length && !call.matches('.weis, .zvanja');  
    if (laid && !p && trick.some(([q]) => !q)) {
       
      const half = call.offsetWidth/2+6, line = contract.getBoundingClientRect(), home = board.getBoundingClientRect(), y = geo.mine[2]-10;
      const full = line.width && Math.abs((line.top+line.bottom)/2-home.top-y) < 22 && line.left-home.left < geo.mine[0]+half*2;
      call.style.left = (full ? geo.mine[0]-geo.cw*geo.trickScale-half : geo.mine[0]+half)+'px'; call.style.top = y+'px';
    } else if (laid && p === 2) {
      const home = board.getBoundingClientRect(), high = geo.partner[1], height = call.offsetHeight*.7;
      const from = Math.max(...[tags[2], contract, info, ...(offers || [])].filter(e => e?.offsetWidth && e.textContent.trim()).map(e => e.getBoundingClientRect())
        .filter(r => r.top-home.top < high && r.left-home.left < geo.cx+30 && r.right-home.left > geo.cx-30).map(r => r.bottom-home.top), 0);
      if (high-from >= height) call.style.top = (from+high)/2+'px';
      else {
        call.style.top = high+10+'px';
        call.style.left = geo.partner[0]+6+call.offsetWidth/2+'px';
      }
    } else if ((CC || BG || SA) && p === 2) {
      const min = call.offsetWidth / 2 + 3;
      call.style.left = Math.max(min, Math.min(geo.W - min, parseFloat(tags[p].style.left))) + 'px';
    }
    await hold(text === T.pass ? 550 : 1350); call.textContent = ''; calling = false;
  }
   
  const laid = PIN && add('div','laid'), note = PIN && add('div','pinNote');
  const pinOrder = c => su(c)*10 - R.rank(c);
   
  function pinLine() {
    contract.innerHTML = view.text((S.high ? SEAT[S.taker] + ' · ' + S.high : T.dealer + ' · ' + SEAT[S.dealer]) +
      (S.trump >= 0 ? ' · ' + view.suit(S.trump) + ' ' + SUIT[S.trump] : ''));
    contract.style.bottom = (geo.hand+30)+'px';
  }
  function pinInfo() {
    const {H,hand:height,cx,cy} = geo, phase = S.phase, meld = phase === 'meld', bid = phase === 'auction';
    board.dataset.phase = phase;
    if (box) placeBox();
    pinLine();
    tags.forEach((tag,p) => {
      const b = S.bids[p];
      tag.hidden = meld || !p;
      tag.textContent = SEAT[p] + (bid && b !== -1 ? ' · ' + (b === -2 ? T.helpShort : b || T.pass) :
        phase === 'play' ? ' · ' + S.taken[p] : '');
    });
    laid.hidden = !meld;
    if (meld) {
      laid.innerHTML = [2,1,3,0].map(p => {
        const {cards,pts} = S.meld[p];
        const shown = cards.slice().sort((x,y) => pinOrder(x)-pinOrder(y)).map(c =>
          '<i class="' + (su(c)%2 ? 'red' : '') + '" style="--s:' + su(c) + '" aria-label="' + esc(label(c)) + '">' + NAME[rk(c)] + '<span>' + view.text(SUIT[su(c)]) + '</span></i>').join('');
        return '<div><strong>' + esc(SEAT[p]) + ' · ' + pts + '</strong><div>' + shown + '</div></div>';
      }).join('');
      laid.style.bottom = (height+(innerWidth<390 || Soli.sideways() && innerWidth<=760 ? 66 : 162))+'px';
    }
    const play = phase === 'play', trading = phase === 'exchange' && !S.turn && !busy;
     
    const twin = play && S.trick.some(([,c]) => S.hand[0].some(x => su(x) === su(c) && rk(x) === rk(c)));
    note.textContent = play ? twin ? T.first : '' : trading ? S.taker ? T.give : T.back : '';
    note.style.bottom = (trading ? H-cy+32 : height+6)+'px';
    act.hidden = !trading;
    if (trading) {
      act.textContent = T.send + ' · ' + picks.length + '/4'; act.disabled = picks.length !== 4;
      act.style.left = cx+'px'; act.style.top = cy+'px';
    }
    board.dataset.turn = !busy && !S.turn && (trading || play) ? 'me' : '';
    for (const c of S.hand[0]) els[c].classList.toggle('received',!!S.sent[2]?.includes(c) && (trading || meld));
  }
  function focusBid(title) {
    box.setAttribute('role','dialog');
    if (title) box.setAttribute('aria-label',title);
    const rect=board.getBoundingClientRect();
    if (rect.bottom>0 && rect.top<innerHeight) box.querySelector('button:enabled')?.focus({preventScroll:true});
  }
  function pinAsk() {
    return new Promise(ok => {
      box = add('div','pick'); placeBox();
      const finish = x => { box.remove(); box = null; ok(x); };
      const title = document.createElement('p'); box.append(title);
      const button = (text,id,fn) => {
        const b = document.createElement('button'); b.type = 'button'; b.dataset.bid = id;
        b.innerHTML = view.text(text); b.onclick = fn || (() => finish(id)); box.append(b); return b;
      };
      if (S.phase === 'meld') {
        title.textContent = S.trump < 0 ? T.stuck : S.set ? T.set : T.need + ' · ' + Math.max(0,S.high-S.points[S.taker%2]);
        button(S.set ? T.handEnd : T.play,0);
        if (!S.taker && !S.set) button(T.fold,1);
      } else {
        const suits = R.suits(S.hand[0]);
        if (S.phase === 'name') {
          title.textContent = T.choose;
          SUIT.forEach((s,t) => {
            const b = button(s+' '+view.suit(t),t); b.disabled = !suits.includes(t);
            if (t%2) b.className = 'r';
          });
        } else {
          const min = S.high ? S.high+10 : 250;
          title.innerHTML = view.text(suits.length ? T.meld + '   ' + suits.map(t => SUIT[t]+' '+R.meld(S.hand[0],t,S.o.extra).pts).join('   ') : T.noPair);
          if (suits.length) {
            let n = min;
            const update = v => { n += v; minus.disabled = n === min; call.textContent = T.bid+' '+n; };
            const minus = button('−','minus',() => update(-10)), call = button('',1,() => finish(n));
            minus.setAttribute('aria-label',T.lower); button('+','plus',() => update(10)).setAttribute('aria-label',T.raise);
            box.suggest = value => update(value-n);
            update(0); box.append(document.createElement('br'));
          }
          button(T.pass,0);
          button(T.help,-2).title=T.helpTip;
        }
      }
      focusBid(title.textContent || T.bid); mark(true);
    });
  }
  async function pinTurn() {
    const p = S.turn, phase = S.phase;
    busy = true; render();
    if (phase === 'meld') R.begin(S,!!await pinAsk());
    else if (phase === 'exchange') {
      if (!p) { busy = false; render(); return false; }
      await think(700); R.pass(S,R.choosePass(S,p,level));
    } else {
      if (p) await think(620);
      const v = p ? R.chooseBid(S,p,level) : await pinAsk();
      if (!p) Soli.moved?.();
      if (phase === 'auction') R.bid(S,p,v); else R.name(S,v);
    }
    save(); render(); return true;
  }
  function eInfo() {
    const first = !S.tricks && !S.trick.length, bidding = S.phase === 'trump';
    contract.innerHTML = view.text(bidding ? T.dealer + ' · ' + SEAT[S.dealer] :
      T.trump + ' ' + SUIT[S.trump] + ' · ' + SEAT[S.taker] + (S.out >= 0 ? ' · ' + T.solo : ''));
    contract.title = bidding ? '' : view.suit(S.trump);
    contract.style.top = bidding ? dealerTop() + 'px' : '';
    contract.style.bottom = bidding ? '' : (geo.ch + 16) + 'px';
    tags[0].hidden = bidding;
    for (let p = 0; p < 4; p++) {
      if (p === S.out) tags[p].textContent += ' · ' + T.out;
      else if (S.phase === 'play') tags[p].textContent += ' · ' + S.taken[p];
      if (!p) continue;
      const bid = first && S.auction.findLast(([q]) => q === p);
      offers[p].innerHTML = view.text(!bid ? '' : bid[1] >= 0 ?
        (S.passes >= 4 || S.up === 52 ? view.suit(bid[1]) : p === S.dealer ? T.picked : T.ordered) + ' ' + SUIT[bid[1]] :
        p === S.dealer && S.passes >= 4 ? T.down : T.pass);
    }
     
    const beside = bidding && S.passes < 4 && (board.classList.contains('short-table') || parseFloat(offers[2].style.top) + 18 > geo.cy - geo.ch * 1.1);
    offers[2].style.left = geo.cx + (beside ? geo.cw * .6 + 10 : 0) + 'px'; offers[2].style.translate = beside ? '0 -50%' : '';
    act.hidden = !(S.phase === 'discard' && !S.turn && S.up === 52);
    if (!act.hidden) { act.textContent = T.alone; act.setAttribute('aria-pressed', S.out === 2); }
  }
  function eAsk() {
    const blind = S.up === 52, first = !blind && S.passes < 4, a = R.options(S);
    return new Promise((ok) => {
      box = add('div', 'pick ' + (first ? 'order' : 'nameSuit'));
      const finish = (t, alone) => { box.remove(); box = null; ok([t,alone]); };
      const button = (text, id, f) => {
        const b = document.createElement('button'); b.type = 'button'; b.dataset.bid = id;
        b.innerHTML = view.text(text); b.onclick = f; box.append(b); return b;
      };
      if (first) {
        const t = su(S.up);
        if (!R.forced(S)) button(S.dealer ? T.order : T.pickup, t, () => finish(t,false));
        button(T.alone, 'alone', () => finish(t,true));
      } else {
        const title = document.createElement('p'); title.textContent = blind ? T.blind : T.choose; box.append(title);
        let alone = false;
        SUIT.forEach((sign, t) => {
          const b = button(sign + ' ' + view.suit(t), t, () => finish(t,alone));
          b.disabled = !a.includes(t); if (t % 2) b.className = 'r';
        });
        if (!blind) {
          const b = button(T.alone, 'alone', () => b.setAttribute('aria-pressed', alone = !alone));
          b.setAttribute('aria-pressed', 'false');
        }
      }
      if (a.includes(-1)) button(T.pass, -1, () => finish(-1,false));
      placeBox(); focusBid(box.querySelector('p')?.textContent || T.choose); mark(true);
    });
  }
  async function eTrump() {
    busy = true; render();
    if (S.turn) await hold(800);
    const [t, alone] = S.turn ? R.chooseTrump(S, S.turn, level, totals) : await eAsk();
    if (!S.turn) Soli.moved?.();
    const redeal = S.passes === 7 && t < 0;
    R.take(S,t,alone); dealer = S.dealer; save(); render();
    if (redeal) { tell(T.redeal); await hold(1250); tell(''); await dealAnim(); }
    else if (t >= 0) await hold(800);
  }
  function ccLabel(b,short=false) {
    if (b < 0) return b === -1 ? T.pass : b === -2 ? T.double : T.redouble;
    const s = b%10;
    return (b >= 250 ? T.capot : b-s)+' '+(s<4 ? SUIT[s] : short ? T.short[s-4] : T.special[s-4]);
  }
  function ccInfo() {
    const name = S.high ? SEAT[S.taker]+' · '+ccLabel(S.high+S.trump,S.factor>1) : T.dealer+' · '+SEAT[S.dealer];
    contract.textContent = name;
    if (S.factor>1) contract.innerHTML = '<span>'+contract.textContent+'</span><i> · </i><span>'+ccLabel(-S.factor)+' ×'+S.factor+'</span>';
    for (let p=1;p<4;p++) {
      const bid = S.phase === 'trump' && S.auction.findLast(([q]) => p === q);
      offers[p].textContent = bid ? ccLabel(bid[1],true) : '';
    }
    if (S.phase==='play') {
      const pts = S.belote.slice();
      S.won.forEach((h,p) => { for (const c of h) pts[p%2] += R.value(S,c); });
      offers[2].innerHTML = '<span>'+T.thisHand+'</span><i> · </i><span>'+T.us+' '+pts[0]+' · '+T.them+' '+pts[1]+'</span>';
    }
  }
  function ccResult(r) {
    const sum = r.base+' + '+S.high;
    const calc = S.factor===1 ? sum : (S.o.bidOnly ? sum : '('+sum+')')+' × '+S.factor;
    return (r.failed ? T.failed : T.made)+' · '+(r.w ? T.them : T.us)+' · '+calc+' = '+r.pts[r.w];
  }
  function ccAsk() {
    return new Promise(resolve => {
      const a = R.options(S), nums = a.filter(b => b>0 && b%10===0);
      let n = nums[0];
      box = add('div','pick'); placeBox();
      const title = document.createElement('p');
      title.textContent = nums.length ? T.ask : S.factor === 2 ? T.reply : ccLabel(S.high+S.trump);
      box.append(title);
      function row(cls) {
        const e = document.createElement('div'); e.className = cls; box.append(e); return e;
      }
      function button(e,label,b,fn) {
        const el = document.createElement('button'); el.type = 'button'; el.textContent = label;
        el.dataset.bid = b; e.append(el);
        el.onclick = fn || (() => { box.remove(); box = null; resolve(Number(el.dataset.bid)); });
        return el;
      }
      if (nums.length) {
        const points = row('amount'), strain = row('strain');
        function select(x) {
          n = x;
          for (const b of points.children) b.setAttribute('aria-pressed', Number(b.dataset.bid) === n);
          [...strain.children].forEach((b,s) => {
            b.dataset.bid = n+s;
            b.setAttribute('aria-label',(n === 250 ? T.capot : n)+' '+(s<4 ? view.suit(s) : T.special[s-4]));
          });
        }
        for (const x of nums) button(points,x===250 ? T.capot : x,x,()=>select(x));
        for (let s=0;s<(S.o.special ? 6 : 4);s++) {
          const b = button(strain,s<4 ? SUIT[s] : T.special[s-4],n+s);
          if (s<4 && s%2) b.className = 'r';
        }
        select(n);
      }
      const actions = row('actions');
      for (const b of a.filter(x => x<0)) button(actions,ccLabel(b),b);
      focusBid(title.textContent); mark(true);
    });
  }
  async function ccTurn() {
    const old = S.dealer, p = S.turn;
    if (p) {
       
      const interrupt = R.options(S,0).includes(-2);
      let doubled = false;
      if (interrupt) {
        box = add('div','pick'); placeBox();
        const b = document.createElement('button'); b.textContent = T.double; b.dataset.bid = -2; box.append(b); Soli.speak(T.double);
        b.onclick = () => { doubled = true; b.disabled = true; };
      }
      await hold(interrupt ? 1350 : 780);
      if (box) { box.remove(); box = null; }
      if (doubled) R.take(S,-2,0);
      else R.take(S,R.chooseTrump(S,p,level));
    } else R.take(S,await ccAsk());
    dealer = S.dealer; save(); render();
    if (old !== dealer) { await announce(0,T.againDeal); await dealAnim(); }
  }

   
  const takes = (suit, first) => FR && first ? T.take : (HR ? view.suit(suit) + ' ' : '') + SUIT[suit];
  function spoken(p) {
    if (!['trump', 'meld', 'play'].includes(S.phase) || S.tricks || S.trick.length) return '';
    if (S.taker === p) return takes(S.trump, S.passes < 4);
    let q = R.next(S.dealer, S.o);
    for (let i = 0; i < S.passes % 4; i++, q = R.next(q, S.o)) if (q === p) return T.pass;
    return '';
  }
   
  const firstDealer = () => [0, 1, 2, 3].find(d => R.next(d, rules) === 0);
  async function trump() {
    if (CC) return ccTurn();
    if (SA) return saTrump();
    if (EU) return eTrump();
    const p = S.turn, choices = R.options(S), first = FR && S.passes < 4;
    busy = true; render();
    let suit;
    if (BG) {
      const bids = [...R.contracts, S.factor > 1 ? 7 : 6, -1];
      if (!p) suit = bids[await ask(T.ask, bids.map(bidName), bids, choices)];
      else { await think(600); suit = R.chooseTrump(S, p, level); }
      const redeal = S.passes === 3 && suit < 0;
      R.take(S, suit); dealer = S.dealer; save(); render();
      if (redeal) { await announce(0, T.againDeal); await dealAnim(); }
      else if (S.phase === 'play') await hold(900);
      return;
    }
    if (p === 0) {
      const prompt = FR ? (first ? T.ask : T.second) : (choices.includes(-1) ? T.ask : T.forced);
      suit = choices[await ask(prompt, choices.map((s) => s < 0 ? T.pass : HR ? view.suit(s)+' '+SUIT[s] : first ? T.take : SUIT[s]), choices)];
    } else {
      await think(480); suit = R.chooseTrump(S, p, level);
      const words = suit < 0 ? T.pass : takes(suit, first);
      if (offers) { offers[p].innerHTML = view.text(words); seatNames(); Soli.speak(SEAT[p], words); await hold(suit < 0 ? 650 : 1100); }
      else if (suit < 0) await announce(p, T.pass);  
    }
    if (!S.turn) Soli.moved?.();
    const redeal = S.passes === 7 && suit < 0;
    R.take(S, suit); dealer = S.dealer; save(); render();
    if (redeal) { await announce(0, T.againDeal); await dealAnim(); }
    else if (suit >= 0) await hold(620);
  }
   
  const myTurn = () => TR && S.turn === S.dummy ? S.taker === 0 : S.turn === 0;
  const trLabel = k => k<4 ? T.trump+' '+SUIT[k]+' '+pack.suits[k] : T.names[k-4];
  function bidLog() {
    return (S.auction || []).map(([p,b])=>SEAT[p]+' '+(b || T.pass)).join(' · ');
  }
  function contractLine(d) {
    const name=S.teams ? d.p%2 ? T.them : T.us : SEAT[d.p];
    const score=(d.won ? '+' : '−')+d.bid;
    const label=name+' · '+d.made+'/'+d.bid+' ('+score+')';
    if (!d.number) return label;
    const all=S.buried ? 16 : 13;
    const reason=d.won ? d.number===all ? T.lastMade : T.wonAt.replace('{}',d.number) :
      d.number===all ? T.shortBy.replace('{}',d.bid-d.at) :
      T.lostAt.replace('{}',d.number).replace('{}',d.bid-d.at).replace('{}',all-d.number);
    return label+' · '+reason;
  }
  function trInfo() {
    tags[2].hidden=!!S.buried;
    if (S.phase==='bury' && !S.turn && !busy) {
      act.hidden=false; act.disabled=picks.length!==4;
      act.style.left=geo.cx+'px'; act.style.top=geo.cy+'px';
      act.textContent='Göm · '+picks.length+'/4';
    }
    tags[0].hidden = !S.turn && (KING && S.phase==='select' || BAT && phone.matches && S.phase==='bid' || S.phase==='bury');  
    const n = S.handNo+1+' / '+S.o.deals, playing = S.kind >= 0;
    const title = S.phase==='bury' ? S.turn?'Dört kâğıt gömüyor':'Gömeceğin dört kâğıdı seç' : playing ? trLabel(S.kind) : S.fixed ? T.fixed : KING ? T.select : S.phase === 'name' ? T.name : T.auction;
    const caller = S.teams && S.taker === 2 ? SEAT[2] : S.taker >= 0 ? SEAT[S.taker] : '';
    info.textContent = [n,caller,title,S.dummy > 0 ? T.open+' '+(S.dummy === 2 ? T.partner : SEAT[S.dummy]) : S.dummy === 0 ? T.open+' '+T.you : ''].filter(Boolean).join(' · ');
    if (BAT) {
      if (S.phase==='bid' && S.auction?.length) info.textContent=bidLog();
      if (playing) {
        const seat=S.fixed ? 0 : S.taker;
        const made=S.taken[seat]+(S.teams ? S.taken[seat^2] : 0);
        const progress=made+'/'+S.bids[seat];
        info.textContent=[n,caller || SEAT[seat],progress,title,S.dummy>=0 ? T.open+' '+SEAT[S.dummy] : ''].filter(Boolean).join(' · ');
      }
    }
    tags.forEach((e,p) => {
      const b = S.bids[p], name = SEAT[p];
      let value=b<0 ? '' : b || T.pass;
      if (KING) value=S.pts[p];
      else if (playing) value=b ? S.taken[p]+'/'+b : T.pass+' · '+S.taken[p]+(geo.W < 380 ? '' : ' '+T.trick);  
      e.textContent = name+(value !== '' ? ' · '+value : '');
    });
  }
  function trAsk(a) {
    return new Promise(ok => {
      box = add('div','pick'); box.dataset.phase = S.phase; box.setAttribute('role','dialog');
      const select = S.phase === 'select', check = S.phase === 'check', bid = S.phase === 'bid';
      const title = check ? (S.kind === 8 ? T.checkHeart : T.checkTrump) : bid ? T.ask : select ? T.askGame : T.name;
      box.setAttribute('aria-label',title);
      box.innerHTML = '<p>'+esc(title)+'</p>'; mark(true);
      function button(x,label,cls='') {
        const b = document.createElement('button'); b.type = 'button'; b.dataset.bid = x; b.disabled = !a.includes(x);
        b.textContent = label; b.className = cls;
        b.onclick = () => { box.remove(); box = null; ok(x); }; box.append(b); return b;
      }
      if (select) {
        const table = document.createElement('table');
        const row = (label,list) => '<tr><th>'+esc(label)+'</th>'+list.map(x => '<td>'+esc(x)+'</td>').join('')+'</tr>';
        table.innerHTML = row(T.leftOver,SEAT)+row(T.penalty,S.quota.map(q => q[0]))+row(T.trump,S.quota.map(q => q[1]));
        box.append(table);
        S.open.forEach((v,i) => button(i+4,T.names[i]+' · '+v,'pen'));
      }
      if (check) { button(0,T.keepDeal); button(1,T.redeal); }
      else if (bid) {
        const cost=b=>b===(S.buried ? 16 : 13) ? T.cost :
          [b,b,b+1,b,b-1,b].reduce((s,n)=>s.replace('{}',n),T.example);
        const example=a.includes(6) ? 6 : a[0];
        box.firstChild.textContent=example ? T.ask : T.pass;
        for (const x of a) {
          const b=button(x,x || T.pass);
          if (x) b.setAttribute('aria-description',cost(x));
        }
        placeBox();
        box.querySelector('button').focus({preventScroll:true});
        return;
      }
      else SUIT.forEach((s,i) => button(i,s,i%2 ? 'r' : '').setAttribute('aria-label',trLabel(i)));
      placeBox(); box.querySelector('button:enabled').focus({preventScroll:true});
    });
  }
  async function trTurn() {
    busy = true; render();
    const p = S.turn, check = S.phase === 'check';
    if (p) await think(550);
    const x = p ? await Computer.reply(R,S,level,'chooseTrump',undefined,p) : await trAsk(R.options(S));
    R.take(S,x); save(); if (KING) layout(); render();
    if (check && x) { tell(T.cancelDeal); await hold(1200); tell(''); await dealAnim(); }
    else if (S.phase === 'play') await hold(750);
  }
  function trEnd(restore=false) {
    busy = false;
    const pts = R.score(S).pts;
    if (!restore) {
      totals = totals.map((v,p) => v+pts[p]); handNo++; dealer = KING ? S.taker : R.nextDealer(S);
      sheet.push({p:S.taker,k:S.kind,pts});
    }
    const over = R.over(S), out = R.out(S,totals), cols = S.teams ? [0,1] : S.buried ? [0,1,3] : [0,1,2,3];
    const draw = !KING && Table.placing(cols.map(p=>totals[p]))==='draw';
    if (over && !restore && !draw) wins[out[0] ? 0 : 1]++;
    render(); save();
    const header = S.teams ? [T.us,T.them] : cols.map(p=>SEAT[p]);
    const first = p => ahead(over && !KING,!!out[p],true);  
    const row = (label,list,sum=false) => '<tr'+(sum?' class="sum"':'')+'><th>'+esc(label)+'</th>'+cols.map(p => '<td'+(sum ? first(p) : '')+'>'+esc(list[p])+'</td>').join('')+'</tr>';
    const lines = KING ? sheet.map(({k,pts},i) => row((i+1)+'. '+(k<4 ? T.trump+' '+SUIT[k] : T.names[k-4]),pts)).join('') :
      row(T.bid,S.teams ? cols.map(p => p === S.taker%2 ? S.bids[S.taker] : T.pass) : S.bids.map(b => b || T.pass))+
      row(T.taken,S.teams ? cols.map(p => S.taken[p]+S.taken[p+2]) : S.taken)+row(T.thisHand,pts);
    const html = (BAT && S.auction ? '<p>'+esc(bidLog())+'</p>' : '')+
      '<table><thead><tr><th></th>'+header.map((n,k) => '<th'+first(cols[k])+'>'+esc(n)+'</th>').join('')+'</tr></thead><tbody>'+lines+
      (over && KING ? row(T.result,out.map(v => v ? T.safe : T.down),true) : '')+row(T.game,totals,true)+'</tbody></table>';
    const title = S.king >= 0 ? SEAT[S.king]+' · King!' : over ? draw ? T.draw : out[0] ? T.won : T.lost : T.handEnd;
    finish(title,over && !draw && out[0],html,over ? T.again : T.next,() => over ? newMatch() : newHand());
  }
   
  const bySeats=()=>S.taker<0 ? '' : SEAT[S.taker]+(S.mate<0 ? '' : ' + '+SEAT[S.mate]);
  function byName(showSeats=true) {
    const open=S.phase!=='auction', game=open && (S.high===3 || S.high===5) ? pack.suits[S.trump]+'-'+T.names[S.high] : T.names[S.high];
    return [showSeats && bySeats(),game,open && S.ace>=0 && label(S.ace),S.factor===4 ? T.re : S.factor===2 && T.kontra].filter(Boolean).join(' · ');
  }
  function byInfo() {
    const auction=S.phase==='auction' || S.phase==='redeal';
     
    const line=auction && !(S.high && S.turn) ? '' : [bySeats(),byName(false)].filter(Boolean).map(x=>'<span>'+esc(x)+'</span>').join('<i> · </i>');
    if (contract.line!==line) contract.innerHTML=contract.line=line;
    tags[0].hidden=S.phase!=='play' || !!S.turn || busy || !!say.textContent;
    if (S.phase==='kontra') tags.forEach(t=>t.classList.remove('on'));
  }
  function byAsk(a) {
    return new Promise(resolve=>{
      box=add('div','pick'); box.setAttribute('role','dialog');
      const choose=b=>{ box.remove(); box=null; resolve(b); };
      function button(b,text,note,go) {
        const el=document.createElement('button'); el.dataset.bid=b;
        el.innerHTML=text+(note ? '<small>'+note+'</small>' : '');
        el.disabled=!go && !a.includes(b); el.onclick=go || (()=>choose(b)); box.append(el); return el;
      }
      function show(mode) {
        box.className='pick '+mode; box.replaceChildren();
        const ace=mode==='ruf', solo=mode==='solo' || mode==='soloTout';
        if (S.phase!=='auction') {
          box.className='pick double'; box.setAttribute('aria-label',T[S.phase]);
          button(1,T[S.phase]); button(0,T.no);
        } else {
          const title=ace ? T.chooseAce : solo ? T.chooseSuit : S.high ? byName() : T.ask;
          box.setAttribute('aria-label',title);
          box.innerHTML='<p>'+title+'</p>';
          if (ace || solo) {
            for (const s of ace ? [2,0,3] : [2,0,1,3]) {
              const pic=ace ? '<i class="mini" style="--r:0;--s:'+s+'"></i>' : view.text(SUIT[s]);
              button((ace ? 1 : mode==='soloTout' ? 11 : 6)+s,pic+(ace ? label(13*s) : pack.suits[s]));
            }
            const note=document.createElement('small'); note.textContent=ace ? T.need : T.soloNeed;
            box.append(note); button('back',T.back,'',()=>show('byGames'));
          } else if (mode==='tout') {
            button(10,T.names[4],T.allEight);
            button('soloTout',T.names[5],T.allEight,()=>show('soloTout')).disabled=!a.some(b=>b>10);
            button('back',T.back,'',()=>show('byGames'));
          } else {
            const calls=[2,0,3].map(s=>'<span class="'+(a.includes(1+s) ? '' : 'off')+'">'+view.text(SUIT[s])+pack.suits[s]+'</span>').join('');
            if (S.high) {
              const note=document.createElement('small');
              note.textContent=S.duel?.[0]===0 ? T.hold : T.higher;
              box.append(note);
            }
            const ruf=button('ruf',T.names[1]+'<span class="calls">'+calls+'</span>',S.high ? '' : T.need,()=>show('ruf'));
            ruf.disabled=!a.some(b=>b>0 && b<5);
            button(5,T.names[2],S.o.tout ? '' : T.alone);
            button('solo',T.names[3],S.o.tout ? '' : T.solo,()=>show('solo')).disabled=!a.some(b=>b>5 && b<10);
            if (S.o.tout) button('tout','Tout',T.allEight,()=>show('tout')).disabled=!a.some(b=>b>=10);
            button(0,S.high ? T.good : T.pass);
          }
        }
        placeBox(); focusBid();
      }
      show('byGames'); mark(true);
    });
  }
  async function byTurn() {
    busy=true; render();
    const p=S.turn, a=R.bids(S,p);
    if (p && S.phase==='auction') await hold(430);
    if (S.phase==='kontra' && p===R.next(S.taker)) await hold(380);
    const b=a.length===1 ? a[0] : p ? R.chooseBid(S,p,level) : await byAsk(a);
    R.bid(S,p,b); save(); render();
    if (b && S.factor>1) await hold(850);
  }
  function byEnd(restore=false) {
    const r=R.score(S);
    busy=false;
    if (!restore) {
      S.result=r; handNo++; dealer=R.next(dealer);
      totals=totals.map((v,p)=>v+r.pts[p]);
    }
    const over=handNo>=S.o.deals, top=Math.max(...totals), win=totals[0]===top, draw=win && totals.indexOf(top)!==totals.lastIndexOf(top);
    render(); save();
    const names=[SEAT[S.taker],SEAT[S.mate]].filter(Boolean).join(' + ');
    const opponents=SEAT.filter((_,p)=>p!==S.taker && p!==S.mate).join(' + ');
    const eyes=S.high===6 ? '<p>'+names+' · Sie</p>' : S.high ? '<p>'+names+' · '+r.cards+' '+T.eyes+'<br>'+opponents+' · '+(120-r.cards)+' '+T.eyes+'</p>' : '';
    const extra=[T.bonus[r.bonus],r.run && r.run+' '+T.run].filter(Boolean).join(' · ');
    const rows=SEAT.map((n,p)=>'<tr'+ahead(over,totals[p],top)+'><th>'+n+'</th>'+(S.high ? '' : '<td>'+S.cards[p]+'</td>')+'<td>'+(r.pts[p]>0 ? '+' : '')+r.pts[p]+'</td><td>'+totals[p]+'</td></tr>').join('');
    const html='<p>'+byName(false)+'</p>'+eyes+(extra ? '<p>'+extra+'</p>' : '')+'<table><thead><tr><th></th>'+(S.high ? '' : '<th>'+T.eyes+'</th>')+'<th>'+T.thisHand+'</th><th>'+T.game+'</th></tr></thead><tbody>'+rows+'</tbody></table>';
    finish(over ? draw ? T.draw : win ? T.won : T.lost : T.handEnd,over && win && !draw,html,over ? T.again : T.next,()=>over ? newMatch() : newHand());
  }

  const slot = () => KEY + (day ? '-daily' : '');
  const daily = MN && Soli.challenge(T,null,() => ({
    started: S?.tricks || S?.trick.length || handNo,
    resume: day && localStorage.getItem(KEY) ? () => openTable('') : null
  }));
  function openTable(date) {
    day = date;
    let saved;
    try { saved = JSON.parse(localStorage.getItem(slot())); } catch {}
    if (saved?.S?.g !== G || (saved.day || '') !== date) saved = null;
    const url = new URL(location.href);
    if (day) url.searchParams.set('daily',''); else url.searchParams.delete('daily');
    history.replaceState(history.state,'',url);
    $('day').setAttribute('aria-pressed',String(!!day));
    gen++; arrived([]); EndShow.reset(); Computer.reset(); Computer.forget(); $('end').hidden = true; steady = 0;
    box?.remove(); box = null; ended = false; busy = true;
    resumeHand(saved?.S);
    S = saved?.S; handNo = saved?.handNo || 0;
    daily(day);
    layout(); tell('');
    if (!saved) return newMatch();
    ({ totals, bags, dealer, wins, carry } = saved);
    matchRules = S.o;
    if (S.phase === 'done') return jEnd(!!S.result);
    render(); run(next);
  }

     
  const dwLast=add('div','dwLast');
  const dwLine=add('div','dwLine'), dwActions=add('div','dwActions choice');
  const dwGoal=add('i','dwGoal'), dwSchool=add('button','dwSchool',T.school);
  const dwHistory=add('button','dwHistory',T.history);
  const dwModal=document.createElement('dialog');
  dwModal.className='rules dwModal';
  document.body.append(dwModal);
  dwModal.addEventListener('click',e=>{ if(e.target===dwModal) dwModal.close(); });
  dwLine.setAttribute('aria-live','polite');
  const dwBid=i=>R.ladder[i]?.name || T.pass;
  const dwSigned=n=>n>0?'+'+n:String(n);
  const dwCard=c=>c>=52?T.joker:view.label(rk(c),su(c));
  const dwSeats=ps=>ps.map(p=>SEAT[p]).join(' + ');
  let dwChoice, dwSuggested;
  function dwButton(parent,name,click,id) {
    const button=document.createElement('button');
    button.type='button';
    button.textContent=name;
    if(id!=null) button.dataset.bid=id;
    button.onclick=click;
    parent.append(button);
    return button;
  }
  function dwOpen(title) {
    dwModal.innerHTML='<h2>'+esc(title)+'</h2>';
    if(!dwModal.open) dwModal.showModal();
    dwModal.setAttribute('aria-label',title);
    dwModal.scrollTop=0;
  }
  function dwText(text) {
    const p=document.createElement('p');
    p.textContent=text;
    dwModal.append(p);
    return p;
  }
  function dwClose() {
    dwButton(dwModal,S.phase==='done'?T.done:T.backToHand,()=>dwModal.close()).className='done';
    dwModal.querySelector('button').focus({preventScroll:true});
  }
  function dwLesson(i) {
    dwOpen(T.school+' · '+(i+1)+' / '+T.lesson.length);
    dwText(T.lesson[i]);
    const choices=[['9 vip','sol','9 gode'],['9 vip','9 gode','10'],['9 halve','10','9 gode'],
      [dwCard(26),dwCard(0)],['+40','+80','+160']];
    const note=document.createElement('p');
    note.setAttribute('role','status');
    choices[i]?.forEach((a,j)=>dwButton(dwModal,a,()=>{
      if(j===[1,0,2,1,1][i]) dwLesson(i+1);
      else note.textContent=T.retry;
    }));
    dwModal.append(note);
    dwClose();
  }
  dwSchool.onclick=()=>dwLesson(0);
  dwHistory.onclick=()=>{
    dwOpen(T.history);
    for(const {p,a} of S.auction) dwText(SEAT[p]+' · '+dwBid(a));
    dwClose();
  };
  function whistLayout(W,top,flat) {
    const wide=!flat && W>=900;
    const H=flat?Math.max(300,innerHeight-62):Math.max(402,Math.min(790,Soli.height()-top-(wide?60:42)));
    const cw=Math.floor(Math.min(112,(W-16)/6.25,(H-160)/((wide && H>=470?2.6:3)*pack.ratio))), ch=cw*pack.ratio;
    const home=H-ch-10, y=home-72;
    geo={W,H,cw,ch,cx:W/2,cy:(y+40)/2,home,y,flat,peek:0};
    board.style.setProperty('--cw',cw+'px');
    board.style.setProperty('--ch',ch+'px');
    board.style.height=H+'px';
    view.layout(cw,cw<84);
  }
  function dwCaption() {
    const b=R.contract(S), player=SEAT[S.taker];
    if(S.phase==='redeal') return T.redeal;
    if(!b) return SEAT[S.turn]+' '+T.bidding;
    const bid=player+' · '+b.name;
    if(S.phase==='bid') return bid;
    if(b.solo) return dwSeats([S.taker,...S.joined])+' · '+b.name;
    return [bid,S.trump>=0?T.trumpNames[S.trump]:S.phase==='play'||S.phase==='done'?T.without:'',
      S.called>=0?dwCard(S.called)+(S.partner>=0?' ('+(S.partner===S.taker?T.solo:SEAT[S.partner])+')':''):''].filter(Boolean).join(' · ');
  }
  function dwControls(mine,done) {
    const {home,y}=geo, b=R.contract(S);
    dwActions.replaceChildren();
    dwActions.style.top=y+'px';
    dwSchool.hidden=done || S.phase!=='bid';
    dwHistory.hidden=done || !S.auction.length || S.phase!=='bid';
    for(const e of [dwSchool,dwHistory]) e.style.top=(home-31)+'px';
    dwLine.style.top=(done?y-41:S.phase==='play' || S.collect?y:y-47)+'px';
    dwLine.textContent=done?dwOutcome():dwCaption();
    dwLine.title=dwLine.textContent;
    if(done) {
      dwButton(dwActions,T.result,dwResult).id='seeResult';
      dwButton(dwActions,ended?T.again:T.nextDeal,()=>ended?newMatch():newHand());
      return;
    }
    if(!mine || S.phase==='play') return;
    const a=R.choices(S), act=(n,id)=>dwButton(dwActions,n,()=>whistMove(id),id);
    if(S.phase==='bid') {
      const bids=a.filter(i=>i>=0);
      if(bids.length) {
        const select=document.createElement('select');
        select.setAttribute('aria-label',T.history);
        for(const i of bids) select.add(new Option(i===S.high?T.join+' · '+dwBid(i):dwBid(i),i));
        if(bids.includes(dwChoice)) select.value=String(dwChoice);
        select.onchange=()=>{ dwChoice=+select.value; };
        dwActions.append(select);
        const raise=dwButton(dwActions,T.bid,()=>whistMove(+select.value),'raise');
        if(dwSuggested!=null && dwSuggested>=0) raise.classList.add('hint');
      }
      act(T.pass,-1);
    } else if(S.phase==='exchange') {
      if(b.k!=='vip') act(T.stand,[]);
      const swap=dwButton(dwActions,T.swap+' '+picks.length+' / 3',()=>whistMove(picks.slice()),'swap');
      swap.disabled=picks.length!==3;
      dwLine.textContent=T.discard+' · '+b.name+(S.called>=0?' · '+dwCard(S.called):'');
    } else if(S.phase==='switch') {
      const c=S.kitty[S.turned-1];
      act(T.accept+' · '+(c>=52?T.without:T.trumpNames[su(c)]),1);
      if(a.includes(0)) act(T.more,0);
    } else {
      const ask=S.phase==='ask';
      dwLine.textContent=(ask?T.chooseCall:T.chooseTrump)+' · '+b.name+(S.called>=0?' · '+dwCard(S.called):'');
      for(const i of a) act(ask?dwCard(i):T.trumpNames[i],i);
    }
    if(dwSuggested!=null) {
      const id=Array.isArray(dwSuggested)?dwSuggested.length?'swap':'':dwSuggested;
      dwActions.querySelector('[data-bid="'+id+'"]')?.classList.add('hint');
    }
  }
  function whistRender() {
    if(!S) return;
    const {W,cw,cx,home,y,flat}=geo, done=S.phase==='done' && handNo>S.handNo, mine=!busy && !S.turn && !done;
    const playing=S.phase==='done' || S.phase==='play', opened=[1,2,3].some(p=>R.exposed(S,p) && S.hand[p].length);
    if(busy || done) dwSuggested=dwChoice=undefined;
    board.dataset.turn=mine?'me':'';
    board.dataset.phase=S.phase;
    board.classList.toggle('finished',done);
    Computer.free(mine || done,mine);
    const used=new Set(), legal=new Set(mine?R.choices(S):[]);
    const put=(c,x,top,width,z,up,extra='',by)=>{
      used.add(c);
      const e=els[c], own=extra==='mine', enabled=own && mine && ['exchange','play'].includes(S.phase) && legal.has(c);
      e.style.visibility='';
      e.style.transform='translate('+x+'px,'+top+'px) scale('+width/cw+')';
      e.style.zIndex=z;
      const hint=own && (Array.isArray(dwSuggested)?dwSuggested.includes(c):S.phase==='play' && dwSuggested===c);
      e.className='card '+(c>=52?'joker':(su(c)%2?'red ':'')+(rk(c)>9?'pic':''))+' '+extra+
        (up?' up':'')+(own && !enabled?' no':'')+(picks.includes(c)?' sel':'')+(hint?' hint':'');
      e.seen=null;
      if(up && !own && !extra.startsWith('dw')) Soli.faces([[e,0,0]],cw);
      if(by==null) delete e.dataset.by;
      else e.dataset.by=by;
      if(up) e.setAttribute('aria-label',dwCard(c));
      else e.removeAttribute('aria-label');
      e.setAttribute('aria-hidden',String(!up));
      if(enabled) { e.tabIndex=0; e.setAttribute('role','button'); }
      else { e.removeAttribute('role'); e.removeAttribute('tabindex'); }
      if(own && S.phase==='exchange') e.setAttribute('aria-pressed',String(picks.includes(c)));
      else e.removeAttribute('aria-pressed');
      return e;
    };
    const fan=(cards,x,top,w,span,z,up,extra)=>{
      const step=Math.min(w+4,(span-w)/Math.max(1,cards.length-1));
      const faces=cards.map((c,i)=>{
        const e=put(c,x-w/2+(i-(cards.length-1)/2)*step,top,w,z+i,up,extra);
        return [e,i*step*cw/w,0];
      });
      if(up) Soli.faces(faces,cw);
    };
    const early=done && opened;
    const row=(W-12)/3, small=W<640, split=opened && small && (!early || !flat && S.hand[0].length>6);
    const fw=Math.min(cw,flat?29:split?31:small?43:opened?row/6:66,opened?cw:flat?21:small?32:56);
    const top=opened?9:4, rim=top+fw*pack.ratio+(split?fw*.85:0);
    const tagY=rim+19;
    const ord=h=>h.slice().sort((a,b)=>a-b);
    for(let p=0;p<4;p++) {
      const hand=S.hand[p], x=p?6+row*(p-.5):cx, open=R.exposed(S,p);
      const tag=tags[p];
      tag.dataset.seat=p;
      tag.style.left=x+'px';
      tag.style.top=(p?tagY:home-31)+'px';
      tag.style.maxWidth=(p?row-8:playing?W-20:W-212)+'px';
      tag.classList.toggle('on',!done && !S.collect && p===S.turn);
      const last=S.auction.findLast(a=>a.p===p);
      tag.textContent=SEAT[p]+(playing?' · '+S.taken[p]+(S.failed.includes(p)?' ×':''):last?.a===-1?' · '+T.pass:'');
      if(!p) fan(ord(hand),x,home,cw,W-18,200,true,'mine');
      else if(open && split) {
        const cards=ord(hand);
        fan(cards.slice(0,6),x,top,fw,row-8,20,true,'dwOpen');
        fan(cards.slice(6),x,top+fw*.85,fw,row-8,40,true,'dwOpen');
      } else fan(open?ord(hand):hand,x,top,fw,row-8,20,open,open?'dwOpen':p===S.turn?'dwHeld':'dwHeld shade');
    }
    const base=tagY+21, floor=y-(done?62:25), mid=(base+floor)/2;
     
     
    const maxTrick=early?Math.min(W*.153,(cx-100)/2.17):W*.153;
    const tw=Math.min(cw,(floor-base)/(2.07*pack.ratio),maxTrick), th=tw*pack.ratio;
    const at=p=>[cx+([0,-1.12,0,1.12][p]-.5)*tw,mid+([.525,0,-.525,0][p]-.5)*th];
    const heap=Math.min(36,tw*.55);
    const won=[[cx-tw*1.6-heap, floor-heap*pack.ratio],[9,mid-heap*.73],[cx-tw*1.6-heap,base],[W-17-heap,mid-heap*.73]];
    if(done) won[0][0]=won[2][0]=cx-1.62*tw-heap-12;
    if(early) {
      won[1][0]=won[0][0]-8;
      won[3][0]=cx+1.62*tw+13;
    }
    const lying=S.collect || (S.phase==='done'?S.last:S.trick), shown=lying.map(t=>t[1]);
    S.won.forEach((pile,p)=>{
      pile.filter(c=>!shown.includes(c)).forEach((c,i)=>put(c,won[p][0]+Math.min(7,i*.4),won[p][1],heap,60+i,done,'dwWon'));
    });
    lying.forEach(([p,c],i)=>put(c,...at(p),tw,400+i,true,lying.length===4 && p===S.lead?'closing':'',p));
    const kitty=S.burial.length?S.burial:S.kitty;
    dwLast.hidden=!done;
    dwLast.classList.toggle('dwSides',early);
    dwLast.replaceChildren();
    if(!playing) {
      const kw=Math.min(cw,(y-77-base)/pack.ratio), step=kw*1.08;
      kitty.forEach((c,i)=>put(c,cx-kw/2+(i-1)*step,(base+y-77-kw*pack.ratio)/2,kw,100+i,i<S.turned));
    } else if(!dwLast.hidden) {
      dwLast.style.top=(early?mid+(flat?32:0):home)+'px';
      const w=early
        ? Math.min(cw,(won[1][0]-28)/3,(flat?70:floor-base-24)/pack.ratio)
        : Math.min(cw,(W-48)/6);
      if(S.burial.length) {
        dwLast.append(dwPictures(T.middle,S.kitty,w),dwPictures(T.buried,S.burial,w));
      } else dwLast.append(dwPictures(T.middle,S.kitty,w));
    } else {
      const kw=Math.min(tw*.72,(W/2-tw*.6-14)/2.6);
      fan(kitty,W-10-kw*1.28,floor-kw*pack.ratio,kw,kw*2.56,115,done,'dwKitty');
    }
    els.forEach((e,c)=>{
      if(used.has(c)) return;
      e.style.visibility='hidden';
      e.classList.remove('mine','up','hint','sel','no');
      delete e.dataset.by;
      e.removeAttribute('aria-label');
      e.removeAttribute('tabindex');
      e.setAttribute('aria-hidden','true');
    });
    dwGoal.hidden=!(mine && S.phase==='play' && dwSuggested!=null);
    dwGoal.classList.toggle('hint',!dwGoal.hidden);
    if(!dwGoal.hidden) {
      const [x,t]=at(0);
      Object.assign(dwGoal.style,{left:x+'px',top:t+'px',width:tw+'px',height:th+'px'});
    }
    dwControls(mine,done);
    $('scoreline').textContent=T.deal+' '+(S.handNo+1)+'/12 · '+SEAT.map((n,p)=>n+' '+totals[p]).join(' · ');
  }
  function whistHint() {
    if(busy || S.phase==='done') return;
    dwSuggested=S.phase==='play'?R.choose(S,0,3):R.chooseBid(S,0,3);
    if(S.phase==='bid') dwChoice=dwSuggested;
    render();
  }
  function whistTap(c) {
    if(busy || S.turn || !['exchange','play'].includes(S.phase) || !R.choices(S).includes(c)) return;
    if(S.phase==='play') return whistMove(c);
    dwSuggested=undefined;
    if(picks.includes(c)) picks=picks.filter(x=>x!==c);
    else if(picks.length<3) picks.push(c);
    render();
  }
  function whistMove(a) {
    if(busy || S.turn) return;
    busy=true;
    picks=[];
    Computer.free(false,false);
    run(async()=>{
      if(S.phase==='play') await playCard(0,a);
      else { R.bid(S,0,a); Soli.played(); save(); render(); }
      await next();
    });
  }
  async function whistNext() {
    while(S.phase!=='done') {
      if(S.phase==='redeal') { busy=true; render(); await hold(1350); return newHand(); }
      busy=!!S.turn;
      render();
      if(!busy) return;
      await think(740);
      while(dwModal.open) await hold(180);
      if(S.phase==='play') await playCard(S.turn,R.choose(S,S.turn,level));
      else {
        R.bid(S,S.turn,R.chooseBid(S,S.turn,level));
        save();
      }
    }
    endHand();
  }
  function dwOutcome() {
    const b=R.contract(S), r=R.score(S).results;
    if(ended) return T.winner+' · '+dwSeats([0,1,2,3].filter(p=>totals[p]===Math.max(...totals)))+' · '+Math.max(...totals);
    if(b.solo && r.length>=3) return b.name+' · '+T.passed+' '+r.filter(x=>x.made).length+' / '+r.length;
    if(b.solo && r.length>1) return b.name+' (≤ '+b.limit+') · '+r.map(x=>SEAT[x.p]+' '+x.n+(x.made?'✓':'×')).join(' ');
    return b.name+' · '+(r[0].made?T.passed:T.failed)+' · '+r[0].n+(b.solo?'':' / '+b.n)+' '+T.tricks.toLowerCase();
  }
  function whistEnd(restore) {
    busy=true;
    if(!restore) {
      const {pts}=R.score(S);
      pts.forEach((n,p)=>totals[p]+=n);
      Soli.told(pts[0]>0);
      handNo++;
      dealer=R.next(dealer);
    }
    ended=handNo>=12;
    save();
    render();
  }
  function dwResult() {
    const {pts,results}=R.score(S), b=R.contract(S);
    dwOpen(dwOutcome());
    dwText(dwCaption());
    const pair=!b.solo && S.partner!==S.taker;
    for(const r of results) dwText((pair?dwSeats([r.p,S.partner]):SEAT[r.p])+' · '+r.n+' '+T.tricks.toLowerCase()+' / '+(b.solo?T.limit.toLowerCase()+' '+b.limit:b.n)+' · '+(r.made?T.passed:T.failed));
    const table=document.createElement('table');
    table.innerHTML='<thead><tr><th></th><th>'+T.tricks+'</th><th>'+T.change+'</th><th>'+T.game+'</th></tr></thead><tbody>'+
      SEAT.map((name,p)=>'<tr><th>'+esc(name)+'</th><td>'+S.taken[p]+'</td><td>'+dwSigned(pts[p])+'</td><td>'+totals[p]+'</td></tr>').join('')+'</tbody>';
    dwModal.append(table);
    dwModal.append(dwPictures(T.middle,S.kitty));
    if(S.burial.length) dwModal.append(dwPictures(T.buried,S.burial));
    dwClose();
  }
  function dwPictures(title,cards,w) {
    const group=document.createElement('div');
    group.setAttribute('aria-label',title);
    if(!w || dwLast.classList.contains('dwSides')) group.textContent=title;
    const width=w || 42;
    const row=document.createElement('div');
    row.className='dwRow duel';
    row.classList.toggle('jumbo',board.classList.contains('jumbo'));
    row.style.setProperty('--deck',board.style.getPropertyValue('--deck'));
    row.style.setProperty('--cw',width+'px');
    row.style.setProperty('--ch',width*pack.ratio+'px');
    for(const c of cards) {
      const copy=els[c].cloneNode(true);
      copy.removeAttribute('style');
      copy.removeAttribute('data-by');
      copy.removeAttribute('data-c');
      copy.className='card up '+(c>=52?'joker':(su(c)%2?'red ':'')+(rk(c)>9?'pic':''));
      copy.setAttribute('aria-label',dwCard(c));
      copy.removeAttribute('aria-hidden');
      row.append(copy);
    }
    group.append(row);
    return group;
  }

  let carry = 0, matchRules, ended = false;
  function resumeHand(s) {
    if (!s) return Soli.round?.();
    const asked = (FR || HR || NL) && (s.taker===0 || s.passes > (-s.dealer*(NL || s.o.clockwise ? 1 : 3)-1 & 3));
    Soli.round?.(s.tricks || asked || s.received?.length || s.bids?.[0]>=0 ||
      AT && (s.passed?.includes(0) || s.taker===0 || s.fore===0 && (s.trump>=0 || s.schlag>=0) || s.wat && !s.dealer && s.trump>=0) ||
      [s.trick,s.calls,s.auction,s.bids].some(a=>a?.some?.(c=>c?.[0]===0 || c?.p===0)));
  }
  function newMatch() {
    if((RO || TN || TP || BE || exact) && day && S) { location.assign(location.pathname); return; }
    sheet = []; carry = 0; matchRules = TN && day ? {day,mode:0,western:rules.western} : TP && day ? {day,target:10} : exact && day ? {day} : RO && day ? {day,blind:0,refuse:false,prizes:0} : RK && day ? {day,deals:1} : BE && day ? {day,colour:1,alone:5,deals:1,early:false} : portugal ? { ...rules, portugal } : { ...rules }; totals = [0, 0, 0, 0]; bags = [0, 0]; handNo = 0; dealer = day ? BE || RO || TP ? 3 : Soli.dayIndex(day,4) : TR && rules.mode===3 ? [0,1,3][Math.floor(Math.random()*3)] : CR ? R.seats(rules.players)[Math.floor(Math.random()*rules.players)] : game28 || JASS ? firstDealer() : Math.floor(Math.random() * 4); newHand(true); }
  function newHand(fresh = false) {
    ended = false;
    play?.reset();
    Computer.reset(); Computer.forget();
    if (box) { box.remove(); box = null; }
    if (CH || JASS || paired) call.textContent = '';
    calling = false;
    if (CH) call.classList.remove('weis','notice');
    if (HR) call.classList.remove('zvanja');
    EndShow.reset(); arrived([]); gen++; busy = true; picks = []; lastHand = null; $('end').hidden = true; tell(''); steady = 0;
    if (AT) alpineSeed();
    if (TP) {
      S = fresh ? R.start(dealer,matchRules) : R.nextHand(S);
      toepReset(); dealer = S.dealer; save(); render();
      if (fresh) fitHand();
      return run(async () => { await dealAnim(); await next(); });
    }
    if (stockGame && fresh) matchRules.jackHigh = !!rules.jackHigh && pack.cols === 13;
    const index = (TN || BE) && day && !fresh ? S.dailyIndex+1 : 0;
    const cutPack = FR && replay && replay.rest.length>7 ? replay.rest.slice(7) : day ? R.daily(day,TN || BE ? index : handNo) : BE && !fresh ? R.gather(S) : FR && !fresh && S ? S.won.flat() : undefined;
    if (play) {
      const current=TR || FR ? matchRules : {...rules};
      const context=[...totals,...bags,carry,...(cutPack || [])];
      S=play.deal(Table.setRandom,level,current,dealer,handNo,context,()=>
        BAT ? R.start(dealer,current,handNo,sheet) : R.start(dealer,current,handNo,cutPack));
    } else S = RO ? R.start(dealer,matchRules,handNo,cutPack,sheet) : DK ? R.start(dealer,matchRules,handNo,undefined,fresh ? [] : S.played) : TR ? R.start(dealer,matchRules,handNo,sheet) : R.start(dealer, danish || AT || BY || CH || JASS || paired || FAMILY || EU || PIN || CR || PT || MN || HOME ? matchRules : { ...rules }, handNo, cutPack);
    if (AT) { S.totals=totals.slice(0,2); S.day=today; }
    if ((TN || BE) && day) S.dailyIndex=index;
    if (MN) S.carry = carry;
    if (TR || CR) layout(); save(); render();
    if (danish || play) return run(next);
    if((RO || TN || BE) && fresh) fitHand();
    run(async () => { if (!TN) await dealAnim(); await next(); });
  }
  async function dealAnim() { const keep = S; S = { ...S, hand: [[], [], [], []] }; render(); S = keep; await hold(120); render(); await hold(quiet ? 0 : 520); }
   
  const hrName = a => a.pts+' · '+(a.type === 'square' ? '4 × '+NAME[a.rank] : a.cards.map(c => NAME[rk(c)]).join(' ')+' '+SUIT[a.suit]);
  async function hrMelds() {
    busy = true; render();
    const mine = R.declarations(S.hand[0],S.trump,S.o.prefer);
    if (mine.length) { tags.forEach((tag,p) => tag.classList.toggle('on',!p)); light(); }
    const show = !mine.length || !await ask(mine.map(hrName).join('\n'),[T.declare,T.hide]);
    R.show(S,show); save(); render();
    for (const a of S.winners) {
      call.classList.add('zvanja');
      call.innerHTML = view.text(SEAT[a.p]+' · '+T.bonus)+'<br>'+view.text(hrName(a));
      await hold(1800);
      call.classList.remove('zvanja'); call.textContent = '';
    }
  }
  async function askMelds() {
    const picked = [];
    for (const a of R.declarations(S.hand[0], S.trump)) {
      if (picked.some((b) => b.cards.some((c) => a.cards.includes(c)))) continue;
      const label = T.declare + ' ' + meldName(a).replace(T[a.type], T[a.type].toLowerCase());
      if (!await ask(T.ask, [label, T.hide])) picked.push(a);
    }
    S.choice = picked; save();
  }
   
  const chName = t => t<0 ? T.push : t===4 ? T.high : t===5 ? T.low : SUIT[t]+' '+view.suit(t);
  const chTimes = t => S.o.factors && t>=0 ? ' ×'+R.factor(S,t) : '';
  async function chTrump() {
    busy=true; render();
    const p=S.turn, list=R.options(S);
    if (p) await think(650);
    const t=p ? R.chooseTrump(S,p,level) : list[await ask(S.pushed ? T.pushed : T.ask,list.map(chName),list)];
    R.take(S,t,totals); save(); render();
    if (t<0) {
      call.textContent=p ? SEAT[p]+' '+T.shove : T.sent;
      await hold(1350); call.textContent='';
    } else await hold(650);
  }
   
  async function showSet(p,cards,title=T.accusi+' +'+cards.length) {
    calling = true;
    call.classList.add('accuso');
    if (!tute) call.classList.add('weis');
    const top = geo.partner[1], foot = geo.mine[2], n = cards.length;
    call.style.left = geo.cx+'px'; call.style.top = (top+foot)/2+'px';
    const room = geo.W-46-6*n-(tute ? 2*geo.peek : 0);
    call.style.setProperty('--w', Math.min(room/n, Math.max(geo.cw, Math.min(84,(foot-top-46)/1.6)))+'px');  
    tags.forEach((tag,i) => tag.classList.toggle('on',i === p)); light();  
    call.innerHTML = esc(SEAT[p]+' · '+title)+'<span>'+cards.map(c => CardReview.mini(col(c),su(c),label(c))).join('')+'</span>';
    await hold(1800);
    call.textContent = ''; call.classList.remove('weis','accuso'); calling = false;
  }
  async function chShow(p,key,pts,a) {
    calling=true; if (say.classList.contains('waiting')) tell('');
    call.classList.toggle('weis',!!a);
    call.classList.toggle('notice',!a);
    const cards=a ? '<br>'+view.text(a.square ? '4 × '+NAME[rk(a.cards[0])] : SUIT[su(a.cards[0])]+' '+a.cards.map(c=>NAME[rk(c)]).join(' ')) : '';
    call.innerHTML=esc(SEAT[p]+' · '+T[key]+' '+pts+chTimes(S.trump))+cards;
    await hold(a ? 2200 : 1100);
    call.textContent=''; call.classList.remove('weis','notice'); calling=false;
  }
  function chEnd(restore=false) {
    const r=R.score(S);
    busy=false;
    if (!restore) {
      S.result=r; handNo++; dealer=S.fore;
      for (const k of [0,1]) totals[k]+=r.pts[k];
    }
    const over=Math.max(...totals)>=S.o.target, win=totals[0]>=S.o.target;
    if (over && !restore) wins[win ? 0 : 1]++;
    render(); save();
    const rows=['cards','last','extra','weis','stock'].filter(k=>k==='cards' || r[k].some(Boolean)).map(k=>[T[k],r[k]]);
    rows.push([T.thisHand+chTimes(S.trump),r.pts],[T.game,totals]);
    const html='<p>'+contract.innerHTML+'</p><table><thead><tr><th></th><th>'+T.us+'</th><th>'+T.them+'</th></tr></thead><tbody>'+
      rows.map(([n,v])=>'<tr class="'+(v===totals ? 'sum' : '')+'"><th>'+n+'</th><td>'+v[0]+'</td><td>'+v[1]+'</td></tr>').join('')+'</tbody></table>';
    finish(over ? win ? T.won : T.lost : T.handEnd,win,html,over ? T.again : T.next,()=>over ? newMatch() : newHand());
  }
  async function manilleCall() {
    const p = S.turn, bids = R.options(S);
    const name = b => b < 4 ? (CAT ? T.suits[b]+' ' : '')+SUIT[b] :
      [T.noTrump,T.delegate,T.raises[S.raises],T.pass][b-4];
    busy = true; render();
    let b;
    if (p) {
      await think(610);
      b = R.chooseTrump(S,p,level);
    } else {
      const lastCall = S.calls.findLast(([,bid]) => bid !== 7);
      const question = S.taker < 0 ? S.dealer === 0 ? T.ask : T.partnerAsk :
        SEAT[lastCall[0]]+' · '+(S.raises ? T.raises[S.raises-1] : S.trump === 4 ? T.noTrump : pack.suits[S.trump])+
        ' · '+T.raiseAsk+' ×'+(2*R.factor(S));
      b = bids[await ask(question,bids.map(name),bids)];
      Soli.played();
    }
    const message = SEAT[p]+' · '+name(b);
    R.take(S,b); save(); render();
    if (p) {
      tell(message);
      await hold(900);
      tell('');
    } else await hold(280);
  }

  function manilleTip(card) {
    if (!S.trick.length) return T.leadTip;
    const led = su(S.trick[0][1]), same = S.hand[0].filter(c => su(c) === led);
    const follow = T.follow+' '+SUIT[led];
    if (same.length && card != null && su(card)!==led) return follow;
    const L = R.legal(S,0), win = R.winner(S);
    const takes = c => R.winner({...S,trick:[...S.trick,[0,c]]}) === 0;
    if (win%2 && L.every(takes)) {
      if (same.length) return T.beat+' '+SUIT[led];
      return S.trick.some(([,c])=>su(c)===S.trump) ? T.overcut : T.cut;
    }
    if (L.length < (same.length || S.hand[0].length)) {
      if (!CAT) return T.discardTip;
      if (card != null || !L.some(c => R.value(c) || takes(c))) return T.discardTip;
    }
    return same.length ? follow : T.turn;
  }
  function exactTurn() {
    if (!S.trick.length) return T.leadTip;
    const suit = su(S.trick[0][1]);
    return S.hand[0].some(c => su(c) === suit) ? T.playSuit+' '+SUIT[suit] : T.anyCard;
  }
  async function exchange(final) {
    const p=S.turn, allowed=R.offer(S,p)>=0;
    let yes=allowed;
    if (allowed && !p) {
      render();
      yes=!(await ask(T.lastChance,[T.change,T.pass]));
    }
    if (final) R.settle(S,yes);
    else if (yes) R.change(S,p);
    save();
    if (yes) {
      render();
      if (p) tell(SEAT[p]+' · '+T.change);
      await hold(900); tell('');
    }
  }
  const songName = s => s===9 ? T.kings : s===8 ? T.horses : s===S.trump ? T.forty : T.twenty+view.suit(s);
  async function sing() {
    const p=S.turn, choices=R.choices(S,p);
    let s=R.song(S,p,level);
    if (choices.length && !p) {
      render();
      const i=await ask(T.songs,[...choices.map(x=>T.sing+songName(x)),T.noSong]);
      s=choices[i];
    }
    const d=R.settle(S,s);
    save();
    if (d) {
      render();
      await showSet(p,d.cards,songName(s));
    }
  }
  async function next() {
    if (danish) return whistNext();
    for (;;) {
      if (tute && S.pending) { await sing(); continue; }
      if (brisca && S.pending) { await exchange(true); continue; }
      if (game28 && !['play','done'].includes(S.phase)) {
        if (S.phase==='redeal') { busy=true; render(); await hold(1800); return newHand(); }
        busy=!!S.turn; render();
        if (!busy) return;
        await think(720);
        const choice=R.chooseBid(S,S.turn,level);
        if (S.phase==='name') R.name(S,choice);
        else R.bid(S,S.turn,choice);
        save(); continue;
      }
      if (AT && S.phase!=='done') {
        if (S.phase==='play' && !S.turn) { busy=false; render(); return; }
        await alpineTurn(); continue;
      }
      if (TP && !['play','done'].includes(S.phase)) { await toepTurn(); continue; }
      if(RENT && ['select','refuse'].includes(S.phase)) {
        const p=S.turn, list=R.options(S);
        busy=true; render();
        let k;
        if(p || list.length===1) {
          await think(650);
          k=R.chooseContract(S,p,level);
        } else {
          const question=S.phase==='refuse'?T.refuse:S.hidden?T.hidden:T.select;
          k=list[await ask(question,list.map(x=>T.names[x]),list)];
          Soli.played();
        }
        R.select(S,k); save(); render();
        if(k==='redeal') { tell(T.redeal); await hold(1050); tell(''); }
        continue;
      }
      if ((TN || BE) && S.phase==='redeal') { tell(T.redeal); await hold(1350); if (RK) dealer=R.next(dealer); return newHand(); }
      if (TN && ['bid','name'].includes(S.phase) || BE && ['bid','switch','trump','ask'].includes(S.phase)) {
        const p=S.turn, sure=RK && S.phase==='ask' && R.choices(S).length===1;  
        busy=!!p || sure; render();
        let a;
        if(busy) { await think(870); a=R.chooseBid(S,p,level); }
        else {
          box=add('div',TN?'auction':'pick'); placeBox();
          a=await new Promise(ok=>(TN?tn:wies).ask(S,box,ok));
          box.remove(); box=null; busy=true; Soli.played();
        }
        R.bid(S,p,a); save(); render();
        if(TN && S.phase==='play') await hold(720);
        if(BE && (S.phase==='play' || S.phase==='discard')) { tell(wies.announce(S)); await hold(RK ? 1900 : 1150); tell(''); }
        continue;
      }
      if (BY && S.phase==='redeal') { tell(T.redeal); await hold(1450); dealer=R.next(dealer); return newHand(); }
      if (BY && !['play','done'].includes(S.phase)) { await byTurn(); continue; }
      if (DK && S.phase==='reserve') { await dkReserve(); continue; }
      if (DK && S.phase==='play' && S.turn) {
        const n=R.chooseCall(S,S.turn,level);
        if (n && R.call(S,S.turn,n)) { save(); render(); await hold(750); }
      }
      if (TR && S.phase==='bury') {
        busy=!!S.turn; render();
        if (!busy) return;
        await think(750); R.bury(S,R.buryChoice(S)); save(); render(); continue;
      }
      if (TR && !['play','done'].includes(S.phase)) { await trTurn(); continue; }
      if (CR && S.phase === 'bid') { await crAuction(); continue; }
      if (CR && S.phase === 'redeal') { tell(T.redeal); await hold(1450); dealer = S.next[S.dealer]; return newHand(); }
      if (PIN && !['play','done'].includes(S.phase)) { if (!await pinTurn()) return; continue; }
      if (S.phase === 'trump') { if (MN) await manilleCall(); else if (CH) await chTrump(); else await trump(); continue; }
      if (HR && S.phase === 'meld') { await hrMelds(); continue; }
      if (S.phase === 'discard') {
        busy = !!S.turn; render();
        if (!busy) { tell(T.discard); return; }
        await think(650); R.discard(S,...R.chooseDiscard(S,S.turn,level,totals)); save(); render(); continue;
      }
      if (S.phase === 'pass') { busy = false; render(); tell(T.passTip); return; }
      if (S.phase === 'bid') {
        if (S.turn === 0) {
          busy = false; render(); const lo = R.minBid(S), n = OH ? S.size+1 : 14 - lo;
          const barred = OH && R.bids(S,0).length < n;
          const i = await ask(barred ? T.hook + (exact ? ' '+S.size : '') : T.bidAsk, Array.from({ length: n }, (_, k) => (k + lo === 0 && !OH ? T.nil : String(k + lo))));
          busy = true; if(RW) Soli.played(); R.bid(S, 0, i + lo); save(); render(); continue;
        }
         
        busy = true; render(); await hold(520); R.bid(S, S.turn, R.chooseBid(S, S.turn, level)); save(); render(); continue;
      }
      if (S.phase === 'done') { Computer.dropEarly(); return endHand(); }
      if ((S.low || S.lanes) && !R.legal(S, S.turn).length) {
        busy = true; render(); const tag = tags[S.turn]; tag.textContent = SEAT[S.turn] + ' · ' + T.pass;
        await think(720); R.play(S, S.turn, -1); save(); continue;
      }
      if (SA && !S.turn && !S.tricks && S.choice == null) {
        const a = R.offer(S,0);
        if (a) { busy = true; render(); S.choice = !await ask(T.declare, [T.declare+' '+saCall('show',a), T.hide]); save(); }
      }
      if (BG && !S.turn && !S.tricks && !S.choice) await askMelds();
      if (myTurn()) {
        Computer.free(true,true);  
        const hand=S.hand[S.turn], legal=R.legal(S,S.turn), c=play ? play.choice(hand,legal) : Computer.due(hand);
        if (c!=null) {
          busy=false;
          if (!legal.includes(c)) render();
          return tapCard(c);
        }
      }
      if (play && myTurn()) {
        busy=false; render();
        tell(S.turn ? T.playDummy : S.trick.length && play.opening(S.tricks) || (!S.trick.length && !S.tricks && T.leadTip || T.turn));
        return;
      }
      if (myTurn()) { busy = false; render(); if (game28) return; tell(exact ? exactTurn() : RO ? ro.tip(S) : TN ? tn.tip(S) : BE ? wies.tip(S) : TP ? toepTip() : MN ? manilleTip() : BY ? '' : TR ? S.turn ? T.playDummy : T.turn : SA ? saTip() : S.tricks === 0 && !S.trick.length && !S.low ? T.leadTip : T.turn || ''); return; }
      busy = true;
      if (!play || !S.trick.length) render();
      await think(play ? 430 : S.trick.length ? 520 : 700);
      if (TP && await toepRaise()) continue;
     
      if (brisca && R.offer(S,S.turn)>=0) await exchange(false);
      if (game28) {
        const c=R.choose(S,S.turn,level);
        if (c==='show') { R.play(S,S.turn,c); save(); render(); await hold(850); }
        else await playCard(S.turn,c);
        continue;
      }
      await playCard(S.turn,level===4 ? await Computer.reply(R,S,level,'choose',totals,S.turn) : R.choose(S,S.turn,level,totals));
    }
  }
  async function playCard(p, c) {
    const down = RK && wies.blind(S,p);  
    if (p) Soli.speak(CR ? crSeat(p) : SEAT[p],down ? T.covered : label(c));  
    if (SA) els[c].classList.remove('hint');
    const bonus = (CR || AT && !S.wat) && R.call(S,p,c);
     
    const stock = stockGame && S.deck.length && S.trick.length === (S.o.double ? 7 : 3) && S.deck.slice();
    const w = CH ? R.play(S,p,c,totals) : RK ? R.play(S,p,c,down) : R.play(S, p, c); if (!p) Soli.played();
     
    if (w >= 0 && S.last?.length) (S.review || (S.review = [])).push({trick:S.last,winner:w});
    save();
    if (day && S.phase==='done') {
      const pts=TEAMS ? R.score(S,carry).pts : [];
      if (closes(handNo+1,totals.map((v,i)=>v+(pts[i] || 0)))) Soli.finish(G,day);
    }
    if(S.lanes && S.skip>=0) {
      render(); tell(T.skip+' '+SEAT[S.skip]); await hold(760); tell('');
    }
    if (bonus) { render(); if (AT) tags[0].hidden=true; tell((AT ? SEAT[p]+' · '+pack.suits[su(c)] : crSeat(p)+' · '+T.call)+' +'+bonus); await hold(1050); tell(''); }
    if (CH && S.calls.length) {
      if (w>=0) S.collect=S.last;
      render();
      for (const [q,key,n] of S.calls) await chShow(q,key,n);
    }
    if (thirds) for (const [q,cards] of S.calls) {
      if (w >= 0) S.collect = S.last;
      render(); await showSet(q,cards);
    }
    if (JASS && S.calls.length) {
      if (w >= 0) S.collect = S.last;
      render();
      for (const [q, key, n] of S.calls) await announce(q, SA ? saCall(key,n) : BG && n ? meldName(n) : T[key].replace('{}', key === 'square' ? T.squares[n] : n));
    }
    if (w < 0) { render(); if (!play) await hold(120); return; }
    if (TN && S.phase==='play') tell(tn.takes(w));
    S.collect = S.last;
    if (stock && stock.length !== S.deck.length) {
      const dealt = S;
      S = {...dealt,deck:stock,hand:dealt.hand.map(h=>h.slice(0,dealt.o.double ? -2 : -1))};
      render(); S = dealt;
    } else render();
    await hold(950);  
    S.collect = null;
    if (TN) tell('');
    if (play && S.phase==='done') return;
    render(); if (!TN) save();
    if (CH && S.tricks===1) for (const a of S.open) await chShow(a.p,'weis',a.pts,a);
    if (SA && S.tricks === 1 && S.best) {
      const p = S.bestSeat, a = S.projects[p][0];
      if (S.declared.some((v,q) => q%2 !== S.owner && v === a.type))
        await announce(p, T.projects[a.type]+' · '+(a.square ? T.square+' ' : '')+NAME[a.rank]);
    }
    if (BG && S.tricks === 1) for (const a of S.winners) await announce(0, a ? SEAT[a.p] + ' · ' + meldName(a) : T.cancelled);
    if (!play) await hold(260);
  }
  async function tapCard(c) {
    if (danish) return whistTap(c);
    if (play && S?.phase==='play' && !S.hand[myTurn() ? S.turn : 0].includes(c)) return;
     
    if (TP && box && S.phase==='wash') { box.querySelector('[data-bid="keep"]').click(); return Computer.early(els[c]); }
     
    if (busy && S?.phase==='play' && S.hand[0].includes(c) && S.dummy!==0 && !box) return play ? play.select(els[c]) : Computer.early(els[c]);
    if (busy || !S || (BY && box)) return;
    if (game28 && S.phase==='name' && !S.turn && S.hand[0].includes(c)) return game28.move(c);
    if (S.phase === 'discard') {
      busy = true; tell(''); R.discard(S,c); save(); render(); return run(next);
    }
    if (S.phase==='bury' || PIN && S.phase === 'exchange') { picks = picks.includes(c) ? picks.filter(x => x !== c) : picks.length < 4 ? [...picks,c] : picks; render(); return; }
    if (S.phase === 'pass') { picks = picks.includes(c) ? picks.filter((x) => x !== c) : picks.length < 3 ? [...picks, c] : picks; render(); return; }
    if (S.phase !== 'play' || !myTurn()) return;
    const L = R.legal(S, S.turn); if (!L.includes(c)) {
      if (game28) { render(); return; }
      if (BY) tags[0].hidden=true;
      if (AT) return flash(L.map(x=>els[x]));
      if(RO) tell(ro.tip(S));
      else if (TN) tell(tn.tip(S));
      else if (BE) tell(wies.tip(S));
      else if (TP) tell(toepTip());
      else if (BY) tell(!S.trick.length ? T.leadAce : L.length===1 && L[0]===S.ace ? T.forced :
        R.suit(S,S.trick[0][1])===R.suit(S,L[0]) ? R.suit(S,L[0])===4 ? T.trump : T.follow : T.bound);
      else if (tute) {
        const led=su(S.trick[0][1]), same=S.hand[0].filter(x=>su(x)===led);
        tell(!same.length ? T.cut : L.length<same.length ? T.mount : T.follow);
      }
      else if (MN) tell(manilleTip(c));
      else if (DK) tell(R.color(S,L[0])===4 ? T.cut : T.follow);
      else if (CH) tell(su(c)===S.trump ? T.cut : S.trump>=4 || su(S.trick[0][1])===S.trump ? T.same : T.follow);
      else if (BAT) {
        const {key,card}=R.reason(S,S.turn,c);
        tell(key==='beat' ? T.beat.replace('{}',T.accusative[rk(card)]) : T[key]);
      }
      else if (TR) tell(!S.trick.length && !S.broken && S.trump >= 0 ? T.ban : T.follow);
      else if (SA) tell(saTip());
      else if (PIN || CR) {
        const suit = su(L[0]);
        tell(L.length < S.hand[0].filter(x => su(x) === suit).length ? T.beat : suit === su(S.trick[0][1]) ? T.follow : T.cut);
      } else if (HR || CC) {
        const suit = su(L[0]), follow = suit === su(S.trick[0][1]), over = L.length < S.hand[0].filter(x => su(x) === suit).length;
        tell(follow ? over ? T.raise : T.follow : over ? T.overcut : T.cut);
      } else if (BG) {
        const led = su(S.trick[0][1]), same = S.hand[0].filter((x) => su(x) === led);
        tell(same.length ? L.length < same.length ? T.raise : T.follow : S.trick.some(([, x]) => su(x) === S.trump) ? T.overcut : T.cut);
      } else if (FR) {
        const led=su(S.trick[0][1]), hasSuit=S.hand[0].some(x=>su(x)===led);
        const over=S.hand[0].some(x=>su(x)===S.trump && !L.includes(x));
        tell(hasSuit && (led!==S.trump || su(c)!==led) ? T.follow : over ? T.overcut : T.cut);
      } else if (G==='callbreak' && S.trick.length && !S.hand[0].some(x=>su(x)===su(S.trick[0][1]))) {
        tell(S.trick.some(([,x])=>su(x)===0) ? T.higherSpade : T.playSpade);
      } else if (G==='callbreak' && S.trick.length && su(c)===su(S.trick[0][1])) {
        tell(T.beat);
      } else if (G==='spades' && !S.trick.length) {
        tell(T.unbroken);
      } else if (S.g === 'hearts' && S.trick.length && !S.tricks && S.o.firstClean && !S.hand[0].some((x) => su(x) === 2)) {
        tell(OPTS.find((o) => o.id === 'firstClean').label);
      } else if (!S.low) tell(S.trick.length ? T.follow : S.g === 'hearts' ? S.tricks === 0 ? T.lead2c : T.notYet : T.ban || T.notYet);
      return flash(L.map((x) => els[x]));
    }
    busy = true; tell(''); await run(async () => { await playCard(S.turn, c); await next(); });
  }
  function doPass() {
    if (PIN) {
      if (busy || S.turn || S.phase !== 'exchange' || picks.length !== 4) return;
      busy = true; Soli.moved?.(); R.pass(S,picks); picks = []; save(); render(); return run(next);
    }
    if (busy || !S || S.phase !== 'pass' || picks.length !== 3) return;
    busy = true; const all = [picks, ...[1, 2, 3].map((p) => R.choosePass(S, p))]; picks = []; Soli.moved?.(); R.pass(S, all); save();
    run(async () => { render(); tell(T.received); Soli.speak(T.received,S.received.map(label).join(', ')); S.received.forEach((c) => els[c].classList.add('sel')); await hold(1600); S.received.forEach((c) => els[c].classList.remove('sel')); tell(''); await next(); });
  }
  function manilleResult(r) {
    if (r.side < 0) return T.tie;
    const excess = r.total[r.side]+' − '+R.base;
    const sum = r.times>1 ? '('+excess+') × '+r.times : excess;
    return (r.sweep ? T.sweep+' · ' : '') + [T.us,T.them][r.side]+' · '+sum+' = '+r.pts[r.side];
  }
  const third = n => (Math.floor(n/3) || (n%3 ? '' : 0))+['','⅓','⅔'][n%3];  
  function jEnd(restore = false) {
    const r = restore ? S.result : R.score(S, carry), t = S.taker % 2;
    busy = false;
    if (!restore) {
      S.result = r; carry = r.carry; handNo++; dealer = FR ? R.next(S.dealer,S.o) : R.next(S.dealer);
      totals[0] += r.pts[0]; totals[1] += r.pts[1];
    }
    const outcome = (PIN || FR) && R.match(S,totals), over = PT || MN || paired ? R.over(S,totals) : PIN || FR ? outcome >= 0 : CC || SA || EU || BG || HR ? R.over(S, totals, r) : handNo >= S.o.deals;
    if (SA) return saEnd(r,over,restore);
    const result = BG && !S.o.target ? r.total : totals;
    const draw = PIN || FR ? outcome === 2 : result[0] === result[1], win = PIN ? outcome === 0 : result[0] > result[1] && !draw;
    if (BG || HR) $('end').classList.add('bg-score');
    if (!restore && over && !draw) wins[win ? 0 : 1]++;
    save(); render();
    if (EU || PIN || PT || MN || paired) {
      const line = tute ? S.tute ? SEAT[S.declared.at(-1).p]+' · '+songName(S.tute) :
        T.us+' '+r.total[0]+' · '+T.them+' '+r.total[1]+(r.total[0]===r.total[1] ? ' · '+T.last+' · '+SEAT[S.lead] : '') : stockGame ? T.us+' '+r.cards[0]+' · '+T.them+' '+r.cards[1] : thirds ? over ? T.us+' '+totals[0]+' · '+T.them+' '+totals[1] : r.pts[0] === r.pts[1] ? T.draw : r.pts[0] > r.pts[1] ? T.handWon : T.handLost : MN ? manilleResult(r) : PT ? r.side < 0 ? carry <= 1 ? T.draw : T.extra.replace('{}',carry) : (r.tricks[r.side] === 10 ? T.sweep : T.made)[r.side] : PIN ? (r.failed ? T.failed : T.made)[t] : (r.failed ? T.failed : r.tricks[t] < 5 ? T.made : S.out < 0 ? T.march : T.loner)[t];
      const rows = tute ? [...(S.tute ? [] : [[T.cards,r.cards],[T.songs,r.songs],[T.last,r.last],[T.points,r.total]]),[T.games,r.pts],[T.game,totals]] : stockGame ? [[T.points,r.cards],[T.game,totals]] : thirds ? [[T.cardPoints,r.cards.map(third)],[T.lastTrick,r.last],...(S.o.accusi ? [[T.accusi,r.acc]] : []),[T.total,r.pts],[T.game,totals]] : MN ? [[T.tricks,r.tricks],[T.cardPts,r.cards],[T.thisHand,r.pts],[T.game,totals]] : PT ? [[T.tricks,r.tricks],[T.points,r.cards],[T.thisHand,r.pts],[T.game,totals]] : PIN ? [[T.meld,r.meld],[T.cards,r.cards],[T.thisHand,r.pts],[T.game,totals]] : [[T.tricks, r.tricks], [T.points, r.pts], [T.game, totals]];
      if (MN) {
        if (R.trickValue) rows.splice(2,0,[T.subtotal,r.total]);
        rows.at(-1)[0] += ' / '+S.o.target;
        if (day && over) Soli.finish(G,day);
      }
      const heading = CAT && S.trump < 4 ? T.trump+' · '+pack.suits[S.trump]+(r.times > 1 ? ' ×'+r.times : '') : contract?.textContent;
      const scoreCell = (v,i) => {
        const marks = portugal && v === totals && v[i] > 0 && v[i] <= 7 ? ' <span aria-hidden="true">'+ '/'.repeat(v[i]) +'</span>' : '';
        return '<td>'+esc(v[i])+marks+'</td>';
      };
      const html = (PIN || MN ? '<b>'+esc(heading)+'</b>' : '') + '<p>' + esc(line) + '</p><table><thead><tr><th></th><th>' + esc(T.us) + '</th><th>' + esc(T.them) +
        '</th></tr></thead><tbody>' + rows.map(([name,v]) => '<tr class="' + (v === totals ? 'sum' : '') + '"><th>' + esc(name) + '</th>' + scoreCell(v,0) + scoreCell(v,1) + '</tr>').join('') + '</tbody></table>';
      const handTitle = stockGame || tute ? r.pts[0]===r.pts[1] ? T.draw : r.pts[0]>r.pts[1] ? T.handWon : T.handLost : T.handEnd;
      return finish(over ? draw ? T.draw : win ? T.won : T.lost : handTitle, over && win, html, over ? T.again : T.next, () => over ? day ? openTable('') : newMatch() : newHand());
    }
    if (HR && S.belot >= 0) return finish(win ? T.won : T.lost,win,'<p>'+esc(SEAT[S.belot]+' · '+T.belot)+'</p>',T.again,newMatch);
    const rows = HR ? [[T.cardPts,r.cards],[T.bonus,r.bonus],[T.belote,r.belote],[T.last,r.last]] : BG ? [[T.cardPts, r.cards], [T.bonus, r.bonus], [T.belote, r.belote], [T.last, r.last], [T.extra, r.extra], [T.total, r.total, 'sum']] : [[T.cardPts, r.cards], [T.last, r.last]];
    if (!BG && r.sweep >= 0) rows.push([T.extra, r.extra]);
    if (CC || FR) rows.push([T.belote, r.belote]);
    if (NL || S.o.annonces) rows.push([T.bonus, r.bonus]);
    if (CC || HR) rows.push([T.total,r.total,'sum']);
    if (r.awarded?.some(Boolean)) rows.push([T.awarded, r.awarded]);
    if (!HR || r.failed) rows.push([T.thisHand, r.pts, 'sum']);
    rows.push([T.game, totals, 'sum']);
    const line = CC ? ccResult(r) : HR ? (r.failed ? T.failed : T.made)[t] : r.dispute ? (BG && !S.o.target ? T.equal : T.dispute.replace('{}', carry)) : r.sweep >= 0 ? T.sweep[r.sweep] : (r.failed ? T.failed : T.made)[t];
    const hanging = BG ? `<tr><th>${esc(T.hanging)}</th><td colspan="2">${carry}</td></tr>` : '';
    const html = `${CC || HR ? '<b>'+contract.innerHTML+'</b>' : BG ? '<b>' + view.text(bgContract()) + '</b>' : ''}<p>${esc(line)}</p><table><thead><tr><th></th><th>${esc(T.us)}</th><th>${esc(T.them)}</th></tr></thead><tbody>${rows.map(([name, v, cls]) => `<tr class="${cls || ''}"><th>${esc(name)}</th><td>${v[0]}</td><td>${v[1]}</td></tr>`).join('')}${hanging}</tbody></table>`;
    finish(over ? (draw ? T.draw : win ? T.won : T.lost) : T.handEnd, over && win, html, over ? T.again : T.next, () => over ? newMatch() : newHand());
  }
   
  const ahead = (over, n, best) => over && n === best ? ' class="ahead"' : '';
  function familyEnd(restore = false) {
    const r = R.score(S), polish = S.g === 'kierki';
    busy = false;
    if (!restore) {
      totals = totals.map((v, p) => v + r.pts[p]); handNo++; dealer = R.next(S.dealer);
      sheet.push({ pts: r.pts, trump: S.trump });
    }
    const over = R.over(S, totals), best = polish ? Math.max(...totals) : Math.min(...totals);
    const draw = polish ? totals.filter(n=>n===best).length>1 : Table.placing(totals,true)==='draw', win = !draw && totals[0] === best;
    if (!restore && over && !draw) wins[win ? 0 : 1]++;
    render(); save();
    const row = (n, a, sum) => '<tr class="' + (sum ? 'sum' : '') + '"><th>' + view.text(n) + '</th>' + a.map((v) => '<td' + ahead(over && sum, v, best) + '>' + v + '</td>').join('') + '</tr>';
    const lines = PL ? sheet.map(({ pts, trump }, i) => row(!polish ? T.dealOf + ' ' + (i + 1) : i === 11 ? T.lottery : (i + 1) + '. ' + (i < 7 ? T.short[i] : T.names[7] + ' ' + SUIT[trump]), pts)).join('') : row(T.thisHand, r.pts);
    const html = '<table><thead><tr><th></th>' + SEAT.map((n, p) => '<th' + ahead(over, totals[p], best) + '>' + esc(n) + '</th>').join('') + '</tr></thead><tbody>' + lines + row(T.game, totals, true) + '</tbody></table>' +
      (r.moon >= 0 ? '<p>' + esc(T.moon.replace('{}', SEAT[r.moon]).replace('#', S.g === 'hearts' ? 26 : 15)) + '</p>' : '');
    finish(over ? draw ? T.draw : win ? T.won : T.lost : T.handEnd, over && win, html, over ? T.again : S.handNo === 10 && polish ? T.lottery : T.next, () => over ? newMatch() : newHand());
  }
  function topScore() {
    const best = Math.max(...totals);
    const names = SEAT.filter((_,p) => totals[p] === best);
    return T.highScore+' · '+names.join(', ')+' '+best;
  }

   
  const closes=(hands,t)=>MN ? R.over(S,t) : TP ? toepOver(R.score(S)) : G==='hearts' ? Math.max(...t)>=S.o.target : TEAMS ? Math.max(t[0],t[1])>=S.o.target && t[0]!==t[1] : hands>=S.o.deals;
  function endHand(restore = false) {
    if (danish) return whistEnd(restore);
    if (game28) { layout(); return game28.end(restore); }
    if (AT) return alpineEnd(restore);
    if (TP) return toepEnd(restore);
    if (BY) return byEnd(restore);
    if (DK) return dkEnd();
    if (CH) return chEnd();
    if (TR) return trEnd();
    if (CR) return crEnd();
    if (FAMILY) return familyEnd();
    if (JASS || EU || PIN || PT || MN || paired) return jEnd();
    if (restore && !S.result && G === 'spades') {
       
      const added = R.score(S).bags;
      S.result = R.score(S, bags.map((n, i) => (n + 10 - added[i]) % 10));
    }
    const r = S.result || R.score(S, bags); lastHand = r; busy = false;
    if (!restore) {
      S.result = r;
      if (TEAMS) { totals[0] += r.pts[0]; totals[1] += r.pts[1]; bags = r.bags; } else totals = totals.map((x, p) => Math.round((x + r.pts[p]) * 10) / 10);
      if(RO) sheet.push({p:S.chooser,k:S.kind,...r});
      if (BE) sheet.push(r.pts);
      handNo++; dealer = R.next(dealer);
    }
    const over = closes(handNo,totals);
    const result = BE && S.o.deals===1 ? (r.pts[0]>0?'won':r.pts[0]<0?'lost':'draw') : Table.placing(TEAMS ? totals.slice(0,2) : totals,G==='hearts');
    const iWin = result==='won';
    if(day && over) Soli.finish(G,day);
    if (over && !restore && result!=='draw') wins[iWin ? 0 : 1]++;
    save(); render();
    const rows = TEAMS ? [[T.us, r.pts[0], totals[0]], [T.them, r.pts[1], totals[1]]] : SEAT.map((n, p) => [n, r.pts[p], totals[p]]);
    const best = Math.min(...totals), first = G === 'hearts' ? best : Math.max(...totals);
    const recap = exact ? '<p>'+esc(over ? topScore() : S.bids[0] === S.taken[0] ? T.hit : T.miss)+' · '+esc(contract.textContent)+'</p>' : WH ? '<p>' + T.tricks + ' · ' + (S.taken[0]+S.taken[2]) + ' / ' + (S.taken[1]+S.taken[3]) + '</p>' : OH ? '<p>' + T.tricks + ' · ' + S.taken[0] + ' / ' + S.bids[0] + '</p>' : '';
    const bids = OH || G === 'callbreak';  
    const html = RO ? ro.result(S,sheet,totals) : TN ? tn.result(S,r,totals) : BE ? wies.result(S,sheet,totals) : G === 'spades' ? spadesCount(r) : recap + `<table><thead><tr><th></th>${bids ? '<th>'+(exact ? esc(T.tricks) : '')+'</th>' : ''}<th>${esc(T.thisHand)}</th><th>${esc(T.game)}</th></tr></thead><tbody>${rows.map(([n, a, b], p) => `<tr${ahead(over,b,first)}><th>${esc(n)}</th>${bids ? '<td>'+S.taken[p]+'/'+S.bids[p]+'</td>' : ''}<td>${a}</td><td>${b}</td></tr>`).join('')}</tbody></table>${r.moon >= 0 && G === 'hearts' ? `<p>${esc(T.moon.replace('{}', SEAT[r.moon]))}</p>` : ''}`;
    finish(over ? T[result] : T.handEnd, over && iWin, html, over ? T.again : T.next, () => (over ? newMatch() : newHand()));
  }
   
  function spadesCount(r) {
    const teams = r.detail.map(({bid,made},t) => {
      const nil = [t,t+2].filter(p=>!S.bids[p]), contract = (made>=bid ? 10 : -10)*bid;
      const nils = nil.reduce((v,p)=>v+(S.taken[p] ? -100 : 100),0), extras = Math.max(0,made-bid)+nil.reduce((n,p)=>n+S.taken[p],0);
      return [made+'/'+bid,contract,nils,extras,r.pts[t]-contract-nils-extras,r.pts[t],totals[t]];
    });
    const lines = ['Tricks / bid','Bid points',T.nil,T.bags,'10 bags',T.thisHand,T.game].map((n,i) => [n,...teams.map(v=>v[i])]);
    return '<table><thead><tr><th></th><th>'+esc(T.us)+'</th><th>'+esc(T.them)+'</th></tr></thead><tbody>'+
      lines.filter(([,a,b],i) => i<2 || i>4 || a || b).map(([n,a,b]) => '<tr class="'+(n===T.game ? 'sum' : '')+'"><th>'+esc(n)+'</th><td>'+a+'</td><td>'+b+'</td></tr>').join('')+'</tbody></table>';
  }
   
   
  function closingLine(r, low, detail) {
    if (game28 || AT || TP) return [detail,TP && S.winner < 0 ? 0 : 1];
    if (S.king >= 0) return [SEAT[S.king]+' · King!',1];
    if (HR && S.belot >= 0) return [SEAT[S.belot]+' · '+T.belot,1];
    if (DK) return [(r.win < 0 ? [0,1] : [r.win,1-r.win]).map(k => T.sides[k]+' '+r.eyes[k]).join(' · ')+' '+T.eyes+' · '+SEAT[0]+' '+(r.pts[0] > 0 ? '+' : '')+String(r.pts[0]).replace('-','−'),r.win < 0 ? 0 : 1];
    const names = CR ? crNames() : r.pts.length === 2 || S.teams ? [T.us,T.them] : SEAT, pts = PT ? r.cards : S.buried ? r.pts.map((v,p) => p === 2 ? null : v) : r.pts, t = S.taker%2;
    const [line,named] = HandEnd.rank(names,pts,low,TN ? n => tn.points(S,n) : undefined);
     
    const said = r.moon >= 0 ? T.moon.replace('{}',SEAT[r.moon]).replace('#',S.g === 'hearts' ? 26 : 15) : KING ? T.names[S.kind-4] :
      MN ? r.sweep && T.sweep : JASS && r.sweep >= 0 ? T.extra : r.failed && !PIN && T.failed && (Array.isArray(T.failed) ? T.failed[t] : T.failed);
    return [line+(typeof said === 'string' && said.length <= 30 && !said.includes('{') ? ' · '+said : ''),named];
  }
  function finish(title, happy, html, button, go) {
    ended = button === T.again;
    const box2 = $('end'); $('endh').textContent = title; $('endb').innerHTML = html;
    const b = $('endgo'); b.textContent = button; b.onclick = () => { box2.hidden = true; go(); };
    const r = S.result || R.score(S);
    const pts = r.pts, low = G === 'hearts' || FAMILY && S.g !== 'kierki';
    const face = c => AT ? alpineMini(c) : EU && c === 52 ? CardReview.joker(T.benny) : CardReview.mini(col(c),su(c),label(c),NAME[rk(c)],SUIT[su(c)]);
    const hearts = G === 'hearts', penalty = c => su(c) === 1 ? 1 : c === 11 ? 13 : S.o.omnibus && c === 49 ? -10 : 0;
    const detail = $('endb').querySelector('p')?.textContent;
    let [why,named] = stockGame || tute ? [title+' · '+detail,1] : closingLine(r, low, detail);
    if (TP && button === T.again) why = why.split('. ')[0].replace(/\.$/,'');  
    if (treseta) {
      const scores = ended ? totals : pts;
      named = scores[0] !== scores[1];
      why = HandEnd.line([T.us,T.them],scores,named ? +(scores[1]>scores[0]) : -1)+' · '+(ended ? T.game : T.total);
    } else if (!stockGame && !tute && button === T.again && !(S.king >= 0)) why += ' · '+title;
     
     
    const songs = tute ? CardReview.rows(S.declared.map(d=>d.cards),S.declared.map(d=>SEAT[d.p]+' · '+songName(d.suit)),face) : '';
    if (songs) $('endb').insertAdjacentHTML('beforeend',songs);
    const charged = tute ? S.tute ? CardReview.rows(S.hand,SEAT,face) : songs : thirds ? CardReview.rows(S.declared.map(d=>d[1]),S.declared.map(([p,cards])=>SEAT[p]+' · '+T.accusi+' +'+cards.length),face)+
      CardReview.rows([0,1].map(p=>[...S.won[p],...S.won[p+2]].filter(R.value).sort((a,b)=>R.value(b)-R.value(a) || a-b)),[T.us,T.them],face,c=>third(R.value(c))) : AT ? alpineEvidence(face) : hearts ? CardReview.rows(S.won.map(h=>h.filter(penalty)),SEAT,face,penalty) :
      BY && S.high===6 ? CardReview.rows([S.hand[S.taker]],[SEAT[S.taker]],face) : CardReview.rows(S.hand.map((h,p) => p || S.belot >= 0 ? h : []),SEAT,face);
    const value = game28 ? R.value : stockGame || tute ? c=>R.value(S,c) : AT ? [0,2,5].includes(S.kind) ? R.value : null : hearts ? penalty : PIN ? Table.counter : CC ? c=>R.value(S,c) :
      CH ? c=>R.value(c,S.trump) : BY || DK || PT || CR || MN ? R.value :
      JASS ? c=>Table.points(S,c)*(BG && S.trump===4 ? 2 : 1) : null;
    if (FR) $('endb').insertAdjacentHTML('afterbegin','<b>'+esc(contract.textContent)+'</b>');
    if (!AT && !tute) $('endb').insertAdjacentHTML('beforeend',charged);
    $('endb').innerHTML += CardReview.tricks(S.review || [],CR ? [0,1,2,3].map(crSeat) : SEAT,face,
      thirds ? trick=>third(trick.reduce((v,x)=>v+R.value(x[1]),0)) : value ? trick=>trick.reduce((v,x)=>v+value(x[1]),MN ? R.trickValue : 0) : null,hearts || exact || TN || !!game28);
    if (game28) game28.markDecision();
    if (game28 && S.shown) $('endb').querySelectorAll('.reviewCards')[S.shown.trick]?.insertAdjacentHTML('beforebegin',game28.review(S.shown.trick));
    if (TN) tn.review(S,$('endb'));
    if (AT) {
       
      const report=$('endb');
      report.append(...Array.from(report.querySelectorAll('.reviewCards')).reverse());
      report.querySelector('.reviewCards')?.insertAdjacentHTML('beforebegin',charged);
    }
    if (BAT) {
      const d=R.decision(S);
      const cards=d.trick ? CardReview.tricks([d],SEAT,face) : '';
      $('endb').insertAdjacentHTML('afterbegin','<b>'+esc(contractLine(d))+'</b>'+cards);
    }
    const short=button!==T.again;
    const handWin = exact || RW ? S.taken[0]===S.bids[0] : BE ? pts[0]>0 : TP ? S.winner===0 : !pts.every(n => n===pts[0]) && pts[0] === (low ? Math.min(...pts) : Math.max(...pts));
    const matchWin = S.king >= 0 ? S.king === 0 : title === T.won;
    const bidding=BAT && (S.fixed || !S.taker || S.dummy===0);
    const won=short ? (bidding ? pts[0]>0 : handWin) : matchWin;
    Soli.told?.(S.king >= 0 ? !S.king : bidding || DK || BY ? pts[0]>0 : OH ? S.taken[0]===S.bids[0] :
      handWin && (BE || TP || !pts.slice(1).includes(pts[0])));
    if (MN) {
       
       
      box2.querySelector('.fan')?.remove();
      if (won) box2.insertAdjacentHTML('afterbegin','<div class="fan" aria-hidden="true">'+
        S.last.map(([,c],i)=>'<i style="--n:'+i+';--s:'+su(c)+';--r:'+rk(c)+'"></i>').join('')+'</div>');
    }
     
    if (view.pack.signs) why=why.replace(/ ?([♠♥♣♦])\uFE0E?/g,(_,sign)=>' ('+view.suit('♠♥♣♦'.indexOf(sign))+')');
    play?.finish(S);
    if (tute) CardReview.show(T,why,won,charged,short,true);
    else HandEnd.show(T,why,{ won,short,cards:!BE && !RO && !TN && !TP,room:ownPlace(),named });
  }

   
  play?.drag(tapCard,()=>S?.phase==='play');
  board.addEventListener('click', (ev) => { const e = ev.target.closest('.card.mine'); if (e) tapCard(Number(e.dataset.c)); });
  board.addEventListener('keydown', (ev) => { const e = ev.target.closest('.card.mine'); if (e && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); tapCard(Number(e.dataset.c)); } });
  $('hint').onclick = () => {
    if (danish) return whistHint();
    if (game28) return game28.hint();
    if (S?.phase==='bury' && !S.turn) return flash(R.buryChoice(S).map(c=>els[c]));
    if ((brisca || tute) && box && S.pending) return flash([box.querySelector('button')]);
    if (AT) return alpineHint();
    if (TP) return toepHint();
    if(RENT && box) return flash([box.querySelector('[data-bid="'+R.chooseContract(S,0,3)+'"]')]);
    if ((BE || TN) && box) return box.suggest();
    if (RK && S && !busy) wies.hint(S);
    if (CC && box && !S.turn) {
      const b = R.chooseTrump(S,0,3);
      if (b>0) box.querySelector('[data-bid="'+(b-b%10)+'"]').click();
      return flash([box.querySelector((b>0 ? '.strain ' : '')+'[data-bid="'+b+'"]')]);
    }
    if (BY && box) {
      const b=R.chooseBid(S,0,3), id=box.classList.contains('byGames') && b && b!==5 ? b>=10 ? 'tout' : b>5 ? 'solo' : 'ruf' : box.classList.contains('tout') && b>10 ? 'soloTout' : b;
      return flash([box.querySelector('[data-bid="'+id+'"]') || box.querySelector('[data-bid=back]')]);
    }
    if (DK && box) return flash([box.querySelector('[data-bid="'+R.chooseBid(S,0,3)+'"]')]);
    if (CH && box && S.phase==='trump') return flash([box.querySelector('[data-bid="'+R.chooseTrump(S,0,3)+'"]')]);
    if (box && S && !S.turn && !CC && !BY && !DK && !CH && !CR &&
        ['bid','trump','auction','name','select','check'].includes(S.phase)) {
      let bid = TR || S.phase === 'trump' ? R.chooseTrump(S,0,3,totals) : R.chooseBid(S,0,3), also;
      if (EU) {
        const [suit,alone] = bid;
        if (S.up !== 52 && S.passes >= 4 && suit >= 0) {
          const toggle = box.querySelector('[data-bid="alone"]');
          if (alone !== (toggle.getAttribute('aria-pressed') === 'true')) also = toggle;
        }
        bid = alone && S.up !== 52 && S.passes < 4 ? 'alone' : suit;
      }
      if (PIN && S.phase === 'auction' && bid > 0) {
        box.suggest(bid);
        bid = 1;
      }
      if (S.phase === 'bid' && !TR) bid -= R.minBid(S);
      return flash([box.querySelector('[data-bid="'+bid+'"]'), also]);
    }
    if (busy || !S) return;
    if (CR && S.phase === 'bid') return flash([box?.querySelector('[data-bid="'+R.chooseBid(S,0,3)+'"]')]);
    if (S.phase === 'pass' || PIN && S.phase === 'exchange') { picks = PIN ? R.choosePass(S,0,3) : R.choosePass(S,0); render(); return flash([...picks.map(c => els[c]),act]); }
    if (S.phase === 'discard') return flash([els[R.chooseDiscard(S,0,3,totals)[0]]]);
    if (treseta && myTurn() && S.phase === 'play') {
      const [x,y] = geo.at[0];
      const goal = document.createElement('i'); goal.className = 'hintGoal';
      goal.style.cssText = `position:absolute;pointer-events:none;left:${x}px;top:${y}px;width:${geo.cw}px;height:${geo.ch}px;box-sizing:border-box;border:3px solid var(--color-brass);border-radius:6px`;
      board.append(goal);
      goal.animate({opacity:[1,0]},1400).onfinish = () => goal.remove();
      return flash([els[R.choose(S,0,3)]]);
    }
    if (S.phase === 'play' && myTurn()) flash([els[R.choose(S, S.turn, 3, totals)]]);
  };
  $('new').onclick = () => MN && day ? openTable('') : CardReview.confirmNew(T, !ended && S && (S.tricks > 0 || handNo > 0), newMatch);
  const pickLevel = $('opt'); pickLevel.value = String(level); if (pickLevel.selectedIndex < 0) { pickLevel.value = '2'; level = 2; }
  pickLevel.onchange = () => { level = Number(pickLevel.value); if (HR) render(); try { localStorage.setItem(`${shared}-opt`, level); } catch {   } };
  const panel = $('rulesBox');
  if (panel) {
    const fill = () => { panel.innerHTML = `<h2>${esc(T.rules)}</h2>${OPTS.filter(o=>!o.french || pack.cols===13).map((o) => (o.values ? `<label class="opt"><span>${esc(o.label)}${o.note ? `<small>${esc(o.note)}</small>` : ''}</span><select data-o="${o.id}">${o.values.map((v, i) => `<option value="${v}"${String(rules[o.id]) === String(v) ? ' selected' : ''}>${esc(o.names?.[i] ?? v)}</option>`).join('')}</select></label>` : `<label class="opt"><input type="checkbox" data-o="${o.id}"${rules[o.id] ? ' checked' : ''}> <span>${esc(o.label)}${o.note ? `<small>${esc(o.note)}</small>` : ''}</span></label>`)).join('')}<p class="note">${esc(T.rulesNote)}</p><button type="button" class="done">${esc(T.done)}</button>`; };
    const twoOnly = () => { for (const input of panel.querySelectorAll('[data-o="show"],[data-o="open"],[data-o="size"]')) input.disabled = rules.players === 4; };
    $('rules').onclick = () => {
      fill();
      if(day) for(const x of panel.querySelectorAll('[data-o]')) {
        x.disabled=true;
        if(x.type==='checkbox') x.checked=S.o[x.dataset.o];
        else x.value=String(S.o[x.dataset.o]);
      }
      if (paired) twoOnly();
      panel.showModal();
    };
     
    if (paired) panel.addEventListener('close', () => {
      if (rules.players !== 2) return;
      if (thirds) return Computer.seats(2);
      const started = S && !ended && (S.tricks || handNo || S.trick.some(([p])=>!p));
      Computer.changeSeats(2,rules,RKEY,T,started);
    });
    panel.addEventListener('click', (ev) => { if (ev.target === panel || ev.target.closest('.done')) panel.close(); });
    if (TN) panel.addEventListener('close', () => {
      if (!day && !handNo && !S.tricks && S.phase==='bid' &&
          (rules.mode!==S.o.mode || rules.western!==S.o.western)) newMatch();
    });
    panel.addEventListener('change', (ev) => { const o = ev.target.dataset.o; if (!o) return; rules[o] = ev.target.type === 'checkbox' ? ev.target.checked : Number(ev.target.value); if (paired) twoOnly(); if ((stockGame || tute) && rules.players===2) return; try { localStorage.setItem(RKEY, JSON.stringify(rules)); } catch {   } });
  }
  const root = document.documentElement, look = { table: 'green', back: 'red', cards: 'classic' }; try { Object.assign(look, JSON.parse(localStorage.getItem('solicards-look') || '{}')); } catch {   }
  const paint = () => { for (const k in look) root.dataset[k] = look[k]; }; paint();
  const sty = $('sty');
  sty.innerHTML = Object.entries({ table: ['green', 'blue', 'wine', 'night'], back: ['red', 'blue', 'green', 'black'], cards: ['classic', 'holdem', 'four', 'big', 'old'] }).map(([k, v]) => `<div data-row="${k}">${v.map((x) => `<button type="button" class="sw sw-${k}" data-k="${k}" data-v="${x}" aria-label="${k}: ${x}"></button>`).join('')}</div>`).join('');
  sty.onclick = (ev) => { const b = ev.target.closest('button'); if (!b) { if (ev.target === sty) sty.close(); return; } look[b.dataset.k] = b.dataset.v; try { localStorage.setItem('solicards-look', JSON.stringify(look)); } catch {   } paint(); layout(); render(); follow(); };
  dress();
  view.palette(() => {
    dress(); layout(); render();
    if (HR && box) {
      if (S.phase === 'trump') R.options(S).forEach((s,i) => { if (s >= 0) box.querySelectorAll('button')[i].innerHTML = view.text(view.suit(s)+' '+SUIT[s]); });
      else box.querySelector('p').innerHTML = view.text(R.declarations(S.hand[0],S.trump,S.o.prefer).map(hrName).join('\n'));
    }
     
    if (AT && box) R.options(S).forEach((b,i) => { const e = box.querySelectorAll('button')[i]; if (e) e.innerHTML = view.text(alpineName(b)); });
    follow();
  });
  $('style').onclick = () => sty.showModal();

  Computer.undo(() => ({S,totals,bags,handNo,dealer,wins,carry,sheet}),was => {
    gen++; busy=true; ended=calling=false; picks=[]; lastHand=null;
    if (box) { box.remove(); box=null; }
    play?.reset(); EndShow.reset(); arrived([]); tell('');
    $('end').hidden=true; board.closest('.desk').inert=false;
    if (call) { call.textContent=''; call.classList.remove('weis','notice','zvanja','accuso'); }
    if (TP) toepReset();
    ({S,totals,bags,handNo,dealer,wins,carry,sheet}=was);
    matchRules=S.o; play?.restore(Table.setRandom,S);
    if (TR || CR) layout();
    save(); render(); run(next);
  });

   
  let size = [innerWidth, innerHeight];
   
  function follow() {
    if (box) placeBox();
    if (told) tell(told, say.classList.contains('big'), say.classList.contains('waiting'));
  }
  addEventListener('resize', () => { if (innerWidth === size[0] && innerHeight === size[1]) return; size = [innerWidth, innerHeight]; steady = 0; layout(); render(); follow();
  });
  let saved = null; try { saved = JSON.parse(localStorage.getItem(AT ? saveKey : slot()) || 'null'); } catch {   }
  if(exact && $('printHand')) $('printHand').onclick = () => window.print();
  if(TN || TP || BE || exact || RO) {
    if(day && saved?.S?.o?.day!==day) saved=null;
    const resume=()=>location.assign(location.pathname);
    $('day').setAttribute('aria-pressed',String(!!day));
    $('day').onclick=()=>day===Soli.dealDate()?resume():location.assign(location.pathname+'?daily');
    if(day) {
      $('new').textContent=T.resume;
      $('new').onclick=resume;
      T.again=T.resume;
      T.rulesNote=T.dailyRules;
    }
    Soli.challenge(T,null,()=>({started:!!saved,resume:localStorage.getItem(KEY)?resume:null}))(day);
  }
  layout();
  if (MN) {
    if (document.body.classList.contains('embed')) $('day').after(pickLevel);
    else $('day').classList.add('help');
    $('day').onclick = () => openTable(day === Soli.dealDate() ? '' : Soli.dealDate());
    if ($('printHand')) $('printHand').onclick = () => window.print();
    openTable(new URLSearchParams(location.search).has('daily') ? Soli.dealDate() : '');
    requestAnimationFrame(() => requestAnimationFrame(() => board.classList.add('ready')));
    return;
  }
  if (AT) {
    if (today && saved?.S?.day!==today) saved=null;
    alpineDaily(saved);
  }
   
  if (FR && saved?.S?.g === G && saved.S.o) {
    saved.S.o.clockwise ?? (saved.S.o.clockwise = true);
    saved.S.o.shared ?? (saved.S.o.shared = true);
  }
  resumeHand(saved?.S);
  if (replay) {
    dealer=replay.first;
    handNo=replay.round;
    totals=replay.rest.slice(0,4);
    bags=replay.rest.slice(4,6);
    carry=replay.rest[6];
    wins=Object.freeze([0,1].map(i=>saved?.wins?.[i] || 0));  
    matchRules={...rules};
    newHand(true);
  } else if (saved?.S?.g === G || (FAMILY && saved?.S?.g === 'hearts')) { ({ S, totals, bags, handNo, dealer, wins, carry = 0, sheet = [] } = saved); S.collect = null; matchRules = S.o; play?.restore(Table.setRandom,S); if (TR || CR) layout(); if (BY && S.phase==='done') byEnd(!!S.result); else if (CH && S.phase === 'done') chEnd(!!S.result); else if (CR && S.phase === 'done') crEnd(); else if (TR && S.phase === 'done') trEnd(sheet.length > S.handNo); else if (FAMILY && S.phase === 'done') familyEnd(sheet.length > S.handNo); else if ((JASS || EU || PIN || PT || paired) && S.phase === 'done') jEnd(!!S.result); else if (S.phase === 'done') endHand(handNo > S.handNo); else { render(); busy = true; run(next); } } else newMatch();
  function fitHand() {
    if(location.hash || (!Soli.sideways() && innerWidth>760)) return;
    const show=()=>requestAnimationFrame(()=>Soli.show(true));
    const intro=$('daymatch');
    if(intro) intro.addEventListener('close',show,{once:true});
    else if (TN && document.readyState!=='complete') {
       
      addEventListener('pageshow',()=>document.fonts.ready.then(show),{once:true});
    } else show();
  }
  if((RO || TN || TP || BE) && saved && S.phase!=='done') fitHand();
  requestAnimationFrame(() => requestAnimationFrame(() => board.classList.add('ready')));
})();
