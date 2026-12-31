 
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
 
 
var Domino = (() => {
  const tiles=[], first=c=>Math.floor(c/10), last=c=>c%10, flip=c=>10*last(c)+first(c);
  const pips=c=>first(c)+last(c), has=(c,n)=>first(c)===n || last(c)===n;
  for(let a=0;a<=6;a++) for(let b=a;b<=6;b++) tiles.push(10*a+b);
  const next=(s,p)=>(p+(s.o.reverse?3:1))%s.hand.length;
  const goat=o=>o.mode===6 || o.mode===7, gaple=o=>o.mode===8;
  const solo=o=>o.mode===3 || gaple(o);
  const remaining=(s,p)=>s.hand[p].concat(s.dead?.[p]||[]);
  const bury=o=>gaple(o) && !o.passing;
  const weight=c=>10*pips(c)+first(c);
  const lightest=h=>h.reduce((a,b)=>weight(a)<=weight(b)?a:b);
  function preview(s,{c,side}) {
    const pair=ends(s);
    pair[side]=pair[side]===first(c)?last(c):first(c);
    return pair;
  }
  function start(o={},prev,rand=Math.random) {
    const four=[2,3,4,6,8].includes(o.mode), n=four?4:2;
    let stock,hand;
    do {
      stock=tiles.slice();
      for(let i=27;i;i--) {
        const j=Math.floor(rand()*(i+1));
        [stock[i],stock[j]]=[stock[j],stock[i]];
      }
      hand=Array.from({length:n},()=>stock.splice(0,7));
    } while(gaple(o) && o.bandung && hand.some(h=>h.filter(c=>c%11===0).length>=5));
     
    if(o.mode===7 && !prev && stock.includes(11)) {
      const i=stock.indexOf(11), h=hand[Math.floor(rand()*2)], j=Math.floor(rand()*7);
      [stock[i],h[j]]=[h[j],stock[i]];
    }
    let lead;
    if(gaple(o)) {
      lead=prev?prev.result.win:hand.findIndex(h=>h.includes(0));
      while(!hand[lead].some(c=>c%11===0)) lead=next({o,hand},lead);
    } else if(goat(o)) lead=!prev?hand.findIndex(h=>h.includes(11)):prev.result.blocked?prev.lastPlayer:prev.turn;
    else lead=prev?next(prev,prev.lead):four?hand.findIndex(h=>h.includes(66)):Math.floor(rand()*2);
    return {o,lead,dead:gaple(o)?hand.map(()=>[]):undefined,turn:lead,round:(prev?.round||0)+1,score:prev && !gaple(o)?prev.score.slice():Array(solo(o)?4:2).fill(0),
      hand,stock,line:[],passes:0,missing:Array(n).fill(0)};
  }
  const ends=s=>s.line.length?[first(s.line[0]),last(s.line.at(-1))]:[];
  const draw=s=>!s.result && (s.o.mode===7 ? s.stock.length>1 && !moves(s).length :
    s.o.mode===5 || !s.o.mode && s.o.exhaust ? s.stock.length>0 && !moves(s).length : !s.o.mode && s.stock.length>2);
  function moves(s) {
    if(s.result) return [];
    const out=[], [l,r]=ends(s);
    for(const c of s.hand[s.turn]) {
      if(l==null) {
        if(gaple(s.o) ? s.round===1 ? c===0 : c%11===0 :
           goat(s.o) ? s.round>1 || c===11 : s.hand.length===2 || s.round>1 || c===66) out.push({c,side:0});
      } else {
        if(has(c,l)) out.push({c,side:0});
        if(has(c,r)) out.push({c,side:1});
      }
    }
    return out;
  }
  function finish(s,blocked,bonus=1) {
    const left=s.hand.map((_,p)=>remaining(s,p).reduce((v,c)=>v+pips(c),0)), alone=solo(s.o), six=s.o.mode===4;
    const sums=left.length===4 && !alone ? [left[0]+left[2],left[1]+left[3]] : left.slice();
    const low=Math.min(...sums), first=sums.indexOf(low);
    const win=!blocked ? s.turn%sums.length : sums.lastIndexOf(low)===first ? first : -1;
    if(gaple(s.o)) {
       
      const rank=p=>{
        const h=remaining(s,p);
        return h.length?weight(lightest(h)):-1;
      };
      const winner=!blocked && s.o.passing ? s.turn :
        [0,1,2,3].sort((a,b)=>left[a]-left[b] || rank(a)-rank(b))[0];
      s.result={blocked,left,sums,win:winner,points:0,over:true};
      return;
    }
    if(goat(s.o)) {
      const loser=1-win, points=win<0 || (!s.score[loser] && sums[loser]<13)?0:sums[loser];
      if(points) s.score[loser]+=points;
      s.result={blocked,left,sums,win,points,over:win>=0 && s.score[loser]>=101};
      return;
    }
    const points=win<0?0:six?bonus:alone?sums.reduce((a,b)=>a+b)-low:sums[1-win]-(left.length===2?sums[win]:0);
    if(win>=0) s.score[win]+=points;
    s.result={blocked,left,sums,win,points,over:win>=0 && s.score[win]>=(six?6:100)};
  }
  function play(s,a) {
    if(s.result || !a) return false;
    const p=s.turn, h=s.hand[p], [l,r]=ends(s);
    if(a.draw) {
      if(!draw(s)) return false;
      h.push(s.stock.pop()); s.missing[p]=0;
      return true;
    }
    const options=moves(s);
    if(a.dead!=null) {
      if(!bury(s.o) || options.length || !h.includes(a.dead)) return false;
      s.dead[p].push(h.splice(h.indexOf(a.dead),1)[0]);
      s.missing[p]|=(1<<l)|(1<<r);
      if(!h.length) finish(s,false);
      else if(++s.passes===4) finish(s,true);
    } else if(a.pass) {
      if(bury(s.o)) return false;
      if(draw(s) || options.length) return false;
      s.missing[p]|=(1<<l)|(1<<r);
      if(++s.passes===s.hand.length) finish(s,true);
    } else {
      const {c,side}=a;
      if(!options.some(m=>m.c===c && m.side===side)) return false;
      h.splice(h.indexOf(c),1);
      if(side) s.line.push(first(c)===r?c:flip(c));
      else s.line.unshift(l==null || last(c)===l?c:flip(c));
      s.lastPlayer=p;
      s.lastTile=side?s.line.length-1:0;
      s.passes=0;
      if(!h.length) {
        const bonus=1+Number(first(c)===last(c))+2*Number(has(c,l) && has(c,r));
        finish(s,false,bonus);
      } else if(bury(s.o)) {
         
        const pair=ends(s);
        if(!s.hand.some(hand=>hand.some(t=>has(t,pair[0]) || has(t,pair[1])))) finish(s,true);
      }
    }
    if(!s.result) s.turn=next(s,p);
    return true;
  }
   
   
   
  const choose=(s,level=3,rand=Math.random,...a)=>think(s,Levels.gear('domino-'+(s.o.mode||0),level,rand),rand,...a);
  function think(s,level,rand,weights=level===2?[1,4,2,0,0]:s.o.mode?[1,4,2,8,2]:[1,6,1,12,3]) {
    const options=moves(s);
    if(!options.length && bury(s.o)) {
      const hand=s.hand[s.turn];
       
      return {dead:level===1?hand[Math.floor(rand()*hand.length)]:hand.reduce((a,b)=>pips(a)<pips(b)?a:b)};
    }
    if(!options.length) return draw(s)?{draw:true}:{pass:true};
    if(options.length===1 || level===1) return options[Math.floor(rand()*options.length)];
    if(level===4) return ahead(s,options,rand);
    const p=s.turn, h=s.hand[p], q=next(s,p), end=ends(s);
    const own=Array(7).fill(0), unseen=Array(7).fill(7);
    function count(c,inHand) {
      for(const n of first(c)===last(c)?[first(c)]:[first(c),last(c)]) {
        unseen[n]--; if(inHand) own[n]++;
      }
    }
    for(const c of h) count(c,true);
    for(const c of s.line) count(c,false);
    for(const c of s.dead?.[p]||[]) count(c,false);
    const [cost,double,support,block,control]=weights;
    let high=-Infinity, best;
    for(const m of options) {
      const {c,side}=m, a=first(c), b=last(c);
      const x=end.length?(end[side]===a?b:a):a, y=end.length?end[1-side]:b;
      const live=n=>s.missing[q]>>n&1?0:unseen[n];
      const risk=live(x)+(x===y?0:live(y));
      const count=n=>own[n]-Number(has(c,n));
      const follow=count(x)+(x===y?0:count(y));
      let value=cost*pips(c)+double*(a===b)+support*follow-control*risk+block*(!risk);
       
      if(s.o.mode===4 && h.length===2 && a!==b && h.some(t=>first(t)===last(t) && (has(t,x)||has(t,y)))) value+=1;
      if(level===2) value+=rand()*5;
      else if(!risk && !follow && s.hand.length===2 && !draw(s)) value-=block+support*h.length;
      if(level===3 && !solo(s.o) && s.hand.length===4 && s.missing[(p+2)%4]>>x&1) value-=support;
      if(value>high) { high=value; best=m; }
    }
    return best;
  }
   
   
  function ahead(s,options,rand) {
    const p=s.turn, side=p%s.score.length;
    const seen=new Set([...s.hand[p],...s.line.map(c=>Math.min(c,flip(c)))]);
    const pool=tiles.filter(c=>!seen.has(c));
    const fits=(q,c)=>!(s.missing[q] & (1<<first(c) | 1<<last(c)));
    const sums=options.map(()=>0);
    let trials=0;
    for(let k=0;k<96 && trials<24;k++) {
      const left=pool.slice(), hand=s.hand.map(()=>[]);
      hand[p]=s.hand[p];
      const seats=hand.map((_,q)=>q).filter(q=>q!==p);
      seats.sort((a,b)=>s.missing[b]-s.missing[a]);
      for(const q of seats) {
        const choices=left.filter(c=>fits(q,c));
        while(choices.length && hand[q].length<s.hand[q].length) {
          const c=choices.splice(Math.floor(rand()*choices.length),1)[0];
          left.splice(left.indexOf(c),1);
          hand[q].push(c);
        }
      }
      if(left.length!==s.stock.length) continue;
      for(let i=left.length-1;i>0;i--) {
        const j=Math.floor(rand()*(i+1));
        [left[i],left[j]]=[left[j],left[i]];
      }
      trials++;
      options.forEach((m,i)=>{
        const t={...s,hand:hand.map(h=>h.slice()),stock:left.slice(),line:s.line.slice(),
          missing:s.missing.slice(),score:s.score.slice()};
        play(t,m);
        while(!t.result) play(t,think(t,3,rand));
        const {win,points}=t.result;
        if(win>=0) sums[i]+=(win===side?1:-1)*(points+(t.result.over?100:0));
      });
    }
    return trials ? options[sums.indexOf(Math.max(...sums))] : think(s,3,rand);
  }
  return {goat,gaple,bury,lightest,preview,solo,remaining,start,moves,draw,play,choose,ends,tiles,first,last,pips,flip};
})();
if(typeof module!=='undefined') module.exports=Domino;
(() => {
  const $=id=>document.getElementById(id), cfg=JSON.parse($('cfg').textContent), T=cfg.t, R=Domino;
  const lang=Soli.edition, key='solicards-domino-'+lang, opt=cfg.options[0], board=$('board');
  const read=(k,d)=>{ try { return JSON.parse(Soli.store.getItem(k))??d; } catch { return d; } };
  const write=(k,v)=>{ try { Soli.store.setItem(k,JSON.stringify(v)); } catch {} };
  const quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const look={table:'green',cards:'classic',...read('solicards-look',{})};
  const paint=()=>{ for(const k in look) document.documentElement.dataset[k]=look[k]; };
  let mode=read(key+'-mode',opt.def), level=read(key+'-opt',2), s=read(key), picked, timer;
  Soli.round?.(s?.line?.length);
  const linked=()=>cfg.friends && Friends.active, me=()=>linked()?Friends.seat:0;
  const rules={players:4,passing:false,bandung:false,...read(key+'-gaple',{})};
  if(lang==='id' && new URLSearchParams(location.search).has('gaple')) {
    if(s && !R.gaple(s.o)) { write(key+'-other',s); s=null; }
    write(key+'-mode',mode=8);
    history.replaceState(null,'',location.pathname+location.hash);
  }
   
   
  if(s && !s.o.mode && lang!=='en') s.o.exhaust=true;
  if(s?.result && !s.result.blocked && s.result.win<0 && s.hand.length===2) s.result.win=s.turn;
  const mine=()=>!s.result && (linked()?Friends.mine && s.turn===me():!s.turn), pairs=()=>s.hand.length===4 && !R.solo(s.o);
  const seats=()=>R.solo(s.o)?T.solo:pairs()?T.seats:[T.you,T.cpu];
  const seatEditor=EndShow.boardSeats(T,seats,()=>{ render(); });
  const names=()=>linked()?[0,1,2,3].map(p=>Friends.name(p)):seats().map((v,p)=>seatEditor.name(p,v)), teams=()=>pairs()?T.teams:names();
  const face=n=>['','4','08','048','0268','02468','023568'][n].split('').map(i=>
    `<circle cx="${5+i%3*7}" cy="${5+Math.floor(i/3)*7}" r="${lang==='id'?(n===1?7.2:n===6?3.1:3.6):2.65}"/>`).join('');
  const tile=c=>`<svg viewBox="0 0 24 48" role="img" aria-label="${R.first(c)} · ${R.last(c)}">
    ${face(R.first(c))}<path d="M2 24H22" stroke="#95866c" stroke-width=".8"/>${lang==='id'?'':'<circle cx="12" cy="24" r="1.25" fill="#b28b4d"/>'}
    <g transform="translate(0 24)">${face(R.last(c))}</g></svg>`;
  board.innerHTML='<div class="players"></div><div class="chain"></div><div class="prompt" aria-live="polite"></div><div class="stones"></div>';
  const part=k=>board.querySelector('.'+k), chain=part('chain'), arrived=Soli.arrivals();
   
   
  function layout(limit) {
    let x=0,y=0,d=1,lo=0,hi=0;
    const items=[];
    s.line.forEach((c,i)=>{
      const w=c%11?2:1, bend=w===2 && i<s.line.length-1 && (d>0?x:limit-x)+w>limit;
      const cx=x+d*(bend ? .5 : w/2), cy=y+(bend?1.12:0);
      items.push({c,x:cx,y:cy,angle:bend || w===1?0:-90*d});
      lo=Math.min(lo,cx-(bend ? .5 : w/2)); hi=Math.max(hi,cx+(bend ? .5 : w/2));
      if(bend) { d=-d; y+=2.24; } else x+=d*w;
    });
    const scale=Math.min((chain.clientWidth-(R.gaple(s.o)?112:92))/(hi-lo), (chain.clientHeight-6)/(y+2),look.cards==='big'?62:52);
    return {items,scale,mid:(lo+hi)/2,x,y,d};
  }
  function line() {
    if(!s?.line) return;
    if(!s.line.length) {
      chain.textContent=s.turn!==me()?names()[s.turn]:R.gaple(s.o)?(s.round===1?T.zero:T.double):
        R.goat(s.o) && s.round===1?T.one:s.hand.length===4 && s.round===1?T.six:T.lead;
      return;
    }
    let fit=layout(6);
    for(let n=7;n<=56;n++) {
      const t=layout(n);
      if(t.scale>fit.scale || t.scale===fit.scale && t.y<fit.y) fit=t;
    }
    const {items,scale:u,mid,x,y,d}=fit;
    const at=(a,b)=>`left:calc(50% + ${(a-mid)*u}px);top:calc(50% + ${(b-y/2)*u}px)`;
    chain.style.setProperty('--unit',u+'px');
    chain.innerHTML=items.map((t,i)=>`<div class="${i===s.lastTile?(s.result?'decisive move-paper':'move-paper'):''}" style="${at(t.x,t.y)};rotate:${t.angle}deg">${tile(t.c)}</div>`).join('')+
      R.ends(s).map((v,i)=>{
        const offset=(R.gaple(s.o)?28:23)/u;
        const pair=picked!=null && R.gaple(s.o)?R.preview(s,{c:picked,side:i}).join(' · '):'';
        return `<button data-side="${i}" aria-label="${pair?v+', '+T.after+' '+pair:i?v+' →':'← '+v}" style="${at(i?x+d*offset:-offset,i?y:0)}" ${picked==null?'disabled':''}>${pair||v}</button>`;
      }).join('');
  }
  function render() {
    if(!s?.hand) return;
    const can=mine(), moves=can || !linked()?R.moves(s):[], h=s.hand[me()], size=h.length;
    board.classList.toggle('gaple',R.gaple(s.o));
    const seats=s.hand.length===4?[1,2,3].map(p=>(me()+p)%4):[1], n=s.hand.length;
    const passed=p=>((s.turn-p)*(s.o.reverse?-1:1)+n)%n;
    board.classList.toggle('crowded',size>7);
    const dead=p=>'<i class="down"></i>'.repeat(s.dead?.[p].length||0);
     
    part('players').innerHTML=seats.map(p=>`<div class="${s.turn===p?'on':''}">${names()[p]} · ${!s.result && !R.bury(s.o) && passed(p) && passed(p)<=s.passes?T.passed:s.hand[p].length}
      <div>${s.result?R.remaining(s,p).map(tile).join(''):'<i></i>'.repeat(s.hand[p].length)+(R.bury(s.o)?dead(p):'')}</div></div>`).join('')+
      (!s.result && s.stock?.length && n===2?'<span class="boneyard" aria-hidden="true">'+'<i></i>'.repeat(s.stock.length)+'</span>':'');
    line();
    const draw=R.draw(s), bury=R.bury(s.o) && !moves.length, pass=(!linked() || can) && !bury && !draw && !moves.length;
    const text=s.result?'':!can?(s.line.length && !linked()?names()[s.turn]:''):picked!=null?(R.gaple(s.o)?T.after:T.pick):moves.length?T.play:draw?T.need:bury?T.bury:T.stuck;
    part('prompt').innerHTML=`<span>${text}</span>`+(!s.result && (draw || pass)?
      `<button id="${draw?'draw':'pass'}" ${can?'':'disabled'}>${draw?T.take+' ('+(s.stock.length-Number(s.o.mode===7))+')':T.pass}</button>`:'');
    part('stones').style.setProperty('--cols',Math.max(Math.min(7,size),Math.ceil(size/2),s.result && s.dead?size+s.dead[me()].length:0));
    const news=arrived(h);
    part('stones').innerHTML=h.map(c=>`<button data-c="${c}"${news.has(c)?' class="drawn"':''} aria-pressed="${picked===c}"
      ${can && (bury || moves.some(m=>m.c===c))?'':'disabled'}>${tile(c)}</button>`).join('');
    if(R.gaple(s.o)) {
      const down=s.dead[me()];
      $('scoreline').innerHTML=down.length?'<span>'+T.dead+' '+down.map(c=>R.first(c)+':'+R.last(c)).join(' · ')+'</span>':'';
      if(s.result) part('stones').innerHTML=R.remaining(s,me()).map(c=>'<button disabled>'+tile(c)+'</button>').join('');
    } else $('scoreline').innerHTML=`<span>${R.goat(s.o)?T.limit:T.target+' '+(s.o.mode===4?6:100)}</span>`+
      teams().map((t,i)=>`<span>${t} <b>${s.score[i]}</b></span>`).join('');
    $('hint').disabled=!can;
    Computer.free(can || !!s.result,can);
    board.dataset.turn = mine() ? 'me' : '';
    if(s.result && !linked()) report();
  }
  function details() {
    const {blocked,left,sums,win,points,over}=s.result;
    const goat=R.goat(s.o), gaple=R.gaple(s.o), charged=goat?1-win:win;
    const tied=p=>gaple && left.some((v,q)=>p!==q && v===left[p]);
    const row=p=>{
      const cards=R.remaining(s,p);
      const light=tied(p) && cards.length?R.lightest(cards):null;
      return `<div class="remain${gaple && win===p?' winner':''}"><span>${names()[p]} · ${T.leftover} ${left[p]}${light==null?'':'<small>'+T.lightest+' '+R.first(light)+'|'+R.last(light)+'</small>'}</span><div>${cards.map(c=>c===light?'<b>'+tile(c)+'</b>':tile(c)).join('')}</div></div>`;
    };
    const table=(gaple && s.dead.some(h=>h.length)?'<p>'+T.closed+'</p>':'')+
      (over && blocked?'<p>'+T.blocked+'</p>':'')+
      (!blocked && s.lastTile!=null && (!gaple || s.lastPlayer===s.turn)?'<div class="remain"><span>'+T.ending.out+'</span>'+tile(s.line[s.lastTile])+'</div>':'')+
      s.hand.map((_,p)=>row(p)).join('')+
      (gaple?'':`<table><thead><tr><th></th><th>${T.leftover}</th><th>+ ${T.points}</th><th>${T.sum}</th></tr></thead><tbody>`+
      teams().map((t,i)=>`<tr class="${win===i?'winner':''}"><th>${t}</th><td>${sums[i]}</td><td>${charged===i?points:0}</td><td>${s.score[i]}</td></tr>`).join('')+
      '</tbody></table>'+(win<0?'<p>'+T.tie+'</p>':''));
    return {table,line:gaple?(blocked?T.blocked+' · ':'')+T.leftover+' '+left[win]:''};
  }
  function report() {
    const {blocked,sums,win,points,over}=s.result;
    const goat=R.goat(s.o), gaple=R.gaple(s.o), charged=goat?1-win:win;
    $('endh').textContent=over?(win?T.lost:T.won):blocked?T.blocked:T.handEnd;
    const info=details();
    $('endb').innerHTML=info.table;
    $('endgo').textContent=over?T.again:T.next; $('endgo').onclick=()=>deal(over);
    const gain='\u2066+'+points+'\u2069';
    const outcome=win<0 ? T.tie : goat ? teams()[charged]+' '+gain+(points?'':' · '+T.threshold) : teams()[win]+' '+gain;
    const line=gaple ? T.wonBy.replace('{}',names()[win])+' · '+info.line :
      goat ? (blocked?T.blocked+' '+sums.join(' : '):names()[s.turn]+' · '+T.ending.out)+' · '+outcome+(over?' · '+s.score[charged]+' / 101':'') : blocked ? [T.blocked,sums.join(' : '),outcome].join(' · ') :
      names()[s.turn]+' · '+(s.o.mode===4 ? T.finishes[points-1] : T.ending.out)+' · '+(pairs() || win<0 ? outcome : gain);
    EndShow.review(T,over && win===0 && !gaple ? line+' · '+T.won : line,{won:win===0,short:!over});
  }
  function update() {
    level=Computer.variant('domino-'+(s.o.mode||0),level);
    clearTimeout(timer); picked=null; write(key,s); render();
    if(!s.result && s.turn) timer=Computer.schedule(async()=>move(await Computer.reply(R,s,level)),quiet?15:650);
  }
  function move(a) {
    if(linked()) return Friends.play(a.pass?[]:a.dead!=null?[a.dead]:[a.c,a.side]);
    const human=mine(), actor=names()[s.turn];
    if(!R.play(s,a)) return;
    if(!a.draw) playableAt=-Infinity;
    if(human) Soli.played();
    else Soli.speak(actor,a.dead!=null ? T.dead : a.c!=null ? R.first(a.c)+' · '+R.last(a.c) : a.draw ? T.take : T.passed);
    update();
  }
  let playableAt=-Infinity;
  function deal(fresh) {
    playableAt=-Infinity;
    Computer.forget();
    arrived([]); EndShow.reset();
    Computer.reset();
    $('end').hidden=true; board.closest('.desk').inert=false;
    const repeat=s?.result && mode===8 && R.gaple(s.o);
    const options=!fresh?s.o:mode===8?{mode,...rules}:{mode,exhaust:lang!=='en',reverse:lang==='es'||lang==='ar'};
    const saved=fresh && mode!==8 && lang==='id' && read(key+'-other');
    if(saved && saved.o.mode===mode) {
      s=saved;
      Soli.round?.(s.line.length);
      write(key+'-other',null);
    } else s=R.start(options,!fresh || repeat?s:undefined);
    update();
  }
  board.onclick=e=>{
    const b=e.target.closest('button');
    if(!s?.hand || !mine() || !b || b.disabled) return;
    if(b.id==='draw') {
      if(Date.now()-playableAt<600) return;
      const stuck=!R.moves(s).length;
      move({draw:true});
      if(stuck && R.moves(s).length) playableAt=Date.now();
      return;
    }
    if(b.id==='pass') return move({pass:true});
    if(b.dataset.side!=null) return move({c:picked,side:+b.dataset.side});
    const c=+b.dataset.c, list=R.moves(s).filter(a=>a.c===c);
    if(!list.length && R.gaple(s.o)) return move({dead:c});
    if(list.length===1) return move(list[0]);
    picked=picked===c?null:c; render();
    if(picked!=null) chain.querySelector('button').focus({preventScroll:true});
  };
  $('hint').onclick=()=>{
    if(!mine()) return;
    const a=R.choose(s), line=part('prompt').firstChild.textContent;
    picked=R.moves(s).filter(m=>m.c===a.c).length===2?a.c:null; render();
    if(picked!=null) part('prompt').firstChild.textContent=line;  
    const b=a.draw?$('draw'):a.pass?$('pass'):board.querySelector('[data-c="'+(a.c??a.dead)+'"]');
    b.classList.add('advice');
    if(picked!=null) chain.querySelector('[data-side="'+a.side+'"]').classList.add('advice');
  };
  $('opt').value=level;
  $('opt').onchange=e=>write(key+'-opt',level=+e.target.value);
  $('new').onclick=()=>{ if(s.result?.over || s.round===1 && !s.line.length) deal(true); else Soli.confirmNew(T,()=>deal(true)); };
  const panel=$('rulesBox'), sty=$('sty');
  panel.innerHTML=`<h2>${T.rules}</h2><label class="opt"><span>${opt.label}</span><select data-o="mode">${opt.values.map((v,i)=>
    `<option value="${v}" ${mode===v?'selected':''}>${opt.names[i]}</option>`).join('')}</select></label>
    ${lang==='id'?`<div id="gaple-rules" ${mode===8?'':'hidden'}>
      <label class="opt"><span>${T.passing}</span><select data-o="passing"><option value="0">${T.discard}</option><option value="1" ${rules.passing?'selected':''}>${T.pass}</option></select></label>
      <label class="opt"><input data-o="bandung" type="checkbox" ${rules.bandung?'checked':''}>${T.bandung}</label></div>`:''}
    <p class="note">${opt.note || ''} ${T.rulesNote}</p><button class="done">${T.done}</button>`;
  $('rules').onclick=()=>{ seatEditor.edit(panel); panel.showModal(); };
  panel.onchange=({target:b})=>{
    const k=b.dataset.o;
    if(k==='mode') {
      write(key+'-mode',mode=+b.value);
      if($('gaple-rules')) $('gaple-rules').hidden=mode!==8;
    } else if(k==='passing' || k==='bandung') {
      rules[k]=k==='passing'?!!+b.value:b.checked;
      write(key+'-gaple',rules);
    }
  };
  panel.onclick=e=>{ if(e.target===panel || e.target.closest('.done')) panel.close(); };
  sty.classList.add('dominoStyle'); $('style').setAttribute('aria-label',T.theme);
  sty.innerHTML=['table','cards'].map((k,i)=>'<div>'+ (i?['classic','big']:['green','blue','wine','night']).map((v,j)=>
    `<button class="sw sw-${k}" data-k="${k}" data-v="${v}" aria-label="${T.styles[4*i+j]}">${i?tile(46):''}</button>`).join('')+'</div>').join('');
  $('style').onclick=()=>sty.showModal();
  sty.onclick=e=>{
    const b=e.target.closest('button');
    if(!b) { if(e.target===sty) sty.close(); return; }
    look[b.dataset.k]=b.dataset.v; write('solicards-look',look); paint(); render();
  };
  $('end').classList.add('dominoEnd'); $('end').querySelector('.fan').remove();
  Computer.undo(()=>s,was=>{
    playableAt=-Infinity; arrived([]); EndShow.reset();
    $('end').hidden=true; board.closest('.desk').inert=false;
    s=was; update();
  });
  paint();
  const solo=()=>s?update():deal(true);
  if(cfg.friends) {
    Friends.mount(R,rules,state=>{
      Computer.cancel(); clearTimeout(timer);
      if(state) {
        picked=null; s=state;
        if(!s.hand) {
          for(const k of ['players','chain','stones','prompt']) part(k).textContent='';
          chain.textContent=T.inviteGaple;
        }
      }
      render();
      return 650;
    },()=>'',undefined,undefined,details);
    Friends.solo(solo);
  } else solo();
  new ResizeObserver(line).observe(chain);
})();
