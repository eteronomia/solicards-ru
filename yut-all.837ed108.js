 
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
 
 
var Yut = (() => {
  const paths=[
    Array.from({length:22},(_,i)=>i===21?30:i),
    [5,21,22,23,24,25,15,16,17,18,19,20,30],
    [10,26,27,23,28,29,20,30]
  ];
  const start=()=>({turn:0,opening:[],bank:[],cast:true,teams:[[],[]],home:[0,0]});
  const reserve=(s,p)=>4-s.home[p]-s.teams[p].reduce((a,g)=>a+g.n,0);
  const value=mask=>((mask&1)+(mask>>1&1)+(mask>>2&1)+(mask>>3&1))||5;
  function roll(s,mask) {
    if (!s.cast || s.winner!=null || !Number.isInteger(mask) || mask<0 || mask>15) return false;
    const n=value(mask);
    s.mask=mask;
    s.last={mask,n,by:s.turn};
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
      s.bank.push(n);
      s.cast=n>=4;
    }
    return true;
  }
   
   
  function routes({at,left}) {
    if (at===5) return [0,1];
    if (at===10) return [0,2];
    if (at===23) return left?[1,2]:[2];
    return [at<=20?0:at<=25?1:2];
  }
  function trail(from,path,n) {
    const row=paths[path], i=row.indexOf(from);
    return row.slice(i+1,i+1+n);
  }
  const sources=(s,p)=>reserve(s,p)?[...s.teams[p],{at:0,n:1}]:s.teams[p];
   
  function legal(s) {
    if (s.cast || s.winner!=null) return [];
    const moves=[], groups=sources(s,s.turn);
    for (const n of new Set(s.bank)) for (const g of groups) for (const path of routes(g)) {
      const to=trail(g.at,path,n).at(-1);
      moves.push({n,from:g.at,path,to,code:1000*n+10*g.at+path});
    }
    return moves;
  }
  function apply(s,m) {
    const p=s.turn, team=s.teams[p], enemy=s.teams[1-p], {n,from,to,path}=m;
    const g=from?team.splice(team.findIndex(x=>x.at===from),1)[0]:{n:1};
    const hit=enemy.findIndex(x=>x.at===to), caught=hit<0?0:enemy.splice(hit,1)[0].n;
    const joined=team.find(x=>x.at===to);
    if (to===30) s.home[p]+=g.n;
    else if (joined) joined.n+=g.n;
    else team.push({at:to,n:g.n,left:to===23 && path===1});
    s.bank.splice(s.bank.indexOf(n),1);
    s.last={...m,by:p,count:g.n,caught,stack:joined?.n};
    if (s.home[p]===4) s.winner=p;
    else if (caught) s.cast=true;
    else if (!s.bank.length) { s.turn=1-p; s.cast=true; }
  }
  function play(s,code) {
    const m=legal(s).find(x=>x.code===code);
    if (!m) return false;
    apply(s,m);
    return true;
  }
  const weight=[0,4,6,4,1,1];
   
   
  const progress=at=>at===5?11:at===10?14:at===23?17:at<=20?at:at<=25?at-11:at<=27?at-11:at-10;
  function position(s,p) {
    if (s.home[p]===4) return 10000;
    let score=0;
    for (const side of [p,1-p]) {
      let v=s.home[side]*23;
      for (const g of s.teams[side]) v+=progress(g.at)*g.n+3*(g.n-1);
      score+=side===p?v:-v;
    }
    const loss=[0,0,0,0,0,0];
    for (const g of sources(s,1-p)) for (const path of routes(g)) {
      const row=paths[path], i=row.indexOf(g.at);
      for (const target of s.teams[p]) {
        const d=row.indexOf(target.at)-i;
        if (d>=1 && d<=5) loss[d]=Math.max(loss[d],5+(progress(target.at)+2)*target.n);
      }
    }
    return score-loss.reduce((sum,v,i)=>sum+weight[i]*v,0)/16;
  }
   
   
  function choose(s,level,random=Math.random) {
    const options=legal(s);
    if (!options.length) return;
    if (level===1) return options[Math.floor(random()*options.length)].code;
    const p=s.turn, memo=new Map();
    function best(state,moves) {
      let score=-Infinity, code;
      for (const m of moves) {
        const t={...state,bank:state.bank.slice(),home:state.home.slice(),teams:state.teams.map(team=>team.map(g=>({...g})))};
        apply(t,m);
        const {caught,stack,count}=t.last;
        let v;
        if (level===2) {
          v=(caught?8:0)+(m.to===30?6:0)+(m.path?2:0)+([5,10,23].includes(m.to)?4:0)+(stack?1:0)+count+random();
        } else {
          v=caught?5:0;
          if (t.bank.length && t.winner==null) {
            t.cast=false;
            const key=[t.bank,t.home,...t.teams.map(team=>team.map(g=>10*g.at+g.n+(g.left?5:0)).sort().join('.'))].join('|');
            if (!memo.has(key)) memo.set(key,best(t,legal(t)).score);
            v+=memo.get(key);
          } else v+=position(t,p);
        }
        if (v>score) { score=v; code=m.code; }
      }
      return {code,score};
    }
    return best(s,options).code;
  }
  return {start,reserve,value,roll,legal,play,trail,choose};
})();
if (typeof module==='object') module.exports=Yut;
 
