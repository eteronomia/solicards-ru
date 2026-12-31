 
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
 
function diceDay(t,game,key) {
  const day=document.getElementById('day');
  if (!day) return null;
  const active=new URLSearchParams(location.search).has('daily'), date=Soli.dealDate(), saved=key+'-day';
   
  const waiting=()=>{
    try {
      const s=JSON.parse(Soli.store.getItem(key)).S;
      return !s.end && (s.roll>0 || s.sheets.some(a=>(a.boxes||a.flat()).some(v=>v!=null)));
    } catch { return false; }
  };
  const show=Soli.challenge(t,null,()=>({
    started:Soli.store.getItem(saved+'-started')===date,
    resume:active && waiting()?()=>location.assign(location.pathname):null
  }));
  day.setAttribute('aria-pressed',String(active));
   
  day.onclick=()=>location.assign(location.pathname+(active && date===Soli.dealDate()?'':'?daily'));
  if (!active) return null;
  show(date);
  return {
    date,key:saved,
    random(s) {
      Soli.store.setItem(saved+'-started',date);
      const turn=s.round||0;
      let seed=Number(date.replaceAll('-',''))*997+turn*7+s.roll;
      return ()=>{
        seed=(seed+0x6d2b79f5)|0;
        let x=Math.imul(seed^(seed>>>15),1|seed);
        x^=x+Math.imul(x^(x>>>7),61|x);
        return ((x^(x>>>14))>>>0)/4294967296;
      };
    },
    finish() { Soli.finish(game,date); show(date,true); }
  };
}
 
 
 
 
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
 
