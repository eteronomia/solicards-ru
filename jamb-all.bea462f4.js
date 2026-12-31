 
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
 
function diceDay(t,game,key) {
  const day=document.getElementById('day');
  if (!day) return null;
  const active=new URLSearchParams(location.search).has('daily'), date=Soli.dealDate(), saved=key+'-day';
   
  const waiting=()=>{
    try {
      const s=JSON.parse(Soli.store.getItem(key)).S;
      return !s.end && (s.roll>0 || s.sheets.some(a=>(a.boxes||a.flat()).some(v=>v!=null)));
    } catch { return false; }
  };
  const show=Soli.challenge(t,null,()=>({
    started:Soli.store.getItem(saved+'-started')===date,
    resume:active && waiting()?()=>location.assign(location.pathname):null
  }));
  day.setAttribute('aria-pressed',String(active));
   
  day.onclick=()=>location.assign(location.pathname+(active && date===Soli.dealDate()?'':'?daily'));
  if (!active) return null;
  show(date);
  return {
    date,key:saved,
    random(s) {
      Soli.store.setItem(saved+'-started',date);
      const turn=s.round||0;
      let seed=Number(date.replaceAll('-',''))*997+turn*7+s.roll;
      return ()=>{
        seed=(seed+0x6d2b79f5)|0;
        let x=Math.imul(seed^(seed>>>15),1|seed);
        x^=x+Math.imul(x^(x>>>7),61|x);
        return ((x^(x>>>14))>>>0)/4294967296;
      };
    },
    finish() { Soli.finish(game,date); show(date,true); }
  };
}
 
 
 
 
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
 
