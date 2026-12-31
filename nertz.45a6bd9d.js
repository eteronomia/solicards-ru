 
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
 
 
var Nertz = (() => {
  const suit=c=>Math.floor(c%52/13), rank=c=>c%13;
  const fits=(c,d)=>d===undefined || (rank(c)+1===rank(d) && (suit(c)^suit(d))%2===1);
  function pack(p,rand) {
    const a=Array.from({length:52},(_,i)=>52*p+i);
    for(let i=51;i;i--) {
      const j=Math.floor(rand()*(i+1));
      [a[i],a[j]]=[a[j],a[i]];
    }
    return {work:a.splice(0,4).map(c=>[c]),reserve:a.splice(0,13),stock:a,waste:[],wait:false,retry:false};
  }
  function start(o={},rand=Math.random) {
    return {players:[pack(0,rand),pack(1,rand)],middle:Array.from({length:8},()=>[]),
      shifts:0,moves:0,last:null,result:null};
  }
  function view(s,p) {
    const a=s.players[p];
    return {p,work:a.work.map(h=>h.slice()),reserve:a.reserve.at(-1)??null,
      left:a.reserve.length,stock:a.stock.length,waste:a.waste.at(-1)??null,
      used:a.waste.length,retry:a.retry,wait:a.wait,middle:s.middle.map(h=>h.length),over:!!s.result};
  }
  function score(s) {
    const built=[0,0];
    for(const pile of s.middle) for(const c of pile) built[Math.floor(c/52)]++;
    return built.map((n,p)=>n-2*s.players[p].reserve.length);
  }
  function legal(v) {
    if(v.over) return [];
    if(v.wait) return [{from:'resume'}];
    const a=[];
    function add(from,c,n=1) {
      if(c===null) return;
      if(n===1) for(const pile of [suit(c)*2,suit(c)*2+1]) {
        if(v.middle[pile]===rank(c)) a.push({from,c,n,pile});
      }
      v.work.forEach((h,to)=>{
        if(from!==to && fits(c,h.at(-1))) a.push({from,c,n,to});
      });
    }
    add('reserve',v.reserve);
    add('waste',v.waste);
    v.work.forEach((h,i)=>h.forEach((c,j)=>add(i,c,h.length-j)));
    if(v.stock || v.used) a.push({from:'draw'});
    a.push({from:'wait'});
    return a;
  }
  const same=(a,b)=>a.from===b.from && a.c===b.c && a.n===b.n && a.to===b.to && a.pile===b.pile;
  function can(v,m) { return !!m && legal(v).some(a=>same(a,m)); }
  function finish(s,why) {
    const points=score(s);
    s.result={points,why,winner:points[0]===points[1]?-1:points[0]>points[1]?0:1};
  }
  function play(s,p,m) {
    if((p!==0 && p!==1) || !can(view(s,p),m)) return false;
    const a=s.players[p],from=m.from;
    s.moves++;
    s.last={p,why:from,cards:[]};
    if(from==='draw') {
      if(!a.stock.length) { a.stock=a.waste.reverse(); a.waste=[]; a.retry=false; }
      for(let i=0;i<3 && a.stock.length;i++) a.waste.push(a.stock.pop());
      s.last.cards=[a.waste.at(-1)];
    } else if(from==='wait' || from==='resume') {
      a.wait=from==='wait';
      if(s.players.every(b=>b.wait)) {
        const longest=Math.max(...s.players.map(b=>b.stock.length+b.waste.length));
        if(++s.shifts>=longest) finish(s,'blocked');
        else {
          for(const b of s.players) {
            b.stock.push(...b.waste.reverse());
            b.waste=[];
            if(b.stock.length) b.stock.unshift(b.stock.pop());
            b.wait=false; b.retry=false;
          }
          s.last.why='shift';
        }
      }
    } else {
      const src=typeof from==='number'?a.work[from]:a[from];
      const cards=src.splice(-m.n);
      s.last={p,why:m.pile===undefined?'work':'build',cards,from,to:m.to??m.pile};
      if(m.pile===undefined) a.work[m.to].push(...cards);
      else {
        s.middle[m.pile].push(...cards);
        s.players[1-p].wait=false;
      }
      if(typeof from==='string' || m.pile!==undefined) {
        s.shifts=0;
        for(const b of s.players) if(b===a || m.pile!==undefined) b.retry=b.waste.length>0;
      }
      if(!a.reserve.length) finish(s,'empty');
    }
    if(!s.result && s.moves>=1200) finish(s,'limit');
    return true;
  }
   
  const TIMES=[[6500,2000],[4000,1200],[2500,800],[1500,500]];
  const pace=(level,rand=Math.random)=>TIMES[level][0]+Math.floor(rand()*TIMES[level][1]);
  function choose(v,level,rand=Math.random) {
    if(v.wait || v.over) return null;
    const a=legal(v), builds=a.filter(m=>m.pile!==undefined);
    const reserve=a.filter(m=>m.from==='reserve');
    const waste=a.filter(m=>m.from==='waste' && m.to!==undefined);
    const pick=list=>list[Math.floor(rand()*list.length)];
    const canBuild=c=>[0,1].some(i=>v.middle[2*suit(c)+i]===rank(c));
    const join=a.filter(m=>{
      if(typeof m.from!=='number'||m.to===undefined||!v.work[m.to].length) return false;
      const col=v.work[m.from];
      if(m.n===col.length) return v.reserve!==null && v.work.every(h=>h.length);
      return level===3 && canBuild(col[col.length-1-m.n]);
    });
    let m=builds.find(x=>x.from==='reserve') || pick(reserve) || pick(builds) || pick(join);
    if(!m && waste.length) m=waste.find(x=>v.work[x.to].length) ||
      (v.work.filter(h=>!h.length).length>1?pick(waste):undefined);
    if(!m) m={from:(v.stock || v.retry&&v.used)?'draw':'wait'};
    return {move:m,delay:pace(level,rand)};
  }
  return {start,view,legal,can,play,score,choose,pace,fits,suit,rank};
})();
if(typeof module!=='undefined') module.exports=Nertz;

 
 
 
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

 
 
 
const Parlour = (() => {
  const $=id=>document.getElementById(id), cfg=JSON.parse($('cfg').textContent), T=cfg.t;
  const board=$('board'), end=$('end'), panel=$('rulesBox'), sty=$('sty'), root=document.documentElement;
  const base='solicards-'+cfg.game+'-'+Soli.edition;
  const day=$('day') && new URLSearchParams(location.search).has('daily') ? Soli.dealDate() : '', key=base+(day ? '-daily' : '');
  const quiet=matchMedia('(prefers-reduced-motion: reduce)');
  const read=(k,d)=>{ try { return JSON.parse(Soli.store.getItem(k))??d; } catch { return d; } };
  const write=(k,v)=>{ try { Soli.store.setItem(k,JSON.stringify(v)); } catch {} };
  board.classList.add('parlour');
  const view=deckView(cfg), look={table:'green',back:'red',cards:'classic',...read('solicards-look',{})};
  Soli.store.register(base+'-rules',o=>cfg.options.every(({id,values})=>!(id in o) || values.includes(o[id])));
  Soli.store.register(base+'-level',n=>[0,1,2,3].includes(n));
   
  const rules={...Object.fromEntries(cfg.options.map(o=>[o.id,o.def])),...(day ? {} : read(base+'-rules',{}))};
  let level=read(base+'-level',2), game, people, frame=0;

   
  const say=(text,...values)=>values.reduce((s,v)=>s.replace('{}',()=>v),text);
  const wild=c=>!game.packs && c>51;
  const label=c=>game.label ? game.label(c) : wild(c) ? view.pack.joker||T.joker||'Joker' : view.label(c%13,Math.floor(c%52/13));
   
  const inside=c=>{ const s=label(c); return s[0].toLocaleLowerCase(root.lang)+s.slice(1); };
  const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');

   
  const papers=new Map(), RANKS=['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
  const MARKS=['mine','no','sel','drawn','closing','offer','blue','little'];
  function print(e,c) {
    const front=document.createElement('i'), joker=wild(c), s=joker ? 0 : Math.floor(c%52/13), r=joker ? 0 : c%13;
    front.className='face'; front.style.cssText='--s:'+s+';--r:'+r;
    e.prepend(front); e.dataset.c=c;
    if (game.picture) { front.innerHTML=game.picture(c); return; }
    e.classList.toggle('joker',joker); e.classList.toggle('red',!joker && s%2===1); e.classList.toggle('pic',!joker && r>9);
    if (joker) return;
    front.innerHTML='<b></b><u></u><em></em>';
    view.face(e,RANKS[r],view.symbols[s]);
  }
  function cover(e) {
    e.querySelector('.face').remove(); delete e.dataset.c;
    e.classList.remove('up','joker','red','pic');
  }
   
 
 
  function lay(at) {
    for (const [c,e] of papers) if (!at.has(c)) { clearTimeout(e.landing); e.remove(); papers.delete(c); }
    const high=a=>Math.round(a.w*(game.ratio||view.pack.ratio)*10)/10;
    const place=(e,a)=>{
      e.style.setProperty('--cw',a.w+'px'); e.style.setProperty('--ch',high(a)+'px');
      e.style.transform='translate('+a.x.toFixed(1)+'px,'+a.y.toFixed(1)+'px)'+(a.r ? ' rotate('+a.r.toFixed(1)+'deg)' : '');
    };
    let turning=false;
    for (const [c,a] of at) {
      let e=papers.get(c);
      if (!e) {
        e=document.createElement('div'); e.className='card'; e.innerHTML='<i class="back"></i>';
        place(e,a); papers.set(c,e); board.append(e);
      }
      if (a.up && !e.dataset.c) { print(e,c); turning=true; }
    }
    if (turning) void board.offsetWidth;  
    const moving=board.classList.contains('ready'), groups=new Map();
    for (const [c,a] of at) {
      const e=papers.get(c), away=moving && e.home!==undefined && e.home!==a.home;
      e.home=a.home;
      place(e,a);
       
      clearTimeout(e.landing);
      e.style.setProperty('z-index',away ? 500+a.z : a.z,'important');
      if (away) e.landing=setTimeout(()=>e.style.setProperty('z-index',a.z,'important'),460);
      for (const mark of MARKS) e.classList.toggle(mark,mark==='little' ? !!a.little : !!a.marks?.includes(mark));
      if (!a.up && e.dataset.c) cover(e);
      e.classList.toggle('up',!!a.up);
      if (a.press) { e.tabIndex=0; e.setAttribute('role','button'); }
      else { e.removeAttribute('tabindex'); if (a.up) e.setAttribute('role','img'); else e.removeAttribute('role'); }
      if (a.up || a.press) { e.setAttribute('aria-label',a.name||label(c)); e.removeAttribute('aria-hidden'); }
      else { e.removeAttribute('aria-label'); e.setAttribute('aria-hidden','true'); }
      if (a.up && a.little) { e.classList.remove('overlap','topcut','sliver'); e.seen=''; }
      else if (a.up) { const g=a.group||c; if (!groups.has(g)) groups.set(g,[]); groups.get(g).push([e,a.x,a.y,a.w,high(a)]); }
    }
    if (!game.picture) for (const g of groups.values()) Soli.faces(g.map(([e,x,y])=>[e,x,y]),g[0][3],g[0][4]);
  }
   
  let stir;
  function still() {
    board.classList.remove('ready');
    cancelAnimationFrame(stir);
    stir=requestAnimationFrame(()=>{ stir=requestAnimationFrame(()=>board.classList.add('ready')); });
  }
   
 
  function room(low,high) {
    const bar=$('handReview'), box=board.getBoundingClientRect();
    if (!bar) frame=board.closest('.desk').getBoundingClientRect().bottom-box.bottom;
    const below=Math.max(8,frame+(bar ? bar.offsetHeight+20 : 0)-Soli.spare());
    return Math.round(Math.max(low,Math.min(high,Soli.height()-box.top-scrollY-below)));
  }

   
  function random() {
    if (!day) return Math.random;
    let seed=Soli.dayIndex(day,1000000)+1+1000000*cfg.game.length;
    return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  }
  const save=x=>write(key,{day,...x});
  function clear() {
    EndShow.reset(); end.hidden=true; board.inert=false; board.closest('.desk').inert=false; still();
  }
  function fresh() {
    clear(); Computer.reset(); Computer.forget(); game.deal(random());
  }
  const onward=()=>{ if (day) location.assign(location.pathname); else fresh(); };
   
  function finish(title,line,won,body) {
    $('endh').textContent=title; $('endb').innerHTML=body;
    $('endgo').textContent=T.again; $('endgo').onclick=onward;
    if (day) Soli.finish(cfg.game,day);
    CardReview.show(T,line,won);
     
    still(); game.render();
  }
   
 
  function open(g) {
    game=g;
    people=CardReview.seats(cfg,g.seats,()=>{ if (frame) g.render(); });
    Soli.store.register(key,g.valid);
    $('opt').value=String(level);
    $('opt').onchange=e=>write(base+'-level',level=Number(e.target.value));
    $('rules').onclick=()=>{
      panel.innerHTML=PackControls.rules(cfg.options,rules,T);
      if (day) for (const e of panel.querySelectorAll('[data-o]')) e.disabled=true;
      if (day || !cfg.options.length) panel.querySelector('.note').remove();
      panel.showModal();
    };
    let changed=false;
    panel.onchange=({target:e})=>{
      if (!e.dataset.o) return;
      rules[e.dataset.o]=Number(e.value); changed=true;
      write(base+'-rules',rules);
    };
    panel.onclick=e=>{ if (e.target===panel || e.target.closest('.done')) panel.close(); };
     
    panel.addEventListener('close',()=>{ if (changed && !game.begun()) fresh(); changed=false; });
    const paint=()=>{ for (const k in look) root.dataset[k]=look[k]; };
    paint(); view.dress();
    sty.innerHTML=PackControls.swatches(T);
    sty.onclick=e=>{
      const b=e.target.closest('[data-k]');
      if (!b) { if (e.target===sty) sty.close(); return; }
      look[b.dataset.k]=b.dataset.v; write('solicards-look',look); paint(); g.render();
    };
    $('style').onclick=()=>sty.showModal();
    $('new').onclick=()=>CardReview.confirmNew(T,g.begun() && !g.over(),fresh);
    $('hint').onclick=()=>g.hint();
    if (g.go) Computer.undo(g.look,was=>{ clear(); g.go(was); });
    board.addEventListener('keydown',e=>{
      if (e.key!=='Enter' && e.key!==' ' || !e.target.matches('.card[tabindex]')) return;
      e.preventDefault(); e.target.click();
    });
    addEventListener('resize',()=>{ still(); g.render(); });
    still();
    const old=read(key,null);
    if (old && old.day===day) g.take(old); else g.deal(random());
    Soli.round?.(g.begun());
    if ($('day')) CardReview.deal(T,base,day,g.begun());
     
    document.fonts?.ready.then(()=>{ still(); g.render(); });
  }
  return {cfg,T,board,view,rules,day,quiet,read,write,say,label,inside,esc,lay,still,room,save,clear,fresh,finish,open,papers,
    get level() { return level; }, get names() { return people.names; }};
})();

 
 
(() => {
  const {T,board,view,say,esc,lay,room,save,finish}=Parlour, $=id=>document.getElementById(id), R=Nertz, Q=view.pack.ratio;
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), names=()=>Parlour.names;
  let S, timer, planned, running=false, tip='', note='', quiet;

  board.classList.add('nertz');
  const spot=(kind,text='')=>'<div class="slot '+kind+'"'+(text ? ' aria-hidden="true" data-suit="'+text+'"' : '')+'></div>';
  board.insertAdjacentHTML('beforeend',Array.from({length:8},(_,i)=>spot('shared',view.symbols[i>>1])).join('')+spot('column').repeat(8)+
    '<div class="slot slot--stock over"></div><div class="tag"><span></span><span class="now"></span></div><div class="tag"><span></span><span class="now"></span></div>'+
    '<div class="line"><span class="word" data-spoken></span></div><button class="act may stuckIt" type="button"></button>');
  const shared=board.querySelectorAll('.shared'), columns=board.querySelectorAll('.column'), over=board.querySelector('.over'), tags=board.querySelectorAll('.tag'),
    line=board.querySelector('.line'), word=line.firstChild, stuck=board.querySelector('.stuckIt');
  Soli.watchStatus(board);

   
   
  function plan() {
    const W=board.clientWidth, flat=Soli.sideways(), wide=!flat && W>=860, H=room(flat ? 250 : wide ? 540 : 410,flat ? 336 : 780), P={W,H,mine:{},his:{}};
    const row=(from,n,w,gap)=>Array.from({length:n},(_,i)=>from+i*(w+gap));
    let o, theirs, foot;
    if (flat) {
      const c=clamp(H*.19,44,66), s=c*.86, left=s*1.72+(W<760 ? 7 : 20), x=row(left,5,c,W<760 ? 2 : 6), right=left+5*c+40, space=W-right-4, a=Math.min((space-18)/4,(H-128)/2/Q);
      o=clamp(H*.08,23,30); foot=4+14+o*Q; theirs=right+space-7*o-(W<760 ? 12 : 24);
      Object.assign(P.mine,{w:c,reserve:[x[0],4],work:x.slice(1),top:4,low:H-4,s,stock:[4,4],waste:[4,s*Q+14]});
      P.a=a; P.middle=Array.from({length:8},(_,k)=>[right+(space-4*a-18)/2+(k>>1)*(a+6),foot+10+k%2*(a*Q+6)]);
      P.line=[right,H-34,space,32]; P.stuck=[4,H-52,s*1.72+4]; P.tag=[right,W<760 ? foot+2*a*Q+44 : foot-o*Q/2]; P.count=[x[0]+c/2,4+c*Q+20];
    } else if (wide) {
      const c=Math.min(H*.15,W*.088), s=c*.92, a=Math.min((W-90)/8,H*.112), all=5*c+88+s*2.72+14, left=(W-all)/2, x=row(left+c+26,4,c,12), end=x[3]+c+26;
      o=clamp(H*.075,36,58); foot=26+o*Q; theirs=(W-7*o-24)/2+60;
      const mid=foot+12, talk=mid+a*Q+6, top=talk+36;
      Object.assign(P.mine,{w:c,reserve:[left,top],work:x,top,low:H-6,s,waste:[end,top],stock:[end+s*1.72+14,top]});
      P.a=a; P.middle=row((W-8*a-70)/2,8,a,10).map(q=>[q,mid]); P.line=[W*.1,talk,W*.8,32]; P.stuck=[end,top+s*Q+18,s*2.72+14]; P.tag=[theirs-16,foot-o*Q/2]; P.count=[left+c/2,top+c*Q+22];
    } else {
      const c=Math.min((W-32)/5,H*.145), s=Math.min(c,H*.115), a=Math.min((W-50)/8,H*.085), left=(W-5*c-24)/2, x=row(left,5,c,6);
      o=clamp(H*.06,26,46); foot=22+o*Q; theirs=Math.min(W-4-7*o-24,(W-7*o-24)/2+70);
      const mid=foot+8, talk=mid+a*Q+2, top=talk+28, low=H-s*Q-3, end=left+s*2.72+24;
      Object.assign(P.mine,{w:c,reserve:[x[0],top],work:x.slice(1),top,low:low-8,s,stock:[left,low],waste:[left+s+10,low]});
      P.a=a; P.middle=row((W-8*a-42)/2,8,a,6).map(q=>[q,mid]); P.line=[4,talk,W-8,26]; P.stuck=[end,low+(s*Q-50)/2,left+5*c+24-end]; P.tag=[theirs-12,foot-o*Q/2]; P.count=[x[0]+c/2,top+c*Q+22];
    }
     
    const x=row(theirs,7,o,flat && W<760 ? 2 : 4);
    Object.assign(P.his,{w:o,reserve:[x[0],foot-o*Q],work:x.slice(1,5),top:foot-o*Q,s:o,waste:[x[5],foot-o*Q],stock:[x[6],foot-o*Q]});
    return P;
  }

  const me=()=>S.players[0];
  function message() {
    if (S.result) return '';
    if (!running) return S.acted ? T.goOn : T.both;
    if (me().wait) return say(T.waiting,names()[1]);
    if (note) return note;
    return S.last?.why==='shift' ? T.shift : S.players[1].wait ? say(T.stuck,names()[1]) : '';
  }

  function render() {
    const P=plan(), at=new Map(), who=names(), live=!S.result;
    board.style.height=P.H+'px'; board.style.setProperty('--cw',P.mine.w+'px');
    view.layout(P.mine.w,true);
    const small=w=>w<50;
     
    const heap=(cards,[x,y],w,home,z,more)=>{
      const n=cards.length, from=Math.max(0,n-4);
      for (let i=from;i<n;i++) at.set(cards[i],{x:x+(i-from)*.9,y:y-(i-from)*.9,w,z:z+i-from,home,...(i===n-1 ? more?.(cards[i]) : {})});
    };
    for (const p of [1,0]) {
      const a=S.players[p], L=p ? P.his : P.mine, w=L.w, tiny=small(w), mark=p ? ['blue'] : [], z=p ? 10 : 200;
      const mine=c=>!p && live, tap=(c,name)=>({press:mine(c),marks:[...mark,mine(c) && 'mine',tip===c && 'sel'],...(name && {name})});
      heap(a.reserve,L.reserve,w,'reserve'+p,z,c=>({up:true,little:tiny,...tap(c)}));
      a.reserve.slice(-4,-1).forEach(c=>{ at.get(c).marks=mark; });
      a.work.forEach((h,i)=>{
        const high=w*Q, step=p ? Math.min(4,18/Math.max(1,h.length-1)) : Math.min(w*.36,(P.mine.low-L.top-high)/Math.max(1,h.length-1));
        h.forEach((c,j)=>at.set(c,{x:L.work[i],y:p ? L.top-(h.length-1-j)*step : L.top+j*step,w,z:z+20+j,home:'work'+p+i,group:'work'+p+i,up:true,little:tiny,...tap(c)}));
      });
      const deck=a.stock, [sx,sy]=L.stock;
      heap(deck,[sx,sy],L.s,'stock'+p,z+60,c=>tap(c,T.drawThree)); deck.slice(-4,-1).forEach(c=>{ at.get(c).marks=mark; });
      if (deck.length) at.get(deck.at(-1)).marks.push(!p && tip==='draw' && 'sel');
       
      const open=a.waste.slice(-3), more=a.waste.slice(-4,-3), [x,y]=L.waste;
      const plain=!!p && small(L.s);
      more.forEach(c=>at.set(c,{x,y,w:L.s,z:z+79,home:'waste'+p,up:true,little:plain}));
      open.forEach((c,i)=>at.set(c,{x:x+(p ? 0 : i*L.s*.36),y,w:L.s,z:z+80+i,home:'waste'+p,group:p ? c : 'waste',up:true,little:plain,...(i===open.length-1 ? tap(c) : {marks:mark})}));
    }
    const last=S.last;
    S.middle.forEach((pile,k)=>{
      pile.slice(-3).forEach((c,i,a)=>{
        const top=i===a.length-1;
        at.set(c,{x:P.middle[k][0],y:P.middle[k][1],w:P.a,z:120+i,home:'middle'+k,up:true,little:small(P.a),
          marks:[top && live && last?.why==='build' && last.p===1 && last.to===k && 'drawn',top && !live && 'closing']});
      });
    });
    lay(at);
    const place=(e,[x,y],w)=>{ e.style.cssText='--cw:'+w+'px;--ch:'+(w*Q).toFixed(1)+'px;transform:translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px)'; };
    shared.forEach((e,k)=>place(e,P.middle[k],P.a));
    columns.forEach((e,i)=>{ const L=i<4 ? P.mine : P.his; place(e,[L.work[i%4],L.top],L.w); });
    place(over,P.mine.stock,P.mine.s);
    const again=live && !me().stock.length && me().waste.length>0;
    over.classList.toggle('spent',!again); over.classList.toggle('sel',again && tip==='draw');
    if (again) { over.tabIndex=0; over.setAttribute('role','button'); over.setAttribute('aria-label',T.recycle); }
    else { over.removeAttribute('tabindex'); over.removeAttribute('role'); over.removeAttribute('aria-label'); }

    const [hisTag,myTag]=[tags[0],tags[1]];
    hisTag.children[0].textContent=who[1]; hisTag.children[1].textContent=T.reserve+' '+S.players[1].reserve.length;
    myTag.children[0].textContent=T.reserve; myTag.children[1].textContent=me().reserve.length;
    const flat=Soli.sideways();
    hisTag.style.cssText='left:'+P.tag[0]+'px;top:'+P.tag[1]+'px;transform:translate('+(flat ? 0 : '-100%')+',-50%);justify-items:'+(flat ? 'start' : 'end');
    myTag.style.cssText='left:'+P.count[0]+'px;top:'+P.count[1]+'px;transform:translate(-50%,-50%)';
    hisTag.classList.toggle('on',S.result?.winner===1); myTag.classList.toggle('on',S.result?.winner===0);
    line.style.cssText='left:'+P.line[0]+'px;top:'+P.line[1]+'px;width:'+P.line[2]+'px;height:'+P.line[3]+'px';
    word.textContent=message();
    stuck.style.cssText='left:'+P.stuck[0]+'px;top:'+P.stuck[1]+'px;width:'+P.stuck[2]+'px;height:50px';
    stuck.textContent=me().wait ? T.resume : T.wait; stuck.hidden=!live; stuck.classList.toggle('sel',tip==='wait');
    board.dataset.turn=live ? 'me' : 'end';
    $('hint').disabled=!live || me().wait;  
  }

   
   
  const paused=()=>document.hidden || board.inert || !!document.querySelector('dialog[open]');
  function think() {
    clearInterval(timer); timer=0;
    if (S.result || !running) return;
    planned=R.choose(R.view(S,1),Parlour.level);
    if (!planned) return;  
    const {move,delay}=planned;
    let from=performance.now();
    timer=setInterval(()=>{
      const now=performance.now();
      if (paused()) from=now;
      if (now-from<delay*Math.max(1,Computer.delay(1))) return;  
      clearInterval(timer); timer=0;
      R.play(S,1,move); changed();
      think();
    },50);
  }
  function changed() {
    if (S.result || tip!=='draw' && tip!=='wait' && tip!=='' && !R.legal(R.view(S,0)).some(m=>m.c===tip)) tip='';
    save({S});
    render();
    if (S.result) { clearInterval(timer); timer=0; running=false; setTimeout(result,S.told ? 0 : 1300); }
  }
  function remark(text) {
    clearTimeout(quiet); note=text;
    if (text) quiet=setTimeout(()=>{ note=''; if (S && !S.result) render(); },2400);
  }
  function play(move) {
    if (S.result) return;
    tip=''; remark('');
    if (me().wait && move.from!=='resume') R.play(S,0,{from:'resume'});
    if (!R.play(S,0,move)) return render();
    if (!S.acted) { S.acted=true; Soli.played(); }
    running=true;
    changed();
    if (!timer || !R.can(R.view(S,1),planned.move)) think();  
  }
   
  function best(c) {
    const v={...R.view(S,0),wait:false}, moves=R.legal(v).filter(m=>m.c===c);
    return moves.find(m=>m.pile!==undefined) || moves.find(m=>m.to!==undefined && v.work[m.to].length) ||
      moves.find(m=>m.to!==undefined && (typeof m.from!=='number' || m.n<v.work[m.from].length));
  }
  function tap(c) {
    const move=best(c);
    if (move) return play(move);
    tip=''; remark(T.noPlace); render();
  }
  board.addEventListener('click',e=>{
    if (S.result) return;
    const card=e.target.closest('.card.mine');
    if (card) card.dataset.c ? tap(Number(card.dataset.c)) : play({from:'draw'});
    else if (e.target===over && !over.classList.contains('spent')) play({from:'draw'});
  });
  over.addEventListener('keydown',e=>{ if (e.key==='Enter' || e.key===' ') { e.preventDefault(); over.click(); } });
  stuck.onclick=()=>play({from:me().wait ? 'resume' : 'wait'});

  function result() {
    if (!S.result) return;
    const {winner,why,points}=S.result, who=names(), draw=winner<0, gap=Math.abs(points[0]-points[1]), out=S.players.findIndex(a=>!a.reserve.length);
    if (!S.told) { S.told=true; save({S}); }
    const how=why==='empty' ? say(T.empty,who[out]) : why==='blocked' ? T.blocked : T.limit;
    const text=how+' '+(draw ? T.equal : gap===1 ? say(T.lead,who[winner]) : say(T.margin,who[winner],gap));
    finish(draw ? T.draw : winner ? T.lost : T.won,text,winner===0,'<p>'+esc(T.count)+'</p><table><thead><tr><th></th><th>'+T.built+'</th><th>'+T.reserve+'</th><th>'+T.total+'</th></tr></thead><tbody>'+
      [0,1].map(p=>{ const left=2*S.players[p].reserve.length; return '<tr><th>'+esc(who[p])+'</th><td>'+(points[p]+left)+'</td><td>'+(left ? '−'+left : 0)+'</td><td>'+String(points[p]).replace('-','−')+'</td></tr>'; }).join('')+'</tbody></table>');
  }

  function begin(state) {
    clearInterval(timer); timer=0; running=false; tip=''; remark('');
    S=state; changed();
  }
  Parlour.open({
    seats:2, packs:2, render,
    begun:()=>!!S.acted, over:()=>!!S.result,
    valid(x) {
      const s=x?.S, all=s?.players?.length===2 && s.middle?.length===8 && [...s.middle.flat(),...s.players.flatMap(a=>[...a.stock,...a.waste,...a.reserve,...a.work.flat()])];
      return !!all && all.length===104 && new Set(all).size===104;
    },
    take(x) { begin(x.S); },
    deal(random) { begin({...R.start({},random),acted:false,told:false}); },
    hint() {
      if (S.result || me().wait) return;
      const m=R.choose(R.view(S,0),3).move;
      tip=m.c ?? m.from;
      render();
      const e=tip==='wait' ? stuck : tip==='draw' ? me().stock.length ? Parlour.papers.get(me().stock.at(-1)) : over : Parlour.papers.get(tip);
      Soli.hintFocus(e);
    },
  });
})();
