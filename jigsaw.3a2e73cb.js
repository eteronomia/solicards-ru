 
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
 
const Jigsaw = (() => {
  function random(key) {
    let n = 2166136261;
    for (const c of key) n = Math.imul(n ^ c.charCodeAt(0), 16777619);
    return () => ((n = Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296;
  }

  function cut(count, aspect, seed) {
    const rand = random(seed), k = Math.sqrt(count / 6);
    const cols = aspect >= 1 ? 3*k : 2*k, rows = count / cols;
    const h = cols / aspect, step = h / rows;
     
     
    function seam(x, y, vertical, flat) {
      const along = vertical ? step : 1, across = vertical ? 1 : step;
      const point = (a,b) => vertical ? [x+b*across,y+a*along] : [x+a*along,y+b*across];
      if (flat) return [point(0,0),point(1,0)];
      const c = .42+rand()*.16, w = .085+rand()*.045;
      const d = (.16+rand()*.07)*(rand()<.5 ? 1 : -1), tilt = rand()*.05-.025;
      const bend = () => rand()*.1-.05;
      return [point(0,0), point(.22,bend()), point(c-.45*w,-d*.28), point(c-.56*w,d*.18),
        point(c-.65*w,d*.42), point(c-1.42*w+tilt,d), point(c+tilt,d),
        point(c+1.42*w+tilt,d), point(c+.65*w,d*.42), point(c+.56*w,d*.18),
        point(c+.45*w,-d*.28), point(.78,bend()), point(1,0)];
    }
    const pieces = [];
    for (let i=0; i<count; i++) {
      const x = i%cols, row = Math.floor(i/cols), y = row*step;
      const top = row ? pieces[i-cols].sides[2].slice().reverse() : seam(x,y,false,true);
      const left = x ? pieces[i-1].sides[1].slice().reverse() : seam(x,y,true,true).reverse();
      const right = seam(x+1,y,true,x===cols-1);
      const bottom = seam(x,y+step,false,row===rows-1).reverse();
      const sides = [top,right,bottom,left];
      const near = [i-cols,i+1,i+cols,i-1].filter((_,j) => sides[j].length>2);
      pieces.push({i,x:x+.5,y:y+step/2,sides,near,edge:near.length<4});
    }
    return {w:cols,h,step,pieces};
  }

  function deal(count, seed, rotate) {
    const rand = random(seed+'tray');
    const groups = Array.from({length:count}, (_,i) => ({
      ids:[i], tray:true, r:rotate ? Math.floor(rand()*4) : 0, x:0, y:0
    }));
    for (let i=count-1; i>0; i--) {
      const j = Math.floor(rand()*(i+1));
      [groups[i],groups[j]] = [groups[j],groups[i]];
    }
    return {seed, groups, sec:0};
  }

   
  function turn({x,y}, r) {
    return r===1 ? {x:-y,y:x} : r===2 ? {x:-x,y:-y} : r===3 ? {x:y,y:-x} : {x,y};
  }
  function position(piece,g) {
    const p = turn(piece,g.r);
    return {x:p.x+g.x,y:p.y+g.y};
  }
  function place(piece,g,point) {
    const p = turn(piece,g.r);
    g.x = point.x-p.x; g.y = point.y-p.y; g.tray = false;
  }
  function snap(board,groups,g,visible = () => true) {
    const tolerance = .43*Math.min(1,board.step);
    if (!g.r && Math.hypot(g.x,g.y)<tolerance) {
      g.x = g.y = 0; g.fixed = true;
      return true;
    }
    const near = new Set(g.ids.flatMap(i=>board.pieces[i].near));
    const distance = b => Math.hypot(g.x-b.x,g.y-b.y);
    const mate = groups.filter(b => b!==g && !b.tray && !b.fixed && visible(b) && b.r===g.r &&
      distance(b)<tolerance && b.ids.some(i=>near.has(i))).sort((a,b)=>distance(a)-distance(b))[0];
    if (!mate) return false;
    g.x = mate.x; g.y = mate.y;
    g.ids.push(...mate.ids);
    groups.splice(groups.indexOf(mate),1);
    return true;
  }
  return {cut,deal,place,position,snap};
})();
if (typeof module !== 'undefined') module.exports = Jigsaw;
(() => {
  const $ = id => document.getElementById(id);
  const t = JSON.parse($('cfg').textContent), art = t.art;
  const canvas = $('puzzle'), ctx = canvas.getContext('2d');
  const key = 'solicards-jigsaw-';
  function read(k) { try { return JSON.parse(Soli.store.getItem(key+k)); } catch { return null; } }
  function write(k,v) { try { Soli.store.setItem(key+k, JSON.stringify(v)); } catch {} }
   
  function peek(k) { const s = Soli.store.saved(key+k); return s===undefined ? read(k) : s; }
  let own = read('active');
  if (own?.date) own = read('regular');
  const challenge = Soli.challenge(t,'jigsaw',() => ({
    started:!!state?.groups.some(g => !g.tray),  
    resume:own && read(slot(own))?.groups.some(g => !g.fixed) ? () => start(own) : null
  }));
  const clamp = (x,lo,hi) => Math.max(lo,Math.min(hi,x));
  const saved = read('settings') || {count:24,rotate:false};
  const completed = read('completed') || {};
  const pointers = new Map();
  let cursor, active, state, board, picture, ticket = 0, drag, pinch, tip, slide, frame;
  let edges, page, slots, tray, rows = 2, w, h, topH, dpr, scale, zoom, ox, oy;
  const slot = a => a.date ? 'daily' : [a.id,a.count,+a.rotate].join('-');
  const finished = () => state.groups.every(g => g.fixed);
  function save() {
    if (active && state && !drag?.moved) write(slot(active),state);
  }
  function clock() {
    Soli.write($('time'),Math.floor(state.sec/60)+':'+String(state.sec%60).padStart(2,'0'));
  }
  setInterval(() => {
    if (state && !document.hidden && !$('daymatch')?.open && !finished()) {
      state.sec++; clock(); if (state.sec%5===0) save();
    }
  },1000);
  addEventListener('pagehide',save);
  document.addEventListener('visibilitychange',save);

  function gallery() {
    EndShow.reset();
    save(); ticket++;
    active = state = board = drag = pinch = null;
    pointers.clear(); write('active',null);
    challenge('');
    $('play').hidden = $('hint').hidden = $('complete').hidden = true;
    $('gallery').hidden = $('rotate').hidden = $('opt').hidden = false;
    $('day').setAttribute('aria-pressed',false);
    $('opt').value = saved.count;
    $('rotate').setAttribute('aria-pressed',saved.rotate);
    $('new').textContent = t.random;
    for (const b of $('pictures').children) {
      const id = b.dataset.id;
      const s = peek(slot({...saved,id}));
      const playing = s && !s.groups.every(g=>g.fixed);
      const status = playing ? t.resume : completed[id] ? t.done : '';
      b.querySelector('b').textContent = playing ? '◷' : completed[id] ? '✓' : '';
      b.title = b.querySelector('img').alt + (status ? ' · '+status : '');
      b.setAttribute('aria-label',b.title+' · '+b.querySelector('span').textContent);
    }
  }
  function daily() {
    const date = Soli.dealDate();
    const id = art[Soli.dayIndex(date,art.length)].id;
    start({date,id,count:54,rotate:false});
  }
  async function start(a,replay=false) {
    EndShow.reset();
    save();
    const request = ++ticket;
    pointers.clear(); drag = pinch = state = tip = slide = null;
    active = a;
    const item = art.find(x=>x.id===a.id);
    $('gallery').hidden = $('complete').hidden = $('rotate').hidden = $('opt').hidden = true;
    $('play').hidden = false;
    $('new').textContent = t.gallery;
    $('day').setAttribute('aria-pressed',!!a.date);
    $('table').hidden = true;
     
    $('hint').hidden = false; $('hint').disabled = true;
    $('loading').textContent = '…';
    window.scrollTo({top:0,behavior:'instant'});
    const img = new Image();
    img.src = '/img/jigsaw/'+a.id+'.webp';
    try { await img.decode(); }
    catch { if (request===ticket) $('loading').textContent=t.error; return; }
    if (request!==ticket) return;
    $('loading').textContent = '';
    picture = img;
    const old = read(slot(a));
    const resume = !replay && old?.groups && (a.date ? old.seed===a.date : !old.groups.every(g=>g.fixed));
    state = resume ? old : Jigsaw.deal(a.count,a.date || String(Math.random()),a.rotate);
    Soli.round?.(resume && state.groups.some(g => !g.tray));
    board = Jigsaw.cut(a.count,img.width/img.height,state.seed);
    for (const p of board.pieces) prepare(p);
    edges = false; page = 0; zoom = 1;
    if (!a.date) write('regular',own = a);
    write('active',a); save();
    $('preview').src = $('final').src = img.src;
    $('preview-artist').textContent = item.artist;
    $('preview').alt = $('final').alt = item.title;
    $('credit').textContent = item.title;
    $('artist').textContent = item.by || item.artist+' · '+item.year;
    clock();
    if (finished()) return finish();
    $('table').hidden = $('hint').hidden = $('hint').disabled = false;
    challenge(a.date);
    resize();
    if (matchMedia('(pointer: coarse)').matches) Phone.show(true);
  }
  function finish() {
    completed[active.id] = true; write('completed',completed);
    $('hint').hidden = $('table').hidden = true;
    $('complete').hidden = false;
    $('result').textContent = active.count+' / '+active.count+' · '+$('time').textContent;
    const pieces = $('opt').querySelector('[value="'+active.count+'"]').textContent;
    EndShow.review(t,active.count+' / '+pieces,
      {won:true,board:$('complete'),anchor:$('artist'),panel:$('j-result'),inline:true,plain:true});
    challenge(active.date,Math.max(1,state.sec));
  }
  $('new').onclick = () => active ? gallery() : start({...saved,id:art[Math.floor(Math.random()*art.length)].id});
  $('again').onclick = () => start(active,true);
  $('day').onclick = daily;
  $('opt').onchange = e => { saved.count = +e.target.value; write('settings',saved); gallery(); };
  $('rotate').onclick = () => { saved.rotate = !saved.rotate; write('settings',saved); gallery(); };
  $('pictures').onclick = e => {
    const b = e.target.closest('button');
    if (b) start({...saved,id:b.dataset.id});
  };

   
  function prepare(p) {
    const path = p.path = new Path2D();
    path.moveTo(...p.sides[0][0]);
    for (const side of p.sides) {
      if (side.length===2) path.lineTo(...side[1]);
      else for (let j=1; j<side.length; j+=3) path.bezierCurveTo(...side[j],...side[j+1],...side[j+2]);
    }
    path.closePath();
    const s = picture.width/board.w, tile = p.tile = document.createElement('canvas');
    tile.width = Math.ceil(1.5*s); tile.height = Math.ceil(1.5*board.step*s);
    const c = tile.getContext('2d');
    c.setTransform(s,0,0,s,tile.width/2-p.x*s,tile.height/2-p.y*s);
    c.save(); c.clip(path); c.drawImage(picture,0,0,board.w,board.h); c.restore();
    c.strokeStyle = '#281806aa'; c.lineWidth = 1.8/s; c.stroke(path);
    c.translate(0,1.5/s); c.strokeStyle = '#fff9'; c.lineWidth = 1/s; c.stroke(path);
  }

  function visible(g) { return !edges || g.fixed || g.ids.some(i=>board.pieces[i].edge); }
  function update() {
    if (!state) return;  
    let count = 0;
    for (const g of state.groups) if (g.fixed) count += g.ids.length;
    $('progress').textContent = count+' / '+active.count;
    if (edges && !state.groups.some(g=>!g.fixed && visible(g))) edges = false;
    $('edges').setAttribute('aria-pressed',edges);
    tray = state.groups.filter(g=>g.tray && visible(g));
     
    const side = Math.min(h-topH,1.48*scale*Math.max(1,board.step),(ox-16)/2,topH/2);
    const across = Math.floor((w-88)/side), perSide = 2*Math.floor(topH/side);
    const wrap = edges && zoom===1 && rows===2 && side>74 && tray.length<=across+2*perSide;
    const cols = wrap ? across : Math.max(3,Math.floor((w-88)/65)), size = wrap ? across+2*perSide : cols*rows;
    const pages = Math.ceil(tray.length/size);
    page = clamp(page,0,Math.max(0,pages-1));
    $('prev').disabled = page===0;
    $('next').disabled = page+1>=pages;
    const dx = (w-88)/cols, dy = (h-topH)/(wrap?1:rows);
    const s = (wrap?side:Math.min(dx,dy))/1.48/Math.max(1,board.step);
    slots = tray.slice(page*size,(page+1)*size).map((g,j) => {
      if (wrap && j>=cols) {
        const k = j-cols, inset = ox/2+(k%4<2 ? -.5 : .5)*side;
        return {g,x:k%2?w-inset:inset,y:topH-(Math.floor(k/4)+.5)*side,s,dx:side,dy:side};
      }
      return {g,x:44+(j%cols+.5)*dx,y:topH+(Math.floor(j/cols)+.5)*dy,s,dx,dy};
    });
    draw();
  }
  function fit() {
    zoom = 1; scale = Math.min((w-34)/board.w,(topH-26)/board.h);
    ox = (w-board.w*scale)/2; oy = (topH-board.h*scale)/2;
  }
  let resizePending = false;
  function resize() {
    if (!state || finished()) return;
     
    if ((drag || pinch) && w === canvas.clientWidth) {
      resizePending = true;
      return;
    }
    resizePending = false;
    if (drag || pinch) cancel();
    pointers.clear();
    const z = zoom, width = w, centre = z > 1 && world({x:w/2,y:topH/2});
     
    const top = canvas.getBoundingClientRect().top + scrollY;
     
    const flat = Soli.sideways();
    rows = flat ? 1 : 2;
    canvas.style.height = clamp(Soli.height()-top-(flat ? 8 : 24),flat ? 220 : 360,840)+'px';
    w = canvas.clientWidth; h = canvas.clientHeight; topH = h-74*rows;
    dpr = Math.min(2,devicePixelRatio);
    canvas.width = Math.round(w*dpr); canvas.height = Math.round(h*dpr);
    fit(); update();
    if (centre && width === w) view({x:ox+centre.x*scale,y:oy+centre.y*scale},{x:w/2,y:topH/2},z);
  }
  addEventListener('resize',resize);
  document.fonts.ready.then(resize);
  function view(anchor,to,z) {
    const factor = clamp(z,1,6)/zoom;
    const fitted = zoom===1;
    zoom *= factor; scale *= factor;
    const limit = (v,space,length) => length*scale<space ? (space-length*scale)/2 : clamp(v,space-length*scale-12,12);
    ox = limit(to.x-(anchor.x-ox)*factor,w,board.w);
    oy = limit(to.y-(anchor.y-oy)*factor,topH,board.h);
    if (fitted!==(zoom===1)) update(); else draw();
  }
  function tile(p,point,r,s,lit) {
    ctx.save(); ctx.translate(point.x,point.y); ctx.rotate(r*Math.PI/2); ctx.scale(s,s);
    const a = p.tile.width*board.w/picture.width, b = p.tile.height*board.w/picture.width;
    ctx.drawImage(p.tile,-a/2,-b/2,a,b);
    if (lit) {
      ctx.translate(-p.x,-p.y); ctx.strokeStyle = '#ffdb55'; ctx.lineWidth = 3/s; ctx.stroke(p.path);
    }
    ctx.restore();
  }
  function screen(p,g) {
    const a = Jigsaw.position(p,g);
    return {x:ox+a.x*scale,y:oy+a.y*scale};
  }
  function group(g) {
    if (slide?.g===g) {
      const remaining=Math.max(0,1-(performance.now()-slide.time)/130);
      ctx.save();
      ctx.translate(slide.x*remaining**2,slide.y*remaining**2);
      if (remaining && !frame) frame=requestAnimationFrame(() => { frame=null; draw(); });
    }
    for (const i of g.ids) {
      const p = board.pieces[i];
      tile(p,screen(p,g),g.r,scale,tip?.g===g || cursor===g);
    }
    if (slide?.g===g) ctx.restore();
  }
  function draw() {
    if (!state || !slots || finished()) return;
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,w,h);
    ctx.save(); ctx.beginPath(); ctx.rect(0,0,w,topH); ctx.clip();
    ctx.fillStyle = '#12241d88'; ctx.fillRect(ox,oy,board.w*scale,board.h*scale);
    ctx.strokeStyle = '#ebd593'; ctx.lineWidth = 2; ctx.strokeRect(ox,oy,board.w*scale,board.h*scale);
    ctx.globalAlpha = .26;
    ctx.drawImage(picture,ox,oy,board.w*scale,board.h*scale);
    ctx.globalAlpha = 1;
    for (const g of state.groups) if (g.fixed) group(g);
    for (const g of state.groups) if (!g.fixed && !g.tray && visible(g) && g!==drag?.g) group(g);
    if (tip) {
      ctx.save(); ctx.translate(ox,oy); ctx.scale(scale,scale);
      ctx.fillStyle = '#ffd3457a'; ctx.strokeStyle = '#ffdf64'; ctx.lineWidth = 3/scale;
      ctx.fill(tip.p.path); ctx.stroke(tip.p.path); ctx.restore();
    }
    ctx.restore();
    ctx.fillStyle = '#0b1c1866'; ctx.fillRect(0,topH,w,h-topH);
    for (const a of slots) if (a.g!==drag?.g || !drag.moved) tile(board.pieces[a.g.ids[0]],a,a.g.r,a.s,tip?.g===a.g || cursor===a.g);
    if (drag?.g && !drag.g.tray) group(drag.g);
  }

  $('show').onclick = () => $('reference').showModal();
  $('reference').onclick = () => $('reference').close();
  $('edges').onclick = () => { edges=!edges; page=0; tip=null; update(); };
  $('fit').onclick = () => { if (state) { fit(); draw(); } };
  $('prev').onclick = () => { page--; tip=null; update(); };
  $('next').onclick = () => { page++; tip=null; update(); };
  $('hint').onclick = () => {
    if (!state) return;
    fit();
    const g = slots[0]?.g || state.groups.findLast(g=>!g.fixed && visible(g));
    tip = {g,p:board.pieces[g.ids[0]]};
    canvas.scrollIntoView({block:'nearest',behavior:'instant'});
    draw();
  };
  const local = e => {
    const rect = canvas.getBoundingClientRect();
    return {x:e.clientX-rect.left,y:e.clientY-rect.top};
  };
  const world = a => ({x:(a.x-ox)/scale,y:(a.y-oy)/scale});
  function hit(a) {
    const b = slots.find(b=>Math.abs(a.x-b.x)<b.dx/2 && Math.abs(a.y-b.y)<b.dy/2);
    if (b) return {g:b.g,p:board.pieces[b.g.ids[0]]};
    if (a.y<topH) {
      ctx.resetTransform();
      for (const g of state.groups.slice().reverse()) if (!g.fixed && !g.tray && visible(g)) {
        const c = world(a), x = c.x-g.x, y = c.y-g.y;
        const u = [{x,y},{x:y,y:-x},{x:-x,y:-y},{x:-y,y:x}][g.r];
        for (const i of g.ids) if (ctx.isPointInPath(board.pieces[i].path,u.x,u.y)) return {g,p:board.pieces[i]};
      }
    }
    return {};
  }
  function cancel() {
    if (drag?.g) Object.assign(drag.g,drag.old);
    drag = pinch = null; draw();
  }
  function span() {
    const [a,b] = pointers.values();
    return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))};
  }
  canvas.onpointerdown = e => {
    if (e.button || !state || pointers.size>=2) return;
    cursor=slide=null;
    if (drag?.keys) cancel();
    canvas.setPointerCapture(e.pointerId);
    const a = local(e); pointers.set(e.pointerId,a);
    if (pointers.size>1) {
       
       
      if (drag?.g) { drag.other={id:e.pointerId,a}; return; }
      cancel(); pinch=span(); return;
    }
    const {g,p} = hit(a);
    drag = {id:e.pointerId,g,p,a,old:g && {...g},last:a};
    if (g && tip?.g!==g) tip=null;
    draw();
  };
  canvas.onpointermove = e => {
    if (!pointers.has(e.pointerId)) return;
    const a = local(e);
    if (drag?.other?.id===e.pointerId) {
      const start=drag.other.a;
      if (Math.hypot(a.x-start.x,a.y-start.y)<9) return;
      cancel(); pinch=span();
    }
    pointers.set(e.pointerId,a);
    if (pinch) {
      const next = span(); view(pinch,next,zoom*next.d/pinch.d); pinch=next;
    } else if (drag) {
      const {g,p,old,last} = drag;
      if (!drag.moved && Math.hypot(a.x-drag.a.x,a.y-drag.a.y)<4) return;
      drag.moved = true; drag.last = a;
      if (!g) return view(last,a,zoom);
      if (old.tray) Jigsaw.place(p,g,world(a));
      else { g.x=old.x+(a.x-drag.a.x)/scale; g.y=old.y+(a.y-drag.a.y)/scale; }
      draw();
    }
  };
  canvas.onpointercancel = e => {
    if (drag?.other?.id===e.pointerId) { pointers.delete(e.pointerId); drag.other=null; return; }
    pointers.clear(); cancel();
  };
  canvas.onlostpointercapture = () => { if (resizePending) resize(); };
  canvas.onpointerup = e => {
    if (!pointers.has(e.pointerId)) return;
     
    if (drag?.other?.id===e.pointerId) { pointers.delete(e.pointerId); drag.other=null; return; }
    if (drag && !pinch) canvas.onpointermove(e);
    if (drag?.other) pointers.delete(drag.other.id);
    pointers.delete(e.pointerId);
    if (pinch) { pinch=null; return; }
    release();
  };
  function release() {
    if (!drag) return;
    const {g,p,old,moved} = drag;
    drag = null;
    if (!g) return;
    if (!moved && active.rotate) {
      const center = Jigsaw.position(p,g);
      g.r = (g.r+1)%4;
      if (!old.tray) {
        Jigsaw.place(p,g,center);
         
         
        const points = g.ids.map(i=>Jigsaw.position(board.pieces[i],g));
        for (const [axis,length] of [['x',board.w],['y',board.h]]) {
          const coords = points.map(pt=>pt[axis]);
          const lo = -Math.min(...coords), hi = length-Math.max(...coords);
          g[axis] += lo>hi ? (lo+hi)/2 : clamp(0,lo,hi);
        }
      }
    }
    if (!g.tray) {
      const a = screen(p,g);
      if (Jigsaw.snap(board,state.groups,g,visible)) {
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
          const end=screen(p,g);
          slide={g,x:a.x-end.x,y:a.y-end.y,time:performance.now()};
        }
      } else if (a.y>topH && g.ids.length===1) g.tray=true;
      else if (moved && g.ids.some(i=>{
        const pt=Jigsaw.position(board.pieces[i],g);
        return pt.x<0 || pt.x>board.w || pt.y<0 || pt.y>board.h;
      })) Object.assign(g,old);
      if (!g.tray) state.groups.push(...state.groups.splice(state.groups.indexOf(g),1));
    }
    tip=null; Soli.played(); save();
    if (finished()) finish(); else update();
  };
  canvas.onfocus = () => {
    if (state && !pointers.size && Soli.keyboard) { cursor=slots[0]?.g; draw(); }
  };
  canvas.onblur = () => {
    cursor=slide=null;
    if (drag?.keys) cancel(); else draw();
  };
  canvas.onkeydown = e => {
    if (!state || finished() || pointers.size || e.ctrlKey || e.metaKey || e.altKey) return;
    const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    const enter=e.key==='Enter'||e.key===' ', rotate=active.rotate && e.key.toLowerCase()==='r';
    if (!delta && !enter && !rotate && e.key!=='Escape') return;
    e.preventDefault();
    if (e.key==='Escape') return cancel();
    if (e.repeat && !delta) return;
    const list=[...slots.map(a=>a.g),...state.groups.filter(g=>!g.fixed && !g.tray && visible(g))];
    if (!list.length) return;
    if (!list.includes(cursor)) cursor=list[0];
    tip=null;
    if (!drag && delta) {
      cursor=list[(list.indexOf(cursor)+delta[0]+delta[1]+list.length)%list.length];
      return draw();
    }
    if (drag && enter) { cursor=null; return release(); }
    if (!drag) {
      fit();
      const g=cursor,p=board.pieces[g.ids[0]];
      drag={g,p,old:{...g},keys:true,moved:true};
      if (g.tray) Jigsaw.place(p,g,{x:Math.floor(board.w/2)+.5,y:(Math.floor(board.h/board.step/2)+.5)*board.step});
    }
    const {g,p}=drag;
    if (rotate) {
      const center=Jigsaw.position(p,g);
      g.r=(g.r+1)%4;
      Jigsaw.place(p,g,center);
    }
     
    if (!g.r) { g.x=Math.round(g.x); g.y=Math.round(g.y/board.step)*board.step; }
    if (delta) {
      const {x,y}=Jigsaw.position(p,g), nx=x+delta[0], ny=y+delta[1]*board.step;
      if (nx>=0 && nx<=board.w && ny>=0 && ny<=board.h) { g.x+=delta[0]; g.y+=delta[1]*board.step; }
    }
    draw();
  };
  canvas.onwheel = e => {
    e.preventDefault();
    if (drag || pinch) return;
    const a = local(e);
    if (a.y>=topH) return;
    if (e.shiftKey || e.deltaX) view(a,{x:a.x-(e.deltaX||e.deltaY),y:a.y-(e.shiftKey ? 0 : e.deltaY)},zoom);
    else view(a,a,zoom*Math.exp(-e.deltaY*.002));
  };
  const last = read('active');
  if (new URLSearchParams(location.search).has('daily')) daily();
  else if (last && art.some(x=>x.id===last.id) && (!last.date || last.date===Soli.dealDate()) && !read(slot(last))?.groups.every(g=>g.fixed)) start(last);
  else gallery();
})();
