 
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
var Tongits = (() => {
  const rank = c => c % 13, suit = c => Math.floor(c/13);
  const points = c => Math.min(10, rank(c)+1);
  const sum = cards => cards.reduce((n,c)=>n+points(c),0);
  const sorted = cards => cards.slice().sort((a,b)=>a-b);
  const pack = Array.from({length:52},(_,i)=>i);
  const seats = [0,1,2], next = (s,p) => (p+(s.rules.left ? 2 : 1))%3;
  const opened = (s,p) => s.table.some(m=>m.p===p);
  const canCall = s => s.phase==='take' && opened(s,s.turn) && !s.blocked[s.turn];
  const four = cards => cards.length===4 && cards.every(c=>rank(c)===rank(cards[0]));
  function group(cards) {
    if (cards.length<3 || new Set(cards).size!==cards.length) return false;
    const a=sorted(cards);
    return a.every(c=>rank(c)===rank(a[0])) ||
      (suit(a[0])===suit(a.at(-1)) && a.at(-1)-a[0]===a.length-1);
  }
  function groups(cards) {
    const out=[], ranks=[], a=sorted(cards);
    for(let i=0;i<a.length;i++){
      const c=a[i], set=((o$,k$,v$)=>o$[k$] || (o$[k$]=v$()))(ranks,rank(c),()=>([]));
      set.push(c);
      if(set.length===3) out.push(set.slice());
      if(set.length===4) {
        out.push(set);
        for(let j=0;j<3;j++) out.push(set.filter((_,k)=>k!==j));
      }
      for(let j=i+1;j<a.length && a[j]===c+j-i && suit(a[j])===suit(c);j++)
        if(j>=i+2) out.push(a.slice(i,j+1));
    }
    return out;
  }
   
  function best(cards, list=groups(cards)) {
    const masks=list.map(g=>g.reduce((b,c)=>b | 1<<cards.indexOf(c),0));
    const values=list.map(sum), chosen=[];
    let saved=0, melds=[];
    function search(from,used,total) {
      if(total>saved) { saved=total; melds=chosen.slice(); }
      for(let i=from;i<list.length;i++) if(!(masks[i]&used)){
        chosen.push(list[i]); search(i+1,used|masks[i],total+values[i]); chosen.pop();
      }
    }
    search(0,0,0);
    return {melds,count:sum(cards)-saved};
  }
  const count = cards => best(cards).count;
  function shuffle(cards,rand){
    for(let i=cards.length-1;i>0;i--){
      const j=Math.floor(rand()*(i+1));
      [cards[i],cards[j]]=[cards[j],cards[i]];
    }
    return cards;
  }
  function start(rules={},dealer,rand=Math.random) {
    dealer ?? (dealer = Math.floor(rand()*3));
    const s={rules,dealer,turn:dealer,stock:shuffle(pack.slice(),rand),hand:[[],[],[]],pile:[],table:[],
      blocked:[false,false,false],phase:'play',moves:0,log:[],caller:-1,fighters:[],folded:[]};
    for(let i=0,p=dealer;i<37;i++,p=next(s,p)) s.hand[p].push(s.stock.pop());
    return s;
  }
  function finish(s,reason) {
    const scores=s.hand.map(count), burned=seats.map(p=>!opened(s,p));
    const order=reason==='call' ? [...s.fighters,s.caller] : [s.turn,next(s,s.turn),next(s,next(s,s.turn))];
    let winner=-1;
    for(const p of order) if(!burned[p] && (winner<0 || scores[p]<scores[winner])) winner=p;
    const bonus=winner<0 ? 0 : 3*(s.table.filter(m=>m.p===winner && m.secret).length +
      groups(s.hand[winner]).filter(four).length);
    s.phase='end';
    s.result={reason,winner,scores,burned,bonus};
  }
  function reply(s) {
    for(let p=next(s,s.turn);p!==s.caller;p=next(s,p)){
      if(opened(s,p)){ s.turn=p; return; }
    }
    finish(s,'call');
  }
  const fits = (m,cards) => !!m && !m.secret && group(m.cards.concat(cards));
  function play(s,{type,cards=[],at}) {
    const p=s.turn, h=s.hand[p], top=s.pile.at(-1);
    if(s.result || !cards.every(c=>h.includes(c)) || new Set(cards).size!==cards.length) return false;
    const remove=()=>{ s.hand[p]=h.filter(c=>!cards.includes(c)); };
    const event={p,type,cards:cards.slice(),at};
    if(s.phase==='reply'){
      if(type!=='fight' && type!=='fold') return false;
      (type==='fight'?s.fighters:s.folded).push(p);
      reply(s);
    } else if(s.phase==='take'){
      if(type==='call' && canCall(s)){
        s.caller=p; s.phase='reply'; reply(s);
      } else {
        if(type==='stock' && s.stock.length) h.push(s.stock.pop());
        else if(type==='take' && top!=null && group([...cards,top])){
          event.top=s.pile.pop();
          s.table.push({p,cards:sorted([...cards,top])}); remove();
        } else return false;
        s.blocked[p]=false;
        s.phase='play';
      }
    } else {
      if(type==='discard' && cards.length===1) s.pile.push(cards[0]);
      else if((type==='lay' && group(cards)) || (type==='secret' && four(cards))){
        s.table.push({p,cards:sorted(cards),secret:type==='secret'});
        if(type==='secret') event.cards=[];
      } else if(type==='add' && cards.length && fits(s.table[at],cards)){
        const m=s.table[at];
        m.cards=sorted(m.cards.concat(cards)); event.to=m.p;
        if(m.p!==p || s.rules.self) s.blocked[m.p]=true;
      } else return false;
      remove();
    }
    s.moves++; s.log.push(event);
    if(!s.result && !s.hand[p].length){
      if(opened(s,p)) finish(s,'tongits');
      else finish(s,'sunog');
    } else if(type==='discard'){
      if(!s.stock.length) finish(s,'stock');
      else { s.turn=next(s,p); s.phase='take'; }
    }
    return true;
  }
   
  function view(s){
    const {rules,turn,phase,caller}=s;
    return {rules,turn,phase,caller,cards:s.hand[turn].slice(),sizes:s.hand.map(h=>h.length),
      stock:s.stock.length,pile:s.pile.slice(),blocked:s.blocked.slice(),
      table:s.table.map(({p,secret,cards})=>({p,secret,cards:secret && p!==turn ? [] : cards.slice()}))};
  }
  const unseen = v => {
    const seen=new Set([...v.cards,...v.pile,...v.table.flatMap(m=>m.cards)]);
    return pack.filter(c=>!seen.has(c));
  };
  function discard(cards,loose,level,v,rand) {
    const available=level>1?new Set(unseen(v)):null;
    let high=-Infinity, pick;
    for(const c of loose){
      let cost=points(c);
      if(level===1) cost=rand()*14+cost*.4;
      else {
        for(const d of cards) if(c!==d){
          if(rank(c)===rank(d)){
            for(let i=rank(c);i<52;i+=13) if(available.has(i)) cost-=3;
          } else if(suit(c)===suit(d) && Math.abs(c-d)<=2){
            for(let i=Math.max(c,d)-2;i<=Math.min(c,d)+2;i++)
              if(suit(i)===suit(c) && available.has(i)) cost-=3;
          }
        }
        if(level===3 && v.stock<=3) cost=points(c);
      }
      if(cost>high){ high=cost; pick=c; }
    }
    return {type:'discard',cards:[pick]};
  }
   
   
  function trials(v,actions,rand) {
    const pool=unseen(v), p=v.turn, scores=actions.map(()=>0);
    for(let i=0;i<6;i++){
      shuffle(pool,rand);
      let offset=0;
      const hand=v.sizes.map((n,q)=>q===p?v.cards:pool.slice(offset,(offset+=n)));
      for(let j=0;j<actions.length;j++){
        const s={...v,hand:hand.map(h=>h.slice()),stock:pool.slice(offset,offset+v.stock),
          pile:v.pile.slice(),blocked:v.blocked.slice(),table:v.table.map(m=>({...m})),
          moves:0,log:[],fighters:[],folded:[]};
        play(s,actions[j]);
        while(!s.result && (s.turn!==p || s.phase==='play') && s.moves<50)
          play(s,s.phase==='reply'?{type:'fight'}:strategy(view(s),2,rand));
        if(!s.result) finish(s,'stock');
        if(s.result.winner===p) scores[j]++;
      }
    }
    return scores;
  }
  function strategy(v,level,rand) {
    const {cards,turn:p,stock,phase,table}=v, top=v.pile.at(-1);
    const {melds,count:n}=best(cards), open=opened(v,p);
    if(phase==='reply') return {type:level===1 || n<=(level===2?15:24)?'fight':'fold'};
    if(phase==='take'){
      const takes=top==null?[]:groups(cards.concat(top)).filter(g=>g.includes(top));
      const pickup=takes.sort((a,b)=>sum(b)-sum(a))[0];
      const draw=pickup?{type:'take',cards:pickup.filter(c=>c!==top)}:{type:'stock'};
      if(canCall(v)){
        const call={type:'call'};
        if(level===3){
          if(!table.some(m=>m.p!==p)) return call;
          const [win,wait]=trials(v,[call,draw],rand);
          if(win>=4 && win>=wait || win>=3 && win>wait+1) return call;
        } else if(n<=(level===1?6:11) || level===2 && !table.some(m=>m.p!==p)) return call;
      }
      return draw;
    }
    const loose=cards.filter(c=>!melds.some(g=>g.includes(c)));
    const lay=melds.length && {type:four(melds[0])?'secret':'lay',cards:melds[0]};
    if(lay && (!open || level<3 || !stock || loose.length<=1 || lay.type==='secret')) return lay;
    const additions=[];
    for(const c of loose) table.forEach((m,at)=>{
      if(fits(m,[c])) additions.push({type:'add',cards:[c],at});
    });
    const add=additions.find(a=>table[a.at].p===next(v,p)) || additions[0];
    if(add && (level<3 || !stock || loose.length<=2)) return add;
    const drop=discard(cards,loose,level,v,rand);
    if(level===3 && (add || lay)){
      const choices=[drop,add,lay].filter(Boolean), wins=trials(v,choices,rand);
      if(add && wins[1]>=Math.max(...wins)) return add;
      if(lay && wins.at(-1)>wins[0]) return lay;
    }
    return drop;
  }
  function choose(v,level,rand=Math.random){
    return strategy(v,Levels.gear('tongits',level,rand),rand);
  }
  return {start,play,group,groups,fits,four,canCall,count,best,view,choose,rank,suit,points};
})();
if(typeof module==='object') module.exports=Tongits;
 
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
(() => {
  const $ = id=>document.getElementById(id);
  const cfg=JSON.parse($('cfg').textContent), T=cfg.t, R=Tongits, board=$('board');
  const key='solicards-tongits-'+Soli.edition, day=$('day') && location.search.includes('daily') ? Soli.dealDate() : '';
  const slot=key+(day?'-daily':'');
  function read(k,fallback){
    try { return JSON.parse(Soli.store.getItem(k)) ?? fallback; } catch { return fallback; }
  }
  const write=(k,x)=>Soli.store.setItem(k,JSON.stringify(x));
  const options={...Object.fromEntries(cfg.options.map(o=>[o.id,o.def])),...read(key+'-rules',{})};
  const look={table:'green',back:'red',cards:'classic',...read('solicards-look',{})};
  const paint=()=>{ for(const k of ['table','back','cards']) document.documentElement.dataset[k]=look[k]; };
  const names=[T.you,T.right,T.left], quiet=matchMedia('(prefers-reduced-motion: reduce)');
  const rank=c=>['A','2','3','4','5','6','7','8','9','10','J','Q','K'][R.rank(c)];
  const symbol=c=>rank(c)+'♠♥♣♦'[R.suit(c)];
  const deck=cfg.decks[0], label=c=>[deck.ranks[R.rank(c)],deck.of,deck.suits[R.suit(c)]].filter(Boolean).join(' ');
  let s, wins, picked=[], fresh=-1, hint='', message='', timer, drag, level=read(key+'-opt',2);
  const mine=()=>!s.result && !s.turn;
  const save=()=>write(slot,{s,wins,picked,fresh,day});
  const matchOver=()=>wins.some(n=>n>=s.rules.target);
  const current=()=>s.log.at(-1);
  function card(c,cls=''){
    if(c==null) return '<span class="card '+cls+'"><i class="back"></i></span>';
    const r=R.rank(c), q=R.suit(c), sign='♠♥♣♦'[q];
    return '<span class="card '+cls+' up'+(q%2?' red':'')+(r>9?' pic':'')+'"><i class="face" style="--s:'+q+';--r:'+r+'"><b>'+rank(c)+'</b><u>'+sign+'</u><em>'+sign+'</em></i></span>';
  }
  function strip(cards,kind,select=false){
    if(!cards.length) return '';
    return '<div class="tg-row jumbo '+kind+'" style="--n:'+cards.length+'">'+cards.map((c,i)=>{
      const selected=picked.includes(c), raised=(selected?' tg-picked':c===fresh?' tg-new':'')+(c===fresh?' drawn':'');
      const inner=card(c,select?raised:'');
      const style='style="--i:'+i+'"';
      return select?'<button '+style+' data-card="'+c+'" aria-pressed="'+selected+'" aria-label="'+label(c)+'">'+inner+'</button>':
        '<span '+style+'>'+inner+'</span>';
    }).join('')+'</div>';
  }
  function groups(p){
    const last=current();
    return '<div class="tg-groups">'+s.table.map((m,i)=>{
      if(m.p!==p) return '';
      const latest=last?.type==='add' ? last.at===i : ['take','lay','secret'].includes(last?.type) && i===s.table.length-1;
      const hidden=m.secret && !s.result;
      const desc=hidden?T.extraFour:m.cards.map(symbol).join(' ');
      return '<button style="--len:'+m.cards.length+'" data-group="'+i+'" class="'+(latest?'tg-mark':'')+'" aria-label="'+names[p]+' · '+desc+'"'+
        (hidden||s.result?' disabled':'')+'>'+strip(hidden?Array(4).fill(null):m.cards,'tg-group')+'</button>';
    }).join('')+'</div>';
  }
   
  function arrange(cards){
    const used=R.best(cards).melds.flat();
    return used.concat(cards.filter(c=>!used.includes(c)));
  }
  function seat(p){
    const win=s.result?.winner===p, active=!s.result && s.turn===p;
    const value=s.result?s.result.scores[p]+(s.result.burned[p]?' · '+T.burn:''):s.hand[p].length;
    const row=s.result?arrange(s.hand[p]):Array(s.hand[p].length).fill(null);
    return '<section data-seat="'+p+'" class="tg-seat '+(win?'tg-win':active?'tg-active on':s.result?'':'shade')+'"><strong>'+names[p]+' · '+value+'</strong>'+
      (p?strip(row,s.result?'tg-open':'tg-backs'):'')+groups(p)+'</section>';
  }
  function note(e){
    if(!e) return '';
    const cards=e.type==='take'?[e.top]:e.cards;
    return names[e.p]+' · '+T.eachMove[e.type]+(cards.length?' '+cards.map(symbol).join(' '):'')+
      (e.type==='add'?' → '+names[e.to]:'');
  }
  function action(type,title,primary=false){
    return '<button id="tg-'+type+'" data-act="'+type+'" class="'+(primary?'tg-main ':'')+(hint===type?'tg-hint':'')+'">'+title+'</button>';
  }
  function buttons(){
    if(s.result) return '';
    if(mine() && s.phase==='reply') return action('fight',T.challengeNow,true)+action('fold',T.giveUp);
    let list=action('suit',T.bySuit)+action('rank',T.byRank);
    if(!mine()) return list;
    if(s.phase==='take'){
      if(picked.length>=2) list+=action('take',T.grab,true);
      if(!picked.length && R.canCall(s)) list+=action('call',T.drawNow,true);
    } else if(picked.length===1) list+=action('discard',T.throwCard,true);
    else if(picked.length>=3){
      list+=action('lay',T.put,true);
      if(R.four(picked)) list+=action('secret',T.hideFour);
    }
    return list;
  }
  function instruction(){
    if(message) return message;
    if(s.phase==='reply' && !mine()) return note(current());
    if(s.phase==='reply') return names[s.caller]+' · '+T.eachMove.call+' · '+T.yourCount+' '+R.count(s.hand[0]);
    if(!mine()) return names[s.turn]+' · '+T.wait;
    if(s.phase==='take') return picked.length?T.needTwo:R.canCall(s)?T.drawNote:s.blocked[0]?T.noCall:T.pickOne;
    return picked.length===1?T.putOrDrop:picked.length?T.selectMore:T.opening;
  }
  function layout(){
    const room=Soli.height()-board.getBoundingClientRect().top-scrollY;
    const h=Math.min(860,Math.max(Soli.sideways()?305:395,room-(innerWidth>760?58:42)));
    board.style.setProperty('--room',h+'px');
    board.classList.toggle('tg-small',board.clientWidth<600);
    board.classList.toggle('tg-short',h<370);
    board.classList.toggle('tg-big',look.cards==='big');
  }
   
   
  function faces(){
    const rows=[...board.querySelectorAll('.tg-row:not(.tg-backs)')], own=rows.filter(e=>e.matches('.tg-own'));
    const places=e=>[...e.children].map(x=>[x.firstElementChild,e.offsetLeft+x.offsetLeft,e.offsetTop]);
    for(const e of rows){
      const w=e.firstElementChild.offsetWidth; e.classList.toggle('jumbo',w<84);
      if(e!==own[1]) Soli.faces((e===own[0]?own:[e]).flatMap(places),w,w*1.454);
    }
  }
  function render(){
    const focus=document.activeElement, keyFocus=board.contains(focus) && Soli.keyboard;
    const top=s.pile.at(-1), hand=s.result?arrange(s.hand[0]):s.hand[0], split=board.clientWidth<600 && hand.length>7;
    const half=split?Math.ceil(hand.length/2):hand.length;
    const turns=s.log.map(e=>'<span>'+note(e)+'</span>').join('');
    board.classList.toggle('tg-spread',s.table.length>0);
    board.classList.toggle('tg-double',split);
    board.dataset.turn=s.result?'end':mine()?'me':'other';
    board.dataset.phase=s.phase;
    board.innerHTML='<div class="tg-others">'+seat(2)+seat(1)+'</div>'+
      '<div class="tg-center"><button id="tg-stock" data-act="stock" class="'+(hint==='stock'?'tg-hint':'')+'" aria-label="'+T.deck+' '+s.stock.length+'">'+
      (s.stock.length?card(null):'<span class="slot"></span>')+'<small>'+s.stock.length+'</small></button>'+
      '<button id="tg-pile" data-act="pile" aria-label="'+(top==null?T.throwCard:label(top))+'">'+
      (top==null?'<span class="slot"></span>':strip(s.pile.slice(-3),'tg-discards'))+'</button>'+
      '<div class="tg-log" role="log" tabindex="0" aria-label="'+T.history+'">'+turns+'</div></div>'+
      seat(0)+'<div id="message" role="status">'+(s.result?'':instruction())+'</div>'+
      '<div id="tg-hand">'+strip(hand.slice(0,half),'tg-own',!s.result)+strip(hand.slice(half),'tg-own',!s.result)+'</div>'+
      '<div id="actions">'+buttons()+'</div>';
    layout();
    faces();
    const log=board.querySelector('.tg-log');
    log.scrollTop=log.scrollHeight;
    $('scoreline').innerHTML=[T.handWins,...names.map((name,i)=>name+' <b>'+wins[i]+'</b>')].map(part=>'<span>'+part+'</span>').join('');
    $('hint').disabled=!mine();
    Computer.free(mine() || !!s.result);
    if(s.result) result();
    if(keyFocus){
      const target=focus.id?$(focus.id):board.querySelector('[data-card="'+focus.dataset.card+'"]');
      (target || board.querySelector('#tg-hand button'))?.focus({preventScroll:true});
    }
  }
  function reason(){
    const {winner,reason,scores}=s.result;
    if(winner<0) return T.allBurn;
    let why=reason==='tongits'?'Tongits!':reason==='stock'?T.emptyDeck:reason==='sunog'?T.burn:
      !s.fighters.length?T.bothPass:winner!==s.caller && scores[winner]===scores[s.caller]?T.drawTie:T.countLow;
    return names[winner]+' · '+why+' · '+scores[winner];
  }
  function result(){
    const {winner,bonus,scores,burned}=s.result;
    $('endh').textContent=winner<0?T.allBurn:winner===0?T.won:T.lost;
    $('endb').innerHTML='<p>'+reason()+'</p><table><thead><tr><th></th><th>'+T.points+'</th><th>'+T.handWins+'</th></tr></thead><tbody>'+
      names.map((name,p)=>'<tr><th>'+(p===winner?'✓ ':'')+name+'</th><td>'+scores[p]+(burned[p]?' · '+T.burn:s.folded.includes(p)?' · '+T.giveUp:'')+'</td><td>'+wins[p]+'</td></tr>').join('')+
      '</tbody></table>'+(bonus?'<p>'+names[winner]+' · '+T.extraFour+' +'+bonus+'</p>':'')+
      (matchOver() && s.rules.target>1?'<p>'+T.matchWin+' · '+names[winner]+'</p>':'');
    $('endgo').textContent=day?T.regular:matchOver()?T.again:T.another;
    EndShow.present(T.ending,reason(),winner===0);
    faces();  
  }
  function sort(byRank){
    const value=c=>byRank?R.rank(c)*4+R.suit(c):c;
    s.hand[0].sort((a,b)=>value(a)-value(b));
  }
  function advance(){
    save(); render();
    if(mine() && board.getBoundingClientRect().bottom>innerHeight && scrollY<board.offsetTop+board.offsetHeight)
      requestAnimationFrame(()=>Soli.show(true));
    if(!s.result && s.turn) timer=Computer.schedule(()=>{
      move(R.choose(R.view(s),level));
    },quiet.matches?220:920,true);
  }
  function move(a){
    const player=s.turn;
    if(!player) Computer.keep();
    if(!R.play(s,a)){
      if(!player) Computer.drop();
      message=a.type==='add'?T.badAdd:a.type==='take'?T.needTwo:T.badGroup;
      return render();
    }
    if(!player) Soli.played();
    picked=[]; hint=message='';
    fresh=!player && a.type==='stock'?s.hand[0].at(-1):-1;
    if(s.result){
      if(s.result.winner>=0) wins[s.result.winner]++;
      if(day) Soli.finish('tongits',day);  
    }
    advance();
  }
  function start(next=false){
    clearTimeout(timer); EndShow.reset(); Computer.reset(); Computer.forget();
    $('end').hidden=true;
    let seed=day?Soli.dayIndex(day,1000000)+1:0;
    const rand=day?()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296):Math.random;
    if(!next) wins=[0,0,0];
    const dealer=next?(s.result.winner<0?s.dealer:s.result.winner):undefined;
    s=R.start(next?s.rules:day?{target:1}:{...options},dealer,rand);
    picked=[]; fresh=-1; hint=message=''; sort(false); advance();
  }
  function tap(el){
    const type=el.dataset.act;
    if(s.result) return;
    hint=message='';
    if(type==='rank' || type==='suit'){ sort(type==='rank'); save(); return render(); }
    if(!mine() || s.phase==='reply' && !['fight','fold'].includes(type)) return;
    if(el.dataset.card!=null){
      const c=+el.dataset.card;
      picked=picked.includes(c)?picked.filter(x=>x!==c):picked.concat(c);
      save(); return render();
    }
    if(el.dataset.group!=null) return move({type:'add',cards:picked,at:+el.dataset.group});
    if(type==='pile'){
      if(s.phase==='take' && picked.length<2){ message=T.needTwo; return render(); }
      if(s.phase==='play' && picked.length!==1){ message=T.putOrDrop; return render(); }
      return move({type:s.phase==='take'?'take':'discard',cards:picked});
    }
    if(type==='stock' && s.phase!=='take'){ message=T.opening; return render(); }
    if(type) move({type,cards:['take','lay','secret','discard'].includes(type)?picked:[]});
  }
  board.addEventListener('click',e=>{
    if(drag?.moved) { drag=null; return; }
    const b=e.target.closest('button');
    if(b) tap(b);
  });
  board.addEventListener('pointerdown',e=>{
    if(!e.isPrimary) return;
    drag=null;
    const b=e.target.closest('[data-card]');
    if(!b || !mine() || s.phase==='reply' || !e.isPrimary || e.button!==0) return;
    b.setPointerCapture(e.pointerId);
    drag={b,id:e.pointerId,x:e.clientX,y:e.clientY};
  });
  function follow(e) {
    if(drag?.id!==e.pointerId) return;
    const {b,x,y}=drag, dx=e.clientX-x, dy=e.clientY-y;
    if(Math.hypot(dx,dy)>7) drag.moved=true;
    if(!drag.moved) return;
    b.style.zIndex=80; b.style.pointerEvents='none';
    Soli.liftPiece(b,dx,dy,e);
  }
  board.addEventListener('pointermove',follow);
  board.addEventListener('pointerup',e=>{
    if(drag?.id!==e.pointerId) return;
    follow(e);
    if(!drag.moved) { drag=null; return; }
    const rect=drag.b.getBoundingClientRect(), c=drag.b.dataset.card;
    const dest=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-card]');
    if(dest){
      const hand=s.hand[0], to=hand.indexOf(+dest.dataset.card);
      hand.splice(to,0,...hand.splice(hand.indexOf(+drag.b.dataset.card),1));
      save();
    }
    render();
    Soli.land(board.querySelector('[data-card="'+c+'"]'),rect);
    const old=drag;
    requestAnimationFrame(()=>{ if(drag===old) drag=null; });
  });
  board.addEventListener('pointercancel',e=>{ if(drag?.id===e.pointerId) { drag=null; render(); } });
  $('hint').onclick=()=>{
    if(!mine()) return;
    const group=s.phase==='play' && R.best(s.hand[0]).melds[0];
    const a=group?{type:R.four(group)?'secret':'lay',cards:group}:R.choose(R.view(s),3);
    const line=$('message').innerHTML;
    picked=a.cards || []; hint=a.type==='secret'?'secret':a.type; message='';
    render(); $('message').innerHTML=line;  
    if(a.type==='add') board.querySelector('[data-group="'+a.at+'"]').classList.add('tg-hint');
    Soli.show(true);
  };
  $('opt').value=level;
  $('opt').onchange=e=>{ level=+e.target.value; write(key+'-opt',level); };
  $('endgo').onclick=()=>{ if(day) location.search=''; else start(!matchOver()); };
  $('new').onclick=()=>{
    const again=()=>{ if(day) location.search=''; else start(); };
    if(s.result || !s.moves && !wins.some(Boolean)) again(); else Soli.confirmNew(T,again);
  };
  const panel=$('rulesBox'), sty=$('sty');
  $('rules').onclick=()=>{ panel.innerHTML=PackControls.rules(cfg.options,options,T); panel.showModal(); };
  panel.onchange=({target:b})=>{
    if(!b.dataset.o) return;
    options[b.dataset.o]=b.type==='checkbox'?b.checked:+b.value;
    write(key+'-rules',options);
  };
  panel.onclick=e=>{ if(e.target===panel || e.target.closest('.done')) panel.close(); };
  sty.innerHTML=PackControls.swatches(T);
  sty.onclick=e=>{
    const b=e.target.closest('[data-k]');
    if(!b){ if(e.target===sty) sty.close(); return; }
    look[b.dataset.k]=b.dataset.v; write('solicards-look',look); paint(); layout();
  };
  $('style').onclick=()=>sty.showModal();
  paint();
  Computer.undo(()=>({s,wins,fresh}),was=>{
    clearTimeout(timer); EndShow.reset(); $('end').hidden=true; board.closest('.desk').inert=false;
    ({s,wins,fresh}=was); picked=[]; hint=message=''; drag=null; advance();
  });
  const saved=read(slot);
  Soli.round?.(saved?.s?.moves);
  if(saved?.s && saved.day===day && saved.s.hand?.length===3 && saved.wins?.length===3){
    ({s,wins,picked,fresh}=saved); advance();
  } else start();
  if($('day')){
    const toggle=()=>{ location.search=day?'':'?daily'; };
    $('day').onclick=()=>{ location.search=day===Soli.dealDate()?'':'?daily'; };
    $('day').setAttribute('aria-pressed',String(!!day));
    if(day){
      $('new').textContent=T.regular;
      Soli.challenge(T,null,()=>({started:s.moves>0,resume:read(key)?.s?.moves?toggle:null}))(day);
    }
  }
  addEventListener('resize',()=>{ render(); Soli.show(true); });
  document.fonts.ready.then(()=>{ layout(); Soli.show(true); });
})();
