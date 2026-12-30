 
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
 
const Mancala = (() => {
  function start(tr=false,stones=4,turn=0) {
    const b=Array(14).fill(tr?4:stones);
    b[6]=b[13]=0;
    return {b,tr,turn};
  }
  function moves(s) {
    const out=[];
    for (let i=s.turn*7;i<s.turn*7+6;i++) if (s.b[i]) out.push(i);
    return out;
  }
  const row=(b,i)=>b[i]+b[i+1]+b[i+2]+b[i+3]+b[i+4]+b[i+5];
   
  function sow(s,i,last,t={b:Array(14)}) {
    const {turn:p,tr}=s, b=t.b, home=6+7*p;
    for (let k=0;k<14;k++) b[k]=s.b[k];
    let n=b[i], j=tr && n>1 ? i-1 : i;
    b[i]=0;
    while (n--) {
      j=(j+1)%14;
      if (j===19-home) j=(j+1)%14;
      b[j]++;
      if (last) last.path.push(j);
    }
    const own=j<home && j>=home-6, opposite=12-j;
    let take=0;
    if (own && b[j]===1 && b[opposite]) {
      take=1+b[opposite]; b[j]=b[opposite]=0;
    } else if (tr && !own && j!==home && !(b[j]%2)) {
      take=b[j]; b[j]=0;
    }
    b[home]+=take;
    const a=row(b,0), z=row(b,7), end=!a || !z;
    if (end) {
      b[6]+=tr?z:a; b[13]+=tr?a:z;
      b.fill(0,0,6); b.fill(0,7,13);
    }
    const extra=!end && j===home;
    if (last) Object.assign(last,{extra,take,sweep:end?a+z:0,recipient:(tr?z:a)?6:13});
    t.tr=tr; t.turn=extra?p:1-p; t.end=end;
    return t;
  }
  function after(s,i) {
    if (!moves(s).includes(i)) throw Error('Illegal pit '+i);
    const last={i,path:[]}, t=sow(s,i,last);
    t.last=last;
    return t;
  }
  const result=s=>s.end?Math.sign(s.b[6]-s.b[13]):null;

   
  const stack=[];
  const child=(s,i,ply)=>sow(s,i,null,stack[ply]??={b:Array(14)});
   
   
  function win(s,half,ply=0) {
    const h=6+7*s.turn;
    for (let i=h-1;i>=h-6;i--) if (s.b[i]) {
      const t=child(s,i,ply);
      if (t.b[h]>half || t.turn===s.turn && win(t,half,ply+1)!=null) return i;
    }
  }
   
   
  function careless(s,list,rand) {
    const h=6+7*s.turn;
    let best=-Infinity, pick;
    for (const i of list) {
      const t=child(s,i,0), end=t.end ? 50*Math.sign(t.b[h]-t.b[19-h]) : +(t.turn===s.turn);
      const v=t.b[h]-s.b[h]+end+3*rand();
      if (v>best) { best=v; pick=i; }
    }
    return pick;
  }
  function choose(s,level,rand=Math.random,weight=level===3 ? .25 : 0) {
    const list=moves(s);
    if (list.length<2) return list[0];
    if (level===1) return careless(s,list,rand);
    const until=performance.now()+60, hard=level===3, half=s.b.reduce((a,b)=>a+b)/2;
    if (hard) {
      const m=win(s,half);
      if (m!=null) return m;
    }
     
     
    const stop={};
    let nodes=0;
    function score(t,p,d,lo,hi,ply) {
      const {b,turn:q}=t, diff=(b[6]-b[13])*(p?-1:1);
      if (t.end || Math.max(b[6],b[13])>half) return Math.sign(diff)*100+diff;
      if (d<=0 && q!==p) return diff+weight*(row(b,p*7)-row(b,7-p*7));
      if (!(++nodes%32) && performance.now()>until) throw stop;
      if (q!==p) [lo,hi]=[-hi,-lo];
      let best=-Infinity;
      for (let i=7*q+5;i>=7*q;i--) if (b[i]) {
        const v=score(child(t,i,ply),q,d-1,lo,hi,ply+1);
        if (v>best) best=v;
        if (v>lo) lo=v;
        if (lo>=hi) break;
      }
      return q===p?best:-best;
    }
    const offset=Math.floor(rand()*list.length);
    let pick=list[offset];
    try {
      for (let d=2;d<=(hard?10:2);d+=2) {
        let best=-Infinity, next;
        for (let j=0;j<list.length;j++) {
          const i=list[(j+offset)%list.length], v=score(child(s,i,0),s.turn,d-1,best,Infinity,1);
          if (v>best) { best=v; next=i; }
        }
        pick=next;
      }
    } catch(e) { if (e!==stop) throw e; }
    return pick;
  }
   
  return {start,moves,after,result,
    choose:(s,level,rand=Math.random,...a)=>choose(s,Levels.gear(s.tr?'mangala':'mancala',level,rand),rand,...a)};
})();
if (typeof module!=='undefined') module.exports=Mancala;
 
