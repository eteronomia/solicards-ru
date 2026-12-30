 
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
 
 
var Star = (() => {
  const cells=[], index=new Map(), seats=[0,1,2,3,4,5], opposite=p=>(p+3)%6;
  for (let r=-8;r<=8;r++) for (let q=-8;q<=8;q++) {
    const z=-q-r, depth=[r,-q,z,-r,q,-z];
    if (depth.filter(x=>x>4).length>1 || Math.abs(z)>8) continue;
    index.set(q+','+r,cells.length);
    cells.push({q,r,x:q+r/2,y:r*Math.sqrt(3)/2,depth,point:depth.findIndex(x=>x>4)});
  }
  const camps=seats.map(p=>cells.flatMap((c,i)=>c.point===p?[i]:[]));
  const links=cells.map(({q,r})=>[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]].map(([u,v])=>
    [index.get([q+u,r+v].join()),index.get([q+2*u,r+2*v].join())]).filter(([j])=>j!=null));
  const layouts=[,,[0,3],[0,2,4],[0,1,3,4],[0,1,2,4,5],seats];
  function start(n=2,first=0) {
    const order=layouts[n], b=cells.map(()=>0);
    for (const p of order) for (const i of camps[p]) b[i]=p+1;
    return {b,order,turn:order[first],last:null};
  }
  const home=(b,p)=>camps[opposite(p)].filter(i=>b[i]===p+1).length;
  function after({b,order,turn:p,recent=[]},path) {
    b=b.slice(); b[path[0]]=0; b[path.at(-1)]=p+1;
    recent=recent.slice(); recent[p]=path;
    return {b,order,recent,turn:order[(order.indexOf(p)+1)%order.length],last:path,winner:home(b,p)===10?p:null};
  }
   
   
  function moves({b,turn:p},prefix=[],force) {
    const goal=opposite(p), contested=camps[p].some(i=>b[i]===goal+1);
    const all=[], clear=[], seen=new Uint8Array(121);
    for (let a=0;a<121;a++) {
      if (b[a]!==p+1 || prefix.length && a!==prefix[0]) continue;
      function add(path) {
        const c=cells[path.at(-1)];
        if (c.point>=0 && c.point!==p && c.point!==goal) return;
        if (contested && c.point===p && cells[a].point!==p) return;
        all.push(path);
        if (contested && cells[a].point===p && c.depth[p]<cells[a].depth[p]) clear.push(path);
      }
      const queue=[prefix.length?prefix:[a]];
      for (const i of queue[0]) seen[i]=a+1;
      if (prefix.length>1) add(prefix);
      for (let k=0;k<queue.length;k++) {
        const path=queue[k], i=path.at(-1);
        for (const [j,h] of links[i]) {
          if (!b[j]) {
            if (path.length===1) add([a,j]);
          } else if (j!==a && b[h]===0 && seen[h]!==a+1) {
            seen[h]=a+1;
            const next=path.concat(h);
            add(next); queue.push(next);
          }
        }
      }
    }
    const forced=force ?? !!clear.length;
    return {list:forced?clear:all,forced};
  }
   
   
  function options(s,path,{list,forced}=moves(s)) {
    const a=path[0], i=path.at(-1), steps=[], hops=[];
    if (path.length>1 && links[a].some(([j])=>j===path[1])) return {steps,hops,done:false};
    if (path.length===1) for (const m of list) if (m[0]===a && links[a].some(([j])=>j===m[1])) steps.push(m[1]);
    for (const [j,h] of links[i]) if (j!==a && s.b[j] && s.b[h]===0 && !path.includes(h) &&
      moves(s,path.concat(h),forced).list.length) hops.push(h);
    return {steps,hops,done:path.length>1 && list.some(m=>m[0]===a && m.at(-1)===i)};
  }
  const value=seats.map(p=>cells.map(c=>{
    const d=c.depth[p]+8, side=Math.abs(c.depth[(p+1)%6]-c.depth[(p+5)%6]);
    return d+.035*d*d+.14*side;
  }));
  function gain(path,p,plain) {
    const a=path[0], i=path.at(-1);
    return plain ? cells[a].depth[p]-cells[i].depth[p] : value[p][a]-value[p][i];
  }
   
  const queue=new Uint8Array(121), seen=new Uint32Array(121);
  let stamp=0;
  function best(b,p) {
    let v=0;
    for (let a=0;a<121;a++) if (b[a]===p+1) {
      queue[0]=a; seen[a]=++stamp;
      for (let k=0,n=1;k<n;k++) {
        const adj=links[queue[k]];
        for (let d=0;d<adj.length;d++) {
          const j=adj[d][0], h=adj[d][1];
          if (!b[j] || j===a || b[h]!==0 || seen[h]===stamp) continue;
          seen[h]=stamp; queue[n++]=h;
          const c=cells[h].point;
          if (c<0 || c===p || c===opposite(p)) v=Math.max(v,value[p][a]-value[p][h]);
        }
      }
    }
    return v;
  }
   
   
   
   
  function choose(s,level,rand=Math.random,tune=1) {
    const {turn:p,b,order}=s, {list}=moves(s), hard=level===3;
    const goal=opposite(p), count=home(b,p);
    const back=s.recent?.[p];
    if (hard && list.length>10) {
      list.sort((a,b)=>gain(b,p)-gain(a,p));
      const keep=list.filter(m=>cells[m.at(-1)].point===goal && cells[m[0]].point!==goal);
      list.splice(10);
      for (const m of keep) if (!list.includes(m)) list.push(m);
    }
    let pick, high=-Infinity;
    for (const path of list) {
      const a=path[0], i=path.at(-1), enter=+(cells[i].point===goal)-+(cells[a].point===goal);
      if (count+enter===10) return path;
      let v=gain(path,p,level===1)+enter*(count>=7?3:1)+rand()*(hard ? .45 : level===2 ? .6 : 5);
      if (back && a===back.at(-1) && i===back[0]) v-=4;
      if (hard) {
        const t=after(s,path);
         
        const friends=j=>links[j].filter(([k])=>t.b[k]===p+1 && k!==i).length;
        v+=.16*(friends(i)-friends(a))+.38*Math.min(7,best(t.b,p));
        for (const q of order) if (q!==p) v-=tune*.36*Math.min(7,best(t.b,q))/(order.length-1);
      }
      if (v>high) { high=v; pick=path; }
    }
    return pick;
  }
   
  return {cells,camps,links,opposite,start,home,moves,options,after,
    choose:(s,level,rand=Math.random,...a)=>choose(s,Levels.gear('star',level,rand),rand,...a)};
})();
if (typeof module!=='undefined') module.exports=Star;
 
