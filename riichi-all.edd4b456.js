 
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
 
 
 
var Riichi = (() => {
  let rand = Math.random;
  const range = n => Array.from({length:n}, (_,i) => i), seats = range(4), kinds = range(34);
  const next = p => (p+1)%4, kind = t => t >> 2, total = a => a.reduce((s,x) => s+x, 0);
  const suit = k => k < 27 ? Math.floor(k/9) : 3, EDGE = kinds.map(k => k > 26 || k%9 === 0 || k%9 === 8);
  const GREEN = [19,20,21,23,25,32], RED = [16,52,88], isRed = (o,t) => !!o.red && RED.includes(t);
  const doraOf = k => k < 27 ? (k%9 === 8 ? k-8 : k+1) : k < 31 ? 27+(k-26)%4 : 31+(k-30)%3;
  const count = tiles => { const c = new Int8Array(34); for (const t of tiles) c[t >> 2]++; return c; };

   
   
  const POW = range(9).map(i => 5**i), memo = [new Map(), new Map()];
  function cost(key, runs) {
    const cache = memo[runs]; let out = cache.get(key);
    if (out) return out;
    let now = new Uint8Array(250).fill(99); now[0] = 0;
    for (let i=0, rest=key; i<(runs ? 9 : 7); i++, rest=Math.floor(rest/5)) {
      const have = rest%5, then = new Uint8Array(250).fill(99);
      for (let s=0; s<250; s++) {
        if (now[s] === 99) continue;
        const a = s%5, b = Math.floor(s/5)%5, m = Math.floor(s/25)%5, h = Math.floor(s/125);
        for (let r=0; r<=(runs && i<7 ? 4-m : 0); r++) for (let t=0; t<2 && m+r+t<5; t++) for (let q=0; q+h<2; q++) {
          const need = a+b+r+3*t+2*q, to = r+5*a+25*(m+r+t)+125*(h+q);
          if (need < 5) then[to] = Math.min(then[to], now[s]+Math.max(0,need-have));
        }
      }
      now = then;
    }
    out = new Uint8Array(10);
    for (let m=0; m<5; m++) { out[m] = now[25*m]; out[m+5] = now[25*m+125]; }
    cache.set(key,out); return out;
  }
  function keysOf(c) { const k = [0,0,0,0]; for (let i=0; i<34; i++) if (c[i]) k[suit(i)] += c[i]*POW[i%9]; return k; }
  const X = new Uint8Array(10), Y = new Uint8Array(10);
  function merge(a, b, out, sets) {
    for (let m=0; m<=sets; m++) {
      let bare = 99, pair = 99;
      for (let j=0; j<=m; j++) {
        bare = Math.min(bare, a[j]+b[m-j]);
        pair = Math.min(pair, a[j+5]+b[m-j], a[j]+b[m-j+5]);
      }
      out[m] = bare; out[m+5] = pair;
    }
  }
  function distance(k, sets) {  
    merge(cost(k[0],1),cost(k[1],1),X,sets); merge(X,cost(k[2],1),Y,sets);
    const z = cost(k[3],0); let best = 99;
    for (let j=0; j<=sets; j++) best = Math.min(best, Y[j+5]+z[sets-j], Y[j]+z[sets-j+5]);
    return best;
  }
   
  function shanten(c, melds=0) {
    const best = distance(keysOf(c),4-melds)-1;
    if (melds) return best;
    let ones = 0, pairs = 0, ends = 0, twin = 0;
    for (let i=0; i<34; i++) if (c[i]) {
      ones++; if (c[i] > 1) pairs++;
      if (EDGE[i]) { ends++; if (c[i] > 1) twin = 1; }
    }
    return Math.min(best, 6-pairs+Math.max(0,7-ones), 13-ends-twin);
  }
  function waits(c, melds=0) {
    if (shanten(c,melds)) return [];
    return kinds.filter(k => { if (c[k] > 3) return false; c[k]++; const won = shanten(c,melds) < 0; c[k]--; return won; });
  }

   
  function readings(c) {
    const out = [], g = [];
    function walk(i, pair) {
      while (i < 34 && !c[i]) i++;
      if (i === 34) { out.push({pair, sets:g.slice()}); return; }
      if (c[i] > 2) { c[i] -= 3; g.push({k:i}); walk(i,pair); g.pop(); c[i] += 3; }
      if (i < 27 && i%9 < 7 && c[i+1] && c[i+2]) {
        c[i]--; c[i+1]--; c[i+2]--; g.push({k:i, run:true}); walk(i,pair); g.pop(); c[i]++; c[i+1]++; c[i+2]++;
      }
    }
    for (const pair of kinds) if (c[pair] > 1) { c[pair] -= 2; walk(0,pair); c[pair] += 2; }
    return out;
  }
  const up = n => Math.ceil(n/100)*100, LIMITS = [[13,8000],[11,6000],[8,4000],[6,3000],[5,2000]];
  const basePoints = (han, fu) => (LIMITS.find(([n]) => han >= n) || [0,Math.min(2000,fu*2**(han+2))])[1];
   
   
  function value(w) {
    const {melds,o} = w, win = kind(w.t), c = count(w.tiles), closed = melds.every(m => !m.open);
    if (shanten(c,melds.length) >= 0) return;
    const all = [...w.tiles, ...melds.flatMap(m => m.tiles)], ks = all.map(kind);
    const honors = ks.some(k => k > 26), suits = new Set(ks.filter(k => k < 27).map(suit)), ends = ks.every(k => EDGE[k]);
    const called = melds.map(m => ({k:Math.min(...m.tiles.map(kind)), run:m.type === 'chi', kan:m.type === 'kan', open:m.open}));
    const luck = [], top = [], found = [];
    if (w.riichi) luck.push([w.riichi > 1 ? 'double' : 'riichi', w.riichi]);
    if (w.ippatsu) luck.push(['ippatsu',1]);
    if (w.tsumo && closed) luck.push(['tsumo',1]);
    if (w.rob) luck.push(['chankan',1]);
    if (w.kan) luck.push(['rinshan',1]); else if (w.last) luck.push([w.tsumo ? 'haitei' : 'houtei',1]);
    if (!ks.some(k => EDGE[k]) && (closed || o.open)) luck.push(['tanyao',1]);
    const flush = suits.size !== 1 ? [] : honors ? [['honitsu',closed ? 3 : 2]] : [['chinitsu',closed ? 6 : 5]];
    const hits = signs => total(signs.map(i => ks.filter(k => k === doraOf(i)).length));
    const bonus = [['dora',hits(w.dora)+(w.doraCount || 0)],['ura',w.riichi ? hits(w.ura || []) : 0],['red',all.filter(t => isRed(o,t)).length]].filter(b => b[1]);
    if (w.first) top.push(w.first);
    if (!suits.size) top.push('tsuuiisou');
    if (ks.every(k => GREEN.includes(k))) top.push('ryuuiisou');
    if (ends && !honors) top.push('chinroutou');
    function add(yaku, parts, more=[]) {
      const limit = [...top,...more];
      if (limit.length) {
        found.push({yaku:limit.map(y => [y,0]), yakuman:limit.length, han:0, fu:0, sum:0, parts:[], base:8000*limit.length});
      } else if (yaku.length) {
        const list = [...yaku,...bonus], han = total(list.map(y => y[1])), sum = total(parts.map(x => x[1]));
        const fu = sum === 25 ? 25 : Math.ceil(sum/10)*10;
        found.push({yaku:list, yakuman:0, han, fu, sum, parts, base:basePoints(han,fu)});
      }
    }
    if (!melds.length) {
      const own = kinds.filter(k => c[k]);
      if (own.length === 13 && ends) add([],[],['kokushi']);
      if (own.length === 7 && own.every(k => c[k] === 2)) add([...luck,['chiitoi',2],...(ends ? [['honroutou',2]] : []),...flush],[['chiitoi',25]]);
    }
    const s = suits.size === 1 && !honors && !melds.length ? 9*[...suits][0] : -1;
    const gates = s >= 0 && c[s] > 2 && c[s+8] > 2 && range(7).every(i => c[s+i+1]);
    for (const {pair,sets} of readings(c)) for (let at=-1; at<sets.length; at++) {
      const g = sets[at];
      if (g ? g.run ? win < g.k || win > g.k+2 : win !== g.k : win !== pair) continue;
       
      const groups = [...sets.map((x,i) => ({...x, open:i === at && !x.run && !w.tsumo})), ...called];
      const wait = !g ? 'tanki' : !g.run ? '' : win === g.k+1 ? 'kanchan' : win === g.k ? g.k%9 === 6 && 'penchan' : g.k%9 === 0 && 'penchan';
      const runs = groups.filter(x => x.run), trips = groups.filter(x => !x.run), has = k => trips.some(x => x.k === k);
      const hidden = trips.filter(x => !x.open).length, kans = trips.filter(x => x.kan).length;
      const worthy = k => k > 30 ? 2 : 2*((k === 27+w.seat)+(k === 27+w.wind));
      const pinfu = closed && runs.length === 4 && !wait && !worthy(pair);
      const parts = [['base',20]];
      if (closed && !w.tsumo) parts.push(['menzen',10]);
      for (const x of trips) parts.push([x.kan ? x.open ? 'minkan' : 'ankan' : x.open ? 'minko' : 'anko',(x.kan ? 8 : 2)*(x.open ? 1 : 2)*(EDGE[x.k] ? 2 : 1),x.k]);
      if (worthy(pair)) parts.push(['pair',worthy(pair),pair]);
      if (wait) parts.push([wait,2]);
      if (w.tsumo && !pinfu) parts.push(['self',2]);
      if (parts.length === 1 && !pinfu) parts.push(['open',10]);
      const yaku = luck.slice();
      if (pinfu) yaku.push(['pinfu',1]);
      if (closed) {
        const twins = new Map(); for (const x of runs) twins.set(x.k,(twins.get(x.k)||0)+1);
        const n = total([...twins.values()].map(x => Math.floor(x/2)));
        if (n) yaku.push(n > 1 ? ['ryanpeikou',3] : ['iipeikou',1]);
      }
      if (has(27+w.seat)) yaku.push(['seat',1,w.seat]);
      if (has(27+w.wind)) yaku.push(['round',1,w.wind]);
      ['haku','hatsu','chun'].forEach((y,i) => { if (has(31+i)) yaku.push([y,1]); });
      const run = k => runs.some(x => x.k === k);
      if (range(9).some(n => run(n) && run(n+9) && run(n+18))) yaku.push(['sanshoku',closed ? 2 : 1]);
      if ([0,9,18].some(n => run(n) && run(n+3) && run(n+6))) yaku.push(['ittsuu',closed ? 2 : 1]);
      if (runs.length && EDGE[pair] && groups.every(x => EDGE[x.k] || x.run && x.k%9 === 6)) yaku.push(honors ? ['chanta',closed ? 2 : 1] : ['junchan',closed ? 3 : 2]);
      if (trips.length === 4) yaku.push(['toitoi',2]);
      if (hidden === 3) yaku.push(['sanankou',2]);
      if (range(9).some(n => has(n) && has(n+9) && has(n+18))) yaku.push(['doukou',2]);
      if (kans === 3) yaku.push(['sankantsu',2]);
      if (ends) yaku.push(['honroutou',2]);
      const dragons = [31,32,33].filter(has).length, winds = [27,28,29,30].filter(has).length, more = [];
      if (dragons === 2 && pair > 30) yaku.push(['shousangen',2]);
      if (hidden === 4) more.push('suuankou');
      if (dragons === 3) more.push('daisangen');
      if (winds === 4) more.push('daisuushii'); else if (winds === 3 && pair > 26 && pair < 31) more.push('shousuushii');
      if (kans === 4) more.push('suukantsu');
      if (gates) more.push('chuuren');
      add([...yaku,...flush],parts,more);
    }
    return found.sort((a,b) => b.base-a.base || b.han-a.han || b.fu-a.fu)[0];
  }

   
  function charge(d, dealer, p, from, base, honba=0) {
    for (const q of from < 0 ? seats.filter(q => q !== p) : [from]) {
      const x = from < 0 ? up(base*(p === dealer || q === dealer ? 2 : 1))+100*honba : up(base*(p === dealer ? 6 : 4))+300*honba;
      d[q] -= x; d[p] += x;
    }
  }
  function start(o={}) {
    return deal({o:{length:0, red:true, open:true, ...o}, first:Math.floor(rand()*4), round:0, honba:0, sticks:0, points:seats.map(() => 25000)});
  }
  function deal({o,first,round,honba,sticks,points}) {
    const wall = range(136);
    for (let i=135; i>0; i--) { const j = Math.floor(rand()*(i+1)); [wall[i],wall[j]] = [wall[j],wall[i]]; }
    const spare = wall.splice(0,4), signs = wall.splice(0,5), under = wall.splice(0,5), dealer = (first+round)%4;
    const S = {o, first, round, honba, sticks, points:points.slice(), dealer, wall, spare, signs, under, shown:1, late:0,
      hand:seats.map(() => wall.splice(-13).sort((a,b) => a-b)), melds:seats.map(() => []), river:seats.map(() => []),
      riichi:[0,0,0,0], quick:[0,0,0,0], miss:[0,0,0,0], pao:[0,0,0,0], still:true, turns:0, turn:dealer, claim:null, result:null};
    draw(S); return S;
  }
  const advance = S => deal({...S, round:S.result.round, honba:S.result.honba});
  function draw(S, kan=false) {  
    const t = kan ? S.spare.pop() : S.wall.pop();
    if (kan) { S.spare.unshift(S.wall.shift()); S.still = false; S.quick = [0,0,0,0]; }
    S.hand[S.turn].push(t);
    Object.assign(S, {phase:'play', claim:null, drawn:t, kan, ban:[]});
  }
  const windOf = S => S.round >> 2, seatOf = (S,p) => (p-S.dealer+4)%4;
  const closed = (S,p) => S.melds[p].every(m => !m.open), kans = (S,p) => S.melds[p].filter(m => m.type === 'kan').length;
  const allKans = S => total(seats.map(p => kans(S,p)));
   
  function worth(S, p, t, tsumo, more={}) {
    return value({tiles:tsumo ? S.hand[p] : [...S.hand[p],t], melds:S.melds[p], t, tsumo, seat:seatOf(S,p), wind:windOf(S), riichi:S.riichi[p],
      ippatsu:S.quick[p], kan:tsumo && S.kan, rob:!tsumo && !!S.claim && S.claim.type !== 'discard', last:!S.wall.length,
      first:tsumo && S.still && !S.river[p].length ? p === S.dealer ? 'tenhou' : 'chiihou' : '',
      dora:S.signs.slice(0,S.shown).map(kind), ura:more.final ? S.under.slice(0,S.shown).map(kind) : [], o:S.o, ...more});
  }
  const ready = (S,p) => waits(count(S.hand[p]),S.melds[p].length);
  const burnt = (S,p,ws=ready(S,p)) => !!S.miss[p] || S.river[p].some(r => ws.includes(kind(r.t)));
   
  function pick(S, p, ks) {
    let out = [[]];
    for (const k of ks) out = out.flatMap(a => {
      const own = S.hand[p].filter(t => kind(t) === k && !a.includes(t));
      return [own.find(t => !isRed(S.o,t)),own.find(t => isRed(S.o,t))].filter(t => t != null).map(t => [...a,t]);
    });
    const seen = new Set();
    return out.filter(a => { const id = a.slice().sort((x,y) => x-y).join(); return !seen.has(id) && seen.add(id); });
  }
   
  function bans(k, ks) {
    if (ks[0] === ks[1]) return [k];
    const low = Math.min(...ks), far = k < low ? k+3 : k > low+1 ? k-3 : -1;
    return far >= 0 && far < 27 && suit(far) === suit(k) ? [k,far] : [k];
  }
  function options(S, p) {
    const out = {}; if (S.result) return out;
    const h = S.hand[p], c = count(h), n = S.melds[p].length;
    if (S.phase === 'play') {
      if (p !== S.turn) return out;
      if (S.drawn >= 0) {
        const k = kind(S.drawn), far = shanten(c,n);
        if (far < 0 && worth(S,p,S.drawn,true)) out.tsumo = true;
        if (S.wall.length && allKans(S) < 4) {
          const ok = kinds.filter(x => c[x] === 4 && (!S.riichi[p] || x === k && calm(c,n,k)) || c[x] && S.melds[p].some(m => m.type === 'pon' && kind(m.t) === x));
          if (ok.length) out.kan = ok;
        }
        if (S.still && !S.river[p].length && kinds.filter(x => c[x] && EDGE[x]).length > 8) out.abort = true;
        if (!S.riichi[p] && closed(S,p) && S.points[p] >= 1000 && S.wall.length > 3 && far < 1) {
          const ok = kinds.filter(x => { if (!c[x]) return false; c[x]--; const s = shanten(c,n); c[x]++; return s === 0; });
          if (ok.length) out.riichi = h.filter(t => ok.includes(kind(t)));
        }
      }
      out.discard = S.riichi[p] ? [S.drawn] : h.filter(t => !S.ban.includes(kind(t)));
      return out;
    }
    const {t,from,type,doom} = S.claim, k = kind(t);
    if (p === from) return out;
    if (c[k] < 4) {
      c[k]++;
      if (shanten(c,n) < 0) {
        const v = worth(S,p,t,false);
        if (v && (type !== 'closed' || v.yaku.some(y => y[0] === 'kokushi')) && !burnt(S,p)) out.ron = true;
      }
      c[k]--;
    }
    if (type !== 'discard' || doom || !S.wall.length || S.riichi[p]) return out;
     
    const free = ks => { const ban = bans(k,ks), left = c.slice(); ks.forEach(x => left[x]--); return kinds.some(x => left[x] > 0 && !ban.includes(x)); };
    if (c[k] > 1 && free([k,k])) out.pon = pick(S,p,[k,k]);
    if (c[k] === 3 && allKans(S) < 4) out.kan = [k];
    if (p === next(from) && k < 27) {
      const ways = [[k-2,k-1],[k-1,k+1],[k+1,k+2]].filter(ks => ks.every(x => x >= 0 && suit(x) === suit(k) && c[x]) && free(ks));
      if (ways.length) out.chi = ways.flatMap(ks => pick(S,p,ks));
    }
    return out;
  }
   
  function calm(c, n, k) {
    const a = c.slice(), b = c.slice(); a[k] = 3; b[k] = 0;
    return String(waits(a,n)) === String(waits(b,n+1));
  }
  const same = (a, b) => a && b && a.length === b.length && a.every(x => b.includes(x));
  function play(S, a, p=S.turn) {
    if (S.result) return false;
    const w = S.claim;
    if (w && (!w.wait.includes(p) || w.got[p])) return false;
    const can = options(S,p), {type} = a;
    if (w) {
      if (type !== 'pass' && !(type === 'ron' ? can.ron : type === 'kan' ? can.kan : can[type]?.some(x => same(x,a.tiles)))) return false;
      w.got[p] = a;
      if (w.wait.every(q => w.got[q])) settle(S);
      return true;
    }
    if (type === 'tsumo' && can.tsumo) finish(S,[p]);
    else if (type === 'abort' && can.abort) close(S,{type:'void', why:'nine', p, stay:true});
    else if (type === 'kan' && can.kan?.includes(a.k)) {
      const own = S.hand[p].filter(t => kind(t) === a.k), added = S.melds[p].some(m => m.type === 'pon' && kind(m.t) === a.k);
      S.hand[p] = S.hand[p].filter(t => kind(t) !== a.k).sort((x,y) => x-y);
      ask(S,{type:added ? 'added' : 'closed', t:own[0], tiles:own, from:p});
    } else if (type === 'discard' && (a.riichi ? can.riichi : can.discard)?.includes(a.t)) {
      const river = S.river[p], first = S.still && !river.length;
      S.hand[p] = S.hand[p].filter(t => t !== a.t).sort((x,y) => x-y);
      river.push({t:a.t, n:++S.turns, ...(a.t === S.drawn ? {cut:1} : {}), ...(a.riichi ? {side:1} : {})});
      S.shown += S.late; S.late = 0;
      if (!S.riichi[p]) S.miss[p] = 0;
      S.quick[p] = 0;
      ask(S,{type:'discard', t:a.t, from:p, riichi:a.riichi ? first ? 2 : 1 : 0});
    } else return false;
    return true;
  }
   
  function ask(S, w) {
    S.phase = 'claim'; S.drawn = -1; S.kan = false;
    const owners = seats.filter(p => kans(S,p)), firsts = seats.map(p => S.river[p].length === 1 ? kind(S.river[p][0].t) : -1);
    const doom = w.type !== 'discard' ? '' : S.still && S.turns === 4 && firsts[0] > 26 && firsts[0] < 31 && firsts.every(k => k === firsts[0]) ? 'winds' :
      w.riichi && seats.every(p => p === w.from || S.riichi[p]) ? 'riichi' : allKans(S) === 4 && owners.length > 1 ? 'kans' : '';
    S.claim = {...w, doom, got:{}, wait:[]};
    S.claim.wait = seats.filter(p => Object.keys(options(S,p)).length);
    if (!S.claim.wait.length) settle(S);
  }
  function settle(S) {
    const w = S.claim, {from,t} = w, k = kind(t), order = [1,2,3].map(i => (from+i)%4), said = x => order.filter(p => w.got[p]?.type === x);
    const rons = said('ron');
    if (rons.length === 3) return close(S,{type:'void', why:'three', stay:true});
    if (rons.length) return finish(S,rons);
    if (w.type !== 'closed') for (const p of order) if (ready(S,p).includes(k)) S.miss[p] = 1;
    if (w.riichi) { S.riichi[from] = w.riichi; S.points[from] -= 1000; S.sticks++; S.quick[from] = 1; }
    if (w.type === 'closed') {
      S.melds[from].push({type:'kan', open:false, tiles:w.tiles, t, from}); S.shown += S.late+1; S.late = 0;
      return draw(S,true);
    }
    if (w.type === 'added') {
      const m = S.melds[from].find(m => m.type === 'pon' && kind(m.t) === k);
      m.type = 'kan'; m.tiles.push(t); m.added = t; S.shown += S.late; S.late = 1;
      return draw(S,true);
    }
    if (w.doom) return close(S,{type:'void', why:w.doom, stay:true});
    const p = [...said('pon'),...said('kan'),...said('chi')][0];
    if (p == null) {
      if (!S.wall.length) return drain(S);
      S.turn = next(from); return draw(S);
    }
    const {type} = w.got[p], tiles = type === 'kan' ? S.hand[p].filter(x => kind(x) === k) : w.got[p].tiles;
    S.river[from].at(-1).gone = 1; S.still = false; S.quick = [0,0,0,0]; S.turn = p;
    S.hand[p] = S.hand[p].filter(x => !tiles.includes(x));
    S.melds[p].push({type, open:true, tiles:[...tiles,t].sort((a,b) => a-b), t, from});
    const sets = S.melds[p].filter(m => m.type !== 'chi').map(m => kind(m.t));
    if (k > 30 && sets.filter(x => x > 30).length === 3) S.pao[p] = {yaku:'daisangen', q:from};
    if (k > 26 && k < 31 && sets.filter(x => x > 26 && x < 31).length === 4) S.pao[p] = {yaku:'daisuushii', q:from};
    if (type === 'kan') { S.late++; return draw(S,true); }
    Object.assign(S, {phase:'play', claim:null, drawn:-1, kan:false, ban:bans(k,tiles.map(kind))});
  }
  function finish(S, winners) {
    const w = S.claim, from = w ? w.from : -1, t = w ? w.t : S.drawn, d = [0,0,0,0];
    const wins = winners.map((p,i) => {
      const v = worth(S,p,t,!w,{final:true}), gain = [0,0,0,0], honba = i ? 0 : S.honba, debt = S.pao[p], owes = debt && debt.q !== from && v.yaku.some(y => y[0] === debt.yaku);
      if (owes) {
         
        const x = p === S.dealer ? 48000 : 32000, half = w ? x/2 : x;
        gain[debt.q] -= half+(w ? 0 : 300*honba); gain[p] += x+300*honba;
        if (w) gain[from] -= half+300*honba;
        if (v.base > 8000) charge(gain,S.dealer,p,from,v.base-8000);
      } else charge(gain,S.dealer,p,from,v.base,honba);
      gain.forEach((x,q) => { d[q] += x; });
      return {p, t, from, v, gain, honba, ...(owes ? {pao:debt.q} : {})};
    });
    const sticks = S.sticks; d[winners[0]] += 1000*sticks; S.sticks = 0;
    close(S,{type:'win', wins, d, sticks, stay:winners.includes(S.dealer)});
  }
  function drain(S) {  
    const tenpai = seats.map(p => ready(S,p).length > 0), n = tenpai.filter(Boolean).length, d = [0,0,0,0];
    const flow = seats.filter(p => S.river[p].length && S.river[p].every(r => !r.gone && EDGE[kind(r.t)]));
    if (flow.length) for (const p of flow) charge(d,S.dealer,p,-1,2000);
    else if (n%4) seats.forEach(p => { d[p] = tenpai[p] ? 3000/n : -3000/(4-n); });
    close(S,{type:'draw', tenpai, flow, d, stay:tenpai[S.dealer]});
  }
  const ranking = S => seats.slice().sort((a,b) => S.points[b]-S.points[a] || (a-S.first+4)%4-(b-S.first+4)%4);
  function close(S, r) {
    const last = S.o.length ? 7 : 3, d = r.d || [0,0,0,0], before = S.points;
    S.points = before.map((x,i) => x+d[i]); S.phase = 'end'; S.claim = null;
    const lead = ranking(S)[0], best = S.points[lead], round = S.round+Number(!r.stay);
     
    const over = Math.min(...S.points) < 0 || (r.stay ? S.round >= last && r.type !== 'void' && lead === S.dealer && best >= 30000 : round > last && (best >= 30000 || round > last+4));
    if (over) { S.points[lead] += 1000*S.sticks; S.sticks = 0; }
    S.result = {...r, d, before, round, honba:r.type === 'win' && !r.stay ? 0 : S.honba+1, over, rank:over ? ranking(S) : null};
  }

   
  function unseen(S, p) {  
    const left = new Int8Array(34).fill(4), see = t => { left[kind(t)]--; };
    S.hand[p].forEach(see); S.signs.slice(0,S.shown).forEach(see);
    for (const q of seats) { for (const r of S.river[q]) if (!r.gone) see(r.t); for (const m of S.melds[q]) m.tiles.forEach(see); }
    if (S.claim && S.claim.type !== 'discard') (S.claim.tiles || [S.claim.t]).forEach(see);
    return left;
  }
  const honorsOf = (S,p) => [31,32,33,27+seatOf(S,p),27+windOf(S)];
   
  function frame(S, p, melds=S.melds[p]) {
    const ks = melds.flatMap(m => m.tiles.map(kind)), yaku = honorsOf(S,p), suits = [...new Set(ks.filter(k => k < 27).map(suit))];
    return {n:melds.length, closed:melds.every(m => !m.open), yaku, suits, simple:S.o.open && !ks.some(k => EDGE[k]), trips:melds.every(m => m.type !== 'chi'),
      sets:total(melds.map(m => m.type === 'chi' ? 0 : yaku.filter(y => y === kind(m.t)).length)), tiles:melds.flatMap(m => m.tiles), han:0};
  }
   
  function far(c, x, left) {
    x.han = 0;
    if (x.closed) return shanten(c,x.n);
    const sets = 4-x.n, k = keysOf(c); let best = 9;
    const take = (s, han) => { if (s < best || s === best && han > x.han) { best = s; x.han = han; } };
    const own = x.sets+x.yaku.filter(y => c[y] > 2).length;
    if (own) take(distance(k,sets)-1,own);
    else if (sets) for (const y of new Set(x.yaku)) if (c[y] === 2 && left[y] > 0) {
      k[3] -= 2*POW[y-27]; take(distance(k,sets-1),x.yaku.filter(z => z === y).length); k[3] += 2*POW[y-27];
    }
    if (x.simple) take(distance([0,1,2].map(s => k[s]-c[9*s]-c[9*s+8]*POW[8]).concat(0),sets)-1,1);
    if (x.suits.length < 2) {
      const s = x.suits.length ? x.suits[0] : [0,1,2].sort((a,b) => k[b]%4-k[a]%4)[0];
      take(distance([0,1,2].map(i => i === s ? k[i] : 0).concat(k[3]),sets)-1,2+own);
    }
    if (x.trips) {
      const a = Array.from(c).sort((p,q) => q-p); let need = Math.max(0,2-a[sets]);
      for (let i=0; i<sets; i++) need += Math.max(0,3-a[i]);
      take(need-1,2+own);
    }
    return best;
  }
  function gain(c, x, left, s) {  
    let n = 0;
    for (let k=0; k<34; k++) if (left[k] > 0 && c[k] < 4) { c[k]++; if (far(c,x,left) < s) n += left[k]; c[k]--; }
    return n;
  }
   
  function risk(S, q, k, left) {
    const river = S.river[q], since = (S.riichi[q] ? river.find(r => r.side) : river.at(-1))?.n || 0;
    const safe = x => river.some(r => kind(r.t) === x) || S.river.some(a => a.some(r => r.n > since && kind(r.t) === x));
    if (safe(k)) return 0;
    if (k > 26) return [.1,1,3,5][Math.min(3,left[k])];
    const n = k%9, at = i => n+i >= 0 && n+i < 9 ? left[k+i] : 0; let out = Math.min(1,left[k]/2);
    for (const i of [-1,1]) if (at(i) && at(2*i)) out += n+3*i >= 0 && n+3*i < 9 ? safe(k+3*i) ? 0 : 5.5 : 1;
    if (at(-1) && at(1)) out += 1.2;
    return out;
  }
   
  function threats(S, p) {
    return seats.filter(q => q !== p).map(q => {
      const turn = S.river[q].length, open = S.melds[q].filter(m => m.open), boss = q === S.dealer ? 1.5 : 1;
      if (S.riichi[q]) return [q,1,6000*boss];
      const doras = open.flatMap(m => m.tiles).filter(t => isRed(S.o,t) || S.signs.slice(0,S.shown).some(i => doraOf(kind(i)) === kind(t))).length;
      const likely = open.length ? Math.min(.95,[0,.02,.1,.35,.95][open.length]+turn/18*[0,.25,.5,.6,0][open.length]) : Math.max(0,turn-9)*.012;
      return [q,likely,(open.length ? 1800+1800*doras : 4500)*boss];
    });
  }
  const POINTS = [700,1300,2600,5000,7700,8000,12000,12000,16000,16000,16000,24000,24000,32000];
  const points = (han, boss) => { const h = Math.min(13,Math.max(0,han)), i = Math.floor(h); return (POINTS[i]+(h-i)*((POINTS[i+1] || 32000)-POINTS[i]))*(boss ? 1.5 : 1); };
   
  function guess(S, c, x, reds, tune=TUNE) {
    const signs = S.signs.slice(0,S.shown).map(t => doraOf(kind(t)));
    let han = reds+total(signs.map(d => c[d]+x.tiles.filter(t => kind(t) === d).length))+x.tiles.filter(t => isRed(S.o,t)).length;
    if (!x.closed) return han+x.han+tune.open;
    let ends = 0, most = 0; const per = [0,0,0,0];
    for (let k=0; k<34; k++) { if (EDGE[k]) ends += c[k]; per[suit(k)] += c[k]; }
    for (const s of [0,1,2]) most = Math.max(most,per[s]);
    for (const y of x.yaku) han += c[y] > 2 ? 1 : c[y] > 1 ? .4 : 0;
    return han+tune.closed+(ends === 0 ? 1 : ends === 1 ? .6 : ends < 4 ? .2 : 0)+(most+per[3] > 12 ? 3 : most+per[3] > 11 ? 1 : 0);
  }
   
   
  const CLOSED = [[.12,1.18,5,1.03,0],[-1.38,.6,12,1.54,1.27],[-2.58,.81,24,2.63,0],[-3.8,.78,40,4.46,0],[-5,1.2,60,6,0]];
  const OPEN = [[.11,.97,5,1.01,0],[-.99,.62,12,1.87,.7],[-1.84,.73,24,2.29,0],[-3.4,1,40,4.5,0],[-5,1,60,6,0]], ALARM = [-.25,-.4,-.7,-1.2,-2];
  function chance(s, n, good, turns, closed, alarm) {
    if (n <= 0 || turns < 1) return 0;
    const [a,b,usual,c,d] = (closed ? CLOSED : OPEN)[Math.min(4,s)];
    return 1/(1+Math.exp(-(a+b*Math.log(n/usual)+c*Math.log(turns/10)+d*Math.log(Math.max(.5,good)/5)+(alarm ? ALARM[Math.min(4,s)] : 0)-Math.max(0,s-4))));
  }
   
   
  const TUNE = {keep:8, push:.042, call:.8, open:.3, closed:2.8, draw:1200, risky:3};
   
  function rate(S, p, x, allowed, level, tune=TUNE) {
    const h = S.hand[p], c = count(h), left = unseen(S,p), turns = Math.floor(S.wall.length/4), boss = p === S.dealer;
    const foes = threats(S,p), alarm = foes.some(f => S.riichi[f[0]]), reds = h.filter(t => isRed(S.o,t)).length, signs = S.signs.slice(0,S.shown).map(t => doraOf(kind(t)));
    const danger = k => total(foes.map(([q,likely,pay]) => likely*pay*risk(S,q,k,left)/100))*(signs.includes(k) ? 1.4 : 1);
    const list = [];
    for (const k of new Set(allowed.map(kind))) {
      const own = allowed.filter(t => kind(t) === k), t = own.find(a => !isRed(S.o,a)) ?? own[0];
      c[k]--; list.push({t, k, s:far(c,x,left), red:isRed(S.o,t)}); c[k]++;
    }
    const least = Math.min(...list.map(a => a.s));
    for (const a of list) {
      const {k} = a; c[k]--;
      a.n = a.s < least+(level > 2 && alarm ? 2 : 1) ? gain(c,x,left,a.s) : 0;
      far(c,x,left);
      const num = k < 27, n = k%9, base = num ? Math.min(n,8-n,3)*1.1+1 : x.yaku.includes(k) ? left[k] > 1 ? 2.4 : .8 : left[k] ? .4 : 0;
      a.keep = base+(signs.some(d => d === k) ? 3 : num && signs.some(d => suit(d) === suit(k) && Math.abs(d-k) < 3) ? 1 : 0)+(a.red ? 4 : 0);
      a.han = guess(S,c,x,reds-Number(a.red),tune); a.risk = danger(k); c[k]++;
    }
    if (level < 3) return list.sort((a,b) => a.s-b.s || b.n-a.n || a.keep-b.keep);
    for (const a of list) {
      c[a.k]--;
      const pay = points(a.han,boss);
      if (a.s === 0) {
         
        const tiles = h.filter(t => t !== a.t), melds = S.melds[p], ws = waits(c,x.n).filter(k => left[k] > 0), live = total(ws.map(k => left[k]));
        const furiten = ws.some(k => k === a.k || S.river[p].some(r => kind(r.t) === k));
        const mean = more => {
          let sum = 0, can = 0;
          for (const k of ws) {
            const v = value({tiles:[...tiles,4*k+3], melds, t:4*k+3, tsumo:false, seat:seatOf(S,p), wind:windOf(S), riichi:0, dora:S.signs.slice(0,S.shown).map(kind), ura:[], o:S.o, ...more});
            if (v) { sum += left[k]*v.base*(!more.riichi ? 1 : v.base < 1000 ? 1.8 : v.base < 2000 ? 1.5 : 1.2); can += left[k]; }
          }
          return [can ? sum/can*(boss ? 6 : 4) : 0,can];
        };
        const [quiet,can] = mean({}), self = mean({tsumo:true})[0], calm = quiet ? (quiet*2+self)/3 : self;
        a.ev = chance(0,furiten ? live*.45 : can+.45*(live-can),5,turns,x.closed,alarm)*calm;
        if (x.closed && S.points[p] >= 1000 && S.wall.length > 3 && live) {
          const win = chance(0,furiten ? live*.45 : live,5,turns,true,alarm), loud = win*mean({riichi:1})[0]-1000*(1-win);
          if (loud > a.ev) { a.ev = loud; a.riichi = true; }
        }
      } else if (a.s === 1 && a.n) {
         
        let sum = 0;
        for (let k=0; k<34; k++) if (left[k] > 0 && c[k] < 4) {
          c[k]++;
          if (far(c,x,left) === 0) {
            let top = 0; left[k]--;
            for (let e=0; e<34; e++) if (c[e]) { c[e]--; if (far(c,x,left) === 0) top = Math.max(top,gain(c,x,left,0)); c[e]++; }
            left[k]++; sum += left[k]*top;
          }
          c[k]--;
        }
        a.ev = chance(1,a.n,sum/a.n,turns,x.closed,alarm)*pay;
      } else a.ev = chance(a.s,a.n,5,turns,x.closed,alarm)*pay;
       
      const ahead = total(foes.map(([,likely,pay]) => likely > .3 ? likely*pay : 0))*tune.push*(a.s ? Math.min(turns,3) : Math.min(turns*.5,tune.risky));
       
      if (a.s < 2) a.ev += tune.draw*Math.exp(-turns/6)*(a.s ? 1-(1-Math.min(.9,a.n/75))**turns : 1);
      a.value = Math.max(a.ev-ahead,0);
      a.score = a.value-a.risk-a.keep*tune.keep*(a.value ? 1 : .2);
      c[a.k]++;
    }
    return list.sort((a,b) => b.score-a.score);
  }
   
   
  function novice(S, p, can) {
    const h = S.hand[p], c = count(h), n = S.melds[p].length;
    const fits = k => {  
      const at = i => k < 27 && k%9+i >= 0 && k%9+i < 9 ? c[k+i] : 0;
      if (c[k] > 2 || at(1) && at(2) || at(-1) && at(1) || at(-1) && at(-2)) return 6;
      return Math.max(c[k] > 1 ? 3 : 0,at(-1) || at(1) ? 2.5 : at(-2) || at(2) ? 1.5 : 0)+(EDGE[k] ? 0 : .5);
    };
    if (S.phase === 'claim') {
      const k = kind(S.claim.t), s = shanten(c,n), ways = [...(can.pon || []).map(tiles => ({type:'pon',tiles})),...(can.chi || []).map(tiles => ({type:'chi',tiles}))];
      const a = ways[Math.floor(rand()*ways.length)];
      if (!a || rand() > (a.type === 'pon' ? .5 : .3)) return {type:'pass'};
      a.tiles.forEach(t => c[kind(t)]--);
      return shanten(c,n+1) < s ? a : {type:'pass'};
    }
    if (S.riichi[p]) return {type:'discard', t:S.drawn};
    if (can.abort) return {type:'abort'};
    const ready = can.discard.filter(t => { c[kind(t)]--; const s = shanten(c,n); c[kind(t)]++; return s === 0; });
    const pool = ready.length && rand() < .8 ? ready : can.discard, mood = kinds.map(k => fits(k)+rand()*1.5);
    const t = pool.reduce((a,b) => mood[kind(b)] < mood[kind(a)] || kind(a) === kind(b) && isRed(S.o,a) ? b : a);  
    return {type:'discard', t, ...(can.riichi?.includes(t) && rand() < .6 ? {riichi:true} : {})};
  }
  function choose(S, p=S.turn, level=2, tune=TUNE) {
    const can = options(S,p), h = S.hand[p];
    if (can.tsumo) return {type:'tsumo'};
    if (can.ron) return {type:'ron'};
    if (level === 1) return novice(S,p,can);
    const x = frame(S,p), left = unseen(S,p), c = count(h), alarm = seats.some(q => q !== p && S.riichi[q]);
    if (S.phase === 'claim') {
      const {t} = S.claim, k = kind(t), ways = [...(can.pon || []).map(tiles => ({type:'pon',tiles})),...(can.chi || []).map(tiles => ({type:'chi',tiles}))];
      if (!ways.length) return {type:'pass'};
      const s = far(c,x,left), n = gain(c,x,left,s), han = guess(S,c,x,h.filter(t => isRed(S.o,t)).length,tune);
      const turns = Math.floor(S.wall.length/4), boss = p === S.dealer;
      let top = null, now = level > 2 ? chance(s,n,5,turns,x.closed,alarm)*points(han,boss)*tune.call : s;
      for (const a of ways) {
        const meld = {type:a.type, open:true, tiles:[...a.tiles,t], t}, T = {...S, phase:'play', hand:S.hand.map((b,q) => q === p ? h.filter(x => !a.tiles.includes(x)) : b), melds:S.melds.map((b,q) => q === p ? [...b,meld] : b)};
        const y = frame(T,p), ban = bans(k,a.tiles.map(kind)), best = rate(T,p,y,T.hand[p].filter(t => !ban.includes(kind(t))),level,tune)[0];
        if (!best || best.s >= s && level < 3 || best.s > s) continue;
        if (level < 3) {
           
          if (alarm && best.s || !(y.sets || y.simple && best.s < 2 || best.s === 0) || best.s > 2) continue;
          if (best.s < now) { now = best.s; top = a; }
        } else if (best.score > now && !(alarm && best.s)) { now = best.score; top = a; }
      }
      return top || {type:'pass'};
    }
    if (S.riichi[p]) return can.kan ? {type:'kan', k:can.kan[0]} : {type:'discard', t:S.drawn};
    const edges = kinds.filter(k => c[k] && EDGE[k]).length;
    if (can.abort && edges < 11) return {type:'abort'};
    const list = rate(S,p,x,can.discard,level,tune), best = list[0];
    if (can.kan && !alarm) for (const k of can.kan) {
      const b = c.slice(), mine = c[k] === 4; b[k] = 0;
      const y = {...x, n:x.n+Number(mine), tiles:mine ? [...x.tiles,...h.filter(t => kind(t) === k)] : x.tiles};
      if (mine && far(b,y,left) <= best.s && (best.s < 3 || level === 2) || !mine && best.s < 2 && far(b,x,left) <= best.s) return {type:'kan',k};
    }
    if (level === 2) {
       
      const passed = k => seats.every(q => q === p || !S.riichi[q] || !risk(S,q,k,left));
      const slip = !alarm && best.s > 0 && rand() < .22 ? list.filter(a => a.s === best.s)[1+Math.floor(rand()*2)] : null;  
      const pick = alarm && best.s > 0 && list.find(a => passed(a.k)) || slip || best;
      return {type:'discard', t:pick.t, ...(can.riichi?.includes(pick.t) && pick.n ? {riichi:true} : {})};
    }
    return {type:'discard', t:best.t, ...(best.riichi && can.riichi?.includes(best.t) ? {riichi:true} : {})};
  }
   
  const player = Levels.wrap('riichi', choose, () => rand());
  return {choose:player, rate, frame, unseen, risk, start, deal, advance, play, options, value, worth, waits, shanten, ready, burnt, readings, count, kind, suit, isRed, doraOf, seatOf, windOf, ranking, closed, charge, basePoints,
    EDGE, random:f => rand = f};
})();
if (typeof module !== 'undefined') module.exports = Riichi;
 
 
var RiichiHands = (() => {
  const examples = {
    riichi:'123m 567s 789p 444m 22s',
    tsumo:'234s 567m 777p 123p 44z',
    pinfu:'123m 456m 678p 99s 345s',
    yakuhai:'234m 678p 345s 88s p777z',
    tanyao:'234m 567m 345p 678s 55s',
    ippatsu:'234p 666s 789m 234s 11p',
    iipeikou:'234m 234m 567p 123s 99s',
    haitei:'345s 666m 123p 789s 22z',
    houtei:'555p 123s 789m 678s 33z',
    rinshan:'234s 123m 666p 22z a9999m',
    chankan:'345m 123s 789p 44z 456s',
    sanshoku:'345m 345p 345s 789m 22p',
    chiitoi:'22m 55m 77p 99p 33s 44z 66z',
    ittsuu:'123p 456p 789p 345m 88s',
    toitoi:'888s 333z 77p 555p p222m',
    sanankou:'333m 777p 555s 234s 99m',
    chanta:'123m 789p 123s 444z 99s',
    double:'123m 456p 333s 678s 44p',
    shousangen:'555z 666z 77z 234m 789s',
    honroutou:'111m 999p 444z 99s p111s',
    doukou:'222m 222p 222s 567s 88m',
    sankantsu:'123p 99s k2222m k6666p k8888s',
    honitsu:'123s 456s 888s 222z 77z',
    junchan:'123m 789m 123p 999s 11s',
    ryanpeikou:'234m 234m 678p 678p 55s',
    chinitsu:'123p 345p 567p 888p 99p',
    suuankou:'222m 444p 777s 333z 55p',
    daisangen:'555z 666z 777z 234p 99s',
    kokushi:'19m 19p 19s 1234567z 7z',
    shousuushii:'111z 222z 333z 44z 567m',
    daisuushii:'111z 222z 333z 55m p444z',
    tsuuiisou:'111z 222z 555z 77z p666z',
    ryuuiisou:'234s 234s 666s 888s 66z',
    chinroutou:'111m 999m 111p 11s p999s',
    chuuren:'111p 234p 567p 8999p 5p',
    suukantsu:'55p k1111m k4444p k7777s k2222z',
    tenhou:'234m 345p 789p 222s 11z',
    chiihou:'567m 111p 678s 333z 55m'
  };
  const labels = {c:'chi',p:'pon',k:'kan',a:'kan'};
  function parse(text, options={}) {
    const used = new Set(), tiles = [], melds = [], groups = [];
    for (const token of text.split(' ')) {
      const prefix = labels[token[0]] ? token[0] : '', s = 'mpsz'.indexOf(token.at(-1));
      const group = [...token.slice(prefix.length,-1)].map(n => {
        const k = 9*s+(+n || 5)-1, five = s < 3 && k%9 === 4;
        const t = [1,2,3,0].map(i=>4*k+i).find(t=>!used.has(t) && (five && !(t%4)) === (n==='0'));
        if (t == null || k>33 || s<0) throw Error(token);
        used.add(t);
        return t;
      });
      if (prefix) melds.push({type:labels[prefix],open:prefix!=='a',tiles:group,t:group[0],from:3});
      else tiles.push(...group);
      groups.push(group);
    }
    return {tiles,groups,melds,t:tiles.at(-1),o:{open:true,red:true},seat:1,wind:0,dora:[],...options};
  }
  function example(id) {
    return parse(examples[id],{riichi:id==='double'?2:+['riichi','ippatsu'].includes(id),
      ippatsu:id==='ippatsu', tsumo:['tsumo','haitei','rinshan','suuankou','tenhou','chiihou'].includes(id),
      last:['haitei','houtei'].includes(id),kan:id==='rinshan',rob:id==='chankan',
      first:['tenhou','chiihou'].includes(id)?id:'', seat:id==='tenhou'?0:1});
  }
  return {examples,example,parse};
})();
if (typeof module !== 'undefined') module.exports = RiichiHands;
 
 
var RiichiPractice = (() => {
  function deal(R,H,id,rules) {
    const w=H.example(id), S=R.start({...rules,open:true});
    const pool=[...S.wall,...S.signs,...S.under,...S.spare,...S.hand.flat()];
    const remove=t=>{ const i=pool.indexOf(t); if(i<0) throw Error(id); return pool.splice(i,1)[0]; };
    const take=test=>remove(pool.find(t=>test(R.kind(t))));
    w.tiles.forEach(remove);
    w.melds.forEach(m=>m.tiles.forEach(remove));
     
    const turns=id==='haitei'?61:id==='houtei'?62:id==='chiihou'?1:
      id==='tenhou'||id==='double'?0:4;
    S.first=S.dealer=(4-turns%4)%4;
    S.turn=0;
    S.melds[0]=w.melds;
    const opening=[], hand=w.tiles.slice();
    const fill=[];
    const occupied=new Set([...w.tiles,...w.melds.flatMap(m=>m.tiles)].map(R.kind));
    const junk=()=>{
      const t=take(k=>!occupied.has(k) && (k>=27 || R.EDGE[k] || id==='kokushi'));
      occupied.add(R.kind(t)); fill.push(t);
    };
    if (w.kan) {
       
      const m=S.melds[0].pop();
      hand.push(...m.tiles.slice(0,3));
      const win=hand.splice(w.tiles.length-1,1)[0];
      opening.push(null,null,null,m.tiles[3]);
      S.spare=[pool.shift(),pool.shift(),pool.shift(),win];
      junk();
    } else if (!w.first) {
      const win=hand.pop();
      junk();
      if (w.rob) {
        const tiles=Array.from({length:3},()=>take(k=>k===R.kind(win)));
        S.melds[1].push({type:'pon',tiles,open:true,t:tiles[0],from:3});
        opening.push(win);
      } else {
        if (!['double','suukantsu'].includes(id)) {
          const missing=hand.splice(hand.findIndex(t=>R.kind(t)!==R.kind(win)),1)[0];
          opening.push(null,null,null,missing);
          junk();
        }
        opening.push(null,null);
        if (id!=='houtei') opening.push(null);
        opening.push(win);
      }
    }
     
    const waits=R.waits(R.count(w.tiles.slice(0,-1)),w.melds.length);
    const draws=opening.map(t=>t??take(k=>!waits.includes(k)));
    if (!w.kan) S.spare=pool.splice(0,4);
    S.hand[0]=hand.concat(fill);
    S.drawn=S.hand[0].at(-1);
    S.hand[0].sort((a,b)=>a-b);
    S.still=!S.melds.some(a=>a.length);
    S.shown=1+S.melds[0].filter(m=>m.type==='kan').length;
     
    for(let i=0;i<turns;i++){
      const p=(S.dealer+i)%4;
      S.river[p].push({t:p?pool.pop():take(k=>!waits.includes(k)),n:++S.turns});
    }
    for(const m of S.melds.flat()) if(m.open) S.river[m.from].push({t:m.t,n:++S.turns,gone:1});
    for(let p=1;p<4;p++) S.hand[p]=pool.splice(0,13-3*S.melds[p].length).sort((a,b)=>a-b);
    S.signs=pool.splice(0,5);
    S.under=pool.splice(0,5);
    S.wall=pool.concat(draws.reverse());
    S.practice={id,until:S.turns+opening.length};
    return S;
  }
  function move(R,S,p,level) {
    const lesson=S.practice;
    if (lesson && S.turns<=lesson.until) {
      if (S.claim) return {type:'pass'};
      if (S.drawn>=0) {
        if (lesson.id==='chankan' && p===1 && R.options(S,p).kan?.includes(R.kind(S.drawn)))
          return {type:'kan',k:R.kind(S.drawn)};
        return {type:'discard',t:S.drawn};
      }
    }
    return R.choose(S,p,level);
  }
  return {deal,move};
})();
if (typeof module !== 'undefined') module.exports = RiichiPractice;
 
