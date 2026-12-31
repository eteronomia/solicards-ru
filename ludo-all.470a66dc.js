 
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
 
 
var Ludo=(()=>{
  const cross={q:10,start:1,lane:40,end:43,slots:true,exposed:true,fixed:true};
  const race={q:13,start:2,lane:51,end:56,exposed:true};
  const games={
    pt:{q:13,start:2,lane:51,end:56,one:true,bounce:true,towers:true},
    tr:{q:13,start:2,lane:51,end:56},
    en:{q:13,start:2,lane:51,end:56,blocks:true},
    de:{q:10,start:1,lane:40,end:43,slots:true,german:true},
    pl:{q:10,start:1,lane:40,end:43,slots:true},
    es:{q:17,start:5,lane:64,end:71,parchis:true},
    bg:{...race,stars:true,protectedPairs:true,third:true},
    nl:{...cross,bounce:true},
    sv:{...cross,fixed:false,slots:false,end:44,one:true,doubleExit:true,bounce:true},
    da:{...race,globes:true,three:true,bounce:true},
    no:{...race,globes:true,three:true,wall:true},
    hi:{...race,stars:true,third:true,reward:true},
    cs:{...cross,fixed:false,three:true},
    ro:{...race,twoRolls:true},
    lv:{...cross,one:true,repeatOne:true,wall:true,bounce:true},
    ru:{...cross,reverse:true,noRepeat:true},
    uk:{...cross,three:true,exitOne:true},
    el:{...cross,wall:true},
    he:{...cross,bounce:true,emptyExit:true,low:true}
  };
  const game=lang=>({sr:'cs',sk:'cs',fi:'sv',it:'de',sl:'de',hr:'de','pt-PT':'pt',hu:'pl',vi:'pt',fr:'tr',id:'tr',ar:'tr',bn:'tr',ms:'tr',fil:'tr',fa:'tr',ur:'en',ne:'en',te:'en',sw:'en',ta:'en',mr:'en',ml:'en',kn:'en',gu:'en',pa:'en'})[lang]||lang;
  const compatible=(current,saved)=>current===saved || current==='en' && saved==='tr' || current==='de' && saved==='pl';
  const seatOrder=(game,n)=>n===2?[0,2]:(games[game].reverse?[0,3,2,1]:[0,1,2,3]).slice(0,n);
  function start({game='pt',players=4,second=false,forced=false}={},die=()=>1+Math.floor(Math.random()*6)) {
    if(!games[game]) throw Error('Unknown Ludo board '+game);
    const b=Array(players*4).fill(-1), seats=seatOrder(game,players);
    if(games[game].german) for(let i=0;i<b.length;i+=4) b[i]=0;
    let pool=seats.map((_,p)=>p);
    while(pool.length>1) {
      const rolls=pool.map(()=>die()), top=games[game].low?Math.min(...rolls):Math.max(...rolls);
      pool=pool.filter((_,i)=>rolls[i]===top);
    }
    return {game,...games[game],players,second,forced,b,seats,p:pool[0],rank:[],six:0,tries:0,d:0,bonus:0,last:-1,over:false};
  }
  const owner=i=>i>>2;
  const square=(s,p,d)=>d<s.lane ? (s.q*s.seats[p]+s.start+d)%(4*s.q) : 100+10*p+d-s.lane;
  const star=(s,x)=>x<100 && (s.globes ? x%13===0 || x%13===7 : s.stars && x%13===10);
  const safe=(s,x)=>x>=100 || (s.stars || s.globes) && (x%13===2 || x%13===10) ||
    !s.exposed && !s.german && !s.blocks && x%s.q===s.start || s.parchis && (x%17===0 || x%17===12);
  const penalty=s=>(s.parchis || s.blocks || s.third) && s.six===3;
  const home=(s,d)=>d>=(s.slots?s.lane:s.end);
  const note=(s,m)=>m?.to<0 && s.globes?'back':m?.take.length?'hit':m && home(s,m.to)?'finish':'';
   
  const code=(list,m)=>list.filter(x=>x.i===m.i).length>1?[m.i,m.take[0]]:m.i;
  function count(s,p) {
    let n=0;
    for(let i=p*4;i<p*4+4;i++) if(home(s,s.b[i])) n++;
    return n;
  }
  function roll(s,die=()=>1+Math.floor(Math.random()*6)) {
    if(s.over || s.d || s.bonus) return;
    s.d=die();
    if(s.d===6) s.six++;
    s.penalty=-1;
    if(s.parchis && s.six===3 && s.last>=0 && s.b[s.last]<s.lane) {
      s.penalty=s.last; s.b[s.last]=-1;
    }
  }
   
  function waiting(s,pawns) {
    if(s.exposed && !s.three) return false;
    if(s.globes) return pawns.includes(-1) && pawns.every(a=>a<0 || a===s.end);
    if(!s.slots || !pawns.includes(-1) || pawns.some(a=>a>=0 && a<s.lane)) return false;
    return s.fixed || !(s.german || s.three) || pawns.every(a=>a<0 || a===s.end || pawns.includes(a+1));
  }
  function legal(s) {
    const {b,p,parchis,bonus,d}=s;
    if(s.over || !d || penalty(s)) return [];
    const at=[], moves=[], yard=[], begin=p*4, stop=begin+4;
    for(let i=0;i<b.length;i++) {
      if(b[i]<0) { if(i>=begin && i<stop) yard.push(i); continue; }
      if(b[i]===s.end && !s.slots) continue;
      const x=square(s,owner(i),b[i]);
      (at[x]?? (at[x] =[])).push(i);
    }
    const step=bonus || (parchis && d===6 && !yard.length ? 7 : d);
    const barrier=x=>x<68 && x%17===5 && at[x]?.length===2 && at[x].every(i=>b[i]===0);
    const stuck=waiting(s,b.slice(begin,stop));
    for(let i=begin;i<stop;i++) {
      const a=b[i];
      if(a<0) {
        if(bonus || (parchis ? d!==5 : s.exitOne ? d!==1 : d!==6 && !(s.one && d===1))) continue;
      } else if(stuck || a===s.end || s.fixed && a>=s.lane) continue;
      let to=a<0?0:a+step;
      if(s.doubleExit && a>=0) {
        const ahead=t=>t>a && t<=to && t<s.end;
        const behind=t=>to>s.end && t<a && t>=2*s.end-to;
        if(b.slice(begin,stop).some(t=>ahead(t) || behind(t))) continue;
      }
      if(s.globes && star(s,square(s,p,to))) {
         
        to=to===50?s.end:to+(to%13===5?6:7);
      }
      if(to>s.end && s.bounce) to=2*s.end-to;
      if(to>s.end) continue;
      if(s.wall) {
        let blocked=false;
        for(let k=a+1;k<=to && k<s.lane;k++) {
          const stack=at[square(s,p,k)];
          if(stack?.length>=2 && owner(stack[0])!==p && !(s.globes && k===0)) { blocked=true; break; }
        }
        if(blocked) continue;
      }
      const x=square(s,p,to), group=at[x]||[], friends=group.filter(j=>owner(j)===p), enemies=group.filter(j=>owner(j)!==p);
      const add=(take=[],pair=-1,open=false)=>moves.push({i,to,take,pair,open});
      if(to===s.end && !s.slots && !parchis) { add([],-1,!!s.towers && at[square(s,p,a)].length===2); continue; }
      if(parchis) {
        if(a<0) {
          if(yard.length===4) add(enemies,yard.find(j=>j!==i));
          else if(group.length<2) add();
          else for(const j of enemies) add([j]);
          continue;
        }
        let blocked=false;
        for(let k=a+1;k<=to && k<s.lane;k++) if(barrier(square(s,p,k))) { blocked=true; break; }
        if(!blocked && group.length<2) add(safe(s,x)?[]:enemies,-1,a===0 && barrier(square(s,p,0)));
      } else if(s.stars) {
        if(safe(s,x)) add();
        else if(s.protectedPairs) add(enemies.filter(j=>!enemies.some(k=>k!==j && owner(k)===owner(j))));
        else add(enemies);
      } else if(s.globes) {
        const protectedHere=x%13===10 || x%13===2 && enemies.some(j=>b[j]===0);
        if(to!==0 && (enemies.length>=2 || enemies.length && protectedHere)) moves.push({i,to:-1,take:[],pair:-1,open:false});
        else add(enemies);
      } else if(s.wall && to<s.lane) {
        add(enemies);
      } else if(s.doubleExit && a<0 && d===6) {
        if(!friends.length && yard.length>=2) add(enemies,yard.find(j=>j!==i));
      } else if(s.emptyExit && a<0 && group.length) {
        continue;
      } else if(s.blocks) {
        if(enemies.length>=2) moves.push({i,to:-1,take:[],pair:-1,open:false});
        else if(friends.length<2) add(enemies);
      } else if(s.towers) {
        const mate=at[square(s,p,a)]?.find(j=>j!==i && owner(j)===p);
        if(enemies.length===2 && mate!=null && !safe(s,x)) add(enemies,mate,true);
        else if(group.length<2 && (!enemies.length || !safe(s,x))) add(enemies,-1,mate!=null);
      } else if(!friends.length || s.doubleExit && to===a) add(safe(s,x)?[]:enemies);  
    }
    if(s.german && yard.length) {
      if(d===6 && moves.some(m=>b[m.i]<0)) return moves.filter(m=>b[m.i]<0);
      if(moves.some(m=>b[m.i]===0)) return moves.filter(m=>b[m.i]===0);
    }
    if(parchis && !bonus) {
      if(d===5 && (yard.length===4 || s.forced) && moves.some(m=>b[m.i]<0)) return moves.filter(m=>b[m.i]<0);
      if(d===6 && moves.some(m=>m.open)) return moves.filter(m=>m.open);
    }
    return s.towers && moves.some(m=>m.open) ? moves.filter(m=>m.open) : moves;
  }
  function move(s,m) {
    const {b,p,d,bonus}=s;
    s.bonus=0;
    if(!bonus) s.last=m?.i??-1;
    if(m) {
      const out=b[m.i]<0;
      for(const j of m.take) b[j]=-1;
      b[m.i]=m.to;
      if(m.pair>=0) b[m.pair]=m.to;
      if(count(s,p)===4) {
        s.rank.push(p);
        if(!s.second || s.rank.length===2 || s.players===2) {
          if(s.players===2 && s.second) s.rank.push(1-p);
          s.over=true; return;
        }
      } else if(s.parchis && !out) {
        s.bonus=m.take.length?20:m.to===s.end?10:0;
        if(s.bonus) return;
      }
    }
    s.d=0;
    if(!s.rank.includes(p)) {
      if(d===6 && !s.noRepeat && (!s.exitOne || m) && !penalty(s) && !(s.twoRolls && s.six===2)) { s.tries=0; return; }
      if(d===1 && s.repeatOne || s.reward && m && (m.take.length || m.to===s.end)) { s.six=s.tries=0; return; }
      if(!m && waiting(s,b.slice(4*p,4*p+4)) && ++s.tries<3) return;
    }
    s.six=s.tries=0; s.last=-1;
    do s.p=(s.p+1)%s.players; while(s.rank.includes(s.p));
  }
   
  function gain(s,m) {
    const a=s.b[m.i];
    if(m.to<0) return -a-10;
    let score=a<0?(s.one?4:14)*(1+(m.pair>=0)):m.to-a;
    for(const j of m.take) score+=s.b[j]+10;
    if(m.to===s.end || s.slots && m.to>=s.lane && a<s.lane) score+=6;
    if(s.parchis && a>=0) score+=m.take.length?20:m.to===s.end?10:0;
    return score;
  }
  function reply(s,p,d) {
    const t={...s,p,d,six:d===6?(p===s.actor?s.six:0)+1:0};
    let best=0;
    for(const m of legal(t)) {
      let v=p===s.actor?gain(t,m):0;
      if(p!==s.actor) for(const j of m.take) if(owner(j)===s.actor) v+=s.b[j]+12+(s.parchis?20:0);
      best=Math.max(best,v);
    }
    return best;
  }
  function value(s,m,risk) {
    const {game,players,second,forced,seats,p,six,tries,d,bonus,last}=s;
    const t={game,...games[game],players,second,forced,seats,p,six,tries,d,bonus,last,b:s.b.slice(),rank:s.rank.slice(),actor:p};
    move(t,m);
    if(t.rank.includes(s.p)) return 1e5;
    let v=gain(s,m);
    if(t.bonus) return v+reply(t,t.p,t.d)-(t.bonus);
    if(t.p===s.p) for(let d=1;d<=6;d++) v+=reply(t,t.p,d)/6;
    for(let p=0;p<s.players;p++) if(p!==s.p && !s.rank.includes(p))
      for(let d=1;d<=6;d++) v-=risk*reply(t,p,d)/6;
    return v;
  }
   
   
  function choose(s,level,rand=Math.random,risk=1) {
    const moves=legal(s);
    if(moves.length<2) return moves[0];
    level=Levels.gear('ludo-'+s.game,level,rand);
    if(level===1) {
      const last=count(s,s.p)===3 && moves.find(m=>home(s,m.to) && !home(s,s.b[m.i]));
      if(last) return last;
      const hits=moves.filter(m=>m.take.length);
      const notice=s.game==='cs' || s.game==='uk' ? .15 : .6;
      const any=hits.length && rand()<notice ? hits : moves;
      return any[Math.floor(rand()*any.length)];
    }
    let best=-Infinity, pick;
    const seen=new Set();
    for(const m of moves) {
      const a=s.b[m.i], key=a+':'+m.take;
      if(seen.has(key)) continue;
      seen.add(key);
      const v=m.to<0 ? -100-a : level===2 ? (m.take.length?100:0)+(a<0?5:0) : value(s,m,risk);
      if(v>best) { best=v; pick=m; }
    }
    return pick;
  }
  return {games,game,compatible,seatOrder,start,square,safe,star,penalty,count,note,code,roll,legal,move,choose};
})();
if(typeof module!=='undefined') module.exports=Ludo;
 
 
function boardPress(area, hit, preview, commit) {
  let press;
  function escape(e) { if (e.key === 'Escape') cancel(); }
  function cancel() {
    if (!press) return;
    press = null;
    window.removeEventListener('keydown', escape);
    window.removeEventListener('blur', cancel);
    preview(null);
  }
  area.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return cancel();
    const source = hit(e);
    if (!source || source.disabled) return;
    area.setPointerCapture(e.pointerId);
    press = {id:e.pointerId, source};
    window.addEventListener('keydown', escape);
    window.addEventListener('blur', cancel);
    preview(source);
  });
  area.addEventListener('pointerup', e => {
    if (press?.id !== e.pointerId) return;
    const {source} = press, end = hit(e);
    cancel();
    if (area.contains(source) && !source.disabled) commit(source, end, e);
  });
  area.addEventListener('lostpointercapture', cancel);
  area.addEventListener('pointercancel', cancel);
  area.addEventListener('click', e => {
     
    if (e.detail && e.isTrusted) return;
    const source = e.target.closest('button:enabled');
    if (source) commit(source, source, e);
  });
}
 
