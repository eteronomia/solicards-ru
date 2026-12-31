 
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
var Sevens = (() => {
  const clubSeven=32, seven=45, joker=52, suit=c=>Math.floor(c/13);
  function start(o={},rand=Math.random) {
    const jp=!o.fi && !!o.jp, wild=jp&&!!o.joker;
    const a=Array.from({length:wild?53:52},(_,i)=>i);
    for(let i=a.length-1;i;i--) {
      const j=Math.floor(rand()*(i+1));
      [a[i],a[j]]=[a[j],a[i]];
    }
    const s={jp,wild,passes:jp?(o.passes||3):0,high:!o.fi&&!jp&&!!o.high,
      opening:!jp&&!o.any,hands:[[],[],[],[]],table:Array(52).fill(false),
      spent:[0,0,0,0],out:[],retired:[],moves:0,last:null,result:null,
      turn:!jp&&o.any?Math.floor(rand()*4):a.indexOf(seven)%4};
    if(o.fi) Object.assign(s,{
      fi:true,opening:true,turn:a.indexOf(clubSeven)%4,freePass:o.freePass===undefined || !!o.freePass,extra:o.extra===undefined || !!o.extra,
      bonus:false,recipient:null,blocked:[[],[],[],[]],by:{}
    });
    a.forEach((c,i)=>{
      if(jp && c%13===6) s.table[c]=true;
      else s.hands[i%4].push(c);
    });
    return s;
  }
  function view(s,p=s.turn) {
    return {...(s.fi && {fi:true,recipient:s.recipient,bonus:s.bonus,free:s.freePass && s.moves<4,
      blocked:s.blocked.map(row=>row.slice())}),p,turn:s.turn,jp:s.jp,high:s.high,opening:s.opening,passes:s.passes,
      spent:s.spent.slice(),count:s.hands.map(h=>h.length),hand:s.hands[p].slice(),
      table:s.table.slice(),over:!!s.result};
  }
   
  function lanes(v) {
    const a=[];
    for(let i=0;i<52;i+=13) {
      if(!v.table[i+6]) { a.push([i+6]); continue; }
      if(v.fi && !v.table[i+5]) { a.push([i+5]); continue; }
      if(v.fi && !v.table[i+7]) { a.push([i+7]); continue; }
      for(const d of [-1,1]) {
        const row=[];
        for(let r=6+d;r>=(v.high?1:0)&&r<=(v.high?13:12);r+=d)
          if(!v.table[i+r%13]) row.push(i+r%13);
        if(row.length) a.push(row);
      }
    }
    return a;
  }
  function legal(v) {
    if(v.over || v.p!==v.turn) return [];
    if(v.opening) return [{c:v.fi ? clubSeven : seven}];
    if(v.fi && v.recipient!==null) return v.hand.map(give=>({give}));
    const hand=v.hand, a=[];
    for(const [c,next] of lanes(v)) {
      if(hand.includes(c)) a.push({c});
      else if(next!==undefined && hand.includes(joker) && hand.includes(next)) a.push({c:next,gap:c});
    }
    if(v.fi) {
      if(v.bonus) return [...a,{pass:true}];
      if(a.length) return a;
      for(let d=1;d<4;d++) {
        const donor=(v.p+4-d)%4;
        if(v.count[donor]>1) return v.free ? [{pass:true},{donor}] : [{donor}];
      }
      return [{pass:true}];
    }
    if(!a.length || v.spent[v.p]<v.passes) a.push({pass:true});
    return a;
  }
  function play(s,m) {
    if(!m || !legal(view(s)).some(x=>['c','gap','pass','donor','give'].every(k=>x[k]===m[k]))) return false;
    const p=s.turn,h=s.hands[p],last=s.last={p,cards:[],why:'play'};
    if(m.donor===undefined) s.moves++;
    s.opening=false;
    if(s.fi) {
      if(m.give!==undefined) {
        const to=s.recipient;
        s.hands[to].push(h.splice(h.indexOf(m.give),1)[0]);
        s.last={p,why:'give',to,cards:[]};
        s.recipient=null;
        s.turn=(to+1)%4;
        return true;
      }
      if(!s.bonus && (m.pass || m.donor!==undefined)) {
         
        s.blocked[p]=lanes(s).map(row=>row[0]).filter(c=>c%13!==6);
      }
      s.bonus=false;
      if(m.donor!==undefined) {
        s.recipient=p;
        s.turn=m.donor;
        last.why='ask';
        return true;
      }
    }
    if(m.pass) {
      last.why='pass';
      if(s.jp && ++s.spent[p]>s.passes) {
        s.out.push(p);
        last.why='out';
        for(const c of h) {
          if(c===joker) s.retired.push(c);
          else { s.table[c]=true; last.cards.push(c); }
        }
        h.length=0;
        if(s.out.length===3) s.result={winner:s.hands.findIndex(a=>a.length),why:'survivor'};
      }
    } else {
      if(m.gap!==undefined) {
        const q=s.hands.findIndex(a=>a.includes(m.gap)),other=s.hands[q];
        other[other.indexOf(m.gap)]=joker;
        h.splice(h.indexOf(joker),1);
        s.table[m.gap]=true;
        last.cards.push(m.gap);
        last.to=q; last.why='exchange';
      }
      h.splice(h.indexOf(m.c),1);
      s.table[m.c]=true;
      last.cards.push(m.c);
      if(s.fi) s.by[m.c]=p;
      if(!h.length) s.result={winner:p,why:'empty'};
      else if(s.fi && s.extra && (m.c%13===0 || m.c%13===12) && legal(view(s)).some(x=>x.c!==undefined)) {
        s.bonus=true;
        return true;
      }
    }
    if(!s.result) do s.turn=(s.turn+1)%4; while(s.out.includes(s.turn));
    return true;
  }
   
  function explain(v,c) {
    const base=13*suit(c), r=c-base, has=i=>v.hand.includes(base+i);
    function run(i,d) {
      let n=0;
      while(i>=0 && i<13 && has(i)) { n++; i+=d; }
      return n;
    }
    let length=0;
    if(r===6 || r===5 || r===7) {
      if(r===6 && !has(5)) return {length,blocked:[]};
      if(r===6) length++;
      if(r===7 || has(7)) length+=(r===7 ? 0 : 1)+Math.max(run(4,-1),run(8,1));
    } else length=r<5 ? run(r-1,-1) : run(r+1,1);
    const blocked=[];
     
    if(r!==0 && r!==12 && !(r===5 && has(7))) for(let d=1;d<4;d++) {
      const p=(v.p+d)%4;
      if(v.blocked[p].includes(c)) blocked.push(p);
    }
    return {length,blocked};
  }
  function finnishChoice(v,moves,level) {
    if(level<=1) return moves[0];
    const value=m=>{
      if(m.give!==undefined) {
         
        const c=m.give, ends=lanes(v).map(row=>row[0]).filter(x=>suit(x)===suit(c));
        return Math.min(...ends.map(x=>Math.abs(x-c)));
      }
      if(m.c===undefined) return -1;
      const {length,blocked}=explain(v,m.c);
      return length-(level===3 ? blocked.reduce((n,p)=>n+(p===(v.p+1)%4 ? 3 : 1),0) : 0);
    };
    return moves.reduce((best,m)=>value(m)>value(best) ? m : best);
  }
  function choose(v,level,rand=Math.random) {
    const moves=legal(v);
    if(moves.length<2) return moves[0];
    if(v.fi) return finnishChoice(v,moves,level);
    const h=v.hand, a=moves.filter(m=>!m.pass);
    if(level===1) return moves[Math.floor(rand()*moves.length)];
    const rows=lanes(v);
    function value(m) {
      if(m.gap!==undefined) return 90;
      const c=m.c, r=rows.find(row=>row[0]===c);
      let need=r.slice(1).filter(x=>h.includes(x)).length;
      if(c%13===6) need=h.filter(x=>x!==c && suit(x)===suit(c)).length;
      if(level===2) return need+rand()*2.2;
      const free=r.length===1 && c%13!==6;
      const chain=h.includes(r[1]);
      return (free?22:0)+(chain?13:0)+need*5-(c%13===6?6:r.length)+rand();
    }
    const scored=a.map(m=>[m,value(m)]).sort((a,b)=>b[1]-a[1]);
    return scored[0][0];
  }
  return {start,view,lanes,legal,play,choose,explain};
})();
if(typeof module!=='undefined') module.exports=Sevens;

 
 
 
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

 
 
 
const Parlour = (() => {
  const $=id=>document.getElementById(id), cfg=JSON.parse($('cfg').textContent), T=cfg.t;
  const board=$('board'), end=$('end'), panel=$('rulesBox'), sty=$('sty'), root=document.documentElement;
  const base='solicards-'+cfg.game+'-'+Soli.edition;
  const day=$('day') && new URLSearchParams(location.search).has('daily') ? Soli.dealDate() : '', key=base+(day ? '-daily' : '');
  const quiet=matchMedia('(prefers-reduced-motion: reduce)');
  const read=(k,d)=>{ try { return JSON.parse(Soli.store.getItem(k))??d; } catch { return d; } };
  const write=(k,v)=>{ try { Soli.store.setItem(k,JSON.stringify(v)); } catch {} };
  board.classList.add('parlour');
  const view=deckView(cfg), look={table:'green',back:'red',cards:'classic',...read('solicards-look',{})};
  Soli.store.register(base+'-rules',o=>cfg.options.every(({id,values})=>!(id in o) || values.includes(o[id])));
  Soli.store.register(base+'-level',n=>[0,1,2,3].includes(n));
   
  const rules={...Object.fromEntries(cfg.options.map(o=>[o.id,o.def])),...(day ? {} : read(base+'-rules',{}))};
  let level=read(base+'-level',2), game, people, frame=0;

   
  const say=(text,...values)=>values.reduce((s,v)=>s.replace('{}',()=>v),text);
  const wild=c=>!game.packs && c>51;
  const label=c=>game.label ? game.label(c) : wild(c) ? view.pack.joker||T.joker||'Joker' : view.label(c%13,Math.floor(c%52/13));
   
  const inside=c=>{ const s=label(c); return s[0].toLocaleLowerCase(root.lang)+s.slice(1); };
  const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');

   
  const papers=new Map(), RANKS=['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
  const MARKS=['mine','no','sel','drawn','closing','offer','blue','little'];
  function print(e,c) {
    const front=document.createElement('i'), joker=wild(c), s=joker ? 0 : Math.floor(c%52/13), r=joker ? 0 : c%13;
    front.className='face'; front.style.cssText='--s:'+s+';--r:'+r;
    e.prepend(front); e.dataset.c=c;
    if (game.picture) { front.innerHTML=game.picture(c); return; }
    e.classList.toggle('joker',joker); e.classList.toggle('red',!joker && s%2===1); e.classList.toggle('pic',!joker && r>9);
    if (joker) return;
    front.innerHTML='<b></b><u></u><em></em>';
    view.face(e,RANKS[r],view.symbols[s]);
  }
  function cover(e) {
    e.querySelector('.face').remove(); delete e.dataset.c;
    e.classList.remove('up','joker','red','pic');
  }
   
 
 
  function lay(at) {
    for (const [c,e] of papers) if (!at.has(c)) { clearTimeout(e.landing); e.remove(); papers.delete(c); }
    const high=a=>Math.round(a.w*(game.ratio||view.pack.ratio)*10)/10;
    const place=(e,a)=>{
      e.style.setProperty('--cw',a.w+'px'); e.style.setProperty('--ch',high(a)+'px');
      e.style.transform='translate('+a.x.toFixed(1)+'px,'+a.y.toFixed(1)+'px)'+(a.r ? ' rotate('+a.r.toFixed(1)+'deg)' : '');
    };
    let turning=false;
    for (const [c,a] of at) {
      let e=papers.get(c);
      if (!e) {
        e=document.createElement('div'); e.className='card'; e.innerHTML='<i class="back"></i>';
        place(e,a); papers.set(c,e); board.append(e);
      }
      if (a.up && !e.dataset.c) { print(e,c); turning=true; }
    }
    if (turning) void board.offsetWidth;  
    const moving=board.classList.contains('ready'), groups=new Map();
    for (const [c,a] of at) {
      const e=papers.get(c), away=moving && e.home!==undefined && e.home!==a.home;
      e.home=a.home;
      place(e,a);
       
      clearTimeout(e.landing);
      e.style.setProperty('z-index',away ? 500+a.z : a.z,'important');
      if (away) e.landing=setTimeout(()=>e.style.setProperty('z-index',a.z,'important'),460);
      for (const mark of MARKS) e.classList.toggle(mark,mark==='little' ? !!a.little : !!a.marks?.includes(mark));
      if (!a.up && e.dataset.c) cover(e);
      e.classList.toggle('up',!!a.up);
      if (a.press) { e.tabIndex=0; e.setAttribute('role','button'); }
      else { e.removeAttribute('tabindex'); if (a.up) e.setAttribute('role','img'); else e.removeAttribute('role'); }
      if (a.up || a.press) { e.setAttribute('aria-label',a.name||label(c)); e.removeAttribute('aria-hidden'); }
      else { e.removeAttribute('aria-label'); e.setAttribute('aria-hidden','true'); }
      if (a.up && a.little) { e.classList.remove('overlap','topcut','sliver'); e.seen=''; }
      else if (a.up) { const g=a.group||c; if (!groups.has(g)) groups.set(g,[]); groups.get(g).push([e,a.x,a.y,a.w,high(a)]); }
    }
    if (!game.picture) for (const g of groups.values()) Soli.faces(g.map(([e,x,y])=>[e,x,y]),g[0][3],g[0][4]);
  }
   
  let stir;
  function still() {
    board.classList.remove('ready');
    cancelAnimationFrame(stir);
    stir=requestAnimationFrame(()=>{ stir=requestAnimationFrame(()=>board.classList.add('ready')); });
  }
   
 
  function room(low,high) {
    const bar=$('handReview'), box=board.getBoundingClientRect();
    if (!bar) frame=board.closest('.desk').getBoundingClientRect().bottom-box.bottom;
    const below=Math.max(8,frame+(bar ? bar.offsetHeight+20 : 0)-Soli.spare());
    return Math.round(Math.max(low,Math.min(high,Soli.height()-box.top-scrollY-below)));
  }

   
  function random() {
    if (!day) return Math.random;
    let seed=Soli.dayIndex(day,1000000)+1+1000000*cfg.game.length;
    return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  }
  const save=x=>write(key,{day,...x});
  function clear() {
    EndShow.reset(); end.hidden=true; board.inert=false; board.closest('.desk').inert=false; still();
  }
  function fresh() {
    clear(); Computer.reset(); Computer.forget(); game.deal(random());
  }
  const onward=()=>{ if (day) location.assign(location.pathname); else fresh(); };
   
  function finish(title,line,won,body) {
    $('endh').textContent=title; $('endb').innerHTML=body;
    $('endgo').textContent=T.again; $('endgo').onclick=onward;
    if (day) Soli.finish(cfg.game,day);
    CardReview.show(T,line,won);
     
    still(); game.render();
  }
   
 
  function open(g) {
    game=g;
    people=CardReview.seats(cfg,g.seats,()=>{ if (frame) g.render(); });
    Soli.store.register(key,g.valid);
    $('opt').value=String(level);
    $('opt').onchange=e=>write(base+'-level',level=Number(e.target.value));
    $('rules').onclick=()=>{
      panel.innerHTML=PackControls.rules(cfg.options,rules,T);
      if (day) for (const e of panel.querySelectorAll('[data-o]')) e.disabled=true;
      if (day || !cfg.options.length) panel.querySelector('.note').remove();
      panel.showModal();
    };
    let changed=false;
    panel.onchange=({target:e})=>{
      if (!e.dataset.o) return;
      rules[e.dataset.o]=Number(e.value); changed=true;
      write(base+'-rules',rules);
    };
    panel.onclick=e=>{ if (e.target===panel || e.target.closest('.done')) panel.close(); };
     
    panel.addEventListener('close',()=>{ if (changed && !game.begun()) fresh(); changed=false; });
    const paint=()=>{ for (const k in look) root.dataset[k]=look[k]; };
    paint(); view.dress();
    sty.innerHTML=PackControls.swatches(T);
    sty.onclick=e=>{
      const b=e.target.closest('[data-k]');
      if (!b) { if (e.target===sty) sty.close(); return; }
      look[b.dataset.k]=b.dataset.v; write('solicards-look',look); paint(); g.render();
    };
    $('style').onclick=()=>sty.showModal();
    $('new').onclick=()=>CardReview.confirmNew(T,g.begun() && !g.over(),fresh);
    $('hint').onclick=()=>g.hint();
    if (g.go) Computer.undo(g.look,was=>{ clear(); g.go(was); });
    board.addEventListener('keydown',e=>{
      if (e.key!=='Enter' && e.key!==' ' || !e.target.matches('.card[tabindex]')) return;
      e.preventDefault(); e.target.click();
    });
    addEventListener('resize',()=>{ still(); g.render(); });
    still();
    const old=read(key,null);
    if (old && old.day===day) g.take(old); else g.deal(random());
    Soli.round?.(g.begun());
    if ($('day')) CardReview.deal(T,base,day,g.begun());
     
    document.fonts?.ready.then(()=>{ still(); g.render(); });
  }
  return {cfg,T,board,view,rules,day,quiet,read,write,say,label,inside,esc,lay,still,room,save,clear,fresh,finish,open,papers,
    get level() { return level; }, get names() { return people.names; }};
})();

 
 
(() => {
  const {T,board,rules,view,say,inside,esc,lay,room,save,finish,papers}=Parlour, R=Sevens, $=id=>document.getElementById(id);
  const JOKER=52, fi='freePass' in rules, jp='passes' in rules, clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), names=()=>Parlour.names;
  let S, timer, transit=null, note='', tip=null, legal=[];
  let joker=false;   
  let swap=false;    
  let shown=false;   

  board.innerHTML=[0,1,2,3].map(s=>'<i class="place" role="img"><b>7</b><u>'+view.symbols[s]+'</u></i>').join('')+
    [1,2,3].map(()=>'<div class="tag"><span></span><span class="state"></span></div>').join('')+
    '<div class="line"><span class="word" data-spoken></span><button class="act" type="button"></button></div>';
  const places=board.querySelectorAll('.place'), tags=board.querySelectorAll('.tag'), line=board.querySelector('.line'),
    word=line.querySelector('.word'), button=line.querySelector('.act');
  const request=fi ? button.cloneNode() : null;
  if (fi) {
    request.textContent=T.ask;
    line.append(request);
    word.dataset.seat='0';
    tags.forEach((tag,i)=>tag.dataset.seat=i+1);
  }
  Soli.watchStatus(board);

  const mine=()=>!S.result && !swap && transit===null && S.turn===0;
  const column=c=>S.high ? (c%13+12)%13 : c%13;
  const sorted=h=>h.slice().sort((a,b)=>(a===JOKER)-(b===JOKER) || Math.floor(a/13)-Math.floor(b/13) || column(a)-column(b));

   
  function plan() {
    const W=board.clientWidth, flat=Soli.sideways(), wide=!flat && W>=860, q=view.pack.ratio;
    const H=room(flat ? 190 : wide ? 500 : 340,flat ? 330 : 780), most=Math.max(1,...S.hands.slice(1).map(h=>h.length));
    const P={W,H,flat,wide,talk:shown ? 0 : flat || wide ? 46 : 49};
    if (flat) {
      P.hw=clamp(H*.2,40,54); P.hh=P.hw*q; P.head=0;
      const zone=H-P.hh-10;
      P.cw=Math.min((zone/4-2.5)/q,(W-306)/13-3); P.step=P.cw+3; P.pitch=zone/4;
      P.rx=W-P.cw-12*P.step-4; P.ry=2;
      P.block=(P.rx-14)/3; P.bw=clamp(H*.1,20,26); P.ow=clamp(P.block/4-3,22,27);
      P.seatY=4; P.lineX=(P.rx-14)/2; P.lineW=P.rx-22;
      const seats=P.bw*q+8+36;
      P.lineY=seats+(zone-seats)/2; P.lineH=zone-seats;
    } else if (wide) {
      P.hw=clamp(H*.135,64,90); P.hh=P.hw*q; P.head=0;
      P.bw=34; P.ow=52.5;
      const top=(shown ? P.ow : P.bw)*q+12, zone=H-top-P.talk-P.hh-10;
      P.cw=Math.min((zone/4-5)/q,(W-300)/13-4,84); P.step=P.cw+4; P.pitch=P.cw*q+5;
      P.rx=(W-P.cw-12*P.step)/2; P.ry=top+(zone-4*P.pitch)/2; P.zone=[top,zone];
      P.block=P.rx-20; P.seatY=4;
      P.lineX=W/2; P.lineW=W*.8; P.lineH=P.talk; P.lineY=H-P.hh-6-P.talk/2;
    } else {
      P.hw=clamp(H*.112,40,76);
      const two=(W-P.hw)/12<P.hw*.66;
      if (two) P.hw=Math.min(P.hw,(W-4)/7-3);
      P.hh=P.hw*q; P.head=two ? P.hh*.56 : 0;
      P.block=W/3; P.bw=clamp(H*.065,22,40); P.ow=clamp(P.block/4-3,24,44); P.seatY=4;
      const deep=shown ? Math.ceil(most/Math.floor((P.block-4)/(P.ow+2)))*(P.ow*q+2) : P.bw*q, top=4+deep+4+38;
      const zone=H-top-P.talk-P.hh-P.head-8, whole=(W-6)/13-2;
      P.cw=Math.min((zone/4-3)/q,W<600 ? 46 : 64); if (P.cw<30) P.cw=Math.min(P.cw,whole);
      P.step=Math.min(P.cw+3,(W-4-P.cw)/12); P.pitch=Math.min(zone/4,P.cw*q+4);
      P.rx=(W-P.cw-12*P.step)/2; P.ry=top+(zone-4*P.pitch)/2+2;
      P.lineX=W/2; P.lineW=W-8; P.lineH=P.talk; P.lineY=H-P.hh-P.head-4-P.talk/2;
    }
    return P;
  }

   
  function seat(p,P,at,tag) {
    const h=shown ? sorted(S.hands[p]) : S.hands[p], n=h.length, q=view.pack.ratio, w=shown ? P.ow : P.bw, high=w*q, side=P.wide && p!==2;
    const cx=!P.wide ? P.block*(p-.5) : p===1 ? P.rx/2 : p===2 ? P.W/2 : P.W-P.rx/2;
    const put=(c,i,x,y)=>{
       
      const real=swap && c===JOKER && S.last.to===p ? S.last.cards[0] : c;
      at.set(real,{x,y,w,z:60+i,up:shown,home:'seat'+p,group:'seat'+p,little:shown && w<30,marks:[]});
    };
    let low;
    if (side && !shown) {
      const step=Math.min(14,(P.zone[1]-high-40)/Math.max(1,n-1)), all=high+Math.max(0,n-1)*step, y=P.zone[0]+(P.zone[1]-all-40)/2;
      h.forEach((c,i)=>put(c,i,cx-w/2,y+i*step));
      low=y+(n ? all : 0);
    } else if (shown && !(P.wide && p===2)) {
      const per=Math.max(1,Math.min(n,Math.floor((P.block-4)/(w+2)))), rows=Math.ceil(n/per);
      const top=side ? P.zone[0]+(P.zone[1]-rows*(high+3)-40)/2 : P.seatY;
      h.forEach((c,i)=>{ const k=Math.floor(i/per), m=Math.min(per,n-k*per); put(c,i,cx-(m*(w+2)-2)/2+(i%per)*(w+2),top+k*(high+3)); });
      low=top+rows*(high+3);
    } else {
      const wideRow=P.wide ? P.W*.5 : P.block-14, step=n>1 ? Math.min(shown ? w+4 : w*.36,(wideRow-w)/(n-1)) : 0, all=w+Math.max(0,n-1)*step;
      h.forEach((c,i)=>put(c,i,cx-all/2+i*step,P.seatY));
      low=P.seatY+(shown && !n ? 0 : high);
      if (P.wide) {
        tag.classList.add('beside'); tag.style.left=cx+(n ? all/2+12 : 0)+'px'; tag.style.top=P.seatY+high/2+'px'; tag.style.maxWidth=P.W/2-all/2-40+'px';
        return;
      }
    }
    tag.classList.remove('beside');
    tag.style.left=cx+'px'; tag.style.top=low+22+'px'; tag.style.maxWidth=P.block-6+'px';
  }

  function message() {
    if (transit!==null) return S.last.p===0 ? T.youGave : names()[S.last.p]+' '+T.gave;
    if (S.result || swap) return '';
    if (S.turn) return jp && !S.moves ? T.first : say(T.nextSeat,names()[S.turn]);
    if (fi && S.recipient!==null) return T.give;
    if (note) return note;
    if (fi && S.bonus) return T.againTurn;
    if (fi && legal.some(m=>m.donor!==undefined)) return legal.length>1 ? '' : T.mustPass;
    if (S.opening) return T.first;
    const cards=legal.filter(m=>!m.pass), spent=jp && S.spent[0]>=S.passes;
    if (!cards.length) return spent ? T.retireHint : T.mustPass;
    if (spent) return T.mustPlay;
    return !jp && cards.every(m=>m.c%13===6) ? T.startRow : T.turnCard;
  }
   
  function told() {
    const {p,cards,why,to}=S.last||{}, who=names();
    if (!S.last || S.result || transit!==null) return '';
    if (fi && p===0) {
      if (why==='ask') return T.youAsked;
      if (why==='give') return T.youGave;
      if (why==='pass') return T.youPassed;
      return T.youPlayed+' '+inside(cards[0])+'.';
    }
    if (why==='ask') return who[p]+' '+T.asked;
    if (why==='give') return who[p]+' '+T.gave;
    if (why==='pass') return say(T.passed,who[p]);
    if (why==='out') return say(T.retired,who[p]);
    if (why==='exchange' && !swap) return say(T.exchange,who[to],inside(cards[0]));
    return say(T.plays,who[p],inside(cards.at(-1)));
  }

  function render() {
    const P=plan(), at=new Map(), me=mine(), end=S.result && shown;
    legal=me ? R.legal(R.view(S)) : [];
    board.style.height=P.H+'px';
    view.layout(P.hw,true);
     
    const last=S.last?.cards||[], row=(c,x)=>at.set(x,{x:P.rx+column(c)*P.step,y:P.ry+Math.floor(c/13)*P.pitch,w:P.cw,z:1+Math.floor(c/13)*13+column(c),
      up:true,home:'row',group:'row'+Math.floor(c/13),little:P.cw<30,
      marks:[S.fresh.includes(c) && 'drawn',end && S.result.why==='empty' && c===last.at(-1) && 'sel',end && c===last.at(-1) && 'closing']});
    S.table.forEach((on,c)=>{ if (on && !(swap && c===last[0])) row(c,c); });
    if (swap) row(last[0],JOKER);
    places.forEach((e,s)=>{
      const c=13*s+6, high=P.cw*view.pack.ratio;
      e.style.cssText='left:'+(P.rx+column(c)*P.step)+'px;top:'+(P.ry+s*P.pitch)+'px;width:'+P.cw+'px;height:'+high+'px;--cw:'+P.cw+'px';
       
      const passing=fi && transit!==null && S.last.to!==0 && (s===1 || s===2);
      e.hidden=S.table[c] || passing;
      e.setAttribute('aria-label',say(T.row,(view.pack.suitNames||view.pack.suits)[s]));
    });
     
    for (const p of [1,2,3]) {
      const tag=tags[p-1], [name,state]=tag.children;
      name.textContent=names()[p]+' · '+S.hands[p].length;
      state.textContent=!jp ? S.talk[p]==='pass' && !end ? T.pass : '' : S.out.includes(p) ? T.retire : T.pass+' '+say(T.remaining,S.passes-S.spent[p]);
      state.classList.toggle('now',S.talk[p]==='pass' && !end);
      tag.classList.toggle('on',S.result ? S.result.winner===p : S.turn===p);
      seat(p,P,at,tag);
    }
     
    const hand=sorted(S.hands[0]).map(c=>swap && c===JOKER && S.last.to===0 ? last[0] : c), n=hand.length;
    if (swap && S.last.to===0) hand.splice(0,n,...sorted(hand));
    const split=P.head && n>7 ? Math.ceil(n/2) : n, lift=P.head && n<=7 ? P.head/2 : 0;
    const fits=c=>legal.some(m=>m.give===c || m.c===c || m.gap!==undefined && c===JOKER);
    hand.forEach((c,i)=>{
      const back=i<split && split<n, m=back || split===n ? split : n-split, k=back || split===n ? i : i-split;
      const step=m>1 ? Math.min(P.hw+4,(P.W-6-P.hw)/(m-1)) : 0, x=(P.W-P.hw-(m-1)*step)/2+k*step, y=P.H-P.hh-2-lift-(back ? P.head : 0);
      at.set(c,{x,y,w:P.hw,z:100+i,up:true,home:'hand',group:'hand',press:me,
        marks:['mine',me && !fits(c) && 'no',S.gift && c===JOKER && 'drawn',me && (tip!==null && (tip.give===c || tip.c===c || tip.gap!==undefined && c===JOKER) || joker && (c===JOKER || legal.some(m=>m.gap!==undefined && m.c===c))) && 'sel']});
    });
    if (transit!==null) {
       
      const a=at.get(transit);
      Object.assign(a,{up:false,press:false,marks:[],home:'gift',z:120});
      if (S.last.to!==0) Object.assign(a,{w:P.bw,x:P.W/2-P.bw/2,y:P.ry+2*P.pitch-P.bw*view.pack.ratio/2});
    }
    lay(at);
    if (fi) {
      const active=transit===null ? S.turn : S.last.p;
      for (const [c,a] of at) {
        const e=papers.get(c);
        e.classList.toggle('shade',!a.up && c!==transit && a.home!=='seat'+active);
        if (a.home==='row') e.dataset.by=S.by[c];
        else delete e.dataset.by;
      }
      tags.forEach((tag,i)=>{
        tag.classList.toggle('on',(end ? S.result.winner : active)===i+1);
        tag.style.textDecoration=tip?.give!==undefined && S.recipient===i+1 ? 'underline' : '';
      });
      word.classList.toggle('on',active===0);
      word.style.color=active===0 ? '#ffd257' : '';
      const ask=legal.find(m=>m.donor!==undefined);
      request.hidden=!ask;
      request.classList.toggle('sel',tip?.donor!==undefined);
      const target=tip?.c;
      places.forEach((place,i)=>{
        const goal=target!==undefined && Math.floor(target/13)===i;
        if (goal) {
          place.hidden=false;
          place.style.left=P.rx+column(target)*P.step+'px';
          place.style.outline='3px solid #ffd257';
        } else place.style.outline='';
        place.firstChild.textContent=goal ? 'A23456789TJQK'[target%13].replace('T','10') : '7';
      });
    }
     
    line.style.cssText='left:'+(P.lineX-P.lineW/2)+'px;top:'+(P.lineY-P.lineH/2)+'px;width:'+P.lineW+'px;height:'+P.lineH+'px';
    line.hidden=!!end;
    word.textContent=message();
    if (fi && me) {
      word.textContent=request.hidden && !legal.some(m=>m.pass) ? names()[0]+' · '+message() : names()[0];
    }
    const pass=legal.some(m=>m.pass), must=pass && legal.length===1, out=must && jp && S.spent[0]>=S.passes;
    button.innerHTML=out ? T.layOut : jp && S.passes>S.spent[0] ? T.pass+'<small>'+say(T.remaining,S.passes-S.spent[0])+'</small>' : T.pass;
    button.classList.toggle('may',!must); button.classList.toggle('sel',!!tip?.pass);
    button.style.visibility=pass ? '' : 'hidden'; button.hidden=!pass && !(jp && S.passes>S.spent[0] && !S.out.includes(0));
    Soli.write($('scoreline'),told());
    board.dataset.turn=S.result ? 'end' : me ? 'me' : 'cpu';
    $('hint').disabled=!me;
    Computer.free(me || !!S.result,me);
  }

   
  function advance() {
    clearTimeout(timer);
    save(fi && S.result ? {day:null} : {S});
    render();
    if (transit!==null) timer=setTimeout(()=>{ transit=null; advance(); },600);
    else if (swap) timer=setTimeout(()=>{ swap=false; advance(); },950);
    else if (S.result) shown ? result() : timer=setTimeout(()=>{ shown=true; render(); result(); },750);
    else if (S.turn) timer=Computer.schedule(()=>move(R.choose(R.view(S),Parlour.level)),900);
  }
  function move(m,own=false) {
    if (!R.play(S,m)) return;
    const {p,cards,why,to}=S.last;
    if (own) { Soli.played(); S.acted=true; S.fresh=[]; S.gift=false; }
    S.fresh.push(...cards); S.talk[p]=why;
    note=''; tip=null; joker=false; swap=why==='exchange';
    if (why==='give') transit=m.give;
    if (swap && to===0) S.gift=true;
    advance();
  }
  function result() {
    const {winner,why}=S.result, who=names(), reason=fi && winner===0 ? T.won : say(why==='survivor' ? T.survivor : T.out,who[winner]), won=winner===0;
     
    const behind=p=>p===winner ? -1 : S.out.includes(p) ? 100-S.out.indexOf(p) : S.hands[p].length;
    const order=[0,1,2,3].sort((a,b)=>behind(a)-behind(b));
    finish(won ? T.won : T.lost,reason,won,'<p>'+esc(reason)+'</p><table><thead><tr><th></th><th>'+T.count+'</th></tr></thead><tbody>'+
      order.map(p=>'<tr><th>'+esc(who[p])+'</th><td>'+(S.out.includes(p) ? T.retire : S.hands[p].length)+'</td></tr>').join('')+'</tbody></table>');
  }
  board.onclick=e=>{
    if (!mine()) return;
    if (fi && e.target===request) return move(legal.find(m=>m.donor!==undefined),true);
    if (e.target.closest('.act')) return move({pass:true},true);
    const c=e.target.closest('.card.mine')?.dataset.c;
    if (c===undefined) return;
    const m=legal.find(m=>m.c===Number(c) || m.give===Number(c)), pairs=legal.filter(m=>m.gap!==undefined);
    if (m) return move(m,true);
     
    if (Number(c)===JOKER && pairs.length===1) return move(pairs[0],true);
    joker=Number(c)===JOKER && pairs.length>1 && !joker;
    note=joker ? T.partner : Number(c)===JOKER ? T.alone : fi && !S.opening && c%13===4 && S.table[+c+1] ? T.waitEight :
      fi && !S.opening && c%13===7 && S.table[c-1] ? T.waitSix : S.opening && fi ? T.first : T.blocked; tip=null;
    render();
  };

  Parlour.open({
    seats:4, render,
    begun:()=>!!S.acted, over:()=>!!S.result,
    valid(x) {
      if (fi && x?.day===null) return true;
      const s=x?.S, all=s && [...s.hands.flat(),...s.retired,...s.table.flatMap((on,c)=>on ? [c] : [])];
      return !!s && !!s.fi===fi && s.hands.length===4 && s.table.length===52 && all.length===(s.wild ? 53 : 52) && new Set(all).size===all.length;
    },
    take(x) { S=x.S; swap=false; shown=!!S.result; advance(); },
    deal(random) {
      S={...R.start({jp,fi,...rules},random),fresh:[],talk:['','','',''],gift:false,acted:false};
      transit=null; note=''; tip=null; joker=swap=shown=false;
      advance();
    },
    look:()=>({S}),
    go(was) { ({S}=was); transit=null; note=''; tip=null; joker=swap=shown=false; advance(); },
    hint() {
      if (!mine()) return;
      tip=R.choose(R.view(S),3); note=''; joker=false;
      render();
      Soli.hintFocus(tip.pass ? button : tip.donor!==undefined ? request : papers.get(tip.give??tip.c));
    },
  });
})();
