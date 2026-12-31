 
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
 
function threeTricks({color,order,eyes,next,ended,invalid}) {
  function legal(s,p=s.turn) {
    const h=s.hand[p], f=color[s.t];
    if (!s.trick.length) return h.slice();
    const a=h.filter(c => f[c]===f[s.trick[0][1]]);
    return a.length ? a : h.slice();
  }
  const beats = (t,c,b) => color[t][c]===color[t][b] ? order[t][c]<order[t][b] : color[t][c]===-1;
  function play(s,c) {
    const p=s.turn, h=s.hand[p], f=color[s.t];
    if (!legal(s).includes(c)) throw Error(invalid);
    if (s.trick.length && f[c]!==f[s.trick[0][1]]) s.voids[p]|=1<<(1+f[s.trick[0][1]]);
    h.splice(h.indexOf(c),1); s.trick.push([p,c]); s.turn=next(p,s);
    if (s.trick.length<3) return -1;
    const w=s.trick.reduce((a,b) => beats(s.t,b[1],a[1]) ? b : a)[0];
    for (const [,x] of s.trick) s.points[w]+=eyes[x];
    s.taken[w]++; s.history.push(s.trick); s.trick=[]; s.turn=w;
    if (ended(s,w)) s.phase='done';
    return w;
  }

  return {legal,beats,play};
}
if (typeof module!=='undefined') module.exports=threeTricks;
 
 
 
 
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
 

