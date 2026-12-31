 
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
 
const CardDeal = (rand) => {
  function shuffle(a) {
    for (let i=a.length-1;i>0;i--) { const j=Math.floor(rand()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; }
    return a;
  }
  function deal(stock, hand, seats, count) {
    for (let i=0; i<count; i++) hand[seats[i % seats.length]].push(stock.pop());
  }
  function leaders(scores) {
    const top=Math.max(...scores);
    return scores.map((_,p)=>p).filter(i=>scores[i]===top);
  }
  function finish(S, scores, over=true) {
    const winners=leaders(scores);
    S.result={winner:winners.length===1?winners[0]:-1,winners,over};
  }
  function collect(S,p,group,size) {
    const counts=[], made=[];
    for (const card of S.hand[p]) {
      const set=group(card);
      counts[set]=(counts[set]||0)+1;
    }
    counts.forEach((count,set)=>{
      if (count!==size) return;
      made.push(set);
      S.books?.[p].push(set);
      S.points[p]++;
    });
    if (made.length) S.hand[p]=S.hand[p].filter(c=>counts[group(c)]!==size);
    return made;
  }
  return {shuffle,deal,leaders,finish,collect};
};
if (typeof module === 'object') module.exports = CardDeal;
 
 
 
 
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
 
var Pack = (() => {
  let rand = Math.random;
  const range = n => Array.from({length:n}, (_,i) => i), rank = c => c % 13, red = c => Math.floor(c / 13) % 2;
  const pick = a => a[Math.floor(rand()*a.length)];
  const {shuffle,deal,leaders,finish,collect} = (typeof CardDeal === 'undefined' ? require('./card-deal.js') : CardDeal)(()=>rand());
  function start(g, options={}, prev) {
    const o = {players:g==='gofish' || g==='finshed'?3:2, size:15, target:25, ...options}, n=o.players, stock=shuffle(range(52));
    const dealer=g==='gofish' && o.swedish && o.opening ? n-1 : Math.floor(rand()*n), turn=(dealer+1)%n, seats=range(n);
    if (o.swedish) delete o.opening;
    const S={g,o,turn,stock,hand:seats.map(()=>[]),points:seats.map(()=>0),history:[],moves:0};
    if (g==='finshed') return openShed(S,dealer);
    if (g==='speed') {
      S.totals=prev?.totals.slice() || [0,0];
      S.draw=seats.map(()=>stock.splice(0,o.size));
      S.hand=S.draw.map(d=>d.splice(0,5));
      S.piles=[[],[]]; S.ready=false; return S;
    }
    const size=g==='gofish' && n>(o.swedish || o.allBooks?3:2) ? 5 : 7;
    deal(stock,S.hand,seats.map(i=>(turn+i)%n),size*n);
    if (g==='gofish') { S.books=seats.map(()=>[]); seats.forEach(p=>books(S,p)); }
    else S.piles=range(8).map(i=>i<4?[stock.pop()]:[]);
    return S;
  }
   
  const winners=S=>S.result.winners ?? (S.result.winner>=0 ? [S.result.winner] :
    leaders(S.g==='kings' ? S.hand.map(h=>-h.length) : S.points));
  const outcome=S=>S.result.draw ? 0 : S.result.winner===0 ? 1 : winners(S).includes(0) ? 0 : -1;
  const remove=(a,c)=>a.splice(a.indexOf(c),1);
   
  const fits=(a,b)=>[1,12].includes(Math.abs(rank(a)-rank(b)));
  const moves=(h,t)=>h.flatMap(c=>t.flatMap((x,i)=>fits(c,x)?[{c,i}]:[]));
  const plays=(S,p)=>moves(S.hand[p],S.piles.map(a=>a.at(-1)));
  const blocked=S=>!plays(S,0).length && !plays(S,1).length;
   
   
   
   
  const pace=Levels.wrap('speed',gear=>gear>2?930:2400,()=>rand(),0);
  function speed(S,p,{c,i,flip}) {
    if (flip) {
      if (!blocked(S)) return false;
      if (S.stock.length<2) {
        for (const a of S.piles) S.stock.push(...a.splice(0,a.length-1));
        shuffle(S.stock);
      }
      S.piles.forEach(a=>a.push(S.stock.pop())); S.ready=true;
    } else {
      const h=S.hand[p];
      if (!h.includes(c) || !fits(c,S.piles[i]?.at(-1))) return false;
      S.piles[i].push(c); remove(h,c);
      if (S.draw[p].length) h.push(S.draw[p].pop());
      if (!h.length) {
        S.points[p]=S.hand[1-p].length+S.draw[1-p].length;
        S.totals[p]+=S.points[p]; finish(S,S.totals,S.totals[p]>=S.o.target);
      }
    }
    return true;
  }
  function race(S,p,l) {
    const h=S.hand[p], t=S.piles.map(a=>a.at(-1)), a=moves(h,t);
    if (!a.length) return null;
    if (l===1) return pick(a);
     
    function depth(hand,t,m,left) {
      const rest=hand.filter(c=>c!==m.c), tops=t.slice(); tops[m.i]=m.c;
      const next=moves(rest,tops);
      return left && next.length ? 1+Math.max(...next.map(x=>depth(rest,tops,x,left-1))) : .01*next.length;
    }
    return best(a,m=>depth(h,t,m,l===3?4:0));
  }
  function best(a,score) {
    let high=-Infinity, out;
    for (const m of a) { const v=score(m); if (v>high) { high=v; out=m; } }
    return out;
  }
   
  const count=(h,r)=>h.filter(c=>rank(c)===r).length;
  const books=(S,p)=>collect(S,p,rank,4);
  function lakeTurn(S,event,draw) {
    const {p,q,n}=event;
     
    event.hit=!!S.o.matching && event.hit;
    event.noDraw=!n && draw==null;
    event.refilled=[];
    if (!n && !event.hit) S.turn=S.o.clockwise ? (p+1)%S.hand.length : q;
    for (const seat of [q,p]) {
      const h=S.hand[seat];
      if (h.length || !S.stock.length) continue;
      while (h.length<7 && S.stock.length) h.push(S.stock.pop());
      const made=books(S,seat);
      event.refilled.push({seat,made});
    }
    if (S.books.flat().length===13) finish(S,S.points);
    else while (!S.hand[S.turn].length) S.turn=(S.turn+1)%S.hand.length;
    return true;
  }
  function fish(S,p,{q,r}) {
    if (q===p || !S.hand[q]?.length || !count(S.hand[p],r)) return false;
    const got=S.hand[q].filter(c=>rank(c)===r);
    S.hand[q]=S.hand[q].filter(c=>rank(c)!==r);
    const c=got.length?null:S.stock.pop(), hit=c!=null && rank(c)===r;
    S.hand[p].push(...got);
    if (c!=null) S.hand[p].push(c);
    const event={p,q,r,n:got.length,hit,made:books(S,p)};
    S.history.push(event);
    if (S.o.swedish) return lakeTurn(S,event,c);
    if (!S.o.allBooks && (!S.stock.length || S.hand.some(h=>!h.length))) {
      finish(S,S.points);
      return true;
    }
    if (!got.length && !hit) S.turn=(p+1)%S.o.players;
    if (S.o.allBooks) {
      event.noDraw=!got.length && c==null;
      event.refilled=[];
      for (const seat of [q,p]) if (!S.hand[seat].length && S.stock.length) {
        S.hand[seat].push(S.stock.pop());
        event.refilled.push(seat);
      }
      if (S.hand.every(h=>!h.length)) finish(S,S.points);
      else while (!S.hand[S.turn].length) S.turn=(S.turn+1)%S.o.players;
    }
    return true;
  }
  function ask(S,p,l) {
    const h=S.hand[p], ranks=[...new Set(h.map(rank))], others=range(S.o.players).filter(q=>q!==p && S.hand[q].length);
    if (l===1) {
       
      const last=S.history.at(-1), own=S.history.findLast(e=>e.p===p), all=others.flatMap(q=>ranks.map(r=>({q,r})));
      if (last && others.includes(last.p) && ranks.includes(last.r) && rand()<.3) return {q:last.p,r:last.r};
      return pick(all.length>1 ? all.filter(m=>m.q!==own?.q || m.r!==own.r) : all);
    }
     
     
    const n=S.hand.length, table=v=>S.hand.map(()=>Array(13).fill(v)), sum=a=>a.reduce((x,y)=>x+y,0), known=table(0), fresh=table(n>2?5:7);
    for (const e of l>=3?S.history:S.history.slice(-[7,4,3][n-2])) {
      known[e.q][e.r]=fresh[e.q][e.r]=0;
      known[e.p][e.r]=Math.max(known[e.p][e.r],1)+e.n+Number(e.hit);
      if (!e.n && !e.hit && !e.noDraw) fresh[e.p]=fresh[e.p].map((x,r)=>x+Number(r!==e.r));
      for (const r of e.made) known[e.p][r]=fresh[e.p][r]=0;
       
      for (const q of e.refilled || []) { known[q].fill(0); fresh[q]=Array(13).fill(1); }
    }
    const dark=S.hand.map((a,q)=>Math.max(0,a.length-sum(known[q]))), unseen=S.stock.length+sum(others.map(q=>dark[q]));
    return best(others.flatMap(q=>ranks.map(r=>({q,r}))),({q,r})=>{
      const own=count(h,r), k=known[q][r], left=Math.max(0,4-own-sum(others.map(o=>known[o][r])));
      const chance=k?1+k*.05:1-(1-Math.min(1,left/Math.max(1,unseen)))**Math.min(fresh[q][r],dark[q]);
      if (l===4) {
         
         
        const next=others.reduce((a,j)=>a+(j===q?0:known[j][r]),0);
        const closes=own+k>=4;
        const ends=!S.o.allBooks && k===S.hand[q].length;
        if (ends && S.points[p]+Number(closes)<Math.max(...S.points)) return -1;
        if (k) return 10+4*Number(closes)+next+k*.25;
        return chance*(own+next+1)+rand()*.01;
      }
      return chance*(1+own*.8+(own+Math.max(k,1)>3?3:0))+rand()*.02;
    });
  }
   
  const down=(c,x)=>rank(c)+1===rank(x) && red(c)!==red(x);
  function corners(h,a) {
    const out=[];
    for (let i=0;i<8;i++) {
      const x=a[i].at(-1);
      const ok=c=>x==null ? i<4 || rank(c)===12 : down(c,x);
      for (const c of h) if (ok(c)) out.push({c,i});
      for (let j=0;j<4;j++) if (a[j].length && (x!=null || i>=4) && ok(a[j][0])) out.push({j,i});
    }
    return out;
  }
  function kings(S,p,m) {
    const h=S.hand[p], a=S.piles, all=corners(h,a);
    if (m.end) {
      if (all.some(x=>x.c!=null)) return false;
      if (S.stock.length) h.push(S.stock.pop());
      S.turn=(p+1)%S.o.players;
      if (!S.stock.length && S.hand.every(b=>!corners(b,a).length)) finish(S,S.hand.map(b=>-b.length));
    } else {
      if (!all.some(x=>x.c===m.c && x.i===m.i && x.j===m.j)) return false;
      if (m.j!=null) a[m.i].push(...a[m.j].splice(0));
      else { remove(h,m.c); a[m.i].push(m.c); }
      if (!h.length) { S.points[p]=1; finish(S,S.points); }
    }
    return true;
  }
  function build(S,p,l) {
    const h=S.hand[p], a=S.piles, all=corners(h,a);
    if (!all.length) return {end:true};
    if (l===1) {
       
      const cards=all.filter(m=>m.c!=null && (rank(m.c)!==12 || m.i>=4));
      return pick(cards) || (S.stock.length && rand()<.6 ? {end:true} : pick(all));
    }
    if (l===2) return all.find(m=>m.c!=null && (a[m.i].length || m.i>=4)) || all.find(m=>m.c!=null) || (S.stock.length && rand()<.2?{end:true}:all[0]);
     
    let budget=l===4?1800:450;
    function search(h,a,d) {
      let value=-100*h.length - a.reduce((n,b,i)=>n+(b.length?rank(b.at(-1))*.1:i<4?5:0),0), move;
      if (h.length && d && --budget>0) {
        const first=a.findIndex(b=>!b.length), corner=a.findIndex((b,i)=>i>=4 && !b.length);
        const opts=corners(h,a).filter(m=>a[m.i].length || m.i===corner || (m.i===first && rank(m.c)!==12));
        opts.sort((x,y)=>Number(y.c!=null)-Number(x.c!=null) || y.i-x.i);
        for (const m of opts) {
          const b=a.slice(), hand=m.c==null?h:h.filter(c=>c!==m.c);
          b[m.i]=a[m.i].concat(m.c??a[m.j]); if (m.j!=null) b[m.j]=[];
          const v=search(hand,b,d-1).value-.1;
          if (v>value) { value=v; move=m; }
          if (value>-90 || budget<=0) break;
        }
      }
      return {value,move};
    }
    return search(h,a,l===4?11:7).move || all.find(m=>m.c!=null) || (S.stock.length?{end:true}:all[0]);
  }
   
  const value=c=>3+(c+11)%13;
  const court=v=>v>=11 && v<=13;
  const special=v=>v===10 || v===14;
  function openShed(S,dealer) {
    const n=S.hand.length;
    for (const batch of [2,2,1]) for (let i=1;i<=n;i++)
      for (let j=0;j<batch;j++) S.hand[(dealer+i)%n].push(S.stock.pop());
    const opening=Math.min(...S.hand.flat().map(value));
    let most=0;
    for (let i=1;i<=n;i++) {
      const p=(dealer+i)%n, size=S.hand[p].filter(c=>value(c)===opening).length;
      if (size>most) { S.turn=p; most=size; }
    }
    return Object.assign(S,{dealer,opening,pile:[],removed:[],order:[],seen:{}});
  }
  function shedFits(v,top) {
    if (!top) return true;
    if (special(top)) return top===v;
    if (v<top) return false;
    if (v===14) return court(top);
    return !court(v) || top>=7;
  }
  const singles=(S,v)=>S.o.single && (court(v) || v>=14);
  function groups(S,p) {
    const rows=[];
    for (const c of S.hand[p]) (((o$,k$,v$)=>o$[k$] ?? (o$[k$]=v$()))(rows,value(c),()=>([]))).push(c);
    return rows.filter(Boolean).filter(a=>S.opening ? value(a[0])===S.opening : shedFits(value(a[0]),S.pile.length && value(S.pile.at(-1))));
  }
  function clears(S,v,n) {
    if (special(v) && (S.pile.length ? value(S.pile.at(-1))!==v : S.o.selfClear)) return true;
    return n===4 || (S.pile.length>=4-n && S.pile.slice(n-4).every(c=>value(c)===v));
  }
  function shed(S,p,m) {
    const h=S.hand[p], top=S.pile.length && value(S.pile.at(-1));
    let cards=m.cards, take=m.take;
    if (m.flip || take) {
      if (cards || S.opening || (take && (!top || m.flip)) || (m.flip && !S.stock.length)) return false;
      cards=m.flip?[S.stock.pop()]:[];
      take=take || !shedFits(value(cards[0]),top);
    } else {
      if (!Array.isArray(cards) || !cards.length || new Set(cards).size!==cards.length) return false;
      const v=value(cards[0]);
      if (!cards.every(c=>h.includes(c) && value(c)===v) || !shedFits(v,top)) return false;
      if (singles(S,v) && cards.length>1) return false;
      if (S.opening && (v!==S.opening || !singles(S,v) && cards.length!==h.filter(c=>value(c)===v).length)) return false;
      for (const c of cards) remove(h,c);
    }
    S.opening=null;
    const clear=!take && clears(S,value(cards[0]),cards.length);
    S.pile.push(...cards);
    S.last={p,cards,flip:!!m.flip,take:!!take,clear,run:S.pile.slice(-4)};
    if (take || clear) (take?h:S.removed).push(...S.pile.splice(0));
    while (h.length<5 && S.stock.length) h.push(S.stock.pop());
    if (!h.length) S.order.push(p);
    if (S.order.length===S.hand.length-1) {
      S.result={winner:S.order[0],last:S.hand.findIndex(a=>a.length),over:true};
      return true;
    }
    if (!clear || !h.length) do S.turn=(S.turn+1)%S.hand.length; while (!S.hand[S.turn].length);
     
    const key=[S.stock.length,S.turn,...S.hand.map(a=>a.map(value).sort().join('.')),S.pile.map(value).join('.')].join('/');
    S.seen[key]=(S.seen[key]||0)+1;
    if (S.seen[key]>=3 || S.moves>=1199) S.result={winner:-1,winners:[],draw:true,over:true};
    return true;
  }
  function shedChoice(S,p,level) {
    const rows=groups(S,p), stock=S.stock.length;
    if (S.opening) return {cards:singles(S,S.opening)?rows[0].slice(0,1):rows[0]};
    const fallback=stock?{flip:true}:{take:true};
    if (!rows.length) {
       
      if (level===3 && stock>S.hand.length && S.pile.length<=3 && S.pile.some(c=>value(c)===15 || special(value(c)))) return {take:true};
      return fallback;
    }
    if (level===1) return {cards:[rows[0][0]]};
    const moves=rows.map(a=>singles(S,value(a[0]))?a.slice(0,1):a);
    const strength=a=>value(a[0]), cost=a=>strength(a)+(special(strength(a))?10:0);
    if (level===2) {
      moves.sort((a,b)=>cost(a)-cost(b));
      return {cards:moves[0]};
    }
    const left=S.hand.map(a=>a.length), h=S.hand[p];
    let next=(p+1)%left.length;
    while (!left[next]) next=(next+1)%left.length;
    const danger=left[next]<=2, early=stock>0, duel=left.filter(Boolean).length===2;
    const power=v=>special(v) || v===15;
    const score=a=>{
      const v=strength(a), clear=clears(S,v,a.length);
      if (!stock && a.length===h.length) return 100;
      if (clear && !early) return 50+a.length;
      if (danger && duel && (h.length<=3 || left[next]===1)) return (power(v)?20:v)+a.length;
      if (!early && v===15) return -28;
       
      return -v-(power(v)?20:0)+(a.length-1)*(early?2:3)+(clear?6:0);
    };
    moves.sort((a,b)=>score(b)-score(a));
    const a=moves[0], v=strength(a);
    if (S.pile.length && !danger && power(v)) {
      const pile=S.pile.map(value), extra=new Set(pile.filter(r=>!h.some(c=>value(c)===r))).size;
      const good=pile.filter(power).length;
      if (early && good && extra<=2 && h.length<9 && stock>left.length) return {take:true};
      if (early && v===15 && stock>left.length && pile.length<=2 && h.length<=5) return fallback;
    }
    if (v===15 && h.length>a.length && a.length>1 && !clears(S,v,a.length)) return {cards:a.slice(0,1)};
    if (!early && v===15 && h.length>a.length && !danger && S.pile.length===1 && value(S.pile[0])===15 && h.length<5) return {take:true};
    return {cards:a};
  }
  function play(S,p,m) {
    if (!m || S.result || (S.g!=='speed' && p!==S.turn)) return false;
    if (!({speed,gofish:fish,kings,finshed:shed})[S.g](S,p,m)) return false;
    S.moves++; return true;
  }
   
  function lakeAsk(hand,p,sizes,level,history) {
    const ranks=[...new Set(hand.map(rank))];
    const others=range(sizes.length).filter(q=>q!==p && sizes[q]);
    const choices=others.flatMap(q=>ranks.map(r=>({q,r})));
    if (level===1) return pick(choices);
    const known=sizes.map(()=>Array(13).fill(0));
    const draws=sizes.map(()=>Array(13).fill(Infinity));
    for (const e of level===2 ? history.slice(-4) : history) {
      known[e.q][e.r]=draws[e.q][e.r]=0;
      known[e.p][e.r]=Math.max(1,known[e.p][e.r])+e.n+Number(e.hit);
      if (!e.n && !e.hit && !e.noDraw) draws[e.p]=draws[e.p].map(x=>x+1);
      for (const r of e.made) known[e.p][r]=0;
      for (const {seat} of e.refilled || []) {
        known[seat].fill(0);
        draws[seat].fill(Infinity);
      }
    }
    return best(choices,({q,r})=>{
      const k=known[q][r];
      if (level===2) return Number(k>0)+rand()*.1;
      if (k) return 10+k+4*Number(k+count(hand,r)===4)+rand()*.1;
      const unknown=sizes[q]-known[q].reduce((a,b)=>a+b,0);
      return Math.min(unknown,draws[q][r])+rand()*.1;
    });
  }
  const standard=Levels.wrap(S=>S.g,(S,p,l)=>({speed:race,gofish:ask,kings:build})[S.g](S,p,l),()=>rand());
  function choose(S,p,l) {
    if (S.g==='finshed') return shedChoice(S,p,l);
    if (S.g==='gofish' && S.o.swedish)
      return lakeAsk(S.hand[p],p,S.hand.map(h=>h.length),l,l===1 ? undefined : S.history);
    return standard(S,p,l);
  }
  return {start,play,choose,groups,value,singles,winners,outcome,pace,plays,blocked,corners,rank,random:f=>{rand=f;}};
})();
if (typeof module === 'object') module.exports = Pack;
 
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
  const $=id=>document.getElementById(id), cfg=JSON.parse($('cfg').textContent), G=cfg.game, T=cfg.t;
  const KEY='solicards-'+G, RKEY=KEY+'-rules', OPTS=cfg.options, board=$('board'), deck=cfg.decks[0];
  const lake=G==='gofish' && T.swedish;
   
  if (lake) {
    const set=Soli.store.setItem.bind(Soli.store);
    Soli.store.setItem=(key,...args)=>{
      if (key.startsWith(KEY) || key==='solicards-look' || key==='solicards-computer-speed') return;
      return set(key,...args);
    };
  }
  Soli.watchStatus(board);
  const read=(k,d)=>{ if (lake) return d; try { return JSON.parse(Soli.store.getItem(k))??d; } catch { return d; } };
  const write=(k,v)=>{ try { Soli.store.setItem(k,JSON.stringify(v)); } catch {} };
  const rules={...Object.fromEntries(OPTS.map(o=>[o.id,o.def])),...read(RKEY,{}),...(lake?{swedish:true}:{})};
  const speed=G==='speed', fish=G==='gofish', shed=G==='finshed';
  const rank=Pack.rank, suit=c=>Math.floor(c/13), ranks=['A','2','3','4','5','6','7','8','9','10','J','Q','K'], suits=['♠︎','♥︎','♣︎','♦︎'];
  if (lake) [ranks[10],ranks[11],ranks[12],ranks[0]]=deck.letters;
  const label=c=>lake || shed ? deck.suits[suit(c)]+' '+deck.ranks[rank(c)].toLowerCase() : deck.order==='sr'?deck.suits[suit(c)]+deck.join+deck.ranks[rank(c)]:[deck.ranks[rank(c)],deck.of,deck.suits[suit(c)]].filter(Boolean).join(' ');
  const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
  const saved=read(KEY,{}), wins=saved.wins||[0,0];
  const arrived=Soli.arrivals(!lake);
  let S=saved.S, level=read(KEY+'-opt',2), timer, sel={}, who=1, note='', catchNote='', due=0;
  Soli.round?.(S?.moves);
  board.classList.add('pack');
  document.documentElement.style.setProperty('--back','url('+deck.back+')');
  const back='<span class="card"><i class="back"></i></span>';
  function card(c) {
    const s=suit(c),r=rank(c);
    return `<span class="card up ${s%2?'red':''} ${r>9?'pic':''}"><i class="face" style="--s:${s};--r:${r}"><b>${ranks[r]}</b><u>${suits[s]}</u><em>${suits[s]}</em></i></span>`;
  }
  const button=(k,v,html,on=false,lit=false,title='',more='')=>`<button data-${k}="${v}" class="${on?'chosen':''} ${lit?'lit':''} ${more}" ${title?'aria-label="'+esc(title)+'"':''}>${html}</button>`;
  const pile=n=>'<span class="stack">'+(n?back+'<strong>'+n+'</strong>':'')+'</span>';  
  const players = CardReview.seats(cfg,4,render);
   
  function handOf(p) {
    const h=S.hand[p], n=h.length, felt=board.clientWidth, crowd=S.hand.length-1;
    if (!n) return '';
    const open=!!S.result, phone=felt<620, cw=speed ? 44 : open ? phone ? 34 : 46 : fish ? phone ? 25 : 34 : phone ? 22 : 30;
    const books=fish ? S.books[p].length : 0, beside=books ? 18+13*books : 0;  
    const room=(open ? Math.min(felt-24,cw*7) : speed ? 112 : fish || !phone ? (felt-16)/crowd-14-beside : (felt-20)/crowd-80)-cw;
    const fan=Math.max(1.5,Math.min(cw*(open ? .52 : speed ? .34 : fish ? .3 : .24),room/Math.max(1,n-1)));
    const cards=open ? [...h].sort((a,b)=>rank(a)-rank(b)).map(card).join('') : back.repeat(n);
    return '<span class="held'+(open ? ' open' : '')+'" '+(open ? '' : 'aria-hidden="true" ')+'style="--cw:'+cw+'px;--fan:'+fan.toFixed(1)+'px">'+cards+'</span>';
  }
   
  const booksOf=p=>fish && !S.result && S.books[p].length ? '<span class="books">'+S.books[p].map(r=>card(r+13*(r%2))).join('')+'</span>' : '';
   
   
  const sorted=a=>a.slice().sort((x,y)=>Pack.value(x)-Pack.value(y) || x-y);
  function runOf(a) {
    let i=a.length-1;
    while (i>0 && rank(a[i-1])===rank(a.at(-1))) i--;
    return a.slice(i);
  }
  function shedTable(mine) {
    const w=board.clientWidth, small=w<600, seats=S.hand.length, last=S.last;
    const on=S.result?-1:S.turn, h=S.hand[0], selected=sel.cards||[], hint=sel.hint;
    const show=S.result && last?.clear ? last.run : S.pile;
    const run=runOf(show);
    if (S.result && last?.clear && run.length<show.length) run.unshift(show.at(-run.length-1));
    const crowded=h.length>12 && small;
    const width=small?(crowded?51:60):Math.max(58,Math.min(80,Math.floor((innerHeight-415)/4.2)));
    const cw=Math.min(width,Math.floor(w/5.5)), fan=Math.round(cw*.43);
    const name=p=>esc(T.names[p]), count=p=>S.hand[p].length||((S.order.indexOf(p)+1)+'.');
    const active=p=>p===on?'color:#ffd257;':'';
    const line=p=>'<strong style="display:block;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;'+active(p)+'">'+name(p)+'</strong>';
    const rivals=S.hand.slice(1).map((a,i)=>{
      if (S.result && a.length) return '<div hidden></div>';
      const p=i+1, width=(w-16)/(seats-1), size=small?(crowded?24:29):37;
      const gap=Math.min(size*.35,(width-size-10)/Math.max(1,a.length-1));
      const held='<span class="held" style="--cw:'+size+'px;--fan:'+gap+'px">'+(S.result?'':back.repeat(a.length))+'</span>';
      return '<div class="seat'+(p===on?' active':'')+'" style="flex-direction:column;gap:8px;min-width:0;flex:0 1 '+Math.min(185,width)+'px">'+
        (!S.result?held:'')+'<div style="width:100%;font-size:'+(small && seats===5?13:15)+'px;line-height:1.25">'+line(p)+count(p)+'</div></div>';
    }).join('');
    const news=arrived(h);
    function spread(cards,own) {
      if (!cards.length) return '';
      const hand=sorted(cards), parts=[], lines=[];
      const cols=Math.max(4,Math.floor((w-cw-22)/(small?18:26))+1);
      const size=hand.length>cols?Math.min(cw,small?45:64):cw, height=size*1.454;
       
      while (hand.length) {
        const rows=Math.ceil(hand.length/cols), target=hand.length/rows;
        const breaks=hand.flatMap((c,i)=>i<cols && rank(c)!==rank(hand[i+1])?[i+1]:[]);
        const room=i=>Math.max(0,hand.length-i-(rows-1)*cols);
        const end=breaks.sort((a,b)=>room(a)-room(b) || Math.abs(a-target)-Math.abs(b-target) || b-a)[0];
        parts.push(hand.splice(0,end));
      }
       
      const step=Math.min(size+6,Math.floor((w-size-22)/Math.max(1,...parts.map(a=>a.length-1))));
      for (const part of parts) {
        const pieces=part.map((c,i)=>{
          const chosen=own && selected.includes(c), lit=own && (hint?.cards?.includes(c) || S.opening===Pack.value(c));
          const width=i===part.length-1?size:step;
          return '<button data-c="'+c+'" aria-label="'+esc(label(c))+'" aria-pressed="'+!!chosen+'" class="'+
            (chosen?'chosen ':lit?'lit ':'')+(own && news.has(c)?'drawn':'')+'" style="flex:0 0 '+width+'px;min-width:0">'+
            card(c)+'</button>';
        });
        lines.push('<div style="display:flex;position:relative">'+pieces.join('')+'</div>');
      }
      return '<div class="holding" style="--cw:'+size+'px;--ch:'+height+'px;flex-direction:column;gap:14px;padding:'+(S.result?'0':'11px 0 0')+'">'+lines.join('')+'</div>';
    }
    const revealed=S.result?S.hand.map((a,p)=>p && a.length?
      '<strong>'+name(p)+' · '+T.lastHand+' '+a.length+'</strong>'+spread(a,false):'').join(''):'';
    const play=selected.length && Pack.groups(S,0).some(a=>selected.every(c=>a.includes(c)));
    const action=(id,text,enabled,light=false)=>'<button data-'+id+'="1" style="min-height:40px;padding:5px '+(small?7:13)+'px;font-size:'+(small?14:16)+'px;white-space:nowrap"'+
      (light?' class="hint"':'')+(enabled?'':' disabled')+'>'+esc(text)+'</button>';
    const controls=S.result?'':'<div class="controls" style="gap:6px">'+action('play',T.playCards,mine && play)+
      (S.stock.length?action('flip',T.tryCard,mine && !S.opening):'')+action('take',T.pickPile,mine && S.pile.length,hint?.take)+'</div>';
    const slot=(kind,cards,title,total,lit,width,y)=>'<div style="display:grid;justify-items:center;gap:10px;min-width:'+Math.max(width,90)+'px;translate:0 '+y+'px">'+
      '<button data-'+kind+'="1" class="'+(lit?'lit':'')+'" aria-label="'+esc(title)+'" style="width:'+width+'px;display:flex;position:relative">'+
      (cards||'<span class="empty" style="position:absolute;inset:0;border:2px dashed #fff6;border-radius:4px"></span>')+'</button>'+
      '<strong style="font-size:'+(small?14:16)+'px">'+esc(title)+(total!=null?' · '+total:'')+'</strong></div>';
    const side=last && last.p ? (last.p-seats/2)*Math.min(70,w*.05):0;
    const pile=run.map(c=>'<span style="position:relative;flex:none;width:'+fan+'px" '+(last?.cards.includes(c)?'data-by="'+last.p+'" data-c="'+c+'"':'')+'>'+card(c)+'</span>').join('');
    const status=S.result && last?.clear?T.fell:last?.take && !S.pile.length?T.picked:T.openPile;
    const stock=S.stock.length?slot('stock',back,T.stockName,S.stock.length,hint?.flip,cw,0):'';
    const target=slot('pile',pile,status,S.pile.length||null,!!hint || play,cw+fan*Math.max(0,run.length-1),run.length?(last.p?-8:8):0);
    const self='<div class="prompt'+(on===0?' active':'')+'" data-spoken style="font:700 16px/1.3 var(--font-body);'+active(0)+'">'+name(0)+' · '+count(0)+'</div>';
    const minimum=S.result?'clamp(280px,100svh - 370px,505px)':'clamp(340px,100svh - 280px,580px)';
    const replay=$('last-move');
    if (replay) replay.style.cssText=w>1040?'position:absolute;left:16px;top:14px;z-index:2':'';
    board.style.cssText='--cw:'+cw+'px;gap:'+(crowded?7:10)+'px;padding-block:9px;min-height:'+minimum;
    board.innerHTML='<div class="seats" style="width:100%;gap:3px">'+rivals+'</div>'+revealed+
      '<div class="center" style="gap:'+Math.min(68,w*.09)+'px;padding-block:8px;translate:'+side+'px 0">'+stock+target+'</div>'+
      controls+self+spread(h,true);
    const places=[board.querySelector('.prompt'),...board.querySelectorAll('.seats > div')];
    CardReview.light(places,null,[],[],[],on);
    places.forEach((e,p)=>e.classList.toggle('shade',p>0 && on>=0 && p!==on));
    for (const e of board.querySelectorAll('.holding .card')) {
      e.style.cssText='left:0;pointer-events:none;translate:0 '+(e.parentNode.classList.contains('chosen')?'-11px':'0');
    }
    if (hint?.take) board.querySelector('.holding').style.outline='3px solid var(--color-brass)';
    Soli.cardPrint(board);
    for (const group of board.querySelectorAll('.holding,[data-pile]')) {
      const shown=[...group.querySelectorAll('.card')], one=shown[0];
      if (one) Soli.faces(shown.map(e=>[e,e.parentNode.offsetLeft,e.parentNode.parentNode.offsetTop]),one.offsetWidth,one.offsetHeight);
    }
    $('scoreline').innerHTML=Soli.record(T,wins);
  }
  function shedFinish() {
    const {winner,draw}=S.result;
    const order=S.order.concat(S.hand.flatMap((a,p)=>a.length?[p]:[]));
    const line=draw?T.repeated:!winner?T.outFirst:T.names[winner]+' '+T.firstWhy;
    $('endh').textContent=draw?T.draw:T.exitOrder;
    $('endb').innerHTML='<table><tbody>'+order.map((p,i)=>'<tr><th>'+(S.hand[p].length?'':(i+1)+'. ')+esc(T.names[p])+'</th><td>'+
      (S.hand[p].length?T.lastHand+' '+S.hand[p].length:T.emptyHand)+'</td></tr>').join('')+'</tbody></table>'+
      CardReview.rows(S.hand.map(sorted),T.names,c=>CardReview.mini(rank(c),suit(c),label(c),ranks[rank(c)],suits[suit(c)]));
    $('endgo').textContent=T.again;
    $('endgo').onclick=()=>deal();
    CardReview.show(T,line,!draw && winner===0);
  }
  function shedTap(d) {
    if (d.take && S.pile.length) return move(0,{take:true});
    if ((d.flip || d.stock) && !S.opening && S.stock.length) return move(0,{flip:true});
    if (d.c!=null) {
      const c=+d.c, v=Pack.value(c), a=sel.cards||[];
      if (S.opening && v===S.opening) sel={cards:Pack.singles(S,v)?[c]:Pack.choose(S,0,2).cards};
      else if (a.includes(c)) sel={cards:a.filter(x=>x!==c)};
      else sel={cards:a.length && rank(a[0])===rank(c) && !Pack.singles(S,v)?a.concat(c):[c]};
      const focused=document.activeElement?.dataset.c===d.c;
      render();
      if (focused) board.querySelector('.holding [data-c="'+c+'"]')?.focus({preventScroll:true});
      return;
    }
    if ((d.play || d.pile) && sel.cards?.length) return move(0,{cards:sel.cards});
  }
  function shedMove(p,m) {
    const hand=p?'.seat[data-seat="'+p+'"] .held':'.holding';
    const target=board.querySelector('[data-pile]');
    const old=runOf(S.pile), own=board.querySelector(hand).getBoundingClientRect();
    const source=m.flip?'[data-stock]':p?hand:'.holding [data-c="'+m.cards?.[0]+'"] .card';
    const from=board.querySelector(source)?.getBoundingClientRect();
    if (!Pack.play(S,p,m)) return;
    if (!p) Soli.played();
    sel={};
    board.dataset.turn='';
    Computer.free(false,false);
    if (S.result && !S.result.draw) {
      if (S.result.winner===0) wins[0]++;
      else if (S.hand[0].length) wins[1]++;
    }
    const last=S.last, dest=target.getBoundingClientRect();
    const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const time=reduce?0:Computer.delay(310), pause=Computer.delay(400);
    function travel(cards,a,b,away=false) {
      cards.forEach((c,i)=>{
        const e=document.createElement('span');
        e.innerHTML=card(c);
        e.dataset.c=c;
        if (!away) e.dataset.by=p;
        const x=b.x+(b.width-dest.width)/2+(i-(cards.length-1)/2)*dest.width*.35;
        const y=b.y+(b.height-dest.height)/2;
        e.style.cssText='position:fixed;z-index:5;pointer-events:none;left:'+x+'px;top:'+y+'px;width:'+dest.width+'px;height:'+dest.height+'px';
        board.append(e);
        const dx=a.x+a.width/2-x-dest.width/2, dy=a.y+a.height/2-y-dest.height/2;
        e.animate([{transform:'translate('+dx+'px,'+dy+'px)'},{transform:'none',opacity:away?0:1}],{duration:time,fill:'forwards'});
      });
    }
    function collect() {
      if (last!==S.last || S.result && last.clear) return next();
      target.style.visibility='hidden';
      board.querySelectorAll(':scope > [data-by]').forEach(e=>e.remove());
      travel(last.clear?runOf(last.run):old.concat(last.cards),dest,own,true);
      timer=setTimeout(next,time);
    }
    if (last.cards.length) {
      travel(last.cards,from,dest);
      timer=setTimeout(last.take || last.clear?collect:next,time+(last.take || last.clear?pause:0));
    } else collect();
  }
  function render(opponentPlayed=false) {
    players.resize(S.hand.length);
    T.names = players.names;
    const h=S.hand[0], blocked=speed && Pack.blocked(S), mine=!S.result && (speed || !S.turn);

    board.dataset.turn=mine?'me':'';
    Computer.free(!speed && (mine || !!S.result),!speed && mine);
    if (shed) {
      $('new').style.cssText=board.clientWidth<380?'padding-inline:4px;white-space:nowrap;font-size:13px':'';
      return shedTable(mine);
    }
    const moves=speed?Pack.plays(S,0):fish?[]:Pack.corners(h,S.piles);
    if (fish && mine && !S.hand[who]?.length) who=S.hand.findIndex((h,p)=>p && h.length);
    let center='', prompt='', action='', seats='';
    for (let p=1;p<S.hand.length;p++) {
      const n=S.hand[p].length, count=lake?n+' kort':speed?(n===1?T.cardOne:T.cardMany).replace('{}',n):n+(n===1?' card':' cards');
      const few=speed || !n ? count : n;  
      seats+='<span class="seat"><span class="lay">'+handOf(p)+booksOf(p)+'</span>'+(fish && n && mine && S.hand.length>2?button('q',p,T.names[p]+' · '+few,who===p,false,T.names[p]+' · '+count)
        :'<strong class="'+(!speed && p===S.turn?'active':'')+'">'+T.names[p]+'<i> · </i><span>'+few+'</span></strong>')+'</span>';
    }
    if (speed) {
      seats+=pile(S.draw[1].length);
      const reserves=S.stock.length-(S.ready?0:2);
      center=pile(Math.floor(reserves/2))+S.piles.map((a,i)=>button('i',i,a.length?card(a.at(-1)):back,false,moves.some(m=>m.c===sel.c && m.i===i),a.length?label(a.at(-1)):T.center)).join('')+pile(Math.ceil(reserves/2));
      prompt=!S.ready?T.step:blocked?T.stuck:!moves.length?T.waitFor.replace('{}',T.names[1]):sel.c!=null?T.pick:T.tap;
      if (blocked) action=button('flip',1,S.ready?T.flip:T.start);
    } else if (fish) {
      const last=S.history.at(-1);
      const event=lake ? last ? T.names[last.p]+' frågade '+(last.q?T.names[last.q]:'dig')+' efter '+T.plurals[last.r]+'.' : S.hand.length>2 ? 'Tryck på ett namn för att byta spelare' : '' : last ? T.names[last.p]+' asked '+(last.q?T.names[last.q]:'you')+' for '+T.plurals[last.r]+'.' : '';
      center=pile(S.stock.length)+'<div>'+ event +'<br><strong>'+esc(catchNote)+'</strong></div>';
      prompt=lake ? mine ? 'Din tur! Fråga '+T.names[who] : T.names[S.turn]+' frågar' : mine?'Tap a card to ask '+T.names[who]:T.names[S.turn]+"’s turn";
      action=booksOf(0) || (lake ? mine ? 'Tryck på ett kort i din hand' : '' : mine && S.hand.length>2?'Tap a name to switch players':'');
    } else {
      center=[4,0,5,3,-1,1,7,2,6].map(i=>{
        if (i<0) return pile(S.stock.length);
        const a=S.piles[i], lit=moves.some(m=>m.i===i && (sel.c!=null?sel.c===m.c:sel.j!=null && sel.j===m.j));
        const covered=a.slice(0,-1).map(c=>`<b class="${suit(c)%2?'red':''}" style="--s:${suit(c)}">${ranks[rank(c)]}${suits[suit(c)]}</b>`).join('');
        const strip=covered?`<span class="under" style="--count:${a.length-1}">${covered}</span>`:'';
        return button('i',i,a.length?strip+card(a.at(-1)):'<span class="empty">'+(i<4?'Any':'K')+'</span>',sel.j===i,lit || sel.c==null && sel.j==null && moves.some(m=>m.j===i),a.length?a.map(label).join(', '):i<4?'Any card':'King');
      }).join('');
      const can=moves.some(m=>m.c!=null);
      prompt=!mine?T.names[S.turn]+"’s turn":sel.c!=null || sel.j!=null?'Tap a highlighted space':can?(moves.some(m=>m.j!=null)?'Choose a card or move a pile':'Choose a card'):moves.length?'Move a pile or end your turn':'End your turn';
      if (mine && !can) action=button('end',1,S.stock.length?'Draw and end turn':'Pass');
    }
    const cards=speed?h:[...h].sort((a,b)=>rank(a)-rank(b));
    const limit=fish ? Math.max(1,Math.min(14,Math.floor((board.clientWidth-64)/40))) : board.clientWidth<620?9:14;
    const per=h.length?Math.ceil(h.length/Math.ceil(h.length/limit)):1;
    const news=speed?new Set():arrived(h);  
    const hand=cards.map(c=>button('c',c,card(c),sel.c===c,!fish && mine && moves.some(m=>m.c===c),label(c),news.has(c)?'drawn':'')).join('');
    if (speed && opponentPlayed === true && !S.result) {
       
       
      board.querySelector('.seats').innerHTML=seats;
      board.querySelector('.prompt').textContent=prompt;
      board.querySelector('.controls').innerHTML=action;
      for (const b of board.querySelectorAll('[data-i]')) {
        const i=+b.dataset.i, top=S.piles[i].at(-1);
        b.innerHTML=card(top);
        b.setAttribute('aria-label',label(top));
        b.classList.toggle('lit',moves.some(m=>m.c===sel.c && m.i===i));
      }
      for (const b of board.querySelectorAll('[data-c]')) {
        const c=+b.dataset.c;
        b.classList.toggle('chosen',c===sel.c);
        b.classList.toggle('lit',moves.some(m=>m.c===c));
      }
    } else {
      const stock=speed ? '<div class="myStock">'+esc(T.deck)+pile(S.draw[0].length)+'</div>' : '';
      board.innerHTML='<div class="seats">'+seats+'</div><div class="center">'+center+'</div><div class="prompt" data-spoken>'+esc(note||prompt)+'</div><div class="controls">'+action+'</div><div class="holding" style="--n:'+per+'">'+hand+stock+'</div>';
    }
    if (lake) {
      const seats=[board.querySelector('.prompt'),...board.querySelectorAll('.seat')];
      const turn=S.result ? -1 : S.turn;
      CardReview.light(seats,null,[],[],[],turn);
      seats.forEach((seat,p)=>{
        seat.classList.toggle('active',p===turn);
        seat.classList.toggle('shade',p>0 && turn>=0 && p!==turn);
      });
      if (mine) seats[0].style.color='#ffd257';
      for (const b of board.querySelectorAll('[data-q]')) {
        b.style.cssText='background:none;border:none;padding:4px;color:inherit';
        b.setAttribute('aria-pressed',String(+b.dataset.q===who));
        if (+b.dataset.q===who) b.style.textDecoration='underline';
      }
    }
    Soli.cardPrint(board);
    const held=[...board.querySelectorAll('.holding button .card')], one=held[0];
    if (one) Soli.faces(held.map(e=>[e,e.parentNode.offsetLeft+e.parentNode.offsetWidth/2,e.parentNode.offsetTop]),one.offsetWidth,one.offsetHeight);
    if (S.result) { board.querySelector('.prompt').textContent=''; board.querySelector('.controls').replaceChildren(); }
    if (speed && due && !blocked) {
      board.querySelector('.seats').insertAdjacentHTML('beforeend','<i class="pace"></i>');
      board.querySelector('.pace').animate([{scale:'1 1'},{scale:'0 1'}],{duration:Math.max(0,due-performance.now()),fill:'forwards'});
    }
    const cells=(speed?S.totals:S.points).map((v,p)=>'<span>'+T.names[p]+' <b>'+v+'</b></span>').join('');
    $('scoreline').innerHTML=(fish?'<span>'+(T.books||'Books')+'</span>':'')+(speed||fish?cells:'')+(speed?'<span>'+T.target+' <b>'+S.o.target+'</b></span>':'')+
      (lake?'':Soli.record(T,wins));
  }
  function finish() {
    if (shed) return shedFinish();
    const {winner,over}=S.result, outcome=Pack.outcome(S), win=speed && !over ? S.points[0]>0 : outcome===1;
    const shared=()=>Pack.winners(S).map(p=>T.names[p]).join(lake?' och ':' and ')+(lake?' delar förstaplatsen':' share first place');
    $('endh').textContent=lake ? winner<0 ? shared() : win ? T.won : T.names[winner]+' vann!' : !over?T.handEnd:
      speed?!outcome?T.draw:win?T.won:T.winner.replace('{}',T.names[winner]):!outcome?'Tie game':
      winner<0?shared():win?'You win':T.names[winner]+' wins';

    $('endb').innerHTML='<table><thead><tr><th></th><th>'+(fish?(T.books||'Books'):speed?T.thisHand:'Cards left')+'</th>'+(speed?'<th>'+T.game+'</th>':'')+'</tr></thead><tbody>'+
      S.hand.map((h,p)=>'<tr><th>'+T.names[p]+'</th><td>'+(fish||speed?S.points[p]:h.length)+'</td>'+(speed?'<td>'+S.totals[p]+'</td>':'')+'</tr>').join('')+'</tbody></table>';
    $('endgo').textContent=over?T.again:T.next;
    $('endgo').onclick=()=>deal(!over);
    const hands=S.hand.map((h,p)=>speed?h.concat(S.draw[p]):h);
    const reason=lake ? '' : fish ? S.o.allBooks ? 'All 13 books made' : !S.stock.length ? 'Draw pile empty' : 'Empty hand' :
      !speed && hands.every(h=>h.length) ? 'No moves left' : '';
    const why=(reason ? reason+' · ' : '')+(fish?(T.books||'Books'):speed?T.leftCount:'Cards left')+' · '+
      T.names.map((n,p)=>n+' '+(fish?S.points[p]:hands[p].length)).join(' · ');
    const face=c=>CardReview.mini(rank(c),suit(c),label(c),lake?'':ranks[rank(c)],suits[suit(c)]);
     
    const book=r=>'<span style="display:flex">'+[r,r+13,r+26,r+39].map((c,i)=>
      i===3 ? face(c) : '<span style="width:12px">'+face(c)+'</span>').join('')+'</span>';
    const evidence=fish && S.books ? CardReview.rows(S.books,T.names,book) : CardReview.rows(hands,T.names,face);
    $('endb').innerHTML+=evidence;
    const first=winner<0 && !speed ? shared() : fish ? $('endh').textContent : '';
    CardReview.show(T,first ? first+' · '+why : why,win,fish ? evidence : '',!over);
  }
  function next(keep=false,opponentPlayed=false) {
     
    if (!(keep && due && !S.result && Pack.plays(S,1).length)) {
      clearTimeout(timer); due=0;
    }
    if (S.result) { players.resize(S.hand.length); T.names=players.names; if (!shed) finish(); }
    else if (speed && !due && Pack.plays(S,1).length) {
      const ms=Pack.pace(level)*(1+.3*Math.random());
      due=performance.now()+Computer.delay(ms); timer=Computer.schedule(()=>move(1,Pack.choose(S,1,level)),ms);
    } else if (!speed && S.turn) timer=Computer.schedule(()=>move(S.turn,Pack.choose(S,S.turn,level)),fish?1600:680);
    if (!lake) write(KEY,{S,wins});
    render(opponentPlayed);
    if (shed && S.result) finish();
  }
  function deal(again=false) {
    arrived([]);
    EndShow.reset(); Computer.reset(); Computer.forget();
    asked=-Infinity;
    S=Pack.start(G,lake && !S ? {...rules,opening:true} : again?S.o:rules,again?S:null); sel={}; note=''; catchNote=''; who=1;
    $('end').hidden=true; board.inert=false; next();
  }
  function move(p,m) {
    if (shed) return shedMove(p,m);
    const prev=S.hand[0].slice();
    const from=lake && board.querySelector('.stack .card')?.getBoundingClientRect();
    if (!Pack.play(S,p,m)) { note=speed?T.invalid:"That doesn't fit"; sel={}; return render(); }
    if (!p && !lake) Soli.played();
     
    if (speed && !p && !m.flip && S.hand[0].length===prev.length)
      S.hand[0].splice(prev.indexOf(m.c),0,S.hand[0].pop());
    if (!(speed && p && !S.result && sel.c!=null)) sel={};
    note=speed && p && sel.c!=null && !Pack.plays(S,0).some(m=>m.c===sel.c) ? T.retry : '';
    if (fish) {
      const e=S.history.at(-1), drawn=S.hand[0].find(c=>!prev.includes(c));
      if (lake) {
        catchNote=e.noDraw?'Sjön är tom.':e.n?T.names[p]+' fick '+e.n+' kort.':'Finns i sjön!';
        if (e.made.length) catchNote+=' Fyrtal i '+T.plurals[e.made[0]]+'!';
        else if (!e.n && e.hit) catchNote+=' Träff!';
      } else {
        catchNote=e.noDraw?'No match. The draw pile is empty.':e.made.length?T.names[p]+' made a book of '+T.plurals[e.made[0]]+'!':
        e.n?T.names[p]+' got '+e.n+(e.n===1?' card.':' cards.')+(p || S.result?'':' Ask again!'):
        e.hit?(p || S.result?'A match!':'A match! Ask again.'):p?'Go fish!':'Go fish! You drew the '+label(drawn)+'.';
        if (e.refilled?.length) catchNote+=' '+e.refilled.map(q=>T.names[q]).join(' and ')+' drew a card.';
      }
    }
    if (!lake && S.result?.over && Pack.outcome(S)) wins[Number(Pack.outcome(S)<0)]++;
    next(speed && !p && !m.flip, speed && p===1);
    if (from && !S.history.at(-1).n && !S.result && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const target=p ? board.querySelector('[data-seat="'+p+'"] .lay') :
        board.querySelector('.holding .drawn') || board.querySelector('.controls .books, .holding');
      if (!target) return;
      const to=target.getBoundingClientRect(), flying=document.createElement('span');
      flying.innerHTML=back;
      flying.style.cssText='position:fixed;pointer-events:none;z-index:5;left:'+from.x+'px;top:'+from.y+'px;width:'+from.width+'px;height:'+from.height+'px';
      flying.firstChild.style.cssText='position:absolute;inset:0;width:100%;height:100%';
      board.append(flying);
      const x=to.x+to.width/2-from.x-from.width/2, y=to.y+to.height/2-from.y-from.height/2;
      flying.animate([{transform:'none'},{transform:'translate('+x+'px,'+y+'px) scale(.6)'}],350).onfinish=()=>flying.remove();
    }
  }
  let asked=-Infinity;
  board.onclick=ev=>{
    const b=ev.target.closest('button'); if (!b || board.dataset.turn!=='me') return;
    const d=b.dataset; note='';
    if (shed) return shedTap(d);
    if (d.end || d.flip) return move(0,d);
    if (d.q) who=+d.q;
    if (d.c!=null) {
      const c=+d.c;
      if (fish) {
        const now=performance.now();
        if (now-asked<350) return;
        asked=now;
        return move(0,{q:who,r:rank(c)});
      }
      const a=(speed?Pack.plays(S,0):Pack.corners(S.hand[0],S.piles)).filter(m=>m.c===c);
      if (speed && a.length===1) return move(0,a[0]);
      if (!a.length) note=speed?(Pack.blocked(S)?T.stuck:T.retry):'Try another card';
      sel=a.length && sel.c!==c?{c}:{};
    }
    if (d.i!=null) {
      const i=+d.i;
      if (sel.j===i) sel={};
      else if (sel.c!=null || sel.j!=null) return move(0,{...sel,i});
      else if (!speed && Pack.corners(S.hand[0],S.piles).some(m=>m.j===i)) sel={j:i};
      else note=speed?T.first:'Choose a card or a movable pile';
    }
    render();
  };
  $('hint').onclick=()=>{
    if (board.dataset.turn!=='me') return;
    const m=Pack.choose(S,0,3), line=board.querySelector('.prompt').textContent; note='';
    if (shed) { sel={hint:m}; return render(); }
    if (fish) { who=m.q; sel={c:S.hand[0].find(c=>rank(c)===m.r)}; }
    else if (m && !m.end) sel=m;
    render();
    if (lake) {
      const fan=board.querySelector('[data-seat="'+who+'"] .held');
      if (fan) fan.style.outline='3px solid #ffd257';
    }
    if (!fish) board.querySelector('.prompt').textContent=line;
    if (!fish && (!m || m.end)) board.querySelector('.controls button')?.classList.add('hint');
  };
  $('new').onclick=()=>{
    const question=CardReview.confirmNew(T,S.moves && !S.result?.over,()=>deal());
    if (speed && question) {
      clearTimeout(timer);
      const hand=S;
      question.addEventListener('close',()=>{ if (hand===S && !document.hidden) next(); });
    }
  };
  const pickLevel = $('opt'); pickLevel.value = String(level); if (pickLevel.selectedIndex < 0) { pickLevel.value = '2'; level = 2; }
  pickLevel.onchange = () => { level = Number(pickLevel.value); try { Soli.store.setItem(`${KEY}-opt`, level); } catch {   } };
  const panel = $('rulesBox');
  if (panel) {
    const fill = () => { panel.innerHTML = PackControls.rules(OPTS,rules,T); };
    $('rules').onclick = () => { if (speed) clearTimeout(timer); fill(); panel.showModal(); };
    panel.addEventListener('click', (ev) => { if (ev.target === panel || ev.target.closest('.done')) panel.close(); });
    panel.addEventListener('change', (ev) => { const o = ev.target.dataset.o; if (!o) return; rules[o] = ev.target.type === 'checkbox' ? ev.target.checked : Number(ev.target.value); try { Soli.store.setItem(RKEY, JSON.stringify(rules)); } catch {   } });
  }
  const root = document.documentElement, look = { table: 'green', back: 'red', cards: 'classic' }; if (!lake) try { Object.assign(look, JSON.parse(Soli.store.getItem('solicards-look') || '{}')); } catch {   }
  const paint = () => { for (const k in look) root.dataset[k] = look[k]; }; paint();
  const sty = $('sty');
  sty.innerHTML = PackControls.swatches(T);
  sty.onclick = (ev) => { const b = ev.target.closest('button'); if (!b) { if (ev.target === sty) sty.close(); return; } look[b.dataset.k] = b.dataset.v; try { Soli.store.setItem('solicards-look', JSON.stringify(look)); } catch {   } paint(); render(); };
  $('style').onclick = () => { if (speed) clearTimeout(timer); sty.showModal(); };

  if (speed) {
     
     
    function resume() {
      if (!board.inert && !document.hidden && !panel.open && !sty.open && !document.querySelector('dialog.sure[open]')) next();
    }
    new MutationObserver(() => {
      if (board.inert) clearTimeout(timer);
      else resume();
    }).observe($('last-move'), {attributeFilter:['aria-busy']});
    for (const dialog of [panel,sty]) {
      dialog.addEventListener('beforetoggle',e=>{ if (e.newState==='open') clearTimeout(timer); });
      dialog.addEventListener('close',resume);
    }
    document.addEventListener('visibilitychange',()=>{ if (document.hidden) clearTimeout(timer); else resume(); });
  }
   
  if (!speed) Computer.undo(()=>({S,wins,catchNote}),was=>{
    arrived([]); EndShow.reset(); $('end').hidden=true; board.inert=false; board.closest('.desk').inert=false;
    ({S,catchNote}=was); [wins[0],wins[1]]=was.wins; sel={}; note=''; asked=-Infinity; next();
  });
  addEventListener('resize',render);
  if (S) next(); else deal();
})();