var Jamb = (() => {
  const columns = ['down','free','up','call','hand'];
  const sum = a => a.reduce((x,y)=>x+y,0);
  function start(o={}) {
    const {players=2,count=5,hand=0,triple=20,straight=1,local=0}=o;
    const cols=columns.slice(0,4+hand);
    const sheets=Array.from({length:players},()=>cols.map(()=>Array(13).fill(null)));
    return {r:{count,triple,straight,local,cols,key:[count,hand,triple,straight].join('-')},
      sheets,turn:0,roll:0,held:0,called:null,fresh:false,dice:[1,2,3,4,5,6].slice(0,count),end:false};
  }
  function scores(r,dice,roll,fresh) {
    const n=[0,0,0,0,0,0,0];
    for (const v of dice) n[v]++;
    const a=n.slice(1).map((k,i)=>Math.min(k,5)*(i+1));
    const total=sum(dice), six=dice.length===6;
    a.push(total-(six?Math.min(...dice):0),total-(six?Math.max(...dice):0));
    const high=k=>Math.max(0,n.findLastIndex(v=>v>=k));
    const trio=high(3), four=high(4), five=high(5);
    const pair=n.findLastIndex((v,i)=>i!==trio && v>=2);
    const run=n[2] && n[3] && n[4] && n[5] && (n[1] || n[6]);
    a.push(trio?3*trio+r.triple:0, !run?0:r.straight?66-10*((fresh?1:roll)-1):n[6]?45:35,
      trio && pair>0?30+3*trio+2*pair:0, four?40+4*four:0, five?50+5*five:0);
    return a;
  }
  function parts(col) {
    const upper=sum(col.slice(0,6)), bonus=upper>=60?30:0;
    const middle=[0,6,7].every(i=>col[i]!=null)?(col[6]-col[7])*col[0]:null;
    const lower=sum(col.slice(8));
    return {upper,bonus,middle,lower,total:upper+bonus+middle+lower};
  }
  const total=sheet=>sum(sheet.map(c=>parts(c).total));
  function open(s,c,i) {
    const col=s.sheets[s.turn][c];
    if (!col || col[i]!==null || !s.roll || s.end) return false;
    if (s.called!==null) return c===3 && i===s.called;
    if (c===3) return s.roll===1;
    if (c===4) return s.fresh;
    return c===1 || (c===0 ? i===col.indexOf(null) : i===col.lastIndexOf(null));
  }
  function canRoll(s,held=s.held) {
    if (s.end || s.roll>=3 || held===(1<<s.dice.length)-1) return false;
    return !s.roll || s.called!==null || s.sheets[s.turn].some((col,c)=>
      c!==3 && (c!==4 || !held) && col.includes(null));
  }
  function play(s,move,random=Math.random) {
    if (s.end || !move) return false;
    if (move==='roll') {
      if (!canRoll(s)) return false;
      s.dice=s.dice.map((v,i)=>s.held>>i&1?v:1+Math.floor(random()*6));
      s.fresh=!s.held;
      s.roll++;
    } else if (Number.isInteger(move.hold)) {
      if (!s.roll || s.roll>=3 || move.hold<0 || move.hold>=1<<s.dice.length) return false;
      s.held=move.hold;
    } else if (Number.isInteger(move.call)) {
      if (s.called!==null || !open(s,3,move.call)) return false;
      s.called=move.call;
    } else {
      const {c,i}=move;
      if (!Number.isInteger(i) || !Number.isInteger(c) || !open(s,c,i) || (c===3 && s.called===null)) return false;
      s.sheets[s.turn][c][i]=scores(s.r,s.dice,s.roll,s.fresh)[i];
      s.last={p:s.turn,c,i};
      s.turn=(s.turn+1)%s.sheets.length;
      s.roll=s.held=0;
      s.called=null;
      s.fresh=false;
      s.end=!s.sheets[s.turn].some(col=>col.includes(null));
    }
    return true;
  }

   
  function value(col,i,v,r,hard) {
    if (i<6) {
      const face=i+1, target=r.count===6?3.3:3;
      let gain=(v-target*face)*2;
      if (hard) {
        const {upper}=parts(col);
        let left=0;
        for (let k=0;k<6;k++) if (k!==i && col[k]==null) left+=(k+1)*target;
        const chance=x=>Math.max(0,Math.min(1,.5+(upper+left+x-59.5)/(left?16:1)));
        gain+=30*(chance(v)-chance(target*face));
        if (!i) gain+=(v-target)*((col[6]??24)-(col[7]??11));
      }
      return gain;
    }
    if (i<8) return (i===6?v-24:11-v)*(hard?col[0]??3:2);
    return v-[r.triple+11,r.straight?44:36,47,51,48][i-8];
  }
   
  function plans(s) {
    const d=s.dice, masks=[0,0,0,0,0,0,0], n=masks.slice(), t=3-s.roll;
    let hi=0,lo=0,run=0;
    d.forEach((v,i)=>{
      if (!n[v] && (v!==1 || !d.includes(6))) run|=1<<i;
      n[v]++; masks[v]|=1<<i;
      if (v>=(t===2?5:4)) hi|=1<<i;
      if (v<=(t===2?2:3)) lo|=1<<i;
    });
    const [a,b]=[6,5,4,3,2,1].sort((x,y)=>n[y]-n[x]);
    if (!n[6] && !n[1]) run=masks.reduce((m,x)=>m|(x&-x),0);
    const unique=n.filter(Boolean).length, extra=d.length-5;
    const near=(k)=>n[a]>=k?0:(n[a]-k)*13+4*t+extra*3+(a-4)*2;
    const low=d.reduce((v,x)=>v+Math.max(0,3-x),0), high=d.reduce((v,x)=>v+Math.max(0,x-4),0);
    const rank=n.slice(1).map((k,i)=>(k-3)*6+t*3+extra*2+(i===0?2:0));
    rank.push(high-9+t*2,low-9+t*2,near(3), (unique-(n[1]&&n[6]?1:0)-5)*14+5*t+extra*3,
      (Math.min(3,n[a])+Math.min(2,n[b])-5)*11+4*t+extra*3,near(4),near(5));
    const hold=masks.slice(1).concat(hi,lo,masks[a],run,masks[a]|(n[b]>=2?masks[b]:0),masks[a],masks[a]);
    return {rank,hold};
  }
  function choose(s,level) {
    if (!s.roll) return 'roll';
    level=Levels.gear('jamb',level);
    const points=scores(s.r,s.dice,s.roll,s.fresh), hard=level===3;
    const {rank,hold}=plans(s);
    let best=-Infinity, action;
    s.sheets[s.turn].forEach((col,c)=>{
      for (let i=0;i<13;i++) {
        if (!open(s,c,i)) continue;
        const v=points[i], announce=c===3 && s.called===null;
        const offset=!hard?0:[6,-6,9,1,7][c];
        const take=level===1 ? (i===7?35-v:v) : value(col,i,v,s.r,hard)+offset;
        const record=move=>announce?{call:i}:move;
        if (take>best) { best=take; action=record({c,i}); }
        if (s.roll===3 || level===1 && (v && i>=8 || i<6 && v>=3*(i+1))) continue;
        const mask=c===4?0:hold[i];
        if (!announce && !canRoll(s,mask)) continue;
        if (mask===(1<<s.dice.length)-1) continue;
        const chase=level===1?32+rank[i]:c===4?-4:rank[i]+(hard?(c===0||c===2?3:announce?-3:0):0);
        if (chase>best) { best=chase; action=record({hold:mask}); }
      }
    });
    return action;
  }
  return {start,scores,parts,total,open,canRoll,play,choose};
})();
if (typeof module!=='undefined') module.exports=Jamb;
(() => {
  const $=id=>document.getElementById(id), cfg=JSON.parse($('cfg').textContent), T=cfg.t;
  const board=$('board'), key='solicards-jamb-'+Soli.edition;
  const read=(k,d)=>{try{return JSON.parse(Soli.store.getItem(k))??d;}catch{return d;}};
  const write=(k,v)=>{try{Soli.store.setItem(k,JSON.stringify(v));}catch{}};
  const defaults=Object.fromEntries(cfg.options.map(o=>[o.id,o.def]));
  const rules={...defaults,...read(key+'-rules',{})};
  const pair=new URLSearchParams(location.search).has('friend');
  const rulesKey=key+(pair?'-pair':'')+'-rules';  
  if (pair) Object.assign(rules,{local:1,players:2},read(rulesKey,{}));
  const day=diceDay(T,'jamb',key), saveKey=day?.key||(pair?key+'-pair':key);
  const start=()=>Jamb.start(day?{...defaults,players:1}:rules);
  const old=read(saveKey,{});
  let S=old.date===day?.date && old.S || start();
  Soli.round?.(S.roll || S.last);
  let level=read(key+'-opt',2), timer, busy=false, target=null, view=S.end?S.last.p:S.turn, focus=1;
  const quiet=matchMedia('(prefers-reduced-motion: reduce)'), best=read(key+'-best',{});
  const names=p=>S.r.local?T.player+' '+(p+1):p?T.opponent+(S.sheets.length>2?' '+p:''):T.you;
  const seats=EndShow.boardSeats(T,()=>[0,1,2,3].map(names),()=>{render();if(S.end)finish();});
  const player=p=>seats.name(p,names(p));
  const mine=()=>!S.end && (S.r.local || !S.turn);
  const face=n=>['','5','19','159','1379','13579','134679'][n].split('').map(x=>'<i style="grid-area:'+Math.ceil(x/3)+' / '+(1+(x-1)%3)+'"></i>').join('');
  const stat=()=>S.sheets.length===1 && best[S.r.key]?T.best+' '+best[S.r.key]:'';
  const order=()=> (Soli.edition==='sl'?[0,2,1,3]:[0,1,2,3]).concat(S.r.cols.length===5?[4]:[]);
  $('scoreline').remove();
  board.innerHTML='<div class="cup"><div class="j-score"></div><div class="toss"><div class="tray"></div></div>'+
    '<div class="throw"><button id="roll"></button><span id="msg" role="status"></span></div></div><div class="pad"></div>';
  const toss=board.querySelector('.toss'), pad=board.querySelector('.pad');
   
  function room() {
     
    const top=pad.getBoundingClientRect().top;
    pad.style.setProperty('--room', Math.max(220,innerHeight-Math.max(0,top)-15)+'px');
    edges();
  }
  function edges() {
    pad.classList.toggle('above',pad.scrollTop>1);
    pad.classList.toggle('below',pad.scrollHeight-pad.clientHeight-pad.scrollTop>1);
  }
  const size=new ResizeObserver(room);
  size.observe(board.querySelector('.cup'));
  size.observe(document.querySelector('.bar'));
  addEventListener('resize',room);
  pad.addEventListener('scroll',edges,{passive:true});
  function sheet() {
    const cols=S.sheets[view], orderNow=order(), parts=cols.map(Jamb.parts);
    const points=Jamb.scores(S.r,S.dice,S.roll,S.fresh);
    const row=(name,cell,cls='')=>'<div class="j-row '+cls+'"><span>'+name+'</span>'+orderNow.map(cell).join('')+'</div>';
    const field=(c,i)=>{
      const v=cols[c][i], here=target?.i===i && target.c===c;
      const chosen=S.called===i && c===3 && view===S.turn;
      const last=S.last?.p===view && S.last.i===i && S.last.c===c;
      if (mine() && !busy && view===S.turn && Jamb.open(S,c,i)) {
        const label=T.cols[c]+', '+T.boxes[i]+', '+points[i];
        return '<button data-c="'+c+'" data-i="'+i+'" aria-label="'+label+'" class="'+(here?'aim':chosen?'marked':'')+'">'+points[i]+'</button>';
      }
      return '<b class="'+(last?'decisive':chosen?'marked':'')+'">'+(v??'')+'</b>';
    };
    pad.style.setProperty('--cols',orderNow.map(c=>c===focus?'1.75fr':'1fr').join(' '));
    const turn=Math.min(cols.length*13,(S.round||0)+1);
    let html=row(turn+' / '+(cols.length*13),c=>'<button data-col="'+c+'" aria-pressed="'+(focus===c)+'" aria-label="'+T.cols[c]+'">'+(c===focus?T.short[c]:['↓','↕','↑','N','R'][c])+'</button>','j-head');
    for(let i=0;i<13;i++) {
      if (i===6) html+=row('Σ / 60',c=>'<b>'+parts[c].upper+(parts[c].bonus?'<small>+30</small>':'')+'</b>','j-sub');
      if (i===8) html+=row('Δ × 1',c=>'<b>'+(parts[c].middle??'')+'</b>','j-sub');
      html+=row(T.boxes[i],c=>field(c,i));
    }
    pad.innerHTML=html+row(T.sum,c=>'<b>'+parts[c].total+'</b>','j-foot');
    const reveal=pad.querySelector('.aim,.marked') || (S.end?pad.querySelector('.decisive'):null);
    if (reveal && pad.scrollHeight>pad.clientHeight) {
      const row=reveal.closest('.j-row'), y=row.offsetTop-pad.scrollTop;
      if (y<34 || y+row.offsetHeight>pad.clientHeight-34)
        pad.scrollTop=row.offsetTop-pad.clientHeight/2;
    }
    edges();
  }
  function message() {
    if (S.end) return '';
    if (view!==S.turn) return T.return;
    if (target) return (target.c===3 && S.called===null?T.call:T.accept)+' · '+T.boxes[target.i]+' '+target.v;
    if (S.called!==null) return T.cols[3]+' · '+T.boxes[S.called];
    if (!mine()) return player(S.turn);
    if (!S.roll) return S.r.local?player(S.turn):T.begin;
    if (!Jamb.canRoll(S,0) && S.roll===1) return T.must;
    if (S.roll<3 && !Jamb.canRoll(S,1)) return T.all;
    return Jamb.canRoll(S)?T.hold:T.choose;
  }
  function render(rolling=false) {
    board.dataset.turn=mine()&&!busy?'me':'';
    const scores=S.sheets.map(Jamb.total);
    board.querySelector('.j-score').innerHTML=S.sheets.map((_,p)=>
      '<button data-seat="'+p+'" aria-pressed="'+(p===view)+'">'+(p===S.turn&&!S.end?'▸ ':'')+player(p)+' <strong>'+scores[p]+'</strong></button>').join('')+
      (stat()?'<span>'+stat()+'</span>':'');
    if (toss.children.length!==S.dice.length+1) toss.innerHTML='<div class="tray"></div>'+S.dice.map((_,i)=>'<button class="die" data-d="'+i+'"></button>').join('');
    S.dice.forEach((v,i)=>{
      const b=toss.children[i+1], kept=!!(S.held>>i&1);
      b.disabled=!!(!mine()||view!==S.turn||!S.roll||S.roll===3||busy||!Jamb.canRoll(S,1));
      b.setAttribute('aria-pressed',kept);
      b.setAttribute('aria-label',T.die+' '+(i+1)+', '+v);
      b.innerHTML=face(v);
      if (rolling && !kept && !quiet.matches) b.animate([{rotate:'-95deg',scale:'.84'},{rotate:'18deg',scale:'1.06'},{rotate:'0deg'}],240+i*10);
    });
    $('roll').disabled=busy || !mine() || view===S.turn && !Jamb.canRoll(S);
    $('roll').textContent=(view!==S.turn?T.backTo:mine()?T.roll:T.wait)+' '+S.roll+'/3';
    $('msg').textContent=message();
    room();
    sheet();
  }
  function finish() {
    const scores=S.sheets.map(Jamb.total), high=Math.max(...scores), won=scores[0]===high;
    const draw=(S.r.local || won) && scores.filter(n=>n===high).length>1;
    if (scores.length===1) {
      best[S.r.key]=Math.max(best[S.r.key]||0,high);
      write(key+'-best',best);
    }
    day?.finish();
    $('endh').textContent=scores.length===1?T.sum:draw?T.draw:S.r.local?player(scores.indexOf(high)):won?T.won:T.lost;
    $('endb').innerHTML='<table>'+scores.map((v,p)=>'<tr><th>'+player(p)+'</th><td class="'+(v===high?'got':'')+'">'+v+'</td></tr>').join('')+'</table>'+stat();
    const fan=$('end').querySelector('.fan,.finishDice');
    fan.className='finishDice';
    fan.innerHTML=S.dice.map(n=>'<span class="die">'+face(n)+'</span>').join('');
    $('endgo').textContent=T.again;
    if (S.r.local) Soli.told?.(false);
    EndShow.review(T,scores.map((n,p)=>player(p)+' '+n).join(' · '),{won:won&&!draw&&scores.length>1});
  }
  function computer() {
    const a=Jamb.choose(S,level);
    if (a.hold==null) return move(a);
    Jamb.play(S,a);
    render();
    timer=setTimeout(()=>move('roll'),Computer.delay(380));
  }
  function update(rolling=false) {
    clearTimeout(timer);
    write(saveKey,{S,date:day?.date});
    busy=rolling && !quiet.matches;
    render(rolling);
    if (S.end) return finish();
    if (busy) timer=setTimeout(()=>{busy=false;render();if(!mine())timer=Computer.schedule(computer,460);},300);
    else if (!mine()) timer=Computer.schedule(computer,650);
  }
  function move(a) {
    const entry=mine() && a.i!=null;
    if (!Jamb.play(S,a,a==='roll'?day?.random(S):undefined)) return;
    if (entry) Soli.moved?.();
    if (a.i!=null && !S.turn) S.round=(S.round||0)+1;
    target=null;
    view=S.end?S.last.p:S.turn;
    if (S.called!=null) focus=3;
    update(a==='roll');
  }
  board.onclick=e=>{
    const b=e.target.closest('button');
    if (!b || b.disabled || busy) return;
    const {seat,col,d,c,i}=b.dataset;
    if (seat!=null || col!=null || b.id==='roll' && view!==S.turn) {
      if (col!=null) focus=+col;
      else view=seat==null?S.turn:+seat;
      target=null;
      render();
    } else if (mine()) {
      if (b.id==='roll') { Soli.played();move('roll'); }
      else if (d!=null) move({hold:S.held^(1<<+d)});
      else if (i!=null) {
        if (target?.c===+c && target.i===+i) return move(+c===3 && S.called===null?{call:+i}:{c:+c,i:+i});
        target={c:+c,i:+i,v:+b.textContent};
        render();
        pad.querySelector('.aim')?.focus({preventScroll:true});
      }
    }
  };
  function fresh() {
    Soli.round?.();
    EndShow.reset(); Computer.reset(); $('end').hidden=true;
    board.closest('.desk').inert=false;
    S=start(); view=0; target=null; focus=1; pad.scrollTop=0;
    update();
  }
  $('new').onclick=()=>S.end || !S.roll && !S.last?fresh():Soli.confirmNew(T,fresh);
  $('endgo').onclick=fresh;
   
  if (day) $('new').onclick=$('endgo').onclick=()=>location.assign(location.pathname);
  $('opt').value=level;
  $('opt').onchange=()=>{level=+$('opt').value;write(key+'-opt',level);};
  const panel=$('rulesBox');
  $('rules').onclick=()=>{
    panel.innerHTML='<h2>'+T.rules+'</h2>'+cfg.options.map(o=>
      '<label class="opt"><span>'+o.label+'<small>'+o.note+'</small></span><select data-o="'+o.id+'">'+o.values.map((v,i)=>
      '<option value="'+v+'"'+(v===rules[o.id]?' selected':'')+'>'+o.names[i]+'</option>').join('')+'</select></label>'
    ).join('')+'<p class="note">'+(day?T.dayHint:T.rulesNote)+'</p><button class="done">'+T.done+'</button>';
    seats.edit(panel); panel.showModal();
  };
  panel.onchange=({target:b})=>{if(b.dataset.o){rules[b.dataset.o]=+b.value;write(rulesKey,rules);}};
  panel.onclick=e=>{if(e.target===panel||e.target.closest('.done')) panel.close();};
  const sty=$('sty'), look=read('solicards-look',{table:'green'});
  const paint=()=>document.documentElement.dataset.table=look.table||'green';
  sty.innerHTML='<div data-row="table">'+['green','blue','wine','night'].map(v=>'<button class="sw sw-table" data-k="table" data-v="'+v+'" aria-label="'+T.styles[v]+'"></button>').join('')+'</div>';
  sty.onclick=e=>{if(e.target===sty) sty.close(); if(e.target.dataset.v){look.table=e.target.dataset.v;write('solicards-look',look);paint();}};
  $('style').onclick=()=>sty.showModal();
  paint(); update();
  document.fonts.ready.then(room);
})();
