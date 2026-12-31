 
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
 
var LayoutCards = (() => {
  const rank = c => c >= 104 ? 14 : c % 13 + 1;
  const value = c => ({2:-2,11:10,12:10,13:0,14:-5})[rank(c)] ?? rank(c);
  const both = f => [f(0),f(1)];
  const range = n => Array.from({length:n},(_,i)=>i);
  function shuffle(s,a) {
    for (let i=a.length-1;i>0;i--) {
      s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;
      const j=Math.floor((s.seed/4294967296)*(i+1));
      [a[i],a[j]]=[a[j],a[i]];
    }
    return a;
  }
  function start(o={},previous,seed=Math.floor(Math.random()*4294967296)) {
    const golf=o.size!=null, n=o.size, packs=n>=8?2:1;
    const s={o,golf,seed,turn:previous ? golf ? 1-previous.first : previous.result.winner : 0,
      totals:previous?.totals.slice()||[0,0],history:previous?.history.slice()||[],phase:'draw',turns:0,pile:[],held:null};
    s.first=s.turn;
    s.stock=shuffle(s,range(packs*52).concat(o.jokers?range(packs*2).map(i=>104+i):[]));
    s.grid=both(p=>s.stock.splice(- (golf?n:10-s.totals[p])));
    s.up=s.grid.map(a=>a.map(()=>false));
    if (golf) {
      s.pile.push(s.stock.pop());
      s.phase='open';
      s.up[1][0]=s.up[1][1]=true;
      if (n===9) s.up[1][2]=true;
      if (o.local) s.up[1].fill(false);
      s.turn=0;
    }
    return s;
  }
   
  function column(cards,pairs) {
    const nums=cards.map(rank);
    if (nums.every(x=>x===nums[0])) return 0;
    if (pairs && cards.length===3) for (let i=0;i<3;i++)
      if (nums[(i+1)%3]===nums[(i+2)%3]) return value(cards[i]);
    return cards.reduce((sum,c)=>sum+value(c),0);
  }
  function columns(a,o) {
    const width=o.size===9?3:o.size/2;
    return range(width).map(i=>column(a.filter((_,k)=>k%width===i),o.pairs));
  }
  function finish(s,who) {
    let points,winner,over;
    if (s.golf) {
      points=s.grid.map(a=>columns(a,s.o).reduce((x,y)=>x+y));
      s.up.forEach(a=>a.fill(true));
      over=s.history.length===8;
    } else {
      points=s.up.map(a=>+a.every(Boolean));
      over=s.grid[who].length===1;
    }
    s.history.push(points);
    s.totals=both(p=>s.totals[p]+points[p]);
    const [a,b]=over?s.totals:points;
    winner=s.golf ? a===b?-1:+(a>b) : who;
    s.phase='end';
    s.result={points,winner,over};
  }
  function pass(s) {
    const p=s.turn, filled=s.up[p].every(Boolean);
    s.turns++;
    if (s.last!=null) return finish(s,!s.golf && filled && s.grid[p].length===1 ? p : s.last);
    if (filled) {
      if (!s.o.reply || (!s.golf && s.grid[p].length===1)) return finish(s,p);
      s.last=p;
    }
    if (s.golf && (s.turns>=120 || !s.stock.length && s.pile.length<2)) return finish(s,p);
    if (!s.stock.length) s.stock=shuffle(s,s.pile.splice(0,s.pile.length-1));
    s.turn=1-p;
    s.phase='draw';
  }
  function places(s,c) {
    const p=s.turn, wild=s.o.wild||11;
    return range(s.grid[p].length).filter(i=>s.golf ? s.phase!=='open'||!s.up[p][i] :
      rank(c)===wild ? !s.up[p][i] : rank(c)===i+1 && (!s.up[p][i]||rank(s.grid[p][i])===wild));
  }
   
  const left=(s,p=s.turn)=>(s.o.size===9?3:2)-s.up[p].filter(Boolean).length;
  function legal(s) {
    if (s.result) return [];
    if (s.phase==='draw') return s.pile.length && places(s,s.pile.at(-1)).length ? ['stock','pile'] : ['stock'];
    const a=places(s,s.held);
    if (s.phase==='play' && (s.golf ? !s.taken : !a.length)) a.push('discard');
    return a;
  }
  function play(s,move) {
    if (!legal(s).includes(move)) return false;
    const p=s.turn, up=s.up[p];
    if (s.phase==='open') {
      up[move]=true;
      if (!left(s,p)) {
        if (!p && s.o.local) s.turn=1;
        else { s.turn=s.first; s.phase='draw'; }
      }
    } else if (s.phase==='draw') {
      s.taken=move==='pile';
      s.held=s[move].pop();
      s.phase='play';
    } else {
      if (move!=='discard') {
        [s.grid[p][move],s.held]=[s.held,s.grid[p][move]];
        up[move]=true;
        if (!s.golf && up.includes(false)) return true;
      }
      s.pile.push(s.held);
      s.held=null;
      pass(s);
    }
    return true;
  }
   
  function view(s) {
    return {o:s.o,turn:s.turn,phase:s.phase,last:s.last,held:s.held,taken:s.taken,
      grid:s.grid.map((a,p)=>a.map((c,i)=>s.up[p][i]?c:null)),pile:s.pile.slice(),moves:legal(s)};
  }
  function choose(v,level,rand=Math.random) {
    const {moves,grid,turn,held,pile,o}=v, a=grid[turn], top=pile.at(-1);
    const any=list=>list[Math.floor(rand()*list.length)];
    if (moves.length===1) return moves[0];
    if (v.phase==='open') return moves[0];
    if (!o.size) {
      if (held==null) {
        if (level===1 || level===2 && (a[rank(top)-1]!=null || rand()<.4)) return 'stock';
        return 'pile';
      }
      if (level!==3) return any(moves);
       
      const seen=[...grid.flat(),...pile].filter(c=>c!=null).map(rank);
      const cost=i=>seen.filter(r=>r===i+1).length;
      return moves.reduce((x,y)=>cost(y)<cost(x)?y:x);
    }
    if (level===1 && rand()<.22) return any(moves);
    const c=held??top, width=o.size===9?3:o.size/2;
    function estimate(col) {
      if (!col.includes(null)) return column(col,o.pairs);
      const visible=col.filter(x=>x!=null);
      const match=visible.length===2 && rank(visible[0])===rank(visible[1]);
      return col.reduce((n,x)=>n+(x==null?5:value(x)),0)-(match?o.pairs?2*value(visible[0]):3:0);
    }
    function gain(i) {
      const col=a.filter((_,j)=>j%width===i%width), old=a[i];
      if (level<3) return (old==null?6:value(old))-value(c);
      const after=col.slice();
      after[Math.floor(i/width)]=c;
      return estimate(col)-estimate(after)+(old==null?.45:0);
    }
    const best=a.map((_,i)=>i).reduce((x,y)=>gain(y)>gain(x)?y:x);
    if (held==null) return gain(best)>= (level===3?2:1) ? 'pile':'stock';
    if (!v.taken && gain(best)<=0 && (v.last!=null || rand()>.08)) return 'discard';
    return best;
  }
  return {start,rank,value,columns,legal,play,view,choose,left};
})();
if (typeof module!=='undefined') module.exports=LayoutCards;
 
 
 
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
 
