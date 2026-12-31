 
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
 
 
var Marias=(() => {
  const deck=Array.from({length:32},(_,i) => i), seats=[0,1,2], next=p => (p+1)%3;
  const suit=c => c>>3, rank=c => c&7, power=(c,t) => t<0 ? [0,1,2,4,5,6,3,7][rank(c)] : rank(c);
  const defaults={deals:12,nt:true,skip:false};
  let rand=Math.random;
  function shuffle(d) {
    for (let i=d.length-1;i>0;i--) { const j=Math.floor(rand()*(i+1)); [d[i],d[j]]=[d[j],d[i]]; }
    return d;
  }
  function start(o={},fore=Math.floor(rand()*3),cards=shuffle(deck.slice())) {
    const hand=[[],[],[]], a=next(fore), b=next(a);
    hand[fore]=cards.slice(0,7); hand[a]=cards.slice(7,12).concat(cards.slice(22,27));
    hand[b]=cards.slice(12,17).concat(cards.slice(27));
    return {o:{...defaults,...o},fore,hand,rest:cards.slice(17,22),turn:fore,solo:fore,phase:'trump',
      t:-1,shown:-1,game:'suit',talon:[],seven:-1,hundred:-1,mul:[1,1],trick:[],history:[],
      points:[0,0],meld:[0,0],best:[0,0],taken:[0,0,0],out:[0,0,0],last7:0};
  }
  function again(s) {
    const d=s.talon.concat(...s.history.map(h => h.map(x => x[1])),...s.hand);
    const n=2+Math.floor(rand()*29);
    return start(s.o,next(s.fore),d.slice(n).concat(d.slice(0,n)));
  }
  const pair=(h,c) => (rank(c)===4 || rank(c)===5) && h.includes(c^1);
  const canDrop=(s,c) => s.replaced || s.game!=='suit' || (c!==s.shown && rank(c)<6);
  const side=(s,p) => +(p!==s.solo);
  function options(s) {
    const {turn:p,hand,phase,game,seven,hundred,mul,solo,o,t}=s, h=hand[p];
    if (phase==='trump') return [...h,'blind'];
    if (phase==='choose') return o.nt ? ['suit','betl','durch'] : ['suit'];
    if (phase==='drop') return h.filter(c => canDrop(s,c));
    if (phase==='approve') return ['pass','take'];
    if (phase==='higher') return game==='betl' ? ['durch'] : ['betl','durch'];
    if (phase==='play') return legal(s,h);
    const a=phase==='declare' ? ['game'] : ['pass'];
    if (phase==='declare'||phase==='defend' && game==='suit') {
      if (seven<0 && h.includes(t*8)) a.push('seven');
      if (hundred<0 && h.some(c => pair(h,c))) a.push('hundred');
      if (a.length===3) a.push('both');
    }
    for (const i of [0,1]) {
      const who=i ? seven : hundred<0 ? solo : hundred;
      if (who<0 || phase==='declare') continue;
      const against=who!==solo;
      if (mul[i]===1 && (against ? phase==='reply' : phase==='defend')) a.push('f'+i);
      if (mul[i]===2 && (against ? phase==='last' : phase==='reply')) a.push('r'+i);
    }
    return a;
  }
  function approve(s) {
    s.turn=next(s.solo);
    s.phase=s.game==='durch' ? 'defend' : 'approve';
    if (!s.o.nt) { s.phase='declare'; s.turn=s.solo; }
  }
  function auction(s,x) {
    const p=s.turn,h=s.hand[p];
    if (s.phase==='drop') {
      if (!Array.isArray(x)||x.length!==2||x[0]===x[1]||!x.every(c => h.includes(c)&&canDrop(s,c))) throw Error('talon');
      s.talon=x.slice(); s.hand[p]=h.filter(c => !x.includes(c));
      if (s.replaced) s.phase='higher';
      else approve(s);
      return;
    }
    if (!options(s).includes(x)) throw Error(s.phase+' '+x);
    switch (s.phase) {
      case 'trump':
        s.shown=x==='blind' ? s.rest[0] : x; s.t=suit(s.shown);
        h.push(...s.rest); s.rest=[]; s.phase=s.o.nt ? 'choose' : 'drop'; return;
      case 'choose': case 'higher':
        s.game=x;
        if (x!=='suit') s.shown=s.t=-1;
        if (s.phase==='choose') s.phase='drop'; else approve(s);
        return;
      case 'approve':
        if (x==='take') {
          h.push(...s.talon); s.talon=[]; s.solo=p; s.shown=s.t=-1;
          s.replaced=true; s.phase='drop'; return;
        }
        s.turn=next(p);
        if (s.turn===s.solo) {
          if (s.game==='suit') s.phase='declare';
          else { s.turn=next(s.solo); s.phase='defend'; }
        }
        return;
    }
    if (x==='seven'||x==='both') s.seven=p;
    if (x==='hundred'||x==='both') { s.hundred=p; s.mul[0]=1; }
    if (/^[fr]/.test(x)) s.mul[+x[1]]*=2;
    if (s.phase==='declare') { s.phase='defend'; s.turn=next(p); return; }
     
    if (x!=='pass' && options(s).length>1) return;
    do {
      if (s.phase==='reply') { s.phase='last'; s.turn=next(s.solo); }
      else {
        s.turn=next(s.turn);
        if (s.turn===s.solo) {
          if (s.phase==='last') {
            s.skip=s.o.skip && s.game==='suit' && s.mul[0]===1 && s.seven<0 && s.hundred<0;
            s.phase=s.skip ? 'done' : 'play'; return;
          }
          s.phase='reply';
        }
      }
    } while (options(s).length===1);
  }
  const beats=(c,b,t) => suit(c)===suit(b) ? power(c,t)>power(b,t) : suit(c)===t;
  const winner=(trick,t) => trick.reduce((a,b) => beats(b[1],a[1],t) ? b : a);
  function legal(s,h=s.hand[s.turn]) {
    const {trick,t}=s;
    let a=h;
    if (trick.length) {
      const lead=suit(trick[0][1]), b=winner(trick,t)[1];
      a=h.filter(c => suit(c)===lead);
      if (!a.length) a=h.filter(c => suit(c)===t);
      if (!a.length) a=h;
      const higher=a.filter(c => beats(c,b,t));
      if (higher.length) a=higher;
    }
    return s.seven===s.turn && a.length>1 ? a.filter(c => c!==t*8) : a;
  }
   
  function reason(s,c) {
    const h=s.hand[s.turn], has=x => h.some(d => suit(d)===x), lead=s.trick.length ? suit(s.trick[0][1]) : -1;
    if (lead>=0 && suit(c)!==lead && has(lead)) return 'follow';
    if (lead>=0 && suit(c)!==s.t && !has(lead) && has(s.t)) return 'cut';
    return s.seven===s.turn && c===s.t*8 && legal({...s,seven:-1}).includes(c) ? 'holdSeven' : 'beat';
  }
  function play(s,c,sim=false) {
    const {turn:p,t,trick}=s,h=s.hand[p], k=side(s,p);
    if (!sim) {
      if (!legal(s).includes(c)) throw Error('renonc');
       
      if (trick.length || c===8*t) for (const d of deck)
        if (!legal(s,[c,d]).includes(c)) s.out[p]|=1<<d;
    }
    const m=t>=0 && pair(h,c) ? suit(c)===t ? 40 : 20 : 0;
    s.meld[k]+=m; s.best[k]=Math.max(s.best[k],m);
    h.splice(h.indexOf(c),1); trick.push([p,c,m]);
    if (trick.length<3) { s.turn=next(p); return -1; }
    const [w,b]=winner(trick,t), last=!h.length;
    s.taken[w]++;
    if (t>=0) {
      s.points[side(s,w)]+=10*(+last+trick.filter(x => rank(x[1])>=6).length);
      const seven=last && trick.find(x => x[1]===t*8);
      if (seven) s.last7=(seven[0]===s.solo ? 1 : -1)*(b===t*8 ? 1 : -1);
    }
    s.history.push(trick); s.trick=[]; s.turn=w;
    if (last) s.phase='done';
    return w;
  }
  function score(s) {
    const {t,game,solo,points,meld,best,mul,seven,hundred,last7}=s;
    const count=t<0 ? [s.taken[solo],10-s.taken[solo]] : points.map((n,i) => n+meld[i]);
    let main=1, bonus=0, quiet=false;
    if (t<0) main=game==='betl' ? count[0] ? -5 : 5 : count[1] ? -10 : 10;
    else if (!s.skip) {
      if (hundred>=0) {
        const k=side(s,hundred), n=points[k]+best[k];
        main=(k ? -4 : 4)*(n>=100 ? 1+(count[k]-100)/10 : -(100-n+meld[1-k])/10);
      } else {
        const high=Math.max(...count);
        quiet=high>=100;
        main=(count[0]>count[1] ? 1 : -1)*(quiet ? 2*(1+(high-100)/10) : 1);
      }
      if (seven<0) bonus=last7;
      else {
        const sign=seven===solo ? 1 : -1;
        bonus=sign*(last7===sign ? 2 : -2);
      }
    }
    const red=t===1 ? 2 : 1;
    main*=red*mul[0]; bonus*=red*mul[1];
    const net=main+bonus;
    return {count,main,bonus,quiet,delta:seats.map(p => p===solo ? net*2 : -net || 0)};
  }
  const move=(s,x) => s.phase==='play' ? play(s,x) : auction(s,x);
   
  function view(s,p=s.turn) {
    const {phase,o,turn,fore,solo,game,replaced,seven,hundred,mul,trick,history,out,points,meld,best,taken,last7}=s;
    const visible=p===fore || !['trump','choose','drop','approve'].includes(phase);
    return {phase,o,turn,fore,solo,game,replaced,seven,hundred,mul,trick,history,out,points,meld,best,taken,last7,
      shown:visible ? s.shown : -1,t:visible ? s.t : -1,hand:{[p]:s.hand[p]},
      talon:p===solo && phase==='play' ? s.talon : null};
  }
   
   
  function sampler(v) {
    const {turn:p,solo,t,shown,seven,trick,history,out,talon}=v, a=next(p), b=next(a);
    const past=history.flat().concat(trick), seen=new Set([...past.map(x => x[1]),...v.hand[p],...talon||[]]);
    const fixed=new Map([[shown,solo],[8*t,seven]]);
    for (const [q,c,m] of past) if (m) fixed.set(c^1,q);
    const cards=deck.filter(c => !seen.has(c)), masks=[], need=Array(8).fill(0);
    for (const c of cards) {
      const owner=fixed.get(c);
      let m=owner>=0 ? owner===a ? 1 : 2 : (out[a]>>c&1 ? 0 : 1)|(out[b]>>c&1 ? 0 : 2)|(!talon && (t<0||rank(c)<6) ? 4 : 0);
      masks[c]=m;
      for (let i=1;i<8;i++) if ((m&i)===m) need[i]++;
    }
    const size=q => 10-history.length-Number(trick.some(x => x[0]===q));
    return () => {
      const hand=[[],[],[]], pile=[], n=need.slice(), space=[size(a),size(b),talon ? 0 : 2];
      hand[p]=v.hand[p];
      for (const c of shuffle(cards)) {
        const mask=masks[c];
        let choices=mask;
        for (let i=1;i<7;i++) {
          if ((mask&i)===mask) n[i]--;
          else if (n[i]===((i&1 ? space[0] : 0)+(i&2 ? space[1] : 0)+(i&4 ? space[2] : 0))) choices&=~i;
        }
        const u=choices&1 ? space[0] : 0, w=choices&2 ? space[1] : 0;
        const x=rand()*(u+w+(choices&4 ? space[2] : 0)), j=x<u ? 0 : x<u+w ? 1 : 2;
        if (!choices || !space[j]) throw Error('inconsistent play');
        space[j]--; (j===2 ? pile : hand[j ? b : a]).push(c);
      }
      return {hand,talon:talon||pile};
    };
  }
  const maxBy=(a,f) => { let x, hi=-Infinity; for (const y of a) { const n=f(y); if (n>hi) { hi=n; x=y; } } return x; };
   
  function policy(s,a,slip=0) {
    const {t,turn:p,solo,trick,game}=s, mine=p===solo;
    if (a.length===1) return a[0];
    const b=trick.length && winner(trick,t);
    const worth=c => {
      const r=power(c,t), trump=suit(c)===t;
      if (t<0) {
        const high=(game==='durch')===mine;
        return (!b ? high : beats(c,b[1],t) ? !high : high) ? r : -r;
      }
      if (!b) return (r===7 ? 10 : r===6 ? -9 : -r)+(trump ? mine ? 4 : -5 : 0);
      const win=beats(c,b[1],t), home=win || (!mine && b[0]!==solo);
      return (r>=6 ? home ? 10 : -15 : 0)-r-(trump && !r ? 3 : 0);
    };
    return maxBy(a,slip ? c => worth(c)+rand()*slip : worth);
  }
  function rollout(v,hand,c) {
    const s={...v,hand:hand.map(h => h.slice()),trick:v.trick.slice(),history:v.history.slice(),
      points:v.points.slice(),meld:v.meld.slice(),best:v.best.slice(),taken:v.taken.slice()};
    while (true) {
      play(s,c,true);
      if (s.phase==='done') break;
      c=policy(s,legal(s));
    }
    const r=score(s);
    return r.delta[v.solo]+(v.t<0 ? 0 : .025*(r.count[0]-r.count[1]));
  }
  function choose(v,a,samples) {
    const sample=sampler(v), scores=Array(32).fill(0);
    for (let i=0;i<samples;i++) {
      const {hand}=sample();
      for (const c of a) scores[c]+=rollout(v,hand,c);
    }
    return maxBy([policy(v,a),...a],c => scores[c]*(v.turn===v.solo ? 1 : -1));
  }
  function decide(s,level) {
    const v=view(s),{turn:p,t,solo,phase,game}=v,h=v.hand[p],a=options(v);
    const mood=deck.map(() => level===1 ? 20*rand() : 0);  
    if (phase==='drop') {
      const usual=game==='suit' && !v.replaced, high=game==='durch'||v.replaced && (game==='betl'||h.map(c => power(c,-1)).sort((x,y) => y-x).slice(0,10).reduce((x,y) => x+y,0)>=53);
      const loss=c => usual ? (suit(c)===t ? 20 : 0)+(pair(h,c) ? 12 : 0)+
        3*h.filter(d => suit(d)===suit(c)).length+rank(c) : power(c,-1)*(high ? 1 : -1);
       
      const cost=c => loss(c)-(!usual||suit(c)===t||pair(h,c) ? 0 : 2*mood[c]);
      return a.sort((x,y) => cost(x)-cost(y)).slice(0,2);
    }
    if (a.length===1) return a[0];
    if (phase==='play') return level>=3 ? choose(v,a,level===4?48:16) : policy(v,a,level===1 ? t<0 ? 3 : 20 : 0);
     
    if (phase==='trump') return maxBy(h,c => h.reduce((n,d) => n+(suit(c)===suit(d) ?
      level===1 ? 5 : 5+rank(d)+(pair(h,d) ? 4 : 0) : 0),0)-rank(c)*.01+mood[c]);
    if (level===1) return a[0];  
    if (['approve','choose','higher'].includes(phase)) {
      const sorted=h.map(c => power(c,-1)).sort((x,y) => x-y), sum=l => l.reduce((x,y) => x+y,0);
      const betl=sum(sorted.slice(0,10))<=20 && game==='suit', durch=sum(sorted.slice(-10))>=53;
      if (phase==='approve') return betl||durch ? 'take' : 'pass';
      return durch ? 'durch' : betl ? 'betl' : a[0];
    }
    if (t<0) return 'pass';
    const tr=h.filter(c => suit(c)===t), aces=h.filter(c => rank(c)===7).length;
    const strength=tr.length+aces+Number(tr.some(c => pair(h,c)))*2;
    const has=x => a.includes(x);
     
    if (strength>=11 && has('hundred')) return has('both') && tr.length>=5 ? 'both' : 'hundred';
    if (has('seven') && tr.length>=5) return 'seven';
    if (phase==='declare') return 'game';
    if (has('f1') && tr.length>=3) return 'f1';
    if (has('r1') && tr.length>=6) return 'r1';
    if (has('f0') && (v.hundred>=0 ? strength>=4 : strength>=6)) return 'f0';
    if (has('r0') && strength>=8) return 'r0';
    return 'pass';
  }
   
  const player=Levels.wrap('marias',decide,() => rand(),1);
  return {deck,seats,next,suit,rank,power,defaults,start,again,move,legal,reason,options,score,view,sampler,decide:player,random:f => rand=f};
})();
if (typeof module!=='undefined') module.exports=Marias;
 
 
 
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
 
 
(() => {
  const $=id => document.getElementById(id), cfg=JSON.parse($('cfg').textContent), T=cfg.t, R=Marias, view=deckView(cfg);
  const board=$('board'), KEY='solicards-marias', RKEY=KEY+'-rules', OPTS=cfg.options;
  const read=(k,d) => { try { return JSON.parse(Soli.store.getItem(k))??d; } catch { return d; } };
  const write=(k,v) => { try { Soli.store.setItem(k,JSON.stringify(v)); } catch {   } };
  const rules={...R.defaults,...read(RKEY,{})};
  const players=CardReview.seats(cfg,3,render);
  T.names=players.names;
  const name=p => T.names[p], signed=n => n>0 ? '+'+n : String(n), esc=s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;');
  const saved=read(KEY,{});
  let S=saved.S||R.start(rules), sheet=saved.sheet||[], level=read(KEY+'-opt',2);
  Soli.round?.(S.phase!=="trump");
  let picks=[], collect=false, timer, message='';
  const arrived=Soli.arrivals();
  const save=() => write(KEY,{S,sheet});
  const totals=() => R.seats.map(p => sheet.reduce((v,r) => v+r.delta[p],0));
  const add=(tag,cls) => { const e=document.createElement(tag); e.className=cls; board.append(e); return e; };
  const tags=R.seats.map(() => add('span','tag')), box=add('div','pick'), call=add('div','ma-call');
  const su=R.suit, rk=c => [6,7,8,10,11,12,9,0][R.rank(c)], label=c => view.label(rk(c),su(c));
  call.setAttribute('role','status'); box.setAttribute('aria-live','polite');
  const cards=R.deck.map(c => {
    const e=add('div','card'+(su(c)%2 ? ' red' : '')+(rk(c)>9 ? ' pic' : ''));
    e.dataset.c=c;
    e.innerHTML='<i class="face" style="--s:'+su(c)+';--r:'+rk(c)+'"><b></b><u></u><em></em></i><i class="back"></i>';
    e.onclick=() => tap(c);
    e.onkeydown=ev => { if (ev.key==='Enter'||ev.key===' ') { ev.preventDefault(); tap(c); } };
    return e;
  });
  const face=c=>CardReview.mini(rk(c),su(c),label(c),letter(c),view.symbols[su(c)]);
  const letter=c => {
    const col=rk(c);
    return view.pack.indices?.[col] ?? (col>=10 ? view.pack.letters[col-10] : col ? col+1 : 'A');
  };
  function dress() {
    view.dress();
    cards.forEach((e,c) => view.face(e,letter(c),view.symbols[su(c)]));
  }
  const part=i => i ? T.seven : S.t<0 ? T[S.game] : S.hundred>=0 ? T.hundred : T.game;
  function contract() {
    const {phase,solo,t,fore,game,seven,hundred,mul}=S, start=['trump','choose','drop','approve','higher'].includes(phase);
    const trump=t<0 ? '' : view.pack.indices[rk(S.shown)]+view.text(view.symbols[t])+' '+view.suit(t);
    if (start) {
      if (phase==='trump') return '';
      if (phase==='higher'||phase==='drop' && S.replaced) return name(solo)+' · '+T.talon;
      return name(solo)+' · '+(game!=='suit' ? T[game] : fore ? T.suit+' · '+T.hidden : trump);
    }
    const item=(p,i) => part(i)+(p>=0 && p!==solo ? ' '+T.against : '')+(mul[i]>1 ? ' ×'+mul[i] : '');
    return [name(solo),trump,phase==='declare' ? T.suit : item(hundred,0),seven>=0 ? item(seven,1) : ''].filter(Boolean).join(' · ');
  }
  function ask(a) {
    const {phase}=S;
    const button=(x,text,off=false) => '<button data-a="'+x+'"'+(off ? ' disabled' : '')+'>'+text+'</button>';
    const title='<p>'+(phase==='defend' && !a.some(x => x[0]==='f') ? T.declare : T[phase])+'</p>';
    if (phase==='trump') return title+'<span>'+T.blindNote+'</span>'+button('blind',T.blind);
    if (phase==='drop') return title+'<span>'+(S.t<0 ? T.free : T.ban)+'</span>'+button('bury',T.bury+' '+picks.length+'/2',picks.length<2);
    return title+a.map(x => {
      const text=/^[fr]/.test(x) ? (x[0]==='f' ? 'Flek' : 'Re')+' · '+part(+x[1]) :
        T[x]+(phase==='defend' && ['hundred','seven','both'].includes(x) ? ' '+T.against : '');
      return button(x,text);
    }).join('');
  }
   
  let space=null;
  function render() {
    const W=board.clientWidth, cx=W/2, room=Soli.height()-board.getBoundingClientRect().top-scrollY-64;
    const flat=Soli.sideways(), bidding=flat && !collect && S.phase!=='play' && S.phase!=='done';
    board.classList.toggle('side-trick',flat && !bidding);
    const seat = p => W/2 + (p===1 ? -1 : 1)*W*(flat ? .32 : .25);
    const narrow=!flat && W<680, phone=narrow && innerHeight>=innerWidth && innerHeight<=820, H=flat?innerHeight-44:phone?Math.max(344,room+16):Math.max(520,Math.min(room,710)), split=narrow && S.hand[0].length>6;
    const cols=narrow ? 6 : S.hand[0].length>10 ? 12 : 10;
     
    const cw=Math.min(bidding ? (H-187)/1.48/view.pack.ratio : 105,(W-12)/cols-5,((phone||flat?Math.max(H,520):H)-180)/(narrow ? 6.1 : 4.9)), ch=cw*view.pack.ratio;
    const top=phone?13:ch*.48, low=H-ch-7-(split ? ch+10 : 0), cy=(top+90+low-44)/2;
    const play=S.phase==='play'||collect, me=!collect && !S.turn && S.phase!=='done';
    board.style.height=H+'px'; board.style.setProperty('--cw',cw+'px'); board.style.setProperty('--ch',ch+'px');
    view.layout(cw,false);
    $('hint').disabled=!me;
    Computer.free(me || S.phase==='done',me);
    if (!me) unhint();
    board.dataset.turn=me ? 'me' : ''; board.dataset.phase=S.phase;
    const a=me ? R.options(S) : [], put=new Map(), active=me && ['trump','drop','play'].includes(S.phase);
    function row(h,x,y,w,z,k=1) {
      const step=Math.min(cw+5,(w-cw*k)/Math.max(1,h.length-1));
      h.forEach((c,i) => put.set(c,[x-cw/2+(i-(h.length-1)/2)*step,y,z+i,k]));
    }
    const rest=S.phase==='done' && S.hand[1].concat(S.hand[2]).length, after=S.phase==='done' && S.history.length;
    const t=S.phase==='trump' ? 0 : S.t;
    const mine=S.hand[0].slice().sort((a,b) => su(a)-su(b)||R.power(a,t)-R.power(b,t));
    const cut=split ? Math.ceil(mine.length/2) : mine.length;
    row(mine.slice(0,cut),cx,low,W-10,300); row(mine.slice(cut),cx,low+ch+10,W-10,320);
     
    if (!rest) for (const p of [1,2]) phone ? row(S.hand[p],seat(p),top-ch,Math.min(W*.42,cw*3.6),100) : row(S.hand[p],seat(p),-ch*.26,cw*.48*(1+.52*(S.hand[p].length-1)),100,.48);
    const trick=(collect || S.phase==='done') && S.history.length ? S.history.at(-1) : S.trick;
     
    const free=top+(contract() ? 71 : 34);
     
    const laid=flat ? (low-ch)/2 : Math.max(free,Math.min(cy-ch*.16,low-36-ch)), side=flat ? laid : Math.max(free,cy-ch*.84);
     
     
    const k=rest ? Math.max(.5,Math.min(1,(side-62)/ch)) : 0;
    if (rest) for (const p of [1,2]) row(S.hand[p],seat(p),3-ch*(1-k)/2,Math.min(W*.46,cw*k*(1+.6*(S.hand[p].length-1))),100,k);
    const foot=Math.max(laid,side)+ch, mineAt=play ? Math.max(low-26,Math.min(low-15,foot+(innerWidth<390?16:10))) : low-(bidding ? 19 : 26);
    for (const [p,c] of trick) put.set(c,[cx-cw/2+[0,-1.12,1.12][p]*cw,p ? side : laid,400,1]);
     
    const heaps=[[],[],[]];
    S.history.forEach((t,i) => {
      const w=(S.history[i+1] || S.trick)[0]?.[0] ?? S.turn;
      if (t!==trick) heaps[w].push(...t.map(x => x[1]));
    });
    if (play || S.phase==='done') heaps.forEach((h,p) => {
      const across=Math.max(3,Math.min(W*(flat ? .18 : .25)-cw/2,cx-1.62*cw-10-cw)), right=cx+cut*(cw+5)/2+8;
      const x=p ? p===1 ? across : W-cw-across : W-cw-3, y=p ? Math.max(free,top+34) : right<x ? low : low-34;
      h.slice(-5).forEach((c,i) => { const d=Math.min(h.length,12)*.3-(4-i)*.3; put.set(c,[x-d,y-d,10+i]); });
    });
    const news=arrived(S.hand[0]);
    cards.forEach((e,c) => {
      const pos=put.get(c); e.hidden=!pos;
      if (!pos) return;
      const [x,y,z,k]=pos, own=z>=300 && z<400, face=z>=300 || rest && z>=100 && z<200, enabled=own && active && a.includes(c);
       
      if (k != null || innerWidth < 390 || flat) e.style.transform='translate('+x+'px,'+y+'px) scale('+(k ?? 1)+')';
      e.style.zIndex=z;
      e.classList.toggle('small',k<1); e.classList.toggle('up',face); e.classList.toggle('mine',enabled); e.classList.toggle('sel',picks.includes(c)); e.classList.toggle('drawn',own && news.has(c));
      e.classList.toggle('no',own && active && !enabled); e.classList.toggle('closing',(collect || S.phase==='done') && trick.some(([p,id])=>p===S.turn && id===c));
      e.setAttribute('aria-label',face ? label(c) : T.back); e.tabIndex=enabled ? 0 : -1;
      e.setAttribute('role',enabled ? 'button' : 'img');
    });
    tags.forEach((e,p) => {
      e.style.left=(p ? seat(p) : cx)+'px'; e.style.top=(p ? rest ? 3+ch*k+13 : top+18 : flat && heaps[1].length ? top+52 : mineAt)+'px';
      e.classList.toggle('on',S.turn===p && !collect);
      const m=trick.find(x => x[0]===p)?.[2], against=+(p!==S.solo);
      const note=m ? T.meld+' +'+m : play || after ? S.t<0 ? T.tricks+' '+S.taken[p] :
        (against ? T.defence+' ' : '')+(S.points[against]+S.meld[against]) : p===S.fore ? 'Forhont' : '';
      e.textContent=!p && message || name(p)+(note ? ' · '+note : '');
    });
    CardReview.light(tags,play && S.solo>=0 && (p => (p===S.solo)!==!S.solo),S.hand,cards,trick);
    box.hidden=!me||play; box.innerHTML=box.hidden ? '' : ask(a); box.style.top=cy+'px';
    call.style.top=(rest ? 3+ch*k+34 : top+39)+'px'; call.innerHTML=contract();
     
    const close=y => y+ch>mineAt-9, crowded=!flat && trick.some(([p]) => p ? close(side) && tags[0].offsetWidth/2>cw*.62-2 : close(laid));
    call.style.visibility=''; tags[0].style.visibility=crowded ? 'hidden' : '';
    if (!box.hidden) {
      const need=box.offsetHeight; let from=bidding && !call.textContent ? top+34 : call.offsetTop+(call.textContent ? call.offsetHeight+4 : 0);
      let to=low-(bidding ? 36 : 32);
      if (to-from<need) { to=low-8; tags[0].style.visibility='hidden'; }
      if (to-from<need && call.textContent) { from=top+40; call.style.visibility='hidden'; }
      box.style.top=((from+to)/2)+'px';
    }
    space=S.hand[0].length ? null : {top:low,bottom:H,left:0,right:heaps[0].length ? cw+13 : 0};
    if (S.phase==='done') HandEnd.place(space);
    $('scoreline').innerHTML='<span>'+T.round+' '+(sheet.length+Number(!S.listed))+' / '+S.o.deals+'</span>'+
      totals().map((n,p) => '<span>'+name(p)+' <b>'+n+'</b></span>').join('');
  }
  function finish() {
    const r=R.score(S);
    if (!S.listed) { sheet.push({delta:r.delta}); S.listed=true; save(); }
    render();
    const total=totals(), over=sheet.length===S.o.deals, high=Math.max(...total), winner=total.indexOf(high);
    const heading=total.lastIndexOf(high)!==winner ? T.draw : T.winner+' · '+name(winner);
    const row=(x,a) => '<tr><th>'+x+'</th>'+a.map(n => '<td>'+n+'</td>').join('')+'</tr>';
    const count=S.skip ? T.skip : (S.t<0 ? T.tricks : T.points)+' · '+name(S.solo)+' '+r.count[0]+' / '+T.defence+' '+r.count[1];
    const main=(r.quiet ? T.quiet : part(0))+' '+signed(r.main);
    const seven=r.bonus ? ' · '+(S.seven<0 ? T.silent : T.seven)+' '+signed(r.bonus) : '';
    $('endh').textContent=over ? heading : T.handEnd;
    $('endb').innerHTML='<p>'+contract()+'</p><div>'+count+'</div><p class="ma-net">'+T.each+' · '+main+seven+'</p>'+
      '<table><thead>'+row('',T.names)+'</thead><tbody>'+row(T.round+' '+sheet.length,r.delta.map(signed))+row(T.total,total.map(signed))+'</tbody></table>';
    $('endgo').textContent=over ? T.match : T.next;
    $('endgo').onclick=() => start(over);
    const tricks=S.history.map((trick,i)=>({trick,winner:S.history[i+1]?.[0][0] ?? S.turn}));
    $('endb').innerHTML+=CardReview.tricks(tricks,T.names,face,(trick,i)=>S.t<0 ? 1 :
      10*(trick.filter(x=>R.rank(x[1])>=6).length + Number(i===tricks.length-1)));
    const [line,named]=HandEnd.rank(T.names,r.delta);
    Soli.told?.(r.delta[0]>0);
    HandEnd.show(T,line+(over ? ' · '+heading.replace(' · ',': ') : ''),{won:over ? winner===0 && total.lastIndexOf(high)===0 : r.delta[0]>0,short:!over,room:space,named});
  }
  function start(fresh) {
    arrived([]); EndShow.reset(); Computer.reset(); Computer.forget();
    Computer.cancel(timer); collect=false; picks=[]; message='';
    if (fresh) sheet=[];
    S=fresh ? R.start(rules) : R.again(S);
    $('end').hidden=true; advance();
  }
  function advance() {
    collect=false; save(); render();
    if (S.phase==='done') return finish();
    if (S.turn) timer=Computer.next(() => step(R.decide(S,level)),S.phase==='play' ? 650 : 480);
  }
  function unhint() { board.querySelectorAll('.hint').forEach(e => e.classList.remove('hint')); }
  function step(x) {
    unhint();
    if (!S.turn) Soli.played();
    const w=R.move(S,x);
    picks=[]; message='';
    if (w>=0) {
      save(); collect=true; render(); timer=setTimeout(advance,Computer.delay(1150));
    } else advance();
  }
  function tap(c) {
    if (collect || S.turn || cards[c].hidden) return;
    if (S.phase==='play' && S.hand[0].includes(c) && !R.legal(S).includes(c)) { message=T[R.reason(S,c)]; return render(); }
    if (!cards[c].classList.contains('mine')) return;
    if (S.phase==='drop') {
       
      hold=0;
      if (picks.includes(c)) picks=picks.filter(x => x!==c);
      else if (picks.length<2) picks.push(c);
      render();
    } else step(c);
  }
   
  board.addEventListener('click',ev => { if (collect) { ev.stopPropagation(); Computer.cancel(timer); advance(); } },true);
  let hold=0;
  box.onclick=ev => {
    const id=ev.target.closest('button')?.dataset.a;
    if (!id || S.turn || collect || ev.detail && ev.timeStamp<hold) return;
    if (ev.detail) hold=ev.timeStamp+400;
    step(id==='bury' ? picks : id);
  };
  $('hint').onclick=() => {
    if (collect || S.turn || S.phase==='done') return;
    const x=R.decide(S,3);
    if (S.phase==='drop') {
      picks=x.slice(); render();
      return [...picks.map(c => cards[c]),box.querySelector('[data-a=bury]')].forEach(e => e?.classList.add('hint'));
    }
    const e=typeof x==='number' ? cards[x] : box.querySelector('[data-a="'+x+'"]');
    unhint();
    e.classList.add('hint');
  };
  $('new').textContent=T.match;
  $('new').onclick=() => CardReview.confirmNew(T, sheet.length < S.o.deals && (sheet.length || S.phase!=='trump'), () => start(true));
  $('opt').value=level;
  $('opt').onchange=() => { level=Number($('opt').value); write(KEY+'-opt',level); render(); };
  const panel = $('rulesBox');
  if (panel) {
    const fill = () => { panel.innerHTML = `<h2>${esc(T.rules)}</h2>${OPTS.map((o) => (o.values ? `<label class="opt"><span>${esc(o.label)}${o.note ? `<small>${esc(o.note)}</small>` : ''}</span><select data-o="${o.id}">${o.values.map((v, i) => `<option value="${v}"${String(rules[o.id]) === String(v) ? ' selected' : ''}>${esc(o.names?.[i] ?? v)}</option>`).join('')}</select></label>` : `<label class="opt"><input type="checkbox" data-o="${o.id}"${rules[o.id] ? ' checked' : ''}> <span>${esc(o.label)}${o.note ? `<small>${esc(o.note)}</small>` : ''}</span></label>`)).join('')}<p class="note">${esc(T.rulesNote)}</p><button type="button" class="done">${esc(T.done)}</button>`; };
    $('rules').onclick = () => { fill(); panel.showModal(); };
    panel.addEventListener('click', (ev) => { if (ev.target === panel || ev.target.closest('.done')) panel.close(); });
    panel.addEventListener('change', (ev) => { const o = ev.target.dataset.o; if (!o) return; rules[o] = ev.target.type === 'checkbox' ? ev.target.checked : Number(ev.target.value); try { Soli.store.setItem(RKEY, JSON.stringify(rules)); } catch {   } });
  }
  const root = document.documentElement, look = { table: 'green', back: 'red', cards: 'classic' }; try { Object.assign(look, JSON.parse(Soli.store.getItem('solicards-look') || '{}')); } catch {   }
  const paint = () => { for (const k in look) root.dataset[k] = look[k]; }; paint();
  const sty = $('sty');
  sty.innerHTML = Object.entries({ table: ['green', 'blue', 'wine', 'night'], back: ['red', 'blue', 'green', 'black'], cards: ['classic', 'holdem', 'four', 'big', 'old'] }).map(([k, v]) => `<div data-row="${k}">${v.map((x) => `<button type="button" class="sw sw-${k}" data-k="${k}" data-v="${x}" aria-label="${T.styles[k]} · ${T.styles[x]}"></button>`).join('')}</div>`).join('');
  sty.onclick = (ev) => { const b = ev.target.closest('button'); if (!b) { if (ev.target === sty) sty.close(); return; } look[b.dataset.k] = b.dataset.v; try { Soli.store.setItem('solicards-look', JSON.stringify(look)); } catch {   } paint(); render(); };
  dress();
  view.palette(() => { dress(); render(); });
  $('style').setAttribute('aria-label',T.style);
  $('style').onclick = () => sty.showModal();

  $('end').classList.add('marias-end');
  addEventListener('resize',render);
   
  if (!saved.S && !location.hash) addEventListener('pageshow',() => requestAnimationFrame(() => {
    const top=$('rules').getBoundingClientRect().top;
    if (top<0 && board.getBoundingClientRect().bottom-top<=innerHeight)
      $('rules').scrollIntoView({block:'nearest',behavior:'instant'});
  }),{once:true});
  Computer.undo(() => ({S,sheet}),was => {
    arrived([]); EndShow.reset(); $('end').hidden=true; board.closest('.desk').inert=false;
    Computer.cancel(timer); picks=[]; ({S,sheet}=was); advance();
  });
  advance();
  requestAnimationFrame(() => requestAnimationFrame(() => board.classList.add('ready')));
})();
