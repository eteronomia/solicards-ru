 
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
 
var Xiangqi = (() => {
  const K=1, A=2, E=3, H=4, R=5, C=6, P=7, abs = Math.abs;
  const from = m => Math.floor(m/100), to = m => m%100;
  const range = n => Array.from({length:n}, (_,i) => i);
  const cross = [[1,0],[-1,0],[0,1],[0,-1]], diag = [[1,1],[1,-1],[-1,1],[-1,-1]];
  const rays = [], steps = [], horses = [], value = [], base = [0,10000,205,220,425,950,465,95];
   
  for (const i of range(90)) {
    const x = i%9, y = Math.floor(i/9);
    const at = (a,b) => x+a<0 || x+a>8 || y+b<0 || y+b>9 ? -1 : i+a+9*b;
    rays[i] = cross.map(([a,b]) => {
      const r = [];
      for (let j=1; at(j*a,j*b)>=0; j++) r.push(at(j*a,j*b));
      return r;
    });
    horses[i] = [];
    steps[i] = []; value[i] = [];
    for (const s of [1,-1]) {
      const rank = s>0 ? 9-y : y, mid = 4-abs(x-4);
      const points = [0,0,0,0,mid*6 + Math.min(rank,5)*7,mid*2 + Math.min(rank,6)*4,mid*4,
        mid*4 + (rank<5 ? 7*(rank-3) : rank===9 ? 45 : 85 + mid*10 + (rank-5)*12)];
      for (let p=1;p<=7;p++) {
        steps[i][7+p*s] = [];
        value[i][7+p*s] = s*(base[p]+points[p]);
      }
      value[i][7] = 0;
      const add = (p,a,b,block=-1) => {
        const j = at(a,b);
        if (j>=0) steps[i][7+p*s].push([j,block]);
      };
      for (const [a,b] of cross) {
        if (abs(x+a-4)<=1 && rank-b*s<=2) add(K,a,b);
        for (const d of [-1,1]) add(H,2*a+b*d,2*b+a*d,at(a,b));
      }
      for (const [a,b] of diag) {
        if (abs(x+a-4)<=1 && rank-b*s<=2) add(A,a,b);
        if (rank-2*b*s<=4) add(E,2*a,2*b,at(a,b));
      }
      add(P,0,-s);
      if (rank>=5) { add(P,1,0); add(P,-1,0); }
    }
  }
  for (const i of range(90)) for (const [j,k] of steps[i][7+H]) horses[j].push([i,k]);

   
  function check(b,s,k=b.indexOf(s)) {
    if (b[k-9*s]===-s*P || b[k-1]===-s*P || b[k+1]===-s*P) return true;
    for (const [i,leg] of horses[k]) if (b[i]===-s*H && !b[leg]) return true;
    for (const ray of rays[k]) {
      let screen = false;
      for (const j of ray) if (b[j]) {
        const p = -s*b[j];
        if (screen) { if (p===C) return true; break; }
        if (p===R || p===K) return true;
        screen = true;
      }
    }
    return false;
  }
  function moves(b,s,captures=false) {
    const list = [];
    for (let i=0;i<90;i++) {
      const p = b[i]*s;
      if (p<=0) continue;
      if (p===R || p===C) {
        for (const ray of rays[i]) {
          let screen = false;
          for (const j of ray) {
            if (!b[j]) { if (!screen && !captures) list.push(i*100+j); continue; }
            if (p===C && !screen) { screen = true; continue; }
            if (s*b[j]<0) list.push(i*100+j);
            break;
          }
        }
      } else for (const [j,leg] of steps[i][7+b[i]])
        if (!b[leg] && (captures ? s*b[j]<0 : s*b[j]<=0)) list.push(i*100+j);
    }
    return list;
  }
  function legal(b,s) {
    const k = b.indexOf(s);
    return moves(b,s).filter(m => {
      const i=from(m), j=to(m), old=b[j];
      b[j]=b[i]; b[i]=0;
      const ok = !check(b,s,i===k ? j : k);
      b[i]=b[j]; b[j]=old;
      return ok;
    });
  }
  const key = (b,s) => String.fromCharCode(s,...b.map(p => p+7));
  function position(b,turn=1) {
    return { b,turn,last:null,history:[key(b,turn)],checks:[0],line:[],result:null };
  }
  function start() {
    const b = Array(90).fill(0);
    for (const s of [1,-1]) {
      const put = (i,p) => b[s>0 ? 89-i : i] = s*p;
      [R,H,E,A,K,A,E,H,R].forEach((p,i) => put(i,p));
      put(19,C); put(25,C);
      for (let i=27;i<=35;i+=2) put(i,P);
    }
    return position(b);
  }
   
  function repetition(S,id,gives) {
    const hi = S.history.lastIndexOf(id);
    if (hi<=0) return null;
    const lo = S.history.lastIndexOf(id,hi-1);
    if (lo<0) return null;
    let us = gives, them = true;
    for (let i=S.checks.length-1;i>lo;i-=2) {
      if (!S.checks[i]) them=false;
      if (i-1>lo && !S.checks[i-1]) us=false;
    }
    return us===them ? {winner:0,why:'repeat'} : {winner:us ? -S.turn : S.turn,why:'perpetual'};
  }
  function play(S,m) {
    const {b,turn:s} = S, i=from(m), j=to(m);
    if (S.result || !legal(b,s).includes(m)) return false;
    if (b[j]) { S.history=[]; S.checks=[]; }
    b[j]=b[i]; b[i]=0; S.last=m;
    if (S.line.length<6) S.line.push(m);
    const gives = check(b,-s), id = key(b,-s);
    if (!legal(b,-s).length) S.result = {winner:s,why:gives?'mate':'stale'};
    else if (!b.some(p => abs(p)>=H)) S.result={winner:0,why:'bare'};
    else S.result = repetition(S,id,gives);
    S.history.push(id); S.checks.push(+gives); S.turn=-s;
    if (!S.result && S.history.length>120) S.result={winner:0,why:'quiet'};
    return true;
  }

   
  const book = [
    [7067,724,8869,120,8988], [7067,724,8869,2938],
    [7067,2522,8869,724,8988], [6467,120,8265], [8869,2522,6467],
    [5647,2522,7067]
  ];
  let random = Math.random;
   
  const choose = (S,level,noise) => think(S,Levels.gear('xiangqi',level,random),noise);
   
   
  function think(S,level,noise) {
    const b = S.b.slice(), s = S.turn, root = legal(b,s);
    if (S.result || !root.length) return null;
    const hard = level===3;
    if (hard && S.line.length<6) {
      const lines = book.filter(l => S.line.every((m,i) => l[i]===m) && root.includes(l[S.line.length]));
      if (lines.length) return lines[Math.floor(random()*lines.length)][S.line.length];
    }
    const deadline = Date.now()+155, mate = 50000, stop = {};
    let nodes=0, best=root[0], score=0;
    for (let i=0;i<90;i++) score+=value[i][7+b[i]];
    const delta = (i,j) => value[j][7+b[i]]-value[i][7+b[i]]-value[j][7+b[j]];
    const order = m => {
      const j=to(m), i=from(m);
      return b[j] ? 20*base[abs(b[j])]-base[abs(b[i])] : Math.sign(b[i])*delta(i,j);
    };
     
    function search(t,d,a,z,v,ply) {
      if (hard && (++nodes>14000 || (!(nodes%256) && Date.now()>deadline))) throw stop;
      const k=b.indexOf(t), danger=check(b,t,k), quiet=d<=0 && !danger;
      if (d<=0 && (!hard || d<=-6)) return v;
      if (quiet) { if (v>=z) return v; a=Math.max(a,v); }
      const list=moves(b,t,quiet);
      list.sort((m,n) => order(n)-order(m));
      let found=false;
      for (const m of list) {
        const i=from(m), j=to(m), old=b[j], next=v+t*delta(i,j);
        b[j]=b[i]; b[i]=0;
        if (!check(b,t,i===k ? j : k)) {
          found=true;
          const n=-search(-t,d-1,-z,-a,-next,ply+1);
          a=Math.max(a,n);
        }
        b[i]=b[j]; b[j]=old;
        if (a>=z) break;
      }
      return found || quiet ? a : ply-mate;
    }
     
    function risk(j) {
      const takers=moves(b,-s,true).filter(m => to(m)===j);
      if (!takers.length) return 0;
      const p=b[j], worth=base[abs(p)];
      b[j]=-p;
      const guarded=moves(b,s,true).some(m => to(m)===j);
      b[j]=p;
      return guarded ? Math.max(0,worth-Math.min(...takers.map(m => base[abs(b[from(m)])]))) : worth;
    }
    const looks=level===1 && random()<.8, limit=hard ? 5 : level, spread=noise ?? (hard ? 0 : level===2 ? 85 : 160);
    root.sort((m,n) => order(n)-order(m));
    try {
      for (let d=hard ? 1 : limit;d<=limit;d++) {
        let a=-mate, pick=best;
        for (const m of root) {
          const i=from(m), j=to(m), old=b[j], next=s*(score+delta(i,j));
          b[j]=b[i]; b[i]=0;
          const rep = !old && repetition(S,key(b,-s),check(b,-s));
          const jitter = spread*(random()-.5);
          let n = rep ? rep.winner*s*(mate-1) : jitter-search(-s,d-1,-mate,jitter-a,-next,1);
          if (looks && !rep) n-=risk(j);
          if ((!hard || d===1) && !legal(b,-s).length) n=mate-1;  
          b[i]=b[j]; b[j]=old;
          if (n>a) { a=n; pick=m; }
        }
        best=pick;
        if (a>=mate-30) break;
        root.unshift(...root.splice(root.indexOf(best),1));
      }
    } catch (e) { if (e!==stop) throw e; }
    return best;
  }
  return {start,position,legal,check,play,choose,from,to,random:f => { random=f; }};
})();
if (typeof module !== 'undefined') module.exports = Xiangqi;
 
