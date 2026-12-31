 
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
 
 
var Senet = (() => {
  const start=()=>({turn:0,teams:[[1,3,5,7,9],[2,4,6,8,10]],home:[0,0],cast:true});
  const weight=[0,4,6,4,1,1];
  const value=mask=>((mask&1)+(mask>>1&1)+(mask>>2&1)+(mask>>3&1))||5;
  const bonus=n=>n===1 || n===4 || n===5;
  function cell(at) {
    const row=Math.floor((at-1)/10), col=(at-1)%10;
    return [row===1?9-col:col,row];
  }
  function destination(teams,p,from,n) {
    const at=from+n;
    if (from<26 ? at>26 : from===26 ? at>30 : at!==31) return 0;
    if (at!==27) return teams[p].includes(at)?0:at;
    let back=15;
    while (teams[0].includes(back) || teams[1].includes(back)) back--;
    return back;
  }
  function legal(s) {
    if (s.cast || s.winner!=null) return [];
    const moves=[], {teams,turn:p}=s, n=value(s.mask);
    for (const from of teams[p]) {
      const to=destination(teams,p,from,n);
      if (to) moves.push({code:from,from,n,to,swap:teams[1-p].includes(to),water:from+n===27});
    }
    return moves;
  }
  function trail({from,n,to,water}) {
    const steps=Array.from({length:n},(_,i)=>from+i+1);
    if (water) steps.push(to);
    return steps;
  }
  function advance(teams,p,from,to) {
    const own=teams[p], other=teams[1-p], i=own.indexOf(from), j=other.indexOf(to);
    if (j>=0) other[j]=from;
    if (to===31) own.splice(i,1);
    else own[i]=to;
  }
   
  function next(s,action) {
    if (!action || s.winner!=null) return null;
    const {turn:by}=s;
    if (action.kind==='roll') {
      const {mask}=action;
      if (!s.cast || !Number.isInteger(mask) || mask<0 || mask>15) return null;
      const n=value(mask), pass=!s.teams[by].some(from=>destination(s.teams,by,from,n));
      return {...s,mask,turn:pass?1-by:by,cast:pass,last:{by,mask,n,pass}};
    }
    if (action.kind!=='move') return null;
    const m=legal(s).find(x=>x.code===action.move);
    if (!m) return null;
    const teams=s.teams.map(row=>row.slice()), home=s.home.slice();
    advance(teams,by,m.from,m.to);
    if (m.to===31) home[by]++;
    const won=home[by]===5, again=!won && bonus(m.n);
    const t={...s,teams,home,cast:!won,turn:won || again?by:1-by,last:{...m,by,again}};
    if (won) t.winner=by;
    return t;
  }
   
   
  function solo(s,action) {
    const t=next(s,action);
    if (!t || action.kind!=='move' || s.turn!==(s.seat??0)) return t;
    const {past=[],...before}=s;
    return {...t,past:[...past,before]};
  }
  function undo(s) {
    if (!s.past?.length) return null;
    const before=s.past.at(-1);
    return s.past.length===1 ? before : {...before,past:s.past.slice(0,-1)};
  }
   
  function act(s,a) {
    const t=next(s,a);
    if (!t) return false;
    Object.assign(s,t);
    return true;
  }
  const roll=(s,mask)=>act(s,{kind:'roll',mask});
  const play=(s,move)=>act(s,{kind:'move',move});

   
   
  const worth=x=>x<26?x:x===26?28:x===28?31:x===29?32:x===30?30:36;
  function gain(teams,p,from,to) {
    return (worth(to)-worth(from))*(teams[1-p].includes(to)?2:1);
  }
  function outlook(teams,p) {
    let v=0;
    for (let n=1;n<=5;n++) {
      let best=-Infinity;
      for (const x of teams[p]) {
        const to=destination(teams,p,x,n);
        if (!to) continue;
        const win=to===31 && teams[p].length===1;
        best=Math.max(best,win?80:gain(teams,p,x,to)+(bonus(n)?2:0));
      }
      v+=weight[n]*(best===-Infinity?0:best);
    }
    return v/16;
  }
  function queue(team) {
    let near=0;
    for (const x of team) if (x>=21 && x<26) near++;
    return (team.includes(26)?near*1.6:0)+Math.max(0,near-1)*0.7;
  }
  function evaluate(teams,p,m) {
    const after=[teams[0].slice(),teams[1].slice()];
    advance(after,p,m.from,m.to);
    if (!after[p].length) return Infinity;
    const q=1-p;
    const own=outlook(after,p), other=outlook(after,q);
    return gain(teams,p,m.from,m.to)+queue(after[q])-queue(after[p])+
      (bonus(m.n)?own-0.4*other:0.4*own-other);
  }
  function choose(s,level,random=Math.random) {
    const moves=legal(s);
    if (!moves.length) return;
    if (level===1) return moves[Math.floor(random()*moves.length)].code;
     
    if (level===2 && random()<0.2) {
      const safe=moves.filter(m=>!m.water);
      if (safe.length) return safe[Math.floor(random()*safe.length)].code;
    }
    let best=-Infinity, code;
    for (const m of moves) {
      const score=level===2 ?
        (m.water?-10:m.to===31?6:m.swap?4:m.to===26?2:0)+random() :
        evaluate(s.teams,s.turn,m);
      if (score>best) { best=score; code=m.code; }
    }
    return code;
  }
  return {start,cell,value,bonus,legal,trail,next,solo,undo,roll,play,choose};
})();
if (typeof module==='object') module.exports=Senet;
 
 
var SenetBoard=(()=>{
  const W=1652, H=532, OFF=31;
  const cell=at=>{ const r=Math.floor((at-1)/10), c=(at-1)%10; return [r===1?9-c:c,r]; };
  const left=c=>(106+160*c)/W*100, top=r=>(106+160*r)/H*100;
  const place=([c,r])=>'left:'+left(c).toFixed(2)+'%;top:'+top(r).toFixed(2)+'%';
  const man=side=>'/img/senet-'+(side?'spool':'cone')+'.webp';
   
  const size=[.53,.64];
   
  const stick=up=>'<svg viewBox="0 0 16 68" aria-hidden="true"><path d="M8 1C11.6 1 13.6 3.4 14 7Q15.2 34 14 61C13.6 64.6 11.6 67 8 67S2.4 64.6 2 61Q.8 34 2 7C2.4 3.4 4.4 1 8 1Z" fill="'+(up?'#f4dfb0':'#4b2712')+'" stroke="'+(up?'#8d5a2b':'#1f0d05')+'" stroke-width="1.3"/>'+
    (up?'<path d="M5.6 7V61M10.4 7V61" stroke="#c99a5e" stroke-width=".9" fill="none"/>':'<path d="M5 8Q3.8 34 5 60" stroke="#9a6238" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M2.2 13H13.8M2.2 55H13.8" stroke="#1f0d05" stroke-width="1.2"/>')+'</svg>';
  return {W,H,OFF,cell,left,top,place,man,size,stick};
})();
if(typeof module==='object') module.exports=SenetBoard;
(()=>{
  const C=Senet, B=SenetBoard, $=id=>document.getElementById(id), board=$('board'), T=JSON.parse($('cfg').textContent).t;
  const key='solicards-senet-'+Soli.edition;
  const read=(k,d)=>{ try { return JSON.parse(Soli.store.getItem(k))??d; } catch { return d; } };
  const write=(k,v)=>{ try { Soli.store.setItem(k,JSON.stringify(v)); } catch {} };
  const say=(text,...x)=>text.replaceAll('{}',()=>x.shift());
  const quiet=matchMedia('(prefers-reduced-motion: reduce)');
  const look=read('solicards-look',{}), OFF=B.OFF;
  let s, timer, settled, hint, level=read(key+'-opt',2);
  $('end').querySelector('.fan')?.remove();
  const over=()=>s.winner!=null, mine=()=>!over() && (Friends.active?Friends.mine:!s.turn);
  const color=side=>T.teams[side];
  const man=side=>'<img src="'+B.man(side)+'" alt="" draggable="false">';

  const seat=side=>'<section class="snSeat" data-side="'+side+'"><strong dir="auto"></strong><i data-who="'+side+'">'+man(side)+'</i><p dir="auto"></p><div class="snHome"></div></section>';
  board.innerHTML='<div class="snTable" dir="ltr">'+seat(1)+
    '<div class="snField"><img class="snWood" src="/img/senet-board.webp" width="1652" height="532" alt="" draggable="false"><div class="snMarks"></div><div class="snMen"></div></div>'+seat(0)+'</div>'+
    '<div class="snPanel"><div class="snHand"><button class="snSticks" id="snSticks" dir="ltr"></button><div class="snActs"></div></div>'+
    '<div class="snNote" role="status" dir="auto"></div></div>';
  const part=name=>board.querySelector('.'+name), side=n=>board.querySelector('.snSeat[data-side="'+n+'"]');

   
  function did(l) {
    const c=color(l.by);
    if(l.pass) return say(T.stuck,c,l.n);
    if(l.from==null) return say(T.threw,c,l.n);
    if(l.water) return say(T.water,c);
    if(l.to===OFF) return say(T.gotOff,c);
    return say(l.swap?T.swapped:T.moved,c,l.n);
  }
  function words(can) {
     
    const l=s.last||{}, c=color(s.turn), told=s.last && !Friends.active?did(l):'';
    if(over()) return [closing(),''];
    if(s.cast) return [say(l.again?T.more:T.turn,c),told];
    return [say(T.move,c,l.n),can?T.pick:''];
  }
  const closing=()=>say(T.lastOff,color(s.winner))+' '+say(T.others,color(1-s.winner),s.home[1-s.winner]);

  function paint(motion) {
    const can=mine(), moves=can?C.legal(s):[], l=s.last||{}, w=s.turn, alone=!Friends.active;
    board.dataset.turn=over()?'end':can?'me':'other';
     
    Computer.free(alone && (can || over()),alone && can && !s.cast);
    const at=(cl,n,more='',tag='i')=>'<'+tag+' class="'+cl+'" style="'+B.place(B.cell(n))+'"'+more+'></'+tag+'>';
    let marks='', men='';
    if(l.from!=null) {
      marks+=at('snStep snFrom',l.from);
      for(let n=l.from+1;n<=l.from+l.n && n<OFF;n++) marks+=at('snStep'+(n===l.to?' snLast':''),n);
      if(l.water) marks+=at('snStep snLast',l.to);
    }
    for(const m of moves) marks+=at('snRim'+(hint===m.code?' on':''),m.from)+at('snFoot',m.from);
    for(const p of [0,1]) for(const n of s.teams[p]) {
      const go=p===w && moves.some(m=>m.from===n);
      men+='<'+(go?'button data-code="'+n+'"':'span')+' class="snMan'+(go?' go':'')+(go && hint===n?' tip':'')+'" data-who="'+p+'" data-at="'+n+'" style="'+B.place(B.cell(n))+'"'+
        (go?'':' role="img"')+' aria-label="'+color(p)+' · '+n+'/30">'+man(p)+'</'+(go?'button':'span')+'>';
    }
     
    const ring=(m,cl,tag=at)=>tag('snRing'+cl+(hint===m.code?' tip':''),m.from+m.n,' data-code="'+m.code+'" aria-label="'+color(w)+' '+m.from+' → '+(m.to===OFF?T.off:m.from+m.n)+'"','button');
    part('snMarks').innerHTML=marks;
    part('snMen').innerHTML=men+moves.filter(m=>m.to!==OFF).map(m=>ring(m,m.swap?' hit':m.water?' wet':'')).join('');
    for(const p of [0,1]) {
      const box=side(p), leave=p===w && moves.find(m=>m.to===OFF);
      box.classList.toggle('active',p===w && !over());
      box.querySelector('strong').textContent=Friends.active?color(p):p?T.cpu:T.you;
      box.querySelector('p').innerHTML=T.off+' <bdi><b>'+s.home[p]+'</b>/5</bdi>';
       
      box.querySelector('.snHome').innerHTML=Array.from({length:s.home[p]},(_,i)=>'<i data-who="'+p+'"'+(l.to===OFF && l.by===p && i===s.home[p]-1?' class="snNew"':'')+'>'+man(p)+'</i>').join('')+
        (leave?ring(leave,'',(cl,n,more,tag)=>'<'+tag+' class="'+cl+'"'+more+'></'+tag+'>'):'');
    }
     
    const cast=can && s.cast, sticks=$('snSticks'), mask=s.mask??5;
    sticks.innerHTML=[0,1,2,3].map(i=>B.stick(mask>>i&1)).join('')+'<b>'+(s.mask==null?'':C.value(mask))+'</b>';
    sticks.disabled=!cast;
    sticks.setAttribute('aria-label',s.mask==null?T.cast:T.up+': '+(mask?C.value(mask):0)+' → '+C.value(mask));
    part('snActs').innerHTML=cast?'<button id="snCast">'+T.cast+'</button>':'';
    const [big,small]=words(can);
    part('snNote').innerHTML='<strong>'+big+'</strong><span>'+small+'</span>';
    $('hint').disabled=!can || !!cast;
    return motion && !quiet.matches?move(l):0;
  }
   
  function move(l) {
    if(l.from==null) {
      $('snSticks').querySelectorAll('svg').forEach((e,i)=>e.animate(
        [{translate:(i%2?12:-9)+'px -26px',rotate:(i%2?-200:170)+'deg'},{translate:'0 3px',rotate:'0deg',offset:.8},{translate:'0 0',rotate:'0deg'}],
        {duration:Computer.delay(330+i*45),easing:'ease-out'}));
      $('snSticks').querySelector('b').animate([{opacity:0},{opacity:0,offset:.99},{opacity:1}],{duration:Computer.delay(420)});
      return Computer.delay(560);
    }
    const p=l.by, field=part('snField').getBoundingClientRect(), pitch=field.width*160/B.W;
    const point=n=>{ const [c,r]=B.cell(n); return [field.left+B.left(c)/100*field.width,field.top+B.top(r)/100*field.height]; };
    const find=(who,n)=>part('snMen').querySelector('[data-who="'+who+'"][data-at="'+n+'"]');
     
    const from=([x,y],[a,b])=>'calc(-50% + '+(x-a)+'px) calc(-50% + '+(y-b)+'px)';
    const home=l.to===OFF, el=home?side(p).querySelector('.snNew'):find(p,l.to), r=el.getBoundingClientRect(), end=home?[r.left+r.width/2,r.top+r.height/2]:point(l.to);
    const stops=[];
    for(let n=l.from;n<=l.from+l.n && n<OFF;n++) stops.push(point(n));
    if(home) stops.push(end);
    const walk=260+170*l.n, back=l.water?560:0, time=Computer.delay(walk+back), grow=home?pitch*B.size[p]/el.clientWidth:1;
    const frames=stops.map((spot,i)=>({translate:home?(spot[0]-end[0])+'px '+(spot[1]-end[1])+'px':from(spot,end),scale:home && i<stops.length-1?grow:1,offset:i/(stops.length-1)*walk/(walk+back)}));
     
    if(back) frames.push({...frames.at(-1),offset:(walk+200)/(walk+back)},{translate:'-50% -50%',scale:1,offset:1});
    el.classList.add('walk');
    el.animate(frames,{duration:time,easing:'ease-in-out'});
    setTimeout(()=>el.classList.remove('walk'),time);
    if(!l.swap) return time;
     
    const other=find(1-p,l.from), turn=Computer.delay(460);
    other.classList.add('walk'); setTimeout(()=>other.classList.remove('walk'),time+turn);
    other.animate([{translate:from(point(l.to),point(l.from))},{translate:'-50% -50%'}],{delay:time,duration:turn,easing:'ease-in-out',fill:'backwards'});
    return time+turn;
  }
  function finish() {
    const won=!s.winner, line=closing();
    $('endh').textContent=won?T.won:T.lost;
    $('endb').textContent=line;
    $('endgo').textContent=T.again;
    EndShow.review(T,line,{won,anchor:part('snHand')});
  }
  function update(motion) {
    clearTimeout(timer); clearTimeout(settled);
    hint=null;
    const wait=paint(motion);
    if(Friends.active) return wait;
    write(key,s);
    if(over()) { if(wait) settled=setTimeout(finish,wait); else finish(); }
     
    else if(!mine()) timer=Computer.schedule(()=>go(s.cast?null:C.choose(s,level)),wait/Computer.delay(1)+(s.last?.pass?1150:s.cast?480:560),true);
  }
   
  function go(code) {
    if(Friends.active) return code==null?Friends.roll():Friends.play(code);
    if(code==null) C.roll(s,Math.floor(Math.random()*16));
    else if(!C.play(s,code)) return;
    update(true);
  }
   
  function near(e) {
    let best, least=Math.max(26,part('snField').clientWidth*.06);
    for(const b of part('snTable').querySelectorAll('[data-code]')) {
      const r=b.getBoundingClientRect(), d=Math.hypot(r.left+r.width/2-e.clientX,r.top+r.height/2-e.clientY);
      if(d<least) { least=d; best=b; }
    }
    return best;
  }
  part('snTable').onclick=e=>{
    if(!mine() || s.cast) return;
    const b=e.target.closest('[data-code]') || e.detail && near(e);
    if(b) { if(!Friends.active) Soli.moved?.(); go(+b.dataset.code); if(!e.detail) focus(); }
  };
  part('snPanel').onclick=e=>{
    const b=e.target.closest('button');
    if(!b || b.disabled || !mine() || !s.cast) return;
    if(!Friends.active) Soli.played();
    go(); if(!e.detail) focus();
  };
   
  const focus=()=>requestAnimationFrame(()=>(board.querySelector('.snMan.go') || $('snCast'))?.focus({preventScroll:true}));
  $('hint').onclick=()=>{
    if(!mine()) return;
    hint=C.choose(s,3,()=>.5); paint();
    Soli.hintFocus(board.querySelector('.snRing.tip'));
  };
  function fresh() {
    EndShow.reset(); Computer.reset(); Computer.forget();
    $('end').hidden=true; board.closest('.desk').inert=false;
    s=C.start(); update();
  }
  $('new').onclick=()=>over() || !s.last?fresh():Soli.confirmNew(T,fresh);
  $('endgo').onclick=fresh;
  $('opt').value=level;
  $('opt').onchange=()=>write(key+'-opt',level=+$('opt').value);
  const sty=$('sty'), dress=()=>document.documentElement.dataset.table=look.table||'green';
  sty.innerHTML='<div data-row="table">'+['green','blue','wine','night'].map(v=>'<button class="sw sw-table" data-v="'+v+'" aria-label="'+T.styles[v]+'"></button>').join('')+'</div>';
  sty.onclick=({target:b})=>{
    if(b===sty) sty.close();
    if(b.dataset.v) { look.table=b.dataset.v; write('solicards-look',look); dress(); }
  };
  $('style').onclick=()=>sty.showModal();
  if($('senetPrint')) $('senetPrint').onclick=()=>window.print();
  dress();
  Computer.undo(()=>({s}),was=>{
    EndShow.reset(); $('end').hidden=true; board.closest('.desk').inert=false;
    s=was.s; update();
  });
  Friends.mount(C,{},(state,step)=>{
    clearTimeout(timer);
    if(!state) return 0;
    s=state;
    return update(!!step)/Computer.delay(1)+(s.last?.pass?1150:s.cast?380:620);
  },state=>state.last?did(state.last):'',T.teams,null,()=>closing());
  Friends.solo(()=>{
    s=read(key); if(s?.teams?.length!==2 || s.home?.length!==2) s=C.start();
    Soli.round?.(s.last);
    update();
  });
})();
