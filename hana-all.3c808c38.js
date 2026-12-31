 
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
 
var Hana = (() => {
  let rand = () => Math.random();
  const month = (c) => (c >> 2) + 1, cards = Array.from({ length: 48 }, (_, i) => i);
  const lights = [0,8,28,40,44], animals = [4,12,16,20,24,29,32,36,41], ribbons = [1,5,9,13,17,21,25,33,37,42];
  const kind = cards.map((c) => lights.includes(c) ? 0 : animals.includes(c) ? 1 : ribbons.includes(c) ? 2 : 3);
  const groups = (h) => {
    const g = [[],[],[],[]];
    for (const c of h) { g[kind[c]].push(c); if (c === 32) g[3].push(c); }
    return g;
  };
  const dryLights = lights.filter((c) => c !== 40);
  const sets = [[8,32],[28,32],[24,36,20],[1,5,9],[21,33,37]], redBlue = sets[3].concat(sets[4]);
  const examples = [lights, dryLights, [0,8,28,40], [0,8,28], ...sets, redBlue, animals.slice(0,5), ribbons.slice(0,5),
    cards.filter((c) => kind[c] === 3).slice(0,10), [0,1,2,3], [0,2,5,6,8,9,24,26]];
  const names = ['五光','四光','雨四光','三光','花見で一杯','月見で一杯','猪鹿蝶','赤短','青短','赤短・青短の重複','たね','たん','かす','手四','くっつき'];
  const points = [10,8,7,5,5,5,5,5,5,10,1,1,1,6,6];
  const role = (id, cards, extra = 0) => ({ id, name: names[id], cards, pts: points[id] + extra });
  function yaku(h, o = {}) {
    const g = groups(h), light = g[0], rain = light.includes(40), n = light.length, out = [];
    if (n === 5 || n === 4 || (n === 3 && !rain)) out.push(role(n === 5 ? 0 : n === 3 ? 3 : rain ? 2 : 1, light));
    const both = redBlue.every((c) => h.includes(c));
    for (let i = o.cup === false ? 2 : 0; i < (both ? 3 : 5); i++) if (sets[i].every((c) => h.includes(c))) out.push(role(i + 4, sets[i]));
    if (both) out.push(role(9, redBlue));
    for (let i = 1; i <= 3; i++) {
      const extra = g[i].length - (i === 3 ? 10 : 5);
      if (extra >= 0) out.push(role(9 + i, g[i], extra));
    }
    return out;
  }
  function near(h, other, o) {
    const out = [], g = groups(h);
    const add = (i,n) => { if (n > 0 && n <= 2) out.push([n,i]); };
    for (let i = o.cup ? 0 : 2; i < sets.length; i++) {
      const set = sets[i], have = set.filter((c) => h.includes(c)).length;
      if (have && !set.some((c) => other.includes(c))) add(4+i,set.length-have);
    }
    const dry = g[0].filter((x) => x !== 40).length;
    if (dryLights.filter((c) => !other.includes(c)).length >= 3) add(3,3-dry);
    if (!other.some(c => dryLights.includes(c))) add(1,4-dry);
    if (!other.some(c => kind[c] === 0)) add(0,5-g[0].length);
    if (dry < 4 && !other.includes(40) && other.filter((c) => kind[c] === 0).length < 2) add(2,4-g[0].length);
    const unavailable = groups(other);
    for (let i = 1; i <= 3; i++) {
      const need = i === 3 ? 10 : 5;
      if ([0,9,10,25][i]-unavailable[i].length >= need) add(9+i,need-g[i].length);
    }
    return out.sort((a,b) => a[0]-b[0]).slice(0,2).map(([n,i]) => names[i] + ' あと' + n + '枚');
  }
  function opening(h) {
    const four = h.find((c) => matches(h, c).length === 4);
    if (four != null) return role(13, matches(h, four));
    if (h.length === 8 && h.every((c) => matches(h, c).length === 2)) return role(14, h);
  }
  const matches = (h, c) => h.filter((a) => month(a) === month(c));
  const sum = (list) => list.reduce((v, y) => v + y.pts, 0);
  function score(list, o, counter) {
    const base = sum(list), double = base >= 7 && o.double !== false;
    return { base, double, counter, pts: base * (double ? 2 : 1) * (counter ? 2 : 1) };
  }
  function shuffle(d) {
    for (let i = d.length - 1; i; i--) { const j = Math.floor(rand() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
    return d;
  }
  function start(o = {}, prev, pack = () => shuffle(cards.slice())) {
    const dealer = prev ? (prev.result.win < 0 ? 1 - prev.dealer : prev.result.win) : Math.floor(rand() * 2);
    const S = { o: prev ? prev.o : { rounds: 6, cup: true, double: true, numbers: false, ...o }, dealer, turn: dealer,
      history: prev ? prev.history.slice() : [], totals: prev ? prev.totals.slice() : [0,0], won: [[],[]], called: [0,0], phase: 'hand' };
    do {
      S.deck = pack(); S.table = []; S.hand = [[],[]];
      for (let i = 0; i < 4; i++) for (const h of [S.table,S.hand[1-dealer],S.hand[dealer]]) h.push(...S.deck.splice(0,2));
    } while (S.table.some((c) => matches(S.table,c).length === 4));
    for (const h of S.hand) h.sort((a,b) => a-b);
    const first = S.hand.map(opening);
    if (first.some(Boolean)) finish(S, first.every(Boolean) ? -1 : first[0] ? 0 : 1, first.filter(Boolean));
    return S;
  }
  function finish(S, win, list = []) {
    const result = win < 0 ? score([],S.o,false) : score(list,S.o,!!S.called[1-win]);
    if (win >= 0) S.totals[win] += result.pts;
    S.history.push(S.totals.slice());
    S.phase = 'end'; S.result = { ...result, win, list, over: S.history.length === S.o.rounds };
  }
   
  function play(S, a) {
    const p = S.turn, h = S.hand[p];
    if (S.phase === 'hand') {
      if (!h.includes(a)) throw Error('Missing card');
      h.splice(h.indexOf(a), 1); S.face = a; S.phase = 'played'; return;
    }
    if (S.phase === 'call') {
      if (a === 'stop') return finish(S, p, S.list);
      if (a !== 'koi') throw Error('Expected decision');
      S.called[p] = sum(S.list);
    } else {
      if (!['played','draw'].includes(S.phase)) throw Error('Round over');
      let take = matches(S.table, S.face);
      if (take.length === 2) { if (!take.includes(a)) throw Error('Expected match'); take = [a]; }
      if (!take.length) S.table.push(S.face);
      else { S.won[p].push(S.face, ...take); S.table = S.table.filter((c) => !take.includes(c)); }
      if (S.phase === 'played') { S.face = S.deck.pop(); S.phase = 'draw'; return; }
      delete S.face;
      const list = yaku(S.won[p], S.o);
       
      if (sum(list) > S.called[p]) {
        if (!h.length) return finish(S, p, list);
        S.phase = 'call'; S.list = list; return;
      }
    }
    delete S.list;
    if (!S.hand[1-p].length) return finish(S, -1);
    S.turn = 1-p; S.phase = 'hand';
  }

   
  function view(S) {
    const { turn: p, phase, table, face, o, list, history } = S;
    return { phase, table, face, o, list, hand: S.hand[p], mine: S.won[p], theirs: S.won[1-p], counter: !!S.called[1-p],
      gap: S.totals[p] - S.totals[1-p], last: history.length === o.rounds - 1 };
  }
  function choose(V, level) {
    const { phase, face, hand, table, mine, theirs, o } = V;
    if (phase === 'call') {
      if (level === 1) return greedy(V) ? 'koi' : 'stop';
      if (level === 2) return 'stop';
      return risk(V) ? 'koi' : 'stop';
    }
    const lead = phase === 'hand', options = lead ? hand : matches(table, face);
    if (!lead && options.length !== 2) return null;
    if (options.length === 1) return options[0];
    const hard = level === 3, own = groups(mine), opp = groups(theirs), base = sum(yaku(mine,o));
    const unseen = hard && cards.filter((c) => c !== face && !hand.includes(c) && !table.includes(c) && !mine.includes(c) && !theirs.includes(c));
     
    function value(c, h, other, g) {
      let v = [.45,.32,.32,.16][kind[c]];
      if (kind[c] === 0 && c !== 40 && dryLights.filter((x) => !other.includes(x)).length >= 3) v += [.6,1.4,4,3][g[0].filter((x) => x !== 40).length];
      for (const set of sets) if (set.includes(c) && (o.cup || !set.includes(32)) && !set.some((x) => other.includes(x))) {
        const need = set.filter((x) => !h.includes(x)).length;
        v += [0,5,1.65,.55][need];
      }
      for (let i = 1; i <= 3; i++) if (kind[c] === i || (c === 32 && i === 3)) v += 1 / Math.max(1,(i === 3 ? 10 : 5) - g[i].length);
      return v;
    }
    let best, max = -Infinity;
    for (const a of options) {
      const c = lead ? a : face, targets = lead ? matches(table,c) : [a];
      for (let take of targets.length === 2 ? targets.map((x) => [x]) : [targets]) {
        let gain = [c,...take], pts = take.length ? sum(yaku(mine.concat(gain),o)) - base : 0;
         
        if (level === 1 && !pts && rand() < .7) { take = []; gain = [c]; }
        let v = level === 1 ? pts + rand() * 2 : pts * 4;
        if (!hard) v += (take.length ? 1 : -1) * gain.reduce((n,x) => n + [level === 1 ? 2 : 1,.7,.5,.2][kind[x]],0);
        else {
          const left = matches(unseen,c);
          const attack = gain.reduce((n,x) => n + value(x,mine,theirs,own),0);
          const block = gain.reduce((n,x) => n + value(x,theirs,mine,opp),0);
          if (take.length) v += attack + (left.length ? .85 * block : -attack * .5);
          else v -= left.length ? attack + block + left.reduce((n,x) => n + value(x,theirs,mine,opp),0) / left.length : 0;
        }
        if (v > max) { best = a; max = v; }
      }
    }
    return best;
  }
   
  function greedy({ list, o, counter, gap, last, hand }) {
    const { base, pts } = score(list,o,counter);
    if (last && gap + pts !== 0) return gap + pts < 0;
    return rand() < (hand.length < 2 ? .1 : base >= 5 ? .35 : .7);
  }
   
  function risk(V) {
    const { mine, theirs, table, hand, o, last, gap, counter, list } = V;
    const bank = score(list,o,counter);
    if (last && gap + bank.pts !== 0) return gap + bank.pts < 0;
    const unseen = cards.filter((c) => !hand.includes(c) && !table.includes(c) && !mine.includes(c) && !theirs.includes(c));
    function next(h, c) {
      const t = matches(table,c);
      if (!t.length) return 0;
      const gain = (a) => sum(yaku(h.concat(c,a),o));
      return t.length === 2 ? Math.max(...t.map(gain)) : gain(t);
    }
    const danger = sum(yaku(theirs,o)), threats = unseen.filter((c) => next(theirs,c) > danger).length;
    const safe = hand.some((c) => next(mine,c) > bank.base && !matches(unseen,c).length);
    if (safe && !threats) return true;
    const outs = hand.filter((c) => next(mine,c) > bank.base).length;
    return !counter && !threats && bank.base < 7 && outs > 0 && hand.length > 1;
  }
   
  return { month, kind, groups, examples, names, points, yaku, near, opening, score, start, matches, play, view,
    choose: Levels.wrap('koikoi', choose, () => rand(), 1), random: (f) => { rand = f; } };
})();
if (typeof module !== 'undefined') module.exports = Hana;
 
(() => {
  const localStorage = Soli.store;
  const H = Hana, $ = (id) => document.getElementById(id), cfg = JSON.parse($('cfg').textContent), T = cfg.t, pack = cfg.decks[0];
  const board = $('board'), end = $('end'), key = 'solicards-' + cfg.game, root = document.documentElement;
  const read = (k, def) => { try { return JSON.parse(localStorage.getItem(k)) ?? def; } catch { return def; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {   } };
  const rules = { ...Object.fromEntries(cfg.options.map((o) => [o.id,o.def])), ...read(key + '-rules',{}) };
  const names = T.names || H.names;
  const round = (n) => T.round.replace('{}',n);
  const points = (n) => n + (n === 1 ? T.point : T.pointsUnit);
   
  const progress = new Map();
  if (T.near) H.names.forEach((name,i) => {
    for (const n of [1,2]) progress.set(name + ' あと' + n + '枚', names[i] + T.near.replace('{}',n));
  });
  let S = read(key)?.S || H.start(rules), level = read(key + '-opt',2), timer, waiting;
  Soli.round?.(S.hand[0].length<8);
  board.innerHTML = '<div class="top"><b id="rival"></b><div id="backs"></div><button id="guide">' + T.list + '</button></div><div id="theirs"></div><div id="field"></div><div id="mine"></div><div id="message" aria-live="polite"></div><div id="hand"></div>';
  board.insertAdjacentHTML('afterend','<dialog id="book" class="rules"><header><h2>' + T.heading + '</h2><button>' + T.done + '</button></header></dialog><dialog id="callBox" class="rules" aria-label="' + T.callLabel + '"></dialog>');
  const book = $('book'), box = $('callBox');
  book.append(document.querySelector('.yaku').cloneNode(true));
  function guide() {
    book.querySelectorAll('[data-yaku="4"],[data-yaku="5"]').forEach((el) => el.classList.toggle('off',!S.o.cup));
    if (!book.open) book.showModal();
    book.scrollTop = 0;
  }
  $('guide').onclick = guide;
  book.onclick = (e) => { if (e.target === book || e.target.closest('button')) book.close(); };
  const flower = (c) => pack.flowers[c >> 2];
  const label = (c) => pack.labels[c];
  const card = (c) => `<i role="img" aria-label="${label(c)}" class="hf" style="--r:${c >> 2};--s:${c % 4}">${H.month(c)}</i>`;
  const button = (c, cls, enabled) => `<button data-id="${c}" aria-label="${label(c)}" class="${cls}"${enabled ? '' : ' disabled'}>${card(c)}</button>`;
  function captures(p) {
    const h = S.won[p], groups = H.groups(h), near = H.near(h,S.won[1-p],S.o);
    const row = groups.map((a,i) => `<div><span>${pack.suits[i]} <b>${a.length}</b></span><div style="--n:${Math.max(1,a.length-1)}">${a.map(card).join('')}</div></div>`);
    return `<div class="takes">${row.join('')}</div><small>${S.called[p] ? '<b>' + T.active + '</b>' + T.gap : ''}${near.map((msg) => progress.get(msg) || msg).join(T.gap)}</small>`;
  }
  function layout() {
    const top = board.getBoundingClientRect().top + scrollY, w = board.clientWidth;
    const wide = innerWidth >= 560 && innerHeight <= 500;
     
    const line = $('scoreline'), felt = getComputedStyle(board.parentElement), under = innerWidth > 760 ? 74 :
      line.offsetHeight + parseFloat(getComputedStyle(line).marginTop) + parseFloat(felt.paddingBottom) + parseFloat(felt.borderBottomWidth);
    const h = wide ? innerHeight-42 : Math.min(780,Math.max(405,Soli.height() - top - Math.ceil(under)));
    const hand = wide ? Math.min(44,h*.14) : Math.max(Math.min(42,w/8),Math.min((w-35)/8,h*.122,86)), mini = wide ? 18 : Math.min(h*.054,40);
    board.style.height = h+'px';
    board.style.setProperty('--hand',hand+'px');
    board.style.setProperty('--mini',mini+'px');
     
     
    const field = $('field'), gap = w < 600 ? 6 : 10, side = Soli.sideways() ? 38 : 0, rows = r => {
      const n = Math.ceil(S.table.length/r), across = Math.max(4,n)+1;
      return {n:Math.max(1,n), width:Math.min(110,(w-side-gap*across)/across,(field.clientHeight-gap*(r-1)-(wide ? 8 : 20))/(1.64*r))};
    };
    const single = rows(1), double = rows(2), {n,width} = wide || single.width > double.width ? single : double;
    field.style.cssText = `--n:${n};--w:${width}px;--gap:${gap}px;padding:${wide ? 0 : 8}px 0 0 ${side}px`;
  }
  const players = CardReview.seats(cfg,2,render);
  const player = players.names;
   
   
  const rows = new Map();
  function showRow(id,html) {
    if (rows.get(id) === html && !$(id).querySelector('.closing')) return;
    rows.set(id,html);
    $(id).innerHTML = html;
  }
  function render() {
    const { turn:p, phase, face, table, hand, o, dealer, history, totals } = S, lead = phase === 'hand';
    const targets = face == null ? [] : H.matches(table,face), pick = !p && targets.length === 2;
    waiting = !p && (lead || pick || phase === 'call');
    board.dataset.turn = waiting ? 'me' : 'wait';
    board.dataset.phase = phase;
    root.classList.toggle('monthNumbers',!!o.numbers);
    Soli.write($('rival'),player[1] + (dealer ? T.dealer : ''));
    showRow('backs',S.result ? hand[1].map(card).join('') : '<i></i>'.repeat(hand[1].length));
    showRow('theirs',captures(1)); showRow('mine',captures(0));
    $('field').innerHTML = `<div class="stock">${face == null ? '<i></i>' : card(face)}${phase === 'played' ? `<span class="own">${T.hand}</span>` : `<span role="img" aria-label="${T.stock + S.deck.length}">${S.deck.length}</span>`}</div><div class="spread">` +
      table.map((c) => button(c,pick && targets.includes(c) ? 'lit' : '',pick && targets.includes(c))).join('') + '</div>';
    $('message').textContent = pick ? T.pick : lead ? (p ? T.theirTurn : T.turn) :
      phase === 'call' ? T.made[p] : face == null ? '' :
      (targets.length ? (targets.length === 3 ? T.takeFour : T.takeTwo) : T.play)[p] + T.gap + flower(face);
    $('hand').innerHTML = hand[0].map((c) => button(c,lead && !p && H.matches(table,c).length ? 'ready' : '',lead && !p)).join('');
    showRow('scoreline',`<span>${round(history.length + +!S.result)}${T.of.replace('{}',o.rounds)}</span><span>${T.you}${dealer ? '' : T.dealer} <b>${totals[0]}</b></span><span>${T.rival} <b>${totals[1]}</b></span>`);
    $('hint').disabled = !waiting;
     
    Computer.free(waiting || !!S.result,waiting && phase !== 'call');
    layout();
  }
  function hint() {
    if (!waiting) return;
    const a = H.choose(H.view(S),3);
    const b = S.phase === 'call' ? $(a) : board.querySelector('button:enabled[data-id="' + a + '"]');
    if (b) {
      b.classList.add('best');
      Soli.speak(T.suggest + (S.phase === 'call' ? b.textContent : label(a)));
    }
  }
  $('hint').onclick = hint;
  function preview(c) {
    if (S.phase !== 'hand' || !waiting) return;
    for (const b of board.querySelectorAll('.spread button')) b.classList.toggle('lit',c != null && H.month(+b.dataset.id) === H.month(c));
  }
  for (const type of ['pointerover','pointerdown','focusin']) $('hand').addEventListener(type,(e) => {
    const b = e.target.closest('button'); if (b) preview(+b.dataset.id);
  });
  for (const type of ['pointerleave','pointercancel','focusout']) $('hand').addEventListener(type,() => preview());
  board.addEventListener('click',(e) => {
    const b = e.target.closest('button[data-id]:enabled');
    if (waiting && b) move(+b.dataset.id);
  });
  const roles = (list) => list.map((y) => `<div class="made"><strong>${names[y.id]}${T.gap}${points(y.pts)}</strong><div style="--n:${Math.max(1,y.cards.length-1)}">${y.cards.map(card).join('')}</div></div>`).join('');
  function decision() {
    const { pts } = H.score(S.list,S.o,!!S.called[1-S.turn]);
    box.innerHTML = `<div>${roles(S.list)}</div>` + (S.turn ? '<p>' + T.thinking + '</p>' :
      `<p>${T.risk}</p><div class="buttons"><button id="koi">${T.koi}</button><button id="stop">${T.stop}${points(pts)}</button></div><div class="tools"><button id="look">${T.list}</button><button id="advice">${T.hint}</button></div>`);
    if (!S.turn) {
      $('look').onclick = guide; $('advice').onclick = hint;
      for (const a of ['koi','stop']) $(a).onclick = () => move(a);
    }
    box.showModal();
  }
  box.oncancel = (e) => e.preventDefault();
  box.onclose = () => {
    if (S.phase === 'call' && !S.turn && !S.result && !box.open) decision();
  };
  function finish() {
    const { win, list, over, base, double, counter, pts } = S.result, [a,b] = S.totals;
    const victory = (p) => p < 0 ? T.draw : T.victory[p];
    $('endh').textContent = over ? victory(a === b ? -1 : +(a < b)) : round(S.history.length) + T.gap + victory(win);
    const tally = double || counter ? points(base) + (double ? T.seven : '') + (counter ? T.counter : '') + T.equals + points(pts) : points(pts);
    const calc = win < 0 ? (list.length ? T.both : T.neither) :
      (over ? player[win] + T.gap : '') + (double || counter ? '' : T.sum) + tally;
    $('endb').innerHTML = roles(list) + `<p>${calc}</p><table><thead><tr><th>${T.totals}</th><th>${T.you}</th><th>${T.rival}</th></tr></thead><tbody>` +
      S.history.map(([x,y],i) => `<tr><th>${round(i+1)}</th><td>${x}</td><td>${y}</td></tr>`).join('') + '</tbody></table>';
    $('endgo').textContent = over ? T.again : T.next;
    $('endgo').onclick = () => { end.hidden = true; board.closest('.desk').inert = false; deal(over); };
    let why = win < 0 ? calc : [player[win]+' '+points(pts),...list.map(y=>names[y.id])].join(' · ');
    if (over) why += ' · '+$('endh').textContent;
    $('message').textContent = '';
     
    const made = new Set(list.flatMap(y=>y.cards).map(label));
    if (win >= 0) $(win ? 'theirs' : 'mine').querySelectorAll('.hf').forEach(el=>el.classList.toggle('closing',made.has(el.getAttribute('aria-label'))));
    Soli.told?.(win===0);
    HandEnd.show(T,why,{won:over?a>b:win===0,short:!over,named:win<0 ? 0 : 1});
  }
  end.className = 'hanaEnd';
  function move(a) {
    if (!S.turn) Soli.played();
     
    H.play(S,a);
    if (box.open) box.close();
    run(a === 'koi');
  }
  function run(called = false) {
    write(key,{ S }); render();
    if (S.result) return finish();
    if (called) $('message').textContent = T.called[1-S.turn];
    if (S.phase === 'call') decision();
    if (waiting) return;
    const ms = S.phase === 'call' ? 1550 : called ? 1150 : S.phase === 'hand' ? 520 : 900;
    function next() {
      if (book.open || $('rulesBox').open || $('sty').open) { timer = setTimeout(next,250); return; }
      move(H.choose(H.view(S),level));
    }
    timer = Computer.next(next,ms);
  }
  function deal(fresh) {
    EndShow.reset(); Computer.reset(); Computer.forget(); Computer.cancel(timer); S = H.start(rules,fresh ? null : S); run(); }
  $('new').onclick = () => CardReview.confirmNew(T, !S.result?.over, () => deal(true));
  $('opt').value = level;
  $('opt').onchange = () => { level = +$('opt').value; write(key + '-opt',level); };
  const panel = $('rulesBox');
  $('rules').onclick = () => {
    panel.innerHTML = `<h2>${T.rules}</h2>` + cfg.options.map(({id,label,note,values,names}) => `<label class="opt">` +
      (values ? `<span>${label}</span><select data-o="${id}">${values.map((v,i) => `<option value="${v}"${rules[id] === v ? ' selected' : ''}>${names[i]}</option>`).join('')}</select>` :
        `<input type="checkbox" data-o="${id}"${rules[id] ? ' checked' : ''}><span>${label}<small>${note}</small></span>`) + '</label>').join('') +
      `<p class="note">${T.rulesNote}</p><button class="done">${T.done}</button>`;
    panel.showModal();
  };
  panel.onclick = (e) => { if (e.target === panel || e.target.closest('.done')) panel.close(); };
  panel.onchange = ({target:b}) => {
    rules[b.dataset.o] = b.type === 'checkbox' ? b.checked : +b.value; write(key + '-rules',rules);
    if (b.dataset.o === 'numbers') { S.o.numbers = rules.numbers; write(key,{ S }); root.classList.toggle('monthNumbers',rules.numbers); }
  };
  const sty = $('sty'), look = read('solicards-look',{});
  root.dataset.table = look.table || 'green';
  sty.innerHTML = '<div>' + ['green','blue','wine','night'].map((x) => `<button class="sw sw-table" data-v="${x}" aria-label="${T.styles[x]}"></button>`).join('') + '</div>';
  $('style').setAttribute('aria-label',T.style);
  $('style').onclick = () => sty.showModal();
  sty.onclick = (e) => {
    const x = e.target.dataset.v;
    if (x) { root.dataset.table = look.table = x; write('solicards-look',look); }
    if (x || e.target === sty) sty.close();
  };
  Computer.undo(() => S,was => {
    EndShow.reset(); end.hidden = true; board.closest('.desk').inert = false; Computer.cancel(timer);
    S = was; run();
  });
  addEventListener('resize',layout);
  document.fonts.ready.then(layout);
  run();
})();
