 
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
 
 
 
const SearchCode = (() => {
  const letters='ABCDEFGHJKLMNPRSTUVWXYZ', sizes=[8,10,12], SEEDS=65536;
  function encode(bank,theme,n,seed) {
    if (![bank,theme,seed].every(Number.isInteger) || bank<0 || bank>=512 ||
        theme<0 || theme>=32 || !sizes.includes(n) || seed<0 || seed>=SEEDS) throw RangeError('Grid code');
    let value=((bank*32+theme)*3+sizes.indexOf(n))*SEEDS+seed, code='', sum=0;
    for (let i=1;i<=7;i++) {
      const digit=value%23;
      sum+=digit*i;
      code+=letters[digit];
      value=Math.floor(value/23);
    }
    return code+letters[sum%23];
  }
  function decode(input) {
     
    if (typeof input!=='string' || !/^[a-z]{8}$/i.test(input.trim())) return;
    const code=input.trim().toUpperCase();
    let value=0;
    for (let i=6;i>=0;i--) {
      const digit=letters.indexOf(code[i]);
      if (digit<0) return;
      value=value*23+digit;
    }
    const seed=value%SEEDS;
    value=Math.floor(value/SEEDS);
    const n=sizes[value%3], theme=Math.floor(value/3)%32, bank=Math.floor(value/96);
    if (bank<512 && code===encode(bank,theme,n,seed)) return {bank,theme,n,seed};
  }
   
   
  const GRADED=256, DAYS=SEEDS/2, FIRST=20000;
   
   
  const LATE=6, SHEETS=10000;
   
  function of({bank,version,theme,n,seed,date}) {
    if (version===2) {
      const number=date ? seed-FIRST+DAYS : seed;
      return number>=(date ? DAYS : 0) && number<(date ? SEEDS : DAYS) ? encode(bank+GRADED,theme,n,number) : '';
    }
    if (theme<LATE) return seed<SEEDS ? encode(bank,theme,n,seed) : '';
    const sheet=seed-(theme+1)*SHEETS;
    if (sheet>=0 && sheet<SHEETS) return encode(bank,theme,n,sheet);
    return seed>=SHEETS && seed<SEEDS ? encode(bank,theme,n,seed) : '';
  }
  function parse(input) {
    const grid=decode(input);
    if (!grid) return;
    if (grid.bank<GRADED) {
      if (grid.theme>=LATE && grid.seed<SHEETS) grid.seed+=(grid.theme+1)*SHEETS;
      return grid;
    }
    grid.bank-=GRADED;
    grid.version=2;
    if (grid.seed>=DAYS) {
      grid.seed+=FIRST-DAYS;
      grid.date=new Date(grid.seed*864e5).toISOString().slice(0,10);
    }
    return grid;
  }
  return {encode,decode,of,parse};
})();
if (typeof module!=='undefined') module.exports=SearchCode;

