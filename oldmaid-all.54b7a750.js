 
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
 
 
 
var OldMaid = (() => {
  const JOKER=52, range=n => Array.from({length:n},(_,i) => i);
  const rank=c => c===JOKER ? 13 : c%13, red=c => c!==JOKER && Math.floor(c/13)%2===1;
   
   
  const OUT=[[37],[36],[10],[],[25,38,51]];
   
  function rules({players=4,odd=0,pairs=0,pack=52,dir=1,side=-1,pictures=0}={}) {
    if (pictures) return {players,pictures,dir,side,key:[players,'pictures',dir,side].join('-')};
    return {players,odd,pairs,pack,dir,side,key:[players,odd,pairs,pack,dir,side].join('-')};
  }
   
  const HOME={en:{dir:1,side:-1},ja:{dir:1,side:-1},de:{dir:1,side:1},fr:{dir:1,side:1},ro:{dir:1,side:1,odd:3},tr:{dir:-1,side:1,odd:4}};
   
  const twin=(r,c) => r.pictures ? Math.floor(c/2) : c===JOKER ? 'joker' : r.pairs ? rank(c)*2+red(c) : rank(c);
  function shuffle(a,random) {
    for (let i=a.length;i>1;) { const j=Math.floor(random()*i--); [a[i],a[j]]=[a[j],a[i]]; }
    return a;
  }
  function deck(r,random) {
    if (r.pictures) return [range(33),[]];
    const all=range(52).filter(c => r.pack!==32 || rank(c)===0 || rank(c)>5);
    const out=r.odd===5 ? [all[Math.floor(random()*all.length)]] : OUT[r.odd];
    return [all.filter(c => !out.includes(c)).concat(r.odd===3 ? JOKER : []),out];
  }
   
  function start(o={},first=0,random=Math.random) {
    const r=rules(o), [cards,out]=deck(r,random), n=r.players, hands=range(n).map(() => []);
     
    shuffle(cards,random).forEach((c,i) => hands[(first+r.dir*i%n+n)%n].push(c));
    return {r,first,hands,out,pile:[],safe:[],up:Array(n).fill(null),wary:Array(n).fill(0),turn:null,from:null,phase:'pairs',last:null,draws:0};
  }
   
  const partners=(S,p,c) => S.hands[p].filter(d => d!==c && twin(S.r,d)===twin(S.r,c));
   
  function pairs(S,p) {
    const open=new Map(), found=[];
    for (const c of S.hands[p]) {
      const k=twin(S.r,c);
      if (open.has(k)) { found.push([open.get(k),c]); open.delete(k); }
      else open.set(k,c);
    }
    return found;
  }
  function lay(S,p,a,b) {
    if (a===b || !S.hands[p].includes(a) || !partners(S,p,a).includes(b)) return false;
    S.hands[p]=S.hands[p].filter(c => c!==a && c!==b);
    S.pile.push([a,b,p]);
    return true;
  }
   
  function next(S,p,dir=S.r.dir) {
    const n=S.hands.length;
    for (let i=1;i<=n;i++) { const q=(p+dir*i+n*i)%n; if (S.hands[q].length) return q; }
  }
  function settle(S) {
    S.hands.forEach((h,p) => { if (!h.length && !S.safe.includes(p)) S.safe.push(p); });
    if (S.hands.filter(h => h.length).length>1) return false;
    S.phase='end'; S.turn=S.from=null; S.loser=S.hands.findIndex(h => h.length);
    return true;
  }
   
  function begin(S) {
    if (S.phase!=='pairs' || S.hands.some((h,p) => pairs(S,p).length)) return false;
    if (settle(S)) return true;
    S.phase='draw';
    S.turn=S.hands[S.first].length ? S.first : next(S,S.first);
    S.from=next(S,S.turn,S.r.side);
    return true;
  }
   
  function draw(S,i,random=Math.random) {
    const p=S.turn, q=S.from, c=S.phase==='draw' ? S.hands[q][i] : undefined;
    if (c===undefined) return false;
    const teased=S.up[q]===c, odd=suspect(S,c);
    S.hands[q].splice(i,1); S.up[q]=null; S.asked=false; S.draws++;
    const partner=S.hands[p].find(d => twin(S.r,d)===twin(S.r,c));
    if (partner===undefined) {
       
      S.hands[p].splice(Math.floor(random()*(S.hands[p].length+1)),0,c);
    } else {
      S.hands[p]=S.hands[p].filter(d => d!==partner);
      S.pile.push([partner,c,p]);
    }
     
    S.wary[p]=teased && odd ? 3 : Math.max(0,S.wary[p]-1);
    S.last={p,q,c,partner:partner??null};
    if (settle(S)) return true;
     
    if (S.r.side!==S.r.dir) { S.from=S.hands[p].length ? p : next(S,p); S.turn=next(S,S.from); }
     
    else { S.turn=S.hands[q].length ? q : next(S,q); S.from=next(S,S.turn); }
    return true;
  }
   
  function suspect(S,c) {
    if (S.r.pictures) return c===32;
    const {odd,pairs}=S.r;
    if (odd===3) return c===JOKER;
    if (odd===5) return false;
    return pairs ? c===[11,10,36,,12][odd] : rank(c)===[11,10,10,,12][odd];
  }
   
  function raise(S,p,c) {
    if (!S.hands[p].includes(c)) return false;
    S.up[p]=S.up[p]===c ? null : c;
    return true;
  }
   
  function tease(S,random=Math.random) {
    const q=S.from, h=S.hands[q];
    if (S.asked) return;
    S.asked=true;
    if (!q || h.length<3 || random()>.3) return;
    const bad=h.find(c => suspect(S,c));
    S.up[q]=bad!==undefined && random()<.5 ? bad : h[Math.floor(random()*h.length)];
  }
   
  function choose(S,random=Math.random) {
    const h=S.hands[S.from], up=h.indexOf(S.up[S.from]);
    if (up>=0 && h.length>1) {
      if (!S.wary[S.turn] && random()<.5) return up;
      const i=Math.floor(random()*(h.length-1));
      return i<up ? i : i+1;
    }
    return Math.floor(random()*h.length);
  }
  return {JOKER,HOME,rank,red,rules,twin,start,partners,pairs,lay,begin,next,draw,suspect,raise,tease,choose};
})();
if (typeof module!=='undefined') module.exports=OldMaid;
 
 
 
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
 
 
(() => {
  const $=id=>document.getElementById(id), cfg=JSON.parse($('cfg').textContent), T=cfg.t, O=OldMaid;
  const board=$('board'), KEY='solicards-oldmaid-'+Soli.edition, lang=document.documentElement.lang;
  const read=(k,d)=>{ try { return JSON.parse(Soli.store.getItem(k))??d; } catch { return d; } };
  const write=(k,v)=>{ try { Soli.store.setItem(k,JSON.stringify(v)); } catch {} };
   
  const {dir,side,...fixed}=O.HOME[lang.slice(0,2)]||O.HOME.en;
  const rules={...fixed,...Object.fromEntries(cfg.options.map(o=>[o.id,o.def])),...read(KEY+'-rules',{})};
  const look={table:'green',back:'red',cards:'classic',...read('solicards-look',{})};
  const quiet=matchMedia('(prefers-reduced-motion: reduce)'), view=deckView(cfg), pack=view.pack;
  const letters=pack.letters||'JQK', NAME=[letters[3]||'A','2','3','4','5','6','7','8','9','10',letters[0],letters[1],letters[2]];
  const say=(text,...values)=>values.reduce((s,v)=>s.replace('{}',()=>v),text);
  const picture=c=>'/img/oldmaid/'+(c===32 && lang.startsWith('ro') ? 33 : c)+'.webp';
  const label=c=>S.r.pictures ? T.animals[c<2 ? c : 1+O.twin(S.r,c)] : c===O.JOKER ? pack.joker||T.joker||'Joker' : view.label(O.rank(c),Math.floor(c/13));
   
  const inside=c=>{ const s=label(c); return lang.startsWith('de') || S.r.pictures && c===32 && lang.startsWith('ro') ? s : s[0].toLocaleLowerCase(lang)+s.slice(1); };

   
  const words=T.cardSeats, model={names:[],playerNames:words.playerNames};
  const positions=n=>n===2 ? [T.you,words.opponent] : n===3 ? [T.you,words.left,words.right] :
    n===4 ? [T.you,words.left,words.top,words.right] : [T.you,words.left,T.topLeft,T.topRight,words.right];
  const editor=EndShow.seats(model,'',()=>[],()=>{},()=>{ editor.apply(S.hands.length); render(); },positions);
  const name=p=>model.names[p];

   
  board.innerHTML='<p id="msg" role="status"></p><button id="more" type="button" hidden></button>';
  const msg=$('msg'), more=$('more'), els=[], tags=[];
   
  $('scoreline')?.remove(); $('last-move')?.remove();
  function dealFaces() {
    const pictures=!!S.r.pictures;
    if (els.length && board.classList.contains('animals')===pictures) return;
    board.classList.remove('ready');
    board.classList.toggle('animals',pictures);
    Soli.back(pictures ? {back:'/img/backs/casino.webp'} : pack);  
    els.splice(0).forEach(e=>e.remove());
    for (let c=0;c<(pictures ? 33 : 53);c++) {
      const e=document.createElement('div'), s=Math.floor(c/13), r=O.rank(c), joker=c===O.JOKER;
      e.dataset.c=c;
      if (pictures) {
        e.className='card';
        const priority=S.hands[0].includes(c) ? 'high' : 'low';
        e.innerHTML='<i class="face"><img alt="" draggable="false" fetchpriority="'+priority+'" src="'+picture(c)+'"></i><i class="back"></i>';
      } else {
        e.className='card'+(joker ? ' joker' : (s%2 ? ' red' : '')+(r>9 ? ' pic' : ''));
        e.innerHTML='<i class="face" style="--s:'+(joker ? 0 : s)+';--r:'+(joker ? 0 : r)+'"><b></b><u></u><em></em></i><i class="back"></i>';
        if (!joker) view.face(e,NAME[r],view.symbols[s]);
      }
      els.push(e); board.append(e);
    }
    requestAnimationFrame(()=>requestAnimationFrame(()=>board.classList.add('ready')));
  }
  for (let p=0;p<5;p++) { const e=document.createElement('span'); e.className='tag'; e.append(document.createElement('span'),document.createElement('b')); tags.push(e); board.append(e); }

   
  let S=read(KEY)?.S, V, run=0, timer, G={}, sel=null, fresh=null, taking=false, whenLaid=null, whenDone=false;
  Soli.round?.(S?.draws || S?.pile?.some(a=>a[2]===0));
  const spot=new Map(), STOP={}, felt=board.closest('.felt'); let frame=0, under=0;
  const valid=s=>s?.r?.key && Array.isArray(s.hands) && Array.isArray(s.safe) && ['pairs','draw','end'].includes(s.phase);
  const save=()=>write(KEY,{S});
  const wait=ms=>{ const mine=run; return new Promise((ok,stop)=>{ timer=setTimeout(()=>mine===run ? ok() : stop(STOP),Computer.delay(quiet.matches ? ms*.8 : ms)); }); };
  const follow=f=>f().catch(e=>{ if (e!==STOP) throw e; });
  const copy=()=>{ V={r:S.r,hands:S.hands.map(h=>h.slice()),pile:S.pile.map(a=>a.slice())}; };
  const tell=text=>{ if (msg.textContent!==text) msg.textContent=text; };

   
  function layout() {
    const n=S.hands.length, W=board.clientWidth, low=Soli.sideways(), wide=W>=700, row=W<900||low;
    const top=board.getBoundingClientRect().top+scrollY;
    const full=Math.round(Math.max(low ? 296 : wide ? 420 : 400,Math.min(wide ? 690 : 640,Soli.height()-top-(wide ? 26 : 20))));
     
    const H=full-(S.phase!=='end' ? 0 : under || (W>=560 ? 60 : 98));
     
    const count=V.hands[0].length, pictures=S.r.pictures;
    const per=low ? 17 : wide ? (W>=1050 ? 13 : 10) : count>10 ? 6 : 5;
     
     
    const rows=Math.max(1,Math.ceil(count/per)), columns=wide ? Math.min(per,count+1) : per;
    const ratio=pictures ? 1.24 : pack.ratio;
    const cw=pictures
      ? Math.floor(Math.min((W-10)/columns-4,low ? 58 : wide ? 108 : 76,(full-(low ? 186 : wide ? 240 : 215))/(ratio*rows)-3))
      : Math.round(low ? Math.min(66,full*.2) : wide ? Math.min(118,full*.2) : Math.min(78,W/5.35,full*.165)*(n===2 ? .92 : 1));
    const ch=Math.round(cw*ratio);
    board.style.height=H+'px';
    board.style.setProperty('--cw',cw+'px'); board.style.setProperty('--ch',ch+'px');
     
    const base=low ? ch+20 : wide ? Math.round(ch*1.24) : Math.round(ch*1.56)+20;
    const sw=row ? Math.min(cw*.62,(W/(n-1)-10)*.46) : cw*.62, seat=sw*ratio;
    const talk=wide ? 34 : 46, high=row ? 30+seat+8 : 44;
    const x=n===2 ? [.5] : row ? Array.from({length:n-1},(_,i)=>(i+.5)/(n-1)) : {3:[.12,.88],4:[.12,.5,.88],5:[.1,.34,.66,.9]}[n];
    const seats=x.map((v,i)=>{
      const aside=!row && n>2 && (i===0 || i===n-2);
      return {x:aside ? Math.max(W*.12,Math.min(W*.88,W*v)) : W*v,y:aside ? H*.23 : 14};
    });
    G={n,W,H,per:Math.max(1,Math.min(per,Math.floor((W-10)/(cw+4)))),low,wide,row,cw,ch,base,sw,seat,seats,talk,high};
    if (pictures) {
      board.classList.remove('jumbo');
      Soli.styleRow('cards',false,false);
    } else view.layout(cw,true);
    fit();
  }
   
  function fit() {
    const {H,ch,low,wide,base,talk,high}=G, count=V.hands[0].length, per=S.r.pictures ? G.per : low ? 26 : wide ? 13 : count>14 ? 9 : 7;
    const rows=Math.max(1,Math.ceil(count/per)), gap=S.r.pictures ? ch+5 : ch*(rows>2 ? .42 : .56), hand=Math.max(base,ch+(rows-1)*gap+(wide ? ch*.2 : 20));
     
    const end=S.phase==='end';
    Object.assign(G,{rows,gap,hand,mid:{top:high,bottom:end ? H-(count ? ch+10 : 4) : H-hand-talk}});
    msg.style.top=G.mid.bottom+'px'; msg.style.height=talk+'px';
  }
   
  function middle() {
    const {W,mid,row,wide,ch,seat}=G, y=(mid.top+mid.bottom)/2+(row ? 4 : 14);
     
    const heap=row ? y-(wide ? 0 : 6) : Math.min(mid.bottom-ch*.43-14,Math.max(y,seat+ch*.43+54));
    return {pile:{x:wide ? W*(.5+(G.low ? .25 : W<1100 ? .17 : .2)*side) : W*(S.phase==='pairs' ? .235 : .5),y:heap},fan:{x:wide ? W*(.5-(G.low || W<1100 ? .1 : .14)*side) : W/2,y:row ? y : mid.bottom-G.ch*.5-24}};
  }
  function place() {
    const {W,H,cw,ch,rows,gap,sw,seat,seats,mid,row,wide,low}=G, at=new Map(), m=middle();
     
    const shown=V.pile.slice(-9), small=Math.min(.86,(mid.bottom-mid.top-14)/ch);
    shown.forEach(([a,b],k)=>{
      const dx=((a*7)%11-5)*cw*.045, dy=((a*5)%7-3)*ch*.018, r=((a*13)%19-9)*1.3;
      [a,b].forEach((c,i)=>at.set(c,{x:m.pile.x+dx+(i-.5)*cw*.62*small,y:m.pile.y+dy,r:r+(i ? 5 : -4),s:small,z:10+k*2+i,up:true}));
    });
    V.hands.forEach((h,p)=>{
      const count=h.length, offered=p && taking && S.from===p;
      if (!p) {
        const each=Math.ceil(count/rows);
        h.forEach((c,i)=>{
          const line=Math.floor(i/each), len=Math.min(each,count-line*each), k=i-line*each;
          const d=S.r.pictures ? cw+4 : Math.min(cw*(wide ? .82 : .74),(W-cw-12)/Math.max(1,len-1));
          const raised=S.up[0]===c || sel===c ? S.r.pictures && rows>1 ? 3 : ch*.15 : 0;
          at.set(c,{x:W/2+(k-(len-1)/2)*d,y:H-ch/2-2-(rows-1-line)*gap-raised,raised,z:200+i,up:true});
        });
      } else if (offered) {
        const lines=!wide && count>8 ? 2 : 1, each=Math.ceil(count/lines);
        const scale=lines>1 ? .8 : low ? .95 : 1;
        const s=S.r.pictures && !wide ? Math.min(scale,(mid.bottom-mid.top-10)/(ch*(lines>1 ? 1.5 : 1))) : scale;
         
        const room=wide ? W*.56-cw*s-6 : W-cw*s-14-(lines>1 ? 0 : ch*s*.12);
         
        const last=lines>1 ? 0 : (count-1)/2, tilt=Math.min(3,16/count), hang=last*tilt*last*.4+cw*s/2*Math.sin(last*tilt*Math.PI/180);
        const y=Math.min(m.fan.y,mid.bottom-6-ch*s*(lines>1 ? .75 : .5)-hang);
        h.forEach((c,i)=>{
          const line=Math.floor(i/each), len=Math.min(each,count-line*each), k=i-line*each, off=k-(len-1)/2;
          const d=Math.min(cw*s*(lines>1 ? 1.05 : .8),room/Math.max(1,len-1)), turn=lines>1 ? 0 : off*tilt;
          at.set(c,{x:m.fan.x+off*d,y:y+(line-(lines-1)/2)*ch*s*.5+Math.abs(turn)*Math.abs(off)*.4-(S.up[p]===c ? ch*.2 : 0),r:turn,s,z:300+i,offer:i});
        });
      } else {
         
        const g=seats[p-1], s=sw/cw, two=G.n===2, room=Math.min(row ? W/(G.n-1)-sw-12 : two ? 360 : 150,sw*(two ? 4.5 : 2.2));
        h.forEach((c,i)=>{
          const off=i-(count-1)/2, d=Math.min(sw*.3,room/Math.max(1,count-1)), turn=off*Math.min(5,(two ? 18 : 34)/count);
          at.set(c,{x:g.x+off*d,y:g.y+18+seat/2+Math.abs(turn*off)*.22,r:turn,s,z:100+i});
        });
      }
    });
     
    for (const [c,{kind,p,i=0,of=1}] of spot) {
      const beside=(i-(of-1)/2)*cw*1.12;
       
      if (kind==='lift') { const a=at.get(c); if (a) { a.y=Math.max(a.y-ch*.3,H-G.hand+ch/2-4); a.z=560; } }
      else if (kind==='look') at.set(c,{x:W/2+beside*1.12,y:Math.min((mid.top+mid.bottom)/2+4,mid.bottom-ch*.6),s:row ? 1.1 : 1.15,z:600+i,up:true});
      else {
        const g=seats[p-1], s=row ? .92 : 1, half=cw*s*(of>1 ? 1.1 : .5)+4;
        at.set(c,{x:Math.max(half,Math.min(W-half,g.x))+beside*s,y:g.y+18+seat+ch*s*.34,s,z:600+i,up:kind==='show'});
      }
    }
    return at;
  }
  function render() {
    fit();
    const at=place();
     
    if (!S.r.pictures) {
      const open=[...at].filter(([,a])=>a.up).sort((a,b)=>a[1].z-b[1].z), put=([c,{x,y,s=1,raised=0}])=>[els[c],x/s,(y+raised)/s], from=(low,high)=>open.filter(([,a])=>a.z>=low && a.z<high).map(put);
      Soli.faces(from(0,100),G.cw,G.ch); Soli.faces(from(200,300),G.cw,G.ch);
      for (const card of from(300,999)) Soli.faces([card],G.cw,G.ch);
    }
    board.dataset.turn=S.phase==='end' ? 'end' : S.phase==='pairs' || taking ? 'me' : '';
    board.classList.toggle('taking',taking);
    els.forEach((e,c)=>{
      const a=at.get(c), own=V.hands[0].includes(c), offer=a?.offer!==undefined;
       
      e.classList.toggle('deep',!a);
      if (!a) { e.removeAttribute('tabindex'); return; }
      e.style.transform='translate('+(a.x-G.cw/2).toFixed(1)+'px,'+(a.y-G.ch/2).toFixed(1)+'px) rotate('+(a.r||0).toFixed(1)+'deg) scale('+(a.s||1).toFixed(3)+')';
       
      e.style.setProperty('z-index',a.z,'important');
      e.classList.toggle('up',!!a.up); e.classList.toggle('mine',own); e.classList.toggle('offer',offer);
      e.classList.toggle('sel',sel===c); e.classList.toggle('new',fresh===c); e.classList.toggle('taken',spot.get(c)?.kind==='lift');
      const button=offer || own && S.phase!=='end';
      if (button) {
        e.tabIndex=0; e.setAttribute('role','button'); e.removeAttribute('aria-hidden');
        e.setAttribute('aria-label',offer ? say(T.cardOf,a.offer+1,V.hands[S.from].length)+(S.up[S.from]===c ? ' · '+T.sticksOut : '') : label(c)+(S.up[0]===c ? ' · '+T.sticksOut : ''));
        if (own) e.setAttribute('aria-pressed',S.up[0]===c || sel===c); else e.removeAttribute('aria-pressed');
      } else {
        e.removeAttribute('tabindex'); e.removeAttribute('aria-pressed');
         
        if (a.up) { e.setAttribute('role','img'); e.setAttribute('aria-label',label(c)); e.removeAttribute('aria-hidden'); }
        else { e.removeAttribute('role'); e.removeAttribute('aria-label'); e.setAttribute('aria-hidden','true'); }
      }
    });
    tags.forEach((e,i)=>{
      const p=i+1, g=G.seats[i]; e.hidden=!g || !V.hands[p]; if (e.hidden) return;
      const count=V.hands[p].length;
       
      const tight=G.n===5 && !G.wide;
       
      e.firstChild.textContent=name(p); e.lastChild.textContent=tight ? '' : count ? ' · '+count : ' ✓'; e.dataset.n=!tight || taking && S.from===p ? '' : count||'✓';
      e.classList.toggle('tight',tight); e.style.maxWidth=Math.floor(G.W/(G.n-1)-3)+'px';
      e.classList.toggle('on',V.turn===p); e.classList.toggle('done',!count);
      e.style.left=g.x+'px'; e.style.top=g.y+'px';
    });
     
    CardReview.light([null,...tags],null,V.hands.map((h,p)=>taking && p===S.from ? [] : h),els,
      [...V.pile.slice(-1).flatMap(([a,b,p])=>[[p,a],[p,b]]),...[...spot].filter(([,x])=>x.p>=0).map(([c,x])=>[x.p,c])],S.phase==='draw' ? V.turn ?? -1 : -1);
    const all=S.phase==='pairs' && !whenDone && O.pairs(S,0).length>0, skip=S.phase==='draw' && !V.hands[0].length;
    more.hidden=!(all || skip);
    more.textContent=all ? T.layAll : T.toEnd;
    more.style.top=(all ? G.wide ? G.mid.bottom-26 : (G.mid.top+G.mid.bottom)/2+4 : G.H-G.hand/2)+'px';
    more.style.left=all && !G.wide ? '70%' : '50%';
  }

   
  function down(p,a,b) {
    V.hands[p]=V.hands[p].filter(c=>c!==a && c!==b); V.pile.push([a,b,p]);
  }
   
  async function pairing() {
    whenDone=false; tell(O.pairs(S,0).length ? T.layPairs : T.othersLay); render();
    await wait(700);
    for (let any=true;any;) {
      any=false;
      for (let p=1;p<V.hands.length;p++) {
        const pair=O.pairs(V,p)[0];
        if (!pair) continue;
        any=true; down(p,...pair); render();
        await wait(330);
      }
    }
    if (O.pairs(S,0).length) await new Promise(ok=>{ whenLaid=ok; });
    whenLaid=null; whenDone=true; tell(T.allDown); render();
    await wait(900);
    O.begin(S); save();
  }
  function layMine(a,b) {
    if (!O.lay(S,0,a,b)) return;
    Soli.moved?.();
    sel=null; save(); down(0,a,b); render();
    if (O.pairs(S,0).length) tell(T.layPairs);
    else { tell(T.othersLay); whenLaid?.(); }
  }
  async function layAll() {
    whenDone=true;
    for (const pair of O.pairs(S,0)) { layMine(...pair); await new Promise(ok=>setTimeout(ok,quiet.matches ? 60 : 240)); }
  }
  function tapPair(c) {
    if (whenDone) return;
    if (sel===c) { sel=null; tell(T.layPairs); }
    else if (sel!==null && O.partners(S,0,sel).includes(c)) return layMine(sel,c);
    else if (O.partners(S,0,c).length) { sel=c; tell(T.twin); }
    else { sel=null; tell(T.noTwin); }
    render();
  }
  async function meeting(p,c,partner) {
     
    const kind=p ? 'show' : 'look';
    spot.set(partner,{kind,p,i:0,of:2}); spot.set(c,{kind,p,i:1,of:2});
    V.hands[p]=V.hands[p].filter(d=>d!==partner);
    tell(p ? say(T.hasPair,name(p)) : say(T.youTook,inside(c))+(lang==='ja' ? '' : ' ')+T.aPair);
    render();
    await wait(p ? 1000 : 1250);
    spot.clear(); down(p,partner,c); render();
    await wait(450);
  }
  async function outs(before) {
    for (const p of S.safe.slice(before)) {
      if (S.phase==='end') break;
      tell(p ? say(T.noCards,name(p)) : T.youSafe); render();
      await wait(1300);
    }
  }
  async function take(i) {
    if (!taking) return;
    const from=S.from, c=S.hands[from][i], before=S.safe.length;
    if (!O.draw(S,i)) return;
    Soli.moved?.();
    save(); taking=false; fresh=null;
    V.turn=0; V.hands[from]=V.hands[from].filter(d=>d!==c); spot.set(c,{kind:'look',p:0});
    tell(say(T.youTook,inside(c))); render();
    const {partner}=S.last;
    await wait(partner===null ? 950 : 800);
    if (partner!==null) await meeting(0,c,partner);
    else {
      spot.clear(); V.hands[0]=S.hands[0].slice(); fresh=c;
      tell(say(T.youTook,inside(c))+' '+T.noPair); render();
      await wait(1200);
    }
    await outs(before);
    await turns();
  }
  async function computer() {
    const p=S.turn, q=S.from, before=S.safe.length;
    V.turn=p; tell(q ? say(T.takesFrom,name(p),name(q)) : say(T.takesYours,name(p))); render();
    await wait(q ? 750 : 1100);
    const i=O.choose(S), c=S.hands[q][i];
    O.draw(S,i); save();
    const {partner}=S.last;
    if (!q) {
      if (fresh===c) fresh=null;
      spot.set(c,{kind:'lift'}); tell(say(T.takesCard,name(p),inside(c))); render();
      await wait(1300);
    }
    V.hands[q]=V.hands[q].filter(d=>d!==c); spot.set(c,{kind:'gift',p}); render();
    await wait(700);
    if (partner!==null) await meeting(p,c,partner);
    else { spot.clear(); V.hands[p]=S.hands[p].slice(); render(); await wait(420); }
    await outs(before);
  }
  async function turns() {
    while (S.phase==='draw' && S.turn) await computer();
    if (S.phase==='end') return finish();
    O.tease(S); save();
    copy(); V.turn=0; taking=true;
    tell(say(T.takeFrom,name(S.from))); render();
  }
  function start() {
    run++; clearTimeout(timer); whenLaid=null; whenDone=false; taking=false; sel=fresh=null; spot.clear();
    under=0; frame=felt.offsetHeight-board.offsetHeight;
    editor.apply(S.hands.length); dealFaces(); copy(); layout();
    if (S.phase==='end') { finish(true); return; }
     
    if (S.phase==='pairs') {
      for (let p=1;p<S.hands.length;p++) for (const pair of O.pairs(S,p)) O.lay(S,p,...pair);
      save();
      follow(async()=>{ await pairing(); await turns(); });
    } else { render(); follow(turns); }
  }
   
  function toTheEnd() {
    run++; clearTimeout(timer); spot.clear(); taking=false;
    while (S.phase==='draw') O.draw(S,O.choose(S));
    save(); copy(); render(); finish();
  }
  function finish(again=false) {
    const p=S.loser, [c]=S.hands[p], won=p!==0;
    taking=false; V.turn=null; copy(); fresh=null; spot.clear();
    if (p) spot.set(c,{kind:'show',p});
    layout(); render();
    const line=p ? say(T.lastWith,name(p),inside(c)) : say(T.lastMine,inside(c));
    tell('');
    const order=[...S.safe,p];
    $('endh').textContent=won ? T.safe : T.kept;
    $('endb').innerHTML='<table>'+order.map((q,i)=>'<tr'+(q ? '' : ' class="own"')+'><td>'+(i+1)+'</td><th></th></tr>').join('')+'</table>';
    order.forEach((q,i)=>{ $('endb').querySelectorAll('th')[i].textContent=q ? name(q) : T.you; });
     
    const left=document.createElement('i'); left.className='mini'+(c===O.JOKER ? ' joker' : ''); left.setAttribute('role','img'); left.setAttribute('aria-label',label(c));
    if (S.r.pictures) left.style.background='center / contain no-repeat url('+picture(c)+') #fff6dd';
    else left.style.cssText='--r:'+(c===O.JOKER ? 0 : O.rank(c))+';--s:'+(c===O.JOKER ? 0 : Math.floor(c/13));
    $('endb').querySelector('tr:last-child th').append(left);
    $('endgo').textContent=T.again;
    EndShow.review(T,line,{won,restored:false});
     
    under=felt.offsetHeight-board.offsetHeight-frame; layout(); render();
    if (again) board.classList.add('finished');
  }
  function newGame() {
    Soli.round?.();
    const n=rules.players;
    EndShow.reset(); Computer.reset(); board.classList.remove('finished');
    $('end').hidden=true; board.closest('.desk').inert=false;
     
    const first=S?.hands?.length===n ? (S.first+1)%n : 0;
    S=O.start({...rules,dir,side},first);
    save(); start();
  }

  board.addEventListener('click',e=>{
    if (e.target.closest('#more')) return S.phase==='pairs' ? follow(layAll) : toTheEnd();
    const card=e.target.closest('.card'), c=card ? +card.dataset.c : NaN;
    if (!card || S.phase==='end') return;
    if (card.classList.contains('offer')) return follow(()=>take(S.hands[S.from].indexOf(c)));
    if (!V.hands[0].includes(c)) return;
    if (S.phase==='pairs') return tapPair(c);
    if (O.raise(S,0,c)) { save(); render(); }
  });
  board.addEventListener('keydown',e=>{
    if (e.key!=='Enter' && e.key!==' ' || !e.target.matches('.card[tabindex]')) return;
    e.preventDefault(); e.target.click();
  });
  $('new').onclick=()=>{ if (S.phase==='end' || S.phase==='pairs' && O.pairs(S,0).length && !S.draws) newGame(); else Soli.confirmNew(T,newGame); };
  $('endgo').onclick=newGame;

   
  const panel=$('rulesBox');
  function showOptions() {
    for (const e of panel.querySelectorAll('[data-o]')) {
      e.closest('.opt').hidden=!!rules.pictures && ['odd','pack','pairs'].includes(e.dataset.o);
    }
  }
  $('rules').onclick=()=>{ panel.innerHTML=PackControls.rules(cfg.options,rules,T); showOptions(); editor.edit(panel,S.hands.length); panel.showModal(); };
  panel.onchange=({target:b})=>{ if (!b.dataset.o) return; rules[b.dataset.o]=b.type==='checkbox' ? +b.checked : +b.value; write(KEY+'-rules',rules); showOptions(); };
  panel.onclick=e=>{ if (e.target===panel || e.target.closest('.done')) panel.close(); };
  const root=document.documentElement, sty=$('sty'), paint=()=>{ for (const k in look) root.dataset[k]=look[k]; };
  paint(); view.dress();
  sty.innerHTML=PackControls.swatches(T);
  sty.onclick=ev=>{ const b=ev.target.closest('button'); if (!b) { if (ev.target===sty) sty.close(); return; } look[b.dataset.k]=b.dataset.v; write('solicards-look',look); paint(); layout(); render(); };
  $('style').onclick=()=>sty.showModal();
  addEventListener('resize',()=>{ layout(); render(); });
  if (valid(S)) start(); else newGame();
})();
