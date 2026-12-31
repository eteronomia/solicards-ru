 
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
 
 
var Maexchen = (() => {
  const range=n => Array.from({length:n},(_,i) => i);
   
  const ORDER=[31,32,41,42,43,51,52,53,54,61,62,63,64,65,11,22,33,44,55,66,21], TOP=ORDER.length-1;
  const rank=n => ORDER.indexOf(n);
   
  const value=([a,b]) => 10*Math.max(a,b)+Math.min(a,b);
   
  function rules({lives=5,same=0}={}) { return {lives:lives===3 ? 3 : 5,same:same ? 1 : 0,key:[lives===3 ? 3 : 5,same ? 1 : 0].join('-')}; }
  const alive=S => range(S.lives.length).filter(p => S.lives[p]>0);
  function after(S,p) { do p=(p+1)%S.lives.length; while (!S.lives[p]); return p; }
  const begin=(S,first) => Object.assign(S,{turn:first,phase:'throw',dice:null,said:null,log:[],show:null,round:(S.round||0)+1});
  function start(o={}) {
    const r=rules(o), n=o.players||3;
    return begin({o,r,lives:Array(n).fill(r.lives),out:[],end:false,round:0},(o.first||0)%n);
  }
   
  const higher=(r,said,n) => rank(n)>=0 && (!said || rank(n)>rank(said.n) || r.same===1 && n===said.n);
   
  const open=S => ORDER.some(n => higher(S.r,S.said,n));

   
  function play(S,move,random=Math.random) {
    if (S.end) return false;
    if (move==='next') {
      if (!S.show) return false;
      const {loser}=S.show;
      if (!--S.lives[loser]) S.out.push(loser);
      const left=alive(S);
      if (left.length===1) { S.end=true; S.winner=left[0]; return true; }
       
      begin(S,S.lives[loser] ? loser : after(S,loser));
      return true;
    }
    if (S.show) return false;
    if (move==='throw') {
      if (S.phase==='say' || S.phase==='answer' && !open(S)) return false;
      S.dice=[1+Math.floor(random()*6),1+Math.floor(random()*6)]; S.phase='say';
      return true;
    }
    if (move==='lift') {
      if (S.phase!=='answer') return false;
      const real=value(S.dice), right=rank(real)>=rank(S.said.n);
      S.show={by:S.turn,said:{...S.said},real,right,loser:right ? S.turn : S.said.p};
      return true;
    }
    if (S.phase!=='say' || !higher(S.r,S.said,move)) return false;
    S.said={p:S.turn,n:move}; S.log.push(S.said);
    S.turn=after(S,S.turn); S.phase='answer';
    return true;
  }
  const last=S => !!S.show && S.lives[S.show.loser]===1;
   
  const ranks=S => [S.winner,...S.out.slice().reverse()];

   
   
  const view=S => ({r:S.r,phase:S.phase,own:S.phase==='say' ? value(S.dice) : null,said:S.said && {...S.said},before:S.log.length>1 ? S.log.at(-2).n : null,players:alive(S).length});
  const CHANCE=ORDER.map(n => (n%11 ? 2 : 1)/36);
   
  const above=n => { let s=0; for (let k=rank(n)+1;k<=TOP;k++) s+=CHANCE[k]; return s; };

   
   
  const LIES=[.34,.24,.17,.12,.08,.05];
  const lies=s => { const m=TOP-s, a=LIES.slice(0,m), sum=a.reduce((x,y) => x+y,0); return a.map(x => x/sum); };
  const doubt=n => n===21 ? 1 : .04+.8/(1+Math.exp((above(n)-.3)*11));
   
  function lied(n,s) { const k=rank(n)-s-1, l=(s<0 ? 0 : 1-above(ORDER[s]))*(lies(s)[k]||.01); return l/(l+CHANCE[rank(n)]); }

   
 
  const plans={};
  function plan(players) {
    if (plans[players]) return plans[players];
    const loss={[TOP]:[1,...Array(players-1).fill(0)]};
    for (let s=TOP-1;s>=-1;s--) {
      const low=1-(s<0 ? 1 : above(ORDER[s])), list=lies(s), row=Array(players).fill(0);
      row[0]=low*Math.min(...range(TOP-s).map(i => cost(loss,s+1+i,-1)));
      for (let k=s+1;k<=TOP;k++) row[0]+=CHANCE[k]*Math.min(...range(TOP-s).map(i => cost(loss,s+1+i,k)));
      for (let j=1;j<players;j++) for (let i=0;i<TOP-s;i++) {
        const n=s+1+i, p=low*(list[i]||0)+CHANCE[n];  
        row[j]+=p*(j===players-1 ? answer(loss,n,s).best : (1-doubt(ORDER[n]))*loss[n][j+1]);
      }
      loss[s]=row;
    }
    return plans[players]=loss;
  }
   
  const cost=(loss,n,k) => { const q=doubt(ORDER[n]); return q*(k<n ? 1 : 0)+(1-q)*loss[n][1]; };
   
  function answer(loss,n,s) { const lift=1-lied(ORDER[n],s), go=loss[n][0]; return {lift,go,best:n===TOP ? lift : Math.min(lift,go)}; }
  function full(V,random) {
    const loss=plan(V.players), s=V.said ? rank(V.said.n) : -1;
    if (V.phase==='answer') { const a=answer(loss,s,V.before ? rank(V.before) : -1); return s===TOP || a.lift+(random()-.5)*.06<a.go ? 'lift' : 'throw'; }
    const k=rank(V.own); let best=2, move=null;
    for (let n=s+1;n<=TOP;n++) { const c=cost(loss,n,k)+random()*.05; if (c<best) { best=c; move=ORDER[n]; } }
    return move;
  }
   
  function simple(V,random) {
    const s=V.said ? rank(V.said.n) : -1;
    if (V.phase==='answer') return s===TOP || random()<(above(V.said.n)<.3 ? .8 : above(V.said.n)<.5 ? .35 : .05) ? 'lift' : 'throw';
    return rank(V.own)>s ? V.own : ORDER[Math.min(TOP,s+1+Math.floor(random()*3))];
  }
   
  function careless(V,random) {
    const s=V.said ? rank(V.said.n) : -1, any=() => ORDER[s+1+Math.floor(random()*(TOP-s))];
    if (V.phase==='answer') return s===TOP || random()<.22 ? 'lift' : 'throw';
    return random()<.3 ? any() : rank(V.own)>s ? V.own : ORDER[s+1];
  }
   
   
   
  const tables=new Map();
  function claims(players,s,same) {
    const key=[players,s,same].join('/');
    if (tables.has(key)) return tables.get(key);
    const loss=plan(players), moves=range(TOP+1).filter(n=>n>s || same && n===s);
    const bids=ORDER.map(()=>0), falseBids=bids.slice();
    const rows=CHANCE.map((prob,k)=>{
      const costs=moves.map(n=>{
        const reply=answer(loss,n,s);
        const ask=n===TOP?1:.18*doubt(ORDER[n])+.82/(1+Math.exp(25*(reply.lift-reply.go)));
        return ask*Number(k<n)+(1-ask)*loss[n][1];
      });
      const best=Math.min(...costs);
      const weights=costs.map(c=>Math.exp((best-c)*42)), sum=weights.reduce((a,b)=>a+b,0);
      moves.forEach((n,j)=>{
        const likelihood=prob*weights[j]/sum;
        bids[n]+=likelihood;
        if (n>k) falseBids[n]+=likelihood;
      });
      return {weights,sum};
    });
    const result={rows,bluff:bids.map((x,i)=>x?falseBids[i]/x:0)};
    tables.set(key,result);
    return result;
  }
  function anticipate(V,random) {
    const s=V.said?rank(V.said.n):-1;
    if (V.phase==='say') {
       
       
      if (s<0 && random()<.7) return V.own;
      const {weights,sum}=claims(V.players,s,V.r.same).rows[rank(V.own)];
      let target=random()*sum;
      const start=s<0?0:s+Number(!V.r.same);
      for (let j=0;j<weights.length;j++) if ((target-=weights[j])<=0) return ORDER[start+j];
      return ORDER[TOP];
    }
    if (s===TOP) return 'lift';
    const before=V.before?rank(V.before):-1;
    const bluff=claims(V.players,before,V.r.same).bluff[s];
    const expected=.8*bluff+.2*lied(V.said.n,before);
    return 1-expected<plan(V.players)[s][0]?'lift':'throw';
  }
   
  function choose(V,level,random=Math.random) {
    if (V.phase==='throw') return 'throw';
     
    if (V.phase==='say' && V.r.same && V.said && (V.said.n===21 || V.own===V.said.n)) return V.said.n;
    const gear=Levels.gear('maexchen',level,random);
    if (gear===4) return anticipate(V,random);
    return (gear===3 ? full : gear===2 ? simple : careless)(V,random);
  }
  return {ORDER,rules,start,play,higher,open,rank,value,last,alive,after,ranks,view,above,lied,choose,plan,gears:{full,simple,careless}};
})();
if (typeof module!=='undefined') module.exports=Maexchen;
 
