 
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
 
 
const Travel = (() => {
  const board = document.getElementById('board'), still = matchMedia('(prefers-reduced-motion: reduce)');
  const easing = 'cubic-bezier(.25,.7,.3,1)';
  const frame = (a,b,zoom) => 'translate('+(a.left-b.left)/zoom+'px,'+(a.top-b.top)/zoom+'px) scale('+(a.width/b.width || 1)+')';
  const slide = (e,frames,duration) => e.animate(frames.map(transform => ({transform,transformOrigin:'0 0',zIndex:9})),{duration,easing});
   
  function spot(hand,width) {
    if (!hand) return;
    const r = hand.getBoundingClientRect(), one = [...hand.children].reverse().find(e => !e.matches('small,.heap'))?.getBoundingClientRect(), w = one?.width || width || r.width;
    return {left:r.left+(r.width-w)/2,top:r.top+(r.height-(one?.height || r.height))/2,width:w};
  }
   
 
  function draw(render,{from,to,time = 340} = {}) {
    if (still.matches || document.hidden) return render();
    const before = new Map([...board.querySelectorAll('[data-c]')].map(e => [e.dataset.c,{e,r:e.getBoundingClientRect()}]));
    render();
    const base = board.getBoundingClientRect(), zoom = base.width/board.offsetWidth || 1;
    for (const e of board.querySelectorAll('[data-c]')) {
      const c = e.dataset.c, a = before.get(c)?.r || from?.(+c), b = e.getBoundingClientRect();
      before.delete(c);
      if (a && b.width && Math.abs(a.left-b.left)+Math.abs(a.top-b.top)+Math.abs(a.width-b.width) > 1.5) slide(e,[frame(a,b,zoom),'none'],time);
    }
    const layer = document.createElement('div'), ways = [];
    layer.className = 'underway'; layer.inert = true;
    layer.style.cssText = 'position:absolute;inset:0;pointer-events:none';
    for (const [c,{e,r}] of before) {
      const way = to?.(+c), goal = way?.getBoundingClientRect?.() || way;
      if (!goal || !r.width) continue;
      const copy = e.cloneNode(true);
      copy.removeAttribute('data-c');
      copy.style.cssText = 'position:absolute;margin:0;translate:none;left:'+((r.left-base.left)/zoom-board.clientLeft)+'px;top:'+((r.top-base.top)/zoom-board.clientTop)+'px;width:'+r.width/zoom+'px';
      layer.append(copy);
      ways.push([copy,['none',frame(goal,r,zoom)]]);
    }
    if (!ways.length) return;
    board.append(layer);
    Promise.all(ways.map(([copy,frames]) => slide(copy,frames,time*1.3).finished)).then(() => layer.remove(),() => {});
  }
  return {draw,spot,still};
})();
 
var SpanishPack = () => {
  let rand = Math.random;
  function shuffle(d) {
    for (let i=d.length-1;i>0;i--) {
      const j = Math.floor(rand()*(i+1));
      [d[i],d[j]] = [d[j],d[i]];
    }
    return d;
  }
  function deal(n,size,first) {
    const deck = shuffle(Array.from({length:40},(_,i)=>i));
    const hand = Array.from({length:n},()=>[]);
    for (let i=0;i<size*n;i++) hand[(first+n-i%n)%n].push(deck.pop());
    return {hand,deck,first,turn:first,said:hand.map(()=>''),turns:0};
  }
  return {deal,shuffle,random:f=>{rand=f;},roll:()=>rand(),any:a=>a[Math.floor(rand()*a.length)]};
};
if (typeof module === 'object') module.exports = SpanishPack;
 
 
 
 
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
 
