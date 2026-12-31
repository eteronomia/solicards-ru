 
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
 
var Snakes=(()=>{
  const jumps={2:23,5:25,12:33,48:69,31:50,36:78,46:66,60:81,73:94,
    30:9,40:20,43:17,54:27,85:56,89:70,98:62};
  const cell=n=>{ const row=Math.floor((n-1)/10), x=(n-1)%10; return [row%2?9-x:x,9-row]; };
  function start({players=2,exact=false,friends=false,mx=false}={}) {
    return {players,mx,exact,friends,b:Array(players).fill(1),wait:Array(players).fill(false),p:0,sixes:0,over:false};
  }
   
  function roll(s,random=Math.random) {
    if(s.over) return;
    const p=s.p, from=s.b[p], d=1+Math.floor(random()*6), walk=[];
    s.sixes=d===6?s.sixes+1:0;
    let to=from, note='';
    if(s.mx && s.sixes===3) {
      to=1; s.wait[p]=true; note='reset';
    } else if(s.wait[p] && d!==6) note='waitSix';
    else {
      s.wait[p]=false;
      if(s.mx && s.exact && from+d>100) note='stay';
      else {
        for(let i=1;i<=d;i++) {
          const n=from+i;
          walk.push(n>100?200-n:n);
          if(n===100 && !s.exact) break;
        }
        const land=walk.at(-1);
        to=jumps[land]||land;
        if(to!==land) note=to>land?'ladder':'snake';
      }
    }
    s.b[p]=to;
    s.over=to===100;
    if(!s.over && (d!==6 || note==='reset')) {
      s.p=(p+1)%s.b.length; s.sixes=0;
    }
    return s.last={p,d,from,walk,to,note};
  }
  return {start,roll,jumps,cell};
})();
if(typeof module!=='undefined') module.exports=Snakes;
 