(() => {
  const $ = id => document.getElementById(id), cfg = JSON.parse($('cfg').textContent), T = cfg.t, X = Xiangqi;
  const board = $('board'), KEY = 'solicards-xiangqi';
  const read = (k,d) => { try { return JSON.parse(Soli.store.getItem(k)) ?? d; } catch { return d; } };
  const write = (k,v) => { try { Soli.store.setItem(k,JSON.stringify(v)); } catch {   } };
  const look = { table:'green', ...read('solicards-look',{}) }, rules = { first:1, pictures:0, ...read(KEY+'-rules',{}) };
  let { S,me,wins } = read(KEY,{ S:X.start(),me:rules.first,wins:[0,0] });
  let level = read(KEY+'-opt',2), picked=-1, hint=-1, timer;
  const glyph = p => T.glyphs[p>0 ? 0 : 1][Math.abs(p)-1], color = p => p>0 ? T.red : T.black;
  const name = p => T.pieces ? T.pieces[Math.abs(p)-1] : glyph(p), mine = () => !S.result && S.turn===me;
  const view = i => (Friends.active?Friends.facing():me)>0 ? i : 89-i;

   
  function lines() {
    let path='M5 5h80v90H5z M35 5l20 20m0 -20L35 25 M35 75l20 20m0 -20L35 95';
    for (let x=15;x<85;x+=10) path+='M'+x+' 5v40m0 10v40';
    for (let y=15;y<95;y+=10) path+='M5 '+y+'h80';
    for (const y of [25,35,65,75]) for (const x of (y===25 || y===75 ? [15,75] : [5,25,45,65,85]))
      for (const dx of [-1,1]) for (const dy of [-1,1]) if (x+dx>4 && x+dx<86)
        path+='M'+(x+2*dx)+' '+(y+.6*dy)+'h'+(-1.4*dx)+'v'+(1.4*dy);
    return '<svg class="print" viewBox="0 0 90 100" aria-hidden="true"><rect x="4" y="4" width="82" height="92" stroke-width=".55"/><path d="'+path+'"/><text x="25" y="52.5">楚 河</text><text x="65" y="52.5">'+T.river+'</text></svg>';
  }
   
  const art = [
    'M5 19h14M5 16L3 6l5 4 4-7 4 7 5-4-2 10z',
    'M12 2l8 3v6q0 6-8 11-8-5-8-11V5zM12 6v11M8 10h8',
    'M8 6Q1 2 2 11q0 6 6 4m8-9q7-4 6 5 0 6-6 4M10 15C4 11 7 4 12 4s8 7 2 11v3q0 4-6 2l-1-2m3-8h.2m3.6 0h.2',
    'M4 21q0-6 6-9l-5 2-2-3 6-6V2l4 3q8 1 7 16zM9 9h.4M14 9q4 4 2 8',
    'M3 5v9h17l2-9-5 3-5-4-5 4zM10 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0m10 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
    'M7 11L4 6l3-2 12 7-2 4h-3M4 16a5 5 0 1 0 10 0 5 5 0 1 0-10 0M9 16h.3M14 18l7 2',
    'M7 8a5 5 0 1 0 10 0 5 5 0 1 0-10 0M10 13l-2 5H6l-1 3h14l-1-3h-2l-2-5'
  ];
  function disc(p) {
    const face = rules.pictures ? '<svg viewBox="0 0 24 24"><path d="'+art[Math.abs(p)-1]+'"/></svg>' : glyph(p);
    return '<span class="disc'+(p>0?' vermilion':'')+'">'+face+'</span>';
  }
  board.innerHTML='<div class="notice" role="status"></div><div class="wood">'+lines()+'</div>';
  const wood=board.lastElementChild, notice=board.firstElementChild;
  for (let i=0;i<90;i++) wood.append(document.createElement('button'));
  board.append($('scoreline'));
  const cells=[...wood.querySelectorAll('button')];
  Soli.gridKeys(wood,cells,9);
  function render(msg) {
    const check=X.check(S.b,S.turn), show=rules.moves ?? level===1;
    const legal=picked>=0 && show ? X.legal(S.b,S.turn).filter(m => X.from(m)===picked).map(X.to) : [];
    board.dataset.turn=S.result ? 'end' : mine() ? 'me' : 'cpu';
    $('hint').disabled=!mine();
    Computer.free(!Friends.active && (mine() || !!S.result),!Friends.active && mine());
    notice.classList.toggle('danger',check);
    notice.textContent=S.result ? T[S.result.why] : [check ? T.check : '',msg || (mine() ? picked<0 || hint>=0 ? T.turn : name(S.b[picked]) : T.wait)].filter(Boolean).join(' · ');
    cells.forEach((el,n) => {
      const i=view(n), p=S.b[i], mark=picked<0 && S.last!=null && (i===X.from(S.last) || i===X.to(S.last));
      el.dataset.i=i;
      el.className=[mark?'recent':'',i===picked?'chosen':'',i===hint?'suggest':legal.includes(i)?'legal':'',check && p===S.turn?'checked':''].join(' ');
      const label=(p ? color(p)+' '+name(p)+' ' : '')+String.fromCharCode(97+i%9)+(10-Math.floor(i/9));
      el.setAttribute('aria-label',label);
      el.title=p ? name(p) : '';
      el.innerHTML=p ? disc(p) : '';
    });
    $('scoreline').innerHTML='<span>'+T.you+' · '+color(me)+'</span><span>'+T.wins+' <b>'+wins[0]+'</b></span><span>'+T.losses+' <b>'+wins[1]+'</b></span>';
  }
  function finish() {
    const {winner,why}=S.result;
    $('endh').textContent=!winner ? T.draw : winner===me ? T.won : T.lost;
    $('endb').innerHTML='<p>'+T[why]+'</p>';
    $('end').querySelector('.xqMedal').innerHTML=winner ? disc(winner) : disc(1)+disc(-1);
    $('endgo').textContent=T.again;
    EndShow.review(T,$('endh').textContent+' · '+T[why],{won:winner===me});
  }
  function update() {
    clearTimeout(timer); picked=hint=-1;
    write(KEY,{S,me,wins}); render();
    if (S.result) timer=setTimeout(finish,800);
    else if (!mine()) timer=Computer.schedule(() => play(X.choose(S,level)),matchMedia('(prefers-reduced-motion: reduce)').matches ? 140 : 630);
  }
  function play(m) {
    if (Friends.active && !X.legal(S.b,S.turn).includes(m)) return render(T.invalid);
    if (Friends.play(m)) return;
    const human = mine();
    if (!X.play(S,m)) return render(T.invalid);
    if (human) Soli.played();
    if (S.result?.winner) wins[S.result.winner===me ? 0 : 1]++;
    update();
  }
  wood.onclick = e => {
    const b=e.target.closest('button');
    if (!b || !mine()) return;
    const i=+b.dataset.i;
    const hinted=hint>=0;
    hint=-1;
    if (S.b[i]*me>0) { picked=!hinted && i===picked ? -1 : i; render(); }
    else if (picked>=0) play(100*picked+i);
  };
   
  $('hint').onclick=() => { const m=X.choose(S,3); picked=X.from(m); hint=X.to(m); render(); Soli.speak(T.hint); };
  function fresh() {
    EndShow.reset();
    Computer.reset(); Computer.forget(); S=X.start(); me=rules.first; $('end').hidden=true; board.closest('.desk').inert=false; update(); }
  $('new').onclick=() => { if (!S.last || S.result) fresh(); else Soli.confirmNew(T,fresh); };
  $('endgo').onclick=fresh;
  $('opt').value=level;
  $('opt').onchange=() => { level=+$('opt').value; write(KEY+'-opt',level); render(); };
  const panel=$('rulesBox');
  $('rules').onclick=() => {
    panel.innerHTML='<h2>'+T.rules+'</h2>'+cfg.options.map(o =>
      '<label class="opt"><span>'+o.label+'<small>'+o.note+'</small></span><select data-o="'+o.id+'">'+o.values.map((v,i) =>
        '<option value="'+v+'"'+(v===(rules[o.id] ?? +(level===1))?' selected':'')+'>'+o.names[i]+'</option>').join('')+'</select></label>'
    ).join('')+'<button class="done">'+T.done+'</button>';
    panel.showModal();
  };
  panel.onchange=({target:b}) => { rules[b.dataset.o]=+b.value; write(KEY+'-rules',rules); render(); };
  panel.onclick=e => { if (e.target===panel || e.target.closest('.done')) panel.close(); };
  const sty=$('sty'), paint=() => { document.documentElement.dataset.table=look.table; };
  $('style').setAttribute('aria-label',T.style);
  sty.innerHTML='<div>'+['green','blue','wine','night'].map(v => '<button class="sw sw-table" data-v="'+v+'" aria-label="'+T.styles[v]+'"></button>').join('')+'</div>';
  sty.onclick=e => {
    if (e.target===sty) sty.close();
    if (e.target.dataset.v) { look.table=e.target.dataset.v; write('solicards-look',look); paint(); }
  };
  $('style').onclick=() => sty.showModal();
   
  function align() {
    const nav=document.querySelector('.head.strip .games');
    if (!nav || innerWidth>760) return;
    const edge=nav.getBoundingClientRect().left;
    const first=[...nav.querySelectorAll('a')].find(a => a.getBoundingClientRect().left>=edge-1);
    const shift=first?.getBoundingClientRect().left-edge;
    if (shift>1) {
      nav.style.paddingInlineEnd=(parseFloat(getComputedStyle(nav).paddingInlineEnd)+shift)+'px';
      nav.scrollLeft+=shift;
    }
  }
  addEventListener('resize',align);
  document.fonts.ready.then(align);
  paint();
  Computer.undo(()=>({S,me,wins}),was=>{
    EndShow.reset(); $('end').hidden=true; board.closest('.desk').inert=false;
    ({S,me,wins}=was); update();
  });
  Friends.mount(X,rules,s=>{
    clearTimeout(timer); S=s; me=Friends.me(); picked=hint=-1; render();
  },(s,m)=>[X.from(m),X.to(m)].map(i=>String.fromCharCode(97+i%9)+(10-Math.floor(i/9))).join(' → '),[T.red,T.black]);
  Friends.solo(()=>{ update(); });
})();
