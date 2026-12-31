 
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
// Adapted from LDNOOBW, © 2012-2020 Shutterstock, Inc., CC BY 4.0.
 
 
const Decent = (() => {
  const cache = new Map();
  function words(lang) {
    const list = require('./wordsearch/filter.json');
    const local = require('./languages.json')[lang]?.blocked.join(' ') ?? list[lang.split('-')[0]];
    if (!local) throw Error('Missing filter for '+lang);
    return [...new Set((local+' '+list.en).split(/\s+/).filter(Boolean))];
  }
   
  function dictionary(lang) {
    if (typeof document !== 'undefined') {
      const bytes = Uint8Array.from(atob(JSON.parse(document.getElementById('letter-filter').textContent)),c=>c.charCodeAt(0));
      return new TextDecoder().decode(bytes).split(' ');
    }
    return words(lang);
  }
   
  const small = lang => lang==='el'
    ? s=>s.toLowerCase().normalize('NFD').replace(/\u0301/g,'').replace(/ς/g,'σ')
    : s=>s.normalize().toLowerCase();
  function compile(lang) {
    if (cache.has(lang)) return cache.get(lang);
    const lower = small(lang);
    const dotted=lang==='tr'||lang==='az';
    const entries=dictionary(lang);
    if (dotted) entries.push(...entries.map(w=>w.toUpperCase()));
    const patterns = [...new Set(entries.map(lower))].map(s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));
    const match = new RegExp(patterns.join('|'),'u');
    const test=s=>match.test(lower(s)) || (dotted && match.test(s.normalize().toLocaleLowerCase(lang)));
    const blocked=cells=>test(cells.join('')) || test([...cells].reverse().join(''));
    cache.set(lang,blocked);
    return blocked;
  }
   
   
  function typed(lang) {
    const plain = lang==='en' ? [] : ['negro','jajko','saco'], lower = small(lang);
    const list = new Set(dictionary(lang).map(lower).filter(w=>!plain.includes(w)));
    return text=>[lower(text.normalize('NFKC')),lower(text.normalize('NFKC').toLocaleLowerCase(lang))]
      .some(s=>s.split(/[^\p{L}\p{M}]+/u).some(w=>list.has(w)));
  }
   
  function grid(cells,width,blocked) {
    for (const [dx,dy] of [[1,0],[0,1],[1,1],[-1,1]]) {
      for (let i=0;i<cells.length;i++) {
        const x=i%width;
        if (x-dx>=0 && x-dx<width && i>=dy*width) continue;
        const line=[];
        for (let j=i,col=x; j<cells.length && col>=0 && col<width; j+=dy*width+dx,col+=dx) line.push(cells[j]);
        if (blocked(line)) return true;
      }
    }
    return false;
  }
  function arrange(cells,blocked,random=Math.random) {
    const a=[...cells];
    for (let k=0;k<100;k++) {
      for (let i=a.length-1;i>0;i--) {
        const j=Math.floor(random()*(i+1));
        [a[i],a[j]]=[a[j],a[i]];
      }
      if (!blocked(a)) return a;
    }
    return null;
  }
   
  const digits = cells => /69|96|666|1488|8841|80085|58008|5318008|8008135|420|024/.test(cells.join(''));
   
  const numbers = cells => digits(cells) || (cells.length>1 && digits([...cells].reverse()));
  function numberGrid(width,random=Math.random) {
    const cells=Array.from({length:width*width},(_,i)=>i+1);
    const bad=a=>grid(a,width,numbers);
    const shuffled=arrange(cells,bad,random);
    if (shuffled) return shuffled;
     
    let seed=9430;
    const spare=arrange(cells,bad,()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    if (!spare) throw Error('No safe number grid');
    return spare;
  }
  function roomCode(pick) {
    let code;
    do code=String(1000000+pick(9000000)); while (numbers([code]));
    return code;
  }
   
   
  function cells(text,lang) {
    const out=[];
    for (const {segment} of new Intl.Segmenter(lang).segment(text)) {
      if (out.length && /[\u094d\u09cd\u0a4d\u0acd\u0c4d\u0ccd\u0d4d]$/.test(out.at(-1)) && /^\p{L}/u.test(segment)) out[out.length-1]+=segment;
      else out.push(segment);
    }
    return out;
  }
  return {words,compile,typed,grid,arrange,numbers,numberGrid,roomCode,cells};
})();
if (typeof module!=='undefined') module.exports=Decent;
const separators = /[\s'’ʼ.״׳"־\-]/gu;
 
const uzLetters = text => text.replace(/([og])['’‘ʻʼ`‛]/giu,'$1‘');
const serbian = {
  а:'a', б:'b', в:'v', г:'g', д:'d', ђ:'đ', е:'e', ж:'ž', з:'z', и:'i',
  ј:'j', к:'k', л:'l', љ:'lj', м:'m', н:'n', њ:'nj', о:'o', п:'p', р:'r',
  с:'s', т:'t', ћ:'ć', у:'u', ф:'f', х:'h', ц:'c', ч:'č', џ:'dž', ш:'š'
};
const Riddle = {
  daily(deck, date) {
    const n = Math.floor(Date.parse(date)/86400000) % deck.length;
    return deck[n<0 ? n+deck.length : n];  
  },
  shuffle(chars) {
    for (let i=chars.length-1;i>0;i--) {
      const j = Math.floor(Math.random()*(i+1));
      [chars[i],chars[j]] = [chars[j],chars[i]];
    }
    return chars;
  },
  mix(chars,lang,widths) {
     
    widths ?? (widths = Array.from({length:Math.max(0,chars.length-4)},(_,i)=>i+4));
    const guard=typeof Decent==='undefined' ? require('./decent.js') : Decent;
    const blocked=guard.compile(lang);
    const original=chars.join('');
    const unsafe=a=>a.join('')===original || blocked(a) ||
      widths.some(width=>guard.grid(a,width,blocked));
    return guard.arrange(chars,unsafe);
  },
  fold(text, lang, keepMarks=false) {
    if (lang==='az') return text.toLocaleLowerCase('az').normalize('NFC').trim().replace(/[!?]+$/u,'').replace(separators,'');
    let s = text.normalize('NFKC').toLocaleLowerCase(lang).trim().replace(/^[¿¡]+|[!?؟！。]+$/gu,'');
     
    if (lang === 'pt-PT') s = s.replace(/^(?:o|a|os|as|um|uma|uns|umas)\s+/u,'');
    if (lang === 'ca') s = s.replace(/^(?:(?:el|la|els|les|un|una|uns|unes|es|sa|ses|ets|lo|los)\s+|[ls]['’])(?=\S)/u,'');
    if (lang === 'ro') s = s.replace(/^(?:un|o|niște|niste)\s+/u,'');
    if (lang === 'ur' || lang === 'fa') return s.replace(/[ـ\u200c\u200d\u064b-\u0652\u0670]/gu,'').replace(/ك/g,'ک').replace(/ي/g,'ی').replace(separators,'');
    if (lang === 'uz') return uzLetters(s).replace(separators,'');
    s = s.replace(separators,'');
     
    if (lang === 'th') return s.replace(/\u0e4d([่-๋])า/gu,'$1\u0e4dา');
    if (keepMarks || lang === 'kk') return s;
     
    if (lang === 'es') return s.normalize('NFD').replace(/(n\u0303)|\p{M}/gu,'$1').normalize();
    if (lang === 'da' || lang === 'no') return s.normalize('NFD').replace(/(a\u030a)|\p{M}/gu,'$1').normalize();
    if (lang === 'ja') return s.replace(/[ァ-ヶ]/g,c => String.fromCharCode(c.charCodeAt(0)-96));
    if (lang === 'ru') return s.replace(/ё/g,'е').replace(/\p{M}/gu,'');
    if (lang === 'ar') return s.normalize('NFD').replace(/[\p{M}ـ]/gu,'').replace(/ى/g,'ي').replace(/ة/g,'ه');
    if (lang === 'sr') s = s.replace(/\p{Script=Cyrillic}/gu,c=>serbian[c] ?? c);
     
    if (['te','ta','kn','ne','bn'].includes(lang)) return s.replace(/[\u200c\u200d]/gu,'');
     
    if (lang === 'ml') return s.replace(/[\u200c\u200d]/gu,'').replace(/[ൺൻർൽൾൿ]/g,c=>'ണനരലളക'['ൺൻർൽൾൿ'.indexOf(c)]+'്').replace(/ൌ/g,'ൗ');
     
    if (lang === 'pa') return s.replace(/[\u200c\u200d\u0a3c\u0a71]/gu,'').replace(/[ਁੰ]/g,'ਂ');
    if (lang === 'gu') return s.replace(/[\u200c\u200d\u0abc]/gu,'').replace(/ઁ/g,'ં');
    if (lang === 'mr') return s.replace(/र्\u200d/g,'ऱ्').replace(/[\u200c\u200d]/gu,'').replace(/ँ/g,'ं');
    if (lang === 'hi') return s.replace(/[\u200c\u200d़]/gu,'').replace(/ँ/gu,'ं');
    if (lang === 'ko' || lang.startsWith('zh')) return s;
    return s.normalize('NFD').replace(/\p{M}/gu,'').replace(/ł/g,'l').replace(/ı/g,'i').replace(/ß/g,'ss')
      .replace(/ς/g,'σ').replace(/ґ/g,'г').replace(/đ/g,'d').replace(/œ/g,'oe').replace(/ø/g,'o').replace(/æ/g,'ae')
      .replace(/[ךםןףץ]/g,c=>'כמנפצ'['ךםןףץ'.indexOf(c)]);
  },
  matches(answer, guess, lang) {
    if (lang === 'ar') {  
      const forms = (x) => [this.fold(x,lang), this.fold(x,lang).replace(/^ال(?=..)/,'')];
      return forms(answer).some((x) => forms(guess).includes(x));
    }
     
    const marked = lang === 'vi' && this.fold(guess,lang,true) !== this.fold(guess,lang);
    return this.fold(answer,lang,marked) === this.fold(guess,lang,marked);
  },
   
  parts(answer,lang) {
     
    if (lang==='th') return answer.match(/[เ-ไ]?[ก-ฮ](?:\p{M}*ํ[่-๋]?า|\p{M}*ำ?)|./gu) || [];
    if (lang==='fa') return answer.match(/[\u200c\u200dـ]*.[\p{M}\u200c\u200dـ]*/gu) || [];
    if (lang==='ur') return answer.match(/.\p{M}*(?:ھ\p{M}*)?/gu) || [];
     
    const text = lang==='bn' ? answer : answer.normalize();
    if (lang==='uz') return uzLetters(text).match(/[og]‘|sh|ch|ng|./giu) || [];
    if (!/[\u0900-\u0d7f]/.test(text)) return [...text];
    return (typeof Decent==='undefined' ? require('./decent.js') : Decent).cells(text,'hi');
  },
  letters(answer,lang) {
    if (lang==='fa' || lang==='az') return [...this.fold(answer,lang)];
    if (lang==='ur' || lang==='uz' || lang==='th') return this.parts(answer,lang).filter(c=>!/\s|-/u.test(c));
    return this.parts(answer.normalize().replace(separators,''));
  },
  hint(answer, pattern, lang, count=1) {
    const chars = this.letters(answer,lang);
    return pattern.replace('{a}',chars.slice(0,count).join('')).replace('{n}',chars.length);
  },
   
  pool(forms,lang) {
    const pool=[];
    for (const word of forms) {
      const left=pool.slice();
      for (const c of this.letters(word,lang)) {
        const i=left.indexOf(c);
        if (i<0) pool.push(c);
        else left.splice(i,1);
      }
    }
    return pool;
  },
  tray(guess,tray,toggle,answer,lang,undo,note,forms) {
    let used, chars;
    function fillGuess() {
       
      const letters = used.map(b=>b.textContent);
      let value = '', i = 0;
      const prefix = forms && Riddle.fold(letters.join(''),lang);
      const word = forms?.().find(a=>Riddle.fold(a,lang).startsWith(prefix)) || answer();
      for (const c of Riddle.parts(word,lang)) {
        if (i===letters.length) break;
        value += Riddle.letters(c,lang).length ? letters[i++] : c;
      }
      guess.value = value + letters.slice(i).join('');
    }
    function tiles() {
      used = [];
      function tile(label,fn) {
        const b = document.createElement('button');
        b.textContent = label;
        b.onclick = () => { fn(b); fillGuess(); note(); };
        tray.append(b);
        return b;
      }
      tray.replaceChildren();
      for (const c of chars) tile(c,b=>{ used.push(b); b.disabled = true; });
      tile('⌫',()=>{ if (used.length) used.pop().disabled = false; }).setAttribute('aria-label',undo);
    }
    function mode(on) {
      const text = guess.value;
      tray.hidden = !on;
      guess.readOnly = on;
      toggle.setAttribute('aria-pressed',String(on));
      if (!on) return;
      tiles();
      for (const c of Riddle.letters(text,lang)) {
        const available = [...tray.children].slice(0,-1).filter(b=>!b.disabled);
        const next = available.find(b=>b.textContent===c) || available.find(b=>Riddle.matches(b.textContent,c,lang));
        if (!next) {
           
          if (forms) { used.push({textContent:c}); continue; }
          guess.value=''; tiles(); break;
        }
        used.push(next);
        next.disabled=true;
      }
      fillGuess();
    }
    toggle.onclick = () => { mode(tray.hidden); if (forms) note(); if (tray.hidden) guess.focus(); };
     
    guess.onpointerdown = guess.onfocus = () => { if (!tray.hidden) mode(false); };
    return () => {
      chars = Riddle.mix(forms ? Riddle.pool(forms(),lang) : Riddle.letters(answer(),lang),lang);
      toggle.hidden = !chars;
      mode(!!chars && !tray.hidden);
    };
  },
  explanation({a,why}) { return a+' · '+why; }
};
if (typeof module !== 'undefined') module.exports = Riddle;
(() => {
  const $ = id => document.getElementById(id);
  const t = JSON.parse($('cfg').textContent), lang = Soli.edition;
  const {deck} = t, guess = $('guess'), tray = $('r-tray'), levels = $('opt');
  const thai = lang==='th', nepali = lang==='ne', kazakh = lang==='kk';
  const three = !!t.levels, rtl = lang==='ur' || lang==='fa';
  const sets = three && t.levels.map((_,i)=>deck.slice(i*deck.length/3,(i+1)*deck.length/3));
  const memoryOnly = three || thai || kazakh || nepali || lang==='uz' || lang==='ka';
   
  const starts = three ? sets.map((_,i)=>i*deck.length/3) : thai ? [0,1,80,81] : [0,1];
  const groupOf = index => three ? Math.floor(index/(deck.length/3)) : index%2 + (thai && index>=80 ? 2 : 0);
  const size = group => three ? sets[group].length : thai ? (group<2 ? 40 : 20) : deck.length/2;
  const offset = (index,n) => {
    const group = groupOf(index), first = starts[group];
    if (three) return first + (index-first+n)%size(group);
    return first + (index-first+2*n)%(2*size(group));
  };
  if (thai) {
    for (const option of [...levels.options]) {
      const level = option.textContent;
      option.textContent = 'ทั่วไป · '+level;
      levels.add(new Option('กวน ๆ · '+level));
    }
  }
  const challenge = memoryOnly ? null : Soli.challenge(t,'riddles',() => ({started:solved || !!guess.value,resume:null}));
  const key = 'solicards-riddles-'+lang;
  const state = {index:starts.slice(),level:0};
  if (!memoryOnly) try {
    const saved = JSON.parse(Soli.store.getItem(key));
    if (saved && [0,1].includes(saved.level) && saved.index?.length===2 && saved.index.every((v,i)=>deck[v] && v%2===i)) Object.assign(state,saved);
  } catch {}
  const save = () => { if (memoryOnly) return; try { Soli.store.setItem(key,JSON.stringify(state)); } catch {} };
  const day = () => Riddle.daily(three ? sets[state.level] : deck,Soli.dealDate());
  const dailyResults = new Map(), totals = [0,0];
  const forms = () => [card.a,...card.also];
  let composing = false;
  if (three) {
    tray.hidden=false;
    guess.dir=rtl ? 'rtl' : 'auto';
    guess.addEventListener('compositionstart',()=>{ composing=true; });
    guess.addEventListener('compositionend',()=>{ composing=false; note(); });
    guess.onkeydown=e=>{ if (e.key==='Enter' && (composing || e.isComposing || e.keyCode===229)) e.preventDefault(); };
    $('r-play').closest('.r-card').classList.add('r-levels');
  }
  if (memoryOnly) {
    $('hint').textContent = three ? t.hint : thai ? 'คำใบ้' : kazakh ? 'Көмек' : nepali ? 'सङ्केत' : lang==='ka' ? 'მინიშნება' : 'Ishora';
    guess.autocapitalize = 'none';
    guess.setAttribute('autocorrect','off');
  }
  let card, date, start, hinted, solved;
  function refresh() {
    if (memoryOnly && date && date!==Soli.dealDate()) open(true);
    syncExample();
    const now = new Date();
    setTimeout(refresh,now.setHours(24,0,0,0)-Date.now()+100);
  }
  function syncExample() {
    const details = document.querySelectorAll('#example details,#faq details');
    if (details.length) {
      const r = day(), ld = document.querySelector('script[type="application/ld+json"]');
      const data = JSON.parse(ld.textContent);
      const items = data['@graph'].find(node=>node['@type']==='FAQPage').mainEntity;
       
      const examples = items.slice(1).map(item=>deck.find(x=>x.q===item.name));
      const repeated = examples.indexOf(r);
      if (repeated>=0) examples[repeated]=deck.find(x=>!examples.includes(x));
      details.forEach((el,i)=>{
        const puzzle = i ? examples[i-1] : r;
        items[i].name = (el.querySelector('summary h3') || el.querySelector('summary')).textContent = puzzle.q;
        items[i].acceptedAnswer.text = el.querySelector('p').textContent = Riddle.explanation(puzzle);
      });
      ld.textContent = JSON.stringify(data);
    }

  }
  function note(error=false) {
    if (three) {
      $('r-note').textContent=error ? t.retry : '';
      tray.querySelector('.lit')?.classList.remove('lit');
      $('letters').textContent=tray.hidden ? t.tiles : t.session[0] || t.tiles;
      return;
    }
    const shape = thai && hinted && card.a==='หวี' ? 'ใช้สางผมที่พันกัน' : kazakh && hinted && card.a==='қолшатыр' ? 'Бүктесең, таяққа ұқсайды.' : '';
    $('r-note').textContent = [error?t.retry:'',shape,hinted?Riddle.hint(card.a,t.hint,lang,hinted):''].filter(Boolean).join(' ');
  }
  const resetTray = Riddle.tray(guess,tray,$('letters'),()=>card.a,lang,t.undo,note,three ? forms : null);
  function open(today=false) {
    Soli.round?.();
    EndShow.reset();
    if (three) {
      composing=false;
      $('r-summary')?.remove();
      $('seeResult')?.remove();
      $('r-outcome')?.remove();
      tray.hidden=false;
    }
    $('r-answer').hidden = true;
    date = today ? Soli.dealDate() : '';
    card = today ? day() : deck[state.index[state.level]];
    levels.selectedIndex = groupOf(deck.indexOf(card));
    if (!three && memoryOnly && today) {
      state.level = levels.selectedIndex;
      state.index[state.level] = deck.indexOf(card);
    }
    $('day').setAttribute('aria-pressed',String(today));
    $('r-label').textContent = today ? t.daily+(three ? ' · '+t.levels[state.level] : '') : levels.selectedOptions[0].textContent+' · ';
    if (!today) {
      const count = document.createElement('bdi');
      count.dir = 'ltr';
      count.textContent = (1+(deck.indexOf(card)-starts[state.level])/(three?1:2))+' / '+size(state.level);
      $('r-label').append(count);
    }
    $('r-question').textContent = card.q;
    $('r-result').hidden = true;
    $('r-play').hidden = $('hint').disabled = false;
    guess.value = '';
    hinted = 0;
    solved = false;
    note();
    resetTray();
    start = Date.now();
    challenge?.(date);
    if (three && today) {
      const result=dailyResults.get(state.level);
      if (result?.date===date) {
        guess.value=result.value;
        finish(result.seconds,true);
      }
    }
    if (!three && today && state.date===date) finish(state.seconds,true);
    save();
  }
   
  function advance() {
    const i = groupOf(deck.indexOf(card));
    state.index[i] = offset(state.index[i],1);
    save();
  }
  function showResult(seconds,restored) {
    const won=!!seconds, answer=$('r-answer'), panel=$('r-result');
    if (!restored) totals[won?0:1]++;
    if (date) dailyResults.set(state.level,{date,seconds,value:guess.value});
    answer.textContent=won ? (lang==='fa' ? forms().find(a=>Riddle.matches(a,guess.value,lang)) || card.a : guess.value) : card.a;
    const outcome=document.createElement('strong');
    outcome.id='r-outcome';
    outcome.textContent=t.session[won?1:2] || (won ? '✓ ' : '')+card.a;
    panel.firstElementChild.prepend(outcome);
    const see=document.createElement('button'), summary=document.createElement('div');
    see.id='seeResult';
    see.textContent=t.ending.see;
    summary.id='r-summary';
    summary.hidden=true;
    const labels=t.session.length ? t.session.slice(3) : ['✓', $('reveal').textContent];
    labels.forEach((label,i)=>{
      const count=document.createElement('bdi');
      count.dir='ltr';
      count.textContent=totals[i];
      summary.append((i?' · ':'')+label+' ',count);
    });
    see.setAttribute('aria-controls',summary.id);
    see.setAttribute('aria-expanded','false');
    let before;
    see.onclick=()=>{
      if (summary.hidden) before=scrollY;
      summary.hidden=!summary.hidden;
      see.setAttribute('aria-expanded',String(!summary.hidden));
      see.textContent=summary.hidden ? t.ending.see : t.ending.back;
      if (!summary.hidden) summary.scrollIntoView({block:'nearest'});
      else scrollTo(0,before);
    };
    panel.append(see,summary);
    EndShow.review(t,outcome.textContent,{board:answer,anchor:answer,panel,inline:true,plain:true,won:won && !restored});
  }
  function finish(seconds,restored=false) {
    solved = true;
    if (!date) advance();
    $('r-play').hidden = $('hint').disabled = true;
    const answer = $('r-answer');
    answer.hidden = false;
    answer.classList.toggle('right',!!seconds);
    document.querySelector('#r-result .spoken-only').textContent = card.a;
    document.querySelector('#r-result p').textContent = card.why;
    if (three) return showResult(seconds,restored);
    answer.replaceChildren(...Riddle.letters(card.a,lang).map(c=>{
      const tile = document.createElement('span');
      tile.textContent = c;
      return tile;
    }));
    const n = answer.children.length;
    answer.style.setProperty('--n',n<12 ? n : 8);  
    EndShow.review(t,seconds ? '✓ '+card.a : card.a,{
      board:answer,anchor:answer,panel:$('r-result'),inline:true,plain:true,
      won:!!seconds && !restored,short:true});
    if (date) {
      state.date = date;
      state.seconds = seconds;
      save();
      if (memoryOnly) return;
      if (seconds) challenge(date,seconds);
      else Soli.finish('riddles',date);
    }
  }
  $('r-form').onsubmit = e => {
    e.preventDefault();
    if (solved || composing || e.isComposing) return;
    if (three) Soli.moved?.();
    else if (!memoryOnly) Soli.played();
    if ([card.a,...card.also].some(a=>Riddle.matches(a,guess.value,lang))) {
      finish(Math.min(86399,Math.max(1,Math.round((Date.now()-start)/1000))));
    } else { note(true); if (!three && tray.hidden && !nepali && !kazakh && !thai) guess.select(); }
  };
  guess.oninput = () => note();
  $('reveal').onclick = () => { if (!memoryOnly) Soli.played(true); if (!three) Soli.round?.(); finish(0); };
  if (nepali) {
    const village = document.createElement('button');
    village.id = 'village';
    village.textContent = 'गाउँ दिएँ';
    village.onclick = () => {
      finish(0);
      document.querySelector('#r-result p').prepend('गाउँ पाएँ! ');
    };
    $('reveal').before(village);
    village.parentElement.style.flexWrap = 'wrap';
  }
  if (three || nepali || thai) {
     
    guess.addEventListener('beforeinput',e => {
      if (e.isComposing || !e.cancelable || !/^deleteContent(Backward|Forward)$/.test(e.inputType)) return;
      const back = e.inputType==='deleteContentBackward';
      let from = guess.selectionStart, to = guess.selectionEnd;
      if (from===to) {
        if (back) from--;
        else to++;
      }
      let pos = 0;
      for (const part of Riddle.parts(guess.value,lang)) {
        const end = pos+part.length;
        if (pos<from && from<end) from = pos;
        if (pos<to && to<end) to = end;
        pos = end;
      }
      if (from<0 || to>guess.value.length) return;
      e.preventDefault();
      guess.setRangeText('',from,to,'start');
      note();
    });
  }
  $('hint').onclick = () => {
    if (three) {
      if (composing || solved) return;
      if (tray.hidden) $('letters').click();
      note();
      const entered=Riddle.letters(guess.value,lang);
      const common=word=>{
        const parts=Riddle.letters(word,lang);
        let i=0;
        while (i<entered.length && i<parts.length && Riddle.matches(entered[i],parts[i],lang)) i++;
        return i;
      };
      const target=forms().sort((a,b)=>common(b)-common(a))[0];
      const parts=Riddle.letters(target,lang), pos=common(target);
      const source=[...tray.children].find(b=>!b.disabled && b.textContent===parts[pos]) ||
        (pos<entered.length && tray.lastElementChild);
      if (!source) return;
      source.classList.add('lit');
      for (let i=0;i<Math.max(parts.length,entered.length);i++) {
        const slot=document.createElement('i');
        if (i===pos) slot.className='lit';
        $('r-note').append(slot);
      }
      return;
    }
    hinted = memoryOnly ? hinted+1 : 1;
    if (memoryOnly && hinted>=Riddle.letters(card.a,lang).length) $('hint').disabled = true;
    note();
  };
  $('new').onclick = $('again').onclick = () => {
    if (three && date) {
      if (deck[state.index[state.level]]===card) advance();
    } else if (date ? deck[state.index[groupOf(deck.indexOf(card))]]===card : !solved) advance();
    open();
  };
  levels.onchange = () => { state.level=levels.selectedIndex; open(three && !!date); if (three) syncExample(); };
  $('day').onclick = () => open(date !== Soli.dealDate());
  if ($('sheet')) $('sheet').onclick = () => window.print();
  addEventListener('beforeprint',()=>{
    if (three) {
      const label=(date ? t.daily+' · ' : '')+t.levels[state.level];
      for (const title of document.querySelectorAll('#r-print h2,#r-print div b')) {
        title.dataset.base || (title.dataset.base = title.firstChild.textContent);
        title.firstChild.textContent=title.dataset.base+' · '+label;
      }
    }
    document.querySelectorAll('#r-print ol').forEach((list,k)=>{
       
      if (thai) list.style.lineHeight = '1.65';
      list.replaceChildren();
      for (let i=0;i<Number($('r-print').dataset.count);i++) {
        const item = document.createElement('li');
        const r = deck[offset(deck.indexOf(card),i)];
        item.textContent = k?r.a:r.q;
        list.append(item);
      }
    });
  });
  open(memoryOnly || new URLSearchParams(location.search).has('daily'));
  refresh();
})();
