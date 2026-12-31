 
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
 
var Tysiac=(() => {
  const deck=Array.from({length:24},(_,i) => i), defaults={players:3};
  const suit=c => Math.floor(c/6), points=deck.map(c => [0,2,3,4,10,11][c%6]), values=[40,100,60,80];
  const sum=a => a.reduce((n,c) => n+points[c],0), mate=c => c%6===2 || c%6===3 ? c^1 : -1;
  const meld=(h,c) => h.includes(mate(c)) ? values[suit(c)] : 0;
  const limit=h => Math.min(360,h.reduce((v,c) => v+(c%6===2 ? meld(h,c) : 0),120));
  let rand=Math.random;
  function shuffle(d) {
    for (let i=d.length-1;i>0;i--) { const j=Math.floor(rand()*(i+1)), c=d[i]; d[i]=d[j]; d[j]=c; }
    return d;
  }
  function start({players:n=3}={},dealer=Math.floor(rand()*n),d=shuffle(deck.slice()),total=Array(n).fill(0)) {
    const solo=(dealer+1)%n, size=n===3 ? 7 : 10, calls=Array(n).fill(null);
    calls[solo]=100;
    return {n,dealer,total,phase:'bid',solo,turn:(solo+1)%n,bid:100,calls,
      hand:calls.map((_,p) => d.slice(p*size,(p+1)*size)), musik:d.slice(n*size), shown:[],given:[],
      trick:[],history:[],trump:-1,bonus:total.map(() => 0),pts:total.map(() => 0),excluded:total.map(() => 0),known:total.map(() => [])};
  }
  const beats=(c,b,t) => suit(c)===suit(b) ? c>b : suit(c)===t;
  function bestCard(trick,t) {
    return trick.reduce((a,x) => beats(x[1],a[1],t) ? x : a);
  }
  function follow(h,trick,t) {
    if (!trick.length) return h;
    const lead=suit(trick[0][1]), same=h.filter(c => suit(c)===lead), pool=same.length ? same : h;
    const b=bestCard(trick,t)[1], higher=pool.filter(c => beats(c,b,t));
    return higher.length ? higher : pool;
  }
  const legal=s => follow(s.hand[s.turn],s.trick,s.trump);
   
  const reason=(s,c) => {
    const lead=suit(s.trick[0][1]);
    return !s.hand[s.turn].some(x => suit(x)===lead) ? 'cut' : suit(c)===lead ? 'beat' : 'follow';
  };
  function play(s,c) {
    const {hand,turn:p,trick,n}=s, h=hand[p];
    if (!legal(s).includes(c)) throw Error('Illegal play');
     
    if (trick.length) {
      for (const x of deck) if (!follow([c,x],trick,s.trump).includes(c)) s.excluded[p]|=1<<x;
    } else if (meld(h,c)) {
      s.bonus[p]+=meld(h,c); s.trump=suit(c); s.known[p].push(mate(c));
    } else if (mate(c)>=0) s.excluded[p]|=1<<mate(c);
    h.splice(h.indexOf(c),1); trick.push([p,c]); s.turn=(p+1)%n;
    if (trick.length<n) return;
    const w=bestCard(trick,s.trump)[0];
    s.pts[w]+=sum(trick.map(x => x[1])); s.history.push(trick); s.trick=[]; s.turn=w;
    if (!h.length) { s.phase='done'; s.pts[w]+=sum(s.musik); }
    return w;
  }
  function move(s,x) {
    const {phase,turn:p,hand,n,calls,bid}=s, h=hand[p];
    if (phase==='bid') {
      if (x!==0 && (x!==bid+10 || x>limit(h))) throw Error('Bid');
      calls[p]=x;
      if (x) { s.solo=p; s.bid=x; }
      do { s.turn=(s.turn+1)%n; } while (calls[s.turn]===0);
      if (s.turn===s.solo) s.phase='take';
    } else if (phase==='take') {
      if (x!==0 && !(n===2 && x===1)) throw Error('Musik');
      const a=s.musik.splice(2*x,n);
      if (bid>100) s.shown=a;
      h.push(...a); s.phase='give';
    } else if (phase==='give') {
      if (x.length!==2 || x[0]===x[1] || !x.every(c => h.includes(c))) throw Error('Give');
      hand[p]=h.filter(c => !x.includes(c)); s.given=x.slice();
      if (n===2) s.musik.push(...x);
      else x.forEach((c,i) => hand[(p+i+1)%n].push(c));
      s.phase='raise';
    } else if (phase==='raise') {
      if (!Number.isInteger(x) || x%10 || x<bid || x>Math.max(bid,limit(h))) throw Error('Contract');
      s.bid=x; s.phase='play';
    } else if (phase==='play') return play(s,x);
  }
  const round=x => Math.floor((x+4)/10)*10;
  function score(s) {
    const raw=s.pts.map((x,p) => x+s.bonus[p]), win=raw[s.solo]>=s.bid;
    const delta=raw.map((x,p) => p===s.solo ? win ? s.bid : -s.bid : Math.min(round(x),990-s.total[p]));
    const total=delta.map((x,p) => s.total[p]+x);
    return {raw,win,delta,total,over:total[s.solo]>=1000};
  }

   
  function view(s) {
    const {n,turn:p,solo:d,trick,phase,trump,bid,pts,bonus,excluded,shown}=s;
    const known=s.known.map(a => a.slice()), out=[];
    if (p===d) {
      if (n===3) s.given.forEach((c,i) => known[(p+1+i)%n].push(c));
      else out.push(...s.given);
    }
    const seen=s.history.flat().concat(trick).map(x => x[1]);
    return {n,p,d,trick,phase,trump,bid,excluded,shown,known,out,seen,h:s.hand[p],raw:pts.map((x,i) => x+bonus[i])};
  }
   
   
  function sampler(v) {
    const {n,p,h,seen,out,known,excluded,trick}=v, a=(p+1)%n, b=n===3 ? (a+1)%n : -1;
    const left=[],right=out.slice(),pool=[];
    for (const c of deck) {
      if (h.includes(c)||seen.includes(c)||out.includes(c)) continue;
      if (known[a].includes(c) || b>=0 && excluded[b] & (1<<c)) left.push(c);
      else if (b>=0 && known[b].includes(c) || excluded[a] & (1<<c)) right.push(c);
      else pool.push(c);
    }
    const cut=h.length-Number(trick.some(x => x[0]===a))-left.length;
    return () => {
      shuffle(pool);
      const hand=[]; hand[p]=h.slice(); hand[a]=left.concat(pool.slice(0,cut));
      const rest=right.concat(pool.slice(cut));
      if (b>=0) hand[b]=rest;
      return {hand,extra:b<0 ? sum(rest) : 0};
    };
  }
  function best(a,f) {
    let pick,top=-Infinity;
    for (const c of a) { const x=f(c); if (x>top) { top=x; pick=c; } }
    return pick;
  }
   
   
  function policy(h,lead,b,t) {
    let pick,top=-Infinity;
    for (const c of h) {
      const pair=meld(h,c);
      const x=lead<0 ? pair-c%2+points[c]+(c%6===5 ? 10 : 0) :
        (suit(c)===lead ? 100 : 0)+(beats(c,b,t) ? 70 : 0)-points[c]-(pair ? 12 : 0);
      if (x>top) { top=x; pick=c; }
    }
    return pick;
  }
  const quick=(h,trick,t) => policy(h,trick.length ? suit(trick[0][1]) : -1,trick.length ? bestCard(trick,t)[1] : -1,t);
  function rollout(v,{hand,extra},first) {
    const a=hand.map(h => h.slice()), raw=v.raw.slice(), trick=v.trick;
    let t=v.trump,p=v.p,k=trick.length,lead=k ? suit(trick[0][1]) : -1,pot=0,b=-1,w;
    for (const [q,c] of trick) {
      if (b<0 || beats(c,b,t)) { b=c; w=q; }
      pot+=points[c];
    }
    while (a[p].length) {
      const h=a[p], c=first??policy(h,lead,b,t); first=undefined;
      if (!k) {
        lead=suit(c);
        const value=meld(h,c);
        if (value) { raw[p]+=value; t=lead; }
      }
      if (!k || beats(c,b,t)) { b=c; w=p; }
      h.splice(h.indexOf(c),1); pot+=points[c];
      if (++k===v.n) {
        p=w; raw[p]+=pot; k=pot=0; lead=-1;
      } else p=(p+1)%v.n;
    }
    raw[p]+=extra;
    return raw;
  }
  const cost=(h,c) => points[c]+(meld(h,c) || (mate(c)>=0 ? 8 : 0));
  const poor=h => h.slice().sort((a,b) => cost(h,a)-cost(h,b)), cheap=h => poor(h).slice(0,2);
  function give(v,pair,world) {
    const {p,n}=v, hand=world.hand.map(h => h.slice());
    hand[p]=v.h.filter(c => !pair.includes(c));
    if (n===3) pair.forEach((c,i) => hand[(p+i+1)%n].push(c));
    return {hand,extra:world.extra+(n===2 ? sum(pair) : 0)};
  }
  function plan(v) {
    const {h,p,n}=v, pool=deck.filter(c => !h.includes(c)), pairs=[];
    for (const c of h) for (const x of h) if (x>c && !meld(h,c) && !meld(h,x)) pairs.push([c,x]);
    if (!pairs.length) pairs.push(cheap(h));
     
     
    const scores=pairs.map(() => 0), until=performance.now()+55;
    for (let i=0;i<24;i++) {
      shuffle(pool);
      const hand=[]; hand[p]=h; hand[(p+1)%n]=pool.slice(0,n===3 ? 7 : 10);
      if (n===3) hand[(p+2)%n]=pool.slice(7);
      const w={hand,extra:n===2 ? sum(pool.slice(10)) : 0};
      for (let j=0;j<pairs.length;j++) {
        const raw=rollout(v,give(v,pairs[j],w)), x=raw[p];
        scores[j]+=x+(x>=v.bid ? v.bid : 0)-(raw.reduce((a,b) => a+b)-x)/(n-1);
      }
      if (performance.now()>until) break;
    }
    return pairs[scores.indexOf(Math.max(...scores))];
  }
  function estimate(v) {
    const {h,p,n,phase}=v, pool=deck.filter(c => !h.includes(c)), sample=sampler(v), scores=[];
    for (let i=0;i<64;i++) {
      if (phase==='bid') {
        shuffle(pool);
        const full=h.concat(pool.slice(0,n)), hand=[];
        hand[p]=full; hand[(p+1)%n]=pool.slice(n,n===3 ? 10 : 12);
        if (n===3) hand[(p+2)%n]=pool.slice(10);
        scores.push(rollout(v,give({...v,h:full},cheap(full),{hand,extra:n===2 ? sum(pool.slice(12)) : 0}))[p]);
      } else scores.push(rollout(v,sample())[p]);
    }
    scores.sort((a,b) => a-b);
    return Math.floor(scores[phase==='bid' ? 26 : 6]/10)*10;
  }
  function choose(v) {
    const until=performance.now()+55;
    const {h,trick,trump,p,d,bid,n}=v, moves=follow(h,trick,trump);
    if (moves.length===1) return moves[0];
    const sample=sampler(v), scores=deck.map(() => 0);
    for (let i=0;i<24;i++) {
      const w=sample();
      for (const c of moves) {
        const raw=rollout(v,w,c), made=raw[d]>=bid ? bid : -bid;
        scores[c]+=raw[p]+(p===d ? made : -made/(n-1))-(raw.reduce((a,b) => a+b)-raw[p])/(n-1);
      }
      if (performance.now()>until) break;
    }
    return best([quick(h,trick,trump),...moves],c => scores[c]);
  }
   
  function careless(h,trick,t) {
    const moves=follow(h,trick,t), loose=moves.filter(c => !meld(h,c));
    return !loose.length || !trick.length && loose.length<moves.length || rand()<.5 ? quick(h,trick,t) : loose[Math.floor(rand()*loose.length)];
  }
  function decide(s,level,cache={}) {
    const v=view(s), {phase,h,bid,n,trick,trump}=v;
    if (phase==='bid' || phase==='raise') {
      const max=limit(h), rule=max-120+h.reduce((a,c) => a+(c%6===5 ? 20 : c%6===4 ? 10 : 0),0);
      if (phase==='bid') {
         
        const offer=Math.min(max,cache.limit?? (cache.limit =level===3 ? estimate(v) : rule+(level===2 ? 20 : 10*Math.floor(rand()*5))));
        return offer>=bid+10 ? bid+10 : 0;
      }
      return Math.max(bid,Math.min(max,level===3 ? estimate(v) : level===2 ? rule : rand()<.5 ? bid : rule+10));
    }
    if (phase==='take') return n===2 && rand()<.5 ? 1 : 0;
    if (phase==='give') return level===3 ? plan(v) : level===2 ? cheap(h) : shuffle(poor(h).slice(0,4)).slice(0,2);
    return level===3 ? choose(v) : level===2 ? quick(h,trick,trump) : careless(h,trick,trump);
  }
   
  const player=Levels.wrap(s => s.n===2 ? 'tysiac2' : 'tysiac',decide,() => rand(),1);
  return {deck,points,values,suit,sum,meld,limit,start,legal,reason,move,score,view,sampler,decide:player,defaults,random:f => rand=f};
})();
if (typeof module!=='undefined') module.exports=Tysiac;
(() => {
  const localStorage = Soli.store;
  const $=id => document.getElementById(id), cfg=JSON.parse($('cfg').textContent), T=cfg.t, R=Tysiac, pack=cfg.decks[0];
  const board=$('board'), KEY='solicards-tysiac', RKEY=KEY+'-rules', OPTS=cfg.options;
  const read=(k,d) => { try { return JSON.parse(localStorage.getItem(k))??d; } catch { return d; } };
  const write=(k,v) => { try { localStorage.setItem(k,JSON.stringify(v)); } catch {   } };
  const rules={...R.defaults,...read(RKEY,{})};
  const players=CardReview.seats(cfg,3,render);
  T.names=players.names;
  const name=p => T.names[p], signed=n => n>0 ? '+'+n : String(n), esc=s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;');
  const saved=read(KEY,{});
  let S=saved.S||R.start(rules), level=read(KEY+'-opt',2), cache=[{},{},{}];
  Soli.round?.(S.history.length || S.calls[0]!=null && S.calls[0]!==100 || S.trick.some(t=>t[0]===0));
  let chosen=0, picks=[], reveal=false, collect=false, timer, message='';
  const arrived=Soli.arrivals();
  const add=(tag,cls) => { const e=document.createElement(tag); e.className=cls; board.append(e); return e; };
  const tags=[0,1,2].map(() => add('span','tag')), box=add('div','pick'), call=add('div','contract');
  call.setAttribute('role','status'); box.setAttribute('aria-live','polite');
  const su=R.suit, rk=c => [8,10,11,12,9,0][c%6];
  const label=c => pack.ranks[rk(c)]+' '+pack.suits[su(c)], face=c=>CardReview.mini(rk(c),su(c),label(c),short(c),sign(c));
  const short=c => ['9','W','D','K','10','A'][c%6], sign=c => ['♠︎','♥︎','♣︎','♦︎'][su(c)];
  const cards=R.deck.map(c => {
    const e=add('div','card'+(su(c)%2 ? ' red' : '')+(rk(c)>9 ? ' pic' : ''));
    e.dataset.c=c;
    e.innerHTML='<i class="face" style="--s:'+su(c)+';--r:'+rk(c)+'"><b'+(rk(c)===10 ? ' class="walet"' : '')+'>'+short(c)+'</b><u>'+sign(c)+'</u><em>'+sign(c)+'</em></i><i class="back"></i>';
    e.onclick=() => tap(c);
    e.onkeydown=ev => { if (ev.key==='Enter'||ev.key===' ') { ev.preventDefault(); tap(c); } };
    return e;
  });
  const note=add('div','notice'), slots=[0,1].map(() => add('div','slot'));
  const action=(id,text,off=false) => '<button data-a="'+id+'"'+(off ? ' disabled' : '')+'>'+text+'</button>';
  function ask() {
    const {phase,bid,n}=S, max=R.limit(S.hand[0]);
    if (reveal) return action('next','Dalej');
    if (phase==='bid') return (bid<max ? action(bid+10,bid+10) : '')+action(0,'Pas');
    if (phase==='take') return n===3 ? action(0,'Weź musik') : action(0,'Lewy musik')+action(1,'Prawy musik');
    if (phase==='give') return action('give',n===3 ? 'Oddaj karty' : 'Odłóż karty',picks.length!==2 || picks.includes(null));
    if (phase==='raise') {
      let html='';
      for (let i=bid;i<=Math.max(bid,max);i+=10) html+='<option'+(i===chosen?' selected':'')+'>'+i+'</option>';
      return '<p>Za ile grasz?</p><select aria-label="Punkty">'+html+'</select>'+action('raise','Gram');
    }
    return '';
  }
   
  let space=null;
  function render() {
    players.resize(S.n);
    const {phase,n,turn,solo,bid,trump,hand}=S, give=phase==='give' && !turn && !reveal, play=phase==='play'||collect;
    const W=board.clientWidth, cx=W/2, narrow=W<700, split=narrow && hand[0].length>6;
    const phone=narrow && innerHeight>=innerWidth, room=Soli.height()-board.getBoundingClientRect().top-scrollY-64;
    const flat=Soli.sideways() && (play || phase==='done');
    board.classList.toggle('side-trick',flat);
    const seat = p => W/2 + (p===1 ? -1 : 1)*W*(flat ? .32 : .25);
    const H=flat?innerHeight-44:phone?Math.max(344,room+16):Math.max(give ? split ? 384 : 340 : Math.min(542,Math.max(470,room+56)),Math.min(room,690));
    const cols=narrow ? 6 : Math.max(8,hand[0].length);
    const cw=Math.min(narrow ? 60 : 103,(W-12)/cols-5,((give && !phone ? H : Math.max(H,542))-(give && !phone ? 92 : 180))/(narrow ? 5.8 : 4)), ch=cw*1.454;
    const low=H-6-ch-(split ? ch+6 : 0), back=phone?22:flat?52:Math.min(ch*.62,78), top=back+(phone?52:87), cy=(top+low-36)/2+(!phone && play && H<542 ? 6 : 0);
    const me=!collect && !turn && phase!=='done', legal=me && play ? R.legal(S) : [], put=new Map();
    board.style.height=H+'px'; board.style.setProperty('--cw',cw+'px'); board.style.setProperty('--ch',ch+'px');
    board.classList.toggle('jumbo',cw<84 || look.cards==='big'); Soli.styleRow('cards',cw>=84 || Soli.real(cw));
    $('hint').disabled=!me || reveal;
    Computer.free(me || phase==='done',me && !reveal);
    Computer.review(phase==='play' && S.history.length ? () => CardReview.last(S.history.at(-1),S.trick[0]?.[0] ?? S.turn,T.names,face) : null);
    if (!me) unhint();
    board.dataset.turn=me ? 'me' : ''; board.dataset.phase=phase;
    function row(h,x,y,k,z,face=true,step=cw+5) {
      h.forEach((c,i) => put.set(c,[x+(i-(h.length-1)/2)*step,y,k,z+i,face]));
    }
    const found=(solo ? S.shown : S.found) || [];
    const mine=hand[0].filter(c => !reveal || !found.includes(c)).sort((a,b) => a-b), cut=split ? Math.ceil(mine.length/2) : mine.length;
    row(mine.slice(0,cut),cx,low,1,300); row(mine.slice(cut),cx,low+ch+6,1,320);
    for (let p=1;p<n;p++) row(hand[p].filter(c => !reveal || !found.includes(c)),n===2 && !flat ? cx : seat(p),3,back/ch,100,false,Math.min(cw*.34,(W*.43-back/1.454)/hand[p].length));
    if (reveal) {
      const k=phone?.54:Math.min(1,(low-top-142)/ch);
      row(found,phone?W*.2:cx,cy-(phone?0:25)-k*ch/2,k,200,true,k*cw+6);
    } else if (phase==='bid'||phase==='take') {
      const k=phone?.52:Math.min(1,(low-36-top-112)/ch);
      if (n===3) row(S.musik,phone?W*.17:cx,cy-(phone?0:42)-ch*k/2,k,200,false,k*cw*.8);
      else for (const i of [0,1]) row(S.musik.slice(i*2,i*2+2),cx+(i ? 1 : -1)*(phone?W*.41:Math.max(58,k*cw)),cy-(phone?0:42)-ch*k/2,k,200,false,k*cw*.45);
    }
    const trick=(collect || S.phase==='done') && S.history.length ? S.history.at(-1) : S.trick;
     
    const from=back+54, free=low-(split ? 36 : 70)-from, size=phone ? Math.min(1,free/ch) : 1, step=phone ? Math.max(0,Math.min(.56*ch,free-ch*size)) : .56*ch;
    const ty=phone ? from+(free-ch*size-step)/2 : Math.max(cy-ch*.78,back+77);  
    for (const [p,c] of trick) {
      const x=n===3 ? [0,-1.12,1.12][p] : p ? -.57 : .57;
      put.set(c,[cx+x*cw,flat?(low-ch)/2:ty+(p ? 0 : step),size,400,true]);
    }
     
    const heaps=[[],[],[]];
    S.history.forEach((t,i) => {
      const w=(S.history[i+1] || S.trick)[0]?.[0] ?? S.turn;
      if (t!==trick) heaps[w].push(...t.map(x => x[1]));
    });
    if (play || S.phase==='done') heaps.forEach((h,p) => {
       
      const right=cx+cut*(cw+5)/2+8, k=p ? back/ch : 1, side=cw*k/2+6, left=p===1 && (n===3 || flat);
      const far=(Math.min(cw*.34,(W*.43-back/1.454)/7)*6+cw*k)/2+cw*k/2+10, seated=n===2 ? cx : seat(p);
      const x=!p ? W-cw/2-3 : flat ? left ? side : W-side : left ? Math.max(side,seated-far) : Math.min(W-side,seated+far);
      const y=p ? flat ? top : 3 : right<x-cw/2 ? low : low-34;
      h.slice(-5).forEach((c,i) => { const d=Math.min(h.length,12)*.3-(4-i)*.3; put.set(c,[x-d,y-d,k,10+i,false]); });
    });
     
    const next=[0,1].find(i => picks[i]==null);
     
    const sy=top+(phone?28:10), k=Math.min(1,(low-sy-41)/ch);
    board.classList.toggle('giving',give);
    slots.forEach((e,i) => {
      e.hidden=!give;
      if (!give) return;
      const x=cx+(i ? 1 : -1)*Math.min(W*.34,Math.max(118,cw*1.6));
      e.classList.toggle('recipient',i===next);
      e.innerHTML='<span>'+(n===3 ? name(i+1) : 'Karta '+(i+1))+'</span>';
      Object.assign(e.style,{left:x+'px',top:sy+'px',width:cw*k+'px',height:ch*k+'px'});
      if (picks[i]!=null) put.set(picks[i],[x,sy,k,410,true]);
    });
    const news=arrived(S.hand[0]);
    cards.forEach((e,c) => {
      const pos=put.get(c); e.hidden=!pos;
      if (!pos) return;
      const [x,y,k,z,face]=pos, active=me && hand[0].includes(c) && (play || give);
      e.style.transform='translate('+(x-cw/2)+'px,'+(y-ch*(1-k)/2)+'px) scale('+k+')'; e.style.zIndex=z;
      e.classList.toggle('up',face); e.classList.toggle('mine',active); e.classList.toggle('drawn',face && news.has(c));
      e.classList.toggle('no',active && play && !legal.includes(c)); e.classList.toggle('closing',(collect || S.phase==='done') && trick.some(([p,id])=>p===turn && id===c));
      e.setAttribute('aria-label',face ? label(c) : 'Zakryta karta'); e.tabIndex=active ? 0 : -1;
      e.setAttribute('role',active ? 'button' : 'img');
    });
    tags.forEach((e,p) => {
      e.hidden=p>=n || (!p && give);
      if (e.hidden) return;
      e.style.left=(p && (n===3 || flat) ? seat(p) : cx)+'px'; e.style.top=(p ? back+(phone?14:23) : phase==='done' && !flat && !phone ? Math.max(low-23,ty+ch*1.56+18) : low-23)+'px';
      e.classList.toggle('on',turn===p && !collect);
      const points=S.pts[p]+S.bonus[p], x=phase==='bid' ? S.calls[p]===0 ? 'pas' : S.calls[p] : play || phase==='done' && S.history.length ? points+' pkt' : '';
      e.textContent=name(p)+(x ? ' · '+x : '');
    });
    CardReview.light(tags,null,hand,cards,trick);
    call.style.top=(back+(phone?39:59))+'px';
    const contract=phase==='bid' ? 'Licytacja · '+name(solo) :
      !play && phase!=='done' ? name(solo)+' · min.' : solo ? name(solo)+' gra za' : 'Grasz za';
    call.textContent=contract+' '+bid+'  |  Atut · '+(trump<0 ? 'brak' : pack.suits[trump]);
    const text=me ? ask() : '';
    box.hidden=!text; box.innerHTML=text;
    box.style.top=(give ? sy+k*ch/2 : reveal ? cy+Math.min(ch,low-top-142)/2+20 : phase==='bid'||phase==='take' ? cy+Math.min(ch,low-36-top-112)/2+6 : cy)+'px';
    if (phone && !give) {
      const beside=reveal || n===3 && (phase==='bid'||phase==='take');
      box.style.left=beside?'64%':'50%';
      box.style.top=cy+'px';
    } else box.style.left='';
    note.style.top=(low-(give ? 23 : 58))+'px';
    note.textContent=message;
    if (give || phase==='raise') {
      note.textContent=found.length ? 'Musik · '+found.map(c => short(c)+sign(c)).join('  ') : '';
    }
    if (give) {
      if (note.textContent) call.textContent=note.textContent;
      note.textContent=next==null ? (n===3 ? 'Naciśnij „Oddaj karty”' : 'Naciśnij „Odłóż karty”') :
        n===3 ? 'Wybierz kartę dla gracza „'+name(next+1)+'”' : 'Wybierz kartę do odłożenia';
    }
    note.style.left='';
    if (reveal) {
      note.textContent='Musik';
      if (phone && innerWidth < 390) {
        note.style.left='20%';
        note.style.top=(cy+ch*.27+16)+'px';
      } else note.style.top=(phone?low-45:cy-46-Math.min(ch,low-top-142)/2)+'px';
    }
    if (phase==='play' && !S.history.length && solo && n===3 && !message) {
      const c=S.given[(n-solo)%n-1]; note.textContent='Dostajesz '+short(c)+sign(c);
    }
    if (flat) note.style.top=(back+low)/2+'px';  
     
    if (phone && split && play) { note.style.top=low-23+'px'; tags[0].hidden=!!note.textContent; }
    space=hand[0].length ? null : {top:low,bottom:H,left:0,right:heaps[0].length ? cw+13 : 0};
    if (phase==='done') HandEnd.place(space);
    $('scoreline').innerHTML=(S.phase==='done' ? R.score(S).total : S.total).map((x,p) => '<span>'+name(p)+' <b>'+x+'</b></span>').join('');
  }
  function finish() {
    const r=R.score(S), p=S.solo;
    const row=(title,a,cls='') => '<tr class="'+cls+'"><th>'+title+'</th>'+a.map(x => '<td>'+x+'</td>').join('')+'</tr>';
    $('endh').textContent=r.over ? p ? 'Wygrywa '+name(p) : 'Wygrywasz!' : T.handEnd;
    $('endb').innerHTML='<p>'+name(p)+' · '+r.raw[p]+' (cel '+S.bid+')</p><table><thead><tr><th></th>'+
      S.total.map((_,i) => '<th>'+name(i)+'</th>').join('')+'</tr></thead><tbody>'+row('Karty',S.pts)+row('Meldunki',S.bonus)+
      row('Zapis',r.delta.map(signed),'sum')+row('Razem',r.total,'sum')+'</tbody></table>';
    $('endgo').textContent=r.over ? 'Nowa partia' : T.next;
    $('endgo').onclick=() => start(r.over ? null : r.total);
    const tricks=S.history.map((trick,i)=>({trick,winner:S.history[i+1]?.[0][0] ?? S.turn}));
    $('endb').innerHTML+=CardReview.tricks(tricks,T.names,face,trick=>R.sum(trick.map(x=>x[1])));
    const musik=S.musik.length ? CardReview.rows([S.musik],['Musik · '+name(S.turn)],face,c=>R.sum([c])) : '';
    $('endb').innerHTML+=musik;
    const [line,named]=HandEnd.rank(T.names,r.delta);
    Soli.told?.(r.delta[0]>Math.max(...r.delta.slice(1)));
    HandEnd.show(T,line+(r.over ? ' · '+$('endh').textContent : ''),{won:r.over ? !p : r.delta[0]>Math.max(...r.delta.slice(1)),short:!r.over,room:space,named});
  }
  function start(total) {
    arrived([]); EndShow.reset(); Computer.reset(); Computer.forget();
    Computer.cancel(timer); chosen=0; reveal=false; collect=false; message=''; picks=[]; cache=[{},{},{}];
    S=total ? R.start({players:S.n},(S.dealer+1)%S.n,undefined,total) : R.start(rules);
    $('end').hidden=true; advance();
     
    if (!total && !Soli.sideways() && $('rules').getBoundingClientRect().top < 0)
      $('rules').scrollIntoView({block:'nearest',behavior:'instant'});
  }
  function advance() {
    collect=false; write(KEY,{S}); render();
    if (S.phase==='done') return finish();
    if (S.turn) timer=Computer.next(() => step(R.decide(S,level,cache[S.turn])),S.phase==='give' ? 1600 : 730);
  }
  function unhint() { board.querySelectorAll('.hint').forEach(e => e.classList.remove('hint')); }
  function step(x) {
    unhint();
    chosen=0;
    const {turn:p,phase}=S;
    if (!p && phase==='take') S.found=S.musik.slice(x*2,x*2+S.n);
    if (!S.trick.length) message='';
    if (phase==='play' && !S.trick.length) {
      const v=R.meld(S.hand[p],x);
      if (v) message=name(p)+' · Meldunek '+v;
    }
    const w=R.move(S,x);
    if (!p) Soli.played();
    reveal=phase==='take' && (!p || S.shown.length>0);
    picks=[];
    if (w>=0) {
      write(KEY,{S}); collect=true; render(); timer=setTimeout(() => { message=''; advance(); },Computer.delay(1100));
    } else advance();
  }
  function tap(c) {
    if (collect || reveal || S.turn || !S.hand[0].includes(c)) return;
    if (S.phase==='give') {
      const i=picks.indexOf(c);
      if (i>=0) picks[i]=null;
      else if (picks.indexOf(null)>=0) picks[picks.indexOf(null)]=c;
      else if (picks.length<2) picks.push(c);
      render();
    } else if (S.phase==='play') {
      if (R.legal(S).includes(c)) step(c);
      else { message={follow:'Dołóż do koloru.',beat:'Musisz przebić.',cut:'Musisz przebić atutem.'}[R.reason(S,c)]; render(); }
    }
  }
   
  board.addEventListener('click',ev => { if (collect) { ev.stopPropagation(); Computer.cancel(timer); message=''; advance(); } },true);
  box.onclick=ev => {
    const id=ev.target.closest('button')?.dataset.a;
    if (!id || S.turn || collect) return;
    if (id==='next') { reveal=false; return render(); }
    step(id==='give' ? picks : id==='raise' ? Number(box.querySelector('select').value) : Number(id));
  };
  box.onchange=ev => { chosen=Number(ev.target.value); };
  $('hint').onclick=() => {
    if (collect || reveal || S.turn || S.phase==='done') return;
    const x=R.decide(S,3,S.phase==='bid' ? cache[0] : undefined);
    if (S.phase==='give') {
      picks=x.slice(); render();
      return [...picks.map(c => cards[c]),box.querySelector('[data-a=give]')].forEach(e => e?.classList.add('hint'));
    }
    if (S.phase==='raise') box.querySelector('select').value=chosen=x;
    const e=S.phase==='play' ? cards[x] : box.querySelector('[data-a="'+(S.phase==='raise' ? 'raise' : x)+'"]');
    unhint();
    e.classList.add('hint');
  };
  $('new').onclick=() => CardReview.confirmNew(T, S.phase!=='done' || !R.score(S).over, () => start());
  $('opt').value=level;
  $('opt').onchange=() => { level=Number($('opt').value); cache=[{},{},{}]; write(KEY+'-opt',level); render(); };
  const panel = $('rulesBox');
  if (panel) {
    const fill = () => { panel.innerHTML = `<h2>${esc(T.rules)}</h2>${OPTS.map((o) => (o.values ? `<label class="opt"><span>${esc(o.label)}${o.note ? `<small>${esc(o.note)}</small>` : ''}</span><select data-o="${o.id}">${o.values.map((v, i) => `<option value="${v}"${String(rules[o.id]) === String(v) ? ' selected' : ''}>${esc(o.names?.[i] ?? v)}</option>`).join('')}</select></label>` : `<label class="opt"><input type="checkbox" data-o="${o.id}"${rules[o.id] ? ' checked' : ''}> <span>${esc(o.label)}${o.note ? `<small>${esc(o.note)}</small>` : ''}</span></label>`)).join('')}<p class="note">${esc(T.rulesNote)}</p><button type="button" class="done">${esc(T.done)}</button>`; };
    $('rules').onclick = () => { fill(); panel.showModal(); };
    panel.addEventListener('click', (ev) => { if (ev.target === panel || ev.target.closest('.done')) panel.close(); });
    panel.addEventListener('change', (ev) => { const o = ev.target.dataset.o; if (!o) return; rules[o] = ev.target.type === 'checkbox' ? ev.target.checked : Number(ev.target.value); try { localStorage.setItem(RKEY, JSON.stringify(rules)); } catch {   } });
  }
  const root = document.documentElement, look = { table: 'green', back: 'red', cards: 'classic' }; try { Object.assign(look, JSON.parse(localStorage.getItem('solicards-look') || '{}')); } catch {   }
  const paint = () => { for (const k in look) root.dataset[k] = look[k]; }; paint();
  const sty = $('sty');
  sty.innerHTML = Object.entries({ table: ['green', 'blue', 'wine', 'night'], back: ['red', 'blue', 'green', 'black'], cards: ['classic', 'holdem', 'four', 'big', 'old'] }).map(([k, v]) => `<div data-row="${k}">${v.map((x) => `<button type="button" class="sw sw-${k}" data-k="${k}" data-v="${x}" aria-label="${T.styles[k]} · ${T.styles[x]}"></button>`).join('')}</div>`).join('');
  sty.onclick = (ev) => { const b = ev.target.closest('button'); if (!b) { if (ev.target === sty) sty.close(); return; } look[b.dataset.k] = b.dataset.v; try { localStorage.setItem('solicards-look', JSON.stringify(look)); } catch {   } paint(); render(); };
  $('style').onclick = () => sty.showModal();

  Computer.undo(() => S,was => {
    arrived([]); EndShow.reset(); $('end').hidden=true; board.closest('.desk').inert=false;
    Computer.cancel(timer); chosen=0; reveal=false; message=''; picks=[]; cache=[{},{},{}];
    S=was; advance();
  });
  $('end').classList.add('tysiac-end');
  addEventListener('resize',render);
  advance();
  requestAnimationFrame(() => requestAnimationFrame(() => board.classList.add('ready')));
})();
