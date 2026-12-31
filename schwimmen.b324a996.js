 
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
 
 
const Schwimmen = (() => {
  const range = n => Array.from({length:n}, (_,i)=>i);
  const suit = c => Math.floor(c / 13);
  const rank = c => c % 13;
  const value = c => rank(c) ? Math.min(rank(c)+1,10) : 11;
  const defaults = {
    schwimmen:{players:3,fire:false,suits:false,open:false},
    thirtyone:{players:3,single:false,triple:0}
  };
  const mix = {schwimmen:[0.44,0.74],thirtyone:[0.63,0.84]};
  let levels=typeof Levels==='undefined' ? null : Levels;
  if (!levels && typeof require==='function') {
    try { levels=require('./levels.js'); }
    catch (e) { if (e.code!=='MODULE_NOT_FOUND') throw e; }
  }
  const same = (a,b) => JSON.stringify(a)===JSON.stringify(b);
  const seats = S => range(S.o.players);
  const active = S => seats(S).filter(i=>S.lives[i]>=0);
  const pack = id => range(52).filter(c=>id==='thirtyone' || !rank(c) || rank(c)>=6);
  function points(h,o=defaults.schwimmen) {
    if (h.length!==3) throw RangeError('Expected three cards');
    if ((o.fire!==undefined || o.triple) && h.every(c=>rank(c)===rank(h[0]))) {
      const score=o.triple || (o.fire && !rank(h[0]) ? 32 : 30.5);
      return {score, order:rank(h[0]) || 13};
    }
    const sums=[0,0,0,0];
    for (const c of h) sums[suit(c)]+=value(c);
    const score=Math.max(...sums);
    return {score, order:[2,0,1,3].findIndex(i=>sums[i]===score)*-1 || 0};
  }
  function next(S,p) {
    do p=(p+1)%S.o.players; while (S.lives[p]<0);
    return p;
  }
  function start(id='schwimmen',options={},seed=Math.floor(Math.random()*4294967296)) {
    const base=defaults[id], o={...base,...options};
    if (!Object.hasOwn(defaults,id) || ![2,3,4,5].includes(o.players) ||
        Object.keys(o).some(k=>!Object.hasOwn(base,k) || typeof o[k]!==typeof base[k]) ||
        (id==='thirtyone' && ![0,30,30.5].includes(o.triple)) ||
        seed!==(seed>>>0)) throw RangeError('Invalid game settings');
    const S={id,o,initial:seed,seed,lives:range(o.players).map(()=>3),
      dealer:o.players-1,round:0,moves:0,log:[],result:null};
    deal(S);
    return S;
  }
  function deal(S) {
    const stock=pack(S.id);
    for (let i=stock.length-1;i>0;i--) {
      S.seed=(Math.imul(S.seed,1664525)+1013904223)>>>0;
      const j=Math.floor((S.seed/4294967296)*(i+1));
      [stock[i],stock[j]]=[stock[j],stock[i]];
    }
    const hand=seats(S).map(()=>[]), first=next(S,S.dealer);
    let p=first;
    for (let i=0;i<3;i++) do {
      hand[p].push(stock.pop());
      p=next(S,p);
    } while (p!==first);
    const german=S.id==='schwimmen', choose=german && !S.o.open;
    Object.assign(S,{hand,stock,pile:stock.splice(-(german?3:1)),spent:[],
      round:S.round+1,turn:choose?S.dealer:first,phase:choose?'offer':'play',
      knock:-1,passes:0,held:null,locked:false,history:[],summary:null});
    if (choose && points(hand[S.dealer],S.o).score>=31) {
      S.phase='play'; S.turn=first;
    }
    if (S.phase==='play') check(S);
  }
  function settle(S,reason) {
    const inPlay=active(S), a=S.hand.map(h=>h.length?points(h,S.o):null);
    const scores=a.map(x=>x?.score??null), loss=seats(S).map(()=>0);
    const tied=inPlay.filter(p=>scores[p]===Math.min(...inPlay.map(i=>scores[i])));
    const low=Math.min(...tied.map(p=>a[p].order));
    const german=S.id==='schwimmen';
    for (const p of inPlay) {
      if (reason==='fire') loss[p]=Number(scores[p]!==32);
      else if (reason==='31' && !german) loss[p]=Number(scores[p]!==31);
      else if (tied.includes(p) && scores[p]!==31 && (!S.o.suits || a[p].order===low)) {
        loss[p]=1;
        if (!german && p===S.knock) loss[p]=tied.length>1 ? 0 : S.o.single?1:2;
      }
    }
    const before=S.lives.slice();
    for (const p of inPlay) S.lives[p]=Math.max(-1,before[p]-loss[p]);
    S.summary={reason,scores,before,loss};
    S.phase='round';
    S.turn=-1;
    const left=active(S);
    if (left.length<2 || S.moves>=1199) {
      const winners=left.length?left.filter(p=>S.lives[p]===Math.max(...S.lives)):inPlay;
      S.result={winners,winner:winners.length===1?winners[0]:-1,limit:left.length>1};
      S.phase='end';
    }
  }
  function check(S) {
    const top=Math.max(...active(S).map(i=>points(S.hand[i],S.o).score));
    if (top>=31) settle(S,top===32?'fire':'31');
    else if (S.turn===S.knock) settle(S,'knock');
    else if (S.moves>=1199) settle(S,'limit');
  }
  function view(S,p) {
    if (!Number.isInteger(p) || !S.hand[p]) throw RangeError('Invalid seat');
    return {id:S.id,o:{...S.o},p,turn:S.turn,phase:S.phase,lives:S.lives.slice(),
      hand:S.hand[p].slice(),stock:S.stock.length,passes:S.passes,knock:S.knock,
      held:p===S.turn?S.held:null,locked:S.locked,
      pile:S.phase==='offer'?[]:S.id==='schwimmen'?S.pile.slice():S.pile.slice(-1),
      history:S.history.map(e=>({...e,took:e.took.slice(),gave:e.gave.slice()}))};
  }
  const swaps=range(3).flatMap(i=>range(3).map(j=>'swap'+i+j));
  function legal(V) {
    if (V.p!==V.turn) return [];
    if (V.phase==='offer') return ['keep','blind'];
    if (V.phase==='discard') return V.hand.map((c,i)=>'drop'+i).filter((m,i)=>!V.locked || V.hand[i]!==V.held);
    if (V.phase!=='play') return [];
    const moves=V.id==='schwimmen' ? [...swaps,'all','pass'] :
      [...(V.pile.length?['take']:[]),V.stock?'draw':'show'];
    if (V.knock<0 && (V.id==='schwimmen' || V.stock)) moves.push('knock');
    return moves;
  }
   
  function play(S,p,m) {
    if (S.result || p!==S.turn) return false;
    if (S.phase==='round') {
      if (m!=='next') return false;
      S.log.push(m); S.moves++;
      S.dealer=next(S,S.dealer);
      deal(S);
      return true;
    }
    if (!legal(view(S,p)).includes(m)) return false;
    S.log.push(m); S.moves++;
    const h=S.hand[p], e={p,m,took:[],gave:[],fresh:false};
    S.history.push(e);
    if (S.phase==='offer') {
      if (m==='blind') [S.hand[p],S.pile]=[S.pile,h];
      e.gave=S.pile.slice();
      S.phase='play';
    } else if (m==='draw' || m==='take') {
      S.locked=m==='take';
      S.held=(S.locked?S.pile:S.stock).pop();
      h.push(S.held);
      if (S.locked) e.took.push(S.held);
      S.phase='discard';
      return true;
    } else if (S.phase==='discard') {
      const c=h.splice(+m[4],1)[0];
      S.pile.push(c);
      e.gave.push(c);
      S.held=null; S.locked=false; S.phase='play';
      e.m='drop';
    } else if (m==='show') {
      settle(S,'empty'); return true;
    } else if (m==='knock') {
      S.knock=p; S.passes=0;
    } else if (m==='pass') {
      if (++S.passes===active(S).length) {
        if (S.stock.length<3) { settle(S,'empty'); return true; }
        S.passes=0; S.spent.push(...S.pile); S.pile=S.stock.splice(-3);
        e.fresh=true;
      }
    } else {
      S.passes=0;
      if (m==='all') {
        e.took=S.pile.slice(); e.gave=h.slice();
        [S.hand[p],S.pile]=[S.pile,h];
      } else {
        const i=+m[4],j=+m[5];
        e.m='swap'; e.took.push(S.pile[j]); e.gave.push(h[i]);
        [h[i],S.pile[j]]=[S.pile[j],h[i]];
      }
    }
    S.turn=next(S,p);
    check(S);
    return true;
  }
  function valid(S,id) {
    try {
      if (S.id!==id || !Array.isArray(S.log) || S.log.length!==S.moves || S.moves>1200) return false;
      const copy=start(id,S.o,S.initial);
      for (const action of S.log) if (!play(copy,copy.turn,action)) return false;
      return same(S,copy);
    } catch { return false; }
  }
  function gear(id,level,rand) {
    if (levels?.mix[id]) return levels.gear(id,level,rand);
    if (level===3) return 3;
    const x=mix[id][level-1];
    return 1+Math.floor(x)+Number(rand()<x%1);
  }
  function ask(V,level=2,rand=Math.random) {
    const moves=legal(V);
    if (!moves.length) return null;
    const g=gear(V.id,level,rand), hard=g===3, german=V.id==='schwimmen';
    const {hand:h,o,pile,phase}=V;
    const score=a=>points(a,o).score;
    const drop=(a,i)=>a.filter((c,k)=>k!==i);
    const pick=a=>a[Math.floor(rand()*a.length)];
    if (phase==='offer') return score(h)>=(hard?16:12)?'keep':'blind';
    if (g===1) {
      if (phase==='discard') return pick(moves);
      if (moves.includes('knock') && (score(h)>=22 || rand()<0.13)) return 'knock';
      return pick(moves.filter(m=>m!=='knock'));
    }
    const last=V.knock!==-1, others=active(V).length-1;
    const q=next(V,V.p), known=new Set();
    if (hard && !last) for (const e of V.history) if (e.p===q) {
      for (const c of e.gave) known.delete(c);
      for (const c of e.took) known.add(c);
    }
    const risk=c=>[...known].reduce((r,b)=>r+Number(suit(b)===suit(c) || german && rank(b)===rank(c)),0);
    function merit(a,given=[]) {
      const n=score(a);
      if (!hard || n>=31 || last) return n;
      const pair=(german || o.triple) && new Set(a.map(rank)).size===2;
      return n+(pair?1.8:0)+a.filter(c=>!rank(c)).length*0.25-
        given.reduce((r,c)=>r+risk(c)*0.65,0);
    }
    function best(list,rate) {
      let high=-Infinity, choice;
      for (const m of list) {
        const n=rate(m)+rand()*0.001;
        if (n>high) { high=n; choice=m; }
      }
      return choice;
    }
    if (phase==='discard') return best(moves,m=>merit(drop(h,+m[4]),[h[+m[4]]]));
    const now=score(h), can=moves.includes('knock');
    if (german) {
      function after(m) {
        if (m==='all') return pile;
        if (m==='pass') return h;
        return [...drop(h,+m[4]),pile[+m[5]]];
      }
      const m=best(moves.filter(m=>m!=='knock'),m=>merit(after(m),
        m==='all'?h:m==='pass'?[]:[h[+m[4]]])+(m==='pass'?0.01:0));
      if (score(after(m))>=31) return m;
      if (can && now>=(hard?(others>1?20:21):26) && (!hard || score(after(m))<=now+1)) return 'knock';
      if (can && m==='pass' && (now>=18 || !V.stock || V.history.length>9)) return 'knock';
      return m;
    }
    const lifted=[...h,...pile];
    const improvement=pile.length?Math.max(...h.map((_,i)=>score(drop(lifted,i)))):-1;
    if (improvement===31) return 'take';
    if (can && now>=(hard?(others>1?19:22):25) && (!hard || improvement<=now+1)) return 'knock';
    if (improvement>now) return 'take';
    return V.stock?'draw':'show';
  }
   
  function choose(V,level,seed) {
    if (seed!==(seed>>>0)) throw RangeError('Invalid decision seed');
    const rand=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
    const move=ask(V,level,rand);
    return {move,seed};
  }
  return {start,view,legal,play,valid,points,ask,choose,mix,defaults,pack};
})();
if (typeof module==='object') module.exports=Schwimmen;
 
 
 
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
  const $=id=>document.getElementById(id), cfg=JSON.parse($('cfg').textContent), T=cfg.t, R=Schwimmen, game=cfg.game, swim=game==='schwimmen';
  const board=$('board'), panel=$('rulesBox'), sty=$('sty'), view=deckView(cfg), base='solicards-'+game+'-'+Soli.edition;
  const read=(k,d)=>{ try { return JSON.parse(Soli.store.getItem(k))??d; } catch { return d; } };
  const write=(k,v)=>{ try { Soli.store.setItem(k,JSON.stringify(v)); } catch {   } };
  const query=new URLSearchParams(location.search), today=$('day') && query.has('daily') ? Soli.dealDate() : '', friend=!today && query.has('friend');
  const key=base+(today ? '-daily' : friend ? '-friend' : '');
  const defaults=Object.fromEntries(cfg.options.map(o=>[o.id,o.def]));
   
  const allowed=o=>!!o && typeof o==='object' && cfg.options.every(x=>!(x.id in o) || (x.values ? x.values.includes(o[x.id]) : typeof o[x.id]==='boolean'));
  const whole=v=>R.valid(v?.S,game) && v.cpu===v.cpu>>>0;
  Soli.store.register(base+'-rules',allowed);
  Soli.store.register(base+'-opt',n=>[1,2,3].includes(n));
  for (const k of ['','-daily','-friend']) Soli.store.register(base+k,whole);
  const kept=read(base+'-rules',{}), rules={...defaults,...allowed(kept) && kept};
  const look={table:'green',back:'red',cards:'classic',...read('solicards-look',{})};

   
  let S, cpu, begun=false, local=false, me=0, shown=null, from=null, to=null, note='', tip='', open=new Set(), busy=false, timer, level=read(base+'-opt',2);
  let arrived=Soli.arrivals();
  const suit=c=>Math.floor(c/13), rank=c=>c%13, label=c=>view.label(rank(c),suit(c)), half=n=>String(n).replace('.5','½');
  const fill=(text,...values)=>values.reduce((s,v)=>s.replace('{}',()=>v),text);
  const alone=CardReview.seats({...cfg,game:game+'-'+Soli.edition},rules.players,render);
  const pair={names:T.localNames.slice(),playerNames:T.cardSeats.playerNames};
  const pairNames=EndShow.seats(pair,base+'-friend-names',read,write,()=>{ pairNames.apply(2); render(); },()=>T.localNames);
  pairNames.apply(2);
  const names=()=>local ? pair.names : alone.names;

   
  const add=(tag,name,html='')=>{ const e=document.createElement(tag); e.className=name; e.innerHTML=html; board.append(e); return e; };
  const cards=new Map(R.pack(game).map(c=>{
    const e=add('div','card'+(suit(c)%2 ? ' red' : '')+(rank(c)>9 ? ' pic' : ''),
      '<i class="face" style="--s:'+suit(c)+';--r:'+rank(c)+'"><b></b><u></u><em></em></i><i class="back"></i>');
    e.dataset.c=c;
    return [c,e];
  }));
  const rivals=[1,2,3,4].map(()=>({tag:add('div','tag','<span></span><small></small>'),word:add('div','triWord')}));
  const ask=add('p','triAsk'), keys=add('div','triKeys'), log=add('p','triLog');
  ask.dataset.spoken=log.dataset.spoken='';
  Soli.watchStatus(board);
  function dress() {
    view.dress();
    const {pack,symbols}=view, letters=pack.letters || 'JQK';
    for (const [c,e] of cards) view.face(e,pack.indices?.[rank(c)] ?? (rank(c)>9 ? letters[rank(c)-10] : rank(c) ? rank(c)+1 : letters[3] || 'A'),symbols[suit(c)]);
     
    const guide=document.querySelector('.leaflet .guide');
    if (guide && cfg.decks.length>1) for (const scene of document.querySelectorAll('.leaflet .rule-scene')) {
      for (const k of ['--sheet','--reverse','--proportion','--cols']) scene.style.setProperty(k,guide.style.getPropertyValue(k));
      for (const picture of scene.querySelectorAll('[role="img"]')) {
        const list=[...picture.querySelectorAll('i[style]')].map(i=>view.label(+i.style.getPropertyValue('--r'),+i.style.getPropertyValue('--s')));
        if (list.length) picture.setAttribute('aria-label',list.join(', '));
      }
    }
  }

   
  function measure() {
    const W=board.clientWidth, n=S.o.players-1, flat=Soli.sideways(), wide=W>=700 && !flat, k=view.pack.ratio;
    const room=Soli.height()-board.getBoundingClientRect().top-scrollY-64;
    const H=Math.round(flat ? Math.max(300,innerHeight-44) : wide ? Math.max(470,Math.min(room,680)) : Math.max(350,Math.min(room+16,620)));
     
    const head=flat || wide ? 24 : 40, talk=27, line=flat ? 0 : wide ? 34 : 30, press=flat ? 6 : wide ? 54 : 48, lift=.13;
    const share=wide ? .62 : .56, fixed=head+talk+line+press+10;
    const across=swim ? 3+2*.62 : 4, cw=Math.floor(Math.min(wide ? 118 : 96,(W-(swim ? 44 : 34))/across,(H-fixed)/((2+share+lift)*k)));
    const ch=cw*k, sw=Math.min(cw*share,(W/n-14)/2.1), sh=sw*k;
    const spare=Math.max(0,H-fixed-sh-ch*(2+lift)), gap=Math.min(26,spare/3);
    const middle=head+sh+talk+gap+ch/2, below=middle+ch/2+gap*.6+(swim ? 0 : 4);
    const hand=H-ch/2-5;
    return {W,H,n,flat,wide,k,cw,ch,sw,sh,head,talk,line,press,gap,middle,below,hand,small:Math.min(.62,(W/2-1.5*cw-22)/cw)};
  }
  const seatAt=(G,i)=>G.wide || G.flat ? G.W*({1:[.5],2:[.3,.7],3:[.2,.5,.8],4:[.14,.38,.62,.86]}[G.n][i]) : G.W*(i+.5)/G.n;
   
  const others=()=>Array.from({length:S.o.players-1},(_,i)=>(me+1+i)%S.o.players);
  const over=()=>!!S.summary && !busy;
  function place(G) {
    const at=new Map(), {W,cw,ch,sw,sh,middle,small,wide}=G, done=over();
    const heap=(list,x,y,s,z)=>list.slice(-5).forEach((c,i,a)=>{ const d=(a.length-1-i)*1.3; at.set(c,{x:x+d*.6,y:y-(i-(a.length-1)/2)*1.3,s,z:z+i}); });
    const row=(list,x,y,step,more)=>list.forEach((c,i)=>at.set(c,{x:x+(i-(list.length-1)/2)*step,y,...more(c,i)}));
    if (swim) {
      const side=Math.max(1.5*cw+(wide ? 40 : 20)+cw*small/2,wide ? cw*2.5 : 0);
      heap(S.spent,W/2+side,middle,small,10);
      heap(S.stock,W/2-side,middle,small,10);
      row(S.pile,W/2,middle,cw+(wide ? 12 : 7),(c,i)=>({z:30+i,up:S.phase!=='offer',chosen:to===i}));
    } else {
      heap(S.stock,W/2-cw*.5-(wide ? 14 : 9),middle,1,10);
      S.pile.slice(-3).forEach((c,i)=>at.set(c,{x:W/2+cw*.5+(wide ? 14 : 9),y:middle,z:30+i,up:true}));
    }
    const own=S.hand[me], hidden=covered();
     
    const y=done && !G.flat ? Math.min(G.hand,middle+ch+16) : G.hand;
    row(own,W/2,y,Math.min(cw+(wide ? 12 : 7),(W-cw-6)/Math.max(1,own.length-1)),(c,i)=>({z:200+i,up:!hidden,own:true,chosen:from===i}));
    others().forEach((p,i)=>{
      const h=S.hand[p], x=seatAt(G,i), step=done ? Math.min(sw*.86,(W/G.n-10-sw)/Math.max(1,h.length-1)) : Math.min(sw*.42,(W/G.n-12-sw)/Math.max(1,h.length-1));
      row(h,x,G.head+sh/2,step,(c,j)=>({s:sw/cw,z:100+j,up:done || open.has(c)}));
    });
    return at;
  }

   
  const covered=()=>local && !over() && shown!==me;
  const mine=()=>!busy && !S.summary && (local ? shown===S.turn : !S.turn);
  const moves=()=>mine() ? R.legal(R.view(S,S.turn)) : [];
  const lives=n=>n<0 ? T.outLabel : n ? n===1 ? T.oneLife : fill(T.lifeCount,n) : T.floating;
   
  function word(p) {
    const e=S.history.at(-1);
    if (e?.p===p && e.m!=='knock') {
      if (e.m==='pass') return T.passed;
      if (e.m==='all') return T.tookAll;
      if (e.m==='keep') return T.stayed;
      if (e.m==='blind') return T.changed;
    }
    return S.knock===p ? T.knocked : '';
  }
   
  function told() {
    const e=S.history.at(-1);
    if (!e || e.p===me && !local) return '';
    const text=e.m==='swap' ? fill(T.swapped,label(e.gave[0]),label(e.took[0])) : e.m==='drop' ? fill(T.discarded,label(e.gave[0])) :
      e.m==='take' ? fill(T.tookOpen,label(e.took[0])) : e.m==='draw' ? T.drew : word(e.p);
    return names()[e.p]+' · '+text+(e.fresh ? ' · '+T.fresh : '');
  }
  function request(can) {
    if (over()) return '';
    if (covered()) return fill(T.handOver,names()[S.turn]);
    if (!mine()) return S.history.at(-1)?.fresh ? T.fresh : S.turn<0 || busy && S.turn===me ? '' : fill(T.wait,names()[S.turn]);
    if (note) return note;
    if (S.phase==='offer') return T.offer;
    if (S.phase==='discard') return T.discardOne;
    if (!swim) return !can.includes('draw') ? T.noDraw : can.includes('knock') ? T.pick : T.pickLast;
    if (from!=null && !tip) return T.swapFor;  
    return to!=null ? T.pick : S.history.at(-1)?.fresh ? T.fresh : S.knock>=0 ? T.lastTurn : T.pick;
  }
  const BUTTON=swim ? {keep:T.stay,blind:T.blind,all:T.all,pass:T.skip,knock:T.knock} : {knock:T.knock,show:T.show};
  function render() {
    if (!S) return;
    const G=measure(), {W,H,cw,ch,flat}=G, done=over(), can=moves(), at=place(G), who=names(), last=S.history.at(-1);
    board.style.height=H+'px';
    board.style.setProperty('--cw',cw+'px'); board.style.setProperty('--ch',ch+'px');
    view.layout(cw,true);
    board.dataset.turn=done ? 'end' : mine() ? 'me' : '';
    Computer.free(!local && (mine() || done),!local && mine());
    $('hint').disabled=!mine();
    $('opt').hidden=local;
    const news=local ? new Set() : arrived(S.hand[0]), given=new Set(done || last?.fresh || last?.m==='keep' || last?.m==='blind' ? [] : last?.gave);
    const spot=([c,a])=>[cards.get(c),a.x/(a.s || 1),a.y/(a.s || 1)], seen=[...at].filter(([,a])=>a.up);
    for (const [low,high] of [[30,40],[100,103],[200,210]]) {
      const group=seen.filter(([,a])=>a.z>=low && a.z<high);
      if (low===100) for (const p of others()) Soli.faces(group.filter(([c])=>S.hand[p].includes(c)).map(spot),cw,ch);
      else Soli.faces((low===30 && !swim ? group.slice(-1) : group).map(spot),cw,ch);
    }
    for (const [c,e] of cards) {
      const a=at.get(c), i=S.hand[me].indexOf(c), j=S.pile.indexOf(c);
      e.classList.toggle('deep',!a);
      if (!a) { e.removeAttribute('tabindex'); continue; }
      const live=S.phase==='discard' ? i>=0 && can.length>0 : swim ? S.phase==='play' && (i>=0 || j>=0) && can.length>0 :
        c===S.stock.at(-1) && can.includes('draw') || c===S.pile.at(-1) && can.includes('take');
       
      const y=a.y-(a.chosen && a.own ? ch*.1 : 0), piece=a.up ? label(c) : c===S.stock.at(-1) ? T.stock+' · '+S.stock.length : '';
      e.style.transform='translate('+(a.x-cw/2).toFixed(1)+'px, '+(y-ch/2).toFixed(1)+'px) scale('+(a.s || 1).toFixed(3)+')';
      e.style.zIndex=a.z;
      e.classList.toggle('up',!!a.up); e.classList.toggle('mine',live); e.classList.toggle('sel',!!a.chosen);
      e.classList.toggle('drawn',!!a.up && !done && (a.own ? news.has(c) : given.has(c) || open.has(c)));
      e.classList.toggle('hint',tip===(j>=0 && !swim ? 'take' : c===S.stock.at(-1) && !swim ? 'draw' : c));
      if (piece) { e.setAttribute('aria-label',piece); e.removeAttribute('aria-hidden'); e.setAttribute('role',live ? 'button' : 'img'); }
      else { e.removeAttribute('aria-label'); e.removeAttribute('role'); e.setAttribute('aria-hidden','true'); }
      if (live) e.tabIndex=0; else e.removeAttribute('tabindex');
      if (live && swim) e.setAttribute('aria-pressed',!!a.chosen); else e.removeAttribute('aria-pressed');
    }
    rivals.forEach(({tag,word:said},i)=>{
      const p=others()[i], on=p!==undefined;
      tag.hidden=said.hidden=!on;
      if (!on) return;
      const x=seatAt(G,i), lost=done && S.summary.loss[p]>0, text=done ? S.summary.scores[p]==null ? '' : half(S.summary.scores[p])+' '+T.scoreLabel : word(p);
      tag.firstChild.textContent=who[p]; tag.lastChild.textContent=lives(S.lives[p]);
      tag.classList.toggle('one',G.head<30); tag.classList.toggle('on',!done && S.turn===p); tag.classList.toggle('lost',lost); tag.classList.toggle('gone',S.lives[p]<0 && !lost);
      tag.style.maxWidth=Math.floor(W/G.n-4)+'px';
      tag.style.left=x+'px'; tag.style.top=G.head/2+'px';
      said.textContent=text; said.classList.toggle('lost',lost);
      const half2=said.offsetWidth/2+3;
      said.style.left=Math.max(half2,Math.min(W-half2,x))+'px'; said.style.top=G.head+G.sh+11.5+'px';
    });
    if (tip==='') ask.textContent=request(can);
    log.textContent=done ? '' : told();
    const list=covered() ? [['reveal',T.revealHand]] : Object.entries(BUTTON).filter(([m])=>can.includes(m));
    keys.innerHTML=done ? '' : list.map(([m,text])=>'<button type="button" data-m="'+m+'"'+(tip===m ? ' class="hint"' : '')+'>'+text+'</button>').join('');
     
    const free=G.hand-ch/2-ch*.13;
    if (flat) {
      const beside=Math.floor((W-S.hand[me].length*(cw+7))/2-14), tall=list.length*46-6;  
      ask.style.cssText='left:4px;right:auto;width:'+beside+'px;top:'+G.hand+'px;translate:0 -50%';
      keys.style.cssText='left:auto;right:4px;width:'+beside+'px;top:'+Math.min(G.hand-tall/2,H-tall-2)+'px';
      board.parentNode.style.setProperty('--at',board.offsetTop+G.hand+'px'); board.parentNode.style.setProperty('--beside',beside+'px');
    } else {
      const top=G.below+Math.max(0,(free-G.below-G.line-G.press)/2);
      ask.style.cssText='top:'+(top+4).toFixed(1)+'px'; keys.style.cssText='top:'+(top+G.line).toFixed(1)+'px';
    }
    const life=S.lives[me], own=S.hand[me], cell=(name,value)=>'<span>'+name+' <b>'+value+'</b></span>';
    $('scoreline').innerHTML=cell(T.roundLabel,S.round)+(life>0 ? cell(T.lives,life) : '<span>'+(local ? lives(life) : life<0 ? T.leaves[0] : T.selfFloat)+'</span>')+
      (own.length===3 && !covered() ? cell(T.scoreLabel,half(R.points(own,S.o).score)) : '');
  }

   
  const save=()=>write(key,{S,cpu,begun,local,...today && {day:today}});
  function stop() { Computer.cancel(timer); busy=false; from=to=null; note=tip=''; open.clear(); }
   
  function pause(ms) {
    busy=true; save(); render();
    timer=Computer.next(()=>{ busy=false; open.clear(); turn(); },ms,true);
  }
  function turn() {
    if (S.summary) { render(); return finish(); }
    if (local && S.turn!==me) { me=S.turn; shown=null; }
    save(); render();
    if (local || !S.turn) return;
    timer=Computer.next(()=>{
      const d=R.choose(R.view(S,S.turn),level,cpu);
      cpu=d.seed; move(d.move);
    },S.phase==='discard' ? 500 : 750,true);
  }
  function move(m) {
    const p=S.turn, own=p===me;
    if (!R.play(S,p,m)) return;
    if (own) { begun=true; Soli.played(); }
    from=to=null; note=tip='';
    const e=S.history.at(-1);
    open=new Set(own ? [] : e.took);
    if (S.turn===p && !S.summary && own) return turn();  
    pause(own ? S.summary || local ? 900 : 450 : open.size || S.summary ? 1300 : e.m==='draw' ? 550 : e.m==='drop' ? 700 : 1000);
  }
  const list=(all,who)=>all.length<2 ? who[all[0]] : all.slice(0,-1).map(p=>who[p]).join(', ')+' '+T.and+' '+who[all.at(-1)];
   
  function sentence([you,one,many],all) {
    const who=names(), rest=local ? all : all.filter(p=>p);
    return [...rest.length<all.length ? [you] : [],...rest.length ? [fill(rest.length>1 && many ? many : one,list(rest,who))] : []];
  }
  function finish() {
    const {reason,scores,before,loss}=S.summary, {result}=S, who=names(), seats=scores.map((_,p)=>p).filter(p=>before[p]>=0);
    const lost=seats.filter(p=>loss[p]), out=lost.filter(p=>S.lives[p]<0), stay=lost.filter(p=>S.lives[p]>=0), two=stay.filter(p=>loss[p]>1);
    const least=Math.min(...seats.map(p=>scores[p])), even=seats.filter(p=>scores[p]===least);
    const line=[
      ...reason==='fire' ? sentence(T.hasFire,seats.filter(p=>scores[p]===32)) : lost.length && reason==='31' ? sentence(T.has31,seats.filter(p=>scores[p]===31)) :
        reason==='empty' ? [T.emptyStock] : reason==='limit' ? [T.limit] : [],
      ...sentence(T.loses,stay.filter(p=>loss[p]===1)),...two.length ? sentence(T.losesTwo,two) : [],
      ...!local && stay.includes(0) && !S.lives[0] ? [T.selfFloat] : [],...sentence(T.leaves,out),
      ...!lost.length ? [T.allSafe] : S.o.suits && reason!=='fire' && lost.length<even.length ? [scores[lost[0]]===30.5 ? T.byRank : T.bySuit] : [],
    ];
    const title=!result ? line.find(x=>T.loses.concat(T.leaves).includes(x)) || line.at(-1) : result.winner<0 ? T.tie : !local && !result.winner ? T.won : fill(T.winner,who[result.winner]);
    Soli.told?.(!local && seats.every(p=>!p || scores[p]<scores[0]));
    const won=!!result && !local && result.winner===0;
    if (result && today) Soli.finish(game,today);
    $('endh').textContent=title;
    $('endb').innerHTML='<table><thead><tr><th></th><th>'+T.scoreLabel+'</th><th>'+T.lives+'</th></tr></thead><tbody>'+
      seats.map(p=>'<tr'+(loss[p] ? ' class="lost"' : '')+'><th></th><td>'+half(scores[p])+'</td><td>'+(S.lives[p]>0 ? S.lives[p] : lives(S.lives[p]))+(loss[p] ? ' <small>−'+loss[p]+'</small>' : '')+'</td></tr>').join('')+'</tbody></table>'+
      CardReview.rows(S.hand,who,c=>CardReview.mini(rank(c),suit(c),label(c)));
    seats.forEach((p,i)=>{ $('endb').querySelectorAll('tbody th')[i].textContent=who[p]; });
    $('endgo').textContent=result ? T.again : !local && S.lives[0]<0 ? T.watch : T.nextDeal;
    $('endgo').onclick=()=>{ if (!result) next(); else if (today) location.assign(location.pathname); else newGame(); };
    CardReview.show(T,(result ? [title,...line] : line).join(' · '),won,'',!result);
  }
   
  function dealt() {
    const G=measure();
    EndShow.reset(); Computer.reset(); Computer.forget(); stop();
    $('end').hidden=true; board.closest('.desk').inert=false;
    if (!local) { arrived([]); arrived(S.hand[0]); }
    me=local && S.turn>=0 ? S.turn : 0; shown=null;
    board.classList.remove('ready');
    for (const e of cards.values()) {
      e.classList.remove('up','deep','drawn','sel');
      e.style.transform='translate('+(G.W/2-G.cw*1.5)+'px, '+(G.middle-G.ch/2)+'px) scale(.8)';
    }
    void board.offsetWidth;
    board.classList.add('ready');
    if (S.summary) pause(900); else turn();
  }
  function next() { if (R.play(S,-1,'next')) dealt(); }
  function newGame() {
    const o={...today ? defaults : rules}, day=Date.parse(today)/86400000, any=()=>Math.floor(Math.random()*4294967296);
    local=!today && (friend || o.local); delete o.local;
    if (local) o.players=2;
    S=R.start(game,o,today ? Math.imul(day,7919)+(swim ? 0 : 104729)>>>0 : any());
    cpu=today ? day>>>0 : any(); begun=false;
    alone.resize(S.o.players);
    dealt();
  }

   
  function tap(c) {
    const can=moves(), i=S.hand[me].indexOf(c), j=S.pile.indexOf(c);
    if (!can.length) return;
    note=tip='';
    if (S.phase==='discard') {
      if (i<0) return;
      if (can.includes('drop'+i)) return move('drop'+i);
      note=T.keepPickup; return render();
    }
    if (S.phase!=='play') return;
    if (!swim) {
      if (c===S.stock.at(-1) && can.includes('draw')) return move('draw');
      if (c===S.pile.at(-1) && can.includes('take')) return move('take');
      return;
    }
    if (i>=0) { if (to!=null) return move('swap'+i+to); from=from===i ? null : i; }
    else if (j>=0) { if (from!=null) return move('swap'+from+j); to=to===j ? null : j; }
    render();
  }
  board.addEventListener('click',e=>{
    const button=e.target.closest('[data-m]'), card=e.target.closest('.card.mine');
    if (card) return tap(+card.dataset.c);
    if (!button) return;
    if (button.dataset.m==='reveal') { shown=me; return render(); }
    if (mine()) move(button.dataset.m);
  });
  board.addEventListener('keydown',e=>{
    if (e.key!=='Enter' && e.key!==' ' || !e.target.matches('.card[tabindex]')) return;
    e.preventDefault(); e.target.click();
  });
  $('hint').onclick=()=>{
    if (!mine()) return;
    const m=R.ask(R.view(S,S.turn),3); note=''; from=to=null;
    if (m.startsWith('swap')) { from=+m[4]; tip=S.pile[m[5]]; }
    else tip=m.startsWith('drop') ? S.hand[me][m[4]] : m;
    render();
    Soli.hintFocus(board.querySelector('.hint'));
  };
  $('new').onclick=()=>CardReview.confirmNew(T,begun && !S.result,newGame);
  $('opt').value=String(level);
  if ($('opt').selectedIndex<0) $('opt').value=String(level=2);
  $('opt').onchange=()=>write(base+'-opt',level=Number($('opt').value));
  $('rules').onclick=()=>{
    panel.innerHTML=PackControls.rules(cfg.options,rules,T);
    const field=id=>panel.querySelector('[data-o="'+id+'"]');
    if (today) panel.querySelectorAll('[data-o]').forEach(e=>{ e.disabled=true; });
    if (friend) { field('local').checked=true; field('local').disabled=true; }
    field('players').disabled=!!today || friend || rules.local;
    if (local) pairNames.edit(panel,2);
    panel.showModal();
  };
  panel.addEventListener('change',({target:e})=>{
    if (!e.dataset.o) return;
    rules[e.dataset.o]=e.type==='checkbox' ? e.checked : +e.value;
    write(base+'-rules',rules);
    panel.querySelector('[data-o="players"]').disabled=friend || rules.local;
  });
  panel.addEventListener('click',e=>{ if (e.target===panel || e.target.closest('.done')) panel.close(); });
  const paint=()=>{ for (const k in look) document.documentElement.dataset[k]=look[k]; };
  paint();
  sty.innerHTML=PackControls.swatches(T);
  sty.addEventListener('click',e=>{
    if (e.target===sty) return sty.close();
    const b=e.target.closest('button[data-k]');
    if (!b) return;
    look[b.dataset.k]=b.dataset.v; write('solicards-look',look); paint(); render();
  });
  $('style').onclick=()=>sty.showModal();
  dress();
  view.palette(()=>{ dress(); render(); });
  addEventListener('resize',render);
  document.fonts?.ready.then(render);
  Computer.undo(()=>({S,cpu,begun}),was=>{
    EndShow.reset(); $('end').hidden=true; board.closest('.desk').inert=false;
    stop(); ({S,cpu,begun}=was); arrived([]); arrived(S.hand[0]); turn();
  });
  const saved=read(key,{});
  if (whole(saved) && (!today || saved.day===today)) {
    ({S,cpu,begun,local}=saved); local=!!local;
    Soli.round?.(begun);
    alone.resize(S.o.players);
    me=local && S.turn>=0 ? S.turn : 0;
    if (today) CardReview.deal(T,base,today,begun); else if ($('day')) CardReview.deal(T,base,'',begun);
    turn();
    requestAnimationFrame(()=>requestAnimationFrame(()=>board.classList.add('ready')));
  } else {
    if ($('day')) CardReview.deal(T,base,today,false);
    newGame();
  }
})();
