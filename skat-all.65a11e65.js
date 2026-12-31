 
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
 
function threeTricks({color,order,eyes,next,ended,invalid}) {
  function legal(s,p=s.turn) {
    const h=s.hand[p], f=color[s.t];
    if (!s.trick.length) return h.slice();
    const a=h.filter(c => f[c]===f[s.trick[0][1]]);
    return a.length ? a : h.slice();
  }
  const beats = (t,c,b) => color[t][c]===color[t][b] ? order[t][c]<order[t][b] : color[t][c]===-1;
  function play(s,c) {
    const p=s.turn, h=s.hand[p], f=color[s.t];
    if (!legal(s).includes(c)) throw Error(invalid);
    if (s.trick.length && f[c]!==f[s.trick[0][1]]) s.voids[p]|=1<<(1+f[s.trick[0][1]]);
    h.splice(h.indexOf(c),1); s.trick.push([p,c]); s.turn=next(p,s);
    if (s.trick.length<3) return -1;
    const w=s.trick.reduce((a,b) => beats(s.t,b[1],a[1]) ? b : a)[0];
    for (const [,x] of s.trick) s.points[w]+=eyes[x];
    s.taken[w]++; s.history.push(s.trick); s.trick=[]; s.turn=w;
    if (ended(s,w)) s.phase='done';
    return w;
  }

  return {legal,beats,play};
}
if (typeof module!=='undefined') module.exports=threeTricks;
 
 
 
 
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
 
 

