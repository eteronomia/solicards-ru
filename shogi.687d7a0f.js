 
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
 
 
const Shogi = (() => {
  const from=m=>Math.floor(m%10000/100), to=m=>m%100, base=p=>Math.abs(p)>8?Math.abs(p)-8:Math.abs(p);
  const rank=(i,p)=>Math.floor((p===1?i:80-i)/9);
  const stranded=(k,r)=>k===3?r<2:(k===1||k===2)&&!r;
  const hand=(s,p)=>s.h[+(p<0)];
  const orth=[[0,-1],[0,1],[1,0],[-1,0]], diag=[[1,1],[1,-1],[-1,1],[-1,-1]];
  const gold=[...orth,[1,-1],[-1,-1]], king=[...orth,...diag];
  const directions=[[],[[0,-1]],[[0,-1,1]],[[1,-2],[-1,-2]],[[0,-1],...diag],
    diag.map(d=>[...d,1]),orth.map(d=>[...d,1]),gold,king,gold,gold,gold,gold];
  directions.push([...directions[5],...orth],[...directions[6],...diag]);
   
  const rays={}, attacks={};
  for (const p of [1,-1]) {
    attacks[p]=Array.from({length:81},()=>[]);
    for (let k=1;k<=14;k++) rays[p*k]=Array.from({length:81},(_,i)=>
      directions[k].map(([dx,dy,long])=>{
        const ray=[];
        for (let x=i%9+dx,y=Math.floor(i/9)+dy*p; x>=0&&x<9&&y>=0&&y<9;x+=dx,y+=dy*p) {
          const j=y*9+x;
          attacks[p][j].push([i,p*k,ray.slice()]);
          ray.push(j);
          if (!long) break;
        }
        return ray;
      }));
  }
  function check(b,p,square=b.indexOf(p*8)) {
    if (square<0) return false;  
    outer: for (const [i,piece,path] of attacks[-p][square]) {
      if (b[i]!==piece) continue;
      for (const j of path) if (b[j]) continue outer;
      return true;
    }
    return false;
  }
  function moves(s,first=false,noDrops=false) {
    const {b,turn:p}=s, out=[], king=b.indexOf(8*p);
    if (s.result) return out;
    let pawns=0;
    for (let i=0;i<81;i++) {
      const v=b[i], k=v*p;
      if (k<=0) continue;
      if (k===1) pawns|=1<<(i%9);
      for (const ray of rays[v][i]) for (const j of ray) {
        const take=b[j];
        if (take*p>0 || take===-8*p) break;
        b[i]=0; b[j]=v;
        const safe=!check(b,p,k===8?j:king);
        b[i]=v; b[j]=take;
        if (safe) {
          const m=100*i+j, r=rank(j,p);
          if (!stranded(k,r)) out.push(m);
          if (k<=6 && (r<3 || rank(i,p)<3)) out.push(m+10000);
          if (first) return out;
        }
        if (take) break;
      }
    }
    if (noDrops) return out;
    const defend=check(b,p,king);
    for (let k=1;k<=7;k++) if (hand(s,p)[k]) for (let j=0;j<81;j++) {
      if (b[j] || stranded(k,rank(j,p)) || k===1 && (pawns>>(j%9)&1)) continue;
      b[j]=k*p;
       
      const bad=defend && check(b,p,king) ||
        k===1 && b[j-9*p]===-8*p && !moves({b,turn:-p},true,true).length;
      b[j]=0;
      if (!bad) {
        out.push((81+k)*100+j);
        if (first) return out;
      }
    }
    return out;
  }
  function key(s) {
    return String.fromCharCode(s.turn,...s.b,...s.h[0],...s.h[1]);
  }
  function position(b,turn=1,h=[Array(8).fill(0),Array(8).fill(0)]) {
    const s={b,turn,h,log:[],checks:[],history:[]};
    s.history.push(key(s));
    return s;
  }
  function start() {
    const row=[...Array(9).fill(1),0,5,0,0,0,0,0,6,0,2,3,4,7,8,7,4,3,2];
    return position([...row.slice().reverse().map(v=>-v||0),...Array(27).fill(0),...row]);
  }
  function after(s,m) {
    const b=s.b.slice(), h=s.h.map(a=>a.slice()), p=s.turn, pocket=h[+(p<0)], i=from(m), j=to(m);
    if (b[j]) pocket[base(b[j])]++;
    if (i>80) { pocket[i-81]--; b[j]=p*(i-81); }
    else { b[j]=b[i]+(m>=10000?p*8:0); b[i]=0; }
    return {...s,b,h,turn:-p};
  }
  function repetition(s) {
    const last=s.history.length-1;
    let count=1;
    for (let i=last-2;i>=0;i-=2) if (s.history[i]===s.history[last] && ++count===4) {
      for (const p of [s.turn,-s.turn]) {
        let perpetual=true;
        for (let j=i+(p===s.turn?0:1);j<last;j+=2) if (!s.checks[j]) { perpetual=false; break; }
        if (perpetual) return {why:'perpetual',winner:-p};
      }
      return {why:'repeat',winner:0};
    }
  }
  const value=k=>k===5||k===6?5:1;
  function points(s,p,camp=false) {
    let count=0,total=0;
    s.b.forEach((v,i)=>{
      if (v*p>0 && v*p!==8 && (!camp || rank(i,p)<3)) { count++; total+=value(base(v)); }
    });
    hand(s,p).forEach((n,k)=>total+=n*value(k));
    return {count,total};
  }
  function entered(s,p) {
    const i=s.b.indexOf(p*8);
    return i>=0 && rank(i,p)<3 && !check(s.b,p,i);
  }
   
  function impasse(s) {
    if (s.log.length>=500) return;
    if (!entered(s,1) && !entered(s,-1)) return;
    const totals=[1,-1].map(p=>points(s,p).total);
    return {why:'count',totals,winner:totals[0]<24?-1:totals[1]<24?1:0};
  }
   
   
  function computerCount(s) {
    if (!entered(s,1) || !entered(s,-1)) return;
    const result=impasse(s);
    if (result && result.winner!==s.turn) return result;
  }
  function declare(s) {
    if (s.result || s.log.length>=500 || !entered(s,s.turn)) return;
    const {count,total}=points(s,s.turn,true);
    if (count>=10 && total>=24) return {why:'declare',total,winner:total>=31?s.turn:0};
  }
  function play(s,m,legal=moves(s)) {
    if (s.result) return false;
    if (m===-1) {
      const result=declare(s);
      if (!result) return false;
      s.result=result;
      s.log.push(m);
      return true;
    }
    if (!legal.includes(m)) return false;
    Object.assign(s,after(s,m));
    s.log.push(m); s.history.push(key(s));
    const checked=check(s.b,s.turn);
    s.checks.push(checked);
    if (!moves(s,true).length) s.result={winner:-s.turn,why:checked?'mate':'blocked'};
    else {
       
       
      const limit=s.log.length>=500 && !checked && (s.log.length===500 || !s.checks.at(-2));
      s.result=repetition(s) || (limit ? {winner:0,why:'limit'} : null);
    }
    return true;
  }
  const square=i=>'abcdefghi'[i%9]+(9-Math.floor(i/9));
  const uci=m=>(from(m)>80?' PLNSBRG'[from(m)-81]+'@':square(from(m)))+square(to(m))+(m>=10000?'+':'');
  const worth=[0,1,3,4,5,8,10,6,100,6,6,6,6,11,13];
   
  const price=k=>worth[k]+worth[base(k)];
   
  function threat(b,p) {
    let most=0;
    for (let i=0;i<81;i++) {
      const k=-b[i]*p;
      if (k<=0 || k===8 || price(k)<=most) continue;
      let least=0;
      outer: for (const [j,piece,path] of attacks[p][i]) {
        if (b[j]!==piece) continue;
        for (const x of path) if (b[x]) continue outer;
        const v=Math.abs(piece)===8?99:price(Math.abs(piece));
        if (!least || v<least) least=v;
      }
      if (!least) continue;
      const guarded=check(b,p,i);
      if (guarded && least===99) continue;
      most=Math.max(most,price(k)-(guarded?least:0));
    }
    return most;
  }
   
   
  const levels={3:{skill:4,nodes:2000,ms:600},4:{skill:8,nodes:6000,ms:850},5:{skill:20,nodes:18000,ms:1050}};
  function search(s,level) {
    return levels[level] && !declare(s) ? levels[level] : null;
  }
  function choose(s,level,random=Math.random) {
    if (level===1 && random()<.45) level=2;
    const legal=moves(s), p=s.turn, looks=random()<.75, list=[];
    const claim=declare(s);
    if (claim) return claim.winner ? -1 : mates(s)[0] ?? -1;
    for (const m of legal) {
      const a=after(s,m), j=to(m), piece=Math.abs(a.b[j]), take=Math.abs(s.b[j]), chess=check(a.b,-p);
      if (chess && !moves(a,true).length) return m;
      let score=(take?price(take):0)+(m>=10000?worth[piece]-worth[piece-8]:0)+.07*(8-rank(j,p));
      if (level===1) {
        score+=random()*4+(chess?1:0);
        if (looks && check(a.b,p,j)) score-=price(piece);
      } else score+=random()*.6+(chess?.3:0)-threat(a.b,-p)+.15*threat(a.b,p);
      list.push([score,m,a]);
    }
    list.sort((x,y)=>y[0]-x[0]);
    if (level>1) for (const [,m,a] of list.slice(0,6)) if (!mates(a).length) return m;
    return list[0][1];
  }
   
  function puzzle([drop,...tiles]) {
    const s=position(Array(81).fill(0));
    s.h[1]=[0,18,4,4,4,2,2,4];
    if (drop) { s.h[0][drop]++; s.h[1][drop]--; }
    for (const tile of tiles) {
      const piece=Math.trunc(tile/100);
      s.b[Math.abs(tile)%100]=piece;
      if (piece!==-8) s.h[1][base(piece)]--;
    }
    return position(s.b,1,s.h);
  }
  function mates(s) {
    return moves(s).filter(m=>{
      const a=after(s,m);
      return check(a.b,a.turn) && !moves(a,true).length;
    });
  }
  return {levels,search,puzzle,mates,start,position,base,hand,from,to,key,check,moves,play,after,choose,uci,declare,impasse,computerCount};
})();
if (typeof module!=='undefined') module.exports=Shogi;
 
