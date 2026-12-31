 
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
 
 
const Travel = (() => {
  const board = document.getElementById('board'), still = matchMedia('(prefers-reduced-motion: reduce)');
  const easing = 'cubic-bezier(.25,.7,.3,1)';
  const frame = (a,b,zoom) => 'translate('+(a.left-b.left)/zoom+'px,'+(a.top-b.top)/zoom+'px) scale('+(a.width/b.width || 1)+')';
  const slide = (e,frames,duration) => e.animate(frames.map(transform => ({transform,transformOrigin:'0 0',zIndex:9})),{duration,easing});
   
  function spot(hand,width) {
    if (!hand) return;
    const r = hand.getBoundingClientRect(), one = [...hand.children].reverse().find(e => !e.matches('small,.heap'))?.getBoundingClientRect(), w = one?.width || width || r.width;
    return {left:r.left+(r.width-w)/2,top:r.top+(r.height-(one?.height || r.height))/2,width:w};
  }
   
 
  function draw(render,{from,to,time = 340} = {}) {
    if (still.matches || document.hidden) return render();
    const before = new Map([...board.querySelectorAll('[data-c]')].map(e => [e.dataset.c,{e,r:e.getBoundingClientRect()}]));
    render();
    const base = board.getBoundingClientRect(), zoom = base.width/board.offsetWidth || 1;
    for (const e of board.querySelectorAll('[data-c]')) {
      const c = e.dataset.c, a = before.get(c)?.r || from?.(+c), b = e.getBoundingClientRect();
      before.delete(c);
      if (a && b.width && Math.abs(a.left-b.left)+Math.abs(a.top-b.top)+Math.abs(a.width-b.width) > 1.5) slide(e,[frame(a,b,zoom),'none'],time);
    }
    const layer = document.createElement('div'), ways = [];
    layer.className = 'underway'; layer.inert = true;
    layer.style.cssText = 'position:absolute;inset:0;pointer-events:none';
    for (const [c,{e,r}] of before) {
      const way = to?.(+c), goal = way?.getBoundingClientRect?.() || way;
      if (!goal || !r.width) continue;
      const copy = e.cloneNode(true);
      copy.removeAttribute('data-c');
      copy.style.cssText = 'position:absolute;margin:0;translate:none;left:'+((r.left-base.left)/zoom-board.clientLeft)+'px;top:'+((r.top-base.top)/zoom-board.clientTop)+'px;width:'+r.width/zoom+'px';
      layer.append(copy);
      ways.push([copy,['none',frame(goal,r,zoom)]]);
    }
    if (!ways.length) return;
    board.append(layer);
    Promise.all(ways.map(([copy,frames]) => slide(copy,frames,time*1.3).finished)).then(() => layer.remove(),() => {});
  }
  return {draw,spot,still};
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
var Scopone = (() => {
  const seats = [0,1,2,3], teams = [0,1];
  const rank = c => c % 10 + 1, suit = c => Math.floor(c / 10);
  const prime = c => [16,12,13,14,15,18,21,10,10,10][c % 10];
  const sum = cards => cards.reduce((n,c) => n + rank(c),0);
  let random = Math.random;

  function deal(first, nine) {
    for (;;) {
      const deck = Array.from({length:40},(_,i) => i), hand = seats.map(() => []), table = [];
      for (let i=39;i>0;i--) {
        const j = Math.floor(random()*(i+1));
        [deck[i],deck[j]] = [deck[j],deck[i]];
      }
      for (const n of nine ? [3,3,3] : [5,5]) {
        for (const p of seats) hand[(first+p)%4].push(...deck.splice(-n));
        if (nine && table.length<4) table.push(...deck.splice(-2));
      }
      if (!nine || sum(table)>10 && table.filter(c=>rank(c)===10).length<3) return {hand,table};
    }
  }
  function start(o={}, prev, cards) {
    const round = (prev?.round ?? -1)+1, first = round%4;
    return {o:{target:21,nine:false,napola:false,...o},round,first,turn:first,score:prev?.score.slice() || [0,0],
      pile:[[],[]],sweeps:[[],[]],last:null,...(cards || deal(first,o.nine))};
  }
   
  function view(r,seat) {
    if (!r.deal) return r;
    const {hand,table} = r.deal;
    return {...r,deal:{table,hand:hand.map((h,p)=>p===seat?h:h.map(()=>-1))}};
  }
  function takes(c,table) {
    const equal = table.filter(x=>rank(c)===rank(x));
    if (equal.length) return equal.map(x=>[x]);
    const choices = [], picked = [];
    function add(i,left) {
      if (!left) { choices.push(picked.slice()); return; }
      for (;i<table.length;i++) if (rank(table[i])<=left) {
        picked.push(table[i]);
        add(i+1,left-rank(table[i]));
        picked.pop();
      }
    }
    add(0,rank(c));
    return choices.length ? choices : [[]];
  }
  function count(s) {
    const best = s.pile.map(h=>seats.map(i=>h.filter(c=>suit(c)===i).sort((a,b)=>prime(b)-prime(a))[0]));
    const prim = best.map(h=>h.includes(undefined)?null:h.reduce((n,c)=>n+prime(c),0));
    const cards = s.pile.map(h=>h.length), coins = s.pile.map(h=>h.filter(c=>c>=30).length);
    const most = a => teams.map(p=>+((a[p]??0)>(a[1-p]??0)));
    const points = {cards:most(cards),coins:most(coins),sette:s.pile.map(h=>+h.includes(36)),prim:most(prim),scope:s.sweeps.map(h=>h.length)};
    if (s.o.napola) points.napola = s.pile.map(h=>{
      let n=0;
      while (n<10 && h.includes(30+n)) n++;
      return n>=3?n:0;
    });
    const total = teams.map(p=>Object.values(points).reduce((n,row)=>n+row[p],0));
    return {cards,coins,best,prim,points,total};
  }
  function finish(s) {
    s.rest = s.table.splice(0);
    s.pile[s.last.p%2].push(...s.rest);
    const result = count(s);
    s.score = s.score.map((n,p)=>n+result.total[p]);
    const over = Math.max(...s.score)>=s.o.target && s.score[0]!==s.score[1];
    const [a,b] = over?s.score:result.total;
    s.result = {...result,over,p:a===b?-1:+(a<b)};
  }
   
  const moves = s => (s.o.nine?36:40)-s.hand.reduce((n,h)=>n+h.length,0);
  const layer = (s,c) => s.laid?.[c]==null ? null : (s.first+s.laid[c])%4;
   
  function play(s,m,logged=false) {
    const p=s.turn, h=s.hand[p], [c,...take]=m, i=h.indexOf(c);
    if (s.result || (!logged && (i<0 || !takes(c,s.table).some(t=>t.length===take.length && t.every((x,j)=>x===take[j]))))) return;
    h.splice(i<0?0:i,1);
    const end=s.hand.every(a=>!a.length);
    s.turn=(p+1)%4;
    s.move={p,c,take};
    if (!take.length) {
      s.table.push(c);
      s.laid={...s.laid,[c]:moves(s)-1};
    }
    else {
      s.table=s.table.filter(x=>!take.includes(x));
      s.last=s.move;
      s.pile[p%2].push(c,...take);
      if (!end && !s.table.length) {
        s.move.scopa=true;
        s.sweeps[p%2].push(c);
      }
    }
    if (end) finish(s);
    return m;
  }

   
   
  function choose(s,p,level) {
    const hand=s.hand[p], table=s.table, gear=Levels.gear('scopone',level,random);
    let moves=hand.flatMap(c=>takes(c,table).map(t=>[c,...t]));
     
     
    if (table.length===1 && s.last?.scopa && s.last.p===(p+2)%4) {
      const follow=moves.filter(m=>m.length===2);
      if (follow.length) moves=follow;
    }
    if (moves.length===1) return moves[0];
    const unseen=Array(11).fill(4), odd=Array(11).fill(0);
    for (const pile of s.pile) for (const c of pile) {
      unseen[rank(c)]--; odd[rank(c)]^=1;
    }
    for (const c of [...table,...hand]) unseen[rank(c)]--;
    const dealer=(s.first+3)%4, keep=p%2===dealer%2;
    const left=s.hand.reduce((n,h)=>n+h.length,0);
    const worth=c=>c===36?88:4+(c>=30?10:0)+(rank(c)===7?24:rank(c)===6?9:rank(c)===1?4:0)
      +(s.o.napola && c>=30 && c<=32?28:0);
    let top=-Infinity, best;
    for (const m of moves) {
      const [c,...take]=m, rest=take.length?table.filter(t=>!take.includes(t)):[...table,c];
      const sweep=!rest.length && left>1;
      let v=random()*.1;
      if (gear===1) v+=random()*45+(take.length?12:0)+(sweep?55:0);
      else {
        const n=sum(rest);
        if (take.length) v+=m.reduce((a,t)=>a+worth(t),0)+(sweep?160:0);
        else v-=worth(c)*.72;
         
         
        if (left>2 && n<=10 && n && unseen[n]) v-=gear===3?115+unseen[n]*13:68;
        if (gear===3) {
          if (take.length>1) {
            const parity=odd.slice();
            for (const t of m) parity[rank(t)]^=1;
            for (let k=1;k<=10;k++) v+=(odd[k]-parity[k])*(keep?1:-1)*(k===7?21:4);
          }
          if (!take.length) {
            if (!unseen[rank(c)]) v+=17;
            if (rank(c)===7 && hand.filter(t=>rank(t)===7).length>1) v-=24;
            if (unseen[rank(c)] && c===36) v-=100;
          }
          if (keep && unseen[7] && rest.length>1 && !rest.some(t=>rank(t)===7) && takes(6,rest)[0].length) v-=19;
          if (p===dealer && hand.length>1 && rank(c)===7 && !odd[7] && !take.some(t=>rank(t)===7)) v-=18;
           
           
          if (left===2) {
            const known=new Set([...s.pile[0],...s.pile[1],...table,...hand]);
            let x=0;
            while (known.has(x)) x++;
            v=Infinity;
            for (const reply of takes(x,rest)) {
              const t={...s,table:table.slice(),hand:seats.map(i=>i===p?hand.slice():[]),pile:s.pile.map(a=>a.slice()),sweeps:s.sweeps.map(a=>a.slice())};
              t.hand[dealer]=[x];
              play(t,m,true); play(t,[x,...reply],true);
              v=Math.min(v,t.score[p%2]-t.score[1-p%2]);
            }
          }
        }
      }
      if (v>top) { top=v; best=m; }
    }
    return best;
  }
  return {start,deal,view,takes,count,moves,layer,play,choose,rank,prime,setRandom:f=>{ random=f; }};
})();
if (typeof module==='object') module.exports=Scopone;
 
 
 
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
  const $=id=>document.getElementById(id), cfg=JSON.parse($('cfg').textContent), T=cfg.t, G=Scopone;
  const board=$('board'), panel=$('rulesBox'), style=$('sty'), deck=deckView(cfg);
  const read=(k,d)=>{ try { return JSON.parse(Soli.store.getItem(k))??d; } catch { return d; } };
  const write=(k,v)=>{ try { Soli.store.setItem(k,JSON.stringify(v)); } catch {} };
  const key='solicards-scopone-'+Soli.edition;
  const rules={players:4,...Object.fromEntries(cfg.options.map(o=>[o.id,o.def])),...read(key+'-rules',{})};
   
  [T.cardSeats.left,T.cardSeats.right]=[T.cardSeats.right,T.cardSeats.left];
  const names=CardReview.seats(cfg,4,render,true).names, sides=[T.us,T.them];
  const look=read('solicards-look',{table:'green',back:'red'});
  const paint=()=>{ for (const k of ['table','back']) if (look[k]) document.documentElement.dataset[k]=look[k]; };
  const suit=c=>Math.floor(c/10), label=c=>deck.label(c%10,suit(c));
  const card=c=>'<i class="mini" role="img" aria-label="'+label(c)+'" style="--s:'+suit(c)+';--r:'+c%10+'"></i>';
  const escape=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const dialog=document.createElement('dialog');
  dialog.className='rules scpDialog';
  document.body.append(dialog);
  const controls=document.createElement('div'),last=document.createElement('button');
  controls.className='scpTools';
  last.className='scpLast'; last.textContent=T.lastTrick;
  $('last-move').before(controls);
  let s,day='',seed,timer,next,quick=false,collecting=false,hint,selection,level=read(key+'-opt',2);
  const me=()=>Friends.active?Friends.seat:0, ours=()=>me()%2;
  const order=()=>[ours(),1-ours()];
  const name=p=>Friends.active?Friends.name(p):names[p];
  const ready=()=>s && !s.result && !collecting && (Friends.active?Friends.mine:!s.turn);
   
  const due=()=>collecting && !Friends.active && !s.result && !s.turn;
  const slot=()=>key+(day?'-today':'');
  function save() { if (!Friends.active) write(slot(),{day,seed,s}); }
   
   
  const stop=()=>{ clearTimeout(timer); next=null; };
  const hurry=()=>{ const what=next; stop(); what?.(); };
  const later=(what,ms)=>{ stop(); next=what; timer=setTimeout(hurry,Computer.delay(Travel.still.matches?ms*.7:quick && ms<800?ms*.4:ms)); };

  function pile(i) {
    const p=order()[i], n=s.pile[p].length, sweep=s.sweeps[p].at(-1);
    return '<div class="scpPile'+(i?' them':'')+'" data-pair="'+p+'"><div class="scpStack'+(n?' full':'')+'">'+
      (sweep!=null?card(sweep):'')+'</div><span>'+sides[i]+(s.sweeps[p].length?' · '+s.sweeps[p].length:'')+'</span></div>';
  }
   
  const acting=()=>s.result?-1:collecting?s.move.p:s.turn;
  function backs(offset) {
    const p=(me()+offset)%4, h=s.hand[p], dealer=p===(s.first+3)%4, on=acting()===p;
    const text=Friends.active?String(p+1)+(offset===2?' · '+T.partner:''):names[p];
    return '<div class="scpSeat seat'+offset+(offset%2?' them':'')+(on?' active':' shade')+'" data-seat="'+p+'">'+
      '<div class="scpFan" aria-hidden="true">'+h.map(()=>'<i></i>').join('')+'</div>'+
      '<span title="'+escape(text)+'">'+escape(text)+(Friends.active?Friends.badge(p):'')+'</span>'+(dealer?'<small>'+T.dealer+'</small>':'')+'</div>';
  }
  function layout() {
    if (!s) return;
    const w=board.clientWidth, flat=Soli.sideways(), top=board.getBoundingClientRect().top+scrollY;
    const room=Soli.height()-top-(Friends.active?65:flat?52:50);
    const height=Math.max(flat?216:300,Math.min(800,room)), rows=w<610 && !flat?2:1;
    const head=Math.min(135,Math.max(58,height*.205)), gap=w<610?5:9;
    const ratio=deck.pack.ratio;
    const cols=10/rows;
    const cw=Math.floor(Math.min(110,(w-(cols-1)*gap-4)/cols,(height-head-32)*.62/rows/ratio));
    const handHeight=(cw*ratio+gap)*rows;
    const free=height-head-handHeight-33;
    const side=Math.min(133,Math.max(63,w*.15));
     
     
    const zones=[[],[],[]], span=w-2*side-6, row=z=>Math.ceil(z.length/lines);
    const seat=e=>e.dataset.by==null?null:(e.dataset.by-me()+4)%4;
     
    const when=e=>e.matches('.leadCard,.closing')?99:s.laid?.[e.dataset.c] ?? -1;
    for (const e of [...board.querySelectorAll('.scpField>span')].sort((a,b)=>when(a)-when(b))) zones[seat(e)===3?0:seat(e)===1?2:1].push(e);
    let mid=0, lines=1;
    for (let r=1;r<=3;r++) {
      const col=zones.reduce((n,z)=>n+Math.ceil(z.length/r),0)||1;
      const size=Math.min((span-5*(col-1))/col,(free-12-5*(r-1))/r/ratio);
      if (size>mid) [mid,lines]=[size,r];
    }
    mid=Math.floor(Math.min(110,mid,cw*1.35));
    const [left,middle,right]=zones.map(z=>row(z)*(mid+5)), high=mid*ratio, upper=(free-lines*high-(lines-1)*5)/2;
    const start=Math.max(left,Math.min((span+5-middle)/2,span+5-right-middle)), lift=lines>1?0:Math.min(upper-6,high*.18);
    zones.forEach((z,i)=>z.forEach((e,n)=>{
      const x=n%row(z)*(mid+5), y=Math.floor(n/row(z))*(high+5);
      e.style.left=(i===2?span-mid-x:(i?start:0)+x)+'px';
      e.style.top=upper+y+(seat(e)===2?-lift:seat(e)===0?lift:0)+'px';
    }));
    const back=Math.min(head*.57/ratio,free/(ratio+1.6),side*.53);
     
     
    const sideBack=Math.min(back,Math.max(11,(free-(w<610?35:44))/(ratio+1.08)));
    board.style.height=height+'px';
    for (const [k,v] of Object.entries({head,side,back,sideBack,gap,handHeight,cw,mid}))
      board.style.setProperty('--scp-'+k,v+'px');
    board.style.setProperty('--scp-width',(cols*cw+(cols-1)*gap+.5)+'px');
    deck.layout(cw,false);
    board.classList.remove('jumbo');
  }
  const own=()=>HandEnd.from(board.querySelector('.scpHand'));  
  function render() {
    if (!s) return;
    const move=s.move, final=s.result, take=final?s.last:collecting?move:null;
    const table=take?.take.length?[take.c,...take.take,...s.table]:s.table;
    const hintSet=hint?.slice(1) || [];
     
    const fresh=final?99:G.moves(s)-(s.turn-me()+3)%4;
    const play=ready(), hand=s.hand[me()].slice().sort((a,b)=>a%10-b%10 || a-b);
    const facing=Friends.active && !Friends.started;
    const turn=final?T.lastTrick+' · '+name(s.last.p):facing?'':take?.scopa?name(take.p)+' · '+T.scopa:
      collecting?name(move.p)+' · '+label(move.c):play?T.turn:name(s.turn);
    const msg=!move && !facing && !s.table.length && play?T.first:turn;
    const middle=table.map(c=>{
      const led=c===(collecting?move.c:take?.c), by=c===take?.c?take.p:G.layer(s,c);
      return '<span data-c="'+c+'"'+(by==null?'':' data-by="'+by+'"')+' class="'+(final?led?'closing':'':led?'leadCard':take?.take.includes(c)||hintSet.includes(c)?'taken':'')+
        (s.laid?.[c]>=fresh || led && collecting && by!==me()?' drawn':'')+'">'+card(c)+'</span>';
    }).join('');
    board.innerHTML='<div class="scpHead">'+pile(0)+backs(2)+pile(1)+'</div>'+
      '<div class="scpMiddle">'+backs(3)+'<div class="scpField">'+middle+'</div>'+backs(1)+'</div>'+
      '<div class="scpTurn" role="status">'+escape(msg)+(s.first===((me()+1)%4) && !final?' · '+T.dealer+' '+T.you:'')+'</div>'+
      '<div class="scpHand">'+hand.map(c=>'<button data-c="'+c+'" aria-label="'+label(c)+'"'+(play || due()?'':' disabled')+
        (hint?.[0]===c?' class="advised"':'')+'>'+card(c)+'</button>').join('')+'</div>';
    board.dataset.turn=final?'end':play?'me':'other';
    if (play) quick=false;
    last.disabled=!s.last;
    $('hint').disabled=!play;
    Computer.free(!Friends.active && (play || !!final),!Friends.active && play);
    const scores=order().map((p,i)=>'<span'+(i?' class="them"':'')+'>'+sides[i]+' <b>'+s.score[p]+'</b></span>').join('  ·  ')+'  ·  '+T.target+' '+s.o.target;
    $('scoreline').innerHTML='<span>'+scores+'</span>';
    if (Friends.active) controls.querySelector('span').innerHTML=scores;
    layout();
    if (final) HandEnd.place(own());
    if (play && Soli.keyboard) board.querySelector('.scpHand button')?.focus({preventScroll:true});
  }
   
  function draw() {
    const m=s.move, heap=()=>board.querySelector('[data-pair="'+m.p%2+'"] .scpStack'), n=s.pile[m.p%2].length;
    Travel.draw(render,{from:c=>c===m.c && Travel.spot(board.querySelector('[data-seat="'+m.p+'"] .scpFan'),14),to:heap});
    if (collecting || Travel.still.matches || !m.take.length || s.result) return;
     
    const late=m.scopa?heap().firstElementChild:n===m.take.length+1 && heap();
    if (late) late.animate({opacity:[0,0]},400);
  }
  function detail(state) {
    const r=state.result;
    if (!r) return '';
    const cells=fn=>order().map(p=>'<td>'+fn(p)+'</td>').join('');
    const row=(text,fn,cls='')=>'<tr class="'+cls+'"><th>'+text+'</th>'+cells(fn)+'</tr>';
    const pts=k=>row(T[k],p=>{
      const n=r.points[k][p], value=r[k]?.[p];
      const fact=value!=null?'('+value+') ':k==='prim'?T.noSuit+' ':'';
      return fact+(n?'<b>+'+n+'</b>':'0');
    });
    const prim=row('',p=>r.best[p].map(c=>c==null?'':'<span>'+card(c)+'<small>'+G.prime(c)+'</small></span>').join(''),'scpBest');
    const table='<table class="scpCount"><thead><tr><th></th><th>'+T.us+'</th><th>'+T.them+'</th></tr></thead><tbody>'+
      pts('cards')+pts('coins')+pts('sette')+pts('prim')+prim+pts('scope')+(state.o.napola?pts('napola'):'')+
      row(T.total,p=>r.total[p],'sum')+row(T.game,p=>state.score[p],'sum')+'</tbody></table>'+
      (state.rest.length?'<div class="scpRest">'+T.rest+' · '+sides[+(state.last.p%2!==ours())]+' '+state.rest.map(card).join('')+'</div>':'');
    return table;
  }
  function end() {
    const {over,p}=s.result, won=p===0;
    $('endh').textContent=over?won?T.won:T.lost:p<0?T.draw:won?T.handWon:T.handLost;
    $('endb').innerHTML=detail(s);
    $('endgo').textContent=over?day?T.returnGame:T.again:T.next;
    $('endgo').onclick=()=>over && day?open(''):deal(over);
    const [line,named]=HandEnd.rank(sides,order().map(i=>s.result.total[i]));
    HandEnd.show(T,line+(over ? ' · '+$('endh').textContent : ''),{won,short:!over,room:own(),named});
    if (over && day) Soli.finish(cfg.game,day);
  }
  function schedule() {
    stop();
    if (Friends.active || !s || s.result || !s.turn || document.querySelector('dialog[open]')) return;
    later(()=>{
      if (Friends.active || document.querySelector('dialog[open]')) return;
      const l=day?2:s.turn===2?Math.max(level,2):level;
      move(G.choose(s,s.turn,l));
    },640);
  }
  function showMove() {
    stop();
    hint=null;
    collecting=!!s.move && !s.result;
    if (s.move) draw(); else render();
    if (s.move) Soli.speak(name(s.move.p),label(s.move.c),s.move.take.map(label).join(', '));
    if (collecting) later(()=>{
      collecting=false;
      draw();
      schedule();
    },s.move.take.length?1250:780);
    else if (!Friends.active) s.result?end():schedule();
  }
  function move(m) {
    if (Friends.play(m)) return;
    if (!G.play(s,m)) return;
    save(); showMove();
  }
  function showDialog(html) {
    for (const k of ['--deck','--ratio','--cols']) dialog.style.setProperty(k,getComputedStyle(board).getPropertyValue(k));
    dialog.innerHTML=html;
    dialog.showModal();
  }
  last.onclick=()=>{
    const {c,take,p,scopa}=s.last;
    showDialog('<h2>'+T.lastTrick+' · '+escape(name(p))+'</h2><div>'+card(c)+' <span>→</span> '+take.map(card).join('')+'</div>'+
      (scopa?'<p>'+T.scopa+'</p>':'')+'<button class="done">'+T.close+'</button>');
  };
  function choose(c) {
    if (due()) hurry();
    if (!ready() || !s.hand[me()].includes(c)) return;
    const all=G.takes(c,s.table);
    if (all.length===1) { Soli.played(); return move([c,...all[0]]); }
    if (Friends.active) Friends.draft([c]);
    selection={all,c};
    showDialog('<h2>'+T.cardChoice+' '+card(c)+'</h2><section>'+all.map((t,i)=>'<button data-take="'+i+'">'+t.map(card).join('')+'</button>').join('')+'</section><button class="done">'+T.cancel+'</button>');
  }
  dialog.oncancel=()=>{ if (Friends.active) Friends.draft([]); };
  dialog.onclick=e=>{
    const b=e.target.closest('button');
    if (!b && e.target!==dialog) return;
    dialog.close();
    if (Friends.active) Friends.draft([]);
    if (b?.dataset.take!=null && ready()) {
      Soli.played();
      move([selection.c,...selection.all[b.dataset.take]]);
    }
  };
  board.onclick=e=>{
    const b=e.target.closest('[data-c]');
    if (b?.matches('button')) choose(+b.dataset.c);
    else if (next && !e.target.closest('button')) { quick=true; hurry(); }
  };
  document.addEventListener('keydown',e=>{
    if (!ready() || !Soli.gameKey(e,board)) return;
    const n=Soli.digits(e.key);
    if (/^\d$/.test(n)) board.querySelectorAll('.scpHand button')[(+n||10)-1]?.click();
  });
  $('hint').onclick=()=>{
    if (!ready()) return;
    const old=seed;  
    hint=G.choose(s,me(),3);
    seed=old;
    render(); Soli.hintFocus(board.querySelector('.advised'));
  };
  const challenge=Soli.challenge(T,null,()=>{
    const regular=read(key,null)?.s;
    return {started:!!s?.move,resume:regular?.move && !regular.result?.over?()=>open(''):null};
  });
  function deal(fresh) {
    stop(); EndShow.reset(); Computer.reset(); Computer.forget();
    hint=null; collecting=false;
     
    if (day && !fresh) seed=Number(day.replaceAll('-',''))+1000003*(s.round+1)>>>0;
    s=fresh?G.start(day?{}:rules):G.start(s.o,s);
    save(); render(); schedule();
  }
  function open(date) {
    stop(); EndShow.reset(); Computer.forget();
    day=date; collecting=false; hint=null;
    if (day) {  
      const url=new URL(location.href); url.searchParams.set('daily','');
      try { history.replaceState(history.state,'',url); } catch {}
    }
    const saved=read(slot(),null);
    s=saved?.day===day?saved.s:null;
    Soli.round?.(s?.move);
    seed=s?saved.seed:Number(day.replaceAll('-',''));
    G.setRandom(day?()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296:Math.random);
    $('day').setAttribute('aria-pressed',!!day);
    $('opt').disabled=!!day;
    $('opt').value=day?2:level;
    challenge(day);
    if (!s) deal(true);
    else { render(); s.result?end():schedule(); }
  }
  $('day').onclick=()=>open(day===Soli.dealDate()?'':Soli.dealDate());
  $('new').onclick=()=>{
    const fresh=()=>day?open(''):deal(true);
    if (!s.move && !s.round || s.result?.over) return fresh();
    Soli.confirmNew(T,fresh);
  };
  $('opt').onchange=()=>{level=+$('opt').value;write(key+'-opt',level);};
  function fill() {
    panel.innerHTML='<h2>'+T.rules+'</h2>'+cfg.options.map(o=>{
        const text='<span>'+o.label+(o.note?'<small>'+o.note+'</small>':'')+'</span>';
        return '<label class="opt">'+(o.values?text+'<select data-o="'+o.id+'">'+o.values.map(v=>'<option'+(rules[o.id]===v?' selected':'')+'>'+v+'</option>').join('')+'</select>':
          '<input type="checkbox" data-o="'+o.id+'"'+(rules[o.id]?' checked':'')+'>'+text)+'</label>';
      }).join('')+'<p class="note">'+T.rulesNote+'</p><button class="done">'+T.done+'</button>';
  }
  $('rules').onclick=()=>{fill(); panel.showModal();};
  panel.onclick=e=>{
    if (e.target===panel || e.target.closest('.done')) panel.close();
  };
  panel.onchange=({target:b})=>{
    if (!b.dataset.o) return;
    rules[b.dataset.o]=b.type==='checkbox'?b.checked:+b.value;
    write(key+'-rules',rules);
  };
  style.innerHTML=Object.entries({table:['green','blue','wine','night'],back:['red','blue','green','black']}).map(([k,v])=>
    '<div>'+v.map(x=>'<button class="sw sw-'+k+'" data-k="'+k+'" data-v="'+x+'" aria-label="'+T.styles[k]+' '+T.styles[x]+'"></button>').join('')+'</div>').join('');
  style.onclick=e=>{
    const b=e.target.closest('button');
    if (!b) { if (e.target===style) style.close(); return; }
    look[b.dataset.k]=b.dataset.v; write('solicards-look',look); paint();
  };
  $('style').onclick=()=>style.showModal();
  deck.palette(()=>{ deck.dress(); render(); });
  paint(); deck.dress();
  addEventListener('resize',layout);
  document.addEventListener('close',()=>{ if (!collecting) schedule(); },true);
  Computer.undo(()=>({s,seed}),was=>{
    stop(); EndShow.reset(); $('end').hidden=true; board.closest('.desk').inert=false;
    ({s,seed}=was); collecting=false; hint=null; save(); render(); schedule();
  });
  $('opt').value=level;  
  Friends.mount(G,rules,(state,frame)=>{
    if (state) {
      s=state;
      if (frame) showMove();
      else {
        stop(); collecting=false; render();
        const [card]=Friends.draft();
        if (ready() && s.hand[me()].includes(card) && G.takes(card,s.table).length>1) choose(card);
      }
    } else render();
    requestAnimationFrame(layout);
    return s.move?.take.length?1900:1500;
  },()=>'',null,()=>{},detail);
  controls.append(last,document.createElement('span'));  
  Friends.solo(()=>open(new URLSearchParams(location.search).has('daily')?Soli.dealDate():''));
})();
