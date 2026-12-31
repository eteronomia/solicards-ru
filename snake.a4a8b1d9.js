 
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
 
 
const Snake = (() => {
  const W = 16, SIZE = W * W, GOAL = 30, PIECE = 10, BONUS = 50, LINGER = 40;
  const SPEEDS = [5, 8, 12];  
  function ahead(i, d, open) {
    const x = i % W + [1, 0, -1, 0][d], y = Math.floor(i / W) + [0, 1, 0, -1][d];
    if (open) return (y + W) % W * W + (x + W) % W;
    return x < 0 || y < 0 || x === W || y === W ? -1 : y * W + x;
  }
   
  function stream(seed, n) {
    let a = (seed ^ Math.imul(n + 1, 0x9E3779B1)) >>> 0;
    return (max) => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), a | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return Math.floor(((t ^ (t >>> 14)) >>> 0) / 4294967296 * max);
    };
  }
   
   
  function layout(seed) {
    const r = stream(seed, 9e5);
    let cards = [];
    for (let tries = 0; cards.length < 4; tries++) {
      if (tries > 200) { cards = []; tries = 0; }
      const tall = r(2) === 1, w = tall ? 2 : 3, h = 5 - w, x = 2 + r(13 - w), y = 2 + r(13 - h);
      if (y < 10 && y + h > 7 && x < 12) continue;
      if (cards.every((c) => x + w + 2 <= c.x || c.x + c.w + 2 <= x || y + h + 2 <= c.y || c.y + c.h + 2 <= y)) cards.push({ x, y, w, h });
    }
    return cards;
  }
  const under = (cards) => cards.flatMap((c) => Array.from({ length: 6 }, (_, k) => (c.y + Math.floor(k / c.w)) * W + c.x + k % c.w));
  function body(x, y, dir, back) {
    const cells = [y * W + x];
    while (cells.length < 4) cells.push(ahead(cells.at(-1), dir ^ 2));
    return { cells, dir, back, gone: -1 };
  }
   
  function suit(seed, n) {
    const r = stream(seed, 1e5 + (n >> 2)), a = [0, 1, 2, 3];
    for (let i = 3; i; i--) { const k = r(i + 1); [a[i], a[k]] = [a[k], a[i]]; }
    return a[n & 3];
  }
  const free = (g, i) => !g.block.includes(i) && g.food?.at !== i && g.joker?.at !== i && !g.snakes.some((s) => s.cells.includes(i));
  function spot(g, r) {
    for (let k = 0; k < 300; k++) { const i = r(SIZE); if (free(g, i)) return i; }
    const left = Array.from({ length: SIZE }, (_, i) => i).filter((i) => free(g, i));
    return left.length ? left[r(left.length)] : -1;
  }
  function feed(g) {
    const r = stream(g.seed, g.n);
    g.food = null;
    let at = spot(g, r);
    if (g.two) {
       
      const way = (s, i) => Math.abs(s.cells[0] % W - i % W) + Math.abs((s.cells[0] >> 4) - (i >> 4));
      const gap = (i) => Math.abs(way(g.snakes[0], i) - way(g.snakes[1], i));
      for (let k = 0; k < 6 && at >= 0; k++) { const i = spot(g, r); if (gap(i) < gap(at)) at = i; }
      if (!g.n) at = 7 * W + 7;
    }
     
    if (at < 0 && g.joker) return;
    if (at < 0) { g.over = { won: true }; return; }
    g.food = { at, suit: suit(g.seed, g.n) };
     
    if (!g.two && !g.joker && g.n % 10 === 4 + stream(g.seed, 2e5 + Math.floor(g.n / 10))(6)) {
      const i = spot(g, r);
      if (i >= 0) g.joker = { at: i, left: LINGER };
    }
  }
  function start({ seed, day = '', open = false, two = false, speed = 1 }) {
    const cards = day ? layout(seed) : [];
    const g = { seed, day, open, two, speed, cards, block: under(cards), n: 0, points: 0, ticks: 0, food: null, joker: null, over: null };
    g.snakes = two ? [body(3, 11, 3, [0, 2]), body(12, 4, 1, [1, 3])] : [body(4, 8, 0, [0, 1])];
    feed(g);
    return g;
  }
  const heading = (s, d) => d == null || d === (s.dir ^ 2) ? s.dir : d;
   
  function trouble(g, turns = []) {
    const heads = g.snakes.map((s, k) => ahead(s.cells[0], heading(s, turns[k]), g.open));
    const bodies = g.snakes.map((s, k) => heads[k] === g.food?.at ? s.cells : s.cells.slice(0, -1));
    const why = heads.map((h, k) => h < 0 ? 'wall' : g.block.includes(h) ? 'card' : bodies[k].includes(h) ? 'tail' :
      bodies.some((b, j) => j !== k && b.includes(h)) || heads.some((o, j) => j !== k && o === h) ? 'snake' : '');
    return { heads, why };
  }
   
  function step(g, turns = []) {
    const { heads, why } = trouble(g, turns), news = { ate: -1, joker: -1 };
    g.snakes.forEach((s, k) => { s.dir = heading(s, turns[k]); });
    if (why.some(Boolean)) { g.over = { why }; return news; }
    g.ticks++;
    g.snakes.forEach((s, k) => {
      s.cells.unshift(heads[k]);
      if (heads[k] === g.food?.at) { news.ate = k; s.back.push(g.food.suit); s.gone = -1; }
      else s.gone = s.cells.pop();
      if (g.joker && heads[k] === g.joker.at) news.joker = k;
    });
    if (news.joker >= 0) { g.points += BONUS; g.joker = null; }
    else if (g.joker && !--g.joker.left) g.joker = null;
    if (news.ate >= 0) { g.n++; g.points += PIECE; feed(g); }
    else if (!g.food && !g.joker) feed(g);
    return news;
  }
  const seconds = (g) => Math.max(1, Math.round(g.ticks / SPEEDS[g.speed]));
   
  const marks = [
    'M10 .8C12.6 5 18.8 7.9 18.8 12.2c0 2.5-2 4-4 4-1.5 0-2.7-.7-3.5-1.8.2 2.2.9 3.7 2.3 4.8H6.4c1.4-1.1 2.1-2.6 2.3-4.8-.8 1.1-2 1.8-3.5 1.8-2 0-4-1.5-4-4C1.2 7.9 7.4 5 10 .8Z',
    'M10 18.8C4.2 13.8 1 10.6 1 6.6 1 3.8 3.1 1.8 5.6 1.8c1.9 0 3.5 1.1 4.4 2.9.9-1.8 2.5-2.9 4.4-2.9C16.9 1.8 19 3.8 19 6.6c0 4-3.2 7.2-9 12.2Z',
    'M10 .9a4.35 4.35 0 0 1 3.3 7.2 4.35 4.35 0 1 1-2.2 6.6c.3 2 1 3.5 2.5 4.5H6.4c1.5-1 2.2-2.5 2.5-4.5a4.35 4.35 0 1 1-2.2-6.6A4.35 4.35 0 0 1 10 .9Z',
    'M10 .6c2 3.7 4.3 6.8 7.2 9.4-2.9 2.6-5.2 5.7-7.2 9.4C8 15.7 5.7 12.6 2.8 10 5.7 7.4 8 4.3 10 .6Z'
  ];
  const cap = 'M4.7 15.2C4.6 13.4 3.4 13 .8 13.4.2 7.8 3.8 4.8 7.3 7.5 7.7 5 8.6 3 10 1.2c1.4 1.8 2.3 3.8 2.7 6.3 3.5-2.7 7.1.3 6.5 5.9-2.6-.4-3.8 0-3.9 1.8Z';
  return { W, SIZE, GOAL, PIECE, BONUS, LINGER, SPEEDS, ahead, layout, start, trouble, step, seconds, marks, cap };
})();
if (typeof module !== 'undefined') module.exports = Snake;