function ShogiArt(piece,pictures=false) {
  const k=Math.abs(piece), glyph=k===8 && piece>0?'玉':' 歩香桂銀角飛金王と杏圭全馬龍'[k];
  const icons=[
    '',
    'M8 20h8l-2-8a4.5 4.5 0 1 0-4 0zM6 21h12',
    'M12 21V10M8 11l4-9 4 9zM8 16h8',
    'M4 21q0-5 6-10l-6 2-1-3 6-5V2l4 3q8 1 7 16zM9 9h.4M14 9q4 4 2 8',
    'M12 2l8 3v6q0 6-8 11-8-5-8-11V5zM8 9l4 4 4-4',
    'M5 21h14M7 17h10M10 15C3 10 10 6 12 3c3 3 9 8 2 12zM15 7l-4 4',
    'M4 4v6l3 2-1 8h12l-1-8 3-2V4h-4v3h-2V4h-4v3H8V4zM7 12h10M4 21h16',
    'M12 2l9 9-9 10-9-10zM3 11h18M8 11l4-9 4 9-4 10z',
    'M5 20h14M5 16L3 6l5 4 4-7 4 7 5-4-2 10z'
  ];
  const ink=k>8?'#a22014':'#24150d';
  const face=pictures?'<path transform="translate(6 10) scale(2)" fill="none" stroke="'+ink+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="'+icons[k>8?k-8:k]+'"/>':
    '<text lang="ja" x="30" y="51" fill="'+ink+'" font-size="41" font-family="Hiragino Mincho ProN,Yu Mincho,serif" font-weight="700" text-anchor="middle">'+glyph+'</text>';
  return '<svg viewBox="0 0 60 66" aria-hidden="true"><path fill="#814019" d="M30 1L52 9 59 64H1L8 9Z"/>'+
    '<path fill="#ffdfa1" stroke="#632e13" stroke-width="1.3" d="M30 1L52 9 58 61H2L8 9Z"/>'+
    '<path fill="#fff1bc" d="M4 60L9 10 30 2 51 10 9 13Z"/><path fill="#cf843e" opacity=".5" d="M49 10L52 11 57 60H4l50-3Z"/>'+
    '<path stroke="#b1742f" opacity=".21" fill="none" d="M15 9Q13 38 11 58M19 8Q18 37 17 58M32 5Q35 39 34 56M42 8Q46 37 45 58M44 11Q48 35 48 57"/>'+face+'</svg>';
}
if (typeof module!=='undefined') module.exports=ShogiArt;
const Tsume=[
[0,-817,634,724],
[7,-808,625],
[7,-805,722],
[0,-824,332,442,525],
[7,-804,505],
[7,-811,129,422,628],
[7,-806,613],
[7,-801,518],
[0,-820,329,546,610,718],
[0,-818,429,509],
[0,-817,335,524],
[0,-821,432,512,647],
[7,-806,507],
[7,-806,724],
[7,-802,503],
[7,-807,426],
[7,-807,333],
[7,-807,506],
[7,-805,524],
[0,-826,616,724],
[6,-804,521,720],
[7,-808,407],
[0,-802,322,500,621],
[7,-803,404],
[7,-805,422],
[0,-810,421,503,627],
[6,-823,233,422,551],
[0,-813,411,514,623,705],
[7,-808,333],
[2,-800,-201,118,720],
[7,-800,402],
[0,-808,-625,515,616],
[0,-800,519,529],
[7,-826,-635,724],
[7,-800,327],
[7,-808,406],
[7,-817,625],
[6,-825,442,617],
[7,-801,111,328],
[6,-822,612,740],
[7,-806,505],
[7,-808,715],
[7,-818,419],
[0,-802,409,504,628],
[7,-803,528],
[7,-820,422,427,630],
[7,-805,504],
[0,-824,522,616,726],
[0,-826,243,517],
[0,-822,-730,331,415,632],
[7,-805,-206,523],
[0,-808,425,533],
[7,-806,614],
[6,-809,219,337],
[7,-815,414,417],
[7,-805,-632,615,724],
[7,-800,119],
[7,-805,404],
[6,-804,614],
[4,-804,530,614],
[7,-814,242,431,523],
[7,-810,-701,227,620],
[7,-803,722],
[6,-809,228,510],
[7,-802,720],
[7,-821,-713,439,546,728],
[6,-805,524,531],
[7,-802,709,722],
[7,-806,425],
[0,-805,-534,424,506],
[7,-808,525],
[7,-805,723],
[7,-804,721],
[7,-800,502],
[6,-817,625],
[6,-809,601],
[0,-823,131,251,532],
[0,-806,214,524,634],
[0,-825,-717,416,534,551],
[7,-801,519,618],
[7,-805,534],
[7,-804,615],
[4,-801,719],
[7,-809,511,602],
[0,-817,335,607],
[6,-820,-121,419,710,713],
[0,-806,225,322,513],
[0,-800,-109,210,619],
[7,-804,503],
[6,-816,-726,417,606],
[0,-809,318,337,619],
[7,-804,330],
[7,-812,-202,220,240,623],
[4,-808,615],
[7,-804,723],
[0,-818,637,720],
[7,-802,421],
[7,-804,405],
[7,-803,420],
[7,-801,419],
[0,-826,517,724],
[6,-809,336,701],
[6,-811,410,422,618],
[7,-802,531],
[0,-826,615,652,743],
[7,-808,-207,725],
[0,-815,-625,331,416,524],
[4,-804,232,611],
[6,-805,124,412,422],
[7,-805,530],
[7,-809,619],
[7,-822,223,541,733],
[0,-809,119,518],
[7,-807,125],
[7,-800,219],
[7,-807,335],
[4,-800,-501,718],
[0,-826,134,243,633],
[6,-822,232,421,620],
[7,-807,617],
[7,-809,620,628],
[7,-802,328],
[0,-823,131,421,434,516],
[7,-801,718],
[7,-801,520],
[2,-808,116,407,424],
[6,-809,-101,400,528],
[0,-825,-324,335,632,717],
[0,-806,-705,234,424],
[4,-800,-509,119],
[7,-807,516,614],
[7,-804,423],
[7,-804,529],
[0,-826,417,616],
[0,-814,322,341,603],
[7,-801,329],
[0,-804,121,630,632],
[0,-806,223,417,613],
[7,-826,134,543],
[7,-824,223,425],
[4,-803,721],
[6,-805,615],
[0,-826,533,724],
[0,-821,512,523,711,740],
[7,-808,526],
[7,-802,610],
[7,-800,-201,718],
[0,-806,515,616,704],
[7,-802,330],
[7,-808,125],
[0,-815,426,605,622],
[0,-806,225,232,523],
[4,-807,-606,614],
[7,-807,425],
[7,-818,628],
[0,-805,613,624],
[0,-804,329,505,606,630],
[7,-802,401],
[4,-806,125,613],
[7,-803,613],
[7,-808,126],
[7,-818,-327,237],
[7,-820,421,709],
[7,-804,122],
[6,-815,406,414,731],
[7,-807,-533,615],
[0,-817,607,715],
[0,-800,318,509],
[6,-801,611],
[7,-811,430,600],
[0,-817,424,506],
[7,-803,-504,421],
[0,-815,-723,325,605,735],
[7,-804,611],
[6,-806,616],
[6,-817,607],
[6,-806,333,535],
[0,-820,237,422,628],
[6,-808,324,507],
[7,-813,130,241,329,512],
[7,-824,-623,-334,349,525,541],
[0,-806,423,531],
[7,-824,425,722],
[7,-803,331],
[7,-805,613],
[7,-802,403],
[7,-803,522],
[0,-818,327,636,637],
[0,-804,329,415,632],
[0,-805,531,615,721],
[7,-826,144,643],
[4,-803,120,422],
[7,-818,527,645],
[4,-822,614,633,715],
[0,-806,417,422,623],
[6,-813,412,538,620],
[7,-800,228],
[0,-817,643,724],
[0,-809,228,500],
[7,-800,518],
[6,-807,424,635],
[0,-800,227,418],
[0,-814,430,606,712,725],
[7,-800,619],
[7,-807,724],
[6,-814,233,604],
[7,-821,420,422],
[2,-804,212,232,721],
[7,-805,423],
[7,-802,418,713],
[7,-803,614],
[7,-807,-706,617],
[6,-802,420,700],
[0,-816,324,434,515],
[0,-819,-129,327,611,645],
[0,-806,-407,723,724],
[6,-821,440,611],
[4,-802,420],
[0,-808,635,726],
[0,-823,-530,421,615,713,742],
[7,-807,424],
[0,-800,318,628],
[6,-811,621,709],
[2,-818,420,628],
[7,-801,611],
[0,-807,-408,332,425],
[4,-805,723],
[6,-802,528,531],
[0,-817,333,607],
[0,-817,415,516,634],
[0,-823,-431,-133,524,613],
[7,-817,335,624],
[0,-804,-605,422,630],
[7,-808,424],
[0,-820,419,722,738],
[7,-812,410,503,620],
[0,-805,-204,531,633],
[6,-817,-625,524],
[4,-807,-206,614],
[7,-806,523],
[2,-801,-600,211,421,718],
[3,-806,417,423,704,726],
[0,-800,210,511],
[7,-822,241,531,640],
[7,-800,-609,420,627],
[0,-804,320,331,630],
[0,-801,227,229,420],
[7,-801,500],
[7,-804,421],
[7,-825,226,524,714],
[4,-803,-213,420],
[0,-809,337,410],
[0,-824,142,423,613],
[7,-817,335,734],
[6,-802,610],
[4,-803,611,629],
[0,-803,-311,512,514],
[4,-802,-703,720],
[0,-824,-414,415,617,634],
[2,-800,411,718],
[7,-824,342,526,741],
[0,-826,243,616],
[5,-800,318,719],
[2,-801,227,500,620],
[7,-808,334],
[0,-811,-101,331,630,729],
[0,-818,509,710],
[7,-802,609],
[7,-800,227,509],
[7,-800,-420,611],
[7,-803,720],
[0,-812,541,602,620],
[0,-807,-532,524,617],
[7,-805,503,624],
[7,-825,-717,516,632],
[0,-813,412,414,620],
[6,-809,219,428],
[0,-809,-210,611,701],
[0,-818,429,637],
[7,-808,225],
[0,-800,418,627],
[0,-817,625,634],
[0,-804,121,324,423,513],
[7,-825,-434,243,516,614,615],
[7,-805,424,514],
[6,-804,214,721],
[0,-808,116,515],
[7,-802,527],
[0,-808,326,515],
[0,-818,237,527],
[0,-803,231,321,330],
[7,-802,519],
[0,-826,344,652],
[0,-812,220,231,521],
[6,-800,509,618],
[7,-804,522,623],
[0,-826,535,733],
[6,-803,213,420],
[0,-812,122,503,629],
[0,-813,432,512,603],
[6,-817,243,606],
[7,-808,335],
[0,-808,225,234],
[6,-803,401,502,512],
[0,-822,349,529,612],
[7,-805,616],
[6,-809,-501,502],
[7,-800,420],
[0,-826,-335,425,616],
[4,-803,-112,211,721],
[7,-817,-226,424],
[0,-803,111,330,332],
[6,-818,119,620,736],
[4,-800,611],
[7,-817,415,707],
[4,-805,406,523],
[7,-807,615],
[0,-809,119,601],
[7,-808,533],
[6,-802,322,609],
[7,-803,121],
[2,-809,410,637],
[6,-803,421,705],
[7,-806,405],
[0,-807,-408,505,525],
[0,-826,252,517],
[2,-817,435,634],
[0,-800,411,619],
[6,-808,-317,715],
[7,-809,-718,720],
[6,-802,421,700],
[7,-807,526],
[6,-801,209,612],
[7,-806,407],
[0,-809,601,620],
[6,-809,619],
[7,-808,-107,615],
[0,-815,-425,605,607],
[0,-812,322,523,730],
[0,-817,225,524],
[7,-806,725],
[7,-805,615],
[4,-805,423],
[0,-806,616,623],
[4,-808,-517,506],
[0,-803,-404,620,710],
[0,-808,126,235],
[2,-808,-116,326,507],
[7,-806,423],
[0,-817,243,506],
[7,-802,329,413],
[7,-803,502],
[7,-802,120],
[7,-805,406],
[6,-826,616],
[6,-807,617],
[7,-818,729,736],
[7,-808,507],
[0,-818,511,720],
[7,-826,-217,424],
[0,-801,211,519,627],
[0,-802,-211,220,229],
[7,-801,418],
[0,-809,518,711],
[0,-803,-202,222,521,613],
[0,-804,-713,231,622]
]
;
(() => {
  const $=id=>document.getElementById(id), cfg=JSON.parse($('cfg').textContent), T=cfg.t, C=Shogi;
  const board=$('board'), key='solicards-shogi';
  let today=Soli.dealDate();
  const read=(k,d)=>{try{return JSON.parse(Soli.store.getItem(k))??d;}catch{return d;}};
  const save=(k,v)=>{try{Soli.store.setItem(k,JSON.stringify(v));}catch{}};
  const look={table:'green',...read('solicards-look',{})};
  const options={pictures:0,first:1,...read(key+'-options',{})};
  let daily=new URLSearchParams(location.search).has('daily'), level=read(key+'-level',2);
  let me=options.first, s, picked=-1, hint, legal=[], timer, engine, watchdog, fallback=false, moving=false, flight;
  const side=p=>T.sides[+(p<0)], name=p=>T.pieces[Math.abs(p)-1];
  const art=p=>ShogiArt(p,options.pictures);
  const mine=()=>!moving && !s.result && (Friends.active?Friends.mine:s.turn===me);
  const japanese=document.documentElement.lang==='ja';
  const pos=i=>(japanese?'９８７６５４３２１'[i%9]:9-i%9)+T.ranks[Math.floor(i/9)];
  const face=()=>Friends.active?Friends.facing():me;
  const view=i=>face()===1?i:80-i;
  const replay=log=>{
    const a=C.start();
    for (const m of log) if (!C.play(a,m)) break;
    return a;
  };
  const problem=()=>C.puzzle(Tsume[Soli.dayIndex(today,Tsume.length)]);
  function notation(a,m) {
    if (m===-1) return T.declare;
    const i=C.from(m), j=C.to(m);
    if (japanese) {
      const p=a.b[j], k=m>=10000?C.base(p):Math.abs(p);
      const move=(p>0?'▲':'△')+pos(j)+(k===9?'と':name(k));
      if (i>80) return move+T.drop;
      const zone=n=>p>0?n<27:n>=54;
      const promotion=m>=10000?'成':k<=6 && (zone(i)||zone(j))?'不成':'';
      return move+promotion+'('+(9-i%9)+(1+Math.floor(i/9))+')';
    }
    return (i>80?T.drop:pos(i)+' →')+' '+pos(j)+' '+name(a.b[j]);
  }
  board.innerHTML='<div class="sg-line" role="status"></div><div class="sg-table"><div class="sg-hand"></div><div class="sg-wood"><div class="sg-grid"></div></div><div class="sg-hand"></div></div>'+
    '<div id="sg-controls"><button id="sg-daily"></button><button id="sg-undo">'+T.cancel+'</button><button id="sg-count">'+T.count+'</button><button id="sg-declare">'+T.declare+'</button><button id="sg-result">'+T.see+'</button></div>';
  const grid=board.querySelector('.sg-grid'), line=board.firstElementChild, hands=board.querySelectorAll('.sg-hand');
  const cells=Array.from({length:81},()=>grid.appendChild(document.createElement('button')));
  const challenge=Soli.challenge(T,null,()=>{
    const own=read(key,null);
    return {resume:own?.log.length && !own.count && !replay(own.log).result ? ()=>setDaily(false) : null};
  });
  Soli.gridKeys(grid,cells,9);
  const promotion=document.body.appendChild(document.createElement('dialog'));
  promotion.id='sg-promote'; promotion.className='rules';
  const back=$('end').appendChild(document.createElement('button'));
  back.id='seeTable'; back.textContent=T.look;
  function close() {
    $('end').hidden=true; board.closest('.desk').inert=false;
  }
  back.onclick=()=>{close(); $('sg-result').focus();};
  addEventListener('keydown',e=>{ if (e.key==='Escape' && !$('end').hidden) back.onclick(); });
  const resultTitle=()=>{
    const w=s.result.winner;
    return !w?T.draw:Friends.active?T.winner.replace('{}',side(w)):w===me?T.win:T.lost;
  };
   
  const lastMove=()=>{
    const m=s.log.at(-1), text=notation(s,m);
    return japanese || Friends.active ? text : (s.b[C.to(m)]*me>0?T.you:T.cpu)+': '+text;
  };
  $('sg-result').onclick=()=>{
    if (moving) return;
    EndShow.stop();
    const {why,totals,total}=s.result;
    $('endh').textContent=resultTitle();
    $('endb').innerHTML='<p>'+T[why]+'</p>';
    if (s.log.at(-1)>=0) $('endb').innerHTML+='<p>'+lastMove()+'</p>';
    if (totals || total) $('endb').innerHTML+='<p>'+(totals?totals.map((v,i)=>T.sides[i]+' '+v).join(' · '):side(s.turn)+' '+total)+'</p>';
    $('endgo').hidden=Friends.active;
    $('endgo').textContent=daily?T.resume:T.again;
    $('end').hidden=false; board.closest('.desk').inert=true; back.focus();
  };
  function render(msg) {
    const checked=C.check(s.b,s.turn), last=s.log.at(-1), done=s.result;
    if (done && !Friends.active) Soli.told?.(done.winner===me);
    board.dataset.turn=done?'end':mine()?'me':'cpu';
    $('hint').disabled=!mine();
    $('opt').disabled=daily;
    $('sg-daily').textContent=T.daily;
    $('sg-daily').title=T.daymatch.hint;
    $('sg-daily').setAttribute('aria-pressed',daily);
    $('sg-undo').hidden=daily || !!done;
    $('sg-undo').disabled=s.log.length<=(me<0?1:0);
    $('sg-declare').hidden=!mine() || daily || !C.declare(s);
    $('sg-declare').classList.toggle('hint',hint===-1);
    $('sg-count').hidden=Friends.active || !mine() || daily || !C.computerCount(s);
    $('sg-result').hidden=!done || moving;
    if (msg && picked>=0 && !daily && !Friends.active && mine()) msg=T.turn+' · '+msg;
    const info=Friends.active && done?[]:done?[resultTitle(),T[done.why]]:[checked?T.check:'',msg || (daily?T.mateOne:Friends.active?'':mine()?T.turn:T.wait)];
    if (!Friends.active && last>=0 && !msg) info.push(lastMove());
    if (fallback && !daily && !done) info.push(T.offline);
    line.textContent=info.filter(Boolean).join(' · ');
    const targets=legal.filter(m=>C.from(m)===picked).map(C.to);
    cells.forEach((el,n)=>{
      const i=view(n), v=s.b[i];
      el.dataset.i=i;
      el.title=v?name(v):'';
      el.setAttribute('aria-label',pos(i)+(v?' '+side(v)+' '+name(v):''));
      el.className=[last>=0 && [C.from(last),C.to(last)].includes(i)?'sg-last':'',v*face()<0?'sg-away':'',
        checked && v===8*s.turn?'sg-check':'',i===picked?'sg-selected':'',targets.includes(i)?'sg-target':'',hint!=null && i===C.to(hint)?'sg-hint':''].join(' ');
      if (el.face!==v || el.pictures!==options.pictures) {
        el.face=v; el.pictures=options.pictures; el.innerHTML=v?art(v):'';
      }
    });
    hands.forEach((el,n)=>{
      const p=n?face():-face(), bag=C.hand(s,p);
      const tiles=[6,5,7,4,3,2,1].filter(k=>bag[k]).map(k=>
        '<button aria-label="'+name(k)+' '+bag[k]+'" title="'+name(k)+'" data-p="'+p+'" data-i="'+(81+k)+'" class="'+
        (p===s.turn && picked===81+k?'sg-selected':'')+'"'+(mine() && p===s.turn?'':' disabled')+'>'+art(k*p)+(bag[k]>1?'<b>'+bag[k]+'</b>':'')+'</button>').join('');
      el.innerHTML='<span>'+(Friends.active?side(p):(p===me?T.you:T.cpu)+'<small>'+side(p)+'</small>')+'</span><div>'+(tiles||'<small>'+T.empty+'</small>')+'</div>';
    });
  }
  function stop() {
    clearTimeout(timer); clearTimeout(watchdog);
    if (engine) { engine.onmessage=engine.onerror=null; engine.terminate(); engine=null; }
  }
  function update() {
    $('play-friend').disabled=false; moving=false; picked=-1; hint=null; legal=C.moves(s);
    render();
    EndShow.stop();
    if (s.result?.winner===(Friends.active?Friends.facing():me))
      EndShow.rest(()=>$('sg-result').click());
    if (Friends.active) return;
    if (!daily) save(key,{me,log:s.log,count:s.result?.why==='count'});
    if (!s.result && !mine()) timer=setTimeout(computer,Computer.delay(660));
  }
   
   
  function show(next,m) {
    if (flight) { flight.cancel(); flight=null; }
    if (m==null || m<0 || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      s=next; update(); return;
    }
    const i=C.from(m), j=C.to(m);
    const origin=board.querySelector('[data-i="'+i+'"]'+(i>80?'[data-p="'+s.turn+'"]':''));
    const target=board.querySelector('[data-i="'+j+'"]');
    if (!origin || !target) { s=next; update(); return; }
    moving=true; $('hint').disabled=true; $('play-friend').disabled=true;
    const a=origin.getBoundingClientRect(), b=target.getBoundingClientRect();
    const tile=origin.querySelector('svg');
    const capture=target.querySelector('svg');
    const movingTile=tile.cloneNode(true);
     
    const sign=origin.matches('.sg-away,.sg-hand:first-child button')?-1:1;
    movingTile.style.cssText='position:fixed;pointer-events:none;z-index:40;width:'+b.width+'px;height:'+b.height+'px;left:'+b.left+'px;top:'+b.top+'px;rotate:'+(sign===1?0:180)+'deg;filter:drop-shadow(0 4px 3px #3217)';
    document.body.append(movingTile);
    if (!origin.querySelector('b')) tile.style.visibility='hidden';
    flight=movingTile.animate([{transform:'translate('+(a.left-b.left)*sign+'px,'+(a.top-b.top)*sign+'px) scale(1.09)'},{transform:'none'}],
      {duration:320,easing:'ease-in-out'});
    if (capture) {
      const rack=hands[+(sign===1)].getBoundingClientRect();
      capture.animate([{translate:'0 0'},{translate:(rack.left+ rack.width/2-b.left-b.width/2)+'px '+(rack.top+rack.height/2-b.top-b.height/2)+'px',scale:.72}],
        {delay:135,duration:185,easing:'ease-in'});
    }
    flight.oncancel=()=>{ movingTile.remove(); tile.style.visibility=''; };
    flight.onfinish=()=>{
      flight=null;
      movingTile.remove(); tile.style.visibility='';
      s=next; update();
      if (m>=10000) cells[view(j)].firstChild.animate([{transform:'rotateY(90deg)'},{transform:'none'}],170);
    };
  }
  function play(m) {
    if (moving || s.result || m!==-1 && !legal.includes(m)) return;
    if (Friends.play(m)) return;
    const a=structuredClone(s);
    if (!C.play(a,m,legal)) return;
    if (mine()) Soli.played();
    if (daily) {
      if (a.result?.why!=='mate') { picked=-1; render(T.retry); return; }
      Soli.finish('shogi',today);
    } else save(key,{me,log:a.log});
    show(a,m);
  }
  function computer() {
    if (Friends.active || s.result || mine()) return;
    const search=!fallback && C.search(s,level);
    if (!search) return play(C.choose(s,level));
    const cold=!engine;
    function fail() {
      if (moving || s.result || mine() || Friends.active) return stop();
      stop(); fallback=true; level=2; $('opt').value=level;
      play(C.choose(s,2));
    }
    try {
      if (!engine) {
        engine=new Worker('/fairy-2090da95/fairy-stockfish.js');
        engine.postMessage('uci');
        engine.postMessage('setoption name UCI_Variant value shogi');
      }
      engine.onerror=fail;
      engine.onmessage=({data})=>{
        if (!data.startsWith('bestmove ')) return;
        clearTimeout(watchdog);
        const m=legal.find(v=>C.uci(v)===data.split(' ')[1]);
        if (m==null) fail(); else play(m);
      };
      watchdog=setTimeout(fail,cold?90000:15000);
      const {skill,nodes,ms}=search;
      engine.postMessage('setoption name Skill Level value '+skill);
      engine.postMessage('position startpos moves '+s.log.map(C.uci).join(' '));
      engine.postMessage('go'+(nodes?' nodes '+nodes:'')+' movetime '+ms);
    } catch { fail(); }
  }
  board.querySelector('.sg-table').onclick=e=>{
    const el=e.target.closest('button');
    if (!el || !mine()) return;
    const i=+el.dataset.i;
    const hinted=hint!=null;
    hint=null;
    if (i>80 || s.b[i]*s.turn>0) {
      picked=!hinted && picked===i?-1:i;
      return render(picked<0?'':name(i>80?i-81:s.b[i]));
    }
    if (picked<0) return;
    const list=legal.filter(m=>C.from(m)===picked && C.to(m)===i);
    if (!list.length) return render(T.invalid);
    if (list.length===1) return play(list[0]);
    promotion.innerHTML='<h2>'+pos(i)+'</h2>'+list.map(m=>'<button data-m="'+m+'">'+art(C.after(s,m).b[i])+(m>=10000?T.promote:T.keepPiece)+'</button>').join('');
    promotion.showModal();
  };
  promotion.onclick=e=>{
    const b=e.target.closest('button');
    promotion.close();
    if (b && mine()) play(+b.dataset.m);
  };
  $('hint').onclick=()=>{
    if (!mine()) return;
    hint=daily?C.mates(s)[0]:C.choose(s,2);
    picked=hint===-1?-1:C.from(hint); render();
    Soli.speak(hint===-1?T.declare:notation(C.after(s,hint),hint));
  };
  $('sg-undo').onclick=()=>{
    if (moving) return;
    stop(); s=replay(s.log.slice(0,mine()?-2:-1)); update();
  };
  $('sg-count').onclick=()=>{
    if (moving) return;
    const result=C.computerCount(s);
    if (!result) return;
    Soli.confirmNew({sure:T.count+' '+result.totals.join(' / ')+'?',keep:T.keep,neu:T.count},()=>{ s.result=result; update(); });
  };
  $('sg-declare').onclick=()=>play(-1);
  function fresh() {
    Soli.round?.();
    if (moving) return;
    stop(); close();
    if (fallback) {
      fallback=false;
      level=read(key+'-level',2);
      $('opt').value=level;
    }
    if (daily) today=Soli.dealDate();
    me=daily?1:options.first; s=daily?problem():C.start(); update();
    if (daily) challenge(today);
  }
  $('new').onclick=()=>{
    if (moving) return;
    if (daily || !s.log.length || s.result) fresh(); else Soli.confirmNew(T,fresh);
  };
  function resume() {
    if (daily) return fresh();
    challenge('');
    const saved=read(key,null);
    if (!Array.isArray(saved?.log) || ![1,-1].includes(saved.me)) return fresh();
    me=saved.me; s=replay(saved.log); if (saved.count) s.result=C.impasse(s); update();
    Soli.round?.(saved.log.length);
  }
  function setDaily(on) {
    if (moving) return;
    stop(); close(); daily=on;
    history.replaceState(history.state,'',location.pathname+(daily?'?daily':''));
    resume();
  }
  $('sg-daily').onclick=()=>setDaily(!daily || today!==Soli.dealDate());
  $('endgo').onclick=()=>daily?setDaily(false):fresh();
  $('opt').value=level;
  $('opt').onchange=()=>{
    stop(); fallback=false; level=+$('opt').value; save(key+'-level',level);
    if (!moving) update();
  };
  const panel=$('rulesBox');
  $('rules').onclick=()=>{
    panel.innerHTML='<h2>'+T.rules+'</h2>'+cfg.options.map(o=>
      '<label class="opt"><span>'+o.label+'<small>'+o.note+'</small></span><select data-o="'+o.id+'">'+o.values.map((v,i)=>
        '<option value="'+v+'"'+(v===options[o.id]?' selected':'')+'>'+o.names[i]+'</option>').join('')+'</select></label>'
    ).join('')+'<button class="done">'+T.done+'</button>';
    panel.showModal();
  };
  panel.onchange=({target:b})=>{
    if (!b.dataset.o) return;
    options[b.dataset.o]=+b.value; save(key+'-options',options);
    if (!moving) render();
  };
  panel.onclick=e=>{ if (e.target===panel || e.target.closest('.done')) panel.close(); };
  const sty=$('sty'), paint=()=>document.documentElement.dataset.table=look.table;
  sty.innerHTML='<div>'+['green','blue','wine','night'].map((v,i)=>'<button class="sw sw-table" data-v="'+v+'" aria-label="'+T.colors[i]+'"></button>').join('')+'</div>';
  sty.onclick=e=>{
    if (e.target===sty) sty.close();
    if (e.target.dataset.v) { look.table=e.target.dataset.v; save('solicards-look',look); paint(); }
  };
  $('style').onclick=()=>sty.showModal();
  paint();
  Friends.mount(C,{},(a,r)=>{
    stop(); daily=false; challenge(''); fallback=false; close(); promotion.close();
    if (r.end!=null && !a.result) a.result=r.reason==='count'?C.impasse(a):{why:r.reason||'draw',winner:[1,-1][r.end]||0};
    const m=s && board.dataset.friend && a.log.length===s.log.length+1?a.log.at(-1):null;
    show(a,m);
  },notation,T.sides);
  Friends.solo(resume);
})();
