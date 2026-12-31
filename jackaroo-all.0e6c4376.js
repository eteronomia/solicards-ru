 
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
 
 
 
var Jackaroo=(()=>{
   
   
   
  const games={
    jackaroo:{q:19,gate:2,deal:[4,4,5],turn:-1,ace:[1,11],far:true,sweep:12,five:true,ten:true,wall:true,own:true,parts:2},
    toc:{q:18,gate:2,deal:[5,4,4],turn:1,ace:[1],far:true,sweep:6,five:true,lap:true,trade:true,parts:4,rotate:true},
    dog:{q:16,gate:0,deal:[6,5,4,3,2],turn:1,ace:[1,11],far:true,sweep:6,ahead4:true,lap:true,trade:true,fold:true,fresh:true,parts:4,packs:2,jokers:6,rotate:true}
  };
  const rank=c=>c>103?13:c%13, suit=c=>(c%52)/13|0, red=c=>c<104 && suit(c)%2===1;
  const cache={}, ALL=[0,1,2,3,4,5,6,7,8,9,10,11,12];
  function rules(game,o={}) {
    const key=game+JSON.stringify(o);
    if(cache[key]) return cache[key];
    const g={...games[game],game,men:o.short?2:4};
    g.n=4*g.q;
     
    if(o.cards===0) g.far=g.five=g.ten=false;
    if(o.cards===2) g.redjack=g.queen=true;
    if(game==='toc' && o.eat!=null) g.sweep=[6,12,-1][o.eat];
    g.base=[0,1,2,3].map(p=>g.q*((g.turn*p+4)%4));
    g.all=52*(g.packs||1);
    g.cost=costs(g);
    g.lite={...g,parts:Math.min(2,g.parts),wild:[0,1,2,3,4,5,7,8,9,10,11,12]};
    return cache[key]=g;
  }
   
  function steps(g,r,c) {
    if(r===0) return g.ace;
    if(r===3) return g.ahead4?[4]:[];
    if(r===6) return [];
    if(r<10) return [r+1];
    if(r===10) return g.redjack && red(c)?[11]:[];
    return r===11?[12]:r===12 && g.far?[13]:[];
  }
  const swaps=(g,r,c)=>r===10 && !(g.redjack && red(c));
  const owner=(g,i)=>i/g.men|0;
  const square=(g,i,d)=>(g.base[owner(g,i)]+d)%g.n;
  function place(b,g,f=[]) {
    const occ=Array(g.n).fill(-1);
    for(let i=0;i<b.length;i++) if(b[i]>=0 && b[i]<g.n) occ[square(g,i,b[i])]=i;
    return {b:b.slice(),f:f.slice(),occ};
  }
  const copy=P=>({b:P.b.slice(),f:P.f.slice(),occ:P.occ.slice()});
  function done(g,b,p) {
    for(let i=p*g.men;i<(p+1)*g.men;i++) if(b[i]<g.n) return false;
    return true;
  }
   
  const side=(g,b,p)=>done(g,b,p)?(p+2)%4:p;
   
  function ahead(g,d,fresh) {
    if(!g.gate) return d?g.n-d:fresh?g.n:0;
    return (g.n-g.gate-d+g.n)%g.n;
  }
   
  const guard=(g,P,j)=>P.b[j]===0 && (!g.fresh || !!P.f[j]);
   
  function front(g,P,x,i) {
    if(!g.wall) return false;
    const j=P.occ[x?x-1:g.n-1];
    return j>=0 && j!==i;
  }
  const inLane=(g,b,p,d)=>{ for(let i=p*g.men;i<(p+1)*g.men;i++) if(b[i]===d) return true; return false; };
   
 
  function walk(g,P,i,n,push=false,sweep=false) {
    const {b,occ}=P, p=owner(g,i), d=b[i], N=g.n, out=[];
    if(d<0) return out;
    if(d>=N) {
      if(n<0 || push || d+n>N+3) return out;
      for(let k=d+1;k<=d+n;k++) if(inLane(g,b,p,k)) return out;
      out.push({i,n,to:d+n,take:[]});
      return out;
    }
    const step=n<0?-1:1, len=n<0?-n:n, mouth=n<0 || push?-1:ahead(g,d,P.f[i]), at=g.base[p]+d+N, king=sweep && g.sweep===12;
    const take=[];
    for(let k=1;k<=len;k++) {
      if(k===mouth+1 && mouth>=0) {
        const rest=len-mouth;
        let free=rest<=4;
        for(let h=0;free && h<rest;h++) free=!inLane(g,b,p,N+h);
        if(free) out.push({i,n,to:N+rest-1,take:take.slice()});
        if(!g.lap) return out;
      }
      const x=(at+step*k)%N, j=occ[x];
      if(j<0 || j===i) continue;
      if(guard(g,P,j) || !king && front(g,P,x,i)) return out;
      if(k===len) take.push(j);
      else if(sweep) take.push(j);
      else if(g.own && owner(g,j)===p) return out;
    }
    out.push({i,n,to:(d+step*len+N)%N,take});
    return out;
  }
  function home(g,P,j) {  
    P.occ[square(g,j,P.b[j])]=-1; P.b[j]=-1; if(g.fresh) P.f[j]=0;
  }
  function put(g,P,part) {
    const {i,to}=part, d=P.b[i];
    for(const j of part.take) if(j!==i) home(g,P,j);
    if(d>=0 && d<g.n) P.occ[square(g,i,d)]=-1;
    P.b[i]=to; if(g.fresh) P.f[i]=d<0?1:0;
    if(to<g.n) P.occ[square(g,i,to)]=i;
  }
  function exchange(g,P,i,j) {
    const x=square(g,i,P.b[i]), y=square(g,j,P.b[j]);
    P.b[i]=(y-g.base[owner(g,i)]+g.n)%g.n; P.b[j]=(x-g.base[owner(g,j)]+g.n)%g.n;
    P.occ[y]=i; P.occ[x]=j;
  }
   
  function apply(g,P,m) {
    if(m.parts) for(const part of m.parts) put(g,P,part);
    else if(m.swap) exchange(g,P,...m.swap);
    return P;
  }
   
  function ways(g,P,p,c,next=1,as=rank(c)) {
    const {b,occ}=P, out=[], r=as;
    if(r===13) {
      for(const k of g.wild || ALL) for(const m of ways(g,P,p,c,next,k)) out.push({...m,as:k});
      return out;
    }
    const me=side(g,b,p), first=me*g.men, last=first+g.men;
    if(r===0 || r===12) {
      let i=first;
      while(i<last && b[i]>=0) i++;
      const j=occ[g.base[me]];
      if(i<last && (j<0 || owner(g,j)!==me)) out.push({parts:[{i,n:0,to:0,take:j<0?[]:[j]}],out:true});
    }
    for(const n of steps(g,r,c)) {
      const any=r===4 && g.five;
      for(let i=any?0:first;i<(any?b.length:last);i++) {
        if(b[i]<0) continue;
        const q=owner(g,i);
        if(q!==me && (b[i]>=g.n || guard(g,P,i))) continue;
        for(const part of walk(g,P,i,n,(q+p)%2===1,g.sweep===r)) out.push({parts:[part]});
      }
    }
    if(r===3) for(let i=first;i<last;i++) if(b[i]>=0 && b[i]<g.n) for(const part of walk(g,P,i,-4)) out.push({parts:[part]});
    if(r===6) sevens(g,P,p,[],7,out);
    if(swaps(g,r,c)) for(let i=first;i<last;i++) {
      if(!loose(g,P,i)) continue;
      for(let j=0;j<b.length;j++) if((j<first || j>=last) && loose(g,P,j)) out.push({swap:[i,j]});
    }
    if(r===9 && g.ten && next) out.push({skip:true});
    if(r===11 && g.queen && !red(c) && next) out.push({pull:true});
    return out;
  }
   
  function loose(g,P,i) {
    const d=P.b[i];
    return d>=0 && d<g.n && !guard(g,P,i) && !front(g,P,square(g,i,d),-1);
  }
   
  function sevens(g,P,p,parts,left,out) {
    const me=side(g,P.b,p), n=parts.length, final=n===g.parts-1;
    for(let i=me*g.men;i<(me+1)*g.men;i++) {
      if(P.b[i]<0 || parts.some(a=>a.i===i)) continue;
      for(let x=final?left:1;x<=left;x++) for(const part of walk(g,P,i,x,false,g.sweep===6)) {
        const list=[...parts,part];
        if(x===left) { out.push({parts:list}); continue; }
        const Q=copy(P); put(g,Q,part);
        sevens(g,Q,p,list,left-x,out);
      }
    }
  }
  const won=(g,b)=>done(g,b,0) && done(g,b,2)?0:done(g,b,1) && done(g,b,3)?1:-1;

   
  function shuffle(a,rand) {
    for(let i=a.length-1;i>0;i--) { const j=Math.floor(rand()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; }
    return a;
  }
  function start(game,o={},rand=Math.random) {
    const g=rules(game,o), b=Array(4*g.men).fill(-1);
    const deck=shuffle([...Array(g.all).keys(),...Array(g.jokers||0).fill().map((_,k)=>104+k)],rand);
    const S={game,o,b,f:b.map(()=>0),deck,pile:[],hand:[[],[],[],[]],gave:[-1,-1,-1,-1],dealer:Math.floor(rand()*4),round:-1,phase:'deal',turn:0,burn:false,over:false,win:-1,turns:0};
    deal(S,rand);
    return S;
  }
   
  function deal(S,rand=Math.random) {
    const g=rules(S.game,S.o);
    if(g.rotate && S.round>=0 || S.round===g.deal.length-1) S.dealer=(S.dealer+1)%4;
    S.round=(S.round+1)%g.deal.length;
    const n=g.deal[S.round];
    if(S.deck.length<4*n) { S.deck=shuffle([...S.deck,...S.pile],rand); S.pile=[]; }
    S.hand=[0,1,2,3].map(()=>S.deck.splice(0,n));
    S.gave=[-1,-1,-1,-1]; S.gift=[-1,-1,-1,-1]; S.got=-1;
    S.turn=(S.dealer+1)%4; S.burn=false;
    S.phase=g.trade?'trade':'play';
    return S;
  }
   
  function trade(S,p,c) {
    if(S.phase!=='trade' || S.gift[p]>=0 || !S.hand[p].includes(c)) throw Error('trade '+p+' '+c);
    S.gift[p]=c;
    if(S.gift.includes(-1)) return S;
    S.gift.forEach((c,p)=>S.hand[p].splice(S.hand[p].indexOf(c),1));
    S.gift.forEach((c,p)=>S.hand[(p+2)%4].push(c));
    S.gave=S.gift.slice(); S.got=S.gift[2]; S.phase='play';
    return S;
  }
   
  function legal(S,p=S.turn) {
    if(S.over || S.phase!=='play') return [];
    const g=rules(S.game,S.o), hand=S.hand[p], out=[];
    if(S.burn) return hand.map(c=>({c,burn:true}));
    const P=place(S.b,g,S.f), next=S.hand[after(S,p)].length;
    for(const c of hand) for(const m of ways(g,P,p,c,next)) out.push({c,...m});
    if(out.length) return out;
    return g.fold?[{fold:true}]:hand.map(c=>({c,burn:true}));
  }
   
  function after(S,p) {
    for(let k=1;k<4;k++) if(S.hand[(p+k)%4].length) return (p+k)%4;
    return (p+1)%4;
  }
  function play(S,m,rand=Math.random) {
    const g=rules(S.game,S.o), p=S.turn, hand=S.hand[p];
    const next=after(S,p);
    S.turns++; S.burn=false;
    if(m.fold) S.pile.push(...hand.splice(0));
    else {
      hand.splice(hand.indexOf(m.c),1); S.pile.push(m.c);
      const P=apply(g,place(S.b,g,S.f),m); S.b=P.b; S.f=P.f;
    }
    S.pulled=-1;
    const w=won(g,S.b);
    if(w>=0) { S.over=true; S.win=w; S.phase='done'; return S; }
    if(m.skip) S.burn=true;
    if(m.pull) {
      const other=S.hand[next];
      S.pulled=other.splice(Math.floor(rand()*other.length),1)[0];
      S.pile.push(S.pulled);
    }
    if(S.hand.every(h=>!h.length)) { S.phase='deal'; return S; }
    S.turn=m.pull?after(S,next):next;
    if(!S.hand[S.turn].length) S.turn=after(S,S.turn);
    return S;
  }

   
   
  function view(S,p=S.turn) {
    return {game:S.game,o:S.o,b:S.b.slice(),f:S.f.slice(),p,hand:S.hand[p].slice(),count:S.hand.map(h=>h.length),
      pile:S.pile.slice(),gave:S.gave[p],burn:S.burn,phase:S.phase,round:S.round};
  }
   
 
  function costs(g,h=3,out=1,deep=.12) {
    const N=g.n, D=Array(N).fill(8), ranks=g.jokers?14:13, weight=[];
    for(let k=0;k<ranks;k++) weight.push(((ranks-k)/ranks)**h-((ranks-k-1)/ranks)**h);
    const to=[];
    for(let d=0;d<N;d++) {
      const t=ahead(g,d,d===0), one=n=>n>t && n-t<=4?[-1]:n<=t || g.lap?[(d+n)%N]:[];
      const list=[];
      for(let r=0;r<13;r++) list.push(r===6?[1,2,3,4,5,6,7].flatMap(one):[...steps(g,r,26).flatMap(one),...(r===3?[(d-4+N)%N]:[])]);
      if(g.jokers) list.push(list.flat());
      to.push(list);
    }
    for(let loop=0;loop<160;loop++) for(let d=N-1;d>=0;d--) {
      const v=to[d].map(a=>Math.min(D[d],...a.map(x=>x<0?0:D[x]))).sort((a,b)=>a-b);
      D[d]=1+v.reduce((sum,x,k)=>sum+x*weight[k],0);
    }
    const exits=g.jokers?3:2;
    return [out/(1-(1-exits/ranks)**h)+D[0],...D,3*deep,2*deep,deep,0];
  }
  const W={reply:.9,reply2:.65,mate:.35,hand:.62,skip:1,dead:-.3,twin:.6,sims:50,top:5,prior:.5,ms:130};
   
  function worth(g,b,p,C=g.cost) {
    let sum=0;
    for(let i=0;i<b.length;i++) sum+=(owner(g,i)+p)%2?C[b[i]+1]:-C[b[i]+1];
    return sum;
  }
   
  function gain(g,P,m,p,C=g.cost) {
    const {b}=P;
    if(m.swap) {
      const [i,j]=m.swap, I=owner(g,i), J=owner(g,j), x=g.base[I]+b[i], y=g.base[J]+b[j], N=g.n;
      const a=C[b[i]+1]-C[(y-g.base[I]+N)%N+1], z=C[b[j]+1]-C[(x-g.base[J]+N)%N+1];
      return ((I+p)%2?-a:a)+((J+p)%2?-z:z);
    }
    if(!m.parts) return 0;
    let sum=0;
    const many=m.parts.length>1 && {}, at=i=>many && i in many?many[i]:b[i];
    for(const {i,to,take} of m.parts) {
      const own=(owner(g,i)+p)%2?-1:1;
      sum+=own*(C[at(i)+1]-C[to+1]);
      for(const j of take) { sum+=((owner(g,j)+p)%2?-1:1)*(C[at(j)+1]-C[0]); if(many) many[j]=-1; }
      if(many) many[i]=to;
    }
    return sum;
  }
  function unseen(v,g) {
    const n=Array(14).fill(4*(g.packs||1));
    n[13]=g.jokers||0;
    for(const c of [...v.pile,...v.hand]) n[rank(c)]--;
    return {n,all:n.reduce((a,b)=>a+b)};
  }
   
  const sample=(g,r)=>r===13?104:r+((r===10 && g.redjack || r===11 && g.queen)?0:26);
  const alike=c=>rank(c)===10 || rank(c)===11?c%52:rank(c);
   
  function hope(g,P,q,size,left,me,C) {
    if(!size) return 0;
    const list=[], sign=(q+me)%2?-1:1;
    for(let r=0;r<(g.jokers?14:13);r++) {
      if(!left.n[r]) continue;
      let best=0;
      if(r===13) best=list.length?Math.max(...list.map(a=>a[0])):0;
      else for(const m of ways(g.lite,P,q,sample(g,r),0)) {
        const x=sign*gain(g,P,m,me,C);
        if(x>best) best=x;
      }
      if(best>0) list.push([best,1-(1-left.n[r]/left.all)**size]);
    }
    list.sort((a,b)=>b[0]-a[0]);
    let miss=1, sum=0;
    for(const [x,chance] of list) { sum+=x*chance*miss; miss*=1-chance; }
    return sum;
  }
   
  function plans(g,P,p,hand,C,w) {
    const seen={};
    let sum=0;
    for(const c of hand) {
      const key=alike(c);
      if(seen[key]===undefined) {
        let best=-Infinity;
        for(const m of ways(g.lite,P,p,c,1)) {
          const x=m.skip || m.pull?w.skip:gain(g,P,m,p,C);
          if(x>best) best=x;
        }
        seen[key]=best===-Infinity?w.dead:best;
      } else seen[key]*=w.twin;
      sum+=seen[key];
    }
    return sum;
  }
  function moves(v,g) {
    const P=place(v.b,g,v.f), next=v.count[[1,2,3].map(k=>(v.p+k)%4).find(q=>v.count[q])]||0, out=[], seen=new Set();
    if(v.burn) return v.hand.map(c=>({c,burn:true}));
    for(const c of v.hand) for(const m of ways(g,P,v.p,c,next)) {
      const key=alike(c)+(m.skip?'s':m.pull?'q':apply(g,copy(P),m).b.join());
      if(seen.has(key)) continue;
      seen.add(key); out.push({c,...m});
    }
    if(out.length) return out;
    return g.fold?[{fold:true}]:v.hand.map(c=>({c,burn:true}));
  }
   
  const KEEP=[5,1,1,3,3,2,4,1.5,1.5,3,3,2,5,8], keep=c=>KEEP[rank(c)];
   
  function greedy(g,P,p,hand,next,burn,rand) {
    let best=-Infinity, pick;
    const seen=new Set();
    if(!burn) for(const c of hand) {
      const key=alike(c);
      if(seen.has(key)) continue;
      seen.add(key);
      for(const m of ways(g,P,p,c,next)) {
        const x=(m.skip || m.pull?1.2:gain(g,P,m,p))+rand()*.01;
        if(x>best) { best=x; pick={c,...m}; }
      }
    }
    if(pick) return pick;
    if(g.fold && !burn) return {fold:true};
    for(const c of hand) if(-keep(c)>best) { best=-keep(c); pick={c,burn:true}; }
    return pick;
  }
   
  function choose(v,level=3,rand=Math.random,w=W) {
    const g=rules(v.game,v.o), p=v.p;
    level=Levels.gear(v.game,level,rand);
    if(level===2) {
      const next=v.count[[1,2,3].map(k=>(p+k)%4).find(q=>v.count[q])]||0;
      return greedy(g,place(v.b,g,v.f),p,v.hand,next,v.burn,rand);
    }
    const list=moves(v,g);
    if(list.length<2) return list[0];
    if(level===1) {
       
      const P=place(v.b,g,v.f), last=list.find(m=>(m.parts || m.swap) && won(g,apply(g,copy(P),m).b)===p%2);
      if(last) return last;
      const kind=list.filter(m=>gain(g,P,m,p)>-3), pool=kind.length?kind:list;
      return pool[Math.floor(rand()*pool.length)];
    }
    return rate(v,list,w,rand)[0].m;
  }
  function rate(v,list,w=W,rand=Math.random) {
    const g=rules(v.game,v.o), C=w.cost||g.cost, P=place(v.b,g,v.f), p=v.p, left=unseen(v,g);
    let best=list.map(m=>({m,s:gain(g,P,m,p,C)}));
    if(best.length>14) best=best.sort((a,b)=>b.s-a.s).slice(0,14);
    const order=[1,2,3].map(k=>(p+k)%4);
    for(const x of best) {
      const {m}=x, Q=x.Q=m.parts || m.swap?apply(g,copy(P),m):P, count=v.count.slice();
      const rest=x.rest=m.fold?[]:v.hand.filter(c=>c!==m.c);
      if(won(g,Q.b)>=0) { x.s=1e4; continue; }
      let s=x.s+w.hand*plans(g,Q,p,rest,C,w);
      if(m.burn) s-=.02*keep(m.c);
      const skipped=m.skip || m.pull?order.find(q=>count[q]):-1;
      if(skipped>=0) count[skipped]--;
      order.forEach((q,k)=>{
        if(q===skipped) return;
        s+=k===1?w.mate*hope(g,Q,q,count[q],left,p,C):-(k?w.reply2:w.reply)*hope(g,Q,q,count[q],left,p,C);
      });
      x.s=s+rand()*1e-4;
    }
    best.sort((a,b)=>b.s-a.s);
    if(!w.sims || best.length<2 || best[0].s>=1e4) return best;
    return imagine(g,v,best.slice(0,w.top),w,rand,C);
  }
   
  function imagine(g,v,best,w,rand,C) {
    const p=v.p, gone=new Set([...v.pile,...v.hand]), mate=(p+2)%4, rest=[];
    const known=v.gave>=0 && !gone.has(v.gave) && v.count[mate]?v.gave:-1;
    for(let c=0;c<g.all;c++) if(!gone.has(c) && c!==known) rest.push(c);
    for(let k=0;k<(g.jokers||0);k++) if(!gone.has(104+k) && 104+k!==known) rest.push(104+k);
    for(const x of best) x.sum=0;
    const t0=performance.now();
    let n=0;
    while(n<w.sims && (n<10 || performance.now()-t0<w.ms)) {
      n++;
      shuffle(rest,rand);
      let at=0;
      const hands=v.count.map((size,q)=>{
        if(q===p) return null;
        const own=q===mate && known>=0?[known]:[];
        return [...own,...rest.slice(at,at+=size-own.length)];
      });
      for(const x of best) x.sum+=playout(g,x,hands,p,rand,C);
    }
    for(const x of best) x.s=x.sum/n+w.prior*x.s;
    return best.sort((a,b)=>b.s-a.s);
  }
  function playout(g,{m,Q,rest},hands,p,rand,C) {
    const P=copy(Q), H=hands.map((h,q)=>q===p?rest.slice():h.slice());
    let turn=p, burn=!!m.skip;
    const next=q=>{ for(let k=1;k<4;k++) if(H[(q+k)%4].length) return (q+k)%4; return H[q].length?q:-1; };
    if(m.pull) { const q=next(p); if(q>=0 && q!==p) { H[q].splice(Math.floor(rand()*H[q].length),1); turn=q; } }
    for(;;) {
      turn=next(turn);
      if(turn<0) break;
      const hand=H[turn], q=next(turn), a=greedy(g.lite,P,turn,hand,q<0 || q===turn?0:H[q].length,burn,rand);
      burn=!!a.skip;
      if(a.fold) { H[turn]=[]; continue; }
      hand.splice(hand.indexOf(a.c),1);
      if(a.burn) continue;
      apply(g,P,a);
      if(a.pull && q>=0 && q!==turn) { H[q].splice(Math.floor(rand()*H[q].length),1); turn=q; }
      const w=won(g,P.b);
      if(w>=0) return (w+p)%2?-40:40;
    }
    return worth(g,P.b,p,C);
  }
   
  function gift(v,level=3,rand=Math.random) {
    const g=rules(v.game,v.o), mate=(v.p+2)%4, b=v.b;
    level=Levels.gear(v.game,level,rand);
    if(level===1) return v.hand[Math.floor(rand()*v.hand.length)];
    const exit=c=>[0,12,13].includes(rank(c)), outs=v.hand.filter(exit);
    const stuck=q=>{ for(let i=q*g.men;i<(q+1)*g.men;i++) if(b[i]>=0 && b[i]<g.n) return false; return !done(g,b,q); };
     
    if(stuck(mate) && (outs.length>1 || outs.length && !stuck(v.p))) return outs.sort((a,b)=>rank(b)%13-rank(a)%13)[0];
    const P=place(b,g,v.f), use=v.hand.map(c=>{
      let best=-1, his=-1;
      for(const m of ways(g,P,v.p,c,1)) best=Math.max(best,gain(g,P,m,v.p));
      for(const m of ways(g,P,mate,c,1)) his=Math.max(his,gain(g,P,m,v.p));
      return {c,s:(level===3?his:0)-best-(exit(c)?3:0)+rand()*.01};
    });
    return use.sort((a,b)=>b.s-a.s)[0].c;
  }
  return {games,rules,rank,suit,red,owner,square,place,walk,ways,apply,copy,guard,front,loose,side,done,won,ahead,start,deal,trade,legal,play,after,view,choose,rate,moves,gift,worth,gain,costs,W};
})();
if(typeof module!=='undefined') module.exports=Jackaroo;
 
 
const JackarooArt=(()=>{
  const colors=['#c22f2e','#0f7a52','#f0b323','#1c62ad'], ink=['#fff7e2','#fff7e2','#4a2b0c','#fff7e2'];
  const marks=['<circle r="17"/>','<path d="M0-23 21 15H-21Z"/>','<path d="M0-24 22 0 0 24-22 0Z"/>','<path d="M-16-16h32v32h-32z"/>'];
  const f=n=>+n.toFixed(3), P=p=>f(p[0])+' '+f(p[1]);
  const defs='<linearGradient id="jk-wood" x2=".35" y2="1"><stop stop-color="#f3d7a6"/><stop offset=".4" stop-color="#e5bb80"/><stop offset=".65" stop-color="#ecc792"/><stop offset="1" stop-color="#d39f62"/></linearGradient>'+
    '<radialGradient id="jk-hole" cy=".36"><stop stop-color="#4b2a12"/><stop offset=".72" stop-color="#7a4a22"/><stop offset="1" stop-color="#a87440"/></radialGradient>'+
    '<radialGradient id="jk-shine" cx=".34" cy=".26" r=".75"><stop stop-color="#fff" stop-opacity=".85"/><stop offset=".28" stop-color="#fff" stop-opacity=".2"/><stop offset=".62" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".34"/></radialGradient>'+
    '<g id="jk-h"><circle cy=".035" r=".3" fill="#fff6dc" opacity=".55"/><circle r=".3" fill="url(#jk-hole)"/></g>';
   
 
  function layout(g,mirror=1,ratio=1.454) {
    const a=g.q===16?4:5, e=g.q-2*a-4, s=Math.SQRT1_2, Y=e/2+4*s, x0=e/2+s*a, y0=Y+s*a;
    const path=[[x0,y0]], go=(n,dx,dy)=>{ for(;n--;) { const [x,y]=path.at(-1); path.push([x+dx,y+dy]); } };
    go(a,-s,-s); go(e,-1,0); go(a,-s,s); go(3,-s,-s);
    const turn=(p,k)=>{ let [x,y]=p; for(;k--;) [x,y]=[-y,x]; return [mirror*x,y]; };
    const quarter=list=>[0,1,2,3].map(k=>list.map(p=>turn(p,k)));
    const H=Math.max(y0+.98,Y+4.42), K=x0+y0+1.42+(H-y0-.98), r=Y-.82, mid=[x0+2*s,y0-2*s], w=r*.55, h=w*ratio;
    const side=(x,y)=>[mirror*x,y];
    return {
      H,r,w,mirror,track:quarter(path).flat(),lanes:quarter([1,2,3,4].map(h=>[mid[0]-h*s,mid[1]-h*s])),
      yards:quarter([[-.54,Y+1.46],[.54,Y+1.46],[-.54,Y+2.54],[.54,Y+2.54]]),arrows:quarter([[0,Y+.56]]).flat(),
       
      plates:[[0,Y+3.76],side(-Y-2.12,-1.92),[0,-Y-3.76],side(Y+2.12,-1.92)],backs:[null,side(-Y-2.12,1.82),null,side(Y+2.12,1.82)],
      pile:[[0,r+.2-h/2],side(w/2-r-.12,0),[0,h/2-r-.2],side(r+.12-w/2,0)],
      corners:[[H,K-H],[K-H,H],[H-K,H],[-H,K-H],[-H,H-K],[H-K,-H],[K-H,-H],[H,H-K]],seat:[0,1,2,3].map(p=>g.base[p]/g.q)
    };
  }
  const hole=p=>'<use href="#jk-h" x="'+f(p[0])+'" y="'+f(p[1])+'"/>';
  function board(g,geo) {
    const {H,r,mirror,track,lanes,yards}=geo, plate='M'+geo.corners.map(P).join('L')+'Z';
    let svg='<defs>'+defs+'<clipPath id="jk-plate"><path d="'+plate+'"/></clipPath></defs><path d="'+plate+'" fill="url(#jk-wood)" stroke="#7a4420" stroke-width=".26" stroke-linejoin="round"/><g clip-path="url(#jk-plate)" fill="none" stroke="#8a4d1f" stroke-width=".06" opacity=".2">';
    for(let k=0;k<17;k++) {
      const y=-H+k*H/8+Math.sin(k*2.3)*.25, b=Math.sin(k*1.7)*.8;
      svg+='<path d="M'+f(-H)+' '+f(y)+'C'+f(-H/3)+' '+f(y+b)+' '+f(H/3)+' '+f(y-b)+' '+f(H)+' '+f(y+b/2)+'"/>';
    }
    svg+='</g><path d="M'+geo.corners.map(p=>P(p.map(v=>v*.974))).join('L')+'Z" fill="none" stroke="#fff3d3" stroke-width=".07" opacity=".7"/>'+
      '<circle r="'+f(r)+'" class="jk-well" fill="#12382a"/><circle r="'+f(r)+'" fill="none" stroke="#7a4420" stroke-width=".12"/><circle r="'+f(r+.12)+'" fill="none" stroke="#fff3d3" stroke-width=".05" opacity=".8"/>'+
      '<path d="M'+track.map(P).join('L')+'Z" fill="none" stroke="#9a602c" stroke-width=".17" stroke-linejoin="round" opacity=".5"/>';
    for(let p=0;p<4;p++) {
      const k=geo.seat[p], c=colors[p], lane=lanes[k], yard=yards[k], start=track[k*g.q], mouth=track[(k*g.q-g.gate+g.n)%g.n];
      const x=(yard[0][0]+yard[3][0])/2, y=(yard[0][1]+yard[3][1])/2, inside='M'+P(lane[0])+'L'+P(lane[3]);
      svg+='<path d="M'+P(mouth)+'L'+P(lane[0])+'" stroke="'+c+'" stroke-width=".2" opacity=".85"/><path d="'+inside+'" stroke="'+c+'" stroke-width=".92" stroke-linecap="round"/>'+
        '<rect x="'+f(x-1.18)+'" y="'+f(y-1.18)+'" width="2.36" height="2.36" rx=".5" fill="'+c+'"/><rect x="'+f(x-1.06)+'" y="'+f(y-1.06)+'" width="2.12" height="2.12" rx=".4" fill="none" stroke="#fff" stroke-width=".06" opacity=".45"/>'+
        '<circle cx="'+f(start[0])+'" cy="'+f(start[1])+'" r=".54" fill="'+c+'"/>'+
         
        '<path d="M-.34-.2 0 0-.34 .2M.06-.2 .4 0 .06 .2" transform="translate('+P(geo.arrows[k])+')rotate('+(mirror>0?90*k+180:-90*k)+')" fill="none" stroke="#7a4420" stroke-width=".13" stroke-linecap="round" stroke-linejoin="round" opacity=".75"/>'+
        lane.map(hole).join('')+yard.map(hole).join('');
    }
    return svg+track.map(hole).join('');
  }
  const face=p=>'<circle r="47" fill="'+colors[p]+'"/><circle r="47" fill="url(#jk-shine)"/><g fill="'+ink[p]+'">'+marks[p]+'</g>';
  const ball=p=>'<svg viewBox="-50-50 100 100" aria-hidden="true">'+face(p)+'</svg>';
   
  function preview() {
    const g={q:19,gate:2,n:76,base:[0,57,38,19]}, geo=layout(g), H=geo.H;
    const at=(p,q)=>'<g transform="translate('+P(q)+')scale(.0125)">'+face(p)+'</g>';
    const card=(x,y,turn,red,d,mark)=>'<g transform="translate('+x+' '+y+')rotate('+turn+')"><rect x="-1.75" y="-2.5" width="3.5" height="5" rx=".32" fill="#fffdf8" stroke="#3b2413" stroke-width=".1"/><g fill="'+(red?'#b51f24':'#1c1a17')+'" stroke="none"><path transform="translate(-1.02 -1.62)scale(.62)" d="'+d+'"/><path transform="translate(0 .55)scale(1.15)" d="'+mark+'"/></g></g>';
    const heart='M0 .95C-1.3-.1-1.1-.95-.5-.95-.2-.95 0-.75 0-.5 0-.75 .2-.95 .5-.95 1.1-.95 1.3-.1 0 .95Z', spade='M0-.95C1.3 .05 1.1 .7 .55 .7 .3 .7 .15 .6 .06 .45L.25 1H-.25L-.06 .45C-.15 .6-.3 .7-.55 .7-1.1 .7-1.3 .05 0-.95Z';
    const K='M-.75-1h.45v.85l.75-.85h.6l-.8.9.85 1.1h-.6l-.8-1.02v1.02h-.45Z', seven='M-.65-1h1.35v.42L-.02 1h-.5l.66-1.58h-.79Z';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+[-H-.2,-H-.2,2*H+.4,2*H+.4].map(f).join(' ')+'">'+board(g,geo)+
      [[0,geo.track[3]],[0,geo.lanes[0][3]],[0,geo.track[47]],[2,geo.track[14]],[2,geo.lanes[2][3]],[2,geo.lanes[2][2]],[1,geo.track[64]],[1,geo.track[26]],[3,geo.track[19]],[3,geo.track[36]]].map(([p,q])=>at(p,q)).join('')+
      [[0,0],[2,2],[1,1],[1,3],[3,0],[3,2]].map(([p,i])=>at(p,geo.yards[geo.seat[p]][i])).join('')+
      card(-1.5,0,-11,true,K,heart)+card(1.5,0,9,false,seven,spade)+'</svg>';
  }
  return {colors,layout,board,ball,preview};
})();
if(typeof module!=='undefined') module.exports=JackarooArt;
 
 
(()=>{
  const J=Jackaroo, Art=JackarooArt, {colors,ball}=Art, $=id=>document.getElementById(id), cfg=JSON.parse($('cfg').textContent), T=cfg.t;
  const root=document.documentElement, lang=root.lang, game={fr:'toc',de:'dog'}[lang]||'jackaroo', KEY='solicards-jackaroo-'+Soli.edition;
  const board=$('board'), panel=$('rulesBox'), sty=$('sty'), store=Soli.store, pack=cfg.decks[0];
  const read=(k,d)=>{ try { return JSON.parse(store.getItem(k))??d; } catch { return d; } };
  const write=(k,v)=>{ try { store.setItem(k,JSON.stringify(v)); } catch {   } };
  const rules={...Object.fromEntries(cfg.options.map(o=>[o.id,o.def])),...read(KEY+'-rules',{})};
  const look={table:'green',back:'red',cards:'classic',...read('solicards-look',{})};
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const letters=['A','2','3','4','5','6','7','8','9','10',...(pack.letters||'JQK').slice(0,3)], suits=['♠︎','♥︎','♣︎','♦︎'];
  let S=read(KEY), g, level=read(KEY+'-opt',2), wins=read(KEY+'-wins',[0,0]), timer, legal=[];
  Soli.round?.(S?.turns);
   
  let sel=null, as=null, man=null, want=null, both=null, parts=[], tip=null, note='', trail=null, record=true, keys=false, last=S?.last||[null,null,null,null], first=true;
  if(!S || S.game!==game || !Array.isArray(S.b)) S=null;
  const fresh=lead=>{
    S=J.start(game,options()); S.last=last=[null,null,null,null];
    if(lead) { S.dealer=3; S.turn=0; }  
  };
  const options=()=>({cards:rules.cards,eat:rules.eat,short:rules.short});
  if(!S) fresh(true);
  g=J.rules(S.game,S.o);

   
  let geo;
  function draw() {
    g=J.rules(S.game,S.o); geo=Art.layout(g,game==='dog'?-1:1,pack.ratio);
    const H=geo.H;
    board.innerHTML='<div class="jk"><div class="jk-stage"><svg viewBox="'+[-H,-H,2*H,2*H].map(v=>v.toFixed(3)).join(' ')+'" aria-hidden="true">'+Art.board(g,geo)+'<g class="jk-trail"></g></svg><div class="jk-spots"></div><div class="jk-men"></div><div class="jk-pile"></div><div class="jk-tags"></div></div>'+
      '<div class="jk-side"><div class="jk-talk"><div class="jk-say" aria-live="polite"><strong></strong><span></span></div><div class="jk-acts"></div></div><div class="jk-hand"></div>'+guide()+'</div></div>';
    const men=find('men');
    S.b.forEach((_,i)=>{
      const el=document.createElement('button'), p=J.owner(g,i);
      el.type='button'; el.className='marble'; el.dataset.i=i; el.innerHTML=ball(p); men.append(el);
    });
    layout();
  }
  const find=name=>board.querySelector('.jk-'+name);
  function guide() {
    if(!T.guide) return '';
    const list=T.guide.ranks.filter(r=>special(r));
    return '<div class="jk-guide"><h2>'+T.guide.title+'</h2><dl>'+list.map(r=>'<dt>'+(r===13?'★':letters[r])+'</dt><dd>'+text(r)+'</dd>').join('')+'</dl></div>';
  }
  const special=r=>!(r===4 && !g.five || r===9 && !g.ten);
   
  function text(r,c) {
    const A=T.alt||{};
    if(r===12 && !g.far) return A.king;
    if(r===12 && g.sweep!==12 && A.plainKing) return A.plainKing;
    if(r===6 && g.sweep!==6 && A.plainSeven) return A.plainSeven;
    if(r===10 && g.redjack) return c==null?A.jacks:J.red(c)?A.redjack:A.blackjack;
    if(r===11 && g.queen) return c==null?A.queens:J.red(c)?T.cards[11]:A.queen;
    if(r===9 && !g.ten) return A.ten;
    if(r===4 && !g.five) return A.five;
    return T.cards[r];
  }
   
  function spot(i,d) {
    const k=geo.seat[J.owner(g,i)];
    return d<0?geo.yards[k][i%g.men]:d<g.n?geo.track[J.square(g,i,d)]:geo.lanes[k][d-g.n];
  }
  const pct=v=>(50+50*v/geo.H).toFixed(3)+'%', pin=q=>'left:'+pct(q[0])+';top:'+pct(q[1]);
  function layout() {
    const W=board.clientWidth, top=board.getBoundingClientRect().top+scrollY, n=Math.max(...g.deal), flat=Soli.sideways() && W>=690, wide=flat || W>=820;
    const tall=Soli.height(), room=tall-top-(wide?56:40);
    let size, col=0, cw;
    if(wide) {
      size=flat ? Math.min(innerHeight-54,W-364) : Math.max(Math.min(420,tall-20),Math.min(room,W-364,760)); col=Math.min(430,W-size-34);
      cw=Math.min(84,(col-8*(n-1))/n);
    } else {
      cw=Math.min(82,(W-10-6*(n-1))/n);
       
      const below=cw*pack.ratio+164, full=document.body.classList.contains('embed')?Math.min(W,300):Math.min(W,tall-below-12);
      size=Math.min(W,620,Math.max(room-below,full));
    }
    size=Math.round(size);
    board.classList.toggle('wide',wide);
    board.parentNode.style.setProperty('--replay',Math.round(board.offsetLeft+W/2+size/2+14)+'px');
    Soli.cardPrint(board,Math.min(cw,size/2/geo.H*geo.w));
    board.style.setProperty('--size',size+'px'); board.style.setProperty('--col',col+'px'); board.style.setProperty('--unit',size/2/geo.H+'px');
    board.style.setProperty('--hand',cw+'px'); board.style.setProperty('--small',size/2/geo.H*geo.w+'px');
  }

   
  const label=c=>c>103?T.names[13]:pack.order==='sr'?pack.suits[J.suit(c)]+(pack.join??' ')+pack.ranks[J.rank(c)]:[T.names[J.rank(c)],pack.of,pack.suits[J.suit(c)]].filter(Boolean).join(' ');
  function card(c,extra='') {
    if(c>103) return '<span class="card up joker'+(c%2?' black ':' ')+extra+'"><i class="face"></i></span>';
    const r=J.rank(c), s=J.suit(c);
    return '<span class="card up '+extra+(s%2?' red':'')+(r>9?' pic':'')+'"><i class="face" style="--s:'+s+';--r:'+r+'"><b>'+letters[r]+'</b><u>'+suits[s]+'</u><em>'+suits[s]+'</em></i></span>';
  }
  const seats=EndShow.boardSeats(T,()=>roles(),()=>{ render(); });
  const seat=p=>seats.name(p,roles()[p]);
  const roles=()=>[T.you,geo.seat[1]===1 && game!=='dog'?T.left:T.right,T.partner,geo.seat[1]===1 && game!=='dog'?T.right:T.left];
  const fill=(s,...v)=>v.reduce((t,x)=>t.replace('{}',()=>x),s);
  const thing=q=>(T.objects||T.marbles)[q];

   
  const mine=()=>!S.over && S.turn===0 && S.phase==='play' && S.hand[0].length>0;
  const same=(a,b)=>a.i===b.i && a.to===b.to && a.n===b.n;
   
  function open() {
    if(sel===null) return [];
    return legal.filter(m=>m.c===sel && (as===null || m.as===as) && (!parts.length || m.parts && m.parts.length>=parts.length && parts.every((a,k)=>same(a,m.parts[k]))));
  }
   
  function steps() {
    const out=[], seen=new Set(), n=parts.length;
    if(sel>103 && as===null) return out;
    for(const m of open()) {
      const a=m.parts?.[n];
      if(!a && !m.swap) continue;
      const i=a?a.i:m.swap[0], at=a?spot(i,a.to):spot(m.swap[1],S.b[m.swap[1]]), key=i+':'+at+':'+(a?a.n:'');
      if(seen.has(key)) continue;
      seen.add(key);
      out.push({i,at,part:a,m,on:at.join(),n:a && !m.out?a.n:0,hit:m.swap?m.swap[1]:-1});
    }
    return out;
  }
  let shown;
   
  function P() {
    if(!shown) { shown=J.place(S.b,g,S.f); J.apply(g,shown,{parts}); }
    return shown;
  }
  const whole=()=>parts.length>0 && open().some(m=>m.parts.length===parts.length);
  function clear() { sel=as=man=want=both=tip=null; parts=[]; shown=null; }

   
  function say(main,small='') {
    const [a,b]=find('say').children;
    if(a.textContent!==main) a.textContent=main;
    if(b.textContent!==small) b.textContent=small;
  }
  function render() {
    const me=mine(), list=both===null?steps():[], pos=P(), phase=S.phase;
    const sources=new Set(), shownSteps=list.filter(x=>(man===null || x.i===man) && (want===null || x.on===want));
    for(const x of list) if(man===null && (want===null || x.on===want)) sources.add(x.i);
    board.dataset.turn=S.over?'end':me || phase==='trade'?'me':'p'+S.turn;
    board.classList.toggle('picking',list.length>0);
    const changed=Computer.marks(S.b).flat();
    for(const el of find('men').children) {
      const i=+el.dataset.i, d=pos.b[i], p=J.owner(g,i), at=spot(i,d);
      el.style.left=pct(at[0]); el.style.top=pct(at[1]);
       
      const on=sources.has(i) || d<0 && [...sources].some(j=>pos.b[j]<0 && J.owner(g,j)===p);
      const aim=list.some(x=>x.m.swap && x.hit===i && (man===null || x.i===man)) && !on;
      el.className='marble p'+p+(on?' play':'')+(man===i || both===i?' held':'')+(aim?' aim':'')+(tip && tipped(i)?' tip':'')+(d>=0?' out':'');
      el.classList.toggle('move-paper',changed.includes(i));
      if(S.over && S.closing?.includes(i)) el.classList.add('decisive');
      el.disabled=!(on || aim || man===i);
      const progress=d<0?'':' · '+d+(d>=g.n?' ✓':'');
      el.setAttribute('aria-label',T.marbles[p]+' '+(i%g.men+1)+progress);
    }
    const holes=new Map();
    for(const x of shownSteps) if(x.part) {
      const old=holes.get(x.on);
      holes.set(x.on,{...x,label:old && old.n!==x.n?'':x.n,full:x.part.take.some(j=>spot(j,pos.b[j]).join()===x.on)});
    }
    if(tip?.parts && sel===null) for(const a of tip.parts.slice(0,1)) { const at=spot(a.i,a.to); holes.set(at.join(),{at,on:at.join(),label:tip.out?0:a.n,tip:true}); }
    find('spots').innerHTML=[...holes.values()].map(x=>'<button type="button" class="spot'+(x.tip?' tip':'')+(x.full?' full':'')+'" data-on="'+x.on+'" style="'+pin(x.at)+(x.full?beside(x.at):'')+'" aria-label="'+(x.label?fill(T.steps,Math.abs(x.label)):T.target)+'">'+(x.label?'<b>'+(x.label<0?'−'+-x.label:x.label)+'</b>':'')+'</button>').join('');
    find('tags').innerHTML=[0,1,2,3].map(p=>{
      const k=geo.seat[p], on=!S.over && phase!=='trade' && S.turn===p?' on':'', backs=p?'<i>'+'<u></u>'.repeat(S.hand[p].length)+'</i>':'';
      return '<div class="jk-tag'+on+'" style="'+pin(geo.plates[k])+'"><span>'+seat(p)+'</span>'+(geo.backs[k]?'':backs)+'</div>'+(geo.backs[k] && S.hand[p].length?'<div class="jk-tag" style="'+pin(geo.backs[k])+'">'+backs+'</div>':'');
    }).join('');
    find('pile').innerHTML=last.map((x,p)=>x?'<div class="move-paper '+(x.burn?'burnt':'')+(x.top?' top':'')+'" style="'+pin(geo.pile[geo.seat[p]])+'" title="'+seat(p)+': '+label(x.c)+'">'+card(x.c)+(x.c>103 && x.as!=null?'<em>'+letters[x.as]+'</em>':'')+(x.burn?flame:'')+'</div>':'').join('');
    find('trail').innerHTML=trail?route(trail):'';
    hand(); acts(); words();
    $('hint').disabled=!me && phase!=='trade' || !!parts.length;
    Computer.free(me || phase==='trade' || S.over,me || phase==='trade');
    const safe=t=>S.b.filter((d,i)=>d>=g.n && J.owner(g,i)%2===t).length;
    $('scoreline').innerHTML='<span>'+T.safe+'</span><span>'+T.us+' <b dir="ltr">'+safe(0)+'/'+2*g.men+'</b></span><span>'+T.them+' <b dir="ltr">'+safe(1)+'/'+2*g.men+'</b></span>'+Soli.record(T,wins);
  }
   
  function beside(at) {
    const k=geo.track.findIndex(q=>q.join()===at.join()), [a,b]=[geo.track[(k+g.n-1)%g.n],geo.track[(k+1)%g.n]], dx=b[0]-a[0], dy=b[1]-a[1], len=Math.hypot(dx,dy);
    const free=s=>{ const x=at[0]-s*dy/len, y=at[1]+s*dx/len; return Math.abs(Math.abs(x)-Math.abs(y))+Math.hypot(x,y)*.1; }, s=free(1)>free(-1)?1.02:-1.02;
    return ';--bx:'+(-s*dy/len).toFixed(2)+';--by:'+(s*dx/len).toFixed(2);
  }
  const flame='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 2 3 4 1-2 2-5 1-9z"/></svg>';
  const tipped=i=>tip.swap?tip.swap.includes(i):tip.parts?.some(a=>a.i===i || P().b[i]<0 && P().b[a.i]<0 && J.owner(g,i)===J.owner(g,a.i));
  function route({path,p,swap}) {
    const f=q=>q[0].toFixed(2)+' '+q[1].toFixed(2), c=colors[p];
    if(swap) { const [a,b]=path, m=[(a[0]+b[0])*.42,(a[1]+b[1])*.42]; return '<path d="M'+f(a)+'Q'+f(m)+' '+f(b)+'" stroke="'+c+'" stroke-dasharray=".3 .42"/><circle cx="'+a[0].toFixed(2)+'" cy="'+a[1].toFixed(2)+'" r=".5" stroke="'+c+'"/><circle cx="'+b[0].toFixed(2)+'" cy="'+b[1].toFixed(2)+'" r=".5" stroke="'+c+'"/>'; }
    return path.map(q=>q.length>1?'<path d="M'+q.map(f).join('L')+'" stroke="'+c+'"/><circle cx="'+q[0][0].toFixed(2)+'" cy="'+q[0][1].toFixed(2)+'" r=".42" stroke="'+c+'"/>':'').join('');
  }
  function hand() {
    const me=mine(), can=new Set(legal.map(m=>m.c)), trade=S.phase==='trade' && S.gift[0]<0;
    const cards=S.hand[0].slice().sort((a,b)=>order(b)-order(a) || a-b);
    const html=cards.map(c=>{
      const off=me && !can.has(c), on=sel===c;
      return '<button type="button" data-c="'+c+'" aria-label="'+label(c)+'" aria-pressed="'+on+'" class="'+(on?'sel':'')+(off?' no':'')+(tip?.c===c && (sel===null || trade)?' tip':'')+(S.got===c && S.hand[0].length===g.deal[S.round]?' got':'')+'"'+(me || trade?'':' disabled')+'>'+card(c,off?'no':'')+'</button>';
    }).join('');
    const box=find('hand');
    if(box.innerHTML!==html) {
      const focus=box.contains(document.activeElement) && document.activeElement.dataset.c;
      box.innerHTML=html;
      if(focus) box.querySelector('[data-c="'+focus+'"]')?.focus({preventScroll:true});
    }
    box.classList.toggle('wait',!me && !trade);
  }
   
  const order=c=>[40,2,3,20,18,6,30,8,9,19,28,12,38,50][J.rank(c)];
  function acts() {
    const out=[], b=(id,text,main)=>out.push('<button type="button" data-do="'+id+'"'+(main?' class="go'+(tip && ['give','fold'].includes(id)?' hint':'')+'"':'')+'>'+text+'</button>');
    if(S.phase==='trade') { if(sel!==null && S.gift[0]<0) b('give',T.giveBtn,true); }
    else if(mine()) {
      if(legal[0]?.fold) b('fold',T.foldBtn,true);
      else if(legal[0]?.burn) { if(sel!==null) b('burn',T.burnBtn,true); }
      else if(both!==null) { b('hit',T.hitBtn,true); b('push',T.pushBtn); }
      else if(parts.length) { b('back',T.back); if(whole()) b('confirm',T.confirm,true); }
      else if(sel>103 && as===null && sel!==null) {
        const can=new Set(legal.filter(m=>m.c===sel).map(m=>m.as));
        out.push('<div class="jk-joker">'+letters.slice(0,13).map((l,r)=>'<button type="button" data-as="'+r+'" aria-label="'+T.names[r]+'"'+(can.has(r)?'':' disabled')+'>'+l+'</button>').join('')+'</div>');
      } else {
        const list=open();
        if(list.some(m=>m.skip)) b('skip',T.skipBtn,!steps().length);
        if(list.some(m=>m.pull)) b('pull',T.pullBtn,!steps().length);
      }
    }
    find('acts').innerHTML=out.join('');
  }
  function words() {
    if(S.over) return say('');
    if(S.phase==='trade') return S.gift[0]<0?say(T.giveAsk,sel===null || tip?T.giveWhy:label(sel)):say(T.wait);
    if(!mine()) return say(S.phase==='deal'?T.dealt:T.plays[S.turn],note);
    if(legal[0]?.fold) return say(T.none,T.foldWhy);
    if(legal[0]?.burn) return say(S.burn?T.forced:T.none,sel!==null?label(sel):S.burn?note:S.b.slice(0,g.men).every(d=>d<0)?T.noneYard:note);
    if(sel===null) return say(note===''&&first?T.turnFirst:T.turn,note);
    const r=as??J.rank(sel);
    if(sel>103 && as===null) return say(T.jokerAsk,T.cards[13]);
    const list=steps();
    if(parts.length) {
      const left=7-parts.reduce((n,a)=>n+a.n,0);
      return say(whole()?T.ready:fill(T.rest,left),man!==null?T.pickTo:whole()?'':T.pickNext);
    }
    if(both!==null) return say(T.bothAsk,text(r,sel));
    if(want!==null) return say(T.pickBoth,text(r,sel));
    const swap=list.length && list[0].m.swap;
    const one=man!==null || new Set(list.map(x=>x.i)).size===1;
    say(text(r,sel),!list.length?'':one?(swap?T.pickSwap:T.pickTo):T.pickMan);
  }

   
   
  function holes(b,f,a) {
    const d=b[a.i], k=geo.seat[J.owner(g,a.i)];
    if(d<0 || !a.n) return [spot(a.i,d),spot(a.i,a.to)];
    const out=[spot(a.i,d)], len=Math.abs(a.n), step=a.n<0?-1:1;
    if(d>=g.n) { for(let x=d+1;x<=a.to;x++) out.push(spot(a.i,x)); return out; }
    const lane=a.to>=g.n, mouth=lane?len-(a.to-g.n+1):len;
    for(let s=1;s<=mouth;s++) out.push(geo.track[(J.square(g,a.i,d)+step*s+g.n)%g.n]);
    for(let h=0;lane && h<=a.to-g.n;h++) out.push(geo.lanes[k][h]);
    return out;
  }
   
  function travel(b,f,m,pace) {
    const el=i=>find('men').children[i], frame=q=>({left:pct(q[0]),top:pct(q[1])});
    if(reduced.matches) return 0;
    if(m.swap) {
      const [i,j]=m.swap, x=frame(spot(i,b[i])), y=frame(spot(j,b[j])), opt={duration:8*pace,easing:'ease-in-out'};
      el(i).animate([x,{scale:1.35,offset:.5},y],opt); el(j).animate([y,{scale:.8,offset:.5},x],opt);
      return 8*pace;
    }
    let t=0;
    const now=b.slice();
    for(const a of m.parts||[]) {
      const path=holes(now,f,a), hops=path.length-1, time=Math.max(hops*pace,3*pace);
      const e=el(a.i);
      e.animate(path.flatMap((q,k)=>k?[{...frame(q),scale:1,offset:k/hops,easing:'ease-out'}]:[{...frame(q),scale:1,offset:0,easing:'ease-out'}]),{duration:time,delay:t,fill:'backwards'});
      for(const j of a.take) {
        const at=spot(j,now[j]), hit=path.findIndex(q=>q.join()===at.join()), when=t+time*Math.max(0,hit)/hops;
        el(j).animate([frame(at),{scale:1.25,offset:.35},frame(spot(j,-1))],{duration:5*pace,delay:when,fill:'backwards',easing:'ease-in'});
        now[j]=-1;
      }
      now[a.i]=a.to; t+=time;
    }
    return t+(m.parts?.some(a=>a.take.length)?4*pace:0);
  }
   
  function describe(p,m,before) {
    if(!p) return '';
    const did=T.did, who=seat(p);
    if(m.fold) return fill(did.fold,who);
    const name=m.c>103 && m.as!=null?T.names[m.as]:T.names[J.rank(m.c)];
    if(m.burn) return fill(did.burn,who,name);
    if(m.skip) return fill(did.skip,who,name,T.stop[(p+1)%4]);
    if(m.pull) return fill(did.pull,who,name,T.hands[(p+1)%4]);
    if(m.swap) { const q=J.owner(g,m.swap[1]); return fill(did.swap,who,name,T.objects2?T.objects2[q]:thing(q)); }
    const took=m.parts.flatMap(a=>a.take).filter(j=>before[j]>=0);
    if(took.length) return took.length>1?fill(did.hits,who,name):fill(did.hit,who,name,thing(J.owner(g,took[0])));
    if(m.out) return fill(did.out,who,name);
    if(m.parts.some(a=>a.to>=g.n && before[a.i]<g.n)) return fill(did.home,who,name);
    const a=m.parts[0], q=J.owner(g,a.i);
    if(q!==J.side(g,before,p)) return fill(did.push,who,name,thing(q));
    return fill(a.n<0?did.back:did.go,who,name);
  }
  function perform(m) {
    clearTimeout(timer);
    const p=S.turn, before=S.b.slice(), f=S.f.slice(), prior=parts.length;
    if(!p) Soli.played();
    const replies=p?Computer.marks(S.b):[];
    J.play(S,m);
    replies[p]=S.b.flatMap((d,i)=>d!==before[i]?[i]:[]);
    Computer.marks(S.b,replies);
    for(const x of last) if(x) x.top=false;
    last[p]=m.fold?null:{c:m.c,as:m.as,burn:m.burn,top:true}; S.last=last;
    if(m.pull && S.pulled>=0) last[(p+1)%4]={c:S.pulled,burn:true};
    note=describe(p,m,before); first=false; if(!p) record=true;
    if(S.over) {
      S.closing=S.b.flatMap((d,i)=>d!==before[i] && d>=g.n?[i]:[]);
      wins[S.win]++; write(KEY+'-wins',wins);
    }
    trail=m.swap?{p,swap:true,path:[spot(m.swap[0],before[m.swap[0]]),spot(m.swap[1],before[m.swap[1]])]}:m.parts?{p,path:paths(before,f,m)}:null;
    clear(); save();
    legal=mine()?J.legal(S):[];
    render();
     
    const ms=prior?0:travel(before,f,m,p?Computer.delay(82):46);
    timer=setTimeout(update,ms+(p?120:60));
  }
  function paths(b,f,m) {
    const now=b.slice();
    return m.parts.map(a=>{ const q=holes(now,f,a); for(const j of a.take) now[j]=-1; now[a.i]=a.to; return m.out?[]:q; });
  }
  const save=()=>write(KEY,S);

   
  function update() {
    clearTimeout(timer);
    shown=null; legal=mine()?J.legal(S):[];
    render();
    if(S.over) { timer=setTimeout(finish,900); return; }
    if(S.phase==='deal') {
      timer=setTimeout(()=>{ J.deal(S); last.fill(null); trail=null; S.last=last; note=T.dealt; save(); update(); },Computer.delay(1100));
      return;
    }
    if(S.phase==='trade') return;
    if(mine()) { if(keys && document.activeElement===document.body) find('hand').querySelector('button')?.focus({preventScroll:true}); return; }
    const go=()=>perform(J.choose(J.view(S),level)), ms=760;
     
    timer=record?Computer.schedule(go,ms):setTimeout(go,Computer.delay(ms));
    record=false;
  }
  function give(c) {
    J.trade(S,0,c);
    for(const p of [1,2,3]) J.trade(S,p,J.gift(J.view(S,p),level));
    clear(); note=fill(T.gotCard,label(S.got)); save(); update();
  }
   
  function take(x) {
    if(x.m.swap) return perform(x.m);
    const full=open().find(m=>m.parts?.length===parts.length+1 && same(m.parts[parts.length],x.part) && parts.every((a,k)=>same(a,m.parts[k])));
    if(full && !parts.length) return perform(full);
    const before=P().b.slice(), f=P().f.slice();
    parts.push(x.part); man=want=null; shown=null;
    render(); travel(before,f,{parts:[x.part]},46);
  }
  function touch(kind,value) {
    const list=steps();
    if(kind==='spot') {
      const fit=list.filter(x=>x.on===value && x.part && (man===null || x.i===man));
      if(new Set(fit.map(x=>x.i)).size>1) { want=value; return render(); }
      if(fit.length) take(fit[0]);
      return;
    }
    const pos=P(), i=value;
    const aim=list.filter(x=>x.m.swap && x.hit===i && (man===null || x.i===man));
    if(aim.length && (man!==null || !list.some(x=>x.i===i))) {
      if(aim.length===1) return take(aim[0]);
      want=aim[0].on; return render();
    }
    let from=list.filter(x=>(want===null || x.on===want) && x.i===i);
    if(!from.length && pos.b[i]<0) from=list.filter(x=>pos.b[x.i]<0 && J.owner(g,x.i)===J.owner(g,i));
    if(man===i) { man=null; return render(); }
    if(!from.length) return;
    if(from.length===1) return take(from[0]);
    man=from[0].i; want=null; render();
  }
   
  function nearest(e) {
    const box=find('stage').getBoundingClientRect(), x=e.clientX-box.left, y=e.clientY-box.top, reach=Math.max(24,box.width/geo.H*.72);
    let best=reach, hit=null;
    for(const el of board.querySelectorAll('.marble:enabled,.spot:enabled')) {
      const r=el.getBoundingClientRect(), far=Math.hypot(r.left+r.width/2-box.left-x,r.top+r.height/2-box.top-y)-(el.matches('.held')?-6:0);
      if(far<best) { best=far; hit=el; }
    }
    return hit;
  }
  board.onclick=e=>{
    press(e);
     
    keys=!e.detail;
    if(keys && document.activeElement===document.body || keys && sel!==null) (find('acts').querySelector('button') || board.querySelector('.spot:enabled,.marble.play,.marble.aim') || find('hand').querySelector('button:enabled'))?.focus({preventScroll:true});
  };
  function press(e) {
    if(!mine() && S.phase!=='trade') return;
    const b=e.target.closest('button');
    if(b?.dataset.do) return act(b.dataset.do);
    if(b?.dataset.as) { as=+b.dataset.as; man=want=null; return render(); }
    if(b?.dataset.c) return choose(+b.dataset.c);
    if(!e.target.closest('.jk-stage')) return;
    const el=b?.matches('.spot.tip') ? b : e.detail && e.clientX ? nearest(e) : b;
    if(el?.matches('.spot.tip') && tip?.parts) {
       
      const a=tip.parts[0];
      if(el.dataset.on!==spot(a.i,a.to).join()) return;
      sel=tip.c; as=tip.as??null; man=a.i; tip=null;
      return touch('spot',el.dataset.on);
    }
    if(!el) { if(sel!==null && !parts.length) { if(man!==null || want!==null || both!==null) man=want=both=null; else clear(); render(); } return; }
    if(man===null && want===null) {
       
      const list=steps(), on=el.dataset.on || spot(+el.dataset.i,P().b[el.dataset.i]).join(), here=list.find(x=>spot(x.i,P().b[x.i]).join()===on && !x.m.swap);
      if(here && list.some(x=>x.part && x.on===on)) {
        if(J.owner(g,here.i)%2===0) return touch('marble',here.i);
        both=here.i; return render();
      }
    }
    both=null;
    if(el.dataset.on) touch('spot',el.dataset.on); else touch('marble',+el.dataset.i);
  }
  function choose(c) {
    tip=null;
    if(parts.length) return;
    if(legal[0]?.burn && S.hand[0].length===1 && S.phase==='play') return perform(legal[0]);
    if(S.phase==='trade' || legal[0]?.burn) { sel=sel===c?null:c; return render(); }
    if(!legal.some(m=>m.c===c)) { clear(); render(); return say(T.cant,why(c)); }
    if(sel===c) {
       
      const list=steps();
      if(as===null && sel<104 && open().length===1 && list.length===1) return take(list[0]);
      clear(); return render();
    }
    clear(); sel=c; render();
  }
   
  function why(c) {
    const r=J.rank(c), me=J.side(g,S.b,0), men=S.b.slice(me*g.men,(me+1)*g.men);
    if((r===0 || r===12) && men.includes(-1) && men.includes(0)) return T.cantOut;
    const skip=legal.find(m=>m.skip);
    if(men.every(d=>d<0) && skip) return T.noneYard+' '+T.skipBtn+' ('+label(skip.c)+')';
    return men.every(d=>d<0)?T.noneYard:T.cantMove;
  }
  function act(id) {
    const list=open();
    if(id==='give') { Soli.played(); return give(sel); }
    if(id==='fold') return perform(legal[0]);
    if(id==='burn') return perform(legal.find(m=>m.c===sel));
    if(id==='skip' || id==='pull') return perform(list.find(m=>m[id]));
    if(id==='confirm') return perform(list.find(m=>m.parts.length===parts.length));
    if(id==='back') { parts.pop(); man=want=null; shown=null; render(); }
    if(id==='hit' || id==='push') { const i=both; both=null; if(id==='hit') touch('spot',spot(i,S.b[i]).join()); else touch('marble',i); }
  }

   
  $('hint').onclick=()=>{
    if(S.phase==='trade') {
      const c=J.gift(J.view(S,0),3);
      clear(); sel=c; tip={c}; render(); return Soli.speak(T.why.give,label(c));
    }
    if(!mine() || parts.length) return;
    const m=J.choose(J.view(S,0),3);
    clear();
    tip=m; render();
    if(!m.fold) { const {say,why}=advice(m); Soli.speak(say,why); }
  };
   
  function advice(m) {
    const name=m.c>103 && m.as!=null?label(m.c)+' ('+T.names[m.as]+')':label(m.c), b=S.b, W=T.why, before=J.place(b,g,S.f);
    const line=k=>({say:name.replace(/^./u,c=>c.toLocaleUpperCase(document.documentElement.lang)),why:W[k]});
    if(m.burn) return line('burn');
    if(m.skip || m.pull) return line('skip');
    const after=J.apply(g,J.copy(before),m);
    if(J.won(g,after.b)===0) return line('win');
    const gain=J.gain(g,before,m,0), poor=legal.every(x=>J.gain(g,before,x,0)<0)?'least':'plan';
    if(m.swap) return line(gain>0?'swap':poor);
    const took=m.parts.flatMap(a=>a.take), foes=took.filter(j=>J.owner(g,j)%2), home=m.parts.some(a=>a.to>=g.n && b[a.i]<g.n);
    if(foes.length && foes.length*2>took.length) return line('hit');
    if(home) return line('home');
    if(m.out) return line('out');
    const a=m.parts[0], q=J.owner(g,a.i);
    if(a.n<0 && b[a.i]<4 && J.ahead(g,a.to,false)<13) return line('short');
    if(gain<=0) return line(poor);
    if(q%2) return line(g.n-g.gate-b[a.i]<a.n && b[a.i]<=g.n-g.gate?'past':'push');
    if(a.n<0) return line('back');
    if(q===2) return line('mate');
    return line(danger(before,a.i)>danger(after,a.i)?'flee':'step');
  }
   
  function danger(pos,i) {
    const d=pos.b[i], bad=new Set();
    if(d<0 || d>=g.n) return 0;
    for(const p of [1,3]) for(let r=0;r<13;r++) for(const m of J.ways(g,pos,p,r+26,0)) if(m.parts?.some(a=>a.take.includes(i))) { bad.add(p*13+r); break; }
    return bad.size;
  }

   
  function finish() {
    const won=S.win===0, end=$('end');
    end.querySelector('.fan').outerHTML='<div class="fan jk-medal">'+ball(won?0:1)+ball(won?2:3)+'</div>';
    $('endh').textContent=won?T.won:T.lost;
    const row=t=>S.b.filter((d,i)=>J.owner(g,i)%2===t && d>=g.n).length+'/'+2*g.men;
    $('endb').innerHTML='<p>'+T.safe+'</p><table><tbody><tr><th>'+T.us+'</th><td'+(won?' class="got"':'')+' dir="ltr">'+row(0)+'</td></tr><tr><th>'+T.them+'</th><td'+(won?'':' class="got"')+' dir="ltr">'+row(1)+'</td></tr></tbody></table><p class="jk-tally">'+T.wins+' '+wins[0]+' · '+T.losses+' '+wins[1]+'</p>';
    $('endgo').textContent=T.again;
    EndShow.review(T,$('endh').textContent+' · '+T.safe+' '+row(S.win),{won});
  }
  function restart() {
    EndShow.reset();
    clearTimeout(timer); Computer.reset(); Computer.forget(); fresh(); clear(); note=''; trail=null; first=record=true;
    draw(); save(); update();
  }
  $('endgo').onclick=()=>{ $('end').hidden=true; board.closest('.desk').inert=false; restart(); };
  $('new').onclick=()=>{ if(S.turns<4 || S.over) restart(); else Soli.confirmNew(T,restart); };
  $('opt').value=level;
  $('opt').onchange=()=>write(KEY+'-opt',level=+$('opt').value);
  $('rules').onclick=()=>{
    panel.innerHTML='<h2>'+T.rules+'</h2>'+cfg.options.map(o=>'<label class="opt"><span>'+o.label+(o.note?'<small>'+o.note+'</small>':'')+'</span><select data-o="'+o.id+'">'+o.values.map((v,i)=>
      '<option value="'+i+'"'+(rules[o.id]===v?' selected':'')+'>'+o.names[i]+'</option>').join('')+'</select></label>').join('')+'<p class="note">'+T.rulesNote+'</p><button type="button" class="done">'+T.done+'</button>';
    seats.edit(panel); panel.showModal();
  };
  panel.onchange=({target:b})=>{ const id=b.dataset.o; if(!id) return; rules[id]=cfg.options.find(o=>o.id===id).values[b.value]; write(KEY+'-rules',rules); };
  panel.onclick=e=>{ if(e.target===panel || e.target.closest('.done')) panel.close(); };
  const dress=()=>{ for(const k in look) root.dataset[k]=look[k]; };
  sty.innerHTML=Object.entries({table:['green','blue','wine','night'],back:['red','blue','green','black'],cards:['classic','holdem','four','big','old']}).map(([k,v])=>
    '<div data-row="'+k+'">'+v.map(x=>'<button type="button" class="sw sw-'+k+'" data-k="'+k+'" data-v="'+x+'" aria-label="'+T.styles[k]+': '+T.styles[x]+'"></button>').join('')+'</div>').join('');
  sty.onclick=({target:b})=>{
    if(b===sty) sty.close();
    if(!b.dataset.v) return;
    look[b.dataset.k]=b.dataset.v; dress(); write('solicards-look',look); layout(); render();
  };
  $('style').onclick=()=>sty.showModal();
  addEventListener('resize',()=>{ layout(); });
  addEventListener('keydown',e=>{ if(e.key==='Escape' && sel!==null && !document.querySelector('dialog[open]')) { if(parts.length) act('back'); else { clear(); render(); } } });
  board.closest('main').classList.add('jackaroo-page');
  root.style.setProperty('--back','url('+(pack.back||'/img/backs/solid-red.webp')+')');
   
  function settle() {
    const goal=location.hash.length>1 && document.getElementById(location.hash.slice(1));
    if(goal) return goal.scrollIntoView();  
    const stage=find('stage').getBoundingClientRect(), hand=find('hand').getBoundingClientRect(), far=Math.min(hand.bottom+10-innerHeight,stage.top-8);
    if(innerWidth>760 || far<12 || scrollY || document.body.classList.contains('embed')) return;
    const glide=setTimeout(()=>{ if(!scrollY) scrollTo({top:far,behavior:reduced.matches?'instant':'smooth'}); },800);
    for(const kind of ['pointerdown','touchstart','wheel','keydown']) addEventListener(kind,()=>clearTimeout(glide),{once:true,passive:true});
  }
  Computer.undo(()=>({S,wins,note}),was=>{
    EndShow.reset(); $('end').hidden=true; board.closest('.desk').inert=false;
    ({S,wins,note}=was); last=S.last; trail=null; record=true; first=!S.turns;
    clear(); save(); if(read(KEY+'-wins')) write(KEY+'-wins',wins); update();
  });
  dress(); draw(); save(); update();
  document.fonts.ready.then(()=>{ layout(); settle(); });
})();