var Cup = (() => {
   
   
  const R=46, r=38, H=70, K=.375, X=50, TOP=16, LOW=TOP+H;
  const at=h => ({y:LOW-H*h,r:R-(R-r)*h}), slope=(R-r)/(H/K), side=Math.sqrt(1-slope*slope), n=x => +x.toFixed(2);
  const edge=(h,s) => { const e=at(h); return n(X+s*e.r*side)+' '+n(e.y-K*e.r*slope); };
  const arc=(h,s,sweep) => { const e=at(h); return 'A'+n(e.r)+' '+n(e.r*K)+' 0 0 '+sweep+' '+edge(h,s); };
   
  const strip=(a,b) => 'M'+edge(a,-1)+arc(a,1,0)+'L'+edge(b,1)+arc(b,-1,1)+'Z';
  const oval=(h,k,fill,more='') => { const e=at(h); return '<ellipse cx="'+X+'" cy="'+n(e.y)+'" rx="'+n(e.r*k)+'" ry="'+n(e.r*k*K)+'" fill="'+fill+'"'+more+'/>'; };
  const box='0 0 100 108';
  const draw=id => '<radialGradient id="'+id+'s"><stop offset=".55" stop-color="#000" stop-opacity=".5"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>'+
    '<linearGradient id="'+id+'b"><stop stop-color="#4a2510"/><stop offset=".2" stop-color="#8d5229"/><stop offset=".4" stop-color="#b87a45"/><stop offset=".68" stop-color="#87502a"/><stop offset="1" stop-color="#3b1c0b"/></linearGradient>'+
    '<linearGradient id="'+id+'t" x2="1" y2=".5"><stop stop-color="#c58a54"/><stop offset="1" stop-color="#8a532d"/></linearGradient>'+
    '<ellipse cx="'+(X+3)+'" cy="'+n(LOW+3)+'" rx="'+(R+4)+'" ry="'+n((R+4)*K)+'" fill="url(#'+id+'s)"/>'+
    '<path d="M'+edge(0,-1)+arc(0,1,0)+'L'+edge(1,1)+arc(1,-1,1)+'Z" fill="url(#'+id+'b)"/>'+
    '<path d="'+strip(0,.13)+'" fill="#2c1306" fill-opacity=".42"/><path d="M'+edge(.065,-1)+arc(.065,1,0)+'" fill="none" stroke="#e8c08c" stroke-width="1.1" stroke-dasharray="3.6 2.6"/>'+
    '<path d="'+strip(.86,.9)+'" fill="#2c1306" fill-opacity=".3"/>'+
    oval(1,1,'#5d3216')+oval(1,.95,'url(#'+id+'t)')+oval(1,.74,'none',' stroke="#6d3d1d" stroke-width="1.2"')+oval(1,.7,'none',' stroke="#e0ab74" stroke-width=".7"');
  const symbol=() => '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><symbol id="cup" viewBox="'+box+'">'+draw('cup')+'</symbol></svg>';
  const use='<svg class="beaker" viewBox="'+box+'" aria-hidden="true"><use href="#cup"/></svg>';
  return {box,draw,symbol,use};
})();
if (typeof module!=='undefined') module.exports=Cup;

 
var CupTable = (id,refresh) => {
  const $=x=>document.getElementById(x), cfg=JSON.parse($('cfg').textContent), T=cfg.t, board=$('board'), KEY='solicards-'+id+'-'+Soli.edition;
  const read=(k,d)=>{ try { return JSON.parse(Soli.store.getItem(k))??d; } catch { return d; } };
  const write=(k,v)=>{ try { Soli.store.setItem(k,JSON.stringify(v)); } catch {} };
  const rules={...Object.fromEntries(cfg.options.map(o=>[o.id,o.def])),...read(KEY+'-rules',{})};
  const look={table:'green',back:'red',cards:'classic',...read('solicards-look',{})};
  const quiet=matchMedia('(prefers-reduced-motion: reduce)');
  const say=(text,...values)=>values.reduce((s,v)=>s.replace('{}',()=>v),text);
  const seats=EndShow.boardSeats(T,()=>[T.you,...[1,2,3,4].map(p=>T.cpu+' '+p)],refresh);
  const name=(p,n)=>seats.name(p,p ? T.cpu+(n>2 ? '\u00a0'+p : '') : T.you);
  const face=n=>['','5','19','159','1379','13579','134679'][n].split('').map(x=>'<i style="grid-area:'+(1+Math.floor((x-1)/3))+' / '+(1+(x-1)%3)+'"></i>').join('');
   
  $('scoreline')?.remove(); $('last-move')?.remove();

   
  let run=0, timer; const STOP={};
  const wait=ms=>{ const mine=run; return new Promise((ok,stop)=>{ timer=setTimeout(()=>mine===run ? ok() : stop(STOP),Computer.delay(ms)); }); };
  const follow=f=>f().catch(e=>{ if (e!==STOP) throw e; });
  const stop=()=>{ run++; clearTimeout(timer); };

  let level=read(KEY+'-opt',2);
  $('opt').value=level; $('opt').onchange=()=>{ level=+$('opt').value; write(KEY+'-opt',level); };
  const panel=$('rulesBox');
  $('rules').onclick=()=>{
    panel.innerHTML='<h2>'+T.rules+'</h2>'+cfg.options.map(o=>
      '<label class="opt"><span>'+o.label+(o.note ? '<small>'+o.note+'</small>' : '')+'</span><select data-o="'+o.id+'">'+o.values.map((v,i)=>
        '<option value="'+v+'"'+(v===rules[o.id] ? ' selected' : '')+'>'+o.names[i]+'</option>').join('')+'</select></label>'
    ).join('')+'<p class="note">'+T.rulesNote+'</p><button class="done">'+T.done+'</button>';
    seats.edit(panel); panel.showModal();
  };
  panel.onchange=({target:b})=>{ if (!b.dataset.o) return; rules[b.dataset.o]=+b.value; write(KEY+'-rules',rules); };
  panel.onclick=e=>{ if (e.target===panel || e.target.closest('.done')) panel.close(); };
  const root=document.documentElement, sty=$('sty'), paint=()=>{ for (const k in look) root.dataset[k]=look[k]; }; paint();
  sty.innerHTML='<div data-row="table">'+['green','blue','wine','night'].map(x=>'<button type="button" class="sw sw-table" data-k="table" data-v="'+x+'" aria-label="'+T.styles.table+' · '+T.styles[x]+'"></button>').join('')+'</div>';
  sty.onclick=ev=>{ const b=ev.target.closest('button'); if (!b) { if (ev.target===sty) sty.close(); return; } look[b.dataset.k]=b.dataset.v; write('solicards-look',look); paint(); };
  $('style').onclick=()=>sty.showModal();
   
  function finish(places,line,again) {
    document.querySelector('dialog[open]:not(#rulesBox)')?.close();
    const n=places.length, won=places[0]===0;
    $('endh').textContent=won ? T.won : T.lost;
    $('endb').innerHTML='<table>'+places.map((p,i)=>'<tr><th>'+T.places.split(' ')[i]+'</th><td class="'+(i ? '' : 'got')+'">'+name(p,n)+'</td></tr>').join('')+'</table>';
    $('end').querySelector('.fan')?.remove(); $('endgo').textContent=T.again; $('endgo').onclick=again;
    EndShow.review(T,line,{won});
  }
  const clear=()=>{ stop(); EndShow.reset(); Computer.reset(); $('end').hidden=true; board.closest('.desk').inert=false; };
  return {$,T,cfg,board,KEY,read,write,rules,quiet,say,name,face,wait,follow,stop,finish,clear,level:()=>level};
};
 
 
(() => {
  const M=Maexchen, {$,T,board,KEY,read,write,rules,quiet,say,name,face,wait,follow,stop,finish,clear,level}=CupTable('maexchen',()=>render());
   
  let S=read(KEY)?.S, pick=null, up=false, places=[], keys;
  Soli.round?.(S && (S.round>1 || S.log.some(c=>!c.p) || !S.turn && S.phase==='say'));
  if (!Array.isArray(S?.lives) || S.r?.key!==M.rules(S.o).key) S=M.start({...rules});  
  const player=p=>name(p,S.lives.length), call=n=>n===21 ? T.top : String(n);
  const two=(n,state='')=>[Math.floor(n/10),n%10].map(d=>'<span class="die'+state+'" role="img" aria-label="'+d+'">'+face(d)+'</span>').join('');
  const mine=phase=>!S.end && !S.show && !S.turn && S.lives[0]>0 && (!phase || S.phase===phase);

  board.innerHTML=Cup.symbol()+'<div class="seats"></div><div class="middle"><div class="slip"><span class="by"><small></small><b></b></span><span class="amount"></span><span class="found"><small></small><b></b></span></div></div>'+
    '<p id="msg" role="status"></p><div class="own"><div class="who"><b></b><span class="left"></span></div><div class="mine spot">'+Cup.use+'<div class="dice"></div></div><span class="said"></span></div>'+
    '<div class="ladder" role="group">'+M.ORDER.map(n=>'<button data-n="'+n+'">'+n+'</button>').join('')+'</div>'+
    '<div class="throw"><button id="cast"></button><button id="lift"></button><button id="say" hidden></button><button id="next" hidden></button></div>';
  const one=s=>board.querySelector(s);
  one('.by small').textContent=T.lastSaid; one('.found small').textContent=T.under; one('.ladder').ariaLabel=T.which;

  function seats() {
    const n=S.lives.length;
    if (places.length===n) return;
    one('.seats').innerHTML=Array.from({length:n-1},()=>'<div class="seat"><div class="who"><b></b><span class="left"></span></div><div class="spot"><div class="dice"></div>'+Cup.use+'</div><span class="said"></span></div>').join('');
    one('.seats').style.setProperty('--others',n-1); board.dataset.players=n;
    places=[one('.own'),...board.querySelectorAll('.seat')].map(e=>({e,who:e.querySelector('.who b'),left:e.querySelector('.left'),dice:e.querySelector('.dice'),said:e.querySelector('.said')}));
  }
  function message() {
    const {show,said,turn,phase}=S;
    if (show) {
      const {by,real,right,loser}=show;
      if (!up) return by ? say(T.lifts,player(by)) : T.youLift;
      const out=S.lives[loser]===(S.end ? 0 : 1);
      return (real===show.said.n ? say(T.wasTrue,call(real)) : say(right ? T.wasMore : T.wasFalse,call(show.said.n),call(real)))+' '+(loser ? say(out ? T.outNow : T.losesLife,player(loser)) : out ? T.youOut : T.youLoseLife);
    }
    if (phase==='throw') return turn ? say(T.startsNow,player(turn)) : T.youStart;
    if (phase==='say') {
      if (turn) return say(said ? T.believes : T.throws,player(turn));
      const own=M.value(S.dice);
      return !said ? say(T.have,call(own)) : say(M.higher(S.r,said,own) ? T.haveMore : T.haveLess,call(own),call(said.n));
    }
    if (!turn) return M.open(S) ? say(T.saysAsk,player(said.p),call(said.n)) : say(T.saysTop,player(said.p));
    return said.p ? say(T.saysNext,player(said.p),call(said.n),player(turn)) : say(T.youSaid,call(said.n),player(turn));
  }
  function render() {
    const from=one('.has .beaker')?.getBoundingClientRect();
    seats();
    const {show,end,r,said}=S, me=mine(), saying=mine('say'), at=show ? show.by : S.turn, own=saying ? M.value(S.dice) : 0;
    board.classList.toggle('up',!!show || saying); board.classList.toggle('counted',up);
    places.forEach(({e,who,left,dice,said:slip},p)=>{
      const have=S.lives[p]+(end && show.loser===p ? 1 : 0), losing=up && show?.loser===p, last=S.log.findLast(b=>b.p===p), lifts=show?.by===p;
      e.classList.toggle('on',!show && !end && S.turn===p); e.classList.toggle('out',!have); e.classList.toggle('losing',losing); e.classList.toggle('has',at===p);
      who.textContent=player(p);
      if (left.dataset.n!==have+'-'+losing) {
        left.dataset.n=have+'-'+losing; left.setAttribute('role','img'); left.setAttribute('aria-label',have ? have===1 ? T.lifeLeft : say(T.livesLeft,have) : T.outOf);
        left.innerHTML=Array.from({length:r.lives},(_,i)=>'<i class="'+(i>=have ? 'gone' : losing && i===have-1 ? 'going' : '')+'"></i>').join('');
      }
       
      dice.innerHTML=lifts ? two(show.real,up ? show.right ? ' hit' : ' wrong' : '') : !p && saying ? two(own) : '';
      slip.className='said'+(lifts ? ' calls' : last ? last===S.log.at(-1) ? ' now' : '' : ' none');
      slip.textContent=lifts ? T.liftWord : last ? last.n : '\u00a0';
    });
    const last=show ? show.said : said;
    one('.slip').classList.toggle('empty',!last);
    one('.by b').textContent=last ? player(last.p) : T.noneYet;
    one('.amount').innerHTML=last ? '<b>'+last.n+'</b><span class="pair">'+two(last.n)+'</span>' : '';
    one('.found').hidden=!show; one('.found b').textContent=show ? show.real : '';
    const text=message(); if ($('msg').textContent!==text) $('msg').textContent=text;
     
    board.querySelectorAll('.ladder button').forEach(b=>{
      const n=+b.dataset.n;
      b.disabled=!saying || !M.higher(r,said,n); b.setAttribute('aria-pressed',saying && n===pick);
      b.classList.toggle('low',!!last && !M.higher(r,last,n)); b.classList.toggle('yours',n===own); b.classList.toggle('last',!!last && n===last.n);
    });
    const over=!!show && M.last(S) && M.alive(S).length===2, out=!S.lives[0] && !end, answer=S.phase==='answer', open=M.open(S);
    $('say').hidden=!saying; $('next').hidden=!show && !out;
    $('cast').hidden=saying || !!show || out || me && answer && !open; $('lift').hidden=saying || !!show || out || me && !answer;
    $('cast').textContent=me && !answer ? T.throwNow : T.yes; $('cast').disabled=!me || answer && !open;
    $('lift').textContent=me && !open ? T.liftIt : T.no; $('lift').disabled=!me || !answer;
    $('say').textContent=say(T.sayIt,pick ? call(pick) : ''); $('say').disabled=!pick;
    $('next').textContent=out || over ? T.toEnd : T.nextRound; $('next').disabled=!out && !up;
    board.dataset.turn=me || show && up && !end && !out && !over ? 'me' : end ? 'end' : '';
     
    const cup=one('.has .beaker'), to=cup.getBoundingClientRect();
    if (from && !show && !quiet.matches && (Math.abs(from.x-to.x)>4 || Math.abs(from.y-to.y)>4)) cup.animate([{translate:(from.x-to.x)+'px '+(from.y-to.y)+'px'},{translate:'0px 0px'}],{duration:480,easing:'cubic-bezier(.3,.6,.3,1)'});
    if (keys && board.dataset.turn==='me' && (document.activeElement===document.body || document.activeElement?.disabled || document.activeElement?.hidden))
      ['next','say','cast','lift'].map($).find(b=>!b.hidden && !b.disabled)?.focus({preventScroll:true});
  }
  function shake() {
    if (quiet.matches) return;
    if (!S.turn) places[0].dice.querySelectorAll('.die').forEach((d,i)=>d.animate([{rotate:'-95deg',scale:'.8'},{rotate:'18deg',scale:'1.06'},{rotate:'0deg'}],300+i*40));
    else places[S.turn].e.querySelector('.beaker').animate([{rotate:'0deg'},{rotate:'-9deg',translate:'-3px -5px'},{rotate:'8deg',translate:'3px -5px'},{rotate:'-9deg',translate:'-3px -5px'},{rotate:'8deg',translate:'3px -4px'},{rotate:'0deg'}],{duration:620});
  }
  const save=()=>write(KEY,{S});
  const closing=()=>finish(M.ranks(S),M.ranks(S).map((p,i)=>(T.places.split(' ')[i]+' '+player(p)).replaceAll(' ','\u00a0')).join(' · '),fresh);
   
  function propose() { if (mine('say')) { const own=M.value(S.dice); pick=M.higher(S.r,S.said,own) ? own : M.ORDER.find(n=>M.higher(S.r,S.said,n)); } }
  function act(m) { if (!M.play(S,m)) return; propose(); save(); render(); if (m==='throw') shake(); go(); }
  function next() { up=false; act('next'); }
   
  function go() {
    stop(); Computer.cancel();
    if (S.end) return closing();
    if (S.show) return follow(showdown);
    if (S.turn) follow(async()=>{
      const search=level()===4 ? Computer.reply(M,M.view(S),4) : null;
      await wait(search ? 1100 : S.phase==='answer' ? 2100 : 1500);
      act(search ? await search : M.choose(M.view(S),level()));
    });
  }
   
  async function showdown() {
    if (!up) { render(); await wait(quiet.matches ? 900 : 1600); up=true; render(); }
    const over=M.last(S) && M.alive(S).length===2;
    if (!over && S.lives[0]) return;
    await wait(over ? 1800 : 3800);
    if (over) { M.play(S,'next'); save(); render(); closing(); } else next();
  }
  function rest() {
    stop(); Computer.cancel();
    while (!S.end) M.play(S,S.show ? 'next' : M.choose(M.view(S),level()));
    up=true; save(); render(); closing();
  }
  board.onclick=e=>{
    const b=e.target.closest('button');
    if (!b || b.disabled) return;
    keys=!e.detail;
    if (b.id==='next') return S.lives[0] ? next() : rest();
    if (!mine()) return;
    Soli.played();
    if (b.dataset.n) { pick=+b.dataset.n; render(); }
    else act(b.id==='cast' ? 'throw' : b.id==='lift' ? 'lift' : pick);
  };
  function fresh() {
    Soli.round?.();
    clear();
    const n=rules.players, first=S.end && S.lives.length===n ? ((S.o.first||0)+1)%n : 0;  
    S=M.start({...rules,first}); up=false; pick=null; save(); render(); go();
  }
  $('new').onclick=()=>{ if (S.end || !S.log.length && S.round===1 && S.phase==='throw') fresh(); else Soli.confirmNew(T,fresh); };
  if (S.show) up=true;
  propose(); render(); go();
})();