(() => {
  const $ = id => document.getElementById(id), cfg = JSON.parse($('cfg').textContent), T = cfg.t, R = Riichi, OPTS = cfg.options;
  const board = $('board'), end = $('end'), KEY = 'solicards-riichi', RKEY = KEY+'-rules', root = document.documentElement, lang = root.lang;
  const defaults=T.names.slice();
  const seats=EndShow.boardSeats(T,()=>defaults,()=>{
    T.names=defaults.map((v,p)=>seats.name(p,v));
    render();
    if (S.result) report();
  });
  T.names=defaults.map((v,p)=>seats.name(p,v));
  const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches, wide = matchMedia('(min-width: 900px), (min-width: 640px) and (max-height: 500px)');  
  const read = (key, def) => { try { return JSON.parse(Soli.store.getItem(key)) ?? def; } catch { return def; } };
  const write = (key, v) => { try { Soli.store.setItem(key, JSON.stringify(v)); } catch {   } };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
  const fill = (s, ...a) => a.reduce((x,v) => x.replace('{}',v), s), num = n => n.toLocaleString(lang), signed = n => (n > 0 ? '+' : n < 0 ? '−' : '')+num(Math.abs(n));
  const rules = {...Object.fromEntries(OPTS.map(o => [o.id,o.def])), ...read(RKEY,{})};
   
  const sets = {calls:true, auto:false, sort:true, help:true, one:false, row:false, marks:lang === 'en', ...read(KEY+'-set',{})};
  let S, order = [], picked = -1, over = -1, aim = false, waiting = null, note = '', timer, mouse = false, level = read(KEY+'-opt',2), noteTimer, asked = 0, shown = '', acted = 0;

  board.innerHTML = `<div id="rm-table">${[2,1,3,0].map(p => `<div class="rm-side s${p}"></div>`).join('')}<div id="rm-mid"></div>${[0,1,2,3].map(p => `<div class="rm-say s${p}"></div>`).join('')}</div>
<div id="rm-acts"></div><div id="rm-tip" aria-live="polite"></div><div id="rm-turn" role="status"></div><div id="rm-hand"></div><div id="rm-set"></div>`;
  end.classList.add('rmEnd'); end.querySelector('.fan').remove();
  const say = [...board.querySelectorAll('.rm-say')], side = p => board.querySelector('.rm-side.s'+p);

   
  const place = t => R.isRed(S.o,t) ? [[16,52,88].indexOf(t),4] : [R.kind(t)%9,Math.floor(R.kind(t)/9)];
  const label = t => { const k = R.kind(t); return k > 26 ? T.honors[k-27] : (R.isRed(S.o,t) ? T.redName : '')+fill(T.suits[R.suit(k)],k%9+1); };
  const mark = t => { const k = R.kind(t); return k < 27 ? k%9+1 : 'ESWN'[k-27] || ''; };
  const tile = (t, extra='') => {
    if (t == null) return '<i class="rm-t back"></i>';
    const [x,y] = place(t);
    return `<i class="rm-t ${extra}" role="img" aria-label="${esc(label(t))}" data-m="${mark(t)}" style="--x:${x};--y:${y}"></i>`;
  };
  const face = k => 4*k+3, row = ts => `<span class="rm-row">${ts.map(t => tile(t)).join('')}</span>`;  
  function meld(p, m) {
    if (!m.open) { const a = m.tiles.slice().sort((x,y) => R.isRed(S.o,y)-R.isRed(S.o,x)); return `<span>${tile(null)}${tile(a[0])}${tile(a[1])}${tile(null)}</span>`; }
     
    const from = (m.from-p+4)%4, rest = m.tiles.filter(t => t !== m.t && t !== m.added).map(t => tile(t));
    rest.splice(from === 3 ? 0 : from === 2 ? 1 : rest.length,0,m.added != null ? `<b class="two">${tile(m.added,'lay')}${tile(m.t,'lay')}</b>` : tile(m.t,'lay'));
    return `<span>${rest.join('')}</span>`;
  }
  function river(p) {
    let turned = false;
    const latest=S.river[p].at(-1);
    const all = S.river[p].map(r => {
      if (r.side) turned = true;
      const lay = turned && !r.gone; if (lay) turned = false;
      return tile(r.t,[lay && 'lay', r.gone && 'gone', r.cut && 'cut', r===latest && (p || r.n===S.turns) && !r.gone && 'new'].filter(Boolean).join(' '));
    });
    return [all.slice(0,6),all.slice(6,12),all.slice(12)].map(a => `<div>${a.join('')}</div>`).join('');
  }
  const mine = () => !S.result && S.phase === 'play' && S.turn === 0;
  let drag = null;
  const fresh = () => mine() ? S.drawn : -1;
  function arrange() {
    const h = S.hand[0], f = fresh();
    if (sets.sort) order = h.filter(t => t !== f).sort((a,b) => a-b);
    else { order = order.filter(t => h.includes(t) && t !== f); for (const t of h) if (t !== f && !order.includes(t)) order.push(t); }
  }
  const save = () => !S.practice && write(KEY,{S,order});

   
  function outlook(hand) {
    const c = R.count(hand), n = S.melds[0].length, ws = R.waits(c,n);
    if (!ws.length) return {away:Math.max(1,R.shanten(c,n))};
    const left = R.unseen(S,0), gone = S.river[0].map(r => R.kind(r.t)), thrown = S.hand[0].filter(t => !hand.includes(t)).map(R.kind);
    const U = {...S, claim:null, hand:[hand,...S.hand.slice(1)]}, loud = S.riichi[0] || aim;
    const noRon = loud ? [] : ws.filter(k => !R.worth(U,0,face(k),false));
    return {ws, noRon, left:ws.reduce((a,k) => a+Math.max(0,left[k]),0), burnt:S.miss[0] && (!mine() || S.riichi[0]) || ws.some(k => gone.includes(k) || mine() && thrown.includes(k)),
      bare:noRon.length === ws.length, closed:R.closed(S,0)};
  }
  function told(o) {
    if (!o.ws) return esc(fill(o.away > 1 ? T.away : T.away1 || T.away,o.away));
    return `<b>${esc(T.tenpai)}</b> ${esc(T.waits)} ${row(o.ws.map(face))} ${esc(fill(T.left,o.left))}${o.burnt ? ` <em>${esc(T.furiten)}</em>` : o.bare ? ` <em>${esc(o.closed ? T.bareClosed : T.bare)}</em>` : o.noRon.length ? ` <em>${esc(T.noRon)} ${row(o.noRon.map(face))}</em>` : ''}`;
  }
  const without = t => S.hand[0].filter(x => x !== t);
  function tip() {
    if (note) return esc(note);
    if (S.result) return '';
    if (waiting) {
      const can = R.options(S,0);
      return `<span>${esc(fill(T.from,T.names[S.claim.from]))} ${row([S.claim.t])}</span>${can.ron || !sets.help ? '' : `<span>${told(outlook(S.hand[0]))}</span>`}`;
    }
    if (mine()) {
      const can = R.options(S,0), t = picked >= 0 ? picked : over;
      if (can.tsumo) return '';
      if (aim && t < 0) return esc(T.aim);
      if (S.riichi[0]) return sets.help ? told(outlook(without(S.drawn))) : '';
      if (t >= 0 && S.hand[0].includes(t) && can.discard.includes(t) && sets.help) return `<span>${esc(T.cut).replace('{}',row([t]))} ${told(outlook(without(t)))}</span>`;
      if (!sets.help) return '';
      const s = R.shanten(R.count(S.hand[0]),S.melds[0].length);
      return s > 0 ? esc(fill(s > 1 ? T.away : T.away1 || T.away,s)) : esc(can.riichi ? T.canRiichi : T.canTenpai);
    }
    return sets.help ? told(outlook(S.hand[0])) : '';
  }
  const button = (a, text, cls='') => `<button type="button" data-a="${a}" class="${cls}">${text}</button>`;
  function acts() {
    if (S.result) return '';
    const can = R.options(S,0), out = [];
    if (waiting) {
      if (can.ron) out.push(button('ron',T.ron,'win'));
      if (sets.calls) {
        const few = can.chi?.length > 1 || can.pon?.length > 1;
        (can.pon || []).forEach((ts,i) => out.push(button('pon'+i,T.pon+(can.pon.length > 1 ? row(ts) : ''))));
        if (can.kan) out.push(button('kan',T.kan));
        (can.chi || []).forEach((ts,i) => out.push(button('chi'+i,T.chi+(few ? row(ts.slice().sort((a,b) => a-b)) : ''))));
      }
      out.push(button('pass',T.skip,'no'));
    } else if (mine()) {
      if (can.tsumo) out.push(button('tsumo',T.tsumo,'win'));
      if (can.riichi) out.push(button('riichi',aim ? T.cancel : T.riichi,aim ? 'no' : 'gold'));
      (aim ? [] : can.kan || []).forEach(k => out.push(button('kan'+k,T.kan+(can.kan.length > 1 || S.riichi[0] ? row([face(k)]) : ''))));
      if (can.abort && !aim) out.push(button('abort',T.abort,'no'));
      if (S.riichi[0] && (can.kan || can.tsumo)) out.push(button('go',T.skip,'no'));
    }
    return out.join('');
  }
  function render() {
    if (!S) return;
    const f = fresh(), can = mine() ? R.options(S,0) : {}, doras = S.signs.slice(0,S.shown).map(t => R.doraOf(R.kind(t)));
    const shine = t => doras.includes(R.kind(t)) || R.isRed(S.o,t), now = S.claim ? S.claim.from : S.turn;
    for (const p of [0,1,2,3]) {
      side(p).innerHTML = `<div class="rm-river">${river(p)}</div><div class="rm-melds">${S.melds[p].map(m => meld(p,m)).join('')}</div>${S.riichi[p] ? '<div class="rm-stick"></div>' : ''}${p ? `<div class="rm-back${p !== 2 && spare >= 14 ? ' out' : S.river[p].length > 12 ? ' full' : ''}">${S.hand[p].map(() => '<i></i>').join('')}</div>` : ''}`;
    }
    $('rm-mid').innerHTML = [0,1,2,3].map(p => `<div class="rm-pl p${p}${p === now && !S.result ? ' on' : ''}" title="${esc(T.names[p])}"><b${p === S.dealer ? ' class="boss"' : ''}>${T.winds[R.seatOf(S,p)]}</b><span>${num(S.points[p])}</span></div>`).join('')+
      `<div class="rm-now"><strong>${esc(round())}</strong><small>${[S.honba && fill(T.honba,S.honba), S.sticks && fill(T.sticks,S.sticks)].filter(Boolean).map(esc).join(' ')}</small><div title="${esc(T.dora)}" class="rm-dora">${S.signs.slice(0,S.shown).map(t => tile(t)).join('')}</div><small>${esc(fill(T.wall,S.wall.length))}</small></div>`;
    const buttons = acts();
    if (buttons && buttons !== shown) asked = performance.now();
    shown = buttons;
    $('rm-acts').innerHTML = buttons; $('rm-tip').innerHTML = tip();
    const dim = t => aim ? !can.riichi.includes(t) : mine() && !S.riichi[0] && !can.discard.includes(t) || S.riichi[0] && mine() && t !== f;
    const piece = t => `<button type="button" class="rm-b${t === picked ? ' up' : ''}${dim(t) ? ' no' : ''}${shine(t) ? ' dora' : ''}${t === f ? ' fresh' : ''}" data-t="${t}" aria-label="${esc(label(t))}">${tile(t)}</button>`;
    const hand = $('rm-hand'), two = (wide.matches ? innerHeight <= 500 : !sets.row) && order.length > 6;
    hand.classList.toggle('two',two); hand.classList.toggle('manual',!sets.sort); hand.style.setProperty('--n',two ? 7 : order.length+(f >= 0 || !mine() ? 1.35 : .01));
     
     
    if (!drag?.b) hand.innerHTML = order.map(piece).join('')+(f >= 0 ? piece(f) : '');
    else drag.changed = true;
    $('rm-set').innerHTML = [['calls',T.calls,sets.calls],['auto',T.autoWin,sets.auto],['sort',T.sort,sets.sort],['help',T.help,sets.help]]
      .map(([k,text,on]) => `<button type="button" data-s="${k}" aria-pressed="${on}">${esc(text)} ${T.switchState[+on]}</button>`).join('');
    $('scoreline').innerHTML = `<button type="button" id="rm-list">${esc(T.list)}</button><span>${esc(S.practice ? (lang==='ja'?'練習　':'Practice · ')+T.yaku[S.practice.id] : [T.length[S.o.length],S.o.red ? T.redOn : T.redOff,S.o.open ? T.openOn : T.openOff].join(T.dot))}</span>`;
     
    const free = mine() && !(S.riichi[0] && !can.tsumo && !can.kan) && !(can.tsumo && sets.auto);
    $('rm-turn').textContent = S.result || buttons || aim || can.tsumo ? '' :
      free ? T.discardNow : T.wait+' · '+T.names[now];
    $('hint').disabled = !(free || waiting);
    Computer.free(free || !!waiting || !!S.result,free || !!waiting);
    board.classList.toggle('marks',sets.marks);
     
    board.dataset.turn = !S.result && (free || waiting) ? 'me' : '';
  }
  const round = () => fill(T.round,(T.roundWinds || T.winds)[R.windOf(S)],S.round%4+1);
   
  let spare = 0;  
  function size() {
    const big = wide.matches, w = board.clientWidth, top = board.getBoundingClientRect().top+scrollY, view = Soli.height();
     
    const flat = big && innerHeight <= 500, discards = Math.min(392, innerHeight-14, w-316);
    const hand = flat ? Math.min(48,(w-Math.max(294,discards)-30)/7.4) : big ? Math.min(58,(w-40)/14.5) : sets.row ? w/14.45 : Math.min(58,(w-12)/7.04);
    const rows = big || sets.row ? 1 : 2, rest = rows*(hand*1.3333+10)+(flat ? 22 : big ? 14+12+30+28 : 46+28+28+40), room = view-rest;
     
    const least = w*(document.body.classList.contains('embed') ? .86 : .97);
     
    const controls = big ? 0 : Math.max(0, top - $('new').getBoundingClientRect().top - scrollY + 4);
    const ring = flat ? Math.max(294,discards) : big ? Math.max(390,Math.min(790,room-top)) : Math.min(w, Math.max(308,room-top >= least ? room-top : room-controls));
    const unit = Math.floor((ring-(big && !flat ? 40 : 14))/14);
    for (const [k,v] of Object.entries({tw:unit, hw:hand.toFixed(1), mw:Math.round(unit*.77)})) board.style.setProperty('--'+k,v+'px');
    spare = big ? 0 : Math.floor((w-$('rm-table').offsetWidth)/2); board.style.setProperty('--out',spare-unit*.42-3+'px');  
  }

  function shout(p, text) {
    const e = say[p]; e.textContent = text; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on');
    clearTimeout(e.timer); e.timer = setTimeout(() => e.classList.remove('on'),1100);
  }
  const later = (f, ms) => { Computer.cancel(timer); timer = Computer.next(f,ms,true); };
  const calls = () => S.melds.map(m => m.length+m.filter(x => x.added != null).length), pause = {at:0};
   
  function go(moves) {
    const before = calls(), was = S.claim;
    for (const [p,a] of moves) {
      if (!R.play(S,a,p)) throw Error('refused '+JSON.stringify([p,a]));
      if (a.riichi) { shout(p,T.riichi); pause.at = 550; }
    }
    calls().forEach((n,p) => { if (n > before[p]) { const m = S.melds[p].at(-1); shout(p,m.type === 'kan' || was?.type === 'added' ? T.kan : T[m.type]); pause.at = 600; } });
    if (S.result?.type === 'win') for (const w of S.result.wins) shout(w.p,w.from < 0 ? T.tsumo : T.ron);
    if (moves.some(([p]) => !p)) { Soli.played(); picked = -1; aim = false; }
    waiting = null; note = ''; over = -1; arrange(); save(); render(); step();
  }
  function step() {
    Computer.cancel(timer);
    const extra = pause.at; pause.at = 0;
    if (S.result) { timer = setTimeout(report,760); return; }
    if (S.claim) {
      const said = S.claim.wait.filter(p => p).map(p => [p,RiichiPractice.move(R,S,p,level)]), called = said.some(([,a]) => a.type !== 'pass');
      let answer = null;
      if (S.claim.wait.includes(0)) {
        const can = R.options(S,0), ron = said.some(([,a]) => a.type === 'ron'), first = said.some(([,a]) => a.type === 'pon' || a.type === 'kan');
        if (can.ron) answer = sets.auto ? {type:'ron'} : null;
        else if (!sets.calls || ron || first && !can.pon && !can.kan) answer = {type:'pass'};
        if (!answer) { waiting = said; return render(); }
        said.push([0,answer]);
      }
      if (called || answer?.type === 'ron') later(() => go(said),450); else go(said);
      return;
    }
    if (S.turn) {
      const move = () => go([[S.turn,RiichiPractice.move(R,S,S.turn,level)]]);
      timer = Computer.next(move,520+extra);
      return;
    }
    const can = R.options(S,0);
    if (can.tsumo && sets.auto) return later(() => go([[0,{type:'tsumo'}]]),500);
    if (S.riichi[0] && !can.tsumo && !can.kan) return later(() => go([[0,{type:'discard',t:S.drawn}]]),620);
    render();
  }
  function speak(text) { note = text; $('rm-tip').innerHTML = esc(text); clearTimeout(noteTimer); noteTimer = setTimeout(() => { note = ''; if (S && !S.result) $('rm-tip').innerHTML = tip(); },2600); }
  function throwOut(t) {
    const can = R.options(S,0);
    if (!(aim ? can.riichi : can.discard)?.includes(t)) return speak(S.riichi[0] ? T.locked : aim ? T.notReady : T.swap);
    go([[0,{type:'discard', t, ...(aim ? {riichi:true} : {})}]]);
  }
  function act(a) {
    const can = R.options(S,0), i = +a.replace(/\D/g,'') || 0, type = a.replace(/\d/g,'');
    if (waiting) {
      const answer = type === 'pon' || type === 'chi' ? {type,tiles:can[type][i]} : {type};
      return go([...waiting,[0,answer]]);
    }
    if (!mine()) return;
    if (type === 'riichi') { aim = !aim; picked = -1; return render(); }
    if (type === 'go') return throwOut(S.drawn);
    go([[0,type === 'kan' ? {type,k:i} : {type}]]);
  }
  function deal(game) {
    Computer.reset(); Computer.forget(); Computer.cancel(timer); S = game; picked = over = -1; aim = false; waiting = null; note = ''; order = [];
    EndShow.reset(); $('winningTiles')?.remove();
    end.hidden = true; board.closest('.desk').inert = false; arrange(); save(); size(); render(); later(step,500);
  }

   
  function money(w) {
    const {v,p,from} = w, boss = p === S.dealer, up = n => Math.ceil(n/100)*100;
    if (from >= 0) return fill(T.points,num(up(v.base*(boss ? 6 : 4))));
    return boss ? fill(T.all,num(up(v.base*2))) : fill(T.split,num(up(v.base)),num(up(v.base*2)));
  }
  const yakuName = ([y,,w]) => T.yaku[y]+(w != null ? ` ${T.winds[w]}` : '');
  function winner(w) {
    const {v} = w, hand = S.hand[w.p].filter(t => t !== w.t), limit = v.yakuman ? v.yakuman > 1 ? fill(T.times,v.yakuman) : T.limits[5] : v.han > 12 ? T.counted : T.limits[v.base >= 6000 ? 4 : v.base >= 4000 ? 3 : v.base >= 3000 ? 2 : v.base >= 2000 ? 1 : 0];
    const line = (a, b) => `<li><span>${a}</span><b>${b}</b></li>`;
    const fu = v.parts.map(([f,n,k]) => line(esc(T.fu[f])+(k != null ? ' '+tile(face(k)) : ''),fill(T.fuUnit,n))).join('');
    const round = v.sum ? line(esc(v.fu === v.sum ? T.sum : fill(T.rounded,v.sum)),fill(T.fuUnit,v.fu)) : '';
    return `<section class="rm-win"><p>${esc(w.from < 0 ? fill(T.byTsumo[w.p ? 1 : 0],T.names[w.p]) : w.p ? fill(T.byRon[1],T.names[w.p],seats.name(w.from,(T.others || T.names)[w.from])) : fill(T.byRon[0],T.names[w.from]))}</p>
<div class="rm-show">${hand.map(t => tile(t)).join('')}<span class="rm-melds">${S.melds[w.p].map(m => meld(w.p,m)).join('')}</span><span class="rm-last">${tile(w.t)}</span></div>
<div class="rm-lists"><ul>${v.yaku.map(y => line(esc(yakuName(y)),v.yakuman ? '' : fill(T.hanUnit,y[1]))).join('')}</ul>${fu ? `<ul>${fu}${round}</ul>` : ''}</div>
<p class="rm-sum">${v.yakuman ? '' : `<span>${esc(fill(T.hanfu,v.fu,v.han))}</span>`}${limit ? `<em>${esc(limit)}</em>` : ''}<strong>${esc(money(w))}</strong></p>${w.pao != null ? `<p class="rm-small">${esc(fill(T.pao,T.names[w.pao]))}</p>` : ''}</section>`;
  }
  const signs = () => {
    const ura = S.result.wins.some(w => S.riichi[w.p]);
    return `<div class="rm-signs"><span>${esc(T.dora)} ${row(S.signs.slice(0,S.shown))}</span>${ura ? `<span>${esc(T.ura)} ${row(S.under.slice(0,S.shown))}</span>` : ''}</div>`;
  };
  const table = (d, after) => `<table class="rm-pay"><tbody>${[0,1,2,3].map(p => `<tr${p ? '' : ' class="me"'}><td>${T.winds[R.seatOf(S,p)]}</td><th>${esc(T.names[p])}</th><td class="${d[p] > 0 ? 'plus' : d[p] < 0 ? 'minus' : ''}">${d[p] ? signed(d[p]) : ''}</td><td>${num(after[p])}</td></tr>`).join('')}</tbody></table>`;
  function report() {
    $('winningTiles')?.remove();
    const r = S.result, after = r.before.map((x,i) => x+r.d[i]);
    let body = '';
    $('endh').textContent = r.type === 'win' ? r.wins[0].from < 0 ? T.tsumo : T.ron : r.type === 'draw' ? r.flow.length ? T.nagashi : T.draw : T.voids[r.why][0];
    if (r.type === 'win') body = r.wins.map(winner).join('')+signs();
    else if (r.type === 'draw') {
      body = `<p>${esc(r.flow.length ? fill(T.flowed,r.flow.map(p => T.names[p]).join(T.and)) : r.tenpai.every(Boolean) ? T.allReady : r.tenpai.some(Boolean) ? T.drawNote : T.allNoten)}</p>`+[0,1,2,3].filter(p => r.tenpai[p]).map(p =>
        `<section class="rm-win"><p><b>${esc(T.names[p])}</b> ${esc(T.tenpai)} ${row(R.ready(S,p).map(face))}</p><div class="rm-show">${S.hand[p].map(t => tile(t)).join('')}<span class="rm-melds">${S.melds[p].map(m => meld(p,m)).join('')}</span></div></section>`).join('');
    } else body = `<p>${esc(T.voids[r.why][1])}</p>`;
    const extra = [r.type === 'win' && r.wins[0].honba && fill(T.honba,r.wins[0].honba), r.sticks && fill(T.sticks,r.sticks)].filter(Boolean).join(T.dot);
    $('endb').innerHTML = body+table(r.d,after)+(extra ? `<p class="rm-small">${esc(extra)}</p>` : '');
    $('endgo').textContent = r.over ? T.final : T.next;
    $('endgo').onclick = () => r.over ? final() : deal(R.advance(S));
    if (S.practice) {
      $('endgo').textContent = lang==='ja'?'もう一度練習する':'Try this hand again';
      $('endgo').onclick = practice;
    }
     
    const line = r.type === 'win' ? [] : [$('endh').textContent];
    if (r.type === 'draw') line.push($('endb').querySelector('p').textContent);
    if (r.type === 'win') {
      const tiles = document.createElement('div');
      tiles.id = 'winningTiles';
      for (const w of r.wins) line.push(T.names[w.p]+' '+signed(r.d[w.p]),T[w.from < 0 ? 'tsumo' : 'ron'],w.v.yaku.map(yakuName).join(T.dot));
      for (const hand of $('endb').querySelectorAll('.rm-show')) tiles.append(hand.cloneNode(true));
      board.after(tiles);
    }
    Soli.told?.(r.wins?.some(w=>w.p===0));
    EndShow.review(T,line.join(T.dot),{anchor:$('winningTiles') || board,won:r.over?r.rank[0]===0:r.wins?.some(w=>w.p===0),short:!r.over});
  }
  function countPlace() {
    const {rank} = S.result, log = read(KEY+'-log',[0,0,0,0]);
    if (!S.counted) { S.counted = true; log[rank.indexOf(0)]++; write(KEY+'-log',log); save(); }
    return log;
  }
  function final() {
    const {rank} = S.result, log = countPlace();
    $('endh').textContent = rank[0] ? fill(T.place,rank.indexOf(0)+1) : T.won;
    $('endb').innerHTML = `<table class="rm-pay rm-rank"><tbody>${rank.map((p,i) => `<tr${p ? '' : ' class="me"'}><td>${i+1}</td><th>${esc(T.names[p])}</th><td>${num(S.points[p])}</td></tr>`).join('')}</tbody></table><p class="rm-small">${esc(T.log)} ${log.map((n,i) => `<span>${esc(fill(T.place,i+1))} ${num(n)}</span>`).join(' ')}</p>`;
    const ready = performance.now() + 400;
    $('endgo').textContent = T.again;
    $('endgo').onclick = () => { if (performance.now() >= ready) deal(R.start(rules)); };
    open();
  }
  function open() { end.hidden = false; $('endb').scrollTop = end.scrollTop = 0; board.closest('.desk').inert = true; $('endgo').focus({preventScroll:true}); }

   
  addEventListener('pointerdown',e => { mouse = e.pointerType === 'mouse'; },true);
  board.addEventListener('click',e => {
    const b = e.target.closest('button'); if (!b || !S || S.result) return;
     
    const finger = !mouse, now = performance.now();
    if (b.dataset.a) { if (!finger || now-asked > 220) { acted = now; act(b.dataset.a); } return; }
    if (b.dataset.s) {
      if (finger && now-acted < 450) return;
      const k = b.dataset.s;
      sets[k] = !sets[k]; write(KEY+'-set',sets); arrange(); render();
       
      if (waiting && (k === 'calls' || k === 'auto')) { waiting = null; step(); } else if (k === 'auto' && mine()) step();
      return;
    }
    const t = +b.dataset.t; if (drag?.moved && e.detail) return;
    if (mine() && sets.auto && R.options(S,0).tsumo) return;
    if (mine() && (mouse || !e.detail || sets.one || picked === t)) return throwOut(t);
    picked = picked === t ? -1 : t; note = ''; render();
  });
  board.addEventListener('pointerover',e => {
    if (e.pointerType !== 'mouse' || !mine()) return;
    const t = +(e.target.closest('.rm-b')?.dataset.t ?? -1);
    if (t !== over) { over = t; note = ''; $('rm-tip').innerHTML = tip(); }
  });
   
  const hand = $('rm-hand');
  hand.addEventListener('pointerdown',e => {
    if (!e.isPrimary || e.button) return;
    drag = null;
    if (sets.sort) return;
    const b = e.target.closest('.rm-b');
    if (!b || +b.dataset.t === fresh()) return;
    drag = {id:e.pointerId, b, t:+b.dataset.t, x:e.clientX, y:e.clientY};
    b.setPointerCapture(e.pointerId);
  });
  function follow(e) {
    if (drag?.id !== e.pointerId) return;
    const dx = e.clientX-drag.x, dy = e.clientY-drag.y;
    if (!drag.moved && Math.hypot(dx,dy) < 8) return;
    drag.moved = true; drag.b.classList.add('moving'); Soli.liftPiece(drag.b,dx,dy,e);
  }
  addEventListener('pointermove',follow);
  addEventListener('pointerup',e => {
    if (drag?.id !== e.pointerId) return;
    follow(e);
    if (!drag.moved) {
      const changed = drag.changed;
      drag = null;
      if (changed) render();
      return;
    }
    const {b,t} = drag, rect = b.getBoundingClientRect();
    b.style.pointerEvents = 'none';
     
    drag = {moved:true};
    const to = document.elementFromPoint(e.clientX,e.clientY)?.closest('.rm-b')?.dataset.t, at = order.indexOf(+to), from = order.indexOf(t);
    if (at >= 0 && from >= 0) { order.splice(from,1); order.splice(at,0,t); save(); }
    render();
    Soli.land(hand.querySelector('[data-t="'+t+'"]'),rect);
  });
  addEventListener('pointercancel',e => { if (drag?.id === e.pointerId) { drag = null; render(); } });

  $('hint').onclick = () => {
    const words = $('rm-tip').innerHTML, a = R.choose(S,0,3), hit = sel => { const b = board.querySelector(sel); b?.classList.add('suggest'); };
    if (mine()) {
      aim = a.type === 'discard' && !!a.riichi;
      if (a.type !== 'discard') render();
    }
    if (a.type === 'discard') {
       
      picked = a.t; render(); hit(`[data-t="${a.t}"]`); $('rm-tip').innerHTML = words;
      if (a.riichi) Soli.speak(T.hintRiichi);
      return;
    }
    const can = R.options(S,0), i = a.tiles ? can[a.type].findIndex(x => x.every(t => a.tiles.includes(t))) : '';
    hit(a.type === 'pass' ? '[data-a=pass]' : `[data-a="${a.type}${a.type === 'kan' && !waiting ? a.k : i}"]`);
  };
  $('scoreline').onclick = e => { if (e.target.closest('#rm-list')) list(); };
  let sure;
  $('new').onclick = () => {
    if (S?.practice) return location.assign(location.pathname);
    if (S?.result?.over) countPlace();
    if (!S || S.result?.over || !S.turns && !S.round && !S.honba) return deal(R.start(rules));
    if (!sure) {
      sure = document.createElement('dialog'); sure.className = 'sure'; sure.setAttribute('aria-label',T.sure);
      sure.innerHTML = `<p>${esc(T.sure)}</p><div><button type="button">${esc(T.keep)}</button><button type="button" class="go">${esc(T.neu)}</button></div>`;
      sure.onclick = e => { if (e.target === sure || e.target.closest('button')) sure.close(); if (e.target.closest('.go')) deal(R.start(rules)); };
      document.body.append(sure);
    }
    sure.showModal();
  };
   
  let box;
  function list() {
    if (!box) {
      box = document.createElement('dialog'); box.className = 'rules rm-yaku-box';
      box.append(document.querySelector('.rm-yaku').cloneNode(true));
      const b = document.createElement('button'); b.type = 'button'; b.className = 'done'; b.textContent = T.done; box.append(b);
      box.onclick = e => { if (e.target === box || e.target === b) box.close(); };
      document.body.append(box);
    }
    box.showModal(); box.scrollTop = 0;
  }
  const pick = $('opt'); pick.value = String(level); if (pick.selectedIndex < 0) { pick.value = '2'; level = 2; }
  pick.onchange = () => { level = Number(pick.value); write(KEY+'-opt',level); };
  const panel = $('rulesBox');
  const fillRules = () => { panel.innerHTML = `<h2>${esc(T.rules)}</h2>${OPTS.map(o => o.values ? `<label class="opt"><span>${esc(o.label)}${o.note ? `<small>${esc(o.note)}</small>` : ''}</span><select data-o="${o.id}">${o.values.map((v,i) => `<option value="${v}"${String(rules[o.id]) === String(v) ? ' selected' : ''}>${esc(o.names?.[i] ?? v)}</option>`).join('')}</select></label>` : `<label class="opt"><input type="checkbox" data-o="${o.id}"${rules[o.id] ? ' checked' : ''}> <span>${esc(o.label)}${o.note ? `<small>${esc(o.note)}</small>` : ''}</span></label>`).join('')}<p class="note">${esc(T.rulesNote)}</p><button type="button" class="done">${esc(T.done)}</button>`; };
  $('rules').onclick = () => { fillRules(); seats.edit(panel); panel.showModal(); };
  panel.addEventListener('click',e => { if (e.target === panel || e.target.closest('.done')) panel.close(); });
  panel.addEventListener('change',e => { const o = e.target.dataset.o; if (!o) return; rules[o] = e.target.type === 'checkbox' ? e.target.checked : Number(e.target.value); write(RKEY,rules); });

  const look = {table:'green', tiles:'green', ...read('solicards-look',{})};
  const paint = () => { for (const k in look) root.dataset[k] = look[k]; }; paint();
  const sty = $('sty'); sty.classList.add('rmStyle');
  sty.innerHTML = `<div>${['green','blue','wine','night'].map(x => `<button type="button" class="sw sw-table" data-k="table" data-v="${x}" aria-label="${esc(T.styles[x])}"></button>`).join('')}</div>
<div>${['green','blue','bamboo'].map(x => `<button type="button" class="sw sw-tiles" data-k="tiles" data-v="${x}" aria-label="${esc(T.styles[x+'Tile'])}"></button>`).join('')}</div>${['marks','row','one'].map(k => `<label class="rm-${k}"><input type="checkbox" data-k="${k}"> ${esc(T.looks[k])}</label>`).join('')}`;
  sty.addEventListener('click',e => {
    if (e.target === sty) return sty.close();
    const b = e.target.closest('button[data-k]'); if (!b) return;
    look[b.dataset.k] = b.dataset.v; write('solicards-look',look); paint();
  });
  sty.addEventListener('change',e => { const k = e.target.dataset.k; if (!k) return; sets[k] = e.target.checked; write(KEY+'-set',sets); size(); render(); });
  $('style').onclick = () => { for (const i of sty.querySelectorAll('input[data-k]')) i.checked = sets[i.dataset.k]; sty.showModal(); };

  let width = innerWidth;
  addEventListener('resize',() => { if (innerWidth !== width || wide.matches) { width = innerWidth; size(); render(); } });
  const target = new URLSearchParams(location.search).get('practice');
  function practice() {
    sets.auto = false;
    deal(RiichiPractice.deal(R,RiichiHands,target,rules));
  }
  Computer.undo(() => S,was => {
    Computer.cancel(timer); EndShow.reset(); $('winningTiles')?.remove();
    end.hidden = true; board.closest('.desk').inert = false;
    if (S.counted) { const log = read(KEY+'-log',[0,0,0,0]); log[S.result.rank.indexOf(0)]--; write(KEY+'-log',log); }  
    S = was; picked = over = -1; aim = false; waiting = null; note = '';
    arrange(); save(); size(); render(); step();
  });
  const saved = read(KEY);
  Soli.round?.(saved?.S?.turns);
  if (Object.hasOwn(RiichiHands.examples,target)) practice();
  else if (saved?.S?.hand) { ({S,order} = saved); arrange(); size(); render(); later(step,350); } else deal(R.start(rules));
  document.fonts.ready.then(size);
})();
