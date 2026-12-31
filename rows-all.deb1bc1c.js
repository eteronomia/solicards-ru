 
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
 
var Rows = (() => {
  function start(g, lang, o = {}) {
    const rev = g === 'reversi', n = o.size || (rev ? 8 : 15), d = n+2, c = d*(n/2|0)+(n/2|0);
    const b = Array(d*d).fill(-1), cells = [];
    for (let y = 1; y <= n; y++) for (let x = 1; x <= n; x++) { cells.push(y*d+x); b[y*d+x] = 0; }
    if (rev) { b[c] = b[c+d+1] = 2; b[c+1] = b[c+d] = 1; }
    const dirs = [1,d,d-1,d+1];
    return { g, lang, o, rev, n, d, b, cells, dirs, rays:dirs.concat(dirs.map(v => -v)), left:n*n-(rev ? 4 : 0),
      caro:lang === 'vi', exact:['vi','ko','en'].includes(lang), limit:lang === 'ko' || (lang === 'ja' && !!o.limit),
      turn:1, last:0, pass:0, winner:null, line:[] };
  }

   
   
  const WIN = 1e7;
  function shape(s,i,p,line) {
    const {b,dirs,exact,caro} = s;
    let score = 0, threes = 0, fours = 0, ends = 0;
    for (const v of dirs) {
      let a = i-v, z = i+v;
      while (b[a] === p) a -= v;
      while (b[z] === p) z += v;
      const len = (z-a)/v-1, l = !b[a], r = !b[z];
      if (len >= 5) {
        if ((!exact || len === 5) && (!caro || l || r)) {
          if (line) for (let j = a+v; j < z; j += v) line.push(j);
          return WIN;
        }
        continue;
      }
      if (!l && !r) continue;
       
      let open = false, straight = false;
      for (let side = 0; side < 2; side++) {
        const step = side ? v : -v, gap = side ? z : a, other = side ? a : z;
        if (b[gap]) continue;
        let j = gap+step;
        while (b[j] === p) j += step;
        const span = len + (j-gap)/step;
        if (span >= 5 && (!exact || span === 5) && (!caro || !b[other] || !b[j])) {
          ends++;
          if (len !== 4 || !straight) fours++;
          straight = len === 4;
        } else if (span === 4 && !b[j] && !b[other] &&
          (!exact || (b[j+step] !== p && b[other-step] !== p))) open = true;
        score += span === 4 ? 42 : span === 3 ? 9 : 1;
      }
      if (open) threes++;
      score += len*len;
    }
    if (s.limit && (p === 1 || s.lang === 'ko') && (threes > 1 || (s.lang === 'ja' && fours > 1))) return -1;
    return score + (ends > 1 ? 500000 : fours && threes ? 80000 : threes > 1 ? 30000 : fours ? 3000 : threes ? 1400 : 0);
  }

   
  function flips(s,i,p,out,ray,choices) {
    const b = s.b;
    let count = 0;
    for (const v of s.rays) {
      if (ray!=null && ray!==v) continue;
      let j = i+v;
      if (b[j] !== 3-p) continue;
      do j += v; while (b[j] === 3-p);
      if (b[j] !== p) continue;
      if (choices) { choices.push(i+v); continue; }
      if (!out) return 1;
      while ((j -= v) !== i) { out.push(j); count++; }
    }
    return count;
  }
  function lines(s,i,p=s.turn) {
    const choices=[];
    if (s.rev && s.o.single && s.b[i]===0) flips(s,i,p,null,null,choices);
    return choices;
  }
  function legal(s,i,p = s.turn) {
    if (Array.isArray(i)) return s.winner==null && i.length===2 && Number.isInteger(i[0]) && lines(s,i[0],p).includes(i[1]);
    if (!Number.isInteger(i)) return false;
    return s.winner == null && s.b[i] === 0 && (s.rev ? !!flips(s,i,p) : !s.limit || shape(s,i,p) >= 0);
  }
  const any = s => s.cells.some(i => legal(s,i));
  function count(s) {
    const n = [0,0,0];
    for (const i of s.cells) n[s.b[i]]++;
    if (s.rev && s.lang === 'ja' && s.winner) n[s.winner] += n[0];
    return n;
  }
  function play(s,i) {
    if (!legal(s,i)) return false;
    const p = s.turn, selected=Array.isArray(i);
    if (selected) { const [at,adjacent]=i; i=at; s.flipped=[adjacent]; }
    if (s.rev) {
      const f = [];
      if (s.o.single && !selected && lines(s,i).length!==1) return false;
      flips(s,i,p,f,selected?s.flipped[0]-i:null);
      if (s.o.single) s.flipped=f;
      for (const j of f) s.b[j] = p;
    } else if (shape(s,i,p,s.line) === WIN) s.winner = p;
    s.b[i] = p; s.last = i; s.left--; s.pass = 0;
    if (s.winner) return true;
    s.turn = 3-p;
    if (!any(s)) {
      s.turn = p;
      if (s.rev && any(s)) s.pass = 3-p;
      else {
        const [,a,b] = count(s);
        s.winner = !s.rev || a === b ? 0 : a > b ? 1 : 2;
      }
    }
    return true;
  }

  function candidates(s,p) {
    const m = [], b = s.b;
    for (const i of s.cells) {
      if (b[i]) continue;
      let near = false;
      for (const v of s.rays) if (b[i+v] > 0) { near = true; break; }
      if (!near) continue;
      const a = shape(s,i,p), h = shape(s,i,3-p);
      if (a >= 0 || h >= 0) m.push({i,a,h});
    }
    return m;
  }
   
   
  function force(s,p,m,depth,budget) {
    for (const x of m) {
      if (x.a < 3000) continue;
      if (x.a === WIN) return x.i;
      if (performance.now() > budget.until) break;
      s.b[x.i] = p;
      const next = candidates(s,p), wins = next.filter(y => y.a === WIN);
      let ok = false;
      if (wins.length && !next.some(y => y.h === WIN)) {
        const y = wins[0];
        ok = wins.length > 1 || y.h < 0;
        if (!ok && depth > 1) {
          s.b[y.i] = 3-p;
          ok = !!force(s,p,candidates(s,p),depth-1,budget);
          s.b[y.i] = 0;
        }
      }
      s.b[x.i] = 0;
      if (ok) return x.i;
    }
    return 0;
  }
   
  const plain = ({b,d},i,p) => [1,-1,d,-d].some(v => [1,2,3,4].every(k => b[i+k*v] === p));
   
   
  function gomoku(s,level,rand) {
    const p = s.turn, c = (s.b.length-1)/2;
    if (!s.last && s.left === s.n*s.n) return c;
    const m = candidates(s,p), own = m.filter(x => x.a >= 0);
    if (!own.length) return s.cells.find(i => legal(s,i));
    const win = own.find(x => x.a === WIN);
    if (win) return win.i;
    const looks = level > 1 || rand() < .7, blocks = own.filter(x => x.h === WIN);
    const block = looks ? blocks[0] : blocks.find(x => plain(s,x.i,3-p));
    if (block) return block.i;
    if (level >= 3) {
      const budget = {until:performance.now()+(level===4?420:52)};
      for (const d of [1,3,7,s.left]) {
        const move = force(s,p,m,d,budget);
        if (move) return move;
      }
      const enemy = m.map(({i,a,h}) => ({i,a:h,h:a}));
      for (const d of [1,3,7,s.left]) {
        const j = force(s,3-p,enemy,d,budget);
        if (j && legal(s,j)) return j;
      }
    }
    if (level===4) {
       
       
      const until=performance.now()+360;
      let pick, expired=false;
      function search(side,depth,alpha,beta,ply) {
        const list=ply ? candidates(s,side) : m;
        let blocks=0, threat, attack=0, defence=0;
        for (const x of list) {
          if (x.a===WIN) return WIN-ply;
          if (x.h===WIN) { blocks++; threat=x; }
          attack=Math.max(attack,x.a);
          defence=Math.max(defence,x.h);
        }
        if (blocks>1 || threat && threat.a<0) return ply+1-WIN;
        if (!blocks && attack>=500000) return WIN-ply-2;
        if (ply>=12 || depth<=0 && !blocks) return attack-.72*defence;
        const moves=blocks ? [threat] : list.filter(x=>x.a>=0)
          .sort((a,b)=>b.a+.91*b.h-a.a-.91*a.h).slice(0,ply ? 6 : 10);
        let best=-Infinity;
        for (const x of moves) {
          if (performance.now()>until) { expired=true; return 0; }
          s.b[x.i]=side;
          const score=-search(3-side,depth-1,-beta,-alpha,ply+1);
          s.b[x.i]=0;
          if (expired) return 0;
          if (score>best) { best=score; if (!ply) pick=x.i; }
          alpha=Math.max(alpha,best);
          if (alpha>=beta) break;
        }
        return moves.length ? best : 0;
      }
      search(p,4,-Infinity,Infinity,0);
      if (pick!=null) return pick;
    }
    let best = -Infinity, move;
    for (const {i,a,h} of own) {
      const value = level < 3 ? Math.min(a,3000) + (looks ? .85*Math.min(h,3000) : 0) + rand()*(level === 1 ? 200 : 18) :
        a + .97*h + rand()*4 - Math.abs(i-c)/s.d;
      if (value > best) { best = value; move = i; }
    }
    return move;
  }

   
   
  function reversi(s,level,rand) {
    const {b,n,d,cells} = s, weights = [], order = cells.slice();
    for (const i of cells) {
      const x = i%d, y = i/d|0, u = Math.min(x,n+1-x), v = Math.min(y,n+1-y);
      weights[i] = u === 1 && v === 1 ? 180 : u <= 2 && v <= 2 ? -32 : u === 1 || v === 1 ? 10 : 0;
    }
    order.sort((a,b) => weights[b]-weights[a]);
    const choices=(i,p)=>s.o.single?lines(s,i,p):[null];
    const until = performance.now()+(level===4?560:55), INF = 1e8;
    let nodes = 0, expired = false, move;
    function search(p,depth,alpha,beta,pass,root) {
      if (!(++nodes%256) && performance.now() > until) expired = true;
      const q = 3-p, f = [];
      let best = -INF, pick;
      if (depth && !expired) outer: for (const i of order) {
        if (b[i]) continue;
        for (const j of choices(i,p)) {
        if (!flips(s,i,p,f,j==null?null:j-i)) continue;
        b[i] = p;
        for (const j of f) b[j] = p;
        const val = -search(q,depth-1,-beta,-alpha,false,false);
        b[i] = 0;
        for (const j of f) b[j] = q;
        f.length = 0;
        if (expired) break outer;
        if (val > best) { best = val; pick = j==null?i:[i,j]; }
        if (val > alpha) alpha = val;
        if (alpha >= beta) break outer;
        }
      }
      if (expired) return 0;
      if (best > -INF) { if (root) move = pick; return best; }
      if (depth && !pass) return -search(q,depth,-beta,-alpha,true,false);
      let diff = 0, pos = 0, us = 0, them = 0, empty = 0;
      for (const i of cells) {
        if (b[i]) {
          const sign = b[i] === p ? 1 : -1;
          diff += sign; pos += sign*weights[i];
        } else {
          empty++; us += flips(s,i,p); them += flips(s,i,q);
        }
      }
      if (!us && !them) return Math.sign(diff)*10000 + diff + (s.lang === 'ja' ? Math.sign(diff)*empty : 0);
      return pos + 12*(us-them) + (empty < 14 ? diff*2 : -diff);
    }
    const squares = order.filter(i => legal(s,i));
    const moves=s.o.single?squares.flatMap(i=>lines(s,i).map(j=>[i,j])):squares;
     
    if (level === 1) {
      const sees = rand() < .6, rest = count(s)[3-s.turn];
      let best = -1;
      for (const m of moves) {
        const i=s.o.single?m[0]:m;
        const n = flips(s,i,s.turn,[],s.o.single?m[1]-i:null), val = n + rand()*3 + (n === rest ? 99 : sees && weights[i] > 99 ? 50 : 0);
        if (val > best) { best = val; move = m; }
      }
      return move;
    }
    move = moves[0];
    if (moves.length > 1) {
      search(s.turn,Math.min(level,3),-INF,INF,false,true);
      if (level===4) {
        const depth=s.left<=11 ? s.left : 5;
        for (let d=4;d<=depth && !expired;d++) search(s.turn,d,-INF,INF,false,true);
      }
       
      if (level === 3 && s.left > 3 && s.left <= 8 && !expired) search(s.turn,s.left,-INF,INF,false,true);
    }
    return move;
  }
  function choose(s,level,rand = Math.random) {
    if (s.winner != null) return;
    return (s.rev ? reversi : gomoku)(s,level,rand);
  }
   
  return { start, lines, legal, play, count, choose:(s,level,rand = Math.random) => choose(s,Levels.gear(s.g,level,rand),rand) };
})();
if (typeof module !== 'undefined') module.exports = Rows;
 
