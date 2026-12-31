 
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
 
 
 
 
 
 
const Matches = (() => {
  const digits = [0x3f,0x06,0x5b,0x4f,0x66,0x6d,0x7d,0x07,0x7f,0x6f];
   
  const also = [[0x30,1],[0x7c,6],[0x27,7],[0x67,9]];
  const names = new Map([...digits.map((mask,d) => [mask,String(d)]), ...also.map(([mask,d]) => [mask,String(d)]), [0,' ']]);
  const signs = {'-':1, '+':5, '=':3};
   
  const tasks = {m:[1,1], w:[2,2], a:[0,1], t:[1,0]};

  const count = n => { let k = 0; for (; n; n &= n-1) k++; return k; };
  const isSign = c => c in signs;
  const flat = m => count(m & 3);
   
  const tidy = m => [0,1,1,3][m & 3] | m & 4;
  const parse = text => [...text].map(c => ({sign:isSign(c), mask:isSign(c) ? signs[c] : digits[c]}));
  function name({sign,mask}) {
    if (!sign) return names.get(mask) ?? (mask === 64 ? '-' : '?');
    const m = tidy(mask);
    if (!m) return '';
    return Object.keys(signs).find(c => signs[c] === m) ?? '?';
  }
  const read = slots => slots.map(name).join('');

   
   
  function truth(text) {
    const sides = text.split('=').map(s => s.replace(/ *([-+]) */g,'$1').trim());
    if (sides.length < 2 || !sides.every(s => /^[-+]?\d+([-+]\d+)*$/.test(s))) return false;
    const [first,...rest] = sides.map(s => s.match(/[-+]?\d+/g).reduce((sum,n) => sum+Number(n),0));
    return rest.every(n => n === first);
  }

   
  function changes(from, to) {
    let gone = 0, added = 0;
    from.forEach((a,i) => {
      const b = to[i];
      if (a.sign) {
        const f = flat(a.mask)-flat(b.mask), v = (a.mask >> 2)-(b.mask >> 2);
        gone += Math.max(0,f)+Math.max(0,v);
        added += Math.max(0,-f)+Math.max(0,-v);
      } else {
        gone += count(a.mask & ~b.mask);
        added += count(b.mask & ~a.mask);
      }
    });
    return [gone,added];
  }
   
  function free({sign,mask}) {
    if (!sign) return [0,1,2,3,4,5,6].filter(b => !(mask >> b & 1));
    if (!(mask & 3)) return [0];
    return flat(mask) === 2 || mask & 4 ? [] : [mask & 1 ? 1 : 0, 2];
  }

  const shapes = {
    digit:[...names.keys(),64].map(mask => ({sign:false,mask})),
    sign:[...Object.values(signs),0].map(mask => ({sign:true,mask}))
  };
   
  function solve(text, task, test = truth) {
    const start = parse(text), [out,into] = tasks[task], found = [];
    const reach = start.map(slot => shapes[slot.sign ? 'sign' : 'digit']
      .map(shape => [shape,...changes([slot],[shape])])
      .filter(([,gone,added]) => gone <= out && added <= into));
    function go(i, gone, added, slots) {
      if (gone > out || added > into) return;
      if (i < start.length) {
        for (const [shape,g,a] of reach[i]) go(i+1, gone+g, added+a, [...slots,shape]);
        return;
      }
      if (gone+added === 0 || (out && into && gone !== added)) return;
      const end = read(slots);
      if (test(end)) found.push({slots, text:end, early:gone < out || added < into});
    }
    go(0,0,0,[]);
    return found;
  }

   
  const spot = [[.5,0,0],[1,.5,1],[1,1.5,1],[.5,2,0],[0,1.5,1],[0,.5,1],[.5,1,0]];
  const length = .84, gap = .46, side = .43;
  function layout(slots) {
    let x = 0;
    const left = slots.map((slot,i) => {
      if (i) x += slot.sign || slots[i-1].sign ? side : gap;
      const at = x;
      x += slot.sign ? length : 1;
      return at;
    });
    return {left, width:x};
  }
   
  function place(slot, bit, left) {
    if (!slot.sign) { const [x,y,up] = spot[bit]; return [left+x,y,up]; }
    const x = left+length/2;
    if (bit === 2) return [x,1,1];
    if (flat(slot.mask) === 2) return [x,bit ? 1.2 : .8,0];
    return [x,slot.mask >> bit & 1 || !(slot.mask & 3) ? 1 : 1.6,0];
  }
   
  function nearest(places, x, y, reach, half = .34) {
    let best, least = reach;
    for (const [p,[px,py,up],free] of places) {
      const dx = Math.abs(x-px), dy = Math.abs(y-py);
      const d = (up ? Math.hypot(dx,Math.max(0,dy-half)) : Math.hypot(Math.max(0,dx-half),dy))*(free ? .8 : 1);
      if (d < least) { least = d; best = p; }
    }
    return [best,least];
  }
   
   
  function landing(places, x, y, finger) {
    const [high,far] = nearest(places,x,y,.6,0), [low,off] = finger === undefined ? [] : nearest(places,x,finger,.45);
    return low !== undefined && (high === undefined || off+.12 < far) ? low : high;
  }

  return {digits, also, tasks, parse, read, truth, changes, free, flat, tidy, solve, layout, place, length, nearest, landing};
})();
if (typeof module !== 'undefined') module.exports = Matches;
const MatchPuzzles={"levels":["m2-1=2 m2+9=2 m6+2=2 m3-1=1 m0-2=4 m2+1=2 m7+2=0 m2+9=8 m4-3=2 m2+4=0 m2-2=1 m5-1=2 m3-1=4 m4-2=3 m0+2=8 m1+2=2 m5-2=1 m0-7=2 m3+2=4 m4+2=0 m4-1=2 m2+3=7 m0-2=7 m1+1=3 m4-1=5 m2+1=4 m3-2=3 m2+0=11 m7-1=0 m2+1=5 m4-2=1 m3-3=1 m0+2=11 m0-5=1 m2-2=6 m1+2=4 m7-3=2 m0-4=5 m3+1=3 m2-6=2 m2+4=7 m3+2=3 m1+8=0 m2-2=9 m5+1=4 m7-4=2 m2+3=3 m3+0=12 m2-9=2 m5-2=5 m7-2=4 m1+3=3 m0+1=10 m7+3=12 m6+2=11 m2+8=11 m0+4=10 m7-5=4 m9+1=1 m2+6=11 m7+2=10 m4+0=10 m2+5=5 m1+9=1 m3+1=6 m2+9=12 m8-0=2 m4+5=7 m3+4=6 m1+3=6 m2+7=10 m0+5=11 m5+4=7 m3+6=12 m1+9=7 m3+2=6 m6+0=12 m5+2=5 m6+3=12 m6-3=1 m2+3=6 m5+0=11 m6+3=8 m0-8=1 m3+4=9 m6-3=2 m2+1=8 m5+3=7 m6+1=10 m3+5=10 m1-9=1 m1+2=8 m3+6=8 m8+8=10 m4+3=9 m8+2=0 m8-2=9 m6-3=4 m3+9=3 m5+3=10 m2+8=6 m5+4=6 m7+3=9 m9+6=12 m3+6=11 m2+6=1 m6-4=5 m3+8=10 m1+8=1 m3+5=6 m6+2=1 m9+4=10 m8+3=10 m9-3=4 m8+5=11 m1-7=2 m1+5=9 m9+3=11 m0+1=8 m6-5=3 m1-2=6 m7-1=9 m8-2=1 m7-1=2 m5+8=11 m1-6=2 m9-7=3 m5+6=5 m7-9=7 m3+7=2 m6+1=12 m8-6=3 m6+5=5 m9+6=6 m8-2=2 m1+6=12 m8-3=6 m8+7=3 m6+9=6 m1+9=12 m9+1=8 m7+0=1 m9+4=1 m7-7=9 m0+8=3 m1+9=8 m0+7=1 m4+9=1 m1+7=0 m5-4=8 m9+1=12 m3+0=8 m6+9=9 m1+5=2 m9-0=7 m3+8=3 m0+3=8 m1-9=2 m7+1=0 m1-0=7 m9+6=9 m6+4=3 m0+6=2 m5+4=2 m7+5=7 m5+7=2 m1+1=6 m0+2=6 m8-0=1 m5+7=7 m1-7=8 m5+9=5 m3-6=4 m3+1=8 m7-5=7 m3+8=9 m4+9=3 m0+7=9 m6+5=9 m5-7=5 m9+8=3 m4-2=8 m9+6=2 m5+6=9 m0+0=8 m8+2=5 m2-4=8 m4-7=5 m2-7=8 m1+6=5 m7+1=5 m8-2=8 m2-6=7 m7-2=8 m5+7=5 m7+5=1 m2-8=8 m3-2=6 m8-3=0 m3+4=5 m8-1=1 m4+6=5 m5+5=1 m3-0=8 m0+9=11 m3-7=8 m6+4=5 m8-2=11 m3-8=0 m3+8=5 m8+6=0 m5-6=4 m2-8=11 m8-0=3 m9+7=1 m6+8=0 m5+5=4 m3-4=9 m9+6=3 m8+0=9 m3+9=6 m2-3=9 m6+0=8 m4+9=5 m8+9=0 m6+9=3 m3-2=9 m8+6=5 m8-3=12 m9+8=0 m6-7=12 m4-1=9 m6+8=5 m7+9=9 m9-1=4 m3+9=5 m5-9=1 m5+8=6 m8+9=10 m9+1=6 m5-3=8 m9-6=5 m8+5=6 m9+8=10 m5-1=9 m7-3=5 m9-5=6 m5-7=8 m6-6=9 m2-9=5 m8-1=10 m6+5=0 m4-8=10 m3+7=12 m9+6=11 m6+5=3 m5+6=3 m8-4=10 m8+1=0 m9+9=1 m6+9=11 m9-7=12 m5-9=3 m4-9=7 m1-6=6 m8-6=12 m7-9=12 m5-3=9 m9-4=7 m6-1=6 m9+5=6 m6-8=12 m5-7=6 m9-9=6 m5-6=10 m5+9=6 m6-0=8 m5-6=8 m9-6=7 m6-5=10 m9+8=5 m8-5=11 m6-5=8 m7-8=9 m5-8=5 m9-8=5 m2+3=4 m6-8=5 m5-6=9 m6-9=5 m5-8=9 m8-3=9 m5-8=6 m8-9=11 m6-5=9 m9-6=11 m5-8=11 m9-8=11 m6-9=11 m6-9=9","m22-2=21 t16-13=2 a13+9=28 m18+2=21 m21-2=10 t1-0+7=2 a9+2-8=2 m12-7=13 m22+9=22 t4+2+3=3 a22-2=24 m25-1=22 m42+1=45 t4-8-1=3 a5+2+2=5 m17-2=3 m20+5=31 t18+15=34 a29-2=21 m22+1=24 m20-7=22 t3+4-2=6 a10+8=10 m2+19=11 m27+8=21 t13+7=14 a12+9=20 m74-2=71 m15-2=11 t2+5+7=0 a28-4=32 m22-3=17 m16-11=3 t18+12=22 a1+2+6=5 m27+4=21 m35+1=34 t2+9-1=4 a11+7=24 m12+7=10 m16+2=12 t6+1-1=5 a26-6=22 m26-5=24 m22+6=14 t0-4+5=7 a20+5=26 m19-7=22 m27+1=25 t6+3-0=3 a3-2+9=9 m12+8=21 m2+77=80 t1-8+5=0 a1+0-1=8 m27-5=24 m1+15=28 t24+8=33 a26-8=34 m15+2=27 m12+9=4 t7+3-6=5 a3+6-8=3 m63+1=82 m16+2=28 t4-9+5=4 a21+16=31 m37+1=92 m22+8=40 t1-0+2=9 a6+9-6=8 m21+9=27 m12-3=19 t0-4+8=2 a10+18=36 m22-3=26 m8+14=80 t21+3=18 a19-3=22 m29+7=21 m10-6=1 t6+3-1=7 a3+0-2=7 m1+25=38 m12-9=2 t1-0+4=9 a17-5=8 m78-40=22 m11+1=16 t7-0-6=7 a7-9+8=7 m27-13=34 m45-27=70 t22+8=22 a3+7-2=6 m29+12=32 m55+13=43 t8-2+0=4 a1-1-2=2 m16+1=20 m22-9=12 t4-7+6=2 a13-4=3 m31+7=88 m18+6=28 t19+5=14 a3+1+5=5 m50+4=60 m13-1=8 t4+7+2=7 a2-3+9=7 m12+13=35 m39-2=47 t2-5+9=0 a6+3-1=0 m13+11=8 m62+8=66 t17-7=18 a2-2-4=0 m12-1=19 m23+6=34 t7+0-2=6 a1-0+8=3 m87+8=67 m18-6=2 t8+2-1=5 a6+1-8=5 m52+13=76 m25+6=23 t8-5+3=7 a17+11=29 m14+3=29 m92+4=90 t22-8=16 a9-0+6=7 m11+13=26 m73+1=66 t4+3-7=8 a4-3+6=9 m18-4=23 m13+19=22 t0-2+7=6 a6-6+3=9 m46-8=28 m23-4=18 t3+7+4=6 a5+0-8=1 m57+4=91 m24+15=37 t28-15=19 a29+11=39 m28-2=38 m81-8=88 t1-6+6=7 a2-9-8=1 m24+9=25 m92+5=83 t7-8+7=5 a0+9-0=1 m18-1=5 m20-8=13 t3-7+6=1 a8+6-5=3 m46+9=31 m17+3=29 t29-3=28 a15+10=29 m6+88=76 m18-4=5 t19+13=26 a29-1=29 m28+5=31 m29+8=57 t8-6+2=0 a7-8-3=2 m29+8=47 m59+22=78 t2+9-6=1 a5+6-4=8 m23+4=39 m11-1=19 t7-6+5=7 a16+10=34 m18+6=76 m13-10=8 t29-18=13 a26+5=35 m76+3=67 m14+6=9 t3-0+9=6 a1+9-8=1 m18-8=0 m90-3=35 t8-8-1=7 a4+5-1=6 m15-8=3 m58+3=87 t4-6+7=9 a23-15=7 m12-9=15 m27+5=38 t6-6+3=2 a6+5-0=3 m59-40=25 m24+6=19 t3-8+8=4 a3-8-9=4 m62-56=27 m25-8=31 t9-8-7=0 a9+0-2=6 m16+13=31 m49+6=45 t3-5+8=8 a6-6-2=0 m25+10=16 m91-75=10 t8-9+1=4 a3-5+5=9 m13-9=14 m10-13=9 t2+6-6=3 a0-1-6=1 m88+5=54 m27-8=33 t3+8-2=8 a19-5=24 m97+3=98 m15+13=26 t19+11=38 a26-18=9 m28+5=38 m74-5=88 t4+8-8=2 a9+0-4=4 m29-12=37 m66+8=50 t8+1+8=1 a4-3+7=9 m26-6=13 m25-8=26 t6-6+1=2 a19-8=10 m86+1=95 m29-7=26 t9+1+4=8 a1-8-0=9 m90-8=61 m25+15=46 t29+8=29 a13-5=9 m19-6=21 m5+56=91 t8+5-7=8 a5-4-1=8 m18+9=37 m93-2=96 t9+4-9=8 a6-6-7=7 m19+5=26 m18+6=15 t6-1+5=9 a5-5-8=8 m64-49=45 m16+17=29 t8+9-7=4 a7-9-7=9 m78+5=99 m29-5=30 t7+8+9=8 a4-2-3=5 m19+17=26 m39-9=80 t8-7+7=6 a2-7-4=5 m29-19=1 m85-16=81 t14+6=19 a6-2-5=9 m23-18=19 m18-7=19 t5+6-1=9 a5-7-4=2 m18+79=69 m29-8=33 t29+6=29 a3-7-4=6 m85-94=35 m15+16=29 t8+7+8=7 a8-1-5=4 m29-9=11 m18+97=99 t9-7+3=6 a4-1-0=5 m16+9=35 m59-6=99 t8+4-8=6 a4-3-4=5 m16+9=19","w2-1=4 m3-1-0=1 w1-4=2 m2-5-1=2 w2+1=1 m0+2-2=4 w1-2=7 m1-2=1 w4+2=1 m2-1-4=3 m0-5-3=1 w2-7=1 w1-5=2 m0+7+3=2 w2+2=0 m5-4-2=1 m2-0+5=1 w7+1=2 w2+7=1 m4-3+0=2 w2-1=7 m4-5-1=2 m2-4=2 w1-0=2 m2+7+1=0 w2-3=2 w7-7=2 m2+1-4=1 m0-4-0=5 w2-2=5 w4-2=7 m2+8+3=3 w2+0=1 m2-4+0=2 w2-4=7 m5-1-7=4 w7-2=7 m0-1=1 w6-7=6 m0-1+1=2 m7-1-3=4 w1-3=1 w2+7=4 m2+6-7=2 w1+3=1 m4-4-2=2 m7+2+5=3 w2+5=2 w0+2=12 m8+3+8=7 w2+5=1 m1-5-1=3 m0-2=2 w2-4=3 m7+1+4=5 w4+3=2 w2-6=1 m4-3-3=2 m2+4-0=8 w2+0=12 w2+3=14 m6-7+2=2 w2+3=0 m5-3+2=0 w2+6=16 m0+4-8=2 w3+4=1 m1-3=2 w0+1=12 m1+2-5=2 m3-6+1=2 w8+4=8 w3+7=1 m4+4+7=5 w2+7=12 m0-1+2=3 m6+6+2=0 w4+4=0 w1+0=12 m0+2+8=5 w4+8=8 m0-5-2=3 m2-3=1 w8+9=2 m2-1+9=1 w2+4=14 w7+8=2 m1+0-3=2 m0+2-0=8 w1-2=2 w0+7=0 m4+7+4=5 w9+8=2 m4-5-4=5 w2-3=5 m7+5+4=0 w4-1=14 m1-4=3 w5-2=14 m4-1+7=4 m3+7+1=5 w1+2=1 w0+2=17 m4+9-1=2 w3-2=14 m3-3-5=5 m0-7+4=5 w1-4=14 w3+2=0 m8-0+2=8 w5-4=12 m1+3-6=2 m0-4=4 w4-3=7 m3+8+3=0 w0+6=1 w2+0=17 m7-2+6=1 m1-4-2=9 w0+0=12 w7+3=0 m7-9+2=1 w3+2=14 m7-3+5=1 w8-2=4 m0+3-4=6 w4+7=5 m1-5=4 w9-1=1 m7-6-2=1 m3+2-0=9 w0+7=6 w7+6=0 m5+4+6=4 w8-4=2 m3-1-6=4 m3+0-8=4 w0-6=7 w5+5=2 m7+2-1=9 w7+0=6 m1-6-2=7 m2-5=3 w6+7=0 m9+7+8=0 w4+4=6 w2+8=12 m4+3-9=2 m2-4-3=9 w4+7=8 w7+8=6 m5-8+3=2 w1-6=0 m0-4+4=8 w6+1=3 m6-3-1=5 w8+2=12 m3-5=2 w6+3=1 m7-2+9=4 m9-7+7=2 w5+7=0 w9+8=1 m0+6+4=6 w1+6=3 m6-5-3=2 m1-7-3=6 w6+6=1 w8-2=12 m9-4-1=0 w2-6=5 m3-8-2=3 m4-7=3 w2+6=14 m6+7-5=2 w8-8=1 w2+3=15 m4+1-9=4 m9+8+6=1 w6-2=17 w6+0=1 m5-3-2=8 w6+2=14 m5-0+6=1 w7+6=6 m9+5-2=0 w3+2=15 m2-7=5 w2-6=17 m5-7-5=7 m1-3+8=8 w6-0=7 w0-7=6 m6+3+5=3 w1-8=12 m5-4-6=5 m6-3+3=7 w6-3=18 w6-9=17 m2+5-9=3 w0-3=14 m5-8-2=5 m2-6=4 w5+7=6 m8-5+4=0 w8-1=12 w7-7=15 m3-8+1=6 m9-5+2=3 w6-7=3 w2+4=19 m1-0+6=8 w1-9=11 m7-5-6=4 w0-8=12 m5-2+7=9 w5-0=17 m0-5=5 w7-9=0 m6-7-4=5 m1+0-6=6 w4+2=19 w0+5=17 m8-0+7=8 w2-7=18 m6-4-7=5 m7-1-0=9 w0-5=17 w2+5=18 m3+3-8=5 w6-8=7 m7-6-5=4 m2-8=6 w5+0=17 m7-9-5=2 w0-1=18 w4+6=17 m3-5+2=4 m9+4-5=3 w5+2=18 w0-3=15 m2+9-8=5 w6-6=7 m9-4+5=0 w5-0=10 m9-0-1=5 w6+4=17 m6-7=1 w5-3=13 m8-1-9=2 m2+5-9=8 w1-6=9 w0-6=14 m6-0+9=1 w20+6=14 m1-9-2=6 m4+8-8=5 w0-5=10 w7-5=8 m8-3-5=7 w2-0=17 m8-2-9=3 m1-6=5 w6-0=14 m1-3+8=9 w2+9=16 w2-5=8 m9-8-4=3 m7-2-9=6 w3-6=17 w0+3=16 m8-1-9=4 w0-7=19 m3-4-8=9 w9+2=16 m7+9-6=3 w0-9=17 m3-8=5 w3-9=17 m3-8-4=9 m4-4-8=9 w0-6=16 w5-8=17 m6-6+1=9 w0-5=18 m6-7-5=6 m9-4-1=9 w8-5=13 w9-3=17 m6+5-7=9 w8-3=16 m8-5-8=5 m1-9=8 w3-6=18 m7-9+5=6 w5-8=13 w0-9=16 m5-8-5=8 m8-5-6=5 w3-8=16","w14-4=2 w2+10=6 w22-12=21 w1-2-1=1 w21-2=27 m7-21=14 w22-12=7 w12+21=45 w12+5=2 w14-2=4 w2+2+0=1 w22-2=25 w1+17=43 w16+5=40 w22-7=12 m2-27=25 w25-1=21 w73+2=31 w24-2=27 w1-2-1=4 w12+2=6 w27-1=24 w79-1=22 w12-3=12 m23-45=22 w22+2=15 w2-4-1=7 w11+2=0 w33+2=30 w15-4=22 w12-5=24 w64-1=17 w21-4=25 w7+1-2=1 w22-12=13 m50-51=1 w10-2=27 w34-5=10 w22-3=27 w26-2=22 w2-7+1=1 w22+4=17 w42+5=16 w27+2=32 w17-17=2 m7-20=13 w12+7=14 w13+8=5 w25-12=3 w1-2+4=4 w27+2=40 w20-15=2 w21+74=45 w22+4=34 m4-12=8 w17-5=21 w3-2-4=1 w12-5=17 w23+71=74 w23-7=11 w11+3=11 w2+46=61 w24+2=34 w1-1-4=0 w15+2=20 m2-20=18 w13+6=2 w8+72=60 w18+2=8 w12+11=32 w4-1+2=7 w18+3=2 w23+32=33 w12-16=1 w22-2=18 m9-11=2 w25+5=22 w78-2=26 w21+11=23 w2-1+7=1 w20+2=37 w16+2=24 w7+41=76 w28+2=32 m14-26=12 w21+6=42 w4+2-1=4 w24+7=25 w32+5=53 w20+3=14 w23+4=10 w23-8=52 w16+2=6 w6+8+3=0 w21+7=34 m13-30=17 w27-16=2 w67+24=32 w21+12=45 w20+4=40 w2-7-4=4 w17-7=23 w28+5=18 w12+17=27 w27-2=16 m2-31=29 w17-4=6 w9+15=72 w20+3=10 w2+2-3=7 w17+5=3 w23-17=24 w52-6=77 w16+2=27 m16-22=6 w17+2=30 w4-2-7=7 w26+7=20 w5-29=17 w25+3=14 w18+4=8 w19+6=9 w23-15=0 w2+1-1=7 w29-11=1 m29-32=3 w10+11=32 w33+23=54 w25+4=13 w18+1=6 w7+2+7=1 w14+3=31 w8+23=69 w28+3=42 w11+6=32 m3-28=25 w17+3=10 w53-32=62 w24+15=20 w2-4-7=4 w10+7=31 w17-10=24 w41+3=14 w27+5=13 m57-71=14 w26+6=21 w0+7+8=2 w27-5=40 w18-1=60 w17-1=30 w27-17=25 w79+1=33 w22+13=26 w2-4-7=7 w28+8=48 m27-33=6 w21+8=40 w56+4=37 w26+2=48 w27+17=32 w0+4+0=2 w17-5=31 w46+52=74 w21+17=43 w17-10=27 m74-76=2 w28+8=40 w29-74=6 w10+6=32 w2+0+2=9 w26-13=21 w20-18=22 w35+34=15 w24+7=18 m9-33=24 w25+2=19 w8+0+7=2 w10+5=31 w33-3=81 w12+7=36 w21+8=43 w41-3=85 w17-13=23 w4+5+3=2 w16+3=5 m31-40=9 w20-3=35 w9-26=15 w23+6=44 w19+2=26 w4+7+0=1 w25-11=33 w82-8=69 w27-12=28 w18+8=42 m54-76=22 w20+10=28 w5+17=39 w10+7=16 w7+3+1=1 w25+17=25 w13+12=33 w53+46=72 w23+6=47 m8-33=25 w15+12=30 w2+2+0=9 w12+8=33 w77+38=72 w29+10=21 w15+6=27 w90-6=28 w25-10=34 w1-4-7=5 w23+11=28 m4-19=15 w26-15=24 w74-8=87 w23+13=34 w19+4=41 w5-4-5=1 w11+7=36 w64-51=35 w26+3=15 w25+17=47 m44-62=18 w20+9=48 w5+97=81 w29+3=47 w6+7+2=0 w16+2=36 w23+7=49 w83+32=98 w29+4=45 m47-68=21 w23+6=46 w8+1+6=2 w25-15=26 w58-7=16 w18+2=39 w21+13=19 w78-2=99 w18+4=33 w3+2-3=7 w29+6=18 m9-18=9 w18-14=20 w45+16=29 w28+9=43 w18-5=23 w4+9+4=2 w19+4=30 w9+45=83 w25+7=49 w26+13=28 m55-61=6 w17+8=16 w19-8=33 w23-5=36 w9+4+8=2 w26+8=45 w29-13=23 w68+72=97 w26+3=49 m57-63=6 w11+11=38 w2+8+9=4 w28-3=45 w56-24=65 w25+5=48 w18-4=33 w53+65=70 w19+8=40 w5-7-4=7 w25-18=23 m70-88=18 w15+9=40 w61-30=79 w19+7=33 w17+5=38 w0+0+6=7 w19-2=36 w93-68=42 w29+17=47 w19+8=47 m75-99=24 w18+3=35 w82-65=35 w19+8=38 w3+8+6=0 w18+5=38 w19-1=36 w60-5=98 w26-15=28 m59-65=6 w16+18=43 w4-5-7=7 w15+8=39 w68-53=47 w19-18=6"],"daily":"m59+5=44 m26-4=25 m29+42=81 a0-8-4=4 m77-6=55 m86-55=26 m64+14=69 m17+6=25 t9+6-5=9 m19-8=2 m9-23=26 t18+7=29 t8-6+7=3 m19+1=30 m4+46=62 m77-22=53 m29+3=31 m11+9=8 a5-4-5=6 t18+9=21 m10-15=9 m7+15=29 a10+19=37 a6+7-7=5 a6+4-8=4 m59-6=62 a3+5-7=5 m94-75=21 t3-6+3=1 m78-6=69 t13+2=16 t9-6-3=1 m14+1=13 m56+23=86 a7-2-1=8 m29-3=24 m10-14=2 t4+9-8=1 a1+5-3=4 m23-8=14 m25+6=13 m19-2=27 t6-8+5=9 t2+3+5=4 t29+8=31 a25-6=31 a9-8-5=6 m7+30=49 m28+13=48 a6-4-7=9 t0+6-9=3 a0+2-7=9 m29+1=21 m11-6=12 m17+5=17 t9+8-6=9 t22+8=38 m17+8=5 a4+0-5=7 m2+16=28 m27+2=20 a5-5-3=3 t1+7-5=9 m26-16=5 m46-6=33 m11-9=3 t9-2+4=3 m67-5=98 m21-17=18 m39+46=91 t2+7-4=9 m74+6=58 m14+16=20 t6+8-3=3 a1+5-8=4 m26+5=20 m85+3=87 a22-11=5 m25+8=26 m25+8=18 m35+68=53 a11+5=17 a5-5-4=0 m22+9=41 m22-6=11 t15-8=6 m22-8=28 a23+9=38 a9-4-5=8 m50+7=59 m11+1=4 m71-8=80 m92+9=60 a0-7+5=6 m85+1=94 m21+6=30 m15+7=29 a4-6-4=6 a7-1+2=9 m82+8=51 t2+3+1=8 m23-17=0 m20+16=43 m13-3=9 m28+4=42 t8-4+7=9 m62-6=64 m19+4=33 m18-1=16 m19-17=6 t9-1-2=8 a1-1+4=6 a29-3=20 m20+5=34 m14+8=23 a1-0+6=9 m86-51=39 m15+10=31 m25+9=15 m10+14=33 m21+3=12 t10+6=15 t23+7=38 m29-8=22 t24-6=19 a4-6-2=8 m3+46=51 m18+4=23 t15+7=8 m22+12=44 a23-14=15 a3-6-7=2 a2-3-1=0 m1+34=85 m25-5=38 a0-3-2=1 m73+9=75 a26-5=23 m20+11=37 t27+8=33 m90-2=40 m22+1=25 m24-8=30 m62+5=53 a8-2-3=9 m21-18=13 a6-4+6=9 m26+1=39 a26-2=26 a6+4-4=5 m24+7=21 m29+3=37 m90+11=67 m51+8=51 m85-46=47 a24-1=17 m42+5=36 m22-3=75 a3+6-6=5 m21+79=54 m20-2=17 m23+5=19 m25-5=26 a0-5-9=4 t16+12=27 t3-3+9=8 a5-4-2=7 a5-3+1=4 t3+9+7=1 a5+6-5=7 t19+11=24 a0-9+2=1 t7-2+4=3 a5-2-5=8 m64+2=82 m10-6=15 m57+48=85 m45+4=60 t8-4+5=1 m89+5=68 t3-0+1=2 m28-10=28 m22-1=19 m14-1=15 m26-15=13 m60+21=79 t24+9=29 t6+8-7=5 m20-5=21 m12+4=0 m27+9=33 a1-1+1=3 m22-6=19 m15+7=12 m23+3=29 m58+7=45 t8-4-5=0 a0-6+9=1 m90+2=89 a15-8=1 m12+9=11 m19+5=34 m41+39=89 m70-8=92 m98-2=58 t11-1=18 t6-3-2=7 a3-5-8=0 m29+2=32 t6+7-8=7 m17+2=10 a10+5=23 m71+9=82 m18-9=8 a1+6-5=1 m61-9=56 a2-2+1=5 t6+3-6=9 t8-1-3=2 a6-3-8=1 m29-6=31 a29-11=16 a1+2+0=9 m13+5=0 t16+8=22 m11-6=16 m25-14=19 a1-5-6=2 m19+18=27 m24+1=17 t4+7+9=2 m12+16=22 m24-2=28 m29+6=21 t4-9+6=0 m41-2=29 a3+5-8=6 m12-8=18 t9+4-3=4 m13-9=7 m20-4=26 t4-3+4=9 t2-2+6=8 t6-5+1=0 m29+11=35 a4-0+8=4 m16+3=27 m21+5=29 m12+5=6 m19+6=11 m21-3=28 t29+12=47 t6-3+9=8 m3+39=43 m95-8=76 m17-19=7 a8-8+8=0 t4-5+8=5 t16+5=20 m33-7=16 m36-9=49 m25+12=27 m21-15=16 m23+9=31 t21+8=21 a0-5+1=4 t26+9=39 m69-31=52 m13+82=39 m13-9=13 m25-7=26 m77-3=20 t18-5=5 m21-11=20 t1+6+1=7 m21-4=27 m20-4=10 t10+6=18 m91-32=29 a0+1-8=9 t7+4+2=5 m95-2=95 a2-9-7=4 a1+6+1=6 t2+1+5=6 a1-3+9=6 m18+6=34 m13+1=13 m6+78=62 m29-8=35 t1+8-8=7 m66+2=86 m17-8=29 a9+1-9=7 t6+8+3=1 t8+6-6=7 a7-2+4=5 a2-8-7=3 m16+1=22 m13+9=32 m86-7=92 m35-6=88 a3+0+6=5 m47+5=38 m19+7=11 a17+5=23 m18+9=20 a8-7-1=2 m28+12=46 m18+2=30 m59-52=11 m23-1=24 a1-2+6=7 m23+7=32 m15+5=14 a2+9-2=3 m26+12=41 a7-3-2=8 m28-5=14 t8-0-4=2 m15+15=20 t18-8=2 m29-7=23 m20+6=33 m27-10=3 m27-1=20 t18-5=14 m29+8=25 m27+6=29 a10+1=19 m1+84=71 m59-32=81 m18+13=30 m12+59=75 t16-6=11 m26+7=13 m28+68=90 m17-4=12 m23+33=95 m69+23=93 m29+4=25 t5-3-8=2 m92+6=57 m11+2=14 t8-2-7=5 m15+9=5 t9-9+2=6 a6+8-7=9 m35+55=60 m28+9=25 a19+4=22 m95+8=47 m27-4=37 t9+5-1=7 m11+3=13 t18+3=15 m12+1=18 t8+0+3=9 t9-2-2=1 m97+5=56 m13-14=9 t1+7-9=5 m23-7=28 m73-4=83 m76+17=55 m11+6=18","examples":"m7+5=5 a7-4=11 t9+3=8 w6+7=6"};
 