const PackControls = (() => {
  const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
  function rules(OPTS,rules,T) {
    return `<h2>${esc(T.rules)}</h2>${OPTS.map((o) => (o.values ? `<label class="opt"><span>${esc(o.label)}${o.note ? `<small>${esc(o.note)}</small>` : ''}</span><select data-o="${o.id}">${o.values.map((v, i) => `<option value="${v}"${String(rules[o.id]) === String(v) ? ' selected' : ''}>${esc(o.names?.[i] ?? v)}</option>`).join('')}</select></label>` : `<label class="opt"><input type="checkbox" data-o="${o.id}"${rules[o.id] ? ' checked' : ''}> <span>${esc(o.label)}${o.note ? `<small>${esc(o.note)}</small>` : ''}</span></label>`)).join('')}<p class="note">${esc(T.rulesNote)}</p><button type="button" class="done">${esc(T.done)}</button>`;
  }
  function swatches(T) {
    return Object.entries({ table: ['green', 'blue', 'wine', 'night'], back: ['red', 'blue', 'green', 'black'], cards: ['classic', 'holdem', 'four', 'big', 'old'] }).map(([k, v]) => `<div data-row="${k}">${v.map((x) => `<button type="button" class="sw sw-${k}" data-k="${k}" data-v="${x}" aria-label="${T.styles[k]} · ${T.styles[x]}"></button>`).join('')}</div>`).join('');
  }
  return {rules,swatches};
})();
(() => {
  const $=id=>document.getElementById(id);
  const cfg=JSON.parse($('cfg').textContent), T=cfg.t, L=LayoutCards;
  const board=$('board'), panel=$('rulesBox'), view=deckView(cfg);
  const base='solicards-'+cfg.game+'-'+Soli.edition;
  const query=new URLSearchParams(location.search);
  const day=$('day') && query.has('daily') ? Soli.dealDate() : '';
  const friend=!day && query.has('friend');
  const key=base+(day?'-daily':friend?'-friend':'');
  function read(k,d) { try { return JSON.parse(Soli.store.getItem(k))??d; } catch { return d; } }
  function write(k,v) { try { Soli.store.setItem(k,JSON.stringify(v)); } catch {} }
  const defaults=Object.fromEntries(cfg.options.map(o=>[o.id,o.def]));
  const rules={...defaults,...read(base+'-rules',{}),...friend && {local:true}};
  const look={table:'green',back:'red',cards:'classic',...read('solicards-look',{})};
  const seats=EndShow.seats(T,base+'-names',read,write,render,()=>s.o.local?['Player 1','Player 2']:['You','Opponent']);
  const ranks=['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
  const quiet=matchMedia('(prefers-reduced-motion: reduce)');
  let s=read(key), timer, level=read(base+'-level',2);
  Soli.round?.(s?.turns || s?.held!=null);
  const mine=()=>!s.result && (!s.turn || s.o.local);
  const title=c=>c>=104?'Joker':view.label(c%13,Math.floor(c%52/13));
  const position=i=>s.golf?'Card '+(i+1):'Spot '+ranks[i];
  board.innerHTML='<section id="far"></section><div id="centerCards"></div><section id="near"></section><div id="actions"><p id="message" role="status"></p></div>';
  function slot(parent,c,move,label,caption,enabled) {
    const b=document.createElement('button');
    b.type='button';
    b.className='layoutCard';
    b.disabled=!enabled;
    b.dataset.move=move;
    b.setAttribute('aria-label',label+(c!=null?' · '+title(c):''));
    const card=document.createElement('span');
    const r=c%13, suit=Math.floor(c%52/13);
    card.className=c===undefined?'slot':c===null?'card':'card up'+(c>=104?' joker':(suit%2?' red':'')+(r>9?' pic':''));
    if (c===null) card.innerHTML='<i class="back"></i>';
    else if (c!=null) {
      card.innerHTML='<i class="face" style="--s:'+suit+';--r:'+r+'">'+(c>=104?'':'<b></b><u></u><em></em>')+'</i>';
      if (c<104) view.face(card,ranks[r],view.symbols[suit]);
    }
    b.append(card);
    if (caption) {
      const small=document.createElement('small');
      small.textContent=caption;
      b.append(small);
    }
    b.onclick=()=>moveCard(move);
    parent.append(b);
  }
  function instructions(moves) {
    const prefix=s.o.local ? T.names[s.turn]+' · ' : '';
    if (!mine()) return T.names[1]+(s.phase==='draw'?' is drawing':' is playing');
    if (s.phase==='open') return prefix+'Turn up '+(L.left(s)===1?'one more card':(L.left(s)===3?'three':'two')+(s.up[s.turn].some(Boolean)?' more':'')+' cards');
    if (s.phase==='draw') return prefix+(s.last!=null?'Last turn. ':'')+(moves.length===1?'Draw from the deck':'Draw or take the discard');
    if (s.golf) return prefix+(s.taken?'Tap a card to replace it':'Replace a card or tap Discard');
    return prefix+(moves[0]==='discard'?'Tap Discard to end your turn':moves.length===1?'Tap spot '+ranks[moves[0]]:'Put the wild card in any open spot');
  }
  function render() {
    board.dataset.turn=s.result?'end':mine()?'me':'opponent';
    seats.apply(2);
    const moves=L.legal(s), active=mine()?moves:[];
    const cols=s.golf?(s.o.size===9?3:s.o.size/2):5;
    const rows=s.o.size===9?3:2;
    const flat=innerWidth>760 || innerHeight<480 && innerWidth>620;
    const horizontal=flat?(board.clientWidth-48-16*cols)/(2*cols+2):(board.clientWidth-20)/cols;
    const available=innerHeight-(flat?(innerHeight<=500?205:325):s.golf?319:378);
    const vertical=available/(1.454*(flat?rows:2*rows+1));
    const w=Math.floor(Math.min(flat?112:78,horizontal,Math.max(rows===3?36:40,vertical)));
    board.classList.toggle('nines',rows===3);
    board.style.setProperty('--cw',w+'px');
    board.style.setProperty('--colsCount',cols);
    board.classList.toggle('across',flat);
    board.classList.toggle('numbered',!s.golf);
    view.layout(w,w<60);
    if (s.golf && innerHeight < 480 && w < 80 && !view.national()) board.classList.add('jumbo');
    const focus=document.activeElement?.dataset.move;
    for (const p of [1,0]) {
      const side=$(p?'far':'near');
      const heading=document.createElement('strong'), grid=document.createElement('div');
      heading.textContent=T.names[p]+(s.golf?' · '+s.totals[p]:' · '+s.up[p].filter(Boolean).length+'/'+s.grid[p].length);
      side.classList.toggle('playing',!s.result && p===s.turn);
      grid.className='layoutGrid';
      side.replaceChildren(heading,grid);
      s.grid[p].forEach((c,i)=>slot(grid,s.up[p][i]?c:null,i,position(i),s.golf?'':ranks[i],p===s.turn && active.includes(i)));
    }
    const mid=$('centerCards'), discard=moves.includes('discard');
    mid.replaceChildren();
    slot(mid,null,'stock','Draw','Deck '+s.stock.length,active.includes('stock'));
    if (s.held!=null) slot(mid,s.held,'held','Drawn card',T.names[s.turn],false);
    slot(mid,s.pile.at(-1),discard?'discard':'pile',discard?'Discard':'Top discard',discard?'Discard':'Pile',active.includes(discard?'discard':'pile'));
    $('opt').hidden=!!s.o.local;
    $('hint').disabled=!mine();
    $('scoreline').textContent=s.golf?'Hole '+Math.min(9,s.history.length+ +!s.result)+' of 9 · Low score wins':'Hand '+(s.history.length+ +!s.result)+' · '+(s.o.wild===13?'Kings':'Jacks')+' are wild';
    if (s.result) return finish();
    $('message').textContent=instructions(moves);
    if (focus && Soli.keyboard) board.querySelector('button:enabled[data-move="'+focus+'"]')?.focus({preventScroll:true});
  }
  function next() {
    clearTimeout(timer);
    write(key,s);
    render();
    if (!mine() && !s.result) timer=Computer.schedule(()=>moveCard(L.choose(L.view(s),level)),quiet.matches?75:850,s.phase==='play');
  }
  function moveCard(m) {
    const p=s.turn;
    if (!L.play(s,m)) return;
    if (day && s.result?.over) Soli.finish(cfg.game,day);
    if (!p || s.o.local) Soli.played();
    next();
    const card=typeof m==='number' ? $(p?'far':'near').querySelector('[data-move="'+m+'"]') : board.querySelector('[data-move=held]');
    card?.classList.add('justPlaced');
  }
  function deal(fresh) {
    Soli.round?.();
    EndShow.reset();
    Computer.reset();
    $('end').hidden=true;
    board.closest('.desk').inert=false;
    const prior=fresh?undefined:s;
     
    s=L.start(prior?.o || (day?defaults:rules),prior,day?Soli.dayIndex(day,1000000)+1+1000000*(prior?.history.length||0):undefined);
    s.day=day;
    next();
  }
  function finish() {
    const {over,winner,points}=s.result;
    const names=T.names, win=winner===0 && !s.o.local;
    const why=s.golf?names.map((name,p)=>name+' '+points[p]).join(' · '):
      points.every(Boolean)?'Both players filled their spots':names[winner]+' filled every spot';
    $('endh').textContent=over ? winner<0?'Tie game':win?'You win':names[winner]+' wins' :
      s.golf?'Hole '+s.history.length:'Hand '+s.history.length;
    const line=(label,a)=>'<tr><th>'+label+'</th>'+a.map(x=>'<td>'+x+'</td>').join('')+'</tr>';
    const recap=s.golf?s.history.map((a,i)=>line(i+1,a)).join('')+line('Total',s.totals):line('Hands won',s.totals)+(over?'':line('Next deal',s.totals.map(n=>10-n)));
    $('endb').innerHTML='<p>'+why+'</p><table><thead>'+line(s.golf?'Hole':'',names)+'</thead><tbody>'+recap+'</tbody></table>';
    $('endgo').textContent=over?T.again:s.golf?'Next hole':'Next hand';
    $('endgo').onclick=()=>deal(over);
    EndShow.present(T.ending,why,win,false,{cards:true,short:!over});
  }
  $('hint').onclick=()=>{
    board.querySelector('.suggest')?.classList.remove('suggest');
    const m=L.choose(L.view(s),3);
    const b=board.querySelector('button:enabled[data-move="'+m+'"]');
    b.classList.add('suggest');
    Soli.hintFocus(b);
  };
  $('opt').value=String(level);
  $('opt').onchange=e=>write(base+'-level',level=Number(e.target.value));
  $('rules').onclick=()=>{
    panel.innerHTML=PackControls.rules(cfg.options,rules,T);
    if (friend) panel.querySelector('[data-o=local]').disabled=true;
    seats.edit(panel,2);
    panel.showModal();
  };
  panel.onchange=({target:b})=>{
    if (!b.dataset.o) return;
    rules[b.dataset.o]=b.type==='checkbox'?b.checked:+b.value;
    write(base+'-rules',friend?{...rules,local:read(base+'-rules',{}).local||false}:rules);
  };
  panel.onclick=e=>{ if (e.target===panel || e.target.closest('.done')) panel.close(); };
  const sty=$('sty'), paint=()=>{ for (const k in look) document.documentElement.dataset[k]=look[k]; };
  sty.innerHTML=PackControls.swatches(T);
  sty.onclick=e=>{
    const b=e.target.closest('button');
    if (!b) { if (e.target===sty) sty.close(); return; }
    look[b.dataset.k]=b.dataset.v;
    write('solicards-look',look);
    paint(); render();
  };
  $('style').onclick=()=>sty.showModal();
  $('new').onclick=()=>s.result?.over || !s.turns && !s.history.length && s.held==null ? deal(true):Soli.confirmNew(T,()=>deal(true));
  if ($('day')) {
    const toggle=()=>{ location.search=day?'':'?daily'; };
    $('day').onclick=()=>{ location.search=day===Soli.dealDate()?'':'?daily'; };
    $('day').setAttribute('aria-pressed',String(!!day));
    if (day) {
      const regular=read(base);
      $('new').onclick=toggle;
      $('new').textContent='Regular game';
      Soli.challenge(T,null,()=>({resume:regular && !regular.result?.over && (regular.turns || regular.held!=null || regular.up[0].some(Boolean))?toggle:null}))(day);
    }
  }
  if ($('printSheet')) $('printSheet').onclick=()=>window.print();
  paint(); view.dress();
  addEventListener('resize',render);
  if (s?.grid && s.day===day) next(); else deal(true);
})();
