 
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
 
function PageOneRules({rand = Math.random} = {}) {
  const joker=52, range=n=>Array.from({length:n},(_,i)=>i);
  const su=c=>Math.floor(c/13), power=c=>c===joker ? 14 : c%13 || 13;
  const defaults={players:3,size:4,rounds:1,auto:false,stop:false,second:false,noJokerEnd:false};
  function shuffle(cards,S) {
    for (let i=cards.length-1;i>0;i--) {
      S.seed=(Math.imul(S.seed,1664525)+1013904223)>>>0;
      const j=Math.floor((i+1)*S.seed/4294967296);
      [cards[i],cards[j]]=[cards[j],cards[i]];
    }
    return cards;
  }
  function start(dealer=0,options={},previous=null,deck) {
    const o=previous ? {...previous.o} : {...defaults,...options};
    if (previous) dealer=(previous.dealer+1)%o.players;
    const S={g:'pageone',o,dealer,turn:dealer,phase:'play',steps:0,prior:(previous?.prior || 0)+(previous?.steps || 0),round:(previous?.round || 0)+1,
      seed:previous?.seed ?? (rand()*4294967296>>>0),totals:previous?.totals.slice() || range(o.players).fill(0),
      hand:range(o.players).map(()=>[]),pile:[],trick:[],collect:null,suit:-1,cycles:0,drew:false,penalty:0,call:'',result:null};
    S.stock=deck ? deck.slice() : shuffle(range(53),S);
    for (let i=1;i<=o.size*o.players;i++) S.hand[(dealer+i)%o.players].push(S.stock.pop());
    return S;
  }
  const required=(S,p=S.turn)=>S.hand[p].length===2?'page':S.hand[p].length===1 && S.o.stop?'stop':'';
  function legal(S,p=S.turn) {
    if (p!==S.turn || S.phase!=='play') return [];
    const h=S.hand[p], moves=[], need=required(S,p);
    for (const c of h) {
      if (c===joker ? S.o.noJokerEnd && h.length===1 : S.suit>=0 && S.suit!==su(c)) continue;
      const suits=c===joker && !S.trick.length && !S.o.second ? range(4) : [-1];
      for (const suit of suits) {
        moves.push({type:'play',c,suit,call:need});
        if (need && !S.o.auto) moves.push({type:'play',c,suit,call:''});
      }
    }
    return moves.length ? moves : [{type:'draw'}];
  }
  function winner(trick) {
    return trick.reduce((a,b)=>power(a[1])>power(b[1])?a:b)[0];
  }
  function finish(S,p) {
    const points=S.hand.map(h=>p<0 || S.o.rounds===1 || !h.length ? 0 : -h.length);
    if (p>=0 && S.o.rounds>1) points[p]=-points.reduce((a,b)=>a+b,0);
    S.totals=S.totals.map((v,i)=>v+points[i]);
    const leaders=S.o.rounds===1 ? (p<0?[]:[p]) : range(S.o.players).filter(i=>S.totals[i]===Math.max(...S.totals));
    S.result={winner:p,points,leaders,limit:S.prior+S.steps>=1200,over:S.round>=S.o.rounds || S.prior+S.steps>=1200}; S.phase='done';
  }
  function draw(S,p) {
    if (!S.stock.length && S.pile.length) {
      S.stock=shuffle(S.pile.splice(0),S); S.cycles++;
    }
    if (!S.stock.length) return false;
    S.hand[p].push(S.stock.pop());
    return true;
  }
  function play(S,p,move) {
    if (p!==S.turn || !move || !legal(S,p).some(m=>m.type===move.type && m.c===move.c &&
        m.suit===move.suit && m.call===move.call)) return false;
    S.steps++; S.call=''; S.penalty=0; S.drew=move.type==='draw';
    if (S.collect) {
      S.pile.push(...S.collect.map(x=>x[1])); S.collect=null;
    }
    if (move.type==='draw') {
      if (!draw(S,p)) finish(S,-1);
    } else {
      const h=S.hand[p], need=required(S,p);
      h.splice(h.indexOf(move.c),1);
      S.trick.push([p,move.c]); S.call=move.call;
      if (S.suit<0) S.suit=move.c===joker ? move.suit : su(move.c);
      S.turn=(p+1)%S.o.players;
      if (S.trick.length===S.o.players) {
        S.turn=winner(S.trick); S.collect=S.trick; S.trick=[]; S.suit=-1;
      }
      if (need && !move.call) {
        if (S.collect && S.turn===p && !S.stock.length) {
          h.push(...S.collect.map(x=>x[1])); S.penalty=S.o.players; S.collect=null;
        } else {
          while (S.penalty<5 && draw(S,p)) S.penalty++;
          if (S.penalty<5) finish(S,-1);
        }
      } else if (!h.length) finish(S,p);
    }
     
    if (!S.result && S.prior+S.steps>=1200) finish(S,-1);
    return true;
  }
  const pairs=a=>a.map(x=>x.slice());
  function view(S,p=S.turn) {
    return {o:{...S.o},turn:S.turn,phase:S.phase,suit:S.suit,steps:S.steps,drew:S.drew,
      hand:S.hand.map((h,i)=>p===i?h.slice():[]),counts:S.hand.map(h=>h.length),
      trick:pairs(S.trick),collect:S.collect && pairs(S.collect),pile:S.pile.slice(),stockCount:S.stock.length};
  }
  function choose(S,p,level) {
    const v=S.counts ? S : view(S,p), h=v.hand[p], moves=legal(v,p);
    if (moves.length<=1) return moves[0];
    const need=required(v,p), lead=!v.trick.length;
     
     
    let call=need;
    if (level<3 && need==='page' && !v.o.auto) {
      const miss=((Math.imul(v.steps+101,2246822519) + Math.imul(h[0]+1,3266489917))>>>0)/4294967296;
      if (v.drew || miss<(level===1 ? .36 : .15)) call='';
    }
    const choices=moves.filter(m=>m.call===call);
    const high=Math.max(0,...v.trick.map(x=>power(x[1])));
    const last=v.trick.length===v.o.players-1;
    const exposed=v.pile.concat((v.collect || v.trick).map(x=>x[1]));
    const danger=lead && v.counts.some((n,i)=>i!==p && n===1);
    function value(m) {
      const c=m.c, s=c===joker?m.suit:su(c), r=power(c);
       
      if (level===1) return -20*h.filter(x=>su(x)===su(c)).length-r;
      if (level===2) return -r;
      const count=h.filter(x=>su(x)===s).length;
       
       
      if (lead) {
        const seen=exposed.filter(x=>su(x)===s).length;
         
         
        const safety=danger && s>=0 ? 20*(count+seen) : 0;
        if (h.length<=2) return (c===joker?1000:10*r)+count+safety;
        return 14*count+5*seen-r+safety;
      }
      if (h.length===2 && r>high) return 50*r;
      if (r<=high) return -r;
      return last ? 18-r : 8+r*.5;
    }
    return choices.map(m=>({m,v:value(m)})).sort((a,b)=>b.v-a.v)[0].m;
  }
  return {start,legal,play,view,choose,winner,required,power,spec:{teams:false,dir:1}};
}
if (typeof module==='object') module.exports=PageOneRules;
 
 
 
 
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
 
 
 
 
 
