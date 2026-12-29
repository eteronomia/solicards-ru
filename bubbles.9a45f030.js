 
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
       
      else if ((board.closest('.felt') || board).getBoundingClientRect().bottom <= Phone.edge() + 2) return;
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
         
        const edge = Soli.edge(), undo = solo && edge === innerHeight && get('undo');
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
(() => {
  const button = document.getElementById('puzzle-screen');
  if (!button || !document.fullscreenEnabled) return;
  const desk = document.querySelector('.desk');
  if (!desk || document.body.classList.contains('embed')) return;
   
  let refused = false;
  function fit() {
    if (refused || document.fullscreenElement) return;
    button.hidden = true;
    const box = desk.getBoundingClientRect();
    button.hidden = box.bottom + scrollY <= innerHeight;
     
    if (!button.hidden && desk.getBoundingClientRect().top > box.top + 1) button.hidden = true;
  }
  addEventListener('resize', fit);
  addEventListener('load', fit);
  document.fonts.ready.then(fit);
  button.onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch { refused = button.hidden = true; }
  };
  document.addEventListener('fullscreenchange', () => {
    const full = !!document.fullscreenElement;
    button.setAttribute('aria-pressed',full);
    document.documentElement.classList.toggle('puzzle-full',full);
    if (full) scrollTo({top:0,behavior:'instant'});
    dispatchEvent(new Event('resize'));
  });
})();
 
 
const Bubbles = (() => {
  const width = 11, height = 14, line = 11, step = Math.sqrt(.75);
  const origin = {x:width/2,y:12.72}, limit = 1.27;
  const cell = (i,r,c) => ({i,r,c,x:i/2,y:.5+r*step});
  const near = (a,b) => a.r === b.r ? Math.abs(a.i-b.i) === 2 :
    Math.abs(a.r-b.r) === 1 && Math.abs(a.i-b.i) === 1;
  const distance = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
  function flood(board, seeds, color) {
    const found = new Set(seeds);
    for (const a of found) for (const b of board)
      if ((color == null || b.c === color) && near(a,b)) found.add(b);
    return found;
  }

   
   
  function aim(s, angle) {
    angle = Math.max(-limit,Math.min(limit,angle));
    let dx = Math.sin(angle), dy = -Math.cos(angle), p = origin;
    const path = [origin];
    while (true) {
      const wall = dx ? ((dx>0 ? width-.5 : .5)-p.x)/dx : Infinity;
      let t = (.5-p.y)/dy, hit;
      for (const a of s.board) {
        const x = a.x-p.x, y = a.y-p.y, cross = x*dy-y*dx;
        if (Math.abs(cross) >= 1) continue;
        const d = x*dx+y*dy-Math.sqrt(1-cross*cross);
        if (d >= 0 && d < t) { t = d; hit = a; }
      }
      const d = Math.min(t,wall);
      p = {x:p.x+d*dx,y:p.y+d*dy};
      path.push(p);
      if (wall < t) { dx = -dx; continue; }
      const choices = [];
      for (let r = hit ? Math.max(0,hit.r-1) : 0; r <= (hit ? hit.r+1 : 0); r++) {
        for (let i=1+((r+s.phase)%2); i<2*width; i+=2) {
          const a = cell(i,r,s.current);
          if ((!hit || near(a,hit)) && !s.board.some(b => b.i===i && b.r===r)) choices.push(a);
        }
      }
      choices.sort((a,b) => distance(a,p)-distance(b,p));
      path.push(choices[0]);
      return path;
    }
  }

  function random(s,n) {
    s.seed = (Math.imul(s.seed,1664525)+1013904223) >>> 0;
    return Math.floor(s.seed/4294967296*n);
  }
  function draw(s) {
    const colors = [...new Set(s.board.map(a => a.c))].sort();
    return colors[random(s,colors.length)];
  }
   
  const cuts = [
    '43210101234','01234343210','00123432100','32100100123','01210101210',
    '43210123432','21012321012','01023232010','32101210123','10101010101'
  ];
  function ceiling(s,level) {
    const tier = Math.floor((level-1)/10), shape = (level-1)%10;
    s.colors = 3+Math.floor((tier+1)/2);
    s.allowance = 6-Math.floor(tier/3);
    s.board = [];
    s.phase = s.misses = 0;
    for (let r=0; r<5+tier; r++) {
      let c;
      for (let i=1+r%2; i<width*2; i+=2) {
        if (r >= 5+tier - Number(cuts[shape][Math.floor(i/2)])) continue;
        if (c == null || random(s,100) < 52+tier*8) c = random(s,s.colors);
        s.board.push(cell(i,r,c));
      }
    }
    s.board = [...flood(s.board,s.board.filter(a => !a.r))];
    s.current = draw(s);
    s.next = draw(s);
  }

   
   
  const layouts = [
    [2,0], [3,0], [4,0], [6,7], [5,0], [7,0], [8,0], [9,5], [1,0], [10,0],
    [12,1], [11,1], [16,0], [17,5], [19,3], [13,0], [18,2], [20,0], [14,5], [15,0],
    [22,3], [21,0], [24,0], [27,5], [25,0], [23,0], [30,3], [29,0], [26,3], [28,4],
    [33,2], [35,5], [37,2], [38,0], [40,1], [32,1], [34,0], [36,1], [31,0], [39,2],
    [43,2], [45,0], [49,2], [48,2], [41,1], [47,0], [46,0], [44,3], [50,4], [42,4],
    [55,5], [60,1], [56,0], [59,0], [54,6], [52,10], [53,3], [58,1], [51,5], [57,2]
  ];
  function start(level=0, day='', seed=Date.now()) {
    const date = day && Date.parse(day)/86400000;
    const [layout,variant] = layouts[day ? (date*17)%60 : level-1] || [0,0];
    const s = {level,day,wave:1,popped:0,dropped:0,turn:0,
      seed:layout ? layout*13739+variant*431 : seed};
    ceiling(s,layout || 24);
     
    s.tint = day ? Math.floor(date/60)%6 : 0;
    return s;
  }
  function swap(s) { [s.next,s.current] = [s.current,s.next]; }
  function land(s,a) {
    s.turn++;
    s.board.push(a);
    const group = flood(s.board,[a],a.c);
    let popped = [], dropped = [], row = false;
    if (group.size >= 3) {
      popped = [...group];
      const rest = s.board.filter(b => !group.has(b));
      const held = flood(rest,rest.filter(b => !b.r));
      dropped = rest.filter(b => !held.has(b));
      s.board = rest.filter(b => held.has(b));
      s.popped += popped.length;
      s.dropped += dropped.length;
    } else if (a.y+.5 < line && ++s.misses === s.allowance) {
       
      s.misses = 0;
      row = true;
      s.phase ^= 1;
      s.board = s.board.map(b => cell(b.i,b.r+1,b.c));
      for (let i=1+s.phase; i<2*width; i+=2) s.board.push(cell(i,0,random(s,s.colors)));
    }
    if (!s.board.length) {
      if (s.level || s.day) { s.end = 'clear'; s.last = popped; }
      else ceiling(s,Math.min(60,24+5*s.wave++));
    } else {
      s.crossed = s.board.find(b => b.y+.5 >= line);
      if (s.crossed) s.end = 'line';
      s.current = s.next;
      s.next = draw(s);
    }
    return {popped,dropped,row};
  }
  const points = s => 10*s.popped+20*s.dropped;
  return {start,swap,aim,land,cell,flood,near,points,distance,width,height,origin,step,line,limit};
})();
if (typeof module !== 'undefined') module.exports = Bubbles;
 
