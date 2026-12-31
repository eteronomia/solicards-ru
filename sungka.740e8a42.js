 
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
 
 
const Sungka = (() => {
  const head=p=>8*p+7;
  const live=(s,i)=>i%8>=7-s.open[i>>3];
  function start(priority,full=false) {
    if (![0,1].includes(priority) || typeof full!=='boolean') throw Error('Invalid start');
    return {b:Array.from({length:16},(_,i)=>i%8===7?0:7),open:[7,7],hand:[0,0],pos:[-1,-1],
      round:1,priority,full,pair:true,opening:true,turn:0,next:priority};
  }
  function moves(s,p=s.turn) {
    const list=[];
    if (s.winner==null && (s.pair || s.turn===p))
      for (let i=head(p)-s.open[p];i<head(p);i++) if (s.b[i]) list.push(i);
    return list;
  }
  function valid(s,m) {
    return s.pair?Array.isArray(m) && m.length===2 && [0,1].every(p=>moves(s,p).includes(m[p])):
      moves(s).includes(m);
  }
  function row(b,p) {
    let n=0;
    for (let i=p*8;i<head(p);i++) n+=b[i];
    return n;
  }
  function refill(s) {
    for (const p of [0,1]) {
      const h=head(p), n=Math.min(7,Math.floor(s.b[h]/7));
      s.b.fill(0,h-7,h-n);
      s.b.fill(7,h-n,h);
      s.b[h]-=7*n;
      s.open[p]=n;
    }
    s.round++;
    s.next=s.priority=1-s.priority;
    s.pair=s.opening=true;
    s.turn=0;
    s.pos=[-1,-1];
  }
  function signature(s) {
    return String.fromCharCode(...s.b,...s.hand,...s.pos,s.next);
  }
  function sow(before,m,frames) {
    const b=before.b.slice(), hand=before.hand.slice(), pos=before.pos.slice();
    const s={...before,b,hand,pos,open:before.open.slice(),pair:false};
    const last=s.last={p:before.turn,i:-1,take:0};
    function show(kind,p,i) {
      if (frames) frames.push({kind,p,i,b:b.slice(),hand:hand.slice(),pos:pos.slice(),
        open:s.open.slice(),round:s.round,next:s.next,take:last.take});
    }
    function lift(p,i) {
      pos[p]=i;
      hand[p]=b[i];
      b[i]=0;
    }
    if (before.pair) {
      lift(0,m[0]); lift(1,m[1]);
      show('both',s.next,pos[s.next]);
    } else {
      lift(s.turn,m);
      show('lift',s.turn,m);
    }
     
     
    const seen=new Set();
    while (hand[0] || hand[1]) {
      if (!hand[s.next]) s.next=1-s.next;
      const key=signature(s);
      if (seen.has(key)) {
        s.repeat=true;
        s.winner=-1;
        return s;
      }
      seen.add(key);
      const p=s.next,h=head(p);
      let i=pos[p];
      do i=(i+1)%16; while (i===head(1-p) || !live(s,i));
      pos[p]=i;
      last.p=p; last.i=i; last.take=0;
      hand[p]--;
      b[i]++;
      s.next=1-p;
      show('drop',p,i);
      if (hand[p]) continue;
      if (i===h) {
        if (row(b,p) && (hand[1-p] || row(b,1-p))) {  
          s.turn=p;
          last.extra=true;
          return s;
        }
      } else if (b[i]>1) {
        lift(p,i);
        show('relay',p,i);
      } else if ((i>>3)===p) {
        last.take=1+b[14-i];
        b[h]+=last.take;
        b[i]=b[14-i]=0;
        show('capture',p,i);
      }
    }
    s.turn=s.opening?(b[7]===b[15]?1-s.priority:+(b[7]>b[15])):1-last.p;
    s.opening=false;
    const a=row(b,0),c=row(b,1);
    if (!a || !c) {
      last.sweep=[a,c];
      show('clear',last.p,last.i);
      b.fill(0,0,7); b.fill(0,8,15);
      b[7]+=a; b[15]+=c;
      show('sweep',last.p,last.i);
      if (s.full && Math.min(b[7],b[15])>=7) refill(s);
      else s.winner=b[7]===b[15]?-1:+(b[15]>b[7]);
    }
    return s;
  }
  function after(s,m,frames) {
    if (!valid(s,m)) throw Error('Invalid pit');
    return sow(s,m,frames);
  }
  function value(s,p) {
    if (s.winner!=null) return s.winner===-1?0:s.winner===p?200:-200;
    const diff=s.b[head(p)]-s.b[head(1-p)];
    const holes=s.open[p]-s.open[1-p];
    return diff+holes*9+(row(s.b,p)-row(s.b,1-p)+s.hand[p]-s.hand[1-p])*.26+
      (s.pair?0:s.turn===p?2:-2);
  }
  function search(s,p,depth,lo,hi) {
    if (!depth || s.winner!=null || s.pair) return value(s,p);
    const max=s.turn===p;
    let best=max?-Infinity:Infinity;
    for (const i of moves(s)) {
      const v=search(sow(s,i),p,depth-1,lo,hi);
      best=max?Math.max(best,v):Math.min(best,v);
      if (max) lo=Math.max(lo,best);
      else hi=Math.min(hi,best);
      if (lo>=hi) break;
    }
    return best;
  }
   
   
  function choose(s,p,level,random=Math.random) {
    const list=moves(s,p), pick=a=>a[Math.floor(random()*a.length)];
    if (level===1 || list.length<2) return pick(list);
    const opponents=s.pair?moves(s,1-p):[null];
    if (s.pair) while (opponents.length>(level===3?5:1)) opponents.splice(Math.floor(random()*opponents.length),1);
    let best=-Infinity,choice;
    const remaining=98-s.b[7]-s.b[15];
    for (const i of list) {
      let total=0;
      for (const j of opponents) {
        const n=sow(s,s.pair?(p?[j,i]:[i,j]):i);
        total+=level===2 && n.winner==null && !n.pair?
          n.b[head(p)]-n.b[head(1-p)]+(n.turn===p?2:0):
          search(n,p,level===2?0:s.pair?1:remaining<16?5:2,s.pair?-Infinity:best,Infinity);
      }
      if (total>best) { best=total; choice=i; }
    }
    return choice;
  }
  return {start,moves,valid,after,choose,signature,live};
})();
if (typeof module!=='undefined') module.exports=Sungka;
 
 
const Sowing = (() => {
  const shell='<path fill="#fbe8bc" stroke="#351c12" stroke-width="1.3" d="M-10 0Q-12-5-6-6C-1-8 9-7 10-1Q12 4 6 6C-1 8-11 6-10 0Z"/><path fill="#c39259" d="M-9 2Q1 8 9 1Q7 6 0 6T-9 2"/><path fill="none" stroke="#64371e" stroke-width="1.2" d="M-9 0Q-2-2 9 1M-5-2v3m3-4v4m3-4v4m3-3v4"/>';
  function pile(n,store,capacity=27) {
    let html='';
    if (!n) return html;
     
    const scale=Math.min(1.13,(store?49:42)/(10*Math.sqrt(n-1)+12));
    for (let k=0;k<n;k++) {
      const t=k*2.4, r=10*Math.sqrt(k)*scale;
      const x=Math.round(r*Math.cos(t)), y=Math.round(r*Math.sin(t)*(store?1.32:1));
      html+='<use href="#cowrie" transform="translate('+x+' '+y+') rotate('+(k*71+32)%180+') scale('+scale.toFixed(2)+')"/>';
    }
    return html;
  }
  function board(layout,counts) {
    const w=layout.width, h=336, x=w-128;
    const body=layout.body||'M128 4H'+x+'Q'+(w-4)+' 8 '+(w-4)+' 168T'+x+' 332H128Q4 328 4 168T128 4Z';
    let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'" aria-hidden="true"><defs><g id="cowrie">'+(layout.shell||shell)+'</g><clipPath id="rim"><path d="'+body+'"/></clipPath></defs>'+
      '<path stroke="#482619" stroke-width="7" fill="#c88346" d="'+body+'"/><g clip-path="url(#rim)" fill="none">';
    for (let j=0;j<52;j++) {
      const y=j*6.6, v=Math.round(9*Math.sin(2*j));
      svg+='<path stroke="'+(j%3?'#7b371b':'#f9cd87')+'" opacity=".32" stroke-width="'+(1+j%2)+'" d="M0 '+y.toFixed(1)+'q115 '+v+' 230 0t230 0 230 0 230 0 230 0"/>';
    }
    svg+='</g><path fill="none" stroke="#f8c677" stroke-width="3" transform="translate(9 5) scale('+(1-18/w)+' .97)" d="'+body+'"/>';
    svg+=layout.trim||'';
    layout.slots.forEach(([col,row],i)=>{
      const store=row===.5, rx=store?51:44, ry=store?71:44;
      const ellipse=(adjust,fill,dy=0)=>'<ellipse rx="'+(rx+adjust)+'" ry="'+(ry+adjust)+'" cy="'+dy+'" fill="'+fill+'"/>';
      svg+='<g data-hole="'+i+'" transform="translate('+col+' '+(row===0?104:store?168:232)+')">'+
        ellipse(4,'#edb974',2)+ellipse(3,'#6a3017')+ellipse(0,'#391e15')+ellipse(-4,'#63331f',4)+ellipse(-9,'#804529',8)+
        '<ellipse class="edge" rx="'+(rx+2)+'" ry="'+(ry+2)+'" fill="none"/><g>'+pile(counts[i],store,layout.storeCapacity)+'</g></g>';
    });
    return svg+'</svg>';
  }
  function mount(el,layout,counts) {
    el.innerHTML=board(layout,counts);
    const holes=[...el.querySelectorAll('[data-hole]')], previous=counts.slice();
    const keys=layout.slots.map(([col,row],i)=>{
      const button=document.createElement(row===.5?'span':'button');
      button.dataset.i=i;
      button.style.left=100*col/layout.width+'%';
      button.className=row===.5?'bowl':row?'near':'far';
      button.append(document.createElement('b'));
      el.append(button);
      return button;
    });
    function paint(b,active,marked,enabled,label) {
      keys.forEach((key,i)=>{
        const store=layout.slots[i][1]===.5, n=b[i];
        if (previous[i]!==n) holes[i].lastChild.innerHTML=pile(n,store,layout.storeCapacity);
        previous[i]=n;
        key.firstChild.textContent=n;
        key.setAttribute('aria-label',label(i,n,store));
        if (!store) key.disabled=!enabled.includes(i);
        holes[i].classList.toggle('selected',i===active);
        holes[i].classList.toggle('marked',marked.includes(i));
        holes[i].classList.toggle('playable',enabled.includes(i));
      });
    }
    return {paint,keys};
  }
   
   
  function animate(frames,index,paint,done,pace=ms=>ms) {
    let timer;
    function step() {
      if (index===frames.length) return done();
      const f=frames[index];
      paint(f,index++);
      const ms=f.kind==='capture'?1000:f.kind!=='drop'?480:f.hand?175:420;
      timer=setTimeout(step,pace(ms));
    }
    step();
    return {stop:()=>clearTimeout(timer),skip:()=>{ clearTimeout(timer); done(); }};
  }
  function counter(el,size,lap,ready) {
    el.innerHTML='<span></span><i aria-hidden="true">'+'<i></i>'.repeat(size)+'</i><span></span>';
    return count=>{
      el.firstChild.textContent=count>=size?ready:lap;
      el.lastChild.textContent=count>=size?count+' ✓':count+' / '+size;
      for (const [i,dot] of [...el.children[1].children].entries()) dot.classList.toggle('filled',count>i);
    };
  }
  function clockwise(size) {
    const width=240+size*100, slots=[];
    for (let p=0;p<2;p++) {
      for (let j=0;j<size;j++) slots.push([p?170+100*j:width-170-100*j,1-p]);
      slots.push([p?width-66:66,.5]);
    }
    return {width,slots};
  }
  return {board,mount,animate,counter,clockwise};
})();
if (typeof module!=='undefined') module.exports=Sowing;
 
