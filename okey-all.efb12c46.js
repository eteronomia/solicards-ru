 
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
 
 
var Okey = (() => {
  let rand = Math.random;
  const range = n => Array.from({length:n}, (_,i) => i), seats = range(4);
  const next = p => (p+1)%4, prev = p => (p+3)%4, rank = f => f%13+1, color = f => Math.floor(f/13);
  const joker = c => c%52 + (rank(c) === 13 ? -12 : 1);
  const wild = (S,c) => c < 104 && c%52 === S.j;
  const face = (S,c) => c >= 104 ? S.j : c%52;
  const total = a => a.reduce((s,x) => s+x,0), stones = groups => groups.flatMap(g => g.tiles);
  const index = bit => 31-Math.clz32(bit);
  const patterns = [];
  function pattern(faces,set=false,high=false) {
    patterns.push({faces,set,high,points:total(faces.map(rank))});
  }
  for (let r=0;r<13;r++) {
    const all = seats.map(s => s*13+r);
    pattern(all,true);
    for (const f of all) pattern(all.filter(x => x!==f),true);
    for (const s of seats) for (let n=3;n<=Math.min(13,14-r);n++)
      pattern(range(n).map(k => s*13+(r+k)%13),false,r+n>13);
  }

   
   
  function best(S,h,pairs=false,must=-1,reserve=false,exact=false) {
     
     
     
    const dense=h.length>=14 && !pairs && (S.o.mode || h.filter(c=>wild(S,c)).length===2);
    const keyOf=c=>wild(S,c)?52:face(S,c);
    if (dense) h=h.slice().sort((a,b)=>keyOf(a)-keyOf(b) || (b===must)-(a===must));
    const n=h.length, at=new Int32Array(52), options=range(n).map(()=>[]), seen=new Map();
    let js=0;
    h.forEach((c,i) => { if (wild(S,c)) js |= 1<<i; else at[face(S,c)] |= 1<<i; });
    function add(mask,tiles,g) {
      const old=seen.get(mask);
      if (old && old.points>=g.points) return;
      const m={...g,tiles:tiles.slice(),mask};
      seen.set(mask,m);
    }
    if (pairs) {
      for (let i=0;i<n;i++) for (let k=0;k<i;k++) {
        const f=face(S,wild(S,h[i]) ? h[k] : h[i]);
        if (S.o.mode && wild(S,h[i]) && wild(S,h[k])) continue;
        if (wild(S,h[i]) || wild(S,h[k]) || face(S,h[k])===f)
          add((1<<i)|(1<<k),[h[i],h[k]],{faces:[f,f],pair:true,points:2*rank(f)});
      }
    } else {
      const tiles=[], count=js ? (js&(js-1) ? 2 : 1) : 0;
      function visit(g,i,mask) {
        if (i===g.faces.length) return add(mask,tiles,g);
        for (let b=(at[g.faces[i]]|js)&~mask;b;b&=b-1) {
          tiles[i]=h[index(b&-b)]; visit(g,i+1,mask|(b&-b));
        }
      }
      outer: for (const g of patterns) {
         
        if (g.high && S.o.mode || g.faces.length>n || dense && g.faces.length>5) continue;
        let left=count;
        for (const f of g.faces) if (!at[f] && --left<0) continue outer;
        tiles.length=g.faces.length; visit(g,0,0);
      }
    }
    let seconds=0;
    if (dense) for (let i=1;i<n;i++) if (keyOf(h[i])===keyOf(h[i-1])) seconds|=1<<i;
    for (const m of seen.values()) {
      m.skip=(m.mask&seconds)>>1&~m.mask;
      options[index(m.mask&-m.mask)].push(m);
    }
    const required=must<0 ? 0 : 1<<h.indexOf(must), memo=new Map();
    const empty={score:0}, fail={score:-Infinity};
    function solve(mask,keep) {
      if (!mask) return keep ? fail : empty;
      const key=mask*2+Number(keep);
      if (memo.has(key)) return memo.get(key);
      const bit=mask&-mask;
      let top=exact || required&bit ? fail : solve(mask^bit,false);
      for (const m of options[index(bit)]) if (!(mask&m.skip) && (m.mask&mask)===m.mask) {
        const rest=solve(mask^m.mask,keep);
        const score=rest.score+(S.o.mode && !pairs ? m.points*100+m.tiles.length : m.tiles.length*1000+m.points);
        if (score>top.score) top={score,m,rest};
      }
      memo.set(key,top); return top;
    }
    const groups=[];
    for (let a=solve((1<<n)-1,reserve);a.m;a=a.rest) groups.push(a.m);
    return groups;
  }
  function win(S,h) {
    if (h.length!==14) return;
    for (const pairs of [true,false]) {
      const groups=best(S,h,pairs);
      if (stones(groups).length===14) return {groups,pairs};
    }
  }
  function attach(S,g,c,leftOnly=false) {
    if (!g) return;
    if (!wild(S,c)) {
      const k=g.tiles.findIndex((t,k)=>wild(S,t) && g.faces[k]===face(S,c));
      if (k>=0) return {...g,tiles:g.tiles.with(k,c)};
    }
    if (g.pair) return;
    const a=g.faces, f=face(S,c), j=wild(S,c);
    if (g.set) {
      const x=j ? seats.map(s=>s*13+a[0]%13).find(v=>!a.includes(v)) : f;
      if (x==null || rank(x)!==rank(a[0]) || a.includes(x)) return;
      return {...g,tiles:[...g.tiles,c],faces:[...a,x],points:g.points+rank(x)};
    }
    for (const left of leftOnly ? [true] : [false,true]) {
      const x=left ? a[0]-1 : a.at(-1)+1;
      if (color(x)===color(a[0]) && (j || x===f))
        return {...g,tiles:left?[c,...g.tiles]:[...g.tiles,c],faces:left?[x,...a]:[...a,x],points:g.points+rank(x)};
    }
  }
  function start(o={},old) {
    const stock=range(106);
    for (let i=105;i>0;i--) { const k=Math.floor(rand()*(i+1)); [stock[i],stock[k]]=[stock[k],stock[i]]; }
    const indicator=stock.splice(stock.findIndex(c=>c<104),1)[0];
    const first=old ? old.result.cancel ? old.first : next(old.first) : Math.floor(rand()*4);
    const hand=seats.map(p=>stock.splice(0,(o.mode?21:14)+Number(p===first)));
    return {o:{mode:0,length:0,show:true,...o},first,turn:first,hand,stock,indicator,j:joker(indicator),
      round:old ? old.round+Number(!old.result.cancel) : 1, totals:old ? old.totals.slice() : seats.map(()=>o.mode?0:20),
      sheet:old?.sheet?.slice()||[],threshold:101,added:0,
      turns:0,phase:'play',must:-1,table:[],pile:seats.map(()=>[]),taken:seats.map(()=>[]),
      shown:-1,open:[0,0,0,0],fine:[0,0,0,0],history:[],result:null};
  }
  const last = S => S.pile[prev(S.turn)].at(-1);
  const canShow = (S,p) => !S.result && S.o.show && !S.o.mode && S.shown<0 &&
    (p!==S.turn || !S.turns || S.phase==='draw') && S.turns<4 && (p-S.first+4)%4>=S.turns && S.hand[p].some(c=>c<104 && c%52===S.indicator%52);
  function count(S,i,{p,thrown,pairs,instant}) {
    const h=S.hand[i], factor=(thrown?2:1)*(pairs?2:1)*(instant?2:1);
    const values=h.filter(t=>!wild(S,t)).map(t=>rank(face(S,t)));
    const base=i===p ? -101 : !S.open[i] ? 202 : total(values)*S.open[i];
    const extra=h.length>values.length ? 101 : 0;
    return {values,base,factor,extra,points:base*factor+extra+S.fine[i]};
  }
  function finish(S,p=-1,c=-1,w) {
    const cancel=S.open.every(x=>x===2), thrown=c>=0 && wild(S,c), pairs=w?.pairs || S.open[p]===2;
    const instant=p>=0 && S.openedNow && S.open.filter(Boolean).length===1;
    const pts=S.hand.map((h,i)=>{
      if (!S.o.mode) return 0-(i!==p && p>=0 ? thrown || pairs ? 4 : 2 : 0)-(S.shown>=0 && i!==S.shown ? 1 : 0);
      return cancel ? 0 : count(S,i,{p,thrown,pairs,instant}).points;
    });
    S.totals=S.totals.map((v,i)=>v+pts[i]);
    if (S.o.mode && !cancel) (S.sheet ||= []).push(pts);
    S.result={p,c,pts,cancel,thrown,pairs,instant,groups:w?.groups,...places(S,cancel)};
  }
  function places(S,cancel) {
    const end=!cancel && (S.o.mode ? S.round>=(S.o.length||5) : Math.min(...S.totals)<=0 || S.o.length && S.round>=S.o.length);
    const order=seats.slice().sort((a,b)=>(S.totals[a]-S.totals[b])*(S.o.mode?1:-1));
     
     
    const two=!S.o.mode && !S.o.length && S.totals[order[1]]>S.totals[order[2]];
    const winners=end ? seats.filter(i=>two ? S.totals[i]>=S.totals[order[1]] : S.totals[i]===S.totals[order[0]]) : [];
    const draw=winners.length===4;
    return {draw,winners:draw?[]:winners};
  }
  const costly = (S,c) => wild(S,c) || S.table.some(g=>attach(S,g,c));
  const minimum = S => S.o.rising ? S.threshold || 101 : 101;
  const canAdd = S => S.open[S.turn] && (S.open[S.turn]!==2 || !(S.added>=2));
  function plan(S,h,pairs,must=S.must,selected) {
    const open=S.open[S.turn];
    if (open && (pairs ? !S.open.includes(2) : open===2)) return;
    const groups=best(S,selected||h,pairs,must,!selected,!!selected), used=stones(groups);
    if (!used.length || used.length>=h.length || selected && used.length!==selected.length ||
      must>=0 && !used.includes(must)) return;
    if (!open && (pairs ? groups.length<5 : total(groups.map(g=>g.points))<minimum(S))) {
       
      return !pairs && used.length===21 ? groups : undefined;
    }
    if (!selected && must>=0) {
       
       
      const needed=groups.filter(g=>g.tiles.includes(must));
      if (!open) for (const g of groups.slice().sort((a,b)=>b.points-a.points)) {
        if (pairs ? needed.length>=5 : total(needed.map(x=>x.points))>=minimum(S)) break;
        if (!needed.includes(g)) needed.push(g);
      }
      return needed;
    }
    return groups;
  }
   
  function declarations(S,groups) {
    let plans=[groups];
    groups.forEach((g,i)=>{
      const js=g.tiles.filter(c=>wild(S,c));
      if (!js.length || g.pair) return;
      const real=g.tiles.filter(c=>!wild(S,c)), variants=[g];
      for (const m of patterns) {
        if (m.high || m.faces.length!==g.tiles.length ||
            !real.every(c=>m.faces.includes(face(S,c))) || m.faces.every(x=>g.faces.includes(x))) continue;
        let j=0;
        const tiles=m.faces.map(f=>real.find(c=>face(S,c)===f) ?? js[j++]);
        variants.push({...g,...m,tiles});
      }
      plans=plans.flatMap(a=>variants.map(v=>a.with(i,v)));
    });
    return S.open[S.turn] || groups[0]?.pair || stones(groups).length===21 ? plans : plans.filter(a=>total(a.map(g=>g.points))>=minimum(S));
  }
  function play(S,a) {
    const p=S.turn,h=S.hand[p], {type,c,i,pairs,selected}=a;
    if (S.result) return false;
    if (type==='show' && canShow(S,p)) { S.shown=p; return true; }
    if (S.phase==='draw') {
      if (type==='call' && S.callable) {
        S.callable=false;
        if (costly(S,last(S))) S.fine[prev(p)]+=101;
        return true;
      }
      if (type==='take' && last(S)!=null) {
        const x=S.pile[prev(p)].pop(); h.push(x); S.taken[p].push(x);
        if (S.o.mode) S.must=x;
      } else if (type==='draw') {
        if (!S.stock.length) { finish(S); return true; }
        h.push(S.stock.pop());
      } else return false;
      S.callable=false; S.phase='play'; return true;
    }
    if (type==='discard' && h.includes(c) && S.must<0 && (h.length>1 || S.o.mode && S.open[p])) {
      const rest=h.filter(x=>x!==c), w=!S.o.mode && win(S,rest);
       
      S.callable=!!(S.o.mode && S.o.call && rest.length && S.stock.length && S.table.length && !wild(S,c));
      if (S.o.mode && !S.callable && rest.length && costly(S,c)) S.fine[p]+=101;
      S.hand[p]=rest; S.pile[p].push(c); S.history=[]; S.turns++;
      if (w && !a.wait || !rest.length) finish(S,p,c,w);
      else {
        S.turn=next(p); S.phase='draw'; S.openedNow=false; S.added=0;
        if (!S.stock.length && (S.o.mode || winningDiscard(S,[...S.hand[S.turn],c])==null)) finish(S);
      }
      return true;
    }
    if (!S.o.mode) return false;
    if (type==='return' && S.must>=0 && !S.history.length) {
      if (S.o.strictReturn) S.fine[p]+=101;
      h.splice(h.indexOf(S.must),1); S.pile[prev(p)].push(S.must); S.taken[p].pop();
      S.must=-1; S.phase='draw'; return true;
    }
    if (type==='undo' && S.history.length) {
      const b=S.history.pop();
      if (b.count>1 || S.undone) S.fine[p]+=101;
      S.undone=true; S.hand[p]=b.h; S.table=b.table; S.must=b.must; S.open[p]=b.open; S.openedNow=b.now;
      S.threshold=b.threshold||101; S.added=b.added||0;
      return true;
    }
    function remember(count) {
      S.history.push({h,table:S.table,must:S.must,open:S.open[p],now:!!S.openedNow,threshold:S.threshold,added:S.added,count}); S.undone=false;
    }
    if (type==='add' && canAdd(S) && h.length>1 && h.includes(c) && (S.must<0 || c===S.must)) {
      const g=attach(S,S.table[i],c,a.left); if (!g) return false;
      const back=S.table[i].tiles.find(x=>!g.tiles.includes(x));
      remember(1); S.table=S.table.slice(); S.table[i]=g; S.hand[p]=h.filter(x=>x!==c); S.must=-1;
      if (back!=null) S.hand[p].push(back);
      S.added=(S.added||0)+1;
      return true;
    }
    if (type==='lay') {
      if (selected && (new Set(selected).size!==selected.length || !selected.every(x=>h.includes(x)))) return false;
      let groups=plan(S,h,pairs,S.must,selected);
      if (!groups) {
        if (!S.open[p] && selected?.length && S.must<0) { S.fine[p]+=101; return true; }
        return false;
      }
      if (a.option) {
        groups=declarations(S,groups)[a.option];
        if (!groups) return false;
      }
      const used=stones(groups); remember(used.length);
      S.hand[p]=h.filter(x=>!used.includes(x)); S.must=-1;
      S.table=S.table.concat(groups.map(g=>({...g,p})));
      if (!S.open[p]) {
        S.open[p]=pairs?2:1; S.openedNow=true;
        if (!pairs && S.o.rising) S.threshold=1+total(groups.map(g=>g.points));
      }
      if (S.open.every(x=>x===2)) finish(S);
      return true;
    }
    return false;
  }
  function winningDiscard(S,h,sets=best(S,h,false,-1,true),twins=best(S,h,true,-1,true)) {
    for (const groups of [twins,sets]) {
      const used=stones(groups);
      if (used.length===14) {
        const c=h.find(t=>!used.includes(t));
        const j=h.find(t=>wild(S,t));
        return j!=null && win(S,h.filter(t=>t!==j)) ? j : c;
      }
    }
  }
   
  const links=[false,true].map(mode=>{
    const a=range(52).map(()=>range(52).map(()=>[]));
    for (const g of patterns) if (g.faces.length===3 && !(mode && g.high))
      for (const x of g.faces) for (const y of g.faces) if (x!==y) a[x][y].push(g.faces.find(f=>f!==x && f!==y));
    return a;
  });
  function keep(S,h,level,defense,groups,twins) {
    const hard=level===3, mode=S.o.mode, p=S.turn, seen=new Set([S.indicator,...h,...S.pile.flat(),...stones(S.table)]);
    const live=new Int8Array(52).fill(2), link=links[+!!mode];
    for (const t of seen) if (!wild(S,t)) live[face(S,t)]--;
    const used=stones(groups);
    const doubles=hard && !S.open[p] ? stones(twins) : [];
    const pairs=S.open[p]===2 || !S.open[p] && doubles.length>=(mode?8:10) && doubles.length>=used.length;
    const made=pairs?doubles:used, danger=S.taken[next(p)].filter(t=>!seen.has(t));
    const safe=S.pile[next(p)].slice(-4);
    let low=Infinity, discard;
     
    const sees=level===1 && rand()<.5;
    for (const t of h) {
      const f=face(S,t);
      let score=wild(S,t)?500 : made.includes(t)?100:0;
      if (mode && costly(S,t) && (hard || sees || level===2 && wild(S,t))) score+=300;
      if (level===1) score+=rand()*5+(sees && h.some(x=>link[f][face(S,x)].length)?5:0);
      else if (!hard) {
        if (mode) score+=S.open[p] ? -rank(f) : rank(f)*.2;
        for (const x of h) if (link[f][face(S,x)].length) score++;
        score+=rand()*4;
      } else {
        if (pairs) score+=live[f]*4;
        else for (const x of h) {
          const outs=link[f][face(S,x)];
          for (const v of outs) score+=live[v]*(used.includes(x)?.22:1)*(mode && !S.open[p]?rank(v)/7:1);
        }
        if (mode) score+=S.open[p] ? -rank(f)*.65 : rank(f)*.15;
         
         
        if (danger.some(x=>link[f][face(S,x)].length)) score+=defense;
        if (danger.some(x=>danger.some(y=>link[face(S,x)][face(S,y)].includes(f)))) score+=80;
        if (safe.some(x=>face(S,x)===f)) score-=defense*.35;
        score+=live[f]*.12;
      }
      if (score<low) { low=score; discard=t; }
    }
    return {discard,made,pairs};
  }
  function choose(S,level=3,defense=8) {
    const p=S.turn, hand=S.hand[p], draw=S.phase==='draw', t=last(S);
    if (S.callable && costly(S,t)) return {type:'call'};
    if (canShow(S,p)) return {type:'show'};
    if (draw && t==null) return {type:'draw'};
    const h=draw ? [...hand,t] : hand;
    let groups,twins;
    if (!S.o.mode) {
      groups=best(S,h,false,-1,true); twins=best(S,h,true,-1,true);
      const c=winningDiscard(S,h,groups,twins);
      if (c!=null) return draw ? {type:'take'} : {type:'discard',c};
      if (draw && !S.stock.length) return {type:'draw'};
    } else {
      const must=draw?t:S.must;
      const active=(must>=0 && !draw || level===3 || (level===2 ? !draw || rand()<.6 : rand()<(draw?.4:.6)));
      if (active) for (const pairs of [false,true]) {
        const groups=plan(S,h,pairs,must);
        if (!groups) continue;
        if (draw) return {type:'take'};
        const options=declarations(S,groups);
         
        if (options.length>1) {
          const used=stones(groups), rest=h.filter(c=>!used.includes(c));
          const gains=options.map(a=>total(rest.map(c=>a.some(g=>attach(S,g,c))?rank(face(S,c)):0)));
          return {type:'lay',pairs,option:gains.indexOf(Math.max(...gains))};
        }
        return {type:'lay',pairs};
      }
      if (active && canAdd(S) && h.length>1) for (const c of h) if (must<0 || c===must) {
        const i=S.table.findIndex(g=>attach(S,g,c));
        if (i>=0) return draw ? {type:'take'} : {type:'add',c,i};
      }
      if (draw) return {type:'draw'};
      if (S.must>=0) return {type:'return'};
      groups=best(S,h,false,-1,true); twins=best(S,h,true,-1,true);
    }
    const {discard,made,pairs}=keep(S,h,level,defense,groups,twins);
    if (!draw) return {type:'discard',c:discard};
    const take=wild(S,t) || made.includes(t) && made.length>stones(best(S,hand,pairs)).length;
    return {type:take && (level!==1 || wild(S,t) || rand()<.5) ? 'take':'draw'};
  }
   
  const mixed=Levels.wrap(S=>S.o.mode?'okey-101':'okey',choose,()=>rand(),1);
  return {start,play,choose:(S,level=3,defense)=>mixed(S,level,defense),places,count,best,canAdd,minimum,plan,declarations,stones,win,attach,last,face,wild,rank,color,joker,canShow,costly,random:f=>rand=f};
})();
if (typeof module!=='undefined') module.exports=Okey;
 
