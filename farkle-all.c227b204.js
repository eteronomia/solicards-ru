 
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
 
 
var Farkle = (() => {
  const TARGET=10000, UNIT=50, TOP=TARGET/UNIT;
  const range=n => Array.from({length:n},(_,i) => i);
  const count=m => { let n=0; for (;m;m&=m-1) n++; return n; };
   
  function rules({ones=1000,entry=500,pair=1}={}) {
    return {ones,entry,pair:!!pair,key:[ones,entry,+!!pair].join('-')};
  }
  const kind=(r,v,k) => k===3 ? v===1 ? r.ones : v*100 : [1000,2000,3000][k-4];

   
  function worth(r,dice) {
    const c=[0,0,0,0,0,0,0];
    for (const d of dice) c[d]++;
    let sum=0, all=dice.length>0;
    for (let v=1;v<7;v++) {
      const n=c[v], one=v===1 ? 100 : v===5 ? 50 : 0;
      if (!n) continue;
      let top=n*one;
       
      for (let k=3;k<=n;k++) if (one || k===n) top=Math.max(top,kind(r,v,k)+(n-k)*one);
      if (!top) all=false;
      sum+=top;
    }
    if (!all) sum=0;
    if (dice.length===6) {
      const shape=c.filter(Boolean).sort().join('');
      if (shape==='33') sum=Math.max(sum,2500);
      else if (shape==='111111' || shape==='222' || shape==='24' && r.pair) sum=Math.max(sum,1500);
    }
    return sum;
  }
   
  function lines(r,dice) {
    const c=[0,0,0,0,0,0,0], out=[];
    for (const d of dice) c[d]++;
    const most=Math.max(...c), shape=dice.length===6 ? c.filter(Boolean).sort().join('') : '';
    if (c[1]) out.push('one');
    if (c[5]) out.push('five');
    if (c[1]>2) out.push('ones');
    if (c.some((n,v) => v!==1 && n>2)) out.push('three');
    if (most>3) out.push('four');
    if (most>4) out.push('fives');
    if (most>5) out.push('six');
    if (shape==='111111') out.push('straight');
    if (shape==='222') out.push('pairs');
    if (shape==='24' && r.pair) out.push('fourpair');
    if (shape==='33') out.push('triplets');
    return out;
  }
  const faces=(S,mask) => S.dice.filter((_,i) => mask>>i&1);
  const value=(S,mask) => worth(S.r,faces(S,mask));

   
 
  function tap(S,i) {
    const {pick,live}=S, bit=1<<i, v=S.dice[i];
    let best, points=0;
    if (pick&bit) {
      const rest=pick^bit;
      best=0;
      for (let m=rest;m;m=(m-1)&rest) {
        const p=value(S,m);
        if (p && (count(m)>count(best) || count(m)===count(best) && p>points)) { best=m; points=p; }
      }
      return best;
    }
    if (!(live&bit)) return;
    let base=pick|bit;
    if (v!==1 && v!==5) {
      const same=range(6).filter(k => live>>k&1 && S.dice[k]===v);
      if (same.length>2) for (const k of same) base|=1<<k;
    }
    const free=live&~base;
    for (let m=free;;m=(m-1)&free) {
      const p=value(S,base|m);
      if (p && (best===undefined || count(base|m)<count(best) || count(base|m)===count(best) && p>points)) { best=base|m; points=p; }
      if (!m) return best;
    }
  }

  function start(o={}) {
    const n=o.players||2;
    return {o,r:rules(o),scores:Array(n).fill(0),turns:range(n).map(() => []),turn:0,
      dice:[1,2,3,4,5,6],out:0,live:0,pick:0,sets:[],points:0,roll:0,bust:false,last:null,end:false};
  }
  const total=S => S.points+(S.pick ? value(S,S.pick) : 0);
  const canRoll=S => !S.end && !S.bust && (!S.roll || !!S.pick);
  const canBank=S => !S.end && !S.bust && !!S.pick && (S.scores[S.turn]>0 || total(S)>=S.r.entry);
   
  function pass(S,gain) {
    const p=S.turn, lost=gain ? 0 : S.points;
    S.scores[p]+=gain; S.turns[p].push(gain);
    S.did={by:p,gain,lost};
    if (S.last==null && S.scores[p]>=TARGET) S.last=p;
    const next=(p+1)%S.scores.length;
    if (next===S.last) { S.end=true; return; }
    S.turn=next; S.out=S.live=S.pick=S.points=S.roll=0; S.sets=[]; S.bust=false;
  }
  function play(S,move,random=Math.random) {
    if (S.end) return false;
    if (move==='roll') {
      if (!canRoll(S)) return false;
      if (S.pick) {
        const p=value(S,S.pick);
        S.points+=p; S.sets.push(p); S.out|=S.pick;
      }
       
      S.hot=S.out===63;
      if (S.hot) S.out=0;
      S.live=63&~S.out; S.pick=0; S.roll++;
      S.dice=S.dice.map((v,i) => S.live>>i&1 ? 1+Math.floor(random()*6) : v);
      S.bust=!lines(S.r,faces(S,S.live)).length;
      return true;
    }
    if (move==='next') {
      if (!S.bust) return false;
      pass(S,0); return true;
    }
    if (move==='bank') {
      if (!canBank(S)) return false;
      const sum=total(S);
      S.sets.push(value(S,S.pick)); S.points=sum;
      pass(S,sum); return true;
    }
    const m=move.hold;
    if (!Number.isInteger(m) || !S.roll || S.bust || m&~S.live || m && !value(S,m)) return false;
    S.pick=m; return true;
  }
  function winners(S) {
    const top=Math.max(...S.scores);
    return S.scores.map(x => x===top);
  }

   
  const known={};
  function throws(r) {
    if (known[r.key]) return known[r.key];
    const seen=new Map(), price=d => {
      const k=d.join('');
      if (!seen.has(k)) seen.set(k,worth(r,d));
      return seen.get(k);
    };
    const facts=[1,1,2,6,24,120,720], all=[null];
    for (let n=1;n<7;n++) {
      const list=[]; let bust=0;
      (function next(d,from) {
        if (d.length<n) { for (let v=from;v<7;v++) next(d.concat(v),v); return; }
        const c=[0,0,0,0,0,0,0];
        for (const v of d) c[v]++;
        const chance=facts[n]/c.reduce((a,x) => a*facts[x],1)/6**n, best=Array(n+1).fill(0);
        for (let m=1;m<1<<n;m++) best[count(m)]=Math.max(best[count(m)],price(d.filter((_,i) => m>>i&1)));
        const keep=[]; let top=0;
        for (let u=1;u<=n;u++) if (best[u]>top || u===n && best[u]) { keep.push(n-u||6,best[u]/UNIT); top=Math.max(top,best[u]); }
        if (keep.length) list.push(chance,keep); else bust+=chance;
      })([],1);
      all.push({list,bust});
    }
    return known[r.key]=all;
  }
   
 
  function plan(r,bank,lost) {
    const T=throws(r), K=bank.length-1, go=[null,...range(6).map(() => new Float64Array(K+1))];
    for (let t=K-1;t>=0;t--) for (let n=1;n<7;n++) {
      const {list,bust}=T[n];
      let sum=bust*lost;
      for (let i=0;i<list.length;i+=2) {
        const keep=list[i+1]; let best=-1;
        for (let j=0;j<keep.length;j+=2) {
          const at=t+keep[j+1], stop=at>=K ? bank[K] : bank[at];
          if (stop>best) best=stop;
          if (at<K && go[keep[j]][at]>best) best=go[keep[j]][at];
        }
        sum+=list[i]*best;
      }
      go[n][t]=sum;
    }
    return go;
  }
   
  function spread(r,first) {
    const T=throws(r), K=120, bank=range(K+1).map(t => first && t*UNIT<r.entry ? -1 : t), go=plan(r,bank,0);
    const at=[null,...range(6).map(() => new Float64Array(K+1))], end=new Float64Array(K+1);
    at[6][0]=1;
    for (let t=0;t<K;t++) for (let n=1;n<7;n++) {
      const p=at[n][t];
      if (p<1e-7) { end[0]+=p; continue; }
      const {list,bust}=T[n];
      end[0]+=p*bust;
      for (let i=0;i<list.length;i+=2) {
        const keep=list[i+1]; let best=-1, dice=0, to=0;
        for (let j=0;j<keep.length;j+=2) {
          const x=Math.min(K,t+keep[j+1]);
          if (bank[x]>best) { best=bank[x]; dice=0; to=x; }
          if (x<K && go[keep[j]][x]>best) { best=go[keep[j]][x]; dice=keep[j]; to=x; }
        }
        if (dice) at[dice][to]+=p*list[i]; else end[to]+=p*list[i];
      }
    }
    return end;
  }
   
  const tables={};
  function race(r) {
    if (tables[r.key]) return tables[r.key];
    const beat=new Float64Array(TOP+1);  
    for (let d=0;d<=100;d+=d<20 ? 1 : 4) {
      const p=plan(r,range(d+2).map(t => +(t>d)),0)[6][0];
      beat[d]=p;
      if (d>=24) for (let i=1;i<4;i++) beat[d-4+i]=beat[d-4]+(p-beat[d-4])*i/4;
    }
    const normal=spread(r,false), opening=spread(r,true), N=TOP, win=new Float64Array(N*N);
    const less=d => d<0 ? 1 : 1-beat[Math.min(TOP,d)];
    function sum(a,b) {
      const D=a ? normal : opening;
      let s=D[0];
      for (let x=1;x<D.length;x++) if (D[x]) s+=D[x]*(a+x>=N ? less(a+x-b) : 1-win[b*N+a+x]);
      return [s,D[0]];
    }
    for (let s=2*N-2;s>=0;s--) for (let a=Math.max(0,s-N+1);a<=s-a;a++) {
      const b=s-a, [x,f]=sum(a,b), [y,g]=sum(b,a);
       
      const w=(x-f*y)/(1-f*g);
      win[a*N+b]=w; win[b*N+a]=y-g*w;
    }
    return tables[r.key]={less,win:(a,b) => win[a*N+b]};
  }

   
   
  let latest={};
  function outlook(S) {
    const {r,scores,turn,last}=S, key=[r.key,turn,last,...scores].join();
    if (latest.key===key) return latest;
    const a=scores[turn]/UNIT, n=scores.length, T=race(r);
    const others=range(n).filter(p => p!==turn);
     
    const after=last==null ? others : range((last-turn+n)%n-1).map(k => (turn+1+k)%n);
    const top=Math.max(...others.map(p => scores[p]/UNIT)), K=last==null ? Math.min(100,TOP-a+20) : Math.max(60,top-a+20);
    function chance(mine) {
      if (last==null && mine<TOP) return others.reduce((w,p) => w*(1-T.win(scores[p]/UNIT,mine)),1);
      if (mine<top) return 0;
      return after.reduce((w,p) => w*T.less(mine-scores[p]/UNIT),mine===top ? .5 : 1);
    }
     
    const bank=range(K+1).map(t => a || t*UNIT>=r.entry ? chance(a+t) : -1);
    return latest={key,bank,go:plan(r,bank,chance(a)),K};
  }
   
  function ways(S) {
    const seen=new Set(), out=[];
    for (let m=S.live;m;m=(m-1)&S.live) {
      const p=value(S,m), n=count(m);
      if (!p || seen.has(n+':'+p)) continue;
      seen.add(n+':'+p); out.push({hold:m,p,left:6-count(S.out|m)||6});
    }
    return out;
  }
   
  function choose(S,level,random=Math.random) {
    if (!S.roll) return {go:'roll'};
     
    if (S.roll===1 || !S.mood) S.mood={gear:Levels.gear('farkle',level,random),bold:random()<.5};
    const {gear,bold}=S.mood, list=ways(S), mine=S.scores[S.turn];
    if (gear===3) {
      const {bank,go,K}=outlook(S);
      let best=-2, move;
      for (const w of list) {
        const t=Math.min(K,(S.points+w.p)/UNIT);
        if (bank[t]>=best && bank[t]>=0) { best=bank[t]; move={hold:w.hold,go:'bank'}; }
        if (t<K && go[w.left][t]>best+1e-9) { best=go[w.left][t]; move={hold:w.hold,go:'roll'}; }
      }
      return move;
    }
     
    const all=list.reduce((a,b) => b.p>a.p || b.p===a.p && b.left>a.left ? b : a), sum=S.points+all.p;
    const others=S.scores.filter((_,p) => p!==S.turn), chase=S.last!=null ? Math.max(...others)-mine+1 : 0;
    const need=Math.max(chase,mine ? 0 : S.r.entry);
    let enough;
    if (gear===2) enough=sum>=(all.left===6 ? 1500 : all.left>3 ? 600 : all.left===3 ? 350 : 200);
    else enough=sum>=(bold ? 1000 : 200);
    return {hold:all.hold,go:sum>=need && (enough || mine+sum>=TARGET) ? 'bank' : 'roll'};
  }
  return {TARGET,rules,worth,lines,tap,start,play,total,canRoll,canBank,winners,choose,faces,value,plan,throws,race,outlook};
})();
if (typeof module!=='undefined') module.exports=Farkle;
 