var Skat = (() => {
  const deck = Array.from({length:32},(_,i) => i), seats = [0,1,2], next = p => (p+1)%3;
  const suit = c => c<4 ? c : Math.floor((c-4)/7), rank = c => c<4 ? 3 : [0,4,1,2,5,6,7][(c-4)%7];
  const eyes = deck.map(c => c<4 ? 2 : [11,10,4,3,0,0,0][(c-4)%7]), sum = a => a.reduce((n,c) => n+eyes[c],0);
  const games = [0,1,2,3,4,5], base = [12,11,10,9,24], fixed = [23,35,46,59];
  const color = games.map(t => deck.map(c => t!==5 && (c<4 || suit(c)===t) ? -1 : suit(c)));
  const order = games.map(t => deck.map(c => t===5 ? suit(c)*8+rank(c) : color[t][c]<0 ? c : 32+c));
  const trumps = base.map((_,t) => deck.filter(c => color[t][c]<0));
  const bids = [...new Set(fixed.concat(...base.map((b,t) => deck.slice(2,trumps[t].length+8).map(n => n*b))))].sort((a,b) => a-b);
  const defaults = {deals:12,seeger:false,ramsch:false};
  let rand = Math.random;
  function shuffle(d) {
    for (let i=d.length-1;i>0;i--) { const j=Math.floor(rand()*(i+1)), c=d[i]; d[i]=d[j]; d[j]=c; }
    return d;
  }
  function start(o={}, dealer=Math.floor(rand()*3), cards=shuffle(deck.slice())) {
    const hand=[[],[],[]], fore=next(dealer), middle=next(fore);
    let i=0, skat;
    for (const n of [3,4,3]) {
      for (const p of [fore,middle,dealer]) hand[p].push(...cards.slice(i,i+=n));
      if (!skat) skat=cards.slice(i,i+=2);
    }
    return {o:{...defaults,...o}, dealer,fore,hand,skat,phase:'bid',turn:middle,hear:fore,ask:middle,
      bid:0,held:[0,0,0],calls:['','',''],solo:-1,blind:false,t:4,ann:0,trick:[],history:[],voids:[0,0,0],points:[0,0,0],taken:[0,0,0]};
  }
  const offer = s => s.turn===s.hear && s.bid ? s.bid : bids[bids.indexOf(s.bid)+1];
  function bid(s,yes) {
    const p=s.turn, answer=p===s.hear && s.bid>0, n=offer(s);
    if (yes && !n) throw Error('Reizwert');
    s.calls[p]=yes ? answer ? 'Ja '+n : String(n) : 'Passe';
    if (yes) {
      s.bid=s.held[p]=n;
      if (s.ask!==s.hear) { s.turn=answer ? s.ask : s.hear; return; }
    } else {
      const first=s.ask!==s.dealer && s.ask!==s.hear;
      if (answer) s.hear=s.ask;
      if (first) { s.turn=s.ask=s.dealer; return; }
      if (!s.bid && s.ask===s.dealer) { s.turn=s.ask=s.fore; return; }
    }
    if (!s.bid) { s.phase=s.o.ramsch ? 'play' : 'done'; s.turn=s.fore; return; }
    s.phase='take'; s.turn=s.solo=s.hear;
  }
  function take(s,blind) {
    s.blind=blind;
    if (!blind) { s.hand[s.solo].push(...s.skat); s.skat=[]; }
    s.phase=blind ? 'declare' : 'press';
  }
  function press(s,pair) {
    const h=s.hand[s.solo];
    if (pair.length!==2 || pair[0]===pair[1] || !pair.every(c => h.includes(c))) throw Error('Skat');
    s.skat=pair.slice(); s.hand[s.solo]=h.filter(c => !pair.includes(c)); s.phase='declare';
  }
  const allowed = (s,t,a) => t===5 ? (a===0 || a===3) && fixed[+s.blind+2*(a===3)]>=s.bid :
    base[t] && (!a || s.blind && a>=1 && a<=3);
  function declare(s,t,ann=0) {
    if (!allowed(s,t,ann)) throw Error('Ansage');
    Object.assign(s,{t,ann,phase:'play',turn:s.fore});
  }
  const {legal,beats,play}=threeTricks({color,order,eyes,next,invalid:'Bedienen',
    ended:(s,w)=>s.history.length===10 || s.t===5 && w===s.solo});
  function spitzen(h,t) {
    const top=h.includes(0), i=trumps[t].findIndex(c => h.includes(c)!==top);
    return (top ? 1 : -1)*(i<0 ? trumps[t].length : i);
  }
  function value(t,m,blind,a,pts=61,k=5) {
    if (t===5) return {value:fixed[+blind+2*(a===3)],steps:[]};
    const steps=['Spiel'];
    if (blind) steps.push('Hand');
    if (a || pts>=90 || pts<=30) steps.push('Schneider');
    if (a) steps.push('angesagt');
    if (a>=2 || k===10 || !k) steps.push('Schwarz');
    if (a>=2) steps.push('angesagt');
    if (a===3) steps.push('Ouvert');
    return {m,steps,value:(Math.abs(m)+steps.length)*base[t]};
  }
  function settle(s,m,pts,k) {
    const {t,ann,solo}=s, r=value(t,m,s.blind,ann,pts,k), over=r.value<s.bid;
    const win=!over && (t===5 ? !k : ann>=2 ? k===10 : pts>=(ann ? 90 : 61));
    const cost=over ? Math.ceil(s.bid/base[t])*base[t] : r.value, raw=win ? cost : -2*cost;
    const delta=seats.map(p => p===solo ? raw+(s.o.seeger ? win ? 50 : -50 : 0) : s.o.seeger && !win ? 40 : 0);
    return {...r,pts,k,over,win,cost,raw,delta};
  }
  function ramsch(points,taken) {
    const high=Math.max(...points), through=taken.indexOf(10);
    return points.map((n,p) => through>=0 ? p===through ? 120 : 0 : n!==high || high===40 ? 0 : -high*(taken.includes(0) ? 2 : 1));
  }
  function score(s) {
    if (s.solo<0) {
      if (!s.o.ramsch) return {delta:[0,0,0]};
      const points=s.points.slice(); points[s.turn]+=sum(s.skat);
      return {points,delta:ramsch(points,s.taken)};
    }
    const p=s.solo,h=s.skat.concat(s.history.flat().filter(x => x[0]===p).map(x => x[1]));
    return settle(s,s.t===5 ? 0 : spitzen(h,s.t),s.points[p]+sum(s.skat),s.taken[p]);
  }

   
   
  function view(s,p) {
    const {fore,t,ann,blind,solo,held,bid,voids,points,taken,trick,history}=s;
    return {p,h:s.hand[p],open:ann===3 && solo!==p ? s.hand[solo] : null,
      bury:p===solo && !blind && (s.phase==='play' || s.phase==='declare') ? s.skat : null,
      fore,t,ann,blind,solo,held,bid,voids,points,taken,trick,history};
  }
  const unseen = h => deck.filter(c => !h.includes(c));
  function best(a,fn) {
    let v=-Infinity, pick;
    for (const x of a) { const n=fn(x); if (n>v) { v=n; pick=x; } }
    return pick;
  }
   
  function strength(h,t) {
    if (t===5) {
      let holes=0;
      for (let s=0;s<4;s++) {
        const a=h.filter(c => suit(c)===s).map(rank).sort((x,y) => y-x);
        for (let i=0;i<a.length;i++) holes+=Math.max(0,7-i*2-a[i]);
      }
      return 10-holes*1.6;
    }
    let n=0,j=0;
    for (const c of h) {
      if (c<4) { j++; n+=1.55-c*.19; }
      else if (color[t][c]<0) n+=1+eyes[c]*.04;
      else if (eyes[c]===11) n+=1.55;
      else if (eyes[c]===10) n+=h.includes(c-1) ? 1.4 : h.some(x => x!==c && color[t][x]===suit(c)) ? .55 : .12;
    }
    return n+(t===4 ? j*.38-1 : 0);
  }
  function bury(h,t) {
    const f=color[t], a=h.slice(), pair=[];
    for (let i=0;i<2;i++) {
      const c=best(a,x => {
        if (t===5) return strength(a.filter(y => x!==y),5);
        if (f[x]<0) return -40+order[t][x]/32;
        const lone=!a.some(y => x!==y && f[x]===f[y]);
        return (eyes[x]===11 ? -15 : eyes[x]===10 && a.includes(x-1) ? -6 : eyes[x])+(lone ? 6 : 0);
      });
      pair.push(c); a.splice(a.indexOf(c),1);
    }
    return pair;
  }
   
   
   
  function policy(h,t,p,d,n,b,w,pot,lead,slip=0) {
    const f=color[t], partner=w!==d && p!==d && d>=0;
    let score=-Infinity,pick=-1,follow=false;
    for (const c of h) {
      const same=n && f[c]===f[lead];
      if (same && !follow) { follow=true; score=-Infinity; }
      if (!same && follow) continue;
      const tr=f[c]<0, val=eyes[c], high=t===5 ? 7-rank(c) : tr ? 12-trumps[t].indexOf(c) : 7-(c-4)%7;
      let v;
      if (t===5 || d<0) {
        const wantLow=d<0 || p===d, win=n && beats(t,c,b);
        v=!n ? -high : wantLow ? win ? -20-high : 20+high+val : w===d && !win ? 30+high : -high;
      } else if (!n) {
        let len=0;
        for (const x of h) if (f[x]===f[c]) len++;
        v=tr ? p===d ? 14+high : -high :
          (val===11 ? 14 : val===10 ? -5 : 6-val)+(p===d ? 0 : next(p)===d ? len : -len);
      } else if (partner && (n===2 || f[b]<0 || eyes[b]===11)) v=val*2-high*.2;
      else if (beats(t,c,b)) v=(tr && !same && pot<4 ? 1 : 20)+(n===2 ? val-high*.35 : high);
      else v=-val-high*.25;
      if (slip) v+=rand()*slip;
      if (v>score) { score=v; pick=c; }
    }
    return pick;
  }
  function current(t,trick) {
    let b=-1,w=-1,pot=0;
    for (const [q,c] of trick) { pot+=eyes[c]; if (b<0 || beats(t,c,b)) { b=c; w=q; } }
    return {b,w,pot};
  }
   
  function rollout(hands,t,d,p,pts,k,trick=[],first=-1) {
    const a=hands.map(h => h.slice());
    let {b,w,pot}=current(t,trick), n=trick.length, lead=n ? trick[0][1] : -1;
    while (a[p].length) {
      const h=a[p], c=first>=0 ? first : policy(h,t,p,d,n,b,w,pot,lead);
      first=-1; h.splice(h.indexOf(c),1); pot+=eyes[c];
      if (!n) lead=c;
      if (!n || beats(t,c,b)) { w=p; b=c; }
      if (++n===3) {
        if (d<0) { pts[w]+=pot; k[w]++; }
        else if (w===d) { pts+=pot; k++; if (t===5) break; }
        p=w; pot=n=0;
      } else p=next(p);
    }
    return {pts,k,last:w};
  }

  function limit(v,level) {
    const {h,p,fore}=v, t=best(games,x => strength(h,x)), m=t===5 ? 0 : spitzen(h,t);
     
    if (level<3) return strength(h,t)<(level===1 ? 6.2+rand()*2 : 7.6) ? 0 : value(t,m,false,0).value;
     
     
    const pool=unseen(h), a=[[],[],[]], trials=level===4?120:40, wins=new Map();
    for (let i=0;i<trials;i++) {
      shuffle(pool);
      const full=h.concat(pool[0],pool[1]), pair=bury(full,t);
      a[p]=full.filter(c => !pair.includes(c)); a[next(p)]=pool.slice(2,12); a[next(next(p))]=pool.slice(12);
      const {pts,k}=rollout(a,t,p,fore,sum(pair),0);
      if (t===5 ? k : pts<61) continue;
      const n=value(t,t===5 ? 0 : spitzen(full,t),false,0,pts,k).value;
      wins.set(n,(wins.get(n)||0)+1);
    }
    let total=0;
    for (const n of [...wins.keys()].sort((a,b) => b-a)) {
      total+=wins.get(n);
      if (total>=trials*.68) return n;
    }
    return 0;
  }
  function plans(v,level) {
    const {h,p,bid,fore,blind}=v, full=v.bury ? h.concat(v.bury) : h;
    const pool=unseen(full), a=[[],[],[]], choices=[];
    for (const t of games) {
      if (t===5 && bid>(blind ? 59 : 46)) continue;
      const pair=h.length===12 ? bury(h,t) : v.bury || [], keep=h.filter(c => !pair.includes(c));
      const m=t===5 ? 0 : spitzen(full,t), ann=t===5 && bid>(blind ? 35 : 23) ? 3 : 0;
      const n=value(t,m,blind,ann).value;
      let score=strength(keep,t)+(n<bid ? -4 : 0);
      if (level>=3) {
        a[p]=keep; score=0;
        for (let i=0;i<(level===4?72:24);i++) {
          shuffle(pool); a[next(p)]=pool.slice(0,10); a[next(next(p))]=pool.slice(10,20);
          const skat=blind ? pool.slice(20) : pair;
          const {pts,k}=rollout(a,t,p,fore,sum(skat),0);
          const val=value(t,blind && t!==5 ? spitzen(h.concat(skat),t) : m,blind,ann,pts,k).value;
          score+=val>=bid && (t===5 ? !k : pts>=61) ? val : -2*Math.max(val,bid);
        }
      }
      choices.push({t,ann,pair,score});
    }
    return best(choices,x => x.score);
  }

   
   
  function sampler(v) {
    const {p,t,solo,open,voids,held,history,trick,h,bury}=v, f=color[t];
    const seen=history.flat().concat(trick), a=next(p), b=next(a);
    const size=q => 10-history.length-Number(trick.some(x => x[0]===q));
    const groups=[[],[],[],[]], known=h.concat(open||[],bury||[],seen.map(x => x[1]));
    const can=(q,c) => !(open && q===solo || voids[q] & (1<<(1+f[c])));
    for (const c of unseen(known)) groups[+can(a,c)+2*can(b,c)].push(c);
    return () => {
      const hands=[[],[],[]], skat=groups[0].slice(), free=shuffle(groups[3].slice());
      hands[p]=h;
      for (const q of [a,b]) {
        if (open && q===solo) { hands[q]=open; continue; }
        const forced=shuffle(groups[q===a ? 1 : 2].slice());
        while (forced.length>size(q)) skat.push(forced.pop());
        hands[q]=forced;
      }
       
       
      while (!bury && skat.length<2) {
        const sets=[free,hands[a],hands[b]].filter(x => x!==open && x.length);
        let i=Math.floor(rand()*sets.reduce((n,x) => n+x.length,0));
        for (const x of sets) { if (i<x.length) { skat.push(x.pop()); break; } i-=x.length; }
      }
      let weight=1;
      for (const q of [a,b]) {
        const cards=hands[q];
        while (cards.length<size(q)) cards.push(free.pop());
        if (cards===open) continue;
        for (const c of cards) {
          if (q===solo && t!==5 && f[c]<0) weight*=1.65;
          if (held[q] && (c<4 || eyes[c]===11)) weight*=1+Math.min(held[q],60)/200;
        }
      }
      return {hands,skat:bury||skat,weight};
    };
  }
  function choose(v,level) {
    const {p,t,h,solo:d,trick,history,points,taken,bid,ann,blind}=v, f=color[t];
    const lead=trick[0]?.[1], same=h.filter(c => f[c]===f[lead]), moves=same.length ? same : h;
    if (moves.length===1) return moves[0];
    const {b,w,pot}=current(t,trick);
    if (level===1) return policy(h,t,p,d,trick.length,b,w,pot,lead,t===5 || d<0 ? 4 : 15);
    const quick=policy(h,t,p,d,trick.length,b,w,pot,lead);
    if (level===2) return quick;
    const sample=sampler(v), scores=Array(32).fill(0);
    const past=history.flat().concat(trick).filter(x => x[0]===d).map(x => x[1]);
    for (let i=0;i<(level===4?72:24);i++) {
      const {hands,skat,weight}=sample();
      if (d<0) {
        for (const c of moves) {
          const r=rollout(hands,t,d,p,points.slice(),taken.slice(),trick,c);
          r.pts[r.last]+=sum(skat);
          scores[c]+=ramsch(r.pts,r.k)[p];
        }
        continue;
      }
      const pts=points[d]+sum(skat);
      const m=t===5 ? 0 : spitzen(hands[d].concat(past,skat),t);
      for (const c of moves) {
        const r=rollout(hands,t,d,p,pts,taken[d],trick,c);
        const n=value(t,m,blind,ann,r.pts,r.k).value;
        const win=n>=bid && (t===5 ? !r.k : ann>=2 ? r.k===10 : r.pts>=(ann ? 90 : 61));
        scores[c]+=weight*((win ? 90 : -90)+(t===5 ? 0 : r.pts+(win ? n : -n)*.4));
      }
    }
    return best([quick,...moves],c => scores[c]*(d<0 || p===d ? 1 : -1));
  }
  function decide(s,level,cache={}) {
    const v=view(s,s.turn);
    switch (s.phase) {
      case 'bid': return !!offer(s) && offer(s)<=(cache.limit?? (cache.limit =limit(v,level)));
      case 'take': return level>=3 && strength(v.h,4)>=11 && value(4,spitzen(v.h,4),true,0).value>=v.bid;
      case 'press': return (cache.plan=plans(v,level)).pair;
      case 'declare': return cache.plan || plans(v,level);
      case 'play': return choose(v,level);
    }
  }
  function move(s,x) {
    switch (s.phase) {
      case 'bid': return bid(s,x);
      case 'take': return take(s,x);
      case 'press': return press(s,x);
      case 'declare': return declare(s,x.t,x.ann);
      case 'play': return play(s,x);
    }
  }
   
  const player = Levels.wrap('skat',decide,() => rand(),1);
  return {deck,seats,next,suit,rank,color,order,trumps,eyes,sum,games,bids,base,defaults,start,offer,bid,take,press,allowed,declare,
    legal,beats,play,spitzen,value,settle,ramsch,score,view,sampler,limit,decide:player,move,random:f => rand=f};
})();
if (typeof module!=='undefined') module.exports=Skat;
 
 
 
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
  const $=id => document.getElementById(id), cfg=JSON.parse($('cfg').textContent), T=cfg.t, R=Skat, view=deckView(cfg);
  const board=$('board'), KEY='solicards-skat', RKEY=KEY+'-rules', OPTS=cfg.options;
  const read=(k,d) => { try { return JSON.parse(Soli.store.getItem(k))??d; } catch { return d; } };
  const write=(k,v) => { try { Soli.store.setItem(k,JSON.stringify(v)); } catch {   } };
  const rules={...R.defaults,...read(RKEY,{})};
  const players=CardReview.seats(cfg,3,render);
  T.names=players.names;
  const name=p => T.names[p], signed=n => n>0 ? '+'+n : String(n), esc=s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;');
  const saved=read(KEY,{});
  let S=saved.S||R.start(rules), sheet=saved.sheet||[], level=read(KEY+'-opt',2), cache=[{},{},{}];
  Soli.round?.(S.calls[0] || S.history.length || S.trick.some(t=>t[0]===0));
  let picks=[], game=-1, collect=false, timer, message='';
  const arrived=Soli.arrivals();
  const save=() => write(KEY,{S,sheet});
  const totals=() => R.seats.map(p => sheet.reduce((v,r) => v+r.delta[p],0));
  const add=(tag,cls) => { const e=document.createElement(tag); e.className=cls; board.append(e); return e; };
  const tags=R.seats.map(() => add('span','tag')), box=add('div','pick'), call=add('div','sk-call');
  call.setAttribute('role','status'); box.setAttribute('aria-live','polite');
  const rows=[2,0,1,3], su=c => rows[R.suit(c)], rk=c => [0,12,11,10,9,8,7,6][R.rank(c)];
  const label=c => view.label(rk(c),su(c));
  const gameName=t => t<4 ? view.suit(rows[t]) : T.games[t];
   
  function displayTitle(title) {
    const [first,...rest]=title.split(' '), t=T.games.indexOf(first);
    return t<0 ? title : [gameName(t),...rest].join(' ');
  }
  const cards=R.deck.map(c => {
    const e=add('div','card'+(su(c)%2 ? ' red' : '')+(rk(c)>9 ? ' pic' : ''));
    e.dataset.c=c;
    e.innerHTML='<i class="face" style="--s:'+su(c)+';--r:'+rk(c)+'"><b></b><u></u><em></em></i><i class="back"></i>';
    e.onclick=() => tap(c);
    e.onkeydown=ev => { if (ev.key==='Enter'||ev.key===' ') { ev.preventDefault(); tap(c); } };
    return e;
  });
  const face=c=>CardReview.mini(rk(c),su(c),label(c),letter(c),view.symbols[su(c)]);
  const letter=c => {
    const col=rk(c);
    return view.pack.indices?.[col] ?? (col>=10 ? view.pack.letters[col-10] : col ? col+1 : 'A');
  };
  function dress() {
    view.dress();
    cards.forEach((e,c) => view.face(e,letter(c),view.symbols[su(c)]));
  }
  const position=p => T.positions[(p+3-S.fore)%3];
  function contract(t=S.t,a=S.ann) {
    if (t===5) return 'Null'+(a ? ' Ouvert' : '')+(S.blind ? ' Hand' : '');
    if (a===3) return T.games[t]+' Ouvert';
    return T.games[t]+(S.blind ? ' Hand' : '')+(a ? ' '+T.ann[a] : '');
  }
  function estimate(t,a) {
     
     
    const known=S.solo===0 && t!==5;
    const h=known && S.hand[0].concat(S.blind ? [] : S.skat,S.history.flat().concat(S.trick).filter(x => !x[0]).map(x => x[1]));
    const m=known ? R.spitzen(h,t) : 1;
    return R.value(t,m,S.blind,a).value;
  }
  const action=(id,text,off=false) => '<button data-a="'+id+'"'+(off ? ' disabled' : '')+'>'+text+'</button>';
  function ask() {
    const title=s => '<p>'+s+'</p>';
    if (S.phase==='bid') {
      const n=R.offer(S), hear=S.hear===0 && S.bid;
      const line=hear ? name(S.ask)+' reizt '+n+'. Hältst du?' : !n ? 'Höchster Reizwert' : S.ask===S.hear ? 'Beide passen. Spielst du?' : 'Du reizt gegen '+name(S.hear);
      return title(line)+
        (n ? action('yes',hear ? 'Ja' : n) : '')+action('pass','Passe');
    }
    if (S.phase==='take') return title('Reizwert '+S.bid)+action('take','Skat aufnehmen')+action('hand','Hand');
    if (S.phase==='press') return title('Wähl zwei Karten zum Drücken')+(S.found ? '<span>Aufgenommen · '+S.found.map(label).join(' und ')+'</span>' : '')+action('press','Drücken',picks.length!==2);
    if (S.phase!=='declare') return '';
    const n=(t,a) => '<i>'+(S.blind && t!==5 ? '≈' : '')+estimate(t,a)+'</i>', btn=(t,a,text) => action('ann'+a,text+' '+n(t,a),!R.allowed(S,t,a));
    if (game<0) return title('Was spielst du bei '+S.bid+'?')+R.games.map(t =>
      action('game'+t,gameName(t)+' '+n(t,0),!R.allowed(S,t,0))).join('')+btn(5,3,'Null Ouvert');
    return title(gameName(game)+' Hand bei '+S.bid)+T.ann.map((x,a) => btn(game,a,x)).join('')+action('back','Zurück');
  }
   
  function keeper(w) {
    if (S.solo<0 || w===S.solo) return w;
    const first=S.history.findIndex((t,i) => ((S.history[i+1] || S.trick)[0]?.[0] ?? S.turn)!==S.solo);
    return (S.history[first+1] || S.trick)[0]?.[0] ?? S.turn;
  }
   
  let space=null;
  const own=(top,bottom,cw,heap) => space=S.hand[0].length ? null : {top,bottom,left:0,right:heap ? cw+13 : 0};
  function render() {
    const W=board.clientWidth, cx=W/2, room=Soli.height()-board.getBoundingClientRect().top-scrollY-72;
    const flat=Soli.sideways(), phone=innerWidth<=760 && innerHeight>=innerWidth, H=flat?innerHeight-42:phone?Math.max(344,room+24):Math.max(440,Math.min(room+Math.min(24,Soli.spare()),696)), narrow=!flat && W<650, split=narrow && S.hand[0].length>6;
    const cols=narrow ? 6 : S.phase==='press' ? 12 : 10;
     
    const cw=flat?Math.min(50,(H-42)/(3.3*view.pack.ratio)):Math.min(104,(W-10)/cols-4,((phone?Math.max(H,516):H)-178)/(narrow ? 5.7 : S.ann===3 ? 5.6 : 4.65),phone?(H-127)/(3*view.pack.ratio):104), ch=cw*view.pack.ratio;
    const open=S.ann===3 && S.solo>0, top=open ? ch+8 : phone ? 16 : ch*.52, low=H-ch-5-(split ? ch+5 : 0);
    const cy=(top+low)/2-(phone?18:12), play=S.phase==='play'||collect, me=!collect && !S.turn && S.phase!=='done';
    board.style.height=H+'px'; board.style.setProperty('--cw',cw+'px'); board.style.setProperty('--ch',ch+'px');
    view.layout(cw,cw<84);
    $('hint').disabled=!me;
    Computer.free(me || S.phase==='done',me);
    Computer.review(S.phase==='play' && S.history.length ? () => CardReview.last(S.history.at(-1),S.trick[0]?.[0] ?? S.turn,T.names,face) : null);
    if (!me) unhint();
    board.dataset.turn=me ? 'me' : ''; board.dataset.phase=S.phase;
    const legal=me && play ? R.legal(S) : [], put=new Map();
    function row(h,x,y,width,up,z,scale=1) {
      const step=Math.min(cw+4,(width-cw*scale)/Math.max(1,h.length-1));
      const a=up ? [...h].sort((a,b) => R.order[S.t][a]-R.order[S.t][b]) : h;
      a.forEach((c,i) => put.set(c,[x-cw/2+(i-(a.length-1)/2)*step,y-(picks.includes(c) ? narrow ? 3 : 15 : 0),up,z+i,scale]));
    }
    if (split) {
      const mine=[...S.hand[0]].sort((a,b) => R.order[S.t][a]-R.order[S.t][b]), cut=Math.ceil(mine.length/2);
      row(mine.slice(0,cut),cx,low,W-10,true,300);
      row(mine.slice(cut),cx,low+ch+5,W-10,true,320);
    } else row(S.hand[0],cx,low,W-10,true,300);
     
    const beside=Math.max(flat ? 0 : top+31,cy-ch*.84), rest=S.phase==='done' && !open && S.hand[1].concat(S.hand[2]).length, k=rest ? Math.min(1,(beside-28)/ch) : 0;
    for (const p of [1,2]) {
      const up=open && S.solo===p, x=W*(p===1 ? .25 : .75);
      if (up) row(S.hand[p],cx,4,W-10,true,100);
      else if (rest) row(S.hand[p],x,3-ch*(1-k)/2,Math.min(W*.46,cw*k*(1+.6*(S.hand[p].length-1))),true,100,k);
       
      else if (!open) phone ? row(S.hand[p],x,top-ch,Math.min(W*.43,cw*3.5),false,100) : row(S.hand[p],x,-ch*.24,cw*.52*(1+.52*(S.hand[p].length-1)),false,100,.52);
    }
    if ((!phone || !me) && (S.phase==='bid'||S.phase==='take')) row(S.skat,flat?W*.17:cx,top+29,2*cw,false,200,.76);
    const trick=(collect || S.phase==='done') && S.history.length ? S.history.at(-1) : S.trick;
     
    const mine0=flat ? cy-ch*.18 : Math.max(top+31,Math.min(cy-ch*.18,low-70-ch));
    for (const [p,c] of trick) put.set(c,[cx-cw/2+[0,-1.06,1.06][p]*cw,p ? beside : mine0,true,400,1]);
     
    const heaps=[[],[],[]], after=S.phase==='done' && S.history.length;
    S.history.forEach((t,i) => {
      const w=(S.history[i+1] || S.trick)[0]?.[0] ?? S.turn;
      if (t!==trick) heaps[keeper(w)].push(...t.map(x => x[1]));
    });
    if (S.solo>=0 && S.phase!=='press' && S.phase!=='declare') heaps[S.solo].unshift(...S.skat);
    if (play || S.phase==='done') heaps.forEach((h,p) => {
      const across=Math.max(3,Math.min(W*.25-cw/2,cx-1.56*cw-10-cw)), right=cx+(split ? Math.ceil(S.hand[0].length/2) : S.hand[0].length)*(cw+4)/2+8;
      const x=p ? p===1 ? across : W-cw-across : W-cw-3, y=p ? top+31 : right<x ? low : low-34;
      h.slice(-5).forEach((c,i) => { const d=Math.min(h.length,12)*.3-(4-i)*.3; put.set(c,[x-d,y-d,false,10+i,1]); });
    });
    const news=arrived(S.hand[0]);
    cards.forEach((e,c) => {
      const pos=put.get(c); e.hidden=!pos;
      if (!pos) return;
      const [x,y,face,z,k]=pos, mine=z>=300 && z<400 && me && (play || S.phase==='press');
      e.style.transform='translate('+x+'px,'+y+'px) scale('+k+')'; e.style.zIndex=z;
      e.classList.toggle('closing',(collect || S.phase==='done') && trick.some(([p,id])=>p===S.turn && id===c));
      e.classList.toggle('exposed',open && z>=100 && z<200 && narrow);
      e.classList.toggle('small',k===.52); e.classList.toggle('up',face); e.classList.toggle('mine',mine); e.classList.toggle('sel',picks.includes(c));
      e.classList.toggle('drawn',z>=300 && z<400 && news.has(c));
      e.classList.toggle('no',mine && play && !legal.includes(c));
      e.setAttribute('aria-label',face ? label(c) : 'Verdeckt'); e.tabIndex=mine ? 0 : -1;
      e.setAttribute('role',mine ? 'button' : 'img');
    });
    tags.forEach((e,p) => {
      e.style.left=(p ? W*(p===1 ? .25 : .75) : flat?W*.17:cx)+'px'; e.style.top=(p ? rest ? 3+ch*k+13 : top+17 : low-23)+'px';
      e.hidden=!p && S.phase==='press';
      e.classList.toggle('on',S.turn===p && !collect);
      const eyes=S.points[p]+(after && p===(S.solo<0 ? S.turn : S.solo) ? R.sum(S.skat) : 0);  
      const note=play || after ? S.t===5 ? S.taken[p]+(S.taken[p]===1 ? ' Stich' : ' Stiche') : eyes+(eyes===1 ? ' Auge' : ' Augen') : S.phase==='bid' && S.calls[p] || position(p);
      e.textContent=name(p)+' · '+note;
    });
    CardReview.light(tags,play && S.solo>=0 && (p => (p===S.solo)!==!S.solo),S.hand,cards,trick);
    const text=me ? ask() : '';
    box.hidden=!text; box.innerHTML=text;
    box.style.top=(phone?(top+low+3)/2:flat?(top+low+30)/2:(top+low)/2+(['bid','take'].includes(S.phase) ? ch*.43 : 0))+'px';
    call.style.bottom=(H-low+(flat?8:42))+'px';
    if (play || after) {
      const n=S.t===5 ? '' : S.solo ? 'ab ' : S.blind ? 'ca. ' : '';
      call.textContent=S.solo<0 ? 'Ramsch' : name(S.solo)+' · '+displayTitle(contract())+' · '+n+estimate(S.t,S.ann)+' · gereizt '+S.bid;
       
      if (me && !S.trick.length) call.insertAdjacentHTML('afterbegin','Du kommst raus<br>');
      if (message) tags[0].textContent=message;
    } else call.textContent=S.phase==='done' || text ? '' : name(S.turn)+(S.phase==='bid' ? ' reizt' : S.phase==='done' ? '' : ' · Reizwert '+S.bid);
    if (S.phase==='done') HandEnd.place(own(low,H,cw,heaps[0].length));
    $('scoreline').innerHTML='<span>Spiel '+(sheet.length+Number(!S.listed))+' / '+S.o.deals+'</span>'+totals().map((n,p) => '<span>'+name(p)+' <b>'+n+'</b></span>').join('');
  }
  function finish() {
    const r=R.score(S), p=S.solo, nullGame=S.t===5;
    const title=p<0 ? S.o.ramsch ? 'Ramsch' : 'Eingepasst' : contract();
    const line=p<0 ? '' : name(p)+' · '+displayTitle(title)+' · '+signed(r.raw);
    if (!S.listed) {
      sheet.push({title,delta:r.delta}); S.listed=true; save();
    }
    render();
    const total=totals(), over=sheet.length===S.o.deals, high=Math.max(...total), winner=total.indexOf(high);
    const heading=total.lastIndexOf(high)!==winner ? T.draw : winner===0 ? 'Du gewinnst die Liste' : name(winner)+' gewinnt die Liste';
    const eyes=n=>n+(n===1 ? ' Auge' : ' Augen');
    const taken=r.k+(r.k===1 ? ' Stich' : ' Stiche');
    let html='';
    if (p>=0) {
      const steps=r.steps.map((x,i) => x+' '+(Math.abs(r.m)+i+1));
      const calc=nullGame ? title+' zählt '+r.value : (r.m>0 ? 'mit ' : 'ohne ')+Math.abs(r.m)+', '+steps.join(', ')+', mal '+R.base[S.t]+' = '+r.value;
      html='<p>'+line+'</p><div>'+taken+(nullGame ? '' : ' · '+eyes(r.pts))+' · gereizt '+S.bid+'</div>'+
        '<p class="calc">'+calc+'</p>'+(r.over ? '<div>Überreizt · '+r.cost+' zählt doppelt</div>' : '')+
        (S.o.seeger ? '<div>Seeger-Fabian · '+(r.win ? '+50' : '−50 · Gegenspieler je +40')+'</div>' : '');
    } else if (r.points) html='<p>'+r.points.map((x,i) => name(i)+' '+x).join(' · ')+' Augen</p>';
    if (S.history.length) html+='<div>Im Skat · '+S.skat.map(label).join(', ')+(nullGame ? '' : ' · '+eyes(R.sum(S.skat))+' · '+name(p<0 ? S.turn : p))+'</div>';
    const row=(x,a,cls='') => '<tr class="'+cls+'"><th>'+esc(x)+'</th>'+a.map(n => '<td>'+signed(n)+'</td>').join('')+'</tr>';
    const list=sheet.map((x,i) => row((i+1)+'. '+displayTitle(x.title),x.delta)).join('');
    $('endh').textContent=over ? heading : p<0 ? title : (p===0)===r.win ? 'Gewonnen' : 'Verloren';
    $('endb').innerHTML=html+'<div class="sk-list"><table><thead><tr><th>Liste</th>'+T.names.map(n => '<th>'+n+'</th>').join('')+
      '</tr></thead><tbody>'+list+'</tbody><tfoot>'+row('Gesamt',total,'sum')+'</tfoot></table></div>';
    $('endgo').textContent=over ? 'Neue Liste' : 'Nächstes Spiel';
    $('endgo').onclick=() => start(over);
    const tricks=S.history.map((trick,i)=>({trick,winner:S.history[i+1]?.[0][0] ?? S.turn}));
    $('endb').innerHTML+=CardReview.tricks(tricks,T.names,face,nullGame ? null : trick=>R.sum(trick.map(x=>x[1])));
    if (tricks.length) $('endb').innerHTML+=CardReview.rows([S.skat],['Skat'],face,nullGame ? null : c=>R.eyes[c]);
     
    let why=title, named=0;
    if (r.points) [why,named]=HandEnd.rank(T.names,r.delta);
    else if (p>=0) {
      const count=nullGame ? taken : S.ann>=2 ? r.k+' von 10 Stichen' : eyes(r.pts), solo=name(p)+' '+signed(r.raw).replace('-','−');
      why=[r.win ? '' : R.seats.filter(x=>x!==p).map(name).join(' + '),solo,count,r.over ? 'überreizt' : ''].filter(Boolean).join(' · '); named=1;
    }
    if (over) why+=' · '+heading;
    Soli.told?.(p>=0 && (p===0)===r.win);
    HandEnd.show(T,why,{won:over ? winner===0 && total.lastIndexOf(high)===0 : p>=0 && (p===0)===r.win,short:!over,room:space,named});
  }
  function start(fresh) {
    arrived([]); EndShow.reset(); Computer.reset(); Computer.forget();
    Computer.cancel(timer); collect=false; message=''; picks=[]; game=-1; cache=[{},{},{}];
    if (fresh) sheet=[];
    S=fresh ? R.start(rules) : R.start(S.o,R.next(S.dealer));
    $('end').hidden=true; advance();
     
    if (fresh && !Soli.sideways() && $('rules').getBoundingClientRect().top < 0)
      $('rules').scrollIntoView({block:'nearest',behavior:'instant'});
  }
  function advance() {
    collect=false; save(); render();
    if (S.phase==='done') return finish();
    if (S.turn) timer=Computer.next(async () => step(await Computer.reply(R,S,level,'decide',cache[S.turn])),S.phase==='play' ? 630 : 510);
  }
  function unhint() { board.querySelectorAll('.hint').forEach(e => e.classList.remove('hint')); }
  function step(x) {
    unhint();
    if (!S.turn && S.phase==='take' && !x) S.found=S.skat.slice();
    if (!S.turn) Soli.played();
    const w=R.move(S,x);
    picks=[]; game=-1; message='';
    if (w>=0) {
      save(); collect=true; render(); timer=setTimeout(advance,Computer.delay(1050));
    } else advance();
  }
  function tap(c) {
    if (collect || S.turn || !S.hand[0].includes(c)) return;
    if (S.phase==='press') {
      if (picks.includes(c)) picks=picks.filter(x => x!==c);
      else if (picks.length<2) picks.push(c);
      render();
    } else if (S.phase==='play') {
      if (R.legal(S).includes(c)) step(c);
      else { message='Bitte bedienen'; render(); }
    }
  }
   
  board.addEventListener('click',ev => { if (collect) { ev.stopPropagation(); Computer.cancel(timer); advance(); } },true);
  let hold=0;
  box.onclick=ev => {
    const id=ev.target.closest('button')?.dataset.a;
    if (!id || S.turn || collect || ev.detail && ev.timeStamp<hold) return;
    if (ev.detail) hold=ev.timeStamp+400;
    if (id==='back') { game=-1; render(); }
    else if (id.startsWith('game')) {
      const t=Number(id.slice(4));
      if (!S.blind || t===5) step({t,ann:0});
      else { game=t; render(); }
    } else if (id.startsWith('ann')) step({t:game<0 ? 5 : game,ann:Number(id.slice(3))});
    else step(id==='press' ? picks : id==='yes'||id==='hand');
  };
  $('hint').onclick=() => {
    if (collect || S.turn || S.phase==='done') return;
    const x=R.decide(S,3,S.phase==='bid' ? cache[0] : undefined);
    if (S.phase==='press') {
      picks=x.slice(); render();
      return [...picks.map(c => cards[c]),box.querySelector('[data-a=press]')].forEach(e => e?.classList.add('hint'));
    }
    const id=S.phase==='bid' ? x ? 'yes' : 'pass' : S.phase==='take' ? x ? 'hand' : 'take' :
      game>=0 ? 'ann0' : x.ann===3 ? 'ann3' : 'game'+x.t;
    const e=S.phase==='play' ? cards[x] : box.querySelector('[data-a="'+id+'"]');
    if (!e) return;
    unhint();
    e.classList.add('hint');
    if (S.phase==='bid') Soli.speak(x ? 'Bis '+cache[0].limit+' reizen' : 'Lieber passen');
  };
  $('new').textContent='Neue Liste';
  $('new').onclick=() => CardReview.confirmNew(T, sheet.length < S.o.deals && (S.bid || sheet.length || S.history.length), () => start(true));
  $('opt').value=level;
  $('opt').onchange=() => { level=Number($('opt').value); cache=[{},{},{}]; write(KEY+'-opt',level); render(); };
  const panel = $('rulesBox');
  if (panel) {
    const fill = () => { panel.innerHTML = `<h2>${esc(T.rules)}</h2>${OPTS.map((o) => (o.values ? `<label class="opt"><span>${esc(o.label)}${o.note ? `<small>${esc(o.note)}</small>` : ''}</span><select data-o="${o.id}">${o.values.map((v, i) => `<option value="${v}"${String(rules[o.id]) === String(v) ? ' selected' : ''}>${esc(o.names?.[i] ?? v)}</option>`).join('')}</select></label>` : `<label class="opt"><input type="checkbox" data-o="${o.id}"${rules[o.id] ? ' checked' : ''}> <span>${esc(o.label)}${o.note ? `<small>${esc(o.note)}</small>` : ''}</span></label>`)).join('')}<p class="note">${esc(T.rulesNote)}</p><button type="button" class="done">${esc(T.done)}</button>`; };
    $('rules').onclick = () => { fill(); panel.showModal(); };
    panel.addEventListener('click', (ev) => { if (ev.target === panel || ev.target.closest('.done')) panel.close(); });
    panel.addEventListener('change', (ev) => { const o = ev.target.dataset.o; if (!o) return; rules[o] = ev.target.type === 'checkbox' ? ev.target.checked : Number(ev.target.value); try { Soli.store.setItem(RKEY, JSON.stringify(rules)); } catch {   } });
  }
  const root = document.documentElement, look = { table: 'green', back: 'red', cards: 'classic' }; try { Object.assign(look, JSON.parse(Soli.store.getItem('solicards-look') || '{}')); } catch {   }
  const paint = () => { for (const k in look) root.dataset[k] = look[k]; }; paint();
  const sty = $('sty');
  sty.innerHTML = Object.entries({ table: ['green', 'blue', 'wine', 'night'], back: ['red', 'blue', 'green', 'black'], cards: ['classic', 'holdem', 'four', 'big', 'old'] }).map(([k, v]) => `<div data-row="${k}">${v.map((x) => `<button type="button" class="sw sw-${k}" data-k="${k}" data-v="${x}" aria-label="${T.styles[k]} · ${T.styles[x]}"></button>`).join('')}</div>`).join('');
  sty.onclick = (ev) => { const b = ev.target.closest('button'); if (!b) { if (ev.target === sty) sty.close(); return; } look[b.dataset.k] = b.dataset.v; try { Soli.store.setItem('solicards-look', JSON.stringify(look)); } catch {   } paint(); render(); };
  dress();
  view.palette(() => { dress(); render(); });
  $('style').setAttribute('aria-label',T.style);
  $('style').onclick = () => sty.showModal();

  Computer.undo(() => ({S,sheet}),was => {
    arrived([]); EndShow.reset(); $('end').hidden=true; board.closest('.desk').inert=false;
    Computer.cancel(timer); message=''; picks=[]; game=-1; cache=[{},{},{}];
    ({S,sheet}=was); advance();
  });
  $('end').classList.add('skat-end');
  addEventListener('resize',render);
  advance();
  requestAnimationFrame(() => requestAnimationFrame(() => board.classList.add('ready')));
})();
