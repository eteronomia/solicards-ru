 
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
 
 
var Ur = (() => {
  const routes = [
    [null,19,18,17,16,8,9,10,11,12,13,14,15,23,22,null],
    [null,3,2,1,0,8,9,10,11,12,13,14,15,7,6,null]
  ];
  const shared = 0x1fe0, flowers = (1<<4)|(1<<8)|(1<<14);
  const weight = [1,4,6,4,1];
  function count(bits) {
    let n=0;
    for (;bits;bits&=bits-1) n++;
    return n;
  }
  const start = () => ({turn:0,opening:[],cast:true,board:[0,0],home:[0,0]});
  const reserve = (s,p) => 7-s.home[p]-count(s.board[p]);
  const value = mask => Number.isInteger(mask) && mask>=0 && mask<16 ? count(mask) : undefined;
  const trail = (p,from,n) => routes[p].slice(from+1,from+n+1);
   
  function sources(mine,theirs,home,n) {
    if (!n) return 0;
    const available=mine | +(count(mine)+home<7);
    const blocked=mine | (theirs & (1<<8));
    return available & ((0xffff & ~blocked) >>> n);
  }
  function options(s) {
    if (s.cast || s.winner!=null) return 0;
    const p=s.turn;
    return sources(s.board[p],s.board[1-p],s.home[p],s.last.n);
  }
  function move(s,from) {
    const by=s.turn, n=s.last.n, to=from+n, bit=1<<to;
    return {by,n,from,to,code:from,mask:s.mask,
      caught:!!(s.board[1-by]&shared&bit),again:!!(flowers&bit)};
  }
  function legal(s) {
    const list=[];
    for (let bits=options(s);bits;bits&=bits-1) list.push(move(s,31-Math.clz32(bits&-bits)));
    return list;
  }
   
  function roll(s,mask) {
    const n=value(mask);
    if (!s.cast || s.winner!=null || n==null) return false;
    s.mask=mask;
    s.last={by:s.turn,n,mask};
    if (s.opening) {
      if (s.opening.length===2) s.opening=[];
      s.opening.push(n);
      if (s.opening.length===1) s.turn=1;
      else {
        const [a,b]=s.opening;
        s.turn=+(b>a);
        if (a!==b) {
          s.last.first=s.opening;
          s.opening=null;
        }
      }
    } else {
      s.cast=false;
      if (!options(s)) {
        s.last.pass=n?'blocked':'zero';
        s.cast=true;
        s.turn=1-s.turn;
      }
    }
    return true;
  }
   
  function play(s,code,history) {
    if (!Number.isInteger(code) || code<0 || code>14 || !(options(s)&(1<<code))) return false;
    if (history) history.push({...s,board:s.board.slice(),home:s.home.slice(),last:{...s.last}});
    const m=move(s,code), {by,from,to,caught,again}=m;
    s.last=m;
    s.board[by]&=~(1<<from);
    if (caught) s.board[1-by]&=~(1<<to);
    if (to===15) s.home[by]++;
    else s.board[by]|=1<<to;
    if (s.home[by]===7) s.winner=by;
    else {
      s.cast=true;
      if (!again) s.turn=1-by;
    }
    return true;
  }

  function undo(s,history) {
    if (!history?.length) return false;
    delete s.winner;
    Object.assign(s,history.pop());
    return true;
  }

   
   
  function worth(a,b,h) {
    const targets=a & shared & ~(1<<8);
    let score=h*16+(a&(1<<8)?3:0);
    for (let x=a;x;x&=x-1) score+=31-Math.clz32(x&-x);
    for (let n=1;n<=4;n++) {
      const hits=targets & (b<<n);
      if (hits) score-=(31-Math.clz32(hits))*weight[n]/32;
    }
    return score;
  }
  const evaluate=(a,b,h,k)=>worth(a,b,h)-worth(b,a,k)+2.4;
   
  function chance(a,b,h,k) {
    let total=0;
    for (let n=0;n<=4;n++) {
      let bits=sources(a,b,h,n);
      let best=bits ? -Infinity : -evaluate(b,a,k,h);
      for (;bits;bits&=bits-1) {
        const src=bits&-bits, dst=src<<n;
        const x=(a&~src)|(dst&0x7fff), y=b&~(dst&shared), z=h+(dst>>>15);
        const v=z===7?120:dst&flowers?evaluate(x,y,z,k):-evaluate(y,x,k,z);
        best=Math.max(best,v);
      }
      total+=weight[n]*best;
    }
    return total/16;
  }
   
  function choose(s,level,random=Math.random) {
    const moves=legal(s);
    if (!moves.length) return;
    if (moves.length===1) return moves[0].code;
    if (level===1) return moves[Math.floor(random()*moves.length)].code;
    const p=s.turn, h=s.home[p], k=s.home[1-p];
    let best=-Infinity, code;
    for (const m of moves) {
      const {from,to,caught,again}=m;
      let v;
      if (level===2) {
        v=(caught?4:0)+(again?3:0)+(to>=13?2:0)+random()*16;
      } else {
        const a=(s.board[p]&~(1<<from)) | (to===15?0:1<<to);
        const b=s.board[1-p]&~(shared&(1<<to)), z=h+ +(to===15);
        v=z===7?120:(again?chance(a,b,z,k):-chance(b,a,k,z))+random()*18;
      }
      if (v>best) { best=v; code=m.code; }
    }
    return code;
  }
  return {start,reserve,value,roll,legal,play,undo,trail,routes,choose};
})();
if (typeof module==='object') module.exports=Ur;
 
 
var UrBoard=(()=>{
  const W=1492, H=592;
  const cell=n=>[n%8,n>>3];
  const left=c=>(116+180*c)/W*100, top=r=>(116+180*r)/H*100;
  const place=([c,r])=>'left:'+left(c).toFixed(2)+'%;top:'+top(r).toFixed(2)+'%';
  const row=side=>side?0:2;
   
  const gate=side=>[4,row(side)], exit=side=>[5,row(side)];
  const disc=side=>'/img/ur-'+(side?'black':'white')+'.svg';
  const die=up=>'/img/ur-'+(up?'tip':'plain')+'.svg';
  const flowers=[0,6,11,16,22];
  return {W,H,cell,left,top,place,row,gate,exit,disc,die,flowers};
})();
if(typeof module==='object') module.exports=UrBoard;
(()=>{
  const C=Ur, B=UrBoard, $=id=>document.getElementById(id), board=$('board'), T=JSON.parse($('cfg').textContent).t;
  const key='solicards-ur-'+Soli.edition;
  const read=(k,d)=>{ try { return JSON.parse(Soli.store.getItem(k))??d; } catch { return d; } };
  const write=(k,v)=>{ try { Soli.store.setItem(k,JSON.stringify(v)); } catch {} };
  const say=(text,...x)=>text.replaceAll('{}',()=>x.shift());
  const quiet=matchMedia('(prefers-reduced-motion: reduce)');
  const look=read('solicards-look',{}), HOME=15;
  let s, timer, settled, hint, level=read(key+'-opt',2);
  $('end').querySelector('.fan')?.remove();
  const over=()=>s.winner!=null, mine=()=>!over() && (Friends.active?Friends.mine:!s.turn);
  const color=side=>T.teams[side];
  const disc=side=>'<img src="'+B.disc(side)+'" alt="" draggable="false">';

  const seat=side=>'<section class="urSeat" data-side="'+side+'"><strong dir="auto"></strong><div class="urWait"></div><p dir="auto"></p><div class="urHome"></div></section>';
  board.innerHTML='<div class="urTable" dir="ltr">'+seat(1)+
    '<div class="urField"><img class="urWood" src="/img/ur-board.webp" width="1492" height="592" alt="" draggable="false"><div class="urMarks"></div><div class="urMen"></div></div>'+seat(0)+'</div>'+
    '<div class="urPanel"><div class="urHand"><button class="urDice" id="urDice" dir="ltr"></button><div class="urActs"></div></div>'+
    '<div class="urNote" role="status" dir="auto"></div></div>';
  const part=name=>board.querySelector('.'+name), side=n=>board.querySelector('.urSeat[data-side="'+n+'"]');

   
  function did(l) {
    const c=color(l.by);
    if(l.pass) return l.n?say(T.stuck,c,l.n):say(T.zero,c);
    if(l.from==null) return say(T.threw,c,l.n);
    if(l.caught) return say(T.caught,c);
    if(l.to===HOME) return say(T.gotHome,c);
    return l.again?say(T.flower,c):say(T.moved,c,l.n);
  }
  function words(can,moves) {
     
    const l=s.last||{}, c=color(s.turn), told=s.last && !Friends.active?did(l):'';
    if(over()) return [closing(),''];
    if(s.opening) return [s.opening.length===2?T.tie:T.high,told];
    if(l.first) return [say(T.first,c),color(0)+' '+l.first[0]+' · '+color(1)+' '+l.first[1]];
    if(s.cast) return [say(l.again?T.more:T.turn,c),told];
    return [say(T.move,c,l.n),can?(moves.some(m=>!m.from)?T.enter:T.pick):''];
  }
  const closing=()=>say(T.lastHome,color(s.winner))+' '+say(T.others,color(1-s.winner),s.home[1-s.winner]);

  function paint(motion) {
    const can=mine(), moves=can?C.legal(s):[], l=s.last||{}, w=s.turn, alone=!Friends.active;
    board.dataset.turn=over()?'end':can?'me':'other';
     
    Computer.free(alone && (can || over()),alone && can && !s.cast);
    const at=(cl,spot,more='',tag='i')=>'<'+tag+' class="'+cl+'" style="'+B.place(spot)+'"'+more+'></'+tag+'>';
    const spot=(p,step)=>step===HOME?B.exit(p):step?B.cell(C.routes[p][step]):B.gate(p);
    let marks='', men='';
    if(l.from!=null) {
      if(l.from) marks+=at('urStep urFrom',spot(l.by,l.from));
      for(let d=l.from+1;d<=l.to && d<HOME;d++) marks+=at('urStep'+(d===l.to?' urLast':''),spot(l.by,d));
    }
    for(const m of moves) if(m.from) marks+=at('urRim'+(hint===m.code?' on':''),spot(w,m.from))+at('urFoot',spot(w,m.from));
    for(const p of [1,0]) for(let d=1;d<HOME;d++) if(s.board[p]>>d&1) {
      const go=p===w && moves.some(m=>m.from===d), label=color(p)+' · '+d+'/'+HOME;
      men+='<'+(go?'button data-code="'+d+'"':'span')+' class="urMan'+(go?' go':'')+(go && hint===d?' tip':'')+'" data-who="'+p+'" data-at="'+d+'" style="'+B.place(spot(p,d))+'"'+
        (go?'':' role="img"')+' aria-label="'+label+'">'+disc(p)+'</'+(go?'button':'span')+'>';
    }
     
    const rings=moves.map(m=>at('urRing'+(m.caught?' hit':'')+(hint===m.code?' tip':''),spot(w,m.to),' data-code="'+m.code+'" aria-label="'+color(w)+' '+m.from+' → '+m.to+'"','button')).join('');
    part('urMarks').innerHTML=marks;
    part('urMen').innerHTML=men+rings;
    for(const p of [0,1]) {
       
      const box=side(p), enter=p===w && moves.some(m=>!m.from), line=(n,fresh)=>Array.from({length:n},(_,i)=>'<i'+(fresh && i===n-1?' class="urNew"':'')+'>'+disc(p)+'</i>').join('');
      box.classList.toggle('active',p===w && !over());
      box.querySelector('strong').textContent=Friends.active?color(p):p?T.cpu:T.you;
      box.querySelector('.urWait').innerHTML='<'+(enter?'button data-code="0" aria-label="'+color(p)+' · '+T.start+'"':'div')+' class="urLine'+(enter?' go':'')+(enter && hint===0?' tip':'')+'">'+
        line(C.reserve(s,p),l.caught && l.by!==p)+'</'+(enter?'button':'div')+'>';
      box.querySelector('p').innerHTML=T.home+' <bdi><b>'+s.home[p]+'</b>/7</bdi>';
      box.querySelector('.urHome').innerHTML=line(s.home[p],l.to===HOME && l.by===p);
    }
     
    const cast=can && s.cast, dice=$('urDice'), mask=s.mask??5;
    dice.innerHTML=[0,1,2,3].map(i=>'<img src="'+B.die(mask>>i&1)+'" alt="" width="50" height="48" draggable="false">').join('')+'<b>'+(s.mask==null?'':C.value(mask))+'</b>';
    dice.disabled=!cast;
    dice.setAttribute('aria-label',s.mask==null?T.cast:T.up+': '+C.value(mask));
    part('urActs').innerHTML=cast?'<button id="urCast">'+T.cast+'</button>':'';
    const [big,small]=words(can,moves);
    part('urNote').innerHTML='<strong>'+big+'</strong><span>'+small+'</span>';
    $('hint').disabled=!can || !!cast;
    return motion && !quiet.matches?move(l,spot):0;
  }
   
  function move(l,spot) {
    if(l.from==null) {
      $('urDice').querySelectorAll('img').forEach((img,i)=>img.animate(
        [{translate:(i%2?9:-7)+'px -24px',rotate:(i%2?-260:220)+'deg',scale:1.15},{translate:'0 3px',rotate:'0deg',offset:.8},{translate:'0 0',rotate:'0deg'}],
        {duration:Computer.delay(330+i*45),easing:'ease-out'}));
      $('urDice').querySelector('b').animate([{opacity:0},{opacity:0,offset:.99},{opacity:1}],{duration:Computer.delay(420)});
      return Computer.delay(560);
    }
    const time=Computer.delay(260+170*l.n), field=part('urField').getBoundingClientRect(), p=l.by;
    const point=([c,r])=>[field.left+B.left(c)/100*field.width,field.top+B.top(r)/100*field.height];
    const middle=el=>{ const r=el.getBoundingClientRect(); return [r.left+r.width/2,r.top+r.height/2]; };
    const home=l.to===HOME, el=home?side(p).querySelector('.urHome').lastElementChild:part('urMen').querySelector('[data-who="'+p+'"][data-at="'+l.to+'"]');
    const end=middle(el), wide=part('urMen').clientWidth*.0895;
    const line=side(p).querySelector('.urLine'), last=line.lastElementChild, from=last || line;
    const stops=[l.from?point(spot(p,l.from)):middle(from)];
    for(let d=l.from+1;d<=l.to;d++) stops.push(point(spot(p,d)));
    if(home) stops.push(end);
    const grow=home?wide/el.clientWidth:1;
    el.classList.add('walk');
     
    const put=(x,y)=>home?x+'px '+y+'px':'calc(-50% + '+x+'px) calc(-50% + '+y+'px)';
    el.animate(stops.map(([x,y],i)=>({translate:put(x-end[0],y-end[1]),scale:home && i<stops.length-1?grow:1})),{duration:time,easing:'ease-in-out'});
    setTimeout(()=>el.classList.remove('walk'),time);
    if(!l.caught) return time;
     
    const back=side(1-p).querySelector('.urLine').lastElementChild, [x,y]=middle(back), [a,b]=point(spot(p,l.to)), turn=Computer.delay(460);
    back.animate([{translate:(a-x)+'px '+(b-y)+'px',scale:wide/back.clientWidth},{translate:'0 0',scale:1}],{delay:time,duration:turn,easing:'ease-in-out',fill:'backwards'});
    return time+turn;
  }
  function finish() {
    const won=!s.winner, line=closing();
    $('endh').textContent=won?T.won:T.lost;
    $('endb').textContent=line;
    $('endgo').textContent=T.again;
    EndShow.review(T,line,{won,anchor:part('urHand')});
  }
  function update(motion) {
    clearTimeout(timer); clearTimeout(settled);
    hint=null;
    const wait=paint(motion);
    if(Friends.active) return wait;
    write(key,s);
    if(over()) { if(wait) settled=setTimeout(finish,wait); else finish(); }
     
    else if(!mine()) timer=Computer.schedule(()=>go(s.cast?null:C.choose(s,level)),wait/Computer.delay(1)+(s.last?.pass?1150:s.cast?480:560),true);
  }
   
  function go(code) {
    if(Friends.active) return code==null?Friends.roll():Friends.play(code);
    if(code==null) C.roll(s,Math.floor(Math.random()*16));
    else if(!C.play(s,code)) return;
    update(true);
  }
   
  function near(e) {
    const reach=Math.max(26,part('urField').clientWidth*.07);
    let best, least=reach;
    for(const b of part('urField').querySelectorAll('[data-code]')) {
      const r=b.getBoundingClientRect(), d=Math.hypot(r.left+r.width/2-e.clientX,r.top+r.height/2-e.clientY);
      if(d<least) { least=d; best=b; }
    }
    return best;
  }
  part('urTable').onclick=e=>{
    if(!mine() || s.cast) return;
    const b=e.target.closest('[data-code]') || e.detail && near(e);
    if(b) { if(!Friends.active) Soli.moved?.(); go(+b.dataset.code); if(!e.detail) focus(); }
  };
  part('urPanel').onclick=e=>{
    const b=e.target.closest('button');
    if(!b || b.disabled || !mine() || !s.cast) return;
    if(!Friends.active) Soli.played();
    go(); if(!e.detail) focus();
  };
   
  const focus=()=>requestAnimationFrame(()=>(board.querySelector('.urMan.go,.urLine.go') || $('urCast'))?.focus({preventScroll:true}));
  $('hint').onclick=()=>{
    if(!mine()) return;
    hint=C.choose(s,3,()=>.5); paint();
    Soli.hintFocus(board.querySelector('.urRing.tip'));
  };
  function fresh() {
    EndShow.reset(); Computer.reset(); Computer.forget();
    $('end').hidden=true; board.closest('.desk').inert=false;
    s=C.start(); update();
  }
  $('new').onclick=()=>over() || !s.last?fresh():Soli.confirmNew(T,fresh);
  $('endgo').onclick=fresh;
  $('opt').value=level;
  $('opt').onchange=()=>write(key+'-opt',level=+$('opt').value);
  const sty=$('sty'), dress=()=>document.documentElement.dataset.table=look.table||'green';
  sty.innerHTML='<div data-row="table">'+['green','blue','wine','night'].map(v=>'<button class="sw sw-table" data-v="'+v+'" aria-label="'+T.styles[v]+'"></button>').join('')+'</div>';
  sty.onclick=({target:b})=>{
    if(b===sty) sty.close();
    if(b.dataset.v) { look.table=b.dataset.v; write('solicards-look',look); dress(); }
  };
  $('style').onclick=()=>sty.showModal();
  if($('urPrint')) $('urPrint').onclick=()=>window.print();
  dress();
  Computer.undo(()=>({s}),was=>{
    EndShow.reset(); $('end').hidden=true; board.closest('.desk').inert=false;
    s=was.s; update();
  });
  Friends.mount(C,{},(state,step)=>{
    clearTimeout(timer);
    if(!state) return 0;
    s=state;
    return update(!!step)/Computer.delay(1)+(s.last?.pass?1150:s.cast?380:620);
  },state=>state.last?did(state.last):'',T.teams,null,()=>closing());
  Friends.solo(()=>{
    s=read(key); if(s?.board?.length!==2 || s.home?.length!==2) s=C.start();
    Soli.round?.(s.last);
    update();
  });
})();