if (typeof document !== 'undefined') (() => {
  const $ = (id) => document.getElementById(id), t = JSON.parse($('cfg').textContent);
  const { W, GOAL, LINGER, SPEEDS } = Snake, key = 'solicards-snake';
  const play = $('play'), felt = play.closest('.felt'), paper = $('paper'), stage = $('stage'), pen = stage.getContext('2d'), panel = $('resultBox');
  const challenge = Soli.challenge(t, 'snake', () => ({
    started:g.ticks, pause, resume:sound(S.one,'') ? () => open('one') : null
  })), calm = matchMedia('(prefers-reduced-motion: reduce)');
  let S;
  try { S = JSON.parse(Soli.store.getItem(key)); } catch {   }
  S = { speed: 1, walls: true, pad: false, log: {}, ...S };
  const save = () => { try { Soli.store.setItem(key, JSON.stringify(S)); } catch {   } };
   
  let mode, phase, g, turns, was, clock = 0, wait = 0, last = 0, frame = 0, timer, born, cell = 20, tally = [0, 0], fx = [], gulps = [[], []];
  let opened = 0, ended = 0, unlock, warm = false;
  const pace = () => SPEEDS[g.speed], slot = () => S.speed + (S.walls ? 'w' : 'o'), log = () => S.log[slot()] || { n: 0, sum: 0, top: 0 };
  const number = (n) => n.toLocaleString(document.documentElement.lang);

   
  function sound(x, day) {
    const s = x?.snakes?.[0], ok = (i) => Number.isInteger(i) && i >= 0 && i < Snake.SIZE;
    return !!s && x.snakes.length === 1 && x.day === day && !x.over && !!SPEEDS[x.speed] &&
      s.cells.length > 3 && s.cells.every(ok) && s.back.length === s.cells.length - 2 && Array.isArray(x.block) &&
      (ok(x.food?.at) || (!x.food && ok(x.joker?.at) && x.joker.left > 0 && s.cells.length+x.block.length===Snake.SIZE-1));
  }
  function park() {
    if (g && mode !== 'two' && g.ticks && (phase === 'play' || phase === 'pause')) S[mode] = g;
    save();
  }
  function open(next, anew) {
    if (g) park();
    stop(); EndShow.reset();
    mode = next;
    const day = mode === 'day' ? Soli.dealDate() : '', old = !anew && S[mode];
    if (mode !== 'two') { S[mode] = null; S.mode = mode; }
    if (day && S.today?.day !== day) S.today = { day, top: 0 };
    const kept = mode !== 'two' && sound(old, day);
    Soli.round?.(kept);
    if (kept) {
      g = old;
      if (!day) { S.speed = g.speed; S.walls = !g.open; }
    } else g = Snake.start(day ? { seed: Number(day.replaceAll('-', '')), day } :
      { seed: Math.floor(Math.random() * 4294967296), open: !S.walls, speed: S.speed, two: mode === 'two' });
    turns = g.snakes.map(() => []); was = g.snakes.map((s) => s.dir); gulps = g.snakes.map(() => []); fx = [];
    clock = 1; born = opened = performance.now();
    challenge(day);
    $('opt').value = g.speed;
    for (const [id, on] of [['walls', !g.open], ['two', g.two], ['day', !!day]]) $(id).setAttribute('aria-pressed', on);
    play.classList.toggle('open', g.open); play.classList.toggle('pair', g.two);
    $('gauge').dir = g.two ? 'ltr' : '';
    set(kept ? 'pause' : 'ready');
    fit(); park();
  }
  function set(next) {
    phase = next;
    play.dataset.phase = next;
    const live = next === 'play' || next === 'count';
    $('go').textContent = next === 'ready' ? t.start : next === 'over' ? g.two ? t.rematch : t.again : t.keep;
    $('state').textContent = next === 'pause' ? t.paused : '';
    $('pause').disabled = next !== 'play' && next !== 'pause';
    $('pause').setAttribute('aria-pressed', next === 'pause');
    $('pause').setAttribute('aria-label', next === 'pause' ? t.keep : $('pause').title);
     
    felt.classList.toggle('live', live || (warm && next === 'ready'));
    score();
    if (!frame && next !== 'pause' && next !== 'over') { last = 0; frame = requestAnimationFrame(loop); }
  }
  function score() {
    $('points').textContent = number(g.points);
    const top = g.day ? S.today.top : log().top;
    $('best').parentNode.classList.toggle('none', !top);
    $('best').textContent = top ? number(top) : '';
    $('goal').hidden = !g.day;
    if (g.day) { $('goal').lastElementChild.textContent = number(Math.min(g.n, GOAL)) + ' / ' + number(GOAL); $('goal').classList.toggle('done', g.n >= GOAL); }
    $('blacks').textContent = number(tally[0]); $('reds').textContent = number(tally[1]);
     
    const line = phase === 'pause' ? t.paused : g.joker ? t.joker : g.done ? t.bravo : g.day ? t.goal :
      phase === 'play' && !g.two && !document.body.classList.contains('touch') ? document.querySelector('#tip .by-key').textContent : '';
    if ($('say').textContent !== line) $('say').textContent = line;
  }
  function stop() { cancelAnimationFrame(frame); frame = 0; clearTimeout(timer); }
   
  const idle = () => phase === 'ready' && !calm.matches && performance.now() - opened < 20000;
  function loop(now) {
    frame = 0;
    const dt = last ? Math.max(0, Math.min(now - last, 100)) : 0;
    last = now;
    if (phase === 'play') {
      clock += dt * pace() / 1000;
      while (phase === 'play' && clock >= 1) {
         
        if (!g.two && Snake.trouble(g, [turns[0][0]]).why[0] && (wait += dt) < 90) { clock = 1; break; }
        wait = 0; clock--; tick(now);
      }
    }
    paint(now);
    if (phase === 'play' || phase === 'count' || fx.length || idle()) frame || (frame = requestAnimationFrame(loop));
  }
  function tick(now) {
    was = g.snakes.map((s) => s.dir);
    const had = g.joker;
    const news = Snake.step(g, turns.map((q) => q.shift()));
    if (g.over) {
      clock = 1;
      fx = [];
      finish();
      return;
    }
    if (news.ate >= 0) {
      const s = g.snakes[news.ate];
      fx.push({ kind: 'pop', at: s.cells[0], suit: s.back.at(-1), from: now });
      gulps[news.ate].push(now); born = now;
      if (g.day && g.n === GOAL) {
        g.done = Math.min(Snake.seconds(g), 86399);
        challenge(g.day, g.done, g.points);
      }
      score();
    }
    if (news.joker >= 0) fx.push({ kind: 'bonus', at: g.snakes[news.joker].cells[0], from: now });
    if (had && !g.joker) score();
     
    document.dispatchEvent(new CustomEvent('snake', { detail: g }));
  }

   
  function go() {
    if (phase === 'over') {
      if (performance.now() - ended > 500) again();
      return;
    }
    if (phase === 'play' || phase === 'count') return;
    if (phase === 'ready') Soli.played();
    warm = true;
    paper.focus({ preventScroll: true });
     
    const r = play.getBoundingClientRect(), room = document.documentElement.clientHeight;
    if (r.top < 0 || r.bottom > room) scrollTo({ top: scrollY + r.top - Math.max(0, (room - r.height) / 2), behavior: calm.matches ? 'instant' : 'smooth' });
    if (g.two) count(3); else { wait = 0; set('play'); }
  }
   
  function count(n) {
    if (!n) return set('play');
    if (phase !== 'count') set('count');
    $('state').textContent = number(n);
    timer = setTimeout(count, 500, n - 1);
  }
  function pause() {
    if (phase !== 'play' && phase !== 'count') return;
    clearTimeout(timer); set(g.ticks ? 'pause' : 'ready'); paint(last); park();
  }
  function steer(k, d) {
    if (phase === 'over') return;
    if (phase === 'ready' || phase === 'pause') go();
    const q = turns[k], s = g.snakes[k];
     
    if (wait && Snake.trouble(g, turns.map(q => q[0])).why[k]) q.length = 0;
    const now = q.length ? q.at(-1) : s.dir;
    if (d !== now && d !== (now ^ 2) && q.length < 3) q.push(d);
  }

  function finish() {
    if (phase === 'over') return;
    clearTimeout(timer);
    const { won, why = [] } = g.over;  
    if (g.two) {
      const alive = why.findIndex((w) => !w);
      if (alive >= 0) tally[alive]++;
      $('outcome').textContent = alive < 0 ? t.draw : alive ? t.redWins : t.blackWins;
      $('outcome').className = alive < 0 ? '' : alive ? 'red' : 'black';
      $('total').innerHTML = side(0) + '<b>' + number(tally[0]) + ' : ' + number(tally[1]) + '</b>' + side(1);
      $('news').textContent = '';
    } else {
      const top = g.day ? S.today.top : log().top, record = g.points > top;
      if (g.day) S.today.top = Math.max(top, g.points);
      else S.log[slot()] = { n: log().n + 1, sum: log().sum + g.points, top: Math.max(top, g.points) };
      $('outcome').className = '';
      $('outcome').textContent = won ? t.won : g.done ? t.bravo : t[why[0]];  
      $('total').innerHTML = '<b>' + number(g.points) + '</b> <span>' + t.points + '</span>';
      $('news').textContent = g.day ? g.done ? '' : number(g.n) + ' / ' + number(GOAL) + ' · ' + t.goal : record && top ? t.record : '';
      const x = g.day ? null : log();
      $('log').hidden = !x;
      if (x) ['top', 'mean', 'games'].forEach((id) => { $(id).textContent = number(id === 'top' ? x.top : id === 'games' ? x.n : Math.round(x.sum / x.n)); });
    }
    if (g.two) $('log').hidden = true;
    S[mode] = null;
    set('over'); save(); paint(last);
    if (g.day && !g.done) Soli.finish('snake',g.day);
    challenge(g.day, g.done, g.points);
    $('again').textContent = g.two ? t.rematch : t.again;
    const share = $('share');
    share.hidden = g.two;
    const more = panel.querySelector('.for-two');
    if (more) more.hidden = !g.two;
    if (!share.hidden) {
      const told = [t.gameName];
      if (g.day) told.push(t.daily + ' ' + Soli.dateLabel(new Date(g.day + 'T12:00:00'),'short',{ month: '2-digit', day: '2-digit' }),
        g.done ? t.within.replace('{}', Math.floor(g.done / 60) + ':' + String(g.done % 60).padStart(2, '0')) : number(g.n) + ' / ' + number(GOAL));
      told.push(t.points + ' ' + number(g.points));
      Soli.shareButton(share, t.challenge[4], t.copied, told.join(' · '), location.origin + location.pathname.replace(/^\/embed\//, '/') + (g.day ? Soli.dailyQuery(g.day) : ''));
    }
    $('again').disabled = true;
    ended = performance.now();
    clearTimeout(unlock);
    unlock = setTimeout(() => { $('again').disabled = false; }, 301);
    const line = [$('outcome').textContent];
    if (g.two) why.forEach((cause,k) => {
      if (!cause) return;
      const color = k ? t.red : t.black, phrase = t.collision?.[cause];
      if (phrase) line.push(phrase.replace('{}', /^(it|pt-BR|pt-PT)$/.test(document.documentElement.lang) ? color.toLowerCase() : color));
      else if (t[cause]) line.push(color + ' · ' + t[cause]);
    });
    else if (g.done && why[0]) line.push(t[why[0]]);
    if (line.length>1) $('news').textContent = [...line.slice(1),$('news').textContent].filter(Boolean).join(' · ');
     
    play.classList.add('finished');
    fit();
    if (g.two) Soli.told?.(false);
    EndShow.review(t,line.join(' · '),{board:play,panel,won:g.two ? !why[0] && !!why[1] : won || !!g.done});
  }
  const side = (k) => '<i class="' + ['black', 'red'][k] + '">' + [t.black, t.red][k] + '</i>';

   
  const pips = Snake.marks.map((d) => new Path2D(d)), cap = new Path2D(Snake.cap);
  const INK = [35, 27, 22], RED = [178, 32, 43], DUST = [205, 190, 162];
  const skins = [{ skin: INK, marks: ['#fbf1dc', '#ff8d79', '#fbf1dc', '#ff8d79'] }, { skin: RED, marks: ['#fff3df', '#fff3df', '#fff3df', '#fff3df'] }];
  const tint = (a, b, q) => 'rgb(' + a.map((v, i) => Math.round(v + (b[i] - v) * q)).join() + ')';
  const ease = (q) => 1 - (1 - q) ** 3, step = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  const box = (c, x, y, w, h, r) => { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); };
  const spring = (q) => Math.max(0, 1 + 2.2 * (Math.min(1, q) - 1) ** 3 + 1.2 * (Math.min(1, q) - 1) ** 2);
  function mark(c, path, x, y, size, a = 0) {
    c.save(); c.translate(x, y); c.rotate(a); c.scale(size / 20, size / 20); c.translate(-10, -10); c.fill(path); c.restore();
  }
   
   
  function curve(s, f) {
    const p = [];
    let px, py, x = 0, y = 0;
    const hop = (v) => v > 1 ? v - W : v < -1 ? v + W : v;
    for (const i of s.gone < 0 ? s.cells : [...s.cells, s.gone]) {
      const a = i % W, b = i >> 4;
      if (p.length) { x += hop(a - px); y += hop(b - py); } else { x = a; y = b; }
      px = a; py = b; p.push([x + .5, y + .5]);
    }
    const mix = (a, b, q) => [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q], end = p.length - 1;
    const len = p.map(() => 1), way = p.map((a, i) => i ? [a[0] - p[i - 1][0], a[1] - p[i - 1][1]] : [0, 0]);
    if (s.gone >= 0) { p[end] = mix(p[end], p[end - 1], f); len[end] = 1 - f; }
    p[0] = mix(p[1], p[0], f); len[1] = f;
    const path = new Path2D(), bend = [];
    let long = 0, total = 0;
    path.moveTo(...p[0]);
    for (let i = 1; i <= end; i++) {
      total += len[i]; long += len[i];
      const r = bend[i] = i < end && way[i][0] !== way[i + 1][0] ? Math.min(.5, len[i], len[i + 1]) : 0;
      if (r > .01) { path.arcTo(...p[i], ...p[i + 1], r); long -= r * (2 - Math.PI / 2); } else path.lineTo(...p[i]);
    }
     
    function at(d) {
      let i = 1, rest = d - len[1];
      while (i < end && rest > len[i + 1] / 2) { rest -= len[i + 1]; i++; }
      const u = way[i], v = way[Math.min(i + 1, end)], r = bend[i];
      if (Math.abs(rest) >= r) { const w = rest < 0 ? u : v; return [p[i][0] + w[0] * rest, p[i][1] + w[1] * rest, Math.atan2(-w[1], -w[0]) + Math.PI / 2]; }
      const q = (rest + r) / r * Math.PI / 4, sin = Math.sin(q) * r, cos = Math.cos(q) * r;
      return [p[i][0] - u[0] * r + v[0] * (r - cos) + u[0] * sin, p[i][1] - u[1] * r + v[1] * (r - cos) + u[1] * sin,
        Math.atan2(-(u[1] * cos + v[1] * sin), -(u[0] * cos + v[0] * sin)) + Math.PI / 2];
    }
    return { p, path, long, total, at };
  }
  function serpent(c, s, k, f, now) {
    const { p, path, long, total, at } = curve(s, f), look = skins[k], dead = !!g.over?.why?.[k];
    const skin = tint(look.skin, DUST, dead ? .35 : 0), wide = .74, thin = Math.min(2.2, total * .6), tiles = new Map();
    const [dx, dy] = step[s.dir], nose = p[0];
    for (const [x, y] of [...p, [nose[0] + dx * .7, nose[1] + dy * .7]]) { const a = Math.floor(x / W), b = Math.floor(y / W); if (g.open || (!a && !b)) tiles.set(a + ' ' + b, [a, b]); }
    for (const [a, b] of tiles.values()) {
      c.save(); c.translate(-a * W, -b * W);
      c.lineJoin = c.lineCap = 'round';
      for (const shade of [1, 0]) {
        c.save();
        if (shade) c.translate(.06, .1);
        c.strokeStyle = c.fillStyle = shade ? 'rgba(74,46,20,.2)' : skin;
        c.lineWidth = wide; c.setLineDash([Math.max(.01, long - thin), 999]); c.stroke(path); c.setLineDash([]);
        c.beginPath();
        for (let u = 0; u < thin + .5; u += .05) {
          const [x, y] = at(Math.max(0, total - u)), r = wide / 2 * (.26 + .74 * Math.sqrt(Math.min(1, u / thin)));
          c.moveTo(x + r, y); c.arc(x, y, r, 0, 7);
        }
         
        for (let d = 0; d < .9; d += .05) {
          const [x, y] = at(d), r = wide / 2 + .04 * (1 + Math.cos(d / .9 * Math.PI));
          c.moveTo(x + r, y); c.arc(x, y, r, 0, 7);
        }
         
        if (!dead) for (const from of gulps[k]) {
          const d = (now - from) / 1000 * Math.max(16, total * 1.4);
          if (d < total - 1) { const [x, y] = at(d); c.moveTo(x + .47, y); c.arc(x, y, .47 - .06 * d / total, 0, 7); }
        }
        c.fill(); c.restore();
      }
       
      if (k) {
        c.strokeStyle = look.marks[0]; c.lineWidth = .075; c.lineCap = 'butt'; c.beginPath();
        for (let d = 1.5; d < total - .6; d++) {
          const [x, y, angle] = at(d), r = wide / 2 * (.26 + .74 * Math.sqrt(Math.min(1, (total - d) / thin))), u = Math.cos(angle) * r, v = Math.sin(angle) * r;
          c.moveTo(x - u, y - v); c.lineTo(x + u, y + v);
        }
        c.stroke(); c.globalAlpha = 1;
      }
      s.back.forEach((suit, j) => {
        const [x, y, angle] = at(j + 1), room = Math.min(1, (total - j - 1) / thin);
        if (x < a * W - 1 || x > a * W + W + 1 || y < b * W - 1 || y > b * W + W + 1 || room < .12) return;
        c.fillStyle = look.marks[suit]; mark(c, pips[suit], x, y, .46 * (.4 + .6 * Math.sqrt(room)), angle);
      });
      face(c, nose[0], nose[1], s, k, f, now, skin, dead);
      c.restore();
    }
    gulps[k] = gulps[k].filter((from) => (now - from) / 1000 * Math.max(16, total * 1.4) < total);
  }
  function face(c, x, y, s, k, f, now, skin, dead) {
    const turn = ((s.dir - was[k] + 5) % 4 - 1) * Math.PI / 2, angle = s.dir * Math.PI / 2 - turn * (1 - ease(Math.min(1, f / .7)));
    const at = g.food?.at ?? 0, fx = at % W + .5 - x, fy = (at >> 4) + .5 - y, far = Math.hypot(fx, fy);
    c.save(); c.translate(x, y); c.rotate(angle);
     
    const beat = now % (far < 4 ? 700 : 2400), out = dead || calm.matches ? 0 : beat < 260 ? Math.sin(beat / 260 * Math.PI) : 0;
    if (out) {
      c.strokeStyle = k ? '#5c1018' : '#b2202b'; c.lineWidth = .06; c.lineCap = 'round'; c.beginPath();
      c.moveTo(.4, 0); c.lineTo(.46 + .22 * out, 0); c.lineTo(.46 + .36 * out, -.1 * out); c.moveTo(.46 + .22 * out, 0); c.lineTo(.46 + .36 * out, .1 * out); c.stroke();
    }
     
    c.fillStyle = skin; c.beginPath(); c.moveTo(-.36, 0);
    c.bezierCurveTo(-.36, -.3, -.16, -.45, .08, -.45); c.bezierCurveTo(.34, -.45, .5, -.22, .5, 0);
    c.bezierCurveTo(.5, .22, .34, .45, .08, .45); c.bezierCurveTo(-.16, .45, -.36, .3, -.36, 0); c.fill();
    const look = Math.atan2(fy, fx) - angle, shut = phase === 'play' && now % 3700 < 130 ? .12 : 1;
    for (const e of [-1, 1]) {
      c.save(); c.translate(.1, e * .23);
      if (dead) {
        c.strokeStyle = '#4b3a2c'; c.lineWidth = .06; c.lineCap = 'round'; c.beginPath();
        c.moveTo(-.07, -.07); c.lineTo(.07, .07); c.moveTo(-.07, .07); c.lineTo(.07, -.07); c.stroke();
      } else {
        c.scale(1, shut); c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(0, 0, .13, 0, 7); c.fill();
        c.fillStyle = k ? '#2a0b0e' : '#140e0a'; c.beginPath(); c.arc(Math.cos(look) * .05, Math.sin(look) * .05, .066, 0, 7); c.fill();
      }
      c.restore();
    }
    c.restore();
  }
  const middle = (i) => [i % W + .5, (i >> 4) + .5];
  function paint(now) {
    const c = pen, f = phase === 'ready' || phase === 'over' || !g.ticks ? 1 : Math.min(1, clock);
    c.setTransform(cell, 0, 0, cell, 0, 0); c.clearRect(0, 0, W, W);
    const still = calm.matches || phase === 'pause' || phase === 'over';
    if (g.food) {
      const [x, y] = middle(g.food.at), pop = still ? 1 : spring(Math.min(1, (now - born) / 240)), size = .86 * pop * (still ? 1 : 1 + .045 * Math.sin(now / 190));
      c.fillStyle = 'rgba(74,46,20,.16)'; c.beginPath(); c.ellipse(x + .03, y + .42, .28 * pop, .07 * pop, 0, 0, 7); c.fill();
      c.fillStyle = g.food.suit % 2 ? '#b2202b' : '#231b16'; mark(c, pips[g.food.suit], x, y, size);
    }
    if (g.joker) {
      const [x, y] = middle(g.joker.at), left = Math.max(0, g.joker.left - (phase === 'play' ? f : 0)) / LINGER;
      c.fillStyle = '#f3cf7a'; c.beginPath(); c.arc(x, y, .56, 0, 7); c.fill();
      c.strokeStyle = '#7a4a16'; c.lineWidth = .1; c.lineCap = 'butt'; c.beginPath(); c.arc(x, y, .58, -Math.PI / 2, -Math.PI / 2 + left * Math.PI * 2); c.stroke();
      c.fillStyle = '#b2202b'; mark(c, cap, x, y - .01, .78 * (still ? 1 : 1 + .05 * Math.sin(now / 150)));
      c.fillStyle = '#3d2208'; box(c, x - .25, y + .2, .5, .11, .04);
      for (const [a, b] of [[-.36, .15], [0, -.35], [.36, .15]]) { c.moveTo(x + a + .07, y + b); c.arc(x + a, y + b, .07, 0, 7); }
      c.fill();
    }
    g.snakes.forEach((s, k) => serpent(c, s, k, f, now));
    if (phase === 'over') g.over.why?.forEach((cause,k) => {
      if (!cause) return;
      const [x,y] = middle(g.snakes[k].cells[0]);
      c.save(); c.beginPath(); c.arc(x,y,.49,0,Math.PI*2);
      c.lineWidth = .16; c.strokeStyle = '#fffaf0'; c.stroke();
      c.lineWidth = .09; c.strokeStyle = k ? '#b2202b' : '#231b16'; c.stroke(); c.restore();
    });
    fx = calm.matches ? [] : fx.filter((e) => {
      const q = (now - e.from) / (e.kind === 'pop' ? 330 : 900), [x, y] = middle(e.at);
      if (q >= 1 || q < 0) return q < 0;
      c.globalAlpha = 1 - q;
      if (e.kind === 'pop') {
        c.strokeStyle = e.suit % 2 ? '#b2202b' : '#231b16'; c.lineWidth = .09 * (1 - q);
        c.beginPath(); c.arc(x, y, .45 + .6 * ease(q), 0, 7); c.stroke();
      } else if (e.kind === 'bonus') {
        c.font = '700 .95px ' + getComputedStyle(paper).fontFamily; c.textAlign = 'center'; c.fillStyle = '#8a4b00'; c.lineWidth = .2; c.strokeStyle = '#fbf6ea'; c.lineJoin = 'round';
        const a = Math.max(1.2, Math.min(W - 1.2, x)), b = Math.max(1.4, y - .6 - ease(q)), text = '+' + number(Snake.BONUS);
        c.strokeText(text, a, b); c.fillText(text, a, b);
      }
      c.globalAlpha = 1;
      return true;
    });
  }
  const back = new Image();
  back.onload = () => g && sheet();
   
  function sheet() {
    const c = $('ground').getContext('2d');
    c.setTransform(cell, 0, 0, cell, 0, 0);
    c.fillStyle = '#fcf7ec'; c.fillRect(0, 0, W, W);
    c.fillStyle = '#f3ead6';
    for (let i = 0; i < Snake.SIZE; i++) if ((i + (i >> 4)) % 2) c.fillRect(i % W, i >> 4, 1, 1);
    const light = c.createRadialGradient(W * .45, W * .4, W * .2, W / 2, W / 2, W * .78);
    light.addColorStop(0, 'rgba(150,100,40,0)'); light.addColorStop(1, 'rgba(150,100,40,.15)');
    c.fillStyle = light; c.fillRect(0, 0, W, W);
    if (g.open) {
      c.strokeStyle = '#8a5a34'; c.lineWidth = .09; c.setLineDash([.3, .2]); c.strokeRect(.08, .08, W - .16, W - .16); c.setLineDash([]);
    }
    if (g.cards.length && !back.src) back.src = '/img/backs/solid-red.webp';
    for (const { x, y, w, h } of g.cards) {
      c.save(); c.translate(x + w / 2, y + h / 2); if (w > h) c.rotate(Math.PI / 2);
      c.shadowColor = 'rgba(60,34,12,.45)'; c.shadowBlur = cell * .16; c.shadowOffsetY = cell * .07;
      c.fillStyle = '#fdfcf8'; box(c, -.95, -1.45, 1.9, 2.9, .16); c.fill();
      c.shadowColor = 'transparent'; c.clip();
      if (back.complete && back.naturalWidth) c.drawImage(back, -.95, -1.45, 1.9, 2.9);
      c.restore();
    }
  }
   
  function fit() {
    const wood = 2 * parseFloat(getComputedStyle(paper.parentNode).paddingLeft);
    const dpr = Math.min(3, devicePixelRatio || 1), room = $('room').clientWidth - wood;
    if (room < 1 || !g) return;
    cell = Math.max(8, Math.floor(room * dpr / W));
    for (const c of [$('ground'), stage]) c.width = c.height = cell * W;
    play.style.setProperty('--paper', cell * W / dpr + 'px');
    sheet(); paint(last);
  }
  new ResizeObserver(fit).observe($('room'));

   
  const own = () => g.two ? 'two' : 'one';
  const focus = () => paper.focus({ preventScroll: true });
  function ask(next, start, stay) {
    pause();
    const losing = next === mode ? phase === 'pause' && !g.two && g.n >= 15 : S[next]?.n >= 15;
    if (losing) Soli.confirmNew(t, start, '', stay); else start();
  }
  $('opt').onchange = () => ask(own(), () => { S.speed = +$('opt').value; open(own(), true); focus(); }, () => { $('opt').value = g.speed; focus(); });
  $('walls').onclick = () => {
    if (g.day) { pause(); open('one'); }
    else ask(mode, () => { S.walls = !S.walls; open(own(), true); });
  };
  $('two').onclick = () => { pause(); tally = [0, 0]; open(g.two ? 'one' : 'two'); };
  $('day').onclick = () => { pause(); open(g.day === Soli.dealDate() ? 'one' : 'day'); };
  $('new').onclick = () => ask(mode, () => { if (g.two) tally = [0, 0]; open(mode, true); focus(); });
  $('go').onclick = go;
  $('pause').onclick = () => phase === 'play' ? pause() : go();
  function again() {
    open(mode, true); paper.focus({ preventScroll: true });
    if (g.two) go();  
  }
   
  $('again').onclick = again;
  panel.onkeydown = (e) => { if (e.code === 'KeyR' && !e.metaKey && !e.ctrlKey) again(); };
  panel.oncancel = () => paper.focus({ preventScroll: true });
  function pads() { $('pad').setAttribute('aria-pressed', S.pad); play.classList.toggle('keys', S.pad); }
  $('pad').onclick = () => { S.pad = !S.pad; pads(); save(); };
  for (const b of play.querySelectorAll('.pad button')) {
    const press = () => steer(g.two ? +b.parentNode.dataset.k : 0, +b.dataset.d);
    b.onpointerdown = (e) => { e.preventDefault(); press(); };
    b.onclick = (e) => { if (!e.detail) press(); };
  }

   
  const keys = { ArrowRight: 0, ArrowDown: 1, ArrowLeft: 2, ArrowUp: 3, KeyD: 4, KeyS: 5, KeyA: 6, KeyW: 7 };
  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return;
    const target = e.target.closest?.('input,select,textarea,button,a,summary'), r = paper.getBoundingClientRect();
    if (target?.matches('input,select,textarea') || r.bottom < r.height / 2 || r.top > innerHeight - r.height / 2) return;
    const way = keys[e.code];
    if (way != null) {
      e.preventDefault();
      if (e.repeat) return;
      steer(g.two ? way < 4 ? 1 : 0 : 0, way % 4);
    } else if (e.code === 'Space' || e.code === 'KeyP' || e.code === 'Enter' || e.code === 'Escape') {
      if (target && (e.code === 'Space' || e.code === 'Enter')) return;
      if (phase === 'play' || phase === 'count') { if (e.code !== 'Enter') { e.preventDefault(); pause(); } }
      else if (e.code !== 'Escape' && !e.repeat) { e.preventDefault(); go(); }
    } else if (e.code === 'KeyR' && !e.repeat && (phase === 'pause' || phase === 'over' && performance.now() - ended > 500)) ask(mode, again);
    else if (e.code === 'Tab') pause();
  });
   
   
  const fingers = new Map();
  felt.onpointerdown = (e) => {
    const board = paper.contains(e.target) || !!e.target.closest('#play:not(.keys) #note, #halves span');
    if (e.button || (!g.two && !e.isPrimary) || e.target.closest('a, button:not(#go)') || (!board && !g.two)) return;
    document.body.classList.toggle('touch', e.pointerType !== 'mouse');
    const r = felt.getBoundingClientRect();
    fingers.set(e.pointerId, { x:e.clientX, y:e.clientY, board, k:g.two && e.clientX > r.left + r.width / 2 ? 1 : 0 });
  };
  function swipe(e) {
    const a = fingers.get(e.pointerId);
    if (!a) return;
    const x = e.clientX - a.x, y = e.clientY - a.y;
    const along = Math.abs(x) > Math.abs(y);
     
     
    const threshold = a.board && !a.moved ? 10 : 14;
    if (Math.max(Math.abs(x), Math.abs(y)) < threshold || (!along && !a.board)) return;
    if (e.pointerType==='touch' && Math.abs(Math.abs(x)-Math.abs(y))<5 && Math.max(Math.abs(x),Math.abs(y))<24) {
      a.unclear = true;
      return;
    }
    steer(a.k, along ? x > 0 ? 0 : 2 : y > 0 ? 1 : 3);
    a.x = e.clientX; a.y = e.clientY; a.moved = true;
  }
  addEventListener('pointermove', swipe);
  addEventListener('pointercancel', (e) => fingers.delete(e.pointerId));
  addEventListener('pointerup', (e) => {
    const a = fingers.get(e.pointerId);
    swipe(e);
    fingers.delete(e.pointerId);
    if (!a?.board || a.moved || a.unclear || !paper.contains(e.target) || e.target.closest('button')) return;
    if (phase === 'ready' || phase === 'pause') go();
  });

   
  document.addEventListener('pointerdown', (e) => { if (!felt.contains(e.target)) pause(); }, true);
  addEventListener('blur', pause);
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  addEventListener('pagehide', () => { pause(); park(); });
  pads();
  document.body.classList.toggle('touch', matchMedia('(pointer: coarse)').matches);
  const asked = new URLSearchParams(location.search);
  open(asked.has('daily') ? 'day' : asked.has('friend') ? 'two' : S.mode === 'day' && sound(S.day, Soli.dealDate()) ? 'day' : 'one');
})();
