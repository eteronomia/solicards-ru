 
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
 
const Connect = (() => {
  const sizes = [[4,6],[6,8],[8,10]];
  function random(seed) {
    let n = 0;
    for (const c of String(seed)) n = Math.imul(n,31) + c.charCodeAt(0) | 0;
    return () => ((n = Math.imul(n,1664525) + 1013904223 >>> 0) / 4294967296);
  }
  function mix(a, rand) {
    for (let i=a.length-1;i>0;i--) {
      const j = Math.floor(rand()*(i+1));
      [a[i],a[j]] = [a[j],a[i]];
    }
    return a;
  }

   
   
  function path({cells,w}, a, b) {
    if (a === b || !cells[a] || cells[a] !== cells[b]) return null;
    const h = cells.length/w, x = a%w, y = Math.floor(a/w), u = b%w, v = Math.floor(b/w);
    const free = (i,j) => i<0 || j<0 || i>=w || j>=h || !cells[j*w+i];
    function clear(i,j,k,l) {
      const dx = Math.sign(k-i), dy = Math.sign(l-j);
      while (i!==k || j!==l) {
        i+=dx; j+=dy;
        if ((i!==k || j!==l) && !free(i,j)) return false;
      }
      return true;
    }
    const start = [x,y], end = [u,v];
    if ((x===u || y===v) && clear(x,y,u,v)) return [start,end];
    for (const [i,j] of [[x,v],[u,y]]) {
      if (free(i,j) && clear(x,y,i,j) && clear(i,j,u,v)) return [start,[i,j],end];
    }
    for (const d of [-1,1]) {
      if (x!==u) for (let j=y+d;j>=-1 && j<=h && free(x,j);j+=d) {
        if (free(u,j) && clear(x,j,u,j) && clear(u,j,u,v)) return [start,[x,j],[u,j],end];
      }
      if (y!==v) for (let i=x+d;i>=-1 && i<=w && free(i,y);i+=d) {
        if (free(i,v) && clear(i,y,i,v) && clear(i,v,u,v)) return [start,[i,y],[i,v],end];
      }
    }
    return null;
  }

   
   
   
  function arrange(w, mask, faces, rand) {
    const cells = mask.map(v=>v ? 1 : 0), remaining = mix(cells.flatMap((v,i)=>v?[i]:[]),rand);
    const pairs = [];
    while (remaining.length) {
      const a = remaining.pop();
      let near = -1;
      const far = remaining.findIndex((b,i) => {
        if (!path({cells,w},a,b)) return false;
        near = i;
        return Math.abs(a%w-b%w)+Math.abs(Math.floor(a/w)-Math.floor(b/w)) > 1;
      });
      const [b] = remaining.splice(far<0 ? near : far,1);
      pairs.push([a,b]);
      cells[a] = cells[b] = 0;
    }
    mix(faces,rand);
    for (let i=pairs.length-1;i>=0;i--) {
      const [a,b] = pairs[i];
      cells[a] = cells[b] = faces.pop();
    }
     
    const check = {w,cells:cells.slice()};
    for (const [a,b] of pairs) {
      if (!path(check,a,b)) throw Error('Invalid connection in deal');
      check.cells[a] = check.cells[b] = 0;
    }
    if (check.cells.some(Boolean)) throw Error('Incomplete deal');
    return {w,cells};
  }
  function deal(size, seed = Math.random()) {
    const [w,h] = sizes[size], rand = random(seed);
    const deck = mix(Array.from({length:34},(_,i)=>i+1),rand);
    const faces = Array.from({length:w*h/2},(_,i)=>deck[i%Math.floor(w*h/3)]);
    return arrange(w,Array(w*h).fill(1),faces,rand);
  }
  function shuffle({w,cells}, rand = Math.random) {
    const faces = cells.filter(Boolean).sort((a,b)=>a-b).filter((_,i)=>!(i%2));
    return arrange(w,cells,faces,rand);
  }
   
 
 
  function way({w,cells}, known = [], limit = 300) {
    const board = {w,cells:cells.slice()}, pairs = [];
    const take = (a,b) => { pairs.push([a,b]); board.cells[a] = board.cells[b] = 0; };
    const back = n => { while (pairs.length > n) { const [a,b] = pairs.pop(); board.cells[a] = board.cells[b] = cells[a]; } };
    for (const [a,b] of known) if (path(board,a,b)) take(a,b);
    if (!board.cells.some(Boolean)) return pairs;
    let left, rand, dead;
    function search() {
      const start = pairs.length;
      let choices;
      do {
        const places = new Map();
        choices = [];
        board.cells.forEach((v,i) => { if (v) places.set(v,[...places.get(v) || [],i]); });
        if (!places.size) return true;
        for (const list of places.values()) for (let i = 0; i < list.length; i++) for (let j = i+1; j < list.length; j++) {
          if (path(board,list[i],list[j])) choices.push([list[i],list[j],list.length]);
        }
        for (const [a,b,n] of choices) if (n === 2) take(a,b);
      } while (choices.some(c => c[2] === 2));
      const key = board.cells.join();
      let won = false;
      if (!dead.has(key)) {
        dead.add(key);
        for (const [a,b] of rand ? mix(choices,rand) : choices) {
          const n = pairs.length;
          if (--left < 0) return null;
          take(a,b);
          if ((won = search()) !== false) return won;
          back(n);
        }
      }
      back(start);
      return false;
    }
     
    for (let round = 0; round < 12; round++) {
      back(0);
      left = limit; dead = new Set(); rand = round && random(round);
      const won = search();
      if (won !== null) return won && pairs;
    }
    return null;
  }
   
  function hint(board) {
    const {cells} = board;
    for (let a=0;a<cells.length;a++) if (cells[a]) {
      for (let b=a+1;b<cells.length;b++) if (path(board,a,b)) return [a,b];
    }
    return null;
  }
  return {sizes,path,deal,shuffle,way,hint};
})();
if (typeof module !== 'undefined') module.exports = Connect;
(() => {
  const $ = id => document.getElementById(id);
  const t = JSON.parse($('cfg').textContent), board = $('links'), result = $('link-result');
  const desk = document.querySelector('.desk');
  const challenge = Soli.challenge(t,'connect',() => {
    const own = book['size'+regularSize];
    return { started:game.moves.length, resume:own?.moves.length && own.cells.some(Boolean) ? () => open(regularSize,'') : null };
  }), key = 'solicards-connect';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
   
  const sheet = document.createElement('img');
  board.classList.add('loading-tiles');
  sheet.onload = () => board.classList.remove('loading-tiles');
  sheet.src = '/img/mahjong.webp';
  let book = {}, game, slot, picked, route, timer, across;
  let seen, regularSize, unsaved = false;
   
  function refresh() {
    let raw, next;
    try {
      raw = Soli.store.getItem(key,true);
      if (raw === seen) return;
      next = JSON.parse(raw) || {};
    } catch { return; }
    const saved = seen && JSON.parse(seen);
     
    if (unsaved) for (const id of ['daily',...Connect.sizes.map((_,i)=>'size'+i)]) {
      if (book[id] && JSON.stringify(saved?.[id]) === JSON.stringify(next[id])) next[id] = book[id];
    }
    const previous = saved?.[slot];
    seen = raw;
    book = next;
    const updated = book[slot];
    if (!game || !updated || game === updated) return;
     
    const positionOf = state => JSON.stringify({...state,ms:undefined});
    const restarted = previous?.ms != null && updated.ms == null;
    if (!restarted && positionOf(updated) === positionOf(previous)) {
      tick();
      if (updated.ms != null) {
        game.ms = Math.max(game.ms ?? 0,updated.ms);
        if (last == null) tick();
      }
      book[slot] = game;
      return;
    }
    const changed = updated.day !== game.day || updated.seconds !== game.seconds;
    game = updated;
    last = null;
    tick();
    if (changed) challenge(game.day,game.seconds);
    paint();
  }

   
  let last;
  function tick() {
    const now = performance.now();
    if (last != null) game.ms += now-last;
    last = game.ms != null && !document.hidden && game.cells.some(Boolean) ? now : null;
  }
  function save(background=false) {
    tick();
    if (!background) {
      book.active = slot;
      if (!game.day) book.size = game.size;
    }
    book[slot] = game;
    try {
      const raw = JSON.stringify(book);
      Soli.store.setItem(key,raw);
      seen = raw;
      unsaved = false;
    } catch { unsaved = true; }
  }

  function open(size, day, fresh=false) {
    refresh();
    if (game) tick();
    last = null;
    if (day) size = 1;
    else regularSize = size;
    slot = day ? 'daily' : 'size'+size;
    const old = book[slot];
    game = !fresh && old?.day === day ? old : {
      ...Connect.deal(size,day || undefined), size, day, left:3, moves:[], last:null, helped:false
    };
    game.helped ??= !!game.moves.length;
    $('shape').value = size;
    $('shape').disabled = !!day;
    $('day').setAttribute('aria-pressed',!!day);
    challenge(day,game.seconds);
    save();
    paint();
  }

  function position(x,y) {
    return across ? [y,x] : [x,y];
  }
  const square = i => position(i%game.w,Math.floor(i/game.w));
  function announceHint() {
    const clues = [...board.querySelectorAll('.clue')];
    if (clues.length) $('said').textContent = clues.map(tile=>tile.getAttribute('aria-label')).join(', ');
  }
  function fit() {
    const {w,cells} = game, h = cells.length/w;
     
     
    const rest = desk.offsetHeight-board.offsetHeight+3, whole = Math.min(innerHeight,Soli.height())-rest;
    const room = Soli.height()-desk.getBoundingClientRect().top-scrollY-rest;
    const width = board.parentElement.clientWidth;
    const previous = across;
    across = innerWidth > innerHeight;
    const [cols,rows] = position(w,h);
    const rowHeight = Math.min(Math.min(93,width/cols)*1.26,Math.max(36,Math.min(44,whole/rows),room/rows));
     
    const colWidth = Math.min(width/cols,Math.max(rowHeight/1.26,Math.min(44,rowHeight)));
    board.style.width = colWidth*cols+'px';
    board.style.height = rowHeight*rows+'px';
     
    board.style.setProperty('--face-width',rowHeight*.82+'px');
    board.style.setProperty('--cols',cols);
    board.style.setProperty('--rows',rows);
    if (previous !== across) {
       
      const focus = document.activeElement, tiles = [];
      for (const tile of board.querySelectorAll('button')) {
        const [x,y] = square(+tile.dataset.i), index = y*cols+x;
        tile.style.gridArea = (y+1)+' / '+(x+1);
        tile.setAttribute('aria-label',tile.dataset.symbol+' '+(index+1));
        tiles[index] = tile;
      }
      if (previous != null || across) tiles.forEach(tile=>board.append(tile));
      if (tiles.includes(focus) && focus) focus.focus({preventScroll:true});
      announceHint();
    }
    draw();
  }

   
  function draw() {
    board.querySelector('svg')?.remove();
    if (!route) return;
    const {w,cells} = game, h = cells.length/w;
    const coord = (v,n,extent) => v<0 ? -7 : v>=n ? extent+7 : (v+.5)*extent/n;
    const [cols,rows] = position(w,h);
    const points = route.map(([i,j]) => {
      const [x,y] = position(i,j);
      return [coord(x,cols,board.clientWidth),coord(y,rows,board.clientHeight)];
    });
    const dots = [points[0],points.at(-1)].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="6"/>`).join('');
    board.insertAdjacentHTML('beforeend',`<svg aria-hidden="true"><polyline points="${points.join(' ')}"/>${dots}</svg>`);
  }

  function clear() {
    clearTimeout(timer);
    picked = route = null;
    if (!finished) {
      $('said').textContent = $('reason').textContent = '';
      $('pairs').hidden = false;
    }
    board.querySelector('svg')?.remove();
    for (const tile of board.querySelectorAll('[aria-pressed=true],.clue')) {
      tile.setAttribute('aria-pressed',false);
      tile.classList.remove('clue');
    }
    board.querySelectorAll('.leaving').forEach(tile=>tile.remove());
  }

  const tileAt = i => board.querySelector('[data-i="'+i+'"]');
  let finished=false;
  function paint(removed) {
    EndShow.reset();
    clear();
    const {cells,moves,left} = game;
    const total = cells.length/2, remaining = cells.filter(Boolean).length/2;
    const end = !remaining ? t.won : !Connect.hint(game) ? t.stuck : '';
    $('pairs').textContent = $('count').textContent = (total-remaining)+' / '+total;
    $('reason').textContent = end;
    $('outcome').textContent = remaining ? t.over : t.won;
    $('cause').textContent = remaining ? end : '';
    $('cause').hidden = !remaining;
    const time = $('link-time');
    time.hidden = remaining > 0 || !game.seconds;
    if (!time.hidden) {
      const best = book.times?.[game.helped ? 'help' : 'solo'];
      time.hidden = best == null;
      if (!time.hidden) time.textContent = (game.helped ? t.helpTime : t.soloTime)+' '+Math.floor(best/60)+':'+String(best%60).padStart(2,'0');
    }
    finished=!!end;
    $('undo').disabled = !moves.length;
    $('shuffle').hidden = !remaining;
    $('shuffle').disabled = !left;
    $('left').textContent = left;
    $('hint').disabled = !!end;
    board.classList.toggle('cleared',!remaining);
     
    let lastPair=removed;
    if (!remaining && !lastPair && moves.length) {
      const previous=moves.at(-1).cells;
      const indices=previous.flatMap((face,i)=>face ? [i] : []);
      if (indices.length===2) lastPair={pair:indices,face:previous[indices[0]]};
    }
    if (removed) {
       
      for (const i of removed.pair) {
        const tile = tileAt(i);
        tile.className = 'leaving';
        tile.disabled = true;
      }
    } else {
      board.replaceChildren();
      across = null;
    }
    if (!removed) cells.forEach((value,i) => {
      if (!value && !lastPair?.pair.includes(i)) return;
      const tile = document.createElement('button'), face = (value || lastPair.face)-1;
      tile.dataset.i = i;
      tile.dataset.face = face+1;
      tile.style.setProperty('--col',face%9);
      tile.style.setProperty('--row',Math.floor(face/9));
      tile.setAttribute('aria-pressed',false);
      const mark = face<27 ? [7,25,16][Math.floor(face/9)]+face%9 : face-27;
      tile.dataset.symbol = t.faces ? (face<27
        ? t.faces[Math.floor(face/9)].replace('{}',face%9+1)
        : t.faces[face-24]) + ', ' + t.place : String.fromCodePoint(0x1f000+mark);
      if (!value) {
        tile.className = 'leaving';
        tile.disabled = true;
      }
      board.append(tile);
    });
    if (removed || !remaining) {
      route = game.last;
      if (remaining) timer = setTimeout(clear,440);
    }
    if (removed) draw(); else fit();
    $('said').textContent = end;
    if (end && removed) Soli.show();
    if (end) EndShow.review(t,end,{board,anchor:$('pairs').parentElement,panel:result,
      won:!remaining && !!removed});
  }

  function nearest(i,dx=0,dy=0) {
    const [x,y] = square(i);
    let best, distance = Infinity;
    for (const tile of board.querySelectorAll('button:enabled')) {
      const [u,v] = square(+tile.dataset.i);
      if ((dx || dy) && (u-x)*dx+(v-y)*dy <= 0) continue;
      const d = (u-x)**2+(v-y)**2;
      if (d < distance) { best = tile; distance = d; }
    }
    return best;
  }
  board.onkeydown = e => {
    const step = {ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if (!step || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    nearest(+e.target.dataset.i,...step)?.focus();
  };
  function remember() {
    game.moves.push({cells:game.cells.slice(),left:game.left});
    if (game.day) game.ms ??= 0;
    Soli.played();
  }
  board.onclick = e => {
    const target = e.target.closest('button');
    if (!target || target.disabled) return;
    refresh();
    const tile = tileAt(target.dataset.i);
    if (!tile || tile.disabled || finished) return;
    if (game.day && game.ms == null) {
      game.ms = 0;
      save();  
    } else tick();
    const a = picked, b = +tile.dataset.i;
    const line = a == null ? null : Connect.path(game,a,b);
    clear();
    if (a === b) return;
    if (!line) {
      picked = b;
      tile.setAttribute('aria-pressed',true);
      if (a != null && game.cells[a] === game.cells[b]) {
        $('pairs').hidden = true;
        $('said').textContent = $('reason').textContent = t.noPath;
        if (!reduced.matches) tile.animate({translate:['0 -3px','0 0']},{duration:160,easing:'ease-out'});
      }
      return;
    }
    remember();
    const face = game.cells[b];
    game.cells[a] = game.cells[b] = 0;
    game.last = line;
    if (game.day && !game.cells.some(Boolean)) {
      game.seconds = Math.min(86399,Math.max(1,Math.round(game.ms/1000)));
      const field = game.helped ? 'help' : 'solo';
      book.times ||= {};
      book.times[field] = Math.min(book.times[field] ?? Infinity,game.seconds);
      challenge(game.day,game.seconds);
    }
    save();
    paint({pair:[a,b],face});
    if (e.detail === 0) (nearest(b) || $('again')).focus();
  };
  let plan = [];  
  $('hint').onclick = e => {
    refresh();
    clear();
    const pair = (plan = Connect.way(game,plan) || [])[0] || Connect.hint(game);
    if (!pair) return;
    if (!game.helped) { game.helped = true; save(); }
    pair.forEach(i=>tileAt(i).classList.add('clue'));
    route = Connect.path(game,...pair);
    draw();
    Soli.show();
    if (e.detail === 0) tileAt(pair[0]).focus();
    announceHint();
  };
  $('shuffle').onclick = () => {
    refresh();
    if (!game.left || !game.cells.some(Boolean)) return;
    game.helped = true;
    remember();
    game.left--;
    game.cells = Connect.shuffle(game).cells;
    save();
    paint();
    if (!reduced.matches) board.animate({opacity:[.5,1]},260);
  };
  $('undo').onclick = () => {
    refresh();
    const previous = game.moves.pop();
    if (!previous) return;
    Object.assign(game,previous);
    if (game.seconds) challenge(game.day);
    delete game.seconds;
    save();
    paint();
  };
  $('day').onclick = () => open(regularSize,game.day === Soli.dealDate() ? '' : Soli.dealDate());
  $('shape').onchange = e => open(+e.target.value,'');
  function restart() { open(game.size,game.day && Soli.dealDate(),true); }
  $('new').onclick = () => {
    refresh();
    if (!game.moves.length || !game.cells.some(Boolean)) restart();
    else Soli.confirmNew(t,() => { refresh(); restart(); });
  };
  $('again').onclick = () => {
    refresh();
    if (result.hidden) return;
    restart();
  };
  refresh();
  const day = Soli.dealDate();
  regularSize = book.size ?? 1;
  open(regularSize,new URLSearchParams(location.search).has('daily') ||
    (book.active === 'daily' && book.daily?.day === day) ? day : '');
  function pause() {
    const running = last != null;
    refresh();
    if (running) save(true);
    last = null;
  }
  function resume() {
    refresh();
    tick();
  }
  addEventListener('storage',e => { if (e.key === key) refresh(); });
  document.addEventListener('visibilitychange',() => document.hidden ? pause() : resume());
  addEventListener('pagehide',() => { if (!document.hidden) pause(); });
  addEventListener('pageshow',e => { if (e.persisted) resume(); });
  const observer = new ResizeObserver(fit);
  for (const el of document.querySelectorAll('.head,.bar,#daily-line,.link-controls')) observer.observe(el);
  addEventListener('resize', fit);
})();
