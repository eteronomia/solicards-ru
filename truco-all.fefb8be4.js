 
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
 
 
var Truco = (() => {
  let rand = Math.random, dealStream = rand;
  function useStream(f) { rand = dealStream = f; }
  const order = [3,4,5,6,11,10,12,0,1,2], fixed = [29,19,0,45], bravas = [0,20,6,36];
  const range = (n) => Array.from({ length:n }, (_, i) => i);
  const french = range(52).filter((c) => order.includes(c % 13)), spanish = range(40);
  const clean = french.filter((c) => fixed.includes(c) || order.indexOf(c % 13) >= 4);
  const pack = (o) => !o.br ? spanish : o.mineiro && o.clean ? clean : french;
  const tops = (o, vira) => !o.br ? bravas : o.mineiro ? fixed : [2,1,0,3].map((s) => 13*s + order[(order.indexOf(vira % 13)+1)%10]);
  function strength(o, vira) {
    const high = tops(o, vira);
    return range(o.br ? 52 : 40).map((c) => high.includes(c) ? 13-high.indexOf(c) :
      o.br ? order.indexOf(c%13) : [7,8,9,0,1,2,3,4,5,6][c%10]);
  }
  const suit = (c) => Math.floor(c/10), pip = (c) => c%10 < 7 ? c%10+1 : 0;
  const flower = ([a,b,c]) => suit(a) === suit(b) && suit(b) === suit(c);
  function count([a,b,c], flor = false) {
    const pair = (x,y) => suit(x) === suit(y) ? 20+pip(x)+pip(y) : Math.max(pip(x),pip(y));
    return flor ? 20+pip(a)+pip(b)+pip(c) : Math.max(pair(a,b),pair(b,c),pair(a,c));
  }
  const original = (S,p) => S.hand[p].concat(S.played[p]);
  const rest = (S) => S.goal-Math.max(...S.score);
  const falta = (S,p) => S.goal === 30 && rest(S) > 15 ? 30-S.score[p] : rest(S);
  const right = p => (p+3)%4;
  const around = first => range(4).map(i=>(first+4-i)%4);
  function firstSeat(o,prev,random) {
    if (o.players===4) return prev ? right(prev.first) : Math.floor(random()*4);
    return prev ? 1-prev.first : +(random()<.5);
  }
  function start(o = {}, prev, first) {
    const pairs = o.players===4;
    first ?? (first = firstSeat(o,prev,rand));
    const d = pack(o).slice(), hand = range(pairs?4:2).map(()=>[]), score = prev ? prev.score.slice() : [0,0];
    const draw = () => d.splice(Math.floor(rand()*d.length),1)[0];
    for (let i=0; i<3; i++) for (const p of pairs ? around(first) : [first,1-first]) hand[p].push(draw());
    const vira = o.br && !o.mineiro ? draw() : -1, ladder = !o.br ? [1,2,3,4] : o.mineiro ? [2,4,8,10,12] : [1,3,6,9,12];
    const special = o.br ? score.indexOf(12-ladder[0]) : -1, iron = special >= 0 && score[0] === score[1];
    return { o, score, first, hand, vira, power:strength(o,vira), ladder, goal:o.br ? 12 : o.target || 30,
      iron, special, phase:special >= 0 && !iron ? 'special' : 'play', turn:iron || special < 0 ? first : special,
      actor:first, level:0, caller:-1, played:hand.map(()=>[]), tricks:[], awards:[], said:hand.map(()=>''), ...(pairs && {lead:first,table:[],history:[]}), closed:!!o.br };
  }
   
  function legal(S) {
    if (S.done) return [];
    if (S.iron) return ['flip'];
    const { turn:p, phase:f, o, level, ladder } = S, h = S.hand[p];
    if (f === 'special') return ['go','no'];
    if (f === 'flowers') return ['flor'];
    if (f === 'flower') return ['both','shrink','contra','rest'];
    if (f === 'both') return ['compare','contra','rest'];
    if (f === 'contra' || f === 'rest') return f === 'rest' ? ['compare','shrink'] : ['compare','shrink','rest'];
    if (!S.closed && o.flor && flower(original(S,p))) return ['flor'];
    const side = ['envido','real','falta'];
    if (f === 'side') return ['yes','no',...side.slice(S.bid === 'falta' ? 3 : S.bid === 'real' ? 1 : 0)];
    const answer = f === 'raise', n = level + +answer, a = answer ? ['yes','no'] : [...h];
    if (!answer && o.br && S.tricks.length) a.push(...h.map((c) => -1-c));
    if (!S.closed && !S.played[p].length) a.push(...side);
    if (S.special < 0 && S.caller%2 !== p%2 && n+1 < ladder.length &&
        (!o.br || ((!o.mineiro || !level || answer) && S.score[p%2]+ladder[n] < 12))) a.push('raise');
    if (!answer && !o.br && !S.table) a.push('fold');
    return a;
  }
  function amount(S,a,p = S.turn%2) {
    const flowers=S.flowers?.length || 2;
    if (a === 'raise') return S.ladder[S.level+1+(S.phase === 'raise' ? 1 : 0)];
    if (a === 'envido' || a === 'real') return (S.offer || 0)+(a === 'real' ? 3 : 2);
    if (a === 'falta') return falta(S,p);
    if (a === 'flor') return 3;
    if (a === 'shrink') return S.flowers ? 1+3*S.flowers.filter(i=>i%2!==p).length : 4;
    if (a === 'rest' || (a === 'compare' && S.phase === 'rest')) return rest(S)+3*flowers;
    if (['both','contra','compare'].includes(a)) return 3*flowers;
    if (a === 'yes' && S.phase === 'side') return S.bid === 'falta' ? falta(S,p) : S.offer;
    if (a === 'no' && S.phase === 'side') return S.before;
    return S.ladder[S.level + +(a === 'yes' || a === 'go')];
  }
  function award(S,p,n,why,last = false) {
    S.awards.push({ p,n,why });
    if (p >= 0) S.score[p] += n;
    if (p >= 0 && S.score[p] >= S.goal) S.winner = p;
    S.done = last || S.winner != null;
  }
  function settle(S,a) {
    const p = S.turn, q = 1-p, flor = a === 'flor' || S.phase !== 'side', why = flor ? S.phase === 'rest' ? 'rest' : 'flor' : S.bid;
    if (a === 'flor') { S.show = p; award(S,p,3,why); }
    else if (a === 'no' || a === 'shrink') award(S,q,amount(S,a),flor ? why : S.prevBid || why);
    else {
      const v = [0,1].map((i) => count(original(S,i),flor)), w = v[0] === v[1] ? S.first : +(v[1] > v[0]);
      S.show = w;
      S.tanto = v.map((x,i) => i === S.first || i === w ? x : 'good');
      award(S,w,amount(S,a,w),why);
    }
    if (a==='shrink') S.awards.at(-1).shrink=true;
    S.closed = true; S.phase = S.wait ? 'raise' : 'play'; S.turn = S.wait ? 1-S.caller : S.actor;
  }
   
  function result(first,br,t) {
    const [a,b,c] = t;
    if (t.length < 2) return;
    if (a === b && a >= 0 || a >= 0 && b < 0) return a;
    if (a < 0 && b >= 0) return b;
    if (t.length === 3) return c >= 0 ? c : a >= 0 ? a : br ? -1 : first;
  }
   
   
  function pairSettle(S,a) {
    const flor=!!S.flowers, why=flor ? S.phase==='rest' ? 'rest' : 'flor' : S.bid;
    const hand=around(S.first).filter(i=>!flor || S.flowers.includes(i));
    if (a==='no' || a==='shrink') {
      award(S,1-S.turn%2,amount(S,a),flor ? why : S.prevBid || why);
      if (flor) S.awards.at(-1).shrink=true;
    } else {
      const value=i=>count(original(S,i),flor);
      const w=S.show=hand.reduce((x,y)=>value(y)>value(x) ? y : x);
       
      S.tanto=S.hand.map(()=>null);
      let best=-1;
      for (const i of hand) {
        const n=value(i);
        if (n>best) S.tanto[i]=best=n;
      }
      award(S,w%2,a==='flor' ? hand.length*3 : amount(S,a,w%2),why);
    }
    S.closed=true;
    S.phase=S.wait ? 'raise' : 'play';
    S.turn=S.wait ? right(S.caller) : S.actor;
  }
  function pairPlay(S,a) {
    const p=S.turn, team=p%2, f=S.phase, q=right(p), o=S.o;
    if (a==='flor') {
      S.wait || (S.wait = f==='raise');
      S.flowers || (S.flowers = []);
      S.flowers.push(p);
      const next=around(q).find(i=>!S.flowers.includes(i) && flower(original(S,i)));
      if (next!=null) { S.phase='flowers'; S.turn=next; return; }
      const opponent=S.flowers.find(i=>i%2!==S.flowers[0]%2);
      if (opponent==null) return pairSettle(S,a);
      S.phase='flower'; S.turn=opponent;
    } else if (['both','contra','rest'].includes(a)) {
      S.phase=a; S.turn=S.flowers.find(i=>i%2!==team);
    } else if (['envido','real','falta'].includes(a)) {
      if (f!=='side') S.wait=f==='raise';
      S.before=S.offer || 1; S.offer=amount(S,a); S.prevBid=S.bid; S.bid=a;
      S.phase='side'; S.turn=q;
       
      if (o.flor) S.turn=around(q).find(i=>flower(original(S,i))) ?? q;
    } else if (f==='side' || a==='compare' || a==='shrink') pairSettle(S,a);
    else if (a==='no') { S.folded=true; award(S,1-team,amount(S,a),f==='special' ? 'special' : 'refused',true); }
    else if (a==='raise') {
      if (f==='raise') { S.level++; S.closed=true; }
      else S.exposed=S.table.length;
      S.phase='raise'; S.caller=p; S.turn=q;
      if (!S.closed && o.flor) S.turn=around(q).find(i=>flower(original(S,i))) ?? q;
    } else if (a==='yes' || a==='go') {
      S.level++; S.phase='play'; S.turn=S.actor;
      S.closed=true;
    } else {
      const h=S.hand[p], c=S.iron ? h[0] : a<0 ? -1-a : a;
      h.splice(h.indexOf(c),1);
      S.played[p].push(a<0 ? -1 : c);
      S.table.push([p,a<0 ? -1 : c]);
      S.turn=S.actor=q;
      if (S.table.length<4) return;
      const best=Math.max(...S.table.map(([,x])=>S.power[x] ?? -1));
      const tops=S.table.filter(([,x])=>(S.power[x] ?? -1)===best);
      const leader=tops[0][0], w=tops.every(([i])=>i%2===leader%2) ? leader%2 : -1;
      const late=S.table.indexOf(tops[0])<S.exposed;
      S.tricks.push(w); S.history.push(S.table); S.table=[]; S.closed=true;
      S.turn=S.actor=S.lead=w<0 && !o.mineiro ? S.lead : leader;
      const win=o.mineiro && S.caller>=0 ? w>=0 ? w : late ? 1-S.caller%2 :
        S.tricks.length===3 ? -1 : undefined : result(S.first%2,o.br,S.tricks);
      S.exposed=0;
      if (win!=null) award(S,win,win<0 ? 0 : S.ladder[S.level],win<0 ? 'tie' :
        S.special>=0 ? 'special' : S.level ? 'truco' : 'hand',true);
    }
  }
  function play(S,a) {
    if (!legal(S).includes(a)) return false;
    const { turn:p, phase:f, o } = S, q = 1-p, hand = S.hand[p], value = amount(S,a);
    S.turns = (S.turns || 0)+1;
     
    if (f === 'raise' || ['raise','envido','real','falta','flor','both','contra','rest'].includes(a)) {
      S.said = S.said.map(reply => reply === 'yes' || reply === 'no' ? '' : reply);
    }
    if (typeof a === 'string' && a !== 'flip') S.said[p] = a === 'raise' ? 'raise'+value : a;
    if (S.table) { pairPlay(S,a); return true; }
    if (a === 'flor') {
      S.wait || (S.wait = f === 'raise');
      if (flower(original(S,q))) { S.phase = 'flower'; S.turn = q; }
      else settle(S,a);
    } else if (['both','contra','rest'].includes(a)) {
      S.phase = a; S.turn = q;
    } else if (['envido','real','falta'].includes(a)) {
      if (f !== 'side') S.wait = f === 'raise';
      S.before = S.offer || 1; S.offer = value; S.prevBid = S.bid; S.bid = a; S.phase = 'side'; S.turn = q;
    } else if (f === 'side' || a === 'compare' || a === 'shrink') settle(S,a);
    else if (a === 'fold' || a === 'no') { S.folded = true; award(S,q,value,a === 'fold' ? a : f === 'special' ? f : 'refused',true); }
    else if (a === 'raise') {
      if (f === 'raise') { S.level++; S.closed = true; }
      else S.late = S.played[q].length > S.tricks.length;
      S.phase = 'raise'; S.caller = p; S.turn = q;
    } else if (a === 'yes' || a === 'go') {
      S.closed = true; S.level++; S.phase = 'play'; S.turn = S.actor;
    } else {
      const c = S.iron ? hand[0] : a < 0 ? -1-a : a;
      hand.splice(hand.indexOf(c),1); S.played[p].push(a < 0 ? -1 : c);
      S.actor = S.turn = q;
      if (S.played[p].length === S.played[q].length) {
        const power = (i) => S.power[S.played[i].at(-1)] ?? -1, diff = power(0)-power(1);
        const w = diff ? +(diff < 0) : -1;
        S.tricks.push(w); S.closed = true;
        if (w >= 0) S.actor = S.turn = w;
         
        let win = o.mineiro && S.caller >= 0 ? w >= 0 ? w : S.late ? 1-S.caller : S.tricks.length === 3 ? -1 : undefined
          : result(S.first,o.br,S.tricks);
        S.late = false;
        if (win != null) award(S,win,win < 0 ? 0 : value,win < 0 ? 'tie' : S.special >= 0 ? 'special' : S.level ? 'truco' : 'hand',true);
      }
    }
    return true;
  }

   
  const shown = (S,p) => !!S.done && (!S.folded || S.show === p);

   
   
  function sample(S,h,expert) {
    const { turn:p, power:r, tricks:t } = S, q = 1-p, seen = S.played[q], known = original(S,p);
    const pool = pack(S.o).filter((c) => c !== S.vira && !known.includes(c) && !seen.includes(c));
    const wins = Array(h.length || 1).fill(0), mine = h.map((c) => r[c]), first = S.actor, n = 3-seen.length;
    const exposed = S.played[1-first][t.length], lead = exposed == null ? null : r[exposed] ?? -1;
    const stop = S.o.mineiro && (S.caller >= 0 || S.phase === 'raise');
     
    const opp = [], draw = [], hands = [[],[]], tricks = t.slice();
    const deadline = Date.now()+60; let trials = 0;
    for (let k=0; k<(expert?900:260) && trials<(expert?180:56); k++) {
      for (let j=0; j<n; j++) {
        const i = j+Math.floor(rand()*(pool.length-j));
        const c = pool[i]; pool[i] = pool[j]; pool[j] = c; draw[j] = c; opp[j] = r[c];
      }
       
      if (typeof S.tanto?.[q] === 'number' && k < 104) {
        const cards = seen.concat(draw);
        if (count(cards,S.o.flor && flower(cards)) !== S.tanto[q]) continue;
      }
      for (let j=1; j<n; j++) for (let m=j; m>0 && opp[m]<opp[m-1]; m--) {
        const c = opp[m]; opp[m] = opp[m-1]; opp[m-1] = c;
      }
       
      if (S.caller === q && n && k < 130 && (opp[n-1] < 9 || n > 1 && opp[n-2] < 7) && rand() < .7) continue;
      if (trials && !(trials%8) && Date.now() >= deadline) break;
      trials++;
      for (let i=0; i<wins.length; i++) {
        for (let j=0; j<mine.length; j++) hands[p][j] = mine[j];
        for (let j=0; j<n; j++) hands[q][j] = opp[j];
        hands[p].length = mine.length; hands[q].length = n; tricks.length = t.length;
        let who = first, top = lead, forced = true;
        while (true) {
          const cards = hands[who], last = tricks.at(-1);
          let index = 0;
          if (who === p && forced) { index = i; forced = false; }
          else if (top == null) index = last === who ? 0 : cards.length-1;
          else {
            const need = top + +(last !== who && tricks[0] !== who);
            for (let j=0; j<cards.length; j++) if (cards[j] >= need) { index = j; break; }
          }
          const v = cards[index];
          for (let j=index+1; j<cards.length; j++) cards[j-1] = cards[j];
          cards.pop();
          if (top == null) { top = v; who = 1-who; continue; }
          const w = v === top ? -1 : v > top ? who : 1-who;
          tricks.push(w);
          const win = stop ? w >= 0 ? w : S.late && tricks.length === t.length+1 ? 1-S.caller : tricks.length === 3 ? -1 : undefined
            : result(S.first,S.o.br,tricks);
          if (win != null) { wins[i] += win === p ? 1 : win < 0 ? .5 : 0; break; }
          who = w >= 0 ? w : 1-who; top = null;
        }
      }
    }
    const best = Math.max(...wins), options = h.filter((c,i) => wins[i] >= best-1);
    return { chance:best/trials, card:options[Math.floor(rand()*options.length)] };
  }
   
   
  function seePartner(S,p) {
    return !!S.table && S.o.br && !S.done && !S.iron && S.turn%2===p%2 &&
      (S.phase==='special' || !S.o.mineiro && S.phase==='raise' && S.level<2);
  }
   
   
  function novice(S,moves,h) {
    const r=S.power, can=a=>moves.includes(a), any=a=>a[Math.floor(rand()*a.length)];
    const strong=r[h.at(-1)]>=11 && (h.length===1 || r[h.at(-2)]>=7), v=count(original(S,S.turn),can('contra') || can('compare'));
    if (can('contra') || can('compare')) return can('compare') ? 'compare' : v>=31 ? 'contra' : 'both';
    if (S.phase==='side') return v>=(S.bid==='falta' ? 31 : 23+rand()*8) ? 'yes' : 'no';
    if (can('envido') && v>=26+rand()*6) return 'envido';
    if (can('raise') && (strong || S.phase==='play' && rand()<.05)) return 'raise';
    const top=Math.max(-1,...S.table.map(([,c])=>r[c] ?? -1)), mine=S.table.some(([q,c])=>q%2===S.turn%2 && r[c]===top);
    if (can('yes') || can('go')) return strong || mine || r[h.at(-1)]>=9 || rand()<.55 ? can('go') ? 'go' : 'yes' : 'no';
    const calm=h.filter(c=>r[c]<12), beat=h.filter(c=>r[c]>top);
    if (!S.table.length) return any(calm.length ? calm : h);
    if (!beat.length || mine && rand()<.5) return h[0];
    return rand()<.3 ? beat[0] : any(beat.filter(c=>c===beat[0] || r[c]<12));
  }
   
  function pairCard(S) {
    const p=S.turn, team=p%2, r=S.power, h=S.hand[p].slice().sort((a,b)=>r[a]-r[b]);
    const top=Math.max(-1,...S.table.map(([,c])=>r[c] ?? -1)), leaders=S.table.filter(([,c])=>r[c]===top), need=S.tricks[0]===team;
    if (!S.table.length) return need && h.length>1 ? h[0] : h.at(-1);
    const safe=leaders.length && leaders.every(([q])=>q%2===team), win=h.find(c=>r[c]>top || need && r[c]===top);
    if (safe && (S.table.length===3 || top>=8)) return h[0];
    if (S.table.length<3 && win!=null && top<8 && !need) return h.at(-1);
    return win ?? h[0];
  }
   
   
  function pairSample(S,h,expert) {
    const p=S.turn, r=S.power, team=p%2, mate=seePartner(S,p) ? S.hand[p^2] : null, end=Date.now()+60;
    const shown=new Set([...original(S,p),...S.played.flat(),S.vira,...mate || []]), pool=pack(S.o).filter(c=>!shown.has(c));
    const options=S.phase==='play' ? h : [null], wins=options.map(()=>0);
    let trials=0;
    for (let k=0; k<(expert?600:200) && trials<(expert?180:60) && (trials<12 || Date.now()<end); k++) {
      let used=0;
      const hands=S.hand.map((x,q) => {
        if (q===p) return x;
        if (q===(p^2) && mate) return mate;
        return range(3-S.played[q].length).map(() => {
          const j=used+Math.floor(rand()*(pool.length-used)), c=pool[j]; pool[j]=pool[used]; pool[used++]=c; return c;
        });
      });
       
      if (S.caller>=0 && S.caller%2!==team && k<120 && hands[S.caller].length && !hands[S.caller].some(c=>r[c]>=9) && rand()<.7) continue;
      trials++;
      options.forEach((c,i) => {
        const T={ ...S,hand:hands.map(x=>x.slice()),played:S.played.map(x=>x.slice()),table:S.table.slice(),tricks:S.tricks.slice(),
          history:[],awards:[],score:[0,0],phase:'play',turn:S.actor,closed:true };
        if (c!=null) pairPlay(T,c);
        while (!T.done) pairPlay(T,pairCard(T));
        const w=T.awards.at(-1).p; wins[i]+=w===team ? 1 : w<0 ? .5 : 0;
      });
    }
    const best=Math.max(...wins), good=h.filter((c,i)=>wins[i]>=best-.5);
    return { chance:best/trials,card:good[0] };
  }
  function pairChoice(S,level,moves) {
    const p=S.turn, team=p%2, r=S.power, hard=level>=3, can=a=>moves.includes(a);
    const h=S.hand[p].slice().sort((a,b)=>r[a]-r[b]), high=h.at(-1);
    if (level===1) return novice(S,moves,h);
    if (can('contra') || can('compare')) {
      const v=count(original(S,p),true);
      if (hard && can('rest') && v>=34) return 'rest';
      return can('compare') ? 'compare' : v>=30 ? 'contra' : 'both';
    }
    if (can('envido') || S.phase==='side') {
      const v=count(original(S,p));
      if (hard && can('falta') && v>=32) return 'falta';
      if (S.phase==='side') return v>=25 || S.before+S.score[1-team]>=S.goal ? 'yes' : 'no';
      if (v>=27) return 'envido';
    }
    if (hard) {
      const { chance:x,card }=pairSample(S,h,level===4), answer=S.phase!=='play';
      const old=S.ladder[S.level], next=S.ladder[S.level+1], ours=S.goal-S.score[team], theirs=S.goal-S.score[1-team];
      const risk=Math.min(next,theirs), gain=Math.min(next,ours), save=Math.min(old,theirs);
      if (can('raise') && ours>(answer ? next : old) && rand()<(x>=(answer ? .77 : .7) ? x>.94 ? .94 : .73 : answer ? .01 : .04)) return 'raise';
      if (!answer) return card;
      return x>=(risk-save)/(gain+risk)+(save===risk ? 0 : .15) ? can('go') ? 'go' : 'yes' : 'no';
    }
    const top=Math.max(-1,...S.table.map(([,c])=>r[c] ?? -1));
    const leaders=S.table.filter(([,c])=>r[c]===top);
    const safe=leaders.length && leaders.every(([q])=>q%2===team);
    const strong=r[high]>=10 || r[high]>=8 && r[h.at(-2)]>=7, need=S.tricks[0]===team;
    if (can('raise') && strong && !S.level) return 'raise';
    if (can('yes') || can('go')) {
      const partner=seePartner(S,p) && S.hand[p^2].some(c=>r[c]>=9);
      return safe || strong || partner || need || S.score[1-team]+S.ladder[S.level]>=S.goal ? can('go') ? 'go' : 'yes' : 'no';
    }
    if (!S.table.length) return high;
    return h.find(c=>r[c]>top || need && r[c]===top) ?? h[0];
  }
  function choose(S,level,variant = true) {
    const moves = legal(S), can = (a) => moves.includes(a), easy = level === 1, hard = level >= 3;
    if (moves.length <= 1) return moves[0];
    if (S.table) return pairChoice(S,level,moves);
    const { turn:p, phase:f, power:r, score, goal, tricks:t } = S, q = 1-p;
    const h = S.hand[p].slice().sort((a,b) => r[a]-r[b]), high = h.at(-1), low = h[0];
    if (can('contra') || can('compare')) {
      const v = count(h,true);
      if (can('rest') && v >= 33 && !easy) return 'rest';
      if (can('shrink') && v < (easy ? 29 : 25)) return 'shrink';
      return can('compare') ? 'compare' : v >= 30 ? 'contra' : 'both';
    }
    if (can('envido') || f === 'side') {
      const v = count(original(S,p)), edge = v + (S.first === p ? .5 : 0);
      if (f === 'side') {
        const cost = amount(S,'yes'), lose = S.before;
        if (hard && (lose >= cost || score[q]+lose >= goal)) return 'yes';
        if (can('falta') && hard && (edge >= 32 || (edge >= 30 && cost >= rest(S)))) return 'falta';
        if (!easy && can('real') && cost < 7 && edge >= (hard ? 29 : 31)) return 'real';
        return edge >= (easy ? S.bid === 'falta' ? 31 : 24+rand()*8 : hard ? (S.bid === 'falta' ? 30 : 26-lose/cost*3) : 26) ? 'yes' : 'no';
      }
      if (hard && edge >= 32 && rand() < .4) return 'real';
      if (edge >= (easy ? 25+rand()*6 : hard ? 23 : 26) || rand() < (easy ? 0 : hard ? .22 : .05)) return 'envido';
    }
     
    const tie = t[0] === p && !(S.o.mineiro && S.caller >= 0);
    const lead = S.played[q][t.length], beat = h.find((c) => r[c] > (r[lead] ?? -1) - tie);
    const strong = r[high] >= 9 && (h.length === 1 || r[h.at(-2)] >= 7);
    const answer = f === 'raise' || f === 'special';
    if (hard) {
      const { chance:x, card } = sample(S,h,level===4);
      const old = S.ladder[S.level], next = S.ladder[S.level+1], risk = Math.min(next,goal-score[q]);
      const gain = Math.min(next,goal-score[p]), save = Math.min(old,goal-score[q]);
      if (can('raise') && goal-score[p] > (answer ? next : old)) {
        const threshold = answer ? .77 : .7, bluff = variant ? .04 : .13;
        if (rand() < (x >= threshold ? x > .94 ? .94 : .73 : answer ? bluff*.28 : bluff)) return 'raise';
      }
      if (answer) {
        const premium = variant ? .15 : .1;
        const need = (risk-save)/(gain+risk) + (save === risk ? 0 : premium);
        return x >= need ? f === 'special' ? 'go' : 'yes' : 'no';
      }
      return card;
    }
     
    if (can('raise') && (easy ? strong && r[high] >= 11 || rand() < .12 : strong || rand() < .055)) return 'raise';
    if (answer) {
      const accept = strong || (easy ? r[high] >= 9 || t.includes(p) && beat != null && lead != null || rand() < .6 : r[high] >= 8 || t[0] === p || beat != null && lead != null);
      return accept ? f === 'special' ? 'go' : 'yes' : 'no';
    }
    if (easy) {
       
      const any = (a) => a[Math.floor(rand()*a.length)], calm = h.filter((c) => r[c] < 12);
      if (lead == null) return rand() < .3 && calm.length ? calm.at(-1) : any(calm.length ? calm : h);
      return beat == null ? low : rand() < .3 ? beat : any(h.filter((c) => c === beat || r[c] > r[beat] && r[c] < 12));
    }
    if (lead != null) return beat ?? low;
    return t[0] === p ? low : high;
  }
   
  return { start, firstSeat, legal, play, amount, choose: Levels.wrap((S) => (S.o.br ? 'trucobr' : 'truco') + (S.table ? '-4' : ''), choose, () => rand(), 1), seePartner, shown, original, count, flower, pack, tops, strength, result, random:(f) => { rand = f; }, useStream, get customDeal() { return rand !== dealStream; } };
})();
if (typeof module !== 'undefined') module.exports = Truco;
 
 
 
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
  const localStorage = Soli.store;
  const $ = (id) => document.getElementById(id), cfg = JSON.parse($('cfg').textContent), T = cfg.t, R = Truco;
  const br = cfg.game === 'trucobr', key = 'solicards-'+cfg.game, board = $('board');
   
  const view = br ? null : deckView(cfg);
  let pack = view ? view.pack : cfg.decks[0];
  Soli.watchStatus(board);
  const read = (k,d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const write = (k,v) => { try { localStorage.setItem(k,JSON.stringify(v)); } catch {   } };
  const rules = { ...Object.fromEntries(cfg.options.map((o) => [o.id,o.def])), ...read(key+'-rules',{}) };
  const root = document.documentElement, look = { table:'green', back:'red', cards:'classic', ...read('solicards-look',{}) };
  const paint = () => { for (const k in look) root.dataset[k] = look[k]; };
  const symbols = ['♠︎','♥︎','♣︎','♦︎'], ranks = ['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
  const rank = (c) => c%pack.cols, suit = (c) => Math.floor(c/pack.cols);
  const label = (c) => [pack.ranks[rank(c)],pack.of,pack.suits[suit(c)]].join(' ');
  const rhythm=T.tablePlay && TablePlay, replay=rhythm?.replay;
  if (replay) Object.assign(rules,replay.rules);
  let S = replay ? null : read(key)?.S, level = replay?.level ?? read(key+'-opt',2), timer, hint, cover = false;
  Soli.round?.(S?.turns);
   
  if (S?.o.flor && !S.table && S.show!=null && !S.tanto && R.flower(R.original(S,S.show))) {
    const award=S.awards[0];
    if (award && ['envido','real','falta'].includes(award.why)) award.why='flor';
  }
  board.classList.add('trucos',...br ? ['french'] : ['italian','national']);
  function dress() {
    if (view) { pack = view.pack; view.dress(); view.layout(); return; }
    board.style.setProperty('--cols',pack.cols); board.style.setProperty('--ratio',pack.ratio);
    if (pack.src) board.style.setProperty('--deck','url('+pack.src+')');
    root.style.setProperty('--back','url('+(pack.back || '/img/backs/solid-red.webp')+')');
  }
  dress(); paint();
  board.innerHTML = '<div id="rival"></div><div id="tricks"></div><div id="own"></div><div id="news" data-spoken></div><div id="calls"></div>';
  function card(c,won = false) {
    if (c == null) return '<span class="slot"></span>';
    if (c < 0) return '<span class="card"><i class="back"></i></span>';
    const r = rank(c), s = suit(c);
    const marks = br ? '<b>'+ranks[r]+'</b><u>'+symbols[s]+'</u><em>'+symbols[s]+'</em>' : '';
    return `<span role="img" aria-label="${label(c)}" class="card up${won ? ' sel' : ''}${br && s%2 ? ' red' : ''}${br && r>9 ? ' pic' : ''}"><i class="face" style="--s:${s};--r:${r}">${marks}</i></span>`;
  }
   
   
  let heard = [];
  const speech = (p) => {
    if (heard[p] != null) return heard[p];
    const a = S.said[p];
    if (!a) return '';
     
    if (!S.done && (a === 'yes' || a === 'no')) {
      const responder = S.table ? (S.caller+3)%4 : 1-S.caller;
      if (S.phase !== 'play' || (S.level && (p !== responder || a === 'no'))) return '';
    }
    return words(a);
  };
  function words(a) {
    const msg = T[a];
    if (a.startsWith('raise')) return br ? msg+'!' : '¡'+(a === 'raise2' ? msg : T.yes+', '+msg.toLowerCase())+'!';
    if (a === 'shrink') return T.shrinkFull;
    if (a === 'fold') return T.foldFull;
    return msg;
  }
  function seat(p,moves) {
    const mine = !p && moves.some((a) => typeof a === 'number'), id = p ? 'rival' : 'own';
    const cards = S.hand[p].map((c) => {
      if (!mine) return card((p ? R.shown(S,p) : S.done || !S.iron) ? c : -1);
      return `<button data-a="${cover ? -1-c : c}" aria-label="${label(c)}">${card(c,c === hint)}</button>`;
    }).join('');
    const value = S.tanto?.[p], text = value == null ? '' : typeof value === 'string' ? T[value] : value;
    const show = !p && !br && rules.count && !S.tanto, h = show && R.original(S,0), flor = show && S.o.flor && R.flower(h);
    const note = show ? (flor ? T.flor : T.envido)+' '+R.count(h,flor) : text;
    $(id).innerHTML = '<div class="spread">'+cards+'</div><div class="spoken" data-spoken><strong>'+speech(p)+'</strong><span>'+note+'</span></div>';
  }
  function score() {
    const row = (n,p) => {
      const good = !br && S.goal === 30 && n >= 15, v = Math.min(n,S.goal)-(good ? 15 : 0);
      const caption = S.goal === 30 ? ' '+(good ? '('+v+' '+(v === 1 ? T.buena : T.buenas)+')' : v === 1 ? T.mala : T.malas) : '';
      let marks = '';
      if (br) for (let i=0; i<12; i++) marks += '<i class="'+(i<n ? 'filled' : '')+'"></i>';
      else for (let i=0; i<15; i+=5) {
        const paths = ['M2 17V2','M2 2H17','M17 2V17','M17 17H2','M2 17L17 2'];
        marks += '<svg width="20" height="20"><path d="'+paths.slice(0,Math.max(0,v-i)).join('')+'"/></svg>';
      }
      return '<span><span>'+(S.table ? T.teams[p] : p ? T.cpu : T.you)+' <b>'+Math.min(n,S.goal)+'</b>'+(good ? '<small>'+caption+'</small>' : caption)+'</span><span aria-hidden="true">'+marks+'</span></span>';
    };
    $('scoreline').innerHTML = '<span class="goal">'+T.to+' <b>'+S.goal+'</b></span>'+S.score.map(row).join('');
  }
  function manilhas() {
    const top = R.tops(S.o,S.vira).map((c) => `<b class="${suit(c)%2 ? 'red' : ''}" style="--s:${suit(c)}" aria-label="${label(c)}">${ranks[rank(c)]}${symbols[suit(c)]}</b>`).join(' › ');
    return '<div class="order">'+(S.vira >= 0 ? T.vira+card(S.vira) : T.mineiro)+'<div>'+T.tops+'<div>'+top+'</div></div></div>';
  }
  function summary() {
    if (S.awards[0].p < 0) return T.drawHand;
    return S.awards.map(({p,n,why,shrink},i) => {
      const rival = !br && T.cpu === T.cardSeats.opponent ? T.rivalSubject : T.cpu;
      const verb = T.earned[p].replace('{}',rival);
      const who = i && S.awards[0].p === p ? '' : (i && (!p || rival === T.rivalSubject) ? verb.toLowerCase() : verb)+' ';
      const points = n+' '+(n === 1 ? T.point : T.pointsMany);
      const refused = !br && !S.tanto && ['envido','real','falta'].includes(why);
      const note=shrink ? ' («'+T.shrinkFull+'»)' : refused ? ' («'+T.no+'»)' : '';
      if (S.table) return (i ? T.pairEarned[p].toLowerCase() : T.pairEarned[p])+' '+points+' '+(why==='refused' || why==='special' && S.said[1-p]==='no' ? T.pairRefused : T.why[why])+note;
      if (br && (why === 'refused' || why === 'special' && S.said[1-p] === 'no')) {
        return (p ? T.you : T.cpu)+' '+T.why.refused+T.and+(p ? who : who.toLowerCase())+points;
      }
      return who+points+' '+T.why[why]+note;
    }).join(T.and)+'.';
  }
  const players = CardReview.seats(cfg,2,render);
  const places = ['near','left','top','right'], place = p => $('tricks').querySelector('.'+places[p]);
  function pairs() {
     
    const seats = [2,1,3,0].map(p=>{
      const reveal=R.shown(S,p) || p===2 && R.seePartner(S,0);
      const hand=p ? '<div class="hold'+(reveal ? ' open' : '')+'">'+S.hand[p].map(c=>card(reveal ? c : -1)).join('')+'</div>' : '';
      const name=(p===S.first ? T.firstSeat+' · ' : '')+players.names[p];
      const text=typeof S.tanto?.[p]==='number' ? (S.flowers ? T.flor : T.envido)+' '+S.tanto[p] : '';
      const spoken=[speech(p),text].filter(Boolean).join(' · ');
      const cards=[...S.played[p]].map((c,i)=>{
        const trick=S.history[i], high=trick && Math.max(...trick.map(([,x])=>S.power[x] ?? -1));
        return card(c,S.tricks[i]===p%2 && S.power[c]===high);
      });
       
      if (p && cards.length<3 && !S.done) cards.push(card());
      const laid='<div class="laid'+(S.played[p].length>S.tricks.length ? ' done' : '')+'">'+cards.join('')+'</div>';
      return '<section class="'+places[p]+(p===S.turn && !S.done ? ' active' : '')+'"><p><b>'+name+'</b> <small>'+spoken+'</small></p>'+
        (p===3 ? laid+hand : hand+laid)+'</section>';
    });
    const middle = !br ? '' : S.vira<0 ? T.mineiro : '<div>'+T.vira+card(S.vira)+'</div>';
    const tops = R.tops(S.o,S.vira).map(c=>`<b class="${suit(c)%2 ? 'red' : ''}" style="--s:${suit(c)}" aria-label="${label(c)}">${ranks[rank(c)]}${symbols[suit(c)]}</b>`).join('');
    $('rival').innerHTML='';
    $('tricks').innerHTML=seats.join('')+(br ? '<aside class="middle">'+middle+'<div>'+T.tops+'<p>'+tops+'</p></div></aside>' : '');
    CardReview.light([0,1,2,3].map(place),p=>p%2);
    S.played.forEach((a,p)=>a.forEach((c,i)=>{ if (c>=0) Object.assign(place(p).querySelector('.laid').children[i].dataset,{c,by:p}); }));
  }
  function render() {
    const moves = S.turn ? [] : R.legal(S), mine = !!moves.length;
    board.dataset.turn = mine ? 'me' : ''; board.dataset.phase = S.done ? 'end' : S.phase;
    $('hint').disabled = !mine || S.iron;
    Computer.free(mine || S.done,mine);
    players.resize(S.hand.length,!!S.table);
    board.classList.toggle('pairs',!!S.table);
    seat(0,moves); score();
    if (S.table) pairs();
    else {
      seat(1,moves);
      $('tricks').innerHTML = [0,1,2].map((i) => {
        const w = S.tricks[i], title = w == null ? i+1 : w < 0 ? T.tie : w ? T.cpu : T.you;
        return '<div>'+card(S.played[1][i],w === 1)+'<span>'+title+'</span>'+card(S.played[0][i],w === 0)+'</div>';
      }).join('')+(br ? manilhas() : '');
    }
    if (br) Soli.cardPrint(board);
    const amount = S.ladder[S.level + +(S.phase === 'raise')], over = S.winner != null, special = S.iron ? T.iron : S.special >= 0 ? T.special[+!!S.o.mineiro] : '';
    const mustFlor = moves.includes('flor');
    const call = mustFlor ? T.mustFlor : S.phase === 'side' ? (S.wait && mine ? T.priority : T[S.bid]) :
      S.phase === 'flowers' || S.phase === 'flower' || S.phase === 'both' ? T.flor :
      S.phase === 'contra' || S.phase === 'rest' ? T[S.phase] :
      S.phase === 'raise' && !br ? T['raise'+amount] : special || T.vale+' '+amount;
    const prompt = !mine ? T.waiting : mustFlor || S.iron ? '' : S.phase !== 'play' ? T.respond :
      !moves.includes('envido') && !moves.includes('raise') ? T.playCard : T.tap;
    if (S.done) {
      $('calls').replaceChildren(); $('news').textContent = '';
      $('endh').textContent = over ? S.winner ? T.matchLoss : T.matchWin : T.handEnd;
      const totals = S.score.map((n,p)=>(S.table ? T.teams[p] : players.names[p])+' '+Math.min(n,S.goal)).join(' · ');
      let why = summary();
      if (!br && S.tanto) {
        const flor = S.awards.some(a=>a.why==='flor' || a.why==='rest');
        if (S.table) {
          why+=' '+(flor ? T.flor : T.envido)+' · '+players.names[S.show]+' '+S.tanto[S.show];
        } else {
          const counts = players.names.map((_,p)=>R.count(R.original(S,p),flor));
          why += ' '+(flor ? T.flor : T.envido)+' · '+counts.map((n,p)=>players.names[p]+' '+n).join(' · ');
          if (counts[0] === counts[1]) why += ' · '+T.firstSeat+' '+players.names[S.first];
        }
      }
      if (S.table && S.tricks.length) {
        const results=S.tricks.map((t,i)=>(i+1)+'. '+(t<0 ? T.tie : T.teams[t]));
        $('endb').innerHTML='<p>'+results.join(' · ')+'</p>';
      } else $('endb').replaceChildren();
      $('endb').innerHTML += '<p>'+why+'</p>'+totals;
      $('endgo').textContent = over ? T.again : T.next;
      $('endgo').onclick = () => deal(over);
      rhythm?.finish(S);
       
      const gained=[0,1].map(p=>S.awards.reduce((n,a)=>n+(a.p===p ? a.n : 0),0));
      const [line,named]=S.awards[0].p<0 ? [T.drawHand,0] : HandEnd.rank(S.table ? T.teams : players.names,gained);
      Soli.told?.(S.awards.at(-1)?.p===0);
      HandEnd.show(T,line+(over ? ' · '+$('endh').textContent : ''),{won:(over ? S.winner : S.awards.at(-1)?.p)===0,short:!over,room:{...HandEnd.from($('calls')),top:HandEnd.from($('news')).top},named});  
      return;
    }
    $('news').innerHTML =
      '<b>'+call+'</b>'+(prompt ? ' · '+prompt : '');
    $('calls').innerHTML = moves.filter((a) => typeof a === 'string').map((a) => {
      const n = R.amount(S,a), msg = a === 'raise' ? T['raise'+n] : T[a];
      const points = !br && S.goal === 30 && Math.max(...S.score)<15 && (a === 'falta' || a === 'yes' && S.phase === 'side' && S.bid === 'falta') ? T.match : n;
      return `<button data-a="${a}"${hint === a ? ' class="best"' : ''}>${msg}${a === 'flip' ? '' : ' <small>· '+points+'</small>'}</button>`;
    }).join('')+(moves.some((a) => a < 0) ? '<button data-a="cover" aria-pressed="'+cover+'">'+T.cover+'</button>' : '');
  }
  function update(delay = 450) {
    level=Computer.variant((br?'trucobr':'truco')+(S.table?'-4':''),level);
    Computer.cancel(timer); cover = false; hint = null;
    if (!replay) write(key,{ S });
    render();
    if (S.turn && !S.done) timer = Computer.next(async()=>move(await Computer.reply(R,S,level)),delay);
  }
  function deal(fresh) {
    EndShow.reset(); Computer.reset(); Computer.forget(); rhythm?.reset(); heard = [];
    const options=fresh ? {...rules,br} : S.o;
    const prev=replay ? {score:replay.rest} : fresh ? null : S;
    const first=replay?.first ?? R.firstSeat(options,prev,Math.random);
    S=rhythm && !R.customDeal ? rhythm.deal(R.useStream,level,options,first,0,prev?.score || [0,0],()=>R.start(options,prev,first)) : R.start(options,prev);
    update(1800);  
  }
  function move(a) {
    const p = S.turn, next = () => update(typeof a === 'string' ? 1550 : 450);
     
    const hand = S.table && (p ? place(p).querySelector('.hold') : $('own').querySelector('[data-a="'+a+'"]')), from = hand && Travel.spot(hand);
    if (!R.play(S,a)) return;
    if (!p) Soli.played();
    if (typeof a !== 'string') { if (!S.said[p].startsWith('raise')) heard[p] = ''; }
    else if (a !== 'flip') heard[p] = words(S.said[p] || a);
    if (S.table) Travel.draw(next,{from:()=>from}); else next();
  }
  let hold = 0;
  board.onclick = (ev) => {
    const a = ev.target.closest('button')?.dataset.a;
    if (!a) return;
    if (a === 'next') return deal(S.winner != null);
    if (a === 'cover') { cover = !cover; hint = null; return render(); }
    if (S.turn || ev.detail && ev.timeStamp < hold) return;
    if (ev.detail) hold = ev.timeStamp + 400;
    move(isNaN(+a) ? a : +a);
  };
  $('hint').onclick = () => { hint = R.choose(S,3); cover = false; render(); };
  $('new').onclick = () => CardReview.confirmNew(T, (S.turns || S.score.some(Boolean)) && S.winner == null, () => deal(true));
  $('opt').value = level;
  $('opt').onchange = () => { level = +$('opt').value; write(key+'-opt',level); };
  const panel = $('rulesBox');
  function options() {
    panel.innerHTML = '<h2>'+T.rules+'</h2>'+cfg.options.map((o) => {
      const name = '<span>'+o.label+'<small>'+o.note+'</small></span>', off = o.id === 'clean' && !rules.mineiro;
      const input = o.values ? name+`<select data-o="${o.id}"${off ? ' disabled' : ''}>`+o.values.map((v,i) =>
        `<option value="${v}"${(off ? 0 : rules[o.id]) === v ? ' selected' : ''}>${o.names[i]}</option>`).join('')+'</select>' :
        `<input type="checkbox" data-o="${o.id}"${rules[o.id] ? ' checked' : ''}>`+name;
      return '<label class="opt">'+input+'</label>';
    }).join('')+'<p class="note">'+T.rulesNote+'</p><button class="done">'+T.done+'</button>';
     
    const count = panel.querySelector('[data-o="count"]');
    if (count) panel.querySelector('.note').after(count.closest('label'));
  }
  $('rules').onclick = () => { options(); panel.showModal(); };
  panel.onclick = (e) => { if (e.target === panel || e.target.closest('.done')) panel.close(); };
  panel.onchange = ({ target:b }) => {
    rules[b.dataset.o] = b.type === 'checkbox' ? b.checked : +b.value; write(key+'-rules',rules);
    if (b.dataset.o === 'mineiro') options();
    render();
  };
  const sty = $('sty');
  $('style').setAttribute('aria-label',T.style);
  sty.innerHTML = Object.entries({ table:['green','blue','wine','night'], back:['red','blue','green','black'], ...br && { cards:['classic','holdem','four','big','old'] } }).map(([k,v]) =>
    '<div>'+v.map((x) => `<button class="sw sw-${k}" data-k="${k}" data-v="${x}" aria-label="${T.styles[k]} ${T.styles[x]}"></button>`).join('')+'</div>').join('');
  sty.onclick = (ev) => {
    const b = ev.target.closest('button'); if (!b) { if (ev.target === sty) sty.close(); return; }
    look[b.dataset.k] = b.dataset.v; write('solicards-look',look); paint(); render();
  };
  view?.palette(() => { dress(); render(); });
  $('style').onclick = () => sty.showModal();
  Computer.undo(() => ({ S,heard }),was => {
    EndShow.reset(); $('end').hidden = true; board.closest('.desk').inert = false; rhythm?.reset();
    ({ S,heard } = was); rhythm?.restore(R.useStream,S); update();
  });
   
  addEventListener('resize',() => { view?.layout(); render(); });
  if (S) { rhythm?.restore(R.useStream,S); update(S.turns ? 450 : 1800); } else deal(true);
})();
