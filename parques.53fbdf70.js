 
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
 
 
var Ludo=(()=>{
  const cross={q:10,start:1,lane:40,end:43,slots:true,exposed:true,fixed:true};
  const race={q:13,start:2,lane:51,end:56,exposed:true};
  const games={
    pt:{q:13,start:2,lane:51,end:56,one:true,bounce:true,towers:true},
    tr:{q:13,start:2,lane:51,end:56},
    en:{q:13,start:2,lane:51,end:56,blocks:true},
    de:{q:10,start:1,lane:40,end:43,slots:true,german:true},
    pl:{q:10,start:1,lane:40,end:43,slots:true},
    es:{q:17,start:5,lane:64,end:71,parchis:true},
    bg:{...race,stars:true,protectedPairs:true,third:true},
    nl:{...cross,bounce:true},
    sv:{...cross,fixed:false,slots:false,end:44,one:true,doubleExit:true,bounce:true},
    da:{...race,globes:true,three:true,bounce:true},
    no:{...race,globes:true,three:true,wall:true},
    hi:{...race,stars:true,third:true,reward:true},
    cs:{...cross,fixed:false,three:true},
    ro:{...race,twoRolls:true},
    lv:{...cross,one:true,repeatOne:true,wall:true,bounce:true},
    ru:{...cross,reverse:true,noRepeat:true},
    uk:{...cross,three:true,exitOne:true},
    el:{...cross,wall:true},
    he:{...cross,bounce:true,emptyExit:true,low:true}
  };
  const game=lang=>({sr:'cs',sk:'cs',fi:'sv',it:'de',sl:'de',hr:'de','pt-PT':'pt',hu:'pl',vi:'pt',fr:'tr',id:'tr',ar:'tr',bn:'tr',ms:'tr',fil:'tr',fa:'tr',ur:'en',ne:'en',te:'en',sw:'en',ta:'en',mr:'en',ml:'en',kn:'en',gu:'en',pa:'en'})[lang]||lang;
  const compatible=(current,saved)=>current===saved || current==='en' && saved==='tr' || current==='de' && saved==='pl';
  const seatOrder=(game,n)=>n===2?[0,2]:(games[game].reverse?[0,3,2,1]:[0,1,2,3]).slice(0,n);
  function start({game='pt',players=4,second=false,forced=false}={},die=()=>1+Math.floor(Math.random()*6)) {
    if(!games[game]) throw Error('Unknown Ludo board '+game);
    const b=Array(players*4).fill(-1), seats=seatOrder(game,players);
    if(games[game].german) for(let i=0;i<b.length;i+=4) b[i]=0;
    let pool=seats.map((_,p)=>p);
    while(pool.length>1) {
      const rolls=pool.map(()=>die()), top=games[game].low?Math.min(...rolls):Math.max(...rolls);
      pool=pool.filter((_,i)=>rolls[i]===top);
    }
    return {game,...games[game],players,second,forced,b,seats,p:pool[0],rank:[],six:0,tries:0,d:0,bonus:0,last:-1,over:false};
  }
  const owner=i=>i>>2;
  const square=(s,p,d)=>d<s.lane ? (s.q*s.seats[p]+s.start+d)%(4*s.q) : 100+10*p+d-s.lane;
  const star=(s,x)=>x<100 && (s.globes ? x%13===0 || x%13===7 : s.stars && x%13===10);
  const safe=(s,x)=>x>=100 || (s.stars || s.globes) && (x%13===2 || x%13===10) ||
    !s.exposed && !s.german && !s.blocks && x%s.q===s.start || s.parchis && (x%17===0 || x%17===12);
  const penalty=s=>(s.parchis || s.blocks || s.third) && s.six===3;
  const home=(s,d)=>d>=(s.slots?s.lane:s.end);
  const note=(s,m)=>m?.to<0 && s.globes?'back':m?.take.length?'hit':m && home(s,m.to)?'finish':'';
   
  const code=(list,m)=>list.filter(x=>x.i===m.i).length>1?[m.i,m.take[0]]:m.i;
  function count(s,p) {
    let n=0;
    for(let i=p*4;i<p*4+4;i++) if(home(s,s.b[i])) n++;
    return n;
  }
  function roll(s,die=()=>1+Math.floor(Math.random()*6)) {
    if(s.over || s.d || s.bonus) return;
    s.d=die();
    if(s.d===6) s.six++;
    s.penalty=-1;
    if(s.parchis && s.six===3 && s.last>=0 && s.b[s.last]<s.lane) {
      s.penalty=s.last; s.b[s.last]=-1;
    }
  }
   
  function waiting(s,pawns) {
    if(s.exposed && !s.three) return false;
    if(s.globes) return pawns.includes(-1) && pawns.every(a=>a<0 || a===s.end);
    if(!s.slots || !pawns.includes(-1) || pawns.some(a=>a>=0 && a<s.lane)) return false;
    return s.fixed || !(s.german || s.three) || pawns.every(a=>a<0 || a===s.end || pawns.includes(a+1));
  }
  function legal(s) {
    const {b,p,parchis,bonus,d}=s;
    if(s.over || !d || penalty(s)) return [];
    const at=[], moves=[], yard=[], begin=p*4, stop=begin+4;
    for(let i=0;i<b.length;i++) {
      if(b[i]<0) { if(i>=begin && i<stop) yard.push(i); continue; }
      if(b[i]===s.end && !s.slots) continue;
      const x=square(s,owner(i),b[i]);
      (at[x]?? (at[x] =[])).push(i);
    }
    const step=bonus || (parchis && d===6 && !yard.length ? 7 : d);
    const barrier=x=>x<68 && x%17===5 && at[x]?.length===2 && at[x].every(i=>b[i]===0);
    const stuck=waiting(s,b.slice(begin,stop));
    for(let i=begin;i<stop;i++) {
      const a=b[i];
      if(a<0) {
        if(bonus || (parchis ? d!==5 : s.exitOne ? d!==1 : d!==6 && !(s.one && d===1))) continue;
      } else if(stuck || a===s.end || s.fixed && a>=s.lane) continue;
      let to=a<0?0:a+step;
      if(s.doubleExit && a>=0) {
        const ahead=t=>t>a && t<=to && t<s.end;
        const behind=t=>to>s.end && t<a && t>=2*s.end-to;
        if(b.slice(begin,stop).some(t=>ahead(t) || behind(t))) continue;
      }
      if(s.globes && star(s,square(s,p,to))) {
         
        to=to===50?s.end:to+(to%13===5?6:7);
      }
      if(to>s.end && s.bounce) to=2*s.end-to;
      if(to>s.end) continue;
      if(s.wall) {
        let blocked=false;
        for(let k=a+1;k<=to && k<s.lane;k++) {
          const stack=at[square(s,p,k)];
          if(stack?.length>=2 && owner(stack[0])!==p && !(s.globes && k===0)) { blocked=true; break; }
        }
        if(blocked) continue;
      }
      const x=square(s,p,to), group=at[x]||[], friends=group.filter(j=>owner(j)===p), enemies=group.filter(j=>owner(j)!==p);
      const add=(take=[],pair=-1,open=false)=>moves.push({i,to,take,pair,open});
      if(to===s.end && !s.slots && !parchis) { add([],-1,!!s.towers && at[square(s,p,a)].length===2); continue; }
      if(parchis) {
        if(a<0) {
          if(yard.length===4) add(enemies,yard.find(j=>j!==i));
          else if(group.length<2) add();
          else for(const j of enemies) add([j]);
          continue;
        }
        let blocked=false;
        for(let k=a+1;k<=to && k<s.lane;k++) if(barrier(square(s,p,k))) { blocked=true; break; }
        if(!blocked && group.length<2) add(safe(s,x)?[]:enemies,-1,a===0 && barrier(square(s,p,0)));
      } else if(s.stars) {
        if(safe(s,x)) add();
        else if(s.protectedPairs) add(enemies.filter(j=>!enemies.some(k=>k!==j && owner(k)===owner(j))));
        else add(enemies);
      } else if(s.globes) {
        const protectedHere=x%13===10 || x%13===2 && enemies.some(j=>b[j]===0);
        if(to!==0 && (enemies.length>=2 || enemies.length && protectedHere)) moves.push({i,to:-1,take:[],pair:-1,open:false});
        else add(enemies);
      } else if(s.wall && to<s.lane) {
        add(enemies);
      } else if(s.doubleExit && a<0 && d===6) {
        if(!friends.length && yard.length>=2) add(enemies,yard.find(j=>j!==i));
      } else if(s.emptyExit && a<0 && group.length) {
        continue;
      } else if(s.blocks) {
        if(enemies.length>=2) moves.push({i,to:-1,take:[],pair:-1,open:false});
        else if(friends.length<2) add(enemies);
      } else if(s.towers) {
        const mate=at[square(s,p,a)]?.find(j=>j!==i && owner(j)===p);
        if(enemies.length===2 && mate!=null && !safe(s,x)) add(enemies,mate,true);
        else if(group.length<2 && (!enemies.length || !safe(s,x))) add(enemies,-1,mate!=null);
      } else if(!friends.length || s.doubleExit && to===a) add(safe(s,x)?[]:enemies);  
    }
    if(s.german && yard.length) {
      if(d===6 && moves.some(m=>b[m.i]<0)) return moves.filter(m=>b[m.i]<0);
      if(moves.some(m=>b[m.i]===0)) return moves.filter(m=>b[m.i]===0);
    }
    if(parchis && !bonus) {
      if(d===5 && (yard.length===4 || s.forced) && moves.some(m=>b[m.i]<0)) return moves.filter(m=>b[m.i]<0);
      if(d===6 && moves.some(m=>m.open)) return moves.filter(m=>m.open);
    }
    return s.towers && moves.some(m=>m.open) ? moves.filter(m=>m.open) : moves;
  }
  function move(s,m) {
    const {b,p,d,bonus}=s;
    s.bonus=0;
    if(!bonus) s.last=m?.i??-1;
    if(m) {
      const out=b[m.i]<0;
      for(const j of m.take) b[j]=-1;
      b[m.i]=m.to;
      if(m.pair>=0) b[m.pair]=m.to;
      if(count(s,p)===4) {
        s.rank.push(p);
        if(!s.second || s.rank.length===2 || s.players===2) {
          if(s.players===2 && s.second) s.rank.push(1-p);
          s.over=true; return;
        }
      } else if(s.parchis && !out) {
        s.bonus=m.take.length?20:m.to===s.end?10:0;
        if(s.bonus) return;
      }
    }
    s.d=0;
    if(!s.rank.includes(p)) {
      if(d===6 && !s.noRepeat && (!s.exitOne || m) && !penalty(s) && !(s.twoRolls && s.six===2)) { s.tries=0; return; }
      if(d===1 && s.repeatOne || s.reward && m && (m.take.length || m.to===s.end)) { s.six=s.tries=0; return; }
      if(!m && waiting(s,b.slice(4*p,4*p+4)) && ++s.tries<3) return;
    }
    s.six=s.tries=0; s.last=-1;
    do s.p=(s.p+1)%s.players; while(s.rank.includes(s.p));
  }
   
  function gain(s,m) {
    const a=s.b[m.i];
    if(m.to<0) return -a-10;
    let score=a<0?(s.one?4:14)*(1+(m.pair>=0)):m.to-a;
    for(const j of m.take) score+=s.b[j]+10;
    if(m.to===s.end || s.slots && m.to>=s.lane && a<s.lane) score+=6;
    if(s.parchis && a>=0) score+=m.take.length?20:m.to===s.end?10:0;
    return score;
  }
  function reply(s,p,d) {
    const t={...s,p,d,six:d===6?(p===s.actor?s.six:0)+1:0};
    let best=0;
    for(const m of legal(t)) {
      let v=p===s.actor?gain(t,m):0;
      if(p!==s.actor) for(const j of m.take) if(owner(j)===s.actor) v+=s.b[j]+12+(s.parchis?20:0);
      best=Math.max(best,v);
    }
    return best;
  }
  function value(s,m,risk) {
    const {game,players,second,forced,seats,p,six,tries,d,bonus,last}=s;
    const t={game,...games[game],players,second,forced,seats,p,six,tries,d,bonus,last,b:s.b.slice(),rank:s.rank.slice(),actor:p};
    move(t,m);
    if(t.rank.includes(s.p)) return 1e5;
    let v=gain(s,m);
    if(t.bonus) return v+reply(t,t.p,t.d)-(t.bonus);
    if(t.p===s.p) for(let d=1;d<=6;d++) v+=reply(t,t.p,d)/6;
    for(let p=0;p<s.players;p++) if(p!==s.p && !s.rank.includes(p))
      for(let d=1;d<=6;d++) v-=risk*reply(t,p,d)/6;
    return v;
  }
   
   
  function choose(s,level,rand=Math.random,risk=1) {
    const moves=legal(s);
    if(moves.length<2) return moves[0];
    level=Levels.gear('ludo-'+s.game,level,rand);
    if(level===1) {
      const last=count(s,s.p)===3 && moves.find(m=>home(s,m.to) && !home(s,s.b[m.i]));
      if(last) return last;
      const hits=moves.filter(m=>m.take.length);
      const notice=s.game==='cs' || s.game==='uk' ? .15 : .6;
      const any=hits.length && rand()<notice ? hits : moves;
      return any[Math.floor(rand()*any.length)];
    }
    let best=-Infinity, pick;
    const seen=new Set();
    for(const m of moves) {
      const a=s.b[m.i], key=a+':'+m.take;
      if(seen.has(key)) continue;
      seen.add(key);
      const v=m.to<0 ? -100-a : level===2 ? (m.take.length?100:0)+(a<0?5:0) : value(s,m,risk);
      if(v>best) { best=v; pick=m; }
    }
    return pick;
  }
  return {games,game,compatible,seatOrder,start,square,safe,star,penalty,count,note,code,roll,legal,move,choose};
})();
if(typeof module!=='undefined') module.exports=Ludo;
 
 
if(typeof Ludo==='undefined') var Ludo=require('./ludo-rules.js');
if(typeof Levels==='undefined') var Levels=require('./levels.js');
var Parques=(()=>{
  const {square,count}=Ludo;
  const marked=x=>x>=100?x%10===0:[0,5,12].includes(x%17);
  const safe=x=>x>=100 || [0,5,12].includes(x%17);
  const toss=()=>1+Math.floor(Math.random()*6);
  function start({players=4,all=false}={},die=toss) {
    const seats=players===2?[0,2]:[0,1,2,3].slice(0,players);
    let pool=seats.map((_,p)=>p);
    const draw=[];
    while(pool.length>1) {
      const row=pool.map(p=>[p,die()]);
      draw.push(row);
      const high=Math.max(...row.map(a=>a[1]));
      pool=row.filter(a=>a[1]===high).map(a=>a[0]);
    }
    return {players,seats,all,draw,p:pool[0],q:17,start:5,lane:64,end:71,
      b:Array(4*players).fill(-1),face:[],dice:[],pairs:0,tries:0,last:-1,
      blocked:-1,miss:[],claim:[],recent:[],history:[],over:false,rolls:0};
  }
  function own(s) {
    const ids=[];
    for(let i=s.p*4;i<s.p*4+4;i++) if(s.b[i]<s.end) ids.push(i);
    return ids;
  }
  const oneDie=s=>!s.all && count(s,s.p)===3 && own(s).some(i=>s.b[i]>=s.end-6);
  const waiting=s=>own(s).every(i=>s.b[i]<0);
  function enemies(s,x,release=false) {
    const take=[];
    if(!release && safe(x)) return take;
    for(let i=0;i<s.b.length;i++) if((i>>2)!==s.p && s.b[i]>=0 && square(s,i>>2,s.b[i])===x) {
      take.push(i);
      if(!release && s.all) break;
    }
    return take;
  }
   
   
  function legal(s) {
    if(s.over) return [];
    if(!s.dice.length && !s.prize) return s.claim.map(i=>({i,n:-1,to:-1,take:[]}));
    const ids=own(s).filter(i=>s.b[i]>=0 && s.blocked!==i);
    if(s.prize) return ids.filter(i=>s.all || i===s.last)
      .map(i=>({i,n:0,to:s.end,take:[]}));
    const moves=[], sum=s.dice[0]+s.dice[1];
    let steps=s.dice;
    if(s.dice.length===2) {
      if(count(s,s.p)===3 && (!s.all || s.b[ids[0]]+sum<=s.end)) steps=[sum];
      else if(steps[0]===steps[1]) steps=[steps[0]];
    }
    for(const n of steps) for(const i of ids) {
      const to=s.b[i]+n;
      if(to>s.end) continue;
      const take=enemies(s,square(s,s.p,to));
      moves.push({i,n,to,take});
    }
    return moves;
  }
  const code=m=>[m.i,m.n];
  const entry=s=>s.history.at(-1);
  function finishRoll(s) {
    s.dice=[]; s.blocked=-1; s.prize=false;
    if(count(s,s.p)===4) { s.over=true; return; }
    if(s.pairs===3) {
      s.pairs=0; s.pair=false;
       
       
      s.prize=s.all || s.b[s.last]>=0 && s.b[s.last]<s.end;
      if(s.prize) return;
    }
    if(s.tries>0 && s.tries<3) return;
    s.claim=s.miss.filter(i=>s.b[i]>=0 && s.b[i]<s.end);
    s.miss=[];
    if(s.pair) {
      if(!s.claim.length) return;
      s.resume=s.p;
    } else {
      s.last=-1; s.pairs=s.tries=0;
    }
    s.p=(s.p+1)%s.players;
  }
  function roll(s,die=toss) {
    if(s.over || s.dice.length || s.prize || s.resume!=null) return false;
    s.claim=[];
    const ids=own(s), jail=ids.filter(i=>s.b[i]<0);
    const face=oneDie(s)?[die()]:[die(),die()];
    s.face=face; s.dice=face.slice(); s.rolls++;
    s.pair=face[0]===face[1];
    s.recent=[];
    const log={p:s.p,face,steps:[]};
    s.history.push(log);
    if(s.history.length>12) s.history.shift();
    s.did={by:s.p,dice:face};
    if(s.pair) {
      s.tries=0;
      if(!jail.length || s.all) s.pairs++; else s.pairs=0;
      if(jail.length) {
        const out=jail.slice(0,s.all || [1,6].includes(face[0])?4:2);
        const take=enemies(s,square(s,s.p,0),true);
        for(const i of take) s.b[i]=-1;
        for(const i of out) s.b[i]=0;
        log.out=s.recent=out; log.take=take;
        s.dice=!s.all && jail.length===1?[face[1]]:[];
        if(ids.length>1 && s.dice.length) s.blocked=out[0];
      }
    } else if(jail.length===ids.length) log.miss=++s.tries;
    if(!legal(s).length) { log.pass=!log.out; finishRoll(s); }
    return true;
  }
   
   
  function captures(s,moves) {
    const ids=new Set();
    for(const m of moves) {
      if(m.take.length) ids.add(m.i);
      else if(s.dice.length===2 && m.n<s.dice[0]+s.dice[1]) {
        const to=s.b[m.i]+s.dice[0]+s.dice[1];
        if(to<s.lane && enemies(s,square(s,s.p,to)).length) ids.add(m.i);
      }
    }
    return [...ids];
  }
  function move(s,pick) {
    if(!Array.isArray(pick) || pick.length!==2) return false;
     
    if(s.resume!=null && pick[0]===-1 && pick[1]===-2) {
      s.p=s.resume; delete s.resume; s.claim=[];
      return true;
    }
    const moves=legal(s), m=moves.find(a=>a.i===pick[0] && a.n===pick[1]);
    if(!m) return false;
    const {i,n,to,take}=m, log=entry(s);
    if(n===-1) {
      s.b[i]=-1; log.blown=i; s.claim=[]; s.recent=[];
      if(s.resume!=null) { s.p=s.resume; delete s.resume; }
      return true;
    }
    const before=captures(s,moves);
    log.steps.push({i,n,from:s.b[i],to,take,options:moves.map(code)});
    s.b[i]=to; s.last=i; s.recent=[i];
    for(const j of take) s.b[j]=-1;
    if(take.length) s.blocked=i;
    if(!n || !s.dice.includes(n)) s.dice=[];
    else s.dice.splice(s.dice.indexOf(n),1);
    s.prize=false;
    const more=s.dice.length && legal(s);
     
    if(take.length) s.miss=[];
    else if(before.length) {
      s.miss=[...new Set([...s.miss,...before])];
      if(!more || !more.some(a=>a.take.length)) log.missed=s.miss;
    }
    if(!more.length) finishRoll(s);
    return true;
  }
  function choose(s,level,rand=Math.random) {
    const list=legal(s);
    if(list.length<2) return list[0];
    level=Levels.gear('parques',level,rand);
    let best=-Infinity, pick;
    for(const m of list) {
      let v=rand();
      if(m.n<1) v+=m.n<0?s.b[m.i]:s.end-s.b[m.i];
      else {
        const x=square(s,s.p,m.to);
        if(m.to===s.end) v+=40;
        if(m.take.length) v+=100+s.b[m.take[0]];
        if(level>1) {
          v+=m.to*.18;
          if(safe(x)) v+=4;
          if(level===3) {
            if(s.pairs===3 && !s.all && s.dice.length===1) v+=s.end-m.to;
             
            const risk=d=>{
              const at=square(s,s.p,d);
              if(safe(at)) return 0;
              let cost=0;
              for(let j=0;j<s.b.length;j++) if((j>>2)!==s.p && s.b[j]>=0 && s.b[j]<s.lane && !m.take.includes(j)) {
                const gap=(at-square(s,j>>2,s.b[j])+68)%68;
                if(gap && gap<=12 && s.b[j]+gap<s.lane) cost+=gap<=6?12:13-gap;
              }
              return (d+9)*Math.min(cost,30)/36;
            };
            v+=.35*(risk(s.b[m.i])-risk(m.to));
          }
        }
        if(!m.take.length && s.dice.length===2 && m.n<s.dice[0]+s.dice[1]) {
          const end=s.b[m.i]+s.dice[0]+s.dice[1];
          if(end<s.lane && enemies(s,square(s,s.p,end)).length) v+=90;
          if(level===3 && end===s.end) v+=30;
        }
      }
      if(v>best) { best=v; pick=m; }
    }
    return pick;
  }
  return {start,square,marked,safe,count,oneDie,waiting,roll,legal,code,captures,move,choose};
})();
if(typeof module!=='undefined') module.exports=Parques;
 
 
var ParquesBoard=(()=>{
  const ink='#402c21', paper='#fff6dc';
  const colors=['#b52f29','#126a50','#d99a12','#215c99'];
  const shapes=['<circle r="4.3"/>','<path d="M0 -5.7L5 3.6H-5Z"/>','<path d="M0 -5.7L5.7 0 0 5.7 -5.7 0Z"/>','<rect x="-4" y="-4" width="8" height="8"/>'];
  const text=(x,y,label,fill=ink,size=13)=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+fill+'" stroke="none" text-anchor="middle">'+label+'</text>';
  const disk=(p,n)=>'<circle r="9.4" fill="'+colors[p]+'" stroke="'+ink+'" stroke-width="1.2"/><circle r="7.5" stroke="'+paper+'" stroke-width=".7" fill="none"/>'+
    (n?text(0,4.4,n,p===2?ink:paper,12):'<g fill="'+(p===2?ink:paper)+'" stroke="none">'+shapes[p]+'</g>');
  const token=(p,n)=>'<svg viewBox="-11 -11 22 22" aria-hidden="true" font-family="sans-serif" font-weight="bold">'+disk(p,n)+'</svg>';
  function draw(seats,mini=false) {
    const pos=[], jails=[], home=[];
    let svg='<svg xmlns="http://www.w3.org/2000/svg" class="track" viewBox="-240 -240 480 480" aria-hidden="true" font-family="sans-serif" font-weight="bold"><rect x="-240" y="-240" width="480" height="480" fill="'+ink+'"/>';
    for(let k=0;k<4;k++) {
      const col=colors[k], fg=k===2?ink:paper, p=seats.indexOf(k);
      function point(x,y,a=0) {
        for(let i=0;i<k;i++) [x,y]=[y,-x];
        return {x,y,a:a-k*Math.PI/2};
      }
      svg+='<g transform="rotate('+(-90*k)+')" stroke="'+ink+'" stroke-width="1.2" fill="'+paper+'">';
      svg+='<path d="M114 240V140Q114 114 140 114H240V240Z" fill="'+col+'"/>'+
        '<rect x="123" y="123" width="108" height="108" rx="18" stroke="'+fg+'" fill="none"/>'+
        '<rect x="128" y="128" width="98" height="98" rx="14"/>';
      jails[k]=[];
      for(let j=0;j<4;j++) {
        const x=155+44*(j%2), y=155+44*(j>>1);
        jails[k].push(point(x,y));
        svg+='<g transform="translate('+x+' '+y+')"><circle r="18" fill="'+col+'" fill-opacity=".12" stroke="'+col+'"/>'+
          (mini?'<g transform="scale(1.75)">'+disk(k)+'</g>':'')+'</g>';
      }
      function rect(x,y,index,label='',fill=paper,rot=0) {
        const a=rot*Math.PI/180;
        if(index!==null) pos[index]=point(x,y,a);
        svg+='<g transform="translate('+x+' '+y+') rotate('+rot+')" data-space="'+(index??'')+'">'+
          '<rect x="-38" y="-10" width="76" height="20" fill="'+fill+'"/>'+
          (label?text(0,4.6,label,fill===col?fg:ink):'')+'</g>';
      }
      rect(0,230,17*k,'SEGURO','#ebd2a3');
      for(let j=1;j<=5;j++) {
        rect(76,250-20*j,17*k+j,j===5?'SALIDA':'',j===5?col:paper);
        rect(130+20*j,76,17*k+11+j,j===1?'SEGURO':'',j===1?'#ebd2a3':paper,-90);
      }
      const arc=(r,a)=>[140-r*Math.cos(a),140-r*Math.sin(a)].map(x=>+x.toFixed(3));
      for(let j=0;j<6;j++) {
        const a=j*Math.PI/12, b=(j+1)*Math.PI/12, id=17*k+6+j;
        pos[id]=point(...arc(64,(a+b)/2),(a+b)/2);
        svg+='<path data-space="'+id+'" d="M'+arc(26,a)+'L'+arc(102,a)+'A102 102 0 0 1 '+arc(102,b)+'L'+arc(26,b)+'A26 26 0 0 0 '+arc(26,a)+'Z"/>';
      }
      for(let j=0;j<7;j++) {
        const y=210-j*20;
        rect(0,y,p<0?null:100+p*10+j,j?'':'SEGURO',col);
        if(j) svg+='<path d="M-7 '+(y+3)+'l7 -6 7 6" stroke="'+fg+'" stroke-width="2.3" fill="none"/>';
      }
      home[k]=point(0,48);
      svg+='<path d="M0 0L-57 57A80.61 80.61 0 0 0 57 57Z" fill="'+col+'"/>'+
        '<path d="M-52 52A73.54 73.54 0 0 0 52 52" stroke="'+fg+'" fill="none"/>'+
        '<g transform="translate(0 47) scale(2.6)" stroke="none" fill="'+fg+'">'+shapes[k]+'</g></g>';
    }
    svg+='<circle r="28" fill="'+paper+'" stroke="'+ink+'" stroke-width="2"/>'+text(0,5,'Cielo',ink,16)+'</svg>';
    return {svg,pos,jails,home};
  }
  return {draw,token,mini:()=>draw([0,1,2,3],true).svg};
})();
if(typeof module!=='undefined') module.exports=ParquesBoard;
(()=>{
  const C=Parques, $=id=>document.getElementById(id), cfg=JSON.parse($('cfg').textContent), T=cfg.t;
  const board=$('board'), panel=$('rulesBox'), key='solicards-parques-'+Soli.edition;
  const read=(k,d)=>{ try { return JSON.parse(Soli.store.getItem(k))??d; } catch { return d; } };
  const write=(k,v)=>{ try { Soli.store.setItem(k,JSON.stringify(v)); } catch {} };
  const rules={players:4,all:false,...read(key+'-rules',{})}, look={table:'green',...read('solicards-look',{})};
  const fresh=()=>({...C.start(rules),opening:true});
  let s=read(key,null)||fresh(), level=read(key+'-opt',2), timer, selected, hint, layout, shown, moves=[];
  Soli.round?.(!s.opening);
  const color=p=>T.colors[s.seats[p]], token=(p,n)=>ParquesBoard.token(s.seats[p],n);
  const names=EndShow.boardSeats(T,()=>s.seats.map((k,p)=>p?color(p):T.you),()=>paint());
  const name=p=>Friends.active?color(p):names.name(p,p?color(p):T.you);
  const mine=()=>!s.over && (Friends.active?Friends.mine:s.opening || s.p===0);
  const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches;
  const number=i=>i%4+1, piece=i=>color(i>>2)+' '+number(i);
  const last=()=>s.history.at(-1);
  function setup() {
    shown=s.players;
    layout=ParquesBoard.draw(s.seats);
    board.innerHTML='<div class="race"><div class="seats"></div><div class="cross">'+layout.svg+
      '<div class="men"></div></div><div class="turn"><section id="pq-play"></section>'+
      '<details class="turn-log"><summary>Ver lanzamientos</summary><section></section></details>'+
      '<button class="pq-table" id="pq-table"></button></div></div>';
    $('pq-table').onclick=()=>$('rules').click();
    board.querySelector('details').ontoggle=e=>{ if(e.target.open) e.target.scrollIntoView({block:'nearest'}); };
  }
  function position(i,d) {
    if(d===-1) return 'cárcel';
    if(!d) return 'salida';
    if(d===s.end) return 'cielo';
    if(d>=s.lane) return 'llegada '+(d-s.lane+1);
    return 'casilla '+(C.square(s,i>>2,d)||68);
  }
  function review() {
    const log=board.querySelector('.turn-log');
    log.hidden=!!s.opening || Friends.active && !Friends.started;
    if(log.hidden) return;
    log.querySelector('section').innerHTML=s.history.slice().reverse().map(t=>{
      let line='<div><strong>'+color(t.p)+' · '+t.face.join(' y ')+'</strong>';
      if(t.out) line+='<span>Salida · '+t.out.map(number).join(', ')+'</span>';
      if(t.take?.length) line+='<span>A la cárcel · '+t.take.map(piece).join(', ')+'</span>';
      if(t.pass) line+='<span>'+(t.miss?'Sin par · '+t.miss+' de 3':'Sin movimiento')+'</span>';
      for(const a of t.steps) {
        line+='<span class="picked">Ficha '+number(a.i)+' · '+(a.n?'con '+a.n:'tercer par')+' · '+position(a.i,a.from)+' → '+position(a.i,a.to)+'</span>';
        if(a.take.length) line+='<span>A la cárcel · '+a.take.map(piece).join(', ')+'</span>';
        const others=a.options.filter(([i,n])=>i!==a.i || n!==a.n);
        if(others.length) line+='<span>También se podía mover '+others.map(([i,n])=>'la '+number(i)+(n?' con '+n:'')).join(', ')+'</span>';
      }
      if(t.missed && t.blown==null) line+='<span>Podía comer · '+t.missed.map(piece).join(', ')+'</span>';
      if(t.blown!=null) line+='<span>Ficha soplada · '+piece(t.blown)+'</span>';
      return line+'</div>';
    }).join('')+'<div><strong>Sorteo de salida</strong>'+s.draw.map(row=>'<span>'+row.map(([p,d])=>color(p)+' '+d).join(' · ')+'</span>').join('')+'</div>';
  }
  function pieces(play) {
    const men=board.querySelector('.men'), old=new Map();
    if(motion) for(const b of men.querySelectorAll('.pawn')) old.set(+b.dataset.i,b.getBoundingClientRect());
    const recent=new Map();
    for(let k=s.history.length-1;k>=0;k--) {
      const t=s.history[k], step=t.steps.at(-1);
      if(!recent.has(t.p)) recent.set(t.p,step?[step]:(t.out||[]).map(i=>({i,from:-1})));
      if(!t.p) break;
    }
    const arrivals=[...recent.values()].flat().filter(m=>s.b[m.i]>=0);
    const piles={};
    s.b.forEach((d,i)=>{
      if(d!==s.end || s.over && i===s.recent[0]) (((o$,k$,v$)=>o$[k$] ?? (o$[k$]=v$()))(piles,d<0?-1-i:C.square(s,i>>2,d),()=>([]))).push(i);
    });
    let html='';
    for(const pile of Object.values(piles)) {
      const first=pile[0], d=s.b[first], seat=s.seats[first>>2], yard=d<0;
      const at=yard?layout.jails[seat][first%4]:d===s.end?layout.home[seat]:layout.pos[C.square(s,first>>2,d)];
      const bend=!yard && d<s.lane && (d+5)%17>=6 && (d+5)%17<=11;
      const spacing=Math.min(22,76/pile.length);
      pile.forEach((i,j)=>{
        const offset=bend?-26+j*spacing:(j-(pile.length-1)/2)*spacing;
        const size=yard?37:d===s.end?32:bend?Math.min(spacing,(64-offset)*.27):spacing;
        const x=at.x+offset*Math.cos(at.a), y=at.y+offset*Math.sin(at.a);
        const active=play.some(m=>m.i===i);
        html+='<button class="pawn'+(arrivals.some(m=>m.i===i)?' recent':'')+(active?' play':'')+(hint===i?' tip':'')+
          '" data-i="'+i+'" style="left:'+(50+x/4.8)+'%;top:'+(50+y/4.8)+'%;width:'+size/4.8+
          '%" aria-label="'+piece(i)+' · '+position(i,d)+'" '+(active?'':'disabled')+'>'+token(i>>2,number(i))+'</button>';
      });
    }
    for(const {i,from} of arrivals) {
      const at=from<0?layout.jails[s.seats[i>>2]][i%4]:layout.pos[C.square(s,i>>2,from)];
      html+='<i class="departed" aria-hidden="true" style="left:'+(50+at.x/4.8)+'%;top:'+(50+at.y/4.8)+'%;width:3.4%"></i>';
    }
    men.innerHTML=html;
    for(const b of men.querySelectorAll('.pawn')) {
      const from=old.get(+b.dataset.i);
      if(!from) continue;
      const to=b.getBoundingClientRect();
      if(from.x!==to.x || from.y!==to.y) b.animate([{translate:(from.x-to.x)+'px '+(from.y-to.y)+'px'},{translate:'0 0'}],{duration:320,easing:'ease-out'});
    }
  }
  const die=d=>'<span aria-hidden="true" class="pq-die">'+[...['','5','19','159','1379','13579','134679'][d]].map(z=>
    '<i style="grid-area:'+Math.ceil(z/3)+'/'+((z-1)%3+1)+'"></i>').join('')+'</span>';
  function paint(rolling=false) {
    const can=mine(), before=!!s.opening, ready=!s.prize && !s.dice.length;
    moves=can && !before?C.legal(s):[];
    if(!moves.some(m=>m.n===selected)) selected=(moves.find(m=>m.take.length)||moves[0])?.n;
    const play=moves.filter(m=>m.n===selected);
    const draw=!before && !s.rolls && (!Friends.active || Friends.started);
    const drawValue=p=>s.draw.flat().filter(([id])=>id===p).at(-1)[1];
    board.querySelector('.seats').innerHTML=s.seats.map((k,p)=>'<span class="'+(!before && p===s.p?'active':'')+'">'+
      token(p)+name(p)+(Friends.active?Friends.badge(p):'')+' <b>'+(draw?drawValue(p):C.count(s,p)+'/4')+'</b></span>').join('');
    pieces(play); review();
    const t=last(), face=t?.face||[3,5], all=C.captures(s,moves.filter(m=>m.n>0));
    const sum=selected>0 && !s.dice.includes(selected), interrupted=s.resume!=null;
    const winner=s.draw.at(-1).reduce((a,b)=>a[1]>b[1]?a:b);
    let dice='', message='', sub='';
    if(ready) {
      const shownFace=draw?[winner[1]]:face;
      dice='<button id="roll" aria-label="'+(before?'Sortear la salida':C.oneDie(s)?'Lanzar un dado':T.roll)+'" '+(can && !interrupted?'':'disabled')+'>'+shownFace.map(die).join('')+'</button>';
    } else face.forEach((n,j)=>{
      const available=!!s.dice.length && (sum || s.dice.length===2 || (s.dice[0]===n && (!j || face[0]!==n)));
      const enable=available && !sum && moves.some(m=>m.n===n);
      dice+='<button data-die="'+n+'" aria-label="Usar el '+n+'" aria-pressed="'+(available && (selected===n || sum))+
        '" class="'+(available?'':'spent')+'" '+(enable?'':'disabled')+'>'+die(n)+'</button>';
    });
    if(before) { message='Sortear la salida'; sub='Empieza el que saque más'; }
    else if(s.over) message=color(s.p)+' llegó al cielo';
    else if(!can) {
      message=Friends.active && !Friends.started?'Esperando jugadores':'Turno de '+color(s.p);
      if(!t && (!Friends.active || Friends.started)) sub=color(winner[0])+' empieza con '+winner[1];
      else if(interrupted || s.claim.length) sub='Puede soplar a '+color(t.p);
      else if(s.prize) sub='Tercer par · al cielo';
      else if(s.dice.length) sub='Por mover · '+s.dice.join(' y ');
      else if(t?.pass) sub=color(t.p)+(t.miss?' no sacó par':' no pudo mover');
      else if(t?.out) sub=t.out.length===1?'Salió una ficha':'Salieron '+t.out.length+' fichas';
      else if(s.pair) sub='Vuelve a lanzar';
    }
    else if(interrupted) { message='¿Soplas a '+color(t.p)+'?'; sub='Le toca volver a lanzar'; }
    else if(s.prize) message=s.all?'Elige la que va al cielo':'Al cielo con la '+number(play[0].i);
    else if(ready) {
      message=s.pair?'Vuelve a lanzar':C.oneDie(s)?'Lanza un dado':'Lanza los dados';
      if(!t) sub=color(winner[0])+' empieza con '+winner[1];
      else if(s.claim.length) sub='Puedes soplar antes de lanzar';
      else if(t?.out) sub=t.out.length===1?'Salió una ficha':'Salieron '+t.out.length+' fichas';
      else if(s.pair) sub='Par '+s.pairs+' de 3';
      else if(t.blown!=null) sub='Soplada · '+piece(t.blown);
      else if(C.waiting(s)) sub='Intento '+(s.tries+1)+' de 3';
      else if(C.oneDie(s)) {
        const left=s.end-s.b.find((d,i)=>(i>>2)===s.p && d<s.end);
        sub=left===1?'Falta una casilla':'Faltan '+left+' casillas';
      }
    } else {
      message='Avanza '+selected+(selected===1?' casilla':' casillas');
      if(all.length) {
        const hit=play.find(m=>m.take.length)||moves.find(m=>m.take.length);
        sub='Debes capturar con la '+number(hit?.i??all[0])+' · '+(sum || !hit?'suma los dados':'usa el '+hit.n);
      } else if(s.dice.length===2 && !sum && face[0]!==face[1]) sub='Elige qué dado usar primero';
      else if(t.out) sub=s.blocked>=0?'Mueve otra ficha':'Mueve la que salió';
      else if(s.blocked>=0) sub='Mueve otra ficha';
      else if(s.pair) sub='Par '+s.pairs+' de 3';
    }
    let choices=play.map(m=>'<button data-move="'+m.i+'" '+(m.i===hint?'class="tip"':'')+'>'+
      (m.n===-1?'Soplar · '+piece(m.i):'Ficha '+number(m.i)+(m.take.length?' ✓':''))+'</button>').join('');
    if(can && interrupted) choices+='<button data-skip>Dejar pasar</button>';
    $('pq-play').innerHTML='<section class="pq-dice'+(rolling && motion?' rolling':'')+'">'+dice+'</section>'+
      '<section class="pq-note" role="status">'+(t?'<span class="spoken-only">'+face.join(' y ')+'. </span>':'')+message+
      '<small>'+sub+'</small></section><section class="pq-picks">'+choices+'</section>';
    $('pq-table').textContent='Reglas · '+T.tables[+s.all];
    $('pq-table').hidden=Friends.active;
    $('hint').disabled=!moves.length;
     
    const alone=!Friends.active, ways=new Set(moves.map(m=>[s.b[m.i],m.n].join()));
    Computer.free(alone && (can || s.over),alone && (ways.size>1 || moves.some(m=>m.n<0)));
    board.dataset.turn=can?'me':'';
    board.dataset.roll=s.rolls;
  }
  function finish() {
    $('end').querySelector('.fan').outerHTML='<div class="fan ludo-winner">'+token(s.p)+'</div>';
    $('endh').textContent=s.p?T.lost:T.won;
    const step=last().steps.at(-1);
    const line=color(s.p)+' coronó su cuarta ficha '+(step.n?'con un '+step.n:'con el tercer par')+'.';
    $('endb').textContent=line;
    $('endgo').textContent=T.again;
    EndShow.review(T,line,{won:!s.p});
  }
  function update(rolling=false) {
    clearTimeout(timer); selected=hint=null; write(key,s); paint(rolling);
    if(s.over) return finish();
    if(!s.opening && s.p) timer=Computer.schedule(()=>{
      const m=C.choose(s,level);
      if(m) C.move(s,C.code(m)); else C.roll(s);
      update(!m);
    },rolling?920:710);
  }
  function commit(m) {
    if(Friends.active) return Friends.play(C.code(m));
    if(C.move(s,C.code(m))) { Soli.played(); update(); }
  }
  board.onclick=e=>{
    if(!mine()) return;
    const b=e.target.closest('button');
    if(!b || b.disabled || b.id==='pq-table') return;
     
    if(!board.querySelector('.turn-log').open) requestAnimationFrame(()=>Soli.show(true));
    if(b.id==='roll') {
      if(Friends.active) return Friends.roll();
      if(s.opening) { s.opening=false; Soli.played(); }
      else C.roll(s);
      return update(true);
    }
    if(b.hasAttribute('data-skip')) return commit({i:-1,n:-2});
    if(b.dataset.die) {
      selected=+b.dataset.die; hint=null; paint();
      if(!e.detail) board.querySelector('[data-move]')?.focus({preventScroll:true});
      return;
    }
    const i=+(b.dataset.i??b.dataset.move), m=moves.find(a=>a.i===i && a.n===selected);
    if(m) commit(m);
  };
  $('hint').onclick=()=>{
    const m=C.choose(s,3);
    if(!m) return;
    selected=m.n; hint=m.i; paint();
    Soli.hintFocus(board.querySelector('.pawn.tip'));
  };
  function reset() {
    EndShow.reset(); Computer.reset(); Computer.forget(); s=fresh(); setup(); update();
  }
  $('new').onclick=()=>s.opening || s.over?reset():Soli.confirmNew(T,reset);
  $('endgo').onclick=()=>{ $('end').hidden=true; board.closest('.desk').inert=false; reset(); };
  $('opt').value=level;
  $('opt').onchange=()=>write(key+'-opt',level=+$('opt').value);
  $('rules').onclick=()=>{
    panel.innerHTML='<h2>'+T.rules+'</h2>'+cfg.options.map(o=>'<label class="opt">'+o.label+'<select data-o="'+o.id+'">'+o.values.map((v,i)=>
      '<option value="'+i+'"'+(rules[o.id]===v?' selected':'')+'>'+o.names[i]+'</option>').join('')+'</select></label>').join('')+
      T.differences.map((d,i)=>'<p><strong>'+T.tables[i]+'. </strong>'+d+'</p>').join('')+
      (s.opening?'':'<p class="note">'+T.rulesNote+'</p>')+'<button class="done">'+T.done+'</button>';
    names.edit(panel); panel.showModal();
  };
  panel.onclose=()=>Soli.show(true);
  panel.onchange=({target:b})=>{
    if(!b.dataset.o) return;
    const o=cfg.options.find(o=>o.id===b.dataset.o);
    rules[o.id]=o.values[b.value]; write(key+'-rules',rules);
    if(s.opening && !Friends.active) reset();
  };
  panel.onclick=e=>{ if(e.target===panel||e.target.closest('.done')) panel.close(); };
  const sty=$('sty'), dress=()=>document.documentElement.dataset.table=look.table;
  sty.innerHTML='<div data-row="table">'+['green','blue','wine','night'].map(v=>'<button class="sw sw-table" data-v="'+v+'" aria-label="'+T.styles[v]+'"></button>').join('')+'</div>';
  sty.onclick=({target:b})=>{ if(b===sty) sty.close(); if(b.dataset.v) { look.table=b.dataset.v; dress(); write('solicards-look',look); } };
  $('style').onclick=()=>sty.showModal();
  $('scoreline').hidden=true;
  board.closest('main').classList.add('ludo-page');
  dress(); setup(); paint();
  Computer.undo(()=>s,was=>{
    EndShow.reset(); $('end').hidden=true; board.closest('.desk').inert=false;
    s=was; update();
  });
  Friends.mount(C,rules,(state,step)=>{
    clearTimeout(timer);
    if(state) { s=state; hint=selected=null; if(shown!==s.players) setup(); }
    paint(step?.roll);
    return step?.roll?920:710;
  },state=>state.did?T.colors[state.seats[state.did.by]]+' · '+state.did.dice.join(' y '):'',
  n=>(n===2?[0,2]:[0,1,2,3].slice(0,n)).map(k=>T.colors[k]));
  Friends.solo(update);
})();