var Zole = (() => {
  const deck=Array.from({length:26},(_,i)=>i);
  const suits=[2,0,1,3], suit=c=>c<8 ? suits[c%4] : c<14 ? 3 : suits[(c-14)>>2];
  const rank=c=>c<4 ? 11 : c<8 ? 10 : [0,9,12,8,7,6][c<14 ? c-8 : (c-14)%4];
  const eyes=deck.map(c=>({0:11,9:10,12:4,11:3,10:2})[rank(c)]||0);
  const sum=h=>h.reduce((n,c)=>n+eyes[c],0), color=deck.map(c=>c<14 ? -1 : suit(c));
  const defaults={players:3,rounds:1,pools:false,small:false};
  const next=(p,s)=>s.active[(s.active.indexOf(p)+1)%3];
  const {legal,beats,play}=threeTricks({color:[color],order:[deck],eyes,next,invalid:'suit',
    ended:(s,w)=>s.history.length===8 || s.kind==='small' && w===s.solo});
  function shuffled(cards,rand) {
    const a=cards.slice();
    for(let i=a.length-1;i>0;i--) {
      const j=Math.floor(rand()*(i+1));
      [a[i],a[j]]=[a[j],a[i]];
    }
    return a;
  }
  function start(options={},dealer,rand=Math.random,pools=[]) {
    const o={...defaults,...options}, n=o.players, cards=shuffled(deck,rand);
    dealer?? (dealer =n-1);
    const active=[1,2,3].map(i=>(dealer+i)%n), hand=Array.from({length:n},()=>[]);
    for(const p of active) hand[p]=cards.splice(0,4);
    const middle=cards.splice(0,2);
    for(const p of active) hand[p].push(...cards.splice(0,4));
    const blank=()=>Array(n).fill(0);
    return {o,active,dealer,fore:active[0],turn:active[0],hand,middle,pools:pools.slice(),
      phase:'bid',passes:0,kind:'',solo:-1,trick:[],history:[],t:0,points:blank(),taken:blank(),voids:blank()};
  }
  function move(s,x) {
    const p=s.turn, h=s.hand[p];
    if(s.phase==='play') return play(s,x);
    if(s.phase==='bid') {
      if(x==='pass') {
        s.turn=next(p,s);
        if(++s.passes===3) {
          s.kind=s.o.pools?'pool':'table';
          s.phase=s.o.pools?'done':'play';
        }
      } else {
        if(x!=='take' && x!=='zole' && !(s.o.small && x==='small')) throw Error('Invalid call');
        s.kind=x; s.solo=p;
        if(x==='take') {
          h.push(...s.middle); s.middle=[]; s.phase='press';
        } else { s.turn=s.fore; s.phase='play'; }
      }
    } else if(s.phase==='press' && Array.isArray(x) && x.length===2 && x[0]!==x[1] && x.every(c=>h.includes(c))) {
      s.middle=x.slice(); s.hand[p]=h.filter(c=>!x.includes(c)); s.phase='play'; s.turn=s.fore;
    } else throw Error('Invalid move');
    return -1;
  }
  function value(kind,pts,k) {
    if(kind==='small') return k ? -7 : 6;
    const n=!k ? -4 : k===8 ? 3 : pts<=30 ? -3 : pts<=60 ? -2 : pts<=90 ? 1 : 2;
    return kind==='zole' ? n+4*Math.sign(n) : n;
  }
  function score(s,last=false) {
    const {solo:p,kind,points,taken,active}=s, n=s.o.players, delta=Array(n).fill(0), pools=s.pools.slice();
    const each=(who,a)=>delta.forEach((_,i)=>{if(i!==who){delta[who]+=a; delta[i]-=a;}});
    let pts=0,unit=0,losers=[];
    if(kind==='table') {
      const max=Math.max(...taken), high=active.filter(i=>taken[i]===max);
      const most=Math.max(...high.map(i=>points[i]));
      losers=high.filter(i=>points[i]===most);
      for(const i of losers) for(const j of active) if(!losers.includes(j)) {delta[i]-=2; delta[j]+=2;}
    } else if(kind==='pool') {
      if(n===4 && !pools.length) pools.push(-1);
      pools.push(-1);
    } else {
      pts=points[p]+(kind==='take'?sum(s.middle):0);
      unit=value(kind,pts,taken[p]);
      each(p,unit);
      if(kind==='take' && pools.length) {
        if(unit<0) pools.push(p);
        else {
          const i=pools.includes(p)?pools.indexOf(p):Math.max(0,pools.indexOf(-1));
          const [who]=pools.splice(i,1);
          if(who===-1) each(p,1);
          else if(who!==p) {delta[who]-=n;delta[p]+=n;}
        }
      }
    }
    if(last) {
      for(const who of pools) if(who>=0) each(who,-1);
      pools.length=0;
    }
    return {delta,pools,unit,pts,losers};
  }

   
  function view(s) {
    const {turn:p,active,phase,solo,kind,fore,history,trick,voids,points,taken}=s;
    return {p,h:s.hand[p],active,phase,solo,kind,fore,history,trick,voids,points,taken,
      small:s.o.small,buried:p===solo && kind==='take' ? s.middle : []};
  }
  function call(v,level,rand) {
    const h=v.h, tr=h.filter(c=>c<14);
    if(level===1) return rand()<.52?'take':'pass';
    if(level===2) return tr.length>=5 || tr.length===4 && h.some(c=>eyes[c]===11) ? 'take':'pass';
    const strength=tr.reduce((a,c)=>a+(c<2?1.8:c<4?1.4:c<8?1.05:.68),0)
      +h.filter(c=>c>=14 && eyes[c]===11).length*.9+(v.p===v.fore?.35:0);
    if(strength>=8.55 && tr.length>=6) return 'zole';
    if(v.small && strength<2 && h.every(c=>eyes[c]<=4 || c===9)) return 'small';
    return strength>=5.85?'take':'pass';
  }
  function bury(h,level,rand) {
    if(level===1) return shuffled(h,rand).slice(0,2);
    let best=-Infinity, pair;
    for(const a of h) for(const b of h) if(a<b) {
      const rate=c=>eyes[c]-(c<14?22-c:level===3 && eyes[c]===11?10:0);
      let score=rate(a)+rate(b);
      if(level===3) for(const f of new Set([color[a],color[b]]))
        if(f>=0 && !h.some(c=>c!==a && c!==b && color[c]===f)) score+=8;
      if(score>best) {best=score;pair=[a,b];}
    }
    return pair;
  }
  const winning=trick=>trick.reduce((a,b)=>beats(0,b[1],a[1])?b:a);
  function policy(s,choices,smart) {
    const {trick,turn:p,kind,solo}=s;
    const avoid=kind==='table' || kind==='small' && solo===p;
    const partner=i=>solo>=0 && i!==solo && p!==solo;
    const top=trick.length && winning(trick);
    function rate(c) {
      if(!top) {
        if(avoid) return c<14 ? c-14 : (c-14)%4;
        if(smart && p===solo && c<8) return 20-c;
        return eyes[c]-(smart && c<14?8:0);
      }
      const wins=beats(0,c,top[1]);
      if(avoid) return (wins?-50:0)-c;
      if(kind==='small') return top[0]===solo && !wins ? 50-c : c;
      if(smart && partner(top[0]) && trick.length===2) return eyes[c]-(c<8?4:0);
      return wins ? 50+(smart?c:0)+eyes[c] : -eyes[c]+c*.1;
    }
    return choices.reduce((a,b)=>rate(b)>rate(a)?b:a);
  }
   
   
  function search(v,choices,rand) {
     
     
    if(v.trick.length && (v.kind==='take' || v.kind==='zole')) {
      const [leader,high]=winning(v.trick);
      if((leader===v.solo)!==(v.p===v.solo)) {
        choices=choices.filter(c=>beats(0,c,high) ||
          !choices.some(low=>color[low]===color[c] && low>c && eyes[low]<eyes[c]));
        if(choices.length===1) return choices[0];
      }
    }
    const known=new Set([...v.h,...v.buried,...v.history.flat().concat(v.trick).map(x=>x[1])]);
    const unseen=deck.filter(c=>!known.has(c)), others=v.active.filter(i=>i!==v.p);
    const size=p=>v.h.length-Number(v.trick.some(x=>x[0]===p));
    const sums=choices.map(()=>0);
    let count=0;
    for(let attempt=0;attempt<80 && count<18;attempt++) {
      const cards=shuffled(unseen,rand), hand=[];
      hand[v.p]=v.h;
      for(const p of others) hand[p]=cards.splice(0,size(p));
      if(others.some(p=>hand[p].some(c=>v.voids[p] & (1<<(1+color[c]))))) continue;
      count++;
      choices.forEach((c,i)=>{
        const s={...v,turn:v.p,t:0,hand:hand.map(h=>h.slice()),history:v.history.slice(),trick:v.trick.slice(),
          points:v.points.slice(),taken:v.taken.slice(),voids:v.voids.slice(),middle:v.buried.length?v.buried:cards,o:{players:v.taken.length},pools:[]};
        play(s,c);
        while(s.phase!=='done') play(s,policy(s,legal(s),true));
        const r=score(s), margin=v.kind==='table' ? -s.taken[v.p]*.08 :
          v.kind==='small'?0:(v.p===v.solo?1:-1)*r.pts*.013;
        sums[i]+=r.delta[v.p]+margin;
      });
    }
    const fallback=policy({...v,turn:v.p},choices,true);
    return choices.reduce((a,b,i)=>sums[i]>sums[choices.indexOf(a)]?b:a,fallback);
  }
  function decide(s,level,rand=Math.random) {
    const v=view(s), gear=Levels.gear('zole',level,rand);
    if(v.phase==='bid') return call(v,gear,rand);
    if(v.phase==='press') return bury(v.h,gear,rand);
    const choices=legal(s);
    if(choices.length===1 || gear===1) return choices[Math.floor(rand()*choices.length)];
    return gear===3?search(v,choices,rand):policy({...v,turn:v.p},choices,false);
  }
  return {deck,suit,rank,eyes,sum,color,defaults,start,legal,move,score,value,view,decide};
})();
if(typeof module!=='undefined') module.exports=Zole;
 
 
 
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
  const $=id=>document.getElementById(id), cfg=JSON.parse($('cfg').textContent), T=cfg.t, R=Zole, view=deckView(cfg);
  const board=$('board'), KEY='solicards-zole-'+Soli.edition, RKEY=KEY+'-rules', OPTS=cfg.options;
  const read=(k,d)=>{try{return JSON.parse(Soli.store.getItem(k))??d;}catch{return d;}};
  const write=(k,v)=>{try{Soli.store.setItem(k,JSON.stringify(v));}catch{ }};
  const rules={...R.defaults,...read(RKEY,{})}, day=$('day');
  const players=CardReview.seats(cfg,3,render), names=players.names;
  const signed=n=>n>0?'+'+n:String(n), esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;');
  const label=c=>view.label(R.rank(c),R.suit(c));
  let S,sheet,level=read(KEY+'-opt',2),date='',timer,collect=false,picks=[],message='';
  const arrived=Soli.arrivals(), key=()=>KEY+(date?'-daily':'');
  const save=()=>write(key(),{date,S,sheet,picks});
  const totals=()=>names.map((_,p)=>sheet.reduce((n,r)=>n+r.delta[p],0));
  const size=()=>date?1:S.o.players*S.o.rounds;
  const count=()=>sheet.filter(r=>r.kind!=='pool').length;
  const add=(tag,cls)=>{const e=document.createElement(tag);e.className=cls;board.append(e);return e;};
  const tags=[0,1,2].map(()=>add('span','tag')), box=add('div','pick'), call=add('div','sk-call');
  call.setAttribute('role','status'); box.setAttribute('aria-live','polite');
  const cards=R.deck.map(c=>{
    const e=add('div','card');
    e.dataset.c=c;
    e.innerHTML='<i class="face" style="--s:'+R.suit(c)+';--r:'+R.rank(c)+'"></i><i class="back"></i>';
    e.onclick=()=>tap(c);
    e.onkeydown=ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();tap(c);}};
    return e;
  });
  const action=(id,off=false)=>'<button data-a="'+id+'"'+(off?' disabled':'')+'>'+esc(T.calls[id])+'</button>';
  function ask() {
    if(S.phase==='bid') return action('take')+action('zole')+(S.o.small?action('small'):'')+action('pass');
    if(S.phase==='press') return '<p>'+T.bury+'</p>'+action('press',picks.length!==2);
    return '';
  }
  const contract=kind=>kind==='take'?T.lielais:kind==='zole'?'Zole':T.calls[kind];
  const trickTarget=kind=>kind==='table'||kind==='small';
  function places() {
    const order=S.active.slice().sort((a,b)=>a-b);
    if(!order.includes(0)) order.unshift(order.pop());
    return order;
  }
  function render() {
    const W=board.clientWidth, cx=W/2;
    const shortFrame=document.body.classList.contains('embed') && W>=560 && innerHeight<=500;
    const flat=shortFrame || Soli.sideways(), narrow=!flat && W<650;
    const room=Soli.height()-board.getBoundingClientRect().top-scrollY;
    const H=shortFrame?Math.max(180,innerHeight-board.getBoundingClientRect().top-scrollY-52):flat?innerHeight-42:narrow?Math.max(334,room-(S.o.players===4?71:51)):Math.max(414,Math.min(room-62,690));
    const slots=places(), hand=S.hand[slots[0]], split=narrow && hand.length>5;
    const cw=Math.min(105,(W-12)/(narrow?5:S.phase==='press'?10:8)-4,
      shortFrame?Math.max(44,Math.min(56,(H-90)/2.1)):(H-(flat?104:132))/((split?3.5:2.9)*view.pack.ratio)),ch=cw*view.pack.ratio;
    const done=S.phase==='done', reveal=done&&hand.length, wide=!flat&&!narrow;
    const top=reveal&&!shortFrame?ch*.7:flat?12:Math.min(65,ch*.41), low=H-ch-5-(split?ch+5:0);
    const me=!collect && S.turn===0 && S.phase!=='done', playing=S.phase==='play'||collect||S.history.length && S.phase==='done';
    board.style.height=H+'px';board.style.setProperty('--cw',cw+'px');board.style.setProperty('--ch',ch+'px');
    view.layout(cw,cw<84);
    $('hint').disabled=!me;
    Computer.free(me || done && !collect,me);
    board.dataset.turn=me?'me':''; board.dataset.phase=S.phase;
    const legal=me && playing?R.legal(S):[], put=new Map();
    function row(h,x,y,width,face,z,scale=1) {
      const step=Math.min(cw+4,(width-cw*scale)/Math.max(1,h.length-1));
      h.forEach((c,i)=>put.set(c,[x-cw/2+(i-(h.length-1)/2)*step,y-(picks.includes(c)?narrow||shortFrame?4:12:0),face,z+i,scale]));
    }
    const mine=slots[0]===0?hand.slice().sort((a,b)=>a-b):hand,cut=Math.ceil(hand.length/2);
    if(split) {
      row(mine.slice(0,cut),cx,low,W-10,done||!slots[0],300);
      row(mine.slice(cut),cx,low+ch+5,W-10,done||!slots[0],320);
    } else row(mine,cx,low,W-10,done||!slots[0],300);
    for(const i of [1,2]) {
       
      const h=S.hand[slots[i]], whole=done||wide, scale=whole?top/ch:1;
      row(h,W*(i===1?.25:.75),whole?top-ch*(1+scale)/2:top-ch,done?Math.min(.43*W,cw*3.5):wide?cw*scale*(1+.6*(h.length-1)):Math.min(.43*W,cw*3.5),done,100,scale);
    }
    const trick=collect||done?S.history.at(-1)||[]:S.trick;
    const mid=(top+low)/2;
    const text=me?ask():'';
    box.hidden=!text;box.innerHTML=text;
    box.style.left=shortFrame?(S.phase==='press'?'50%':'60%'):'';
    call.style.left=shortFrame?'78%':'';
    const offset=flat?0:Math.min(ch*.46,(low-top-box.offsetHeight-65)*.4);
    box.style.top=(shortFrame?Math.max(67,mid):mid+(S.phase==='bid'?offset:0))+'px';
    if(S.phase==='bid') {
      const room=low-top-65-box.offsetHeight;
      const scale=flat?.85:Math.min(.8,room*.8/ch);
      if(scale>.26) row(S.middle,flat?.17*W:cx,flat?mid-ch/2:top+30+room*.44-ch/2,2*cw*scale+6,false,200,scale);
    }
    const base=flat?mid:mid-16;
    for(const [p,c] of trick) {
      const seat=slots.indexOf(p);
      const y=seat?Math.max(top+34,base-ch*.78):Math.min(low-(flat?42:78)-ch,base-ch*.18);
      put.set(c,[cx-cw/2+[0,-1.06,1.06][seat]*cw,y,true,400,1]);
    }
     
    if(playing) {
      const heaps=[[],[],[]], small=wide?top/ch:.5, end=cw*small/2;
      S.history.forEach((t,i)=>{ if(t!==trick) heaps[slots.indexOf((S.history[i+1]||S.trick)[0]?.[0]??S.turn)]?.push(...t.map(v=>v[1])); });
      const corner=ch*(1-small)/2, mineX=narrow?W-3-end:cx+(8*(cw+4))/2+14+end;
      heaps.forEach((h,i)=>{
        const x=!i?mineX:wide?W*(i===1?.25:.75)+cw*small*2.6+14+end:narrow?(i===1?3+end:W-3-end):W*(i===1?.25:.75);
        const y=(!i?narrow?low-7-ch*small:H-5-ch*small:wide?0:top+31)-corner;
        h.slice(-5).forEach((c,k)=>{ const d=(Math.min(h.length,12)-4+k)*.3; put.set(c,[x-cw/2-d,y-d+(i&&wide?4:0),false,10+k,small]); });
      });
    }
    const news=arrived(S.hand[0]);
    cards.forEach((e,c)=>{
      const by=trick.find(x=>x[1]===c);
      if(by) e.dataset.by=by[0]; else delete e.dataset.by;
      e.classList.toggle('closing',(collect||done)&&by?.[0]===S.turn);
      const pos=put.get(c);e.hidden=!pos;
      if(!pos) return;
      const [x,y,face,z,k]=pos, selectable=z>=300&&z<400&&me&&(playing||S.phase==='press');
      e.style.transform='translate('+x+'px,'+y+'px) scale('+k+')';e.style.zIndex=z;
      e.classList.toggle('shade',!face && (z>=100&&z<200||z>=300) && !S.hand[S.turn].includes(c));
      e.classList.toggle('up',face);e.classList.toggle('mine',!!selectable);e.classList.toggle('sel',picks.includes(c));
      e.classList.toggle('drawn',z>=300&&z<400&&news.has(c));
      e.classList.toggle('no',!!selectable&&playing&&!legal.includes(c));
      e.classList.remove('hint');
      e.setAttribute('aria-label',face?label(c):T.down);e.tabIndex=selectable?0:-1;
      e.setAttribute('role',selectable?'button':'img');
    });
    tags.forEach((e,i)=>{
      const p=slots[i], trickGame=trickTarget(S.kind);
      e.style.left=(i?W*(i===1?.25:.75):flat?W*.17:cx)+'px';e.style.top=(i?top+16:low-(S.phase==='press'&&!narrow&&!shortFrame?32:20))+'px';
      e.dataset.seat=p;
      e.classList.toggle('on',S.turn===p && (!done||!!S.history.length));
      const at=S.active.indexOf(p);
      const note=playing ? (trickGame?T.tricks+' '+S.taken[p]:T.eyes+' '+S.points[p]) :
        at<S.passes?T.calls.pass:T.positions[at];
      e.textContent=names[p]+' · '+(!i&&message?message:note);
    });
    call.style.bottom=(H-low+(flat?6:34))+'px';
    call.textContent=playing?(S.solo<0?T.calls.table:contract(S.kind)+' · '+names[S.solo]+
      (trickTarget(S.kind)?'':' · '+T.target)):
      S.phase==='press'&&!me?T.lielais+' · '+names[S.solo]:'';
    const progress=Math.min(size(),count()+Number(!S.listed));
    const dealer=S.o.players===4?' · '+T.dealer+' '+names[S.dealer]:'';
    $('scoreline').innerHTML='<span>'+progress+' / '+size()+esc(dealer)+'</span>'+
      totals().map((n,p)=>'<span>'+esc(names[p])+' <b>'+n+'</b></span>').join('')+
      (S.pools.length?'<span>'+T.poolCount+' '+S.pools.length+'</span>':'');
  }
  function finish() {
    if(date) Soli.finish('zole',date);
    const p=S.solo,kind=S.kind,last=kind!=='pool'&&count()+Number(!S.listed)===size();
    const r=R.score(S,last), title=contract(kind);
    if(!S.listed) {sheet.push({kind,delta:r.delta});S.listed=true;save();}
    render();
    const total=totals(), high=Math.max(...total), leaders=names.filter((_,i)=>total[i]===high);
    const heading=(leaders.length===total.length?T.draw:
      (leaders.length>1?T.joint:T.winner)+' · '+leaders.join(', '))+' '+signed(high);
    let reason;
    if(kind==='pool') reason=T.allPass+' '+T.poolCount+' '+r.pools.length;
    else if(kind==='table') {
      const first=r.losers[0], tied=S.active.filter(i=>S.taken[i]===S.taken[first]);
      reason=T.most+' ('+S.taken[first]+') · '+r.losers.map(i=>names[i]).join(', ');
      if(tied.length>1) reason+=' · '+T.eyes+' '+S.points[first]+(r.losers.length===1?' > '+S.points[tied.find(i=>i!==first)]:'');
    } else {
      const k=S.taken[p], points=T.eyes+' '+(kind==='take'?S.points[p]+' + '+R.sum(S.middle)+' = ':'')+r.pts;
      const result=kind==='small'?(k?T.smallLost:T.noTricks):!k?T.noTricks:k===8?T.allTricks:points+' · '+T.target;
      reason=title+' · '+names[p]+' · '+result;
    }
    const why=reason+' · '+(last?heading:names[0]+' '+signed(r.delta[0]));
    const row=(x,a,cls='')=>'<tr class="'+cls+'"><th>'+esc(x)+'</th>'+a.map(n=>'<td>'+signed(n)+'</td>').join('')+'</tr>';
    const list=sheet.map(x=>row(contract(x.kind),x.delta)).join('');
    const pool=r.pools.length?'<p>'+T.poolCount+' '+r.pools.map(i=>i<0?T.common:esc(names[i])).join(', ')+'</p>':'';
    const face=c=>CardReview.mini(R.rank(c),R.suit(c),label(c));
    const tricks=S.history.map((trick,i)=>({trick,winner:S.history[i+1]?.[0][0]??S.turn}));
    const evidence=CardReview.rows([S.middle],[kind==='take'?T.buried:kind==='zole'?T.defenders:T.unused],
      face,['take','zole'].includes(kind)?c=>R.eyes[c]:null);
    $('endh').textContent=last?heading:r.delta[0]===0?title:r.delta[0]>0?T.win:T.lost;
    $('endb').innerHTML='<p>'+esc(reason)+'</p>'+evidence+pool+
      '<div class="sk-list"><table><thead><tr><th>'+T.deal+'</th>'+names.map(n=>'<th>'+esc(n)+'</th>').join('')+
      '</tr></thead><tbody>'+list+'</tbody><tfoot>'+row(T.sum,total,'sum')+'</tfoot></table></div>'+
      CardReview.tricks(tricks,names,face,trick=>R.sum(trick.map(x=>x[1])),true,true);
    $('endgo').textContent=last?T.newList:T.nextDeal;
    $('endgo').onclick=()=>openTable(false,last,false);
    CardReview.show(T,why,last?total[0]===high&&leaders.length===1:r.delta[0]>0,evidence,!last);
  }
  const status=()=>({started:!!(S.passes||S.kind||sheet.length),resume:read(KEY,{}).S?()=>openTable(false):null});
  const challenge=day&&Soli.challenge(T,null,status);
  function openTable(daily,fresh=false,resume=true) {
    EndShow.reset();Computer.reset();Computer.forget();clearTimeout(timer);arrived([]);
    collect=false;picks=[];message='';$('end').hidden=true;
    date=daily?Soli.dealDate():'';
    const saved=read(key(),{});
    if(!fresh && !resume) {
      S=R.start(S.o,(S.dealer+1)%S.o.players,Math.random,R.score(S).pools);
    } else if(!fresh && saved.date===date && saved.S) {
      S=saved.S; sheet=saved.sheet; picks=saved.picks||[];
    } else {
      let seed=Date.parse(date)/86400000;
      S=date?R.start({},2,()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)):R.start(rules);
      sheet=[];
    }
    players.resize(S.o.players);
    if(day) {
      day.setAttribute('aria-pressed',String(!!date));
      if(date && !location.search.includes('daily')) history.replaceState(null,'',location.pathname+'?daily');
      challenge(date);
    }
    advance();
  }
  function advance() {
    collect=false;save();render();
    if(S.phase==='done') return finish();
    if(S.turn) timer=Computer.schedule(()=>step(R.decide(S,level)),S.phase==='play'?650:540);
  }
  function step(x) {
    if(!S.turn) Soli.played();
    const winner=R.move(S,x);
    picks=[];message='';
    if(winner>=0) {
      save();collect=true;render();
      timer=setTimeout(()=>{
        if(S.phase==='done') return advance();
        const seat=places().indexOf(winner), x=board.clientWidth*[.5,.14,.86][seat];
         
        const edge=seat?tags[seat].offsetTop+20:call.offsetTop-10;
        for(const [,c] of S.history.at(-1)) {
          const e=cards[c], y=edge-e.offsetHeight*(seat?.32:.68);
          e.style.transform='translate('+(x-e.offsetWidth/2)+'px,'+y+'px) scale(.36)';
        }
        timer=setTimeout(advance,240);
      },1050);
    }
    else advance();
  }
  function tap(c) {
    if(collect||S.turn||!S.hand[0].includes(c)) return;
    if(S.phase==='press') {
      if(picks.includes(c)) picks=picks.filter(x=>x!==c);
      else if(picks.length<2) picks.push(c);
      save();render();
    } else if(S.phase==='play') {
      if(R.legal(S).includes(c)) step(c);
      else {message=T.follow;render();}
    }
  }
  box.onclick=ev=>{
    const id=ev.target.closest('button')?.dataset.a;
    if(id&&!S.turn&&!collect) step(id==='press'?picks:id);
  };
  $('hint').onclick=()=>{
    if(collect||S.turn||S.phase==='done') return;
    const x=R.decide(S,3);
    if(S.phase==='press') {picks=x;save();return render();}
    const e=S.phase==='play'?cards[x]:box.querySelector('[data-a="'+x+'"]');
    board.querySelector('.hint')?.classList.remove('hint');
    e.classList.add('hint');
  };
  if(day) day.onclick=()=>openTable(date!==Soli.dealDate());
  if($('printHand')) $('printHand').onclick=()=>window.print();
  $('new').textContent=T.newList;
  $('new').onclick=()=>CardReview.confirmNew(T,count()<size()&&status().started,()=>openTable(false,true));
  $('opt').value=level;
  $('opt').onchange=()=>{level=Number($('opt').value);write(KEY+'-opt',level);render();};
  const panel = $('rulesBox');
  if (panel) {
    const fill = () => { panel.innerHTML = `<h2>${esc(T.rules)}</h2>${OPTS.map((o) => (o.values ? `<label class="opt"><span>${esc(o.label)}${o.note ? `<small>${esc(o.note)}</small>` : ''}</span><select data-o="${o.id}">${o.values.map((v, i) => `<option value="${v}"${String(rules[o.id]) === String(v) ? ' selected' : ''}>${esc(o.names?.[i] ?? v)}</option>`).join('')}</select></label>` : `<label class="opt"><input type="checkbox" data-o="${o.id}"${rules[o.id] ? ' checked' : ''}> <span>${esc(o.label)}${o.note ? `<small>${esc(o.note)}</small>` : ''}</span></label>`)).join('')}<p class="note">${esc(T.rulesNote)}</p><button type="button" class="done">${esc(T.done)}</button>`; };
    $('rules').onclick = () => { fill(); panel.showModal(); };
    panel.addEventListener('click', (ev) => { if (ev.target === panel || ev.target.closest('.done')) panel.close(); });
    panel.addEventListener('change', (ev) => { const o = ev.target.dataset.o; if (!o) return; rules[o] = ev.target.type === 'checkbox' ? ev.target.checked : Number(ev.target.value); try { Soli.store.setItem(RKEY, JSON.stringify(rules)); } catch {   } });
  }
  const root = document.documentElement, look = { table: 'green', back: 'red', cards: 'classic' }; try { Object.assign(look, JSON.parse(Soli.store.getItem('solicards-look') || '{}')); } catch {   }
  const paint = () => { for (const k in look) root.dataset[k] = look[k]; }; paint();
  const sty = $('sty');
  sty.innerHTML = Object.entries({ table: ['green', 'blue', 'wine', 'night'], back: ['red', 'blue', 'green', 'black'], cards: ['classic', 'big'] }).map(([k, v]) => `<div data-row="${k}">${v.map((x) => `<button type="button" class="sw sw-${k}" data-k="${k}" data-v="${x}" aria-label="${T.styles[k]} · ${T.styles[x]}"></button>`).join('')}</div>`).join('');
  sty.onclick = (ev) => { const b = ev.target.closest('button'); if (!b) { if (ev.target === sty) sty.close(); return; } look[b.dataset.k] = b.dataset.v; try { Soli.store.setItem('solicards-look', JSON.stringify(look)); } catch {   } paint(); render(); };
  view.dress();
  view.palette(() => { view.dress(); render(); });
  $('style').setAttribute('aria-label',T.style);
  $('style').onclick = () => sty.showModal();

  Computer.undo(()=>({S,sheet}),was=>{
    Computer.cancel(timer); clearTimeout(timer);
    arrived([]); EndShow.reset(); $('end').hidden=true; board.closest('.desk').inert=false;
    picks=[]; message=''; ({S,sheet}=was); advance();
  });
  $('end').classList.add('skat-end');
  addEventListener('resize',render);
  openTable(day&&new URLSearchParams(location.search).has('daily'));
  requestAnimationFrame(() => requestAnimationFrame(() => board.classList.add('ready')));
})();