var Yatzy = (() => {
  const range = n => Array.from({length:n},(_,i) => i), sum = a => a.reduce((x,y) => x+y,0);
  function rules(lang,{order=0,variant=0}={}) {
    const es = lang === 'es', north = !es && !['de','nl','fr','it','pl'].includes(lang);
    const n = north ? 15 : es ? 11-variant : 13, five = es ? 9 : n-1;
    const goal = es ? 0 : order && ['en','no','sv','fi'].includes(lang) ? 42 : 63;
    const sharp = north && variant, rolls = north || es || !variant ? 3 : lang === 'fr' ? 1 : 2;
    const repeat = north || es ? 0 : lang === 'de' ? 50 : 100;
    const early = order && lang === 'no', bonus = es ? 0 : north ? 50 : 35;
    const key = [north?'n':es?'g'+n:'y'+repeat,order,goal,+sharp,rolls,+early].join('-');
    return {lang,es,north,n,five,goal,sharp,rolls,repeat,early,bonus,order,key,all:(1<<n)-1};
  }
  function scores(r,d,fresh) {
    const c = range(7).fill(0);
    for (const v of d) c[v]++;
    const a = c.slice(1).map((x,i) => x*(i+1)), total = sum(a), high = k => c.findLastIndex(x => x>=k);
    const house = c.includes(3) && c.includes(2), five = c.includes(5), straight = c.filter(Boolean).length===5;
    const small = straight && !c[6], large = straight && !c[1];
    if (r.es) {
      const plus = fresh ? 5 : 0;
      return a.concat(small || large || straight && !c[2] ? 20+plus : 0,house ? 30+plus : 0,high(4)>0 ? 40+plus : 0,five ? 60 : 0,five ? 60 : 0).slice(0,r.n);
    }
    if (r.north) {
      const pairs = range(7).filter(i => c[i]>=2), k = r.sharp && fresh ? 2 : 1;
      return a.concat((pairs.at(-1)||0)*2*k,pairs.length===2 ? sum(pairs)*2*k : 0,
        Math.max(0,high(3))*3*k,Math.max(0,high(4))*4*k,small?15*k:0,large?20*k:0,house?total*k:0,total,five?50*k:0);
    }
    const run = c.slice(1).map(x => +!!x).join('').includes('1111');
    return a.concat(high(3)>0?total:0,high(4)>0?total:0,house?25:0,run?30:0,small||large?40:0,total,five?50:0);
  }
   
  function allowed(r,m,live,a) {
    const first = m & -m, five = a[r.five];
    if (r.order) return first | (r.early && five ? m & (1<<r.five) : 0);
    if (r.repeat && live && five) return (m & (1<<(a.findIndex(Boolean)))) || (m & ~63) || m;
    return m;
  }
  function points(r,i,live,a) {
    if (i===10 && r.es && !live) return 0;
    if (live && r.repeat && a[r.five] && i>=8 && i<=10) return [25,30,40][i-8];
    return a[i];
  }
  function start(o={},lang='da') {
    const r = rules(lang,o);
    return {o,r,sheets:range(o.players||2).map(() => ({boxes:range(r.n).fill(null),extra:0,m:r.all,upper:0,live:false})),
      turn:0,roll:0,dice:[1,2,3,4,5],held:0,locked:0,fresh:false,end:false};
  }
  const total = (r,s) => sum(s.boxes)+s.extra+(s.upper>=r.goal?r.bonus:0);
  function choices(S) {
    const {r,dice,fresh,turn,sheets} = S, {m,live} = sheets[turn], a = scores(r,dice,fresh);
    const mask = allowed(r,m,live,a);
    return a.map((_,i) => S.roll && !S.end && mask>>i&1 ? points(r,i,live,a) : null);
  }
  function play(S,move,random=Math.random) {
    const {r,turn,sheets,roll,held} = S, s = sheets[turn];
    if (S.end) return false;
    if (move==='roll') {
      if (roll>=r.rolls || held===31) return false;
      S.dice = S.dice.map((v,i) => held>>i&1 ? v : 1+Math.floor(random()*6));
      S.roll++; S.fresh = r.es ? !roll : !held;
      if (r.es) {
        S.locked = held;
        if (!roll && S.dice.every(v => v===S.dice[0])) { S.end = true; S.instant = turn; }
      }
    } else if (move.hold!=null) {
      if (!roll || roll>=r.rolls || (move.hold&S.locked)!==S.locked || (move.hold&31)!==move.hold) return false;
      S.held = move.hold;
    } else {
      const i = move.box, p = choices(S)[i];
      if (!Number.isInteger(i) || p==null) return false;
      if (s.live && r.repeat && S.dice.every(v => v===S.dice[0])) s.extra+=r.repeat;
      s.boxes[i]=p; s.m^=1<<i;
      if (i<6) s.upper+=p;
      if (i===r.five && p) s.live=true;
      if (r.es && i===10 && p) { S.end=true; S.instant=turn; S.finalBox={p:turn,i}; return true; }
      S.turn=(turn+1)%sheets.length; S.roll=S.held=S.locked=0;
      S.end=!sheets[S.turn].m;
      if (S.end) S.finalBox={p:turn,i};
    }
    return true;
  }

   
   
  const dice=[[]], id=new Map([['',0]]), code=d => d.slice().sort().join('');
  for (let i=0;i<dice.length;i++) if (dice[i].length<5) for (let k=dice[i].at(-1)||1;k<=6;k++) {
    const d=dice[i].concat(k); id.set(code(d),dice.length); dice.push(d);
  }
   
  const powers=[0,1,6,36,216,1296,7776], byCount=new Int16Array(46656);
  dice.forEach((d,i)=>{ byCount[sum(d.map(k=>powers[k]))]=i; });
  const H=210, N=462, next=new Int16Array(H*6), sub=dice.map(() => []);
  for (let i=0;i<H;i++) for (let k=1;k<=6;k++) {
    const j=id.get(code(dice[i].concat(k))); next[i*6+k-1]=j;
    if (sub[j].at(-1)!==i) sub[j].push(i);
  }
  const holds=dice.map((d,i) => range(1<<d.length).map(mask => id.get(code(d.filter((_,k) => mask>>k&1))))
    .filter((x,j,a) => a.indexOf(x)===j && x<H));
  const contains=(h,l) => holds[h].includes(l);
  function average(v) {
    for (let i=H-1;i>=0;i--) {
      const j=i*6;
      v[i]=(v[next[j]]+v[next[j+1]]+v[next[j+2]]+v[next[j+3]]+v[next[j+4]]+v[next[j+5]])/6;
    }
  }
  function improve(v) {
    for (let i=1;i<N;i++) {
      const p=sub[i]; let b=v[i];
      for (let j=0;j<p.length;j++) if (v[p[j]]>b) b=v[p[j]];
      v[i]=b;
    }
  }
   
  let locked;
  function prepareLocks() {
    if (!locked) locked=range(H).map(h => {
      const count=new Map();
      function add(i) {
        if (i>=H) count.set(i,(count.get(i)||0)+1);
        else for (let k=0;k<6;k++) add(next[i*6+k]);
      }
      add(h);
       
      const rows=[];
      for (const [i,n] of count) {
        const keep=holds[i].filter(j=>contains(j,h));
        rows.push(n,keep.length+1,i,...keep);
      }
      return {rows:Uint16Array.from(rows),den:6**(5-dice[h].length)};
    });
  }
  function lockedMeans(v,options=range(H),out=v.slice()) {
    for (const h of options) {
      let x=0;
      const {rows,den}=locked[h];
      for (let k=0;k<rows.length;) {
        const n=rows[k++], size=rows[k++], end=k+size;
        let b=v[rows[k++]];
        while (k<end) b=Math.max(b,v[rows[k++]]);
        x+=n*b;
      }
      out[h]=x/den;
    }
    return out;
  }

   
  function book(r) {
    if (r.es) prepareLocks();
    const index=new Int32Array(2*r.all+2), states=[], reachable=range(64).map((_,m) => {
      let a=new Set([0]), max=0;
      for (let k=1;k<=6;k++) if (m>>(k-1)&1) max+=5*k;
      else a=new Set([...a].flatMap(x => range(6).map(n => Math.min(r.goal,x+n*k))));
      return [...new Set([...a].map(x => x+max<r.goal ? 0 : x))].sort((a,b) => a-b);
    });
    const offsets=reachable.map(rows=>{
      const a=new Uint8Array(r.goal+1);
      rows.forEach((u,i)=>{a[u]=i;});
      return a;
    });
    let count=0;
    for (let m=0;m<=r.all;m++) {
      if (r.order && m && (m|(m&-m)-1)!==r.all && !(r.early && (m|(m&-m)-1)===(r.all>>1))) continue;
      const two=!(m>>r.five&1) && (r.repeat || r.es && r.n===11);
      for (let l=0;l<=+!!two;l++) {
        const rows=reachable[m&63], base=count;
        index[2*m+l]=base; count+=rows.length;
        states.push({m,l,rows,base});
      }
    }
    const ev=new Float64Array(count);
    let known=false;  
    function load(bytes) {
      let i=0;
      for (const {base,rows} of states) {
        let v=0;
        for (let k=base;k<base+rows.length;k++) {
          const d=bytes[i++];
          v=d===255 ? bytes[i++] | bytes[i++]<<8 : v+d;
          ev[k]=v/10;
        }
      }
      if (i!==bytes.length) throw Error('Wrong Yatzy table');
      known=true;
    }
    const lookup=(m,l,u) => ev[index[2*m+l]+offsets[m&63][Math.min(u,r.goal)]];
    const plain=dice.map(d => d.length===5 && scores(r,d,false));
    const special=r.sharp||r.es ? dice.map(d => d.length===5 && scores(r,d,true)) : plain;
     
    function compile(m,l,table,only,v,u,level,box) {
      const list=[];
      for (let i=only||H;i<(only?only+1:N);i++) {
        const a=table[i], extra=l && a[r.five] ? r.repeat : 0;
        for (let bits=allowed(r,m,l,a);bits;bits&=bits-1) {
          const bit=bits&-bits, j=31-Math.clz32(bit), p=points(r,j,l,a);
          const live=l || j===r.five && p && (r.repeat || r.es && r.n===11);
          const add=j<6?p:0, offset=index[(m^bit)*2+(live?1:0)], row=offsets[(m^bit)&63];
          if (!v) list.push({i,j,p:p+extra,add,offset,row});
          else {
            const value=p+extra+future(level,u,add,offset,row);
            if (value>v[i]) { v[i]=value; if (box) box[i]=j; }
          }
        }
      }
      return list;
    }
    function future(level,u,add,offset,row) {
      return level===3 ? ev[offset+row[Math.min(r.goal,u+add)]] : u<r.goal && u+add>=r.goal ? r.bonus : 0;
    }
    function fill(v,list,u) {
      v.fill(-Infinity);
      for (let k=0;k<list.length;k++) {
        const {i,p,add,offset,row}=list[k];
        v[i]=Math.max(v[i],p+future(3,u,add,offset,row));
      }
    }
     
    function reroll(v,f) {
      average(v);
      if (r.sharp) { average(f); v[0]=f[0]; }
    }
    function generate() {
      const v=new Float64Array(N), f=v.slice();
      for (const {m,l,rows,base} of states) {
        const a=m && compile(m,l,plain), b=m && special!==plain && compile(m,l,special);
        for (let k=0;k<rows.length;k++) {
          const u=rows[k];
          if (!m) { ev[base+k]=u===r.goal?r.bonus:0; continue; }
          fill(v,a,u);
          if (b) fill(f,b,u);
          for (let t=r.rolls-1;t>0;t--) {
            reroll(v,f);
            if (r.es && t===2) { v.set(lockedMeans(v).subarray(0,H)); break; }
            improve(v);
            if (b) for (let i=H;i<N;i++) f[i]=Math.max(f[i],v[i]);
          }
          if (r.es) improve(v);
          if (b) for (let i=H;i<N;i++) v[i]=Math.max(f[i],v[i]);
          average(v); ev[base+k]=v[0];
        }
      }
      known=true;
      return ev;
    }
     
     
    function beginner(S,random) {
      const now=choices(S), open=now.flatMap((p,i) => p==null ? [] : [i]), top=Math.max(...now), d=S.dice, run=r.es ? [6] : r.north ? [10,11] : [9,10], house=r.es ? 7 : r.north ? 12 : 8;
      const write={box:top ? now.indexOf(top) : open[0]}, best=write.box;
      if (S.roll===r.rolls || top && (best===r.five || best===house || best===run.at(-1) || r.es && best>=8)) return write;
      const of=n => d.filter(x => x===n).length, most=[6,5,4,3,2,1].reduce((a,n) => of(n)>of(a) ? n : a);
      let keep=0;
      if (of(most)<3 && run.some(i => open.includes(i)) && random()<.7) for (const lo of [1,2,3]) {
        const four=range(4).map(k => d.indexOf(lo+k));
        if (four.every(i => i>=0)) keep=sum(four.map(i => 1<<i));
      }
      if (!keep) d.forEach((x,i) => { if (x===most) keep|=1<<i; });
      return {hold:(keep|S.locked)===31 ? S.locked : keep|S.locked};
    }
    const box=new Int8Array(N), v=new Float64Array(N), f=v.slice(), subsets=new Int32Array(32);
     
    const choose=(S,level,random=Math.random) => !S.roll ? 'roll' : think(S,Levels.gear('yatzy-'+(r.es ? 'es' : r.north ? 'north' : 'boxes'),level,random),random);
    function think(S,level,random) {
      if (level===1) return beginner(S,random);
      if (!known) level=2;
      const {m,live,upper}=S.sheets[S.turn], l=+(live && !!(r.repeat || r.es && r.n===11));
      for (let mask=1;mask<32;mask++) subsets[mask]=subsets[mask&(mask-1)]+powers[S.dice[31-Math.clz32(mask&-mask)]];
      const i=byCount[subsets[31]];
      if (r.es && live && m&1024 && plain[i][9]) return {box:10};
      const last=S.roll===r.rolls;
      compile(m,l,plain,last && i,v.fill(-Infinity),upper,level,box);
      const b=special!==plain && (S.fresh || r.sharp);
      if (b) compile(m,l,special,(last || r.es) && i,f.fill(-Infinity),upper,level,S.fresh?box:null);
      let best=b && S.fresh ? f[i] : v[i], move={box:box[i]};
      if (last) return move;
      reroll(v,f);
      let means=v;
      if (level===3 && S.roll===1 && r.rolls===3) {
        if (r.es) means=lockedMeans(v,holds[i],f);
        else {
          improve(v);
          if (r.sharp) for (let j=H;j<N;j++) f[j]=Math.max(f[j],v[j]);
          reroll(v,f);
        }
      }
      for (let mask=0;mask<31;mask++) {
        if ((mask&S.locked)!==S.locked) continue;
        const h=byCount[subsets[mask]];
        if (means[h]>best+1e-8) { best=means[h]; move={hold:mask}; }
      }
      return move;
    }
    return {generate,load,choose,states,ev,mean:() => lookup(r.all,0,0)};
  }
  return {rules,start,play,choices,total,scores,book};
})();
if (typeof module!=='undefined') module.exports=Yatzy;
 