var Table = (() => {
  let rand = Math.random;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const su = (c) => Math.floor(c / 13), rk = (c) => c % 13, pw = (c) => (rk(c) === 0 ? 13 : rk(c));
  const QS = 11, JD = 49, TWO_C = 27;
   
   
   
   
   
   
   
  const jass = { dir: 1, teams: true, jass: true };
  const GAMES = {
    schafkopf: { dir: 1 },
    wiezen: { dir: 1 }, whist: { dir: 1, teams: true }, ohhell: { dir: 1, bid: true, minBid: 0 },
    plump: { dir: 1, bid: true, minBid: 0, exact: true },
    boerenbridge: { dir: 1, bid: true, minBid: 0, exact: true },
    batak: { dir: 3 }, king: { dir: 3 },
    jass: { dir: 3, teams: true }, sueca: { dir: 3, teams: true },
    cruce: { dir: 1, teams: true }, pinochle: { dir: 1, teams: true },
    baloot: { ...jass, dir: 3 }, euchre: { dir: 1, teams: true },
    coinche: { ...jass, dir: 3 }, bela: { ...jass, dir: 3 }, belot: { ...jass, dir: 3 }, belote: { ...jass, dir: 3 }, klaverjassen: jass,
    hartenjagen: { dir: 1 }, kierki: { dir: 1 },
    hearts: { dir: 1, trump: -1, pass: true, bid: false, teams: false },
    spades: { dir: 1, trump: 0, pass: false, bid: true, teams: true, minBid: 0 },
    callbreak: { dir: 3, trump: 0, pass: false, bid: true, teams: false, minBid: 1, mustTrump: true },
  };
  const OPT = { schafkopf: { deals:4, ramsch:false }, coinche: {target:2000,special:true,bidOnly:false}, jass: { target: 2500, factors: true, large: true }, cruce: { players: 4, target: 11 }, bela: { target: 1001, count: true, prefer: false }, sueca: { top: false, show: false }, whist: {target:5}, ohhell: {deals:19}, baloot: { target: 152, double: true, ashkal: false }, pinochle: { target: 1500, exchange: true, extra: true }, euchre: { target: 10, stick: false, solo: 0, british: false }, hartenjagen: { mode: 0, target: 0 }, kierki: { deals: 11 }, belot: { target: 151, capot: false }, belote: { target: 501, annonces: false, litige: true }, klaverjassen: { deals: 8, compulsory: 0, amsterdam: 0 }, hearts: { target: 100, omnibus: false, firstClean: false }, spades: { target: 500, nil: true }, callbreak: { deals: 5, strict: false } };

  OPT.plump = { deals:22, hook:1, zero:5, highest:true, trumps:false };
  OPT.boerenbridge = { deals:17, hook:3, bonus:10, trumps:true };

   
   
   
  function careless(L, rule, takes) {
    let c = rule(L);
    if (takes) { const t = takes(c); L = L.filter((x) => takes(x) === t); }
    for (let n = Math.floor(rand() * 3); n-- && (L = L.filter((x) => x % 52 !== c % 52)).length;) c = rule(L);
    return c;
  }
  const heads = (S, p, best) => (c) => [best(Object.create(S, { trick: { value: [...S.trick, [p, c]] } }))].flat()[0] === p;  
  const lastCard = (S, p, best, n = 4) => S.trick.length === n - 1 && heads(S, p, best);
   
  const slip = (level, n) => (level === 1 ? (rand() * 2 - 1) * n : 0);

  const orderOf = S => S.g === 'belote' && S.o?.clockwise ? jass : GAMES[S.g];
  const nextOf = (G, p) => (p + G.dir) % 4;
  function start(game, dealer, o = {}, handNo = 0, pack) {
    const G = GAMES[game], S = { g: game, o: { ...OPT[game], ...o }, dealer, handNo, hand: [[], [], [], []], trick: [], last: [], lead: -1, turn: -1, taken: [0, 0, 0, 0], won: [[], [], [], []], bids: [-1, -1, -1, -1], broken: false, tricks: 0, phase: 'play', passDir: 0, shown: [[], [], [], []] };
    if (G.deal) return G.deal(S,pack);
    if (game === 'wiezen') return games.wiezen.deal(S,pack);
    if (game === 'schafkopf') return byDeal(S,pack);
    if (game === 'jass') return chDeal(S,pack);
    if (game === 'sueca') return ptDeal(S, pack);
    if (game === 'cruce') return crDeal(S, pack);
    if (game === 'pinochle') return dealPin(S, pack);
    if (game === 'baloot') return saDeal(S, pack);
    if (game === 'euchre') return dealEuchre(S, pack);
    if (G.jass) return dealJass(S, pack);
    const d = pack ? pack.slice() : shuffle(game === 'hartenjagen' ? short.slice() : range(52));
    if (G.exact) {
      const swedish = game === 'plump';
      S.size = swedish ? Math.max(1,10-handNo,11+handNo-S.o.deals) : Math.min(8,handNo+1,17-handNo);
      const turnUp = S.o.trumps && (swedish || handNo !== 8);
      S.up = turnUp ? d[S.size*4] : -1;
      S.trump = turnUp ? su(S.up) : -1;
      d.length = S.size*4;
    } else if (game === 'ohhell' || game === 'whist') {
      S.size = game === 'whist' ? 13 : 1 + Math.abs(9 - handNo);
      S.up = d[Math.min(51, S.size*4)]; S.trump = su(S.up); d.length = S.size*4;
    }
    for (let i = 0; i < d.length; i++) S.hand[(dealer + 1 + i) % 4].push(d[i]);
    if (G.pass) { S.passDir = [1, 3, 2, 0][handNo % 4]; if (S.passDir) S.phase = 'pass'; }
    if (G.bid) { S.phase = 'bid'; S.turn = nextOf(G, dealer); }
    if (S.phase === 'play') startPlay(S);
    return S;
  }
  function firstLead(S) {
    const first = (S.dealer+1)%4;
    if (S.g !== 'plump' || !S.o.highest) return first;
    const high = Math.max(...S.bids);
    for (let p=first; ; p=(p+1)%4) if (S.bids[p] === high) return p;
  }
  function startPlay(S) {
    const G = orderOf(S); S.phase = 'play';
    S.turn = S.lead = S.g === 'hearts' ? S.hand.findIndex((h) => h.includes(TWO_C)) : G.exact ? firstLead(S) : nextOf(G, S.dealer);
  }
   
  function pass(S, picks) {
    for (let p = 0; p < 4; p++) S.hand[p] = S.hand[p].filter((c) => !picks[p].includes(c));
    for (let p = 0; p < 4; p++) S.hand[(p + S.passDir) % 4].push(...picks[p]);
    S.received = picks[(4 - S.passDir) % 4].slice(); startPlay(S);
  }
  const minBid = S => S.g === 'spades' && !S.o.nil ? 1 : GAMES[S.g].minBid;
  function bid(S, p, n) {
    if (n < minBid(S) || n > 13) return false;
    if ((S.g === 'ohhell' || GAMES[S.g].exact) && (S.phase !== 'bid' || p !== S.turn || !bids(S,p).includes(n))) return false;
    const G = GAMES[S.g]; S.bids[p] = n; S.turn = nextOf(G, p);
    if (S.bids.every((b) => b >= 0)) startPlay(S);
  }
   
  function legal(S, p) {
    const G = GAMES[S.g], h = S.hand[p];
    if (G.jass) return jLegal(S, p, h);
    if (!S.trick.length) {
      if (S.g === 'hearts' && S.tricks === 0) return h.includes(TWO_C) ? [TWO_C] : h;
      const banned = S.g === 'hearts' ? 1 : S.g === 'spades' ? 0 : -1;  
      if (banned >= 0 && !S.broken) { const other = h.filter((c) => su(c) !== banned); if (other.length) return other; }
      return h;
    }
    const led = su(S.trick[0][1]), same = h.filter((c) => su(c) === led);
    if (same.length && G.mustTrump && S.o.beat) {
      const top = S.trick.find(([q]) => q === winner(S))[1];
      const higher = same.filter(c => su(top) === led && pw(c) > pw(top));
      if (higher.length) return higher;
    }
    if (same.length) return same;
    if (G.mustTrump) {  
      const spades = h.filter((c) => su(c) === 0); if (!spades.length) return h;
      const top = Math.max(0, ...S.trick.filter(([, c]) => su(c) === 0).map(([, c]) => pw(c))), over = spades.filter((c) => pw(c) > top);
      return over.length ? over : h;
    }
    if (S.g === 'hearts' && S.tricks === 0 && S.o.firstClean) { const clean = h.filter((c) => su(c) !== 1 && c !== QS); if (clean.length) return clean; }
    return h;
  }
  function winner(S) {
    if (GAMES[S.g].manille) return GAMES[S.g].winner(S);
    if (S.g === 'sueca') return ptBest(S)[0];
    if (GAMES[S.g].jass) return bestCard(S)[0];
    const G = S.g === 'kierki' || S.size ? S : GAMES[S.g], led = su(S.trick[0][1]);
    let best = S.trick[0]; for (const t of S.trick.slice(1)) { const [, c] = t, b = best[1]; const tr = G.trump >= 0 && su(c) === G.trump, btr = G.trump >= 0 && su(b) === G.trump; if ((tr && !btr) || (su(c) === su(b) && pw(c) > pw(b)) || (!btr && !tr && su(c) === led && su(b) !== led)) best = t; }
    return best[0];
  }
   
  function play(S, p, c) {
    if (GAMES[S.g].exact && (S.phase !== 'play' || p !== S.turn || !legal(S,p).includes(c))) return false;
    const G = orderOf(S);
    if (G.jass) declare(S, p, c);
    S.hand[p].splice(S.hand[p].indexOf(c), 1);
    if (S.trick.length && su(c) !== su(S.trick[0][1]) && !S.shown[p].includes(su(S.trick[0][1]))) S.shown[p].push(su(S.trick[0][1]));  
    S.trick.push([p, c]);
    if ((S.g === 'hearts' && su(c) === 1) || (G.trump >= 0 && su(c) === G.trump)) S.broken = true;
    if (S.trick.length < 4) { S.turn = nextOf(G, p); return -1; }
    const w = winner(S); S.taken[w]++; S.won[w].push(...S.trick.map(([, x]) => x)); S.last = S.trick; S.trick = []; S.tricks++; S.turn = S.lead = w;
    if (G.jass) {
      if (S.g === 'klaverjassen') {
        const bonus = roem(S.last.map((t) => t[1]), S.trump);
        if (bonus) { S.roem[w % 2] += bonus; S.calls.push([w, 'roem', bonus]); }
      }
      if (S.tricks === 8) S.phase = 'done';
    } else if (S.tricks === (S.g === 'sueca' ? 10 : S.size || 13)) S.phase = 'done';
    return w;
  }
   
  function score(S, bags = [0, 0]) {
    if (S.g === 'whist') return { pts: [0,1].map(p=>Math.max(0,S.taken[p]+S.taken[p+2]-6)), bags };
    if (S.g === 'plump') return { pts:S.taken.map((n,p) => n !== S.bids[p] ? 0 : n ? 10+n : S.o.zero) };
    if (S.g === 'boerenbridge') return { pts:S.taken.map((n,p) => n === S.bids[p] ? S.o.bonus+n : -S.o.bonus/5*Math.abs(n-S.bids[p])) };
    if (S.g === 'ohhell') return { pts:S.taken.map((n,p)=>n===S.bids[p]?10+n:S.o.blackout?0:n) };
    if (S.g === 'hearts') {
      const pts = S.won.map((w) => w.filter((c) => su(c) === 1).length + (w.includes(QS) ? 13 : 0));
      const moon = pts.indexOf(26); const out = moon < 0 ? pts : pts.map((_, p) => (p === moon ? 0 : 26) - (S.o.subtract ? 26 : 0));
      if (S.o.omnibus) S.won.forEach((w, p) => { if (w.includes(JD)) out[p] -= 10; });
      return { pts: out, moon };
    }
    if (S.g === 'spades') {
      const team = [0, 0], nb = bags.slice(), detail = [];
      for (const t of [0, 1]) {
        const seats = [t, t + 2], nils = seats.filter((p) => S.bids[p] === 0), rest = seats.filter((p) => S.bids[p] > 0);
        const bidSum = rest.reduce((n, p) => n + S.bids[p], 0), made = rest.reduce((n, p) => n + S.taken[p], 0), nilTricks = nils.reduce((n, p) => n + S.taken[p], 0);
        let v = 0; for (const p of nils) v += S.taken[p] ? -100 : 100;
        if (bidSum) { if (made >= bidSum) { v += 10 * bidSum + (made - bidSum); nb[t] += made - bidSum; } else v -= 10 * bidSum; }
        nb[t] += nilTricks; v += nilTricks;
        while (nb[t] >= 10) { v -= 100; nb[t] -= 10; }
        team[t] = v; detail.push({ bid: bidSum, made, nils: nils.length });
      }
      return { pts: team, bags: nb, detail };
    }
     
    const pts = S.bids.map((b, p) => {
      const t = S.taken[p];
      if (S.o.strict) return t === b || t === b + 1 ? (b >= 8 ? 13 : b) : -b;
      return t >= b ? Math.round((b + 0.1 * (t - b)) * 10) / 10 : -b;
    });
    return { pts };
  }

   
  const full = range(52), short = full.filter((c) => pw(c) >= 6), suits = range(4);
  const order = [[6, 7, 8, 10, 11, 12, 9, 0], [6, 7, 11, 12, 9, 0, 8, 10]];
  const value = [[0, 0, 0, 2, 3, 4, 10, 11], [0, 0, 3, 4, 10, 11, 14, 20]];
  const strength = (S, c) => order[+(S.trump === 5 || su(c) === S.trump)].indexOf(rk(c));
  const points = (S, c) => value[+(S.trump === 5 || su(c) === S.trump)][strength(S, c)];
  const beats = (S, c, b) => su(c) === su(b) ? strength(S, c) > strength(S, b) : su(c) === S.trump;
   
  const cardPoints = (S, f) => S.sum || S.won.reduce((a, h, p) => { for (const c of h) a[p % 2] += f(S, c); return a; }, [0, 0]);
  function bestCard(S) { return S.trick.reduce((b, t) => beats(S, t[1], b[1]) ? t : b); }
  function packet(S, n) {
    for (let i = 1; i <= 4; i++) {
      const p = (S.dealer + i * orderOf(S).dir) % 4;
      S.hand[p].push(...S.stock.splice(0, (S.g === 'belote' || S.g === 'baloot') && p === S.taker ? 2 : n));
    }
  }
  function dealJass(S, pack) {
    const cut = 1 + Math.floor(rand() * 31);
    Object.assign(S, { phase: 'trump', turn: nextOf(orderOf(S), S.dealer), passes: 0, taker: -1, trump: -1,
      stock: pack ? pack.slice(cut).concat(pack.slice(0, cut)) : shuffle(short.slice()),
      calls: [], roem: [0, 0], belote: [0, 0], announced: [0, 0], best: 0, owner: -1 });
    if (S.g === 'bela') {
      packet(S,3); packet(S,3);
      return Object.assign(S,{turn:right(S.dealer),known:{}});
    }
    packet(S, 3); packet(S, 2);
    if (S.g === 'belot') return Object.assign(S, { turn: nextOf(GAMES.belot, S.dealer), auction: [], factor: 1, melds: [], known: {}, winners: [] });
    if (S.g === 'coinche') Object.assign(S,{turn:right(S.dealer),high:0,auction:[],factor:1,known:{}});
    if (S.g === 'belote') S.up = S.stock.shift(); else packet(S, 3);
    return S;
  }
   
  const contracts = [2, 3, 1, 0, 4, 5];
  function bgOptions(S) {
    const a = contracts.slice(contracts.indexOf(S.trump) + 1), own = S.turn % 2 === S.taker % 2;
    if (S.taker >= 0 && !own && S.factor === 1) a.push(6);
    if (own && S.factor === 2) a.push(7);
    return [...a, -1];
  }
  function bgTake(S, b) {
    if (!bgOptions(S).includes(b)) throw Error('Invalid Belot bid');
    const p = S.turn;
    S.auction.push([p, b]); S.turn = nextOf(GAMES.belot, p);
    if (b >= 0) {
      S.passes = 0;
      if (b < 6) { S.trump = b; S.taker = p; S.factor = 1; }
      else S.factor *= 2;
    } else if (++S.passes === 4) Object.assign(S, start('belot', nextOf(GAMES.belot, S.dealer), S.o, S.handNo));
    else if (S.passes === 3 && S.taker >= 0) { packet(S, 3); startPlay(S); }
  }
  function options(S) {
    if (S.g === 'belote') return S.passes < 4 ? [su(S.up), -1] : [...suits.filter((s) => s !== su(S.up)), -1];
    return S.o.compulsory || S.passes === 4 ? suits : [...suits, -1];
  }
  function take(S, suit) {
    if (!options(S).includes(suit)) throw Error('Invalid trump choice');
    if (suit < 0) {
      S.turn = nextOf(orderOf(S), S.turn);
      if (++S.passes === 8) Object.assign(S, start(S.g, S.turn, S.o, S.handNo, [...S.hand.flat(), S.up, ...S.stock]));
      return;
    }
    S.taker = S.turn; S.trump = suit;
    if (S.g === 'belote') { S.hand[S.turn].push(S.up); packet(S, 3); }
    startPlay(S);
  }
  function jLegal(S, p, h) {
    if (!S.trick.length) return h;
    const led = su(S.trick[0][1]), same = h.filter((c) => su(c) === led);
    if (S.trump === 5) {
      const high = bestCard(S)[1], over = same.filter((c) => beats(S, c, high));
      return over.length ? over : same.length ? same : h;
    }
    if (same.length && led !== S.trump) return same;
    const tr = led === S.trump ? same : h.filter((c) => su(c) === S.trump);
    if (!tr.length) return h;
    const [q, b] = bestCard(S), over = tr.filter((c) => beats(S, c, b));
    if (led === S.trump || (S.g === 'klaverjassen' && !S.o.amsterdam)) return over.length ? over : tr;
    const mate = q % 2 === p % 2;
    if (!mate && over.length) return over;
    if (S.g === 'coinche') return mate ? h : tr;
    if (S.g === 'belot') return h;
     
    if (S.g === 'klaverjassen' || (mate && over.length)) {
      const allowed = h.filter((c) => su(c) !== S.trump || over.includes(c));
      return allowed.length ? allowed : tr;
    }
    return mate ? h : tr;
  }

   
  function combinations(h, french) {
    const out = [], used = new Set();
    for (const r of (french ? [10, 8, 0, 9, 12, 11] : [10, 0, 9, 12, 11])) {
      const four = suits.map((s) => 13 * s + r);
      if (four.every((c) => h.includes(c))) {
        out.push({ type: 'square', rank: r, pts: r === 10 ? 200 : r === 8 ? 150 : 100, key: 1000 + order[1].indexOf(r) });
        four.forEach((c) => used.add(c));
      }
    }
    const sorted = h.filter((c) => !used.has(c)).map((c) => su(c) * 13 + pw(c)).sort((a, b) => a - b);
    for (let i = 0; i < sorted.length;) {
      const start = i++;
      while (i < sorted.length && sorted[i] === sorted[i - 1] + 1) i++;
      const n = Math.min(5, i - start), high = sorted[i - 1];
      if (n >= 3) out.push({ type: 'run' + n, suit: Math.floor((high - 1) / 13), pts: n === 5 ? 100 : n === 4 ? 50 : 20, key: 100 * n + (high % 13 || 13) * 2 });
    }
    return out;
  }
  function declarations(h, trump) {
    const list = combinations(h, true);
    for (const a of list) if (a.suit === trump) a.key++;
    return list;
  }
  const pair = (h, t) => h.includes(t * 13 + 11) && h.includes(t * 13 + 12);
  function roem(h, trump) { return (pair(h, trump) ? 20 : 0) + (combinations(h, false)[0]?.pts || 0); }
  function declare(S, p, c) {
    S.calls = [];
    if (S.g === 'baloot') return saDeclare(S, p, c);
    if (S.g === 'coinche') return ccDeclare(S,p,c);
    if (S.g === 'belot') return bgDeclare(S, p, c);
    if (S.g !== 'belote') return;
    if (!S.tricks && S.o.annonces) for (const a of declarations(S.hand[p], S.trump)) {
      S.calls.push([p, a.type, a.rank]); S.announced[p % 2] += a.pts;
      if (a.key > S.best) { S.best = a.key; S.owner = p % 2; }
    }
    if (su(c) !== S.trump || rk(c) < 11) return;
    if (pair(S.hand[p], S.trump)) { S.pairSeat = p; S.calls.push([p, 'belote']); }
    else if (S.pairSeat === p) { S.belote[p % 2] = 20; S.calls.push([p, 'rebelote']); }
  }
   
  function bgMelds(h, trump) {
    if (trump === 4) return [];
    const squares = combinations(h, true).filter((a) => a.type === 'square');
    for (const a of squares) a.cards = suits.map((s) => s * 13 + a.rank);
    const runs = [];
    for (let mask = 0; mask < 1 << squares.length; mask++) {
      const left = h.filter((c) => !squares.some((a, i) => (mask & 1 << i) && a.cards.includes(c)));
      for (const s of suits) {
        const ranks = left.filter((c) => su(c) === s).map(pw).sort((a, b) => a - b);
        for (let i = 0; i < ranks.length;) {
          const start = i++;
          while (ranks[i] === ranks[i - 1] + 1) i++;
          const n = Math.min(5, i - start), high = ranks[i - 1], key = 100 * n + high;
          if (n < 3 || runs.some((a) => a.suit === s && a.key === key)) continue;
          runs.push({ type: 'run' + n, suit: s, key, pts: n === 5 ? 100 : n === 4 ? 50 : 20,
            cards: ranks.slice(i - n, i).map((r) => 13 * s + r % 13) });
        }
      }
    }
    return squares.concat(runs);
  }
  function bgDeclare(S, p, c) {
    if (S.trump === 4) return;
    if (!S.tricks) {
      const used = new Set();
      for (const a of (S.choice ?? bgMelds(S.hand[p], S.trump))) {
        if (a.cards.some((x) => used.has(x))) continue;
        for (const x of a.cards) { used.add(x); S.known[x] = p; }
        S.melds.push({ ...a, p }); S.calls.push([p, a.type, a]);
      }
      delete S.choice;
      if (S.trick.length === 3) for (const square of [true, false]) {
        const group = S.melds.filter((a) => (a.type === 'square') === square).sort((a, b) => b.key - a.key);
        if (!group.length) continue;
        const best = group[0], team = best.p % 2;
        if (group.some((a) => a.key === best.key && a.p % 2 !== team)) { S.winners.push(null); continue; }
        S.winners.push(best);
        for (const a of group) if (a.p % 2 === team) S.announced[team] += a.pts;
      }
    }
    const s = su(c);
    if (rk(c) >= 11 && pair(S.hand[p], s) && (s === S.trump || (S.trump === 5 && (!S.trick.length || su(S.trick[0][1]) === s)))) {
      S.belote[p % 2] += 20; S.known[s * 13 + (23 - rk(c))] = p; S.calls.push([p, 'belote']);
    }
  }
  function bgScore(S, carry = 0) {
    const t = S.taker % 2, d = 1 - t, mult = S.trump === 4 ? 2 : 1, teams = [0, 1];
    const sweep = teams.findIndex((i) => S.taken[i] + S.taken[i + 2] === 8);
    const cards = cardPoints(S, points).map((x) => mult * x), last = [0, 0], extra = [0, 0], bonus = S.announced.slice(), belote = S.belote;
    last[S.lead % 2] = 10 * mult;
    if (sweep >= 0) extra[sweep] = 90;
    const total = teams.map((i) => cards[i] + last[i] + extra[i] + bonus[i] + belote[i]);
    const failed = total[t] < total[d], dispute = total[t] === total[d], w = failed ? d : t;
    const pot = Math.round((total[0] + total[1]) / 10), pts = [0, 0], awarded = [0, 0];
    if (dispute) {
      if (S.factor === 1) pts[d] = Math.floor(pot / 2);
      carry += pot * S.factor - pts[d];
    } else {
       
       
      if (!failed && S.factor === 1) pts[d] = Math.floor((total[d] + (S.trump === 5 ? 6 : S.trump === 4 ? 5 : 3)) / 10);
      awarded[w] = carry; pts[w] = pot * S.factor - pts[d] + carry; carry = 0;
    }
    return { pts, total, cards, last, extra, bonus, belote, failed, dispute, sweep, carry, awarded };
  }
  function bgOver(S, totals, r) {
    return !S.o.target || ((S.o.capot || r.sweep < 0) && Math.max(...totals) >= S.o.target && totals[0] !== totals[1]);
  }
  function jScore(S, carry = 0) {
    const fr = S.g === 'belote', t = S.taker % 2, d = 1 - t, teams = [0, 1];
    const sweep = teams.findIndex((i) => S.taken[i] + S.taken[i + 2] === 8);
    const cards = cardPoints(S, points), last = [0, 0], extra = [0, 0], bonus = S.roem.slice();
    last[S.lead % 2] = 10;
    if (sweep >= 0) extra[sweep] = fr ? 90 : 100;
    if (S.owner >= 0 && !(sweep === t && S.owner === d)) bonus[S.owner] = S.announced[S.owner];
    const pts = teams.map((i) => cards[i] + last[i] + bonus[i] + extra[i] + S.belote[i]);
    const tied = sweep < 0 && pts[t] === pts[d], dispute = tied && fr && S.o.litige;
    const failed = sweep >= 0 ? sweep === d : pts[t] < pts[d] || (tied && !fr);
    const awarded = [0, 0];
    if (failed) { pts[d] += pts[t] - S.belote[t]; pts[t] = S.belote[t]; }
    if (dispute) { carry += pts[t] - S.belote[t]; pts[t] = S.belote[t]; }
    else { const w = failed ? d : t; awarded[w] = carry; pts[w] += carry; carry = 0; }
    return { pts, cards, last, extra, bonus, belote: S.belote, failed, dispute, sweep, carry, awarded };
  }

  function chooseTrump(S, p, level) {
    const choices = options(S), h = S.g === 'belote' ? [...S.hand[p], S.up] : S.hand[p];
    let best = -1, high = choices.includes(-1) ? (S.g === 'belote' ? 5 : 6) : -Infinity;
    for (const s of choices) if (s >= 0) {
      let v = 0;
      for (const c of h) v += su(c) === s ? 1 + (rk(c) === 10 ? 3 : rk(c) === 8 ? 2 : !rk(c) ? 1 : 0) : !rk(c) ? 1 : 0;
      if (pair(h, s) && S.g === 'belote') v += 2;
      v += slip(level, 2);
      if (v > high) { high = v; best = s; }
    }
    return best;
  }
   
  function bgBid(S, p, level) {
    const choices = bgOptions(S), h = S.hand[p];
    const own = p % 2 === S.taker % 2, hard = level === 3;
    if (own && S.factor === 1) return -1;
    const support = hard && S.auction.some(([q, b]) => q === (p + 2) % 4 && b >= 0 && b < 4);
    let best = -1, high = 0;
    for (const b of choices) {
      if (b < 0 || (!hard && b >= 6)) continue;
      const s = b >= 6 ? S.trump : b;
      let v = 0;
      for (const c of h) {
        const r = rk(c);
        if (s === 5) v += r === 10 ? 4 : r === 8 ? 2 : !r ? 1 : 0;
        else if (s === 4) v += !r ? 4 : r === 9 ? (h.includes(su(c) * 13) ? 3 : 1) : 0;
        else v += su(c) === s ? 1 + (r === 10 ? 3 : r === 8 ? 2 : !r ? 1 : 0) : !r ? 1 : 0;
      }
      if (hard && s !== 4) {
        for (const k of suits) if ((s === k || s === 5) && pair(h, k)) v += 2;
        if (bgMelds(h, s).length) v += 2;
      }
      v -= (s === 5 ? (support ? 5 : 7) : s === 4 ? 7 : 5) + (b >= 6 ? 1 : 0) + slip(level, 2);
      if (v > high) { high = v; best = b; }
    }
    return best;
  }
  function jQuick(S, p, L) {
    if (L.length === 1) return L[0];
    const cur = S.trick.length && bestCard(S), mate = cur && cur[0] % 2 === p % 2;
    let best, high = -Infinity;
    for (const c of L) {
      const tr = su(c) === S.trump, n = strength(S, c), cost = n + (tr ? 10 : 0);
       
      const v = !cur ? (n === 7 ? 30 + +tr : -cost) : mate ? points(S, c) - (tr ? 25 : 0) :
        beats(S, c, cur[1]) ? 30 - cost : -cost;
      if (v > high) { high = v; best = c; }
    }
    return best;
  }
   
  const POWER = range(6).map((trump) => full.map((c) => strength({ trump }, c))), WORTH = range(6).map((trump) => full.map((c) => points({ trump }, c)));
   
 
 
 
  function finish(T, p, c, value) {
    const { g, trump: t, hand: H, won } = T, { dir } = orderOf(T), power = POWER[t], worth = WORTH[t], strict = g === 'klaverjassen' && !T.o.amsterdam;
    const sum = [0, 0], trick = [];
    for (let q = 0; q < 4; q++) for (const x of won[q]) sum[q & 1] += value[x];
    let n = 0, led = -1, top = -1, w = -1, pot = 0;
    const beatsTop = (x, s) => s === SU[top] ? power[x] > power[top] : s === t;
    const add = (q, x) => {
      const s = SU[x];
      if (!n) led = s;
      if (!n || beatsTop(x, s)) { top = x; w = q; }
      trick[n++] = x; pot += value[x];
    };
    for (const [q, x] of T.trick) add(q, x);
    for (let q = p, x = c; ; x = -1) {
      const h = H[q];
      if (x < 0) {
        let same = 0, higher = 0, trumps = 0, over = 0, must = 0, high = -Infinity;
        const mate = n && (w & 1) === (q & 1);
        if (n) {
          for (const y of h) {
            const s = SU[y], beat = beatsTop(y, s);
            if (s === led) { same++; if (beat) higher++; }
            if (s === t) { trumps++; if (beat) over++; }
          }
           
          if (g === 'bela') must = same ? higher ? 2 : 1 : trumps ? over ? 4 : 3 : 0;
          else if (t === 5) must = higher ? 2 : same ? 1 : 0;
          else if (same && led !== t) must = 1;
          else if (!trumps) must = 0;
          else if (led === t || strict || (!mate && over)) must = over ? 4 : 3;
          else if (g === 'klaverjassen' || (g === 'belote' && mate && over)) must = h.length > trumps - over ? 5 : 3;
          else must = g === 'belot' || mate ? 0 : 3;
        }
        for (const y of h) {
          const s = SU[y], tr = s === t, beat = n && beatsTop(y, s);
          if (must === 1 ? s !== led : must === 2 ? s !== led || !beat : must === 3 ? !tr : must === 4 ? !tr || !beat : must === 5 && tr && !beat) continue;
          const cost = power[y] + (tr ? 10 : 0), v = !n ? (power[y] === 7 ? 30 + +tr : -cost) : mate ? worth[y] - (tr ? 25 : 0) : beat ? 30 - cost : -cost;
          if (v > high) { high = v; x = y; }
        }
      }
      if (x % 13 > 10 && g !== 'klaverjassen') {  
        const s = SU[x];
        if (g === 'belote' || g === 'coinche') declare(T, q, x);
        else if (pair(h, s) && (s === t || (t === 5 && (!n || led === s)))) T.belote[q & 1] = g === 'bela' ? 20 : T.belote[q & 1] + 20;
      }
      for (let i = h.indexOf(x) + 1; i < h.length; i++) h[i - 1] = h[i];  
      h.pop(); add(q, x);
      if (n < 4) { q = (q + dir) % 4; continue; }
      T.taken[w]++; sum[w & 1] += pot;
      if (g === 'klaverjassen') {  
        let a = 0, b = 0, run = 0; for (const y of trick) { if (SU[y] === led) a |= 1 << PW[y]; else b |= 1 << PW[y]; }
        run = a & a >> 1 & a >> 2 | b & b >> 1 & b >> 2;
        if (run || (trick[0] % 13 === trick[1] % 13 && trick[1] % 13 === trick[2] % 13) || pair(trick, t)) T.roem[w & 1] += roem(trick, t);
      }
      if (!h.length) break;
      n = pot = 0; q = w;
    }
    T.lead = w; T.sum = sum;
  }
  const refill = (a, b) => { a.length = b.length; for (let i = 0; i < b.length; i++) a[i] = b[i]; };
   
  function copyTable(S, hand, T = { ...S, hand: [[], [], [], []], taken: [], roem: [], belote: [], announced: [] }) {
    for (let q = 0; q < 4; q++) refill(T.hand[q], hand[q]);
    refill(T.taken, S.taken); refill(T.roem, S.roem); refill(T.belote, S.belote); refill(T.announced, S.announced);
    if (S.g === 'coinche' || S.g === 'belot') T.known = { ...S.known };
    T.pairSeat = S.pairSeat; T.sum = null;
    return T;
  }
  function search(S, p, L, expert) {
    const seen = new Set([...S.hand[p], ...S.won.flat(), ...S.trick.map((t) => t[1])]);
    const pool = short.filter((c) => !seen.has(c)), others = suits.filter((q) => q !== p);
     
    const bg = S.g === 'belot', cc = S.g === 'coinche';
    const allowed = pool.map((c) => others.filter((q) => !S.shown[q].includes(su(c)) &&
      (!(bg || cc) || S.known[c] == null || S.known[c] === q) && (c !== S.up || q === S.taker) && (S.pairSeat == null || su(c) !== S.trump || rk(c) < 11 || q === S.pairSeat)));
    const ids = range(pool.length).sort((a, b) => allowed[a].length - allowed[b].length);
    const hand = suits.map((q) => q === p ? S.hand[p] : []), sums = L.map(() => 0);
     
     
    const available = suits.map((q) => allowed.filter((a) => a.includes(q)).length);
     
    const likely = bg && pool.map((c) => S.auction.find(([, b]) =>
      b >= 0 && (b < 4 ? su(c) === b : b === 4 ? !rk(c) || rk(c) === 9 : b === 5 && [8, 10].includes(rk(c))))?.[0]);
    const samples = cc ? 12 : bg ? 24 : S.g === 'belote' ? (expert ? 64 : 16) : 32;
    const first = !S.tricks && (bg || S.g === 'belote'), table = first ? null : copyTable(S, hand), value = cc ? full.map((c) => ccValue(S, c)) : WORTH[S.trump];
    for (let k = 0; k < samples; k++) {
      for (const q of others) hand[q].length = 0;
      const left = available.slice(), need = S.hand.map((h) => h.length);
      for (const i of ids) {
        const seats = shuffle(allowed[i]);
        if (bg && seats.includes(likely[i]) && rand() < 0.5) seats.sort((a, b) => +(b === likely[i]) - +(a === likely[i]));
        const q = seats.find((q) => left[q] === need[q]) ?? seats.find((q) => need[q]);
        hand[q].push(pool[i]); need[q]--;
        for (const seat of seats) left[seat]--;
      }
      L.forEach((c, i) => {
        const T = copyTable(S, hand, first ? undefined : table);
        if (first) {  
          for (const key of ['won', 'shown', 'trick']) T[key] = S[key].map((h) => h.slice());
          if (bg) { T.melds = S.melds.slice(); T.winners = S.winners.slice(); }
          play(T, p, c);
          while (!T.tricks) play(T, T.turn, jQuick(T, T.turn, legal(T, T.turn)));
        }
        finish(T, first ? T.turn : p, first ? -1 : c, value);
        const r = (cc ? ccScore(T) : bg ? bgScore(T) : jScore(T)).pts; sums[i] += r[p % 2] - r[1 - p % 2];
      });
    }
    return L[sums.indexOf(Math.max(...sums))];
  }

   
   
  function estimate(S, h) {
    const G = GAMES[S.g]; let t = 0;
    for (let s2 = 0; s2 < 4; s2++) {
      const cs = h.filter((c) => su(c) === s2).map(pw).sort((a, b) => b - a), n = cs.length;
      if (s2 === G.trump) { t += cs.filter((v) => v >= 12).length + Math.max(0, n - 3) * 0.9 + (cs.includes(11) && n >= 3 ? 0.5 : 0); continue; }
      if (cs[0] === 13) t += 1; if (cs.includes(12) && n >= 2) t += n >= 6 ? 0.4 : 0.75; if (cs.includes(11) && n >= 3 && n <= 5) t += 0.3;
      if (G.trump >= 0 && n <= 1) t += (h.filter((c) => su(c) === G.trump).length >= 3 ? 0.6 : 0.2) * (2 - n) / 2;
    }
    return t;
  }
  function chooseBid(S, p, level) {
    const lo = minBid(S), e = estimate(S, S.hand[p]);
    if (level === 1) return Math.max(lo, Math.min(13, Math.round(e + (rand() - 0.5) * 2)));
    if (S.g === 'spades' && S.o.nil && e < 0.9 && !S.hand[p].some((c) => su(c) === 0 && pw(c) >= 12) && S.bids[(p + 2) % 4] !== 0) return 0;
    return Math.max(lo, Math.min(13, Math.round(e - (S.g === 'callbreak' ? 0.15 : 0.05))));
  }
  function choosePass(S, p) {
    const h = S.hand[p], danger = (c) => (c === QS ? 100 : su(c) === 0 && pw(c) >= 12 && !h.includes(QS) ? 60 : su(c) === 1 ? 20 + pw(c) * 3 : pw(c) * 2 + (h.filter((x) => su(x) === su(c)).length <= 2 ? 15 : 0));
    return h.slice().sort((a, b) => danger(b) - danger(a)).slice(0, 3);
  }
   
   
   
  const SU = full.map(su), PW = full.map(pw), free = full.map(() => 0);
  const bits = (cs) => { const m = [0, 0, 0, 0]; for (const c of cs) m[su(c)] |= 1 << pw(c); return m; };
  const at = (s, n) => s * 13 + n % 13, lo = (m) => 31 - Math.clz32(m & -m), hi = (m) => 31 - Math.clz32(m), any = (L) => L[0] | L[1] | L[2] | L[3];
  const count = (m) => { let n = 0; for (; m; m &= m - 1) n++; return n; };
   
  const highest = (L) => { const n = hi(any(L)), b = 1 << n; return at(L[0] & b ? 0 : L[1] & b ? 1 : L[2] & b ? 2 : 3, n); };
  const lowest = (L) => { const n = lo(any(L)), b = 1 << n; return at(L[3] & b ? 3 : L[2] & b ? 2 : L[1] & b ? 1 : 0, n); };
   
  function heartsRule(R, p, L) {
    const Q = 1 << 11, m = L[R.led];
    if (!R.k) {  
      const safe = [R.H[p][0] & Q ? L[0] & (Q - 1) : L[0], 0, L[2], L[3]];
      return lowest(any(safe) ? safe : L);
    }
    if (m) { const under = m & ((1 << R.tn) - 1); return at(R.led, under ? hi(under) : R.k === 3 && R.sum < 1 ? hi(m) : lo(m)); }
    return L[0] & Q ? QS : L[1] ? at(1, hi(L[1])) : highest(L);  
  }
   
  function bidRule(R, p, L) {
    const { bids, taken, k, ts, tn } = R, mate = R.g === 'spades' ? p ^ 2 : -1, left = (q) => Math.max(0, bids[q]) - taken[q];
    if (!bids[p]) {  
      const under = k ? L.map((m, s) => (s === ts ? m & ((1 << tn) - 1) : s ? m : 0)) : free;
      return any(under) ? highest(under) : lowest(L);
    }
     
    if (left(p) + (mate < 0 || !bids[mate] ? 0 : left(mate)) <= 0 || (k && R.w === mate)) return lowest(L);
    if (!k) {
      for (const s of [1, 2, 3]) if (L[s] >> 13) return s * 13;
      return L[1] | L[2] | L[3] ? highest([0, L[1], L[2], L[3]]) : highest(L);
    }
    const over = L[ts] & (-2 << tn);
    return over ? at(ts, lo(over)) : ts && L[0] ? at(0, lo(L[0])) : lowest(L);
  }
   
 
  function whistRule(R, p, L) {
    const { k, ts, tn } = R, team = R.g === 'whist' || R.g === 'tarneeb', h = R.H[p], mate = team && k && R.w === (p ^ 2);
    const want = team || R.bids[p] > R.taken[p] || (R.bids[p] < R.taken[p] && !R.S.o.blackout && !GAMES[R.g].exact);
    let pick, best = -Infinity;
    for (let s = 0; s < 4; s++) for (let m = L[s]; m; m &= m - 1) {
      const n = lo(m), tr = s === R.trump, price = n + (tr ? 14 : 0), win = k && (s === ts ? n > tn : tr);
      let v;
      if (!want) v = !k ? -price : win ? (k === 3 ? price : -price) - 100 : price;
      else if (!k && !team) v = n === 13 ? 40 + tr : n;
      else if (!k) v = n === 13 && !tr ? 60 : n === 12 && h[s] >> 13 ? 59 : tr ? (count(h[s]) > 4 ? 40 : -30) - n : count(h[s]) * 4 - n + (n === 11 && h[s] >> 10 & 1 ? 20 : 0);
      else if (mate) v = -price + (!win ? 0 : k === 2 && tn < 9 && n > tn + 1 ? 60 : -5);
      else if (team && k === 1) v = (win && (n === 13 || tr) ? 40 : 0) - price;
      else if (team && k === 2) v = !win ? -price : tr ? 60 - price : 40 + n;
      else v = (win ? 60 : 0) - price;
      if (v > best) { best = v; pick = at(s, n); }
    }
    return pick;
  }
   
  function familyRule(R, p, L) {
    const { k, ts, tn } = R, pays = R.trump >= 0, timed = R.S.handNo === 5 && R.g === 'kierki' && !trickValue(R.S, R.tricks + 1);
    let pick, best = -Infinity;
    for (let s = 0; s < 4; s++) for (let m = L[s]; m; m &= m - 1) {
      const n = lo(m), tr = s === R.trump, c = at(s, n), wins = k && (s === ts ? n > tn : tr);
      let v;
      if (pays) v = !k ? (n === 13 ? 30 : n) - 15 * tr : 40 * wins - n - 14 * tr;
      else if (timed) v = n - ((R.tricks === 5 || R.tricks === 11) && wins ? 20 : 0);
      else if (!k) v = -n - R.cost[c];
      else if (!wins) v = 50 + n + R.cost[c] * 10;
      else v = (k === 3 ? n : -n) - R.cost[c] * 10;
      if (v > best) { best = v; pick = c; }
    }
    return pick;
  }
  const rules = { hearts: heartsRule, spades: bidRule, callbreak: bidRule, whist: whistRule, ohhell: whistRule, plump: whistRule, boerenbridge: whistRule, kierki: familyRule, hartenjagen: familyRule };
  function put(R, q, c) {
    const s = SU[c], n = PW[c];
    if (!R.k++) { R.led = R.ts = s; R.tn = n; R.w = q; }
    else if (s === R.ts ? n > R.tn : s === R.trump) { R.ts = s; R.tn = n; R.w = q; }
    R.sum += R.cost[c];
  }
   
  function tableOf(S, p) {
    const g = S.g, H = [], cards = g === 'hearts' || S.pts; H[p] = bits(S.hand[p]);
    const price = cards ? full.map((c) => cost(S, c) + (S.o.omnibus && c === JD ? .01 : 0)) : free;
    const R = { S, g, H, dir: GAMES[g].dir, trump: S.trump ?? GAMES[g].trump, bids: S.bids, taken: S.taken, tricks: S.tricks, broken: S.broken,
      ban: g === 'hearts' || (g === 'kierki' && [1, 4, 6].includes(S.handNo)) ? 1 : g === 'spades' ? 0 : -1, rule: rules[g], cost: price,
      pts: S.pts || S.won.map((w) => w.reduce((n, c) => n + price[c], 0)), k: 0, led: 0, ts: 0, tn: 0, w: -1, sum: 0 };
    for (const [q, c] of S.trick) put(R, q, c);
    return R;
  }
   
  function playOut(T, H, p, c) {
    const R = { ...T, H: H.map((h) => h.slice()), taken: T.taken.slice(), pts: T.pts.slice() }, only = [0, 0, 0, 0];
    const some = (s, m) => { only[0] = only[1] = only[2] = only[3] = 0; only[s] = m; return only; };
    for (;;) {
      const h = R.H[p];
      if (c < 0) {
        let L = h;
        if (R.k) {
          if (h[R.led]) { const over = R.g === 'callbreak' && R.S.o.beat && R.ts === R.led ? h[R.led] & (-2 << R.tn) : 0; L = some(R.led, over || h[R.led]); }
          else if (R.g === 'callbreak') { const over = R.ts ? h[0] : h[0] & (-2 << R.tn); if (over) L = some(0, over); }
          else if (!R.tricks && R.g === 'hearts' && R.S.o.firstClean) { const clean = [h[0] & ~(1 << 11), 0, h[2], h[3]]; if (any(clean)) L = clean; }
        } else if (R.ban >= 0 && !R.broken) { const rest = h.slice(); rest[R.ban] = 0; if (any(rest)) L = rest; }
        c = R.rule(R, p, L);
      }
      h[SU[c]] &= ~(1 << PW[c]);
      if (SU[c] === R.ban && R.g !== 'kierki') R.broken = true;
      put(R, p, c); c = -1;
      if (R.k < 4) { p = (p + R.dir) % 4; continue; }
      p = R.w; R.taken[p]++; R.tricks++;
      R.pts[p] += R.g === 'kierki' ? trickValue(R.S, R.tricks) - R.sum : R.sum;
      R.k = R.sum = 0;
      if (!any(R.H[p])) return R;
    }
  }
   
  function unseen(S, p) {
    const seen = new Set([...S.won.flat(), ...S.hand[p], ...S.trick.map((t) => t[1])]); if (S.g === 'ohhell' || GAMES[S.g].exact && S.up >= 0) seen.add(S.up);
    const pool = (dutch(S) ? short : full).filter((c) => !seen.has(c)), room = S.hand.map((h, q) => (q === p ? 0 : h.length));
    room.push(pool.length - room.reduce((a, b) => a + b));  
    const seats = pool.map((c) => (S.g === 'whist' && c === S.up ? [S.dealer] : range(5).filter((q) => room[q] && !S.shown[q]?.includes(su(c)))));
    const ids = range(pool.length).sort((a, b) => seats[a].length - seats[b].length), open = room.map((_, q) => seats.filter((a) => a.includes(q)).length);
    const own = bits(S.hand[p]);
    return () => {
      const H = room.map((_, q) => (q === p ? own : [0, 0, 0, 0])), left = open.slice(), need = room.slice();
      for (const i of ids) {
        const a = seats[i], c = pool[i]; let q = a.find((x) => need[x] && left[x] === need[x]), r = rand() * a.reduce((n, x) => n + need[x], 0);
        q ?? (q = a.find((x) => (r -= need[x]) < 0) ?? need.findIndex((n) => n));
        H[q][SU[c]] |= 1 << PW[c]; need[q]--; for (const x of a) left[x]--;
      }
      H.length = 4; return H;
    };
  }
   
  function sampled(S, p, L, samples, value) {
    const T = tableOf(S, p), deal = unseen(S, p), sums = L.map(() => 0);
    while (samples--) { const H = deal(); L.forEach((c, i) => { sums[i] += value(playOut(T, H, p, c)); }); }
    return L[sums.indexOf(Math.max(...sums))];
  }
   
  function worth(S, p, { taken, pts }) {
    if (S.g === 'whist') { const n = taken[p] + taken[p ^ 2]; return n > 6 ? n - 6 : n - 7; }
    const D = { g: S.g, o: S.o, bids: S.bids, taken };
    if (S.g === 'spades') { const r = score(D).pts; return r[p % 2] - r[1 - (p % 2)]; }
    const moon = pts.findIndex((v) => v >= 26);
    const r = S.g !== 'hearts' ? score(D).pts : pts.map((v, q) => (v % 1 ? 10 : 0) - (moon < 0 ? Math.floor(v) : q === moon ? 0 : 26));
    return r[p] * (S.g === 'callbreak' ? 12 : 4) - r.reduce((a, b) => a + b);
  }
  function choose(S, p, level) {
    const L = legal(S, p), jass = GAMES[S.g].jass;
    if (L.length === 1) return L[0];
    if (level >= 3) return jass ? search(S, p, L, level===4) : sampled(S, p, L, level===4 ? 112 : S.g === 'ohhell' || GAMES[S.g].exact ? 24 : S.g === 'whist' ? 48 : 40, (R) => worth(S, p, R));
    const T = jass ? null : tableOf(S, p), rule = (a) => (jass ? jQuick(S, p, a) : T.rule(T, p, bits(a))), c = rule(L);
    return level === 2 || (S.g === 'hearts' && c === QS) ? c : careless(L, rule, lastCard(S, p, winner));
  }
  const game = (g) => ({ game: g, spec: GAMES[g], start: (...args) => start(g, ...args), pass, bid, minBid, legal, play, winner, score, choose, chooseBid, choosePass, estimate, next: (p) => nextOf(GAMES[g], p) });
  const jGame = (g) => ({ ...game(g), options, take, chooseTrump, score: jScore, roem, declarations });
  const belot = { ...game('belot'), contracts, options: bgOptions, take: bgTake, chooseTrump: bgBid, declarations: bgMelds, score: bgScore, over: bgOver };
   
  const ccSteps = [80,90,100,110,120,130,140,150,160,250];
  function ccOptions(S,p=S.turn) {
    if (S.phase !== 'trump') return [];
    const defend = S.taker >= 0 && p%2 !== S.taker%2;
    if (S.factor === 2) return p === S.turn ? [-4,-1] : [];
    const a = defend ? [-2] : [];
    if (p !== S.turn) return a;
    for (const n of ccSteps) if (n > S.high) for (const s of contracts) if (s < 4 || S.o.special) a.push(n+s);
    return [...a,-1];
  }
  function ccTake(S,b,p=S.turn) {
    if (!ccOptions(S,p).includes(b)) throw Error('Invalid coinche bid');
    S.auction.push([p,b]);
    if (b === -2) { S.factor = 2; S.turn = right(p); S.passes = 0; }
    else if (S.factor === 2) {
      if (b === -4) S.factor = 4;
      if (b === -4 || ++S.passes === 2) startPlay(S);
      else S.turn ^= 2;
    } else {
      S.turn = right(p);
      if (b > 0) { S.trump = b%10; S.high = b-S.trump; S.taker = p; S.passes = 0; }
      else if (++S.passes === 4) Object.assign(S,start('coinche',right(S.dealer),S.o,S.handNo));
      else if (S.passes === 3 && S.high) startPlay(S);
    }
  }
  function ccDeclare(S,p,c) {
    const s = su(c);
    if (rk(c)<11 || (S.trump !== 5 && S.trump !== s)) return;
    if (pair(S.hand[p],s)) {
      S.known[s*13+23-rk(c)] = p; S.calls.push([p,'belote']);
    } else if (S.known[c] === p) {
      S.belote[p%2] += Object.values(S.known).filter(q => q === p).length === 4 &&
        !S.hand[p].some(x => x !== c && S.known[x] === p) ? 40 : 20;
      S.calls.push([p,'rebelote']);
    }
  }
  const ccValue = (S,c) => S.trump === 5 ? [0,0,1,3,5,6,9,14][strength(S,c)] : S.trump === 4 && !rk(c) ? 19 : points(S,c);
  function ccScore(S) {
    const t = S.taker%2, d = 1-t, cards = cardPoints(S,ccValue), last = [0,0], extra = [0,0], belote = S.belote;
    last[S.lead%2] = 10;
    const sweep = [0,1].find(i => S.taken[i]+S.taken[i+2] === 8) ?? -1;
    if (sweep >= 0) extra[sweep] = 90;
    const total = cards.map((x,i) => x+last[i]+extra[i]+belote[i]);
    const failed = S.high === 250 ? sweep !== t : total[t] < S.high || total[t] <= total[d];
    const w = failed ? d : t, pts = belote.slice(), round = v => Math.round(v/10)*10;
    if (!failed && (S.factor === 1 || S.o.bidOnly)) pts[d] = round(total[d]);
    const base = failed ? (S.high === 250 ? 250 : 160)+belote[d] : round(total[t]);
    pts[w] = S.o.bidOnly ? base+S.high*S.factor : (base+S.high)*S.factor;
    return {pts,cards,last,extra,belote,total,failed,sweep,base,w};
  }

   
  function ccBid(S,p,level) {
    const h = S.hand[p], a = ccOptions(S,p), hard = level === 3, own = S.taker%2 === p%2;
    const min = S.high ? S.high+10 : 80;
    function rate(s) {
      let v = 0;
      for (const c of h) {
        const r = rk(c);
        if (s === 5) v += r === 10 ? 22 : r === 8 ? 11 : !r ? 4 : 0;
        else if (s === 4) v += !r ? 22 : r === 9 ? h.includes(c-9) ? 15 : 6 : 0;
        else if (su(c) === s) v += 9+(r === 10 ? 24 : r === 8 ? 15 : !r ? 6 : 0);
        else if (!r) v += 12;
      }
      for (const k of suits) if ((k === s || s === 5) && pair(h,k)) v += 20;
      return v;
    }
    const mate = S.auction.findLast(([q,b]) => q === (p^2) && b > 0);
    const support = mate ? mate[1]%10 : -1;
    const v = rate(S.trump), mine = S.auction.some(([q,b]) => q === p && b > 0);
    if (S.factor === 2) return hard && v+(mine ? 25 : 55) >= S.high ? -4 : -1;
    if (hard && a.includes(-2)) {
       
      const certain = suits.reduce((sum,s) => {
        if (S.trump < 4 && S.trump !== s) return sum;
        const top = 13*s+(S.trump === 4 ? 0 : 10);
        return sum+(h.includes(top) ? ccValue(S,top) : 0);
      },0);
      const blocked = S.trump === 4 || S.trump<4 && [11,12].some(r => h.includes(13*S.trump+r));
      if (certain && (S.high === 250 || blocked && certain+S.high > 162) || S.high+v >= 165) return -2;
    }
    if (min > 160) return -1;
    if (own) return hard && !mine && v >= 60 ? min+S.trump : -1;
    let best = -1, high = 0;
    for (const s of contracts) if (s<4 || S.o.special) {
      const n = rate(s)+(hard && s === support ? 22 : 0)+slip(level,20);
      if (n > high) { high = n; best = s; }
    }
    if (!hard) return high >= min-20 ? min+best : -1;
    if (high < min-40) return -1;
    if (best < 4 && h.every(c => su(c) === best)) return 250+best;
    return Math.max(min,Math.min(160,10*Math.floor((high-10)/10)))+best;
  }
  const coinche = { ...game('coinche'), options:ccOptions, take:ccTake, chooseTrump:ccBid, score:ccScore, value:ccValue,
    over:(S,totals) => Math.max(...totals) >= S.o.target && totals[0] !== totals[1] };

   
   
  const dutch = (S) => S.g === 'hartenjagen';
  function familyStart(g, dealer, o = {}, handNo = 0) {
    const nl = g === 'hartenjagen';
    if (nl ? o.mode === 1 : o.deals === 0) return start('hearts', dealer, o, handNo);
    const S = start(g, dealer, o, handNo);
    S.pts = [0, 0, 0, 0]; S.trump = -1;
    if (!nl && handNo >= 7) {
      S.turn = dealer;
      if (handNo === 11) Object.assign(S, { base: 0, low: [0, 0, 0, 0], high: [0, 0, 0, 0], out: [], excluded: suits.map(() => []) });
      else { S.phase = 'trump'; S.stock = S.hand.map((h) => h.splice(5)); }
    }
    return S;
  }
  function nameTrump(S, s) {
    if (!suits.includes(s)) throw Error('Invalid trump');
    S.trump = s; S.hand.forEach((h, p) => h.push(...S.stock[p])); delete S.stock; startPlay(S);
  }
  function cost(S, c) {
    if (dutch(S)) return c === QS ? 5 : c === 36 ? 2 : +(su(c) === 1);
    if (S.g === 'hearts') return c === QS ? 13 : +(su(c) === 1);
    const d = S.handNo, all = d === 6;
    return ((d === 1 || all) && su(c) === 1 ? 20 : 0) + ((d === 2 || all) && rk(c) === 11 ? 60 : 0) +
      ((d === 3 || all) && (rk(c) === 10 || rk(c) === 12) ? 30 : 0) + ((d === 4 || all) && c === 25 ? 150 : 0);
  }
  function trickValue(S, n = S.tricks + 1) {
    if (dutch(S)) return 0;
    const d = S.handNo;
    return d >= 7 ? 25 : -(d === 0 || d === 6 ? 20 : 0) - ((d === 5 || d === 6) && (n === 7 || n === 13) ? 75 : 0);
  }
  const fits = (S, c) => {
    const s = su(c), v = pw(c);
    return !S.base || (S.low[s] ? v === S.low[s] - 1 || v === S.high[s] + 1 : v === S.base);
  };
  function familyLegal(S, p) {
    if (S.g === 'hearts') return legal(S, p);
    const h = S.hand[p];
    if (S.low) return h.filter((c) => fits(S, c));
    if (S.trick.length) return legal(S, p);
    if (!dutch(S) && [1, 4, 6].includes(S.handNo)) {
      const rest = h.filter((c) => su(c) !== 1); if (rest.length) return rest;
    }
    return h;
  }
  function lottery(S, p, c) {
    if (c === -1) {
      if (familyLegal(S, p).length) throw Error('Illegal pass');
      if (S.excluded) S.excluded[p] = full.filter((x) => fits(S, x) || S.excluded[p].includes(x));
    } else {
      if (!fits(S, c) || !S.hand[p].includes(c)) throw Error('Illegal loteryjka card');
      const s = su(c), v = pw(c);
      S.base || (S.base = v); S.low[s] = Math.min(S.low[s] || v, v); S.high[s] = Math.max(S.high[s], v);
      S.hand[p].splice(S.hand[p].indexOf(c), 1); S.won[p].push(c);
      if (!S.hand[p].length) {
        S.pts[p] = S.out.length ? 500 : 800; S.out.push(p);
        if (S.out.length === 2) S.phase = 'done';
      }
    }
    do { p = (p + 1) % 4; } while (!S.hand[p].length);
    S.turn = p; return -1;
  }
  function familyPlay(S, p, c) {
    if (S.g === 'hearts') return play(S, p, c);
    if (S.low) return lottery(S, p, c);
    const w = play(S, p, c);
    if (w >= 0) {
      const points = S.last.reduce((n, t) => n + cost(S, t[1]), 0);
      S.pts[w] += dutch(S) ? points : trickValue(S, S.tricks) - points;
      if (dutch(S) && S.tricks === 8) S.phase = 'done';
    }
    return w;
  }
  function familyScore(S) {
    if (S.g === 'hearts') return score(S);
    const moon = dutch(S) ? S.pts.indexOf(15) : -1;
    return { pts: moon < 0 ? S.pts.slice() : suits.map((p) => p === moon ? 0 : 15), moon };
  }
  function familyOver(S, totals) {
    if (S.g === 'kierki') return S.o.deals === 7 ? S.handNo === 6 : !!S.low;
    return S.o.target ? Math.max(...totals) >= S.o.target : S.handNo === 7;
  }
   
  function lotChoice(S, h, L) {
    let best, high = -Infinity;
    for (const c of L) {
      const s = su(c), v = pw(c); let value = 0;
      for (const dir of [-1, 1]) {
        if (S.low[s] && (dir < 0 ? v > S.low[s] : v < S.high[s])) continue;
        const length = dir < 0 ? v - 1 : 13 - v;
        value -= length;
        for (const x of h) if (su(x) === s && (pw(x) - v) * dir > 0) value += 4;
      }
      if (!S.base) for (const x of h) value -= Math.abs(pw(x) - v);
      if (value > high) { high = value; best = c; }
    }
    return best;
  }
   
   
   
  function familySearch(S, p, L, totals) {
    const others = suits.filter((q) => q !== p), sign = dutch(S) ? -1 : 1;
    const rival = totals && totals.some((v) => v !== totals[0]) ? others.slice().sort((a, b) => (totals[b] - totals[a]) * sign)[0] : -1;
    const value = ({ pts }) => { const r = familyScore({ g: S.g, pts }).pts; return sign * (r[p] - r.reduce((a, b) => a + b) / 4 - (rival >= 0 ? r[rival] / 8 : 0)); };
    if (!S.low) return sampled(S, p, L, 16, value);
    const seen = new Set([...S.hand[p], ...S.won.flat()]), pool = full.filter((c) => !seen.has(c));
    const seats = pool.map((c) => others.filter((q) => !S.excluded[q].includes(c)));
    const ids = range(pool.length).sort((a, b) => seats[a].length - seats[b].length);
    const available = suits.map((q) => seats.filter((a) => a.includes(q)).length), sums = L.map(() => 0);
     
    const samples = 80;
    sums[L.indexOf(lotChoice(S, S.hand[p], L))] += 50 * samples;
    for (let k = 0; k < samples; k++) {
      const hand = suits.map((q) => q === p ? S.hand[p] : []), left = available.slice(), need = S.hand.map((h) => h.length);
      for (const i of ids) {
        const a = shuffle(seats[i]), q = a.find((x) => left[x] === need[x]) ?? a.find((x) => need[x]);
        hand[q].push(pool[i]); need[q]--;
        for (const x of a) left[x]--;
      }
      L.forEach((c, i) => {
        const D = { ...S, hand: hand.map((h) => h.slice()), pts: S.pts.slice(), won: [[], [], [], []], low: S.low.slice(), high: S.high.slice(), out: S.out.slice(), excluded: null };
        lottery(D, p, c);
        while (D.phase === 'play') { const q = D.turn, a = familyLegal(D, q); lottery(D, q, a.length ? lotChoice(D, D.hand[q], a) : -1); }
        sums[i] += value(D);
      });
    }
    return L[sums.indexOf(Math.max(...sums))];
  }
  function familyChoose(S, p, level, totals) {
    if (S.g === 'hearts') return choose(S, p, level);
    const L = familyLegal(S, p);
    if (L.length < 2) return L[0] ?? -1;
    if (level === 3) return familySearch(S, p, L, totals);
    const T = S.low ? null : tableOf(S, p), rule = (a) => (T ? T.rule(T, p, bits(a)) : lotChoice(S, S.hand[p], a)), c = rule(L);
     
    if (level === 2 || (T?.k && cost(S, c) >= (dutch(S) ? 5 : 30) && !heads(S, p, winner)(c))) return c;
    return careless(L, rule, lastCard(S, p, winner));
  }
  function familyTrump(S, p, level) {
    const v = suits.map(() => slip(level, 1.5));
    for (const c of S.hand[p]) v[su(c)] += 1 + (level === 3 ? pw(c) / 13 : 0);
    return v.indexOf(Math.max(...v));
  }
  const family = (g) => ({ ...game(g), start: (...a) => familyStart(g, ...a), cost, legal: familyLegal, play: familyPlay,
    choose: familyChoose, options: () => suits, take: nameTrump, chooseTrump: familyTrump, score: familyScore, over: familyOver });
   
  const ePack = short.filter((c) => pw(c) >= 8), britishPack = [...ePack, 52];
  const eSuit = (t, c) => c === 52 || (t >= 0 && c === (t ^ 2) * 13 + 10) ? t : su(c);
  const eRank = (t, c) => c === 52 ? 16 : rk(c) === 10 && eSuit(t, c) === t ? (su(c) === t ? 15 : 14) : pw(c);
  const eBeats = (t, c, b) => eSuit(t, c) === eSuit(t, b) ? eRank(t, c) > eRank(t, b) : eSuit(t, c) === t;
  const eNext = (p, out) => ((p + 1) % 4 === out ? p + 2 : p + 1) % 4;
  const eLead = (S, out) => eNext(S.o.british && out >= 0 ? out ^ 2 : S.dealer, out);
  const eForced = (S) => S.passes === 1 && (S.o.solo || S.o.british);
  function dealEuchre(S, pack) {
    if (S.o.british) S.o.target = 11;
    S.stock = pack ? pack.slice() : shuffle((S.o.british ? britishPack : ePack).slice());
    packet(S, 3); packet(S, 2);
    S.up = S.stock.shift();
    return Object.assign(S, { phase: 'trump', turn: S.up === 52 ? S.dealer : eNext(S.dealer), passes: 0,
      auction: [], trump: -1, taker: -1, out: -1, discard: -1 });
  }
  function eOptions(S) {
    if (S.up === 52) return suits;
    if (S.passes < 4) return [su(S.up), -1];
    const a = suits.filter((s) => s !== su(S.up));
    if (S.passes < 7 || !S.o.stick) a.push(-1);
    return a;
  }
  function eBegin(S) {
    S.phase = 'play'; S.turn = S.lead = eLead(S, S.out);
  }
  function eTake(S, t, alone = false) {
    if (S.phase !== 'trump' || !eOptions(S).includes(t)) throw Error('Invalid Euchre call');
    S.auction.push([S.turn, t]);
    if (t < 0) {
      S.turn = eNext(S.turn);
      if (++S.passes === 8) Object.assign(S, start('euchre', S.turn, S.o, S.handNo));
      return;
    }
    S.trump = t; S.taker = S.turn;
    if (alone || eForced(S)) S.out = S.taker ^ 2;
    if (S.passes >= 4 || S.dealer === S.out) return eBegin(S);
    S.turn = S.dealer; S.hand[S.turn].push(S.up); S.phase = 'discard';
  }
  function eDiscard(S, c, alone = false) {
    const h = S.hand[S.dealer];
    if (S.phase !== 'discard' || !h.includes(c) || (alone && S.taker !== S.dealer)) throw Error('Invalid Euchre discard');
    if (alone) S.out = S.dealer ^ 2;
    S.discard = c; h.splice(h.indexOf(c), 1); eBegin(S);
  }
  function eLegal(S, p) {
    const h = S.hand[p];
    if (p === S.out) return [];
    if (!S.trick.length) return h;
    const s = eSuit(S.trump, S.trick[0][1]), a = h.filter((c) => eSuit(S.trump, c) === s);
    return a.length ? a : h;
  }
  const eBest = (S) => S.trick.reduce((b, x) => eBeats(S.trump, x[1], b[1]) ? x : b);
  function ePlay(S, p, c) {
    if (S.phase !== 'play' || p !== S.turn || !eLegal(S, p).includes(c)) throw Error('Invalid Euchre play');
    if (S.trick.length) {
      const led = eSuit(S.trump, S.trick[0][1]);
      if (eSuit(S.trump, c) !== led && !S.shown[p].includes(led)) S.shown[p].push(led);
    }
    S.hand[p].splice(S.hand[p].indexOf(c), 1); S.trick.push([p, c]);
    if (S.trick.length < (S.out < 0 ? 4 : 3)) { S.turn = eNext(p, S.out); return -1; }
    const w = eBest(S)[0]; S.taken[w]++; S.won[w].push(...S.trick.map((x) => x[1]));
    S.last = S.trick; S.trick = []; S.turn = S.lead = w;
    if (++S.tricks === 5) S.phase = 'done';
    return w;
  }
  const ePoints = (n, out) => n < 3 ? -2 : n < 5 ? 1 : out < 0 ? 2 : 4;
  function eScore(S) {
    const tricks = [S.taken[0] + S.taken[2], S.taken[1] + S.taken[3]], t = S.taker % 2, pts = [0, 0];
    const v = ePoints(tricks[t], S.out);
    pts[v < 0 ? 1 - t : t] = Math.abs(v);
    return { tricks, pts, failed: v < 0 };
  }

   
  function eDrop(h, t) {
    let best, low = Infinity;
    for (const c of h) {
      const s = eSuit(t, c), v = eRank(t, c) + (s === t ? 20 : !rk(c) ? 8 : h.some((x) => x !== c && eSuit(t, x) === s) ? 4 : 0);
      if (v < low) { low = v; best = c; }
    }
    return best;
  }
  function eCount(h, t) {
    let n = 0;
    for (const c of h) n += eSuit(t, c) === t ? (eRank(t, c) >= 14 ? 3 : 2) : !rk(c) ? 1 : 0;
    return n;
  }
  function eBid(S, p, level, totals) {
    const a = eOptions(S);
    if (S.up === 52) return [Math.floor(rand() * 4), false];  
    if (level === 3) return eSearch(S, p, a, totals);
    const h = p === S.dealer && S.passes < 4 ? S.hand[p].concat(S.up) : S.hand[p];
    let best = -1, high = a.includes(-1) ? (eForced(S) ? 8 : 5) : -Infinity;
    for (const t of a) if (t >= 0) {
      const v = eCount(h, t) + slip(level, 2);
      if (v > high) { high = v; best = t; }
    }
    return [best, level > 1 && high >= 10];
  }
   
  function eQuick(h, t, p, led, top, w) {
    let best, high = -Infinity;
    for (const c of h) {
      const s = eSuit(t, c), n = eRank(t, c), cost = n + (s === t ? 12 : 0);
      const v = led < 0 ? (n >= 13 ? n : -cost) :
        (s === led ? 100 : 0) + (w !== (p ^ 2) && eBeats(t, c, top) ? 40 : 0) - cost;
      if (v > high) { high = v; best = c; }
    }
    return best;
  }
   
  function eRoll(S, hands, t, out, card) {
    const h = hands.map((a) => a.slice()), team = S.turn % 2, size = out < 0 ? 4 : 3;
    if (S.phase === 'trump' && S.passes < 4 && out !== S.dealer) {
      const d = h[S.dealer]; d.push(S.up); d.splice(d.indexOf(eDrop(d, t)), 1);
    }
    if (S.phase === 'discard') h[S.dealer].splice(h[S.dealer].indexOf(card), 1);
    let p = S.phase === 'play' ? S.turn : eLead(S, out), n = S.taken[team] + S.taken[team + 2];
    for (let i = S.tricks; i < 5; i++) {
      let w = -1, led = -1, top = -1;
      for (let j = 0; j < size; j++) {
        const old = i === S.tricks && S.trick[j];
        const q = old ? old[0] : p;
        const c = old ? old[1] : S.phase === 'play' && i === S.tricks && j === S.trick.length ? card : eQuick(h[q], t, q, led, top, w);
        if (!old) { h[q].splice(h[q].indexOf(c), 1); p = eNext(q, out); }
        if (!j) led = eSuit(t, c);
        if (!j || eBeats(t, c, top)) { w = q; top = c; }
      }
      if (w % 2 === team) n++;
      p = w;
    }
    return n;
  }
   
   
  function eSearch(S, p, choices, totals) {
    const bid = S.phase === 'trump', own = S.hand[p], seen = new Set([...own, ...S.won.flat(), ...S.trick.map((x) => x[1])]);
    if (p === S.dealer) seen.add(S.discard);
    const pickup = !bid && S.passes < 4 && !seen.has(S.up) && S.dealer !== S.out && !S.shown[S.dealer].includes(S.trump);
    seen.add(S.up);
    const pool = (S.o.british ? britishPack : ePack).filter((c) => !seen.has(c));
    const others = suits.filter((q) => q !== p && q !== S.out).sort((a,b) => S.shown[b].length - S.shown[a].length);
    const options = [];
    for (const x of choices) {
      if (bid && x < 0) continue;
      if (!bid || !eForced(S)) options.push([x, S.out]);
      if ((bid || S.phase === 'discard' && S.up === 52) && (totals?.[p % 2] + 2 < S.o.target || !totals || eForced(S))) options.push([x, p ^ 2]);
    }
    const sums = options.map(() => 0), h = suits.map((q) => q === p ? own : []);
    const samples = bid ? 64 : 32;
    let weight = 0;
    for (let k = 0; k < samples * 4 && weight < samples; k++) {
      shuffle(pool);
      let left = pool.length, valid = true, prob = 1;
      for (const q of others) {
        const a = h[q]; a.length = 0;
        if (pickup && q === S.dealer && rand() < .95) a.push(S.up);
        for (let j = left - 1; j >= 0 && a.length < S.hand[q].length; j--) {
          const c = pool[j];
          if (S.shown[q].includes(eSuit(S.trump, c))) continue;
          a.push(c); pool[j] = pool[--left]; pool[left] = c;
        }
        if (a.length < S.hand[q].length) { valid = false; break; }
         
        if (q === S.taker && S.up !== 52 && !(S.o.stick && S.passes === 7)) {
          if (eCount(a, S.trump) + 2 * (5 - a.length) < 6) prob *= .3;
        } else if (S.up !== 52 && (q - S.dealer + 3) % 4 < S.passes && eCount(a, su(S.up)) >= 6) prob *= .4;
      }
      if (!valid) continue;
      weight += prob;
      for (let j = 0; j < options.length; j++) {
        const [x, out] = options[j], n = eRoll(S, h, bid ? x : S.trump, out, x);
        const v = bid || S.taker % 2 === p % 2 ? ePoints(n, out) : -ePoints(5 - n, out);
        sums[j] += prob * (v + .025 * (n - 3));
      }
    }
    const high = Math.max(...sums), [x, out] = options[sums.indexOf(high)];
    if (!bid) return [x, out === (p ^ 2)];
     
    const pass = [0, .35, 0, -.2, -.15, 0, -.15, 0][S.passes];
    return choices.includes(-1) && high <= weight * pass ? [-1, false] : [x, out >= 0];
  }
  function eChoose(S, p, level, totals) {
    let a = eLegal(S, p);
    if (a.length === 1) return a[0];
    const [w, top] = S.trick.length ? eBest(S) : [-1, -1], led = top < 0 ? -1 : eSuit(S.trump, S.trick[0][1]);
    const rule = (h) => eQuick(h, S.trump, p, led, top, w);
    if (level < 3) return level === 2 ? rule(a) : careless(a, rule, lastCard(S, p, eBest, S.out < 0 ? 4 : 3));
    if (w === (p ^ 2) && led !== S.trump && a.some((c) => eSuit(S.trump, c) !== S.trump))
      a = a.filter((c) => eSuit(S.trump, c) !== S.trump);
    return eSearch(S, p, a, totals)[0];
  }
  const euchre = { ...game('euchre'), suit: eSuit, rank: eRank, options: eOptions, forced: eForced, take: eTake, discard: eDiscard,
    legal: eLegal, winner: (S) => eBest(S)[0], play: ePlay, score: eScore, over: (S, totals) => Math.max(...totals) >= S.o.target,
    chooseTrump: eBid, choose: eChoose, chooseDiscard: (S, p, level, totals) => level === 3 ? eSearch(S, p, S.hand[p], totals) :
      [level === 1 ? careless(S.hand[p], (h) => eDrop(h, S.trump)) : eDrop(S.hand[p], S.trump), S.up === 52 && level === 2 && eCount(S.hand[p], S.trump) >= 10] };
   
  const pDeck = range(104).filter(c => !rk(c) || rk(c) >= 8), ps = c => su(c % 52);
  const pRanks = [5,,,,,,,,0,4,1,2,3], pr = c => pRanks[rk(c)], counter = c => pr(c) >= 3 ? 10 : 0;
  function dealPin(S, pack = shuffle(pDeck.slice())) {
    pack.forEach((c,i) => S.hand[(S.dealer + 1 + Math.floor(i/3)) % 4].push(c));
    return Object.assign(S,{ phase:'auction', turn:(S.dealer+1)%4, high:0, taker:-1, trump:-1, sent:[], auction:[] });
  }
   
  const pCounts = new Uint8Array(52), pAround = [100,,,,,,,,,,40,60,80];
  function pMeld(h,t,extra = true,show = true) {
    const n = pCounts.fill(0), used = show && new Uint8Array(52);
    for (const c of h) n[c%52]++;
    let pts = 0, deece = 0;
    for (let s = 0; s < 4; s++) {
      const i = 13*s, k = n[i+12], q = n[i+11], m = Math.min(k,q);
      const run = s === t && Math.min(m,n[i],n[i+9],n[i+10]);
      if (run) {
        pts += run === 2 ? 1500 : 150 + 40*(extra ? k+q-2 : m-1);
        if (show) {
          used[i] = used[i+9] = used[i+10] = run;
          used[i+12] = extra ? k : m; used[i+11] = extra ? q : m;
        }
      } else {
        pts += m*(s === t ? 40 : 20);
        if (show) used[i+12] = used[i+11] = m;
      }
      if (s === t) { deece = 10*n[i+8]; pts += deece; if (show) used[i+8] = n[i+8]; }
    }
    const pin = Math.min(n[QS],n[JD]);
    pts += pin === 2 ? 300 : 40*pin;
    if (show) { used[QS] = Math.max(used[QS],pin); used[JD] = Math.max(used[JD],pin); }
    for (const r of [0,12,11,10]) {
      const a = Math.min(n[r],n[r+13],n[r+26],n[r+39]);
      pts += (a === 2 ? 10 : a)*pAround[r];
      if (show && a) for (let i = r; i < 52; i += 13) used[i] = Math.max(used[i],a);
    }
    if (!show) return pts;
    return { pts, deece, cards:h.filter(c => used[c%52] && used[c%52]--) };
  }
  const pSuits = h => [0,1,2,3].filter(s => h.some(c => ps(c) === s && rk(c) === 11) && h.some(c => ps(c) === s && rk(c) === 12));
  function pLay(S) {
    S.phase = 'meld'; S.turn = S.taker;
    S.meld = S.hand.map(h => pMeld(h,S.trump,S.o.extra));
    S.points = [0,1].map(i => S.meld[i].pts + S.meld[i+2].pts);
    S.set = S.trump < 0 || S.high > S.points[S.taker%2]+250;
  }
  function pBid(S,p,b) {
    if (S.phase !== 'auction' || p !== S.turn || (b !== 0 && b !== -2 &&
        (!Number.isSafeInteger(b) || b%10 || b < S.high+10 || b < 250 || !pSuits(S.hand[p]).length))) throw Error('Invalid bid');
    S.auction.push([p,b]); S.bids[p] = b;  
    if (b > 0) { S.high = b; S.taker = p; }
    do S.turn = (S.turn+1)%4; while ([0,-2].includes(S.bids[S.turn]));
    if (S.bids.filter(x => x === 0 || x === -2).length < 3) return;
    if (!S.high) { S.high = 250; S.taker = S.turn; S.bids[S.turn] = 250; }
    if (!pSuits(S.hand[S.turn]).length) return pLay(S);
    S.phase = 'name';
  }
  function pName(S,t) {
    if (S.phase !== 'name' || !pSuits(S.hand[S.turn]).includes(t)) throw Error('Trump needs a marriage');
    S.trump = t;
    if (!S.o.exchange) return pLay(S);
    S.turn ^= 2; S.phase = 'exchange';
  }
  function pPass(S,a) {
    const h = S.hand[S.turn];
    if (S.phase !== 'exchange' || a.length !== 4 || new Set(a).size !== 4 || !a.every(c => h.includes(c))) throw Error('Pass four cards');
    S.sent[S.turn] = a.slice(); S.hand[S.turn] = h.filter(c => !a.includes(c));
    S.turn ^= 2; S.hand[S.turn].push(...a);
    if (S.turn !== S.taker) pLay(S);
  }
  function pBegin(S,fold = false) {
    if (S.phase !== 'meld') throw Error('No meld to pick up');
    S.fold = S.set || fold; S.phase = S.fold ? 'done' : 'play'; S.lead = S.turn = S.taker;
  }
  const pBeats = (c,b,t) => ps(c) === ps(b) ? pr(c) > pr(b) : ps(c) === t;
  const pBest = S => S.trick.reduce((a,b) => pBeats(b[1],a[1],S.trump) ? b : a);
  function pLegal(S,p) {
    const h = S.hand[p], t = S.trump;
    if (!S.trick.length) return h;
    const s = ps(S.trick[0][1]), top = pBest(S)[1];
    let a = h.filter(c => ps(c) === s);
    if (!a.length) a = h.filter(c => ps(c) === t);
    if (!a.length) return h;
    const win = a.filter(c => pBeats(c,top,t));
    return win.length ? win : a;
  }
  function pPlay(S,p,c) {
    if (S.phase !== 'play' || S.turn !== p || !pLegal(S,p).includes(c)) throw Error('Invalid Pinochle play');
    S.hand[p].splice(S.hand[p].indexOf(c),1);
    if (S.trick.length && ps(c) !== ps(S.trick[0][1])) {
      S.shown[p].push(ps(S.trick[0][1]));
      if (ps(c) !== S.trump) S.shown[p].push(S.trump);
    }
    S.trick.push([p,c]); S.turn = (p+1)%4;
    if (S.trick.length < 4) return -1;
    const w = pBest(S)[0]; S.taken[w]++; S.won[w].push(...S.trick.map(x => x[1]));
    S.last = S.trick; S.trick = []; S.turn = S.lead = w;
    if (++S.tricks === 12) S.phase = 'done';
    return w;
  }
  function pScore(S) {
    const t = S.taker%2, d = 1-t, cards = [0,0], meld = S.points.slice();
    S.won.forEach((a,p) => { for (const c of a) cards[p%2] += counter(c); });
    if (!S.fold) {
      cards[S.lead%2] += 10;
      if (!cards[d] && meld[d] !== S.meld[d].deece + S.meld[d+2].deece) meld[d] = 0;
    }
    const pts = cards.map((v,i) => v+meld[i]), failed = S.fold || pts[t] < S.high;
    if (failed) pts[t] = -S.high;
    return { pts, cards, meld, failed };
  }
  function pMatch(S,totals) {
    const t = S.taker%2;
    if (!S.o.target) return S.handNo < 3 ? -1 : totals[0] === totals[1] ? 2 : Number(totals[1] > totals[0]);
    return totals[t] >= S.o.target ? t : totals[1-t] >= S.o.target ? 1-t : -1;
  }
   
  function pSend(h,t,back,extra,n = 4) {
    const a = h.slice(), out = [];
    if (!back) {
      const value = c => 20*(ps(c) === t) + 10*(!rk(c)) + pr(c) + 4*([QS,JD].includes(c%52));
      return a.sort((x,y) => value(y)-value(x)).slice(0,n);
    }
    while (out.length < n) {
      let best = -Infinity, pick;
      const count = [0,0,0,0];
      for (const c of a) count[ps(c)]++;
      for (let i = 0; i < a.length; i++) {
        const c = a[i], last = a.pop(); if (i < a.length) a[i] = last;
        const v = pMeld(a,t,extra,false) - 25*(ps(c) === t) - 20*(!rk(c)) - pr(c) - 2*count[ps(c)];
        a.push(last); a[i] = c;
        if (v > best) { best = v; pick = c; }
      }
      out.push(pick); a.splice(a.indexOf(pick),1);
    }
    return out;
  }
   
  function pQuick(h,t,p,led,top,w) {
    let best = -Infinity, card;
    for (const c of h) {
      const s = ps(c), r = pr(c);
      let v;
      if (led < 0) v = r === 5 ? 20 : s === t ? -5 : -r;
      else {
        const win = pBeats(c,top,t);
        v = (s === led ? 200 : s === t ? 100 : 0) + (win ? 40 + r : (w === (p^2) ? counter(c) : -counter(c)) - r);
      }
      if (v > best) { best = v; card = c; }
    }
    return card;
  }
   
  function pRoll(h,t,p,trick,first) {
    const side = p%2;
    let led = -1, w = -1, top, value = 0, points = 0, n = trick.length;
    for (const [q,c] of trick) {
      if (led < 0) led = ps(c);
      if (w < 0 || pBeats(c,top,t)) { w = q; top = c; }
      value += counter(c);
    }
    while (h[p].length) {
      const a = h[p], c = first ?? pQuick(a,t,p,led,top,w);
      first = null; a.splice(a.indexOf(c),1);
      if (led < 0 || pBeats(c,top,t)) { w = p; top = c; }
      if (led < 0) led = ps(c);
      value += counter(c);
      if (++n === 4) {
        if (w%2 === side) points += value + (a.length ? 0 : 10);
        led = -1; n = value = 0; p = w;
      } else p = (p+1)%4;
    }
    return points;
  }
  function pEstimate(S,p,t,level) {
    const h = S.hand[p], extra = S.o.extra;
    if (level < 3) return pMeld(h,t,extra,false) + 100 + 15*h.filter(c => !rk(c) || ps(c) === t).length + 60*S.o.exchange;
    const pool = pDeck.filter(c => !h.includes(c)), scores = [];
    for (let i = 0; i < 24; i++) {
      shuffle(pool);
      let a = h.slice(), b = pool.slice(0,12);
      if (S.o.exchange) {
        const give = pSend(b,t,false,extra); a.push(...give);
        const back = pSend(a,t,true,extra);
        b = b.filter(c => !give.includes(c)).concat(back); a = a.filter(c => !back.includes(c));
      }
      const meld = pMeld(a,t,extra,false) + pMeld(b,t,extra,false);
      scores.push(meld + pRoll([a,pool.slice(12,24),b,pool.slice(24)],t,0,[]));
    }
     
    return scores.sort((a,b) => a-b)[10];
  }
  function pCall(S,p,level) {
    const h = S.hand[p], suits = pSuits(h), bid = S.phase === 'auction', min = S.high ? S.high+10 : 250;
    const help = S.bids[p^2] === -2 ? 20 : 0;
    let limit = 0, suit;
    if (!bid || S.taker !== (p^2)) for (const t of suits) {
      const v = pEstimate(S,p,t,level)+slip(level,60);
      if (v > limit) { limit = v; suit = t; }
    }
    if (!bid) return suit;
    if (limit + help >= min) return min;
    return h.filter(c => !rk(c)).length >= 3 || pMeld(h,-1,true,false) >= 80 ? -2 : 0;
  }
  function pChoose(S,p,level) {
    const a = pLegal(S,p), t = S.trump;
    const L = a.filter((c,i) => !a.slice(0,i).includes((c+52)%104));
    if (L.length === 1) return L[0];
    const [w,top] = S.trick.length ? pBest(S) : [-1,-1];
    const rule = h => pQuick(h,t,p,w < 0 ? -1 : ps(S.trick[0][1]),top,w), quick = rule(a);
    if (level === 1) return careless(a,rule,lastCard(S,p,pBest));
    if (level === 2) return quick;
     
    const seen = new Set([...S.won.flat(),...S.trick.map(x => x[1]),...S.hand[p]]);
    const known = S.meld.map((m,q) => q === p ? S.hand[p] : m.cards.filter(c => !seen.has(c)));
    if (p%2 === S.taker%2 && S.sent[p]) for (const c of S.sent[p]) if (!seen.has(c) && !known[p^2].includes(c)) known[p^2].push(c);
    for (const c of known.flat()) seen.add(c);
    const pool = pDeck.filter(c => !seen.has(c)), others = [0,1,2,3].filter(q => q !== p).sort((x,y) => S.shown[y].length-S.shown[x].length);
    const sums = L.map(() => 0), team = S.taker%2;
    let need = S.high-S.points[team], left = 250;
    S.won.forEach((cards,q) => { for (const c of cards) { left -= counter(c); if (q%2 === team) need -= counter(c); } });
    let count = 0;
    for (let k = 0; k < 72 && count < 16; k++) {
      shuffle(pool);
      const h = known.map(v => v.slice());
      let end = pool.length;
      for (const q of others) for (let j = end-1; j >= 0 && h[q].length < S.hand[q].length; j--) {
        const c = pool[j]; if (S.shown[q].includes(ps(c))) continue;
        h[q].push(c); pool[j] = pool[--end]; pool[end] = c;
      }
      if (end) continue;
      count++;
      for (let i = 0; i < L.length; i++) {
        const points = pRoll(h.map(v => v.slice()),t,p,S.trick,L[i]);
        const made = (team === p%2 ? points : left-points) >= need;
        sums[i] += points + (made === (team === p%2) ? S.high : 0);
      }
    }
    const best = Math.max(...sums);
    return sums[L.indexOf(quick)] === best ? quick : L[sums.indexOf(best)];
  }
  const pinochle = { ...game('pinochle'), suit:ps, rank:pr, suits:pSuits, meld:pMeld, bid:pBid, name:pName, pass:pPass,
    begin:pBegin, legal:pLegal, winner:S => pBest(S)[0], play:pPlay, score:pScore, match:pMatch, chooseBid:pCall, choose:pChoose,
    choosePass:(S,p,l) => l === 1 ? shuffle(pSend(S.hand[p],S.trump,p === S.taker,S.o.extra,6)).slice(0,4) : pSend(S.hand[p],S.trump,p === S.taker,S.o.extra) };

   
  const right = (p) => (p + 3) % 4;
  function saDeal(S, pack) {
    S.stock = pack ? pack.slice() : shuffle(short.slice());
    packet(S, 3); packet(S, 2);
    return Object.assign(S, { phase:'trump', turn:right(S.dealer), up:S.stock.shift(), round:1, stage:'buy', queue:[],
      auction:[], taker:-1, trump:-1, factor:1, locked:false, calls:[], announced:[0,0], belote:[0,0], owner:-1,
      known:{}, played:[[],[],[],[]], projects:[], declared:[], best:0 });
  }
  function saOptions(S) {
    if (S.stage === 'suit') return suits.filter((s) => s !== su(S.up));
    if (S.stage === 'raise') {
      const b = ['','double','three','four','coffee'][S.factor];
      return S.trump !== 4 && S.factor % 2 ? [b,b+'Lock','pass'] : [b,'pass'];
    }
    if (S.stage === 'sun') return ['sun','pass'];
    const late = S.turn === S.dealer || right(S.turn) === S.dealer;
    return late && (S.round === 1 || S.o.ashkal) ? ['hokom','sun','ashkal','pass'] : ['hokom','sun','pass'];
  }
  function saTake(S, b, totals = [0,0]) {
    if (S.phase !== 'trump' || !saOptions(S).includes(b)) throw Error('Invalid Baloot bid');
    const p = S.turn, first = right(S.dealer), order = [first,S.dealer ^ 2,(S.dealer+1)%4,S.dealer];
    const i = (first - p + 4) % 4;
    S.auction.push([p,b,S.round,S.stage]);
    if (S.stage === 'raise') {
      if (b === 'pass') {
        if (S.queue.length) { S.turn = S.queue.shift(); return; }
      } else {
        if (S.factor === 1) S.doubler = p;
        S.factor++; S.locked = b.endsWith('Lock'); S.queue = [];
        if (S.trump !== 4 && S.factor < 5) { S.turn = S.factor === 3 ? S.doubler : S.taker; return; }
      }
      return startPlay(S);
    }
    if (S.stage === 'suit') S.trump = b;
    else {
      if (S.stage === 'buy' && b === 'pass') {
        S.turn = right(p);
        if (p === S.dealer && ++S.round === 3) Object.assign(S, start('baloot',first,S.o,S.handNo));
        return;
      }
       
      if (b !== 'pass') {
        S.taker = b === 'ashkal' ? p ^ 2 : p;
        S.trump = b === 'hokom' ? (S.round === 1 ? su(S.up) : -1) : 4;
        S.queue = b === 'hokom' ? order.slice(i+1) : [];
        if (S.round === 1) S.queue.push(...order.slice(0,i).reverse());
      }
      if (S.queue.length) { S.stage = 'sun'; S.turn = S.queue.shift(); return; }
      if (S.trump < 0) { S.stage = 'suit'; S.turn = S.taker; return; }
    }
    S.hand[S.taker].push(S.up); S.known[S.up] = S.taker; packet(S,3);
    if (S.o.double && (S.trump !== 4 || (totals[0]-100)*(totals[1]-100) < 0)) {
      S.stage = 'raise'; S.turn = right(S.taker); S.queue = [S.turn ^ 2];
    } else startPlay(S);
  }
  function saLegal(S, p) {
    const h = S.hand[p], t = S.trump;
    if (!S.trick.length) {
      if (!S.locked) return h;
      const plain = h.filter((c) => su(c) !== t);
      return plain.length ? plain : h;
    }
    const led = su(S.trick[0][1]), same = h.filter((c) => su(c) === led);
    if (led !== t && same.length) return same;
    if (t === 4) return h;
    const [w,b] = bestCard(S), mate = w === (p ^ 2);
    if (mate && (led === t || S.trick.length === 3 || !rk(b) || S.ekka)) return same.length ? same : h;
    const over = h.filter((c) => su(c) === t && beats(S,c,b));
    return over.length ? over : same.length ? same : h;
  }
   
  function saProjects(h, t) {
    const list = [], sun = t === 4;
    for (const r of [0,12,11,10,9]) {
      const cards = suits.map((s) => 13*s+r);
      if (cards.every((c) => h.includes(c))) list.push({cards, type:sun && !r ? 400 : 100, square:true, rank:r});
    }
    for (const s of suits) for (let hi = 13; hi >= 8; hi--) {
      const cards = [];
      for (let r = hi; r >= 6 && cards.length < 5; r--) {
        const c = 13*s + r%13;
        if (!h.includes(c)) break;
        cards.push(c);
        if (cards.length >= 3) list.push({cards:cards.slice(),type:[,,,20,50,100][cards.length],rank:hi%13});
      }
    }
    for (const a of list) {
      a.pts = a.type === 400 ? 40 : a.type / (sun ? 5 : 10);
      a.key = a.type * 100 + (a.square ? 20 : 0) + (a.rank || 13);
    }
    list.sort((a,b) => b.key-a.key);
    const second = list.find((a) => !a.cards.some((c) => list[0].cards.includes(c)));
    return second ? [list[0],second] : list.slice(0,1);
  }
  function saOffer(S,p) {
    const a = saProjects(S.hand[p],S.trump)[0];
    return a && a.type >= Math.floor(S.best/100) ? a : null;
  }
  function saDeclare(S,p,c) {
    const team = p%2, t = S.trump, h = S.hand[p];
    S.calls = [];
    if (!S.tricks) {
      const list = saProjects(h,t), a = list[0];
      S.projects[p] = list;
      if (a && S.choice !== false && a.type >= Math.floor(S.best/100)) {
        S.declared[p] = a.type; S.calls.push([p,'project',a.type]);
        if (a.key > S.best) { S.best = a.key; S.owner = team; S.bestSeat = p; }
      }
      delete S.choice;
      if (t !== 4 && pair(h,t)) S.pairSeat = p;
    }
    if (S.tricks === 1 && team === S.owner) for (const a of S.projects[p]) {
      S.calls.push([p,'show',a]); S.announced[team] += a.pts;
      for (const x of a.cards) S.known[x] = p;
      if (p !== S.pairSeat) continue;
      const both = pair(a.cards,t);
      if (a.type === 100 && (both || a.square && a.rank >= 11)) S.pairSeat = -1;
      else if (both) S.belote[team] = 2;
    }
    if (S.pairSeat === p && !S.belote[team] && su(c) === t && rk(c) >= 11 && !pair(h,t)) {
      S.belote[team] = 2; S.calls.push([p,'baloot']);
    }
    if (!S.trick.length) {
      S.ekka = t !== 4 && su(c) !== t && rk(c) !== 0 && order[0].slice(strength(S,c)+1).every((r) => S.won.some((a) => a.includes(13*su(c)+r)));
      if (S.ekka) S.calls.push([p,'ekka']);
    }
    S.played[p].push(c);
  }
  function saScore(S) {
    const t = S.taker%2, f = S.factor, sun = S.trump === 4, count = t ^ (f%2), base = sun ? 26 : 16;
    const raw = [0,0], cards = [0,0], extra = [0,0], bonus = S.announced.slice(), belote = S.belote.slice();
    S.won.forEach((h,p) => { for (const c of h) raw[p%2] += points(S,c); });
    raw[S.lead%2] += 10;
    const n = raw[count], digit = n%10;
    cards[count] = sun && digit === 5 ? n/5 : Math.floor((n+4)/10)*(sun ? 2 : 1);
    cards[1-count] = base - cards[count];
    const sweep = [0,1].findIndex((i) => S.taken[i]+S.taken[i+2] === 8);
    if (sweep >= 0) { bonus[1-sweep] = belote[1-sweep] = 0; extra[sweep] = sun ? 18 : 9; }
    const total = [0,1].map((i) => cards[i]+bonus[i]+belote[i]+extra[i]);
    const tie = sun ? digit === 0 || digit === 5 : digit === 1;
    const w = sweep >= 0 ? sweep : total[0] !== total[1] ? +(total[1] > total[0]) : tie ? t :
      digit > 0 && digit <= 5 ? count : 1-count;
    const split = f === 1 && w === t, pts = split ? total.slice() : [0,0];
    if (!split && f < 5) pts[w] = (base + extra[w])*f + (bonus[0]+bonus[1])*Math.min(f,2) + belote[0]+belote[1];
    return {raw,cards,bonus,belote,extra,total,pts,sweep,w,failed:w !== t};
  }
   
  function saCount(h,t) {
    let v = 0;
    for (const c of h) {
      const r = rk(c);
      if (su(c) === t) v += 2 + (r === 10 ? 6 : r === 8 ? 4 : !r ? 2 : 0);
      else if (!r) v += 4;
      else if (r === 9) v += h.includes(su(c)*13) ? 3 : 1;
    }
    return v;
  }
  function saBid(S,p,level,totals = [0,0]) {
    const a = saOptions(S), h = S.hand[p], hard = level === 3;
    const count = (h,t) => saCount(h,t) + slip(level,3) + (hard ? saProjects(h,t).reduce((n,x) => n+x.pts*(t === 4 ? .5 : 1),0) + (t !== 4 && pair(h,t) ? 2 : 0) : 0);
    if (S.stage === 'raise') {
      if (!hard) return 'pass';
      const n = count(h,S.trump), tr = h.filter((c) => su(c) === S.trump).length;
      if (n < (S.trump === 4 ? 15 : [0,18,23,25,27][S.factor]) && !(S.factor === 4 && totals[1-p%2] >= 136)) return 'pass';
      return a.length === 3 && tr < 3 ? a[1] : a[0];
    }
    const cards = h.concat(S.up), up = su(S.up);
    const choices = S.stage === 'suit' ? a : S.round === 1 ? [up] : suits.filter((s) => s !== up);
    const value = suits.map((s) => count(cards,s)), best = choices.reduce((x,y) => value[x] >= value[y] ? x : y);
    if (S.stage === 'suit') return best;
    if (S.stage === 'sun' && p%2 === S.taker%2) return 'pass';
    const sun = count(cards,4) - (hard ? 10 : 7);
    const hokom = S.stage === 'sun' ? -Infinity : value[best] - (hard ? 14 : 10);
    if (Math.max(sun,hokom) < 0) return 'pass';
    if (hokom > sun) return 'hokom';
    return hard && a.includes('ashkal') && count(h,4) >= 9 && rk(S.up) !== 0 && !saProjects(cards,4).length ? 'ashkal' : 'sun';
  }
   
  function saRoll(S,hand,p,c) {
    const D = {hand:hand.map((a) => a.slice()),trump:S.trump,locked:S.locked,trick:S.trick.slice(),ekka:S.trick.length && S.ekka};
    let q = p, margin = 0;
    for (let i = S.tricks; i < 8; i++) {
      let n = i === 7 ? 10 : 0;
      for (const x of D.trick) n += points(D,x[1]);
      while (D.trick.length < 4) {
        const x = c ?? jQuick(D,q,saLegal(D,q));
        c = null; D.hand[q].splice(D.hand[q].indexOf(x),1);
        D.trick.push([q,x]); n += points(D,x); q = right(q);
      }
      q = bestCard(D)[0]; margin += q%2 === p%2 ? n : -n;
      D.trick = []; D.ekka = false;
    }
    return margin;
  }
  function saChoose(S,p,level) {
    const L = saLegal(S,p);
    if (L.length === 1) return L[0];
    if (level === 1) return careless(L,(a) => jQuick(S,p,a),lastCard(S,p,bestCard));
    if (level === 2) return jQuick(S,p,L);
    const seen = new Set([...S.hand[p],...S.played.flat()]), pool = short.filter((c) => !seen.has(c));
    const seats = pool.map((c) => suits.filter((q) => q !== p && !S.shown[q].includes(su(c)) && (S.known[c] ?? q) === q));
    const ids = range(pool.length).sort((a,b) => seats[a].length-seats[b].length);
    const available = suits.map((q) => seats.filter((a) => a.includes(q)).length), sums = L.map(() => 0);
    let samples = 0;
    for (let k = 0; k < 96 && samples < 24; k++) {
      const hand = suits.map((q) => q === p ? S.hand[p] : []), left = available.slice(), need = S.hand.map((h) => h.length);
      let valid = true;
      for (const i of ids) {
        const a = shuffle(seats[i]), q = a.find((x) => left[x] === need[x] && need[x]) ?? a.find((x) => need[x]);
        if (q == null) { valid = false; break; }
        hand[q].push(pool[i]); need[q]--;
        for (const x of a) left[x]--;
      }
      if (!valid) continue;
      let weight = 1;
      for (const q of [S.taker,S.doubler]) if (q != null && q !== p) {
        const v = saCount(hand[q].concat(S.played[q]),S.trump);
        if (v < (S.trump === 4 ? 10 : 14)) weight *= .25;
      }
      samples++;
      for (let i = 0; i < L.length; i++) sums[i] += weight*saRoll(S,hand,p,L[i]);
    }
    return samples ? L[sums.indexOf(Math.max(...sums))] : jQuick(S,p,L);
  }
  const baloot = { ...game('baloot'), options:saOptions, take:saTake, legal:saLegal, chooseTrump:saBid, choose:saChoose,
    declarations:saProjects, offer:saOffer, score:saScore, strength, points,
    over:(S,totals) => S.factor === 5 || !S.o.target || Math.max(...totals) >= S.o.target && totals[0] !== totals[1] };
   
  const crDeck = pDeck.slice(0,24), crValue = c => [0,2,3,4,10,11][pr(c)];
  const crSeats = n => n === 2 ? [0,2] : n === 3 ? [0,1,3] : [0,1,2,3];
  const crMate = c => rk(c) === 11 ? c+1 : rk(c) === 12 ? c-1 : -1;
  const crPair = (h,c) => h.includes(crMate(c));
  function crDeal(S, pack = shuffle(crDeck.slice())) {
    const seats = crSeats(S.o.players), n = seats.length;
    if (!seats.includes(S.dealer)) S.dealer = seats.find(p => p > S.dealer) ?? 0;
    const i = seats.indexOf(S.dealer);
    const order = seats.slice(i+1).concat(seats.slice(0,i+1)), sides = n === 4 ? [0,1,0,1] : range(4).map(p => seats.indexOf(p));
    const next = range(4).map(p => seats[(seats.indexOf(p)+1)%n]), zeros = n === 3 ? [0,0,0] : [0,0];
    const stock = pack.slice();
    for (const p of order) S.hand[p] = stock.splice(0,n === 2 ? 8 : 12/n);
    return Object.assign(S,{seats,order,sides,next,stock,phase:'bid',turn:order[0],high:0,taker:-1,trump:-1,
      cards:zeros.slice(),bonus:zeros,known:[[],[],[],[]]});
  }
  function crLimit(h) {
    const pairs = h.filter(c => rk(c) === 12 && crPair(h,c)).length;
    return pairs >= 2 ? 6 : pairs ? 5 : 3;
  }
  function crBid(S,p,b) {
    if (S.phase !== 'bid' || p !== S.turn || !Number.isInteger(b) || b && (b <= S.high || b > crLimit(S.hand[p]))) throw Error('Invalid Cruce bid');
    S.bids[p] = b;
    if (b) { S.high = b; S.taker = p; }
    S.turn = S.next[p];
    if (p !== S.dealer && b !== 6) return;
    if (!S.high) { S.phase = 'redeal'; return; }
    if (S.seats.length > 2) for (const q of S.order) S.hand[q].push(...S.stock.splice(0,12/S.seats.length));
    S.phase = 'play'; S.turn = S.lead = S.taker;
  }
  const crLegal = (S,p) => S.stock.length ? S.hand[p] : pLegal(S,p);
  const crCall = (S,p,c) => !S.trick.length && S.hand[p].includes(c) && crPair(S.hand[p],c) ? S.trump < 0 || su(c) === S.trump ? 40 : 20 : 0;
  function crPlay(S,p,c) {
    if (S.phase !== 'play' || S.turn !== p || !crLegal(S,p).includes(c)) throw Error('Invalid Cruce play');
     
    if (!S.stock.length && S.trick.length) {
      const led = su(S.trick[0][1]), best = pBest(S)[1];
      if (su(c) !== led) {
        S.shown[p].push(...crDeck.filter(x => su(x) === led || (su(c) !== S.trump && su(x) === S.trump)));
      }
      if (su(c) === su(best) && pr(c) < pr(best)) S.shown[p].push(...crDeck.filter(x => su(x) === su(c) && pr(x) > pr(best)));
    }
    const call = crCall(S,p,c);
    if (call) S.known[p].push(crMate(c));
    return crStep(S,p,c,call);
  }
  function crStep(S,p,c,call) {
    if (S.trump < 0) S.trump = su(c);
    S.bonus[S.sides[p]] += call;
    S.hand[p].splice(S.hand[p].indexOf(c),1);
    S.trick.push([p,c]); S.turn = S.next[p];
    if (S.trick.length < S.seats.length) return -1;
    const w = pBest(S)[0];
    for (const [,x] of S.trick) {
      S.cards[S.sides[w]] += crValue(x);
      if (S.won) S.won[w].push(x);
    }
    S.last = S.trick; S.trick = []; S.turn = S.lead = w;
    if (S.stock.length) { S.hand[w].push(S.stock.shift()); S.hand[S.next[w]].push(S.stock.shift()); }
    if (S.taken) { S.taken[w]++; S.tricks++; if (!S.hand[w].length) S.phase = 'done'; }
    return w;
  }
  function crScore(S) {
    const raw = S.cards.map((v,i) => v+S.bonus[i]), pts = raw.map(v => Math.floor(v/33)), side = S.sides[S.taker];
    if (pts[side] < S.high) pts[side] = -S.high;
    return {raw,pts,side};
  }
  function crMatch(S,totals) {
    const a = totals.slice(0,S.cards.length).sort((a,b) => b-a);
    return a[0] >= S.o.target && a[0]-a[1] >= 2 ? totals.indexOf(a[0]) : -1;
  }
  function crOffer(S,p,level) {
    const h = S.hand[p], teams = S.seats.length === 4;
    if (teams && S.taker === (p^2)) return 0;
    const aces = h.filter(c => !rk(c)).length, pair = h.some(c => crPair(h,c));
    const strong = h.some(c => !rk(c) && h.includes(c+9));
    const value = (teams ? 1 : 0) + aces + Number(pair) + Number(strong);
    const support = pair || h.some(c => rk(c) === 9) || new Set(h.map(su)).size < 3;
    const bid = level < 3 ? Math.min(3,Math.round(value+slip(level,1))) : teams ? 1 + (aces || Number(support)) :
      Math.min(3,Number(aces > 0 || pair || strong)+Number(aces >= 2 || pair)+Number(pair && strong));
    return Math.min(bid,crLimit(h)) > S.high ? S.high+1 : 0;
  }
  function crQuick(S,p,L) {
    const h = S.hand[p], open = !S.trick.length, [w,top] = open ? [-1,-1] : pBest(S);
    let pick, best = -Infinity;
    for (const c of L) {
      const pair = crPair(h,c), t = su(c) === S.trump;
      let v;
      if (open) {
        v = (pair ? 50 : 0) + crValue(c);
        if (S.trump < 0) v += 9*h.filter(x => su(x) === su(c)).length;
      } else {
        const win = pBeats(c,top,S.trump), ours = S.sides[p] === S.sides[w];
        v = (win && !ours ? 25 : 0) + (ours || win ? 1 : -1)*crValue(c) - (pair ? 20 : 0) - (t ? 5 : 0);
      }
      if (v > best) { best = v; pick = c; }
    }
    return pick;
  }
  function crRoll(S,h,stock,p,c) {
    const X = {hand:h.map(a => a.slice()),stock:stock.slice(),cards:S.cards.slice(),bonus:S.bonus.slice(),
      seats:S.seats,next:S.next,sides:S.sides,trump:S.trump,trick:S.trick.slice(),taker:S.taker,high:S.high};
    for (;;) {
      crStep(X,p,c,crCall(X,p,c));
      p = X.turn;
      if (!X.hand[p].length) break;
      const a = crLegal(X,p); c = a.length === 1 ? a[0] : crQuick(X,p,a);
    }
    const {pts,raw} = crScore(X);
    return pts.map((v,i) => 33*v+raw[i]*.35);
  }
  function crChoose(S,p,level) {
    const L = crLegal(S,p);
    if (L.length === 1) return L[0];
    const quick = crQuick(S,p,L);
    if (level === 1) return careless(L,a => crQuick(S,p,a),lastCard(S,p,pBest,S.seats.length));
    if (level === 2) return quick;
    const seen = new Set([...S.won.flat(),...S.trick.map(x => x[1]),...S.hand[p]]);
    const known = S.known.map((a,q) => q === p ? S.hand[p] : a.filter(c => !seen.has(c)));
    for (const c of known.flat()) seen.add(c);
    const pool = crDeck.filter(c => !seen.has(c)), side = S.sides[p], sum = L.map(() => 0);
    const others = S.seats.filter(q => q !== p).sort((a,b) => S.shown[b].length-S.shown[a].length);
     
    let samples = 0;
    for (let k = 0; k < 96 && samples < 20; k++) {
      shuffle(pool);
      const h = known.map(a => a.slice());
      let end = pool.length;
      for (const q of others) for (let j = end-1; j >= 0 && h[q].length < S.hand[q].length; j--) {
        const c = pool[j]; if (S.shown[q].includes(c)) continue;
        h[q].push(c); pool[j] = pool[--end]; pool[end] = c;
      }
      if (end !== S.stock.length) continue;
      samples++;
      const stock = pool.slice(0,end);
      for (let i = 0; i < L.length; i++) {
        const score = crRoll(S,h,stock,p,L[i]);
        sum[i] += score[side]*score.length-score.reduce((a,b) => a+b);
      }
    }
    const best = Math.max(...sum);
    return sum[L.indexOf(quick)] === best ? quick : L[sum.indexOf(best)];
  }
  const cruce = { ...game('cruce'), seats:crSeats, value:crValue, limit:crLimit, bid:crBid, legal:crLegal, call:crCall,
    play:crPlay, score:crScore, match:crMatch, chooseBid:crOffer, choose:crChoose };

   
  const ptRanks = [9,0,1,2,3,4,8,,,,6,5,7], ptDeck = full.filter(c => ptRanks[rk(c)] != null);
  const ptRank = c => ptRanks[rk(c)], ptValue = c => [0,0,0,0,0,2,3,4,10,11][ptRank(c)];
  const ptBeats = (c,b,t) => su(c) === su(b) ? ptRank(c) > ptRank(b) : su(c) === t;
  const ptBest = S => S.trick.reduce((a,b) => ptBeats(b[1],a[1],S.trump) ? b : a);
  function ptDeal(S,d = shuffle(ptDeck.slice())) {
    for (let i=0; i<4; i++) S.hand[(S.dealer + (S.o.top ? 4-i : i+1))%4] = d.slice(i*10,i*10+10);
    S.up = d[S.o.top ? 0 : 39]; S.trump = su(S.up); startPlay(S); return S;
  }
  function ptScore(S,carry = 0) {
    const tricks = [0,0], cards = [0,0], pts = [0,0];
    S.won.forEach((h,p) => { tricks[p%2] += h.length/4; for (const c of h) cards[p%2] += ptValue(c); });
     
    const portugal = S.o?.portugal;
    if (portugal) carry = 0;
    const side = cards.findIndex(n => n > 60);
    if (side >= 0) pts[side] = (tricks[side] === 10 ? 4 : cards[side] >= 91 ? 2 : 1) + carry;
    return { tricks, cards, pts, side, carry:side < 0 && !portugal ? carry+1 : 0 };
  }
   
  function ptQuick(h,t,p,led,top,w,live) {
    let high = -Infinity, best, follow = false;
    for (const c of h) {
      const s = su(c), r = ptRank(c), trump = s === t;
      if (s === led && !follow) { high = -Infinity; follow = true; }
      if (follow && s !== led) continue;
      const cost = r + (trump ? 10 : 0);
      let v;
      if (led < 0) {
        const master = live && !(live[s] >> (r+1)), draw = trump && live && live[4] > 1;
        v = master && (r >= 8 || draw) ? 30+r : r === 9 ? 20-cost : -cost;
      } else if (w === (p^2)) v = ptValue(c) - (trump ? 12 : 0);
      else v = ptBeats(c,top,t) ? 30-cost : -cost;
      if (v > high) { high = v; best = c; }
    }
    return best;
  }
  function ptRoll(S,h,p,first,remaining) {
    const t = S.trump, live = remaining.slice(), hand = h.map(a => a.slice());
    let q = p, n = 0, led, top, w, points = 0, gain = 0;
    for (const [seat,c] of S.trick) {
      if (!n++) led = su(c);
      if (n === 1 || ptBeats(c,top,t)) { top = c; w = seat; }
      points += ptValue(c);
    }
    while (hand[q].length) {
      const a = hand[q], c = first ?? ptQuick(a,t,q,n ? led : -1,top,w,live);
      first = null; a.splice(a.indexOf(c),1);
      live[su(c)] &= ~(1 << ptRank(c)); if (su(c) === t) live[4]--;
      if (!n++) led = su(c);
      if (n === 1 || ptBeats(c,top,t)) { top = c; w = q; }
      points += ptValue(c);
      if (n < 4) q = right(q);
      else {
        if (w%2 === p%2) gain += points;
        n = points = 0; q = w;
      }
    }
    return gain;
  }
  function ptChoose(S,p,level) {
    const L = legal(S,p);
    if (L.length === 1) return L[0];
    if (level < 3) {
      const [w,top] = S.trick.length ? ptBest(S) : [-1,-1];
      const rule = h => ptQuick(h,S.trump,p,S.trick.length ? su(S.trick[0][1]) : -1,top,w);
      return level === 2 ? rule(L) : careless(L,rule,lastCard(S,p,ptBest));
    }
     
    const live = [1023,1023,1023,1023,10], seen = new Set(S.hand[p]);
    for (const c of [...S.won.flat(),...S.trick.map(x => x[1])]) {
      seen.add(c); live[su(c)] &= ~(1 << ptRank(c)); if (su(c) === S.trump) live[4]--;
    }
    const others = suits.filter(q => q !== p), h = suits.map(q => q === p ? S.hand[p] : []);
    const pool = ptDeck.filter(c => !seen.has(c)).map(c => [c,others.filter(q =>
      (c !== S.up || q === S.dealer) && !S.shown[q].includes(su(c)))]).sort((a,b) => a[1].length-b[1].length);
     
    const available = suits.map(q => pool.filter(([,a]) => a.includes(q)).length), sums = L.map(() => 0);
    for (let k=0; k<(level===4?80:24); k++) {
      const left = available.slice(), need = S.hand.map(a => a.length);
      for (const q of others) h[q].length = 0;
      for (const [c,seats] of pool) {
        let q = seats.find(x => left[x] === need[x]);
        if (q == null) {
          let r = rand()*seats.reduce((n,x) => n+need[x],0);
          q = seats.find(x => (r -= need[x]) < 0);
        }
        h[q].push(c); need[q]--;
        for (const x of seats) left[x]--;
      }
      for (let i=0; i<L.length; i++) sums[i] += ptRoll(S,h,p,L[i],live);
    }
    return L[sums.indexOf(Math.max(...sums))];
  }
  const sueca = { ...game('sueca'), score:ptScore, rank:ptRank, value:ptValue, choose:ptChoose,
    over:(S,totals) => Math.max(...totals) >= 4 };
   
  function bids(S,p) {
    if (GAMES[S.g].exact && (!S.o.hook || S.size < S.o.hook)) return range(S.size+1);
    const hook=S.size-S.bids.reduce((n,b)=>n+Math.max(0,b),0);
    return range(S.size+1).filter(n=>p!==S.dealer || n!==hook);
  }
   
  function predict(S,p,l) {
    const allowed=bids(S,p), up=bits(S.up < 0 ? [] : [S.up]);
    const guess=(own,easy)=>{
      let v=0;
      for (const s of suits) for (let m=own[s];m;m&=m-1) {
        const n=lo(m), trump=s===S.trump, above=13-n-count((own[s]|up[s])&(-2<<n));
        v+=easy ? +(n>11 || trump && n>7) : trump ? Math.max(.22,1-above*.095) : Math.max(0,.84-above*.29)*(S.size<4?.55:1);
      }
      return v;
    };
    const near=(a,v)=>a.reduce((x,y)=>Math.abs(x-v)<=Math.abs(y-v)?x:y), own=near(allowed,guess(bits(S.hand[p]),l===1)+slip(l,1.2));
    if (l<3) return own;
     
     
    const tries=GAMES[S.g].exact ? allowed : allowed.filter(b=>Math.abs(b-own)<2);
    const deal=unseen(S,p), T=tableOf(S,p), sums=tries.map(()=>0);
    for (let k=0;k<24;k++) {
      const H=deal();
      tries.forEach((b,i)=>{
        const D={...S,bids:S.bids.slice()}; D.bids[p]=b;
        for (let q=(p+1)%4;D.bids[q]<0;q=(q+1)%4) D.bids[q]=near(bids(D,q),guess(H[q]));
        sums[i]+=worth(D,p,playOut({...T,bids:D.bids},H,firstLead(D),-1));
      });
    }
    return tries[sums.indexOf(Math.max(...sums))];
  }
  function exactGame(id) {
    function daily(date, handNo) {
      let seed = Date.parse(date)/86400000 + 7919*handNo + (id === 'plump' ? 31 : id === 'tarneeb' ? 59 : 47);
      const deck = range(52);
      for (let i=51; i>0; i--) {
        seed = (Math.imul(seed,1664525)+1013904223) >>> 0;
        const j = Math.floor(seed*(i+1)/4294967296);
        [deck[i],deck[j]] = [deck[j],deck[i]];
      }
      return deck;
    }
    return { ...game(id), chooseBid:predict, bids, daily };
  }
  const whist=game('whist'), ohhell={...game('ohhell'),chooseBid:predict,bids};
   
   
  const penalty = [4,5,6,7,8,9], costs = [50,30,60,100,320,180], targets = [13,13,8,4,1,2];
  const trCost = (k,c) => k === 5 ? su(c) === 1 : k === 6 ? rk(c) === 10 || rk(c) === 12 : k === 7 ? rk(c) === 11 : k === 8 && c === 25;
  const trBest = S => S.trick.reduce((a,b) => (su(b[1]) === su(a[1]) ? pw(b[1]) > pw(a[1]) : su(b[1]) === S.trump) ? b : a);
  const trNext = (S,p) => S.buried && p===3 ? 1 : right(p);
  const nextDealer = S => trNext(S,S.dealer);
  function bury(S,cards) {
    const h=S.hand[S.turn];
    if (S.phase!=='bury' || cards.length!==4 || new Set(cards).size!==4 || cards.some(c=>!h.includes(c)))
      throw Error('Choose four distinct cards');
    S.kitty=cards.slice(); S.hand[S.turn]=h.filter(c=>!cards.includes(c)); S.phase='name';
  }
  function buryChoice(S) {
    const h=S.hand[S.turn];
    const lengths=suits.map(s=>h.filter(c=>su(c)===s).length);
    const trump=lengths.indexOf(Math.max(...lengths));
    const keep=c=>pw(c)+lengths[su(c)]*.6+10*(su(c)===trump)+8*(pw(c)>=13);
    return h.slice().sort((a,b)=>keep(a)-keep(b)).slice(0,4);
  }
  function trStart(g,dealer,o={},handNo=0,sheet=[],pack=shuffle(full.slice())) {
    const king = g === 'king', mode = o.mode || 0, hand = [[],[],[],[]];
    const buried=!king && mode===3;
    if (buried && dealer===2) dealer=1;
    let seat=dealer;
    for (const c of buried ? pack.slice(4) : pack) {
      seat=trNext({buried},seat); hand[seat].push(c);
    }
    const turn = king && !handNo ? hand.findIndex(h => h.includes(40)) : trNext({buried},dealer);
    const S = {g,dealer,handNo,o:{deals:king ? 20 : 5,...o},hand,turn,lead:turn,taker:king ? turn : -1,
      phase:king ? 'select' : 'bid', trump:-1, kind:-1, broken:false, dummy:-1, teams:mode === 1, fixed:mode === 2,
      bids:[-1,-1,-1,-1],taken:[0,0,0,0],pts:[0,0,0,0],won:[[],[],[],[]],shown:[[],[],[],[]],
      trick:[],last:[],tricks:0,left:[13,13,13,13],king:-1};
    if (buried) {
      S.buried=true; S.kitty=pack.slice(0,4); S.bids[2]=0;
    }
    if (king) {
      const short = S.o.deals === 10, first = sheet[0]?.p ?? turn;
      S.open = penalty.map(() => short ? 1 : 2);
      S.quota = suits.map(q => [short ? ((first-q+4)%4 < 2 ? 2 : 1) : 3,short ? 1 : 2]);
      for (const {p,k} of sheet) { S.quota[p][+(k<4)]--; if (k >= 4) S.open[k-4]--; }
    }
    return S;
  }
  function trOptions(S) {
    if (S.phase === 'bid') {
      if (S.fixed) return range(13).map(x => x+1);
      const min = Math.max(S.teams || S.buried ? 8 : 5,1+Math.max(...S.bids));
      return [...range((S.buried?17:14)-min).map(x => min+x),0];
    }
    if (S.phase === 'check') return [0,1];
    if (S.phase === 'select') {
      const [bad,good] = S.quota[S.turn];
      return [...(good ? suits : []),...(bad ? penalty.filter(k => S.open[k-4]) : [])];
    }
    return suits;
  }
  function trCheck(S,p) {
    if (S.kind < 4) return S.hand[p].every(c => pw(c)<10);
    const h = S.hand[p].filter(c => su(c) === 1);
    return S.kind === 8 && h.length && h.every(c => c === 25 || c === 13) && (p !== S.taker || h.length === 1);
  }
  function trBegin(S,k) {
    S.kind = k; S.trump = k < 4 ? k : -1; S.phase = 'play'; S.lead = S.turn = S.fixed ? right(S.dealer) : S.taker;
    if (S.teams) S.dummy = S.taker ^ 2;
    if (S.g === 'king') {
      S.remaining = targets[k-4] || 13;
      S.checks = suits.map(i => (S.taker+4-i)%4).filter(p => trCheck(S,p));
      if (S.checks.length) { S.phase = 'check'; S.turn = S.checks.shift(); }
    }
  }
  function trTake(S,b) {
    if (!trOptions(S).includes(b)) throw Error('Invalid choice');
    if (S.phase === 'check') {
      if (b) {
        S.hand = [[],[],[],[]]; shuffle(full.slice()).forEach((c,i) => S.hand[(S.taker+52-i)%4].push(c));
        S.phase = S.kind === 8 ? 'select' : 'name'; S.turn = S.taker; S.kind = S.trump = -1;
        delete S.remaining;
      } else if (S.checks.length) S.turn = S.checks.shift();
      else { S.turn = S.taker; S.phase = 'play'; }
      return;
    }
    if (S.phase !== 'bid') return trBegin(S,b);
    (S.auction || (S.auction = [])).push([S.turn,b]);
    S.bids[S.turn] = b; S.turn = trNext(S,S.turn);
    if (S.bids.includes(-1)) return;
    if (S.fixed) return trBegin(S,0);
    const high = Math.max(...S.bids);
    S.turn = S.taker = high ? S.bids.indexOf(high) : S.teams ? S.dealer : nextDealer(S);
    if (!high) S.bids[S.turn] = S.buried ? 8 : S.teams ? 7 : 4;
    if (S.buried) {
      S.hand[S.taker].push(...S.kitty); S.kitty=[]; S.phase='bury'; return;
    }
    S.phase = 'name';
  }
  function trChoices(S,p,attempt) {
     
    const requireCards = (cards,key,card) => {
      if (attempt === undefined) return cards;
      if (cards.includes(attempt)) return null;
      if (key === 'beat' && su(attempt) !== su(card)) return {key:'follow'};
      if (key === 'overcut' && su(attempt) !== S.trump) return {key:'cut'};
      return card === undefined ? {key} : {key,card};
    };
    const h = S.hand[p], k = S.kind, t = S.trump, heart = k === 5 || k === 8;
    if (!S.trick.length) {
      if (S.broken || (!heart && t < 0)) return h;
      const other = h.filter(c => su(c) !== (heart ? 1 : t));
      if (k === 8 && other.every(c => S.left[su(c)] === other.filter(x => su(x) === su(c)).length)) return h;
      if (other.length) return requireCards(other,'ban');
      return k === 5 ? [h.reduce((a,b) => pw(a)>pw(b) ? a : b)] : h;
    }
    const led = su(S.trick[0][1]), same = h.filter(c => su(c) === led), top = trBest(S)[1];
    if (same.length) {
      if (k === 6 || k === 7) {
        const forced = same.filter(c => trCost(k,c) && pw(c)<pw(top));
        if (forced.length) return forced;
      }
      if ((S.g === 'batak' && S.o.raise !== false || led === t) && su(top) === led) {
        const over = same.filter(c => pw(c)>pw(top)); if (over.length) return requireCards(over,'beat',top);
      }
      return requireCards(same,'follow');
    }
    if (t >= 0) {
      const tr = h.filter(c => su(c) === t);
      if (S.g === 'batak' && su(top) === t) {
        const over = tr.filter(c => pw(c)>pw(top)); if (over.length) return requireCards(over,'overcut',top);
      }
      return tr.length ? requireCards(tr,'cut') : h;
    }
    const forced = h.filter(c => trCost(k,c));
    if (forced.length) return forced;
    const hearts = k === 8 && h.filter(c => su(c) === 1);
    return hearts.length ? hearts : h;
  }
  const trLegal = (S,p) => trChoices(S,p);
  function trReason(S,p,c) {
    const answer=trChoices(S,p,c);
    return Array.isArray(answer) ? null : answer;
  }
  function trDecision(S) {
    const p=S.fixed ? 0 : S.taker, bid=S.bids[p], made=trTaken(S,p);
    const won=made>=bid, result={p,bid,made,won}, all=S.buried ? 16 : 13;
     
    let number=S.tricks, at=made;
    for (const {trick,winner} of (S.review || []).slice().reverse()) {
      const ours=winner===p || S.teams && winner===(p^2);
      if (won ? ours && at===bid : !ours && at+all-number===bid-1)
        return {...result,number,at,trick,winner};
      if (ours) at--;
      number--;
    }
    return result;
  }
  function trPlay(S,p,c) {
    const s = su(c), k = S.kind, led = S.trick.length ? su(S.trick[0][1]) : s;
    if (S.won && s !== led) {
      if (!S.shown[p].includes(led)) S.shown[p].push(led);
      const forced = k < 4 ? k : k === 5 || k === 8 ? 1 : -1;
      if (forced >= 0 && s !== forced && !S.shown[p].includes(forced)) S.shown[p].push(forced);
    }
    S.hand[p].splice(S.hand[p].indexOf(c),1); S.left[s]--;
    if (s === S.trump || ((k === 5 || k === 8) && s === 1)) S.broken = true;
    S.trick.push([p,c]);
    if (S.trick.length < (S.buried?3:4)) { S.turn = trNext(S,p); return -1; }
    const w = trBest(S)[0];
    S.turn = S.lead = w; S.tricks++; S.taken[w]++;
    if (S.won) for (const [,x] of S.trick) S.won[w].push(x);
    if (S.g === 'king') {
      if (k < 4) {
        S.pts[w] += 50;
        if (S.taken[w] === 10) { S.king = w; S.phase = 'done'; S.pts.fill(0); }
      } else {
        const n = k === 4 ? 1 : k === 9 ? +(S.tricks >= 12) : S.trick.reduce((a,b) => a+trCost(k,b[1]),0);
        S.pts[w] -= costs[k-4]*n;
        if (!(S.remaining -= n)) S.phase = 'done';
      }
    }
    S.last = S.trick; S.trick = [];
    if (S.tricks === (S.buried?16:13)) S.phase = 'done';
    return w;
  }
  const trTaken = (S,p) => S.taken[p]+(S.teams ? S.taken[p^2] : 0);
  function trScore(S) {
    if (S.g === 'king') return {pts:S.pts.slice()};
    return {pts:suits.map(p => {
      if (S.buried && p===2) return 0;
      const b = S.bids[S.fixed ? p : S.taker], n = trTaken(S,p);
      return S.fixed || p === S.taker || (S.teams && p === S.dummy) ? n >= b ? b : -b : n || -b;
    })};
  }
  const trOver = S => S.king >= 0 || S.handNo+1 >= S.o.deals;
  const trOut = (S,totals) => totals.map((v,p) => S.king >= 0 ? S.king === p : S.g === 'king' ? v >= 0 : S.buried ? p!==2 && v===Math.max(totals[0],totals[1],totals[3]) : v === Math.max(...totals));
  function trQuick(S,p,L) {
    if (L.length === 1) return L[0];
    const top = S.trick.length && trBest(S), mate = top && S.teams && top[0] === (p^2);
    let best, high = -Infinity;
    for (const c of L) {
      const n = pw(c), tr = su(c) === S.trump, bad = trCost(S.kind,c);
      const wins = top && (su(c) === su(top[1]) ? n>pw(top[1]) : tr);
      let v;
      if (S.trump >= 0) v = !top ? n-14*tr : 32*(wins && !mate)-n-14*tr;
      else if (S.kind === 9 && S.tricks < 10) v = n;
      else if (!top) v = -n-20*bad;
      else if (!wins) v = 50+n+20*bad;
      else v = (S.trick.length === 3 ? n : -n)-20*bad;
      if (v>high) { high = v; best = c; }
    }
    return best;
  }
   
   
  function trSample(S,p) {
    const known = [p,S.dummy,p === S.dummy ? S.taker : -1], hidden = suits.filter(q => !known.includes(q));
    const seen = new Set([...S.won.flat(),...S.trick.map(x => x[1])]);
    for (const q of known) if (q >= 0) for (const c of S.hand[q]) seen.add(c);
     
    if (S.buried && p===S.taker) for (const c of S.kitty) seen.add(c);
    const pool = full.filter(c => !seen.has(c)), seats = pool.map(c => hidden.filter(q => !S.shown[q].includes(su(c))));
    const ids = range(pool.length).sort((a,b) => seats[a].length-seats[b].length);
    const available = suits.map(q => seats.filter(a => a.includes(q)).length);
    return () => {
      const h = S.hand.map((a,q) => known.includes(q) ? a : []), need = S.hand.map(a => a.length), left = available.slice();
      if (S.buried && p!==S.taker) need[2]=4;
      for (const i of ids) {
        const a = shuffle(seats[i]), q = a.find(x => left[x] === need[x]) ?? a.find(x => need[x]);
        h[q].push(pool[i]); need[q]--;
        for (const x of a) left[x]--;
      }
      return h;
    };
  }
  const trCosts = range(10).map(k => full.map(c => +trCost(k,c)));
  const trEnd = {taken:[],pts:[],king:-1}, trHands = [[],[],[],[]], trLeft = [];
   
 
  function trRoll(S,hand,p,k,c = -1) {
    const H = trHands, {teams} = S, t = k<4 ? k : -1, batak = S.g === 'batak', heart = k === 5 || k === 8, cost = trCosts[k];
    const D = trEnd, {taken,pts} = D, left = trLeft;
    for (let q=0;q<4;q++) { refill(H[q],hand[q]); taken[q] = S.taken[q]; left[q] = S.left[q]; pts[q] = S.pts[q]; }
    D.g = S.g; D.buried=S.buried; D.teams = teams; D.king = -1;
    let remaining = S.remaining ?? targets[k-4], tricks = S.tricks, broken = S.broken, n = 0, led = -1, ts = -1, tn = 0, w = -1, bad = 0;
    const add = (q,x) => {
      const s = SU[x], v = PW[x];
      if (!n) led = s;
      if (!n || (s === ts ? v>tn : s === t)) { ts = s; tn = v; w = q; }
      n++; bad += cost[x];
    };
    for (const [q,x] of S.trick) add(q,x);
    for (let q = p, x = c; ; x = -1) {
      const h = H[q];
      if (x<0) {
        let high = -Infinity, ban = n || broken ? -1 : heart ? 1 : t;
        if (k === 8 && ban>=0) { const own = [0,0,0,0]; for (const y of h) own[SU[y]]++; if ([0,2,3].every(s => !own[s] || own[s] === left[s])) ban = -1; }
        const mate = n && teams && w === (q^2);
         
        for (const y of h) {
          const s = SU[y], m = PW[y], tr = s === t, b = cost[y], wins = n && (s === ts ? m>tn : tr);
          const z = !n ? +(s !== ban) : s === led ? 3 + +(k === 6 || k === 7 ? b && m<tn : (batak && S.o.raise !== false || led === t) && ts === led && m>tn) :
            t>=0 ? tr ? 1 + +(batak && ts === t && m>tn) : 0 : b ? 2 : +(k === 8 && s === 1);
          const v = 1000*z + (t>=0 ? !n ? m-14*tr : 32*(wins && !mate)-m-14*tr : k === 9 && tricks<10 || !z && k === 5 && !n ? m :
            !n ? -m-20*b : !wins ? 50+m+20*b : (n === 3 ? m : -m)-20*b);
          if (v>high) { high = v; x = y; }
        }
      }
      for (let i = h.indexOf(x)+1; i<h.length; i++) h[i-1] = h[i];
      h.pop(); left[SU[x]]--; add(q,x);
      if (SU[x] === t || heart && SU[x] === 1) broken = true;
      if (n<(S.buried?3:4)) { q = trNext(S,q); continue; }
      q = w; tricks++; taken[w]++; n = 0;
      if (!batak) {
        if (k<4) { pts[w] += 50; if (taken[w] === 10) { D.king = w; pts.fill(0); return D; } }
        else {
          const m = k === 4 ? 1 : k === 9 ? +(tricks>=12) : bad;
          pts[w] -= costs[k-4]*m;
          if (!(remaining -= m)) return D;
        }
      }
      bad = 0;
      if (tricks === (S.buried?16:13)) return D;
    }
  }
  function trChoose(S,p,level) {
    const L = trLegal(S,p);
    if (L.length < 2) return L[0];
     
     
    if (level===0) return L.reduce((a,b)=>pw(b)>pw(a)?b:a);
    if (level === 1) return careless(L,a => trQuick(S,p,a),lastCard(S,p,trBest));
    if (level === 2) return trQuick(S,p,L);
    const sample = trSample(S,p), sums = L.map(() => 0);
    for (let j=0;j<(level===4?48:12);j++) {
      const h = sample();
      L.forEach((c,i) => {
        const D = trRoll(S,h,p,S.kind,c);
        if (S.g === 'king') sums[i] += D.king < 0 ? D.pts[p] : D.king === p ? 1000 : -1000;
        else {
          const pts = trScore({...D,bids:S.bids,taker:S.taker,dummy:S.dummy,fixed:S.fixed}).pts;
          sums[i] += pts[p]-pts.reduce((a,b) => a+b)/(S.buried?3:4)+trTaken(D,p)/4;
        }
      });
    }
    return L[sums.indexOf(Math.max(...sums))];
  }
  function trCall(S,p,level) {
    const a = trOptions(S), h = S.hand[p];
    if (S.phase === 'check') return +(S.kind !== 8 || h.includes(25));
    if (a.length === 1) return a[0];
    if (level===0) {
       
      if (S.phase!=='bid') return a.reduce((x,y)=>h.filter(c=>su(c)===y).length>h.filter(c=>su(c)===x).length?y:x);
      const n=h.filter(c=>pw(c)>=13).length+(S.teams?3:1);
      return a.includes(n)?n:0;
    }
    const bid = S.phase === 'bid', king = S.g === 'king';
    const games = bid ? S.fixed ? [0] : suits : a, sample = level >= 3 && trSample(S,p);
    const values = games.map(k => {
      const len = h.filter(c => su(c) === k).length;
      return slip(level,1.5) + (k<4 ? h.reduce((v,c) => v+Math.max(0,pw(c)-10)/3,0)+Math.max(0,len-3)*.65+(S.teams ? 2.5 : 0)
        : 4-h.filter(c => trCost(k,c)).length);
    });
    let best = games[values.indexOf(Math.max(...values))], n = Math.round(Math.max(...values));
    if (sample) {
      const sums = games.map(() => 0), count = level===4 ? 72 : 24;
      for (let j=0;j<count;j++) {
        const hand = sample();
        games.forEach((k,i) => {
          const D = trRoll(S,hand,p,k);
          sums[i] += king ? D.king >= 0 ? D.king === p ? 1000 : -1000 :
            D.pts[p]-(k<4 ? 650 : -costs[k-4]*targets[k-4])/4 : trTaken(D,p);
        });
      }
      best = games[sums.indexOf(Math.max(...sums))];
      n = Math.floor(Math.max(...sums)/count-.45);
    }
    if (!bid) return best;
    if (S.buried) n=Math.min(16,n+2);
    return S.fixed ? Math.max(1,n) : a.includes(n) ? n : 0;
  }
  const turkish = g => ({...game(g),start:(...a) => trStart(g,...a),bury,buryChoice,nextDealer,options:trOptions,take:trTake,chooseTrump:trCall,
    ...(g==='batak' && {reason:trReason,decision:trDecision}),
    legal:trLegal,play:trPlay,winner:S => trBest(S)[0],score:trScore,over:trOver,out:trOut,choose:trChoose,cost:trCost});

   
  const hrOptions = S => S.passes === 3 ? suits.slice() : [...suits,-1];
  function hrTake(S,t) {
    if (S.phase !== 'trump' || !hrOptions(S).includes(t)) throw Error('Invalid Bela bid');
    if (t < 0) { S.passes++; S.turn = right(S.turn); return; }
    S.trump = t; S.taker = S.turn; packet(S,2); startPlay(S); S.phase = 'meld';
    S.belot = S.hand.findIndex(h => h.every(c => su(c) === t));
    if (S.belot >= 0) S.phase = 'done';
  }
   
  function hrMelds(h,t,prefer = false) {
    const list = combinations(h,true).filter(a => a.type === 'square');
    for (const a of list) a.cards = suits.map(s => s*13+a.rank);
    for (const s of suits) {
      const ranks = h.filter(c => su(c) === s).map(pw).sort((a,b) => a-b);
      for (let i = 0; i < ranks.length;) {
        const start = i++;
        while (ranks[i] === ranks[i-1]+1) i++;
        const n = i-start;
        if (n >= 3) list.push({type:'run'+n,suit:s,pts:n >= 5 ? 100 : n === 4 ? 50 : 20,
          key:100*Math.min(n,5)+ranks[i-1]*2+ +(prefer && s === t),cards:ranks.slice(start,i).map(r => s*13+r%13)});
      }
    }
    return list.sort((a,b) => b.key-a.key);
  }
  function hrShow(S,show = true) {
    const all = [];
    for (let i = 0, p = S.turn; i < 4; i++, p = right(p)) {
      if (!p && !show) continue;
      for (const a of hrMelds(S.hand[p],S.trump,S.o.prefer)) {
        all.push({...a,p});
        if (a.key > S.best) { S.owner = p%2; S.best = a.key; }
      }
    }
    S.winners = all.filter(a => a.p%2 === S.owner);
    for (const a of S.winners) {
      S.announced[S.owner] += a.pts;
      for (const c of a.cards) S.known[c] = a.p;
    }
    S.phase = 'play';
  }
  function hrLegal(S,p) {
    const h = S.hand[p];
    if (!S.trick.length) return h;
    const led = su(S.trick[0][1]), top = bestCard(S)[1];
    let follow = h.filter(c => su(c) === led);
    if (!follow.length) follow = h.filter(c => su(c) === S.trump);
    if (!follow.length) return h;
    const over = follow.filter(c => beats(S,c,top));
    return over.length ? over : follow;
  }
  function hrPlay(S,p,c) {
    const t = S.trump;
    if (S.trick.length && su(c) !== su(S.trick[0][1]) && su(c) !== t && !S.shown[p].includes(t)) S.shown[p].push(t);
    const bela = su(c) === t && rk(c) >= 11 && pair(S.hand[p],t), w = play(S,p,c);
    if (bela) {
      S.calls.push([p,'belote']); S.belote[p%2] = 20;
      S.known[t*13+23-rk(c)] = p;
    }
    return w;
  }
  function hrScore(S) {
    const pts = [0,0];
    if (S.belot >= 0) { pts[S.belot%2] = S.o.target; return {pts}; }
    const cards = cardPoints(S,points), last = [0,0], extra = [0,0], bonus = S.announced.slice(), belote = S.belote.slice();
    last[S.lead%2] = 10;
    const sweep = S.taken[0]+S.taken[2] === 8 ? 0 : S.taken[1]+S.taken[3] === 8 ? 1 : -1;
    if (sweep >= 0) { extra[sweep] = 90; belote[1-sweep] = bonus[1-sweep] = 0; }
    const total = [0,1].map(i => cards[i]+last[i]+extra[i]+bonus[i]+belote[i]);
    const t = S.taker%2, failed = total[t] <= total[1-t];
    pts[t] = failed ? 0 : total[t]; pts[1-t] = total[1-t]+(failed ? total[t] : 0);
    return {cards,last,extra,bonus,belote,total,pts,failed,sweep};
  }
  function hrBid(S,p,level) {
    const choices = hrOptions(S);
    let best = -1, high = S.passes === 3 ? -Infinity : 6;
    for (const s of suits) {
      let v = (pair(S.hand[p],s) ? 2 : 0)+slip(level,2);
      for (const c of S.hand[p]) v += su(c) === s ? 1+(rk(c) === 10 ? 3 : rk(c) === 8 ? 2 : !rk(c) ? 1 : 0) : +!rk(c);
      if (v > high) { high = v; best = s; }
    }
    return best;
  }
   
   
  function hrChoose(S,p,level) {
    const L = hrLegal(S,p);
    if (L.length === 1) return L[0];
    if (level === 1) return careless(L,a => jQuick(S,p,a),lastCard(S,p,bestCard));
    if (level === 2) return jQuick(S,p,L);
    const seen = new Set([...S.hand[p],...S.won.flat(),...S.trick.map(x => x[1])]);
    const pool = short.filter(c => !seen.has(c)), sums = L.map(() => 0);
    const seats = pool.map(c => suits.filter(q => q !== p && !S.shown[q].includes(su(c)) && (S.known[c] ?? q) === q));
    const ids = range(pool.length).sort((a,b) => seats[a].length-seats[b].length);
    const available = suits.map(q => seats.filter(a => a.includes(q)).length);
    const sizes = suits.map(q => 8-S.tricks- +S.trick.some(x => x[0] === q)), table = copyTable(S,[[],[],[],[]]);
    for (let k = 0; k < 32; k++) {
      const hand = suits.map(q => q === p ? S.hand[p] : []), left = available.slice(), need = sizes.slice();
      for (const i of ids) {
        const a = shuffle(seats[i]);
        if (S.passes < 3 && su(pool[i]) === S.trump && a.includes(S.taker) && rand() < .5)
          a.sort((x,y) => +(y === S.taker)- +(x === S.taker));
        const q = a.find(x => left[x] === need[x]) ?? a.find(x => need[x]);
        hand[q].push(pool[i]); need[q]--;
        for (const x of a) left[x]--;
      }
      L.forEach((c,i) => {
        const D = copyTable(S,hand,table);
        finish(D,p,c,WORTH[S.trump]);
        const r = hrScore(D).pts;
        sums[i] += r[p%2]-r[1-p%2];
      });
    }
    return L[sums.indexOf(Math.max(...sums))];
  }
  const bela = {...game('bela'),options:hrOptions,take:hrTake,declarations:hrMelds,show:hrShow,legal:hrLegal,play:hrPlay,
    chooseTrump:hrBid,choose:hrChoose,score:hrScore,points,strength,
    over:(S,totals) => S.belot >= 0 || Math.max(...totals) >= S.o.target && totals[0] !== totals[1]};
   
   
  const chDeck = full.filter(c => !rk(c) || rk(c)>=5), chSuits = [0,1,2,3], chModes = [...chSuits,4,5];
  const chRank = (c,t) => t===5 ? 13-pw(c) : su(c)!==t ? pw(c) : rk(c)===10 ? 15 : rk(c)===8 ? 14 : pw(c);
  function chValue(c,t) {
    const r = rk(c);
    if (t===5 && (!r || r===5)) return r ? 11 : 0;
    if (t>=4 && r===7) return 8;
    if (su(c)===t && (r===10 || r===8)) return r===10 ? 20 : 14;
    return !r ? 11 : r===9 ? 10 : r>=10 ? r-8 : 0;
  }
  const chFactor = (S,t) => S.o.factors ? [2,2,1,1,3,4][t] : 1;
  function chDeal(S,d=shuffle(chDeck.slice())) {
    for (let i=0;i<36;i++) S.hand[(S.dealer+3-Math.floor(i/3)%4)%4].push(d[i]);
    S.fore = S.handNo ? right(S.dealer) : S.hand.findIndex(h=>h.includes(32));
    S.turn = S.fore; S.phase = 'trump'; S.trump = S.taker = -1;
    S.cards = [0,0]; S.weis = [0,0]; S.stock = [0,0]; S.open = []; S.calls = [];
    return S;
  }
  const chOptions = S => S.pushed ? chModes : [...chModes,-1];
  function chTake(S,t,totals=[0,0]) {
    if (S.phase!=='trump' || !chOptions(S).includes(t)) return false;
    if (t<0) { S.pushed = true; S.turn ^= 2; return true; }
    S.trump = t; S.factor = chFactor(S,t); S.taker = S.turn;
    S.turn = S.lead = S.fore; S.phase = 'play';
    chClaim(S,totals);
    return true;
  }
  const chBeats = (c,b,t) => su(c)===su(b) ? chRank(c,t)>chRank(b,t) : su(c)===t;
  const chBest = S => S.trick.reduce((a,b)=>chBeats(b[1],a[1],S.trump) ? b : a);
  function chLegal(S,p) {
    const h = S.hand[p], t = S.trump;
    if (!S.trick.length) return h;
    const led = su(S.trick[0][1]), same = h.filter(c=>su(c)===led);
    if (led===t) return !same.length || same.length===1 && rk(same[0])===10 ? h : same;
    const b = chBest(S)[1];
    if (h.every(c=>su(c)===t)) return h;
    return h.filter(c=>su(c)===t ? chBeats(c,b,t) : !same.length || su(c)===led);
  }
   
   
  function chWeis(h,t,large) {
    const all = [], down = t===5;
    function add(cards,pts,square) {
      const high = down ? 13-Math.min(...cards.map(pw)) : Math.max(...cards.map(pw));
      const key = pts*1000+(square ? 0 : cards.length*100)+high*2+Number(!square && su(cards[0])===t);
      all.push({cards,pts,key,square});
    }
    for (const r of range(9).map(i=>(i+5)%13)) {
      if (!large && !(r>=9 || (down ? r===5 : !r))) continue;
      const a = h.filter(c=>rk(c)===r);
      if (a.length===4) add(a,r===10 ? 200 : r===8 ? 150 : 100,true);
    }
    for (const s of chSuits) {
      const a = h.filter(c=>su(c)===s).sort((a,b)=>pw(a)-pw(b));
      for (let i=0;i<a.length;i++) {
        let j=i+1;
        while (j<a.length && pw(a[j])===pw(a[j-1])+1) j++;
        for (let n=j-i;n>=3;n--) {
          add(a.slice(i,i+n),n===3 ? 20 : n===4 ? 50 : large ? 50*(n-3) : 100,false);
          if (large) break;
        }
        if (large) i=j-1;
      }
    }
    all.sort((a,b)=>b.key-a.key);
    if (large) return all;
    let best = [], total = 0;
    function find(i,used,list,sum) {
      if (sum>total) { best=list; total=sum; }
      for (;i<all.length;i++) {
        const a = all[i];
        if (!a.cards.some(c=>used.includes(c))) find(i+1,used.concat(a.cards),list.concat(a),sum+a.pts);
      }
    }
    find(0,[],[],0);
    return best;
  }
  function chScore(S) {
    const last = [0,0], extra = [0,0];
    if (S.tricks===9) {
      const k = S.lead%2;
      last[k] = 5;
      if (S.taken[k]+S.taken[k+2]===9) extra[k] = 100;
    }
    const pts = [0,1].map(k=>(S.cards[k]+last[k]+extra[k]+S.weis[k]+S.stock[k])*S.factor);
    return {cards:S.cards,last,extra,weis:S.weis,stock:S.stock,pts};
  }
   
   
  function chClaim(S,totals) {
    if (Math.max(totals[0],totals[1])+S.factor*(S.cards[0]+S.cards[1]+S.weis[0]+S.weis[1]+20+(S.tricks===9 ? 105 : 0))<S.o.target) return;
    const t = S.trump, pair = S.hand.findIndex((h,p)=>t<4 && [11,12].every(r=>h.includes(t*13+r) || S.played?.[p].includes(t*13+r)));
    const a = chScore(S).pts.map((v,k)=>v+totals[k]);
    if (pair>=0 && !S.stock[pair%2] && a[pair%2]+20*S.factor>=S.o.target) {
      S.stock[pair%2]=20; S.calls.push([pair,'stock',20]); a[pair%2]+=20*S.factor;
    }
    if (Math.max(...a)>=S.o.target) S.phase='done';
  }
  function chPlay(S,p,c,totals=[0,0]) {
    const t = S.trump, h = S.hand[p], led = S.trick.length && su(S.trick[0][1]);
    S.calls = []; S.played || (S.played = [[],[],[],[]]);
    if (!S.tricks) {
      const list = chWeis(h,t,S.o.large);
      if (list.length && (!S.best || list[0].pts>=S.best.pts)) {
        S.calls.push([p,'weis',list[0].pts]);
        if (!S.best || list[0].key>S.best.key) S.best = {p,key:list[0].key,pts:list[0].pts};
      }
    }
    if (su(c)===t && crMate(c)>=0 && S.played[p].includes(crMate(c)) && !S.stock[p%2]) {
      S.stock[p%2]=20; S.calls.push([p,'stock',20]);
    }
    if (S.trick.length && su(c)!==led && su(c)!==t && !S.shown[p].includes(led)) S.shown[p].push(led);
    h.splice(h.indexOf(c),1); S.played[p].push(c); S.trick.push([p,c]); S.turn=right(p);
    if (S.trick.length<4) { chClaim(S,totals); return -1; }
    const w = chBest(S)[0], cards = S.trick.map(x=>x[1]);
    S.last=S.trick; S.trick=[]; S.turn=S.lead=w; S.taken[w]++; S.won[w].push(...cards); S.tricks++;
    if (S.tricks===1 && S.best) {
      const k = S.best.p%2;
      for (const q of [S.best.p,S.best.p^2]) {
        const original = S.hand[q].concat(S.played[q]);
        for (const a of chWeis(original,t,S.o.large)) {
          S.open.push({...a,p:q}); S.weis[k]+=a.pts;
        }
      }
      const pair = [k,k+2].find(q=>[11,12].every(r=>S.open.some(a=>a.p===q && a.cards.includes(t*13+r))));
      if (pair!=null) { S.stock[k]=20; S.calls.push([pair,'stock',20]); }
      chClaim(S,totals);
      if (S.phase==='done') return w;
    }
    S.cards[w%2]+=cards.reduce((sum,c)=>sum+chValue(c,t),0);
    chClaim(S,totals);
    if (S.tricks===9) S.phase='done';
    return w;
  }
  function chBid(S,p,level) {
    const h=S.hand[p];
    const scores = chModes.map(t=>{
      let n=0, power=0;
      for (const c of h) {
        const r=chRank(c,t);
        if (su(c)===t) { n++; power+=r===15 ? 29 : r===14 ? 20 : r>=12 ? 9 : 4; }
        else power+=r===(t===5 ? 8 : 13) ? 14 : r===(t===5 ? 7 : 12) ? 6 : 0;
      }
      if (level<3) return n*10+power+slip(level,25);
      const bonus=chWeis(h,t,S.o.large).reduce((v,a)=>v+a.pts,0);
      if (t<4) power+=n*n*2+(h.includes(13*t+11) && h.includes(13*t+12) ? 20 : 0);
      else power+=h.filter(c=>chRank(c,t)===(t===5 ? 6 : 11)).length*3+13;
      return (power-55+bonus)*chFactor(S,t);
    });
    const high=Math.max(...scores);
    return !S.pushed && high<(level===3 ? 65 : 80) ? -1 : scores.indexOf(high);
  }
   
   
  function chQuick(h,t,p,led,b,w) {
    let same=false, other=false;
    for (const c of h) {
      if (su(c)!==t) other=true;
      if (su(c)===led && (led!==t || rk(c)!==10)) same=true;
    }
    let top=-Infinity, pick;
    for (const c of h) {
      const trump=su(c)===t, r=chRank(c,t), v=chValue(c,t);
      if (led>=0 && (same && !trump && su(c)!==led || trump && led!==t && other && !chBeats(c,b,t))) continue;
      const cost=r+v+Number(trump)*16;
      const a=led<0 ? r-(trump && r<14 ? 5 : 0) : w===(p^2) ? v*2-r-Number(trump)*45 : chBeats(c,b,t) ? 90-cost : -cost;
      if (a>top) { top=a; pick=c; }
    }
    return pick;
  }
  function chRoll(S,h,p,c) {
    const t=S.trump, side=p%2;
    let score=0, i=S.trick.length, points=0, led, b, w;
    for (const [q,x] of S.trick) {
      points+=chValue(x,t);
      if (b==null) led=su(x);
      if (b==null || chBeats(x,b,t)) { b=x; w=q; }
    }
    for (let k=S.tricks;k<9;k++) {
      for (;i<4;i++) {
        const a=h[p];
        if (c==null) c=chQuick(a,t,p,i ? led : -1,b,w);
        if (!i) led=su(c);
        if (!i || chBeats(c,b,t)) { b=c; w=p; }
        points+=chValue(c,t);
        const j=a.indexOf(c); a[j]=a[a.length-1]; a.pop();
        p=right(p); c=null;
      }
      if (w%2===side) score+=points+(k===8 ? 5 : 0);
      p=w; i=points=0;
    }
    return score;
  }
  function chChoose(S,p,level) {
    const L=chLegal(S,p), t=S.trump;
    if (L.length===1) return L[0];
    const b=S.trick.length && chBest(S), rule=h=>chQuick(h,t,p,b ? su(S.trick[0][1]) : -1,b[1],b[0]), quick=rule(L);
    if (level<3) return level===2 ? quick : careless(L,rule,lastCard(S,p,chBest));
     
     
    const seen=new Set([...S.won.flat(),...S.trick.map(x=>x[1]),...S.hand[p]]);
    const known=S.hand.map((_,q)=>q===p ? S.hand[p] : []);
    function show(q,c) { if (!seen.has(c)) { known[q].push(c); seen.add(c); } }
    if (!S.handNo) show(S.fore,32);
    for (const a of S.open) for (const c of a.cards) show(a.p,c);
    const pool=chDeck.filter(c=>!seen.has(c)), seats=chSuits.filter(q=>q!==p);
    const allowed=pool.map(c=>seats.filter(q=>!S.shown[q].includes(su(c)) || su(c)===t && rk(c)===10));
    const order=range(pool.length), scores=L.map(()=>0);
    let trials=0;
    for (let n=0;n<100 && trials<20;n++) {
      const hands=known.map(h=>h.slice());
      shuffle(order).sort((a,b)=>allowed[a].length-allowed[b].length);
      let good=true;
      for (const i of order) {
        const a=allowed[i], slots=a.map(q=>S.hand[q].length-hands[q].length);
        let x=rand()*slots.reduce((u,v)=>u+v,0), j=0;
        while (j<a.length && (x-=slots[j])>=0) j++;
        if (j===a.length) { good=false; break; }
        hands[a[j]].push(pool[i]);
      }
      if (!good) continue;
      trials++;
      L.forEach((c,i)=>scores[i]+=chRoll(S,hands.map(h=>h.slice()),p,c));
    }
    scores[L.indexOf(quick)]+=0.01;
    return L[scores.indexOf(Math.max(...scores))];
  }
  const schieber = { ...game('jass'), legal:chLegal, winner:S=>chBest(S)[0], play:chPlay, score:chScore, rank:chRank, value:chValue,
    options:chOptions, factor:chFactor, take:chTake, chooseTrump:chBid, choose:chChoose, weis:chWeis, claim:chClaim };

   
  const bySuits=[2,0,1,3], byPlain=[0,9,12,11,8,7,6], byLords=[37,11,24,50,36,10,23,49];
  const byTrumps=[...suits,4].map(t=>t===4 ? byLords.slice(4) : byLords.concat([0,9,12,8,7,6].map(r=>13*t+r)));
  const byRank=byTrumps.map(a=>range(52).map(c=>a.includes(c) ? 22-a.indexOf(c) : 7-byPlain.indexOf(rk(c))));
  const bySuit=(S,c)=>byRank[S.trump][c]>7 ? 4 : su(c);
  const byValue=c=>[11,0,0,0,0,0,0,0,0,10,2,3,4][rk(c)];
  function byDeal(S,pack=shuffle(short.slice())) {
    for (let i=0;i<8;i++) S.hand[(S.dealer+1+i)%4].push(...pack.slice(i*4,i*4+4));
    return Object.assign(S,{turn:(S.dealer+1)%4,phase:'auction',high:0,taker:-1,trump:1,ace:-1,mate:-1,
      kontra:-1,factor:1,seen:[[],[],[],[]],cards:[0,0,0,0]});
  }
   
  const byTier=b=>b===15 ? 6 : b>10 ? 5 : b===10 ? 4 : b>5 ? 3 : b===5 ? 2 : b ? 1 : 0;
  const byTrump=b=>b===5 || b===10 ? 4 : b>10 ? b-11 : b>5 ? b-6 : 1;
  function byBids(S,p) {
    const a=[0], h=S.hand[p];
    if (S.phase==='re') return [0,1];
    if (S.phase==='kontra') return h.includes(S.ace) || S.mate===p ? a : [0,1];
    if (S.phase!=='auction') return [];
    if (S.o.tout && byLords.every(c=>h.includes(c))) return [15];
    const min=S.high+(S.duel && p===S.duel[0] ? 0 : 1);
    for (const s of bySuits) if (h.some(c=>su(c)===s && !byLords.includes(c))) {
      if (!S.high && s!==1 && !h.includes(s*13)) a.push(1+s);
      if (min<=3) a.push(6+s);
      if (S.o.tout && min<=5) a.push(11+s);
    }
    if (min<=2) a.push(5);
    if (S.o.tout && min<=4) a.push(10);
    return a;
  }
  function byBid(S,p,b) {
    if (p!==S.turn || !byBids(S,p).includes(b)) return false;
    if (S.phase==='auction') {
      const previous=S.taker, higher=byTier(b)>S.high;
      if (b) { S.high=byTier(b); S.taker=p; S.bid=b; }
      if (b===15) { S.phase='done'; return true; }
       
       
      if (b && previous>=0 && (higher || S.high<(S.o.tout ? 5 : 3))) {
        S.duel || (S.duel = [previous,p]);
        S.turn=previous;
        return true;
      }
      const last=S.duel ? S.duel[1] : p;
      delete S.duel;
      S.turn=(last+1)%4;
      if (last!==S.dealer) return true;
      if (!S.high && !S.o.ramsch) { S.phase='redeal'; return true; }
      S.trump=byTrump(S.bid || 0);
      if (S.high===1) S.ace=(S.bid-1)*13;
      startPlay(S);
    } else {
      if (S.phase==='kontra') {
        if (b) { S.factor=2; S.kontra=p; S.phase='re'; S.turn=S.taker; return true; }
        S.turn=(p+1)%4;
        if (S.turn!==S.taker) return true;
      } else if (b) S.factor=4;
      S.phase='play'; S.turn=(S.lead+1)%4;
    }
    return true;
  }
  function byLegal(S,p) {
    const h=S.hand[p], a=S.ace, bound=a>=0 && S.mate<0 && h.includes(a) && h.length>1;
    if (!S.trick.length) {
      if (!bound || h.filter(c=>bySuit(S,c)===su(a)).length>=4) return h;
      return h.filter(c=>c===a || bySuit(S,c)!==su(a));
    }
    const s=bySuit(S,S.trick[0][1]);
    if (bound && s===su(a)) return [a];
    const same=h.filter(c=>bySuit(S,c)===s);
    return same.length ? same : bound ? h.filter(c=>c!==a) : h;
  }
  function byBest(S) {
    let best=S.trick[0];
    for (const pair of S.trick) {
      const c=pair[1], b=best[1], s=bySuit(S,c);
      if ((s===4 || s===bySuit(S,b)) && byRank[S.trump][c]>byRank[S.trump][b]) best=pair;
    }
    return best;
  }
  function byPlay(S,p,c,sim=false) {
    if (!sim) {
      if (S.phase!=='play' || S.turn!==p || !byLegal(S,p).includes(c)) return false;
      S.seen[p].push(c);
      if (S.trick.length) {
        const s=bySuit(S,S.trick[0][1]);
        if (bySuit(S,c)!==s && !S.shown[p].includes(s)) S.shown[p].push(s);
      }
    }
    S.hand[p].splice(S.hand[p].indexOf(c),1);
    if (c===S.ace) S.mate=p;
    S.trick.push([p,c]); S.turn=(p+1)%4;
    if (S.trick.length<4) {
       
      if (!sim && S.high && !S.tricks && S.trick.length===1) { S.phase='kontra'; S.turn=(S.taker+1)%4; }
      return -1;
    }
    const w=byBest(S)[0];
    if (S.mate<0 && S.ace>=0 && bySuit(S,S.trick[0][1])===su(S.ace)) S.mate=S.lead;  
    for (const [,x] of S.trick) { S.cards[w]+=byValue(x); if (!sim || !S.high) S.won[w].push(x); }
    S.taken[w]++; S.last=S.trick; S.trick=[]; S.turn=S.lead=w;
    if (++S.tricks===8) S.phase='done';
    return w;
  }
  const bySide=(S,p)=>p===S.taker || p===S.mate;
  function byScore(S) {
    if (!S.high) {
      const key=suits.map(p=>{
        const tr=S.won[p].filter(c=>bySuit(S,c)===4);
        return ((S.cards[p]*10+S.taken[p])*16+tr.length)*24+Math.max(0,...tr.map(c=>byRank[1][c]));
      });
       
      const worst=Math.max(...key), losers=key.filter(k=>k===worst).length, value=2**S.taken.filter(n=>!n).length;
      return {value,pts:key.map(k=>(k===worst ? losers-4 : losers)*value)};
    }
    if (S.high===6) return {win:true,run:8,bonus:0,value:52,pts:suits.map(p=>p===S.taker ? 156 : -52)};
    const side=suits.filter(p=>bySide(S,p)), cards=side.reduce((n,p)=>n+S.cards[p],0);
    const tricks=side.reduce((n,p)=>n+S.taken[p],0), win=S.high>=4 ? tricks===8 : cards>=61;
    const bonus=S.high>=4 ? 0 : !tricks || tricks===8 ? 2 : cards<=30 || cards>=91 ? 1 : 0;
    const top=byTrumps[S.trump], has=c=>side.some(p=>S.seen[p].includes(c));
    let run=0;
    while (run<top.length && has(top[run])===has(top[0])) run++;
    if (run<(S.trump===4 ? 2 : 3)) run=0;
    const value=((S.high===1 ? 1 : 5)+bonus+run)*S.factor*(S.high>=4 ? 2 : 1);
    return {cards,win,bonus,run,value,pts:suits.map(p=>(bySide(S,p)===win ? value : -value)*(p===S.taker && S.high>1 ? 3 : 1))};
  }

   
  function byPower(h,t) {
    let power=0;
    for (const c of h) {
      const r=byRank[t][c];
      power+=r>7 ? (t===4 ? 2.3 : 1)+(r-8)/16 : r===7 ? 1.15 : r===6 && h.includes(su(c)*13) ? .6 : 0;
    }
    return power;
  }
  function byOffer(S,p,level) {
    const a=byBids(S,p), h=S.hand[p];
    if (a.length<2) return a[0];
    const hard=level===3, lead=p===(S.dealer+1)%4;
    if (S.phase!=='auction') {
      const power=byPower(h,S.trump)+(S.trick[0][0]===p ? byPower([S.trick[0][1]],S.trump) : 0);
      return +(level>1 && power>=(S.phase==='re' ? S.high===1 ? 8 : 11 : S.high===1 ? 8 : 7.5));
    }
    let best=0, max=0;
    for (const b of a.slice(1)) {
      const t=byTrump(b), n=h.filter(c=>byRank[t][c]>7).length;
      if (b>=10) {
         
        const top=byTrumps[t], gap=top.findIndex(c=>!h.includes(c));
        if (lead && (gap<0 || gap>=top.length-n) && h.every(c=>top.includes(c) ||
          byPlain.slice(0,byPlain.indexOf(rk(c))).every(r=>h.includes(13*su(c)+r)))) return b;
        continue;
      }
      const power=byPower(h,t)+(lead ? .4 : 0)+slip(level,.8);
      const v=b<5 ? power-(hard ? 5.8 : 6.2)-h.filter(c=>su(c)===b-1 && !byLords.includes(c)).length*.18 :
        (power-(hard ? t===4 ? 11 : 10.6 : t===4 ? 10.1 : 9.35))*3+(n>=(t===4 ? 2 : 5) ? 2 : -5);
      if (v>max) { best=b; max=v; }
    }
    return best;
  }
  function byQuick(S,p,L) {
    const rank=byRank[S.trump], mate=S.hand[p].includes(S.ace) ? p : S.mate;
    const side=q=>q===S.taker || q===mate, ours=side(p), best=S.trick.length && byBest(S);
    let pick, max=-Infinity;
    for (const c of L) {
      const t=bySuit(S,c), tr=t===4, v=byValue(c), r=rank[c];
      let x;
      if (!best) x=!S.high ? -r : !ours && mate<0 && t===su(S.ace) ? 40-r :
        ours && tr ? 16+r : r===7 ? 26 : tr ? -r : 6-v;
      else {
        const b=best[1], wins=(tr || t===bySuit(S,b)) && r>rank[b];
        const safe=S.high && (ours || mate>=0 || S.ace<0) && ours===side(best[0]);
        x=!S.high ? (wins ? -40-r : v+r) : safe ? v-(tr ? r : 0) :
          wins ? 30+v-r : -v-r*.3;
      }
      if (x>max) { max=x; pick=c; }
    }
    return pick;
  }
   
  function bySample(S,p) {
    const h=S.hand[p], pool=short.filter(c=>!h.includes(c) && !S.seen.some(a=>a.includes(c)));
    const seats=suits.filter(q=>q!==p), hands=[[],[],[],[]];
    hands[p]=h.slice();
    const possible=[], searched=S.ace>=0 && S.mate<0 && S.trick.length && bySuit(S,S.trick[0][1])===su(S.ace);
    const canHold=q=>q!==S.taker && q!==S.kontra && (S.mate<0 || q===S.mate) &&
      !(searched && S.trick.slice(1).some(([s])=>s===q));
    for (const c of pool) possible[c]=seats.filter(q=>!S.shown[q].includes(bySuit(S,c)) &&
      (c!==S.ace || canHold(q)));
    const suit=S.high===1 ? su(S.ace) : S.high===3 || S.high===5 ? S.trump : -1;
    const matches=c=>su(c)===suit && !byLords.includes(c);
    const need=suit>=0 && S.taker!==p && !S.seen[S.taker].some(matches);
    for (let i=0;i<32;i++) {
      for (const q of seats) hands[q].length=0;
      shuffle(pool).sort((a,b)=>possible[a].length-possible[b].length);
      let good=true;
      for (const c of pool) {
        const a=possible[c].filter(q=>hands[q].length<S.hand[q].length);
        if (!a.length) { good=false; break; }
        hands[a[Math.floor(rand()*a.length)]].push(c);
      }
      if (!good || need && !hands[S.taker].some(matches)) continue;
      if (searched && hands[S.lead].includes(S.ace) && hands[S.lead].filter(matches).length<3) continue;
      return hands;
    }
  }
  function byChoose(S,p,level) {
    const L=byLegal(S,p);
    if (L.length<2) return L[0];
    if (level<3) return level===2 ? byQuick(S,p,L) : careless(L,a=>byQuick(S,p,a),lastCard(S,p,byBest));
    const sums=L.map(()=>0);
    for (let i=0;i<16;i++) {
      const hand=bySample(S,p);
      if (!hand) continue;
      for (let j=0;j<L.length;j++) {
        const X={...S,hand:hand.map(a=>a.slice()),trick:S.trick.slice(),cards:S.cards.slice(),taken:S.taken.slice(),
          won:S.high ? null : S.won.map(a=>a.slice())};
        byPlay(X,p,L[j],true);
        while (X.phase!=='done') {
          const q=X.turn, a=byLegal(X,q);
          byPlay(X,q,a.length===1 ? a[0] : byQuick(X,q,a),true);
        }
        if (S.high>=4) sums[j]+=(p===S.taker ? 1 : -1)*(X.taken[S.taker]+(X.taken[S.taker]===8 ? 100 : 0));
        else if (!S.high) sums[j]+=byScore(X).pts[p]*40-X.cards[p];
        else {
          const v=X.cards[X.taker]+(X.cards[X.mate]||0);
          sums[j]+=(bySide(X,p) ? 1 : -1)*(v+(v>=61 ? 45 : 0)+(v>=91 ? 10 : v<=30 ? -10 : 0));
        }
      }
    }
    return L[sums.indexOf(Math.max(...sums))];
  }
  const schafkopf={...game('schafkopf'),bids:byBids,bid:byBid,legal:byLegal,play:byPlay,winner:S=>byBest(S)[0],
    score:byScore,choose:byChoose,chooseBid:byOffer,rank:(S,c)=>byRank[S.trump][c],suit:bySuit,value:byValue,sample:bySample};

   
  const doppelkopf = (() => {
    const suit = c => su(c%52), next = p => (p+1)%4, queen = c => c%52===37;
    const deck = range(104).filter(c=>!rk(c) || rk(c)>=8), short = deck.filter(c=>rk(c)!==8);
    const value = c => [11,0,0,0,0,0,0,0,0,10,2,3,4][rk(c)];
     
    const rank = (c,t=3) => {
      const r=rk(c), s=suit(c), high=[3,2,4,1][s];
      if (t<4 && c%52===22) return 26;
      if (r===11 && t<=4) return 20+high;
      if (r===10 && (t<4 || t===5)) return 16+high;
      return (t===s ? 10 : 0)+[6,0,0,0,0,0,0,0,1,5,2,3,4][r];
    };
    const ranks=range(7).map(t=>range(104).map(c=>rank(c,t)));
    const suits=ranks.map(a=>a.map((r,c)=>r>10 ? 4 : suit(c)));
    function start(dealer,o={},handNo=0,pack,played=[]) {
      o={deals:4,nines:true,...o};
      const d=pack || shuffle((o.nines ? deck : short).slice()), seats=range(4).map(i=>(dealer+i+1)%4);
      const hand=range(4).map(()=>[]), pending=o.deals===24 ? seats.filter(p=>!played.includes(p)) : [];
      let i=0;
      for (const n of o.nines ? [3,3,3,3] : [3,4,3]) for (const p of seats) hand[p].push(...d.slice(i,i+=n));
      const forced=pending.length>0 && pending.length===o.deals-handNo;
      return {g:'doppelkopf',dealer,handNo,o,hand,size:d.length/4,seats,played:played.slice(),pending,forced,
        phase:'reserve',turn:forced ? pending[0] : seats[0],bids:[],trump:3,solo:-1,wedding:-1,clear:0,
        trick:[],last:[],tricks:0,won:hand.map(()=>[]),shown:hand.map(()=>[]),taken:[0,0,0,0],eyes:[0,0,0,0],
        old:[0,0,0,0],calls:[],level:[0,0],late:[false,false],special:[]};
    }
    const options = (S,p=S.turn) => S.forced ? range(7) : [-1,...(S.hand[p].filter(queen).length===2 ? [-2] : []),...range(7)];
    function bid(S,p,b) {
      if (S.phase!=='reserve' || p!==S.turn || !options(S).includes(b)) return false;
      S.bids.push([p,b]);
      if (!S.forced && S.bids.length<4) { S.turn=next(p); return true; }
      const solo=S.bids.find(([q,t])=>t>=0 && S.pending.includes(q)) || S.bids.find(([,t])=>t>=0);
      if (solo) {
        [S.solo,S.trump]=solo;
        if (S.pending.includes(S.solo)) { S.duty=true; S.played.push(S.solo); }
      } else S.wedding=S.bids.find(([,t])=>t===-2)?.[0] ?? -1;
      S.bids=[]; S.phase='play'; S.turn=S.lead=S.duty ? S.solo : S.seats[0];
      return true;
    }
    const nextDealer = S => S.duty && !S.forced ? S.dealer : next(S.dealer);
     
    function known(S,p=-1) {
      if (S.solo>=0) return range(4).map(q=>Number(q!==S.solo));
      if (S.wedding>=0) return range(4).map(q=>q===S.wedding || q===S.mate ? 0 : S.clear ? 1 : -1);
      const a=S.old.map((n,q)=>n ? 0 : S.shown[q].includes(4) ? 1 : -1);
      for (const [q,k] of S.calls) a[q]=k;
      if (p>=0) a[p]=Number(!S.old[p] && !S.hand[p].some(queen));
      if (a.filter(k=>k===1).length===3) return a.map(k=>k<0 ? 0 : k);
      if (a.filter(k=>k===0).length===2 || S.old.includes(2) || p>=0 && S.old[p]+S.hand[p].filter(queen).length===2)
        return a.map(k=>k<0 ? 1 : k);
      return a;
    }
    function offer(S,p) {
      if (S.phase!=='play' || S.wedding>=0 && !S.clear) return 0;
      const k=known(S,p)[p], n=S.level[k], used=S.size-S.hand[p].length-Math.max(0,S.clear-1);
      if (n===5 || S.late[k]) return 0;
      if (used<=n+1) return n+1;
      return !n && S.level[1-k] && used<=1+S.level[1-k] ? 1 : 0;
    }
    function call(S,p,n) {
      if (!n || offer(S,p)!==n) return false;
      const k=known(S,p)[p];
      if (n===1 && S.size-S.hand[p].length>Math.max(1,S.clear)) S.late[k]=true;
      S.calls.push([p,k,n]); S.level[k]=n; return true;
    }
    function legal(S,p) {
      const h=S.hand[p], s=suits[S.trump];
      if (!S.trick.length) return h;
      const same=h.filter(c=>s[c]===s[S.trick[0][1]]);
      return same.length ? same : h;
    }
    const beats = (s,r,c,b) => s[c]===s[b] ? r[c]>r[b] : s[c]===4;
    function best(S) {
      const s=suits[S.trump], r=ranks[S.trump];
      return S.trick.reduce((a,b)=>beats(s,r,b[1],a[1]) ? b : a);
    }
    function play(S,p,c) {
      const s=suits[S.trump], led=S.trick.length ? s[S.trick[0][1]] : s[c];
      if (s[c]!==led && !S.shown[p].includes(led)) S.shown[p].push(led);
      S.hand[p].splice(S.hand[p].indexOf(c),1);
      if (queen(c)) S.old[p]++;
      S.trick.push([p,c]); S.turn=next(p);
      if (S.trick.length<4) return -1;
      const [w,top]=best(S), points=S.trick.reduce((n,[,x])=>n+value(x),0);
      S.tricks++; S.taken[w]++; S.eyes[w]+=points;
      if (S.wedding>=0 && !S.clear && (w!==S.wedding || S.tricks===3)) {
        S.clear=S.tricks;
        if (w===S.wedding) S.solo=w; else S.mate=w;
      }
      if (points>=40) S.special.push([w,'double']);
      if (S.tricks===S.size && top%52===36) S.special.push([w,'karl']);
      for (const [q,x] of S.trick) {
        S.won[w].push(x);
        if (x%52===39) S.special.push([w,'fox',q]);
      }
      S.last=S.trick; S.trick=[]; S.turn=S.lead=w;
      if (S.tricks===S.size) S.phase='done';
      return w;
    }
    function score(S) {
      const side=known(S), solo=side.filter(k=>!k).length===1, eyes=[0,0], tricks=[0,0], marks=[[],[]];
      side.forEach((k,p)=>{ eyes[k]+=S.eyes[p]; tricks[k]+=S.taken[p]; });
      const level=S.level, made=k=>level[k]===5 ? !tricks[1-k] : eyes[k]>90+30*level[k];
      const win=level[0]>1 || level[1]>1 ? [0,1].find(k=>level[k]>1 ? made(k) : !made(1-k)) ?? -1
        : Number(eyes[0]<(level[1] && !level[0] ? 120 : 121));
      for (const k of [0,1]) {
        const a=marks[k], other=1-k;
        if (k===win) {
          a.push('base');
          if (k && !solo) a.push('against');
          if (level[0]) a.push('re','re');
          if (level[1]) a.push('contra','contra');
          for (const n of level) for (let i=2;i<=n;i++) a.push('pledge');
        }
        if (k===win || win<0) {
          for (const n of [90,60,30]) if (eyes[other]<n) a.push('under'+n);
          if (!tricks[other] && win===k) a.push('black');
          for (let i=2;i<=level[other];i++) if (eyes[k]>=180-30*i) a.push('reply');
        }
      }
      if (!solo) for (const [w,key,q] of S.special) if (key!=='fox' || side[q]!==side[w]) marks[side[w]].push(key);
      const net=marks[0].length-marks[1].length;
      return {win,side,solo,eyes,marks,pts:side.map(k=>k ? -net : solo ? 3*net : net)};
    }
    function chooseBid(S,p,l) {
      const h=S.hand[p], wedding=h.filter(queen).length===2;
      if (!S.forced && l<3) return wedding ? -2 : -1;
      const strength=range(7).map(t=>{
        const s=suits[t], r=ranks[t];
        let n=0;
        for (const c of h) {
          if (s[c]===4) n+=t<4 ? r[c]>=21 ? 1 : r[c]>=17 ? .65 : .35 : r[c]>=19 ? 1 : .75;
          else if (!rk(c)) n+=.8;
          else if (rk(c)===9 && h.filter(x=>x%52===13*s[c]).length===2) n+=.85;
        }
        return n;
      });
      const high=Math.max(...strength);
      return S.forced || high>=S.size*.8 ? strength.indexOf(high) : wedding ? -2 : -1;
    }
    function chooseCall(S,p,l) {
      const n=offer(S,p);
      if (!n || l<3 || S.solo>=0 || n>2) return 0;
      const h=S.hand[p], a=known(S,p), s=suits[S.trump];
      let power=0;
      for (const c of h) {
        if (s[c]===4) power+=rank(c)>=24 ? 3 : rank(c)>=21 ? 2 : 1;
        else if (!rk(c) && h.filter(x=>s[x]===s[c]).length<=2) power+=2;
      }
      const bank=S.eyes.reduce((v,x,q)=>v+(a[q]===a[p] ? x : 0),0);
      return power+bank/20 >= S.size+3+4*(n-1)+a[p] ? n : 0;
    }
     
    function quick(S,p,L) {
      const top=S.trick.length && best(S), s=suits[S.trump], r=ranks[S.trump];
      const cost=c=>value(c)+(s[c]===4 ? r[c] : 0);
      const key=c=>!top ? !rk(c) && s[c]!==4 ? -20 : cost(c) : beats(s,r,c,top[1]) ? r[c]-40 : cost(c);
      return L.reduce((a,b)=>key(a)<=key(b) ? a : b);
    }
     
    function roll(S,h,side,p,c) {
      const r=ranks[S.trump], s=suits[S.trump];
      let w=-1, top=-1, led=-1, points=0, ours=0, theirs=0, n=0, result=0;
      const take=(q,x)=>{
        if (!n) led=s[x];
        if (!n || beats(s,r,x,top)) { w=q; top=x; }
        points+=value(x);
        if (x%52===39 && S.solo<0) { if (side[q]===side[p]) ours++; else theirs++; }
        n++;
      };
      for (const [q,x] of S.trick) take(q,x);
      take(p,c); h[p].splice(h[p].indexOf(c),1);
      let q=next(p);
      for (;;) {
        if (n===4) {
          const sign=side[w]===side[p] ? 1 : -1;
          result+=sign*points;
          if (S.solo<0) {
            result+=sign*14*(sign>0 ? theirs : ours);
            if (points>=40) result+=sign*14;
            if (!h[p].length && top%52===36) result+=sign*14;
          }
          if (!h[p].length) return result;
          n=points=ours=theirs=0; q=w;
        }
        const hand=h[q], mate=n && side[q]===side[w];
        let index=0, high=-Infinity;
        for (let i=0;i<hand.length;i++) {
          const x=hand[i], tr=s[x]===4, v=value(x), cost=tr ? r[x]-10 : 0;
          let k=!n ? !tr && v===11 ? 50 : -cost-v
            : mate ? v-cost : beats(s,r,x,top) ? 40-cost : -v-cost;
          if (n && s[x]===led) k+=100;
          if (k>high) { high=k; index=i; }
        }
        take(q,hand[index]); hand.splice(index,1); q=next(q);
      }
    }
    function choose(S,p,l) {
      const L=legal(S,p);
      if (l===1) return careless(L,a=>quick(S,p,a),lastCard(S,p,best));
      const pick=quick(S,p,L), moves=L.filter((c,i)=>L.findIndex(x=>x%52===c%52)===i);
      if (l===2 || moves.length===1 || S.wedding>=0 && !S.clear) return pick;
      const seen=new Set([...S.won.flat(),...S.trick.map(t=>t[1]),...S.hand[p]]);
      const pool=(S.o.nines ? deck : short).filter(c=>!seen.has(c)), s=suits[S.trump], a=known(S,p);
      const normal=S.solo<0 && S.wedding<0, others=S.seats.filter(q=>q!==p);
      const allowed=pool.map(c=>others.filter(q=>!S.shown[q].includes(s[c]) && !(normal && queen(c) && a[q]===1)));
      const order=range(pool.length), scores=moves.map(c=>c===pick ? .1 : 0);
      let trials=0;
      for (let attempt=0;attempt<48 && trials<12;attempt++) {
        const h=[[],[],[],[]], side=a.slice(); h[p]=S.hand[p];
        shuffle(order).sort((i,j)=>allowed[i].length-allowed[j].length);
        let good=true;
        for (const i of order) {
          let count=0, seat=-1;
          for (const q of allowed[i]) {
            const slots=S.hand[q].length-h[q].length;
            if (slots && rand()*(count+=slots)<slots) seat=q;
          }
          if (seat<0) { good=false; break; }
          h[seat].push(pool[i]);
        }
        if (!good) continue;
        if (normal) {
          for (const q of others) side[q]=Number(!S.old[q] && !h[q].some(queen));
          if (a.some((k,q)=>k>=0 && side[q]!==k)) continue;
        }
        trials++;
        moves.forEach((c,i)=>scores[i]+=roll(S,h.map(x=>x.slice()),side,p,c));
      }
      return trials ? moves[scores.indexOf(Math.max(...scores))] : pick;
    }
    return {game:'doppelkopf',spec:{dir:1},start,nextDealer,suit,rank,color:(S,c)=>suits[S.trump][c],value,
      known,options,bid,offer,call,legal,winner:S=>best(S)[0],play,score,chooseBid,chooseCall,choose};
  })();

  function placing(totals,low=false) {
    const best=low ? Math.min(...totals) : Math.max(...totals);
    return totals[0]!==best ? 'lost' : totals.slice(1).includes(best) ? 'draw' : 'won';
  }
   
  const twentyeight = (() => {
    const ranks = [6,7,11,12,9,0,8,10], rank = c => ranks.indexOf(rk(c));
    const value = c => [0,0,0,0,1,1,2,3][rank(c)], points = h => h.reduce((n,c)=>n+value(c),0);
    const next = p => (p+3)%4, seats = range(4), deck = short.slice();
    const team = p => p%2, secondBid = S => S.phase==='auction';
    function packet(S) {
      for (let i=1;i<=16;i++) S.hand[(S.dealer+16-i)%4].push(S.stock.shift());
    }
    function start(dealer=1,o={},handNo=0,pack) {
      const S = {g:'twentyeight',dealer,o,handNo,stock:pack ? pack.slice() : shuffle(deck.slice()),
        hand:seats.map(()=>[]),won:seats.map(()=>[]),taken:[0,0],phase:'bid',turn:next(dealer),
        bidder:-1,bid:0,passes:0,calls:[],indicator:-1,trump:-1,shown:null,forced:-1,
        lead:next(dealer),tricks:0,trick:[],last:[],led:[],voids:[0,0,0,0],played:[]};
      packet(S);
      return S;
    }
    const minBid = S => Math.max(S.bid+1,secondBid(S) ? 24 : S.turn===(S.bidder+2)%4 && S.bidder>=0 ? 20 : 14);
    function bids(S) {
      const lo=minBid(S), list=range(29-lo).map(i=>lo+i);
      if (S.bid) list.push(0);
      else if (!points(S.hand[S.turn])) list.push(-1);
      return list;
    }
    function redeal(S,reason) { S.phase='redeal'; S.reason=reason; }
    function bid(S,p,n) {
      if (p!==S.turn || !['bid','auction'].includes(S.phase) || !bids(S).includes(n)) throw Error('Invalid bid');
      if (n<0) return redeal(S,'empty');
      S.calls.push([p,n]);
      if (secondBid(S)) {
        if (n) S.bid=n;
        if (p===S.bidder && S.bid<28) S.turn=(p+2)%4;
        else { S.turn=S.lead; S.phase='play'; }
        return;
      }
      if (n) { S.bidder=p; S.bid=n; S.passes=0; }
      else S.passes++;
      if (S.passes===3) { S.phase='name'; S.turn=S.bidder; }
      else S.turn=next(p);
    }
    function name(S,c) {
      const h=S.hand[S.bidder];
      if (S.phase!=='name' || !h.includes(c)) throw Error('Invalid indicator');
      S.indicator=c;
      packet(S);
      if (S.hand.some(cards=>cards.filter(x=>rk(x)===10).length===4)) return redeal(S,'jacks');
      h.splice(h.indexOf(c),1);
      if (S.bid<28) S.phase='auction';
      else { S.phase='play'; S.turn=S.lead; }
    }
    function canShow(S,p=S.turn) {
      if (S.phase!=='play' || S.shown || !S.trick.length) return false;
      const led=su(S.trick[0][1]);
      return !S.hand[p].some(c=>su(c)===led) && (p!==S.bidder || led!==su(S.indicator));
    }
    function expose(S,automatic=false) {
      if (!automatic && !canShow(S)) throw Error('Cannot show trump');
      S.trump=su(S.indicator);
      S.shown={trick:S.tricks,index:S.trick.length,seat:S.turn};
      S.hand[S.bidder].push(S.indicator);
      if (![...S.played,...S.hand.flatMap((h,p)=>h.map(c=>[p,c]))].some(([p,c])=>team(p)!==team(S.bidder) && su(c)===S.trump))
        return redeal(S,'allTrump');
      S.forced=automatic ? -1 : S.turn;
    }
    function legal(S,p=S.turn) {
      const h=S.hand[p], hidden=!S.shown && p===S.bidder, outside=c=>su(c)!==su(S.indicator);
      if (!S.trick.length) return hidden && h.some(outside) ? h.filter(outside) : h.slice();
      const led=su(S.trick[0][1]), follow=h.filter(c=>su(c)===led);
      if (follow.length) return follow;
      if (S.forced===p) {
        if (p===S.bidder) return [S.indicator];
        const trumps=h.filter(c=>su(c)===S.trump);
        if (trumps.length) return trumps;
      }
      const free=hidden ? h.filter(outside) : h.slice();
      if (!S.o.guardJack) return free;
      const safe=free.filter(c=>rk(c)!==10 || su(c)===S.trump || S.led.includes(su(c)));
      return safe.length || canShow(S,p) ? safe : free;
    }
     
    function winner(S,trick=S.trick) {
      const cut=S.shown ? S.shown.trick===S.tricks ? S.shown.index : 0 : 4;
      const power=(c,i)=>rank(c)+(i>=cut && su(c)===S.trump ? 16 : su(c)===su(trick[0][1]) ? 8 : 0);
      return trick[trick.reduce((b,[,c],i)=>power(c,i)>power(trick[b][1],b) ? i : b,0)][0];
    }
    function play(S,p,c) {
      if (p!==S.turn || S.phase!=='play') throw Error('Wrong turn');
      if (c==='show') { expose(S); return -1; }
      if (!legal(S,p).includes(c)) throw Error('Invalid card');
      const h=S.hand[p];
      h.splice(h.indexOf(c),1);
      if (!S.trick.length) S.led.push(su(c));
      else if (su(c)!==S.led.at(-1)) S.voids[p]|=1<<S.led.at(-1);
      S.forced=-1;
      S.trick.push([p,c]); S.played.push([p,c]);
      S.turn=next(p);
      let w=-1;
      if (S.trick.length===4) {
        S.turn=S.lead=w=winner(S);
        const cards=S.trick.map(x=>x[1]);
        S.won[w].push(...cards); S.taken[team(w)]+=points(cards);
        S.last=S.trick; S.trick=[]; S.tricks++;
        if (S.tricks===8) S.phase='done';
      }
       
      if (!S.shown && S.turn===S.bidder && !S.hand[S.turn].length && !canShow(S)) expose(S,true);
      return w;
    }
    function score(S) {
      const side=team(S.bidder), made=S.taken[side]>=S.bid, band=S.bid<20 ? 1 : S.bid<=24 ? 2 : 3;
      const pts=[0,0];
      pts[side]=made ? band : -band-1;
      return {pts,made,side};
    }
    function chooseBid(S,p,level) {
      const h=S.hand[p], length=Math.max(...suits.map(s=>h.filter(c=>su(c)===s).length));
      if (S.phase==='name') {
        const weight=c=>points(h.filter(x=>su(x)===su(c)))*10+(level>1 ? h.filter(x=>su(x)===su(c)).length*24 : 0)-rank(c);
        return h.reduce((b,c)=>weight(c)>weight(b) ? c : b);
      }
      if (!S.bid && !points(h)) return -1;
      const raw=points(h)+(secondBid(S) && S.bidder===p ? value(S.indicator) : 0);
      const target=(secondBid(S) ? 11 : 12)+raw+(level>1 ? length-1 : 0);
      const floor=minBid(S);
      return (S.bid && target<floor) || floor>28 ? 0 : floor;
    }
    const actions = S => legal(S).concat(canShow(S) ? ['show'] : []);

     
     
    function endings(S,p) {
      const hand=seats.map(q=>q===p ? S.hand[p].slice() : []);
      const known=S.shown || p===S.bidder, indicator=known ? S.indicator : -1;
      const seen=new Set([...hand[p],...S.played.map(x=>x[1]),indicator]);
      if (S.shown && !S.played.some(x=>x[1]===indicator) && p!==S.bidder) hand[S.bidder].push(indicator);
      const cards=deck.filter(c=>!seen.has(c)), states=[];
      function assign(i,cover) {
        if (i===cards.length) {
          if (cover<0 || hand.some((h,q)=>h.length!==S.hand[q].length)) return;
          const original=seats.map(q=>[...hand[q],...S.played.filter(x=>x[0]===q).map(x=>x[1])]);
          if (!S.shown) original[S.bidder].push(cover);
          if (original.some(h=>h.filter(c=>rk(c)===10).length===4)) return;
          if (!S.shown) {
            for (const [j,[q,c]] of S.played.entries()) {
              if (q!==S.bidder || su(c)!==su(cover)) continue;
              if (j%4 ? su(S.played[j-j%4][1])!==su(cover) :
                hand[q].some(x=>su(x)!==su(cover)) || S.played.slice(j+1).some(([r,x])=>q===r && su(x)!==su(cover))) return;
            }
          }
          states.push({hand:hand.map(h=>h.slice()),indicator:cover,phase:'play',o:S.o,turn:p,
            bid:S.bid,bidder:S.bidder,trump:S.trump,shown:S.shown,forced:S.forced,led:S.led,
            taken:S.taken,trick:S.trick,tricks:S.tricks,played:S.played,voids:S.voids});
          return;
        }
        const c=cards[i];
        if (cover<0) assign(i+1,c);
        for (const q of seats) if (q!==p && hand[q].length<S.hand[q].length && !(S.voids[q] & (1<<su(c)))) {
          hand[q].push(c); assign(i+1,cover); hand[q].pop();
        }
      }
      assign(0,indicator);
      return states;
    }
    function after(S,c) {
      const t={...S,hand:S.hand.map(h=>h.slice()),trick:S.trick.slice(),played:S.played.slice(),
        won:seats.map(()=>[]),led:S.led.slice(),voids:S.voids.slice(),taken:S.taken.slice()};
      play(t,t.turn,c);
      return t;
    }
     
     
    function guaranteed(S,p) {
      const side=team(p);
      if (S.phase==='redeal') return false;
      if (S.shown && S.taken[side]>=(side===team(S.bidder) ? S.bid : 29-S.bid)) return true;
      if (S.phase==='done') return false;
       
      const test=c=>guaranteed(after(S,c),p);
      return S.turn===p ? actions(S).some(test) : actions(S).every(test);
    }
    function choose(S,p,level) {
      const list=legal(S,p), show=canShow(S,p);
      if (!list.length) return 'show';
      const partner=(p+2)%4, ahead=S.trick.length && winner(S)===partner;
      const leads=!S.trick.length, winning=c=>winner(S,[...S.trick,[p,c]])===p;
      const cost=c=>rank(c)+value(c)*4;
      const weight=c=>{
        if (leads) {
          if (level===1) return -cost(c);
          const cut=level>=3 && S.shown && su(c)!==S.trump &&
            [next(p),next(partner)].some(q=>(S.voids[q] & (1<<su(c))) && !(S.voids[q] & (1<<S.trump)));
          return cost(c)-(cut ? 28 : 0);
        }
        if (level>1 && ahead) return (level>=3 && rk(c)===10 && S.trick.length<3 ? -30 : cost(c));
        return (winning(c) ? 50 : 0)-cost(c);
      };
      list.sort((a,b)=>weight(b)-weight(a));
      if (show) {
        const stake=points(S.trick.map(x=>x[1]));
        const risk=p===S.bidder ? value(S.indicator) : 0;
        if (level===1 || !ahead && (level===2 || stake>=2+risk || S.tricks>=6)) list.unshift('show');
        else list.push('show');
      }
      if (level>=3 && S.tricks>=6 && list.length>1) {
        const states=endings(S,p);
        if (states.length) for (const c of list) {
          if (states.every(t=>guaranteed(after(t,c),p))) return c;
        }
      }
      return list[0];
    }
    return {spec:{teams:true,dir:3},deck,next,rank,value,start,bids,minBid,bid,name,legal,canShow,
      play,winner,score,chooseBid,choose,endings};
  })();

  const games = { twentyeight, placing, points, counter, schafkopf, coinche, doppelkopf, jass: schieber, cruce, bela, sueca, whist, ohhell, plump:exactGame('plump'), boerenbridge:exactGame('boerenbridge'), batak: turkish('batak'), king: turkish('king'), baloot, pinochle, euchre, hartenjagen: family('hartenjagen'), kierki: family('kierki'), belot, belote: {
    ...jGame('belote'),
    next: (p,o) => nextOf(o?.clockwise ? jass : GAMES.belote,p),
    match({o},[a,b]) {
      if (Math.max(a,b)<o.target) return -1;
      if (o.shared && Math.min(a,b)>=o.target) return 2;
      return a===b ? -1 : Number(b>a);
    }
  }, klaverjassen: jGame('klaverjassen'), su, rk, pw, setRandom: (f) => { rand = f; }, hearts: game('hearts'), spades: game('spades'), callbreak: game('callbreak') };
  const familyRules = typeof module === 'object' && typeof require === 'function' ? require('./manille-rules.js') :
    typeof manilleFamily === 'function' && manilleFamily;
  if (familyRules) Object.assign(games,familyRules({game,GAMES,OPT,shuffle,full,short,su,rk,startPlay,random:()=>rand()}));
   
  if (typeof AustriaRules !== 'undefined' || typeof module === 'object' && typeof require === 'function') {
    const extend = typeof AustriaRules === 'undefined' ? require('./austria-rules.js') : AustriaRules;
    Object.assign(games,extend({GAMES,game,shuffle,su,rk,pr,pLegal,pBest,random:()=>rand()}));
  }
  const romanian = typeof romanianTables === 'function' ? romanianTables : typeof module === 'object' && require('./rentz-rules.js');
  if (romanian) Object.assign(games,romanian({game,GAMES,su,pw,range,shuffle,rand:()=>rand(),bids}));
  const belgian = typeof belgianWhist === 'function' ? belgianWhist : typeof module === 'object' && require('./wiezen-rules.js');
  if (belgian) games.wiezen = belgian(game('wiezen'), {su,pw,range,shuffle,rand:()=>rand()});
   
  const lastTrick = typeof toepRules === 'function' ? toepRules : typeof module === 'object' && require('./toepen-rules.js');
  if (lastTrick) games.toepen = lastTrick({}, {rand:()=>rand()});
  const brabant = typeof rikRules === 'function' ? rikRules : typeof module === 'object' && require('./rikken-rules.js');
  if (brabant) games.rikken = brabant({}, {rand:()=>rand()});
  const pageone = typeof PageOneRules==='function' ? PageOneRules : typeof module==='object' && require('./pageone-rules.js');
  if (pageone) games.pageone = pageone({rand:()=>rand()});
  const arabic = typeof tarneebRules === 'function' ? tarneebRules : typeof module === 'object' && typeof require === 'function' && require('./tarneeb-rules.js');
  if (arabic) {
    GAMES.tarneeb = {dir:3,teams:true};
    rules.tarneeb = whistRule;
    games.tarneeb = arabic(game('tarneeb'),{shuffle,full,su,pw,rand:()=>rand(),sampled,daily:exactGame('tarneeb').daily});
  }
   
  for (const G of Object.values(games)) for (const f of ['choose','chooseBid','chooseTrump','chooseDiscard','chooseCall']) if (G[f]) G[f] = Levels.wrap((S) => S.buried ? 'batakgomme' : S.g, G[f], () => rand());
  pinochle.choosePass = Levels.wrap('pinochle', pinochle.choosePass, () => rand());
   
  const court = typeof CourtPiece !== 'undefined' ? CourtPiece : typeof module === 'object' && require('./courtpiece-rules.js');
  if (court) games.courtpiece = games.hokm = court;
  const five = typeof FiveHundred !== 'undefined' ? FiveHundred : typeof module === 'object' && require('./fivehundred-rules.js');
  if (five) games.fivehundred = five;
  const irish = typeof TwentyFive !== 'undefined' ? TwentyFive : typeof module === 'object' && require('./twentyfive-rules.js');
  if (irish) games.twentyfive = irish;
  return games;
})();
if (typeof module === 'object') module.exports = Table;
 
 
 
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
  const $ = id => document.getElementById(id);
  const cfg = JSON.parse($('cfg').textContent), T = cfg.t, page = cfg.game === 'pageone';
  const R = page ? Table.pageone : Rummy.sevenbridge, view = deckView(cfg);
  const board = $('board'), opt = $('opt'), rules = $('rulesBox'), style = $('sty');
  const key = 'solicards-' + cfg.game + '-' + Soli.edition;
  const day = $('day') && new URLSearchParams(location.search).has('daily') ? Soli.dealDate() : '';
  const slot = key + (day ? '-daily' : '');
  const read = k => { try { return JSON.parse(Soli.store.getItem(k)); } catch { return null; } };
  const write = (k,v) => { try { Soli.store.setItem(k,JSON.stringify(v)); } catch {} };
  const prefs = day ? {} : read(key+'-rules') || {};
  const options = Object.fromEntries(cfg.options.map(o => [o.id,prefs[o.id] ?? o.def]));
  const seats = CardReview.seats(cfg,3,render), names = seats.names;
  const esc = x => String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
  const say = (text,x) => text.replace('{}',()=>x);
  const label = c => c===52 ? T.joker : view.label(c%13,Math.floor(c/13));
  const mini = c => c===52 ? CardReview.joker(T.joker) : CardReview.mini(c%13,Math.floor(c/13),esc(label(c)));
   
  let S, lastPlayer=-1, picked=[], suit=-1, last=null, notice='', slip='', tip='', moved=false, fresh=[], timer, suggestion, rankOrder=false, arrivals=Soli.arrivals();
  const mine = () => !S.result && S.turn===0;
  const started = () => !!(S?.steps || S?.prior);
  const moves = () => mine() ? R.legal(S) : [];
  const choose = level => page ? R.choose(S,S.turn,level) : R.choose(S,level);
  const save = () => write(slot,{S,day,lastPlayer,level:+opt.value,picked,suit,last,notice,rankOrder});
  function resetPick() { picked=[]; suit=-1; slip=''; suggestion=null; }
  function start(next=false) {
    EndShow.reset(); Computer.reset(); Computer.forget();
    $('end').hidden=true;
    resetPick(); arrivals=Soli.arrivals(); last=null; notice=''; lastPlayer=-1;
    const random=page ? Table.setRandom : Rummy.random;
    let seed=Date.parse(day)/86400000+(page?65537:0);
    if (day) random(()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296));
    try {
      S=page ? R.start(0,options,next?S:null) : R.start(options,next?S:null);
    } finally { if (day) random(Math.random); }
    advance();
  }
  function act(m) {
    if (!m || S.result) return;
    const p=S.turn, recycled=page?S.cycles:S.cycled;
    const before=page && m.type==='play' ? [...S.trick,[p,m.c]] : null;
    if (!(page ? R.play(S,p,m) : R.play(S,m))) return;
    lastPlayer=p;
    if (!p) Soli.played();
    resetPick();
    notice='';
    if (page) {
      if (!S.result && before?.length===S.o.players) last={trick:before,winner:R.winner(before)};
      if (m.call) notice=names[p]+'「'+T[m.call]+'」';
      if (S.penalty) notice=say(T.missed,names[p])+' · '+(S.penalty===5 ? say(T.received,5) : S.result ? say(T.received,S.penalty) : T.takeTrick);
      else if (S.collect) notice+=(notice?' · ':'')+say(T.wonTrick,names[S.turn]);
    } else {
      const phrase={pon:T.calledPon,chi:T.calledChi,add:T.added,meld:T.laid}[m.type];
      if (phrase) notice=say(phrase,names[p]);
    }
    if (p && m.type==='draw' && !notice) notice=say(T.drew,names[p]);
    if (recycled!==(page?S.cycles:S.cycled) && !notice) notice=T.recycle;
    advance(m.type==='draw');
  }
  function advance(drawing=false) {
    Computer.cancel(timer);
     
    if (!page) while (!S.result && S.turn && ['pon','chi'].includes(S.phase)) {
      const m=choose(+opt.value);
      if (m.type!=='pass') break;
      R.play(S,m);
    }
    save(); moved=!!notice; render(); moved=false;
    if (S.result) {
      if (day && S.result.over) Soli.finish(cfg.game,day);
      finish();
    } else if (S.turn) {
      const step=()=>{
        if (rules.open || style.open || document.hidden) { timer=Computer.next(step,320,true); return; }
        act(choose(+opt.value));
      };
      timer=Computer.next(step,S.penalty ? 1950 : S.collect || S.call ? 1320 : drawing ? 540 : 850,true);
    }
  }

  function face(c,extra='') {
    const s=Math.floor(c/13), r=c%13;
    return '<span class="card up '+extra+(c===52?' joker':(s%2?' red':'')+(r>9?' pic':''))+
      '" role="img" aria-label="'+esc(label(c))+'"><i class="face" style="--s:'+s+';--r:'+r+'"><b></b><u></u><em></em></i></span>';
  }
  function opponent(h,p) {
    const backs=h.map(()=>'<i class="back"></i>').join('');
    return '<div class="jp-seat'+(p===S.turn && !S.result?' jp-active':'')+'"><div class="jp-backs">'+backs+
      '</div><div><bdi>'+esc(names[p])+'</bdi> '+say(T.card,h.length)+'</div></div>';
  }
  function stock(can) {
    const n=S.stock.length || (page && can ? S.pile.length+(S.collect?.length || 0) : 0);
    return '<div class="jp-stock"><button class="jp-plain" id="stock" data-act="draw" aria-label="'+T.drawCard+'" '+(can?'':'disabled')+'>'+
      (n?'<span class="card"><i class="back"></i></span>':'<span class="slot slot--stock"></span>')+'</button><small>'+T.deck+' '+n+'</small></div>';
  }
  const enabled = (legal,i) => legal.find(m=>m.type==='add' && m.c===picked[0] && picked.length===1 && m.i===i);
  function centre(legal) {
    const deck=stock(legal[0]?.type==='draw');
    if (page) {
      const trick=S.collect || S.trick;
      return '<div class="jp-centre">'+deck+'<div class="jp-trick">'+trick.map(([p,c])=>
        '<div class="jp-play'+((S.result ? p===S.result.winner : S.collect && p===S.turn)?' jp-best':'')+'">'+face(c)+
        '<small><bdi>'+esc(names[p])+'</bdi></small></div>').join('')+'</div></div>';
    }
    const c=S.pile.at(-1), add=legal.some(m=>m.type==='add' && m.c===picked[0]) && picked.length===1;
     
    const pileName=c==null || S.phase==='play' && S.claimed ? T.pile : names[S.from];
    const groups=S.groups.map((g,i)=>'<div class="jp-group"><button class="jp-plain jp-fan'+(enabled(legal,i)?' jp-target':'')+
      '" data-group="'+i+'" aria-label="'+esc(say(T.groups,names[g.p])+' '+g.cards.map(label).join(' '))+'" '+(add?'':'disabled')+'>'+
      g.cards.map(c=>face(c)).join('')+'</button><small><bdi>'+esc(names[g.p])+'</bdi></small></div>').join('');
    return '<div class="jp-centre">'+deck+'<div class="jp-pile" aria-label="'+esc(pileName===T.pile?T.pile:say(T.threw,pileName))+'">'+(c==null?'<span class="slot"></span>':face(c))+
      '<small><bdi>'+esc(pileName)+'</bdi></small></div></div>'+
      '<div class="jp-groups">'+groups+'</div>';
  }
  function hand(legal) {
    const news=arrivals(S.hand[0]), h=S.hand[0].slice();
     
    if (page && S.penalty && S.hand[0].length && lastPlayer===0)
      for (const c of h.slice(-S.penalty)) news.add(c);
    fresh=[...news];
    h.sort((a,b)=>a===52?1:b===52?-1:rankOrder?a%13-b%13 || a-b:a-b);
    return '<div class="jp-scroll"><div class="jp-fan" id="hand">'+h.map(c=>{
      const active=mine() && legal[0]?.type!=='draw';
      const possible=!page || legal.some(m=>m.c===c);
      return '<button class="jp-plain'+(news.has(c)?' drawn':'')+(active && !possible?' jp-off':'')+'" data-id="'+c+
        '" aria-pressed="'+picked.includes(c)+'" aria-label="'+esc(label(c))+'" '+(active?'':'disabled')+'>'+
        face(c,(news.has(c)?'drawn ':'')+(picked.includes(c)?'sel':''))+'</button>';
    }).join('')+'</div></div>';
  }
  function selected(legal) {
    return legal.find(m=>m.cards && m.cards.length===picked.length && m.cards.every(c=>picked.includes(c)));
  }
  function pageChoices(legal) {
    const choices=legal.filter(m=>m.c===picked[0]);
    const needsSuit=choices[0]?.suit>=0 && (S.hand[0].length>1 || choices.some(m=>!m.call && R.required(S)));
    return needsSuit ? choices.filter(m=>m.suit===suit) : choices;
  }
  function controls(legal) {
    const btn=(act,word,on=true,primary=false)=>'<button id="jp-act-'+act+'" data-act="'+act+'"'+(on?'':' disabled')+
      (primary?' class="jp-primary"':'')+'>'+word+'</button>';
    if (!mine()) return [S.result?'':say(T.turnOf,names[S.turn]),''];
    if (page && legal[0]?.type==='draw' && !S.stock.length && !S.pile.length && !S.collect)
      return [T.blocked,btn('draw',T.draw,true,true)];
    if (legal[0]?.type==='draw') return [page?(S.hand[0].length===1 && S.hand[0][0]===52?T.noJoker:T.mustDraw):T.drawStock,btn('draw',T.drawCard,true,true)];
    if (page) {
      const need=R.required(S), ready=pageChoices(legal).length>0;
      if (picked.length && !ready) return [T.pickSuit,view.symbols.map((sign,i)=>
        '<button data-suit="'+i+'" aria-label="'+esc(view.suit(i))+'">'+sign+'</button>').join('')+btn('clear',T.cancel)];
      const cue=S.suit<0 ? (S.trick.length?T.secondLead:T.lead) : legal.every(m=>m.c===52) ? T.mustJoker : say(T.follow,view.suit(S.suit));
      if (need && !S.o.auto) return [ready ? (need==='page'?T.pageHint:T.stopHint) : cue,
        btn('declare',T[need],ready,true)+btn('silent',T.silent,ready)];
      return [need && ready?T.automatic:cue,btn('play',T.play,ready,true)];
    }
    if (['pon','chi'].includes(S.phase)) {
      const word=picked.length && !selected(legal) ? T.choose : say(S.phase==='pon'?T.askPon:T.askChi,label(S.pile.at(-1)));
      const cue=!picked.length && legal.length>2 ? word+'。'+T.choose : word;
      return [cue,btn(S.phase,T[S.phase],!!selected(legal)||legal.length===2 && !picked.length,true)+btn('pass',T.pass)];
    }
    const meld=selected(legal), add=legal.some(m=>m.type==='add' && m.c===picked[0]) && picked.length===1;
    const tip=picked.length===S.hand[0].length && picked.length>1 ? T.keepOne :
      add ? T.targetGroup : picked.length>1 && !meld ? T.cannot : S.hand[0].length===1 ? T.throw : T.play;
    return [tip,btn('meld',T.meld,!!meld,!!meld)+btn('discard',T.discard,picked.length===1,!meld && !add)+
      (picked.length?btn('clear',T.clear):btn('sort',rankOrder?T.bySuit:T.byRank))];
  }
  function render() {
    seats.resize(S.o.players);
    const legal=moves(), [now,buttons]=controls(legal);
    if (!suggestion) tip=now;  
    const x=board.querySelector('.jp-scroll')?.scrollLeft || 0, g=board.querySelector('.jp-groups')?.scrollLeft || 0;
    const named=page && (suit>=0 || S.trick[0]?.[1]===52 && S.suit>=0) ? say(T.chosen,view.suit(suit>=0?suit:S.suit)) : '';
    const status=[slip || notice,named].filter(Boolean).join(' · ') ||
      (S.o.rounds>1?say(T.round,S.round)+' · '+say(T.point,S.totals[0]):'');  
    board.dataset.turn=S.result?'end':mine()?'me':'cpu';
    board.innerHTML='<div class="jp-seats">'+S.hand.map((h,p)=>p?opponent(h,p):'').join('')+'</div>'+
      centre(legal)+(S.result?'':'<div class="jp-info" role="status"><div class="jp-note">'+esc(status)+'</div><div>'+esc(tip)+'</div></div>'+
      '<div class="jp-actions">'+buttons+'</div>')+hand(legal);
    for (const f of board.querySelectorAll('.card.up:not(.joker) .face')) {
      const r=+f.style.getPropertyValue('--r'), s=+f.style.getPropertyValue('--s');
      view.face(f.parentNode,['A',2,3,4,5,6,7,8,9,10,'J','Q','K'][r],view.symbols[s]);
    }
    layout();
    const scroll=board.querySelector('.jp-scroll');
    scroll.scrollLeft=x;
    showCard();
    const groups=board.querySelector('.jp-groups');
    if (groups) {
      groups.scrollLeft=g;
      const target=groups.querySelector('.jp-target') || (moved && groups.lastElementChild);
      if (target) {
        const a=target.getBoundingClientRect(), b=groups.getBoundingClientRect();
        if (a.right>b.right || a.left<b.left) groups.scrollLeft+=a.left-b.left-6;
      }
    }
    if (page) Computer.review(last?()=>CardReview.last(last.trick,last.winner,names.map(esc),mini):null);
    Computer.free(mine() || !!S.result,mine());
    $('hint').disabled=!mine();
    if (suggestion) mark();
  }
   
   
  function showCard() {
    const row=board.querySelector('.jp-scroll');
    if (row.scrollWidth<=row.clientWidth) return;
    const target=row.querySelector('[aria-pressed="true"] .card') || row.querySelector('button.drawn .card');
    if (!target) return;
    const card=target.getBoundingClientRect(), box=row.getBoundingClientRect();
    if (card.right>box.right-6) row.scrollLeft+=card.right-box.right+6;
    else if (card.left<box.left+6) row.scrollLeft+=card.left-box.left-6;
  }
  function layout() {
    const flat=Soli.sideways(), w=board.clientWidth;
    const reserved=flat ? 0 : Math.max(0,$('scoreline').offsetHeight-24);
    const available=Soli.height()-board.getBoundingClientRect().top-scrollY-(flat?55:30)-reserved;
    const h=Math.min(820,Math.max(flat?265:385,available));
     
    const busy=!flat && !page && S.groups.length;
    const capacity=busy ? Math.max(42,(h-(S.result?215:206))/4.41) : h*(flat?.196:.176);
    const cw=Math.floor(Math.min(121,w/(page?4.8:5.3),capacity));
    const ratio=view.pack.ratio, ch=Math.round(cw*ratio);
    const set=(el,k,v)=>el.style.setProperty('--'+k,v+'px');
    set(board,'cw',cw); set(board,'ch',ch);
    const roomForCards=flat || S.result ? h : h-ch-board.querySelector('.jp-seats').offsetHeight-
      board.querySelector('.jp-info').offsetHeight-board.querySelector('.jp-actions').offsetHeight-76;
    const small=Math.floor(Math.min(cw*(page?1:.86),w/(page?6.2:4.7),Math.max(39,roomForCards/ratio)));
    set(board,'middle',small);
    set(board,'room',S.result?Math.max(h-105,flat?185:271):h);
    view.layout(cw,cw<84);
    const fit=(fan,width,space,min)=>{
      const cards=[...fan.querySelectorAll('.card')];
      const step=Math.max(min,Math.min(width+5,Math.floor((space-width)/Math.max(1,cards.length-1))));
      set(fan,'step',step);
      Soli.faces(cards.map((el,i)=>[el,i*step,0]),width,width*ratio);
    };
    fit($('hand'),cw,$('hand').parentNode.clientWidth-14,Math.min(cw,32));
    const groups=board.querySelector('.jp-groups');
    if (groups) {
       
      const all=[...groups.children].map(g=>[g.querySelector('.jp-fan'),g.querySelector('bdi').offsetWidth]);
      const more=all.reduce((n,[fan])=>n+fan.children.length-1,0), room=groups.clientWidth-14-10*(all.length-1);
      let size=Math.floor(Math.min(72,cw*.72)), least=16;
      const used=()=>all.reduce((n,[fan,name])=>n+Math.max(name,size+least*(fan.children.length-1)),0);
      while (size>34 && used()>room) size--;
      while (least>12 && used()>room) least--;
      const step=least+Math.max(0,Math.floor((room-used())/Math.max(1,more)));
      for (const [fan] of all) {
        set(fan,'cw',size); set(fan,'ch',Math.round(size*ratio));
        fit(fan,size,Math.min(size+step*(fan.children.length-1),size*2.35),least);
      }
    }
    for (const f of board.querySelectorAll('.jp-centre .card.up')) Soli.faces([[f,0,0]],small,small*ratio);
    for (const fan of board.querySelectorAll('.jp-backs')) {
      const width=fan.parentNode.clientWidth, count=fan.children.length;
      set(fan,'spread',Math.min(11,Math.max(1,(width-44)/Math.max(1,count-1))));
    }
  }
  function mark() {
    const m=suggestion, ids=m.cards || (m.c==null?[]:[m.c]);
    const act=m.type==='play' && m.call && !S.o.auto?'declare':m.type;
    const targets=ids.map(c=>'[data-id="'+c+'"]');
    targets.push(m.type==='add'?'[data-group="'+m.i+'"]':'.jp-actions [data-act="'+act+'"]');
    if (m.suit>=0) targets.push('[data-suit="'+m.suit+'"]');
    for (const sel of targets) {
      const el=board.querySelector(sel);
      if (el) { el.classList.add('jp-hint'); Soli.hintFocus(el); }
    }
  }
  $('hint').onclick=()=>{
    if (!mine()) return;
    const m=choose(3);
    suggestion=m; picked=m.cards?.slice() || (m.c==null?[]:[m.c]); suit=-1;
    render();
    Soli.show(true);  
  };
  board.onclick=e=>{
    const b=e.target.closest('button');
    if (!b || !mine() || b.disabled) return;
    const legal=moves(), d=b.dataset;
    const focus=document.activeElement===b && e.detail===0;
    slip=''; suggestion=null;
    if (d.id!=null) {
      const c=+d.id;
      if (page && !legal.some(m=>m.c===c)) slip=legal[0].c===52?T.mustJoker:T.wrongSuit;
      else {
        suit=-1;
        picked=picked.includes(c)?picked.filter(x=>x!==c):page?[c]:[...picked,c];
      }
    } else if (d.group!=null) {
      const m=enabled(legal,+d.group);
      if (m) return act(m);
      slip=T.cannotAdd;
    } else if (d.suit!=null) suit=+d.suit;
    else if (d.act==='clear') resetPick();
    else if (d.act==='sort') rankOrder=!rankOrder;
    else if (d.act==='draw' || d.act==='pass') return act(legal.find(m=>m.type===d.act));
    else if (page) return act(pageChoices(legal).find(m=>d.act==='silent'?!m.call:m.call===R.required(S)));
    else if (d.act==='discard') return act(legal.find(m=>m.type==='discard' && m.c===picked[0]));
    else return act(selected(legal) || (legal.length===2 && !picked.length ? legal[0] : null));
    save(); render();
    if (focus && d.id!=null) board.querySelector('[data-id="'+d.id+'"]')?.focus({preventScroll:true});
  };
  function finish() {
    const {winner:p,over,leaders,limit,points,close,factor}=S.result;
    const series=S.o.rounds>1, final=series && over;
    const win=final?leaders.length===1 && leaders[0]===0:p===0;
    const tie=final?leaders.length!==1:p<0;
    const c=page?(S.collect || S.trick).at(-1)?.[1]:S.pile.at(-1);
    const reason=p<0?(limit?T.limit:T.blocked):say(close?T.closed:T.out,names[p])+' · '+say(T.last,label(c));
    $('endh').textContent=final?(tie?T.tie:say(T.champion,names[leaders[0]])):p<0?T.draw:say(T.winner,names[p]);
    const showScore=series || !page;
    const multipliers=S.hand.map(h=>page || S.o.fixed || p<0 ? 1 : 2**h.filter(c=>c%13===6).length);
    const doubled=multipliers.some(n=>n>1);
    const score='<table class="jp-result"><caption>'+say(T.result,S.round)+'</caption><thead><tr><th>'+T.name+'</th>'+
      (doubled?'<th>'+T.sevens+'</th>':'')+'<th>'+
      (page?T.score:T.penalty)+'</th>'+(series?'<th>'+T.total+'</th>':'')+'</tr></thead><tbody>'+
      names.map((name,i)=>'<tr><th>'+esc(name)+'</th>'+
        (doubled?'<td>'+say(T.factor,multipliers[i])+'</td>':'')+'<td>'+say(T.point,points[i])+'</td>'+
        (series?'<td>'+say(T.point,S.totals[i])+'</td>':'')+'</tr>').join('')+'</tbody></table>';
    $('endb').innerHTML=(showScore?score:'')+(factor===2?'<p>'+T.double+'</p>':'')+
      CardReview.rows(S.hand,names.map(esc),mini);
    $('endgo').textContent=over?T.again:T.next;
    $('endgo').onclick=()=>day?location.assign(location.pathname):start(!over);
    CardReview.show(T,reason,win,'',!over,true,tie);
  }
  $('new').onclick=()=>CardReview.confirmNew(T,started() && !S.result?.over,()=>day?location.assign(location.pathname):start());
  $('rules').onclick=()=>{
    rules.innerHTML='<h2>'+T.rules+'</h2>'+cfg.options.map(o=>{
      const attrs=' data-o="'+o.id+'"'+(day?' disabled':'');
      const text='<span>'+o.label+'<small>'+o.note+'</small></span>';
      const field=o.values?text+'<select'+attrs+'>'+o.values.map((n,i)=>'<option value="'+n+'"'+
        (options[o.id]===n?' selected':'')+'>'+o.names[i]+'</option>').join('')+'</select>':
        '<input type="checkbox"'+attrs+(options[o.id]?' checked':'')+'>'+text;
      return '<label class="opt">'+field+'</label>';
    }).join('')+'<p class="note">'+T.rulesNote+'</p><button class="done">'+T.done+'</button>';
    rules.showModal();
  };
  rules.onchange=e=>{
    const b=e.target;
    if (day || !b.dataset.o) return;
    options[b.dataset.o]=b.type==='checkbox'?b.checked:+b.value;
    write(key+'-rules',options);
  };
  rules.onclick=e=>{ if (e.target===rules || e.target.closest('.done')) rules.close(); };
  const look={table:'green',back:'red',cards:'classic',...read('solicards-look')};
  const paint=()=>{
    for (const k in look) document.documentElement.dataset[k]=look[k];
    view.dress();
  };
  style.innerHTML=Object.entries({table:['green','blue','wine','night'],back:['red','blue','green','black'],cards:['classic','holdem','four','big','old']})
    .map(([k,a])=>'<div data-row="'+k+'">'+a.map(v=>'<button class="sw sw-'+k+'" data-k="'+k+'" data-v="'+v+
      '" aria-label="'+esc(T.styles[k]+' · '+T.styles[v])+'"></button>').join('')+'</div>').join('');
  style.onclick=e=>{
    const b=e.target.closest('[data-k]');
    if (!b) { if (e.target===style) style.close(); return; }
    look[b.dataset.k]=b.dataset.v;
    write('solicards-look',look); paint(); layout();
  };
  $('style').onclick=()=>style.showModal();
  $('scoreline').hidden=true;
  paint(); view.palette(()=>{paint();render();});
  const saved=read(slot);
  opt.value=String(day?2:read(key+'-opt') || saved?.level || 2);
  opt.disabled=!!day;
  opt.onchange=()=>{write(key+'-opt',+opt.value);save();};
  Computer.undo(()=>({S,last,lastPlayer,notice,fresh}),was=>{
    EndShow.reset(); $('end').hidden=true; board.inert=false; board.closest('.desk').inert=false;
    ({S,last,lastPlayer,notice}=was); resetPick();
     
    arrivals([]); arrivals(S.hand[0].filter(c=>!was.fresh.includes(c)));
    advance();
  });
  if (saved?.S?.g===cfg.game && saved.day===day) {
    ({S,picked,suit,last,notice,rankOrder,lastPlayer=-1}=saved); advance();
  } else start();
  if ($('day')) {
    $('day').setAttribute('aria-pressed',String(!!day));
    $('day').onclick=()=>location.assign(location.pathname+(day===Soli.dealDate()?'':'?daily'));
    Soli.challenge(T,null,()=>({started:started(),resume:day && read(key)?()=>location.assign(location.pathname):null}))(day);
  }
  const resize=()=>{layout();showCard();};
  addEventListener('resize',resize);
  document.fonts.ready.then(resize);
  if (!location.hash && (Soli.sideways() || innerWidth<=760)) requestAnimationFrame(()=>Soli.show(true));
})();
