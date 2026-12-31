 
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
 
 
const Oware = (() => {
  function row(b,p) {
    const j=6*p;
    return b[j]+b[j+1]+b[j+2]+b[j+3]+b[j+4]+b[j+5];
  }
  const key=(b,p)=>String.fromCharCode(...b,p);
  function position(b,turn) {
    if (turn!==0 && turn!==1) throw Error('Invalid first player');
    return {b,turn,history:[key(b,turn)]};
  }
  const start=p=>position([...Array(12).fill(4),0,0],p);
  function legal(b,p) {
    const list=[], feed=!row(b,1-p), end=6*p+6;
    for (let i=end-6;i<end;i++) if (b[i] && (!feed || b[i]>=end-i)) list.push(i);
    return list;
  }
  const moves=s=>s.winner==null?legal(s.b,s.turn):[];
  function settle(s,reason) {
    const b=s.b.slice(), kept=[row(b,0),row(b,1)];
    b[12]+=kept[0]; b[13]+=kept[1]; b.fill(0,0,12);
    return {...s,b,kept,reason,winner:b[12]===b[13]?-1:+(b[13]>b[12])};
  }
   
  function sow(s,i,frames) {
    const p=s.turn, turn=1-p, b=s.b.slice(), pits=[];
    let hand=b[i], j=i, take=0;
    const frame=kind=>frames?.push({b:b.slice(),i:j,kind,hand});
    b[i]=0; frame('lift');
    while (hand) {
      j=(j+1)%12;
      if (j===i) { frame('skip'); continue; }
      b[j]++; hand--; frame('drop');
    }
    for (let k=j;k>=6*turn && k<6*turn+6 && (b[k]===2 || b[k]===3);k--) {
      take+=b[k]; pits.push(k);
    }
    const cancelled=take>0 && take===row(b,turn);
    if (cancelled) { take=0; frame('cancel'); }
    else if (take) {
      for (const k of pits) b[k]=0;
      b[12+p]+=take; frame('capture');
    }
    return {b,turn,last:{p,i,end:j,pits,take,cancelled}};
  }
  function finish(next,history) {
    const {b,turn,last}=next;
    if (b[12+last.p]>=25) return {...next,winner:last.p,reason:'goal'};
    if (b[12]===24 && b[13]===24) return {...next,winner:-1,reason:'even'};
    if (!legal(b,turn).length) return settle(next,'blocked');
     
    const id=key(b,turn);
    if (!last.take && history.indexOf(id)!==history.lastIndexOf(id)) return settle(next,'loop');
    next.history=last.take?[id]:history.concat(id);
    return next;
  }
  function after(s,i,frames) {
    if (!moves(s).includes(i)) throw Error('Illegal house');
    return finish(sow(s,i,frames),s.history);
  }

  function value(s) {
    const {b,turn:p}=s;
    return 12*(b[12+p]-b[13-p])+2*(legal(b,p).length-legal(b,1-p).length)
      +.22*(row(b,p)-row(b,1-p));
  }
  function search(s,depth,alpha,beta,budget) {
    if (budget && --budget.nodes<0) throw budget;
    if (s.winner!=null) return s.winner<0?0:s.winner===s.turn?500:-500;
    const list=moves(s);
     
     
    if (!depth && list.length>1) return value(s);
    let best=-Infinity;
    for (const i of list) {
      const child=finish(sow(s,i),s.history);
      const score=-search(child,list.length===1?depth:depth-1,-beta,-alpha,budget);
      best=Math.max(best,score);
      alpha=Math.max(alpha,best);
      if (alpha>=beta || best===500) break;
    }
    return best;
  }
  function choose(s,level,random=Math.random) {
    const list=moves(s), roll=random();
    if (level===1 || list.length<2) return list[Math.floor(roll*list.length)];
    let best=-Infinity, choices=[];
    const left=48-s.b[12]-s.b[13];
     
     
    const depth=left<=3?9:left<=6?6:4;
    if (left<=5 && level===3) {
      const budget={nodes:3500};
      try {
        for (const i of list) {
          const outcome=-search(after(s,i),Infinity,-500,500,budget);
          if (outcome===500) return i;
          if (outcome>best) { best=outcome; choices=[]; }
          if (outcome===best) choices.push(i);
        }
        return choices[Math.floor(roll*choices.length)];
      } catch (e) {
        if (e!==budget) throw e;
        best=-Infinity; choices=[];
      }
    }
    for (const i of list) {
      const next=sow(s,i);
      const score=level===2?next.last.take:-search(finish(next,s.history),depth-1,-Infinity,Infinity);
      if (score>best) { best=score; choices=[]; }
      if (score===best) choices.push(i);
    }
    return choices[Math.floor(roll*choices.length)];
  }
  return {start,position,row,moves,after,settle,choose};
})();
if (typeof module!=='undefined') module.exports=Oware;
 
