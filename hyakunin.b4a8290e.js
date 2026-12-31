 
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

const Hyakunin = (() => {
  function poem([id,poet,verse,old,modern,key,meaning]) {
    const lower = old.split(' ').slice(3).join('');
    const card = lower.normalize('NFD').replace(/[\u3099\u309a]/g,'');
     
    const sound = modern.replaceAll(' ','').replace(/^おうこ/,'おおこ');
    const columns=[card.slice(0,5),card.slice(5,10),card.slice(10)];
    return {id,poet,verse,old,modern,key,meaning,lower,card,sound,columns};
  }
  function shuffle(list) {
    const a = list.slice();
    for (let i=a.length-1;i>0;i--) {
      const j = Math.floor(Math.random()*(i+1));
      [a[i],a[j]] = [a[j],a[i]];
    }
    return a;
  }
  function choose(book,selection,missed,size) {
    const pool = book.filter(p => {
      if (selection==='miss') return missed.has(p.id);
      if (selection.startsWith('k')) return p.key.length===Number(selection.slice(1));
      if (selection.startsWith('n')) return Math.floor((p.id-1)/10)===Number(selection.slice(1));
      return true;
    });
    const deck = shuffle(pool);
    return selection==='one' ? deck.slice(0,size) : deck;
  }
  function scatter(deck,size) {
    const rest=deck.slice(), scores=[0,0];
    let cards=[], order=[], target, answer;
    function next() {
      if (!order.length) {
        cards=rest.splice(0,size);
        order=shuffle(cards);
      } else cards=cards.map(p=>p===target ? null : p);
      target=order.pop();
      answer=null;
    }
    function take(p,cpu=false) {
      if (answer || !target || !cards.includes(p) || !p) return;
      const won=!cpu && p===target;
      scores[won?0:1]++;
      return answer={target,won,wrong:won||cpu?null:p};
    }
    next();
    return {get cards(){return cards},get target(){return target},get answered(){return !!answer},
      get done(){return !!answer && !order.length && !rest.length},
      get newDeal(){return !!answer && !order.length && !!rest.length},
      scores,take,next};
  }
   
  function hear(cards,prefix) {
    if (!prefix) return;
    const matches=cards.filter(p=>p && p.sound.startsWith(prefix));
    if (matches.length===1) return matches[0];
  }
   
  const reaction = (level,random=Math.random) => (level<0 ? 5500 : [3800,2700,850][level]) + Math.floor(random()*400);
  const monks=[8,10,12,21,47,66,69,70,82,85,86,87,95];
  const women=[2,9,19,38,53,54,56,57,58,59,60,61,62,65,67,72,80,88,89,90,92];
  const raised=[1,2,13,15,68,77,99,100];
  const role = id => monks.includes(id)?'坊主':women.includes(id)?'姫':'殿';
  function flipGame(deck,count,semimaru,platform) {
    const hands=Array.from({length:count},()=>[]), middle=[], stock=deck.slice();
    let turn=0;
    function flip() {
      const p=stock.pop();
      if (!p) return;
      const who=turn, hand=hands[who], kind=role(p.id), all=semimaru && p.id===10;
      const collected=middle.length;
      hand.push(p);
      if (all) for (const h of hands) middle.push(...h.splice(0));
      else if (kind==='坊主') middle.push(...hand.splice(0));
      else if (kind==='姫') hand.push(...middle.splice(0));
      const extra=!!stock.length && platform && raised.includes(p.id);
      if (!extra) turn=(who+1)%count;
      return {p,who,kind,all,extra,collected};
    }
    return {hands,middle,stock,flip,get turn(){return turn}};
  }
  return {poem,choose,scatter,hear,reaction,shuffle,role,flipGame};
})();
if (typeof module!=='undefined') module.exports=Hyakunin;