(() => {
  const $=id=>document.getElementById(id), cfg=JSON.parse($('cfg').textContent), T=cfg.t;
  const board=$('board'), lang=document.documentElement.lang, KEY='solicards-yatzy-'+Soli.edition;
  const read=(k,d)=>{ try { return JSON.parse(Soli.store.getItem(k))??d; } catch { return d; } };
  const write=(k,v)=>{ try { Soli.store.setItem(k,JSON.stringify(v)); } catch {} };
  const rules={...Object.fromEntries(cfg.options.map(o=>[o.id,o.def])),...read(KEY+'-rules',{})};
  const look={table:'green',back:'red',cards:'classic',...read('solicards-look',{})};
  const quiet=matchMedia('(prefers-reduced-motion: reduce)'), best=read(KEY+'-best',{});
  const day=T.dayHint && diceDay(T,'yatzy',KEY), saveKey=day?.key||KEY;
  const start=()=>Yatzy.start(day?{players:1}:rules,lang);
  const old=read(saveKey,{});
  let S=old.date===day?.date && old.S || start();
  Soli.round?.(S.roll || S.last);
   
  if (!S.end && S.r.order && S.r.goal===63 && ['sv','fi'].includes(lang)) S.r=Yatzy.rules(lang,{order:1,variant:+S.r.sharp});
  let level=read(KEY+'-opt',2), preview=read(KEY+'-show',true);
  let timer,busy=false,book,ready,download,keys;
   
  let aim=null, drawnHead='', drawnLines='';
  const toss=()=>JSON.stringify([S.turn,S.roll,S.dice,S.held,S.sheets.map(s=>s.boxes)]);
  const seats=EndShow.boardSeats(T,()=>[T.you,...[1,2,3].map(p=>T.cpu+" "+p)],()=>{ render(); if(S.end) finish(); });
  const player=p=>Friends.active ? Friends.name(p) : seats.name(p,p ? T.cpu+(S.sheets.length>2?' '+p:'') : T.you);
   
  const mine=()=>!S.end && (Friends.active ? Friends.mine : !S.turn);
   
  const heading=p=>!Friends.active ? (p && S.sheets.length>2 ? seats.name(p,T.bot+' '+p) : player(p)) :
    !Friends.local && p===Friends.seat ? T.you :
    '<span>'+(S.sheets.length>2 ? p+1 : player(p))+Friends.badge(p)+'</span>';
  const face=n=>['','5','19','159','1379','13579','134679'][n].split('').map(x=>'<i style="grid-area:'+(1+Math.floor((x-1)/3))+' / '+(1+(x-1)%3)+'"></i>').join('');
  const totals=()=>S.sheets.map(s=>Yatzy.total(S.r,s));
  const stats=()=>best[S.r.key] ? '<span>'+T.best+' <b>'+best[S.r.key]+'</b></span>' : '';
  function prepare() {
    if (S.sheets.length===1) return;
    if (!book) book=Yatzy.book(S.r);
    if (level<2 || ready) return;
     
    download?.abort();
    download=new AbortController();
    const b=book, key=S.r.key, {signal}=download;
     
    let deadline;
    const loaded=fetch('/yatzy-ev/'+key+'.bin',{signal}).then(res=>{
      if (!res.ok) throw Error();
      return res.arrayBuffer();
    }).then(buf=>{
      if (signal.aborted || book!==b) return false;
      b.load(new Uint8Array(buf)); return true;
    }).catch(()=>false);
    ready=Promise.race([loaded,new Promise(resolve=>{
      deadline=setTimeout(()=>{
        if (!signal.aborted && book===b) ready=null;
        resolve(false);
      },2500);
    })]);
    loaded.then(ok=>{
      clearTimeout(deadline);
      if (!signal.aborted && book===b) ready=ok || null;
    });
  }
  board.innerHTML='<div class="cup"><div class="stats"></div><div class="toss"><div class="tray"></div>'+
    S.dice.map((_,i)=>'<button class="die" data-d="'+i+'"></button>').join('')+
    '</div><div class="throw"><button id="roll"></button><span id="msg" role="status"></span></div></div><div class="pad"></div>';
  $('scoreline').remove();
  const dice=[...board.querySelectorAll('.die')], pad=board.querySelector('.pad');
   
  function showChoice() {
    if (pad.scrollHeight <= pad.clientHeight) return;
    const choice = pad.querySelector('.aim, .decisive') || pad.querySelector('.open') || pad.querySelector('.move-paper');
    if (!choice) return;
    const top = pad.querySelector('.heading').getBoundingClientRect().bottom;
    const bottom = pad.querySelector('.foot').getBoundingClientRect().top;
    const box = choice.getBoundingClientRect();
    if (box.top < top) pad.scrollTop += box.top - top;
    else if (box.bottom > bottom) pad.scrollTop += box.bottom - bottom;
  }
  new ResizeObserver(showChoice).observe(pad);
  const scorePlaces=()=>S.sheets.map(s=>s.boxes);
  function sheet() {
    const scored=Friends.active?[]:Computer.marks(scorePlaces());
    const {sheets,r,turn,end}=S, a=Yatzy.choices(S), choosing=mine();
    const line=(name,values,cls='',i=null)=>{
      const open=choosing && i!=null && a[i]!=null, chosen=open && aim?.i===i;
       
      const free=i!=null && !end && (Friends.active && !Friends.local ? [values[Friends.seat]] : Friends.active ? values : [values[0]]).includes(null);
      return '<div class="line '+cls+(open?' open':'')+(free?' free':'')+(chosen?' aim':'')+'">'+
        (open?'<button data-b="'+i+'" aria-label="'+name+(preview?' '+a[i]:'')+'">'+name+'</button>':'<span>'+name+'</span>')+
        values.map((v,p)=>'<b class="'+(i!=null && scored[p]===i?'move-paper ':'')+(end ? S.finalBox?.p===p && S.finalBox.i===i?'decisive':'' : p===turn?'current ':'')+(v==null && p===turn && open?'possible':'')+'">'+
          (v??(p===turn && open ? preview||chosen?a[i]:'·':''))+'</b>').join('')+'</div>';
    };
    const head=line(T.round+' '+Math.min(r.n,r.n+1-sheets[turn].boxes.filter(x=>x==null).length)+' / '+r.n,sheets.map((_,p)=>heading(p)),'heading');
    let lines='';
    for (let i=0;i<r.n;i++) {
      if (i===6 && !r.es) {
        lines+=line(T.sub+' / '+r.goal,sheets.map(s=>s.upper),'sum');
        lines+=line(T.bonus,sheets.map(s=>s.upper>=r.goal?r.bonus:0),'sum');
      }
      lines+=line(T.boxes[i],sheets.map(s=>s.boxes[i]),i===6?'lower':'',i);
    }
    if (r.repeat) lines+=line(T.extra,sheets.map(s=>s.extra),'sum');
    lines+=line(T.sum,totals(),'foot');
    pad.style.setProperty('--players',sheets.length);
     
    if (lines!==drawnLines) { pad.innerHTML=head+lines; requestAnimationFrame(showChoice); }
    else if (head!==drawnHead) pad.firstElementChild.outerHTML=head;
    drawnHead=head; drawnLines=lines;
  }
  function render(rolling=false) {
    const {roll,turn,r,held,locked,end}=S, last=roll===r.rolls, wait=Friends.active ? !end && !mine() : !!turn;
    board.querySelector('.stats').innerHTML=stats();
    if (aim && (!mine() || aim.toss!==toss())) aim=null;
    dice.forEach((b,i)=>{
      const kept=!!(held>>i&1);
      b.classList.toggle('decisive',!!end && S.instant!=null);
      b.disabled=!!(end || wait || !roll || last || locked>>i&1 || busy);
      b.setAttribute('aria-pressed',kept); b.setAttribute('aria-label',T.die+' '+(i+1)+', '+S.dice[i]);
      b.innerHTML=face(S.dice[i]);
      if (rolling && !kept && !quiet.matches) b.animate([{rotate:'-95deg',scale:'.84'},{rotate:'18deg',scale:'1.06'},{rotate:'0deg'}],240+i*14);
    });
    $('roll').disabled=!!(busy||wait||end||last||held===31);
    board.dataset.turn = !wait && !end && !busy ? 'me' : '';
    Computer.free(!Friends.active && (!!end || !wait && !busy));
    $('roll').hidden=!!end;
    $('roll').textContent=(wait?player(turn):T.roll)+' '+roll+'/'+r.rolls;
    const message=end || Friends.active && wait?'':wait?T.wait:aim?T.accept.replace('{}',Yatzy.choices(S)[aim.i]):!roll?T.turn:last||held===31?T.choose:T.hold;
    if ($('msg').textContent!==message) $('msg').textContent=message;
    $('hint').textContent=T.show; $('hint').setAttribute('aria-pressed',preview);
    sheet();
    if (!busy && mine() && keys && (document.activeElement===document.body || document.activeElement?.disabled))
      ($('roll').disabled ? pad.querySelector('button') : $('roll'))?.focus({preventScroll:true});
  }
  function finish() {
    if (sure.open) sure.close();
    day?.finish();
    const scores=totals(), winners=scores.map((n,p)=>S.instant!=null?p===S.instant:n===Math.max(...scores));
    const draw=winners[0] && winners.filter(Boolean).length>1;
    if (S.instant==null) best[S.r.key]=Math.max(best[S.r.key]||0,scores[0]);
    write(KEY+'-best',best);
    $('endh').textContent=S.instant!=null?T.instant:scores.length===1?T.sum:draw?T.draw:winners[0]?T.won:T.lost;
    const result=S.instant!=null
      ? '<p>'+(winners[0]?T.won:T.lost+(scores.length>2?' ('+player(S.instant)+')':''))+'</p>'
      : '<table>'+scores.map((v,p)=>'<tr><th>'+player(p)+'</th><td class="'+(winners[p]?'got':'')+'">'+v+'</td></tr>').join('')+'</table>';
    $('endb').innerHTML=result+'<div class="stats">'+stats()+'</div>';
    const fan=$('end').querySelector('.fan,.finishDice'); fan.className='finishDice';
    fan.innerHTML=S.dice.map(n=>'<span class="die">'+face(n)+'</span>').join('');
    $('endgo').textContent=T.again;
    const totalsLine=scores.map((v,p)=>scores.length>2 ? heading(p)+'\u00a0('+v+')' : player(p)+' '+v).join(' · ');
    EndShow.review(T,S.instant!=null ? player(S.instant)+' · '+T.instant :
      (draw ? T.draw+' · ' : '')+totalsLine,{won:scores.length>1 && winners[0] && winners.filter(Boolean).length===1});
  }
  async function computer() {
    const game=S;
    if (!S.roll) return move('roll');
    if (level>1) await ready;
    if (game!==S || Friends.active) return;
    const a=book.choose(S,level);
    if (a.hold==null) return move(a);
    Yatzy.play(S,a); render();
    timer=setTimeout(()=>move('roll'),Computer.delay(340));
  }
  function update(rolling=false) {
    clearTimeout(timer); write(saveKey,{S,date:day?.date});
    busy=rolling && !quiet.matches && !S.end;
    render(rolling);
    if (S.end) finish();
    if (busy) timer=setTimeout(()=>{busy=false;render(); if (S.turn) timer=Computer.schedule(computer,420);},300);
    else if (!S.end && S.turn) timer=Computer.schedule(computer,520);
  }
  function move(a) {
    if (Friends.active) {
      if (a==='roll') Friends.roll(S.held);
      else if (a.box!=null) Friends.play(a.box);
      else if (Yatzy.play(S,a)) render();  
      return;
    }
     
    const p=S.turn, entry=!p && a.box!=null, scored=a.box==null || !p ? [] : Computer.marks(scorePlaces());
    if (entry) Computer.keep();
    if (!Yatzy.play(S,a,day && a==='roll'?day.random(S):undefined)) return entry && Computer.drop();
    if (entry) Soli.moved?.();
    if (a.box!=null) {
      if (day) S.round=(S.round||0)+1;
      if (p) scored[0]=null;
      scored[p]=a.box;
      Computer.marks(scorePlaces(),scored);
    }
    update(a==='roll');
  }
  board.onclick=e=>{
    const b=e.target.closest('button') || e.target.closest('.line.open .possible')?.parentElement.querySelector('button[data-b]');
    if (!b || b.disabled || busy || !mine()) return;
    keys=!e.detail;
    if (b.id==='roll') { if (!Friends.active) Soli.played(); move('roll'); }
    else if (b.dataset.d!=null) move({hold:S.held^(1<<+b.dataset.d)});
    else if (b.dataset.b!=null) {
      const i=+b.dataset.b;
      if (e.isTrusted && e.detail && matchMedia('(pointer: coarse)').matches && aim?.i!==i) { aim={i,toss:toss()}; render(); }
      else move({box:i});
    }
  };
  $('hint').onclick=()=>{preview=!preview;write(KEY+'-show',preview);render();};
  function fresh() {
    EndShow.reset();
    Computer.reset(); Computer.forget();
    $('end').hidden=true; board.closest('.desk').inert=false;
    const key=S.r.key; S=start();
    if (key!==S.r.key) book=ready=null;
    prepare();
    update();
  }
  const sure=document.createElement('dialog'); sure.className='sure'; sure.setAttribute('aria-label',T.sure);
  sure.innerHTML='<p>'+T.sure+'</p><div><button>'+T.keep+'</button><button class="go">'+T.neu+'</button></div>';
  document.body.append(sure);
  sure.onclick=e=>{
    if (e.target===sure || e.target.closest('button')) sure.close();
    if (e.target.closest('.go')) fresh();
  };
  $('new').onclick=()=>{ if (S.end || !S.roll && S.sheets[0].m===S.r.all) fresh(); else sure.showModal(); };
  $('endgo').onclick=fresh;
   
  if (day) $('new').onclick=$('endgo').onclick=()=>location.assign(location.pathname);
  $('opt').value=level;
  $('opt').onchange=()=>{level=+$('opt').value;prepare();write(KEY+'-opt',level);render();};
  const panel=$('rulesBox');
  $('rules').onclick=()=>{
    panel.innerHTML='<h2>'+T.rules+'</h2>'+cfg.options.map(o=>
      '<label class="opt"><span>'+o.label+'<small>'+o.note+'</small></span><select data-o="'+o.id+'">'+o.values.map((v,i)=>
        '<option value="'+v+'"'+(v===rules[o.id]?' selected':'')+'>'+o.names[i]+'</option>').join('')+'</select></label>'
    ).join('')+'<p class="note">'+(day?T.dayHint:T.rulesNote)+'</p><button class="done">'+T.done+'</button>';
    seats.edit(panel); panel.showModal();
  };
  panel.onchange=({target:b})=>{rules[b.dataset.o]=+b.value;write(KEY+'-rules',rules);};
  panel.onclick=e=>{if(e.target===panel||e.target.closest('.done')) panel.close();};
  const root = document.documentElement, sty = $('sty'), paint = () => { for (const k in look) root.dataset[k] = look[k]; }; paint();
  sty.innerHTML = Object.entries({ table: ['green', 'blue', 'wine', 'night'] }).map(([k, v]) => `<div data-row="${k}">${v.map((x) => `<button type="button" class="sw sw-${k}" data-k="${k}" data-v="${x}" aria-label="${T.styles[k]} · ${T.styles[x]}"></button>`).join('')}</div>`).join('');
  sty.onclick = (ev) => { const b = ev.target.closest('button'); if (!b) { if (ev.target === sty) sty.close(); return; } look[b.dataset.k] = b.dataset.v; try { Soli.store.setItem('solicards-look', JSON.stringify(look)); } catch {   } paint(); render(); };
  $('style').onclick = () => sty.showModal();
   
  if (day) { $('undo')?.remove(); prepare(); update(); return; }
   
  Computer.undo(()=>({S,seen:pad.scrollTop}),was=>{
    EndShow.reset(); $('end').hidden=true; board.closest('.desk').inert=false;
    S=was.S; update(); pad.scrollTop=was.seen;
  });
  Friends.mount(Yatzy,rules,(s,step)=>{
    clearTimeout(timer); busy=false;
    if (s) S=s;
    const thrown=step?.roll && step.last;
    render(thrown);
     
    return thrown?950:step?.roll?420:700;
  },({did:m,sheets})=>m?T.boxes[m.box]+': '+sheets[m.by].boxes[m.box]:'');
  Friends.solo(()=>{ prepare(); update(); });
})();