SearchCode.pages=["/word-search/","/es/sopa-de-letras/","/pt/caca-palavras/","/fr/mots-meles/","/de/wortsuche/","/it/cerca-parole/","/nl/woordzoeker/","/pl/wykreslanka/","/tr/kelime-bulmaca/","/ru/filvord/","/el/kryptolexo/","/sv/ordjakt/","/no/ordjakt/","/da/ordjagt/","/fi/sanajahti/","/cs/osmismerky/","/sk/osemsmerovky/","/hu/szokereso/","/ro/cauta-cuvinte/","/bg/tarsene-na-dumi/","/hr/osmosmjerka/","/sr/osmosmerka/","/sl/iskanje-besed/","/lt/zodziu-paieska/","/lv/vardu-meklesana/","/et/sonaotsing/","/ca/sopa-de-lletres/","/is/ordaleit/","/uk/filvord/","/id/cari-kata/","/vi/tim-tu/","/ja/kotoba-sagashi/","/ko/daneo-chatgi/","/zh/zhao-ci-yu/","/zh-tw/zhao-ci-yu/","/th/game-ha-kham/","/ar/al-bahth-an-al-kalimat/","/he/tifzoret/","/hi/shabd-khoj/","/az/soz-axtarisi/","/uz/soz-topish/","/bn/shobdo-khoja/","/fil/hanap-salita/","/ms/cari-perkataan/","/ka/sitqvebis-dzebna/","/kk/soz-izdeu/","/fa/kalame-yabi/","/pt-pt/sopa-de-letras/","/sq/gjej-fjalet/","/ne/shabda-khoj/","/ur/alfaz-ki-talash/","/te/padala-veta/","/mk/osumnasochnik/","/sw/tafuta-maneno/","/christmas-word-search/","/halloween-word-search/","/thanksgiving-word-search/","/easter-word-search/","/valentines-word-search/","/spring-word-search/","/summer-word-search/","/fall-word-search/","/winter-word-search/","/animal-word-search/","/food-word-search/","/printable-word-search/","/pt-pt/sopa-de-letras-para-imprimir/","/pt-pt/sopa-de-letras-de-natal/","/pt-pt/sopa-de-letras-de-animais/","/pt-pt/sopa-de-letras-da-pascoa/","/pt-pt/sopa-de-letras-de-carnaval/","/es/sopa-de-letras-de-navidad/","/es/sopa-de-letras-dia-de-muertos/","/es/sopa-de-letras-de-animales/","/es/sopa-de-letras-de-frutas/","/es/sopa-de-letras-para-imprimir/","/pt/caca-palavras-de-natal/","/pt/caca-palavras-festa-junina/","/pt/caca-palavras-de-animais/","/pt/caca-palavras-de-frutas/","/pt/caca-palavras-para-imprimir/","/fr/mots-meles-a-imprimer/","/nl/woordzoeker/","/ta/sol-thedal/","/mr/shabdashodh/","/ml/vaakkukal-thirayoo/","/kn/pada-hudukata/","/gu/shabdo-shodho/","/pa/shabad-labbho/"];
 
 
const fitLetters = places => {
  const pen=document.createElement('canvas').getContext('2d'), widths=new Map();
  pen.font='700 100px '+getComputedStyle(document.body).fontFamily;
  for (const el of places) {
    const c=el.textContent;
    if (!widths.has(c)) widths.set(c,pen.measureText(c).width/100);
    if (widths.get(c)>1.1) el.style.setProperty('--wide',widths.get(c).toFixed(2));
  }
};
 
 
const WordSearch = (() => {
  const reverse = s => s.split('').reverse().join('');
  const cache = new Map();
  function lines(n) {
    if (cache.has(n)) return cache.get(n);
    const all = [];
    for (const [dx,dy] of [[1,0],[0,1],[1,1],[-1,1]]) {
      for (let i=0; i<n*n; i++) {
        let x=i%n, y=Math.floor(i/n);
        if (x-dx>=0 && x-dx<n && y>=dy) continue;
        const line=[];
        for (; x>=0 && x<n && y<n; x+=dx,y+=dy) line.push(y*n+x);
        all.push(line);
      }
    }
    cache.set(n,all);
    return all;
  }

  const wordCount = n => n===8 ? 5 : n===10 ? 7 : 9;
  function make({alphabet,groups,blocked,plain},theme,n,seed) {
    function random(limit) {
      seed = (Math.imul(seed,1664525)+1013904223) >>> 0;
      return Math.floor(seed / 4294967296 * limit);
    }
    const group = groups[theme];
    const count = group.custom ? group.words.length : wordCount(n);
     
     
    const beginner = group.custom ? group.easy : n===8 && (group.levels || group.grades || seed<65536);
    const pool = (group.levels?.[n] || group.words).filter(w=>w.length<=n);
    const rank = new Map();
    if (group.grades) {
      const recent=group.recent || [];
      for (const [i,w] of group.words.entries()) {
        const grade=group.grades[i], age=recent.indexOf(w)+1;
        const hard=n===8 && grade===3;
        rank.set(w,Number(hard)*4*(recent.length+1)+4*age+Math.abs(grade-(n-6)/2));
      }
    }
    const index = Object.create(null);
    function add(s,id) {
      let node = index;
      for (const c of s) node = node[c] || (node[c] = {});
      node.id = id;
    }
    for (const s of blocked) add(s,-1);
     
    const bare = plain && alphabet.map((c,k)=>/^[A-Z]./.test(c.normalize('NFD')) ? alphabet.indexOf(c.normalize('NFD')[0]) : k);
    const grid = Array(n*n);
    const decode = c => alphabet[c.charCodeAt(0)-256];
     
     
    function check(fixed,paths) {
      const seen = new Set();
      for (const line of lines(n)) for (let i=0; i<line.length; i++) {
        let node=index;
        for (let j=i; j<line.length; j++) {
          node=node[grid[line[j]]];
          if (!node) break;
          if (node.id===undefined) continue;
           
           
          if (node.id===-1 && (group.levels || group.custom) && paths.some(path=>{
            const a=path.indexOf(line[i]), b=path.indexOf(line[j]);
            return a>=0 && b>=0 && Math.abs(a-b)===j-i;
          })) continue;
          const path=paths[node.id];
          if (path && (path[0]===line[i] && path.at(-1)===line[j] ||
                       path[0]===line[j] && path.at(-1)===line[i])) {
            seen.add(node.id);
            continue;
          }
          for (let k=j; k>=i; k--) if (!fixed[line[k]]) return line[k];
          return -1;
        }
      }
      return seen.size===count ? null : -1;
    }
    for (let round=0; round<(group.custom ? 36 : 300); round++) {
      grid.fill('');
      const paths=[], chosen=[];
      const order=pool.slice();
      for (let i=order.length-1;i>0;i--) {
        const j=random(i+1);
        [order[i],order[j]]=[order[j],order[i]];
      }
       
       
      if (group.grades && round<20) order.sort((a,b)=>rank.get(a)-rank.get(b));
      for (const w of order) {
        if (chosen.some(v=>[v,reverse(v)].some(r=>r.includes(w)||w.includes(r)))) continue;
        chosen.push(w);
        if (chosen.length===count) break;
      }
      if (chosen.length<count) continue;
      chosen.sort((a,b)=>b.length-a.length);
      for (const word of chosen) {
        for (let attempt=0; attempt<100; attempt++) {
          const [dx,dy]=[[1,0],[0,1],[1,1],[-1,1]][random(beginner ? 2 : 4)];
          const x=random(n-Math.abs(dx)*(word.length-1))+(dx<0 ? word.length-1 : 0);
          const y=random(n-dy*(word.length-1));
          const path=Array.from(word,(_,j)=>x+y*n+j*(dx+n*dy));
          if (!beginner && random(2)) path.reverse();
          if (path.some((p,j)=>grid[p] && grid[p]!==word[j])) continue;
          path.forEach((p,j)=>grid[p]=word[j]);
          paths.push(path);
          break;
        }
        if (paths.length!==chosen.indexOf(word)+1) break;
      }
      if (paths.length!==count) continue;
      chosen.forEach((w,i)=>{ add(w,i); add(reverse(w),i); });
      const fixed=grid.slice();
       
      const own=[...new Set(chosen.join(''))];
      const filler=()=>{
        const k=random(alphabet.length), c=String.fromCharCode(256+k);
        return !bare || bare[k]===k || own.includes(c) ? c : bare[k]<0 ? own[k%own.length] : String.fromCharCode(256+bare[k]);
      };
      for (let i=0;i<grid.length;i++) if (!grid[i]) grid[i]=filler();
      for (let k=0;k<100;k++) {
        const p=check(fixed,paths);
        if (p===null) return {n,theme,cells:grid.map(decode),paths,words:chosen.map(w=>[...w].map(decode).join(''))};
        if (p<0) break;
        grid[p]=filler();
      }
      chosen.forEach(w=>{ add(w,blocked.includes(w)?-1:undefined); add(reverse(w),blocked.includes(reverse(w))?-1:undefined); });
    }
    if (group.custom) return null;
    throw Error('Cannot place '+groups[theme].name+' on '+n);
  }
  const calendar = typeof nearby==='function' ? nearby : require('./season-dates.js');
  function daily(data,date,country=globalThis.soliCountry) {
    const day = Date.parse(date+'T00:00:00Z')/86400000;
    const civil=new Date(date+'T12:00:00');
    const active=calendar(civil,country), feast=calendar(civil,country,true);
    const ordinary=[], special=[];
    data.groups.forEach(({season},i)=>{
      if (!season) ordinary.push(i);
      else if (active.includes(season) && (feast.includes(season) || day%7===0)) special.push(i);
    });
    const index=special[0] ?? ordinary[(day%ordinary.length+ordinary.length)%ordinary.length];
    return make(data,index,10,day);
  }
   
  function schedule(date,holiday,country='') {
    const seed=Date.parse(date+'T00:00:00Z')/86400000;
    const active=calendar(new Date(date+'T12:00:00'),country);
    const ordinary=[0,7,18,1,16,5,21,3,22,10,17,6,9,25,11,15,20,8,29,27,13,28,19,23,24];
    const seasonal=active.includes('summer')?2:active.includes('spring')?14:active.includes('fall')?4:12;
    const festival=holiday && active.includes(holiday);
    const week=Math.floor(seed/7), day=seed-week*7;
    const i=week*6+day;
    const feast=offset=>{
      const civil=new Date(date+'T12:00:00');
      civil.setDate(civil.getDate()+offset);
      return calendar(civil,country,true).includes(holiday);
    };
    const exact=festival && feast(0) && !feast(-1);
    const special=festival && week%2===0 && !feast(-1) && !feast(1);
    const theme=exact?26:day===6?(special?26:seasonal):ordinary[(i%25+25)%25];
    return {version:2,date,theme,n:10,seed,found:[]};
  }
   
   
   
  const SERIES=32;
  function replay(data,{version,theme,n,seed,date}) {
    if (version!==2) throw Error('Unknown grid version');
    const group={...data.groups[0]};
    const grades=[1,2,3].map(g=>group.words.filter((w,i)=>w.length<=n && group.grades[i]===g));
    let order, turn;
    if (!date) {
      let state=Math.imul(Math.floor(seed/SERIES)+1,2654435761)>>>0;
      order=(n===8 ? [1,2] : n===10 ? [2,1,3] : [3,2,1]).flatMap(g=>{
        const words=grades[g-1].slice();
        for (let i=words.length-1;i>0;i--) {
          state=(Math.imul(state,1664525)+1013904223)>>>0;
          const j=Math.floor(state/4294967296*(i+1));
          [words[i],words[j]]=[words[j],words[i]];
        }
        return words;
      });
      turn=seed%SERIES;
    } else if ([2,4,12,14].includes(theme)) {
      order=group.words.flatMap((_,i)=>grades.map(list=>list[i]).filter(Boolean));
      turn=Math.floor(seed/7);
    }
    if (order) {
       
      const step=Math.min(wordCount(n)+2,Math.floor(order.length/2));
      const start=((turn*step)%order.length+order.length)%order.length;
      group.recent=order.slice(start).concat(order.slice(0,start));
    }
    const game=make({...data,groups:[group],plain:true},0,n,seed);
    game.theme=theme;
    game.ids=game.paths.map(path=>path.map(i=>String.fromCharCode(256+data.alphabet.indexOf(game.cells[i]))).join(''));
    if (group.forms) game.forms=game.ids.map(id=>group.forms[group.words.indexOf(id)]);
    return game;
  }
  return {make,daily,wordCount,schedule,replay,SERIES};
})();
if (typeof module !== 'undefined') module.exports = WordSearch;
 
