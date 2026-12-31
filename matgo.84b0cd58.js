 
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
 
var Matgo = (() => {
  let rand = () => Math.random();
  const month = c => (c >> 2) + 1;
  const matches = (h,c) => h.filter(a => a < 48 && month(a) === month(c));
  const sets = [[4,12,29],[1,5,9],[21,33,37],[13,17,25]];
  const bright = [0,8,28,40,44], animal = [4,12,16,20,24,29,32,36,45];
  const ribbon = [...sets.slice(1).flat(),46];
  const group = (c,cup) => bright.includes(c) ? 0 : animal.includes(c) && !(c===32 && cup==='pi') ? 1 : ribbon.includes(c) ? 2 : 3;
  const value = c => c===49 ? 3 : [32,41,47,48].includes(c) ? 2 : 1;
  function score(hand,cup) {
    const groups = [[],[],[],[]];
    for (const c of hand) groups[group(c,cup)].push(c);
    const [b,a,r,p] = groups, pi = p.reduce((n,c)=>n+value(c),0);
    const points = [[0,0,0,b.includes(44)?2:3,4,15][b.length],Math.max(0,a.length-4),
      Math.max(0,r.length-4), Math.max(0,pi-9), ...sets.map((s,i)=>s.every(c=>hand.includes(c)) ? i ? 3 : 5 : 0)];
    return {groups,pi,points,total:points.reduce((n,x)=>n+x)};
  }
  const tally = (s,p) => score(s.phase==='cup' && s.turn===p ? s.won[p].filter(c=>c!==32) : s.won[p],s.cup[p]);
  function result(s,p) {
    const me = tally(s,p), other = tally(s,1-p), go = s.go[p];
    const doubles = {go:Math.max(0,go-2), shake:s.shown[p].length, bomb:s.bombs[p],
      animals:+(me.groups[1].length>=7), bright:+(me.points[0]>0 && !other.groups[0].length),
      pi:+(me.pi>=10 && other.pi<=7), caught:+!!s.go[1-p], draw:+s.double};
    return {win:p,base:me.total,go,doubles,points:(me.total+go)*2**Object.values(doubles).reduce((a,b)=>a+b)};
  }
  const pack = size => Array.from({length:size},(_,i)=>i);
  function shuffle(size) {
    const cards = pack(size);
    for (let i=size-1;i;i--) {
      const j = Math.floor(rand()*(i+1));
      [cards[i],cards[j]] = [cards[j],cards[i]];
    }
    return cards;
  }
  function finish(s,res) {
    s.phase='done';
    s.result=res;
    if (res.win>=0) s.totals[res.win]+=res.points;
  }
  function four(s,p) {
    const c = s.hand[p].find(x=>matches(s.hand[p],x).length===4);
    if (c==null) return false;
    s.last=matches(s.hand[p],c);
    finish(s,{win:p,points:s.double?20:10,special:'four'});
    return true;
  }
  function start(size=50,previous,order,leader) {
    const dealer = previous ? previous.result.win<0 ? previous.dealer : previous.result.win : leader ?? Math.floor(rand()*2);
    const totals = previous ? previous.totals.slice() : [0,0];
    const s = {dealer,turn:dealer,size,stock:order?.slice() || shuffle(size),hand:[[],[]],table:[],won:[[],[]],
      stacks:{},cup:[null,null],shown:[[],[]],bombs:[0,0],passes:[0,0],go:[0,0],asked:[6,6],
      faults:[0,0],turns:[0,0],extra:[0,0],totals,double:previous?.result.win===-1,
      phase:'play',moves:0,last:[],events:[],play:[],flips:[]};
    for (let i=0;i<2;i++) {
      s.hand[1-dealer].push(...s.stock.splice(0,5));
      s.hand[dealer].push(...s.stock.splice(0,5));
      s.table.push(...s.stock.splice(0,4));
    }
    for (let i=0;i<8;i++) while (s.table[i]>=48) {
      s.won[dealer].push(s.table[i]);
      s.table[i]=s.stock.shift();
    }
    if (s.table.some(c=>matches(s.table,c).length===4)) return start(size,previous,null,dealer);
    for (const h of s.hand) h.sort((a,b)=>a-b);
    four(s,dealer) || four(s,1-dealer);
    return s;
  }
  const remove = (h,c) => h.splice(h.indexOf(c),1);
  const stack = (s,c) => s.stacks[month(c)];
  const face = s => s.phase==='laid' ? s.play[0] : s.flips.at(-1);
  function targets(s) {
    const c=face(s);
    if (c==null || c>=48) return [];
    const list=matches(s.table,c);
    return s.phase==='flip' && s.play.length && month(s.play[0])===month(c) ? [] : list;
  }
  const option = (s,c) => matches(s.table,c).length ? 'bomb' : 'shake';
  function actions(s) {
    const p=s.turn;
    switch(s.phase) {
      case 'play': return s.passes[p] ? [...s.hand[p],'pass'] : s.hand[p];
      case 'offer': return ['single',option(s,s.selected)];
      case 'cup': return ['animal','pi'];
      case 'call': return ['stop','go'];
      case 'laid': case 'flip': {
        const choices=targets(s);
        if (choices.length===2) return choices;
      }
    }
    return ['next'];
  }
  function lay(s,a) {
    const p=s.turn, h=s.hand[p], c=s.selected;
    s.play=a==='bomb' ? matches(h,c) : c==null ? [] : [c];
    if (a==='bomb') { s.bombs[p]++; s.passes[p]+=2; s.events.push(a); }
    if (a==='shake') { s.shown[p].push(matches(h,c)); s.events.push(a); }
    for (const x of s.play) remove(h,x);
    if (!s.play.length) s.passes[p]--;
    s.phase='laid';
  }
   
  function collect(s) {
    const p=s.turn, c=s.play[0], f=s.flips.at(-1), bonus=s.flips.slice(0,-1);
    const same=c!=null && month(c)===month(f), n=matches(s.table,f).length;
    const last=!s.hand[p].length && !s.passes[p];
    let steal=0;
    function event(name,count=1) { s.events.push(name); steal+=count; }
    function take(cards) { s.won[p].push(...cards); s.last.push(...cards); }
    function pair(cards,choice) {
      const x=cards[0], found=matches(s.table,x);
      if (!found.length) return s.table.push(...cards);
      const picked=found.length===2 ? [choice] : found;
      for (const y of picked) remove(s.table,y);
      const pile=stack(s,x);
      take([...picked,...cards,...(pile?.bonus || [])]);
      if (pile) {
        pile.player===p ? event('own',2) : event('stack');
        delete s.stacks[month(x)];
      }
      if (cards.length===3) steal++;
    }
    if (same && n===1) {
      s.table.push(c,f);
      s.stacks[month(f)]={player:p,bonus};
      s.events.push('fault');
      s.faults[p]++;
      s.last=[...matches(s.table,f),...bonus];
      if (s.turns[p]===s.faults[p]) {
        const points=s.turns[p]*7;
        s.extra[p]+=points;
        s.totals[p]+=points;
      }
    } else {
      if (same) {
        if (!last) event(n ? 'fourTake' : 'kiss');
        for (const x of matches(s.table,f)) remove(s.table,x), take([x]);
        take([c,...s.flips]);
      } else {
        if (c!=null) pair(s.play,s.first);
        take(bonus);
        pair([f],s.second);
      }
      if (!last && !s.table.length) event('sweep');
      while (steal-->0) {
        const h=s.won[1-p], pi=h.filter(x=>group(x,s.cup[1-p])===3).sort((a,b)=>value(a)-value(b));
        if (!pi.length) break;
        remove(h,pi[0]); take([pi[0]]);
        if (pi[0]===32) s.cup[p]='pi';
      }
    }
    s.play=[]; s.flips=[];
    if (s.faults[p]===3) {
       
      const points=(7+s.extra[p])*(s.double?2:1);
      s.totals[p]-=s.extra[p];
      finish(s,{win:p,points,special:'three'});
    } else s.phase=s.won[p].includes(32) && !s.cup[p] ? 'cup' : 'count';
  }
  function next(s) {
    s.turn=1-s.turn;
    s.phase='play';
    if (!s.hand[s.turn].length && !s.passes[s.turn]) finish(s,{win:-1,points:0});
  }
  function count(s) {
    const p=s.turn, h=s.won[p], cup=s.cup[p], total=tally(s,p).total;
    if (total>s.asked[p]) {
       
      for (let i=s.before;i<h.length;i++) {
        const after=score(h.slice(0,i+1),cup);
        if (after.total<=s.asked[p]) continue;
        const before=score(h.slice(0,i),cup);
        s.deciding={card:h[i],from:before.total,to:after.total,role:after.points.findIndex((v,j)=>v>before.points[j])};
        break;
      }
      s.phase='call';
    } else next(s);
  }
  function play(s,a) {
    const p=s.turn,h=s.hand[p];
    if (s.result || !actions(s).includes(a)) throw Error('Invalid move '+s.phase+' '+a);
    switch(s.phase) {
      case 'play':
        if (!s.replacing) {
          s.before=s.won[p].length; s.last=[]; s.events=[]; s.moves++; s.turns[p]++;
        }
        s.replacing=false;
        if (a>=48) {
          remove(h,a); s.won[p].push(a); s.last.push(a); s.events.push('bonus');
          h.push(s.stock.shift()); h.sort((a,b)=>a-b); s.replacing=true;
          four(s,p); break;
        }
        s.selected=a==='pass'?null:a;
        if (a!=='pass' && matches(h,a).length===3 && !s.shown[p].some(cards=>cards.includes(a))) s.phase='offer';
        else lay(s,'single');
        break;
      case 'offer': lay(s,a); break;
      case 'laid': s.first=a; s.flips.push(s.stock.shift()); s.phase='flip'; break;
      case 'flip':
        if (face(s)>=48) s.flips.push(s.stock.shift());
        else { s.second=a; collect(s); }
        break;
      case 'cup': s.cup[p]=a; s.phase='count'; break;
      case 'count': count(s); break;
      case 'call':
        if (a==='stop') finish(s,result(s,p));
        else { s.go[p]++; s.asked[p]=tally(s,p).total; s.events.push('go'); next(s); }
    }
    return s;
  }
   
  function view(s) {
    const {turn,phase,table,won,stacks,go,cup,selected,play,flips,passes,first,shown,asked}=s;
    return {turn,phase,table,won,stacks,go,cup,selected,play,flips,passes,first,shown,asked,
      hand:s.hand.map((h,p)=>p===turn?h:[]),left:s.stock.length};
  }
  function choose(s,level) {
    const choices=actions(s), p=s.turn, hand=s.hand[p], mine=s.won[p], theirs=s.won[1-p];
    if (choices.length===1) return choices[0];
    const gear=Levels.gear('matgo',level,rand);
    if (s.phase==='call') return gear===1 && s.left>3 && rand()<.35 ? 'go' : 'stop';
    if (s.phase==='offer') return choices[1];
    if (gear===1) return choices[Math.floor(rand()*choices.length)];
    if (s.phase==='cup') return score(mine,'animal').total>score(mine,'pi').total ? 'animal':'pi';
    const current=tally(s,p), other=tally(s,1-p);
    function worth(c) {
      if (gear===2) return 1;
      const k=group(c), n=current.groups[k].length;
      let v=[3+n,1+n*.35,1+n*.32,value(c)*(current.pi>=7?2.8:1.55)][k];
      for (const set of sets) if (set.includes(c)) {
        if (!set.some(x=>theirs.includes(x))) v+=set.filter(x=>mine.includes(x)).length*2;
        if (set.filter(x=>theirs.includes(x)).length===2) v+=5;
      }
      return v;
    }
    function rate(c) {
      if (c==='pass') return .1;
      if (c>=48) return 100;
      if (s.phase!=='play') return worth(c);
      const t=matches(s.table,c);
      if (!t.length) return gear===2 ? 0 : -worth(c)+matches(hand,c).length;
      const pick=t.length===2 ? [t.sort((a,b)=>worth(b)-worth(a))[0]] : t;
      const add=matches(hand,c).length===3 ? matches(hand,c) : [c];
      if (gear===2) return 1;
      const cards=[...add,...pick], gain=score([...mine,...cards],s.cup[p]).total-current.total;
      return cards.reduce((sum,x)=>sum+worth(x),0)+gain*5+(stack(s,c) && other.pi ? 6:0);
    }
    return choices.map(c=>[c,rate(c)+rand()*.1]).sort((a,b)=>b[1]-a[1])[0][0];
  }
  return {start,play,actions,view,choose,score,tally,result,month,matches,targets,group,value,sets,random:f=>{rand=f;}};
})();
if (typeof module === 'object') module.exports = Matgo;
(() => {
  const M=Matgo, $=id=>document.getElementById(id);
  const cfg=JSON.parse($('cfg').textContent), T=cfg.t, deck=cfg.decks[0];
  const board=$('board'), panel=$('rulesBox'), style=$('sty'), end=$('end');
  const key='solicards-matgo-'+Soli.edition, root=document.documentElement;
  const read=(k,fallback)=>{try{return JSON.parse(Soli.store.getItem(k))??fallback;}catch{return fallback;}};
  const save=(k,v)=>Soli.store.setItem(k,JSON.stringify(v));
  for (const k of [key,key+'-daily']) Soli.store.register(k,({s})=>{
    if (![48,50].includes(s.size) || ![0,1].includes(s.turn) ||
        !['play','offer','laid','flip','count','cup','call','done'].includes(s.phase)) return false;
    const cards=[...s.stock,...s.hand.flat(),...s.table,...s.won.flat(),...s.play,...s.flips,...Object.values(s.stacks).flatMap(x=>x.bonus)];
    return cards.length===s.size && cards.sort((a,b)=>a-b).every((c,i)=>c===i);
  });
  Soli.store.register(key+'-size',n=>n===50 || n===48);
  Soli.store.register(key+'-level',n=>[1,2,3].includes(n));
  const options=cfg.options[0], look=read('solicards-look',{});
  let size=read(key+'-size',50), level=read(key+'-level',2), s, timer, seed, waiting, arrived=Soli.arrivals();
  let daily=false, today;
  const slot=()=>daily?key+'-daily':key;
  const seat=CardReview.seats(cfg,2,render).names;
  const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const labels={0:'학 광',4:'꾀꼬리',8:'광',12:'두견새',28:'달 광',29:'기러기',32:'국진',40:'광',41:'쌍피',47:'쌍피'};
  function label(c) {
    if (c===44) return '12월 비광';
    if (c>=48) return '보너스 피 '+M.value(c)+'장';
    const name=labels[c] || (M.sets.slice(1).some(set=>set.includes(c)) ? T.roles[4+M.sets.findIndex(set=>set.includes(c))] : deck.suits[M.group(c)]);
    return M.month(c)+'월 '+deck.ranks[c>>2]+' '+name;
  }
  function card(c,cls='') {
    return '<i role="img" aria-label="'+label(c)+'" title="'+label(c)+'" class="mg-card '+cls+
      (c>=48?' mg-bonus':'')+'" style="--mx:'+(c>=48?(c-48)*100:(c>>2)*100/11)+'%;--my:'+(c%4)*100/3+'%"></i>';
  }
  const back='<i class="mg-card mg-back" aria-hidden="true"></i>';
  const fan=(cards,lit=[])=>cards.map(c=>card(c,lit.includes(c)?'mg-lit':'')).join('');
  const button=(a,text,cls='')=>'<button type="button" class="'+cls+'" data-move="'+a+'">'+text+'</button>';
  const cardButton=(c,allow,cls='')=>allow ? button(c,card(c),'mg-play '+cls) : card(c,cls);
  const pick=()=>['laid','flip'].includes(s.phase) && M.targets(s).length===2;
  const detail=document.createElement('dialog');
  detail.className='rules mg-detail';board.after(detail);
  const pause=()=>[panel,style,detail].some(x=>x.open);
  function captures(p) {
    const {total,groups,pi}=M.tally(s,p);
    const head='<div class="mg-seat"><strong>'+esc(seat[p])+(p===s.dealer?' · 선':'')+'</strong><b>'+total+'점'+(s.go[p]?' · '+s.go[p]+'고':'')+'</b></div>';
    return '<button class="mg-groups" data-captures="'+p+'" aria-label="'+esc(seat[p])+' '+total+'점, 먹은 패 보기">'+head+
      groups.map((g,i)=>'<span class="mg-group"><span>'+T.roles[i]+' '+(i===3?pi:g.length)+'</span><span class="mg-fan" style="--steps:'+Math.max(1,g.length-1)+'">'+fan(g,s.phase==='count'?s.last:[])+'</span></span>').join('')+'</button>';
  }
  function inspect(p) {
    const summary=M.tally(s,p);
    detail.innerHTML='<header><h2>'+esc(seat[p])+' · '+summary.total+'점</h2><button>'+T.done+'</button></header>'+
      summary.groups.map((g,i)=>'<p>'+T.roles[i]+' '+(i===3?summary.pi:g.length)+'장 · '+summary.points[i]+'점</p><div>'+fan(g)+'</div>').join('')+
      summary.points.map((v,i)=>i>=4 && v?'<p>'+T.roles[i]+' '+v+'점</p>':'').join('')+
      (s.extra[p]?'<p>첫 뻑 보너스 '+s.extra[p]+'점</p>':'');
    detail.showModal();
  }
  detail.onclick=e=>{if(e.target===detail || e.target.closest('button')) detail.close();};
  function floor() {
    const seen=new Set(), targets=M.targets(s), cards=[];
    for (const c of s.table) {
      const m=M.month(c), g=M.matches(s.table,c);
      if (g.length===3) {
        if (seen.has(m)) continue;
        seen.add(m);
        cards.push('<span class="mg-stack">'+fan([...g,...(s.stacks[m]?.bonus||[])])+'</span>');
      } else cards.push(cardButton(c,waiting && pick() && targets.includes(c),targets.includes(c)||s.phase==='flip' && c===s.first?'mg-lit':''));
    }
    const marked=s.phase==='offer'?[M.matches(s.hand[s.turn],s.selected)]:[s.play,s.flips];
    const spread=cards.join('')+marked.filter(g=>g.length).map(g=>'<span class="mg-laid">'+fan(g)+'</span>').join('');
    return '<div class="mg-field"><div class="mg-stock">'+(s.stock.length?back:'')+'<span>더미 '+s.stock.length+'</span></div><div class="mg-spread">'+spread+'</div></div>';
  }
  function info() {
    const {phase,turn:p,deciding:d}=s;
    const who=esc(seat[p]);
    const show=(a,text,red=false)=>waiting?button(a,text,red?'mg-main':''):'';
    if (pick()) return waiting?T.pick:who+' · 패 고르는 중';
    if (phase==='offer') {
      const a=M.actions(s)[1];
      return waiting?show('single','한 장 내기')+show(a,T.events[a],true):who+' · '+T.events[a];
    }
    if (phase==='cup') return card(32)+'국진'+show('animal','열끗')+show('pi','쌍피',true);
    if (phase==='call') return card(d.card)+'<span>'+label(d.card)+'<br>'+T.roles[d.role]+' · '+d.from+' → '+d.to+'점</span>'+
      (waiting ? show('go','고')+show('stop','스톱',true):who+' · '+M.tally(s,p).total+'점');
    if (phase==='laid') return who+' · '+(s.play.length===3?'폭탄':s.play.length?label(s.play[0]):'뒤집기');
    if (phase==='flip') return '뒤집은 패 · '+label(s.flips.at(-1));
    if (phase==='done') return '';
    const events=s.events.map(x=>T.events[x]).filter(Boolean).join(' · ');
    if (phase==='count') return who+' · '+(events || (s.last.length?'먹은 패 '+s.last.length+'장':'바닥에 놓았어요'));
    const pass=waiting && s.passes[0]?show('pass','뒤집기 '+s.passes[0]+'회'):'';
    if (s.replacing) return who+' · '+label(s.last.at(-1))+' · 한 장 더'+pass;
    if (s.events.includes('go')) return esc(seat[1-p])+' · '+s.go[1-p]+'고'+pass;
    return (p?'상대 차례예요':pass?'내 차례예요':T.lead)+pass;
  }
  function render() {
    const {turn:p,phase}=s;
    waiting=!p && (['play','cup','call','offer'].includes(phase) || pick());
    board.dataset.turn=waiting?'me':'wait';
    board.dataset.phase=phase;
    const faceUp=s.shown[1].flat();
    const fresh=arrived(s.hand[0]);  
    const opponent=s.hand[1].map(c=>s.result||faceUp.includes(c)?card(c):back).join('');
    board.innerHTML='<div class="mg-rival">'+opponent+(s.passes[1]?' 뒤집기 '+s.passes[1]+'회':'')+'</div>'+
      captures(1)+floor()+captures(0)+'<div class="mg-action" aria-live="polite">'+info()+'</div><div class="mg-hand">'+
      s.hand[0].map(c=>cardButton(c,waiting && phase==='play',(phase==='play' && (c>=48||M.matches(s.table,c).length)?'mg-ready':'')+(fresh.has(c)?' drawn':''))).join('')+'</div>';
    $('hint').disabled=!waiting;
    Computer.free(waiting || !!s.result,waiting);
    $('scoreline').textContent='누적 점수  '+seat[0]+' '+s.totals[0]+' : '+s.totals[1]+' '+seat[1]+(s.double?' · 이번 판 2배':'');
    layout();
  }
  function layout() {
    if (!board.firstChild) return;
    const w=board.clientWidth, wide=innerHeight<=500 && innerWidth>650, small=innerWidth<=600 && !wide;
    const top=board.getBoundingClientRect().top+scrollY;
     
    const inset=board.getBoundingClientRect().top-document.querySelector('.bar').getBoundingClientRect().top;
    const h=wide ? Math.max(270,innerHeight-64) : small ? Math.max(392,Math.min(680,innerHeight-inset-52))
      : Math.max(390,Math.min(830,Soli.height()-top-66));
    const hand=Math.min((w-6*(small?5:10))/(small?5:10),h*(small ? .09 : wide ? .144 : .159),96);
    board.style.cssText='height:'+h+'px;--hand:'+hand+'px;--mini:'+Math.min(38,h*(small ? .039 : .052))+'px;--rival:'+Math.min(26,h*.043)+'px';
    const field=board.querySelector('.mg-field'), spread=field.lastElementChild;
    const n=spread.childElementCount, gap=small?7:10;
    const space=field.clientHeight-10;
    const size=r=>Math.min((w-(Math.ceil(n/r)+1)*gap-12)/(1+Math.ceil(n/r)),(space-(r===1?20:gap))/(1.63*r),106);
    const rows=small && n>5 ? 2 : size(1)>=size(2)?1:2;
    field.style.cssText='--face:'+size(rows)+'px;--gap:'+gap+'px;--across:'+Math.max(1,Math.ceil(n/rows));
  }
  board.onclick=e=>{
    const cap=e.target.closest('[data-captures]');
    if (cap) return inspect(+cap.dataset.captures);
    const b=e.target.closest('[data-move]');
    if (b && waiting) move(isNaN(+b.dataset.move)?b.dataset.move:+b.dataset.move);
  };
  function preview(e) {
    if (!waiting || s.phase!=='play') return;
    const c=+e.target.closest('[data-move]')?.dataset.move;
    board.querySelectorAll('.mg-spread>.mg-card').forEach(el=>{
      el.classList.toggle('mg-lit',c<48 && el.title.startsWith(M.month(c)+'월 ') && !e.type.endsWith('out'));
    });
  }
  for (const type of ['pointerover','pointerout','focusin','focusout']) board.addEventListener(type,preview);
  $('hint').onclick=()=>{
    if (!waiting) return;
    const a=M.choose(M.view(s),3);
    const b=board.querySelector('[data-move="'+a+'"]');
    if (b) { board.querySelectorAll('button.mg-lit').forEach(e=>e.classList.toggle('mg-lit',e===b)); b.classList.add('mg-lit'); b.focus({preventScroll:true}); }
  };
  function finish() {
    const {win,points,special,doubles,go}=s.result;
    const draw=win<0, title=draw?'나가리':win?T.lost:T.won;
    const why=draw?'패가 다 떨어졌어요. 다음 판은 두 배예요.':seat[win]+' '+points+'점 · '+
      (special==='four'?'총통':special==='three'?'뻑 세 번':label(s.deciding.card)+' · '+M.tally(s,win).total+'점에 스톱');
    $('endh').textContent=title;
    const breakdown=doubles ? M.tally(s,win).points.map((n,i)=>n?T.roles[i]+' '+n+'점':'').filter(Boolean) : [];
    if (go) breakdown.push(go+'고 +'+go+'점');
    const factors=Object.entries(doubles || {}).filter(([,n])=>n).map(([k,n])=>T.factors[k]+' ×'+2**n);
    const lines=draw?[why]:[special?why:label(s.deciding.card)+' · 스톱',breakdown.join(' · '),factors.join(' · ')];
    $('endb').innerHTML=lines.filter(Boolean).map(line=>'<p>'+esc(line)+'</p>').join('')+(draw?'':'<strong>'+points+'점</strong>');
    const resume=daily && !draw;
    if (resume) Soli.finish(cfg.game,today);
    $('endgo').textContent=resume?'일반 게임으로':T.next;
    $('endgo').onclick=()=>openGame(daily && draw,!resume);
    HandEnd.show(T,why,{won:win===0,short:!resume,named:draw ? 0 : 1});
  }
  function move(a) {
    if (waiting) Soli.played();
    M.play(s,a);
    run();
  }
  function run() {
    save(slot(),{s,day:daily?today:'',seed});
    render();
    if (s.result) return finish();
    if (waiting) return;
    function auto() {
      if (pause()) { timer=setTimeout(auto,250); return; }
      move(M.choose(M.view(s),daily?2:level));
    }
    const delay=s.phase==='call'?1700:s.phase==='play'?900:s.phase==='count' && s.events.length?1200:740;
    timer=Computer.next(auto,delay);
  }
  const challenge=$('day') && Soli.challenge(T,null,()=>({
    started:!!s?.moves,resume:read(key)?.s?.moves?()=>openGame(false):null
  }));
  function openGame(active,again=false,fresh=false) {
    Computer.cancel(timer); Computer.reset(); Computer.forget(); EndShow.reset();
    end.hidden=true; board.closest('.desk').inert=false; board.inert=false;
     
    const hands=active && again ? (s.hands || 0)+1 : 0;
    daily=active; if (!hands) today=Soli.dealDate();
    const stored=read(slot(),{}), same=!daily || stored.day===today;
    seed=!hands && same && stored.seed || Date.parse(today)/86400000*7919+5+hands*104729;
    M.random(()=>daily?(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296:Math.random());
    if (s) arrived=Soli.arrivals();
    if (again) { s=M.start(s.size,s); if (hands) s.hands=hands; }
    else s=(!fresh && same && stored.s) || M.start(daily?50:size);
    Soli.round?.(s.moves);
    if (challenge) {
      $('day').setAttribute('aria-pressed',String(daily));
      challenge(daily?today:'');
    }
    $('opt').value=daily?2:level;
    $('opt').disabled=daily;
    run();
  }
  if ($('day')) $('day').onclick=()=>openGame(!daily || today!==Soli.dealDate());
  $('new').onclick=()=>daily?openGame(false):CardReview.confirmNew(T,!!s.moves && !s.result,()=>openGame(false,false,true));
  $('opt').onchange=()=>save(key+'-level',level=+$('opt').value);
  $('rules').onclick=()=>{
    panel.innerHTML='<h2>'+T.rules+'</h2><label class="opt"><span>'+options.label+'</span><select data-o="size">'+
      options.values.map((n,i)=>'<option value="'+n+'"'+(size===n?' selected':'')+'>'+options.names[i]+'</option>').join('')+
      '</select></label><p class="note">'+options.note+'</p><button class="done">'+T.done+'</button>';
    panel.showModal();
  };
  panel.onchange=e=>{if(e.target.dataset.o==='size') save(key+'-size',size=+e.target.value);};
  panel.onclick=e=>{if(e.target===panel || e.target.closest('.done')) panel.close();};
  root.dataset.table=look.table || 'green';
  style.innerHTML='<div>'+['green','blue','wine','night'].map(x=>'<button class="sw sw-table" data-v="'+x+'" aria-label="'+T.styles[x]+'"></button>').join('')+'</div>';
  $('style').onclick=()=>style.showModal();
  style.onclick=e=>{
    const v=e.target.dataset.v;
    if(v) { root.dataset.table=look.table=v; save('solicards-look',look); }
    if(v || e.target===style) style.close();
  };
  addEventListener('resize',layout);
  new ResizeObserver(layout).observe(document.querySelector('.bar'));
  document.fonts.ready.then(layout);
  Computer.undo(()=>({s,seed}),was=>{
    Computer.cancel(timer); EndShow.reset(); end.hidden=true; board.closest('.desk').inert=false; board.inert=false;
    arrived([]); ({s,seed}=was); run();
  });
  openGame(!!$('day') && new URLSearchParams(location.search).has('daily'));
})();