function starBoard(C,b) {
  const colors=['#1371cd','#b24792','#138060','#ce3632','#6744bb','#c06806'];
  const marks=['M0 -7L7 0 0 7 -7 0Z','M-6 -6H6V6H-6Z','M0 -8L7 5H-7Z',
    'M-6 0A6 6 0 1 0 6 0A6 6 0 1 0 -6 0','M-7 -2H-2V-7H2V-2H7V2H2V7H-2V2H-7Z','M-7 -5L0 0 7 -5V1L0 7 -7 1Z'];
  const outline='M0 277L80 139H240L160 0 240 -139H80L0 -277 -80 -139H-240L-160 0 -240 139H-80Z';
  const position=c=>[40*c.x,+(40*c.y).toFixed(2)];
  const lines=C.links.map((adj,i)=>adj.map(([j])=>j>i?'M'+position(C.cells[i])+'L'+position(C.cells[j]):'').join('')).join('');
  return '<svg viewBox="-270 -308 540 616" xmlns="http://www.w3.org/2000/svg"><defs>'+
    '<linearGradient id="maple" x2=".8" y2="1"><stop stop-color="#fff0c1"/><stop offset="1" stop-color="#deb074"/></linearGradient>'+
    '<linearGradient id="pit" x2="0" y2="1"><stop stop-color="#553018"/><stop offset="1" stop-color="#c3935b"/></linearGradient>'+
    colors.map((color,p)=>'<radialGradient id="glass'+p+'" cx=".34" cy=".24" r=".8"><stop stop-color="white"/><stop offset=".25" stop-color="'+color+'"/><stop offset=".72" stop-color="'+color+'"/><stop offset="1" stop-color="#231828"/></radialGradient>'+
      '<g id="ball'+p+'"><circle r="15" cy="2" fill="#432305" opacity=".65"/><circle r="15" fill="url(#glass'+p+')" stroke="#361d15"/><path fill="#fffdf3" d="'+marks[p]+'"/></g>').join('')+
    '</defs><g stroke-linejoin="round"><path d="'+outline+'" stroke="#4a210e" stroke-width="54"/><path d="'+outline+'" stroke="#95582b" stroke-width="50"/>'+
    '<path d="'+outline+'" fill="url(#maple)" stroke="url(#maple)" stroke-width="42"/></g>'+
    colors.map((color,p)=>'<path transform="rotate('+60*p+')" d="M-83 156H83L0 296Z" fill="'+color+'" opacity=".22"/>').join('')+
    '<path stroke="#79441c" opacity=".36" stroke-width="1.4" d="'+lines+'"/>'+
    C.cells.map((c,i)=>'<g transform="translate('+position(c)+')"><circle r="10" cy="1" fill="#fff1bc"/><circle r="10" fill="url(#pit)"/>'+
      (b?.[i]?'<use href="#ball'+(b[i]-1)+'"/>':'')+'</g>').join('')+
    '<g class="trail"></g><g class="pieces"></g></svg>';
}
if (typeof module!=='undefined') {
  const C=require('./star-rules.js');
  module.exports=starBoard(C,C.start(6).b);
} else (() => {
  const $=id=>document.getElementById(id), cfg=JSON.parse($('cfg').textContent), T=cfg.t, board=$('board');
  const key='solicards-star-'+Soli.edition;
  const read=(k,d)=>{ try { return JSON.parse(Soli.store.getItem(key+k)) ?? d; } catch { return d; } };
  const write=(k,v)=>{ try { Soli.store.setItem(key+k,JSON.stringify(v)); } catch {} };
  const rules={players:2,length:1,...read('-rules',{})};
  let {S,path=[],wins,length}=read('',{}), level=read('-opt',2), timer, legal, targets, hint, plan, keys;
  const save=()=>!Friends.active && write('',{S,path,wins,length});
  const ball=p=>'<svg aria-hidden="true" viewBox="-18 -18 36 36"><use href="#ball'+p+'"/></svg>';
  const seats=EndShow.boardSeats(T,()=>T.colors,()=>{ render(); if(S.winner!=null) finish(); });
  const name=p=>Friends.active?T.colors[p]:seats.name(p,p?T.cpu+(S.order.length>2?' '+S.order.indexOf(p):''):T.you);
  board.innerHTML='<div class="players"></div><div class="field">'+starBoard(Star)+'</div>'+
    '<div class="message"><span role="status"></span><button hidden>'+T.endTurn+'</button></div>';
  const grid=board.querySelector('.pieces'), trail=board.querySelector('.trail'), done=board.querySelector('button');
  const title=()=>S.winner===0?T.won:S.order.length===2 && !Friends.active?T.lost:T.winner.replace('{}',name(S.winner));
  function render() {
    const {turn:p,order,b,winner}=S, mine=p===(Friends.active?Friends.me():0) && winner==null, i=path.at(-1), chain=path.length>1;
    const starts=new Set(mine && !chain?legal.list.map(m=>m[0]):[]);
    targets=mine && path.length?Star.options(S,path,legal):{steps:[],hops:[]};
    const route=chain?path:!path.length?S.last:null;
    trail.innerHTML=route?'<polyline points="'+route.map(j=>{const c=Star.cells[j];return [40*c.x,40*c.y];}).join(' ')+'"/>':'';
    grid.innerHTML=Star.cells.map(({x,y},j)=>{
      const v=j===i?p+1:path[0]===j?0:b[j], target=targets.steps.includes(j)||targets.hops.includes(j);
      const ready=starts.has(j), enabled=ready||target;
      const cls=[ready?'ready':'',i===j?'chosen':'',target?'target':'',j===hint?'tip':'',route?.includes(j)?'visited':''].join(' ');
      return '<g data-i="'+j+'" class="'+cls+'" transform="translate('+40*x+' '+40*y+')"'+
        (enabled?' role="button" tabindex="0"':' role="img"')+
        ' aria-label="'+(v?name(v-1)+' ':target?T.land+' ':'')+(j+1)+'"'+'>'+
        (enabled?'<path fill="transparent" d="M0 -23 20 -11.5V11.5L0 23 -20 11.5V-11.5Z"/>':'')+
        '<circle r="19"/>'+(target?'<circle r="20" opacity="0"/>':'')+(v?'<use href="#ball'+(v-1)+'"/>':'')+'</g>';
    }).join('');
    board.firstChild.innerHTML=order.map(q=>'<span class="'+((winner??p)===q?'active':'')+'">'+ball(q)+name(q)+
      ' <b>'+Star.home(b,q)+'</b></span>').join('');
    board.querySelector('[role=status]').textContent=winner!=null?'':!mine?T.thinking.replace('{}',name(p)):
      chain?targets.done?targets.hops.length?T.chain:T.stop:T.through:i!=null && hint==null?T.land:legal.forced?T.clear:T.tap;
    done.hidden=!targets.done;
    done.classList.toggle('tip',!!(targets.done && hint===null && plan?.length===path.length && path.every((i,k)=>plan[k]===i)));
    $('hint').disabled=!mine || !legal.list.length || chain && !targets.hops.length;
    $('scoreline').innerHTML=length===1?(winner==null?T.goal:''):'<span>'+T.wins+' / '+length+'</span>'+order.map(q=>'<span>'+ball(q)+wins[q]+'</span>').join('');
    board.dataset.turn=winner!=null?'end':mine?'me':'cpu';
    Computer.free(!Friends.active && (mine || winner!=null),!Friends.active && mine);
    if (mine && !path.length && keys && (document.activeElement===document.body || document.activeElement?.disabled))
      grid.querySelector('[role=button]')?.focus({preventScroll:true});
  }
  function finish() {
    const end=$('end');
    end.querySelector('.fan').hidden=true;
    $('endh').textContent=title();
    $('endb').innerHTML='<p>'+S.order.map(q=>ball(q)+' '+Star.home(S.b,q)).join(' · ')+'</p>'+(length>1?'<p>'+T.wins+' '+wins[S.winner]+' / '+length+'</p>':'');
    $('endgo').textContent=wins[S.winner]===length?T.again:T.nextGame;
    EndShow.review(T,title()+' · '+T.ending.camp,{won:S.winner===0,short:wins[0]<length});
  }
  function update() {
    clearTimeout(timer);
    legal=Star.moves(S);
    for (let k=1; S.winner==null && !legal.list.length && k<S.order.length; k++) {
      S.turn=S.order[(S.order.indexOf(S.turn)+1)%S.order.length];
      path=[]; legal=Star.moves(S);
    }
    hint=plan=null; save(); render();
    if (S.winner!=null) timer=setTimeout(finish,850);
    else if (S.turn && legal.list.length) timer=Computer.schedule(()=>{
      const m=Star.choose(S,level);
      path=[m[0]];
      function hop() {
        path.push(m[path.length]);
        if (path.length===m.length) return play();
        render(); timer=setTimeout(hop,Computer.delay(360));
      }
      hop();
    },540);
  }
  function play() {
    if (Friends.play(path)) return;
    if (!S.turn) Soli.played();
    S=Star.after(S,path); path=[];
    if (S.winner!=null) wins[S.winner]++;
    update();
  }
  grid.onclick=e=>{
    const el=e.target.closest('[role=button]');
    if (!el) return;
    const i=+el.dataset.i;
    keys=!e.detail; hint=null;
    if (targets.steps.includes(i)) { path.push(i); return play(); }
    if (targets.hops.includes(i)) path.push(i);
    else path=path[0]===i?[]:[i];
    if (path.length>1) {
      const next=Star.options(S,path,legal);
      if (next.done && !next.hops.length) return play();
    }
    save(); render();
    if (!e.detail) (grid.querySelector('.target') || (targets.done?done:grid.querySelector('[role=button]')))?.focus({preventScroll:true});
  };
  grid.onkeydown=e=>{
    if (e.key==='Enter'||e.key===' ') { e.preventDefault(); e.target.dispatchEvent(new MouseEvent('click',{bubbles:true})); }
  };
  done.onclick=e=>{ keys=!e.detail; play(); };
  $('hint').onclick=()=>{
    if (path.length<2) {
      plan=Star.choose(S,3);
      path=[plan[0]];
    } else if (!plan || !path.every((i,k)=>plan[k]===i)) {
       
      const depth=m=>Star.cells[m.at(-1)].depth[S.turn];
      plan=Star.moves(S,path,legal.forced).list.reduce((a,b)=>depth(b)<depth(a)?b:a);
    }
    hint=plan[path.length]??null;
    save(); render();
    if (hint==null) done.focus({preventScroll:true});
  };
  function fresh(next=false) {
    EndShow.reset();
    Computer.reset(); Computer.forget();
    if (!next) { wins=Array(6).fill(0); length=rules.length; }
    const n=next?S.order.length:rules.players;
    S=Star.start(n,wins.reduce((a,b)=>a+b)%n); path=[]; update();
  }
  const sure = document.createElement('dialog');
  sure.className='sure'; sure.setAttribute('aria-label',T.sure);
  sure.innerHTML='<p>'+T.sure+'</p><div><button>'+T.keep+'</button><button class="go">'+T.neu+'</button></div>';
  document.body.append(sure);
  sure.onclick = e => {
    if (e.target===sure || e.target.closest('button')) sure.close();
    if (e.target.closest('.go')) fresh();
  };
  $('new').onclick = () => (S.last || path.length>1 || wins.some(Boolean)) && (S.winner==null || wins[S.winner]<length) ? sure.showModal() : fresh();
  $('endgo').onclick = () => { $('end').hidden=true; board.closest('.desk').inert=false; fresh(wins[S.winner]<length); };
  $('opt').value=level;
  $('opt').onchange = e => { level=+e.target.value; write('-opt',level); };
  const panel=$('rulesBox');
  $('rules').onclick = () => {
    panel.innerHTML='<h2>'+T.rules+'</h2>'+cfg.options.map(o => '<label class="opt">'+
      '<span>'+o.label+'<small>'+o.note+'</small></span><select data-o="'+o.id+'">'+o.values.map((v,i)=>
        '<option value="'+v+'"'+(rules[o.id]===v?' selected':'')+'>'+o.names[i]+'</option>').join('')+'</select></label>').join('')+
      '<p class="note">'+T.rulesNote+'</p><button class="done">'+T.done+'</button>';
    seats.edit(panel); panel.showModal();
  };
  panel.onchange = ({target:b}) => { rules[b.dataset.o]=+b.value; write('-rules',rules); };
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
  if (T.style) $('style').setAttribute('aria-label',T.style);
  $('style').onclick=()=>sty.showModal();
   
  Computer.undo(()=>({S,wins,path:path.length>1?path:[]}),was=>{
    EndShow.reset(); $('end').hidden=true; board.closest('.desk').inert=false;
    ({S,wins,path}=was); update();
  });
  Friends.mount(Star,rules,s=>{
    clearTimeout(timer); S=s; path=[]; legal=Star.moves(S); length=1; hint=plan=null; render();
  },(s,m)=>m.map(i=>i+1).join(' → '),[T.colors[0],T.colors[3]]);
  Friends.solo(()=>{ if (S) update(); else fresh(); });
})();
