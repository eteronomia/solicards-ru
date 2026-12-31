 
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
 
 
 
var Tafl = (() => {
  const N = 11, CELLS = 121, WALL = 121, THRONE = 60, CORNERS = [0,10,110,120];
   
  const next = new Int16Array(4*(CELLS+1)).fill(WALL), corner = new Uint8Array(CELLS+1), rim = [];
  for (let i=0; i<CELLS; i++) {
    const x = i%N, y = (i-x)/N;
    if (y) next[4*i] = i-N;
    if (x<N-1) next[4*i+1] = i+1;
    if (y<N-1) next[4*i+2] = i+N;
    if (x) next[4*i+3] = i-1;
    if (!x || !y || x===N-1 || y===N-1) rim.push(i);
  }
  for (const i of CORNERS) corner[i] = 1;
   
  function board() {
    const b = Array(CELLS).fill(0), at = (x,y,v) => { for (const [p,q] of [[x,y],[10-y,x],[10-x,10-y],[y,10-x]]) b[q*N+p] = v; };
    for (let x=3; x<8; x++) at(x,0,1);
    at(5,1,1); at(5,3,2); at(5,4,2); at(4,4,2);
    b[THRONE] = 3;
    return b;
  }
  const start = () => ({b:board(),turn:0,last:null,quiet:0,past:[],end:null});
  const sign = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ_-';
   
  function key(b,turn) {
    let t = String(turn);
    for (let i=0; i<CELLS; i+=3) t += sign[b[i]+4*(b[i+1]||0)+16*(b[i+2]||0)];
    return t;
  }
  const mine = (v,turn) => turn ? v===2 || v===3 : v===1;
  function each(b,turn,visit) {
    for (let i=0; i<CELLS; i++) {
      const v = b[i];
      if (!mine(v,turn)) continue;
      for (let d=0; d<4; d++)
        for (let j=next[4*i+d]; b[j]===0; j=next[4*j+d])
          if ((v===3 || j!==THRONE && !corner[j]) && visit(i,j)) return true;
    }
    return false;
  }
  function moves(s) {
    const list = [];
    if (!s.end) each(s.b,s.turn,(from,to) => { list.push({from,to}); });
    return list;
  }
   
  const helps = (b,j,turn) => corner[j]===1 || j===THRONE && b[j]===0 || mine(b[j],turn);
   
  function taken(b,to,turn) {
    const out = [];
    for (let d=0; d<4; d++) {
      const j = next[4*to+d];
      if (b[j]===(turn ? 1 : 2) && helps(b,next[4*j+d],turn)) out.push(j);
    }
    return out;
  }
   
  function caught(b,to) {
    for (let d=0; d<4; d++) {
      const k = next[4*to+d];
      if (b[k]!==3) continue;
      for (let e=0; e<4; e++) {
        const j = next[4*k+e];
        if (b[j]!==1 && !(j===THRONE && b[j]===0)) return false;
      }
      return true;
    }
    return false;
  }
  const mark = new Uint32Array(CELLS+1), stack = new Int16Array(CELLS*4);
  let stamp = 0;
   
  function ringed(b) {
    let n = 0;
    stamp++;
    for (const i of rim) if (b[i]!==1) { if (b[i]) return false; mark[i] = stamp; stack[n++] = i; }
    while (n) {
      const i = stack[--n];
      for (let d=0; d<4; d++) {
        const j = next[4*i+d];
        if (j===WALL || mark[j]===stamp || b[j]===1) continue;
        if (b[j]) return false;
        mark[j] = stamp; stack[n++] = j;
      }
    }
    return true;
  }
  const QUIET = 120;
  function after(s,m) {
    const b = s.b.slice(), turn = s.turn, v = b[m.from];
    b[m.from] = 0; b[m.to] = v;
    const take = taken(b,m.to,turn);
    for (const j of take) b[j] = 0;
    const t = {b,turn:1-turn,last:{from:m.from,to:m.to,take},quiet:take.length ? 0 : s.quiet+1,past:take.length ? [] : s.past.concat(key(s.b,turn)),end:null};
    if (v===3 && corner[m.to]) t.end = 'corner';
    else if (!turn && caught(b,m.to)) t.end = 'king';
    else if (!turn && ringed(b)) t.end = 'ring';
    else if (!each(b,1-turn,() => true)) t.end = 'stuck';
    else {
      const k = key(b,1-turn);
      if (t.past.filter(p => p===k).length>1) t.end = 'repeat';
      else if (t.quiet>=QUIET) t.end = 'quiet';
    }
    return t;
  }
   
  const result = s => !s.end ? null : s.end==='corner' ? 1 : s.end==='king' || s.end==='ring' ? 0 : s.end==='stuck' ? 1-s.turn : -1;
   
  const why = s => s.end==='stuck' && !s.turn ? 'held' : s.end;
   
  function threat(s) {
    const t = {...s,turn:1-s.turn,past:[],quiet:0};
    for (const m of moves(t)) { const e = after(t,m).end; if (e==='corner' || e==='king' || e==='ring') return e; }
    return null;
  }
   
  function deciding(s) {
    const k = s.b.indexOf(3), around = i => [0,1,2,3].map(d => next[4*i+d]).filter(j => j!==WALL);
    if (s.end==='corner') return [k];
    if (s.end==='king') return around(k).filter(j => s.b[j]===1);
    if (s.end==='stuck') return s.b.flatMap((v,i) => mine(v,s.turn) ? [i] : []);
    if (s.end!=='ring') return [];
     
    const seen = new Set(s.b.flatMap((v,i) => v>1 ? [i] : [])), list = [...seen], ring = new Set();
    for (const i of list) {
      const x = i%N, y = (i-x)/N;
      for (let q=y-1; q<=y+1; q++) for (let p=x-1; p<=x+1; p++) {
        const j = q*N+p;
        if (p<0 || q<0 || p>=N || q>=N) continue;
        if (s.b[j]===1) ring.add(j);
        else if ((p===x || q===y) && !seen.has(j)) { seen.add(j); list.push(j); }
      }
    }
    return [...ring];
  }

   
   
  const B = new Int8Array(CELLS+1), W = 100000, DEEP = 16, ALL = 2047;
  const foe = new Int32Array(13), own = new Int32Array(13), flow = new Int32Array(13), ones = new Uint8Array(2048);
  for (let i=1; i<2048; i++) ones[i] = ones[i>>1]+(i&1);
  const row = new Uint8Array(CELLS), bit = new Int32Array(CELLS);
  for (let i=0; i<CELLS; i++) { row[i] = 1+Math.floor(i/N); bit[i] = 1<<i%N; }
  let K = THRONE, men = 0, foes = 0, left = 0, till = 0;
  const stop = {}, list = [], worth = [], lost = [], history = [new Int32Array(CELLS*CELLS),new Int32Array(CELLS*CELLS)];
  for (let i=0; i<=DEEP; i++) { list.push(new Int32Array(700)); worth.push(new Int32Array(700)); lost.push(new Int16Array(4)); }
   
  function spread() {
    for (let more=true; more;) {
      more = false;
      for (let y=1; y<12; y++) {
        const way = ALL&~foe[y];
        let s = (flow[y]|flow[y-1]|flow[y+1])&way, t;
        do { t = s; s |= (s<<1|s>>1)&way; } while (s!==t);
        if (s!==flow[y]) { flow[y] = s; more = true; }
      }
      if (!more) break;
      more = false;
      for (let y=11; y>0; y--) {
        const way = ALL&~foe[y];
        let s = (flow[y]|flow[y-1]|flow[y+1])&way, t;
        do { t = s; s |= (s<<1|s>>1)&way; } while (s!==t);
        if (s!==flow[y]) { flow[y] = s; more = true; }
      }
    }
  }
   
  function gaps() {
    for (let y=1; y<12; y++) flow[y] = own[y];
    spread();
    let n = ones[flow[1]]+ones[flow[11]];
    for (let y=2; y<11; y++) n += (flow[y]&1)+(flow[y]>>10);
    return n;
  }
   
  let line = 0, free = 0;
  function open() {
    let n = 0;
    for (let d=0; d<4; d++) {
      let j = next[4*K+d];
      while (B[j]===0 && !corner[j]) j = next[4*j+d];
      if (corner[j]===1) { n++; line = d; }
    }
    return n;
  }
   
  function shut() {
    let n = 0;
    for (let d=0; d<4; d++) {
      const j = next[4*K+d];
      if (j===WALL) return 0;
      if (B[j]===1 || j===THRONE && B[j]===0) n++; else free = j;
    }
    return n;
  }
   
  function reach(j) {
    if (B[j] || j===THRONE || corner[j]) return false;
    for (let d=0; d<4; d++) {
      let i = next[4*j+d];
      while (B[i]===0) i = next[4*i+d];
      if (B[i]===1) return true;
    }
    return false;
  }
  function make(from,to,turn,ply) {
    const v = B[from], out = lost[ply], side = turn ? own : foe, other = turn ? foe : own, enemy = turn ? 1 : 2;
    let n = 0;
    B[from] = 0; B[to] = v; side[row[from]] ^= bit[from]; side[row[to]] ^= bit[to];
    if (v===3) K = to;
    for (let d=0; d<4; d++) {
      const j = next[4*to+d];
      if (B[j]===enemy && helps(B,next[4*j+d],turn)) { B[j] = 0; other[row[j]] ^= bit[j]; out[n++] = j; }
    }
    if (turn) foes -= n; else men -= n;
    return n;
  }
  function undo(from,to,turn,ply,n) {
    const v = B[to], side = turn ? own : foe, other = turn ? foe : own;
    B[to] = 0; B[from] = v; side[row[from]] ^= bit[from]; side[row[to]] ^= bit[to];
    if (v===3) K = from;
    if (turn) foes += n; else men += n;
    while (n) { const j = lost[ply][--n]; B[j] = turn ? 1 : 2; other[row[j]] ^= bit[j]; }
  }
   
  const near = new Int32Array(CELLS+1), rays = [];
  for (const c of CORNERS) for (let d=0; d<4; d++) if (next[4*c+d]!==WALL) for (const e of [d+1&3,d+3&3]) if (next[4*c+e]===WALL) rays.push([c,d,e+2&3]);
  let chart = 0;
  function survey() {
    chart += 4;
    for (const [c,d,e] of rays)
      for (let j=next[4*c+d]; (B[j]===0 || B[j]===3) && !corner[j]; j=next[4*j+d]) {
        near[j] = chart+1;
        for (let i=next[4*j+e]; B[i]===0 || B[i]===3; i=next[4*i+e]) if (near[i]<chart+1) near[i] = chart+2;
      }
  }
   
  const mask = test => Int32Array.from({length:13},(_,y) => { let r = 0; if (y && y<12) for (let x=0; x<N; x++) if (test(Math.abs(x-5),Math.abs(y-6))) r |= 1<<x; return r; });
  const gates = mask((x,y) => x+y===8), rings = [4,5,6].map(r => mask((x,y) => x+y===r)), outside = mask((x,y) => x+y>5);
   
  const POINT = {man:30,foe:14,edge:2,move:12,free:1,two:5,wide:0,gate:20,far:0,out:0,corners:[-240,-105,-45,-15,0],one:[0,30,80,100,110],sides:[0,-6,-20,-50],rings:[0,0,0],ring:14,again:80};
   
  function value(turn) {
    let s = men*POINT.man-foes*POINT.foe+gaps()*POINT.edge+(turn ? POINT.move : -POINT.move);
    for (let y=1; y<12; y++) {
      const f = foe[y];
      if (f) s -= ones[f&gates[y]]*POINT.gate+ones[f&rings[0][y]]*POINT.rings[0]+ones[f&rings[1][y]]*POINT.rings[1]+ones[f&rings[2][y]]*POINT.rings[2];
      s += ones[own[y]&outside[y]]*POINT.out;
    }
    flow.fill(0); flow[row[K]] = bit[K]; spread();
    s += POINT.corners[(flow[1]&1)+(flow[1]>>10)+(flow[11]&1)+(flow[11]>>10)]+POINT.sides[shut()];
    survey();
    let one = 0, two = 0, steps = 0, wide = 0;
    for (let d=0; d<4; d++) for (let j=next[4*K+d]; B[j]===0; j=next[4*j+d]) {
      steps++;
      if (near[j]===chart+1) one++; else if (near[j]===chart+2) two++;
      for (const e of [d+1&3,d+3&3]) for (let i=next[4*j+e]; B[i]===0; i=next[4*i+e]) wide++;
    }
    return s+POINT.one[Math.min(4,one)]+Math.min(8,two)*POINT.two+steps*POINT.free+wide*POINT.wide+(Math.abs(K%N-5)+Math.abs(row[K]-6))*POINT.far;
  }
   
  const post = Uint8Array.from({length:CELLS+1},(_,i) => i<CELLS && gates[row[i]]&bit[i] ? 1 : 0);
  function gather(turn,ply) {
    const M = list[ply], V = worth[ply], H = history[turn], enemy = turn ? 1 : 2;
    let n = 0;
    survey();
     
    const run = chart+3;
    if (!turn) for (let d=0; d<4; d++) {
      let j = next[4*K+d], good = false;
      for (; B[j]===0; j=next[4*j+d]) if (near[j]===chart+1) good = true;
      if (good) for (j=next[4*K+d]; B[j]===0; j=next[4*j+d]) near[j] = run;
    }
    for (let i=0; i<CELLS; i++) {
      const v = B[i];
      if (turn ? v<2 : v!==1) continue;
      for (let d=0; d<4; d++)
        for (let j=next[4*i+d]; B[j]===0; j=next[4*j+d]) {
          if (v!==3 && (j===THRONE || corner[j])) continue;
          let w = H[i*CELLS+j];
          const spot = near[j]-chart;
          if (turn) { if (v===3) w += spot===1 ? 1<<19 : spot===2 ? 1<<14 : 1<<10; }
          else { if (spot===3) w += 1<<18; else if (spot===1) w += 1<<13; w += (post[j]-post[i])*4096; }
          for (let e=0; e<4; e++) {
            const a = next[4*j+e];
            if (B[a]===enemy) { const z = next[4*a+e]; if (z!==i && helps(B,z,turn)) w += 1<<20; }
            else if (!turn && B[a]===3) w += 1<<13;
          }
          M[n] = i*CELLS+j; V[n++] = w;
        }
    }
    return n;
  }
   
  function block(ply) {
    const M = list[ply], V = worth[ply];
    let n = 0;
    for (let j=next[4*K+line]; !corner[j]; j=next[4*j+line]) for (let d=0; d<4; d++) {
      if (d===line || d===(line^2)) continue;
      let i = next[4*j+d];
      while (B[i]===0) i = next[4*i+d];
      if (B[i]===1) { M[n] = i*CELLS+j; V[n++] = 0; }
    }
    return n;
  }
   
   
  const OUT = CELLS+1, gate = new Uint8Array(OUT), pipe = new Uint8Array(4*OUT), seen = new Uint32Array(2*OUT), back = new Int16Array(2*OUT), queue = new Int16Array(2*OUT);
  const side = new Uint8Array(OUT), towards = {[-N]:0,1:1,[N]:2,[-1]:3};
  for (const i of rim) side[i] = 1;
  let wave = 0;
  function missing() {
    gate.fill(0); pipe.fill(0);
     
    let out = 0;
    for (const i of rim) if (B[i]>1) out += 3;
    for (let n=0; ; n++) {
      let head = 0, tail = 0, end = -1;
      wave++;
      for (let y=1; y<12; y++) for (let r=own[y]&(y===1 || y===11 ? 0 : 1022); r; r&=r-1) { const q = OUT+N*y-N+31-Math.clz32(r&-r); seen[q] = wave; back[q] = -1; queue[tail++] = q; }
      while (head<tail) {
        const q = queue[head++];
        if (q<OUT) {  
          if ((!gate[q] || corner[q] || q===THRONE) && seen[OUT+q]!==wave) { seen[OUT+q] = wave; back[OUT+q] = q; queue[tail++] = OUT+q; }
          for (let d=0; d<4; d++) { const i = next[4*q+d]; if (i!==WALL && pipe[4*i+(d^2)] && seen[OUT+i]!==wave) { seen[OUT+i] = wave; back[OUT+i] = q; queue[tail++] = OUT+i; } }
          continue;
        }
        const i = q-OUT;
        if (side[i]) { end = q; break; }
        for (let d=0; d<4; d++) { const j = next[4*i+d]; if (B[j]===0 && seen[j]!==wave) { seen[j] = wave; back[j] = q; queue[tail++] = j; } }
        if (gate[i] && seen[i]!==wave) { seen[i] = wave; back[i] = q; queue[tail++] = i; }
      }
      if (end<0) return n+out;
      for (let q=end, p=back[q]; p>=0; q=p, p=back[q]) {
        if (q>=OUT) { if (q-OUT===p) gate[p]++; else pipe[4*(q-OUT)+towards[p-q+OUT]]--; }
        else if (p-OUT===q) gate[q]--; else pipe[4*(p-OUT)+towards[q-p+OUT]]++;
      }
    }
  }
  const START = 8, WIDE = [0,9,22,30];
  function search(depth,lo,hi,ply,turn) {
    if (--left<0 || !(left&127) && performance.now()>till) throw stop;
    const doors = open();
    let forced = false, n, best = -W, most = 700;
    if (turn) {
      if (doors) return W-ply;
      forced = shut()===3 && reach(free);
    } else {
      if (shut()===3 && reach(free)) return W-ply;
      if (doors>1) return ply+1-W;
      forced = doors===1;
    }
    if (ply>=DEEP || depth<=0 && !forced) return turn ? value(1) : -value(0);
    if (forced) n = turn ? gather(1,ply) : block(ply);
    else {
       
      if (depth===1) { best = turn ? value(1) : -value(0); if (best>=hi) return best; if (best>lo) lo = best; }
      most = WIDE[Math.min(3,depth)];
      n = gather(turn,ply);
    }
    if (!n) return ply+1-W;
    const M = list[ply], V = worth[ply];
    for (let k=0; k<n; k++) {
      let top = k;
      for (let j=k+1; j<n; j++) if (V[j]>V[top]) top = j;
      const code = M[top], w = V[top];
      if (k>=most && w<1<<20) break;
      M[top] = M[k]; V[top] = V[k]; M[k] = code; V[k] = w;
      const from = code/CELLS|0, to = code%CELLS, gone = make(from,to,turn,ply);
      let v;
      if (!turn && !gaps()) v = W-ply;
      else {
        const less = k>5 && depth>1 && !gone && !forced ? 1 : 0, rest = forced ? depth : depth-1;
        v = -search(rest-less,-hi,-lo,ply+1,1-turn);
        if (less && v>lo) v = -search(rest,-hi,-lo,ply+1,1-turn);
      }
      undo(from,to,turn,ply,gone);
      if (v>best) best = v;
      if (v>lo) lo = v;
      if (lo>=hi) { history[turn][code] += depth*depth+1; break; }
    }
    return best;
  }
   
  function place(b) {
    own.fill(0); foe.fill(0); men = foes = 0;
    for (let i=0; i<CELLS; i++) {
      const v = B[i] = b[i];
      if (v===1) { foes++; foe[row[i]] |= bit[i]; } else if (v) { own[row[i]] |= bit[i]; if (v===2) men++; else K = i; }
    }
    B[WALL] = 8;
  }
  function look(s,rand,nodes,ms,most) {
    place(s.b);
    history[0].fill(0); history[1].fill(0);
    left = nodes; till = performance.now()+ms;
    const turn = s.turn, roots = moves(s);
    for (let i=roots.length-1; i>0; i--) { const j = Math.floor(rand()*(i+1)); [roots[i],roots[j]] = [roots[j],roots[i]]; }
    for (const m of roots) {
       
      const b = s.b.slice(); b[m.to] = b[m.from]; b[m.from] = 0;
      const k = key(b,1-turn); m.been = s.past.filter(p => p===k).length; m.v = 0;
      const gone = make(m.from,m.to,turn,0);
      const lack = most>2 || !turn ? missing() : START, won = turn ? corner[K]===1 : !lack || !gaps() || caught(B,m.to);
      m.bonus = rand()*3+(most>2 ? (turn ? 1 : -1)*POINT.ring*(lack-START) : 0);
      undo(m.from,m.to,turn,0,gone);
      if (won) { look.depth = 1; look.used = 0; look.v = W; return {from:m.from,to:m.to}; }
    }
    let pick = roots[0], deep = 0;
    try {
      for (let depth=1; depth<=most; depth++) {
        let best = -Infinity, choice;
        for (const m of roots) {
          const gone = make(m.from,m.to,turn,0);
          let v;
          if (m.been>1) v = -POINT.again;
          else {
            v = -search(depth-1,-W,best>W/2 ? -best : m.bonus-best,1,1-turn);
            if (Math.abs(v)<W/2) v += m.bonus-(m.been ? POINT.again/2 : 0);
          }
          undo(m.from,m.to,turn,0,gone);
          m.v = v;
          if (v>best) { best = v; choice = m; }
        }
        pick = choice; deep = depth;
        if (Math.abs(best)>W/2) break;
        roots.sort((a,b) => b.v-a.v);
      }
    } catch (e) { if (e!==stop) throw e; }
    look.depth = deep; look.used = nodes-left; look.v = pick.v;
    return {from:pick.from,to:pick.to};
  }
   
  function glance(s,rand,luck) {
    place(s.b);
    const turn = s.turn, awake = rand()<.6;
    let best = -Infinity, pick;
    for (const m of moves(s)) {
      const gone = make(m.from,m.to,turn,0);
      let v = turn ? value(0) : -value(1);
      if (turn ? corner[K]===1 : !gaps() || caught(B,m.to)) v = W;
      else if (awake && (turn ? shut()===3 && reach(free) : open())) v -= W/2;
      v += (rand()+rand()-1)*luck;
      undo(m.from,m.to,turn,0,gone);
      if (v>best) { best = v; pick = m; }
    }
    return pick;
  }
   
  function choose(s,level,rand=Math.random) {
    const gear = Levels.gear('tafl',level,rand);
    return gear===1 ? glance(s,rand,120) : gear===2 ? look(s,rand,3000,60,2) : look(s,rand,8000,160,12);
  }
   
  function opening(seed) {
    const rand = () => (seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
    for (;;) {
      let s = start();
      while (s.past.length<5 && !s.last?.take.length) s = after(s,glance(s,rand,90));
      if (s.last.take.length || s.end) continue;
      look(s,() => .5,4000,1e9,3);
      if (Math.abs(look.v)<W/2) return s;
    }
  }
   
  const see = (s,f) => { place(s.b); return f(value,s.turn ? shut()===3 && reach(free) : open()>0); };
  return {start,moves,after,result,why,threat,deciding,key,choose,opening,look,see,missing:b => { place(b); return missing(); },ringed,taken,caught,THRONE,CORNERS,N,POINT};
})();
if (typeof module !== 'undefined') module.exports = Tafl;
 
 
function boardPress(area, hit, preview, commit) {
  let press;
  function escape(e) { if (e.key === 'Escape') cancel(); }
  function cancel() {
    if (!press) return;
    press = null;
    window.removeEventListener('keydown', escape);
    window.removeEventListener('blur', cancel);
    preview(null);
  }
  area.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return cancel();
    const source = hit(e);
    if (!source || source.disabled) return;
    area.setPointerCapture(e.pointerId);
    press = {id:e.pointerId, source};
    window.addEventListener('keydown', escape);
    window.addEventListener('blur', cancel);
    preview(source);
  });
  area.addEventListener('pointerup', e => {
    if (press?.id !== e.pointerId) return;
    const {source} = press, end = hit(e);
    cancel();
    if (area.contains(source) && !source.disabled) commit(source, end, e);
  });
  area.addEventListener('lostpointercapture', cancel);
  area.addEventListener('pointercancel', cancel);
  area.addEventListener('click', e => {
     
    if (e.detail && e.isTrusted) return;
    const source = e.target.closest('button:enabled');
    if (source) commit(source, source, e);
  });
}
 