(() => {
  const el=id=>document.getElementById(id);
  const {t,rows}=JSON.parse(el('cfg').textContent);
  const articles=[...document.querySelectorAll('#h-book article')];
  const book=(rows || articles.map((a,i)=>[i+1,...['h3 span','.h-verse','p:nth-of-type(3) span','p:nth-of-type(4) span','strong','p:last-child'].map(s=>a.querySelector(s).textContent)])).map(Hyakunin.poem);
  const board=el('board'), mode=el('h-mode'), range=el('h-range'), people=el('h-people'), speed=el('h-speed');
  const size=el('h-size'), take=el('h-take');
  size.value=innerWidth>=920 && innerHeight>500 ? '20' : '10';
  const read=el('h-read'), grid=el('h-cards'), start=el('h-start'), stock=el('h-stock'), turn=el('h-turn');
  const semi=el('h-semi'), dan=el('h-dan'), rules=el('rulesBox');
  const saved='solicards-hyakunin-missed';
  const missed=new Set((Soli.store.getItem(saved)||'').split(',').map(Number).filter(n=>book[n-1]));
  const prints=new Image();
  const flip=()=>mode.selectedIndex===1;
  function loadPrints() {
    if (!prints.src) prints.src='/img/hyakunin-1680.webp';
    return prints.decode();
  }
  const suit=p=>`<span class="h-kana">${p.columns.map(s=>`<span class="${s.length===6?'h-six':''}">${s}</span>`).join('')}</span>`;
  const portrait=p=>`<span class="h-printing" style="background-position:${(p.id-1)%10*100/9}% ${Math.floor((p.id-1)/10)*100/9}%" role="img" aria-label="${p.poet}の絵札"></span>`;
  const full=p=>p.verse.split(' ').map(s=>`<span>${s}</span>`).join(' ');
  let game,active=false,reading=false,finished=false,clock,previous;
  function refreshMissed() {
    const option=range.querySelector('[value=miss]');
    option.disabled=!missed.size;
    option.textContent='取り逃した歌'+(missed.size?'（'+missed.size+'首）':'');
  }
  function setup() {
    cancelAnimationFrame(clock);
    EndShow.reset();
    active=finished=reading=false;
    take.hidden=flip();
    take.classList.remove('h-playing');
    el('h-flip').hidden=!flip();
    people.disabled=semi.disabled=dan.disabled=range.disabled=speed.disabled=size.disabled=false;
    if (flip()) {
      loadPrints().catch(()=>{el('h-action').textContent='絵札を読み込めませんでした。もう一度お試しください。'});
      game=Hyakunin.flipGame(Hyakunin.shuffle(book),people.selectedIndex+2,semi.checked,dan.checked);
      el('h-variant').textContent=[semi.checked?'蝉丸':'',dan.checked?'段付き':''].filter(Boolean).join('・') || 'ふつうのルール';
      showFlip();
    } else {
      refreshMissed();
      if (range.value==='miss' && !missed.size) range.value='one';
      const pool=Hyakunin.choose(book,range.value,missed,Number(size.value));
      size.hidden=range.value!=='one' && pool.length<=10;
      game=Hyakunin.scatter(pool,Number(size.value));
      read.innerHTML='<strong>歌の続きを見つけて札をタップ</strong><small>札は右上から縦に読みます。音は出ません。</small>';
      displayCards();
      start.hidden=false;
      start.textContent=t.start;
      el('h-count').textContent='あなた 対 コンピューター　全'+pool.length+'首';
    }
    previous=mode.selectedIndex;
  }
  function restart(index) {
    Soli.round?.();
    const reset=()=>{ mode.selectedIndex=index; setup(); };
    if (active && !finished) {
      mode.selectedIndex=previous;
      Soli.confirmNew(t,reset);
    } else reset();
  }
  mode.onchange=()=>restart(mode.selectedIndex);
  el('new').onclick=()=>restart(previous);
  el('endgo').onclick=setup;
  range.onchange=size.onchange=people.onchange=()=>{setup(); Soli.show(true)};
  el('rules').onclick=()=>{
    el('h-rule-title').textContent=mode.value;
    el('h-explain').textContent=flip()
      ? '最後にいちばん多く札を持っている人が勝ちです。自分の番に山札をタップして、一枚めくります。殿はそのままもらいます。坊主なら、その札も手元の札も全部、場に出します。姫なら、その札と場の札を全部もらいます。'
      : '相手より多く札を取れば勝ちです。「歌を読む」を押すと、歌が一字ずつ出ます。「ちはやぶる」なら、続きの「からくれな」で始まる札を先にタップ。間違えると相手が正しい札を取ります。「ゆっくり」なら、相手は歌が全部出るまで待ってくれます。';
    el('h-variants').hidden=!flip();
    rules.showModal();
  };
  rules.onclose=()=>{ if (flip() && !active) setup(); };
  function result(scores,names) {
    finished=true;
    speed.disabled=false;
    const best=Math.max(...scores), winners=names.filter((_,i)=>scores[i]===best);
    const line=names.map((n,i)=>n+' '+scores[i]+'枚').join('　');
    const title=!flip() && winners.length===names.length ? '引き分け' : winners.join('と')+'の勝ち';
    el('endh').textContent=title;
    el('endb').textContent=line;
    EndShow.present(t.ending,title+'（'+best+'枚）',flip() || scores[0]>scores[1],false,{anchor:board,panel:el('h-end'),cards:false});
  }
  function displayCards() {
    take.classList.toggle('h-wide',game.cards.length>10);
    grid.innerHTML=game.cards.map(p=>p?`<button class="h-card" disabled aria-label="${p.card}">${suit(p)}</button>`:'<span></span>').join('');
    game.cards.forEach((p,i)=>{
      if (p) grid.children[i].onclick=()=>{if (reading) settle(p)};
    });
  }
  function settle(chosen,cpu=false) {
    const answer=game.take(chosen,cpu);
    if (!answer) return;
    reading=false;
    cancelAnimationFrame(clock);
    const {won,target:p,wrong}=answer;
    for (const b of grid.querySelectorAll('button')) b.disabled=true;
    grid.children[game.cards.indexOf(p)].classList.add('h-right');
    if (wrong) grid.children[game.cards.indexOf(wrong)].classList.add('h-wrong');
    if (won) missed.delete(p.id);
    else missed.add(p.id);
    Soli.store.setItem(saved,[...missed].join(','));
    read.innerHTML=`<small>${won?'取れました':wrong?'お手つき':'相手が取りました'}　${p.id}番　${p.poet}　決まり字「${p.key}」</small><strong>${full(p)}</strong><small>${p.meaning}</small>`;
    el('h-count').textContent='あなた '+game.scores[0]+'枚　相手 '+game.scores[1]+'枚';
    if (game.done) result(game.scores,['あなた','相手']);
    else {
      start.hidden=false;
      start.textContent=game.newDeal?'次の札を並べる':t.next;
      if (Soli.keyboard) start.focus({preventScroll:true});
    }
  }
  start.onclick=()=>{
    if (reading || finished) return;
    if (game.answered) {
      const deal=game.newDeal;
      game.next();
      displayCards();
      if (deal) {
        read.textContent='札の場所を覚えたら「歌を読む」を押してください。';
        start.textContent=t.start;
        Soli.show(true);
        return;
      }
    }
    if (!active) Soli.played();
    take.classList.add('h-playing');
    active=reading=range.disabled=speed.disabled=size.disabled=start.hidden=true;
    for (const b of grid.querySelectorAll('button')) b.disabled=false;
    if (Soli.keyboard) grid.querySelector('button').focus({preventScroll:true});
    const parts=game.target.modern.replace(/^おうこ/,'おおこ').split(' ');
    const words=parts.join(' '), line=document.createElement('strong');
    read.replaceChildren(line);
    Soli.show(true);
    let at=0,until=0,choice,delay,last;
    function frame(now) {
      const dt=last ? Math.min(80,now-last) : 0;
      last=now;
      if (!document.hidden && !document.querySelector('dialog[open],.desk.gliding')) {
        until-=dt;
        if (choice && (delay-=dt)<=0) return settle(choice,true);
        if (at<words.length && until<=0) {
          if (words[at]===' ') at++;
          line.textContent=words.slice(0,++at);
          until=words[at]===' ' ? 570 : 245;
          if (!choice && (speed.selectedIndex>1 || at===words.length)) {
            choice=Hyakunin.hear(game.cards,line.textContent.replaceAll(' ',''));
            if (choice) delay=Hyakunin.reaction(speed.selectedIndex-1);
          }
        }
      }
      clock=requestAnimationFrame(frame);
    }
    clock=requestAnimationFrame(frame);
  };
  function showFlip(last) {
    const {hands,middle,stock:deck,turn:who}=game;
    el('h-hands').innerHTML=hands.map((h,i)=>`<span class="${deck.length && i===who?'h-now':''}">${i+1}人目 <b>${h.length}枚</b></span>`).join('');
    stock.disabled=!deck.length;
    stock.innerHTML=`<span>山札<br>${deck.length}枚</span>`;
    el('h-face').innerHTML=last ? portrait(last.p) : '<span>ここに<br>絵札が出ます</span>';
    let info='自分の番に山札をタップして、一枚めくろう。';
    if (last) {
      const {who,p,kind,all,extra,collected}=last;
      const action=all?'全員の札を場に出しました':kind==='坊主'?'坊主と手元の札を場に出しました':kind==='姫' && collected?'場の'+collected+'枚ももらいました':'一枚もらいました';
      info=`<strong>${who+1}人目　${p.poet}（${kind}）</strong><br>${action}${extra?'。段付きでもう一枚！':''}`;
    }
    el('h-action').innerHTML=info+`<br>場の札　${middle.length}枚`;
    turn.hidden=!deck.length;
    turn.textContent=who+1+'人目が'+t.flip;
    if (!deck.length) result(hands.map(h=>h.length),hands.map((_,i)=>i+1+'人目'));
  }
  let turned=-Infinity;
  stock.onclick=turn.onclick=e=>{
     
    if (finished || e.detail && e.timeStamp-turned<350) return;
    turned=e.timeStamp;
    if (!active) Soli.played();
    active=people.disabled=semi.disabled=dan.disabled=true;
    showFlip(game.flip());
    Soli.show(true);
  };
  if (articles.length) {
    const clean=s=>s.normalize('NFKC').replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96)).replace(/\s/g,'');
    const search=el('h-query');
    let shown=book;
    search.oninput=()=>{
      const q=clean(search.value);
      shown=book.filter((p,i)=>{
        const match=[p.verse,p.old,p.modern].some(s=>[s,s.split(' ').slice(3).join('')].some(v=>clean(v).startsWith(q))) ||
          p.poet.includes(q) || p.card.startsWith(q) || p.key.startsWith(q) || Number(q.replace(/番$/,''))===p.id;
        articles[i].hidden=!match;
        return match;
      });
      el('h-total').textContent=shown.length+'首';
      el('h-tori').disabled=el('h-yomi').disabled=!shown.length;
    };
    function paper(yomi) {
      el('h-paper').innerHTML=shown.map(p=>`<div class="h-cut">${yomi?portrait(p)+`<b>${p.id}　${p.poet}（${Hyakunin.role(p.id)}）</b><div>${full(p)}</div>`:suit(p)}</div>`).join('');
    }
    el('h-tori').onclick=()=>{paper(false);window.print()};
    el('h-yomi').onclick=async()=>{
      try { await loadPrints(); }
      catch { el('h-total').textContent='絵札を読み込めませんでした。もう一度お試しください。'; return; }
      paper(true);
      window.print();
    };
    addEventListener('beforeprint',()=>{if (!el('h-paper').children.length) paper(false)});
    addEventListener('afterprint',()=>el('h-paper').replaceChildren());
  }
  if (new URLSearchParams(location.search).has('friend')) {
    mode.selectedIndex=1;
    people.selectedIndex=0;
    const url=new URL(location.href);
    url.searchParams.delete('friend');
    history.replaceState(history.state,'',url);
  }
  setup();
})();
