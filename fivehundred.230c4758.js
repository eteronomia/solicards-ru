 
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
 
 
var FiveHundred = (() => {
  const JOKER = 52, MISERE = 25, OPEN = 26, NONE = 4;
   
  const strains = [0,2,3,1,NONE];
  const ladder = [0,1,2,3,4,5,6,7,8,9,MISERE,10,11,12,13,14,15,16,17,18,19,20,21,22,OPEN,23,24];
  const tricksOf = b => 6 + Math.floor(b/5);
  const strain = b => b >= MISERE ? NONE : strains[b%5];
  const value = b => b === MISERE ? 250 : b === OPEN ? 500 : 40 + 100*Math.floor(b/5) + 20*(b%5);
   
  const DECK = Array.from({length:52},(_,c)=>c).filter(c => c%13 === 0 || c%13 >= (c/13&1 ? 3 : 4)).concat(JOKER);

   
  const left = t => (t+2)%4*13+10, each = f => [0,1,2,3,NONE].map(t => Int8Array.from({length:53},(_,c) => f(t,c)));
  const suits = each((t,c) => c === JOKER ? t : t < NONE && c === left(t) ? t : c/13|0);
  const ranks = each((t,c) => c === JOKER ? 17 : t < NONE && c === t*13+10 ? 16 : t < NONE && c === left(t) ? 15 : c%13 || 13);
  const suit = (t,c) => suits[t][c], rank = (t,c) => ranks[t][c];
  function power(t,led,c) {
    if (c === JOKER) return 100;
    const s = suits[t][c];
    return s === t ? 50+ranks[t][c] : s === led ? ranks[t][c] : 0;
  }
  function best(t,led,trick) {
    let top = trick[0], x = power(t,led,top[1]);
    for (let i=1; i<trick.length; i++) { const y = power(t,led,trick[i][1]); if (y > x) { x = y; top = trick[i]; } }
    return top;
  }
   
  const order = t => [...DECK].filter(c => suit(t,c) === t).sort((a,b) => rank(t,b)-rank(t,a));

  function shuffled(rand) {
    const pack = DECK.slice();
    for (let i=pack.length-1; i>0; i--) { const j = Math.floor(rand()*(i+1)); [pack[i],pack[j]] = [pack[j],pack[i]]; }
    return pack;
  }
  function deal(s,rand) {
    const pack = shuffled(rand);
    let i = 0;
    Object.assign(s,{phase:'bid',turn:(s.dealer+1)%4,calls:[],passed:0,high:-1,maker:-1,trump:-1,out:-1,
      hand:[[],[],[],[]],kitty:[],trick:[],led:-1,named:0,voids:[0,0,0,0],history:[],tricks:[0,0],result:null});
     
    for (const n of [3,4,3]) {
      for (let k=1; k<5; k++) s.hand[(s.dealer+k)%4].push(...pack.slice(i,i+=n));
      s.kitty.push(pack[i++]);
    }
    return s;
  }
  function start(o,rand=Math.random) {
    return deal({g:'fivehundred',o:{misere:'seven',others:10,...o},dealer:Math.floor(rand()*4),score:[0,0],number:1,winner:-1},rand);
  }
  function next(s,rand=Math.random) {
    s.dealer = (s.dealer+1)%4;
    s.number++;
    return deal(s,rand);
  }

   
  const above = (high,b) => high < 0 || ladder.indexOf(b) > ladder.indexOf(high);
  function canBid(s,b) {
    if (!above(s.high,b)) return false;
    if (b < MISERE) return true;
    if (s.o.misere === 'none') return false;
    return b === OPEN || s.o.misere === 'any' || s.high >= 5;  
  }
  const bids = s => ladder.filter(b => canBid(s,b));
  function bid(s,b) {
    const p = s.turn;
    if (s.phase !== 'bid' || b >= 0 && !canBid(s,b)) throw Error('No such bid');
    s.calls.push([p,b]);
    if (b < 0) s.passed |= 1<<p;
    else { s.high = b; s.maker = p; }
    const still = [0,1,2,3].filter(q => !(s.passed>>q&1));
    if (!still.length) { s.phase = 'thrown'; return; }
    if (s.maker >= 0 && (still.length === 1 || !bids(s).length)) return take(s);
    do s.turn = (s.turn+1)%4; while (s.passed>>s.turn&1);
  }
  function take(s) {
    s.trump = strain(s.high);
    s.turn = s.maker;
    s.out = s.high >= MISERE ? (s.maker+2)%4 : -1;
    s.hand[s.maker].push(...s.kitty);
    s.phase = 'kitty';
  }
  function putAside(s,cards) {
    const h = s.hand[s.maker];
    if (s.phase !== 'kitty' || cards.length !== 3 || new Set(cards).size !== 3 || cards.some(c => !h.includes(c))) throw Error('Three cards');
    s.hand[s.maker] = h.filter(c => !cards.includes(c));
    s.kitty = cards.slice();
    s.phase = 'play';
  }

   
  const lone = s => s.high >= MISERE;
   
  const free = s => [0,1,2,3].filter(t => !(s.named>>t&1));
  function legal(s,p=s.turn) {
    const h = s.hand[p], t = s.trump;
    if (!s.trick.length) return t < NONE || h.length === 1 || !h.includes(JOKER) || s.named < 15 ? h.slice() : h.filter(c => c !== JOKER);
    const same = h.filter(c => suit(t,c) === s.led);
    if (same.length) return same;
    return lone(s) && h.includes(JOKER) ? [JOKER] : h.slice();
  }
  const played = [0,1,2,3].map(p => Array.from({length:53},(_,c) => [p,c]));
   
  function put(s,p,c,name) {
    const t = s.trump, h = s.hand[p];
    for (let i=h.indexOf(c)+1; i<h.length; i++) h[i-1] = h[i];
    h.length--;
    if (!s.trick.length) {
      s.led = suit(t,c) < NONE ? suit(t,c) : name ?? free(s)[0] ?? -1;
      if (s.led >= 0) s.named |= 1<<s.led;
    } else if (s.led >= 0 && suit(t,c) !== s.led) {
      s.voids[p] |= 1<<s.led;
      if (lone(s) && c !== JOKER) s.voids[p] |= 1<<NONE;
    }
    s.trick.push(played[p][c]);
    if (s.trick.length < (s.out < 0 ? 4 : 3)) {
      do s.turn = (s.turn+1)%4; while (s.turn === s.out);
      return -1;
    }
    const winner = best(t,s.led,s.trick)[0];
    s.tricks[winner&1]++;
    s.turn = winner;
    return winner;
  }
  function play(s,p,c,name) {
    if (s.phase !== 'play' || p !== s.turn || !legal(s,p).includes(c)) throw Error('Illegal play');
    if (name !== undefined && !free(s).includes(name)) throw Error('That suit has been led');
    const winner = put(s,p,c,name);
    if (winner < 0) return winner;
    s.history.push({trick:s.trick,winner,led:s.led});
    s.trick = []; s.led = -1;
    if (!s.hand[winner].length || lone(s) && winner === s.maker) settle(s);
    return winner;
  }
   
  function points(o,b,tricks,m) {
    const v = value(b);
    if (b >= MISERE) return tricks[m] ? [-v,0,false] : [v,0,true];
    const made = tricks[m] >= tricksOf(b);
    return [made ? tricks[m] === 10 ? Math.max(v,250) : v : -v, o.others*tricks[1-m], made];
  }
  function settle(s) {
    const m = s.maker&1, [mine,theirs,made] = points(s.o,s.high,s.tricks,m), pts = [0,0];
    pts[m] = mine; pts[1-m] = theirs;
    s.score[0] += pts[0]; s.score[1] += pts[1];
    s.result = {pts,made,slam:made && s.high < MISERE && s.tricks[m] === 10 && value(s.high) < 250};
     
    s.winner = made && s.score[m] >= 500 ? m : s.score[m] <= -500 ? 1-m : -1;
    s.phase = 'done';
  }

   
  function view(s,p=s.turn) {
    const open = s.high === OPEN && s.history.length > 0 && s.phase === 'play';
    return {p,o:s.o,phase:s.phase,dealer:s.dealer,turn:s.turn,calls:s.calls,passed:s.passed,high:s.high,maker:s.maker,trump:s.trump,out:s.out,
      trick:s.trick,led:s.led,named:s.named,voids:s.voids,history:s.history,tricks:s.tricks,score:s.score,
      hand:s.hand[p],counts:s.hand.map(h => h.length),
      aside:p === s.maker && s.phase === 'play' ? s.kitty : [],
      shown:open && p !== s.maker ? s.hand[s.maker] : []};
  }

   
   
  const over = Array.from({length:5},(_,t) => Array.from({length:53},(_,c) =>
    DECK.includes(c) ? DECK.filter(x => suit(t,x) === suit(t,c) && rank(t,x) > rank(t,c)) : []));
  const trumpsIn = Array.from({length:5},(_,t) => DECK.filter(c => suit(t,c) === t));
  const master = (g,h,c) => { for (const x of over[g.trump][c]) if (!g.seen[x] && !h.includes(x)) return false; return true; };
  const keep = (t,c) => (suit(t,c) === t ? 40 : 0) + rank(t,c);
  const least = (cards,f) => { let c = cards[0], x = f(c); for (const y of cards) { const z = f(y); if (z < x) { x = z; c = y; } } return c; };

   
  function quick(g,p) {
    const h = g.hand[p], t = g.trump;
    if (h.length === 1) return h[0];
    if (lone(g) || !g.trick.length) {
      const L = legal(g,p);
      return L.length === 1 ? L[0] : lone(g) ? dodge(g,p,L) : lead(g,p,L);
    }
    const now = best(t,g.led,g.trick), top = power(t,g.led,now[1]), seat = g.trick.length;
    const partner = (now[0]&1) === (p&1), has = h.some(c => suits[t][c] === g.led);
    let win = -1, cheap = 1e9, big = -1, most = -1, low = -1, little = 1e9;
    for (let i=0; i<h.length; i++) {
      const c = h[i];
      if (has && suits[t][c] !== g.led) continue;
      const x = power(t,g.led,c), k = keep(t,c);
      if (k < little) { little = k; low = c; }
      if (x > top && x < cheap) { cheap = x; win = c; }
      if (x > top && x > most) { most = x; big = c; }
    }
    if (win < 0) return low;
    if (partner && (seat === 3 || top >= 50 || master(g,h,now[1]))) return low;
    if (seat === 3 || cheap >= 50 && g.led !== t) return win;
    if (master(g,h,big)) return big;
    return seat === 1 ? low : big;
  }
  function lead(g,p,L) {
    const t = g.trump, h = g.hand[p], count = [0,0,0,0,0];
    for (const c of h) count[suit(t,c)]++;
    if (t < NONE && count[t] && (g.maker&1) === (p&1)) {
      let away = trumpsIn[t].length-count[t];
      for (const c of trumpsIn[t]) if (g.seen[c]) away--;
      if (away > 0 && count[t] >= (p === g.maker ? 2 : 3)) {
        let top = -1;
        for (const c of h) if (suits[t][c] === t && (top < 0 || ranks[t][c] > ranks[t][top])) top = c;
        if (master(g,h,top) || p === g.maker && count[t] > 4) return top;
      }
    }
     
    let sure = -1, few = 1e9, plain = -1, small = 1e9;
    for (const c of L) {
      const s = suits[t][c];
      if (s === t || c === JOKER) continue;
      const n = t < NONE ? count[s] : -count[s], x = ranks[t][c]-2*count[s];
      if (x < small) { small = x; plain = c; }
      if (n < few && master(g,h,c)) { few = n; sure = c; }
    }
    if (sure >= 0) return sure;
    if (plain >= 0) return plain;
    return least(L,c => master(g,h,c) ? 0 : rank(t,c));
  }
   
  function dodge(g,p,L) {
    const high = c => rank(NONE,c);
    if (!g.trick.length) return p === g.maker
      ? least(L,c => high(c)-over[NONE][c].filter(x => !g.seen[x] && !g.hand[p].includes(x)).length*.6)
      : least(L,c => high(c)+(g.voids[g.maker]>>suit(NONE,c)&1 ? 20 : 0));
    const now = best(NONE,g.led,g.trick), top = power(NONE,g.led,now[1]);
    const under = L.filter(c => power(NONE,g.led,c) < top);
    if (p === g.maker) return under.length ? least(under,c => -high(c)) : least(L,high);
    if (now[0] === g.maker) return under.length ? least(under,c => -high(c)) : least(L,high);
    if (g.trick.some(x => x[0] === g.maker)) return least(L,c => -high(c));
    return suit(NONE,L[0]) === g.led ? least(L,high) : least(L,c => -high(c));
  }
  const nameSuit = (g,p) => least(free(g),t => -g.hand[p].filter(c => c !== JOKER && suit(NONE,c) === t).length);

   
  function might(h,t) {
    const count = [0,0,0,0,0];
    let x = 0;
    for (const c of h) count[suit(t,c)]++;
    for (const c of h) {
      const s = suit(t,c), r = rank(t,c);
      if (t === NONE) x += c === JOKER ? 1.2 : r === 13 ? .95 : r === 12 && count[s] > 1 ? .55 : r === 11 && count[s] > 2 ? .25 : 0;
      else if (s === t) x += r > 14 ? 1 : r === 13 ? .85 : r === 12 ? .7 : r === 11 ? .55 : .4;
      else x += r === 13 ? .8 : r === 12 && count[s] > 1 ? .35 : 0;
    }
    for (let s=0; s<4; s++) {
      if (t === NONE) x += Math.max(0,count[s]-3)*.4;
      else if (s === t) x += Math.max(0,count[t]-4)*.4;
      else if (count[t] > 2) x += count[s] ? count[s] === 1 ? .25 : 0 : .5;
    }
    return x;
  }
   
  function spare(h,t,b) {
    let rest = h.slice();
    const away = [];
    while (away.length < 3) {
      const count = [0,0,0,0,0];
      for (const c of rest) count[suit(t,c)]++;
      const cost = c => {
        const s = suit(t,c), r = rank(t,c);
         
        if (b >= MISERE) return c === JOKER ? -99 : -r+3*rest.filter(x => suit(NONE,x) === s && x !== c && rank(NONE,x) < r).length;
        if (s === t) return 50+r;
        const guard = r === 13 ? 14 : r === 12 ? count[s] > 1 ? 8 : 4 : r === 11 && count[s] > 2 ? 3 : r*.1;
        return guard+(t === NONE ? count[s]*1.5 : count[s]*.9);
      };
      const c = least(rest,cost);
      away.push(c);
      rest = rest.filter(x => x !== c);
    }
    return away;
  }

   
  function imagine(v,rand) {
    const t = v.trump < 0 ? NONE : v.trump, seen = new Uint8Array(53), hidden = [];
    const mark = c => { seen[c] = 1; };
    v.hand.forEach(mark); v.aside.forEach(mark); v.shown.forEach(mark);
    for (const h of v.history) for (const x of h.trick) seen[x[1]] = 1;
    for (const x of v.trick) seen[x[1]] = 1;
    for (const c of DECK) if (!seen[c]) hidden.push(c);
    const room = v.counts.slice();
    room[v.p] = 0;
    if (v.shown.length) room[v.maker] = 0;
    const kitty = hidden.length-room[0]-room[1]-room[2]-room[3];
    const places = c => {
      let n = 0;
      for (let q=0; q<4; q++) if (room[q] && !(v.voids[q]>>suit(t,c)&1)) n++;
      return n;
    };
    let world;
    for (let tries=0; !world; tries++) {
      for (let i=hidden.length-1; i>0; i--) { const j = Math.floor(rand()*(i+1)); [hidden[i],hidden[j]] = [hidden[j],hidden[i]]; }
      const list = v.voids.some(Boolean) ? hidden.map(c => [places(c),c]).sort((a,b) => a[0]-b[0]).map(x => x[1]) : hidden;
      const hands = [[],[],[],[]], left = room.slice(), aside = [];
      let ok = true;
      for (const c of list) {
        const s = suit(t,c), can = q => left[q] && (tries > 15 || !(v.voids[q]>>s&1)) ? left[q] : 0;
         
        const away = kitty-aside.length && !(v.phase === 'play' && v.high < MISERE && (s === t || c%13 === 0)) ? kitty-aside.length : 0;
        const all = can(0)+can(1)+can(2)+can(3)+away;
        if (!all) {
          if (tries > 15 && aside.length < kitty) { aside.push(c); continue; }
          ok = false; break;
        }
        let k = Math.floor(rand()*all), q = 0;
        while (q < 4 && k >= can(q)) k -= can(q++);
        if (q < 4) { hands[q].push(c); left[q]--; } else aside.push(c);
      }
      if (ok) world = {hands,aside};
      else if (tries > 60) throw Error('No such deal');
    }
    world.hands[v.p] = v.hand.slice();
    if (v.shown.length) world.hands[v.maker] = v.shown.slice();
    return world;
  }
   
  function likely(v,rand) {
    const said = [];
    for (const [q,b] of v.calls) if (b >= 0 && q !== v.p) said[q] = b;
    if (!said.length || v.history.length > 5) return imagine(v,rand);
    let top, fit = -1e9;
    for (let i=0; i<3; i++) {
      const w = imagine(v,rand);
      let x = 0;
      said.forEach((b,q) => { if (!v.shown.length || q !== v.maker) x += b < MISERE ? might(w.hands[q],strain(b)) : -w.hands[q].reduce((n,c) => n+rank(NONE,c),0)/20; });
      if (x > fit) { fit = x; top = w; }
    }
    return top;
  }
  function table(v,hands) {
    const seen = new Uint8Array(53);
    for (const h of v.history) for (const x of h.trick) seen[x[1]] = 1;
    for (const x of v.trick) seen[x[1]] = 1;
    return {trump:v.trump,high:v.high,maker:v.maker,out:v.out,turn:v.turn,led:v.led,named:v.named,seen,
      trick:v.trick.slice(),tricks:v.tricks.slice(),voids:v.voids.slice(),hand:hands.map(h => h.slice())};
  }
  function finish(g) {
    for (;;) {
      const p = g.turn;
      if (!g.hand[p].length || lone(g) && g.tricks[g.maker&1]) return g;
      const c = quick(g,p);
      drop(g,p,c,c === JOKER && !g.trick.length && g.trump === NONE && g.named < 15 ? nameSuit(g,p) : undefined);
    }
  }
  function drop(g,p,c,name) {
    g.seen[c] = 1;
    if (put(g,p,c,name) >= 0) { g.trick.length = 0; g.led = -1; }
  }
   
  function worth(v,g,p) {
    const m = g.maker&1, [mine,theirs,made] = points(v.o,g.high,g.tricks,m);
    let x = mine-theirs;
    if (made && v.score[m]+mine >= 500) x += 400;
    else if (v.score[m]+mine <= -500) x -= 400;
    return m === (p&1) ? x : -x;
  }
   
  function search(v,rand,n) {
    const s = {...v,hand:[]};
    s.hand[v.p] = v.hand;
    const L = legal(s,v.p), seen = c => v.history.some(h => h.trick.some(x => x[1] === c)), t = v.trump, moves = [];
    for (const c of L) {
       
      const twin = L.some(d => d !== c && suit(t,d) === suit(t,c) && rank(t,d) < rank(t,c) &&
        over[t][d].every(x => rank(t,x) >= rank(t,c) || L.includes(x) || seen(x)));
      if (twin) continue;
      if (c === JOKER && t === NONE && !v.trick.length && v.named < 15) for (const name of free(v)) moves.push([c,name]);
      else moves.push([c]);
    }
    if (moves.length === 1) return moves[0];
    const sum = moves.map(() => 0);
    for (let i=0; i<n; i++) {
      const {hands} = likely(v,rand);
      moves.forEach(([c,name],k) => {
        const g = table(v,hands);
        drop(g,v.p,c,name);
        sum[k] += worth(v,finish(g),v.p);
      });
    }
    let k = 0;
    for (let i=1; i<moves.length; i++) if (sum[i] > sum[k]+.01 || Math.abs(sum[i]-sum[k]) <= .01 && keep(t,moves[i][0]) < keep(t,moves[k][0])) k = i;
    return moves[k];
  }
   
  function trial(v,world,p,b) {
    const t = strain(b), hands = world.hands.map(h => h.slice()), h = hands[p].concat(world.aside), away = spare(h,t,b);
    hands[p] = h.filter(c => !away.includes(c));
    const g = {trump:t,high:b,maker:p,out:b >= MISERE ? (p+2)%4 : -1,turn:p,led:-1,named:0,seen:new Uint8Array(53),trick:[],tricks:[0,0],voids:[0,0,0,0],hand:hands};
    return finish(g);
  }
   
  function weigh(v,rand,n) {
    const can = ladder.filter(b => canBid(v,b)), sum = {};
    let stay = 0;
    for (const b of can) sum[b] = 0;
    const known = strains.map(t => might(v.hand,t));
    const good = strains.map((t,i) => i).sort((a,b) => known[b]-known[a]).slice(0,4);
    const low = v.hand.reduce((x,c) => x+rank(NONE,c),0)/10 < 7.2;
    for (let i=0; i<n; i++) {
      const w = likely(v,rand);
      if (v.high >= 0) stay += worth(v,trial(v,w,v.maker,v.high),v.p);
      for (const d of good) {
        const first = can.find(b => b < MISERE && b%5 === d);
        if (first === undefined) continue;
        const g = trial(v,w,v.p,first);
        for (const b of can) if (b < MISERE && b%5 === d) { g.high = b; sum[b] += worth(v,g,v.p); }
      }
       
      if (low) for (const b of can) if (b >= MISERE) sum[b] += Math.min(worth(v,trial(v,w,v.p,b),v.p),worth(v,trial(v,likely(v,rand),v.p,b),v.p));
    }
    let top = -1, x = stay/n+(v.high >= 0 ? 20 : 12);
    for (const b of can) if ((b >= MISERE ? low : good.includes(b%5)) && sum[b]/n > x) { x = sum[b]/n; top = b; }
    return top;
  }
  function chooseBid(v,level,rand=Math.random) {
    const gear = Levels.gear('fivehundred',level,rand);
    if (gear === 3) return weigh(v,rand,28);
    const ours = v.high >= 0 && (v.maker&1) === (v.p&1);
    let top = -1;
    strains.forEach((t,d) => {
      let x = might(v.hand,t)+(t === NONE ? 1.9 : 2.3);
      if (ours && v.high < MISERE && strain(v.high) === t) x += .7;
      if (gear === 1) x += (rand()-.45)*2.6;
      const b = Math.min(10,Math.floor(x+.2))*5-30+d;
      if (b >= 0 && canBid(v,b) && (top < 0 || value(b) > value(top))) top = b;
    });
    if (gear === 2 && ours && top >= 0 && value(top) < value(v.high)+80) return -1;
    if (gear === 2 && top < 0 && canBid(v,MISERE) && v.high >= 5 && v.hand.every(c => c !== JOKER) && v.hand.reduce((x,c) => x+rank(NONE,c),0) < 52) return MISERE;
    return top;
  }
  function chooseAside(v,level,rand=Math.random) {
    const gear = Levels.gear('fivehundred',level,rand), away = spare(v.hand,v.trump,v.high);
    if (gear < 3) return away;
     
    const six = [], tries = [];
    let rest = v.hand.slice();
    six.push(...away); rest = rest.filter(c => !six.includes(c));
    six.push(...spare(rest,v.trump,v.high));
    for (let a=0; a<4; a++) for (let b=a+1; b<5; b++) for (let c=b+1; c<6; c++) tries.push([six[a],six[b],six[c]]);
    const sum = tries.map(() => 0), u = {...v,counts:v.counts.map((n,p) => p === v.p ? 13 : n),aside:[]};
    for (let i=0; i<12; i++) {
      const w = likely(u,rand);
      tries.forEach((out,k) => {
        const hands = w.hands.map(h => h.slice());
        hands[v.p] = v.hand.filter(c => !out.includes(c));
        sum[k] += worth(v,finish(table({...v,turn:v.p,trick:[],led:-1,named:0,history:[],tricks:[0,0]},hands)),v.p);
      });
    }
    let k = 0;
    for (let i=1; i<tries.length; i++) if (sum[i] > sum[k]+30) k = i;
    return tries[k];
  }
   
  function choosePlay(v,level,rand=Math.random) {
    const gear = Levels.gear('fivehundred',level,rand);
    if (gear === 3) return search(v,rand,30);
    const hands = [[],[],[],[]];
    hands[v.p] = v.hand;
    const g = table(v,hands), L = legal(g,v.p);
    const c = gear === 1 && rand() < .6 ? L[Math.floor(rand()*L.length)] : quick(g,v.p);
    return c === JOKER && v.trump === NONE && !v.trick.length && v.named < 15 ? [c,nameSuit(g,v.p)] : [c];
  }
   
  function act(s,level,rand=Math.random) {
    const v = view(s);
    if (s.phase === 'bid') { const b = chooseBid(v,level,rand); bid(s,b); return b; }
    if (s.phase === 'kitty') return putAside(s,chooseAside(v,level,rand));
    const [c,name] = choosePlay(v,level,rand);
    return play(s,s.turn,c,name);
  }
  return {JOKER,MISERE,OPEN,NONE,DECK,strains,ladder,tricksOf,strain,value,suit,rank,best,order,start,next,deal,canBid,bids,bid,putAside,
    legal,free,play,points,settle,view,imagine,might,chooseBid,chooseAside,choosePlay,act};
})();
if (typeof module === 'object') module.exports = FiveHundred;
 
 
 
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
  const $ = id => document.getElementById(id), cfg = JSON.parse($('cfg').textContent), T = cfg.t;
  const irish = cfg.game === 'twentyfive', R = irish ? TwentyFive : FiveHundred, JOKER = 52;
  const pack = deckView(cfg), board = $('board'), level = $('opt'), rules = $('rulesBox'), style = $('sty');
  const signs = pack.symbols, NAMES = ['A',2,3,4,5,6,7,8,9,10,'J','Q','K'];
  const seats = CardReview.seats(cfg,4,() => s && render(),!irish), names = seats.names;
  const esc = x => String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
  const fill = (text,...a) => a.reduce((t,x) => t.replace('{}',x),text);
  const name = p => '<bdi>'+esc(names[p])+'</bdi>';
  const mini = c => c === JOKER ? CardReview.joker(T.joker) : CardReview.mini(c%13,c/13|0,esc(label(c)));
  const label = c => c === JOKER ? T.joker : pack.label(c%13,c/13|0);
  const sign = t => `<span class="${t&1 ? 'r' : ''}" role="img" aria-label="${esc(pack.suit(t))}">${signs[t]}</span>`;
  const short = c => c === JOKER ? T.joker : NAMES[c%13]+sign(c/13|0);
  const minus = n => String(n).replace('-','−');
  const tricks = n => n === 1 ? T.oneTrick : fill(T.tricks,n);
  const plain = html => { const e = document.createElement('i'); e.innerHTML = html; return e.textContent; };

  const key = 'solicards-'+cfg.game;
  const read = k => { try { return JSON.parse(Soli.store.getItem(k)); } catch { return null; } };
  const write = (k,x) => { try { Soli.store.setItem(k,JSON.stringify(x)); } catch {} };
  const day = new URLSearchParams(location.search).has('daily') ? Soli.dealDate() : '', save = key+(day ? '-daily' : '');
  let s = read(save), timer, collect = null, notice = '', picks = [], calling = false, arrived = Soli.arrivals(), geo = {};
  Soli.round?.(s?.started);
  const daily = Soli.challenge(T,null,() => ({started:!!s?.started,resume:day && read(key) ? () => location.assign(location.pathname) : null}));
   
  function source(n) {
    if (!day) return Math.random;
    let seed = Date.parse(day)/86400000+n*65537;
    return () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  }
  const chosen = () => Object.fromEntries(cfg.options.map(o => [o.id,day ? o.def : read(key+'-options')?.[o.id] ?? o.def]));

   
  const cards = [], tags = [];
  for (let c=0; c<(irish ? 52 : 53); c++) {
    if (!irish && !R.DECK.includes(c)) continue;
    const e = document.createElement('div'), r = c%13;
    e.className = 'card'+(c === JOKER ? ' joker' : (c/13&1 ? ' red' : '')+(r > 9 ? ' pic' : ''));
    e.dataset.card = c;
    e.innerHTML = c === JOKER ? '<i class="face"></i><i class="back"></i>'
      : `<i class="face" style="--s:${c/13|0};--r:${r}"><b></b><u></u><em></em></i><i class="back"></i>`;
    if (c !== JOKER) pack.face(e,NAMES[r],signs[c/13|0]);
    board.append(e);
    cards[c] = e;
  }
  for (let p=0; p<5; p++) { const e = document.createElement('div'); e.className = 'tag'; board.append(e); tags.push(e); }
  const info = document.createElement('div');
  info.className = 'fh-info';
  info.innerHTML = '<p role="status"></p><p></p><p></p>';
  const [say,contract,ranking] = info.children;
  const sheet = document.createElement('div');
  sheet.className = 'pick';
  sheet.hidden = true;
  const done = document.createElement('button');
  done.type = 'button'; done.className = 'act'; done.hidden = true;
  board.append(info,sheet,done);

   
  const mine = () => !collect && s.turn === 0 && !['done','thrown'].includes(s.phase);
  function fresh() {
    EndShow.reset(); Computer.reset(); Computer.forget();
    arrived = Soli.arrivals(); collect = null; picks = []; calling = false; notice = '';
    s = R.start(chosen(),source(0));
    s.day = day;
    people();
    advance();
  }
  const people = () => seats.resize(irish ? s.n : 4,!irish || s.o.game === 45);
  function later(ms,f) {
    function step() {
      if (rules.open || style.open || document.hidden) { timer = setTimeout(step,300); return; }
      f();
    }
    timer = setTimeout(step,Computer.delay(ms));
  }
  function advance() {
    clearTimeout(timer);
    write(save,s);
    render();
    if (s.phase === 'done') return later(700,finish);
    if (collect) return later(1300,() => { collect = null; advance(); });
    if (s.phase === 'thrown') return later(1700,() => { Computer.forget(); R.next(s,source(s.number)); arrived = Soli.arrivals(); advance(); });
    if (mine()) return;
    later({bid:950,kitty:1500,rob:900,give:900}[s.phase] || (s.trick.length ? 720 : 860),() => { Computer.begin(true); act(); });
  }
  function act() {
    const p = s.turn, tricks = s.history.length, phase = s.phase;
    notice = '';
    R.act(s,Number(level.value));
    if (s.phase === 'give') { R.act(s,3); notice = fill(T.robs,name(p),short(s.up)); }
    if (phase === 'kitty') notice = fill(T.exchanged,name(p));
    after(tricks);
  }
  function after(tricks) {
    if (s.history.length > tricks) { collect = s.history.at(-1); notice = ''; }
    advance();
  }
  function my(f) {
    const tricks = s.history.length;
    s.started = true; notice = '';
    Soli.played();
    f();
    after(tricks);
  }
  function put(c,suit) {
    calling = false;
    my(() => R.play(s,0,c,suit));
  }

   
  const bidText = b => b < 0 ? T.pass : b === R.MISERE ? T.misere : b === R.OPEN ? T.open : R.tricksOf(b)+(R.strain(b) === R.NONE ? T.nt : sign(R.strain(b)));
  const called = b => b < R.MISERE ? bidText(b) : bidText(b).toLowerCase();
   
  function sorted() {
    const t = s.trump, all = s.hand[0].concat([...s.history.map(h => h.trick),s.trick].flat().filter(x => x[0] === 0).map(x => x[1]));
    const suit = c => c === JOKER && !(t >= 0 && t < 4) ? -1 : t >= 0 ? R.suit(t,c) : c/13|0;
    const rank = c => t >= 0 ? R.rank(t,c) : c === JOKER ? 99 : c%13 || 13;
    const here = [...new Set(all.map(suit))].filter(x => x >= 0).sort();
    let order = here, least = 9;
    const mix = (line,rest) => {
      if (!rest.length) {
        const same = line.reduce((n,x,i) => n+(i && (x^line[i-1])%2 === 0),0);
        if (same < least) { least = same; order = line; }
      }
      for (const x of rest) mix([...line,x],rest.filter(y => y !== x));
    };
    if (t >= 0 && t < 4 && here.includes(t)) mix([t],here.filter(x => x !== t)); else mix([],here);
    return s.hand[0].slice().sort((a,b) => order.indexOf(suit(a))-order.indexOf(suit(b)) || rank(b)-rank(a));
  }
  const seatsOf = () => irish ? s.n : 4;
  const places = () => ({2:['me','top'],3:['me','left','right'],4:['me','left','top','right'],5:['me','left','nw','ne','right']})[seatsOf()];

  function measure() {
    const W = board.clientWidth, flat = Soli.sideways(), top = board.getBoundingClientRect().top+scrollY;
    const ratio = pack.pack.ratio, tight = W < 700 && !flat;
     
    let H = Math.min(700,Math.max(flat ? 270 : irish ? 418 : 440,Soli.height()-top-(flat ? 30 : 47)));
    const cw = Math.floor(Math.min(116,W*(tight ? .187 : .13),(H-(flat ? 30 : 128))/(ratio*(flat ? 3 : 3.24)))), ch = Math.round(cw*ratio);
     
    if (!irish && innerWidth < 390) H = Math.max(H, Math.ceil(1.4*ch)+365);
    board.style.height = H+'px';
    board.style.setProperty('--cw',cw+'px');
    board.style.setProperty('--ch',ch+'px');
    pack.layout(cw,cw < 84);
    geo = {W,H,cw,ch,flat,tight,cx:W/2,peek:tight ? 19 : flat ? 26 : Math.round(ch*.4)};
  }
  function render() {
    measure();
    const {W,H,cw,ch,flat,tight,cx,peek} = geo, place = places(), n = place.length, pos = new Map();
    const set = (c,x,y,up,z,rot) => pos.set(c,{x,y,up,z,rot});
    const over = place.includes('top') || n === 5, handY = H-ch-5;
    const upper = irish && [3,5].includes(n) ? ch+10 : over ? ch*.4+(flat ? 24 : 42) : 10;
    const open = !irish && s.high === R.OPEN && (s.phase === 'play' && s.history.length > 0 || s.phase === 'done');
    const above = open && s.maker === 2 && !flat, lower = handY-(flat ? 6 : irish ? 48 : 68);
    const cy = (above ? ch+38+lower : upper+lower)/2+(above ? ch*.27 : flat ? 0 : -4);
     
    const corner = irish && [2,4].includes(n), side = cy+(corner && tight ? Math.max(0,ch*1.5+64-cy) : 0);
     
    const away = {me:[cx-cw/2,H+96],left:[-cw*1.6,cy],top:[cx-cw/2,-ch*1.5],nw:[W*.25,-ch*1.5],ne:[W*.7,-ch*1.5],right:[W+cw*.6,cy]};
     
    const at = flat ? n === 5
      ? {me:[-.5,-.34],left:[-2.75,-.5],nw:[-1.62,-.68],ne:[.62,-.68],right:[1.75,-.5]}
      : {me:[-1.05,-.32],left:[-2.2,-.5],top:[.05,-.7],right:[1.2,-.5]}
      : n === 5 ? {me:[-.5,0],left:[-1.75,-.36],nw:[-1.06,-1.03],ne:[.06,-1.03],right:[.75,-.36]}
      : {me:[-.5,0],left:[-1.6,-.5],top:[-.5,-1.04],right:[.6,-.5]};

    const own = sorted(), room = W-(flat ? 2*peek+70 : 8), step = Math.min(cw+5,(room-cw)/Math.max(own.length-1,1));
    const x0 = cx-(step*(own.length-1)+cw)/2;
    own.forEach((c,i) => set(c,x0+i*step,handY-(picks.includes(c) ? 15 : 0),true,100+i));
    for (let p=1; p<n; p++) {
      const h = s.hand[p], where = place[p], k = h.length;
      if (!irish && p === s.out && s.phase !== 'bid') { h.forEach(c => set(c,...away[where],false,1)); continue; }
      const shown = open && p === s.maker;
      const list = shown ? h.slice().sort((a,b) => R.suit(4,a)-R.suit(4,b) || R.rank(4,b)-R.rank(4,a)) : h;
      list.forEach((c,i) => {
        const m = i-(k-1)/2;
        if (where === 'left' || where === 'right') {
          const l = where === 'left';
           
          const tall = lower-(flat ? 30 : 36);
          if (shown) return set(c,l ? 4 : W-cw-4,(flat ? side : 30+tall/2)+m*Math.min(31,(tall-ch)/Math.max(k-1,1))-ch/2,true,20+i);
          set(c,(l ? peek-ch/2 : W-peek+ch/2)-cw/2,side+m*Math.min(cw*.2,120/k)-ch/2,false,20+i,true);
        } else {
          const mid = where === 'nw' ? W*(tight ? .2 : .3) : where === 'ne' ? W*(tight ? .8 : .7) : cx;
          if (shown) return set(c,mid+m*Math.min(cw*.56,(W-cw-8)/Math.max(k-1,1))-cw/2,3,true,20+i);
          set(c,mid+m*Math.min(cw*.26,(tight && n === 5 ? 36 : 150)/k)-cw/2,ch*.4-ch,false,20+i);
        }
      });
    }
     
    if (irish) {
      const used = new Set([...s.hand.flat(),...s.history.flatMap(h => h.trick.map(x => x[1])),...s.trick.map(x => x[1])]);
      const [ux,uy] = corner ? [W-cw-(flat ? 60 : 7),flat ? 4 : 7] : [cx-cw/2,5];
      if (!used.has(s.up) && s.given !== s.up) set(s.up,ux,uy,true,15);
      const pile = cards.findIndex((e,c) => !used.has(c) && c !== s.up && c !== s.given);
      set(pile,ux-3,uy-3,false,14);
      if (s.given >= 0) set(s.given,...away[place[s.robbed]],false,1);
    } else if (['bid','thrown'].includes(s.phase)) s.kitty.forEach((c,i) => set(c,cx-cw/2+(i-1)*cw*.3,cy-ch/2,false,30+i));
    else if (s.phase !== 'kitty') s.kitty.forEach(c => set(c,...away[place[s.maker]],false,1));

    const trick = collect ? collect.trick : s.trick;
    const lay = ([p,c],i) => set(c,cx+at[place[p]][0]*cw,cy+at[place[p]][1]*ch,true,400+i);
    s.history.forEach(h => { if (h !== collect) h.trick.forEach(x => set(x[1],...away[place[h.winner]],true,1)); });
    trick.forEach(lay);
    const lead = trick.length ? collect ? collect.led : s.led : -1, best = trick.length ? R.best(s.trump,lead,trick)[1] : -1;

    const legal = mine() && s.phase === 'play' ? R.legal(s) : null, news = arrived(s.hand[0]);
    Soli.faces(own.map(c => [cards[c],pos.get(c).x,0]),cw,ch);
    cards.forEach((e,c) => {
      const v = pos.get(c);
      e.style.visibility = v ? '' : 'hidden';
      if (!v) return;
      e.style.transform = `translate(${v.x}px,${v.y}px)${v.rot ? ' rotate(90deg)' : ''}`;
      e.style.zIndex = v.z;
      if (!s.hand[0].includes(c)) Soli.faces([[e,0,0]],cw,ch);
      const hand = s.hand[0].includes(c), live = hand && mine() && (legal ? legal.includes(c) : s.phase === 'kitty' || s.phase === 'give' && c !== s.up);
      e.classList.toggle('up',v.up);
      e.classList.toggle('mine',live);
      e.classList.toggle('no',hand && (legal ? !live : s.out === 0 || s.phase === 'give' && c === s.up && mine()));
      e.classList.toggle('sel',picks.includes(c));
      e.classList.toggle('ahead',c === best);
      e.classList.toggle('closing',!!(s.result && collect) && c === best);
      e.classList.toggle('drawn',hand && news.has(c));
      e.classList.remove('hint');
      if (v.up && v.z > 1) { e.setAttribute('role',hand ? 'button' : 'img'); e.setAttribute('aria-label',label(c)); e.removeAttribute('aria-hidden'); }
      else { e.removeAttribute('role'); e.removeAttribute('aria-label'); e.setAttribute('aria-hidden','true'); }
      if (hand && live) e.tabIndex = 0; else e.removeAttribute('tabindex');
      if (hand && s.phase === 'kitty') e.setAttribute('aria-pressed',picks.includes(c)); else e.removeAttribute('aria-pressed');
    });
    board.classList.toggle('fh-offer', !irish && (flat || innerWidth < 390) && mine() && s.phase === 'bid');
    people2(place,side,open,corner);
    words(trick,lead);
    question();
     
    info.style.top = flat ? '' : handY-(s.phase === 'kitty' ? 21 : 7)+'px';
    info.style.marginBottom = flat && s.phase === 'kitty' ? '10px' : '';  
    board.dataset.phase = s.phase;
    board.classList.toggle('flat',flat);
     
    board.classList.toggle('fh-right',open && place[s.maker] === 'left');
    board.classList.toggle('fh-five',n === 5);
    board.dataset.turn = s.phase === 'done' ? 'end' : mine() ? 'me' : 'cpu';
    Computer.free(mine() || s.phase === 'done',mine());
    const past = s.phase === 'play' && s.history.at(-1);
    Computer.review(past ? () => CardReview.last(past.trick,past.winner,names.map(esc),mini) : null);
    scores();
  }
  function people2(place,cy,open,corner) {
    const {W,cw,ch,cx,peek,tight,flat} = geo;
    tags.forEach((e,p) => {
      const where = place[p], auction = !irish && ['bid','thrown'].includes(s.phase);
      const call = auction && s.calls.findLast(x => x[0] === p);
      e.hidden = !where || !p && !(call && !mine());
      if (e.hidden) return;
      const note = call ? `<strong>${bidText(call[1])}</strong>`
        : !irish && p === s.out && s.phase !== 'bid' ? T.out
        : p === s.dealer && (irish ? !s.history.length : auction) ? T.dealer : '';
      e.innerHTML = name(p)+(irish && s.o.game === 25 ? ' · <b>'+s.score[p]+'</b>' : '')+(note ? `<small>${note}</small>` : '');
      e.classList.toggle('on',s.turn === p && !collect && !['done','thrown'].includes(s.phase));
      const half = e.offsetWidth/2, tall = e.offsetHeight/2, shown = open && p === s.maker;
      let x = cx, y = 0;
      if (where === 'me') { y = geo.H-ch-14-tall; if (flat && !irish) x = cx+cw*.8+10+half; }  
      else if (where === 'left' || where === 'right') {
        const edge = (shown ? cw+4 : peek)+8+half;
        x = where === 'left' ? edge : W-edge;
        y = tight ? cy-ch*.5-9-tall : flat ? cy-ch*.5 : cy;
        if (irish && corner && tight && innerWidth < 390) {
           
          x = where === 'left' ? 8+half : W-8-half;
          y = cy-cw*.9-8-tall;
        }
        if (flat && corner && where === 'right') y = Math.max(y,ch+10+tall);
        if (shown && tight) { x = where === 'left' ? 6+half : W-6-half; y = 14; }
      } else {
        x = where === 'nw' ? W*(tight ? .2 : .3) : where === 'ne' ? W*(tight ? .8 : .7) : cx;
        y = shown ? ch+8+tall : ch*.4+5+tall;
        const k = s.hand[p].length, wide = (Math.min(cw*(shown ? .56 : .26),shown ? 99 : 150/k)*(k-1)+cw)/2;
        if (flat && where === 'top') { x = cx+wide+10+half; y = 4+tall; }
      }
      if (board.classList.contains('fh-offer')) {
         
        y = (flat ? 7 : ch*.4+8)+tall;
        if (where === 'left') x = half+8;
        if (where === 'right') x = W-half-8;
      }
      e.style.left = Math.round(x)+'px';
      e.style.top = Math.round(y)+'px';
    });
  }
   
  function words(trick,lead) {
    const t = s.trump, suited = t >= 0 && t < 4, top = suited ? R.order(t) : [];
    let text = notice;
    if (s.phase === 'thrown') text = T.allPassed;
    else if (collect) text = collect.winner ? fill(T.takes,name(collect.winner)) : T.yours;
    else if (s.phase === 'kitty') text = s.turn ? fill(T.takesKitty,name(s.turn)) : T.putAside;
    else if (s.phase === 'give' && !s.turn) text = T.give;
    else if (s.out === 0 && s.phase === 'play') text = T.sitOut;
    else if (mine() && s.phase === 'play') text = prompt(trick,lead);
    say.innerHTML = text;
    contract.hidden = irish;
    contract.innerHTML = irish || s.high < 0 || ['bid','done'].includes(s.phase) ? '' : fill(T.bidBy,name(s.maker),called(s.high))+
      (s.phase === 'kitty' ? '' : ' · '+(s.high >= R.MISERE ? T.none : fill(T.soFar,tricks(s.tricks[s.maker&1]))));
    ranking.innerHTML = ['bid','thrown','done'].includes(s.phase) ? '' : suited
      ? `${T.trumps} ${irish ? sign(t)+' ' : ''}<span dir="ltr">${(irish ? top : top.slice(0,7)).map(c => c === JOKER || (c/13|0) !== t ? short(c) : NAMES[c%13]).join(' ')}${irish ? '' : ' …'}</span>` : T.noTrumps;
  }
  function prompt(trick,lead) {
    if (!trick.length) return T.lead;
    const h = s.hand[0], t = s.trump, has = lead >= 0 && h.some(c => R.suit(t,c) === lead), all = R.legal(s).length === h.length;
    if (!irish) return has ? fill(T.follow,sign(lead)) : T.free;
    if (lead !== t) return has ? fill(T.followOr,sign(lead)) : T.free;
    if (has && !all) return T.playTrump;
    const kept = has ? h.filter(c => R.suit(t,c) === t && R.rank(t,c) > 27 && R.rank(t,c) > R.rank(t,trick[0][1])) : [];
    return !has ? T.free : kept.length === h.filter(c => R.suit(t,c) === t).length ? fill(T.mayKeep,kept.map(short).join(', ')) : T.playTrump;
  }
   
  function question() {
    const {H,ch,cx,flat} = geo;
    let html = '', kind = '';
    if (mine() && s.phase === 'bid') {
      kind = 'fh-bids';
      const can = R.bids(s), first = Math.floor((can.find(b => b < R.MISERE) ?? 25)/5)*5;
      const calls = s.calls.slice(-3).map(([p,b]) => `<span>${name(p)} <b>${bidText(b)}</b></span>`).join(' ');
      html = `<p>${T.yourBid}</p>${calls ? `<p class="fh-calls">${calls}</p>` : ''}<div class="fh-grid">`+Array.from({length:25-first},(_,i) => first+i).map(b =>
        `<button type="button" data-bid="${b}" ${can.includes(b) ? '' : 'disabled'}><b>${bidText(b)}</b><small>${R.value(b)}</small></button>`).join('')+
        [R.MISERE,R.OPEN].filter(() => s.o.misere !== 'none').map(b =>
          `<button type="button" class="fh-wide" data-bid="${b}" ${can.includes(b) ? '' : 'disabled'}><b>${bidText(b)}</b><small>${R.value(b)}</small></button>`).join('')+
        `<button type="button" class="fh-wide fh-pass${s.o.misere === 'none' ? ' fh-all' : ''}" data-bid="-1"><b>${T.pass}</b></button></div>`;
    } else if (calling) {
      kind = 'fh-suits';
      html = `<p>${T.nameSuit}</p>`+R.free(s).map(t => `<button type="button" data-suit="${t}" aria-label="${esc(pack.suit(t))}">${sign(t)}</button>`).join('');
    } else if (mine() && s.phase === 'rob') {
      kind = 'fh-rob';
      html = `<p>${fill(s.up%13 ? T.robAce : T.robDealer,short(s.up))}</p><button type="button" data-rob="1">${T.rob}</button><button type="button" class="no" data-rob="">${T.leave}</button>`;
    }
    sheet.hidden = !html;
    if (sheet.dataset.html !== html) { sheet.innerHTML = html; sheet.dataset.html = html; }
    sheet.className = 'pick '+kind;
    info.hidden = !!html;
    if (html) {
      const free = H-ch-12, top = kind !== 'fh-bids' ? 6 : flat ? 32 : ch*.4+44;
      sheet.style.left = cx+'px';
      const low = free-sheet.offsetHeight, y = kind === 'fh-bids' ? Math.max(top,(top+low)/2) : low;
      sheet.style.top = Math.round(Math.max(4,Math.min(low,y)))+'px';
    }
    done.hidden = !(mine() && s.phase === 'kitty');
    if (!done.hidden) {
      done.textContent = T.aside;
      done.disabled = picks.length !== 3;
      done.style.left = cx+'px';
      done.style.top = Math.round(H-ch-(flat ? 60 : 122))+'px';
    }
  }
  function scores() {
    const line = $('scoreline'), cell = (a,b) => `<span>${a} <b>${b}</b></span>`;
    line.innerHTML = irish
      ? (s.o.game === 45 ? cell(T.us,s.score[0])+cell(T.them,s.score[1]) : cell(name(0),s.score[0]))+cell(T.target,s.o.game)
      : cell(T.us,minus(s.score[0]))+cell(T.them,minus(s.score[1]))+cell(T.target,500);
  }

   
  function finish() {
    const over = s.winner >= 0, r = s.result;
    let line, won, why = '', named = 1;
    if (irish) {
      const pairs = s.o.game === 45;
      won = over ? s.winner === 0 : r.pts[0] >= Math.max(...r.pts);
      line = why = over ? pairs ? fill(s.winner ? T.teamLost : T.teamWin,s.score[s.winner]) : s.winner ? fill(T.theyWin,name(s.winner),s.score[s.winner]) : fill(T.youWin,s.score[0])
        : '';
      if (!over) [line,named] = HandEnd.rank(pairs ? [T.us,T.them] : names,r.pts);
    } else {
      const m = s.maker&1, took = s.tricks[m];
      won = over ? s.winner === 0 : r.pts[0] > r.pts[1];
      why = fill(s.high >= R.MISERE ? r.made ? T.misereMade : T.misereLost : r.made ? T.made : T.failed,name(s.maker),called(s.high),tricks(took));
      [line,named] = HandEnd.rank([T.us,T.them],r.pts);  
       
      const down = s.score.findIndex(x => x <= -500);
      if (over && down >= 0) why += ' '+fill(down ? T.theirDoor : T.ourDoor,-s.score[down]);
      else if (!over && s.score.some(x => x >= 500)) why += ' '+T.mustBid;
    }
    if (over && day) Soli.finish(cfg.game,day);
    $('endh').textContent = over ? won ? T.won : T.lost : T.handEnd;
    const sides = irish ? s.score.map((x,q) => [s.o.game === 45 ? [T.us,T.them][q] : name(q),r.pts[q],x])
      : [T.us,T.them].map((x,q) => [x,r.pts[q],s.score[q]]);
    $('endb').innerHTML = `${why ? `<div class="fh-why">${why}</div>` : ''}<table class="fh-table"><thead><tr><td></td><th>${T.total}</th><th>${T.game}</th></tr></thead><tbody>`+
      sides.map(([a,b,c]) => `<tr><th>${a}</th><td>${b > 0 ? '+' : ''}${minus(b)}</td><td>${minus(c)}</td></tr>`).join('')+'</tbody></table>'+
      (irish && s.o.best ? `<p>${fill(T.bestTrump,name(r.best.seat),short(r.best.card))}</p>` : '')+
      CardReview.tricks(s.history,names.map(esc),mini,null,true,true);
    $('endgo').textContent = over ? T.again : T.next;
    $('endgo').onclick = () => {
      if (over) return day ? location.assign(location.pathname) : fresh();
      EndShow.reset(); Computer.reset(); Computer.forget();
      collect = null; notice = ''; arrived = Soli.arrivals();
      R.next(s,source(s.number));
      advance();
    };
    Soli.told?.(r.pts[0]>Math.max(...r.pts.slice(1)));
    HandEnd.show(T,plain(line),{won,short:!over,named});
  }

   
  function tap(c) {
    if (!mine()) return;
    if (s.phase === 'kitty') {
      picks = picks.includes(c) ? picks.filter(x => x !== c) : picks.length < 3 ? [...picks,c] : [...picks.slice(1),c];
      return render();
    }
    if (s.phase === 'give' && c !== s.up) return my(() => R.give(s,c));
    if (s.phase !== 'play' || !R.legal(s).includes(c)) return;
    if (c === JOKER && s.trump === R.NONE && !s.trick.length && R.free(s).length) { calling = true; return render(); }
    calling = false;
    put(c);
  }
  board.onclick = e => {
    const button = e.target.closest('button');
    if (button === done) { const three = picks; picks = []; return my(() => R.putAside(s,three)); }
    if (button?.dataset.bid !== undefined) return my(() => R.bid(s,Number(button.dataset.bid)));
    if (button?.dataset.suit !== undefined) return put(JOKER,Number(button.dataset.suit));
    if (button?.dataset.rob !== undefined) return my(() => R.rob(s,!!button.dataset.rob));
    const card = e.target.closest('.card.mine');
    if (card) tap(Number(card.dataset.card));
  };
  board.onkeydown = e => {
    if (e.target.matches('.card.mine') && ['Enter',' '].includes(e.key)) { e.preventDefault(); e.target.click(); }
  };
  $('hint').onclick = () => {
    if (!mine()) return;
    const v = R.view(s);
    let found;
    if (s.phase === 'bid') found = [sheet.querySelector(`[data-bid="${R.chooseBid(v,3)}"]`)];
    else if (s.phase === 'kitty') found = R.chooseAside(v,3).map(c => cards[c]);
    else if (s.phase === 'rob') found = [sheet.querySelector(`[data-rob="${R.chooseRob(v) ? 1 : ''}"]`)];
    else if (s.phase === 'give') found = [cards[R.chooseGive(v)]];
    else {
      const move = [R.choosePlay(v,3)].flat();
      found = [calling && move[0] === JOKER ? sheet.querySelector(`[data-suit="${move[1]}"]`) : cards[move[0]]];
    }
    found.forEach(e => e.classList.add('hint'));
    Soli.hintFocus(found[0]);
    setTimeout(() => found.forEach(e => e.classList.remove('hint')),2600);
  };
  level.value = String(read(key+'-level') || 2);
  level.onchange = () => write(key+'-level',Number(level.value));
  $('new').onclick = () => CardReview.confirmNew(T,s.winner < 0 && s.started,() => day ? location.assign(location.pathname) : fresh());

   
  $('rules').onclick = () => {
    rules.innerHTML = `<h2>${T.rules}</h2>`+cfg.options.map(o =>
      `<label class="opt"><span>${o.label}${o.note ? `<small>${o.note}</small>` : ''}</span><select data-o="${o.id}" ${day ? 'disabled' : ''}>${
        o.values.map((v,i) => `<option value="${v}" ${s.o[o.id] === v ? 'selected' : ''}>${o.names?.[i] ?? v}</option>`).join('')}</select></label>`).join('')+
      `<button class="done">${T.done}</button>`;
    pairs();
    rules.showModal();
  };
   
  function pairs() {
    const game = rules.querySelector('[data-o=game]'), players = rules.querySelector('[data-o=players]');
    if (players) players.closest('label').hidden = game.value === '45';
  }
  rules.onchange = pairs;
  rules.onclick = e => {
    if (e.target === rules) rules.close();
    if (!e.target.closest('.done')) return;
    rules.close();
    if (day) return;
    const next = Object.fromEntries(cfg.options.map(o => {
      const v = rules.querySelector(`[data-o=${o.id}]`).value;
      return [o.id,typeof o.values[0] === 'number' ? Number(v) : v];
    }));
     
    if (cfg.options.some(o => (next.game === 45 && o.id === 'players' ? 4 : next[o.id]) !== s.o[o.id]))
      CardReview.confirmNew(T,s.winner < 0 && s.started,() => { write(key+'-options',next); fresh(); });
  };
  style.innerHTML = Object.entries({table:['green','blue','wine','night'],back:['red','blue','green','black'],cards:['classic','holdem','four','big','old']})
    .map(([k,a]) => `<div data-row="${k}">${a.map(v => `<button class="sw sw-${k}" data-k="${k}" data-v="${v}"></button>`).join('')}</div>`).join('');
  const look = read('solicards-look') || {table:'green',back:'red',cards:'classic'};
  const paint = () => {
    for (const k in look) document.documentElement.dataset[k] = look[k];
    pack.dress();
    if (s) render();
  };
  style.onclick = e => {
    const b = e.target.closest('[data-k]');
    if (!b) { if (e.target === style) style.close(); return; }
    look[b.dataset.k] = b.dataset.v;
    write('solicards-look',look);
    paint();
  };
  $('style').onclick = () => style.showModal();
  if ($('printSheet')) $('printSheet').onclick = () => print();
  if (document.body.classList.contains('embed')) $('day').after(level);
  else $('day').classList.add('help');
  $('day').setAttribute('aria-pressed',String(!!day));
  $('day').onclick = () => location.assign(location.pathname+(day === Soli.dealDate() ? '' : '?daily'));
  if (s && s.day === day) people();
  else s = null;
   
  if (s?.phase === 'done') collect = s.history.at(-1);
  paint(); pack.palette(paint); daily(day);
  Computer.undo(() => ({s}),was => {
    EndShow.reset(); $('end').hidden = true; board.closest('.desk').inert = false; arrived([]);
    collect = null; picks = []; calling = false; notice = ''; ({s} = was); advance();
  });
  if (s) advance(); else fresh();
  addEventListener('resize',render);
  document.fonts.ready.then(render);
  requestAnimationFrame(() => requestAnimationFrame(() => board.classList.add('ready')));
  if (!location.hash && (Soli.sideways() || innerWidth <= 760)) requestAnimationFrame(() => Soli.show(true));
})();
