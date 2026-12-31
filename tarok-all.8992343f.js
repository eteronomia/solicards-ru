 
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
 
 
const Travel = (() => {
  const board = document.getElementById('board'), still = matchMedia('(prefers-reduced-motion: reduce)');
  const easing = 'cubic-bezier(.25,.7,.3,1)';
  const frame = (a,b,zoom) => 'translate('+(a.left-b.left)/zoom+'px,'+(a.top-b.top)/zoom+'px) scale('+(a.width/b.width || 1)+')';
  const slide = (e,frames,duration) => e.animate(frames.map(transform => ({transform,transformOrigin:'0 0',zIndex:9})),{duration,easing});
   
  function spot(hand,width) {
    if (!hand) return;
    const r = hand.getBoundingClientRect(), one = [...hand.children].reverse().find(e => !e.matches('small,.heap'))?.getBoundingClientRect(), w = one?.width || width || r.width;
    return {left:r.left+(r.width-w)/2,top:r.top+(r.height-(one?.height || r.height))/2,width:w};
  }
   
 
  function draw(render,{from,to,time = 340} = {}) {
    if (still.matches || document.hidden) return render();
    const before = new Map([...board.querySelectorAll('[data-c]')].map(e => [e.dataset.c,{e,r:e.getBoundingClientRect()}]));
    render();
    const base = board.getBoundingClientRect(), zoom = base.width/board.offsetWidth || 1;
    for (const e of board.querySelectorAll('[data-c]')) {
      const c = e.dataset.c, a = before.get(c)?.r || from?.(+c), b = e.getBoundingClientRect();
      before.delete(c);
      if (a && b.width && Math.abs(a.left-b.left)+Math.abs(a.top-b.top)+Math.abs(a.width-b.width) > 1.5) slide(e,[frame(a,b,zoom),'none'],time);
    }
    const layer = document.createElement('div'), ways = [];
    layer.className = 'underway'; layer.inert = true;
    layer.style.cssText = 'position:absolute;inset:0;pointer-events:none';
    for (const [c,{e,r}] of before) {
      const way = to?.(+c), goal = way?.getBoundingClientRect?.() || way;
      if (!goal || !r.width) continue;
      const copy = e.cloneNode(true);
      copy.removeAttribute('data-c');
      copy.style.cssText = 'position:absolute;margin:0;translate:none;left:'+((r.left-base.left)/zoom-board.clientLeft)+'px;top:'+((r.top-base.top)/zoom-board.clientTop)+'px;width:'+r.width/zoom+'px';
      layer.append(copy);
      ways.push([copy,['none',frame(goal,r,zoom)]]);
    }
    if (!ways.length) return;
    board.append(layer);
    Promise.all(ways.map(([copy,frames]) => slide(copy,frames,time*1.3).finished)).then(() => layer.remove(),() => {});
  }
  return {draw,spot,still};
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
 
 
var Tarot = (() => {
  let rand = Math.random;
  const range = n => Array.from({length:n}, (_,i) => i), deck = range(78);
  const su = c => c >= 56 ? 4 : Math.floor(c/14), rk = c => c >= 56 ? c-55 : c%14+1;
  const bout = c => c === 56 || c >= 76, plain = c => c < 56 && rk(c) < 14;
  const value = c => bout(c) ? 4.5 : .5 + (c >= 56 ? 0 : Math.max(0,rk(c)-10));
  const sum = a => a.reduce((x,c) => x+value(c),0), need = [56,51,41,36], times = [0,1,2,4,6];
  const sizes = {3:[13,15,18],4:[10,13,15],5:[8,10,13]};
  const right = (n,p) => (p+n-1)%n, dogSize = n => n === 5 ? 3 : 6;
  const sec = h => h.includes(56) && !h.some(c => c > 56);
  function shuffle(a, random = rand) {
    for (let i=a.length-1;i;i--) { const j=Math.floor(random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; }
    return a;
  }
  function deal(o, dealer = Math.floor(rand()*o.players), cards = shuffle(deck.slice())) {
    const n=o.players, k=n===3 ? 4 : 3, d=dogSize(n), packets=(78-d)/k;
    const gaps=shuffle(range(packets-1)).slice(0,d), hand=range(n).map(()=>[]), dog=[];
    let i=0, p=dealer;
    for (let j=0;j<packets;j++) {
      p=right(n,p); hand[p].push(...cards.slice(i,i+k)); i+=k;
      if (gaps.includes(j)) dog.push(cards[i++]);
    }
    const dry=hand.findIndex(sec);
    return {o,n,dealer,hand,dog,dry,phase:dry<0?'bid':'cancel',turn:right(n,dealer),bids:range(n).map(()=>-1),
      bid:0,taker:-1,called:-1,partner:-1,known:false,discard:[],shown:[],slam:false,grips:[],trick:[],past:[]};
  }
  function calls(h) {
    const a=[];
    for (let r=13;r>=10;r--) {
      const row=[r,r+14,r+28,r+42]; a.push(...row);
      if (!row.every(c=>h.includes(c))) break;
    }
    return a;
  }
  function drops(h,n,picked=[]) {
    const d=dogSize(n), free=h.filter(plain).length, trumps=picked.filter(c=>c>=56).length;
    return picked.length>=d ? [] : h.filter(c=>!picked.includes(c) && (plain(c) || c>56 && c<76 && trumps<d-free));
  }
  function handful(h,n,shown=[]) {
    const tr=h.filter(c=>c>=56).concat(shown).sort((a,b)=>a-b);
    return sizes[n].filter(k=>k<=tr.length).map(k=>tr.slice(0,k).reverse());
  }
  const lead = t => t.length ? t[0][1]===77 ? t.length>1 ? su(t[1][1]) : -1 : su(t[0][1]) : -1;
  function high(t) {
    let a=-1;
    for (const [,c] of t) if (c>=56 && c<77 && c>a) a=c;
    return a;
  }
  function legal(h,t,called=-1) {
    const s=lead(t);
    if (s<0) {
      if (called<0) return h;
      const a=h.filter(c=>c===called || su(c)!==su(called));
      return a.length ? a : h;
    }
    if (s<4 && h.some(c=>su(c)===s)) return h.filter(c=>c===77 || su(c)===s);
    const top=high(t);
    if (!h.some(c=>c>=56 && c<77)) return h;
    return h.some(c=>c>top && c>=56 && c<77) ? h.filter(c=>c>=56 && c>top) : h.filter(c=>c>=56);
  }
   
  function reason(S,c) {
    const h=S.hand[S.turn], s=lead(S.trick);
    return s<0 ? 'called' : s<4 && h.some(x=>su(x)===s) ? 'follow' : c>=56 ? 'beat' : 'cut';
  }
  const beats = (c,b) => c!==77 && (b===77 || c>b && (su(c)===su(b) || c>=56));
  function master(t) {
    let a=t[0];
    for (const v of t) if (beats(v[1],a[1])) a=v;
    return a;
  }
  const attack = (S,p) => p===S.taker || p===S.partner;
   
   
  function take(t,w,last,sweep,side) {
    let pts=0, ends=0;
    for (const [p,c] of t) {
      const retained=c===77 && !last;
      const owner=retained ? side(p) : c===77 && !sweep ? !side(p) : side(w);
      if (owner) { pts+=value(c); if (bout(c)) ends++; }
      if (retained) pts+=(+side(w)-side(p))*.5;
    }
    return {pts,ends};
  }
  function mark(n,taker,partner,bid,points,bouts,petit,grip,chelem) {
    const diff=points-need[bouts], win=diff>=0, sign=win?1:-1, margin=Math.ceil(Math.abs(diff));
    const base=sign*(25+margin)+petit, factor=times[bid], unit=base*factor+sign*grip+chelem;
    const scores=range(n).map(p=>unit*(p===taker ? partner<0?n-1:2 : p===partner?1:-1));
    return {points,bouts,target:need[bouts],win,margin,petit,base,factor,grip:sign*grip,chelem,unit,scores};
  }
  function score(S) {
    const side=p=>attack(S,p), last=S.past.at(-1), sweep=S.past.every(v=>side(v.w)===side(last.w));
    const pile=S.bid<3 ? S.discard : S.bid===3 ? S.dog : [];
    let points=sum(pile), bouts=pile.filter(bout).length;
    for (const v of S.past) {
      const a=take(v.t,v.w,v===last,v.special,side); points+=a.pts; bouts+=a.ends;
    }
    const end=last.special ? S.past.at(-2) : last;
    const petit=end.t.some(([,c])=>c===56) ? side(end.w)?10:-10 : 0;
    const grip=S.grips.reduce((a,g)=>a+g.bonus,0);
    const chelem=sweep && side(last.w) ? S.slam?400:200 : (S.slam?-200:0)+(sweep?-200:0);
    return mark(S.n,S.taker,S.partner,S.bid,points,bouts,petit,grip,chelem);
  }
  function begin(S) {
    S.phase=!S.past.length && S.o.grips && handful(S.hand[S.turn],S.n,S.turn===S.taker?S.shown:[]).length ? 'announce':'play';
  }
  function choices(S) {
    const h=S.hand[S.turn];
    switch(S.phase) {
      case 'bid': return [0,...[1,2,3,4].filter(b=>b>S.bid)];
      case 'call': return calls(h);
      case 'discard': return drops(h,S.n);
      case 'slam': return [0,1];
      case 'announce': return range(1+handful(h,S.n,S.turn===S.taker?S.shown:[]).length);
      case 'play': return legal(h,S.trick,S.past.length?-1:S.called);
      case 'dog': case 'shown': case 'collect': return [0];
      default: return [];
    }
  }
  function move(S,a) {
    const p=S.turn, h=S.hand[p], n=S.n;
    if (S.phase==='discard') {
      if (!Array.isArray(a) || a.length!==dogSize(n) || !a.every((c,i)=>drops(h,n,a.slice(0,i)).includes(c))) throw Error('Écart');
    } else if (!choices(S).includes(a)) throw Error(S.phase+' '+a);
    switch(S.phase) {
      case 'bid':
        S.bids[p]=a;
        if (a) { S.bid=a; S.taker=p; }
        if (p!==S.dealer && a!==4) { S.turn=right(n,p); break; }
        if (!S.bid) { S.phase='cancel'; break; }
        S.turn=S.taker; S.phase=n===5?'call':S.bid<3?'dog':'slam'; break;
      case 'call':
        S.called=a; S.partner=S.hand.findIndex((v,i)=>i!==p && v.includes(a));
        S.known=S.bid<3 && S.dog.includes(a);
        S.phase=S.bid<3?'dog':'slam'; break;
      case 'dog': h.push(...S.dog); S.phase='discard'; break;
      case 'discard':
        S.discard=a.slice(); S.shown=a.filter(c=>c>=56); S.hand[p]=h.filter(c=>!a.includes(c));
        if (sec(S.hand[p])) { S.dry=p; S.phase='cancel'; }
        else S.phase=S.shown.length?'shown':'slam';
        break;
      case 'shown': S.phase='slam'; break;
      case 'slam': S.slam=!!a; if (!a) S.turn=right(n,S.dealer); begin(S); break;
      case 'announce':
        if (a) S.grips.push({p,cards:handful(h,n,p===S.taker?S.shown:[])[a-1],bonus:10+10*a});
        S.phase='play'; break;
      case 'play':
        if (a===S.called) S.known=true;
        h.splice(h.indexOf(a),1); S.trick.push([p,a]);
        if (S.trick.length<n) { S.turn=right(n,p); begin(S); break; }
        const t=S.trick, leader=t[0][0];
        const special=!h.length && t[0][1]===77 && S.past.every(v=>attack(S,v.w)===attack(S,leader));
        S.turn=special?leader:master(t)[0]; S.past.push({t,w:S.turn,special}); S.phase='collect'; break;
      case 'collect':
        S.trick=[];
        if (!h.length) { S.phase='done'; S.known=true; S.result=score(S); }
        else S.phase='play';
    }
  }

   
  function view(S) {
    const {n,dealer,phase,turn:p,bids,bid,taker,called,known,shown,grips,trick,past}=S;
    const h=S.hand[p];
    return {n,dealer,phase,p,bids,bid,taker,called,shown,grips,trick,past,h,
      partner:known?S.partner:h.includes(called)?(p===taker?-1:p):-2,
      dog:bid && bid<3 && !['bid','call'].includes(phase)?S.dog:[], out:p===taker?S.discard:[]};
  }
  function drop(h,n) {
     
    const d=dogSize(n), suits=range(4).map(s=>h.filter(c=>su(c)===s));
    let best=-Infinity, out=[];
    const free=h.filter(plain).sort((a,b)=>value(b)-value(a) || rk(a)-rk(b));
    if (free.length<=d) return free.concat(h.filter(c=>c>56 && c<76).sort((a,b)=>a-b).slice(0,d-free.length));
    for (let mask=0;mask<16;mask++) {
      const a=suits.flatMap((v,i)=>mask>>i&1?v:[]);
      if (a.length>d || !a.every(plain)) continue;
      for (const c of free) if (a.length<d && !a.includes(c)) a.push(c);
      let v=sum(a);
      for (const suit of suits) {
        const left=suit.filter(c=>!a.includes(c));
        if (!left.length) v+=5;
        else if (left.some(c=>rk(c)===14) && left.some(c=>rk(c)===13)) v+=4;
      }
      if (v>best) { best=v; out=a; }
    }
    return out;
  }
  const cost=c=>c===77?1 : c===56?20 : c>=56?(c-55)*.17 : value(c)+rk(c)*.01;
   
  function quick(a,t,side,p,n) {
    if (a.length===1) return a[0];
    const m=t.length?master(t):null, ally=m && side[m[0]]===side[p], last=t.length===n-1;
    let best=-Infinity, choice;
    for (const c of a) {
      let v=-cost(c);
      if (!m || m[1]===77) {
        if (c<56) v=rk(c)===14?10:-value(c);
        else if (c===76) v=2;
      } else {
        const wins=beats(c,m[1]);
        if (wins && !ally) v+=10;
        if (c===56 && (wins && (last || m[1]<56) || ally && last)) v=18;
        else if (c===77) v=ally?-4:-.35;
        else if (ally && (last || m[1]>=56 || rk(m[1])===14) && c<56) v=value(c);
      }
      if (v>best) { best=v; choice=c; }
    }
    return choice;
  }
   
   
  function roll(hands,side,p,trick,called,first,depth,ends=0,dog=null) {
    const n=hands.length, h=hands.map(a=>a.slice());
    let t=trick.slice(), points=0;
    for (let i=0;i<depth;i++) {
      while (t.length<n) {
        const a=h[p], c=first??quick(legal(a,t,called),t,side,p,n);
        first=null; a.splice(a.indexOf(c),1); t.push([p,c]); p=right(n,p);
      }
      p=master(t)[0];
      const last=!h[p].length, v=take(t,p,last,false,j=>side[j]);
      points+=v.pts; ends+=v.ends;
      if (last && t.some(x=>x[1]===56)) points+=side[p]?10:-10;
      if (last) break;
      t=[]; called=-1;
    }
    if (dog) return [points-need[ends],points+sum(dog)-need[ends+dog.filter(bout).length]];
    return points-need[ends];
  }
  const strength=h=>h.reduce((v,c)=>v+(bout(c)?6:0)+(c>=56?1+rk(c)/14:value(c)-.5),0);
  function bidFor(V,level) {
    const {n,h,p,dealer,bid}=V;
    if (level<3) {
       
      const v=strength(h)*n/4+(level===1?rand()*14-1:0), b=v>43 && level>1?3:v>31?2:v>24?1:0;
      return b>bid?b:0;
    }
    const pool=deck.filter(c=>!h.includes(c)), called=n===5?callFor(h):-1;
    let withDog=0, sans=0, contre=0;
    const trials=32;
    for (let i=0;i<trials;i++) {
      shuffle(pool);
      let j=0;
      const hands=range(n).map(k=>k===p?h:pool.slice(j,j+=h.length)), dog=pool.slice(j);
      const side=hands.map((a,k)=>k===p || a.includes(called));
      const [b,s]=roll(hands,side,right(n,dealer),[],called,null,h.length,0,dog);
      const gain=x=>Math.sign(x+.01)*(25+Math.abs(x));
      contre+=gain(b); sans+=gain(s);
      if (bid>=2) continue;
      const full=h.concat(dog), out=drop(full,n);
      hands[p]=full.filter(c=>!out.includes(c));
      withDog+=gain(roll(hands,side,right(n,dealer),[],called,null,h.length)+sum(out));
    }
    if (contre>0 && 6*contre>Math.max(4*sans,2*withDog)) return 4;
    if (bid<3 && sans>0 && 4*sans>2*withDog) return 3;
    return bid>=2 || withDog<=0 ? 0 : withDog>trials*7 || bid ? 2 : 1;
  }
  function callFor(h) {
    const a=calls(h).filter(c=>!h.includes(c));
    return a.sort((x,y)=>h.filter(c=>su(c)===su(y)).length-h.filter(c=>su(c)===su(x)).length)[0]??13;
  }
  function sampler(V) {
    const {n,p,h,taker,shown,trick,past,grips,bid,dog,out,bids}=V;
    const seen=new Set([...h,...out,...shown]), voids=range(n).map(()=>new Set()), cap=range(n).map(()=>76);
    const fixed=new Map(), slots=range(n).map(()=>h.length);
    for (const {t} of [...past,{t:trick}]) {
      const s=lead(t); let top=-1;
      for (const [k,c] of t) {
        seen.add(c);
        if (t===trick) slots[k]--;
        if (c===77) continue;
        if (su(c)!==s) { voids[k].add(s); if (c<56) voids[k].add(4); }
        if (c>=56 && c<top) cap[k]=Math.min(cap[k],top);
        if (c>=56) top=Math.max(top,c);
      }
    }
    for (const g of grips) for (const c of g.cards) fixed.set(c,g.p);
    const pool=deck.filter(c=>!seen.has(c)), seats=range(n).filter(k=>k!==p);
    const buried=out.length?0:dogSize(n)-shown.length;
    slots.push(buried);
    if (buried) seats.push(n);
    const allowed=pool.map(c=>seats.filter(k=>{
      if (fixed.has(c)) return k===fixed.get(c);
      if (k===n) return bid>=3 || plain(c);
      return (!dog.includes(c) || k===taker) && (c===77 || !voids[k].has(su(c)) && c<=cap[k]);
    }));
    const order=range(pool.length).sort((a,b)=>allowed[a].length-allowed[b].length);
     
     
    function sample() {
      const hands=range(n+1).map(()=>[]), left=slots.slice(); hands[p]=h;
      for (const i of order) {
        const c=pool[i]; let total=0,k=-1;
        for (const j of allowed[i]) if (left[j]) {
          const weight=left[j]*(j!==n && bids[j]>0 && (c>=56 || value(c)>2) ? 1.35+.3*bids[j] : 1);
          total+=weight; if (rand()*total<weight) k=j;
        }
        if (k<0) return null;
        hands[k].push(c); left[k]--;
      }
      hands.pop();
      return hands;
    }
    return {sample,pool};
  }
  function search(V,a) {
    const {h,n,p,trick,taker,called,past,partner}=V, {sample,pool}=sampler(V);
    const trumps=pool.filter(c=>c>=56 && c<77), mine=h.filter(c=>c>=56 && c<77);
    const hunt=trumps.includes(56) && mine.length>trumps.length/(n-1)+1;
    const ends=past.reduce((v,x)=>v+take(x.t,x.w,false,false,k=>k===taker || k===partner).ends,0);
    const points=a.map(()=>0);
    let count=0;
    for (let i=0;i<40 && count<9;i++) {
      const hands=sample(); if (!hands) continue;
      const side=hands.map((b,k)=>k===taker || k===partner || partner===-2 && b.includes(called));
      count++;
      for (let j=0;j<a.length;j++) {
        const c=a[j], sign=side[p]?1:-1;
        let v=sign*roll(hands,side,p,trick,past.length?-1:called,c,Math.min(5,h.length),ends);
        if (h.length>5) {
           
          v-=cost(c)*.48;
          if (!trick.length && hunt && c>=56 && c<77) v+=2;
          if (c===56 && trick.length && high(trick)<0 && trick.length===n-1) v+=12;
        }
        points[j]+=v;
      }
    }
    return count?a[points.indexOf(Math.max(...points))]:quick(a,trick,range(n).map(k=>k===taker || k===partner),p,n);
  }
  function choose(S,level) {
    const V=view(S), {phase,h,p,n,taker,partner,trick}=V, a=choices(S);
    if (phase==='bid') return bidFor(V,level);
    if (phase==='call') return callFor(h);
    if (phase==='discard') {
      if (level===3) return drop(h,n);
      const b=shuffle(a.filter(plain)), worth=new Map(b.map(c=>[c,value(c)+(level===1?rand()*4:0)]));
      b.sort((x,y)=>worth.get(y)-worth.get(x));
      return b.concat(a.filter(c=>c>=56)).slice(0,dogSize(n));
    }
    if (phase==='announce') return a.at(-1);
    if (phase==='slam') return +(level===3 && h.every(c=>c>=56 || rk(c)===14) && h.includes(76));
    if (phase!=='play' || a.length===1) return a[0];
    if (level===3) return search(V,a);
    const m=trick.length?master(trick):null, team=k=>k===taker || k===partner;
    const wins=m && team(m[0])!==team(p) ? a.filter(c=>beats(c,m[1])):[];
     
    const price=new Map(a.map(c=>[c,cost(c)+(level===1?rand()*5-(c===56?16:0):0)]));
    return (wins.length?wins:a.slice()).sort((x,y)=>price.get(x)-price.get(y))[0];
  }
   
  const player=Levels.wrap(S=>S.n===3?'tarot3':'tarot',choose,()=>rand(),1);
  return {shuffle,take,attack,deal,choices,move,choose:player,view,sampler,legal,reason,master,mark,score,sec,handful,drops,calls,deck,su,rk,bout,value,sum,need,times,right,dogSize,random:f=>rand=f};
})();
if (typeof module !== 'undefined') module.exports = Tarot;
 
var Tarok = (({su,rk,right,shuffle,bout,deck:full},levels) => {
  const trump=c=>c>=56, king=c=>!trump(c) && rk(c)===14;
  const deck=full.filter(c=>trump(c) || rk(c)>10 || (su(c)%2 ? rk(c)<=4 : rk(c)>=7));
  const strength=c=>su(c)%2 && rk(c)<=4 ? 5-rk(c) : rk(c);
  const value=c=>bout(c)?5:trump(c)?1:Math.max(1,rk(c)-9);
  const points=cards=>Math.round(cards.reduce((v,c)=>v+3*value(c)-2,0)/3);
  const kings=deck.filter(king), trula=[56,76,77], price=[0,10,20,30,40,50,60,70,80];
  const size=b=>b>0 && b<7 ? 3-(b-1)%3 : 0;
  const seats=n=>Array.from({length:n},(_,i)=>i);
  const zero=n=>Array(n).fill(0);
  const next=s=>right(s.n,s.turn);
  function deal(o,dealer=1,cards,rad=zero(o.players),force=false,rand=Math.random) {
    const n=o.players, first=right(n,dealer), hand=seats(n).map(()=>[]), k=24/n;
    let dry;
    do {
      cards=cards || shuffle(deck.slice(),rand);
      for(let j=0,p=first;j<2*n;j++,p=right(n,p))
        hand[p].splice(j<n?0:k,k,...cards.slice(6+j*k,6+(j+1)*k));
      dry=hand.some(h=>!h.some(trump));
      if(dry){force=true; cards=null;}
    } while(dry);
    return {n,o,dealer,first,rad,force,hand,dog:cards.slice(0,6),discard:[],shown:[],past:[],trick:[],
      phase:'bid',turn:n===4?right(n,first):first,bids:Array(n).fill(-2),bid:-1,taker:-1,
      called:-1,partner:-1,known:false,fromDog:false,recovered:false,ann:[],passes:0,doubles:0};
  }
  function bids(s) {
    const rank=p=>(s.first-p+s.n)%s.n;
    const min=s.taker<0?(s.n===4?2:1):s.bid+Number(rank(s.turn)>rank(s.taker));
    const a=price.map((_,b)=>b).filter(b=>b>=min && (s.n===4 || b<=3 || b>=7) && (!s.force || b===8));
    return s.n===4 && s.taker<0 && s.first===s.turn ? [0,...(!s.force?[1]:[]),...a] : [-1,...a];
  }
  function start(s,b,p) {
    s.bid=b; s.taker=p; s.turn=p;
    if(!b){s.phase='play'; s.turn=s.first;}
    else s.phase=b<4 && s.n===4?'call':size(b)?'dog':'announce';
  }
  function auction(s,a) {
    const p=s.turn;
    s.bids[p]=a;
    if(a>=0){
      if(s.n===4 && s.taker<0 && s.first===p) return start(s,a,p);
      s.bid=a; s.taker=p;
    }
    const left=s.bids.filter(b=>b!==-1).length;
    if(!left) return start(s,0,s.first);
    if(left===1 && s.taker>=0) return start(s,s.bid,s.taker);
    do s.turn=next(s); while(s.bids[s.turn]===-1);
  }
  const team=(s,p)=>p===s.taker || p===s.partner;
  const packets=s=>Array.from({length:6/size(s.bid)},(_,i)=>s.dog.slice(i*size(s.bid),(i+1)*size(s.bid)));
  const drops=h=>h.filter(c=>value(c)<5);
   
  function announcements(s) {
    const h=s.hand[s.turn], a=[0], done=k=>s.ann.some(x=>x.k===k);
    if(size(s.bid) && !done(5)) {
      if(!done(1)) a.push(1);
      if(!done(2)) a.push(2);
      if(!done(3) && h.includes(56)) a.push(3);
      if(!done(4) && s.turn!==s.taker && h.includes(s.called)) a.push(4);
      if(s.turn===s.taker) a.push(5);
    }
    if(!done(5) && (s.doubles===0 && s.turn!==s.taker && !h.includes(s.called) ||
        s.doubles===1 && (s.turn===s.taker || h.includes(s.called)))) a.push(6);
    return a;
  }
  function announce(s,k) {
    if(k){
      if(k===6) s.doubles++;
      else {
        if(k===5){s.ann=[];s.doubles=0;}
        s.ann.push({p:s.turn,k});
      }
      if(k===4) s.known=true;
      s.passes=0;
      if(k!==6 && announcements(s).length>1) return;
    } else {
      s.passes++;
      if(s.passes>=s.n){
        s.phase='play'; s.turn=size(s.bid)?s.first:s.taker;
        return;
      }
    }
    s.turn=next(s);
  }
  function winner(t) {
    if(trula.every(c=>t.some(x=>x[1]===c))) return t.find(x=>x[1]===56)[0];
    return t.reduce((best,x)=>su(x[1])===su(best[1])?strength(x[1])>strength(best[1])?x:best:trump(x[1])?x:best)[0];
  }
  function legal(s) {
    const t=s.trick,p=s.turn,h=s.hand[p];
    let a=h;
    if(t.length){
      a=h.filter(c=>su(c)===su(t[0][1]));
      if(!a.length) a=h.filter(trump);
      if(!a.length) a=h;
    }
    if(s.bid===0 || s.bid===7){
      const higher=a.filter(c=>winner([...t,[p,c]])===p);
      if(higher.length) a=higher;
      if(a.length>1) a=a.filter(c=>c!==56);
    } else {
      for(const x of s.ann) if(x.p===p && (x.k===3 || x.k===4) && a.length>1)
        a=a.filter(c=>c!==(x.k===3?56:s.called));
    }
    return a;
  }
  const round=x=>Math.round(x/5)*5;
  function klop(counts,empty,unit) {
    const special=empty.some(Boolean) || counts.some(c=>c>35);
    return counts.map((c,p)=>!special?-round(c):empty[p]?unit:c>35?-unit:0);
  }
  function base(b,pts,exact=false) {
    if(b>=7) return (b===7?pts===0:pts>=36)?price[b]:-price[b];
    return (pts>=36?1:-1)*(price[b]+(exact?Math.abs(pts-35):round(Math.abs(pts-35))));
  }
  function score(s) {
    const {n,bid:b,taker,partner,called,past,rad,o}=s, ids=seats(n);
    const piles=ids.map(()=>[]), tricks=zero(n), scores=zero(n), circles=rad.slice(), extras=[];
    let mond=-1;
    for(const {t,w,gift} of past){
      const cards=t.map(x=>x[1]);
      piles[w].push(...cards,...gift); tricks[w]++;
      if(cards.includes(77) && cards.includes(76)) mond=t.find(x=>x[1]===76)[0];
    }
    let pts=0,win=false,unit=0,game=0,sweep=false;
    const counts=piles.map(points);
    if(!b){
      const gains=klop(counts,tricks.map(x=>!x),o.smallKlop?35:70);
      for(const p of ids){
        scores[p]=gains[p]*(rad[p]?2:1);
        if(rad[p] && gains[p]>0) circles[p]--;
      }
    } else {
      const ours=p=>team(s,p), won=ids.filter(ours).flatMap(p=>piles[p]).concat(s.discard);
      pts=b===7?tricks[taker]:points(won);
      game=base(b,pts,o.exact)*2**s.doubles;
      win=game>0;
      if(size(b)){
        const sign=p=>ours(p)?1:-1, last=past.at(-1), all=past.every(x=>ours(x.w)), none=past.every(x=>!ours(x.w));
        const declared=k=>s.ann.find(x=>x.k===k);
        sweep=!!declared(5) || all || none;
        if(sweep) {
          win=all; game=(win?1:-1)*(declared(5)?500:250);
        } else {
          const lost=ids.filter(p=>!ours(p)).flatMap(p=>piles[p]);
          if(!s.recovered) lost.push(...s.dog);
          for(const [k,set] of [[1,trula],[2,kings]]){
            const x=declared(k), outcome=set.every(c=>won.includes(c))?1:set.every(c=>lost.includes(c))?-1:0;
            const v=x?(outcome===sign(x.p)?outcome:-sign(x.p))*20:outcome*10;
            if(v) extras.push([k,v]);
          }
          for(const [k,c,val] of [[3,56,25],[4,called,10]]){
            const x=declared(k), played=last.t.find(pair=>pair[1]===c);
            if(!x && !played) continue;
            const p=x?x.p:played[0], ok=played && (k===3?last.w===p:ours(last.w)===ours(p));
            extras.push([k,sign(p)*(ok?1:-1)*val*(x?2:1)]);
          }
        }
        if(s.dog.includes(76) && !s.recovered) mond=taker;
      }
      unit=(game+extras.reduce((v,x)=>v+x[1],0))*(rad[taker]?2:1);
      if(win && rad[taker]) circles[taker]--;
      scores[taker]=unit;
      if(partner>=0) scores[partner]=unit;
    }
    if(!size(b) && !(b===8 && n===4)) mond=-1;
    if(mond>=0) scores[mond]-=n===3?21:20;
    if(!b || b>=7 || sweep || b===6 && o.early) circles.forEach((v,p)=>circles[p]=v+1);
    return {scores,circles,pts,counts,unit,win,game,extras,mond,sweep};
  }
  function play(s,c){
    const p=s.turn;
    s.hand[p].splice(s.hand[p].indexOf(c),1);
    s.trick.push([p,c]);
    if(c===s.called) s.known=true;
    if(s.trick.length<s.n){s.turn=next(s);return;}
    const w=winner(s.trick), gift=[];
    if(!s.bid && s.dog.length) gift.push(s.dog.shift());
    if(s.fromDog && s.trick.some(x=>x[1]===s.called)){
      s.recovered=w===s.taker;
      gift.push(...s.dog);
    }
    s.past.push({w,t:s.trick,gift});
    s.turn=w;s.phase='collect';
  }
  function choices(s){
    switch(s.phase){
      case 'bid':return bids(s);
      case 'call':return kings;
      case 'dog':return packets(s).map((_,i)=>i);
      case 'discard':return drops(s.hand[s.turn]);
      case 'announce':return announcements(s);
      case 'play':return legal(s);
      case 'collect':return [0];
      default:return [];
    }
  }
  function move(s,a){
    const h=s.hand[s.turn];
    if(s.phase==='discard'){
      if(!Array.isArray(a) || new Set(a).size!==size(s.bid) || a.length!==size(s.bid) ||
          a.some(c=>!h.includes(c) || value(c)===5)) throw Error('Invalid discard');
    } else if(!choices(s).includes(a)) throw Error('Invalid action '+s.phase);
    switch(s.phase){
      case 'bid':return auction(s,a);
      case 'call':{
        s.called=a;
        const p=s.hand.findIndex(hand=>hand.includes(a));
        s.partner=p===s.taker?-1:p; s.known=p<0; s.phase='dog';return;
      }
      case 'dog':{
        const picked=s.dog.splice(a*size(s.bid),size(s.bid));
        s.fromDog=picked.includes(s.called);h.push(...picked);s.phase='discard';return;
      }
      case 'discard':
        s.discard=a.slice();s.shown=a.filter(trump);
        s.hand[s.turn]=h.filter(c=>!a.includes(c)); s.phase='announce';return;
      case 'announce':return announce(s,a);
      case 'play':return play(s,a);
      case 'collect':
        if(!h.length || s.bid===7 && s.taker===s.turn){
          s.result=score(s);s.phase='end';s.known=true;
        } else {s.trick=[];s.phase='play';}
        return;
    }
  }
   
  function view(s){
    const {n,turn:p,phase,bid,called,taker,known,ann,past,trick,shown,doubles}=s;
    const hand=s.hand[p].slice();
    const partner=known?s.partner:hand.includes(called)?(p===taker?-1:p):null;
     
    const aside=size(bid) && (phase==='announce' || phase==='play') ?
      s.dog.concat(p===taker?s.discard:shown) : [];
    return {n,p,phase,bid,called,taker,partner,hand,ann,past,trick,aside,doubles,
      a:choices(s).slice(),groups:phase==='dog'?packets(s):[]};
  }
  function decide(v,level,rand){
    const {p,n,bid,phase,a,hand:h,trick:t,called,taker,partner,past,groups}=v;
    const pick=list=>list[Math.floor(rand()*list.length)];
    const count=f=>h.filter(f).length;
    const length=c=>count(x=>su(x)===su(c));
    const top=(list,f)=>list.reduce((x,y)=>f(y)>f(x)?y:x);
    const hard=level===3, easy=level===1;
    const force=count(trump)+count(c=>c>=72)*.85+count(king)*.85+count(c=>c===77)*.65;
    const power=force-(n===3?3.4:0);
    if(phase==='bid'){
      const pass=a.includes(-1)?-1:0;
      if(easy && rand()<.38) return pass;
      if(a.includes(7) && count(trump)<=2 && !h.some(c=>c>=68 || king(c) || !trump(c) && rk(c)>=12 && length(c)<3)) return 7;
      const best=power>12?8:power>=10.8?6:power>=10?5:power>=9.3?4:power>=8.4?3:power>=7?2:power>=5.6?1:0;
      const limit=easy && rand()<.35?Math.max(2,best+1):best;
      const choices=a.filter(x=>x>0 && x<=limit && x!==7);
      if(!choices.length) return pass;
      if(easy) return pick(choices);
      if(!hard) return choices[0];
      if(n===4 && best===4 && choices.includes(3)) return 3;
      return choices.at(-1);
    }
    if(phase==='call'){
      const other=a.filter(c=>!h.includes(c));
      if(easy) return pick(other.length?other:a);
      return top(a,c=>(h.includes(c)?-50:0)+length(c));
    }
    if(phase==='dog') return easy?pick(a):top(a,i=>groups[i].reduce((x,c)=>x+value(c)+(trump(c)?2+rk(c)/5:0)+
      (hard && c===76?12:0)+(c===called?5:0),0));
    if(phase==='discard'){
      const cost=c=>value(c)*3+(length(c)===1?4:0)-(trump(c)?(hard?15+rk(c):4):0);
      return (easy?shuffle(a,rand):a.sort((x,y)=>cost(y)-cost(x))).slice(0,size(bid));
    }
    if(phase==='announce'){
      if(!hard) return 0;
      if(a.includes(1) && count(bout)===3 && power>=9) return 1;
      if(a.includes(2) && count(king)===4 && power>=9) return 2;
      if(a.includes(3) && power>=11 && count(trump)>=7) return 3;
      if(a.includes(6) && power>=11 && !v.doubles && bid!==7) return 6;
      return 0;
    }
    if(phase!=='play' || a.length<2 || easy && rand()<.55) return pick(a);
    const negative=!bid || bid===7 && p===taker;
    const wins=c=>winner([...t,[p,c]])===p;
    const weight=c=>trump(c)?30+rk(c):strength(c);
    if(negative){
      if(!t.length) return top(a,c=>-weight(c));
      const lose=a.filter(c=>!wins(c));
      return lose.length?top(lose,c=>weight(c)+value(c)):top(a,c=>-weight(c));
    }
    if(!hard) return top(a,c=>(wins(c)?60:0)-weight(c));
    const ally=q=>q===p || (partner==null ? n===3 || called<0 ?
      q!==taker && p!==taker:false : (p===taker || p===partner)===(q===taker || q===partner));
    if(bid===7) return top(a,c=>-weight(c));
    const played=past.flatMap(x=>x.t.map(y=>y[1])).concat(v.aside,t.map(y=>y[1]));
    const out=deck.filter(c=>!played.includes(c) && !h.includes(c));
    const high=c=>!out.some(x=>su(c)===su(x) && strength(x)>strength(c));
    const unsafeMond=c=>c===76 && out.includes(77);
    const voidIn=(q,suit)=>past.some(({t})=>su(t[0][1])===suit && t.some(([k,c])=>k===q && su(c)!==suit));
    if(!t.length){
      if(a.includes(77) && out.includes(76)) return 77;
      const canCut=c=>seats(n).some(q=>!ally(q) && voidIn(q,su(c)) && !voidIn(q,4));
      return top(a,c=>trump(c)?(high(c)?16:0)+(count(trump)>4?6:-5)-value(c)-(unsafeMond(c)?30:0):
        (king(c)?30:high(c)?15:0)+(called>=0 && su(c)===su(called) && p===taker?12:0)
        -length(c)-value(c)-(canCut(c)?value(c)*6:0));
    }
    const last=t.length===n-1, leader=winner(t), friend=ally(leader), winning=a.filter(wins);
    const master=t.find(([q])=>q===leader)[1];
    const caught=c=>c===76 && t.some(([,x])=>x===77);
    const cheap=c=>-value(c)*10-weight(c)*.2-(caught(c)?90:0);
    if(friend && (last || master===77))
      return top(a,c=>value(c)*10-weight(c)/10-(caught(c)?90:0));
    if(!winning.length || friend) return top(a,cheap);
     
    if(last) return top(winning,c=>value(c)*1.5-weight(c)*.45);
    const rich=t.some(([,c])=>value(c)>=4);
    return top(winning,c=>(high(c)?18+value(c):0)+(rich?weight(c)*.5:-weight(c)*.2)
      -(unsafeMond(c)?40:0)-(c===56 && !high(c)?30:0));
  }
  function choose(s,level=3,rand=Math.random){return decide(view(s),levels.gear('tarok',level,rand),rand);}
  return {deck,king,trula,kings,value,points,base,size,price,deal,view,choices,move,legal,choose,score,packets,winner,klop,su,rk,right,shuffle,strength};
})(typeof Tarot==='undefined'?require('./tarot-rules.js'):Tarot,typeof Levels==='undefined'?require('./levels.js'):Levels);
if(typeof module==='object') module.exports=Tarok;
(() => {
  const $=id=>document.getElementById(id), cfg=JSON.parse($('cfg').textContent), T=cfg.t, R=Tarok, pack=cfg.decks[0];
  const board=$('board'), KEY='solicards-tarok-'+Soli.edition, RKEY=KEY+'-rules', OPTS=cfg.options;
  const day=location.search.includes('daily')?Soli.dealDate():'', slot=KEY+(day?'-daily':'');
  Soli.watchStatus(board);
  const read=(k,d)=>{ try { return JSON.parse(Soli.store.getItem(k))??d; } catch { return d; } };
  const write=(k,v)=>{ try { Soli.store.setItem(k,JSON.stringify(v)); } catch {} };
  const defaults=Object.fromEntries(OPTS.map(o=>[o.id,o.def]));
  const rules={...defaults,...read(RKEY,{})};
  const root=document.documentElement, look={table:'green',back:'red',cards:'classic',...read('solicards-look',{})};
  const suits=['♠︎','♥︎','♣︎','♦︎'], {su,rk}=R;
  const roman='I II III IIII V VI VII VIII IX X XI XII XIII XIV XV XVI XVII XVIII XIX XX XXI'.split(' ');
  const short=c=>c===77?'Škis':c>=56?roman[c-56]:pack.ranks[rk(c)-1]+' '+suits[su(c)];
  const label=c=>c===77?'Škis':c>=56?T.trumpName+' '+rk(c):pack.ranks[rk(c)-1]+' · '+pack.suits[su(c)];
  const signed=x=>x>0?'+'+x:String(x).replace('-','−');
  const button=(a,t,off=false)=>'<button data-a="'+a+'"'+(off?' disabled':'')+'>'+t+'</button>';
  const saved=read(slot,{}), arrived=Soli.arrivals(), end=$('end'), players=CardReview.seats(cfg,4,render);
  const names=()=>players.names, seat=p=>names()[p];
  let S=saved.day===day?saved.S:null, totals=saved.totals, round=saved.round, level=day?2:read(KEY+'-opt',2);
  let picks=[],timer,reveal=null,selection=null;
  end.classList.add('tarotEnd','tarokEnd');
  function card(c,cls='',attrs=''){
    const x=c??78;
    return '<span class="card '+(c==null?'':'up ')+cls+'" '+attrs+
      (c==null?' aria-hidden="true"':' aria-label="'+label(c)+'"')+'><i class="'+(c==null?'back':'face')+
      '" style="--r:'+x%20+';--s:'+Math.floor(x/20)+'"></i></span>';
  }
  const row=(a,show=c=>card(c))=>'<div class="row" style="--gaps:'+Math.max(1,a.length-1)+'">'+a.map(show).join('')+'</div>';
  const low=matchMedia('(min-width:761px) and (min-height:501px) and (max-height:959px)');
  low.addEventListener('change',()=>render());
  function hand(){
    if(S.result && !S.hand[0].length) return '';
    const order=c=>[0,1,3,4,2][su(c)]*30-R.strength(c);
    const h=S.hand[0].slice().sort((a,b)=>order(a)-order(b)), cut=low.matches||h.length<7?h.length:Math.ceil(h.length/2);
    const legal=!S.turn && !reveal && ['play','discard'].includes(S.phase)?R.choices(S):null;
    const news=arrived(h);
    const mine=c=>{
      const sel=picks.includes(c), active=legal && legal.includes(c) && (sel || S.phase==='play' || picks.length<R.size(S.bid));
      return card(c,(legal?'mine ':'')+(sel?'sel':legal&&!active?'no':'')+(news.has(c)?' drawn':''),
        'data-c="'+c+'"'+(active?' role="button" tabindex="0"':''));
    };
    return '<div class="hand" style="--most:'+Math.max(1,cut-1)+'">'+row(h.slice(0,cut),mine)+(h.length>cut?row(h.slice(cut),mine):'')+'</div>';
  }
  const bidName=b=>b<0?T.skipBid:T.bids[b];
  const bonus=k=>T.bonuses[k===6 && S.doubles?7:k];
   
  function heap(p){
    if(!['play','collect'].includes(S.phase) && !S.result) return '';
    const past=S.phase==='play' ? S.past : S.past.slice(0,-1), n=past.filter(v=>v.w===p).length;
    return n ? '<span class="heap" aria-hidden="true">'+card().repeat(Math.min(4,Math.ceil(n/3)+1))+'</span>' : '';
  }
  function seats(){
    return '<div class="seats">'+names().slice(1).map((name,i)=>{
      const p=i+1, say=S.phase==='bid' && S.bids[p]!==-2?bidName(S.bids[p]):'';
      return '<div><div class="backs" style="--n:'+Math.max(1,S.hand[p].length-1)+'">'+card().repeat(S.hand[p].length)+heap(p)+'</div><span class="tag '+
        (S.turn===p?'on':'')+'">'+name+'</span><div>'+say+'</div></div>';
    }).join('')+'</div>';
  }
  function contract(){
    const {called,taker,partner,known}=S;
    let t=bidName(S.bid)+(S.bid?' · '+seat(taker):'');
    if(called>=0) t+=' · '+short(called)+(known?partner<0?' ('+T.alone+')':' + '+seat(partner):
      S.hand[0].includes(called)?' ('+(taker?T.partnerHere:T.alone)+')':'');
    return t+(S.doubles?' × '+2**S.doubles:'');
  }
  function status(){
    if(S.phase==='bid') return T.dealLabel+' '+(round+1)+' / '+S.o.deals+' · <b>'+(S.force?T.forced:T.bidTitle)+'</b>';
    if(S.result) return '<b>'+contract()+'</b>'+(S.bid===7?T.soloGoal:'');
    const list=S.ann.map(x=>seat(x.p)+' · '+bonus(x.k));
    return '<b>'+contract()+'</b> '+(list.join(' / ') || (!S.bid?T.klopGoal:S.bid===7?T.soloGoal:T.winTarget));
  }
  const title=t=>'<strong>'+t+'</strong>';
  const controls=s=>'<div class="tk-actions">'+s+'</div>';
  function table(){
    const {phase:f,turn:p,n}=S, a=R.choices(S);
    if(reveal) return title(reveal.group?seat(p)+' · '+T.takeGroup:T.exposed)+row(reveal.cards)+button(0,T.done);
    if(f==='dog'){
      const groups=R.packets(S);
      return title(p?seat(p)+' · '+T.talon:T.pickGroup)+'<div class="tk-packets">'+groups.map((g,i)=>
        '<button aria-label="'+T.takeGroup+' '+(i+1)+' · '+g.map(label).join(', ')+'" data-a="'+i+'"'+(p?' disabled':'')+'>'+g.map(c=>card(c)).join('')+'</button>').join('')+'</div>';
    }
    if(f==='play' || f==='collect' || S.result){
      const xy=n===4?[[61,96],[12,50],[39,4],[88,50]]:[[50,96],[17,4],[83,4]];
      return S.trick.map(([k,c])=>{
        const [x,y]=xy[k];
        return '<div class="played" style="left:'+x+'%;top:'+y+'%;translate:-'+x+'% -'+y+'%">'+card(c,k===p && f!=='play'?'sel-win':'','data-c="'+c+'" data-by="'+k+'"')+'</div>';
      }).join('');
    }
    if(p) return title(seat(p)+' · '+({bid:T.bidTitle,call:T.friendKing,discard:T.bury,announce:T.annTitle}[f]))+row(Array(6).fill(null));
    if(f==='bid'){
      const bids=a.filter(b=>b>=0), suggestion=R.choose(S);
      if(!bids.length) return title(T.bidHelp[5])+controls(button(-1,T.skipBid));
      const b=selection??(suggestion>=0?suggestion:bids[0]);
      const info=R.size(b)?T.bidHelp[b<4 && n===4?1:2][R.size(b)-1]:T.bidHelp[b===0?0:b===7?3:4];
      return '<div class="tk-info">'+info+'</div>'+controls('<select id="tk-bid" aria-label="'+T.bidTitle+'">'+
        bids.map(v=>'<option value="'+v+'"'+(v===b?' selected':'')+'>'+bidName(v)+(v?' · '+R.price[v]:'')+'</option>').join('')+
        '</select>'+button(b,T.placeBid)+(a.includes(-1)?button(-1,T.skipBid):''));
    }
    if(f==='call') return title(T.callCard)+controls(a.map(c=>button(c,suits[su(c)]+' '+pack.suits[su(c)]+(S.hand[0].includes(c)?' ('+T.alone+')':''))).join(''));
    if(f==='discard') return title(T.buryHelp)+controls(button(0,T.bury+' '+picks.length+' / '+R.size(S.bid),picks.length!==R.size(S.bid)));
    if(f==='announce'){
      const options=a.slice(1);
      const b=selection??options[0];
      return title(T.annTitle)+controls((options.length?'<select id="tk-bid" aria-label="'+T.annTitle+'">'+
        options.map(k=>'<option value="'+k+'"'+(k===b?' selected':'')+'>'+bonus(k)+'</option>').join('')+'</select>'+button(b,T.declare):'')+
        button(0,S.ann.some(x=>x.p===0) || S.doubles?T.noMore:bonus(0)));
    }
    return '';
  }
  function prompt(){
    if(reveal || S.result) return '';
    if(S.phase==='collect'){
      const gifts=S.past.at(-1).gift;
      return T.winsTrick+' · '+seat(S.turn)+(gifts.length?' + '+gifts.map(short).join(', '):'');
    }
    if(S.turn) return S.phase==='play'?seat(S.turn)+'…':'';
    if(S.phase==='play'){
      if(!S.trick.length) return T.firstLead;
      const lead=su(S.trick[0][1]), legal=R.choices(S);
      const mustWin=(!S.bid || S.bid===7) && legal.every(c=>R.winner([...S.trick,[0,c]])===0);
      const action=mustWin?T.beat:su(legal[0])===lead?(lead===4?T.mustTrump:T.follow+' '+suits[lead]):
        legal[0]>=56?T.mustTrump:T.free;
      return T.moveNow+' · '+action;
    }
    if(S.phase==='bid'){
      const b=R.choose(S);
      return T.bidNow+' · '+T.adviceBid+' · '+bidName(b);
    }
    return '';
  }
  function render(){
    players.resize(S.n);
    board.dataset.phase=S.phase;
    board.innerHTML=seats()+'<div class="contract">'+status()+'</div><div class="center">'+table()+'</div><div class="prompt" data-spoken>'+prompt()+'</div>'+heap(0)+hand();
    const places=[board.querySelector('.hand'),...board.querySelectorAll('.seats>div')];
    places.forEach((e,p)=>e?.classList.toggle('active',p===S.turn && !S.result));
    CardReview.light(places);
    $('scoreline').innerHTML=names().map((n,i)=>'<span>'+n+' <b>'+totals[i]+'</b>'+(S.rad[i]?' ○'+S.rad[i]:'')+'</span>').join('');
    $('hint').disabled=!!(S.turn || reveal || S.result || S.phase==='collect');
    board.dataset.turn=$('hint').disabled?'':'me';
    Computer.free(!$('hint').disabled || !!S.result || !!reveal,!$('hint').disabled);
    if($('tk-bid')) $('tk-bid').onchange=e=>{selection=Number(e.target.value);render();$('tk-bid').focus({preventScroll:true});};
  }
  function finish(){
    if(day) Soli.finish('tarok',day);
    const r=S.result, over=round+1===S.o.deals, best=Math.max(...totals), tie=totals.filter(x=>x===best).length>1;
    const byTotal=over && (S.o.deals>1 || !S.bid), ours=S.taker===0 || S.partner===0;
    const won=byTotal?totals[0]===best && !tie:S.bid?ours===r.win:r.scores[0]>0;
    const tricks=p=>S.past.filter(x=>x.w===p).length;
    const count=r.sweep?bonus(5)+' '+(tricks(S.taker)+tricks(S.partner))+' / '+S.past.length:
      S.bid===7?T.trickCount+' '+r.pts:T.scoreCards+' '+r.pts+' / 70 · '+T.winTarget;
    const outcome=S.bid?count+' · '+(r.win?T.made:T.failed):
      T.trickCount+' '+tricks(0)+' · '+T.scoreCards+' '+r.counts[0]+' · '+signed(r.scores[0]);
    const leaders=names().filter((_,p)=>totals[p]===best).join(' + ');
    const result=byTotal?T.highScore+' · '+leaders+' '+signed(best):'';
    $('endh').textContent=byTotal?totals[0]!==best?T.lost:tie?T.draw:T.won:
      !S.bid?T.bids[0]:won?T.handWon:T.handLost;
    const stake=r.sweep?r.game:Math.sign(r.game)*R.price[S.bid];
    const margin=r.game/2**S.doubles-stake;
    let sum=(r.sweep?bonus(5):bidName(S.bid))+' '+signed(stake);
    if(margin) sum+=' · '+T.margin+' '+signed(margin);
    if(S.doubles && !r.sweep) sum='('+sum+') × '+2**S.doubles;
    for(const [k,v] of r.extras) sum+=' · '+bonus(k)+' '+signed(v);
    if(S.rad[S.taker]) sum='('+sum+') × 2';
    if(margin || S.doubles && !r.sweep || r.extras.length || S.rad[S.taker]) sum+=' = '+signed(r.unit);
    $('endb').innerHTML=(result?'<p>'+result+'</p>':'')+'<p>'+contract()+' · '+outcome+'</p>'+
      (S.bid?'<div>'+sum+'</div>':'')+
      (r.mond>=0?'<div>Mond · '+seat(r.mond)+' −'+(S.n===3?21:20)+'</div>':'')+
      '<table><thead><tr><th></th>'+(S.bid?'':'<th>'+T.scoreCards+'</th>')+'<th>'+T.dealLabel+'</th><th>'+T.roundEnd+'</th><th>'+T.running+'</th></tr></thead><tbody>'+
      names().map((name,p)=>'<tr><th>'+name+'</th>'+(S.bid?'':'<td>'+r.counts[p]+'</td>')+'<td>'+signed(r.scores[p])+'</td><td>'+r.circles[p]+'</td><td>'+signed(totals[p])+'</td></tr>').join('')+'</tbody></table>'+
      (over && round && r.circles.some(Boolean)?'<div>'+T.finalCost+' · −100 × ○</div>':'');
    $('endgo').textContent=over?T.again:T.next;
    $('endgo').onclick=()=>{end.hidden=true;if(day) location.assign(location.pathname);else if(over) fresh();else {round++;next();}};
    const face=c=>CardReview.mini(c%20,Math.floor(c/20),label(c));
    end.style.setProperty('--cols',20);
    end.style.setProperty('--ratio',1.7);
    $('endb').innerHTML+=CardReview.tricks(S.past.map(({t,w})=>({trick:t,winner:w})),names(),face,
      (_,i)=>S.past[i].gift.length?(S.bid?T.kingGift:' + '+S.past[i].gift.map(short).join(' ')):'',true,true);
    if(R.size(S.bid)) $('endb').innerHTML+=CardReview.rows([S.discard,S.dog],[T.buried,S.fromDog?T.kingGift:T.talon],face);
    CardReview.show(T,result || outcome,won);
  }
  function next(){
    arrived([]);EndShow.reset();Computer.reset();Computer.forget();
    S=R.deal(S.o,R.right(S.n,S.dealer),null,S.result.circles,totals.some((v,i)=>!v && S.result.scores[i]!==0));
    update();
  }
  function fresh(){
    arrived([]);EndShow.reset();Computer.reset();Computer.forget();
    const o=day?{...defaults,deals:1}:{...rules};
    totals=Array(o.players).fill(0);round=0;reveal=null;
    let seed=day?Date.parse(day)/86400000:0;
    const rand=day?()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296):Math.random;
    S=R.deal(o,1,null,undefined,false,rand);
    if(day) S.seed=seed;
    update();
  }
  const place=p=>p ? board.querySelectorAll('.seats .backs')[p-1] : board.querySelector('.hand');
  function play(a){
    const from=S.turn && Travel.spot(place(S.turn)), winner=S.phase==='collect' ? S.turn : -1;
    if(reveal) reveal=null;
    else {
      const phase=S.phase;
      if(!S.turn && phase!=='collect') {Soli.played();S.begun=true;}
      if(phase==='dog' && S.turn) reveal={group:true,cards:R.packets(S)[a]};
      R.move(S,a);
      if(phase==='discard' && S.shown.length) reveal={cards:S.shown};
      if(S.result) totals=totals.map((v,p)=>v+S.result.scores[p]-(round && round+1===S.o.deals?100*S.result.circles[p]:0));
    }
    Travel.draw(update,{from:()=>from,to:()=>winner>=0 && Travel.spot(place(winner),40)});
  }
  function opponent(){
    const rand=day?()=>((S.seed=(Math.imul(S.seed,1664525)+1013904223)>>>0)/4294967296):Math.random;
    play(R.choose(S,level,rand));
  }
  function update(){
    clearTimeout(timer);picks=[];selection=null;
    write(slot,{S,round,totals,reveal,day});
    render();
    if(S.result) return finish();
    if(reveal) return;
    if(S.phase==='collect') timer=setTimeout(()=>play(0),1140);
    else if(S.turn) timer=Computer.schedule(opponent,S.phase==='dog'?2000:620);
  }
  let hold=0;
  function tap(e) {
    const b=e.target.closest('[data-a]'), c=e.target.closest('.mine:not(.no)');
    if (b && !b.disabled) {
      if (e.detail && e.timeStamp<hold) return;
      if (e.detail) hold=e.timeStamp+400;
      return play(!reveal && S.phase==='discard'?picks:Number(b.dataset.a));
    }
    if (!c) return;
    const v=Number(c.dataset.c);
    if (S.phase==='play') return play(v);
    picks=picks.includes(v)?picks.filter(x=>x!==v):[...picks,v]; render();
    board.querySelector('[data-c="'+v+'"]').focus({preventScroll:true});
  }
  board.onclick=tap;
  board.onkeydown=e=>{ if (e.target.matches('.mine') && ['Enter',' '].includes(e.key)) { e.preventDefault(); tap(e); } };
  $('hint').onclick=()=>{
    const a=R.choose(S,3);
    if($('tk-bid') && (a>0 || a===0 && S.phase==='bid')){selection=a;render();}
    if (Array.isArray(a)) { picks=a; return render(); }
    const el=board.querySelector(S.phase==='play'?'[data-c="'+a+'"]':'[data-a="'+a+'"]');
    if (el) { el.classList.add('suggest'); el.focus(); setTimeout(()=>el.classList.remove('suggest'),1700); }
  };
  $('new').onclick=()=>CardReview.confirmNew(T, !(S.result && round+1===S.o.deals) && (round || S.begun), () => fresh());
  $('opt').value=level; $('opt').onchange=e=>write(KEY+'-opt',level=Number(e.target.value));
  const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
  const panel = $('rulesBox');
  if (panel) {
    const fill = () => { panel.innerHTML = `<h2>${esc(T.rules)}</h2>${OPTS.map((o) => (o.values ? `<label class="opt"><span>${esc(o.label)}${o.note ? `<small>${esc(o.note)}</small>` : ''}</span><select data-o="${o.id}">${o.values.map((v, i) => `<option value="${v}"${String(rules[o.id]) === String(v) ? ' selected' : ''}>${esc(o.names?.[i] ?? v)}</option>`).join('')}</select></label>` : `<label class="opt"><input type="checkbox" data-o="${o.id}"${rules[o.id] ? ' checked' : ''}> <span>${esc(o.label)}${o.note ? `<small>${esc(o.note)}</small>` : ''}</span></label>`)).join('')}<p class="credit">${pack.credit}</p><p class="note">${esc(T.rulesNote)}</p><button type="button" class="done">${esc(T.done)}</button>`; };
    $('rules').onclick = () => { fill(); panel.showModal(); };
    panel.addEventListener('click', (ev) => { if (ev.target === panel || ev.target.closest('.done')) panel.close(); });
    panel.addEventListener('change', (ev) => { const o = ev.target.dataset.o; if (!o) return; rules[o] = ev.target.type === 'checkbox' ? ev.target.checked : Number(ev.target.value); try { Soli.store.setItem(RKEY, JSON.stringify(rules)); } catch {   } });
  }
  const paint = () => { for (const k in look) root.dataset[k] = look[k]; }; paint();
  Soli.peek(board, () => true);
  const sty = $('sty');
  sty.innerHTML = Object.entries({ table: ['green', 'blue', 'wine', 'night'] }).map(([k, v]) => `<div data-row="${k}">${v.map((x) => `<button type="button" class="sw sw-${k}" data-k="${k}" data-v="${x}" aria-label="${T.styles[k]} · ${T.styles[x]}"></button>`).join('')}</div>`).join('');
  sty.onclick = (ev) => { const b = ev.target.closest('button'); if (!b) { if (ev.target === sty) sty.close(); return; } look[b.dataset.k] = b.dataset.v; try { Soli.store.setItem('solicards-look', JSON.stringify(look)); } catch {   } paint(); };
  $('style').onclick = () => sty.showModal();

  sty.classList.add('tarotStyle'); Soli.ownPrint(true);
  if($('printHand')) $('printHand').onclick=()=>window.print();
  $('opt').disabled=!!day;
  const resume=()=>location.assign(location.pathname);
  $('day').setAttribute('aria-pressed',String(!!day));
  $('day').onclick=()=>day===Soli.dealDate()?resume():location.assign('?daily');
  if(day){ $('new').onclick=resume; $('new').textContent=T.again=T.keep; }
  Soli.challenge(T,null,()=>({started:!!(S?.begun || round),resume:read(KEY,{})?.S?.begun?resume:null}))(day);
  Computer.undo(()=>({S,round,totals}),was=>{
    Computer.cancel(timer); clearTimeout(timer);
    arrived([]); EndShow.reset(); $('end').hidden=true; board.closest('.desk').inert=false;
    reveal=null; ({S,round,totals}=was); update();
  });
  if(S){reveal=saved.reveal;update();}else fresh();
})();
