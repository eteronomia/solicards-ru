 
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
 
var Remi=(()=>{
  let rand=Math.random;
  const range=n=>Array.from({length:n},(_,i)=>i), colors=range(4);
  const rank=c=>c%13+1, face=c=>c>=104?52:c%52, wild=c=>c>=104;
  const stones=groups=>groups.flatMap(g=>g.tiles), sum=a=>a.reduce((s,x)=>s+x,0);
  const value=(c,set=true,high=false)=>rank(c)===1?set?25:high?10:5:rank(c)>=10?10:5;
  const suits=f=>colors.map(i=>13*i+f%13);
  function shuffle(a) {
    for(let i=a.length-1;i>0;i--) {
      const k=Math.floor(rand()*(i+1)); [a[i],a[k]]=[a[k],a[i]];
    }
    return a;
  }
  const doubles=h=>h.filter(c=>c<52 && h.includes(c+52));
  function start(o={},old) {
    o={players:4,min:50,double:false,...o};
    const n=o.players, seats=range(n), first=old?(old.first+1)%n:Math.floor(rand()*n);
    const wall=shuffle(range(106)), atu=wall.splice(wall.findIndex(c=>!wild(c)),1)[0];
     
     
    const cut=rank(atu)*7-1;
    wall.push(...wall.splice(0,cut));
    const hand=seats.map(()=>[]);
    for(let k=0;k<2*n;k++) hand[(first+k)%n].push(...wall.splice(0,k?7:8));
    return {o,first,turn:first,turns:0,round:old?old.round+1:1,totals:old?old.totals.slice():seats.map(()=>0),
      phase:'play',hand,atu,bonus:hand.findIndex(h=>h.some(c=>face(c)===face(atu))),stock:wall.reverse(),
      pile:[],table:[],bank:seats.map(()=>0),open:seats.map(()=>false),taken:seats.map(()=>[]),paid:[],
      offers:hand.map(h=>doubles(h)[0]??-1),result:null};
  }
  const patterns=[], links=range(53).map(()=>range(53).map(()=>[]));
  function pattern(faces,set=false) {
    const points=sum(faces.map((f,i)=>value(f,set,i>0)));
    patterns.push({faces,set,points});
    if(faces.length===3) for(const x of faces) for(const y of faces) if(x!==y)
      links[x][y].push(faces.find(f=>f!==x && f!==y));
  }
  for(let r=0;r<13;r++) {
    const all=suits(r); pattern(all,true);
    for(const f of all) pattern(all.filter(x=>x!==f),true);
    for(const f of all) for(let n=3;n<=14-r;n++)
      pattern(range(n).map(k=>f+k-(r+k>=13?13:0)));
  }
   
   
   
  function best(hand,need=false,reserve=false,exact=false) {
    if(hand.length<3+Number(reserve)) return [];
    if(hand.length>20) {
       
       
      const rack=hand.slice().sort((a,b)=>face(a)-face(b));
      for(const g of patterns) {
        if(exact ? !g.faces.includes(face(rack[0])) : g.faces.length!==3) continue;
        const rest=rack.slice(),tiles=[];
        for(const f of g.faces) {
          const i=rest.findIndex(t=>face(t)===f);
          if(i<0 && !wild(rest.at(-1))) break;
          tiles.push(rest.splice(i,1)[0]);
        }
        if(tiles.length!==g.faces.length || tiles.filter(wild).length*3>tiles.length) continue;
        if(!exact) return [{...g,tiles}];
        const tail=best(rest,false,false,true);
        if(tail.length) return [{...g,tiles},...tail];
      }
      return [];
    }
    const h=hand.slice().sort((a,b)=>face(a)-face(b)), n=h.length;
    const at=new Int32Array(53), choices=range(n).map(()=>[]), seen=new Map();
    h.forEach((c,i)=>at[face(c)]|=1<<i);
    const j=at[52], count=j?j&(j-1)?2:1:0, tiles=[];
    let second=0;
    for(let i=1;i<n;i++) if(face(h[i])===face(h[i-1])) second|=1<<i;
    function visit(g,i,mask,left) {
      if(i===g.faces.length) {
        const old=seen.get(mask);
        if(!old || g.points>old.points) seen.set(mask,{...g,tiles:tiles.slice(0,i),mask,skip:((mask&second)>>1)&~mask});
        return;
      }
      for(let b=(at[g.faces[i]]|(left?j:0))&~mask;b;b&=b-1) {
        const bit=b&-b;
        tiles[i]=h[31-Math.clz32(bit)];
        visit(g,i+1,mask|bit,left-Number(!!(bit&j)));
      }
    }
    outer: for(const g of patterns) {
      const m=g.faces.length;
      if(m>n || m>8 && !(exact && m===n)) continue;
      const limit=Math.min(count,Math.floor(m/3));
      let missing=0;
      for(const f of g.faces) if(!at[f] && ++missing>limit) continue outer;
      visit(g,0,0,limit);
    }
    const memo=new Map(), fail={score:-Infinity};
    for(const g of seen.values()) choices[31-Math.clz32(g.mask&-g.mask)].push(g);
    function solve(mask,run,keep) {
      if(!mask) return run||keep?fail:{score:0};
      const key=mask*4+run*2+Number(keep);
      if(memo.has(key)) return memo.get(key);
      const bit=mask&-mask;
      let top=exact?fail:solve(mask^bit,run,false);
      for(const g of choices[31-Math.clz32(bit)]) if(!(mask&g.skip) && (mask&g.mask)===g.mask) {
        const rest=solve(mask^g.mask,run&&g.set,keep);
        const score=rest.score+(need?g.points*100+g.tiles.length:g.tiles.length*1000+g.points)-.01;
        if(score>top.score) top={score,g,rest};
      }
      memo.set(key,top); return top;
    }
    const groups=[];
    for(let x=solve((1<<n)-1,need,reserve);x.g;x=x.rest) groups.push(x.g);
    return groups;
  }
  const owns=(h,a)=>new Set(a).size===a.length && a.every(c=>h.includes(c));
  function plan(S,selected) {
    const p=S.turn,h=S.hand[p], need=!S.open[p];
    if(selected && (!owns(h,selected) || selected.length>=h.length)) return;
    const groups=best(selected||h,need,!selected,!!selected);
    if(!groups.length || selected && stones(groups).length!==selected.length ||
      need && sum(groups.map(g=>g.points))<S.o.min) return;
    return groups;
  }
   
   
  function attach(g,c,left=false) {
    const a=g.faces, f=face(c), t=g.tiles;
    if(wild(c) && (t.filter(wild).length+1)*3>t.length+1) return;
    if(g.set) {
      if(t.length===4) return;
      const real=t.filter(x=>!wild(x)).map(face);
      if(!wild(c) && (rank(f)!==rank(a[0]) || real.includes(f))) return;
      const tiles=t.concat(c), missing=suits(a[0]).find(x=>!tiles.some(y=>face(y)===x));
      return {...g,tiles,faces:tiles.map(x=>wild(x)?missing:face(x))};
    }
    for(const front of [left,!left]) {
      const end=front?a[0]:a.at(-1);
      if(rank(end)===1) continue;
      const x=front?end-1:rank(end)===13?end-12:end+1;
      if(wild(c) || f===x) return {...g,tiles:front?[c,...t]:t.concat(c),faces:front?[x,...a]:a.concat(x)};
    }
  }
   
   
  function swaps(S,selected) {
    const p=S.turn,h=selected||S.hand[p], out=[];
    if(!S.open[p] || h.length<3 || S.hand[p].length<4 || !owns(S.hand[p],h)) return out;
    S.table.forEach((g,i)=>{
      if(S.now && g.p!==p) return;
      g.tiles.forEach((j,k)=>{
        if(!wild(j)) return;
        const want=g.set?suits(g.faces[0]).filter(f=>!g.tiles.some(c=>face(c)===f)):[g.faces[k]];
        const pay=want.map(f=>h.find(c=>face(c)===f));
        if(pay.includes(undefined) || pay.length+2>=S.hand[p].length) return;
        const rest=h.filter(c=>!pay.includes(c) && !wild(c));
        for(const x of rest) for(const y of rest) if(x<y && links[face(x)][face(y)].length)
          out.push({type:'swap',i,j,pay,pair:[x,y]});
      });
    });
    return out;
  }
  function finish(S,p=-1,c=-1) {
    const instant=p>=0 && S.now, doubled=S.o.double && wild(c);
    const pts=S.hand.map((h,i)=>{
      const left=sum(h.map(x=>wild(x)?25:value(x)));
      const base=S.open[i]?S.bank[i]-left:-200;
      return (base+(S.bonus===i?25:0)+(i===p?instant?200:100:0))*(i===p && doubled?2:1);
    });
    S.totals=S.totals.map((v,i)=>v+pts[i]);
    const winners=S.round===S.o.players?range(S.o.players).filter(i=>S.totals[i]===Math.max(...S.totals)):[];
    S.result={p,c,instant,doubled,pts,winners};
  }
   
  function variants(g) {
    if(g.set || !g.tiles.some(wild)) return [g];
    const real=g.tiles.filter(c=>!wild(c)), js=g.tiles.filter(wild), out=[g];
    for(const pattern of patterns) {
      const {faces,set}=pattern;
      if(set || faces.length!==g.tiles.length || faces[0]===g.faces[0]) continue;
      const left=real.slice(), tiles=[];
      for(const f of faces) {
        const i=left.findIndex(c=>face(c)===f);
        tiles.push(i<0?js[tiles.filter(wild).length]:left.splice(i,1)[0]);
      }
      if(!left.length) out.push({...pattern,tiles});
    }
    return out;
  }
  function play(S,a) {
    if(S.result) return false;
    const p=S.turn,h=S.hand[p], {type,c,i,selected}=a;
    function score(g,tiles) {
      g.tiles.forEach((t,k)=>{
        if(!tiles.includes(t)) return;
        if(!wild(t)) S.bank[p]+=value(t,g.set,k>0);
        else if(!S.paid.includes(t)) { S.bank[p]+=50; S.paid.push(t); }
      });
    }
    function orient(groups) {
      if(!a.starts) return groups;
      return groups.map((g,i)=>variants(g).find(v=>v.faces[0]===a.starts[i])||g);
    }
    function lay(groups) {
      const used=stones(groups);
      S.hand[p]=S.hand[p].filter(t=>!used.includes(t));
      for(const g of groups) { score(g,g.tiles); S.table.push({...g,p}); }
      if(!S.open[p]) S.now=S.open[p]=true;
    }
    if(type==='exchange' && !S.turns && i>0 && S.offers[i]>=0 && doubles(S.hand[0]).includes(c)) {
      const d=S.offers[i];
      for(const k of [0,52]) {
        S.hand[0][S.hand[0].indexOf(c+k)]=d+k;
        S.hand[i][S.hand[i].indexOf(d+k)]=c+k;
      }
      S.offers.fill(-1); return true;
    }
    if(type==='cancel' && S.before) {
      const b=S.before; delete S.before;
      Object.assign(S,b); return true;
    }
    if(S.phase==='draw') {
      if(type==='draw') {
        if(!S.stock.length) {
          if(S.rebuilt || S.pile.length<2) { finish(S); return true; }
          S.rebuilt=true; S.stock=shuffle(S.pile.splice(1)); S.taken=S.taken.map(()=>[]);
        }
        h.push(S.stock.pop());
      } else if(type==='atu') {
        S.before={phase:'draw',hand:S.hand.map(a=>a.slice()),bank:S.bank.slice(),table:S.table.slice(),
          open:S.open.slice(),paid:S.paid.slice(),now:false};
        h.push(S.atu);
      } else if(type==='take' && S.open[p] && h.length>2 && S.pile.length>1) {
        if(i==null || i===S.pile.length-1) {
          h.push(S.pile.pop()); S.taken[p].push(h.at(-1));
        } else {
          if(!Number.isInteger(i) || i<1 || i>=S.pile.length-1 || selected?.length!==2 || !owns(h,selected)) return false;
          const groups=best([...selected,S.pile[i]],false,false,true);
          if(!groups.length) return false;
          const row=S.pile.splice(i); h.push(...row); S.taken[p].push(...row.slice(1)); lay(orient(groups));
        }
      } else return false;
      S.phase='play'; return true;
    }
    if(type==='discard' && h.includes(c) && (!S.before || h.length===1 && c!==S.atu)) {
      h.splice(h.indexOf(c),1); S.pile.push(c); S.turns++;
      S.taken[p]=S.taken[p].filter(t=>t!==c);
      if(!h.length) { delete S.before; finish(S,p,c); }
      else { S.turn=(p+1)%S.o.players; S.phase='draw'; S.now=false; }
      return true;
    }
    if(!S.turns) return false;
    if(type==='lay') {
      const groups=plan(S,selected);
      if(!groups) return false;
      const chosen=orient(groups);
      if(!S.open[p] && sum(chosen.map(g=>g.points))<S.o.min) return false;
      lay(chosen); return true;
    }
    if(!S.open[p] || h.length<2) return false;
    if(type==='add' && h.includes(c) && S.table[i] && (!S.now || S.table[i].p===p)) {
      const g=attach(S.table[i],c,a.left);
      if(!g) return false;
      score(g,[c]); S.table[i]=g; h.splice(h.indexOf(c),1); return true;
    }
    if(type==='swap') {
      const m=swaps(S,selected).find(m=>m.i===i && (a.j==null || m.j===a.j) &&
        (!a.pair || m.pair.every(t=>a.pair.includes(t))));
      if(!m) return false;
      const g=S.table[i], tiles=g.tiles.slice(), k=tiles.indexOf(m.j);
      tiles.splice(k,1,...m.pay);
      const fixed={...g,tiles,faces:g.set?tiles.map(face):g.faces};
      score(fixed,m.pay); S.table[i]=fixed;
      S.hand[p]=h.filter(t=>!m.pay.includes(t));
      lay(orient(best([...m.pair,m.j]))); return true;
    }
    return false;
  }
  function attack(S,h) {
    for(const c of h) {
      const i=S.table.findIndex(g=>(!S.now || g.p===S.turn) && attach(g,c));
      if(i>=0) return {type:'add',c,i};
    }
  }
  function pickup(S,h,depth) {
    const row=S.pile, last=row.at(-1);
    if(h.length<=2 || row.length<2) return;
    if(wild(last) || attack(S,[last])) return {type:'take'};
    for(let i=row.length-1;i>=Math.max(1,row.length-1-depth);i--) {
      const f=face(row[i]);
      for(const x of h) for(const y of h) if(x<y) {
        const a=face(x),b=face(y);
        if(links[a][b].includes(f) || (wild(y) && links[a][f].length) || (wild(row[i]) && links[a][b].length))
          return i===row.length-1?{type:'take'}:{type:'take',i,selected:[x,y]};
      }
    }
  }
  function choose(S,level=3,policy={}) {
    const p=S.turn,h=S.hand[p], open=S.open[p], hard=level===3, easy=level===1;
    if(S.phase==='draw') {
      if(open && h.length===1 && attack(S,[S.atu])) return {type:'atu'};
      if(open && (!easy || h.length<4 || rand()<.5)) {
        const take=pickup(S,h,hard?policy.depth??2:0);
        if(take) return take;
      }
      return {type:'draw'};
    }
    if(h.length===1) return S.before && h[0]===S.atu ? {type:'cancel'} : {type:'discard',c:h[0]};
    if(S.before && open && h.includes(S.atu)) {
      const m=attack(S,[S.atu]); if(m) return m;
    }
    let groups;
    if(S.turns) {
      groups=plan(S);
       
      const left=groups && h.length-stones(groups).length, sees=!easy || left===1 || h.length===2 || rand()<.6;
      if(groups && sees) {
         
         
        if(open || !hard || left===1 || left>(policy.wait??3) || S.open.some(Boolean) || S.turns>16)
          return {type:'lay'};
      }
      if(open && sees) {
        const m=hard && swaps(S)[0] || attack(S,h);
        if(m) return m;
      }
    }
    if(S.before) return {type:'cancel'};
    const made=stones(groups||best(h)), next=(p+1)%S.o.players;
    const visible=new Set([S.atu,...h,...S.pile,...stones(S.table)]);
    const known=[...new Set(S.taken[next])].filter(t=>!visible.has(t));
    const live=new Int8Array(53).fill(2);
    for(const c of visible) live[face(c)]--;
    for(const t of new Set(S.taken.flat())) if(!visible.has(t)) live[face(t)]--;
    let low=Infinity,c;
     
    const sees=easy && rand()<.5;
    for(const t of h) {
      const f=face(t);
      let score=wild(t)?500:made.includes(t)?100:0;
      if(easy) score+=rand()*5+(sees && h.some(x=>links[f][face(x)].length)?5:0);
      else if(!hard) {
        for(const x of h) if(links[f][face(x)].length) score++;
        score+=rand()*5;
      } else {
         
        if(!wild(t) && h.some(x=>x!==t && face(x)===f)) score-=3;
        else for(const x of h) for(const v of links[f][face(x)])
          score+=live[v]*(made.includes(x)?.15:1)*(open?1:value(v)/5);
        score+=value(t)*(open?-.5:.12);
        if(S.open[next]) {
          if(S.table.some(g=>attach(g,t)) || known.some(x=>known.some(y=>links[face(x)][face(y)].includes(f)))) score+=300;
          if(known.some(x=>links[f][face(x)].length)) score+=8;
        }
      }
      if(score<low) { low=score; c=t; }
    }
    return {type:'discard',c};
  }
   
  const mixed=Levels.wrap('remiro',choose,()=>rand(),1);
  return {start,play,choose:(S,level=3,policy)=>mixed(S,level,policy),variants,best,plan,stones,swaps,attach,doubles,face,rank,wild,value,random:f=>rand=f};
})();
if(typeof module!=='undefined') module.exports=Remi;
 
