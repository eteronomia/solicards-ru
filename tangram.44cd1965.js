 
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
 
 
const Tangram = (() => {
  const big = [[0,0],[2,0],[0,2]], small = [[0,0],[1,0],[0,1]];
  const shapes = [big,big,[[0,0],[1,1],[-1,1]],small,[[0,0],[1,0],[1,1],[0,1]],
    [[0,0],[1,0],[2,1],[1,1]],small];
  const colors = ['#e95639','#f6ac36','#309cd3','#b681d4','#ffda67','#44bd99','#f58651'];
  const average = (a,k) => a.reduce((s,p) => s+p[k],0)/a.length;
  const centers = shapes.map(a => [average(a,0),average(a,1)]);
  const unit = [1,Math.SQRT1_2,0,-Math.SQRT1_2,-1,-Math.SQRT1_2,0,Math.SQRT1_2];
  function rotate(x,y,r,flip) {
    if (flip) x = -x;
    const c = unit[r&7], s = unit[(r+6)&7];
    return [x*c-y*s,x*s+y*c];
  }
  function plan(data) {
    return data.map(([x,y,a],i) => {
      const r = (a%4)*2, flip = a>=4;
      const [u,v] = rotate(...centers[i],r,flip);
      return {x:x+u,y:y+v,r,flip};
    });
  }
  function polygon({x,y,r,flip},i) {
    const [cx,cy] = centers[i];
    const points = shapes[i].map(([a,b]) => {
      const [u,v] = rotate(a-cx,b-cy,r,flip);
      return [x+u,y+v];
    });
    return flip ? points.reverse() : points;
  }
  function bounds(points) {
    const xs=points.map(p=>p[0]), ys=points.map(p=>p[1]);
    return [Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)];
  }
   
   
  function outline(target) {
    const edges = new Map();
    for (const points of target.map(polygon)) points.forEach(([x,y],j) => {
      const [u,v] = points[(j+1)%points.length], n=Math.round(Math.max(Math.abs(x-u),Math.abs(y-v)));
      const step = k => [Math.round(x+k*(u-x)/n),Math.round(y+k*(v-y)/n)];
      for (let k=0;k<n;k++) {
        const a=step(k), b=step(k+1);
        if (!edges.delete(b+' '+a)) edges.set(a+' '+b,[a,b]);
      }
    });
    let d='';
    while (edges.size) {
      const [start] = edges.values().next().value;
      let p=start;
      d+='M'+p;
      do {
        const [,q] = [...edges.values()].find(([a])=>String(a)===String(p));
        edges.delete(p+' '+q);
        d+='L'+q; p=q;
      } while (String(p)!==String(start));
      d+='Z';
    }
    return d;
  }
   
  function intersection(subject,clip) {
    let a=subject;
    for (let k=0;k<clip.length && a.length;k++) {
      const [x,y]=clip[k], [u,v]=clip[(k+1)%clip.length];
      const side=([s,t])=>(u-x)*(t-y)-(v-y)*(s-x);
      const next=[];
      let p=a.at(-1), h=side(p);
      for (const q of a) {
        const g=side(q);
        if ((h<0)!==(g<0)) next.push(p.map((z,j)=>z+(q[j]-z)*h/(h-g)));
        if (g>=0) next.push(q);
        p=q; h=g;
      }
      a=next;
    }
    return a.reduce((sum,[x,y],i) => {
      const [u,v]=a[(i+1)%a.length];
      return sum+x*v-y*u;
    },0)/2;
  }
  const areas = [2,2,1,.5,1,1,.5], epsilon=1e-8;
  const inside = (a,i,goal) => Math.abs(goal.reduce((s,b)=>s+intersection(a,b),0)-areas[i]) < epsilon;
  const clear = (a,i,others) => others.every((b,j)=>i===j || intersection(a,b)<epsilon);
  function covered(poses,target) {
    const goal=target.map(polygon), parts=poses.map(polygon);
    return parts.map((p,i)=>inside(p,i,goal) && clear(p,i,parts));
  }
  function solved(poses,target) {
    return poses.length===7 && covered(poses,target).every(Boolean);
  }
  function matches(p,i,q,j) {
    const period=i===4?2:i===5?4:8;
    return shapes[i]===shapes[j] && !(p.flip!==q.flip || (p.r-q.r)%period);
  }
  const close=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y);
  const placed=(p,i,target)=>target.findIndex((q,j)=>matches(p,i,q,j) && close(p,q)<1e-7);
  function hint(poses,target,rack) {
    const used=poses.map((p,i)=>placed(p,i,target));
    const parts=poses.map(polygon), goal=target.map(polygon);
    const open=goal.filter((_,j)=>!used.includes(j));
    for (const [j,a] of goal.entries()) {
      if (used.includes(j)) continue;
      const i=poses.findIndex((_,i)=>used[i]<0 && shapes[i]===shapes[j] && clear(a,i,parts));
      if (i>=0) return {i,j};
    }
     
     
    const homes=rack?.map(polygon), blocked=new Set(open);
    for (const a of blocked) for (const [i,b] of parts.entries()) {
      if (used[i]>=0 || intersection(a,b)<epsilon) continue;
      if (!rack || clear(homes[i],i,parts)) return {i,j:-1};
      blocked.add(homes[i]);
    }
    return null;
  }
  function snap(p,i,poses,target,tolerance=.32) {
    const goal=target.map(polygon), others=poses.map(polygon);
    const fits=q=>clear(polygon(q,i),i,others);
    for (const [j,q] of target.entries()) {
      if (matches(p,i,q,j) && close(p,q)<=tolerance && fits(q)) return {...p,x:q.x,y:q.y};
    }
     
     
    let best=p, distance=tolerance;
    for (const [x,y] of polygon(p,i)) for (const [u,v] of goal.flat()) {
      const d=Math.hypot(x-u,y-v);
      if (d>=distance) continue;
      const q={...p,x:p.x+u-x,y:p.y+v-y};
      if (fits(q) && inside(polygon(q,i),i,goal)) { best=q; distance=d; }
    }
    return best;
  }
  function turn(p) { return {...p,r:p.r+1}; }
  function flip(p) { return {...p,flip:!p.flip}; }
   
  const daily=(date,count)=>(Math.floor(Date.parse(date+'T00:00:00Z')/86400000)*47%count+count)%count;
  return {colors,plan,polygon,bounds,outline,intersection,covered,solved,hint,snap,turn,flip,daily};
})();
if (typeof module!=='undefined') module.exports=Tangram;
const Tangrams=[
[0,[[2,2,2],[3,3,2],[1,3,2],[3,2,0],[3,1,0],[5,2,4],[4,1,2]]],
[1,[[2,2,2],[2,2,3],[2,3,2],[1,3,3],[0,2,0],[4,2,4],[4,3,2]]],
[3,[[1,2,0],[4,3,2],[5,1,1],[2,4,2],[3,3,0],[1,1,1],[6,1,2]]],
[4,[[2,2,0],[4,4,2],[4,0,0],[1,2,0],[3,1,0],[2,2,1],[0,2,0]]],
[5,[[0,2,0],[2,2,3],[4,2,3],[3,3,2],[3,2,0],[3,2,4],[2,2,2]]],
[6,[[2,4,2],[2,5,3],[2,2,1],[2,1,1],[1,0,0],[1,1,1],[3,2,1]]],
[7,[[2,4,3],[3,1,1],[1,1,0],[2,4,2],[2,0,0],[3,1,0],[3,2,3]]],
[8,[[3,4,2],[0,3,3],[2,3,2],[1,3,0],[0,3,0],[1,2,5],[1,0,1]]],
[9,[[2,3,2],[1,0,0],[3,2,0],[2,2,0],[2,1,0],[4,0,4],[1,0,1]]],
[10,[[3,2,1],[1,4,3],[2,0,0],[2,2,3],[1,1,0],[2,1,0],[1,2,2]]],
[11,[[2,0,1],[2,0,0],[2,2,1],[2,4,2],[1,4,0],[2,2,1],[4,1,2]]],
[12,[[2,3,2],[3,4,2],[4,3,1],[1,3,0],[4,3,0],[2,0,1],[2,2,0]]],
[7,[[4,3,2],[2,1,0],[3,0,0],[4,2,3],[1,1,0],[4,1,0],[1,2,2]]],
[14,[[2,2,0],[2,2,3],[0,2,3],[2,2,1],[1,1,0],[2,4,5],[2,1,2]]],
[0,[[3,0,1],[3,4,2],[1,4,2],[4,3,0],[3,3,0],[3,2,4],[2,2,3]]],
[2,[[3,2,1],[3,3,3],[1,2,0],[2,4,3],[2,1,0],[4,0,4],[2,2,2]]],
[4,[[4,2,1],[1,4,3],[4,0,0],[2,2,1],[3,1,0],[3,4,5],[0,2,0]]],
[6,[[2,3,3],[3,5,3],[0,4,3],[3,1,1],[2,0,0],[2,1,1],[4,2,1]]],
[7,[[2,5,3],[3,2,1],[1,2,0],[2,5,2],[2,1,0],[3,2,0],[3,1,2]]],
[8,[[3,4,2],[0,3,3],[0,1,3],[1,3,0],[0,3,0],[2,3,5],[0,0,0]]],
[11,[[1,5,3],[1,0,0],[1,2,3],[3,1,2],[0,0,0],[2,4,5],[3,1,3]]],
[0,[[4,1,0],[4,3,2],[2,3,2],[2,2,2],[2,1,0],[0,2,0],[3,1,2]]],
[1,[[4,1,1],[1,2,3],[3,0,0],[3,3,3],[1,2,0],[1,0,1],[1,2,2]]],
[2,[[2,2,2],[2,2,3],[3,3,1],[1,3,2],[1,2,0],[2,2,0],[2,3,1]]],
[3,[[1,2,0],[5,3,2],[5,1,1],[0,2,3],[3,3,0],[4,2,4],[2,4,2]]],
[4,[[4,2,1],[1,3,3],[3,1,3],[3,2,3],[2,3,0],[1,1,1],[4,1,3]]],
[7,[[2,5,3],[2,3,3],[2,1,3],[1,3,2],[1,2,0],[3,2,0],[2,5,2]]],
[12,[[2,3,2],[3,4,2],[2,1,1],[1,3,0],[4,3,0],[4,4,5],[3,4,3]]],
[0,[[3,2,3],[3,3,2],[5,3,2],[4,3,3],[3,2,0],[2,2,4],[4,0,1]]],
[8,[[1,2,0],[3,4,2],[1,1,2],[2,2,2],[3,3,0],[2,0,1],[3,2,0]]],
[3,[[1,2,0],[4,3,2],[4,1,1],[0,2,3],[3,3,0],[3,0,0],[2,4,2]]],
[4,[[5,2,2],[4,3,1],[3,4,1],[1,3,0],[3,2,0],[2,3,1],[0,3,0]]],
[5,[[3,2,2],[5,1,1],[1,2,1],[1,2,0],[2,2,0],[2,2,1],[4,3,2]]],
[6,[[2,2,2],[1,4,3],[1,1,2],[3,5,3],[2,1,0],[1,3,1],[2,2,1]]],
[8,[[2,3,2],[3,4,2],[1,4,2],[2,2,0],[3,3,0],[2,0,1],[1,0,0]]],
[9,[[1,2,3],[1,4,3],[0,3,3],[2,2,1],[2,2,0],[1,1,1],[3,3,1]]],
[10,[[2,2,3],[2,2,2],[2,4,2],[2,3,2],[2,2,0],[3,3,1],[1,2,0]]],
[11,[[2,5,2],[2,0,1],[2,2,1],[0,1,3],[2,0,0],[2,2,1],[4,0,1]]],
[13,[[1,3,3],[4,2,1],[2,0,0],[2,1,1],[2,1,0],[1,2,1],[0,2,0]]],
[0,[[4,0,1],[3,3,2],[1,3,2],[4,2,0],[3,2,0],[3,1,4],[2,1,3]]],
[3,[[1,2,0],[5,3,2],[5,1,1],[0,2,3],[3,3,0],[4,2,4],[6,1,2]]],
[4,[[4,0,1],[1,2,0],[3,2,0],[4,1,3],[2,3,0],[4,3,5],[0,2,0]]],
[6,[[1,4,3],[3,1,1],[1,1,0],[3,5,3],[1,0,0],[1,3,1],[2,2,1]]],
[7,[[3,5,2],[2,2,0],[4,2,0],[3,1,2],[2,1,0],[2,2,4],[3,5,3]]],
[12,[[3,4,3],[3,4,2],[2,3,1],[5,3,1],[0,2,0],[2,2,5],[2,2,1]]],
[0,[[2,3,2],[3,3,3],[5,3,2],[4,1,1],[2,2,0],[3,2,5],[2,2,3]]],
[2,[[3,1,1],[3,2,3],[1,1,0],[2,3,3],[2,0,0],[3,0,0],[2,1,2]]],
[3,[[1,2,0],[4,0,0],[3,2,0],[0,2,3],[3,3,0],[5,1,1],[2,4,2]]],
[4,[[3,2,2],[0,2,0],[2,2,0],[3,1,3],[1,3,0],[2,2,0],[2,3,0]]],
[6,[[2,0,1],[1,4,3],[1.1102230246251565e-16,2,3],[1,5,2],[3,1,0],[2,3,5],[2,2,3]]],
[9,[[1,3,3],[2,0,1],[1,3,0],[0,1,3],[2,0,0],[1,2,1],[3,4,2]]],
[12,[[2,4,2],[2,4,3],[3,4,0],[1,2,0],[0,1,0],[3,0,1],[2,5,2]]],
[13,[[1,1,0],[3,3,2],[2,0,0],[1,3,2],[0,3,0],[4,4,5],[3,0,1]]],
[0,[[3,2,2],[3,3,3],[5,3,2],[2,2,1],[2,2,0],[0,2,0],[2,0,0]]],
[3,[[4,2,1],[1,3,3],[5,1,1],[3,4,3],[1,3,0],[4,0,0],[1,1,1]]],
[4,[[4,3,2],[1,2,0],[4,0,0],[3,1,0],[0,2,0],[3,3,0],[3,3,1]]],
[5,[[2,2,2],[2,2,3],[4,2,2],[6,1,2],[5,1,0],[1,2,0],[3,2,1]]],
[6,[[3,4,2],[4,5,2],[2,1,0],[1,5,2],[2,0,0],[2,1,0],[4,3,3]]],
[7,[[2,5,3],[3,2,1],[1,2,0],[2,5,2],[3,2,0],[3,0,1],[3,2,2]]],
[12,[[3,4,2],[2,3,2],[2,1,1],[0,2,0],[4,3,0],[4,4,5],[1,3,0]]],
[0,[[3,0,1],[2,3,3],[4,3,2],[2,2,1],[3,1,0],[0,2,0],[2,2,2]]],
[4,[[4,3,2],[1,2,0],[4,0,0],[3,1,0],[0,2,0],[3,3,4],[0,2,3]]],
[3,[[4,2,1],[1,3,3],[4,2,3],[3,4,3],[1,3,0],[1,1,1],[6,1,2]]],
[4,[[5,1,1],[2,2,0],[4,2,0],[5,3,1],[3,3,0],[2,2,4],[5,1,3]]],
[6,[[3,2,2],[2,4,3],[1,2,0],[2,0,0],[3,1,0],[2,3,1],[4,5,3]]],
[7,[[3,5,2],[2,2,0],[4,2,0],[1,3,2],[1,2,0],[3,0,1],[3,2,2]]],
[8,[[1.1102230246251565e-16,2,0],[2,4,2],[1,1,0],[1.1102230246251565e-16,1,0],[1.1102230246251565e-16,0,0],[3,4,5],[2,4,3]]],
[9,[[1,3,3],[2,0,1],[1,3,0],[0,1,3],[2,0,0],[1,2,1],[2,3,0]]],
[12,[[3,4,3],[2,3,2],[2,3,3],[4,2,2],[1,3,0],[2,0,1],[2,2,0]]],
[13,[[3,3,2],[1,1,0],[2,0,0],[3,4,3],[0,3,0],[4,4,5],[1,3,2]]],
[1,[[2,2,2],[2,2,3],[2,3,3],[1,4,3],[1,2,0],[1,3,0],[3,0,1]]],
[2,[[2,2,2],[2,2,3],[1,2,0],[2,2,1],[1,3,0],[2,2,0],[2,3,3]]],
[3,[[1,2,0],[5,3,2],[5,1,1],[0,2,3],[3,3,0],[4,2,4],[5,0,1]]],
[4,[[3,2,2],[3,2,1],[1,2,0],[3,1,3],[1,3,0],[1,1,1],[1,3,1]]],
[6,[[2,1,0],[3,4,2],[4,4,1],[1,4,1],[2,0,0],[2,1,1],[4,2,1]]],
[0,[[3,1,0],[2,3,2],[2,1,1],[0,2,0],[2,2,0],[5,2,4],[4,1,2]]],
[2,[[2,2,2],[2,2,3],[2,2,0],[1,4,2],[1,4,0],[2,3,0],[1,3,0]]],
[3,[[1,2,0],[4,3,2],[4,1,1],[2,4,2],[3,3,0],[1,4,5],[5,1,2]]],
[4,[[1,3,3],[4,2,1],[2,4,2],[0,2,0],[3,1,0],[3,0,0],[3,1,3]]],
[6,[[2,2,3],[1,4,3],[1,2,3],[3,0,1],[2,2,0],[2,4,4],[2,5,3]]],
[11,[[1,5,3],[3,0,1],[1,0,0],[2,2,1],[1,1,0],[2,4,5],[4,1,2]]],
[0,[[3,0,0],[4,3,2],[2,3,2],[4,2,0],[1,1,0],[0,2,0],[1,1,3]]],
[1,[[2,3,3],[2,2,2],[5,1,1],[4,2,1],[1,2,0],[2,1,0],[2,1,3]]],
[3,[[1,2,0],[4,3,2],[4,1,2],[2,4,2],[3,3,0],[1,4,5],[5,1,2]]],
[6,[[3,4,2],[2,3,2],[3,2,1],[1,5,2],[2,0,0],[2,1,0],[4,3,3]]],
[9,[[1,2,3],[0,3,3],[2,4,2],[2,0,1],[2,2,0],[0,3,0],[1,1,1]]],
[1,[[2,2,2],[3,4,2],[3,2,1],[1,3,0],[1,2,0],[2,1,0],[3,1,2]]],
[2,[[2,2,3],[2,2,2],[1,3,2],[3,3,3],[2,2,0],[2,2,1],[3,3,1]]],
[3,[[1,2,0],[4,3,2],[4,1,1],[0,2,3],[3,3,0],[3,0,0],[5,0,1]]],
[4,[[2,3,3],[5,2,1],[4,0,0],[3,3,0],[4,1,0],[2,2,4],[6,1,2]]],
[6,[[3,4,2],[2,3,2],[3,2,1],[1,5,2],[2,0,0],[2,1,0],[3,5,3]]],
[13,[[2,3,2],[2,3,3],[1,4,1],[1,3,1],[3,3,0],[2,0,1],[2,0,0]]],
[0,[[2,1,1],[2,3,3],[4,3,2],[3,1,1],[4,1,0],[6,2,4],[2,1,3]]],
[1,[[2,3,2],[0,1,0],[3,1,0],[2,1,0],[3,2,0],[4,2,5],[3,1,2]]],
[3,[[1,2,0],[4,3,2],[1,2,1],[5,1,2],[3,3,0],[4,0,1],[2,4,2]]],
[4,[[4,2,1],[1,3,3],[5,0,0],[4,2,2],[0,2,0],[4,0,1],[2,3,0]]],
[5,[[5,1,1],[3,2,2],[2,1,1],[5,1,2],[2,2,0],[1,1,1],[3,3,1]]],
[6,[[3,4,2],[2,1,0],[0,3,3],[1,5,2],[2,0,0],[4,5,5],[2,2,2]]],
[1,[[2,1,1],[0,3,3],[3,1,0],[1,1,3],[3,2,0],[3,0,1],[1,1,2]]],
[2,[[2,2,2],[2,2,3],[2,2,0],[1,4,2],[1,3,0],[2,3,0],[3,4,1]]],
[3,[[4,0,1],[1,2,0],[4,2,1],[2,4,2],[3,3,0],[1,4,5],[5,1,2]]],
[6,[[2,2,3],[1,4,3],[1,2,3],[3,0,1],[2,2,0],[3,2,0],[1,5,2]]],
[0,[[5,2,2],[1,4,3],[3,4,2],[1,3,1],[3,2,0],[5,3,4],[1,2,3]]],
[1,[[2,2,2],[3,4,2],[3,2,1],[1,3,0],[1,2,0],[3,2,5],[3,1,0]]],
[3,[[1.1102230246251565e-16,2,0],[4,3,2],[4,1,1],[5,1,2],[2,3,0],[3,2,4],[1,4,2]]],
[4,[[1,2,0],[4,3,2],[3,4,2],[2,4,3],[4,0,0],[4,0,1],[0,2,0]]],
[5,[[2,2,3],[2,2,2],[4,2,3],[1,3,0],[1,2,0],[3,4,5],[0,2,0]]],
[6,[[2,2,3],[1,4,3],[1,2,3],[1,5,2],[2,2,0],[2,0,0],[4,3,3]]],
[0,[[3,3,3],[2,3,2],[3,1,3],[5,2,0],[2,2,0],[1,1,1],[5,2,1]]],
[2,[[2,3,3],[1,3,0],[2,0,0],[2,2,2],[1,2,0],[3,3,1],[1,3,2]]],
[3,[[4,3,2],[1,2,0],[4,1,1],[4,3,1],[2,3,0],[1,4,5],[5,1,2]]],
[4,[[2,2,1],[3,2,0],[5,1,1],[5,2,2],[2,2,0],[4,0,0],[1,1,1]]],
[6,[[1,4,3],[2,3,3],[1,2,3],[1,5,2],[1,0,0],[2,1,4],[3,4,0]]],
[0,[[0,2,3],[4,4,2],[2,4,2],[4,3,0],[1,2,0],[0,3,0],[3,2,0]]],
[4,[[4,3,2],[3,0,0],[2,4,2],[1,2,0],[0,2,0],[3,2,4],[5,1,2]]],
[3,[[4,2,1],[1,3,3],[4,1,1],[4,2,2],[2,3,0],[1,1,1],[5,1,2]]],
[5,[[3,2,2],[4,2,1],[4,2,3],[2,3,3],[1,2,0],[5,0,1],[1,2,1]]],
[6,[[3,1,1],[1,3,3],[0,4,3],[3,3,1],[1,0,0],[1,1,1],[3,5,2]]],
[1,[[2,2,2],[2,2,3],[2,3,3],[1,4,3],[1,2,0],[1,3,0],[4,1,1]]],
[3,[[4,2,3],[5,2,1],[4,3,1],[2,3,0],[2,2,0],[2,2,4],[6,1,2]]],
[4,[[3,2,1],[4,1,1],[5,0,0],[2,2,3],[3,0,0],[1,1,1],[1,3,3]]],
[5,[[1,3,3],[3,1,1],[4,2,3],[4,1,0],[3,2,0],[1,1,1],[5,1,2]]],
[6,[[3,2,2],[2,4,3],[2,1,2],[1,3,2],[1,3,0],[2,2,0],[4,5,3]]],
[2,[[2,3,3],[2,3,2],[3,0,0],[2,3,1],[2,3,0],[3,0,4],[1,4,3]]],
[3,[[4,3,2],[1,2,0],[4,0,0],[3,1,0],[2,3,0],[1,4,5],[4,3,1]]],
[4,[[4,3,2],[1,2,0],[4,0,0],[3,1,0],[0,2,0],[3,3,4],[3,4,2]]],
[5,[[2,2,2],[0,2,0],[3,2,3],[3,1,0],[2,2,0],[2,2,1],[4,1,2]]],
[6,[[2,4,2],[2,3,3],[3,2,2],[4,3,1],[2,0,0],[2,1,1],[0,5,3]]],
[0,[[1,4,3],[2,2,2],[3,4,2],[1,3,1],[2,1,0],[1,2,0],[3,2,1]]],
[5,[[2,2,2],[2,2,3],[2,3,2],[5,1,2],[4,1,0],[3,2,0],[4,1,1]]],
[6,[[3,3,1],[1,3,3],[1,3,0],[2,1,1],[1,0,0],[1,1,1],[3,1,1]]],
[0,[[3,3,2],[1,1,0],[4,3,2],[3,1,2],[0,2,0],[6,2,4],[3,3,3]]],
[2,[[2,2,2],[2,2,3],[2,2,0],[1,4,2],[1,3,0],[2,3,0],[1,5,3]]],
[4,[[1,3,3],[4,2,2],[4,3,2],[3,2,1],[2,3,0],[1,1,1],[5,1,2]]],
[5,[[2,1,0],[2,2,2],[4,2,3],[2,1,3],[1,2,0],[5,0,1],[4,3,3]]],
[6,[[2,5,2],[2,3,3],[3,2,2],[4,3,1],[2,0,0],[2,1,1],[4,5,2]]],
[0,[[3,4,2],[2,2,3],[1,4,2],[3,3,0],[1,2,0],[0,1,0],[2,2,0]]],
[2,[[2,2,2],[2,4,2],[3,2,1],[2,4,3],[1,4,0],[2,2,4],[3,3,2]]],
[6,[[2,2,2],[1,4,3],[3,4,0],[1,0,0],[2,1,0],[1,3,1],[2,2,1]]],
[0,[[2,3,2],[4,2,2],[4,3,2],[3,3,3],[2,2,0],[6,2,4],[0,2,0]]],
[5,[[2,2,2],[2,2,3],[4,1,3],[2,2,1],[2,2,0],[3,1,0],[4,3,3]]],
[6,[[2,2,3],[1,4,3],[1,2,3],[3,0,1],[2,2,0],[5,4,5],[1,5,2]]],
[0,[[2,1,1],[3,2,3],[4,3,2],[3,3,3],[2,2,0],[0,2,0],[2,1,2]]],
[6,[[3,2,2],[2,4,3],[2,1,2],[1,3,2],[4,4,0],[2,2,0],[2,4,2]]],
[0,[[3,2,3],[1,3,3],[3,3,2],[1,2,2],[0,2,0],[5,2,4],[2,1,2]]],
[6,[[4,3,1],[1,3,3],[2,2,2],[3,5,2],[1,0,0],[1,1,1],[1,4,2]]],
[0,[[2,2,2],[4,3,2],[2,3,2],[4,2,0],[4,1,0],[0,2,0],[3,1,3]]],
[0,[[2,2,2],[3,3,3],[5,3,2],[2,2,1],[2,2,0],[0,2,0],[3,1,3]]],
[6,[[2,4,3],[3,3,3],[2,2,3],[1,3,2],[2,0,0],[3,1,4],[2,4,2]]],
[0,[[2,1,1],[2,3,3],[4,3,2],[5,2,3],[4,1,0],[6,2,4],[4,1,3]]],
[0,[[4,1,1],[2,3,3],[1,2,3],[4,2,0],[2,0,0],[0,2,0],[1,1,0]]],
[0,[[3,2,2],[4,3,2],[2,3,2],[5,2,0],[4,2,0],[0,2,0],[0,3,3]]],
[6,[[2,2,3],[2,4,2],[4,4,1],[3,0,1],[2,2,0],[2,1,1],[4,3,3]]],
[6,[[3,2,2],[2,4,3],[2,1,2],[2,4,2],[0,2,0],[2,2,0],[4,5,3]]],
[0,[[3,3,2],[3,4,3],[3,1,3],[5,3,0],[2,3,0],[0,3,0],[2,3,1]]],
[6,[[2,4,3],[4,1,1],[2,1,0],[1,3,2],[2,0,0],[2,3,1],[3,2,1]]],
[0,[[3,2,2],[4,4,2],[2,4,2],[4,3,0],[1,2,0],[0,3,0],[2,2,0]]],
[6,[[2,3,2],[1.1102230246251565e-16,1,0],[3,4,1],[2,2,3],[1,0,0],[2,3,4],[3,3,3]]],
[0,[[3,3,3],[3,3,2],[1,3,2],[4,1,1],[1,1,0],[4,2,0],[2,0,0]]],
[6,[[1,0,0],[2,3,2],[3,4,1],[1,5,2],[1,3,0],[1,1,1],[2,2,3]]],
[6,[[2,3,2],[2,1,0],[2,3,0],[1,5,2],[1,0,0],[2,1,4],[1,3,0]]],
[6,[[3,2,2],[3,4,2],[2,1,2],[1,5,2],[0,2,0],[4,5,5],[3,2,3]]],
[6,[[3,2,2],[2,4,3],[1,2,0],[2,0,0],[3,1,0],[2,3,1],[3,2,1]]],
[6,[[1,4,3],[2,1,1],[4,3,1],[1,5,2],[1,0,0],[2,4,0],[2,2,3]]],
[6,[[2,4,3],[3,1,1],[5,3,1],[2,5,2],[2,0,0],[2,2,4],[3,2,3]]],
[6,[[2,2,3],[1,4,3],[1,2,3],[3,0,1],[2,2,0],[2,4,4],[4,3,3]]],
[6,[[2,0,1],[1,4,3],[1.1102230246251565e-16,2,3],[1,5,2],[2,1,0],[2,3,5],[4,1,1]]],
["E",[[0,0,0],[0,2,0],[2,0,0],[1,2,2],[0,4,0],[1,4,0],[1,5,3]]],
["F",[[0,0,0],[0,2,0],[1,1,0],[1,4,2],[0,4,0],[3,0,4],[2,3,2]]],
["H",[[0,2,3],[3,1,1],[3,3,1],[0,2,0],[2,0,0],[1,2,1],[3,4,2]]],
["H",[[0,2,3],[3,1,1],[3,3,1],[3,4,2],[2,0,0],[1,4,5],[1,0,1]]],
["I",[[1,4,3],[1,0,0],[1,2,3],[3,1,2],[0,3,0],[3,4,5],[1,1,2]]],
["I",[[1,1,0],[2,4,2],[1,0,0],[3,0,1],[2,3,0],[1,0,0],[0,0,0]]],
["J",[[3,0,1],[3,4,2],[1,4,2],[2,2,0],[0,2,0],[0,0,0],[2,2,3]]],
["L",[[2,4,3],[2,1,1],[1,0,0],[1,3,3],[1,3,0],[3,3,0],[2,0,1]]],
["P",[[0,2,0],[3,0,1],[1,0,0],[2,2,3],[0,1,0],[3,2,4],[1,4,2]]],
["R",[[3,0,1],[0,2,0],[1,0,0],[0,0,0],[0,1,0],[3,3,5],[3,4,2]]],
["T",[[2,0,0],[3,3,2],[2,2,1],[4,1,2],[0,0,0],[2,2,5],[2,0,1]]],
["T",[[2,0,0],[0,0,0],[2,2,3],[2,1,2],[2,3,0],[5,0,4],[2,3,3]]],
["U",[[3,3,2],[0,2,3],[1,3,2],[3,1,0],[3,0,0],[4,1,1],[1,0,1]]],
["Y",[[3,2,1],[1,4,3],[4,1,1],[2,1,1],[2,1,0],[0,1,0],[1,1,2]]],
["Y",[[3,2,1],[1,4,3],[3,0,0],[1,2,3],[2,1,0],[2,2,5],[1,1,2]]],
["1",[[2,2,2],[1,5,3],[1,3,3],[1,2,0],[0,4,0],[3,5,5],[0,1,0]]],
["2",[[3,0,1],[1,2,0],[2,3,0],[1,3,2],[0,3,0],[0,0,0],[2,2,3]]],
["3",[[3,0,1],[3,5,2],[3,2,1],[0,0,0],[1,2,0],[3,2,1],[1,4,0]]],
["4",[[3,1,1],[0,2,3],[3,4,1],[2,3,3],[2,0,0],[2,3,0],[1,0,1]]],
["4",[[0,3,3],[3,2,1],[3,4,1],[2,1,3],[2,1,0],[1,2,5],[3,0,1]]],
["7",[[4,0,1],[3,3,2],[1,0,0],[3,2,3],[1,3,0],[1,0,0],[0,0,0]]],
["7",[[4,0,1],[3,3,2],[4,2,1],[1,1,3],[1,3,0],[1,0,0],[1,1,2]]],
["9",[[0,3,3],[3,2,1],[2,0,0],[1,1,1],[2,1,0],[2,0,4],[2,4,3]]],
["9",[[3,2,1],[2,2,3],[1,0,0],[2,0,1],[0,1,0],[0,2,0],[2,4,3]]]
]
;
(() => {
  const T=Tangram, $=id=>document.getElementById(id), board=$('tans');
  const t=JSON.parse($('cfg').textContent), challenge=Soli.challenge(t,'tangram',()=>{
    const own=book.regular;
    return {started:game.moves.some(Boolean),resume:valid(own) && own.seconds==null && own.moves.some(Boolean) ? ()=>open(own.id,'',true) : null};
  });
  const key='solicards-tangram-v1', count=Tangrams.length;
  function title(n) {
    const [label]=Tangrams[n];
    return typeof label==='string' ? label : t.names[label];
  }
  const solution=n=>T.plan(Tangrams[n][1]);
  const name=n=>title(n)+' · '+(n+1);
  const polygon=(points,attrs='')=>`<polygon points="${points.join(' ')}" ${attrs}/>`;
  function read() {
    try {
      const data=JSON.parse(Soli.store.getItem(key));
      if (data && typeof data==='object' && !Array.isArray(data)) return data;
    } catch {}
    return {};
  }
  const book=read(), nextLabel=$('new').textContent;
  function labelNext(regular) {
    const resume=game.day && regular && regular.seconds==null;
    $('again').textContent=resume ? t.resume : nextLabel;
  }
  let game, target, loose, box, pieces, drag, lastTap, undo=[], tip;
  let since=null, saved, cut=false;
  function tick() {
    const now=performance.now();
    if (since!=null) game.ms+=now-since;
    since=game.ms!=null && game.seconds==null && !document.hidden ? now : null;
  }
   
  const adopt=()=>Soli.store.getItem(key,true);
  function refreshOther() {
    const other=game.day?'regular':'daily', latest=read();
    if (latest[other]) book[other]=latest[other];
    if (latest.done) book.done={...latest.done,...book.done};
    if (JSON.stringify(latest[book.active])===saved) adopt();  
  }
  function write(data) {
    try {
      Soli.store.setItem(key,JSON.stringify(data));
      saved=JSON.stringify(data[book.active]);
    } catch {}
  }
  function save() {
    tick();
    refreshOther();
    write(book);
  }
  function pause() {
    tick(); since=null;
     
     
    const latest=read(), slot=book.active;
    if (game.ms!=null && latest[slot] && JSON.stringify(latest[slot])===saved) {
      latest[slot].ms=game.ms;
      adopt(); write(latest);
    }
  }
  function sync() {
    const latest=read(), slot=book.active, next=latest[slot];
    if (latest.done) book.done={...latest.done,...book.done};
    labelNext(latest.regular);
    if (!next || JSON.stringify(next)===saved || !valid(next)) return;
     
     
    if (next.day!==game.day && next.day!==Soli.dealDate()) return;
    saved=JSON.stringify(next);
    if (next.day===game.day && next.id===game.id && next.seconds===game.seconds &&
        JSON.stringify(next.moves)===JSON.stringify(game.moves)) {
       
      if (next.ms!=null) {
        tick();
        game.ms=Math.max(next.ms,game.ms || 0);
        tick();
      }
      return;
    }
    since=null;
    book[slot]=game=next;
    show();
    tick();
  }
  function resumeClock() { sync(); tick(); }
  addEventListener('storage',e=>{ if (e.key===key) sync(); });
  addEventListener('pagehide',pause);
  addEventListener('pageshow',resumeClock);
  document.addEventListener('visibilitychange',()=>document.hidden ? pause() : resumeClock());
  const media=matchMedia('(max-width:640px) and (orientation:portrait)');
  const pose=i=>game.moves[i] || loose[i];
  const positions=()=>target.map((_,i)=>pose(i));
  const transform=p=>`translate(${p.x}px,${p.y}px) rotate(${45*p.r}deg) scaleX(${p.flip?-1:1})`;
  function layout() {
    drag=lastTap=null;
    const [, ,w,h]=T.bounds(target.flatMap(T.polygon));
    const narrow=media.matches, width=Math.max(w+.6,6), height=Math.max(h+.7,narrow?4.7:5.5);
    const x=(w-width)/2, y=(h-height)/2;
     
     
    if (narrow) {
      const left=w/2-4.1, top=y+height;
      box=[left,y,8.2,height+4];
      loose=T.plan([[.36,3.18,3],[7.84,3.18,2],[4.1,2.29,2],[2.32,.1,0],
        [3.6,.1,0],[3.1,2.78,0],[5.88,.1,1]])
        .map(p=>({...p,x:p.x+left,y:p.y+top}));
    } else {
      box=[x-2.65,y,width+5.3,height];
      const right=x+width+.32, mid=h/2;
      loose=T.plan([[x-2.35,mid-2.47,0],[x-.38,mid+2.47,2],[right+1,mid-1.22,2],
        [right,mid+2.12,3],[x-1.84,mid-.5,0],[right,mid-.5,0],[right+2,mid+1.12,1]]);
    }
     
     
    const [left,top,bw,bh]=box;
    const fitted=T.covered(positions(),target);
    game.moves.forEach((p,i)=>{
      if (!p || fitted[i]) return;
      const q=limit(p,i);
      if (Math.hypot(p.x-q.x,p.y-q.y)>.001) game.moves[i]=null;
    });
     
    for (;;) {
      const parts=positions().map(T.polygon);
      const i=game.moves.findIndex((p,i)=>p && !fitted[i] &&
        parts.some((b,j)=>j!==i && T.intersection(parts[i],b)>1e-8));
      if (i<0) break;
      game.moves[i]=null;
    }
    if (tip) tip=T.hint(positions(),target,loose);
    board.setAttribute('viewBox',box.join(' '));
    board.style.aspectRatio=bw+'/'+bh;
    const seam=narrow ? `M${left+.3} ${y+height-.08}h7.6` :
      `M${x} ${top+.25}v${bh-.5}M${x+width} ${top+.25}v${bh-.5}`;
    board.innerHTML=`<defs>
      <linearGradient id="tan-light" x2=".28" y2="1"><stop stop-color="#fff" stop-opacity=".28"/><stop offset=".54" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#421804" stop-opacity=".18"/></linearGradient>
      <pattern id="grain" width="1.5" height=".29" patternUnits="userSpaceOnUse" patternTransform="rotate(13)">
        <path stroke="#502100" stroke-width=".009" opacity=".14" fill="none" d="M0 .03Q.35 .08 .85 .03T1.5 .03M0 .1Q.6 .06 1 .12T1.5 .1M0 .23Q.33 .18 .95 .23T1.5 .23"/>
      </pattern></defs>
      <path class="divider" d="${seam}"/>
      <path class="shadow" d="${T.outline(target)}"/>
      <g id="guides">${target.map(T.polygon).map(a=>polygon(a)).join('')}</g>
      <g id="tan-hint"></g>`+target.map((_,i)=>{
        const local=T.polygon({x:0,y:0,r:0},i);
        return `<g class="tan" data-i="${i}" tabindex="0" role="button" aria-label="${['◢','◢','▲','◢','■','▰','◢'][i]} ${i+1}">
          ${polygon(local,`class="face-tan" fill="${T.colors[i]}"`)}
          ${polygon(local,'fill="url(#grain)"')}${polygon(local,'fill="url(#tan-light)" stroke="#ffedbc" stroke-opacity=".62" stroke-width=".014" transform="scale(.96)"')}</g>`;
      }).join('');
    pieces=[...board.querySelectorAll('.tan')];
    paint();
  }
  function limit(p,i) {
    const [x,y,w,h]=box, [a,b,c,d]=T.bounds(T.polygon(p,i));
    return {...p,x:p.x+Math.max(x+.06-a,Math.min(0,x+w-.06-c)),
      y:p.y+Math.max(y+.06-b,Math.min(0,y+h-.06-d))};
  }
  const guide=()=>T.polygon(tip.j<0 ? loose[tip.i] : target[tip.j],tip.i);
  function paint() {
    const poses=positions(), done=T.covered(poses,target), n=done.filter(Boolean).length;
    $('progress').textContent=n+' / 7';
    $('undo').disabled=n===7 || !undo.length;
    $('hint').disabled=n===7;
    $('guides').style.display=book.hard?'none':'';
    $('tan-hint').innerHTML=tip ? polygon(guide(),`fill="${T.colors[tip.i]}"`) : '';
    pieces.forEach((g,i)=>{
      g.style.transform=transform(poses[i]);
      g.classList.toggle('marked',i===tip?.i);
      g.classList.toggle('fitted',done[i]);
      g.setAttribute('tabindex',n===7?'-1':'0');
    });
    if (n!==7) return;
    const justWon=game.seconds==null;
    if (justWon) {
      tick(); since=null;
      game.seconds=Math.max(1,Math.min(86399,Math.round(game.ms/1000)));
      (book.done || (book.done = {}))[game.id]=true;
      challenge(game.day,game.seconds);
      save();
    }
    $('outcome').textContent=t.won;
    $('finished-name').textContent=name(game.id);
    const [, ,w,h]=T.bounds(target.flatMap(T.polygon));
    board.setAttribute('viewBox',[-.48,-.48,w+.96,h+.96].join(' '));
    EndShow.review(t,name(game.id),{board,panel:$('tan-end'),won:justWon});
  }
  function valid(entry) {
    return Tangrams[entry?.id] && Array.isArray(entry.moves) && entry.moves.length===7;
  }
  function open(id,day='',resume=false) {
    if (game) {
      pause();
      if (!!game.day!==!!day) refreshOther();
    }
    const slot=day?'daily':'regular', old=book[slot];
    book.active=slot;
    game=book[slot]=resume && old?.day===day && valid(old) ? old :
      {id,day,moves:Array(7).fill(null)};
    Soli.round?.(game.moves.some(Boolean));
    show(); save();
  }
  function show() {
    EndShow.reset();
    board.getAnimations?.().forEach(a=>a.cancel());
    undo=[]; tip=null; cut=false;
    target=solution(game.id);
    $('day').setAttribute('aria-pressed',!!game.day);
    labelNext(book.regular);
    $('opt').selectedIndex=book.hard?1:0;
    $('figure').textContent=name(game.id);
    board.setAttribute('aria-label',name(game.id));
    challenge(game.day,game.seconds);
    layout();
  }
  function move(i,p,reach) {
    if (game.seconds!=null) return;
    const poses=positions();
    let q=T.snap(limit(p,i),i,poses,target,reach);
    const previous=game.moves.slice();
    const others=poses.map(T.polygon);
    function blocked(p) {
      const a=T.polygon(p,i);
      return others.some((b,j)=>j!==i && T.intersection(a,b)>1e-8);
    }
    function nearby(p,steps) {
      for (let k=1;k<=steps;k++) for (let j=0;j<16;j++) {
        const a=j*Math.PI/8;
        const test=limit({...p,x:p.x+.11*k*Math.cos(a),y:p.y+.11*k*Math.sin(a)},i);
        if (!blocked(test)) return test;
      }
    }
    if (blocked(q)) {
      const turning=p.r!==poses[i].r || p.flip!==poses[i].flip;
       
       
      const room=nearby(q,turning?42:12);
      q=room ? T.snap(room,i,poses,target,reach) : pose(i);
    }
    const old=poses[i];
    if (q.r===old.r && q.flip===old.flip && Math.hypot(q.x-old.x,q.y-old.y)<1e-8) {
      paint();  
      return false;
    }
    game.ms ?? (game.ms = 0);
    undo.push(previous);
    if (undo.length>80) undo.shift();
    game.moves[i]=q;
    if (tip && (tip.i===i ? tip.j<0 || T.covered(positions(),target)[i] :
      T.intersection(T.polygon(q,i),guide())>1e-8)) tip=null;
    Soli.played(); paint(); save();
    return true;
  }
  const point=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(board.getScreenCTM().inverse());
  board.onpointerdown=e=>{
     
    const again=lastTap && performance.now()-lastTap.time<1500 &&
      Math.hypot(e.clientX-lastTap.x,e.clientY-lastTap.y)<12;
    const g=e.target.closest('.tan') || again && pieces[lastTap.i];
    if (!g || drag || game.seconds!=null || e.button!==0 || !e.isPrimary) return;
    e.preventDefault();
    const i=+g.dataset.i;
    drag={i,p:pose(i),start:point(e),id:e.pointerId,x:e.clientX,y:e.clientY};
    board.setPointerCapture(e.pointerId);
    board.append(g); g.classList.add('lift');
  };
  board.onpointermove=e=>{
    if (drag?.id!==e.pointerId) return;
    if (!drag.to && Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<(e.pointerType==='touch'?6:3)) return;
    const {p,start,i}=drag, at=point(e), x=at.x-start.x,y=at.y-start.y;
    drag.to=limit({...p,x:p.x+x,y:p.y+y},i);
    pieces[i].style.transform=transform(drag.to);
  };
  board.onpointerup=e=>{
    if (drag?.id!==e.pointerId) return;
    board.onpointermove(e);
    const {i,p,to,x,y}=drag; drag=null;
    pieces[i].classList.remove('lift');
    const double=i===5 && !to && lastTap?.p && performance.now()-lastTap.time<330;
    let turned=false;
    if (double) {
       
      game.moves=undo.pop();
      move(i,T.flip(lastTap.p));
    } else turned=move(i,to || T.turn(p)) && !to;
    lastTap=to ? null : {i,x,y,time:performance.now(),p:i===5 && turned ? p : null};
  };
  board.onpointercancel=board.onlostpointercapture=e=>{
    if (drag?.id!==e.pointerId) return;
    pieces[drag.i].classList.remove('lift'); drag=lastTap=null; paint();
  };
  board.onkeydown=e=>{
    if (!e.target.matches('.tan') || drag || game.seconds!=null) return;
    lastTap=null;
    const i=+e.target.dataset.i, p=pose(i);
    const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[e.key];
    if (delta) {
      const step=e.shiftKey ? .1 : .4;
      move(i,{...p,x:p.x+step*delta[0],y:p.y+step*delta[1]},e.shiftKey ? .08 : undefined);
    } else if (['Enter',' '].includes(e.key)) move(i,T.turn(p));
    else return;
    e.preventDefault();
  };
  $('undo').onclick=()=>{ if (undo.length && !drag) { game.moves=undo.pop(); tip=lastTap=null; paint(); save(); } };
  $('flip').onclick=()=>{if (!drag) { lastTap=null; move(5,T.flip(pose(5))); }};
  $('hint').onclick=()=>{tip=tip?null:T.hint(positions(),target,loose); paint();};
  $('opt').onchange=()=>{book.hard=!!$('opt').selectedIndex; tip=null; paint(); save();};
  $('new').onclick=$('again').onclick=()=>{
    if (!game.day) return open((game.id+1)%count);
    refreshOther();
    const left=book.regular;
    if (left && left.seconds==null) open(left.id,'',true);
    else open(left ? (left.id+1)%count : 0);
  };
  function today() {
    const day=Soli.dealDate();
    open(T.daily(day,count),day,true);
  }
  $('day').onclick=()=>game.day===Soli.dealDate() ? open(0,'',true) : today();

  function miniature(n,answer=false) {
    const goal=solution(n), [,,w,h]=T.bounds(goal.flatMap(T.polygon));
    const art=answer ? goal.map(T.polygon).map((a,i)=>polygon(a,`fill="${T.colors[i]}" stroke="#222" stroke-width=".024"`)).join('') :
      `<path d="${T.outline(goal)}" fill="currentColor"/>`;
    return `<svg viewBox="-.1 -.1 ${w+.2} ${h+.2}" aria-hidden="true">${art}</svg>`;
  }
  const tick7=` <svg class="sign" viewBox="0 0 12 12" role="img" aria-label="${t.won}"><path d="M2 6.5 5 9.5 10 3"/></svg>`;
  $('gallery').onclick=()=>{
    $('choices').innerHTML=Tangrams.map((_,n)=>`<button data-n="${n}" aria-pressed="${n===game.id}">${miniature(n)}<bdi>${name(n)}${book.done?.[n]?tick7:''}</bdi></button>`).join('');
    $('tan-list').showModal();
    $('choices').children[game.id].scrollIntoView({block:'center'});
  };
  $('choices').onclick=e=>{
    const b=e.target.closest('button');
    if (!b) return;
    $('tan-list').close();
    if (game.day) refreshOther();
    const n=+b.dataset.n, resume=book.regular?.id===n && book.regular.seconds==null;
    if (!resume || game.day) open(n,'',resume);
  };
  if ($('paper')) {
    $('paper').onclick=()=>$('tan-print').showModal();
    function pages(cut) {
      const list=Array.from({length:6},(_,k)=>(game.id+k)%count);
      $('tan-pages').innerHTML=cut ?
        `<section><h2>${t.gameName} · ${t.cut}</h2>${miniature(Tangrams.findIndex(([k])=>k===14),true)}</section>` :
        [false,true].map(answer=>`<section><h2>${t.gameName} · ${answer?t.solution:t.figures}</h2><div>${list.map(n=>`<figure>${miniature(n,answer)}<figcaption>${name(n)}</figcaption></figure>`).join('')}</div></section>`).join('');
    }
    window.addEventListener('beforeprint',()=>pages(cut));
    window.addEventListener('afterprint',()=>{cut=false;});
    $('cut').onclick=$('sheet').onclick=e=>{
      cut=e.target.id==='cut'; $('tan-print').close(); pages(cut); window.print();
    };
  }
  media.addEventListener('change',()=>{sync(); undo=[]; layout(); if (!document.hidden) save();});
  if (new URLSearchParams(location.search).has('daily') || book.active==='daily' && book.daily?.day===Soli.dealDate()) today();
  else open(0,'',true);
})();
