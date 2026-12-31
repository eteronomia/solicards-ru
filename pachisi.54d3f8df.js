 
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
 
 
 
 
var Pachisi=(()=>{
  const values=[25,10,2,3,4,5,6], chance=[1,6,15,20,15,6,1].map(n=>n/64);
  const OUT=8, GATE=76, HOME=84, RING=68, STAY=200;
  const grace=n=>n===25 || n===10 || n===6;
  const mouths=mask=>{ let n=0; for(let i=0;i<6;i++) n+=mask>>i&1; return n; };
  const value=mask=>values[mouths(mask)];
   
  const square=(c,d)=>d>=OUT && d<=GATE ? (17*c+d-OUT)%RING : 100+10*c+(d<OUT?d:HOME-d);
  const castle=x=>x<RING && [0,4,13].includes(x%17);
  const start=()=>({b:Array(16).fill(0),out:[0,0,0,0],p:0,opening:[],cast:true,stay:[0,0]});
  const done=(s,c)=>s.b[4*c]+s.b[4*c+1]+s.b[4*c+2]+s.b[4*c+3]===4*HOME;
  const homes=(s,c)=>{ let n=0; for(let i=4*c;i<4*c+4;i++) n+=s.b[i]===HOME; return n; };
  const over=s=>s.winner!=null || !!s.draw;
   
  function rivals(b,c,x) {
    const list=[];
    if(x<RING) for(let i=0;i<16;i++) if((i>>2)%2!==c%2 && b[i]>=OUT && b[i]<=GATE && square(i>>2,b[i])===x) list.push(i);
    return list;
  }
   
   
  function moves(b,out,c,n) {
    const list=[];
    for(let i=4*c;i<4*c+4;i++) {
      const from=b[i];
      if(from===HOME || b.indexOf(from,4*c)!==i || !from && out && !grace(n)) continue;
      const to=from+n, add=(to,again)=>{
        const x=square(c,to), take=rivals(b,c,x);
        if(!castle(x) || !take.length) list.push({i,from,to,again,take:castle(x)?[]:take,code:2*from+again});
      };
      if(to<=HOME && to!==HOME-1) add(to,0);
      if(from<=GATE && to>GATE) add(to-RING,1);
    }
    return list;
  }
  const legal=s=>s.cast || over(s) ? [] : moves(s.b,s.out[s.p],s.p,s.n);
  function next(s,again) {
    s.cast=true;
    if(!again || done(s,s.p)) do s.p=(s.p+1)%4; while(done(s,s.p));
  }
  function roll(s,mask) {
    if(!s.cast || over(s) || !Number.isInteger(mask) || mask<0 || mask>63) return false;
    const n=value(mask), last=s.last={by:s.p,mask,n};
    s.mask=mask;
    if(s.opening) {
      if(s.opening.length===2) s.opening=[];
      s.opening.push(n);
      if(s.opening.length===1) s.p=1;
      else {
        const [a,b]=s.opening;
        s.p=+(b>a);
        if(a!==b) { last.first=s.opening; s.opening=null; }
      }
      return true;
    }
    s.n=n; s.cast=false;
    if(!legal(s).length) { last.stuck=true; last.again=grace(n); next(s,last.again); }
    return true;
  }
  function apply(s,m) {
    const c=s.p, last=s.last={by:c,mask:s.mask,n:s.n};
    if(!m) { last.stay=true; s.stay[c%2]=1; }
    else {
      Object.assign(last,{i:m.i,from:m.from,to:m.to,round:m.again,take:m.take});
      s.b[m.i]=m.to; s.out[c]=1; s.stay[c%2]=0;
      for(const i of m.take) s.b[i]=0;
      if(done(s,c) && done(s,(c+2)%4)) { s.winner=c%2; return; }
    }
    last.again=grace(s.n) || !!m?.take.length;
    next(s,last.again);
  }
  function play(s,code) {
    if(code===STAY ? s.cast || over(s) : !legal(s).some(m=>m.code===code)) return false;
    apply(s,legal(s).find(m=>m.code===code));
    return true;
  }
   
  const mayDraw=(s,side)=>!over(s) && !s.opening && !!s.stay[side];
   
  const trail=(c,m)=>Array.from({length:(m.round ?? m.again)?m.to+RING-m.from:m.to-m.from},(_,k)=>m.from+k+1).map(d=>d>GATE && (m.round ?? m.again)?d-RING:d);

   
   
  const wanting=[0,Infinity];
  for(let k=2;k<=HOME-GATE;k++) {
    let t=20;
    for(let i=0;i<99;i++) t=1+values.reduce((sum,n,j)=>sum+chance[j]*Math.min(t,n>k?t:wanting[k-n]),0);
    wanting.push(t);
  }
  const worth=(d,w)=>d<=GATE ? d : GATE+w.home*(1-wanting[HOME-d]/wanting[HOME-GATE]);
   
  function reach(b,out,e) {
    const hit=new Float64Array(RING), froms=new Set();
    for(let i=4*e;i<4*e+4;i++) if(b[i]<HOME) froms.add(b[i]);
    for(let k=0;k<7;k++) {
      const n=values[k], seen=new Set();
      const step=(from,n,odds,deep)=>{
        for(const to of from<=GATE && from+n>GATE ? [from+n-RING] : [from+n]) {
          if(to<OUT || to>GATE) { if(deep && to>0 && to<OUT) for(let j=0;j<7;j++) step(to,values[j],odds*chance[j],0); continue; }
          const x=square(e,to);
          if(!deep || !seen.has(x)) { hit[x]+=odds; if(deep) seen.add(x); }
          if(deep && grace(n)) for(let j=0;j<7;j++) step(to,values[j],odds*chance[j],0);
        }
      };
      for(const from of froms) if(from || !out || grace(n)) step(from,n,chance[k],1);
    }
    return hit;
  }
  const weights={wait:14,home:20,risk:.5,later:.3,hope:.2,ease:3,bonus:5,pace:.35};
   
  function position(s,side,w=weights) {
    if(s.winner!=null) return s.winner===side?1e4:-1e4;
    const {b,out,p}=s;
    let score=0;
    const left=[0,0,0,0];
    for(let i=0;i<16;i++) {
      const c=i>>2, d=b[i], v=worth(d,w)-(d?0:w.wait);
      score+=c%2===side?v:-v;
      if(d!==HOME) left[c]++;
      if(d>=OUT && d<=GATE && castle(square(c,d))) score+=c%2===side?w.ease:-w.ease;
    }
     
    for(let c=0;c<4;c++) if(!out[c]) score+=c%2===side?w.wait:-w.wait;
     
    for(let c=0;c<2;c++) if(!left[c] !== !left[c+2]) score-=(c%2===side?1:-1)*w.pace*10*(left[c]+left[c+2]);
    for(let k=0;k<4;k++) {
      const e=(p+k)%4;
      if(!left[e]) continue;
      const hit=reach(b,out[e],e), weight=e%2===side?w.hope:k<2?w.risk:w.later, seen=new Set();
      for(let i=0;i<16;i++) if((i>>2)%2!==e%2 && b[i]>=OUT && b[i]<=GATE) {
        const x=square(i>>2,b[i]);
        if(castle(x) || !hit[x]) continue;
        const loss=worth(b[i],w)+w.wait+(seen.has(x)?0:w.bonus);
        seen.add(x);
        score+=(e%2===side?1:-1)*weight*Math.min(1,hit[x])*loss;
      }
    }
    return score;
  }
  const copy=s=>({...s,b:s.b.slice(),out:s.out.slice(),stay:s.stay.slice()});
   
   
  function pick(s,level,random=Math.random,w=weights) {
    const list=legal(s), side=s.p%2;
    if(!list.length) return;
    if(level===1) {
      const on=list.filter(m=>!m.again);
      return on.length?on[Math.floor(random()*on.length)].code:STAY;
    }
    if(level===2) {
      let best=-60, code=STAY;
      for(const m of list) {
        const x=square(s.p,m.to), was=m.from && square(s.p,m.from);
        const v=(m.take.length?40+Math.max(...m.take.map(i=>s.b[i])):0)+(m.to===HOME?30:0)+(castle(x) || m.to>GATE?14:0)+(m.from?0:16)
          -(m.from && castle(was)?9:0)-(m.again?90:0)+6+m.from/20+random();
        if(v>best) { best=v; code=m.code; }
      }
      return code;
    }
    let best=-Infinity, code;
    for(const m of [...list,null]) {
      const t=copy(s);
      apply(t,m);
      const v=position(t,side,w)+(t.p===s.p?w.bonus:0);
      if(v>best) { best=v; code=m?m.code:STAY; }
    }
    return code;
  }
  const choose=(s,level,random=Math.random)=>pick(s,Levels.gear('pachisi',level,random),random);
   
  const accepts=(s,side)=>position(s,side)<-12;
   
  function agree(s) { if(over(s)) return false; s.draw=true; return true; }

   
  function luck(seed) {
    let a=seed|0;
    return ()=>{ a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
  }
   
  function daily(seed) {
    const random=luck(seed), s=start();
    s.opening=null; s.out=[1,1,1,1];
    for(let bad=true;bad;) {
      const at=[0,1].map(()=>[0,1].map(()=>OUT+4+Math.floor(random()*54)));
      s.b=[0,1,2,3].flatMap(c=>[HOME,HOME,...at[c>>1]]);
      bad=s.b.some((d,i)=>d<HOME && rivals(s.b,i>>2,square(i>>2,d)).length);
    }
    return s;
  }
   
  function cast(seed,side,n) {
    const random=luck(seed*4+1+side);
    for(;n>0;n--) random();
    return Math.floor(random()*64);
  }
  return {values,chance,OUT,GATE,HOME,RING,STAY,grace,mouths,value,square,castle,start,done,homes,rivals,moves,legal,roll,play,mayDraw,trail,position,pick,choose,accepts,agree,luck,daily,cast,over,weights};
})();
if(typeof module==='object') module.exports=Pachisi;
 
 
var PachisiBoard=(()=>{
  const turn=([x,y],k)=>k?turn([y,18-x],k-1):[x,y];
   
  function cell(square) {
    if(square>=100) return turn([9,10+square%10],Math.floor((square-100)/10));
    const i=square%17;
    return turn(!i?[9,18]:i<9?[10,19-i]:[2+i,10],Math.floor(square/17));
  }
   
  const at=n=>(80+96*n)/18.88;
  const place=([x,y])=>'left:'+at(x).toFixed(2)+'%;top:'+at(y).toFixed(2)+'%';
  const names=['yellow','red','black','green'];
  const pawn=c=>'/img/pachisi-'+names[c]+'.webp';
   
  const home=(c,k)=>turn([[9,10.16],[8.28,10.2],[9.72,10.2],[9,9.56]][k],c);
  const castles=Array.from({length:68},(_,i)=>i).filter(i=>[0,4,13].includes(i%17));
  return {cell,turn,place,at,names,pawn,home,castles};
})();
if(typeof module==='object') module.exports=PachisiBoard;
(()=>{
  const C=Pachisi, B=PachisiBoard, $=id=>document.getElementById(id), board=$('board'), T=JSON.parse($('cfg').textContent).t;
  const key='solicards-pachisi-'+Soli.edition;
  const read=(k,d)=>{ try { return JSON.parse(Soli.store.getItem(k))??d; } catch { return d; } };
  const write=(k,v)=>{ try { Soli.store.setItem(k,JSON.stringify(v)); } catch {} };
  const say=(text,...x)=>text.replaceAll('{}',()=>x.shift());
  const quiet=matchMedia('(prefers-reduced-motion: reduce)');
  const look=read('solicards-look',{}), day=$('day');
   
  let s, daily, timer, settled, chosen, hint, refused, level=read(key+'-opt',2);
  $('end').querySelector('.fan')?.remove();
  const mine=()=>!C.over(s) && (Friends.active?Friends.mine:!(s.p%2));
  const color=c=>T.colors[c], half=side=>C.homes(s,side)+C.homes(s,side+2);
  const picture=c=>'<img src="'+B.pawn(c)+'" alt="" draggable="false">';

  board.innerHTML='<div class="pcField"><img class="pcCloth" src="/img/pachisi-cloth.webp" alt="" draggable="false"><div class="pcMarks"></div><div class="pcMen"></div><div class="pcHomes"></div>'+
    [0,1,2,3].map(c=>'<section class="pcWait pcWait'+c+'"></section>').join('')+'</div>'+
    '<div class="pcPanel"><div class="pcHand"><button class="pcShells" id="pcShells"></button><div class="pcActs"></div></div>'+
    '<div class="pcNote" role="status"></div>'+
    '<table class="pcKey"><tr><th>'+T.up+'</th>'+C.values.map((_,i)=>'<td>'+i+'</td>').join('')+'</tr>'+
    '<tr><th>'+T.steps+'</th>'+C.values.map(n=>'<td'+(C.grace(n)?' class="more"':'')+'>'+n+'</td>').join('')+'</tr></table></div>';
  const part=name=>board.querySelector('.'+name);
   
  const lean=[-13,8,-5,12,-9,6];
  const shells=mask=>lean.map((a,i)=>'<img src="/img/pachisi-'+(mask>>i&1?'mouth':'back')+'.webp" alt="" draggable="false" style="rotate:'+a+'deg">').join('');

   
  function did(l) {
    const c=color(l.by);
    if(l.stuck) return say(T.stuck,c,l.n);
    if(l.stay) return say(T.stayed,c,l.n);
    if(l.i==null) return say(T.threw,c,l.n);
    if(l.take.length) return say(T.caught,c,[...new Set(l.take.map(i=>color(i>>2)))].join(' + ')+(l.take.length>1?' ×'+l.take.length:''));
    return l.to===C.HOME?say(T.gotHome,c):say(T.moved,c,l.n);
  }
  function words(can,moves) {
     
    const l=s.last, c=color(s.p), told=l && !Friends.active?did(l):'';
    if(s.winner!=null) return [closing(),''];
    if(s.draw) return [T.agreed,''];
    if(s.opening) {
      if(s.opening.length===2) return [T.tie,told];
      return [T.high,told];
    }
    if(l?.first) return [say(T.first,c),color(0)+' '+l.first[0]+' · '+color(1)+' '+l.first[1]];
    if(s.cast) {
      const more=l && !l.stuck && l.again && l.by===s.p || l?.stuck && l.again;
      return [refused?T.refused:more?say(T.more,c):say(T.turn,c),told];
    }
    if(!can) return [say(T.threw,c,s.n),''];
    return [say(T.move,c,s.n),chosen!=null?T.fork:moves.some(m=>!m.from)?T.enter:T.pick];
  }
  const closing=()=>say(T.lastHome,T.teams[s.winner])+' '+say(T.others,T.teams[1-s.winner],half(1-s.winner));

  function paint(motion) {
    const over=C.over(s), can=mine(), moves=can?C.legal(s):[], l=s.last||{}, c=s.p;
    board.dataset.turn=over?'end':can?'me':'other';
     
    const alone=!Friends.active;
    Computer.free(alone && (can || over),alone && can && !s.cast);
    const path=l.i!=null?C.trail(l.by,l):[];
    const put=(cl,sq,more='',tag='i')=>'<'+tag+' class="'+cl+'" style="'+B.place(B.cell(sq))+'"'+more+'></'+tag+'>';
    let marks='';
    if(path.length) {
      if(l.from) marks+=put('pcStep pcFrom',C.square(l.by,l.from));
      marks+=path.filter(d=>d<C.HOME).map(d=>put('pcStep'+(d===l.to?' pcLast':''),C.square(l.by,d))).join('');
    }
     
    const shown=chosen==null?moves:moves.filter(m=>m.from===chosen);
    const rings=new Map();
    for(const m of shown) {
      const k=m.to===C.HOME?'home':C.square(c,m.to);
      if(!rings.has(k) || rings.get(k).again) rings.set(k,m);
    }
    for(const [k,m] of rings) {
      const spot=k==='home'?B.place(B.turn([9,10],c)):B.place(B.cell(k));
      marks+='<button class="pcRing'+(m.take.length?' hit':'')+(hint===m.code?' tip':'')+'" style="'+spot+'" data-code="'+m.code+'" aria-label="'+color(c)+' '+m.from+' → '+m.to+'"></button>';
    }
    part('pcMarks').innerHTML=marks;
     
    const groups=new Map();
    s.b.forEach((d,i)=>{ if(d && d!==C.HOME) { const k=(i>>2)*100+d; groups.set(k,(groups.get(k)||0)+1); } });
    const cells=new Map();
    for(const [k,n] of groups) {
      const who=Math.floor(k/100), d=k%100, sq=C.square(who,d);
      if(!cells.has(sq)) cells.set(sq,[]);
      cells.get(sq).push({who,d,n});
    }
    let men='', rim='', foot='';
    for(const [sq,list] of cells) list.forEach(({who,d,n},j)=>{
      const go=who===c && moves.some(m=>m.from===d), [x,y]=B.cell(sq), back=d>C.GATE;
      const spot=B.place([x+(j-(list.length-1)/2)*.52,y]);
      const label=color(who)+(n>1?' ×'+n:'')+' · '+d+'/'+C.HOME;
       
      if(go) { rim+='<i class="pcRim'+(chosen===d || hint!=null && Math.floor(hint/2)===d?' on':'')+'" style="'+spot+'"></i>'; foot+='<i class="pcFoot" style="'+spot+'"></i>'; }
      men+='<'+(go?'button data-from="'+d+'"':'span')+' class="pcPawn'+(back?' homeward':'')+(list[j+1]?' beside':'')+(go?' go':'')+(go && chosen===d?' on':'')+(go && hint!=null && Math.floor(hint/2)===d?' tip':'')+
        '" data-who="'+who+'" data-at="'+d+'" style="'+spot+';z-index:'+(10+2*Math.round(y)+(n>1))+'"'+(go?' aria-label="'+label+'"':' role="img" aria-label="'+label+'"')+'>'+
        picture(who)+(n>1?'<b>'+n+'</b>':'')+'</'+(go?'button':'span')+'>';
    });
    part('pcMen').innerHTML=men;
    part('pcMarks').insertAdjacentHTML('beforeend',rim+foot);
    part('pcHomes').innerHTML=[0,1,2,3].map(w=>Array.from({length:C.homes(s,w)},(_,k)=>
      '<span style="'+B.place(B.home(w,k))+'">'+picture(w)+'</span>').join('')).join('');
    for(let w=0;w<4;w++) {
      const n=s.b.slice(4*w,4*w+4).filter(d=>!d).length, enter=w===c && moves.some(m=>!m.from);
      const box=part('pcWait'+w), line=('<i>'+picture(w)+'</i>').repeat(n);
      box.classList.toggle('active',w===c && !over);
      box.innerHTML='<'+(enter?'button data-from="0" aria-label="'+color(w)+' · '+T.start+'"':'div')+' class="pcLine'+(enter?' go':'')+(enter && hint!=null && hint<2?' tip':'')+'">'+line+'</'+(enter?'button':'div')+'>'+
        '<p><strong>'+(Friends.active?color(w):w%2?T.cpu:T.you)+'</strong><span>'+T.home+' <b>'+C.homes(s,w)+'</b>/4</span></p>';
    }
     
    const cast=can && s.cast, shell=$('pcShells'), mask=s.mask??22;
    shell.innerHTML=shells(mask);
    shell.disabled=!cast;
    shell.setAttribute('aria-label',s.mask==null?T.cast:T.up+' '+C.mouths(mask)+' · '+T.steps+' '+C.value(mask));
    const offer=can && !Friends.active && !daily && C.mayDraw(s,0) && !refused;
    part('pcActs').innerHTML=(cast?'<button id="pcCast">'+T.cast+'</button>':can?'<button id="pcStay"'+(hint===C.STAY?' class="tip"':'')+'>'+T.stay+'</button>':'');
    const [big,small]=words(can,moves);
    part('pcNote').innerHTML='<strong>'+big+'</strong><span>'+small+(cast && offer?' <button id="pcDraw">'+T.offer+'</button>':'')+'</span>';
    const now=s.mask==null?-1:C.mouths(mask);
    board.querySelectorAll('.pcKey tr').forEach(row=>row.querySelectorAll('td').forEach((cell,i)=>cell.classList.toggle('now',i===now)));
    $('hint').disabled=!can || !!cast;
    return motion && !quiet.matches?move(l,path):0;
  }
   
  function move(l,path) {
    if(l.i==null && !l.stay) {
      part('pcShells').querySelectorAll('img').forEach((img,i)=>img.animate(
        [{translate:(i%2?9:-7)+'px -26px',transform:'rotate('+(i%2?-260:220)+'deg) scale(1.2)'},{translate:'0 3px',transform:'none',offset:.8},{translate:'0 0',transform:'none'}],
        {duration:Computer.delay(330+i*38),easing:'ease-out'}));
      return Computer.delay(560);
    }
    if(!path.length) return 0;
    const width=part('pcField').clientWidth, px=n=>B.at(n)/100*width, time=Computer.delay(Math.min(760,170+path.length*62));
    const spot=d=>d===C.HOME?B.home(l.by,C.homes(s,l.by)-1):B.cell(C.square(l.by,d));
    const el=l.to===C.HOME?[...part('pcHomes').children].filter(e=>e.innerHTML.includes(B.names[l.by])).at(-1)
      :part('pcMen').querySelector('[data-who="'+l.by+'"][data-at="'+l.to+'"]');
    const [x,y]=spot(l.to);
     
    const count=el.querySelector('b');
    if(count) {
      const rest=el.cloneNode(true), n=+count.textContent-1;
      rest.removeAttribute('data-from'); rest.classList.remove('go'); rest.inert=true;
      if(n>1) rest.querySelector('b').textContent=n; else rest.querySelector('b').remove();
      el.before(rest); el.classList.add('alone');
      setTimeout(()=>{ rest.remove(); el.classList.remove('alone'); },time);
    }
    const stops=[l.from?B.cell(C.square(l.by,l.from)):[9,9],...path.map(spot)];
    el.classList.add('walk');
    el.animate(stops.map(([a,b])=>({translate:(px(a)-px(x))+'px '+(px(b)-px(y))+'px'})),{duration:time,easing:'ease-in-out'});
    setTimeout(()=>el.classList.remove('walk'),time);
    const field=part('pcField').getBoundingClientRect();
    for(let w=0;w<4;w++) {
      const n=l.take.filter(i=>i>>2===w).length, line=[...part('pcWait'+w).querySelectorAll('img')].slice(n?-n:9);
      for(const img of line) {
        const r=img.getBoundingClientRect();
        img.animate([{translate:(field.left+px(x)-r.left-r.width/2)+'px '+(field.top+px(y)-r.top-r.height/2)+'px',scale:'.62'},{translate:'0 0',scale:'1'}],
          {delay:time,duration:Computer.delay(420),easing:'ease-in-out',fill:'backwards'});
      }
    }
    return time+(l.take.length?Computer.delay(420):0);
  }
  function save() {
    if(daily) write(daily.key,{day:daily.date,s,n:daily.n,turns:daily.turns});
    else write(key,s);
  }
  function finish() {
    const won=s.winner===0, line=s.draw?T.agreed:closing();
    $('endh').textContent=s.draw?T.draw:won?T.won:T.lost;
    $('endb').textContent=line;
    $('endgo').textContent=daily?T.backGame:T.again;
    if(daily) Soli.finish('pachisi',daily.date);
    EndShow.review(T,line,{won,anchor:part('pcHand')});
  }
  function update(motion) {
    clearTimeout(timer); clearTimeout(settled);
    chosen=hint=null;
    const wait=paint(motion);
    if(Friends.active) return wait;
    save();
    if(C.over(s)) { if(wait) settled=setTimeout(finish,wait); else finish(); }
    else if(!mine()) timer=Computer.schedule(()=>go(s.cast?null:C.choose(s,daily?2:level,daily?C.luck(daily.seed*4+3+daily.turns):Math.random)),wait/Computer.delay(1)+(s.cast?480:560),true);
  }
   
  function go(code) {
    if(Friends.active) return code==null?Friends.roll():Friends.play(code);
    const side=s.p%2;
    if(code==null) C.roll(s,daily?C.cast(daily.seed,side,daily.n[side]++):Math.floor(Math.random()*64));
    else if(!C.play(s,code)) return;
    if(!side && code!=null) Soli.moved?.();
    if(daily) daily.turns++;
    if(code===C.STAY || !side) refused=false;
    update(true);
  }
   
  function near(e) {
    const field=part('pcField').getBoundingClientRect(), reach=Math.max(26,field.width/19*1.5);
    let best, least=reach;
    for(const b of part('pcField').querySelectorAll('.pcRing,.pcPawn[data-from]')) {
      const r=b.getBoundingClientRect(), d=Math.hypot(r.left+r.width/2-e.clientX,r.top+r.height/2-e.clientY);
      if(d<least) { least=d; best=b; }
    }
    return best;
  }
  part('pcField').onclick=e=>{
    if(!mine() || s.cast) return;
    const b=e.target.closest('.pcLine[data-from]') || e.detail && near(e) || e.target.closest('[data-from],[data-code]');
    if(!b) { if(chosen!=null) { chosen=null; paint(); } return; }
    if(b.dataset.code) return go(+b.dataset.code);
    const from=+b.dataset.from, ways=C.legal(s).filter(m=>m.from===from);
    if(ways.length===1) return go(ways[0].code);
    chosen=from; hint=null; paint();
    if(!e.detail) part('pcRing')?.focus({preventScroll:true});
  };
   
  let thrown=-1e4;
  part('pcPanel').onclick=e=>{
    const b=e.target.closest('button');
    if(!b || b.disabled || !mine()) return;
    if(b.id==='pcCast' || b.id==='pcShells') { thrown=e.timeStamp; if(!Friends.active) Soli.played(); go(); if(!e.detail) focus(); }
    else if(b.id==='pcStay') { if(e.timeStamp-thrown<700) return; go(C.STAY); if(!e.detail) focus(); }
    else if(b.id==='pcDraw') {
      if(C.accepts(s,1)) { Soli.moved?.(); C.agree(s); update(); }
      else { refused=true; paint(); }
    }
  };
   
  const focus=()=>requestAnimationFrame(()=>(board.querySelector('.pcPawn.go,.pcLine.go') || $('pcCast') || $('pcStay'))?.focus({preventScroll:true}));
  $('hint').onclick=()=>{
    if(!mine()) return;
    hint=C.pick(s,3); chosen=null; paint();
    Soli.hintFocus(board.querySelector('.pcRing.tip') || $('pcStay'));
  };
  function fresh() {
    EndShow.reset(); Computer.reset(); Computer.forget();
    $('end').hidden=true; board.closest('.desk').inert=false;
    refused=false; s=C.start(); update();
  }
  const back=()=>location.assign(location.pathname);
  $('new').onclick=()=>C.over(s) || !s.last?fresh():Soli.confirmNew(T,fresh);
  $('endgo').onclick=()=>daily?back():fresh();
  $('opt').value=level;
  $('opt').onchange=()=>write(key+'-opt',level=+$('opt').value);
  const sty=$('sty'), dress=()=>document.documentElement.dataset.table=look.table||'green';
  sty.innerHTML='<div data-row="table">'+['green','blue','wine','night'].map(v=>'<button class="sw sw-table" data-v="'+v+'" aria-label="'+T.styles[v]+'"></button>').join('')+'</div>';
  sty.onclick=({target:b})=>{
    if(b===sty) sty.close();
    if(b.dataset.v) { look.table=b.dataset.v; write('solicards-look',look); dress(); }
  };
  $('style').onclick=()=>sty.showModal();
  if($('pachisiPrint')) $('pachisiPrint').onclick=()=>window.print();
  const linked=new URLSearchParams(location.search).has('daily');
  const challenge=day && Soli.challenge(T,null,()=>({started:!!daily && !!s.last && !C.over(s),resume:back}));
  if(day) day.onclick=()=>location.assign(Soli.dailyQuery(Soli.dealDate()));
  function openDay() {
    const date=Soli.dealDate(), name='solicards-daily-pachisi-'+date;
    daily={date,key:name,seed:+date.replace(/-/g,''),n:[0,0],turns:0};
    Soli.store.register(name,v=>v?.day===date && v.s?.b?.length===16 && v.n?.length===2);
    const saved=read(name);
    s=saved?.s||C.daily(daily.seed);
    Soli.round?.(s.last);
    if(saved) { daily.n=saved.n; daily.turns=saved.turns; }
    challenge(date);
    for(const id of ['opt','friend-start']) if($(id)) $(id).hidden=true;
    $('new').onclick=back; Soli.write($('new'),T.backGame);
    update();
  }
  dress();
   
  Computer.undo(()=>daily?{s,n:daily.n,turns:daily.turns}:{s},was=>{
    EndShow.reset(); $('end').hidden=true; board.closest('.desk').inert=false;
    if(daily) { daily.n=was.n; daily.turns=was.turns; }
    s=was.s; refused=false; update();
  });
  Friends.mount(C,{},(state,step)=>{
    clearTimeout(timer);
    if(!state) return 0;
    s=state;
    return update(!!step)/Computer.delay(1)+(s.cast?380:620);
  },state=>state.last?did(state.last):'',T.teams,null,()=>closing());
  Friends.solo(()=>{
    if(day && linked) return openDay();
    s=read(key); if(s?.b?.length!==16) s=C.start();
    Soli.round?.(s.last);
    update();
  });
})();
