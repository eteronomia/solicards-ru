 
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
 
var Pinnacola = (scala, search) => {
  let random = Math.random;
  const {face, rk, su, wild} = scala;
  const value = c => wild(c) ? 30 : !rk(c) ? 15 : rk(c)<5 ? 5 : 10;
  const sum = cards => cards.reduce((n,c)=>n+value(c),0);
  const side = p => p%2;
  const range = n => Array.from({length:n},(_,i)=>i);
  const clean = m => m.as === -1 && !m.jokers;
  const double = m => clean(m) && m.cards.length >= (m.set ? 4 : 7);
  const full = m => clean(m) && !m.set && m.cards.length===14;

  function meld(cards) {
    if (new Set(cards).size !== cards.length || cards.length<3 || cards.length>14) return [];
    if (cards.length<=4 && cards.every(wild)) return [{cards:cards.slice(),jokers:true,as:-1}];
     
    if (cards.length===14 && cards.filter(c=>!wild(c) && !rk(c)).length===2) {
      const first=cards.find(c=>!wild(c) && !rk(c)), last=first<52?first+52:first-52;
      if (!cards.includes(last)) return [];
      return meld(cards.filter(c=>c!==last)).filter(m=>m.lo===0).map(m=>({...m,cards:m.cards.concat(last)}));
    }
    return scala.meld(cards).map(({points,...m})=>m);
  }
  function attach(m,c) {
    const j=m.cards.find(wild);
    if (!m.jokers && j!=null && !wild(c) && face(c)===m.as) {
      return [{group:{...m,cards:m.cards.map(x=>x===j?c:x),as:-1},swap:j}];
    }
    if (m.jokers) return wild(c) && m.cards.length===3 ? [{group:{...m,cards:m.cards.concat(c)}}] : [];
    if (m.set) {
      if (m.cards.length===4 || (wild(c) ? j!=null : rk(c)!==rk(m.cards.find(x=>!wild(x))))) return [];
      return meld(m.cards.concat(c)).filter(g=>j==null || g.as===m.as).map(group=>({group}));
    }
    const out=[];
    for (const k of [m.lo-1,m.lo+m.cards.length]) {
      if (k<0 || k>13) continue;
      const as=13*su(m.cards.find(x=>!wild(x))) + k%13;
      if (wild(c) ? j!=null : face(c)!==as) continue;
      const left=k<m.lo;
      out.push({group:{lo:left?k:m.lo, cards:left?[c,...m.cards]:m.cards.concat(c),as:wild(c)?as:m.as}});
    }
    return out;
  }
  const canClose = (s,p=s.turn) => !s.o.strict || [true,false].every(set=>
    s.table.some(m=>side(m.by)===side(p) && !!m.set===set && double(m)));
  function credit(m) {
    const base=sum(m.cards), factor=double(m)?2:1;
    return {base,factor,total:m.jokers && m.cards.length===4?500:base*factor};
  }
  function finish(s,reason) {
    const win=reason==='full'?side(s.table.find(full).by):side(s.turn), points=[0,0], melds=s.table.map(credit);
    s.table.forEach((m,i)=>points[side(m.by)]+=melds[i].total);
    const held=s.hand.map((h,p)=>{
      const base=sum(h), factor=s.played[p] && !s.open[p]?2:1;
      points[side(p)]-=base*factor;
      return {base,factor,total:base*factor};
    });
    if (reason==='out') points[win]+=100;
    if (reason==='full') points[win]=1500;
    const totals=s.totals.map((v,i)=>v+points[i]);
    const lead=totals[0]===totals[1]?null:+(totals[1]>totals[0]);
    const winner=reason==='full'?win:Math.max(...totals)>=s.target?lead:null;
    s.result={reason,closer:reason==='out'?s.turn:-1,points,melds,held,totals,winner};
    s.phase='end';
    delete s.before;
  }
  function remember(s) {
     
    const key=JSON.stringify([s.turn,s.hand.map(h=>h.slice().sort((a,b)=>a-b)),s.pile,s.starter,
      s.table,s.open,s.played]);
    s.seen[key]=(s.seen[key]||0)+1;
    if (s.seen[key]===3) finish(s,'repeat');
  }
  function start(o={},prev) {
    const n=o.players===2?2:4, dealer=prev?(prev.dealer+1)%n:Math.floor(random()*n);
    const stock=range(108),hand=range(n).map(()=>[]);
    for (let i=107;i>0;i--) {
      const j=Math.floor(random()*(i+1));
      [stock[i],stock[j]]=[stock[j],stock[i]];
    }
    for (let i=1;i<=13*n;i++) hand[(dealer+i)%n].push(stock.pop());
    const starter=stock.pop();
    const s={o:{players:n,strict:!!o.strict},dealer,turn:(dealer+1)%n,turns:0,stock,hand,
      pile:[starter],starter,table:[],open:hand.map(()=>false),played:hand.map(()=>false),
      phase:'draw',target:n===4?1500:1000,totals:prev?prev.result.totals:[0,0],seen:{},due:[],taken:[]};
    remember(s);
    return s;
  }

   
  function snapshot(s) {
    return {hand:s.hand.map(h=>h.slice()),table:s.table.slice(),pile:s.pile.slice(),starter:s.starter,
      open:s.open.slice(),due:s.due.slice(),taken:s.taken.slice(),phase:s.phase};
  }
  function discard(s,c) {
    const h=s.hand[s.turn];
    return s.phase==='play' && h.includes(c) && c!==s.taken[0] && !s.due.length && (h.length>1 || canClose(s));
  }
  function options(s,cards,index) {
    if (s.phase!=='play' || !cards.length || !cards.every(c=>s.hand[s.turn].includes(c))) return [];
    const moves=[], m=s.table[index], p=s.turn;
    function add(group,swap) {
      const by=m?.by??p;
      if (side(by)!==side(p) && swap==null) return;
      const instant=(full(group) || s.table.some(full)) && swap==null && s.due.every(c=>cards.includes(c));
      const left=s.hand[p].length-cards.length+Number(swap!=null);
      if (!instant && (left<1 || left===1 && swap==null && s.hand[p].some(c=>c===s.taken[0] && !cards.includes(c)))) return;
      if (swap!=null && left<2) return;
      if (!instant && left===1 && !canClose(s) && !canClose({...s,table:s.table.concat({...group,by})})) return;
      moves.push({type:'lay',cards,index,group,swap});
    }
    if (index==null) for (const g of meld(cards)) add(g);
    else if (m && cards.length===1) for (const g of attach(m,cards[0])) add(g.group,g.swap);
    return moves;
  }
  const same = (a,b) => a.as===b.as && a.lo===b.lo && a.cards.every((c,i)=>b.cards[i]===c);
  function play(s,a) {
    if (s.result || !a) return false;
    const p=s.turn,h=s.hand[p];
    if (a.type==='cancel' && s.before) {
      Object.assign(s,s.before);
      delete s.before;
      if (s.phase==='play') s.before=snapshot(s);
      return true;
    }
    if (s.phase==='draw') {
      if (a.type==='draw' && s.stock.length) {
        const c=s.stock.pop();
        h.push(c);
        s.drawn=c;
        s.phase='play';
        s.before=snapshot(s);
      } else if (a.type==='take' && Number.isInteger(a.index) && a.index>=0 && a.index<s.pile.length) {
        s.before=snapshot(s);
        s.taken=s.pile.splice(a.index);
        h.push(...s.taken);
        if (s.taken.length>1 || s.taken[0]===s.starter) s.due.push(s.taken[0]);
        if (s.taken.includes(s.starter)) s.starter=null;
        s.phase='play';
      } else return false;
      return true;
    }
    if (a.type==='lay') {
      const move=options(s,a.cards,a.index).find(x=>a.group && same(x.group,a.group));
      if (!move) return false;
      const {group,index,swap}=move, old=s.table[index];
      s.hand[p]=h.filter(c=>!a.cards.includes(c));
      s.due=s.due.filter(c=>!a.cards.includes(c));
      if (swap!=null) { s.hand[p].push(swap); s.due.push(swap); }
      const playedBy={...old?.playedBy};
      if (swap!=null) delete playedBy[swap];
      for (const c of a.cards) playedBy[c]=p;
      s.table[index??s.table.length]={...group,by:old?.by??p,playedBy};
      s.open[p]=true;
      if (s.table.some(full) && !s.due.length) finish(s,'full');
      return true;
    }
    if (a.type!=='discard' || !discard(s,a.c)) return false;
    h.splice(h.indexOf(a.c),1);
    s.pile.push(a.c);
    s.last={c:a.c,by:p};
    s.played[p]=true;
    s.turns++;
    if (s.drawn!=null) s.seen={};
    delete s.before;
    delete s.drawn;
    s.due=[];
    s.taken=[];
    if (!h.length) finish(s,'out');
    else if (!s.stock.length) finish(s,'empty');
    else {
      s.turn=(p+1)%s.hand.length;
      s.phase='draw';
      remember(s);
    }
    return true;
  }

   
  function candidates(s,required,level) {
    const h=s.hand[s.turn], cards=required==null?h:[required,...h.filter(c=>c!==required)];
    const faces=[],jokers=[],sets=[],out=[];
    for (const c of cards) {
      if (wild(c)) jokers.push(c);
      else if (faces[face(c)]==null) {
        faces[face(c)]=c;
        (((o$,k$,v$)=>o$[k$] ?? (o$[k$]=v$()))(sets,rk(c),()=>([]))).push(c);
      }
    }
    function offer(list) {
      if (required!=null && !list.includes(required)) return;
      out.push(...options(s,list));
    }
    if (jokers.length>=3) offer(jokers);
    for (const set of sets) if (set) {
      if (set.length>=3) offer(set);
      if (set.length===2 && jokers.length) offer([...set,jokers[0]]);
    }
    for (let suit=0;suit<4;suit++) {
      if (required!=null && !wild(required) && su(required)!==suit) continue;
      for (let start=0;start<=11;start++) {
        const run=[];
        let dirty=false;
        for (let k=start;k<=13;k++) {
          const f=suit*13+k%13;
          let c=faces[f];
          if (!start && k===13 && c!=null) c=cards.find(x=>x!==c && !wild(x) && face(x)===f);
          if (c==null) {
            if (dirty || !jokers.length) break;
            dirty=true;
            c=jokers[0];
          }
          run.push(c);
          if (run.length>=3 && (c!==jokers[0] || run.length===3 || wild(required))) offer(run.slice());
        }
      }
    }
    for (let i=0;i<s.table.length;i++) {
      const m=s.table[i];
      if (side(m.by)!==side(s.turn) && m.as<0) continue;
      for (const c of required==null?cards:[required]) {
        if (!wild(c) && !m.jokers && (m.set?rk:su)(c)!==(m.set?rk:su)(m.cards.find(x=>!wild(x)))) continue;
        for (const a of options(s,[c],i)) {
          if (a.swap!=null) {
            if (level!==3) continue;
            const after=project(s,a);
            if (!candidates(after,a.swap,2).length) continue;
          }
          out.push(a);
        }
      }
    }
    return out;
  }
  function project(s,a) {
    const hand=s.hand.slice();
    hand[s.turn]=hand[s.turn].slice();
    const next={...s,hand,table:s.table.slice(),open:s.open.slice(),due:s.due.slice()};
    play(next,a);
    return next;
  }
  function gain(s,a,level) {
    const m=a.group,old=s.table[a.index];
    if (full(m)) return 5000;
    const points=credit(m).total-(old?credit(old).total:0);
    if (level===1) return a.cards.length;
    let score=points*(old && side(old.by)!==side(s.turn)?-1:1)+sum(a.cards);
    if (a.swap!=null) score+=41;
    if (clean(m) && !m.set) score+=m.cards.length*3;
    if (level===3) {
      if (s.hand[s.turn].length===a.cards.length+1 && a.swap==null && canClose(s)) score+=300;
      if (a.cards.some(wild) && !s.due.length && !m.jokers) score-=25;
      if (old && old.by!==s.turn && side(old.by)===side(s.turn)) score+=5;
    }
    return score;
  }
   
   
  function chain(s,reuse) {
    if (!s.due.some(wild) || s.hand[s.turn].length>20) return 0;
    const h=s.hand[s.turn];
    if (!s.table.some(m=>m.as>=0 && h.some(c=>!wild(c) && face(c)===m.as))) return 0;
    const next=project(s,reuse);
    if (next.result || next.due.length) return 0;
    let best=0;
    for (const swap of candidates(next,null,3)) {
      if (swap.swap==null) continue;
      const after=project(next,swap);
      for (const lay of candidates(after,swap.swap,2)) {
        best=Math.max(best,gain(next,swap,3)+gain(after,lay,3));
      }
    }
    return best*.45;
  }
  function pickup(s,level) {
    const p=s.turn,hand=s.hand.slice(), h=s.hand[p];
    let best={type:'draw'}, high=level===1?0:level===2?24:32;
    const limit=level===1?1:level===2?5:10;
    for (let i=s.pile.length-1;i>=Math.max(0,s.pile.length-limit);i--) {
      const taken=s.pile.slice(i), c=taken[0];
      hand[p]=h.concat(taken);
      const draft={...s,hand,phase:'play',taken,due:[c]};
      for (const a of candidates(draft,c,level)) {
        const rest=hand[p].filter(x=>!a.cards.includes(x));
        if (!full(a.group) && !rest.length) continue;
        let price=sum(taken);
        if (level===3) {
          const urgent=s.stock.length<6 || s.hand[(p+1)%hand.length].length<=2;
          price+= (taken.length-1)*(urgent?14:4);
          if (!urgent && taken.length>1) {
            const next=project(draft,a);
            const follow=candidates(next,next.due[0],2);
            if (follow.length) price-=Math.max(...follow.map(b=>gain(next,b,2)))*.45;
          }
        }
        const score=level===1?1:gain(draft,a,level)-price;
        if (score>high) { high=score; best={type:'take',index:i}; }
      }
    }
    return best;
  }
  function choose(s,level=2) {
    if (s.phase==='draw') return pickup(s,level);
    const h=s.hand[s.turn], required=s.due[0], list=candidates(s,required,level);
    if (list.length) {
      const scores=list.map(a=>gain(s,a,level)+(level===3?chain(s,a):0));
      if (level===3 && list.length>1 && h.length<=20 && list.length<=16) {
        const entries=list.map((a,i)=>({i,points:Math.max(1,scores[i]),
          mask:a.cards.reduce((n,c)=>n|(1<<h.indexOf(c)),0)})).filter(e=>list[e.i].index==null);
        const plan=search(h,entries,value,false);
        for (const e of plan.best) scores[e.i]+=12;
         
        for (let i=0;i<list.length;i++) {
          const next=project(s,list[i]);
          if (next.result) continue;
          const follow=candidates(next,next.due[0],2);
          if (follow.length) scores[i]+=Math.max(...follow.map(b=>gain(next,b,3)+chain(next,b)))*.8;
        }
      }
      return list[scores.indexOf(Math.max(...scores))];
    }
    if (required!=null) return {type:'cancel'};
    let best,high=-Infinity;
    for (const c of h) if (discard(s,c)) {
      let cost=wild(c)?-60:level===1?0:value(c);
      if (level>1) for (const d of h) if (d!==c && !wild(d)) {
        if (rk(c)===rk(d) && su(c)!==su(d)) cost-=6;
        if (su(c)===su(d)) {
          const gap=Math.abs(rk(c)-rk(d));
          if (gap===1 || gap===12) cost-=level===3?12:7;
          if (gap===2 || gap===11) cost-=4;
        }
      }
      if (level===3) {
        if (s.table.some(m=>side(m.by)!==side(s.turn) && attach(m,c).length)) cost-=24;
        if (h.length<=3 || s.stock.length<5) cost+=value(c);
      }
      if (cost>high) { best=c; high=cost; }
    }
    return best==null?{type:'cancel'}:{type:'discard',c:best};
  }
  function commit(s,moves) {
    const draft=structuredClone(s);
    for (const move of moves) {
      if (draft.turn!==s.turn || !play(draft,move)) return false;
    }
    if (!draft.result && draft.turn===s.turn) return false;
    for (const k of Object.keys(s)) if (!(k in draft)) delete s[k];
    Object.assign(s,draft);
    return true;
  }
  return {random:fn=>{random=fn;},spec:{wild,meld,team:side,size:108},commit,start,play,choose,meld,attach,value,credit,options,canClose,discard,finish};
};
if (typeof module==='object') module.exports=Pinnacola(require('./scala-meld.js'),require('./meld-search.js'));
function PinnacolaTable({$,T,R,cfg,board,KEY,read,write,rules,seats,name,label,card,esc,level,quiet}) {
  const view=deckView(cfg), ratio=cfg.decks[0].ratio;
  const dialog=document.createElement('dialog');
  dialog.className='pin-sheet';
  document.body.append(dialog);
  const back='<span class="card"><i class="back"></i></span>';
  let S, selected=[],timer,byRank=false,marked;
  const mine=()=>!S.result && S.turn===0;
  const active=()=>mine() && S.phase==='play';
  const save=()=>write(KEY,{S,byRank,picked:selected});
  const dims=cw=>'--cw:'+cw+'px;--ch:'+Math.round(cw*ratio)+'px';
  const seat=p=>esc(T.tags[p]);
  const team=p=>S.hand.length===2?seat(p):p?T.theirs:T.ours;
  const amount=values=>values.reduce((n,c)=>n+R.value(c),0);
  const sort=()=>{
    const order=c=>c>=104?200:byRank?c%13*4+Math.floor(c%52/13):c%52;
    S.hand[0].sort((a,b)=>order(a)-order(b));
  };
  function faces(root) {
    for (const row of root.querySelectorAll('.pin-row')) {
      const list=[...row.querySelectorAll('.card.up')];
      if (!list.length) continue;
      const w=list[0].offsetWidth;
      Soli.faces(list.map(e=>[e,e.getBoundingClientRect().left,0]),w,list[0].offsetHeight);
    }
  }
  function sheet(html,press) {
    dialog.innerHTML=html+'<button type="button" class="done">'+esc(T.done)+'</button>';
    dialog.onclick=e=>{
      if (e.target===dialog || e.target.closest('.done')) dialog.close();
      else if (e.target.closest('[data-pick]')) {
        dialog.close();
        press(Number(e.target.closest('[data-pick]').dataset.pick));
      }
    };
    const heading=dialog.querySelector('h2');
    heading.tabIndex=-1;
    heading.autofocus=true;
    dialog.showModal();
    dialog.scrollTop=0;
    faces(dialog);
  }
  const spread=cards=>'<div class="pin-preview jumbo">'+cards.map(c=>card(c)).join('')+'</div>';
  function preview(i) {
    const cards=S.pile.slice(i), c=cards[0], must=cards.length>1 || c===S.starter;
    sheet('<h2>'+T.fan+'</h2><p>'+T.price+' '+cards.length+' '+(cards.length===1?T.card:T.cards)+' · '+amount(cards)+' '+T.points+'</p>'+
      '<strong>'+(must?T.must:T.take)+' · '+esc(label(c))+'</strong>'+spread(cards)+
      '<button class="act" data-pick="0">'+T.take+'</button>',()=>act({type:'take',index:i}));
    dialog.lastElementChild.textContent=T.back;
  }
  function choose(list) {
    if (list.length===1) return act(list[0]);
    if (!list.length) return;
    sheet('<h2>'+T.as+'</h2>'+list.map(({group:g},i)=>{
      const end=g.cards.length===14?(g.cards[0]>=104?T.low:T.high):'';
      return '<button data-pick="'+i+'">'+esc(name(g.as))+(end?' '+end:'')+'</button>';
    }).join(' '),i=>act(list[i]));
  }
  function describe(m) {
    const kind=m.jokers || m.set ? (m.cards.length===3?T.three:T.four) : T.run;
    return kind+' · '+m.cards.map(c=>c>=104 && m.as>=0?T.joker+' ('+name(m.as)+')':name(c)).join(' ');
  }
  function equation({base,factor,total}) {
    return base===total?String(base):factor===2?base+' × 2 = '+total:base+' → '+total;
  }
  function outcome() {
    const {winner,reason,points}=S.result;
    const why=reason==='out'?(S.turn?T.out+'\u00a0'+seat(S.turn):T.outMine):T[reason];
    const who=winner!=null?(winner?T.lose:T.win):points[0]===points[1]?T.tie:why;
    return who+' · '+team(0)+' '+points[0]+' · '+team(1)+' '+points[1]+(who===why?'':' · '+why);
  }
  function result() {
    const r=S.result;
    let html='<h2>'+outcome()+'</h2>';
    [0,1].forEach(t=>{
      html+='<h3>'+team(t)+' · '+T.deal+' '+r.points[t]+' · '+T.total+' '+r.totals[t]+'</h3>';
      if (r.reason==='full' && r.winner===t) {
        html+='<p>'+T.fullScore+'</p>';
        return;
      }
      S.table.forEach((m,i)=>{
        if (m.by%2===t) html+='<p class="pin-result"><span>'+esc(describe(m))+'</span><b>'+equation(r.melds[i])+'</b></p>';
      });
      r.held.forEach((v,p)=>{
        if (p%2===t) html+='<p>'+seat(p)+' · '+T.held+' '+(v.total?'−'+equation(v).replace('= ','= −'):'0')+'</p>';
      });
      if (r.reason==='out' && S.turn%2===t) html+='<p>'+T.bonus+' +100</p>';
    });
    sheet(html);
  }
  const seatClass=p=>'data-seat="'+p+'" class="pin-seat '+(S.result?'':S.turn===p?'on':'shade')+'"';
  function opponent(p,w,cw) {
    const h=S.hand[p];
    const step=S.result?Math.max(16,Math.min(cw*.62,(w-cw-8)/Math.max(1,h.length-1))):Math.min(cw*.46,(w-cw-10)/Math.max(1,h.length-1));
    return '<div '+seatClass(p)+'><span>'+seat(p)+' · '+h.length+'</span>'+
      '<span class="held pin-row jumbo'+(S.result?' open':'')+'" style="'+dims(cw)+';--fan:'+step+'px;--corner:'+step+'px">'+
      (S.result?h.map(c=>card(c)).join(''):back.repeat(h.length))+'</span></div>';
  }
  const tile=(c,by)=>card(c).replace('data-c=', 'data-by="'+by+'" data-c=');
  function games(t,w,cw) {
    const list=S.table.map((m,i)=>({m,i})).filter(({m})=>m.by%2===t);
    const space=w-12-list.length*(cw+13);
    const step=Math.max(16,cw*.38,Math.min(cw*.69,space/Math.max(1,list.reduce((a,{m})=>a+m.cards.length-1,0))));
    return '<div id="pin-side-'+t+'" class="pin-side jumbo" style="'+dims(cw)+';--lip:'+step+'px">'+list.map(({m,i})=>{
      const moves=active()?R.options(S,selected,i):[];
      const title=esc(describe(m));
      return '<button data-game="'+i+'" class="pin-row'+(moves.length?' lit':'')+'" title="'+title+'" aria-label="'+
        (moves.length?(moves[0].swap==null?T.attach:T.change)+' ':'')+title+'">'+
        m.cards.map(c=>tile(c,m.playedBy?.[c]??m.by)).join('')+'</button>';
    }).join('')+'</div>';
  }
  function fan(draw,cw) {
    const pile=S.pile.map((c,i)=>{
      const face=c===S.last?.c?tile(c,S.last.by).replace('card up','card up closing'):card(c);
      return '<button data-index="'+i+'" aria-label="'+esc(label(c))+'" '+(draw?'':'disabled')+'>'+face+'</button>';
    }).join('');
    return '<div class="pin-center jumbo" style="'+dims(cw)+'"><button id="stock" class="'+(draw?'lit':'')+'" '+(draw?'':'disabled')+'>'+
      (S.stock.length?back:'')+'<span>'+T.stock+' '+S.stock.length+'</span></button>'+
      '<div id="pile" class="pin-row">'+pile+'</div></div>';
  }
  function hand(cw,w) {
    const step=Math.max(16,cw*.35,Math.min(cw+3,(w-cw-14)/Math.max(1,S.hand[0].length-1)));
    return '<div id="hand" class="pin-row" style="'+dims(cw)+';--step:'+step+'px">'+S.hand[0].map(c=>{
      const sel=selected.includes(c), due=S.due.includes(c);
      const marked=mine() && (S.drawn===c || S.taken.includes(c));
      return '<button data-id="'+c+'" class="'+(sel?'sel ':'')+(due?'required ':marked?'drawn':'')+'" aria-pressed="'+sel+
        '" aria-label="'+esc(label(c))+'" '+(active()?'':'disabled')+'>'+card(c)+'</button>';
    }).join('')+'</div>';
  }
  function actions() {
    if (S.result) return '<button id="seeResult">'+T.show+'</button><button id="again" class="act">'+
      (S.result.winner==null?T.next:T.newMatch)+'</button>';
    const lay=active() && R.options(S,selected).length, drop=active() && selected.length===1 && R.discard(S,selected[0]);
    const button=(id,text,on,act)=>'<button id="'+id+'" '+(on?'':'disabled')+(on && act?' class="act"':'')+'>'+text+'</button>';
    return button('sort',T.sort,mine())+button('cancel',T.cancel,active() && (S.taken.length || S.table.some((m,i)=>m.cards.some(c=>!S.before?.table[i]?.cards.includes(c))) || selected.length))+
      button('lay',T.lay,lay,true)+button('throw',T.drop,drop,true);
  }
  function render() {
    if (!S) return;
    seats.apply(S.hand.length);
    const w=board.clientWidth-16, flat=Soli.sideways() && innerHeight<500;
    const wide=innerWidth>=1000 && innerHeight>=680 && innerHeight<1000;
    const height=Math.max(flat?334:478,Soli.height()-board.getBoundingClientRect().top-scrollY-(flat?8:24));
     
    const scale=wide?(height-202)/4:(height-223)/5.76;
    const cw=flat?39:Math.floor(Math.min(96,w*.158,scale));
    const pileWidth=wide?Math.min(68,Math.floor(scale*.62)):Math.min(cw,flat?38:68);
    const big=document.documentElement.dataset.cards==='big' && !Soli.real(cw);
    const handWidth=cw+(big?7:0);
    const small=flat?26:Math.min(48,Math.floor(wide?scale*.44:cw*.7));
    const held=flat?(S.result?28:19):Math.min(42,Math.round(wide?scale*.36:cw*.57));
    const draw=mine() && S.phase==='draw', done=!!S.result;
    const offset=id=>$(id)?.scrollLeft||0;
    const positions=['hand','pile','pin-side-0','pin-side-1'].map(id=>[id,offset(id)]);
    board.dataset.turn=done?'end':mine()?'me':'them';
    board.dataset.phase=S.phase;
    board.classList.toggle('finished',done);
    board.classList.toggle('pin-flat',flat);
    board.style.cssText='--pin-height:'+(height+(big?11:0))+'px;--pin-seats:'+Math.ceil(held*ratio+29)+'px;'+dims(cw)+';--rack:'+Math.ceil(handWidth*ratio+27)+'px';
    view.layout(cw,cw<84);
     
    Soli.styleRow('cards',true);
    const n=S.hand.length-1;
    const status=(mine() && S.due.length?(S.due[0]>=104 && S.due[0]!==S.taken[0]?T.reuse:T.must+' '+name(S.due[0])):
      draw?T.start:active() && !R.canClose(S) && S.hand[0].length<=2?T.blocked:active()?T.select:'');
    const own=seat(0)+(n===1?' '+S.totals[0]:'');
    const score=(n===1?'':team(0)+' '+S.totals[0]+' · ')+team(1)+' '+S.totals[1];
    board.innerHTML='<div id="seats">'+S.hand.slice(1).map((_,i)=>opponent(n-i,(w-16)/n,held)).join('')+'</div>'+
      games(1,w,small)+fan(draw,pileWidth)+games(0,w,small)+
      '<div class="pin-info" aria-live="polite">'+(done?outcome():'<span '+seatClass(0)+'>'+own+'</span><span>'+esc(status)+'</span><span>'+score+'</span>')+'</div>'+
      hand(handWidth,w)+'<div id="actions">'+actions()+'</div>';
    for (const [id,x] of positions) $(id).scrollLeft=x;
    faces(board);
    if (done || S.phase==='draw' && marked==null) $('pile').scrollLeft=$('pile').scrollWidth;
    if (marked!=null) {
      const e=board.querySelector('.card[data-c="'+marked+'"]');
      const row=e?.closest('#pile,#hand,.pin-side');
      if (row) reveal(e,row);
    }
    $('hint').disabled=!mine();
    Computer.free(mine() || done);
  }
  function reveal(e,row) {
    const r=e.getBoundingClientRect(), box=row.getBoundingClientRect();
    if (r.right>box.right-4) row.scrollLeft+=r.right-box.right+5;
    else if (r.left<box.left+4) row.scrollLeft+=r.left-box.left-5;
  }
  function animate(from,c) {
    if (quiet || !from) return;
    const e=board.querySelector('.card[data-c="'+c+'"]');
    if (!e) return;
    const r=e.getBoundingClientRect(), fly=e.cloneNode(true);
    fly.style.cssText=dims(r.width)+';position:fixed;left:'+r.left+'px;top:'+r.top+'px;z-index:20';
    board.append(fly);
    e.style.visibility='hidden';
    fly.animate([{transform:'translate('+(from.x-r.x)+'px,'+(from.y-r.y)+'px)'},{transform:'none'}],
      {duration:290,easing:'ease-out'}).onfinish=()=>{ e.style.visibility=''; fly.remove(); };
  }
  function advance() {
    save();
    render();
    if (!mine() && !S.result) timer=Computer.next(()=>act(R.choose(S,level())),quiet?110:590);
  }
  function act(a) {
    const p=S.turn, cards=a.cards || (a.type==='discard'?[a.c]:[]);
    const from=cards.map(c=>(p?board.querySelector('[data-seat="'+p+'"] .held .card:last-child'):
      board.querySelector('#hand [data-c="'+c+'"]'))?.getBoundingClientRect());
    if (!p) Computer.keep();
    if (!R.play(S,a)) { if (!p) Computer.drop(); return; }
    selected=[];
    if (!p && a.type==='draw') {
       
      Computer.forget(true);
      sort();
      S.before.hand[0]=S.hand[0].slice();
    }
    if (!p && a.type==='take' && S.due.length) selected=[S.due[0]];
    if (!p && a.swap!=null) selected=[a.swap];
    marked=a.swap??cards.at(-1)??(!p?S.drawn??S.taken[0]:null);
    advance();
    cards.forEach((c,i)=>animate(from[i],c));
  }
  function deal(more=false) {
    Computer.cancel(timer);
    Computer.reset();
    Computer.forget();
    S=R.start(more?S.o:rules,more?S:null);
    selected=[];
    marked=null;
    sort();
    advance();
  }
  function hint() {
    if (!mine()) return;
    const a=R.choose(S,3);
    for (const e of board.querySelectorAll('.suggest')) e.classList.remove('suggest');
    const light=selector=>{
      const e=board.querySelector(selector);
      if (!e) return;
      e.classList.add('suggest');
      const row=e.closest('#hand,#pile,.pin-side');
      if (row) reveal(e,row);
    };
    if (a.type==='draw' || a.type==='take') {
      light(a.type==='draw'?'#stock':'[data-index="'+a.index+'"]');
    } else {
      for (const c of a.cards||[a.c??S.due[0]]) light('[data-id="'+c+'"]');
      light(a.type==='cancel'?'#cancel':a.type==='discard'?'#throw':a.index==null?'#lay':'[data-game="'+a.index+'"]');
    }
  }
  function start() {
    addEventListener('pageshow',()=>{
      if (location.hash || innerWidth>760) return;
      requestAnimationFrame(()=>{
        const bar=$('new').closest('.bar');
        if (bar && board.getBoundingClientRect().bottom-bar.getBoundingClientRect().top<=innerHeight)
          bar.scrollIntoView({block:'start',behavior:'instant'});
        else Soli.show(true);
      });
    },{once:true});
    Computer.undo(()=>({S,byRank}),was=>{
      Computer.cancel(timer);
      ({S,byRank}=was);
      selected=S.due.slice(0,1);
      marked=selected[0]??S.drawn;
      advance();
    });
    $('new').onclick=()=>S.result || !S.turns && S.phase==='draw'?deal():Soli.confirmNew(T,()=>deal());
    $('hint').onclick=hint;
    board.onclick=e=>{
      if (e.target.closest('#pile') && active() && selected.length===1 && R.discard(S,selected[0]))
        return act({type:'discard',c:selected[0]});
      const b=e.target.closest('button');
      if (!b || b.disabled) return;
      const {id,index,game}=b.dataset;
      if (b.id==='seeResult') return result();
      if (b.id==='again') return deal(S.result.winner==null);
      if (game!=null) {
        const moves=active()?R.options(S,selected,+game):[];
        if (moves.length) return choose(moves);
        const m=S.table[+game];
        return sheet('<h2>'+esc(describe(m))+'</h2>'+spread(m.cards));
      }
      if (!mine()) return;
      if (index!=null) return preview(+index);
      if (b.id==='stock') return act({type:'draw'});
      if (b.id==='throw') return act({type:'discard',c:selected[0]});
      if (b.id==='lay') return choose(R.options(S,selected));
      if (b.id==='cancel') return act({type:'cancel'});
      if (b.id==='sort') { byRank=!byRank; sort(); }
      if (id!=null) selected=selected.includes(+id)?selected.filter(c=>c!==+id):selected.concat(+id);
      marked=null;
      save();
      render();
    };
    addEventListener('resize',render);
    const saved=read(KEY);
    if (!saved?.S) return deal();
    S=saved.S;
    selected=saved.picked||[];
    byRank=!!saved.byRank;
    advance();
  }
  return {start,render};
}
 
function MeldSearch(h, list, value, drops, reply) {
   
   
  const path = [], scores = [], loose = [];
  let count = Infinity, best, defense;
  function visit(from, mask, n) {
    if (n < count) { best = path.slice(); count = n; defense = undefined; }
    else if (reply && n === count && n > 0) {
      defense ?? (defense = reply(best));
      const score = reply(path);
      if (score > defense) { best = path.slice(); defense = score; }
    }
    if (drops) for (let b = mask; b; b &= b - 1) {
      const bit = b & -b, i = 31 - Math.clz32(bit), v = n - value(h[i]);
      if (scores[i] == null || v < scores[i]) { scores[i] = v; loose[i] = mask ^ bit; }
    }
    for (let i = from; i < list.length; i++) {
      const g = list[i]; if ((mask & g.mask) !== g.mask) continue;
      path.push(g); visit(i + 1, mask ^ g.mask, n - g.points); path.pop();
    }
  }
  visit(0, (1 << h.length) - 1, h.reduce((n,c) => n + value(c), 0));
  return {best, count, scores, loose};
}
if (typeof module === 'object') module.exports = MeldSearch;
var ScalaMeld = (() => {
  const face = (c) => c % 52, su = (c) => Math.floor(face(c) / 13), rk = (c) => c % 13;
   
  const wild = (c) => c >= 104, value = (c) => wild(c) ? 25 : !rk(c) ? 11 : Math.min(10, rk(c) + 1);
  function meld(h) {
    const n = h.length, real = h.filter((c) => !wild(c)), j = h.find(wild), out = [];
    if (n < 3 || n > 14 || n - real.length > 1 || new Set(real.map(face)).size !== real.length) return out;
    const r = rk(real[0]), s = su(real[0]);
    if (n <= 4 && real.every((c) => rk(c) === r)) {
      const add = (as) => out.push({ cards: h.slice(), as, set: true, points: n * value(real[0]) });
      if (j == null) add(-1);
      else for (let k = 0; k < 4; k++) if (!real.some((c) => su(c) === k)) add(k * 13 + r);
    } else if (real.every((c) => su(c) === s)) {
      const at = [];
      for (const c of real) at[rk(c)] = c;
      for (let lo = 14 - n; lo >= 0; lo--) {
         
        for (const high of n === 14 ? [true, false] : [lo > 0]) {
          const line = []; let as = -1, points = 0;
          for (let k = lo; k < lo + n; k++) {
            let c = k === (high ? 0 : 13) ? undefined : at[k % 13];
            if (c == null) {
              if (j == null || as >= 0) break;
              c = j; as = s * 13 + k % 13;
            }
            line.push(c); points += k === 13 ? 11 : Math.min(k + 1, 10);
          }
          if (line.length === n && (j == null || as >= 0)) out.push({ cards: line, as, lo, points });
        }
      }
    }
    return out;
  }
  return { face, su, rk, wild, value, meld };
})();
if (typeof module === "object") module.exports = ScalaMeld;
 
 
 
 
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
 
 
if (typeof ScalaMeld === 'undefined') var ScalaMeld = require('./scala-meld.js');
var Rummy = (() => {
  const { face, su, rk, wild, value, meld } = ScalaMeld;
  let rand = Math.random;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const sum = (a, f) => a.reduce((n, c) => n + f(c), 0);
  const cards = (groups) => groups.flatMap((m) => m.cards);

  function attach(m, c) {
    const j = m.cards.find(wild);
    if (j != null && !wild(c) && face(c) === m.as) {
      return meld(m.cards.map((x) => x === j ? c : x)).map((group) => ({ group, swap: j }));
    }
    return meld([...m.cards, c]).filter((g) => (j == null || g.as === m.as) &&
      (m.set || m.cards.every((x, i) => g.cards[i + m.lo - g.lo] === x))).map((group) => ({ group }));
  }
   
  function groups(h, evaluate = meld) {
    const buckets = Array.from({ length: 17 }, () => []), jokers = [], out = [];
    h.forEach((c, i) => { if (wild(c)) jokers.push(i); else { buckets[rk(c)].push(i); buckets[13 + su(c)].push(i); } });
    for (const b of buckets) {
      if (b.length < (jokers.length ? 2 : 3)) continue;
      const a = [];
      function visit(i, mask) {
        if (a.length >= 3) for (const m of evaluate(a)) out.push({ mask, m });
        if (a.length >= 2) for (const j of jokers) for (const m of evaluate([...a, h[j]])) out.push({ mask: mask | (1 << j), m });
        for (; i < b.length; i++) {
          const c = h[b[i]]; if (a.some((x) => face(x) === face(c))) continue;
          a.push(c); visit(i + 1, mask | (1 << b[i])); a.pop();
        }
      }
      visit(0, 0);
    }
    return out;
  }
   
   
  function careless(legal, finished, kept = wild, sharp = .5) {
    const done = new Set(cards(finished)), loose = legal.filter((c) => !kept(c) && !done.has(c));
    const pool = loose.length ? loose : legal.some((c) => !kept(c)) ? legal.filter((c) => !kept(c)) : legal;
    const alone = pool.filter((c) => !pool.some((x) => x !== c && link(c, x)));
    const list = alone.length && rand() < sharp ? alone : pool;
    return list[Math.floor(rand() * list.length)];
  }
  const natural = (h) => groups(h.filter((c) => !wild(c))).map((g) => g.m);
   
  const twin = (h, c) => !wild(c) && h.some((x) => x !== c && !wild(x) && face(x) === face(c));

   
   
  const ahead = 6;
   
  function places(table) {
    const out = [];
    for (const m of table) {
      const n = m.cards.length, joker = m.cards.some(wild), real = m.cards.find((c) => !wild(c));
      if (joker) out.push({ faces: [m.as] });
      if (m.set) {
        const has = m.cards.map((c) => wild(c) ? m.as : face(c));
        if (n < 4) out.push({ any: range(4).map((s) => s * 13 + rk(real)).filter((f) => !has.includes(f)), joker: !joker });
      } else if (n < 13) {
        const at = (k) => su(real) * 13 + k % 13, up = range(2).map((i) => m.lo + n + i).filter((k) => k <= (m.lo ? 13 : 12)), down = range(2).map((i) => m.lo - 1 - i).filter((k) => k >= 0);
        for (const line of [up, down]) if (line.length) out.push({ faces: line.map(at), joker: !joker });
      }
    }
    return out;
  }
   
   
  function futures(G, S) {
    const seen = new Set([...G.hand(S), ...S.pile, ...cards(S.table)]), pool = range(G.size).filter((c) => !seen.has(c));
    let z = S.turns * 7919 + (S.pile.at(-1) ?? 0) + 1;
    const chance = () => { z = z + 0x6D2B79F5 | 0; let t = Math.imul(z ^ z >>> 15, 1 | z); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    return range(24).map(() => {
      for (let i = 0; i < ahead && i < pool.length; i++) { const j = i + Math.floor(chance() * (pool.length - i)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
      return pool.slice(0, ahead);
    });
  }
   
   
  function outlook(G, S, h, draws, worth) {
    const n = h.length, open = G.opened(S), goal = n - 1, spots = open ? places(S.table) : [], total = Array(n).fill(0), spot = range(53).map(() => []);
    if (open && !goal) return [worth[0]];
    spots.forEach(({ faces, any, joker }, i) => {
      (any || faces).forEach((f, k) => spot[f].push([i, any ? 0 : k]));
      if (joker) spot[52].push([i, 0]);
    });
    for (const more of draws) {
      const all = [...h, ...more], list = G.list(all);
      const offer = (mask, i) => list.push({ mask, slot: 1 << i, n: mask & (mask - 1) ? 2 : 1, points: 0 });
      if (open) all.forEach((c, a) => {
        for (const [i, k] of spot[wild(c) ? 52 : face(c)]) {
          if (!k) offer(1 << a, i);
          else all.forEach((x, b) => { if (b !== a && (wild(x) ? spots[i].joker : face(x) === spots[i].faces[0])) offer(1 << a | 1 << b, i); });
        }
      });
      for (const g of list) g.last = g.mask >> n ? 32 - Math.clz32(g.mask >> n) : 0;
      list.sort((a, b) => a.last - b.last || a.n - b.n);
      const at = Array(n).fill(ahead + 1);
      let left = n, from = 0, steps = 0;
       
      for (let t = 0; t <= ahead && left; t++) {
        let to = from; while (to < list.length && list[to].last === t) to++;
        const visit = (i, mask, slot, count, points, clean) => {
          if (open ? count >= goal : G.enough(S, points, clean)) {
            for (let d = 0; d < n; d++) if (at[d] > t && !(mask & 1 << d)) { at[d] = open ? Math.max(1, t) : t; left--; }
            return;
          }
          for (; i >= 0 && left && steps < 3000; i--) {
            const g = list[i]; steps++;
            if (!(g.mask & mask) && !(g.slot & slot) && count + g.n < Math.max(n, 14)) visit(i - 1, mask | g.mask, slot | g.slot, count + g.n, points + g.points, clean || g.clean);
          }
        };
        for (let i = to - 1; i >= from && left; i--) visit(i - 1, list[i].mask, list[i].slot, list[i].n, list[i].points, list[i].clean);
        from = to;
      }
      for (let d = 0; d < n; d++) total[d] += worth[at[d]] / draws.length;
    }
    return total;
  }
   
   
  const pace = [0, .24, .1, .15, .08, .08, .06, .06, .05];
  function ending(G, S) {
    const p = S.turn, q = G.next(S, p), draws = futures(G, S), done = new Set();
    let stay = 1, gain = 0, best, top = -Infinity;
    for (const i of S.active) if (i !== p) {
      const n = S.hand[i].length;
      stay *= 1 - (S.open[i] ? pace[Math.min(8, n)] : .02); gain += S.open[i] ? 2 + 1.5 * n : G.rich;
    }
    const worth = range(ahead + 2).map((t) => t > ahead ? stay ** (ahead + 3) / 2 : stay ** t);
    const visit = (X, first) => {
      const h = G.hand(X), key = h.slice().sort((a, b) => a - b).join();
      if (done.has(key)) return;
      done.add(key);
      const legal = G.opened(X) ? G.discards(X) : [], win = legal.length ? outlook(G, X, h, draws, worth) : [], all = sum(h, G.value);
      h.forEach((c, i) => {
        if (!legal.includes(c)) return;
        const lose = .8 * (all - G.value(c)), gift = h.length > 1 && X.open[q] && G.fits(X, c);
         
        const v = gift && X.hand[q].length === 1 ? -lose : win[i] * (gain + lose) - lose - (gift ? 2 : 0);
        if (v > top) { top = v; best = first || { type: 'discard', c }; }
      });
      if (done.size <= 24) for (const a of G.moves(X)) {
        const Y = { ...X, hand: X.hand.map((x, i) => i === p ? x.slice() : x), table: X.table.slice(), open: X.open.slice() };
        if (G.play(Y, a)) visit(Y, first || a);
      }
    };
    visit(S);
    return best;
  }
  const scala = {
    size: 108, deal: 13, opening: 40, wild, value, meld, attach, groups,
    defaults: { players: 2, target: 101, early: false, reentry: false },
    reserve: (S) => S.turns < S.active.length ? 2 : 1,
    before: (S, c) => !wild(c) && !S.table.some((m) => attach(m, c).some((a) => a.swap == null)),
    blocked: (S) => S.table.length && S.active.every((p) => S.hand[p].length <= 2) && S.table.every((m) => m.set && m.cards.length === 4),
    score: (S) => S.hand.map((h) => sum(h, value))
  };

   
  const matta = (c) => wild(c) || rk(c) === 1;
  const price = (c) => wild(c) ? 30 : rk(c) === 1 ? 20 : !rk(c) ? 15 : rk(c) >= 7 ? 10 : 5;
  function combinations(h, old, brazil = false, open = false, tiles = false) {
    const n = h.length, out = [];
    if (n < 3 || n > 14 || new Set(h).size !== n) return out;
    const real = h.filter((c) => !matta(c)), ws = h.filter(matta);
    if (brazil && !open && !real.length && h.filter(wild).length <= 1 && (!old || old.set)) {
      const j = h.find(wild) ?? -1, twos = h.filter((c) => !wild(c));
      out.push({ cards: j < 0 ? twos : [...twos, j], set: true, rank: 1, j, as: j < 0 ? -1 : 1, points: sum(h, brazilValue) });
    }
    if (!real.length || ws.length > 2) return out;
    const s = su(real[0]), r = rk(real[0]), points = sum(h, brazil ? brazilValue : price);
    if (!open && n <= 9 && ws.length <= 1 && real.every((c) => rk(c) === r) && (!old || old.set)) {
      out.push({ cards: [...real, ...ws], set: true, rank: r, j: ws[0] ?? -1, as: ws.length ? face(real[0]) : -1, points });
    }
     
    if (brazil && n === 14 && real.filter((c) => !rk(c)).length === 2) {
      const ace = real.find((c) => !rk(c));
      if (!real.every((c) => su(c) === s) || old?.set) return out;
      for (const g of combinations(h.filter((c) => c !== ace), undefined, true, true)) {
        const line = g.lo ? [ace, ...g.cards] : [...g.cards, ace];
        if (!rk(line[0]) && !rk(line[13])) return [{ ...g, cards: line, lo: 0, points }];
      }
      return out;
    }
    if (old?.set || !real.every((c) => su(c) === s) || new Set(real.map(rk)).size !== real.length) return out;
    const two = ws.find((c) => !wild(c) && su(c) === s);
    const at = [];
    for (const c of real) at[rk(c)] = c;
    const pos = old?.cards.indexOf(old.j) ?? -1;
    const locked = pos > 0 && pos < old.cards.length - 1 && !real.some((c) => face(c) === old.as) &&
      !(two != null && face(two) === old.as);
     
    for (const natural of two == null ? [false] : [true, false]) {
      const j = ws.find((c) => !natural || c !== two) ?? -1;
      if (ws.length - Number(natural) > 1) continue;
      at[1] = natural ? two : undefined;
      for (const high of at[0] == null ? [false] : [false, true]) {
        if (old && old.cards.includes(at[0]) && high !== (old.lo > 0) && n < 14) continue;
        const line = [];
        for (let k = 0; k < 14; k++) if (k !== (high ? 0 : 13) && at[k % 13] != null) line.push(k);
        let lo = line[0], hi = line.at(-1), gap = -1;
        if (hi - lo + 1 > n) continue;
        if (j >= 0 && hi - lo + 1 < n) {
          if (lo > 0) lo--; else hi++;
        }
        const seq = [];
        for (let k = lo; k <= hi; k++) {
          const c = k === (high ? 0 : 13) ? undefined : at[k % 13];
          if (c == null) gap = k;
          seq.push(c ?? j);
        }
        if (seq.length !== n || (gap === 1 && !wild(j) && su(j) === s) || (n === 14 && high)) continue;
         
        if (locked && (gap !== old.lo + pos || (j !== old.j && !(tiles && natural && old.j === two)))) continue;
        out.push({ cards: seq, j, lo, as: gap < 0 || (!brazil && n === 14) ? -1 : s * 13 + gap % 13, points });
      }
      if (out.some((m) => !m.set)) break;
    }
    return out;
  }
  function bonus(m, semi) {
    if (m.cards.length < 7) return 0;
    if (m.j < 0) return 200;
    const i = m.cards.indexOf(m.j);
    return semi && (i >= 7 || m.cards.length - i > 7) ? 150 : 100;
  }
  const team = (p) => p % 2, own = (S, m) => m.team === team(S.turn);
  const made = (S) => S.table.some((m) => own(S, m) && m.cards.length >= 7);
  const burraco = {
    size: 108, deal: 11, wild, matta, value: price, meld: combinations, bonus, team,
    defaults: { players: 2, target: 2000, semi: false },
    setup(S) {
      if (![2, 4].includes(S.o.players)) throw RangeError('Burraco: 2 or 4 players');
      S.totals.length = 2; S.taken = [false, false]; S.waiting = S.active.map(() => []);
      S.pots = [[], []]; S.stall = 0;
      for (let i = 0; i < 22; i++) S.pots[i % 2].push(S.stock.shift());
    },
    attach(m, pick) {
      const a = [].concat(pick);
      if (a.some((c) => !matta(c) && (m.set ? rk(c) !== m.rank : su(c) !== su(m.cards.find((x) => !matta(x)))))) return [];
      return combinations([...m.cards, ...a], m).map((group) => ({ group: { ...group, team: m.team } }));
    },
    score(S, closer) {
      return [0, 1].map((t) => {
        const games = S.table.filter((m) => m.team === t), players = S.active.filter((p) => team(p) === t);
        return [sum(games, (m) => bonus(m, S.o.semi)), sum(cards(games), price), team(closer) === t ? 100 : 0,
          S.taken[t] ? 0 : -100, 0 - sum(players, (p) => sum(S.hand[p], price) + sum(S.waiting[p], price))];
      });
    },
    rules: partnership, computer
  };
   
  const brazilValue = (c) => wild(c) ? 20 : rk(c) === 1 ? 10 : price(c);
   
  const extensions = new WeakMap();
  const buraco = {
    ...burraco, brazil: true, first: true, reverse: true, value: brazilValue,
    defaults: { players: 2, target: 1500, aberto: 0, vulnerable: false },
    meld: (h, open) => combinations(h, undefined, true, open),
    attach(m, pick) {
      const a = Array.isArray(pick) ? pick : [pick], c = a[0];
      let cache;
      if (a.length === 1) {
        cache = extensions.get(m);
        if (!cache) extensions.set(m, cache = []);
        if (cache[c]) return cache[c];
      }
      const fits = matta(c) || (m.set ? rk(c) === m.rank : su(c) === su(m.cards.find((x) => !matta(x))));
      const out = fits ? combinations(m.cards.concat(a), m, true).map((group) => ({ group: { ...group, team: m.team } })) : [];
      if (cache) cache[c] = out;
      return out;
    },
    bonus(m) {
      const n = m.cards.length;
      return n < 7 ? 0 : m.rank === 1 ? 1000 : m.j >= 0 ? 100 : n === 14 ? 1000 : n === 13 ? 500 : 200;
    },
    score(S, closer) {
      return [0, 1].map((t) => {
        const games = S.table.filter((m) => m.team === t), players = S.active.filter((p) => team(p) === t);
        const unused = players.some((p) => S.waiting[p].length) || (!S.taken[t] && S.taken[1 - t]);
        return [sum(games, buraco.bonus), sum(cards(games), brazilValue), team(closer) === t ? 100 : 0,
          unused ? -100 : 0, 0 - sum(players, (p) => sum(S.hand[p], brazilValue))];
      });
    }
  };
   
   
   
  const scarlet = (c) => rk(c) === 2 && su(c) % 2 === 1, lock = (c) => rk(c) === 2 && su(c) % 2 === 0;
  function trancaMeld(h, old) {
    const n = h.length, real = h.filter((c) => !matta(c)), [j = -1, second] = h.filter(matta);
    if (n < 3 || second != null || real.length < 2 || real.some((c) => rk(c) === 2)) return [];
    const r = rk(real[0]), s = su(real[0]), points = 10 * n;
    if (real.every((c) => rk(c) === r)) return old && !old.set ? [] :
      [{ cards: j < 0 ? real : [...real, j], set: true, rank: r, j, as: j < 0 ? -1 : face(real[0]), points }];
    if (old?.set || real.some((c) => su(c) !== s)) return [];
    const at = []; let lo = 13, hi = 3, gap = -1;
    for (const c of real) {
      const k = rk(c) || 13;
      if (at[k] != null) return [];
      at[k] = c; lo = Math.min(lo, k); hi = Math.max(hi, k);
    }
    const holes = hi - lo + 1 - real.length;
    if (holes > (j < 0 ? 0 : 1)) return [];
    if (j >= 0 && !holes) { if (lo > 3) lo--; else if (hi < 13) hi++; else return []; }
    const line = [];
    for (let k = lo; k <= hi; k++) { if (at[k] == null) gap = k; line.push(at[k] ?? j); }
    return [{ cards: line, j, lo, as: gap < 0 ? -1 : s * 13 + gap % 13, points }];
  }
  const tranca = {
    ...buraco, tranca: true, lock, first: false, bare: true, reverse: false, size: 104, value: () => 10,
    defaults: { players: 4, target: 3000, dirty: false, worth: 0 },
    worth: (S, c) => S.o.worth ? brazilValue(c) : 10,
    meld: (h) => trancaMeld(h),
    attach(m, pick) {
      const a = [].concat(pick), c = a[0];
      let cache;
      if (a.length === 1) {
        cache = extensions.get(m);
        if (!cache) extensions.set(m, cache = []);
        if (cache[c]) return cache[c];
      }
      const out = trancaMeld(m.cards.concat(a), m).map((group) => ({ group: { ...group, team: m.team } }));
      if (cache) cache[c] = out;
      return out;
    },
    bonus: (m) => m.cards.length < 7 ? 0 : m.j < 0 ? 200 : 100,
    setup(S) { burraco.setup(S); S.red = [[], []]; },
     
    onTable(S, t) {
      const games = S.table.filter((m) => m.team === t);
      return [sum(games, tranca.bonus), S.red[t].length * (games.some(tranca.bonus) ? 100 : -100) || 0, sum(cards(games), (c) => tranca.worth(S, c))];
    },
    score(S, closer) {
      return [0, 1].map((t) => {
        const players = S.active.filter((p) => team(p) === t), played = S.taken[t] && !players.some((p) => S.waiting[p].length);
        return [...tranca.onTable(S, t), team(closer) === t ? 100 : 0, played ? 0 : -100,
          0 - sum(players, (p) => sum(S.hand[p], (c) => tranca.worth(S, c)))];
      });
    }
  };
   
   
   
  const canastra = {
    ...buraco, canastra: true, first: false, bare: true,
    defaults: { players: 4, target: 2000, locked: false, clean: false, royal: false, worth: 0, alone: false },
    worth: (S, c) => S.o.worth ? 10 : wild(c) ? 50 : brazilValue(c),
    bonus(m, royal) {
      const n = m.cards.length;
      return n < 7 ? 0 : m.j >= 0 ? 100 : royal && !m.set && n > 12 ? n > 13 ? 1000 : 500 : 200;
    },
     
    onTable(S, t) {
      const games = S.table.filter((m) => m.team === t);
      return [sum(games, (m) => canastra.bonus(m, S.o.royal)), sum(cards(games), (c) => canastra.worth(S, c))];
    },
    score(S, closer) {
      return [0, 1].map((t) => {
        const players = S.active.filter((p) => team(p) === t), played = S.taken[t] && !players.some((p) => S.waiting[p].length);
        return [...canastra.onTable(S, t), team(closer) === t ? 100 : 0, played ? 0 : -100,
          0 - sum(players, (p) => sum(S.hand[p], (c) => canastra.worth(S, c)))];
      });
    }
  };
   
   
  const tileValue = c => wild(c) ? 50 : price(c);
  function tileMeld(h, old) {
    if (h.length > 13) return [];
    return combinations(h, old, false, false, true).map(m => ({ ...m, points: sum(h, tileValue) }));
  }
  const burako = {
    ...burraco, tiles: true, first: true, size: 106, value: tileValue, meld: h => tileMeld(h),
    defaults: { players: 2, target: 3000, five: false, direct: false, penalty: false },
    attach(m, pick) {
      const a = [].concat(pick);
      let cache;
      if (a.length === 1) {
        cache = extensions.get(m);
        if (!cache) extensions.set(m, cache = []);
        if (cache[a[0]]) return cache[a[0]];
      }
      const out = tileMeld(m.cards.concat(a), m).map(group => ({ group: { ...group, team: m.team } }));
      if (cache) cache[a[0]] = out;
      return out;
    },
    score(S, closer) {
      const blank = closer < 0 && !S.o.penalty && !S.table.some(m => bonus(m));
      return [0, 1].map(t => {
        if (blank) return [0,0,0,0,0];
        const games = S.table.filter(m => m.team === t), players = S.active.filter(p => team(p) === t);
        const extra = sum(games, m => bonus(m));
        const played = S.taken[t] && !players.some(p => S.waiting[p].length);
        return [extra, sum(cards(games), tileValue) * (S.o.penalty && !extra ? -1 : 1),
          team(closer) === t ? 100 : 0, played ? 0 : -100, -sum(players, p => sum(S.hand[p], tileValue)) || 0];
      });
    }
  };
  function partnership(spec, start, next, hand) {
    const { attach, meld, matta, team, brazil, tiles, tranca, canastra } = spec, free = tranca || canastra;
    const taken = (S) => S.taken[team(S.turn)];
     
    const last = (S) => taken(S) || !S.pots.length;
    const refill = (S) => { if (!S.stock.length && S.pots.length) S.stock = S.pots.shift(); };
    function threes(S, p) {
      const h = S.hand[p];
      for (let i = 0; i < h.length;) {
        if (!scarlet(h[i])) { i++; continue; }
        S.red[team(p)].push(h[i]);
        if (S.stock.length) { h[i] = S.stock.pop(); refill(S); }
        else h.splice(i, 1);
      }
    }
    const closed = (S) => brazil && (canastra ? S.o.locked : !S.o.aberto);
    const dirty = (S) => tranca ? S.o.dirty : canastra ? !S.o.clean : !S.o.aberto;
    const minimum = (S) => brazil && S.o.vulnerable && S.o.target && S.totals[team(S.turn)] >= S.o.target / 2 && !S.table.some((m) => own(S, m)) ? 75 : 0;
    const enough = (S, m) => m.cards.length >= 7 && (m.j < 0 || dirty(S));
    const ready = (S, sets = [], i) => S.table.some((m, k) => k !== i && own(S, m) && enough(S, m)) || sets.some((m) => enough(S, m));
    const canTake = (S) => S.phase === 'draw' && S.pile.length > 0 &&
      (!tiles || (S.stall < 4 && (!S.o.five || hand(S).length + S.pile.length >= 5))) && !(S.o.alone && hand(S).length === 1) &&
      (!closed(S) || !!pickup(S));
     
     
    function opening(S, h, exact = false, must, need = minimum(S), laid = [], seen = new Set(), collect) {
      if (h.length < 3 || sum(h, spec.value) < need) return;
      const key = h.join(','); if (seen.has(key)) return;
      seen.add(key);
      const pivot = exact ? h[0] : must, list = [];
      windows(h, S.o.aberto, (a) => {
        if (pivot != null && !a.includes(pivot)) return;
        const m = meld(a, S.o.aberto)[0];
        if (m) list.push(m);
      }, exact || need > 0);
      list.sort((a, b) => spec.bonus(b) - spec.bonus(a) || (a.j >= 0) - (b.j >= 0) || b.points - a.points);
      for (const m of list) {
        const sets = [...laid, m], rest = h.filter((c) => !m.cards.includes(c));
        if (need > m.points || (exact && rest.length)) {
          const plan = opening(S, rest, exact, undefined, need - m.points, sets, seen, collect);
          if (plan) return plan;
        } else if (exact || !reason(S, cards(sets), sets)) {
          const plan = { type: 'lay', sets, points: sum(sets, (g) => g.points) };
          if (!collect) return plan;
          collect(plan);
        }
      }
    }
     
     
    function pickups(S, pile = S.pile) {
      if (!closed(S) || S.phase !== 'draw' || !pile.length || (tranca && lock(pile.at(-1))) || (S.o.alone && hand(S).length === 1)) return [];
       
      const top = pile.at(-1), h = [top, ...hand(S), ...pile.slice(0, -1)], near = free ? [top, ...hand(S)] : h;
      const trial = { ...S, phase: 'play', hand: S.hand.slice() }; trial.hand[S.turn] = h;
      const list = [], seen = new Set();
      function offer(action, groups, used) {
         
         
        const faces = a => a.map(c=>wild(c) ? 104 : face(c)).sort().join(',');
        const key = action.i == null ? groups.map(g=>faces(g.cards)).sort().join('|') : action.i+':'+faces(used);
        if (seen.has(key)) return;
        seen.add(key);
        const gain = sum(groups, spec.bonus) - (action.i == null ? 0 : spec.bonus(S.table[action.i]));
        list.push({ action, used, gain, wilds: used.filter(matta).length });
      }
      if (free || !matta(top)) for (const [i, m] of S.table.entries()) {
        if (!own(S, m)) continue;
        function extend(c) {
          const g = check(trial, c, i).opts?.[0];
          if (g) offer({ type: 'add', i, c }, [g], c);
          return g;
        }
        if (extend([top]) || m.set || matta(top) || su(top) !== su(m.cards.find((c) => !matta(c)))) continue;
        windows([...m.cards, ...near], true, (a) => {
          if (a.includes(top) && m.cards.every((c) => a.includes(c))) extend(a.filter((c) => !m.cards.includes(c)));
        }, true);
      }
      const need = minimum(S);
      windows(near, false, a => {
        if (!a.includes(top)) return;
        const m = meld(a)[0]; if (!m) return;
        if (m.points < need) {
          opening(trial, h.filter(c => !a.includes(c)), false, undefined, need-m.points, [m], new Set(),
            plan => offer(plan, plan.sets, cards(plan.sets)));
        } else if (!reason(trial, a, [m])) offer({type:'lay', sets:[m]}, [m], a);
      }, true);
      list.sort((a,b) => a.used.length-b.used.length);
      const minimal = [];
      for (const item of list) {
        if (!minimal.some(x => x.action.i === item.action.i &&
          (x.action.i != null || x.action.sets.every(g => item.action.sets.some(m => g.cards.every(c=>m.cards.includes(c))))) &&
          x.used.every(c => item.used.includes(c)))) minimal.push(item);
      }
      return minimal.sort((a,b) => b.gain-a.gain || a.wilds-b.wilds || a.used.length-b.used.length).map(x => x.action);
    }
    const pickup = (S, pile, option = 0) => pickups(S,pile)[option];
     
     
    function stranded(S, pick, sets, i) {
      if (pick.includes(S.single) || !hand(S).includes(S.single)) return false;
      const mine = sets.concat(S.table.filter((m, k) => own(S, m) && k !== i));
      return !mine.some((m, j) => attach(m, S.single).some(({group}) =>
        !(tiles ? taken(S) : last(S)) || (!tiles || S.o.direct) && mine.some((x, k) => enough(S, k === j ? group : x))));
    }
    function reason(S, pick, sets, i) {
      if (tiles) {
        const left = hand(S).length - pick.length;
        if (left > 1) return;
        if (left && stranded(S, pick, sets, i)) return 'same';
        if (!taken(S)) return;
        if (!ready(S, sets, i)) return 'need';
        if (!left && !S.o.direct) return 'keepCard';
        return;
      }
      if (free) {
        const left = hand(S).length - pick.length;
        if (canastra && left === 1 && stranded(S, pick, sets, i)) return 'same';
        if (left > 1 || !last(S) || ready(S, sets, i)) return;
        return dirty(S) ? 'need' : 'clean';
      }
      if (brazil) {
        const left = hand(S).length - pick.length;
        if (left > 1 || (!taken(S) && S.pots.length)) return;
        if (!taken(S) || !left) return 'keepCard';
        if (!ready(S, sets, i)) return S.o.aberto ? 'clean' : 'need';
        return;
      }
      const m = sets[0];
      const left = hand(S).length - pick.length;
      if (!left && taken(S)) return 'keepCard';
      if (left === 1) {
        const last = hand(S).find((c) => !pick.includes(c));
        if (last === S.single && (taken(S) || ![...S.table.filter((g,k) => k !== i && own(S,g)), m]
          .some(g => attach(g,last).length))) return 'same';
        if (taken(S) && !made(S) && m.cards.length < 7) return 'need';
        if (taken(S) && matta(last)) return 'lastWild';
      }
    }
    function check(S, pick, i) {
      if (S.phase !== 'play' || !pick?.length || new Set(pick).size !== pick.length || pick.some((c) => !hand(S).includes(c))) return { error: 'invalid' };
      const m = S.table[i];
      if (i != null && (!m || !own(S, m))) return { error: 'other' };
      const opts = m ? attach(m, pick).map((a) => a.group) : meld(pick, S.o.aberto);
      if (brazil && !m && (opts[0]?.points || 0) < minimum(S)) {
        const plan = opening(S, pick, true);
        if (!plan) return { error: 'short' };
        const error = reason(S, pick, plan.sets);
        return error ? { error } : plan;
      }
      if (!opts.length) return { error: m ? 'wrong' : 'invalid' };
      const g = opts[0];
      if (!brazil && !tiles && !m && g.set && S.table.some((x) => own(S, x) && x.rank === g.rank)) return { error: 'duplicate' };
      const error = reason(S, pick, [g], i);
      return error ? { error } : { sets: [g], opts, points: g.points };
    }
    const additions = (S, c, i) => (check(S, [].concat(c), i).opts || []).map((group) => ({ group }));
    function discards(S) {
      const h = hand(S);
      if (tiles) return S.phase === 'play' && (h.length > 1 || !taken(S) || ready(S)) ? h.filter(c => c !== S.single) : [];
      if (free) return S.phase === 'play' && (h.length > 1 || !last(S) || ready(S)) ? h.filter((c) => c !== S.single) : [];
      if (brazil) return S.phase === 'play' && (h.length > 1 || (taken(S) ? ready(S) : S.pots.length)) ? h.slice() : [];
      if (S.phase !== 'play' || (h.length === 1 && taken(S) && (!made(S) || matta(h[0])))) return [];
      return h.filter((c) => c !== S.single);
    }
    function pot(S, now) {
      S.taken[team(S.turn)] = true;
      (now ? S.hand : S.waiting)[S.turn] = S.pots.shift();
      if (tranca && now) threes(S, S.turn);
    }
    function finish(S, closer, end) {
      const rows = spec.score(S, closer), pts = rows.map((r) => sum(r, Number));
      S.totals = S.totals.map((v, i) => v + pts[i]);
      const [a, b] = S.totals, over = !S.o.target || (Math.max(a, b) >= S.o.target + (brazil || tiles ? 0 : 1) && a !== b);
      S.phase = 'done'; S.result = { rows, pts, closer, end, left: over ? [a === b ? -1 : Number(b > a)] : S.active };
    }
    function play(S, a) {
      const p = S.turn, h = hand(S), drop = (c) => h.splice(h.indexOf(c), 1);
      if (S.phase === 'first') {
        if (a.type === 'again') {
          drop(S.first); S.pile.push(S.first); S.log.push([p, S.first, false]); h.push(S.stock.pop());
        } else if (a.type !== 'accept') return false;
        else if (tiles) S.single = S.first;
        delete S.first; S.phase = 'play'; return true;
      }
      if (S.phase === 'draw') {
        if (a.type === 'take' && closed(S)) {
          const plan = pickup(S, S.pile, a.option); if (!plan) return false;
          S.log.push([p, S.pile.at(-1), true]); h.push(...S.pile.splice(0));
          S.phase = 'play'; S.exchange = false;
          return play(S, plan);
        }
        if (a.type === 'take' && canTake(S)) {
          S.single = S.pile.length === 1 ? S.pile[0] : -1;
          for (const c of S.pile) S.log.push([p, c, true]);
          h.push(...S.pile.splice(0));
        } else if (a.type === 'draw' && S.stock.length > (brazil || tiles ? 0 : 2)) {
          const n = h.length;
          h.push(S.stock.pop()); S.single = -1;
          if (spec.first && !S.turns) { S.phase = 'first'; S.first = h.at(-1); return true; }
          if (brazil) refill(S);
           
          if (tranca) { threes(S, p); if (h.length === n) { finish(S, -1, 'empty'); return true; } }
        }
        else return false;
        S.phase = 'play'; S.exchange = S.single >= 0; if (brazil && !canastra || tiles) S.single = -1; return true;
      }
      if (S.phase !== 'play') return false;
      if (a.type === 'lay' || a.type === 'add') {
        if (brazil && !free && a.type === 'lay' && a.sets?.length > 1) {
          const pick = cards(a.sets), sets = a.sets.map((m) => meld(m.cards, S.o.aberto)[0]);
          if (sets.includes(undefined) || new Set(pick).size !== pick.length || pick.some((c) => !h.includes(c)) ||
            sum(sets, (m) => m.points) < minimum(S) || reason(S, pick, sets)) return false;
          pick.forEach(drop); S.table.push(...sets.map((g) => ({ ...g, team: team(p) })));
          S.exchange = false; if (!h.length) pot(S, true);
          return true;
        }
        const lay = a.type === 'lay', pick = lay ? a.sets?.[0]?.cards : [].concat(a.c);
        if (lay ? a.sets?.length !== 1 : !S.table[a.i]) return false;
        const opts = check(S, pick, lay ? undefined : a.i).opts;
        const g = lay ? opts?.find((m) => m.as === a.sets[0].as && m.lo === a.sets[0].lo) : opts?.[a.option || 0];
        if (!g) return false;
        pick.forEach(drop); S.table[lay ? S.table.length : a.i] = { ...g, team: team(p) };
        S.exchange = false;
        if (!h.length && (tiles ? taken(S) : free && last(S))) finish(S, p, 'close');
        else if (!h.length) pot(S, true);
      } else if (a.type === 'discard' && discards(S).includes(a.c)) {
        drop(a.c); S.pile.push(a.c); S.log.push([p, a.c, false]); S.turns++;
        S.stall = S.exchange ? S.stall + 1 : 0;
        if (!h.length && (free ? last(S) : taken(S))) finish(S, p, 'close');
        else {
          if (!h.length) { pot(S, false); S.stall = 0; }
          if (tiles || brazil ? !S.stock.length : S.stock.length === 2 || S.stall >= 4) finish(S, -1, tiles || brazil || S.stock.length === 2 ? 'empty' : 'blocked');
          else {
            S.turn = next(S, p); S.phase = 'draw';
            const q = !tiles && !brazil && S.active.length === 4 ? (p + 2) % 4 : S.turn;
            if (S.waiting[q].length) {
              S.hand[q] = S.waiting[q].splice(0);
              if (tranca) { threes(S, q); if (!S.stock.length) finish(S, -1, 'empty'); }
            }
          }
        }
      } else return false;
      return true;
    }
    const api = { spec, start, next, play, canTake, check, additions, discards, pickup, pickups, opening, minimum, ready, closed, onTable: spec.onTable };
    if (tranca) {
      api.start = (o, prev) => {
        const S = start(o, prev);
        for (let i = 0, p = S.turn; i < S.active.length; i++, p = next(S, p)) threes(S, p);
        return S;
      };
      api.locked = (S) => S.pile.length > 0 && lock(S.pile.at(-1));
    }
    api.worth = spec.worth || ((S, c) => spec.value(c));
    api.choose = (S, level, variant) => spec.computer(api, S, level, variant);
    return api;
  }

   
  function candidates(h, visit, tiles = false) {
    const ranks = range(13).map(() => []), suits = range(4).map(() => []), ws = [];
    for (const c of h) {
      if (matta(c)) ws.push(c);
      else { ranks[rk(c)].push(c); suits[su(c)][rk(c)] = c; }
    }
    const w = ws.find(wild) ?? ws[0];
    for (const a of ranks) {
      for (let i = a.length; i >= 3; i--) visit(a.slice(0, i));
      if (a.length >= 2 && w != null) visit([...a, w]);
    }
    for (let s = 0; s < 4; s++) {
      const a = suits[s], two = ws.find((c) => !wild(c) && su(c) === s);
      a[1] = two; a[13] = a[0];
       
      for (let i = 0; i <= (tiles ? 12 : 11); i++) if (a[i] != null) {
        const seq = []; let gap = false;
        for (let k = i; k <= Math.min(i + 12, 13); k++) {
          if (a[k] == null) { if (gap || w == null) break; gap = true; continue; }
          seq.push(a[k]);
          if (seq.length >= 3 && !gap) visit(seq.slice());
          if (seq.length >= 2 && (seq.length === 2 || gap || seq.length >= 6)) {
            const j = ws.find((c) => !seq.includes(c));
            if (j != null) visit([...seq, j]);
          }
        }
      }
    }
  }
   
  function windows(h, open, visit, all = false) {
    const suits = [[], [], [], []], ranks = range(13).map(() => []), ws = [], jokers = [];
    for (const c of h) {
      if (matta(c)) ws.push(c);
      if (wild(c)) jokers.push(c);
      else {
        ranks[rk(c)].push(c);
        const a = suits[su(c)];
        if (!rk(c) && a[0] != null) a[13] = c;
        else void 0,((o$,k$,v$)=>o$[k$] ?? (o$[k$]=v$()))(a,rk(c),()=>(c));
      }
    }
    if (!open) ranks.forEach((a, r) => {
      if (a.length < 2) return;
      const subs = r === 1 ? jokers : ws;
      const offer = (b) => {
        if (b.length >= 3) visit(b);
        if (b.length >= 2) for (const w of subs) { visit([...b, w]); if (!all) break; }
      };
      if (all) {
        for (let mask = 3; mask < 1 << a.length; mask++) offer(a.filter((_, i) => mask & (1 << i)));
      } else for (let n = a.length; n >= 2; n--) offer(a.slice(0, n));
    });
    for (const a of suits) {
      const high = a[0]; a[13] ?? (a[13] = high);
      for (let i = 0; i <= 11; i++) {
        const line = []; let gap = -1;
        for (let k = i; k < 14; k++) {
          const c = k === 13 && i ? high : a[k];
          if (c == null || (!i && k === 13 && c === high)) {
            if (gap >= 0 || !ws.length) break;
            gap = k;
          } else line.push(c);
          if (k - i < 2) continue;
          if (gap < 0) visit(line.slice());
          if (ws.length && (gap >= 0 || all)) for (const w of ws) {
            if (line.includes(w)) continue;
            if (gap >= 0) visit([...line, w]);
            else for (const x of line) visit([...line.filter((c) => c !== x), w]);
            if (!all) break;
          }
        }
      }
    }
  }
  function affinity(c, x) {
    if (matta(x) || matta(c)) return 0;
    if (rk(c) === rk(x)) return 3;
    if (su(c) !== su(x)) return 0;
    let d = Math.abs(rk(c) - rk(x)); if (!rk(c) || !rk(x)) d = Math.min(d, 13 - d);
    return d === 1 ? 5 : d === 2 ? 2 : 0;
  }
   
   
  function promise(R, S, h, link) {
    const p = S.turn, t = team(p), bare = (a) => a.map(() => []);
    const X = { ...S, phase: 'play', hand: S.hand.slice(), table: S.table.slice(), taken: S.taken.slice(), pots: bare(S.pots), waiting: bare(S.waiting), pile: [], log: [], single: -1 };
    X.hand[p] = h.slice();
    let more = 0;
    for (let k = 0; k < 30 && !more; k++) {
      const had = X.taken[t], a = computer(R, X, 3);
      if (a.type === 'discard' || !R.play(X, a)) break;
      if (X.result) more = 150; else if (!had && X.taken[t]) more = 80;
    }
    const left = X.result ? [] : X.hand[p];
    return more + sum(R.onTable(X, t), Number) - 2 * Math.max(0, left.length - 1) + sum(left, (c) => matta(c) ? 20 : Math.min(12, sum(left, (x) => link(c, x)) / 2));
  }
   
   
  function partnerEnding(R, S, best, adds, weighPile) {
    const p = S.turn;
    function score(first) {
      const hand = S.hand.map((h, i) => i === p ? h.slice() : Array(h.length));
      const X = { ...S, hand, table: S.table.slice(), pile: [], log: [] };
      let a = first;
      while (true) {
        if (a.type === 'discard' && hand[p].length !== 1) return;
        if (!R.play(X, a)) return;
        if (X.result) {
          if (X.result.closer !== p || (first.type === 'add' && !R.spec.bonus(X.table[first.i]))) return;
          return X.result.pts[team(p)];
        }
        a = computer(R, X, 3, weighPile, true);
      }
    }
    const laid = best && cards(best.sets);
    let high = best ? score(best) : -Infinity;
    if (high == null) return best;
    for (const a of adds) {
      if (laid && !laid.includes(a.c[0])) continue;
      const points = score(a);
      if (points != null && points > high) { high = points; best = a; }
    }
    return best;
  }
  function computer(R, S, level, weighPile = true, preview = false) {
    const p = S.turn, h = S.hand[p], q = R.next(S, p), hard = level === 3, easy = level === 1;
    const us = S.table.filter((m) => own(S, m)), them = S.table.filter((m) => !own(S, m));
    const { brazil, tiles, tranca, value } = R.spec, closed = R.closed(S), extra = S.o.semi ?? S.o.royal;
    const link = (c, x) => (S.o.aberto && rk(c) === rk(x)) || (tranca && (lock(c) || lock(x))) ? 0 : affinity(c, x);
    const pot = !S.taken[team(p)] && (!brazil || S.pots.length > 0), ready = brazil ? R.ready(S) : made(S), pair = S.active.length === 4;
    const size = (i) => S.hand[i].length + S.waiting[i].length;
    const canastra = !!R.spec.canastra, partners = canastra && pair;
     
    const keen = tranca && hard, danger = (S.stock.length <= 5 && !(keen && S.pots.length)) || (S.taken[team(q)] && them.some((m) => m.cards.length >= 7) && S.active.some((i) => team(i) !== team(p) && size(i) <= 3));
     
    const fit = (ms, c) => ms.reduce((n, m) => R.spec.attach(m, c).length ? Math.max(n, m.cards.length) : n, 0);
    if (S.phase === 'first') {
      const keep = easy || matta(S.first) || sum(h, (c) => c === S.first ? 0 : link(S.first, c)) >= (hard ? 5 : 3);
      return { type: keep ? 'accept' : 'again' };
    }
    if (S.phase === 'draw' && closed) {
       
      const pile = [];
      for (let i = S.log.length - 1; i >= 0 && !S.log[i][2]; i--) pile.unshift(S.log[i][1]);
      const n = pile.length, top = pile.at(-1);
      if (!n) return { type: 'draw' };
      const len = fit(us, top);
       
      const short = weighPile ? pair : !pair;
      const want = easy ? rand() < .5 : !hard ? matta(top) || len || sum(h, (x) => link(top, x)) >= 8 :
        short ? n > 1 || matta(top) || h.length <= 3 || len === 6 : n >= 3 || matta(top) || len === 6 || (pot && h.length <= 3);
      return { type: want && R.pickup(S, pile) ? 'take' : 'draw' };
    }
    if (S.phase === 'draw') {
      const pile = S.pile, n = pile.length;
      let take = false;
       
      if (easy) take = rand() < .5 && pile.some((c) => matta(c) || fit(us, c) || h.some((x) => h.some((y) => x < y && R.spec.meld([c, x, y], S.o.aberto).length)));
      else if (partners && hard && n) take = promise(R, S, h.concat(pile), link) + 4 * sum(pile, (c) => fit(them, c) > 0) - promise(R, S, h, link) > 10;
      else {
        const gain = sum(pile, (c) => {
          if (matta(c)) return 18;
          const len = fit(us, c);
          return Math.max(len ? len === 6 ? 16 : hard && pair && n === 1 ? 4 : 8 : 0, sum(h, (x) => link(c, x)) + sum(pile, (x) => link(c, x)) * .5);
        });
        take = gain >= 8 + 3 * (n - 1);
        if (hard && weighPile) {
          const feed = sum(pile, (c) => fit(them, c) ? 2 : 0);
          const threshold = danger || (!pot && ready) ? 8 + 5 * (n - 1) : pair ? 9 : canastra ? 2 : 5;
          take = gain + feed >= threshold;
          if (n === 1 && S.stall && !matta(pile[0]) && !fit(us, pile[0])) take = false;
        }
      }
      if (brazil && S.stall && n === 1) take = false;
       
       
      if (tiles && hard && take && n === 1 && R.canTake(S)) {
        const hand = S.hand.slice();
        hand[p] = h.concat(pile);
        const action = computer(R, { ...S, hand, phase:'play', pile:[], single:-1 }, level);
        if (action.type === 'discard' && action.c === pile[0]) take = false;
      }
      return { type: take && R.canTake(S) ? 'take' : 'draw' };
    }
    if (brazil && R.minimum(S)) {
      const plan = R.opening(S, h); if (plan) return plan;
    }
     
    const purest = keen && !S.o.dirty && !ready ? Math.max(0, ...us.filter((m) => m.j < 0).map((m) => m.cards.length)) : 0;
     
     
    const adds = !preview && hard && pair && brazil && !canastra && !pot && h.length >= 2 && h.length <= 6 ? [] : null;
    let top = 0, best;
    const finished = [];
    if (easy && R.spec.tiles) candidates(h, a => { if (!a.some(matta) && tileMeld(a).length) finished.push({cards:a}); });
    else if (easy) finished.push(...natural(h).filter((m) => tranca ? trancaMeld(m.cards).length : !m.set || !S.o.aberto));
    const consider = (a, i) => {
      const m = S.table[i], g = R.check(S, a, i).sets?.[0]; if (!g) return;
      const n = g.cards.length, left = h.length - a.length;
      if (adds && m && n <= 7 && n + left >= 7) adds.push({ type: 'add', i, c: a });
      const gain = R.spec.bonus(g, extra) - (m ? R.spec.bonus(m, extra) : 0);
      const run = pot && (left <= 1 || (hard && left <= 3 && (!pair || size((p + 2) % 4) > 2)));
      const close = !pot && left <= 1;
      const spend = g.j >= 0 && g.j !== m?.j;
      let score = a.length * 10 + n + gain;
      if (!easy && spend && gain <= 0 && !close && !run && !danger) score -= hard ? pair ? 23 : 10 : 40;
      if (hard) {
        score += (g.set ? 0 : n * 2) + (n === 6 ? 14 : 0) + (keen && g.j < 0 ? 8 * n : 0);
        if (gain < 0 && !close) score -= 100;
        if (brazil && (closed || weighPile) && spend && !run && !close && !danger && gain <= 0) score -= partners ? 12 : 38;
      }
      if (purest && spend && m && m.j < 0 && m.cards.length === purest && !close && !danger) score -= 90 * (purest - 2);
      if (run) score += left === 0 ? 300 : left === 1 ? 220 : 25;
      if (close) score += 500;
      if (score > top) { top = score; best = m ? { type: 'add', i, c: a } : { type: 'lay', sets: [g] }; }
    };
    {
      S.table.forEach((m, i) => {
        if (!own(S, m)) return;
        const s = su(m.cards.find((c) => !matta(c)));
        for (const c of h) if (matta(c) || (m.set ? rk(c) === m.rank : su(c) === s)) consider([c], i);
      });
      if (brazil) {
        if (!R.minimum(S)) windows(h, S.o.aberto, consider);
      } else candidates(h, consider, tiles);
      if (adds?.length && (!best || (best.type === 'lay' && best.sets[0].cards.length >= h.length - 1))) {
        best = partnerEnding(R, S, best, adds, weighPile);
      }
       
      const loose = () => h.filter((c) => !fit(us, c) && !finished.some((m) => m.cards.includes(c))).length;
      if (best && (!easy || top >= 200 || h.length < 5 || loose() < 2 || rand() < .7)) return best;
    }
    const legal = R.discards(S);
    if (easy) return { type: 'discard', c: careless(legal, finished, matta) };
    let low = Infinity, risk = Infinity, discard;
    for (const c of legal) {
      const len = fit(them, c);
       
       
      const gift = !tiles || !hard ? 0 : matta(c) ? 3 : !len ? 0 : them.some(m =>
        m.cards.length === 6 && R.spec.attach(m,c).length) ? 2 : 1;
      if (gift > risk) continue;
      let cost = matta(c) ? 100 : sum(h, (x) => link(c, x)) + (len ? partners && hard ? 5 : 9 : 0) - value(c) * (danger ? .6 : .12);
       
      if (keen && !matta(c) && !lock(c)) for (const m of us) if (!m.set && su(m.cards.find((x) => !matta(x))) === su(c)) {
        const k = rk(c) || 13;
        if (k === m.lo - 2 || k === m.lo + m.cards.length + 1) cost += m.j < 0 ? 4 : 2;
      }
      if (hard) {
        if (len === 6) cost += 35;
        if (!closed) cost += sum(S.pile, (x) => link(c, x)) * .7;
        for (const [seat, x, took] of S.log) {
          if (seat === q) cost += link(c, x) * (took ? .55 : -.25);
          if (!took && face(x) === face(c)) cost -= 2;
        }
      }
      if (gift < risk || cost < low) { risk = gift; low = cost; discard = c; }
    }
    return { type: 'discard', c: discard };
  }

  function link(c, x) {
    if (wild(x) || wild(c) || face(c) === face(x)) return 0;
    if (rk(c) === rk(x)) return 3;
    if (su(c) !== su(x)) return 0;
    let d = Math.abs(rk(c) - rk(x)); if (!rk(c) || !rk(x)) d = Math.min(d, 13 - d);
    return d === 1 ? 4 : d === 2 ? 1 : 0;
  }
   
  const penalty = (c) => wild(c) ? 20 : value(c);
  function figures(h, polish = false) {
    const n = h.length, real = h.filter((c) => !wild(c)), js = h.filter(wild), out = [];
    if (n < 3 || n > 13 || real.length + Number(polish) < js.length || new Set(real.map(face)).size !== real.length) return out;
    const r = rk(real[0]), s = su(real[0]);
    if (n <= 4 && real.length >= 2 && real.every((c) => rk(c) === r)) {
      const missing = range(4).map((k) => 13 * k + r).filter((x) => !real.some((c) => face(c) === x));
      const as = Object.fromEntries(js.map((j, i) => [j, missing[i]]));
      return [{ cards: h.slice(), set: true, as, points: n * value(real[0]) }];
    }
    if (!real.every((c) => su(c) === s)) return out;
    const at = [];
    for (const c of real) at[rk(c)] = c;
    at[13] = at[0];
    const low = Math.max(0, Math.max(...real.map(rk)) + 1 - n);
    for (let lo = Math.min(14 - n, ...real.map((c) => rk(c) || 13)); lo >= low; lo--) {
      const line = [], as = {}; let j = 0, points = 0;
      for (let k = lo; k < lo + n; k++) {
        let c = at[k];
        if (c == null) {
          if (j === js.length) break;
          c = js[j++]; as[c] = 13 * s + k % 13;
        }
        line.push(c); points += k === 13 ? 11 : Math.min(10, k + 1);
      }
      if (line.length === n) out.push({ cards: line, lo, as, points });
    }
    return out;
  }
  function extendFigure(m, c, strict) {
    const h = m.cards, out = [];
    if (!wild(c)) {
      const x = h.find((x) => !wild(x));
      if (m.set ? rk(x) !== rk(c) : su(x) !== su(c)) return out;
      const j = h.find((x) => wild(x) && ((m.set && h.length === 3) || m.as[x] === face(c)));
      if (j != null && (!m.set || !strict || h.length === 4)) {
        const group = figures(h.map((x) => x === j ? c : x)).find((g) => m.set || g.lo === m.lo);
        if (group) out.push({ group, swap: j });
      }
    }
    for (const group of figures([...h, c])) {
      if (m.set) out.push({ group });
      else if (group.lo === m.lo || group.lo === m.lo - 1) {
        const line = group.lo === m.lo ? [...h, c] : [c, ...h];
        if (!line.every((x, i) => wild(x) || group.cards[i] === x)) continue;
         
        out.push({ group: figures(line).find((g) => g.lo === group.lo) });
      }
    }
    return out;
  }
   
  function partitions(h, limit, must = -1) {
    const js = h.filter(wild), buckets = Array.from({ length: 17 }, () => []), list = [], best = new Map();
    if (wild(must)) js.sort((a, b) => (b === must) - (a === must));
    h.forEach((c, i) => { if (!wild(c)) { buckets[rk(c)].push(i); buckets[13 + su(c)].push(i); } });
    for (const b of buckets) {
      const a = [];
      function visit(i, mask) {
        if (a.length >= 2) for (let j = Math.max(0, 3 - a.length); j <= Math.min(js.length, a.length, limit - a.length); j++) {
          const m = figures(a.concat(js.slice(0, j)))[0];
          if (m) list.push({ m, mask, j });
        }
        if (a.length >= limit) return;
        for (; i < b.length; i++) {
          const c = h[b[i]]; if (a.some((x) => face(x) === face(c))) continue;
          a.push(c); visit(i + 1, mask | (1 << b[i])); a.pop();
        }
      }
      if (b.length >= (js.length ? 2 : 3)) visit(0, 0);
    }
     
    list.sort((a, b) => (a.mask & -a.mask) - (b.mask & -b.mask));
    function combine(mask, j, count, points, sets) {
      for (let i = 0; i < list.length; i++) {
        const g = list[i], n = count + g.m.cards.length, w = j + g.j;
        if ((mask & g.mask) || n > limit || w > js.length) continue;
        const bits = mask | g.mask, key = bits | (w << 14), pts = points + g.m.points;
        if (best.get(key)?.points >= pts) continue;
        const m = j && g.j ? figures(g.m.cards.filter((c) => !wild(c)).concat(js.slice(j, w)))[0] : g.m;
        const path = [...sets, m];
        best.set(key, { sets: path, points: pts, count: n, bits, w });
        if (n + 3 <= limit) combine(bits, w, n, pts, path);
      }
    }
    combine(0, 0, 0, 0, []);
    const bit = 1 << h.indexOf(must);
    return [...best.values()].filter((p) => must < 0 || (wild(must) ? p.w : p.bits & bit));
  }
  const romme = {
    size: 110, deal: 13, first: true, wild, value: penalty, meld: figures, attach: extendFigure, rules: individual,
    defaults: { players: 2, opening: 40, immediate: 0, strict: 0, rounds: 5 },
    setup(S, prev) {
      if (![2, 3, 4].includes(S.o.players)) throw RangeError('Rommé: 2 to 4 players');
      S.round = (prev?.round || 0) + 1; S.turn = S.dealer; S.phase = 'play';
      S.hand[S.turn].push(S.stock.pop());
    },
    reserve: () => 1
  };
  function individual(spec, start, next, hand) {
    const cache = new WeakMap();
    function options(m, c, strict) {
      if (!cache.has(m)) cache.set(m, []);
      const key = strict ? c + spec.size : c;
      return ((o$,k$,v$)=>o$[k$] ?? (o$[k$]=v$()))(cache.get(m),key,()=>(spec.attach(m, c, strict)));
    }
    const opened = (S) => S.open[S.turn];
    const minimum = (S, n) => opened(S) || (!S.table.length && n === hand(S).length - 1) ? 0 : S.o.opening;
    const choices = (S) => partitions(hand(S), hand(S).length - 1, S.must).filter((p) => p.points >= minimum(S, p.count));
    function check(S, pick) {
      if (S.phase !== 'play' || !pick.length || new Set(pick).size !== pick.length || pick.some((c) => !hand(S).includes(c))) return { error: 'invalid' };
      if (S.must >= 0 && !pick.includes(S.must)) return { error: S.swap ? 'reuse' : 'use' };
      if (pick.length === hand(S).length) return { error: 'keepCard' };
      const plan = partitions(pick, pick.length).find((p) => p.count === pick.length);
      if (!plan) return { error: 'invalid' };
      return plan.points < minimum(S, pick.length) ? { error: 'short', points: plan.points } : plan;
    }
    const discards = (S) => S.phase === 'play' && S.must < 0 ? hand(S).slice() : [];
    function canTake(S) {
      if (S.phase !== 'draw' || !S.pile.length) return false;
      if (!S.o.immediate) return true;
      const must = S.pile.at(-1), hands = S.hand.slice(); hands[S.turn] = [...hand(S), must];
      return !!choices({ ...S, hand: hands, must }).length;
    }
    function additions(S, c, i) {
      if (S.phase !== 'play' || !opened(S) || !S.table[i] || !hand(S).includes(c) || hand(S).length < 2 ||
        (S.must >= 0 && !(S.swap && S.o.strict && c === S.must))) return [];
      return options(S.table[i], c, S.o.strict).filter(({ group, swap }) => {
        if (swap == null) return true;
         
        if (S.o.strict && S.table.some((m, k) => spec.attach(i === k ? group : m, swap, true).length)) return true;
        const h = hand(S).filter((x) => x !== c).concat(swap);
        return partitions(h, h.length - 1, swap).length;
      });
    }
    function play(S, a) {
      const h = hand(S), p = S.turn, c = a.c, drop = (x) => h.splice(h.indexOf(x), 1);
      if (S.phase === 'draw') {
        if (a.type === 'take' && canTake(S)) {
          const top = S.pile.pop(); h.push(top); S.log.push([p, top, true]);
          if (S.o.immediate) S.must = top;
        } else if (a.type === 'draw' && S.stock.length) h.push(S.stock.pop());
        else return false;
        S.phase = 'play'; return true;
      }
      if (S.phase !== 'play') return false;
      if (a.type === 'lay') {
        const used = cards(a.sets || []);
        if (!used.length || new Set(used).size !== used.length || used.some((x) => !h.includes(x)) ||
          (S.must >= 0 && !used.includes(S.must)) || used.length >= h.length) return false;
        const valid = a.sets.map((m) => spec.meld(m.cards).find((g) => g.lo === m.lo && g.cards.every((x, i) => x === m.cards[i])));
        if (valid.includes(undefined) || sum(valid, (m) => m.points) < minimum(S, used.length)) return false;
        if (!S.table.length) S.firstLay = S.turns;
        S.open[p] = true; used.forEach(drop); S.table.push(...valid); S.must = -1; S.swap = false;
      } else if (a.type === 'add') {
        const opt = additions(S, c, a.i)[a.option || 0]; if (!opt) return false;
        S.table[a.i] = opt.group; drop(c); S.must = opt.swap ?? -1; S.swap = S.must >= 0;
        if (S.swap) h.push(S.must);
      } else if (a.type === 'discard' && discards(S).includes(c)) {
        drop(c); S.pile.push(c); S.turns++;
        if (h.length) S.log.push([p, c, false]);
        if (!h.length || !S.stock.length) {
          const handWin = !h.length && S.firstLay === S.turns - 1;
          const pts = S.hand.map((a) => sum(a, spec.value) * (handWin ? 2 : 1));
          S.totals = S.totals.map((v, i) => v + pts[i]);
          const leaders = S.active.filter((q) => S.totals[q] === Math.min(...S.totals));
          S.phase = 'done'; S.result = { pts, handWin, closer: h.length ? -1 : p,
            left: S.round < S.o.rounds ? S.active : leaders.length === 1 ? leaders : [-1] };
        } else { S.turn = next(S, p); S.phase = 'draw'; }
      } else return false;
      return true;
    }
    function choose(S, level, weighPairs = true) {
      const h = hand(S), p = S.turn, q = next(S, p), hard = level === 3, easy = level === 1;
      const near = S.active.some((i) => i !== p && S.hand[i].length <= 4);
      const fits = (c) => S.table.some((m) => options(m, c, S.o.strict).length);
      if (S.phase === 'draw') {
        const c = S.pile.at(-1);
        if (!canTake(S)) return { type: 'draw' };
        const gain = sum(h, (x) => link(c, x));
        let take = (wild(c) || gain >= 4 || (opened(S) && fits(c))) && (!easy || h.length < 3 || rand() < .5);
        if (hard && !wild(c)) {
          take = (opened(S) && h.length === 1 && (fits(c) || fits(h[0]))) ||
            partitions([...h, c], h.length, c).some((a) => !a.w || a.count === h.length) ||
            (!opened(S) && gain >= 6);
        }
         
        if (S.log.some(([seat, x, took]) => seat === p && !took && x === c)) take = false;
        return { type: take ? 'take' : 'draw' };
      }
      const list = partitions(h, h.length - 1, S.must);
      let best, top = -Infinity, saved, high = 0;
      for (const plan of list) {
        if (plan.points > high) { saved = plan; high = plan.points; }
        if (plan.points < minimum(S, plan.count)) continue;
        const score = hard ? plan.count * 100 + plan.points - plan.w * 20 : plan.points;
        if (score > top) { top = score; best = plan; }
      }
      if (hard && opened(S) && S.must < 0 && best?.count !== h.length - 1) {
        for (const c of h) if (!wild(c)) for (let i = 0; i < S.table.length; i++) {
          const opts = additions(S, c, i);
          if (opts[0]?.swap != null || (opts.length && !best?.sets.some((m) => m.cards.includes(c)))) return { type: 'add', i, c };
        }
      }
      const sees = !easy || S.must >= 0 || new Set([...h.filter(fits), ...(best ? cards(best.sets) : [])]).size >= h.length - 1 || rand() < .6;
      if (best && sees) return { type: 'lay', sets: best.sets };
      if (opened(S) && sees) for (const c of h) for (let i = 0; i < S.table.length; i++) {
        const opts = additions(S, c, i);
        if (opts.length && (!hard || !wild(c) || h.length === 2 || near || S.must >= 0)) return { type: 'add', i, c };
      }
      if (easy) return { type: 'discard', c: careless(h, natural(h)) };
      const keep = new Set(saved ? cards(saved.sets) : []);
      let low = Infinity, discard;
      for (const c of h) {
        const spare = hard && twin(h, c);
        let cost = (wild(c) ? 80 : 0) + (fits(c) ? 9 : 0) + (spare ? -3 : sum(h, (x) => link(c, x)));
        if (hard) {
          cost += (keep.has(c) ? 50 : 0) - penalty(c) * (near || opened(S) ? .65 : .26);
           
          if (weighPairs && !spare && !opened(S) && !near) {
            for (const x of h) if (link(c, x)) cost += link(c, x) * (penalty(x) - 5) * .24;
          }
          if (weighPairs && opened(S) && h.length <= 4 && !wild(c)) cost -= penalty(c) * 1.3;
          for (const [seat, x, took] of S.log) {
            if (seat === q) cost += (took ? .55 : -.1) * link(c, x);
            if (!took && face(x) === face(c)) cost -= .5;
          }
        } else cost += Math.max(...h.map((x) => link(c, x))) * 2 - penalty(c);
        if (cost < low) { low = cost; discard = c; }
      }
      return { type: 'discard', c: discard };
    }
    const frees = (S, c, i) => options(S.table[i], c, S.o.strict).some((a) => a.swap != null);
    return { spec, start, play, choose, canTake, discards, check, additions, frees, next, minimum, choices };
  }

   
   
  function localGame(polish) {
    const price = (c) => wild(c) ? polish ? 25 : 50 : polish ? value(c) : Math.min(10,value(c));
    function meld(h) {
      if (new Set(h).size !== h.length || (!polish && h.filter(wild).length > 1)) return [];
      const list = figures(h,polish);
      if (!polish) return list.map((m) => ({ ...m, points: sum(m.cards,(c) => price(m.as[c] ?? c)) }));
      const m = list[0];
      if (m?.set && h.length === 3 && h.some(wild)) {
        const j = h.find(wild), r = rk(m.as[j]);
        const other = range(4).map((s) => 13*s+r).find((c) => c !== m.as[j] && !h.some((x) => !wild(x) && face(x) === c));
        list.push({ ...m, as: { [j]: other } });
      }
      return list.filter((m) => m.set || !m.cards.some((c,i) => wild(c) && wild(m.cards[i+1])));
    }
    const spec = {
      size: 108, deal: 0, first: true, wild, polish, value: price, meld, reserve: () => 1,
      defaults: { players: 2, opening: 51, target: 300, joker: price(104) },
      setup(S) {
        const n = S.active.length, first = S.active.indexOf(S.turn);
        if (![2,3,4].includes(n)) throw RangeError('2 to 4 players');
        S.removed = []; S.cycles = 0;
        if (polish && n === 2) S.stock = S.stock.filter((c) => c < 52 || c === 104 || c === 105);
        if (!polish) {
          const cut = S.stock.splice(-3), rear = S.active[(first+n-2)%n];
          S.hand[rear].push(...cut.filter(wild));
          const plain = cut.filter((c) => !wild(c));
          S.bottom = plain.shift() ?? S.stock.pop();
          S.stock.unshift(...plain);
        }
        for (let k = 0; k < (polish ? 13 : 17-n); k++)
          for (let i = 0; i < n; i++) {
            const h = S.hand[S.active[(first+i)%n]];
            if (h.length === k) h.push(S.stock.pop());
          }
        if (polish) S.pile.push(S.stock.pop());
        else { S.hand[S.turn].push(S.stock.pop()); S.phase = 'play'; }
      }
    };
    return engine({ ...spec, rules: localRules });
  }
   
  function survivors(S) {
    const low = Math.min(...S.active.map(i => S.totals[i]));
    return S.active.filter(i => S.totals[i] < S.o.target || S.totals[i] === low);
  }
  function localRules(spec, start, next, hand) {
    const { polish, meld, value } = spec, opened = (S) => S.open[S.turn];
    const ready = (S) => polish || S.turns >= 3*S.active.length;
    const legal = (S,a) => opened(S) || (a.pure && a.points >= S.o.opening);
    const clean = (h) => h.some((c) => !wild(c) && rk(c) !== 12 &&
          h.some((x) => !wild(x) && face(x) === su(c)*13 + (rk(c)+1)%13) &&
          h.some((x) => !wild(x) && face(x) === su(c)*13 + (rk(c)+2)%13));
     
     
    function search(S,h,must = -1,selected = false,close = false,exclude = 0) {
      const js = h.filter(wild), buckets = range(17).map(() => []), list = h.map(() => []);
      if (wild(must)) js.sort((a,b) => (b === must)-(a === must));
      let mask = 0;
      h.forEach((c,i) => {
        if (wild(c)) return;
        buckets[rk(c)].push(i); buckets[13+su(c)].push(i); mask |= 1 << i;
      });
      const limit = h.length - !selected, max = polish ? js.length : Math.min(js.length,1);
      const min = Math.max(1,3-max), need = !opened(S);
      if (!selected && need && !clean(h)) return;
      for (const [k,b] of buckets.entries()) {
        if (b.length < min) continue;
        const a = [];
        function collect(from,bits,first) {
          if (a.length >= min && bits !== exclude) for (let j = Math.max(0,3-a.length); j <= Math.min(max,limit-a.length); j++) {
            if (k < 13 && (a.length < 2 || a.length+j > 4)) continue;
            const m = meld(a.concat(js.slice(0,j)))[0];
            if (m) list[first].push({ m, bits, j });
          }
          if (a.length === limit) return;
          for (let i = from; i < b.length; i++) {
            const c = h[b[i]];
            if (a.some((x) => face(x) === face(c))) continue;
            a.push(c); collect(i+1,bits | (1 << b[i]),first ?? b[i]); a.pop();
          }
        }
        collect(0,0);
      }
      const memo = new Map(), path = [];
      let best, high = 0;
      function visit(left,w,n,points,pure) {
        const key = left + (w + 8*pure + 16*n) * (1 << h.length);
        if (memo.get(key) >= points) return;
        memo.set(key,points);
        if (!left) {
          if ((selected || close) && n !== limit || (wild(must) && !w)) return;
          if (!selected && need && (!pure || points < S.o.opening)) return;
          const score = n*1000 + points + (selected && need && pure ? 500 : 0);
          if (score > high) { high = score; best = { path: path.slice(), count: n, points, pure }; }
          return;
        }
        const i = 31-Math.clz32(left & -left);
        for (const g of list[i]) {
          if ((g.bits & left) !== g.bits || w+g.j > js.length || n+g.m.cards.length > limit) continue;
          path.push(g);
          visit(left ^ g.bits,w+g.j,n+g.m.cards.length,points+g.m.points,pure || (!g.m.set && !g.j));
          path.pop();
        }
        if (!selected && h[i] !== must) visit(left ^ (1 << i),w,n,points,pure);
      }
      visit(mask,0,0,0,false);
      if (!best) return;
      let used = 0;
      const sets = best.path.map(({m,j}) => {
        if (!j) return m;
        const group = meld(m.cards.filter((c) => !wild(c)).concat(js.slice(used,used+j)))[0];
        used += j; return group;
      });
      return { sets, points: best.points, pure: best.pure, count: best.count };
    }
    const best = (S,h,must = -1,close = false) => ready(S) && h.length >= 4 && search(S,h,must,false,close);
    function check(S,pick) {
      if (S.phase !== 'play' || !pick?.length || new Set(pick).size !== pick.length || pick.some((c) => !hand(S).includes(c))) return { error: 'invalid' };
      if (S.must >= 0 && !pick.includes(S.must)) return { error: S.swap ? 'reuse' : 'use' };
      const a = search(S,pick,-1,true);
      const error = !ready(S) ? 'early' : pick.length === hand(S).length ? 'keepCard' : !a ? 'invalid' :
        !opened(S) && !a.pure ? 'pure' : !legal(S,a) ? 'short' : '';
      return error ? { error, points: a?.points, pure: a?.pure } : a;
    }
    const cache = new WeakMap();
    function attach(m,c) {
      if (!cache.has(m)) cache.set(m,[]);
      const known = cache.get(m);
      if (known[c]) return known[c];
      const out = known[c] = [], h = m.cards, real = h.find((x) => !wild(x));
      if (!wild(c) && (m.set ? rk(c) !== rk(real) : su(c) !== su(real))) return out;
      const j = h.find((x) => wild(x) && !wild(c) && m.as[x] === face(c));
      if (j != null && (polish || !m.set || h.length === 4)) {
        const group = meld(h.map((x) => x === j ? c : x)).find((g) => m.set || g.lo === m.lo);
        if (group) out.push({ group, swap: j });
        return out;
      }
      for (const line of m.set ? [[...h,c]] : [[...h,c],[c,...h]]) {
        for (const group of meld(line)) {
          if (!m.set && !line.every((x,i) => group.cards[i] === x)) continue;
           
          if ((!m.set || (polish && !wild(c))) && h.some((x) => wild(x) && group.as[x] !== m.as[x])) continue;
          out.push({ group });
        }
      }
      return out;
    }
    function additions(S,c,i) {
      const m = S.table[i], h = hand(S);
      if (!m || !opened(S) || S.phase !== 'play' || !h.includes(c) || h.length < 2 || (S.must >= 0 && (polish || c !== S.must))) return [];
      return attach(m,c).filter(({swap,group}) => swap == null ||
        best(S,h.map((x) => x === c ? swap : x),swap) ||
        (!polish && S.table.some((g,k) => attach(i === k ? group : g,swap).length)));
    }
     
     
    function split(m,c) {
      if (polish || wild(c) || !m.cards.includes(c)) return;
      const k = m.cards.indexOf(c), parts = m.set ? [m.cards.filter((x) => x !== c)] : [m.cards.slice(0,k),m.cards.slice(k+1)].filter((h) => h.length);
      const rest = parts.map((h) => meld(h).find((g) => h.every((x) => !wild(x) || g.as[x] === m.as[x])));
      if (rest.every(Boolean)) return rest;
    }
    function borrow(S,pick,i,c) {
      if (!opened(S) || !S.table[i] || S.phase !== 'play' || !pick?.length || pick.length >= hand(S).length ||
          pick.some((x) => !hand(S).includes(x)) || (S.must >= 0 && !pick.includes(S.must))) return;
      const rest = split(S.table[i],c), groups = rest && meld([...pick,c]);
      if (groups?.length) return { rest, groups };
    }
     
     
    function rebuild(S,pick,i) {
      const m = S.table[i];
      if (polish || !m || !opened(S) || S.phase !== 'play' || !pick?.length || pick.length >= hand(S).length ||
          m.cards.some(wild) || new Set(pick).size !== pick.length || pick.some((x) => !hand(S).includes(x)) ||
          (S.must >= 0 && !pick.includes(S.must))) return;
      const a = search(S,[...pick,...m.cards],-1,true,false,((1 << m.cards.length)-1) << pick.length);
      if (a && a.sets.some((g) => g.cards.some((c) => pick.includes(c)) && g.cards.some((c) => m.cards.includes(c)))) return a.sets;
    }
     
     
    function openings(S) {
      const h = hand(S), must = 1 << h.indexOf(S.must), out = [];
      const list = groups(h, a => meld(a).slice(0,1));
      function visit(from, mask, sets, count, points, pure) {
        if (pure && points >= S.o.opening) {
          out.push({ sets, points, pure, count });
          return;
        }
        for (let i = from; i < list.length; i++) {
          const { mask: bits, m } = list[i], n = count + m.cards.length;
          if ((mask & bits) || (!mask && !(bits & must)) || n >= h.length) continue;
          visit(mask ? i+1 : 0, mask | bits, [...sets,m], n, points + m.points,
            pure || (!m.set && !m.cards.some(wild)));
        }
      }
      visit(0,0,[],0,0,false);
      return out;
    }
    const discards = (S) => S.phase === 'play' && S.must < 0 ? hand(S).slice() : [];
    const bottom = (S) => !polish && S.phase === 'draw' && !opened(S) && S.bottom != null && best(S,[...hand(S),S.bottom],-1,true);
    const canTake = (S) => S.phase === 'draw' && !!S.pile.length && (polish || opened(S) || !!best(S,[...hand(S),S.pile.at(-1)],S.pile.at(-1)));
    function finish(S,p) {
      const closer = hand(S).length ? -1 : p, double = polish && closer >= 0 && S.fromHand;
      const pts = S.hand.map((h) => sum(h,(c) => wild(c) ? S.o.joker : value(c)) * (double ? 2 : 1));
      S.totals = S.totals.map((v,i) => v+pts[i]);
      const left = survivors(S);
      S.phase = 'done'; S.result = { pts, closer, double, left };
    }
    function play(S,a) {
      const p = S.turn, h = hand(S), c = a.c, drop = (x) => h.splice(h.indexOf(x),1);
      function put(m) {
        if (polish && m.cards.length === (m.set ? 4 : 13)) S.removed.push(...m.cards);
        else S.table.push(m);
      }
      if (S.phase === 'draw') {
        if (a.type === 'bottom') {
          const plan = bottom(S); if (!plan) return false;
          h.push(S.bottom); delete S.bottom; S.phase = 'play';
          return play(S,{ type: 'lay', sets: plan.sets }) && play(S,{ type: 'discard', c: h[0] });
        }
        if (a.type === 'take' && canTake(S)) {
          h.push(S.pile.pop()); S.log.push([p,h.at(-1),true]);
          if (!polish && !opened(S)) S.must = h.at(-1);
        } else if (a.type === 'draw' && S.stock.length) h.push(S.stock.pop());
        else return false;
        S.phase = 'play'; return true;
      }
      if (S.phase !== 'play') return false;
      if (a.type === 'lay') {
        if (!a.sets?.length || !ready(S)) return false;
        const pick = cards(a.sets), sets = [];
        if (pick.length >= h.length || new Set(pick).size !== pick.length || pick.some((x) => !h.includes(x)) ||
            (S.must >= 0 && !pick.includes(S.must))) return false;
        for (const m of a.sets) {
          const g = meld(m.cards).find((g) => g.lo === m.lo && g.cards.every((x) => !wild(x) || g.as[x] === m.as?.[x]));
          if (!g) return false;
          sets.push(g);
        }
        if (!opened(S) && (!sets.some((m) => !m.set && !m.cards.some(wild)) || sum(sets,(m) => m.points) < S.o.opening)) return false;
        if (!opened(S)) S.fromHand = true;
        S.open[p] = true; pick.forEach(drop); sets.forEach(put); S.must = -1; S.swap = false;
      } else if (a.type === 'rebuild') {
        const sets = rebuild(S,a.pick,a.i);
        if (!sets) return false;
        if (a.options) {
          for (const [k,g] of sets.entries()) {
            sets[k] = meld(g.cards)[a.options[k]];
            if (!sets[k]) return false;
          }
        }
        S.table.splice(a.i,1,...sets); a.pick.forEach(drop); S.must = -1; S.swap = false;
      } else if (a.type === 'borrow') {
        const move = borrow(S,a.pick,a.i,c); if (!move) return false;
        const group = move.groups[a.option ?? 0]; if (!group) return false;
        S.table.splice(a.i,1,...move.rest,group); a.pick.forEach(drop); S.must = -1; S.swap = false;
      } else if (a.type === 'add') {
        const opt = additions(S,c,a.i)[a.option || 0]; if (!opt) return false;
        drop(c); S.table[a.i] = opt.group;
        if (polish && opt.group.cards.length === (opt.group.set ? 4 : 13)) S.removed.push(...S.table.splice(a.i,1)[0].cards);
        S.must = opt.swap ?? -1; S.swap = S.must >= 0;
        if (S.swap) h.push(S.must);
      } else if (a.type === 'discard' && discards(S).includes(c)) {
        drop(c); S.pile.push(c); S.log.push([p,c,false]); S.turns++;
        if (!S.stock.length && h.length && S.pile.length > 1) {
          S.stock = polish ? shuffle(S.pile.splice(0,S.pile.length-1)) : S.pile.splice(0).reverse();
          S.cycles++;
        }
        if (!h.length || S.cycles >= 3 || !S.stock.length || S.turns >= 500) finish(S,p);
        else { S.turn = next(S,p); S.phase = 'draw'; S.fromHand = false; }
      } else return false;
      return true;
    }
    function choose(S,level,control = '') {
      const h = hand(S), p = S.turn, q = next(S,p), hard = level === 3, easy = level === 1;
      const near = S.active.some((i) => i !== p && S.hand[i].length <= 4);
      if (S.phase === 'draw') {
        if (bottom(S)) return { type: 'bottom' };
        const c = S.pile.at(-1), useful = c != null && (wild(c) || h.some((x) => link(c,x) >= 3));
        let take = useful && canTake(S) && (!easy || h.length < 3 || rand() < .5);
        if (hard && c != null && !wild(c) && ready(S)) {
          const plan = best(S,[...h,c],c);
          take = !!plan || (polish && !opened(S) && h.some((x) => su(c) === su(x) && link(c,x) === 4));
        }
         
        if (S.log.some(([i,x,t]) => i === p && t && x === c)) take = false;
        return { type: take ? 'take' : 'draw' };
      }
      const plan = best(S,h,S.must), moves = [];
      if (opened(S)) for (const c of h) for (let i = 0; i < S.table.length; i++) {
        const opt = additions(S,c,i)[0];
        if (!opt) continue;
        const a = { type: 'add', i, c };
        if (opt.swap != null) return a;
        moves.push(a);
      }
      const wait = hard && control !== 'hold' && !near && !S.table.length && plan && h.length-plan.count > 5;
      const sees = !easy || S.must >= 0 || new Set([...moves.map((a) => a.c), ...(plan ? cards(plan.sets) : [])]).size >= h.length - 1 || rand() < .6;
      if (plan && sees && (S.must >= 0 || !wait)) return { type: 'lay', sets: plan.sets };
      if (moves.length && sees) return moves.find((a) => !wild(a.c)) || moves[0];
      if (!polish && hard && opened(S) && h.length >= 3) {
        for (const [i,m] of S.table.entries()) for (const c of m.cards) {
          if (!split(m,c)) continue;
          for (const x of h) for (const y of h) if (x < y && meld([x,y,c]).length) return { type: 'borrow', i, c, pick: [x,y] };
        }
      }
      if (easy) return { type: 'discard', c: careless(h, natural(h)) };
      const save = new Set(plan ? cards(plan.sets) : []), outs = new Map();
      if (hard) {
        const live = Array(52).fill(polish && S.active.length === 2 ? 1 : 2);
        for (const c of [...h,...S.pile,...cards(S.table),...S.removed,S.bottom]) if (c != null && !wild(c)) live[face(c)]--;
        const natural = groups(h.filter((c) => !wild(c))).map((g) => g.m);
        const need = !opened(S) && !natural.some((m) => !m.set);
        for (const m of natural) for (const c of m.cards) save.add(c);
        for (const c of h) for (const x of h) if (x > c && link(c,x)) {
          for (const m of scala.meld([c,x,104])) {
            const gain = live[m.as]*(1+m.points/30)*(need && !m.set && control !== 'pure' ? 3 : 1);
            for (const y of [c,x]) outs.set(y,(outs.get(y)||0)+gain);
          }
        }
      }
      let discard, low = Infinity;
      const seen = S.log.filter(([i,,take]) => i === q && take).slice(-3);
      for (const c of h) {
        let cost = wild(c) ? 1000 : hard ? (twin(h,c) ? -3 : outs.get(c)||0) + (save.has(c) ? 50 : 0) : h.some((x) => link(c,x) >= 3) ? 4 : 0;
        if (hard && control !== 'watch') cost += sum(seen,([,x]) => link(c,x)) + (S.open[q] && S.table.some((m) => attach(m,c).length) ? 3 : 0);
        cost -= value(c)*(opened(S) && near ? 1 : .15);
        if (cost < low) { low = cost; discard = c; }
      }
      return { type: 'discard', c: discard };
    }
    const frees = (S,c,i) => attach(S.table[i],c).some((a) => a.swap != null);
    return { spec, start, play, choose, check, additions, frees, discards, canTake, bottom, ready, clean, borrow, rebuild, next, choices: openings };
  }

   
  const rami = {
    size: 106, first: true, deal: 0, wild, value: penalty, rules: french, reserve: () => 1,
    defaults: { players: 2, opening: 51, target: 0 },
    setup(S) {
      if (![2,3,4].includes(S.o.players)) throw RangeError('Rami: 2 to 4 players');
      const first = S.active.indexOf(S.turn);
      for (let i = 0; i < 4 * S.active.length; i++) S.hand[S.active[(first+i) % S.active.length]].push(...S.stock.splice(-3));
      S.turn = S.dealer; S.phase = 'play'; S.hand[S.turn].push(S.stock.pop());
    },
    meld: (h) => h.length > 5 ? [] : meld(h).map(frenchPoints).filter((m,i) => !i || !m.set)
  };
  function frenchPoints(m) {
    const j = m.cards.findIndex(wild);
    if (j >= 0) m.points -= !m.set && m.lo + j === 0 ? 1 : value(m.as);
    return m;
  }
  function french(spec, start, next, hand) {
    const opened = (S) => S.open[S.turn], cache = new WeakMap();
     
    function extensions(m, c) {
      if (!cache.has(m)) cache.set(m, []);
      const known = cache.get(m);
      if (known[c]) return known[c];
      if (m.set && m.cards.length === 3 && m.as >= 0)
        return known[c] = spec.meld([...m.cards,c]).map((group) => ({ group }));
      return known[c] = attach(m,c).map((a) => ({ ...a, group: frenchPoints(a.group) }));
    }
    function split(m) {
      if (m.cards.length < 6) return [m];
      return [0,3].map((k) => spec.meld(m.cards.slice(k,k+3)).find((g) => g.lo === m.lo + k));
    }
     
     
    function loans(m) {
      if (m.cards.length < 4) return [];
      const out = [];
      m.cards.forEach((c,k) => {
        if (wild(c) || (!m.set && k && k !== m.cards.length - 1)) return;
        const rest = spec.meld(m.cards.filter((x) => x !== c)).find((g) => m.set || g.lo === m.lo + !k);
        if (rest) out.push({ c, rest });
      });
      return out;
    }
     
     
    function plans(S, h, exact = false) {
      if (!S.turns || !h.length) return [];
      const open = opened(S), limit = h.length - !exact, list = [], out = [];
      function offer(mask, group, i = -1, rest, loan) {
        const add = i >= 0 && !rest, clean = !add && !group.set && group.as < 0 && loan == null;
        const points = add ? group.points - S.table[i].points : group.points -
          (loan == null ? 0 : !group.set && !group.lo && group.cards[0] === loan ? 1 : value(loan));
        list.push({ mask, group, i, rest, loan, add, clean, points });
      }
      for (const { mask, m } of groups(h)) if (m.cards.length <= 5) offer(mask, frenchPoints(m));
      S.table.forEach((m,i) => {
        const bit = (c) => 1 << h.indexOf(c);
        for (const { c, rest } of loans(m)) {
          const near = h.filter((x) => wild(x) || rk(c) === rk(x) || su(c) === su(x));
          if (near.length < 2) continue;
          for (const g of groups([c,...near])) if ((g.mask & 1) && g.m.cards.length <= 5)
            offer(g.m.cards.reduce((v,x) => x === c ? v : v | bit(x),0), frenchPoints(g.m), i, rest, c);
        }
         
         
        if (S.swap || (open && S.must < 0 && !exact)) return;
        const seen = new Set();
        function grow(base, mask) {
          for (const c of h) if (!(mask & bit(c)) && !(wild(c) && !m.set && m.owner !== S.turn)) {
            for (const { group, swap } of extensions(base,c)) {
              if (swap != null) continue;
              const bits = mask | bit(c), key = bits * 64 + group.as;
              if (seen.has(key)) continue;
              seen.add(key);
              if (!open || mask) offer(bits, group, i);
              if (!group.set && group.cards.length < 6) grow(group, bits);
            }
          }
        }
        grow(m,0);
      });
      if (!open && !list.some((a) => a.clean) && !exact) return [];
      const must = S.must < 0 ? 0 : 1 << h.indexOf(S.must), best = new Map();
      function visit(from, mask, used, clean, points, steps) {
        for (let k = from; k < list.length; k++) {
          const a = list[k], table = a.i < 0 ? 0 : 1 << a.i;
          if ((used & table) || (mask & a.mask)) continue;
          const bits = mask | a.mask, pure = clean || a.clean, pts = points + a.points;
          if (!exact && bits === (1 << h.length) - 1) continue;
          const key = bits + (pure ? 8192 : 0) + (used | table) * 16384;
          if (best.get(key) >= pts) continue;
          best.set(key, pts);
          const path = [...steps,a];
          if ((!must || bits & must) && (!exact || bits === (1 << h.length) - 1) &&
              (exact || open || (pure && pts >= S.o.opening))) {
            const pick = h.filter((c,i) => bits & (1 << i));
            out.push({ type: 'lay', pick, points: pts, pure, steps: path });
          }
          if (path.length < limit) visit(k+1,bits,used | table,pure,pts,path);
        }
      }
      visit(0,0,0,false,0,[]);
      return out;
    }
    function check(S, pick) {
      if (S.phase !== 'play' || !pick?.length || new Set(pick).size !== pick.length || pick.some((c) => !hand(S).includes(c))) return { error: 'invalid' };
      if (S.must >= 0 && !pick.includes(S.must)) return { error: S.swap ? 'reuse' : 'use' };
      if (pick.length === hand(S).length) return { error: 'keepCard' };
      const choices = plans(S, pick, true);
      const score = (a) => (!opened(S) && a.pure ? 1000 : 0) + a.points - a.steps.length / 100;
      const plan = choices.sort((a,b) => score(b) - score(a))[0];
      if (!plan) return { error: 'invalid' };
      if (!opened(S) && !plan.pure) return { error: 'pure', points: plan.points };
      if (!opened(S) && plan.points < S.o.opening) return { error: 'short', points: plan.points };
      return plan;
    }
    function additions(S,c,i) {
      const m = S.table[i], h = hand(S);
      if (!m || !opened(S) || S.phase !== 'play' || !h.includes(c) || S.swap ||
          (S.must >= 0 && S.must !== c) || (wild(c) && !m.set && m.owner !== S.turn)) return [];
      return extensions(m,c).filter(({swap,group}) => {
        if (swap == null) return h.length > 1;
        const table = S.table.slice(); table[i] = group;
        return plans({ ...S, table, swap: true, must: swap }, h.map((x) => x === c ? swap : x)).length;
      });
    }
    const discards = (S) => S.phase === 'play' && S.must < 0 ? hand(S).slice() : [];
    function canTake(S) {
      if (S.phase !== 'draw' || !S.pile.length || hand(S).length === 1) return false;
      const c = S.pile.at(-1), hands = S.hand.slice(); hands[S.turn] = [...hand(S),c];
      const trial = { ...S, hand: hands, must: c, phase: 'play' };
      return S.table.some((m,i) => additions(trial,c,i).length) || !!plans(trial,hand(trial)).length;
    }
    function play(S,a) {
      const p = S.turn, h = hand(S), c = a.c, drop = (x) => h.splice(h.indexOf(x),1);
      const put = (m,owner) => split(m).map((g) => ({ ...g, owner }));
      function replace(i,m) {
        const [first,...rest] = put(m,S.table[i].owner);
        S.table[i] = first; S.table.push(...rest);
      }
      if (S.phase === 'draw') {
        if (a.type === 'take' && canTake(S)) {
          S.must = S.pile.pop(); h.push(S.must); S.log.push([p,S.must,true]);
        } else if (a.type === 'draw' && S.stock.length) {
          h.push(S.stock.pop());
          if (!S.stock.length) { S.cycles = (S.cycles || 0) + 1; S.stock = shuffle(S.pile.splice(0)); }
        } else return false;
        S.phase = 'play'; return true;
      }
      if (S.phase !== 'play') return false;
      if (a.type === 'lay') {
        const plan = check(S,a.pick);
        if (plan.error) return false;
        for (const [k,step] of plan.steps.entries()) {
          if (step.add || step.group.set || step.group.as < 0 || !a.as) continue;
          const declared = spec.meld(step.group.cards).find((g) => g.as === a.as[k]);
          if (!declared || declared.points !== step.group.points) return false;
          step.group = declared;
        }
        if (!opened(S)) S.sec = !S.table.length ? p : -1;
        S.open[p] = true; plan.pick.forEach(drop);
        for (const { i,group,add,rest } of plan.steps) {
          if (rest) replace(i,rest);
          if (add) replace(i,group); else S.table.push(...put(group,p));
        }
        S.must = -1; S.swap = false;
      } else if (a.type === 'add') {
        const opt = additions(S,c,a.i)[a.option || 0]; if (!opt) return false;
        replace(a.i,opt.group); drop(c); S.must = opt.swap ?? -1; S.swap = S.must >= 0;
        if (S.swap) h.push(S.must);
      } else if (a.type === 'discard' && discards(S).includes(c)) {
        drop(c); S.pile.push(c); S.log.push([p,c,false]); S.turns++;
        if (!h.length || S.cycles >= 3) {
          const closer = h.length ? -1 : p, sec = closer >= 0 && S.sec === p;
          const pts = S.hand.map((cards,i) => !S.active.includes(i) ? 0 : i === closer ? sec ? -50 : -20 : S.open[i] ? sum(cards,penalty) : 100);
          S.totals = S.totals.map((v,i) => v + pts[i]);
          const left = S.o.target ? survivors(S) : closer >= 0 ? [p] : S.active;
          S.phase = 'done'; S.result = { pts, closer, sec, left };
        } else {
          S.sec = -1; S.turn = next(S,p); S.phase = 'draw';
          if (!S.stock.length) S.stock = shuffle(S.pile.splice(0));
        }
      } else return false;
      return true;
    }
    const mind = { size: spec.size, hand, opened, enough: (S,points,clean) => clean && points >= S.o.opening,
      list: (h) => groups(h).filter(({ m }) => m.cards.length < 6).map(({ mask, m }) => ({ mask, n: m.cards.length, points: frenchPoints(m).points, clean: !m.set && m.as < 0 })) };
    function choose(S,level,control = '') {
      const h = hand(S), p = S.turn, hard = level === 3, easy = level === 1, q = next(S,p);
      const near = S.active.some((i) => i !== p && S.hand[i].length <= 4);
      if (S.phase === 'draw') {
        const c = S.pile.at(-1), take = canTake(S) && (!easy || h.length < 3 || rand() < .5);
         
        if (take && hard && opened(S) && !wild(c) && S.table.some((m) => extensions(m,c).some((a) => a.swap == null)) &&
            !plans({ ...S, must: c }, [...h,c]).length) return { type: 'draw' };
        return { type: take ? 'take' : 'draw' };
      }
      const list = plans(S,h), moves = [];
      if (opened(S)) for (const c of h) for (let i = 0; i < S.table.length; i++) {
        const opt = additions(S,c,i)[0];
        if (!opt) continue;
        const a = { type: 'add', i, c };
        if (opt.swap != null) return a;
        moves.push(a);
      }
      let best, top = -Infinity;
      for (const a of list) {
        const score = hard ? a.pick.length * 100 + a.points - 20 * a.pick.filter(wild).length : a.points;
        if (score > top) { top = score; best = a; }
      }
      const wait = hard && control !== 'hold' && !near && !S.table.length && best && h.length - best.pick.length > 6;
      const sees = !easy || S.must >= 0 || new Set([...moves.map((a) => a.c), ...(best?.pick || [])]).size >= h.length - 1 || rand() < .6;
      if (best && sees && (S.must >= 0 || !wait)) return { type: 'lay', pick: best.pick };
      if (moves.length && sees) return moves.find((a) => !wild(a.c)) || moves[0];
      if (easy) return { type: 'discard', c: careless(h, natural(h), wild, 0) };
      const save = new Set(best?.pick), live = Array(52).fill(2), outs = new Map();
      if (hard) {
        for (const c of [...h,...S.pile,...cards(S.table)]) if (!wild(c)) live[face(c)]--;
        const ready = groups(h).map((g) => g.m).filter((m) => m.as < 0);
        const need = !opened(S) && !ready.some((m) => !m.set);
        for (const m of ready) for (const c of m.cards) save.add(c);
        for (const c of h) for (const x of h) if (x > c && link(c,x)) {
          for (const m of meld([c,x,104])) {
            const gain = live[m.as] * (1 + m.points / 30) * (need && !m.set && control !== 'pure' ? 3 : 1);
            for (const y of [c,x]) outs.set(y,(outs.get(y) || 0) + gain);
          }
        }
      }
      let discard, low = Infinity;
      const seen = S.log.filter(([i,,take]) => i === q && take).slice(-3);
       
      const soon = hard && !opened(S) && !best ? outlook(mind,S,h,futures(mind,S),range(ahead + 2)) : [];
      for (const [k,c] of h.entries()) {
         
        const paired = h.some((x) => link(c,x) >= 3);
        let cost = wild(c) ? 1000 : hard ? (twin(h,c) ? -3 : outs.get(c) || 0) + (save.has(c) ? 50 : 0) + 20 * (soon[k] || 0) :
          control === 'links' ? sum(h,(x) => link(c,x)) : paired ? 4 : 0;
        if (hard && control !== 'watch') cost += sum(seen,([,x]) => link(c,x)) + (S.open[q] && S.table.some((m) => extensions(m,c).length) ? 3 : 0);
        cost -= penalty(c) * (opened(S) && near ? 1 : .15);
        if (cost < low) { low = cost; discard = c; }
      }
      return { type: 'discard', c: discard };
    }
    const offer = (S) => plans(S,hand(S)).sort((a,b) => b.pick.length - a.pick.length || b.points - a.points)[0]?.pick;
    const frees = (S,c,i) => extensions(S.table[i],c).some((a) => a.swap != null);
    return { spec, start, play, choose, check, additions, frees, discards, canTake, next, offer, choices: S => plans(S,hand(S)) };
  }

  function engine(spec) {
    const { wild, value, attach, groups, reserve, opening } = spec;
    const next = (S, p) => spec.reverse ? S.active.findLast((q) => q < p) ?? S.active.at(-1) : S.active.find((q) => q > p) ?? S.active[0];
    const hand = (S) => S.hand[S.turn], opened = (S) => S.open[S.turn];
    function start(o = {}, prev) {
      const opts = { ...spec.defaults, ...o }, seats = range(opts.players), active = prev ? prev.result.left : seats;
      const dealer = prev ? next({ active }, prev.dealer) : Math.floor(rand() * active.length);
      const S = { o: opts, active, dealer, hand: seats.map(() => []), open: seats.map(() => false), totals: prev ? prev.totals.slice() : seats.map(() => 0),
        stock: shuffle(range(spec.size)), pile: [], table: [], log: [], turns: 0, phase: 'draw', must: -1 };
      S.turn = next(S, dealer);
      for (let i = 0, p = S.turn; i < spec.deal * active.length; i++, p = next(S, p)) S.hand[p].push(S.stock.pop());
      if (!spec.first && !spec.bare) S.pile.push(S.stock.pop());
      spec.setup?.(S, prev); return S;
    }
    if (spec.rules) return spec.rules(spec, start, next, hand);
     
    function plans(h, limit = h.length, exact = false) {
      const list = groups(h), best = new Map(), full = (1 << h.length) - 1;
      function visit(mask, n, pts, path, from) {
        for (let i = from; i < list.length; i++) {
          const { mask: bits, m } = list[i], count = n + m.cards.length;
          if ((mask & bits) || count > limit) continue;
          const key = mask | bits, points = pts + m.points, old = best.get(key);
          if (old && old.points >= points) continue;
          const sets = [...path, m]; best.set(key, { sets, points, count, mask: key });
          if (count + 3 <= limit) visit(key, count, points, sets, i + 1);
        }
      }
      visit(0, 0, 0, [], 0);
      return exact ? best.get(full) : [...best.values()];
    }
    function check(S, pick) {
      if (S.phase !== 'play' || !pick.every((c) => hand(S).includes(c)) || new Set(pick).size !== pick.length) return { error: 'invalid' };
      if (S.must >= 0 && !pick.includes(S.must)) return { error: 'use' };
      const left = hand(S).length - pick.length;
      if (left < reserve(S)) return { error: left ? 'first' : 'keepCard' };
      const plan = plans(pick, pick.length, true);
      if (!plan) return { error: 'invalid' };
      return !opened(S) && plan.points < opening ? { error: 'short', points: plan.points } : plan;
    }
    function additions(S, c, i) {
      if (S.phase !== 'play' || !opened(S) || !hand(S).includes(c) || (S.must >= 0 && S.must !== c) || !S.table[i]) return [];
      return attach(S.table[i], c).filter((a) => a.swap != null || hand(S).length > reserve(S));
    }
    function discards(S) {
      if (S.phase !== 'play' || S.must >= 0 || hand(S).length < reserve(S)) return [];
      if (opened(S)) return hand(S).slice();
      const legal = hand(S).filter((c) => spec.before(S, c));
       
      if (legal.length || choices(S).length) return legal;
      return hand(S).filter((c) => !wild(c));
    }
    function choices(S) {
      const h = hand(S), bit = S.must < 0 ? 0 : 1 << h.indexOf(S.must);
      return plans(h, h.length - reserve(S)).filter((p) => (!bit || (p.mask & bit)) && (opened(S) || p.points >= opening));
    }
    function pickupChoices(S) {
      let list = choices(S);
      if (S.must < 0) return list;
       
       
      for (let i = 0; list.some(x => x.sets[i]); i++) {
        list = list.flatMap(plan => {
          const m = plan.sets[i];
          if (!m || m.as < 0) return [plan];
          return meld(m.cards).map(g => {
            const sets = plan.sets.slice(); sets[i] = g;
            return {...plan, sets, points: plan.points - m.points + g.points};
          }).filter(x => opened(S) || x.points >= opening);
        });
      }
      return list;
    }
    function canTake(S) {
      if (S.phase !== 'draw' || !S.pile.length || (!opened(S) && !S.o.early)) return false;
      const c = S.pile.at(-1), h = [...hand(S), c], left = h.length - reserve(S);
      if (opened(S) && S.table.some((m) => attach(m, c).some((a) => a.swap != null || left >= 1))) return true;
      if (left < 3) return false;
      return plans(h, left).some((p) => (p.mask & (1 << (h.length - 1))) && (opened(S) || p.points >= opening));
    }
    function play(S, a) {
      const h = hand(S), p = S.turn, c = a.c, drop = (x) => h.splice(h.indexOf(x), 1);
      if (S.phase === 'draw') {
        if (a.type === 'take' && canTake(S)) {
          S.must = S.pile.pop(); h.push(S.must); S.log.push([p, S.must, true]);
        } else if (a.type === 'draw' && S.stock.length) {
          h.push(S.stock.pop());
          if (!S.stock.length) S.stock = shuffle(S.pile.splice(0));
        } else return false;
        S.phase = 'play'; return true;
      }
      if (S.phase !== 'play') return false;
      if (a.type === 'lay') {
        const used = cards(a.sets);
        if (!used.length || new Set(used).size !== used.length || used.some((x) => !h.includes(x)) ||
          (S.must >= 0 && !used.includes(S.must)) || h.length - used.length < reserve(S)) return false;
        const valid = a.sets.map((m) => spec.meld(m.cards).find((g) => g.as === m.as && g.cards.every((x, i) => x === m.cards[i])));
        if (valid.includes(undefined) || (!opened(S) && sum(valid, (m) => m.points) < opening)) return false;
        S.open[p] = true; used.forEach(drop); S.table.push(...valid); S.must = -1;
      } else if (a.type === 'add') {
        const opt = additions(S, c, a.i)[a.option || 0]; if (!opt) return false;
        S.table[a.i] = opt.group; drop(c); if (opt.swap != null) h.push(opt.swap); S.must = -1;
      } else if (a.type === 'discard' && discards(S).includes(c)) {
        drop(c); S.pile.push(c); S.log.push([p, c, false]); S.turns++;
        if (h.length && spec.blocked(S)) {
          S.phase = 'done'; S.result = { pts: S.hand.map(() => 0), left: S.active, closer: -1 };
        } else if (!h.length) {
          close(S);
        } else {
          if (!S.stock.length) S.stock = shuffle(S.pile.splice(0));
          S.turn = next(S, p); S.phase = 'draw';
        }
      } else return false;
      return true;
    }

    function close(S) {
      S.phase = 'done';
      const pts = spec.score(S);
      S.totals = S.totals.map((v, i) => v + pts[i]);
      const left = S.o.target ? S.active.filter(q => S.totals[q] < S.o.target) : [S.turn];
      S.result = { pts, left, closer: S.turn };
      if (S.o.reentry && left.length > 1 && left.length < S.active.length) {
        const highest = Math.max(...left.map(q => S.totals[q]));
        const reentered = S.active.filter(q => !left.includes(q));
        for (const q of reentered) S.totals[q] = highest;
        S.result.reentered = reentered;
        S.result.left = S.active;
      }
    }

    const mind = { size: spec.size, value, opened, hand, next, discards, play, rich: 60, list: (h) => groups(h).map(({ mask, m }) => ({ mask, n: m.cards.length, points: m.points })),
      enough: (S, points) => points >= opening, fits: (S, c) => S.table.some((m) => attach(m, c).length),
      moves: (S) => [...hand(S).flatMap((c) => S.table.flatMap((m, i) => additions(S, c, i).length ? [{ type: 'add', i, c }] : [])),
        ...choices(S).sort((a, b) => b.count - a.count || b.points - a.points).slice(0, opened(S) ? 3 : 6).map(({ sets }) => ({ type: 'lay', sets }))] };
     
    function choose(S, level, hold = true) {
      const h = hand(S), p = S.turn, hard = level === 3, easy = level === 1, q = next(S, p);
      const near = S.active.some((i) => i !== p && S.hand[i].length <= 4);
      const fits = (c) => S.table.some((m) => attach(m, c).length);
      if (S.phase === 'draw') {
        const c = S.pile.at(-1), take = canTake(S) && (!easy || h.length < 3 || rand() < .5);
         
        if (take && hard && h.length > 1 && opened(S) && !wild(c) && fits(c) && !S.table.some((m) => m.as === face(c))) {
          if (!groups([...h, c]).some((g) => g.m.cards.includes(c) && g.m.cards.length <= h.length)) return { type: 'draw' };
        }
        return { type: take ? 'take' : 'draw' };
      }
      const last = hard && opened(S) && ending(mind, S);
      if (last) return last;
      const legal = discards(S), forced = !legal.length, moves = [];
      if (opened(S)) for (const c of h) for (let i = 0; i < S.table.length; i++) {
        const opts = additions(S, c, i);
        if (opts.length) {
          const a = { type: 'add', i, c };
          if (opts[0].swap != null) return a;
          moves.push(a);
        }
      }
      const list = choices(S);
      let best, top = -Infinity;
      for (const plan of list) {
        const score = hard ? plan.count * 100 + plan.points - sum(plan.sets, (m) => m.as >= 0 ? 20 : 0) : plan.points;
        if (score > top) { top = score; best = plan; }
      }
      const leave = h.length - (best?.count || 0);
       
      const wait = hard && hold && !forced && !near && !opened(S) && leave > 7 && best?.sets.every((m) => m.as >= 0) && !S.active.some((i) => S.open[i]);
      const first = hard && best && !wait && ending(mind, S);
      if (first) return first;
       
      const sees = !easy || forced || new Set([...moves.map((a) => a.c), ...(best ? cards(best.sets) : [])]).size >= h.length - 1 || rand() < .6;
      if (best && !wait && sees) return { type: 'lay', sets: best.sets };
      if (moves.length && sees) return moves.find((m) => !wild(m.c)) || moves[0];
      if (easy) return { type: 'discard', c: careless(legal, natural(h)) };
       
      const soon = hard && !best ? outlook(mind, S, h, futures(mind, S), range(ahead + 2)) : [], keep = new Set(best ? cards(best.sets) : []);
      const price = near ? 1.2 : S.active.some((i) => S.open[i]) ? .8 : .26;
      if (hard && !best) groups(h).map((g) => g.m).sort((a, b) => b.points - a.points)[0]?.cards.forEach((c) => keep.add(c));
      let low = Infinity, discard;
      h.forEach((c, i) => {
        if (!legal.includes(c)) return;
        let cost = (wild(c) ? 80 : 0) + (fits(c) ? hard ? 9 : 15 : 0);
        if (hard) {
          cost += (twin(h, c) ? -3 : sum(h, (x) => link(c, x))) + (keep.has(c) ? 50 : 0) + 5 * (soon[i] || 0) - price * value(c);
          for (const [seat, x, took] of S.log) {
            if (seat === q) cost += (took ? .25 : -.1) * link(c, x);
            if (!took && face(x) === face(c)) cost -= .5;
          }
        } else cost += Math.max(...h.map((x) => link(c, x))) * 3 - value(c);
        if (cost < low) { low = cost; discard = c; }
      });
      return { type: 'discard', c: discard };
    }
    return { spec, start, play, choose, canTake, discards, check, additions, next, close, choices: pickupChoices };
  }
   
  function missing(a, b, seen) {
    if (rk(a) === rk(b)) {
      let n = 0;
      for (let x = rk(a); x < 52; x += 13) if (!seen.has(x)) n++;
      return n;
    }
    if (su(a) !== su(b)) return 0;
    const x = Math.min(a,b), y = Math.max(a,b);
    if (y - x === 2) return +!seen.has(x + 1);
    if (y - x !== 1) return 0;
    return +(rk(x) > 0 && !seen.has(x - 1)) + +(rk(y) < 12 && !seen.has(y + 1));
  }
   
   
  function ginRules() {
    const search = typeof MeldSearch === 'undefined' ? require('./meld-search.js') : MeldSearch;
    const value = (c) => Math.min(10, rk(c) + 1), order = (a, b) => a - b;
    function split(h, on = [], drops = false, defender) {
      const at = new Int32Array(52), ranks = new Int32Array(13), list = [];
      const read = (mask) => h.filter((c, i) => mask & (1 << i));
      function add(mask, onto = -1) {
        let points = 0;
        for (let m = mask; m; m &= m - 1) points += value(h[31 - Math.clz32(m & -m)]);
        list.push({ mask, points, onto });
      }
      for (let i = 0; i < h.length; i++) {
        const c = h[i]; at[c] = 1 << i; ranks[rk(c)] |= 1 << i;
      }
      for (const c of h) {
        let mask = at[c];
        for (let x = c + 1; at[x] && rk(x); x++) {
          mask |= at[x]; if (x >= c + 2) add(mask);
        }
      }
      for (const m of ranks) {
        const two = m & (m - 1), three = two & (two - 1);
        if (!three) continue;
        add(m);
        if (three & (three - 1)) for (let b = m; b; b &= b - 1) add(m ^ (b & -b));
      }
      on.forEach((g, i) => {
        if (rk(g[0]) === rk(g[1])) {
          if (ranks[rk(g[0])]) add(ranks[rk(g[0])], i);
          return;
        }
        for (const d of [-1, 1]) {
          const end = d < 0 ? g[0] : g.at(-1);
          let mask = 0;
          for (let x = end + d; at[x] && su(x) === su(end); x += d) add(mask |= at[x], i);
        }
      });
      const reply = defender && (groups => split(defender, groups.map(g => read(g.mask).sort(order))).count);
      const {best,count,scores,loose} = search(h,list,value,drops,reply);
      const melds = [], laid = [];
      let used = 0;
      for (const { mask, onto } of best) {
        const group = read(mask).sort(order); used |= mask;
        if (onto < 0) melds.push(group); else laid.push({ onto, group });
      }
      return { count, melds, laid, dead: read(~used), scores, loose };
    }
    const spec = { wild: () => false, value, defaults: { target: 100, knock: 10 } };
    function start(o = {}, prev) {
      let dealer = prev?.result.winner ?? prev?.dealer;
      if (dealer == null) {
        let a, b;
        do { a = Math.floor(rand() * 52); b = Math.floor(rand() * 52); } while (rk(a) === rk(b));
        dealer = rk(a) < rk(b) ? 0 : 1;
      }
      const stock = shuffle(range(52)), hand = [[], []], turn = 1 - dealer;
      for (let i = 0; i < 20; i++) hand[(turn + i) % 2].push(stock.pop());
      const first = stock.pop();
      return { o: { ...spec.defaults, ...o }, dealer, turn, stock, hand, first, pile: [first], phase: 'first', single: -1,
        active: [0,1], open: [false,false], table: [], turns: 0, log: [], totals: prev?.totals.slice() || [0,0], boxes: prev?.boxes.slice() || [0,0] };
    }
    const limit = (S) => S.o.knock < 0 ? value(S.first) : S.o.knock;
    const double = (S) => S.o.knock < 0 && !su(S.first);
    const canTake = (S) => (S.phase === 'first' || S.phase === 'draw') && !!S.pile.length;
    const discards = (S) => S.phase === 'play' ? S.hand[S.turn].filter((c) => c !== S.single) : [];
    function finish(S, closer, big = false) {
      const p = S.turn, q = 1 - p, hands = [];
      hands[p] = split(S.hand[p], [], false, closer >= 0 && S.hand[q]);
      const gin = closer >= 0 && !hands[p].count;
      hands[q] = split(S.hand[q], gin || closer < 0 ? [] : hands[p].melds);
      const pts = [0,0], game = [0,0], line = [0,0];
      S.phase = 'done';
      const result = S.result = { closer, hands, pts, game, line, left: S.active };
      if (closer < 0) return;
      const diff = hands[q].count - hands[p].count, under = !gin && diff <= 0, winner = under ? q : p;
      const bonus = big ? 31 : gin ? 20 : under ? 10 : 0;
      Object.assign(result, { winner, gin, big, under, bonus });
      pts[winner] = (Math.abs(diff) + bonus) * (double(S) ? 2 : 1);
      S.totals[winner] += pts[winner]; S.boxes[winner]++;
      if (S.totals[winner] < S.o.target) return;
      result.left = [winner];
      if (S.o.target) {
        game[winner] = S.totals[1 - winner] ? 100 : 200;
        for (const i of S.active) S.totals[i] += game[i] + (line[i] = 20 * S.boxes[i]);
      }
    }
    function play(S, { type, c }) {
      const p = S.turn, h = S.hand[p], top = S.pile.at(-1);
      if (type === 'pass' && S.phase === 'first') {
        S.log.push([p, top, false]); S.turn = 1 - p;
        if (p === S.dealer) S.phase = 'forced';
      } else if (type === 'take' && canTake(S)) {
        S.log.push([p, top, true]); h.push(S.single = S.pile.pop()); S.phase = 'play';
      } else if (type === 'draw' && (S.phase === 'draw' || S.phase === 'forced') && S.stock.length > 2) {
        if (S.phase === 'draw') S.log.push([p, top, false]);
        h.push(S.stock.pop()); S.single = -1; S.phase = 'play';
      } else if (type === 'big' && S.phase === 'play' && !split(h).count) {
        finish(S, p, true);
      } else if ((type === 'discard' || type === 'knock') && discards(S).includes(c)) {
        if (type === 'knock' && split(h.filter((x) => x !== c)).count > limit(S)) return false;
        h.splice(h.indexOf(c), 1); S.pile.push(c); S.turns++;
        if (type === 'knock') finish(S, p);
        else if (S.stock.length === 2) finish(S, -1);
        else { S.log.push([p, c, false]); S.turn = 1 - p; S.phase = 'draw'; }
      } else return false;
      return true;
    }

     
     
    function choose(S, level, control = '') {
      if (S.phase === 'forced') return { type: 'draw' };
      const p = S.turn, drawing = S.phase !== 'play', top = S.pile.at(-1);
      const h = drawing ? [...S.hand[p], top] : S.hand[p], held = drawing ? top : S.single;
      const plan = split(h, [], true), { scores, loose } = plan, easy = level === 1, hard = level >= 3;
      const skip = { type: S.phase === 'first' ? 'pass' : 'draw' };
      if (!plan.count) return { type: drawing ? 'take' : 'big' };
      let low = Infinity, best;
      for (let i = 0; i < h.length; i++) if (h[i] !== held && scores[i] < low) { low = scores[i]; best = i; }
      if (low <= limit(S) && (!hard || control === 'early' || low <= Math.max(2, 24 - S.turns * .5))) {
        return drawing ? { type: 'take' } : { type: 'knock', c: h[best] };
      }
      if (drawing) {
        const before = scores.at(-1);
        if (easy && rand() < .5) return skip;
        const melded = !(loose[best] & (1 << (h.length - 1)));
        return ((!hard && low < before - 2) || (melded && low <= before)) ? { type: 'take' } : skip;
      }
      if (easy) {
        const pool = plan.dead.filter((c) => c !== held);
        if (pool.length) best = h.indexOf(careless(pool, []));
      }
      if (!hard) return { type: 'discard', c: h[best] };
      const seen = new Set(h), known = new Set(), left = new Set();
      for (const [seat, c, took] of S.log) {
        seen.add(c);
        if (seat === p) continue;
        if (took) known.add(c);
        else { left.add(c); known.delete(c); }
      }
      const close = (a, b) => rk(a) === rk(b) || (su(a) === su(b) && Math.abs(a - b) <= 2);
      let cost = Infinity;
      for (let i = 0; i < h.length; i++) {
        const c = h[i]; if (c === held) continue;
        let risk = 0, links = 0;
        if (control !== 'risk') {
          for (const x of known) if (close(c,x)) risk += 3;
          for (const x of left) if (close(c,x)) risk -= .375;
        }
        if (control !== 'pairs') for (let b = loose[i]; b; b &= b - 1) {
          const x = h[31 - Math.clz32(b & -b)];
          for (let k = b & (b - 1); k; k &= k - 1) links += missing(x, h[31 - Math.clz32(k & -k)], seen);
        }
        let v = scores[i] + risk - links * (S.turns < 10 ? 1.5 : .75);
         
         
        if (level===4 && scores[i]<=low+4) {
          const next=h.slice();
          let outs=0;
          for (let x=0;x<52;x++) if (!seen.has(x) && h.some(y=>y!==c && close(x,y))) {
            next[i]=x;
            const after=split(next,[],true);
            if (!after.count || Math.min(...after.scores)<=limit(S)) outs++;
          }
          v-=outs*.8;
        }
        if (v < cost) { cost = v; best = i; }
      }
      return { type: 'discard', c: h[best] };
    }
    return { spec, start, split, limit, double, canTake, discards, play, choose };
  }
   
  function canastaRules(foot = false) {
     
    const wild = foot ? c => c >= 260 : c => c >= 104 && c < 110, matta = c => wild(c) || rk(c) === 1;
    const red = (c) => !wild(c) && rk(c) === 2 && su(c) % 2 === 1;
    const value = (c) => foot && red(c) ? 100 : wild(c) ? 50 : rk(c) < 2 ? 20 : rk(c) < 7 ? 5 : 10;
     
     
    const natural = c => !matta(c) && rk(c)!==2;
    const clean = m => m.rank===1 ? [0,6].includes(m.cards.slice(0,7).filter(wild).length) : !m.cards.some(matta);
    function bonus(m,italian=false) {
      if(m.cards.length<7) return 0;
      if(italian && m.rank===1) return !clean(m)?2000:m.cards.slice(0,7).some(wild)?5000:3000;
      if(italian && m.rank===0) return clean(m)?1000:500;
      return m.cards.some(matta)?300:500;
    }
    function categories(groups) {
      const completed=groups.filter(m=>m.cards.length>=7);
      const pure=completed.filter(clean).length;
      return [pure,completed.length-pure];
    }
    function italianScore(S,t,groups,n,closer) {
      const [pure,mixed]=categories(groups);
      const extra=mixed && pure && pure+mixed>=5 ? pure>=5?2000:1000 : 0;
      const reds=n*(n>=4?200:100)*(pure?mixed?1:0:mixed?-1:-2);
      const left=sum(S.hand.filter((_,p)=>team(p)===t).flat(),value);
      return [sum(cards(groups),value),sum(groups,m=>bonus(m,true))+extra,reds,
        closer>=0 && team(closer)===t?300:0,-left*(groups.length?1:2)];
    }
    const locked=S=>(find(S,1)?.cards.length??7)<7;
     
     
    function italianCheck(S,h,to) {
      const need=minimum(S), points=sum(h,value), bad={error:'invalid'};
      if((S.phase==='draw')!==!!need || !h.length || h.some(c=>!matta(c) && !natural(c))) return bad;
      if(need===50 && h.some(matta)) return {error:'pureOnly'};
      const a=buckets(h), w=a[1], sets=[], all=S.table.filter(m=>own(S,m)).slice();
      const ranks=range(13).filter(r=>r!==1 && a[r].length);
      if(to!=null && ranks.some(r=>r!==to)) return bad;
      if(!ranks.length) ranks.push(to??1);
       
       
      if(need && ranks[0]!==1 && w.length>=3 && ranks.every(r=>a[r].length>=3)) ranks.push(1);
      const wildOnly=ranks[0]===1;
      if(!wildOnly && w.length && locked(S)) return {error:'wildFirst'};
       
       
      for(const r of ranks) {
        const old=find(S,r)?.cards||[];
        if(r!==1 && old.length+a[r].length<3) {
          if(old.length+a[r].length!==2 || !w.length) return bad;
          a[r].push(w.shift());
        }
      }
      for(const rank of ranks) {
        const old=find(S,rank), before=old?.cards||[], added=a[rank];
        if(rank!==1 && !ranks.includes(1) && before.length<7) {
          const g=before.concat(added), k=g.filter(matta).length;
          added.push(...w.splice(0,Math.max(0,Math.min(2,g.length-k-1)-k)));
        }
        const merged={rank,cards:before.concat(added)};
        if(merged.cards.length<3) return bad;
        sets.push({rank,cards:added});
        if(old) all.splice(all.indexOf(old),1);
        all.push(merged);
      }
      if(!ranks.includes(1) && w.length) return bad;
      if(points<need) return {error:'short',points};
      if(S.phase==='play') {
        const rest=hand(S).filter(c=>!h.includes(c));
        if(!rest.length) return {error:'stay'};
        if(all.some(m=>m.rank===1 && m.cards.length<7) && (rest.length===1 || rest.every(matta))) return {error:'wildFirst'};
        if(rest.length===1 && (!natural(rest[0]) || !categories(all).every(Boolean))) return {error:'closeBoth'};
      }
      return {type:'lay',sets,points,to};
    }
    function italianPickup(S,chosen,top,r) {
      if(minimum(S)) return {error:'openFirst'};
      const n=frozen(S)?3:2, pair=chosen?.length?chosen:hand(S).filter(c=>natural(c) && rk(c)===r).slice(0,n);
      if(pair.length!==n || new Set(pair).size!==n || pair.some(c=>!hand(S).includes(c) || !natural(c) || rk(c)!==r))
        return {error:n===3?'triple':'pair'};
       
       
      if(hand(S).length===n) {
        const visible=S.pile.slice(S.buried||0,-1);
        const possibleReds=6-S.red[0].length-S.red[1].length-visible.filter(red).length;
        if(!visible.some(c=>!red(c)) && !(S.buried>possibleReds)) return {error:'stay'};
      }
      const group=[top,...pair];
      return {sets:[{rank:r,cards:group}],points:sum(group,value)};
    }
    function italianPlay(S,a) {
      const h=hand(S), p=S.turn, t=side(S);
      function advance() {
        if(S.stock.length<2) finish(S);
        else { S.turn=(p+1)%4; S.phase='draw'; S.turns++; }
      }
      function add(sets) {
        for(const m of sets) {
          const old=find(S,m.rank);
          if(old) old.cards.push(...m.cards);
          else S.table.push({...m,team:t});
          for(const c of m.cards) if(h.includes(c)) h.splice(h.indexOf(c),1);
        }
      }
      if(a.type==='lay' && a.sets?.length) {
        const g=cards(a.sets);
        if(new Set(g).size!==g.length || !g.every(c=>h.includes(c))) return false;
        const plan=italianCheck(S,g,a.to);
        if(plan.error) return false;
        add(plan.sets);
        S.open[p]=true;
        return true;
      }
      if(S.phase==='draw') {
        const take=a.type==='take';
        if(take) {
          const plan=pickup(S,a.chosen);
          if(plan.error) return false;
          S.pile.pop();
          for(const c of S.pile) (red(c)?S.red[t]:h).push(c);
          S.pile=[]; S.buried=0;
          add(plan.sets);
        } else if(a.type!=='draw') return false;
        S.phase='play';
        delete S.noDiscard;
        for(let n=take?1:2;n;) {
          if(!S.stock.length) { finish(S); S.result.end='lastRed'; break; }
          const c=S.stock.pop();
          if(red(c)) S.red[t].push(c);
          else { h.push(c); n--; }
        }
         
         
        if(!S.result && locked(S) && h.every(matta) && find(S,1).cards.length+h.length<9) {
          S.noDiscard=true;
          advance();
        }
        return true;
      }
      if(a.type!=='discard' || !discards(S).includes(a.c)) return false;
      S.pile.push(a.c); h.splice(h.indexOf(a.c),1);
      if(!h.length) finish(S,p);
      else advance();
      return true;
    }
    function italianChoice(S,level) {
      const h=hand(S), a=buckets(h), need=minimum(S), hard=level===3, easy=level===1;
      const ranks=range(13).filter(r=>r!==1 && r!==2 && a[r].length);
      const w=a[1].slice().sort((x,y)=>value(y)-value(x));
      if(S.phase==='draw') {
        if(need) {
          const g=ranks.filter(r=>a[r].length>=3).flatMap(r=>a[r]);
          if(need>50) {
            for(const r of ranks) if(a[r].length===2 && w.length) g.push(...a[r],w.shift());
            while(w.length && sum(g,value)<need) g.push(w.shift());
          }
          const open=italianCheck(S,g);
          if(!open.error && (!easy || rand()<.7)) return open;
          if(need>50 && a[1].length>=3) {
            const separate=italianCheck(S,ranks.filter(r=>a[r].length>=3).flatMap(r=>a[r]).concat(a[1]));
            if(!separate.error) return separate;
          }
        }
        return {type:canTake(S) && (!easy || rand()<.45)?'take':'draw'};
      }
      if(!need) {
        const wildCount=find(S,1)?.cards.length||0;
        if(w.length && (locked(S) || !easy && wildCount+w.length>=7)) {
          for(let n=w.length;n;n--) {
            const m=italianCheck(S,w.slice(0,n));
            if(!m.error) return m;
          }
        }
        const [pure,mixed]=categories(S.table.filter(m=>own(S,m)));
        const saveClean=m=>hard && !pure && mixed && S.stock.length>10 && m && clean(m) && m.cards.length>=5;
        const count=r=>(find(S,r)?.cards.length||0)+a[r].length;
        ranks.sort((r,q)=>count(q)-count(r));
        for(const r of ranks) {
          const old=find(S,r)?.cards||[], total=count(r);
          const add=saveClean(find(S,r))?0:total===2?1:total>=5 && total<7?7-total:0;
          if(hard && total<5 && S.stock.length>10 && !old.length && h.length<16 && r!==0) continue;
          for(let n=a[r].length;n;n--) {
            for(let k=Math.min(w.length,add);k>=0;k--) {
              const m=italianCheck(S,a[r].slice(0,n).concat(w.slice(0,k)),r);
              if(!m.error) return m;
            }
          }
        }
        if(w.length) {
          for(const m of S.table) if(own(S,m) && m.rank!==1 && m.cards.length>=5 && m.cards.length<7 && !saveClean(m)) {
            const plan=italianCheck(S,w.slice(0,Math.min(2,7-m.cards.length)),m.rank);
            if(!plan.error) return plan;
          }
        }
      }
      const list=discards(S);
      const cost=c=>matta(c)?100+value(c):rk(c)===2?-30:
        12*a[rk(c)].length+(rk(c)===0?10:0)+(hard && S.table.some(m=>!own(S,m) && m.rank===rk(c))?10:0)+rand()*8;
      return {type:'discard',c:easy?list[Math.floor(rand()*list.length)]:list.reduce((x,y)=>cost(x)<cost(y)?x:y)};
    }

    const hand = (S) => S.hand[S.turn], side = (S) => team(S.turn);
    const needed = (S) => S.o.players === 2 ? 2 : 1;
    const count = (S,t) => S.table.filter((m) => m.team === t && bonus(m)).length;
    const find = (S,r) => S.table.find((m) => own(S,m) && m.rank === r && (!foot || !bonus(m)));
    function minimum(S, t = side(S)) {
      if (foot) return S.table.some(m=>m.team===t) ? 0 : [50,90,120,150][S.round-1];
      const n = S.totals[t];
      if(S.o.italian) return S.table.some(m=>m.team===t)?0:n<3000?50:n<5000?90:n<7000?120:n<10000?160:n<12000?180:200;
      return S.table.some((m) => m.team === t) ? 0 : n < 0 ? 15 : n < 1500 ? 50 : n < 3000 ? 90 : 120;
    }
    const frozen = (S,t = side(S)) => S.o.italian ? S.pile.slice(S.buried).some(matta) : foot || S.o.frozen || !!minimum(S,t) || S.pile.some((c) => matta(c) || red(c));
    function start(o = {}, prev) {
      o = foot ? {players:4, books:1, ...o} : { players: 2, target: 5000, frozen: false, ...o };
      if(o.italian) o={...o,players:4,target:12000,frozen:false};
      const active = range(o.players), dealer = prev ? (prev.dealer + 1) % o.players : Math.floor(rand() * o.players);
      const S = { o, active, dealer, turn: (dealer + 1) % o.players, hand: active.map(() => []), table: [], pile: [],
        red: [[],[]], open: active.map(() => false), stock: shuffle(o.italian?range(110).concat(range(52).map(i=>156+i)):range(foot ? 270 : 108)), totals: prev ? prev.totals.slice() : [0,0], phase: 'draw', turns: 0 };
      for (let i = 0; i < (!foot && (o.italian || o.players === 2) ? 15 : 11); i++)
        for (let p of active) S.hand[(S.turn + p) % o.players].push(S.stock.pop());
      if(o.italian) {
        do {
          if(S.pile.length===3) return start(o,prev);
          S.pile.push(S.stock.pop());
        } while(!natural(S.pile.at(-1)));
        S.buried=rk(S.pile.at(-1)) ? rk(S.pile.at(-1))+1 : 14;
        S.pile.unshift(...S.stock.splice(-S.buried));
      } else if (foot) {
        S.round = (prev?.round || 0)+1;
        S.feet = active.map(()=>S.stock.splice(-11));
        while (matta(S.stock.at(-1)) || red(S.stock.at(-1))) S.stock.unshift(S.stock.pop());
      }
      if (!o.italian) do S.pile.push(S.stock.pop()); while (matta(S.pile.at(-1)) || red(S.pile.at(-1)));
      for (let p of active) {
        const h = S.hand[(S.turn + p) % o.players];
        for (let i = 0; i < h.length; i++) while (red(h[i])) {
          S.red[team(S.turn + p)].push(h[i]); h[i] = S.stock.pop();
        }
      }
      return S;
    }
    function finish(S, closer = -1) {
      const concealed = !S.o.italian && !foot && closer >= 0 && !S.open[closer] && !S.usedPartner && S.table.some((m) => own(S,m) && bonus(m) && !S.prior.includes(m.rank));
      const rows = [0,1].map((t) => {
        const groups = S.table.filter((m) => m.team === t), n = S.red[t].length;
        if(S.o.italian) return italianScore(S,t,groups,n,closer);
        return [sum(cards(groups),value), sum(groups,bonus), foot ? 100*n : (groups.length ? 1 : -1) * (n === 4 ? 800 : 100*n),
          closer >= 0 && team(closer) === t ? concealed ? 200 : 100 : 0,
          -sum(S.hand.concat(S.feet || []).filter((h,p) => team(p) === t).flat(),value)];
      });
      const pts = rows.map((r,t) => { const v = sum(r,Number); S.totals[t] += v; return v; });
      const [a,b] = S.totals, over = foot ? S.round === 4 : !S.o.target || (a !== b && Math.max(a,b) >= S.o.target);
      S.result = { rows, pts, closer, concealed, end: 'blocked', left: over ? [a === b ? -1 : +(b > a)] : [0,1] };
      if (foot) S.result.winner = pts[0]===pts[1] ? -1 : +(pts[1]>pts[0]);
      S.phase = 'end';
    }
     
     
    function group(S,h,to) {
      const ranks = new Map(), w = [];
      for (const c of h) {
        if (matta(c)) { w.push(c); continue; }
        const r = rk(c);
        if (red(c) || (to != null && r !== to)) return;
        if (!ranks.has(r)) ranks.set(r,[]);
        ranks.get(r).push(c);
      }
      if (to != null && !ranks.size) ranks.set(to,[]);
      if (w.length && to == null && S.phase === 'play' && h.length >= hand(S).length-1) {
        for (const m of S.table) if (own(S,m) && (!foot || !bonus(m)) && !ranks.has(m.rank)) ranks.set(m.rank,[]);
      }
      const sets = [], room = [];
      for (const [rank,a] of ranks) {
        const old = find(S,rank)?.cards || [], n = old.length + a.length;
        if (foot && (rank === 2 || n > 7)) return;
        if (rank === 2) { if (n < 3 || n > 4) return; }
        else {
          if (n < 2 || (n === 2 && !w.length)) return;
          const used = old.filter(matta).length;
          const free = foot ? Math.min(7-n,n-2*used-1) : 3-used;
          if (n === 2) a.push(w.shift());
          room.push({ a, free: free - +(n === 2), gap: 7 - old.length - a.length });
        }
        sets.push({ rank, cards: a });
      }
      room.sort((a,b) => (a.gap <= 0) - (b.gap <= 0) || a.gap - b.gap);
      for (const g of room) if (g.gap > 0 && g.gap <= g.free && g.gap <= w.length) {
        g.a.push(...w.splice(0,g.gap)); g.free -= g.gap;
      }
      for (const g of room) g.a.push(...w.splice(0,g.free));
      if (!w.length) return sets.filter((m) => m.cards.length);
    }
    function ready(S,sets=[]) {
      if (S.feet[S.turn].length || (S.o.both && S.feet[(S.turn+2)%S.o.players].length)) return false;
      const books=S.table.filter(m=>own(S,m) && bonus(m)).map(m=>bonus(m));  
      for (const m of sets) {
        const points=bonus({cards:(find(S,m.rank)?.cards || []).concat(m.cards)});
        if (points) books.push(points);
      }
      return [500,300].every(v=>books.filter(b=>b===v).length>=S.o.books);
    }
    function check(S,h,to,extra = 0) {
      if(S.o.italian) return italianCheck(S,h,to);
      const sets = group(S,h,to);
      if (!sets?.length) return { error: 'invalid' };
      const left = hand(S).length - h.length + extra, points = sum(h,value);
      if (foot) {
        if (points < minimum(S)) return {error:'short',points};
        if (!S.feet[S.turn].length) {
          if (!left) return {error:'lastCard'};
          if (left===1 && !ready(S,sets)) return {error:'needBooks'};
        }
        return {type:'lay',sets,points,to};
      }
      let done = count(S,side(S));
      for (const m of sets) {
        const n = find(S,m.rank)?.cards.length || 0;
        if (n < 7 && n + m.cards.length >= 7) done++;
      }
      const out = left <= 1 && done >= needed(S) && (S.phase === 'draw' || S.answer !== false);
      if (S.phase === 'play' && S.answer && !out) return { error: 'yes' };
      if (left <= 1 && !out) return { error: S.phase === 'play' && S.answer === false ? 'stay' : needed(S) === 2 ? 'two' : 'keepCard' };
      if (!out && sets.some((m) => m.rank === 2)) return { error: 'black' };
      if (points < minimum(S) && !(out && S.phase === 'play' && !S.took)) return { error: 'short', points };
      return { type: 'lay', sets, points, to };
    }
    function buckets(h) {
      const a = range(13).map(() => []);
      for (const c of h) a[matta(c) ? 1 : rk(c)].push(c);
      return a;
    }
     
     
    function pickup(S,chosen) {
      const top = S.pile.at(-1), r = rk(top), h = hand(S), need = minimum(S);
      if (top == null || matta(top) || r === 2) return { error: 'stop' };
      if(S.o.italian) return italianPickup(S,chosen,top,r);
      const a = buckets(h), w = a[1].sort((x,y) => value(y)-value(x)), cold = frozen(S);
      const pair = !cold && find(S,r) ? [] : a[r].length >= 2 ? a[r].slice(0,2) :
        !cold && a[r].length && w.length ? [a[r][0], w.at(-1)] : null;
      if (!pair) return { error: cold ? 'pair' : 'match' };
      const base = [top,...pair], extra = foot ? Math.min(7,S.pile.length) : S.pile.filter((c) => !red(c)).length;
      const test = (g) => check(S,g,undefined,extra);
      if (chosen?.length) {
        if (new Set(chosen).size !== chosen.length || !chosen.every((c) => h.includes(c))) return { error: 'invalid' };
        if (cold && chosen.filter((c) => !matta(c) && rk(c) === r).length < 2) return { error: 'pair' };
        return test([top,...chosen]);
      }
      const first = test(base);
       
      if (!foot && first.error && extra === 1 && h.length === pair.length+1) {
        const all = test([top,...h]);
        if (!all.error) return all;
      }
      if (!need || sum(base,value) >= need) return first;
      if (foot) return opening(S,base,extra) || {error:'short'};
      const ranks = range(13).filter((i) => i !== 1 && i !== 2 && (i === r || a[i].length >= 2));
      const seen = new Set();
      function search(i,g,p,slots,pairs,full) {
        if (p + sum(w,value) >= need) for (let k = pairs; k <= Math.min(slots,w.length); k++) {
          const chosen = [...g,...w.slice(0,k)];
          if (sum(chosen,value) >= need) {
            const plan = test(chosen);
            if (!plan.error) return plan;
          }
        }
        if (i === ranks.length) return;
        const key = [i,p,g.length,slots,pairs,full].join();
        if (seen.has(key)) return;
        seen.add(key);
        const j = ranks[i], same = j === r, list = a[j].slice(same ? 2 : 0);
        for (let n = 0; n <= list.length; n++) {
          if (!same && n === 1) continue;
          const size = n + (same ? 3 : 0);
          const plan = search(i+1,[...g,...list.slice(0,n)],p+n*value(j),slots+(!same && n ? 3 : 0),
            pairs+ +(size === 2),full + (size >= 4 ? Math.max(1,8-size) : 0));
          if (plan) return plan;
        }
      }
      return search(0,base,sum(base,value),3,0,0) || { error: 'short' };
    }
    const canTake = (S) => S.phase === 'draw' && !pickup(S).error;
    const forced = (S) => !foot && !S.stock.length && !frozen(S) && canTake(S) && !!find(S,rk(S.pile.at(-1)));
    function closing(S) {
      const h = hand(S);
      if (S.answer === false) return;
      if (h.length === 1) return { type: 'discard', c: h[0] };
      const a = buckets(h);
      if (a.filter((g,r) => r !== 1 && g.length === 1 && !find(S,r)).length > 1) return;
      const all = check(S,h);
      if (!all.error) return all;
      for (const g of a) if (g.length) {
        const plan = check(S,h.filter((c) => c !== g[0]));
        if (!plan.error) return plan;
      }
    }
    const canAsk = (S) => !S.o.italian && !foot && S.o.players === 4 && S.phase === 'play' && !S.laid && S.answer == null && hand(S).length > 1 && !!closing(S);
    function discards(S) {
      if(S.phase!=='play') return [];
      const h=hand(S);
      if(!S.o.italian) return S.answer!==true || h.length===1 ? h : [];
      if(h.length===1) {
        const groups=S.table.filter(m=>own(S,m));
        return natural(h[0]) && !locked(S) && categories(groups).every(Boolean) ? h : [];
      }
      return locked(S)?h.filter(c=>!matta(c)):h;
    }
    function enterFoot(S) {
      const h=hand(S);
      h.push(...S.feet[S.turn].splice(0));
      for (let i=h.length-1;i>=0;i--) while (red(h[i])) {
        S.red[side(S)].push(h[i]);
        if (!S.stock.length) { h.splice(i,1); break; }
        h[i]=S.stock.pop();
      }
    }
    function apply(S,sets) {
      const h = hand(S);
      for (const m of sets) {
        const old = find(S,m.rank);
        if (S.prior.includes(m.rank)) S.usedPartner = true;
        if (old) old.cards.push(...m.cards);
        else S.table.push({ ...m, team: side(S) });
        for (const c of m.cards) if (h.includes(c)) h.splice(h.indexOf(c),1);
      }
      S.melded = true;
      if (foot && !h.length && S.feet[S.turn].length) enterFoot(S);
      if (!h.length) finish(S,S.turn);
    }
    function play(S,a) {
      if (S.result) return false;
      if(S.o.italian) return italianPlay(S,a);
      const h = hand(S), p = S.turn, t = side(S);
      if (S.phase === 'draw') {
        const take = a.type === 'take', plan = take && pickup(S,a.chosen);
        if (take ? plan.error : a.type !== 'draw' || forced(S)) return false;
        Object.assign(S,{ phase: 'play', prior: S.table.filter((m) => own(S,m)).map((m) => m.rank),
          took: take, usedPartner: false, answer: null, laid: false, melded: false });
        if (take) {
          S.pile.pop();
          for (const c of S.pile.splice(foot ? -6 : 0)) (red(c) ? S.red[t] : h).push(c);
          apply(S,plan.sets);
        } else {
          const before = h.length, n = foot ? 2 : needed(S), lastTwo = n === 2 && S.stock.length === 2;
          while (S.stock.length && h.length < before+n) {
            const c = S.stock.pop();
            if (red(c)) {
              S.red[t].push(c);
               
              if (!S.stock.length && (!lastTwo || h.length === before)) { finish(S); S.result.end = 'lastRed'; return true; }
            } else h.push(c);
          }
          if (h.length === before) finish(S);
        }
      } else if (a.type === 'ask' && canAsk(S)) {
         
        const partner = S.hand[(p+2)%4];
        S.answer = sum(partner,value) <= 100 || S.stock.length < 5;
      } else if (a.type === 'lay' && a.sets?.length) {
        const g = cards(a.sets);
        if (new Set(g).size !== g.length || !g.every((c) => h.includes(c))) return false;
        const plan = check(S,g,a.to);
        if (plan.error) return false;
        S.laid = true; apply(S,plan.sets);
      } else if (a.type === 'discard' && discards(S).includes(a.c)) {
        S.pile.push(a.c); h.splice(h.indexOf(a.c),1);
        if (foot && !h.length && S.feet[p].length) enterFoot(S);
        if (!h.length) finish(S,p);
        else if (foot && !S.stock.length) finish(S);
        else {
          S.open[p] || (S.open[p] = S.melded); S.phase = 'draw'; S.turns++; S.turn = (p+1)%S.o.players;
        }
      } else return false;
      return true;
    }
     
     
    function opening(S,base=[],extra=0) {
      const a=buckets(hand(S).filter(c=>!base.includes(c)));
      const w=a[1].sort((x,y)=>value(y)-value(x));
      let plans=new Map([[0,base]]);
      for (const r of range(13)) {
        if (r===1 || r===2) continue;
        const prior=base.length && rk(base[0])===r ? 3 : 0;
        const g=a[r].slice(0,7-prior), n=prior+g.length;
        if (n<2) continue;
        const next=new Map(plans);
        for (const [k,p] of plans) for (let j=+(n===2);j<=Math.min(w.length-k,n-1,3);j++) {
          const cards=p.concat(g.slice(0,7-prior-j),w.slice(k,k+j));
          if (sum(cards,value)>=minimum(S)) {
            const plan=check(S,cards,undefined,extra);
            if (!plan.error) return plan;
          }
          if (!next.has(k+j) || sum(next.get(k+j),value)<sum(cards,value)) next.set(k+j,cards);
        }
        plans=next;
      }
    }
    function chooseFoot(S,level) {
      const h=hand(S), easy=level===1, hard=level===3;
      if (S.phase==='draw') {
        const take=S.pile.length>=(hard?6:easy?8:5) && canTake(S);
        return {type:take?'take':'draw'};
      }
      const a=buckets(h), w=a[1].sort((x,y)=>value(y)-value(x));
      if (minimum(S)) {
        const plan=opening(S);
        if (plan && (!easy || rand()<.55)) return plan;
      } else {
        const rush=!S.stock.length || ready(S) || !!S.feet[S.turn].length;
        const ranks=range(13).filter(r=>r!==1 && r!==2).map(r=>{
          const old=find(S,r)?.cards || [], n=old.length+a[r].length;
          return {r,old,n};
        }).sort((x,y)=>y.n-x.n);
        let best,score=0;
        for (const {r,old,n} of ranks) {
          if (n<2) continue;
          const real=a[r].slice(0,7-old.length);
          for (let i=real.length;i>=Math.max(0,real.length-2);i--) {
            const size=i+old.length;
            for (let j=0;j<=Math.min(w.length,7-size,3);j++) {
              if (i+j===0 || size+j<3 || (easy && j && !rush)) continue;
              const g=real.slice(0,i).concat(w.slice(0,j));
              const plan=check(S,g,r);
              if (plan.error) continue;
              const complete=size+j===7;
              const points=hard ? (complete ? 500 : 0) + i*10 +
                (rush && g.length>=h.length-1 ? 80 : 0) + j*(complete ? 1 : rush || old.some(matta) ? 2 : -1)
                : i+j;
              if (points>score) { score=points; best=plan; }
            }
          }
        }
        if (best && (hard || rand() < (easy ? .7 : .88))) return best;
      }
      const cost=c=>{
        if (matta(c)) return 200;
        const r=rk(c);
        if (r===2) return 0;
        return (a[r].length-1)*25 + value(c) + (hard && find(S,r)?50:0);
      };
      return {type:'discard',c:easy ? h[Math.floor(rand()*h.length)] : h.reduce((b,c)=>cost(c)<cost(b)?c:b)};
    }
    function choose(S,level,control = '') {
      if(S.o.italian) return italianChoice(S,level);
      if (foot) return chooseFoot(S,level);
      const h = hand(S), t = side(S), hard = level === 3, easy = level === 1;
      const foe = S.table.filter((m) => m.team !== t), left = S.stock.length;
      const danger = foe.some((m) => m.cards.length >= 5) && S.hand.some((a,p) => team(p) !== t && a.length <= 4);
      if (S.phase === 'draw') {
        const take = pickup(S), n = S.pile.length;
         
        const want = hard && control !== 'pile' ? n >= (S.o.players === 2 ? 5 : 4) || !left :
          easy ? n >= 6 || rand() < .5 : n >= 4;
        return { type: !take.error && (want || forced(S)) ? 'take' : 'draw' };
      }
      const out = closing(S);
      if (out) return out;
      const a = buckets(h), w = a[1].sort((x,y) => value(y)-value(x));
      const saveWild = level === 2 && control === 'save';
      const race = hard && danger && control !== 'race';
      const rush = left <= S.o.players;
      const hold = hard && !race && !rush && control !== 'hold' && left > 8;
      const ranks = range(13).filter((r) => r !== 1 && r !== 2).map((r) => {
        const old = find(S,r)?.cards || [], g = a[r], n = g.length + old.length;
        return { r,g,old,n,free: 3-old.filter(matta).length };
      }).filter(({ n }) => n >= 2).sort((a,b) => b.n-a.n || value(b.r)-value(a.r));
      const need = minimum(S), reserve = count(S,t) >= needed(S) ? 1 : 2;
      const attempt = (g,to) => {
        if (!g.length || sum(g,value) < need) return;
        const plan = check(S,g,to);
        if (!plan.error) return plan;
      };
      if (hard || saveWild || rush) for (const { r,g,n,old,free } of ranks) {
        const k = Math.max(0,7-n);
        if (old.length >= 7 || k > free || k > w.length || (saveWild && !rush && k > 2)) continue;
        const plan = attempt([...g,...w.slice(0,k)],r);
        if (plan) return plan;
      }
       
      const melds = [], sees = !easy || rush || rand() < .6;
      if (sees) for (const { g,n,old } of ranks) {
        if (!g.length || n < 3 || (hold && !old.length && n < 6 && h.length < 20)) continue;
        const add = g.slice(0,Math.max(0,h.length-reserve-melds.length));
        if (old.length || add.length >= 3) melds.push(...add);
      }
      if (!easy && ((!hold && need) || rush || (!hard && !saveWild))) {
        for (const { g,n } of ranks) if (n === 2 && w.length && melds.length+3 <= h.length-reserve &&
            ((!hard && !saveWild) || rush || sum(melds,value) < need)) melds.push(...g,w.shift());
        while (w.length && melds.length < h.length-reserve && (rush || sum(melds,value) < need)) {
          const plan = attempt([...melds,...w.slice(0,1)]);
          if (plan) return plan;
          melds.push(w.shift());
        }
      }
      const lay = attempt(melds);
      if (lay) return lay;
      if (!easy) for (const { r,g,n,old,free } of ranks) {
        if (hold && !old.length && n < 6 && h.length < 20) continue;
        const k = (hard || saveWild) && !rush ? 0 : Math.min(free,Math.max(0,7-n),a[1].length);
        const plan = attempt([...g,...a[1].slice(0,k)],r);
        if (plan) return plan;
      }
      if (easy) {
         
        const loose = h.filter((c) => !matta(c) && a[rk(c)].length < 3), alone = loose.filter((c) => a[rk(c)].length === 1);
        const list = alone.length && rand() < .25 ? alone : loose.length ? loose : h.some((c) => !matta(c)) ? h.filter((c) => !matta(c)) : h;
        return { type: 'discard', c: list[Math.floor(rand()*list.length)] };
      }
       
      const seen = buckets([...cards(S.table),...S.pile,...h]), cold = frozen(S,1-t);
      function cost(c) {
        const r = rk(c);
        if (matta(c)) return hard && control !== 'freeze' && !cold && S.pile.length >= 7 ? 27 + value(c)/10 : 120;
        if (r === 2) return 0;
        const copies = a[r].length, theirs = foe.some((m) => m.rank === r);
        if (!hard) return 12*copies + value(c)/2;
        const unseen = 8-seen[r].length;
        const risk = control === 'safe' ? 0 : !cold && theirs ? 85 : unseen < (cold ? 2 : 1) ? 0 :
          Math.min(7,S.pile.length+1) * unseen * (cold ? .45 : 1);
        return risk + (copies-1)*23 + (rush ? value(c) : value(c)/3);
      }
      return { type: 'discard', c: h.reduce((b,c) => cost(c) < cost(b) ? c : b) };
    }
     
    const drawing = (S) => forced(S) ? 'forced' : canTake(S) ? S.stock.length ? 'drawBoth' : 'offer' : S.stock.length ? 'drawStock' : 'endStock';
    const single = (S,c,melds) => discards(S).includes(c) ? melds ? 'either' : 'throw' : melds ? 'confirm' : 'yes';
    return { spec: { wild, value, bonus, team, red, clean }, start, check, pickup, canTake, forced, minimum, frozen, canAsk, discards, drawing, single, choose, play,
      lacks: (S,t = 0) => count(S,t) < needed(S) && needed(S) };  
  }
   
  const contracts = [[3,3],[3,4],[4,4],[3,3,3],[3,3,4],[3,4,4],[4,4,4],[3,3,3,3],[13]];
  const carioca = {
    size: 108, deal: 12, reverse: true, wild, contracts, rules: chilean,
    value: (c) => wild(c) ? 50 : rk(c) ? Math.min(10,rk(c)+1) : 20,
    defaults: { players: 3, rounds: 9, move: true, wrap: false },
    setup(S, prev) {
      S.history = prev ? prev.history.slice() : [];
      S.round = S.history.length + 1; S.need = contracts[S.round-1];
      S.cycles = 0; S.just = false;
    }
  };
  function chilean(spec, start, next, hand) {
    const { value } = spec, royal = (S) => S.round === 9;
    const count = (S) => sum(S.need, (n) => n);
    const canTake = (S) => S.phase === 'draw' && !!S.pile.length;
    const discards = (S) => S.phase === 'play' ? hand(S).filter((c) => royal(S) || !wild(c)) : [];
     
    const patterns = { 3: [], 4: [], 13: [] };
    for (const rank of range(13)) patterns[3].push({ set: true, rank, slots: [rank,rank,rank] });
    for (const suit of range(4)) for (const n of [4,13]) for (let lo = 0; lo <= (n === 4 ? 12 : 0); lo++)
      patterns[n].push({ suit, lo, slots: range(n).map((i) => 13*suit+(lo+i)%13) });
    const allowed = (S,m) => S.o.wrap || m.set || m.lo<=10;
    function group(m, line, lo = m.lo) {
      const as = {};
      line.forEach((c,i) => { if (wild(c)) as[c] = m.set ? m.rank : m.suit*13+(lo+i)%13; });
      return m.set ? { set: true, rank: m.rank, cards: line, as } : { suit: m.suit, lo, cards: line, as };
    }
     
     
    function opening(S,h,accept = () => true) {
      if (h.length < count(S) || S.open[S.turn]) return;
      const buckets = Array(65).fill(0), js = [], sets = [], candidates = {};
      h.forEach((c,i) => {
        if (wild(c)) js.push(i);
        else { buckets[face(c)] |= 1<<i; buckets[52+rk(c)] |= 1<<i; }
      });
      for (const n of new Set(S.need)) {
        const min = n - Number(js.length > 0 && n !== 13);
        candidates[n] = patterns[n].filter((m) => {
          if (!allowed(S,m)) return false;
          if (!m.set) return sum(m.slots,(f) => +!!buckets[f]) >= min;
          let b = buckets[52+m.rank];
          for (let i = 1; i < min; i++) b &= b-1;
          return b;
        });
        if (candidates[n].length < S.need.filter((x) => x === n).length) return;
      }
      function visit(k,used,j,from) {
        if (k === S.need.length) {
          if (h.length > count(S) && !h.some((c,i) => !(used & 1<<i) && !wild(c))) return;
          if (accept(sets)) return { type: 'lay', sets: sets.slice() };
          return;
        }
        const n = S.need[k], list = candidates[n], joker = j < Math.min(2,js.length) && n !== 13;
        for (let t = from; t < list.length; t++) {
          const m = list[t], offset = m.set ? 52 : 0;
          const line = [];
          function fill(pos,mask,withJ,after) {
            if (pos === n) {
              sets.push(group(m,line.slice()));
              const result = visit(k+1,mask,j+Number(withJ),S.need[k+1] === n ? t+1 : 0);
              sets.pop(); return result;
            }
            let available = buckets[m.slots[pos]+offset] & ~mask & (-1 << (after+1));
            for (; available; available &= available-1) {
              const i = 31-Math.clz32(available & -available);
              line[pos] = h[i];
              const found = fill(pos+1,mask | 1<<i,withJ,m.set ? i : -1);
              if (found) return found;
            }
            if (joker && !withJ && (!m.set || pos === 2)) {
              line[pos] = h[js[j]];
              return fill(pos+1,mask | 1<<js[j],true,-1);
            }
          }
          const found = fill(0,used,false,-1);
          if (found) return found;
        }
      }
      return visit(0,0,0,0);
    }
    function check(S,pick,accept) {
      if (S.phase !== 'play' || pick.length !== count(S) || new Set(pick).size !== pick.length ||
          !pick.every((c) => hand(S).includes(c))) return { error: 'invalid' };
       
      if (!royal(S) && !discards(S).some((c) => !pick.includes(c))) return { error: 'keepCard' };
      return opening(S,pick,accept) || { error: 'invalid' };
    }
    function additions(S,c,i) {
      const m = S.table[i], h = hand(S), out = [];
      if (S.phase !== 'play' || !S.open[S.turn] || S.just || !m || !h.includes(c) || (!h.every(wild) && !h.some((x) => x !== c && !wild(x)))) return out;
      if (m.set) return wild(c) || rk(c) === m.rank ? [{ group: group(m,[...m.cards,c]) }] : [];
      if (!wild(c) && su(c) !== m.suit) return out;
      const a = m.cards, end = a.length-1;
      for (const left of [true,false]) {
        let r = left ? m.lo-1 : m.lo+a.length;
        if (S.o.wrap) {
          if (a.length>=14) continue;
          r = (r+13)%13;
        } else if (r < 0 || r > 13) continue;
        const extend = (line,x) => out.push({ group: group(m,left ? [x,...line] : [...line,x],left ? r : m.lo) });
        if (wild(c) || rk(c) === r%13) extend(a,c);
        if (!wild(c)) a.forEach((x,k) => {
          if (!wild(x) || m.as[x] !== face(c) || (!S.o.move && k !== (left ? 0 : end))) return;
          const b = a.slice(); b[k] = c; extend(b,x);
        });
      }
      return out;
    }
    function finish(S,closer) {
      const row = S.hand.map((h) => sum(h,value));
      S.totals = S.totals.map((v,p) => v+row[p]);
      S.history.push({ pts: row, closer });
      let left = S.active;
      if (S.round === S.o.rounds) {
        const best = Math.min(...S.totals), wins = S.active.map((p) => S.history.filter((r) => r.closer === p).length);
        left = left.filter((p) => S.totals[p] === best);
        const most = Math.max(...left.map((p) => wins[p]));
        left = left.filter((p) => wins[p] === most);
        if (left.length > 1) left = [-1];
      }
      S.result = { pts: row, closer, left }; S.phase = 'end';
    }
    function play(S,a) {
      const p = S.turn, h = hand(S), c = a.c, drop = (x) => h.splice(h.indexOf(x),1);
      if (S.phase === 'draw') {
        if (a.type === 'take' && canTake(S)) { h.push(S.pile.pop()); S.log.push([p,h.at(-1),true]); }
        else if (a.type === 'draw' && S.stock.length) h.push(S.stock.pop());
        else return false;
        S.phase = 'play';
      } else if (S.phase !== 'play') return false;
      else if (a.type === 'lay' && a.sets?.length === S.need.length) {
        const pick = cards(a.sets), plan = check(S,pick,(sets) => sets.every((m,i) =>
          m.cards.every((x,k) => x === a.sets[i]?.cards[k])));
        if (!plan.sets) return false;
        pick.forEach(drop); S.open[p] = S.just = true;
        S.table.push(...plan.sets.map((m) => ({ ...m, owner: p })));
        if (!h.length) finish(S,p);
      } else if (a.type === 'add') {
        const opt = additions(S,c,a.i)[a.option ?? 0];
        if (!opt) return false;
        drop(c); S.table[a.i] = { ...opt.group, owner: S.table[a.i].owner };
         
        if (!h.length) finish(S,p);
      } else if (a.type === 'discard' && discards(S).includes(c)) {
        drop(c); S.pile.push(c); S.log.push([p,c,false]); S.turns++; S.just = false;
        if (!h.length) finish(S,p);
        else if (!S.stock.length && ++S.cycles === 3) finish(S,-1);
        else {
          if (!S.stock.length) S.stock = shuffle(S.pile.splice(0,S.pile.length-1));
          S.turn = next(S,p); S.phase = 'draw';
        }
      } else return false;
      return true;
    }
     
     
    function protect(S,h) {
      const masks = Array(65).fill(0);
      h.forEach((c,i) => { if (!wild(c)) { masks[face(c)] |= 1<<i; masks[52+rk(c)] |= 1<<i; } });
      const lists = {};
      for (const n of new Set(S.need)) {
        lists[n] = patterns[n].filter((m) => {
          if (!allowed(S,m)) return false;
          if (m.set) { const b = masks[52+m.rank]; return b & (b-1); }
          return sum(m.slots,(f) => +!!masks[f]) >= 2;
        });
      }
      let best = 0, keep = 0;
      function visit(k,used,score,from) {
        if (score > best) { best = score; keep = used; }
        if (k === S.need.length) return;
        const n = S.need[k], list = lists[n];
        if (n !== S.need[k+1]) visit(k+1,used,score,0);
        else if (S.need.includes(4) && n === 3) visit(S.need.indexOf(4),used,score,0);
        for (let t = from; t < list.length; t++) {
          const m = list[t]; let bits = 0, size = 0;
          for (const f of m.slots) {
            const b = masks[f+(m.set ? 52 : 0)] & ~(used|bits);
            if (b) { bits |= b & -b; size++; }
          }
          if (size >= 2) visit(k+1,used|bits,score + (size === n ? 10 : size === 3 ? 6 : 2),S.need[k+1] === n ? t+1 : 0);
        }
      }
      visit(0,0,0,0); return keep;
    }
    function choose(S,level,control) {
      const p = S.turn, h = hand(S), draw = S.phase === 'draw', top = S.pile.at(-1), hard = level === 3;
      const take = (yes) => ({ type: yes && canTake(S) ? 'take' : 'draw' });
      const opened = S.open[p], sets = S.need.includes(3), runs = S.need.includes(4);
      const known = new Map();
      if (hard && control !== 'memory') for (const [q,c,took] of S.log) if (q !== p) known.set(c,took ? 1 : -1);
      const link = (c,x) => {
        if (wild(c) || wild(x)) return 0;
        if (royal(S)) return su(c) === su(x) && face(c) !== face(x) ? 1 : 0;
        if (sets && rk(c) === rk(x)) return 4;
        if (!runs || su(c) !== su(x) || face(c) === face(x)) return 0;
        const d = Math.abs(rk(c)-rk(x));
        return Math.max(0,4-(S.o.wrap || !rk(c) || !rk(x) ? Math.min(d,13-d) : d));
      };
      const risks = [];
      const risk = (c) => {
        if (risks[c] != null) return risks[c];
        let v = 0;
        for (const [x,t] of known) v += link(c,x)*(t > 0 ? 1 : -.15);
        return risks[c] = v;
      };
      if (draw && !canTake(S)) return take(false);
      if (opened && !S.just) {
        const a = draw ? { turn:p, table:S.table, o:S.o, open:S.open, phase:'play', hand:{ [p]:[...h,top] } } : S;
        let best, score = -Infinity;
        for (const c of draw ? [top] : h) for (let i = 0; i < S.table.length; i++) {
          if (!additions(a,c,i).length) continue;
          if (draw) return take(true);
          const v = hard ? value(c)+risk(c) : 0;
          if (v > score) { score = v; best = { type: 'add', i, c }; }
        }
        if (draw) return take(false);
        if (best) return best;
      }
      const all = draw ? [...h,top] : h;
      if (!opened) {
        let plan = opening(S,all);
        if (plan && draw) return take(cards(plan.sets).includes(top));
        if (plan && hard && control !== 'safe' && !royal(S)) {
           
          let best = -Infinity;
          opening(S,h,(games) => {
            const score = sum(games,(m) => sum(m.cards,(c) => value(c)-risk(c)));
            if (score > best) { best = score; plan = { type: 'lay', sets: games.slice() }; }
            return false;
          });
        }
        if (plan) return plan;
      }
      const mask = hard && !opened && !royal(S) && control !== 'protect' ? protect(S,all) : 0;
      const affinity = all.map((c,i) => {
        if (opened || wild(c)) return 0;
        if (royal(S)) return all.some((x,k) => k < i && !wild(x) && face(x) === face(c)) ? 0 :
          new Set(all.filter((x) => !wild(x) && su(x) === su(c)).map(face)).size;
        const spare = hard && twin(all,c);
        return sum(all,(x) => x === c || (spare && !(sets && rk(c) === rk(x))) ? 0 : link(c,x)) + (mask & 1<<i ? 30 : 0);
      });
      if (draw && ((level === 1 && rand() < .5) || S.log.slice(-16).some(([q,c,t]) => p === q && !t && c === top) ||
          (royal(S) ? affinity.at(-1) < Math.max(...affinity) : affinity.at(-1) < (hard ? 4 : 3)))) return take(false);
      let c, low = Infinity;
       
       
      const sees = level === 1 && !draw && rand() < .5, has = new Set(all.filter((x) => !wild(x)).map(face)), most = Math.max(...affinity);
      const finished = (x,i) => royal(S) ? affinity[i] === most : !opened &&
        ((sets && all.filter((y) => !wild(y) && rk(y) === rk(x)).length > 2) ||
         (runs && patterns[4].some((m) => m.slots.includes(face(x)) && m.slots.every((f) => has.has(f)))));
      for (const x of all) {
        if (!royal(S) && wild(x)) continue;
        const i = all.indexOf(x);
        const v = level === 1 && !draw ? (wild(x) || finished(x,i) ? 50 : 0) + (sees ? Math.min(affinity[i],8) : 0) + rand()*6 :
          affinity[i] + (hard ? risk(x)*.25 - value(x)*3 : -value(x)*.08);
        if (v < low) { low = v; c = x; }
      }
      return draw ? take(c !== top) : { type: 'discard', c };
    }
    return { spec, start, play, check, additions, discards, canTake, choose };
  }
  function pointsRules() {
    const hand = S => S.hand[S.turn];
    const value = (c, simple, low = false) => !rk(c) ? (simple && low ? 5 : 15) :
      rk(c) >= 9 ? 10 : simple ? 5 : rk(c) + 1;
    const worth = (S, cards, low = -1) => sum(cards,c => value(c,S.o.simple,c === low));

    function start(o = {}, prev) {
      const opts = {players:2,simple:false,...o}, n = opts.players, active = range(n);
      const dealer = prev ? (prev.dealer+1)%n : n-1, turn = (dealer+1)%n;
      const stock = shuffle(range(52)), hands = active.map(() => []);
      for (let i=0; i<n*(n===2 ? 13 : 7); i++) hands[(turn+i)%n].push(stock.pop());
      return {o:opts,active,dealer,turn,stock,pile:[stock.pop()],hand:hands,table:[],credit:[],known:active.map(() => []),
        phase:'draw',turns:0,single:-1,discarded:[],totals:prev?.totals.slice() || active.map(() => 0)};
    }

    function group(list) {
      if (list.length < 3 || new Set(list).size !== list.length) return;
      const cards = list.slice().sort((a,b) => a-b), first = cards[0];
      if (cards.every(c => rk(c)===rk(first))) return {cards,set:true};
      if (!cards.every(c => su(c)===su(first))) return;
      if (!rk(first) && rk(cards[1])!==1) cards.push(cards.shift());
      if (cards.every((c,i) => (rk(c) || (i ? 13 : 0)) === rk(cards[0])+i)) return {cards,set:false};
    }
    function combine(S,list,index = -1) {
      if (!list.length) return;
      if (index === -1) return group(list);
      const old = S.table[index];
      if (!old) return;
      const g = group([...old.cards,...list]);
      if (!g || old.set!==g.set) return;
       
      if (!old.set && !rk(old.cards.at(-1)) && !rk(g.cards[0])) g.cards.push(g.cards.shift());
      return g;
    }
    const lowAce = g => !g.set && !rk(g.cards[0]) ? g.cards[0] : -1;
    function score(S) {
      const laid = S.active.map(() => 0), held = S.hand.map(h => worth(S,h));
      for (const g of S.table) for (const c of g.cards) laid[S.credit[c]] += value(c,S.o.simple,c===lowAce(g));
      return {laid,held,pts:laid.map((n,p) => n-held[p])};
    }
    function finish(S,closer) {
      const result = score(S);
      S.totals = S.totals.map((v,p) => v+result.pts[p]);
      const best = Math.max(...S.totals), leaders = S.active.filter(p => S.totals[p]===best);
      S.result = {...result,closer,winner:best>=500 && leaders.length===1 ? leaders[0] : -1};
      S.phase = 'end';
    }

     
    function plays(S,h,required = -1) {
      const out = [], have = new Set(h);
      function add(list,index = -1) {
        if (required>=0 && !list.includes(required)) return;
        const g = combine(S,list,index);
        if (g) out.push({type:index<0?'meld':'lay',cards:list,index,points:worth(S,list,lowAce(g))});
      }
      for (const r of range(13)) {
        const same = h.filter(c => rk(c)===r);
        if (same.length>=3) add(same);
        if (same.length===4) for (const x of same) add(same.filter(c => c!==x));
      }
      for (const suit of range(4)) {
        const line = range(14).map(r => suit*13+r%13);
        for (let i=0;i<12;i++) {
          for (let j=i;j<14 && j<i+13 && have.has(line[j]);j++) if (j>=i+2 && !(i===1 && j===13)) add(line.slice(i,j+1));
        }
      }
      S.table.forEach((g,index) => {
        if (g.set) {
          if (g.cards.length===3) for (const c of h) if (rk(c)===rk(g.cards[0])) add([c],index);
          return;
        }
        const first = g.cards[0], base = su(first)*13, lo = rk(first), hi = lo+g.cards.length-1;
        const left = [], right = [];
        for (let i=lo-1;i>=0 && have.has(base+i);i--) left.push(base+i);
        for (let i=hi+1;i<=13 && have.has(base+i%13);i++) right.push(base+i%13);
        for (let i=0;i<=left.length;i++) for (let j=0;j<=right.length;j++)
          if (i+j) add([...left.slice(0,i),...right.slice(0,j)],index);
      });
      return out;
    }
    function pickups(S,i) {
      if (S.phase!=='draw' || i<0 || i>=S.pile.length-1) return [];
      const packet = S.pile.slice(i);
      return plays(S,hand(S).concat(packet),packet[0]).map(a => {
        const extra = packet.filter(c => !a.cards.includes(c));
        return {...a,type:'take',i,extra,cost:worth(S,extra)};
      });
    }
    function stranded(S,list,index = -1) {
      if (S.single<0 || list.includes(S.single) || hand(S).length!==list.length+1) return false;
      const g = combine(S,list,index);
      if (!g) return true;
      const table = S.table.slice();
      table[index<0 ? table.length : index] = g;
      return !table.some((_,i) => combine({table},[S.single],i));
    }
    function play(S,a) {
      if (!a || S.result) return false;
      const p = S.turn, h = hand(S), {type,c,cards:list = [],index = -1} = a;
      function expose(g) {
        S.hand[p] = h.filter(x => !list.includes(x));
        for (const x of list) S.credit[x] = p;
        if (index<0) S.table.push({...g,owner:p});
        else S.table[index].cards = g.cards;
      }
      if (S.phase==='draw') {
        if (type==='pass' && !S.stock.length) { finish(S,-1); return true; }
        if (type==='draw' && S.stock.length) h.push(S.stock.pop());
        else if (type==='take' && S.pile.length) {
          const i = a.i ?? S.pile.length-1;
          if (!Number.isInteger(i) || i<0 || i>=S.pile.length) return false;
          const packet = S.pile.slice(i), deep = packet.length>1;
          const g = deep && combine(S,list,index);
          if (deep && (!g || !list.includes(packet[0]) || !list.every(x => h.includes(x) || packet.includes(x)))) return false;
          if (!deep && list.length) return false;
          S.pile.length = i;
          S.known[p].push(...packet);
          h.push(...packet);
          if (deep) expose(g);
          else S.single = packet[0];
        } else return false;
        S.phase = 'play';
      } else if (type==='discard' && h.includes(c) && c!==S.single) {
        h.splice(h.indexOf(c),1);
        S.pile.push(c);
        S.discarded[c] = p;
        S.single = -1;
        S.phase = 'draw';
        S.turns++;
        S.turn = (p+1)%S.o.players;
      } else if (type==='meld' || type==='lay') {
        if ((type==='lay') !== (index>=0) || !list.every(x => h.includes(x))) return false;
        const g = combine(S,list,index);
        if (!g || stranded(S,list,index)) return false;
        expose(g);
      } else return false;
      S.known[p] = S.known[p].filter(x => S.hand[p].includes(x));
      if (!S.hand[p].length) finish(S,p);
      return true;
    }

     
    function cover(S,h,required = -1) {
      const memo = new Map(), candidates = plays(S,h);
      const ids = new Map(candidates.map((a,i) => [a,i]));
       
      let remaining = 2000;
      function solve(list) {
        if (!list.length) return {gain:0,moves:[]};
        const key = list.map(a => ids.get(a)).join(',');
        if (memo.has(key)) return memo.get(key);
        if (--remaining<0) {
          const used = new Set(), moves = [];
          let gain = 0;
          for (const a of list) if (!a.cards.some(c => used.has(c))) {
            moves.push(a);
            gain += a.points+worth(S,a.cards);
            a.cards.forEach(c => used.add(c));
          }
          return {gain,moves};
        }
        const counts = new Map();
        for (const a of list) for (const c of a.cards) counts.set(c,(counts.get(c)||0)+1);
        const pivot = [...counts].sort((a,b) => a[1]-b[1])[0][0];
        let best = solve(list.filter(a => !a.cards.includes(pivot)));
        for (const a of list) if (a.cards.includes(pivot)) {
          const tail = solve(list.filter(b => !b.cards.some(c => a.cards.includes(c))));
          const gain = tail.gain+a.points+worth(S,a.cards);
          if (gain>best.gain) best = {gain,moves:[a,...tail.moves]};
        }
        memo.set(key,best);
        return best;
      }
      if (required<0) return solve(candidates);
      let best;
      for (const a of candidates) if (a.cards.includes(required)) {
        const tail = solve(candidates.filter(b => !b.cards.some(c => a.cards.includes(c))));
        const gain = tail.gain+a.points+worth(S,a.cards);
        if (!best || gain>best.gain) best = {gain,moves:[a,...tail.moves]};
      }
      return best;
    }
    function choose(S,level = 2) {
      if (S.result) return;
      const h = hand(S), next = (S.turn+1)%S.o.players, close = S.hand[next].length<=2;
      if (S.phase==='draw') {
        let move = {type:S.stock.length?'draw':'pass'};
        const base = level>1 ? cover(S,h).gain : 0;
        let best = base;
        for (let i=S.pile.length-1;i>=0;i--) {
          const packet = S.pile.slice(i), all = h.concat(packet), first = packet[0];
          const plan = level===1 ? {moves:plays(S,all,first)} : cover(S,all,first);
          if (!plan?.moves.length) continue;
          const use = plan.moves[0], a = packet.length===1 ? {type:'take',i} : {...use,type:'take',i};
          if (level===1) return a;
          const left = all.filter(c => !plan.moves.some(m => m.cards.includes(c)));
          if (left.length<=1) return a;
          const extra = packet.filter(c => left.includes(c));
          const gain = plan.gain-worth(S,packet)-(level===3 && close ? worth(S,extra) : 0);
          if (gain>best) { best = gain; move = a; }
        }
        return move;
      }
      const moves = level===1 ? plays(S,h) : cover(S,h).moves;
      const show = moves.find(a => a.cards.includes(S.single)) || moves.find(a => !stranded(S,a.cards,a.index));
      if (show) return show;
      function drop(c) {
        let n = value(c,S.o.simple);
        if (level===1) return n;
        const near = x => rk(x)===rk(c) || su(x)===su(c) && Math.min(Math.abs(rk(x)-rk(c)),13-Math.abs(rk(x)-rk(c)))<=2;
        n -= 4*h.filter(x => x!==c && near(x)).length;
        if (level===3) {
           
          const bridge = S.table.some(g => !g.set && su(g.cards[0])===su(c) &&
            [g.cards[0],g.cards.at(-1)].some(x => Math.abs(rk(x)-rk(c))===2));
          const danger = S.known[next].filter(near).length + Number(bridge);
          n -= danger*(close ? 16 : 6);
        }
        return n;
      }
      const c = h.filter(x => x!==S.single).sort((a,b) => drop(b)-drop(a))[0];
      return {type:'discard',c};
    }
    return {spec:{wild:()=>false,value},start,play,choose,score,worth,combine,plays,pickups,cover,stranded};
  }

   
  function basicRules({split,spec:{value}}) {
    const spec={value,wild:()=>false,reserve:()=>0}, hand=S=>S.hand[S.turn];
    function start(o={},prev) {
      const opts={players:2,target:100,multiple:false,...o}, n=opts.players, active=range(n);
      const dealer=prev?(prev.dealer+1)%n:Math.floor(rand()*n), turn=(dealer+1)%n;
      const stock=shuffle(range(52)), h=active.map(()=>[]);
      for (let i=0;i<n*(n===2?10:7);i++) h[(turn+i)%n].push(stock.pop());
      return {o:opts,active,dealer,turn,stock,pile:[stock.pop()],hand:h,open:active.map(()=>true),table:[],
        phase:'draw',turns:0,passes:0,single:-1,totals:prev?.totals.slice() || active.map(()=>0)};
    }
    function finish(S,closer) {
      const counts=S.hand.map(h=>sum(h,value)), low=Math.min(...counts), n=counts.filter(x=>x===low).length;
      const pts=counts.map(x=>x===low?sum(counts,v=>v-low)/n:0);
      S.totals=S.totals.map((v,i)=>v+pts[i]);
      const top=Math.max(...S.totals), winners=S.active.filter(p=>S.totals[p]===top);
      S.result={closer,pts,left:top<S.o.target?S.active:winners.length>1?[-1]:winners};
    }
    const canTake=S=>!!S.pile.length;
    const discards=S=>hand(S).filter(c=>c!==S.single);
    function group(h) {
      const cards=h.slice().sort((a,b)=>a-b), first=cards[0];
      if (h.length<3 || new Set(h).size!==h.length) return;
      const set=h.every(c=>rk(c)===rk(first));
      if (set || cards.every((c,i)=>su(c)===su(first) && c===first+i)) return {cards,set,points:sum(cards,value),as:-1};
    }
     
    const stranded=(S,h,m)=>S.single>=0 && hand(S).length===h.length+1 && hand(S).includes(S.single) && !h.includes(S.single)
      && ![...S.table,m].some(g=>group([...g.cards,S.single]));
    function check(S,h) {
      const m=group(h);
      if ((S.laid || S.melded) && !S.o.multiple) return {error:'limit'};
      return m && !stranded(S,h,m) ? {sets:[m],points:m.points} : {error:'invalid'};
    }
    function additions(S,c,i) {
      const g=group([...S.table[i].cards,c]);
      return g && !stranded(S,[c],g)?[{group:g}]:[];
    }
    function play(S,a) {
      if (S.result) return false;
      const h=hand(S), {type,c,i}=a;
      if (S.phase==='draw') {
        if (type==='take' && canTake(S)) h.push(S.single=S.pile.pop());
        else if (type==='draw') {
          if (!S.stock.length) {
            if (++S.passes===3 || !S.pile.length) { finish(S,-1); return true; }
            S.stock=S.pile.reverse(); S.pile=[];
          }
          h.push(S.stock.pop());
        } else return false;
        S.phase='play'; S.melded=S.laid=false; return true;
      }
      if (type==='lay') {
        const picked=cards(a.sets), plan=check(S,picked);
        if (!plan.sets || !picked.every(x=>h.includes(x))) return false;
        S.table.push(plan.sets[0]); S.melded=true;
        for (const x of picked) h.splice(h.indexOf(x),1);
      } else {
        if (!h.includes(c)) return false;
        if (type==='add') {
          const m=additions(S,c,i)[0]; if (!m) return false;
          S.table[i]=m.group; S.laid=true;
        } else if (type==='discard' && c!==S.single) {
          S.pile.push(c); S.single=-1; S.phase='draw'; S.turns++;
          S.turn=(S.turn+1)%S.o.players;
        } else return false;
        h.splice(h.indexOf(c),1);
      }
      if (!h.length) finish(S,S.hand.indexOf(h));
      return true;
    }
    function choose(S,l) {
      const h=hand(S), on=S.table.map(m=>m.cards);
      if (S.phase==='draw') {
        const x=S.pile.at(-1);
        let take=false;
        if (x!=null) {
          const plan=split([...h,x],on);
           
          take=!plan.dead.includes(x) && (l!==1 || h.length<3 || rand()<.5);
        }
        return {type:take?'take':'draw'};
      }
      const plan=split(h,on);
      for (const g of plan.melds.sort((a,b)=>b.length-a.length)) {
        const {sets}=check(S,g); if (sets) return {type:'lay',sets};
      }
      for (const {group:g,onto:i} of plan.laid) for (const c of g)
        if (additions(S,c,i).length) return {type:'add',c,i};
      const d=discards(S);
      if (l===1) return {type:'discard',c:careless(d,plan.melds.map(cards=>({cards})))};
       
      const seen=new Set([...h,...S.pile,...on.flat()]), late=S.hand.some((x,i)=>i!==S.turn && x.length<5);
      function cost(c) {
        if (l===2) return value(c);
        return (plan.dead.includes(c)?0:-100)+value(c)*(late?1.5:.32)-3*sum(h,x=>x===c?0:missing(c,x,seen));
      }
      return {type:'discard',c:d.reduce((a,b)=>cost(a)>cost(b)?a:b)};
    }
    return {start,spec,canTake,discards,check,additions,play,choose};
  }
   
  function remiRules() {
    const value=c=>wild(c)?500:rk(c)===0?15:rk(c)>=10?10:5;
    const natural=m=>!m.set && !m.as.length;
    const opened=s=>s.table.some(m=>m.p===s.turn && natural(m));
    function start(o={},previous) {
      const totals=previous?previous.totals.slice():[0,0,0,0];
      const dealer=previous?totals.indexOf(Math.min(...totals)):0;
      const turn=o.bandung?(previous?totals.indexOf(Math.max(...totals)):Math.floor(rand()*4)):
        previous && o.previous && previous.result.winner>=0?previous.result.winner:dealer;
      const stock=shuffle(range(52).concat(o.bandung?[104,105]:[]));
      const hand=range(4).map(()=>stock.splice(-7));
      return {o,totals,dealer,turn,stock,hand,table:[],pile:[],phase:'draw',moves:0,log:[],round:(previous?.round||0)+1};
    }
    function view(s) {
      return {...s,stock:Array(s.stock.length).fill(null),hand:s.hand.map((h,p)=>p===s.turn?h.slice():Array(h.length).fill(null))};
    }
     
    function groups(h,o) {
      const have=new Set(h), jokers=o.bandung?h.filter(wild):[], out=[];
      const ranks=Array.from({length:13},()=>[]), suits=[0,0,0,0];
      for(const c of h) if(!wild(c)){ ranks[rk(c)].push(c); suits[su(c)]++; }
      function add(line,as,set=false) {
        out.push({cards:line.slice(),as:as.slice(),set,points:sum(line,c=>wild(c)?0:value(c))+sum(as,value)});
      }
      for(const same of ranks) {
        if(!same.length || same.length+jokers.length<3) continue;
        const missing=range(4).map(s=>13*s+rk(same[0])).filter(c=>!same.includes(c));
        for(let mask=1;mask<1<<same.length;mask++) {
          const real=same.filter((_,i)=>mask>>i&1);
          for(let n=Math.max(0,3-real.length);n<=Math.min(jokers.length,4-real.length);n++){
            const as=missing.concat(same.filter(c=>!real.includes(c))).slice(0,n);
            if(n===1) for(const j of jokers) add([...real,j],as,true);
            else add(real.concat(jokers.slice(0,n)),as,true);
          }
        }
      }
      for(let suit=0;suit<4;suit++){
        if(suits[suit]+jokers.length<3) continue;
        const line=[],as=[];
        function extend(r,left) {
          if(!left) return;
          const c=suit*13+r;
          if(have.has(c)){
            line.push(c);
            if(line.length>=3) add(line,as);
            extend((r+1)%13,left-1);
            line.pop();
          }
          if(as.length<jokers.length) for(const j of jokers){
            if(line.includes(j) || as.length && j<line.find(wild)) continue;
            line.push(j); as.push(c);
            if(line.length>=3) add(line,as);
            extend((r+1)%13,left-1);
            line.pop(); as.pop();
          }
        }
        if(o.bandung) for(let r=0;r<13;r++) extend(r,13);
        else {
          for(let r=1;r<=7;r++) if(have.has(suit*13+r)) extend(r,10-r);
          extend(10,3);
        }
      }
      return out;
    }
     
     
    function best(h,o={},open=false,closing=false) {
      const pool=groups(h,o).sort((a,b)=>Number(natural(b))-Number(natural(a)) || b.points-a.points);
       
       
      const memo=new Map();
      function solve(left,ready,needsRun){
        if(!left.length) return ready || !needsRun?{score:0,groups:[],loose:[]}:null;
        const key=left.join(',')+'|'+(ready?2:needsRun?1:0);
        if(memo.has(key)) return memo.get(key);
        const first=left[0];
        let answer=null;
        if(!closing){
          const rest=solve(left.slice(1),ready,needsRun);
          if(rest) answer={score:rest.score-value(first),groups:rest.groups,loose:[first,...rest.loose]};
        }
        for(const m of pool){
          if(!m.cards.includes(first) || m.cards.some(c=>!left.includes(c))) continue;
          const rest=solve(left.filter(c=>!m.cards.includes(c)),ready || natural(m),true);
          if(rest && (!answer || rest.score+m.points>answer.score))
            answer={score:rest.score+m.points,groups:[m,...rest.groups],loose:rest.loose};
        }
        memo.set(key,answer);
        return answer;
      }
      if(!pool.length) return closing && h.length?null:{score:-sum(h,value),groups:[],loose:h.slice()};
      const answer=solve(h,open,false);
      answer?.groups.sort((a,b)=>Number(natural(b))-Number(natural(a)));
      return answer;
    }
    function picks(s,depth) {
      if(s.result || s.phase!=='draw' || !Number.isInteger(depth) || depth<1 ||
         depth>(s.o.bandung?7:3) || depth>s.pile.length) return [];
      const c=s.pile.at(-depth), h=s.hand[s.turn], ready=opened(s);
      const options=[];
      for(const m of groups([...h,c],s.o)){
        if(!m.cards.includes(c) || h.length+depth<=m.cards.length) continue;
        if(ready || natural(m)){ options.push(m); continue; }
         
        const rest=h.filter(x=>!m.cards.includes(x) && !wild(x));
        for(const opening of groups(rest,s.o).filter(natural)){
          if(!s.o.bandung){ options.push(m); break; }
          if(opening.cards.length+m.cards.length<h.length+depth) options.push({...m,opening});
        }
      }
      return options.sort((a,b)=>a.as.length-b.as.length || b.points-a.points);
    }
    function close(s,c) {
      const h=s.hand[s.turn];
      if(s.phase!=='discard' || !h.includes(c)) return null;
      return best(h.filter(x=>x!==c),s.o,opened(s),true);
    }
    function tally(old,scores,o) {
      const next=old.map((n,p)=>n+scores[p]);
      return next.map((n,p)=>o.bandung && old.some((b,q)=>b<old[p] && next[q]>n)?0:n);
    }
    const closingBonus=(o,c)=>o.bandung?(wild(c)?500:250):10*value(c);
    function finish(s,reason,c) {
      const closer=reason==='close'?s.turn:-1;
      const bonus=closer<0?0:closingBonus(s.o,c);
      const plans=s.hand.map((h,p)=>{
        const table=s.table.filter(m=>m.p===p);
        const plan=best(h,s.o,table.some(natural));
        const ready=table.some(natural) || plan.groups.some(natural);
        const locked=sum(table,m=>ready?m.points:-sum(m.cards,value));
        return {...plan,score:plan.score+locked+(p===closer?bonus:0)};
      });
      const scores=plans.map(x=>x.score);
      const leaders=closer>=0?[closer]:range(4).filter(p=>scores[p]===Math.max(...scores));
      const winner=leaders.length===1?leaders[0]:-1;
      const before=s.totals;
      s.totals=tally(before,scores,s.o);
      const high=Math.max(...s.totals);
      const champion=s.o.bandung && high>=1000 && s.totals.indexOf(high)===s.totals.lastIndexOf(high)?s.totals.indexOf(high):-1;
      s.result={reason,c,bonus,plans,scores,leaders,winner,champion,before};
      s.phase='end';
    }
    function play(s,{type,c,depth,cards:chosen,as,opening}) {
      if(s.result) return false;
      const p=s.turn, h=s.hand[p];
      const record={p,type};
      function lock(m){
        s.table.push({...m,p});
        for(const x of m.cards) if(h.includes(x)) h.splice(h.indexOf(x),1);
      }
      if(s.phase==='draw'){
        if(type==='draw'){
          if(!s.stock.length) finish(s,'stock');
          else { h.push(s.stock.pop()); s.phase='discard'; }
        } else if(type==='take'){
          const pick=picks(s,depth).find(m=>chosen?.length===m.cards.length && m.cards.every(x=>chosen.includes(x)) &&
            (!as || String(as)===String(m.as)) && (!opening || String(opening)===String(m.opening?.cards)));
          if(!pick) return false;
          const {opening:first,...m}=pick;
          record.cards=s.pile.splice(-depth);
          if(first) lock(first);
          lock(m); h.push(...record.cards.slice(1)); s.phase='discard';
        } else return false;
      } else if(type==='lay' && s.o.bandung && chosen?.length<h.length){
        if(!chosen.every(x=>h.includes(x)) || new Set(chosen).size!==chosen.length) return false;
        const m=groups(chosen,s.o).sort((a,b)=>b.points-a.points).find(m=>m.cards.length===chosen.length &&
          (opened(s) || natural(m)) && (!as || String(as)===String(m.as)));
        if(!m) return false;
        lock(m); record.cards=m.cards;
      } else if(type==='close' || type==='discard'){
        if(!h.includes(c) || type==='discard' && h.length===1 && !wild(c)) return false;
        if(type==='close'){
          const plan=close(s,c);
          if(!plan) return false;
          plan.groups.forEach(lock);
        }
        h.splice(h.indexOf(c),1);
        s.pile.push(c);
        record.cards=[c];
        if(type==='close') finish(s,'close',c);
        else if(wild(c)) finish(s,'joker',c);
        else if(s.o.bandung && !s.stock.length) finish(s,'stock');
        else { s.turn=(p+1)%4; s.phase='draw'; }
      } else return false;
      s.log.push(record); s.moves++;
      return true;
    }
    function bestClose(h,o,ready){
      if(h.length!==1 && h.length<4) return;
      let top;
      for(const c of h){
        const plan=best(h.filter(x=>x!==c),o,ready,true);
        if(!plan) continue;
        const score=plan.score+closingBonus(o,c);
        if(!top || score>top.score) top={c,score};
      }
      return top;
    }
    function choose(s,l){
      const h=s.hand[s.turn], ready=opened(s);
      if(s.phase==='draw'){
        let pick, most=-Infinity, winning=false;
        for(let d=1;d<=Math.min(s.pile.length,s.o.bandung?7:3);d++){
          if(l===1 && (d>1 || rand()<.45)) continue;
          for(const m of picks(s,d)){
            const points=m.points+(m.opening?.points || 0);
            let gain=points-(d-1)*(l===3?6:2), end;
            if(l===3){
              const left=h.filter(x=>!m.cards.includes(x) && !m.opening?.cards.includes(x));
              if(d>1) left.push(...s.pile.slice(1-d));
              end=bestClose(left,s.o,ready || natural(m) || !!m.opening);
              if(end) gain=points+end.score;
            }
            if(winning && !end) continue;
            if(end && !winning || gain>most){
              winning=!!end;
              most=gain;
              pick={type:'take',depth:d,cards:m.cards,as:m.as,opening:m.opening?.cards};
            }
          }
        }
        return pick && (most>0 || !s.stock.length)?pick:{type:'draw'};
      }
      const plan=best(h,s.o,ready);
      if(h.length===1 || plan.groups.length){
        const end=bestClose(h,s.o,ready);
        if(end) return {type:'close',c:end.c};
      }
      const loose=plan.loose.length?plan.loose:h;
      const pool=loose.some(x=>!wild(x))?loose.filter(x=>!wild(x)):loose;
      if(l===1) return {type:'discard',c:pool[Math.floor(rand()*pool.length)]};
      function cost(c){
        let n=value(c);
        if(l===3) for(const x of loose){
          if(x===c || wild(x)) continue;
          if(rk(x)===rk(c)) n-=ready?9:3;
          if(su(x)!==su(c)) continue;
          const dist=Math.abs(rk(x)-rk(c));
          if(!s.o.bandung && (!rk(x)||!rk(c)||(rk(x)>=10)!==(rk(c)>=10))) continue;
          const gap=s.o.bandung?Math.min(dist,13-dist):dist;
          if(gap<=2) n-=(gap===1?10:6)*(ready?1:2);
        }
        return n;
      }
      return {type:'discard',c:pool.reduce((a,b)=>cost(a)>cost(b)?a:b)};
    }
    return {start,view,best,picks,play,choose,close,tally,value,natural,opened};
  }

  const gin=ginRules();
   
  function pifeRules() {
    const nextRank = c => su(c) * 13 + (rk(c) + 1) % 13;
    const patterns = [];
    function templates() {
      if (patterns.length) return patterns;
      for (const r of range(13)) {
        const four = range(4).map(s => 13*s + r);
        for (const c of four) patterns.push(four.filter(x => x !== c));
        patterns.push(four);
      }
      for (const s of range(4)) for (let n = 3; n <= 10; n++)
        for (let lo = 0; lo+n <= 14; lo++) patterns.push(range(n).map(i => s*13 + (lo+i)%13));
      return patterns;
    }

     
     
    function search(hand, joker = -1, plain = [], outs = false) {
      const all = (1 << hand.length) - 1, byFace = range(52).map(() => []);
      const jokers = [], full = new Map(), short = new Map();
      hand.forEach((c,i) => {
        byFace[face(c)].push(i);
        if (face(c) === joker && !plain.includes(c)) jokers.push(i);
      });
      const line = [];
      function match(pattern, k, mask, sub, need) {
        if (k === pattern.length) {
          if (need !== -1) short.set(mask*52 + need, {mask, need, size:k});
          else if (!full.has(mask) || sub < 0) full.set(mask, {
            mask, cards:line.slice(0,k).map(i => hand[i]), as:pattern[sub] ?? -1,
            substitute:sub < 0 ? -1 : hand[line[sub]], set:rk(pattern[0]) === rk(pattern[1])
          });
          return;
        }
        const f = pattern[k];
        for (const i of byFace[f]) if (!(mask & 1 << i)) {
          line[k] = i;
          match(pattern,k+1,mask | 1 << i,sub,need);
        }
        if (sub < 0 && f !== joker) for (const i of jokers) if (!(mask & 1 << i)) {
          line[k] = i;
          match(pattern,k+1,mask | 1 << i,k,need);
        }
        if (outs && need < 0) {
          match(pattern,k+1,mask,sub,f);
          if (sub < 0 && joker >= 0 && f !== joker) match(pattern,k+1,mask,k,joker);
        }
      }
      for (const pattern of templates()) {
        let missing = 0;
        for (const f of pattern) if (!byFace[f].length && ++missing > 2) break;
        if (missing <= Number(outs) + Number(!!jokers.length || outs && joker >= 0))
          match(pattern,0,0,-1,-1);
      }
      const memo = new Map();
      function best(mask = all) {
        if (memo.has(mask)) return memo.get(mask);
        let found = { size:0, groups:[] };
        for (const g of full.values()) if ((mask & g.mask) === g.mask) {
          const rest = best(mask ^ g.mask), size = rest.size + g.cards.length;
          if (size > found.size) found = { size, groups:[g,...rest.groups] };
        }
        memo.set(mask,found);
        return found;
      }
      function chances(mask) {
        const sizes = new Map();
        for (const g of short.values()) if ((mask & g.mask) === g.mask) {
          const size = g.size + best(mask ^ g.mask).size;
          if (size > (sizes.get(g.need) || 0)) sizes.set(g.need,size);
        }
        return sizes;
      }
      return {all, best, chances, groups:[...full.values()]};
    }

    function start(options = {}, previous) {
      const o = {players:3, mode:0, strict:false, lives:7, ...options};
      const lives = previous ? previous.lives.slice() : range(o.players).map(() => o.lives);
      const active = range(o.players).filter(p => lives[p] > 0);
      const stock = shuffle(range(104)), hand = range(o.players).map(() => []);
      for (let i = 0; i < 9; i++) for (const p of active) hand[p].push(stock.pop());
      const vira = o.mode ? stock.pop() : -1;
      return {o, hand, stock, vira, joker:vira < 0 ? -1 : nextRank(vira), plain:[],
        pile:[stock.pop()], by:-1, passed:[], taken:hand.map(() => []), ready:hand.map(() => false),
        turn:active[0], phase:'draw', active, lives, turns:0, drawn:-1, result:null};
    }
    const next = (s,p) => s.active[(s.active.indexOf(p)+1) % s.active.length];
    const top = s => s.pile.at(-1);
     
    function view(s,p = s.turn) {
      return {h:s.hand[p], joker:s.joker, plain:s.plain, pile:s.pile, vira:s.vira,
        blocked:s.phase === 'play' && s.taken[p].includes(s.drawn) ? face(s.drawn) : -1,
        interest:s.taken[next(s,p)], exposed:s.taken.flat(), phase:s.phase,
        strict:s.o.strict, repeated:s.passed.includes(top(s))};
    }
    function allowed(v,c) { return face(c) !== v.blocked; }
    function finish(v, take = false, lookup) {
      const c = top(v);
      if (take && c == null) return null;
      const h = take ? [...v.h,c] : v.h;
      const q = lookup || search(h,v.joker,take ? [...v.plain,c] : v.plain);
      const win = groups => ({type:'finish', take, groups});
      if (v.joker >= 0 && q.best().size === 10) return win(q.best().groups);
      for (let i = h.length - 1; i >= 0; i--) {
        if (take ? face(h[i]) === face(c) : !allowed(v,h[i])) continue;
        const b = q.best(q.all ^ (1 << i));
        if (b.size === 9) return {...win(b.groups), c:h[i]};
      }
      return null;
    }
    function claim(s, after) {
      s.phase = 'draw';
      s.turn = next(s,s.by);
      if (s.o.strict) return;
      for (let p = next(s,after); p !== s.by; p = next(s,p)) {
        if (s.o.mode && !s.ready[p]) continue;
        if (finish(view(s,p),true)) {
          s.turn = p;
          s.phase = 'claim';
          return;
        }
      }
    }
    function waiting(v,c) {
      const q = search(v.h.filter(x => x !== c),v.joker,v.plain,true);
      for (const [f,n] of q.chances(q.all)) {
        if (n < 9) continue;
        const copy = [f,f+52].find(x => !v.h.includes(x) && x !== v.vira);
        if (copy != null && finish({...v,h:v.h.filter(x => x !== c),pile:[copy]},true)) return true;
      }
      return false;
    }
    function end(s,p,groups) {
      const ten = s.hand[p].length === 10;
      if (s.o.mode) for (const i of s.active) if (i !== p)
        s.lives[i] = Math.max(0,s.lives[i] - (ten ? 2 : 1));
      s.result = {winner:p, groups, ten, over:!s.o.mode || s.lives.filter(Boolean).length === 1};
      s.phase = 'end';
    }
    function draw(s,p,take) {
      const c = take ? s.pile.pop() : s.stock.pop();
      if (take) {
        s.passed.push(c);
        s.taken[p].push(c);
        if (face(c) === s.joker) s.plain.push(c);
        s.by = -1;
      } else s.passed = [];
      s.ready[p] = false;
      s.drawn = c;
      s.hand[p].push(c);
      s.phase = 'play';
    }
    function discard(s,p,c) {
      s.hand[p].splice(s.hand[p].indexOf(c),1);
      s.taken[p] = s.taken[p].filter(x => x !== c);
      s.plain = s.plain.filter(x => x !== c);
      s.drawn = -1;
      s.pile.push(c);
      s.by = p;
      s.turns++;
      if (!s.stock.length) s.stock = shuffle(s.pile.splice(0,s.pile.length-1));
    }
    function play(s,a) {
      if (s.result || !a) return false;
      const p = s.turn, v = view(s);
      if (s.phase === 'claim' && a.type === 'pass') claim(s,p);
      else if (s.phase === 'draw' && (a.type === 'take' ? s.pile.length : a.type === 'draw' && s.stock.length))
        draw(s,p,a.type === 'take');
      else if (a.type === 'finish') {
        const win = finish(v,s.phase !== 'play');
        if (!win) return false;
        if (win.take) draw(s,p,true);
        if (win.c != null) discard(s,p,win.c);
        end(s,p,win.groups);
      } else if (s.phase === 'play' && a.type === 'discard' && v.h.includes(a.c) && allowed(v,a.c)) {
        if (a.ready && (!s.o.mode || s.o.strict || !waiting(v,a.c))) return false;
        discard(s,p,a.c);
        const b = search(v.h,v.joker,s.plain).best();
        if (b.size === 9) end(s,p,b.groups);
        else {
          s.ready[p] = !!a.ready;
          claim(s,p);
        }
      } else return false;
      return true;
    }

    function pair(a,b) {
      if (face(a) === face(b)) return 0;
      if (rk(a) === rk(b)) return 3;
      if (su(a) !== su(b)) return 0;
      const d = Math.abs(rk(a)-rk(b));
      return d === 1 || d === 12 ? 3 : d === 2 || d === 11 && (!rk(a) || !rk(b)) ? 1 : 0;
    }
    function choose(state,level = 2) {
      const v = state.h ? state : view(state), take = v.phase !== 'play', c = top(v);
      if (take && c == null) return {type:'draw'};
      const h = take ? [...v.h,c] : v.h, plain = take ? [...v.plain,c] : v.plain;
      const q = search(h,v.joker,plain,level === 3);
      const win = finish(v,take,q);
      if (win) return win;
       
      if (take && v.repeated) return {type:'draw'};
      const unseen = Array(52).fill(2);
      for (const x of new Set([...v.h,...v.pile,...v.exposed,v.vira])) if (x >= 0) unseen[face(x)]--;
      function score(i) {
        if (!take && !allowed(v,h[i])) return -Infinity;
        const mask = q.all ^ (1 << i);
        const kept = h.filter((_,k) => k !== i);
        let value = 0;
        for (const [j,x] of kept.entries()) {
          if (face(x) === v.joker && !plain.includes(x)) value += 30;
          for (let k = 0; k < j; k++) value += pair(x,kept[k]);
        }
        if (level > 1) value += 100 * q.best(mask).size;
        if (level === 3) {
          for (const [f,n] of q.chances(mask)) value += unseen[f] * (n >= 9 ? 60 : n);
          for (const x of v.interest) value -= 8 * pair(h[i],x);
        }
        return value;
      }
      let at = h.length-1, best = score(at);
      for (let i = at-1; i >= 0; i--) {
        const n = score(i);
        if (n > best) { best = n; at = i; }
      }
      if (take) return {type:face(h[at]) === face(c) ? 'draw' : 'take'};
      return {type:'discard', c:h[at], ready:v.joker >= 0 && !v.strict && waiting(v,h[at])};
    }
    return {spec:{wild},start,view,search,finish,waiting,allowed,play,choose,nextRank};
  }

   
  function balkanRules() {
    const cost = (c,ten) => wild(c) ? 20 : rk(c) ? Math.min(10,rk(c)+1) : ten ? 10 : 11;
    const total = (h,ten) => sum(h,c=>cost(c,ten));
    function start(o={},prior) {
      const n = o.players || 2, active = range(n), first = prior ? (prior.first+1)%n : 0;
      const stock = shuffle(range(108)), hand = active.map(p=>stock.splice(-14-(p===first)));
      return {o:{...o,players:n},active,first,turn:first,hand,stock,pile:[],table:[],open:active.map(()=>false),
        totals:prior ? prior.totals.slice() : active.map(()=>0),phase:'play',turns:0,by:{},taken:null,draft:null};
    }
    function meld(h,ten=false) {
      const n = h.length, real = h.filter(c=>!wild(c)), js = h.filter(wild), out = [];
      if (n<3 || n>13 || real.length<=js.length || new Set(real.map(face)).size!==real.length) return out;
      const r = rk(real[0]), s = su(real[0]);
      if (n<=4 && js.length<=1 && real.every(c=>rk(c)===r)) {
        const points = n*cost(real[0],ten);
        if (!js.length) return [{cards:h.slice(),set:true,as:{},points}];
        for (let k=0;k<4;k++) if (!real.some(c=>su(c)===k))
          out.push({cards:h.slice(),set:true,as:{[js[0]]:13*k+r},points});
      } else if (real.every(c=>su(c)===s)) {
        const at = [];
        for (const c of real) at[rk(c)] = c;
        for (let lo=14-n;lo>=0;lo--) {
          const line = [], as = {};
          let j=0, points=0;
          for (let k=lo;k<lo+n;k++) {
            let c = at[k%13];
            if (c==null) {
              if (j===js.length || wild(line.at(-1))) break;
              c = js[j++]; as[c] = 13*s+k%13;
            }
            line.push(c);
            points += !k && !ten ? 1 : cost(13*s+k%13,ten);
          }
          if (line.length===n && j===js.length) out.push({cards:line,lo,as,points});
        }
      }
      return out;
    }
    function attach(g,c,ten) {
      const swap = !wild(c) && g.cards.find(x=>wild(x) && g.as[x]===face(c));
      if (swap) {
        const as = {...g.as}; delete as[swap];
        return [{group:{...g,as,cards:g.cards.map(x=>x===swap?c:x)},swap}];
      }
      if (!wild(c)) {
        if (g.set && rk(c)!==rk(g.cards.find(x=>!wild(x)))) return [];
        if (!g.set && (su(c)!==su(g.cards.find(x=>!wild(x))) ||
          rk(c)!==g.lo-1 && rk(c)!==(g.lo+g.cards.length)%13)) return [];
      }
      const h = [...g.cards,c], out = [];
       
      for (const m of meld(h,ten)) {
        if (!g.set && !(m.lo===g.lo || m.lo===g.lo-1)) continue;
        if (!g.set) {
          const start = g.lo-m.lo;
          if (!g.cards.every((x,i)=>wild(x)?wild(m.cards[i+start]):x===m.cards[i+start])) continue;
          if (wild(c)) {
            const j = m.cards[start?0:h.length-1];
            if (!wild(j)) continue;
            const as = {...g.as,[c]:m.as[j]};
            m.cards = start ? [c,...g.cards] : h; m.as = as;
          }
        }
        if (Object.keys(g.as).every(j=>g.as[j]===m.as[j])) out.push({group:m});
      }
      return out;
    }
    function view(S) {
      const {turn:p,phase,o,open,taken,draft,table} = S;
      return {p,phase,turns:S.turns,ten:o.ten,opened:open[p],taken,top:S.pile.at(-1),stock:S.stock.length,
        ...(draft || {h:S.hand[p],table,points:0,reuse:null})};
    }
    function ways(v,list,index=-1) {
      if (!list.length || new Set(list).size!==list.length || !list.every(c=>v.h.includes(c)) ||
          v.reuse!=null && !list.includes(v.reuse)) return [];
      const choices = index===-1 ? meld(list,v.ten).map(group=>({group})) :
        v.opened && list.length===1 && v.table[index] ? attach(v.table[index],list[0],v.ten) : [];
      return choices.filter(x=>{
        if (!x.swap) return list.length<v.h.length;
        if (v.h.length<2) return false;
        const next={...v,...stage(v,list,index,x)};
        return next.table.some(m=>attach(m,x.swap,v.ten).length) ||
          candidates(next).some(m=>m.a.cards.includes(x.swap));
      });
    }
    function stage(v,list,index,{group,swap}) {
      const h = v.h.filter(c=>!list.includes(c)), table = v.table.slice();
      if (swap) h.push(swap);
      table[index<0?table.length:index] = {...group,owner:index<0?v.p:table[index].owner};
      return {h,table,reuse:swap??null,points:v.points+(index<0?group.points:0)};
    }
    function blocked(v) {
      if (v.reuse!=null) return 'reuse';
      if (v.taken!=null && v.h.includes(v.taken)) return 'must';
      if (!v.opened && v.points && v.points<51) return 'short';
      return '';
    }
    function finish(S,p) {
      const held = S.hand.map(h=>total(h,S.o.ten)), pts = S.active.map(i=>i===p?sum(held,x=>x):0);
      if (p>=0) S.totals[p]+=pts[p];
      S.result = {closer:p,winner:p>=0 && (!S.o.race || S.totals[p]>=100)?p:-1,held,pts};
    }
    function play(S,a) {
      if (S.result || !a) return false;
      const v = view(S), p = v.p;
      if (S.phase==='draw') {
        if (a.type==='take' && S.pile.length) S.hand[p].push(S.taken=S.pile.pop());
        else if (a.type==='draw' && S.stock.length) S.hand[p].push(S.stock.pop());
        else return false;
        S.phase='play'; return true;
      }
      if (a.type==='lay') {
        const index = a.index ?? -1, list = a.cards || [], choice = ways(v,list,index)[a.choice??0];
        if (!choice) return false;
        S.draft = stage(v,list,index,choice);
        return true;
      }
      if (a.type!=='discard' || blocked(v) || !v.h.includes(a.c)) return false;
      if (v.points) S.open[p]=true;
      for (const c of S.hand[p]) if (!v.h.includes(c)) S.by[c]=p;
      S.table=v.table; S.hand[p]=v.h.filter(c=>c!==a.c);
      S.pile.push(a.c); S.by[a.c]=p; S.draft=null; S.taken=null; S.turns++;
      if (!S.hand[p].length) finish(S,p);
      else {
        S.turn=(p+1)%S.hand.length; S.phase='draw';
        if (!S.stock.length) {
          S.stock=shuffle(S.pile.splice(0,S.pile.length-1));
           
           
          if (!S.stock.length || S.hand.every(h=>h.length<3) &&
              !S.table.some(g=>{
                const exposed=cards(S.table);
                return range(108).some(c=>!exposed.includes(c) && attach(g,c,S.o.ten).some(x=>!x.swap)) ||
                  exposed.some(j=>wild(j) && S.table.some(m=>m.as[j]!=null &&
                    (!exposed.includes(m.as[j]) || !exposed.includes(m.as[j]+52))) &&
                    attach(g,j,S.o.ten).some(x=>!x.swap));
              })) finish(S,-1);
        }
      }
      return true;
    }

     
    function candidates(v) {
      const {h,ten} = v, buckets=range(17).map(()=>[]), js=[], found=new Map();
      h.forEach((c,i)=>{
        if (wild(c)) js.push(i);
        else { buckets[rk(c)].push(i); buckets[13+su(c)].push(i); }
      });
      for (const [k,b] of buckets.entries()) {
        if (b.length<2) continue;
        const list=[];
        function visit(i,mask,j) {
          if (list.length>=3 && list.length<h.length && list.length>2*j) {
            meld(list,ten).forEach((group,choice)=>{
              if (!found.has(mask) || found.get(mask).group.points<group.points)
                found.set(mask,{mask,group,a:{type:'lay',index:-1,cards:list.slice(),choice}});
            });
          }
          if (list.length>=h.length-1) return;
          for (;i<b.length+js.length;i++) {
            const joker=i>=b.length, pos=joker?js[i-b.length]:b[i], c=h[pos];
            if (joker && (list.length<=2*j+1 || k<13 && j)) break;
            if (!joker && list.some(x=>face(x)===face(c))) continue;
            list.push(c); visit(i+1,mask|1<<pos,j+Number(joker)); list.pop();
          }
        }
        visit(0,0,0);
      }
      return [...found.values()];
    }
    function search(v,level) {
      const hard=level===3, easy=level===1, moves=candidates(v);
      let best, stop=false;
      const seen=new Set();
      const needs = (h,c) => h.some(x=>x!==c && !wild(x) && face(c)!==face(x) &&
        (rk(x)===rk(c) || su(x)===su(c) && (Math.abs(rk(x)-rk(c))<=2 || !rk(x) && rk(c)>=11 || !rk(c) && rk(x)>=11)));
      function score(now,first) {
        if (blocked(now)) return;
        const {h,ten,table} = now;
        let drop, high=-Infinity;
        for (const c of h) {
          const priority = easy ? (wild(c)?-1:0) : hard ?
            cost(c,ten)*.22-(wild(c)?50:needs(h,c)?6:0)-(table.some(g=>attach(g,c,ten).length)?3:0) : cost(c,ten);
          if (priority>high) { high=priority; drop=c; }
        }
        const rest=h.filter(x=>x!==drop);
        const loss=hard ? rest.length*17+sum(rest,c=>wild(c)?-14:cost(c,ten)*.22-(needs(rest,c)?4:0)) :
          easy ? rest.length : total(rest,ten);
        if (!best || loss<best.loss) best={loss,action:first || {type:'discard',c:drop}};
        if (!rest.length || easy && first) stop=true;
      }
      function extend(now,first,depth,used) {
        if (stop) return;
        score(now,first);
        if (stop || !now.opened || now.h.length<2) return;
        if (depth>0) {
          const key=now.h.join('.')+'|'+now.reuse+'|'+now.table.map(g=>g.cards.join('.')+':'+Object.values(g.as)).join('/');
          if (seen.has(key) || seen.size>=240) return;
          seen.add(key);
        }
        for (let i=0;i<now.table.length;i++) for (const c of now.h) {
          if (now.reuse!=null && c!==now.reuse || used.includes(c)) continue;
          const options=attach(now.table[i],c,v.ten);
          for (let choice=0;choice<options.length;choice++) {
            const x=options[choice];
            if (x.swap && ((!hard && v.turns<90 && v.reuse==null) || used.includes(x.swap))) continue;
            const a={type:'lay',index:i,cards:[c],choice};
            const next={...now,...stage(now,[c],i,x)};
            if (x.swap) {
              for (const m of candidates(next)) if (m.a.cards.includes(x.swap))
                extend({...next,...stage(next,m.a.cards,-1,m)},first||a,depth+1,[...used,c]);
            }
            extend(next,first||a,depth+1,[...used,c]);
            if (stop || !hard && best && first) return;
          }
        }
      }
      function visit(now,mask,from,first) {
        if (stop) return;
        if (now.opened || now.points>=51) extend(now,first,0,[]);
        if (stop || now.h.length<=3) return;
        for (let i=from;i<moves.length;i++) {
          const m=moves[i];
          if (mask&m.mask || m.a.cards.length>=now.h.length || now.reuse!=null && !m.a.cards.includes(now.reuse)) continue;
          visit({...now,...stage(now,m.a.cards,-1,m)},mask|m.mask,i+1,first||m.a);
          if (stop) break;
        }
      }
      visit(v,0,0,null);
      if (!best && !easy && !v.opened && !v.points && v.taken==null) {
         
         
        const partition = typeof MeldSearch==='undefined' ? require('./meld-search.js') : MeldSearch;
        const val=c=>cost(c,v.ten);
        const {scores,loose}=partition(v.h,moves.map(m=>({mask:m.mask,points:total(m.a.cards,v.ten)})),val,true);
        const rotate=v.turns>45 && v.turns%5<2;
        let least=Infinity;
        v.h.forEach((c,i)=>{
          const pairs=hard && needs(v.h,c)?6:0;
          const loss=rotate ? i+val(c)*.2 : scores[i]+pairs+(hard?loose[i].toString(2).split('1').length:0);
          if (loss<least) { least=loss; best={action:{type:'discard',c},loss}; }
        });
      }
      if (!best) score(v,null);
      return best;
    }
    function choose(S,level) {
      const v=view(S);
      if (v.phase==='draw') {
        if (v.top!=null && (level>1 || wild(v.top) || v.opened)) {
          const plan=search({...v,h:[...v.h,v.top],taken:v.top},level);
          if (plan) return {type:'take'};
        }
        return {type:'draw'};
      }
      return search(v,level)?.action;
    }
    return {start,view,play,ways,blocked,choose,spec:{wild,meld},search};
  }

  const games = { balkanremi:balkanRules(), rummyfive:pointsRules(), pife:pifeRules(), remi:remiRules(), survivors, remik: localGame(true), zoliky: localGame(false), carioca: engine(carioca), canasta: canastaRules(), handfoot: canastaRules(true), rami: engine(rami), basic:basicRules(gin), gin, romme: engine(romme), scala40: engine(scala), burako: engine(burako), burraco: engine(burraco), buraco: engine(buraco), tranca: engine(tranca), canastra: engine(canastra), su, rk, cards, random: (f) => { rand = f; } };
  const indian = typeof IndianRules === 'function' ? IndianRules :
    typeof module === 'object' ? require('./indian-rules.js') : null;
  if (indian) games.indian = indian({range,shuffle,rand:()=>rand(),face,su,rk,wild});
  const sevenbridge = typeof SevenBridgeRules==='function' ? SevenBridgeRules : typeof module==='object' && require('./sevenbridge-rules.js');
  if (sevenbridge) games.sevenbridge = sevenbridge({rand:()=>rand()});
   
   
  for (const [id, G] of Object.entries(games)) if (G.choose) G.choose = Levels.wrap(id==='canasta' ? S=>S.o.italian?'canastone':id : id === 'buraco' ? (S) => S.o.aberto ? 'buraco-aberto' : id : id === 'canastra' ? (S) => S.o.players === 2 ? 'canastra-2' : id : id, G.choose, () => rand(), 1);
   
  const distinct = plans => {
    const seen = new Set(), look = c => c >= 104 ? 'joker' : c % 52;
    return plans.filter(({ groups }) => {
      const key = groups.map(g => (g.as ?? '')+':'+g.cards.map(look).sort()).sort().join('|');
      return !seen.has(key) && seen.add(key);
    });
  };
  Object.defineProperty(games, 'distinct', { value: distinct });
  return games;
})();
if (typeof module === 'object') module.exports = Rummy;
 
;(() => {
  const games = typeof module === 'object' ? require('./rummy-rules.js') : Rummy;
  const levels = typeof module === 'object' ? require('./levels.js') : Levels;
  const {face} = typeof module === 'object' ? require('./scala-meld.js') : ScalaMeld;
  const {su,rk,cards} = games;
  const setRandom = games.random;
  let rand = Math.random;
  games.random = f => { setRandom(f); rand = f; };
  const range = n => Array.from({length:n}, (_,i)=>i);
  const sum = (a,f) => a.reduce((n,c)=>n+f(c),0);
  function shuffle(a) {
    for (let i=a.length-1;i>0;i--) {
      const j=Math.floor(rand()*(i+1));
      [a[i],a[j]]=[a[j],a[i]];
    }
    return a;
  }

  function continentalRules() {
     
    const joker = c => c >= 104 && c < 108 || c >= 208;
    const contracts = [[2,0],[1,1],[0,2],[3,0],[2,1],[1,2],[0,3]];
    const cost = (c,pips) => joker(c) ? 50 : !rk(c) ? 20 : pips ? Math.min(10,rk(c)+1) : rk(c)<7 ? 5 : 10;
    const step = (x,k) => su(x)*13+(rk(x)+k+13)%13;
    function start(o, prev) {
      const deal = prev ? prev.deal+1 : 0, n = o.players, turn = deal%n;
      const stock = range(108);
      if (n===4 && deal===6) stock.push(...range(54).map(i=>156+i));
      shuffle(stock);
      const hand = range(n).map(()=>[]);
      for (let i=0;i<n*(6+deal);i++) hand[(turn+i)%n].push(stock.pop());
      const penalty = stock.splice(0,Math.floor(stock.length/3));
      return {o, hand, stock, penalty, pile:[stock.pop()], turn, offer:turn, phase:'offer',
        deal, turns:0, table:[], by:{}, totals:prev?.totals.slice() || range(n).fill(0),
        history:prev?.history.slice() || [], result:null};
    }
    const actor = s => s.phase==='offer' ? s.offer : s.turn;
    function finish(s,closer) {
      const points=s.hand.map(h=>sum(h,c=>cost(c,s.o.pips)));
      s.totals=s.totals.map((v,i)=>v+points[i]);
      s.history.push({points,closer,hand:s.hand.map(h=>h.slice()),totals:s.totals.slice()});
      s.phase='end';
      s.result={closer,leaders:s.totals.flatMap((x,i)=>x===Math.min(...s.totals)?[i]:[])};
    }
    function refill(s,stock,other) {
      if (!stock.length && other.length) stock.push(...other.splice(0,Math.ceil(other.length/2)));
      if (!stock.length && s.pile.length>1) stock.push(...shuffle(s.pile.splice(0,s.pile.length-1)));
      return stock.length>0;
    }
    function view(s) {
      const p=actor(s);
      return {p, h:s.hand[p], top:s.pile.at(-1), active:s.turn===p, opened:s.table.some(g=>g.p===p),
        table:s.table, deal:s.deal, counts:s.hand.map(h=>h.length), phase:s.phase, pips:s.o.pips};
    }
     
     
    const windows=range(52).map(x=>range(4).map(i=>step(x,i)));
    function components(h,deal) {
      const [sets,runs]=contracts[deal], ranks=Array(13), faces=Array(52), js=[];
      for (const c of h) {
        if (joker(c)) js.push(c);
        else {
          if (sets) (((o$,k$,v$)=>o$[k$] ?? (o$[k$]=v$()))(ranks,rk(c),()=>([]))).push(c);
          if (runs) (((o$,k$,v$)=>o$[k$] ?? (o$[k$]=v$()))(faces,face(c),()=>([]))).push(c);
        }
      }
      const rows=[[],[]];
      if (sets) for (let i=0;i<13;i++) if (ranks[i]) rows[0].push({n:Math.min(3,ranks[i].length),r:i});
      if (runs) for (const w of windows) {
        let n=0;
        for (const x of w) if (faces[x]) n++;
        if (n) rows[1].push({n,w});
      }
      for (const list of rows) list.sort((a,b)=>b.n-a.n);
      return {rows,js,ranks,faces,sets,runs};
    }
     
    function plans(h,deal,limit=1) {
      const {rows,js,ranks,faces,sets,runs}=components(h,deal);
      const used=new Set(), chosen=[], out=[];
      function visit(left,count,first,j) {
        if (out.length>=limit) return;
        if (!left && !count) { out.push(chosen.slice()); return; }
        const list=rows[left?1:0], size=left?4:3;
        for (let i=first;i<list.length && out.length<limit;i++) {
          const {n,w,r}=list[i];
          if (j+size-n>js.length) break;
          const values=w ? w.map(x=>faces[x]?.find(c=>!used.has(c))) :
            ranks[r].filter(c=>!used.has(c)).slice(0,3);
          values.length=size;
           
           
          const variants=j<js.length && left+count>1 ? 1<<size : 1;
          for (let mask=0;mask<variants && out.length<limit;mask++) {
            let next=j, real=0;
            const group=[], as={};
            for (let k=0;k<size;k++) {
              let c=values[k];
              if (mask>>k&1) {
                if (c==null || !left && values[k+1]!=null && !(mask>>(k+1)&1)) break;
                c=null;
              }
              if (c==null) {
                c=js[next++];
                if (c==null) break;
                as[c]=w?w[k]:r+13*(k%4);
              } else real++;
              group.push(c);
            }
            if (group.length!==size || !real) continue;
            for (const c of group) used.add(c);
            chosen.push({set:!left,cards:group,as});
            visit(left?left-1:0,left?count:count-1,left===1?0:i,next);
            chosen.pop();
            for (const c of group) used.delete(c);
          }
        }
      }
      visit(runs,sets,0,0);
      return out;
    }
    function extensions(g,c,replace=true) {
      const ways=[], list=g.cards;
      if (replace && !joker(c)) for (const id of list) if (g.as[id]===face(c)) {
        const as={...g.as}; delete as[id];
        ways.push({...g,cards:list.map(x=>x===id?c:x),as,swap:id});
      }
      const add=(x,front=false)=>{
        if (!joker(c) && face(c)!==x) return;
        ways.push({...g, cards:front?[c,...list]:[...list,c],as:joker(c)?{...g.as,[c]:x}:g.as});
      };
      if (g.set) {
        const r=rk(list.find(x=>!joker(x)));
        add(joker(c)?r:face(c));
        if (!joker(c) && rk(c)!==r) return [];
      } else if (list.length<13) {
        const x=g.as[list[0]]??face(list[0]);
        add(step(x,-1),true);
        add(step(x,list.length));
      }
      return ways;
    }
     
    function layoffs(table,c) {
      const moves=[];
      table.forEach((g,i)=>{
        for (const {swap,...group} of extensions(g,c)) {
          if (swap==null) moves.push({i,group});
          else table.forEach((other,k)=>{
            for (const target of extensions(i===k?group:other,swap,false))
              moves.push({i,group,swap,k,target});
          });
        }
      });
      return moves;
    }
    function play(s,a) {
      if (!a || s.result) return false;
      const v=view(s), {p,h,top,active}=v;
      if (a.p!=null && p!==a.p) return false;
      if (s.phase==='offer') {
        if (a.type==='pass') {
          s.offer=(p+1)%s.hand.length;
          if (s.offer!==s.turn) return true;
          s.phase='draw';
        } else if (a.type==='take' && top!=null) {
          if (!active && !refill(s,s.penalty,s.stock)) { finish(s,-1); return true; }
          h.push(s.pile.pop());
          if (!active) h.push(s.penalty.pop());
          s.phase=active?'play':'draw';
        } else return false;
        if (s.phase==='draw' && !refill(s,s.stock,s.penalty)) finish(s,-1);
        return true;
      }
      if (s.phase==='draw') {
        if (a.type!=='draw') return false;
        if (!refill(s,s.stock,s.penalty)) finish(s,-1);
        else { h.push(s.stock.pop()); s.phase='play'; }
        return true;
      }
      if (a.type==='open') {
        const list=a.cards;
        if (v.opened || !list || list.length!==6+s.deal || h.length<=list.length ||
            new Set(list).size!==list.length || !list.every(c=>h.includes(c))) return false;
        const groups=plans(list,s.deal,64)[a.choice||0];
        if (!groups) return false;
        for (const g of groups) s.table.push({...g,p});
        for (const c of list) { h.splice(h.indexOf(c),1); s.by[c]=p; }
        return true;
      }
      if (!h.includes(a.c)) return false;
      if (a.type==='lay' && v.opened && h.length>1) {
        const way=layoffs(s.table,a.c)[a.choice||0];
        if (!way) return false;
        s.table[way.i]=way.group;
        if (way.target) { s.table[way.k]=way.target; s.by[way.swap]=p; }
        h.splice(h.indexOf(a.c),1); s.by[a.c]=p;
        return true;
      }
      if (a.type!=='discard') return false;
      s.pile.push(a.c); s.by[a.c]=p;
      h.splice(h.indexOf(a.c),1);
      s.turns++;
      if (!h.length || s.turns>=1200) finish(s,h.length?-1:p);
      else { s.turn=(p+1)%s.hand.length; s.offer=s.turn; s.phase='offer'; }
      return true;
    }
     
     
    function protect(h,deal,level) {
      const {rows,ranks,faces,js,sets,runs}=components(h,deal);
      const keep=new Set(js), need=[sets,runs];
      while (need[0]+need[1]) {
        let best=[], kind, score=0;
        for (let k=0;k<2;k++) if (need[k]) {
          for (const {n,r,w} of rows[k]) {
            if (n/(3+k)<score) break;
            const list=[];
            if (k) {
              for (const x of w) {
                const c=faces[x]?.find(c=>!keep.has(c));
                if (c!=null) list.push(c);
              }
            } else for (const c of ranks[r]) if (!keep.has(c)) {
              list.push(c);
              if (list.length===3) break;
            }
            const value=list.length/(3+k);
            if (value>score) { best=list; kind=k; score=value; }
          }
        }
        if (!score) break;
        best.forEach(c=>keep.add(c));
        if (level===1) break;
        need[kind]--;
      }
      return keep;
    }
    function affinity(h,c,deal) {
      if (joker(c)) return 100;
      const [sets,runs]=contracts[deal];
      let same=0, seq=0;
      for (const x of h) if (x!==c && !joker(x)) {
        if (sets && rk(x)===rk(c)) same++;
        if (runs && su(x)===su(c)) {
          const d=Math.abs(rk(x)-rk(c));
          if (d) seq+=Math.max(0,4-Math.min(d,13-d));
        }
      }
      return Math.max(Math.min(2,same)*3,seq);
    }
    function choose(s,level) {
      const {h,deal,table,top,p,active,opened,counts,pips,phase}=view(s);
      if (phase==='draw') return {type:'draw'};
      if (phase==='offer') {
        const pass={type:'pass'}, take={type:'take'};
        if (top==null || opened) return pass;
        const value=affinity(h,top,deal);
        if (!value) return pass;
        if (!active && level===3 && (table.length || counts.some((n,i)=>i!==p && n<4))) return pass;
        if (level===1) return active || h.length<=deal+8 && value>=3 ? take : pass;
        const next=[...h,top];
        if (joker(top)) return take;
        if (level===3) {
          if (plans(next,deal).length && !plans(h,deal).length) return take;
          if (!active && (h.length>=deal+6+2*(contracts[deal][0]+contracts[deal][1]) || value<3)) return pass;
          const best=prospects(next,deal,pips);
          if (!best.has(top) || active && discard(next,deal,level,pips,false)===top) return pass;
          return take;
        }
        if (!active && (h.length>=deal+10 || value<3)) return pass;
        const covered=protect(next,deal,level);
        return covered.has(top) && (!active || discard(next,deal,level,pips,false)!==top)?take:pass;
      }
      if (h.length>1) {
        if (!opened) {
          const options=plans(h,deal,level===3?12:1);
          let best, low=Infinity;
          for (const groups of options) {
            const list=cards(groups);
            let loss=0;
            for (const c of h) if (!list.includes(c) && !layoffs([...table,...groups],c).length)
              loss+=cost(c,pips);
            if (loss<low) { low=loss; best=list; }
          }
          if (best) return {type:'open',cards:best};
        } else {
          for (const c of h) if (layoffs(table,c).length) return {type:'lay',c};
        }
      }
      return {type:'discard',c:discard(h,deal,level,pips,opened)};
    }
     
     
    function prospects(h,deal,pips) {
      const {rows,ranks,faces,js,sets,runs}=components(h,deal);
      const used=new Set(js);
      let high=-1, best;
      function visit(left,count,start,score) {
        if (score>high) { high=score; best=new Set(used); }
        const list=rows[left?1:0];
        for (let i=start;i<list.length && (left || count);i++) {
          const {n,w,r}=list[i];
          if (n<2) break;
          const listCards=w?w.map(x=>faces[x]?.find(c=>!used.has(c))).filter(c=>c!=null):
            ranks[r].filter(c=>!used.has(c)).slice(0,3);
          if (listCards.length<2) continue;
          for (const c of listCards) used.add(c);
          const value=listCards.length*30+listCards.length**2*4-sum(listCards,c=>cost(c,pips))*.2;
          visit(left?left-1:0,left?count:count-1,left===1?0:i,score+value);
          for (const c of listCards) used.delete(c);
        }
        if (left && count) visit(0,count,0,score);
      }
      visit(runs,sets,0,0);
      return best;
    }
    function discard(h,deal,level,pips,opened) {
      const keep=opened?new Set():level===3?prospects(h,deal,pips):protect(h,deal,level);
      let drop, low=Infinity;
      for (const c of h) {
        const held=keep.has(c), fit=opened?0:affinity(h,c,deal);
        const score=level===3 ? (held?70:0)+fit*3-cost(c,pips) :
          (held?100:0)+fit*4-(level===1?0:cost(c,pips));
        if (score<low) { drop=c; low=score; }
      }
      return drop;
    }
    return {start,actor,view,play,choose,plans,layoffs,cost,contracts,spec:{wild:joker}};
  }

  function phomRules() {
    const points = c => rk(c)+1;
    const total = h => sum(h,points);
    const sorted = h => [...h].sort((a,b)=>a-b);
    function valid(list) {
      const h=sorted(list);
      return h.length>=3 && new Set(h).size===h.length &&
        (h.every(c=>rk(c)===rk(h[0])) || h.every((c,i)=>su(c)===su(h[0]) && c===h[0]+i));
    }

     
     
    function layouts(hand,taken=[]) {
      const h=sorted(hand), lock=h.reduce((m,c,i)=>taken.includes(c)?m|1<<i:m,0);
      if (taken.some(c=>!h.includes(c))) return [];
      const sets=[], buckets=Array.from({length:17},()=>[]);
      h.forEach((c,i)=>{
        buckets[rk(c)].push(i);
        buckets[13+su(c)].push(i);
      });
       
      for (const bucket of buckets) {
        if (bucket.length<3) continue;
        const row=[];
        function extend(start,mask) {
          if (row.length>=3 && valid(row)) sets.push({mask,m:row.slice()});
          for (let i=start;i<bucket.length;i++) {
            const j=bucket[i], next=mask | 1<<j, used=next & lock;
            if (used & (used-1)) continue;
            const last=row.at(-1), c=h[j];
            if (last!=null && rk(c)!==rk(last) && c!==last+1) break;
            row.push(c);
            extend(i+1,next);
            row.pop();
          }
        }
        extend(0,0);
      }
      const out=[], laid=[];
      function visit(start,used) {
        if ((used & lock)===lock) {
          const loose=h.filter((_,k)=>!(used & 1<<k));
          const complete=!sets.some(g=>!(g.mask & used)) &&
            !laid.some(g=>loose.some(c=>valid([...g,c])));
          out.push({groups:laid.slice(),loose,total:total(loose),complete});
        }
        for (let i=start;i<sets.length;i++) {
          const {mask,m}=sets[i];
          if (mask & used) continue;
          laid.push(m);
          visit(i+1,used|mask);
          laid.pop();
        }
      }
      visit(0,0);
      return out.sort((a,b)=>a.total-b.total || a.groups.length-b.groups.length);
    }
    const choices=S=>layouts(S.hand[S.turn],S.taken[S.turn]).filter(x=>x.complete);
    function pickup(S) {
      if (S.phase!=='draw' || S.result || S.last?.type!=='discard') return [];
      const {p,c}=S.last, i=S.turn;
      if (i===p || S.rows[p].at(-1)!==c) return [];
      return layouts([...S.hand[i],c],[...S.taken[i],c]);
    }
    function sends(S,h=S.hand[S.turn],table=S.table) {
      const out=[];
      if (S.o.send) table.forEach((g,i)=>{
        if (g.p!==S.turn) for (const c of h) if (valid([...g.cards,c])) out.push({type:'send',c,i});
      });
      return out;
    }
    function lay(S,p,x) {
      if (!S.order.includes(p)) S.order.push(p);
      for (const g of x.groups) S.table.push({p,cards:g});
      S.hand[p]=x.loose.slice();
      S.taken[p]=[];
    }
    function finish(S,win=-1) {
      const standings=S.hand.map((h,p)=>{
        const x=layouts(h,S.taken[p])[0], down=S.table.filter(g=>g.p===p).map(g=>g.cards);
        const groups=down.concat(x.groups);
        return {p,groups,loose:x.loose,score:x.total,mom:p!==win && !groups.length,order:S.order.indexOf(p)};
      }).sort((a,b)=>(b.p===win)-(a.p===win) || a.mom-b.mom || a.score-b.score ||
        (a.order<0?Infinity:a.order)-(b.order<0?Infinity:b.order));
      const [a,b]=standings;
      const reason=win>=0?'out':a.mom!==b.mom?'meld':a.score===b.score?'first':'low';
      S.result={winner:a.p,reason,standings};
      S.phase='end';
    }
    function discard(S,c,out=false) {
      const p=S.turn;
      S.hand[p].splice(S.hand[p].indexOf(c),1);
      S.rows[p].push(c);
      S.last={type:'discard',p,c};
      S.turns++;
      if (out || S.rows.every(r=>r.length===4)) return finish(S,out?p:-1);
      do S.turn=(S.turn+1)%S.o.players; while (S.rows[S.turn].length===4);
      S.phase='draw';
    }
    function afterDraw(S) {
      const p=S.turn, list=layouts(S.hand[p],S.taken[p]);
      const x=list.find(a=>a.loose.length<=1);
      if (x) {
        lay(S,p,x);
        if (x.loose.length) discard(S,x.loose[0],true);
        else finish(S,p);
      } else {
        const needsLay=!S.order.includes(p) || list[0].groups.length>0;
        S.phase=S.rows[p].length===3 && needsLay?'lay':'play';
      }
    }
    function start(o={},previous) {
      o={players:4,send:true,...o};
      const n=o.players, turn=(previous?.result?.winner ?? 0)%n, stock=shuffle(range(52));
      const rows=()=>range(n).map(()=>[]);
      const S={o,turn,turns:0,stock,hand:rows(),rows:rows(),taken:rows(),order:[],table:[],sent:[],last:null,result:null};
      for (let i=0;i<9*n+1;i++) S.hand[(turn+i)%n].push(stock.pop());
      afterDraw(S);
      return S;
    }
    function drops(S) {
      if (S.phase!=='play') return [];
      return [...new Set(layouts(S.hand[S.turn],S.taken[S.turn]).flatMap(x=>x.loose))];
    }
    function play(S,a) {
      if (!a || S.result) return false;
      const {type,c,i}=a, p=S.turn, h=S.hand[p];
      if (S.phase==='draw') {
        if (type==='take' && pickup(S).length) {
          const card=S.rows[S.last.p].pop();
          h.push(card);
          S.taken[p].push(card);
          S.last={type,p,c:card};
        } else if (type==='draw' && S.stock.length) {
          h.push(S.stock.pop());
          S.last={type,p,c:h.at(-1)};
        } else return false;
        afterDraw(S);
      } else if (S.phase==='lay' && type==='lay') {
        const x=choices(S)[i];
        if (!x) return false;
        lay(S,p,x);
        S.phase='play';
      } else if (type==='send' && S.phase==='play' && S.order.includes(p) &&
          sends(S).some(a=>a.c===c && a.i===i)) {
        S.table[i].cards=sorted([...S.table[i].cards,c]);
        h.splice(h.indexOf(c),1);
        S.last={type,p,c,i};
        S.sent.push(S.last);
        if (!h.length) finish(S,p);
        else if (h.length===1 && !sends(S).length) discard(S,h[0],true);
      } else if (type==='discard' && drops(S).includes(c)) discard(S,c,h.length===1);
      else return false;
      return true;
    }

     
     
    function bestSend(S,loose) {
      const seen=new Set();
      let best;
      function visit(h,table,first) {
        const score=total(h)-Math.max(0,...h.map(points));
        if (!best || score<best.score || score===best.score && h.length<best.n) best={first,score,n:h.length};
        const key=table.map(g=>g.cards.join(',')).join('/');
        if (seen.has(key)) return;
        seen.add(key);
        for (const a of sends(S,h,table)) {
          const next=table.slice(), g=table[a.i];
          next[a.i]={...g,cards:[...g.cards,a.c].sort((a,b)=>a-b)};
          visit(h.filter(c=>c!==a.c),next,first||a);
        }
      }
      visit(loose,S.table);
      return best;
    }
     
     
    function risk(S,c,known) {
      let next=(S.turn+1)%S.o.players;
      while (next!==S.turn && S.rows[next].length===4) next=(next+1)%S.o.players;
      if (next===S.turn) return 0;
      const same=range(4).map(s=>13*s+rk(c)).filter(x=>!known.has(x)).length;
      let ways=same*(same-1)/2;
      for (let i=c-2;i<=c;i++) if (i>=0 && i+2<52 && su(i)===su(c) && su(i+2)===su(c) &&
        [i,i+1,i+2].every(x=>x===c || !known.has(x))) ways++;
      return ways*(S.rows[S.turn].length===3?.85:.22);
    }
    function potential(h,known) {
      const outs=new Map();
      for (let i=0;i<h.length;i++) for (let j=i+1;j<h.length;j++) {
        const a=h[i], b=h[j];
        const add=x=>{ if (!known.has(x)) outs.set(x,Math.max(outs.get(x)||0,points(a)+points(b)+7)); };
        if (rk(a)===rk(b)) for (let s=0;s<4;s++) add(s*13+rk(a));
        if (su(a)!==su(b) || b-a>2) continue;
        if (b-a===2) add(a+1);
        else {
          if (rk(a)>0) add(a-1);
          if (rk(b)<12) add(b+1);
        }
      }
      return sum([...outs.values()],x=>x);
    }
    function choose(S,level=2) {
      const p=S.turn,h=S.hand[p],taken=S.taken[p];
      if (S.phase==='draw') {
        const plans=pickup(S);
        const take=plans.length && (level===1 || plans[0].total<layouts(h,taken)[0].total ||
          plans.some(x=>x.loose.length<=1));
        return {type:take?'take':'draw'};
      }
      if (S.phase==='lay') {
        const list=choices(S);
        let i=0;
        if (level===3 && S.o.send && list.length>1) {
          const costs=list.map(x=>bestSend(S,x.loose).score);
          i=costs.indexOf(Math.min(...costs));
        }
        return {type:'lay',i};
      }
      if (S.order.includes(p) && S.o.send) {
        const send=level===3?bestSend(S,h).first:sends(S)[0];
        if (send) return send;
      }
      const list=layouts(h,taken);
      if (level===1) return {type:'discard',c:list[0].loose[0]};
      const known=new Set([...h,...S.rows.flat(),...S.taken.flat(),...cards(S.table)]);
      let best=Infinity, drop;
      for (const x of list) for (const c of x.loose) {
        let cost=x.total-points(c);
        if (level===3) {
          const left=x.loose.filter(a=>a!==c);
          cost+=risk(S,c,known)-potential(left,known)*(.066*(3-S.rows[p].length));
        }
        if (cost<best) { best=cost; drop=c; }
      }
      return {type:'discard',c:drop};
    }
    return {spec:{wild:()=>false, meld:valid},start,play,choose,layouts,choices,drops,pickup,sends,valid};
  }

  const added = {phom:phomRules(),continental:continentalRules()};
  for (const [id,game] of Object.entries(added)) {
    game.choose = levels.wrap(id,game.choose,()=>rand(),1);
    games[id] = game;
  }
  if (typeof module === 'object') module.exports = games;
})();
 
 
 
function roomDoor(words,table,start) {
  let coming;
  const load=()=>coming || (coming = new Promise((ok,no)=>{
    document.head.append(Object.assign(document.createElement('link'),{rel:'stylesheet',href:words.style}),
      Object.assign(document.createElement('script'),{src:words.script,onload:ok,onerror:no}));
  }).then(()=>{
    table.room=FarHand.follow(table);
    Friends.mount(null,table,table.room.update);
  }).catch(()=>{ coming=null; throw Error(words.friends[6]); }));
   
  const box=document.getElementById('rulesBox');
  const entry=Object.assign(document.createElement('button'),{type:'button',id:'play-friend',className:'to-friend',textContent:words.friends[0]});
  entry.onclick=async()=>{
    try { await load(); Friends.open(); }
    catch (x) { box.close(); table.tell(x.message); }
  };
  new MutationObserver(()=>{ if (!entry.isConnected) box.querySelector('.done').before(entry); }).observe(box,{childList:true});
  addEventListener('hashchange',()=>{ if (!coming && location.hash.startsWith('#room=')) location.reload(); });
  if (location.hash.startsWith('#room=') || new URLSearchParams(location.search).has('friend')) load().then(()=>Friends.solo(start),start);
  else start();
}
 
(() => {
  const localStorage = Soli.store;
  const $ = (id) => document.getElementById(id), cfg = JSON.parse($('cfg').textContent), G = cfg.game, T = cfg.t;
  const R = G === 'konken' ? Konken(ScalaMeld,Rummy.scala40.spec,MeldSearch) : G === 'pinnacola' ? Pinnacola(ScalaMeld,MeldSearch) : Rummy[G], { wild, meld } = R.spec, { su, rk, cards } = Rummy, pack = cfg.decks[0];
  const board = $('board'), foot = G === 'handfoot', KEY = 'solicards-' + G + (G === 'indian' ? '-' + Soli.edition : '') + (G==='canasta' && Soli.edition==='it'?'-it':'') + (foot ? '-'+Soli.edition : ''), RKEY = KEY + '-rules', OPTS = cfg.options;
  const carioca = G === 'carioca', basic = G === 'basic', shared = !!R.spec.team, brazil = R.spec.brazil, romme = G === 'romme', rami = G === 'rami', gin = G === 'gin', canasta = foot || G === 'canasta', tranca = !!R.spec.tranca;
   
  const canastra = !!R.spec.canastra, many = tranca || canastra;
  const czech = G === 'zoliky', local = czech || G === 'remik';
  const tiles = !!R.spec.tiles;
  const day = (tiles || foot) && $('day') && location.search.includes('daily') ? Soli.dealDate() : '';
  const saveKey = day ? KEY + '-daily' : KEY;
  const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const read = (key, def) => { try { return JSON.parse(localStorage.getItem(key)) ?? def; } catch { return def; } };
  const write = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch {   } };
  let indian, refreshSeats = () => indian ? indian.render() : render();
  const seats = EndShow.seats(T,KEY+'-names',read,write,() => refreshSeats());
  const rules = { ...Object.fromEntries(OPTS.map((o) => [o.id, o.def])), ...read(RKEY, {}) };
  if (local && innerWidth > 760 && !read(RKEY)) rules.players = 3;
  const rank = ['A','2','3','4','5','6','7','8','9','10','J','Q','K'], suit = ['♠︎','♥︎','♣︎','♦︎'];
  if (pack.letters) {
    rank.splice(10, 3, ...pack.letters.slice(0,3));
    rank[0] = pack.letters[3] || 'A';
  }
  const name = (c) => wild(c) ? T.joker : tiles ? (rk(c)+1) + ' ' + pack.suits[su(c)] : rank[rk(c)] + suit[su(c)];
  function label(c) {
    if (tiles) return name(c);
    if (wild(c)) return T.joker;
    const value = pack.ranks.length === 13 ? pack.ranks[rk(c)] : T.ranks[rk(c)] || rank[rk(c)];
    const color = pack.suits[su(c)];
    if (pack.order === 'sr') return [color, pack.lower === false ? value : value.toLocaleLowerCase(document.documentElement.lang)].join(pack.join ?? ' ');
    return [value, pack.of, color].filter(Boolean).join(' ');
  }
   
  const smallJoker = (c, as) => `<i class="mini joker${c % 2 ? ' black' : ''}" role="img" aria-label="${T.joker}${as ? ' = ' + as : ''}"></i>`;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  let S, level = read(KEY + '-opt', 2), wins = [0, 0], byRank = canasta, picked = [], refused = -1, fresh = [], drawn = -1, timer, plan, prompt;
  const rhythm=T.tablePlay && TablePlay, replay=rhythm?.replay;
  if (replay) { level=replay.level; Object.assign(rules,replay.rules); }
   
  const far = {on:false};
  const save = () => !replay && (far.on ? Friends.draft(picked) : write(saveKey, { S, wins, byRank, fresh, drawn, picked, day: day || undefined }));
  const mine = () => S.turn === 0 && !S.result, playing = () => mine() && S.phase === 'play';
   
  const late = (c) => rk(c) === 1 ? 400 : R.spec.lock(c) ? 300 : 0, high = (c) => tranca && !rk(c) ? 13 : rk(c);
  const order = (c) => wild(c) ? 100 : (tranca ? late(c) : 0) + (byRank ? high(c) * 4 + su(c) : su(c) * 13 + high(c));
  const sort = () => S.hand[0].sort((a, b) => order(a) - order(b));
  document.documentElement.style.setProperty('--back', 'url(' + pack.back + ')'); document.documentElement.toggleAttribute('data-ownback', !/solid/.test(pack.back));  
  const zoom = () => board.getBoundingClientRect().width / board.offsetWidth;
  let drag;
  function dragCards(row, release, repaint = render) {
    row.onpointerdown = (ev) => {
      const b = ev.target.closest('button'); if (!b || ev.button || drag || !ev.isPrimary) return;
      drag = { b, zoom: zoom(), x: ev.clientX, y: ev.clientY, id: ev.pointerId }; b.setPointerCapture(ev.pointerId);
    };
    row.onpointermove = (ev) => {
      if (!drag || drag.id !== ev.pointerId) return;
      const dx = (ev.clientX - drag.x) / drag.zoom, dy = (ev.clientY - drag.y) / drag.zoom;
      if (!drag.moved && Math.hypot(dx, dy) < 7) return;
      const lifted = !drag.moved && drag.b.querySelector('.card');
      if (lifted) Soli.faces([[lifted, 0, 0]], lifted.offsetWidth, lifted.offsetHeight);  
      drag.moved = true; drag.b.style.zIndex = 800; Soli.liftPiece(drag.b,dx,dy,ev,drag.zoom);
    };
    row.onpointercancel = (ev) => { if (drag?.id === ev.pointerId) { drag = null; repaint(); } };
    row.onpointerup = (ev) => {
      if (!drag || drag.id !== ev.pointerId) return;
      row.onpointermove(ev);
      const { b, moved, zoom } = drag; drag = null;
      if (!moved) return;
      const c = Number(b.dataset.id), rect = b.getBoundingClientRect();
      b.style.translate = ''; b.style.zIndex = '';
      const r = row.getBoundingClientRect();
      if (ev.clientY < r.top-16 || ev.clientY > r.bottom+16) {
        const pile = $('pile')?.getBoundingClientRect();
        if (!pile || ev.clientX < pile.left || ev.clientX > pile.right || ev.clientY < pile.top || ev.clientY > pile.bottom) {
          repaint();
          Soli.land(row.querySelector('[data-id="'+c+'"]'),rect,zoom);
          return;
        }
      }
      release(ev,b,c);
      Soli.land(row.querySelector('[data-id="'+c+'"]'),rect,zoom);
    };
  }
  function handButtons(h,selected,recent = drawn) {
    return h.map((c) => `<button data-id="${c}" aria-label="${label(c)}" aria-pressed="${selected.includes(c)}" class="${(Array.isArray(recent) ? recent.includes(c) : c === recent) ? 'drawn' : ''}">${card(c, -1, 'mine' + (selected.includes(c) ? ' sel' : ''))}</button>`).join('');
  }

  function phomTable() {
    $('scoreline').style.display='none';
    if ($('last-move')) $('last-move').style.cssText='position:absolute;inset:auto 7px 8px auto;margin:0';
    board.parentNode.style.paddingBlock='6px';
    const find=q=>board.querySelector(q);
    const held=p=>find('[data-seat="'+p+'"] [data-pocket] .held');
    const covered=p=>held(p)?.querySelector('.back')?.parentNode;
    const inHand=c=>find('#hand [data-id="'+c+'"]');
    const up=c=>find('[data-c="'+c+'"]');
    const size=w=>'--cw:'+w+'px;--ch:'+Math.round(w*pack.ratio)+'px';
    const plain='display:flex;align-items:center;justify-content:center;gap:8px;min-width:0';
    const bare='position:relative;background:transparent;border:none;padding:0;min-height:0;opacity:1;color:inherit';
    const back='<span class="card"><i class="back"></i></span>';
    const button=(id,text,main=false,disabled=false)=>'<button id="'+id+'" class="'+(main?'act':'')+
      '" style="padding-inline:10px;font-size:15px" '+(disabled?'disabled':'')+'>'+esc(text)+'</button>';
    let choice=0;
    function fan(list,width,space) {
      const step=Math.min(width*.68,(space-width)/Math.max(1,list.length-1));
       
      const number=Math.min(width*.4,step*.76);
      return '<div class="held jumbo" style="'+size(width)+';--fan:'+step+'px;--number:'+number+'px;--corner:'+number+'px">'+
        list.map((c,i)=>c==null?back:card(c,-1,i<list.length-1?'overlap':'')).join('')+'</div>';
    }
    function review() {
      const {winner,reason,standings}=S.result;
      const out=reason==='out', sentOut=out && S.sent.some(a=>a.p===winner);
      const why=sentOut?T.sentOut:T[reason];
      const line=T.tags[winner]+' '+why+(out?'!':' · '+standings[0].score+' '+T.points);
      const list=a=>a.map(name).join(' ');
      const joined=(items,separator)=>items.map((text,i)=>
        '<span style="display:inline-block">'+text+(i+1<items.length?separator:'')+'</span>').join(' ');
      $('endh').textContent=line;
      $('endb').innerHTML='<div class="endHands">'+standings.map(({p,score,groups,loose},k)=>{
        const sent=S.sent.filter(a=>a.p===p).map(a=>name(a.c)+' → '+esc(T.names[S.table[a.i].p]));
        const melds=groups.length?T.groups+' · '+joined(groups.map(list),' /'):out && p===winner?'':T.mom;
        return '<section><header>'+(k+1)+'. '+esc(T.names[p])+' · '+score+' '+T.points+'</header>'+
          (melds?'<p>'+melds+'</p>':'')+(sent.length?'<p>'+T.sent+' · '+joined(sent,',')+'</p>':'')+
          '<p>'+T.loose+' · '+(list(loose)||'0')+'</p></section>';
      }).join('')+'</div>';
      $('endgo').textContent=T.again;
      $('endgo').onclick=deal;
      EndShow.present(T.ending,line,winner===0);
      EndShow.whole(board);
    }
    function render() {
      const n=S.o.players, end=S.result, me=mine(), draw=me && S.phase==='draw', lay=me && S.phase==='lay';
      seats.apply(n);
      const h=S.hand[0].filter(c=>!S.taken[0].includes(c)), opponents=S.hand.map((_,i)=>i).slice(1).reverse();
      const w=board.clientWidth-24, small=w<600, busy=!!end || !!S.order.length || lay;
      const flat=!small && innerHeight<=500;
      const height=flat?Math.max(302,innerHeight-78):
        Math.min(740,Math.max(408,small?innerHeight-123:Soli.height()-board.getBoundingClientRect().top-scrollY-25));
      const scale=flat ? .81 : Math.min(small?1.12:1.5,height/505);
      const cw=2*Math.floor(Math.min(w/4.5,70*scale,96)/2);
      const step=Math.min(cw+5,Math.floor((w-cw-4)/Math.max(1,h.length-1)));
      const stacked=small && busy || !!end && w<250*n;
      const columns=stacked?(small?1:2):(end || flat?n:n-1);
      const seatW=(w-10*(columns-1))/columns;
      const discardWidth=Math.floor(Math.min(44*scale,seatW*.48));
      const dw=stacked?Math.floor((end?35:25)*scale):discardWidth;
      const recap=end && w>=1000 && !flat;
      const bw=recap?cw:Math.floor(Math.min(64,(busy?(small && !end?34:38):45)*scale));
      const c=picked[0], plans=lay?R.choices(S):[], plan=plans[choice];
      const send=playing() && S.order.includes(0)?R.sends(S):[];
      const targets=send.filter(a=>a.c===c), drops=playing()?R.drops(S):[];
      const take=draw && R.pickup(S).length;
      const seat=p=>'data-seat="'+p+'" class="'+(!end && S.turn===p?'on':'shade')+'"';
      const tag=p=>'<b style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:100%;color:'+
        (!end && S.turn===p?'#ffd257':'inherit')+'">'+esc(T.tags[p])+'</b>';
      function row(p,space,width=dw) {
        const active=take && S.last.p===p, list=S.rows[p];
        return '<button data-row="'+p+'" aria-label="'+(active?T.take+' '+label(list.at(-1)):T.row+' · '+esc(T.tags[p]))+
          '" style="'+bare+';height:'+Math.round(width*pack.ratio)+'px;min-width:'+width+'px" '+(active?'':'disabled')+'>'+
          (list.length?fan(list,width,space):'<span style="display:block;width:'+width+'px;height:100%;border:1px dashed #ffffff55;border-radius:5px"></span>')+'</button>';
      }
      function pocket(p,space,width=bw) {
        const known=S.taken[p], hidden=S.hand[p].length-known.length;
        const list=end?S.hand[p]:[...Array(hidden).fill(null),...known];
        if (!list.length) return '';
        return '<div data-pocket aria-label="'+T.held+'">'+fan(list,width,space)+'</div>';
      }
      function spread(p,space,includeHand) {
        const sets=S.table.map((g,i)=>({...g,i})).filter(g=>g.p===p);
        const count=sets.length+(includeHand && S.hand[p].length?1:0);
        const items=sets.reduce((n,g)=>n+g.cards.length,includeHand?S.hand[p].length:0);
         
        const gap=7, free=space-gap*(count-1)-1;
        const width=Math.min(bw,Math.floor(free/Math.max(1,count+.46*(items-count))));
        const unit=Math.min(width*.66,(free-count*width)/Math.max(1,items-count));
        const span=list=>width+unit*(list.length-1);
        const groups=sets.map(({cards,i})=>{
          const on=targets.some(a=>a.i===i);
          return '<button data-group="'+i+'" aria-label="'+esc(T.tags[p]+' · '+cards.map(label).join(', '))+
            '" style="'+bare+';flex:none" '+(on?'class="lit"':'disabled')+'>'+fan(cards,width,span(cards))+'</button>';
        }).join('');
        return '<div data-spread="'+p+'" style="'+plain+';gap:'+gap+'px">'+
          groups+(includeHand?pocket(p,span(S.hand[p]),width):'')+'</div>';
      }
      function opponent(p) {
        if (!stacked) return '<div '+seat(p)+' style="display:grid;justify-items:center;gap:10px;min-width:0">'+
          tag(p)+(busy?spread(p,seatW-10,true):pocket(p,seatW))+row(p,seatW)+'</div>';
        const col=Math.floor(seatW*.28);
        return '<div '+seat(p)+' style="display:grid;grid-template-columns:'+col+'px minmax(0,1fr);align-items:center;gap:9px">'+
          '<div style="display:grid;justify-items:center;gap:7px;min-width:0">'+tag(p)+row(p,col)+'</div>'+
          spread(p,seatW-col-14,true)+'</div>';
      }
      const stockWidth=Math.round(cw*.63);
      const stock='<div style="'+plain+';flex-direction:column;gap:12px;visibility:'+(S.stock.length?'visible':'hidden')+'">'+
        '<button id="stock" style="'+bare+';'+size(stockWidth)+';width:var(--cw);height:var(--ch)" aria-label="'+T.draw+'" '+
        (draw?'':'disabled')+'>'+(S.stock.length?back:'')+'</button><span>'+T.stock+' · '+S.stock.length+'</span></div>';
      const ownSpace=flat?seatW-10:Math.min(w*.34-8,210);
      const ownGroups=S.taken[0].length?fan(S.taken[0],bw,ownSpace):S.table.some(g=>!g.p)?spread(0,ownSpace,false):'';
      const self='<div '+seat(0)+' style="'+plain+';flex-direction:column">'+tag(0)+row(0,flat?seatW*.55:w*.28,discardWidth)+'</div>';
       
      const cardHeight=width=>Math.round(Math.floor(width*scale)*pack.ratio);
      const opening=(small?37:39)+cardHeight(45)+cardHeight(44);
      const laid=(n-1)*(24+cardHeight(25))+7*(n-2);
      const topHeight=small?Math.max(opening,laid):opening;
      const center='<div style="display:grid;align-items:center;justify-items:center;grid-template-columns:'+
        (flat?'40% 60%;height:'+topHeight+'px;grid-template-rows:60% 40%':'1fr '+ownSpace+'px 1fr')+'">'+stock+
        (flat?self+'<div style="grid-column:span 2">'+ownGroups+'</div>':'<div>'+ownGroups+'</div>'+self)+'</div>';
      let actions='', message='';
      if (me) {
        if (draw) actions=button('draw',T.draw,true)+(take?button('take',T.take+' '+name(S.last.c)):'');
        else if (lay) {
          actions=button('lay',T.lay,true)+(plans.length>1?button('other',T.other):'');
          message=plan.groups.length?plan.groups.map(g=>g.map(name).join(' ')).join(' · '):T.mom;
        } else {
          actions=button('throw',S.rows[0].length===3?T.lastCard:T.discard,!targets.length,c==null);
          if (targets.length===1) actions+=button('send',T.send,true);
          message=targets.length?T.target:c==null?T.choose:label(c);
        }
        if (!lay && !targets.length && !take) actions+=button('sort',byRank?T.bySuit:T.byRank);
      }
      const hand=h.map(x=>'<button data-id="'+x+'" aria-label="'+esc(label(x))+'" aria-pressed="'+(x===c)+
        '" style="width:'+(x===h.at(-1)?cw:step)+'px;top:'+(c===x?-13:drawn===x?-7:0)+'px" '+
        (drops.includes(x)?'':'disabled')+'>'+card(x,-1,rk(x)===0?'ace':rk(x)===3?'four':'')+'</button>').join('');
      board.style.cssText='height:auto;max-height:none;min-height:'+height+'px;padding:8px 12px;gap:7px;align-items:center;'+
        'grid-template-columns:minmax(0,1fr);grid-template-rows:none;align-content:space-evenly;text-align:center;'+
        'font-size:'+(small?14:16)+'px;line-height:1.15;'+size(cw);
      board.dataset.turn=end?'end':me?'me':'them';
      board.dataset.phase=S.phase;
      const status='<div id="message" role="status" style="min-height:1.15em;font:inherit;font-weight:600">'+esc(message)+'</div>';
      const buttons='<div id="actions" style="min-height:40px;gap:7px;padding-right:'+(small && !end?24:0)+'px">'+actions+'</div>';
      board.innerHTML='<div style="display:grid;grid-template-columns:repeat('+columns+',minmax(0,1fr));column-gap:10px;row-gap:7px;'+
        (end?'':'height:'+topHeight+'px;align-content:center')+'">'+(end?[...opponents,0]:opponents).map(opponent).join('')+
        (flat && !end?center:'')+'</div>'+(flat || end?'':center)+
        (flat && !end?'':status)+(end?'':'<div id="hand" style="--step:'+step+'px;min-height:calc(var(--ch) + 15px);padding:14px 0 1px">'+hand+'</div>')+
        (flat && !end?'<div style="display:grid;grid-template-columns:1fr 1fr;align-items:center;padding-right:140px">'+status+buttons+'</div>':buttons);
      for (const e of board.querySelectorAll('.card.up')) {
        const c=+e.dataset.c, row=e.closest('[data-row]');
        e.setAttribute('role','img');
        e.setAttribute('aria-label',label(c));
        if (row) e.dataset.by=row.dataset.row;
        if (c===S.last?.c) {
          e.style.outline='2px solid #ffd257';
          e.style.outlineOffset='1px';
        }
      }
      $('hint').disabled=!me;
      Computer.free(me || !!end);
      Soli.cardPrint(board,cw);
      if (recap) {
        board.style.alignContent='center';
        board.style.gap='20px';
      }
      if (end) review();
      else Soli.faces([...$('hand').children].map((e,i)=>[e.firstChild,i*step,0]),cw,Math.round(cw*pack.ratio),step);
      for (const b of board.querySelectorAll('[data-id]:enabled')) b.onclick=()=>{
        picked=c===+b.dataset.id?[]:[+b.dataset.id]; render();
      };
      for (const b of board.querySelectorAll('[data-row]:enabled')) b.onclick=()=>act({type:'take'});
      for (const b of board.querySelectorAll('[data-group]:enabled')) b.onclick=()=>act({type:'send',i:+b.dataset.group,c});
      const bind=(id,fn)=>{ if ($(id)) $(id).onclick=fn; };
      bind('take',()=>act({type:'take'}));
      bind('stock',()=>act({type:'draw'}));
      bind('draw',()=>act({type:'draw'}));
      bind('throw',()=>act({type:'discard',c}));
      bind('lay',()=>act({type:'lay',i:choice}));
      bind('other',()=>{ choice=(choice+1)%plans.length; render(); });
      bind('send',()=>act(targets[0]));
      bind('sort',()=>{ byRank=!byRank; sort(); save(); render(); });
    }
    function advance() {
      if (!S.result && board.classList.contains('finished')) EndShow.reset();
      choice=0; picked=[];
      save(); render();
      if (!S.result && S.turn) timer=Computer.next(()=>act(R.choose(S,level)),quiet?220:850);
    }
    function act(a) {
      const p=S.turn, draw=a.type==='draw', take=a.type==='take';
      const moving=draw?[S.stock.at(-1)]:take?[S.last.c]:a.type==='lay'?R.choices(S)[a.i].groups.flat():[a.c];
      const rect=e=>e?.getBoundingClientRect();
      const from=moving.map(c=>rect(draw?$('stock'):take?up(c):up(c)||covered(p)));
      const origin=rect(p?covered(p):$('hand'));
      if (!p) Computer.keep();
      if (!R.play(S,a)) { if (!p) Computer.drop(); return; }
      if (!p) {
        Soli.played();
        drawn=draw || take?moving[0]:-1;
        sort();
      }
      if (S.result) Soli.told?.(S.result.winner===0);
      advance();
      moving.forEach((c,i)=>Soli.land(up(c)||covered(p),from[i],zoom()));
      if (S.result && S.last?.type==='discard' && !moving.includes(S.last.c)) Soli.land(up(S.last.c),origin,zoom());
    }
    function deal() {
      Computer.cancel(timer); Computer.reset(); Computer.forget();
      S=R.start(rules,S);
      drawn=-1; sort(); advance();
    }
    Computer.undo(()=>({S,byRank,drawn}),was=>{
      Computer.cancel(timer); ({S,byRank,drawn}=was); advance();
    },[]);
    $('new').onclick=()=>S.result || !S.turns?deal():Soli.confirmNew(T,deal);
    $('hint').onclick=()=>{
      if (!mine()) return;
      const a=R.choose(S,3);
      board.querySelectorAll('.suggest').forEach(e=>e.classList.remove('suggest'));
      const light=e=>e?.classList.add('suggest');
      if (a.type==='lay') {
        for (const c of R.choices(S)[a.i].groups.flat()) light(up(c));
        light($(a.i===choice?'lay':'other'));
      } else if (a.type==='draw' || a.type==='take') {
        light(a.type==='draw'?$('stock'):up(S.last.c));
        light($('hand'));
      } else {
        light(inHand(a.c));
        light(a.type==='send'?find('[data-group="'+a.i+'"]'):find('[data-row="0"]'));
      }
    };
    refreshSeats=render; settings(render);
    $('rulesBox').addEventListener('close',()=>{
      if (!S.turns && !S.result && OPTS.some(o=>rules[o.id]!==S.o[o.id])) deal();
    });
    addEventListener('resize',render); addEventListener('load',render,{once:true});
    const phomSave=read(saveKey);
    if (!phomSave?.S) return deal();
    ({S,byRank=false,drawn=-1}=phomSave);
    Soli.round?.(S.turns || drawn>=0);
    advance();
  }

  function continentalTable() {
    $('scoreline').hidden=true;
    board.parentNode.style.paddingBlock='6px';
    const find=q=>board.querySelector(q);
    const held=p=>find('[data-seat="'+p+'"] .held');
    const inHand=c=>find('#hand [data-id="'+c+'"]');
    const down='<span class="card"><i class="back"></i></span>';
    const size=w=>'--cw:'+w+'px;--ch:'+Math.round(w*pack.ratio)+'px';
    const button=(id,text,main=false,disabled=false)=>'<button id="'+id+'" class="'+(main?'act':'')+
      '" style="padding-inline:9px;font-size:15px" '+(disabled?'disabled':'')+'>'+esc(text)+'</button>';
    let choice=0;
    const reset=()=>{ picked=[]; choice=0; };
    function note(small) {
      const {leaders}=S.result;
      if (S.deal<6) return '';
      const names=new Intl.ListFormat('es').format(leaders.map(i=>T.tags[i]));
      const text=leaders.length>1?T.tied+' '+names:leaders[0]===0?T.mineWon:T.won+' '+names;
      const score=S.totals[leaders[0]]+' '+T.points;
      return text+' · '+(leaders.length>1 && small?'':T.low+' ')+score;
    }
    function review() {
      const panel=document.createElement('dialog');
      panel.setAttribute('aria-label',T.ending.see);
      panel.className='continental-score';
      panel.innerHTML='<button class="done">'+esc(T.ending.back)+'</button><div>'+
        S.history.map(({hand,totals,points},i)=>'<h3>'+T.round+' '+(i+1)+' · '+T.contracts[i]+'</h3>'+
          '<table style="width:100%;text-align:right;font-size:14px;border-spacing:4px 8px"><tr><th></th><th>'+T.held+
          '</th><th>'+T.round+'</th><th>'+T.sum+'</th></tr>'+hand.map((list,p)=>'<tr><th style="white-space:nowrap">'+
          esc(T.names[p])+'</th><td style="text-align:left">'+list.map(name).join(' ')+'</td><td>'+points[p]+
          '</td><td>'+totals[p]+'</td></tr>').join('')+'</table>').join('')+'</div>';
      document.body.append(panel);
      panel.querySelector('button').onclick=()=>panel.close();
      panel.onclose=()=>panel.remove();
      panel.showModal();
    }
    function render() {
      seats.apply(S.o.players);
      const v=R.view(S), p=v.p, end=S.result, h=S.hand[0], others=S.hand.map((_,i)=>i).slice(1).reverse();
      const me=!end && !p, offer=me && S.phase==='offer', active=me && S.phase==='play', draw=me && S.phase==='draw';
      const w=board.clientWidth-22, small=w<600, busy=S.table.length>0;
      const wide=w>=900 && innerHeight>=600, summary=wide && end;
      const height=Math.max(wide?360:432,Math.min(760,small?innerHeight-157:Soli.height()-board.getBoundingClientRect().top-scrollY-(wide?28:20)));
      const low=!small && innerHeight<480, flat=low && !end;
      const split=low && end && w>=740;
      const normal=1+Math.floor((w-58)/(small?27:wide?24:38));
      const dense=!end && busy && (small || flat) && h.length>3*normal;
      const compact=flat || dense || !end && small && S.table.length>6;
      const rows=Math.max(1,Math.ceil(h.length/(dense?1+Math.floor((w-44)/15):normal)));
      const per=Math.ceil(h.length/rows);
      const players=[...others,0];
      const groups=i=>S.table.filter(g=>g.p===i);
      const limit=Math.max(1,Math.floor((w-180)/21));
       
      const handLines=i=>Math.max(1,Math.ceil(S.hand[i].length/limit));
      const separate=i=>groups(i).length && S.hand[i].length+groups(i).reduce((n,g)=>n+g.cards.length,0)>limit;
      function desktop() {
        const ratio=pack.ratio;
        if (end) {
          const lines=players.reduce((sum,i)=>sum+handLines(i)+(separate(i)?1:0),0);
          const width=Math.min(96,Math.floor(((height-20)/(lines+1)-10)/ratio));
          return {width,pile:Math.min(66,width)};
        }
        const count=players.filter(i=>groups(i).length).length;
        const bands=Math.ceil(count/2);
        const back=busy?28:44, pile=busy?46:72, meld=bands===2 && rows>1?36:44;
         
        const fixed=20+27+19+16+(busy?32:24)+Math.ceil(back*ratio)+
          Math.max(94,Math.ceil(pile*ratio)+29)+bands*(Math.ceil(meld*ratio)+11);
        const width=Math.max(38,Math.min(88,Math.floor((height-fixed)/(ratio+rows-1))));
        const rise=Math.min(width,Math.floor((height-fixed-width*ratio)/Math.max(1,rows-1)));
        return {width,rise:Math.max(26,rise),pairs:count>1,back,pile:Math.min(width,pile),meld:Math.min(width,meld)};
      }
      const desk=wide && desktop();
      const cw=Math.floor(Math.min(96,w/4.5,(height-(busy?281:239))/(pack.ratio+Math.min(2,rows-1)*.92)));
      const width=wide?desk.width:dense?38:compact?52:end?(small?36:50):2*Math.floor(Math.max(48,Math.min(cw,busy?(rows>1?52:74):small?74:82))/2);
      const step=Math.floor(Math.min(width+5,(w-width-6)/Math.max(1,per-1)));
      const full=end && small && S.table.length>9;
       
      const steady=small && !end && rows===1 && !dense;
      const pw=wide?desk.pile:steady?48:full || dense && small || split?32:compact?38:Math.floor(Math.min(end?40:busy?48:small?72:76,(height-180)/(busy?5:3.6),w/4.6));
      const bw=wide?desk.back:Math.floor(Math.min(busy || flat || steady?28:49,height*(busy || steady ? .058 : .096)));
      const mw=wide?desk.meld:full?32:compact || split?34:end?(small?34:45):small?busy && rows>1?39:45:51;
       
      const beside=dense && small && w>=324;
      const laneWidth=wide && desk.pairs?(w-12)/2:split?(w-8)/2:w-(beside?124:flat?274:0);
      const cornerFor=i=>{
        const list=groups(i);
        const overlap=list.reduce((n,g)=>n+g.cards.length-1,0);
        return Math.max(wide?9:13,Math.min(30,Math.floor(mw*.7),Math.floor((laneWidth-list.length*(mw+10))/overlap)));
      };
      const seat=i=>'data-seat="'+i+'" class="'+(!end && i===p?'on':'shade')+'"';
      const tag=i=>'<b style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:100%;color:'+
        (!end && i===p?'#ffd257':'inherit')+'">'+esc(T.tags[i])+(end && (small || split)?'<br>':' · ')+S.totals[i]+'</b>';
      const row=(list,cw,space,open,index)=>{
        const fan=Math.min(cw*.66,(space-cw)/Math.max(1,list.length-1));
        return '<div '+(index==null?'':'data-group="'+index+'" ')+'class="held'+(open?' open':'')+'" style="'+size(cw)+';--fan:'+fan+'px;--corner:'+fan+'px">'+
          (open?list.map(c=>card(c)).join(''):down.repeat(list.length))+'</div>';
      };
      function seatRow(i) {
        const list=S.hand[i];
        if (!end) return '<div '+seat(i)+' style="display:grid;justify-items:center;gap:8px;min-width:0">'+tag(i)+
          row(list,bw,((flat?laneWidth:w)-20)/others.length,false)+'</div>';
        if (summary) {
          const sets=groups(i), available=w-162, apart=separate(i);
          const held=apart?0:list.length, count=sets.length+Number(!!held);
          const extra=held+sets.reduce((n,g)=>n+g.cards.length,0)-count;
          const corner=Math.min(width*.66,(available-count*(width+16))/Math.max(1,extra));
          const cards=sets.map(g=>row(g.cards,width,width+corner*(g.cards.length-1),true,S.table.indexOf(g))).join('');
          const lines=[];
          for (let k=0;k<list.length;k+=limit) {
            const hand=list.slice(k,k+limit);
            lines.push(row(hand,width,sets.length && !apart?width+corner*(hand.length-1):available,true));
          }
          return '<div data-seat="'+i+'" class="contract-row">'+tag(i)+
            '<div class="contract-cards">'+(list.length || !i?'<div '+(i?'':'id="hand"')+
            ' style="display:grid;gap:8px;justify-items:start;padding:0;'+(apart?'width:100%':'')+'">'+
            lines.join('')+'</div>':'')+cards+'</div></div>';
        }
        const available=split?Math.floor(laneWidth)-86:w-(small?86:155);
        const face=full?34:small || split?36:44;
        const count=1+Math.floor((available-face)/(small || split?13:19));
        const lines=[];
        for (let k=0;k<list.length;k+=count) lines.push(row(list.slice(k,k+count),face,available,true));
        return '<div data-seat="'+i+'" style="display:grid;grid-template-columns:minmax(0,1fr) '+available+
          'px;gap:8px;align-items:center">'+tag(i)+'<div '+(i?'':'id="hand"')+' style="display:grid;gap:6px;justify-items:start;padding:0">'+lines.join('')+'</div></div>';
      }
      const single=active && picked.length===1;
      const plans=active && !v.opened && picked.length===6+S.deal?R.plans(picked,S.deal,64):[];
      const ways=single && h.length>1 && v.opened?R.layoffs(S.table,picked[0]):[];
      const way=ways[choice], plan=plans[choice];
      const print=g=>g.cards.map(c=>name(g.as[c]??c)).join(' ');
      const group=(g,i)=>{
        const can=ways.some(a=>a.i===i), lit=way && (way.i===i || way.k===i);
        return '<button data-group="'+i+'" aria-label="'+esc(T.tags[g.p]+' · '+print(g))+'" '+
          (can?'':'disabled')+' class="'+(lit?'lit':'')+'" style="flex:none">'+g.cards.map(c=>card(c)).join('')+'</button>';
      };
      const lanes=summary?'':players.map(i=>{
        const buttons=S.table.map((g,k)=>g.p===i?group(g,k):'').join('');
        const pos=!i || S.o.players===2 || i===2 && others.length===3?'center':i===1?'end':'start';
        return buttons?'<div style="display:flex;justify-content:safe '+pos+';flex-wrap:wrap;gap:8px 10px;padding:5px;--font:calc(var(--corner) * .78);--corner:'+cornerFor(i)+'px">'+buttons+'</div>':'';
      }).join('');
      const rack=[], rise=wide?desk.rise:dense?36:width;
      for (let i=0;!end && i<h.length;i+=per) rack.push('<div style="display:flex;justify-content:center;flex:none;height:'+
        (i+per<h.length?rise:Math.round(width*pack.ratio))+'px">'+handButtons(h.slice(i,i+per),picked)+'</div>');
      let text='', actions='';
      if (end) {
        text=note(small);
        actions=button('see',T.ending.see)+button('again',S.deal===6?T.again:T.more,true);
      } else {
        if (S.extra!=null) text=T.extra+' · '+name(S.extra);
        else if (!me) text=T.wait+' '+T.tags[p];
        else if (offer && !v.active) text=T.offer;
        else if (draw) text=T.pending;
        else if (active) text=v.opened?T.after:T.choose;
        if (offer) actions=button('take',v.active?T.take:T.buy,true)+button('pass',T.skip);
        if (draw) actions=button('draw',T.pending,true);
        if (active) {
          if (way) {
            text=way.swap==null?print(way.group):T.joker+' → '+print(way.target);
            actions=button('extend',way.swap==null?T.lay:T.swap,true);
          } else if (!v.opened) {
            if (plan) text=plan.map(print).join(' · ');
            actions=button('lay',T.meld,!!plan,!plan);
          }
          if (ways.length>1 || plans.length>1) actions+=button('other',T.other);
          if (single) actions+=button('throw',h.length===1?T.close:T.discard,!way);
          if (picked.length===h.length && h.length>1) text=T.reserve;
        }
        if (me && !picked.length) actions+=button('sort',byRank?T.bySuit:T.byRank);
      }
      function pile(id,title,content,enabled) {
        return '<div style="display:grid;gap:10px;justify-items:center;min-width:0"><button id="'+id+'" aria-label="'+
          title+'" '+(enabled?'':'disabled')+'>'+content+'</button><span>'+title+'</span></div>';
      }
      const offset=S.by[v.top],shift=offset==null || !offset || others.length===1?0:offset===1?6:-6;
      board.classList.toggle('dense-hand',dense);
      board.classList.toggle('side-piles',beside);
      board.classList.toggle('flat-hand',flat);
      board.classList.toggle('split-result',split);
      board.classList.toggle('contract-wide',wide);
      const columns=wide?(summary?'minmax(0,1fr) auto':'39% minmax(0,1fr)'):
        'minmax(0,1fr)'+(beside?' 116px':flat?' 266px':split?' minmax(0,1fr)':'');
      board.style.cssText='min-height:'+(flat || split?0:height)+'px;height:auto;max-height:none;grid-template-columns:'+columns+';grid-template-rows:none;'+
        'align-content:space-evenly;align-items:center;text-align:center;gap:'+(end?7:busy || steady?8:10)+'px;padding:10px;font-size:'+(small?14:16)+'px;line-height:1.15;'+size(width);
      board.dataset.turn=end?'end':me?'me':'them';
      $('hint').disabled=!me;
      Computer.free(!p || !!end);
      board.innerHTML='<strong>'+T.round+' '+(S.deal+1)+'/7 · '+T.contracts[S.deal]+'</strong>'+
        '<div id="seats" style="display:grid;gap:8px;grid-template-columns:repeat('+(end?1:others.length)+',minmax(0,1fr))">'+
        (end?[...others,0]:others).map(seatRow).join('')+'</div>'+
        ((busy || steady) && !summary?'<div id="melds" style="display:grid;gap:2px;min-height:'+(steady?Math.round(mw*pack.ratio)+10:0)+'px;grid-template-columns:repeat('+(desk.pairs?2:1)+',minmax(0,1fr));padding:0;margin:0;'+size(mw)+'">'+lanes+'</div>':'')+
        (end?'<div id="piles" style="'+size(pw)+';align-items:center;padding:0;gap:16px">'+
          '<button id="pile" disabled>'+(v.top==null?'':card(v.top))+'</button><span>'+esc(S.result.closer<0?T.empty:S.result.closer?T.closed+' '+T.tags[S.result.closer]:T.mineClosed)+'</span></div>':
        '<div id="piles" style="'+size(pw)+';gap:'+(beside?8:flat?12:small?22:47)+'px;padding:0">'+
        pile('stock',T.stock+' · '+S.stock.length,S.stock.length?down:'',draw || offer && v.active)+
        pile('pile',T.pile,v.top==null?'':card(v.top),offer || single)+
        pile('penalty',T.penalty+' · '+S.penalty.length,S.penalty.length?down:'',false)+'</div>')+
        (wide && !end?'<div class="contract-play">':'')+
        '<div id="message" aria-live="polite" style="font-size:'+(small?15:18)+'px;min-height:1.2em">'+esc(text)+'</div>'+
        '<div id="actions" style="gap:7px;flex-wrap:wrap">'+actions+'</div>'+
        (wide && !end?'</div>':'')+
        (end?'':'<div '+seat(0)+' style="display:grid;justify-items:center">'+tag(0)+'</div>'+
        '<div id="hand" style="align-items:stretch;flex-direction:column;--step:'+step+'px;padding:'+ (dense?10:14)+'px 0 2px">'+rack.join('')+'</div>');
      if (end && (small || split)) $('message').style.font='bold 14px/1.2 var(--font-body)';
      if (steady || !end && !busy) {
         
        $('message').style.minHeight=small?'2.4em':'1.2em';
        $('actions').style.minHeight='44px';
      } else if (!text) $('message').style.display='none';
      if (end && text && !small && !split) {
        const recap=$('piles').querySelector(':scope > span');
        recap.style.cssText='display:grid;gap:8px;min-width:0;max-width:calc(100% - 70px)';
        recap.append($('message'));
      }
      Soli.cardPrint(board,width);
      Soli.styleRow('cards',true);
      if (!end) {
        const height=Math.round(width*pack.ratio);
        const lines=Array.from($('hand').children,(line,j)=>Array.from(line.children,(button,i)=>{
          const face=button.firstElementChild;
          face.style.width=width+'px';
          face.style.height=height+'px';
          return [face,(i+(per-line.children.length)/2)*step,j*rise];
        }));
         
        if (dense || wide && rows>1) Soli.faces(lines.flat(),width,height,step);
        else for (const line of lines) Soli.faces(line,width,height,step);
      }
      if (!actions && !steady && (busy || end)) $('actions').style.display='none';
      $('pile').style.translate=shift+'px '+(end || offset==null?0:offset?-4:4)+'px';
      for (const e of board.querySelectorAll('#pile [data-c],#melds [data-c]')) {
        const by=S.by[e.dataset.c];
        if (by!=null) e.dataset.by=by;
      }
      if (!end && S.extra!=null) inHand(S.extra)?.classList.add('drawn');
      for (const e of board.querySelectorAll('.card.up')) e.setAttribute('aria-label',label(+e.dataset.c));
      $('hand').inert=!active;
      $('hand').onclick=e=>{
        const b=e.target.closest('button');
        if (!active || !b) return;
        const c=+b.dataset.id;
        picked=picked.includes(c)?picked.filter(x=>x!==c):[...picked,c];
        choice=0; render();
        if (!e.detail) inHand(c).focus({preventScroll:true});
      };
      const bind=(id,fn)=>{ if ($(id)) $(id).onclick=fn; };
      const take=()=>act({type:'take'}), pass=()=>act({type:'pass'}), stock=()=>act({type:'draw'});
      const discard=()=>act({type:'discard',c:picked[0]});
      bind('take',take); bind('pass',pass); bind('stock',offer?pass:stock);
      bind('draw',stock); bind('pile',offer?take:discard); bind('throw',discard);
      bind('lay',()=>act({type:'open',cards:picked,choice}));
      bind('extend',()=>act({type:'lay',c:picked[0],choice}));
      bind('other',()=>{ choice=(choice+1)%(plans.length || ways.length); render(); });
      bind('sort',()=>{ byRank=!byRank; sort(); save(); render(); });
      bind('see',review); bind('again',()=>deal(S.deal<6));
      if (busy && !summary) $('melds').onclick=e=>{
        const b=e.target.closest('button:enabled');
        if (!b) return;
        const i=+b.dataset.group;
        if (way?.i===i) return $('extend').click();
        choice=ways.findIndex(a=>a.i===i); render();
      };
    }
    function advance() {
      save(); render();
      if (!S.result && R.actor(S)) timer=Computer.next(()=>act(R.choose(S,level)),quiet?150:S.phase==='offer'?480:800);
    }
    function act(a) {
      const {p,top,h,active}=R.view(S), draw=a.type==='draw', take=a.type==='take', laying=a.type==='lay';
      const moving=draw?[S.stock.at(-1)]:take?[top]:a.cards || (a.c==null?[]:[a.c]);
      const rect=e=>e?.getBoundingClientRect();
      const from=moving.map(c=>rect(draw?$('stock'):take?$('pile'):p?held(p)?.lastElementChild:inHand(c)));
      const penalty=take && !active?rect($('penalty')):null;
      const swap=laying && R.layoffs(S.table,a.c)[a.choice||0]?.swap;
      const laid=c=>find('#melds [data-c="'+c+'"]');
      const old=swap && rect(laid(swap));
      if (!p) Computer.keep();
      if (!R.play(S,a)) { if (!p) Computer.drop(); return; }
      if (!p) {
        Soli.played();
        S.extra=penalty?h.at(-1):null;
        drawn=take || draw?moving[0]:-1;
        if (take || draw) sort();
      }
      if (S.result) Soli.told?.(S.result.closer===0);
      reset(); advance();
      const dest=c=>p?(take && penalty?held(p)?.lastElementChild?.previousElementSibling:held(p)?.lastElementChild):inHand(c);
      moving.forEach((c,i)=>Soli.land(draw || take?dest(c):a.type==='discard'?$('pile').firstElementChild:laid(c),from[i],zoom()));
      if (penalty) Soli.land(p?held(p)?.lastElementChild:dest(S.extra),penalty,zoom());
      if (swap) Soli.land(laid(swap),old,zoom());
    }
    function deal(more=false) {
      Computer.cancel(timer); Computer.reset(); Computer.forget();
      S=more?R.start(S.o,S):R.start({...rules});
      reset(); drawn=-1; sort(); advance();
    }
    Computer.undo(()=>({S,byRank,drawn}),was=>{
      Computer.cancel(timer); ({S,byRank,drawn}=was); reset(); advance();
    },[]);
    $('new').onclick=()=>S.result && S.deal===6 || !S.turns && !S.deal && S.phase==='offer' && !S.offer?
      deal():Soli.confirmNew(T,()=>deal());
    $('hint').onclick=()=>{
      if (R.actor(S) || S.result) return;
      const a=R.choose(S,3);
      board.querySelectorAll('.suggest').forEach(e=>e.classList.remove('suggest'));
      const light=e=>e?.classList.add('suggest');
      for (const c of a.cards || (a.c==null?[]:[a.c])) light(inHand(c));
      if (a.type==='draw') light($('stock'));
      if (a.type==='take' || a.type==='pass') light($('pile'));
      if (a.type==='take' && S.turn) light($('penalty'));
      const target=a.type==='discard'?$('pile'):a.type==='pass'?$('pass'):a.type==='open'?$('lay'):
        a.type==='lay'?find('[data-group="'+R.layoffs(S.table,a.c)[0].i+'"]'):$('hand');
      light(target); Soli.hintFocus(target);
    };
    refreshSeats=render; settings(render);
    $('rulesBox').addEventListener('close',()=>{
      if (!S.deal && !S.turns && S.phase==='offer' && !S.offer && OPTS.some(o=>rules[o.id]!==S.o[o.id])) deal();
    });
    addEventListener('resize',render); addEventListener('load',render,{once:true});
    const continentalSave=read(saveKey);
    if (!continentalSave?.S) return deal();
    ({S,byRank=false,drawn=-1}=continentalSave);
    Soli.round?.(S.turns || S.phase!=='offer' || S.offer);
    advance();
  }

  function balkanTable() {
    $('scoreline').hidden=true;
    board.parentNode.style.paddingBlock='6px';
    const back='<span class="card"><i class="back"></i></span>';
    const size=w=>'--cw:'+w+'px;--ch:'+Math.round(w*pack.ratio)+'px';
    const find=selector=>board.querySelector(selector);
    const inHand=c=>find('#hand [data-id="'+c+'"]');
    const onTable=c=>find('#melds [data-c="'+c+'"]');
    const held=p=>find('[data-seat="'+p+'"] .held');
    const action=(id,text,main=false,disabled=false)=>'<button '+(disabled?'disabled ':'')+'id="'+id+'" class="'+(main?'act':'')+
      '" style="padding-inline:9px;font-size:15px">'+esc(text)+'</button>';
    let choice=0, message='', focus=-1;
    const reset=()=>{ choice=0; message=''; picked=[]; };
    function seat(p) {
      const active=!S.result && S.turn===p;
      return 'data-seat="'+p+'" class="'+(active?'on':'shade')+'"';
    }
    function tag(p) {
      return '<b style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:100%;color:'+
        (!S.result && S.turn===p?'#ffd257':'inherit')+'">'+esc(T.tags[p])+(S.o.race?' · '+S.totals[p]:'')+'</b>';
    }
    function fans(h,w,cw,open) {
      const count=open?Math.max(1,1+Math.floor((w-cw)/Math.max(18,cw*.52))):h.length;
      const out=[];
      for(let i=0;i<h.length;i+=count) {
        const row=h.slice(i,i+count);
        const step=Math.floor(Math.min(cw*.7,(w-cw)/Math.max(row.length-1,1)));
        out.push('<div class="held'+(open?' open':'')+'" style="'+size(cw)+';--fan:'+step+'px;--corner:'+step+'px">'+
          (open?row.map(c=>card(c)).join(''):back.repeat(row.length))+'</div>');
      }
      return out.join('');
    }
    function showResult() {
      const panel=document.createElement('dialog'), r=S.result;
      panel.setAttribute('aria-label',T.ending.see);
      panel.style.cssText='max-width:min(94vw,560px);width:100%;padding:16px;text-align:center;border:0;border-radius:10px';
      panel.innerHTML='<table style="width:100%;font-size:15px;text-align:right;border-spacing:4px 8px"><tr><th></th><th>'+
        T.held+'</th><th>'+T.deal+'</th><th>'+T.sum+'</th></tr>'+S.active.map(p=>
          '<tr><th style="text-align:left;overflow-wrap:anywhere">'+esc(T.names[p])+'</th><td>'+r.held[p]+'</td><td>'+
          r.pts[p]+'</td><th>'+S.totals[p]+'</th></tr><tr><td colspan="4"><div class="duel rummy jumbo" style="display:grid;justify-items:center;gap:4px">'+
          fans(S.hand[p],Math.min(495,innerWidth*.94-64),44,true)+'</div></td></tr>').join('')+
        '</table>'+action('backToPlay',T.ending.back,true);
      document.body.append(panel);
      panel.onclose=()=>panel.remove();
      panel.onclick=e=>{ if(e.target===panel || e.target.closest('#backToPlay')) panel.close(); };
      panel.showModal();
    }
    function render() {
      if (!S || drag) return;
      seats.apply(S.o.players);
      const v=R.view(S), result=S.result, others=S.active.slice(1), draw=mine() && v.phase==='draw';
      const hand=v.p?S.hand[0]:v.h, w=board.clientWidth-22, small=w<600;
      const top=board.getBoundingClientRect().top+scrollY;
       
       
      const h=Soli.sideways() && w>=600 ? Math.max(334,innerHeight-42) : Math.max(435,Math.min(745,small?innerHeight-(v.table.length?126:178):Soli.height()-top-24));
      const rows=hand.length>1+(w-62)/(small?32:42)?2:1, count=Math.ceil(hand.length/rows);
      const busy=v.table.length>0, lanes=busy?others.length+Number(v.table.some(m=>!m.owner)):0;
      const outside=rows===2?310:285;
      const laneH=Math.max(45,Math.min(92,Math.floor((h-outside)/Math.max(lanes,2))));
      const mw=Math.floor((laneH-12)/pack.ratio), bw=result?(small?27:33):busy?Math.min(36,Math.floor((laneH-24)/pack.ratio)):Math.min(56,Math.floor(h*.088));
      const room=(h-172-(busy?lanes*laneH:bw*pack.ratio+30))/(rows*1.35+.7);
      const cw=2*Math.floor(Math.max(38,Math.min(busy && lanes===4?44:88,w/5.5,room))/2);
      const step=Math.floor(Math.min(cw+4,(w-cw-8)/Math.max(1,count-1)));
      const pw=Math.max(36,Math.min(80,Math.floor(cw*.94)));
      const active=playing(), choices=active?R.ways(v,picked):[];
      const targets=v.table.map((m,i)=>active?R.ways(v,picked,i):[]);
      const single=picked.length===1 && active, blocked=R.blocked(v);
      const target=targets.findIndex(t=>t.length);
      const next=choices.length?choices:target>=0?targets[target]:[];
      const preview=next[choice%next.length], points=v.points+(choices.length?preview.group.points:0);
      const total=(v.opened?T.laid:T.opening)+' '+points+(v.opened?'':' / 51');
      let text=draw?T.buy:active?total+' · '+(v.reuse!=null?T.reuse:blocked==='must'?T.must:T.choose):'';
      if (active && preview) {
        const faces=Object.values(preview.group.as).map(name);
        text=total+(faces.length?' · '+T.joker+' = '+faces.join(', '):'');
      }
      if (active && picked.length===v.h.length && picked.length>1 && !preview) text=T.reserve;
      let controls=action('sort',byRank?T.bySuit:T.byRank);
      if (active) {
        if (next.length>1) controls=action('other',T.other);
        if (choices.length) controls+=action('lay',T.meld,true);
        else if (!single) controls+=action('lay',T.meld,false,true);
        else if (single) {
          if (target>=0) controls=action('extend',preview.swap?T.swap:T.lay,true)+(next.length>1?action('other',T.other):'');
          controls+=action('throw',T.discard,!blocked && target<0);
        }
      }
      if (result) {
        Soli.told?.(result.closer===0);
        text=result.closer<0?T.ended:T.wonDeal+' · '+T.tags[result.closer]+' · '+T.why;
        controls=action('see',T.ending.see,true)+action('again',result.winner<0 && S.o.race?T.more:T.another);
      }
      const labelW=small?78:142;
      function opponent(p,width) {
        const list=p===v.p?v.h:S.hand[p];
        return '<div '+seat(p)+' style="display:grid;gap:7px;min-width:0;justify-items:center;align-content:center">'+tag(p)+
          fans(list,width-6,bw,!!result)+'</div>';
      }
      function lane(p) {
        const row=v.table.filter(g=>g.owner===p), exposed=row.length;
        const left=result && p ? exposed?Math.floor(w*.5):w-10 :labelW;
         
        const space=w-left-22-15*(row.length-1);
        const corners=row.reduce((n,g)=>n+g.cards.length-1,0);
        const wide=Math.max(23,Math.min(mw,Math.floor(space/(row.length+corners*.52))));
        const corner=Math.max(15,Math.min(Math.floor(wide*.72),Math.floor((space-row.length*wide)/corners)));
        const groups=v.table.map((g,i)=>{
          if (g.owner!==p) return '';
          const title=g.cards.map(c=>label(c)+(wild(c)?' = '+label(g.as[c]):'')).join(', ');
          return '<button data-group="'+i+'" title="'+esc(title)+'" aria-label="'+esc(title)+'" style="'+size(wide)+';--corner:'+corner+'px;flex:none" '+
            (targets[i].length?'class="lit"':'disabled')+'>'+g.cards.map(c=>card(c)).join('')+'</button>';
        }).join('');
        if (!p && !groups) return '';
        return '<section style="display:grid;grid-template-columns:'+left+'px minmax(0,1fr);align-items:center;gap:8px;min-height:'+(result?0:laneH)+'px;padding-block:'+(result?4:0)+'px">'+
          (p?opponent(p,left):'<div>'+tag(0)+'</div>')+
          '<div style="display:flex;gap:15px;align-items:center;overflow:auto;padding:6px;min-width:0">'+groups+'</div></section>';
      }
      const topCard=v.top;
      const origin=topCard==null?0:S.by[topCard];
      const side=origin?others.length===1?0:(origin-1)/(others.length-1)-.5:0;
      const shift=topCard==null?0:origin?-4:4;
      const pile=topCard==null?'<span style="display:block;width:100%;height:100%;outline:2px dashed #ffffff80;border-radius:4px"></span>':card(topCard);
      const rack=[];
      for(let i=0;i<hand.length;i+=count) rack.push('<div style="display:flex;justify-content:center;flex:none;height:'+
        Math.round(cw*(i+count<hand.length?1.18:pack.ratio))+'px">'+handButtons(hand.slice(i,i+count),picked)+'</div>');
      const old=Array.from(board.querySelectorAll('#melds section > div:last-child'),x=>x.scrollLeft);
      board.style.cssText=(result?'height:auto;min-height:'+h:'height:'+h)+'px;max-height:none;grid-template-columns:minmax(0,1fr);grid-template-rows:'+
        (busy && !result?'minmax(0,1fr)':'auto')+' auto auto auto auto;align-content:space-evenly;align-items:center;text-align:center;gap:9px;padding:10px;font-size:'+
        (small?14:16)+'px;line-height:1.15;'+size(cw);
      board.dataset.turn=result?'end':mine()?'me':'them';
      $('hint').disabled=!mine();
      Computer.free(!!result || mine());
      board.innerHTML=(busy?
        '<div id="melds" style="'+(result?'height:auto;max-height:none;overflow:visible;':'')+'display:block;align-self:stretch;align-content:safe center;margin:0;padding:0;'+size(mw)+'">'+[...others,0].map(lane).join('')+'</div>':
        '<div id="seats" style="gap:6px;display:grid;grid-template-columns:repeat('+others.length+',minmax(0,1fr))">'+
        others.map(p=>opponent(p,w/others.length-6)).join('')+'</div>')+
        '<div id="piles" style="'+size(pw)+';gap:'+(small?13:32)+'px;align-items:center;padding:0 0 4px;position:relative;left:'+side*w*.12+'px">'+
        '<span>'+T.stock+'<br>'+S.stock.length+'</span><button id="stock" aria-label="'+T.stock+'" '+(draw?'':'disabled')+'>'+back+'</button>'+
        '<button id="pile" style="top:'+shift+'px" aria-label="'+T.pile+'" '+(draw && topCard!=null || single?'':'disabled')+'>'+pile+'</button><span>'+T.pile+
        (origin!=null && topCard!=null?'<br><span style="display:inline-block;max-width:76px;text-overflow:ellipsis;overflow:hidden;white-space:nowrap">'+esc(T.tags[origin])+'</span>':'')+'</span></div>'+
        '<div id="message" aria-live="polite" style="font-size:'+(small?15:18)+'px;min-height:1.2em">'+esc(message || text)+'</div>'+
        '<div id="actions" style="gap:8px">'+(result?'':'<div '+seat(0)+' style="min-width:0;display:grid">'+tag(0)+'</div>')+controls+'</div>'+
        '<div id="hand" style="display:flex;flex-direction:column;align-items:stretch;--step:'+step+'px;padding:'+(hand.length?22:0)+'px 0 3px">'+rack.join('')+'</div>';
      Soli.cardPrint(board,cw);
       
      for (const e of board.querySelectorAll('#hand .card')) {
        e.style.width=cw+'px';
        e.style.height=Math.round(cw*pack.ratio)+'px';
      }
      for(const row of $('hand').children) Soli.faces([...row.children].map((e,i)=>[e.firstChild,i*step,0]),cw,cw*pack.ratio,step);
      for (const e of board.querySelectorAll('#melds [data-c],#pile [data-c]')) {
        const c=+e.dataset.c;
        e.dataset.by=S.hand[v.p].includes(c)?v.p:S.by[c]??v.p;
      }
      board.querySelectorAll('#melds section > div:last-child').forEach((el,i)=>el.scrollLeft=old[i]||0);
      const group=i=>find('[data-group="'+i+'"]');
      const reveal=el=>{
        if (!el) return;
        const row=el.parentElement;
        const area=row.getBoundingClientRect(), selected=el.getBoundingClientRect();
        if (selected.left<area.left+6) row.scrollLeft+=selected.left-area.left-6;
        else if (selected.right>area.right-6) row.scrollLeft+=selected.right-area.right+6;
        const box=$('melds').getBoundingClientRect(), r=el.getBoundingClientRect();
        if (r.top<box.top) $('melds').scrollTop-=box.top-r.top+6;
        else if (r.bottom>box.bottom) $('melds').scrollTop+=r.bottom-box.bottom+6;
      };
      reveal(group(focus>=0?focus:target)); focus=-1;
      const discard=c=>{
        if (blocked) { message=T[blocked]+' '+points+(v.opened?'':' / 51'); return render(); }
        act({type:'discard',c});
      };
      const lay=i=>act({type:'lay',index:i,cards:picked,choice:choice%(i<0?choices:targets[i]).length});
      $('hand').inert=!active;
      $('hand').onclick=e=>{
        const b=e.target.closest('button');
        if (!active || !b) return;
        const c=+b.dataset.id;
        picked=picked.includes(c)?picked.filter(x=>x!==c):[...picked,c];
        message=''; choice=0; render();
        if (!e.detail) inHand(c).focus({preventScroll:true});
      };
      if (active) dragCards($('hand'),(e,b,c)=>{
        const r=$('pile').getBoundingClientRect();
        if (e.clientX>=r.left && e.clientX<=r.right && e.clientY>=r.top && e.clientY<=r.bottom) return discard(c);
        const to=document.elementsFromPoint(e.clientX,e.clientY).find(x=>x!==b && x.dataset.id);
        if (to) {
          const i=hand.indexOf(+to.dataset.id);
          hand.splice(hand.indexOf(c),1); hand.splice(i,0,c);
        }
        save(); render();
      },render);
      $('stock').onclick=()=>act({type:'draw'});
      $('pile').onclick=()=>draw?act({type:'take'}):discard(picked[0]);
      if (busy) $('melds').onclick=e=>{
        const b=e.target.closest('button:enabled');
        if (b) lay(+b.dataset.group);
      };
      if ($('throw')) $('throw').onclick=()=>discard(picked[0]);
      if (choices.length) $('lay').onclick=()=>lay(-1);
      if ($('extend')) $('extend').onclick=()=>lay(target);
      if ($('other')) $('other').onclick=()=>{ choice=(choice+1)%next.length; render(); };
      if ($('sort')) $('sort').onclick=()=>{ byRank=!byRank; hand.sort((a,b)=>order(a)-order(b)); save(); render(); };
      if ($('see')) $('see').onclick=showResult;
      if ($('again')) $('again').onclick=()=>deal(S.o.race && result.winner<0);
    }
    function advance() {
      save(); render();
      if (!S.result && !mine()) timer=Computer.next(()=>act(R.choose(S,level)),quiet?150:800);
    }
    function act(a) {
      const v=R.view(S), p=v.p, discard=a.type==='discard', take=a.type==='take', list=a.cards || [];
      const draw=a.type==='draw' || take;
      const moved=draw?[take?v.top:S.stock.at(-1)]:discard?[a.c]:list;
      const rect=el=>el?.getBoundingClientRect();
      const from=moved.map(c=>rect(draw?$(take?'pile':'stock'):p?held(p)?.lastElementChild:inHand(c)));
      const swap=list.length && R.ways(v,list,a.index)[a.choice||0]?.swap;
      const place=swap && rect(onTable(swap));
      if (!p) Computer.keep();
      if (!R.play(S,a)) { if (!p) Computer.drop(); return; }
      if (!p) Soli.played();
      reset(); fresh=list;
      if (list.length) focus=a.index>=0?a.index:S.draft.table.length-1;
      if (!p) {
        drawn=draw?moved[0]:swap||-1;
        if (draw) sort();
        if (swap) picked=[swap];
      }
      advance();
      const dest=c=>p?held(p)?.lastElementChild:inHand(c);
      moved.forEach((c,i)=>Soli.land(draw?dest(c):discard?$('pile').firstElementChild:onTable(c),from[i],zoom()));
      if (swap) Soli.land(dest(swap),place,zoom());
    }
    function deal(more=false) {
      Soli.round?.();
      Computer.cancel(timer); Computer.reset(); Computer.forget();
      S=more?R.start(S.o,S):R.start(rules);
      reset(); fresh=[]; drawn=-1; sort(); advance();
    }
    const saved=read(saveKey), before=[];
    Soli.round?.(saved?.S.turns || saved?.S.draft);
    if (saved?.S.turn===0 && (saved.S.draft || saved.S.taken!=null)) {
      const undo=JSON.parse(JSON.stringify(saved.S));
      undo.draft=null;
      if (undo.taken!=null) {
        undo.hand[0]=undo.hand[0].filter(c=>c!==undo.taken);
        undo.pile.push(undo.taken); undo.taken=null; undo.phase='draw';
      }
      before.push({S:undo,byRank:saved.byRank,drawn:-1,fresh:[]});
    }
    Computer.undo(()=>({S,byRank,drawn,fresh}),was=>{
      Computer.cancel(timer); ({S,byRank,drawn,fresh}=was); reset(); advance();
    },before);
    $('new').onclick=()=>S.result || !S.turns && !S.draft?deal():Soli.confirmNew(T,()=>deal());
    $('hint').onclick=()=>{
      if (!mine()) return;
      const a=R.choose(S,3);
      for (const e of document.querySelectorAll('#board .suggest,#undo.suggest')) e.classList.remove('suggest');
      const light=e=>e?.classList.add('suggest');
      if (!a) { light(inHand(R.view(S).reuse ?? S.taken) || $('melds')); light($('undo')); return; }
      if (a.type==='discard') light(inHand(a.c));
      if (a.type==='draw' || a.type==='take') light($(a.type==='draw'?'stock':'pile'));
      for (const c of a.cards||[]) light(inHand(c));
      const goal=a.type==='discard'?$('pile'):a.index>=0?find('[data-group="'+a.index+'"]'):
        a.cards?$('lay')||$('melds')||$('message'):$(a.type==='take'?'pile':'stock');
      light(goal); Soli.hintFocus(goal);
      (board.querySelector('#hand .suggest') || goal)?.scrollIntoView({block:'nearest',inline:'nearest'});
    };
    refreshSeats=render; settings(render);
    $('rulesBox').addEventListener('close',()=>{
      if (!S.turns && !S.draft && OPTS.some(o=>rules[o.id]!==S.o[o.id])) deal();
    });
    addEventListener('resize',render);
    addEventListener('load',render,{once:true});
    if (!saved?.S) return deal();
    ({S,byRank,drawn=-1,fresh=[],picked=[]}=saved);
    advance();
  }

  function pointsTable() {
     
    if ($('scoreline')) $('scoreline').hidden = true;
    board.parentNode.style.paddingBlock = '6px';
    const back = '<span class="card"><i class="back"></i></span>';
    const size = w => '--cw:'+w+'px;--ch:'+Math.round(w*pack.ratio)+'px';
    const find = sel => board.querySelector(sel);
    const chosen = c => find('#hand [data-id="'+c+'"]');
    const onPile = c => find('#pile [data-c="'+c+'"]');
    const exposed = c => find('#melds [data-c="'+c+'"]');
    const held = p => find('[data-seat="'+p+'"] .held');
    const names = list => list.map(name).join(' ');
    const action = (id,text,main = false) => '<button id="'+id+'" class="'+(main?'act':'')+'" style="padding-inline:clamp(5px,calc(5vw - 13px),10px);font-size:15px">'+esc(text)+'</button>';
    let options = [], at = 0, message = '', scroll, lastGroup;
    const reset = () => { options = []; at = 0; picked = []; message = ''; };
    const seat = p => 'data-seat="'+p+'" class="'+(!S.result && S.turn===p ? 'on':'shade')+'"';
    function tag(p) {
      return '<div style="font-weight:700;display:flex;justify-content:center;gap:6px;max-width:100%;color:'+
        (!S.result && S.turn===p?'#ffd257':'inherit')+'"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+
        esc(T.tags[p])+'</span>'+(S.result?'':'<span>· '+S.totals[p]+'</span>')+'</div>';
    }
    function opponent(p,w,bw) {
      const h = S.hand[p], free = w-bw-6;
      const limit = Math.max(1,1+Math.floor(free/18));
      const count = S.result ? Math.min(h.length,limit) : h.length;
      const step = Math.min(bw*.66,free/Math.max(1,count-1));
      const fan = (faces,open) => `<span class="held${open?' open':''}" style="--cw:${bw}px;--fan:${step}px;--corner:${step}px">${faces}</span>`;
      const lines = [];
      if (S.result) {
        for (let i=0;i<h.length;i+=count) lines.push(fan(h.slice(i,i+count).map(c => card(c)).join(''),true));
      } else lines.push(fan(back.repeat(h.length),false));
      return `<div ${seat(p)} style="min-width:0;display:grid;justify-items:center;gap:8px">
        ${tag(p)}<div style="max-height:${Math.ceil(bw*pack.ratio*2)+6}px;overflow:auto;display:grid;justify-items:center;gap:4px">${lines.join('')}</div></div>`;
    }
    function results() {
      const r = S.result;
      return `<table style="margin:auto;border-spacing:10px 1px;text-align:right;font-size:inherit;color:inherit">
        <thead><tr><th></th><th>${T.laid}</th><th>${T.held}</th><th>${T.net}</th><th>${T.sum}</th></tr></thead>
        <tbody>${S.active.map(p => `<tr><th style="text-align:left;max-width:22vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(T.tags[p])}</th>
          <td>${r.laid[p]}</td><td>${r.held[p]}</td><td>${r.pts[p]}</td><th>${S.totals[p]}</th></tr>`).join('')}</tbody></table>`;
    }
    function render() {
      if (!S || drag) return;
      seats.apply(S.o.players);
      const result = S.result, preview = options[at], draw = mine() && S.phase==='draw';
      const w = board.clientWidth-20, small = w<580, low = Soli.sideways();
      const top = board.getBoundingClientRect().top+scrollY;
      const h = Math.max(low?315:425,Math.min(740,low?innerHeight-35:small?innerHeight-158:Soli.height()-top-32));
      const others = S.active.slice(1), n = others.length;
      const hand = S.hand[0], side = low ? Math.round(w*.4) : 0;
      const room = w-side-(low?8:0);
       
      const two = hand.length>(room-48)/(small||low?30:40)+1;
      const secondFan = result && others.some(p => S.hand[p].length*18+20>w/n-6);
      const fixed = (small?224:242)+(result?24*(n+1):0)+(secondFan?38:0);
      const scale = (S.table.length?3.5:2.9)+(hand.length?1.454:0)+(two?1.34:0);
      const cw = low ? (result ? 35 : 42) : Math.floor(Math.max(32,Math.min(90,w/6,(h-fixed)/scale)));
      const bw = Math.round(cw*(result ? .8 : .61)), mw = Math.round(cw*.78);
      const cols = Math.max(1,Math.floor((room-cw-10)/(small||low?30:40))+1);
      const count = Math.ceil(hand.length/Math.ceil(Math.max(1,hand.length)/cols));
      const step = Math.min(cw+5,(room-cw-10)/Math.max(1,count-1));
      const rows = [];
      for (let i=0;i<hand.length;i+=count) rows.push(hand.slice(i,i+count));
      const selected = preview ? preview.cards.filter(c => hand.includes(c)) : picked;
      const destinations = S.table.map((g,i) => playing() && R.combine(S,picked,i) && !R.stranded(S,picked,i));
      const group = playing() && R.combine(S,picked);
      const canMeld = group && !R.stranded(S,picked);
      const throwCard = playing() && picked.length===1 && picked[0]!==S.single;
      let text = message || (draw ? S.stock.length ? T.buy : T.empty : playing() ? T.choose : '');
      let controls = action('sort',byRank?T.bySuit:T.byRank);
      if (result) {
        const {winner,closer} = result;
        const who = winner>=0 ? winner : closer;
        Soli.told?.(who===0);
        text = who<0 ? T.ended : (winner>=0 ? T.champion : T.out)+' · '+T.tags[who];
        controls = action('again',winner>=0?T.another:T.more,true);
      } else if (preview) {
        text = (preview.index<0?T.meld:T.lay)+' '+names(preview.cards)+'  +'+preview.points+'\n'+
          (preview.extra.length ? T.carry+' '+(preview.extra.length>4 ? preview.extra.length+' '+T.extraCards : names(preview.extra))+'  −'+preview.cost : T.none);
        controls = action('cancel',T.cancel)+(options.length>1?action('other',T.other):'')+
          action('take',T.take+' '+(S.pile.length-preview.i),true);
      } else if (draw && !S.stock.length) controls += action('decline',T.decline);
      else if (playing()) {
        if (picked[0]===S.single && picked.length===1) text = T.locked;
        if (throwCard) controls += action('throw',T.discard,true);
        if (canMeld) controls += action('lay',T.meld,true);
        if (destinations.some(Boolean)) {
          text = T.targetMeld;
          if (destinations.filter(Boolean).length===1) controls += action('extend',T.lay,true);
        }
      }
      const pileStep = Math.round(cw*.65);
      const pile = S.pile.map((c,i) => {
        const lift = preview && i>=preview.i;
        return `<button data-i="${i}" aria-label="${label(c)}" aria-pressed="${!!lift}" style="touch-action:pan-x;flex:none;width:${i===S.pile.length-1?cw:pileStep}px;translate:0 ${lift?-10:0}px"
          ${draw || throwCard?'':'disabled'}>${card(c)}</button>`;
      }).join('');
      const groups = S.table.map((g,i) => {
        const target = preview ? preview.index===i : destinations[i];
        const title = g.cards.map(c => label(c)+' ('+T.tags[S.credit[c]]+')').join(', ');
        return `<button data-group="${i}" class="${target?'lit':''}" aria-label="${esc(title)}" title="${esc(title)}"
          style="flex:none" ${destinations[i]?'':'disabled'}>${g.cards.map(c => card(c)).join('')}</button>`;
      }).join('');
      const own = !result ? '<div '+seat(0)+' style="flex:none">'+tag(0)+'</div>' : '';
      board.style.cssText = `height:${h}px;grid-template-columns:${low?side+'px ':''}minmax(0,1fr);grid-template-rows:${low?'auto repeat(3,max-content)':'repeat(6,max-content)'};
        align-content:space-evenly;align-items:center;text-align:center;padding:9px;gap:6px;font-size:${small||low?14:16}px;line-height:1.2;${size(cw)}`;
      board.dataset.turn = result?'end':mine()?'me':'them';
      $('hint').disabled = !mine();
      Computer.free(!!result || mine());
      const old = $('pile')?.scrollLeft;
      const oldMeld = $('melds')?.scrollLeft;
      const oldHand = $('hand')?.scrollTop;
      const rise = Math.round(cw*1.34);  
      board.innerHTML = `<div id="seats" style="grid-column:1/-1;display:grid;grid-template-columns:repeat(${n},minmax(0,1fr));gap:6px">
        ${others.map(p => opponent(p,w/n-6,bw)).join('')}</div>
        <div id="melds" style="${size(mw)};${result && !groups && !low?'display:none;':''}gap:16px;flex-wrap:nowrap;justify-content:safe center;min-height:${Math.round(mw*(groups?pack.ratio:.6))+14}px;margin:0;${low?'grid-column:1;grid-row:2;':''}">${groups}</div>
        <div id="piles" style="${size(cw)};min-width:0;gap:${small?22:50}px;padding:0;align-items:end;${low?'grid-column:1;grid-row:3/5;':''}">
          <div style="flex:none;display:grid;justify-items:center;gap:10px">
            <button id="stock" aria-label="${T.stock}" ${draw && S.stock.length?'':'disabled'}>${S.stock.length?back:''}</button>
            <span>${T.stock} · ${S.stock.length}</span></div>
          <div style="min-width:0">
            <div id="pile" style="touch-action:pan-x;display:flex;justify-content:safe center;overflow-x:auto;min-width:${cw+26}px;min-height:${Math.round(cw*pack.ratio)+22}px;padding:15px 6px 7px">${pile}</div>
            <div style="margin-top:3px">${T.pile}</div></div></div>
        <div id="message" aria-live="polite" style="white-space:pre-line;font-size:${small||low?15:18}px;min-height:${result?1.2:2.4}em;max-height:2.4em;overflow:auto;place-content:safe center">${esc(text)}</div>
        <div style="min-width:0">${result?results():''}
          <div id="actions" style="gap:${small?5:9}px;${result?'margin-top:7px':''}">${own}${controls}</div>
        </div>
        <div style="min-width:0">
          <div id="hand" style="flex-direction:column;align-items:stretch;justify-content:flex-start;--step:${step}px;max-height:${Math.round(cw*pack.ratio)+rise+34}px;overflow:auto;padding-top:${!hand.length?0:result?7:21}px">
          ${rows.map((r,i) => '<div style="display:flex;justify-content:center;flex:none;height:'+(i===rows.length-1?Math.round(cw*pack.ratio):rise)+'px">'+handButtons(r,selected,drawn)+'</div>').join('')}</div>
        </div>`;
      Soli.cardPrint(board,cw);
      for (const row of $('hand').children) Soli.faces([...row.children].map((e,i) => [e.firstChild,i*step,0]),cw,cw*pack.ratio,step);
      Soli.faces([...$('pile').children].map((e,i) => [e.firstChild,i*pileStep,0]),cw,cw*pack.ratio,pileStep);
      for (const e of $('melds').querySelectorAll('[data-c]')) e.dataset.by = S.credit[e.dataset.c];
      for (const c of S.pile) if (S.discarded[c]!=null) onPile(c).dataset.by = S.discarded[c];
      $('pile').scrollLeft = scroll ?? old ?? $('pile').scrollWidth;
      scroll = undefined;
      $('melds').scrollLeft = oldMeld || 0;
      $('hand').scrollTop = oldHand || 0;
      const focus = preview?.index>=0 ? preview.index : lastGroup;
      if (focus!=null) {
        const m = $('melds').children[focus];
        if (m && $('melds').scrollWidth>$('melds').clientWidth)
          $('melds').scrollLeft += m.getBoundingClientRect().left-$('melds').getBoundingClientRect().left-7;
      }
      lastGroup = null;
      if (result && small && !low && board.scrollHeight>h) {
        board.style.height = Math.min(innerHeight-122,board.scrollHeight+9)+'px';
      }
      $('hand').inert = !!result || !!preview;
      $('hand').onclick = e => {
        const b = e.target.closest('button');
        if (!playing() || !b || preview) return;
        const c = +b.dataset.id;
        picked = picked.includes(c) ? picked.filter(x => x!==c) : [...picked,c];
        render();
        if (!e.detail) chosen(c).focus({preventScroll:true});
      };
      if (rows.length>2) {
         
        for (const b of $('hand').querySelectorAll('button')) b.style.touchAction = 'pan-y';
      } else if (!result && !preview) dragCards($('hand'),(e,b,c) => {
        const r = $('pile').getBoundingClientRect();
        if (playing() && c!==S.single && e.clientY>=r.top && e.clientY<=r.bottom && e.clientX>=r.left && e.clientX<=r.right) return act({type:'discard',c});
        const target = document.elementsFromPoint(e.clientX,e.clientY).find(x => x!==b && x.dataset.id!=null);
        if (target) {
          const index = hand.indexOf(+target.dataset.id);
          hand.splice(hand.indexOf(c),1);
          hand.splice(index,0,c);
        }
        save(); render();
      },render);
      $('stock').onclick = () => act({type:'draw'});
      $('pile').onclick = e => {
        if (throwCard) return act({type:'discard',c:picked[0]});
        const b = e.target.closest('button');
        if (!draw || !b) return;
        const i = +b.dataset.i;
        if (i===S.pile.length-1) return act({type:'take',i});
        reset();
        options = R.pickups(S,i);
        if (!options.length) message = name(S.pile[i])+' · '+T.blocked;
        render();
        for (const x of $('pile').querySelectorAll('[aria-pressed=true]'))
          if (!quiet) x.animate([{translate:'0 0'},{translate:'0 -10px'}],{duration:170});
      };
      const lay = index => act({type:'lay',index,cards:picked});
      $('melds').onclick = e => {
        const b = e.target.closest('button:enabled');
        if (b) lay(+b.dataset.group);
      };
      if ($('again')) $('again').onclick = () => deal(result.winner<0);
      if ($('sort')) $('sort').onclick = () => { byRank = !byRank; sort(); save(); render(); };
      if ($('cancel')) $('cancel').onclick = () => { reset(); render(); };
      if ($('other')) $('other').onclick = () => { at = (at+1)%options.length; render(); };
      if ($('take')) $('take').onclick = () => act(preview);
      if ($('decline')) $('decline').onclick = () => act({type:'pass'});
      if ($('throw')) $('throw').onclick = () => act({type:'discard',c:picked[0]});
      if ($('extend')) $('extend').onclick = () => lay(destinations.indexOf(true));
      if ($('lay')) $('lay').onclick = () => act({type:'meld',cards:picked});
    }

    function advance() {
      save(); render();
      if (!S.result && !mine()) timer = Computer.next(() => {
        if (drag) return advance();
        act(R.choose(S,level));
      },quiet?160:850);
    }
    function act(a) {
      const p = S.turn, discard = a.type==='discard', take = a.type==='take', list = a.cards || [];
      const packet = take ? S.pile.slice(a.i ?? -1) : a.type==='draw' ? [S.stock.at(-1)] : [];
      const moved = new Set([...packet,...list,...(discard?[a.c]:[])]);
      const origins = new Map();
      for (const c of moved) {
        const source = packet.includes(c) ? take ? onPile(c) : $('stock') : p ? held(p).lastElementChild : chosen(c);
        origins.set(c,source?.getBoundingClientRect());
      }
      if (!p) Computer.keep();
      if (!R.play(S,a)) { if (!p) Computer.drop(); return; }
      if (!p) Soli.played();
      reset();
      if (list.length) lastGroup = a.index>=0 ? a.index : S.table.length-1;
      if (take || discard) scroll = Number.MAX_SAFE_INTEGER;
      fresh = list;
      if (!p) {
        drawn = packet.filter(c => S.hand[0].includes(c));
        if (packet.length) sort();
      }
      advance();
      for (const [c,from] of origins) {
        const dest = discard ? onPile(c) : list.includes(c) ? exposed(c) : p ? held(p).lastElementChild : chosen(c);
        Soli.land(dest,from,zoom());
      }
    }
    function deal(more = false) {
      Computer.cancel(timer); Computer.reset();
      if (more) Computer.keep(); else Computer.forget();
      if (more) Soli.round?.();
      S = more ? R.start(S.o,S) : R.start(rules);
      reset(); fresh = []; drawn = -1; sort(); advance();
    }
    Computer.undo(() => ({S,byRank,drawn,fresh}),was => {
      Computer.cancel(timer);
      ({S,byRank,drawn,fresh} = was);
      scroll = Number.MAX_SAFE_INTEGER;
      reset(); advance();
    });
    $('new').onclick = () => S.result || !S.turns && S.phase==='draw' ? deal() : Soli.confirmNew(T,() => deal());
    $('hint').onclick = () => {
      if (!mine()) return;
      const a = options[at] || R.choose(S,3);
      const light = el => el?.classList.add('suggest');
      for (const el of board.querySelectorAll('.suggest')) el.classList.remove('suggest');
      if (a.type==='discard') light(chosen(a.c));
      if (a.type==='draw') light($('stock'));
      if (a.type==='take') light(onPile(S.pile[a.i])?.parentNode);
      for (const c of a.cards || []) light(chosen(c) || onPile(c)?.parentNode);
      const goal = a.type==='pass' ? $('decline') : a.type==='discard' ? $('pile') :
        a.index>=0 ? $('melds').children[a.index] : a.cards ? $('melds') : a.type==='draw' ? $('stock') : a.type==='take' && onPile(S.pile[a.i])?.parentNode || $('hand');
      light(goal); Soli.hintFocus(goal);
      if (a.type==='take') onPile(S.pile[a.i])?.scrollIntoView({block:'nearest',inline:'nearest'});
      else if (a.index>=0) goal.scrollIntoView({block:'nearest',inline:'nearest'});
      else (board.querySelector('#hand .suggest') || goal)?.scrollIntoView({block:'nearest',inline:'nearest'});
    };
    refreshSeats = render;
    settings(render);
    $('rulesBox').addEventListener('close',() => {
      if (!S.turns && S.phase==='draw' && OPTS.some(o => rules[o.id]!==S.o[o.id])) deal();
    });
    addEventListener('resize',render);
    addEventListener('load',render,{once:true});
    const saved = read(saveKey);
    if (!saved?.S) return deal();
    ({S,byRank,drawn = -1,fresh = []} = saved);
    Soli.round?.(S.turns || S.phase!=='draw');
    advance();
  }

  function pifeTable() {
    const back = '<span class="card"><i class="back"></i></span>';
    let preview = false, win, selected = -1;
    const px = n => '--cw:'+n+'px;--ch:'+Math.round(n*pack.ratio)+'px';
    const button = (id,text,main = false,disabled = false) =>
      `<button id="${id}" class="${main ? 'act' : ''}" style="padding-inline:10px;font-size:15px${disabled ? ';background:none;color:var(--color-paper);border-color:currentColor;opacity:.65' : ''}"  ${disabled?'disabled':''}>${esc(text)}</button>`;
    const opponent = p => board.querySelector('[data-seat="'+p+'"] .held');
    const chosen = c => board.querySelector('#hand [data-id="'+c+'"]');
    const shownName = p => esc(T.tags[p]);
    function tag(p,compact = false) {
      const n = S.lives[p], score = S.o.mode ? n+' '+(n===1 ? T.life : T.lives) : '';
      const ready = S.ready[p] && !S.result;
      const suffix = score && ((compact ? '<br>' : ' · ') + score + (ready ? (compact ? '<br>' : ' · ')+T.ready : ''));
      return `<span style="display:block;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${shownName(p)}${suffix}</span>`;
    }
    const seat = p => `data-seat="${p}" class="${S.turn===p ? 'on' : 'shade'}" style="color:${S.turn===p?'#ffd257':'var(--color-paper)'};font-weight:600;`;
    const line = 'display:flex;flex-direction:column;align-items:center;gap:9px;min-width:0;';
    function backs(p,w,cw) {
      const step = Math.min(cw*.41,(w-cw-8)/9);
      return `<div ${seat(p)}${line}font-size:${w<168?14:16}px;line-height:1.2">
        ${tag(p,w<168 || S.ready[p] && w<230)}<span class="held" aria-hidden="true" style="--cw:${cw}px;--fan:${step}px">${back.repeat(S.hand[p].length)}</span></div>`;
    }
     
    function spread(groups,cw,width,own) {
      const n = groups.flat().length, gap = width < 500 ? 10 : 22;
      const count = groups.length;
      const free = width - gap*(count-1);
      const size = count===1 ? cw : Math.min(cw, Math.floor(free/(count + (n-count)*.52)));
      const step = Math.min(size+4,(free-size*count)/(n-count));
      const row = groups.map(g => g.map((c,i) => {
        const picked = c === selected && !preview;
        const face = card(c,-1,picked ? 'sel' : '');
        const space = i===g.length-1 ? size : step;
        if (!own) return `<span style="width:${space}px" aria-label="${label(c)}">${face}</span>`;
        const recent = S.drawn===c || preview && win.take && c===S.pile.at(-1);
        return `<button style="width:${space}px" data-id="${c}" aria-label="${label(c)}" aria-pressed="${picked}" class="${recent?'drawn':''}">${face}</button>`;
      }).join('')).join(`<i style="width:${gap}px"></i>`);
      return `<div ${own?'id="hand"':''} style="display:flex;justify-content:center;${px(size)}">${row}</div>`;
    }
    function faces(row) {
      const list = [...row.querySelectorAll('.card')];
      const last = list.at(-1);
      if (!last) return;
      const cw = last.offsetWidth;
      Soli.faces(list.map(e => [e,e.parentNode.offsetLeft,0]),cw,Math.round(cw*pack.ratio));
    }
    function result(w,h) {
      const {winner,groups,over,ten} = S.result;
      const across = Soli.sideways() && S.active.length > 1;
      const rows = across ? Math.ceil(S.active.length/2) : S.active.length;
      const cw = Math.max(30,Math.min(79,Math.floor(((h-121)/rows-40)/pack.ratio),w/7));
      const title = shownName(winner)+' '+(ten ? T.outTen : T.outNine);
      const subs = groups.filter(g => g.as >= 0);
      const note = S.o.mode && over ? ' '+T.champion : '';
      const order = S.active.filter(p => p).concat(S.active.includes(0) ? [0] : []);
      board.style.gridTemplateRows = 'auto repeat('+rows+',auto) auto';
      if (across) board.style.gridTemplateColumns = 'repeat(2,minmax(0,1fr))';
      board.innerHTML = `<div id="message" aria-live="polite" style="grid-column:1/-1">${title}${note}</div>` +
        order.map(p => {
          const g = p===winner ? groups.map(m => m.cards) : [S.hand[p]];
          return `<div ${seat(p)}${line}">${tag(p)}${spread(g,cw,across?w/2-9:w,false)}</div>`;
        }).join('') + `<div id="actions" style="grid-column:1/-1">${button('again',over ? T.another : T.more,true)}</div>`;
      for (const row of board.querySelectorAll('[data-seat] > div')) faces(row);
      for (const sub of subs) $('message').append(' · '+name(sub.substitute)+' '+T.as+' '+name(sub.as));
      $('again').onclick = () => deal(!over);
    }
    function render() {
      if (!S || drag) return;
      seats.apply(S.o.players);
      const w = board.clientWidth-16, low = Soli.sideways(), small = w < 550;
      const top = board.getBoundingClientRect().top + scrollY;
      const h = low ? innerHeight-38 : Math.max(405,Math.min(760,small ? innerHeight-164 : Soli.height()-top-41));
      board.style.cssText = `height:${h}px;align-items:center;align-content:space-evenly;grid-template-columns:minmax(0,1fr);padding:8px;gap:8px`;
      board.dataset.turn = S.result ? 'end' : mine() ? 'me' : 'them';
      $('hint').disabled = !mine();
      Computer.free(!!S.result || mine());
      if (S.result) return result(w,h);
      const others = S.active.filter(p => p), n = others.length;
      const stacked = S.o.mode && (w/n<168 || w/n<230 && others.some(p => S.ready[p]));
      const spare = h - (small ? 229 : 249) - (stacked ? (w/n<168 && others.some(p => S.ready[p]) ? 32 : 16) : 0);
      const cw = low ? Math.max(34,Math.min(54,Math.floor((h-227)/2.3))) :
        Math.floor(Math.max(43,Math.min(96,w/4.5,spare/(pack.ratio*2.6))));
      const bw = Math.round(cw*.6);
      const draw = mine() && S.phase === 'draw', claim = mine() && S.phase === 'claim';
      win = mine() && R.finish(R.view(S),!playing());
      const canDiscard = playing() && selected >= 0 && R.allowed(R.view(S),selected);
      const ready = canDiscard && !win && S.o.mode && !S.o.strict && selected >= 0 && R.waiting(R.view(S),selected);
      let text = playing() ? T.choose : draw ? T.buy : '';
      let groups = [S.hand[0]];
      if (win) {
        text = win.take ? T.takeWin : T.canWin;
        if (preview) {
          groups = win.groups.map(g => g.cards);
          if (win.c != null) groups.push([win.c]);
          text = win.groups.map(g => g.set ? T.set : T.run).join(' · ');
          if (win.c != null) text = T.out+' '+name(win.c);
          else if (win.groups.every(g => !g.set)) text = T.runs;
          else if (win.groups.every(g => g.set)) text = T.sets;
        }
      }
      const actions = !S.active.includes(0) ? '' : win ? button('preview',preview?T.backToHand:T.preview) +
        button('finish',win.c==null ? T.ten:T.finish,true) + (claim ? button('pass',T.pass) : '') :
        button('sort',byRank?T.bySuit:T.byRank) + (ready ? button('declare',T.ready) : '') +
        (playing() ? button('throw',T.discard,canDiscard,!canDiscard) : '');
      const c = S.pile.at(-1);
      const pile = c == null ? '<span class="slot"></span>' : card(c);
       
      const place = S.by>0 && n>1 ? others.indexOf(S.by)-(n-1)/2 : 0;
      const left = place < 0, middle = S.by>0 && !place && S.o.mode;
      const lift = S.by < 0 ? 0 : S.by ? -6 : 6;
      const piles = `<button id="stock" aria-label="${T.stock}" ${draw && !preview?'':'disabled'}>${back}<small style="white-space:nowrap;top:calc(100% + 10px)">${T.stock} · ${S.stock.length}</small></button>
        <button id="pile" style="order:${left?-1:0};translate:0 ${lift}px" ${!preview && (draw && c!=null || canDiscard)?'':'disabled'}>${pile}<small>${T.pile}</small></button>`;
      const vira = S.o.mode ? `<button disabled id="vira" style="order:${left || middle ? 1:0}">${card(S.vira)}<small>${T.vira}</small></button>` : '';
      const info = S.o.mode ? '<span style="margin-left:5px">· '+T.joker+' '+name(S.joker)+'</span>' : '';
      board.style.gridTemplateRows = low ? 'auto auto auto auto' : 'auto auto auto auto auto';
      const side = Math.min(w*.42,3*cw+90);
      if (low) board.style.gridTemplateColumns = side+'px minmax(0,1fr)';
      board.innerHTML = `<div id="seats" style="display:grid;grid-column:1/-1;grid-template-columns:repeat(${n},minmax(0,1fr));gap:4px">
          ${others.map(p => backs(p,w/n,bw)).join('')}</div>
        <div id="piles" style="${px(cw)};${low?'grid-row:2/5;':''}gap:${Math.min(cw*.85,((low?side:w)-3*cw)/2)}px;padding-block:9px 36px">${vira}${piles}</div>
        <div id="message" aria-live="polite" style="font-size:${small?16:20}px;min-height:22px">${esc(text)}</div>
        <div ${seat(0)}${line}gap:25px;font-size:${small?15:17}px">
          <div style="display:flex;white-space:nowrap;max-width:100%">${tag(0)}${info}</div>
          ${S.active.includes(0) ? spread(groups,cw,low?w-side-12:w,true) : ''}</div>
        <div id="actions" style="gap:7px">${actions}</div>`;
      Soli.cardPrint(board,cw);
      if (S.by >= 0 && c != null) $('pile').firstChild.dataset.by = S.by;
      const row = $('hand');
      if (row) {
        faces(row);
        row.inert = preview;
        if (!preview) dragCards(row,(ev,b,c) => {
          const r = $('pile').getBoundingClientRect();
          if (playing() && ev.clientX>=r.left && ev.clientX<=r.right && ev.clientY>=r.top && ev.clientY<=r.bottom)
            return act({type:'discard',c});
          const h = S.hand[0], dest = [...row.children].findLastIndex(e => ev.clientX >= e.getBoundingClientRect().left);
          h.splice(h.indexOf(c),1);
          h.splice(Math.max(0,dest),0,c);
          save(); render();
        },render);
        row.onclick = e => {
          const b = e.target.closest('button');
          if (!b || !playing() || preview) return;
          const c = +b.dataset.id;
          selected = selected===c ? -1 : c;
          render();
          if (!e.detail) chosen(c).focus({preventScroll:true});
        };
      }
      $('stock').onclick = () => act({type:'draw'});
      $('pile').onclick = () => act({type:selected>=0 ? 'discard':'take',c:selected});
      if ($('sort')) $('sort').onclick = () => { byRank = !byRank; sort(); save(); render(); };
      if ($('throw')) $('throw').onclick = () => act({type:'discard',c:selected});
      if ($('declare')) $('declare').onclick = () => act({type:'discard',c:selected,ready:true});
      if ($('preview')) $('preview').onclick = () => { preview = !preview; render(); };
      if ($('finish')) $('finish').onclick = () => act(win);
      if ($('pass')) $('pass').onclick = () => act({type:'pass'});
    }

    function advance() {
      save(); render();
      if (!S.result && !mine()) timer = Computer.next(() => {
        if (drag) return advance();
        act(R.choose(S,level));
      },quiet || !S.active.includes(0) ? 120 : 820);
    }
    function act(a) {
      const p = S.turn, discard = a.type==='discard', take = a.type==='take' || a.take;
      const claimed = S.pile.at(-1);
      const source = discard ? (p ? opponent(p).lastElementChild : chosen(a.c)) : $(take?'pile':'stock');
      const from = source?.getBoundingClientRect();
      if (!p) Computer.keep();
      if (!R.play(S,a)) { if (!p) Computer.drop(); return; }
      if (!p) Soli.played();
      selected = -1; preview = false;
      advance();
      if (S.result && a.type==='finish' && a.take) {
        Soli.land(board.querySelector('[data-c="'+claimed+'"]'),from,zoom());
      } else if (!S.result && (discard || take || a.type==='draw')) {
        const dest = discard ? $('pile') : p ? opponent(p).lastElementChild : chosen(S.drawn);
        Soli.land(dest,from,zoom());
      }
    }
    function deal(more = false) {
      Computer.cancel(timer); Computer.reset();
      if (more) Computer.keep(); else Computer.forget();
      if (more) Soli.round?.();
      S = more ? R.start(S.o,S) : R.start(rules);
      selected = -1; preview = false; sort(); advance();
    }
    Computer.undo(() => ({S,byRank}),was => {
      Computer.cancel(timer);
      ({S,byRank} = was);
      selected = -1; preview = false; advance();
    });
    $('new').onclick = () => S.result || !S.turns && S.phase==='draw' ? deal() : Soli.confirmNew(T,() => deal());
    $('hint').onclick = () => {
      if (!mine()) return;
      const a = R.choose(S,3);
      if (a.type==='discard') { selected = a.c; render(); }
      const goal = $(a.type==='finish' ? 'finish' : a.type==='draw' ? 'stock' : 'pile');
      if (a.type==='finish') {
        if (win.take) $('pile').classList.add('suggest');
        else (chosen(win.c) || $('hand')).classList.add('suggest');
      }
      if (['draw','take'].includes(a.type)) $('hand').classList.add('suggest');
      goal.classList.add('suggest');
      Soli.hintFocus(goal);
    };
    refreshSeats = render;
    settings(render);
    const panel = $('rulesBox');
    const variants = () => {
      panel.querySelector('[data-o="lives"]').closest('label').hidden = !rules.mode;
    };
    $('rules').addEventListener('click',variants);
    panel.addEventListener('change',variants);
    panel.addEventListener('close',() => {
      if (!S.turns && S.phase==='draw' && OPTS.some(o => rules[o.id]!==S.o[o.id])) deal();
    });
    addEventListener('resize',render);
    const saved = read(saveKey);
    if (!saved?.S) return deal();
    ({S,byRank} = saved);
    advance();
  }

  function settings(refresh) {
    const pickLevel = $('opt'); pickLevel.value = String(level); if (pickLevel.selectedIndex < 0) { pickLevel.value = '2'; level = 2; }
    pickLevel.onchange = () => { level = Number(pickLevel.value); try { localStorage.setItem(`${KEY}-opt`, level); } catch {   } };
    const panel = $('rulesBox');
    if (panel) {
      const fill = (now = far.on ? S.o : rules) => { panel.innerHTML = `<h2>${esc(T.rules)}</h2>${OPTS.map((o) => (o.values ? `<label class="opt"><span>${esc(o.label)}${o.note ? `<small>${esc(o.note)}</small>` : ''}</span><select data-o="${o.id}">${o.values.map((v, i) => `<option value="${v}"${String(now[o.id]) === String(v) ? ' selected' : ''}>${esc(o.names?.[i] ?? v)}</option>`).join('')}</select></label>` : `<label class="opt"><input type="checkbox" data-o="${o.id}"${now[o.id] ? ' checked' : ''}> <span>${esc(o.label)}${o.note ? `<small>${esc(o.note)}</small>` : ''}</span></label>`)).join('')}<p class="note">${esc(T.rulesNote)}</p><button type="button" class="done">${esc(T.done)}</button>`; };
       
      const variants = () => {
        if (G !== 'canasta' || !T.beforeDraw) return;
        for (const id of ['players','target','frozen']) {
          const field = panel.querySelector('[data-o="'+id+'"]');
          field.closest('label').hidden = !!rules.italian;
        }
        seats.edit(panel,rules.italian ? 4 : rules.players);
      };
      $('rules').onclick = () => {
        fill();
        if (far.on) for (const x of panel.querySelectorAll('[data-o]')) x.disabled = true;
        else { seats.edit(panel,rules.players || (indian ? 4 : S.hand.length)); variants(); }
        panel.showModal();
      };
      panel.addEventListener('click', (ev) => { if (ev.target === panel || ev.target.closest('.done')) panel.close(); });
      panel.addEventListener('change', (ev) => { const o = ev.target.dataset.o; if (!o) return; rules[o] = ev.target.type === 'checkbox' ? ev.target.checked : Number(ev.target.value); if (o === 'players') seats.edit(panel,rules.players); if (o === 'italian') variants(); try { localStorage.setItem(RKEY, JSON.stringify(rules)); } catch {   } });
    }
    const root = document.documentElement, look = { table: 'green', back: 'red', cards: 'classic' }; try { Object.assign(look, JSON.parse(localStorage.getItem('solicards-look') || '{}')); } catch {   }
    const paint = () => { for (const k in look) root.dataset[k] = look[k]; }; paint();
    const sty = $('sty');
    sty.innerHTML = Object.entries(tiles ? {table:['green','blue','wine','night']} : { table: ['green', 'blue', 'wine', 'night'], back: ['red', 'blue', 'green', 'black'], cards: ['classic', 'holdem', 'four', 'big', 'old'] }).map(([k, v]) => `<div data-row="${k}">${v.map((x) => `<button type="button" class="sw sw-${k}" data-k="${k}" data-v="${x}" aria-label="${T.styles[k]} · ${T.styles[x]}"></button>`).join('')}</div>`).join('');
    sty.onclick = (ev) => { const b = ev.target.closest('button'); if (!b) { if (ev.target === sty) sty.close(); return; } look[b.dataset.k] = b.dataset.v; try { localStorage.setItem('solicards-look', JSON.stringify(look)); } catch {   } paint(); refresh(); };
    $('style').onclick = () => sty.showModal();
  }
  if (G === 'phom') return phomTable();
  if (G === 'continental') return continentalTable();
  if (G === 'balkanremi') return balkanTable();
  if (G === 'rummyfive') return pointsTable();
  if (G === 'pife') return pifeTable();
  if (G === 'konken') {
    const table = KonkenTable({$,T,R,cfg,board,KEY,read,write,rules,seats,name,label,card,esc,level:()=>level,quiet});
    refreshSeats = table.render;
    settings(table.render);
    return table.start();
  }
  if (G === 'pinnacola') {
    const table = PinnacolaTable({$,T,R,cfg,board,KEY,read,write,rules,seats,name,label,card,esc,level:()=>level,quiet});
    refreshSeats = table.render;
    settings(table.render);
    return table.start();
  }
  if (G === 'indian') {
    indian = IndianTable({$,T,R,board,KEY,read,write,rules,seats,rank,name,label,card,esc,
      dragCards,level:()=>level,quiet});
    settings(indian.render);
    return indian.start();
  }
  board.innerHTML = '<div id="seats"></div><div id="melds"></div><div id="piles"><button id="stock"></button><button id="pile"></button></div><div id="message" aria-live="polite"></div><div id="actions"><button id="sort"></button><button class="act" id="lay" hidden></button></div><div id="hand"></div>';
  if (shared) {
    if (brazil || tiles) {
      board.classList.add('burraco');
      if (R.spec.first) {
        $('actions').insertAdjacentHTML('beforeend', '<button id="accept" class="act" hidden></button><button id="again" hidden></button>');
        $('accept').textContent = T.accept; $('again').textContent = T.againDraw;
        for (const type of ['accept', 'again']) $(type).onclick = () => move({ type });
      }
    }
    $('actions').prepend($('message'));
    if (!canasta) $('piles').insertAdjacentHTML('beforeend', '<div id="pots"></div>');
    $('end').classList.add('teams');
  }
  if (local) {
    $('actions').insertAdjacentHTML('beforeend','<b id="count"></b>');
    $('end').classList.add(G);
    if (czech) {
      $('piles').insertAdjacentHTML('afterbegin','<button id="bottom"></button>');
      $('bottom').onclick = () => move({ type: 'bottom' });
    }
  }
  if (rami) {
    $('actions').insertAdjacentHTML('beforeend', '<button id="offer" hidden></button><b id="count"></b>');
    $('offer').textContent = T.offer;
    $('offer').onclick = () => { picked = R.offer(S); render(); };
    $('end').classList.add('ramiEnd');
  }
  if (carioca) {
    board.insertAdjacentHTML('afterbegin','<div id="contract"></div>');
    $('end').classList.add('cariocaEnd');
  }
  $('end').classList.add('rummyEnd');
  const phone = matchMedia('(max-width: 760px) and (orientation: portrait)');
  const onSide = () => Soli.sideways() && innerWidth > 560;  
  const upright = () => innerWidth <= 760 && (tiles || !onSide());  
   
  const onPhone = () => innerWidth <= 760 || Soli.sideways();
  const grown = () => S.result && !onPhone() && !low;
  const beside = () => !shared && onSide() || innerWidth > 1000 && innerHeight < 850 && !Soli.sideways();
  const splitGin = () => gin && phone.matches && innerWidth < 500;
   
  const crowded = splitGin;
  let tall = 0, low = false, expanded = false;
   
  const side = document.createElement('div'); side.id = 'side';
   
   
  function line() {
    const inside = (low || phone.matches) && !S?.result, m = $('message'), actions = $('actions');
    if (tiles) return;
    board.classList.toggle('one-line', shared ? phone.matches && inside && !canasta : inside);
    if (shared) return;  
    if (inside !== (m.parentNode === actions)) inside ? actions.prepend(m) : actions.before(m);
  }
   
   
  let opened = false;
  function whole() {
    const felt = board.parentNode, above = felt.getBoundingClientRect().top - $('new').getBoundingClientRect().top + 4, full = innerHeight - Math.max(56, felt.offsetHeight - board.offsetHeight) - 4;
    return full - above >= 525 ? full - above : full;
  }
  function open() {
    const hand = $('hand'), at = hand.getBoundingClientRect().top;
    opened = true; layout();
    if (!phone.matches || !Phone.playing || board.parentNode.getBoundingClientRect().bottom < innerHeight / 2) return;  
     
    scrollBy({ top:Math.round(Math.min(hand.getBoundingClientRect().top - at, board.parentNode.getBoundingClientRect().top)), behavior:'instant' });
  }
  let more = 0;  
  function layout() {
    more = 0;
    const room = Soli.height() - board.getBoundingClientRect().top - scrollY - 68, w = board.clientWidth;
    if (tiles) {
      Soli.styleRow('cards',false);
      tall = Math.max(Soli.sideways() ? 255 : 403, room + 11 + Soli.spare(), (opened || S?.result) && phone.matches ? whole() : 0);
      board.style.height = tall + 'px';
      return;
    }
    const beneath = beside();
    expanded = crowded();
    if (low !== beneath) {
      low = beneath;
      board.classList.toggle('low-table',low);
    }
    line();
    const space = room + (low ? 24 : Soli.spare());
    if (!shared && phone.matches !== !!side.parentNode) {
      const sort = $('sort'), number = $('count') || $('dead');
      if (phone.matches) { side.append(sort); if (number) side.append(number); $('piles').append(side); }
      else { $('actions').prepend(sort); if (number) gin ? $('actions').prepend(number) : $('actions').append(number); side.remove(); }
    }
    if (phone.matches) {
       
      const extra = expanded ? Math.min(136, Math.max(0, innerHeight - 116 - room)) : 0;
      tall = Math.max(344, room + 20 + extra, Math.min(525, innerHeight - 108));
      board.style.minHeight = '';
      board.style.height = tall + 'px'; board.style.setProperty('--tall', tall + 'px');  
      if (shared) return;
    }
    if (shared) {
      if (onSide()) {
        tall = innerHeight - 46;
        board.style.minHeight = '';
        board.style.height = tall + 'px';
        return;
      }
      const minimum = canasta ? 440 : w <= 440 ? 382 : 440;
      tall = low ? Math.max(300,space) : Math.max(minimum, room + 11);
      board.style.minHeight = canasta && !low ? tall + 'px' : '';
      board.style.height = canasta && !low ? '' : tall + 'px';
      return;
    }
    const fit = local && w >= 820 ? (w-12)/(czech ? 16 : 14)-4 : 98;
    const cw = low && Soli.sideways() ? 50 : low ? Math.min(82,Math.max(62,space / 6)) : carioca ? Math.max(50,Math.min(96,w*.14,(space-343)/2.91)) :
      Math.max(50, Math.min(98, fit, w * .155, (space - 192) / 4.4));
    board.style.setProperty('--cw', cw + 'px'); board.style.setProperty('--ch', cw * pack.ratio + 'px');
    if (phone.matches) return;
    board.style.minHeight = carioca && !low ? room + 'px' : '';
    tall = low ? Math.max(Soli.sideways() ? 270 : 300,space) : Math.max(room, 185 + 4.4 * cw);
    board.style.height = carioca && !low ? '' : tall + 'px'; board.style.setProperty('--tall', tall + 'px');
  }
   
   
  function card(c, as = -1, extra = '', used = false) {
    if (tiles) {
      const replacement = used && as >= 0 ? '<small>' + (rk(as)+1) + '</small>' : '';
      return `<span class="ficha stone${fresh.includes(c) ? ' fresh' : ''}" title="${label(c)}" data-c="${c}" style="--s:${wild(c) ? 0 : su(c)};--r:${wild(c) ? 13 : rk(c)}">${replacement}</span>`;
    }
    const mark = fresh.includes(c) ? ' fresh' : '';
    if (wild(c)) return `<span class="card up ${extra} joker${c % 2 ? ' black' : ''}${mark}" data-c="${c}"><i class="face"></i></span>`;
    const r = rk(c), s = suit[su(c)], tag = G === 'remik' && rank[r] === 'W' ? '<b class="walet">' : '<b>';
    return `<span class="card up ${extra}${used ? ' pin' : ''}${su(c) % 2 ? ' red' : ''}${r > 9 ? ' pic' : ''}${r === 12 ? ' king' : ''}${mark}" data-c="${c}"><i class="face" style="--s:${su(c)};--r:${r}">${tag}${rank[r]}</b><u>${s}</u><em>${s}</em></i></span>`;
  }
   
  const steps = (list) => list.length - 1 + .6 * list.slice(0, -1).filter((c) => c.matches ? c.matches('.joker') : wild(c)).length;
  function tell(text) {
    const m = $('message'), box = canasta ? $('actions') : m;
    if (m.textContent !== text) { m.textContent = text; Soli.dots(m); }
    m.style.fontSize = '';  
    if (canasta ? !phone.matches || S?.result : !board.classList.contains('one-line')) return;
    for (let size = parseFloat(getComputedStyle(m).fontSize); size > 13 && box.scrollHeight > box.clientHeight;) m.style.fontSize = --size + 'px';
  }
  const teams = () => S.o.players === 4 ? T.teams : T.names.slice(0, 2);
  const bonusOf = (m) => R.spec.bonus(m, S.o.semi ?? S.o.royal);
  const target = (i) => $('melds').querySelector('[data-i="' + i + '"],[data-books~="' + i + '"]');
  if (!tiles) $('melds').classList.add('jumbo');  
  if (canasta) {
    board.classList.add('burraco');
    board.style.setProperty('--extra','0px');
    $('actions').insertAdjacentHTML('beforeend','<button id="ask" hidden></button>');
    $('ask').textContent = T.ask;
    $('ask').onclick = () => move({ type: 'ask' });
  }
  const reason = (a) => T[a.error]?.replace('{}',R.minimum(S));
  const opening = () => canasta && S.o.italian && mine() && S.phase==='draw' && R.minimum(S);
  const canastaWild = (c) => wild(c) || rk(c) === 1;
   
  function bookPiles(team) {
    return [true,false].map((red) => S.table.map((m,i) => i).filter((i) => S.table[i].team === team && bonusOf(S.table[i]) && R.spec.clean(S.table[i]) === red)).filter((all) => all.length);
  }
  function canastaMeld(button,m,i,books) {
    const n = m.cards.length, bonus = R.spec.bonus(m,S.o.italian), kind = R.spec.clean(m) ? T.natural : T.mixed;
    const natural = m.cards.filter((c) => !canastaWild(c)), wilds = m.cards.filter(canastaWild);
     
     
    const cover = natural.find((c) => su(c) % 2 === +R.spec.clean(m)) ?? (S.o.italian ? m.cards[0] : foot ? natural[0] : m.rank);
     
     
    const shown = bonus && (foot || !grown()) ? [cover] : [...natural.slice(0,-1), ...wilds, ...natural.slice(-1)];
    const fits = !(foot && bonus) && !m.team && playing() && picked.length && !R.check(S,picked,m.rank).error;
    button.dataset.i = i;
    button.classList.toggle('lit',!!fits);
    button.classList.toggle('complete',!!bonus);
    button.classList.toggle('tailed',m.rank === 10 || m.rank === 11);  
    button.title = m.cards.map(label).join(', ');
    button.setAttribute('aria-label',(m.rank===1 ? T.wildCards : pack.ranks[m.rank]) + ', ' + T.cards + ': ' + n + ', ' + T.wildCards + ': ' + wilds.length);
     
    const count = button.lastElementChild;
    shown.forEach((c,k) => {
      let face = button.children[k];
      if (face.dataset.c !== String(c)) {
        const previous = face;
        previous.insertAdjacentHTML('beforebegin',card(c));
        face = previous.previousElementSibling;
        if (previous !== count) previous.remove();
      }
      face.classList.toggle('fresh',fresh.includes(c));
    });
    while (button.children.length > shown.length + 1) count.previousElementSibling.remove();
    count.textContent = (bonus ? kind + ' ' : '') + (books ? '×\u00a0' + books.length : n);
    button.classList.toggle('books',!!books);
    if (!books) return button.removeAttribute('data-books');
    button.dataset.books = books.join(' ');
    button.title = books.map((k) => S.table[k].rank === 1 ? T.wildCards : pack.ranks[S.table[k].rank]).join(', ');
    button.setAttribute('aria-label',kind + ' × ' + books.length + ': ' + button.title);
  }
  function canastaTable(text,draw,can) {
    board.classList.toggle('canastone',!!S.o.italian);
    const top = S.pile.at(-1), cold = top != null && R.frozen(S,0), pile = $('pile');
     
    const freeze = foot ? null : S.pile.slice(S.buried || 0).find((c) => canastaWild(c) || !S.o.italian && R.spec.red(c));
    const caption = (cold && !foot ? T.frozen : T.pile) + ' · ' + S.pile.length;
    pile.classList.toggle('cold',cold && !foot);
    pile.innerHTML = (freeze == null ? '' : card(freeze,-1,'freezer')) +
      (top == null ? '<span class="slot"></span>' : top === freeze ? '' : card(top)) + '<small>' + caption + '</small>';
    pile.setAttribute('aria-label',caption + (top == null ? '' : ' ' + label(top)));
    const must = draw && R.forced(S);
    $('stock').disabled = !draw || must;
    $('stock').classList.toggle('lit',draw && !must);
    if (!S.stock.length) $('stock').innerHTML = '<span class="slot"></span><small>' + T.endStock + '</small>';
    const area = $('melds');
    if (!area.children.length) area.innerHTML = '<section><strong></strong><div></div></section>'.repeat(2);
    teams().forEach((title,t) => {
      const section = area.children[t], list = section.lastElementChild;
      const need = R.minimum(S,t), reds = S.red[t];
      const info = need ? '<span class="minimum">' + T.open + ' ' + need + '</span>' : '';
      const threes = foot && reds.length ? '<span class="redCount" title="Red threes">3♥ × '+reds.length+'</span>' : reds.length ? `<span class="threes" role="img" aria-label="${reds.map(label).join(', ')}">${reds.map((c) => card(c)).join('')}</span>` : '';
      section.firstElementChild.innerHTML = title + info + threes;
      let index = 0;
      const lay = (i,books) => {
        if (!list.children[index]) list.insertAdjacentHTML('beforeend','<button><small></small></button>');
        canastaMeld(list.children[index++],S.table[i],i,books);
      };
      const piles = foot ? bookPiles(t) : [], before = [...list.querySelectorAll('.books')].map((e) => +e.dataset.i);
      for (const books of piles) lay(books.find((i) => S.table[i].cards.some((c) => fresh.includes(c))) ?? books.find((i) => before.includes(i)) ?? books.at(-1),books);
      S.table.forEach((m,i) => { if (m.team === t && !piles.flat().includes(i)) lay(i); });
      while (list.children.length > index) list.lastElementChild.remove();
       
      const line = [...section.firstElementChild.querySelectorAll('.card')], columns = line.length > 2 ? Math.ceil(line.length / 2) : 1;
      section.style.setProperty('--threes', columns);
      line.slice(-columns).forEach((e) => e.classList.add('beside'));
      if (line.length > 1 && getComputedStyle(line[0].parentElement).display === 'flex') { line.forEach((e) => e.classList.add('beside')); Soli.faces(line.map((e) => [e, e.offsetLeft, 0]), line[0].offsetWidth, line[0].offsetHeight); }
      if (S.result) section.style.setProperty('--meld-count',Math.max(1,index));
    });
    canastaActions(text,draw,can,must);
  }
  function canastaActions(text,draw,can,must) {
    const pile=$('pile');
    const ask = playing() && !picked.length && R.canAsk(S);
    $('ask').hidden = !ask;
    $('lay').hidden = !plan.sets;
    if (plan.sets) $('lay').textContent = T.lay + ' · ' + plan.points;
    $('sort').hidden = S.hand[0].length<2 || ask || !!picked.length;
    if (S.o.italian && playing() && picked.length && !plan.sets && $('melds').querySelector('button.lit'))
      return tell(text ?? T.attachWild);
    const line = draw ? T[R.drawing(S)].replace('{}',can ? R.pickup(S).points : '') :
      !playing() ? '' : !picked.length ? S.answer === true ? T.yes : S.answer === false ? T.no : playPrompt() :
      picked.length === 1 ? T[R.single(S,picked[0],!!plan.sets)] : plan.sets ? T.confirm : reason(plan);
    if (opening()) {
      const select=!picked.length ? T.beforeDraw : plan.sets ? T.confirm :
        plan.error==='invalid' && picked.length<3 ? T.selectMore : reason(plan);
      return tell(text ?? select);
    }
    if (S.o.italian && playing() && R.minimum(S)) return tell(text ?? (picked.length===1 ? T.throw : T.onlyDiscard));
    if (S.o.italian && playing() && picked.length===1 && !R.discards(S).includes(picked[0]))
      return tell(text ?? T.wildFirst);
    if (draw && picked.length) {
      const offer = R.pickup(S,picked);
      pile.classList.toggle('lit',!offer.error);
      return tell(offer.error ? reason(offer) : T.offer.replace('{}',offer.points));
    }
    tell(text ?? line);
  }
   
   
  function reach(list, all) {
    const css = getComputedStyle(list), px = (name) => parseFloat(css[name]) || 0, cards = all.map((e) => [...e.querySelectorAll('.card')]);
    const width = list.clientWidth - px('paddingLeft') - px('paddingRight'), between = px('rowGap');
     
    const hangs = all.some((e) => { const n = e.querySelector('small'); return n && getComputedStyle(n).position === 'absolute'; });
    const room = list.clientHeight - px('paddingTop') - (hangs ? px('paddingBottom') : 3);
    const real = parseFloat(getComputedStyle(cards[0][0]).width), usual = Math.ceil(real), ratio = cards[0][0].offsetHeight / real, long = cards.map(steps);  
    const down = (c) => c[c.length - 1].offsetTop - c[0].offsetTop, step = Math.max(...cards.map((c, i) => long[i] ? down(c) / long[i] : 0));
     
    const own = all.map((e, i) => { const c = cards[i], last = c[c.length - 1], name = e.querySelector('small'); return { end: last.offsetHeight / usual, broad: last.offsetWidth / usual, name: e.offsetHeight - down(c) - last.offsetHeight, text: name && !/^\d*$/.test(name.textContent.trim()) ? name.scrollWidth : 0 }; });
    const wide = (i, w) => Math.max(own[i].broad * w, own[i].text), least = (i, w) => own[i].name + own[i].end * w;
     
    const high = (w, gap) => {
      const rows = [0]; let x = -gap;
      all.forEach((e, i) => { x += gap + wide(i, w); if (x > width) { rows.push(0); x = wide(i, w); } rows.push(Math.max(rows.pop(), least(i, w) + long[i] * step)); });
      let left = room - between * (rows.length - 1), n = rows.length;
      for (const need of rows.sort((a, b) => a - b)) { if (need > left / n + .5) break; left -= need; n--; }
      return n ? left / n : 1e4;
    };
    let w = usual, gap = px('columnGap');
    const fits = (lip) => { const most = high(w, gap); return all.every((e, i) => least(i, w) + long[i] * Math.min(step, lip) <= most); };
    if (!fits(15)) {
      gap = Math.min(gap, 6);
      find: for (const [lip, small] of [[15, 40], [10, 28]]) for (w = usual; w >= small; w--) if (fits(lip)) break find;
      list.style.columnGap = gap + 'px';
    }
    const size = () => {
      if (w < usual) for (const [name, v] of [['--cw', w], ['--ch', w * ratio], ['--lip', step]]) list.style.setProperty(name, v + 'px');
      all.forEach((e, i) => { e.style.minWidth = wide(i, w) + 'px'; });
    };
    size();
     
    let planned = 1, x = -gap;
    all.forEach((e, i) => { x += gap + wide(i, w); if (x > width) { planned++; x = wide(i, w); } });
    const way = css.direction === 'rtl' ? -1 : 1, rows = () => 1 + all.filter((e, i) => i && (e.offsetLeft - all[i - 1].offsetLeft) * way < 0).length;
    while (w > 28 && rows() > planned) { w--; size(); }
    const most = high(w, gap);
    all.forEach((e, i) => {
      const lip = Math.max(9.5, (most - least(i, w)) / Math.max(1, long[i]));
      if (long[i] && lip < step) { e.style.setProperty('--lip', lip + 'px'); e.style.setProperty('--digit', Math.min(18, Math.max(11, lip + 1)) + 'px'); }
    });
  }
   
  function apart(area) {
    const middle = $('seats').getBoundingClientRect(), range = document.createRange();
    for (const { firstElementChild: title } of area.children) {
      title.style.paddingLeft = title.style.paddingRight = '';
      range.selectNodeContents(title);
      const text = range.getBoundingClientRect(), after = text.left + text.right > middle.left + middle.right;
      if (!text.width || text.bottom <= middle.top || text.top >= middle.bottom) continue;
      const over = 14 + (after ? middle.right - text.left : text.right - middle.left);
      if (over > 0) title.style[after ? 'paddingLeft' : 'paddingRight'] = 2 * over + 'px';
    }
  }
   
   
  function twoRows(list,all) {
    const set = (name,px) => list.style.setProperty(name,px + 'px');
    for (let w = 40; w >= 31; w--) { set('--cw',w); if (list.scrollWidth <= list.clientWidth) { list.classList.toggle('narrow',w < 38); return false; } }  
    list.classList.add('two','narrow');
    let lines, w = 38;
    const rows = () => { lines = [[]]; all.forEach((e,i) => { if (i && Math.abs(e.offsetLeft - all[i - 1].offsetLeft) && (e.offsetLeft < all[i - 1].offsetLeft) !== (getComputedStyle(list).direction === 'rtl')) lines.push([]); lines.at(-1).push(e); }); return lines.length; };
    const close = () => { for (w = 38, set('--cw',w); w > 24 && rows() > 2;) set('--cw',--w); };
    close();
    const reds = [...list.previousElementSibling.querySelectorAll('.threes .card')];
    if (reds.length > 2) { list.parentElement.style.setProperty('--threes',1); reds.forEach((e) => e.classList.remove('beside')); close(); }  
    rows();
    const css = getComputedStyle(list), room = list.clientHeight - parseFloat(css.paddingTop) - Math.max(19,parseFloat(css.paddingBottom)) - (lines.length - 1) * parseFloat(css.rowGap);  
     
    const long = (e,low,lip) => e.matches('.complete') ? low + e.lastElementChild.offsetHeight - 7 : low + lip * steps([...e.querySelectorAll('.card')]);
    const takes = (low,lip,most = 999) => lines.reduce((sum,row) => sum + Math.min(most,Math.max(...row.map((e) => long(e,low,lip)))),0);
    let low = 26, lip = 9;
    find: for (const [faces,least] of [[[w * 1.4,w * 1.2,34],12],[[34,30,26],9]]) for (const face of faces) for (let step = 18; step >= least; step -= .5)
      if (takes(face,step) <= room) { low = face; lip = step; break find; }
    set('--ch',low); set('--lip',lip); set('--digit',Math.min(w / 2.1,Math.max(11,lip + 1)));
    list.classList.toggle('cut',low < w * 1.2);
     
    let most = 90; while (most > 40 && takes(low,lip,most) > room) most -= .5;
    for (const e of all) if (!e.matches('.complete')) {
      let over = long(e,low,lip) - most;
      for (const c of [...e.querySelectorAll('.card')].slice(1,-1).reverse()) if (over > 0) { c.classList.add('packed'); c.style.setProperty('--lip','3px'); over -= lip * (c.matches('.joker') ? 1.6 : 1) - 3; }
    }
    return true;
  }
   
  function snug() {
    const area = $('melds'), sides = [...area.children].map((e) => e.lastElementChild), flat = onSide(), italian = grown() && S.o.italian;
     
    const need = () => {
      const takes = (e,w,rows,name) => w * Math.max(4 - rows + 1,Math.ceil(e.children.length / rows)) + name * Math.ceil(e.querySelectorAll('.complete').length / rows) + (e.previousElementSibling.querySelector('.threes') ? 44 : 0);
      const one = sides.map((e) => takes(e,35,1,16));
       
      return one[0] + one[1] > area.clientWidth - 24 ? sides.map((e,i) => Math.min(one[i],takes(e,35,2,16))) : sides.map((e) => takes(e,27,1,12) + 26);
    };
    const sizes = sides.map((e) => e.children.length), broad = !flat && innerWidth > 760 && !italian;
     
    const crowded = broad && Math.max(...sizes) > 7 && $('piles').getBoundingClientRect().top >= area.getBoundingClientRect().bottom - 8;
    area.style.gridTemplateColumns = crowded || flat && Math.max(...sizes) > 5 ? (flat ? need() : sizes.map((n) => Math.max(4,n))).map((n) => `minmax(0,${n}fr)`).join(' ') : '';
    area.style.columnGap = crowded ? '40px' : '';
     
    area.style.gridTemplateRows = '';
    if (!flat && !broad && !italian) {
      const heads = sides.map((e) => e.parentElement.offsetHeight - e.clientHeight), full = area.clientHeight;
      const wants = sides.map((e,i) => heads[i] + Math.max(44,...[...e.children].map((b) => b.matches('.complete') ? 84 : 58 + 16 * steps([...b.querySelectorAll('.card')]))));
      const long = +(wants[1] > wants[0]), other = 1 - long;
      if (wants[long] > full / 2 && wants[other] < full / 2) { wants[long] = Math.min(wants[long],full - wants[other]); wants[other] = full - wants[long]; area.style.gridTemplateRows = [wants[1],wants[0]].map((n) => `minmax(0,${n}fr)`).join(' '); }
    }
    if (broad) return sides.forEach((list) => {
      const all = [...list.children];
      for (const e of [list, ...all]) e.removeAttribute('style');
      list.classList.remove('narrow','cut');
      if (all.length) reach(list, all);
    });
    for (const list of sides) {
      list.classList.remove('narrow','two');
      for (const c of list.querySelectorAll('.card.packed')) { c.classList.remove('packed'); c.style.removeProperty('--lip'); }
      const all = [...list.children]; for (const e of [list,...all]) e.removeAttribute('style');
      const full = all.filter((e) => e.matches('.complete'));
      if (italian) list.style.setProperty('--columns',Math.max(1,all.length));
      if (italian || !all.length || !flat && innerWidth > 760) continue;
      const css = getComputedStyle(list), set = (name,px) => list.style.setProperty(name,px + 'px');
      const room = list.clientHeight - parseFloat(css.paddingTop) - parseFloat(css.paddingBottom) - 4;
      let digit = 99;
      if (flat && list.scrollWidth > list.clientWidth && twoRows(list,all)) continue;
      if (list.scrollWidth > list.clientWidth) {
        list.classList.add('narrow');
        let w = 38;
        const close = () => { for (w = 38, set('--cw',w); w > (foot ? 22 : 26) && list.scrollWidth > list.clientWidth;) set('--cw',--w); };
        close();
         
         
        const reds = [...list.previousElementSibling.querySelectorAll('.threes .card')];
        if (reds.length > 2 && list.scrollWidth > list.clientWidth) { list.parentElement.style.setProperty('--threes',1); reds.forEach((e) => e.classList.remove('beside')); close(); }
        const over = list.scrollWidth - list.clientWidth;
        const free = all.slice(0,-1).filter((e) => !e.matches('.complete')).length;  
        if (over > 0 && free && !foot) set('--tuck',-(over + 3) / free);
        digit = w / 2.3;
      }
      const cards = all.map((e) => [...e.querySelectorAll('.card')]).reduce((a,b) => steps(b) > steps(a) ? b : a), n = steps(cards);
      const high = cards[0].offsetHeight, lip = n ? cards[1].offsetTop - cards[0].offsetTop : 0;
      const words = Math.max(0,...full.map((e) => e.lastElementChild.offsetHeight + 11));
      const low = Math.max(26,Math.min(high,room - words,Math.max(34,room - n * lip),n ? room - n * 9.5 : high)), close = n ? Math.max(9.5,Math.min(lip,(room - low) / n)) : lip;
      if (low < high) set('--ch',low);
      list.classList.toggle('cut',low < cards[0].offsetWidth * 1.2);
      if (close < lip) { set('--lip',close); digit = Math.min(digit,Math.max(11,close + 1)); }
      if (digit < 99) set('--digit',digit);
    }
  }
  function columns() {
    const area = $('melds');
    if (!area.children.length) area.innerHTML = [0, 1].map(() => '<section><strong></strong><div></div></section>').join('');
     
    const sizes = [0,1].map(t => S.table.filter(m => m.team === t).length);
    area.style.gridTemplateColumns = low && Math.max(...sizes) > 9 ? sizes.map(n => Math.max(6,n) + 'fr').join(' ') :
      shared && onSide() ? [0,1].map(t => `minmax(0,${Math.max(150,S.table.reduce((n,m) => n + (m.team !== t ? 0 : bonusOf(m) ? 39 : 29),tranca && S.red[t].length ? 47 : 8))}fr)`).join(' ') : '';
    board.style.height = tall + more + 'px';
    if (shared && !canastra && !tiles) area.style.gridTemplateRows = '';  
    teams().forEach((title, t) => {
      const section = area.children[t], list = section.lastElementChild, threes = tranca ? S.red[t] : [];
      section.firstElementChild.textContent = title;
      if (brazil || tiles) {
        const games = S.table.filter((m) => m.team === t);
        section.dataset.empty = !games.length && !threes.length;
        if (games.length || threes.length) {
          const negative = tiles && S.o.penalty && !games.some(m => R.spec.bonus(m));
          const points = brazil && R.onTable ? R.onTable(S, t).reduce((n, v) => n + v) : tiles && S.result ? S.result.rows[t][0] + S.result.rows[t][1] :
            games.reduce((n,m)=>n+(negative ? -m.points : m.points)+R.spec.bonus(m),0);
          section.firstElementChild.textContent += (tiles && innerWidth <= 760 ? ' ' : ' · ') + (tranca ? `${points}`.replace('-','\u2212') : points) + (tiles ? '\u00a0' + T.tablePoints : ' ' + T.onTable);
        }
      }
       
      const reds = threes.length ? R.onTable(S, t)[1] : 0, sign = (reds > 0 ? '+' : '\u2212') + Math.abs(reds);
      list.innerHTML = (threes.length ? `<span class="threes" role="img" aria-label="${threes.map(label).join(', ')}: ${sign}">${threes.map((c) => card(c)).join('')}<small>${sign}</small></span>` : '') + S.table.map((m, i) => {
        if (m.team !== t) return '';
        const bonus = bonusOf(m), n = m.cards.length, long = tiles ? n - 1 : steps(m.cards);
        const fits = playing() && picked.length && R.additions(S, picked, i).length;
        const text = m.cards.map((c) => label(c) + (c === m.j && m.as >= 0 ? ' (' + (m.set ? tiles ? m.rank + 1 : rank[m.rank] : name(m.as)) + ')' : '')).join(', ');
        const height = (low && brazil ? long * 20 + (bonus && bonus !== 150 ? 39 : 62) + 12 :
          upright() ? long * 15 + 47 : long * 17 + 60) + (bonus && !tiles ? 19 : 0);  
        const split = !phone.matches && !Soli.sideways() && brazil && n >= 7 && list.clientHeight < height;
        const stack = m.cards.map((c, k) => {
          const across = k === n - 1 ? bonus && bonus !== 150 : k === n - 2 && bonus >= 150;
          return (split && k === Math.ceil(n / 2) ? '</span><span>' : '') + card(c, c === m.j ? m.as : -1, across ? 'across' : '', c === m.j);
        }).join('');
        return `<button data-i="${i}" aria-label="${text}" class="${fits ? 'lit' : ''}${split ? ' split' : ''}${bonus && !tiles ? ' foot' : ''}${!tiles && m.cards.some((c) => !wild(c) && (rk(c) === 10 || rk(c) === 11)) ? ' tailed' : ''}">${split ? '<span>' + stack + '</span>' : stack}${bonus ? '<small>' + (m.rank === 1 && T.twos || T[bonus]) + '</small>' : ''}</button>`;
      }).join('');
      if (tiles) {
        for (const group of list.children) {
          const n = group.querySelectorAll('.ficha').length;
          group.style.setProperty('--size', Math.min(37, Math.max(21, (list.clientWidth-16)/n-2)) + 'px');
        }
        list.classList.toggle('compact',list.children.length > (innerWidth <= 760 ? 2 : 4));
        return;
      }
      list.classList.remove('tight','narrow');
      if (shared) list.removeAttribute('style');
      if (many || !phone.matches || !expanded && S.table.length > 4) {
        if (list.scrollWidth > list.clientWidth || list.scrollHeight > list.clientHeight ||
            (grown() && upright() && list.childElementCount > 5)) list.classList.add('tight');
      }
    });
     
     
    if (canastra) { renderScore(); share(area); }
    if (low && shared) apart(area);
    if (shared && !canastra && !tiles) give(area);
    if (shared && !tiles && (phone.matches || Soli.sideways())) {
      for (const section of area.children) narrow(section.lastElementChild);
    } else if (shared && !tiles && !onSide()) for (const { lastElementChild: list } of area.children) {
      if (list.scrollWidth > list.clientWidth + 1 || list.scrollHeight > list.clientHeight + 1) reach(list, [...list.children]);
    }
    if (tiles) {
       
       
      const lists = [...area.children].map(section => section.lastElementChild);
      area.style.gridTemplateRows = '';
      if (innerWidth <= 760) {
        const wants = () => lists.map(list => {
          const groups = [...list.children];
          if (!groups.length) return 56;
          const boxes = groups.map(group => group.getBoundingClientRect());
          return Math.ceil(Math.max(...boxes.map(r => r.bottom)) - Math.min(...boxes.map(r => r.top))) + 14;
        });
        let [ours, theirs] = wants();
        if (phone.matches && !opened && lists.some(list => list.children.length) && ours + theirs > area.clientHeight) { open(); [ours, theirs] = wants(); }
         
        if (phone.matches) for (const size of [32,30,28,26,24,22,20,19]) {
          area.style.setProperty('--most',size + 'px'); [ours, theirs] = wants();
          if (ours + theirs <= area.clientHeight) break;
        }
        const free = Math.max(0,area.clientHeight - ours - theirs);
        area.style.gridTemplateRows = `minmax(0,${theirs+free/2}fr) minmax(0,${ours+free/2}fr)`;
        const extra = phone.matches ? 0 : Math.min(ours + theirs - area.clientHeight, innerHeight - tall - 54);
        if (extra > 0) {
          board.style.height = tall + extra + 'px';
          Phone.grown();
        }
        return;
      }
      const overflow = Math.max(...lists.map(list => list.scrollHeight - list.clientHeight));
      const extra = Math.min(overflow, innerHeight - tall - 54);
      if (extra > 0) {
        board.style.height = tall + extra + 'px';
        Phone.grown();
      }
      return;
    }
    if (phone.matches) {
      squeeze();
      lend(area);
      for (const section of area.children) ends(section.lastElementChild);
       
      if (mine() && area.firstElementChild) {
        const run = area.querySelector('button.lit') || area.firstElementChild;
        area.scrollTop += run.getBoundingClientRect().top - area.getBoundingClientRect().top - 6;
      }
      return;
    }
    if (shared && Soli.sideways()) { squeeze(); for (const section of area.children) ends(section.lastElementChild); return; }
    const short = Math.max(...[...area.children].map(x => x.lastElementChild.scrollHeight - x.lastElementChild.clientHeight));
     
    if (!low && innerWidth > 760 && innerHeight >= 600 && short > 0) board.style.height = tall + short + 'px';
    if (upright()) {
      const free = Soli.height() - row.getBoundingClientRect().bottom + board.getBoundingClientRect().top - 8;
      if (short > 0 && free > 0) { board.style.height = tall + Math.min(short * 2.1, free) + 'px'; Phone.grown(); }
      squeeze();
      for (const section of area.children) ends(section.lastElementChild);
    }
  }
   
   
  function share(area) {
    area.style.gridTemplateRows = '';
    if (!phone.matches) return;
    const need = [1, 0].map((t) => Math.max(76, ...S.table.map((m) => m.team === t ? steps(m.cards) * 14 + 60 : 0))), sum = need[0] + need[1];
     
    const full = area.clientHeight, half = full / 2, least = [1, 0].map((t) => Math.max(60, ...S.table.map((m) => m.team === t ? 54 + 12 * (Math.min(5, m.cards.length - 1) + steps(m.cards) - m.cards.length + 1) + 3 * Math.max(0, m.cards.length - 6) : 0)));
    const floor = least[0] + least[1], more = Math.max(0, full - floor) / (sum - floor);
    if (Math.max(...need) > half) area.style.gridTemplateRows = sum > full ? need.map((n, i) => `minmax(0,${Math.round(least[i] + more * (n - least[i]))}fr)`).join(' ') :
      need.map((n) => n > half ? n + 'px' : 'minmax(0,1fr)').join(' ');
  }
   
   
  function give(area) {
    area.style.gridTemplateRows = '';
    if (!phone.matches) return;
    const full = area.clientHeight, sides = [...area.children].map((section) => {
      const list = section.lastElementChild, css = getComputedStyle(list), games = [...list.children].map((e) => e.offsetHeight), head = section.offsetHeight - list.clientHeight;
      return { list, head, empty: !games.length, need: head + (games.length ? parseFloat(css.paddingTop) + parseFloat(css.paddingBottom) + Math.max(...games) : 64) };
    });
    const [ours, theirs] = sides, long = ours.need > theirs.need ? ours : theirs, short = long === ours ? theirs : ours;
    if (long.need <= full / 2 || short.need > full / 2) return;
    if (short.empty && long.need + short.need > full) { short.need = Math.max(short.head + 30, full - long.need); short.list.style.minHeight = 0; }
    long.need = Math.min(long.need, full - short.need); short.need = full - long.need;
    area.style.gridTemplateRows = [theirs.need, ours.need].map((h) => `minmax(0,${h}fr)`).join(' ');
  }
   
   
  function narrow(list) {
    const css = getComputedStyle(list), size = (name) => parseFloat(css.getPropertyValue(name)), set = (name, px) => list.style.setProperty(name, px + 'px');
    const all = [...list.children], reds = all.filter((e) => e.matches('.threes')).length;
    const lip = size('--lip'), before = size('--digit');
    let digit = before;
    if (list.scrollWidth > list.clientWidth) {
      const labels = reds + all.filter((e) => e.querySelector('.across')).length;
       
      const air = all.length > 9 ? 1 : 3, w = Math.max(20, Math.min(38, (list.clientWidth - 8 - air * all.length - 36 * labels) / Math.max(1, all.length - labels)));
      list.classList.add('narrow'); set('--cw', w); digit = Math.min(digit, w / 2.4);
       
      const over = list.scrollWidth - list.clientWidth;
      if (over > 0) set('--tuck', -(over + 3) / (all.length - 1));
    }
    if (!many && !Soli.sideways()) { if (digit < before) set('--digit', digit); return; }  
    const room = list.clientHeight - parseFloat(css.paddingTop) - parseFloat(css.paddingBottom);
    const fits = all.slice(reds).map((e) => {
      const cards = [...e.querySelectorAll('.card')], n = cards.length, end = cards[n - 1].offsetHeight + parseFloat(getComputedStyle(e).paddingBottom) + (e.matches('.foot') ? e.lastElementChild.offsetHeight + 3 : 0), long = steps(cards);
      if (canastra && n > 6 && (room - end) / long >= 12) return lip;  
      const kept = cards.slice(3, -3).filter((c) => c.matches('.joker,.pin')).length;  
      return n > 6 ? (room - end - 2 * (n - 6 - kept)) / (5 + kept + long - n + 1) : (room - end) / Math.max(1, long);
    });
    const close = Math.max(canastra ? 11 : 12, Math.min(lip, ...fits));
    if (close < lip) { set('--lip', close); digit = Math.min(digit, close + 1); }
    if (digit < before) set('--digit', digit);
  }
   
   
   
  function squeeze() {
    for (const { lastElementChild: list } of $('melds').children) {
      if (list.scrollHeight <= list.clientHeight + 1) continue;
      const games = [...list.children], css = getComputedStyle(list), lip = parseFloat(css.getPropertyValue('--lip'));
      const rows = games.filter((b, i) => !i || b.offsetTop >= games[i-1].offsetTop + games[i-1].offsetHeight - 1).length;
      const room = Math.floor((list.clientHeight - parseFloat(css.paddingTop) - parseFloat(css.paddingBottom) - (rows - 1) * parseFloat(css.rowGap)) / rows);
      for (const b of games) {
        const cards = [...b.querySelectorAll('.card')], over = b.offsetHeight - room, long = steps(cards), even = lip - over / long;
        if (over <= 0) continue;
         
        const last = cards.at(-1), spare = last.matches('.across') ? 0 : Math.max(0, last.offsetHeight - 28), whole = even >= 12;  
        let middle; for (let k = 3; k; k--) {
          middle = cards.slice(k, -k).filter((c) => !c.matches('.joker,.pin'));
          if (over - spare - middle.length * (lip - 2) <= (lip - 9.5) * (long - middle.length)) break;
        }
        const rest = whole ? over : over - middle.length * (lip - 2);
        if (rest > 0) {
          const each = Math.max(9.5, lip - rest / (whole ? long : long - middle.length));
          b.style.setProperty('--digit', Math.min(parseFloat(css.getPropertyValue('--digit')), Math.max(11, each + 1)) + 'px');
          for (const c of cards) c.style.setProperty('--lip', each + 'px');
        }
        if (!whole) for (const c of middle) { c.classList.add('packed'); c.style.setProperty('--lip', Math.max(2, Math.min(3, lip - over / middle.length)) + 'px'); }
      }
    }
  }
   
   
  function lend(area) {
    if (area.children.length !== 2) return;
    const sides = [...area.children].map((section) => {
      const list = section.lastElementChild, end = list.getBoundingClientRect().bottom - parseFloat(getComputedStyle(list).paddingBottom);
      const over = Math.max(-list.clientHeight, ...[...list.children].map((e) => e.getBoundingClientRect().bottom - end));
      return { height: section.offsetHeight, lacks: Math.max(0, Math.ceil(over - .5)), free: Math.max(0, Math.floor(-over)) };
    });
    if (!sides.some((side) => side.lacks)) return;
    sides.forEach((side, i) => { const other = sides[1 - i], give = Math.min(side.free, other.lacks); side.height -= give; other.height += give; other.lacks -= give; });
    area.style.gridTemplateRows = [sides[1], sides[0]].map((side) => `minmax(0,${side.height}fr)`).join(' ');
  }
   
   
  function ends(list) {
    const all = [...list.children], top = all[0]?.offsetTop;
    for (const e of [list, ...all]) e.style.removeProperty('--ch');  
    if (all.some((e) => e.offsetTop > top + e.offsetHeight / 2)) return;  
    const css = getComputedStyle(list), room = list.clientHeight - parseFloat(css.paddingTop) - parseFloat(css.paddingBottom);
    const fit = (box, columns) => {
      const card = columns.map((e) => e.querySelector('.card:not(.across)')).find(Boolean); if (!card) return;
      const w = card.offsetWidth, h = card.offsetHeight, high = Math.min(w * 1.4, h + room - Math.max(...columns.map((e) => e.offsetHeight)));
      const whole = Math.max(h, high) >= w * 1.2;
      if (whole ? high > h : high < h - 1) box.style.setProperty('--ch', Math.max(26, high) + 'px');
      box.classList.toggle('cut', !whole);
    };
    const reds = all.find((e) => e.matches('.threes')), games = all.filter((e) => e !== reds);
    if (reds) fit(reds, [reds]);
    if (games.length) fit(list, games);
  }
  function rack(h) {
    if (drag) return;
    const w = board.clientWidth, gap = w < 600 ? 2 : 4;
    const finishedPhone = S.result && onPhone();
    const cols = Math.max(1, Math.floor((w - 22) / (finishedPhone ? 30 : w < 600 ? 37 : 46)));
    const rows = Math.max(1, Math.ceil(h.length / cols));
    const per = Math.max(1, Math.ceil(h.length / rows));
    const cw = Math.min(finishedPhone ? 36 : Soli.sideways() ? 37 : rows > 1 ? 36 : w >= 760 ? Math.min(86,tall*.145) : 61, (w-22)/per-gap);
    const rise = Math.round(cw*1.36) + 15;
    board.style.setProperty('--hand', (S.result && !h.length ? 0 : Math.min(2, rows)*rise + 9)+'px');
    row.classList.toggle('longRack',rows > 2);
    row.style.cssText = `--cw:${cw}px;--ch:${Math.round(cw*1.36)}px;--rise:${rise}px;--step:${cw}px;`;
    if (S.waiting[0].length) {
      row.innerHTML = '<span class="reserve">' + T.pot + ' · 11</span>';
      return;
    }
    row.innerHTML = h.map((c,i) => {
      const y = Math.floor(i/per), n = Math.min(per,h.length-y*per);
      const x = (w-2-n*(cw+gap)+gap)/2+i%per*(cw+gap);
      return `<button data-id="${c}" aria-label="${label(c)}" aria-pressed="${picked.includes(c)}" class="${drawn.includes(c) ? 'drawn' : ''}" style="left:${x}px;--y:${y}">${card(c)}</button>`;
    }).join('');
  }
   
  const handWidth = () => low || shared && S.result && onSide() ? row.clientWidth : board.clientWidth;
   
  const full = (h) => h.length + (S.result || playing() ? 0 : canasta ? 2 : 1);
  let shown = [];  
  let lines = 0, before = 0;  
  function fan(h, marked) {
    if (tiles) return rack(h);
    const w = handWidth(), mobile = innerWidth <= 760 || (Soli.sideways() && (!canasta || innerHeight < 350));
     
     
    const compact = phone.matches && shared && w >= 52 + 14 + (full(h) - 1) * 27 &&
      (!canasta && !expanded && S.table.length >= 5 || lines === 1 && h.length <= before + 2);
    const over = shared && S.result && onPhone();  
    const rows = over ? 1 : phone.matches && h.length <= 26 ? ((full(h) > 10 && !compact) || splitGin() ? 2 : 1) : Math.min(mobile && !canasta ? 3 : 2, Math.ceil(full(h) / Math.max(1, Math.floor((w - 42) / (mobile ? brazil ? 25 : 27 : 39))))) || 1;
    const count = Math.ceil(h.length / rows), cw = !shared ? parseFloat(board.style.getPropertyValue('--cw')) : over ? 34 : mobile ? rows > 1 && !phone.matches ? 49 : 52 : rows > 1 ? 65 : 74;
    lines = rows; before = h.length;
    const spread = (n) => Math.max(canasta && !phone.matches ? 21 : 0, Math.min(cw + 4, (w - cw - 14) / Math.max(1, n - 1))), step = spread(count);
    Soli.cardPrint(board, cw);
    const rise = gin ? Math.round(cw * pack.ratio) + (swedishGin && knocking ? 38 : 12) : phone.matches ? (rows === 2 ? 58 : 49) : mobile ? 58 : 66;
    row.style.cssText = `--cw:${cw}px;--ch:${Math.round(cw * pack.ratio)}px;--step:${step}px;--rise:${rise}px`;
    board.style.setProperty('--hand', (Math.round(cw * pack.ratio) + (rows - 1) * rise + (over ? 8 : 22)) + 'px');
    if (drag) return;
    if (S.waiting?.[0].length) {
      row.innerHTML = '<span class="card"><i class="back"></i></span>'; return;
    }
    row.innerHTML = h.map((c, i) => {
      const y = Math.floor(i / count), last = Math.min(count, h.length - y * count) - 1;
      const x = Math.max(0,(w - cw - last * step) / 2) + i % count * step, sel = picked.includes(c);
      return `<button data-id="${c}" aria-label="${label(c)}${marked.includes(c) ? ', ' + T.marked : ''}" aria-pressed="${sel}" class="${marked.includes(c) ? 'match' : ''} ${(shared ? drawn.includes(c) : drawn === c) ? 'drawn' : ''} ${i % count === last ? 'tail' : ''}" style="left:${x}px;--y:${y}">${card(c, -1, 'mine' + (sel ? ' sel' : ''))}</button>`;
    }).join('');
    Soli.faces([...row.children].map((b, i) => [b.firstElementChild, parseFloat(b.style.left), Math.floor(i / count) * rise]), cw, Math.round(cw * pack.ratio), spread(Math.ceil(full(h) / rows)));
    if (canasta && rows > 1 && (innerWidth < 390 || board.matches(':lang(bg)'))) for (const c of row.querySelectorAll('.pic')) {
      if (c.style.getPropertyValue('--under')) c.parentElement.classList.add('covered-portrait');
    }
  }
  function openPile() {
    const pile = $('pile'), visible = brazil && R.closed(S) ? S.pile.slice(-1) : S.pile;
    const n = visible.length;
     
    const line = canastra && onSide() && !(S.result && innerWidth <= 760) && S.hand[0].length <= Math.floor((board.clientWidth - 42) / 25);
    if (canastra) board.classList.toggle('openline', line);
    if (low) $('piles').style.width = Math.min(board.clientWidth * .48, (S.pots.length ? 336 : 190) + Math.max(0,n - 1) * 35) + 'px';
    else $('piles').style.width = '';
    const w = $('piles').clientWidth;
    if (tiles) {
      const back = '<span class="tileBack"></span>';
      const pots = $('pots');
      pots.hidden = !S.pots.length;
      pots.innerHTML = back.repeat(S.pots.length) + '<small>' + (S.pots.length === 2 ? T.pots : T.pot) + (onSide() && innerWidth <= 760 ? '' : S.pots.length === 2 ? ' · 11+11' : ' · 11') + '</small>';
      pots.toggleAttribute('data-one', S.pots.length === 1);
      $('stock').innerHTML = (S.stock.length ? back : '') + '<small><span>' + T.deck + ' · </span>' + S.stock.length + '</small>';
      pile.innerHTML = '<span class="pozo">' + visible.map(c => card(c)).join('') + '</span><small>' + T.pile + (n ? ' · ' + n : '') + '</small>';
      pile.setAttribute('aria-label', T.pile + ' ' + visible.map(label).join(', '));
      if (S.result?.last != null) pile.firstChild.lastElementChild.classList.add('closing');
      pile.firstChild.scrollLeft = pile.firstChild.scrollWidth;
      return;
    }
    const backs = '<span class="card"><i class="back"></i></span>';
    $('pots').innerHTML = S.pots.map(() => backs).join('') + (S.pots.length ? '<small>' + (S.pots.length === 2 ? T.pots : T.pot) + (onSide() && innerWidth <= 760 || line && S.pots.length === 2 ? '' : S.pots.length === 2 ? ' · 11+11' : ' · 11') + '</small>' : '');
    $('pots').hidden = !S.pots.length; $('pots').toggleAttribute('data-one', S.pots.length === 1);
    const mobile = innerWidth <= 760 || Soli.sideways();
    const cw = mobile ? 43 : 60;
     
    const free = Math.max(cw, line ? w - 14 : phone.matches ? w - (S.pots.length ? 184 : 112) : w - (S.pots.length ? mobile ? 204 : 276 : mobile ? 96 : 130));
    const per = Math.max(1, Math.floor((free - cw) / (phone.matches ? 20 : 22)) + 1);
     
    const maxRows = phone.matches && S.table.length ? Math.max(1, Math.floor((tall - 280) / 42)) : 3;
    const rows = Soli.sideways() ? 1 : Math.max(1, Math.min(3, maxRows, Math.ceil(n / per))), count = Math.ceil(n / rows);
    const step = low && count === 1 ? cw * .57 : Math.max(canastra ? 14 : 20, Math.min(cw * .57, (free - cw) / Math.max(1, count - 1)));
    const deep = canastra && rows > 2 && innerHeight <= 680 ? 24 : mobile ? 42 : 58;  
    if (canastra) pile.style.setProperty('--row', deep + 'px');
    board.style.setProperty('--extra', (rows - 1) * deep + 'px');
    pile.style.setProperty('--spread', step + 'px');
    pile.style.width = Math.min(free, cw + Math.max(0, count - 1) * step) + 'px';
    const shut = tranca && R.locked(S), named = shut ? T.shut : T.pile;
    pile.classList.toggle('cold', shut);
    pile.innerHTML = '<span class="spread">' + (n ? visible.map((c, i) => (i % count ? '' : '<span>') + card(c) +
      ((i + 1) % count && i < n - 1 ? '' : '</span>')).join('') : '<span class="slot"></span>') +
      '</span><small>' + named + (n ? ' · ' + S.pile.length : '') + '</small>';
    Soli.faces([...pile.querySelectorAll('.card')].map((e, i) => {
      const y = Math.floor(i / count), short = count - Math.min(count, n - y * count);  
      return [e, (i % count + short / 2) * step, y * deep];
    }), cw);
    pile.firstChild.scrollLeft = pile.firstChild.scrollWidth;
    pile.setAttribute('aria-label', named + ' ' + (brazil ? S.pile.length + ' ' : '') + visible.map(label).join(', '));
  }
   
   
  function did(p, what, count) {
    const forms = [].concat(what), you = !p && T.names[0] === T.seatLabels[0];
    return subject(p) + (document.documentElement.lang === 'ja' ? 'が' : ' ') + forms.at(you ? 0 : -1).replace('{}', count);
  }
  function subject(p, mid = false) {
    const words = T.ending, name = T.names[p];
    if (p <= 0 || name !== T.seatLabels[p]) return name;
    if (S.hand.length === 2 && words.opponent)
      return mid && words.opponentMid ? words.opponentMid : words.opponent;
    if (words.seatArticle) {
      const prefix = p === 2 && T.partner && shared && S.hand.length === 4 ? words.partnerArticle : words.seatArticle;
      return (mid ? prefix.toLowerCase() : prefix) + name.toLowerCase();
    }
    return name;
  }
  function closedBy(p) {
    return p ? T.theyClosed.replace('{}',subject(p)) : T.youClosed;
  }
  function stockEnd() {
    if (S.o.italian && S.result.end==='blocked') return T.shortStock;
    return tiles && !S.o.penalty && !S.table.some(m => R.spec.bonus(m)) ? T.blank : T[S.result.end];
  }
  function report(once) {
    const { rows, pts, closer } = S.result, names = teams(), sums = rows[0].length;
    const cell = (tag, v, t) => '<' + tag + (S.totals[t] > S.totals[1 - t] ? ' class="ahead"' : '') + '>' + v + '</' + tag + '>';
    const line = closer < 0 ? stockEnd() : S.result.concealed ? T.concealed.replace('{}',subject(closer)) :
      closedBy(closer);
    return '<p>' + line + '</p><table><thead><tr><th></th>' + names.map((v, t) => cell('th', v, t)).join('') + '</tr></thead><tbody>' +
      T.rows.map((v, i) => once && i === sums || many && i < sums && rows.every((r) => !r[i]) ? '' : '<tr' + (i >= sums ? ' class="sum"' : '') + '><th>' + v + '</th>' +
        rows.map((r, t) => cell('td', [...r, pts[t], S.totals[t]][i], t)).join('') + '</tr>').join('') + '</tbody></table>';
  }
  const required = () => S.swap ? T.reuse : T.use;
  function short(points) {
    if (!romme) return T.short.replace('{}', points);
    const missing = S.o.opening - points;
    return missing === 1 ? T.shortOne : T.short.replace('{}', missing);
  }
  function playPrompt() {
     
    if (canasta && T.two && S.hand[0].length < 9 && R.lacks(S)) return R.lacks(S) === 2 ? T.two : T.keepCard;
    if (S.hand[0].length > 1) return T.play;
    if (canasta && R.check(S,S.hand[0]).sets) return T.play;
    return T.last || (shared && R.discards(S).includes(S.hand[0][0]) ? T.throw : T.one);
  }
   
  const whyNot = (c) => wild(c) && T.cannotJoker || T.cannot;
  function describe() {
    if (local) {
      if (czech && !S.turns && !picked.length) return T.first;
      if (S.swap && !plan.sets) return T.reuse;
      if (czech && $('melds').querySelector('.loan')) return T.loan;
      if (czech && picked.length >= 2 && $('melds').querySelector('.lit')) return T.rebuild;
      if (picked.length === 2) return R.ready(S) ? T.pair : T.one;
      if (plan.sets) return plan.sets.length === 1 ? T.confirm : plan.sets.map((m) => m.points).join(' + ') + ' = ' + plan.points;
      if (plan.error) return T[plan.error];
      if (!picked.length && !R.ready(S)) return czech ? T.first + ' · ' + T.early : T.early;
    }
    if (rami) {
      if (!S.turns && picked.length !== 1) return T.first;
      if (S.swap && !plan.pick) return T.reuse;
      if (S.hand[0].length === 1) return T.last;
      if (plan.pick) {
        const loans = plan.steps.filter((a) => a.rest).map((a) => name(a.loan));
        if (loans.length) return T.loan + ' · ' + loans.join(' ');
        return plan.steps.map((a) => a.points).join(' + ') + (plan.steps.length > 1 ? ' = ' + plan.points : '') + ' ' + T.points.toLowerCase();
      }
      if (plan.error === 'short') return T.short;
      if (plan.error === 'pure') return T.pure;
    }
    if (brazil && !picked.length && R.minimum(S)) return T.short;
    if (tiles && !picked.length && S.hand[0].length === 1 && S.taken[0] && !S.o.direct) return T.closeNow;
    if (tranca && picked.length > 1) {
      if (picked.some(R.spec.lock)) return T.black;
      if (picked.filter((c) => rk(c) === 1).length > 1) return T.oneTwo;
    }
    if (shared && picked.length) {
      if (S.table.some((m, i) => R.additions(S, picked, i).length))
        return tiles && picked.length === 1 && R.discards(S).includes(picked[0]) ? T.either : T.extend;
      if (tiles && picked.length === 1 && picked[0] === S.single) return T.noReturn;
      if (picked.length === 1) return picked[0] === S.single ? T.same : T.throw;
      return picked.length === 2 ? T.pair : plan.error ? T[plan.error] : T.confirm;
    }
    if (S.must >= 0 && !picked.includes(S.must)) return required();
    if (!picked.length) return playPrompt();
    if (picked.length === 1) {
      const c = picked[0], opt = S.table.map((m, i) => R.additions(S, c, i)[0]).find(Boolean);
      if (romme && opt && S.o.strict && !wild(c) && S.table.some((m, i) => m.set && m.cards.length === 3 && m.cards.some(wild) && R.additions(S, c, i).length)) return T.full;
      return opt ? opt.swap != null ? T.swap : T.extend : S.must >= 0 ? required() : R.discards(S).includes(c) ? T.throw : whyNot(c);
    }
    if (plan.error === 'short') return short(plan.points);
    if (romme && plan.sets) return S.open[0] ? T.confirm : T.enough.replace('{}', plan.points);
    return plan.error ? picked.length === 2 ? T.pair : T[plan.error].replace('{}', plan.points) : '';
  }
  function meldMarks() {
    const asked = playing() && S.must < 0 && !S.open[0] && R.spec.before ? picked.length === 1 ? picked[0] : refused : -1;
    const belongs = asked >= 0 && !wild(asked) && !R.discards(S).includes(asked);
    return (m,i) => {
      const rebuild = czech && picked.length >= 2 && R.rebuild(S,picked,i);
      const fits = rebuild || playing() && picked.length === 1 && R.additions(S, picked[0], i).length;
      return fits ? 'lit' : belongs && R.spec.attach(m, asked).some((a) => a.swap == null) ? 'suggest' : '';
    };
  }
  function scalaTable(h) {
    const mark = meldMarks();
    $('melds').innerHTML = S.table.map((m, i) => {
      const as = (c) => romme || local || carioca ? m.as[c] : m.as, loose = carioca ? m.set : (romme || rami || czech) && m.set && m.cards.length === 3;
      const title = m.cards.map((c) => wild(c) ? (romme || rami || local || carioca ? T.joker : T.as) + ' ' + (loose ? rank[rk(as(c))] : label(as(c))) : label(c)).join(', ');
      const loan = (c) => czech && playing() && picked.length >= 2 && R.borrow(S,picked,i,c);
      return `<button data-i="${i}" aria-label="${title}" class="${mark(m,i)}">${carioca ? '<small>' + T.brief[m.owner] + '</small>' : ''}${m.cards.map((c) => card(c, -1, loan(c) ? 'loan' : '')).join('')}</button>`;
    }).join('');
     
    const split = splitGin() || (phone.matches && !gin && full(h) > 10);
    row.classList.toggle('split',split);
    if (split) fan(h, []);
    else if (!drag) $('hand').innerHTML = handButtons(h,picked);
    const area = $('melds');
    if (!split) {
      board.style.removeProperty('--hand');
      row.style.removeProperty('--cw'); row.style.removeProperty('--ch');
      Soli.cardPrint(board);
    }
    area.classList.remove('dense','denser');
    if (area.scrollHeight > area.clientHeight) area.classList.add('dense');
    if (low && area.scrollHeight > area.clientHeight) area.classList.add('denser');
    if (split) return;
    const cw = parseFloat(board.style.getPropertyValue('--cw'));
    const spread = (n) => Math.min(cw + 5, (handWidth() - cw - 10) / Math.max(1, n - 1)), step = spread(h.length);
    row.style.setProperty('--step', step + 'px');
    if (!gin) Soli.faces([...row.querySelectorAll('.card')].map((e, i) => [e, i * step, 0]), cw, cw * pack.ratio, spread(full(h)));
  }
   
   
  const swedishGin = gin && Soli.edition === 'sv';
  let knocking = false;
  if (gin) {
    $('actions').insertAdjacentHTML('afterbegin', '<b id="dead"></b>');
    $('end').classList.add('ginEnd');
  }
  function ginTable(h, first, text) {
    const { count, melds, dead, scores } = S.result ? ginHands()[0] : R.split(h, [], playing());
    const groups = [...melds, dead].filter((g) => g.length);
    const shown = groups.flat();
    scalaTable(shown);
    const limit = R.limit(S), dbl = R.double(S);
    const backs = '<span class="card"><i class="back"></i></span>';
    if (S.result) $('seats').firstElementChild.textContent = T.tags[1] + ' · ' + T.dead + ' ' + S.result.hands[1].count;
    else $('melds').innerHTML = backs.repeat(S.hand[1].length);
    if (swedishGin) {
      if (!S.result) for (const prop of ['display','flex-wrap','gap','overflow']) $('melds').style.removeProperty(prop);
      $('melds').classList.toggle('shade', !S.result && S.turn === 0);
      const own = $('scoreline').firstElementChild;
      own.dataset.seat = '0';
      if (!S.result && S.turn === 0) {
        own.classList.add('on');
        own.style.color = '#ffd257';
      }
    }
    if (S.o.knock !== 10) $('seats').insertAdjacentHTML('beforeend', '<span class="tag">' +
      (limit ? name(S.first) + (dbl ? ' ×2' : '') + ' · ' + T.limit + ' ' + limit : T.only) + '</span>');
    $('dead').textContent = T.dead + ' ' + count;
    const best = Math.min(...scores.map((v,i) => h[i] === S.single ? Infinity : v));
    const action = $('lay');
    action.hidden = !first && (!playing() || (count && best > limit));
    action.textContent = first ? T.pass : knocking ? T.cancel : !count ? T.big : !best ? T.gin : T.knock.replace('{}',best);
    board.classList.toggle('knocking',knocking);
    const cw = parseFloat(board.style.getPropertyValue('--cw'));
    const spread = (n) => Math.min(cw + 5, (handWidth() - cw - 12 - (groups.length - 1) * 9) / Math.max(1,n - 1)), step = spread(shown.length);
    if (!splitGin()) row.style.setProperty('--step',step + 'px');
    if (!drag) for (const b of row.children) {
      const c = Number(b.dataset.id), g = groups.find((a) => a.includes(c)), v = scores[h.indexOf(c)];
      b.classList.toggle('meld',g !== dead);
      b.classList.toggle('edge',g.at(-1) === c);
      b.classList.toggle('legal',c !== S.single && v <= limit);
      if (knocking) b.dataset.leave = v;
      if (playing() && c !== S.single) b.setAttribute('aria-label',label(c) + ', ' + T.dead + ' ' + v);
    }
    if (!drag && !splitGin()) {
      let x = 0;  
      Soli.faces([...row.children].map((b) => { const at = x; x += step + (b.classList.contains('edge') ? 9 : 0); return [b.firstElementChild, at, 0]; }), cw, cw * pack.ratio, spread(full(h)));
    }
    const selected = picked[0];
    const line = first ? T.first.replace('{}',name(S.first)) : !mine() ? T.wait : S.phase === 'forced' ? T.drawStock :
      !playing() ? T.drawBoth : knocking ? T.choose : selected == null ? T.play : T.throw;
    tell(mine() ? line : text || line);
  }
   
  function ginHands() {
    const {hands, closer} = S.result;
    const added = hands.flatMap(h => h.laid);
    return hands.map((h,seat) => seat !== closer ? h : {...h,
      melds:h.melds.map((group,i) => [...group, ...added.filter(m => m.onto === i).flatMap(m => m.group)].sort((a,b) => a-b))
    });
  }
  function ginReport(once) {
    const { hands, closer: p, winner, bonus, under, gin, big, pts, line, game } = S.result;
    const laid = hands.flatMap(h => h.laid.flatMap(m => m.group));
    const tiles = (g, meld, seat) => '<span class="' + (meld ? 'group'+(seat===p?' playedNow':'') : '') + '">' + g.map((c) =>
      pip(c).replace('class="mini','class="mini' + (laid.includes(c) ? ' laid' : ''))).join('') + '</span>';
    const before = swedishGin && laid.length ? R.split(S.hand[1-p]) : null;
    const spread = ginHands().map(({ count, melds, dead }, seat) => '<section data-seat="' + seat + '"><b>' + T.names[seat] + ' · ' + T.dead + ' ' +
      (before && seat !== p ? before.count + ' → ' : '') + count + '</b><div>' +
      (before && seat !== p ? tiles(before.dead,false) + ' → ' + (dead.length ? tiles(dead,false) : '0') + '</div><div>' : '') +
      melds.map(g => tiles(g,true,seat)).join('') +
      (dead.length && !(before && seat !== p) ? tiles(dead,false) : '') + '</div></section>').join('');
    let sentence = T.blocked;
    if (p >= 0) {
      const n = pts[winner], how = gin ? big ? T.wentBig : T.wentGin : T.knocked;
      sentence = did(p, how, hands[p].count) + (document.documentElement.lang === 'ja' ? '。' : '. ') + T.has[1-p].replace('{name}',subject(1-p)).replace('{}', hands[1-p].count) +
        (under ? T.undercutScore : T.scored[winner].replace('{name}',subject(winner,true))).replace('{}', n) + (n === 1 ? T.point : T.pointsEnd);
    }
    const row = (title, scores, cls = '') => '<tr class="' + cls + '"><th>' + title + '</th>' + scores.map((v) => '<td>' + v + '</td>').join('') + '</tr>';
    const extra = bonus ? row(big ? T.big : under ? T.under : T.gin, S.active.map((i) => i === winner ? '+' + bonus : '')) : '';
    return '<p>' + sentence + '</p>' + spread + (laid.length ? '<small>' + T.laid + '</small>' : '') +
      '<table><thead>' + row('',T.names) + '</thead><tbody>' + extra + (once && !(swedishGin && R.double(S)) ? '' : row(T.thisHand + (R.double(S) ? ' ×2' : ''),pts)) +
      (game.some(Boolean) ? row(T.gameBonus,game) + row(T.box,line) : '') + row(T.total,S.totals,'sum') + '</tbody></table>';
  }
  function contract(text,draw) {
    const n = S.need.reduce((a,b) => a+b), ready = S.open[0] || plan.sets;
    let left = ready ? n : picked.length;
    $('contract').innerHTML = '<div>' + T.round + ' ' + S.round + '/' + S.o.rounds + ' · <strong>' + T.contracts[S.round-1] + '</strong></div>' +
      '<div aria-hidden="true">' + S.need.map((size) => '<span>' + Array.from({length:size},() => '<i' + (left-- > 0 ? ' class="full"' : '') + '></i>').join('') + '</span>').join('') + '</div>';
    $('lay').textContent = T.open;
    $('scoreline').innerHTML = S.totals.map((v,p) => '<span>' + T.tags[p] + ' <b>' + v + '</b></span>').join('') + wildKey();
    tell(text ?? (draw ? R.canTake(S) ? T.drawBoth : T.drawStock : !playing() ? '' : picked.length === 1 ? describe() :
      S.hand[0].length === 1 ? T.one :
      S.just ? T.just : S.open[0] ? picked.length ? T.one : T.after : !picked.length ? T.play :
      ready ? T.confirm : picked.length < n ? picked.length + ' / ' + n + ' ' + T.cards : T[plan.error]));
  }
  function cariocaReport() {
    const { closer } = S.result;
    const row = (title,vals,cls = '') => '<tr class="' + cls + '"><th>' + title + '</th>' +
      vals.map((v) => '<td>' + v + '</td>').join('') + '</tr>';
    const line = closer < 0 ? T.blocked : closer ? T.theyClosed.replace('{}',T.names[closer]) : T.youClosed;
    return '<p>' + line + '</p><table><thead><tr><th>' + T.round + '</th>' +
      S.active.map((p) => '<th>' + T.tags[p] + '</th>').join('') + '</tr></thead><tbody>' +
      S.history.map((r,i) => row(T.contracts[i],r.pts,i === S.round-1 ? 'won' : '')).join('') +
      row(T.total,S.totals,'sum') + '</tbody></table>';
  }
   
  const wildKey = () => S.result || canasta || gin || !$('melds').querySelector('.pin') ? '' : '<span class="wild-key">2 = ' + T.wildTwo + '</span>';
  const scoreText = n => basic ? Math.round(n*10)/10 : n;
  function renderScore() {
    $('scoreline').innerHTML = (brazil ? '<span class="what">' + T.matchScore + '</span>' : '') + S.totals.map((v, i) => '<span>' + (shared ? teams()[i] : T.tags[i]) + ' <b>' + scoreText(v) + '</b></span>').join('') +
      '<span>' + (foot ? T.round+' '+S.round+'/4 · '+(S.feet[0].length?T.hand:T.foot) : romme ? T.round + ' <b>' + S.round + '/' + S.o.rounds + '</b>' : S.o.target ? T.target + ' <b>' + S.o.target + '</b>' : T.single || '') + '</span>' + Soli.record(T,wins) + wildKey();
  }
   
  const leftIn = (p) => S.hand[p].concat(foot ? S.feet[p] : !brazil && !tiles && S.waiting?.[p] || []).sort((a, b) => order(a) - order(b));
  const leftValue = (p) => shared || basic ? (S.o.italian && !S.table.some(m=>m.team===p%2)?2:1)*leftIn(p).reduce((v,c) => v + (brazil ? R.worth(S,c) : R.spec.value(c)),0) : S.result.pts[p];
   
   
   
   
  const size = () => low && !Soli.sideways() ? 40 : 30;  
  function spread() {
    const seats = $('seats'), css = getComputedStyle(seats), free = seats.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight) - 4, gap = Math.max(18, parseFloat(css.columnGap) || 0);
    const wide = Math.min((onSide() ? $('melds').clientWidth : board.clientWidth) - 16, free > 100 ? free : 1e4), beside = low || Soli.sideways() || S.hand.length === 2;
    const each = S.active.filter(Boolean).map((p, i) => ({ n: leftIn(p).length, tag: seats.children[i]?.querySelector('.tag')?.offsetWidth ?? 80 }));
    const takes = (step) => each.reduce((sum, { n, tag }) => sum + (beside ? tag + (n ? size() + 8 + (n - 1) * step : 0) : Math.max(tag, n ? size() + (n - 1) * step : 0)), gap * (each.length - 1));
    let step = size() * .66; while (step >= 12 && takes(step) > wide) step -= .5;
    seats.classList.toggle('inline', beside || step < 12); seats.classList.toggle('own', step < 12);
    return { step, own: step < 12 };
  }
  function held(p, turning = !board.classList.contains('finished'), fit) {
    if (gin) return '';
    const crowd = S.active.length - 1, felt = board.clientWidth;
    if (tiles) {
       
      const own = leftIn(p), W = felt - 16, cols = Math.ceil(own.length / 2), wide = felt < 600 ? 9 : 11;
      if (!S.result) return `<span class="held rack" aria-hidden="true" style="--cw:${Math.max(4, Math.min(wide, (W / crowd - (felt < 600 ? 70 : 170)) / Math.max(1, cols) - 1)).toFixed(1)}px;--cols:${cols}">${'<i></i>'.repeat(own.length)}</span>`;
      return own.length ? `<span class="held open rack" style="--cw:${felt < 600 ? 24 : 34}px">${own.map((c) => card(c)).join('')}</span>` : '';
    }
    if (S.result) {
       
      const rest = leftIn(p), n = rest.length, turned = turning ? ' turn' : '';
      const open = (cards, cw, step) => `<span class="held open${turned}" style="--cw:${cw.toFixed(1)}px;--corner:${step.toFixed(1)}px">` + cards.map((c, i) => card(c).replace('<span ', `<span style="--i:${i}" `)).join('') + '</span>';
      if (low || shared && onPhone()) {
        const { step, own } = fit ?? spread(); if (!n) return '';
        if (!own) return open(rest, size(), step);
        const small = onSide() ? 26 : 30, wide = (onSide() ? $('melds').clientWidth : felt) - 120 - small, rows = Math.ceil((n - 1) * 12 / wide) || 1, row = Math.ceil(n / rows);
        return Array.from({ length: rows }, (_, r) => open(rest.slice(r * row, (r + 1) * row), small, Math.min(small * .62, wide / Math.max(1, row - 1)))).join('');
      }
      const W = felt - 20, cw = W < 740 ? 36 : Math.min(58, Math.max(38, W * .05));
      const rows = Math.ceil((n - 1) / Math.floor((W - cw) / 18)) || 1, row = Math.ceil(n / rows), step = Math.min(33, cw * .72, W * .055, (W - cw) / Math.max(1, row - 1));
      return Array.from({ length: n && rows }, (_, r) => open(rest.slice(r * row, (r + 1) * row), cw, step)).join('');
    }
    const n = S.hand[p].length, above = board.classList.contains('backs-above');
     
    const seats = G === 'canastra' && onSide() && crowd === 3 ? $('seats').clientWidth : felt;
    const cw = above ? felt < 600 ? 25 : 34 : 17, room = seats / crowd - (seats !== felt ? 128 : above ? 16 : crowd > 1 && felt < 600 ? 104 : 190);
    return `<span class="held" aria-hidden="true" style="--cw:${cw}px;--fan:${Math.max(1.2, Math.min(above ? cw * .36 : 6, (room - cw) / Math.max(1, n - 1))).toFixed(1)}px">${'<span class="card"><i class="back"></i></span>'.repeat(n)}</span>`;
  }
  function render(text) {
    board.classList.toggle('backs-above', !shared && !carioca && !gin && !(Soli.sideways() && innerHeight < 500) && S.table.length <= (innerWidth < 600 ? 6 : 10));
    if (low !== beside() || expanded !== crowded()) {
      layout();
      if (expanded) requestAnimationFrame(Phone.grown);
    }
    line();
    seats.apply(S.hand.length);
    if (far.on) T.names = T.tags = T.brief = T.seatLabels;  
    if (swedishGin) board.querySelectorAll('.suggest').forEach(e => e.classList.remove('suggest'));
    else board.querySelector('.suggest')?.classList.remove('suggest');
    $('hand').inert = !!S.result;
    $('hint').disabled = !mine();
    Computer.free(!far.on && (mine() || !!S.result));
    const h = S.hand[0], draw = mine() && (S.phase === 'draw' || (gin && S.phase === 'forced')), first = mine() && S.phase === 'first', top = S.pile.at(-1);
    const closed = brazil && R.closed(S), take = closed && draw && R.pickup(S);
    const can = (draw || (first && gin)) && (closed ? !!take : R.canTake(S));
    const marked = canasta && can && !picked.length ? cards(R.pickup(S).sets) : take ? take.sets ? cards(take.sets) : take.c : [];
    if (shared && R.spec.first) {
      $('accept').hidden = $('again').hidden = !first;
    }
    board.dataset.turn = mine() ? 'me' : ''; board.dataset.phase = S.phase;
     
    $('seats').classList.toggle('stacked', S.active.length > 3 && !S.result && (innerWidth < 600 && !board.classList.contains('backs-above') || !!lens && innerWidth < 430));
    if (!S.result) $('seats').classList.remove('inline','own');
     
    const two = shared && S.hand.length === 2;
    $('seats').innerHTML = S.active.filter(Boolean).map((p) => {
      const n = S.waiting?.[p].length || S.hand[p].length, name = T.tags[p], below = foot && !S.feet[p].length ? T.foot + ' ' : '';  
       
      if (S.result && !gin) return `<span class="seat">${held(p)}<span class="tag">${name} · ${scoreText(leftValue(p))}</span></span>`;
       
      return `<span class="seat${S.hand.length > 2 && !S.result && S.turn !== p ? ' shade' : ''}"${two ? ` role="img" aria-label="${name} · ${below}${n}"` : ''}>${held(p)}<span class="tag${S.turn === p ? ' on' : ''}${shared && S.hand.length === 4 && p % 2 ? ' them' : ''}" data-seat="${p}">${two ? below + n + (tiles ? ' ' + (n === 1 ? T.cards.replace(/s$/,'') : T.cards) : '') :
        name + '<i> · </i><span>' + below + n + (shared || local || S.hand.length>2 ? '' : ' ' + (n === 1 ? T.card : T.cards)) + '</span>'}</span></span>`;
    }).join('');
    if (tiles) {
      if (mine()) $('seats').insertAdjacentHTML('afterbegin','<span class="tag on">' + T.turn + '</span>');
      if (S.result) $('seats').querySelector('.on')?.classList.remove('on');
    }
    if (lens && !S.result) {
       
      $('seats').append(lens);
      lens.disabled = !mine() || !S.table.length;
      lens.style.visibility = lens.disabled ? 'hidden' : '';
    }
     
    if (S.o.aberto != null && (two || innerWidth > 760)) $('seats').insertAdjacentHTML('afterbegin', '<b>Buraco ' + OPTS.find((o) => o.id === 'aberto').names[S.o.aberto].toLowerCase() + '</b>');
    $('stock').innerHTML = (canastra && !S.stock.length ? '<span class="slot"></span>' : '<span class="card"><i class="back"></i></span>') + '<small><span>' + T.deck + ' · </span>' + S.stock.length + '</small>';
    if (czech) {
      const under = $('bottom'), close = draw && R.bottom(S);
      under.hidden = S.bottom == null; under.disabled = !close; under.classList.toggle('lit',!!close);
      if (!under.hidden) {
        under.innerHTML = card(S.bottom) + '<small>' + (close ? T.close : T.under) + '</small>';
        under.setAttribute('aria-label',(close ? T.close : T.under) + ' ' + label(S.bottom));
      }
    }

    if (shared && !canasta) openPile();
    else $('pile').innerHTML = (top == null ? '<span class="slot"></span>' : card(top)) + '<small>' + T.pile + '</small>';
    $('stock').classList.toggle('lit', draw); $('pile').classList.toggle('lit', can || (playing() && picked.length === 1 && R.discards(S).includes(picked[0])));
    $('stock').disabled = !draw; $('pile').disabled = !mine() || (first && !gin);
    if (!shared) $('pile').setAttribute('aria-label', T.pile + (top == null ? '' : ' ' + label(top)));
    $('hand').classList.toggle('lit', playing());
    if (shared) { shown = h; fan(h, marked); if (!canasta) columns(); }
    else if (!gin) scalaTable(h);
    $('sort').textContent = byRank ? T.bySuit : T.byRank; $('sort').hidden = h.length < 2 || (first && !gin);
    plan = (playing() || opening()) && picked.length >= (canasta ? 1 : rami ? 2 : 3) ? R.check(S, picked) : {};
    $('lay').hidden = shared ? !playing() || picked.length < 3 : !plan.sets;
    if (rami) {
      $('lay').hidden = !plan.pick;
      $('lay').textContent = S.open[0] ? T.lay : T.open;
      $('offer').hidden = !playing() || !!plan.pick || !R.offer(S);
      const points = plan.points ?? 0;
      $('count').textContent = !S.open[0] && playing() && S.turns ? points + ' / ' + S.o.opening : '';
    }
    if (local) {
      const show = !S.open[0] && playing(), clean = plan.pure ?? R.clean(picked);
      const points = plan.points ?? 0;
      $('count').innerHTML = show ? '<span>' + points + ' / ' + S.o.opening + '</span><i> · </i><span>' + (clean ? '✓ ' : '○ ') + T.clean + '</span>' : '';
      void 0,((o$,k$,v$)=>o$[k$] || (o$[k$]=v$()))($('sort'),"hidden",()=>(show && !!plan.sets && !phone.matches));
    }
    if (basic) $('lay').textContent = T.lay;
    else if (shared) { $('lay').textContent = T.lay + (brazil && R.minimum(S) ? ' · ' + picked.reduce((v, c) => v + R.spec.value(c), 0) : ''); void 0,((o$,k$,v$)=>o$[k$] || (o$[k$]=v$()))($('sort'),"hidden",()=>(!$('lay').hidden && innerWidth <= 760)); }
    else if (carioca) { contract(text,draw); if (S.result) finish(); return; }
    else if (plan.sets) $('lay').textContent = (S.open[0] ? T.lay : T.open) + ' · ' + plan.points;
    if (local && plan.sets && !S.open[0]) $('lay').textContent = T.open;
    if (!canastra) renderScore();
    if (S.result) {
      if (canasta) { canastaTable('',false,false); snug(); }
      if (gin) ginTable(h,false,'');
      return finish();
    }
    if (canasta) { canastaTable(text,draw,can); return snug(); }
    if (gin) return ginTable(h, first, text);
    tell(text ?? (first ? T.first.replace('{}', name(S.first)) : draw ? drawPrompt(can) : playing() ? describe() :
      tiles ? S.waiting[0].length ? T.waitPot : T.toMove.replace('{}',subject(S.turn,true)) : far.on && S.turn > 0 ? cfg.room.send[1] : ''));
  }
  function drawPrompt(can) {
    if (can) return T.drawBoth;
    if (tiles && S.pile.length) return S.stall >= 4 ? T.noTake : T.few;
    return tranca && R.locked(S) ? T.locked : S.o.alone && S.hand[0].length === 1 && S.pile.length ? T.alone : T.drawStock;
  }

   
  function ask(options, done, exchange = false) {
    if (options.length === 1) return done(0);
    prompt = document.createElement('dialog'); prompt.className = 'rules declare';
    const ace = romme || local ? options.every((m) => m.cards.length === 13) : shared && options.every((m) => m.as === options[0].as);
    function choice(m, i) {
      if (carioca) return m.cards.map((c) => wild(c) ? smallJoker(c, name(m.as[c])) : name(c)).join(' ');
      if (exchange) return i ? T.append : T.exchange;
      if (ace) return m.lo ? T.high : T.low;
      if (romme || local) return Object.values(m.as).map(name).join(' + ');
      return name(m.as) + (!shared && m.cards.length === 14 ? ' (' + (m.cards.findIndex(wild) + 1) + ')' : '');
    }
    prompt.innerHTML = '<p>' + (exchange ? T.which : ace ? T.ace : T.as) + '</p>' + options.map((m, i) => `<button data-n="${i}">${choice(m, i)}</button>`).join('') + '<button>' + T.cancel + '</button>';
    board.append(prompt); prompt.showModal();
    prompt.oncancel = () => { prompt.remove(); prompt = null; };
    prompt.onclick = (ev) => {
      const b = ev.target.closest('button'); if (!b) return;
      const n = b.dataset.n; prompt.remove(); prompt = null; if (n != null) done(Number(n));
    };
  }
  $('lay').onclick = () => lay(plan);
  function lay(plan) {
    if (carioca) {
      let sets = plan.sets.slice();
      function declare(k) {
        if (k === sets.length) return move({ type: 'lay', sets });
        const m = sets[k];
        if (m.set || !m.cards.some(wild)) return declare(k+1);
         
        const opts = [sets];
        const sameCards = (a,b) => a.cards.length === b.cards.length && a.cards.every(c=>b.cards.includes(c));
        R.check(S,picked,(games) => {
          const g = games[k];
          if (sameCards(m,g) && !opts.some(x=>x[k].lo === g.lo) &&
              sets.slice(0,k).every((x,i)=>x.lo === games[i].lo && sameCards(x,games[i])))
            opts.push(games.slice());
          return false;
        });
        ask(opts.map(x=>x[k]),i => { sets = opts[i]; declare(k+1); });
      }
      return declare(0);
    }
    if (canasta) return move(plan);
    if (gin) {
      if (S.phase === 'first') return move({ type: 'pass' });
      if (!R.split(S.hand[0]).count) return move({ type: 'big' });
      knocking = !knocking; picked = []; return render();
    }
    if (rami && plan.pick) {
      const as = plan.steps.map((a) => a.group.as);
      function choose(k) {
        if (k === as.length) return move({ type: 'lay', pick: plan.pick, as });
        const { group, add } = plan.steps[k];
        if (add || group.set || group.as < 0) return choose(k+1);
        const opts = meld(group.cards).filter((m) => m.points === group.points);
        ask(opts, (i) => { as[k] = opts[i].as; choose(k+1); });
      }
      return choose(0);
    }
    if (shared && plan.sets?.length > 1) return move(plan);
    if (shared) return plan.error ? tell(T[plan.error]) : ask(plan.opts, (k) => move({ type: 'lay', sets: [plan.opts[k]] }));
    const sets = plan.sets?.slice(); if (!sets) return;
    function declare(i) {
      if (i === sets.length) return move({ type: 'lay', sets });
      const opts = sets[i].as < 0 ? [sets[i]] : meld(sets[i].cards);
      if ((local || romme) && !S.open[0]) {
        const rest = sets.reduce((n,m,k) => i === k ? n : n + m.points,0);
        const minimum = romme ? R.minimum(S, picked.length) : S.o.opening;
        const valid = opts.filter((m) => rest+m.points >= minimum);
        return ask(valid,(k) => { sets[i] = valid[k]; declare(i+1); });
      }
      ask(opts, (k) => {
        sets[i] = opts[k];
        const pts = sets.reduce((n, m) => n + m.points, 0);
        if (!S.open[0] && pts < R.spec.opening) return tell(short(pts));
        declare(i + 1);
      });
    }
    declare(0);
  }
   
  let restoreView;
  const lens = T.chooseMeld && document.createElement('button');
  if (lens) {
    lens.id = 'viewCards';
    lens.title = T.viewCards;
    lens.setAttribute('aria-label', T.viewCards);
    lens.setAttribute('aria-pressed', 'false');
    lens.innerHTML = '<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10h6M10 7v6"/></svg><span>' + esc(T.chooseMeld) + ' ×</span>';
    lens.onclick = () => {
      if (restoreView) return cancelView();
       
      const lists = [document.scrollingElement, $('melds'), ...$('melds').querySelectorAll('section > div')];
      const offsets = lists.map(el => [el, el.scrollLeft, el.scrollTop]);
      restoreView = () => {
        for (const [el, left, top] of offsets) el.scrollTo({left, top, behavior:'instant'});
      };
      lens.setAttribute('aria-pressed', 'true');
    };
    document.addEventListener('click', e => {
      if (restoreView && !e.target.closest('#viewCards, #melds button')) cancelView();
    }, true);
    board.addEventListener('keydown', e => {
      if (e.key === 'Escape' && restoreView) {
        cancelView();
        lens.focus({preventScroll:true});
      }
    });
  }
  function cancelView() {
    lens.setAttribute('aria-pressed', 'false');
    restoreView();
    restoreView = null;
  }
  function viewMeld(button) {
    const i = Number(button.dataset.i), m = S.table[i];
    const restore = restoreView;
    restoreView = null;
    lens.setAttribute('aria-pressed', 'false');
    const box = document.createElement('dialog');
    box.className = 'rules meld-view';
    const title = teams()[m.team] + ' · ' + m.cards.length + ' ' + T.cards;
    box.setAttribute('aria-label', title);
     
    const faces = m.cards.map(c => card(c, -1, c === m.j ? 'substitute' : '')).join('');
    let key = '';
    if (m.j >= 0) {
      const actual = wild(m.j) ? T.joker : T.wildTwo + ' ' + name(m.j);
      key = '<p>' + esc(actual + ' → ' + (m.set ? rank[m.rank] : name(m.as))) + '</p>';
    }
    box.innerHTML = '<strong>' + esc(title) + '</strong><div class="duel jumbo" role="img"></div>' + key + '<button autofocus>' + esc(T.done) + '</button>';
    const line = box.querySelector('div');
    line.setAttribute('aria-label', button.getAttribute('aria-label'));
    line.innerHTML = faces;
    box.onclick = e => { if (e.target === box || e.target.closest('button')) box.close(); };
    box.onclose = () => {
      box.remove();
      target(i)?.focus({preventScroll:true});
      restore();
    };
    document.body.append(box);
    box.showModal();
  }
  $('melds').onclick = (ev) => {
    const b = ev.target.closest('button');
    if (b && restoreView) return viewMeld(b);
    if (!b || !playing()) return;
    if (shared) {
      if (!picked.length) return tell(playPrompt());
      if (canasta) {
        const m = S.table[b.dataset.i];
        if (foot && bonusOf(m)) return tell('That book is closed');
        const action = R.check(S,picked,m.rank);
        return m.team ? tell(T.invalid) : action.error ? tell(reason(action)) : move(action);
      }
      const i = Number(b.dataset.i), { error, opts } = R.check(S, picked, i);
      return error ? tell(T[error]) : ask(opts, (option) => move({ type: 'add', i, c: picked, option }));
    }
    if (carioca && S.just) return tell(T.just);
    if (!S.open[0]) return tell(T.closed);
    if (czech && picked.length >= 2) {
      const i = Number(b.dataset.i), el = ev.target.closest('.loan') || b.querySelector('.loan');
      if (el) {
        const c = Number(el.dataset.c);
        return ask(R.borrow(S,picked,i,c).groups, option => move({ type: 'borrow', i, c, pick: picked, option }));
      }
      const sets = R.rebuild(S,picked,i), options = [];
      if (!sets) return tell(T.wrong);
      function choose(k) {
        if (k === sets.length) return move({ type: 'rebuild', i, pick: picked, options });
        ask(meld(sets[k].cards), option => { options.push(option); choose(k+1); });
      }
      return choose(0);
    }
    if (picked.length !== 1) return tell(T.one);
    const i = Number(b.dataset.i), c = picked[0], opts = R.additions(S, c, i);
    if (romme && !opts.length && S.must >= 0) return tell(required());
     
    if (T.noSwap && !opts.length && S.must < 0 && R.frees(S, c, i)) return tell(romme && S.o.strict ? T.noUse : T.noSwap);
    if (carioca && !opts.length) return tell(!S.hand[0].some((x) => x !== c && !wild(x)) ? T.keepCard : T.wrong);
    if (!opts.length) return tell(S.must >= 0 ? local ? required() : T.use : S.hand[0].length <= R.spec.reserve(S) ? S.hand[0].length === 1 ? T.keepCard : T.first : T.wrong);
    ask(opts.map((a) => a.group), (option) => move({ type: 'add', i, c, option }), romme && opts[0].swap != null);
  };
  $('sort').onclick = () => { byRank = !byRank; sort(); save(); render(); };
  $('stock').onclick = () => move({ type: 'draw' });
  Computer.stock('stock');
   
  function refuse(text, c) {
    picked = []; refused = c; save(); render(); refused = -1;
    tell(text);
  }
  function discard(c) {
    if (S.must >= 0) return refuse(required(), c);
    if (tiles && c === S.single) return refuse(T.noReturn, c);
    if (!R.discards(S).includes(c)) return refuse(S.o.italian ? T.wildFirst : canasta ? T.yes : shared ? T.same : whyNot(c), c);
    if (knocking && R.split(S.hand[0].filter((x) => x !== c)).count > R.limit(S)) return refuse(T.high, c);
    move({ type: knocking ? 'knock' : 'discard', c });
  }
   
   
  function takeDiscard(targetIndex) {
    Computer.cancel(timer);
    if (!R.canTake(S)) {
      if (tiles) return tell(drawPrompt(false));
      if (G === 'scala40' && !S.open[0]) return tell(S.o.early ? T.noOpen : T.closed);
      return tell(tranca && R.locked(S) ? T.locked : S.o.alone && S.hand[0].length === 1 ? T.alone : S.pile.length && T.noTake || T.drawStock);
    }
    const take = {type:'take'};
    if (brazil && R.closed(S)) {
      const options = R.pickups(S).map((action,option) => ({
        action:{type:'take',option},
        groups:action.sets || [R.spec.attach(S.table[action.i],action.c)[0].group]
      }));
      return choosePickup(options, ({action}) => move(action));
    }
    if (!R.choices) return move(take);
    const trial = structuredClone(S);
    if (!R.play(trial,take)) return;
    if (trial.must < 0) return move(take);
    const c = trial.must, options = [];
    trial.table.forEach((m,i) => {
      R.additions(trial,c,i).forEach(({group},option) => {
        options.push({action:{type:'add',c,i,option},groups:[group]});
      });
    });
    const direct = options.filter(o=>o.action.i===targetIndex);
    const commit = ({action,groups,used}) => {
      move(take);
       
      if (used && (romme || rami || czech) &&
          groups.some(m=>!m.set && m.cards.some(wild) && meld(m.cards).length>1)) {
        picked=used.slice(); render();
        return lay(rami ? plan : action);
      }
      move(action,false,undefined,true);  
    };
    if (direct.length===1) return commit(direct[0]);
    const plans = R.choices(trial).map(plan=>({
      action:{type:'lay',...plan}, groups:plan.sets || plan.steps.map(a=>a.group),
      used:plan.pick || cards(plan.sets)
    })).sort((a,b)=>a.used.length-b.used.length);
     
    const minimal = [];
    for (const plan of plans) {
       
       
      if (minimal.some(other=>other.used.every(x=>plan.used.includes(x)) &&
        (G!=='scala40' || other.groups.every(g=>plan.groups.some(m=>
          g.as===m.as && g.cards.every(c=>m.cards.includes(c))))))) continue;
      minimal.push(plan);
    }
    options.push(...Rummy.distinct(minimal));
    if (!options.length || options.length>6) return move(take);
    choosePickup(options,commit);
  }
  function choosePickup(options,commit) {
    if (options.length===1) return commit(options[0]);
    const box=document.createElement('dialog');
    box.className='rules declare takeOptions bigPrint';
    box.innerHTML='<p>'+(T.chooseTake || T.use)+'</p>'+options.map(({groups},i)=>
      '<button data-n="'+i+'">'+groups.map(m=>'<span>'+m.cards.map(x=>pip(x)+(G==='scala40' && wild(x) ? '<b>= '+name(m.as)+'</b>' : '')).join('')+'</span>').join('')+'</button>'
    ).join('')+'<button>'+T.cancel+'</button>';
    board.append(box); box.showModal();
    box.onclose=()=>box.remove();
    box.onclick=e=>{
      const button=e.target.closest('button');
      if (!button) return;
      box.close(); box.remove();
      if (button.dataset.n!=null) commit(options[button.dataset.n]);
    };
  }
  let lifting, dragged = false;
  $('pile').onpointerdown = e => {
    if (!e.isPrimary) return;
    dragged=false;
    if (!mine() || playing() || shared || e.button) return;
    lifting={zoom:zoom(),id:e.pointerId,x:e.clientX,y:e.clientY};
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  $('pile').onpointermove = e => {
    if (lifting?.id !== e.pointerId) return;
    const dx=(e.clientX-lifting.x)/lifting.zoom, dy=(e.clientY-lifting.y)/lifting.zoom;
    if (!lifting.moved && Math.hypot(dx,dy)<7) return;
    lifting.moved=true;
    if (!$('pile').classList.contains('lit')) return;
    const face=$('pile').querySelector('.card');
    face.style.translate=dx+'px '+dy+'px'; face.style.zIndex=800;
  };
  $('pile').onpointercancel = e => { if (lifting?.id===e.pointerId) { lifting=null; render(); } };
  $('pile').onpointerup = e => {
    if (lifting?.id !== e.pointerId) return;
    $('pile').onpointermove(e);
    const face=$('pile').querySelector('.card');
    if (face) { face.style.translate=''; face.style.zIndex=''; }
    dragged=!!lifting.moved; lifting=null;
    if (dragged && mine() && !playing())
      takeDiscard(Number(document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-i]')?.dataset.i));
  };
  $('pile').onclick = e => {
    if (dragged && e.detail) { dragged=false; return; }
    if (canasta && !playing()) {
      const offer = R.pickup(S,picked);
      return offer.error ? tell(reason(offer)) : move({ type: 'take', chosen: picked });
    }
    if (!playing()) return takeDiscard();
    if (romme && S.swap) return tell(required());
    if (picked.length !== 1) return tell(T.one);
    discard(picked[0]);
  };
   
  const row = $('hand');
  dragCards(row, (ev, b, c) => {
    const r = $('pile').getBoundingClientRect(), h = S.hand[0];
    if (!h.includes(c)) return render();
    if (playing() && ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom) return discard(c);
     
     
    if (shared || gin || row.classList.contains('split')) {
      const near = [...row.children].map((e) => {
        const r = e.getBoundingClientRect();
        return Math.hypot(ev.clientX - r.x - r.width / 2, ev.clientY - r.y - r.height / 2);
      });
       
      const slot=near.indexOf(Math.min(...near)), dest=gin ? h.indexOf(+row.children[slot].dataset.id) : slot;
      h.splice(h.indexOf(c), 1); h.splice(dest, 0, c); save();
      if (canasta && playing()) return fan(h,[]);
      return render();
    }
    const step = parseFloat(row.style.getPropertyValue('--step')) * zoom(), left = row.firstElementChild.getBoundingClientRect().left;
    h.splice(h.indexOf(c), 1); h.splice(Math.max(0, Math.floor((ev.clientX - left) / step)), 0, c); save(); render();
  });
  row.onclick = (ev) => {
    const b = ev.target.closest('button'); if (!b || !(playing() || opening() || (canasta && mine() && R.canTake(S)))) return;
    const c = Number(b.dataset.id);
    if (gin && c === S.single) return refuse(T.cannot, c);
    if (knocking) return discard(c);
    picked = picked.includes(c) ? picked.filter((x) => x !== c) : gin ? [c] : [...picked, c];
    if (G === 'scala40' && playing()) selectScala(b,c);
    else if (canasta && playing()) selectCanasta(b,c);
    else render();
    save();
    if (!ev.detail) row.querySelector('[data-id="' + c + '"]').focus();
  };
   
   
  function selectScala(b,c) {
    board.querySelectorAll('.suggest').forEach(e => e.classList.remove('suggest'));
    const on = picked.includes(c);
    b.setAttribute('aria-pressed',on);
    b.querySelector('.card').classList.toggle('sel',on);
    $('pile').classList.toggle('lit',picked.length === 1 && R.discards(S).includes(picked[0]));
    const mark = meldMarks();
    S.table.forEach((m,i) => { target(i).className = mark(m,i); });
    plan = picked.length >= 3 ? R.check(S,picked) : {};
    $('lay').hidden = !plan.sets;
    if (plan.sets) $('lay').textContent = (S.open[0] ? T.lay : T.open) + ' · ' + plan.points;
    tell(describe());
  }
   
  function selectCanasta(b,c) {
    if (swedishGin) board.querySelectorAll('.suggest').forEach(e => e.classList.remove('suggest'));
    else board.querySelector('.suggest')?.classList.remove('suggest');
    const on=picked.includes(c);
    b.setAttribute('aria-pressed',on);
    b.querySelector('.card').classList.toggle('sel',on);
    plan=picked.length ? R.check(S,picked) : {};
    $('pile').classList.toggle('lit',picked.length===1 && R.discards(S).includes(picked[0]));
    S.table.forEach((m,i)=>{
      if (!m.team) target(i).classList.toggle('lit',!(foot && bonusOf(m)) && !!picked.length && !R.check(S,picked,m.rank).error);  
    });
    canastaActions();
  }
  $('hint').onclick = ev => {
    if (!mine()) return;
    const a = R.choose(S, 3);
    const line = $('message').textContent;
    picked = a.pick || (a.sets ? cards(a.sets) : a.c == null || knocking ? [] : [].concat(a.c)); render(); tell(line);
    let e;
    if (knocking) e = [...row.querySelectorAll('.legal')].sort((a,b) => a.dataset.leave - b.dataset.leave)[0];
    else if (canasta && a.to != null && S.table.some((m) => !m.team && m.rank === a.to && (!foot || !bonusOf(m))))
      e = target(S.table.findIndex((m) => !m.team && m.rank === a.to && (!foot || !bonusOf(m))));
    else if (a.type === 'bottom') e = $('bottom');
    else if (a.type === 'borrow') e = target(a.i);
    else if (gin) e = $(a.type === 'draw' ? 'stock' : ['take','discard'].includes(a.type) ? 'pile' : 'lay');
    else e = S.phase === 'first' ? $(a.type) : a.type === 'add' ? target(a.i) : $(a.type === 'draw' ? 'stock' : a.type === 'lay' ? 'lay' : 'pile');
    if (swedishGin) {
      const other = knocking || a.type === 'pass' ? $('pile') :
        ['draw','take'].includes(a.type) ? row : null;
      other?.classList.add('suggest');
    }
     
    if (!ev.detail) e.focus({preventScroll:true});
    Soli.hintFocus(e);
    e.classList.add('suggest'); e.scrollIntoView({ block: 'nearest' });
  };

   
  function next(ms = 430) {
    Computer.cancel(timer);
    if (S.result) return;
     
    if (mine() && Computer.drawNext() && !$('stock').disabled) return move({ type: 'draw' });
    if (!gin && !canasta && mine() && S.phase === 'draw') timer = setTimeout(() => tell(drawPrompt(R.canTake(S))), quiet ? 80 : shared ? ms : 720);
    if (!mine() && !far.on) timer = Computer.next(() => tiles ? move(R.choose(S,level)) : EndShow.playTurn(S,R,level,move,Computer.reply), quiet || !S.active.includes(0) ? 80 : ms);
  }
   
  function move(a, staging=false, room, follows=false) {
    if (far.on && !room) return hand(a);
    const from = swedishGin && !quiet && ['discard','knock'].includes(a.type)
      ? (S.turn ? $('melds').lastElementChild : row.querySelector('[data-id="'+a.c+'"]'))?.getBoundingClientRect() : null;
    const ordered = !gin && !S.turn && (a.type === 'draw' || a.type === 'take') &&
      S.hand[0].every((c,i,h) => !i || order(h[i-1]) <= order(c));
    const inHand = foot && S.feet[S.turn].length, pots = S.pots?.length, waiting = S.waiting?.[0].length;
    const p = S.turn, before = S.hand[p].length, opened = S.open[p], threes = tranca ? S.red[R.spec.team(p)].length : 0;
    const pickup = (brazil || canasta) && a.type === 'take' && R.pickup(S,canasta ? a.chosen : undefined,a.option);
    const pile = pickup && S.pile.slice(foot ? -7 : 0);
    const points = rami && a.pick && R.check(S,a.pick).points;
    const previous = new Map(S.table.flatMap((m,i)=>m.cards.map(c=>[c,i])));
    const removed = S.removed?.length, taken = a.type === 'take' ? S.pile.at(-1) : null;
    if (!p && !room && !follows) Computer.keep();
    if (room) S = room;
    else if (!R.play(S, a)) return p || follows || Computer.drop();
    const owners = S.owners;
     
    if (drag && !S.hand[0].includes(Number(drag.b.dataset.id))) drag = null;
    if (['draw','take','bottom'].includes(a.type)) {
      fresh = [];
      if (S.removed) S.completed = [];
    }
     
    S.owners = S.table.map(m => {
      const prior = m.cards.find(c=>previous.has(c));
      for (const c of m.cards) if (!previous.has(c)) fresh.push(c);
      return prior == null ? p : owners?.[previous.get(prior)];
    });
    if (room) S.owners = owners;
    if (S.removed?.length > removed) {
       
      for (let i=removed; i<S.removed.length;) {
        const first=S.removed.slice(i,i+4);
        const size=R.spec.meld(first).some(m=>m.set) ? 4 : 13;
        const done=S.removed.slice(i,i+size);
        (S.completed || (S.completed = [])).push(done);
        (S.retired || (S.retired = [])).push({owner:p,cards:done});
        fresh.push(...done.filter(c=>!previous.has(c)));
        i+=size;
      }
    }
    if (staging) return;
    if (S.result) {
      S.result.last = S.result.closer >= 0 && ['discard','knock','bottom'].includes(a.type) ? S.pile.at(-1) : null;
      drag = null;
    }
    if (!p && !room) Soli.played();
    knocking = false;
    if (shared) {
      if (canasta && a.type === 'ask') { save(); return render(); }
      const refill = brazil && a.type === 'draw' && pots !== S.pots.length;
      const got = foot ? inHand && !S.feet[p].length : !refill && pots !== S.pots?.length, revealed = waiting && S.hand[0].length;
      const action = pickup || a;
      const used = action.sets ? cards(action.sets) : action.type === 'add' ? [].concat(action.c) : [];
      if (!p) {
        picked = [];
        if (a.type === 'discard') drawn = [];
        if (a.type === 'draw' || a.type === 'take') drawn = pickup && S.o.italian ? S.hand[0].slice(before-used.length+1) : pickup ? pile.filter((c) => !used.includes(c)) : S.hand[0].slice(before);
        if (a.type === 'again') drawn = S.hand[0].slice(-1);
      }
      if (ordered) sort();
      if (revealed || (!p && got)) drawn = S.hand[0].slice();
      if (S.result?.left.length === 1 && S.result.left[0] >= 0) wins[S.result.left[0]]++;
      const what = used.length ? used.length > (tiles ? 1 : 5) ? used.length + ' ' + T.cards : used.map(name).join(' ') : a.c == null ? '' : name(a.c);
      const key = ['accept', 'again'].includes(a.type) ? a.type + 'Move' : a.sets ? 'laid' : a.type;
      const reds = tranca ? S.red[R.spec.team(p)].slice(threes) : [], locks = tranca && a.type === 'discard' && R.spec.lock(a.c);
      const line = subject(p) + ' ' + (reds.length ? T.redThree.replace('{}', reds.map(name).join(' ')) : T[locks ? 'locks' : key].replace('{}', what));
      const event = S.noDiscard ? T.noDiscard : got ? subject(p) + ' ' + T.took : line;
      const reserve = tiles && !p && got ? S.waiting[0].length ? T.waitPot : T.continuePlay : T.got;
      save(); render(S.noDiscard && !mine() ? event : foot && got ? p ? event : reserve : canasta && mine() ? undefined : refill ? T.refill : revealed || (!p && got) ? reserve : p || reds.length ? event : undefined);
      if (used.length && board.getBoundingClientRect().bottom > 0) target(canasta ? S.table.findIndex((m) => m.cards.includes(used[0])) : action.i ?? S.table.length - 1).scrollIntoView({ block: 'nearest', inline: 'nearest' });
      if (!tiles && (revealed || (!p && got)) && !quiet) row.animate([{ translate: '0 -45px', opacity: .25 }, {}], { duration: 450 });
       
      const come = tiles && !p && row.scrollHeight > row.clientHeight && row.querySelector('.drawn');
      if (come) row.scrollTop = come.offsetTop - (row.clientHeight - come.offsetHeight) / 2;
      return next(got || revealed ? 1350 : 930);
    }
    let key = gin && a.type === 'pass' ? 'passed' : a.type, what = (a.c ?? taken) != null ? name(a.c ?? taken) : '';
    if (a.type === 'add' || a.type === 'lay') {
      if (rami && a.pick) {
        key = opened ? 'laid' : 'opened'; what = points;
      } else if (a.sets) {
        key = opened ? 'laid' : 'opened'; what = carioca ? '' : a.sets.reduce((n, m) => n + m.points, 0);
      } else {
        if (before === S.hand[p].length) key = 'replace';
      }
    }
    if (!p) {
      picked = [];
      if (a.type === 'discard' || (gin && S.result)) drawn = -1;
      if (a.type === 'draw' || a.type === 'take' || key === 'replace') drawn = S.hand[0].at(-1);  
      if (ordered) sort();
      if ((a.type === 'take' && S.must >= 0) || S.swap) picked = [S.must];
    }
    if (S.result?.left.length === 1 && S.result.left[0] >= 0) wins[S.result.left[0] === 0 ? 0 : 1]++;
    const call = rami && a.type === 'discard' && S.hand[p].length === 1;
    save(); render(call ? T.names[p] + ' · ' + T.called : p ? subject(p) + ' ' + T[key].replace('{}', what) : undefined);
    if (from) {
      const card = $('pile').querySelector('.card'), to = card.getBoundingClientRect();
      card.animate([{translate:(from.left-to.left)+'px '+(from.top-to.top)+'px',scale:String(from.width/to.width)},{}],
        {duration:280,easing:'ease-out'});
    }
    if (!S.result && a.type === 'lay') $('melds').scrollTop = $('melds').scrollHeight;
    if (a.type === 'add' && !S.result) target(a.i)?.scrollIntoView({ block: 'nearest' });
    next(a.type === 'discard' ? 350 : 540);
  }
  function deal(freshMatch) {
    EndShow.reset(); $('hand').inert = false; $('pile').classList.remove('closing','turnLast'); Computer.reset();
    if (day) {
       
      let seed = Soli.dayIndex(day, 1000000) + 1 + (foot && !freshMatch ? 1000000 * S.round : 0);
      Rummy.random(() => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296);
      S = foot ? R.start({},freshMatch ? undefined : S) : R.start({target:0});
      Rummy.random(Math.random);
    } else if (rhythm) {
      rhythm.reset();
      const options=freshMatch ? rules : S.o;
       
      const scale=options.italian ? 1 : 12, menu=options.italian ? {...options,target:OPTS.find(o=>o.id==='target').def} : options;
      const prev=replay ? replay.first<0 ? null : {dealer:replay.first,totals:replay.rest.slice(0,options.players || 2).map(n=>n/scale),
        ...(gin && {result:{winner:replay.round},boxes:replay.rest.slice(2)})} : freshMatch ? null : S;
       
      const points=prev ? prev.totals.map(n=>Math.round(n*scale)).concat(prev.boxes || []) : [];
      S=rhythm.deal(Rummy.random,level,menu,prev?.dealer ?? -1,gin ? prev?.result.winner ?? prev?.dealer ?? 0 : 0,points,()=>R.start(options,prev));
    } else S = freshMatch ? R.start(rules) : R.start(S.o, S);
    Computer.forget();
    knocking = false; drag = lifting = null; picked = []; drawn = shared ? [] : -1; fresh = []; sort(); save(); render(); next();
  }
   
  const pip = c => tiles ? card(c) : (wild(c) ? smallJoker(c) : EndShow.card(rk(c),su(c),esc(label(c)),rank[rk(c)],suit[su(c)]))
    .replace('class="mini','class="mini' + (fresh.includes(c) ? ' fresh' : ''));
  function closingLine(p) {
    const {last, hands, under, winner, big} = S.result, words = T.ending;
    if ((local || rami) && S.o.target && S.active.every(i=>S.totals[i]>=S.o.target)) {
      const left=S.result.left, totals=left.map(i=>T.tags[i]+' ('+S.totals[i]+')').join(', ');
      return (left.length===1 ? T.lowWins : T.playoff).replace('{}',totals);
    }
    if (p < 0 && local && S.turns>=500) return T.turnLimit;
    if (p < 0 && basic) {
      const counts=S.hand.map(h=>h.reduce((v,c)=>v+R.spec.value(c),0)), low=Math.min(...counts);
      const names=T.tags.filter((_,i)=>counts[i]===low);
      return T.blocked+' '+T.low.replace('{}',low).replace('{}',new Intl.ListFormat('en').format(names));
    }
    if (p < 0) return stockEnd() || T.blocked;
    if (swedishGin) {
      const why = big ? words.bigWin : S.result.gin ? words.ginWin :
        hands[0].count === hands[1].count ? words.same : words.lower;
      return did(winner,why) + ' (+' + S.result.pts[winner] + ')';
    }
    let line = p ? words.out.replace('{}',subject(p)) : T.youClosed?.replace(/\.$/,'');
    if (gin) {
      const how = big ? T.wentBig : S.result.gin ? T.wentGin : T.knocked;
      line = under ? did(winner, words.undercut, hands[winner].count).replace('{}',hands[p].count)
        : did(p, how, hands[p].count) + (S.result.gin ? '' : ' · ' + words.deadwood.replace('{}',subject(1-p)).replace('{}',hands[1-p].count));
      if (hands.some(h => h.laid.length)) line += ' · ' + T.laid;
    } else if (words.withMelds && !canasta) {
      const counts = {};
      S.table.forEach((m,i) => {
        if (shared ? m.team !== R.spec.team(p) || m.cards.length < 7 : S.owners?.[i] !== p) return;
        const key = shared ? 'burraco' : !m.set ? 'run' : m.cards.length === 4 ? 'four' : 'set';
        counts[key] = (counts[key] || 0) + 1;
      });
      const parts = Object.entries(counts).map(([k,n]) => words[k][+(n>1)].replace('{}',words.numbers[n] || n));
      if (parts.length) line += words.withMelds + new Intl.ListFormat(Soli.script).format(parts);
    } else if (carioca) line += ' · ' + T.contracts[S.round-1];
    if (shared && words.canastas) {
      const completed = S.table.filter(m=>m.team===R.spec.team(p) && m.cards.length>=7);
      if (completed.length) line += ' · ' + completed.length + ' ' + (words.many && completed.length>=5 ? words.many : words.canastas[+(completed.length>1)]);
    }
    if (last == null && !gin && !shared && fresh.length) line += ' · ' + fresh.map(name).join(' ');
    return line;
  }
  function markFinish(p) {
    const {last,hands,winner} = S.result;
    if (gin) {
      const h = ginHands()[1];
      $('melds').innerHTML = [...h.melds,h.dead].filter(g=>g.length)
        .map(g=>'<button disabled>'+g.map(c=>card(c)).join('')+'</button>').join('');
      if (swedishGin) {
        const area=$('melds');
        area.style.display='flex';
        area.style.flexWrap='wrap';
        area.style.gap='8px';
        area.style.overflow='visible';
        for (const group of area.children) {
          group.style.display='flex';
          group.style.padding='0';
          group.style.flexWrap='wrap';
          for (const face of group.children) face.style.marginLeft='0';
        }
      }
       
      for (const { children } of $('melds').children) {
        const line = [...children], w = line[0].offsetWidth;
        if (line.length < 2 || line[1].offsetLeft - line[0].offsetLeft < w * .75) continue;
        line.forEach((e) => e.classList.add('beside')); Soli.faces(line.map((e) => [e, e.offsetLeft, 0]), w, line[0].offsetHeight);
      }
      const laid = hands.flatMap(h => h.laid.flatMap(m => m.group));
      for (const e of board.querySelectorAll('#melds .card, #hand .card')) {
        const added = laid.includes(Number(e.dataset.c));
        e.classList.toggle('laid',added && !swedishGin);
        if (swedishGin && added) {
          const face = e.querySelector('.face');
          face.style.outline = '3px solid var(--color-brass)';
          face.style.outlineOffset = '-3px';
        }
        e.classList.toggle('closing',p>=0 && S.hand[winner].includes(Number(e.dataset.c)));
      }
    } else if (tiles && p < 0) {
      S.table.forEach((m,i) => target(i)?.classList.toggle('closing',m.cards.length >= 7));
    } else if (p>=0) {
      S.table.forEach((m,i) => {
        const mine = shared ? m.team === R.spec.team(p) : (m.owner ?? S.owners?.[i]) === p;
        target(i)?.classList.toggle('closing',(mine && (!(tiles || S.o.italian) || m.cards.length >= 7)) || m.cards.some(c => fresh.includes(c)));
      });
      for (const group of S.completed || []) {
        $('melds').insertAdjacentHTML('beforeend','<button class="closing" disabled>'+group.map(c=>card(c)).join('')+'</button>');
      }
      const focus = $('melds').querySelector('.fresh') || $('melds').querySelector('.closing');
      if (focus) focus.scrollIntoView({block:'nearest',inline:'nearest'});
    }
    $('pile').classList.toggle('closing',!tiles && last != null);
    if (last!=null && (gin || romme || czech)) $('pile').classList.add('turnLast');
    $('hand').inert = true;
  }
   
   
  function settle(turning) {
    const seats = $('seats').querySelectorAll('.seat');
    for (const e of $('seats').querySelectorAll('.held')) e.remove();
    if (onSide()) fan(shown, []);  
    const spare = spread();  
    S.active.filter(Boolean).forEach((p,i) => seats[i].insertAdjacentHTML('afterbegin',held(p,turning,spare)));
    const area = $('melds'), fit = () => canasta ? snug() : columns(), least = Soli.sideways() ? 150 : 200;
    const low = (e) => e.getBoundingClientRect().bottom;
    fit();
    for (let i = 0; i < 4 && more < 240; i++) {
      const short = Math.max(least - area.clientHeight,...[...area.querySelectorAll('section > div:last-child')].map((list) => Math.max(0,...[...list.children].map((b) => low(b.lastElementChild) + 2 - low(list)))));
      if (short < 1) return;
      more += Math.ceil(short); board.style.height = tall + more + 'px'; fit();
    }
  }
  function finish() {
    const { left, pts, closer } = S.result, over = left.length === 1, win = over && !left[0];
    if (closer < 0) S.result.last = null;
     
    if (!('last' in S.result) && closer >= 0 && !S.result.big && !basic && !carioca && !canasta)
      S.result.last = S.pile.at(-1);
    const end = $('end');
    const lost = shared && S.o.players === 4 ? T.lost : T.winner.replace('{}', subject(left[0],T.winner.indexOf('{}') > 0));
    $('endh').textContent = !over ? T.handEnd : win ? (tiles || foot) && S.o.players === 4 ? T.wonPair : T.won : left[0] < 0 ? T.tie : lost;
     
    const once = over && pts.every((v,p) => v === S.totals[p]);
    if (carioca) {
      $('endb').innerHTML = cariocaReport();
    } else if (gin) {
      $('endb').innerHTML = ginReport(once);
    } else if (shared) {
      $('endb').innerHTML = report(once);
    } else {
      const line = S.result.sec ? T.sec : S.result.handWin ? T.handWin : closer < 0 ? closingLine(closer) :
        over && closer ? T.ending.out.replace('{}',subject(closer)) : closedBy(closer);
      $('endb').innerHTML = '<p>' + line + (S.result.double ? ' · ' + T.double : '') + '</p><table><thead><tr><th></th>' + (once ? '' : '<th>' + T.round + '</th>') + '<th>' + T.total + '</th></tr></thead><tbody>' +
        S.hand.map((h, p) => `<tr class="sum${p === closer ? ' won' : ''}"><th>${T.names[p]}${!basic && S.o.target && !left.includes(p) ? ' · ' + T.out : ''}</th>${once ? '' : `<td>${scoreText(pts[p])}</td>`}<td>${scoreText(S.totals[p])}</td></tr>`).join('') + '</tbody></table>';
    }
    $('endgo').textContent = over ? T.again : T.next;
    $('endgo').hidden = far.on && over;
    $('endgo').onclick = () => { end.hidden = true; board.closest('.desk').inert = false; if (far.on) far.room.go(); else deal(over); };
    const winner = tiles ? pts[0] === pts[1] ? -1 : Number(pts[1] > pts[0]) :
      S.result.winner ?? (shared && closer >= 0 ? R.spec.team(closer) : closer);
    Soli.told?.(S.o.italian ? pts[0]>pts[1] : winner===0);
    const won = over ? win : S.o.italian ? pts[0]>pts[1] : winner === 0;
    if (day && over) Soli.finish(G,day);
     
    const gained = shared ? teams().map((name,t) => name + ' ' + (over && (tiles || S.o.italian) ? S.totals[t] : pts[t])) :
      pts.map((v,p) => v ? T.tags[p] + ' ' + (v > 0 ? '+' : '') + scoreText(v) : '').filter(Boolean);
    const reason = swedishGin ? closingLine(closer) : [closingLine(closer).replace(/\.$/,''),...gained].join(' · ');
    const turning = !board.classList.contains('finished');
    EndShow.present(T.ending,reason,won,false,{cards:!tiles,short:!over});
    if (shared && (onPhone() || low)) settle(turning);
     
    if (low) for (const c of ['','dense','denser']) if (!c) $('melds').classList.remove('dense','denser'); else if (board.offsetHeight > tall + 1) $('melds').classList.add(c);
    EndShow.whole(board);  
    markFinish(closer);
    const plays=[];
    if (!gin) {
      const groups=S.hand.map(()=>[]);
      const nodes=$('melds').querySelectorAll('button.closing:not([data-i])');
      const all=S.table.concat((S.completed || []).map(cards=>({cards,owner:closer})));
       
      const only=S.result.last==null && all.filter(m=>m.cards.some(c=>fresh.includes(c))).length===1;
      const victor=over && left[0]>=0 ? left[0] : winner;
      for (const m of S.retired || []) {
        if ((m.owner===closer || m.owner===victor) && !m.cards.some(c=>fresh.includes(c)))
          groups[m.owner].push({html:m.cards.map(pip).join(''),last:false});
      }
      all.forEach((m,i)=>{
        const targetNode=i<S.table.length ? target(i) : nodes[i-S.table.length];
        const cards=m.cards.filter(c=>fresh.includes(c)), last=cards.length>0;
        const owner=shared ? m.team : m.owner ?? S.owners?.[i];
        const seat=tiles ? owner : shared && closer>=0 && m.team===R.spec.team(closer) ? closer : owner ?? (last ? closer : -1);
        if (tiles || shared || last || seat===closer || seat===victor) {
          const face = tiles ? c => card(c,m.as,'',m.j===c) : pip;
          groups[seat]?.push({html:m.cards.map(face).join(''),last,decided:last && only});
        }
        if (!last || !targetNode) return;
        targetNode.classList.add('playedNow');
        if (only) targetNode.classList.add('decided');
        plays.push({cards,target:targetNode,nodes:[...targetNode.querySelectorAll('.card.fresh')]});
      });
      const hands = S.hand.map((_,p) => leftIn(p)), values = S.hand.map((_,p) => leftValue(p));
      if (S.result.reentered) {
        const names=S.result.reentered.map(i=>T.names[i]+' ('+S.totals[i]+')');
        $('endb').insertAdjacentHTML('beforeend','<p>'+T.reentry+' · '+names.join(', ')+'</p>');
      }
      $('endb').insertAdjacentHTML('beforeend',EndShow.hands(hands,T.names,values.map(scoreText),pip,groups,tiles ? victor : closer>=0 ? closer : victor,shared ? '' : esc(T.ending.left || '')));
      if (shared) {
        $('endb').querySelectorAll('.endHands section').forEach(section => {
          const p = +section.dataset.seat;
          if (!hands[p].length && !groups[p].length) return section.remove();
          const joint = tiles && S.o.players === 4 && groups[p].length;
          section.querySelector('header').textContent = joint ? T.teams[p] : T.names[p];
          const rest = section.querySelector('.leftovers');
          if (!hands[p].length) rest.remove();
          else rest.insertAdjacentHTML('beforebegin','<p>'+(joint ? esc(T.names[p])+' · ' : '')+esc(T.remaining)+' · '+values[p]+'</p>');
        });
      }
    }
     
     
    if (closer>=0 && S.result.last!=null) {
      const own=!shared && $('endb').querySelector('section[data-seat="'+closer+'"]'), words=esc(T.ending.last).replace('{}',pip(S.result.last));
      if (own) own.insertAdjacentHTML('beforeend','<p class="lastCard">'+words+'</p>');
      else $('endb').querySelector('p').insertAdjacentHTML('afterend','<p class="lastCard">'+words+'</p>');
    }
    rhythm?.finish(S);
    if (!tiles && !won && closer>0) {
      if (gin) {
        for (const target of $('melds').children) {
          const nodes=[...target.querySelectorAll('.card:not(.laid)')];
          plays.push({target,nodes,cards:nodes.map(n=>+n.dataset.c)});
        }
      }
      if (S.result.last!=null) plays.push({cards:[S.result.last],target:$('pile').querySelector('[data-c="'+S.result.last+'"]') || $('pile')});
      const seat=$('seats').querySelectorAll('.tag')[S.active.filter(Boolean).indexOf(closer)];
      EndShow.closingRow(seat || $('seats'),plays);
    }
  }
  $('new').onclick = () => { if (S.result?.left.length === 1 || (!S.turns && S.phase === 'draw' && !S.table.length && !S.totals.some(Boolean))) deal(true); else Soli.confirmNew(T, () => deal(true)); };
   
  const again = () => { if (S) { layout(); render(); } };
  settings(again);
  addEventListener('resize', again);
  if (canasta) document.fonts?.ready.then(() => { if (S?.table?.length) snug(); });  
  layout();
  if ($('printSheet')) $('printSheet').onclick = () => window.print();
  if ((tiles || foot) && $('day')) {
    const regular = read(KEY)?.S;
    const toggle = () => { location.search = day ? '' : '?daily'; };
    $('day').onclick = () => { location.search = day === Soli.dealDate() ? '' : '?daily'; };
    $('day').setAttribute('aria-pressed',String(!!day));
    if (tiles) $('burako-print').onclick = () => window.print();
    if (day) {
      $('new').onclick = toggle;
      $('new').textContent = foot ? 'Regular game' : T.normal;
      Soli.challenge(T,null,()=>({resume:regular && (foot ? regular.result?.left.length !== 1 && (regular.turns || regular.phase!=='draw' || regular.round>1) : !regular.result && regular.turns) ? toggle : null}))(day);
    }
  }
   
  Computer.undo(() => ({ S, wins, byRank, fresh, drawn, lines }), (was) => {
    Computer.cancel(timer); EndShow.reset(); $('end').hidden = true; board.closest('.desk').inert = false;
    $('hand').inert = false; $('pile').classList.remove('closing','turnLast');
    knocking = false; drag = lifting = null; ({ S, wins, byRank, fresh, drawn, lines } = was); before = S.hand[0].length;
    picked = playing() && S.must >= 0 && (local || !S.swap) ? [S.must] : [];
    rhythm?.restore(Rummy.random,S);
    save(); render(); next();
  });
  function resumeSolo() {
    const saved = !replay && (read(saveKey) ?? (KEY==='solicards-canasta-it' ? read('solicards-canasta') : null));
    if (replay) wins = Object.freeze(read(saveKey)?.wins?.slice() || [0,0]);  
    const state = day && saved?.day !== day ? null : saved?.S;
    if (state?.o && Array.isArray(state.hand) && state.hand.length >= 2 && state.hand.every(Array.isArray) &&
        [state.active,state.open,state.stock,state.pile,state.table,state.totals,saved.wins].every(Array.isArray)) {
      ({ S, wins, byRank, fresh, drawn } = saved);
      Soli.round?.(S.turns || (Array.isArray(drawn) ? drawn.length : drawn>=0));
      if (canasta && T.beforeDraw) S.o.italian ?? (S.o.italian = 0);  
      rhythm?.restore(Rummy.random,S);
       
      if (G==='scala40' && S.result?.closer===-1 && !S.hand[S.turn].length) R.close(S);
       
      if (S.result && (local || rami) && S.o.target) S.result.left=Rummy.survivors(S);
      if ((playing() || opening() || (canasta && mine() && R.canTake(S))) && Array.isArray(saved.picked)) picked = saved.picked.filter(c => S.hand[0].includes(c));
      else if (playing() && S.must >= 0 && (local || !S.swap)) picked = [S.must];
      render(); next();
      if (tiles && !S.result && S.turns && innerWidth <= 760)
        addEventListener('pageshow',() => requestAnimationFrame(() => Soli.show(true)),{once:true});
    } else deal(true);
  }
   
  let hands, todo = [];
   
  function aside() {
    Computer.cancel(timer); EndShow.reset(); Computer.reset(); Computer.forget();
    $('end').hidden = true; $('endgo').hidden = false; board.closest('.desk').inert = false;
    $('hand').inert = false; $('pile').classList.remove('closing','turnLast');
    prompt?.remove(); prompt = null; todo = [];
    knocking = false; drag = lifting = null; picked = []; drawn = shared ? [] : -1; fresh = [];
  }
   
  function hand(a) {
    if (todo.length && todo.at(-1).type !== 'take') return;
    todo.push(a);
    if (todo.length === 1) offer();
  }
  function offer() {
    Computer.cancel(timer);
    if (!Friends.play(todo[0])) far.free();
  }
  Object.assign(far,{
    tell,
    pause() { aside(); },
    resume() { aside(); far.on = false; wins = [0,0]; resumeSolo(); },
    rules() {
      const now = {...rules,...(rules.players && {players:2})};
      return Object.fromEntries(OPTS.map(o => [o.id,(o.values || [false,true]).includes(now[o.id]) ? now[o.id] : o.def]));
    },
    wait() {
      aside(); far.on = true;
      hands || (hands = FarHand.rummy(R));
      S = hands.empty(far.rules()); wins = [0,0];
      layout(); render();
    },
    set(v) {
      aside(); far.on = true;
      hands || (hands = FarHand.rummy(R));
      S = hands.fill(v); wins = v.wins.slice();
      if (playing() || opening()) picked = Friends.draft();
      if (playing() && S.must >= 0 && !picked.length) picked = [S.must];
      sort(); layout(); render(); next();
    },
    async step(v) {
      const {p,...a} = v.move;
      Computer.cancel(timer);
      move(a,false,hands.after(S,v));
      wins = v.wins.slice();
      if (!p) {
        todo.shift();
        if (todo.length) { if (playing()) offer(); else todo = []; }
      }
       
      if (p && !S.result) await new Promise(ok => setTimeout(ok,quiet ? 80 : 540));
    },
    free() {
      if (!todo.length) return;
      todo = []; render();
    }
  });
  if (cfg.room) roomDoor(cfg.room,far,resumeSolo); else resumeSolo();
})();