(() => {
  const $ = id => document.getElementById(id), cfg = JSON.parse($('cfg').textContent), T = cfg.t;
  const key = 'solicards-tafl-'+Soli.edition, board = $('board'), CELLS = 121;
  const read = (k,d) => { try { return JSON.parse(Soli.store.getItem(key+k)) ?? d; } catch { return d; } };
  const write = (k,v) => { try { Soli.store.setItem(key+k,JSON.stringify(v)); } catch {} };
  const day = $('day'), today = day && new URLSearchParams(location.search).has('daily') ? Soli.dealDate() : '';
  const slot = today ? '-daily' : '', stored = read(slot,{});
  const saved = today && stored.today!==today || stored.S?.b?.length!==CELLS ? {} : stored;
  const rules = {side:1,...read('-rules',{})}, wins = saved.wins || stored.wins || [0,0];
  let {S,me=1,started=false} = saved, level = read('-opt',null), timer, list = [], winner, picked = -1, tip = null, slide = null;
  Soli.round?.(started);
   
  const strength = () => level ?? (me ? 2 : 1);
  const save = () => !Friends.active && write(slot,{S,me,wins,today,started});
  const challenge = day && Soli.challenge(T,null,() => ({
    started,resume:read('',{}).started ? () => location.assign(location.pathname) : null
  }));
  if (day) {
    day.setAttribute('aria-pressed',String(!!today));
    day.onclick = () => location.assign(location.pathname+(today===Soli.dealDate() ? '' : '?daily'));
  }
  board.innerHTML = '<div class="players"></div><div class="squares"></div><div class="message" role="status"></div>';
  const grid = board.children[1], score = $('scoreline'), man = v => v ? '<i class="tfMan tf'+v+'"></i>' : '';
  grid.dir = 'ltr';
  grid.innerHTML = Array.from({length:CELLS},(_,i) => '<button data-i="'+i+'"></button>').join('')+'<svg class="tfLine" viewBox="0 0 11 11" aria-hidden="true"></svg>';
  const cells = [...grid.querySelectorAll('button')], line = grid.lastChild;
  Soli.gridKeys(grid,cells,11);
  const place = i => String.fromCharCode(97+i%11)+(11-Math.floor(i/11));
  const side = v => v===1 ? 0 : v ? 1 : -1;
  const ways = i => list.filter(m => m.from===i).map(m => m.to);
  const mine = () => winner==null && S.turn===me;

  function say(ask,note) {
    if (winner!=null) return '';
    if (!ask) return Friends.active ? '' : T.thinking;
    if (note) return note;
    if (picked>=0 && tip?.from!==picked) return T.land;
    const threat = S.last && Tafl.threat(S);
    return threat ? T.threat[threat] : !started && !Friends.active ? T.goal[me] : Friends.active ? '' : T.turn;
  }
  function render(note) {
    const b = S.b, last = picked<0 && !tip ? S.last : null, ask = mine(), aims = picked>=0 ? ways(picked) : [];
    const ends = winner!=null ? Tafl.deciding(S) : [], fallen = last?.take || [];
    const count = p => b.filter(v => side(v)===p).length;
    const seat = p => '<span>'+man(p ? 3 : 1)+(Friends.active ? Friends.name(p) : p===me ? T.you : T.cpu)+' <b>'+count(p)+'</b></span>';
    board.firstChild.innerHTML = seat(me)+seat(1-me);
    score.innerHTML = Soli.record(T,wins,true);
    board.lastChild.textContent = say(ask,note);
    $('hint').disabled = !ask;
    cells.forEach((el,i) => {
      const v = b[i], aim = aims.includes(i);
      el.className = [i===picked ? 'chosen' : '',aim ? 'target' : '',ask && side(v)===me ? 'own' : '',tip?.to===i ? 'tip' : '',
        last && (i===last.from || i===last.to) ? 'recent' : '',ends.includes(i) ? 'decided' : ''].filter(Boolean).join(' ');
      el.innerHTML = v ? man(v) : fallen.includes(i) ? '<i class="tfMan tfGone tf'+(S.turn ? 2 : 1)+'"></i>' : '';
      el.setAttribute('aria-label',place(i)+(v ? ' '+T.pieces[v-1] : ''));
      if (i===picked) el.setAttribute('aria-pressed','true'); else el.removeAttribute('aria-pressed');
    });
    const at = i => (i%11+.5)+' '+(Math.floor(i/11)+.5);
    line.innerHTML = last ? ['a','b'].map(c => '<path class="'+c+'" d="M'+at(last.from)+'L'+at(last.to)+'"/>').join('') : '';
    board.dataset.turn = ask ? 'me' : winner==null ? 'cpu' : 'end';
    $('opt').value = strength();
    Computer.free(!Friends.active && (ask || winner!=null),!Friends.active && ask);
    if (slide && last && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const w = grid.clientWidth/11, dx = (last.from%11-last.to%11)*w, dy = (Math.floor(last.from/11)-Math.floor(last.to/11))*w, el = cells[last.to];
      el.classList.add('moving');
      el.firstChild?.animate([{transform:'translate('+dx+'px,'+dy+'px)'},{transform:'none'}],{duration:slide,easing:'ease-out'}).finished
        .catch(() => {}).then(() => el.classList.remove('moving'));
    }
    slide = null;
  }
  const reason = () => T.ending[Tafl.why(S)] || '';
  function finish() {
    const end = $('end'), title = winner<0 ? T.draw : winner===me ? T.won : T.lost, detail = reason();
    end.querySelector('.fan').hidden = true;
    $('endh').textContent = title;
    $('endb').innerHTML = (winner<0 ? '' : '<div class="tfEnd">'+man(winner ? 3 : 1)+'</div>')+'<p>'+detail+'</p><p>'+T.wins+' '+wins[0]+' · '+T.losses+' '+wins[1]+'</p>';
    $('endgo').textContent = T.again;
    other.textContent = T.other[me];
    $('endgo').after(other);
    other.hidden = !!today;
    EndShow.review(T,title+' · '+detail,{won:winner===me});
  }
  function update(count=false) {
    clearTimeout(timer);
    list = Tafl.moves(S); winner = Tafl.result(S);
    if (today && winner!=null) { Soli.finish('tafl',today); challenge(today,true); }
    if (count && winner!=null && winner>=0) wins[+(winner!==me)]++;
    save(); render();
    if (winner!=null) timer = setTimeout(finish,900);
    else if (S.turn!==me) timer = Computer.schedule(() => {
      const m = Tafl.choose(S,strength());
      Soli.speak(T.cpu,place(m.from)+' → '+place(m.to));
      play(m,Computer.delay(260));
    },650);
  }
  function play(m,pace) {
    if (Friends.play([m.from,m.to])) return;
    if (S.turn===me) { started = true; Soli.played(); }
    slide = pace; picked = -1; tip = null;
    S = Tafl.after(S,m); update(true);
  }
   
  function press(i,to=i) {
    if (!mine()) return;
    tip = null;
    const go = (from,at) => list.find(m => m.from===from && m.to===at), drag = to!==i && go(i,to);
    if (drag) return play(drag);
    if (to!==i) return render();
    const step = picked>=0 && go(picked,i);
    if (step) return play(step,150);
    const own = side(S.b[i])===me, free = own && ways(i).length>0;
    picked = free && picked!==i ? i : -1;
    render(own && !free ? T.shut : '');
  }
  function preview(source) {
    const i = source ? +source.dataset.i : -1, aims = i>=0 && mine() && picked!==i && !(picked>=0 && ways(picked).includes(i)) ? ways(i) : [];
    cells.forEach((el,k) => { el.classList.toggle('aim',k===i && aims.length>0); el.classList.toggle('option',aims.includes(k)); });
  }
  boardPress(grid,e => document.elementFromPoint(e.clientX,e.clientY)?.closest('.squares button'),preview,(source,end,e) => {
    const i = +source.dataset.i;
    press(i,end && grid.contains(end) ? +end.dataset.i : -1);
    if (e.type==='click' && !e.detail) source.focus({preventScroll:true});
  });
  grid.addEventListener('keydown',e => { if (e.key==='Escape' && picked>=0) { picked = -1; render(); } });
  $('hint').onclick = () => {
    if (!mine()) return;
    tip = Tafl.choose(S,3); picked = tip.from;
    render(); Soli.hintFocus(cells[tip.to]);
  };
  function fresh() {
    EndShow.reset(); Computer.reset(); Computer.forget();
    $('end').hidden = true; board.closest('.desk').inert = false;
    S = today ? Tafl.opening(Soli.dayIndex(today,0x100000000)) : Tafl.start();
    me = rules.side ? 1 : 0; started = false; picked = -1; tip = null;
    if (today) challenge(today);
    update();
  }
  const other = document.createElement('button');
  other.id = 'tfOther'; other.type = 'button';
  other.onclick = () => { rules.side = 1-me; write('-rules',rules); fresh(); };
  $('new').onclick = () => started && winner==null ? Soli.confirmNew(T,fresh) : fresh();
  $('endgo').onclick = fresh;
  $('opt').onchange = e => { level = +e.target.value; write('-opt',level); };
  const panel = $('rulesBox');
  $('rules').onclick = () => {
    panel.innerHTML = '<h2>'+T.rules+'</h2>'+cfg.options.map(o => '<label class="opt"><span>'+o.label+'<small>'+o.note+'</small></span><select data-o="'+o.id+'">'+
      o.values.map((v,i) => '<option value="'+v+'"'+(rules[o.id]===v ? ' selected' : '')+'>'+o.names[i]+'</option>').join('')+'</select></label>').join('')+
      '<p class="note">'+T.rulesNote+'</p><p class="note">'+T.edition+'</p><button class="done">'+T.done+'</button>';
    panel.showModal();
  };
  panel.onchange = ({target:b}) => { if (b.dataset.o) { rules[b.dataset.o] = +b.value; write('-rules',rules); } };
  panel.onclick = e => {
    if (e.target!==panel && !e.target.closest('.done')) return;
    panel.close();
     
    if (!started && !Friends.active && winner==null && me!==rules.side) fresh();
  };
  const root = document.documentElement, sty = $('sty'), look = {table:'green',back:'red',cards:'classic'};
  try { Object.assign(look,JSON.parse(Soli.store.getItem('solicards-look'))); } catch {}
  const paint = () => { for (const k in look) root.dataset[k] = look[k]; };
  paint();
  sty.innerHTML = '<div data-row="table">'+['green','blue','wine','night'].map(v =>
    '<button class="sw sw-table" data-v="'+v+'" aria-label="'+(T.styles?.table || '')+' '+(T.styles?.[v] || v)+'"></button>').join('')+'</div>';
  sty.onclick = e => {
    if (e.target===sty) return sty.close();
    const v = e.target.closest('button')?.dataset.v;
    if (!v) return;
    look.table = v; paint();
    try { Soli.store.setItem('solicards-look',JSON.stringify(look)); } catch {}
  };
  $('style').onclick = () => sty.showModal();
  const sheet = $('taflPrint');
  if (sheet) sheet.onclick = () => {
    root.classList.add('taflPaper');
    addEventListener('afterprint',() => root.classList.remove('taflPaper'),{once:true});
    print();
  };
  Computer.undo(() => ({S,me,wins,started}),was => {
    EndShow.reset(); $('end').hidden = true; board.closest('.desk').inert = false;
    ({S,me,started} = was); [wins[0],wins[1]] = was.wins; picked = -1; tip = null; update();
  });
  Friends.mount(Tafl,rules,s => {
    if (day) { day.hidden = true; challenge(''); }
    clearTimeout(timer);
    const before = S;
    if (before && s.last && String(s.b)!==String(before.b)) slide = 200;
    S = s; me = Friends.me(); picked = -1; tip = null;
    list = Tafl.moves(S); winner = Tafl.result(S);
    if (slide && before.b[s.last.from] && before.turn!==me) Soli.speak(T.sides[before.turn],place(s.last.from)+' → '+place(s.last.to));
    render();
  },() => '',T.sides);  
  Friends.solo(() => {
    if (S) { if (today) challenge(today); update(); } else fresh();
  });
})();
