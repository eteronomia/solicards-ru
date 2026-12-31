 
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
// Adapted from LDNOOBW, © 2012-2020 Shutterstock, Inc., CC BY 4.0.
 
 
const Decent = (() => {
  const cache = new Map();
  function words(lang) {
    const list = require('./wordsearch/filter.json');
    const local = require('./languages.json')[lang]?.blocked.join(' ') ?? list[lang.split('-')[0]];
    if (!local) throw Error('Missing filter for '+lang);
    return [...new Set((local+' '+list.en).split(/\s+/).filter(Boolean))];
  }
   
  function dictionary(lang) {
    if (typeof document !== 'undefined') {
      const bytes = Uint8Array.from(atob(JSON.parse(document.getElementById('letter-filter').textContent)),c=>c.charCodeAt(0));
      return new TextDecoder().decode(bytes).split(' ');
    }
    return words(lang);
  }
   
  const small = lang => lang==='el'
    ? s=>s.toLowerCase().normalize('NFD').replace(/\u0301/g,'').replace(/ς/g,'σ')
    : s=>s.normalize().toLowerCase();
  function compile(lang) {
    if (cache.has(lang)) return cache.get(lang);
    const lower = small(lang);
    const dotted=lang==='tr'||lang==='az';
    const entries=dictionary(lang);
    if (dotted) entries.push(...entries.map(w=>w.toUpperCase()));
    const patterns = [...new Set(entries.map(lower))].map(s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));
    const match = new RegExp(patterns.join('|'),'u');
    const test=s=>match.test(lower(s)) || (dotted && match.test(s.normalize().toLocaleLowerCase(lang)));
    const blocked=cells=>test(cells.join('')) || test([...cells].reverse().join(''));
    cache.set(lang,blocked);
    return blocked;
  }
   
   
  function typed(lang) {
    const plain = lang==='en' ? [] : ['negro','jajko','saco'], lower = small(lang);
    const list = new Set(dictionary(lang).map(lower).filter(w=>!plain.includes(w)));
    return text=>[lower(text.normalize('NFKC')),lower(text.normalize('NFKC').toLocaleLowerCase(lang))]
      .some(s=>s.split(/[^\p{L}\p{M}]+/u).some(w=>list.has(w)));
  }
   
  function grid(cells,width,blocked) {
    for (const [dx,dy] of [[1,0],[0,1],[1,1],[-1,1]]) {
      for (let i=0;i<cells.length;i++) {
        const x=i%width;
        if (x-dx>=0 && x-dx<width && i>=dy*width) continue;
        const line=[];
        for (let j=i,col=x; j<cells.length && col>=0 && col<width; j+=dy*width+dx,col+=dx) line.push(cells[j]);
        if (blocked(line)) return true;
      }
    }
    return false;
  }
  function arrange(cells,blocked,random=Math.random) {
    const a=[...cells];
    for (let k=0;k<100;k++) {
      for (let i=a.length-1;i>0;i--) {
        const j=Math.floor(random()*(i+1));
        [a[i],a[j]]=[a[j],a[i]];
      }
      if (!blocked(a)) return a;
    }
    return null;
  }
   
  const digits = cells => /69|96|666|1488|8841|80085|58008|5318008|8008135|420|024/.test(cells.join(''));
   
  const numbers = cells => digits(cells) || (cells.length>1 && digits([...cells].reverse()));
  function numberGrid(width,random=Math.random) {
    const cells=Array.from({length:width*width},(_,i)=>i+1);
    const bad=a=>grid(a,width,numbers);
    const shuffled=arrange(cells,bad,random);
    if (shuffled) return shuffled;
     
    let seed=9430;
    const spare=arrange(cells,bad,()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    if (!spare) throw Error('No safe number grid');
    return spare;
  }
  function roomCode(pick) {
    let code;
    do code=String(1000000+pick(9000000)); while (numbers([code]));
    return code;
  }
   
   
  function cells(text,lang) {
    const out=[];
    for (const {segment} of new Intl.Segmenter(lang).segment(text)) {
      if (out.length && /[\u094d\u09cd\u0a4d\u0acd\u0c4d\u0ccd\u0d4d]$/.test(out.at(-1)) && /^\p{L}/u.test(segment)) out[out.length-1]+=segment;
      else out.push(segment);
    }
    return out;
  }
  return {words,compile,typed,grid,arrange,numbers,numberGrid,roomCode,cells};
})();
if (typeof module!=='undefined') module.exports=Decent;
const separators = /[\s'’ʼ.״׳"־\-]/gu;
 
const uzLetters = text => text.replace(/([og])['’‘ʻʼ`‛]/giu,'$1‘');
const serbian = {
  а:'a', б:'b', в:'v', г:'g', д:'d', ђ:'đ', е:'e', ж:'ž', з:'z', и:'i',
  ј:'j', к:'k', л:'l', љ:'lj', м:'m', н:'n', њ:'nj', о:'o', п:'p', р:'r',
  с:'s', т:'t', ћ:'ć', у:'u', ф:'f', х:'h', ц:'c', ч:'č', џ:'dž', ш:'š'
};
const Riddle = {
  daily(deck, date) {
    const n = Math.floor(Date.parse(date)/86400000) % deck.length;
    return deck[n<0 ? n+deck.length : n];  
  },
  shuffle(chars) {
    for (let i=chars.length-1;i>0;i--) {
      const j = Math.floor(Math.random()*(i+1));
      [chars[i],chars[j]] = [chars[j],chars[i]];
    }
    return chars;
  },
  mix(chars,lang,widths) {
     
    widths ?? (widths = Array.from({length:Math.max(0,chars.length-4)},(_,i)=>i+4));
    const guard=typeof Decent==='undefined' ? require('./decent.js') : Decent;
    const blocked=guard.compile(lang);
    const original=chars.join('');
    const unsafe=a=>a.join('')===original || blocked(a) ||
      widths.some(width=>guard.grid(a,width,blocked));
    return guard.arrange(chars,unsafe);
  },
  fold(text, lang, keepMarks=false) {
    if (lang==='az') return text.toLocaleLowerCase('az').normalize('NFC').trim().replace(/[!?]+$/u,'').replace(separators,'');
    let s = text.normalize('NFKC').toLocaleLowerCase(lang).trim().replace(/^[¿¡]+|[!?؟！。]+$/gu,'');
     
    if (lang === 'pt-PT') s = s.replace(/^(?:o|a|os|as|um|uma|uns|umas)\s+/u,'');
    if (lang === 'ca') s = s.replace(/^(?:(?:el|la|els|les|un|una|uns|unes|es|sa|ses|ets|lo|los)\s+|[ls]['’])(?=\S)/u,'');
    if (lang === 'ro') s = s.replace(/^(?:un|o|niște|niste)\s+/u,'');
    if (lang === 'ur' || lang === 'fa') return s.replace(/[ـ\u200c\u200d\u064b-\u0652\u0670]/gu,'').replace(/ك/g,'ک').replace(/ي/g,'ی').replace(separators,'');
    if (lang === 'uz') return uzLetters(s).replace(separators,'');
    s = s.replace(separators,'');
     
    if (lang === 'th') return s.replace(/\u0e4d([่-๋])า/gu,'$1\u0e4dา');
    if (keepMarks || lang === 'kk') return s;
     
    if (lang === 'es') return s.normalize('NFD').replace(/(n\u0303)|\p{M}/gu,'$1').normalize();
    if (lang === 'da' || lang === 'no') return s.normalize('NFD').replace(/(a\u030a)|\p{M}/gu,'$1').normalize();
    if (lang === 'ja') return s.replace(/[ァ-ヶ]/g,c => String.fromCharCode(c.charCodeAt(0)-96));
    if (lang === 'ru') return s.replace(/ё/g,'е').replace(/\p{M}/gu,'');
    if (lang === 'ar') return s.normalize('NFD').replace(/[\p{M}ـ]/gu,'').replace(/ى/g,'ي').replace(/ة/g,'ه');
    if (lang === 'sr') s = s.replace(/\p{Script=Cyrillic}/gu,c=>serbian[c] ?? c);
     
    if (['te','ta','kn','ne','bn'].includes(lang)) return s.replace(/[\u200c\u200d]/gu,'');
     
    if (lang === 'ml') return s.replace(/[\u200c\u200d]/gu,'').replace(/[ൺൻർൽൾൿ]/g,c=>'ണനരലളക'['ൺൻർൽൾൿ'.indexOf(c)]+'്').replace(/ൌ/g,'ൗ');
     
    if (lang === 'pa') return s.replace(/[\u200c\u200d\u0a3c\u0a71]/gu,'').replace(/[ਁੰ]/g,'ਂ');
    if (lang === 'gu') return s.replace(/[\u200c\u200d\u0abc]/gu,'').replace(/ઁ/g,'ં');
    if (lang === 'mr') return s.replace(/र्\u200d/g,'ऱ्').replace(/[\u200c\u200d]/gu,'').replace(/ँ/g,'ं');
    if (lang === 'hi') return s.replace(/[\u200c\u200d़]/gu,'').replace(/ँ/gu,'ं');
    if (lang === 'ko' || lang.startsWith('zh')) return s;
    return s.normalize('NFD').replace(/\p{M}/gu,'').replace(/ł/g,'l').replace(/ı/g,'i').replace(/ß/g,'ss')
      .replace(/ς/g,'σ').replace(/ґ/g,'г').replace(/đ/g,'d').replace(/œ/g,'oe').replace(/ø/g,'o').replace(/æ/g,'ae')
      .replace(/[ךםןףץ]/g,c=>'כמנפצ'['ךםןףץ'.indexOf(c)]);
  },
  matches(answer, guess, lang) {
    if (lang === 'ar') {  
      const forms = (x) => [this.fold(x,lang), this.fold(x,lang).replace(/^ال(?=..)/,'')];
      return forms(answer).some((x) => forms(guess).includes(x));
    }
     
    const marked = lang === 'vi' && this.fold(guess,lang,true) !== this.fold(guess,lang);
    return this.fold(answer,lang,marked) === this.fold(guess,lang,marked);
  },
   
  parts(answer,lang) {
     
    if (lang==='th') return answer.match(/[เ-ไ]?[ก-ฮ](?:\p{M}*ํ[่-๋]?า|\p{M}*ำ?)|./gu) || [];
    if (lang==='fa') return answer.match(/[\u200c\u200dـ]*.[\p{M}\u200c\u200dـ]*/gu) || [];
    if (lang==='ur') return answer.match(/.\p{M}*(?:ھ\p{M}*)?/gu) || [];
     
    const text = lang==='bn' ? answer : answer.normalize();
    if (lang==='uz') return uzLetters(text).match(/[og]‘|sh|ch|ng|./giu) || [];
    if (!/[\u0900-\u0d7f]/.test(text)) return [...text];
    return (typeof Decent==='undefined' ? require('./decent.js') : Decent).cells(text,'hi');
  },
  letters(answer,lang) {
    if (lang==='fa' || lang==='az') return [...this.fold(answer,lang)];
    if (lang==='ur' || lang==='uz' || lang==='th') return this.parts(answer,lang).filter(c=>!/\s|-/u.test(c));
    return this.parts(answer.normalize().replace(separators,''));
  },
  hint(answer, pattern, lang, count=1) {
    const chars = this.letters(answer,lang);
    return pattern.replace('{a}',chars.slice(0,count).join('')).replace('{n}',chars.length);
  },
   
  pool(forms,lang) {
    const pool=[];
    for (const word of forms) {
      const left=pool.slice();
      for (const c of this.letters(word,lang)) {
        const i=left.indexOf(c);
        if (i<0) pool.push(c);
        else left.splice(i,1);
      }
    }
    return pool;
  },
  tray(guess,tray,toggle,answer,lang,undo,note,forms) {
    let used, chars;
    function fillGuess() {
       
      const letters = used.map(b=>b.textContent);
      let value = '', i = 0;
      const prefix = forms && Riddle.fold(letters.join(''),lang);
      const word = forms?.().find(a=>Riddle.fold(a,lang).startsWith(prefix)) || answer();
      for (const c of Riddle.parts(word,lang)) {
        if (i===letters.length) break;
        value += Riddle.letters(c,lang).length ? letters[i++] : c;
      }
      guess.value = value + letters.slice(i).join('');
    }
    function tiles() {
      used = [];
      function tile(label,fn) {
        const b = document.createElement('button');
        b.textContent = label;
        b.onclick = () => { fn(b); fillGuess(); note(); };
        tray.append(b);
        return b;
      }
      tray.replaceChildren();
      for (const c of chars) tile(c,b=>{ used.push(b); b.disabled = true; });
      tile('⌫',()=>{ if (used.length) used.pop().disabled = false; }).setAttribute('aria-label',undo);
    }
    function mode(on) {
      const text = guess.value;
      tray.hidden = !on;
      guess.readOnly = on;
      toggle.setAttribute('aria-pressed',String(on));
      if (!on) return;
      tiles();
      for (const c of Riddle.letters(text,lang)) {
        const available = [...tray.children].slice(0,-1).filter(b=>!b.disabled);
        const next = available.find(b=>b.textContent===c) || available.find(b=>Riddle.matches(b.textContent,c,lang));
        if (!next) {
           
          if (forms) { used.push({textContent:c}); continue; }
          guess.value=''; tiles(); break;
        }
        used.push(next);
        next.disabled=true;
      }
      fillGuess();
    }
    toggle.onclick = () => { mode(tray.hidden); if (forms) note(); if (tray.hidden) guess.focus(); };
     
    guess.onpointerdown = guess.onfocus = () => { if (!tray.hidden) mode(false); };
    return () => {
      chars = Riddle.mix(forms ? Riddle.pool(forms(),lang) : Riddle.letters(answer(),lang),lang);
      toggle.hidden = !chars;
      mode(!!chars && !tray.hidden);
    };
  },
  explanation({a,why}) { return a+' · '+why; }
};
if (typeof module !== 'undefined') module.exports = Riddle;

const kanjiRows = ["1|花|草|火|見|屋|くさばな・ひばな・はなみ・はなや|木原地紙力山星口","2|石|小|宝|油|段|こいし・ほうせき・せきゆ・いしだん|鳥学道屋物箱島山","3|意|得|用|外|味|とくい・ようい・いがい・いみ|点法手事紙語国具","1|手|右|切|紙|本|みぎて・きって・てがみ・てほん|足目耳和白台絵日","2|画|映|計|家|面|えいが・けいかく・がか・がめん|像算量器作平表地","3|油|原|給|絵|断|げんゆ・きゅうゆ・あぶらえ・ゆだん|因料作食水紙裁決","1|文|作|注|字|庫|さくぶん・ちゅうもん・もじ・ぶんこ|品家業者目意入水","2|市|都|朝|場|民|とし・あさいち・いちば・しみん|内合食日刊広国工","3|寒|防|大|冷|暖|ぼうかん・だいかん・かんれい・かんだん|火犯会雨空人学切","1|夜|今|前|空|中|こんや・ぜんや・よぞら・よなか|春青大朝後半回方","2|番|順|交|号|組|じゅんばん・こうばん・ばんごう・ばんぐみ|位調序通換流記紅","3|究|研|追|極|明|けんきゅう・ついきゅう・きゅうきょく・きゅうめい|修磨加求跡南北説","1|魚|金|小|屋|肉|きんぎょ・こざかな・さかなや・ぎょにく|色星物曜石学花雨","2|遠|望|永|足|近|ぼうえん・えいえん・えんそく・えんきん|月郷久住手満最付","3|曲|作|名|線|芸|さっきょく・めいきょく・きょくせん・きょくげい|品家業文所前直工","1|算|計|暗|数|式|けいさん・あんざん・さんすう・さんしき|画時号記雲黒回公","2|合|試|都|図|計|しあい・つごう・あいず・ごうけい|験食着市内会地時","3|軽|手|気|食|快|てがる・きがる・けいしょく・けいかい|紙足袋温分力朝明","1|月|正|毎|見|日|しょうがつ・まいつき・つきみ・つきひ|門午面式年週朝回","2|答|返|解|案|辞|へんとう・かいとう・とうあん・とうじ|事信品決説散考祝","3|平|公|水|凡|均|こうへい・すいへい・へいぼん・へいきん|園開共道泳分玉非","1|音|足|雨|楽|読|あしおと・あまおと・おんがく・おんどく|元首先速具雲水空","2|茶|麦|紅|色|室|むぎちゃ・こうちゃ・ちゃいろ・ちゃしつ|畑芽葉白金青教和","3|始|開|年|発|終|かいし・ねんし・しはつ・しじゅう|店花運末間中出最","1|電|発|送|話|車|はつでん・そうでん・でんわ・でんしゃ|見明表音売行会汽","2|工|大|加|事|夫|だいく・かこう・こうじ・くふう|会人豆雨速熱算食","3|重|貴|慎|量|力|きちょう・しんちょう・じゅうりょう・じゅうりょく|族社方数大電全水","1|上|屋|海|着|手|おくじょう・かいじょう・うわぎ・じょうず|内根外台水岸面鳥","2|知|通|無|識|恵|つうち・むち・ちしき・ちえ|報信行料理事意恩","3|集|編|特|中|合|へんしゅう・とくしゅう・しゅうちゅう・しゅうごう|成曲別急長入試都","1|楽|音|気|曲|園|おんがく・きらく・がっきょく・らくえん|色声読公分合温球","2|紙|手|白|面|袋|てがみ・はくし・しめん・かみぶくろ|足本品首黒鳥米馬","3|商|行|年|品|店|ぎょうしょう・ねんしょう・しょうひん・しょうてん|動事列間末初作書","1|書|図|読|店|道|としょ・どくしょ・しょてん・しょどう|形工面者本商歩水","2|教|宗|仏|室|科|しゅうきょう・ぶっきょう・きょうしつ・きょうか|派像事茶和理外学","3|相|真|人|手|談|しんそう・にんそう・あいて・そうだん|夏冬上気口形右雑","1|火|強|弱|山|曜|つよび・よわび・かざん・かよう|風力気化点音虫小","2|多|最|過|数|忙|さいた・かた・たすう・たぼう|高大近新去程人少","3|品|作|上|質|格|さくひん・じょうひん・ひんしつ・ひんかく|文家業下空手良性","1|先|指|足|生|頭|ゆびさき・あしさき・せんせい・せんとう|学名定音元首店水","2|時|同|臨|計|刻|どうじ・りんじ・とけい・じこく|級意席海人合深体","3|運|幸|開|転|河|こううん・かいうん・うんてん・うんが|福先始店発会回銀","1|国|外|全|語|立|がいこく・ぜんこく・こくご・こくりつ|出見食科員校体力","3|帰|復|回|宅|省|ふっき・かいき・きたく・きせい|習活元転数答住反","3|階|上|音|段|級|じょうかい・おんかい・かいだん・かいきゅう|着空手楽色声石初","1|光|日|月|線|速|にっこう・げっこう・こうせん・こうそく|食記曜見夜直高急","2|正|大|訂|月|解|たいしょう・ていせい・しょうがつ・せいかい|会人豆雨空三満分","2|客|観|乗|席|室|かんきゃく・じょうきゃく・きゃくせき・きゃくしつ|光察測車船用空教","1|親|両|母|切|友|りょうしん・ははおや・しんせつ・しんゆう|手足目方国語大学","2|草|若|雑|原|花|わかくさ・ざっそう・そうげん・くさばな|者葉木手誌音学談","3|去|過|消|年|就|かこ・しょうきょ・きょねん・きょしゅう|程多費化火来少成","1|船|汽|風|長|旅|きせん・ふうせん・せんちょう・ふなたび|水上力速校社店会","2|星|流|衛|座|空|りゅうせい・えいせい・せいざ・ほしぞら|行水氷通生王青夜","3|落|下|段|語|葉|げらく・だんらく・らくご・らくよう|車校山水階英国紅","1|林|森|山|道|業|しんりん・さんりん・りんどう・りんぎょう|頂鉄地中水農工作","1|弱|強|気|点|音|きょうじゃく・きよわ・じゃくてん・よわね|風本発温分球合重","3|真|写|純|珠|空|しゃしん・じゅんしん・しんじゅ・しんくう|生実白金銀数青夜","1|本|絵|見|屋|当|えほん・みほん・ほんや・ほんとう|画具馬物事学花米","2|理|料|無|由|科|りょうり・むり・りゆう・りか|金言知事用自教外","3|使|駆|天|用|命|くし・てんし・しよう・しめい|動然空気才井利活","1|春|青|立|風|分|せいしゅん・りっしゅん・はるかぜ・しゅんぶん|空年竹色場体気冬","2|家|作|農|族|賃|さっか・のうか・かぞく・やちん|品文業物村民運船","3|式|公|形|場|典|こうしき・けいしき・しきじょう・しきてん|園開平成容態広祭","1|海|近|深|水|岸|きんかい・しんかい・かいすい・かいがん|所道年夜大雨川湖","2|才|天|秀|能|知|てんさい・しゅうさい・さいのう・さいち|気空井下作候通承","3|遊|周|回|泳|具|しゅうゆう・かいゆう・ゆうえい・ゆうぐ|囲辺年答転数水道","1|作|名|原|品|業|めいさく・げんさく・さくひん・さぎょう|前人所点文子商工","2|売|発|商|店|買|はつばい・しょうばい・ばいてん・ばいばい|電表見品業人書購","3|助|補|救|手|言|ほじょ・きゅうじょ・じょしゅ・じょげん|給足充急済選右方","1|空|青|星|手|港|あおぞら・ほしぞら・からて・くうこう|色年春葉雲図入歌","2|園|公|学|芸|児|こうえん・がくえん・えんげい・えんじ|開平式校年生文幼","3|全|保|万|盛|景|ほぜん・ばんぜん・ぜんせい・ぜんけい|険温存年能一風光","1|足|遠|手|音|首|えんそく・てあし・あしおと・あしくび|方発近前紙本品話","3|考|参|思|案|慮|さんこう・しこう・こうあん・こうりょ|加照列想原提配遠","3|度|程|態|胸|数|ていど・たいど・どきょう・どすう|様勢回点人分日年","1|車|電|汽|道|庫|でんしゃ・きしゃ・しゃどう・しゃこ|話気池力船水歩書","2|当|本|担|番|日|ほんとう・たんとう・とうばん・とうじつ|屋社店任順交毎元","3|実|事|果|行|力|じじつ・かじつ・じっこう・じつりょく|務前情物汁旅電全","1|外|海|県|出|国|かいがい・けんがい・がいしゅつ・がいこく|水岸鳥面名道洋立","2|米|白|新|粒|粉|はくまい・しんまい・こめつぶ・こめこ|鳥紙黒馬年聞作品","3|開|展|打|拓|放|てんかい・だかい・かいたく・かいほう|示望覧者球席解追","2|牛|子|水|乳|肉|こうし・すいぎゅう・ぎゅうにゅう・ぎゅうにく|供犬孫道玉田泳平","2|語|英|物|学|尾|えいご・ものがたり・ごがく・ごび|字文雄音理質入見","3|期|予|短|待|限|よき・たんき・きたい・きげん|算約定歌所縮招制","1|体|全|正|育|重|ぜんたい・しょうたい・たいいく・たいじゅう|国員力校月門教二","2|野|分|平|球|菜|ぶんや・へいや・やきゅう・やさい|解数類和日等地青","3|球|地|電|技|根|ちきゅう・でんきゅう・きゅうぎ・きゅうこん|図面下元話力車屋","1|雨|大|小|雲|具|おおあめ・こさめ・あまぐも・あまぐ|会人豆空鳥屋道文","2|白|空|紅|紙|菜|くうはく・こうはく・はくし・はくさい|気港手中茶葉花色","3|区|地|学|別|間|ちく・がっく・くべつ・くかん|図球面校力生特時","1|子|親|王|犬|牛|おやこ・おうじ・こいぬ・こうし|友切方指国様女手","2|強|勉|最|風|調|べんきょう・さいきょう・きょうふう・きょうちょう|大高小新後初台順","3|動|感|自|機|詞|かんどう・じどう・どうき・どうし|想謝覚由然信好歌","1|店|書|本|員|先|しょてん・ほんてん・てんいん・みせさき|道物名屋当日人駅","2|走|競|完|者|行|きょうそう・かんそう・そうしゃ・そうこう|争技泳全成了読旅","3|礼|失|朝|儀|服|しつれい・ちょうれい・れいぎ・れいふく|敗点業食刊日神洋","1|色|金|茶|紙|水|きんいろ・ちゃいろ・いろがみ・いろみず|魚星屋会室道手海","2|母|父|祖|親|国|ふぼ・そぼ・ははおや・ぼこく|兄方先子両外全英","3|次|目|順|回|元|もくじ・じゅんじ・じかい・じげん|玉標的番位序前足","1|会|大|社|話|場|たいかい・しゃかい・かいわ・かいじょう|人雨空員長電広工","2|記|日|暗|念|録|にっき・あんき・きねん・きろく|本光曜算雲残登収","3|和|平|調|室|服|へいわ・ちょうわ・わしつ・わふく|日等原子査教洋夏","1|数|人|点|学|字|にんずう・てんすう・すうがく・すうじ|口気形大火線入漢","2|新|最|更|聞|年|さいしん・こうしん・しんぶん・しんねん|高近小大初後来少","3|所|近|名|属|得|きんじょ・めいしょ・しょぞく・しょとく|道年代人前作金納","1|土|赤|国|地|曜|あかつち・こくど・とち・どよう|字道白色語内外王","2|金|現|貯|魚|色|げんきん・ちょきん・きんぎょ・きんいろ|在実場代銀蔵赤茶","3|世|出|中|界|話|しゅっせ・ちゅうせい・せかい・せわ|口発場心央学電会","1|校|学|登|正|長|がっこう・とうこう・こうせい・こうちょう|生年力者山場家社","2|活|生|部|動|字|せいかつ・ぶかつ・かつどう・かつじ|物水産分屋運数漢","3|調|順|強|子|査|じゅんちょう・きょうちょう・ちょうし・ちょうさ|番位序風力化王検","1|朝|早|毎|顔|食|そうちょう・まいあさ・あさがお・ちょうしょく|口足春速回年月週","2|自|各|独|由|然|かくじ・どくじ・じゆう・しぜん|地国駅立身特理全","3|安|治|目|全|値|ちあん・めやす・あんぜん・やすね|水玉的標次印高万","1|風|台|北|車|船|たいふう・きたかぜ・ふうしゃ・ふうせん|所本紙地国海方口","2|方|地|夕|向|法|ちほう・ゆうがた・ほうこう・ほうほう|球図面日食空意文","3|面|仮|方|積|倒|かめん・ほうめん・めんせき・めんどう|名設定法向式体転","1|頭|先|店|上|部|せんとう・てんとう・ずじょう・とうぶ|生週月年長員屋地","2|原|高|草|因|稿|こうげん・そうげん・げんいん・げんこう|校級速温花木地要","3|起|奮|再|点|用|ふんき・さいき・きてん・きよう|発闘会開生満使利","1|水|海|雨|玉|着|かいすい・あまみず・みずたま・みずぎ|岸外鳥風音具天雲","2|今|昨|古|後|夜|さっこん・ここん・こんご・こんや|日年秋代典本前深","3|宮|神|王|殿|中|じんぐう・おうきゅう・きゅうでん・きゅうちゅう|社様話子国手本年","1|口|出|入|笛|数|でぐち・いりぐち・くちぶえ・くちかず|発荷前場学国社門","2|内|案|室|緒|面|あんない・しつない・ないしょ・ないめん|温長料一地表画平","3|銀|純|水|行|河|じゅんぎん・すいぎん・ぎんこう・ぎんが|白金粋道平泳旅急","1|名|有|地|前|人|ゆうめい・ちめい・なまえ・めいじん|直力形友図面下球","2|雲|雨|暗|海|間|あまぐも・あんうん・うんかい・くもま|具水音天算記外時","3|速|風|高|達|力|ふうそく・こうそく・そくたつ・そくりょく|景船車校原級上電","1|中|空|年|心|央|くうちゅう・ねんじゅう・ちゅうしん・ちゅうおう|気港手白上下始間","2|光|観|電|景|沢|かんこう・でんこう・こうけい・こうたく|客察測車気力話風","3|根|屋|大|本|気|やね・だいこん・こんぽん・こんき|上内外会空人絵天","1|馬|竹|白|車|力|たけうま・はくば・ばしゃ・ばりき|林刀紙鳥黒米電汽","2|点|満|弱|数|検|まんてん・じゃくてん・てんすう・てんけん|足月開員気音人車","3|持|維|所|参|続|いじ・しょじ・じさん・じぞく|新得有在長用降相","1|社|神|本|会|員|じんじゃ・ほんしゃ・しゃかい・しゃいん|話様宮当日屋校店","2|鳥|小|白|居|類|ことり・はくちょう・とりい・ちょうるい|学石屋雨紙米黒馬","3|取|採|聴|材|引|さいしゅ・ちょうしゅ・しゅざい・とりひき|用点算覚力木値強","1|木|大|植|曜|馬|たいぼく・うえき・もくよう・もくば|人会気雨物林黒白","2|形|人|図|式|成|にんぎょう・ずけい・けいしき・けいせい|気口数書工公完合","3|住|移|定|所|宅|いじゅう・ていじゅう・じゅうしょ・じゅうたく|動転行食員期場自","1|女|少|男|子|王|しょうじょ・だんじょ・じょし・じょおう|年数天国玉電原様","2|地|土|各|図|球|とち・かくち・ちず・ちきゅう|曜木足自国駅合野","3|進|前|直|路|歩|ぜんしん・ちょくしん・しんろ・しんぽ|回半後日角接道散","1|町|下|港|内|長|したまち・みなとまち・ちょうない・ちょうちょう|水車山手家村駅市","2|大|広|最|会|豆|こうだい・さいだい・たいかい・だいず|場告小新高近後初","3|負|勝|抱|担|荷|しょうぶ・ほうふ・ふたん・ふか|利者手分重積出入","1|小|大|中|鳥|屋|だいしょう・ちゅうしょう・ことり・こや|会人雨空心央学本","2|西|東|関|洋|日|とうざい・かんさい・せいよう・にしび|北南京口心係太毎","3|代|時|交|表|金|じだい・こうたい・だいひょう・だいきん|間計期通換流発料","1|回|今|前|転|答|こんかい・ぜんかい・かいてん・かいとう|日年月週半後運正","2|組|番|紅|合|織|ばんぐみ・あかぐみ・くみあい・そしき|号地犬白茶葉集結","2|荷|出|入|物|台|しゅっか・にゅうか・にもつ・にだい|口場学国社動生屋","1|図|地|合|書|工|ちず・あいず・としょ・ずこう|下面球元計同体人","2|力|電|全|量|士|でんりょく・ぜんりょく・りきりょう・りきし|車気話池国校員体","3|速|急|時|報|度|きゅうそく・じそく・そくほう・そくど|行用須間計代情角","1|田|水|油|園|畑|すいでん・ゆでん・でんえん・たはた|力道平泳絵公茶麦","2|顔|笑|横|色|面|えがお・よこがお・かおいろ・がんめん|声道断長茶景地表","3|乗|試|同|車|客|しじょう・どうじょう・じょうしゃ・じょうきゃく|験食合級時電観旅","1|学|入|見|校|年|にゅうがく・けんがく・がっこう・がくねん|口場門社物本方事","1|食|夕|朝|事|品|ゆうしょく・ちょうしょく・しょくじ・しょくひん|方顔空日仕市作商","3|局|結|対|面|番|けっきょく・たいきょく・きょくめん・きょくばん|果合論象応話表順","1|間|人|昼|食|近|にんげん・ひるま・かんしょく・まぢか|気形数口前夜米外","2|雪|初|大|国|道|はつゆき・おおゆき・ゆきぐに・ゆきみち|日春夏耳会雨人空","2|温|気|常|度|泉|きおん・じょうおん・おんど・おんせん|分球力識連時角源","1|天|雨|晴|気|才|うてん・せいてん・てんき・てんさい|具雲音水空電人元","2|角|直|三|度|材|ちょっかく・さんかく・かくど・かくざい|進接前月日温毎木","3|号|信|記|外|令|しんごう・きごう・ごうがい・ごうれい|用頼念録事者海命","1|元|地|足|気|日|じもと・あしもと・げんき・がんじつ|図面球下音首先天","2|心|安|関|配|得|あんしん・かんしん・しんぱい・こころえ|全定静係節西分取","3|事|返|行|情|態|へんじ・ぎょうじ・じじょう・じたい|信品答動列間感状","1|山|火|雪|道|林|かざん・ゆきやま・やまみち・さんりん|力星口国空雲竹鉄","2|分|気|半|数|解|きぶん・はんぶん・ぶんすう・ぶんかい|温球力日年月人正","3|守|留|厳|備|衛|るす・げんしゅ・しゅび・しゅえい|学意重格冬準設防","1|目|注|科|玉|次|ちゅうもく・かもく・めだま・もくじ|文意水入学親年白","2|声|音|歌|優|援|おんせい・うたごえ・せいゆう・せいえん|楽色読手詞曲女応","3|習|予|復|慣|得|よしゅう・ふくしゅう・しゅうかん・しゅうとく|算約定活帰旧納所","1|字|漢|数|引|体|かんじ・すうじ・じびき・じたい|語文方学気式全立","3|黒|暗|漆|字|帯|あんこく・しっこく・くろじ・くろおび|算記雲器漢数地包","3|身|出|変|長|分|しゅっしん・へんしん・しんちょう・みぶん|口発場化更形校半","1|前|名|午|後|半|なまえ・ごぜん・ぜんご・ぜんはん|人所物作字門先手","2|読|音|愛|書|者|おんどく・あいどく・どくしょ・どくしゃ|楽声色情用好図記","3|対|絶|反|象|話|ぜったい・はんたい・たいしょう・たいわ|景好頂応省射現電","2|肉|牛|豚|屋|食|ぎゅうにく・ぶたにく・にくや・にくしょく|乳車汁夕本花昼和","2|引|強|吸|力|用|ごういん・きゅういん・いんりょく・いんよう|風調化気収入電使","3|育|教|飼|児|成|きょういく・しいく・いくじ・いくせい|室師科材料幼完合","1|室|教|和|内|温|きょうしつ・わしつ・しつない・しつおん|科育会食服風国気","2|交|親|社|通|換|しんこう・しゃこう・こうつう・こうかん|子友切指長員会流","3|化|変|文|石|粧|へんか・ぶんか・かせき・けしょう|身更形字章庫宝岩","1|日|休|曜|記|光|きゅうじつ・ようび・にっき・にっこう|校業止息暗電手月","2|長|校|成|所|期|こうちょう・せいちょう・ちょうしょ・ちょうき|庭内外功績人場学","3|感|予|実|想|謝|よかん・じっかん・かんそう・かんしゃ|定約算験家力空月","1|人|大|名|参|気|おとな・めいじん・にんじん・にんき|会雨学空前所物作","2|門|正|校|前|松|せいもん・こうもん・もんぜん・かどまつ|月午面式長庭内外","3|急|特|緊|行|須|とっきゅう・きんきゅう・きゅうこう・きゅうす|別長産性張密旅必","1|道|水|歩|具|路|すいどう・ほどう・どうぐ・どうろ|泳平玉田行数文車","2|近|最|付|所|道|さいきん・ふきん・きんじょ・ちかみち|大高新初録属場水","3|業|卒|職|務|績|そつぎょう・しょくぎょう・ぎょうむ・ぎょうせき|員場人種事公成実","1|下|地|天|車|校|ちか・てんか・げしゃ・げこう|図上面球気才空電","2|台|舞|屋|所|風|ぶたい・やたい・だいどころ・たいふう|曲上根内外場住春","3|決|解|対|心|算|かいけつ・たいけつ・けっしん・けっさん|答説散象応話中暗","1|歌|校|短|声|手|こうか・たんか・うたごえ・かしゅ|長庭内外文気所期","2|友|親|学|人|達|しんゆう・がくゆう・ゆうじん・ともだち|子切指校年生名上","3|港|空|開|町|湾|くうこう・かいこう・みなとまち・こうわん|気白手始店発下海","1|場|工|広|所|面|こうじょう・ひろば・ばしょ・ばめん|事業具学間大住地","2|通|交|普|学|信|こうつう・ふつう・つうがく・つうしん|換流番及入見自発","3|指|薬|中|定|導|くすりゆび・なかゆび・してい・しどう|局品草心央学安主","1|川|小|谷|上|岸|おがわ・たにがわ・かわかみ・かわぎし|石鳥屋雨間学海地","2|線|直|曲|路|香|ちょくせん・きょくせん・せんろ・せんこう|角接前名目芸道水","3|主|地|家|食|語|じぬし・やぬし・しゅしょく・しゅご|面下球族庭賃昼英","1|生|学|一|活|物|がくせい・いっしょう・せいかつ・せいぶつ|校年力者番人回日","2|竹|青|若|林|馬|あおだけ・わかたけ・ちくりん・たけうま|空年春葉者草手白","3|終|最|始|点|了|さいしゅう・しじゅう・しゅうてん・しゅうりょう|近高大初発業満完","1|年|来|少|上|中|らいねん・しょうねん・としうえ・ねんじゅう|月週日春女数客水","2|岩|溶|砂|石|場|ようがん・さがん・がんせき・いわば|液解糖浜漠宝広工","3|表|発|代|情|紙|はっぴょう・だいひょう・ひょうじょう・ひょうし|電見売金用理愛手","1|気|天|元|分|温|てんき・げんき・きぶん・きおん|空文国才日年手金","2|首|足|手|都|輪|あしくび・てくび・しゅと・くびわ|元音跡先紙袋品車","3|送|輸|回|迎|料|ゆそう・かいそう・そうげい・そうりょう|出入収答転数歓材","1|計|時|合|画|算|とけい・ごうけい・けいかく・けいさん|間代期同図体予暗","1|粉|米|花|雪|末|こめこ・かふん・こなゆき・ふんまつ|国粒作屋火見束園","2|義|正|講|務|理|せいぎ・こうぎ・ぎむ・ぎり|月面直午師座習演","3|功|成|年|績|労|せいこう・ねんこう・こうせき・こうろう|長立果人代間末金","3|側|外|片|面|近|そとがわ・かたがわ・そくめん・そっきん|国出食見手方道足","1|材|人|食|料|木|じんざい・しょくざい・ざいりょう・ざいもく|気口生形品事器堂","1|防|予|消|水|音|よぼう・しょうぼう・ぼうすい・ぼうおん|定算習約火化費去","3|証|保|検|明|書|ほしょう・けんしょう・しょうめい・しょうしょ|育温安険査討索出","2|影|人|面|響|絵|ひとかげ・おもかげ・えいきょう・かげえ|気口生形積会談接","2|念|記|残|願|頭|きねん・ざんねん・ねんがん・ねんとう|事録者号業高暑雪","1|圧|気|水|力|縮|きあつ・すいあつ・あつりょく・あっしゅく|分温体象田車泳道","3|借|貸|拝|家|用|たいしゃく・はいしゃく・しゃくや・しゃくよう|与出見読礼受観活","1|現|表|出|在|実|ひょうげん・しゅつげん・げんざい・げんじつ|面紙情示口発場席","1|額|金|半|面|縁|きんがく・はんがく・がくめん・がくぶち|魚色庫属分年日島","2|環|循|一|境|状|じゅんかん・いっかん・かんきょう・かんじょう|生回日部人年度番","3|針|方|秒|金|路|ほうしん・びょうしん・はりがね・しんろ|向法角言速面式位","3|論|結|議|文|理|けつろん・ぎろん・ろんぶん・ろんり|果局婚合題事会長","1|陸|内|着|地|上|ないりく・ちゃくりく・りくち・りくじょう|部容科側物席色手","2|状|現|賞|態|況|げんじょう・しょうじょう・じょうたい・じょうきょう|在金場象品味行与","1|給|月|時|食|水|げっきゅう・じきゅう・きゅうしょく・きゅうすい|光末見曜日計間刻","2|象|印|気|徴|牙|いんしょう・きしょう・しょうちょう・ぞうげ|刷紙章字分温力体","3|例|先|実|外|文|せんれい・じつれい・れいがい・れいぶん|生頭週日験力行家","1|加|追|参|工|点|ついか・さんか・かこう・かてん|記伸求考観道大満","2|続|連|接|出|行|れんぞく・せつぞく・ぞくしゅつ・ぞっこう|絡休合想近点着客","2|確|正|的|認|実|せいかく・てきかく・かくにん・かくじつ|月面直午中解常式","3|樹|植|果|木|皮|しょくじゅ・かじゅ・じゅもく・じゅひ|物林民実肉汁糖草","2|型|金|原|紙|番|かながた・げんけい・かたがみ・かたばん|魚庫属色因料作点","1|関|玄|機|係|心|げんかん・きかん・かんけい・かんしん|米人妙械能会体種","2|約|予|節|束|分|よやく・せつやく・やくそく・やくぶん|定算習報目水電句","2|容|内|美|器|積|ないよう・びよう・ようき・ようせき|外側科部術人化点","3|背|猫|上|景|中|ねこぜ・うわぜい・はいけい・せなか|舌下空着達手陸級","2|卵|産|鶏|白|黄|さんらん・けいらん・らんぱく・らんおう|業物地出肉舎純紅","3|液|血|溶|体|晶|けつえき・ようえき・えきたい・えきしょう|圧管色統解岩接質","2|効|有|特|果|率|ゆうこう・とっこう・こうか・こうりつ|名料利無別急色産","1|成|完|達|功|長|かんせい・たっせい・せいこう・せいちょう|全了食走人者筆社","3|準|基|標|備|急|きじゅん・ひょうじゅん・じゅんび・じゅんきゅう|本地金礎識語高的","1|規|新|定|則|模|しんき・じょうぎ・きそく・きぼ|年聞車作休日員期","1|布|毛|配|地|団|もうふ・はいふ・ぬのじ・ふとん|糸皮筆玉達分色線","2|利|有|便|用|益|ゆうり・べんり・りよう・りえき|名料効無乗宜活収","3|舞|乱|演|台|踊|らんぶ・えんぶ・ぶたい・ぶよう|雑用立数技奏出説","2|賞|鑑|受|状|味|かんしょう・じゅしょう・しょうじょう・しょうみ|定識験付信領注講","3|量|分|重|産|販|ぶんりょう・じゅうりょう・りょうさん・りょうはん|野担配解力点大心","1|季|四|雨|節|語|しき・うき・きせつ・きご|角方月国天具音雲","2|視|重|無|野|点|じゅうし・むし・しや・してん|量大心要料理地事","3|句|文|俳|点|集|もんく・はいく・くてん・くしゅう|化字学章優人書法","2|判|評|審|断|子|ひょうばん・しんぱん・はんだん・はんこ|価論点語査議理美","1|産|生|特|地|業|せいさん・とくさん・さんち・さんぎょう|活命徒物別急色技","3|略|省|概|語|図|しょうりゃく・がいりゃく・りゃくご・りゃくず|力庁察要念算説観","2|香|線|芳|水|料|せんこう・ほうこう・こうすい・こうりょう|路分図形名給飲材","2|歴|履|学|史|代|りれき・がくれき・れきし・れきだい|修物問者校生科力","1|選|当|予|手|考|とうせん・よせん・せんしゅ・せんこう|日時番地定算習報","3|脳|頭|大|波|裏|ずのう・だいのう・のうは・のうり|上部金皮学会空切","1|低|高|最|温|下|こうてい・さいてい・ていおん・ていか|校原台速初後近大","2|求|要|追|人|職|ようきゅう・ついきゅう・きゅうじん・きゅうしょく|点素約旨加記伸跡","3|景|背|光|気|観|はいけい・こうけい・けいき・けいかん|中骨後広線年速源","3|格|資|価|式|差|しかく・かかく・かくしき・かくさ|料源金本値質産材","1|底|海|靴|力|辺|かいてい・くつぞこ・そこぢから・ていへん|岸外草洋下川実近","2|導|指|誘|入|線|しどう・ゆうどう・どうにゅう・どうせん|先名定示惑発因致","2|差|時|落|異|額|じさ・らくさ・さい・さがく|間計刻代葉下第語","2|唱|合|独|歌|和|がっしょう・どくしょう・しょうか・しょうわ|格計図同立自身学","3|達|上|発|筆|者|じょうたつ・はったつ・たっぴつ・たっしゃ|下着空手車表見明","1|設|建|施|計|備|けんせつ・しせつ・せっけい・せつび|物築材前工行策主","1|器|楽|食|用|具|がっき・しょっき・きよう・きぐ|曲園団屋事品堂物","3|志|有|意|望|願|ゆうし・いし・しぼう・しがん|名料効無見味外識","3|旗|校|白|手|色|こうき・しろはた・きしゅ・はたいろ|長庭舎内米鳥紙馬","2|腕|右|手|章|力|みぎうで・しゅわん・わんしょう・わんりょく|側折端紙足首品本","1|塩|岩|食|水|味|がんえん・しょくえん・しおみず・しおあじ|石山場屋事品器堂","1|松|門|赤|林|葉|かどまつ・あかまつ・まつばやし・まつば|前番出柱字道色飯","3|給|支|供|料|油|しきゅう・きょうきゅう・きゅうりょう・きゅうゆ|店出配度持物用養","2|評|好|書|価|判|こうひょう・しょひょう・ひょうか・ひょうばん|調意感機店道類面","1|積|面|体|雪|極|めんせき・たいせき・せきせつ・せっきょく|会白談接力育温重","2|連|関|一|絡|休|かんれん・いちれん・れんらく・れんきゅう|係心節東生回日部","3|需|内|特|要|給|ないじゅ・とくじゅ・じゅよう・じゅきゅう|容科側部別急色産","2|潮|満|干|風|時|まんちょう・かんちょう・しおかぜ・しおどき|点足月員物草渉支","3|鋼|鉄|製|板|材|てっこう・せいこう・こうはん・こうざい|道棒分橋品法作造","1|養|栄|休|分|育|えいよう・きゅうよう・ようぶん・よういく|光誉華転日校業息","1|製|木|手|品|造|もくせい・てせい・せいひん・せいぞう|材曜工目紙足首袋","3|帯|地|熱|状|域|ちたい・ねったい・たいじょう・たいいき|図下面球気心湯量","2|質|品|性|問|量|ひんしつ・せいしつ・しつもん・しつりょう|物種名数格能別分","2|認|確|公|識|定|かくにん・こうにん・にんしき・にんてい|実率保信園平開式","1|順|手|筆|番|調|てじゅん・ひつじゅん・じゅんばん・じゅんちょう|紙首品足記者先算","3|銅|青|赤|像|線|せいどう・しゃくどう・どうぞう・どうせん|空年葉春字道飯色","1|映|反|上|画|像|はんえい・じょうえい・えいが・えいぞう|対省復応下達空着","2|測|計|観|定|量|けいそく・かんそく・そくてい・そくりょう|画算器時光客察点","3|眼|肉|近|科|鏡|にくがん・きんがん・がんか・めがね|体食屋声所年道代","3|砂|土|黄|糖|漠|どしゃ・こうさ・さとう・さばく|地曜木台色金身黒","1|灯|電|街|台|油|でんとう・がいとう・とうだい・とうゆ|車話気池路角道頭","2|限|制|無|界|定|せいげん・むげん・げんかい・げんてい|度作服約料理事地","3|誌|日|雑|面|上|にっし・ざっし・しめん・しじょう|本記光曜草音用貨","1|芸|工|陶|人|名|こうげい・とうげい・げいにん・げいめい|事場夫作器業職有","1|賞|入|大|味|品|にゅうしょう・たいしょう・しょうみ・しょうひん|学場口院会切空雨","2|議|会|協|題|事|かいぎ・きょうぎ・ぎだい・ぎじ|社場費員力調同定","3|展|発|進|示|望|はってん・しんてん・てんじ・てんぼう|表明見学歩路指希","1|熱|電|情|気|湯|でんねつ・じょうねつ・ねっき・ねっとう|車話力池報緒景勢","3|縮|短|圧|小|尺|たんしゅく・あっしゅく・しゅくしょう・しゅくしゃく|所期歌編力倒勝着","2|価|定|評|格|値|ていか・ひょうか・かかく・かち|期休日員判論点語","1|機|危|動|械|能|きき・どうき・きかい・きのう|険害急地物作画力","2|格|合|性|好|別|ごうかく・せいかく・かっこう・かくべつ|計唱図同質能差分","1|報|情|予|告|道|じょうほう・よほう・ほうこく・ほうどう|熱景緒勢定算習約","3|奏|演|伴|者|法|えんそう・ばんそう・そうしゃ・そうほう|技劇出説走侶芸目","3|辞|答|祝|書|典|とうじ・しゅくじ・じしょ・じてん|案弁日福電賀古国","1|観|外|景|光|客|がいかん・けいかん・かんこう・かんきゃく|国食出部気色品勝","1|貨|金|銀|物|車|きんか・ぎんか・かもつ・かしゃ|魚額庫属行河紙賞","2|復|回|往|習|元|かいふく・おうふく・ふくしゅう・ふくげん|転答数覧来路年診","3|酸|炭|乳|素|味|たんさん・にゅうさん・さんそ・さんみ|火化鉱歯牛児液風","1|劇|喜|演|場|団|きげき・えんげき・げきじょう・げきだん|色技奏芸説習目歌","3|識|知|常|別|者|ちしき・じょうしき・しきべつ・しきしゃ|恵人事能温時連夏","1|印|目|消|刷|象|めじるし・けしいん・いんさつ・いんしょう|玉薬的標火化費去","2|編|長|短|集|成|ちょうへん・たんぺん・へんしゅう・へんせい|所男女期気縮完調","2|解|理|分|答|決|りかい・ぶんかい・かいとう・かいけつ|由科想論野量担配","3|漁|大|豊|業|船|たいりょう・ほうりょう・ぎょぎょう・ぎょせん|雨会学切富作年満","1|別|区|特|紙|名|くべつ・とくべつ・べっし・べつめい|分間画域急色産技","1|割|分|役|合|引|ぶんかつ・やくわり・わりあい・わりびき|野量担配者所場目","1|良|改|不|好|質|かいりょう・ふりょう・りょうこう・りょうしつ|正札行造安満足明","3|販|通|再|売|路|つうはん・さいはん・はんばい・はんろ|学行信知会生開来","1|卒|高|大|業|園|こうそつ・だいそつ・そつぎょう・そつえん|校原台速会切空雨","2|能|可|才|力|率|かのう・さいのう・のうりょく・のうりつ|否決変視気女知色","3|網|漁|金|戸|目|ぎょもう・かなあみ・あみど・あみめ|業船師港魚庫属色","3|幕|字|閉|内|間|じまく・へいまく・まくうち・まくあい|体数形画鎖案仲時","2|願|出|志|書|望|しゅつがん・しがん・がんしょ・がんぼう|発口席場向士辞失","1|満|不|円|月|点|ふまん・えんまん・まんげつ・まんてん|足便安明形周柱高","1|末|週|年|日|尾|しゅうまつ・ねんまつ・まつじつ・まつび|間刊休代長内始齢","3|骨|背|鉄|格|太|せぼね・てっこつ・こっかく・ほねぶと|中景後広道板棒分","2|静|安|冷|止|脈|あんせい・れいせい・せいし・じょうみゃく|全心定息水房気風","3|領|受|要|収|域|じゅりょう・ようりょう・りょうしゅう・りょういき|験付賞信点素約旨","3|梅|紅|白|雨|林|こうばい・はくばい・つゆ・ばいりん|葉茶花色鳥米馬紙","2|財|家|私|産|布|かざい・しざい・ざいさん・さいふ|族事具庭立服物用","3|納|収|滞|得|豆|しゅうのう・たいのう・なっとく・なっとう|入穫益集在留空支","2|便|郵|船|利|乗|ゆうびん・ふなびん・べんり・びんじょう|送政舶長体内旅員","2|許|免|特|可|容|めんきょ・とっきょ・きょか・きょよう|除税状責別急色産","1|演|公|出|技|奏|こうえん・しゅつえん・えんぎ・えんそう|園平開式口発場席","3|郷|故|帰|土|里|こきょう・ききょう・きょうど・きょうり|事意障本国省路宅","2|過|通|経|去|程|つうか・けいか・かこ・かてい|学行信知済験営路","2|賃|家|運|金|貸|やちん・うんちん・ちんぎん・ちんたい|族事具庭動転営送","3|燃|不|可|料|焼|ふねん・かねん・ねんりょう・ねんしょう|足便安明能決変否","1|菜|野|白|園|食|やさい・はくさい・さいえん・さいしょく|球原山外米紙鳥雪","2|統|伝|系|一|計|でんとう・けいとう・とういつ・とうけい|言記達説列図時譜","1|料|材|無|理|金|ざいりょう・むりょう・りょうり・りょうきん|木質量事人色限線","3|座|星|講|席|標|せいざ・こうざ・ざせき・ざひょう|空雲団図師演習義","1|録|記|付|音|画|きろく・ふろく・ろくおん・ろくが|事号念者近属着加","3|我|自|無|慢|流|じが・むが・がまん・がりゅう|分動然由料理人色","2|性|個|女|格|能|こせい・じょせい・せいかく・せいのう|人別室数子王優神","2|職|就|転|業|場|しゅうしょく・てんしょく・しょくぎょう・しょくば|寝任学航校作居送","1|航|運|出|海|空|うんこう・しゅっこう・こうかい・こうくう|動転河送発入口場","3|綿|木|真|花|糸|もめん・まわた・めんか・めんし|材曜工目実空夏心","1|種|品|各|類|目|ひんしゅ・かくしゅ・しゅるい・しゅもく|物質名数地国自駅","3|境|環|国|界|内|かんきょう・こっきょう・きょうかい・けいだい|状語旗土産立家際","2|著|名|共|者|作|めいちょ・きょうちょ・ちょしゃ・ちょさく|前札物人同通感有","3|素|水|酸|直|材|すいそ・さんそ・すなお・そざい|田泳道車性味化欠","2|断|判|決|面|水|はんだん・けつだん・だんめん・だんすい|定明別子心勝算着","1|夢|初|正|中|想|はつゆめ・まさゆめ・むちゅう・むそう|日夏耳雪月直解面","3|収|回|吸|入|穫|かいしゅう・きゅうしゅう・しゅうにゅう・しゅうかく|転答数覧引水着気","2|構|機|結|造|成|きこう・けっこう・こうぞう・こうせい|会能械体果局婚合","1|達|友|配|人|成|ともだち・はいたつ・たつじん・たっせい|情好愛形分布色線","3|離|距|分|陸|島|きょり・ぶんり・りりく・りとう|量配解類大上半散","1|果|成|結|物|実|せいか・けっか・くだもの・かじつ|長功合局植本食真","2|技|実|競|術|能|じつぎ・きょうぎ・ぎじゅつ・ぎのう|験力行家走争馬泳","2|設|開|新|置|定|かいせつ・しんせつ・せっち・せってい|始店会放年聞車作","3|訳|通|翻|語|文|つうやく・ほんやく・やくご・やくぶん|学信行案意国英和","1|壁|外|土|紙|画|がいへき・つちかべ・かべがみ・へきが|国食出部地木曜台","1|牧|遊|放|場|草|ゆうぼく・ほうぼく・ぼくじょう・ぼくそう|具覧歩泳送出広流","3|輪|指|車|唱|郭|ゆびわ・しゃりん・りんしょう・りんかく|先名定示道庫体内","1|試|入|追|合|験|にゅうし・ついし・しあい・しけん|学場口院加記伸求","2|造|製|構|船|花|せいぞう・こうぞう・ぞうせん・ぞうか|品法作鉄成想図内","3|航|就|欠|路|行|しゅうこう・けっこう・こうろ・こうこう|職学寝任点席場員","1|案|名|提|内|外|めいあん・ていあん・あんない・あんがい|前札物人出供示携","1|結|団|連|果|局|だんけつ・れんけつ・けっか・けっきょく|体長地員絡続休日","3|照|日|対|明|合|にっしょう・たいしょう・しょうめい・しょうごう|本光記曜面象話応","2|備|準|設|品|考|じゅんび・せつび・びひん・びこう|急則拠計定置立営","1|景|夜|風|色|品|やけい・ふうけい・けしき・けいひん|空中道間雨速船車","3|装|衣|服|置|飾|いしょう・ふくそう・そうち・そうしょく|食類料用従地配位","2|延|遅|順|長|期|ちえん・じゅんえん・えんちょう・えんき|刻速番調序位路守","2|輸|運|空|血|出|うんゆ・くうゆ・ゆけつ・ゆしゅつ|動命河航港気白手","1|鏡|眼|手|台|餅|めがね・てかがみ・きょうだい・かがみもち|科球前光紙足首品","3|簡|書|木|単|略|しょかん・もっかん・かんたん・かんりゃく|店道類物曜材工目","2|制|体|強|度|服|たいせい・きょうせい・せいど・せいふく|育温力重風化弱調","3|態|状|生|度|勢|じょうたい・せいたい・たいど・たいせい|況活命徒産物年月","1|節|季|関|分|約|きせつ・かんせつ・せつぶん・せつやく|語刊係心東西門連","2|営|経|運|業|利|けいえい・うんえい・えいぎょう・えいり|済験由過動転河送","2|信|送|受|頼|念|そうしん・じゅしん・しんらい・しんねん|金別料迎験付話賞","3|磁|青|電|石|場|せいじ・でんじ・じしゃく・じば|空年葉春車話気池","2|浴|入|温|室|衣|にゅうよく・おんよく・よくしつ・ゆかた|学場口院水度泉風","1|初|最|年|日|雪|さいしょ・ねんしょ・しょにち・はつゆき|高低近後末間長内","3|類|人|種|似|別|じんるい・しゅるい・るいじ・るいべつ|気口生形目子族名","2|告|予|忠|白|知|よこく・ちゅうこく・こくはく・こくち|算習報約実義心犬","1|窓|車|同|口|際|しゃそう・どうそう・まどぐち・まどぎわ|道輪内体時級意年","3|床|起|温|下|屋|きしょう・おんしょう・ゆかした・とこや|立点源業度泉風室","3|版|出|初|画|権|しゅっぱん・しょはん・はんが・はんけん|口発場席日夏耳雪","2|講|受|開|師|座|じゅこう・かいこう・こうし・こうざ|験付賞信始店会放","1|優|俳|声|勝|先|はいゆう・せいゆう・ゆうしょう・ゆうせん|句人量色楽援明帯","1|団|集|楽|体|地|しゅうだん・がくだん・だんたい・だんち|合中会計器園曲屋","1|愛|親|友|情|犬|しんあい・ゆうあい・あいじょう・あいけん|子切指族人達好交","3|鉱|鉄|採|山|物|てっこう・さいこう・こうざん・こうぶつ|道板棒分用点集取","3|査|調|検|定|証|ちょうさ・けんさ・さてい・さしょう|子味理節討索出品","2|筋|鉄|腹|肉|道|てっきん・ふっきん・きんにく・すじみち|橋板棒分部巻式車","2|席|出|着|順|上|しゅっせき・ちゃくせき・せきじゅん・せきじょう|入口発場地手物陸","3|技|特|球|師|量|とくぎ・きゅうぎ・ぎし・ぎりょう|別急色産場体根速","1|情|友|表|報|熱|ゆうじょう・ひょうじょう・じょうほう・じょうねつ|達好人愛面紙示現","2|適|快|最|当|度|かいてき・さいてき・てきとう・てきど|活晴調感初後近高","2|資|投|物|料|源|とうし・ぶっし・しりょう・しげん|票書入手語理体価","1|宅|自|帰|配|地|じたく・きたく・たくはい・たくち|分動然由国省路郷","3|縁|血|無|側|日|けつえん・むえん・えんがわ・えんにち|液圧管統料理地事","1|説|小|伝|明|得|しょうせつ・でんせつ・せつめい・せっとく|学鳥雨川言統記達","2|検|点|探|査|討|てんけん・たんけん・けんさ・けんとう|数火灯線求索究偵","3|因|原|要|果|数|げんいん・よういん・いんが・いんすう|料作理則素約旨求","2|接|直|面|近|客|ちょくせつ・めんせつ・せっきん・せっきゃく|線前後通積会談白","3|群|大|魚|島|衆|たいぐん・ぎょぐん・ぐんとう・ぐんしゅう|空会学切肉介類屋","1|祖|先|元|父|母|せんぞ・がんそ・そふ・そぼ|生頭週日気年手金","2|標|目|座|本|識|もくひょう・ざひょう・ひょうほん・ひょうしき|印薬的玉席長談右","1|信|自|通|号|用|じしん・つうしん・しんごう・しんよう|分動然由学行路知","3|札|改|名|束|所|かいさつ・なふだ・さつたば・ふだしょ|正良行造前物人作","2|段|値|手|差|落|ねだん・しゅだん・だんさ・だんらく|札紙足首品本前袋","1|芸|手|園|術|能|しゅげい・えんげい・げいじゅつ・げいのう|紙品足首児長内庭","3|鉛|亜|黒|筆|色|あえん・こくえん・えんぴつ・なまりいろ|流種板字豆猫星帯","1|糖|黒|砂|分|度|こくとう・さとう・とうぶん・とうど|板字豆猫山場金地","2|健|保|強|康|全|ほけん・きょうけん・けんこう・けんぜん|育温安険力風火弱","3|率|確|能|直|先|かくりつ・のうりつ・そっちょく・そっせん|認実定保力面動楽","2|管|配|血|理|制|はいかん・けっかん・かんり・かんせい|達布分列液圧色統","3|冷|寒|空|水|房|かんれい・くうれい・れいすい・れいぼう|気風色波港中手白","1|河|銀|運|口|川|ぎんが・うんが・かこう・かせん|行貨色紙動転営送","1|宝|国|家|石|物|こくほう・かほう・ほうせき・たからもの|語旗内外族事具庭"];
(() => {
  const $ = id => document.getElementById(id);
  const t = JSON.parse($('cfg').textContent);
  const challenge = Soli.challenge(t,'kanji',() => ({started:solved || !!guess.value,resume:null}));
  const levels = $('opt'), tray = $('k-tray'), guess = $('guess');
  const coin = document.querySelector('.k-coin'), middle = coin.querySelector('strong');
  const deck = kanjiRows.map(row => {
    const [level,a,top,left,right,bottom,kana,others] = row.split('|');
    return {level:level-1,a,around:[top,left,right,bottom],others,readings:kana.split('・')};
  });
  const books = [0,1,2].map(n=>deck.filter(c=>c.level===n));
  const key = 'solicards-kanji';
  const whole = n => Number.isSafeInteger(n) && n >= 0;
  const known = s => whole(s.level) && s.level < 3 && Array.isArray(s.index) && books.every((book,i)=>whole(s.index[i]) && s.index[i] < book.length) &&
    typeof s.type === 'boolean' && (s.date === undefined || /^\d{4}-\d\d-\d\d$/.test(s.date) && whole(s.seconds));
  Soli.store.register?.(key,known);
  let state = {level:0,index:[0,0,0],type:false};
  try {
    const s = JSON.parse(Soli.store.getItem(key));
    if (s && known(s)) state = s;
  } catch {}
  const save = () => { try { Soli.store.setItem(key,JSON.stringify(state)); } catch {} };
  let card, date, start, hinted, solved;

  function draw(el,c,answer='') {
    el.querySelectorAll('b').forEach((b,i)=>b.textContent=c.around[i]);
    el.querySelector('strong').textContent = answer;
    const [u,l,r,d] = c.around, a = answer || '□';
    el.setAttribute('aria-label',u+a+'、'+l+a+'、'+a+r+'、'+a+d);
  }
  function words(c) {
    return c.around.map((ch,i)=>{
      const word = document.createElement('span'), reading = document.createElement('small');
      reading.textContent = c.readings[i];
      word.append(i<2 ? ch+c.a : c.a+ch,reading);
      return word;
    });
  }
  function note(error='') {
    const hint = hinted ? card.around[0]+'□は「'+card.readings[0]+'」' : '';
    $('k-note').textContent = [error,hint].filter(Boolean).join('　') || '真ん中に入る漢字は？';
  }
  function mode(type) {
    state.type = type;
    tray.hidden = type;
    $('k-form').hidden = !type;
    $('mode').textContent = type ? '候補を見る' : '自分で入力';
    guess.value = '';
    draw(coin,card);
    note();
    save();
  }
  function open(today=false) {
    Soli.round?.();
    EndShow.reset();
    date = today ? Soli.dealDate() : '';
    card = today ? Riddle.daily(deck,date) : books[state.level][state.index[state.level]];
    levels.selectedIndex = card.level;
    $('day').setAttribute('aria-pressed',String(today));
    const book = books[card.level];
    $('k-number').textContent = levels.selectedOptions[0].textContent+'　'+(book.indexOf(card)+1)+' / '+book.length;
    $('k-play').hidden = $('hint').disabled = false;
    $('k-result').hidden = true;
    hinted = solved = false;
    const keys=Riddle.mix([...card.others,card.a],'ja',[3,5]);
    $('mode').hidden=!keys;
    tray.replaceChildren(...(keys || []).map(ch=>{
      const b = document.createElement('button');
      b.textContent = ch;
      b.onclick = () => check(ch,b);
      return b;
    }));
    mode(!keys || state.type);
    start = Date.now();
    const url = new URL(location.href);
    if (date && (!url.searchParams.has('daily') || url.searchParams.has('date') && url.searchParams.get('date')!==date)) {
      url.searchParams.delete('date');
      url.searchParams.set('daily','');
      history.replaceState(history.state,'',url);
    }
    challenge(date);
    if (today && state.date===date) finish(state.seconds,true);
  }
  function check(ch,b) {
    if (solved) return;
    Soli.played();
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      middle.animate([{transform:'scale(.88)'},{transform:'scale(1)'}],180);
    if (ch===card.a) return finish(Math.min(86399,Math.max(1,Math.round((Date.now()-start)/1000))));
    if (b) b.disabled = true;
    if (!b) guess.select();
    const single = /^\p{Script=Han}$/u.test(ch);
    draw(coin,card,single ? ch : '');
    note(single ? 'もう一度' : '漢字一字で入力');
  }
   
  function advance() {
    const i = card.level;
    state.index[i] = (state.index[i]+1)%books[i].length;
    save();
  }
  function finish(seconds,restored=false) {
    solved = true;
    if (!date) advance();
    draw(coin,card,card.a);
    $('k-play').hidden = $('hint').disabled = true;
    $('k-words').replaceChildren(...words(card));
     
    const line = $('k-line').textContent = (seconds?'✓ 正解は':'答えは')+'「'+card.a+'」';
    EndShow.review(t,line,{board:coin,anchor:$('k-play'),panel:$('k-result'),inline:true,plain:true,
      won:!!seconds && !restored,short:true});
    if (date) {
      state.date = date;
      state.seconds = seconds;
      save();
      if (seconds) challenge(date,seconds);
      else Soli.finish('kanji',date);
    }
  }
  $('mode').onclick = () => { mode(!state.type); if (state.type) guess.focus(); };
  $('k-form').onsubmit = e => { e.preventDefault(); check(guess.value.trim().normalize('NFKC')); };
  guess.oninput = () => { draw(coin,card); note(); };
  $('hint').onclick = () => { hinted = true; note(); };
  $('reveal').onclick = () => { Soli.played(true); Soli.round?.(); finish(0); };
  $('day').onclick = () => open(date !== Soli.dealDate());
  levels.onchange = () => { state.level=levels.selectedIndex; open(); };
  $('new').onclick = $('again').onclick = () => {
    if (date ? books[card.level][state.index[card.level]]===card : !solved) advance();
    open();
  };

  const options = $('k-options');
  $('sheet').onclick = () => { options.returnValue=''; options.showModal(); };
  options.onclose = () => { if (options.returnValue==='print') window.print(); };
  addEventListener('beforeprint',()=>{
    const sheet = $('k-print'), book = books[card.level];
    sheet.classList.toggle('large',$('k-large').checked);
    sheet.replaceChildren();
    function page(title) {
      const section = document.createElement('section'), heading = document.createElement('h2');
      heading.textContent = '漢字パズル　'+title;
      section.append(heading);
      sheet.append(section);
      return section;
    }
    let questions;
    const answers = [];
    for (let i=0;i<Number($('k-count').value);i++) {
      if (!(i%6)) questions = page(levels.selectedOptions[0].textContent+'　'+(i/6+1)+'枚目');
      const c = book[(book.indexOf(card)+i)%book.length];
      const q = document.createElement('div'), pic = coin.cloneNode(true);
      draw(pic,c);
      q.append((i+1)+'.',pic);
      questions.append(q);
      const line = document.createElement('div');
      line.append((i+1)+'. '+c.a,...words(c));
      answers.push(line);
    }
    page('答えと読み方').append(...answers);
  });
  open(new URLSearchParams(location.search).has('daily'));
})();
