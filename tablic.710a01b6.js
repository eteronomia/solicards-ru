 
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
 
var Tablic = (() => {
  const rank = c => c % 13, suit = c => Math.floor(c / 13);
  const values = [1,2,3,4,5,6,7,8,9,10,12,13,14];
  const value = c => values[rank(c)];
  const worth = c => +(rank(c) === 0 || rank(c) >= 9) + +(c === 27 || c === 48);
  const points = a => a.reduce((n,c) => n + worth(c), 0);
  const seats = n => Array.from({length:n}, (_,i) => i);
  let random = Math.random;
  function stream(seed) {
    return () => {
      seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }
  function shuffle(seed = Math.floor(random() * 4294967296)) {
    const rand = stream(seed), deck = seats(52);
    for (let i=51; i>0; i--) {
      const j = Math.floor(rand() * (i+1));
      [deck[i],deck[j]] = [deck[j],deck[i]];
    }
    return {deck,rand};
  }
  function start(first = 0, o = {}, seed = Math.floor(random() * 4294967296)) {
    const n = o.players === 4 ? 4 : 2;
    if (!Number.isInteger(first) || first < 0 || first >= n) throw RangeError('first');
    const options = {players:n, target:o.target === 251 ? 251 : 101,
      dealerRest:!!o.dealerRest, finalTabla:!!o.finalTabla};
    const {deck,rand}=shuffle(seed);
    const S = {g:'tablic', o:options, n, first, turn:first, dealer:(first+n-1)%n,
      hand:seats(n).map(() => []), table:[], deck, pile:[[],[]], last:-1,
      sweeps:[[],[]], scope:[0,0], capture:[], rest:[], restSide:-1,
      nextSeed:Math.floor(rand()*4294967296)};
    deal(S);
    for (let i=0; i<4; i++) S.table.push(deck.pop());
    return S;
  }
  const nextHand = S => start((S.first+1)%S.n, S.o, S.nextSeed);
   
  function checkpoint(S,match,wins) {
    if (S.turn !== 0 || !S.hand[0].length || S.done) throw Error('not your turn');
    return structuredClone({S,match,wins});
  }
  function undo(history) {
    if (!history.length) return null;
    return {...structuredClone(history.at(-1)),history:history.slice(0,-1)};
  }
  const empty = S => S.hand.every(h => !h.length);
  const over = S => !S.deck.length && empty(S);
  function deal(S) {
    if (!empty(S) || S.deck.length < 6*S.n) throw Error('deal');
    const out = [];
    for (let i=0; i<2*S.n; i++) {
      const p = (S.first+i)%S.n;
      for (let j=0; j<3; j++) {
        const c = S.deck.pop();
        S.hand[p].push(c);
        out.push([p,c]);
      }
    }
    return out;
  }

   
   
  function groups(c, table, emit, anchor = false) {
    const v = value(c), goal = v === 1 ? 11 : v, picked = [];
    function visit(from, sum, ace) {
      for (let i=from; i<table.length; i++) {
        const t = table[i], x = value(t), s = sum+x, has = ace || x === 1;
        if (s <= goal) {
          picked.push(t);
          if ((s === goal || (has && s+10 === goal)) && emit(picked.slice())) return true;
          if (s < goal && visit(i+1,s,has)) return true;
          picked.pop();
        }
        if (anchor && !from) break;
      }
      return false;
    }
    return visit(0,0,false);
  }

   
   
  function partition(c, take) {
    const failed = new Set();
    function split(a) {
      if (!a.length) return [];
      const key = a.map(rank).join('.');
      if (failed.has(key)) return null;
      let result = null;
      groups(c,a,g => {
        const tail = split(a.filter(x => !g.includes(x)));
        if (tail) result = [g,...tail];
        return !!tail;
      },true);
      if (!result) failed.add(key);
      return result;
    }
    return split(take.slice().sort((a,b) => value(b)-value(a)));
  }
  function legal(S,p,m) {
    if (!m || p !== S.turn || !S.hand[p]?.includes(m.c) || !Array.isArray(m.take)) return false;
    const a = m.take;
    return !a.length || (new Set(a).size === a.length && a.every(t => S.table.includes(t)) && !!partition(m.c,a));
  }

   
   
  function takes(c, table, o, S, limit = Infinity) {
    const seen = new Set(), out = [[]];
    groups(c,table,g => {
      const end = out.length;
      for (let i=0; i<end; i++) {
        if (g.some(t => out[i].includes(t))) continue;
        const a = out[i].concat(g), key = a.slice().sort((x,y) => x-y).join('.');
        if (!seen.has(key)) {
          seen.add(key);
          out.push(a);
          if (out.length >= limit) return true;
        }
      }
      return false;
    });
    return out;
  }
  function suggest(c,table) {
    return takes(c,table,null,null,128).reduce((a,b) =>
      b.length+points(b) > a.length+points(a) ? b : a, []);
  }
  const moves = (S,p=S.turn) => p === S.turn ?
    S.hand[p].flatMap(c => takes(c,S.table).map(take => ({c,take}))) : [];

  function play(S,p,m) {
    if (!legal(S,p,m)) throw Error('illegal move');
    const {c,take} = m, side = p%2;
    S.hand[p].splice(S.hand[p].indexOf(c),1);
    S.turn = (p+1)%S.n;
    if (!take.length) { S.table.push(c); return false; }
    S.table = S.table.filter(t => !take.includes(t));
    S.capture = [c,...take];
    S.pile[side].push(...S.capture);
    S.last = p;
    if (S.table.length || (!S.o.finalTabla && over(S))) return false;
    S.scope[side]++;
    S.sweeps[side].push(c);
    return true;
  }
  function sweepUp(S) {
    if (!over(S)) throw Error('cards still in play');
    if (!S.table.length) return;
    S.restSide = (S.o.dealerRest || S.last < 0 ? S.dealer : S.last)%2;
    S.rest = S.table.splice(0);
    S.pile[S.restSide].push(...S.rest);
  }
  function score(S) {
    const cards = S.pile.map(a => a.length);
    const row = {cards:cards.map((v,i) => v > cards[1-i] ? 3 : 0),
      points:S.pile.map(points), scope:S.scope.slice()};
    return {r:{cards}, row, total:row.points.map((x,i) => x+row.cards[i]+row.scope[i])};
  }
  const winner = (total,target=101) => Math.max(...total) < target || total[0] === total[1] ?
    -1 : +(total[1] > total[0]);

   
  function view(S,p) {
    return {hand:S.hand[p], table:S.table, pile:S.pile, turn:p, first:S.first, n:S.n, target:S.o.target,
      final:!S.deck.length && S.hand.every((h,i) => h.length === +(i === p)),
      finalTabla:S.o.finalTabla};
  }
  function noise(V) {
    let h = 37 + V.turn + 4*V.first;
    for (const a of [V.hand,V.table]) for (const c of a) h = Math.imul(h^c,16777619);
    const rand = stream(h);
    rand();
    return rand;
  }
   
  function danger(a, unseen) {
    if (!a.length) return 0;
    let sum = 0, ace = false, risk = 0;
    for (const t of a) {
      const v = value(t);
      sum += v;
      ace || (ace = v === 1);
      risk += unseen[v]*(0.035+0.12*worth(t));
    }
    if (sum <= 14) {
      risk += 0.32*unseen[sum];
      if (ace && sum+10 <= 14 && sum !== 1) risk += 0.25*unseen[sum+10];
    }
    return risk;
  }
  function choose(S,p,level=3) {
    const V = view(S,p), rand = noise(V);
    const game = 'tablic' + (V.n === 4 ? '-4' : '') + (V.target === 251 ? '-251' : '');
    const mix = weights[game] || strengths[game];
    const x = level === 3 ? 2 : mix[level-1];
    const gear = 1 + Math.floor(x+rand());
    const unseen = Array(15).fill(4);
    for (const a of [V.hand,V.table,...V.pile]) for (const c of a) unseen[value(c)]--;
    unseen[11] = unseen[1];
    let best, top = -Infinity;
    for (const c of V.hand) {
       
       
      const opts = takes(c,V.table,null,null,128);
      for (const take of opts) {
        const n = take.length, sweep = n && n === V.table.length && (!V.final || V.finalTabla);
        let v = rand();
        if (gear === 1) {
          if (n) v += 2 + 0.12*n;
        } else if (gear === 2) {
          v = v*0.45 + (n ? 1 + points(take) + worth(c) + 0.2*n + +sweep : -worth(c));
        } else {
          const left = n ? V.table.filter(t => !take.includes(t)) : [...V.table,c];
          v = v*0.04 + (n ? 1 + points(take) + worth(c) + 0.29*n + 1.6*sweep : -worth(c));
          if (!V.final) v -= danger(left,unseen);
        }
        if (v>top) { top=v; best={c,take}; }
      }
    }
    return best;
  }
  const strengths = {tablic:[0.41,1.04], 'tablic-4':[0.47,1.04],
    'tablic-251':[0.65,1.32], 'tablic-4-251':[0.7,1.32]};
  let weights = strengths;
  return {shuffle,size:52, rank,suit,value,worth,points,start,nextHand,deal,empty,over,
    partition,groups,legal,takes,suggest,moves,play,sweepUp,score,winner,view,choose,checkpoint,undo,
    strengths,setLevels:mix=>{weights=mix;},setRandom:f=>{random=f;}};
})();
if (typeof module === 'object') module.exports = Tablic;

 
Tablic.tabinet = (() => {
  const {rank,value,partition,empty,over} = Tablic;
  const worth = c => c === 27 || c === 48 ? 2 : +(rank(c) === 0 || rank(c) >= 9);
  const points = a => a.reduce((x,c) => x + worth(c),0);
  const side = (s,p) => s.n === 4 ? p%2 : p;
  function deal(s) {
    if (!empty(s) || !s.deck.length || s.deck.length%s.n) throw Error('deal');
    fill(s,Math.min(6,s.deck.length/s.n));
  }
  function fill(s,count) {
    for (let i=0;i<s.n;i++) {
      const hand = s.hand[(s.first+i)%s.n];
      while (hand.length<count) hand.push(s.deck.pop());
    }
  }
  function accept(s,keep) {
    if (!s.offer) throw Error('offer');
    if (!keep) s.table=s.hand[s.first].splice(0);
    fill(s,6);
    if (keep) while (s.table.length<4) s.table.push(s.deck.pop());
    s.offer=false;
  }
  function start(first=0,o={},seed) {
    const n=[3,4].includes(o.players) ? o.players : 2;
    const {deck,rand}=Tablic.shuffle(seed);
    const pile=Array.from({length:n===3?3:2},()=>[]);
    const s={g:'tabinet',n,first,turn:first,deck,nextSeed:Math.floor(rand()*4294967296),table:[],pile,scope:pile.map(()=>0),
      sweeps:pile.map(()=>[]),hand:Array.from({length:n},()=>[]),last:-1,rest:[],restSide:-1,
      o:{players:n,target:o.target===101?101:0,straight:!!o.straight,finalTabla:o.finalTabla!==false}};
    s.offer=true;
    const a=s.hand[first];
    while (a.length<4) a.push(deck.pop());
    if (s.o.straight) accept(s,false);
    else if (a.filter(c=>!rank(c)||rank(c)>=10).length>=2) accept(s,true);
    return s;
  }
  const legal=(s,p,m)=>!s.offer && Tablic.legal(s,p,m);
  function play(s,p,m) {
    if (!legal(s,p,m)) throw Error('move');
    const {c,take}=m, i=side(s,p);
    s.move={p,c,take};
    s.hand[p].splice(s.hand[p].indexOf(c),1);
    s.turn=(p+1)%s.n;
    if (!take.length) s.table.push(c);
    else {
      s.table=s.table.filter(t=>!take.includes(t));
      s.last=p;
      s.pile[i].push(c,...take);
      if (!s.table.length && (s.o.finalTabla || !over(s))) {
        s.scope[i]++;
        s.sweeps[i].push(c);
        s.move.sweep=true;
      }
    }
    if (empty(s)) {
      if (s.deck.length) deal(s);
      else {
        s.done=true;
        if (s.table.length && s.last>=0) {
          s.rest=s.table.splice(0);
          s.restSide=side(s,s.last);
          s.pile[s.restSide].push(...s.rest);
        }
      }
    }
    return !!s.move.sweep;
  }
  function winner(a,target=0) {
    const high=Math.max(...a);
    return high>=target && a.indexOf(high)===a.lastIndexOf(high) ? a.indexOf(high) : -1;
  }
  function score(s) {
    const cards=s.pile.map(a=>a.length), most=winner(cards), pts=s.pile.map(points);
    return {cards,most,pts,total:pts.map((v,i)=>v+s.scope[i]+(i===most))};
  }
   
   
  function bestTake(c,table) {
    const memo=new Map();
    function solve(a) {
      if (!a.length) return [];
      const key=a.map(t=>rank(t)).join('.');
      if (memo.has(key)) return memo.get(key);
      const tail=a.slice(1);
      let best=solve(tail), high=points(best)*64+best.length;
      const seen=new Set();
      Tablic.groups(c,a,g=>{
        const k=g.map(rank).join('.');
        if (seen.has(k)) return;
        seen.add(k);
        const b=g.concat(solve(a.filter(t=>!g.includes(t))));
        const v=points(b)*64+b.length;
        if (v>high) { high=v; best=b; }
      },true);
      memo.set(key,best);
      return best;
    }
    return solve(table.slice().sort((x,y)=>value(y)-value(x)||worth(y)-worth(x)));
  }
  function choose(s,p=s.turn,level=3) {
    const hand=s.hand[p], table=s.table;
    if (s.offer) return {keep:points(hand)>0};
    const final=!s.deck.length && s.hand.every((h,i)=>h.length===+(i===p));
    const unseen=Array(15).fill(4);
    for (const a of [hand,table,...s.pile]) for (const c of a) unseen[value(c)]--;
    let best,high=-Infinity;
    for (const c of hand) {
      if (level===1) {
        let first;
        Tablic.groups(c,table,a=>first=a);
        if (first) return {c,take:first};
        continue;
      }
      const opts=table.length>11 ? [[],bestTake(c,table)] : Tablic.takes(c,table);
      for (const take of opts) {
        const n=take.length, sweep=n && n===table.length && (!final || s.o.finalTabla);
        let v=n ? worth(c)+points(take)+Number(sweep) : 0;
        if (level===2) v+=n/64;
        else {
          const left=n ? table.filter(t=>!take.includes(t)) : [...table,c];
          v+=n ? .55+.21*n : -worth(c);
          if (final) {
            if (n) v+=points(left)+left.length*.21;
            else if (s.last>=0) v+=(side(s,s.last)===side(s,p)?1:-1)*points(left);
          } else {
            if (!s.deck.length && n && side(s,s.last)!==side(s,p)) v+=1/hand.length;
            for (const t of left) v-=unseen[value(t)]*(.035+.14*worth(t));
            if (left.length && left.length<=7) {
              for (let r=0;r<13;r++) if (unseen[value(r)] && partition(r,left)) v-=.35*unseen[value(r)];
            }
          }
        }
        if (v>high) { high=v; best={c,take}; }
      }
    }
    return best || {c:hand[0],take:[]};
  }
  return {...Tablic,start,accept,side,legal,play,score,winner,deal,choose,worth,points,bestTake,
    nextHand:s=>start((s.first+1)%s.n,s.o,s.nextSeed)};
})();
 
 
var SchnapsenCore = {
  eyes: [0,2,3,4,10,11],
  mate: (c, points) => points === 3 ? c + 1 : points === 4 ? c - 1 : -1,
  pair: trump => trump ? 40 : 20,
  value: score => score < 0 ? 3 : score < 33 ? 2 : 1
};
if (typeof module === 'object') module.exports = SchnapsenCore;
 
var TuteStock = (() => {
  const PTS = [11,0,10,0,0,0,0,2,3,4], STR = [9,0,8,1,2,3,4,5,6,7];
  const suit = c => c / 10 | 0;
  function beats(a,b,trump,ranks=STR) {
    return suit(a) === suit(b) ? ranks[b%10] > ranks[a%10] : suit(b) === trump;
  }
  function play(S,p,c) {
    S.hand[p].splice(S.hand[p].indexOf(c),1);
    S.trick.push([p,c]);
    S.turn = (p+S.hand.length-1)%S.hand.length;
  }
  function winner(S,ranks) {
    return S.trick.reduce((high,next) => beats(high[1],next[1],suit(S.trump),ranks) ? next : high)[0];
  }
  function collect(S,w) {
    for (const [,c] of S.trick) S.pile[w%2].push(c);
    S.trick = [];
    S.turn = S.lead = w;
    return w;
  }
  function draw(S,after) {
    const out = [], n = S.hand.length;
    if (S.deck.length) for (let i=0;i<n;i++) {
      const p = (S.lead+n-i)%n;
      S.hand[p].push(S.deck.pop());
      if (after) after(S);
      out.push([p,S.hand[p].at(-1)]);
    }
    return out;
  }
  return {PTS,STR,beats,play,winner,collect,draw};
})();
if (typeof module === 'object') module.exports = TuteStock;
 
var Italian40 = (() => {
  const suit = c => c / 10 | 0, kk = c => c % 10;
  const sum = (cards, f) => cards.reduce((n,c) => n + f(c), 0);
  const VALS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const VAL = (c, o) => (o?.vals || VALS)[kk(c)], PRIM = [16, 12, 13, 14, 15, 18, 21, 10, 10, 10], SETTE = 36, RE_BELLO = 39;
   
  const napola = (pile) => { let n = 0; while (n < 10 && pile.includes(30 + n)) n++; return n >= 3 ? n : 0; };
   
  function sTakes(c, table, o) {
    if (o?.ace && kk(c) === 0 && table.length && !table.some((t) => kk(t) === 0)) return [table.slice()];
    const v = o?.fifteen ? 15 - VAL(c, o) : VAL(c, o), one = o?.fifteen ? [] : table.filter((t) => VAL(t, o) === v);
    if (one.length) return one.map((t) => [t]);
    const out = [];
    (function add(i, n, pick) {
      if (n === v) { out.push(pick.slice()); return; }
      for (let j = i; j < table.length; j++) if (n + VAL(table[j], o) <= v) { pick.push(table[j]); add(j + 1, n + VAL(table[j], o), pick); pick.pop(); }
    })(0, 0, []);
    return out;
  }
   
  function sMoves(S, p) { const out = []; for (const c of S.hand[p]) { const t = sTakes(c, S.table, S.o); if (t.length) t.forEach((x) => out.push({ c, take: x })); else out.push({ c, take: [] }); } return out; }
   
  function sSweepUp(S) { const left = S.table.splice(0); if (S.last >= 0) S.pile[S.last].push(...left); return left; }
  const prim = (pile) => { let t = 0; for (let s = 0; s < 4; s++) { const v = pile.filter((c) => suit(c) === s).map((c) => PRIM[kk(c)]); if (!v.length) return -1; t += Math.max(...v); } return t; };
   
  function sScore(S) {
    const most = (a, b) => (a > b ? [1, 0] : b > a ? [0, 1] : [0, 0]), P = S.pile;
    const r = { cards: P.map((x) => x.length), coins: P.map((x) => x.filter((c) => suit(c) === 3).length), prim: P.map(prim) };
    const row = { cards: most(...r.cards), coins: most(...r.coins), sette: P.map((x) => +x.includes(SETTE)), prim: r.prim[0] < 0 && r.prim[1] < 0 ? [0, 0] : most(...r.prim), scope: S.scope.slice() };
    if (S.o?.reBello) row.reBello = P.map((x) => +x.includes(RE_BELLO));
    if (S.o?.napola) row.napola = P.map(napola);
    if (S.o?.settanta) row.settanta = P.map((x) => +[6, 16, 26, 36].every((c) => x.includes(c)));
    return { r, row, total: [0, 1].map((p) => Object.values(row).reduce((n, v) => n + v[p], 0)) };
  }

  const TSTR = [7, 8, 9, 0, 1, 2, 3, 4, 5, 6], TTHIRD = [3, 1, 1, 0, 0, 0, 0, 1, 1, 1];
  const tLegal = (S, p) => { const h = S.hand[p]; if (!S.trick.length) return h.slice(); const f = h.filter((c) => suit(c) === suit(S.trick[0][1])); return f.length ? f : h.slice(); };
  const tThirds = (S, p) => sum(S.pile[p], (c) => TTHIRD[kk(c)]) + (S.last === p ? 3 : 0);
  const tScore = (S) => [0, 1].map((p) => Math.floor(tThirds(S, p) / 3) + (S.acc?.[p] || 0));
  return { VALS, PRIM, SETTE, RE_BELLO, napola, sTakes, sMoves, sSweepUp, prim, sScore, TSTR, TTHIRD, tLegal, tThirds, tScore };
})();
if (typeof module === "object") module.exports = Italian40;
 
 
 
 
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
 
 
 
 
if (typeof SchnapsenCore === 'undefined') var SchnapsenCore = require('./schnapsen-core.js');
if (typeof Italian40 === 'undefined') var Italian40 = require('./italian40.js');
if (typeof Tablic === 'undefined' && typeof module === 'object' && typeof require === 'function') var Tablic = require('./tablic-rules.js');  
var Duel = (() => {
  const { VALS, PRIM, SETTE, RE_BELLO, napola, sTakes, sMoves, sSweepUp, prim, sScore, TSTR, TTHIRD, tLegal, tThirds, tScore } = Italian40;
  const suit = (c) => c / 10 | 0, kk = (c) => c % 10, range = (n) => Array.from({ length: n }, (_, i) => i);
  let rand = Math.random;
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const copy = (S) => JSON.parse(JSON.stringify(S));
   
  function twin(S) {
    const T = { ...S };
    for (const k in T) if (Array.isArray(T[k])) { const a = T[k] = T[k].slice(); for (let i = 0; i < a.length; i++) if (Array.isArray(a[i])) a[i] = a[i].slice(); }
    return T;
  }
   
  const masked = (S, opponent, deck = []) => ({ ...S, deck, hand: S.hand.map((h,p) => p === opponent ? [] : h) });
  const sum = (a, f) => a.reduce((n, x) => n + f(x), 0);

   
 
 
  function race(n, deal, value, K, z = 0, step = 32) {
    let live = range(n).slice(1), k = 0; const s = new Array(n).fill(0), q = new Array(n).fill(0);
    const bound = (i, x) => s[i] / k + x * Math.sqrt(Math.max(0, q[i] / k - (s[i] / k) ** 2) / k);
    while (live.length && k < K) {
      for (const end = Math.min(K, k + step); k < end; k++) { const D = deal(), v = value(D, 0); for (const i of live) { const d = value(D, i) - v; s[i] += d; q[i] += d * d; } }
      const top = Math.max(0, ...live.map((i) => bound(i, -2))); live = live.filter((i) => bound(i, 2) > 0 && bound(i, 2) >= top);
       
      if (live.length && bound(live[0], -2.5) > 0 && (live.length === 1 || live.every((i) => bound(i, 2) === top))) return live[0];
    }
    let best = 0, high = 0; for (const i of live) if (bound(i, -z) > high) { best = i; high = bound(i, -z); }
    return best;
  }
   
  const lead = (moves, first) => [first, ...moves.filter((m) => m !== first)];

   
   
  const {PTS,STR,beats:bBeats,play:bPlay} = TuteStock;
   
   
   
  const BOPT = { sevenHigh: false, jackHigh: false, reTurn: false, open: false };
   
  const BASE = { P: PTS, R: STR };
  function bTab(o) {
    if (!o?.jackHigh && !o?.sevenHigh) return BASE;
    const P = PTS.slice(), R = STR.slice();
    if (o?.jackHigh) { P[7] = 3; P[8] = 2; R[7] = 6; R[8] = 5; }
    if (o?.sevenHigh) { P[6] = 10; P[2] = 0; R[6] = 8; R[2] = 0.5; }
    return { P, R };
  }
  const bPts = (pile, o) => { const { P } = bTab(o); return sum(pile, (c) => P[kk(c)]); };
   
 
  function bStart(first, o = {}) {
    const d = shuffle(range(40)), S = { g: 'briscola', o: { ...BOPT, ...o }, hand: [[], []], pile: [[], []], trick: [], first, lead: first, turn: first, deck: [], trump: -1 };
    for (let i = 0; i < 3; i++) for (const p of [first, 1 - first]) S.hand[p].push(d.pop());
    S.trump = d.pop();
    while (S.o.reTurn && (kk(S.trump) === 0 || kk(S.trump) === 2)) { d.splice(Math.floor(rand() * (d.length + 1)), 0, S.trump); S.trump = d.pop(); }
    S.deck = [S.trump, ...d];
    return S;
  }
  const bWinner = S => TuteStock.winner(S,bTab(S.o).R);
  const bCollect = S => TuteStock.collect(S,bWinner(S));
  const bDraw = S => TuteStock.draw(S);
  const bOver = (S) => !S.trick.length && !S.deck.length && !S.hand[0].length && !S.hand[1].length;

   
 
  function bCard(h, a, ts, P, R, noise) {
    let best = h[0], bv = -Infinity;
    for (const c of h) {
      const k = c % 10, tr = suit(c) === ts; let v;
      if (a < 0) v = -P[k] - (tr ? 6 + R[k] : 0) - R[k] * 0.2;  
      else {
        const win = bBeats(a, c, ts, R), pts = P[a % 10] + P[k];
        v = win ? pts : -pts;
        if (win && tr) v -= 3 + R[k] * 0.8 + P[k];  
        if (!win) v -= R[k] * 0.05 + (tr ? 5 : 0);  
      }
      if (noise) v += rand() * noise;
      if (v > bv) { bv = v; best = c; }
    }
    return best;
  }
  const any = (a) => a[Math.floor(rand() * a.length)];
   
 
 
  function bEasy(h, a, ts, { P, R }) {
    const rich = (c) => P[c % 10] >= 10, trump = (c) => suit(c) === ts, small = h.filter((c) => !rich(c)), plain = h.filter((c) => !(rich(c) && trump(c)));
    const rest = small.length ? small : plain.length ? plain : h;
    if (a < 0) return any(plain.length && rand() < 0.15 ? plain : rest);
    const win = h.filter((c) => bBeats(a, c, ts, R)), own = win.filter((c) => !trump(c));
    if (win.length && rich(a)) return own.length ? any(own) : win.reduce((x, c) => (R[c % 10] < R[x % 10] ? c : x));
    if (own.length && rand() < 0.75) return any(own);
    return any(rest);
  }
  const bQuick = (S, p, noise) => { const { P, R } = bTab(S.o); return bCard(S.hand[p], S.trick.length ? S.trick[0][1] : -1, suit(S.trump), P, R, noise); };
   
  function bGuess(S, p) {
    const o = 1 - p, open = S.o?.open, known = S.known ? S.known[o] : open ? S.hand[o] : [], seen = new Set([...S.hand[p], ...S.pile[0], ...S.pile[1], ...S.trick.map((x) => x[1]), ...known]);
    if (S.deck.length) seen.add(S.trump);
    const top = open && S.deck.length > 1 ? [S.deck[S.deck.length - 1]] : [];  
    top.forEach((c) => seen.add(c));
    const u = range(40).filter((c) => !seen.has(c)), need = S.hand[o].length - known.length;
    return () => {
      shuffle(u); const hand = []; hand[p] = S.hand[p]; hand[o] = known.concat(u.slice(0, need));
      return { ...S, hand, deck: S.deck.length ? [S.trump, ...u.slice(need), ...top] : [] };
    };
  }
   
  function bRoll(W, p, c) {
    const { P, R } = bTab(W.o), hand = [W.hand[0].slice(), W.hand[1].slice()], deck = W.deck.slice(), ts = suit(W.trump), won = W.known && W.o.change && W.pile.map((x) => x.length > 0);
    let q = p, a = W.trick.length ? W.trick[0][1] : -1, net = 0;
     
    const change = (w) => { const i = deck.length && won[w] ? hand[w].indexOf(ts * 10 + (P[deck[0] % 10] ? 6 : 1)) : -1; if (i >= 0) [hand[w][i], deck[0]] = [deck[0], hand[w][i]]; };
    for (;;) {
      hand[q].splice(hand[q].indexOf(c), 1);
      if (a < 0) { a = c; q = 1 - q; }
      else {
        if (!bBeats(a, c, ts, R)) q = 1 - q;
        const v = P[a % 10] + P[c % 10]; net += q === p ? v : -v; a = -1;
        if (won) { won[q] = true; if (deck.length === 2) { change(q); change(1 - q); } }
        if (deck.length) { hand[q].push(deck.pop()); hand[1 - q].push(deck.pop()); }
      }
      if (!hand[q].length) return net;
      if (won) change(q);
      c = bCard(hand[q], a, ts, P, R, 1.5);
    }
  }
   
  function bExact(T, p) {
    if (T.trick.length === 2) { const { P } = bTab(T.o), U = twin(T), w = bCollect(U), v = P[kk(T.trick[0][1])] + P[kk(T.trick[1][1])]; return (w === p ? v : -v) + bExact(U, p); }
    if (!T.hand[T.turn].length) return 0;
    const me = T.turn === p; let best = me ? -Infinity : Infinity;
    for (const c of T.hand[T.turn]) { const U = twin(T); bPlay(U, T.turn, c); const v = bExact(U, p); best = me ? Math.max(best, v) : Math.min(best, v); }
    return best;
  }
   
  function bChoose(S, p, level) {
    const H = S.hand[p];
    if (H.length === 1) return H[0];
    if (level===0) {
       
      const lead=S.trick[0]?.[1], {R}=bTab(S.o);
      if (lead!=null) {
        const win=H.find(c=>bBeats(lead,c,suit(S.trump),R));
        if (win!=null) return win;
      }
      return H.reduce((a,b)=>R[kk(a)]<R[kk(b)] ? a : b);
    }
    if (level === 1) return bEasy(H, S.trick.length ? S.trick[0][1] : -1, suit(S.trump), bTab(S.o));
    if (level === 2) return bQuick(S, p, 0);
    const deal = bGuess(S, p), M = lead(H, bQuick(S, p, 0)), { P } = bTab(S.o);
    if (S.deck.length) return M[race(M.length, deal, (W, i) => bRoll(W, p, M[i]) - 0.01 * P[kk(M[i])], S.known ? (level===4?288:96) : level===4 ? 720 : 240)];
    const v = M.map((c) => { const T = twin(deal()); bPlay(T, p, c); return bExact(T, p); });
    return M[v.indexOf(Math.max(...v))];
  }

   
  function bDouble(Table) {
    const { su, rk } = Table;
    const R = Table.pairs('briscola-4', { series:1 }, {
      deal:4,
      prepare(S, pack) {
        S.size = 5;
        S.up = pack[16];
        S.deck = [S.up, ...pack.slice(17).reverse()];
      },
      after(S, draw) { draw(S); draw(S); }
    });
    function play(S, p, c) {
       
      if (S.trick.length === 7) return R.play(S, p, c);
      TuteStock.play(S, p, c);
      S.known[p] = S.known[p].filter(x => x !== c);
      return -1;
    }
    const cost = (S,c) => R.value(S,c) + (su(c) === S.trump ? 6 : 0) + S.rank[rk(c)] / 20;
    const cheapest = (S,h) => h.reduce((a,b) => cost(S,b) < cost(S,a) ? b : a);
    const secure = (S,p) => S.trick.length === 7 ||
      S.trick.some(([q,c]) => q%2 === p%2 && su(c) === S.trump && rk(c) === 0);
    function quick(S,p) {
      const h = S.hand[p], n = S.trick.length;
      if (!n) return cheapest(S,h);
      const winner = R.winner(S);
      if (winner % 2 === p % 2) {
        const plain = h.filter(c => su(c) !== S.trump);
        if (plain.length && secure(S,p))
          return plain.reduce((a,b) => R.value(S,b) > R.value(S,a) ? b : a);
        return cheapest(S,plain.length ? plain : h);
      }
      const taking = h.filter(c => R.winner({...S,trick:[...S.trick,[p,c]]}) === p);
      if (taking.length && (n === 7 || S.trick.some(([,c]) => R.value(S,c)))) return cheapest(S,taking);
      return cheapest(S,h);
    }
    function choose(S,p,level) {
      const h = S.hand[p];
      if (h.length === 1) return h[0];
      if (!level) return any(h);
      if (level === 1) return cheapest(S,h);
      const first = quick(S,p);
      if (level === 2 || (secure(S,p) && R.winner(S) % 2 === p % 2)) return first;
       
       
      const fixed = S.known.map((a,q) => q === p ? h : a);
      const seen = new Set([...fixed.flat(), ...S.won.flat(), ...S.trick.map(x => x[1]), S.up]);
      const pool = range(40).map(c => suit(c)*13 + kk(c)).filter(c => !seen.has(c));
      const scores = h.map(c => c === first ? 0.1 : 0);
      for (let i=0; i<16; i++) {
        shuffle(pool);
        let at = 0;
        const hands = fixed.map((a,q) => a.concat(pool.slice(at, at += S.hand[q].length - a.length)));
        const stock = S.deck.length ? [S.up,...pool.slice(at)] : [];
        h.forEach((card,j) => {
          const U = twin({...S, hand:hands, deck:stock});
          play(U,p,card);
          while (U.phase === 'play') play(U,U.turn,quick(U,U.turn));
          scores[j] += R.score(U).cards[p%2];
        });
      }
      return h[scores.indexOf(Math.max(...scores))];
    }
    return {...R, play, choose};
  }

   
  function brStart(first, o = {}) {
    const S = bStart(first);
    S.g = 'brisca'; S.o = { target: o.target ?? 3, change: o.change ?? true }; S.known = [[], []];
    return S;
  }
   
  function brOffer(S, p) {
    if (!S.o.change || !S.deck.length || !S.pile[p].length) return -1;
    const c = suit(S.trump) * 10 + (PTS[kk(S.trump)] ? 6 : 1);
    return S.hand[p].includes(c) ? c : -1;
  }
  function brChange(S, p) {
    const c = brOffer(S, p); if (c < 0) return false;
    S.hand[p][S.hand[p].indexOf(c)] = S.trump;
    S.known[p] = S.known[p].filter((x) => x !== c).concat(S.trump);
    S.trump = S.deck[0] = c; return true;
  }
  function brPlay(S, p, c) { S.known[p] = S.known[p].filter((x) => x !== c); bPlay(S, p, c); }
  function brScore(S) {
    const points = S.pile.map((x) => bPts(x)), cards = S.pile.map((x) => x.length);
    const d = points[0] - points[1] || cards[0] - cards[1];
    return { points, cards, total: [+(d > 0), +(d < 0)] };
  }

   
  function tute() {
    const points = c => PTS[kk(c)], worth = (s,t) => s===t ? 40 : 20;
    function start(first,o={}) {
      const d=shuffle(range(40)), S={g:'tute',o:{size:o.size??8,target:o.target??1,double:o.double??121},
        first,lead:first,turn:first,hand:[[],[]],pile:[[],[]],known:[[],[]],songs:[[],[]],trick:[],can:false,tute:0};
      for (let i=0;i<S.o.size;i++) for (const p of [first,1-first]) S.hand[p].push(d.pop());
       
      if (S.hand.some(h=>sum(h,points)<=10)) return start(first,o);
      S.trump=d.pop(); S.deck=[S.trump,...d]; exchange(S);
      return S;
    }
     
    const changeCard = S => {
      const base=suit(S.trump)*10;
      return base+(points(S.trump)?6:S.pile.some(h=>h.includes(base+1))?3:1);
    };
    function exchange(S) {
      while (S.deck.length && STR[kk(S.trump)]>1) {
        const c=changeCard(S);
        const p=S.hand.findIndex(h=>h.includes(c)); if (p<0) break;
        S.hand[p][S.hand[p].indexOf(c)]=S.trump;
        S.known[p]=S.known[p].filter(x=>x!==c).concat(S.trump);
        S.deck[0]=S.trump=c;
      }
    }
    function follow(h,a,t,open) {
      if (a===undefined || open && suit(a)!==t) return h;
      const same=h.filter(c=>suit(c)===suit(a));
      if (open) return same.length?same:h;
      const win=(same.length?same:h).filter(c=>bBeats(a,c,t));
      return win.length?win:same.length?same:h;
    }
    const legal = S => follow(S.hand[S.turn],S.trick[0]?.[1],suit(S.trump),S.deck.length);
     
    function offer(h,songs,t) {
      for (const k of [9,8]) if (h.includes(k) && h.includes(k+10) && h.includes(k+20) && h.includes(k+30)) return k;
      let s=-1;
      for (const c of h) if (kk(c)===9 && h.includes(c-1) && !songs.includes(suit(c))) {
        s=suit(c); if (s===t) break;
      }
      return s;
    }
    const cante = S => S.can ? offer(S.hand[S.turn],S.songs[S.turn],suit(S.trump)) : -1;
    function cantes(S) {
      const s=cante(S), p=S.turn;
      if (s<0) return [];
      if (s>=8 || s===suit(S.trump)) return [s];
      return [s,...range(4).filter(t=>t!==s && !S.songs[p].includes(t) &&
        S.hand[p].includes(t*10+8) && S.hand[p].includes(t*10+9))];
    }
    function sing(S,s=cante(S)) {
      const p=S.turn; if (!cantes(S).includes(s)) return false;
      S.can=false;
      if (s>=8) S.tute=s;
      else {
        S.songs[p].push(s);
        for (const c of [s*10+8,s*10+9]) if (!S.known[p].includes(c)) S.known[p].push(c);
      }
      return true;
    }
    function collect(S) { const w=bCollect(S); S.can=!!S.deck.length; return w; }
    function draw(S) {
      S.can=false;
      return S.tute ? [] : TuteStock.draw(S,exchange);
    }
    function score(S) {
      const cards=S.pile.map(h=>sum(h,points)), songs=S.songs.map(h=>sum(h,s=>worth(s,suit(S.trump))));
      const last=[0,0], total=[0,0]; if (!S.tute) last[S.lead]=10;
      const pts=cards.map((v,p)=>v+songs[p]+last[p]), w=S.tute || pts[0]===pts[1]?S.lead:+(pts[1]>pts[0]);
      const forty=S.songs[w].includes(suit(S.trump));
      total[w]=S.tute || pts[w]>=S.o.double || forty && last[w] && pts[1-w]<70 ? 2 : 1;
      return {cards,songs,last,pts,total};
    }

     
    function exact(S,p,list,other) {
      const h=[S.hand[p],other], t=suit(S.trump), memo=new Int16Array(2<<(h[0].length+h[1].length));
      const mask=h.map(a=>(1<<a.length)-1);
      const replies=h.map((a,i)=>h[1-i].map(c=>{
        let same=0,win=0,trump=0;
        a.forEach((b,j)=>{ if (suit(b)===suit(c)) { same|=1<<j; if (bBeats(c,b,t)) win|=1<<j; }
          if (suit(b)===t) trump|=1<<j; });
        return [win,same,trump];
      }));
      function search(i) {
        const key=((mask[0]<<h[1].length)+mask[1])*2+i;
        if (memo[key]) return memo[key]-300;
        let best=-300;
        for (let j=0;j<h[i].length;j++) if (mask[i]>>j&1) best=Math.max(best,lead(i,j,best));
        memo[key]=best+300; return best;
      }
       
      function value(i,a,b) {
        const w=bBeats(a,b,t)?1-i:i;
        return (w? -1:1)*(2*(points(a)+points(b))+(mask[0]?search(w):21));
      }
      function lead(i,j,bound=-300) {
        const q=1-i, [win,same,trump]=replies[q][j], m=mask[q], moves=m&win || m&same || m&trump || m;
        mask[i]^=1<<j; let worst=300;
        for (let k=0;k<h[q].length;k++) if (moves>>k&1) {
          mask[q]^=1<<k; worst=Math.min(worst,(i?-1:1)*value(i,h[i][j],h[q][k])); mask[q]=m;
          if (worst<=bound) break;
        }
        mask[i]^=1<<j; return worst;
      }
      const scores=list.map(c=>{
        const j=h[0].indexOf(c);
        if (!S.trick.length) return lead(0,j);
        mask[0]^=1<<j; const v=value(1,S.trick[0][1],c); mask[0]^=1<<j; return v;
      });
      return list[scores.indexOf(Math.max(...scores))];
    }
    function quick(h,a,t,open,songs,keep) {
      let best=-Infinity, pick;
      for (const c of follow(h,a,t,open)) {
        const k=kk(c), tr=suit(c)===t;
        let v=-STR[k]-(tr?8:0);
        if (a!==undefined && bBeats(a,c,t)) v+=tr && suit(a)!==t && !points(a)?0:24;
        if (open && keep && k>=8 && !songs.includes(suit(c))) v-=h.includes(c^1)?30:5;
        if (v>best) { best=v; pick=c; }
      }
      return pick;
    }
     
    function roll(S,p,c,other,d,t) {
      const h=[S.hand[p].slice(),other.slice()], songs=[S.songs[p].slice(),S.songs[1-p].slice()];
      let a=S.trick[0]?.[1], i=0, n=d.length, net=0, up=S.trump;
      let twoGone=S.pile.some(x=>x.includes(t*10+1));
      function take(j) {
        const x=--n?d[n]:up;
        if (n && points(up) && x===t*10+6) {
          h[j].push(up); up=x;
          const low=t*10+(twoGone?3:1);
          for (const hand of h) if (hand.includes(low)) { hand[hand.indexOf(low)]=up; up=low; }
        } else if (n && !points(up) && STR[kk(up)]>1 && x===t*10+(twoGone?3:1)) {
          h[j].push(up); up=x;
        } else h[j].push(x);
      }
      for (;;) {
        h[i].splice(h[i].indexOf(c),1);
        if (a===undefined) { a=c; i=1-i; }
        else {
          if (!bBeats(a,c,t)) i=1-i;
          const sign=i?-1:1;
          if (a===t*10+1 || c===t*10+1) twoGone=true;
          net+=sign*(points(a)+points(c)); a=undefined;
          if (!h[i].length) return net+10*sign;
          if (n) {
            const s=offer(h[i],songs[i],t);
            if (s>=8) return sign*200;
            if (s>=0) { songs[i].push(s); net+=sign*worth(s,t); }
            take(i); take(1-i);
          }
        }
        c=quick(h[i],a,t,n,songs[i],!i);
      }
    }
    function choose(S,p,level) {
      const list=legal(S), t=suit(S.trump);
      if (list.length===1) return list[0];
      if (level===1) return bEasy(list,S.trick.length?S.trick[0][1]:-1,t,BASE);
      if (level===2) return quick(S.hand[p],S.trick[0]?.[1],t,S.deck.length,S.songs[p],false);
      const known=S.known[1-p], seen=new Set([...S.hand[p],...S.pile.flat(),...known,...S.trick.map(x=>x[1])]);
      if (S.deck.length) seen.add(S.trump);
      const unseen=range(40).filter(c=>!seen.has(c));
      if (!S.deck.length) return exact(S,p,list,known.concat(unseen));
       
      const change=changeCard(S);
      const scores=list.map(()=>0), n=S.deck.length-1;
      for (let k=0;k<(level===4?84:28);k++) {
        shuffle(unseen);
        const j=STR[kk(S.trump)]>1 ? unseen.indexOf(change) : -1;
        if (j>=n) { const i=Math.floor(rand()*n); [unseen[i],unseen[j]]=[unseen[j],unseen[i]]; }
        const d=[S.trump,...unseen.slice(0,n)], other=known.concat(unseen.slice(n));
        list.forEach((c,j)=>scores[j]+=roll(S,p,c,other,d,t));
      }
      return list[scores.indexOf(Math.max(...scores))];
    }
    return {start,legal,play:brPlay,beats:bBeats,collect,draw,exchange,cante,cantes,sing,points,over:S=>!!S.tute || bOver(S),score,choose};
  }

   
   
   
   
  const VAL = (c, o = opt) => (o?.vals || VALS)[kk(c)], CVALS = [1, 2, 3, 4, 5, 6, 7, 9, 8, 10];
  const KEEP = 0.5;  
   
 
   
   
   
  const SOPT = { target: 11, reBello: false, napola: false, ace: 0, settanta: false };
  function sStart(first, o = {}) {
    let S;
    do {
      const d = shuffle(range(40)); S = { g: 'scopa', o: { ...SOPT, ...o }, hand: [[], []], pile: [[], []], table: [], deck: d, scope: [0, 0], sweeps: [[], []], last: -1, first, turn: first };
      for (let i = 0; i < 3; i++) for (const p of [first, 1 - first]) S.hand[p].push(d.pop());
      for (let i = 0; i < 4; i++) S.table.push(d.pop());
    } while (!o.fifteen && S.table.filter((c) => kk(c) === 9).length >= 3);
    return S;
  }
  const aceSweep = (S, m) => S.o?.ace === 2 && kk(m.c) === 0 && m.take.length === S.table.length && !S.table.some((t) => kk(t) === 0);
   
  function sPlay(S, p, m) {
    const ace = m.take.length && aceSweep(S, m);
    S.hand[p].splice(S.hand[p].indexOf(m.c), 1); S.turn = 1 - p;
    if (!m.take.length) { S.table.push(m.c); return false; }
    S.table = S.table.filter((t) => !m.take.includes(t)); S.pile[p].push(m.c, ...m.take); S.last = p;
    if (ace || S.table.length || (!S.deck.length && !S.hand[0].length && !S.hand[1].length)) return false;
    S.scope[p]++; S.sweeps[p].push(m.c); return true;
  }
   
  function sDeal(S) { const out = []; for (let i = 0; i < 3; i++) for (const p of [S.first, 1 - S.first]) { const c = S.deck.pop(); S.hand[p].push(c); out.push([p, c]); } return out; }
  const sEmpty = (S) => !S.hand[0].length && !S.hand[1].length;
   
  function esStart(first, o = {}) {
    const S = sStart(first, { target: o.target ?? 21, setenta: o.setenta ?? 0, fifteen: true });
    S.g = 'escoba';
    const n = sum(S.table, (c) => VAL(c, S.o)), dealer = 1 - first;
    if (n === 15 || n === 30) {
      S.scope[dealer] = n / 15; S.sweeps[dealer] = S.table.slice(0, n / 15);
      S.pile[dealer] = S.table.splice(0); S.last = dealer;
    }
    return S;
  }
  function esScore(S) {
    const result = sScore(S), { r, row } = result;
    if (S.o.setenta) return result;  
    const old = row.prim; delete row.prim; delete r.prim;
    r.sevens = S.pile.map((x) => x.filter((c) => kk(c) === 6).length);
    row.sevens = r.sevens.map((n, p) => +(n > r.sevens[1 - p]));
    result.total = result.total.map((n, p) => n - old[p] + row.sevens[p]);
    return result;
  }
   
  function esExact(S, p) {
    if (sEmpty(S)) { sSweepUp(S); const t = (S.o.fifteen ? esScore(S) : sScore(S)).total; return t[p] - t[1 - p]; }
    const values = sMoves(S, S.turn).map((m) => { const T = twin(S); sPlay(T, T.turn, m); return esExact(T, p); });
    return S.turn === p ? Math.max(...values) : Math.min(...values);
  }

   
   
   
   
   
   
   
  const COPT = { target: 21, vals: CVALS };
  function cStart(first, o = {}) {
    const d = shuffle(range(40));
    return { g: 'chkobba', o: { ...COPT, ...o, vals: CVALS }, hand: [[], []], pile: [[], []], table: [], deck: d, scope: [0, 0], sweeps: [[], []], last: -1, first, turn: first, open: d.pop() };
  }
   
 
  function cOpen(S, keep) {
    const f = S.first, d = S.deck; (keep ? S.hand[f] : S.table).push(S.open); S.open = -1;
    for (let i = 0; i < 3; i++) for (const p of [f, 1 - f]) if (S.hand[p].length < 3) S.hand[p].push(d.pop());
    while (S.table.length < 4) S.table.push(d.pop());
    const n = {}; for (const c of S.table) n[VAL(c, S.o)] = (n[VAL(c, S.o)] || 0) + 1;
    if (Math.max(...Object.values(n)) >= 3) Object.assign(S, cStart(f, S.o));
  }
   
  const cOpenChoose = (S, p, level) => (judge(S.o), W[S.open] >= (level === 1 ? rand() : 0.25));
  function cScore(S) {
    const most = (a, b) => (a > b ? [1, 0] : b > a ? [0, 1] : [0, 0]), P = S.pile, n = (x, k) => x.filter((c) => kk(c) === k).length;
    const r = { cards: P.map((x) => x.length), coins: P.map((x) => x.filter((c) => suit(c) === 3).length), sevens: P.map((x) => n(x, 6)), sixes: P.map((x) => n(x, 5)) };
    const row = { cards: most(...r.cards), coins: most(...r.coins), sette: P.map((x) => +x.includes(SETTE)), barmila: r.sevens[0] !== r.sevens[1] ? most(...r.sevens) : most(...r.sixes), scope: S.scope.slice() };
    return { r, row, total: [0, 1].map((p) => Object.values(row).reduce((t, v) => t + v[p], 0)) };
  }

   
   
  let opt = null, W = [];  
  const judge = (o) => { if (o !== opt) { opt = o; W = range(40).map(WORTH); } };
  const WORTH = (c) => 0.055 + (suit(c) === 3 ? 0.2 : 0) + (c === SETTE ? 1 : 0) + (opt.fifteen && !opt.setenta ? (kk(c) === 6 ? 0.4 : 0) : [0.06, 0, 0, 0, 0, 0.12, 0.3, 0, 0, 0][kk(c)]) + (opt.reBello && c === RE_BELLO ? 1 : 0) + (opt.napola && c >= 30 && c <= 32 ? 0.35 : 0) + (opt.settanta && kk(c) === 6 ? 0.1 : 0);
  const gain = (S, m) => (m.take.length ? W[m.c] + sum(m.take, (c) => W[c]) + (m.take.length === S.table.length && !aceSweep(S, m) && !(S.deck.length === 0 && S.hand[0].length + S.hand[1].length === 1) ? 1 : 0) : 0);
   
  const tally = (cards) => { const n = new Array(16).fill(0); n[0] = cards.length; for (const c of cards) n[VAL(c)]++; return n; };
   
  function chance(unseen, h, v) {
    const n = unseen[0], k = v > 0 && unseen[v]; if (!k || !h) return 0; if (n - k < h) return 1;
    let q = 1; for (let i = 0; i < h; i++) q *= (n - k - i) / (n - i); return 1 - q;
  }
   
 
  function danger(table, unseen, h, last) {
    if (!table.length || !h) return 0;
    const need = (v) => opt.fifteen ? 15 - v : v, all = need(sum(table, VAL)), sweep = all <= 10 && !last ? chance(unseen, h, all) : 0;
    let worst = 0; for (const t of table) worst = Math.max(worst, W[t] * chance(unseen, h, need(VAL(t))));
    if (opt.ace && !table.some((t) => kk(t) === 0)) worst = Math.max(worst, sum(table, (c) => W[c]) * chance(unseen, h, 1));  
    return sweep * 1.05 + worst * 0.75;
  }
  const sUnseen = (S, p) => { const seen = new Set([...S.hand[p], ...S.table, ...S.pile[0], ...S.pile[1]]); return range(40).filter((c) => !seen.has(c)); };
   
  function sQuick(S, p, m, unseen) {
    const after = m.take.length ? S.table.filter((t) => !m.take.includes(t)) : [...S.table, m.c], h = S.hand[1 - p].length, last = !S.deck.length && h <= 1 && S.hand[p].length <= 1;
    return gain(S, m) - (m.take.length ? 0 : W[m.c] * 0.3 + (m.c === SETTE ? 0.6 : 0)) - danger(after, unseen, h, last);
  }
   
 
  function sEasy(S, M) {
    const seen = M.filter((m) => m.take.length < 3 || m.take.length === S.table.length || rand() < 0.5), L = seen.some((m) => m.take.length) ? seen.filter((m) => m.take.length) : M;
    let best = null, bv = -Infinity;
    for (const m of L) { const v = (m.take.length ? gain(S, m) : -W[m.c]) + rand() * 0.4; if (v > bv) { bv = v; best = m; } }
    return best;
  }
   
  function sChoose(S, p, level) {
    judge(S.o || SOPT); const M = sMoves(S, p), unseen = sUnseen(S, p), un = tally(unseen);
    if (M.length === 1) return M[0];
    if (level===0) {
       
      const most=Math.max(...M.map(m=>m.take.length));
      return any(M.filter(m=>m.take.length===most));
    }
    if (level === 1) return sEasy(S, M);
    const quick = M.map((m) => sQuick(S, p, m, un));
    if (level === 2) return M[quick.indexOf(Math.max(...quick))];
     
     
    const o = 1 - p, h = S.hand[o].length;
    if ((opt.fifteen || level===4) && !S.deck.length) {
      const hand = S.hand.slice(); hand[o] = unseen;
      const values = M.map((m) => { const T = twin({ ...S, hand }); sPlay(T, p, m); return esExact(T, p); });
      return M[values.indexOf(Math.max(...values))];
    }
    const guesses = Array.from({ length: opt.fifteen ? (level===4?96:32) : level===4 ? 180 : 90 }, () => shuffle(unseen.slice()).slice(0, h));
    const all = tally(unseen.concat(S.hand[p]));
    let best = M[0], bv = -Infinity;
    M.forEach((m, i) => {
      let v = 0;
      for (const hand of guesses) {
        const T = { ...S, hand: [], deck: { length: S.deck.length }, table: S.table.slice(), pile: [[], []], scope: [0, 0], sweeps: [[], []] };
        T.hand[p] = S.hand[p].slice(); T.hand[o] = hand.slice(); const mine = gain(T, m); sPlay(T, p, m);
        if (!T.hand[o].length) { v += mine; continue; }
         
        const left = all.slice(); left[0] -= h + 1; left[VAL(m.c)]--; for (const c of hand) left[VAL(c)]--;
        let worst = -Infinity, reply = null;
        for (const r of sMoves(T, o)) { const x = sQuick(T, o, r, left); if (x > worst) { worst = x; reply = r; } }
        const back = gain(T, reply); sPlay(T, o, reply);
        let next = 0; if (T.hand[p].length) for (const r of sMoves(T, p)) next = Math.max(next, gain(T, r));
        v += mine - back + next * KEEP;
      }
      v = v / guesses.length + quick[i] * 0.05;
      if (v > bv) { bv = v; best = m; }
    });
    return best;
  }

   
   
   
   
   
   
  const TOPT = { target: 21, accusi: false, show: true };
  function tSets(h, drawn) {
    const sets = [];
    for (let s=0; s<4; s++) {
      const a = [0,1,2].map(k=>s*10+k);
      if (a.every(c=>h.includes(c))) sets.push(a);
    }
    for (let k=0; k<3; k++) {
      const a = h.filter(c=>kk(c)===k);
      if (a.length>=3) sets.push(a);
    }
    return drawn == null ? sets : sets.filter(a=>a.includes(drawn));
  }
  const tAccusi = h => sum(tSets(h),a=>a.length);
  function tDeclare(S,p,c) {
    for (const cards of tSets(S.hand[p],c)) {
      S.acc[p] += cards.length;
      (S.declarations ?? (S.declarations = [])).push({p,cards});
      for (const x of cards) if (!S.seen[p].includes(x)) S.seen[p].push(x);
    }
  }
  function tStart(first, o = {}) {
    const d = shuffle(range(40)), S = { g: 'tressette', o: { ...TOPT, ...o }, hand: [[], []], pile: [[], []], trick: [], first, lead: first, turn: first, deck: [], seen: [[], []], gone: [[0, 0, 0, 0], [0, 0, 0, 0]], last: -1, acc: [0, 0] };
    if (o.hr) {
      S.o.target = o.target ?? 41;
      S.o.show = true;
      for (let round=0; round<2; round++) for (const p of [first,1-first])
        for (let i=0; i<5; i++) S.hand[p].push(d.pop());
      S.deck = d;
      return S;
    }
    for (let i = 0; i < 10; i++) for (const p of [first, 1 - first]) S.hand[p].push(d.pop());
    S.deck = d; if (S.o.accusi) for (const p of [first,1-first]) tDeclare(S,p);
    return S;
  }
   

  function tPlay(S, p, c) {
    if (S.o.hr) {
      if (p !== S.turn || S.trick.length === 2 || !tLegal(S,p).includes(c)) return false;
      if (S.o.accusi && !S.pile[0].length && !S.pile[1].length) tDeclare(S,p);
    }
    S.hand[p].splice(S.hand[p].indexOf(c), 1); S.seen[p] = S.seen[p].filter((x) => x !== c);
    if (S.trick.length && suit(c) !== suit(S.trick[0][1])) S.gone[p][suit(S.trick[0][1])] = 1;  
    S.trick.push([p, c]); S.turn = 1 - p;
  }
  const tWinner = (S) => { const [[p1, a], [p2, b]] = S.trick; return suit(b) === suit(a) && TSTR[kk(b)] > TSTR[kk(a)] ? p2 : p1; };
  function tCollect(S) { const w = tWinner(S); S.pile[w].push(S.trick[0][1], S.trick[1][1]); S.trick = []; S.lead = S.turn = w; if (!S.hand[0].length && !S.hand[1].length && !S.deck.length) S.last = w; return w; }
   
  function tDraw(S) {
    const out = [];
    if (S.deck.length) for (const p of [S.lead, 1 - S.lead]) { const c = S.deck.pop(); S.hand[p].push(c); if (S.o.show) S.seen[p].push(c); else S.gone[p] = [0, 0, 0, 0]; if (!S.o.hr && S.o.accusi && kk(c)<3) tDeclare(S,p,c); out.push([p, c]); }
    return out;
  }
  const tOver = (S) => !S.trick.length && !S.deck.length && !S.hand[0].length && !S.hand[1].length;


   
  const tGone = (S) => { const out = [0, 0, 0, 0]; for (const x of S.pile) for (const c of x) out[suit(c)] |= 1 << TSTR[c % 10]; return out; };
   
 
  const tUp = [0, 0, 0, 0];
  function tCard(h, a, gone, noise, sets) {
    const n = h.length, led = a < 0 ? -1 : suit(a); let best = -1, bv = -Infinity, must = false;
    if (a < 0) { for (let s = 0; s < 4; s++) tUp[s] = gone[s]; for (let i = 0; i < n; i++) tUp[suit(h[i])] |= 1 << TSTR[h[i] % 10]; }
    else for (let i = 0; i < n; i++) if (suit(h[i]) === led) { must = true; break; }
    for (let i = 0; i < n; i++) {
      const c = h[i], s = suit(c), k = c % 10, r = TSTR[k]; let v;
      if (must && s !== led) continue;
      if (a < 0) v = tUp[s] >> r + 1 === 1023 >> r + 1 ? 2 + TTHIRD[k] : -TTHIRD[k] * 1.2 - r * 0.12;  
      else {
        const win = s === led && r > TSTR[a % 10], pts = TTHIRD[a % 10] + TTHIRD[k];
        v = win ? pts + 0.6 - r * 0.06 : -pts - r * 0.05;
      }
      if (sets && k < 3 && h.some((x) => x !== c && kk(x) < 3 && (kk(x) === k || suit(x) === s))) v -= 0.7;
      if (noise) v += rand() * noise;
      if (v > bv) { bv = v; best = c; }
    }
    return best;
  }
  const tQuick = (S, p) => tCard(S.hand[p], S.trick.length ? S.trick[0][1] : -1, tGone(S), 0, !S.o.hr && S.o.accusi && S.deck.length);
   
  const tEasy = (S, p) => tCard(S.hand[p], S.trick.length ? S.trick[0][1] : -1, [0, 0, 0, 0], 3);
   
  function tGuess(S, p) {
    const o = 1 - p, known = new Set([...S.hand[p], ...S.pile[0], ...S.pile[1], ...S.trick.map((x) => x[1]), ...S.seen[o]]);
    const u = range(40).filter((c) => !known.has(c));
    return () => {
      shuffle(u); const other = S.seen[o].slice(), deck = [], full = S.hand[o].length;
      for (const c of u) (other.length < full && !S.gone[o][suit(c)] ? other : deck).push(c);
      while (other.length < full) other.push(deck.pop());
      const hand = []; hand[p] = S.hand[p]; hand[o] = other; return { ...S, hand, deck };
    };
  }
   
  function tRoll(W, p, c, before) {
    const hand = [W.hand[0].slice(), W.hand[1].slice()], deck = W.deck.slice(), gone = before.slice(), sets = !W.o.hr && W.o.accusi;
    let q = p, a = W.trick.length ? W.trick[0][1] : -1, net = 0;
    for (;;) {
      hand[q].splice(hand[q].indexOf(c), 1);
      if (a < 0) { a = c; q = 1 - q; }
      else {
        if (suit(c) !== suit(a) || TSTR[c % 10] < TSTR[a % 10]) q = 1 - q;
        const v = TTHIRD[a % 10] + TTHIRD[c % 10]; net += q === p ? v : -v;
        gone[suit(a)] |= 1 << TSTR[a % 10]; gone[suit(c)] |= 1 << TSTR[c % 10]; a = -1;
        if (deck.length) for (const o of [q, 1 - q]) {
          const d = deck.pop(); hand[o].push(d);
          if (sets && kk(d) < 3) for (const x of tSets(hand[o], d)) net += o === p ? 3 * x.length : -3 * x.length;
        }
        else if (!hand[q].length) return net + (q === p ? 3 : -3);
      }
      c = tCard(hand[q], a, gone, 0.6, sets && deck.length);
    }
  }
  function tExact(T, p) {
    if (T.trick.length === 2) { const U = twin(T); tCollect(U); return tExact(U, p); }
    if (!T.hand[T.turn].length) return tThirds(T, p) - tThirds(T, 1 - p);
    const me = T.turn === p; let best = me ? -Infinity : Infinity;
    for (const c of tLegal(T, T.turn)) { const U = twin(T); tPlay(U, T.turn, c); const v = tExact(U, p); best = me ? Math.max(best, v) : Math.min(best, v); }
    return best;
  }
  function tChoose(S, p, level) {
    const L = tLegal(S, p); if (L.length === 1) return L[0];
    if (S.o.hr && level === 1) {
      const cost = c => 10*TTHIRD[kk(c)]+TSTR[kk(c)];
      return L.reduce((a,b) => cost(a) <= cost(b) ? a : b);
    }
    if (level < 3) return level === 1 ? tEasy(S, p) : tQuick(S, p);
    const deal = tGuess(S, p), M = lead(L, tQuick(S, p)), gone = tGone(S);
    if (S.deck.length || S.hand[0].length + S.hand[1].length > (level===4 ? 10 : 8)) return M[race(M.length, deal, (W, i) => tRoll(W, p, M[i], gone), level===4 ? 256 : 96)];
    const v = M.map((c) => { const T = twin(deal()); tPlay(T, p, c); return tExact(T, p); });
    return M[v.indexOf(Math.max(...v))];
  }

   
   
   
   
   
  const su = (c) => Math.floor(c / 13), rk = (c) => c % 13, J = 10;
  const PF = {
     
    pisti: { hand: 4, worth: (c) => (rk(c) === J || rk(c) === 0 ? 1 : 0) + (c === 27 ? 2 : 0) + (c === 48 ? 3 : 0) },
     
    xeri: { hand: 6, worth: (c) => (rk(c) === 0 || rk(c) >= 9 ? 1 : 0) + (c === 48 || c === 27 ? 1 : 0) },
  };
  const FOPT = { pisti: { players: 4, target: 151, jackPisti: 20 }, xeri: { target: 151, jackXeri: 20, lastNo: false } };
  const FW = { pisti: range(52).map(PF.pisti.worth), xeri: range(52).map(PF.xeri.worth) };
  function fStart(game, first, o = {}) {
    const C = PF[game], top = (t) => t[t.length - 1];
    for (;;) {
      const S = { g: game, o: { ...FOPT[game], ...o }, hand: [[], []], pile: [[], []], table: [], down: 0, hid: [], bottom: -1, deck: shuffle(range(52)), scope: [0, 0], bonus: [0, 0], sweeps: [[], []], last: -1, first, turn: first };
      const hands = () => { for (let i = 0; i < C.hand; i++) for (const p of [first, 1 - first]) S.hand[p].push(S.deck.pop()); };
      if (game === 'pisti') {
         
        if (rk(S.deck[0]) === J) { const i = S.deck.findIndex((c) => rk(c) !== J); [S.deck[0], S.deck[i]] = [S.deck[i], S.deck[0]]; }
        S.bottom = S.deck[0];
         
         
        for (let i = 0; i < 4; i++) S.table.push(S.deck.pop());
        S.down = 3; while (rk(top(S.table)) === J && S.down > 0) { S.table.push(S.table.splice(S.down - 1, 1)[0]); S.down--; }
        if (rk(top(S.table)) === J) continue;
        S.hid = S.table.slice(0, S.down);
        S.n = S.o.players === 4 ? 4 : 2;
        S.hand = range(S.n).map(()=>[]);
        fDeal(S); return S;
      }
       
       
      hands();
      for (;;) {
        for (let i = 0; i < 4; i++) S.table.push(S.deck.pop());
        if (rk(S.table[3]) !== J && rk(S.table[3]) !== rk(S.table[2])) return S;
        S.deck.push(...S.table.splice(0)); shuffle(S.deck);
      }
    }
  }
  const fTakes = (S, c) => (S.table.length && (rk(c) === J || rk(c) === rk(S.table[S.table.length - 1])) ? [S.table.slice()] : []);
  const fMoves = (S, p) => S.hand[p].map((c) => ({ c, take: fTakes(S, c)[0] || [] }));
   
 
  function fBonus(S, c) {
    const t = S.table; if (t.length !== 1 || rk(c) !== rk(t[0])) return 0;
    if (!S.deck.length && sum(S.hand,h=>h.length)===1 && (S.g === 'pisti' || S.o.lastNo)) return 0;
    return rk(c) === J ? (S.g === 'pisti' ? S.o.jackPisti : S.o.jackXeri) || 20 : 10;
  }
   
  function fPlay(S, p, m) {
    const b = m.take.length ? fBonus(S, m.c) : 0;
    S.hand[p].splice(S.hand[p].indexOf(m.c), 1); S.turn = (p+1)%S.hand.length;
    if (!m.take.length) { S.table.push(m.c); return false; }
    p %= 2;
    if (S.down) S.peek = p;
    S.pile[p].push(m.c, ...S.table); S.table = []; S.down = 0; S.last = p;
    if (!b) return false;
    S.scope[p]++; S.bonus[p] += b; S.sweeps[p].push(m.c); return true;
  }
  function fDeal(S) {
    const out = [], n=S.hand.length;
    for (let i=0; i<PF[S.g].hand*n; i++) {
      const p=(S.first+i)%n, c=S.deck.pop();
      S.hand[p].push(c); out.push([p,c]);
    }
    return out;
  }
  function fSweepUp(S) { const left = S.table.splice(0); if (S.last >= 0) S.pile[S.last].push(...left); S.down = 0; return left; }
  function fScore(S) {
    const W = FW[S.g], n = S.pile.map((x) => x.length), most = n[0] > n[1] ? [3, 0] : n[1] > n[0] ? [0, 3] : [0, 0];
    const row = { cards: most, points: S.pile.map((x) => sum(x, (c) => W[c])), scope: S.bonus.slice() };
    return { r: { cards: n }, row, total: [0, 1].map((p) => row.cards[p] + row.points[p] + row.scope[p]) };
  }
  const fCopy = (S) => ({ ...S, hid: S.hid.slice(), hand: [S.hand[0].slice(), S.hand[1].slice()], pile: [S.pile[0].slice(), S.pile[1].slice()], table: S.table.slice(), deck: S.deck.slice(), scope: S.scope.slice(), bonus: S.bonus.slice(), sweeps: [S.sweeps[0].slice(), S.sweeps[1].slice()] });
   
  function fUnseen(S, p) {
    const seen = new Array(52).fill(false), out = [];
    for (const c of S.hand[p]) seen[c] = true;
    for (const x of S.pile) for (const c of x) seen[c] = true;
    for (let i = S.down; i < S.table.length; i++) seen[S.table[i]] = true;
    if (S.bottom >= 0) seen[S.bottom] = true;
    if (S.peek !== p%2) for (const c of S.hid) seen[c] = false;
    for (let c = 0; c < 52; c++) if (!seen[c]) out.push(c);
    return out;
  }
  const rankCount = (cards) => { const n = new Array(13).fill(0); for (const c of cards) n[rk(c)]++; return n; };
   
 
  function fQuick(S, p, m, un, u) {
    const W = FW[S.g], h = S.hand[(p+1)%S.hand.length].length, t = S.table, pts = sum(t.slice(S.down), (c) => W[c]) + W[m.c];
    if (m.take.length) { const b = fBonus(S, m.c); return pts + (t.length + 1) * 0.12 + b - (rk(m.c) === J && t.length < 3 && !b ? 1.2 : 0); }
    const risk = (k) => (h && u ? 1 - Math.pow(1 - Math.min(1, k / u), h) : 0), jack = rk(m.c) === J, same = un[rk(m.c)];
    const lone = t.length ? 0 : risk(same) * (jack ? (S.g === 'pisti' ? S.o.jackPisti : S.o.jackXeri) || 20 : 10);
    return -(pts + (t.length + 1) * 0.12) * Math.min(1, risk(same) + (jack ? 0 : risk(un[J]))) - lone - W[m.c] * 0.3 - (jack ? 1.5 : 0);
  }
   
  function fPolicy(S, p) {
    const M = fMoves(S, p); if (M.length === 1) return M[0];
    const unseen = fUnseen(S, p), un = rankCount(unseen); let best = M[0], bv = -Infinity;
    for (const m of M) { const v = fQuick(S, p, m, un, unseen.length); if (v > bv) { bv = v; best = m; } }
    return best;
  }
   
  function fSample(S, p, unseen) {
    const o = 1-p, T = fCopy(masked(S,o)), pool = shuffle(unseen.slice());
    const bottom = S.bottom >= 0 && !S.deck.length && o !== S.first &&
      !S.table.includes(S.bottom) && !S.pile.some(pile => pile.includes(S.bottom));
     
    let k = S.peek === p ? 0 : S.hid.length;
    if (k) T.hid = pool.slice(0,k);
    for (const x of [T.table, ...T.pile]) for (let i=0; i<x.length; i++) {
      const j = S.hid.indexOf(x[i]);
      if (j >= 0) x[i] = T.hid[j];
    }
    T.hand[o] = pool.slice(k, k + S.hand[o].length - Number(bottom));
    k += T.hand[o].length;
    if (bottom) T.hand[o].push(S.bottom);
    T.deck = pool.slice(k);
    if (S.deck.length && S.bottom >= 0) T.deck.unshift(S.bottom);
    return T;
  }
  const fLead = (T, p) => { fSweepUp(T); const t = fScore(T).total; return t[p] - t[1 - p]; };
   
  function fRoll(T, p) {
    for (;;) { if (sEmpty(T)) { if (!T.deck.length) break; fDeal(T); } const q = T.turn; fPlay(T, q, fPolicy(T, q)); }
    return fLead(T, p);
  }
   
 
  function fExact(S, p, a, b) {
    if (sEmpty(S)) return fLead(fCopy(S), p);
    const q = S.turn, W = FW[S.g], tried = new Set(); let best = q === p ? -Infinity : Infinity;
    for (const c of S.hand[q]) {
      const key = rk(c) * 8 + W[c]; if (tried.has(key)) continue; tried.add(key);
      const T = fCopy(S); fPlay(T, q, { c, take: fTakes(T, c)[0] || [] }); const v = fExact(T, p, a, b);
      if (q === p) { best = Math.max(best, v); a = Math.max(a, v); } else { best = Math.min(best, v); b = Math.min(b, v); }
      if (a >= b) break;
    }
    return best;
  }
   
 
  function fEasy(S, M) {
    const W = FW[S.g], n = S.table.length, pts = sum(S.table.slice(S.down), (c) => W[c]); let best = null, bv = -Infinity;
    for (const m of M) {
      const jack = rk(m.c) === J, b = m.take.length ? fBonus(S, m.c) : 0;
      const v = (m.take.length ? (jack && !b ? pts + n * 0.4 - 1 : 9 + b) : -W[m.c] - (jack ? 4 : 0)) + rand() * 3;
      if (v > bv) { bv = v; best = m; }
    }
    return best;
  }
  const FCFG = { guesses: 0, exact: true, blend: 0 };
  function fChoose(S, p, level) {
    const M = fMoves(S, p); if (M.length === 1) return M[0];
    if (level === 1) return fEasy(S, M);
    if (level < 3) {  
      const seen = new Set([...S.hand[p], ...S.table.slice(S.down), ...(S.bottom >= 0 && S.deck.length ? [S.bottom] : [])]), unseen = range(52).filter((c) => !seen.has(c));
      const un = rankCount(unseen), v = M.map((m) => fQuick(S, p, m, un, unseen.length)); return M[v.indexOf(Math.max(...v))];
    }
     
     
    if (S.n===4) return fPolicy(S,p);
    const unseen = fUnseen(S, p), un = rankCount(unseen), t = M.map((m) => FCFG.blend * fQuick(S, p, m, un, unseen.length));
    if (!S.deck.length && FCFG.exact) {  
      for (let k = 0; k < (S.hid.length ? 12 : 1); k++) { const D = fSample(S, p, unseen); M.forEach((m, i) => { const T = fCopy(D); fPlay(T, p, m); t[i] += fExact(T, p, -Infinity, Infinity) / 12; }); }
    } else if (FCFG.guesses) { for (let k = 0; k < FCFG.guesses; k++) { const D = fSample(S, p, unseen); M.forEach((m, i) => { const T = fCopy(D); fPlay(T, p, m); t[i] += fRoll(T, p) / FCFG.guesses; }); } }
    else return fPolicy(S, p);
    return M[t.indexOf(Math.max(...t))];
  }
   
  const dsu = c => c < 36 ? Math.floor(c / 9) : Math.floor((c-36)/4);
  const dk = c => c < 36 ? c % 9 : c % 4 - 4;
  const dLow = S => S.o.pack === 52 ? 36 + S.ts*4 : S.ts*9 + (S.o.pack === 24 ? 3 : 0);
  const dBeats = (d, a, ts) => dsu(d) === dsu(a) ? dk(d) > dk(a) : dsu(d) === ts;
  const dCards = S => S.table.flat().filter(c => c >= 0);
  const dDef = S => S.def ?? 1-S.att;
  const dMax = S => S.o.five && !S.round ? 5 : 6;
   
  function dNext(S, seat) {
    const n = S.hand.length;
    for (let i=1; i<=n; i++) {
      const slot = (seat+i)%n;
      if (S.hand[slot].length) return [slot,slot];
      if (S.o.pairs) return [(slot+2)%4,slot];
    }
    return [seat,seat];
  }
  function dStart(first, options = {}) {
    const o = {swap:true, players:2, pack:36, ...options};
    if (o.players !== 4) o.pairs = false;
    if (o.players > 4 && o.pack === 24) o.pack = 36;
    const d = shuffle(range(o.pack === 52 ? 52 : 36).filter(c=>o.pack !== 24 || dk(c)>=3));
    const seats = range(o.players);
    const S = {g:'durak', o, hand:seats.map(()=>[]), deck:d, trump:d[0], ts:dsu(d[0]),
      table:[], out:[], phase:'attack', round:0, six:-1, swapped:-1, known:seats.map(()=>[]), res:null};
    for (let i=0; i<6; i++) for (const p of seats) S.hand[p].push(d.pop());
    if (!d.length) S.known.at(-1).push(S.trump);
    if (first < 0 || first >= o.players) {
      const low = S.hand.map(h=>Math.min(99,...h.filter(c=>dsu(c)===S.ts).map(dk)));
      first = Math.min(...low)===99 ? Math.floor(rand()*o.players) : low.indexOf(Math.min(...low));
    }
    S.first = S.att = S.turn = first;
    S.def = S.slot = (first+1)%o.players;
    S.limit = dMax(S);
    S.six = S.hand.findIndex(h=>h.includes(dLow(S)));
    dSwap(S);
    return S;
  }
  function dSwap(S) {
    const six = dLow(S);
    if (!S.o.swap || S.six < 0 || S.trump === six || !S.deck.length || S.deck[0] !== S.trump || !S.hand[S.six].includes(six)) return;
    const h = S.hand[S.six]; h[h.indexOf(six)] = S.trump; S.known[S.six].push(S.trump); S.deck[0] = six; S.trump = six; S.swapped = S.six;
  }
  function dMoves(S) {
    if (S.res != null) return [];
    const h = S.hand[S.turn];
    if (S.phase === 'defend') {
      const open = S.table.filter(pair=>pair[1]<0), moves = [];
      for (const [a] of open) for (const c of h) if (dBeats(c,a,S.ts))
        moves.push(open.length===1 ? {c} : {c,against:a});
      if (S.o.transfer && open.length===S.table.length) {
        const [q] = dNext(S,S.slot ?? S.turn);
        const capacity = q===S.turn ? 0 : Math.min(dMax(S),S.hand[q].length);
        for (const c of h) if (dk(c)===dk(open[0][0])) {
          if (capacity>open.length) moves.push({c,pass:true});
          if (capacity>=open.length && S.o.ticket && dsu(c)===S.ts && S.shown!==c) moves.push({c,show:true});
        }
      }
      return [...moves,{take:true}];
    }
    if (!S.table.length) return h.map(c=>({c}));
    const ranks = new Set(dCards(S).map(dk));
    const add = S.table.length < S.limit && (S.phase!=='throw' || S.o.after!==false);
    return [...(add ? h.filter(c=>ranks.has(dk(c))).map(c=>({c})) : []),{done:true}];
  }
  function dPlay(S,m) {
    const p = S.turn, def = dDef(S), n = S.hand.length;
    if (m.c !== undefined) {
      if (m.show) {
        S.shown = m.c;
        if (!S.known[p].includes(m.c)) S.known[p].push(m.c);
      } else {
        S.hand[p].splice(S.hand[p].indexOf(m.c),1);
        S.known[p] = S.known[p].filter(x=>x!==m.c);
      }
      if (m.pass || m.show) {
        if (m.pass) S.table.push([m.c,-1]);
        S.origin ?? (S.origin = S.att);
        S.att = p;
        [S.def,S.slot] = dNext(S,S.slot ?? p);
        S.turn = S.def;
        S.limit = Math.min(dMax(S),S.hand[S.def].length);
      } else if (S.phase==='defend') {
        S.table.find(([a,b])=>b<0 && (m.against==null || a===m.against))[1] = m.c;
        if (S.table.every(pair=>pair[1]>=0)) { S.phase='attack'; S.turn=S.att; }
      } else {
        S.table.push([m.c,-1]);
        if (S.phase==='attack') { S.phase='defend'; S.turn=def; }
      }
      return [];
    }
    if (m.take) { S.phase='throw'; S.turn=S.att; return []; }
     
    if (S.table.length<S.limit && !(S.phase==='throw' && S.o.after===false)) {
      for (let q=(p+1)%n; q!==S.att; q=(q+1)%n) {
        if (q===def || !S.hand[q].length || (S.o.pairs && q%2===def%2)) continue;
        S.turn=q;
        if (dMoves(S).length>1) return [];
      }
    }
    const all=dCards(S), took=S.phase==='throw', a=S.origin ?? S.att, drawn=[];
    if (S.history) S.history.push({a:S.att,def,took,cards:S.table,shown:S.shown});
    S.table=[]; delete S.origin; delete S.shown;
    if (took) { S.hand[def].push(...all); S.known[def].push(...all); } else S.out.push(...all);
    const order=range(n).map(i=>(a+i)%n);
    if (a!==def) order.push(...order.splice(order.indexOf(def),1));
    for (const q of order) while (S.hand[q].length<6 && S.deck.length) {
      const c=S.deck.pop(), h=S.hand[q];
      h.push(c);
      if (c===dLow(S)) { S.six=q; dSwap(S); }
      drawn.push([q,h.at(-1)]);
    }
    S.round=(S.round||0)+1;
    S.phase='attack';
    if (!S.deck.length) {
      const left=order.filter(q=>S.hand[q].length);
      if (!left.length) S.res=-1;
      else if (S.o.pairs ? left.every(q=>q%2===left[0]%2) : left.length===1) S.res=left[0];
    }
    if (S.res===null) {
       
       
      if (S.o.transfer && !S.deck.length && !S.search) {
        const key=S.hand.map(h=>h.slice().sort((x,y)=>x-y).join(',')).join('|')+';'+def;
        if (!took) S.positions=[];
        S.positions ?? (S.positions = []);
        S.repeat=S.positions.includes(key);
        if (!S.repeat) S.positions.push(key);
      }
      const slot=S.slot ?? def;
       
      const [next,seat]=!took && S.hand[def].length ? [def,slot] : !took && S.o.pairs ? [(def+2)%4,slot] : dNext(S,slot);
      S.att=S.turn=next;
      [S.def,S.slot]=dNext(S,seat);
      S.limit=Math.min(6,S.hand[S.def].length);
    }
    return drawn;
  }
   
   
  const dVal = (S,c) => dk(c) + (dsu(c)===S.ts ? 14 : 0);
  function dQuick(S,easy=false) {
    const M=dMoves(S), h=S.hand[S.turn], late=S.deck.length<=4;
    const cost=m=>dVal(S,m.c)+(easy ? rand()*11 : 0);
    const cards=M.filter(m=>m.c!=null).map(m=>[m,cost(m)]).sort((a,b)=>a[1]-b[1]).map(x=>x[0]);
    if (S.phase==='defend') {
      const pass=!S.repeat && cards.find(m=>m.pass), show=!S.repeat && cards.find(m=>m.show);
      const beat=cards.find(m=>!m.pass && !m.show), pile=S.table.length;
      if (pass && !S.deck.length && h.length===1) return pass;
      if (pass && dsu(pass.c)!==S.ts && (!beat || pile>1 || cost(pass)<=cost(beat)+1)) return pass;
      if (show && (!beat || pile>1 || dsu(beat.c)===S.ts || dk(beat.c)>4)) return show;
      if (pass && (!beat || pile>1 && dsu(beat.c)===S.ts)) return pass;
      if (!beat) return {take:true};
      const k=dk(beat.c);
      if (easy && dsu(beat.c)===S.ts && h.length>1) return k>=5 && rand()<.65 ? {take:true} : beat;
      return dsu(beat.c)!==S.ts || late || k<=3 || pile>=3 || (pile>=2 && k<=5) ? beat : {take:true};
    }
    if (!S.table.length) {
      if (easy) return cards[0];
      const lead=c=>dVal(S,c)-.7*h.filter(x=>dk(x)===dk(c)).length;
      return cards.sort((x,y)=>lead(x.c)-lead(y.c))[0];
    }
    if (!S.deck.length && h.length===1 && cards.length) return cards[0];
    if (easy && rand()<.22) return {done:true};
    return cards.find(({c})=>dsu(c)!==S.ts ? late || dk(c)<=(easy ? 7 : S.phase==='throw' ? 5 : 3) :
      !S.deck.length && (S.phase!=='throw' || dk(c)<=3)) || {done:true};
  }
  const dKey = (S) => `${S.hand[0].slice().sort((a, b) => a - b)}|${S.hand[1].slice().sort((a, b) => a - b)}|${S.table.join(';')}|${S.phase}${S.att}${S.turn}${S.limit}|${S.shown}|${S.origin}|${!S.round}`;
  const dCopy = (S) => ({ ...S, history:null, search:true, hand: [S.hand[0].slice(), S.hand[1].slice()], table: S.table.map((x) => x.slice()), deck: [], out: [], known: [[],[]] });
   
  function dExact(S, p, memo, budget, depth=0) {
    if (S.res !== null) return S.res === -1 ? 0 : S.res === p ? -1 : 1;
    if (budget.n-- <= 0 || depth>=180) throw budget;
    const key = dKey(S); if (memo.has(key)) return memo.get(key);
     
    memo.set(key,0);
    const me = S.turn === p; let best = me ? -2 : 2;
    const M = dMoves(S).sort((x, y) => (x.c === undefined ? 99 : dVal(S, x.c)) - (y.c === undefined ? 99 : dVal(S, y.c)));
    for (const m of M) { const T = dCopy(S); dPlay(T, m); const v = dExact(T, p, memo, budget, depth+1); if (me ? v > best : v < best) best = v; if (best === (me ? 1 : -1)) break; }
    memo.set(key, best); return best;
  }
  function dChoose(S, p, level) {
    const M = dMoves(S); if (M.length === 1) return M[0];
    if (level===0) {
       
      return M.filter(m=>m.c!=null).sort((a,b)=>dk(a.c)-dk(b.c))[0] || M[0];
    }
    if (level === 1 || S.repeat) return dQuick(S,level===1);
    if (level >= 3 && !S.deck.length && S.hand.length===2) {  
      if (level===4) {
        const seen=new Set([...S.out,...dCards(S),...S.hand[p]]);
        const hand=S.hand.slice();
        hand[1-p]=range(36).filter(c=>!seen.has(c));
        S={...S,hand};
      }
      const memo = new Map(), budget = { n: level===4 ? 48000 : 8000 }, quick = dQuick(S);
      try {
        let best = null, bv = -2;
        for (const m of [quick, ...M]) { const T = dCopy(S); dPlay(T, m); const v = dExact(T, p, memo, budget); if (v > bv) { bv = v; best = m; } if (bv === 1) break; }
        return best;
      } catch (x) { if (x !== budget) throw x; }
    }
    return dQuick(S);
  }
   
   
   
   
   
   
  const er = (c) => (c >= 52 ? -1 : c % 13), es = (c) => (c >= 52 ? -1 : c / 13 | 0), JOKER = (c) => c >= 52;
  const R2 = 1, R3 = 2, R4 = 3, R5 = 4, R7 = 6, R8 = 7, R9 = 8, R10 = 9, RJ = 10, RQ = 11, RK = 12, RA = 0;
   
   
  function oneCounter(S, c) {
    const t = top(S);
    if (t === 53) return false;
    if (c === 53) return true;
    if (t === 52) return false;
    if (c === 52) return true;
    if (er(t) === R2) return er(c) === R2 || (er(c) === RA && (S.o.anyAce || es(c) === es(t)));
    return er(c) === RA && !(t === 0 && S.o.spade);
  }
  const EG = {
    maubr: { cards: 52, hand: 7, start: 'inactive', wild: c => er(c) === RJ,
      draw: c => er(c) === R7 ? 3 : 0, counter: (S,c) => er(c) === R7, again: c => er(c) === RA },
    huit: { cards: 52, hand: 8, start: 'bury', special: c => [RA,R2,R7,R8,RJ].includes(er(c)),
      wild: c => er(c) === R8, draw: c => er(c) === R2 ? 2 : 0,
      counter: (S,c) => S.o.aces && er(top(S)) === RA && [RA,R8].includes(er(c)), again: c => er(c) === RJ },
    vriatter: { cards: 52, hand: 7, start: 'inactive', wild: c => er(c) === R8, draws: 3 },
    onecard: { cards: 54, hand: 7, start: 'bury', jokerAny: true,
      special: c => JOKER(c) || [RA,R2,R7,RJ,RQ,RK].includes(er(c)),
      wild: c => er(c) === R7, matchedWild: true, counter: oneCounter,
      draw: c => c === 53 ? 7 : c === 52 ? 5 : er(c) === RA ? 3 : er(c) === R2 ? 2 : 0,
      again: c => [RJ,RK].includes(er(c)) },
    prsi: { cards: 32, hand: 4, wild: c => er(c) === RQ, counter: (S, c) => er(c) === R7, wait: c => er(c) === RA },
    pisyedili: { cards: 52, hand: 7, start: 'clubs', wild: (c) => er(c) === RJ, notOnWild: true, counter: (S, c) => er(c) === R7 },
     
     
    vandatta: { cards: 52, hand: 7, start: 'plain', wild: c => er(c) === R8, multi: true,
      again: c => er(c) === RA, gift: c => er(c) === RA, draws: 3 },
    crazy8: { cards: 52, hand: 7, start: 'apply', wild: (c) => er(c) === R8, draw: (c) => (er(c) === R2 ? 2 : 0), counter: (S, c) => er(c) === R2, again: (c) => er(c) === RQ, wildOnDraw: false },
     
     
    maumau: { cards: 32, hand: 5, start: 'inactive', wild: (c) => er(c) === RJ, notOnWild: true, draw: (c) => (er(c) === R7 ? 2 : 0), counter: (S, c) => er(c) === R7, again: (c) => er(c) === R8 },
     
     
     
    makao: { cards: 52, hand: 5, start: 'bury', special: (c) => [RA, R2, R3, R4, RJ, RQ].includes(er(c)) || c === 12 + 13 || c === 12, wild: (c) => er(c) === RA, draw: (c) => (er(c) === R2 ? 2 : er(c) === R3 ? 3 : c === 25 || c === 12 ? 5 : 0), counter: (S, c) => (er(c) === R2 || er(c) === R3 || c === 25 || c === 12) && (es(c) === es(top(S)) || er(c) === er(top(S)) || (er(c) >= RK && er(top(S)) >= RK)), wait: (c) => er(c) === R4, demand: (c) => er(c) === RJ, queen: true, multi: true },
     
     
    pesten: { cards: 54, hand: 7, start: 'bury', special: (c) => JOKER(c) || [R2, R7, R8, RJ, RK].includes(er(c)), wild: (c) => er(c) === RJ, jokerAny: true, draw: (c) => (JOKER(c) ? 5 : er(c) === R2 ? 2 : 0), counter: (S, c) => JOKER(c) || er(c) === R2, again: (c) => [R7, R8, RK].includes(er(c)), newSuit: true },
     
     
    agonia: { cards: 52, hand: 7, start: 'bury', special: (c) => [RA, R7, R8, R9].includes(er(c)), wild: (c) => er(c) === RA, notOnWild: true, draw: (c) => (er(c) === R7 ? 2 : 0), counter: (S, c) => er(c) === R7, again: (c) => er(c) === R8 || er(c) === R9, noFinish: (c) => [RA, R7, R8, R9].includes(er(c)), points: (c) => (er(c) === RA ? 11 : er(c) >= RJ ? 10 : er(c) + 1) },
     
     
     
    macao: { cards: 54, hand: 5, start: 'bury', special: (c) => JOKER(c) || [RA, R2, R3, R4, RK].includes(er(c)), wild: (c) => er(c) === RA, jokerAny: true, draw: (c) => (c === 52 ? 5 : c === 53 ? 10 : er(c) === R2 ? 2 : er(c) === R3 ? 3 : er(c) === RK ? 5 : 0), counter: (S, c) => JOKER(c) || [R2, R3, RK].includes(er(c)), wait: (c) => er(c) === R4, multi: true },
  };
   
  for (const G of Object.values(EG)) for (const k of ['wild', 'draw', 'again', 'wait', 'demand', 'noFinish']) if (G[k]) { const t = range(54).map((c) => G[k](c)); G[k] = (c) => t[c]; }
  const EOPT = {
    maubr: { stack: true, repeat: false }, huit: { aces: false }, vriatter: { firstSuit: false },
    onecard: { spade: true, anyAce: false, limit: true },
    prsi: { red: false }, pisyedili: { deals: 3, auto: false, tuzla: false }, crazy8: {}, maumau: { stack: true }, makao: { stack: true }, pesten: { stack: true, freeJack:false }, agonia: { target: 50 }, macao: {} };
  const top = (S) => S.pile[S.pile.length - 1];
  const eSuit = (S) => (S.suit >= 0 ? S.suit : es(top(S)));
  function eStart(game, first, o = {}, match, pack) {
    const G = EG[game], ids = G.cards === 32 ? range(52).filter((c) => er(c) === RA || er(c) >= R7) : range(G.cards);
    const S = { g: game, o: { ...EOPT[game], ...o }, hand: [[], []], deck: pack || shuffle(ids), pile: [], suit: -1, suitBy: -1, draw: 0, wait: 0, waiter: -1, demand: -1, demandLeft: 0, turn: first, first, phase: 'play', more: -1, res: -1, drawnCard: -1, turns: 0 };
    for (let i = 0; i < (S.o.hand || G.hand); i++) for (const p of [first, 1 - first]) if (!match || i < G.hand - match[p]) S.hand[p].push(S.deck.pop());
    S.lack = S.hand.map((h) => [[h.length, []]]);
    if (G.start === 'clubs') return Object.assign(S, { opening: 2, missed: false, deal: 1 });
     
     
    let c = S.deck.pop();
    if (G.start === 'bury') while (G.special(c) && !(game === 'huit' && !S.o.aces && er(c) === R7)) { S.deck.unshift(c); c = S.deck.pop(); }
    S.pile.push(c);
    if (G.start === 'apply') {
      if (G.wild(c)) S.suit = es(c);  
      if (G.draw(c)) S.draw = G.draw(c);
      if (G.again(c)) S.turn = 1 - first;  
    }
    return S;
  }
   
  function eFits(S, c) {
    const G = EG[S.g], t = top(S);
    if (S.opening) return es(c) === 2;
    if (S.phase === 'more') return er(c) === S.more;
    if (S.draw > 0) return !!G.counter && S.o.stack !== false && G.counter(S, c);
    if (S.wait > 0 && S.turn === S.waiter && !G.wait?.(c)) return false;
    if (S.demand >= 0) return er(c) === S.demand || er(c) === RJ;
    if (JOKER(c)) return !!G.jokerAny;
    if (JOKER(t)) return true;
    if (G.queen && (er(c) === RQ || er(t) === RQ)) return true;
    if (S.g==='pesten' && er(c)===RJ && S.o.freeJack===false) return es(c)===eSuit(S);
    if (S.g === 'vriatter' && S.o.firstSuit && S.turns < 2) return es(c) === es(t) && !G.wild(c);
    if (!G.matchedWild && G.wild(c) && S.g !== 'makao') return !(G.notOnWild && G.wild(t) && (S.suit >= 0 || G.start === 'clubs'));
    return es(c) === eSuit(S) || er(c) === er(t);
  }
   
  function eMoves(S) {
    const G = EG[S.g], h = S.hand[S.turn], out = [];
    const cards = h.filter((c) => eFits(S, c) && !(G.noFinish && h.length === 1 && G.noFinish(c)));
    if (S.phase === 'drawn') { const c = S.drawnCard; if (cards.includes(c)) out.push({ c }); out.push({ pass: true }); return out; }
    for (const c of cards) out.push({ c });
    if (S.phase === 'more') out.push({ done: true });
    else if (S.draw > 0) out.push({ take: true });
    else if (S.wait > 0 && S.turn === S.waiter) out.push({ wait: true });
    else out.push({ draw: true });
    return out;
  }
  function eRefill(S) { if (S.deck.length) return; const t = S.pile.pop(); S.deck = shuffle(S.pile.splice(0)); S.pile.push(t); }
  function eTake(S, p, n) {
    const got = [];
    for (let i = 0; i < n; i++) {
      eRefill(S);
      if (!S.deck.length) break;
      const c = S.deck.pop();
      S.hand[p].push(c);
      got.push([p, c]);
    }
    if (S.lack && got.length) S.lack[p].push([got.length, []]);
    if (S.g === 'onecard' && S.o.limit && S.hand[p].length >= 20) {
      S.res = 1 - p;
      S.bust = true;
    }
    return got;
  }
   
 
  function eNote(S, p, played = -1) {
    const L = S.lack[p], whot = S.g === 'whot', wild = whot ? (c) => wn(c) === 20 : EG[S.g].wild, fits = whot ? wFits : eFits;
    if (played >= 0) { let i = L.length - 1; while (i > 0 && L[i][1].includes(played)) i--; if (L[i] && !--L[i][0]) L.splice(i, 1); return; }
    const not = range(54).filter((c) => !wild(c) && fits(S, c));
    for (const g of L) for (const c of not) if (!g[1].includes(c)) g[1].push(c);
  }
   
  function eGuess(S, o, unseen) {
    const pool = shuffle(unseen.slice()), n = S.hand[o].length, hand = [];
    if (S.lack) for (const [k, not] of S.lack[o]) for (let i = 0; i < k && hand.length < n; i++) { const j = pool.findIndex((c) => !not.includes(c)); hand.push(...pool.splice(Math.max(0, j), 1)); }
    while (hand.length < n && pool.length) hand.push(pool.pop());
    return { hand, deck: pool };
  }
   
 
  function ahead(S, p, moves, first, unseen, play, rule, value) {
    const same = (m) => m.c === first.c && (m.suit ?? -1) === (first.suit ?? -1) && (m.demand ?? -1) === (first.demand ?? -1), o = 1 - p;
    const at = moves.findIndex(same); if (at > 0) moves.unshift(moves.splice(at, 1)[0]);
    if (moves.length === 1) return moves[0];
    const pile = S.deck.length > 24 ? S.pile.slice(-1) : S.pile;  
    return moves[race(moves.length, () => { const { hand, deck } = eGuess(S, o, unseen), D = { ...S, lack: null, hand: [], deck, pile }; D.hand[p] = S.hand[p]; D.hand[o] = hand; return D; }, (D, i) => {
      const T = { ...D, hand: [D.hand[0].slice(), D.hand[1].slice()], deck: D.deck.slice(), pile: D.pile.slice() }; play(T, moves[i]);
      for (let n = 0; T.res < 0 && n < 60; n++) play(T, rule(T, T.turn));
      return value(T);
    }, Math.min(160, Math.ceil(960 / moves.length)), 0.7)];  
  }
   
  const out = (p) => (T) => (T.res === p ? 30 : T.res === 1 - p ? -30 : T.hand[1 - p].length - T.hand[p].length);
   
 
  function ePlay(S, m) {
    const G = EG[S.g], p = S.turn, o = 1 - p; let got = [];
    if (S.lack && (m.draw || m.take || m.wait)) eNote(S, p);
    const end = (again) => {
      if (G.draws) S.taken = 0;
      S.phase = 'play'; S.more = -1; S.drawnCard = -1; S.turns++; if (!again) S.turn = o;
      if (S.demand >= 0 && --S.demandLeft <= 0) S.demand = -1;
      if (S.g === 'makao' && S.suit >= 0 && S.turn === S.suitBy) S.suit = -1;  
    };
    if (m.draw) {
      got = eTake(S, p, 1);
      if (S.g === 'onecard' || (S.g === 'maubr' && !S.o.repeat)) { end(false); return got; }
      if (got.length && eFits(S, got[0][1])) { S.phase = 'drawn'; S.drawnCard = got[0][1]; return got; }
      if (S.g === 'maubr' && S.o.repeat && got.length) return got;
      if (G.draws && got.length && (S.taken = (S.taken || 0) + 1) < G.draws) return got;
      end(false); return got;
    }
    if (m.pass || m.done) { end(m.done && G.gift?.(top(S))); return []; }
    if (m.take) {
      const n = S.g === 'onecard' && S.o.limit ? Math.min(S.draw,20-S.hand[p].length) : S.draw;
      got = eTake(S, p, n);
      S.draw = 0;
      end(S.g === 'agonia');
      return got;
    }
    if (m.wait) { S.wait--; if (!S.wait) S.waiter = -1; end(false); return []; }  
    const c = m.c; if (S.lack) eNote(S, p, c); S.hand[p].splice(S.hand[p].indexOf(c), 1); S.pile.push(c); S.drawnCard = -1;
    if (!S.hand[p].length) {
      S.res = p; S.phase = 'play';
       
      if (['maubr','huit','vriatter','onecard'].includes(S.g)) {
        S.draw = 0; S.suit = S.suitBy = -1;
      }
      return [];
    }
    S.suit = G.wild(c) ? m.suit : -1; S.suitBy = G.wild(c) ? p : -1;
     
    if (G.demand && G.demand(c)) { S.demand = m.demand ?? -1; S.demandLeft = S.demand >= 0 ? 3 : 0; }
    let d = G.draw ? G.draw(c) : 0, again = G.again?.(c);
    if (S.g === 'onecard' && S.o.spade && c === 0) d = 5;
    if (S.g === 'huit' && S.o.aces) {
      if (er(c) === RA) d = 2;
      if (er(c) === R8) S.draw = 0;
      again = er(c) === R7;
    }
    if (d && !(S.g === 'makao' && S.wait && S.waiter === o)) S.draw += d;
    if (G.wait && G.wait(c)) { S.wait++; S.waiter = o; }
    if (G.gift?.(c)) got = eTake(S, o, 1);
     
    if (G.multi && S.o.multi !== false && S.hand[p].some((x) => er(x) === er(c))) { S.phase = 'more'; S.more = er(c); return got; }
    end(again && !d);
    return got;
  }
   
   
  function eBestSuit(S, p, skip, not = -1) {
    const G = EG[S.g], n = [0, 0, 0, 0]; for (const c of S.hand[p]) if (c !== skip && c < 52 && !G.wild(c)) n[es(c)]++;
    if (not >= 0) n[not] = -1;  
    return n.indexOf(Math.max(...n));
  }
   
  function eDemand(S, p, skip) {
    const n = [0, 0, 0, 0, 0, 0]; let best = -1, most = 0;
    for (const c of S.hand[p]) { const r = er(c); if (c !== skip && r >= R5 && r <= R10) n[r - R5]++; }
    for (let i = 0; i < 6; i++) if (n[i] > most) { most = n[i]; best = R5 + i; }
    return best;
  }
   
  const eWith = (S, p, c) => { const G = EG[S.g]; return G.wild(c) ? { c, suit: eBestSuit(S, p, c, G.newSuit ? eSuit(S) : -1) } : G.demand && G.demand(c) ? { c, demand: eDemand(S, p, c) } : { c }; };
   
 
 
 
 
 
  const RULE = {
    maubr: { suit: 1.2, rank: 0.4, wild: 6, till: 1, hit: 4, low: 3, soft: -1.5, again: 2.5, wait: 0, last: 1, pip: 0, keep: 2, miss: 0.025 },
    huit: { suit: 1.2, rank: 0.4, wild: 6, till: 1, hit: 4, low: 3, soft: -1.5, again: 2.5, wait: 0, last: 1, pip: 0, keep: 2, miss: 0.025 },
    vriatter: { suit: 1.2, rank: 0.4, wild: 6, till: 1, hit: 4, low: 3, soft: -1.5, again: 2.5, wait: 0, last: 1, pip: 0, keep: 2, miss: 0.025 },
    onecard: { suit: 1.2, rank: 0.4, wild: 6, till: 1, hit: 4, low: 3, soft: -1.5, again: 2.5, wait: 0, last: 1, pip: 0, keep: 2, miss: 0.025 },
    crazy8: { suit: 1.2, rank: 0, wild: 6, till: 1, hit: 4, low: 3, soft: -1.5, again: 2.5, wait: 0, last: 1, pip: 0, keep: 2, miss: 0.025 },
    vandatta: { suit: 1.2, rank: -0.4, wild: 6, till: 1, hit: 0, low: 0, soft: 0, again: 2.5, wait: 0, last: 1, pip: 0, keep: 2, miss: 0.025 },
    maumau: { suit: 1.2, rank: 0.4, wild: 6, till: 2, hit: 4, low: 3, soft: -1.5, again: 2.5, wait: 0, last: 1, pip: 0, keep: 54, miss: 0.025 },
    pesten: { suit: 1.2, rank: 0, wild: 6, till: 0, hit: 4, low: 1, soft: -6, again: 1.2, wait: 0, last: 1, pip: 0, keep: 3, miss: 0.02 },
    agonia: { suit: 0.6, rank: 0, wild: 6, till: 2, hit: 4, low: 3, soft: -1.5, again: 2.5, wait: 0, last: 3, pip: 0.5, keep: 3, miss: 0 },
    makao: { suit: 0.6, rank: 0, wild: 6, till: 0, hit: 4, low: 3, soft: -3, again: 2.5, wait: 0, last: 1, pip: 0, keep: 54, miss: 0.02 },
    macao: { suit: 1.2, rank: 0, wild: 0, till: 2, hit: 4, low: 2, soft: -9, again: 2.5, wait: -2, last: 1, pip: 0.25, keep: 54, miss: 0 },
    prsi: { suit: 1.2, rank: 0, wild: 99, till: 0, hit: 0, low: 0, soft: 3, again: 0, wait: 0, last: 3, pip: 0, keep: 54, miss: 0.02 },
    pisyedili: { suit: 0.6, rank: 0, wild: 99, till: 0, hit: 9, low: 3, soft: -1.5, again: 2.5, wait: 0, last: 0, pip: 0.25, keep: 1, miss: 0 },
    whot: { suit: 1.2, rank: 0, wild: 6, till: 1, hit: 4, low: 3, soft: -3, again: 2.5, wait: 0, last: 0, pip: 0.1, keep: 54, miss: 0 },
  };
   
  function ruler(g) {
    const N = RULE[g], G = EG[g], no = () => 0, whot = g === 'whot', list = (f) => range(54).map((c) => +f(c)), pips = (c) => (whot ? wn(c) : G.points ? G.points(c) : JOKER(c) ? 10 : Math.min(10, er(c) + 1));
    const K = whot ? { suit: ws, rank: wn, hit: (c) => [2, 5, 14].includes(wn(c)), again: (c) => [1, 8].includes(wn(c)), wait: no, wild: (c) => wn(c) === 20 }
      : { suit: (c) => es(c) + 1, rank: (c) => er(c) + 1, hit: G.draw || (G.counter ? (c) => er(c) === R7 : no), again: G.again || (g === 'pisyedili' ? (c) => er(c) === RA || er(c) === R8 : no), wait: G.wait || no, wild: G.wild };
    const suit = list(K.suit), rank = list(K.rank), hit = list((c) => !!K.hit(c)), wild = list((c) => !!K.wild(c)), own = list((c) => (K.again(c) ? N.again : 0) + (K.wait(c) ? N.wait : 0) + pips(c) * N.pip);
    const last = list((c) => (K.hit(c) || K.again(c) || K.wait(c) || K.wild(c) || !whot && JOKER(c) ? N.last : 0)), ns = new Int8Array(7), nr = new Int8Array(21);
    return { wild, N, fit: 0, worth: 0,
       
      best(S, h, other, fits) {
        const n = h.length; let best = -1, bv = -Infinity; this.fit = 0;
        ns.fill(0); nr.fill(0); for (let i = 0; i < n; i++) { ns[suit[h[i]]]++; nr[rank[h[i]]]++; }
        for (let i = 0; i < n; i++) {
          const c = h[i]; if (!fits(S, c)) continue; this.fit++;
          const v = own[c] + ns[suit[c]] * N.suit + nr[rank[c]] * N.rank - (other > N.till ? wild[c] * N.wild : 0) + hit[c] * (other <= N.low && n < 27 ? N.hit : N.soft) + (n === 2 ? last[c] : 0) + rand() * 0.01;
          if (v > bv) { bv = v; best = c; }
        }
        this.worth = bv; return best;
      } };
  }
   
  function eMedium(S, p) {
    const G = EG[S.g], B = BOOK[S.g], h = S.hand[p], other = S.hand[1 - p].length, more = S.phase === 'more';
    if (S.phase === 'drawn') return B.wild[S.drawnCard] && other > B.N.keep ? { pass: true } : eWith(S, p, S.drawnCard);
    const c = h.length === 1 && G.noFinish && G.noFinish(h[0]) ? -1 : B.best(S, h, other, eFits);
    if (c < 0) return more ? { done: true } : S.draw > 0 ? { take: true } : S.wait > 0 && S.turn === S.waiter ? { wait: true } : { draw: true };
     
    return more && B.worth < 0 && B.fit < h.length ? { done: true } : eWith(S, p, c);
  }
   
 
 
  function casual(S, M, cards, wild, suits, now, suit = es) {
    const n = S.hand[S.turn].length, other = M[M.length - 1], more = S.phase === 'more';
    const miss = n < 2 || other.c !== undefined || other.pass ? 0 : more ? (cards.length < n ? 0.3 : 0) : !other.draw ? 0.25 : n < 3 ? 0
      : cards.every((m) => wild(m.c)) ? 0.5 : (cards.every((m) => suit(m.c) !== now && !wild(m.c)) ? 3 : 1) * RULE[S.g].miss * Math.min(n, 7);
    if (rand() < miss) return other;
    const { c } = cards[Math.floor(rand() * cards.length)];
    return wild(c) ? { c, suit: suits[Math.floor(rand() * suits.length)] } : { c };
  }
  function eChoose(S, p, level) {
    const G = EG[S.g], M = eMoves(S), cards = M.filter((m) => m.c !== undefined);
    if (!cards.length) return M[0];
    if (level === 1) {
      const now = G.newSuit ? eSuit(S) : -1, suits = S.hand[p].filter((c) => !G.wild(c) && !JOKER(c) && es(c) !== now).map(es);
      const m = casual(S, M, cards, G.wild, suits.length ? suits : [eBestSuit(S, p, -1, now)], eSuit(S));
      return m.c !== undefined && G.demand && G.demand(m.c) ? { c: m.c, demand: rand() < 0.5 ? -1 : eDemand(S, p, m.c) } : m;
    }
     
     
    return level === 2 || S.hand[p].length > 26 || S.phase === 'drawn' && !G.wild(S.drawnCard) ? eMedium(S, p) : eHard(S, p);
  }
   
 
  function eHard(S, p) {
    const G = EG[S.g], o = 1 - p, cand = [];
    for (const m of eMoves(S)) {
      if (m.c !== undefined && G.wild(m.c)) { for (let s2 = 0; s2 < 4; s2++) if (!(G.newSuit && s2 === eSuit(S))) cand.push({ c: m.c, suit: s2 }); }
      else if (m.c !== undefined && G.demand && G.demand(m.c)) { cand.push({ c: m.c, demand: -1 }); for (const k of new Set(S.hand[p].filter((x) => er(x) >= R5 && er(x) <= R10 && x !== m.c).map(er))) cand.push({ c: m.c, demand: k }); }
      else cand.push(m);
    }
    if (S.hand[p].length === 1 && cand[0].c !== undefined) return cand[0];  
     
    if (S.hand[p].length === 2 && ['maubr','huit','onecard'].includes(S.g)) {
      for (const m of cand) {
        if (m.c === undefined || !(S.g === 'huit' && S.o.aces ? er(m.c) === R7 : G.again(m.c))) continue;
        const last = S.hand[p].find(c => c !== m.c);
        if (eFits({...S, pile:[m.c], suit:-1, draw:0, phase:'play'}, last)) return m;
      }
    }
    const seen = new Set([...S.hand[p], ...S.pile]), unseen = (G.cards === 32 ? range(52).filter((c) => er(c) === RA || er(c) >= R7) : range(G.cards)).filter((c) => !seen.has(c));
     
    return ahead(S, p, cand, eMedium(S, p), unseen, ePlay, eMedium, G.points ? (T) => sum(T.hand[o], G.points) - sum(T.hand[p], G.points) : out(p));
  }
  function eScore(S) { const G = EG[S.g], pts = (h) => sum(h, (c) => (G.points ? G.points(c) : JOKER(c) ? 25 : er(c) === R8 && S.g === 'crazy8' ? 50 : er(c) >= RJ ? 10 : er(c) + 1)); return [pts(S.hand[0]), pts(S.hand[1])]; }
  const eights = (game) => ({ size: EG[game].cards === 54 ? 54 : 52, suit: es, rank: er, start: (first, o, match, pack) => eStart(game, first, o, undefined, pack), moves: eMoves, play: ePlay, fits: eFits, choose: eChoose, score: eScore, spec: EG[game], top, suitNow: eSuit });
   
  const RED7 = 13 + R7;
  function prStart(first, o = {}, match = [0, 0]) {
    const S = eStart('prsi', first, o, match), c = top(S), bottom = es(S.deck[0]);
    if (er(c) === RQ) S.suit = bottom;
    if (er(c) === R7 && es(c) === bottom) S.draw = 2;
    if (er(c) === RA) { S.wait = 1; S.waiter = first; }
    return S;
  }
  function prMoves(S) {
    if (S.res >= 0) return [];
    if (S.phase !== 'return') return eMoves(S);
    return S.hand[S.turn].includes(RED7) ? [{ c: RED7 }, { pass: true }] : [{ pass: true }];
  }
  function prPlay(S, m) {
    const p = S.turn, o = 1 - p, h = S.hand[p];
    if (S.lack && !m.pass) eNote(S, p, m.c);
    S.turns++; S.turn = o;
    if (m.pass) { S.phase = 'play'; S.res = o; return []; }
    if (m.wait) { S.wait = 0; S.waiter = -1; return []; }
    if (m.draw || m.take) { const n = S.draw || 1; S.draw = 0; return eTake(S, p, n); }
    const c = m.c, r = er(c);
    S.pile.push(h.splice(h.indexOf(c), 1)[0]);
    S.suit = r === RQ ? m.suit : -1;
    S.wait = r === RA ? 1 : 0; S.waiter = S.wait ? o : -1;
    S.draw = r === R7 ? S.draw + 2 : 0;
    if (S.phase === 'return') {
       
      S.phase = 'play'; S.draw = 0;
      if (!h.length) S.res = p;
      return eTake(S, o, 2);
    }
    if (!h.length) {
      if (S.o.red && c !== RED7 && (r === R7 || eFits(S, RED7))) S.phase = 'return';
      else S.res = p;
    }
    return [];
  }
  function prMedium(S, p) {
    if (S.phase === 'return') return prMoves(S)[0];
    const c = BOOK.prsi.best(S, S.hand[p], S.hand[1 - p].length, eFits);
    if (c < 0) return S.draw ? { take: true } : S.wait ? { wait: true } : { draw: true };
    return er(c) === RQ ? { c, suit: eBestSuit(S, p, c) } : { c };
  }
  function prChoose(S, p, level) {
    if (S.phase === 'return') return prMoves(S)[0];
    if (level === 2) return prMedium(S, p);
    const all = prMoves(S), fallback = all.at(-1), moves = all.slice(0, -1);
    if (!moves.length) return fallback;
    if (level === 1) return casual(S, all, moves, EG.prsi.wild, S.hand[p].map(es), eSuit(S));
    const mine = S.hand[p], cards = [];
     
    let upper = false;
    for (const m of moves) {
      if (er(m.c) !== RQ) cards.push(m);
      else if (!upper) { upper = true; for (let suit = 0; suit < 4; suit++) cards.push({ c: m.c, suit }); }
    }
    if (cards.length === 1 || (mine.length === 1 && !S.o.red)) return cards[0];
    const seen = new Set([...mine, ...S.pile]);
    return ahead(S, p, cards, prMedium(S, p), range(52).filter((c) => (er(c) === RA || er(c) >= R7) && !seen.has(c)), prPlay, prMedium, out(p));
  }
  const PRSI = { ...eights('prsi'), start: prStart, play: prPlay, moves: prMoves, choose: prChoose, score: S => [+(S.res === 0), +(S.res === 1)] };
   
   
  function yMoves(S) {
    if (S.res >= 0) return [];
    if (S.phase === 'tek') return [{ tek: true }, { tek: false }];
    if (S.missed && !S.turn) return [S.draw ? { take: true } : { draw: true }];
    const M = eMoves(S);
    return S.opening && M.length > 1 ? M.slice(0, -1) : M;
  }
  function yPlay(S, m) {
    const p = S.turn, o = 1 - p, h = S.hand[p], got = [];
    const take = (who, n) => got.push(...eTake(S, who, n));
    const end = (again, call) => {
      S.turns++; S.drawnCard = -1; S.phase = 'play';
      if (call && !p && !S.o.auto) { S.phase = 'tek'; S.after = again ? p : o; }
      else if (!again) S.turn = o;
      return got;
    };
    if (S.phase === 'tek') { S.missed = !m.tek; S.turn = S.after; S.phase = 'play'; return got; }
    if (S.lack && !m.pass && (p || !S.missed)) eNote(S, p, m.c);  
    S.ace = false; if (!p) S.missed = false;
    if (m.take) { take(p, S.draw); S.draw = 0; return end(false); }
    if (m.pass) return end(false, h.length === 1);
    if (m.draw) {
      if (S.opening) { do { take(p, 1); if (S.lack && es(h.at(-1)) !== 2) eNote(S, p); } while (S.deck.length && es(h.at(-1)) !== 2); return got; }
      take(p, 1);
      if (got.length && eFits(S, h.at(-1))) { S.phase = 'drawn'; S.drawnCard = h.at(-1); return got; }
      return end(false, h.length === 1);
    }
    const put = (c) => S.pile.push(h.splice(h.indexOf(c), 1)[0]), r = er(m.c);
    put(m.c); S.suit = -1;
    if (S.opening) { S.opening--; return end(false); }
    if (r === RA) {
       
      let n = 1;
      for (let i = h.length - 1; i >= 0; i--) if (er(h[i]) === RA) { if (S.lack) eNote(S, p, h[i]); put(h[i]); n++; }
      S.ace = true; take(o, n); if (o === 0 && got.length) S.missed = false;
      return end(true, h.length === 1);
    }
    if (!h.length) { S.res = p; S.draw = 0; return end(true); }
    if (r === RJ) S.suit = m.suit;
    if (r === R7) S.draw += 3;
    return end(r === R8 && !S.o.tuzla, h.length === 1);
  }
   
  function yScore(S) {
    if (!S.points) {
      const o = 1 - S.res, h = S.hand[o], r = er(top(S));
      S.factor = r === R7 ? 3 : r === RJ ? 2 : 1;
      S.extra = 0;
      for (const c of h) if (er(c) === R7 || er(c) === RA) S.extra += eTake(S, o, er(c) === R7 ? 3 : 1).length;
      S.points = S.hand.map((cards) => S.factor * sum(cards, (c) => Math.min(er(c) + 1, 10)));
    }
    return S.points;
  }
  function yMedium(S, p) {
    if (S.missed && !p) return S.draw ? { take: true } : { draw: true };
    const B = BOOK.pisyedili, other = S.hand[1 - p].length, c = S.phase === 'drawn' ? S.drawnCard : B.best(S, S.hand[p], other, eFits);
    if (c < 0) return S.draw ? { take: true } : { draw: true };
    if (S.opening || er(c) !== RJ) return { c };
    return S.phase === 'drawn' && other > B.N.keep ? { pass: true } : { c, suit: eBestSuit(S, p, c) };
  }
  function yChoose(S, p, level) {
    if (level === 2 && S.phase !== 'tek') return yMedium(S, p);
    const M = yMoves(S), cards = M.filter((m) => m.c !== undefined), wild = EG.pisyedili.wild;
    if (!cards.length) return M[0];
    if (level === 1) return casual(S, M, cards, S.opening ? () => false : wild, S.hand[p].map(es), S.opening ? 2 : eSuit(S));
    const all = [];
    for (const m of cards) if (S.opening || !wild(m.c)) all.push(m); else for (let suit = 0; suit < 4; suit++) all.push({ c: m.c, suit });
    if (S.phase === 'drawn' && all.length > 1) all.push({ pass: true });  
    return all.length > 1 ? yHard(S, p, all) : all[0];
  }
  function yHard(S, p, cards) {
    const o = 1 - p, seen = new Set([...S.hand[p], ...S.pile]);
     
     
    const cost = (h) => sum(h, (c) => Math.min(er(c) + 1, 10) + (er(c) === R7 ? 20 : er(c) === RA ? 6.5 : 0));
    const value = (T) => (cost(T.hand[o]) - cost(T.hand[p])) * (T.res < 0 ? 0.5 : er(top(T)) === R7 ? 3 : er(top(T)) === RJ ? 2 : 1);
    return ahead({ ...S, o: { ...S.o, auto: true } }, p, cards, yMedium(S, p), range(52).filter((c) => !seen.has(c)), yPlay, yMedium, value);
  }
  const YEDILI = { ...eights('pisyedili'), moves: yMoves, play: yPlay, score: yScore, choose: yChoose, suitNow: (S) => S.opening ? 2 : eSuit(S) };
   
   
   
   
   
   
  const WH = [...[1, 2, 3, 4, 5, 7, 8, 10, 11, 12, 13, 14].map((n) => [0, n]), ...[1, 2, 3, 4, 5, 7, 8, 10, 11, 12, 13, 14].map((n) => [1, n]), ...[1, 2, 3, 5, 7, 10, 11, 13, 14].map((n) => [2, n]), ...[1, 2, 3, 5, 7, 10, 11, 13, 14].map((n) => [3, n]), ...[1, 2, 3, 4, 5, 7, 8].map((n) => [4, n]), ...Array.from({ length: 5 }, () => [5, 20])];
  const WS = WH.map((x) => x[0]), WN = WH.map((x) => x[1]), ws = (c) => WS[c], wn = (c) => WN[c];
  const BOOK = {}; for (const g in RULE) BOOK[g] = ruler(g);
  function wStart(first, o = {}) {
    const S = { g: 'whot', o, hand: [[], []], deck: shuffle(range(54)), pile: [], suit: -1, draw: 0, drawBy: 0, wait: 0, waiter: -1, demand: -1, turn: first, first, phase: 'play', res: -1, turns: 0 };
    for (let i = 0; i < 6; i++) for (const p of [first, 1 - first]) S.hand[p].push(S.deck.pop());
    S.lack = [[[6, []]], [[6, []]]];
    return S;
  }
  const wTop = (S) => S.pile[S.pile.length - 1];
  function wFits(S, c) {
    if (S.draw > 0) return wn(c) === S.drawBy;
    if (!S.pile.length || wn(c) === 20) return true;
    if (S.suit >= 0) return ws(c) === S.suit;
    return ws(c) === ws(wTop(S)) || wn(c) === wn(wTop(S));
  }
  function wMoves(S) { const out = S.hand[S.turn].filter((c) => wFits(S, c)).map((c) => ({ c })); out.push(S.draw > 0 ? { take: true } : { draw: true }); return out; }
  function wRefill(S) { if (S.deck.length || S.pile.length < 2) return; const t = S.pile.pop(); S.deck = shuffle(S.pile.splice(0)); S.pile.push(t); }
  function wTake(S, p, n) { const got = []; for (let i = 0; i < n; i++) { wRefill(S); if (!S.deck.length) break; const c = S.deck.pop(); S.hand[p].push(c); got.push([p, c]); } if (S.lack && got.length) S.lack[p].push([got.length, []]); return got; }
  function wPlay(S, m) {
    const p = S.turn, o = 1 - p; let got = [];
    if (S.lack) eNote(S, p, m.c);
    const end = (again) => { S.turns++; if (!again) S.turn = o; };
    if (m.draw) { got = wTake(S, p, 1); end(false); return got; }
    if (m.take) { got = wTake(S, p, S.draw); S.draw = 0; S.drawBy = 0; end(false); return got; }
    const c = m.c, n = wn(c); S.hand[p].splice(S.hand[p].indexOf(c), 1); S.pile.push(c);
    if (!S.hand[p].length) { S.res = p; return []; }
    S.suit = n === 20 ? m.suit : -1;
    if (n === 2 || n === 5) { S.draw += n === 2 ? 2 : 3; S.drawBy = n; }
    if (n === 14) got = wTake(S, o, 1);
    end(n === 1 || n === 8);
    return got;
  }
  function wBest(S, p, skip) { const k = [0, 0, 0, 0, 0]; for (const c of S.hand[p]) if (c !== skip && wn(c) !== 20) k[ws(c)]++; return k.indexOf(Math.max(...k)); }
  function wMedium(S, p) {
    const c = BOOK.whot.best(S, S.hand[p], S.hand[1 - p].length, wFits);
    return c < 0 ? S.draw > 0 ? { take: true } : { draw: true } : wn(c) === 20 ? { c, suit: wBest(S, p, c) } : { c };
  }
  function wChoose(S, p, level) {
    const M = wMoves(S), cards = M.filter((m) => m.c !== undefined); if (!cards.length) return M[0];
    if (level === 1) { const suits = S.hand[p].filter((c) => wn(c) !== 20).map(ws); return casual(S, M, cards, (c) => wn(c) === 20, suits.length ? suits : [0], S.suit >= 0 ? S.suit : S.pile.length ? ws(wTop(S)) : -1, ws); }
    if (level === 2) return wMedium(S, p);
     
    const cand = []; for (const m of M) { if (m.c !== undefined && wn(m.c) === 20) for (let s = 0; s < 5; s++) cand.push({ c: m.c, suit: s }); else cand.push(m); }
    if (S.hand[p].length === 1) return cand[0];  
    const seen = new Set([...S.hand[p], ...S.pile]);
    return ahead(S, p, cand, wMedium(S, p), range(54).filter((c) => !seen.has(c)), wPlay, wMedium, out(p));
  }
  const WHOT_GAME = { size: 54, suit: ws, rank: wn, col: (c) => c % 14, row: (c) => Math.floor(c / 14), names: Array.from({ length: 21 }, (_, i) => String(i)), symbols: ['●', '▲', '✚', '■', '★', ''], shapes: 5, start: wStart, moves: wMoves, play: wPlay, fits: wFits, choose: wChoose, score: (S) => S.hand.map((h) => sum(h, (c) => (ws(c) === 4 ? 2 * wn(c) : wn(c)))), spec: { cards: 54, wild: (c) => wn(c) === 20 }, top: wTop, suitNow: (S) => S.suit, calls: true };
   
   
  function sixty(at) {
    const n = at ? 5 : 6, cards = range(4 * n), suit = (c) => Math.floor(c / n), rank = (c) => c % n;
    const points = cards.map((c) => SchnapsenCore.eyes[6 - n + rank(c)]), bit = (c) => 1 << c;
    const mask = (h) => h.reduce((m, c) => m | bit(c), 0), suits = range(4).map((s) => mask(cards.filter((c) => suit(c) === s)));
    const mate = cards.map((c) => SchnapsenCore.mate(c,points[c]));
    function start(first, o = {}, prev) {
       
      let d;
      if (!at && prev) {
        if (prev.result.w >= 0) first = 1 - prev.result.w; else first = prev.first;
        d = prev.deck.concat(...prev.pile, ...prev.hand, prev.trick.map((x) => x[1]));
        d.push(...d.splice(0, 1 + Math.floor(rand() * (d.length - 1))));
      } else d = shuffle(cards.slice());
      const hand = [[], []], batch = (k) => { for (const p of [first, 1-first]) for (let i = 0; i < k; i++) hand[p].push(d.pop()); };
      batch(3); if (!at) batch(3);
      const trump = d.pop(); if (at) batch(2);
      return { g: at ? 'schnapsen' : 'santase', o: { target: at ? 1 : 11, ...o }, first, lead: first, turn: first, hand, trump, deck: [trump,...d],
        trick: [], pile: [[],[]], pts: [0,0], bonus: [0,0], known: [[],[]], voids: [0,0], closed: -1, meld: 0, draw: false,
        bum: prev?.bum?.slice() || [0,0], extra: !at && o.carry && prev?.result.w === -1 ? 1 : 0 };
    }
    const open = (S) => S.closed < 0 && S.deck.length > 0;
    const beats = (a, b, t) => suit(a) === suit(b) ? b > a : suit(b) === t;
    function follow(h, a, t) {
      const same = h & suits[suit(a)], higher = same & (-2 << a);
      return higher || same || (h & suits[t]) || h;
    }
    function legal(S) {
      if (S.result || S.draw || S.meld || !S.hand[S.turn].length) return [];
      const h = S.hand[S.turn]; if (!S.trick.length || open(S)) return h;
      const m = follow(mask(h), S.trick[0][1], suit(S.trump)); return h.filter((c) => m & bit(c));
    }
    const award = (h, c, t, sharp, won) => mate[c] >= 0 && (h & bit(mate[c])) && (!sharp || (won && points[c] === 4)) ? SchnapsenCore.pair(suit(c) === t) : 0;
    const marriage = (S, c) => !S.trick.length && !S.draw && !S.result ? award(mask(S.hand[S.turn]), c, suit(S.trump), S.o.sharp, S.pile[S.turn].length) : 0;
    function actions(S) {
      if (S.result || S.trick.length && !S.meld) return [];
      const won = S.pile[S.turn].length, out = won ? ['call'] : [];
      if (S.meld || !S.hand[S.turn].length) return [...out,'pass'];
      if (open(S)) {
        const enough = S.deck.length > 2;
        if (at && !S.o.sharp || enough) out.push('close');
        if (S.draw) out.push('draw');
        else if ((at && !S.o.sharp || won && enough) && S.hand[S.turn].includes(n * suit(S.trump))) out.push('swap');
      }
      return out;
    }
    const value = SchnapsenCore.value;
    const score = (S, p) => S.pile[p].length ? S.pts[p] : -1;
    function finish(S, w, why) {
      const failed = S.closed >= 0 && w !== S.closed, other = w < 0 ? 0 : score(S, 1-w);
      const v = w < 0 ? 0 : failed ? Math.max(2, S.price) : why === 'wrong' ? (S.pile[w].length ? 2 : 3)
        : at && S.closed >= 0 ? S.price : at && why === 'last' ? 1 : value(other);
      S.result = { w, why, v: v && v + S.extra };
    }
    function collect(S) {
      const [[p,a],[q,b]] = S.trick, w = beats(a,b,suit(S.trump)) ? q : p;
      S.turn = S.lead = w; S.pile[w].push(a,b); S.trick = []; S.pts[w] += points[a] + points[b] + S.bonus[w]; S.bonus[w] = 0;
      if (open(S)) { if (at) return bDraw(S); S.draw = true; }
      else if (!S.hand[w].length && (S.closed < 0 || S.closed !== w)) {
        if (!at && S.closed < 0) S.pts[w] += 10;
        finish(S, at || S.closed >= 0 ? w : S.pts[0] > S.pts[1] ? 0 : S.pts[1] > S.pts[0] ? 1 : -1, S.closed < 0 ? 'last' : 'failed');
      }
      return [];
    }
    function play(S, m) {
      const p = S.turn, q = 1-p, t = suit(S.trump);
      if (m === 'call') { const ok = S.pts[p] >= 66; finish(S, ok ? p : q, ok ? 'call' : 'wrong'); return []; }
      if (m === 'pass') { if (S.meld) { S.meld = 0; S.turn = q; } else finish(S, q, 'failed'); return []; }
      if (m === 'close') { S.closed = p; S.price = value(score(S,q)); S.draw = false; return []; }
      if (m === 'draw') { S.draw = false; return bDraw(S); }
      if (m === 'swap') {
        const c = n*t; S.hand[p][S.hand[p].indexOf(c)] = S.trump; S.known[p].push(S.trump); S.trump = S.deck[0] = c; return [];
      }
      if (S.trick.length && !open(S)) {
         
        const a = S.trick[0][1];
        if (suit(m) !== suit(a)) S.voids[p] |= suits[suit(a)] | (suit(m) === t ? 0 : suits[t]);
        else if (m < a) S.voids[p] |= suits[suit(a)] & (-2 << a);
      }
      const v = marriage(S,m);
      if (v) { (S.pile[p].length ? S.pts : S.bonus)[p] += v; if (!S.known[p].includes(mate[m])) S.known[p].push(mate[m]); }
      brPlay(S,p,m);
      if (v) { S.meld = v; S.turn = p; }  
      return [];
    }
    function tally(S, match) {
      const { w,v } = S.result, total = match.slice(); if (w >= 0) total[w] += v;
      const round = total.map((x) => at ? Math.max(0,7-x) : x), bum = S.bum;
      if (at && round[w] === 0) { bum[w]++; total.fill(0); }
      S.round = round;
      return { total, over: (at ? bum : total)[w] >= S.o.target };
    }

     
     
    function solver(S, closer) {
      const t = suit(S.trump), price = S.closed >= 0 ? S.price : value(score(S,1-S.turn)), sharp = S.o.sharp;
      const win = (p,b) => closer < 0 ? value(b) : p !== closer ? Math.max(2,price) : at ? price : value(b);
      function search(p,h,k,a,b,led,lo,hi,force) {
        let options = force || (led < 0 ? h : follow(h,led,t)), best = -5;
        while (options) {
          const c = 31 - Math.clz32(options), rest = h ^ bit(c); options ^= bit(c);
          let v;
          if (led < 0) {
            const bonus = award(h,c,t,sharp,a >= 0), next = a < 0 ? a-bonus : a+bonus;
            v = next >= 66 ? win(p,b) : -search(1-p,k,rest,b,next,c,-hi,-lo);
          } else {
            const take = beats(led,c,t), w = take ? p : 1-p, x = take ? a : b, y = take ? b : a;
            const pts = (x < 0 ? -1-x : x) + points[c] + points[led];
            if (!rest && closer < 0) v = at ? 1 : pts+10 === y ? 0 : pts+10 > y ? value(y) : -value(pts+10);
            else if (!rest && (w !== closer || pts < 66)) v = (w === closer ? -1 : 1) * Math.max(2,price);
            else if (pts >= 66) v = win(w,y);
            else v = take ? search(w,rest,k,pts,y,-1,lo,hi) : search(w,k,rest,pts,y,-1,-hi,-lo);
            if (!take) v = -v;
          }
          best = Math.max(best,v); lo = Math.max(lo,v); if (lo >= hi) break;
        }
        return best;
      }
      return (h,k,c) => {
        const p = S.turn, x = (i) => score(S,i)-S.bonus[i], a = x(p), b = x(1-p);
        return search(p,h,k,a,b,S.trick.length ? S.trick[0][1] : -1,-4,4,bit(c));
      };
    }
    const cfg = { samples: 24, protect: true }, EASY = 6;  
    function quick(S, moves, keep, noise = 0) {
      const t = suit(S.trump), a = S.trick[0]?.[1], h = mask(S.hand[S.turn]);
      let best, high = -Infinity;
      for (const c of moves) {
        const pair = mate[c] >= 0 && (h & bit(mate[c])), tr = suit(c) === t;
        let v = -points[c] - (tr ? 10 : 0);
        if (a === undefined) v += marriage(S,c);
        else {
          if (beats(a,c,t)) v = points[c] + points[a] - (tr ? 9 : 0);
          if (keep && pair) v -= tr ? 40 : 20;
        }
        if (noise) v += rand()*noise;
        if (v > high) { high = v; best = c; }
      }
      return best;
    }
    function roll(S, other, deck, c) {
      const p = S.turn, hand = []; hand[p] = S.hand[p].slice(); hand[1-p] = other.slice();
      const T = { ...S, hand, deck: deck.slice(), pile: S.pile.map((x) => x.slice()), trick: S.trick.slice(), known: [[],[]],
        pts: S.pts.slice(), bonus: S.bonus.slice(), voids: [0,0] };
      play(T,c);
      while (!T.result) {
        if (T.trick.length === 2) collect(T);
        else if ((!T.trick.length || T.meld) && T.pts[T.turn] >= 66) play(T,'call');
        else if (T.meld) play(T,'pass');
        else if (T.draw) play(T,'draw');
        else if (!T.trick.length && actions(T).includes('swap')) play(T,'swap');
        else play(T,quick(T,legal(T),cfg.protect));
      }
      return T.result.w === p ? T.result.v : -T.result.v;
    }
    function choose(S,p,level) {
      const act = actions(S), moves = legal(S), q = 1-p;
      if (act.includes('call') && S.pts[p] >= 66) return 'call';
      if (act.includes('pass')) return 'pass';
      if (act.includes('swap')) return 'swap';
      if (level < 3) {
        if (S.draw) return 'draw';
        return quick(S,moves,false,level === 1 ? EASY : 0);
      }
      const close = act.includes('close'), choices = S.draw ? S.hand[p] : moves;
      if (!close && choices.length === 1) return choices[0];
      const h = mask(S.hand[p]), known = S.known[q], seen = h | mask(known) | mask(S.pile[0]) | mask(S.pile[1]) |
        (S.trick.length ? bit(S.trick[0][1]) : 0) | (S.deck.length ? bit(S.trump) : 0);
      const pool = cards.filter((c) => !(bit(c) & (seen | S.voids[q]))), need = S.hand[q].length-known.length;
      const strict = !open(S), solve = solver(S,close ? p : S.closed);
      const sums = choices.map(() => 0), shut = sums.slice();
       
       
      let worlds = 1;
      for (let i = 1; i <= need; i++) worlds = worlds*(pool.length-i+1)/i;
      if (strict && worlds <= 64) {
        function visit(i,left,k) {
          if (!left) { for (let j = 0; j < choices.length; j++) sums[j] += solve(h,k,choices[j]); return; }
          for (; i <= pool.length-left; i++) visit(i+1,left-1,k | bit(pool[i]));
        }
        visit(0,need,mask(known));
      } else for (let i = 0; i < cfg.samples*(level===4?3:1); i++) {
        const u = shuffle(pool), other = known.concat(u.slice(0,need)), k = mask(other);
        const deck = [S.trump,...u.slice(need)];
        if (S.draw) {
          const T = { ...S, hand: [[],[]], deck: deck.slice() }; T.hand[p] = S.hand[p].slice(); T.hand[q] = other.slice(); play(T,'draw');
          sums[0] += roll(T,T.hand[q],T.deck,quick(T,T.hand[p],true));
        }
        choices.forEach((c,j) => {
          if (close) shut[j] += solve(h,k,c);
          if (!S.draw) sums[j] += strict ? solve(h,k,c) : roll(S,other,deck,c);
        });
      }
      const best = Math.max(...sums);
      if (close && Math.max(...shut) > (S.draw ? sums[0] : best)) return 'close';
      if (S.draw) return 'draw';
      const tied = choices.filter((c,i) => sums[i] === best);
      return tied.length > 1 ? quick(S,tied,true) : tied[0];
    }
    return { size: cards.length, suit, rank, col: (c) => [8,10,11,12,9,0][6-n+rank(c)], pic: (c) => points[c] >= 2 && points[c] <= 4,
      names: (at ? ['B','D','K','10','A'] : ['9','J','Q','K','10','A']), points, start, legal, actions, marriage, play, collect, choose, tally, cfg };
  }

   
   
  function sedma() {
    const cards = range(32), rank = c => c & 7, fat = c => (c & 3) === 3;
    const points = a => sum(a,c => fat(c) ? 10 : 0), cfg = { samples: 64, save: true };
    const next = (S,p) => (p + (S.o.country === 'hu' ? S.n-1 : 1)) % S.n;
    const equal = a => a.length === 4 && a.every(c => rank(c) === rank(a[0]));
    function burn(S,p) {
      if (S.o.country === 'cs' && equal(S.hand[p])) { S.burn = 4; S.winner = p; S.over = true; }
    }
    function start(first,o = {},prev) {
      const n = o.players || 2;
      if (prev) {
        const w = score(prev).win;
        if (o.country === 'sk') first = (o.exact ? w === first%2 : points(prev.pile[first%2]) >= 60) ? next(prev,first) : first;
        else if (o.country === 'cs') first = (first + (w === first%2 ? 2 : 1)) % n;
        else first = next(prev,first);
      }
      const S = {g:'sedma',n,o,first,turn:first,lead:first,winner:first,deck:shuffle(cards.slice()),hand:range(n).map(()=>[]),
        trick:[],pile:[[],[]],take:false,over:false,swap:!!prev && n === 4 && o.country === 'cs'};
      for (let i=0; i<2; i++) for (let j=0,p=first; j<n; j++,p=next(S,p)) S.hand[p].push(S.deck.pop(),S.deck.pop());
      for (let j=0,p=first; j<n && !S.over; j++,p=next(S,p)) burn(S,p);
      return S;
    }
    const beats = (S,c) => !rank(c) || rank(c) === rank(S.trick[0][1]);
    function moves(S) {
      if (S.take || S.over) return [];
      if (S.swap) return ['keep','swap'];
      const a = S.trick, h = S.hand[S.turn], n = a.length;
      if (n && S.turn === S.lead) return [...h.filter(c => beats(S,c)),'stop'];
      if (S.o.country === 'cs' && n%S.n >= 2 && rank(a[n-1][1]) === rank(a[n-2][1])) {
        const forced = h.filter(c => rank(c) === rank(a[n-1][1]));
        if (forced.length) return forced;
      }
      return h;
    }
    function play(S,c) {
      const p = S.turn, a = S.trick, h = S.hand[p];
      if (S.swap) {
        const q = (p+2)%4;
        if (c === 'swap') [S.hand[p],S.hand[q]] = [S.hand[q],h];
        S.swap = false; return;
      }
      if (c === 'stop') { S.take = true; return; }
      h.splice(h.indexOf(c),1); a.push([p,c]);
       
      if (beats(S,c) && !(S.o.exact && !rank(c) && !S.deck.length && !h.length && !(a.length%S.n) && !S.pile[p%2].length)) S.winner = p;
      S.turn = next(S,p);
      if (S.turn !== S.lead) return;
      if (S.o.country === 'cs' && a.length === 4 && equal(a.map(x=>x[1]))) { S.burn = 1; S.over = true; return; }
      const closed = S.o.country === 'cs' ? !a.slice(1-S.n).some(x => beats(S,x[1])) :
        S.o.country !== 'sk' && S.winner%2 === S.lead%2;
      S.take = closed || !S.hand[S.lead].some(x => beats(S,x));
    }
    function collect(S) {
      const w = S.winner, out = [];
      for (const [,c] of S.trick) S.pile[w%2].push(c);
      S.lead = S.turn = w; S.take = false; S.trick = [];
      const count = Math.min(4-S.hand[w].length,S.deck.length/S.n);
      for (let i=0,p=w; i<count*S.n; i++) {
        const c = S.deck.pop(); S.hand[p].push(c); out.push(c); burn(S,p);
        if (S.over) break;
        if (S.o.country !== 'hu' || (i+1)%count === 0) p = next(S,p);
      }
      if (!S.hand[w].length) S.over = true;
      return out;
    }
    function score(S) {
      const last = S.winner%2, pts = S.pile.map(points);
      if (S.burn) return {pts,win:last,value:S.burn};
      if (S.o.country === 'cs') pts[last] += 10;
      let win = pts[0] === pts[1] ? S.o.country === 'hu' ? last : -1 : +(pts[1]>pts[0]);
      const all = S.pile.some(a => a.length === 32);
      if (S.o.exact && !all && pts[win] !== 60) win = -1;
      return {pts,win,value:win < 0 ? 0 : all ? S.o.exact ? 2 : 3 : !pts[1-win] ? 2 : 1};
    }
     
     
    function quick(S,list,smart,noise = 1) {
      const h = S.hand[S.turn], a = S.trick, held = S.winner%2 === S.turn%2, led = a.length ? rank(a[0][1]) : -1;
      let best, top = -Infinity, rich = !S.deck.length && h.length === 1;
      if (smart) for (const x of a) if (fat(x[1])) rich = true;
      for (const c of list) {
        const r = rank(c), f = fat(c); let v = 0;
        if (c !== 'stop') {
          if (led < 0) { v = !r ? -6 : f ? -2 : 0; if (smart && r) for (const x of h) if (x !== c && rank(x) === r) { v += 4; break; } }
          else if (held) v = f ? 5 : !r ? -3 : 0;
          else if (!r || r === led) v = !r && smart && !rich ? -2 : f ? 6 : r ? 5 : 4;
          else v = f ? -4 : 0;
        }
        const t = v + rand()*noise;
        if (t > top) { top = t; best = c; }
      }
      return best;
    }
    function choose(S,p,level) {
      const list = moves(S);
      if (list.length === 1) return list[0];
      if (S.swap) return S.hand[p].some(c => !rank(c) || fat(c)) ? 'keep' : 'swap';
      if (level < 3) return quick(S,list,false,level === 1 ? 6 : 1);
      const seen = new Set([...S.hand[p],...S.pile[0],...S.pile[1],...S.trick.map(x=>x[1])]);
      const pool = cards.filter(c => !seen.has(c)), L = lead(list,quick(S,list,cfg.save));
       
       
      return L[race(L.length, () => {
        shuffle(pool);
        let k = 0;
        return {hands:S.hand.map((h,q) => q === p ? h : pool.slice(k,k+=h.length)),rest:pool.slice(k)};
      }, (D,i) => {
        const T = {...S,hand:D.hands.map(h=>h.slice()),deck:D.rest.slice(),pile:S.pile.map(a=>a.slice()),trick:S.trick.slice()};
        play(T,L[i]);
        while (!T.over) {
          if (T.take) collect(T);
          else play(T,quick(T,moves(T),cfg.save));
        }
        const r = score(T);
        return (r.win < 0 ? 0 : r.win === p%2 ? 1 : -1)*r.value + (r.pts[p%2]-r.pts[1-p%2])/100;
      }, cfg.samples*(level===4?2:1), 0, 16)];
    }
    return {size:32, suit:c=>c>>3, rank, col:c=>(rank(c)+6)%13, pic:c=>rank(c)>=4 && rank(c)<7,
      names:['7','8','9','10','J','Q','K','A'], start, moves, play, collect, score, choose, points, cfg};
  }

  const fishing = (game) => ({ size: 52, suit: su, rank: rk, worth: (c) => FW[game][c], start: (first, o) => fStart(game, first, o), takes: (c, table, o, S) => fTakes(S, c), moves: fMoves, play: fPlay, deal: fDeal, empty: S=>S.hand.every(h=>!h.length), sweepUp: fSweepUp, score: fScore, choose: fChoose, unseen: fUnseen });

  const games = {
    suit, kk, VAL, PTS, STR, PRIM, SETTE, setRandom: (f) => { rand = f; if (typeof Tablic !== 'undefined') Tablic.setRandom(f); },
    sedma: sedma(), santase: sixty(false), schnapsen: sixty(true),
    pisti: fishing('pisti'), xeri: fishing('xeri'), fishCfg: FCFG,
    maubr: eights('maubr'), huit: eights('huit'), vriatter: eights('vriatter'), onecard: eights('onecard'),
    prsi: PRSI, pisyedili: YEDILI, whot: WHOT_GAME, crazy8: eights('crazy8'), vandatta: eights('vandatta'), maumau: eights('maumau'), makao: eights('makao'), pesten: eights('pesten'), agonia: { ...eights('agonia'), matchOver: (scores,limit) => Math.max(...scores) > limit && scores[0] !== scores[1] }, macao: eights('macao'),
     
    durak: { size: 52, suit: dsu, rank: c=>dk(c)+4, defender:dDef, next:S=>dNext(S,S.slot ?? S.turn)[0], col: (c) => (dk(c) === 8 ? 0 : dk(c) + 5), pic: (c) => dk(c) >= 5 && dk(c) <= 7, names: ['2','3','4','5','6','7','8','9','10','J','Q','K','A'], start: dStart,
      nextFirst: (s,o=s?.o) => s?.res == null || o?.lead===1 ? -1 : s.res < 0 ? s.first : o?.lead===2 ? s.res : (s.res+1)%(s.hand?.length||2), moves: dMoves, play: dPlay, beats: dBeats, choose: dChoose },
    tressette: { start: tStart, legal: tLegal, play: tPlay, winner: tWinner, collect: tCollect, draw: tDraw, over: tOver, thirds: tThirds, score: tScore, accusi: tAccusi, choose: tChoose },
    tute: tute(),
    brisca: { start: brStart, offer: brOffer, change: brChange, play: brPlay, beats: bBeats, winner: bWinner, collect: bCollect, draw: bDraw, over: bOver, points: bPts, score: brScore, choose: bChoose },
    escoba: { start: esStart, takes: (c, t) => sTakes(c, t, { fifteen: true }), moves: sMoves, play: sPlay, deal: sDeal, empty: sEmpty, sweepUp: sSweepUp, score: esScore, choose: sChoose },
    briscola: { start: bStart, play: bPlay, beats: bBeats, winner: bWinner, collect: bCollect, draw: bDraw, over: bOver, points: bPts, table: bTab, choose: bChoose, double: bDouble },
    chkobba: { start: cStart, open: cOpen, openChoose: cOpenChoose, takes: sTakes, moves: sMoves, play: sPlay, deal: sDeal, empty: sEmpty, sweepUp: sSweepUp, score: cScore, choose: sChoose },
    scopa: { start: sStart, takes: sTakes, moves: sMoves, play: sPlay, deal: sDeal, empty: sEmpty, sweepUp: sSweepUp, score: sScore, prim, napola, choose: sChoose, aceSweep },
  };
   
   
  for (const [id, G] of Object.entries(games)) for (const f of ['choose','openChoose']) if (G?.[f]) G[f] = Levels.wrap(id === 'tressette' ? S => S.o.hr ? 'treseta' : id : id === 'durak' ? S=>S.o.transfer ? 'perevodnoy' : id : id === 'sedma' ? (S) => 'sedma-' + S.o.country : id === 'pisti' ? (S) => S.n === 4 ? 'pisti-4' : id : id, G[f], () => rand());
   
  if (typeof Tablic !== 'undefined') { Tablic.setLevels(Levels.mix); games.tablic = Tablic; }
  return games;
})();
if (typeof module === 'object') module.exports = Duel;
 
 
 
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
 
 
 
function roomDoor(words,table,start) {
  let coming;
  const load=()=>coming || (coming = new Promise((ok,no)=>{
    document.head.append(Object.assign(document.createElement('link'),{rel:'stylesheet',href:words.style}),
      Object.assign(document.createElement('script'),{src:words.script,onload:ok,onerror:no}));
  }).then(()=>{
    table.room=FarHand.follow(table);
    Friends.mount(null,table,table.room.update);
  }).catch(()=>{ coming=null; throw Error(words.friends[6]); }));
   
  const box=document.getElementById('rulesBox');
  const entry=Object.assign(document.createElement('button'),{type:'button',id:'play-friend',className:'to-friend',textContent:words.friends[0]});
  entry.onclick=async()=>{
    try { await load(); Friends.open(); }
    catch (x) { box.close(); table.tell(x.message); }
  };
  new MutationObserver(()=>{ if (!entry.isConnected) box.querySelector('.done').before(entry); }).observe(box,{childList:true});
  addEventListener('hashchange',()=>{ if (!coming && location.hash.startsWith('#room=')) location.reload(); });
  if (location.hash.startsWith('#room=') || new URLSearchParams(location.search).has('friend')) load().then(()=>Friends.solo(start),start);
  else start();
}
 
 
(() => {
  const localStorage = Soli.store;
  const cfg = JSON.parse(document.getElementById('cfg').textContent), G = cfg.game === 'perevodnoy' ? 'durak' : cfg.game === 'crazy8' ? ({sv:'vandatta', no:'vriatter'}[document.documentElement.lang] || cfg.game) : cfg.game, T = cfg.t, $ = (id) => document.getElementById(id);
   
  const treseta = G==='tressette' && Soli.edition==='hr';
  if (treseta) T.lastTrick=T.seeTrick;
  const editionKey = treseta ? '-hr' : G==='briscola' && ['hr','sl'].includes(Soli.edition) ? '-'+Soli.edition : '';
  if (cfg.four) {
    const key = `solicards-${G}${editionKey}-rules`; let kept = null;
    try { kept = JSON.parse(localStorage.getItem(key)); } catch {   }
    if ((kept?.players ?? history.state?.players ?? (treseta ? 4 : 2)) === 4) {
      const { src, t } = cfg.four, line = document.querySelector('.desk .score'), script = document.createElement('script');
      $('cfg').textContent = JSON.stringify({ ...cfg, game: G + '-4', base: G, editionKey, t: { ...T, ...t, tablePlay: null } });
      $('board').classList.add('table4'); $('board').dataset.pairs = 'yes'; line.id = 'scoreline'; line.replaceChildren();
      if (!T.tablePlay?.last) Computer.lastTrick(treseta ? T.lastTrick : t.trick);
       
      script.onerror = () => { try { localStorage.setItem(key, JSON.stringify({ ...kept, players: 2 })); } catch {   } Computer.seats(2); };
      script.src = src; document.body.append(script);
      return;
    }
  }
  const R = G==='tabinet' ? Tablic.tabinet : Duel[G], SD = G === 'sedma', PY = G === 'pisyedili', PR = G === 'prsi', wide = PY || PR, AT = G === 'schnapsen', SIX = AT || G === 'santase', PILE = G === 'pisti' || G === 'xeri', DK = G === 'durak', CK = G === 'chkobba', ES = G === 'escoba', TB = G === 'tablic', BR = G === 'brisca', TU = G === 'tute', BS = TU || SIX || BR || G === 'briscola', SC = G === 'scopa' || CK || ES || TB, SH = !!R.spec, TR = !PILE && !DK && !SC && !SH, TS = G === 'tressette', MATCH = G !== 'briscola', N = R.size || 40;
  const suit = R.suit || Duel.suit, kk = R.rank || Duel.kk, BIG = N >= 52, board = $('board'), quiet = matchMedia('(prefers-reduced-motion: reduce)').matches, KEY = `solicards-${DK ? cfg.game : G}` + editionKey + (SD ? `-${T.country}` : '');
  const day = (SH || TB) && T.daymatch && new URLSearchParams(location.search).has('daily') ? Soli.dealDate() : '';
  const JOK = SH && N === 54 && !R.symbols, ROW = (c) => (R.row ? R.row(c) : suit(c));  
  const localizedScopa = G === 'scopa' && ['de', 'en'].includes(document.documentElement.lang);
  const view = deckView(cfg), SUIT = R.symbols || view.symbols, NAME = R.names || (BIG ? ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'] : ['A', '2', '3', '4', '5', '6', '7', 'J', 'Q', 'K']);
   
  const label = (c) => {
    if (JOK && c >= 52) return T.jokers?.[c-52] || T.joker || 'Joker';
    const r = pack?.ranks; if (!r || (r.length !== 13 && r.length !== NAME.length)) return NAME[kk(c)] + SUIT[suit(c)];
    return view.label(r.length === 13 ? col(c) : kk(c), suit(c)) + (ES && kk(c) >= 7 ? ' = ' + (kk(c) + 1) : '');
  };
  const arrived = Soli.arrivals();
  let S = null, level = Number(localStorage.getItem(`${KEY}-opt`) || '2'), wins = [0, 0], match = [0, 0], busy = true, gen = 0, geo = {}, art = false;
  const rhythm=T.tablePlay && TablePlay, replay=rhythm?.replay;
  if (replay) level=replay.level;
   
  const early = !SH;
  let meant = '', peeking = false, pending = new Set(), float = null, lift = -1, last = new Map(), told = false, swapSeen = -1;
  const look = { table: 'green', back: 'red', cards: 'classic' }; try { Object.assign(look, JSON.parse(localStorage.getItem('solicards-look') || '{}')); } catch {   }
   
   
   
   
  let pack = view.pack;
  const OPTS = cfg.options || [], RKEY = `${KEY}-rules`, rules = Object.fromEntries(OPTS.map((o) => [o.id, o.def]));
  if (G === 'agonia') $('goal').previousSibling.data = OPTS.find(o=>o.id==='target').label+' ';
  if (PY) delete rules.auto;  
  try { Object.assign(rules, JSON.parse(localStorage.getItem(RKEY) || '{}')); } catch {   }
  if (replay) Object.assign(rules,replay.rules);
   
   
  if (DK && cfg.variant) rules.transfer=cfg.game==='perevodnoy';
  const saveKey=transfer=>day ? KEY+'-daily' : DK && !cfg.variant && transfer ? KEY+'-passing' : KEY;
   
  const far={on:false};
  const linked=()=>DK ? Friends.active : far.on;
  const ruleSet = () => ({ ...(PY ? { auto: level <= 1 } : {}), ...rules, ...(treseta ? {hr:true} : {}), ...(SD ? {country:T.country} : {}), jackHigh: !!rules.jackHigh && pack.cols === 13 });
  const col = (c) => (R.col ? R.col(c) : BIG ? kk(c) : pack.cols === 10 ? kk(c) : [0, 1, 2, 3, 4, 5, 6, 10, 11, 12][kk(c)]);
   
  const mini = (c) => JOK && c >= 52 ? `<i class="mini joker${c === 52 ? ' black' : ''}" role="img" aria-label="${label(c)}"></i>` : EndShow.card(col(c), ROW(c), label(c), pack.cols === 10 ? '' : els[c].querySelector('b').textContent, SUIT[suit(c)]);
  const range = (n) => Array.from({ length: n }, (_, i) => i);
   
  const STOP = {}, wait = (ms) => Computer.pause(quiet && ms < 800 ? Math.min(ms, 140) : ms);
   
  async function hold(ms) { const g = gen; await wait(ms); if (g !== gen) throw STOP; }
  async function think(ms) { await hold(ms); Computer.begin(); }
  async function run(f) { try { await f(); } catch (x) { if (x !== STOP) throw x; } }
   
  const goal = () => { let t = S?.o?.target || (TS ? 21 : PILE ? 151 : 11); if (G === 'xeri') while (Math.min(...match) >= t) t += 100; return t; };
  const won = () => Math.max(...match) >= goal() && match[0] !== match[1];
  const save = (position = S) => { if (replay) return;
    if (linked()) return;
    try {
      if (DK && !cfg.variant) localStorage.setItem(KEY+'-form-prefs',S.o.transfer?'1':'0');
      localStorage.setItem(saveKey(S.o?.transfer), JSON.stringify({ day:day || undefined, S:position, wins, match }));
    } catch {   }
  };

   
  const els = Array.from({ length: N }, (_, c) => {
    if (JOK && c >= 52) { const e = document.createElement('div'); e.className = `card joker${c === 52 ? ' black' : ''}`; e.dataset.c = c; e.innerHTML = '<i class="face"></i><i class="back"></i>'; return e; }
    const e = document.createElement('div'), pic = R.pic ? R.pic(c) : !R.symbols && kk(c) > (BIG ? 9 : 6);
    e.className = `card${suit(c) % 2 ? ' red' : ''}${pic ? ' pic' : ''}`; e.dataset.c = c;
    if (G === 'whot' && R.spec.wild(c)) e.classList.add('wild');
    e.innerHTML = `<i class="face" style="--s:${ROW(c)}"><b></b><u></u><em></em></i><i class="back"></i>`;
    return e;
  });
   
  function dress() {
    if (!SIX && !DK && pack.letters) { NAME.splice(-3, 3, ...pack.letters.slice(0, 3)); NAME[0] = pack.letters[3] || 'A'; }
     
    const ranks = DK && pack.letters ? [...NAME.slice(0, -4), ...pack.letters.slice(0, 3), pack.letters[3] || 'A'] : NAME;
    const it = pack.cols === 10;
    view.dress();
    document.documentElement.toggleAttribute('data-fixedback', !!pack.fixedBack);  
     
    els.forEach((e, c) => {
      if (JOK && c >= 52) return e.setAttribute('aria-label', label(c));
      e.firstChild.style.setProperty('--r', col(c));
      e.setAttribute('aria-label', label(c));
      const rank = it ? kk(c) + ((ES || BR || TU) && kk(c) >= 7 ? 3 : 1) : pack.indices?.[col(c)] ?? ranks[kk(c)];
      view.face(e, rank, SUIT[suit(c)]);
    });
  }
  const add = (tag, cls, text = '') => { const e = document.createElement(tag); e.className = cls; e.textContent = text; board.append(e); return e; };
  const deckSlot = add('div', 'slot'), pileSlot = [add('div', 'slot'), add('div', 'slot')];
   
  if (pack.src && !pack.letters) board.style.setProperty('--deck', `url(${view.source()})`);
  els.forEach((e) => board.append(e));
   
  if (TB || G === 'pisti') [T.cardSeats.left,T.cardSeats.right] = [T.cardSeats.right,T.cardSeats.left];
  const players = CardReview.seats(cfg,2,render,true);
  const tags = [add('span', 'tag', T.you), add('span', 'tag', T.cpu)], left = add('span', 'tag count'), say = add('p', 'say');
  const trumpTag = BS || DK || SH ? add('span', 'tag trump') : null;  
   
  const act = DK || SH ? add('button', 'act') : null;
  const exchange = BR ? add('button', 'act may', T.change) : null;
  if (BR) {
    exchange.type = 'button'; exchange.hidden = true;
    exchange.onclick = () => { if (!busy && !S.done && S.turn === 0 && R.change(S, 0)) { render(); save(); } };
  }
  if (DK) { pileSlot[0].style.display = 'none'; tags[0].style.display = 'none'; tags[1].textContent = T.outPile; act.type = 'button'; act.hidden = true; act.onclick = () => doAct(); }
  if (SH) { for (const e of [...pileSlot, ...tags]) e.style.display = 'none'; act.type = 'button'; act.hidden = true; act.onclick = () => doAct(); deckSlot.onclick = () => drawCard(); }
  const countTag = wide ? add('span', 'tag') : null;
  if (PY || G === 'whot') pileSlot[0].style.display = '';
  if (PY) { $('p1').parentNode.after(Object.assign(document.createElement('span'), { id: 'dealNo' })); }
  say.dir = 'auto'; say.setAttribute('aria-live', 'polite');

   
  const sung = TU && add('span','sung');
  if (TU) sung.setAttribute('aria-live','polite');
  const song = s => s===9 ? T.kings : s===8 ? T.horses : s===suit(S.trump) ? T.forty : T.twenty+view.suit(s);
  function tuteTip() {
    const a=S.trick[0]?.[1], t=suit(S.trump);
    if (a===undefined) return told ? T.leadTip : T.tap;
    if (S.deck.length && suit(a)!==t) return T.turn;
    const c=R.legal(S)[0];
    if (suit(c)!==suit(a)) return suit(c)===t ? T.cut : T.turn;
    if (!S.deck.length && R.beats(a,c,t)) return T.mount;
    return suit(a)===t ? T.drag : T.follow;
  }
  async function tuteCante() {
    const choices=R.cantes(S), p=S.turn;
    if (!choices.length) return;
    const i=p ? 0 : await question(T.songs,[...choices.map(x=>T.sing+song(x)),T.skip]);
    const s=choices[i];
    if (s===undefined || !R.sing(S,s)) return;
    S.declaration=[p,s];
    render(); await hold(1350);
  }
  const declaration = () => S.declaration ? who(S.declaration[0])+' · '+song(S.declaration[1]) : S.message || '';
  function endTute() {
    const r=R.score(S);
    if (!S.done) {
      match=match.map((v,p)=>v+r.total[p]); S.done=true;
      if (won()) wins[r.total[0]?0:1]++;
      busy=false; save(); render();
    }
    const over=won(), rows=S.tute ? [] : [[T.cards,r.cards],[T.songs,r.songs],[T.last,r.last],[T.points,r.pts]];
    rows.push([T.games,r.total]); if (goal()>1) rows.push([T.game,match]);
    const html=(S.tute ? '<p>'+esc(declaration())+'</p>' : '')+
      '<table><thead><tr><th></th><th>'+esc(T.you)+'</th><th>'+esc(T.cpu)+'</th></tr></thead><tbody>'+
      rows.map(([name,v])=>'<tr'+(name===T.points || name===T.games?' class="sum"':'')+'><th>'+esc(name)+'</th><td>'+v[0]+'</td><td>'+v[1]+'</td></tr>').join('')+'</tbody></table>';
    finish(over ? r.total[0] ? T.won : T.lost : T.handEnd,!!r.total[0],html,over);
  }

   
  let choosing = false;
  const partners = (TB || G === 'pisti') && [1,2,3].map(() => add('span','tag')), newest = G === 'pisti' && add('span','tag');
  const seats = SD && range(4).map(() => add('span','tag seat')), status = SD && add('div','holder');
  const decisions = SD && add('div','decisions'), goOn = SD && document.createElement('button'), stop = SD && document.createElement('button');
  if (SD) {
    status.setAttribute('aria-live','polite'); decisions.append(goOn,stop);
    goOn.onclick = () => {
      if (S.swap) return sedmaMove('swap');
      const cards = R.moves(S).filter(Number.isInteger);
      if (cards.length === 1) return sedmaMove(cards[0]);
      choosing = true; render(); els[cards[0]].focus();
    };
    stop.onclick = () => sedmaMove(S.swap ? 'keep' : 'stop');
  }
  const sedmaStart = () => R.start(T.country==='hu' ? Math.floor(Math.random()*rules.players) : 0,ruleSet());
  const who = p => players.names[p];
  const side = p => S.n === 4 ? p ? T.them : T.us : who(p);
  function sedmaLayout(W,room,g) {
    const side = Soli.sideways();
    const ratio = pack.ratio, cw = Math.floor(Math.min(114,(W-4*g)/4,side ? Math.min(54,(room-50)/3/ratio) : Math.max(58,(room-145)/3/ratio)));
    const ch = cw*ratio, yMid = ch+(side ? 36 : 69), yLow = yMid+ch+(side ? 9 : 66);
    board.classList.toggle('side-sedma',side);
    clearEdge(2);
    geo = {W,cw,ch,yMid,yLow,g,side,trick:W/2,deck:[5,yMid]};
    board.style.setProperty('--cw',cw+'px'); board.style.setProperty('--ch',ch+'px'); board.style.height = yLow+ch+6+'px';
    view.layout(cw,cw<84 || !art);
    deckSlot.style.transform = 'translate(5px,'+yMid+'px)';
    left.style.left = (side ? 5+cw+18 : 5+cw/2)+'px'; left.style.top = (side ? yMid+ch/2 : yMid+ch+12)+'px';
    status.style.top = (side ? yLow+ch/2-14 : yMid-35)+'px';
    decisions.style.top = (side ? yLow+ch/2-22 : yLow-55)+'px';
    for (const e of [...tags,...pileSlot]) e.hidden = true;
  }
   
   
  function sedmaPlaces(trick) {
    const {W,cw,ch,yMid,g} = geo, duo = S.n === 2, order = [1,2,0,3].filter(p => p < S.n), rounds = Math.ceil(trick.length/S.n), cols = duo ? 2*rounds : S.n;
    const area = W-cw-28, deep = duo ? 1 : 1+.26*(rounds-1), room = ch+6;  
    const scale = Math.min(1,room/ch/deep,duo ? area/(cw*(1+.62*(cols-1))) : (area-g*(cols-1))/(cols*cw)), width = cw*scale, high = ch*scale;
     
    const step = Math.min(width+g,(area-width)/Math.max(1,cols-1)), from = Math.max(cw+20,(W-width-step*(cols-1))/2), free = room-high*deep;
    return trick.map(([p],i) => [from+(duo ? i : order.indexOf(p))*step-(cw-width)/2,
      yMid-2+free*(!p ? 1 : p === 2 || duo ? 0 : .5)+(duo ? 0 : Math.floor(i/S.n)*.26*high)-(ch-high)/2,scale]);
  }
  function sedmaCards(set) {
    const {W,cw,ch,yLow,g} = geo, lying = !S.trick.length && S.over && !S.burn ? S.closing || [] : S.trick;
    const fan = (h,x,y,space,own) => {
      const step = Math.min(cw+g,(space-cw)/Math.max(1,h.length-1));
      h.forEach((c,i) => { if (!pending.has(c)) set(c,x-cw/2+step*(i-(h.length-1)/2),y,own,300+i); });
    };
     
    const aside = geo.side ? cw/2+6 : Math.max(0,(3*Math.min(cw+g,(W-cw)/3)+cw-W)/2+cw+18);
    fan(S.hand[0],W/2-aside,yLow,W-2*aside,true);
    seats.forEach((e,p) => {
      e.hidden = !p || p>=S.n; if (e.hidden) return;
      const x = S.n===2 ? W/2 : W*(2*p-1)/6;
      fan(S.hand[p],x,2,S.n===2 ? W*.5 : W/3-12,S.burn===4 && p===S.winner);
      e.textContent = who(p); e.style.left = x+'px'; e.style.top = ch+(geo.side ? 18 : 15)+'px';
      e.classList.toggle('on',S.over ? S.winner===p : S.turn===p && !S.take);
    });
     
    const small = S.n===4 ? .6 : 1;
    S.pile.forEach((a,p) => a.forEach((c,i) => {
      const d = Math.min(i,12)*.3, k = p ? small : 1;
      set(c,W-cw*(1+k)/2-2-d,(p ? k<1 ? ch+24-ch*(1-k)/2 : 2 : yLow)-d,false,i,0,a.length-i>4);
      if (k<1) els[c].style.setProperty('--played',k);
    }));
    CardReview.light(seats.map((e,p) => p && e),S.n===4 && (p => p%2),S.hand,els,lying,S.over || S.take ? -1 : S.turn);
    const places = sedmaPlaces(lying);
    const best = holding(lying);
    lying.forEach(([,c],i) => {
      const [x,y,scale] = places[i];
      set(c,x,y,true,400+i);
      els[c].style.setProperty('--played',scale);
    });
    els.forEach((e,c)=>{ if (!lying.some(x=>x[1]===c) && !(small<1 && S.pile[1].includes(c))) e.style.removeProperty('--played'); e.classList.toggle('holding',c===best && !S.done); });
  }
   
  const holding = trick => trick.filter(([p,c]) => p===S.winner && (!kk(c) || kk(c)===kk(trick[0][1]))).at(-1)?.[1] ?? -1;
  function sedmaStats(ready) {
    const decision = ready && (S.swap || S.trick.length && S.lead===0 && !choosing);
    decisions.hidden = !ready;
    goOn.textContent = S.swap ? T.swap : T.more;
    stop.textContent = S.swap ? T.keepHand : S.winner%2 ? T.stop : T.takeNow;
    status.textContent = S.burn ? T.burn+' · '+who(S.winner) : S.trick.length ? T.holds+' · '+who(S.winner) : S.swap && ready ? T.swapTip : ready || S.over ? '' : who(S.turn);
    if (!decision) {
      decisions.textContent = ready ? choosing ? T.pick : T.tap : '';
      if (ready && choosing) decisions.append(stop);
    } else if (!goOn.isConnected) { decisions.textContent = ''; decisions.append(goOn,stop); }
    for (const p of [0,1]) $('p'+p).parentNode.firstChild.textContent = side(p)+' ';
  }
  function sedmaMove(c) {
    if (busy || S.turn || !R.moves(S).includes(c)) return render();
    busy = true; choosing = false; R.play(S,c); Soli.played(); save(); render(); run(next);
  }
  async function sedmaNext() {
    for (;;) {
      if (S.over) {
        const r = R.score(S), gain = [0,0];
        if (r.win>=0) { gain[r.win]=r.value; if (!S.done) match[r.win]+=r.value; }
        const over = won(); if (!S.done && over) wins[r.win]++;
        S.done = true; save(); render();
        const row = (title,a) => '<tr class="sum"><th>'+esc(title)+'</th><td>'+a.join('</td><td>')+'</td></tr>';
        const title = over ? r.win ? T.lost : T.won : r.win<0 ? T.noScore : T.handEnd;
        const html = '<table><thead><tr><th></th><th>'+esc(side(0))+'</th><th>'+esc(side(1))+'</th></tr></thead><tbody>'+
          (S.burn ? '' : row(T.cards,S.pile.map(R.points)))+
          (S.o.country==='cs' && !S.burn ? row(T.last,S.winner%2?[0,10]:[10,0]) : '')+
          (S.o.country==='hu' && r.pts[0]===40 ? row(T.last,S.winner%2?['','✓']:['✓','']) : '')+
          row(S.burn ? T.burn : T.gain ?? T.points,gain)+row(T.game,match)+'</tbody></table>';
        finish(title,!r.win,html,over); return;
      }
      if (S.take) {
        await hold(1150);
        S.closing = S.trick.slice(); const drawn = R.collect(S);
        if (drawn.length) await dealFrom(drawn); else { render(); await hold(300); }
        continue;
      }
      if (!S.turn) { busy=false; save(); render(); const c=kept(); if (c!=null) play(c); return; }
      await think(700);
      const move=R.choose(S,S.turn,level), p=S.turn;
      if (Number.isInteger(move)) Soli.speak(who(p),label(move));
      R.play(S,move); render();
      if (move==='swap') {
        status.textContent=who(p)+' · '+T.swapped;
        await hold(1800);
      }
    }
  }

   
  const buttons = {};
  if (SIX) {
    board.classList.add('sixty');
    for (const id of ['close','swap','draw','call','pass']) {
      const may = ['close','swap','call'].includes(id);  
      const b = buttons[id] = add('button','act '+id+(may ? ' may' : ''),id === 'draw' ? T.drawCard : T[id]); b.hidden = true; b.type = 'button';
      b.onclick = () => {
        if (busy || S.done || S.turn || !R.actions(S).includes(id)) return;
         
        if (id === 'call' && S.pts[0] < 66) Soli.confirmNew({ sure: T.tooFew, keep: T.keep, neu: T.call }, () => sixtyMove(id));
        else sixtyMove(id);
      };
    }
  }
   
  const counted = () => (rules.show ?? level < 3) && !S.o.sharp;
  const claims = () => counted() && S.pts[0] < 66 ? R.actions(S).filter((id) => id !== 'call') : R.actions(S);
  function sixtyStats(ready) {
    const moves = ready ? claims() : [], closed = S.closed >= 0, enough = counted() && moves.includes('call');
    for (const id in buttons) buttons[id].hidden = !moves.includes(id);
    buttons.pass.classList.toggle('may', enough);  
    buttons.pass.textContent = S.meld ? T.pass : T.give;
    if (geo.actions) {  
      const shown = Object.values(buttons).filter(b => !b.hidden), gap = shown.length > 2 ? 6 : 8, all = shown.reduce((h, b) => h + b.offsetHeight + gap, -gap);
      let y = Math.max(geo.yMid - 4, geo.yMid + geo.ch * .56 - all / 2);
      for (const b of shown) { b.style.left = geo.actions + 'px'; b.style.top = y + b.offsetHeight / 2 + 'px'; y += b.offsetHeight + gap; }
    }
    tags[0].textContent = T.you + (counted() ? ' · '+S.pts[0] : '');
    if (closed) left.textContent = T.closed;
    left.style.left = Math.max(geo.cw/2,left.offsetWidth/2+2)+'px';
    if (AT) {
      $('p0').textContent = S.round?.[0] ?? 7-match[0]; $('p1').textContent = S.round?.[1] ?? 7-match[1];
      $('goal').parentElement.firstChild.textContent = T.bummerl+' ';
      $('goal').textContent = S.bum.join(' : ');
    }
    tell(S.done ? '' : enough ? T.enough : S.note || (ready ? S.draw ? moves.includes('close') ? T.takeTip : T.drawCard : S.meld ? moves.includes('call') ? T.meldTip : T.pass : !S.hand[0].length ? T.lastTip : !told ? T.tap : T.turn : ''));
  }
  function sixtyMove(m) {
    Soli.moved?.();
    busy = true; told = true; S.note = '';
    run(async () => { await sixtyStep(m); await next(); });
  }
  async function sixtyStep(m) {
    const cpu = S.turn, drawn = R.play(S,m);
    const msg = m === 'close' ? T.closed : m === 'swap' ? T.changed : m === 'call' ? T.called : S.meld ? S.meld+' '+SUIT[suit(m)] : '';
    if (cpu && Number.isInteger(m)) Soli.speak(T.cpu,label(m));
    if (msg && !cpu && m === 'close') S.note = T.turn;
    else if (msg) {  
      const who = cpu ? T.cpu : T.you;
      S.note = S.note ? S.note+' · '+(S.note.startsWith(who) ? msg : who+' · '+msg) : who+' · '+msg;
    }
    render(); save();
    if (drawn.length) await dealFrom(drawn.map((x) => x[1]));
    else if (msg) await hold(m === 'call' ? 1700 : 680);
  }
  async function sixtyNext() {
    while (!S.result) {
      if (S.trick.length === 2) {
        await hold(900); S.closing = S.trick.slice(); const drawn = R.collect(S); save();
        if (drawn.length) { pending = new Set(drawn.map((x) => x[1])); render(); await hold(360); await dealFrom([...pending]); }
        else { render(); await hold(360); }
      } else if (S.turn) {
        busy = true; render(); await think(600); await sixtyStep(R.choose(S,1,level));
      } else if (claims().join() === 'pass') {  
        busy = true; await sixtyStep('pass');
      } else { busy = false; save(); render(); const c = kept(); if (c != null) play(c); return; }
    }
    const {w,v,why} = S.result;
    if (!S.done) {
      const result = R.tally(S,match);
      match = result.total; S.over = result.over; S.done = true; if (S.over) wins[w]++;
    }
    const over = S.over;
    busy = false; save(); render();
    const rows = [[T.eyes,S.pts],[T.gamePoints,[w === 0 ? v : 0,w === 1 ? v : 0]],[T.game,S.round]];
    if (AT && S.o.target > 1) rows.push([T.bummerl,S.bum]);
    const line = why === 'wrong' ? T.wrong+(S.closed>=0 && w!==S.closed ? ' · '+T.failed : '') : S.closed >= 0 && w !== S.closed ? T.failed : why === 'last' ? T.last : T.claimed.replace('{}',S.pts[w]);
    const html = '<p>'+view.text(line)+'</p><table><thead><tr><th></th><th>'+esc(T.you)+'</th><th>'+esc(T.cpu)+'</th></tr></thead><tbody>'+
      rows.map(([name,r],i) => '<tr'+(i ? ' class="sum"' : '')+'><th>'+esc(name)+'</th><td>'+r[0]+'</td><td>'+r[1]+'</td></tr>').join('')+'</tbody></table>';
    finish(over ? (w ? T.lost : T.won) : w < 0 ? T.draw : w ? T.handLost : T.handWon, !w, html, over);
  }

   
   
  const wraps = SH || DK;
   
  const stockCount = () => S.deck.length + Math.max(0, S.pile.length - 1);
  const penaltyCount = () => Math.min(S.draw, stockCount(), G==='onecard' && S.o.limit ? 20-S.hand[S.turn].length : Infinity);
  const answerPrompt = () => {
    const n = penaltyCount();
    if (!n) return T.pass;
    if (T.daymatch && !R.moves(S).some(m => m.c != null)) return T.take.replace('{}',n);
    return T.mustAnswer;  
  };
  const phone = matchMedia('(max-width: 760px) and (orientation: portrait)');
   
  let most = 0;
  const held = () => { const n = S?.hand[me].length || 0; return most = SH ? Math.max(most, n) : n; };
  function handLayout(W, cw, g) {
    const actionWidth = DK ? Math.max(112, cw * 1.24) : 0;
    const width = W - (DK && W < 600 ? 0 : Math.max(actionWidth + g, DK && pack.signs ? 130 : 0));
     
     
    const own = view.national(), ch = cw * (pack.ratio || 1.454);
    const corner = own ? cw*.62 : PR ? 36 : PY ? 24 : Math.max(24, Math.min(28, cw*.37));
    const perRow = Math.max(1, 1 + Math.floor((width - cw) / corner));
    const size = held(), rows = Math.max(1, Math.ceil(size / perRow));
     
    const packed = phone.matches && SH && !wide && rows > 2;
    const across = Math.max(9, 1 + Math.floor((width - cw) / 36));
    const stepY = own ? PR && rows === 2 ? ch+5 : ch*(PR ? .62 : packed ? .42 : .56) : packed ? 38 : PR ? 48 : PY ? 58 : cw*.73;
     
    return {actionWidth, width, size, rows: packed ? Math.ceil(size / across) : rows, kept: DK && phone.matches ? 2 : 1, stepY, packed, full: packed ? across : perRow};
  }
   
  let sunk = 0;
  function clearEdge(at) {
    const rim = board.getBoundingClientRect().top - board.parentNode.getBoundingClientRect().top - sunk, need = at < 0 ? 0 : Math.max(0, 11 - rim - at);
    if (need !== sunk) board.style.top = (sunk = need) + 'px';
  }
  function layout() {
    const W = board.clientWidth, g = Math.max(6, Math.min(14, W * 0.012)), top = board.getBoundingClientRect().top + scrollY - sunk;
    const aboveHand = (SC || PILE || TR && !SD && !TU && !SIX) && (TS || W < (G === 'xeri' || TB ? 1250 : 980));
     
    const four = TB && S?.n === 4;
    const narrowDraw = SH && !wide && W < 820;
     
     
     
    const flat = Soli.sideways();
    const promptGap = DK ? W < 600 ? 50 : 28 : narrowDraw ? 50 : SIX ? 34 : aboveHand ? SC ? 30 : 36 : 0;
    const available = partners ? Math.min(innerHeight,Soli.height()) : Soli.height() + (G === 'whot' ? Soli.spare() : 0);
    const room = Math.max(partners ? 230 : flat ? 270 : SIX ? 322 : DK ? 358 : 380, available - top - (flat ? 42 : 58) - promptGap - (wide ? 86 : 0)), B = BS || PILE || DK || SH, many = TU || SIX || TS || DK || SH || G === 'xeri';  
    if (SD) return sedmaLayout(W,room,g);
     
     
    const split = (TU && W < 600) || (TS && (phone.matches || !flat && W < 900 && view.national()));
     
    const whole = split && view.national();
    const line = treseta ? 36 : 24;  
    const fit = (cw) => { const ch = cw * (pack.ratio || 1.454), gy = TU ? split ? 42 : 64 : SIX ? 30 : SC && aboveHand ? 16 : Math.max(line, ch * 0.13), mid = SC && Math.floor((W - (four ? cw + 3 * g : 0) + g) / (cw + g)) < 7 ? 2 : 1; return { ch, gy, mid, h: (split ? ch+g : 0) + ch * (2 + mid) + gy * 2 + (mid - 1) * g + (TR ? ch * 0.12 : DK ? ch * 0.22 : 0) }; };
     
     
    let cw = Math.min(122, (W - 3 * g) / 4.25, B ? (W - 2 * g) / 3.8 : TS ? (W - 2 * g) / 3.3 : (W - 2 * g) / 4.05);
    if (DK && S?.hand.length>2 && W<600) cw=Math.min(cw,(W-24-S.hand.length*25)/2.76);
    if (split) {
      cw=Math.min(cw,(W-4*g)/5.24);
      if (TS && !whole) cw=Math.min(cw,Math.max(42,(innerHeight-top-94-g)/(3*(pack.ratio || 1.454))));
    }
    while (cw > (whole ? 44 : flat ? 48 : 58)) {
      const hand = wraps && handLayout(W,cw,g);
      if (fit(cw).h + (hand ? hand.stepY * (Math.max(hand.rows,hand.kept)-1) : 0) <= room) break;
      cw -= 2;
    }
    if (treseta && whole && phone.matches) {
      const roomForCards = available-top-line-47-g-64;
      cw = Math.min(cw, Math.max(35,roomForCards/(4*pack.ratio)));
    }
    const hand = wraps ? handLayout(W,cw,g) : null, packed = !!hand?.packed;
    if (packed) {
       
      const faces = available - top - 56 - 48 - hand.stepY * (hand.rows - 1);
      cw = Math.min(cw, Math.max(44, faces / (2 * (pack.ratio || 1.454))));
    }
     
     
    if (SH && !wide && !packed && !flat && matchMedia('(pointer: coarse)').matches) {
      const across = Math.max(1,1+Math.floor((hand.width-cw)/40));
      const rows = Math.ceil(hand.size/across);
      if (rows > hand.rows && rows <= 3) {
        hand.rows = rows; hand.full = across;
        hand.stepY = Math.max(40, view.national() ? cw*pack.ratio*.56 : cw*.55);
      }
    }
    const { ch, gy: free0, mid } = fit(cw), tight = SC && aboveHand, gy = tight ? line : free0 + (partners ? 6 : 0), under = tight ? 8 : free0,  
      pileX = W - cw * 1.24;
    const compact = phone.matches && (split || PY || DK || SH || TS || G === 'xeri');
    board.classList.toggle('compact-hand',compact);
    if (SH && !wide) board.classList.toggle('packed',packed);
    const ownRows = PR && view.national(), extraRows = SH && (!wide || ownRows) && !packed ? hand.stepY * (hand.rows-1) : 0;
    const peek = whole ? ch : compact ? Math.max(DK ? cw+2 : 19, Math.min(ch*.7, innerHeight-top-extraRows-ch*(split ? 3 : 2)-(TU ? 140 : PY || ownRows ? 150 : 118))) : ch;
     
    const short = flat && !compact && (TU || wide || SIX || TS);
    const yMid = packed ? 12 : compact ? peek + (TU ? 32 : SH ? 14 : line) : ch + (short ? 7 : gy);
    clearEdge(peek - ch);
    const yLow = yMid + mid * ch + (mid - 1) * g + (packed ? 44 : short ? SIX ? 48 : 44 : compact ? TU ? 48 : DK ? 82 : wide ? 76 : PILE ? 54 : TS ? 47 : 62 :
      promptGap + (wide ? 86 : 0) + under + (TR ? ch * 0.12 : DK ? ch * 0.22 : 0));
    const handW = 3 * cw + 2 * g; let myC = many || partners ? (pileX - g) / 2 : W / 2; if (myC + handW / 2 > pileX - g) myC = Math.max(handW / 2, pileX - g - handW / 2);
     
    const edge = W < 600 ? 5 : 0, side = Math.min(W * .23, cw * 1.4);
     
    const nameAt = e => Math.min(W - e.offsetWidth / 2 - (treseta ? 8 : 5), pileX + cw / 2), pileLabel = nameAt(tags[1]), oppR = Math.min(pileX, pileLabel - tags[1].offsetWidth / 2) - g;
    const narrow = narrowDraw && !packed;  
    const deck = SH ? [packed ? W * .29 - cw / 2 : narrow ? Math.max(4, W * .47 - cw * 2.12) : W / 2 - side - cw / 2, yMid] : [edge, TR || PILE ? yMid : four ? yMid + (mid - 1) * (ch + g) / 2 : 0], free = oppR - edge - (DK ? cw * 1.76 + g * 2 : cw * 1.1 + g), step = TR || PILE || DK || SH ? cw + g : Math.max(cw * (TB ? 0.2 : 0.3), Math.min(cw + g, (free - cw) / (TB ? 5 : 2)));
     
    const trick = Math.max(W / 2, edge + cw * (B ? 1.76 : 1.1) + g + cw + g / 2), midH = mid * ch + (mid - 1) * g;
    const pileC = wide || narrow ? W * 0.47 : packed ? W * .5 : SH ? W / 2 + side : Math.max(myC, edge + cw * 1.76 + g + cw * 0.72);  
    geo = { W, g, cw, ch, gy, peek, packed, compact, whole, yMid, yLow, pileX, mid, step, split, narrowDraw, aboveHand, oppC: SH && !partners ? W / 2 : myC, oppL: TR || PILE || SH ? 0 : oppR - free, oppR: SH && !partners ? W - edge : oppR, oppRoom: SH && !partners ? W - 2 * edge : oppR, free, myC, deck, trick, midH, pileC, seats: S?.n, tableL: four ? edge + cw + 2 * g : 0 };
    board.style.setProperty('--cw', `${cw}px`); board.style.setProperty('--ch', `${ch}px`); board.style.height = `${yLow + ch + 6 + (split ? ch+g : 0)}px`;
    view.layout(cw, G === 'whot' || cw < 84 || !art);
    const at = (e, x, y) => { e.style.transform = `translate(${x}px,${y}px)`; }, pin = (e, x, y) => { e.style.left = `${x}px`; e.style.top = `${y}px`; };
    at(deckSlot, ...deck); at(pileSlot[1], pileX, 0); at(pileSlot[0], pileX, yLow);
    pin(tags[1], pileLabel, ch + (treseta ? 17 : 12)); pin(tags[0], nameAt(tags[0]), yLow - (treseta ? 20 : partners ? 15 : 12)); pin(left, deck[0] + cw / 2, deck[1] + ch + (treseta ? 17 : 12));
    geo.trumpX = SH ? pileC : deck[0] + cw * (DK ? 0.5 : 0.88);
    if (trumpTag) pin(trumpTag, geo.trumpX, deck[1] + (DK ? ch + 12 : -12));  
     
    if (compact && TS) {
      geo.myC = W / 2;
      at(pileSlot[0],pileX,yMid);
      pin(tags[0],nameAt(tags[0]),yMid+ch+(treseta ? 21 : 17));  
    }
    if (compact && !SH) {
      at(pileSlot[1],pileX,peek-ch);
      pin(tags[1],pileLabel,peek+(treseta ? 17 : 12));
      if (DK) {
        at(deckSlot,edge,peek-ch);
        pin(left,edge+cw/2,peek+12);
        pin(trumpTag,geo.trumpX,peek+12);
      }
    }
    if (TU) {
       
      const covered = short && myC - (8*(cw+g)-g)/2 < cw*.88 + 58;
      if (covered) geo.trumpX = cw*1.76 + 66;
      pin(trumpTag, geo.trumpX, covered ? yMid + ch/2 : yMid - 14);
      pin(tags[1],pileLabel,peek+12);
      sung.style.top=(short ? ch+32 : yMid-22)+'px';  
      board.style.setProperty('--cante',(yLow-(split || short ? 21 : 32))+'px');
    }
    if (SIX) {
      pin(trumpTag, cw * .86, yMid - 13);
      pin(tags[1], pileLabel, ch+12);
      if (short) {  
        const start = cw*1.76 + 56, row = yLow-59;
        pin(buttons.close, start, row); pin(buttons.swap, start+100, row);
        pin(buttons.draw, start+100, row); pin(buttons.call, W-54, row); pin(buttons.pass, W-164, row);
      }
      geo.actions = short ? 0 : Math.min(W - 52, trick + g / 2 + cw + 62);
    }
    if (wraps) geo.hand = hand;
    if (wide) {
      const x = Math.min(W - 58, pileC + Math.max(cw * (PR ? 2 : 1.75), 141));
      geo.myC = W / 2; geo.oppC = (W - (PR ? 110 : 100)) / 2; geo.pileX = geo.oppR = W; geo.deck = [Math.max(4, pileC - cw * 2.12), yMid];
      at(deckSlot, ...geo.deck); at(pileSlot[0], pileC - cw / 2, yMid);
      if (short) pin(left, geo.deck[0] - 18, yMid + ch / 2); else pin(left, geo.deck[0] + cw / 2, yMid + ch + 12);  
      pin(trumpTag, x, yMid + ch / 2 - 26); pin(act, x, yMid + ch / 2 + 25);
      pin(countTag, W - 46, peek/2);
      return;
    }
    if (SH) {
      geo.myC = geo.oppC = W / 2;
      geo.pileX = W; at(pileSlot[0], pileC - cw / 2, yMid);
      beside();
    } else if (act) {
       
      act.style.maxWidth = (geo.hand.actionWidth - g) + 'px';
      act.classList.add('besideHand');
      pin(act, W - geo.hand.actionWidth / 2, W < 600 ? yLow - (compact ? 33 : promptGap / 2) : yLow + ch / 2);
    }
  }

   
  function beside() {
    if (!SH || wide) return;
    const { W, cw, ch, g, yMid, pileC, narrowDraw } = geo, from = pileC + cw * .71 + Math.max(g, 10), room = W - from - 6, own = narrowDraw ? [] : [say];
    for (const e of [trumpTag, act, ...own]) e.style.maxWidth = room + 'px';
    const shown = [trumpTag, act, ...own].filter(e => e.offsetWidth && e.textContent), half = Math.max(0, ...shown.map(e => e.offsetWidth)) / 2;
    const x = Math.min(from + room / 2, from + half + 14), above = trumpTag.offsetWidth && trumpTag.textContent, high = trumpTag.classList.contains('calledSuit') ? 84 : 69;
     
    const down = above && !narrowDraw ? Math.max(0, Math.min(high + 5 + geo.peek - yMid - ch / 2, geo.yLow - yMid - ch / 2 - 52)) : 0, mid = yMid + ch / 2 + down;
    const put = (e, y) => { e.style.left = x + 'px'; e.style.top = y + 'px'; };
    if (narrowDraw) { put(trumpTag, mid - 28); put(act, above ? mid + 22 : mid); }
    else { put(act, mid + 26); put(trumpTag, mid - 58); if (!say.classList.contains('big')) put(say, mid - 22); }
    if (!wide) say.classList.toggle('twice', !!act.offsetWidth && act.textContent.trim() === say.textContent.trim());  
    board.style.setProperty('--suitX', x + 'px'); board.style.setProperty('--suitY', (narrowDraw ? mid - 28 : mid - 66) + 'px');
  }
   
  function together(button, y, room, x = geo.W / 2) {
    const gap = 14, w = button.offsetWidth; say.style.maxWidth = room - w - gap + 'px';
    const all = say.offsetWidth + gap + w, from = Math.max(x - room / 2, x - all / 2);
    say.style.left = from + say.offsetWidth / 2 + 'px'; button.style.left = from + all - w / 2 + 'px'; say.style.top = button.style.top = y + 'px';
  }

   
  function render() {
    if (!S) return;
    if (busy) board.querySelectorAll('.hint').forEach(e => e.classList.remove('hint'));
    if (SD || partners) players.resize(S.hand.length);
    if (!DK) tags.forEach((tag,p)=>tag.textContent=side(p));
     
    if (!SD && !DK && !SH) tags[0].hidden = !treseta && !SIX && S.n !== 4 && !(TS && geo.compact) && tags[0].textContent === T.you;
    if (wraps && geo.hand.size !== held() || TB && geo.seats !== S.n) layout();
    const { cw, ch, g, W, yMid, yLow, pileX, mid, step, oppC, myC, deck: [dx, dy], trick } = geo, put = new Map();
    const set = (c, x, y, up, z, rot = 0, deep = false) => put.set(c, { x, y, up, z, rot, deep }), legal = new Set(SD ? R.moves(S) : SIX || TU ? R.legal(S) : TS ? R.legal(S, 0) : (DK || SH) && S.turn === me ? R.moves(S).filter((m) => m.c !== undefined).map((m) => m.c) : []);
    S.deck.forEach((c, i) => { if (((BS || DK) && c === S.trump && (!SIX || S.closed < 0)) || (G === 'pisti' && i === 0)) set(c, dx + cw * 0.527, dy, true, 1, 1); else { const d = Math.min(i, 8) * 0.35; set(c, dx - d, dy - d, !!S.o?.open && i === S.deck.length - 1, 2 + i, 0, S.deck.length - i > 6); } });
    [...pending].forEach((c, i) => set(c, dx - 3.2, dy - 3.2, false, 120 + i));
    if (partners) partners.forEach((tag,i)=>{
      tag.hidden=S.n!==4 || S.done;
      if (tag.hidden) return;
      const p=3-i, h=S.hand[p], width=(pileX-g)/3, x=width*(i+.5);
      const seen=TB ? cw*.72+g : cw, gap=Math.min(TB ? seen : cw+g, Math.max(0,width-seen-g)/Math.max(1,h.length-1));  
      h.forEach((c,j)=>{ if (!pending.has(c)) set(c,x-cw/2+gap*(j-(h.length-1)/2),0,false,300+j); });
      tag.textContent=who(p)+' · '+h.length;
      Object.assign(tag.style,{left:x+'px',top:(geo.peek+12)+'px',maxWidth:(width-4)+'px',overflow:'hidden',textOverflow:'ellipsis'});
      tag.classList.toggle('on',S.turn===p);
    });
    if (partners) {  
      const laid = newest && S.n===4 && !S.done && S.by>=0 && S.table.length ? [[S.by,S.table.at(-1)]] : [];
      if (newest) newest.hidden = !laid.length || !!float || peeking;
      if (newest && !newest.hidden) {
        newest.textContent = who(S.by); const close = yLow-yMid-ch < 40;
        newest.style.left = geo.pileC-(close ? cw*.71+12+newest.offsetWidth/2 : 0)+'px'; newest.style.top = yMid+ch+(close ? -ch/2 : 17)+'px';
      }
      CardReview.light(S.n===4 ? [null,...[...partners].reverse()] : [],p => p%2,S.hand,els,laid,S.done || S.n!==4 ? -1 : S.turn);  
    }
    if (DK) durakSeats();
    if (!SD) for (const p of [0, 1]) {
      if (DK && (covered || p && !seatRow.hidden)) continue;
       
      const order = (c) => TB ? kk(c) * 4 + suit(c) : (DK && S.o.right!==false && suit(c) === S.ts ? 4 : suit(c)) * 20 + kk(c), h = p ? S.hand[p] : [...S.hand[me]].sort((a, b) => order(a) - order(b)), room = wide && p ? W - 110 : p && DK ? geo.free : !p && TS && geo.compact ? W - g : p ? geo.oppRoom : pileX - g, sp = Math.min(p ? step : cw + g, h.length > 1 ? (room - cw) / (h.length - 1) : cw), all = cw + sp * (h.length - 1),
        x0 = p && geo.oppL ? Math.max(geo.oppL, Math.min((W - all) / 2, geo.oppR - all)) : Math.max(0, p ? Math.min(oppC - all / 2, geo.oppR - all) : myC - all / 2), y = p ? 0 : yLow;
      if (PR && p) countTag.style.left = Math.min(W-52, Math.max(W/2 + cw*2.7, x0 + sp*(h.length-1) + cw + 60)) + 'px';
      if (geo.packed && p) {
        h.forEach((c,i) => { if (!pending.has(c)) set(c, W*.1-cw/2+i*Math.min(3,W*.1/h.length), yMid, false, 300+i); });
        continue;
      }
      if (!p && wraps) {
        const {width,stepY,kept} = geo.hand, rows = Math.min(geo.hand.rows, Math.ceil(h.length / geo.hand.full) || 1), per = Math.ceil(h.length / rows);
        const gap = Math.min(cw + g, (width - cw) / Math.max(1, per - 1));
        board.style.height = (yLow + ch + 6 + stepY * (Math.max(geo.hand.rows,kept) - 1)) + 'px';
        if (!wide) {
          board.classList.toggle('overlap', view.national() && !pack.signs && gap < cw && h.length > 1);
          board.style.setProperty('--corner', Math.min(24, gap * .75, cw * .27) + 'px');
        }
        if (PR) board.classList.toggle('packed', gap < cw*.92 || rows > 1);
        if (PY) {
          board.style.setProperty('--corner', Math.min(24, gap * 0.77) + 'px');
          board.classList.toggle('tight', gap < cw * 0.36 || rows > 1);
        }
        h.forEach((c, i) => {
          const row = Math.floor(i / per), n = Math.min(per, h.length - row * per), all = cw + (n - 1) * gap;
           
          if (!pending.has(c)) set(c, Math.max(0, Math.min((W - all) / 2, (DK ? width : W) - all)) + i % per * gap, y + row * stepY, true, 300 + i);
        });
        continue;
      }
       
      const isOpen = c => TS ? S.seen[1].includes(c) : TU && S.known[1].includes(c), known = p && geo.whole && !S.done ? h.filter(isOpen).length : 0;
      let open = null;
      if (known) {
        const room = pileX - g - cw - (geo.compact ? 9 : 0), shut = Math.min(sp, Math.max(6, cw*.16)), rest = h.slice(0,-1).filter(isOpen).length;
        const wide = Math.min(cw + 4, (room - shut*(h.length-1-rest)) / Math.max(1,rest));
        let x = 0; open = h.map(c => { const here = x; x += isOpen(c) ? wide : shut; return here; });
        const shift = Math.max(0, Math.min((W-cw-open.at(-1))/2, room-open.at(-1))); open = open.map(v => v+shift);
      }
      if (geo.split && !p) {
        const per=h.length>(TS?5:4)?Math.ceil(h.length/2):h.length;
        h.forEach((c,i)=>{
          const row=Math.floor(i/per), n=Math.min(per,h.length-row*per);
          if (!pending.has(c)) set(c,myC-(n*(cw+g)-g)/2+i%per*(cw+g),y+row*(ch+g),true,300+i);
        });
      } else if (!(partners && S.n===4 && p)) h.forEach((c, i) => { if (!pending.has(c)) set(c, open ? open[i] : x0 + i * sp, y - (c === lift ? ch * (ES || TB || localizedScopa ? 0.07 : 0.16) : 0), !p || S.done || !!S.o?.open || (TS && S.seen[1].includes(c)) || (TU && S.known[1].includes(c)), 300 + i); });
      const py = p ? 0 : TS && geo.compact ? yMid + 5 : yLow, sw = S.sweeps?.[p] || [];
       
      const apart = Math.min(7, (ch - cw - 6) / Math.max(1, sw.length - 1));
      sw.forEach((c, j) => set(c, Math.min(pileX, W - 6 - (cw + ch) / 2), py + (j - (sw.length - 1) / 2) * apart, true, 5 + j, 1 + p));
      ((!SH && S.pile?.[p]) || []).filter((c) => !sw.includes(c)).forEach((c, i, a) => { const d = Math.min(i, 12) * 0.3; set(c, pileX - d, py - d, false, 20 + i, 0, a.length - i > 4); });
    }
     
    const taken = (SC || PILE) && !S.table.length && !S.deck.length && R.empty(S) && (S.capture?.length ? S.capture : S.rest) || [], took = decisive();
    if (SD) sedmaCards(set);
    else if (TR) {
      const played = treseta && showingDraw?.state === S ? showingDraw.cards : inTheMiddle();
      if (treseta && S.done) {
        S.pile.forEach((pile,p)=>{
          const cards=pile.filter(c=>!played.some(([,id])=>id===c));
          const size=p ? .75 : Math.min(.75,(yLow-yMid-1.12*ch-14)/ch);
          const gap=Math.min(cw*size*.6,(pileX-16-cw*size)/Math.max(1,cards.length-1));
          const y=p ? 5 : yMid+1.12*ch+7;
          cards.forEach((c,i)=>{
            set(c,(pileX-cw)/2+(i-(cards.length-1)/2)*gap,y+(size-1)*ch/2,true,20+i);
            put.get(c).size=size;
          });
        });
      }
       
      played.forEach(([p, c], i) => set(c, p ? trick - cw - g / 2 : trick + g / 2, yMid + ch * (p ? 0 : .12), true, 400 + i));
    }
    else if (DK) {  
      const bout = S.bout || S.table, n = bout.length, x0 = g, room = W - 2 * g, w = cw * 1.25, sp = n > 1 ? Math.min(w + g, (room - w) / (n - 1)) : 0, left = x0 + Math.max(0, (room - w - sp * Math.max(0, n - 1)) / 2);
      bout.forEach(([a, d], i) => { set(a, left + i * sp, yMid, true, 200 + i * 2); if (d >= 0) set(d, left + i * sp + cw * 0.25, yMid + Math.max(ch * 0.2, 20), true, 201 + i * 2); });
      S.out.forEach((c, i) => { if (put.has(c)) return; const d = Math.min(i, 12) * 0.3; set(c, pileX - d, -d, false, 20 + i, 0, S.out.length - i > 4); });
    }
    else if (PILE || SH) {  
      const t = SH ? S.pile : taken.length ? [...taken.slice(1),taken[0]] : S.table, n = t.length, y = yMid + (mid * ch + (mid - 1) * g - ch) / 2;
       
      const run = S.laid || [], turn = SH && run.length > 1 && t.slice(-run.length).every((c, i) => c === run[i]) ? run.length : 0;
      const stack = turn || wide && S.draw / (PR ? 2 : 3), spread = turn ? (wide ? .42 : Math.min(.42, .7 / (turn - 1))) : PR ? Math.min(.61, .96 / Math.max(1, stack-1)) : .27;
      t.forEach((c, i) => {
        if (pending.has(c)) return;
        const f = Math.max(0, i - (n - (stack || Math.min(n, 4))));
        const offset = stack ? (f - (stack - 1) / 2) * spread : f * (wide ? 0.06 : 0.14) - Math.min(3, n - 1) * (wide ? 0.03 : 0.07);
        set(c, geo.pileC - cw / 2 + offset * cw, y + f * 2, taken.length || i >= (S.down || 0), 200 + i);
      });
    } else {
      const row = taken.length ? taken : S.table, n = row.length, from = geo.tableL, area = W - from, per = Math.max(1, Math.floor((area + g) / (cw + g))), rows = n > per && mid > 1 ? 2 : 1, h = mid * ch + (mid - 1) * g;
      const first = rows === 2 ? Math.ceil(n / 2) : n;
      row.forEach((c, i) => {
        const r = i < first ? 0 : 1, k = r ? i - first : i, m = r ? n - first : first, sp = Math.min(cw + g, (area - cw) / Math.max(1, m - 1));
        const y = yMid + (h - (rows * ch + (rows - 1) * g)) / 2 + r * (ch + g);
        if (!pending.has(c)) set(c, Math.max(from, W / 2 - (cw + sp * (m - 1)) / 2) + k * sp, y, true, 200 + i);
      });
    }
    if (CK && S.open >= 0) set(S.open, S.first ? dx + cw * 0.55 : W / 2 - cw / 2, S.first ? dy + ch * 0.12 : yMid + (geo.midH - ch) / 2, !S.first, 460);
     
    if (partners && peeking) {
      const start=cw*1.8+g, gap=Math.min(cw+g,(W-start-cw)/Math.max(1,S.hid.length-1));
      S.hid.forEach((c,i)=>set(c,start+i*gap,yMid,true,450+i));
    }
    const final = DK && S.done && S.bout;
    board.classList.toggle('lastPlay',!!final?.length);
    if (final?.length) {
       
       
      const y = trumpTag ? 42 : 10;
      const width = Math.min(cw,(W+g)/final.length-g);
      const height = ch * width/cw, reply = final.some(([,d])=>d>=0) ? height*.47 : 0;
      board.style.setProperty('--cw', width+'px');
      board.style.setProperty('--ch', height+'px');
      final.size = width;
      const gap = Math.min(width+g*1.5,(W-width)/Math.max(1,final.length-1));
      const left = (W-width-gap*(final.length-1))/2;
      board.style.height = (y+height+reply+10)+'px';
      put.clear();
      final.forEach(([attack,defence],i)=>{
        const x = left+i*gap;
        set(attack,x,y,true,400+i*2);
        if (defence>=0) set(defence,x,y+reply,true,401+i*2);
      });
    }
    if (float) {
      const at = put.get(float.over);
       
      const x = at.x + cw * 0.24, y = at.y + ch * 0.16;
      if (TB || G === 'scopa') set(float.c, Math.min(x, W - cw), Math.min(y, yLow - ch - 6), true, 450);
      else set(float.c, x, y, true, 450);
    }
     
    if (!view.national()) {
      const open = [...put].filter(([, v]) => v.up).sort((a, b) => a[1].z - b[1].z).map(([c, v]) => ({ card:[els[c], v.x, v.y + (c === lift && v.z >= 300 && v.z < 400 ? ch * (ES || TB || localizedScopa ? .07 : .16) : 0)], rot:v.rot, z:v.z, hand:v.z >= 300 && v.z < 400 }));  
      for (const hand of [true, false]) Soli.faces(open.filter(v => !v.rot && v.hand === hand).map(v => v.card), final?.size || cw, final?.size * ch / cw || ch);
       
      const across = open.filter(v => v.rot).map(v => [v.card[0], v.card[2], -v.card[1]]), trump = S.deck?.length > 1 && open.find(v => v.rot && v.z === 1);
      if (PILE || TB) for (const v of open) if (v.rot && v.z > 1) across.push([null, v.card[2], (ch - cw) / 2 - v.card[1]]);  
      if (trump) across.unshift(across.splice(open.filter(v => v.rot).indexOf(trump), 1)[0], [null, trump.card[2], ch * .52 - trump.card[1]]);
      Soli.faces(across, cw, ch);
    }
    const news = arrived(S.hand[me]);
    for (let c = 0; c < N; c++) {
      const v = put.get(c), e = els[c];
      e.hidden = !v;
      if (DK && !v) {
        e.classList.remove('mine','up','no');
        e.removeAttribute('tabindex');
        e.setAttribute('aria-hidden','true');
      }
      e.classList.toggle('winningCard',!!S.done && (c===S.capture?.[0] || !!S.closing?.some(([p,id])=>p===0 && id===c)));
      e.classList.toggle('closing',!!S.done && c===took);
      if (!v) continue;
      e.style.transform = `translate(${v.x}px,${v.y}px)${v.rot ? ' rotate(90deg)' : ''}${SD ? ' scale(var(--played,1))' : ''}`; e.style.zIndex = v.z;
      if (geo.compact && !geo.packed && (v.rot === 2 || v.y <= 0 && (v.z >= 300 || DK || v.x >= pileX-4)))
        e.style.transform = 'translateY('+(DK && v.rot ? (cw-ch)/2+1 : geo.peek-ch)+'px) '+e.style.transform;
      if (treseta && v.size) e.style.transform+=' scale('+v.size+')';
      if (geo.packed && v.z >= 300 && !v.up) e.style.transform += ' scale(.66)';
      if (partners && S.n===4 && !v.up && v.z>=300 && v.z<400) e.style.transform+=' scale(.72)';
      e.classList.toggle('up', v.up); e.classList.toggle('deep', v.deep);
      if (PR) e.classList.toggle('stacked', S.draw >= 6 && kk(c) === 6 && S.pile.includes(c) && c !== R.top(S));
      e.setAttribute('aria-hidden', String(!v.up));
      const mine = !S.done && !covered && S.hand[me].includes(c) && !pending.has(c) && c !== float?.c; e.classList.toggle('mine', mine); e.classList.toggle('drawn', mine && v.up && news.has(c) || SC && !!laidBy && v.up && !S.done && S.table.includes(c) && laid.includes(c));
       
      if (!SH || !busy || S.turn !== me && !pending.size) e.classList.toggle('no', mine && (SH && S.turn !== me || (TU || SD || SIX || TS || DK || SH) && !busy && S.turn === me && !legal.has(c)));
      if (SIX) {
        const pair = mine && !busy && !S.turn && R.marriage(S,c);
         
        if (pair && R.points[c] === 4) {
          e.dataset.pair = pair;
          e.style.setProperty('--seam', Math.min(0, (put.get(c-1).x + cw - v.x) / 2) + 'px');
        } else delete e.dataset.pair;
        e.setAttribute('aria-label', label(c)+(pair ? ' · '+pair : ''));
      }
      if (mine && v.up) {
        e.tabIndex = 0;
        e.setAttribute('role','button');
        e.setAttribute('aria-disabled',busy && !early || e.classList.contains('no'));
      } else {
        e.removeAttribute('tabindex');
        e.removeAttribute('aria-disabled');
        e.setAttribute('role','img');
      }
    }
    if (TB) box?.paint?.();
    if (act && DK) { const m = !busy && S.turn === me && S.res === null ? R.moves(S).find((x) => x.c === undefined) : null; act.hidden = !m; if (m) act.textContent = m.take ? T.takeOne || T.take.replace('{}','').trim() : S.phase === 'throw' ? T.pass : T.beaten; if (!say.classList.contains('big')) tell(say.dataset.message); }
    if (act && SH) {
      const m = !busy && S.turn === 0 && S.res < 0 ? R.moves(S).find((x) => x.c === undefined) : null;
      const available = stockCount();
      const drawing = m?.draw || m?.take;
      const pass = m?.pass || m?.done || (drawing && !available);
      act.hidden = !m;
      act.classList.toggle('optionalDraw', !!drawing && legal.size > 0);
      if (m) {
        if (m.take && available) {
          const count = penaltyCount();
          act.textContent = T.take.includes('{}') ? T.take.replace('{}', count) : `${T.take} ${count}`;
        } else act.textContent = m.wait ? T.wait + (S.wait > 1 ? ' · ' + S.wait : '') : m.done ? T.done : pass ? T.pass : T.drawCard;
      }
    }
    if (PR && box) box.style.top = (yLow - 48) + 'px';
    if (S.done && !DK) HandEnd.place(ownPlace());
    last = put; stats();
  }
  function stats() {
     
    if (TR) Computer.review(!S.done && S.closing?.length ? () => CardReview.last(S.closing,S.lead,players.names,mini) : null);
    const ready = !busy && S.turn === me && !S.done; board.dataset.turn = ready ? 'me' : '';
    $('hint').disabled = !ready;
     
    const alone = !linked() && !S.o?.local;
    Computer.free(alone && (ready || S.done || box?.dataset.between === ''),alone && ready);
    if (BR) {
      const offer = ready ? R.offer(S, 0) : -1;
      exchange.hidden = offer < 0;
      if (offer >= 0) { exchange.textContent = T.change + ' ' + (kk(offer) + 1); exchange.setAttribute('aria-label', T.change + ' ' + label(offer) + ' por ' + label(S.trump)); }
      if (!say.classList.contains('big')) tell(say.dataset.message || '');  
    }
    if (treseta) {
      CardReview.light(tags,null,S.hand,els,inTheMiddle());
      for (const c of S.hand[1]) els[c].classList.toggle('shade',ready && !S.seen[1].includes(c));
    }
    if (SD || SH || DK || treseta) tags[0].classList.toggle('on', ready);
    tags[1].classList.toggle('on', S.n !== 4 && S.turn === 1 && !S.done && busy && !(DK && !seatRow.hidden));  
    const recycle = SH && !S.deck.length && S.pile.length > 1;
    left.textContent = recycle ? '↻ ' + (S.pile.length - 1) : S.deck.length;
    left.hidden = !S.deck.length && !recycle;
    if (PY || G === 'whot') pileSlot[0].hidden = !!S.pile.length;
    if (PY) {
      const s = R.suitNow(S);
      trumpTag.textContent = SUIT[s] + ' ' + pack.suits[s] + (S.draw && S.res < 0 ? ' +' + S.draw : '');
      countTag.textContent = S.hand[1].length + ' ' + T.cardsLeft;
      $('dealNo').textContent = T.deal + ' ' + S.deal + '/' + S.o.deals;
    }
    else if (PR) {
      const s = R.suitNow(S);
      trumpTag.innerHTML = suitOption(s) + (S.draw && S.phase !== 'return' && S.res < 0 ? ' +' + S.draw : '');
      countTag.textContent = T.cpu + ' · ' + S.hand[1].length;
    }
    else if (trumpTag && SH) {
      const over = S.res >= 0, st = over   ? '' : [penaltyCount() && act.hidden ? `+${penaltyCount()}` : '', S.wait && S.waiter >= 0 && (act.hidden || !act.textContent.startsWith(T.wait)) ? `${T.wait} ${S.wait}` : '', S.demand >= 0 ? `${T.demand}: ${NAME[S.demand]}` : ''].filter(Boolean).join(' · ');
       
      const called = S.suit >= 0 && !st && !over;
      trumpTag.classList.toggle('calledSuit', called);
      if (called) trumpTag.setAttribute('aria-label', T.suitNow + ' ' + view.suit(S.suit));
      else trumpTag.removeAttribute('aria-label');
      trumpTag.innerHTML = called ? `<b>${view.text(SUIT[S.suit])}</b> ${view.text(view.suit(S.suit))}` : view.text(S.suit >= 0 ? `${st} · ${T.suitNow}: ${SUIT[S.suit]}` : st);
      trumpTag.hidden = !st && !called;
      trumpTag.classList.toggle('inForce', !!st);
    }
    else if (trumpTag && !(trumpTag.hidden = S.trump < 0)) {
      const s = suit(S.trump);
      trumpTag.innerHTML = view.text(T.trump + ': ' + view.suit(s) + (pack.signs ? ' ' + SUIT[s] : ''));
      if (!DK) trumpTag.style.left = `${Math.max(trumpTag.offsetWidth / 2 + 4, geo.trumpX)}px`;  
      else {  
        const w = left.offsetWidth, x = 5 + (w ? w + 10 : 0);
        if (w) left.style.left = 5 + w / 2 + 'px';
        trumpTag.style.left = x + trumpTag.offsetWidth / 2 + 'px';
      }
    }
    beside();
    if ($('goal')) $('goal').textContent = goal();
    if (G==='scopa' && $('scopa-score')) {
      const rule=$('scopa-score');
      rule.dataset.original || (rule.dataset.original = rule.textContent);
      const target=OPTS.find(o=>o.id==='target');
      const now=goal()===target.def ? '' : ' '+target.label+' '+goal()+'.';
      if (rule.textContent!==rule.dataset.original+now) rule.textContent=rule.dataset.original+now;
    }
    if (!$('p0')) {   } else if (!MATCH) { $('p0').textContent = R.points(S.pile[0], S.o); $('p1').textContent = R.points(S.pile[1], S.o); }
    else { $('p0').textContent = match[0]; $('p1').textContent = match[1]; }
    if (!MATCH) {
      let line = $('series');
      if (!line) {
        line = document.createElement('span'); line.id = 'series';
        $('p1').parentNode.after(line);
      }
      line.hidden = !(S.o.series > 1);
      line.textContent = T.series+' '+match.join(' / ');
    }
    if (partners) for (const p of [0,1]) {
      const name = $('p'+p)?.previousSibling;
      if (name?.nodeType === Node.TEXT_NODE) name.data = side(p)+' ';
    }
    if (TU) {  
      sung.textContent=declaration();
      tags[1].style.visibility=geo.compact && sung.textContent ? 'hidden' : '';
    }
    if (SD) sedmaStats(ready);
    if (SIX) sixtyStats(ready);
    for (const p of [0,1]) {
      const n = $('w'+p);
      n.textContent = wins[p];
      n.parentNode.hidden = shared;
    }
  }
  function flash(list) {
    board.querySelectorAll('.hint').forEach(e => e.classList.remove('hint'));
    for (const e of list) e?.classList.add('hint');
     
    if (document.activeElement === $('hint')) Soli.hintFocus(list.find(Boolean));
    if (Soli.keyboard && (TU || SIX)) list.find(e => e && !e.disabled)?.focus({preventScroll:true});
  }
  const glow = (cards, on) => cards.forEach((c) => els[c].classList.toggle('sel', on));
   
  const decisive = () => !S.done ? -1 : SH ? S.pile.at(-1) : SC || PILE ? S.capture?.length > 1 ? S.capture[0] : -1 :
    SD ? S.burn ? -1 : holding(S.closing || []) : !TR ? -1 : S.trick.length ? S.trick.length === 1 ? S.trick[0][1] : -1 :  
      S.closing?.find(([p])=>p===S.lead)?.[1] ?? -1;
   
  const inTheMiddle = () => !S.trick.length && (S.done || S.result || R.over?.(S)) ? S.closing || [] : S.trick;
   
  function tell(text, big = false) {
    const { W, cw, ch, g, yMid, yLow, midH, myC, trick } = geo, B = TR;
    const full = B ? S && inTheMiddle().length : SH ? S?.pile.length : S?.table.length || CK && S?.open >= 0, low = !big && !!text && (SH || !!full);
    let x = B ? trick : W / 2, y = yMid + (B ? ch * 0.56 : midH / 2), max = B ? 2 * Math.min(trick - cw * (BS ? 1.76 : 1.1) - g, W - trick) - 8 : W * 0.92;
    if (low) {  
      const n = S.hand[0].length, sp = Math.min(cw + g, n > 1 ? (geo.pileX - g - cw) / (n - 1) : cw), room = myC - (cw + sp * (n - 1)) / 2 - 24, right = W - 4 - (geo.pileC + cw * .71 + (trumpTag?.classList.contains('calledSuit') ? 58 : 14));
      if ((PILE || SH) && !geo.narrowDraw && right >= 100) { x = W - 4 - right / 2; y = yMid + ch / 2; max = right; }
      else if (geo.narrowDraw) {
        x = W / 2; y = yLow - 26; max = W - 2 * g;  
      } else if (!PILE && !SH && room >= 200) { x = room / 2 + 12; y = yLow + ch / 2; max = room; }
      else { x = W / 2; y = yMid + midH - 18; max = W * 0.92; }
    }
    const row = DK && low && W < 600;  
    if (DK && low) { x = W / 2; y = yLow - 10; max = W * 0.92; }  
    if (geo.packed && low) y = yLow - 18;
    if (row) { const room = act.hidden ? W : W - geo.hand.actionWidth; x = room / 2; y = yLow - (geo.compact ? 33 : 25); max = room - g; }
    if (PILE && low && W < 600) y = yLow-21;
    if (SC && phone.matches && low && !big) y = yLow-18;
    const cue = (SC || PILE || TR && !SD) && !big && !!text && !busy && S.turn === 0 && !S.done;
    say.classList.toggle('handCue', cue);
    const near = cue || (TR && !SD || SC) && low;  
    if (near && !TU && !SIX) {
       
      const edge = myC - (S.hand[0].length * (cw + g) - g) / 2;
      if (geo.aboveHand) { x = myC; y = yLow - (SC ? 19 : 23); max = 2 * Math.min(x, W - x) - 6; }
      else { max = Math.min(230, edge - 20); x = edge - 12 - max / 2; y = yLow + ch / 2; }
    }
    if (big) { x = W / 2; y = yMid + midH / 2; max = W * 0.92; }
    if (TU) { x=W/2; y=yLow-(geo.split || Soli.sideways() ? 21 : 32); max=W; }
    if (SIX) { x = W/2; y = yLow-37; max = W; }
    if (wide) { x = W / 2; y = yLow - (Soli.sideways() ? 22 : phone.matches ? 40 : 48); max = W - 8; }
    Object.assign(say.style, { left: `${x}px`, top: `${y}px`, maxWidth: `${max}px` });
    say.dataset.message = text || '';
    const message = Soli.dotted(view.text(text));
    if (say.innerHTML !== message) say.innerHTML = message;
    if (near && geo.aboveHand) {  
      let from = 4, to = W - 4;
      for (const e of [tags[0], left]) if (e.offsetWidth && Math.abs(parseFloat(e.style.top) - y) < 20) {
        const c = parseFloat(e.style.left), half = e.offsetWidth / 2 + 10;
        if (c > W / 2) to = Math.min(to, c - half); else from = Math.max(from, c + half);
      }
      say.style.maxWidth = to - from + 'px';
      const half = say.offsetWidth / 2; say.style.left = Math.max(from + half, Math.min(to - half, x)) + 'px';
    }
    if (exchange?.offsetWidth) {
      if (geo.aboveHand) together(exchange, yLow - 31, W - 2 * g, cue ? x : W / 2);
      else { exchange.style.left = x + 'px'; exchange.style.top = yLow + ch / 2 + 28 + 'px'; if (cue) say.style.top = yLow + ch / 2 - 24 + 'px'; }
    }
    if (!big) beside();
     
    if (!big && text && left.offsetWidth && getComputedStyle(left).visibility !== 'hidden') {
      const range = document.createRange(), n = left.getBoundingClientRect(), edge = board.getBoundingClientRect().left; range.selectNodeContents(say);
      if ([...range.getClientRects()].some(b => b.width > 1 && n.left < b.right+4 && n.right > b.left-4 && n.top < b.bottom-2 && n.bottom > b.top+2)) {
        const low = n.left-edge > W/2, from = low ? 4 : n.right-edge+8, to = low ? n.left-edge-8 : W-4;
        say.style.maxWidth = to-from+'px'; const half = say.offsetWidth/2;
        say.style.left = Math.max(from+half,Math.min(to-half,x))+'px';
      }
    }
    if (SIX && Soli.sideways()) {
       
      const out = S && inTheMiddle().length, edge = board.getBoundingClientRect().left;
      const from = out ? 0 : Math.max(0, ...['close','swap','draw'].filter(id => !buttons[id].hidden).map(id => buttons[id].getBoundingClientRect().right - edge + 8));
      say.style.maxWidth = W-from-8+'px';
      say.style.left = Math.max(W/2, from+say.offsetWidth/2)+'px';
      say.style.top = yLow-(out ? AT ? 3 : 13 : 25)-say.offsetHeight/2+'px';
    }
    say.classList.toggle('big', big); say.classList.toggle('low', low); say.classList.toggle('up', DK && low && !big && !row);
    if (big) { say.style.animation = 'none'; void say.offsetWidth; say.style.animation = ''; }
  }

   
   
  let showingDraw;
  async function publicDraw(cards) {
     
    showingDraw = {state:S,cards};
    render();
    await hold(1350);
    showingDraw = null;
    render();
    await hold(350);
  }
  async function dealFrom(list) {
    pending = new Set(list); render(); await hold(quiet ? 0 : list.length > 8 ? 100 : 420);
    for (const c of list) { pending.delete(c); render(); await hold(list.length > 8 ? 55 : 110); }
    await hold(260);
  }
  function startCards() {
    if (DK) return [...range(6).flatMap(i=>S.hand.map(h=>h[i])),...(S.deck.length ? [S.trump] : [])];
    if (SD) return S.hand.flat();
    if (SIX) {
      const batch = (i,j) => [S.first,1-S.first].flatMap((p) => S.hand[p].slice(i,j));
      return [...batch(0,3),...(AT ? [S.trump] : []),...batch(3),...(AT ? [] : [S.trump])];
    }
    if (PR) return [...range(R.spec.hand).flatMap(i => [S.first, 1-S.first].map(p => S.hand[p][i]).filter(c => c !== undefined)), ...S.pile];
    if (TB) return [...range(2*S.n).flatMap(i=>S.hand[(S.first+i)%S.n].slice(3*Math.floor(i/S.n)).slice(0,3)),...S.table];  
    if (treseta) return [0,5].flatMap(i => [S.first,1-S.first].flatMap(p=>S.hand[p].slice(i,i+5)));
    if (partners) return [...S.table,...range(4).flatMap(i=>range(S.hand.length).map(j=>S.hand[(S.first+j)%S.hand.length][i]))];
    const out = []; for (let i = 0; i < S.hand[0].length; i++) for (const p of [S.first, 1 - S.first]) out.push(S.hand[p][i]); return [...out, ...(BS || DK ? [S.trump] : TS ? [] : SH ? S.pile : S.table)]; }
  function announceSweep(p, count = 1) {
    tell(who(p) + ' · ' + (count === 2 ? T.double : T.scopa), true);
  }
  async function announceSets(from=0) {
    for (const {p,cards} of (S.declarations || []).slice(from)) {
      glow(cards,true);
      tell(who(p)+' · '+T.accusi+' +'+cards.length);
      await hold(1800);
      glow(cards,false); tell('');
    }
  }
  async function openingDeal() {
     
    const d = 1 - S.first, count = ES && S.scope[d];
    if (count) { S.table = S.pile[d].splice(0); S.sweeps[d] = []; }
    await dealFrom(startCards());
    if (DK && !S.deck.length) {
      tell(who(S.hand.length-1)+' · '+T.trump+' '+shortCard(S.trump));
      await hold(1500); tell('');
    }
    if (TS) await announceSets();
    if (count) {
      await hold(800); S.sweeps[d] = S.table.slice(0, count); S.pile[d] = S.table.splice(0); render();
      announceSweep(d, count); await hold(1400); tell('');
    }
    await next();
  }
  function soloDeal(first,options) {
    rhythm.reset();
    return rhythm.deal(Duel.setRandom,level,options,first,0,match,()=>R.start(first,options));
  }
  function newGame(fresh = true) {
    if (day && (fresh || !TB)) return location.assign(location.pathname);
    Computer.forget();
    if (grab) { grab.e.classList.remove('drag'); grab = null; }
    Computer.reset();
    EndShow.reset(); arrived([]); laid = []; laidBy = -1; gen++; pending.clear(); busy = true; lift = -1; float = null; closePick(); els.forEach((e) => e.classList.remove('sel', 'no')); $('end').hidden = true; tell('');
    if (fresh) match = [0, 0];
    const deal = PY && !fresh ? S.deal + 1 : 1;
    peeking=false;
    if (rhythm && !DK) S=soloDeal(1-S.first,fresh || SC ? ruleSet() : S.o);  
    else if (partners) {
      const options=fresh ? ruleSet() : S.o;
      S=TB && !fresh ? R.nextHand(S) : R.start(S ? (S.first+1)%(options.players || 2) : 0,options);
    }
    else if (SD) { choosing=false; S=fresh ? sedmaStart() : R.start(S.first,S.o,S); }
    else if (DK) {
      const options=ruleSet();
      const same=!!S.o.transfer===!!options.transfer && S.hand.length===options.players && !!S.o.pairs===!!options.pairs && !!S.o.local===!!options.local;
      const losses=same && S.losses;
      if (!same) wins=[0,0];
      const first=same ? R.nextFirst(S,options) : -1;
      S=rhythm ? soloDeal(first,options) : R.start(first,options);
      if (losses) S.losses=losses;
      durakDeal();
    }
    else S = R.start(S ? 1 - S.first : 0, (!MATCH || TU || ES || BR || SIX || PY || PR) && !fresh ? S.o : ruleSet(), PR ? match : SIX && !fresh ? S : undefined);
    if (PY) S.deal = deal;
    save(); swapSeen = -1; most = 0;
    board.classList.remove('lastPlay'); layout();
    if (rhythm) { render(); run(next); }
    else run(openingDeal);
  }
  async function cpuChange() {
    if (!R.change(S, 1)) return;
    render(); tell(T.swapCpu); await hold(1100); tell('');
  }
   
  async function next() {
    if (SD) return sedmaNext();
    if (SIX) return sixtyNext();
    for (;;) {
      if (treseta && S.declarations?.length > (S.announced || 0)) {
        const from = S.announced || 0;
        S.announced = S.declarations.length;
        await announceSets(from);
      }
      if (CK && S.open >= 0) { await opening(); continue; }
      if (SH) {
        if (S.res >= 0) return endShed();
        if (PR && S.phase === 'return' && R.moves(S).length === 1) { R.play(S,{pass:true}); continue; }
        if (PY && S.phase === 'tek') {
          busy = true;
          const tek = await question(T.last, [T.tek, T.continue]) === 0;
          R.play(S, { tek }); save(); continue;
        }
        if (S.turn === 1) { busy = true; tell(''); render(); await think(S.phase === 'play' ? 720 : 420); await shStep(R.choose(S, 1, level)); continue; }
        if (PY) {
          busy = false; render();
          tell(S.opening ? (R.moves(S)[0].draw ? T.clubs : T.tap) : S.missed ? T.forgot : S.phase === 'drawn' ? T.drawnTip : S.draw ? (R.moves(S).length > 1 ? T.mustAnswer : T.sevens) : S.ace ? T.ace : T.turn);
          return;
        }
        if (PR) { busy = false; render(); tell(prTip()); return; }
        busy = false; render();
        if (G === 'vriatter' && S.taken && S.phase === 'play') {
          tell(T.drawCount+' '+S.taken+'/'+R.spec.draws+' · '+(act.classList.contains('optionalDraw') ? T.playOrDraw : act.textContent));
          return;
        }
        tell(S.phase === 'drawn' ? T.drawnTip : S.phase === 'more' ? T.moreTip :
          !S.pile.length && T.opening ? T.opening : !act.classList.contains('optionalDraw') ? T.turn : S.draw ? answerPrompt() : stockCount() ? T.playOrDraw : T.pass);
        return;
      }
      if (DK) return durakNext();
      if (TR) {
        if (S.trick.length === 2) {
          busy = true; render(); await hold(rhythm ? 950 : 850);
          S.closing = S.trick.slice(); R.collect(S);
          if (rhythm) (S.review || (S.review = [])).push({trick:S.closing,winner:S.lead});
          render(); if (!S.deck.length) save();
          await hold(rhythm ? 170 : 400);
          if (TU && S.deck.length) { await tuteCante(); if (S.tute) return endTute(); }
          if (BR && S.deck.length === 2) {
             
            await cpuChange();
            while (R.offer(S, 0) >= 0 && await question(T.lastChance, [T.change, T.pass]) === 0) {
              R.change(S, 0); render(); await hold(450); await cpuChange();
            }
          }
          const from=S.declarations?.length || 0;
          const drawn = R.draw(S);
          if (drawn.length) {
            save();
            if (treseta) await publicDraw(drawn);
            else await dealFrom(drawn.map((x) => x[1]));
          }
          if (TS) await announceSets(from);
          continue;
        }
        if (R.over(S)) return TU ? endTute() : TS ? endHand() : endGame();
        if (S.turn === 1 && far.on) return theirs();
        if (S.turn === 1) { busy = true; tell(''); render(); await think(rhythm ? 430 : S.trick.length ? 620 : 760); if (BR) { await cpuChange(); save(); } const c = await Computer.reply(R,S,level,'choose',undefined,S.turn); Soli.speak(T.cpu,label(c)); R.play(S,1,c); render(); save(); if (!rhythm) await hold(360); continue; }
      } else {
        if (R.empty(S)) {
          if (S.deck.length) { busy = true; const d = R.deal(S); save(); await dealFrom(d.map((x) => x[1])); continue; }
          if (S.table.length) {
            busy = true; render(); await hold(600); R.sweepUp(S); render(); save();
            if (TB) { tell(T.rest+' · '+side(S.restSide)); await hold(1100); tell(''); } else await hold(650);
          }
          return endHand();
        }
        if (S.turn !== 0 && far.on) return theirs();
        if (S.turn !== 0) { busy = true; tell(''); render(); await think(rhythm ? 450 : 720); await show(S.turn,await Computer.reply(R,S,level,'choose',undefined,S.turn)); continue; }
      }
      busy = false; render();
      const c = kept(); if (c != null) return play(c);
      tell(TU ? tuteTip() : !told ? T.tap : T.turn); return;
    }
  }
   
   
  let laid = [], laidBy = -1;
  function lays(p, c) {
    if (SH ? p !== laidBy : !p) laid = [];
    laidBy = p; if (c !== undefined) laid.push(c);
  }
  async function show(p, m) {
     
    const nextPosition = structuredClone(S);
    if (m.take.length) nextPosition.capture = [m.c,...m.take];
    const sc = R.play(nextPosition, p, m);
    if (partners) nextPosition.by = p;
    if (!p && !far.on) Soli.played();
    save(nextPosition);
    if (ES && !p && m.take.length) { lift = m.c; render(); glow(m.take, true); await hold(480); lift = -1; }
    lays(p, m.take.length ? undefined : m.c);
    if (m.take.length) {
       
      float = { c: m.c, over: PILE ? m.take[m.take.length - 1] : m.take[0] }; glow(m.take, true); render(); await hold(p ? 1080 : 560);
      glow(m.take, false); float = null;
    }
    peeking=!!(partners && m.take.length && S.down && p%2===0);
    if (p) Soli.speak(who(p),label(m.c),m.take.slice(p%2 && S.down || 0).map(label).join(', '));  
    S = nextPosition; rhythm?.restore(Duel.setRandom,S); render();  
    if (peeking) {
      await hold(2600); peeking=false; render();
    }
    if (sc) {
      if (ES || TB || localizedScopa) announceSweep(p);
      else tell(T.scopa, true);
      await hold(1100); tell('');
    } else await hold(300);
  }
   
  async function opening() {
    busy = true; render(); let keep;
    if (S.first === 1) { tell(T.cpuOpens); await hold(1100); keep = R.openChoose(S, 1, level); }
    else {
      const alone = !linked() && !S.o?.local; Computer.free(alone, alone);  
      const answer = ask(T.openAsk, [T.keepIt, T.toTable], els[S.open]); box.classList.add('under'); underCard(); pileSlot[0].style.visibility = 'hidden'; keep = (await answer) === 0;
    }
    const before = new Set([...S.hand[0], ...S.hand[1], ...S.table]); R.open(S, keep); save();
    if (S.open >= 0) { render(); tell(T.redeal); await hold(1900); tell(''); return; }  
    tell(S.first === 1 ? (keep ? T.cpuKept : T.cpuTabled) : ''); render();
    await dealFrom(startCards().filter((c) => !before.has(c))); save(); await hold(500); tell('');
  }
  function prTip() {
    const can = R.moves(S).length > 1;
    if (S.phase === 'return') return T.back;
    if (S.wait) return can ? T.ace : T.stand;
    if (S.draw) return can ? T.mustAnswer : (S.draw > 4 ? T.many : T.sevens).replace('{}', S.draw);
    return can ? T.turn : T.noCard;
  }
  const suitOption = s => view.text(`${SUIT[s]} ${pack.suitNames?.[s] || pack.suits?.[s] || ''}`.trim());
   
   
  const underCard = () => { box.style.top = Math.min(geo.yMid + (geo.midH + geo.ch) / 2 + 14, geo.yLow + geo.ch - box.offsetHeight) + 'px'; };
  function ask(text, labels, lit) {
    return new Promise((ok) => {
      closePick(true); box = document.createElement('div'); box.className = 'pick'; box.dataset.ask = '1'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', text);
      const p = document.createElement('p'); p.textContent = text; box.append(p);
      if (wide) { box.style.top = (geo.yLow - 48) + 'px'; box.classList.add(labels.length === 4 ? 'chooseSuit' : 'tek'); }
      labels.forEach((l, i) => {
        const b = document.createElement('button'); b.type = 'button';
        if (typeof l === 'number') { b.dataset.suit = l; b.innerHTML = suitOption(l); }
        else b.innerHTML = view.text(l);
        b.onclick = () => { closePick(); ok(i); }; box.append(b);
      });
      if (lit) lit.classList.add('sel');
      box.style.left = `${geo.W / 2}px`; if (!wide) box.style.top = TU ? 'var(--cante)' : '0px'; board.append(box);
       
      if (board.getBoundingClientRect().bottom > 0) box.querySelector('button').focus();
    });
  }
   
  async function question(text, labels) {
    const answer = ask(text, labels); box.dataset.between = ''; stats();
    const i = await answer; stats(); return i;
  }
   
  let passAfter = 0;
  async function shStep(m) {
     
    if (!S.turn && (m.draw || m.take)) passAfter = performance.now() + 700;
    if (S.turn && m.c != null) Soli.speak(T.cpu,label(m.c));
    const p = S.turn, before = S.hand[p].length, got = R.play(S, m); if (!p) Soli.played(); lays(p, m.c);
    S.laid = laid.slice(-4);  
    render(); save();
    if (got.length) { await hold(280); await dealFrom(got.map((x) => x[1])); save(); } else await hold(p && S.res >= 0 ? 950 : 320);  
    if (PR) {
      if (p && m.wait || m.c !== undefined && got.length && S.res < 0) { tell(m.wait ? T.cpuWait : p ? T.againYou : T.againCpu); await hold(1100); tell(''); }
      return;
    }
    if (!PY && m.c !== undefined && S.suit >= 0 && R.spec.wild(m.c) && S.res < 0) {  
      if (!quiet) trumpTag?.animate?.([{scale:1.8},{scale:1}],{duration:400,easing:'ease-out'});
      await hold(900);
    }
    if (S.res < 0 && S.hand[p].length === 1 && (before > 1 || PY && (before === 0 && S.phase !== 'drawn' || m.pass)) && T.call && S.phase !== 'tek') { tell(T.call, true); await hold(1000); tell(''); }
    else if (S.res < 0 && S.hand[p].length === 2 && before > 2 && T.call2) { tell(T.call2, true); await hold(1000); tell(''); }  
  }
   
  async function shPlay(c) {
    const M = R.moves(S), m = M.find((x) => x.c === c);
    if (!m) { tell(S.phase === 'more' ? T.moreTip : PR && (S.wait || S.draw || S.phase === 'return') ? prTip() : PY && S.missed ? T.forgot : S.draw ? (PY ? T.mustAnswer : answerPrompt()) : T.cantPlay); return flash(M.filter((x) => x.c !== undefined).map((x) => els[x.c])); }
    const mv = { c };
    busy = true; act.hidden = true; board.dataset.turn = ''; $('hint').disabled = true;
    if (!(PY && S.opening) && R.spec.wild(c) && (S.hand[0].length > 1 || PR && S.o.red)) {
      const allowed = range(R.shapes || 4).filter((s2) => !(R.spec.newSuit && s2 === R.suitNow(S)));  
      mv.suit = allowed[await ask(T.chooseSuit, allowed, PR ? els[c] : null)];
    } else if (R.spec.wild(c)) mv.suit = suit(c);
    if (R.spec.demand && R.spec.demand(c) && S.hand[0].length > 1) { const ranks = [4, 5, 6, 7, 8, 9]; const i = await ask(T.chooseDemand, [...ranks.map((k) => NAME[k]), T.noDemand]); mv.demand = i < ranks.length ? ranks[i] : -1; }
    await run(async () => { await shStep(mv); await next(); });
  }
  function drawCard() { if (!SH || busy || S.turn !== 0 || S.res >= 0) return; const m = R.moves(S).find((x) => x.draw || x.take); if (m) { told = true; tell(''); busy = true; run(async () => { await shStep(m); await next(); }); } }
  const opponent = () => T.cpu === T.cardSeats.opponent && T.ending.opponent || T.cpu;
  function outLine() {
    if (S.bust && S.res) return T.youBust;
    if (G === 'onecard' && T.cpu === T.cardSeats.opponent && (S.bust || S.res)) return S.bust ? T.otherBust : T.otherOut;
    if (S.bust) return T.bust.replace('{}',opponent());
    return S.res ? (T.cpuOut || T.ending.out).replace('{}',opponent()) : T.youOut || T.ending.out.replace('{}',T.you);
  }
  function endShed() {
    if (day) Soli.finish(cfg.game,day);
    const r = S.res, pts = R.score(S), lowGame = G === 'agonia';
    if (PR) {
      if (!S.done) { match[r] += pts[r]; if (match[r] === R.spec.hand) wins[r]++; }
      const over = match[r] === R.spec.hand;
      S.done = true; busy = false; save(); render();
      const row = (title, values) => `<tr><th>${title}</th><td>${values[0]}</td><td>${values[1]}</td></tr>`;
      const line = `<table><thead><tr><th></th><th>${T.you}</th><th>${T.cpu}</th></tr></thead><tbody>${row(T.total, match)}${over ? '' : row(T.nextHand, match.map(n => R.spec.hand-n))}</tbody></table>`;
      return finish(over ? (r ? T.lost : T.won) : outLine(), !r, line, over);
    }
    if (PY) {
      const over = S.deal >= S.o.deals;
      if (!S.done) match = match.map((x, p) => x + pts[p]);
      const winner = match[0] === match[1] ? -1 : match[0] < match[1] ? 0 : 1;
      if (!S.done && over && winner >= 0) wins[winner]++;
      S.done = true; busy = false; save(); render();
      const row = (name, a, b, cls = '') => `<tr class="${cls}"><th>${esc(name)}</th><td>${a}</td><td>${b}</td></tr>`;
      const line = `<table><thead><tr><th>${T.deal} ${S.deal}/${S.o.deals}</th><th>${T.you}</th><th>${T.cpu}</th></tr></thead><tbody>` +
        (S.extra ? row(T.extra, r ? S.extra : 0, r ? 0 : S.extra) : '') +
        row(T.penalty, ...pts.map((v) => v && S.factor > 1 ? (v / S.factor) + ' × ' + S.factor + ' = ' + v : v)) + row(T.game, ...match, 'sum') + '</tbody></table>';
      return finish(!over ? T.handEnd : winner < 0 ? T.draw : winner === 0 ? T.won : T.lost, (over ? winner : r) === 0, line, over);
    }
    if (!S.done && lowGame) { match = match.map((x, p) => x + pts[p]); }  
     
    if (lowGame) S.ended ?? (S.ended = S.done ? won() : R.matchOver(match,goal()));
    const over = !lowGame || S.ended, winner = lowGame ? (match[0] < match[1] ? 0 : 1) : r;
    if (!S.done && over) wins[winner]++; S.done = true; busy = false; save(); render();
    const line = lowGame ? `<table><thead><tr><th></th><th>${esc(T.you)}</th><th>${esc(T.cpu)}</th></tr></thead><tbody><tr><th>${esc(T.penalty)}</th><td>${pts[0]}</td><td>${pts[1]}</td></tr><tr class="sum"><th>${esc(T.game)}</th><td>${match[0]}</td><td>${match[1]}</td></tr></tbody></table>` : `<p>${esc(outLine())}</p>`;
    finish(over ? (winner === 0 ? T.won : T.lost) : T.handEnd, (over ? winner : r) === 0, line, over);
  }
   
  let me=0, covered=false, shared=false;
  const seatRow=DK && add('div','durakSeats');
  const handoff=DK && add('button','durakHand');
  const smallName=p=>linked() || S.o.local || S.hand.length>2 ? '№'+(p+1) : who(p);
  const durakRank=c=>pack.indices?.[col(c)] ?? (pack.letters && kk(c)>=9 ? pack.letters[kk(c)-9] || 'A' : NAME[kk(c)]);
  const shortCard=c=>durakRank(c)+SUIT[suit(c)];
  function durakDeal() {
    $('endb').replaceChildren();
    me=0;
    covered=!!S.o.local;
    handoff.hidden=true;
    players.resize(S.hand.length,!!S.o.pairs,!!S.o.local);
    shared=!!S.o.local;
    S.history || (S.history = []);
    S.losses || (S.losses = S.hand.map((_,p)=>S.hand.length===2 ? wins[1-p] || 0 : 0));
  }
  function durakSeats() {
    seatRow.hidden=S.done || (!linked() && !S.o.local && S.hand.length===2);
    if (!seatRow.hidden) {
      seatRow.style.left=geo.oppL+'px';
      seatRow.style.width=geo.free+'px';
      seatRow.style.height=geo.peek+'px';
      const def=R.defender(S), n=S.hand.length, each=Math.min(150,(geo.free-(n-1)*8)/n);
       
      const cw=Math.min(46,each*.56,(geo.peek-10-2.8*parseFloat(getComputedStyle(seatRow).fontSize))/(pack.ratio || 1.454));
      seatRow.style.setProperty('--each',each+'px');
      seatRow.replaceChildren(...S.hand.map((h,p)=>{
        const seat=document.createElement('span');
        seat.classList.toggle('defending',p===def);
        seat.classList.toggle('acting',p===S.turn);
        seat.classList.toggle('teamA',!!S.o.pairs && p%2===0);
        seat.classList.toggle('teamB',!!S.o.pairs && p%2===1);
        seat.title=who(p);
        const fan=Math.max(1,Math.min(cw*.34,(each-cw-2)/Math.max(1,h.length-1)));
        seat.innerHTML=(cw>=11 ? '<span class="behind" aria-hidden="true" style="--w:'+cw.toFixed(1)+'px;--fan:'+fan.toFixed(1)+'px">'+(p!==me || covered ? '<i class="back"></i>'.repeat(h.length) : '')+'</span>' : '')+
          '<strong>№'+(p+1)+'</strong><span>'+h.length+'</span>';
        return seat;
      }));
      CardReview.light([...seatRow.children],S.o.pairs && (p=>(p-me)%2),[],els,S.table.flat().filter(c=>S.whose?.[c]!=null).map(c=>[S.whose[c],c]),S.turn);
    }
    if (!handoff.hidden) handoff.style.top=geo.yLow+'px';
  }
  const tableRanks=()=>[...new Set(S.table.flat().filter(c=>c>=0).map(durakRank))].join(' ');
  function durakCue() {
    const target=R.defender(S);
    const arrow=linked() || S.hand.length>2 || S.o.local ? smallName(S.turn)+' → '+smallName(target)+' · ' : '';
    if (S.phase==='defend') {
      const transfer=R.moves(S).find(m=>m.pass || m.show);
      return transfer ? T.shift+' '+durakRank(transfer.c)+' → '+smallName(R.next(S)) :
        (arrow ? smallName(S.att)+' → '+smallName(target)+' · ' : '')+T.defend;
    }
    if (!S.table.length) return arrow+(told || arrow ? T.turn : T.tap);
    if (R.moves(S).length===1) return arrow+(S.phase==='throw' ? T.pass : T.beaten);
    return arrow+(S.phase==='throw' ? T.extra : T.addRank)+' '+tableRanks();
  }
  function durakPick(c,moves) {
    if (Friends.active) Friends.draft([c]);
    board.querySelectorAll('.hint').forEach(e=>e.classList.remove('hint'));
    box=add('div','pick durakPick');
    box.setAttribute('role','dialog');
    box.setAttribute('aria-label',label(c));
    box.style.left=geo.W/2+'px';
    board.classList.add('choosingDurak');
    box.style.top=(geo.yLow-4)+'px';
    els[c].classList.add('sel');
    const button=(text,action)=>{
      const b=document.createElement('button');
      b.type='button'; b.textContent=text; b.onclick=action; box.append(b);
      return b;
    };
    for (const move of moves) {
      const action=move.show ? T.showTrump : move.pass ? T.shift : T.beat;
      button(move.against==null ? action : action+' '+shortCard(move.against),()=>{
        closePick(); durakMove(move);
      });
    }
    const back=button('×',cancelPick);
    back.className='no';
    back.setAttribute('aria-label',T.cancel);
    const reason=blockedPass(c,moves);
    if (reason) {
      const note=document.createElement('small');
      note.textContent=reason;
      box.append(note);
    }
    tell('');
    if (Soli.keyboard) box.firstChild.focus();
  }
  function blockedPass(c,moves) {
    if (S.phase!=='defend' || !S.o.transfer || kk(c)!==kk(S.table[0][0]) || moves.some(m=>m.pass)) return '';
    return S.table.some(pair=>pair[1]>=0) ? T.closedPass : T.shortHand;
  }
  function durakMove(m) {
    if (linked()) {
      if (!Friends.mine) return;
      const index=R.moves(S).findIndex(x=>x.c===m.c && x.against===m.against && x.pass===m.pass && x.show===m.show);
      if (index>=0) { Soli.played(); Friends.play(index); }
      return;
    }
    busy=true; tell('');
    return run(async()=>{ await step(m); await next(); });
  }
   
  function comeFrom(c,seat) {
    const e=els[c], x=seatRow.offsetLeft+seat.offsetLeft+(seat.offsetWidth-geo.cw)/2, y=seatRow.offsetTop+seat.offsetHeight/2-geo.ch/2;
    e.hidden=false; e.classList.remove('up'); e.style.transition='none'; e.style.transform='translate('+x+'px,'+y+'px) scale(.5)';
    e.getBoundingClientRect(); e.style.transition='';
  }
  async function step(m) {
    const p=S.turn, bout=S.table;
    if (p && !S.o.local && m.c!=null) Soli.speak(who(p),label(m.c));
    if (!p || S.o.local) Soli.played();
    if (p!==me && m.c!=null && !seatRow.hidden) comeFrom(m.c,seatRow.children[p]);
    const drawn=R.play(S,m), laid=S.table.flat();
    S.whose=Object.fromEntries(Object.entries({...S.whose,[m.c]:p}).filter(([c])=>laid.includes(+c)));
    if (S.res!==null) S.bout=bout;
    if (S.o.local && (S.turn!==me || S.res!==null)) covered=true;
    render(); save();
    if (m.pass || m.show || m.take) {
      tell(smallName(p)+' · '+(m.take ? T.takeOne || T.take.replace('{}','').trim() :
        (m.show ? T.showTrump : T.shift)+' '+shortCard(m.c)+' → '+smallName(S.turn)));
      await hold(1350); tell('');
    }
    if (drawn.length) { await hold(420); await dealFrom(drawn.map(x=>x[1])); save(); }
    else await hold(260);
  }
  async function durakNext() {
    for (;;) {
      if (S.swapped>=0 && S.swapped!==swapSeen) {
        swapSeen=S.swapped; render(); tell(who(S.swapped)+' · '+T.swapCard+' '+shortCard(S.trump));
        await hold(1400); tell('');
      }
      if (S.res!==null) return endDurak();
      const M=R.moves(S);
      if (S.turn && !S.o.local) {
        busy=true; tell(''); render();
        await think(M.length===1 && M[0].done ? 350 : S.table.length ? 650 : 780);
        await step(await Computer.reply(R,S,level,'choose',undefined,S.turn)); continue;
      }
      if (M.length===1 && M[0].done) { busy=true; render(); await hold(540); await step(M[0]); continue; }
      if (covered) {
        me=S.turn;
        handoff.textContent=who(me)+' · '+T.uncover;
        handoff.hidden=false;
        handoff.onclick=()=>{
          covered=false; handoff.hidden=true; run(next);
        };
        render();
        return;
      }
      if (M.length===1 && M[0].take && !S.o.local) {
        busy=true; render(); tell(T.noBeat); await hold(1200); tell(''); await step(M[0]); continue;
      }
      busy=false; render();
      const c=kept(); if (c!=null) return play(c);
      tell(durakCue()); return;
    }
  }
  function doAct() {
    if (SH) { if (busy || S.turn !== 0 || S.res >= 0) return; const m = R.moves(S).find((x) => x.c === undefined);
      if ((m?.pass || m?.wait || m?.done) && performance.now() < passAfter) return;
      if (m) { told = true; tell(''); busy = true; run(async () => { await shStep(m); await next(); }); } return; }
    if (busy || S.turn !== me || S.res !== null) return;
    const m = R.moves(S).find((x) => x.c === undefined); if (!m) return;
    told = true; durakMove(m);
  }
  function endDurak() {
    const r=S.res, losers=S.hand.map((_,p)=>p).filter(p=>p===r || S.o.pairs && r>=0 && p%2===r%2);
    const win=r>=0 && !losers.includes(me);
    if (!linked() && !S.done && r>=0) {
      wins[win ? 0 : 1]++;
      for (const p of losers) S.losses[p]++;
    }
    S.done=true; busy=false; save(); render();
    const name=losers.map(who).join(' + ');
    const why=r<0 ? T.drawLong : S.o.pairs ? T.pairLoss+' · '+name :
      r===me && !S.o.local ? T.durakYou : T.durakCpu.replace('{}',name);
    finish(r<0 ? T.draw : S.o.local ? name : win ? T.won : T.lost,win && !S.o.local,'<p>'+esc(why)+'</p>',true);
  }
  function durakRecord() {
    const tally=S.losses.map((n,p)=>esc(who(p))+' '+n).join(' · ');
    const rounds=S.history.map(({a,def,cards,took,shown},i)=>
      '<p>'+(i+1)+'. '+esc(who(a))+' → '+esc(who(def))+' · '+(took ? T.takeOne || T.take.replace('{}','').trim() : T.beaten)+
      (shown!=null ? ' · '+T.showTrump+' '+shortCard(shown) : '')+'</p>'+
      cards.map(pair=>'<span>'+pair.filter(c=>c>=0).map(mini).join('')+'</span>').join('')).join('');
    return '<div class="durakRecord">'+esc(T.seriesLoss)+' · '+tally+
      (rounds ? '<details><summary>'+esc(T.record)+'</summary>'+rounds+'</details>' : '')+'</div>';
  }
   
  const asked = () => S.turn === me ? S.phase+S.table : S.att === me && S.phase === 'defend' ? 'more'+S.round : '';
  function ahead(c) {
    if (DK) {
      meant = linked() || S.o.local ? '' : asked();
      if (!meant) return Computer.dropEarly();
    }
    if (rhythm && !DK) rhythm.select(els[c]); else Computer.early(els[c]);
  }
   
  function kept() {
    const c = rhythm && !DK ? rhythm.choice(S.hand[0],S.hand[0]) : Computer.due(S.hand[me]);
    if (!DK || c == null || meant === asked() || S.phase === 'attack' && S.table.length && meant === 'more'+S.round) return c;
  }
  async function play(c, take) {
    if (busy && early && !S.done && !box && S.hand[me].includes(c)) return !far.on || !sent && far.room.mine() ? ahead(c) : undefined;
    if (busy || S.done || S.turn !== me || !S.hand[me].includes(c)) return;
    if (TU && !R.legal(S).includes(c)) return flash(R.legal(S).map(x=>els[x]));
    if (SD) return sedmaMove(c);
    if (SIX) {
      if (!R.legal(S).includes(c)) return flash([...R.legal(S).map((x) => els[x]), ...Object.values(buttons).filter((b) => !b.hidden && b !== buttons.call)]);
      return sixtyMove(c);
    }
    if (TB && take === undefined) {
      take = lift === c && box?.framed?.() || undefined;  
      if (!take && R.takes(c, S.table, S.o, S, 2).length > 1) return choose(c);
    }
    told = true; tell(''); closePick(); lift = -1;
    if (SH) return shPlay(c);
    if (DK) {
      const M=R.moves(S), moves=M.filter(x=>x.c===c);
      if (!moves.length) {
        tell(S.phase!=='defend' ? T.cantAdd+' · '+tableRanks() : blockedPass(c,moves) || T.cantBeat);
        return flash(M.filter(x=>x.c!==undefined).map(x=>els[x.c]));
      }
      if (moves.length>1 || blockedPass(c,moves)) return durakPick(c,moves);
      return durakMove(moves[0]);
    }
    if (TS && !R.legal(S, 0).includes(c)) { tell(T.follow); return flash(R.legal(S, 0).map((x) => els[x])); }  
    if (TR && far.on) return hand(c, []);
    if (TR) { busy = true; R.play(S, 0, c); Soli.played(); render(); save(); return run(next); }
    const opts = take ? [take] : R.takes(c, S.table, S.o, S);
    if (opts.length > 1) return pick(c, opts);
    if (far.on) return hand(c, opts[0] || []);
    busy = true; await run(async () => { await show(0, { c, take: opts[0] || [] }); await next(); });
  }
  function addScore(points) {
    if (!S.done) {
      match = match.map((v,p) => v + points[p]);
      if (won()) wins[match[0] > match[1] ? 0 : 1]++;
      S.done = true;
    }
    return won();
  }
  function endGame() {
    if (BR) {
      const r = R.score(S); const over = addScore(r.total);
      busy = false; save(); render();
      const rows = [[T.points, r.points], [T.cards, r.cards], [T.hands, match]];
      const html = `<table><thead><tr><th></th><th>${esc(T.you)}</th><th>${esc(T.cpu)}</th></tr></thead><tbody>${rows.map(([name, v], i) => `<tr${i === 2 ? ' class="sum"' : ''}><th>${esc(name)}</th><td>${v[0]}</td><td>${v[1]}</td></tr>`).join('')}</tbody></table>`;
      finish(over ? (r.total[0] ? T.won : T.lost) : r.total[0] ? T.handWon : r.total[1] ? T.handLost : T.draw, !!r.total[0], html, over);
      return;
    }
    const a = R.points(S.pile[0], S.o), b = R.points(S.pile[1], S.o), res = a > b ? 0 : b > a ? 1 : -1;
    const series = S.o.series > 1;
    if (!S.done && res >= 0) {
      wins[res]++;
      if (series) match[res]++;
    }
    const over = !series || Math.max(...match) >= S.o.series;
    S.done = true; busy = false; save(); render();
    const count = series ? '<p>'+esc(T.series)+' '+match.join(' / ')+'</p>' : '';
    finish(res === 0 ? T.won : res === 1 ? T.lost : T.draw, res === 0,
      `<p>${esc(T.you)} ${a} · ${esc(T.cpu)} ${b}</p>`+count, over);
  }
  function endHand() {
    if (TS) return endTressette();
    if (PILE || TB) return endPile();
    const r = R.score(S); const over = addScore(r.total);
    busy = false; save(); render();
    const mark = (row, p) => (r.row[row][p] ? ' class="got"' : ''), cell = (row, p, v) => `<td${mark(row, p)}>${v}</td>`;
    const rows = CK ? [['cards', T.cards, r.r.cards], ['coins', T.coins, r.r.coins], ['sette', T.sette, r.row.sette.map((x) => (x ? mini(36) : '-'))], ['barmila', T.barmila, r.r.sevens.map((n, p) => (r.r.sevens[0] === r.r.sevens[1] ? `${n} · ${r.r.sixes[p]}` : n))], ['scope', T.scope, r.row.scope]]
      : [['cards', T.cards, r.r.cards], ['coins', T.coins, r.r.coins], ['sette', T.sette, r.row.sette.map((x) => (x ? mini(36) : '-'))], r.row.sevens ? ['sevens', T.sevens, r.r.sevens] : ['prim', T.prim, r.r.prim.map((x) => (x < 0 ? '-' : x))], ['scope', T.scope, r.row.scope]];
    if (r.row.reBello) rows.push(['reBello', T.reBello, r.row.reBello.map((x) => (x ? mini(39) : '-'))]);
    if (r.row.napola) rows.push(['napola', T.napola, r.row.napola.map((x) => x || '-')]);
    if (r.row.settanta) rows.push(['settanta', T.settanta, r.row.settanta.map((x) => (x ? 1 : '-'))]);
    const html = `<table><thead><tr><th></th><th>${esc(T.you)}</th><th>${esc(T.cpu)}</th></tr></thead><tbody>${rows.map(([k, n, v]) => `<tr><th>${esc(n)}</th>${cell(k, 0, v[0])}${cell(k, 1, v[1])}</tr>`).join('')}<tr class="sum"><th>${esc(T.total)}</th><td>${r.total[0]}</td><td>${r.total[1]}</td></tr><tr class="sum"><th>${esc(T.game)}</th><td>${match[0]}</td><td>${match[1]}</td></tr></tbody></table>`;
    finish(over ? (match[0] > match[1] ? T.won : T.lost) : T.handEnd, over ? match[0] > match[1] : r.total[0] > r.total[1], html, over);
  }
   
  function endPile() {
    const r = R.score(S); const over = addScore(r.total);
    if (over && day) Soli.finish(cfg.game,day);
    busy = false; save(); render();
    const rows = [[T.cards, r.r.cards, r.row.cards], ...(TB ? [[T.most, r.row.cards.map(x => x || '-'), r.row.cards]] : []), [T.cardPoints, r.row.points, r.row.points], [T.scope, S.scope.map((x, p) => (x ? r.row.scope[p] : '-')), r.row.scope]];
    const html = `<table><thead><tr><th></th><th>${esc(side(0))}</th><th>${esc(side(1))}</th></tr></thead><tbody>${rows.map(([n, v, got]) => `<tr><th>${esc(n)}</th>${[0, 1].map((p) => `<td${got[p] && got[p] >= got[1 - p] ? ' class="got"' : ''}>${v[p]}</td>`).join('')}</tr>`).join('')}<tr class="sum"><th>${esc(T.total)}</th><td>${r.total[0]}</td><td>${r.total[1]}</td></tr><tr class="sum"><th>${esc(T.game)}</th><td>${match[0]}</td><td>${match[1]}</td></tr></tbody></table>`;
    finish(over ? (match[0] > match[1] ? T.won : T.lost) : T.handEnd, over ? match[0] > match[1] : r.total[0] > r.total[1], html, over);
  }
   
  function endTressette() {
    const third = (t) => `${Math.floor(t / 3) || (t % 3 ? '' : 0)}${['', '⅓', '⅔'][t % 3]}`, card = [0, 1].map((p) => R.thirds(S, p) - (S.last === p ? 3 : 0)), tot = R.score(S);
    const over = addScore(tot);
    busy = false; save(); render();
    const rows = [[T.cardPoints, card.map(third)], [T.lastTrick, [0, 1].map((p) => (S.last === p ? 1 : '-'))], ...(S.o?.accusi ? [[T.accusi, S.acc.map((x) => x || '-')]] : [])];
    const html = `<table><thead><tr><th></th><th>${esc(T.you)}</th><th>${esc(T.cpu)}</th></tr></thead><tbody>${rows.map(([n, v]) => `<tr><th>${esc(n)}</th><td>${v[0]}</td><td>${v[1]}</td></tr>`).join('')}<tr class="sum"><th>${esc(T.total)}</th><td>${tot[0]}</td><td>${tot[1]}</td></tr><tr class="sum"><th>${esc(T.game)}</th><td>${match[0]}</td><td>${match[1]}</td></tr></tbody></table>`;
    finish(over ? (match[0] > match[1] ? T.won : T.lost) : T.handEnd, over ? match[0] > match[1] : tot[0] > tot[1], html, over);
  }
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
   
  function scopaCount(r,names) {
    const value = c => Duel.PRIM[kk(c)];
    const best = S.pile.map(h => range(4).map(s =>
      h.filter(c=>suit(c)===s).sort((a,b)=>value(b)-value(a))[0]).filter(c=>c!=null));
    const labels = names.map((name,p)=>[name,T.cards+' '+r.r.cards[p],T.coins+' '+r.r.coins[p],
      T.prim+' '+(r.r.prim[p]<0 ? '-' : r.r.prim[p])].join(' · '));
    return CardReview.rows(best,labels,mini,value) +
      CardReview.rows(S.sweeps,names.map((name,p)=>name+' · '+T.scope+' +'+S.scope[p]),mini);
  }
  let continuing = false;
  function finish(title, happy, html, over) {
    continuing = !over;
    const box = $('end'); $('endh').textContent = title; $('endb').innerHTML = html;
    const b = $('endgo'); b.textContent = over ? T.again : T.next; b.onclick = () => { box.hidden = true; newGame(over); };
    if (DK && linked()) { b.hidden=true; b.onclick=null; }
    if (far.on) { b.hidden=over; b.onclick=()=>{ box.hidden=true; far.room.go(); }; }
    const names = DK ? players.names : [side(0),side(1)];
    const summary = (pts,winner) => HandEnd.line(names,pts,winner), ahead = pts => pts[0]===pts[1] ? -1 : +(pts[1]>pts[0]);
     
    let why, evidence = '', value, named = !SH;
    if (DK) {
      why = names.length>2 ? $('endb').textContent : [$('endb').textContent?.replace(/[.]$/,''),summary(S.hand.map(h=>h.length))].filter(Boolean).join(' · ');
      evidence = CardReview.rows(S.hand,names,mini);
    } else if (SH) {
      Soli.told?.(S.res === 0);
      why = outLine().replace(/[.]$/,'');
      const loser = 1-S.res, cost = PY || G === 'agonia' ? R.score(S)[loser] : 0;
      if (cost) why += ' · '+names[loser]+' +'+cost;
      if (G==='agonia') {
        const limit = R.matchOver(match,goal()) ? T.pastLimit : !over && Math.max(...match)===goal() ? T.atLimit : '';
        if (limit) why = names[loser]+' +'+cost+' · '+limit.replace('{}',goal());
      }
      if (PY || G === 'agonia') value = c => PY ? Math.min(kk(c)+1,10) : R.spec.points(c);
      evidence = CardReview.rows(S.hand,names,mini,value);
    } else {
      const r = SIX ? S.result : G === 'briscola' ? null : R.score(S);
      const points = SIX ? S.pts : TS ? r : BR ? r.points : TU || SD ? r.pts || r.total :
        r ? r.total : S.pile.map(h=>R.points(h,S.o));
      const winner = SIX ? r.w : SD ? r.win : BR || TU ? ahead(r.total) : ahead(points);
      Soli.told?.(winner === 0 && !S.o.local);
      why = summary(points,winner);
      if (SC || PILE) {
        if (over) why = summary(match,ahead(match));
      } else if (SIX) {
        const reason = $('endb').querySelector('p')?.textContent || (r.why === 'call' ? T.called : '');
        why = r.w<0 ? summary(points)+' · '+reason : names[r.w]+(AT ? ' · '+T.gamePoints+' '+r.v : ' +'+r.v)+' · '+reason;
      }
      else if (TU && S.tute) why = declaration();
      else if (TU && points[0]===points[1]) why = names[+(r.last[1]>0)]+' · '+T.last+' · '+summary(points);  
      else if (SD && S.burn) why = who(S.winner)+' +'+S.burn+' · '+T.burn;
      else if (BR && points[0]===points[1]) why += ' · '+T.cards+' '+r.cards.join(' / ');
      if (!TS && !TU && !SC && !PILE && !SIX && !SD) value = c => R.points([c],S.o);
      if (PILE || TB) value = R.worth;
      if (TU) value = R.points;
      if (TS) value = c => ['0','⅓','⅔','1'][R.thirds({pile:[[c]],last:-1},0)];
      if (SIX) value = c => R.points[c];
      if (SD) value = c => R.points([c]);
      const piles = value ? S.pile.map(h=>h.filter(c=>Number(value(c))!==0)) : S.pile;
      const labels = PILE || TB ? names.map((name,p)=>name+' · '+T.cards+' '+S.pile[p].length) : names;
      evidence = G === 'scopa' ? (S.last >= 0 ? '<div>'+T.lastTrick+' · '+esc(names[S.last])+'</div>' : '')+scopaCount(r,names) : CardReview.rows(piles,labels,mini,value);
      if (PILE || TB) evidence += CardReview.rows(S.sweeps,names.map((name,p)=>name+' · '+T.scope+' +'+(TB ? S.scope : S.bonus)[p]),mini);
      if (SIX) {
        const last = !AT && r.why === 'last';
        for (const p of [0,1]) {
          const bonus = S.pts[p]-S.pile[p].reduce((n,c)=>n+value(c),0)-(last && p===S.lead ? 10 : 0);
          if (bonus) evidence += '<div>'+names[p]+' · '+T.marriages+' +'+bonus+'</div>';
        }
      }
      if (TS && S.declarations) evidence = S.declarations.map(({p,cards})=>CardReview.rows([cards],[names[p]+' · '+T.accusi+' +'+cards.length],mini)).join('')+evidence;
      if (SD && S.burn===4) evidence = '';  
      if (TU) evidence += S.songs.map((songs,p)=>songs.map(s=>'<div>'+esc(names[p])+' · '+esc(song(s))+'</div>').join('')).join('');
    }
    if (treseta) {
      const scores = over ? match : R.score(S);
      named = scores[0] !== scores[1];
      why = summary(scores,ahead(scores))+' · '+(over ? T.game : T.total);
    } else if (over && !DK && !why.includes(title)) why += ' · '+title;
     
    $('endb').insertAdjacentHTML('beforeend',evidence);
    if (G==='briscola' && S.review) $('endb').insertAdjacentHTML('beforeend',CardReview.tricks(S.review,names,mini));
    Computer.dropEarly();
    rhythm?.finish(S);
    if (DK) $('endb').insertAdjacentHTML('beforeend',durakRecord());
    if (DK) return CardReview.show(T,why,happy,evidence,!over);
    tell('');
    HandEnd.show(T,why,{won:happy,short:!over,room:ownPlace(),named});
  }
   
  function ownPlace() {
    const {W,cw,yLow,pileX,compact} = geo;
    return S.hand[0].length ? null : {top:yLow,bottom:board.clientHeight,left:0,right:SH || TS && compact ? 0 : SD ? cw+12 : W-pileX+10};
  }

   
  let box = null;
  function pick(c, opts) {
    if (far.on) Friends.draft([c]);
    lift = c; render(); closePick(true);
    box = document.createElement('div'); box.className = 'pick'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', T.choose);
     
    const head = document.createElement('div'), p = document.createElement('p'); head.className = 'head'; p.textContent = T.choose; head.append(p);
    if (ES) { p.textContent = T.choose + ' (' + (kk(c) + 1) + ' + ' + (14 - kk(c)) + ' = 15)'; glow(opts.flat(), true); }
    for (const t of opts) {
      const b = document.createElement('button'); b.type = 'button'; b.innerHTML = t.map(mini).join(''); b.setAttribute('aria-label', t.map(label).join(' + '));
      b.onclick = () => play(c, t);
      b.onpointerenter = b.onfocus = () => { glow(opts.flat(), false); glow(t, true); };
      b.onpointerleave = b.onblur = () => glow(t, false);
      if (ES) {
        b.innerHTML = '<span>' + b.innerHTML + '</span>' + t.map((x) => kk(x) + 1).join(' + ');
        b.onpointerleave = b.onblur = () => glow(opts.flat(), true);
      }
      box.append(b);
    }
    const x = document.createElement('button'); x.type = 'button'; x.className = 'no'; x.textContent = T.cancel; x.onclick = cancelPick; head.append(x); box.append(head);
    box.style.left = `${geo.W / 2}px`; box.style.top = '0px'; board.append(box); if (Soli.keyboard) box.querySelector('button').focus();
    box.capture = target => {
      const matches = opts.filter(t => t.some(n => els[n].contains(target)));
      if (matches.length === 1) play(c, matches[0]);
      else if (matches.length) glow(matches.flat(), true);
      return matches.length > 0;
    };
    if (ES) glow(opts.flat(), true);
  }
   
  function choose(c) {
    const chosen = new Set(R.suggest(c, S.table)), panel = document.createElement('div'), sums = document.createElement('p');
    told = true; tell(''); closePick(true); lift = c; box = panel;
    panel.className = 'pick'; panel.setAttribute('role', 'group'); panel.setAttribute('aria-label', T.choose);
    sums.setAttribute('aria-live', 'polite'); panel.append(sums);
    const button = (word, name, act) => { const b = document.createElement('button'); b.type = 'button'; b.className = name; b.textContent = word; b.onclick = act; panel.append(b); return b; };
    const take = button(T.take, 'go', () => play(c, panel.framed())), drop = button(T.drop, 'lay', () => play(c, []));
    button(T.cancel, 'no', cancelPick);
     
    const goal = R.value(c) === 1 ? 11 : R.value(c), sum = (g) => {
      if (g.length === 1) return els[g[0]].querySelector('b').textContent + SUIT[suit(g[0])];
      const n = g.map(R.value); if (n.reduce((a, b) => a + b) !== goal) n[n.indexOf(1)] = 11;
      return n.join(' + ') + ' = ' + goal;
    };
    panel.framed = () => chosen.size && R.legal(S, 0, { c, take: [...chosen] }) ? [...chosen] : null;
    panel.capture = (target) => S.table.some((t) => els[t].contains(target));
    panel.toggle = (t) => { if (!chosen.delete(t)) chosen.add(t); panel.paint(); };
    panel.paint = () => {
      const list = panel.framed();
      take.disabled = !list;
      sums.innerHTML = list ? R.partition(c, list).map((g) => `<span>${sum(g)}</span>`).join(' · ') : chosen.size ? T.invalid : T.choose;
      for (const t of S.table) {
        const e = els[t], on = chosen.has(t);
        e.tabIndex = 0; e.setAttribute('role', 'button'); e.setAttribute('aria-pressed', on); e.classList.toggle('sel', on);
      }
    };
    panel.style.left = geo.W / 2 + 'px'; panel.style.top = '0px'; board.append(panel);
    render();
    if (Soli.keyboard) (take.disabled ? drop : take).focus();
  }
  function cancelPick() {
    if (far.on || DK && Friends.active) Friends.draft([]);
    closePick(); render(); tell(DK ? durakCue() : T.turn);
  }
  function closePick(keep) { if (box) { if (DK) board.classList.remove('choosingDurak'); box.remove(); box = null; els.forEach((e) => { e.classList.remove('sel'); if (TB) e.removeAttribute('aria-pressed'); }); if (CK) pileSlot[0].style.visibility = ''; } if (!keep) lift = -1; }

   
  let grab = null;
  view.held = () => { if (grab?.on) return; grab = null; };  
  board.addEventListener('pointerdown', (ev) => {
    if(G==='tabinet') return;
    const e = ev.target.closest('.card'); if (grab || !e || ev.button || !ev.isPrimary || !e.classList.contains('mine') || (busy && !early)) return;
    ev.preventDefault(); const v = last.get(Number(e.dataset.c)); grab = { zoom: board.getBoundingClientRect().width / geo.W, id: ev.pointerId, c: Number(e.dataset.c), e, x: ev.clientX, y: ev.clientY, on: false, v };
  });
  addEventListener('pointermove', (ev) => {
    if (grab?.id !== ev.pointerId) return; const dx = (ev.clientX - grab.x) / grab.zoom, dy = (ev.clientY - grab.y) / grab.zoom;
    if (!grab.on && Math.hypot(dx, dy) < 8) return;
    grab.on = true; grab.e.classList.add('drag'); grab.e.style.zIndex = 900; grab.e.style.transform = `translate(${grab.v.x + dx}px,${grab.v.y + dy}px)`;
  });
  addEventListener('pointerup', (ev) => {
    if (grab?.id !== ev.pointerId) return; const g = grab; grab = null; g.e.classList.remove('drag');
    if (!g.on && Math.hypot(ev.clientX-g.x,ev.clientY-g.y)<8) return play(g.c);
    if (!S.hand[me].includes(g.c)) return render();
    render();  
    const y = g.v.y + (ev.clientY - g.y) / g.zoom; if (y > geo.yLow - geo.ch * 0.35) return;  
    if (TB) return play(g.c);
    if (SC) {  
      const x = g.v.x + (ev.clientX - g.x) / g.zoom, opts = R.takes(g.c, S.table, S.o, S);
      let on, nearest = Infinity;
      for (const t of S.table) {
        const p = last.get(t), dx = Math.abs(p.x - x), dy = Math.abs(p.y - y);
        if (dx >= geo.cw * 0.6 || dy >= geo.ch * 0.6) continue;
        const distance = Math.hypot(dx, dy);
        if (distance < nearest) { on = t; nearest = distance; }
      }
      const fit = on === undefined ? [] : opts.filter((t) => t.includes(on)); if (fit.length === 1) return play(g.c, fit[0]);
    }
    play(g.c);
  });
  addEventListener('pointercancel', (ev) => { if (grab?.id === ev.pointerId) { grab.e.classList.remove('drag'); grab = null; render(); } });
  board.addEventListener('click', (ev) => {
    if(G==='tabinet') return;
    const card = ev.target.closest('.card');
    if (!card) return;
    if (TB && box?.capture?.(card)) return box.toggle(Number(card.dataset.c));
    if (!ev.detail && card.classList.contains('mine')) return play(Number(card.dataset.c));
    if (SH && S.deck.includes(Number(card.dataset.c))) drawCard();
  });
  board.addEventListener('keydown', (ev) => {
    if(G==='tabinet') return;
    const e = ev.target.closest('.card'); if (!e || ev.key !== 'Enter' && ev.key !== ' ') return;
    if (e.classList.contains('mine')) { ev.preventDefault(); play(Number(e.dataset.c)); }
    else if (TB && box?.capture?.(e)) { ev.preventDefault(); box.toggle(Number(e.dataset.c)); }
  });
  addEventListener('keydown', (ev) => {
    if(G==='tabinet') return;
    if (ev.key === 'Escape' && box && !box.dataset.ask) cancelPick();
    if (!Soli.gameKey(ev,board)) return;
    const key=Soli.digits(ev.key), n = key === '0' ? 10 : Number(key);
    if (!busy && !S.done && !grab && !board.inert && n >= 1 && n <= 10 && !ev.ctrlKey && !ev.metaKey && !ev.altKey && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName) && document.activeElement?.closest?.('dialog') == null && S.hand[me].length >= n) {
       
      play([...S.hand[me]].sort((a,b) => last.get(a).z - last.get(b).z)[n - 1]);
    }
  });
  addEventListener('pointerdown', (ev) => { if (box && !box.dataset.ask && !box.contains(ev.target) && !ev.target.closest('.card.mine') && !box.capture?.(ev.target)) cancelPick(); }, true);  

   
  function hint() {
    if (busy || S.turn !== me || S.done) return;
    if (SD) { const m = R.choose(S,0,3); return flash([els[m] || (m === 'swap' ? goOn : stop)]); }
    if (SIX) { const m = R.choose(S,0,3); if (!buttons[m]) Soli.speak(label(m)); return flash([buttons[m] || els[m]]); }
    if (BR && R.offer(S, 0) >= 0) return flash([exchange, els[R.offer(S, 0)]]);
    if (treseta) {
      const [x,y] = [geo.trick+geo.g/2,geo.yMid+geo.ch*.12];
      const goal = document.createElement('i');
      goal.style.cssText = `position:absolute;pointer-events:none;left:${x}px;top:${y}px;width:${geo.cw}px;height:${geo.ch}px;background:radial-gradient(#ffe383aa,transparent 72%)`;
      board.append(goal);
      goal.animate({opacity:[1,0]},1400).onfinish = () => goal.remove();
      return flash([els[R.choose(S,0,3)]]);
    }
    if (TR) return flash([els[R.choose(S, 0, 3)]]);
    if (DK || SH) { const m = R.choose(S, me, 3); return flash(m.c !== undefined ? [els[m.c]] : [act]); }
    const m = R.choose(S, 0, 3); flash([m.c, ...m.take].map((c) => els[c]));
  }
   
  const begun = (s, m) => m.some(Boolean) || s.hand.flat().length + s.deck.length < 48;
  function askNew(start = newGame) {
     
    const untouched = TB ? !begun(S,match) : SC && S.deck.length === 30 && S.hand.every(h => h.length === 3) && !match.some(Boolean);
    const started = S && !untouched && (S.done ? continuing :
      match.some(Boolean) || S.bum?.some(Boolean) || (DK ? !!(S.round || S.table.length || S.out.length) : SH ? S.turns > 0 || S.phase !== 'play' || S.hand[0].length > (S.o.hand || R.spec.hand) || PY && S.deal > 1 :  
        (S.pile ? S.pile[0].length + S.pile[1].length : 36 - S.deck.length - 12) +
        (S.trick?.length || 0) + (S.table?.length || 0) > 0));
    if (started) Soli.confirmNew(T, start); else start();
  }
  $('new').onclick = () => askNew(); $('hint').onclick = hint;
   
  const panel = $('rulesBox');
  function fillPanel() {
    const shown = OPTS.filter((o) => (!o.french || pack.cols === 13) &&
      !(DK && cfg.variant && (o.id==='transfer' || o.id==='ticket' && !rules.transfer)));
    const other=DK && cfg.variant ? '<p><a href="'+esc(cfg.variant[0])+'">'+esc(cfg.variant[1])+'</a></p>' : '';
    const ruleRows = shown.length ? `<h2>${esc(T.rules)}</h2>${shown.map((o) => (o.values ? `<label class="opt"><span>${esc(o.label)}${o.note ? `<small>${esc(o.note)}</small>` : ''}</span><select data-o="${o.id}">${o.values.map((v, i) => `<option value="${v}"${String(rules[o.id]) === String(v) ? ' selected' : ''}>${esc(o.names?.[i] ?? v)}</option>`).join('')}</select></label>` : `<label class="opt"><input type="checkbox" data-o="${o.id}"${(PY && o.id === 'auto' ? ruleSet().auto : rules[o.id] ?? (SIX && o.id === 'show' && level < 3)) ? ' checked' : ''}> <span>${esc(o.label)}${o.note ? `<small>${esc(o.note)}</small>` : ''}</span></label>`)).join('')}<p class="note">${esc(T.rulesNote)}</p>` : '';
    const order=G==='briscola' ? '<p class="note">'+(S.o.jackHigh ? T.jackFirst : T.horseFirst)+'</p>' : '';
    panel.innerHTML = `${order}${other}${ruleRows}<button type="button" class="done">${esc(T.done)}</button>`;
    if (day) panel.querySelector('.note')?.remove();
    if (day || far.on) for (const x of panel.querySelectorAll('[data-o]')) {
      x.disabled=true;
      if (x.type==='checkbox') x.checked=S.o[x.dataset.o];
      else x.value=String(S.o[x.dataset.o]);
    }
  }
  function durakOptions() {
    for (const [id,disabled] of [['pairs',rules.players!==4],['ticket',!rules.transfer]]) {
      const field=panel.querySelector('[data-o="'+id+'"]');
      if (field) field.disabled=disabled;
    }
    const pack=panel.querySelector('[data-o="pack"]');
    if (pack) pack.querySelector('[value="24"]').disabled=rules.players>4;
  }
  const fourOptions = () => { for (const input of panel.querySelectorAll('[data-o="show"],[data-o="open"],[data-o="size"]')) input.disabled = rules.players === 4; };
  if (panel) {
    $('rules').onclick = () => { fillPanel(); if (DK) durakOptions(); if (cfg.four) fourOptions(); panel.showModal(); };
     
    if (cfg.four) panel.addEventListener('close', () => {
      if (rules.players !== 4) return;
      if (TS) return Computer.seats(4);
      const started = S && (S.done ? continuing : match.some(Boolean) || S.pile.some(h=>h.length) || S.trick.some(([p])=>!p));
      Computer.changeSeats(4,rules,RKEY,{...T,...cfg.four.t},started);
    });
    panel.addEventListener('click', (ev) => {
      if (ev.target === panel || ev.target.closest('.done')) panel.close(); if (DK) durakOptions();
    });
    panel.addEventListener('change', (ev) => {
      const o = ev.target.dataset.o; if (!o) return;
      rules[o] = ev.target.type === 'checkbox' ? ev.target.checked : Number(ev.target.value);
      if (DK) {
        if (rules.players!==4) rules.pairs=panel.querySelector('[data-o="pairs"]').checked=false;
        if (rules.players>4 && rules.pack===24) rules.pack=panel.querySelector('[data-o="pack"]').value=36;
        if (o==='right') { Computer.skip(); S.o.right=rules.right; render(); save(); }
        durakOptions();
      }
      if (cfg.four) {
        fourOptions();
        if (!TS && rules.players===4) return;
      }
      if (SIX) render(); try { localStorage.setItem(RKEY, JSON.stringify(rules)); } catch {   }
    });
  }
  const pickLevel = $('opt'); pickLevel.value = String(level); if (pickLevel.selectedIndex < 0) { pickLevel.value = '2'; level = 2; }
  pickLevel.onchange = () => { level = Number(pickLevel.value); if (SIX) render(); if (PY && rules.auto === undefined) { S.o.auto = level <= 1; save(); } try { localStorage.setItem(`${KEY}-opt`, level); } catch {   } };

   
  const root = document.documentElement, sty = $('sty'), paint = () => { for (const k in look) root.dataset[k] = look[k]; }; paint();
  sty.innerHTML = Object.entries({ table: ['green', 'blue', 'wine', 'night'], back: ['red', 'blue', 'green', 'black'], cards: ['classic', 'holdem', 'four', 'big', 'old'] }).map(([k, v]) => `<div data-row="${k}">${v.map((x) => `<button type="button" class="sw sw-${k}" data-k="${k}" data-v="${x}" aria-label="${T.styles[k]} · ${T.styles[x]}"></button>`).join('')}</div>`).join('');
  sty.onclick = (ev) => {
    const b = ev.target.closest('button'); if (!b) { if (ev.target === sty) sty.close(); return; } look[b.dataset.k] = b.dataset.v; try { localStorage.setItem('solicards-look', JSON.stringify(look)); } catch {   } paint(); if(G!=='tabinet') { layout(); render(); follow(); } };
   
  function follow() {
    tell(say.dataset.message || '', say.classList.contains('big'));
    if (box) { box.style.left = `${geo.W / 2}px`; if (wide) box.style.top = (geo.yLow - 48) + 'px'; else if (box.matches('.under')) underCard(); }
  }
  function changeDeck() {
    pack = view.pack;
    art = false; dress(); layout(); loadArt();
    if (!S) return;
    render(); follow();
    if (S.done) {
       
      if (DK && linked()) endDurak(); else if (TU) endTute(); else run(next);
    } else if (SC && !TB && box && !box.dataset.ask) {
      pick(lift, R.takes(lift, S.table, S.o, S));
    }
    if (SH) {
      for (const b of board.querySelectorAll('.pick [data-suit]')) b.innerHTML = suitOption(b.dataset.suit);
    }
  }
  view.palette(changeDeck);
  $('style').onclick = () => sty.showModal();

   
  function tabinetTable() {
    const score=board.closest('.desk').querySelector('.score');
    board.replaceChildren(...els);
    board.classList.add('tablic');
    const seats=range(4).map(p=>{
      const e=add('span','tag');
      e.dataset.seat=p;
      return e;
    });
    const caption=add('span','tag'), note=add('span','tag'), actions=add('div','');
    actions.style.cssText='position:absolute;left:50%;translate:-50% -50%;display:flex;gap:8px;white-space:nowrap;z-index:620';
    const result=document.createElement('dialog');
    result.className='rules';
    board.closest('.desk').after(result);
    const names=()=>S.n===2?[T.you,T.cpu]:S.n===3?[T.you,T.left,T.right]:[T.you,T.left,T.partner,T.right];
    const sides=()=>S.n===4?[T.us,T.them]:names();
    const totals=()=>R.score(S).total.map((x,i)=>x+match[i]);
    const more=()=>S.o.target && R.winner(totals(),S.o.target)<0;
    let selected=-1, take=[], hinting=false, flash=false, home=[];
    const reset=()=>{ selected=-1; take=[]; hinting=false; };
    const position=(e,x,y)=>{ e.style.left=x+'px'; e.style.top=y+'px'; };
    const button=(word,fn)=>{
      const b=document.createElement('button');
      b.type='button'; b.textContent=word; b.onclick=fn;
      b.style.cssText='border-radius:5px;padding:7px 12px;font-size:15px;min-height:36px';
      actions.append(b);
      return b;
    };
    function sheet() {
      const r=R.score(S), heads=sides();
      const row=(title,a)=>'<tr><th>'+title+'</th>'+a.map(x=>'<td>'+x+'</td>').join('')+'</tr>';
      result.innerHTML='<h2>'+T.result+'</h2><table style="width:100%;text-align:center;font-size:14px">'+
        row('',heads)+row(T.cards,r.cards)+row(T.most,heads.map((_,i)=>+(r.most===i)))+
        row(T.cardPoints,r.pts)+row(T.scope,S.scope)+row(T.total,r.total)+(S.o.target?row(T.game,totals()):'')+'</table>'+
        heads.map((name,i)=>'<h3>'+name+'</h3>'+[2,1,0].map(v=>'<div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:8px">'+
          S.pile[i].filter(c=>R.worth(c)===v).map(c=>'<span>'+mini(c)+(v?' +'+v:'')+'</span>').join('')+'</div>').join('')+
          (S.scope[i]?'<p>'+T.scope+' '+S.sweeps[i].map(mini).join(' ')+'</p>':'')).join('')+
        '<button class="done">'+T.done+'</button>';
      result.querySelector('button').onclick=()=>result.close();
      result.querySelector('h2').tabIndex=-1;
      result.querySelector('h2').autofocus=true;
      result.showModal();
      result.scrollTop=0;
    }
    function draw() {
      const W=board.clientWidth, H=Math.max(362,Math.min(720,innerHeight-board.getBoundingClientRect().top-scrollY-58));
      const loose=S.done?[...new Set([S.move.c,...S.move.take,...S.rest,...S.table])]:S.table;
      const dense=loose.length>12;
      const cw=Math.floor(Math.min(110,(W-38)/6,(H-124)/4.2,dense && W<600 ? W/8 : Infinity)), ch=Math.round(cw*pack.ratio);
      const back=dense?.5:.74;
      board.style.height=H+'px';
      board.style.setProperty('--cw',cw+'px'); board.style.setProperty('--ch',ch+'px');
      view.layout(cw,cw<84);
      const mine=S.offer?Math.round((H-ch)/2)-14:H-ch-9, other=33;
      const top=other+Math.round(back*ch)+10, bottom=mine-91;
      const ready=!busy && !S.done && !S.turn, picked=selected>=0, visible=new Set();
      const handFaces=[];
      board.dataset.turn=ready?'me':S.done?'done':'them';
      function card(c,x,y,z,up=true,hand=false) {
        visible.add(c);
        if(hand) handFaces.push([els[c],x,y]);
        const e=els[c], marked=selected===c || take.includes(c);
        e.hidden=false;
        e.classList.toggle('up',up);
        e.classList.toggle('mine',hand);
        e.classList.toggle('shade',!up && !S.hand[S.turn].includes(c));
        e.classList.toggle('sel',marked);
        e.style.transform='translate('+x+'px,'+y+'px)'+(up?'':' scale('+back+')');
        e.style.removeProperty('--cw'); e.style.removeProperty('--ch');
        e.classList.toggle('drawn',marked);
        e.style.transformOrigin='top left';
        e.style.zIndex=z;
        e.firstChild.style.transform=hand?'none':'';
        e.style.cursor=up?'pointer':'default';
        const enabled=ready && !S.offer && (hand || picked);
        e.tabIndex=enabled?0:-1;
        e.setAttribute('aria-hidden',String(!up));
        e.setAttribute('role',enabled?'button':'img');
        e.setAttribute('aria-pressed',String(marked));
        e.onclick=enabled?()=>pick(c):null;
        e.onkeydown=ev=>{ if(enabled && ['Enter',' '].includes(ev.key)){ ev.preventDefault(); pick(c); } };
      }
      seats.forEach((e,p)=>{
        e.hidden=p>=S.n || S.done || S.offer && p!==S.turn;
        if(e.hidden) return;
        const w=p?W/(S.n-1):W, x=p?(p-.5)*w:W/2, y=p?other:mine;
        home[p]=[x-cw/2,y];
        position(e,x,p?16:mine-24);
        e.textContent=names()[p];
        e.classList.toggle('on',p===S.turn);
        const a=p?S.hand[p]:S.hand[p].slice().sort((x,y)=>kk(x)-kk(y)||x-y);
        const width=p?cw*back:cw, gap=Math.min(p?cw*.34:cw+5,(w-width-16)/Math.max(1,a.length-1));
        a.forEach((c,i)=>card(c,x-width/2+(i-(a.length-1)/2)*gap,y-(selected===c?3:0),300+i,!p,!p));
      });
      Soli.faces(handFaces,cw,ch);
      const space=S.done?H-137:bottom-top-22;
       
      let size=cw, cols, rows, height;
      for(;size>=20;size--) {
        height=Math.round(size*pack.ratio);
        cols=Math.max(1,Math.floor((W-10)/(size+6)));
        rows=Math.max(1,Math.ceil(loose.length/cols));
        if(height+(rows-1)*Math.max(22,Math.ceil(size*.8))<=space) break;
      }
      const dy=Math.min(height+8,(space-height)/Math.max(1,rows-1));
      const start=(S.done?36:top)+(space-height-(rows-1)*dy)/2;
      const open=[];
      loose.forEach((c,i)=>{
        const col=i%cols, row=Math.floor(i/cols), count=Math.min(cols,loose.length-row*cols);
        const x=(W-size)/2+(col-(count-1)/2)*(size+6), y=start+row*dy;
        card(c,x,y,100+i);
        els[c].style.setProperty('--cw',size+'px'); els[c].style.setProperty('--ch',height+'px');
        open.push([els[c],x,y]);
        if(S.done) els[c].classList.toggle('sel',c===S.move.c);
      });
      Soli.faces(open,size,height);
      els.forEach((e,c)=>{ if(!visible.has(c)) e.hidden=true; });
      caption.textContent=''; note.textContent=''; actions.replaceChildren();
      position(actions,W/2,mine-61); position(caption,W/2,bottom-5); position(note,W/2,17);
      if(S.done) {
        const a=totals(), win=R.winner(a);
        Soli.told?.(win===0);
        const line=win<0?T.draw:S.n===4?(win?T.theyWon:T.weWon):win===0?T.won:sides()[win]+' '+T.winsRound;
        note.textContent=T.last+' · '+names()[S.move.p]+(S.rest.length?' · '+T.rest+' · '+names()[S.last]:'');
        caption.textContent=line+' · '+a.join(' : ');
        position(caption,W/2,H-74); position(actions,W/2,H-29);
        button(T.result,sheet);
        button(more()?T.next:T.again,()=>begin(!!more()));
      } else if(S.offer && !S.turn) {
        caption.textContent=T.offer;
        position(caption,W/2,mine-57);
        position(actions,W/2,mine+ch+38);
        button(T.holdFour,()=>offer(true));
        button(T.put,()=>offer(false));
      } else if(ready && picked && !hinting) {
        const groups=R.partition(selected,take);
        if(groups && take.length) {
          const sums=groups.map(g=>{
            const values=g.map(R.value);
            if(values.includes(1) && values.reduce((a,b)=>a+b,0)+10===R.value(selected)) values[values.indexOf(1)]=11;
            return values.join(' + ');
          }).join(' · ');
          caption.textContent=sums.length<36?sums:T.selected+' · '+take.length+' / '+loose.length;
        }
        button(T.take,()=>move({c:selected,take})).disabled=!take.length || !groups;
        button(T.drop,()=>move({c:selected,take:[]}));
        button(T.cancel,()=>{ reset(); draw(); });
      } else if(flash) caption.textContent=T.sweep;
      else if(!S.offer) caption.textContent=T.loose+' · '+loose.length;
      score.textContent=sides().map((name,i)=>name+' '+(S.done?totals()[i]:match[i]+R.points(S.pile[i])+S.scope[i])).join('   ·   ')+(S.o.target?' / 101':'');
      Computer.free(!busy,ready);
    }
    function pick(c) {
      if(busy || S.done || S.turn || S.offer) return;
      if(S.hand[0].includes(c)) {
        if(selected===c && !hinting) reset();
        else { selected=c; take=R.bestTake(c,S.table); }
      } else if(selected>=0 && S.table.includes(c)) take=take.includes(c)?take.filter(t=>t!==c):take.concat(c);
      hinting=false;
      draw();
    }
    function offer(keep) { if (!S.turn) Soli.played(); R.accept(S,keep); resume(); }
    function move(m) {
      if(busy) return;
      busy=true; reset(); run(()=>playMove(m));
    }
    async function playMove(m) {
      if (!S.turn) Soli.played();
      const p=S.turn, e=els[m.c], [x,y]=home[p], ch=e.offsetHeight;
      Computer.free(false);
      actions.replaceChildren(); caption.textContent='';
      e.dataset.by=p; e.classList.add('up'); e.classList.remove('shade');
      e.style.zIndex=550;
      const translate=(x,y)=>'translate('+x+'px,'+y+'px)';
      e.style.transform=translate(x,y+(p?.76:-.84)*ch);
      await hold(370);
      if(m.take.length) {
        for(const c of [m.c,...m.take]) {
          els[c].style.zIndex=550;
          els[c].style.transform=translate(x,y)+' scale(.74)';
        }
        await hold(270);
      }
      flash=R.play(S,p,m); save(); draw();
      if(S.done && S.rest.length) {
        const [tx,ty]=home[S.last];
        for(const c of S.rest) els[c].style.transform=translate(tx,ty)+' scale(.74)';
        await hold(560);
      }
      if(flash) { caption.textContent=T.sweep; await hold(840); }
      flash=false;
      resume();
    }
    function resume() {
      busy=!!S.turn && !S.done; save(); draw();
      if(busy) run(async()=>{
        await hold(720);
        const m=R.choose(S,S.turn,level);
        if(S.offer) offer(m.keep);
        else await playMove(m);
      });
    }
    function begin(next=false) {
      Soli.round?.();
      gen++; Computer.reset(); Computer.forget(); reset(); flash=false;
      if(next) { match=totals(); S=R.nextHand(S); }
      else { S=R.start(0,rules); match=S.pile.map(()=>0); }
      els.forEach(e=>delete e.dataset.by);
      resume();
    }
    dress();
    $('new').onclick=()=>S.move && (!S.done || more())?Soli.confirmNew(T,()=>begin()):begin();
    $('hint').onclick=()=>{
      if(busy || S.done) return;
      const m=R.choose(S,0,3);
      if(S.offer) {
        const b=actions.children[m.keep?0:1];
        b.focus(); b.classList.add('suggest'); return;
      }
      selected=m.c; take=m.take; hinting=true; draw();
    };
    sty.addEventListener('click',draw);
    board.addEventListener('keydown',ev=>{
      if(ev.key==='Escape') { reset(); draw(); }
    });
    addEventListener('resize',draw);
    Computer.undo(()=>({S,match}),was=>{ gen++; reset(); ({S,match}=was); resume(); });
    let old;
    try { old=JSON.parse(localStorage.getItem(KEY)); } catch {}
    if(old?.S?.g===G) { ({S,match}=old); Soli.round?.(S.move || !S.offer); resume(); } else begin();
    requestAnimationFrame(()=>board.classList.add('ready'));
  }
  if(G==='tabinet') return tabinetTable();

   
  let size = [innerWidth, innerHeight];
  addEventListener('resize', () => { if (innerWidth === size[0] && innerHeight === size[1]) return; size = [innerWidth, innerHeight]; layout(); if (S) { render(); follow(); } });
  const deck = new Image(); deck.onload = () => { art = true; layout(); if (S) { render(); follow(); } };
  const loadArt = () => { deck.src = view.source() || getComputedStyle(root).getPropertyValue('--deck').replace(/^\s*url\(["']?|["']?\)\s*$|\\/g, ''); };  
  dress(); layout(); loadArt();
   
  const measured = tags[1].offsetWidth; document.fonts?.ready.then(() => { if (S && tags[1].offsetWidth !== measured) { layout(); render(); follow(); } });
  function resumeSolo() {
    let saved = null;
    try {
      const active=DK && !cfg.variant && localStorage.getItem(KEY+'-form-prefs')==='1';
      saved=JSON.parse(localStorage.getItem(saveKey(active)) || 'null');
      const s=saved?.S;
      if (s?.g!==G || !s.o || typeof s.o!=='object' || Array.isArray(s.o) ||
          !Array.isArray(s.hand) || s.hand.length<2 || !s.hand.every(Array.isArray) ||
          s.n!=null && s.n!==s.hand.length) saved=null;
      if (DK && cfg.variant && !!saved?.S?.o?.transfer!==rules.transfer) saved=null;
    } catch {   }
    if ((SH || TB) && T.daymatch) {
      if (day && saved?.day!==day) saved=null;
      CardReview.deal(T,KEY,day,TB ? saved && begun(saved.S,saved.match) : saved);
    }
    if (replay) {
      match=replay.rest;
      wins=Object.freeze([0,1].map(i=>saved?.wins?.[i] || 0));  
       
      S=soloDeal(replay.first,{...ruleSet(),...replay.rules}); if (DK) durakDeal(); layout(); render(); run(next);
    } else if (saved) {
      const a = saved.S;
      Soli.round?.(SH ? a.turns || a.drawnCard >= 0 : DK ? a.round || a.table.length && (a.att === 0 || a.table[0][1] >= 0) :
        a.pile?.some(h => h.length) || (TR ? a.trick?.length && !a.lead : a.hand[0].length < (TB ? 6 : PILE ? 4 : 3) ||
          a.deck.length < N - a.hand.length * (TB ? 6 : PILE ? 4 : 3) - 4));
      rhythm?.restore(Duel.setRandom,saved.S);
      ({ S, wins = [0, 0], match = [0, 0] } = saved); told = true; swapSeen = S.swapped ?? -1;
      if (!Array.isArray(wins)) wins = [0, 0]; if (!Array.isArray(match)) match = [0, 0];  
      if (DK) durakDeal();
      if (partners && !S.o.players) S.o.players = S.n = S.hand.length;
      if (G === 'scopa' && S.capture?.length === 1) delete S.capture;
       
      if ((G==='macao' || G==='whot') && S.res>=0 && S.hand.every(h=>h.length)) {
        if (S.done && wins[S.res]) wins[S.res]--;
        S.done=false; S.res=-1; save();
      }
       
      if ((G === 'briscola' || TS) && S.deck.length && !S.trick.length && S.hand.every(h => h.length === (TS ? 9 : 2))) {
        R.draw(S); save();
      }
      render();
      if (S.done && TU) endTute(); else run(next);
    } else if (rhythm) {
      S=soloDeal(DK ? -1 : 0,ruleSet()); if (DK) durakDeal(); save(); layout(); render(); run(next);
    } else {
      S = day && TB ? R.start(0,{},Date.parse(day)/86400000+104729*N) : day ? R.start(0,Object.fromEntries(OPTS.map(o=>[o.id,o.def])),undefined,CardReview.pack(day,N)) : SD ? sedmaStart() : R.start(DK ? -1 : 0, ruleSet());
      if (DK) durakDeal();
      save(); pending = new Set(startCards()); render(); pending.clear(); run(openingDeal);
    }
  }
  function sameScreen(n) {
    askNew(() => {  
      Object.assign(rules,{local:true,players:n,pairs:n===4 && !!rules.pairs});
      localStorage.setItem(RKEY,JSON.stringify(rules));
      newGame();
    });
  }
  function roomDeal(deal,room,seat) {
    if (S?.done && S.no===room.no && room.end!=null) return;
    gen++;
    if (grab) { grab.e.classList.remove('drag'); grab=null; }
    pending.clear(); closePick(); tell('');
    $('endb').replaceChildren();
    if (!deal) { busy=true; return; }
    me=seat; covered=false; handoff.hidden=true;
    players.resize(room.options.players,room.options.pairs,true);
    shared=true;
     
    const used=new Set([deal.trump,...deal.hand[me],...deal.table.flat()]);
    const backs=range(N).filter(c=>!used.has(c));
    const deck=deal.stock ? [deal.trump,...backs.splice(0,deal.stock-1)] : [];
    S={...deal,no:room.no,o:{...room.options,right:rules.right},deck,out:backs.slice(0,deal.discard)};
    busy=S.turn!==me;
    layout();
    if (S.res!=null) return endDurak();
    render();
    const [card]=Friends.draft();
    if (!busy && S.hand[me].includes(card)) {
      const moves=R.moves(S).filter(m=>m.c===card);
      if (moves.length>1 || moves.length && blockedPass(card,moves)) durakPick(card,moves);
    }
    const target=R.defender(S);
    const waiting=smallName(S.phase==='defend' ? S.att : S.turn)+' → '+smallName(target)+
      (S.phase==='throw' ? ' · '+(T.takeOne || T.take.replace('{}','').trim()) : '');
    tell((S.shown!=null ? shortCard(S.shown)+' · ' : '')+(busy ? waiting : durakCue()));
  }
  Computer.undo(() => ({S,wins,match}),was => {
    gen++; busy=true;
    if (grab) { grab.e.classList.remove('drag'); grab=null; }
    rhythm?.reset(); EndShow.reset(); arrived([]); closePick(); pending.clear(); tell('');
    float=null; peeking=choosing=false;
    els.forEach(e=>e.classList.remove('sel'));
    $('end').hidden=true; board.closest('.desk').inert=false; board.classList.remove('lastPlay');
    ({S,wins,match}=was);
     
    if (DK) S.o.right=rules.right;
    if (PY && rules.auto===undefined) S.o.auto=level<=1;
    rhythm?.restore(Duel.setRandom,S); swapSeen=S.swapped ?? -1;
    layout(); save(); render(); run(next);
  });
   
  let hands, sent=false, named;
  function aside() {
    gen++; busy=true; lift=-1; float=null; sent=false; pending.clear();
    if (grab) { grab.e.classList.remove('drag'); grab=null; }
    rhythm.reset(); Computer.reset(); EndShow.reset(); closePick(); arrived([]);
    els.forEach(e=>e.classList.remove('sel'));
    board.classList.remove('lastPlay');
    $('end').hidden=true; $('endgo').hidden=false;
    if (S) tell('');
  }
   
  function across(on) {
    if (on===far.on) return;
    if (on) named=players.names[1];
    far.on=on;
    players.names[1]=T.cpu=on ? T.cardSeats.opponent : named;
    const node=$('p1')?.previousSibling;
    if (node?.nodeType===3) node.data=T.cpu+' ';
  }
   
  function theirs() {
    busy=true; render();
    tell(cfg.room.send[1]);
  }
   
  function hand(c,take) {
    busy=sent=true; lift=c; render();
    if (!Friends.play([c,...take])) far.free();
  }
  Object.assign(far,{
    tell,
    pause:aside,
    resume() { aside(); across(false); layout(); resumeSolo(); },
    rules() {
      const now=ruleSet();
      return Object.fromEntries(OPTS.map(o=>[o.id,(o.values || [false,true]).includes(now[o.id]) ? now[o.id] : o.def]));
    },
    wait() {
      aside(); across(true);
      hands || (hands = FarHand.duel(G));
      S=hands.empty(far.rules()); match=[0,0]; wins=[0,0];
      layout(); render();
    },
    set(v) {
      aside(); across(true);
      hands || (hands = FarHand.duel(G));
      S=hands.fill(v); S.done=v.done; match=v.match.slice(); wins=v.wins.slice();
      layout(); render(); run(next);
      const [card]=Friends.draft();
      if (!TR && !busy && S.hand[0].includes(card)) {
        const choices=R.takes(card,S.table,S.o,S);
        if (choices.length>1) pick(card,choices);
      }
    },
    async step(v) {
      const {p,c,take}=v.move, version=gen;
      sent=false; busy=true; tell('');
       
      board.classList.remove('ready');
      hands.ready(S,v); render();
      void board.offsetWidth;
      board.classList.add('ready');
      lift=-1;
      await run(async()=>{
        if (TR) { if (p) Soli.speak(T.cpu,label(c)); R.play(S,p,c); render(); }
        else await show(p,{c,take});
        await next();
      });
      const same=(a,b)=>a.join()===b.join();
      if (version===gen && !(hands.agree(S,v) && same(match,v.match) && same(wins,v.wins))) far.set(v);
    },
    free() {
      if (!sent) return;
      sent=false; lift=-1; run(next);
    }
  });
  if (DK) {
    Friends.mount({...R,share:sameScreen},rules,roomDeal);
    Friends.solo(resumeSolo);
  } else if (cfg.room) roomDoor(cfg.room,far,resumeSolo);
  else resumeSolo();
  requestAnimationFrame(() => requestAnimationFrame(() => board.classList.add('ready')));
})();