var YutBoard = (() => {
  const points=[null];
  for (let n=1;n<=5;n++) points.push([330,330-60*n]);
  for (let n=1;n<=5;n++) points.push([330-60*n,30]);
  for (let n=1;n<=5;n++) points.push([30,30+60*n]);
  for (let n=1;n<=5;n++) points.push([30+60*n,330]);
  for (let n=1;n<=5;n++) points.push([330-50*n,30+50*n]);
  for (const n of [1,2,4,5]) points.push([30+50*n,30+50*n]);
  const corners=[5,10,15,20,23];
  const arrows=[[1,2],[7,8],[12,13],[17,18],[26,27],[21,22],[24,25],[28,29]];
  function arrow([from,to]) {
    const [x,y]=points[from], [a,b]=points[to];
    return '<path transform="translate('+((x+a)/2)+' '+((y+b)/2)+') rotate('+
      Math.atan2(b-y,a-x)*180/Math.PI+')" d="M-5 -7L5 0 -5 7"/>';
  }
  function draw(sample=false) {
    return '<svg viewBox="0 0 360 360" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">'+
      '<rect width="360" height="360" rx="14" fill="#faebc8"/><rect x="5" y="5" width="350" height="350" rx="10" stroke="#996135" stroke-width="1.6" fill="none"/>'+
      '<path d="M330 330V30H30V330ZM30 30L330 330M330 30L30 330" fill="none" stroke="#795535" stroke-width="2.4"/>'+
      points.slice(1).map(([x,y],i)=>{
        const id=i+1, big=corners.includes(id), ink=id===20?'#af3722':'#583725';
        return '<g transform="translate('+x+' '+y+')" stroke="'+ink+'" fill="#fffaf0">'+
          (big?'<circle r="21" stroke-width="2.4"/>'+Array.from({length:8},(_,j)=>'<ellipse cy="-11" ry="7" rx="4" transform="rotate('+45*j+')" fill="'+(id===20?'#bf482c':'#38736b')+'" stroke="none"/>').join(''):'')+
          '<circle r="'+(big?6:11)+'" stroke-width="2" fill="'+(big?'#ffd27e':'#fffbef')+'"/>'+(big?'':'<circle r="2" fill="#583725"/>')+'</g>';
      }).join('')+
      '<g fill="none" stroke="#733d22" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">'+arrows.map(arrow).join('')+'</g>'+
      (sample?'<circle cx="330" cy="90" r="24" fill="#a12f22" stroke="#712315" stroke-width="3"/><circle cx="330" cy="90" r="18" stroke="#ffdab6" fill="none" stroke-width="2"/><rect x="158" y="158" width="44" height="44" rx="9" stroke="#122949" fill="#20528a" stroke-width="3"/><rect x="164" y="164" width="32" height="32" rx="6" stroke="#cfebff" fill="none" stroke-width="2"/>':'')+'</svg>';
  }
  return {points,arrows,draw};
})();
if (typeof module==='object') module.exports=YutBoard;
(() => {
  const $=id=>document.getElementById(id), board=$('board'), T=JSON.parse($('cfg').textContent).t;
  $('end').querySelector('.fan')?.remove();
  const key='solicards-yut-'+Soli.edition;
  const read=(k,d)=>{ try { return JSON.parse(Soli.store.getItem(k))??d; } catch { return d; } };
  const write=(k,v)=>{ try { Soli.store.setItem(k,JSON.stringify(v)); } catch {} };
  const look=read('solicards-look',{}), quiet=matchMedia('(prefers-reduced-motion: reduce)');
  const say=(text,x)=>text.replace('{}',x);
  const label=n=>T.casts[n-1]+' '+n;
  const seat=()=>s.seat??0;
  const team=p=>Friends.active?T.teams[p]:p===seat()?T.you:T.cpu;
  const stick=flat=>'<img alt="'+(flat?T.flat:T.rounded)+'" src="/img/yut-'+(flat?'flat':'round')+'.png">';
  const sticks=mask=>'<span class="yuSticks">'+[1,2,4,8].map(bit=>stick(mask&bit)).join('')+'</span>';
  const legend=()=>'<div class="yuNames">'+T.casts.map((_,i)=>'<span>'+label(i+1)+'</span>').join('')+'</div>';
  const piece=(p,n)=>'<span class="yuPiece yu'+p+'">'+n+'</span>';
  const coords=id=>YutBoard.points[id].map(c=>c/3.6+'%');
  const place=id=>{ const [x,y]=coords(id); return 'left:'+x+';top:'+y; };
  const won=s=>say(T.lastHome,T.teams[s.winner]);
  let s, timer, selected, cast, level=read(key+'-opt',2);
  const mine=()=>s.winner==null && (Friends.active?Friends.mine:s.turn===seat());
  function note(last,choices) {
    if (s.winner!=null) return T.teams[last.by]+' · '+label(last.n)+' · '+T.home+' +'+last.count;
    if (s.opening) return s.opening.length===2?T.tie:T.startCast;
    if (last.first) return say(T.first,T.teams[s.turn]);
    if (last.caught) return T.teams[last.by]+' · '+say(T.caught,last.caught);
    if (last.to===20 && selected==null) return T.exact;
    if (last.stack && selected==null) return say(T.stack,last.stack);
    if (choices.some(m=>m.to===30)) return choices.length>1?T.exitFork:T.exit;
    if (choices.length>1) return T.fork;
    if (s.cast || !mine()) return T.teams[last.by]+' · '+label(last.n);
    return selected==null?T.choose:T.where;
  }
  function render(motion=false) {
    const {turn,home,teams,bank,last={}}=s, can=mine(), moves=can?Yut.legal(s):[];
    board.dataset.turn=s.winner!=null?'end':can?'me':'other';
     
    const alone=!Friends.active;
    Computer.free(alone && (can || s.winner!=null),alone && !s.cast && moves.length>1);
    const choices=moves.filter(m=>m.n===cast && m.from===selected);
    const active=can && s.cast;
    const scores=teams.map((_,p)=>{
      const count=Yut.reserve(s,p), enter=can && !s.cast && p===turn && count;
      const blue=p===1 && !Friends.active && !s.last && !seat();
      return '<button class="yuTeam'+(p===turn?' yuTurn':'')+(selected===0 && enter?' yuPick':'')+'" '+(blue?'id="yuBlue"':enter?'data-from="0"':'disabled')+'>'+
        piece(p,count)+'<span>'+(blue?T.playBlue:enter?T.newPiece:team(p))+'</span><small>'+T.home+' '+home[p]+'/4</small></button>';
    }).join('');
    const path=last.to?Yut.trail(last.from,last.path,last.n):[];
    const route=YutBoard.points.slice(1).map((_,i)=>{
      const at=i+1, p=teams.findIndex(row=>row.some(g=>g.at===at)), g=teams[p]?.find(g=>g.at===at);
      const target=choices.find(m=>m.to===at), source=p===turn && moves.length;
      const title=(g?T.teams[p]+' '+g.n+' · ':'')+(at===20?T.start:say(T.spot,at));
      return '<button style="'+place(at)+'" aria-label="'+title+'" data-point="'+at+'" '+
        (target?'data-code="'+target.code+'"':source?'data-from="'+at+'"':'disabled')+
        ' class="yuSpot'+(source?' yuSource':'')+(target?' yuTarget':'')+(selected===at?' yuPick':'')+
        (path.includes(at) || last.from===at?' yuTrail':'')+'">'+(g?piece(p,g.n):'')+'</button>';
    }).join('');
    const finish=choices.find(m=>m.to===30);
    const banked=[...new Set(bank)].map(n=>{
      const copies=bank.filter(x=>x===n).length;
      return '<button data-n="'+n+'" aria-pressed="'+(cast===n)+'" '+(s.cast || !can?'disabled':'')+'>'+label(n)+(copies>1?' ×'+copies:'')+'</button>';
    }).join('');
    const order=s.opening||last.first;
    const info=order?.length?order.map((n,p)=>T.teams[p]+' '+label(n)).join(' · '):'';
    const action=!can?team(turn):s.opening || last.first || !bank.length && !last.caught?T.cast:T.againCast;
    const tray=s.cast && s.winner==null?'<button id="yuRoll" '+(active?'':'disabled')+'>'+action+'</button>':'';
    const spoken=note(last,choices);
    board.innerHTML='<div class="yuMap">'+YutBoard.draw()+route+'<span class="yuStart">'+T.start+'</span>'+
      '</div>'+
      '<div class="yuPanel"><div class="yuScores">'+scores+'</div>'+legend()+
      '<div class="yuHand">'+sticks(s.mask??3)+'<div class="yuBank">'+(finish?'<button id="yuOut" data-code="'+finish.code+'">'+T.out+'</button>':'')+banked+tray+'</div></div>'+
      '<div class="yuNote" role="status">'+[info,spoken].filter(Boolean).join(' · ')+'</div></div>';
    if (motion && !quiet.matches) {
      if (last.mask!=null) board.querySelectorAll('.yuSticks img').forEach((el,i)=>
        el.animate([{transform:'rotateX(0)'},{transform:'rotateX(360deg)'}],{duration:280+i*35}));
      else if (last.to) {
        const el=board.querySelector('[data-point="'+last.to+'"] .yuPiece');
        if (el) {
          const [x,y]=YutBoard.points[last.to], scale=board.querySelector('.yuMap').clientWidth/360;
          el.animate([last.from||20,...path].map(id=>{
            const [a,b]=YutBoard.points[id];
            return {translate:(a-x)*scale+'px '+(b-y)*scale+'px'};
          }),{duration:path.length*110,easing:'ease-in-out'});
        }
      }
    }
  }
  function update(motion) {
    clearTimeout(timer);
    selected=null;
    cast=s.bank[0];
    render(motion);
    if (Friends.active) return;
    write(key,s);
    if (s.winner!=null) {
      $('endh').textContent=s.winner===seat()?T.won:T.lost;
      $('endb').textContent=won(s);
      $('endgo').textContent=T.again;
      EndShow.review(T,won(s),{won:s.winner===seat()});
    } else if (s.turn!==seat()) timer=Computer.schedule(()=>act(s.cast?null:Yut.choose(s,level)),s.cast?1050:1400,true);
  }
  function act(code) {
    if (Friends.active) return code==null?Friends.roll():Friends.play(code);
    if (code==null) Yut.roll(s,Math.floor(Math.random()*16));
    else {
      const own=mine();
      if (!Yut.play(s,code)) return;
      if (own) Soli.moved?.();
    }
    update(true);
  }
  board.onclick=e=>{
    const b=e.target.closest('button');
    if (!b || b.disabled || !mine()) return;
    if (b.id==='yuBlue') {
      s.seat=1;
      Soli.played(true);
      return update();
    }
    if (b.id==='yuRoll') { if (!Friends.active) Soli.played(); return act(null); }
    if (b.dataset.code) return act(+b.dataset.code);
    if (b.dataset.n) cast=+b.dataset.n;
    if (b.dataset.from) selected=+b.dataset.from;
    render();
  };
  function fresh() {
    EndShow.reset(); Computer.reset(); Computer.forget();
    $('end').hidden=true; board.closest('.desk').inert=false;
    s=Yut.start();
    update();
  }
  $('new').onclick=()=>s.winner!=null || !s.last?fresh():Soli.confirmNew(T,fresh);
  $('endgo').onclick=fresh;
  $('opt').value=level;
  $('opt').onchange=()=>{ level=+$('opt').value; write(key+'-opt',level); };
  const sty=$('sty'), paint=()=>document.documentElement.dataset.table=look.table||'green';
  paint();
  sty.innerHTML='<div data-row="table">'+['green','blue','wine','night'].map(x=>'<button class="sw sw-table" data-v="'+x+'" aria-label="'+T.styles[x]+'"></button>').join('')+'</div>';
  sty.onclick=e=>{
    if (e.target===sty) sty.close();
    if (e.target.dataset.v) { look.table=e.target.dataset.v; write('solicards-look',look); paint(); }
  };
  $('style').onclick=()=>sty.showModal();
  if ($('yutPrint')) {
    const sheet=document.createElement('section');
    sheet.id='yuPaper';
    sheet.innerHTML='<h1>'+T.sheetTitle+'</h1><div class="yuMap">'+YutBoard.draw()+'<span class="yuStart">'+T.start+'</span></div>'+
      '<p>'+T.sheetNote+'</p>'+legend()+sticks(3)+'<p>'+T.sheetFaces+'</p>';
    document.body.append(sheet);
    $('yutPrint').onclick=()=>window.print();
  }
  Computer.undo(()=>s,was=>{
    EndShow.reset(); $('end').hidden=true; board.closest('.desk').inert=false;
    s=was; update();
  });
  Friends.mount(Yut,{},(state,step)=>{
    clearTimeout(timer);
    if (state) { s=state; update(!!step); }
    return 1000;
  },state=>state.winner==null?'':label(state.last.n)+' · '+T.home+' +'+state.last.count,T.teams,null,won);
  Friends.solo(()=>{ s=read(key,Yut.start()); Soli.round?.(s.last && !(s.seat && s.opening?.length===1)); update(); });
})();