(() => {
  const $ = id => document.getElementById(id), {game,t:T,options,friends,undo} = JSON.parse($('cfg').textContent);
  const lang = Soli.edition, key = 'solicards-'+game+'-'+lang, board = $('board');
  const read = (k,d) => { try { return JSON.parse(Soli.store.getItem(k)) ?? d; } catch { return d; } };
  const write = (k,v) => { try { Soli.store.setItem(k,JSON.stringify(v)); } catch {   } };
  const rules = {...Object.fromEntries(options.map(o => [o.id,o.def])),...read(key+'-rules',{})};
  const look = {table:'green',back:'red',cards:'classic',...read('solicards-look',{})};
  const rev = game === 'reversi', paper = !rev && ['cs','hu','vi','sv'].includes(lang);
  let {S,wins = [0,0]} = read(key,{}), timer, human, level = read(key+'-opt',2), points;
  Soli.round?.(S?.last >= 0);
  board.innerHTML = '<div class="players"></div><div class="grid"></div><p class="status" aria-live="polite"></p>';
  const grid = board.children[1], say = board.lastChild, end = $('end');
  grid.classList.add(rev ? 'disks' : paper ? 'paper' : 'wood');
  end.setAttribute('role','status'); end.removeAttribute('aria-modal');
  end.querySelector('.fan').hidden = true; $('endgo').textContent = T.again;
  board.append(end);
   
   
  const careful = !rev && matchMedia('(pointer: coarse)').matches, place = document.createElement('button');
  const hint=$('hint'), label=hint.textContent;
  let aim, pending, previous;
  place.className = 'place'; place.textContent = '✓'; place.hidden = true;
  place.onclick = () => move(aim);
  if (careful) { board.classList.add('careful'); board.append(place); }
  function show(i) {
    points[aim]?.classList.remove('aim');
    aim = i; place.hidden = !i;
    if (!i) return;
    points[i].classList.add('aim');
    say.textContent = T.place;
    place.setAttribute('aria-label',points[i].getAttribute('aria-label')+' ✓');
  }
  function open(resume) {
    EndShow.reset(); Computer.reset(); previous=null;
    clearTimeout(timer);
    pending=null;
    if (!resume) { Computer.forget(); S = Rows.start(game,lang,{...rules}); }
    human = Friends.active ? Friends.me() : S.o.first ? 2 : 1;
    grid.style.setProperty('--n',S.n);
    grid.innerHTML = S.cells.map(i => `<button data-i="${i}"></button>`).join('');
    Soli.gridKeys(grid,[...grid.children],S.n);
    points = Object.fromEntries([...grid.children].map(e => [+e.dataset.i,e]));
    render();
  }
  function move(i) {
    if (Friends.active && !Rows.legal(S,i)) { if (!S.b[i]) say.textContent = T.illegal; return; }
    if (Friends.play(i)) return;
    const mine = S.turn === human;
    const before=rev && S.b.slice();
    const kept=mine && !Friends.active && level===4 ? structuredClone(S) : null;
    if (!Rows.play(S,i)) { if (!S.b[i]) say.textContent = T.illegal; return; }
    if (rev) Computer.marks([S.last,S.b],S.cells.filter(j=>before[j] && before[j]!==S.b[j]));
    if (mine) previous=kept;
    if (mine) Soli.played(); else Soli.speak(T.cpu,points[Array.isArray(i)?i[0]:i].getAttribute('aria-label'));
    if (S.winner) wins[+(S.winner !== human)]++;
    render();
  }
  function render() {
    if (!Friends.active) write(key,{S,wins});
    const done = S.winner != null, mine = !done && S.turn === human, n = Rows.count(S);
    const piece = p => paper ? p === 1 ? 'X' : 'O' : p === 1 ? T.black : T.white;
    board.firstChild.innerHTML = [human,3-human].map(p => `<span class="${!done && S.turn === p ? 'on' : ''}"><i class="p${p}">${paper ? piece(p) : ''}</i>${Friends.active ? Friends.name(p) : p === human ? T.you : T.cpu}${rev ? ' '+n[p] : ''}</span>`).join('');
    $('scoreline').innerHTML = Soli.record(T,wins,true);
    say.hidden = done;
    say.textContent = S.pass && !Friends.active ? mine ? T.cpuPass : T.youPass : mine ? T.turn : T.thinking;
    if (done || mine) previous=null;
    hint.textContent=previous ? undo : label;
    hint.disabled=!mine && !previous;
    board.dataset.turn = done ? 'end' : mine ? 'you' : 'cpu';
    Computer.free(!Friends.active && (mine || done),!Friends.active && mine);
    show();
    const choices=pending==null?[]:Rows.lines(S,pending);
    const flipped=rev && (S.flipped || (Friends.active?[]:Computer.marks([S.last,S.b])));
    if (choices.length) say.textContent=T.pickLine;
    for (const i of S.cells) {
      const e = points[i], p = S.b[i], x = i%S.d, y = i/S.d|0;
      const star = !p && !paper && !rev && (x === y && x === (S.n+1)/2 || [4,S.n-3].includes(x) && [4,S.n-3].includes(y));
      e.className = (p ? 'p'+p : star ? 'star' : rev && mine && Rows.legal(S,i) ? 'available' : '')+(i === S.last ? ' last' : '');
      if (rev) e.classList.toggle('turned',flipped.includes(i));
      e.classList.toggle('ray',choices.includes(i) || done && !!S.flipped?.includes(i));
      e.classList.toggle('origin',i===pending);
      e.classList.toggle('white',i===pending && S.turn===2);
      e.setAttribute('aria-disabled',!mine || !choices.includes(i) && (!!p || rev && !Rows.legal(S,i)));
      e.setAttribute('aria-label',String.fromCharCode(64+x)+y+(p ? ' '+piece(p) : ''));
    }
    end.hidden = true;
    if (done) {
      if (S.line.length) {
        const xy = i => [i%S.d-.5,(i/S.d|0)-.5];
        const [x,y] = xy(S.line[0]), [u,v] = xy(S.line.at(-1));
        grid.insertAdjacentHTML('beforeend',`<svg viewBox="0 0 ${S.n} ${S.n}" aria-hidden="true"><line x1="${x}" y1="${y}" x2="${u}" y2="${v}"/></svg>`);
      }
      $('endh').textContent = !S.winner ? T.draw : S.winner === human ? T.won : T.lost;
      const detail = rev ? n[human]+' : '+n[3-human] : S.line.length ? T.ending.row.replace('{}',S.line.length) : '';
      $('endb').textContent = detail;
      if (!Friends.active) EndShow.review(T,[$('endh').textContent,detail].filter(Boolean).join(' · '),{anchor:say,inline:true,won:S.winner===human});
    } else if (!mine && !Friends.active) timer = Computer.schedule(async()=>move(await Computer.reply(Rows,S,level)),S.pass && level!==4 ? 1200 : 420);
  }
  grid.onclick = e => {
    const i = +e.target.dataset.i;
    if (!i || S.turn !== human || S.winner!=null) return;
    if (pending!=null && Rows.lines(S,pending).includes(i)) {
      const at=pending; pending=null;
      return move([at,i]);
    }
    if (S.b[i]) return;
    if (Rows.lines(S,i).length>1) {
      pending=pending===i?null:i; render(); return;
    }
    if (pending!=null && !Rows.legal(S,i)) return;
    pending=null;
    if (careful && e.detail && i !== aim) show(i); else move(i);
  };
  hint.onclick = () => {
    if (previous) {
      clearTimeout(timer);
      Computer.reset();
      S=previous;
      return render();
    }
    if (pending!=null || S.o.single) { pending=null; render(); }
    const m=Rows.choose(S,3);
    const e = grid.querySelector('.suggest') || points[Array.isArray(m)?m[0]:m];
    if (Array.isArray(m)) points[m[1]].classList.add('ray'); e.classList.add('suggest'); Soli.hintFocus(e);
  };
  $('endgo').onclick = () => open();
  const sure = document.createElement('dialog'); sure.className = 'sure'; sure.setAttribute('aria-label',T.sure);
  sure.innerHTML = `<p>${T.sure}</p><div><button>${T.keep}</button><button class="go">${T.neu}</button></div>`;
  document.body.append(sure);
  sure.onclick = e => { sure.close(); if (e.target.classList.contains('go')) open(); };
  $('new').onclick = () => S.last && S.winner == null ? sure.showModal() : open();
  $('opt').value = level;
  $('opt').onchange = e => {
    write(key+'-opt',level=+e.target.value);
    if (!Friends.active && S.winner==null && S.turn!==human) {
      clearTimeout(timer);
      Computer.reset();
      render();
    }
  };
  const panel = $('rulesBox');
  panel.innerHTML = `<h2>${T.rules}</h2>` + options.map(o =>
    `<label class="opt"><span>${o.label}${o.note ? '<small>'+o.note+'</small>' : ''}</span><select data-o="${o.id}">${o.values.map((v,i) =>
      `<option value="${v}"${rules[o.id] === v ? ' selected' : ''}>${o.names?.[i] ?? v+' × '+v}</option>`).join('')}</select></label>`
  ).join('') + `<p class="note">${T.rulesNote}</p><button class="done">${T.done}</button>`;
  panel.onchange = e => { rules[e.target.dataset.o] = +e.target.value; write(key+'-rules',rules); };
  panel.onclick = e => { if (e.target === panel || e.target.closest('.done')) panel.close(); };
  $('rules').onclick = () => panel.showModal();
  const sty = $('sty'), paint = () => Object.assign(document.documentElement.dataset,look);
  sty.innerHTML = Object.entries({table:['green','blue','wine','night']}).map(([k,v]) =>
    `<div data-row="${k}">${v.map(x => `<button class="sw sw-${k}" data-k="${k}" data-v="${x}" aria-label="${T.styles?.[k] || k} ${T.styles?.[x] || x}"></button>`).join('')}</div>`).join('');
  sty.onclick = e => {
    if (e.target === sty) return sty.close();
    const {k,v} = e.target.dataset;
    if (k) { look[k] = v; write('solicards-look',look); paint(); }
  };
  $('style').onclick = () => sty.showModal();
  paint();
  Computer.undo(() => ({S,wins}),was => { ({S,wins}=was); board.closest('.desk').inert = false; open(true); });
  Friends.mount(Rows,rules,s=>{ S=s; open(true); },
    (s,m)=>[m].flat().map(i=>String.fromCharCode(64+i%s.d)+Math.floor(i/s.d)).join(' → '),paper?['X','O']:[T.black,T.white],
    r=>rev && S.pass && r.end==null ? T.passed.replace('{}',Friends.name(S.pass))+' '+friends[11].replace('{}',Friends.name(S.turn)) : undefined);
  Friends.solo(()=>{ open(!!S); });
})();
