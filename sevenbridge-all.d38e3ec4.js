 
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
 
function SevenBridgeRules({rand = Math.random} = {}) {
  const range = n => Array.from({length:n}, (_,i) => i);
  const rk = c => c % 13, su = c => Math.floor(c / 13);
  const seven = c => rk(c) === 6;
  const defaults = {players:3, rounds:1, high:false, fixed:false, close:true};
  function shuffle(cards, S) {
    for (let i=cards.length-1;i>0;i--) {
      S.seed = (Math.imul(S.seed,1664525)+1013904223) >>> 0;
      const j = Math.floor((i+1)*S.seed/4294967296);
      [cards[i],cards[j]] = [cards[j],cards[i]];
    }
    return cards;
  }
  function start(options={}, previous=null, deck) {
    const o = previous ? {...previous.o} : {...defaults,...options};
    const n = o.players, dealer = previous ? (previous.dealer+1)%n : 0;
    const S = {g:'sevenbridge',o,dealer,turn:dealer,phase:'draw',turns:0,steps:0,prior:(previous?.prior || 0)+(previous?.steps || 0),
      seed:previous?.seed ?? (rand()*4294967296 >>> 0),round:(previous?.round || 0)+1,
      totals:previous?.totals.slice() || range(n).fill(0),pile:[],hand:range(n).map(()=>[]),
      groups:[],cycled:false,closed:true,from:-1,passed:[],result:null};
    S.stock = deck ? deck.slice() : shuffle(range(52),S);
    for (let i=1;i<=7*n;i++) S.hand[(dealer+i)%n].push(S.stock.pop());
    return S;
  }
  function meld(h, o=defaults) {
    if (!h.length || new Set(h).size!==h.length ||
        h.some(c=>!Number.isInteger(c) || c<0 || c>=52)) return null;
    const cards=h.slice().sort((a,b)=>a-b);
    if (cards.length<3 && !cards.some(seven)) return null;
    if (cards.length===1) return {cards,kind:'seven'};
    if (cards.every(c=>rk(c)===rk(cards[0]))) return {cards,kind:'set'};
    if (su(cards[0])!==su(cards.at(-1))) return null;
    if (cards.at(-1)-cards[0]!==cards.length-1) {
      if (!o.high || rk(cards[0])!==0 || rk(cards.at(-1))!==12 ||
          cards.at(-1)-cards[1]!==cards.length-2) return null;
      cards.push(cards.shift());
    }
    return {cards,kind:'run'};
  }
   
  function extend(group, c, o) {
    const next=meld([...group.cards,c],o);
    if (next?.cards.length===13 && rk(group.cards.at(-1))===0 && rk(c)===1)
      next.cards.push(next.cards.shift());
    if (!next || group.kind==='run' && ![next.cards[0],next.cards.at(-1)].includes(c)) return null;
    return next;
  }
  function groups(h,o) {
    const out=[], suits=[[],[],[],[]], ranks=Array.from({length:13},()=>[]);
    for (const c of h) {
      suits[su(c)].push(c); ranks[rk(c)].push(c);
      if (seven(c)) out.push({kind:'seven',cards:[c]});
    }
    for (const b of ranks) {
      const min=seven(b[0])?2:3;
      if (b.length<min) continue;
      for (let mask=1;mask<1<<b.length;mask++) {
        const cards=b.filter((_,i)=>mask>>i&1);
        if (cards.length>=min) out.push(meld(cards,o));
      }
    }
    for (const b of suits) {
      b.sort((a,b)=>a-b);
      if (o.high && rk(b[0])===0) b.push(b[0]+13);
      for (let i=0;i<b.length;i++) for (let j=i+1;j<b.length && b[j]===b[j-1]+1;j++) {
        if (j===i+1 && !seven(b[i]) && !seven(b[j])) continue;
        const cards=b.slice(i,j+1);
        if (o.high && cards.at(-1)===b[0]+13) cards[cards.length-1]=b[0];
        out.push({cards,kind:'run'});
      }
    }
    return out;
  }
  const opened = (S,p) => S.groups.some(g=>g.p===p);
  function calls(S,p,type) {
    const h=S.hand[p], top=S.pile.at(-1);
    if (h.length<3 || S.turns<S.o.players || p===S.from || top==null ||
        type==='chi' && p!==(S.from+1)%S.o.players) return [];
    const key=type==='pon'?rk:su;
    const same=h.filter(c=>key(c)===key(top));
    if (same.length<2) return [];
    return groups([top,...same],S.o).filter(g=>g.kind===(type==='pon'?'set':'run') &&
      g.cards.length>=3 && g.cards.length<=h.length && g.cards.includes(top))
      .map(g=>({type,cards:g.cards.filter(c=>c!==top)}));
  }
  function legal(S) {
    if (S.phase==='done') return [];
    if (S.phase==='draw') return [{type:'draw'}];
    if (S.phase==='pon' || S.phase==='chi') return [...calls(S,S.turn,S.phase),{type:'pass'}];
    const h=S.hand[S.turn], moves=h.map(c=>({type:'discard',c}));
    for (const g of groups(h,S.o)) if (g.cards.length<h.length) moves.push({type:'meld',cards:g.cards});
    if (h.length>1 && opened(S,S.turn)) S.groups.forEach((g,i)=>{
      for (const c of h) if (extend(g,c,S.o)) moves.push({type:'add',c,i});
    });
    return moves;
  }
  function cost(h, o=defaults) {
    let v=0, factor=1;
    for (const c of h) {
      if (seven(c) && !o.fixed) factor*=2;
      v+=seven(c) && o.fixed ? 20 : !rk(c) && !o.fixed ? 10 : Math.min(10,rk(c)+1);
    }
    return v*factor;
  }
  function finish(S,winner) {
    const close=winner>=0 && S.closed, factor=close && S.o.close ? 2 : 1;
    const points=S.hand.map((h,p)=>winner<0 || p===winner ? 0 : factor*cost(h,S.o));
    S.totals=S.totals.map((v,p)=>v+points[p]);
    const leaders=winner<0 && S.o.rounds===1 ? [] : range(S.o.players).filter(p=>S.totals[p]===Math.min(...S.totals));
    S.result={winner,close,factor,points,leaders,limit:S.prior+S.steps>=1200,over:S.round>=S.o.rounds || S.prior+S.steps>=1200};
    S.phase='done';
  }
  function offer(S) {
    const n=S.o.players;
    for (const type of ['pon','chi']) for (let j=1;j<n;j++) {
      const p=(S.from+j)%n;
      if (!S.passed.includes(type+p) && calls(S,p,type).length) {
        S.turn=p; S.phase=type; return;
      }
    }
    S.turn=(S.from+1)%n;
    if (!S.stock.length) {
      if (S.cycled || S.pile.length<2) return finish(S,-1);
      S.cycled=true;
      S.stock=shuffle(S.pile.splice(0,S.pile.length-1),S);
    }
    S.phase='draw';
  }
  const same = (a,b) => a.type===b.type && a.c===b.c && a.i===b.i &&
    (!a.cards ? b.cards==null : Array.isArray(b.cards) && b.cards.length===a.cards.length &&
      a.cards.every(c=>b.cards.includes(c)));
  function play(S,move) {
    if (!move || S.result) return false;
    const m=legal(S).find(a=>same(a,move));
    if (!m) return false;
    S.steps++;
    const p=S.turn, h=S.hand[p], remove=c=>h.splice(h.indexOf(c),1);
    if (m.type==='pass') {
      S.passed.push(S.phase+p); offer(S);
    } else if (m.type==='draw') {
      S.closed=!opened(S,p); h.push(S.stock.pop()); S.phase='play';
    } else if (m.type==='discard') {
      remove(m.c); S.pile.push(m.c); S.turns++; S.claimed=false; S.from=p; S.passed=[];
      if (!h.length) finish(S,p);
      else offer(S);
    } else if (m.type==='add') {
      const g=S.groups[m.i];
      S.groups[m.i]={...extend(g,m.c,S.o),p:g.p}; remove(m.c);
    } else {
      const cards=m.cards.slice();
      if (m.type!=='meld') {
        S.closed=!opened(S,p); cards.push(S.pile.pop()); S.claimed=true; S.phase='play';
      }
      m.cards.forEach(remove);
      S.groups.push({...meld(cards,S.o),p});
    }
    if (!S.result && S.prior+S.steps>=1200) finish(S,-1);
    return true;
  }
   
  function view(S,p=S.turn) {
    return {o:{...S.o},turn:S.turn,phase:S.phase,turns:S.turns,from:S.from,
      hand:S.hand.map((h,i)=>p===i?h.slice():[]),counts:S.hand.map(h=>h.length),
      pile:S.pile.slice(),groups:S.groups.map(g=>({...g,cards:g.cards.slice()})),
      stockCount:S.stock.length};
  }
   
  function goesOut(v,m) {
    const p=v.turn, used=m.cards || [m.c], hand=v.hand.slice();
    hand[p]=hand[p].filter(c=>!used.includes(c));
    if (hand[p].length===1) return true;
    const groups=v.groups.slice();
    if (m.type==='add') {
      const g=groups[m.i];
      groups[m.i]={...extend(g,m.c,v.o),p:g.p};
    } else {
      const cards=m.type==='meld'?used:[...used,v.pile.at(-1)];
      groups.push({...meld(cards,v.o),p});
    }
    const next={...v,hand,groups,phase:'play'};
    return legal(next).some(a=>a.type!=='discard' && goesOut(next,a));
  }
  function choose(S,level) {
    const v=S.counts ? S : view(S), h=v.hand[v.turn], moves=legal(v);
    if (!moves.length || moves.length===1) return moves[0];
    const pick=a=>a[((Math.imul(v.turns+31,2654435761) + h.reduce((s,c)=>s+(c+1)**2,0))>>>0)%a.length];
    const putting=moves.filter(m=>m.type!=='discard' && m.type!=='pass');
    const size=m=>m.cards?.length || 1;
    putting.sort((a,b)=>size(b)-size(a));
    if (level===3 && putting.length) {
      const out=putting.find(m=>goesOut(v,m));
      if (out) return out;
       
      if (v.phase==='pon' && calls(v,v.turn,'chi').some(m=>goesOut(v,m))) return moves.at(-1);
    }
    if (v.phase!=='play') return level===1 ? pick(moves) : putting[0];
    if (putting.length) {
      if (level===3 || size(putting[0])===h.length-1) return putting[0];
      if (level===2 && putting[0].type==='meld') return putting[0];
      if (level===1 && pick([true,false,false,false])) return pick(putting);
    }
    const drops=moves.filter(m=>m.type==='discard');
    if (level===1 || level===2 && pick([true,false,false])) return pick(drops);
    const keep=c=>{
      let value=seven(c)?100:0;
      for (const d of h) if (c!==d) {
        if (rk(c)===rk(d)) value+=6;
        if (level===3 && su(c)===su(d)) {
          const distance=Math.abs(c-d);
          const gap=v.o.high && distance>=11 ? 13-distance : distance;
          value+=gap===1?7:gap===2?3:0;
        }
      }
      if (level===3) {
        if (v.groups.some(g=>extend(g,c,v.o))) value+=14;
        if ([5,7].includes(rk(c)) && !v.pile.includes(su(c)*13+6)) value+=3;
      }
      return value-cost([c],v.o)/12;
    };
    return drops.map(m=>({m,v:keep(m.c)})).sort((a,b)=>a.v-b.v)[0].m;
  }
  return {start,legal,play,view,choose,cost,meld,extend,spec:{wild:()=>false,meld}};
}
if (typeof module==='object') module.exports=SevenBridgeRules;
 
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
  const $ = id => document.getElementById(id);
  const cfg = JSON.parse($('cfg').textContent), T = cfg.t, page = cfg.game === 'pageone';
  const R = page ? Table.pageone : Rummy.sevenbridge, view = deckView(cfg);
  const board = $('board'), opt = $('opt'), rules = $('rulesBox'), style = $('sty');
  const key = 'solicards-' + cfg.game + '-' + Soli.edition;
  const day = $('day') && new URLSearchParams(location.search).has('daily') ? Soli.dealDate() : '';
  const slot = key + (day ? '-daily' : '');
  const read = k => { try { return JSON.parse(Soli.store.getItem(k)); } catch { return null; } };
  const write = (k,v) => { try { Soli.store.setItem(k,JSON.stringify(v)); } catch {} };
  const prefs = day ? {} : read(key+'-rules') || {};
  const options = Object.fromEntries(cfg.options.map(o => [o.id,prefs[o.id] ?? o.def]));
  const seats = CardReview.seats(cfg,3,render), names = seats.names;
  const esc = x => String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
  const say = (text,x) => text.replace('{}',()=>x);
  const label = c => c===52 ? T.joker : view.label(c%13,Math.floor(c/13));
  const mini = c => c===52 ? CardReview.joker(T.joker) : CardReview.mini(c%13,Math.floor(c/13),esc(label(c)));
   
  let S, lastPlayer=-1, picked=[], suit=-1, last=null, notice='', slip='', tip='', moved=false, fresh=[], timer, suggestion, rankOrder=false, arrivals=Soli.arrivals();
  const mine = () => !S.result && S.turn===0;
  const started = () => !!(S?.steps || S?.prior);
  const moves = () => mine() ? R.legal(S) : [];
  const choose = level => page ? R.choose(S,S.turn,level) : R.choose(S,level);
  const save = () => write(slot,{S,day,lastPlayer,level:+opt.value,picked,suit,last,notice,rankOrder});
  function resetPick() { picked=[]; suit=-1; slip=''; suggestion=null; }
  function start(next=false) {
    EndShow.reset(); Computer.reset(); Computer.forget();
    $('end').hidden=true;
    resetPick(); arrivals=Soli.arrivals(); last=null; notice=''; lastPlayer=-1;
    const random=page ? Table.setRandom : Rummy.random;
    let seed=Date.parse(day)/86400000+(page?65537:0);
    if (day) random(()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296));
    try {
      S=page ? R.start(0,options,next?S:null) : R.start(options,next?S:null);
    } finally { if (day) random(Math.random); }
    advance();
  }
  function act(m) {
    if (!m || S.result) return;
    const p=S.turn, recycled=page?S.cycles:S.cycled;
    const before=page && m.type==='play' ? [...S.trick,[p,m.c]] : null;
    if (!(page ? R.play(S,p,m) : R.play(S,m))) return;
    lastPlayer=p;
    if (!p) Soli.played();
    resetPick();
    notice='';
    if (page) {
      if (!S.result && before?.length===S.o.players) last={trick:before,winner:R.winner(before)};
      if (m.call) notice=names[p]+'「'+T[m.call]+'」';
      if (S.penalty) notice=say(T.missed,names[p])+' · '+(S.penalty===5 ? say(T.received,5) : S.result ? say(T.received,S.penalty) : T.takeTrick);
      else if (S.collect) notice+=(notice?' · ':'')+say(T.wonTrick,names[S.turn]);
    } else {
      const phrase={pon:T.calledPon,chi:T.calledChi,add:T.added,meld:T.laid}[m.type];
      if (phrase) notice=say(phrase,names[p]);
    }
    if (p && m.type==='draw' && !notice) notice=say(T.drew,names[p]);
    if (recycled!==(page?S.cycles:S.cycled) && !notice) notice=T.recycle;
    advance(m.type==='draw');
  }
  function advance(drawing=false) {
    Computer.cancel(timer);
     
    if (!page) while (!S.result && S.turn && ['pon','chi'].includes(S.phase)) {
      const m=choose(+opt.value);
      if (m.type!=='pass') break;
      R.play(S,m);
    }
    save(); moved=!!notice; render(); moved=false;
    if (S.result) {
      if (day && S.result.over) Soli.finish(cfg.game,day);
      finish();
    } else if (S.turn) {
      const step=()=>{
        if (rules.open || style.open || document.hidden) { timer=Computer.next(step,320,true); return; }
        act(choose(+opt.value));
      };
      timer=Computer.next(step,S.penalty ? 1950 : S.collect || S.call ? 1320 : drawing ? 540 : 850,true);
    }
  }

  function face(c,extra='') {
    const s=Math.floor(c/13), r=c%13;
    return '<span class="card up '+extra+(c===52?' joker':(s%2?' red':'')+(r>9?' pic':''))+
      '" role="img" aria-label="'+esc(label(c))+'"><i class="face" style="--s:'+s+';--r:'+r+'"><b></b><u></u><em></em></i></span>';
  }
  function opponent(h,p) {
    const backs=h.map(()=>'<i class="back"></i>').join('');
    return '<div class="jp-seat'+(p===S.turn && !S.result?' jp-active':'')+'"><div class="jp-backs">'+backs+
      '</div><div><bdi>'+esc(names[p])+'</bdi> '+say(T.card,h.length)+'</div></div>';
  }
  function stock(can) {
    const n=S.stock.length || (page && can ? S.pile.length+(S.collect?.length || 0) : 0);
    return '<div class="jp-stock"><button class="jp-plain" id="stock" data-act="draw" aria-label="'+T.drawCard+'" '+(can?'':'disabled')+'>'+
      (n?'<span class="card"><i class="back"></i></span>':'<span class="slot slot--stock"></span>')+'</button><small>'+T.deck+' '+n+'</small></div>';
  }
  const enabled = (legal,i) => legal.find(m=>m.type==='add' && m.c===picked[0] && picked.length===1 && m.i===i);
  function centre(legal) {
    const deck=stock(legal[0]?.type==='draw');
    if (page) {
      const trick=S.collect || S.trick;
      return '<div class="jp-centre">'+deck+'<div class="jp-trick">'+trick.map(([p,c])=>
        '<div class="jp-play'+((S.result ? p===S.result.winner : S.collect && p===S.turn)?' jp-best':'')+'">'+face(c)+
        '<small><bdi>'+esc(names[p])+'</bdi></small></div>').join('')+'</div></div>';
    }
    const c=S.pile.at(-1), add=legal.some(m=>m.type==='add' && m.c===picked[0]) && picked.length===1;
     
    const pileName=c==null || S.phase==='play' && S.claimed ? T.pile : names[S.from];
    const groups=S.groups.map((g,i)=>'<div class="jp-group"><button class="jp-plain jp-fan'+(enabled(legal,i)?' jp-target':'')+
      '" data-group="'+i+'" aria-label="'+esc(say(T.groups,names[g.p])+' '+g.cards.map(label).join(' '))+'" '+(add?'':'disabled')+'>'+
      g.cards.map(c=>face(c)).join('')+'</button><small><bdi>'+esc(names[g.p])+'</bdi></small></div>').join('');
    return '<div class="jp-centre">'+deck+'<div class="jp-pile" aria-label="'+esc(pileName===T.pile?T.pile:say(T.threw,pileName))+'">'+(c==null?'<span class="slot"></span>':face(c))+
      '<small><bdi>'+esc(pileName)+'</bdi></small></div></div>'+
      '<div class="jp-groups">'+groups+'</div>';
  }
  function hand(legal) {
    const news=arrivals(S.hand[0]), h=S.hand[0].slice();
     
    if (page && S.penalty && S.hand[0].length && lastPlayer===0)
      for (const c of h.slice(-S.penalty)) news.add(c);
    fresh=[...news];
    h.sort((a,b)=>a===52?1:b===52?-1:rankOrder?a%13-b%13 || a-b:a-b);
    return '<div class="jp-scroll"><div class="jp-fan" id="hand">'+h.map(c=>{
      const active=mine() && legal[0]?.type!=='draw';
      const possible=!page || legal.some(m=>m.c===c);
      return '<button class="jp-plain'+(news.has(c)?' drawn':'')+(active && !possible?' jp-off':'')+'" data-id="'+c+
        '" aria-pressed="'+picked.includes(c)+'" aria-label="'+esc(label(c))+'" '+(active?'':'disabled')+'>'+
        face(c,(news.has(c)?'drawn ':'')+(picked.includes(c)?'sel':''))+'</button>';
    }).join('')+'</div></div>';
  }
  function selected(legal) {
    return legal.find(m=>m.cards && m.cards.length===picked.length && m.cards.every(c=>picked.includes(c)));
  }
  function pageChoices(legal) {
    const choices=legal.filter(m=>m.c===picked[0]);
    const needsSuit=choices[0]?.suit>=0 && (S.hand[0].length>1 || choices.some(m=>!m.call && R.required(S)));
    return needsSuit ? choices.filter(m=>m.suit===suit) : choices;
  }
  function controls(legal) {
    const btn=(act,word,on=true,primary=false)=>'<button id="jp-act-'+act+'" data-act="'+act+'"'+(on?'':' disabled')+
      (primary?' class="jp-primary"':'')+'>'+word+'</button>';
    if (!mine()) return [S.result?'':say(T.turnOf,names[S.turn]),''];
    if (page && legal[0]?.type==='draw' && !S.stock.length && !S.pile.length && !S.collect)
      return [T.blocked,btn('draw',T.draw,true,true)];
    if (legal[0]?.type==='draw') return [page?(S.hand[0].length===1 && S.hand[0][0]===52?T.noJoker:T.mustDraw):T.drawStock,btn('draw',T.drawCard,true,true)];
    if (page) {
      const need=R.required(S), ready=pageChoices(legal).length>0;
      if (picked.length && !ready) return [T.pickSuit,view.symbols.map((sign,i)=>
        '<button data-suit="'+i+'" aria-label="'+esc(view.suit(i))+'">'+sign+'</button>').join('')+btn('clear',T.cancel)];
      const cue=S.suit<0 ? (S.trick.length?T.secondLead:T.lead) : legal.every(m=>m.c===52) ? T.mustJoker : say(T.follow,view.suit(S.suit));
      if (need && !S.o.auto) return [ready ? (need==='page'?T.pageHint:T.stopHint) : cue,
        btn('declare',T[need],ready,true)+btn('silent',T.silent,ready)];
      return [need && ready?T.automatic:cue,btn('play',T.play,ready,true)];
    }
    if (['pon','chi'].includes(S.phase)) {
      const word=picked.length && !selected(legal) ? T.choose : say(S.phase==='pon'?T.askPon:T.askChi,label(S.pile.at(-1)));
      const cue=!picked.length && legal.length>2 ? word+'。'+T.choose : word;
      return [cue,btn(S.phase,T[S.phase],!!selected(legal)||legal.length===2 && !picked.length,true)+btn('pass',T.pass)];
    }
    const meld=selected(legal), add=legal.some(m=>m.type==='add' && m.c===picked[0]) && picked.length===1;
    const tip=picked.length===S.hand[0].length && picked.length>1 ? T.keepOne :
      add ? T.targetGroup : picked.length>1 && !meld ? T.cannot : S.hand[0].length===1 ? T.throw : T.play;
    return [tip,btn('meld',T.meld,!!meld,!!meld)+btn('discard',T.discard,picked.length===1,!meld && !add)+
      (picked.length?btn('clear',T.clear):btn('sort',rankOrder?T.bySuit:T.byRank))];
  }
  function render() {
    seats.resize(S.o.players);
    const legal=moves(), [now,buttons]=controls(legal);
    if (!suggestion) tip=now;  
    const x=board.querySelector('.jp-scroll')?.scrollLeft || 0, g=board.querySelector('.jp-groups')?.scrollLeft || 0;
    const named=page && (suit>=0 || S.trick[0]?.[1]===52 && S.suit>=0) ? say(T.chosen,view.suit(suit>=0?suit:S.suit)) : '';
    const status=[slip || notice,named].filter(Boolean).join(' · ') ||
      (S.o.rounds>1?say(T.round,S.round)+' · '+say(T.point,S.totals[0]):'');  
    board.dataset.turn=S.result?'end':mine()?'me':'cpu';
    board.innerHTML='<div class="jp-seats">'+S.hand.map((h,p)=>p?opponent(h,p):'').join('')+'</div>'+
      centre(legal)+(S.result?'':'<div class="jp-info" role="status"><div class="jp-note">'+esc(status)+'</div><div>'+esc(tip)+'</div></div>'+
      '<div class="jp-actions">'+buttons+'</div>')+hand(legal);
    for (const f of board.querySelectorAll('.card.up:not(.joker) .face')) {
      const r=+f.style.getPropertyValue('--r'), s=+f.style.getPropertyValue('--s');
      view.face(f.parentNode,['A',2,3,4,5,6,7,8,9,10,'J','Q','K'][r],view.symbols[s]);
    }
    layout();
    const scroll=board.querySelector('.jp-scroll');
    scroll.scrollLeft=x;
    showCard();
    const groups=board.querySelector('.jp-groups');
    if (groups) {
      groups.scrollLeft=g;
      const target=groups.querySelector('.jp-target') || (moved && groups.lastElementChild);
      if (target) {
        const a=target.getBoundingClientRect(), b=groups.getBoundingClientRect();
        if (a.right>b.right || a.left<b.left) groups.scrollLeft+=a.left-b.left-6;
      }
    }
    if (page) Computer.review(last?()=>CardReview.last(last.trick,last.winner,names.map(esc),mini):null);
    Computer.free(mine() || !!S.result,mine());
    $('hint').disabled=!mine();
    if (suggestion) mark();
  }
   
   
  function showCard() {
    const row=board.querySelector('.jp-scroll');
    if (row.scrollWidth<=row.clientWidth) return;
    const target=row.querySelector('[aria-pressed="true"] .card') || row.querySelector('button.drawn .card');
    if (!target) return;
    const card=target.getBoundingClientRect(), box=row.getBoundingClientRect();
    if (card.right>box.right-6) row.scrollLeft+=card.right-box.right+6;
    else if (card.left<box.left+6) row.scrollLeft+=card.left-box.left-6;
  }
  function layout() {
    const flat=Soli.sideways(), w=board.clientWidth;
    const reserved=flat ? 0 : Math.max(0,$('scoreline').offsetHeight-24);
    const available=Soli.height()-board.getBoundingClientRect().top-scrollY-(flat?55:30)-reserved;
    const h=Math.min(820,Math.max(flat?265:385,available));
     
    const busy=!flat && !page && S.groups.length;
    const capacity=busy ? Math.max(42,(h-(S.result?215:206))/4.41) : h*(flat?.196:.176);
    const cw=Math.floor(Math.min(121,w/(page?4.8:5.3),capacity));
    const ratio=view.pack.ratio, ch=Math.round(cw*ratio);
    const set=(el,k,v)=>el.style.setProperty('--'+k,v+'px');
    set(board,'cw',cw); set(board,'ch',ch);
    const roomForCards=flat || S.result ? h : h-ch-board.querySelector('.jp-seats').offsetHeight-
      board.querySelector('.jp-info').offsetHeight-board.querySelector('.jp-actions').offsetHeight-76;
    const small=Math.floor(Math.min(cw*(page?1:.86),w/(page?6.2:4.7),Math.max(39,roomForCards/ratio)));
    set(board,'middle',small);
    set(board,'room',S.result?Math.max(h-105,flat?185:271):h);
    view.layout(cw,cw<84);
    const fit=(fan,width,space,min)=>{
      const cards=[...fan.querySelectorAll('.card')];
      const step=Math.max(min,Math.min(width+5,Math.floor((space-width)/Math.max(1,cards.length-1))));
      set(fan,'step',step);
      Soli.faces(cards.map((el,i)=>[el,i*step,0]),width,width*ratio);
    };
    fit($('hand'),cw,$('hand').parentNode.clientWidth-14,Math.min(cw,32));
    const groups=board.querySelector('.jp-groups');
    if (groups) {
       
      const all=[...groups.children].map(g=>[g.querySelector('.jp-fan'),g.querySelector('bdi').offsetWidth]);
      const more=all.reduce((n,[fan])=>n+fan.children.length-1,0), room=groups.clientWidth-14-10*(all.length-1);
      let size=Math.floor(Math.min(72,cw*.72)), least=16;
      const used=()=>all.reduce((n,[fan,name])=>n+Math.max(name,size+least*(fan.children.length-1)),0);
      while (size>34 && used()>room) size--;
      while (least>12 && used()>room) least--;
      const step=least+Math.max(0,Math.floor((room-used())/Math.max(1,more)));
      for (const [fan] of all) {
        set(fan,'cw',size); set(fan,'ch',Math.round(size*ratio));
        fit(fan,size,Math.min(size+step*(fan.children.length-1),size*2.35),least);
      }
    }
    for (const f of board.querySelectorAll('.jp-centre .card.up')) Soli.faces([[f,0,0]],small,small*ratio);
    for (const fan of board.querySelectorAll('.jp-backs')) {
      const width=fan.parentNode.clientWidth, count=fan.children.length;
      set(fan,'spread',Math.min(11,Math.max(1,(width-44)/Math.max(1,count-1))));
    }
  }
  function mark() {
    const m=suggestion, ids=m.cards || (m.c==null?[]:[m.c]);
    const act=m.type==='play' && m.call && !S.o.auto?'declare':m.type;
    const targets=ids.map(c=>'[data-id="'+c+'"]');
    targets.push(m.type==='add'?'[data-group="'+m.i+'"]':'.jp-actions [data-act="'+act+'"]');
    if (m.suit>=0) targets.push('[data-suit="'+m.suit+'"]');
    for (const sel of targets) {
      const el=board.querySelector(sel);
      if (el) { el.classList.add('jp-hint'); Soli.hintFocus(el); }
    }
  }
  $('hint').onclick=()=>{
    if (!mine()) return;
    const m=choose(3);
    suggestion=m; picked=m.cards?.slice() || (m.c==null?[]:[m.c]); suit=-1;
    render();
    Soli.show(true);  
  };
  board.onclick=e=>{
    const b=e.target.closest('button');
    if (!b || !mine() || b.disabled) return;
    const legal=moves(), d=b.dataset;
    const focus=document.activeElement===b && e.detail===0;
    slip=''; suggestion=null;
    if (d.id!=null) {
      const c=+d.id;
      if (page && !legal.some(m=>m.c===c)) slip=legal[0].c===52?T.mustJoker:T.wrongSuit;
      else {
        suit=-1;
        picked=picked.includes(c)?picked.filter(x=>x!==c):page?[c]:[...picked,c];
      }
    } else if (d.group!=null) {
      const m=enabled(legal,+d.group);
      if (m) return act(m);
      slip=T.cannotAdd;
    } else if (d.suit!=null) suit=+d.suit;
    else if (d.act==='clear') resetPick();
    else if (d.act==='sort') rankOrder=!rankOrder;
    else if (d.act==='draw' || d.act==='pass') return act(legal.find(m=>m.type===d.act));
    else if (page) return act(pageChoices(legal).find(m=>d.act==='silent'?!m.call:m.call===R.required(S)));
    else if (d.act==='discard') return act(legal.find(m=>m.type==='discard' && m.c===picked[0]));
    else return act(selected(legal) || (legal.length===2 && !picked.length ? legal[0] : null));
    save(); render();
    if (focus && d.id!=null) board.querySelector('[data-id="'+d.id+'"]')?.focus({preventScroll:true});
  };
  function finish() {
    const {winner:p,over,leaders,limit,points,close,factor}=S.result;
    const series=S.o.rounds>1, final=series && over;
    const win=final?leaders.length===1 && leaders[0]===0:p===0;
    const tie=final?leaders.length!==1:p<0;
    const c=page?(S.collect || S.trick).at(-1)?.[1]:S.pile.at(-1);
    const reason=p<0?(limit?T.limit:T.blocked):say(close?T.closed:T.out,names[p])+' · '+say(T.last,label(c));
    $('endh').textContent=final?(tie?T.tie:say(T.champion,names[leaders[0]])):p<0?T.draw:say(T.winner,names[p]);
    const showScore=series || !page;
    const multipliers=S.hand.map(h=>page || S.o.fixed || p<0 ? 1 : 2**h.filter(c=>c%13===6).length);
    const doubled=multipliers.some(n=>n>1);
    const score='<table class="jp-result"><caption>'+say(T.result,S.round)+'</caption><thead><tr><th>'+T.name+'</th>'+
      (doubled?'<th>'+T.sevens+'</th>':'')+'<th>'+
      (page?T.score:T.penalty)+'</th>'+(series?'<th>'+T.total+'</th>':'')+'</tr></thead><tbody>'+
      names.map((name,i)=>'<tr><th>'+esc(name)+'</th>'+
        (doubled?'<td>'+say(T.factor,multipliers[i])+'</td>':'')+'<td>'+say(T.point,points[i])+'</td>'+
        (series?'<td>'+say(T.point,S.totals[i])+'</td>':'')+'</tr>').join('')+'</tbody></table>';
    $('endb').innerHTML=(showScore?score:'')+(factor===2?'<p>'+T.double+'</p>':'')+
      CardReview.rows(S.hand,names.map(esc),mini);
    $('endgo').textContent=over?T.again:T.next;
    $('endgo').onclick=()=>day?location.assign(location.pathname):start(!over);
    CardReview.show(T,reason,win,'',!over,true,tie);
  }
  $('new').onclick=()=>CardReview.confirmNew(T,started() && !S.result?.over,()=>day?location.assign(location.pathname):start());
  $('rules').onclick=()=>{
    rules.innerHTML='<h2>'+T.rules+'</h2>'+cfg.options.map(o=>{
      const attrs=' data-o="'+o.id+'"'+(day?' disabled':'');
      const text='<span>'+o.label+'<small>'+o.note+'</small></span>';
      const field=o.values?text+'<select'+attrs+'>'+o.values.map((n,i)=>'<option value="'+n+'"'+
        (options[o.id]===n?' selected':'')+'>'+o.names[i]+'</option>').join('')+'</select>':
        '<input type="checkbox"'+attrs+(options[o.id]?' checked':'')+'>'+text;
      return '<label class="opt">'+field+'</label>';
    }).join('')+'<p class="note">'+T.rulesNote+'</p><button class="done">'+T.done+'</button>';
    rules.showModal();
  };
  rules.onchange=e=>{
    const b=e.target;
    if (day || !b.dataset.o) return;
    options[b.dataset.o]=b.type==='checkbox'?b.checked:+b.value;
    write(key+'-rules',options);
  };
  rules.onclick=e=>{ if (e.target===rules || e.target.closest('.done')) rules.close(); };
  const look={table:'green',back:'red',cards:'classic',...read('solicards-look')};
  const paint=()=>{
    for (const k in look) document.documentElement.dataset[k]=look[k];
    view.dress();
  };
  style.innerHTML=Object.entries({table:['green','blue','wine','night'],back:['red','blue','green','black'],cards:['classic','holdem','four','big','old']})
    .map(([k,a])=>'<div data-row="'+k+'">'+a.map(v=>'<button class="sw sw-'+k+'" data-k="'+k+'" data-v="'+v+
      '" aria-label="'+esc(T.styles[k]+' · '+T.styles[v])+'"></button>').join('')+'</div>').join('');
  style.onclick=e=>{
    const b=e.target.closest('[data-k]');
    if (!b) { if (e.target===style) style.close(); return; }
    look[b.dataset.k]=b.dataset.v;
    write('solicards-look',look); paint(); layout();
  };
  $('style').onclick=()=>style.showModal();
  $('scoreline').hidden=true;
  paint(); view.palette(()=>{paint();render();});
  const saved=read(slot);
  opt.value=String(day?2:read(key+'-opt') || saved?.level || 2);
  opt.disabled=!!day;
  opt.onchange=()=>{write(key+'-opt',+opt.value);save();};
  Computer.undo(()=>({S,last,lastPlayer,notice,fresh}),was=>{
    EndShow.reset(); $('end').hidden=true; board.inert=false; board.closest('.desk').inert=false;
    ({S,last,lastPlayer,notice}=was); resetPick();
     
    arrivals([]); arrivals(S.hand[0].filter(c=>!was.fresh.includes(c)));
    advance();
  });
  if (saved?.S?.g===cfg.game && saved.day===day) {
    ({S,picked,suit,last,notice,rankOrder,lastPlayer=-1}=saved); advance();
  } else start();
  if ($('day')) {
    $('day').setAttribute('aria-pressed',String(!!day));
    $('day').onclick=()=>location.assign(location.pathname+(day===Soli.dealDate()?'':'?daily'));
    Soli.challenge(T,null,()=>({started:started(),resume:day && read(key)?()=>location.assign(location.pathname):null}))(day);
  }
  const resize=()=>{layout();showCard();};
  addEventListener('resize',resize);
  document.fonts.ready.then(resize);
  if (!location.hash && (Soli.sideways() || innerWidth<=760)) requestAnimationFrame(()=>Soli.show(true));
})();