var Mus = (() => {
  const {deal,shuffle,random,roll,any} = SpanishPack();
  const order = p => [p,(p+3)%4,(p+2)%4,(p+1)%4];
  const rank = (c,o) => o.kings===4 ? c%10 : [0,0,9,3,4,5,6,7,8,9][c%10];
  const lances = ['Grande','Chica','Pares','Juego','Punto'];
  function value(h,o={}) {
    const r=h.map(c=>rank(c,o)).sort((a,b)=>b-a), pairs=[];
    for (let i=1;i<4;i++) if (r[i]===r[i-1]) pairs.push(r[i]);
    const kind = pairs.length===2 && pairs[0]!==pairs[1] ? 3 : pairs.length;
    const sum = r.reduce((v,k)=>v+(k>=7 ? 10 : k+1),0);
    const real = !!o.real && sum===31 && r[1]===6;
    const game = real ? 9 : [33,34,35,36,37,40,32,31].indexOf(sum)+1;
    return {r,kind,sum,real,game,keys:[r.reduce((v,k)=>10*v+k,0),
      r.reduceRight((v,k)=>10*v+9-k,0), kind*100+(pairs[0]||0)*10+(pairs[1]||0),game,sum]};
  }
  function start(o={},prev,first) {
    o = {target:2,kings:8,real:false,...o};
    first ?? (first = prev ? (prev.first+3)%4 : Math.floor(roll()*4));
    return {...deal(4,4,first),o,games:prev ? prev.games.slice() : [0,0],
      score:prev && prev.game==null ? prev.score.slice() : [0,0],
      phase:'mus',bin:[],round:0,passes:0,lance:-1,book:[],awards:[],log:[]};
  }
  function say(s,p,text) {
    s.said[p]=text;
    s.log.push([p,text,s.lance]);
  }
  function award(s,p,n,why) {
    const team=p%2;
    s.awards.push({p,n,l:s.lance,why});
    s.score[team]=Math.min(40,s.score[team]+n);
    if (s.score[team]===40) {
      s.done=true;
      s.game=team;
      if (++s.games[team]>=s.o.target) s.winner=team;
    }
  }
  function best(s,l) {
    return order(s.first).reduce((p,q)=>s.values[q].keys[l]>s.values[p].keys[l]?q:p);
  }
  function settle(s) {
    for (const [l,{fold,stake}] of s.book.entries()) {
      if (s.done) break;
      s.lance=l;
      if (stake==null || (fold!=null && l<2)) continue;
      const p=fold ?? best(s,l);
      const bonus = v => l===2 ? v.kind : l===3 ? v.game ? v.sum===31 ? 3 : 2 : 0 : 0;
      const n = l<2 ? stake||1 : l===4 ? stake+1 : stake+bonus(s.values[p])+bonus(s.values[(p+2)%4]);
      if (n) award(s,p,n,fold!=null ? 'cedido' : stake ? 'querido' : 'paso');
    }
    s.done=true;
  }
  function begin(s,l) {
    s.lance=l; s.offer=0; s.before=1; s.caller=null; s.passes=0;
    s.active=order(s.first);
    s.turn=s.first;
    s.phase='bid';
    if (l===2 || l===3) {
      s.active=s.active.filter(p=>s.values[p].keys[l]>0);
      for (const p of order(s.first)) say(s,p,lances[l]+(s.active.includes(p)?' sí':' no'));
      s.phase='declare';
    }
  }
  function close(s,stake,fold) {
    s.book[s.lance]={stake,fold};
    if (s.lance>=3) settle(s);
    else begin(s,s.lance+1);
  }
  function legal(s) {
    if (s.done) return [];
    if (s.phase==='mus') return ['mus','cut'];
    if (s.phase==='discard') return Array.from({length:15},(_,i)=>i+1);
    if (s.phase==='declare') return ['next'];
    if (s.offer==='ordago') return ['no','yes'];
    const a=s.offer ? ['no','yes'] : ['pass'];
    for (let n=s.offer+2;n<=40;n++) a.push(n);
    return [...a,'ordago'];
  }
  function discard(s,mask) {
    const p=s.turn, h=s.hand[p], out=h.filter((_,i)=>mask>>i&1);
    s.hand[p]=h.filter((_,i)=>!(mask>>i&1));
    say(s,p,'Dame '+['','una','dos','tres','cuatro'][out.length]);
    if (++s.passes<4) s.bin.push(...out);
    while (s.hand[p].length<4) {
      if (!s.deck.length) { s.deck=shuffle(s.bin); s.bin=[]; }
      s.hand[p].push(s.deck.pop());
    }
    if (s.passes===4) { s.bin.push(...out); s.phase='mus'; s.passes=0; s.round++; }
    s.turn=(p+3)%4;
  }
  function play(s,a) {
    if (!legal(s).includes(a)) return false;
    const p=s.turn;
    s.turns++;
    if (s.phase==='discard') discard(s,a);
    else if (s.phase==='mus') {
      say(s,p,a==='cut'?'No hay mus':'Mus');
      if (a==='cut') {
        s.values=s.hand.map(h=>value(h,s.o));
        begin(s,0);
      } else {
        s.turn=(p+3)%4;
        if (++s.passes===4) { s.phase='discard'; s.passes=0; }
      }
    } else if (s.phase==='declare') {
      if (s.active.length===0 && s.lance===3) {
        s.book[3]={}; begin(s,4);
      } else if (new Set(s.active.map(q=>q%2)).size<2) close(s,0);
      else { s.turn=s.active[0]; s.phase='bid'; }
    } else if (a==='pass') {
      say(s,p,'Paso');
      if (++s.passes===s.active.length) close(s,0);
      else s.turn=s.active[s.passes];
    } else if (a==='no') {
      say(s,p,'No quiero');
      if (s.reply.length) s.turn=s.reply.shift();
      else {
        award(s,s.caller,s.before,'no');
        if (!s.done) close(s,0,s.caller);
      }
    } else if (a==='yes') {
      say(s,p,'Quiero');
      if (s.offer==='ordago') {
        const w=best(s,s.lance);
        award(s,w,40-s.score[w%2],'órdago');
      } else close(s,s.offer);
    } else {
      say(s,p,a==='ordago'?'Órdago':s.offer?'Subo a '+a:a===2?'Envido':'Envido '+a);
      s.before=s.offer||1; s.offer=a; s.caller=p;
      s.reply=s.active.filter(q=>q%2!==p%2);
      s.turn=s.reply.shift();
    }
    return true;
  }
   
   
  function choose(s,level) {
    if (s.phase==='declare') return 'next';
    const p=s.turn,h=s.hand[p],v=value(h,s.o), {r,kind,sum,game}=v;
    const gear=Levels.gear('mus',level,roll), strong=gear>=3;
    if (s.phase==='mus') {
      if (s.round>=3) return 'cut';
      if (gear===1) return roll()<.6?'mus':'cut';
      return kind>=2 || game>=6 || (game && kind) || r[1]===9 || (strong && r[2]===0 && kind) ? 'cut':'mus';
    }
    if (s.phase==='discard') {
      if (gear===1) return any(legal(s));
      let mask=0;
      h.forEach((c,i)=>{
        const k=rank(c,s.o);
        if (k!==9 && !(strong && (r.indexOf(k)!==r.lastIndexOf(k) || k>=7 && r[1]>=7))) mask|=1<<i;
      });
      return mask||1;
    }
    const l=s.lance, mano=s.active[0]===p;
    const power=[r[2]===9 ? 1 : r[1]===9 ? .85 : r[0]===9 ? .30+r[1]*.045 : .13,
      r[1]===0 ? 1 : r[2]===0 ? .9 : r[3]===0 ? .72-r[2]*.052 : .1,
      kind===3 ? .97 : kind===2 ? .82 : .12+Math.floor(v.keys[2]%100/10)*.055,
      game>=8 ? 1 : game===7 ? .72 : .17+game*.06, sum>=30 ? 1 : sum>=28 ? .73 : sum>=26 ? .5 : .16][l];
    const sure=mano && [r[3]===9,r[0]===0,r[3]===9,game===9 || (!s.o.real && game===8),sum===30][l];
    const strength=power+(mano?.05:0);
    if (gear===1) return s.offer ? (roll()<.55?'yes':'no') : roll()<.36?2:'pass';
    if (gear===4) {
       
       
      const opponents=s.active.filter(q=>q%2!==p%2).length;
      const mine=s.score[p%2], theirs=s.score[1-p%2];
      const chance=l===0 ? r[2]===9?.99:r[1]===9?.78+r[2]*.019:r[0]===9?.18+r[1]*.031:.06 :
        l===1 ? r[1]===0?.97-r[2]*.018:r[3]===0?.68-r[2]*.048:.09 :
        l===2 ? kind===3?.98:kind===2?.90:.12+Math.floor(v.keys[2]%100/10)*.061 :
        l===3 ? game>=8?mano?1:.77:game===7?.49:game*.05 :
        sum===30?mano?1:.84:sum>=27?.34+(sum-27)*.11:.15;
      const edge=chance+(opponents===1?.11:0)+(mano?.035:0);
      if (s.offer) {
        if (theirs+s.before>=40 || sure) return 'yes';
        if (s.offer==='ordago') {
          const conceded=s.book.filter(b=>b.fold!=null && b.fold%2!==p%2).length;
          const threshold=theirs>=38 || conceded ? .6 : mine<theirs-15 ? .65 : .86;
          return edge>=threshold?'yes':'no';
        }
        if (edge>.91 && s.offer<=6 && mine+s.offer<40) return s.offer+4;
        const cost=Math.min(s.offer,40-theirs)-s.before;
        return edge>=Math.max(s.offer>=4?.74:.46,cost/(cost+Math.min(s.offer,40-mine)))?'yes':'no';
      }
      if (sure || edge>=.87) return 6;
      if (edge>.64) return 2;
      return 'pass';
    }
    if (s.offer) {
       
      if (strong && s.score[1-p%2]+s.before>=40) return 'yes';
       
       
      if (strong && s.score[p%2]+s.offer>=40 && strength>=.85) return 'yes';
      if (strong && (sure || (strength>=.99 && s.offer!=='ordago'))) return s.offer==='ordago'?'yes':'ordago';
      if (strong && strength>.85 && s.offer<=6) return s.offer+4;
      const limit=s.offer==='ordago' ? .92 : s.offer>6 ? .74 : .55;
      return strength>=(strong?limit:.48) || s.score[1-p%2]+s.before>=40 ? 'yes':'no';
    }
    if (strong && sure && s.score[p%2]<30 && roll()<.35) return 'ordago';
    if (strong && power>=.82) return 4;
    return strength>.57 || (strong && roll()<.13) ? 2 : 'pass';
  }
  return {start,legal,play,choose,random,value,best,lances};
})();
if (typeof module === 'object') module.exports = Mus;
 
 
(() => {
  const $=id=>document.getElementById(id),cfg=JSON.parse($('cfg').textContent),T=cfg.t;
  const mus=cfg.game==='mus',R=mus?Mus:Guinote,pack=cfg.decks[0],board=$('board');
  const key='solicards-'+cfg.game,root=document.documentElement;
  const read=(k,d)=>{try{return JSON.parse(Soli.store.getItem(k))??d;}catch{return d;}};
  const write=(k,v)=>{try{Soli.store.setItem(k,JSON.stringify(v));}catch{}};
  const defaults=Object.fromEntries(cfg.options.map(o=>[o.id,o.def]));
  const rules={...defaults,...read(key+'-rules',{})};
  const look={table:'green',back:'red',...read('solicards-look',{})};
  const paint=()=>{ for (const k in look) root.dataset[k]=look[k]; };
  root.style.setProperty('--back','url('+pack.back+')'); root.toggleAttribute('data-ownback',true);
  board.classList.add('trucos','pairs','esMesa','italian','national');
  Soli.peek(board,()=>true);
  board.style.setProperty('--cols',pack.cols);
  board.style.setProperty('--ratio',pack.ratio);
  board.style.setProperty('--deck','url('+pack.src+')');
  board.innerHTML='<div id="tricks"></div><div id="news" data-spoken></div><div id="own"></div><div id="calls"></div>';
  Soli.watchStatus(board);
  paint();
  let s,timer,hint,mask=0,level=read(key+'-opt',2),day='',seed=0;
  const seats=CardReview.seats(cfg,4,render,true),names=seats.names;
  const record=document.createElement('dialog');
  record.className='rules esRecord';
  document.body.append(record);
  const reviewLabel=mus?'Voces':'Bazas';
  $('scoreline').onclick=e=>{
    if (!e.target.closest('button')) return;
    let html='<h2>'+(mus?'Voces de la mano':'Últimas bazas')+'</h2>';
    if (mus) {
      let at;
      for (const [p,line,l] of s.log) {
        if (at!==l) html+='<h3>'+(R.lances[l]||'Mus')+'</h3>';
        at=l;
        html+='<div>'+names[p]+' · '+line+'</div>';
      }
    } else {
      for (const t of [0,1]) {
        const last=s.history.findLast(b=>b.winner%2===t);
        if (!last) continue;
        html+='<h3>'+teams()[t]+'</h3>';
        for (const [p,c] of last.trick) html+='<div>'+(p===last.winner?'<b>'+names[p]+'</b>':names[p])+' · '+label(c)+'</div>';
      }
      if (s.exchange) html+='<p>Cambio del siete · '+names[s.exchange.p]+' · '+label(s.exchange.card)+'</p>';
      if (s.drewTrump!=null) html+='<p>Última robada · '+names[s.drewTrump]+' · '+label(s.trump)+'</p>';
      for (const {p,t} of s.songs) html+='<p>'+names[p]+' · '+R.song(s,t)+' en '+pack.suits[t]+'</p>';
    }
    record.innerHTML=html+'<button class="done">'+T.done+'</button>';
    record.showModal();
    record.scrollTop=mus?record.scrollHeight:0;
  };
  record.onclick=e=>{if(e.target===record||e.target.closest('button')) record.close();};
  const teams=()=>s.hand.length===4?T.teams:names;
  const suit=c=>c/10|0;
  const label=c=>pack.ranks[c%10]+' de '+pack.suits[suit(c)];
  const arrived=Soli.arrivals();
  function card(c,selected=false,drawn=false,ring=false) {
    if (c<0) return '<span class="card"><i class="back"></i></span>';
    const r=c%10;
    return '<span role="img" aria-label="'+label(c)+'" class="card up'+(selected?' sel':'')+(drawn?' drawn':'')+(ring?' hint':'')+'"><i class="face" style="--s:'+suit(c)+';--r:'+r+'"></i></span>';
  }
  function button(a,text,extra='') {
    return '<button data-a="'+a+'" '+extra+(hint===a?' class="best"':'')+'>'+text+'</button>';
  }
  function hand(mine) {
    const discard=s.phase==='discard', news=arrived(s.hand[0]);
    const cards=s.hand[0].map((c,i)=>{
      const selected=discard && !!(mask>>i&1);
      const advised=mus ? selected && hint!=null : hint===c;
      const html=card(c,selected || advised,news.has(c),advised);
      if (!mine || mus && !discard || !mus && s.phase!=='play') return html;
      const attr='aria-label="'+label(c)+'" '+(discard?'aria-pressed="'+selected+'"':R.legal(s).includes(c)?'':'disabled');
      return button(discard?'pick'+i:c,html,attr);
    });
    $('own').innerHTML='<div class="spread">'+cards.join('')+'</div>';
  }
  function stones(n) {
    if (n===40) return '<span class="esStones">Juego</span>';
    const fives=n>=35?0:Math.floor(n/5);
    return '<span class="esStones" aria-hidden="true">'+(n>=35?'Dentro ':'')+'●'.repeat(fives)+'<i>'+'●'.repeat(n%5)+'</i></span>';
  }
  function count(n) {
    const v=n>50?n-50:n;
    return v+' '+(n>50?'buena':'mala')+(v===1?'':'s');
  }
  function score() {
    const target=s.o.target, totals=mus?s.score:R.total(s);
    const center=target===1?(mus?'A 40':'A 101'):'<span>'+(mus?'Juegos ':'Coto ')+'<b>'+s.games.join(' a ')+'</b></span>';
    const history=(mus?s.log:s.history).length?'<button>'+reviewLabel+'</button>':'';
    $('scoreline').innerHTML='<span class="goal">'+center+history+'</span>'+totals.map((n,p)=>
      '<span><span>'+teams()[p]+' <b>'+n+'</b></span>'+(mus?stones(n):'<small>'+count(n)+'</small>')+'</span>').join('');
  }
  function musValue(p) {
    const v=R.value(s.hand[p],s.o),pairs=['','Par','Medias','Duples'][v.kind];
    return [pairs,v.real?'La real':v.sum+(v.game?' de juego':s.values.some(x=>x.game)?' sin juego':' al punto')].filter(Boolean).join(' · ');
  }
  function middle() {
    if (mus) {
      if (s.done) return R.lances[s.lance];
      if (s.lance<0) return '<strong>Mus</strong><small>Mano<br>'+names[s.first]+'</small>';
      const offer=s.offer==='ordago'?'Órdago':s.offer?s.offer+' piedras':s.first===0?'Eres mano':'';
      return '<strong>'+R.lances[s.lance]+'</strong><small>'+offer+'</small>';
    }
    const t=pack.suits[suit(s.trump)];
    return (s.deck.length?'<div class="esStock">'+card(s.trump)+card(-1)+'</div>':'<strong>Arrastre</strong>')+
      '<small>'+t[0].toUpperCase()+t.slice(1)+(s.deck.length?' · '+s.deck.length:'')+'</small>';
  }
  const place=p=>$('tricks').querySelectorAll('section')[p];
  function table() {
    const two=s.hand.length===2, places=two?['near','top']:['near','left','top','right'];
    const trick=mus?[]:s.done?s.history.at(-1).trick:s.trick;
    const winner=mus?s.done?s.awards.at(-1).p:-1:s.done?s.lead:trick.length?R.high(s):-1;
    const rows=places.map((place,p)=>{
      const reveal=mus && s.done;
      const lastDraw=!mus && p===s.drewTrump && s.history.length===40/s.hand.length-6;
      const cards=p?s.hand[p].map(c=>card(reveal || !mus && (s.said[p] || lastDraw && c===s.trump) && s.known[p].includes(c)?c:-1)).join(''):'';
       
      const mineWon=mus?[]:s.history.filter(h=>h.winner%(two?s.hand.length:2)===p%(two?s.hand.length:2));
      const heap=mus?'':'<span class="esWon" aria-hidden="true">'+(mineWon.length && mineWon[0].winner===p?card(-1).repeat(Math.min(4,mineWon.length)):'')+'</span>';
      const hold=cards||p&&heap?'<div class="hold'+(reveal?' open':'')+'">'+cards+(p?heap:'')+'</div>':'';
      const played=trick.find(([q])=>q===p);
      const laid=mus?'':'<div class="esPlayed">'+(played?card(played[1],winner===p):'')+'</div>';
      const voice=mus && s.log.findLast(([q])=>q===p);
       
       
      const previous=voice && voice[2]!==s.lance;
      const closing=previous && voice===s.log.at(-1) && voice[2]!==3;
      const text=reveal?musValue(p):closing?(voice[2]<0?'':R.lances[voice[2]]+' · ')+voice[1]:
        previous?'':s.said[p];
      const name=(mus && p===s.first && s.lance>=0?'Mano · ':!mus && p===trick[0]?.[0]?'Salida · ':'')+names[p];
      const active=s.done?p===winner:p===s.turn && !automatic();
       
      const said=!mus && text.includes('.')?text.match(/[^.]+\./g).map(x=>'<span>'+x.trim()+'</span>').join(' '):text;
      return '<section class="'+place+(active?' active':'')+'"><p><b>'+name+'</b> <small>'+said+'</small></p>'+
        (place==='right'?laid+hold:hold+laid)+(p?'':heap)+'</section>';
    });
    board.classList.toggle('headsUp',two);
     
    const pile=n=>n?'<span class="esPile">'+card(-1).repeat(Math.min(3,Math.ceil(n/8)))+'</span>':'';
    const stock=mus?'<div class="esPack at-'+places[(s.first+1)%4]+'" aria-hidden="true">'+pile(s.deck.length)+pile(s.bin.length)+'</div>':'';
    $('tricks').innerHTML=rows.join('')+stock+'<aside class="middle">'+middle()+'</aside>';
    CardReview.light([...$('tricks').querySelectorAll('section')],!two && (p=>p%2));
    for (const [p,c] of trick) Object.assign(place(p).querySelector('.esPlayed .card').dataset,{c,by:p});
  }
  function musControls(mine) {
    let news='',actions='';
    if (s.phase==='mus') {
      news='¿Das mus o cortas?';
      actions=button('mus','Mus')+button('cut','No hay mus');
    } else if (s.phase==='discard') {
      news='Elige las cartas que quieres cambiar';
      actions=button(mask,'Cambiar'+(mask?' · '+s.hand[0].filter((_,i)=>mask>>i&1).length:''),mask?'':'disabled');
    } else if (s.phase==='declare') {
      news=s.active.length?(s.lance===2?'¿Quién tiene pares?':'¿Quién tiene juego?'):s.lance===2?'Nadie tiene pares':'Nadie tiene juego. Vamos al punto.';
    } else {
      const bids=R.legal(s).filter(a=>typeof a==='number');
      news=s.offer?names[s.caller]+(s.offer==='ordago'?' echa un órdago':(s.before>1?' sube a ':' envida ')+s.offer+' piedras'):'¿Pasas o envidas?';
      actions=s.offer?button('no','No quiero')+button('yes','Quiero'):button('pass','Paso');
      if (bids.length) {
        const amount=bids.includes(hint)?hint:bids[0];
        actions+='<span class="esBid">'+button(amount,s.offer?'Subo a':'Envido')+
          '<select aria-label="Piedras">'+bids.map(n=>'<option'+(n===amount?' selected':'')+'>'+n+'</option>').join('')+'</select></span>';
      }
      if (s.offer!=='ordago') actions+=button('ordago','Órdago');
    }
    return [mine||automatic()?news:'Turno de '+names[s.turn],mine?actions:''];
  }
  function guiControls(mine) {
    const moves=R.legal(s),id=s.vueltas?'Vueltas':'Idas';
    const title=id+' · Baza '+(s.history.length+(s.phase==='sing'||s.phase==='exchange'?0:1));
    if (s.phase==='collect') {
      const p=R.high(s);
      return [title+' · '+(p?'Gana '+names[p]:'Ganas tú'),''];
    }
    if (!mine) return [title+' · Turno de '+names[s.turn],''];
    if (s.phase==='play') {
      const must=moves.length<s.hand[0].length;
      const lead=s.trick[0]?.[1];
      const follow=must && suit(moves[0])===suit(lead);
      let need=s.trick.length?'Te toca':'Sales tú';
      if (follow) need=s.hand[0].some(c=>suit(c)===suit(lead)&&!moves.includes(c))?'Tienes que montar':'Asiste a '+pack.suits[suit(lead)];
      else if (must) need=s.trick.some(([,c])=>suit(c)===suit(s.trump))?'Supera el triunfo':'Echa un triunfo';
      return [title+' · '+need,''];
    }
    const actions=moves.map(a=>{
      if (a==='swap') return button(a,'Cambiar el 7');
      if (a==='skip') return button(a,'Pasar');
      const t=+a.slice(4);
      return button(a,t===suit(s.trump)?'Las cuarenta':'Veinte en '+pack.suits[t]);
    }).join('');
    return [s.phase==='exchange'?'Última robada · ¿Cambias el siete?':s.o.players===2?'Has ganado la baza':'Habéis ganado la baza',actions];
  }
  function musReason(last) {
    const v=s.values[last.p],l=last.l;
    if (last.why==='no'||last.why==='cedido') return last.p%2?'No habéis querido':'Los rivales no han querido';
    const tie=s.values.some((other,p)=>p%2!==last.p%2 && other.keys[l]===v.keys[l]);
    const name=names[last.p]+(tie?' por mano':'');
    if (l===2) {
      const ranks=['ases','doses','treses','cuatros','cincos','seises','sietes','sotas','caballos','reyes'];
      const pair=Math.floor(v.keys[2]%100/10);
      if (v.kind===3 && pair===v.keys[2]%10) return name+' · cuatro '+ranks[pair];
      return name+' · '+['','par','medias','duples'][v.kind]+' de '+ranks[pair]+(v.kind===3?' y '+ranks[v.keys[2]%10]:'');
    }
    if (l>=3) return name+' · '+(v.real?'la real':v.sum);
    const r=l===0?v.r:v.r.slice().reverse();
    return name+' · '+r.map(k=>['A','2','3','4','5','6','7','S','C','R'][k]).join(' ');
  }
  function result() {
    const over=s.winner!=null, side=teams(), totals=mus?s.score:R.total(s);
    const scoreline=side.map((t,i)=>t+' '+totals[i]).join(' · ');
    let why,details,won,deciding,whose;  
    if (mus) {
      const last=s.awards.at(-1), l=R.lances[last.l];
      won=(s.game??(last.p%2))===0;
      deciding=s.hand[last.p]; whose=names[last.p];
      why=(last.why==='órdago'?'Órdago a'+(last.l===4?'l ':' ')+l.toLowerCase():l)+' · '+musReason(last);
      const reason={no:'no querido',cedido:'tantos',querido:'querido',paso:'en paso','órdago':'órdago'};
      details=s.awards.map(({p,n,l,why})=>R.lances[l]+' ('+reason[why]+') · '+side[p%2]+' +'+n).join('<br>');
    } else {
      won=s.game===0;
      const song=s.songs.at(-1);
      deciding=s.phase==='sing'?[10*song.t+9,10*song.t+7]:s.history.at(-1).trick.map(([,c])=>c);
      whose=s.phase==='sing'?names[song.p]:'Última baza · '+names[s.lead];
      const [,winningCard]=s.history.at(-1).trick.find(([p])=>p===s.lead);
      why=s.game==null?'Nadie llega a 101. Vamos de vueltas.':
        s.vueltas && s.phase==='sing'?names[song.p]+' · '+R.song(s,song.t)+' en '+pack.suits[song.t]+' · '+totals[s.game]+' puntos':
        totals.every(n=>n>=101)&&(!s.o.higher||totals[0]===totals[1])?
          (s.lead%2===s.game?'Decide la última baza · '+label(winningCard):'Quien ganó la última no llegó a 30 sin los cantes'):
          s.vueltas?names[s.lead]+' · '+label(winningCard)+' · '+totals[s.game]+' puntos':
          side[s.game]+' · '+totals[s.game]+' puntos en las idas';
      details=[['Idas',s.base],['Cartas',s.cards],['Cantes',s.cantes],['Diez de últimas',s.last]].filter(([,v])=>v.some(Boolean))
        .map(([k,v])=>k+' · '+v.join(' a ')).join('<br>');
    }
     
    let fan=$('end').querySelector('.fan');
    if (!fan) {
      fan=document.createElement('div'); fan.className='fan esFinal';
      $('end').prepend(fan);
    }
    fan.style.setProperty('--cols',pack.cols);
    fan.style.setProperty('--deck','url('+pack.src+')');
    fan.innerHTML=deciding.map(c=>'<i role="img" aria-label="'+label(c)+'" style="--s:'+suit(c)+';--r:'+c%10+'"></i>').join('')+'<b>'+whose+'</b>';
    $('end').classList.toggle('esPairs',s.hand.length===4);
    $('endh').textContent=over?(won?'Has ganado':'Has perdido')+(!mus&&s.o.target>1?' el coto':' la partida'):
      s.game!=null?(won?'Has ganado':'Has perdido')+(mus?' el juego':' la partida'):mus?T.handEnd:'Vueltas';
    $('endb').innerHTML='<p>'+why+'</p>'+scoreline+'<br>'+details+(s.o.target>1?'<p>'+(mus?'Juegos':'Partidas')+' · '+s.games.join(' a ')+'</p>':'');
    $('endgo').textContent=over?day?'Volver a mi partida':T.again:mus?T.next:s.game==null?'Jugar las vueltas':'Siguiente partida';
    $('endgo').onclick=()=>over && day?openGame(''):deal(over);
     
    if (mus && !over) {
      const got=side.map((t,i)=>[t,s.awards.reduce((n,a)=>n+(a.p%2===i?a.n:0),0)]).sort((a,b)=>b[1]-a[1]);
      why='En esta mano · '+got.map(([t,n])=>t+' +'+n).join(' · ');
    }
    CardReview.show(T,why,won,'',!over);
  }
  const automatic=()=>s.phase==='declare'||s.phase==='collect';
  function render() {
    const mine=!s.done && !s.turn && !automatic();
    const id=mus ? (s.o.kings===4?'mus-4':'mus') : (s.hand.length===2?'guinote-2':'guinote');
    const shown=Computer.variant(id,day?2:level);
    if (!day) level=shown;
    $('opt').value=shown;
    seats.resize(s.hand.length,s.hand.length===4);
    board.classList.toggle('esDaily',!!day);
    board.dataset.phase=s.done?'end':s.phase;
    board.dataset.turn=mine?'me':'';
    $('hint').disabled=!mine;
    Computer.free(mine || s.done,mine);
    table(); hand(mine); score();
    const [news,actions]=s.done?['','']:mus?musControls(mine):guiControls(mine);
    $('news').textContent=news;
    $('calls').innerHTML=actions;
    if (s.done) result();
  }
  const slot=()=>key+(day?'-today':'');
  function pause() {
    clearTimeout(timer);
    Computer.cancel();
  }
  function schedule() {
    if (record.open || $('rulesBox').open || $('sty').open || $('daymatch')?.open || s.done) return;
    if (!s.turn && !automatic()) return;
    const search=!day && level===4 ? Computer.reply(R,s,level) : null;
    timer=Computer.schedule(async()=>{
      const action=search ? await search : R.choose(s,day?2:level);
      if (!$('daymatch')?.open) move(action);
    },automatic()?1650:mus?1030:850);
  }
  for (const dialog of [record,$('rulesBox'),$('sty')]) {
    dialog.addEventListener('close',()=>{clearTimeout(timer);schedule();});
    new MutationObserver(()=>{if(dialog.open) pause();}).observe(dialog,{attributeFilter:['open']});
  }
  document.addEventListener('close',e=>{
    if(e.target.id==='daymatch') { clearTimeout(timer); schedule(); }
  },true);
  function update() {
    clearTimeout(timer);
    mask=0; hint=null;
    write(slot(),{s,day,seed});
    render();
    if (s.done) {
      if (day && s.winner!=null) Soli.finish(cfg.game,day);
    } else schedule();
  }
  function deal(fresh) {
    arrived([]); EndShow.reset(); Computer.reset(); Computer.forget();
     
    const hands=fresh ? 0 : (s.hands || 0)+1;
    if (day && hands) seed=Number(day.replaceAll('-',''))+(mus?0:50000)+1000003*hands>>>0;
    s=fresh?R.start(day?defaults:{...rules}):R.start(s.o,s);
    s.hands=hands;
    update();
  }
  function move(a) {
    const human=!s.turn && !automatic(), p=s.turn;
    if (mus) { if (R.play(s,a)) { if (human) Soli.played(); update(); } return; }
     
    const hand=p?place(p).querySelector('.hold'):$('own').querySelector('[data-a="'+a+'"]'), from=hand && Travel.spot(hand);
    if (!R.play(s,a)) return;
    if (human) Soli.played();
    Travel.draw(update,{from:()=>from,to:()=>Travel.spot(place(s.turn).querySelector('.hold') || $('own').firstChild)});
  }
  const challenge=Soli.challenge(T,null,()=>{
    const regular=read(key)?.s;
    return {started:s.turns>0,resume:regular?.turns && regular.winner==null?()=>openGame(''):null};
  });
  function openGame(date) {
    clearTimeout(timer); arrived([]); EndShow.reset(); Computer.reset(); Computer.forget();
    day=date;
    if (day && !new URLSearchParams(location.search).has('daily')) {
      const url=new URL(location.href);
      url.searchParams.set('daily','');
      try {history.replaceState(history.state,'',url);} catch {}
    }
    const saved=read(slot());
    s=saved?.day===day?saved.s:null;
    Soli.round?.(s?.turns);
    seed=s?saved.seed:Number(day.replaceAll('-',''))+(mus?0:50000);
    R.random(day?()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296 : Math.random);
    $('day').setAttribute('aria-pressed',!!day);
    $('opt').disabled=!!day;
    $('opt').value=day?2:level;
    if (s) update(); else deal(true);
    challenge(day);
  }
  board.onchange=e=>{
    const b=e.target.closest('.esBid');
    if (b) b.querySelector('button').dataset.a=e.target.value;
  };
  board.onclick=e=>{
    const a=e.target.closest('button')?.dataset.a;
    if (!a || s.turn || automatic() || s.done) return;
    if (a.startsWith('pick')) { mask^=1<<Number(a[4]); hint=null; return render(); }
    move(isNaN(+a)?a:+a);
  };
  $('hint').onclick=()=>{
    const old=seed;
    hint=R.choose(s,3);
    seed=old;
    if (s.phase==='discard') mask=hint;
    render();
  };
  Computer.undo(()=>({s,seed}),was=>{
    arrived([]); EndShow.reset(); $('end').hidden=true; board.closest('.desk').inert=false;
    ({s,seed}=was); update();
  });
  $('day').onclick=()=>openGame(day===Soli.dealDate()?'':Soli.dealDate());
  $('new').onclick=()=>{
    if (day) return openGame('');
    const underway=s.winner==null && (s.turns||s.games.some(Boolean)||s.score?.some(Boolean)||s.vueltas);
    if (!underway) return deal(true);
    pause();
    Soli.confirmNew(T,()=>deal(true),'',schedule);
  };
  $('opt').onchange=()=>{
    level=+$('opt').value;
    write(key+'-opt',level);
    pause();
    schedule();
  };
  const panel=$('rulesBox'),sty=$('sty');
  $('rules').onclick=()=>{
    panel.innerHTML='<h2>'+T.rules+'</h2>'+cfg.options.map(o=>{
      const text='<span>'+o.label+'<small>'+o.note+'</small></span>';
      return '<label class="opt">'+(o.values?text+'<select data-o="'+o.id+'">'+o.values.map((v,i)=>
        '<option value="'+v+'"'+(rules[o.id]===v?' selected':'')+'>'+o.names[i]+'</option>').join('')+'</select>':
        '<input type="checkbox" data-o="'+o.id+'"'+(rules[o.id]?' checked':'')+'>'+text)+'</label>';
    }).join('')+'<p class="note">'+T.rulesNote+'</p><button class="done">'+T.done+'</button>';
    panel.showModal();
  };
  panel.onchange=({target:b})=>{
    if (!b.dataset.o) return;
    rules[b.dataset.o]=b.type==='checkbox'?b.checked:+b.value;
    write(key+'-rules',rules);
  };
  panel.onclick=e=>{if (e.target===panel||e.target.closest('.done')) panel.close();};
  sty.innerHTML=Object.entries({table:['green','blue','wine','night'],back:['red','blue','green','black']}).map(([k,v])=>
    '<div>'+v.map(x=>'<button class="sw sw-'+k+'" data-k="'+k+'" data-v="'+x+'" aria-label="'+T.styles[k]+' '+T.styles[x]+'"></button>').join('')+'</div>').join('');
  sty.onclick=e=>{
    const b=e.target.closest('button');
    if (!b) { if (e.target===sty) sty.close(); return; }
    look[b.dataset.k]=b.dataset.v; write('solicards-look',look); paint();
  };
  $('style').onclick=()=>sty.showModal();
  openGame(new URLSearchParams(location.search).has('daily')?Soli.dealDate():'');
})();