function snakesBoard(G,T) {
  const xy=n=>{ const [x,y]=G.cell(n); return [x*100+68,y*100+67]; };
   
   
  const spines={
    30:[-2,3,12,3,-12,-11,5,16,7,-6,-7,-2,-1],
    40:[-6,-1,-2,-12,-12,3,13,6,-6,-9,-4,-1,-3],
    43:[-4,-1,2,-8,-12,1,11,4,-9,-9,0,-1,-1],
    54:[-3,4,3,-11,-15,0,14,12,-3,-11,-3,1,0],
    85:[-2,1,4,-7,-12,-2,11,9,-2,-9,-5,-1,-2],
    89:[-5,-3,6,1,-12,-12,3,13,7,-5,-9,-6,-6],
    98:[-6,0,3,-10,-14,3,15,5,-9,-7,3,3,2]
  };
  function field() {
    let tiles='', numbers='', routes='';
    for(let n=1;n<=100;n++) {
      const [x,y]=G.cell(n), fill=(x+y)%2?'#fff4d9':x%2?'#edc78d':'#b8cdb5';
      tiles+='<rect x="'+x*100+'" y="'+y*100+'" width="100" height="100" fill="'+fill+'" stroke="#745738" stroke-width="1"/>';
      const right=[11,12,17,18,24,36,52,57,70,73,78,83].includes(n);
      const jump=G.jumps[n];
      const name=n+(jump?' · '+(jump>n?T.ladder:T.snake)+' '+jump:'');
      numbers+='<text role="img" aria-label="'+name+'" x="'+(x*100+(n===100?50:n===12?69:right?74:25))+'" y="'+(y*100+33)+'" stroke="'+fill+'">'+n+'</text>';
    }
    for(const [a,b] of Object.entries(G.jumps)) {
      let [x,y]=xy(+a), [u,v]=xy(b);
      if(x!==u) { x-=18; u-=18; }
      if(+a===98)y+=12;
      if(+a===30)u-=9;
      if(+a===43)x+=12;
      if(+a===40) { x-=7; u-=7; }
      const len=Math.hypot(u-x,v-y), angle=Math.atan2(x-u,v-y);
      const ladder=b>a, width=ladder?39:+a===40?48:58, top=ladder?-len-6:-len/9;
      const scale=+a===40?-width/60:width/60;
      const path=ladder?'M'+x+' '+y+'L'+u+' '+v:'M'+spines[a].map((dx,i)=>[
        Math.round(x+(u-x)*i/12+dx*scale*Math.cos(angle)),Math.round(y+(v-y)*i/12+dx*scale*Math.sin(angle))
      ].join(' ')).join('L');
      routes+='<g id="link'+a+'"><path id="route'+a+'" d="'+path+'" fill="none"/>'+
        '<image href="/img/wash/'+(ladder?(len<150?'short':len>380?'long':'ladder'):'s'+a)+'.webp" preserveAspectRatio="none" transform="translate('+x+' '+y+') rotate('+(angle*180/Math.PI+(ladder?180:0))+') scale('+(scale<0?-1:1)+' 1)" x="'+(-width/2)+'" y="'+top+'" width="'+width+'" height="'+(ladder?len+12:len-top)+'"/></g>';
    }
    return '<svg viewBox="0 0 1000 1000" role="group">'+tiles+routes+'<g font-size="35" font-weight="700" fill="#2c221a" text-anchor="middle" paint-order="stroke" stroke-width="5">'+numbers+'</g></svg>';
  }
  return {xy,field};
}
if(typeof module!=='undefined') module.exports=snakesBoard;
(()=>{
  const route=(a,b)=>'\u2066'+a+' → '+b+'\u2069';
  const G=Snakes, $=id=>document.getElementById(id), cfg=JSON.parse($('cfg').textContent), T=cfg.t;
  const root=document.documentElement, key='solicards-snakes-'+Soli.edition, board=$('board'), panel=$('rulesBox'), sty=$('sty');
  const read=(k,d)=>{ try { return JSON.parse(Soli.store.getItem(k))??d; } catch { return d; } };
  const write=(k,v)=>{ try { Soli.store.setItem(k,JSON.stringify(v)); } catch {} };
  const look={table:'green',...read('solicards-look',{})}, quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const defaults={mx:root.lang==='es',...Object.fromEntries(cfg.options.map(o=>[o.id,o.def]))};
  const local=new URLSearchParams(location.search).get('friend')==='local';
  const saved=read(key,null);
  let S=local ? read(key+'-two',null) : saved, timer, moving=false, keys;
  Soli.round?.(S?.last);
   
  if (local && (!S || S.over && !S.finishing)) {
    S=saved?.friends && saved.players===2 && !saved.over ? saved : G.start({...defaults,players:2,friends:true});
  }
  S?? (S =G.start(defaults));
  const save=()=>write(local?key+'-two':key,S);
  const colors=['#d12b39','#165ac5','#ffbd18','#138353'];
  const marks=['<circle r="19"/>','<path d="M0 -26 26 19H-26Z"/>','<path d="M0 -26 25 0 0 26 -25 0Z"/>','<rect x="-18" y="-18" width="36" height="36"/>'];
  const token=p=>'<svg viewBox="-50 -50 100 100" aria-hidden="true"><circle r="46" fill="'+colors[p]+'" stroke="#311b12" stroke-width="7"/><circle r="38" fill="none" stroke="#fff9" stroke-width="5"/><g fill="'+(p===2?'#49280b':'#fff9e6')+'">'+marks[p]+'</g></svg>';
  const {xy,field}=snakesBoard(G,T);
  board.innerHTML='<div class="track">'+field()+'<div id="men"></div></div><div class="players"></div><div class="turn"><button id="roll"></button><div dir="auto" aria-live="polite"></div></div>';
  const seats=EndShow.boardSeats(T,()=>T.colors,()=>{ paint(); if(S.over) finish(); });
  const find=name=>board.querySelector('.'+name), label=p=>seats.name(p,S.friends?T.colors[p]:p?T.cpu+(S.players>2?' '+p:''):T.you);
  const cpu=()=>!S.friends && S.p!==0;
  function pieces(b,point) {
    const men=$('men');
     
    while(men.childElementCount>b.length) men.lastElementChild.remove();
    b.forEach((n,p)=>{
      const group=b.flatMap((m,i)=>m===n?[i]:[]), j=group.indexOf(p), many=group.length>2;
      const [x,y]=point && p===S.last.p?point:xy(n);
      const dx=group.length===1?-18:many?(j%2)*30-33:j*43-39, dy=many?(j>>1)*27-12:0;
      let piece=men.children[p];
      if(!piece || piece.localName!=='div') {
        piece=document.createElement('div');
        piece.setAttribute('role','img');
        piece.innerHTML=token(p);
        if(men.children[p]) men.children[p].replaceWith(piece);
        else men.append(piece);
      }
      piece.classList.remove('move-paper','decisive');
      piece.setAttribute('aria-label',label(p)+' · '+n);
      piece.style.left=(x+dx)/10+'%';
      piece.style.top=(y+dy)/10+'%';
      piece.style.width=(many?2.85:group.length>1?4.3:5.7)+'%';
    });
  }
  function paint() {
    const m=S.last, p=moving?m.p:S.p, d=m?.d||5, dots=['','5','19','159','1379','13579','134679'][d];
    const b=S.b.slice(); if(moving) b[p]=m.from;
    pieces(b);
    find('players').innerHTML=b.map((n,i)=>'<span dir="auto" class="'+(p===i?'on':'')+'">'+token(i)+label(i)+' <b>'+n+'</b></span>').join('');
    if(m && !moving) {
      const latest=Computer.marks(S.b);
      if(!latest.length) latest[m.p]=m.from;
      for(const [seat,from] of latest.entries()) {
        if(from==null) continue;
        $('men').children[seat].classList.add('move-paper');
        if(from===b[seat] || b.includes(from)) continue;
        const [x,y]=xy(from);
        const start=document.createElement('i');
        start.className='departed';
        start.style.left=x/10+'%'; start.style.top=y/10+'%';
        $('men').append(start);
      }
    }
    if(S.over && !moving) $('men').children[S.p].classList.add('decisive');
    const button=$('roll'), action=S.over&&!moving?'100':moving?T.skip:cpu()?T.auto:S.wait[p]?T.waitSix:S.sixes?T.againRoll:T.roll;
    button.disabled=!moving && (cpu()||S.over);
    if(!moving && !button.disabled && keys && (document.activeElement===document.body || document.activeElement?.disabled)) button.focus({preventScroll:true});
    board.dataset.turn = !moving && !cpu() && !S.over ? 'me' : '';
    button.innerHTML='<span class="'+(moving?'spin':'')+'">'+[...dots].map(x=>'<i style="grid-area:'+Math.ceil(x/3)+'/'+((x-1)%3+1)+'"></i>').join('')+'</span>';
    button.setAttribute('aria-label',action+' '+d);
    const note=m?.note, jump=note==='snake'||note==='ladder';
    const result=!m?'':token(m.p)+(note==='waitSix'||note==='stay'
      ?T.stay
      :(note?T[note]+' ':'')+route(jump?m.walk.at(-1):m.from,m.to));
    const message=S.over && !moving?'':'<strong>'+label(p)+' · '+action+'</strong><small>'+(moving?T.rolling+' · '+d:result|| (S.exact?T.exactOn:T.normal))+'</small>';
    const status=find('turn').lastChild;
    if (status.innerHTML!==message) status.innerHTML=message;
    board.querySelector('.lit')?.classList.remove('lit');
    if(jump && !moving) $('link'+m.walk.at(-1)).classList.add('lit');
  }
  function finish() {
    $('end').querySelector('.fan').innerHTML=token(S.p);
    $('endh').textContent=!S.friends && !S.p?T.won:!S.friends && S.b.length===2?T.lost:T.winner.replace('{}',label(S.p));
    $('endb').innerHTML='<table>'+S.b.map((n,i)=>'<tr><th>'+token(i)+label(i)+'</th><td>'+n+'</td></tr>').join('')+'</table>';
    $('endgo').textContent=T.again;
    EndShow.review(T,$('endh').textContent+' · '+route(S.last.from,S.last.to),{won:!S.friends && S.p===0});
  }
  function ready() {
    clearTimeout(timer); moving=false; paint();
    if(S.finishing) { delete S.finishing; save(); }
    if(S.over) return finish();
    if(cpu() && !panel.open && !sty.open) timer=Computer.schedule(roll,S.last.note?900:500);
  }
  function roll() {
    if(moving||S.over||panel.open||sty.open) return;
    if(!cpu()) Soli.played();
    const latest=cpu()?Computer.marks(S.b):[];
    const m=G.roll(S), b=S.b.slice(), land=m.walk.at(-1), path=$('route'+land);
    latest[m.p]=m.from;
    Computer.marks(S.b,latest);
    if(local && S.over && !quiet) S.finishing=true;
    save();
    if(quiet) return ready();
    moving=true; paint();
    let i=0, step=0;
    function walk() {
      if(i<m.walk.length) {
        b[m.p]=m.walk[i++]; pieces(b);
        timer=setTimeout(walk,i===m.walk.length?190:95);
      } else if(path && step<16) {
        const {x,y}=path.getPointAtLength(path.getTotalLength()*++step/16);
        pieces(b,[x,y]); timer=setTimeout(walk,25);
      } else ready();
    }
    timer=setTimeout(walk,m.walk.length?210:400);
  }
  board.onclick=e=>{
    if(!moving && (cpu() || !e.target.closest('#roll'))) return;
    keys=!e.detail;
    if(moving) ready(); else roll();
  };
  function fresh(options=S) {
    Soli.round?.();
    EndShow.reset();
    Computer.reset(); S=G.start(options); save(); ready(); }
  const ask=next=>S.last && !S.over?Soli.confirmNew(T,next):next();
  $('new').onclick=()=>ask(()=>fresh());
  $('endgo').onclick=()=>{ $('end').hidden=true; board.closest('.desk').inert=false; fresh(); };
  $('rules').onclick=()=>{
    panel.innerHTML='<h2>'+T.rules+'</h2>'+cfg.options.map(o=>'<label class="opt"><span>'+o.label+'</span><select data-o="'+o.id+'">'+o.values.map((v,i)=>
      '<option value="'+i+'"'+(S[o.id]===v?' selected':'')+'>'+o.names[i]+'</option>').join('')+'</select></label>').join('')+'<button class="done">'+T.start+'</button>';
    seats.edit(panel); panel.showModal();
  };
  panel.onclick=e=>{
    if(e.target===panel) panel.close();
    if(e.target.closest('.done')) ask(()=>{
      const options={...defaults};
      for(const o of cfg.options) options[o.id]=o.values[panel.querySelector('[data-o="'+o.id+'"]').value];
      panel.close(); fresh(options);
    });
  };
  function resume() { if(!moving && !S.over && cpu() && !panel.open && !sty.open) ready(); }
  panel.onclose=sty.onclose=resume;
  function dress() { root.dataset.table=look.table; }
  sty.innerHTML='<div data-row="table">'+['green','blue','wine','night'].map(v=>'<button class="sw sw-table" data-v="'+v+'" aria-label="'+(T.styles?.[v]||v)+'"></button>').join('')+'</div>';
  sty.onclick=({target:b})=>{ if(b===sty) sty.close(); if(b.dataset.v) { look.table=b.dataset.v; dress(); write('solicards-look',look); } };
  $('style').onclick=()=>sty.showModal();
  board.closest('main').classList.add('snakes-page');
  dress(); ready();
   
  if (new URLSearchParams(location.search).has('friend') && !S.friends) {
    $('rules').onclick();
    panel.querySelector('[data-o=friends]').value=1;
  }
})();