(() => {
  const $ = id => document.getElementById(id), t = JSON.parse($('cfg').textContent);
  try {
    const look = JSON.parse(Soli.store.getItem('solicards-look'));
    if (look?.table) document.documentElement.dataset.table = look.table;
  } catch {}
  const challenge = Soli.challenge(t,'matches',() => ({
    started:g.past.length, resume:state.regular?.past.length && !state.regular.won ? regular : null
  })), key = 'solicards-matches', lang = Soli.edition;
  const lists = [...MatchPuzzles.levels, MatchPuzzles.daily].map(s => s.split(' '));
  const board = $('matches'), opt = $('opt'), DAILY = 4, TRAY = -1, PAD = .22;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const turns = {digit:[180,-90,-90,0,90,90,180], sign:[180,0,90]};

   
  const state = {level:0, at:[0,0,0,0], done:['','','',''], today:false};
  try {
    const saved = JSON.parse(Soli.store.getItem(key));
    if (saved && [0,1,2,3].includes(saved.level) && saved.at.every((n,i) => lists[i][n]) && saved.done.every(s => typeof s === 'string')) Object.assign(state,saved);
  } catch {}
  let g, task, text, first, home, left, width, goal, spots, sticks, unit = 1;
  let hand = -1, tip, press, over, last, fires;

   
  const laid = (places, skip = -1) => first.map(({sign},i) => ({sign, mask:places.reduce((m,p,k) =>
    k !== skip && p >= 0 && p >> 3 === i ? m | 1 << (p & 7) : m, 0)}));
  const where = (p, slots) => p === TRAY ? [width/2,2.68,0] : Matches.place(slots[p >> 3], p & 7, left[p >> 3]);
  const angle = p => p === TRAY ? 180 : turns[first[p >> 3].sign ? 'sign' : 'digit'][p & 7];
  const pretty = s => s.replaceAll('-','\u2212');
  const clock = sec => Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');

  function tick() {
    const now = performance.now();
    if (last != null && g) g.ms += now-last;
    last = g && !g.won && !document.hidden && !$('daymatch')?.open ? now : null;
  }
  function save() {
    if (!g) return;
    tick();
     
    const other = Soli.store.saved(key)?.done;
    state.done = state.done.map((s,i) => {
      const there = other?.[i] || '';
      return s.padEnd(there.length,'0').replace(/0/g,(_,n) => there[n] || '0');
    });
    try { Soli.store.setItem(key,JSON.stringify(state)); } catch {}
  }
  addEventListener('pagehide',save);
  document.addEventListener('visibilitychange',save);
  document.addEventListener('close',e => { if (e.target.id === 'daymatch') tick(); },true);

   
  function moved() {
    const gone = [], added = [];
    laid(g.now).forEach(({mask},i) => {
      for (let bit = 0; bit < 7; bit++) {
        const was = first[i].mask >> bit & 1, is = mask >> bit & 1;
        if (was && !is) gone.push(i*8+bit);
        if (is && !was) added.push(g.now.indexOf(i*8+bit));
      }
    });
    if (task === 't' && g.now.includes(TRAY)) added.push(g.now.indexOf(TRAY));
    return {gone,added};
  }
   
  function settle() {
    first.forEach(({sign},i) => {
      if (!sign) return;
      g.now.map((p,k) => [p,k]).filter(([p]) => p === i*8 || p === i*8+1).sort((a,b) => a[0]-b[0])
        .forEach(([,k],bit) => { g.now[k] = i*8+bit; });
    });
  }
  const rest = () => task === 'a' && !g.won ? home.length-1 : -1;
  const movable = () => g.won ? [] : task === 'a' ? [g.now[home.length-1]] : g.now;
   
  function open() {
    if (hand < 0) return [];
    if (task === 't') return [g.now[hand] === TRAY ? home[hand] : TRAY];
    return laid(g.now,hand).flatMap((slot,i) => Matches.free(slot).map(bit => i*8+bit)).filter(p => p !== g.now[hand]);
  }
  function remember() {
    g.past.push(g.now.slice());
    if (g.past.length > 40) g.past.shift();
  }
  function take(k) {
     
    if (Matches.changes(first,laid(g.now,k))[0] > Matches.tasks[task][0]) {
      const {gone,added} = moved(), one = added.includes(g.last) ? g.last : added.at(-1);
      remember();
      g.now[one] = gone.includes(home[one]) ? home[one] : gone[0];
      settle();
    }
    hand = k; tip = null;
  }
  function put(p, assisted = false) {
    if (p !== g.now[hand]) {
      remember();
      g.now[hand] = p; g.last = hand;
      settle();
      Soli.played(assisted);
    }
    hand = rest(); tip = null;
    const now = laid(g.now), [gone,added] = Matches.changes(first,now), [out,into] = Matches.tasks[task];
    if (gone+added && gone <= out && added <= into && Matches.truth(Matches.read(now))) return win();
    save(); draw();
  }

  function build() {
    const button = p => {
      const b = document.createElement('button');
      b.type = 'button'; b.dataset.p = p;
      if (p === TRAY) b.className = 'tray';
      return [p,b];
    };
    spots = new Map(first.flatMap((slot,i) => Array.from({length:slot.sign ? 3 : 7},(_,bit) => button(i*8+bit))));
    if (task === 'a' || task === 't') spots.set(...button(TRAY));
    sticks = home.map((_,k) => {
      const el = document.createElement('span');
      el.className = 'stick';
       
      el.tilt = ((k*37+text.length*11)%9-4)*.45;
      el.innerHTML = '<svg viewBox="-42 -9 84 18" aria-hidden="true"><use href="#match"/></svg>';
      return el;
    });
    board.replaceChildren(...spots.values(),...sticks);
  }
  function set(el, [x,y], a) {
    el.style.setProperty('--x',(x+PAD).toFixed(3)+'em');
    el.style.setProperty('--y',(y+PAD).toFixed(3)+'em');
    if (a !== undefined) el.style.setProperty('--a',a+'deg');
  }
  function message() {
    if (hand >= 0 && task !== 'a' && !tip) return t.place;
    const now = laid(g.now), [gone,added] = Matches.changes(first,now), [out,into] = Matches.tasks[task];
    if (!gone && !added) return t[{a:'add',t:'take'}[task] || 'pick'];
    if (gone < out || added < into) return t.more;
    const end = Matches.read(now);
    if (/[? ]/.test(end)) return t.bad;
    const [before,after] = t.wrong.split('{}'), b = document.createElement('bdi');
    b.dir = 'ltr'; b.textContent = pretty(end);
    return [before,b,after];
  }
  function draw(hover) {
    const now = laid(g.now), can = open(), enabled = new Set([...movable(),...can]);
    board.setAttribute('aria-label',pretty(Matches.read(now)));
    for (const [p,b] of spots) {
      const at = where(p,now), full = g.now.includes(p);
      set(b,at);
      b.className = (p === TRAY ? 'tray ' : at[2] ? 'tall ' : '')+(can.includes(p) ? p === hover ? 'free target ' : 'free ' : '')+
        (tip?.to === p ? 'tip' : '');
      b.hidden = p !== TRAY && !full && !can.includes(p);
      b.disabled = !enabled.has(p);
      b.tabIndex = -1;
      b.setAttribute('aria-label',(p === TRAY ? '' : (p >> 3)+1+', '+((p & 7)+1)+' \u00b7 ')+(full ? t.match : t.free));
    }
    const focus = [...spots.values()].filter(b => !b.disabled && !b.hidden);
    (focus.find(b => b === document.activeElement) || focus[0] || {}).tabIndex = 0;
    sticks.forEach((el,k) => {
      const p = g.now[k];
      set(el,where(p,now),angle(p)+(p === TRAY ? 0 : el.tilt));
      el.className = 'stick'+(k === hand && task !== 'a' ? ' up' : '')+(p === hover && k !== hand ? ' near' : '')+
        (k === tip?.k && task !== 'a' ? ' tip' : '')+
        (g.won && g.past.length && p !== g.past.at(-1)[k] ? ' decisive' : '');
    });
    board.classList.toggle('can',hover !== undefined);
    board.classList.toggle('shown',!!tip);
    $('mat').classList.toggle('won',!!g.won);
    $('note').replaceChildren(...[message()].flat());
    $('undo').disabled = g.won || !g.past.length;
    $('hint').disabled = !!g.won;
    $('reset').disabled = g.now.every((p,k) => p === home[k]);
  }
  function labels() {
    const list = g.date ? state.level : g.list, n = state.at[list];
    opt.value = list;
    $('pick').textContent = (n+1)+' / '+lists[list].length;
    $('pick').setAttribute('aria-label',t.all+' \u00b7 '+$('pick').textContent);
    $('day').setAttribute('aria-pressed',!!g.date);
    $('number').textContent = g.date ? Soli.dateLabel(new Date(g.date+'T12:00:00'),'day',{month:'long',day:'numeric'})
      : t.number.replace('{}',g.n+1);
    if (!g.date && !g.won && state.done[g.list][g.n] === '1') {
      const b = document.createElement('b');
      b.textContent = '\u2713'; b.title = t.ok;
      $('number').append(b);
    }
    $('task').textContent = t[task];
  }

  function start(list, n, date = '', resume = false) {
    save();
    douse();
    const name = date ? 'daily' : 'regular', puzzle = lists[list][n], old = state[name];
    const same = old && old.puzzle === puzzle && old.list === list && old.n === n && old.date === date && Array.isArray(old.now);
    g = state[name] = same && (resume || !old.won) ? old : {list,n,date,puzzle,now:null,past:[],ms:0,won:0};
    Soli.round?.(g.past.length);
    state.today = !!date;
    if (!date) { state.level = list; state.at[list] = n; }
    task = puzzle[0]; text = puzzle.slice(1);
    first = Matches.parse(text);
    ({left,width} = Matches.layout(first));
    home = first.flatMap(({mask},i) => [0,1,2,3,4,5,6].filter(bit => mask >> bit & 1).map(bit => i*8+bit));
    if (task === 'a') home.push(TRAY);
    if (g.now?.length !== home.length) { g.now = home.slice(); g.past = []; }
    goal = tip = press = null;
    hand = rest(); last = null;
    build(); draw(); fit(); labels();
    EndShow.reset(); $('finish').hidden = true;
    if (g.won) result(); else challenge(g.date);
    save();
  }
  function fit() {
    if (!first) return;
    const space = $('space'), most = parseFloat(getComputedStyle(space).getPropertyValue('--most'));
    const tall = 2+2*PAD+(spots.has(TRAY) ? .74 : 0);
    unit = Math.min(most, space.clientWidth/(width+2*PAD), space.clientHeight/tall);
     
    board.classList.add('still');
    Object.assign(board.style,{fontSize:unit.toFixed(2)+'px', width:(width+2*PAD)+'em', height:tall+'em'});
    board.getBoundingClientRect();
    board.classList.remove('still');
  }
  new ResizeObserver(fit).observe($('space'));

  function win() {
    tick();
    g.won = Math.max(1,Math.min(86399,Math.floor(g.ms/1000)));
    if (!g.date) {
      const done = state.done[g.list].padEnd(lists[g.list].length,'0');
      state.done[g.list] = done.slice(0,g.n)+'1'+done.slice(g.n+1);
    }
    save(); draw(); labels(); burn(); result();
  }
  function result() {
    if (!fires) char();
    $('solved').textContent = g.assisted ? t.assisted : t.solved.replace('{}',clock(g.won));
    EndShow.review(t,board.getAttribute('aria-label'),{won:!g.assisted,board:$('mat'),anchor:$('note'),panel:$('finish'),inline:true,plain:true});
    if (g.assisted) {
      challenge(g.date);
      if (g.date) Soli.finish('matches',g.date);
    } else challenge(g.date,g.won);
  }
   
  function burn() {
    if (calm.matches) return;
    const now = laid(g.now);
    fires = moved().added.map(k => {
      const el = document.createElement('span'), p = g.now[k], [x,y] = where(p,now), a = angle(p)*Math.PI/180;
      el.className = 'fire';
      el.innerHTML = '<svg viewBox="-20 -42 40 50" aria-hidden="true"><use href="#flame"/></svg>';
      set(el,[x-.34*Math.cos(a),y-.34*Math.sin(a)]);
      return el;
    });
    board.append(...fires);
    fires.timer = setTimeout(douse,1900);
  }
  function char() {
    for (const k of moved().added) sticks[k].querySelector('use').setAttribute('href','#burnt');
  }
  function douse() {
    if (!fires) return;
    clearTimeout(fires.timer);
    fires.forEach(el => el.remove());
    fires = null;
    char();
  }
  addEventListener('pointerdown',douse,true);
  addEventListener('keydown',douse,true);

   
  function map(places) {
    const now = laid(g.now), can = open();
    return places.map(p => [p,where(p,now),can.includes(p)]);
  }
  const near = (x, y, places) => Matches.nearest(map(places),x,y,Math.max(.5,27/unit))[0];
  function point(e) {
    const r = board.getBoundingClientRect();
    return [(e.clientX-r.left)/unit-PAD,(e.clientY-r.top)/unit-PAD];
  }
  board.onpointerdown = e => {
    if (press || e.button || !e.isPrimary || g.won) return;
    const can = open(), p = near(...point(e),[...movable(),...can]);
    press = {id:e.pointerId, x:e.clientX, y:e.clientY, p, k:p === undefined || can.includes(p) ? -1 : g.now.indexOf(p), touch:e.pointerType !== 'mouse'};
    board.setPointerCapture(e.pointerId);
    if (press.k >= 0 || p !== undefined) draw(p);
  };
  board.onpointermove = e => {
    if (g.won) return;
    if (!press) {
      if (e.pointerType === 'mouse') {
        const p = near(...point(e),[...movable(),...open()]);
        if (p !== over) draw(over = p);
      }
      return;
    }
    if (press.id !== e.pointerId || press.k < 0) return;
    if (!press.drag) {
      if (Math.hypot(e.clientX-press.x,e.clientY-press.y) < 8) return;
      if (hand !== press.k) take(press.k);
      press.drag = true;
    }
     
    const [x,y0] = point(e), y = press.touch ? y0-Math.max(.45,36/unit) : y0, el = sticks[hand];
    press.at = [x,y];
    press.to = Matches.landing(map(open()),x,y,press.touch ? y0 : undefined);
    draw(press.to);
    el.classList.add('up','drag');
    set(el,press.at,press.to === undefined ? undefined : angle(press.to));
  };
  board.onpointercancel = e => {
    if (press?.id !== e.pointerId) return;
    press = null; hand = rest(); draw();
  };
  board.onpointerup = e => {
    if (press?.id !== e.pointerId) return;
    board.onpointermove(e);
    const {p,k,drag,to,at} = press;
    press = null; over = undefined;
    if (drag) {
      const [hx,hy] = where(g.now[hand],laid(g.now));
      if (to !== undefined) put(to);
      else if (task === 't' && g.now[hand] !== TRAY && Math.hypot(at[0]-hx,at[1]-hy) > .9) put(TRAY);
      else { hand = rest(); draw(); }
    } else if (p === undefined) { hand = rest(); tip = null; draw(); }
    else act(p,k);
  };
  board.onpointerleave = () => { if (!press && over !== undefined) { over = undefined; draw(); } };
   
  function act(p, k) {
    if (k < 0) return put(p);
    if (k === hand) { if (task !== 'a') hand = -1; tip = null; return draw(); }
    take(k);
    if (task === 't') return put(open()[0]);
    draw();
  }
  board.onclick = e => {
    const b = e.target.closest('button');
    if (e.detail || !b || g.won) return;
    const p = +b.dataset.p;
    act(p,open().includes(p) ? -1 : g.now.indexOf(p));
    if (!b.hidden && !b.disabled) b.focus();
    onward(e);
  };
   
  function onward(e) { if (g.won && !e.detail) $('again').focus(); }
  board.onkeydown = e => {
    if (e.key === 'Escape' && hand >= 0) { hand = rest(); tip = null; return draw(); }
    const step = {ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key], from = e.target.dataset.p;
    if (!step || from === undefined) return;
    e.preventDefault();
    const now = laid(g.now), [x,y] = where(+from,now);
    let best, least = Infinity;
    for (const [p,b] of spots) {
      if (b.hidden || b.disabled || p === +from) continue;
      const [px,py] = where(p,now), along = (px-x)*step[0]+(py-y)*step[1], off = Math.abs((px-x)*step[1])+Math.abs((py-y)*step[0]);
      if (along > .05 && along+2*off < least) { least = along+2*off; best = b; }
    }
    if (best) { e.target.tabIndex = -1; best.tabIndex = 0; best.focus(); }
  };

  $('undo').onclick = () => {
    if (g.won || !g.past.length) return;
    g.now = g.past.pop();
    hand = rest(); tip = null;
    save(); draw();
  };
  $('reset').onclick = () => {
    if (g.won) return;
    g.now = home.slice(); g.past = [];
    hand = rest(); tip = null;
    save(); draw();
  };
   
  $('hint').onclick = e => {
    if (g.won) return;
    if (tip) { g.assisted = true; hand = tip.k; put(tip.to,true); return onward(e); }
    goal || (goal = Matches.solve(text,task)[0].slots);
    const wrong = laid(g.now).some(({mask},i) => (mask & ~first[i].mask & ~goal[i].mask) || (first[i].mask & ~mask & goal[i].mask));
    if (wrong) { remember(); g.now = home.slice(); }
    const now = laid(g.now), need = [], spare = [];
    now.forEach(({mask},i) => {
      for (let bit = 0; bit < 7; bit++) {
        const is = mask >> bit & 1, should = goal[i].mask >> bit & 1;
        if (is && !should) spare.push(i*8+bit);
        if (should && !is) need.push(i*8+bit);
      }
    });
    let k, to;
    if (task === 'a') { k = home.length-1; [to] = need; }
    else if (task === 't') { k = g.now.indexOf(spare[0]); to = TRAY; }
    else {
       
      for (const from of spare) for (const p of need) {
        hand = g.now.indexOf(from);
        if (to === undefined && open().includes(p)) { k = hand; to = p; }
      }
    }
    hand = task === 't' ? rest() : k;
    tip = {k,to};
    draw();
  };

   
  function unsolved(list, from) {
    const total = lists[list].length;
    for (let i = 0; i < total; i++) if (state.done[list][(from+i)%total] !== '1') return (from+i)%total;
    return from%total;
  }
  $('new').onclick = $('again').onclick = () => {
     
    const list = g.date ? state.level : g.list;
    start(list,unsolved(list,state.at[list]+(g.date ? 0 : 1)));
    $('page').scrollIntoView({block:'nearest'});
  };
  opt.onchange = () => start(+opt.value,unsolved(+opt.value,state.at[+opt.value]));
  function today() {
    const day = Soli.dealDate();
    start(DAILY,Soli.dayIndex(day,lists[DAILY].length),day,true);
  }
  const regular = () => start(state.level,state.at[state.level],'',true);
  $('day').onclick = () => g.date === Soli.dealDate() ? regular() : today();
  $('pick').onclick = () => {
    const list = g.date ? state.level : g.list, done = state.done[list];
    $('all-count').textContent = opt.options[list].textContent+' \u00b7 '+t.done+' '+done.replaceAll('0','').length+' / '+lists[list].length;
    $('all-list').replaceChildren(...lists[list].map((_,n) => {
      const li = document.createElement('li'), b = document.createElement('button');
      b.type = 'button'; b.textContent = n+1;
      if (done[n] === '1') { b.className = 'done'; b.setAttribute('aria-label',(n+1)+' \u00b7 '+t.ok); }
      if (n === state.at[list] && !g.date) b.setAttribute('aria-current','true');
      b.onclick = () => { $('all').close(); start(list,n); };
      li.append(b);
      return li;
    }));
    $('all').showModal();
    $('all-list').querySelector('[aria-current]')?.scrollIntoView({block:'center'});
  };
  $('all').onclick = e => { if (e.target === $('all')) $('all').close(); };
  if (new URLSearchParams(location.search).has('daily') || state.today) today();
  else regular();
})();