function seasonSheet(game,group,number,solution='',address='',large=false) {
  const {n,words,cells,paths}=game;
  const step=606/n, x=i=>360+(i%n-(n-1)/2)*step, y=i=>458+(Math.floor(i/n)-(n-1)/2)*step;
  const text=(x,y,size,s,attr='')=>`<text x="${x}" y="${y}" font-size="${size}" ${attr}>${s}</text>`;
  const ring=path=>{
    const a=path[0], b=path.at(-1), angle=Math.atan2(y(b)-y(a),x(b)-x(a))*180/Math.PI;
    const r=step*(angle%90 ? .36 : .425);
    return `<rect transform="translate(${x(a)} ${y(a)}) rotate(${angle})" x="${-r}" y="${-r}" width="${Math.hypot(x(b)-x(a),y(b)-y(a))+2*r}" height="${2*r}" rx="${r}" fill="none" stroke="black" stroke-width="2.6"/>`;
  };
  return `<svg viewBox="0 0 720 980" xmlns="http://www.w3.org/2000/svg" text-anchor="middle" font-weight="600" font-family="var(--font-body)" aria-hidden="true">
  <path d="M32 10H688Q688 32 710 32V948Q688 948 688 970H32Q32 948 10 948V32Q32 32 32 10Z M52 138H668 M52 778H668" fill="none" stroke="black" stroke-width="2"/>
  <image href="${group.art}" x="48" y="29" width="100" height="100"/>
  ${text(418,81,Math.min(39,752/group.name.length),group.name,'font-family="var(--font-display)" font-weight="700"')}
  ${text(418,116,22,[solution,n+' × '+n,number].filter(Boolean).join(' · '))}
  ${solution?paths.map(ring).join(''):''}
  ${cells.map((c,i)=>text(x(i),y(i)+step*.213,step*(large ? .72 : .59),c,'paint-order="stroke" stroke="white" stroke-width="2"')).join('')}
  ${words.map((w,i)=>text(141+219*(i%3),824+47*Math.floor(i/3),Math.min(large?35:30,(large?280:250)/w.length),w)).join('')}
  ${address?text(360,954,Math.min(19,990/address.length),address):''}
  </svg>`;
}
seasonSheet.seed=(seeds,i,n,k)=>{
  const seed=(i+1)*10000+n*100+Number(k);
  return seeds?.includes(seed)?seed+10:seed;
};
if (typeof module!=='undefined') module.exports=seasonSheet;
function seasonalPrinting(t,play) {
  let first, selected, active;
  const sheets=document.getElementById('ws-sheets'), big=document.getElementById('sheet-big');
  const previews=new Map();
  const draw=({game,group,number,code},solution='')=>
    seasonSheet(game,group,number,solution,'solicards.com'+t.path+'  ·  '+code,big.checked);
   
  const observer=t.catalog && typeof IntersectionObserver!=='undefined' && new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries) if(isIntersecting) {
      previews.get(target)();
      observer.unobserve(target);
    }
  },{rootMargin:'240px'});
  for(const row of document.querySelectorAll('.sheet-row')) {
    const i=Number(row.dataset.index), group=t.data.groups[i];
    const level=row.querySelector('.sheet-level'), number=row.querySelector('.sheet-number');
    const puzzles=new Map(), paper=row.querySelector('.sheet-preview');
    const link=document.createElement('a');
    link.className='sheet-code';
    row.querySelector('strong').after(link);
    function preview() {
      const n=+level.value, seed=seasonSheet.seed(t.seeds,i,n,number.value);
      if (!puzzles.has(seed)) puzzles.set(seed,WordSearch.make(t.data,i,n,seed));
      const code=SearchCode.of({bank:t.banks.at(-1),theme:i,n,seed});
      const sheet={game:puzzles.get(seed),group,seed,number:number.value,code};
      paper.innerHTML=draw(sheet);
      link.textContent=code;
      link.href=t.path+'#ws='+code;
      return sheet;
    }
    previews.set(paper,preview);
    if (!first) first=preview();
    else if (observer) observer.observe(paper);
    else preview();
    level.onchange=number.onchange=()=>{selected=preview();};
    row.querySelector('.sheet-go').onclick=()=>{selected=preview();window.print();};
    const start=row.querySelector('.sheet-play');
    if(start) start.onclick=()=>{
      document.querySelector('.sheet-table').hidden=false;
      play(preview());
      document.querySelector('.desk').scrollIntoView({block:'center'});
    };
  }
  const screen=document.getElementById('ws-big');
  big.onchange=()=>{screen.checked=big.checked;screen.onchange();};
  document.getElementById('ws-print').onclick=()=>{ selected=active; window.print(); };
  addEventListener('beforeprint',()=>{
    sheets.innerHTML=['',t.solution].map(s=>'<section>'+draw(selected,s)+'</section>').join('');
  });
  addEventListener('afterprint',()=>sheets.replaceChildren());
  return {
    start(){ play(first); },
    resize(value){
      big.checked=value;
      for(const [paper,render] of previews) if(paper.firstChild) render();
    },
    activate(game,sheet,code,group){
      const shared=sheet?.shared;
      const number=shared?.bank===t.banks.at(-1)
        ? [1,2,3,4].find(k=>seasonSheet.seed(t.seeds,game.theme,game.n,k)===shared.seed)
        : sheet?.number;
      active=selected={game,group,code,number:number || ''};
    }
  };
}
(() => {
  const $ = id=>document.getElementById(id);
  const t=JSON.parse($('cfg').textContent), lang=Soli.edition;
  const made=t.game==='searchmaker';
  if(made && !MakeWords.play) return;
  const board=$('ws-board'), list=$('ws-words'), theme=$('ws-theme'), size=$('opt'), big=$('ws-big');
  const config=t.data?.bank;
  const bank=config && wordThemes(config,theme,i=>{
    theme.selectedIndex=i;
    theme.onchange({currentTarget:theme});
  });
  const key='solicards-wordsearch-v1-'+lang;
  const current=t.banks?.at(-1);
  let state={};
   
  function fresh(theme=0,n=10) {
    const next=state.turn?.[theme]+1;
    const seed=!bank ? 10000+Math.floor(Math.random()*55536) :  
      next>0 && next%WordSearch.SERIES && next<32768 ? next : Math.floor(Math.random()*1024)*WordSearch.SERIES;
    return {bank:current,...(bank?{version:2}:{}),theme,n,seed,found:[]};
  }
  state.regular=fresh();
  if(!made) try {
    const saved=JSON.parse(Soli.store.getItem(key));
    const own=saved?.regular;
    if (!t.season && own && Number.isInteger(own.theme) && own.theme>=0 && own.theme<32 &&
        Number.isInteger(own.seed) && own.seed>=0 && own.seed<2**32 && [8,10,12].includes(own.n)) {
      own.bank ?? (own.bank = t.banks[0]);
      const valid=own.version ? bank && t.data.groups[own.theme] :
        own.bank!==current || (bank ? config.oldNames : t.data.groups)[own.theme];
      if (t.banks.includes(own.bank) && valid) state=saved;
    }
  } catch {}
  if (!Array.isArray(state.regular.found)) state.regular.found=[];
  let suspended;  
  const save=()=>{try { if (slot!==suspended && !made && !t.season && !slot?.shared) Soli.store.setItem(key,JSON.stringify(state)); } catch {}};
  let printing, game, slot, data=t.data, ticket=0, cells, marks, start, press, cursor=0, hint=-1;

  function stroke(a,b,color) {
    const n=game.n;
    return `<line x1="${a%n+.5}" y1="${Math.floor(a/n)+.5}" x2="${b%n+.5}" y2="${Math.floor(b/n)+.5}" stroke="${color}" stroke-width=".8" stroke-linecap="square"/>`;
  }
  function overlay(lines) {
    return `<svg viewBox="0 0 ${game.n} ${game.n}" aria-hidden="true">${lines}</svg>`;
  }
  function highlight(i) {
    const path=game.paths[i];
    return stroke(path[0],path.at(-1),['#83d9ae','#ffd47d','#99d4ec','#d3c1f5'][i%4]);
  }
  function aligned(a,b) {
    const dx=Math.abs(b%game.n-a%game.n);
    const dy=Math.abs(Math.floor(b/game.n)-Math.floor(a/game.n));
    return !dx || !dy || dx===dy;
  }
  let pencil;
  function paint(end=start,tip) {
    if (start!=null && pencil?.parentNode===marks) {
      const stop=aligned(start,end) ? end : start;
      const coords=[start%game.n,Math.floor(start/game.n),tip?.x ?? stop%game.n,tip?.y ?? Math.floor(stop/game.n)];
      ['x1','y1','x2','y2'].forEach((key,i)=>{
        const value=String(coords[i]+.5);
        if (pencil.getAttribute(key)!==value) pencil.setAttribute(key,value);
      });
      return;
    }
    let lines=slot.found.map(highlight).join('');
    if (start!=null) lines+=stroke(start,aligned(start,end) ? end : start,'#f9c657');
    marks.innerHTML=lines;
    pencil=start==null ? null : marks.lastElementChild;
  }
  function update() {
    if (start!=null) cells[start]?.removeAttribute('aria-pressed');
    start=press=null;
    paint();
    for (const [i,li] of [...list.children].entries()) {
      if (slot.found.includes(i) && !li.classList.contains('ws-found')) {
        li.classList.add('ws-found');
        li.setAttribute('aria-label','✓ '+game.words[i]);
      }
    }
    const done=slot.found.length===game.words.length;
    slot.done=done;
    $('hint').disabled=done;
    const message=done ? '✓ '+t.won : '';
    if ($('ws-status').textContent!==message) $('ws-status').textContent=message;
    if (done) {
      for (const i of game.paths[slot.found.at(-1)]) cells[i].classList.add('ws-last');
      if(made) { $('ws-result').hidden=false; return; }
      const panel=$('ws-result');
      const all=game.words.length+' / '+game.words.length;
      panel.querySelector('p').textContent=all;
      EndShow.review(t,all,{board,anchor:$('ws-status'),panel,won:true});
    }
    if (done && slot.date) Soli.finish('wordsearch',slot.date);
    save();
  }
  const challenge = !made && Soli.challenge(t,null,() => ({
    started:slot.found.length, resume:state.regular.found.length && !state.regular.done ? () => open(false) : null
  }));
  const wordList=(reading=true)=>game.words.map((word,i)=>{
    const form=reading && game.forms?.[i];
    return `<li>${word}${form && form!==word?'<small> ('+form+')</small>':''}</li>`;
  }).join('');
  const banks=new Map([[current,t.data]]);
  async function archive(id) {
    if (!banks.has(id)) {
      const response=await fetch('/word-grid-'+id+'.json');
      if (!response.ok) throw Error();
      banks.set(id,await response.json());
    }
    return banks.get(id);
  }
  let title;
  function open(daily, sheet, loaded) {
    const id=++ticket;
    const date=daily && Soli.dealDate();
    function resume(value) {
      if (id===ticket) open(daily,sheet,daily && date!==Soli.dealDate()?undefined:value);
    }
    function unavailable() {
      if (id!==ticket) return;
      if (!game) {
         
        if (daily) return open(false);
        const old=state.regular;
        state.regular=fresh();
        suspended=state.regular;
        open(false);
        state.regular=old;
      }
      else { theme.selectedIndex=game.theme; size.value=game.n; }
    }
    if (daily && state.daily?.date!==date) state.daily=bank && wordVersion(date)===2 ?
      WordSearch.schedule(date,config.holiday,globalThis.soliCountry || config.country) : {date,found:[]};
    const next=sheet?.shared ?? (daily?state.daily:state.regular);
    if (!made) {
      next.bank ?? (next.bank = daily && bank && !next.version ? t.banks[0] : current);
      if (next.version===2) next.bank=current;  
      if (next.bank!==current && !loaded) {
        archive(next.bank).then(resume).catch(unavailable);
        return;
      }
    }
    if (bank && daily && !next.version) next.country?? (next.country =globalThis.soliCountry || '');
    if (bank && !loaded) {
      const data=bank.get(next.version===2?next.theme:-1);
      if (data.then) return data.then(resume).catch(unavailable);
      loaded=data;
    }
    if(made) $('ws-result').hidden=true;
    else EndShow.reset();
    if (!sheet?.shared) state.active=daily;
    slot=next;
    Soli.round?.(slot.found.length);
    data=loaded || t.data;
    if (bank && slot.version===2) {
      game=sheet?.game ?? WordSearch.replay(data,slot);
      if (!daily && !slot.shared) (state.turn?? (state.turn ={}))[slot.theme]=slot.seed;
      title=data.groups[0].name;
    } else {
      game=sheet?.game ?? (daily ? WordSearch.daily(data,slot.date,slot.country) : WordSearch.make(data,slot.theme,slot.n,slot.seed));
      title=data?.groups?.[game.theme]?.name;
      if (daily) Object.assign(slot,{theme:game.theme,n:game.n,seed:Date.parse(slot.date+'T00:00:00Z')/86400000});
    }
     
    const words=JSON.stringify(game.words);
    if (slot.words && slot.words!==words || !Array.isArray(slot.found)) slot.found=[];
    slot.words=words;
    slot.found=[...new Set(slot.found.filter(i=>Number.isInteger(i) && i>=0 && i<game.paths.length))];
    if(!made) {
      const url=new URL(location.href), code=sheet?.code ?? SearchCode.of(slot);
      const link=$('ws-link');
      link.hidden=!code || !!t.season;  
      link.textContent=code;
      link.href=t.path+'#ws='+code;
      $('ws-error').textContent='';
      $('ws-code').value='';
      if (slot.shared) url.hash='ws='+code;
      else if (url.hash.startsWith('#ws=')) url.hash='';
      if (url.hash!==location.hash) history.replaceState(history.state,'',url);
      if (daily && !url.searchParams.has('daily')) {
        url.searchParams.set('daily','');
        history.replaceState(history.state,'',url);
      } else if (!daily && url.searchParams.has('daily')) {
        url.searchParams.delete('daily');
        history.replaceState(history.state,'',url);
      }
      $('day').setAttribute('aria-pressed',String(daily));
      challenge(slot.date);
      if (t.season) printing.activate(game,sheet,code,data.groups[game.theme]);
      theme.querySelector('[data-past]')?.remove();
      if (bank) bank.show(slot.version===2?game.theme:config.oldMap[game.theme],title);
      else if (slot.bank!==current) {
        const option=new Option(data.groups[game.theme].name);
        option.dataset.past='';
        option.disabled=true;
        theme.add(option);
        option.selected=true;
      } else theme.selectedIndex=game.theme;
      size.value=game.n;
    }
    board.style.setProperty('--n',game.n);
    board.innerHTML=overlay('')+game.cells.map((c,i)=>`<button tabindex="${i?-1:0}" aria-label="${c}, ${Math.floor(i/game.n)+1}, ${i%game.n+1}">${c}</button>`).join('');
    marks=board.firstElementChild;
    cells=[...board.querySelectorAll('button')];
    fitLetters(cells);
    cursor=0;
    hint=-1;
    list.innerHTML=wordList();
    update();
  }

  function focus(p) {
    cells[cursor].tabIndex=-1;
    cursor=p;
    cells[p].tabIndex=0;
    cells[p].focus({preventScroll:true});
    if (!press && Soli.keyboard && document.activeElement===cells[p]) cells[p].scrollIntoView({block:'nearest',inline:'nearest'});
  }
  function choose(a,b) {
    Soli.played(a==null || a===b);
    for (const cell of board.querySelectorAll('.ws-miss')) cell.classList.remove('ws-miss');
    if (a==null) {
      start=b;
      cells[b].setAttribute('aria-pressed','true');
      paint();
      return;
    }
    const i=game.paths.findIndex(path=>path[0]===a && path.at(-1)===b || path[0]===b && path.at(-1)===a);
    if (i<0 && a!==b) {
      for (const cell of [cells[a],cells[b]]) {
        cell.classList.add('ws-miss');
        setTimeout(()=>cell.classList.remove('ws-miss'),650);
      }
    } else if (i>=0 && !slot.found.includes(i)) {
      slot.found.push(i);
      if (hint===i) clearHint();
    }
    update();
    if ($('hint').disabled) $('ws-status').scrollIntoView({block:'nearest'});
  }
  function point(e,from,tip) {
    const r=press?.rect ?? board.getBoundingClientRect(), n=game.n;
    const x=(e.clientX-r.left)*n/r.width, y=(e.clientY-r.top)*n/r.height;
    const inside=x>=0 && y>=0 && x<n && y<n;
    const cell=inside ? Math.floor(x)+Math.floor(y)*n : null;
    if (from==null || from===cell) return cell;
     
    if (x<-1.5 || y<-1.5 || x>n+1.5 || y>n+1.5) return null;
    const col=from%n, row=Math.floor(from/n);
    const dx=x-col-.5, dy=y-row-.5, ax=Math.abs(dx), ay=Math.abs(dy);
     
    const slope=Math.tan(Math.PI/8);
    const sx=ax<ay*slope ? 0 : Math.sign(dx);
    const sy=ay<ax*slope ? 0 : Math.sign(dy);
    const distance=(dx*sx+dy*sy)/(sx*sx+sy*sy);
    const limit=(v,d)=>d<0 ? v : d>0 ? n-1-v : n;
    const steps=Math.max(0,Math.min(distance,limit(col,sx),limit(row,sy)));
    if (tip) { tip.x=col+steps*sx; tip.y=row+steps*sy; }
    const end=from+Math.round(steps)*(sx+sy*n);
    if (e.type!=='pointerup' || e.pointerType!=='touch' || steps<1) return end;
     
     
    const fits=i=>game.paths.some(path=>
      path[0]===from && path.at(-1)===i || path.at(-1)===from && path[0]===i);
    const next=from+Math.ceil(steps)*(sx+sy*n);
    const across=Math.abs(dx*sy-dy*sx)/Math.hypot(sx,sy);
    const reach=across<.25 ? .95 : .8;
    return next!==end && Math.ceil(steps)-steps<=reach && !fits(end) && fits(next) ? next : end;
  }
   
   
  const viewport=board.parentElement;
  const pan=new ResizeObserver(()=>{
    const x=viewport.scrollWidth>viewport.clientWidth, y=viewport.scrollHeight>viewport.clientHeight;
    board.style.touchAction=x && y ? 'manipulation' : x ? 'pan-x' : y ? 'pan-y' : 'none';
  });
  pan.observe(viewport);
  pan.observe(board);
  board.onpointerdown=e=>{
    if (!e.isPrimary || e.button || press) return;
    const p=point(e);
    if (p==null) return;
    e.preventDefault();
    focus(p);
    board.setPointerCapture(e.pointerId);
    press={id:e.pointerId,p,previous:start,rect:board.getBoundingClientRect()};
    if (start==null) start=p;
    paint(p);
  };
  board.onpointermove=e=>{
    if (press?.id!==e.pointerId) return;
    const tip={}, p=point(e,press.p,tip);
    if (p!==press.p) start=press.p;
    paint(p ?? press.p,tip);
  };
  board.onpointerup=e=>{
    if (press?.id!==e.pointerId) return;
     
     
    e.stopPropagation();
    const down=press, p=point(e,down.p);
    press=null;
    if (p==null) return update();
    choose(p===down.p ? down.previous : down.p,p);
  };
  board.onlostpointercapture=board.onpointercancel=e=>{
    if (press?.id!==e.pointerId) return;
    start=press.previous;
    press=null;
    paint();
  };
  board.onclick=e=>{
    if (!e.detail && cells.includes(e.target)) choose(start,cells.indexOf(e.target));
  };
  board.onkeydown=e=>{
    if (e.key==='Escape') { clearHint(); update(); return; }
    const n=game.n, x=cursor%n;
    const delta={ArrowLeft:x>0?-1:0,ArrowRight:x<n-1?1:0,ArrowUp:-n,ArrowDown:n}[e.key];
    if (delta==null) return;
    e.preventDefault();
    const p=cursor+delta;
    if (cells[p]) { focus(p); paint(p); }
  };
  function clearHint() {
    board.querySelector('.ws-tip')?.classList.remove('ws-tip');
    list.querySelector('.ws-tip')?.classList.remove('ws-tip');
  }
  $('hint').onclick=()=>{
    update();
    clearHint();
    do { hint=(hint+1)%game.words.length; } while (slot.found.includes(hint));
    const p=game.paths[hint][0];
    cells[p].classList.add('ws-tip');
    list.children[hint].classList.add('ws-tip');
    focus(p);
  };
  if(made) {
    $('new').onclick=$('again').onclick=()=>{
      state.regular=fresh();
      open(false,{game:MakeWords.play});
    };
    $('new').onclick();
    return;
  }
  $('day').onclick=()=>open(slot?.date!==Soli.dealDate());
  function startNew(e) {
    const own=state.regular, running=own.found.length && own.found.length<WordSearch.wordCount(own.n);
     
    if ((slot?.shared || slot?.date && running) && ![size,theme].includes(e.currentTarget)) return open(false);
    const legacy=t.data.bank && !own.version;
    const group=e.currentTarget===theme ? theme.selectedIndex : legacy ? t.data.bank.oldMap[own.theme] : own.theme;
    const n=e.currentTarget===size ? Number(size.value) : own.n;
    const replace=()=>{
      if (!t.data.bank) {
        state.regular=fresh(group,n);
        return open(false);
      }
      const id=++ticket;
      const ready=data=>{
        if (id!==ticket) return;
        state.regular=fresh(group,n);
        open(false,null,data);
      };
      const data=bank.get(group);
      if (data.then) data.then(ready,()=>{ if (id===ticket) size.value=game.n; });
      else ready(data);
    };
    if (!running) return replace();
    theme.selectedIndex=t.data.bank && !slot.version?t.data.bank.oldMap[game.theme]:game.theme;
    size.value=game.n;
    Soli.confirmNew(t,replace,(legacy?t.data.bank.oldNames[own.theme]:t.data.groups[own.theme].name)+' · '+own.n+'×'+own.n);
  }
  size.onchange=theme.onchange=$('new').onclick=$('again').onclick=startNew;
  big.checked=!!state.large;
  const large=()=>board.closest('.ws-paper').classList.toggle('ws-large',big.checked);
  large();
  big.onchange=()=>{
    large();
    if (t.season) printing.resize(big.checked);
    if (!slot.shared) { state.large=big.checked; save(); }
  };
  if (t.season) {
    printing=seasonalPrinting(t,sheet=>{
      state.regular={...fresh(sheet.game.theme,sheet.game.n),seed:sheet.seed};
      open(false,sheet);
    });
  }
  function normal() {
    if (t.season) printing.start();
    else open(new URLSearchParams(location.search).has('daily') || state.active===true && state.daily?.date===Soli.dealDate());
  }
  async function reopen(input) {
    const code=SearchCode.parse(input), request=++ticket;
    if (code && (code.version ? t.graded?.includes(code.bank) && t.data.groups[code.theme] : t.banks.includes(code.bank))) {
      try {
        const source=code.version ? await bank.get(code.theme) : bank && code.bank===current ? await bank.get(-1) :
          banks.get(code.bank) || await archive(code.bank);
        if (request!==ticket) return;
        if (code.version || source.groups[code.theme]) {
          const game=code.version ? WordSearch.replay(source,code) : WordSearch.make(source,code.theme,code.n,code.seed);
          if (t.catalog) document.querySelector('.sheet-table').hidden=false;
           
          open(false,{game,code:SearchCode.of(code),shared:{...code,date:undefined,found:[],shared:true}},source);
          cells[0].focus({preventScroll:true});
          board.scrollIntoView({block:'nearest'});
          return;
        }
      } catch {}
    }
    if (request!==ticket) return;
    if (!game) normal();
    const error=$('ws-error');
    error.textContent=t.error;
    const path=code && SearchCode.pages[code.bank];
    if (path && path!==t.path) {
      const link=document.createElement('a');
      link.href=path+'#ws='+input.trim().toUpperCase();
      link.dir='ltr';
      link.textContent=path;
      error.append(' ',link);
    }
    const fold=error.closest('details');
    if (fold) fold.open=true;
    error.scrollIntoView({block:'nearest'});
  }
  $('ws-codes').hidden=document.body.classList.contains('embed');
  $('ws-codes').onsubmit=e=>{e.preventDefault();reopen($('ws-code').value);};
  $('ws-code').oninput=()=>{ $('ws-error').textContent=''; };
  function fragment() {
    if (location.hash.startsWith('#ws=')) {
      const code=location.hash.slice(4);
      if (!slot?.shared || code!==$('ws-link').textContent) reopen(code);
    }
    else if (!game || slot.shared && !location.hash) normal();
  }
  addEventListener('hashchange',fragment);
  fragment();
  if (t.season || !$('ws-print')) return;
  $('ws-print').onclick=()=>window.print();
  addEventListener('beforeprint',()=>{
    if (!game) return;
    const heading=(slot.date?t.daily:t.name)+' · '+title;
    $('ws-sheets').classList.toggle('ws-large',big.checked);
    $('ws-sheets').innerHTML=[false,true].map(answer=>`<section>
      <h2>${answer?t.solution:heading}</h2>
      <div class="ws-address" dir="ltr">solicards.com${t.path} <b>${$('ws-link').textContent}</b></div>
      <div class="ws-board" dir="ltr" style="--n:${game.n}">${overlay(answer?game.paths.map((_,i)=>highlight(i)).join(''):'')}
      ${game.cells.map(c=>`<span>${c}</span>`).join('')}</div>
      <ul>${game.words.map(w=>`<li>${w}</li>`).join('')}</ul></section>`).join('');
    fitLetters($('ws-sheets').querySelectorAll('.ws-board span'));
  });
  addEventListener('afterprint',()=> $('ws-sheets').replaceChildren());
})();