(() => {
  const $=id=>document.getElementById(id), cfg=JSON.parse($('cfg').textContent), T=cfg.t;
  const board=$('board'), KEY='solicards-farkle-'+Soli.edition;
  const read=(k,d)=>{ try { return JSON.parse(Soli.store.getItem(k))??d; } catch { return d; } };
  const write=(k,v)=>{ try { Soli.store.setItem(k,JSON.stringify(v)); } catch {} };
  const rules={...Object.fromEntries(cfg.options.map(o=>[o.id,o.def])),...read(KEY+'-rules',{})};
  const look={table:'green',back:'red',cards:'classic',...read('solicards-look',{})};
  const quiet=matchMedia('(prefers-reduced-motion: reduce)');
  const count=n=>n.toLocaleString(document.documentElement.lang);
  const say=(text,...values)=>values.reduce((s,v)=>s.replace('{}',v),text);
  let S=read(KEY)?.S, level=read(KEY+'-opt',2), timer, busy=false, next=null, keys;
  Soli.round?.(S?.roll || S?.turns?.[0]?.length);
  if (S?.dice?.length!==6 || !S.o || S.r?.key!==Farkle.rules(S.o).key) S=Farkle.start({...rules});  
  const seats=EndShow.boardSeats(T,()=>[T.you,...[1,2,3].map(p=>T.cpu+' '+p)],()=>{ render(); if (S.end) finish(); });
  const player=p=>Friends.active ? Friends.name(p) : seats.name(p,p ? T.cpu+(S.scores.length>2 ? ' '+p : '') : T.you);
   
  const own=()=>Friends.active ? Friends.local || S.turn===Friends.seat : !S.turn;
  const mine=()=>!S.end && !S.bust && (Friends.active ? Friends.mine : !S.turn);
   
  const heading=p=>!Friends.active ? (p && S.scores.length>2 ? seats.name(p,T.bot+' '+p) : player(p)) :
    !Friends.local && p===Friends.seat ? T.you :
    '<span>'+(S.scores.length>2 ? p+1 : player(p))+Friends.badge(p)+'</span>';
  const face=n=>['','5','19','159','1379','13579','134679'][n].split('').map(x=>'<i style="grid-area:'+(1+Math.floor((x-1)/3))+' / '+(1+(x-1)%3)+'"></i>').join('');
  board.innerHTML='<div class="cup"><div class="toss"><div class="tray"></div>'+
    S.dice.map((_,i)=>'<button class="die" data-d="'+i+'"></button>').join('')+
    '</div><p id="msg" role="status"></p><div class="throw"><button id="roll"></button><button id="bank"></button></div></div><div class="pad"></div>';
  $('scoreline').remove();
  const dice=[...board.querySelectorAll('.die')], pad=board.querySelector('.pad');
  const left=()=>[...'012345'].filter(i=>!((S.out|S.pick)>>i&1)).length || 6;

   
  function outcome({by,gain}) {
    const you=Friends.active ? by===Friends.seat && !Friends.local : !by, name=player(by);
    if (by===S.last) return you ? say(T.final,count(S.scores[by])) : say(T.finalBy,name,count(S.scores[by]));
    if (you) return gain ? say(T.youBank,count(gain)) : S.end ? T.youEmpty : '';
    return gain ? say(T.banks,name,count(gain)) : say(T.empty,name);
  }
  function message() {
    const {turn,scores,last,points,did}=S, me=own();
    if (busy) return '';
    if (S.bust) return me ? points ? say(T.bust,count(points)) : T.bust0 : points ? say(T.bustBy,player(turn),count(points)) : say(T.bustBy0,player(turn));
    if (S.end) return outcome(did);
    if (!S.roll) {
      if (me && last!=null) return say(T.lastTurn,player(last),count(scores[last]));
      return [did ? outcome(did) : '',me ? T.turn : ''].filter(Boolean).join(' ');
    }
    if (!S.pick) return me ? T.tap : say(T.rolls,player(turn));
    const now=Farkle.value(S,S.pick), sum=Farkle.total(S);
    if (!me) return say(T.keeps,player(turn),count(now));
    const ahead=last==null ? 0 : Math.max(...scores)-scores[turn]+50-sum;
    if (ahead>0) return say(T.behind,count(now),count(ahead));
    if (!scores[turn] && sum<S.r.entry) return say(T.enter,count(now),count(S.r.entry-sum));
    if ((S.out|S.pick)===63) return T.hot;
    return points ? say(T.more,count(now),count(sum)) : say(T.worth,count(now));
  }
  function sheet() {
    const {scores,turns,turn,end}=S, won=end && Farkle.winners(S);
    const line=(name,cells,cls='')=>'<div class="line '+cls+'"><span>'+name+'</span>'+cells.map(([v,c])=>'<b class="'+(c||'')+'">'+v+'</b>').join('')+'</div>';
    const here=p=>p===turn && !end ? 'current' : '';
    const rows=Math.max(1,...turns.map((t,p)=>t.length+(p===turn && !end)));
    let html=line(T.turnNo,scores.map((_,p)=>[heading(p),here(p)]),'heading')+'<div class="turns"><div>';
     
    const shown=+getComputedStyle(pad).getPropertyValue('--shown') || 5;
    for (let i=0;i<Math.max(rows,shown);i++) html+=line(i<rows ? i+1 : '',turns.map((t,p)=>
      i<t.length ? [t[i] ? count(t[i]) : T.nothing,here(p)+(i===t.length-1?' move-paper':'')+(t[i] ? '' : ' none')] :
       
      here(p) && i===t.length && S.roll && !busy ? [S.bust ? T.nothing : count(Farkle.total(S)),'current '+(S.bust ? 'none' : 'possible')] : ['',here(p)]));
    html+='</div></div>'+line(T.sum,scores.map((v,p)=>[count(v),won && won[p] ? 'decisive' : here(p)]),'foot');
    const prices={one:100,five:50,ones:S.r.ones,three:T.threes,four:1000,fives:2000,six:3000,straight:1500,pairs:1500,...(S.r.pair && {fourpair:1500}),triplets:2500};
    const on=S.roll && !end && !busy ? Farkle.lines(S.r,Farkle.faces(S,S.live)) : [];
    html+='<div class="prices">'+line(T.scoring,[],'sum')+Object.entries(prices).map(([k,v])=>line(T.prices[k],[[v.toFixed ? count(v) : v]],on.includes(k) ? 'on' : '')).join('')+'</div>';
    pad.style.setProperty('--players',scores.length);
    pad.innerHTML=html;
  }
  function render(rolling=false) {
    const {roll,live,pick,out}=S, free=mine() && !busy;
    const thrown=!roll && S.did && !Friends.active ? Computer.marks([S.turns,S.dice])[0] : 0;
    dice.forEach((b,i)=>{
      const bit=1<<i, kept=!!((out|pick)&bit), fits=!!roll && !busy && !!(live&bit) && Farkle.tap(S,i)!==undefined;
      b.disabled=!(free && fits);
      b.classList.toggle('out',!!(out&bit));
      b.classList.toggle('move-paper',!!(thrown&bit));
      b.classList.toggle('earlier',!!thrown && !(thrown&bit));
      b.classList.toggle('dull',!!roll && !busy && !kept && !fits);
      b.setAttribute('aria-pressed',kept); b.setAttribute('aria-label',T.die+' '+(i+1)+', '+S.dice[i]);
      b.innerHTML=face(S.dice[i]);
      if (rolling && live&bit && !quiet.matches) b.animate([{rotate:'-95deg',scale:'.84'},{rotate:'18deg',scale:'1.06'},{rotate:'0deg'}],240+i*14);
    });
    board.dataset.turn=free ? 'me' : '';
    Computer.free(!Friends.active && (free || !!S.end));
    const n=left();
    $('roll').disabled=!(free && Farkle.canRoll(S));
    $('roll').textContent=!roll ? T.roll : !pick ? T.rollMore : n===6 ? T.rollAll : n===1 ? T.rollOne : say(T.rollSome,n);
    $('bank').disabled=!(free && Farkle.canBank(S));
    $('bank').textContent=pick ? say(T.bank,count(Farkle.total(S))) : T.bank0;
    const text=message();
    if ($('msg').textContent!==text) $('msg').textContent=text;
    sheet();
    if (free && keys && (document.activeElement===document.body || document.activeElement?.disabled))
      ($('roll').disabled ? dice.find(b=>!b.disabled) : $('roll'))?.focus({preventScroll:true});
  }
  function finish() {
    document.querySelector('dialog[open]:not(#rulesBox)')?.close();
    const {scores}=S, won=Farkle.winners(S), draw=won.filter(Boolean).length>1;
    $('endh').textContent=!won[0] ? T.lost : draw ? T.draw : T.won;
    $('endb').innerHTML='<table>'+scores.map((v,p)=>'<tr><th>'+player(p)+'</th><td class="'+(won[p] ? 'got' : '')+'">'+count(v)+'</td></tr>').join('')+'</table>';
    $('end').querySelector('.fan')?.remove();
    $('endgo').textContent=T.again;
     
    EndShow.review(T,(draw ? T.draw+' · ' : '')+scores.map((v,p)=>(player(p)+(scores.length>2 ? ': ' : ' ')+count(v)).replaceAll(' ','\u00a0')).join(' · '),{won:won[0] && !draw});
    sheet();  
  }
   
  function computer() {
    if (S.bust) return move('next');
    if (!S.roll) return move('roll');
    const go=S.pick && next;
    next=null;
    if (go) return move(go);
    const a=Farkle.choose(S,level);
    Farkle.play(S,{hold:a.hold}); next=a.go;
    update();
  }
  function wait() {
    if (S.end) return;
     
    if (!S.turn) { if (S.bust) timer=setTimeout(()=>move('next'),Computer.delay(3000)); }
    else timer=Computer.schedule(computer,S.bust ? 2100 : !S.roll ? 1300 : S.pick ? 1100 : 850,S.roll>0 || S.turn>1);
  }
  function update(rolling=false) {
    clearTimeout(timer); write(KEY,{S});
    busy=rolling && !quiet.matches;
    render(rolling);
    if (S.end) finish();
    else if (busy) timer=setTimeout(()=>{ busy=false; render(); wait(); },320);
    else wait();
  }
  function move(a) {
    const thrown=S.live;
    if (Friends.active) {
      if (a==='roll') Friends.roll(S.pick);
      else if (a==='bank') Friends.play(S.pick);
      else if (Farkle.play(S,a)) render();  
      return;
    }
     
    const own=!S.turn && a==='bank';
    if (own) Computer.keep();
    if (!Farkle.play(S,a)) return own && Computer.drop();
    if (a==='bank' || a==='next') Computer.marks([S.turns,S.dice],[thrown]);
    if (S.bust && !S.turn) Computer.forget(true);
    if (a.hold!=null) { write(KEY,{S}); render(); }
    else update(a==='roll');
  }
  board.onclick=e=>{
    const b=e.target.closest('button');
    if (!b || b.disabled || busy || !mine()) return;
    keys=!e.detail;
    if (b.id==='roll') { if (!Friends.active) Soli.played(); move('roll'); }
    else if (b.id==='bank') { if (!Friends.active) Soli.moved?.(); move('bank'); }
    else { const hold=Farkle.tap(S,+b.dataset.d); if (hold!==undefined) move({hold}); }
  };
   
  const prepare=()=>{ if (level>2 && !Friends.active) setTimeout(()=>Farkle.race(S.r),400); };
  function fresh() {
    EndShow.reset(); Computer.reset(); Computer.forget();
    $('end').hidden=true; board.closest('.desk').inert=false;
    S=Farkle.start({...rules}); next=null;
    prepare(); update();
  }
  $('new').onclick=()=>{ if (S.end || !S.roll && !S.turns.some(t=>t.length)) fresh(); else Soli.confirmNew(T,fresh); };
  $('endgo').onclick=fresh;
  $('opt').value=level;
  $('opt').onchange=()=>{ level=+$('opt').value; write(KEY+'-opt',level); prepare(); };
  const panel=$('rulesBox');
  $('rules').onclick=()=>{
    panel.innerHTML='<h2>'+T.rules+'</h2>'+cfg.options.map(o=>
      '<label class="opt"><span>'+o.label+(o.note ? '<small>'+o.note+'</small>' : '')+'</span><select data-o="'+o.id+'">'+o.values.map((v,i)=>
        '<option value="'+v+'"'+(v===rules[o.id] ? ' selected' : '')+'>'+o.names[i]+'</option>').join('')+'</select></label>'
    ).join('')+'<p class="note">'+T.rulesNote+'</p><button class="done">'+T.done+'</button>';
    seats.edit(panel); panel.showModal();
  };
  panel.onchange=({target:b})=>{ if (!b.dataset.o) return; rules[b.dataset.o]=+b.value; write(KEY+'-rules',rules); };
  panel.onclick=e=>{ if (e.target===panel || e.target.closest('.done')) panel.close(); };
  const root=document.documentElement, sty=$('sty'), paint=()=>{ for (const k in look) root.dataset[k]=look[k]; }; paint();
  sty.innerHTML='<div data-row="table">'+['green','blue','wine','night'].map(x=>'<button type="button" class="sw sw-table" data-k="table" data-v="'+x+'" aria-label="'+T.styles.table+' · '+T.styles[x]+'"></button>').join('')+'</div>';
  sty.onclick=ev=>{ const b=ev.target.closest('button'); if (!b) { if (ev.target===sty) sty.close(); return; } look[b.dataset.k]=b.dataset.v; write('solicards-look',look); paint(); render(); };
  $('style').onclick=()=>sty.showModal();
  Computer.undo(()=>S,was=>{
    EndShow.reset(); $('end').hidden=true; board.closest('.desk').inert=false;
    S=was; next=null; update();
  });
  Friends.mount(Farkle,rules,(s,step)=>{
    clearTimeout(timer); busy=false;
    if (s) S=s;
    const thrown=!!(step?.roll && S.roll && !S.pick);
    render(thrown);
    return S.bust ? 3000 : thrown ? 1000 : step?.roll ? 700 : 1000;
  },({did})=>did ? did.gain ? '+'+count(did.gain) : T.nothing : '');
  Friends.solo(()=>{ prepare(); update(); });
})();
