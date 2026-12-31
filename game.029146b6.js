 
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
 
 
 
function hintButtonFor(cfg, request, show, clear, spend, lost, said, { found, file } = {}) {
  const hint = document.getElementById('hint'), joker = document.getElementById('use-joker');
  const message = document.getElementById('hint-message');
  let worker, searching = false, line = [], walked;
  const scripts = cfg.rules;
   
  function ready() {
    if (worker || document.hidden) return;
    try {
      const next = worker = new Worker(cfg.hints);
      next.onerror = () => { if (worker === next) cancel(); };
      next.postMessage({ warm:true, scripts, ways:file?.() });
    } catch { worker = null; }
  }
   
  const fetched = new Set();
  const keep = (address) => { if (address && !fetched.has(address)) { fetched.add(address); fetch(address).catch(() => fetched.delete(address)); } };
  addEventListener('load', () => { setTimeout(ready, 1200); setTimeout(() => { keep(cfg.hints); keep(file?.()); }, 3000); }, { once:true });
   
   
  function say(text, calm) {
    if (message.textContent === text) return;
    message.textContent = text;
    message.classList.toggle('speaking', !!text);
    message.classList.toggle('calm', !!calm);
    if (text && !calm) said?.();
  }
  function cancel() {
    worker?.terminate();
    worker = null; searching = false;
    hint.removeAttribute('aria-busy');
    walked?.();
  }
  addEventListener('pagehide', cancel);
  document.addEventListener('visibilitychange', () => { if (document.hidden && searching) cancel(); });
  function display() {
    if (line[0]?.[0] === 'joker') return joker.classList.add('hint');
    if (line.length) return show(line[0]);
     
    if (!joker.hidden) joker.classList.add('hint'); else lost?.();
    say(cfg.noWay + (document.getElementById('undo').disabled ? '' : cfg.retry));
  }
   
  function search(take, whole) {
    if (searching || document.hidden) return;
    const state = request();
    if (!state) return;
    joker.classList.remove('hint');
    say('');
    if (whole) { line = []; clear(); }
    if (state.step) line = [state.step];
    if (line.length) return display();
    hint.setAttribute('aria-busy','true');
    searching = true;
    try {
      const current = worker || (worker = new Worker(cfg.hints));
      current.onmessage = ({ data }) => {
        if (worker !== current || !searching) return;
        searching = false; hint.removeAttribute('aria-busy');
        line = take(data);
        display();
      };
      current.onerror = () => { if (worker === current) cancel(); };
      current.postMessage({ ...state, scripts, cfg:{ game:cfg.game, seeds:!!cfg.seeds, decks:!!cfg.decks } });
    } catch { cancel(); }
    walked?.();
  }
  hint.onclick = () => search(data => { if (data.length) found?.(data); return data; });
  joker.onclick = spend;
  return {
    say,
    count(n) {
      const shown = globalThis.ownDigits?.(String(n || '')) ?? String(n || '');  
      if (joker.dataset.n === shown) return;
      joker.hidden = !n;
      joker.dataset.n = shown;
      joker.setAttribute('aria-label',joker.title+' '+n);
    },
    changed(move) {
      if (searching) { cancel(); setTimeout(ready, 1200); }
      joker.classList.remove('hint'); clear(); say('');
      const kept = move && line.length && line[0].every((v,i)=>move[i] === v);
      if (kept) line.shift(); else line = [];
      walked?.(kept);
    },
     
    dealt() { if (document.readyState === 'complete') setTimeout(() => keep(file?.()), 3000); },
     
    next() { if (walked?.walking && line.length) display(); },
     
 
    solution(button, whole, play) {
      const [, find, next] = cfg.practice;
      let all = 0;
      const taps = () => line.filter(move => move.length < 4).length;  
      button.dataset.find = find; button.dataset.next = next+' · 000/000';  
      walked = kept => {  
        if (!line.length && !kept) all = 0;
        walked.walking = all;
        Soli.write(button, all ? next+' · '+Math.min(all, all-taps()+1)+'/'+all : find);
        if (searching) button.setAttribute('aria-busy','true'); else button.removeAttribute('aria-busy');
      };
      button.onclick = () => {
        if (all && line.length) return request() && play(line[0]);
        search(data => { line = whole(data) || []; all = taps(); walked(); return line; }, true);
      };
      walked();
    }
  };
}
 
 
function solitaire(cfg, level) {
  const localStorage = level ? null : Soli.store;
  const G = cfg.game, T = cfg.t, H = T?.hand || {}, $ = (id) => document.getElementById(id);
  const board = !level && $('board'), SUIT = ['♠\uFE0E', '♥\uFE0E', '♣\uFE0E', '♦\uFE0E'], RANK = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  if (cfg.letters) { RANK.splice(11, 3, ...cfg.letters.slice(0, 3)); RANK[1] = cfg.letters[3] || 'A'; }  
  const regional = cfg.decks, KING = regional ? 10 : 13, drawSize = () => G === 'pyramid' || opt === 1 || (regional && opt === 2) ? 1 : 3;
  const rows = G === 'easthaven' || G === 'acesup';
  const extra = cfg.seeds, rules = (level) => extra && solipack(G, level, suited);
  let more = rules(level || 1);
  const COLS = more?.cols || { klondike: 7, spider: 10, freecell: 8, yukon: 7, golf: 7, scorpion: 7, tripeaks: 10, pyramid: 7 }[G], FOUND = { spider: 8, golf: 0, tripeaks: 0, pyramid: 0 }[G] ?? 4, RUNS = G === 'spider' || G === 'scorpion', GRID = G === 'tripeaks' || G === 'pyramid', LADDER = G === 'golf' || G === 'tripeaks', N = more?.n || (G === 'spider' ? 104 : 4 * KING);
  const KEY = `solicards3-${cfg.key || G}`, quiet = !level && matchMedia('(prefers-reduced-motion: reduce)').matches;
   
   
  const practice = !level && cfg.practice && Soli.practice(cfg.key || G, cfg.opt || 1);
   
  const known = n => $('opt') ? [...$('opt').options].some(o => Number(o.value) === n) : n === 1;
  let preferred = level || Number(board && $('opt')?.dataset.initial) || cfg.opt || [Number(localStorage.getItem(`${KEY}-opt`))].find(known) || (G === 'alaska' ? 3 : 1);
  if (G === 'clock') preferred = 1;
  let markHour = G === 'clock' && !level && localStorage.getItem(KEY+'-mark') !== 'off';
  let opt = preferred, P = {}, spare = null, spareLine, past = [], moves = 0, sec = 0, won = false, busy = 0, geo = {}, els = [], timer = 0, art = G === 'klondike' && !regional, day = '', banked = false;
   
   
  let no = 0, friend = '', from = '', fair = false;
   
   
  let trails = [];
  const remember = (way, table = JSON.stringify(P)) => { trails = [...trails.slice(0, 1), ...trails.slice(1).slice(-3), { from:table, way }]; };
   
  let helped = 0;
  const look = { table: 'green', back: 'red', cards: 'classic', size: 'normal', side: '', clock: 'on', any: 'off', rise: 'on' }; if (!level) try { Object.assign(look, JSON.parse(localStorage.getItem('solicards-look') || '{}')); } catch {   }
  const id = (c) => Math.abs(c) - 1, up = (c) => c > 0, r = (c) => (id(c) % KING) + 1;
  const s = (c) => { const d = Math.floor(id(c) / KING); return G === 'spider' ? (opt === 1 ? 0 : opt === 2 ? d % 2 : d % 4) : d % 4; };
  const top = (p) => P[p][P[p].length - 1], names = (k, n) => Array.from({ length: n }, (_, i) => k + i);
  const TAB = more?.tab || (GRID ? [] : names('t', COLS)), Q = GRID ? names('q', 28) : [], FND = more?.fnd || names('f', FOUND), CELL = more?.cell || (G === 'freecell' ? names('c', 4) : []);
  const ALL = more?.all || [...(G === 'freecell' || G === 'yukon' ? [] : ['stock']), ...(G === 'klondike' || GRID || G === 'golf' ? ['waste'] : []), ...(G === 'pyramid' ? ['out'] : []), ...Q, ...FND, ...CELL, ...TAB];

   
  const SPOT = G === 'tripeaks' ? [[1.5, 0], [4.5, 0], [7.5, 0], ...[1, 2, 4, 5, 7, 8].map((x) => [x, 1]), ...Array.from({ length: 9 }, (_, i) => [i + 0.5, 2]), ...Array.from({ length: 10 }, (_, i) => [i, 3])] : Array.from({ length: 7 }, (_, y) => Array.from({ length: y + 1 }, (_, k) => [3 - y / 2 + k, y])).flat();
  const bare = (p) => { const [x, y] = SPOT[p.slice(1)]; return !SPOT.some(([a, b], i) => b === y + 1 && Math.abs(a - x) === 0.5 && P[`q${i}`].length); };
  const gone = () => more ? more.won(P) : (GRID ? Q.every((q) => !P[q].length) : G === 'golf' ? TAB.every((t) => !P[t].length) : FND.reduce((n, f) => n + P[f].length, 0) === N);
  const strict = (a) => a.every((c, k) => up(c) && (!k || (r(c) === r(a[k - 1]) - 1 && s(c) === s(a[k - 1]))));
   
  const me = (() => { if (level) return {}; try { return JSON.parse(localStorage.getItem('solicards-me')) || {}; } catch { return {}; } })(); me.pts || (me.pts = 0); me.days || (me.days = {});
  const score = () => more ? opt * more.score(P) : opt * (10 * (GRID ? 28 - Q.reduce((n, q) => n + P[q].length, 0) : G === 'golf' ? 35 - TAB.reduce((n, t) => n + P[t].length, 0) : FND.reduce((n, x) => n + P[x].length, 0)) + 5 * (({ klondike: 21, spider: 44, scorpion: 12, yukon: opt === 1 ? 0 : 21 }[G] || 0) - TAB.reduce((n, t) => n + P[t].filter((c) => c < 0).length, 0)));
  function bank(extra = 0) {
    if (practice || banked || !moves) return;
     
    try {
      const latest = JSON.parse(localStorage.getItem('solicards-me'));
      if (latest) {
        me.pts = Math.max(me.pts, latest.pts || 0);
        Object.assign(me.days, latest.days);
      }
    } catch {}
    if (!attempt?.counted) me.pts += score() + extra;
    banked = true;
    try { localStorage.setItem('solicards-me', JSON.stringify(me)); } catch {}
  }
   
  const records = !level && G === 'freecell' && freecellRecords(localStorage);
  const recordKey = () => 'solicards-record-' + (regional ? cfg.key : G) + '-' + opt;
  const record = () => {
    if (records) return records.get(5-opt);
    try {
      const r = JSON.parse(localStorage.getItem(recordKey()));
      if (r && typeof r === 'object' && !Array.isArray(r)) return r;
    } catch {}
    return {};
  };
  const keepRecord = (r) => { try { if (records) return records.put(5-opt,r); localStorage.setItem(recordKey(), JSON.stringify(r)); } catch {} };
   
  let attempt;
  const newAttempt = () => G === 'freecell' ? {id:crypto.getRandomValues(new Uint32Array(2)).join('-')} : undefined;
  const repeated = () => attempt && (attempt.retry || attempt.counted ||
    day && (Soli.archive || day !== Soli.dealDate() || me.days[dailyKey(day)]));
   
  function giveUp() {
    if (!practice && !banked && !won && moves && !repeated()) { const r = record(); if (r.row) keepRecord({ ...r, row:0 }); }
    bank();
  }
  function countWin() {
    const r = record(), better = new Set();
     
    if (opt === 3 && P.jok?.length < 3) helped = 1;
    if (attempt) {
      attempt.timed = look.clock !== 'off';
      if (!attempt.retry && r.last === attempt.id) attempt.counted = true;
      if (repeated()) return better;
      r.last = attempt.id;
       
      if (attempt.timed && !helped && Number.isSafeInteger(r.alone)) attempt.previous = r.alone;
    }
    const best = (key, value, low) => {
      if (r[key] != null && (low ? value >= r[key] : value <= r[key])) return;
      if (r[key] != null) better.add(key);
      r[key] = value;
    };
    r.won = (r.won || 0) + 1; r.row = (r.row || 0) + 1;
    if (!attempt || !helped) {
      if (look.clock !== 'off') { best('time', sec, true); if (!helped) best('alone', sec, true); }
      best('most', score() + bonus());
    }
    keepRecord(r);
    return better;
  }
  function showRecord(better) {
    const r = record(), list = $('record'), rows = [['won', H.deviceWins || H.won, r.won && formatPoints(r.won)], ['row', H.wins, r.row && formatPoints(r.row)]];
    if (attempt && look.clock !== 'off' && attempt.timed !== false) {
      if (sec < attempt.previous) better.add('alone');
      rows.unshift(['alone', T.time, clock()], ['previous', H.previous, attempt.previous != null && minutes(attempt.previous)]);
    } else if (!attempt && look.clock !== 'off') {
      rows.push(['time', H.time, r.time && minutes(r.time)]);
      if (r.alone > r.time) rows.push(['alone', H.alone, minutes(r.alone)]);
    }
    rows.push(['most', H.most, r.most && formatPoints(r.most)]);
    list.replaceChildren(...rows.filter(([, label, value]) => label && value).map(([key, label, value]) => {
      const row = document.createElement('div'), name = document.createElement('dt'), what = document.createElement('dd');
      row.classList.toggle('better', better.has(key));
      name.textContent = label; Soli.write(what, value);
      if (records && key === 'won' && $('cell-records')) {
        const link = document.createElement('button');
        link.type = 'button'; link.className = 'other-days';
        link.textContent = label;
        link.onclick = () => $('cell-records').click();
        name.replaceChildren(link);
      }
      row.append(name, what);
      return row;
    }));
    list.hidden = !list.childElementCount;
  }
   
 
 
  const MOST = 9999999, anyNumber = () => 1 + crypto.getRandomValues(new Uint32Array(1))[0] % MOST;
   
   
  const BLOCK = !regional && ['klondike', 'spider', 'freecell'].includes(G) && 20000;
  function lay(n) {
    no = n;
    if (extra) { more = rules(opt); P = more.deal(more.random(n)); }
    else if (BLOCK) { shuffleCards(seeded('hand ' + ((n - 1) % BLOCK + 1))); vary(Math.floor((n - 1) / BLOCK)); }
    else shuffleCards(seeded('hand ' + n));
  }
  function vary(k) {
    if (!k) return;
    const rnd = seeded('dress ' + k), bits = 1 + k % 7;
     
    const suit = (d) => { d ^= bits & 4 ? 1 : 0; return d % 2 ? (bits & 2 ? d ^ 2 : d) : bits & 1 ? d ^ 2 : d; };
    for (const p of ALL) P[p] = P[p].map((c) => { const d = Math.floor(id(c) / 13); return Math.sign(c) * (id(c) % 13 + 13 * ((d & 4) + suit(d & 3)) + 1); });
    if (G !== 'klondike') for (let i = TAB.length - 1; i > 0; i--) { const low = i < 4 ? 0 : 4; swap(i, low + rnd() % (i - low + 1)); }
  }
   
  let order = TAB;
  function swap(i, j) {
    const x = TAB[i], y = TAB[j];
    order = order.slice(); [order[i], order[j]] = [order[j], order[i]];
    [P[x], P[y]] = [P[y], P[x]];
    for (let k = (P.stock?.length || 0) - 1; k >= 0; k -= TAB.length) [P.stock[k - i], P.stock[k - j]] = [P.stock[k - j], P.stock[k - i]];
  }
   
  const banks = [], bankOf = (level) => cfg.bank?.[level - 1] && (banks[level] || (banks[level] = (() => {
    const list = []; let n = 0;
    for (const sign of cfg.bank[level - 1]) { const gap = sign.charCodeAt(0) - 35; n += gap; if (gap < 90) list.push(n); }
    return list;
  })()));
  const reduced = (rule = opt) => G === 'freecell' && rule > 1;
  const proofs = new Map();
  function verified(rule = opt) {
    if (!proofs.has(rule) && typeof freecellProofs === 'function')
      proofs.set(rule, freecellProofs(freecellDeals, 5-rule));
    return proofs.get(rule);
  }
  const proven = (n, level = opt) => rows ? !!extra[level-1]?.[n] : reduced(level) ? !!verified(level)?.has(n) : !!BLOCK && !!bankOf(level)?.includes((n - 1) % BLOCK + 1);
  const fromBank = () => bankOf(opt)[anyNumber() % bankOf(opt).length] + BLOCK * (anyNumber() % 499);
  const seeded = (t) => { let h = 1779033703; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 3432918353) >>> 0; return () => { h = (h + 0x6D2B79F5) >>> 0; let x = Math.imul(h ^ (h >>> 15), 1 | h); x ^= x + Math.imul(x ^ (x >>> 7), 61 | x); return (x ^ (x >>> 14)) >>> 0; }; };
  const victory = !level && $('wonh').textContent;
   
  const retryMove = T?.retryMove, exact = GRID || LADDER;
  const pairReview = !level && G === 'pyramid' && !regional && document.documentElement.matches(':lang(en)');
  let dealer, review, reviewTimer, moveIds = [];
  function stopReview() {
    review?.terminate();
    review = null;
    clearTimeout(reviewTimer);
    $('won').classList.remove('asking');  
  }
  function resetEnd() {
    stopReview();
    EndShow.reset();
    if (retryMove) $('retry-move')?.remove();
    $('wonh').textContent = victory;
    $('hint').disabled = false;
    if ($('solution')) $('solution').disabled = false;
  }
  function cancelDeal() {
    dealer?.terminate();
    dealer = null;
    board.removeAttribute('aria-busy');
    board.inert = false;
  }
  function reset() {
    cancelDeal();
    resetEnd();
    paid = undefined;
    clearTimeout(busy);
    hints.changed();
    if (grab) release(grab.a);
    grab = tapped = null; deselect(); clearTimeout(autoTimer);
    clearInterval(timer); timer = busy = 0; halted = false;
    $('won').hidden = true;
     
     
    const cards = new Set(els);
    if (!cards.size) return;
    for (const e of cards) if (e.classList.contains('decisive')) e.classList.remove('decisive');
    for (const a of board.getAnimations({subtree:true})) if (cards.has(a.effect?.target)) a.cancel();
  }
   
  function checkedNumber(rule, last) {
    const choices = verified(rule)?.numbers;
    if (!choices?.length) throw Error('No verified FreeCell deals');
    const others = choices.length > 1 ? choices.filter(n => n !== last) : choices;
    return others[anyNumber() % others.length];
  }
  function nextNumber() {
    if (rows) {
      const pool = Object.keys(extra[opt-1]).map(Number).filter(n => n !== no);
      return pool[anyNumber() % pool.length];
    }
    if (reduced()) return checkedNumber(opt,no);
    if (!BLOCK || !bankOf(opt)) return 0;
    return look.any === 'on' ? anyNumber() : fromBank();
  }
  function deal(on, number = 0) {
    reset();
    giveUp();
    const previous = day || friend;
    day = typeof on === 'string' ? on : '';
    if (!number) friend = '';
    games.select(slotDate());
    Soli.round?.();
     
    if (day) opt = practice ? opt : cfg.opt || 1;
    else if (previous && !day && !friend) opt = preferred;
    if (pick) pick.value = String(opt);
    calendar.show(day); carryHand();
    banked = false; past = []; moveIds = []; moves = sec = helped = 0; won = false;
    attempt = newAttempt();
    P = {}; from = ''; trails = [];
    more = rules(opt);
    const n = number && (!reduced() || proven(number)) ? number : !day && nextNumber();
    if (n) {
      lay(n);
      fair = proven(n);
      if (rows && fair) remember(rowProof(n));
      if (reduced() && fair) remember(verified().way(n));
      return begin();
    }
    no = 0;
    function finishDeal(result) {
      cancelDeal();
      $('hint').disabled = false;
      ({P, fair} = result); no = result.no || 0;
      if (result.way) remember(result.way);
      begin();
    }
     
    if (!['freecell','spider','clock'].includes(G) && typeof Worker !== 'undefined' && board.classList.contains('ready')) {
      try {
        const job = dealer = new Worker(cfg.hints);
        board.setAttribute('aria-busy','true');
        board.inert = true;
        delete board.dataset.fair;
        $('undo').disabled = $('hint').disabled = true;
        hints.count(0);
        layout();
        job.onmessage = ({data}) => { if (dealer === job) finishDeal(data); };
        job.onerror = ev => {
          ev.preventDefault();
          if (dealer === job) finishDeal(prepare(day));
        };
        job.postMessage({deal:true,day,level:opt,scripts:cfg.rules,cfg:{game:G,key:cfg.key,decks:!!regional,seeds:extra}});
         
        setTimeout(() => { if (dealer === job) finishDeal(prepare(day)); }, 6000);
        return;
      } catch { cancelDeal(); }
    }
    finishDeal(prepare(day));
  }
   
   
  const checked = {freecell:[2,3,4,7,9,11,12,14,16,17,18,19,20,23,24,27,30,31,32,34,35,36,37,39,40,41,42,45,46,49,50,51,52,53,54,56,57,59,60,61,63,64,65,68,69,71,72,75,76,78,79,80,81,82,83,86,88,89,90,92,94,95,96,99], spider:[
    [1,4,9,26,31,33,47,52,54,56,57,58,59,61,64,67,69,72,76,81,87,88,94,100,102,110,114,115,116,118,119,122,124,128,133,134,137,140,143,149,153,157,158,159,160,162,163,164,166,168,170,171,172,173,176,178,182,183,186,192,203,208,209,213],
    [7,12,17,20,50,52,63,76,81,87,91,92,96,102,116,127,139,145,181,183,185,187,200,201,210,213,220,226,232,242,286,302,308,320,325,331,338,340,344,357,360,373,376,379,437,450,459,468,472,478,486,487,489,494,502,516,518,519,545,555,578,614,645,681],
    [
      [7,"6a3e36a6171f0dde8bc784c056"],[87,"37f7363bf964a5905e192022b3"],[127,"e9386ad13344f9367f5085e3a8"],[181,"0f96ede485320c60a3ef3e74d4"],
      [220,"f17ecb84976ddde12b0182690b"],[286,"a4d176ffc4b744d029968ab383"],[379,"ce5d04348c08f37fcfbc32ac70"],[450,"bd50013bfefb710096b8d8b529"],
      [645,"5040299e360b8193f548bdbfef"]
    ]
  ]};
  const dailyBank = () => G==='freecell' ? checked.freecell : G==='spider' ? checked.spider[opt-1] : null;
  function shuffleCards(rnd) {
    order = TAB;
    const d = Array.from({ length: N }, (_, i) => i + 1);
    for (let i = d.length - 1; i > 0; i--) { const j = rnd() % (i + 1); [d[i], d[j]] = [d[j], d[i]]; }
    P = Object.fromEntries(ALL.map((p) => [p, []]));
    TAB.forEach((p, i) => {
      const n = { klondike: i + 1, spider: i < 4 ? 6 : 5, freecell: i < 4 ? 7 : 6, yukon: i ? i + 5 : 1, golf: 5, scorpion: 7 }[G], hide = { klondike: n - 1, spider: n - 1, scorpion: i < 4 ? 3 : 0, yukon: opt === 1 ? 0 : i }[G] || 0;
      P[p] = d.splice(0, n).map((c, k) => (k < hide ? -c : c));
    });
    Q.forEach((q) => { P[q] = [d.pop()]; });
    if (P.stock) P.stock = d.map((c) => -c); if (LADDER) P.waste = [-P.stock.pop()];
    P.turns = []; P.jok = opt === 3 ? [1, 1, 1] : [];
    return P;
  }
  function shuffle(seed) { return shuffleCards(seeded(seed+G)); }
   
   
  function fourSuits(bits,day) {
    const seen = new Set(), suits=[0,1,2,3], rnd=seeded(day+'suits');
    for(let i=3;i>0;i--) {
      const j=rnd()%(i+1);
      [suits[i],suits[j]]=[suits[j],suits[i]];
    }
    for (const p of [...TAB,'stock']) P[p] = P[p].map(c=>{
      const n=id(c), high=parseInt(bits[n>>2],16) >> (n%4) & 1;
      const card=r(c)+13*suits[(n%26>=13?1:0)+2*high], copy=seen.has(card);
      seen.add(card);
      return Math.sign(c)*(card+(copy?52:0));
    });
    return P;
  }
  const plainDeal = (choice,day) => { shuffle(String([choice].flat()[0])); return Array.isArray(choice) ? fourSuits(choice[1],day) : P; };
  let chosen;  
  function checkedDeal(day,rnd,bank) {
     
     
     
    const index=Math.floor(Date.parse(day)/86400000);
    const choice=bank[Number.isFinite(index) ? (index%bank.length+bank.length)%bank.length : rnd()%bank.length];
    plainDeal(choice,day);
    chosen = choice;
    for (let i=TAB.length-1;i>0;i--) {
      const first=i<4 ? 0 : 4, j=first+rnd()%(i-first+1);
      swap(i,j);
    }
    return {P,fair:true};
  }
   
  function begin() {
    if (!no) from = JSON.stringify(P);
    board.dataset.fair = fair;
    faces(); layout(); save(); draw(); dealIn(); greet(); hints.dealt();
  }
   
  function greet() {
    if (friend && !(no <= cfg.replay?.hands) && H.sent) say(H.sent, !day, true);  
  }
   
  const first = () => {
    if (reduced() && !proven(no)) return null;
    if (no) { const now = P; lay(no); const start = P; P = now; return start; }
    try { return JSON.parse(from); } catch { return null; }
  };
  function sameHand() {
    const start = first();
    if (!start) return;
     
    if (cfg.practice && !practice && day && Soli.dayWon(cfg.key || G, day)) return location.assign(Soli.practiceQuery(day));
    reset();
    Soli.round?.();
    bank();
    banked = false; past = []; moveIds = []; moves = sec = 0; won = false;
    helped = 1;  
    if (attempt) attempt = {id:attempt.id, retry:true};
    P = start;
    calendar.show(day); carryHand();
    begin();
  }
   
  function carryHand() {
    if (friend) Soli.carry('?hand=' + friend);
    else if (!day && G === 'freecell') {
      if (reduced()) Soli.carry('?cells=' + (5-opt));
      const any = $('look-any');
      if (any) {
        any.disabled = reduced();
        any.checked = reduced() || look.any !== 'on';
      }
    }
  }
   
   
   
  function rowProof(n) {
    const code = extra[opt-1][n];
    const way = code.match(/\.|[0-6][0-9a-z][0-6a-do]/g);
    if (!way || way.join('') !== code) throw Error('Invalid deal record');
    const line = way.map(m => m === '.' ? ['stock'] : ['t'+m[0],parseInt(m[1],36),
      m[2] === 'o' ? 'out' : m[2] >= 'a' ? 'f'+'abcd'.indexOf(m[2]) : 't'+m[2]]);
    if (!replayed(line)) throw Error('Incomplete deal record');
    return line;
  }
  function prepare(day) {
    no = 0;
    const rnd = day ? seeded(day + (regional ? cfg.key + opt : G)) : () => crypto.getRandomValues(new Uint32Array(1))[0];
    if (reduced()) {
      lay(checkedNumber(opt));
      return {P,no,fair:true};
    }
    if (rows) {
      const pool = Object.keys(extra[opt-1]);
      lay(Number(pool[rnd() % pool.length]));
      return {P,no,fair:true,way:rowProof(no)};
    }
    if (day && dailyBank()) return checkedDeal(day,rnd,dailyBank());
    let tries = 0, fair = false, way; spare = null;
    if (extra) {
      more = rules(opt);
      const bank = extra[opt - 1], grade = !day && GRADE[G]?.[opt - 1] || 0, until = Date.now() + (G === 'russian' || G === 'eightoff' ? 250 : 0);
       
      for (let k = 1; !fair; k++) {
        if (day) P = more.deal(more.random(rnd())); else lay(anyNumber());
        if (G === 'clock') break;
        way = more.solve(P); fair = holds(way) && suits(grade, rnd);
        if (!fair && k >= 8 && (!grade || Date.now() > until)) {
          let b = 0;
          do if (day) P = more.deal(more.random(bank[rnd() % bank.length])); else lay(bank[rnd() % bank.length]);
          while (++b < 40 && !suits(grade, rnd) || !holds(way = more.solve(P)));
          fair = true;
        }
      }
    } else {
      const limit = sure() ? 2000 : day ? 5 : 48;
      let other = 0;
      do {
        if (day) shuffleCards(rnd); else lay(anyNumber());
        const before = spare;
        way = solvable(rnd, day); fair = holds(way);
        if (spare !== before) other = no;
        if (!fair && !regional && ++tries >= limit) {
          if (spare) { P = spare; no = other; fair = true; way = spareLine; }
          else if (!sure()) { while (!reserve(rnd) || !holds(line)); fair = true; no = 0; way = line; }
        }
      } while (!fair);
    }
     
    fair = !!fair && !['freecell','spider','clock'].includes(G);
    return {P, no, fair, way:fair && way || undefined};
  }
   
  const holds = (way) => way === true || !!way && !!replayed(way) && (!RISE || !!replayed(way, true));
   
   
  function reserve(rnd) {
    const bank = {
      klondike1: [2,4,8,10,12,13,14,18,19,30,31,32,33,34,35,37,42,45,46,47,51,52,56,59,60,64,66,67,68,76,79,81,84,85,89,90,98,100,109,117,120,123,124,127,129,131,132,134,141,143,145,150,151,152,155,158,162,163,164,168,169,175,179,183],
      klondike2: [23,33,35,37,82,85,89,98,100,115,122,124,134,147,149,163,164,179,184,191,210,212,242,264,267,274,275,279,294,296,300,302,322,341,370,398,400,408,409,413,419,432,446,470,488,499,502,542,551,579,583,585,590,600,607,610,635,639,641,648,657,666,672,686],
      klondike3: [85,98,122,134,147,164,242,275,279,322,341,370,398,400,409,446,470,499,585,600,610,639,657,666,715,730,739,773,792,799,802,812,818,830,858,866,868,901,926,984,1041,1047,1065,1103,1122,1126,1138,1174,1242,1255,1290,1308,1323,1326,1336,1339,1356,1386,1415,1475,1498,1555,1557,1574],
      yukon1: [0,1,2,4,5,6,7,8,10,12,14,16,18,20,21,23,24,26,27,28,29,30,31,32,34,35,36,38,39,40,41,42,44,46,48,49,50,52,56,57,59,61,62,63,65,66,67,68,69,73,74,76,77,79,80,82,83,86,88,89,90,91,93,96],
      yukon2: [5,10,15,16,25,47,48,57,61,67,78,112,114,115,137,149,152,153,166,171,180,189,194,197,203,206,211,222,232,237,260,263,274,276,280,292,311,315,321,323,324,327,335,340,356,357,360,364,369,377,386,388,389,390,391,392,398,401,422,425,430,435,441,447]
    }[G+opt];
    const replay = seeded('reserve'+bank[rnd()%bank.length]+G);
    shuffleCards(replay);
    return lost(1,replay,true) === 0;
  }
   
  const sure = () => GRID || G === 'golf' || G === 'scorpion' || (G === 'yukon' && opt === 3);
   
 
 
 
  const GRADE = { klondike: [1, [0, 10], [2, 10]], yukon: [1, [0, 10], -2], tripeaks: [2, 1, -4], golf: [2, 1, -10], pyramid: [1, [1, 4, 20], -1],
    fortythieves: [0, 0, -2], alaska: [0, [1, 4], -1], russian: [0, [1, 4], -1], eightoff: [2, 1, -4], doubleklondike: [0, 0, -2] };
  function suits(grade, rnd, any) {
    if (grade.length) {
      const n = lost(grade[1], rnd, any), easy = n < grade[0]; if (easy && !more && holds(line)) { spare = P; spareLine = line; }
      return n < grade[1] && (!easy || rnd() % 100 < grade[2]);
    }
    for (let g = 0; g < grade; g++) if (lost(1, rnd)) return false;
    return grade >= 0 || lost(-grade, rnd) === -grade;
  }
   
 
  function solvable(rnd, any) {
    if (regional && !GRID && G !== 'golf') { const way = classic40(TAB.map((t) => P[t]), P.stock.map(Math.abs).reverse(), opt, 400); return way && told(way); }
    if (G === 'freecell' || G === 'spider') return true;  
    const grade = any && !sure() ? [0, 24] : !any && !regional && GRADE[G]?.[opt - 1] || 0;
    if (grade.length || grade > 0) return suits(grade, rnd, any) && line;  
    if (GRID || G === 'golf') { const way = clearing(regional ? Infinity : 5000); return way && suits(grade, rnd) && way; }
     
    const level = G === 'scorpion' && !any ? opt : 0, look = [1500, 57, 160, 1500];
    const way = suited(TAB.map((t) => P[t]), G === 'yukon' ? [] : P.stock.slice().reverse(), G === 'yukon', look[level]);
    return way && (level < 2 || suited.looked > look[level - 1]) && suits(grade, rnd) && told(way);
  }
   
  let line = [];  
  function lost(tries, rnd, any) {
    let games = 0; if (more) { while (games < tries && !more.solve(P, 1, rnd() | 1, P.jok.length)) games++; return games; }
    const start = JSON.stringify(P), D = drawSize();
    for (; games < tries; games++) {
      P = JSON.parse(start); line = []; let idle = 0, ok = false;
      const stuck = () => {  
        const go = !any && P.jok?.length && jokerMove(); if (!go) return true;
        line.push(['joker']); P.jok.pop(); idle = 0; P[go.p].splice(P[go.p].findIndex((x) => Math.abs(x) === go.n), 1); P[go.to].push(go.n); flip(go.p); finish(go.p); finish(go.to);
      };
      for (let n = 0; n < 420; n++) {
        if (gone() || (G === 'klondike' && !P.stock.length && !P.waste.length && TAB.every((x) => P[x].every(up)))) { ok = true; break; }
        let m = null, high = 0; for (const x of options()) { const v = x.v + (rnd() % 100) / 40; if (v > high) { high = v; m = x; } }
        if (m) { line.push([m.p, m.i, m.to]); put(m.p, m.i, m.to); idle = 0; continue; }
        if (!P.stock) { if (stuck()) break; continue; }
        if (G === 'klondike' || G === 'pyramid') {
          if (P.stock.length || P.waste.length && !(opt === 3 && P.turns.length > 1)) line.push(['stock']);
          if (P.stock.length) for (let k = 0; k < D && P.stock.length; k++) P.waste.push(-P.stock.pop());
          else if (P.waste.length && !(opt === 3 && P.turns.length > 1)) { P.turns.push(1); P.stock = P.waste.splice(0).reverse().map((c) => -c); } else { if (stuck()) break; continue; }
          if (++idle > 60 / D + 4 && stuck()) break;
        } else if (!P.stock.length) { if (stuck()) break; }
        else if (LADDER) { line.push(['stock']); P.waste.push(-P.stock.pop()); }
        else {
          const gap = TAB.find((x) => !P[x].length), full = TAB.filter((x) => P[x].length > 1);
          if (gap && full.length) { const x = full[rnd() % full.length]; line.push([x, P[x].length - 1, gap]); P[gap].push(P[x].pop()); flip(x); continue; }
          line.push(['stock']); TAB.forEach((x) => P[x].push(-P.stock.pop())); TAB.forEach(finish);
        }
      }
      if (ok) break;
    }
    P = JSON.parse(start); return games;
  }
   
 
 
  function winnable(left, steps = []) {
    const golf = G === 'golf', pyr = G === 'pyramid', bit = (i) => 1 << i, first = (m) => 31 - Math.clz32(m & -m), seen = new Map(), all = Array.from({ length: 14 }, (_, i) => i);
    const rows = golf ? TAB.map((t) => P[t].map(r)) : (pyr ? [1, 2, 3, 4, 5, 6, 7] : [3, 6, 9, 10]).map(((n) => (k) => Q.slice(n, n += k).map((q) => P[q].length && r(P[q][0])))(0)), cards = rows.flat();
     
    const pile = [...(pyr && P.waste || []), ...P.stock.map(Math.abs).reverse()], stock = pile.map(r), start = pyr ? pile.length - P.stock.length + 25 * (P.turns?.length || 0) : 0;
    const covers = rows.flatMap((row, y) => row.map((_, x) => (y === rows.length - 1 ? 0 : 3 << (rows.slice(0, y + 1).flat().length + x + (pyr || y === 2 ? 0 : Math.floor(x / (y + 1)))))));
    const height = rows.map((c) => c.length), step = height.map((_, i) => 6 ** i), fits = all.map((a) => all.map((b) => !(opt === 3 && a === 13) && (Math.abs(a - b) === 1 || (opt === 1 && Math.abs(a - b) === 12))));
    const next = all.map(() => [Infinity]), mates = Array(14).fill(0); let passes = false;  
     
     
    const EVEN = 0x6666666666666, high = (x) => Math.floor(x / 2 ** 32), need = all.map((a) => (a ? 16 ** (a - 1) : 0)), gives = fits.map((row) => row.reduce((n, ok, c) => n + (ok ? need[c] : 0), 0)), later = [0];
    const short = (x) => { const d = x - EVEN; return (d & ~x & 0x88888888) || (high(d) & ~high(x) & 0x88888); };
    for (let j = stock.length - 1; j >= 0; j--) { if (pyr && stock[j] !== KING) mates[KING - stock[j]] |= bit(j); later.unshift(gives[stock[j]] + later[0]); all.forEach((a) => next[a].unshift(fits[stock[j]][a] ? j + 1 : next[a][0])); }
    const visit = (table, open, at, spare) => {  
      if (--left < 0) return null;
      if (!table) return true;
      if (!pyr && short(spare)) return false;
      const key = table * (pyr ? 2 ** 24 : 16) + open; if (seen.get(key) <= at) return false; seen.set(key, at);
      let free = golf ? 127 : 0; if (!golf) for (let m = table; m; m &= m - 1) if (!(covers[first(m)] & table)) free |= m & -m;
      for (let draw = 0; draw < 2; draw++) for (let m = free; m; m &= m - 1) {
        const i = first(m), c = golf ? rows[i][height[i] - 1] : cards[i], rest = table - (golf ? step[i] : bit(i)); let w;
        if (!pyr) {
          if (!c || fits[open][c] === Boolean(draw)) continue;
          const to = draw ? next[c][at] : at; if (to === Infinity) continue;
          if (golf) height[i]--; w = visit(rest, c, to, spare + need[c] - gives[open] - later[at] + later[to]); if (golf) height[i]++;
          if (w) steps.push([i, to - at]);
          if (w !== false) return w;
        } else if (!draw) {
          if (c === KING) { w = visit(rest, open, at); if (w) steps.push([i]); return w; }
          for (let n = m & (m - 1); n; n &= n - 1) if (c + cards[first(n)] === KING && (w = visit(rest ^ (n & -n), open, at)) !== false) { if (w) steps.push([i, 0, Q[first(n)]]); return w; }
        } else {
          const now = at % 25, top = 31 - Math.clz32(open & (bit(now) - 1));
          for (let n = open & mates[c]; n; n &= n - 1) {
            const j = first(n), to = passes ? at - now + j + (j < now && j !== top ? 25 : 0) : 0; if (to >= 75) continue;
            if ((w = visit(rest, open ^ bit(j), to)) !== false) { if (w) steps.push([i, 0, 'waste', pile[j]]); return w; }
            if (!passes) break;
          }
        }
      }
      return false;
    };
    const table = golf ? height.reduce((n, h, i) => n + h * step[i], 0) : cards.reduce((n, c, i) => c ? n | bit(i) : n, 0);
    if (!pyr) return visit(table, r(top('waste')), 0, cards.reduce((n, c) => c ? n + gives[c] - need[c] : n, EVEN + gives[r(top('waste'))]) + later[0]);
    const pack = mates.reduce((a, b) => a | b), yes = visit(table, pack, 0); if (opt !== 3 || !yes) return yes;  
    seen.clear(); steps.length = 0; passes = true; return visit(table, pack, start);
  }
   
  function told(steps) {
    const now = P, way = [], clears = GRID || G === 'golf';
    const play = (...m) => { way.push(m); if (m[1] === undefined) turnStock(); else put(...m); };
    P = JSON.parse(JSON.stringify(P));
    for (const step of clears ? steps.reverse() : steps) {
      if (clears) {
        const [i, draws, mate = LADDER ? 'waste' : 'out', card] = step, from = GRID ? Q[i] : TAB[i];
        for (let n = 0; card ? top('waste') !== card && n < 99 : n < draws; n++) if (card && r(top('waste') || 0) === KING) play('waste', P.waste.length - 1, 'out'); else play('stock');
        play(from, P[from].length - 1, mate);
      } else {
        const [what, i, k, j] = step, from = i < 0 ? 'waste' : TAB[i];
        if (what === 'deck') play('stock');
        else if (what === 'home') play(from, P[from].length - 1, FND.find((f) => can([top(from)], f, from)));
        else play(from, i < 0 ? P.waste.length - 1 : k, TAB[j]);
      }
    }
    P = now;
    return way;
  }
   
  const clearing = (left) => { const steps = [], yes = winnable(left, steps); return yes ? told(steps) : yes; };
   
  function through(left) {
    if (GRID || G === 'golf') return clearing(left);
    const home = [0, 0, 0, 0]; for (const f of FND) if (P[f].length) home[s(P[f][0])] += P[f].length;
    const cols = TAB.map((t) => P[t]), hard = G === 'yukon' && opt === 3;
    const way = regional && G === 'klondike' ? classic40(cols, [...P.waste, ...P.stock.map(Math.abs).reverse()], opt, left, P.waste.length, P.turns.length, home)
      : hard || G === 'scorpion' ? suited(cols, hard ? [] : P.stock.slice().reverse(), hard, left, false, home) : undefined;
    return way ? told(way) : way;
  }
   
 
 
  function suited(cols, pack, russian, left, both = false, home = [0, 0, 0, 0]) {
    const budget = left, abs = Math.abs, rank = (c) => (abs(c) - 1) % 13, last = (a) => a[a.length - 1], turn = (a) => { if (a.length && last(a) < 0) a.push(-a.pop()); };
     
    const under = [], open = new Set(pack.map(abs)), todo = new Set();
    for (const a of cols) a.forEach((c, k) => { under[abs(c)] = k ? abs(a[k - 1]) : 0; if (k === a.length - 1) open.add(abs(c)); if (russian || c < 0 || !k || a[k - 1] !== c + 1 || rank(c) === 12) todo.add(abs(c)); });
    const down = new Set(cols.flat().filter((c) => c < 0).map(abs));
    for (let n = -1; n !== todo.size;) { n = todo.size; for (const c of todo) if ((!down.has(c) || open.has(c)) && (rank(c) === 12 || open.has(c + 1) || both && rank(c) && open.has(c - 1) || (russian && open.has(c) && (!rank(c) || !todo.has(c - 1))))) { todo.delete(c); if (under[c]) open.add(under[c]); } }
    if (todo.size) return false;
    const seen = new Set();
    const go = (T, stock, home, way) => {
      for (let on = true; on;) {  
        on = false;
        T.forEach((a, j) => {
          const c = last(a), n = a.length - 13; if (c === undefined) return;
          if (russian) { if (home[Math.floor((c - 1) / 13)] === rank(c)) { home[Math.floor((c - 1) / 13)]++; a.pop(); turn(a); way = [...way, ['home', j]]; on = true; } }
          else if (n >= 0 && rank(a[n]) === 12 && a.slice(n).every((x, k) => x > 0 && x === a[n] - k)) { home[Math.floor((c - 1) / 13)] = 13; a.length = n; turn(a); on = true; }
        });
      }
      if (home.every((n) => n === 13)) return way;
      if (--left < 0) return null;
      const text = T.map((a) => a.join()), key = (stock.length ? text : text.sort()).join('|') + stock.length; if (seen.has(key)) return false; seen.add(key);
      const at = []; T.forEach((a, i) => a.forEach((c, k) => { if (c > 0) at[c] = [i, k]; }));
      const moves = stock.length ? [[25]] : []; let gap = false;
      const add = (c, j) => { const [i, k] = at[c] || [j]; if (i === j || (!k && !T[j].length && !(stock.length && (i < 3 || j < 3)))) return; const b = T[i][k - 1]; moves.push([(!k ? 130 : b < 0 ? 200 : 60) + (russian && k && home[Math.floor((abs(b) - 1) / 13)] === rank(b) ? 110 : 0) + (!russian && !rank(last(T[i])) ? 10 : 0), i, k, j]); };
      T.forEach((a, j) => { if (a.length) { if (rank(last(a))) add(last(a) - 1, j); if (both && rank(last(a)) < 12) add(last(a) + 1, j); } else { const early = stock.length && j < 3; if (gap && !early) return; if (!early) gap = true; for (const k of [13, 26, 39, 52]) add(k, j); } });
      for (const [, i, k, j] of moves.sort((x, y) => y[0] - x[0])) {
        const N = T.map((a) => a.slice()); let w;
        if (i === undefined) { stock.forEach((c, n) => N[n].push(abs(c))); w = go(N, [], home.slice(), [...way, ['deck']]); }
        else { N[j].push(...N[i].splice(k)); turn(N[i]); w = go(N, stock, home.slice(), [...way, ['move', i, k, j]]); }
        if (w !== false) return w;
      }
      return false;
    };
    const found = go(cols.map((a) => a.slice()), pack, home, []); suited.looked = budget - left; return found;
  }
   
 
 
 
  function classic40(cols, pack, level, left, from = 0, turns = 0, up = [0, 0, 0, 0]) {
    const group = level === 1, three = level === 3, seen = new Map(), way = [];
    const rank = (c) => (c - 1) % 10 + 1, suit = (c) => Math.floor((c - 1) / 10);
    const go = (T, stock, at, pass, home) => {
      if (home.every((n) => n === 10)) return way.slice();
      if (--left < 0) return null;
      if (way.length > 220) return false;
      const key = T.map((a) => a.join()).sort().join('|') + ':' + stock.join() + (three ? ':' + at : '');
      if (seen.get(key) <= pass) return false;
      seen.set(key, pass);
      const moves = [], gap = T.findIndex((a) => !a.length), ready = (c) => home[suit(c)] + 1 === rank(c);
      const add = (i, k, c, single, draws = 0, turn = pass) => {
        const waste = i < 0, b = waste ? 0 : T[i][k - 1], reveal = b < 0;
        const offer = (v, j) => moves.push([v - draws * .25, i, k, j, draws, turn]);
        if (single && ready(c)) offer(100 + (reveal ? 20 : 0) - rank(c), -1);
        const value = waste ? 42 : reveal ? 80 + k : !k ? 62 : ready(b) ? 58 : 12;
        if (gap >= 0 && (waste || k) && (!group || rank(c) === 10)) offer(value - 9, gap);
        for (let j = 0; j < T.length; j++) {
          const t = T[j].at(-1);
          if (j !== i && t && rank(c) + 1 === rank(t) && suit(c) !== suit(t)) offer(value, j);
        }
      };
      T.forEach((a, i) => {
        for (let k = a.length - 1; k >= 0 && a[k] > 0; k--) {
          add(i, k, a[k], k === a.length - 1);
          if (!group) break;
        }
      });
      if (stock.length) {
        let n = at, turn = pass;
        for (let d = 0; ; d++) {
          if (n) add(-1, n - 1, stock[n - 1], true, d, turn);
          if (n === stock.length) { if (!at || turn > pass || (three && turn === 2)) break; n = 0; turn += 1; }
          else n = Math.min(stock.length, n + (three ? 3 : 1));
          if (turn > pass && !three && n >= at) break;
        }
      }
      for (const [, i, k, j, draws, turn] of moves.sort((a, b) => b[0] - a[0])) {
        const next = T.slice(), rest = i < 0 ? stock.slice() : stock, bases = home.slice(), len = way.length;
        const a = i < 0 ? rest.splice(k, 1) : (next[i] = T[i].slice()).splice(k);
        if (i >= 0 && next[i].at(-1) < 0) next[i][k - 1] *= -1;
        if (j < 0) bases[suit(a[0])]++; else next[j] = T[j].concat(a);
        for (let d = 0; d < draws; d++) way.push(['deck']);
        way.push([j < 0 ? 'home' : 'move', i, k, j]);
        const win = go(next, rest, i < 0 ? k : at, three ? turn : 0, bases);
        if (win !== false) return win;
        way.length = len;
      }
      return false;
    };
    return go(cols, pack, from, turns, up);
  }
  function dealIn() {  
    if (quiet) return;
    const gap = Math.min(14, 260 / Math.max(1, TAB.reduce((n, t) => n + P[t].length, Q.length)));
    Q.forEach((q, k) => { const e = els[id(P[q][0])]; e.animate([{ transform: `translate(${geo.at.stock[0]}px,${geo.at.stock[1]}px) rotate(-14deg)` }, { transform: `${e.style.transform} rotate(0deg)` }], { duration: 380, delay: k * gap, easing: 'cubic-bezier(.2,.95,.3,1)', fill: 'backwards' }); });
    const [sx, sy] = geo.at.stock || [(geo.W - geo.cw) / 2, geo.y1 + geo.ch * 1.8]; let k = 0;
    for (let row = 0; row < 11; row++) {
      for (const p of TAB) {
        if (P[p][row] === undefined) continue;
        const e = els[id(P[p][row])];
        e.animate([{ transform: `translate(${sx}px,${sy}px) rotate(-14deg)` }, { transform: `${e.style.transform} rotate(0deg)` }], { duration: 380, delay: k++ * gap, easing: 'cubic-bezier(.2,.95,.3,1)', fill: 'backwards' });
      }
    }
  }
   
  const snap = () => {
    past.push(JSON.stringify(P));
    if (retryMove) moveIds.push(moves+1);
    if (past.length > 400) { past.shift(); moveIds.shift(); }
  };
  const state = (lost=false) => ({ P, won, paid:won ? paid : undefined, rowVersion:rows ? 1 : undefined, lost:rows || LADDER || GRID || G === 'clock' ? lost : undefined, moves, sec, opt, day, past:won ? past.slice(-1) : past, moveIds:retryMove && !won ? moveIds : undefined,
    no:no || undefined, friend:friend || undefined, from:from || undefined, ways:trails.length ? trails : undefined, helped, attempt, proof:reduced() && fair ? 1 : undefined });
  let preview = false;  
  const save = (lost=false) => !dealer && !preview && games.save(state(lost));
  const slotDate = () => day || (friend && '#' + friend);
  function tick() { if (!timer) timer = setInterval(() => { if (!document.hidden && !won) { sec++; stats(); if (sec % 5 === 0) save(); } }, 1000); }
  const minutes = (n) => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`, clock = () => minutes(sec);
  let paid;  
  const bonus = () => paid ?? (look.clock === 'off' ? 0 : Math.max(0,600-sec)*opt);
  const formatPoints = n => n.toLocaleString(document.documentElement.lang);
  function stats() {
    Soli.write($('pts'), formatPoints(score() + (won ? bonus() : 0)));
    const tag = $('hand');
    if (tag) {
      if (tag.hidden === !!no) tag.hidden = !no;
      if (no) Soli.write(tag, H.no + '\u00a0' + no.toLocaleString(document.documentElement.lang, { useGrouping: false }));
    }
    hints.count(P.jok?.length); Soli.write($('moves'), moves); Soli.write($('time'), clock()); if ($('undo').disabled !== (!past.length || won)) $('undo').disabled = !past.length || won;
  }

   
  const run = (p, i) => {
    if (more) return more.run(P, p, i);
    const a = P[p].slice(i);
    if (!a.length || !up(a[0]) || (RUNS && p[0] === 'f')) return null;
    if (GRID) return a.length === 1 && (p[0] === 'q' ? bare(p) : p === 'waste' && G === 'pyramid') ? a : null;
    if (G === 'golf') return p[0] === 't' && a.length === 1 ? a : null;
    if ((G === 'yukon' || G === 'scorpion') && p[0] === 't') return a;
    if (regional && opt > 1 && a.length > 1) return null;
    if (p[0] !== 't') return i === P[p].length - 1 ? a : null;
    for (let k = 1; k < a.length; k++) if (r(a[k]) !== r(a[k - 1]) - 1 || (regional ? s(a[k]) === s(a[k - 1]) : G === 'spider' ? s(a[k]) !== s(a[k - 1]) : s(a[k]) % 2 === s(a[k - 1]) % 2)) return null;
    return a;
  };
  const room = (to) => (CELL.filter((c, i) => i < 5 - opt && !P[c].length).length + 1) * 2 ** TAB.filter((t) => !P[t].length && t !== to).length;
  function can(a, to, from) {
    if (more) return more.fits(P, a, to, from);
    const c = a[0], t = top(to);
    if (to === from) return false;
    if (G === 'pyramid') return to === 'out' ? r(c) === KING : (to === 'waste' || (to[0] === 'q' && P[to].length > 0 && bare(to))) && t !== undefined && r(c) + r(t) === KING;
    if (LADDER) { const x = r(top('waste')), gap = Math.abs(r(c) - x); return to === 'waste' && (from[0] === 't' || from[0] === 'q') && !(opt === 3 && x === 13) && (gap === 1 || (opt === 1 && gap === 12)); }
    if (to[0] === 'f') return !RUNS && a.length === 1 && (t === undefined ? r(c) === 1 : s(t) === s(c) && r(c) === r(t) + 1);
    if (to[0] === 'c') return a.length === 1 && t === undefined && Number(to[1]) < 5 - opt;
    if (to[0] !== 't' || (G === 'freecell' && a.length > room(to))) return false;
    if (t === undefined) return (regional && opt > 1) || (G !== 'klondike' && G !== 'yukon' && G !== 'scorpion') || r(c) === KING;
    return up(t) && r(t) === r(c) + 1 && (regional ? s(t) !== s(c) : G === 'spider' || (G === 'scorpion' || (G === 'yukon' && opt === 3) ? s(t) === s(c) : s(t) % 2 !== s(c) % 2));
  }
  function flip(p) { const t = top(p); if (p[0] === 't' && t < 0) P[p][P[p].length - 1] = -t; }
  function finish(p) {  
    const a = P[p], i = a.length - 13;
    if (!RUNS || i < 0 || r(a[i]) !== 13 || !strict(a.slice(i))) return;
    P[FND.find((f) => !P[f].length)].push(...a.splice(i)); flip(p);
     
    finish(p);
  }
  function put(from, i, to) {
    if (more) return more.put(P, [from, i, to]);
    if (G === 'pyramid') { const c = P[from].pop(); if (to !== 'out') P.out.push(P[to].pop()); P.out.push(c); return; }
    P[to].push(...P[from].splice(i)); flip(from); finish(from); finish(to);  
  }
  function move(from, i, to) {
    snap(); put(from, i, to); after([from,i,to]);
  }
  function after(move) {
    hints.changed(move);
    const late = rise(move);
    if (!practice) Soli.played();
    moves++; tick(); save(); follow(draw()); check();
    if (late.length) setTimeout(() => late.forEach((e) => { e.style.transitionDelay = ''; }), 500);
    if (practice && !busy) hints.next();
  }
   
   
   
  const ANY = ['yukon', 'russian', 'alaska', 'scorpion'].includes(G);
  const RISE = ['klondike', 'freecell', 'yukon', 'russian', 'alaska', 'doubleklondike', 'fortythieves', 'eightoff'].includes(G);
  function settle(move, seen) {
    for (let on = RISE && move?.[0][0] !== 'f'; on;) {
      on = false;
      for (const p of [...TAB, ...CELL]) {
        const t = top(p), f = t > 0 && r(t) < 3 && FND.find((x) => can([t], x, p));
        if (!f) continue;
        const i = P[p].length - 1;
        put(p, i, f); seen([p, i, f], t); on = true;
      }
    }
  }
   
  function lift(move) {
    const up = [];
    settle(move, (step, t) => up.push([...step, t]));
    return up;
  }
  const rise = (move) => look.rise === 'off' ? [] : lift(move).map((step) => {
    const e = els[id(step[3])];
    hints.changed(step);
    e.style.transitionDelay = '.16s';
    return e;
  });
  let autoTimer, beat = 0, halted = false;
   
  function goHome() {
    if (busy || halted) return;
    busy = true; beat = 0;
    autoTimer = setTimeout(auto, quiet ? 0 : 600);
  }
  const pulse = () => quiet ? 0 : Math.max(60, 150 - 5 * beat++);
  function stopHome() {
    if (!busy) return;
    clearTimeout(autoTimer); busy = 0;
    if (beat) { halted = true; hints.changed(); save(); stats(); }  
  }
   
  const counted = n => n-1 || 1;
  function reviewLoss() {
    const box = $('won');
    if (!retryMove || !moveIds.some(Number.isSafeInteger) || typeof Worker === 'undefined') return;
    stopReview();
     
    if (!pairReview) box.classList.add('asking');
    lookBack((i, n, pair) => {
      if (n != null) {
        const line = (exact ? retryMove[0] : H.still).replace('{}', counted(n)), button = document.createElement('button');
        button.id = 'retry-move';
        button.type = 'button';
        button.textContent = retryMove[1].replace('{}', counted(n));
        button.onclick = () => undo(past.length - i, pair);
        $('wonh').textContent = line;
        $('again').before(button);
        EndShow.present(T.ending,line,false,true,{direct:true});
      }
      if (Soli.keyboard) [...box.querySelectorAll('button')].find(e => e.offsetWidth)?.focus({ preventScroll:true });  
    });
  }
   
 
  function lookBack(tell) {
    try {
      const job = review = new Worker(cfg.hints);
      let last, pair;  
      const enough = () => {
        if (job !== review) return;
        const n = Number.isInteger(last) && moveIds[last];
        stopReview();
        if (!Number.isSafeInteger(n) || n < 1 || n > moves) tell(); else tell(last,n,pair);
      };
      reviewTimer = setTimeout(enough,2000);
      job.onerror = ev => { ev.preventDefault(); enough(); };
      job.onmessage = ({data}) => {
        if (job !== review) return;
        if (data?.soon) { last = data.at; return; }
         
        if (data) { last = data.at; pair = data.pair; if (data.way) remember(data.way, past[last]); }
        enough();
      };
      job.postMessage({review:true,explain:pairReview,...position(),ms:1700,scripts:cfg.rules,cfg:{game:G,seeds:!!extra,decks:!!regional}});
    } catch { stopReview(); tell(); }
  }
   
  function noWay() {
    if (won || busy || G === 'clock') return;
    flash([past.length ? $('undo') : $('new')]);
  }
  function rowEnd(line, win) {
    $('result').textContent = 'Deal ' + no + ' · ' + moves + ' moves · ' + more.progress(P) +
      ' ' + T.rowCount;
    EndShow.present(T.ending,line,win,true,{manual:true});
    requestAnimationFrame(fitRowEnd);
  }
  function fitRowEnd() {
    if (!board.classList.contains('finished') || !$('won').hidden) return;
    const bottom = board.getBoundingClientRect().bottom;
    const top = $('result-reason').getBoundingClientRect().top;
    if (bottom > innerHeight || top < 7)
      scrollBy({top:Math.min(top-7,bottom-innerHeight),behavior:'instant'});
  }
  function loss(card) {
    save(true);
    if (day && !practice && G!=='clock') Soli.finish(cfg.key || G,day);
    delete $('won').dataset.win;
    $('joker').hidden = true;
    clearInterval(timer); timer = 0;
    $('hint').disabled = true;
    if ($('solution')) $('solution').disabled = true;
    hints.changed();
    if ($('same')) $('same').hidden = !first();
    if ($('send')) $('send').hidden = true;
    $('result').textContent = $('all-points').textContent = '';
    $('wonh').textContent = T.lost;
    if (rows) return rowEnd(T.lost,false);
    if (card) els[id(card)].classList.add('decisive');
    EndShow.present(T.ending,T.lost,false,true,{direct:true});
    reviewLoss();
  }
  function check() {
    if (gone()) return win();
    if ((LADDER || GRID) && !available() && !P.jok?.length && !options().length)
      return loss(top('waste') || (G === 'pyramid' && top('out')));
    if (more) {
      if (G === 'clock' && !P.active) return loss(P.t12[0]);
      return more.finish(P) ? goHome() : blocked() && loss();
    }
    if (open()) goHome(); else if (blocked()) loss();
  }
   
  const open = () => G === 'klondike' ? !P.stock.length && !P.waste.length && TAB.every((t) => P[t].every(up))
    : (G === 'freecell' || G === 'yukon') && TAB.every((t) => P[t].every((c, k, a) => up(c) && (!k || r(a[k - 1]) >= r(c))));
   
  const legal = (p, i = P[p].length - 1) => {
    const a = run(p, i);
    return !!a && ALL.some((to) => to !== p && !(!i && G !== 'addiction' && to[0] === p[0] && !P[to].length) && can(a, to, p));
  };
   
  function blocked() {
    if (rows) return more.blocked(P);
    if (exact || G === 'clock' || P.jok?.length && (more || jokerMove())) return false;
    if (ALL.some((p) => p !== 'stock' && P[p].some((c, i) => up(c) && legal(p, i)))) return false;
    if (!P.waste) return !available();
    const now = P;
    let some = false;
    P = JSON.parse(JSON.stringify(P));
    for (let n = 2 * (P.stock.length + P.waste.length) + 3; n > 0 && !some && available(); n--) { turnStock(); some = P.waste.length > 0 && legal('waste'); }
    P = now;
    return !some;
  }
  function auto() {
    if (more) {
      if (!busy) return;
      const m = more.finish(P);
      if (m) { more.put(P, m); draw(); save(); if (gone()) return win(m[2]); autoTimer = setTimeout(auto, pulse()); return; }
      busy = false; return;
    }
    for (const p of [...TAB, ...CELL]) {
      const t = top(p); if (t === undefined) continue;
      const f = FND.find((x) => can([t], x, p));
      if (f) { P[f].push(P[p].pop()); draw(); if (FND.reduce((n, x) => n + P[x].length, 0) === N) return win(f); autoTimer = setTimeout(auto, pulse()); return; }
    }
    busy = 0; save();
  }
  function available() {
    if (more) return more.available(P);
    if (!P.stock) return false;
    if (P.stock.length) return G !== 'spider' || TAB.every((t) => P[t].length);
    return (G === 'klondike' || G === 'pyramid') && P.waste.length && (opt !== 3 || P.turns.length < 2);
  }
  function turnStock() {
    if (more) return more.put(P, ['stock']);
    if (G === 'klondike' || G === 'pyramid') {
      if (P.stock.length) for (let k = 0; k < drawSize() && P.stock.length; k++) P.waste.push(-P.stock.pop());
      else { P.turns.push(1); P.stock = P.waste.splice(0).reverse().map((c) => -c); }
    } else if (LADDER) P.waste.push(-P.stock.pop());
    else { TAB.forEach((t) => { if (P.stock.length) P[t].push(-P.stock.pop()); }); TAB.forEach(finish); }
  }
   
  let fade;
  function say(line, stay, calm) {
    hints.say(line, calm);
    clearTimeout(fade);
    if (stay) return;  
    fade = setTimeout(() => { if ($('hint-message').textContent === line) hints.say(''); }, 6000);
  }
  const shake = (list) => { if (!quiet) for (const e of list) e.animate({ translate: ['0', '-5px', '5px', '-4px', '3px', '0'] }, 300); };
  function refuse(p, i, to, blocked = false) {
    if (p?.[0] === 'f' && ['russian','alaska','doubleklondike','easthaven'].includes(G)) {
      say(T.home || 'Cards stay on the foundations.' + (past.length ? ' Use Undo to take back a move.' : ''));
      return;
    }
    if (!p || p[0] === 'f' || p === 'out') return;
    const { covered, suited, alternate, king, space, pair, adjacent } = cfg.refusals;
    const a = P[p].slice(i), c = a[0], column = to?.[0] === 't';
    if (!to) shake((blocked ? [c] : a).map((x) => els[id(x)]));
    let line;
    if (G === 'acesup') line = blocked ? T.rowTop : column ? T.rowEmpty : T.rowHigher;
    else if (G === 'clock' && P.active) line = T.clockPile.replace('{}', RANK[TAB.indexOf(P.active) + 1]);
    else if (G === 'addiction') line = r(c) === 2 ? T.two : T.gap;
    else if (LADDER && (!blocked || p === 'waste')) line = opt === 3 && r(top('waste')) === 13 ? cfg.refusals.stop : adjacent;
    else if (blocked && (GRID || G === 'golf' || c < 0 || p === 'waste' || p === 'reserve')) line = covered;
    else if (G === 'pyramid') line = pair;
    else if (G === 'crescent') line = blocked ? 'Move just the top card.' : 'Move up or down one rank in the same suit.';
    else if (blocked && (G === 'fortythieves' && opt === 3 || regional && opt > 1)) line = cfg.refusals.single;
    else if (blocked && G === 'canfield' && i) line = T.whole;
    else if (G === 'freecell' && !blocked && a.length > (column ? room(to) : room())) {
      line = space;
      if (opt === 4 && P.c0.length && a.length === 2) {
        line = H.clearCell;
        flash([...a,top('c0')].map(card => els[id(card)]));
      }
    }
    else if (G === 'eightoff' && !blocked && a.length > 1 + CELL.filter((x,k) => !P[x].length && (opt < 3 || k < 7)).length) line = space;
    else if (column && !P[to].length && r(c) !== KING &&
      (['klondike','doubleklondike','scorpion','yukon','russian','alaska'].includes(G) || G === 'eightoff' && opt > 1 || G === 'easthaven' && opt === 1)) line = king;
    else if (G === 'alaska') line = 'Move up or down one rank in the same suit.';
    else if (G === 'spider') line = blocked && opt > 1 ? cfg.refusals.group : cfg.refusals.lower;
    else if (!to || column) line = ['scorpion','russian','fortythieves','eightoff'].includes(G) || G === 'yukon' && opt === 3 ? suited : alternate;
    if (line) say(line);
  }
  function stockMessage() {
    const count = TAB.reduce((n, t) => n + P[t].length, 0);
    if (count >= COLS) return cfg.refusals.fill;
     
    if (count === COLS - 1 && P.jok?.length && jokerMove()?.p === 'stock')
      return cfg.joker + ' · ' + cfg.refusals.fill;
    return cfg.refusals.locked + (past.length ? cfg.retry : '');
  }
  function stock() {
    if (dealer || won || busy || grab) return;
    if (available()) { snap(); turnStock(); after(['stock']); }
    else if (G === 'easthaven' && P.stock.length) {
      showMove(more.choices(P).find(([p,i,t]) => i && t[0]==='t' && !P[t].length));
    }
    else if (G === 'spider' && P.stock.length) {
      say(stockMessage());
      flash(TAB.filter((t) => !P[t].length).map((g) => board.querySelector('[data-p="' + g + '"]')));
    } else if (P.waste?.length && !P.stock.length) {
      shake([slots.get('stock')]);
    }
  }
   
  function best(a, from, i) {
    const useful = (x) => !(G !== 'addiction' && i === 0 && x[0] === from[0] && !P[x].length) && can(a, x, from);
    if (G === 'acesup') return can(a,'out',from) ? 'out' : TAB.find(useful);
    if (more) return more.dest.filter(useful).sort((x, y) => {
      const rank = (x) => x[0] === 'f' ? 0 : x[0] === 'c' ? 3 : P[x].length ? 1 : 2;
      return rank(x) - rank(y);
    })[0];
    if (G === 'pyramid') return r(a[0]) === KING ? 'out' : [...Q, 'waste'].find((x) => can(a, x, from));
    if (LADDER) return can(a, 'waste', from) ? 'waste' : undefined;
    const f = FND.find(useful); if (f) return f;
    const t = TAB.filter(useful);
    const rank = x => {
      if (!P[x].length) return 2;
      if (G !== 'spider') return 0;
      if (s(top(x)) !== s(a[0])) return 1;
      let first = P[x].length - 1;
      while (first && strict(P[x].slice(first-1))) first--;
      return first - P[x].length;
    };
     
     
    return t.sort((x, y) => rank(x) - rank(y))[0] || (from[0] === 'f' && !i ? undefined : CELL.find(useful));
  }
  function jokerMove() {
    const where = (n) => ALL.find((p) => p[0] !== 'f' && P[p].some((x) => Math.abs(x) === n)); let go = null;
    if (GRID) { const q = Q.filter((x) => P[x].length && bare(x))[0]; if (q) go = { n: top(q), p: q, to: G === 'pyramid' ? 'out' : 'waste' }; }
    else if (G === 'golf') { const t = [...TAB].sort((x, y) => P[y].length - P[x].length)[0]; if (P[t].length) go = { n: top(t), p: t, to: 'waste' }; }
    else if (RUNS) {
      for (const t of TAB) {
        const c = top(t); if (c === undefined || r(c) === 1) continue;
        let i = P[t].length - 1; while (i > 0 && run(t, i - 1)) i--;
        for (let n = 1; n <= N; n++) { const p = s(n) === s(c) && r(n) === r(c) - 1 && where(n); if (p && p !== t && (!go || P[t].length - i > go.len)) go = { n, p, to: t, len: P[t].length - i }; }
      }
    } else {
      let first;
      for (let q = 0; q < 4; q++) {
        const f = FND.find((x) => P[x].length && s(top(x)) === q) || FND.find((x) => !P[x].length), k = P[f].length, n = q * KING + k + 1, p = k < KING && where(n);
         
        const at = p && ALL.indexOf(p) * 60 + P[p].findIndex((x) => Math.abs(x) === n);
        if (p && (!go || k < go.k || k === go.k && at < first)) { go = { n, p, to: f, k }; first = at; }
      }
    }
    return go;
  }
   
  function joker() {
    if (won || busy || grab || !P.jok?.length) return;
    snap();
    if (!useJoker()) { past.pop(); moveIds.length = Math.min(moveIds.length, past.length); return; }
    if (quiet) return after(['joker']);
    const j = $('joker'); j.hidden = false; j.animate([{ opacity: 0, transform: 'translate(-50%,-30%) rotate(-14deg) scale(.7)' }, { opacity: 1, transform: 'translate(-50%,-50%) rotate(0deg)', offset: 0.2 }, { opacity: 1, transform: 'translate(-50%,-50%) rotate(2deg)', offset: 0.75 }, { opacity: 0, transform: 'translate(-50%,-80%) rotate(9deg) scale(.9)' }], { duration: 1500, easing: 'ease-out' }).onfinish = () => { j.hidden = true; };
    after(['joker']);
  }
  const sits = (p, i) => i > 0 && up(P[p][i - 1]) && r(P[p][i - 1]) === r(P[p][i]) + 1 && (G === 'scorpion' ? s(P[p][i - 1]) === s(P[p][i]) : s(P[p][i - 1]) % 2 !== s(P[p][i]) % 2);
  function options() {
    const list = [];
    for (const p of ['waste', ...TAB, ...CELL, ...Q]) {
      if (!P[p]) continue;
      for (let i = p[0] === 't' ? 0 : P[p].length - 1; i < P[p].length; i++) {
        const a = i >= 0 && run(p, i); if (!a) continue;
        const to = best(a, p, i); if (!to || to[0] === 'c') continue;
        const opens = p[0] === 't' && i > 0 && !up(P[p][i - 1]);
        list.push({ a, p, i, to, v: to[0] === 'f' ? 4 : opens ? 5 : p === 'waste' ? 3 : G === 'spider' && top(to) && s(top(to)) === s(a[0]) ? 3 : GRID || G === 'golf' ? 2 : (G === 'yukon' || G === 'scorpion') && i > 0 ? (sits(p, i) ? 0 : 1) : i === 0 ? 2 : 0 });
      }
    }
    return list.filter((x) => x.v);
  }
  function useJoker() {
    if (more) return !!P.jok?.length && packJoker(G, more, P) && !!P.jok.pop();
    const go = P.jok?.length && jokerMove();
    if (!go) return false;
    P.jok.pop();
    P[go.p].splice(P[go.p].findIndex((x) => Math.abs(x) === go.n), 1);
    P[go.to].push(go.n); flip(go.p); finish(go.p); finish(go.to);
    return true;
  }
   
 
  const wins = (way) => way.every(step) && (homeward(), gone());
   
  function step([p, i, to]) {
    if (p === 'joker') return useJoker();
    if (p === 'stock') { if (!available()) return false; turnStock(); return true; }
    const a = P[p] && i >= 0 && run(p, i);
    if (!a || !can(a, to, p)) return false;
    put(p, i, to); return true;
  }
   
 
 
  function replayed(line, rise, part) {
    const now = P, plain = JSON.parse(JSON.stringify(P)), here = JSON.parse(JSON.stringify(P)), way = [];
    let ok = true;
    for (const m of line) {
      const c = m[2] && plain[m[0]]?.[m[1]]; let [p, , to] = m;
      P = plain;
      if (!step(m)) { ok = false; break; }
      P = here;
      if (to) {
        if (p[0] === 'f') p = FND.find((f) => top(f) === c);
        if (!p || P[p][m[1]] !== c) continue;
        if (to[0] === 'f') to = FND.find((f) => can([c], f, p));
        if (!to) continue;
      }
      const real = to ? [p, m[1], to] : m;
      if (!step(real)) continue;
      way.push(real);
      if (rise) settle(real, (x) => way.push(x));
    }
    P = here;
    if (ok && !part) { way.push(...homeward()); ok = gone(); }
    P = now;
    return ok ? way : null;
  }
   
  function homeward() {
    const way = [];
    if (more) for (let m; !more.won(P) && (m = more.finish(P));) { way.push(m.slice(0, 3)); more.put(P, m); }
    for (let on = !more; on;) {
      on = false;
      for (const p of [...TAB, ...CELL]) { const t = top(p), f = t !== undefined && FND.find((x) => can([t], x, p)); if (f) { way.push([p, P[p].length - 1, f]); put(...way.at(-1)); on = true; } }
    }
    return way;
  }
   
  function walk(way, lifts) {
    const steps = [], seen = JSON.parse(JSON.stringify(P));  
    for (const [p, i, to] of way) {
      const card = seen[p]?.[i];
      if (card === undefined || !seen[to]) return;
      seen[to].push(...seen[p].splice(i));
      if (open()) break;
      const from = ALL.find((x) => P[x].includes(card)), k = P[from].indexOf(card);
      if (from[0] === 'f' && p[0] !== 'f') continue;  
      const a = run(from, k), goal = a && to[0] === 'f' ? FND.find((x) => can(a, x, from)) : to;
      if (!a || !goal || !can(a, goal, from)) return;
      put(from, k, goal);
      const move = [from, k, goal];
      steps.push(move, ...lifts ? lift(move) : []);
    }
    return steps.length && wins([]) ? steps : undefined;
  }
   
  if (level) return {
    prepare, shuffle, fourSuits, bank:dailyBank(), TAB, CELL, FND, Q, KING, SPOT, more, run, can, gone, r, s, available, stockMessage, jokerMove, wins, walk, step, homeward, through, replayed,
    use(position) { P = position; },
     
    settle(move) { const way = []; settle(move, (step) => way.push(step)); return way; },
     
     
    moves() {
      const home = [], on = [], gap = [];
      if (available()) home.push(['stock']);
      if (P.jok?.length && (more || jokerMove())) home.push(['joker']);
      for (const p of [...(P.waste ? ['waste'] : []), ...TAB, ...CELL, ...FND]) for (let i = P[p].length - 1; i >= 0; i--) {
        const a = run(p, i); if (!a) break;
        for (const to of rows ? more.dest : [...FND, ...TAB, ...CELL]) if (can(a, to, p)) (to[0] === 'f' ? home : P[to].length ? on : gap).push([p, i, to]);
      }
      return [...home, ...on, ...gap];
    },
    play([p, i, to]) { if (p === 'stock') turnStock(); else if (p === 'joker') return useJoker(); else put(p, i, to); },
     
    hand(n) { lay(n); return P; },
    plain(tries, rnd, any) { return lost(tries, rnd, any) < tries && line; },
     
 
    dressed(n, day) {
      if (day) prepare(day); else lay(n);
      const from = P, column = Object.fromEntries(order.map((t, i) => [t, TAB[i]])), name = day ? 'd' + [chosen].flat()[0] : (n - 1) % BLOCK + 1;
      if (day) plainDeal(chosen, day); else lay(name);
      return { name:String(name), from, base:P, column };
    }
  };
  let shown, picked, retryPair, lit = [];  
   
  const ground = () => {
    const row = $('hint-message').closest('.solitaire-status'); if (!row) return;
    const a = row.getBoundingClientRect(), b = board.getBoundingClientRect(), x = a.left - b.left, y = a.top - b.top;
    row.classList.toggle('over', laid.some((c, i) => !els[i].hidden && c.x + geo.cw > x && c.x < x + a.width && c.y + geo.ch > y - 4 && c.y < y + a.height));
  };
  addEventListener('scroll', () => { if ($('hint-message').matches('.speaking:not(.calm)')) ground(); }, { passive:true });
  const quietly = () => { if (picked) clearHint(); };
  function clearHint() {
    lit.forEach(e => { e.classList.remove('hint','pair','opens','suggest'); e.removeAttribute('aria-pressed'); });
    lit = []; shown = picked = null;
  }
  function flash(list) {
    clearHint();
    lit = list.filter(Boolean);
    lit.forEach(e => e.classList.add('hint'));
  }
   
  function showMove([p,i,to]) {
    const target = t => P[t].length ? els[id(top(t))] : board.querySelector('.slot[data-p="' + t + '"]');
    const from = p==='stock' ? P.stock ? slots.get(p) : $('turn') : els[id(P[p][i])];
    if (Soli.keyboard && document.activeElement===$('hint') && from) {
      for (const e of targets) e.tabIndex=e===from?0:-1;
      from.focus();
      if (to) Soli.speak(from.ariaLabel,'→ '+place(to));
    }
    if (rows && geo.flat) Soli.show(true);
    if (p === 'stock' && rows) {
      flash([target(p), ...TAB.slice(0,P.stock.length).map(target)]);
      target(p).classList.add('suggest');
      return;
    }
    if (p === 'stock') return flash([P.stock ? target(p) : $('turn')]);
    flash([...P[p].slice(i).map(c => els[id(c)]), to === 'out' && !rows ? null : target(to)]);
    if (rows) lit.slice(0,-1).forEach(e => e.classList.add('suggest'));
    shown = [p,i,to];
  }
   
   
  const position = () => ({ P, past, level:opt, known:trails, rise:RISE && look.rise !== 'off', ways:file(), no, day });
   
  const file = () => (no ? !reduced() && proven(no) : day && dailyBank()) ? cfg.ways?.[opt - 1] : undefined;
   
  function found(line) {
    const now = P, end = JSON.stringify(line).slice(1);
    P = JSON.parse(JSON.stringify(P));
    const yes = wins(line);
    P = now;
    if (yes && !trails.some((k) => JSON.stringify(k.way).endsWith(end))) { remember(line); save(); }
  }
  const hints = hintButtonFor(cfg, () => {
    if (dealer || won || busy || grab) return;
    helped = 1;
    if (retryPair) {
      const {move,free} = retryPair;
      showMove(move);
      lit.forEach(e => e.classList.add('pair'));
      const next = els[id(top(free))];
      next.classList.add('opens');
      lit.push(next);
      return;
    }
    save();
    return { ...position(), step:reduced() ? verified()?.next(no,P) : undefined };
  }, showMove, () => { retryPair = null; clearHint(); }, joker, noWay, ground, { found, file });
  function undo(count = 1, pair) {
    if (dealer || count < 1 || count > past.length || won || grab) return;
    stopHome(); halted = false; helped = 1;
    if (board.classList.contains('finished')) {
      resetEnd();
      board.querySelector('.decisive')?.classList.remove('decisive');
    }
    hints.changed();
    P = JSON.parse(past[past.length-count]);
    retryPair = pair;
    past.length -= count;
    if (retryMove) moveIds.length = past.length;
    if (G === 'clock') P.jok = [];
     
    tick(); moves = Math.max(0,moves-count); save(); draw();
  }

   
   
  const signs = regional && [
    '<path fill="#16559b" d="M12 0l4 5-1 10H9L8 5z"/><path fill="#103862" d="M3 13h18v4h-7v4h1v3H9v-3h1v-4H3z"/>',
    '<path fill="#b22225" d="M2 2h20c-1 9-3 12-8 13v4l6 2v2H4v-2l6-2v-4C5 14 3 11 2 2"/>',
    '<path fill="#216526" d="M2 20L12 7l1-4 5-2 4 3-1 6-5 3-4 1-7 10zM8 11Q2 10 3 4q6 0 5 7m5 5q5-2 8 3-6 3-8-3"/>',
    '<circle cx="12" cy="12" r="10" stroke="#92550b" stroke-width="2.5" fill="#ffca16"/><circle cx="12" cy="12" r="5" fill="#a9630a"/>',
  ].map((path) => `<svg viewBox="0 0 24 24" aria-hidden="true">${path}</svg>`);
   
  const deckKey = 'solicards-deck-' + Soli.edition;
   
  let pack = regional && (!cfg.own && (regional.find((d) => d.id === localStorage.getItem(deckKey)) || regional.find((d) => d.home?.split(' ').includes(globalThis.soliCountry))) || regional[0]);
  const number = (n) => pack.indices?.[n - 1] ?? n;
   
  const print = () => innerWidth <= 900 && pack.light || pack.src;
  function dress() {
    root.style.setProperty('--deck', `url(${print()})`); Soli.back(pack);
    root.style.setProperty('--ratio', pack.ratio); art = false; deck.src = print();
    sty.querySelector('[data-v="big"]').innerHTML = number(9) + signs[0];
    document.querySelectorAll('.leaflet > [style]').forEach((el) => {
      el.style.setProperty('--sheet', `url(${print()})`);
      el.style.setProperty('--reverse', `url(${pack.back})`);
      el.style.setProperty('--proportion', pack.ratio);
    });
  }
   
  let laid = [];
  const mark = (e, name, value) => { if (value == null) { if (e.hasAttribute(name)) e.removeAttribute(name); } else if (e.getAttribute(name) !== String(value)) e.setAttribute(name, value); };
  let faceLevel;
  function faces() {
    laid = Array.from({ length: N }, () => ({}));
    if (more) CELL.forEach((c,i) => slots.get(c).classList.toggle('off', opt === 3 && i === 7));
    for (let i = 0; i < N; i++) {
      const c = i + 1, e = els[i], red = s(c) % 2, pic = r(c) > 10;
      if (regional) {
        const name = [pack.ranks[r(c) - 1], pack.of, pack.suits[s(c)]].join(' ');
        e.className = 'card'; e.dataset.name = name;
        e.innerHTML = `<i class="face" style="--r:${r(c) - 1};--s:${s(c)}" title="${name}"><b>${number(r(c))}${signs[s(c)]}</b><em>${signs[s(c)]}</em></i><i class="back"></i>`;
        continue;
      }
       
       
      const keep = e.childElementCount === 2 && !e.classList.contains('up') && (G !== 'spider' || faceLevel === opt);
      e.className = `card${red ? ' red' : ''}${pic ? ' pic' : ''}`;
      if (keep) continue;
      const rank = cfg.access.ranks[r(c)-1], suit = cfg.access.suits[s(c)];
      e.dataset.name = cfg.access.order === 'sr' ? [suit,rank].join(cfg.access.join ?? ' ')
        : [rank,cfg.access.of,suit].filter(Boolean).join(' ');
      e.innerHTML = `<i class="face" style="--r:${r(c) - 1};--s:${s(c)}"><b>${RANK[r(c)]}</b><u>${SUIT[s(c)]}</u><em>${pic ? RANK[r(c)] : SUIT[s(c)]}</em></i><i class="back"></i>`;
    }
    faceLevel = opt;
  }
   
  const sided = () => ALL.includes('stock') && !['crescent', 'addiction', 'clock', 'tripeaks'].includes(G);
  function layout() {
    const cols = G === 'addiction' && board.clientWidth < 590 ? 7 : COLS;
     
     
    const flat = Soli.sideways(), fan = G === 'doubleklondike' && more.draw === 3;
    const tallness = flat ? { addiction: 6.4, crescent: 7.5, eightoff: 7 }[G] || (fan ? 6.6 : 5.5) : 6;
     
    const lone = flat && G === 'spider';
    const minWidth = flat ? (G === 'crescent' ? 37 : fan ? 42 : lone ? 40 : 46) : regional ? 58 : 84.5;
     
     
    const place = (e) => e.getBoundingClientRect().top + scrollY;
    const upper = flat || document.body.classList.contains('embed') ? 0 : Math.max(0, Math.min(place($('style')), place($('new'))) - 4);
    const header = regional ? upper : 0;
    const W = board.clientWidth, from = board.getBoundingClientRect().top + scrollY, available = Soli.height() - from;
    const large = look.size === 'large', slim = !flat && W < 590;
     
    const foot = flat ? (GRID ? 68 : 40) : W > 1120 ? 50 : 92;
    const room = (available - foot) / tallness;
     
    const spacing = slim ? (large ? 1.5 : RUNS ? 1.6 : 2) : Math.max(3, Math.min(20, W * .012, (W - cols * 40) / (cols - 1)));
     
     
    const extraBank = flat && ['fortythieves', 'doubleklondike', 'eightoff'].includes(G)
      && W >= (cols + 3) * Math.max(room, minWidth) + (cols + 2) * 6;
    const banks = extraBank || G === 'freecell' || G === 'klondike' && flat;
    const sideCols = cols + (extraBank ? 3 : lone ? 1 : 2);
    const sideWidth = (W - (sideCols - 1) * 6) / sideCols;
    const useEdges = ((banks || RUNS) && available < 810 || RUNS && W > 1400) && sideWidth >= minWidth;
    let limit = Math.max(minWidth, Math.min(128, regional ? room * 1.454 / pack.ratio : room));
    if (G === 'acesup' && slim) limit = Math.min(78,limit);
    if (G === 'clock') limit = Math.max(flat ? 38 : 55, room * .66);
    if (G === 'addiction') {
      limit = flat ? Math.min(78, room) : W > 1120 ? 96 : 78;
       
      if (cols === 7) limit = Math.max(36, Math.min(52, (innerHeight - 222) / 11.63));
    }
    const most = Math.min(useEdges ? sideWidth : Infinity, (W - spacing * (cols - 1)) / cols), wider = most > limit + 1;
    if (large && G !== 'clock') limit *= 1.18;
    const cw = Math.min(most, limit), ch = cw * (pack?.ratio || 1.454);
    const jumbo = !regional && (cw < 84 || !art || G === 'addiction' || look.cards === 'big');
    const printed = regional && !jumbo;
    const poker = !regional && look.cards === 'holdem' && cw >= 34;  
     
    const number = (least) => Math.max(Math.min(least, cw * .56), Math.min(flat ? 20 : 60, cw * .4));
    const rank = regional || !jumbo ? cw * (regional ? .41 : .23) : number(large ? 24 : 20);
     
     
    const lip = Math.max(regional || !jumbo ? 24 : 0, Math.ceil(poker ? cw * .33 : 0), Math.ceil(printed ? ch * (pack.indices ? .2 : .25) : regional ? cw * .49 + 5 : jumbo ? rank * .92 + 4 : cw * .25 + 3));
    const tight = Math.min(lip, Math.ceil(printed ? lip * .8 : regional ? cw * .4 + 3 : rank * .76 + 3));
    const side = useEdges || ((G === 'yukon' || G === 'russian' || G === 'alaska' || G === 'eightoff') && sideWidth >= cw);
    const span = side ? sideCols : cols;
    const gap = Math.min(spacing, (W - cw * span) / (span - 1));
    const left = !side ? 0 : G === 'eightoff' && extraBank ? 2 : banks || RUNS && !lone ? 1 : 0;
    const x0 = (W - (cw * span + gap * (span - 1))) / 2 + left * (cw + gap), x = (i) => x0 + i * (cw + gap);
    const y1 = side ? 0 : ch + Math.max(RUNS ? 8 : 14, gap * 1.6) + (regional && !printed && G === 'klondike' && drawSize() === 3 ? lip * 2 : 0), at = {};
    if (G === 'klondike' || G === 'golf') { at.stock = [x(0), 0]; at.waste = [x(1), 0]; }
    if (G === 'klondike' || G === 'yukon') FND.forEach((f, i) => { at[f] = [x(3 + i), 0]; });
    if (GRID) {
       
      const peaks = G === 'tripeaks', step = ch * (peaks && !flat && cw < 60 ? .66 : printed ? Math.max(.46, Math.min(.58, (available - foot - ch) / 6 / ch)) : .46);
      const low = peaks ? 3 * step + ch + 3 * gap : 0;
      at.stock = [x(peaks ? 4 : 0), low]; at.waste = [x(peaks ? 5 : 1), low]; at.out = [x(6), 0];
      SPOT.forEach(([a, b], i) => { at[`q${i}`] = [x(a), b * step]; });
    }
    if (RUNS) {
      at.stock = [x(side ? cols : cols - 1), 0];
      const under = ch * 1.1 + 36, each = Math.min(lip, (available - under - ch - 6) / 7);
      FND.forEach((f, i) => { at[f] = !side ? [x(i), 0] : lone ? [at.stock[0], under + i * each] : [x(-1), i * Math.max(lip, ch * .36)]; });
    }
    if (G === 'freecell') { CELL.forEach((c, i) => { at[c] = [x(i), 0]; }); FND.forEach((f, i) => { at[f] = [x(4 + i), 0]; }); }
    TAB.forEach((t, i) => { at[t] = [x(i), y1]; });
    let bottom = more && packLayout(G, more, at, x, cw, ch, gap, cols, lip);
    if (side && RUNS) bottom = at[FND.at(-1)][1] + ch;
    if (side && banks) {
       
       
      const row = ch + Math.min(gap, Math.max(4, (available - (flat ? 6 : 50) - 4 * ch) / 3));
      const bank = CELL.length ? CELL : ['stock', 'waste'];
      bank.forEach((p,i) => { at[p] = [x(-left + Math.floor(i / 4)), i % 4 * row]; });
      FND.forEach((p,i) => { at[p] = [x(cols + Math.floor(i / 4)), i % 4 * row]; });
      if (extraBank) TAB.forEach((p,i) => { at[p] = [x(i + (cols - TAB.length) / 2), 0]; });
      bottom = 3 * row + ch;
    } else if (side && !RUNS) {
      const row = ch + gap;
      FND.forEach((f, i) => { at[f] = [x(cols + i % 2), Math.floor(i / 2) * row]; });
      CELL.forEach((c, i) => { at[c] = [x(i), 0]; });
      TAB.forEach((t, i) => { at[t] = [x(i), CELL.length ? row : 0]; });
      bottom = row + ch;
    }
     
     
    if (W >= 590 && W < 900 && available > W && (GRID || G === 'addiction' || G === 'crescent')) {
      const height = bottom || Math.max(at.q27[1], at.stock[1]) + ch;
      const inset = Math.max(0, (innerHeight * .56 - height - 10) / 2);
      for (const point of Object.values(at)) point[1] += inset;
      if (bottom) bottom += inset;
    }
     
    const beside = printed && at.f0 && at.waste ? (at.f0[0] - at.waste[0]) / cw / 4 : regional ? .43 : G === 'doubleklondike' ? 0 : .5;
     
    const home = at.stock && at.stock[0] < W / 2 ? 'left' : 'right', turned = !!at.stock && !!look.side && look.side !== home && sided();
    if (turned) {
      const fanned = !side && at.waste && (more ? more.draw === 3 : G === 'klondike' && drawSize() === 3) ? cw * beside * 2 : 0;
      const across = TAB.map((t) => W - cw - at[t][0]).reverse();
      for (const p in at) if (p[0] !== 't' && p[0] !== 'q') at[p] = [W - cw - at[p][0] - (p === 'waste' ? fanned : 0), at[p][1]];
      TAB.forEach((t, i) => { at[t] = [across[i], at[t][1]]; });
    }
    board.style.setProperty('--rank', `${rank}px`);
    board.classList.toggle('indexed', !regional);
    board.classList.toggle('jumbo', jumbo); Soli.styleRow('cards', !regional && (cw >= 84 || Soli.real(cw)), !regional, G !== 'spider' || opt > 2);
     
    geo = { larger: wider || !regional && jumbo && number(24) > number(20) + 1, W, cw, ch, at, y1, bottom, side, available: available + header, buttons: upper - header, limit: upper, poker, lone: lone && side, from, flat, jumbo, printed, lip, tight, rank, beside, way: at.stock && at.stock[0] < W / 2 ? 1 : -1 };
    board.style.setProperty('--cw', `${cw}px`); board.style.setProperty('--ch', `${ch}px`);
    if (G === 'freecell') {
      board.dataset.cells = 5-opt;
      CELL.forEach((c,i) => {
        const slot = slots.get(c);
        if (i >= 5-opt) slot.remove();
        else if (!slot.isConnected) board.append(slot);
      });
    }
    document.querySelectorAll('.slot').forEach((e) => { const [a, b] = at[e.dataset.p]; e.style.transform = `translate(${a}px,${b}px)`; });
  }
   
  let targets = [], selected;
  const slots = new Map();
  function deselect() {
    if (selected && G === 'easthaven')
      board.querySelectorAll('.selected-run').forEach(e => e.classList.remove('selected-run'));
    selected?.removeAttribute('aria-pressed');
    selected = null;
  }
  const place = p => G==='acesup' && p==='out' ? T.rowOut : p==='out' || p==='reserve' ? cfg.access.styles.cards :
    cfg.access[p] || (cfg.access[p[0]] || cfg.access.t)+' '+(Number(p.slice(1))+1);
  function keyboardTargets(resizing) {
    if (!resizing) deselect();
    targets = [];
    const active = document.activeElement;
    for (const p of ALL) {
      const slot = slots.get(p), a = P[p], kind = p[0], location = place(p);
      if (kind==='c' && G==='freecell' && Number(p[1])>=5-opt) continue;
      const empty = !a.length && !slot.classList.contains('off') &&
        (kind==='t' || kind==='c' || kind==='f' && !RUNS);
      const stock = p==='stock';
      mark(slot,'role',stock || empty ? 'button' : null);
      mark(slot,'aria-label',stock ? location+' · '+a.length : empty ? location : null);
      if (stock || empty) targets.push(slot); else mark(slot,'tabindex',null);
      a.forEach((card,i) => {
        const e = els[id(card)];
        const visible = up(card) && !stock && p !== 'out' && (kind==='q' || kind==='t' || i===a.length-1 || p==='waste' && drawSize()===3 && i>=a.length-3);
        const playable = visible && run(p,i);
        mark(e,'aria-hidden',!visible);
        mark(e,'role',playable ? 'button' : 'img');
        if (!playable) mark(e,'tabindex',null);
        mark(e,'aria-label',visible ? e.dataset.name+' · '+location : null);
        if (playable) targets.push(e);
      });
    }
    const current = targets.includes(active) ? active : targets.find(e=>e.dataset.p===active?.dataset?.p) || targets[0];
    for (const e of targets) mark(e,'tabindex',e===current ? 0 : -1);
    if (current && board.contains(active) && active!==current) current.focus();
  }
  function activate(e, pick) {
    if (dealer || won || busy || grab || !targets.includes(e) || rows && board.classList.contains('finished')) return;
    const {p,i} = e.dataset, from = selected?.dataset, before = moves;
     
    const tell = (name,to) => { if (moves!==before && !won) Soli.speak(name,'→ '+place(to)); };
    deselect();
    if (from) {
      if (p===from.p) return;
      const a = run(from.p,+from.i);
      if (a && can(a,p,from.p)) { move(from.p,+from.i,p); tell(from.name,p); }
      else refuse(from.p,+from.i,p);
    } else if (p==='stock') {
      stock();
      if (moves!==before && !won) Soli.speak(P.waste?.length ? els[id(top('waste'))].ariaLabel : slots.get(p).ariaLabel);
    } else if (i!=null) {
      if (pick) {
        selected=e;
        if (G === 'easthaven')
          for (const c of P[p].slice(+i)) els[id(c)].classList.add('selected-run');
        e.setAttribute('aria-pressed','true');
      } else {
        const to = tap(run(p,+i),p,+i);
        if (to) tell(e.dataset.name,to);
      }
    }
  }
  board.addEventListener('keydown', ev => {
    const i = targets.indexOf(ev.target);
    if (i<0 || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    const n = targets.length;
    const next = {ArrowLeft:i-1,ArrowUp:i-1,ArrowRight:i+1,ArrowDown:i+1,Home:0,End:n-1}[ev.key];
    if (next!=null) {
      ev.preventDefault();
      targets[i].tabIndex=-1;
      const to = targets[(next+n)%n];
      to.tabIndex=0;
      to.focus();
    } else if (ev.key==='Escape') deselect();
    else if (ev.key==='Enter' || ev.key===' ') {
      ev.preventDefault();
      if (!ev.repeat) activate(ev.target,ev.key===' ' && G!=='clock');
    }
  });
  board.addEventListener('click', ev => {
    if (!ev.detail) activate(ev.target.closest('[role=button]'),false);
  });
   
   
  const stockCount = ALL.includes('stock') && (!T.count || G === 'canfield') && document.createElement('span');
  if (stockCount) {
    stockCount.className = 'stock-count';
    stockCount.setAttribute('aria-hidden','true');
  }
  let lowest = 0;  
  function draw(resizing = false) {
    if (dealer && !dealer.shown) return;  
    const { cw, ch, at, y1, lip, tight, beside } = geo; let low = geo.bottom || (GRID ? Math.max(at.q27[1], at.stock[1]) + ch : y1 + ch);
     
     
    const y0 = at.t0?.[1] || 0, tall = Math.max(ch * 2.1, geo.available - (geo.flat ? 40 : 66) - y0), full = Math.max(tall, geo.available - 8 - y0), most = full + geo.buttons;
     
     
    const large = geo.jumbo && !regional, whole = (geo.rank - .01) * 1.02 + 2;
    const open = Math.max(lip, !geo.flat && matchMedia('(pointer:coarse)').matches ? 40 : 0, geo.printed ? ch * .42 : (geo.jumbo || geo.poker) && !geo.flat ? Math.max(32, ch * .4) : ch * .29);
    for (const p of ALL) {
      const a = P[p], [x, y] = at[p], isT = p[0] === 't' && !['clock', 'crescent', 'addiction'].includes(G);
      let hidden = 0;
      if (isT) while (hidden < a.length - 1 && !up(a[hidden])) hidden++;
      const faces = isT ? a.length - 1 - hidden : 0;
      const back = hidden ? Math.max(5, Math.min(8, (full - ch - faces * tight) / hidden), Math.min(ch * .13, (tall - ch - faces * lip) / hidden)) : 0;
      const each = (space) => (space - ch - hidden * back) / faces;
      const step = rows && large && faces > 0 ? Math.max(14,Math.min(open,each(tall))) :
        faces > 0 ? Math.max(Math.min(open, each(tall)), Math.min(lip, each(full)), Math.min(tight, each(most)), geo.flat ? (ANY ? tight : 10) : 12) : 0;
      const close = large && step && step < whole ? Math.max(12, Math.round((step - 2) / .102) / 10) : 0;
      let dy = 0; const fan = p === 'waste' && (more ? more.draw === 3 : G === 'klondike' && drawSize() === 3) ? Math.max(0, a.length - 3) : -1;
      a.forEach((c, i) => {
        const e = els[id(c)], spread = fan < 0 ? 0 : Math.max(0, i - fan);
        const deals = G === 'spider' && p === 'stock' ? Math.floor(i / 10) : 0;
        const dx = (geo.side ? 0 : spread) * cw * beside + (geo.side ? 0 : deals * cw * .12 * geo.way);
        const offset = geo.side ? deals * ch * .1 + spread * (geo.printed ? ch * .4 : lip) : regional && !geo.printed || G === 'doubleklondike' ? spread * lip : 0;
        const was = laid[id(c)], left = x + dx, up_ = up(c), deep = !isT && a.length - i > 4 && !(G === 'spider' && p === 'stock' && i % 10 === 9);  
        const z = i + 1 + (RUNS && p[0] === 'f' ? FND.indexOf(p) * 13 : 0) + (p[0] === 'q' ? SPOT[p.slice(1)][1] : 0);
        if (was.x !== left || was.y !== y + dy + offset) e.style.transform = `translate(${was.x = left}px,${was.y = y + dy + offset}px)`;
        if (was.z !== z) {
          e.style.zIndex = was.z = z;
          if (G === 'easthaven') e.style.setProperty('--pile-order',z);
        }
        if (was.up !== up_) e.classList.toggle('up', was.up = up_);
        if (was.deep !== deep) e.classList.toggle('deep', was.deep = deep);
        const inSight = geo.poker && i < a.length - 1 && (isT ? step : geo.side && fan >= 0 && i >= fan ? lip : 0);  
        const head = up_ && (isT ? i < a.length - 1 : p[0] === 'q' ? !bare(p) : !!inSight);  
        if (was.head !== head) e.classList.toggle('topcut', was.head = head);
        const small = isT && head ? close : 0;
        if ((was.inSight || 0) !== (inSight || 0)) { was.inSight = inSight; inSight ? e.style.setProperty('--head', inSight + 'px') : e.style.removeProperty('--head'); }
        if ((was.small || 0) !== small) { was.small = small; small ? e.style.setProperty('--close', small + 'px') : e.style.removeProperty('--close'); }
        if (!regional && (G === 'klondike' || G === 'canfield')) {
          const covered = !geo.side && fan >= 0 && i < a.length - 1;
          if (was.covered !== covered) e.classList.toggle('covered', was.covered = covered);
        }
        was.seen = isT || p[0] === 'q' || i === a.length - 1 || fan >= 0 && i >= fan;  
        if (was.p !== p) e.dataset.p = was.p = p;
        if (was.i !== i) e.dataset.i = was.i = i;
        if (geo.side && !isT) low = Math.max(low, y + offset + ch);
        if (isT) { low = Math.max(low, y + dy + ch); dy += up(c) ? step : back; }
      });
    }
    if (more) {
      els.forEach((e, i) => { if (G === 'addiction') e.hidden = P.out.includes(i + 1); });
      const slot = (p) => board.querySelector('.slot[data-p="' + p + '"]');
      if (P.stock) slot('stock').classList.toggle('spent', !more.available(P));
      if (G === 'canfield') FND.forEach((f) => { slot(f).dataset.rank = RANK[r(P.f0[0])]; });
      if ($('turn')) {
        const left = more.left(P);
        $('turn').textContent = G === 'crescent' ? `${T.turn} piles (${left} left)` : T.turn + ' · ' + left;
        $('turn').disabled = !more.available(P);
      }
      if (G === 'crescent') {
        TAB.forEach((p) => {
          const n = P[p].length;
          slot(p).dataset.rank = n || '';
        });
        const row = at[FND[0]][1] === at[FND[4]][1];  
        FND.forEach((p, i) => { slot(p).dataset.rank = i === 0 ? RANK[13] + ' → ' + RANK[1] : i === (row ? 7 : 4) ? RANK[1] + ' → ' + RANK[13] : ''; slot(p).classList.toggle('far', row && i === 7); });
      }
      if (G === 'clock') {
        els.forEach((e) => e.classList.remove('active'));
        TAB.forEach((p, i) => {
          const e = els[id(top(p))]; e.classList.toggle('active', p === P.active);
          slot(p).dataset.rank = RANK[i + 1];
          slot(p).classList.toggle('next', !!P.active && markHour && r(top(P.active)) === i + 1);
        });
        $('notice').textContent = P.active ? T.turn + ' · ' + P.t12.filter((c) => c > 0 && r(c) === 13).length + '/4' : '';
      } else if ($('notice')) {  
        const n = (P.reserve || P.stock).length, [x, y] = at[P.reserve ? 'reserve' : 'stock'], e = $('notice');
        if (e.parentElement !== board) board.append(e);
        const passes = P.stock && more.left(P);
        const limit = P.turns.length + 1 + passes;
        e.hidden = !n;
        e.dataset.pass = limit > 1 && Number.isFinite(limit) ? (P.turns.length+1)+'/'+limit : '';
        e.textContent = n; e.role = 'img'; e.setAttribute('aria-label', T.count + ' ' + n);
        e.classList.toggle('under', rows || !!P.reserve);
        if (rows) e.style.transform = `translate(${x + (.5 + geo.way)*cw}px,${y + ch/2}px) translate(-50%,-50%)`;
        else e.style.transform = `translate(${x + cw / 2}px,${y + ch + (P.reserve ? 13 : -16)}px) translate(-50%,-50%)`;
      }
    }
    if (stockCount) {
      const n = P.stock.length;
      const limited = opt === 3 && (G === 'klondike' || G === 'pyramid');
      const pass = limited ? (P.turns.length+1)+'/3' : '';
      const stock = slots.get('stock');
      stock.classList.toggle('loaded',!!n);
      stock.classList.toggle('spent',!n && !available());  
      const left = n ? '' : pass;
      if (stock.dataset.pass !== left) stock.dataset.pass = left;
      if (stockCount.dataset.pass !== pass) stockCount.dataset.pass = pass;
      if (stockCount.hidden !== !n) stockCount.hidden = !n;
      if (n) {
        const card = els[id(top('stock'))];
        if (stockCount.parentElement !== card) card.append(stockCount);
        Soli.write(stockCount,n);
      }
    }
    keyboardTargets(resizing);
     
    const height = `${(more || won || GRID ? low : Math.max(low, y1 + Math.min(ch * 3, tall))) + 10}px`;
    if (board.style.height !== height) board.style.height = height;
    stats();
    return lowest = low;
  }
   
  function follow(low) {
    if (!low || won || grab || geo.from + low + 6 <= innerHeight) return;
    const below = board.getBoundingClientRect().top + low + 6 - innerHeight, to = Math.min(geo.flat ? Infinity : geo.limit, scrollY + below);
    if (below > 1 && to > scrollY + 1) scrollTo({ top: to, behavior: quiet ? 'instant' : 'smooth' });
  }
  function drawAndFollow(resizing = false) {
    const low = draw(resizing);
    if (rows && board.classList.contains('finished')) return fitRowEnd();
    if (!low || grab || won || location.hash) return;
     
     
    const b = board.getBoundingClientRect();
    if (b.bottom < 0 || b.top >= innerHeight || b.top < (resizing ? -150 : -8)) return;
    const top = b.top + scrollY;
    const buttons = Math.min($('style').getBoundingClientRect().top, $('new').getBoundingClientRect().top) + scrollY;
    const margin = top - buttons;
    const foot = Math.min(50, Math.max(4, innerHeight - low - 1));
    const needed = Math.ceil(top + Math.max(low, b.height - 10) + foot - innerHeight);
     
     
    const tall = low + margin + foot > innerHeight;
    let cap = top;
    const hasHeader = $('turn') || G === 'clock';
    const fullColumn = G === 'yukon' || G === 'scorpion' || G === 'eightoff' && geo.W >= 1000;
    if (tall && (low + 4 > innerHeight || fullColumn || hasHeader && geo.W >= 590)) cap = buttons;
    if (geo.flat) cap = G === 'addiction' ? $('turn').getBoundingClientRect().top + scrollY : buttons;
    const to = Math.max(0, Math.min(Math.floor(cap), needed, geo.limit || Infinity));  
    if (to > scrollY || resizing) scrollTo({top: to, behavior: 'instant'});
  }
   
  const dailyKey = (date) => !regional && !extra && me.days[date] ? date : (cfg.key || G) + date;
  async function pictures() {
    if (!deck.naturalWidth) await deck.decode();
    scrollTo({top:0,behavior:'instant'});
    const b=board.getBoundingClientRect(), w=Math.max(58,geo.cw), h=w*(pack?.ratio || 1.454);
    const piles=more && !FND.length ? TAB : FND.length ? FND : [G==='pyramid'?'out':'waste'];
    const sw=deck.naturalWidth/KING, sh=deck.naturalHeight/4;
    return Array.from({length:KING*4},(_,n)=>{
      const q=n%4, k=KING-1-Math.floor(n/4), at=geo.at[piles[q%piles.length]];
      return {image:deck,sx:k*sw,sy:q*sh,sw,sh,w,h,x:b.left+at[0],y:b.top+at[1],hide:els[q*KING+k],border:true};
    });
  }
  function win(lastPile) {
    if (!records || banked) return finishWin(lastPile);
    const hand = attempt;
    busy = true;
    clearInterval(timer);
    records.lock(() => {
      if (attempt === hand && !won && gone()) finishWin(lastPile);
    });
  }
  function finishWin(lastPile) {
    $('joker').hidden = true;
    hints.changed();
    const restored = banked, better = restored || practice ? new Set() : countWin();
     
    if (day && !practice) void 0,((o$,k$,v$)=>o$[k$] || (o$[k$]=v$()))(me.days,dailyKey(day),()=>(dailyBank() ? { opt, from, sec, moves } : 1));
    paid = restored ? paid : bonus();
    bank(bonus());
    won = true;
    busy = 0; clearInterval(timer); timer = 0;
    save(); stats();
    if ($('solution')) $('solution').disabled = true;
     
    const all = score()+bonus(), facts = [
      attempt && !practice ? $('opt')?.selectedOptions?.[0]?.textContent : look.clock !== 'off' && T.time+'\u00a0'+clock(),
      T.moves+'\u00a0'+moves, !practice && T.points+'\u00a0'+formatPoints(all)];
    $('result').textContent = (practice ? practiceName()+'\n' : '')+facts.filter(Boolean).join(' · ');
    if ($('record') && !practice) showRecord(better);
    $('won').dataset.win = day ? 'day' : 'hand';
    $('all-points').textContent = practice ? '' : Soli.allPoints(T,me.pts);
    if ($('same')) $('same').hidden = !first();
    if ($('send')) { $('send').hidden = !no; if (no) sendHand($('send')); }
    if ($('today')) $('today').hidden = !!day || !!me.days[dailyKey(Soli.dealDate())];
    calendar.show(day, sec, moves); carryHand();
    const total = GRID ? 28 : G==='golf' ? 35 : G==='addiction' ? 48 : N;
    const before = past.length && JSON.parse(past.at(-1));
     
    if (G==='clock') els[id(P.t12[0])].classList.add('decisive');
    else {
      const piles = lastPile ? [lastPile] : G==='pyramid' ? ['out'] : LADDER ? ['waste'] : FND.length ? FND : TAB;
      for (const p of piles) if (top(p) && (lastPile || !before || top(p)!==before[p]?.at(-1)))
        els[id(top(p))].classList.add('decisive');
    }
    draw();
    if (rows) return rowEnd(victory+' '+T.rowWin,true);
    EndShow.present(T.ending,victory+' · '+total+'/'+total,true,true,{cascade:G==='klondike' && !regional,pictures,delay:850,restored});
  }

   
  let grab = null, asked = null, tapped, struck, sliding = 0;
  const strike = ev => { struck = { at:ev.timeStamp, x:ev.clientX, y:ev.clientY }; stock(); };
  if (regional) Soli.peek(board, () => geo.printed, () => { if (grab) { release(grab.a); draw(); } grab = asked = null; });
  addEventListener('pointerdown', (ev) => {
    const last = tapped;
    tapped = null;
    if (last && ev.timeStamp - last.at < 300 && Math.hypot(ev.clientX - last.x, ev.clientY - last.y) < 10) {
      const card = ev.target.closest?.('.card');
      if (card && card.dataset.p !== 'stock' && card.dataset.p !== 'waste') ev.stopPropagation();
    }
  }, true);
  board.addEventListener('pointerdown', (ev) => {
    if (ev.isPrimary===false) return;
    if (busy) {  
      if (beat) return stopHome();
      stopHome();
      setTimeout(() => { if (!busy && !won && !dealer && !grab && !board.classList.contains('finished')) check(); }, 1500);
    }
    if (dealer || won || ev.button || grab || rows && board.classList.contains('finished')) return;
    deselect();
     
    if (struck && ev.timeStamp - struck.at < 400 && Math.hypot(ev.clientX - struck.x, ev.clientY - struck.y) < 10) return strike(ev);
    const e = ev.target.closest('.card'), slot = ev.target.closest('.slot');
     
    const goal = (p) => shown && shown[2] === p && move(...shown);
    if (G === 'acesup' && !e && slot?.dataset.p.startsWith('t') && !P[slot.dataset.p].length) {
      flash([slot]);
      picked = slot.dataset.p;
      return;
    }
    if (!e) { if (slot?.dataset.p === 'stock') strike(ev); else if (slot) goal(slot.dataset.p); return; }
    const p = e.dataset.p, i = Number(e.dataset.i);
    if (p === 'stock') return strike(ev);
    const a = run(p, i);
    if (!a && shown?.[2] === p) return goal(p);
     
    if (!a && regional) { asked = { pointer: ev.pointerId, p, i }; return; }
    if (!a) return refuse(p, i, null, true);
    ev.preventDefault();
    const b = board.getBoundingClientRect();
    grab = { ox: b.left, oy: b.top + scrollY, pointer: ev.pointerId, a, p, i, x: ev.pageX, y: ev.pageY, on: false, at: a.map((c) => new DOMMatrix(getComputedStyle(els[id(c)]).transform)) };
    a.forEach((c) => els[id(c)].classList.add('held'));  
  });
  const release = (a) => a.forEach((c) => els[id(c)].classList.remove('held', 'drag'));
  addEventListener('pointermove', (ev) => {
    if (!grab || grab.pointer !== ev.pointerId) return;
    if (!grab.on && Math.hypot(ev.pageX - grab.x, ev.pageY - grab.y) < 7) return;
    grab.on = true; grab.tilt = quiet ? 0 : Math.max(-9, Math.min(9, (grab.tilt || 0) * 0.82 + (ev.clientX - (grab.px ?? ev.clientX)) * 0.4)); grab.px = ev.clientX; grab.py = ev.clientY;
    carry(); if (!sliding) slide();
  });
  function carry() {
    const dx = grab.px + scrollX - grab.x, dy = grab.py + scrollY - grab.y;
    grab.a.forEach((c, k) => {
      const e = els[id(c)], was = laid[id(c)];
      if (was.z !== 500 + k) {
        e.classList.add('drag'); e.style.zIndex = was.z = 500 + k;
        const under = !k && grab.i && P[grab.p][grab.i - 1];  
        if (under) { els[id(under)].classList.remove('topcut'); laid[id(under)].head = null; }
      }
      was.x = null;  
      e.style.transform = `translate(${grab.at[k].e + dx}px,${grab.at[k].f + dy}px) rotate(${grab.tilt}deg)`;
    });
  }
   
  function slide() {
    const edge = innerHeight, y = grab?.on ? grab.py : edge / 2;
    if (y >= 36 && y <= edge - 36) { sliding = 0; return; }  
    const head = board.getBoundingClientRect().top, below = head + lowest + 6 - edge;
    const step = y > edge - 36 && below > 1 ? Math.min(12, below) : y < 36 && head < 0 ? Math.max(-12, head - 6) : 0;
    sliding = step && requestAnimationFrame(slide);
    if (step) { scrollBy({ top: step, behavior: 'instant' }); carry(); }
  }
  function tap(a,p,i,ev) {
    if (ev && shown?.[2] === p && i === P[p].length - 1) [p, i] = shown;
    const hinted = shown && shown[0]===p && shown[1]===i;
    let to = hinted ? shown[2] : best(a,p,i);
     
    if (G === 'acesup' && picked && can(a,picked,p)) to = picked;
    if (G === 'pyramid' && !hinted && to && to !== 'out') {
      const mates = [...Q,'waste'].filter((x) => can(a,x,p)), first = picked;
      clearHint();
      if (first === p) return;
      if (mates.includes(first)) to = first;
      else if (mates.length > 1) {
        flash(mates.map((x) => els[id(top(x))]));
        const card = els[id(a[0])];
        card.setAttribute('aria-pressed','true'); lit.push(card);
        picked = p;
        return;
      }
    }
    if (to) {
      if (ev) tapped = { at:ev.timeStamp, x:ev.clientX, y:ev.clientY };
      move(p,i,to);
    }
    else refuse(p,i);
    return to;
  }
  function drop(ev) {
    if (asked?.pointer === ev.pointerId) { const { p, i } = asked; asked = null; return refuse(p, i, null, true); }
    if (!grab || grab.pointer !== ev.pointerId) return;
    const g = grab; grab = null;
    release(g.a);
    if (!g.on && Math.hypot(ev.pageX-g.x,ev.pageY-g.y)<7) return tap(g.a,g.p,g.i,ev);
    const x = g.at[0].e + ev.pageX - g.x, y = g.at[0].f + ev.pageY - g.y; let to = null, most = geo.cw * geo.ch * 0.08;
    for (const p of ALL) {
      if (!can(g.a, p, g.p)) continue;
      const t = top(p), [left, high] = t !== undefined && laid[id(t)].x != null ? [laid[id(t)].x, laid[id(t)].y] : geo.at[p];
      const over = Math.max(0, geo.cw - Math.abs(left - x)) * Math.max(0, geo.ch * 1.3 - Math.abs(high - y));
      if (over > most) { most = over; to = p; }
    }
    if (to) move(g.p, g.i, to);
    else {
      draw();
      const target = document.elementsFromPoint(ev.clientX,ev.clientY).find(e => e.dataset.p && e.dataset.p !== g.p);
      if (target) refuse(g.p,g.i,target.dataset.p);
    }
  }
  addEventListener('pointerup', drop); addEventListener('pointercancel', (ev) => { asked = null; if (grab?.pointer === ev.pointerId) { release(grab.a); grab = null; draw(); } });

   
  const root = document.documentElement, sty = $('sty'), paint = () => { for (const k in look) root.dataset[k] = look[k]; }; paint();
  sty.innerHTML = Object.entries({ table: ['green', 'blue', 'wine', 'night'], back: ['red', 'blue', 'green', 'black'], cards: ['classic', 'holdem', 'four', 'big', 'old'] }).map(([k, v]) => `<div>${v.map((x) => `<button type="button" class="sw sw-${k}" data-k="${k}" data-v="${x}" aria-label="${cfg.access.styles[k]} · ${cfg.access.styles[x]}"></button>`).join('')}</div>`).join('');
  sty.onclick = (ev) => { const b = ev.target.closest('button'); if (!b) { if (ev.target === sty) sty.close(); return; } if (!b.dataset.k) return;
    choose(b.dataset.k, b.dataset.v);
  };
   
  const choose = (key, value) => {
    try { Object.assign(look, JSON.parse(localStorage.getItem('solicards-look') || '{}')); } catch {}
    look[key] = value;
    if (key === 'rise') hints.changed();  
    try { localStorage.setItem('solicards-look', JSON.stringify(look)); } catch {}
    paint(); if (key === 'cards') sheet(); layout(); draw();
  };
   
  const choice = (key, on, off, text) => {
    const row = document.createElement('label'), box = document.createElement('input');
    box.type = 'checkbox'; box.id = 'look-' + key; box.checked = look[key] === on;
    box.onchange = () => choose(key, box.checked ? on : off);
    row.append(box, text); sty.append(row);
    return row;
  };
  const larger = H.larger && G !== 'clock' && choice('size', 'large', 'normal', H.larger);
  if (H.left && sided()) {
    const row = document.createElement('div');
    row.className = 'sides';
    for (const [side, text] of [['left', H.left], ['right', H.right]]) {
      const b = document.createElement('button');
      b.type = 'button'; b.dataset.side = side; b.textContent = text;
      b.onclick = () => { choose('side', side); sides(); };
      row.append(b);
    }
    sty.append(row);
  }
  const sides = () => sty.querySelectorAll('[data-side]').forEach((b) => b.setAttribute('aria-pressed', geo.at?.stock?.[0] < geo.W / 2 === (b.dataset.side === 'left')));
  if (H.rise && RISE) choice('rise', 'on', 'off', H.rise);
  if (H.clock) choice('clock', 'on', 'off', H.clock);
  if (H.only && BLOCK && cfg.bank) choice('any', 'off', 'on', H.only);
   
  if ($('full')) {
    const toggle = () => document.fullscreenElement ? document.exitFullscreen() : root.requestFullscreen().catch(() => {});
    $('full').hidden = !document.fullscreenEnabled;
    $('full').onclick = toggle;
     
    const corners = $('full').querySelector('path'), apart = corners.getAttribute('d');
    document.addEventListener('fullscreenchange', () => {
      const full = !!document.fullscreenElement;
      corners.setAttribute('d', full ? 'M4 9h5V4M20 9h-5V4M20 15h-5v5M4 15h5v5' : apart); $('full').ariaPressed = String(full);
    });
    if (document.fullscreenEnabled && matchMedia('(max-width: 760px), (max-height: 500px) and (pointer: coarse)').matches) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'full'; b.textContent = H.full;
      b.onclick = () => { sty.close(); toggle(); };
      sty.append(b);
    }
  }
  if (regional) Soli.ownPrint(true);
  if (cfg.pickCards) deckPick({ decks:regional, now:() => pack, caption:cfg.pickCards, choose(d) {
    pack = d;
    try { if (!cfg.own) localStorage.setItem(deckKey, d.id); } catch {   } dress(); faces(); layout(); draw();
  } });
  $('style').onclick = () => { sides(); if (larger) larger.hidden = !geo.larger; sty.showModal(); };

   
  const games = practice ? { select() {}, save() {} } : Soli.games(KEY, T, openGame);
  if (records && !Soli.archive && !document.body.classList.contains('embed'))
    freecellPanel(records,H,look,minutes,formatPoints,() => { if (won) showRecord(new Set()); });
   
  if (G === 'freecell') addEventListener('storage', e => {
    if (won || !attempt || attempt.retry) return;
    if (e.key === records.key) {
      try { if (JSON.parse(e.newValue)?.[5-opt]?.last === attempt.id) attempt.counted = true; } catch {}
      return;
    }
    if (e.key !== recordKey()) return;
    try { if (JSON.parse(e.newValue)?.last === attempt.id) attempt.counted = true; } catch {}
  });
  if (retryMove) addEventListener('pagehide', stopReview);
  const calendar = practice ? { show() {} } : Soli.daily(T, me.days, dailyKey, openGame, cfg.key || G, () => playing(), games, cfg.practice?.[0]);
  if (cfg.dailyLevels && !practice && !document.body.classList.contains('embed')) {
    const button = $('day'), toggle = button.onclick;
    button.onclick = () => {
      const href = cfg.dailyLevels[opt-1] || cfg.dailyLevels[1];
      if (!day && href && href!==location.pathname) location.assign(href+Soli.dailyQuery(Soli.dealDate()));
      else toggle();
    };
  }
  function park() {
    if (!won && board.classList.contains('finished')) {
      giveUp();
      games.save(null);  
    } else if (!won) save();
    banked = true;  
  }
   
   
  const shelf = (level, key = KEY) => key + '-rule' + level;
  function layAside(hand) {
    if (!hand?.P || hand.won || (!hand.moves && G !== 'freecell')) return;
    const keep = {...hand, day:'', friend:undefined};
    for (const past of [keep.past?.slice(-150), []]) {
      const n = past?.length || 0;
      if (localStorage.setItem(shelf(hand.opt), JSON.stringify({...keep, past, moveIds:keep.moveIds?.slice(-n || Infinity)})) !== false) return;
    }
  }
  function takeUp(level) {
    for (const key of [KEY, ...cfg.keys || []]) {
      let hand;
      try { hand = JSON.parse(localStorage.getItem(shelf(level, key))); } catch {}
      if (!hand?.P || hand.opt !== level) continue;
      localStorage.setItem(shelf(level, key), '');
      return hand;
    }
  }
  function openGame(date, chosen) {
    const code = date[0] === '#' ? date.slice(1) : '', here = slotDate(), wanted = chosen || cfg.opt, place = d => d && (d[0] === '#' ? 2 : 1);
    const playing = !!P.turns;
    if (G === 'freecell' && !playing && chosen && !date) preferred = opt = chosen;
    if (playing && place(date) !== place(here)) park();
    else if (playing && !won) save();
    let saved = games.select(date);
    if (saved && G !== 'clock' && !known(saved.opt)) saved = null;  
    const piles = state => state && ALL.every(p => Array.isArray(state[p]));
    if (saved?.P && !code && wanted && saved.opt !== wanted) {
      layAside(saved);
      saved = null;
    } else if (chosen && saved?.won) saved = null;  
    if (!saved?.P && !date) saved = takeUp(wanted || preferred) || saved;
    if (rows && saved?.P && (saved.rowVersion !== 1 || !known(saved.opt))) saved = null;
    if (saved?.P && reduced(saved.opt)) {
       
      const legacy = saved.opt < 4 && !saved.proof && (saved.moves || saved.attempt?.legacy);
      if (legacy) (saved.attempt || (saved.attempt = newAttempt())).legacy = true;  
      if ((!legacy && !proven(saved.no,saved.opt)) || (saved.proof && saved.proof !== 1) ||
          CELL.slice(5-saved.opt).some(c => saved.P[c]?.length)) saved = null;
    }
     
    if ((!playing || here !== date && (date || !saved?.won)) && piles(saved?.P)) {
      reset();
      try {
        ({ P, moves, sec, opt, day = '', past = [], no = 0, friend = '', from = '' } = saved);
        Soli.round?.(moves);
        if (!Number.isSafeInteger(no) || no < 1) no = 0;
         
        if (BLOCK && no > BLOCK && saved.helped === undefined) {
          const now = P; shuffleCards(seeded('hand ' + no)); from = JSON.stringify(P);
          P = now; no = 0;
        }
        fair = !!no && proven(no);
        if (G === 'freecell') board.dataset.fair = fair;
        if (rows) {
           
          trails = [];
          if (fair) {
            const current = P;
            lay(no);
            remember(rowProof(no));
            P = current;
          }
        } else trails = Array.isArray(saved.ways) ? saved.ways.filter(w => typeof w?.from === 'string' && Array.isArray(w.way)) : [];
        helped = saved.helped ?? Number(moves > 0);
        if (G === 'freecell') attempt = saved.attempt?.id ? saved.attempt : newAttempt();
        if (G === 'clock') { opt = 1; P.jok = []; }
         
        if (!Array.isArray(past) || !past.every(entry => {
          try { return piles(JSON.parse(entry)); } catch { return false; }
        })) past = [];
         
        if (!no && !from && past.length === moves) from = past[0] || JSON.stringify(P);
        if (retryMove) {
           
          moveIds = saved.moveIds;
          if (!Array.isArray(moveIds) || moveIds.length !== past.length ||
              !moveIds.every((n,i) => n === null || (Number.isSafeInteger(n) && n <= moves && n > (moveIds[i-1] || 0))))
            moveIds = past.map((_,i) => moves === past.length ? i+1 : null);
        }
        won = false; banked = !!saved.won && gone();
        if (banked && Number.isSafeInteger(saved.paid)) paid = saved.paid;
        calendar.show(day); carryHand();
        if (pick) pick.value = String(opt);
        if (extra) more = rules(opt);
        layout(); TAB.forEach(finish); faces(); draw(); if (!banked) save();
        if (moves || banked) { tick(); check(); } else greet();
        return;
      } catch { moves = 0; }
    }
    if (!code) return deal(date);
    const [rule, n] = code.split('-').map(Number);
    if (reduced(rule) && !proven(n,rule)) return changeRule(rule);
    opt = rule; friend = code;
    deal('', n);
  }
   
 
  function watch(stop) {
    const fresh = won || !moves;
    reset();
    won = false;
    dealer = { terminate: stop, shown: true };
    board.inert = true;
    P = first();
    layout(); draw();
    return {
      gone, say, show: showMove,
      play([p, i, to]) { clearHint(); if (p === 'stock') turnStock(); else put(p, i, to); follow(draw()); },
      leave() {
        reset();
        if (fresh) return sameHand();
        P = {};
        openGame('#' + friend);
        helped = 1;  
        save();
      }
    };
  }
   
  const practiceName = () => cfg.practice[0]+' · '+Soli.dateLabel(new Date(day+'T12:00:00'),'long',{ dateStyle:'long' });
  function startPractice() {
    ({ day, from = '' } = practice);
    opt = known(practice.opt) ? practice.opt : cfg.opt || 1;
    more = rules(opt);
    if (pick) { pick.value = String(opt); pick.disabled = true; }
    const line = $('daily-line'), name = document.createElement('b'), other = $('other');
     
    const when = new Date(day+'T12:00:00'), date = document.createElement('span');
    for (const [form, options] of [['long',{ dateStyle:'long' }],['short',{ month:'2-digit', day:'2-digit' }]]) {
      const part = document.createElement('span');
      part.className = form; part.textContent = Soli.dateLabel(when,form,options);
      date.append(part);
    }
    date.className = 'date';
    name.textContent = cfg.practice[0];
    name.append(date);
    line.replaceChildren(name);
    line.hidden = other.hidden = false;
    if (cfg.practice[1]) {
      const step = document.createElement('button');
      step.type = 'button'; step.id = 'solution';
      line.append(step);
      hints.solution(step, asPlayed, ([p, i, to]) => {
        const card = els[id(P[p][i])].dataset.name;
        deselect(); move(p, i, to);
        if (!won) Soli.speak(card,'→ '+place(to));
      });
    }
    $('pts').parentElement.hidden = true;
    $('day').onclick = () => location.assign('?daily');
    other.textContent = H.again; other.onclick = sameHand;
    $('again').textContent = T.neu;  
     
    const start = first(), cards = start && ALL.flatMap((p) => Array.isArray(start[p]) ? start[p].map(id) : NaN);
    if (cards?.length === N && new Set(cards).size === N && cards.every((c) => c >= 0 && c < N)) sameHand(); else deal(day);
  }
   
 
  function asPlayed(way) {
    const table = solitaire({ game:G }, opt);
    table.use(JSON.parse(JSON.stringify(P)));
    return table.walk(way, look.rise !== 'off');
  }
   
  ALL.forEach((p) => { const e = document.createElement('div'); e.className = `slot slot--${p[0] === 's' ? 'stock' : p[0]}`; e.dataset.p = p; slots.set(p,e); board.append(e); });
  els = Array.from({ length: N }, () => { const e = document.createElement('div'); board.append(e); return e; });
  if ($('turn')) $('turn').onclick = stock;
   
   
  const plain = n => n.toLocaleString(document.documentElement.lang, { useGrouping: false }), handName = () => H.no + '\u00a0' + plain(no);
  const playing = () => !won && !board.classList.contains('finished') && moves;
  if (window.oops) window.oops.hand = () => [!!playing(), no];
  function sendHand(button) {
    const page = (cfg.links?.[opt - 1] || location.pathname).replace(/^\/embed\//, '/'), rule = pick?.selectedOptions[0]?.textContent;
    Soli.shareButton(button, H.send, T.copied, [T.gameName, rule, handName()].filter(Boolean).join(' · '), location.origin + page + '?hand=' + opt + '-' + no);
  }
  function handWindow() {
    const box = document.createElement('dialog'), add = (tag, text, to = box) => { const e = document.createElement(tag); e.textContent = text; to.append(e); return e; };
    const button = (text, act, to) => { const b = add('button', text, to); b.type = 'button'; b.onclick = () => { box.close(); act?.(); }; return b; };
    box.className = 'sure one-hand';
    if (no && H.no) add('strong', handName()).id = 'hand-name';
    if (no && fair) add('small', H.can);
    if (playing() && !friend) add('p', T.sure);
    const row = add('div', '');
    button(T.keep, null, row);
    button(T.neu, ordinary, row).className = 'go';
    const more = add('div', '');
    if ((moves || won || board.classList.contains('finished')) && first()) button(H.again, sameHand, more);
    if (no && H.send) sendHand(add('button', '', more));
     
    if (!friend && H.no) {
      const form = add('form', ''), label = add('label', H.no, form), field = document.createElement('input'), go = add('button', '\u2192', form);
      field.inputMode = 'numeric'; field.maxLength = 10; field.required = true; field.autocomplete = 'off';
      label.append(field);
      go.setAttribute('aria-label', T.neu);
      form.onsubmit = ev => {
        ev.preventDefault();
        const n = Number(Soli.digits(field.value).replace(/\D/g, ''));
        if (!n) return field.select();
        box.close();
        deal('', n);
      };
    }
    if (no && H.no) box.setAttribute('aria-labelledby', 'hand-name');
    box.onclick = ev => { if (ev.target === box) box.close(); };
    box.onclose = () => box.remove();
    document.body.append(box);
    box.showModal();
  }
  if ($('hand')) $('hand').onclick = handWindow;
  if ($('same')) $('same').onclick = sameHand;
  if ($('today')) $('today').onclick = () => $('day').click();
  const ordinary = () => {
    if (practice) return location.assign('?regular');
    if (!slotDate()) return deal();
    openGame('');
    if (!won && board.classList.contains('finished')) deal();  
  };
  $('new').onclick = () => slotDate() || !playing() ? ordinary() : handWindow(); $('again').onclick = ordinary; $('undo').onclick = () => undo();
  const pick = $('opt');
  if (G === 'clock') {
    const mark = $('mark-hour');
    mark.setAttribute('aria-pressed', markHour);
    mark.onclick = () => {
      markHour = !markHour;
      mark.setAttribute('aria-pressed', markHour);
      try { localStorage.setItem(KEY+'-mark',markHour?'on':'off'); } catch {}
      draw();
    };
  }
   
  function confirmCount(level) {
    Soli.confirmNew({...T, sure:H.switchCells, neu:pick.options[level-1].textContent}, () => changeRule(level));
  }
  function changeRule(level) {
    if (P.turns) park();
    preferred = opt = level;
    localStorage.setItem(`${KEY}-opt`, level);
    P = {};
    openGame('', level);
  }
  if (pick) {
    pick.value = String(opt);
    if (pick.selectedIndex < 0) { pick.selectedIndex = 0; opt = Number(pick.value); }
    pick.onchange = () => {
      const level = Number(pick.value);
      pick.value = String(opt);
      if (level === opt && !slotDate()) return;
       
       
      const [whole, ...pages] = cfg.links || [];
      if (G === 'freecell' && playing()) return confirmCount(level);
      if (!whole || !cfg.opt || level === cfg.opt) return changeRule(level);
      if (!won && board.classList.contains('finished')) park(); else save();
      location.href = pages[level - 2] || whole + '?rule=' + level;
    };
  }
   
  let typed = 0, typing;
   
  const ranks = regional ? new Map([...'1234567'].map((k) => [k, +k]).concat([['S', 8], ['F', 8], ['C', 9], ['R', 10]]))
    : new Map([...'A23456789'].map((k, i) => [k, i + 1]).concat([['0', 10], ['1', 10], ['J', 11], ['Q', 12], ['K', 13]], RANK.map((k, n) => [k, n]).filter(([k]) => k.length === 1)));
  addEventListener('keydown', (ev) => {
    if (ev.target.isContentEditable || ev.target.closest?.('input, textarea, dialog') || ev.altKey) return;
    const key = ev.key.length === 1 ? ev.key.toLocaleUpperCase(document.documentElement.lang) : ev.key, latin = /^[A-Z]$/.test(key);
    const z = key === 'Z' || ev.code === 'KeyZ' && !latin, h = key === 'H' || ev.code === 'KeyH' && !latin;
    if (ev.ctrlKey || ev.metaKey) {
      if (z && !ev.shiftKey) { ev.preventDefault(); undo(); }
      return;
    }
    if (ev.target.closest?.('select')) return;  
    const seen = (rank, suit) => els.filter((e, i) => laid[i].up && laid[i].seen && laid[i].p !== 'out' && !e.hidden && r(i + 1) === rank && (suit < 0 || s(i + 1) === suit));
    let suit = typed && cfg.keys4 ? cfg.keys4.indexOf(key) : -1;
    if (typed && suit < 0 && !regional) suit = 'SHCD'.indexOf(key);
    if (suit >= 0) { quietly(); flash(seen(typed, suit)); typed = 0; return; }
    typed = 0;
    if (ev.repeat && !z) return;
    if (z) return undo();
    if (h) return $('hint').click();
    if ((key === 'ArrowRight' || key === 'ArrowLeft') && document.activeElement === document.body) {
      const first = targets.find((e) => e.tabIndex === 0);
      if (first) { ev.preventDefault(); first.focus(); }
      return;
    }
    const rank = ranks.get(Soli.digits(key));
    if (rank) {
      quietly();  
      flash(seen(typed = rank, -1));
      clearTimeout(typing); typing = setTimeout(() => { typed = 0; }, 2500);
    }
  });
   
  let wide = innerWidth, high = innerHeight;
  addEventListener('resize', () => {
    const bar = innerWidth === wide && Math.abs(innerHeight - high) < 160 && matchMedia('(pointer:coarse)').matches;
    wide = innerWidth; high = innerHeight;
    layout();
    if (moves && !dealer && !bar) drawAndFollow(true); else draw(true);
    ground();
    if (grab) {
       
      const b = board.getBoundingClientRect();
      grab.x += b.left - grab.ox;
      grab.y += b.top + scrollY - grab.oy;
      grab.ox = b.left; grab.oy = b.top + scrollY;
      if (grab.on) carry();
    }
  });
   
  function sheet() { deck.src = getComputedStyle(root).getPropertyValue('--deck').replace(/^\s*url\(["']?|["']?\)\s*$|\\/g, ''); }  
  const deck = new Image(); deck.onload = () => { art = true; layout(); if (moves && !scrollY && !location.hash) drawAndFollow(); else draw(); };
   
  if (art) deck.onerror = () => { art = false; layout(); draw(); };
  if (regional) {
    dress();
  } else sheet();
   
   
  const query = new URLSearchParams(location.search);
  const cells = G === 'freecell' && /^[1-4]$/.test(query.get('cells')) && Number(query.get('cells'));
  const rule = cells ? 5-cells : cfg.links ? Number(query.get('rule')) : 0, sent = Number(games.sent?.[1] || 0);
  if (rule || sent) {
    const address = new URL(location.href);
    for (const name of ['rule', 'hand', 'solution', 'cells']) address.searchParams.delete(name);
    window.history.replaceState(window.history.state, '', address);
  }
  if (practice) startPractice();
  else if (location.search === '?regular') {  
    window.history.replaceState(window.history.state, '', location.pathname);
    openGame('');
  } else if (sent && known(sent)) {
    if (cfg.opt && cfg.links && sent !== cfg.opt) return location.replace((cfg.links[sent - 1] || cfg.links[0]) + '?hand=' + games.sent.slice(1));
    preview = !!cfg.replay && query.has('solution');
    openGame(games.sent, sent);
    if (preview) {
      preview = false;
       
      const hand = no, here = () => no === hand && friend === games.sent.slice(1);
      import(cfg.replay.src).then(m => here() && m.default(cfg.replay, hand, stop => here() && watch(stop)))
        .catch(() => { if (here()) say(cfg.replay.words.failed, true); });
    }
  } else if (cells && known(rule) && !query.has('daily')) {
    const active = games.active;
    if (active?.moves && !active.won && (active.opt !== rule || games.initial)) {
      openGame(games.initial);
      if (playing()) confirmCount(rule);
      else changeRule(rule);
    } else openGame('',rule);
  } else if (!cfg.opt && rule && known(rule)) changeRule(rule);
  else openGame(sent ? '' : games.initial);
  requestAnimationFrame(() => requestAnimationFrame(() => board.classList.add('ready')));
}
if (typeof document !== 'undefined') solitaire(JSON.parse(document.getElementById('cfg').textContent));