const bubbleSheet = (() => {
  const glass = [
    ['#ff9b89','#f63c50','#970329','#49052b','#ff8974'],
    ['#90f4ff','#2cb7fa','#105cbe','#082958','#65eeff'],
    ['#fff8ab','#ffcc35','#d77407','#732706','#ffef66'],
    ['#f5cbff','#c678ff','#722cca','#3a0d65','#ec98ff'],
    ['#c5ffb2','#67e36e','#0f993d','#005634','#9fff90'],
    ['#fffefa','#fdf7e4','#adc3cc','#506068','#f5ffff']
  ];
  return '<svg xmlns="http://www.w3.org/2000/svg" width="768" height="128" viewBox="0 0 768 128">'+
    glass.map(([light,mid,deep,rim,glow],i) =>
      `<g transform="translate(${i*128} 0)">
        <radialGradient id="g${i}" cx=".4" cy=".29" r=".74">
        <stop stop-color="${light}"/><stop offset=".44" stop-color="${mid}"/>
        <stop offset=".79" stop-color="${deep}"/><stop offset=".92" stop-color="${rim}"/><stop offset="1" stop-color="${glow}"/></radialGradient>
        <circle cx="64" cy="67" r="61" fill="#001610" opacity=".55"/>
        <circle cx="64" cy="63" r="60" fill="url(#g${i})" stroke="${light}" stroke-width="2"/>
        <path d="M17 53Q25 6 76 11Q109 18 105 36Q101 48 69 44Q39 39 17 53" fill="white" opacity=".24"/>
        <ellipse rx="17" ry="8" cx="42" cy="28" fill="white" opacity=".87" transform="rotate(-32 42 28)"/>
        <circle cx="26" cy="46" r="4" fill="white"/>
        <path d="M31 95Q85 120 112 71Q102 117 64 115Q43 114 31 95" fill="${glow}" opacity=".72"/>
        <path d="M102 32Q121 60 105 82" fill="none" stroke="white" stroke-width="3" opacity=".46" stroke-linecap="round"/>
      </g>`).join('')+'</svg>';
})();
if (typeof module !== 'undefined') module.exports = bubbleSheet;
(() => {
  const B = Bubbles, $ = id => document.getElementById(id);
  const t = JSON.parse($('cfg').textContent), lang = Soli.edition;
  const board = $('bubbles'), ctx = board.getContext('2d'), desk = document.querySelector('.desk'), opt = $('opt');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const key = 'solicards-bubbles', number = v => v.toLocaleString(lang);
  const {width,height,origin,line,distance} = B;
  const sheet = document.createElement('canvas'), image = new Image();
  const rack = document.createElement('canvas'), fixed = rack.getContext('2d');
  let cachedGame, cachedTurn, aimFrame, aimBox;
  sheet.width = 768;
  sheet.height = 128;
  image.src = 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(bubbleSheet);
   
  const slots = ['regular','board','daily'], whole = Number.isSafeInteger;
  const bubble = a => !!a && [a.i,a.r,a.c].every(whole) && [a.x,a.y].every(Number.isFinite);
  const valid = g => !!g && Array.isArray(g.board) && g.board.every(bubble) && g.level>=0 && g.level<=60 &&
    [g.level,g.turn,g.popped,g.dropped,g.misses,g.allowance,g.phase,g.tint,g.wave,g.colors,g.seed].every(whole) &&
    (g.end==='clear' ? Array.isArray(g.last) && g.last.every(bubble) : g.end==='line' ? bubble(g.crossed) : !g.end && whole(g.current) && whole(g.next));
  const known = b => !!b && typeof b==='object' && slots.every(s => b[s]===undefined || valid(b[s]));
  Soli.store.register?.(key,known);
  let book = {}, game, slot, angle, pointer, motion, frame, audio, sound = false;
  try {
    const saved = JSON.parse(Soli.store.getItem(key));
    if (known(saved)) book = saved;
  } catch {}
  if (!book.best || typeof book.best!=='object') book.best = {};
  const running = g => !!g && g.turn>0 && !g.end;
  const id = g => g.day ? 'daily' : 'level'+g.level;
   
  const home = () => open(book.level ? 'board' : 'regular',book.level || 0,!!book[book.level ? 'board' : 'regular']?.end);
  const challenge = Soli.challenge(t,'bubbles',() => ({
    started:game?.turn, resume:game?.day && running(book[book.level ? 'board' : 'regular']) ? home : null
  }));

  function save() {
    const {best} = book;
    book[slot] = game;
    book.active = slot;
    best[id(game)] = Math.max(best[id(game)] || 0,B.points(game));
    if (game.level && game.end==='clear') best.done = {...best.done,[game.level]:1};
    try { Soli.store.setItem(key,JSON.stringify(book)); } catch {}
  }
   
  function fit() {
    aimBox = null;
     
     
    const room = Soli.height()-desk.getBoundingClientRect().bottom-scrollY+board.getBoundingClientRect().height;
    const lane = Math.max(216,Math.min(510,Math.floor((room-4)*width/height)))+'px';
    if (desk.style.getPropertyValue('--lane')!==lane) desk.style.setProperty('--lane',lane);
    const unit = Math.ceil(board.clientWidth*Math.min(2,devicePixelRatio)/width);
    if (unit && rack.width !== width*unit) {
      rack.width = board.width = width*unit;
      rack.height = board.height = height*unit;
      fixed.setTransform(unit,0,0,unit,0,0);
      cachedGame = null;
    }
    ctx.setTransform(unit,0,0,unit,0,0);
    render();
  }

   
  function score() {
    const points = B.points(game);
    Soli.write($('points'),number(points));
    Soli.write($('best'),number(Math.max(game.best || 0,points)));
    $('best').parentNode.style.visibility = game.best ? '' : 'hidden';
  }
  function status() {
    score();
    $('swap').hidden = !!game.end;
    $('end').hidden = $('b-day').hidden = true;
    board.dataset.turn = game.turn;
    board.dataset.busy = 'false';
    for (const o of opt.options) if (book.best.done?.[o.value] && !o.dataset.done) {
      o.dataset.done = '1';
      o.textContent += ' ✓';
    }
    render();
    if (!game.end) return;
    const won = game.end==='clear', next = won && game.level>0 && game.level<60;
    $('endh').textContent = t[game.end];
    $('advance').hidden = !next;
    if (next) $('advance').textContent = t.level+' '+(game.level+1);
    $('b-day').hidden = !(game.day && won);
    EndShow.review(t,t[game.end],{board,inline:true,plain:true,won});
  }
  function open(to,level=0,fresh=false) {
    cancelAnimationFrame(frame);
    EndShow.reset();
    motion = pointer = null;
    slot = to;
    const day = to==='daily' ? Soli.dealDate() : '', kept = book[to];
    if (!fresh && kept?.level===level && (kept.day || '')===day) game = kept;
    else {
      game = B.start(level,day);
      game.best = book.best[id(game)] || 0;
    }
    if (!day) book.level = level;
    opt.value = book.level || 0;
    angle = -.22;
    $('day').setAttribute('aria-pressed',String(!!day));
    challenge(day,game.seconds);
    save();
    status();
    fit();
  }

  function circle(x,y,r,fill,stroke,w=.04) {
    ctx.beginPath();
    ctx.arc(x,y,r,0,2*Math.PI);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.stroke(); }
  }
  function ball(a,size=1,x=a.x,y=a.y,paint=ctx) {
    paint.drawImage(sheet,128*((a.c+game.tint)%6),0,128,128,x-size/2,y-size/2,size,size);
  }
   
  function drawRack(offset) {
    if (cachedGame!==game || cachedTurn!==game.turn) {
      fixed.clearRect(0,0,width,height);
      for (const a of game.board) ball(a,1,a.x,a.y,fixed);
      cachedGame = game;
      cachedTurn = game.turn;
    }
    ctx.drawImage(rack,0,offset,width,height);
  }
  function guide() {
    const path = B.aim(game,angle), target = path.at(-1);
    ctx.globalAlpha = .45;
    ball({c:game.current,x:target.x,y:target.y});
    ctx.globalAlpha = 1;
    circle(target.x,target.y,.46,null,'#fff0c8',.046);
    for (let i=1;i<path.length-1;i++) {
      const a = path[i-1], b = path[i], d = distance(a,b);
      for (let j=i===1 ? 1 : .32;j<d;j+=.32) {
        const x = a.x+(b.x-a.x)*j/d, y = a.y+(b.y-a.y)*j/d;
        if (Math.hypot(x-target.x,y-target.y)>.52) circle(x,y,.066,'#fffae7');
      }
      if (i<path.length-2) circle(b.x,b.y,.115,'#ffe19a');
    }
  }
  function launcher() {
    const y = origin.y;
    circle(origin.x,y,.84,'#122c20','#bb8941',.065);
    circle(origin.x,y,.73,'#041814','#ffe4a0',.035);
    circle(1.34,y,.73,'#09291c','#ddbf7c');
    ctx.strokeStyle = '#ffe5a7';
    ctx.lineWidth = .075;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(2.36,y-.15); ctx.lineTo(3.12,y-.15); ctx.lineTo(2.92,y-.35);
    ctx.moveTo(3.12,y+.15); ctx.lineTo(2.36,y+.15); ctx.lineTo(2.56,y+.35);
    ctx.stroke();
    ball({c:game.next},1.06,1.34,y);
    for (let i=0;i<game.allowance;i++) circle(9+(i-(game.allowance-1)/2)*.49,y,.165,
      i<game.allowance-game.misses ? '#ffe095' : '#03251f','#ceaf73',.032);
    if (!motion?.path) ball({c:game.current},1.23,origin.x,y);
  }
  function render() {
    ctx.clearRect(0,0,width,height);
    ctx.setLineDash([.21,.16]);
    ctx.beginPath(); ctx.moveTo(0,line); ctx.lineTo(width,line);
    ctx.lineWidth = .043; ctx.strokeStyle = game.crossed ? '#ff785e' : '#ffce94ba'; ctx.stroke();
    ctx.setLineDash([]);
    const p = motion?.progress || 0;
    if (!motion?.refill) drawRack(motion?.row ? -B.step*(1-p)**2 : 0);
    if (motion?.popped) {
      ctx.globalAlpha = 1-p;
      for (const a of motion.popped) ball(a);
      for (const a of motion.dropped) ball(a);
      ctx.globalAlpha = 1;
    }
    if (!game.end) {
      if (!motion) guide();
      launcher();
      if (motion?.path) ball({c:game.current},1,motion.pos.x,motion.pos.y);
    } else if (!motion) {
       
      if (game.crossed) {
        const {x,y} = game.crossed;
        circle(x,y,.49,null,'#fff1c5',.1);
        circle(x,y,.62,null,'#ff725a',.074);
      } else {
        ctx.globalAlpha = .38;
        for (const a of game.last) ball(a);
        ctx.globalAlpha = 1;
        for (const a of game.last) circle(a.x,a.y,.45,null,'#fff4c986',.048);
      }
    }
  }

  function tone(hz) {
    if (!sound) return;
    const osc = audio.createOscillator(), gain = audio.createGain(), now = audio.currentTime;
    osc.frequency.setValueAtTime(hz,now);
    osc.frequency.exponentialRampToValueAtTime(hz*1.65,now+.07);
    gain.gain.setValueAtTime(.055,now);
    gain.gain.exponentialRampToValueAtTime(.0001,now+.11);
    osc.connect(gain).connect(audio.destination);
    osc.start(now); osc.stop(now+.12);
  }
  function finish() {
    motion = null;
    status();
  }
  function animate(now) {
    const m = motion;
    m.start ??= now;
    const p = m.progress = Math.min(1,Math.max(0,(now-m.start)/m.duration));
     
     
    if (m.path && p===1) m.pos = m.path.at(-1);
    else if (m.path) {
      let d = p*m.length;
      for (let i=1;i<m.path.length;i++) {
        const a = m.path[i-1], b = m.path[i], len = distance(a,b);
        if (d>len) { d -= len; continue; }
        m.pos = {x:a.x+(b.x-a.x)*d/len,y:a.y+(b.y-a.y)*d/len};
        break;
      }
    }
    render();
    if (p<1) { frame = requestAnimationFrame(animate); return; }
    if (!m.path) return finish();
    const wave = game.wave;
    const effect = B.land(game,m.path.at(-1));
    if (game.day && game.end && game.end!=='clear') Soli.finish('bubbles',game.day);
    if (game.day && game.end==='clear') {
      game.seconds = Math.min(86399,Math.max(1,Math.round((Date.now()-game.started)/1000)));
      challenge(game.day,game.seconds);
    }
    save();
    tone(effect.popped.length ? 520 : 205);
    if (!effect.popped.length && !effect.row) return finish();
    motion = {...effect,duration:reduced.matches ? 100 : effect.row ? 180 : effect.dropped.length ? 520 : game.end ? 450 : 235};
    if (wave!==game.wave) motion.refill = true;
    frame = requestAnimationFrame(animate);
  }
  function shoot() {
    if (game.end || motion) return;
    Soli.played();
    game.started ??= Date.now();
    const path = B.aim(game,angle);
    const length = path.slice(1).reduce((d,a,i) => d+distance(path[i],a),0);
    motion = {path,pos:origin,length,duration:reduced.matches ? 85 : 65+length*22};
    board.dataset.busy = 'true';
    frame = requestAnimationFrame(animate);
  }

  addEventListener('scroll', () => { aimBox = null; }, {passive:true});
  function aimAt(e) {
    const r = aimBox || board.getBoundingClientRect(), x = (e.clientX-r.left)*width/r.width, y = (e.clientY-r.top)*height/r.height;
    if (y>=origin.y-.15) return false;
    angle = Math.max(-B.limit,Math.min(B.limit,Math.atan2(x-origin.x,origin.y-y)));
    if (!motion && !aimFrame && e.type!=='pointerup') aimFrame=requestAnimationFrame(() => {
      aimFrame=0;
      if (!motion) render();
    });
    return true;
  }
  board.onpointerdown = e => {
    if (!e.isPrimary || e.button || motion || game.end) return;
    aimBox = board.getBoundingClientRect();
    board.setPointerCapture(pointer=e.pointerId);
    aimAt(e);
  };
  board.onpointermove = e => {
    if (!game.end && (pointer===e.pointerId || e.pointerType==='mouse')) aimAt(e);
  };
  board.onlostpointercapture = board.onpointercancel = () => { pointer = aimBox = null; };
  board.onpointerup = e => {
    if (pointer!==e.pointerId) return;
    pointer = aimBox = null;
    if (aimAt(e)) shoot();
  };
  $('swap').onclick = () => {
    if (game.end || motion) return;
    B.swap(game); save(); render();
  };
  board.onkeydown = e => {
    if (game.end || motion || !['ArrowLeft','ArrowRight','ArrowDown','Enter',' '].includes(e.key)) return;
    e.preventDefault();
    if (e.key==='ArrowDown') return $('swap').click();
    if (e.key==='Enter'||e.key===' ') return shoot();
    angle = Math.max(-B.limit,Math.min(B.limit,angle+(e.key==='ArrowLeft'?-.02:.02)));
    render();
  };
  $('sound').onclick = () => {
    audio ??= new AudioContext();
    audio.resume();
    sound = !sound;
    $('sound').setAttribute('aria-pressed',sound);
    tone(370);
  };
   
  opt.onchange = () => {
    const level = +opt.value, to = level ? 'board' : 'regular', kept = book[to];
    if (kept?.level===level) return open(to,level,!!kept.end);
    if (!level || !running(kept)) return open(to,level,true);
    Soli.confirmNew(t,() => open(to,level,true),'',() => {
      opt.value = book.level || 0;
      dispatchEvent(new Event('resize'));  
    });
  };
  $('day').onclick = () => game.day===Soli.dealDate() ? home() : open('daily');
  $('new').onclick = $('endgo').onclick = () => {
    if (game.day && game.end==='clear') return home();
    const next = () => open(slot,game.level,true);
    if (running(game)) Soli.confirmNew(t,next); else next();
  };
  $('advance').onclick = () => open('board',game.level+1,true);
  image.onload = () => {
    sheet.getContext('2d').drawImage(image,0,0);
    cachedGame = null;
    render();
  };
  if (new URLSearchParams(location.search).has('daily') ||
      book.active==='daily' && book.daily?.day===Soli.dealDate() && running(book.daily)) open('daily');
  else open(book.level ? 'board' : 'regular',book.level || 0);
  const resize = new ResizeObserver(fit);
  for (const el of document.querySelectorAll('.head,.bar,#daily-line,#b-score,#b-day')) resize.observe(el);
  addEventListener('resize',fit);
})();