(() => {
  const $ = id=>document.getElementById(id), cfg=JSON.parse($('cfg').textContent), T=cfg.t, R=Okey;
  const is101=cfg.game==='okey101', classic='solicards-okey', separate=classic+'101';
  const board=$('board'), KEY=is101?separate:classic, RKEY=KEY+'-rules', OPTS=cfg.options, pack=cfg.decks[0];
  const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const read = (key, def) => { try { return JSON.parse(Soli.store.getItem(key)) ?? def; } catch { return def; } };
  const write = (key, v) => { try { return Soli.store.setItem(key, JSON.stringify(v))!==false; } catch { return false; } };
  const seats = EndShow.seats(T,KEY+'-names',read,write,render);
  const rules = { ...Object.fromEntries(OPTS.map((o) => [o.id, o.def])), ...read(RKEY, {}), mode:Number(is101) };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const back=$('undo');  
  let S, pairView=false, slots=[], picked=[], drawn=-1, drag, timer, level=read(KEY+'-opt',2);
  const mine=()=>!S.result && S.turn===0, playing=()=>mine() && S.phase==='play';
  const save=()=>!protectLegacy && write(KEY,{S,slots,drawn});
  const label=c=>c>=104?'Sahte okey':pack.suits[R.color(c%52)]+' '+R.rank(c);
  const tile=(c,extra='')=>c==null?'<i class="stone empty"></i>':
    `<i class="stone ${extra}" role="img" aria-label="${label(c)}" style="--r:${c>=104?13:c%13};--s:${c>=104?0:R.color(c%52)}"></i>`;
  const group=g=>g.tiles.map((c,k)=>tile(R.wild(S,c)?g.faces[k]:c,R.wild(S,c)?'sub':'')).join('');
  const cols=()=>S.o.mode?11:8;
  function arrange(pairs) {
    pairView=pairs;
    const h=S.hand[0], groups=R.best(S,h,pairs,S.must,!!S.o.mode && playing());
    const used=R.stones(groups);
    const rest=h.filter(c=>!used.includes(c)).sort((a,b)=>R.face(S,a)-R.face(S,b));
    slots=[...used,...rest];
    if (S.o.mode) {
       
      const rows=[[],[]];
      for (const g of groups) {
        const row=rows.find(a=>a.length+g.tiles.length<=cols());
        if (!row) break;
        row.push(...g.tiles);
      }
      if (rows.flat().length===used.length) {
        while (rows[0].length<cols() && rest.length) rows[0].push(rest.shift());
        slots=Array.from({length:cols()},(_,i)=>rows[0][i]??null).concat(rows[1],rest);
      }
    }
    picked=[]; sync();
  }
  function sync() {
    const h=S.hand[0];
    slots=Array.from({length:cols()*2},(_,i)=>h.includes(slots[i])?slots[i]:null);
    for (const c of h) if (!slots.includes(c)) slots[slots.indexOf(null)]=c;
    save();
  }
  function push(from,to) {
    const c=slots[from]; slots[from]=null;
    let hole=from;
    slots.forEach((v,i)=>{ if (v==null && Math.abs(i-to)<Math.abs(hole-to)) hole=i; });
    const step=Math.sign(to-hole);
    for (let i=hole;i!==to;i+=step) slots[i]=slots[i+step];
    slots[to]=c; Soli.played(); save(); render();
  }
  const table='<div id="rivals"></div><div id="middle"></div><div id="sets"></div><div id="message" aria-live="polite"></div><div id="rack"></div><div id="actions"></div>';
  board.innerHTML=table;
  $('end').classList.add('okeyEnd');
  const slot=(id,title,content,enabled=false)=>`<button id="${id}" ${enabled?'':'disabled'}>${content}<span>${title}</span></button>`;
  function additions(i,c) {
    if (!R.canAdd(S) || (S.must>=0 && S.must!==c)) return [];
    const g=S.table[i], options=[];
    const right=R.attach(S,g,c);
    if (right) options.push({action:{type:'add',i,c},groups:[right]});
    if (right && !g.set && R.wild(S,c) && right.tiles.at(-1)===c) {
      const left=R.attach(S,g,c,true);
      if (left) options.push({action:{type:'add',i,c,left:true},groups:[left]});
    }
    return options;
  }
  function lays(h,pairs,must,selected) {
    const plan=R.plan(S,h,pairs,must,selected);
    return plan ? R.declarations(S,plan).map((groups,option)=>({
      action:{type:'lay',pairs,selected,option},groups
    })) : [];
  }
  function pickups() {
    const c=R.last(S), h=[...S.hand[0],c], options=[];
    if (c==null || !S.turns) return options;
    if (S.open[0]) S.table.forEach((g,i)=>options.push(...additions(i,c)));
    for (const pairs of [false,true]) options.push(...lays(h,pairs,c));
    return options;
  }
  function choosePlay(options,take=false) {
    const commit=option=>{
      if (take) move({type:'take'});
      if (option) move(option.action,false,take);  
    };
    if (!take && options.length===1) return commit(options[0]);
    const box=document.createElement('dialog');
    box.className='rules declare takeOptions';
    box.innerHTML='<p>'+(take?'Taşı nasıl kullanmak istersin?':'Okey hangi taşın yerine geçsin?')+'</p>'+
      options.map(({groups},i)=>'<button data-n="'+i+'">'+groups.map(g=>'<span>'+group(g)+'</span>').join('')+'</button>').join('')+
      (take?'<button data-n="-1">Taşları kendim seçeyim</button>':'')+'<button>Vazgeç</button>';
    board.append(box); box.showModal();
    box.onclose=()=>box.remove();
    box.onclick=e=>{
      const button=e.target.closest('button');
      if (!button) return;
      e.stopPropagation(); box.close();
      if (button.dataset.n!=null) commit(options[button.dataset.n]);
    };
  }
  function take101() {
    const options=pickups();
    if (options.length) return choosePlay(options,true);
    $('message').textContent=S.open[0]?'Bu taşı hemen kullanamazsın.':'Bu taşla el açamazsın.';
  }
  function progress() {
    const h=S.hand[0], groups=R.best(S,h,pairView,S.must,playing());
    const n=pairView?groups.length:groups.reduce((sum,g)=>sum+g.points,0);
    const gap=(pairView?5:R.minimum(S))-n;
    const ready=gap<=0 || (!pairView && R.stones(groups).length===21 && playing());
    return n+(pairView?' çift':' puan')+(ready?' · '+(playing()?'Açabilirsin':'Hazır'):' · '+gap+' eksik'+(playing()?' · Taş at.':''));
  }
  function sheet() {
    const rows=S.sheet||[], past=S.round-rows.length-Number(!S.result || S.result.cancel);
    const row=(name,pts)=>'<tr><th>'+name+'</th>'+pts.map(n=>'<td>'+n+'</td>').join('')+'</tr>';
    const carry=past?row('Devir',S.totals.map((v,i)=>rows.reduce((n,r)=>n-r[i],v))):'';
    return '<table class="okeySheet"><caption>Yazboz</caption><thead><tr><th>El</th>'+
      T.tags.map(n=>'<th>'+n+'</th>').join('')+'</tr></thead><tbody>'+carry+
      rows.map((r,i)=>row(past+i+1,r)).join('')+row('Toplam',S.totals)+'</tbody></table>';
  }
  function render(note) {
    if (!S) return;
    seats.apply(S.hand.length);
    $('hint').disabled=!mine();
    Computer.free(mine() || !!S.result);
    board.dataset.turn = mine() ? 'me' : '';
    const mode=S.o.mode, draw=mine()&&!playing(), hand=S.hand[0], c=picked[0], one=picked.length===1;
    const show=R.canShow(S,0), open=S.open[0], can=playing() && S.must<0;
    board.classList.toggle('long',!!mode); board.style.setProperty('--cols',cols());
    board.classList.toggle('large',look.cards==='big'); board.classList.toggle('melded',S.table.length>0);
    $('rivals').innerHTML=[3,2,1].map(p=>`<div class="${S.turn===p?'on':S.result?'':'shade'}" data-seat="${p}">
      <b>${T.tags[p]} · ${S.totals[p]}</b>
      <span class="rail" aria-label="${S.hand[p].length} taş">${S.hand[p].map(()=>'<i></i>').join('')}</span>
      <small>${S.open[p]===2?'Çift · ':S.open[p]?'Seri · ':''}${S.hand[p].length} taş</small></div>`).join('');
    const stock=S.stock.length?'<i class="stone reverse"></i>':tile();
    $('middle').innerHTML=`<div class="far">${[2,1].map(p=>slot('out'+p,T.tags[p]+' attı',tile(S.pile[p].at(-1)))).join('')}</div>
      <div class="near">${slot('take','Soldan al',tile(S.pile[3].at(-1)),draw && R.last(S)!=null)}
      ${slot('indicator','Gösterge',tile(S.indicator))}${slot('wildStone','Okey',tile(S.j))}
      ${slot('draw',S.stock.length?'Çek · '+S.stock.length:'Eli kapat',stock,draw)}
      ${slot('discard','Taş at',tile(S.pile[0].at(-1)),can && one)}</div>`;
    const unavailable=mode && draw && !pickups().length;
    if (unavailable) $('take').classList.add('unavailable');
    const scroll=$('sets').scrollTop;
    $('sets').innerHTML=S.table.map((g,i)=>`<button data-i="${i}" ${playing() && one && hand.length>1 && additions(i,c).length?'':'disabled'} title="${T.names[g.p]}">${group(g)}</button>`).join('');
    const sets=$('sets'), target=one && sets.querySelector('button:enabled');
    sets.scrollTop=scroll;
    if (target) {
      const row=target.getBoundingClientRect(), box=sets.getBoundingClientRect();
      if (row.top<box.top || row.bottom>box.bottom) sets.scrollTop+=row.top-box.top-6;
    }
    $('rack').inert=!!S.result;
    drag=null;  
    $('rack').innerHTML=[0,1].map(row=>'<div>'+slots.map((t,i)=>Math.floor(i/cols())!==row?'':`<button data-slot="${i}" ${t==null?'aria-label="Boş yer"':`data-c="${t}" aria-pressed="${picked.includes(t)}" aria-label="${label(t)}${R.wild(S,t)?', okey':''}"`}>${t==null?'':tile(t,t===drawn?'fresh':'')}</button>`).join('')+'</div>').join('');
    const action=(id,text,enabled=true)=>`<button id="${id}" ${enabled?'':'disabled'}>${text}</button>`;
    let actions=action('runs','Seri diz')+action('pairs','Çift diz');
    if (draw && S.callable) actions+=action('call','İşlek!');
    if (show) actions+=action('show','Göster',mine());
    if (mode && playing()) {
      if (open!==2) actions+=action('lay',open?'Per koy':'Aç');
      if (!open || S.open.includes(2)) actions+=action('double',open?'Çift koy':'Çift aç');
      if (S.must>=0) actions+=action('return','Geri ver');
      if (S.history.length && !back) actions+=action('undo','Geri al');
    }
    const finish=can && one && (mode?hand.length===1:R.win(S,hand.filter(x=>x!==c)));
    if (finish && !mode) actions+=action('wait','Devam et');
    $('actions').innerHTML=actions+action('throw',finish?'Bitir':'Taş at',can && one);
    const warning=mode && one && can && !finish && R.costly(S,c);
    const fits=warning && open && S.table.some((g,i)=>additions(i,c).length);
    const swap=fits && S.table.some(g=>g.tiles.some((t,k)=>R.wild(S,t) && g.faces[k]===R.face(S,c) && !R.wild(S,c)));
    const instruction=!mine()?T.names[S.turn]+' oynuyor.':show?'Göstergen var. Göstermek ister misin?':
      draw && unavailable?'Ortadan çek.':draw?(S.stock.length?'Soldan al ya da ortadan çek.':'Soldan al ya da eli kapat.'):S.must>=0?'Aldığın taşı kullan ya da geri ver.':
      swap?'Pere dokun, okeyi al. Atarsan +101.':fits?'Pere dokun. Atarsan 101 ceza.':warning?'Atarsan 101 ceza puanı alırsın.':finish?'Seçtiğin taşı atıp bitir.':
      picked.length>1?picked.length+' taş seçtin.':one?label(c)+' seçili.':
      mode && !open?'Bir taş seçip at.':'Atacağın taşı seç.';
    $('message').textContent=S.result?'':note||instruction;
    if (mode && !open && !S.result && !picked.length && !note && S.must<0)
      $('message').textContent=progress()+(draw?' · Taş çek.':playing()?'':' · '+instruction);
    if (mine() && !document.querySelector('dialog[open]')) {
      const row=$('middle').querySelector('.near').getBoundingClientRect();
      const rack=$('rack').getBoundingClientRect();
      if (row.top<0 && rack.bottom>0 && rack.bottom-row.top+10<=innerHeight)
        window.scrollBy({top:row.top-10,behavior:'instant'});
    }
    $('scoreline').innerHTML=`<span>${mode?'101 Okey':'Okey'} · ${S.round}. el</span><span>${T.names[0]} <b>${S.totals[0]}</b></span>`+
      (S.shown>=0?'<span>Gösterge · '+T.names[S.shown]+'</span>':'')+(S.fine[0]?'<span>Ceza +'+S.fine[0]+'</span>':'')+
      (mode?'<button id="sheet">Yazboz</button>':'')+'<button id="past">Atılanlar</button>';
    if (mode) $('sheet').onclick=()=>historyBox(true);
    $('past').onclick=historyBox;
    if (S.result) report();
  }
  function historyBox(scores) {
    const d=document.createElement('dialog'); d.className='okeyPast';
    d.innerHTML=(scores===true?sheet():[3,0].map(p=>'<b>'+T.names[p]+'</b><div>'+S.pile[p].map(t=>tile(t)).join('')+'</div>').join(''))+'<button>Tamam</button>';
    document.body.append(d); d.querySelector('button').onclick=()=>d.close(); d.onclose=()=>d.remove(); d.showModal();
  }
  function next() {
    clearTimeout(timer);
    if (!S.result && S.turn) timer=Computer.schedule(()=>drag?next():EndShow.playTurn(S,R,level,move),quiet?18:420);
  }
  let laidAt=-Infinity;
  function move(a, staging=false, follows=false) {
    const p=S.turn, fine=S.fine[p], size=S.table.length, opened=S.open[p];
    const before=S.table.flatMap(g=>g.tiles);
    if (!p && !follows) Computer.keep();
    if (!R.play(S,a)) { if (!p && !follows) Computer.drop(); $('message').textContent='Bu taşlarla oynayamazsın.'; return; }
    laidAt=!p && a.type==='lay' && S.table.length>size ? Date.now() : -Infinity;
    if (a.type==='draw' || a.type==='take') S.fresh=[];
    (S.fresh ||= []).push(...S.table.flatMap(g=>g.tiles).filter(c=>!before.includes(c)));
    if (staging) return;
    let note;
    if (a.type==='call') note=R.costly(S,R.last(S))?T.tags[(p+3)%4]+' · İşlek taş +101':'Bu taş işlek değil.';
    if (!p) {
      Soli.played();
      picked=[];
      if (['draw','take'].includes(a.type)) drawn=S.hand[0].at(-1);
      if (S.must>=0) picked=[S.must];
      if (!S.hand[0].includes(drawn)) drawn=-1;
      if (a.type==='discard') drawn=-1;
      if (!opened && S.open[p]===1) note=S.table.slice(size).reduce((sum,g)=>sum+g.points,0)+' puanla açtın.';
      if (a.type==='add' && S.hand[p].some(t=>before.includes(t))) {
        drawn=S.hand[p].at(-1); note='Okeyi aldın.';
      }
      if (S.fine[p]>fine) note='101 ceza aldın.';
    }
    sync(); render(note);
    if (!S.result && S.table.length>size) $('sets').scrollTop=$('sets').scrollHeight;
    next();
  }
  function deal(fresh) {
    laidAt=-Infinity;
    EndShow.reset(); Computer.reset(); Computer.forget();
    S=fresh?R.start(rules):R.start(S.o,S); drawn=-1; drag=null;
    $('end').hidden=true; board.closest('.desk').inert=false;
    arrange(false); render(); next();
  }
  function explain(i) {
    const r=S.result;
    if (r.cancel) return 'El sayılmadı.';
    const {values,base,factor,extra,points}=R.count(S,i,r);
    if (points!==r.pts[i]) return '';  
    if (factor===1 && !extra && !S.fine[i]) {
      if (i===r.p) return 'Normal bitiş · '+points;
      if (!S.open[i]) return (i===0?'El açmadın':'El açmadı')+' · '+points;
      if (S.open[i]===1 && values.length===1) return 'Kalan taş · '+points;
    }
    const terms=i===r.p ? ['Bitiş '+base] : !S.open[i] ? ['El açmadı · 202'] :
      [(S.open[i]===2?'Çift · ':'')+'('+(values.join(' + ')||'0')+')'+(S.open[i]===2?' × 2':'')];
    if (factor>1) terms.push('× '+factor+' ('+[r.thrown?'okey':'',r.pairs?'çiftten':'',r.instant?'elden':''].filter(Boolean).join(', ')+')');
    if (extra) terms.push('+ 101 (elde okey)');
    if (S.fine[i]) terms.push('+ '+S.fine[i]+' (ceza)');
    return terms.join(' ')+' = '+points;
  }
  function report() {
    const {winners,p,pts,pairs,instant,thrown,cancel,groups}=S.result;
    const over=S.result.draw || winners.length>0;
    $('endh').textContent=over?'Oyun bitti':T.handEnd;
    const how=groups ? pairs?'7 çiftle':groups.length+' perle' : pairs?'çift açıp':'';
    const summary=cancel?'Herkes çift açtı. El tekrarlanacak.':p<0?'Ortada taş kalmadı.':
      [p?T.names[p]:'',how,instant?'elden':'',thrown?'okey atarak':'',p?'bitirdi.':'bitirdin.']
        .filter(Boolean).join(' ');
    const line=p===0 ? summary.replace(/^./,c=>c.toLocaleUpperCase('tr')) : summary;
    const indicator=S.shown<0?'':'<p>'+(S.shown?T.names[S.shown]+' gösterge puanını aldı.':'Gösterge puanını aldın.')+
      ' Diğer oyunculardan birer puan düştü.</p>';
    $('endb').innerHTML='<p>'+line+'</p>'+indicator+
      (S.o.mode?sheet():'<table><thead><tr><th></th><th>'+S.round+'. el</th><th>Toplam</th></tr></thead><tbody>'+
      T.names.map((name,i)=>`<tr class="${winners.includes(i)?'victor':''}"><th>${name}</th><td>${pts[i]}</td><td>${S.totals[i]}</td></tr>`).join('')+
      '</tbody></table>')+(over?'<p>'+(S.totals.every(v=>v===S.totals[0])?T.draw:(winners.length>1?'Kazananlar':'Kazanan')+' · '+winners.map(i=>T.names[i]).join(', '))+'</p>':'');
    $('endgo').textContent=over?T.again:T.next; $('endgo').onclick=()=>deal(over);
     
    const discarder=p<0 && !cancel ? (S.turn+3)%4 : p;
    const result=S.result.draw ? T.draw : over ? (winners.length>1?'Kazananlar':'Kazanan')+' · '+winners.map(i=>T.tags[i]+' ('+S.totals[i]+')').join(', ') : '';
    EndShow.tiles(S,T,result ? line+' '+result : line,tile,group,label,['discard','out1','out2','take'][discarder],
      discarder<0 ? -1 : S.pile[discarder].at(-1));
    if (S.o.mode) for (const seat of $('endb').querySelectorAll('.endHands [data-seat]')) {
      const line=document.createElement('p');
      line.className='okeyCount'; line.textContent=explain(+seat.dataset.seat);
      seat.append(line);
    }
  }
  function select(c) {
    if (picked.includes(c)) picked=picked.filter(x=>x!==c);
    else picked=S.o.mode && playing()?[...picked,c]:[c];
    render();
  }
  board.onclick=e=>{
    const b=e.target.closest('button');
    if (!b || b.disabled) return;
    const id=b.id, c=picked[0];
    if (b.dataset.slot!=null) {
      if (b.dataset.c!=null) select(+b.dataset.c);
      else if (picked.length===1) push(slots.indexOf(c),+b.dataset.slot);
    } else if (id==='runs' || id==='pairs') { Soli.played(); arrange(id==='pairs'); render(); }
    else if (!mine()) return;
    else if (id==='take' && S.o.mode) take101();
    else if (b.dataset.i!=null) choosePlay(additions(+b.dataset.i,c));
    else if (['throw','discard','wait'].includes(id)) move({type:'discard',c,wait:id==='wait'});
    else if (id==='lay' || id==='double') {
      if (!picked.length && Date.now()-laidAt<600) return;
      const pairs=id==='double', selected=picked.length>1 || (picked.length===1 && S.open[0] && S.must<0) ? picked : undefined;
      const options=lays(S.hand[0],pairs,S.must,selected);
      if (options.length) return choosePlay(options);
      if (!selected && !S.open[0] && S.must<0) {
        pairView=pairs; $('message').textContent=progress(); return;
      }
      const next=()=>move({type:'lay',pairs,selected});
      if (selected && !S.open[0] && S.must<0)
        return Soli.confirmNew({sure:'Bu taşlarla el açamazsın. 101 ceza puanını kabul ediyor musun?',keep:'Vazgeç',neu:'Kabul et'},next);
      next();
    } else if (['show','draw','take','return','undo','call'].includes(id)) {
      if (id==='return' && S.o.strictReturn)
        return Soli.confirmNew({sure:'Geri verirsen 101 ceza alırsın.',keep:'Vazgeç',neu:'Geri ver'},()=>move({type:id}));
      if (id==='undo' && (S.history.at(-1).count>1 || S.undone))
        return Soli.confirmNew({sure:'Geri alırsan 101 ceza puanı alırsın. Emin misin?',keep:'Vazgeç',neu:'Geri al'},()=>move({type:id}));
      move({type:id});
    }
  };
  const rack=$('rack');
  rack.onpointerdown=e=>{
    const b=e.target.closest('[data-c]');
    if (!b || e.button || e.ctrlKey || (drag && !e.isPrimary)) return;
    drag={from:+b.dataset.slot,x:e.clientX,y:e.clientY,id:e.pointerId,b};
    b.setPointerCapture(e.pointerId);
  };
  rack.onpointermove=e=>{
    if (!drag || drag.id!==e.pointerId) return;
    const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
    if (!drag.moved && Math.hypot(dx,dy)<6) return;
    drag.moved=true; drag.b.classList.add('moving'); drag.b.style.translate=dx+'px '+dy+'px';
  };
  function cancelDrag(e) {
    if (drag && drag.id===e.pointerId) { drag=null; render(); }
  }
  addEventListener('pointercancel',cancelDrag);
  addEventListener('pointerup',cancelDrag);
  addEventListener('lostpointercapture',cancelDrag);
  rack.onpointerup=e=>{
    if (!drag || drag.id!==e.pointerId) return;
    const {from,moved,b}=drag; drag=null;
    if (!moved) return;
    b.style.translate=''; b.classList.remove('moving');
    const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('button');
    if (target===b) b.click();
    else if (target?.dataset.slot!=null) push(from,+target.dataset.slot);
    else if (playing() && S.must<0 && ['discard','throw'].includes(target?.id)) {
      const c=slots[from];
      if (S.o.mode && S.hand[0].length>1 && R.costly(S,c)) {
        picked=[c]; render();
      } else move({type:'discard',c});
    } else render();
  };
  $('hint').onclick=()=>{
    if (!mine()) return;
    const a=R.choose(S,3);
    const line=$('message').textContent;
    picked=a.c==null?[]:[a.c]; render(); $('message').textContent=line;
    const id=a.type==='discard'?'throw':a.pairs?'double':a.type;
    const b=a.type==='add'?board.querySelector('[data-i="'+a.i+'"]'):$(id);
    b?.classList.add('suggest');
    if (a.type==='add') b?.scrollIntoView({block:'nearest'});
  };
  $('new').onclick=()=>{
    const started=S.round>1 || S.pile[0].length || S.open[0] || S.fine[0] || S.shown===0 ||
      S.turns>(4-S.first)%4 || S.turn===0 && (drawn>=0 || S.must>=0);
    if (!started || S.result?.draw || S.result?.winners.length) deal(true);
    else Soli.confirmNew(T,()=>deal(true));
  };
  document.documentElement.style.setProperty('--back','url('+pack.back+')'); document.documentElement.toggleAttribute('data-ownback',true);
  const pickLevel = $('opt'); pickLevel.value = String(level); if (pickLevel.selectedIndex < 0) { pickLevel.value = '2'; level = 2; }
  pickLevel.onchange = () => { level = Number(pickLevel.value); try { Soli.store.setItem(`${KEY}-opt`, level); } catch {   } };
  const panel = $('rulesBox');
  if (panel) {
    const fill = () => { panel.innerHTML = `<h2>${esc(T.rules)}</h2>${OPTS.map((o) => (o.values ? `<label class="opt"><span>${esc(o.label)}${o.note ? `<small>${esc(o.note)}</small>` : ''}</span><select data-o="${o.id}">${o.values.map((v, i) => `<option value="${v}"${String(rules[o.id]) === String(v) ? ' selected' : ''}>${esc(o.names?.[i] ?? v)}</option>`).join('')}</select></label>` : `<label class="opt"><input type="checkbox" data-o="${o.id}"${rules[o.id] ? ' checked' : ''}> <span>${esc(o.label)}${o.note ? `<small>${esc(o.note)}</small>` : ''}</span></label>`)).join('')}<p class="note">${esc(T.rulesNote)}</p><button type="button" class="done">${esc(T.done)}</button>`; };
    $('rules').onclick = () => { fill(); seats.edit(panel,rules.players || 4); panel.showModal(); };
    panel.addEventListener('click', (ev) => { if (ev.target === panel || ev.target.closest('.done')) panel.close(); });
    panel.addEventListener('change', (ev) => { const o = ev.target.dataset.o; if (!o) return; rules[o] = ev.target.type === 'checkbox' ? ev.target.checked : Number(ev.target.value); if (o === 'players') seats.edit(panel,rules.players); try { Soli.store.setItem(RKEY, JSON.stringify(rules)); } catch {   } });
  }
  const root = document.documentElement, look = { table: 'green', back: 'red', cards: 'classic' }; try { Object.assign(look, JSON.parse(Soli.store.getItem('solicards-look') || '{}')); } catch {   }
  const paint = () => { for (const k in look) root.dataset[k] = look[k]; }; paint();
  const sty = $('sty'); sty.classList.add('okeyStyle');
  $('style').setAttribute('aria-label','Tema');
  const styles={green:'Yeşil masa',blue:'Mavi masa',wine:'Bordo masa',night:'Koyu masa',classic:'Normal taş',big:'İri taş'};
  sty.innerHTML = Object.entries({ table: ['green', 'blue', 'wine', 'night'], cards: ['classic', 'big'] }).map(([k, v]) => `<div data-row="${k}">${v.map((x) => `<button type="button" class="sw sw-${k}" data-k="${k}" data-v="${x}" aria-label="${styles[x]}"></button>`).join('')}</div>`).join('');
  sty.onclick = (ev) => { const b = ev.target.closest('button'); if (!b) { if (ev.target === sty) sty.close(); return; } look[b.dataset.k] = b.dataset.v; try { Soli.store.setItem('solicards-look', JSON.stringify(look)); } catch {   } paint(); render(); };
  $('style').onclick = () => {
    Soli.styleRow('cards', !!board.querySelector('#rack .stone'));
    sty.showModal();
  };
  Computer.undo(()=>({S,slots,drawn}),was=>{
    EndShow.reset(); $('end').hidden=true; board.closest('.desk').inert=false;
    laidAt=-Infinity; drag=null; ({S,slots,drawn}=was); picked=S.must>=0?[S.must]:[];
    save(); render(); next();
  });
   
  const legacy=read(classic);
  const failedCopy=legacy?.S?.o?.mode && !read(separate) && !write(separate,legacy);
  const protectLegacy=!is101 && failedCopy;
  const saved=is101 ? read(separate) || legacy : legacy;
   
  const state=saved?.S;
  if (state?.o && !!state.o.mode===is101 && [state.hand,state.pile,state.open,state.totals].every(a=>Array.isArray(a) && a.length===4) &&
      state.hand.every(Array.isArray) && state.pile.every(Array.isArray) && [state.stock,state.table,saved.slots].every(Array.isArray)) {
    ({S,slots,drawn}=saved);
    if (is101 && !S.sheet) S.sheet=S.result && !S.result.cancel?[S.result.pts]:[];
    if (S.result && S.result.draw==null) Object.assign(S.result,R.places(S,S.result.cancel));
    if (S.must>=0) picked=[S.must];
    render(); next();
  } else deal(true);
})();
