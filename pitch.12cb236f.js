 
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
 
const Pitch = (() => {
  const suit = c => Math.floor(c / 13), rank = c => c % 13 || 13;
  const value = c => ({9:10, 10:1, 11:2, 12:3, 13:4}[rank(c)] || 0);
  const next = p => (p + 1) % 4;
  const seats = [0, 1, 2, 3];
  function shuffle(random = Math.random) {
    const cards = Array.from({length:52}, (_, i) => i);
    for (let i = 51; i; i--) {
      const j = Math.floor(random() * (i + 1));
      [cards[i], cards[j]] = [cards[j], cards[i]];
    }
    return cards;
  }
  function start(dealer = 3, o = {}, deck = shuffle(), totals = [0, 0]) {
    const hand = seats.map(() => []);
    for (let i = 0, p = next(dealer); i < 24; i += 3, p = next(p))
      hand[p].push(...deck.slice(i, i + 3));
    for (const h of hand) h.sort((a,b) => suit(a) - suit(b) || rank(b) - rank(a));
    return {hand, dealer, o, totals, turn:next(dealer), phase:'bid', bids:seats.map(() => null),
      pitcher:-1, bid:0, trump:-1, trick:[], history:[]};
  }
  function bids(s) {
    const dealer = s.turn === s.dealer;
    if (dealer && !s.bid) return [2];
    return [0, ...[2, 3, 4].filter(b => b > s.bid || (b === s.bid && dealer && !s.o.raise))];
  }
  function best(trick, trump) {
    const led = suit(trick[0][1]);
    const power = c => (suit(c) === trump ? 26 : suit(c) === led ? 13 : 0) + rank(c);
    return trick.reduce((a,b) => power(a[1]) > power(b[1]) ? a : b);
  }
  function score(history, trump, holder) {
    const count = [0, 0], trumps = [];
    for (const {trick, winner} of history) for (const [by, c] of trick) {
      count[winner % 2] += value(c);
      if (suit(c) === trump) trumps.push({by, c, winner});
    }
    trumps.sort((a,b) => rank(b.c) - rank(a.c));
    const high = trumps[0], low = trumps.at(-1), jack = trumps.find(t => rank(t.c) === 10);
    const awards = {
      high:high.by % 2, low:(holder ? low.by : low.winner) % 2, jack:jack ? jack.winner % 2 : -1,
      game:count[0] === count[1] ? -1 : Number(count[1] > count[0])
    };
    const made = [0, 1].map(side => Object.values(awards).filter(x => x === side).length);
    return {awards, made, count, high:high.c, low:low.c, jack:jack?.c ?? -1};
  }
  function settle(s) {
    const r = score(s.history, s.trump, s.o.holder), side = s.pitcher % 2;
    r.delta = r.made.slice();
    r.set = r.made[side] < s.bid;
    if (r.set) r.delta[side] = -s.bid;
    r.totals = s.totals.map((v,i) => v + r.delta[i]);
    r.out = !r.set && r.totals[side] >= 21 ? side : -1;
    return r;
  }
   
  function view({turn, hand, phase, dealer, bids, pitcher, bid, trump, trick, history, o, totals}) {
    return {turn, cards:hand[turn], phase, dealer, bids, pitcher, bid, trump, trick, history, o, totals};
  }
  function legal(v) {
    if (v.phase === 'bid') return bids(v);
    if (v.phase !== 'play') return [];
    if (!v.trick.length) return v.cards;
    const led = suit(v.trick[0][1]);
    return v.cards.some(c => suit(c) === led) ? v.cards.filter(c => [led, v.trump].includes(suit(c))) : v.cards;
  }
  function play(s, move) {
    if (!legal(view(s)).includes(move)) throw Error('Illegal Pitch move');
    const p = s.turn;
    s.turn = next(p);
    if (s.phase === 'bid') {
      s.bids[p] = move;
      if (move) { s.pitcher = p; s.bid = move; }
      if (p === s.dealer) { s.phase = 'play'; s.turn = s.pitcher; }
      return;
    }
    s.hand[p].splice(s.hand[p].indexOf(move), 1);
    if (s.trump < 0) s.trump = suit(move);
    s.trick.push([p, move]);
    if (s.trick.length < 4) return;
    s.turn = best(s.trick, s.trump)[0];
    s.history.push({trick:s.trick, winner:s.turn});
    s.trick = [];
    if (s.history.length === 6) {
      s.phase = 'end';
      s.result = settle(s);
    }
  }

   
  function absent(n) {
    let chance = 1;
    for (let i = 0; i < n; i++) chance *= (28-i) / (46-i);
    return chance;
  }
  function prospect(v, level) {
    return seats.map(t => {
      const cards = v.cards.filter(c => suit(c) === t).sort((a,b) => rank(b) - rank(a));
      const ranks = cards.map(rank), top = ranks[0], n = cards.length;
      const honors = ranks.filter(r => r >= 11).length;
      if (level === 1) return {cards, strength:honors + Number(top === 13), bid:Math.min(4, honors + Number(top === 13))};
      const low = absent(ranks.at(-1) - 1), high = absent(13 - top);
      const control = Math.min(1, .32 * honors + .13 * n);
      const keepLow = v.o.holder ? low : (1-low) * (.25 + .65 * high) * Math.min(1, n/3) + low * control * Math.min(1, (n-1)/2);
      const jack = ranks.includes(10) ? .35 + .6 * control : (level === 3 ? 18/46 : .68) * (.25 + .6 * control);
      const aces = v.cards.filter(c => suit(c) !== t && rank(c) === 13).length;
      const game = Math.min(.95, .15 + control * .4 + aces * .18 + .16 * v.cards.filter(c => rank(c) === 9).length);
      const strength = high + keepLow + jack + game;
      const bid = strength >= 3.55 && ranks.includes(10) ? 4 : strength >= 2.64 ? 3 : strength >= 1.94 ? 2 : 0;
      return {cards, strength, bid};
    }).filter(x => x.cards.length).sort((a,b) => b.bid - a.bid || b.strength - a.strength)[0];
  }
   
  function voids(v) {
    const out = seats.map(() => new Set());
    for (const {trick} of v.history) {
      const led = suit(trick[0][1]);
      for (const [p,c] of trick) if (suit(c) !== led && suit(c) !== v.trump) out[p].add(led);
    }
    return out;
  }
  function choose(v, level, random = Math.random) {
    const moves = legal(v);
    if (moves.length === 1) return moves[0];
    if (v.phase === 'bid') {
      const b = prospect(v, level).bid;
      if (level > 1 && v.pitcher === (v.turn+2)%4) return 0;
      return moves.includes(b) ? b : 0;
    }
    if (v.trump < 0) return prospect(v, level).cards[0];
    const {turn, trump, trick, history} = v;
    const side = turn % 2, partner = (turn + 2) % 4;
    const winning = trick.length && best(trick, trump)[0] === partner;
    const takes = c => best([...trick, [turn,c]], trump)[0] === turn;
    if (level === 1) {
      const options = moves.filter(takes);
      return (options.length ? options : moves).reduce((a,b) => (rank(a) > rank(b)) === !trick.length ? a : b);
    }
    const seen = [...history.flatMap(h => h.trick), ...trick].map(x => x[1]);
    const missing = Array.from({length:52}, (_,i) => i).filter(c => !seen.includes(c) && !v.cards.includes(c));
    const out = voids(v), opponents = seats.filter(p => p%2 !== side && !trick.some(x => x[0] === p));
    const lowest = Math.min(...seen.concat(v.cards).filter(c => suit(c) === trump).map(rank));
    const worth = c => value(c) + (suit(c) === trump ? (rank(c) === 10 ? 16 : 0) + (!v.o.holder && rank(c) === lowest ? 12 : 0) : 0);
    const pot = trick.reduce((n,[,c]) => n + worth(c), 0);
    function merit(c) {
      const t = suit(c), r = rank(c), cost = r * .24 + (t === trump ? 2 : 0);
      if (!trick.length) {
        const danger = level === 3 && t !== trump && opponents.some(p => out[p].has(t) && !out[p].has(trump));
        const boss = !missing.some(x => suit(x) === t && rank(x) > r);
        return (danger ? -10 : 0) + (boss ? 10 : 0) + r - (r === 9 && !boss ? 10 : 0)
          + (t === trump && v.pitcher % 2 === side ? 3 : 0);
      }
      const safe = winning || takes(c);
      if (!safe) return -cost - 2 * worth(c);
      const [by, high] = best([...trick,[turn,c]], trump);
      const risk = level === 3 && opponents.some(p => !out[p].has(trump) &&
        (suit(high) !== trump ? out[p].has(suit(high)) : missing.some(x => suit(x) === trump && rank(x) > rank(high))));
      if (risk && by === partner && worth(c) > 0) return -worth(c) - cost;
      return 6 + pot + (risk ? -.6 : 1.6) * worth(c) - cost + (by === partner ? 2 : 0);
    }
    const rated = moves.map(c => [c, merit(c) + random() * .001]);
    return rated.sort((a,b) => b[1] - a[1])[0][0];
  }
  return {suit, rank, value, shuffle, start, view, legal, best, play, score, settle, voids, choose};
})();
if (typeof module === 'object') module.exports = Pitch;
(() => {
  const $ = id => document.getElementById(id);
  const cfg = JSON.parse($('cfg').textContent), T = cfg.t, R = Pitch, pack = deckView(cfg);
  const board = $('board'), rules = $('rulesBox'), level = $('opt'), style = $('sty');
  const key = 'solicards-pitch';
  const read = k => { try { return JSON.parse(Soli.store.getItem(k)); } catch { return null; } };
  const write = (k,v) => { try { Soli.store.setItem(k,JSON.stringify(v)); } catch {} };
  const esc = x => String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
  const names = CardReview.seats(cfg,4,render,true).names, teams = [T.us,T.them];
  const label = c => pack.label(c%13,R.suit(c));
  const short = c => ['A',2,3,4,5,6,7,8,9,10,'J','Q','K'][c%13] + pack.symbols[R.suit(c)];
  const mini = c => CardReview.mini(c%13,R.suit(c),esc(label(c)),short(c).slice(0,-1),pack.symbols[R.suit(c)]);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let s = read(key), timer, collecting = false;
  const mine = () => !collecting && s.phase !== 'end' && s.turn === 0;
  const each = (cls, root = board) => [...root.querySelectorAll(cls)];
  const div = (cls,text = '') => '<div class="pt-' + cls + '">' + text + '</div>';
  const won = p => s.history.filter(h => h.winner === p).length;
  const signed = n => n > 0 ? '+'+n : String(n);
  function fresh(o, another = false) {
    EndShow.reset();
    Computer.reset();
    Computer.forget();
    collecting = false;
    s = another ? R.start((s.dealer+1)%4,o,undefined,s.result.totals) : R.start(3,o);
    advance();
  }
  function wait(fn, ms) {
    clearTimeout(timer);
    const step = () => {
      if (document.hidden || document.querySelector('dialog[open]') || document.body.hidePopover && document.querySelector('.previousTrick:popover-open')) timer = setTimeout(step,250);
      else fn();
    };
    timer = setTimeout(step,Computer.delay(ms));
  }
  function move(n) {
    if (mine()) Soli.played();
    const last = s.phase === 'play' && s.trick.length === 3;
    const origin = board.querySelector(s.turn ? '.pt-seat[data-seat="'+s.turn+'"] .back:last-child' : '.mine[data-c="'+n+'"]');
    const from = s.phase === 'play' && origin?.getBoundingClientRect();
    R.play(s,n);
    collecting = last;
    advance();
    if (from && !motion.matches) {
      const card = board.querySelector('.pt-play[data-c="'+n+'"]'), to = card.getBoundingClientRect();
      card.animate([{transform:'translate('+(from.x-to.x)+'px,'+(from.y-to.y)+'px) scale('+from.width/to.width+')'},
        {transform:'none'}],{duration:Computer.delay(260),easing:'ease-out'});
    }
  }
  function sweep() {
    const winner = s.history.at(-1).winner;
    const to = board.querySelector('.pt-seat[data-seat="'+winner+'"] .pt-pile').getBoundingClientRect();
    if (!motion.matches) for (const card of each('.pt-play')) {
      const from = card.getBoundingClientRect();
      card.animate([{transform:'none'},
        {transform:'translate('+(to.x-from.x+(to.width-from.width)/2)+'px,'+(to.y-from.y+(to.height-from.height)/2)+'px) scale(.38)'}],
        {duration:Computer.delay(280),fill:'forwards',easing:'ease-in'});
    }
    wait(() => { collecting = false; advance(); },motion.matches ? 0 : 290);
  }
  function advance() {
    write(key,s);
    render();
    if (collecting) return wait(sweep,1550);
    if (s.result) return finish();
    if (!mine()) wait(() => move(R.choose(R.view(s),Number(level.value))),s.phase === 'bid' ? 1000 : 880);
  }
  function card(c,cls,active = false) {
    const t = R.suit(c), r = c%13;
    return '<span data-c="'+c+'" class="card up '+cls+(t%2?' red':'')+(r>9?' pic':'')+'" '+
      (active?'role="button" tabindex="0"':'role="img"')+' aria-label="'+esc(label(c))+'">'+
      '<i class="face" style="--s:'+t+';--r:'+r+'"><b></b><u></u><em></em></i></span>';
  }
  function seat(p) {
    const on = !collecting && s.turn === p, n = s.bids[p], top = s.pitcher === p;
    const back = p ? div('backs','<i class="back"></i>'.repeat(s.hand[p].length)) : '';
    const bid = n === null ? '' : n === 0 ? T.pass : T.bid+' '+n;
    const role = s.phase === 'bid' && p === s.dealer ? T.dealer : s.trump < 0 || top ? bid : '';
    const count = won(p) - Number(collecting && s.turn === p);
    const pile = div('pile',count ? '<i class="back"></i><span>'+count+'</span>' : '');
    return div('seat pt-s'+p+(on?' on':'')+(top?' pt-top':''),
      '<span class="pt-name">'+esc(names[p])+'</span>'+(role?div('call',role):'')+back+pile);
  }
  function auction() {
    const prompt = s.bid ? T.bestBid+' · '+s.bid : mine() ? T.yourBid : '';
    const choices = !mine() ? '' : R.legal(R.view(s)).map(b =>
      '<button class="act'+(!b?' may':'')+'" data-a="'+b+'">'+(!b ? T.pass : b === s.bid ? T.match+' '+b : b)+'</button>').join('');
    return div('auction','<strong>'+prompt+'</strong>'+div('bids',choices));
  }
  function review() {
    const tens = [[],[]];
    for (const {winner,trick} of s.history) for (const [,c] of trick)
      if (R.rank(c) === 9) tens[winner%2].push(short(c));
    return div('tens',T.ten+' · '+teams.map((name,i) => name+' '+(tens[i].join(' ') || '0')).join(' · ')) +
      CardReview.tricks(s.history,names.map(esc),mini,null,true);
  }
  function render() {
    if (!s) return;
    if (s.result && !collecting) return;
    const bidding = s.phase === 'bid', trick = collecting ? s.history.at(-1).trick : s.trick;
    const active = mine() && !bidding ? R.legal(R.view(s)) : [];
    const banner = s.trump >= 0 ? T.trump+' '+pack.symbols[s.trump] : !bidding && mine() ? T.pitch : '';
    const call = collecting ? esc(names[s.turn])+' · '+T.take : '';
    board.classList.remove('pt-ended');
    board.classList.toggle('pt-bidding',bidding);
    board.classList.toggle('pt-pitch',!bidding && s.trump < 0);
    board.dataset.turn = mine() ? 'me' : 'cpu';
    board.innerHTML = teams.map((name,i) => div('score pt-team'+i,name+' <b>'+s.totals[i]+'</b>')).join('') +
      [0,1,2,3].map(seat).join('') + div('banner',banner) +
      (bidding ? auction() : div('zone',trick.map(([p,c]) =>
        card(c,'pt-play pt-p'+p+(collecting && s.turn === p?' sel':''))).join('') + div('goal'))) +
      div('hand',s.hand[0].map(c => card(c,'mine'+(active.length && !active.includes(c)?' no':''),active.includes(c))).join('')) +
      div('winner',call);
    const pieces = [];
    for (const el of each('.card')) {
      const c = +el.dataset.c;
      pieces[c] = el;
      pack.face(el,['A',2,3,4,5,6,7,8,9,10,'J','Q','K'][c%13],pack.symbols[R.suit(c)]);
    }
    CardReview.light(each('.pt-seat'),p => p%2,[],pieces,trick);
    Computer.free(mine(),mine());
    Computer.review(s.history.length ? review : null);
    $('hint').disabled = !mine();
    layout();
  }
  function layout() {
    const width = board.clientWidth, flat = Soli.sideways();
    const top = board.getBoundingClientRect().top + scrollY;
    const finished = board.classList.contains('pt-ended');
    const bar = document.querySelector('.bar');
    const available = flat ? innerHeight - (board.getBoundingClientRect().top - bar.getBoundingClientRect().top) - 12 : Soli.height()-top-30;
    const height = Math.min(800,Math.max(flat?224:396,available));
    const space = finished ? Math.max(flat?202:310,height-(flat?60:76)) : height;
    const cw = Math.floor(Math.min(120,width/4.15,height*.19)), ch = Math.round(cw*pack.pack.ratio);
    const back = Math.round(Math.min(width*.085,height*.09,49));
    const step = Math.min(cw+8,(width-cw-20)/Math.max(s.hand[0].length-1,1));
     
    const north = flat ? 9+back*pack.pack.ratio : 18+back*pack.pack.ratio+(width>900?22:18);
    const south = height-ch-(flat?38:width>900?54:47);
    const middle = Math.round((north+south)/2);
    const play = Math.floor(Math.min(width*.15,(south-north-20)/(2.1*pack.pack.ratio),88));
    const sizes = {cw,ch,'pt-step':step,'pt-back':back,'pt-play':play,'pt-height':space,'pt-middle':middle};
    for (const k in sizes) board.style.setProperty('--'+k,sizes[k]+'px');
    board.classList.toggle('pt-flat',flat);
    if (finished) {
      const grid=board.querySelector('.pt-open'), rows=flat ? 2 : 3;
      grid.style.removeProperty('--pt-fit');
       
      const used=[...board.children].reduce((h,e)=>h+e.getBoundingClientRect().height,0);
      const gaps=parseFloat(getComputedStyle(board).rowGap)*(board.childElementCount-1);
      const excess=used+gaps+(flat?14:22)-board.clientHeight;
      if (excess>0) {
        const card=grid.querySelector('.mini').getBoundingClientRect();
        grid.style.setProperty('--pt-fit',Math.floor(card.width*(1-excess/(rows*card.height)))+'px');
      }
    }
    pack.layout(cw,cw<84);
    Soli.faces(each('.mine').map((el,i) => [el,i*step,0]),cw,ch);
    for (const el of each('.pt-play')) Soli.faces([[el,0,0]],play,play*pack.pack.ratio);
  }
  function finish() {
    clearTimeout(timer);
    const r = s.result, side = s.pitcher%2, over = r.out >= 0;
    const outcome = teams[side]+' · '+T.bid+' '+s.bid+' · '+T.made+' '+r.made[side]+
      (r.set?' · '+T.set+' '+signed(r.delta[side]):over?' · '+T.out:'');
    const totals = teams.map((name,i) => name+' '+r.totals[i]+' ('+signed(r.delta[i])+')').join(' · ');
    const waiting = over ? '' : r.totals.map((n,i) => n >= 21 ? div('waiting',teams[i]+' · '+T.bidOut) : '').join('');
    const awards = div('awards',Object.entries(r.awards).map(([id,i]) => {
      const what = id === 'game' ? r.count.join(' / ') : r[id] >= 0 ? short(r[id]) : '';
      return '<span><b>'+T[id]+'</b> '+what+' · '+(teams[i] || (id==='jack'?T.absent:T.tie))+'</span>';
    }).join(''));
    const summary = div('contract',outcome)+div('totals',totals)+waiting+awards;
    board.classList.add('pt-ended');
    board.dataset.turn = 'end';
    board.innerHTML = div('totals',totals)+waiting+awards+div('open',CardReview.tricks(s.history,names.map(esc),mini));
    layout();
    Computer.free(s.phase === 'end',false);
    Computer.review(null);
    $('hint').disabled = true;
    $('endh').textContent = over ? r.out === 0 ? T.won : T.lost : T.handEnd;
    $('endb').innerHTML = summary + review();
    $('endgo').textContent = over ? T.again : T.next;
    $('endgo').onclick = () => fresh(s.o,!over);
    CardReview.show(T,outcome,over ? !r.out : side === Number(r.set),'',!over);
  }
  board.onclick = e => {
    const target = e.target.closest('[data-a],.mine[role=button]');
    if (target && mine()) move(Number(target.dataset.a ?? target.dataset.c));
  };
  board.onkeydown = e => {
    if (e.target.matches('.mine[role=button]') && ['Enter',' '].includes(e.key)) { e.preventDefault(); e.target.click(); }
  };
  $('hint').onclick = () => {
    if (!mine()) return;
    const choice = R.choose(R.view(s),3);
    const targets = each('[data-a="'+choice+'"],.mine[data-c="'+choice+'"],.pt-goal');
    for (const el of targets) el.classList.add('pt-hint');
    setTimeout(() => targets.forEach(el => el.classList.remove('pt-hint')),2200);
  };
  const defaults = Object.fromEntries(cfg.options.map(o => [o.id,o.def]));
  const restart = o => CardReview.confirmNew(T,!s.result && (s.bids[0] !== null || s.totals.some(Boolean)),() => {
    write(key+'-rules',o);
    fresh(o);
  });
  $('new').onclick = () => restart(s.o);
  level.value = String(read(key+'-level') || 2);
  level.onchange = () => write(key+'-level',Number(level.value));
  $('rules').onclick = () => {
    rules.innerHTML = '<h2>'+T.rules+'</h2>'+cfg.options.map(o =>
      '<label class="opt"><span>'+o.label+'</span><select data-o="'+o.id+'">'+o.values.map((n,i) =>
        '<option value="'+n+'"'+(s.o[o.id]===n?' selected':'')+'>'+o.names[i]+'</option>').join('')+'</select></label>'
    ).join('')+'<button class="done">'+T.done+'</button>';
    rules.showModal();
  };
  rules.onclick = e => {
    if (e.target === rules) rules.close();
    if (!e.target.closest('.done')) return;
    rules.close();
    const options = Object.fromEntries(each('[data-o]',rules).map(el => [el.dataset.o,Number(el.value)]));
    if (Object.keys(options).some(k => options[k] !== s.o[k])) restart(options);
  };
  const look = read('solicards-look') || {table:'green',back:'red',cards:'classic'};
  style.innerHTML = Object.entries({table:['green','blue','wine','night'],back:['red','blue','green','black'],cards:['classic','holdem','four','big','old']})
    .map(([k,a]) => '<div data-row="'+k+'">'+a.map(v => '<button class="sw sw-'+k+'" data-k="'+k+'" data-v="'+v+'"></button>').join('')+'</div>').join('');
  function paint() {
    for (const k of Object.keys(look)) document.documentElement.dataset[k] = look[k];
    pack.dress();
  }
  style.onclick = e => {
    const b = e.target.closest('[data-k]');
    if (!b) { if (e.target === style) style.close(); return; }
    look[b.dataset.k] = b.dataset.v;
    write('solicards-look',look);
    paint();
    layout();
  };
  $('style').onclick = () => style.showModal();
  $('scoreline').hidden = true;
  paint();
  pack.palette(paint);
  Computer.undo(() => ({s}),was => {
    EndShow.reset();
    clearTimeout(timer);
    collecting = false;
    s = was.s;
    advance();
  });
  if (s?.hand?.length === 4 && s.o && s.bids?.length === 4 && s.history) {
    Soli.round?.(s.bids[0]!==null);
    advance();
  }
  else fresh({...defaults,...read(key+'-rules')});
  addEventListener('resize',layout);
  document.fonts.ready.then(layout);
  if (!location.hash && (Soli.sideways() || innerWidth<=760)) requestAnimationFrame(() => Soli.show(true));
})();
