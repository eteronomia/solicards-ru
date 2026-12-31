 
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
 
 
const Tiles2048 = (() => {
  function slide(cells, direction) {
    const n = Math.sqrt(cells.length), out = cells.map(() => 0), paths = [], merged = [];
    const vertical = direction === 'Up' || direction === 'Down';
    const reverse = direction === 'Down' || direction === 'Right';
    for (let line = 0; line < n; line++) {
      const row = Array.from({length:n}, (_, i) => {
        const j = reverse ? n-1-i : i;
        return vertical ? j*n + line : line*n + j;
      });
      const occupied = row.filter(i => cells[i]);
      for (let i = 0, target = 0; i < occupied.length; i++) {
        const from = occupied[i], to = row[target++];
        paths.push({from, to});
        out[to] = cells[from];
        if (cells[from] === cells[occupied[i+1]]) {
          paths.push({from:occupied[++i], to});
          out[to] *= 2;
          merged.push(to);
        }
      }
    }
    return {cells:out, paths, merged, changed:paths.some(p => p.from !== p.to)};
  }

  function stuck(cells) {
    const n = Math.sqrt(cells.length);
    return cells.every((v,i) => v && v !== cells[i+n] && (i%n === n-1 || v !== cells[i+1]));
  }

   
   
  function spawn(g) {
    function draw() {
      g.seed = (Math.imul(g.seed, 1664525) + 1013904223) >>> 0;
      return g.seed / 4294967296;
    }
    const empty = g.cells.flatMap((v,i) => v ? [] : [i]);
    g.last = empty[Math.floor(draw()*empty.length)];
    g.cells[g.last] = draw() < .9 ? 2 : 4;
  }
   
  function dailySeed(day) {
    let x = Date.parse(day+'T00:00:00Z') / 86400000;
    if (day < '2027-01-10') return x;
    x = Math.imul(x ^ x >>> 16, 0x85ebca6b);
    x = Math.imul(x ^ x >>> 13, 0xc2b2ae35);
    return (x ^ x >>> 16) >>> 0;
  }
  function start(n, day = '', seed = Math.floor(Math.random()*4294967296)) {
    if (day) { n = 4; seed = dailySeed(day); }
    const g = {day, seed, cells:Array(n*n).fill(0), points:0, counts:{}, moves:0, merged:[], end:''};
    spawn(g);
    spawn(g);
    g.last = -1;
    return g;
  }
  function move(g, direction) {
    if (g.end) return;
    const {cells, merged, paths, changed} = slide(g.cells, direction);
    if (!changed) return;
    const next = {...g, cells, merged, counts:{...g.counts}, moves:g.moves+1};
    for (const i of merged) {
      const v = cells[i];
      next.points += v;
      next.counts[v] = (next.counts[v] || 0) + 1;
    }
    spawn(next);
    if (!g.counts[2048] && next.counts[2048]) next.end = 'goal';
    else if (stuck(cells)) next.end = 'full';
    return {next, paths};
  }
  return {start, slide, move, stuck};
})();
if (typeof module !== 'undefined') module.exports = Tiles2048;
(() => {
  const $ = id => document.getElementById(id);
  const t = JSON.parse($('cfg').textContent), board = $('tiles'), panel = $('resultBox');
  const boardName = board.getAttribute('aria-label');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const challenge = Soli.challenge(t, 'g2048', () => {
    const own = book['board'+regular()]?.game;
    return { started:game.moves || game.end, resume:own?.moves && !own.end ? () => open(regular(),'') : null };
  }), key = 'solicards-g2048';
  const number = v => v.toLocaleString(document.documentElement.lang);
  let book = {}, game, before, size, slot, sliding, start;
  try { book = JSON.parse(Soli.store.getItem(key)) || {}; } catch {}
  const recordObject=v=>v && typeof v==='object' && !Array.isArray(v);
  if (!recordObject(book)) book={};
  if (!recordObject(book.best)) book.best={};
   
  const desk = document.querySelector('.desk');
  function fit() {
    const bottom = desk.getBoundingClientRect().bottom + scrollY;
    const available = Soli.height() - bottom + board.offsetHeight;
    board.style.setProperty('--side', Math.max(220,Math.floor(available)-4)+'px');
  }
   
  if (!globalThis.CSS?.supports('width','1cqw')) {
    new ResizeObserver(([entry])=>board.style.setProperty('--board-width',entry.contentRect.width+'px')).observe(board);
  }
  const resize = new ResizeObserver(fit);
  for (const el of document.querySelectorAll('.head,.bar,#daily-line,#tally,#notice,#slide-keys')) resize.observe(el);
  addEventListener('resize', fit);

   
  let since;
  function tick() {
    const now=performance.now();
    if (since!=null) game.ms=(game.ms || 0)+now-since;
    since=game?.moves && !game.end && !document.hidden ? now : null;
  }
  document.addEventListener('visibilitychange',()=>{ tick(); save(); });
  addEventListener('pagehide',()=>{ tick(); since=null; save(); });
  addEventListener('pageshow',tick);
  function save() {
    book[slot] = {game, before};
    book.active = slot;
    if (!game.day) book.size = size;
    const best = book.best ?? (book.best = {});
    if (!Number.isFinite(best[size]?.points) || !Number.isFinite(best[size]?.tile)) best[size]={points:0,tile:0};
    const record = best[size];
    record.points = Math.max(record.points,game.points);
    record.tile = Math.max(record.tile,...game.cells);
    try { Soli.store.setItem(key,JSON.stringify(book)); } catch {}
  }

  function open(n, day, fresh = false) {
    if (game) { tick(); save(); since=null; }
    size = day ? 4 : n;
    slot = day ? 'daily' : 'board'+size;
    const old = book[slot];
    const valid=g=>g?.day===day && Array.isArray(g.cells) && g.cells.length===size*size &&
      g.cells.every(n=>n===0 || n>=2 && Number.isInteger(Math.log2(n))) && Number.isFinite(g.points) &&
      Number.isInteger(g.moves) && Number.isInteger(g.seed) && recordObject(g.counts) && Array.isArray(g.merged);
    if (!fresh && valid(old?.game)) {
      ({game,before} = old);
      if (!valid(before)) before=null;
      Soli.round?.(game.moves);
    } else {
      Soli.round?.();
      game = Tiles2048.start(size,day);
      before = null;
    }
    $('day').setAttribute('aria-pressed',!!day);
    $('opt').value = size;
    $('opt').disabled = !!day;
    board.style.setProperty('--n',size);
    tick();
    challenge(day,game.seconds);
    save();
    paint();
  }

  const [row,column,empty,,,,,,fresh,to] = t.grid;
  const place = i => row+' '+(1+Math.floor(i/size))+' '+column+' '+(1+i%size);
  const position = () => game.cells.flatMap((v,i)=>v?[place(i)+', '+v]:[]).join('. ');
   
  $('slide-keys').onclick = e => { if (e.target.dataset.way) play(e.target.dataset.way); };
  const reason = () => game.end === 'goal' ? t.won : t.full;
  function paint(animate = false) {
    if (!game.end) EndShow.reset();
    const record = book.best[size];
    $('points').textContent = number(game.points);
    $('best').textContent = number(record.points);
    $('tile').textContent = record.tile;
    $('undo').disabled = !before;
    Soli.write($('why'), game.end ? '' : t.control);
    $('keep').hidden = game.end !== 'goal' || Tiles2048.stuck(game.cells);
    board.setAttribute('aria-label',boardName+'. '+position());
    $('slide-keys').hidden=!!game.end;
    board.replaceChildren(...game.cells.map((v,i) => {
      const el = document.createElement('div');
      el.className = 'socket';
      el.setAttribute('role','img');
      el.setAttribute('aria-label',place(i)+', '+(v || empty));
      if (v) {
        const tile = document.createElement('b');
        tile.className = 'counter'+(game.moves && i===game.last?' move-paper':'');
        tile.textContent = v;
        tile.dataset.value = v;
        tile.style.setProperty('--digits',String(v).length);
        if (game.end && (game.end === 'goal' ? v === 2048 : i === game.last)) tile.classList.add('final');
        el.append(tile);
        if (animate && !reduced.matches) {
          if (game.merged.includes(i)) tile.animate({scale:['1','1.13','1']},145);
          else if (i === game.last) tile.animate({scale:['.45','1']},{duration:105,easing:'ease-out'});
        }
      }
      return el;
    }));
    if (game.end) {
      fit();
      if (animate) Soli.show();
      score();
    }
  }

  async function play(direction) {
    const result = Tiles2048.move(game,direction);
    if (!result) return;
     
     
    if (sliding) stop();
    Soli.played();
    before = game;
    game = result.next;
    tick();
    if (game.day && game.end === 'full') Soli.finish('g2048',game.day);
    if (game.day && game.end === 'goal') {
      game.seconds = Math.min(86399,Math.max(1,Math.round((game.ms || 0)/1000)));
      challenge(game.day,game.seconds);
    }
    save();
    $('undo').disabled = false;
    const turn = sliding = [];
    if (!reduced.matches) {
      const positions = Array.from(board.children, el => el.getBoundingClientRect());
      for (const {from,to} of result.paths) {
        if (from === to) continue;
        const dx = positions[to].left-positions[from].left, dy = positions[to].top-positions[from].top;
        const tile = board.children[from].firstChild;
        tile.style.zIndex = 1;
        turn.push(tile.animate({transform:['none','translate('+dx+'px,'+dy+'px)']},
          {duration:100,easing:'cubic-bezier(.22,.62,.34,1)',fill:'forwards'}));
      }
      await Promise.allSettled(turn.map(a => a.finished));
    }
    if (turn !== sliding) return;
    sliding = null;
    paint(true);
    const moves = [];
    for (const dest of new Set(result.paths.map(p=>p.to))) {
      const paths=result.paths.filter(p=>p.to===dest);
      if (paths.length===1 && paths[0].from===dest) continue;
      const from=paths.map(p=>before.cells[p.from]+' '+place(p.from)).join(' + ');
      moves.push(from+' '+to+' '+place(dest)+(paths.length>1?' = '+game.cells[dest]:''));
    }
    Soli.speak(t.ways[['Right','Down','Left','Up'].indexOf(direction)], moves.join('. '),
      fresh+' '+game.cells[game.last]+', '+place(game.last));
  }

  function stop() {
    sliding?.forEach(a => a.cancel());
    sliding = start = null;
    paint();
  }
  const regular = () => [3,4,5].includes(book.size) ? book.size : 4;
  $('opt').onchange = e => { stop(); open(Number(e.target.value),''); board.focus({preventScroll:true}); };
   
  function today(ask=true) {
    const day = Soli.dealDate(), old = book.daily?.game;
    const running = old?.day && old.day !== day && old.moves && !old.end;
    if (running && ask && Soli.parkDaily(key,old.day,{daily:book.daily,active:'daily'})) return open(4,day);
    if (running && ask) Soli.confirmNew(t,() => open(4,day),'',() => open(4,old.day));
    else open(4,running ? old.day : day);
  }
  $('day').onclick = () => { stop(); if (game.day === Soli.dealDate()) open(regular(),''); else today(); };
  $('undo').onclick = () => {
    if (!before) return;
    stop();
    if (game.seconds && !before.seconds) challenge(before.day);
    tick();
    before.ms=game.ms;
    game = before;
    since=null;
    tick();
    before = null;
    save();
    paint();
    Soli.speak(position());
  };
  $('new').onclick = () => {
    stop();
     
    if (game.day && game.day !== Soli.dealDate()) return open(regular(),'');
    const next = () => open(size,game.day && Soli.dealDate(),true);
    if (!game.moves || game.end) next(); else Soli.confirmNew(t,next);
  };
  function score() {
    const won = game.end === 'goal';
    $('outcome').textContent = won ? t.won : t.over;
    $('reason').textContent = won ? '' : t.full;
    $('reason').hidden = won;
    $('total').textContent = number(game.points);
    $('highest').textContent = Math.max(...game.cells);
    Soli.told?.(won);
    EndShow.review(t,reason(),{board,panel});
  }
  $('again').onclick = () => open(size,game.day && Soli.dealDate(),true);
  $('keep').onclick = () => { game.end = ''; tick(); save(); paint(); board.focus({preventScroll:true}); Soli.show(); };

  document.addEventListener('keydown', e => {
    if (!['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'].includes(e.key) || e.altKey || e.ctrlKey || e.metaKey ||
        document.querySelector('dialog[open],.lang[open]') || !Soli.gameKey(e,board)) return;
    e.preventDefault();
    if (!e.repeat) play(e.key.slice(5));
  });
  board.onpointerdown = e => {
    if (!e.isPrimary || e.button !== 0) return;
    board.setPointerCapture(e.pointerId);
    start = e;
  };
  board.onlostpointercapture = board.onpointercancel = e => { if (start?.pointerId === e.pointerId) start = null; };
  board.onpointermove = board.onpointerup = e => {
    if (start?.pointerId !== e.pointerId) return;
    const x = e.clientX-start.clientX, y = e.clientY-start.clientY;
    const distance = Math.max(Math.abs(x),Math.abs(y));
     
    if (e.type === 'pointermove' && (distance < 13 || Math.abs(Math.abs(x)-Math.abs(y)) < 10)) return;
    start = null;
    if (distance < 13 || (e.pointerType==='touch' && distance<26 && Math.abs(Math.abs(x)-Math.abs(y))<5)) return;
    play(Math.abs(x) > Math.abs(y) ? (x > 0 ? 'Right' : 'Left') : (y > 0 ? 'Down' : 'Up'));
  };
  const old = book.daily?.game;
  if (new URLSearchParams(location.search).has('daily')) today();
  else if (book.active === 'daily' && (old?.day === Soli.dealDate() || old?.moves && !old.end)) today(false);
  else open(regular(),'');
})();