(() => {
  const localStorage = Soli.store;
  const $ = id=>document.getElementById(id), cfg=JSON.parse($('cfg').textContent), T=cfg.t, R=Remi;
  const board=$('board'), KEY='solicards-remiro', RKEY=KEY+'-rules', OPTS=cfg.options, pack=cfg.decks[0];
  const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const read = (key, def) => { try { return JSON.parse(localStorage.getItem(key)) ?? def; } catch { return def; } };
  const write = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch {   } };
  const seats = EndShow.seats(T,KEY+'-names',read,write,render);
  const rules = { ...Object.fromEntries(OPTS.map((o) => [o.id, o.def])), ...read(RKEY, {}) };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  let S, slots=[], picked=[], drawn=-1, drag, timer, level=read(KEY+'-opt',2);
  const mine=()=>!S.result && S.turn===0, playing=()=>mine() && S.phase==='play';
  const save=()=>write(KEY,{S,slots,drawn});
  const label=c=>R.wild(c)?'Joly':R.rank(c)+' '+pack.suits[Math.floor(R.face(c)/13)];
  const tile=(c,extra='')=>c==null?'<i class="stone empty"></i>':
    `<i class="stone ${extra}" role="img" aria-label="${label(c)}" style="--r:${R.wild(c)?13:c%13};--s:${R.wild(c)?0:Math.floor(R.face(c)/13)}"></i>`;
  const group=g=>g.tiles.map((c,k)=>R.wild(c)?tile(g.set && g.tiles.length===3?c:g.faces[k],'sub'):tile(c)).join('');
  const button=(id,text,on=true)=>`<button id="${id}" ${on?'':'disabled'}>${text}</button>`;
  const rows=()=>Math.max(2,Math.ceil(S.hand[0].length/8));
  const offer=()=>!S.turns && S.offers[0]>=0 && S.offers.slice(1).some(x=>x>=0);
  function arrange(byNumber) {
    const h=S.hand[0], used=byNumber?[]:R.stones(R.best(h));
    const key=c=>byNumber?R.wild(c)?99:R.rank(c)*5+R.face(c)/13:R.face(c);
    slots=used.concat(h.filter(c=>!used.includes(c)).sort((a,b)=>key(a)-key(b)));
    picked=[]; sync();
  }
  function sync() {
    const h=S.hand[0];
    slots=Array.from({length:rows()*8},(_,i)=>h.includes(slots[i])?slots[i]:null);
    for(const c of h) if(!slots.includes(c)) slots[slots.indexOf(null)]=c;
    save();
  }
  function push(from,to) {
    const c=slots[from]; slots[from]=null;
    let hole=from;
    slots.forEach((v,i)=>{ if (v==null && Math.abs(i-to)<Math.abs(hole-to)) hole=i; });
    const step=Math.sign(to-hole);
    for (let i=hole;i!==to;i+=step) slots[i]=slots[i+step];
    slots[to]=c; save(); render();
  }
  board.style.setProperty('--cols',8);
  board.innerHTML='<div id="rivals"></div><div id="sets"></div><div id="middle"></div><div id="message" aria-live="polite"></div><div id="rack"></div><div id="actions"></div><dialog id="choice"></dialog>';
  $('end').classList.add('okeyEnd','remiroEnd');
  const box=$('choice');
  const canDiscard=c=>playing() && !offer() && (!S.before || S.hand[0].length===1 && c!==S.atu);
  const canTake=()=>mine() && !playing() && S.open[0] && S.hand[0].length>2;
  const slot=(id,title,content,on)=>button(id,content+'<span>'+title+'</span>',!!on);
  function pile(i) {
    const last=i===S.pile.length-1, ok=i && canTake() && (last ||
      picked.length===2 && R.best([...picked,S.pile[i]]).length);
    return button('row'+i,tile(S.pile[i],last && i?'move-paper':''),ok);
  }
  function target(i) {
    const g=S.table[i];
    if(!playing() || !S.open[0] || S.hand[0].length<2 || S.now && g.p) return;
    if(picked.length===1 && R.attach(g,picked[0])) return {type:'add',c:picked[0],i};
    return R.swaps(S,picked).find(m=>m.i===i && m.pay.length+2===picked.length);
  }
  function meld(i) {
    const g=S.table[i];
    return `<button data-i="${i}" ${target(i)?'':'disabled'} title="${T.names[g.p]}">${group(g)}</button>`;
  }
  function render(note) {
    seats.apply(S.hand.length);
    $('hint').disabled=!mine() || offer();
    Computer.free(mine() || offer() || !!S.result);
    board.dataset.turn = mine() || offer() ? 'me' : '';
    const draw=mine()&&!playing(), hand=S.hand[0], c=picked[0], one=picked.length===1, open=S.open[0];
    board.classList.toggle('large',look.cards==='big'); board.classList.toggle('melded',S.table.length>0);
    $('rivals').innerHTML=S.hand.map((h,p)=>!p?'':`<div class="${S.turn===p?'on':S.result || S.hand.length<3?'':'shade'}" data-seat="${p}">
      <b>${T.tags[p]} · ${S.totals[p]}</b>
      <span class="rail">${h.map(()=>'<i></i>').join('')}</span>
      <small>${S.open[p]?'S-a etalat · '+h.length:h.length+' '+(h.length===1?'piatră':'pietre')}</small></div>`).reverse().join('');
    const stock=S.stock.length?'Trage · '+S.stock.length:S.rebuilt || S.pile.length<2?'Punctaj':'Amestecă';
    const n=S.pile.length;
    $('middle').innerHTML='<div class="near">'+slot('atu','Atu',tile(S.atu),draw)+
      slot('draw',stock,'<i class="stone reverse"></i>',draw)+
      slot('take','Ia ultima',tile(n>1?S.pile.at(-1):null,'move-paper'),canTake() && n>1)+
      slot('discard','Aruncă',tile(playing() && one?c:null),one && canDiscard(c))+'</div>'+
      '<div class="line">'+S.pile.map((t,i)=>i<n-9?'':pile(i)).join('')+button('past','Șir · '+n,n)+'</div>';
    const indices=S.table.map((_,i)=>i), show=[];
     
    let room=board.clientWidth<600?(board.clientWidth-82)/26:Math.min(25,Math.floor((board.clientWidth-110)/34));
    for(const i of indices.reverse().sort((a,b)=>!!target(b)-!!target(a))) {
      const len=S.table[i].tiles.length;
      if(show.length && len>room) continue;
      show.unshift(i); room-=len+.36;
    }
    if (draw && !canTake()) {
      $('take').disabled=false;
      $('take').classList.add('unavailable');
    }
    $('sets').innerHTML=show.map(meld).join('')+(show.length<S.table.length?button('all','Toate · '+S.table.length):'');
    $('rack').inert=!!S.result;
    drag=null;  
    $('rack').innerHTML=Array.from({length:rows()},(_,r)=>'<div>'+slots.map((t,i)=>Math.floor(i/8)!==r?'':`<button data-slot="${i}" ${t==null?'aria-label="Loc liber"':`data-c="${t}" aria-pressed="${picked.includes(t)}" aria-label="${label(t)}"`}>${t==null?'':tile(t,t===drawn?'fresh':'')}</button>`).join('')+'</div>').join('');
    const last=playing() && hand.length===1, end=last && canDiscard(hand[0]);
    $('actions').innerHTML=button('runs','Formații')+button('pairs','Numere')+
      (offer()?button('trade','Schimbă dubla')+button('skip','Refuză'):
       (playing() && S.turns?button('lay',open?'Pune jos':'Etalează'):'')+
       (S.before?button('cancel','Renunță'):'')+button('throw',end?'Închide':'Aruncă',!$('discard').disabled));
    const swap=show.some(i=>target(i)?.type==='swap');
    function drawPrompt() {
      if(!canTake() || n<2) return S.stock.length?'Trage o piatră din teanc.':'Apasă „'+stock+'”.';
      if(!S.stock.length) return S.rebuilt?'Punctaj sau șir?':'Amestecă sau ia din șir.';
      return 'Trage sau ia din șir.';
    }
    $('message').textContent=note || (offer()?'Ai o dublă. Vrei să faci schimb?':!mine()?T.names[S.turn]+' e la rând.':
      draw?drawPrompt():
      swap?'Apasă pe formație ca să iei joly-ul.':end?'Aruncă ultima piatră.':
      last?'Nu poți arunca atuul. Apasă pe „Renunță”.':S.before?'Joacă atuul și închide sau renunță.':
      show.some(i=>target(i))?'Apasă pe formație ca să lipești piatra.':
      !S.turns?'Alege o piatră de aruncat.':picked.length>1?picked.length+' pietre alese.':
      open?'Pune jos sau aruncă o piatră.':'Etalează cel puțin '+S.o.min+' de puncte sau aruncă o piatră.');
    if (mine() && !document.querySelector('dialog[open]')) {
      const row=$('middle').querySelector('.near').getBoundingClientRect();
      const rack=$('rack').getBoundingClientRect();
      if (row.top<0 && rack.bottom>0 && rack.bottom-row.top+10<=innerHeight)
        window.scrollBy({top:row.top-10,behavior:'instant'});
    }
    $('scoreline').innerHTML=`<span>Mâna ${S.round} din ${S.o.players}</span><span>${T.names[0]} <b>${S.totals[0]}</b></span>`+
      (S.bonus>=0?'<span>Atu · '+T.names[S.bonus]+' +25</span>':'');
    if(S.result) report();
  }
  function next() {
    clearTimeout(timer);
    if(!offer() && !S.result && S.turn) timer=Computer.schedule(()=>drag?next():EndShow.playTurn(S,R,level,move,Computer.reply),quiet?12:450);
  }
  let laidAt=-Infinity;
  function move(a, staging=false) {
    const p=S.turn, size=S.table.length;
    const before=S.table.flatMap(g=>g.tiles);
    const own=!p || a.type==='exchange';
    if(own) Computer.keep();
    if(!R.play(S,a)) {
      if(own) Computer.drop();
      $('message').textContent=a.type==='lay' && !S.open[0]?'O suită și cel puțin '+S.o.min+' de puncte.':'Verifică formația și lasă o piatră de aruncat.';
      return;
    }
    laidAt=!p && a.type==='lay' && S.table.length>size ? Date.now() : -Infinity;
    if (a.type==='draw' || a.type==='take') S.fresh=[];
    (S.fresh || (S.fresh = [])).push(...S.table.flatMap(g=>g.tiles).filter(c=>!before.includes(c)));
    if (staging) return;
    if (!p) Soli.played();
    if(own) {
      picked=[];
      if(['draw','take','atu'].includes(a.type)) drawn=S.hand[0].at(-1);
      if(!S.hand[0].includes(drawn) || a.type==='discard') drawn=-1;
    }
    sync(); render(); next();
  }
  function deal(fresh) {
    laidAt=-Infinity;
    EndShow.reset(); Computer.reset(); Computer.forget();
    S=fresh?R.start(rules):R.start(S.o,S); drawn=-1; drag=null;
    $('end').hidden=true; board.closest('.desk').inert=false;
    arrange(false); render(); next();
  }
  function report() {
    const {winners,p,pts,instant,doubled}=S.result, over=winners.length>0;
    $('endh').textContent=over?'Sfârșitul partidei':'Mâna '+S.round;
    const line=p<0?'S-a terminat teancul. Nimeni n-a închis.':(p?T.names[p]+' a închis':'Ai închis')+(instant?' pe tablă':'')+(doubled?' cu joly. Punctaj dublu.':'.');
    $('endb').innerHTML='<p>'+line+'</p>'+
      '<table><thead><tr><th></th><th>Mâna '+S.round+'</th><th>Total</th></tr></thead><tbody>'+
      pts.map((v,i)=>`<tr class="${winners.includes(i)?'victor':''}"><th>${T.names[i]}</th><td>${v}</td><td>${S.totals[i]}</td></tr>`).join('')+
      '</tbody></table>'+(over?'<p>'+(winners.length>1?'Egalitate · '+winners.map(i=>T.names[i]).join(', '):winners[0]?T.names[winners[0]]+' a câștigat partida.':'Ai câștigat partida!')+'</p>':'');
    $('endgo').textContent=over?T.again:T.next; $('endgo').onclick=()=>deal(over);
    const order=i=>{
      const h=S.hand[i], used=i ? R.stones(R.best(h)) : slots.filter(c=>h.includes(c));
      return used.concat(h.filter(c=>!used.includes(c)).sort((a,b)=>R.face(a)-R.face(b)));
    };
    EndShow.tiles(S,T,line,tile,group,order,'take',S.result.c,!over);
  }
  function dialog(title,html,history=false) {
    box.classList.toggle('history',history);
    if(history) {
       
      const prompt=$('message').getBoundingClientRect(), rack=$('rack').getBoundingClientRect();
      const space=Math.min(220,innerHeight-(rack.bottom-prompt.top)-20);
      if(prompt.top<space || rack.bottom>innerHeight) window.scrollBy({top:prompt.top-space,behavior:'instant'});
      box.style.setProperty('--room',Math.max(108,$('message').getBoundingClientRect().top-12)+'px');
    }
    box.innerHTML='<b>'+title+'</b><div>'+html+'</div>'+button('closeBox','Înapoi');
    box.showModal();
  }
  function preview(a,groups) {
    if(!groups?.some(g=>g.tiles.some(R.wild))) return move(a);
    const options=groups.map(R.variants), index=groups.map(()=>0);
    function show() {
      const chosen=options.map((list,i)=>list[index[i]]);
      dialog(options.some(list=>list.length>1)?'Apasă pe suită ca să muți joly-ul.':'Verifică formațiile cu joly.',chosen.map((g,i)=>button('v'+i,group(g),options[i].length>1)).join('')+
        button('confirm','Pune jos',S.open[0] || chosen.reduce((v,g)=>v+g.points,0)>=S.o.min));
      box.onclick=e=>{
        const b=e.target.closest('button');
        if(!b) return;
        box.close(); box.onclick=null;
        if(b.id==='confirm') move({...a,starts:chosen.map(g=>g.faces[0])});
        else if(b.id[0]==='v') { const i=+b.id.slice(1); index[i]=(index[i]+1)%options[i].length; show(); }
        e.stopPropagation();
      };
    }
    show();
  }
  board.onclick=e=>{
    const b=e.target.closest('button');
    if(!b || b.disabled) return;
    const id=b.id, c=picked[0];
    if(box.open) box.close();
    if(b.dataset.slot!=null) {
      if(b.dataset.c!=null) {
        const t=+b.dataset.c;
        picked=picked.includes(t)?picked.filter(x=>x!==t):playing() && S.turns || canTake()?[...picked,t]:[t];
        render();
      } else if(picked.length===1) push(slots.indexOf(c),+b.dataset.slot);
    } else if(id==='runs' || id==='pairs') { arrange(id==='pairs'); render(); }
    else if(id==='past') dialog('Șirul de pietre',S.pile.map((_,i)=>pile(i)).join(''),true);
    else if(id==='all') dialog('Formații',S.table.map((_,i)=>meld(i)).join(''));
    else if(id==='trade') dialog('Ce dublă dai la schimb?',R.doubles(S.hand[0]).map(t=>button('pair'+t,tile(t)+tile(t))).join(''));
    else if(id.startsWith('pair')) move({type:'exchange',i:S.offers.findIndex((x,i)=>i && x>=0),c:+id.slice(4)});
    else if(id==='skip') { Computer.keep(); S.offers.fill(-1); sync(); render(); next(); }
    else if(!mine()) return;
    else if(id==='take' && !canTake()) $('message').textContent=!S.open[0]?'Etalează înainte să iei din șir.':'Ai nevoie de cel puțin trei pietre pe tablă.';
    else if(b.dataset.i!=null) {
      const a=target(+b.dataset.i);
      if(a.type==='swap') preview({...a,selected:picked},R.best([...a.pair,a.j]));
      else if(R.wild(a.c) && !S.table[a.i].set) {
        const g=S.table[a.i];
        const ends=[R.attach(g,a.c),R.attach(g,a.c,true)];
        if(ends[0].tiles[0]===ends[1].tiles[0]) return move(a);
        dialog('La ce capăt?', ends.map((end,i)=>button('end'+i,group(end))).join(''));
        box.onclick=ev=>{
          const el=ev.target.closest('button');
          if(!el) return;
          box.close(); box.onclick=null;
          if(el.id.startsWith('end')) move({...a,left:el.id==='end1'});
          ev.stopPropagation();
        };
      } else move(a);
    } else if(id==='throw' || id==='discard') move({type:'discard',c});
    else if(id==='lay') {
      if (!picked.length && Date.now()-laidAt<600) return;
      const selected=picked.length>1 || (picked.length===1 && S.open[0]) ? picked : undefined;
      preview({type:'lay',selected},R.plan(S,selected));
    } else if(id.startsWith('row')) {
      const i=+id.slice(3);
      if(i===S.pile.length-1) move({type:'take'});
      else preview({type:'take',selected:picked,i},R.best([...picked,S.pile[i]]));
    } else if(['draw','take','atu','cancel'].includes(id)) move({type:id});
  };
  box.onclose=()=>{ if(!box.open) box.replaceChildren(); };
  box.oncancel=()=>{ box.onclick=null; };
  const rack=$('rack');
  rack.onpointerdown=e=>{
    const b=e.target.closest('[data-c]');
    if (!b || e.button || e.ctrlKey || drag || !e.isPrimary) return;
    drag={from:+b.dataset.slot,x:e.clientX,y:e.clientY,id:e.pointerId,b};
    b.setPointerCapture(e.pointerId);
  };
  rack.onpointermove=e=>{
    if (!drag || drag.id!==e.pointerId) return;
    const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
    if (!drag.moved && Math.hypot(dx,dy)<6) return;
    drag.moved=true; drag.b.classList.add('moving'); Soli.liftPiece(drag.b,dx,dy,e);
  };
  function cancelDrag(e) {
    if (drag && drag.id===e.pointerId) { drag=null; render(); }
  }
  addEventListener('pointercancel',cancelDrag);
  addEventListener('pointerup',cancelDrag);
  addEventListener('lostpointercapture',cancelDrag);
  rack.onpointerup=e=>{
    if (!drag || drag.id!==e.pointerId) return;
    rack.onpointermove(e);
    const {from,moved,b}=drag; drag=null;
    if (!moved) return;
    const rect=b.getBoundingClientRect(), c=slots[from];
    b.style.translate=''; b.classList.remove('moving');
    let target=document.elementFromPoint(e.clientX,e.clientY)?.closest('button');
    if (!target) target=Soli.nearDrop(e,rack.querySelectorAll('[data-slot]'));
    if (target===b) b.click();  
    else if (target?.dataset.slot!=null) push(from,+target.dataset.slot);
    else if (canDiscard(slots[from]) && ['discard','throw'].includes(target?.id)) move({type:'discard',c:slots[from]});
    else render();
    Soli.land(rack.querySelector('[data-c="'+c+'"]'),rect);
  };
  $('hint').onclick=()=>{
    if(!mine() || offer()) return;
    const a=R.choose(S,3);
    const line=$('message').textContent;
    picked=a.type==='swap'?[...a.pay,...a.pair]:a.selected|| (a.c==null?[]:[a.c]); render(); $('message').textContent=line;
    let b;
    if(a.type==='take' && a.i!=null) b=$('row'+a.i);
    else if(a.i!=null) b=board.querySelector('[data-i="'+a.i+'"]');
    else b=$(a.type==='discard'?'throw':a.type);
    b?.classList.add('suggest');
  };
  $('new').onclick=()=>{ if (S.result?.winners.length || !S.turns && S.round===1) deal(true); else Soli.confirmNew(T,()=>deal(true)); };
  document.documentElement.style.setProperty('--back','url('+pack.back+')'); document.documentElement.toggleAttribute('data-ownback',true);
  const pickLevel = $('opt'); pickLevel.value = String(level); if (pickLevel.selectedIndex < 0) { pickLevel.value = '2'; level = 2; }
  pickLevel.onchange = () => { level = Number(pickLevel.value); try { localStorage.setItem(`${KEY}-opt`, level); } catch {   } };
  const panel = $('rulesBox');
  if (panel) {
    const fill = () => { panel.innerHTML = `<h2>${esc(T.rules)}</h2>${OPTS.map((o) => (o.values ? `<label class="opt"><span>${esc(o.label)}${o.note ? `<small>${esc(o.note)}</small>` : ''}</span><select data-o="${o.id}">${o.values.map((v, i) => `<option value="${v}"${String(rules[o.id]) === String(v) ? ' selected' : ''}>${esc(o.names?.[i] ?? v)}</option>`).join('')}</select></label>` : `<label class="opt"><input type="checkbox" data-o="${o.id}"${rules[o.id] ? ' checked' : ''}> <span>${esc(o.label)}${o.note ? `<small>${esc(o.note)}</small>` : ''}</span></label>`)).join('')}<p class="note">${esc(T.rulesNote)}</p><button type="button" class="done">${esc(T.done)}</button>`; };
    $('rules').onclick = () => { fill(); seats.edit(panel,rules.players || S.hand.length); panel.showModal(); };
    panel.addEventListener('click', (ev) => { if (ev.target === panel || ev.target.closest('.done')) panel.close(); });
    panel.addEventListener('change', (ev) => { const o = ev.target.dataset.o; if (!o) return; rules[o] = ev.target.type === 'checkbox' ? ev.target.checked : Number(ev.target.value); if (o === 'players') seats.edit(panel,rules.players); try { localStorage.setItem(RKEY, JSON.stringify(rules)); } catch {   } });
  }
  const root = document.documentElement, look = { table: 'green', back: 'red', cards: 'classic' }; try { Object.assign(look, JSON.parse(localStorage.getItem('solicards-look') || '{}')); } catch {   }
  const paint = () => { for (const k in look) root.dataset[k] = look[k]; }; paint();
  const sty = $('sty'); sty.classList.add('okeyStyle','remiroStyle');
  $('style').setAttribute('aria-label','Aspect');
  const styles={green:'Masă verde',blue:'Masă albastră',wine:'Masă vișinie',night:'Masă gri',classic:'Pietre normale',big:'Pietre mari'};
  sty.innerHTML = Object.entries({ table: ['green', 'blue', 'wine', 'night'], cards: ['classic', 'big'] }).map(([k, v]) => `<div data-row="${k}">${v.map((x) => `<button type="button" class="sw sw-${k}" data-k="${k}" data-v="${x}" aria-label="${styles[x]}"></button>`).join('')}</div>`).join('');
  sty.onclick = (ev) => { const b = ev.target.closest('button'); if (!b) { if (ev.target === sty) sty.close(); return; } look[b.dataset.k] = b.dataset.v; try { localStorage.setItem('solicards-look', JSON.stringify(look)); } catch {   } paint(); render(); };
  $('style').onclick = () => sty.showModal();
  Computer.undo(()=>({S,slots,drawn}),was=>{
    EndShow.reset(); $('end').hidden=true; board.closest('.desk').inert=false;
    if(box.open) box.close();
    laidAt=-Infinity; drag=null; ({S,slots,drawn}=was); picked=[];
    save(); render(); next();
  });
  const saved=read(KEY);
  const state=saved?.S;
  if ([2,3,4].includes(state?.o?.players) &&
      [state.hand,state.open,state.totals,state.offers].every(a=>Array.isArray(a) && a.length===state.o.players) &&
      state.hand.every(Array.isArray) && [state.stock,state.pile,state.table,saved.slots].every(Array.isArray)) {
    ({S,slots,drawn}=saved); render(); next();
    Soli.round?.(S.turns || drawn>=0);
  } else deal(true);
})();