const SungkaArt = (() => {
  const body='M5 168 Q12 60 108 31 Q135 7 198 7 H742 Q805 7 832 31 Q928 60 935 168 Q928 276 832 305 Q805 329 742 329 H198 Q135 329 108 305 Q12 276 5 168Z';
  const shell='<path fill="#fff2cf" stroke="#3e2012" stroke-width="1.1" d="M-10-2 Q-6-9 4-7 Q12-6 10 2 Q7 9-4 7 Q-13 6-10-2Z"/>'+
    '<path fill="#dfb079" d="M-10 2 Q-5 5 2 4 L9 1 Q6 7-3 7 Q-9 6-10 2"/>'+
    '<path stroke="#63321c" stroke-width="1.3" fill="none" d="M-9 1 Q-2-2 9 0 M-6-2l1 5 M-3-3l1 5 M0-3l1 5 M3-3l1 5 M6-2l1 4"/>';
  const cuts='<path fill="none" stroke="#69331b" stroke-width="3" d="M39 86 Q80 39 118 49 Q96 60 83 78 Q68 72 39 86 M63 72 L101 56 M100 81 L116 67 L110 93Z"/>';
  const carving=cuts+'<g transform="translate(940 0) scale(-1 1)">'+cuts+'</g>';
  const trim='<g>'+carving+'</g><g transform="translate(0 336) scale(1 -1)">'+carving+'</g>'+
    '<path fill="none" stroke="#71381c" stroke-width="3" d="M146 168H794 M174 157l-14 11 14 11 M766 157l14 11-14 11"/>';
  const layout=shared=>({...shared.clockwise(7),body,shell,trim,storeCapacity:15});
  return {layout};
})();
if (typeof module!=='undefined') module.exports=SungkaArt;
(() => {
  const $=id=>document.getElementById(id), cfg=JSON.parse($('cfg').textContent), T=cfg.t;
  const C=Sungka, board=$('board'), key='solicards-sungka-'+Soli.edition;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function read(k,d) { try { return JSON.parse(Soli.store.getItem(k))??d; } catch { return d; } }
  function write(k,v) { try { Soli.store.setItem(k,JSON.stringify(v)); } catch {} }
  let s=C.start(0), facing=0, hint, timer, motion, paused=false, match, covered=false;
  let level=read(key+'-opt',2);
  const options={full:false}, length=cfg.options[0];
  board.innerHTML='<div class="sk-round"></div><div class="sk-seat"></div><div class="sk-tray"></div>'+
    '<div class="sk-seat"></div><div class="sk-line" role="status"></div>'+
    '<div class="sk-tools"><button></button><button>'+T.next+'</button><button>'+T.skip+'</button></div>'+
    '<div class="sk-pass" hidden><span></span><button>'+T.ready+'</button></div>';
  const [round,far,tray,near,line,tools,pass]=board.children;
  const [pause,step,skip]=tools.children;
  const surface=Sowing.mount(tray,SungkaArt.layout(Sowing),s.b);
  const holes=tray.querySelectorAll('[data-hole]');
  const name=p=>Friends.active?Friends.name(p):p?T.cpu:T.you;
  const reason=state=>{
    if (state.repeat) return T.loop;
    const scores=name(0)+' '+state.b[7]+' · '+name(1)+' '+state.b[15];
    if (state.full) return scores+' · '+T.short+' ('+name(1-state.winner)+')';
    const [a,b]=state.last.sweep;
    return scores+' · '+(a+b?T.sweep+' ('+name(a?0:1)+') +'+(a+b):T.clear);
  };
  function sweepLine(last) {
    const [a,b]=last.sweep;
    return a+b?' · '+name(a?0:1)+' +'+(a+b):'';
  }
  function paint(f) {
    const done=!f && s.winner!=null, last=s.last;
    const view=f||s, b=view.b;
    const actor=f?f.p:s.pair && Friends.active?match.turn:s.turn;
    const mine=!f && !done && !covered && (Friends.active?Friends.mine:!actor);
    const player=s.pair && Friends.active && !Friends.local?Friends.seat:actor;
    const enabled=mine?C.moves(s,player):[];
    const marked=done?[7,15]:f?.kind==='capture'?[14-f.i,8*f.p+7]:
      f?.kind==='clear'?b.flatMap((n,i)=>n && i%8!==7?[i]:[]):
      f?.kind==='sweep'?[7,15]:view.pos.filter((i,p)=>i>=0 && view.hand[p] && i!==f?.i);
    board.dataset.turn=f?'sow':done?'end':mine?'me':'other';
    board.dataset.phase=f?.kind||'rest';
    board.dataset.priority=s.priority;
    board.dataset.round=view.round;
    board.dataset.winner=done?s.winner:'';
    board.dataset.hands=view.hand.join(',');
    board.dataset.pair=String(!f && s.pair);
    $('hint').disabled=!mine || Friends.active;
    tools.hidden=!f;
    pause.textContent=paused?T.resume:T.pause;
    pass.hidden=!covered;
    tray.inert=covered;
    tray.classList.toggle('sk-rotate',!!facing);
    const active=done || f?.kind==='sweep'?null:f?.i??hint;
    surface.paint(b,active,marked,enabled,(i,n,store)=>name(i>>3)+', '+
      (store?T.store:T.pit+' '+(7-i%8))+', '+(C.live(view,i)?n:T.burned));
    const starts=f || !last?[]:Computer.marks(s.b);
    holes.forEach((hole,i)=>{
      hole.classList.toggle('move-paper',!f && (i===last?.i || starts.includes(i)));
      hole.classList.toggle('departed',starts.includes(i) && i!==last?.i);
      hole.classList.toggle('emptied',!f && !!last?.take && i===14-last.i);
      hole.classList.toggle('burnt',!C.live(view,i));
      surface.keys[i].classList.toggle('closed',!C.live(view,i));
      if (!C.live(view,i)) surface.keys[i].firstChild.textContent='×';
    });
    for (const [seat,p] of [[far,1-facing],[near,facing]]) {
      seat.innerHTML='<strong>'+name(p)+'</strong><span>'+T.hand+' <b>'+view.hand[p]+
        '</b></span><span>'+T.store+' <b>'+b[8*p+7]+'</b></span>';
      seat.classList.toggle('current',done?s.winner===p:f?actor===p:s.pair?mine && player===p:p===actor);
    }
    round.textContent=T.round+' '+view.round+' · '+length.names[+s.full]+
      (!f && s.pair?' · '+T.first+' · '+name(s.priority):'');
    line.textContent=f?(['both','clear','sweep'].includes(f.kind)?'':name(f.p)+' · ')+T[f.kind]+
      (f.kind==='capture'?' +'+f.take:f.kind==='sweep'?sweepLine(last):''):done?reason(s):s.pair?
      (Friends.active?'':T.secret):mine?
      (last?.extra?T.extra:T.tap):Friends.active?'':T.thinking;
  }
  function cancel() {
    clearTimeout(timer);
    motion?.clock?.stop();
    motion=null;
    hint=null;
  }
  function finish() {
    const title=s.winner<0?T.draw:s.winner?T.lost:T.won;
    $('endh').textContent=title;
    $('endb').textContent=reason(s);
    $('endgo').textContent=T.again;
    EndShow.review(T,title+' · '+reason(s),{won:s.winner===0});
  }
  function settle() {
    motion=null;
    facing=Friends.active?Friends.facing(s.winner==null?match.turn:s.last.p):0;
    paint();
    if (Friends.active) return;
    write(key,{s});
    if (s.winner!=null) timer=setTimeout(finish,650);
    else if (!s.pair && s.turn) timer=Computer.schedule(()=>play(C.choose(s,1,level)),850,true);
  }
  function advance(k) {
    const m=motion;
    m.clock?.stop();
    if (k>=m.frames.length) {
      motion=null;
      m.done();
      return;
    }
    const show=(f,i)=>{
      m.index=i;
      m.save(i);
      paint(f);
    };
    if (paused) show(m.frames[k],k);
    else m.clock=Sowing.animate(m.frames,k,show,()=>advance(m.frames.length));
  }
  function run(before,move,index=0,saveFrame,done=settle) {
    const frames=[];
    s=C.after(before,move,frames);
    Computer.marks(s.b,[].concat(move));
    if (reduced.matches && !paused) return done();
    motion={frames,done,save:saveFrame||((index)=>write(key,{s:before,move,index,paused}))};
    advance(index);
  }
  pause.onclick=()=>{ if (motion) { paused=!paused; advance(motion.index); } };
  step.onclick=()=>{ if (motion) { paused=true; advance(motion.index+1); } };
  skip.onclick=()=>{ if (motion) { paused=false; advance(motion.frames.length); } };
  function play(i) {
    if (motion || covered || Friends.play(i)) return;
    hint=null;
    if (s.pair || !s.turn) Soli.played();
     
    run(s,s.pair?[i,C.choose(s,1,level)]:i);
  }
  function fresh(full=s.full) {
    Soli.round?.();
    cancel(); EndShow.reset(); Computer.reset();
    paused=false;
    s=C.start(crypto.getRandomValues(new Uint8Array(1))[0]%2,full);
    settle();
  }
  tray.onclick=e=>{
    const button=e.target.closest('button');
    if (button && !button.disabled) play(+button.dataset.i);
  };
  $('hint').onclick=()=>{
    hint=C.choose(s,0,3); paint();
    surface.keys[hint].focus({preventScroll:true});
  };
  function newGame(full) {
    if (s.winner==null && (motion || s.last)) Soli.confirmNew(T,()=>fresh(full));
    else fresh(full);
  }
  $('new').onclick=()=>newGame(s.full);
  $('endgo').onclick=()=>{ $('end').hidden=true; board.closest('.desk').inert=false; fresh(); };
  $('opt').value=level;
  $('opt').onchange=e=>{ level=+e.target.value; write(key+'-opt',level); };
  const panel=$('rulesBox'), sty=$('sty');
  $('rules').onclick=()=>{
    options.full=s.full;
    panel.innerHTML='<h2>'+T.rules+'</h2>'+
      (Friends.active?'':'<label class="opt">'+length.label+'<select id="sk-length">'+
        length.names.map((n,i)=>'<option value="'+i+'">'+n+'</option>').join('')+'</select></label>')+
      '<button class="done">'+T.done+'</button><p>'+T.rulesText+'</p><p>'+T.openingText+'</p>';
    if ($('sk-length')) {
      $('sk-length').value=+s.full;
      $('sk-length').onchange=e=>{
        options.full=!!+e.target.value;
        panel.querySelector('.done').textContent=options.full===s.full?T.done:T.apply;
      };
    }
    panel.showModal();
  };
  panel.onclick=e=>{
    if (e.target===panel) panel.close();
    if (e.target.closest('.done')) {
      panel.close();
      if (!Friends.active && s.full!==options.full) newGame(options.full);
    }
  };
  const look=read('solicards-look',{table:'green'});
  document.documentElement.dataset.table=look.table;
  sty.innerHTML='<div data-row="table">'+['green','blue','wine','night'].map(v=>
    '<button class="sw sw-table" data-k="table" data-v="'+v+'" aria-label="'+T.styles.table+' '+T.styles[v]+'"></button>').join('')+'</div>';
  sty.onclick=e=>{
    if (e.target===sty) return sty.close();
    const button=e.target.closest('button');
    if (!button) return;
    document.documentElement.dataset.table=look.table=button.dataset.v;
    write('solicards-look',look);
  };
  $('style').onclick=()=>sty.showModal();
  if ($('sk-print')) $('sk-print').onclick=()=>window.print();

   
   
  const cursor=key+'-motion-'+location.pathname;
  const plyCount=r=>(r.basePly||0)+r.moves.length;
  let shown,playing;
  function room(state,r) {
    match=r;
    board.inert=false;
    if (!r.moves.length) shown=0;
    if (playing && r.moves.length) return playing;
    cancel();
    const ply=plyCount(r);
    let saved;
    try { saved=JSON.parse(sessionStorage.getItem(cursor)); } catch {}
    const same=saved?.since===r.since && saved.ply===ply;
    if (shown==null) shown=same?saved.shown:Math.max(0,ply-1);
    function rest() {
      s=match===r?state:FriendRules.replay(C,match).s;
      covered=Friends.local && s.pair && match.ready.some(Boolean) && match.end==null;
      if (covered) {
        pass.firstChild.textContent=T.handover.replace('{}',name(match.turn));
        pass.hidden=false;
        pass.lastChild.focus({preventScroll:true});
      }
      settle();
    }
    if (shown>=ply || reduced.matches) {
      shown=ply;
      return rest();
    }
    playing=new Promise(resolve=>{
      function save(index) {
        const {since}=match;
        try { sessionStorage.setItem(cursor,JSON.stringify({since,ply:plyCount(match),shown,index,paused})); } catch {}
      }
      function next() {
        if (shown>=plyCount(match)) {
          playing=null; save(null); rest(); resolve();
          return;
        }
        const offset=match.basePly||0;
        shown=Math.max(shown,offset);
        const index=shown-offset;
        const before=FriendRules.replay(C,{...match,moves:match.moves.slice(0,index)}).s;
        facing=Friends.facing(before.pair?1:before.turn);
        const resume=same && saved.shown===shown;
        if (resume) paused=saved.paused;
        run(before,match.moves[index],resume?saved.index:0,save,()=>{shown++;next();});
      }
      next();
    });
    return playing;
  }
  pass.lastChild.onclick=()=>{ covered=false; paint(); };
  const heading=(r,{done,local,seat})=>{
    if (!done && s.pair) return !local && r.ready[seat]?T.sealed:T.secret;
  };
  Friends.mount(C,options,room,()=>'',T.players,heading,state=>({line:reason(state)}));
  Friends.solo(()=>{
    const saved=read(key,null);
    if (!saved) return fresh();
    s=saved.s;
    Soli.round?.(s.last || saved.move!=null);
    options.full=s.full;
    paused=!!saved.paused;
    if (saved.move!=null) run(s,saved.move,saved.index);
    else settle();
  });
})();