const OwareArt=(()=>{
  const svg=(w,h,body)=>'<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 '+w+' '+h+'">'+body+'</svg>';
  const circle=(r,c,y=0)=>'<circle cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
  const defs='<defs>'+['#ffe9b7','#d6b965','#fff4d7','#dace93'].map((c,k)=>
    '<g id="ow-seed-'+k+'"><path stroke="#371f13" stroke-width="1.1" fill="'+c+'" d="M-9-1Q-9-8-2-9C5-10 10-6 9 2Q7 10-1 9Q-9 8-9-1Z"/><path fill="#925122" opacity=".54" d="M-8 2Q0 11 8 0Q7 10-1 8Q-7 7-8 2Z"/><path d="M-5-3Q-3-7 2-6" fill="none" stroke="#fff9df" stroke-width="1.6"/></g>').join('')+'</defs>';
  function seeds(n) {
    if (!n) return '';
     
    const rings=Math.ceil((Math.sqrt(12*n-3)-3)/6), scale=Math.min(1.48,42/(10+21*rings));
    let out='';
    for (let k=0;k<n;k++) {
      const ring=Math.ceil((Math.sqrt(12*(k+1)-3)-3)/6);
      const a=n<=6?k*2*Math.PI/n+n*.26:ring?k*Math.PI/(3*ring)+ring*1.7:0;
      const r=n===1?0:n<=6?Math.max(14,10.5/Math.sin(Math.PI/n))*scale:ring*21*scale;
      out+='<use href="#ow-seed-'+k%4+'" transform="translate('+(r*Math.cos(a)).toFixed(2)+' '+(r*Math.sin(a)).toFixed(2)+') rotate('+k*73%360+') scale('+scale.toFixed(3)+')"/>';
    }
    return out;
  }
  const hollow=circle(51,'#f3bf80',2)+circle(50,'#541f10')+circle(47,'#31180f')+circle(42,'#582616',4)+circle(34,'#71351b',10);
  function bowl(n) {
    return svg(128,128,'<g transform="translate(64 62)">'+circle(61,'#411d0e',4)+circle(60,'#b36b36')+
      circle(57,'#edb979')+circle(54,'#99532b')+hollow+'<g>'+seeds(n)+'</g></g>');
  }
  function board(b) {
    let art=defs;
    for (const y of [2,166]) {
      art+='<g transform="translate(3 '+y+')"><rect width="714" height="162" rx="38" fill="#502412"/><rect x="4" y="3" width="706" height="153" rx="35" fill="#c77d43"/>';
      for (let j=0;j<28;j++) {
        const d=(j*31+y)%13-6;
        art+='<path d="M36 '+(7+5.25*j)+'q80 '+d+' 160 0t160 0 160 0 160 0" fill="none" stroke="'+(j%3?'#79341a':'#ffe3a3')+'" opacity=".32" stroke-width="'+(1+j%2)+'"/>';
      }
      art+='<rect x="9" y="8" width="696" height="144" rx="31" stroke="#ebac6c" stroke-width="3" fill="none"/></g>';
    }
    for (const x of [126,594]) art+='<g transform="translate('+x+' 165)" stroke="#532815" fill="#d6a757"><rect x="-14" y="-13" width="28" height="26" rx="2"/><path d="M-15-2H15V2H-15Z"/>'+circle(2,'#63351a',-8)+circle(2,'#63351a',8)+'</g>';
    for (let i=0;i<12;i++) art+='<g data-hole="'+i+'" transform="translate('+(75+114*(i<6?i:11-i))+' '+(i<6?232:98)+')">'+hollow+'<circle class="ow-edge" r="51" fill="none"/><g>'+seeds(b[i])+'</g></g>';
    return svg(720,330,art);
  }
  function sample() {
    return svg(720,528,'<g transform="translate(0 99)">'+board(Array(12).fill(4)).replace('<svg ','<svg width="720" height="330" ')+'</g>'+
      [0,430].map(y=>'<g transform="translate(311 '+y+') scale(.76)">'+bowl(0).replace('<svg ','<svg width="128" height="128" ')+'</g>').join(''));
  }
  return {board,bowl,seeds,sample};
})();
if (typeof module!=='undefined') module.exports=OwareArt;
 
 
const Sowing = (() => {
  const shell='<path fill="#fbe8bc" stroke="#351c12" stroke-width="1.3" d="M-10 0Q-12-5-6-6C-1-8 9-7 10-1Q12 4 6 6C-1 8-11 6-10 0Z"/><path fill="#c39259" d="M-9 2Q1 8 9 1Q7 6 0 6T-9 2"/><path fill="none" stroke="#64371e" stroke-width="1.2" d="M-9 0Q-2-2 9 1M-5-2v3m3-4v4m3-4v4m3-3v4"/>';
  function pile(n,store,capacity=27) {
    let html='';
    if (!n) return html;
     
    const scale=Math.min(1.13,(store?49:42)/(10*Math.sqrt(n-1)+12));
    for (let k=0;k<n;k++) {
      const t=k*2.4, r=10*Math.sqrt(k)*scale;
      const x=Math.round(r*Math.cos(t)), y=Math.round(r*Math.sin(t)*(store?1.32:1));
      html+='<use href="#cowrie" transform="translate('+x+' '+y+') rotate('+(k*71+32)%180+') scale('+scale.toFixed(2)+')"/>';
    }
    return html;
  }
  function board(layout,counts) {
    const w=layout.width, h=336, x=w-128;
    const body=layout.body||'M128 4H'+x+'Q'+(w-4)+' 8 '+(w-4)+' 168T'+x+' 332H128Q4 328 4 168T128 4Z';
    let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'" aria-hidden="true"><defs><g id="cowrie">'+(layout.shell||shell)+'</g><clipPath id="rim"><path d="'+body+'"/></clipPath></defs>'+
      '<path stroke="#482619" stroke-width="7" fill="#c88346" d="'+body+'"/><g clip-path="url(#rim)" fill="none">';
    for (let j=0;j<52;j++) {
      const y=j*6.6, v=Math.round(9*Math.sin(2*j));
      svg+='<path stroke="'+(j%3?'#7b371b':'#f9cd87')+'" opacity=".32" stroke-width="'+(1+j%2)+'" d="M0 '+y.toFixed(1)+'q115 '+v+' 230 0t230 0 230 0 230 0 230 0"/>';
    }
    svg+='</g><path fill="none" stroke="#f8c677" stroke-width="3" transform="translate(9 5) scale('+(1-18/w)+' .97)" d="'+body+'"/>';
    svg+=layout.trim||'';
    layout.slots.forEach(([col,row],i)=>{
      const store=row===.5, rx=store?51:44, ry=store?71:44;
      const ellipse=(adjust,fill,dy=0)=>'<ellipse rx="'+(rx+adjust)+'" ry="'+(ry+adjust)+'" cy="'+dy+'" fill="'+fill+'"/>';
      svg+='<g data-hole="'+i+'" transform="translate('+col+' '+(row===0?104:store?168:232)+')">'+
        ellipse(4,'#edb974',2)+ellipse(3,'#6a3017')+ellipse(0,'#391e15')+ellipse(-4,'#63331f',4)+ellipse(-9,'#804529',8)+
        '<ellipse class="edge" rx="'+(rx+2)+'" ry="'+(ry+2)+'" fill="none"/><g>'+pile(counts[i],store,layout.storeCapacity)+'</g></g>';
    });
    return svg+'</svg>';
  }
  function mount(el,layout,counts) {
    el.innerHTML=board(layout,counts);
    const holes=[...el.querySelectorAll('[data-hole]')], previous=counts.slice();
    const keys=layout.slots.map(([col,row],i)=>{
      const button=document.createElement(row===.5?'span':'button');
      button.dataset.i=i;
      button.style.left=100*col/layout.width+'%';
      button.className=row===.5?'bowl':row?'near':'far';
      button.append(document.createElement('b'));
      el.append(button);
      return button;
    });
    function paint(b,active,marked,enabled,label) {
      keys.forEach((key,i)=>{
        const store=layout.slots[i][1]===.5, n=b[i];
        if (previous[i]!==n) holes[i].lastChild.innerHTML=pile(n,store,layout.storeCapacity);
        previous[i]=n;
        key.firstChild.textContent=n;
        key.setAttribute('aria-label',label(i,n,store));
        if (!store) key.disabled=!enabled.includes(i);
        holes[i].classList.toggle('selected',i===active);
        holes[i].classList.toggle('marked',marked.includes(i));
        holes[i].classList.toggle('playable',enabled.includes(i));
      });
    }
    return {paint,keys};
  }
   
   
  function animate(frames,index,paint,done,pace=ms=>ms) {
    let timer;
    function step() {
      if (index===frames.length) return done();
      const f=frames[index];
      paint(f,index++);
      const ms=f.kind==='capture'?1000:f.kind!=='drop'?480:f.hand?175:420;
      timer=setTimeout(step,pace(ms));
    }
    step();
    return {stop:()=>clearTimeout(timer),skip:()=>{ clearTimeout(timer); done(); }};
  }
  function counter(el,size,lap,ready) {
    el.innerHTML='<span></span><i aria-hidden="true">'+'<i></i>'.repeat(size)+'</i><span></span>';
    return count=>{
      el.firstChild.textContent=count>=size?ready:lap;
      el.lastChild.textContent=count>=size?count+' ✓':count+' / '+size;
      for (const [i,dot] of [...el.children[1].children].entries()) dot.classList.toggle('filled',count>i);
    };
  }
  function clockwise(size) {
    const width=240+size*100, slots=[];
    for (let p=0;p<2;p++) {
      for (let j=0;j<size;j++) slots.push([p?170+100*j:width-170-100*j,1-p]);
      slots.push([p?width-66:66,.5]);
    }
    return {width,slots};
  }
  return {board,mount,animate,counter,clockwise};
})();
if (typeof module!=='undefined') module.exports=Sowing;
(() => {
  const $=id=>document.getElementById(id), T=JSON.parse($('cfg').textContent).t;
  const C=Oware, board=$('board'), key='solicards-oware-'+Soli.edition;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function read(k,d) {
    try { return JSON.parse(Soli.store.getItem(k))??d; } catch { return d; }
  }
  function write(k,v) {
    try { Soli.store.setItem(k,JSON.stringify(v)); } catch {}
  }
  let s, timer, motion, selected, facing=0, roomPly=-1, level=read(key+'-opt',2);
  const seat='<div class="ow-seat"><span></span><i></i><strong></strong></div>';
  board.innerHTML=seat+'<div class="ow-board"></div>'+seat+
    '<div class="ow-action"><span role="status"></span><button hidden></button></div>';
  const [far,tray,near,action]=board.children, go=action.lastChild;
  tray.innerHTML=OwareArt.board(C.start(0).b);
  for (const [el,arrow] of [[far,'←'],[near,'→']]) {
    const direction=document.createElement('small');
    direction.setAttribute('aria-hidden','true');
    direction.textContent=arrow;
    el.append(direction);
  }
  const holes=[...tray.querySelectorAll('[data-hole]')];
  const keys=holes.map((hole,i)=>{
    const button=document.createElement('button');
    button.dataset.i=i;
    button.className=i<6?'ow-near':'ow-far';
    button.style.left=100*(75+(i<6?i:11-i)*114)/720+'%';
    button.innerHTML='<b></b><small aria-hidden="true"></small>';
    tray.append(button);
    return button;
  });
  const name=p=>Friends.active?Friends.name(p):p?T.cpu:T.you;
  const title=()=>s.winner<0?T.draw:s.winner?T.lost:T.won;
  function paint(f, hint=false) {
    const done=!f && s.winner!=null, last=s.last;
    const turn=f?last.p:s.turn, mine=!f && !done && (Friends.active?Friends.mine:!turn);
    const b=f?.b||s.b, enabled=mine?C.moves(s):[];
    const preview=selected!=null, frames=[], count=Array(12).fill(0);
    const route=preview?C.after(s,selected,frames).last:null;
    for (const step of frames) if (step.kind==='drop') count[step.i]++;
    const feed=mine && !C.row(b,1-turn);
    const mark=route || last;
    board.dataset.turn=f?'sow':done?'end':mine?'me':'other';
    board.dataset.phase=f?.kind||'rest';
    board.dataset.hand=f?.hand??0;
    board.dataset.side=turn;
    board.dataset.winner=done?s.winner:'';
    board.dataset.preview=selected??'';
    board.dataset.feed=feed;
    board.dataset.cancelled=!!mark?.cancelled && (!f || f.kind==='cancel');
    $('hint').disabled=!mine || Friends.active;
    Computer.free(!Friends.active && (mine || done),!Friends.active && mine);
    tray.classList.toggle('ow-rotate',!!facing);
    keys.forEach((button,i)=>{
      const hole=holes[i], n=b[i];
      if (hole.lastChild.childElementCount!==n) hole.lastChild.innerHTML=OwareArt.seeds(n);
      const side=+(i>=6), blocked=feed && turn===side && n && !enabled.includes(i);
      const label=name(side)+', '+T.pit+' '+(i%6+1)+', '+n;
      const add=count[i]?'+'+count[i]:i===selected && n>=12?'↷':blocked?'×':'';
      button.firstChild.textContent=n;
      button.lastChild.textContent=add;
      button.lastChild.classList.toggle('ow-pass',add==='↷');
      button.setAttribute('aria-label',label+(blocked?', '+T.feed:i===selected?', '+T.sow:count[i]?' '+add:''));
      button.disabled=!enabled.includes(i);
      hole.classList.toggle('ow-live',enabled.includes(i));
      hole.classList.toggle('ow-selected',i===(f?.i??selected));
       
      hole.classList.toggle('move-paper',!f && !preview && (i===last?.i || i===last?.end));
      hole.classList.toggle('departed',!f && !preview && i===last?.i && i!==last.end);
      hole.classList.toggle('emptied',!f && !preview && !!last?.take && last.pits.includes(i));
      hole.classList.toggle('ow-path',!!count[i]);
      hole.classList.toggle('ow-stop',route?.end===i);
      hole.classList.toggle('ow-mark',!!mark?.pits.includes(i) && (f?['capture','cancel'].includes(f.kind):preview || mark.cancelled));
      hole.classList.toggle('ow-blocked',!!blocked);
    });
    for (const [el,p] of [[far,1-facing],[near,facing]]) {
      el.firstChild.textContent=name(p);
      const bowl=el.children[1], score=b[12+p];
      if (bowl.dataset.i!==String(p+12) || el.children[2].textContent!==String(score)) bowl.innerHTML=OwareArt.bowl(score);
      bowl.dataset.i=p+12;
      el.children[2].textContent=score;
      el.children[2].setAttribute('aria-label',T.store+' '+score);
      el.classList.toggle('ow-current',done?s.winner===p:p===turn);
    }
    const take=T.captured+' · '+mark?.take;
    const prompt=feed?(last?.cancelled?T.cancelFeed:T.feed):
      last?.cancelled?T.cancelled:last?.take?T.captured+' · '+last.take:mine?T.tap:Friends.active?'':T.thinking;
    const note=f?f.kind==='capture'?take:f.kind==='cancel'?T.cancelled:f.kind==='skip'?T.skip:T.hand+' · '+f.hand:
      done?explanation(s):!preview || hint?prompt:
      route.cancelled?T.cancelled:b[selected]>=12?T.lap:route.take?take:T.pit+' '+(selected%6+1)+' · '+b[selected];
    action.firstChild.textContent=note;
    go.hidden=!f && !preview;
    go.textContent=f?T.fast:T.sow;
  }
  function cancel() {
    clearTimeout(timer); motion?.stop(); motion=null; selected=null;
  }
  function explanation(state) {
    return state.reason==='blocked' && state.last?.cancelled?T.cancelBlocked:T[state.reason];
  }
  function result(state) {
    const line=explanation(state), [a,b]=state.b.slice(12);
    const table='<p>'+line+'</p><table><thead><tr><th></th><th>'+name(0)+'</th><th>'+name(1)+'</th></tr></thead>'+
      '<tbody><tr class="sum"><th>'+T.store+'</th><td>'+a+'</td><td>'+b+'</td></tr></tbody></table>';
    return {line,table};
  }
  function finish() {
    const {line,table}=result(s);
    $('endh').textContent=title();
    $('endb').innerHTML=table;
    $('endgo').textContent=T.again;
    EndShow.review(T,title()+' · '+line,{won:s.winner===0});
  }
  function settle() {
    motion=null;
    facing=Friends.active?Friends.facing():0;
    paint();
    if (Friends.active) return;
    write(key,{s});
    if (s.winner!=null) timer=setTimeout(finish,850);
    else if (s.turn) timer=Computer.schedule(()=>play(C.choose(s,level)),s.last?.cancelled?3000:1150,true);
  }
  function run(before,i,index=0,saveFrame) {
    cancel();
    const frames=[];
    s=C.after(before,i,frames);
    if (reduced.matches || !frames[index]) return settle();
    return new Promise(resolve=>{
      motion=Sowing.animate(frames,index,(frame,k)=>{
        if (saveFrame) saveFrame(k);
        else write(key,{s:before,i,index:k});
        paint(frame);
      },()=>{ settle(); resolve(); },!Friends.active && before.turn?Computer.delay:undefined);
    });
  }
  function play(i) {
    if (motion || Friends.play(i)) return;
    if (!s.turn) Soli.played();
    run(s,i);
  }
  function preview(i) {
    selected=i; paint();
  }
  function fresh() {
    cancel(); EndShow.reset(); Computer.reset(); Computer.forget();
    s=C.start(crypto.getRandomValues(new Uint8Array(1))[0]%2);
    settle();
  }
  tray.onclick=e=>{
    const button=e.target.closest('button');
    if (!button || button.disabled) return;
    const i=+button.dataset.i;
    if (selected===i) play(i); else preview(i);
  };
  go.onclick=()=>{ if (motion) motion.skip(); else if (selected!=null) play(selected); };
  $('hint').onclick=()=>{ selected=C.choose(s,3); paint(null,true); keys[selected].focus({preventScroll:true}); };
  $('new').onclick=()=>s.winner==null && (motion || s.last)?Soli.confirmNew(T,fresh):fresh();
  $('endgo').onclick=()=>{ $('end').hidden=true; board.closest('.desk').inert=false; fresh(); };
  $('opt').value=level;
  $('opt').onchange=e=>{ level=+e.target.value; write(key+'-opt',level); };
  const panel=$('rulesBox'), sty=$('sty');
  if (panel) {  
    $('rules').onclick=()=>{
      panel.innerHTML='<h2>'+$('rules').title+'</h2><p>'+T.rulesText+'</p><p>'+T.takeText+'</p><p>'+T.endText+'</p><button class="done">'+T.done+'</button>';
      panel.showModal();
    };
    panel.onclick=e=>{ if (e.target===panel || e.target.closest('.done')) panel.close(); };
  }
  const look=read('solicards-look',{table:'green'});
  document.documentElement.dataset.table=look.table;
  sty.innerHTML='<div data-row="table">'+['green','blue','wine','night'].map(v=>
    '<button class="sw sw-table" data-k="table" data-v="'+v+'" aria-label="'+T.styles.table+' '+T.styles[v]+'"></button>').join('')+'</div>';
  sty.onclick=e=>{
    if (e.target===sty) return sty.close();
    const button=e.target.closest('button');
    if (!button) return;
    document.documentElement.dataset.table=look.table=button.dataset.v;
    write('solicards-look',look);
  };
  $('style').onclick=()=>sty.showModal();
  if ($('oware-print')) $('oware-print').onclick=()=>window.print();

  Computer.undo(()=>s,was=>{
    cancel(); EndShow.reset(); $('end').hidden=true; board.closest('.desk').inert=false;
    s=was; settle();
  });

   
  function room(state,r) {
    cancel();
    board.inert=false;
    const ply=r.moves.length, freshMove=ply>roomPly;
    roomPly=ply;
    const k=key+'-motion';
    let saved;
    try { saved=JSON.parse(sessionStorage.getItem(k)); } catch {}
    const same=saved?.since===r.since && saved.ply===ply;
     
    if (!r.reason && ply && (same ? saved.index!=null : freshMove)) {
      const before=FriendRules.replay(C,{...r,moves:r.moves.slice(0,-1)}).s;
      facing=Friends.facing(before.turn);
      const saveFrame=index=>{ try { sessionStorage.setItem(k,JSON.stringify({since:r.since,ply,index})); } catch {} };
      const result=run(before,r.moves.at(-1),same?saved.index:0,saveFrame);
      if (result) return result.then(()=>saveFrame(null));
      saveFrame(null);
      return;
    }
    s=state; settle();
  }
  Friends.mount(C,{},room,(_,i)=>T.pit+' '+(i%6+1),T.players,null,result);
  Friends.solo(()=>{
    const saved=read(key,null);
    if (!saved) return fresh();
    s=saved.s;
    if (saved.i!=null) run(s,saved.i,saved.index);
    else settle();
  });
})();