const MancalaArt=(()=>{
  const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const colors=[['fffbdd','dec9a3','8a7057'],['92e1d6','30988e','10474b'],['adc2ce','51697c','1e2732'],['ffd19b','cc6745','6f2720']];
  const defs='<defs><linearGradient id="plank" x2=".15" y2="1"><stop stop-color="#f0c187"/><stop offset=".43" stop-color="#c88a51"/><stop offset="1" stop-color="#e2aa6c"/></linearGradient>'+
    '<radialGradient id="bowl" cy=".79" r=".84"><stop stop-color="#bb7743"/><stop offset=".64" stop-color="#804621"/><stop offset="1" stop-color="#391909"/></radialGradient>'+
    colors.map(([a,b,c],i)=>'<radialGradient id="rock'+i+'" cx=".35" cy=".28" r=".74"><stop stop-color="#'+a+'"/><stop offset=".53" stop-color="#'+b+'"/><stop offset="1" stop-color="#'+c+'"/></radialGradient>').join('')+
    '<g id="pebble"><path d="M-14 3Q-15-9 -4-12C5-15 17-8 15 2S2 15-6 12Q-13 10-14 3Z" stroke="#291508" stroke-opacity=".35"/>'+
    '<path d="M-10-3Q-4-12 5-9Q-3-7-10-3" fill="#fff" opacity=".46"/><path d="M-12 6Q-2 2 3 6T13 4" stroke="#fff" stroke-opacity=".2" fill="none"/></g></defs>';
  const wood='<rect x="1" y="1" width="838" height="338" rx="32" fill="#613013"/><rect x="5" y="3" width="830" height="326" rx="28" fill="url(#plank)" stroke="#874822" stroke-width="5"/>'+
    repeat(76,k=>'<path d="M11 '+(23+k*3.8)+'q130 '+(18*Math.sin(k*.23))+' 286 0t275 0t256 0" fill="none" stroke="'+(k%3?'#733512':'#fff0b0')+'" stroke-opacity=".11" stroke-width="'+(k%4*.6+.45)+'"/>')+
    '<rect x="14" y="12" width="812" height="308" rx="20" fill="none" stroke="#81431f" stroke-width="2"/><path d="M146 166H694" stroke="#7b3b1a" opacity=".6"/><path d="M410 166l10-6 10 6-10 6Z" fill="#633012"/>';
  function pos(i) {
    return i===6?[770,166]:i===13?[70,166]:i<6?[170+i*100,223]:[170+(12-i)*100,109];
  }
  function pile(i,ids) {
    const store=i%7===6, n=ids.length;
    return ids.map((id,k)=>{
      const a=k*2.4+i*1.7, r=n===1?0:n<=4?19:Math.sqrt((k+.5)/n)*29;
       
      const level=k%14, off=level%2?1:-1;
      const x=store?off*(13+5*Math.sin(a)):Math.cos(n<=4?i+k*6.28/n:a)*r;
      const y=store?77-25*Math.floor(level/2)+4*Math.cos(a):Math.sin(n<=4?i+k*6.28/n:a)*r;
      const scale=store?1:n<=5?1.06:Math.max(.58,2.4/Math.sqrt(n));
      return '<g transform="translate('+Math.round(x)+' '+Math.round(y)+') scale('+scale+')">'+
        '<ellipse cy="4" rx="15" ry="13" fill="#230d04" opacity=".48"/><use href="#pebble" fill="url(#rock'+id%4+')" transform="rotate('+(id*47%150-75)+')"/></g>';
    }).join('');
  }
  const deal=b=>b.map((n,i)=>Array.from({length:n},(_,j)=>i*5+j));
  function draw(pits=deal([4,4,4,4,4,4,0,4,4,4,4,4,4,0])) {
    return '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 840 340">'+defs+wood+
      pits.map((ids,i)=>{
        const h=i%7===6?208:88, shape='<rect x="-44" y="'+(-h/2)+'" width="88" height="'+h+'" rx="44"';
        return '<g transform="translate('+pos(i).join(' ')+')" data-pit="'+i+'">'+shape+' fill="#ffdba1" transform="translate(0 3)"/>'+
          shape+' fill="url(#bowl)" stroke="#6b3518" stroke-width="2"/><g>'+pile(i,ids)+'</g></g>';
      }).join('')+'</svg>';
  }
  return {draw,deal,pos,pile};
})();
if (typeof module!=='undefined') module.exports=MancalaArt;
(() => {
  const $=id=>document.getElementById(id), cfg=JSON.parse($('cfg').textContent), T=cfg.t;
  const lang=Soli.edition, key='solicards-mancala-'+lang, board=$('board');
  const read=(k,d)=>{ try { return JSON.parse(Soli.store.getItem(key+k)) ?? d; } catch { return d; } };
  const write=(k,v)=>{ try { Soli.store.setItem(key+k,JSON.stringify(v)); } catch {} };
  const rules={first:0,stones:cfg.options.find(o=>o.id==='stones')?.def || 4,...read('-rules',{})}, reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let {S,pits,wins=[0,0]}=read('',{}), level=read('-opt',2), timer, hint, keyboard;
  const save=()=>write('',{S,pits,wins});
  board.innerHTML='<div class="players"></div><div class="tray"></div><div class="message" role="status"></div>';
  const [players,tray,message]=board.children;
  message.dataset.skip=T.skip;
  function setup() {
    tray.innerHTML=MancalaArt.draw(pits)+pits.map((_,i)=>{
      const [x]=MancalaArt.pos(i), tag=i%7===6?'span':'button';
      return '<'+tag+' data-i="'+i+'" class="'+(i>6?'top':'bottom')+'" style="left:'+x/8.4+'%"><b></b></'+tag+'>';
    }).join('')+'<button class="skip" hidden>'+T.skip+'</button>';
    if (Friends.active) render(S.last?.path.at(-1)); else update();
  }
  const title=()=>[T.lost,T.draw,T.won][1+Mancala.result(S)];
  function render(active,hand) {
    const busy=hand!=null, mine=!busy && !S.end && (Friends.active?S.turn===Friends.me():!S.turn), m=S.last;
    const turn=S.turn;
    board.dataset.turn=busy?'sow':S.end?'end':mine?'me':'cpu';
    tray.lastChild.hidden=!busy;
    $('hint').disabled=!mine;
    Computer.free(!Friends.active && (mine || !busy && S.end),!Friends.active && mine);
    players.innerHTML='<span>'+(Friends.active?Friends.name(1):T.cpu)+' <b>'+pits[13].length+'</b></span><span>'+(Friends.active?Friends.name(0):T.you)+' <b>'+pits[6].length+'</b></span>';
    $('scoreline').innerHTML='<span>'+T.wins+' <b>'+wins[0]+'</b></span><span>'+T.losses+' <b>'+wins[1]+'</b></span>';
    message.textContent=Friends.active?(m?.extra?T.extra[0]:T.turn):busy?T.sowing+' '+hand:S.end?title():m?.extra?T.extra[turn]:
      m?.take?T.capture[1-turn].replace('{}',m.take)+' · '+(mine?T.turn:T.thinking):mine?T.tap:T.thinking;
    pits.forEach((ids,i)=>{
      const pit=tray.querySelector('[data-pit="'+i+'"]'), btn=tray.children[i+1], n=ids.length;
      if (pit.dataset.n!=null && pit.dataset.n!==String(n)) {
        pit.lastChild.innerHTML=MancalaArt.pile(i,ids);
      }
      pit.dataset.n=n;
      pit.classList.toggle('lit',!mine && i===active || hint===i);
      pit.classList.toggle('dim',i%7!==6 && !(mine && Math.floor(i/7)===turn && n) && (mine || i!==active));
      btn.firstChild.textContent=n;
      if (i%7!==6) {
        btn.disabled=!(mine && Math.floor(i/7)===turn && n);
        btn.setAttribute('aria-label',(Friends.active?Friends.name(i<6?0:1):i<6?T.you:T.cpu)+', '+T.pit+' '+(i%7+1)+', '+n);
      }
    });
  }
  function finish() {
    const end=$('end'), b=S.b, n=S.last.sweep, a=S.last.recipient===6?n:0;
    const line=(label,x,y,cls='')=>'<tr class="'+cls+'"><th>'+label+'</th><td>'+x+'</td><td>'+y+'</td></tr>';
    end.querySelector('.fan').hidden=true;
    $('endh').textContent=title();
    $('endb').innerHTML='<table><thead><tr><th></th><th>'+T.you+'</th><th>'+T.cpu+'</th></tr></thead><tbody>'+
      line(T.store,b[6]-a,b[13]-n+a)+line(T.leftover,a,n-a)+line(T.sum,b[6],b[13],'sum')+'</tbody></table>';
    $('endgo').textContent=T.again;
    EndShow.review(T,title()+' · '+b[6]+' : '+b[13],{won:Mancala.result(S)===1});
  }
  function update() {
    clearTimeout(timer);
    save(); render(S.last?.path.at(-1));
    if (S.end) timer=setTimeout(finish,800);
    else if (S.turn) timer=Computer.schedule(()=>play(Mancala.choose(S,level)),S.last?.take||S.last?.extra?1250:650,true);
    else if (keyboard) tray.querySelector('[data-i]:enabled').focus({preventScroll:true});
  }
  function play(i) {
    if (Friends.play(i)) return;
    clearTimeout(timer);
    if (!S.turn) Soli.played(); else Soli.speak(T.cpu,T.pit+' '+(i%7+1));
    hint=null;
    const pace=S.turn?Computer.delay:ms=>ms;
    const home=6+7*S.turn, hand=pits[i].splice(0);
    S=Mancala.after(S,i);
    const {path,take}=S.last, j=path.at(-1);
    let k=0;
    function drop() {
      pits[path[k++]].push(hand.shift());
    }
    function settle() {
      clearTimeout(timer);
      while (hand.length) drop();
      if (take) {
        pits[home].push(...pits[j].splice(0));
        if (j>=home-6 && j<home) pits[home].push(...pits[12-j].splice(0));
      }
      if (S.end) {
        const h=S.last.recipient;
        pits.forEach((p,i)=>{ if (i%7!==6) pits[h].push(...p.splice(0)); });
        if (Mancala.result(S)) wins[+(S.b[6]<S.b[13])]++;
      }
      update();
    }
    function step() {
      drop();
      render(path[k-1],hand.length);
      const pile=tray.querySelector('[data-pit="'+path[k-1]+'"]').lastChild.lastChild;
      pile.animate([{translate:'0 -12px',opacity:.25},{translate:'0 0',opacity:1}],pace(140));
      timer=setTimeout(hand.length?step:settle,pace(hand.length?185:take?520:240));
    }
    if (reduced.matches) return settle();
    tray.lastChild.onclick=settle;
    render(i,hand.length);
    timer=setTimeout(step,pace(180));
  }
  tray.onclick=e=>{
    const b=e.target.closest('button[data-i]');
    if (b && !b.disabled) { keyboard=!e.detail; play(+b.dataset.i); }
  };
  $('hint').onclick=()=>{ hint=Mancala.choose(S,3); render(); tray.children[hint+1].focus({preventScroll:true}); };
  function fresh() {
    EndShow.reset();
    Computer.reset(); Computer.forget();
    clearTimeout(timer);
    S=Mancala.start(lang==='tr',rules.stones,rules.first);
    pits=MancalaArt.deal(S.b); hint=null; keyboard=false; setup();
  }
  const sure = document.createElement('dialog');
  sure.className='sure'; sure.setAttribute('aria-label',T.sure);
  sure.innerHTML='<p>'+T.sure+'</p><div><button>'+T.keep+'</button><button class="go">'+T.neu+'</button></div>';
  document.body.append(sure);
  sure.onclick = e => {
    if (e.target===sure || e.target.closest('button')) sure.close();
    if (e.target.closest('.go')) fresh();
  };
  $('new').onclick = () => S.last && !S.end ? sure.showModal() : fresh();
  $('endgo').onclick = () => { $('end').hidden=true; board.closest('.desk').inert=false; fresh(); };
  $('opt').value=level;
  $('opt').onchange = e => { level=+e.target.value; write('-opt',level); };
  const panel=$('rulesBox');
  $('rules').onclick = () => {
    panel.innerHTML='<h2>'+T.rules+'</h2>'+cfg.options.map(o => '<label class="opt">'+
      (o.values?'':'<input type="checkbox" data-o="'+o.id+'"'+(rules[o.id]?' checked':'')+'>')+
      '<span>'+o.label+(o.note?'<small>'+o.note+'</small>':'')+'</span>'+(o.values?'<select data-o="'+o.id+'">'+o.values.map((v,i)=>
        '<option value="'+v+'"'+(rules[o.id]===v?' selected':'')+'>'+o.names[i]+'</option>').join('')+'</select>':'')+'</label>').join('')+
      '<p class="note">'+T.rulesNote+'</p><button class="done">'+T.done+'</button>';
    panel.showModal();
  };
  panel.onchange = ({target:b}) => { rules[b.dataset.o]=b.type==='checkbox'?b.checked:+b.value; write('-rules',rules); };
  panel.onclick = e => { if (e.target===panel || e.target.closest('.done')) panel.close(); };
  const root=document.documentElement, sty=$('sty'), look={table:'green',back:'red',cards:'classic'};
  try { Object.assign(look,JSON.parse(Soli.store.getItem('solicards-look'))); } catch {}
  const paint = () => { for (const k in look) root.dataset[k]=look[k]; };
  paint();
  sty.innerHTML=Object.entries({table:['green','blue','wine','night']}).map(([k,vs]) =>
    '<div data-row="'+k+'">'+vs.map(v=>'<button class="sw sw-'+k+'" data-k="'+k+'" data-v="'+v+'" aria-label="'+(T.styles?.[k]||k)+' '+(T.styles?.[v]||v)+'"></button>').join('')+'</div>').join('');
  sty.onclick = e => {
    if (e.target===sty) return sty.close();
    const b=e.target.closest('button'); if (!b) return;
    look[b.dataset.k]=b.dataset.v; paint();
    try { Soli.store.setItem('solicards-look',JSON.stringify(look)); } catch {}
  };
  $('style').onclick=()=>sty.showModal();
  Computer.undo(()=>({S,pits,wins}),was=>{
    EndShow.reset(); $('end').hidden=true; board.closest('.desk').inert=false; clearTimeout(timer);
    ({S,pits}=was); [wins[0],wins[1]]=was.wins; hint=null; setup();
  });
  Friends.mount(Mancala,rules,s=>{
    clearTimeout(timer); S=s; pits=MancalaArt.deal(S.b); hint=null; setup();
  },(s,i)=>(Math.floor(i/7)+1)+' · '+T.pit+' '+(i%7+1),['1','2']);
  Friends.solo(()=>{ if (S) setup(); else fresh(); });
})();
