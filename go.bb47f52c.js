 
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
 
 
const GoRules = (() => {
  const PASS = -1, ACCEPT = -2, RESUME = -3, KOMI = 5.5;
  const grids = new Map();
  function grid(n) {
    if (!grids.has(n)) grids.set(n, Array.from({length:n*n}, (_,i) =>
      [i-n, i+n, i%n ? i-1 : -1, i%n<n-1 ? i+1 : -1].filter(j => j>=0 && j<n*n)));
    return grids.get(n);
  }
   
  const key = (b,turn) => String.fromCharCode(turn,...b);
  function start(n=9) {
    if (![9,13,19].includes(n)) throw Error('Go size');
    const b = Array(n*n).fill(0);
    return {n,b,turn:1,phase:'play',history:[key(b,1)],ply:0,last:null,
      prisoners:[0,0,0],passStones:[0,0,0],passes:0,marks:[],accepted:0};
  }
  function group(b,adj,i) {
    const stones = [i], libs = [], seen = new Uint8Array(b.length);
    seen[i] = 1;
    for (const p of stones) for (const j of adj[p]) {
      if (seen[j]) continue;
      seen[j] = 1;
      if (b[j] === b[i]) stones.push(j);
      else if (!b[j]) libs.push(j);
    }
    return {stones,libs};
  }
   
  function trial(s,i) {
    if (!Number.isInteger(i) || s.b[i]!==0) return {error:'occupied'};
    const {turn,n}=s, adj=grid(n), b=s.b.slice();
    b[i]=turn;
    let taken=0;
    for (const j of adj[i]) if (b[j]===3-turn) {
      const g=group(b,adj,j);
      if (!g.libs.length) for (const p of g.stones) { b[p]=0; taken++; }
    }
    if (!taken && !adj[i].some(j=>!b[j]) && !group(b,adj,i).libs.length) return {error:'suicide'};
    const id=key(b,3-turn);
    if (s.history.includes(id)) return {error:'ko'};
    return {b,id,taken};
  }
  function area(b) {
    const adj=grid(Math.sqrt(b.length)), owner=b.slice(), seen=new Uint8Array(b.length);
    const stones=[0,0,0], territory=[0,0,0];
    for (let i=0;i<b.length;i++) {
      if (b[i]) { stones[b[i]]++; continue; }
      if (seen[i]) continue;
      const region=[i];
      seen[i]=1;
      let edge=0;
      for (const p of region) for (const j of adj[p]) {
        if (b[j]) edge|=b[j];
        else if (!seen[j]) { seen[j]=1; region.push(j); }
      }
      const color=edge===3 ? 0 : edge;
      territory[color]+=region.length;
      for (const j of region) owner[j]=color;
    }
    const total=[0,stones[1]+territory[1],stones[2]+territory[2]+KOMI];
    return {owner,stones,territory,total,winner:total[1]>total[2]?1:2};
  }
  function pass(s) {
    s.ply++; s.passes++;
    s.lastPass=s.turn;
    s.turn=3-s.turn;
    s.passStones[s.turn]++;
    s.history.push(key(s.b,s.turn));
  }
  function settle(s) {
    s.turn=3-s.lastPass;
    if (s.turn===2) pass(s);
    for (const i of s.marks) {
      s.prisoners[3-s.b[i]]++;
      s.b[i]=0;
    }
    s.phase='end';
    s.score=area(s.b);
    s.winner=s.score.winner;
  }
  function play(s,m) {
    if (s.phase==='end' || !Number.isInteger(m)) return false;
    if (s.phase==='mark') {
      if (m===RESUME) {
        s.phase='play'; s.turn=3-s.lastPass; s.marks=[]; s.accepted=0;
      } else if (m===ACCEPT) {
        if (s.accepted) settle(s);
        else { s.accepted=s.turn; s.turn=3-s.turn; }
      } else if (s.b[m]) {
        const {stones}=group(s.b,grid(s.n),m);
        s.marks=s.marks.includes(m)?s.marks.filter(i=>!stones.includes(i)):s.marks.concat(stones);
        s.accepted=0;
      } else return false;
    } else if (m===PASS) {
      pass(s);
      if (s.passes===2) s.phase='mark';
      if (s.passes===4) settle(s);
    } else {
      const t=trial(s,m);
      if (t.error) return false;
      s.b=t.b; s.history.push(t.id); s.ply++; s.last=m;
      s.prisoners[s.turn]+=t.taken;
      s.turn=3-s.turn; s.passes=0;
    }
    return true;
  }
  function coord(n,i) { return 'ABCDEFGHJKLMNOPQRST'[i%n]+(n-Math.floor(i/n)); }
   
   
  function daily(day) {
    let seed=Number(String(day).replace(/\D/g,'')) || 1;
    const pick=n=>Math.floor(((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)*n);
    const adj=grid(9);
    for (;;) {
      const s=start(), b=s.b, target=pick(81);
      b[target]=2;
      for (let k=1+pick(4);k;k--) {
        const {libs}=group(b,adj,target);
        b[libs[pick(libs.length)]]=2;
      }
      const {stones,libs}=group(b,adj,target);
      libs.splice(pick(libs.length),1);
      for (const j of libs) b[j]=1;
      for (let k=0;k<14;k++) {
        const i=pick(81);
        if (!b[i] && !adj[i].some(j=>stones.includes(j))) b[i]=1+pick(2);
      }
      if (b.some((p,i)=>p && !group(b,adj,i).libs.length)) continue;
      s.history=[key(b,1)]; s.target=stones;
      return s;
    }
  }
   
   
  const corners=[
    {view:0,turn:1,save:true,rows:[
      '...XO O',
      'XXXXOOO',
      '.OOOO O',
      'OO  OOO',
      ' O',
      'OO'
    ]},
    {view:3,turn:2,save:false,rows:[
      'XX.XXXO O',
      'OOOX.XOOO',
      'O OXXXO O',
      'OOOX.XOOO',
      '  OXXXO',
      '  OO.OO',
      '   OOO '
    ]},
    {view:0,turn:1,save:false,cut:2,falseEye:0,rows:[
      '.X.XXXO O',
      'XOOX.XOOO',
      '.OOXXXO O',
      'OOOX.XOOO',
      ' OOXXXO',
      'OOOOOOO'
    ]},
    {view:6,turn:2,save:true,rows:[
      'X..XXXO O',
      'O.XX.XOOO',
      'OOX.XXO O',
      ' OXXXXOOO',
      'OOOOOOO'
    ]},
    {view:5,turn:2,save:false,rows:[
      'XX.XXXO O',
      '..OX.XOOO',
      '.OOXXXO O',
      'OOOX.XOOO',
      ' OOXXXO',
      'OOOOOOO'
    ]},
    {view:2,turn:1,save:true,rows:[
      'X..XXXO O',
      'O..X.XOOO',
      'OOXXXXO_O',
      ' OX.XXOOO',
      'OOXXXXO',
      ' OOOOOO'
    ]}
  ];
  function corner(index,transform=corners[index].view) {
    const {turn,save,rows,cut,falseEye}=corners[index], startPos=start(), local=[];
    const stone=save?turn:3-turn, adj=grid(9);
    function map(i) {
      if (i==null) return;
      let x=i%9,y=i/9|0;
      if (transform&1) [x,y]=[y,x];
      return (transform&2?8-x:x)+9*(transform&4?8-y:y);
    }
    let anchor;
    rows.forEach((row,y)=>[...row].forEach((v,x)=>{
      const i=map(9*y+x);
      if (v==='X') anchor?? (anchor =i);
      if (v==='X' || v==='.') local.push(i);
      startPos.b[i]=v==='X'?stone:v==='O'?3-stone:0;
    }));
    startPos.turn=turn;
    startPos.history=[key(startPos.b,turn)];
     
     
    function inspect(s) {
      if (s.b[anchor]!==stone) return {stones:[],eyes:[],winner:3-stone};
      const {stones,libs}=group(s.b,adj,anchor);
      const eyes=libs.filter(i=>adj[i].every(j=>stones.includes(j)));
      return {stones,eyes,winner:eyes.length>=2?stone:0};
    }
    function after(s,m) {
      const t={...s,history:s.history.slice(),prisoners:s.prisoners.slice(),passStones:s.passStones.slice()};
      if (play(t,m)) return t;
    }
     
     
    function prove(s,who,left) {
      const {winner,stones}=inspect(s);
      if (winner) return winner===who?{depth:0}:null;
      const proving=s.turn===who;
      if (left<(proving?1:2)) return null;
      const choices=local.filter(i=>!s.b[i]);
      if (!proving) {
        choices.push(PASS);
         
        const rank=i=>i===PASS?1:adj[i].some(j=>stones.includes(j))?0:2;
        choices.sort((a,b)=>rank(a)-rank(b));
      }
      const replies=[];
      let best;
      for (const move of choices) {
        const t=after(s,move);
        if (!t) continue;
        const child=prove(t,who,left-1);
        if (!child) {
          if (!proving) return null;
          continue;
        }
        const edge={move,child,depth:child.depth+1};
        if (proving) return edge;
        replies.push(edge);
        if (!best || edge.depth>best.depth) best=edge;
      }
      return best?{...best,replies}:null;
    }
     
     
    function solve(s) {
      for (let depth=0;depth<=12;depth++) {
        const who=depth%2?s.turn:3-s.turn;
        const proof=prove(s,who,depth);
        if (proof) return {...proof,winner:who};
      }
      throw Error('Unresolved corner');
    }
    return {start:startPos,turn,stone,save,anchor,local,cut:map(cut),falseEye:map(falseEye),inspect,after,solve};
  }
  return {corner,cornerCount:corners.length,start,grid,group,key,trial,play,area,daily,coord,PASS,ACCEPT,RESUME,KOMI};
})();
if (typeof module!=='undefined') module.exports=GoRules;
 
const GoArt = (() => {
  const svg=(view,body)=>`<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="${view}">${body}</svg>`;
  const circle=(x,y,r,fill,stroke='none',width=0)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  function stone(p) {
    const ink=p===1?'#191b1d':'#fffdf3', hatch=p===1?'#555453':'#bcb8ad';
    return circle(0,0,9.3,ink,'#251f19',.65)+
      `<path d="M-7 -3 Q-5 -7 0 -7.5 M-6 -2 Q-4 -6 -1 -6 M0 8 Q6 7 8 1 M3 6 Q6 4 6 3" fill="none" stroke="${hatch}" stroke-width=".8"/>`;
  }
  const at=(x,y,body)=>`<g transform="translate(${x} ${y})">${body}</g>`;
  function bowl(p) {
    const stones=[[-18,-9],[2,-19],[19,-8],[15,11],[-3,20],[-19,10],[0,0]];
    return svg('-36 -36 72 72',circle(0,0,35,'#b37943','#281d17',2)+circle(0,0,31,'#633d24','#e9b978',1.8)+
      stones.map(([x,y])=>at(x,y,stone(p))).join(''));
  }
  function board(n,{paper=false,sample=false,count=false,crop,lesson}={}) {
    const points=n===9?[2,4,6]:n===13?[3,6,9]:[3,9,15], lines=n*20;
    const c=lines-10;
    let path='', dots='', pieces='';
    for (let i=10;i<lines;i+=20) path+='M10 '+i+'H'+c+'M'+i+' 10V'+c;
    for (const x of points) for (const y of points) if (n===19 || (x===points[1])===(y===points[1]))
      dots+=circle(10+x*20,10+y*20,2.1,'#23170e');
    if (lesson) {
      pieces=at(10,30,stone(1));
      if (lesson===2) pieces+=at(10,10,stone(2))+circle(30,10,6,'none','#a42014',1.8);
      if (lesson===3) pieces+=at(30,10,stone(1))+circle(10,10,6,'none','#a42014',1.8);
    }
    if (sample) for (const [x,y,p] of [[2,2,1],[3,2,2],[4,2,1],[3,1,1],[3,3,2],[4,3,1],[2,3,1],[2,4,2],[4,4,2],[5,4,1],[6,5,2],[6,6,1],[5,6,2]])
      pieces+=at(10+x*20,10+y*20,stone(p));
    if (count) for (let x=0;x<9;x++) for (let y=0;y<9;y++) {
      if (x===4) continue;
      const p=x<4?1:2;
      pieces+=at(10+x*20,10+y*20,x===3||x===5?stone(p):
        `<rect x="-4" y="-4" width="8" height="8" fill="${p===1?'black':'white'}" stroke="black"/>`);
    }
    return svg(crop || '0 0 '+lines+' '+lines,
      `<rect width="${lines}" height="${lines}" fill="${paper?'white':'#e7b66e'}"/><path d="${path}" fill="none" stroke="#382617" stroke-width=".68"/>`+dots+pieces);
  }
  return {board,bowl,disc:p=>svg('-10 -10 20 20',stone(p))};
})();
if (typeof module!=='undefined') module.exports=GoArt;
(() => {
  const $=id=>document.getElementById(id), cfg=JSON.parse($('cfg').textContent), T=cfg.t;
  if (Soli.edition==='de') {
    $('go-print')?.remove();
    $('go-sheets')?.remove();
  }
  const formatScore=new Intl.NumberFormat(document.documentElement.lang).format;
  const G=GoRules, board=$('board'), key='solicards-go-'+Soli.edition;
  const read=(k,d)=>{try{return JSON.parse(Soli.store.getItem(k))??d;}catch{return d;}};
  const save=(k,v)=>{try{Soli.store.setItem(k,JSON.stringify(v));}catch{}};
  const localScore=['vi','th'].includes(Soli.edition);
  const scoreNumbers=new Intl.NumberFormat(Soli.edition);
  let shownMove;
  const color=p=>p===1?T.black:T.white;
  const format=(line,p)=>line.replace('{}',color(p));
  const options={size:9}, levels=$('opt'), dialog=$('rulesBox'), look=read('solicards-look',{});
  let s, cells=[], log=[], aim, timer, worker, today, solved, daily=location.search.includes('daily');
  if (window.oops) window.oops.thinking=()=>!!(worker);
  let seat=1, replaying=false, offline=false;
  const mine=()=>!s.winner && !solved && !replaying && (Friends.active?Friends.mine:daily || s.turn===seat);
  board.innerHTML=`<div id="go-field"><div id="go-lines"></div><div class="go-grid"></div><div id="go-lens" hidden></div></div>
    <div id="go-rail"><div id="go-bowls"><span></span><button id="go-swap">⇄</button><span></span></div><div id="go-result" role="status" hidden></div>
    <p id="go-message" aria-live="polite"></p>
    <div id="go-actions"><button id="go-place" hidden></button><button id="go-cancel" hidden>${T.cancelPreview}</button>
      <button id="go-replay" hidden>${T.replay}</button><button id="go-pass">${T.pass}</button>
    <button id="go-agree">${T.agree}</button><button id="go-resume">${T.resume}</button>
    <button id="go-resign">${T.resign}</button><button id="go-again">${T.again}</button></div>
    <div id="go-links"><select id="go-size" aria-label="${T.size}">${[9,13,19].map(n=>'<option value="'+n+'">'+n+' × '+n+'</option>').join('')}</select>
    <button id="day">${T.daily}</button></div></div>`;
  const grid=board.querySelector('.go-grid'), say=$('go-message'), lens=$('go-lens'), place=$('go-place'), size=$('go-size');
  const challenge=Soli.challenge(T,null,()=>({
    started:read(key+'-daily','')===today,
    resume:read(key,{}).moves?.length?()=>$('day').click():null
  }));
  function stop() {
    clearTimeout(timer);
    worker?.terminate(); worker=null;
  }
   
   
  function basic() {
    if (s.phase==='mark') return s.marks.length?G.RESUME:G.ACCEPT;
    const adj=G.grid(s.n), area=s.ply>1?G.area(s.b).owner:null;
    let best=-1, move=G.PASS;
    for (let i=0;i<s.b.length;i++) if (!s.b[i]) {
      const t=G.trial(s,i);
      if (t.error || (!t.taken && (area?.[i] || s.ply>s.b.length*2))) continue;
      const air=G.group(t.b,adj,i).libs.length;
      if (!t.taken && air<2) continue;
      const value=t.taken*1000+air;
      if (value>best) { best=value; move=i; }
    }
    return move;
  }
  function compute(hint=false) {
    stop();
    function finish(i) {
      stop();
      if (hint) {
        const line=say.textContent, pass=i===G.PASS;
        if (!pass) preview(i);
        say.textContent=line;
        (pass ? $('go-pass') : place).classList.add('hint');
        Soli.speak(pass ? T.pass : color(s.turn)+' · '+G.coord(s.n,i));
      } else move(i);
    }
    function fallback() {
      offline=true;
      finish(basic());
    }
    if (offline) return fallback();
    try {
      const job=worker=new Worker(cfg.worker);
      job.onmessage=e=>{ if (worker===job && !Friends.active) finish(e.data); };
      job.onerror=e=>{
        e.preventDefault();
        if (worker===job && !Friends.active) fallback();
      };
      job.postMessage({position:s,level:hint?5:+levels.value});
    } catch { fallback(); }
  }
  function preview(i) {
    for (const b of [place,$('go-pass')]) b.classList.remove('hint');
    grid.querySelector('.go-blocked')?.classList.remove('go-blocked');
    if (aim!=null) cells[aim]?.classList.remove('go-aim');
    aim=i;
    place.hidden=lens.hidden=$('go-cancel').hidden=i==null;
    $('go-pass').hidden=daily || i!=null || s.phase!=='play';
    if (i==null) return;
    const {n}=s, x=i%n, y=i/n|0;
    cells[i].classList.add('go-aim');
     
    const picture=GoArt.board(n,{crop:[x*20-20,y*20-20,60,60].join(' ')});
    let pieces='';
    for (let j=0;j<s.b.length;j++) if (s.b[j] && Math.abs(j%n-x)<=1 && Math.abs((j/n|0)-y)<=1)
      pieces+=`<svg x="${j%n*20}" y="${(j/n|0)*20}" width="20" height="20">${GoArt.disc(s.b[j])}</svg>`;
    lens.innerHTML=picture.replace('</svg>',pieces+`<path d="M${x*20-18} ${y*20+10}h56 M${x*20+10} ${y*20-18}v56" stroke="#ad2815" stroke-width="1.5"/></svg>`);
    lens.style.left=x<n/2?'auto':'3%'; lens.style.right=x<n/2?'3%':'auto';
    lens.style.top=y<n/2?'auto':'3%'; lens.style.bottom=y<n/2?'3%':'auto';
    place.textContent=T.place+' '+G.coord(n,i);
    say.textContent=color(s.turn)+' · '+G.coord(n,i);
  }
  function move(m) {
    if (Friends.play(m)) return;
    if (daily) {
      Soli.moved?.();
      const t=G.trial(s,m);
      preview();
      if (t.error || t.b[s.target[0]]) { say.textContent=T.wrong; return; }
      solved=true;
      Soli.finish('go',today);
      challenge(today,true);
    }
    const human=mine() || daily;
    if (!G.play(s,m)) return;
    if (human) Soli.played();
    if (solved) Soli.told?.(true);
    log.push(m);
    render();
  }
  grid.onclick=e=>{
    const button=e.target.closest('[data-i]');
    if (!button) return;
    const i=+button.dataset.i;
    if (practice) return tryMove(i);
    if (s.score) return explain(i);
    if (!mine()) return;
    stop();
    if (s.phase==='mark') { if (s.b[i]) move(i); return; }
    if (daily) save(key+'-daily',today);
    const error=G.trial(s,i).error;
    if (error) {
      preview();
      if (error==='ko') button.classList.add('go-blocked');
      say.textContent=T[error==='occupied'?'illegal':error];
      return;
    }
    preview(i);
  };
  grid.onkeydown=e=>{ if (e.key==='Escape' && aim!=null && !replaying) render(); };
  function explain(i) {
    const {b,n,score}=s;
    const points=b[i]?[i]:G.group(b,G.grid(n),i).stones;
    const owner=score.owner[i];
    const reason=b[i]?T.pointStone:owner?T.pointSpace:b.some(Boolean)?T.pointShared:T.pointEmpty;
    for (const cell of grid.querySelectorAll('.go-counted')) cell.classList.remove('go-counted');
    for (const j of points) cells[j].classList.add('go-counted');
    if (localScore) $('go-why').closest('details').open=true;
    $('go-why').textContent=G.coord(n,i)+' · '+(owner?format(reason,owner):reason).replace('{}',points.length);
  }
  function areaDetails({stones,territory,total}) {
    const note=s.passes>=4?T.kept:s.marks.length?T.removed+' '+s.marks.length:'';
    const row=p=>'<div>'+color(p)+' '+stones[p]+' + '+territory[p]+' = '+(stones[p]+territory[p])+'</div>';
    return `<strong>${format(T.wonBy,s.winner)}${scoreNumbers.format(Math.abs(total[1]-total[2]))}${T.unit} (${scoreNumbers.format(total[s.winner])} : ${scoreNumbers.format(total[3-s.winner])})</strong>
      <details><summary>${T.seeResult}</summary>
      <small>${T.area} · ${T.stones} + ${T.territory}</small>
      ${row(1)}${row(2)}<div>${T.komi} +${scoreNumbers.format(G.KOMI)} = ${scoreNumbers.format(total[2])}</div>
      <small>${T.neutral} ${territory[0]}${note?' · '+note:''}</small>
      <small id="go-why">${T.inspect}</small></details>`;
  }
  function outcome() {
    if (localScore && !s.score) return color(s.winner)+' · '+format(T.resigned,3-s.winner);
    if (!s.score) return format(T.resigned,3-s.winner);
    if (localScore) return areaDetails(s.score);
    const {stones,territory,total}=s.score;
    const note=s.passes>=4?T.kept:s.marks.length?T.removed+' '+s.marks.length:'';
    const margin=formatScore(Math.abs(total[1]-total[2]));
    const win=format(T.wonBy,s.winner)+margin+(T.marginUnit?' '+T.marginUnit:'');
    const line=p=>`<div>${color(p)}　${stones[p]} + ${territory[p]}${p===2?' + '+formatScore(G.KOMI):''} = <b>${formatScore(total[p])}</b></div>`;
    return `<strong>${win}</strong>
      <small>${T.area} · ${T.stones} + ${T.territory}</small>
      ${line(1)}${line(2)}<small>${T.neutral}　${territory[0]}${note?' · '+note:''}</small>
      <small id="go-why">${T.inspect}</small>`;
  }
  function draw(pos,editable,targets) {
    const {n,b,score}=pos, marking=pos.phase==='mark';
    if (cells.length!==b.length) {
      grid.style.setProperty('--lines',n);
       
      lens.style.width=n===9?'46%':n===13?'34%':'27%';
      $('go-lines').innerHTML=GoArt.board(n);
      grid.innerHTML=b.map((_,i)=>'<button data-i="'+i+'"></button>').join('');
      cells=[...grid.children];
      Soli.gridKeys(grid,cells,n);
    }
    const previous=pos.history?.at(-2);
    cells.forEach((c,i)=>{
      const p=b[i], marked=targets.includes(i);
      c.className=(p?'go-stone go-'+p:'')+(marked?' go-mark':'')+(p && i===pos.last?' go-last':!p && previous?.charCodeAt(i+1)?' go-capture':'');
      const owner=score?.owner[i];
      c.innerHTML=p?GoArt.disc(p):owner?'<i class="go-point go-'+owner+'"></i>':'';
      c.setAttribute('aria-label',[G.coord(n,i),p?color(p):owner?color(owner)+' '+T.territory:'',marked?practice?'印':'×':''].join(' ').trim());
      c.setAttribute('aria-disabled',!score && (!editable || (marking?!p:!!p)));
    });
  }
   
  let practice;
  if (T.practice) {
    $('go-links').insertAdjacentHTML('beforeend','<button id="go-corners">'+T.practice+'</button>');
    $('go-rail').insertAdjacentHTML('beforeend',`
      <div id="go-problem" hidden>
        <div id="go-goal"></div>
        <div id="go-reading" role="status"></div>
        <div id="go-steps">
          <button id="go-first">初めから</button>
          <button id="go-prev" aria-label="一手戻る">‹</button>
          <span id="go-ply"></span>
          <button id="go-next" aria-label="一手進む">›</button>
          <button id="go-line"></button>
        </div>
        <div id="go-exercises"><button id="go-leave">${T.back}</button><button id="go-more">次の問題</button></div>
      </div>`);
    $('go-corners').onclick=()=>{
      if (Friends.active || daily || practice) return;
      stop();
      lens.hidden=true;
      $('go-problem').hidden=false;
      $('play-friend').disabled=levels.disabled=true;
      const back=$('undo'), undo=back.onclick, pending=aim;
      back.onclick=()=>problem(practice.index);
      $('go-leave').onclick=()=>{
        practice=null;
        back.onclick=undo;
        $('play-friend').disabled=false;
        $('go-problem').hidden=true;
        render(true);
        if (pending!=null) preview(pending);
        $('go-corners').focus({preventScroll:true});
      };
      problem(0);
    };
    $('go-first').onclick=()=>problem(practice.index);
    $('go-more').onclick=()=>problem((practice.index+1)%G.cornerCount);
    $('go-prev').onclick=()=>{ practice.at--; showProblem(); };
    $('go-next').onclick=()=>{ practice.at++; showProblem(); };
    $('go-line').onclick=()=>{
      const {task,answer,failed}=practice;
       
      const other=task.local.find(i=>i!==answer.move && task.after(task.start,i))??G.PASS;
      practice.at=0;
      tryMove(failed?answer.move:other,true);
    };
  }
  function problem(index) {
    const task=G.corner(index), answer=task.solve(task.start);
    practice={index,task,answer,frames:[{pos:task.start}],at:0};
    showProblem();
  }
  function tryMove(i,review=false) {
    const p=practice, {task,at,frames}=p;
    const pos=frames[at].pos;
    if (at && !p.playable) return;
    if (at && !task.local.includes(i)) {
      $('go-reading').textContent='印の石の近くに打ってください。';
      return;
    }
    const next=task.after(pos,i);
    if (!next) {
      $('go-reading').textContent=T[pos.b[i]?'illegal':G.trial(pos,i).error];
      return;
    }
    frames.length=at+1;
    frames.push({pos:next,move:i});
    let proof=task.solve(next);
    p.failed=proof.winner!==task.turn;
     
     
    while (proof.child && (p.failed || review || frames.length===at+2)) {
      const move=proof.move;
      frames.push({pos:task.after(frames.at(-1).pos,move),move});
      proof=proof.child;
    }
    p.at=Math.min(at+2,frames.length-1);
    p.review=review;
    showProblem();
  }
  function showProblem() {
    const p=practice, {task,frames,at,index,answer,failed,review}=p;
    const {pos,move}=frames[at], {stones,eyes,winner}=task.inspect(pos);
    const end=at===frames.length-1, lost=failed && at>0;
    p.playable=!at || end && !winner && !lost && !review;
    board.dataset.phase='corner';
    board.dataset.turn=p.playable?'you':'end';
    board.dataset.color=pos.turn;
    draw(pos,p.playable,stones);
    const mark=(i,cls,text)=>{
      cells[i].classList.add(cls);
      cells[i].setAttribute('aria-label',cells[i].getAttribute('aria-label')+' '+text);
    };
    if (at>1) {
      const last=frames[at-1].move;
      if (last>=0 && pos.b[last]) mark(last,'go-before','一手前');
    }
    if (move===G.PASS && pos.last!=null) cells[pos.last].classList.remove('go-last');
    const grade=answer.depth===1?'初級':answer.depth===3?'中級':'上級';
    const goal=task.save?'生き':'取り';
    $('go-goal').innerHTML=`詰碁 ${index+1}/${G.cornerCount}　${grade}　<strong>${color(task.turn)}先・${goal}</strong>`;
    const point=i=>i===G.PASS?'手抜き':G.coord(9,i);
    let note=task.save?'赤い印の石で眼を二つ作ります。':'赤い印の石を取ってください。';
    if (at) {
      const played=color(3-pos.turn)+' '+point(move);
      const cut=task.cut!=null && frames[1].move===task.cut;
      const label=lost?'失敗　':review || winner?'正解図　':'';
      if (winner===task.stone) {
        for (const i of eyes) mark(i,'go-eye','眼');
        note=label+played+' で眼が二つ。';
      } else if (winner) {
        mark(move,'go-liberty','最後の呼吸点');
        note=label+played+' で最後の呼吸点をふさぎました。';
      } else if (cut && at===2) {
        note=label+point(task.cut)+' の切りで '+point(task.falseEye)+' はカケ眼。'+color(pos.turn)+'の番です。';
      } else if (move===task.cut) {
        mark(task.falseEye,'go-false','カケ眼');
        note=label+played+' の切りで '+point(task.falseEye)+' はカケ眼です。';
      } else if (lost && at===2) {
        note=label+played+' が急所です。';
      } else {
        note=label+played+(p.playable?'。次は'+color(pos.turn)+'の番です。':'');
      }
    }
    $('go-reading').textContent=note;
    $('go-ply').textContent=at+' / '+(frames.length-1);
    $('go-steps').hidden=frames.length===1;
    $('go-prev').disabled=!at;
    $('go-next').disabled=end;
    $('go-line').hidden=!failed && !review && !winner;
    $('go-line').textContent=failed?'正解図':'別の初手';
    $('undo').disabled=frames.length===1;
    $('undo').toggleAttribute('data-none',frames.length===1);
    $('hint').disabled=!p.playable;
  }
  function render(restore=false) {
    if (practice) return showProblem();
    stop(); preview();
    const {n,turn,b,phase}=s, done=!!s.winner, marking=phase==='mark', friend=Friends.active;
    if (!friend && done && !s.resigned) Soli.told?.(s.winner===seat);
    if (!restore && !friend && !daily) save(key,{size:n,seat,moves:log,resigned:s.resigned});
    draw(s,mine(),marking?s.marks:daily && !solved?s.target:[]);
    board.dataset.turn=done || solved?'end':mine()?'you':'other';
    board.dataset.phase=solved?'solved':phase;
    board.dataset.color=turn;
    const swap=$('go-swap');
    swap.hidden=friend || daily;
    swap.title=T.swap[2-seat];
    swap.setAttribute('aria-label',swap.title);
    for (const p of [1,2]) {
      const bowl=p===1?swap.previousElementSibling:swap.nextElementSibling;
      bowl.classList.toggle('go-on',!done && !solved && turn===p);
      bowl.innerHTML=`${GoArt.bowl(p)}<span>${color(p)}${friend || daily?'':' · '+(p===seat?T.you:T.cpu)}
        ${daily?'':'<small>'+T.captures+' '+s.prisoners[p]+(s.passStones[p]?'<br>'+T.passStones+' '+s.passStones[p]:'')+'</small>'}</span>`;
    }
    say.hidden=done;
    say.textContent=daily?solved?T.solved:T.task:marking?s.accepted && s.marks.length?T.proposal:T.mark:
      s.passes?format(T.passed,s.lastPass)+' · '+(friend?color(turn):mine()?T.turn:T.wait):
      friend?color(turn)+' · '+T.turn:!mine()?T.wait:!s.ply?T.first:T.turn;
    if (!daily && !done) {
      const formatScore=scoreNumbers.format;
      if (marking) {
        const present=G.area(b).total;
        const proposed=s.marks.length?G.area(b.map((v,i)=>s.marks.includes(i)?0:v)).total:present;
        const change=p=>color(p)+' '+formatScore(present[p])+(present[p]===proposed[p]?'':' → '+formatScore(proposed[p]));
        say.textContent=color(turn)+' · '+say.textContent;
        const summary=document.createElement('small');
        summary.textContent=change(1)+' · '+change(2);
        say.append(summary);
      } else if (s.passes>=2) {
        say.textContent=s.passes===2?format(T.resumeTurn,turn)+' '+T.settle:format(T.passed,s.lastPass)+' · '+color(turn);
      }
      if (!friend && offline) say.append(' '+T.fallback);
    }
    const result=$('go-result');
    result.hidden=!done; result.innerHTML=done?outcome():'';
    if (localScore) {
      const details=result.querySelector('details');
      if (details) {
        if (s.last!=null) cells[s.last].classList.add('go-last');
        board.classList.remove('go-expanded');
        details.ontoggle=()=>{
          board.classList.toggle('go-expanded',details.open);
          if (details.open) result.scrollIntoView({block:'nearest'});
          else {
            grid.querySelectorAll('.go-counted').forEach(cell=>cell.classList.remove('go-counted'));
            $('go-why').textContent=T.inspect;
            board.scrollIntoView({block:'nearest'});
          }
        };
      }
      const move=s.history?.at(-1), origin=s.history?.at(-2);
      if (s.last!=null && s.phase==='play' && !s.passes && origin && shownMove===origin &&
          !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const stone=cells[s.last].querySelector('svg');
        const bowl=(b[s.last]===1?swap.previousElementSibling:swap.nextElementSibling).querySelector('svg');
        const from=bowl.getBoundingClientRect(), to=cells[s.last].getBoundingClientRect();
        const dx=from.x-to.x+(from.width-to.width)/2, dy=from.y-to.y+(from.height-to.height)/2;
        stone?.animate([{transform:'translate('+dx+'px,'+dy+'px)'},{transform:'none'}],{duration:240,easing:'ease-out'});
      }
      shownMove=move;
    }
    $('go-again').hidden=!done || friend;
    $('go-replay').hidden=!solved;
    $('go-agree').hidden=$('go-resume').hidden=!marking;
    $('go-resign').hidden=done || friend || daily;
    $('go-pass').disabled=$('go-resign').disabled=$('go-agree').disabled=$('go-resume').disabled=!mine();
    $('hint').disabled=!mine() || marking;
    Computer.free(!friend && !daily && (mine() || done),!friend && !daily && mine());
    $('go-links').hidden=friend;
    if (T.practice) $('go-corners').hidden=daily;
    size.hidden=levels.disabled=daily;
    size.value=n;
    $('day').textContent=daily?T.back:T.daily;
    $('day').title=T.daymatch.hint;
    if (!friend && !daily && !done && !mine()) timer=setTimeout(()=>compute(),Computer.delay(520));
  }
  function open(saved) {
    log=[]; solved=replaying=false; offline=false;
    if (daily) {
      today=Soli.dealDate();
      s=G.daily(today);
    } else {
      seat=saved?.seat===2?2:1;
      s=G.start(options.size=saved?.size??options.size);
      for (const m of saved?.moves || []) {
        if (!G.play(s,m)) break;
        log.push(m);
      }
      if (saved?.resigned) Object.assign(s,{resigned:true,phase:'end',winner:3-seat});
    }
    render();
    challenge(daily?today:'');
  }
  function fresh(n,nextSeat=seat) {
    const start=()=>{ Computer.forget(); open({size:n,seat:nextSeat}); };
    if (s.ply && !s.winner && !daily) Soli.confirmNew(T,start,nextSeat!==seat?$('go-swap').title:'');
    else start();
  }
  $('go-swap').onclick=()=>fresh(s.n,3-seat);
  size.onchange=()=>{ const n=+size.value; size.value=s.n; fresh(n); };
   
  levels.value=read(key+'-strength',[1,1,4,5][read(key+'-level',1)]||1);
  levels.onchange=()=>{save(key+'-strength',+levels.value); offline=false; render();};
  $('go-cancel').onclick=()=>{
    const i=aim;
    render();
    cells[i]?.focus({preventScroll:true});
  };
   
  function replayed() { s=replaying; solved=true; replaying=false; }
  $('go-replay').onclick=()=>{
    if (!daily || !solved) return;
    replaying=s;
    s=G.daily(today);
    solved=false;
    render();
    preview(replaying.last);
    place.hidden=$('go-cancel').hidden=true;
    timer=setTimeout(()=>{ replayed(); render(); },1200);
  };
  place.onclick=()=>{if (mine() && aim!=null) move(aim);};
  $('go-pass').onclick=()=>move(G.PASS);
  $('go-agree').onclick=()=>move(G.ACCEPT);
  $('go-resume').onclick=()=>move(G.RESUME);
  $('go-resign').onclick=()=>Soli.confirmNew({...T,sure:T.sureResign,neu:T.resign},()=>{
    Object.assign(s,{phase:'end',winner:3-seat,resigned:true});
    render();
  });
  $('day').onclick=()=>{
    daily=!daily;
    history.replaceState(null,'',location.pathname+(daily?'?daily':''));
    Computer.forget(); open(read(key,null)); Soli.round?.(log.length);
  };
  $('new').onclick=$('go-again').onclick=()=>practice?$('go-more').click():fresh(s.n);
  $('hint').onclick=()=>{
    if (practice) {
      const {task,frames,at}=practice;
      const move=task.solve(frames[at].pos).move;
      cells[move].classList.add('go-aim');
      return;
    }
    if (!daily) { preview(); return compute(true); }
    const line=say.textContent;
    preview(s.b.findIndex((p,i)=>!p && G.trial(s,i).b?.[s.target[0]]===0));
    say.textContent=line; place.classList.add('hint');
  };
  if (dialog) {  
    dialog.innerHTML='<h2>'+$('rules').title+'</h2>'+cfg.steps.map(x=>'<p>'+x+'</p>').join('')+'<button class="done">'+T.done+'</button>';
    dialog.onclick=e=>{if(e.target===dialog || e.target.closest('.done')) dialog.close();};
    $('rules').onclick=()=>dialog.showModal();
  }
  const sty=$('sty');
  const paint=()=>document.documentElement.dataset.table=look.table || 'green';
  sty.innerHTML='<div>'+['green','blue','wine','night'].map(v=>'<button class="sw sw-table" data-v="'+v+'" aria-label="'+cfg.styles[v]+'"></button>').join('')+'</div>';
  sty.onclick=e=>{
    if (e.target===sty) return sty.close();
    if (e.target.dataset.v) {look.table=e.target.dataset.v; save('solicards-look',look); paint();}
  };
  $('style').onclick=()=>sty.showModal();
  paint();
  if ($('go-print')) $('go-print').onclick=()=>window.print();
  Computer.undo(()=>({size:s.n,seat,moves:log,resigned:s.resigned}),open);
  Friends.mount(G,options,(position,r)=>{
    stop(); daily=solved=replaying=false; challenge('');
    s=position;
    if (r.end!=null && !s.winner) Object.assign(s,{winner:r.end+1,phase:'end'});
    render();
  },position=>position.passes?T.pass:position.last==null?'':G.coord(position.n,position.last),[T.black,T.white]);
  Friends.solo(()=>open(read(key,null)));
  addEventListener('pagehide',()=>{ stop(); if (replaying) replayed(); });
  addEventListener('pageshow',e=>{ if (e.persisted && !Friends.active) render(); });
})();
