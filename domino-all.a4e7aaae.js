 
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
    const face = '.pip,.mini,.stone', box = e => e.getBoundingClientRect(), {top,bottom} = box(list), y = list.scrollTop;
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
    panel.hidden = false;
    if (!says(result,line)) result.textContent = line;
    current.reveal();
  }

  function present(words, line, won, solo = false, options = {}) {
    const {board = get('board'), panel = get(solo ? 'won' : 'end'), anchor, inline, bar, cards = true, cascade = false} = options;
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
        const row=board.querySelector('.closingRow');
        if (row) {
          row.scrollIntoView({block:'nearest',behavior:'instant'});
          return;
        }
        const {top,bottom:edge} = board.getBoundingClientRect();
         
         
         
        const bottom = Math.max(anchor===board ? edge : 0,
          ...[see, board.querySelector('.seas .own, :scope > .sheet'), bar && get('scoreline')].map(e => e?.getBoundingClientRect().bottom || 0));
        if (bottom > innerHeight || top < 0 && bottom-top < innerHeight)
          scrollBy({top:bottom > innerHeight ? bottom-innerHeight+6 : top-6,behavior:'instant'});  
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
        trim(report); moreBelow(report);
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
      else if (won && !reduced()) {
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
    if (current.why) current.why.textContent = line.replaceAll(' · ','\u00a0· ');  
     
    if ((solo || anchor || bar) && !says(result,line)) result.textContent=line;
    if (actions) {
      const message = bar ? bar.querySelector('p') : get('message');
      if (!says(message,line)) pieces(message,line);
      if (!actions.contains(current.see)) actions.append(current.see);
    }
    if (!first) return;
    const reason = current.why || (bar ? bar.querySelector('p') : get('message'));
    if (reason) {
      reason.id ||= 'result-reason';
      current.see.setAttribute('aria-describedby',reason.id);
    }
    if (Soli.keyboard && (document.activeElement===document.body || board.contains(document.activeElement)))
      current.see.focus({preventScroll:true});
  }

   
  const says = (e, line) => e.textContent===(globalThis.ownDigits?.(line) ?? line);

   
  function pieces(e, line) {
    const text = document.createElement('span'), parts = line.split(' · ');
    parts.forEach((part,i) => {
       
      const end = part.lastIndexOf('. ')+2, whole = document.createElement('span');
      const cut = part.length < 26 ? 0 : end > 1 && part.length-end < 26 ? end : part.lastIndexOf(' ')+1;
      whole.className = 'whole'; whole.textContent = part.slice(cut)+(i < parts.length-1 ? ' ·' : '');
      text.append(part.slice(0,cut),whole,i < parts.length-1 ? ' ' : '');
    });
    e.replaceChildren(text);
  }

   
  function review(T, line, {board = get('board'), anchor = board, panel = get('end'), inline = false, won = false, ...options} = {}) {
    const plain = options.plain || panel.classList.contains('endbox');
    if (current && (current.panel !== panel || (plain || options.direct ? current.see : !current.see?.isConnected))) reset();
    if (plain) {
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

   
  function hands(sets, names, points, face, groups=[], first=0) {
    const seats = sets.map((_,i) => i);
    if (first > 0) seats.unshift(...seats.splice(first,1));
    return '<div class="endHands">' + seats.map(i =>
      '<section data-seat="'+i+'"><header>'+names[i]+ ' · '+points[i]+'</header>'+combinations(groups[i] || [])+'<div class="leftovers">'+sets[i].map(c=>face(c)).join('')+'</div></section>'
    ).join('')+'</div>';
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
   
   
   
  function playTurn(S,rules,level,move) {
    const first=rules.choose(S,level);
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
      const next=rules.choose(trial,level);
      if (!lays(next) && next.type!=='discard') break;
      actions.push(next);
    }
    move(first);
  }

   
   
  function closingRow(seat,label,plays,face) {
    if (current.replayed) {
      current.settle?.();
      return;
    }
    if (reduced() || !seat) return;
    const steps=plays.filter(step=>step.cards.length && step.target);
    if (!steps.length) return;
    current.replayed=true;
    const board=current.board, row=document.createElement('div'), cards=steps.flatMap(s=>s.cards);
    row.className='closingRow jumbo'; row.dir='auto';
    row.innerHTML='<strong></strong><div>'+cards.map(c=>face(c)).join('')+'</div>';
    row.firstChild.textContent=label;
    board.append(row);
    const spread=row.lastChild, pieces=[...spread.children], motions=[];
    const b=board.getBoundingClientRect(), at=seat.getBoundingClientRect();
    row.style.top=(at.bottom-b.top+4)+'px';
    const width=pieces[0].offsetWidth;
    const overlap=Math.min(3,(b.width-26-width*pieces.length)/Math.max(1,pieces.length-1));
    spread.style.setProperty('--overlap',overlap+'px');
    row.style.left=Math.max(0,Math.min(b.width-row.offsetWidth,at.left+at.width/2-b.left-row.offsetWidth/2))+'px';
    let index=0, delay=1500+Math.max(0,cards.length-4)*100;
     
    if (!label) motions.push(row.animate({backgroundColor:'transparent',boxShadow:'0 0 0 transparent'},{delay,duration:250,fill:'forwards'}));
    for (const step of steps) {
      const dest=step.target.getBoundingClientRect();
      const targets=step.nodes?.length ? step.nodes : [step.target];
      for (const el of targets) motions.push(el.animate([{opacity:0},{opacity:1}],{delay:delay+230,duration:90,fill:'backwards'}));
      for (const c of step.cards) {
        const el=pieces[index++], src=el.getBoundingClientRect();
        motions.push(el.animate([{transform:'rotateY(90deg)'},{transform:'none'}],230));
        const dx=dest.x+dest.width/2-src.x-src.width/2, dy=dest.y+dest.height/2-src.y-src.height/2;
        motions.push(el.animate([{transform:'none'},{transform:'translate('+dx+'px,'+dy+'px)',opacity:0}],{delay,duration:320,fill:'forwards'}));
      }
      delay+=420;
    }
    const timer=setTimeout(()=>{
      current.settle();
      current.reveal?.();
    },delay);
    current.settle=()=>{
      clearTimeout(timer);
      for (const m of motions) m.cancel();
      row.remove(); current.settle=null;
    };
  }
  function combinations(groups) {
    return groups.map(({html,last})=>'<div class="endGroup'+(last?' playedNow':'')+'">'+html+'</div>').join('');
  }
  function tiles(S,T,line,tile,group,label,discard,c=S.result.c) {
    const {winners,p,pts,groups}=S.result;
    const won=winners.length ? winners.includes(0) && winners.length<S.hand.length : p===0;
    const why=c>=0 ? line+' '+T.ending.last.replace('{}',label(c)) : line;
    present(T.ending,why,won,false,{cards:false});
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
    const leftovers=S.hand.map((h,i)=>groups && p===i ? [] : h);
    get('endb').insertAdjacentHTML('beforeend',hands(leftovers,T.names,pts,tile,bySeat,p>=0 ? p : winners[0]));
    if (c>=0) {
      get(discard).classList.add('closing');
      plays.push({cards:[c],target:get(discard).querySelector('.stone')});
    }
    if (!won && p>0) closingRow(get('rivals').children[get('out1')?3-p:p-1] || get('rivals'),'',plays,tile);
    get('sets').querySelector('.closing')?.scrollIntoView({block:'nearest'});
  }
  return {playTurn, closingRow, rest, stop, present, review, boardSeats, hands, reset, seats, tiles};
})();
 
 
 
 
 
 
var Levels = (() => {
  const mix = {
    yut: [0, 1],
    briscola: [0, 0.92],
    riichi: [0, 0.55],
    belote: [0.3, 0.86],
    burraco: [0.5, 1.52],
    buraco: [1.01, 1.29],
    bigtwo: [0, 1],
    daifugo: [0, 0.93],
    koikoi: [0, 0.79],
    truco: [0.5, 1.38],
    trucobr: [0, 1.4],
    coinche: [1.13, 1.44],
    tienlen: [0, 0.75],
    gofish: [0, 0.95],
    cribbage: [0, 0.9],
    kings: [0, 0.83],
    'buraco-aberto': [1.49, 1.71],
    canasta: [0.88, 1.73],
    indian: [0.3, 0.59],
    gin: [0.57, 0.88],
    speed: [0, 1.45],
    basic: [1.11, 1.51],
    tongits: [0, 0.79],
    romme: [0.3, 0.76],
    rami: [0, 1.16],
    skat: [0.3, 1.26],
    remik: [0.51, 1.23],
    zoliky: [0.86, 1.31],
    hearts: [0.3, 1.14],
    carioca: [0.53, 1.26],
    spades: [0.8, 1.42],
    okey: [0.3, 0.88],
    scopa: [0, 1],
    bridge: [0, 0.59],
    'okey-101': [0.3, 1.38],
    durak: [0.28, 0.89],
    perevodnoy: [0.28, 0.89],
    remiro: [0.3, 1.11],
    tute: [0, 1.24],
    hartenjagen: [0.3, 0.97],
    cruce: [0.3, 1.15],
    tarot: [0, 0.75],
    whist: [0.3, 1.14],
    brisca: [0, 0.86],
    euchre: [0.3, 0.82],
    escoba: [0, 0.85],
    scala40: [0.3, 0.87],
    tysiac: [1.01, 1.34],
    pisti: [0, 1.32],
    batak: [0, 0.64],
    klaverjassen: [0.48, 1.1],
    sueca: [0.3, 1.02],
    jass: [1.15, 1.5],
    prsi: [0, 0.62],
    callbreak: [0.3, 0.83],
    ohhell: [0.51, 1.07],
    maumau: [0, 0.83],
    marias: [0, 1.23],
    belot: [0.98, 1.3],
    reversi: [0.74, 1.04],
    crazy8: [0, 0.69],
    star: [0.54, 1.1],
    makao: [0, 0.81],
    pesten: [0, 0.67],
    schnapsen: [0, 1.37],
    pinochle: [0.3, 0.83],
    bela: [0.3, 0.81],
    chkobba: [0, 1.06],
    baloot: [0.59, 1.31],
    mill: [0.3, 0.93],
    morabaraba: [0.35, 1.16],
    tressette: [1.49, 1.71],
    king: [0.64, 1.2],
    go: [0, 1],  
    gomoku: [0.3, 1.38],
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
    mancala: [0.41, 0.92],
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
    'yatzy-yahtzee': [0, 1.47],
    'domino-0': [0.94, 1.47],
    'domino-1': [0.88, 1.41],
    'domino-2': [0.51, 1.04],
    'domino-3': [0, 0.76],
    'domino-4': [0, 0.94],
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
    'backgammon-bg': [0.26, 0.75],
    'checkers-en': [0.58, 0.86],
    'checkers-tr': [0.58, 0.83],
    'checkers-nl': [0.6, 0.88],
    'checkers-ru': [0.57, 0.83],
    'backgammon-tavla': [0.85, 1.06],
    'backgammon-shesh': [0.85, 1.06],
    'backgammon-portes': [0.85, 1.06],
    'dots-3': [0.38, 1.35],
    'dots-4': [0.15, 1.21],
    'dots-5': [0.61, 1.35],
    'dots-6': [0.62, 1.37],
    xiangqi: [1.38, 1.7],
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
    carrom: [0.93, 1.4],
    chinchon: [0.78, 0.91],
    cinquillo: [0, 0.5],
    manillen: [0.62, 1.1],
    manille: [0.4, 0.87],
    botifarra: [0.87, 1.47],
    bauernschnapsen: [0.56, 0.81],
    watten: [0.52, 0.75],
    wiezen: [0, 0.53],
    mus: [0.45, 0.95],
    guinote: [0, 0.67],
    'guinote-2': [0.11, 0.59],
    burako: [0.55, 1.14],
    tranca: [0.97, 1.38],
    canastra: [0.42, 0.87],
    'canastra-2': [0.3, 0.87],
    farkle: [0, 1],
    liarsdice: [0.66, 1.15],
    maexchen: [0, 1.12],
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
    'tressette-4': [0.88, 1.44],
  };
   
  function gear(game, level, rand = Math.random) {
    const m = mix[game];
    if (!m || level > 2) return level;
    const x = m[level - 1], low = x < 1 ? 1 : 2;
    return rand() < x - low + 1 ? low + 1 : low;
  }
   
  const wrap = (game, player, rand, at = 2) => (...a) => {
    a[at] = gear(typeof game === 'function' ? game(a[0]) : game, a[at], rand);
    return player(...a);
  };
  return { mix, gear, wrap };
})();
if (typeof module === 'object') module.exports = Levels;
 
 
var Domino = (() => {
  const tiles=[], first=c=>Math.floor(c/10), last=c=>c%10, flip=c=>10*last(c)+first(c);
  const pips=c=>first(c)+last(c), has=(c,n)=>first(c)===n || last(c)===n;
  for(let a=0;a<=6;a++) for(let b=a;b<=6;b++) tiles.push(10*a+b);
  const next=(s,p)=>(p+(s.o.reverse?3:1))%s.hand.length;
  function start(o={},prev,rand=Math.random) {
    const stock=tiles.slice(), four=o.mode>=2, n=four?4:2;
    for(let i=27;i;i--) {
      const j=Math.floor(rand()*(i+1));
      [stock[i],stock[j]]=[stock[j],stock[i]];
    }
    const hand=Array.from({length:n},()=>stock.splice(0,7));
    const lead=prev?next(prev,prev.lead):four?hand.findIndex(h=>h.includes(66)):Math.floor(rand()*2);
    return {o,lead,turn:lead,round:(prev?.round||0)+1,score:prev?prev.score.slice():Array(o.mode===3?4:2).fill(0),
      hand,stock,line:[],passes:0,missing:Array(n).fill(0)};
  }
  const ends=s=>s.line.length?[first(s.line[0]),last(s.line.at(-1))]:[];
  const draw=s=>!s.result && !s.o.mode && (s.o.exhaust ? s.stock.length>0 && !moves(s).length : s.stock.length>2);
  function moves(s) {
    if(s.result) return [];
    const out=[], [l,r]=ends(s);
    for(const c of s.hand[s.turn]) {
      if(l==null) {
        if(s.hand.length===2 || s.round>1 || c===66) out.push({c,side:0});
      } else {
        if(has(c,l)) out.push({c,side:0});
        if(has(c,r)) out.push({c,side:1});
      }
    }
    return out;
  }
  function finish(s,blocked,bonus=1) {
    const left=s.hand.map(h=>h.reduce((v,c)=>v+pips(c),0)), solo=s.o.mode===3, six=s.o.mode===4;
    const sums=left.length===4 && !solo ? [left[0]+left[2],left[1]+left[3]] : left.slice();
    const low=Math.min(...sums), first=sums.indexOf(low);
    const win=!blocked ? s.turn%sums.length : sums.lastIndexOf(low)===first ? first : -1;
    const points=win<0?0:six?bonus:solo?sums.reduce((a,b)=>a+b)-low:sums[1-win]-(left.length===2?sums[win]:0);
    if(win>=0) s.score[win]+=points;
    s.result={blocked,left,sums,win,points,over:win>=0 && s.score[win]>=(six?6:100)};
  }
  function play(s,a) {
    if(s.result || !a) return false;
    const p=s.turn, h=s.hand[p], [l,r]=ends(s);
    if(a.draw) {
      if(!draw(s)) return false;
      h.push(s.stock.pop()); s.missing[p]=0;
      return true;
    }
    const options=moves(s);
    if(a.pass) {
      if(draw(s) || options.length) return false;
      s.missing[p]|=(1<<l)|(1<<r);
      if(++s.passes===s.hand.length) finish(s,true);
    } else {
      const {c,side}=a;
      if(!options.some(m=>m.c===c && m.side===side)) return false;
      h.splice(h.indexOf(c),1);
      if(side) s.line.push(first(c)===r?c:flip(c));
      else s.line.unshift(l==null || last(c)===l?c:flip(c));
      s.lastTile=side?s.line.length-1:0;
      s.passes=0;
      if(!h.length) {
        const bonus=1+Number(first(c)===last(c))+2*Number(has(c,l) && has(c,r));
        finish(s,false,bonus);
      }
    }
    if(!s.result) s.turn=next(s,p);
    return true;
  }
   
   
   
  const choose=(s,level=3,rand=Math.random,...a)=>think(s,Levels.gear('domino-'+(s.o.mode||0),level,rand),rand,...a);
  function think(s,level,rand,weights=level===2?[1,4,2,0,0]:s.o.mode?[1,4,2,8,2]:[1,6,1,12,3]) {
    const options=moves(s);
    if(!options.length) return draw(s)?{draw:true}:{pass:true};
    if(options.length===1 || level===1) return options[Math.floor(rand()*options.length)];
    const p=s.turn, h=s.hand[p], q=next(s,p), end=ends(s);
    const own=Array(7).fill(0), unseen=Array(7).fill(7);
    function count(c,inHand) {
      for(const n of first(c)===last(c)?[first(c)]:[first(c),last(c)]) {
        unseen[n]--; if(inHand) own[n]++;
      }
    }
    for(const c of h) count(c,true);
    for(const c of s.line) count(c,false);
    const [cost,double,support,block,control]=weights;
    let high=-Infinity, best;
    for(const m of options) {
      const {c,side}=m, a=first(c), b=last(c);
      const x=end.length?(end[side]===a?b:a):a, y=end.length?end[1-side]:b;
      const live=n=>s.missing[q]>>n&1?0:unseen[n];
      const risk=live(x)+(x===y?0:live(y));
      const count=n=>own[n]-Number(has(c,n));
      const follow=count(x)+(x===y?0:count(y));
      let value=cost*pips(c)+double*(a===b)+support*follow-control*risk+block*(!risk);
       
      if(s.o.mode===4 && h.length===2 && a!==b && h.some(t=>first(t)===last(t) && (has(t,x)||has(t,y)))) value+=1;
      if(level===2) value+=rand()*5;
      else if(!risk && !follow && s.hand.length===2 && !draw(s)) value-=block+support*h.length;
      if(level===3 && s.o.mode!==3 && s.hand.length===4 && s.missing[(p+2)%4]>>x&1) value-=support;
      if(value>high) { high=value; best=m; }
    }
    return best;
  }
  return {start,moves,draw,play,choose,ends,tiles,first,last,pips,flip};
})();
if(typeof module!=='undefined') module.exports=Domino;
(() => {
  const $=id=>document.getElementById(id), cfg=JSON.parse($('cfg').textContent), T=cfg.t, R=Domino;
  const lang=Soli.edition, key='solicards-domino-'+lang, opt=cfg.options[0], board=$('board');
  const read=(k,d)=>{ try { return JSON.parse(Soli.store.getItem(k))??d; } catch { return d; } };
  const write=(k,v)=>{ try { Soli.store.setItem(k,JSON.stringify(v)); } catch {} };
  const quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const look={table:'green',cards:'classic',...read('solicards-look',{})};
  const paint=()=>{ for(const k in look) document.documentElement.dataset[k]=look[k]; };
  let mode=read(key+'-mode',opt.def), level=read(key+'-opt',2), s=read(key), picked, timer;
   
   
  if(s && !s.o.mode && lang!=='en') s.o.exhaust=true;
  if(s?.result && !s.result.blocked && s.result.win<0 && s.hand.length===2) s.result.win=s.turn;
  const mine=()=>!s.result && !s.turn, pairs=()=>s.o.mode===2 || s.o.mode===4;
  const seats=()=>s.o.mode===3?T.solo:pairs()?T.seats:[T.you,T.cpu];
  const seatEditor=EndShow.boardSeats(T,seats,()=>{ render(); });
  const names=()=>seats().map((v,p)=>seatEditor.name(p,v)), teams=()=>pairs()?T.teams:names();
  const face=n=>['','4','08','048','0268','02468','023568'][n].split('').map(i=>
    `<circle cx="${5+i%3*7}" cy="${5+Math.floor(i/3)*7}" r="2.65"/>`).join('');
  const tile=c=>`<svg viewBox="0 0 24 48" role="img" aria-label="${R.first(c)} · ${R.last(c)}">
    ${face(R.first(c))}<path d="M2 24H22" stroke="#95866c" stroke-width=".8"/><circle cx="12" cy="24" r="1.25" fill="#b28b4d"/>
    <g transform="translate(0 24)">${face(R.last(c))}</g></svg>`;
  board.innerHTML='<div class="players"></div><div class="chain"></div><div class="prompt" aria-live="polite"></div><div class="stones"></div>';
  const part=k=>board.querySelector('.'+k), chain=part('chain'), arrived=Soli.arrivals();
   
   
  function layout(limit) {
    let x=0,y=0,d=1,lo=0,hi=0;
    const items=[];
    s.line.forEach((c,i)=>{
      const w=c%11?2:1, bend=w===2 && i<s.line.length-1 && (d>0?x:limit-x)+w>limit;
      const cx=x+d*(bend ? .5 : w/2), cy=y+(bend?1.12:0);
      items.push({c,x:cx,y:cy,angle:bend || w===1?0:-90*d});
      lo=Math.min(lo,cx-(bend ? .5 : w/2)); hi=Math.max(hi,cx+(bend ? .5 : w/2));
      if(bend) { d=-d; y+=2.24; } else x+=d*w;
    });
    const scale=Math.min((chain.clientWidth-92)/(hi-lo), (chain.clientHeight-6)/(y+2),look.cards==='big'?62:52);
    return {items,scale,mid:(lo+hi)/2,x,y,d};
  }
  function line() {
    if(!s.line.length) {
      chain.textContent=s.turn?names()[s.turn]:s.hand.length===4 && s.round===1?T.six:T.lead;
      return;
    }
    let fit=layout(6);
    for(let n=7;n<=56;n++) {
      const t=layout(n);
      if(t.scale>fit.scale || t.scale===fit.scale && t.y<fit.y) fit=t;
    }
    const {items,scale:u,mid,x,y,d}=fit;
    const at=(a,b)=>`left:calc(50% + ${(a-mid)*u}px);top:calc(50% + ${(b-y/2)*u}px)`;
    chain.style.setProperty('--unit',u+'px');
    chain.innerHTML=items.map((t,i)=>`<div class="${s.result && i===s.lastTile?'decisive':''}" style="${at(t.x,t.y)};rotate:${t.angle}deg">${tile(t.c)}</div>`).join('')+
      R.ends(s).map((v,i)=>`<button data-side="${i}" aria-label="${i?v+' →':'← '+v}" style="${at(i?x+d*23/u:-23/u,i?y:0)}" ${picked==null?'disabled':''}>${v}</button>`).join('');
  }
  function render() {
    const moves=R.moves(s), can=mine(), h=s.hand[0], size=h.length;
    const seats=s.hand.length===4?[1,2,3]:[1], n=s.hand.length;
    const passed=p=>((s.turn-p)*(s.o.reverse?-1:1)+n)%n;
    board.classList.toggle('crowded',size>7);
    part('players').innerHTML=seats.map(p=>`<div class="${s.turn===p?'on':''}">${names()[p]} · ${s.hand[p].length}
      <div>${s.result?s.hand[p].map(tile).join(''):passed(p) && passed(p)<=s.passes?T.passed:'<i></i>'.repeat(s.hand[p].length)}</div></div>`).join('');
    line();
    const draw=R.draw(s), pass=!draw && !moves.length;
    const text=s.result?'':!can?(s.line.length?names()[s.turn]:''):picked!=null?T.pick:moves.length?T.play:draw?T.need:T.stuck;
    part('prompt').innerHTML=`<span>${text}</span>`+(!s.result && (draw || pass)?
      `<button id="${draw?'draw':'pass'}" ${can?'':'disabled'}>${draw?T.take+' ('+s.stock.length+')':T.pass}</button>`:'');
    part('stones').style.setProperty('--cols',Math.max(Math.min(7,size),Math.ceil(size/2)));
    const news=arrived(h);
    part('stones').innerHTML=h.map(c=>`<button data-c="${c}"${news.has(c)?' class="drawn"':''} aria-pressed="${picked===c}"
      ${can && moves.some(m=>m.c===c)?'':'disabled'}>${tile(c)}</button>`).join('');
    $('scoreline').innerHTML=`<span>${T.target} ${s.o.mode===4?6:100}</span>`+
      teams().map((t,i)=>`<span>${t} <b>${s.score[i]}</b></span>`).join('');
    $('hint').disabled=!can;
    Computer.free(can || !!s.result,can);
    board.dataset.turn = mine() ? 'me' : '';
    if(s.result) report();
  }
  function report() {
    const {blocked,left,sums,win,points,over}=s.result;
    $('endh').textContent=over?(win?T.lost:T.won):blocked?T.blocked:T.handEnd;
    $('endb').innerHTML=(over && blocked?'<p>'+T.blocked+'</p>':'')+
      (!blocked && s.lastTile!=null?'<div class="remain"><span>'+T.ending.out+'</span>'+tile(s.line[s.lastTile])+'</div>':'')+
      s.hand.map((h,p)=>`<div class="remain"><span>${names()[p]} · ${T.leftover} ${left[p]}</span><div>${h.map(tile).join('')}</div></div>`).join('')+
      `<table><thead><tr><th></th><th>${T.leftover}</th><th>+ ${T.points}</th><th>${T.sum}</th></tr></thead><tbody>`+
      teams().map((t,i)=>`<tr class="${win===i?'winner':''}"><th>${t}</th><td>${sums[i]}</td><td>${win===i?points:0}</td><td>${s.score[i]}</td></tr>`).join('')+
      '</tbody></table>'+(win<0?'<p>'+T.tie+'</p>':'');
    $('endgo').textContent=over?T.again:T.next; $('endgo').onclick=()=>deal(over);
    const gain='\u2066+'+points+'\u2069';
    const outcome=win<0 ? T.tie : teams()[win]+' '+gain;
    const line=blocked ? [T.blocked,sums.join(' : '),outcome].join(' · ') :
      names()[s.turn]+' · '+(s.o.mode===4 ? T.finishes[points-1] : T.ending.out)+' · '+(pairs() || win<0 ? outcome : gain);
    EndShow.review(T,over && win===0 ? line+' · '+T.won : line,{won:win===0,short:!over});
  }
  function update() {
    clearTimeout(timer); picked=null; write(key,s); render();
    if(!s.result && s.turn) timer=Computer.schedule(()=>move(R.choose(s,level)),quiet?15:650);
  }
  function move(a) {
    const human=mine(), actor=names()[s.turn];
    if(!R.play(s,a)) return;
    if(!a.draw) playableAt=-Infinity;
    if(human) Soli.played();
    else Soli.speak(actor,a.c!=null ? R.first(a.c)+' · '+R.last(a.c) : a.draw ? T.take : T.passed);
    update();
  }
  let playableAt=-Infinity;
  function deal(fresh) {
    playableAt=-Infinity;
    Computer.forget();
    arrived([]); EndShow.reset();
    Computer.reset();
    $('end').hidden=true; board.closest('.desk').inert=false;
    s=fresh?R.start({mode,exhaust:lang!=='en',reverse:lang==='es'||lang==='ar'}):R.start(s.o,s); update();
  }
  board.onclick=e=>{
    const b=e.target.closest('button');
    if(!mine() || !b || b.disabled) return;
    if(b.id==='draw') {
      if(Date.now()-playableAt<600) return;
      const stuck=!R.moves(s).length;
      move({draw:true});
      if(stuck && R.moves(s).length) playableAt=Date.now();
      return;
    }
    if(b.id==='pass') return move({pass:true});
    if(b.dataset.side!=null) return move({c:picked,side:+b.dataset.side});
    const c=+b.dataset.c, list=R.moves(s).filter(a=>a.c===c);
    if(list.length===1) return move(list[0]);
    picked=picked===c?null:c; render();
    if(picked!=null) chain.querySelector('button').focus({preventScroll:true});
  };
  $('hint').onclick=()=>{
    if(!mine()) return;
    const a=R.choose(s), line=part('prompt').firstChild.textContent;
    picked=R.moves(s).filter(m=>m.c===a.c).length===2?a.c:null; render();
    if(picked!=null) part('prompt').firstChild.textContent=line;  
    const b=a.draw?$('draw'):a.pass?$('pass'):board.querySelector('[data-c="'+a.c+'"]');
    b.classList.add('advice');
    if(picked!=null) chain.querySelector('[data-side="'+a.side+'"]').classList.add('advice');
  };
  $('opt').value=level;
  $('opt').onchange=e=>write(key+'-opt',level=+e.target.value);
  $('new').onclick=()=>{ if(s.result?.over || s.round===1 && !s.line.length) deal(true); else Soli.confirmNew(T,()=>deal(true)); };
  const panel=$('rulesBox'), sty=$('sty');
  panel.innerHTML=`<h2>${T.rules}</h2><label class="opt"><span>${opt.label}</span><select data-o="mode">${opt.values.map((v,i)=>
    `<option value="${v}" ${mode===v?'selected':''}>${opt.names[i]}</option>`).join('')}</select></label>
    <p class="note">${opt.note || ''} ${T.rulesNote}</p><button class="done">${T.done}</button>`;
  $('rules').onclick=()=>{ seatEditor.edit(panel); panel.showModal(); };
  panel.onchange=e=>write(key+'-mode',mode=+e.target.value);
  panel.onclick=e=>{ if(e.target===panel || e.target.closest('.done')) panel.close(); };
  sty.classList.add('dominoStyle'); $('style').setAttribute('aria-label',T.theme);
  sty.innerHTML=['table','cards'].map((k,i)=>'<div>'+ (i?['classic','big']:['green','blue','wine','night']).map((v,j)=>
    `<button class="sw sw-${k}" data-k="${k}" data-v="${v}" aria-label="${T.styles[4*i+j]}">${i?tile(46):''}</button>`).join('')+'</div>').join('');
  $('style').onclick=()=>sty.showModal();
  sty.onclick=e=>{
    const b=e.target.closest('button');
    if(!b) { if(e.target===sty) sty.close(); return; }
    look[b.dataset.k]=b.dataset.v; write('solicards-look',look); paint(); render();
  };
  $('end').classList.add('dominoEnd'); $('end').querySelector('.fan').remove();
  Computer.undo(()=>s,was=>{
    playableAt=-Infinity; arrived([]); EndShow.reset();
    $('end').hidden=true; board.closest('.desk').inert=false;
    s=was; update();
  });
  paint(); if(s) update(); else deal(true);
  new ResizeObserver(line).observe(chain);
})();