function LudoBoard(L,S,sample=false) {
  const colors=['#c43332','#138059','#edae21','#1969b2'], order=S.parchis?[2,3,0,1]:[0,1,2,3];
  const small=S.q===10, w=S.parchis?2:1, side=S.parchis?22:small?11:15, r=(side-1)/2, pos=[], yards=[];
  function field() {
    const center=small?.5:1.5*w, edge=side/2, size=edge-(small?1.5:center), z=edge-size/2, gap=size*.18;
    let svg='<defs><linearGradient id="lustre" x2="25%" y2="100%"><stop stop-color="#fff" stop-opacity=".48"/><stop offset=".46" stop-opacity="0"/><stop offset="1" stop-opacity=".24"/></linearGradient></defs>';
    for(let k=0;k<4;k++) {
      const col=colors[order[k]], mirror=S.parchis || S.reverse?1:-1;
      function xy(x,y) {
        for(let i=0;i<k;i++) [x,y]=[y,-x];
        return [mirror*x,y];
      }
      const [cx,cy]=xy(z,z);
      if(small) {
        svg+='<circle cx="'+cx+'" cy="'+cy+'" r="'+size*.47+'" fill="'+col+'" fill-opacity=".12" stroke="'+col+'" stroke-width=".08"/>';
      } else {
        svg+='<rect x="'+(cx-size/2)+'" y="'+(cy-size/2)+'" width="'+size+'" height="'+size+'" fill="'+col+'"/>';
        svg+='<rect x="'+(cx-size*.38)+'" y="'+(cy-size*.38)+'" width="'+size*.76+'" height="'+size*.76+'" rx=".35" fill="#fff5dc" stroke="#43231188" stroke-width=".08"/>';
      }
      yards[k]=[];
      for(let j=0;j<4;j++) {
        const a=cx+(j%2?gap:-gap), b=cy+(j<2?-gap:gap);
        yards[k].push([a,b]);
        svg+='<circle cx="'+a+'" cy="'+b+'" r="'+size*.145+'" fill="'+col+'" fill-opacity=".16" stroke="'+col+'" stroke-width=".055"/>';
      }
      svg+='<path d="M0 0L'+xy(-center,center)+' '+xy(center,center)+'Z" fill="'+col+'"/>';
      let n=k*S.q;
      function cell(x,y,horizontal=false,lane=false) {
        const [a,b]=xy(x,y), dx=horizontal?w:1, dy=horizontal?1:w, width=k%2?dy:dx, height=k%2?dx:dy;
        const out=!lane && n%S.q===S.start, safe=!lane && L.safe(S,n);
        if(lane) {
          const p=S.seats.indexOf(k);
          if(p>=0) pos[L.square(S,p,S.lane+r-1-y)]=[a,b];
        } else pos[n]=[a,b];
        const ink=out && order[k]!==2?'#fff':'#3e2d1f';
        svg+='<g transform="translate('+a+' '+b+')">';
        if(small) svg+='<circle r=".425" fill="'+(out||lane?col:'#fffaf0')+'" fill-opacity="'+(lane?.7:1)+'" stroke="'+(out||lane?col:'#78583a')+'" stroke-width=".055"/>';
        else svg+='<rect x="'+(-width/2)+'" y="'+(-height/2)+'" width="'+width+'" height="'+height+'" fill="'+(out||lane?col:'#fff8e6')+'" fill-opacity="'+(lane?.78:1)+'" stroke="#745437" stroke-width=".036"/>';
        if(!lane && S.parchis) {
          if(safe && !out) svg+='<circle r=".47" fill="#ead6ad" stroke="#573817" stroke-width=".045"/>';
          svg+='<text fill="'+ink+'" transform="rotate('+(width<height?-90:0)+')" font-size=".78" font-weight="600" text-anchor="middle" y=".26">'+(n||68)+'</text>';
        } else if(!lane && S.globes && safe) {
          svg+='<g fill="none" stroke="'+ink+'" stroke-width=".052"><circle r=".38"/><ellipse rx=".17" ry=".38"/><path d="M-.38 0H.38M-.31 -.21Q0 -.12 .31 -.21M-.31 .21Q0 .12 .31 .21"/></g>';
        } else if(lane && (S.low || S.reverse)) {
          svg+='<text fill="'+ink+'" font-size=".55" text-anchor="middle" y=".19">'+(r-y)+'</text>';
        } else if(out && small && S.exposed) {
          svg+='<circle r=".22" fill="none" stroke="'+ink+'" stroke-width=".075"/>';
        } else if(out || !lane && L.star(S,n)) svg+='<path fill="'+ink+'" d="M0 -.39 .1 -.13 .38 -.12 .16 .06 .24 .35 0 .19 -.24 .35 -.16 .06 -.38 -.12 -.1 -.13Z"/>';
        else if(!lane && n%S.q===0) svg+='<path d="M-.29 .15 0 -.16 .29 .15" fill="none" stroke="'+col+'" stroke-width=".14" transform="rotate('+(-90*k*mirror)+')"/>';
        svg+='</g>';
        if(!lane) n++;
      }
      cell(0,r,true);
      for(let y=r;y>center;y--) cell(w,y,true);
      for(let x=small?2:center+.5;x<=r;x++) cell(x,w);
      for(let y=r-1;y>center;y--) cell(0,y,true,true);
    }
    if(sample) for(let k=0;k<4;k++) {
      for(const [x,y] of [...yards[k].slice(0,3),pos[k*S.q+S.start+2]]) {
        svg+='<circle cx="'+x+'" cy="'+y+'" r=".41" fill="'+colors[order[k]]+'" stroke="#422516" stroke-width=".05"/><circle cx="'+x+'" cy="'+y+'" r=".23" fill="none" stroke="#fff9e6" stroke-width=".06"/>';
      }
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" class="track" viewBox="'+[-edge,-edge,side,side].join(' ')+'" aria-hidden="true">'+'<rect x="'+(-edge)+'" y="'+(-edge)+'" width="'+side+'" height="'+side+'" fill="#fdf2d5"/>'+svg+'</svg>';
  }
  return {svg:field(),pos,yards,side,colors,order};
}
if(typeof module!=='undefined') module.exports=LudoBoard;
(()=>{
  const L=Ludo, $=id=>document.getElementById(id), cfg=JSON.parse($('cfg').textContent), T=cfg.t;
  const root=document.documentElement, lang=Soli.edition, key='solicards-ludo-'+lang, board=$('board'), panel=$('rulesBox'), sty=$('sty');
  const read=(k,d)=>{ try { return JSON.parse(Soli.store.getItem(k))??d; } catch { return d; } };
  const write=(k,v)=>{ try { Soli.store.setItem(k,JSON.stringify(v)); } catch {} };
  const rules={...Object.fromEntries(cfg.options.map(o=>[o.id,o.def])),...read(key+'-rules',{}),game:L.game(lang)};
  const look={table:'green',...read('solicards-look',{})}, quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let S=read(key,null)||L.start(rules), level=read(key+'-opt',2), timer, hint, moves, choice, keys;
  Soli.round?.(S.face);
  if(!L.compatible(rules.game,S.game)) S=L.start(rules);
  let side, pos, yards, colors, order;
  const seats=EndShow.boardSeats(T,()=>S.seats.map((k,p)=>p?T.colors[k]:T.you),()=>{ paint(); if(S.over) finish(); });
  const color=p=>order[S.seats[p]], label=p=>Friends.active?Friends.local||p!==Friends.seat?T.colors[S.seats[p]]:T.you:seats.name(p,p?T.cpu+(S.players>2?' '+p:''):T.you);
  const turn=()=>(Friends.active?Friends.mine:!S.p) && !S.over;
  const marks=['<circle r="23"/>','<path d="M0 -29 27 21H-27Z"/>','<path d="M0 -29 29 0 0 29 -29 0Z"/>','<rect x="-21" y="-21" width="42" height="42"/>'];
  const token=c=>'<svg viewBox="-50 -50 100 100" aria-hidden="true"><circle r="47" fill="'+colors[c]+'" stroke="#422516" stroke-width="5"/><circle r="40" fill="url(#lustre)" stroke="#fff9" stroke-width="3"/><g fill="'+(c===2?'#49280b':'#fff9e6')+'">'+marks[c]+'</g></svg>';
  let drawn, cross, told;
  function setup() {
    drawn=S.players;
    const field=LudoBoard(L,S);
    ({pos,yards,side,colors,order}=field);
    board.innerHTML='<div class="race"><div class="seats"></div><div class="cross">'+field.svg+'<div class="men"></div><svg class="route" aria-hidden="true" viewBox="'+[-side/2,-side/2,side,side].join(' ')+'"></svg></div><div class="turn"><button id="roll"></button><div role="status"></div></div></div>';
    cross=find('cross'); told='';
    boardPress(cross,pawnAt,preview,activate);
  }
  const find=name=>board.querySelector('.'+name);
  function paint(rolling=false) {
    const mine=turn(), on=!Friends.active || Friends.started;
    moves=mine && S.d?L.legal(S):[];
    Soli.renew(find('seats'),S.seats.map((k,p)=>'<span class="'+(p===S.p && on?'active':'')+'">'+token(color(p))+label(p)+(Friends.active?Friends.badge(p):'')+' <b>'+L.count(S,p)+'/4</b></span>'));
    showTurn();
    const replies=Friends.active || !S.face?[]:Computer.marks(S.b);
    const piles={};
    S.b.forEach((a,i)=>{
      if(a===S.end && !S.slots && !(S.over && S.recent===i)) return;
      const x=a===S.end && !S.slots?'home':a<0?-1-i:L.square(S,i>>2,a);
      (piles[x]?? (piles[x] =[])).push(i);
    });
    const men=[];
    for(const [x,pile] of Object.entries(piles)) {
      const yard=x<0, [a,b]=x==='home'?[0,0]:yard?yards[S.seats[pile[0]>>2]][pile[0]%4]:pos[x];
      pile.forEach((i,j)=>{
        const p=i>>2, play=choice?choice.some(m=>m.i===i || m.take.includes(i)):moves.some(m=>m.i===i);
        const shift=(j-(pile.length-1)/2)*(S.parchis?.89:.48), vertical=S.parchis && Math.abs(a)>Math.abs(b);
        const cols=Math.ceil(Math.sqrt(pile.length)), gap=1.04/cols;
        const dx=a+(pile.length>2?(j%cols-(cols-1)/2)*gap:vertical?0:shift);
        const dy=b+(pile.length>2?(Math.floor(j/cols)-(Math.ceil(pile.length/cols)-1)/2)*gap:vertical?shift:0);
        const scale=yard?(S.q===10?1.03:1.59):pile.length>2?gap:pile.length>1?.83:.98;
        const piece=!Friends.active && T.pieces?.[S.seats[p]] || label(p)+(T.piece?' '+T.piece:'');
         
        const progress=' · '+(yard?0:S.b[i]===S.end?'✓':S.b[i]+1)+(!yard && pile.length>1?' × '+pile.length:'');
        men.push('<button class="pawn'+(S.recent===i?' recent':replies[p]?.i===i?' move-paper':'')+(play?' play':'')+(hint===i?' tip':'')+'" data-i="'+i+'" style="left:'+(50+100*dx/side)+'%;top:'+(50+100*dy/side)+'%;width:'+100*scale/side+'%" aria-label="'+piece+' '+(i%4+1)+progress+'" '+(play?'':'disabled')+'>'+token(color(p))+'</button>');
      });
    }
    const origin=S.over && find('men').querySelector('[data-i="'+S.recent+'"]')?.getBoundingClientRect();
    for(const move of replies) {
      if(!move || move.from===S.b[move.i]) continue;
      const [x,y]=point(move.i,move.from);
      men.push('<i class="departed" aria-hidden="true" style="left:'+(50+100*x/side)+'%;top:'+(50+100*y/side)+'%;width:'+76/side+'%"></i>');
    }
    Soli.renew(find('men'),men);
    preview(null);
    if(origin && !quiet) {
      const pawn=find('men').querySelector('.recent'), to=pawn.getBoundingClientRect();
      pawn.animate([{translate:(origin.x-to.x)+'px '+(origin.y-to.y)+'px'},{translate:'0 0'}],{duration:340,easing:'ease-out'});
    }
    const can=mine && !S.d, d=S.d||S.face||6;
    const seven=S.parchis && S.d===6 && !S.b.slice(S.p*4,S.p*4+4).includes(-1);
    const repeat=S.six || S.tries || S.reward && S.note && S.recent>>2===S.p || S.repeatOne && S.face===1;
    const msg=S.over?'':choice?T.victim:L.penalty(S)?T.penalty:S.bonus||seven?(mine?T.bonus+' ':label(S.p)+' +')+(S.bonus||7):
      Friends.active && !mine?friendly():!mine?label(S.p):can?repeat?T.againRoll:T.roll:moves.length?T.tap:T.pass;
    const dots=['','5','19','159','1379','13579','134679'][d];
    const note=!S.over && S.note && S.recent!=null?token(color(S.recent>>2))+(S.note==='back'?T.back:S.note==='hit'?T.hit:T.finish):'';
    const roll=$('roll'), status=roll.nextElementSibling;
    roll.disabled=!can;
    roll.classList.toggle('spin',rolling && !quiet);
    roll.setAttribute('aria-label',T.roll+(T.dieFace?'. '+T.dieFace:'')+' '+d);
    Soli.renew(roll,[...dots].map(x=>'<i style="grid-area:'+Math.ceil(x/3)+'/'+((x-1)%3+1)+'"></i>'));
     
    const attempt=can && S.tries?' · '+(S.tries+1)+'/3':'';
    const message=(S.d && !S.over?'<span class="spoken-only">'+S.d+' · </span>':'')+msg+attempt+(note?'<small>'+note+'</small>':'');
     
    if (message!==told) status.innerHTML=told=message;
    $('hint').disabled=!moves.length || !!choice;
     
    const alone=!Friends.active, choices=new Set(moves.map(m=>[S.b[m.i],m.to,m.take].join()));
    Computer.free(alone && (mine || S.over),alone && choices.size>1);
    board.dataset.turn = mine ? 'me' : '';
    if(mine && keys && (document.activeElement===document.body || document.activeElement?.disabled))
      (choice?find('men').querySelector('[data-i="'+choice[0].take[0]+'"]'):board.querySelector('#roll:enabled,.pawn.play'))?.focus({preventScroll:true});
  }
  const places=()=>S.rank.map((p,i)=>'<p>'+(i+1)+'. '+label(p)+'</p>').join('');
   
  function friendly() {
    if(S.over) return places();
    return !Friends.started?'':S.d && (Friends.local || S.p===Friends.seat)?T.pass:label(S.p);
  }
  function finish() {
    $('end').querySelector('.fan').outerHTML='<div class="fan ludo-winner">'+token(color(S.rank[0]))+'</div>';
    const several=S.rank.length>1;
    $('endh').textContent=!S.rank[0]?T.won:several?T.place:T.lost;
    $('endb').innerHTML=several ? places() : '<p>'+(S.rank[0]?label(S.rank[0])+' · ':'')+T.ending.home+'</p>';
    $('endgo').textContent=T.again;
    const finishers=S.rank[0]===S.p ? label(S.p) : S.rank.map((p,i)=>(i+1)+'. '+label(p)).join(' · ');
    EndShow.review(T,finishers+' · '+T.ending.home,{won:S.rank[0]===0});
  }
   
   
  function recordChoice(m) {
    const options=L.legal(S).map(a=>({...a,from:S.b[a.i]}));
    const picked=m?options.findIndex(a=>a.i===m.i && a.take[0]===m.take[0]):-1;
    (S.turnSteps?? (S.turnSteps =[])).push({die:S.d,bonus:S.bonus,third:S.six===3,penalty:S.penalty,options,picked});
  }
  let reviewed;
  function showTurn() {
    const R=T.turnReview, last=S.lastTurn;
    let log=find('turn-log');
    if(!R || Friends.active || !last) { log?.remove(); return; }
    if(log && reviewed===last) return;
    reviewed=last;
    if(!log) {
      log=document.createElement('details');
      log.className='turn-log';
      log.innerHTML='<summary></summary><section></section>';
      log.ontoggle=()=>{ if(log.open) log.scrollIntoView({block:'nearest'}); };
      find('turn').append(log);
    }
    const {p,steps}=last;
    const title=log.firstElementChild, list=log.lastElementChild;
    title.innerHTML=R.title+' '+token(color(p))+T.colors[S.seats[p]];
    list.replaceChildren();
    list.scrollTop=0;
    function place(d) {
      if(d<0) return R.yard;
      if(d===S.end) return R.goal;
      if(d>=S.lane) return R.lane+' '+(d-S.lane+1);
      return L.square(S,p,d)||4*S.q;
    }
    const piece=i=>R.pieces[S.seats[i>>2]]+' '+(i%4+1);
    for(const {die,bonus,third,penalty,options,picked} of steps) {
      const row=document.createElement('div'), head=document.createElement('strong');
      let text=bonus?(bonus===20?R.capture:R.home)+' +'+bonus:R.die+' '+die;
      if(!options.length) text+=' · '+(third?T.penalty:T.pass);
      else if(options.every(a=>a.from<0)) text+=' · '+R.out;
      else if(!bonus && die===6 && options[0].to-options[0].from===7) text+=' · '+R.seven;
      for(const victim of options[picked]?.take||[]) text+=' · '+R.took+' '+piece(victim);
      head.textContent=text;
      row.append(head);
      if(third && penalty>=0) row.append(R.sent+' '+piece(penalty));
      options.forEach(({i,from,to,pair,take},j)=>{
        const option=document.createElement('span');
        if(j===picked) {
          option.className='picked';
          option.innerHTML='<span class="spoken-only">'+R.picked+' </span>';
        }
        const name=pair<0?T.piece+' '+(i%4+1):R.pair+' '+(i%4+1)+R.and+(pair%4+1);
        option.append(name+' · '+place(from)+' → '+place(to));
        if(j!==picked) for(const victim of take) option.append(' · '+R.couldTake+' '+piece(victim));
        row.append(option);
      });
      list.append(row);
    }
  }
  function roll() {
    if(Friends.active) return Friends.roll();
    L.roll(S); S.face=S.d; S.note='';
    update(true);
  }
  function play(m) {
    if(Friends.active) return Friends.play(L.code(moves,m));
    if (S.p && m) Soli.speak(label(S.p),m.i%4+1,'→ '+m.to);
    S.from=m?S.b[m.i]:null; S.moved=S.d;  
    S.recent=m?.i; S.note=L.note(S,m);
    const p=S.p;
    if(T.turnReview) recordChoice(m);
    const replies=p?Computer.marks(S.b):[];
    L.move(S,m);
    if (m) replies[p]={i:m.i,from:S.from};
    Computer.marks(S.b,replies.map(move=>move && S.b[move.i]>=0?move:null));
    if(T.turnReview && (S.over || S.p!==p)) {
      S.lastTurn={p,steps:S.turnSteps};
      delete S.turnSteps;
    }
    update();
  }
  function advanceLudo() { S.d?play(L.choose(S,level)):roll(); }
  function update(rolling=false) {
    clearTimeout(timer); hint=choice=null; write(key,S); paint(rolling);
    if(S.over) return finish();
    if(S.p || S.d && !moves.length)
      timer=Computer.schedule(advanceLudo,S.d?650:510);
  }
  let began;  
  function pawnAt(e) {
    const {clientX:x,clientY:y}=e;
    if(e.type==='pointerup' && began && Math.hypot(x-began.x,y-began.y)<8) return began.el;
     
    const reach=e.type==='pointerdown' && e.pointerType==='touch'?22:12;
     
    const near=[...cross.querySelectorAll('.pawn')].map(el=>{
      const r=el.getBoundingClientRect();
      return {el,d:Math.hypot(x-r.left-r.width/2,y-r.top-r.height/2),radius:Math.max(reach,r.width/2)};
    }).sort((a,b)=>a.d-b.d);
    const [first,second]=near;
    const el=first && first.d<=first.radius && (!second || second.d-first.d>=3)?first.el:undefined;
    if(e.type==='pointerdown') began={x,y,el};
    return el;
  }
  function point(i,d) {
    if(d<0) return yards[S.seats[i>>2]][i%4];
    if(d===S.end && !S.slots) return [0,0];
    return pos[L.square(S,i>>2,d)];
  }
  function trace(i,from,to,recent=false) {
    const route=[point(i,from)];
    if(from>=0 && to>=0) {
      const steps=S.bounce?(recent?S.moved??S.face:S.d):to-from;
      for(let k=1;k<steps;k++) {
        const d=from+k;
        route.push(point(i,d>S.end?2*S.end-d:d));
      }
    }
    const [x,y]=point(i,to);
    route.push([x,y]);
     
    const line=route.map(([a,b],k)=>{
      if(!S.parchis || !k && from<0 || k===route.length-1 && to<0 || !a && !b) return [a,b];
      return Math.abs(a)>Math.abs(b)?[a,b+.56]:[a+.56,b];
    });
    const ink='<polyline points="'+line.join(' ')+'"/>';
    find('route').innerHTML='<g class="'+(recent?'trail':'preview')+'">'+ink+ink+
      '<circle class="landing" cx="'+x+'" cy="'+y+'" r=".56"/></g>';
  }
  function preview(pawn) {
    const picked=choice?choice[0].i:pawn?+pawn.dataset.i:hint;
    const move=moves.find(m=>m.i===picked);
    cross.querySelector('.picked')?.classList.remove('picked');
    cross.classList.toggle('tracing',!!move && !choice);
    if(move) {
      cross.querySelector('[data-i="'+picked+'"]').classList.add('picked');
      trace(picked,S.b[picked],move.to);
    } else if(S.recent!=null && S.from!=null) {
      trace(S.recent,S.from,S.b[S.recent],true);
    } else find('route').replaceChildren();
  }
  function activate(b,end,e) {
    if(!turn()) return;
    const i=+b.dataset.i;
    const list=choice?choice.filter(m=>m.take.includes(i)):moves.filter(m=>m.i===i);
    if(end!==b) {
      if(choice || list.length!==1) return;
      const [x,y]=point(i,list[0].to), r=cross.getBoundingClientRect();
      if(Math.hypot((e.clientX-r.left)/r.width*side-side/2-x,
                    (e.clientY-r.top)/r.height*side-side/2-y)>.5) return;
    }
    keys=e.type==='click' && !e.detail;
    if(choice && i===choice[0].i) { choice=null; return paint(); }
    if(list.length>1) { choice=list; hint=null; return paint(); }
    if(list.length) { if(!Friends.active) Soli.played(); play(list[0]); }
  }
  board.addEventListener('focusin',e=>{ if(e.target.matches('.pawn.play') && Soli.keyed(e.target)) preview(e.target); });
  board.addEventListener('focusout',e=>{ if(e.target.matches('.pawn')) preview(null); });
   
   
  board.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse' || e.buttons || choice || !moves.length) return;
    const hit=cross.contains(e.target) && pawnAt(e);
    const pawn=hit && !hit.disabled?hit:null;
    if(pawn!==cross.querySelector('.picked')) preview(pawn);
  });
  board.addEventListener('pointerleave',e=>{ if(!e.buttons) preview(null); });
  board.addEventListener('keydown',e=>{
    if(e.key==='Escape' && choice) {
      const i=choice[0].i;
      choice=null; paint();
      cross.querySelector('[data-i="'+i+'"]')?.focus({preventScroll:true});
    }
  });
  board.addEventListener('click',e=>{
    if(e.target.closest('#roll:enabled') && turn()) { keys=!e.detail; if(!Friends.active) Soli.moved?.(); roll(); }
  });
  $('hint').onclick=()=>{ hint=L.choose(S,3).i; paint(); Soli.hintFocus(board.querySelector('.pawn.tip')); };
  function fresh() {
    EndShow.reset(); Computer.forget();
    Computer.reset(); S=L.start(rules); setup(); update(); }
  $('new').onclick=()=>{ if(!S.face || S.over) fresh(); else Soli.confirmNew(T,fresh); };
  $('endgo').onclick=()=>{ $('end').hidden=true; board.closest('.desk').inert=false; fresh(); };
  $('opt').value=level;
  $('opt').onchange=()=>write(key+'-opt',level=+$('opt').value);
  $('rules').onclick=()=>{
    panel.innerHTML='<h2>'+T.rules+'</h2>'+cfg.options.map(o=>'<label class="opt"><span>'+o.label+'</span><select data-o="'+o.id+'">'+o.values.map((v,i)=>
      '<option value="'+i+'"'+(rules[o.id]===v?' selected':'')+'>'+o.names[i]+'</option>').join('')+'</select></label>').join('')+'<p class="note">'+T.rulesNote+'</p><button class="done">'+T.done+'</button>';
    seats.edit(panel); panel.showModal();
  };
  panel.onchange=({target:b})=>{ const id=b.dataset.o; rules[id]=cfg.options.find(o=>o.id===id).values[b.value]; write(key+'-rules',rules); };
  panel.onclick=e=>{ if(e.target===panel||e.target.closest('.done')) panel.close(); };
  function dress() { root.dataset.table=look.table; }
  if(T.styleLabel) $('style').setAttribute('aria-label',T.styleLabel);
  sty.innerHTML='<div data-row="table">'+['green','blue','wine','night'].map(v=>'<button class="sw sw-table" data-v="'+v+'" aria-label="'+T.styles[v]+'"></button>').join('')+'</div>';
  sty.onclick=({target:b})=>{ if(b===sty) sty.close(); if(b.dataset.v) { look.table=b.dataset.v; dress(); write('solicards-look',look); } };
  $('style').onclick=()=>sty.showModal();
  $('scoreline').hidden=true;
  board.closest('main').classList.add('ludo-page');
  dress(); setup();
  Computer.undo(()=>S,was=>{
    EndShow.reset(); $('end').hidden=true; board.closest('.desk').inert=false;
    S=was; update();
  });
   
  Friends.mount(L,rules,(s,step)=>{
    clearTimeout(timer);
    if(s) { S=s; hint=choice=null; if(drawn!==S.players) setup(); }
    paint(step?.roll && !!S.d);
    return step?.roll?650:510;
  },({did:m})=>m?T.colors[S.seats[m.by]]+' '+m.die:'',n=>L.seatOrder(rules.game,n).map(k=>T.colors[k]));
  Friends.solo(update);
})();
