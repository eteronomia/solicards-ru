 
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
 
 
 
function hintButtonFor(cfg, request, show, clear, spend, lost, said, { found, file } = {}) {
  const hint = document.getElementById('hint'), joker = document.getElementById('use-joker');
  const message = document.getElementById('hint-message');
  let worker, searching = false, line = [], walked;
  const scripts = cfg.rules;
   
  function ready() {
    if (worker || document.hidden) return;
    try {
      const next = worker = new Worker(cfg.hints);
      next.onerror = () => { if (worker === next) cancel(); };
      next.postMessage({ warm:true, scripts, ways:file?.() });
    } catch { worker = null; }
  }
   
  const fetched = new Set();
  const keep = (address) => { if (address && !fetched.has(address)) { fetched.add(address); fetch(address).catch(() => fetched.delete(address)); } };
  addEventListener('load', () => { setTimeout(ready, 1200); setTimeout(() => { keep(cfg.hints); keep(file?.()); }, 3000); }, { once:true });
   
   
  function say(text, calm) {
    if (message.textContent === text) return;
    message.textContent = text;
    message.classList.toggle('speaking', !!text);
    message.classList.toggle('calm', !!calm);
    if (text && !calm) said?.();
  }
  function cancel() {
    worker?.terminate();
    worker = null; searching = false;
    hint.removeAttribute('aria-busy');
    walked?.();
  }
  addEventListener('pagehide', cancel);
  document.addEventListener('visibilitychange', () => { if (document.hidden && searching) cancel(); });
  function display() {
    if (line[0]?.[0] === 'joker') return joker.classList.add('hint');
    if (line.length) return show(line[0]);
     
    if (!joker.hidden) joker.classList.add('hint'); else lost?.();
    say(cfg.noWay + (document.getElementById('undo').disabled ? '' : cfg.retry));
  }
   
  function search(take, whole) {
    if (searching || document.hidden) return;
    const state = request();
    if (!state) return;
    joker.classList.remove('hint');
    say('');
    if (whole) { line = []; clear(); }
    if (state.step) line = [state.step];
    if (line.length) return display();
    hint.setAttribute('aria-busy','true');
    searching = true;
    try {
      const current = worker || (worker = new Worker(cfg.hints));
      current.onmessage = ({ data }) => {
        if (worker !== current || !searching) return;
        searching = false; hint.removeAttribute('aria-busy');
        line = take(data);
        display();
      };
      current.onerror = () => { if (worker === current) cancel(); };
      current.postMessage({ ...state, scripts, cfg:{ game:cfg.game, seeds:!!cfg.seeds, decks:!!cfg.decks } });
    } catch { cancel(); }
    walked?.();
  }
  hint.onclick = () => search(data => { if (data.length) found?.(data); return data; });
  joker.onclick = spend;
  return {
    say,
    count(n) {
      const shown = globalThis.ownDigits?.(String(n || '')) ?? String(n || '');  
      if (joker.dataset.n === shown) return;
      joker.hidden = !n;
      joker.dataset.n = shown;
      joker.setAttribute('aria-label',joker.title+' '+n);
    },
    changed(move) {
      if (searching) { cancel(); setTimeout(ready, 1200); }
      joker.classList.remove('hint'); clear(); say('');
      const kept = move && line.length && line[0].every((v,i)=>move[i] === v);
      if (kept) line.shift(); else line = [];
      walked?.(kept);
    },
     
    dealt() { if (document.readyState === 'complete') setTimeout(() => keep(file?.()), 3000); },
     
    next() { if (walked?.walking && line.length) display(); },
     
 
    solution(button, whole, play) {
      const [, find, next] = cfg.practice;
      let all = 0;
      const taps = () => line.filter(move => move.length < 4).length;  
      button.dataset.find = find; button.dataset.next = next+' · 000/000';  
      walked = kept => {  
        if (!line.length && !kept) all = 0;
        walked.walking = all;
        Soli.write(button, all ? next+' · '+Math.min(all, all-taps()+1)+'/'+all : find);
        if (searching) button.setAttribute('aria-busy','true'); else button.removeAttribute('aria-busy');
      };
      button.onclick = () => {
        if (all && line.length) return request() && play(line[0]);
        search(data => { line = whole(data) || []; all = taps(); walked(); return line; }, true);
      };
      walked();
    }
  };
}
(() => {
  const M = Mahjong, $ = (id) => document.getElementById(id), cfg = JSON.parse($('cfg').textContent), T = cfg.t, L = cfg.labels;
  const board = $('board'), pick = $('opt'), shape = $('shape'), sty = $('sty'), KEY = 'solicards3-mahjong';
  const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches, narrow = () => innerWidth < 720;
  const read = (k) => { try { return JSON.parse(Soli.store.getItem(k)) || {}; } catch { return {}; } };
  const write = (k,v) => { try { Soli.store.setItem(k, JSON.stringify(v)); } catch {   } };
  const me = read('solicards-me'), look = { table: 'green', tiles: 'green', ...read('solicards-look') };
  me.pts || (me.pts = 0); me.days || (me.days = {});
  const dailyKey = (date) => 'mahjong' + date;
  const picker = $('mj-layouts'), levels = ['easy','normal','hard'];
  const layoutURL = (index, level) => location.origin + location.pathname + '?layout=' + M.layouts[index] + '&level=' + levels[level-1];
  function requestedLayout() {
    const params = new URLSearchParams(location.search);
    if (!picker || params.has('daily') || !(params.has('layout') || params.has('level'))) return;
    const index = M.layouts.indexOf(params.get('layout'));
    const level = levels.indexOf(params.get('level') ?? 'normal') + 1;
    if (index < 0 || !level || params.getAll('layout').length > 1 || params.getAll('level').length > 1)
      return { layout:0, opt:2 };
    return { layout:index, opt:level };
  }
  let linked = requestedLayout();
  let opt, layout, day = '', moves = 0, sec = 0, timer, won = false, banked = false;
  let g, P, past = [], selected = -1, els = [], width, height, hintTimer;
  let helped = false, stuck = false, tops = [];
  function usedHelp() {
    if (!helped) { helped = true; save(); }
  }
  const hints = hintButtonFor(cfg, () => !won && { P, grid:g }, showPair, clearHint,
    () => { if (!won && (P.jok.length || stuck)) shuffle(); }, () => { if (past.length) $('undo').classList.add('hint'); }, undefined,
     
    { found(line) { if (!P.proof.length) { P.proof = line; save(); } } });
  const score = () => P.tiles.filter((t) => !t).length * 10 * opt;
  function save() {
    const state = { P, won, helped, past:won ? past.slice(-1) : past, day, moves, sec, opt, layout };
    if (!linked) return games.save(state);
     
    try { history.replaceState({ ...history.state, mahjong:state }, ''); }
    catch {   }
  }
  const count = () => P.tiles.filter(Boolean).length;
  const daily = (date) => M.seed(date + 'mahjong');
  function bank(extra = 0) {
    if (banked || !moves) return;
    const latest = read('solicards-me');
    Object.assign(me.days, latest.days);
    me.pts = (latest.pts ?? me.pts) + score() + extra;
    banked = true; write('solicards-me', { ...latest, pts: me.pts, days: me.days });
  }
  function tick() { if (!timer) timer = setInterval(() => { if (!document.hidden && !won) { sec++; stats(); if (sec % 5 === 0) save(); } }, 1000); }
  const clock = (seconds = sec) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  const bonus = () => Math.max(0,600-sec)*opt;
  const formatPoints = n => n.toLocaleString(document.documentElement.lang);
  function stats() {
    Soli.write($('pts'), formatPoints(score() + (won ? bonus() : 0)));
    Soli.write($('moves'), moves); Soli.write($('time'), clock()); if ($('undo').disabled !== (!past.length || won)) $('undo').disabled = !past.length || won;
  }
  function deal(date = '', level = opt, index = layout) {
    if (day && !date && !won && !banked) { save(); banked = true; }
    games.select(date); bank(); clearInterval(timer); timer = 0; EndShow.reset(); $('won').hidden = true; stuck = false;
    Soli.round?.();
    opt = level; layout = index; day = date; moves = sec = 0; past = []; won = banked = helped = false;
    if (!day && !linked) {
      write(KEY + '-options', { opt, layout });
      write(KEY+'-shape-'+layout,null);
    }
    const tall = !!day || narrow(); g = M.layout(M.layouts[layout], tall);
    P = { ...M.deal(g, day ? daily(day) : Math.random), tall, jok: opt === 3 ? [1,1,1] : [] };
    calendar.show(day); save(); mount();
  }
  function mount() {
    hints.changed();
     
     
    if (!picker) {
      const url = new URL(location.href);
      if (day) url.searchParams.delete('layout');
      else url.searchParams.set('layout',M.layouts[layout]);
      if (url.href !== location.href) history.replaceState(history.state,'',url);
    }
    $('hint').disabled = false;
    selected = -1; pick.value = opt; shape.value = layout;
    if (picker) {
      picker.querySelector('a').hidden = !linked;
      updateChoice(layout);
    }
     
    g = M.layout(M.layouts[layout], P.tall);
    board.replaceChildren(); tops = [];
    els = g.spots.map(({z},i) => {
      const e = document.createElement('button'); e.type = 'button'; e.dataset.i = i; e.className = 'tile';
      e.innerHTML = '<i class="mj-face"></i>'; e.style.setProperty('--shade', Math.max(0,.1 - z*.035));
      e.onclick = () => tap(i); board.append(e); return e;
    });
    size(); draw();
  }
  function size() {
    const w = board.clientWidth, top = board.getBoundingClientRect().top + scrollY;
    const flat = Soli.sideways(), h = Math.max(flat ? 240 : 370, Soli.height() - top - (flat ? 58 : narrow() ? 55 : 78)), d = g.depth;
     
     
    const room = innerHeight-126;
    const min = flat ? 22 : narrow() ? Math.max(35,Math.min(44,room/(g.h*1.315+d*.115))) : 38;
    width = Math.floor(Math.min((w-6)/(g.w+d*.075), Math.max(min, h/(g.h*1.315+d*.115)), 108));
    height = Math.round(width * 1.315);
    if (narrow() && !flat) height = Math.min(height,Math.max(width,Math.floor((room-d*width*.115)/g.h)));
    const dx = Math.round(width*.075), dy = Math.round(width*.115);
    board.style.height = (height*g.h + d*dy + 6) + 'px'; board.style.setProperty('--tw', width+'px'); board.style.setProperty('--th', height+'px');
    els.forEach((e,i) => {
      const {x,y,z} = g.spots[i];
      e.style.left = Math.round((w-g.w*width-d*dx)/2 + x*width + (d-z-1)*dx)+'px';
      e.style.top = Math.round(3+y*height+(d-z-1)*dy)+'px'; e.style.zIndex = 1+z*1000+y*30+x*2;
    });
    raise();
  }
   
 
  function raise() {
    for (const copy of tops) copy.remove();
    tops = els.filter((e) => {
      const up = !e.hidden && (e.classList.contains('lit') || e.getAttribute('aria-pressed') === 'true');
      if (up || e.classList.contains('under')) e.classList.toggle('under',up);
      return up;
    }).map((e) => {
      const copy = e.cloneNode(true); copy.classList.remove('under'); copy.inert = true;
      board.append(copy); return copy;
    });
  }
  function draw() {
    const lit = look['free'+opt] ?? (opt === 1);
    const shuffle = $('use-joker');
    hints.count(P.jok.length);
    shuffle.disabled = false;
    shuffle.hidden = won || !(P.jok.length || stuck);  
    if (!P.jok.length) shuffle.setAttribute('aria-label',L.shuffle);
    board.classList.toggle('light', lit); board.classList.toggle('indices', !!look.indices); stats();
    els.forEach((e,i) => {
      const t = won ? past.at(-1)?.tiles[i] : P.tiles[i]; e.hidden = !t; if (!t) return;
      e.classList.toggle('blocked', !M.free(g,P.tiles,i));
      if (e.getAttribute('aria-pressed') !== String(selected === i)) e.setAttribute('aria-pressed',selected === i);
      if (e.dataset.face === String(t)) return;
      e.dataset.face = t;
      const f = e.firstChild, label = t < 28 ? String((t-1)%9+1) : 'ESWN'[t-28] || '';
      f.style.setProperty('--col',(t-1)%9); f.style.setProperty('--row',Math.floor((t-1)/9));
      e.dataset.mark = label;
      e.setAttribute('aria-label', String.fromCodePoint(0x1f000 + (t < 28 ? [7,25,16][Math.floor((t-1)/9)]+(t-1)%9 : t < 35 ? t-28 : t-1)) + ' ' + label);
    });
    raise();
  }
  function check() {
    if (!count()) return win();
    stuck = !M.pair(g,P.tiles);
    if (stuck) {
      $('use-joker').hidden = false;
      hints.say(L.stuck);
    }
  }
  function after() { Soli.played(); moves++; tick(); selected = -1; save(); draw(); check(); }
  function tap(i) {
    if (won || !P.tiles[i]) return;
    if (stuck) return hints.say(L.stuck);
    const e = els[i];
    let j = selected;
    if (!M.free(g,P.tiles,i)) {
      hints.say(g.links[i].above.some(k => P.tiles[k]) ? L.covered : L.sides);
      if (!quiet) e.animate([{marginTop:'-2px'},{marginTop:'0'}],{duration:160,easing:'ease-out'});  
      return;
    }
    hints.say('');
    clearHint();
    if (j >= 0) { els[j].setAttribute('aria-pressed',false); raise(); }
    else if (count() === 2) j = P.tiles.findIndex((v,k) => k!==i && M.free(g,P.tiles,k));
    if (i === j || j < 0 || M.kind(P.tiles[i]) !== M.kind(P.tiles[j])) {
      selected = i === j ? -1 : i;
      e.setAttribute('aria-pressed',selected === i); raise();
      return;
    }
    hints.changed([Math.min(i,j), Math.max(i,j)]);
    past.push(P);
    const tiles = P.tiles.slice(); tiles[i] = tiles[j] = 0;
    const proof = P.proof.filter((p) => !p.includes(i) && !p.includes(j));
    P = { ...P, tiles, proof: proof.length === P.proof.length-1 ? proof : [] };
    if (count() && !quiet) for (const k of [i,j]) {
      const ghost = els[k].cloneNode(true); ghost.classList.add('vanish'); ghost.tabIndex = -1; board.append(ghost);
      ghost.animate([{opacity:1},{opacity:0}],135).onfinish = () => ghost.remove();
    }
    after();
  }
  function undo() {
    if (!past.length || won) return;
    const gone = P;
    stuck = false; P = past.pop(); moves = Math.max(0,moves-1); selected = -1;
     
    hints.changed(); clearHint(); draw(); save(); check();
    if (!quiet) P.tiles.forEach((t,i) => { if (t && !gone.tiles[i]) els[i].animate([{opacity:0},{opacity:1}],135); });
  }
  function shuffle() {
    hints.changed(); stuck = false; past.push(P);
    P = { ...P, ...M.deal(g, Math.random, P.tiles), jok: P.jok.slice(1) };
    helped = true;
    after();
  }
  function clearHint() {
    clearTimeout(hintTimer);
    if (els.some((e) => e.classList.contains('lit'))) { els.forEach((e) => e.classList.remove('lit')); raise(); }
    $('undo').classList.remove('hint');
  }
  function showPair(pair) {
    usedHelp(); selected = -1; draw(); clearTimeout(hintTimer);
    els.forEach((e,i) => e.classList.toggle('lit', pair.includes(i))); raise();
    if (P.tiles[pair[0]] !== P.tiles[pair[1]]) Soli.speak(L.mates);
    board.scrollIntoView({block:'nearest',behavior:'instant'});
    hintTimer = setTimeout(() => { els.forEach((e) => e.classList.remove('lit')); raise(); }, 1800);
  }
  function win() {
    hints.changed();
    const restored = banked;
    if (day) me.days[dailyKey(day)] = 1;
    bank(bonus());
    won = true;
    clearInterval(timer); timer = 0;
    save(); if (restored) draw(); else stats();  
    const points = bonus() ? formatPoints(score())+' + '+formatPoints(bonus())+' = '+formatPoints(score()+bonus()) : formatPoints(score());
    $('result').textContent = T.time+'\u00a0'+clock()+' · '+T.moves+'\u00a0'+moves+'\n'+T.points+'\u00a0'+points;
    $('all-points').textContent = Soli.allPoints(T,me.pts);
    $('use-joker').disabled = $('hint').disabled = true;
    const records = read(KEY+'-times'), group = [layout,opt,+P.tall].join('-');
    const best = records[group] || (records[group] = {});
    if (!restored) {
      const field = helped ? 'help' : 'solo';
      best[field] = Math.min(best[field] ?? Infinity,sec);
      write(KEY+'-times',records);
    }
    for (const [field,label] of [['solo',L.soloTime],['help',L.helpTime]]) {
      if (best[field] != null) $('result').textContent += '\n'+label+' '+clock(best[field]);
    }
    calendar.show(day, sec, moves);
     
    past.at(-1)?.tiles.forEach((v,i) => { if (v) { els[i].hidden = false; els[i].disabled = true; els[i].classList.add('decisive'); els[i].setAttribute('aria-pressed',false); } });
    raise();
    EndShow.present(T.ending,$('wonh').textContent,true,true,{cards:false,direct:true});
  }
  const paint = () => {
    document.documentElement.dataset.table = look.table; board.dataset.tiles = look.tiles;
    sty.querySelectorAll('.sw').forEach((b) => b.setAttribute('aria-pressed', look[b.dataset.k] === b.dataset.v));
  };
  sty.innerHTML = Object.entries({table:['green','blue','wine','night'], tiles:['green','blue','bamboo']}).map(([k,v]) =>
    '<div>'+v.map((x,i) => `<button class="sw sw-${k}" data-k="${k}" data-v="${x}" aria-label="${T.styles[k]} · ${T.styles[x]}" style="--col:${6+i}"></button>`).join('')+'</div>').join('') +
    `<label><input type="checkbox" id="bright"> ${L.free}</label><label><input type="checkbox" id="indices"> ${L.indices}</label>`;
  $('style').onclick = () => { $('bright').checked = look['free'+opt] ?? (opt === 1); $('indices').checked = !!look.indices; sty.showModal(); };
  sty.onclick = (ev) => {
    const b = ev.target;
    if (b === sty) return sty.close();
    if (b.dataset.k) look[b.dataset.k] = b.dataset.v;
    else if (b.matches('input')) look[b.id === 'bright' ? 'free'+opt : b.id] = b.checked;
    else return;
    write('solicards-look',look); paint(); draw();
  };
  paint();
  const games = Soli.games(KEY,T,openGame);
  const calendar = Soli.daily(T, me.days, dailyKey, openGame, 'mahjong', () => moves && !won, games);
  function restore(s) {
    Soli.round?.(s?.moves);
    if (!s?.P || ![1,2,3].includes(s.opt) || !Number.isInteger(s.layout) || !M.layouts[s.layout]) return false;
    const size = M.layout(M.layouts[s.layout],narrow()).spots.length;
    function boardState(p) {
      if (!Array.isArray(p?.tiles) || p.tiles.length !== size ||
          !p.tiles.every(t=>Number.isInteger(t) && t>=0 && t<=42)) return false;
       
      if (!Array.isArray(p.proof) || !p.proof.every(pair=>Array.isArray(pair) && pair.length===2 &&
          pair.every(i=>Number.isInteger(i) && i>=0 && i<size))) p.proof=[];
      return true;
    }
    function position(p) {
      if (!boardState(p)) return false;
      if (!Array.isArray(p.jok)) p.jok=[];
      delete p.alt;
      return true;
    }
    if (!position(s.P)) return false;
    if (!Array.isArray(s.past) || !s.past.every(position)) s.past=[];
    return true;
  }
  function openGame(date, saved) {
    if (P && !won) save();
    if (linked && date) {
      linked = null;
      history.replaceState({ ...history.state, mahjong:null }, '', location.pathname);
    }
    const current = games.select(date), s = saved ?? (linked ? history.state?.mahjong : current);
    if (P && !!day !== !!date) banked = true;
     
    if ((saved || !P || day !== date && (date || !s?.won)) &&
        (!linked || s?.layout === linked.layout && s.opt === linked.opt && !s.day) && restore(s)) {
      clearInterval(timer); timer = 0; EndShow.reset(); $('won').hidden = true; stuck = false;
      ({ P, past = [], day = '', moves, sec, opt, layout } = s);
      if (saved) write(KEY+'-shape-'+layout,null);
      helped = s.helped ?? !!moves;
      won = false; banked = !!s.won && !count();
      calendar.show(day); mount(); save(); if (moves) tick(); check();
    } else if (date) deal(date, 2, 0);
    else {
      const options = linked || read(KEY + '-options');
      deal('', [1,2,3].includes(options.opt) ? options.opt : 2,
        Number.isInteger(options.layout) && M.layouts[options.layout] ? options.layout : 0);
    }
  }
  const ordinary = () => day ? openGame('') : deal();
  $('new').onclick = () => day ? ordinary() : calendar.askNew(ordinary); $('again').onclick = ordinary; $('undo').onclick = undo;
   
  function chooseBoard(index, level, label) {
    calendar.askNew(() => {
      const parked = !picker && read(KEY+'-shape-'+index);
      if (parked?.layout === index && parked.opt === level && restore(parked)) return openGame('',parked);
      deal('',level,index);
    }, label, true);
  }
  pick.onchange = () => {
    const level = +pick.value, label = pick.selectedOptions[0].textContent;
    pick.value = opt;
    if (picker && (linked || day)) return location.assign(layoutURL(layout, level));
    chooseBoard(picker ? layout : [0,1,0,2][level],level,label);
  };
  shape.onchange = () => {
    const index = +shape.value, label = shape.selectedOptions[0].textContent;
    shape.value = layout;
    if (picker && (linked || day)) return location.assign(layoutURL(index, opt));
    chooseBoard(index,picker ? opt : [2,1,3,2,2,2][index],label);
  };
   
  function updateChoice(index) {
    for (const b of picker.querySelectorAll('[role=group] button')) b.setAttribute('aria-pressed', +b.value === index);
    picker.querySelector('input').parentElement.hidden = true;
    $('mj-copy').textContent = copyLabel;
  }
  const copyLabel = $('mj-copy')?.textContent;
  if (picker) {
    const copy = $('mj-copy'), manual = picker.querySelector('input');
    const chosen = () => +picker.querySelector('[aria-pressed=true]').value;
    const link = () => layoutURL(chosen(), opt);
    for (const b of picker.querySelectorAll('[role=group] button')) b.onclick = () => updateChoice(+b.value);
    $('mj-play').onclick = () => location.assign(link());
    copy.onclick = async () => {
      const url = link();
      try {
        await navigator.clipboard.writeText(url);
        if (url === link()) copy.textContent = copy.dataset.copied;
      } catch {
        if (url !== link()) return;
        manual.value = url;
        manual.parentElement.hidden = false;
        manual.focus(); manual.select();
      }
    };
  }
  addEventListener('keydown', (ev) => {
    if (ev.target.isContentEditable || ev.target.closest?.('input, textarea, dialog')) return;
    const z = ev.key.toLowerCase() === 'z' || (ev.code === 'KeyZ' && !/^[a-z]$/i.test(ev.key));
    if (!z || !(ev.ctrlKey || ev.metaKey) || ev.shiftKey || ev.altKey) return;
    ev.preventDefault(); undo();
  });
  addEventListener('resize', size);
  const url = new URL(location.href), linkedDay = url.searchParams.has('daily');
  if (linkedDay) {
    if (!url.searchParams.has('date')) url.searchParams.delete('daily');
    if (picker) for (const key of ['layout','level']) url.searchParams.delete(key);
    history.replaceState(history.state, '', url);
  }
   
  const requested = linked ? -1 : M.layouts.indexOf(url.searchParams.get('layout'));
  if (!linkedDay && requested >= 0) {
    const current = games.select('');
    if (current?.layout === requested) openGame('');
    else {
       
      if (current?.moves && !current.won) write(KEY+'-shape-'+current.layout,current);
      const saved = read(KEY+'-shape-'+requested);
      if (saved.layout === requested && restore(saved)) openGame('',saved);
      else deal('',[2,1,3,2,2,2][requested],requested);
    }
  } else openGame(linked ? '' : games.initial);
  document.fonts.ready.then(size);
})();
