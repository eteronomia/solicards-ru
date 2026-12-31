 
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
 
var Oca=(()=>{
  const geese=Object.freeze([5,9,14,18,23,27,32,36,41,45,50,54,59]);
  const special=Object.freeze({
    0:'departure',6:'bridge',19:'inn',31:'well',42:'maze',52:'prison',58:'skeleton',63:'finish',
    ...Object.fromEntries(geese.map(n=>[n,'goose']))
  });
  const cells=[];
  for(let a=0;a<4;a++) {
    const b=7-a;
    for(let x=b;x>a;x--) cells.push([x,b]);
    for(let y=b;y>a;y--) cells.push([a,y]);
    for(let x=a;x<b;x++) cells.push([x,a]);
    for(let y=a;y<b;y++) cells.push([b,y]);
  }
  const cell=n=>cells[n].slice();
  function draw(random,size) {
    const r=random();
    if(!Number.isFinite(r)||r<0||r>=1) throw RangeError('draw');
    return Math.floor(r*size);
  }
  function start({players=2,friends=false,preset}={},random=Math.random) {
    if(![2,3,4].includes(players)||typeof friends!=='boolean') throw RangeError('table');
    if(preset!==undefined&&!['nl','fr','es'].includes(preset)) throw RangeError('preset');
    const first=draw(random,players);
    return {...(preset?{preset}:{}),players,friends,first,p:first,b:Array(players).fill(0),wait:Array(players).fill(0),
      held:[],trails:Array.from({length:players},()=>[]),turns:0,last:null,over:false};
  }
  const automatic=s=>!s.over&&!s.friends&&s.p!==0;

   
  function route(from,a,b,preset,opening=from===0) {
    const single=preset==='es', dice=single?[a]:[a,b];
    if(!Number.isInteger(from)||from<0||from>=63||!dice.every(d=>Number.isInteger(d)&&d>=1&&d<=6))
      throw RangeError('move');
    const total=single?a:a+b, walk=[], trail=[from], seen=new Set();
    let to=from, dir=1;
    for(;;) {
      for(let i=0;i<total;i++) {
        if(to===63) dir=-1;
        to+=dir;
        walk.push(to);
        if(to===0) break;
      }
      trail.push(to);
      const key=dir*to;
      if(seen.has(key)) break;
      seen.add(key);
      const kind=special[to];
      if(preset && (kind==='bridge'||single&&to===12)) {
        to=to===6?12:6;
        trail.push(to);
        break;
      }
      if(kind==='goose' && single) {
         
        const target=geese[geese.indexOf(to)+1];
        if(target) { to=target; trail.push(to); }
        break;
      }
      if(preset && opening && trail.length===2 && from===0 && total===9) {
        to=Math.min(a,b)===3?26:53;
        trail.push(to);
        break;
      }
      if(kind==='goose'||kind==='bridge') continue;
      if(kind==='maze'||kind==='skeleton') {
        if(kind==='maze') to=!preset?39:preset==='fr'?30:37;
        else to=preset?0:1;
        trail.push(to);
      }
      break;
    }
    return {from,dice,total,walk,trail,to};
  }

   
  function course({walk,trail,to,total}) {
    const points=trail.slice(), turn=walk.indexOf(63);
    if(turn!==-1&&to!==63) points.splice(1+Math.floor(turn/total),0,63);
    return points;
  }

   
  function move(s,a,b) {
    if(s.over) return s;
    const {p,players}=s;
    if(s.wait[p]||s.held.includes(p)) throw RangeError('turn');
    const last={p,...route(s.b[p],a,b,s.preset,!s.trails[p].length),freed:null,rescue:null,skipped:[]};
    const next={...s,b:s.b.slice(),wait:s.wait.slice(),held:s.held.slice(),trails:s.trails.slice(),
      turns:s.turns+1,last,over:last.to===63};
    next.b[p]=last.to;
    next.trails[p]=course(last);
    if(next.over) return next;
    if(s.preset==='es') {
      const landed=last.walk.at(-1);
      last.again=special[landed]==='goose'||landed===6||landed===12;
      if(last.again) return next;
    }
    if(last.to===19) next.wait[p]=s.preset?1:3;
    if(last.to===31||last.to===52) {
      const i=next.held.findIndex(j=>next.b[j]===last.to);
      if(i!==-1) last.freed=next.held.splice(i,1)[0];
      next.held.push(p);
      if(next.held.length===players) last.rescue=next.held.shift();
    }
     
    for(;;) {
      const j=next.p=(next.p+1)%players;
      if(next.held.includes(j)) last.skipped.push({p:j,at:next.b[j]});
      else if(next.wait[j]) last.skipped.push({p:j,at:19,left:--next.wait[j]});
      else return next;
    }
  }
   
  function roll(s,random=Math.random) {
    return s.over?s:move(s,1+draw(random,6),s.preset==='es'?undefined:1+draw(random,6));
  }
  return {start,roll,move,route,course,automatic,cell,geese,special};
})();
if(typeof module!=='undefined') module.exports=Oca;
function ocaBoard(G,T,preset) {
  const special=n=>preset==='es'&&n===12?'bridge':G.special[n];
  const tiles=Array.from({length:64},(_,i)=>G.cell(i));
  const symbols={bridge:3,inn:4,well:5,maze:6,prison:7,skeleton:8,finish:2,departure:2};
  function picture(n) {
    const kind=special(n);
    if (!kind) return '';
    const k=kind==='goose' ? G.geese.indexOf(n)%2 : symbols[kind];
    return '<i aria-hidden="true" class="oca-art" style="background-position:'+k%3*50+'% '+Math.floor(k/3)*50+'%"></i>';
  }
  function title(n) {
    const type=special(n);
    if (!n) return T.departure;
    return type ? n+' · '+T[type] : T.square.replace('{}',n);
  }
  function field() {
     
    const beside=(n,x,y)=>[tiles[n-1],tiles[n+1]].some(a=>a && a[0]===x && a[1]===y);
    return '<div class="oca-field">'+tiles.map(([x,y],n)=>{
      const type=special(n);
      const classes=['oca-cell',type?'oc-'+type:'',x&&!beside(n,x-1,y)?'oc-left':'',y&&!beside(n,x,y-1)?'oc-top':''];
      return '<span class="'+classes.filter(Boolean).join(' ')+'" data-n="'+n+'" style="grid-area:'+(y+1)+'/'+(x+1)+'" role="img" aria-label="'+title(n)+'">'+
        '<b>'+(n||'0')+'</b>'+(n?picture(n):'')+'</span>';
    }).join('')+'</div>';
  }
  return {field,title,picture};
}
if(typeof module!=='undefined') module.exports=ocaBoard;
(()=>{
  const $=id=>document.getElementById(id), cfg=JSON.parse($('cfg').textContent), T=cfg.t;
  const board=$('board'), panel=$('rulesBox'), sty=$('sty');
  const local=new URLSearchParams(location.search).get('friend')==='local';
  const key='solicards-oca-'+Soli.edition+(local?'-two':'');
  function read(k) { try { return JSON.parse(Soli.store.getItem(k)); } catch { return null; } }
  function write(k,v) { try { Soli.store.setItem(k,JSON.stringify(v)); } catch {} }
  const house=T.house;
  if(house) cfg.options.push({id:'preset',values:['nl','fr','es'],label:house.label,names:house.names});
  let S=house?Oca.start({friends:true,preset:house.preset}):read(key) || Oca.start({friends:local});
  let timer, motion, art=ocaBoard(Oca,T,S.preset);
  const single=()=>S.preset==='es';
  const save=()=>{ if(!house) write(key,S); };
  save();
  const look={table:'green',...read('solicards-look')};
  const dress=()=>{document.documentElement.dataset.table=look.table;};
  const refresh=()=>{paint(); if(S.over&&!motion) finish();};
  const seats=house?EndShow.seats({names:[],playerNames:T.playerNames},null,()=>[],()=>{},refresh,()=>T.colors)
    :EndShow.boardSeats(T,()=>T.colors,refresh);
  const label=i=>seats.name(i,S.friends?T.colors[i]:i?T.cpu+(S.players>2?' '+i:''):T.you);
  const capital=s=>s[0].toUpperCase()+s.slice(1);
  const route=trail=>trail.join(' → ');
  const colors=['#c82730','#1850ac','#ffbf1b','#137543'];
  const shapes=['<circle r="16"/>','<path d="M0 -21 20 15H-20Z"/>','<path d="M0 -22 22 0 0 22 -22 0Z"/>','<rect x="-15" y="-15" width="30" height="30"/>'];
  function mark(i,decisive=false) {
    return '<svg class="oca-mark'+(decisive?' decisive':'')+'" viewBox="-50 -50 100 100" aria-hidden="true"><circle r="46" fill="'+colors[i]+'" stroke="#2f2117" stroke-width="6"/><circle r="38" fill="none" stroke="#fff9e6" stroke-width="4"/><g fill="'+(i===2?'#402806':'#fff9e6')+'">'+shapes[i]+'</g></svg>';
  }
  board.closest('main').classList.add('oca-page');
  board.innerHTML=art.field()+'<div class="players"></div><div class="turn"><div class="oc-detail" role="status"></div><button type="button" id="roll"></button></div>';
  let cells=board.querySelectorAll('.oca-cell');
  const players=board.querySelector('.players');
  const roll=$('roll'), detail=board.querySelector('.oc-detail');
  const replay=$('last-move'), stillReplay=replay.onclick;
  replay.title=replay.textContent;
  roll.before(replay);
  let previous;
  const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  replay.onclick=()=>{
    if(!previous||motion||paused()) return;
    if(reduced()) return stillReplay();
    animate(previous);
  };

  function pieces(positions,last) {
    for(const cell of board.querySelectorAll('.oc-occupied')) {
      cell.classList.remove('oc-occupied','oc-last');
      cell.lastElementChild.remove();
    }
    for(const n of new Set(positions)) {
      const group=positions.flatMap((m,i)=>m===n?[i]:[]), cell=cells[n];
      cell.classList.add('oc-occupied');
      if(last!=null && positions[last]===n) cell.classList.add('oc-last');
      const box=document.createElement('span');
      box.className='oca-pieces';
      box.style.setProperty('--oc-count',group.length);
      box.innerHTML=group.map(i=>mark(i,!motion&&S.over&&S.p===i)).join('');
      cell.append(box);
    }
  }
  function dice(m) {
    const faces=['','5','19','159','1379','13579','134679'];
    const die=d=>'<span class="oc-die">'+[...faces[d]].map(x=>'<i style="grid-area:'+Math.ceil(x/3)+'/'+((x-1)%3+1)+'"></i>').join('')+'</span>';
    return '<span class="oc-dice" aria-hidden="true">'+m.dice.map(die).join('')+(single()?'':' = '+m.total)+'</span>';
  }
  function event(s,i) {
    const m=s.last;
    if(!m) return '';
    if(i===m.freed) return T.freed;
    if(i===m.rescue) return T.rescue;
    if(s.held.includes(i)) return T.held;
    const skipped=m.skipped.filter(v=>v.p===i).length;
    if(skipped && !s.wait[i]) return skipped>1?T.skipped+' × '+skipped:T.skipped;
    return s.wait[i]?T.wait[s.wait[i]]:'';
  }
  function position(n,reason) {
    const image=art.picture(n);
    detail.innerHTML='<span class="oc-close" aria-hidden="true">'+(image||n)+'</span><div><strong></strong><small></small></div>';
    detail.querySelector('strong').textContent=art.title(n);
    detail.querySelector('small').textContent=reason;
  }
  function paint() {
    const s=motion?.before||S, p=s.p, m=S.last, auto=Oca.automatic(s);
    pieces(s.b,m?.p);
    players.innerHTML=s.b.map((n,i)=>{
      const trail=s.trails[i], note=event(s,i);
      return '<span class="'+(p===i?'on':'')+'">'+mark(i)+'<strong></strong><b>'+n+'</b>'+
        (trail.length?'<small aria-label="'+T.trail+'">'+route(trail)+'</small>':'')+
        (note?'<small class="oc-event">'+note+'</small>':'')+'</span>';
    }).join('');
    for(let i=0;i<s.players;i++) players.children[i].querySelector('strong').textContent=capital(label(i));
    const turn=!p&&!S.friends?T.myTurn:T.toMove.replace('{}',label(p));
    const message=motion?T.rolling:S.over?winner():m?turn:turn+'\n'+T.goal;
    position(motion?m.from:m?.to||0,message);
    const action=motion?T.skip:S.over?T.finish:auto?T.auto:m?.again?T.rollAgain:single()?T.rollOne:T.roll;
    roll.innerHTML=(m?dice(m):'')+'<span>'+action+'</span>';
    roll.setAttribute('aria-label',action+(!m?'':single()?' · '+T.die+' '+m.total:' · '+T.dice+' '+m.dice.join(' + ')+' · '+T.sumLabel+' '+m.total));
    roll.disabled=!motion&&(auto||S.over);
    board.dataset.turn=motion?'moving':S.over?'over':auto?'auto':'me';
  }
  const winner=()=>!S.friends&&!S.p?T.won:T.winner.replace('{}',label(S.p));
  function finish() {
    $('end').querySelector('.fan').innerHTML=mark(S.p);
    $('endh').textContent=winner();
    const why=(single()?T.die+' ':S.last.dice.join(' + ')+' = ')+S.last.total+' · '+route(S.trails[S.p]);
    $('endb').textContent=why;
    $('endgo').textContent=T.again;
    EndShow.review(T,winner()+' · '+why,{won:!S.friends&&!S.p,alone:true});
  }
  const paused=()=>document.hidden||!!document.querySelector('dialog[open]');
  function schedule() {
    clearTimeout(timer);
    if(paused()) return;
    if(motion) timer=setTimeout(walk,Computer.delay(145));
    else if(!S.over && Oca.automatic(S)) timer=Computer.schedule(play,1250);
  }
  function ready() {
    clearTimeout(timer);
    motion=null;
    paint();
    if(S.over) finish();
    else schedule();
  }
  function walk() {
    if(!motion||paused()) return;
    const m=S.last, i=motion.index++;
    if(i===m.walk.length) return ready();
    const n=m.walk[i], hit=(i+1)%m.total===0||i+1===m.walk.length;
    motion.b[m.p]=n;
    pieces(motion.b,m.p);
    if(n===63 && i+1<m.walk.length) motion.back=true;
    const again=i+1<m.walk.length;
    const jump=!again && n!==m.to;
    const explain=jump || (again && (hit || n===63));
    if(hit || n===63) {
      const row=players.children[m.p];
      row.querySelector('b').textContent=n;
      row.querySelectorAll('small').forEach(el=>el.remove());
      motion.trail.push(n);
      const path=document.createElement('small');
      path.textContent=route(motion.trail);
      row.append(path);
       
      const target=S.trails[m.p][motion.trail.length];
      const message=jump && m.to>n ? T.jump+' '+target
        : jump || (again && motion.back) ? T.backwards.replace('{}',target)
        : again ? T.repeat.replace('{}',m.total) : T.rolling;
      position(n,message);
    }
    timer=setTimeout(walk,Computer.delay(explain?1150:hit?470:84));
  }
  function play() {
    if(motion || S.over || paused()) return;
    const before=S;
    S=Oca.roll(before);
    save();
    previous=Oca.automatic(before)?before:null;
    if(reduced()) return ready();
    animate(before);
  }
   
  function animate(before) {
    motion={before,index:0,b:before.b.slice(),back:false,trail:[S.last.from]};
    paint();
    schedule();
  }
  roll.onclick=()=>{
    if(motion) return ready();
    if(Oca.automatic(S)||S.over||paused()) return;
    if(!house||!S.friends) Soli.played();
    play();
  };
  function fresh(options=S) {
    clearTimeout(timer);
    EndShow.reset();
    Computer.reset();
    previous=null;
    const change=options.preset!==S.preset;
    S=Oca.start(options);
    if(change) {
      art=ocaBoard(Oca,T,S.preset);
      board.querySelector('.oca-field').outerHTML=art.field();
      cells=board.querySelectorAll('.oca-cell');
    }
    save();
    ready();
  }
  const ask=next=>S.last&&!S.over?Soli.confirmNew(T,next):next();
  $('new').onclick=()=>ask(()=>fresh());
  $('endgo').onclick=()=>{ $('end').hidden=true; board.closest('.desk').inert=false; fresh(); };
  $('rules').onclick=()=>{
    panel.innerHTML='<h2>'+T.rules+'</h2>'+cfg.options.map(o=>'<label class="opt"><span>'+o.label+'</span><select data-o="'+o.id+'">'+o.values.map((v,i)=>
      '<option value="'+i+'"'+(S[o.id]===v?' selected':'')+'>'+o.names[i]+'</option>').join('')+'</select></label>').join('')+'<button class="done">'+T.start+'</button>';
    seats.edit(panel);
    panel.showModal();
  };
  panel.onclick=e=>{
    if(e.target===panel) panel.close();
    if(e.target.closest('.done')) ask(()=>{
      const options={};
      for(const o of cfg.options) options[o.id]=o.values[panel.querySelector('[data-o="'+o.id+'"]').value];
      panel.close();
      fresh(options);
    });
  };
  sty.innerHTML='<div data-row="table">'+['green','blue','wine','night'].map(v=>'<button class="sw sw-table" data-v="'+v+'" aria-label="'+T.styles[v]+'"></button>').join('')+'</div>';
  sty.onclick=({target:b})=>{ if(b===sty) sty.close(); if(b.dataset.v) { look.table=b.dataset.v; dress(); if(!house) write('solicards-look',look); } };
  $('style').onclick=()=>sty.showModal();
  new MutationObserver(schedule).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
  document.addEventListener('visibilitychange',schedule);
   
  function examples() {
    const routes=document.querySelectorAll('.rule-scene .oca-route');
    if(!routes.length) return;
    const throws=single()?[[[0],3],[[3],2],[[2],4],[[40,56],2],[[60],5],[[62],5]]:
      [[[0],3,4],[[1],2,2],[[0],4,5],[[35,51],2,5],[[60],2,3],[[60],1,6]];
    const faces=new Map(Array.from(document.querySelectorAll('.rule-scene .die'),die=>[die.childElementCount,die]));
    routes.forEach((line,i)=>{
      if(!throws[i]) return;
      const [starts,a,b]=throws[i];
      if(single() && faces.has(a)) {
        const dice=line.previousElementSibling;
        dice.replaceChildren(faces.get(a).cloneNode(true));
        dice.setAttribute('aria-label',a);
      }
      line.replaceChildren();
      for(const from of starts) {
        const m=Oca.route(from,a,b,S.preset,from===0);
        const path=document.createElement('span');
        path.dir='ltr';
        path.textContent=(i===4?[from,...m.walk]:Oca.course(m)).map(n=>n||T.departure).join(' → ');
        if(line.childElementCount) line.append(document.createElement('br'));
        line.append(path);
      }
    });
  }
  if(house) examples();
  if($('oca-print')) {
    const paper=$('oca-paper');
    document.body.append(paper);
    paper.querySelector('h2').insertAdjacentHTML('afterend',art.field());
    for(const row of paper.querySelectorAll('p[data-icon]')) row.insertAdjacentHTML('afterbegin',art.picture(+row.dataset.icon));
    $('oca-print').onclick=()=>window.print();
  }
  dress();
  ready();
})();
