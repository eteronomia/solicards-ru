 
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
var ScalaMeld = (() => {
  const face = (c) => c % 52, su = (c) => Math.floor(face(c) / 13), rk = (c) => c % 13;
   
  const wild = (c) => c >= 104, value = (c) => wild(c) ? 25 : !rk(c) ? 11 : Math.min(10, rk(c) + 1);
  function meld(h) {
    const n = h.length, real = h.filter((c) => !wild(c)), j = h.find(wild), out = [];
    if (n < 3 || n > 14 || n - real.length > 1 || new Set(real.map(face)).size !== real.length) return out;
    const r = rk(real[0]), s = su(real[0]);
    if (n <= 4 && real.every((c) => rk(c) === r)) {
      const add = (as) => out.push({ cards: h.slice(), as, set: true, points: n * value(real[0]) });
      if (j == null) add(-1);
      else for (let k = 0; k < 4; k++) if (!real.some((c) => su(c) === k)) add(k * 13 + r);
    } else if (real.every((c) => su(c) === s)) {
      const at = [];
      for (const c of real) at[rk(c)] = c;
      for (let lo = 14 - n; lo >= 0; lo--) {
         
        for (const high of n === 14 ? [true, false] : [lo > 0]) {
          const line = []; let as = -1, points = 0;
          for (let k = lo; k < lo + n; k++) {
            let c = k === (high ? 0 : 13) ? undefined : at[k % 13];
            if (c == null) {
              if (j == null || as >= 0) break;
              c = j; as = s * 13 + k % 13;
            }
            line.push(c); points += k === 13 ? 11 : Math.min(k + 1, 10);
          }
          if (line.length === n && (j == null || as >= 0)) out.push({ cards: line, as, lo, points });
        }
      }
    }
    return out;
  }
  return { face, su, rk, wild, value, meld };
})();
if (typeof module === "object") module.exports = ScalaMeld;
var Machiavelli = (() => {
  const levels=typeof Levels!=='undefined'?Levels:require('./levels.js');
  const {meld,rk,su}=typeof ScalaMeld!=='undefined'?ScalaMeld:require('./scala-meld.js');
  const group=g=>meld(g)[0]?.cards;
  function start(game,deck,o={}) {
    const hand=Array.from({length:o.players||2},(_,i)=>deck.slice(i*13,i*13+13));
    return {game,o,hand,stock:deck.slice(hand.length*13),turn:0,turns:0,passes:0,table:[],phase:'play'};
  }
   
  function draft(s) {
    return {hand:s.hand[s.turn].slice(),table:s.table.map(g=>g.slice())};
  }
  function move(d,selected,to) {
    const set=new Set(selected);
    if (!set.size || to<0 || to>d.table.length || !Number.isInteger(to)) return false;
    const available=new Set([...d.hand,...d.table.flat()]);
    if ([...set].some(c=>!available.has(c))) return false;
    const rest=g=>g.filter(c=>!set.has(c));
    d.hand=rest(d.hand);
    const table=d.table.map(rest);
    table[to]=[...table[to]||[],...set];
    table[to]=group(table[to])||table[to];
    d.table=table.filter(g=>g.length);
    return true;
  }
  function check(s,table) {
    const old=s.table.flat(), h=s.hand[s.turn], pool=new Set([...old,...h]);
    const cards=table.flat(), used=new Set(cards);
    if (used.size!==cards.length || cards.some(c=>!pool.has(c)) || old.some(c=>!used.has(c)))
      return {error:'missing'};
    const groups=table.map(group), bad=groups.indexOf(undefined);
    if (bad>=0) return {error:'broken',bad};
    const added=h.filter(c=>used.has(c));
    if (!added.length) return {error:'empty'};
    return {groups,added,hand:h.filter(c=>!used.has(c))};
  }
  function play(s,m) {
    if (s.phase!=='play') return false;
    const p=s.turn,h=s.hand[p];
    if (m.draw) {
      const cards=s.stock.splice(0,s.o.penalty && m.abandon?3:1);
      s.last={p,draw:cards.length};
      s.passes=cards.length?0:s.passes+1;
      h.push(...cards);
    } else {
      const result=check(s,m.table);
      if (result.error) return false;
      s.last={p,added:result.added};
      s.hand[p]=result.hand;
      s.table=result.groups;
      s.passes=0;
    }
    s.turns++;
    s.turn=(p+1)%s.hand.length;
    if (!s.hand[p].length || s.passes===s.hand.length) {
      s.phase='done';
      const counts=s.hand.map(h=>h.length), low=Math.min(...counts);
      s.winner=counts.filter(n=>n===low).length===1?counts.indexOf(low):-1;
      s.score={total:counts};
    }
    return true;
  }
   
  function candidates(cards) {
    const at=Array.from({length:52},()=>[]), out=[];
    for (const x of cards) at[x%52].push(x);
    for (let r=0;r<13;r++) {
      const suits=[r,r+13,r+26,r+39].filter(x=>at[x].length);
      if (suits.length<3) continue;
      function sets(i,g) {
        if (g.length>=3) out.push(g);
        for (;i<suits.length;i++) for (const c of at[suits[i]]) sets(i+1,[...g,c]);
      }
      sets(0,[]);
    }
    for (let f=0;f<4;f++) {
      function run(r,g) {
        if (g.length>=3) out.push(g);
        if (r>13 || g.length===13) return;
        for (const c of at[f*13+r%13]) run(r+1,[...g,c]);
      }
      for (let lo=0;lo<=11;lo++) run(lo,[]);
    }
    return out;
  }
   
   
  function rearrange(table,h,depth) {
    const owner=new Map(), options=new Map(), used=new Set();
    const at=Array.from({length:52},()=>[]);
    for (const x of h) at[x%52].push(x);
    for (const g of table) for (const c of g) {
      owner.set(c,g);
      at[c%52].push(c);
    }
     
     
    function around(c) {
      if (options.has(c)) return options.get(c);
      const old=owner.get(c), list=[], f=su(c), r=rk(c);
      function add(g) {
        if (old && old.length===g.length && g.every(x=>owner.get(x)===old)) return;
        list.push(g);
      }
      const others=[r,13+r,26+r,39+r].filter(k=>k!==c%52 && at[k].length);
      for (let i=0;i<others.length;i++) for (let j=i+1;j<others.length;j++)
        for (const a of at[others[i]]) for (const b of at[others[j]]) {
          add([c,a,b]);
          if (j===1 && others.length===3) for (const x of at[others[2]]) add([c,a,b,x]);
        }
      for (const k of r?[r]:[0,13]) {
        for (let lo=Math.max(0,k-4);lo<=Math.min(k,11);lo++) {
          function extend(i,g) {
            if (i>k && g.length>=3) add(g);
            if (i>13 || g.length===5) return;
            if (i===k) extend(i+1,[...g,c]);
            else for (const x of at[f*13+i%13]) extend(i+1,[...g,x]);
          }
          extend(lo,[]);
        }
      }
      options.set(c,list);
      return list;
    }
    const path=[];
    let budget=depth===2?40:320;
    function cover(c,pending) {
      for (const g of around(c)) {
        if (g.some(x=>used.has(x))) continue;
        if (--budget<0) return;
        const next=new Set(pending);
        for (const x of g) {
          used.add(x);
          for (const y of owner.get(x)||[]) if (!used.has(y)) next.add(y);
          next.delete(x);
        }
        path.push(g);
        if (!next.size) return {table:table.filter(g=>!used.has(g[0])).concat(path),hand:h.filter(x=>!used.has(x))};
        if (path.length<depth && next.size<=(depth-path.length)*5) {
          const key=next.values().next().value;
          const found=cover(key,next);
          if (found) return found;
        }
        path.pop();
        g.forEach(x=>used.delete(x));
      }
    }
    for (const c of h) {
      const found=cover(c,[]);
      if (found) return found;
      if (budget<=0) break;
    }
  }
  function choose(s,level,rand=Math.random) {
    level=levels.gear(s.game,level,rand);
    const original=s.hand[s.turn];
    let h=original.slice(),table=s.table.slice();
    while (h.length) {
      const groups=h.length>=3?candidates(h):[];
      if (groups.length) {
        const g=level===1?groups[Math.floor(rand()*groups.length)]:groups.reduce((a,b)=>a.length>=b.length?a:b);
        table.push(g);
        h=h.filter(x=>!g.includes(x));
      } else {
        if (level===1 && rand()<.32) break;
        let added=false;
        for (const x of h) {
          for (let i=0;i<table.length;i++) {
            const g=table[i];
            if (rk(x)!==rk(g[0]) && su(x)!==su(g[0])) continue;
            const longer=group([...g,x]);
            if (!longer) continue;
            table[i]=longer;
            h=h.filter(c=>c!==x);
            added=true;
            break;
          }
          if (added) break;
        }
        if (!added) {
          if (level===1 || !table.length || level===2 && rand()<.45) break;
          const result=rearrange(table,h,level===3?5:2);
          if (!result) break;
          table=result.table;
          h=result.hand;
        }
      }
      if (level===1) break;
    }
    return h.length===original.length?{draw:true}:{table};
  }
  return {start,play,choose,draft,check,move,group};
})();
if (typeof module==='object') module.exports=Machiavelli;
(() => {
  const $=id=>document.getElementById(id);
  const cfg=JSON.parse($('cfg').textContent), {game,t:T}=cfg;
  const mach=game==='machiavelli';
  const R=mach?Machiavelli:ItalianPairs;
  const board=$('board'), panel=$('rulesBox'), sty=$('sty'), view=deckView(cfg);
  const key='solicards-'+game+'-'+Soli.edition;
  const read=(k,fallback)=>{try{return JSON.parse(Soli.store.getItem(k))??fallback;}catch{return fallback;}};
  const write=(k,x)=>{try{Soli.store.setItem(k,JSON.stringify(x));}catch{}};
  const defaults=Object.fromEntries(cfg.options.map(o=>[o.id,o.def]));
  const rules={...defaults,...read(key+'-rules',{})}, look=read('solicards-look',{});
  let s,day='',seed,level=read(key+'-opt',2),timer,selected=[],signal='',notice='',hint=null;
  let edits=[],changed=false,sortSuit=true,showPlay=false,scroll=0,arrived=Soli.arrivals();
  const slot=()=>key+(day?'-today':'');
  const save=()=>write(slot(),{day,s,seed,edits,changed,sortSuit});
  const seats=CardReview.seats(cfg,mach?2:4,render,!mach), names=seats.names;
  const random=()=>day?(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296:Math.random();
  const draft=()=>edits.at(-1)||R.draft(s);
  function reset() {
    clearTimeout(timer);
    EndShow.reset();
    Computer.reset();
    changed=showPlay=false;
    if (s) arrived=Soli.arrivals();
    scroll=0;
    edits=[];
    clear();
  }
  function clear() {
    selected=[];
    hint=null;
    notice=signal='';
  }
  function deal(fresh=true) {
    Soli.round?.();
    reset();
     
    if (day && !fresh) seed=Number(day.replaceAll('-',''))+10+1000003*s.deal>>>0;
    const deck=Array.from({length:mach?104:40},(_,i)=>i);
    for (let i=deck.length-1;i;i--) {
      const j=Math.floor(random()*(i+1));
      [deck[i],deck[j]]=[deck[j],deck[i]];
    }
    s=R.start(game,deck,day?defaults:fresh?{...rules}:s.o,fresh?null:s);
    update();
  }
  function update() {
    seats.resize(s.hand.length);
    save();
    render();
    if (s.phase==='done' && day && s.winner!=null) Soli.finish(game,day);
    schedule();
  }
  function schedule() {
    clearTimeout(timer);
    if (showPlay) {
      timer=setTimeout(()=>{showPlay=false;render();schedule();},Computer.delay(1450));
    } else if (s.phase!=='done' && s.turn) {
      timer=Computer.schedule(()=>{
        if (panel.open || sty.open) return schedule();
        move(R.choose(s,day?2:level,random));
      },mach?1200:850,true);
    }
  }
  function move(m) {
    const human=!s.turn, turns=s.turns;
    if (!R.play(s,m)) return;
    if (human) Soli.played();
    showPlay=!mach && s.phase!=='done' && turns!==s.turns && !s.trick.length;
    clear();
    edits=[];
    changed=false;
    update();
  }
  const rank=c=>c%(mach?13:10), suit=c=>Math.floor(c%(mach?52:40)/(mach?13:10));
  const label=c=>view.label(rank(c),suit(c));
  function card(c,action='',no=false,mark=false,fresh=false) {
    const f=suit(c),r=rank(c),tag=action?'button':'span';
    const active=selected.includes(c), suggested=hint?.c===c || !!hint?.glow?.includes(c);
    const attrs=action?' data-act="'+action+'" data-c="'+c+'"'+(no?' disabled':'')+
      (mach?' aria-pressed="'+active+'"':''):'';
    const cls=(f%2?' red':'')+(r>9?' pic':'')+(active?' sel':'')+(no?' no':'')+(suggested||mark?' ita-mark':'')+(fresh?' drawn':'');
    const indices=mach?'<b>'+('A23456789'.split('').concat('10','J','Q','K')[r])+'</b><u>'+view.symbols[f]+'</u><em>'+(r>9?'':view.symbols[f])+'</em>':'';
    return '<'+tag+' class="card up'+cls+'" aria-label="'+label(c)+'"'+attrs+'><i class="face" style="--s:'+f+';--r:'+r+'">'+indices+'</i></'+tag+'>';
  }
  function button(action,text,disabled=false,active=false) {
    return '<button data-act="'+action+'"'+(disabled?' disabled':'')+(active?' class="ita-go"':'')+'>'+text+'</button>';
  }
  function backs(n) {
    return '<span class="ita-backs" aria-hidden="true">'+'<i class="back"></i>'.repeat(n)+'</span>';
  }
  function opponents() {
    const players=names.slice(1).map((name,i)=>{
      const p=i+1,n=s.hand[p].length;
      return '<div'+(p===s.turn && s.phase!=='done'?' class="ita-turn"':'')+'><span>'+name+' · '+n+'</span>'+backs(Math.min(n,13))+'</div>';
    });
    return '<div class="ita-seats">'+players.join('')+'</div>';
  }
  function pairs(mine) {
    const last=s.history.at(-1), done=s.phase==='done', pause=showPlay||done;
    let centre='',text='',actions='';
    if (s.phase==='trump') {
      text=mine?'Scegli la briscola':names[s.first]+' sceglie la briscola';
      if (mine) actions=view.pack.suits.map((name,i)=>button('trump'+i,name,false,hint?.trump===i)).join('');
    } else {
      const closed=pause && !s.trick.length && last;
      const trick=closed?last.trick:s.trick,call=closed?last.signal:s.signal;
      centre='<div class="ita-trick">'+trick.map(([p,c])=>'<div><small>'+names[p]+'</small>'+card(c,'',false,closed && last.winner===p)+'</div>').join('')+'</div>';
      if (trick.length && call) text=names[trick[0][0]]+' · '+call;
      if (closed) text=(text?text+' · ':'')+'Presa a '+names[last.winner];
      if (mine && !trick.length) {
        text=signal && !hint?'Gioca una carta per dire '+signal:'Puoi dare un segnale prima di giocare';
        actions=['Busso','Volo','Striscio'].map(x=>button(x,x,!s.hand[0].some(c=>R.signals(s,c).includes(x)),x===signal)).join('');
      }
      if (!text && mine) text=R.legal(s).length<s.hand[0].length?'Rispondi a '+view.suit(suit(s.trick[0][1])):'Gioca una carta';
    }
    const legal=mine && s.phase==='play'?R.legal(s).filter(c=>R.signals(s,c).includes(signal)):[];
    const hand=s.hand[0].map(c=>card(c,'play',!legal.includes(c))).join('');
    return {centre,text,actions,hand};
  }
  function melds(mine) {
    const d=mine?draft():{hand:s.hand[0],table:s.table};
    const last=s.last;
    let text='',actions='';
    const centre='<div class="ita-groups jumbo">'+d.table.map((g,i)=>{
      const valid=!!R.group(g);
      return '<div data-group="'+i+'" class="ita-group'+(valid?'':' ita-broken')+(hint?.add===i?' ita-goal':'')+(g.length>4?' ita-long':'')+'">'+
        g.map(c=>card(c,mine?'select':'',false,!edits.length && last?.added?.includes(c))).join('')+
        (mine?'<button data-act="add'+i+'" aria-label="Aggiungi al gruppo '+(i+1)+'"'+(selected.length?'':' disabled')+'>+</button>':'')+'</div>';
    }).join('')+'</div>';
    if (mine) {
      text=selected.length?'Scegli un gruppo o creane uno nuovo':edits.length?'Sistema i gruppi, poi premi Verifica':'Scegli le carte da giocare o pesca';
      if (last && last.p && !selected.length && !edits.length) text=names[last.p]+(last.draw?' ha pescato':last.added?' ha calato '+(last.added.length===1?'una carta':last.added.length+' carte'):' passa');
      const draw=!s.stock.length?'Passa':changed && s.o.penalty?'Pesca 3':'Pesca';
      actions=button('draw',draw,false,!!hint?.draw)+button('group','Crea gruppo',!selected.length,!!selected.length)+
        button('undo','Annulla',!edits.length && !selected.length)+button('check','Verifica',!edits.length,!!edits.length && !selected.length);
    }
    const order=c=>sortSuit?c%52:rank(c)*4+suit(c);
    const fresh=arrived(s.hand[0]);  
    const hand=d.hand.slice().sort((x,y)=>order(x)-order(y)).map(c=>card(c,mine?'select':'',false,false,fresh.has(c))).join('');
    return {centre,text,actions,hand};
  }
  function render() {
    if (!s) return;
    const done=s.phase==='done', mine=!s.turn&&!done&&!showPlay;
    board.classList.add('ita');
    const wide=board.clientWidth>720,flat=Soli.sideways();
    const available=Soli.height()-board.getBoundingClientRect().top-scrollY+Soli.spare()-49;
    const height=Math.max(flat?262:Math.min(466,Math.max(414,Soli.height()-178)),Math.min(720,available));
    const count=mach?(mine?draft().hand:s.hand[0]).length:s.hand[0].length;
    const per=wide||flat?(mach?13:10):(mach?7:5);
    const rows=Math.max(1,Math.min(flat?1:2,Math.ceil(count/per)));
    const columns=Math.max(per,Math.ceil(count/rows));
    const cw=Math.floor(Math.min((board.clientWidth-10)/per-4,(height*(flat?.33:rows===1?.32:.46))/rows/view.pack.ratio,wide?104:72));
    board.style.height=height+'px';
    board.style.setProperty('--cw',cw+'px');
    board.style.setProperty('--step',Math.min(cw+4,(board.clientWidth-12-cw)/Math.max(1,columns-1))+'px');
    board.style.setProperty('--handwidth',Math.min(board.clientWidth,(cw+4)*columns+8)+'px');
    view.layout(cw, mach && cw<84);
    board.classList.toggle('ita-two',mach && s.hand.length===2);
    const {centre,text,actions,hand}=mach?melds(mine):pairs(mine);
    const meta=mach?button('sort',sortSuit?'Per valore':'Per seme')+'<span>Mazzo · '+s.stock.length+'</span>':
      s.trump<0?'Prima carta a '+names[s.first]:'Briscola · '+view.suit(s.trump)+(s.maraffa!=null?' &nbsp; Maraffa · '+names[s.maraffa]:'');
    board.innerHTML=opponents()+'<div class="ita-meta">'+meta+'</div><div class="ita-middle">'+centre+'</div>'+
      '<div class="ita-msg" role="status">'+(notice||text||(done?'':mine?T.turn:'Tocca a '+names[s.turn]))+'</div>'+
      '<div class="ita-controls">'+actions+'</div><div class="ita-hand">'+hand+'</div>';
    const area=board.querySelector('.ita-middle');
     
    const middle=area.firstElementChild;
    if (!mach && middle?.childElementCount) {
      const n=middle.childElementCount;
      const gap=parseFloat(getComputedStyle(middle).gap);
      const width=area.clientWidth-14, space=area.clientHeight-14;
      let fit=0;
      for (let rows=1;rows<=n;rows++) {
        const cols=Math.ceil(n/rows);
        const w=(width-gap*(cols-1))/cols;
        if (w<70 && rows<n) continue;
        const h=(space-gap*(rows-1))/rows-24;
        fit=Math.max(fit,Math.min(w,h/view.pack.ratio));
      }
      middle.style.setProperty('--cw',Math.floor(Math.max(28,Math.min(cw,fit)))+'px');
    }
    if (mach && middle) {
       
      const [most,least]=wide?[76,46]:flat?[46,34]:[48,37];
      for (let w=most;;w-=2) {
        middle.style.setProperty('--cw',w+'px');
        if (w<=least || area.scrollHeight<=area.clientHeight+1) break;
      }
      const spots=box=>[...box.querySelectorAll('.card')].map(e=>[e,e.offsetLeft,e.offsetTop]);
      for (const g of middle.children) Soli.faces(spots(g),g.querySelector('.card').offsetWidth);
      Soli.faces(spots(board.querySelector('.ita-hand')),cw);
    }
    area.scrollTop=mach?scroll:0;
    area.onscroll=()=>{scroll=area.scrollTop;};
    $('scoreline').textContent=mach?names[0]+' · '+count+(count===1?' carta':' carte'):
      'Noi '+s.totals[0]+' · Loro '+s.totals[1]+' · Si arriva a '+s.o.target;
    board.dataset.turn=done?'end':mine?'me':'computer';
    if (mach && s.last?.added && !edits.length && !selected.length) {
      const i=s.table.findIndex(g=>g.some(c=>s.last.added.includes(c)));
      if (i>=0) focusGroup(i);
    }
    $('hint').disabled=!mine;
    const past=!mach && !done && s.history.at(-1);
    Computer.review(past ? () => CardReview.last(past.trick,past.winner,names,c=>CardReview.mini(rank(c),suit(c),label(c))) : null);
    if (done) result();
  }
  function result() {
    const final=s.winner!=null, won=final?s.winner===0:s.score.total[0]>s.score.total[1];
    const reason=mach?(s.winner<0?'Stesso numero di carte':!s.hand[s.winner].length?
      s.winner?names[s.winner]+' ha chiuso':'Hai finito le carte':names[s.winner]+' · Meno carte in mano'):
      (s.last>=0?'Ultima presa · '+names[s.turn]:'Chiamata · '+(s.winner?'Loro':'Noi'))+' · '+s.totals.join(' a ');
    $('endh').textContent=final?s.winner<0?'Pareggio':won?T.won:T.lost:T.handEnd;
    const labels={prese:'Prese',ultima:'Ultima presa',maraffa:'Maraffa'};
    const row=(head,cells)=>'<tr><th>'+head+'</th>'+cells.map(n=>'<td>'+n+'</td>').join('')+'</tr>';
    const detail=mach?names.map((n,p)=>row(n,[s.hand[p].length])).join(''):
      row('Mano '+s.deal,['Noi','Loro'])+Object.entries(s.score.row).map(([k,v])=>row(labels[k],v)).join('')+
        row('Punti',s.score.total)+row('Partita',s.totals);
    $('endb').innerHTML='<table>'+(mach?'<caption>Carte rimaste</caption>':'')+detail+'</table>';
    $('endgo').textContent=final?T.again:T.next;
    $('endgo').onclick=()=>final && day?open(''):deal(final);
    CardReview.show(T,reason,won,'',!final);
  }
  function focusGroup(i) {
    const area=board.querySelector('.ita-middle'), g=board.querySelector('[data-group="'+i+'"]');
    if (!g) return;
    if (g.offsetTop<area.scrollTop || g.offsetTop+g.offsetHeight>area.scrollTop+area.clientHeight)
      area.scrollTop=g.offsetTop-5;
    scroll=area.scrollTop;
  }
  function edit(d) {
    edits.push(d);
    changed=true;
    clear();
    save();
    render();
  }
  board.onclick=e=>{
    const b=e.target.closest('button[data-act]');
    if (!b || b.disabled) return;
    const a=b.dataset.act,c=+b.dataset.c;
    if (a==='sort') {sortSuit=!sortSuit;save();return render();}
    if (s.turn || s.phase==='done' || showPlay) return;
    notice='';
    if (!(a==='select' && hint?.glow?.includes(c))) hint=null;  
    if (a==='play') return move({c,signal});
    else if (a.startsWith('trump')) return move({trump:+a.slice(5)});
    else if (a==='select') {
      selected=selected.includes(c)?selected.filter(x=>x!==c):[...selected,c];
    } else if (a==='group' || a.startsWith('add')) {
      const d=structuredClone(draft()), first=selected[0];
      if (!R.move(d,selected,a==='group'?d.table.length:+a.slice(3))) return;
      edit(d);
      return focusGroup(d.table.findIndex(g=>g.includes(first)));
    } else if (a==='undo') {
      if (!selected.length) edits.pop();
      clear();
      save();
    } else if (a==='draw') return move({draw:true,abandon:changed});
    else if (a==='check') {
      const d=draft(), r=R.check(s,d.table);
      if (!r.error && !selected.length) return move({table:d.table});
      notice=selected.length?'Sposta le carte scelte o deselezionale':r.error==='empty'?'Aggiungi almeno una carta dalla mano':'Completa il gruppo segnato';
      render();
      return focusGroup(r.bad);
    } else signal=signal===a?'':a;
    render();
  };
  $('hint').onclick=()=>{
    if (s.turn || showPlay || s.phase==='done') return;
    clear();
    hint=R.choose(s,3,()=>.5);
    if (mach && !hint.draw) {
       
      const own=s.hand[0], old=draft().table, group=hint.table.find(g=>g.some(c=>own.includes(c)) && !old.some(o=>o.length===g.length && o.every(c=>g.includes(c))));
      const add=old.findIndex(o=>o.length<group.length && o.every(c=>group.includes(c)));
      hint={glow:add<0?group:group.filter(c=>own.includes(c)),add};
      Soli.speak(hint.glow.map(label).join(', '));
    } else if (mach) Soli.speak(s.stock.length?'Pesca':'Passa');
    else if (s.phase==='trump') Soli.speak(view.suit(hint.trump));
    else {
      signal=hint.signal||'';
      Soli.speak(label(hint.c)+(signal?' · '+signal:''));
    }
    render();
  };
  $('new').onclick=()=>{
    if (day) return open('');
    if (s.winner!=null || (!s.turns && !edits.length && !(s.deal>1))) return deal();
    clearTimeout(timer);
    Soli.confirmNew(T,()=>deal(),'',schedule);
  };
  $('opt').onchange=()=>{level=+$('opt').value;write(key+'-opt',level);};
  $('rules').onclick=()=>{
    panel.innerHTML=PackControls.rules(cfg.options,rules,T);
    panel.showModal();
  };
  panel.onchange=({target:b})=>{
    if (!b.dataset.o) return;
    rules[b.dataset.o]=b.type==='checkbox'?b.checked:+b.value;
    write(key+'-rules',rules);
  };
  panel.onclick=e=>{if (e.target===panel || e.target.closest('.done')) panel.close();};
  function paint() {
    for (const k of ['cards','back','table']) if (look[k]) document.documentElement.dataset[k]=look[k];
    view.dress();
    render();
  }
  sty.innerHTML=PackControls.swatches(T);
  sty.onclick=e=>{
    const b=e.target.closest('[data-k]');
    if (!b) {if (e.target===sty) sty.close();return;}
    look[b.dataset.k]=b.dataset.v;
    write('solicards-look',look);
    paint();
  };
  paint();
  view.palette(paint);
  $('style').onclick=()=>{
     
    if (!mach) Soli.styleRow('back',true);
    sty.showModal();
  };
  if ($('printHand')) $('printHand').onclick=()=>window.print();
  const challenge=Soli.challenge(T,null,()=>({
    started:!!(s?.turns || edits.length || s?.deal>1),
    resume:read(key)?.s?.turns && read(key).s.winner==null?()=>open(''):null
  }));
  function open(date) {
    reset();
    day=date;
    const url=new URL(location.href);
    if (day) url.searchParams.set('daily',''); else url.searchParams.delete('daily');
    try { history.replaceState(history.state,'',url); } catch {   }
    $('opt').disabled=!!day;
    $('opt').value=day?2:level;
    $('day').setAttribute('aria-pressed',String(!!day));
    const data=read(slot());
    if (data?.day===day && data.s?.game===game) {
      ({s,seed,edits,changed,sortSuit}=data);
      Soli.round?.(s.turns || edits.length);
      update();
    } else {
      seed=Number(day.replaceAll('-',''))+(mach?30:10);
      deal();
    }
    challenge(day);
  }
  $('day').onclick=()=>open(day===Soli.dealDate()?'':Soli.dealDate());
  addEventListener('resize',render);
  open(new URLSearchParams(location.search).has('daily')?Soli.dealDate():'');
})();
