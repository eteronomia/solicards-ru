 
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
 
var Sudoku = (() => {
  const all = 1022, nine = Array.from({length:9}, (_,i) => i);
  const rows = nine.map(r => nine.map(c => r*9+c));
  const cols = nine.map(c => nine.map(r => r*9+c));
  const boxes = nine.map(b => nine.map(i => 27*Math.floor(b/3)+3*(b%3)+9*Math.floor(i/3)+i%3));
  const units = [...rows,...cols,...boxes], cells = rows.flat();
  const peers = cells.map(i => [...new Set(units.filter(u => u.includes(i)).flat())].filter(j => j!==i));
  const size = Array.from({length:1024}, (_,x) => x.toString(2).split('1').length-1);
  const digit = bit => 31-Math.clz32(bit);
  const digits = mask => nine.map(i => i+1).filter(d => mask & (1<<d));
  const initial = board => board.map((v,i) => v ? 0 : peers[i].reduce((m,j) => m & ~(1<<board[j]),all));
  function single(m) {
    for (const i of cells) if (size[m[i]]===1) return {i,d:digit(m[i]),kind:'single',from:peers[i]};
    for (const [k,u] of units.entries()) {
      let seen=0, twice=0;
      for (const i of u) { twice |= seen & m[i]; seen |= m[i]; }
      const only = seen & ~twice;
      if (only) {
        const d = digit(only);
        return {i:u.find(i => m[i] & (1<<d)),d,kind:['row','col','box'][Math.floor(k/9)],from:u};
      }
    }
  }
   
  function cut(m,level,kind,from,unit,mask) {
    const out = unit.filter(i => m[i] & mask && !from.includes(i));
    if (out.length) return {level,kind,from,out,mask};
  }
  function locks(m) {
    for (const u of units) {
      const pairs = u.filter(i => size[m[i]]===2);
      for (const a of pairs) for (const b of pairs) if (b>a && m[a]===m[b]) {
        const step = cut(m,1,'pair',[a,b],u,m[a]);
        if (step) return step;
      }
    }
    for (const unit of units) {
      const pairs = new Map(), box = boxes.includes(unit);
      for (let bit=2; bit<=512; bit*=2) {
        const from = unit.filter(i => m[i]&bit);
        if (!from.length) continue;
         
        if (from.length===2) {
          const key = from.join();
          if (pairs.has(key)) {
            const keep = bit|pairs.get(key);
            const mask = (m[from[0]]|m[from[1]]) & ~keep;
            if (mask) return {level:1,kind:'hidden',from,out:from.filter(i => m[i]&mask),mask,keep};
          }
          pairs.set(key,bit);
        }
        const first=from[0];
        const targets = box ? [rows[Math.floor(first/9)],cols[first%9]] :
          [boxes[Math.floor(first/27)*3+Math.floor(first%9/3)]];
        for (const target of targets) if (from.every(i => target.includes(i))) {
          const step = cut(m,1,box?'point':'claim',from,target,bit);
          if (step) return step;
        }
      }
    }
  }
  function advanced(m) {
    for (const u of units) {
      const small = u.filter(i => m[i] && size[m[i]]<=3);
      for (const a of small) for (const b of small) if (b>a) for (const c of small) if (c>b) {
        const mask = m[a]|m[b]|m[c];
        if (size[mask]===3) {
          const step = cut(m,2,'triple',[a,b,c],u,mask);
          if (step) return step;
        }
      }
    }
    for (const lines of [rows,cols]) for (let bit=2; bit<=512; bit*=2) {
      const across = lines===rows ? cols : rows;
      const pairs = new Map();
      for (const line of lines) {
        const places = nine.filter(i => m[line[i]]&bit);
        if (places.length!==2) continue;
        const key = places.join(), corners = places.map(i => line[i]);
        if (pairs.has(key)) {
          const step = cut(m,2,'wing',pairs.get(key).concat(corners),places.flatMap(i => across[i]),bit);
          if (step) return step;
        }
        pairs.set(key,corners);
      }
    }
  }
   
   
  function chain(m,limit) {
    for (const start of cells) if (size[m[start]]===2) for (const d of digits(m[start])) {
      const end = 1<<d, queue = [[[start],m[start]^end]], visited = new Set();
      for (const [path,link] of queue) {
        const tail = path.at(-1);
        for (const i of peers[tail]) {
          if (size[m[i]]!==2 || !(m[i]&link) || path.includes(i)) continue;
          const other = m[i]^link, key = i*1024+other;
          if (visited.has(key)) continue;
          visited.add(key);
          const next = path.concat(i);
          if (other===end && next.length>=3) {
            const step = cut(m,next.length===3 ? 2 : 3,'chain',next,peers[start].filter(j => peers[i].includes(j)),end);
            if (step) return step;
          }
          if (next.length<(limit===2 ? 3 : 10)) queue.push([next,other]);
        }
      }
    }
  }
   
   
   
  function colour(m) {
    for (let bit=2; bit<=512; bit*=2) {
      const links = new Map();
      for (const unit of units) {
        const pair = unit.filter(i => m[i]&bit);
        if (pair.length!==2) continue;
        for (const i of pair) {
          if (!links.has(i)) links.set(i,[]);
          links.get(i).push(pair[0]===i ? pair[1] : pair[0]);
        }
      }
      const side = new Map();
      for (const start of links.keys()) {
        if (side.has(start)) continue;
        const from = [start];
        side.set(start,0);
        for (const i of from) for (const j of links.get(i)) if (!side.has(j)) {
          side.set(j,1-side.get(i));
          from.push(j);
        }
        if (from.length<4) continue;
        const both = cells.filter(i => (m[i]&bit) && !from.includes(i) &&
          [0,1].every(c => from.some(j => side.get(j)===c && peers[i].includes(j))));
        if (both.length) return {level:4,kind:'colour',from,blue:from.filter(i=>side.get(i)),out:both,mask:bit};
      }
    }
  }
  function hint(board,limit=4) {
    const m = initial(board), steps = [];
    let grade = 0;
    for (;;) {
      const place = single(m);
      if (place) return {...place,steps,grade};
      const step = limit>=1 && locks(m) || limit>=2 && advanced(m) || limit>=2 && (chain(m,2) || limit>=3 && chain(m,3)) || limit>=4 && colour(m);
      if (!step) return null;
      steps.push(step);
      grade = Math.max(grade,step.level);
      for (const i of step.out) m[i] &= ~step.mask;
    }
  }
  function solve(puzzle,limit=4) {
    const board = Array.from(puzzle,Number);
    let grade = 0;
    while (board.includes(0)) {
      const step = hint(board,limit);
      if (!step) return null;
      grade = Math.max(grade,step.grade);
      board[step.i] = step.d;
    }
    return {board,grade};
  }
  return {peers,units,initial,digits,hint,solve,locks};
})();
if (typeof module!=='undefined') module.exports = Sudoku;
 
 
var Killer = (S => {
  const {peers,units,digits} = S, cells = peers.map((_,i) => i), nine = cells.slice(0,9);
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  const size = Array.from({length:1024}, (_,x) => digits(x).length);
  const add = Array.from({length:1024}, (_,x) => digits(x).reduce((a,d) => a+d,0));
  const name = Array.from({length:1024}, (_,x) => digits(x).join(''));
  const every = Array.from({length:511}, (_,x) => 2*x+2).sort((a,b) => name[a]<name[b] ? -1 : 1);  
   
  const sets = (n,sum,used=0) => every.filter(x => size[x]===n && add[x]===sum && !(x & used));
  const memo = new Map();
  function any(n,sum,used) {
    const key = n+','+sum+','+used;
    if (!memo.has(key)) memo.set(key,sets(n,sum,used).reduce((a,x) => a|x,0));
    return memo.get(key);
  }

   
   
  const steps = cells.flatMap(i => i%9<8 ? [[i,i+1]] : []).concat(cells.flatMap(i => i<72 ? [[i,i+9]] : []));
  function read(line) {
    const solution = Array(81).fill(0), of = cells.slice();
    for (const r of nine) for (const c of nine) solution[r*9+c] = r<8 && c<8 ? +line[24+r*8+c] :
      45-(c===8 ? nine.slice(0,8).reduce((a,k) => a+solution[r*9+k],0) : nine.slice(0,8).reduce((a,k) => a+solution[k*9+c],0));
    steps.forEach(([a,b],n) => {
      if (letters.indexOf(line[Math.floor(n/6)])>>(5-n%6) & 1) {
        const from=of[b], to=of[a];
        of.forEach((x,i) => { if (x===from) of[i]=to; });
      }
    });
    return build(of,solution);
  }
  function build(of,solution) {
    const names = [...new Set(of)];
    const cages = names.map(n => {
      const own = cells.filter(i => of[i]===n);
      return {cells:own,sum:own.reduce((a,i) => a+solution[i],0)};
    });
    return {cages,of:of.map(n => names.indexOf(n)),solution};
  }
  function write({of,solution}) {
    let line='';
    for (let n=0;n<144;n+=6) line += letters[steps.slice(n,n+6).reduce((a,[x,y]) => 2*a+(of[x]===of[y] ? 1 : 0),0)];
    return line+nine.slice(0,8).map(r => solution.slice(r*9,r*9+8).join('')).join('');
  }
   
  const sound = line => /^[\w-]{24}[1-9]{64}$/.test(line) && units.every((u,_,all,b=read(line).solution) => new Set(u.map(i => b[i])).size===9 && u.every(i => b[i]>0 && b[i]<10));
   
  function turn(p,k) {
    const from = i => {
      let r=Math.floor(i/9), c=i%9;
      if (k&1) r=8-r;
      if (k&2) c=8-c;
      return k&4 ? c*9+r : r*9+c;
    };
    return build(cells.map(i => p.of[from(i)]),cells.map(i => k&8 ? 10-p.solution[from(i)] : p.solution[from(i)]));
  }

   
  function left(cage,board) {
    let sum=cage.sum, used=0;
    const open = cage.cells.filter(i => { if (!board[i]) return true; sum-=board[i]; used|=1<<board[i]; });
    return {open,sum,used};
  }
  function initial(p,board) {
    const m = S.initial(board);
    for (const cage of p.cages) {
      const {open,sum,used} = left(cage,board), mask = any(open.length,sum,used);
      for (const i of open) m[i] &= mask;
    }
    return m;
  }
   
  function fit(p,m,open,sum) {
    const can = open.map(() => 0), pick = [];
    let must = 1022;
    const clash = (k,d) => pick.some((x,j) => j<k && x===d && (p.of[open[j]]===p.of[open[k]] || peers[open[k]].includes(open[j])));
    (function go(k,sum) {
      const last = k===open.length-1;
      for (let d = last ? sum : 1; d<=9 && d<=sum; d++) {
        if (m[open[k]] & (1<<d) && !clash(k,d)) {
          pick[k]=d;
          if (last) { let mask=0; pick.forEach((x,j) => { can[j]|=1<<x; mask|=1<<x; }); must &= mask; }
          else go(k+1,sum-d);
          pick.length=k;
        }
        if (last) break;
      }
    })(0,sum);
    return {can,must};
  }
  const cut = (level,kind,from,m,list,more) => {
    const cuts = list.filter(([i,mask]) => m[i] & mask).map(([i,mask]) => [i,m[i] & mask]);
    return cuts.length ? [{level,kind,from,cuts,...more}] : [];
  };
  const names = ['row','col','box'];

   
  function singles(p,board,m) {
    const found = [];
    for (const cage of p.cages) {
      const {open,sum} = left(cage,board);
      if (open.length===1) found.push({i:open[0],d:sum,kind:cage.cells.length>1 ? 'last' : 'one',from:cage.cells,uses:[],sum:cage.sum,have:cage.sum-sum});
    }
    for (const i of cells) if (size[m[i]]===1) {
      const {open,sum,used} = left(p.cages[p.of[i]],board), mask = any(open.length,sum,used);
      found.push({i,d:digits(m[i])[0],kind:size[mask]<size[1022 & ~used] ? 'fits' : 'single',from:peers[i],uses:[[i,1022]],mask});
    }
    units.forEach((u,k) => {
      let once=0, twice=0;
      for (const i of u) { twice |= once & m[i]; once |= m[i]; }
      for (const d of digits(once & ~twice)) found.push({i:u.find(i => m[i] & (1<<d)),d,kind:names[Math.floor(k/9)],from:u,uses:u.map(i => [i,1<<d])});
    });
    return found;
  }
   
  function combine(p,board,m) {
    const found = [];
    for (const cage of p.cages) {
      const {open,sum} = left(cage,board);
      if (open.length<2) continue;
      const {can,must} = fit(p,m,open,sum), uses = open.map(i => [i,1022]);
      found.push(...cut(1,'sets',open,m,open.map((i,k) => [i,1022 & ~can[k]]),{uses,sum}));
      const place = digits(must).map(d => [d,open.filter((i,k) => can[k] & (1<<d))]);
      for (const [d,at] of place) if (at.length===1) found.push({level:1,i:at[0],d,kind:'need',from:open,uses,sum});
      units.forEach((u,k) => {
        const mask = place.reduce((a,[d,at]) => at.length>1 && at.every(i => u.includes(i)) ? a|1<<d : a,0);
        if (mask) found.push(...cut(1,'must-'+names[Math.floor(k/9)],open,m,u.filter(i => !open.includes(i)).map(i => [i,mask]),{uses,sum,mask}));
      });
    }
     
    const step = S.locks(m);
    if (step) {
      const near = units.filter(u => step.from.every(i => u.includes(i))).flat();
      found.push({...step,cuts:step.out.map(i => [i,m[i] & step.mask]),uses:step.kind==='pair' ? step.from.map(i => [i,1022]) :
        near.filter(i => !step.from.includes(i)).map(i => [i,step.keep || step.mask])});
    }
    return found;
  }
   
  const blocks = [];
  for (const n of [1,2,3,4]) for (const line of [0,9]) for (let k=0;k+n<=9;k++) blocks.push([n,names[line/9],units.slice(line+k,line+k+n).flat()]);
  for (const k of nine) blocks.push([1,'box',units[18+k]]);
  for (const k of nine) for (const j of [k+1,k+3]) if (j<9 && (j===k+3 || k%3<2)) blocks.push([2,'box',units[18+k].concat(units[18+j])]);
  blocks.sort((a,b) => a[0]-b[0]);
  function zones(p) {
    return p.zones ||= blocks.map(([n,kind,area]) => {
      const zone = {n,kind,area,inside:0,touch:0,inner:[],outer:[]};
      p.cages.forEach((cage,k) => {
        const own = cage.cells.filter(i => area.includes(i));
        if (!own.length) return;
        zone.touch+=cage.sum;
        if (own.length===cage.cells.length) zone.inside+=cage.sum;
        else { zone.inner.push(...own); zone.outer.push(...cage.cells.filter(i => !area.includes(i))); }
      });
      return zone;
    }).filter(z => Math.min(z.inner.length,z.outer.length)<5 && z.inner.length);
  }
  function rule45(p,board,m) {
    const found = [];
    for (const z of zones(p)) for (const [kind,list,sum] of [['in',z.inner,45*z.n-z.inside],['out',z.outer,z.touch-45*z.n]]) {
      if (list.length>4) continue;
      const open = list.filter(i => !board[i]), have = list.reduce((a,i) => a+board[i],0), rest = sum-have;
      const more = {zone:z.kind,n:z.n,total:45*z.n,touch:z.touch,have,rest,area:z.area};
      if (open.length===1) found.push({level:2,i:open[0],d:rest,kind,from:z.area,uses:[],...more});
      else if (open.length>1 && open.length<4) {
        const {can} = fit(p,m,open,rest);
        found.push(...cut(2,kind+'-more',z.area,m,open.map((i,k) => [i,1022 & ~can[k]]),{uses:open.map(i => [i,1022]),open,...more}));
      }
    }
    return found;
  }
  const next = [singles,combine,rule45];

   
  function solve(p,limit=2) {
    const board = cells.map(() => 0), off = cells.map(() => 0), count=[0,0,0];
    let grade = 0;
    while (board.includes(0)) {
      const m = initial(p,board).map((x,i) => x & ~off[i]);
      let found;
      for (let level=0; level<=limit; level++) {
        found = next[level](p,board,m);
        if (found.length) { grade=Math.max(grade,level); break; }
      }
      if (!found.length) return {board,off};
      for (const step of found) {
        count[step.level||0]++;
        if (step.cuts) for (const [i,mask] of step.cuts) off[i]|=mask;
        else if (step.d<1 || step.d>9 || board[step.i] && board[step.i]!==step.d) return {board,off};
        else board[step.i]=step.d;
      }
    }
    return {board,grade,count};
  }
   
  function hint(p,board,limit=2) {
    const m = initial(p,board), base = m.slice(), taken = [];
    for (let round=0; round<40; round++) {
      const found = next.slice(0,limit+1).flatMap(f => f(p,board,m));
      const proofs = found.filter(f => f.i!=null).map(goal => {
        const need = new Set(), ask = uses => uses.forEach(([i,mask]) => taken.forEach((s,k) => {
          if (!need.has(k) && s.cuts.some(([j,x]) => j===i && x & mask)) { need.add(k); ask(s.uses); }
        }));
        ask(goal.uses);
        return {...goal,steps:taken.filter((_,k) => need.has(k))};
      });
      if (proofs.length) return proofs.reduce((a,b) => b.steps.length+(b.level||0)/3 < a.steps.length+(a.level||0)/3 ? b : a);
      const fresh = found.filter(s => s.cuts);
      if (!fresh.length) return null;
      for (const s of fresh) {
         
        s.cuts = s.cuts.map(([i,mask]) => [i,mask & m[i]]).filter(c => c[1]);
        if (!s.cuts.length) continue;
        taken.push(s);
        for (const [i,mask] of s.cuts) m[i] &= ~mask;
      }
    }
    return null;
  }
  return {sets,read,write,sound,build,turn,left,initial,fit,singles,hint,solve,zones,size};
})(typeof require==='function' ? require('./sudoku-rules.js') : Sudoku);
if (typeof module!=='undefined') module.exports = Killer;
 
 
var KillerArt = (() => {
  const inset=8, turns=[[1,0],[0,1],[-1,0],[0,-1]];
   
  function corners(cells,gap=inset) {
    const own = (x,y) => x>=0 && x<9 && cells.includes(y*9+x);
    const [x0,y0] = [cells[0]%9,Math.floor(cells[0]/9)], points = [[x0*100+gap,y0*100+gap]];
    let x=x0, y=y0, d=0;
    for (;;) {
      x+=turns[d][0]; y+=turns[d][1];
      if (x===x0 && y===y0) return points;
      const [ax,ay]=turns[d], [bx,by]=turns[(d+1)%4];
      const ahead = side => own(x+(ax+side*bx-1)/2,y+(ay+side*by-1)/2);
      const next = !ahead(1) ? (d+1)%4 : ahead(-1) ? (d+3)%4 : d;
      if (next!==d) {
        const [cx,cy]=turns[(next+1)%4];
        points.push([x*100+gap*(bx+cx),y*100+gap*(by+cy)]);
      }
      d=next;
    }
  }
   
  function runs({cells,sum}) {
    const p = corners(cells), [x,y] = p[0];
    const list = p.map((a,k) => [a,p[k+1] || [x,y+22]]);
    list[0] = [[x+(sum>9 ? 38 : 21),y],list[0][1]];
    return list;
  }
   
  const dashes = cage => runs(cage).flatMap(([[x,y],[X,Y]]) => {
    const long=Math.abs(X-x)+Math.abs(Y-y), n=Math.max(1,Math.round(long/17)), step=long/n, dash=step*.29;
    const at = s => [x+(X-x)*s/long,y+(Y-y)*s/long];
    return Array.from({length:n+1},(_,k) => [...at(Math.max(0,k*step-dash)),...at(Math.min(long,k*step+dash))]);
  });
  const n = v => Math.round(v*10)/10;
  const path = cages => cages.flatMap(dashes).map(([x,y,X,Y]) => 'M'+n(x)+' '+n(y)+(y===Y ? 'H'+n(X) : 'V'+n(Y))).join('');
  const outline = cage => 'M'+runs(cage).map(([a],k) => a.map(n).join(' ')).join('L')+'L'+runs(cage).at(-1)[1].map(n).join(' ');
  const label = ({cells,sum},low=26) => ({x:cells[0]%9*100+inset,y:Math.floor(cells[0]/9)*100+low,text:String(sum)});
  const labels = (cages,low) => cages.map(c => { const {x,y,text}=label(c,low); return `<text x="${x}" y="${y}">${text}</text>`; }).join('');
   
  function sheet(p,board=[],ink='#000') {
    let lines='';
    for (let k=0;k<=9;k++) lines+=`<path d="M${k*100} 0V900M0 ${k*100}H900" stroke-width="${k%3 ? 1.5 : 7}"${k%3 ? ' opacity=".55"' : ''}/>`;
    return `<g fill="none" stroke="${ink}">${lines}<path d="${path(p.cages)}" stroke-width="2.6"/></g><g fill="${ink}" font-size="27" font-weight="600">${labels(p.cages)}</g>`+
      `<g fill="${ink}" font-size="60" text-anchor="middle">${board.map((v,i) => v ? `<text x="${i%9*100+50}" y="${Math.floor(i/9)*100+79}">${v}</text>` : '').join('')}</g>`;
  }
  return {corners,runs,dashes,path,outline,label,labels,sheet};
})();
if (typeof module!=='undefined') module.exports = KillerArt;
 
function sudokuControls(keys, number, note, print, putDown) {
  const $ = id => document.getElementById(id);
  const sdk = document.querySelector('.sdk'), status = sdk.querySelector('.sdk-status');
  const bar = document.querySelector('.bar'), paper = sdk.querySelector('.sdk-paper');
  const narrow = matchMedia('(max-width:760px)');
  const sideways = matchMedia('(orientation:landscape) and (max-height:500px) and (min-width:500px) and (pointer:coarse)');
  function fit() {
    const phone = narrow.matches && !sideways.matches && !document.body.classList.contains('embed');
    if (phone !== bar.contains(status)) {
      $('pause').classList.toggle('help',phone);
      if (phone) bar.querySelector('h1').after(status);
      else sdk.prepend(status);
    }
    if (!narrow.matches || sideways.matches || sdk.classList.contains('solved')) {
      paper.style.removeProperty('--room');
      return;
    }
     
    const bottom = $('keys').getBoundingClientRect().bottom + scrollY;
    const padding = parseFloat(getComputedStyle(sdk.parentElement).paddingBottom);
    const room = Math.floor(innerHeight - bottom + paper.getBoundingClientRect().height - padding);
    paper.style.setProperty('--room',room+'px');
  }
   
  sdk.parentElement.addEventListener('click',e => { if (!e.target.closest('button,a,select,input,#grid')) putDown(); });
  const sizes = new ResizeObserver(fit);
  for (const row of [document.querySelector('.head'),bar,$('daily-line'),status,$('talk'),sdk.querySelector('.sdk-tools'),$('keys')]) {
    if (row) sizes.observe(row);
  }
   
   
  sideways.addEventListener('change',() => {
    if (!sideways.matches && sdk.getBoundingClientRect().bottom>0 && !document.body.classList.contains('embed')) {
      scrollTo({top:0,behavior:'instant'});
    }
  });
  addEventListener('resize',fit);
  fit();

   
  $('grid').addEventListener('focusin',({target}) => {
    if (!Soli.keyed(target)) return;
    const r=target.getBoundingClientRect();
    if (r.top<0 || r.bottom>innerHeight) target.scrollIntoView({block:'nearest'});
  });

   
  let press, skip;
  function cancel() {
    if (!press) return;
    clearTimeout(press.timer);
    press.key.classList.remove('holding');
    skip = press.key;
    press = null;
  }
  addEventListener('pointerdown',() => { cancel(); skip=null; },true);
  addEventListener('blur',cancel);
  addEventListener('scroll',cancel);
  addEventListener('keydown',cancel);
  keys.forEach((key,i) => {
    key.onpointerdown = e => {
      if (!e.isPrimary || e.button || !note()) return;
      key.setPointerCapture(e.pointerId);
      press={key,id:e.pointerId,x:e.clientX,y:e.clientY,
        timer:setTimeout(()=>key.classList.add('holding'),500)};
    };
    const outside = e => Math.hypot(e.clientX-press.x,e.clientY-press.y)>12 ||
      !key.contains(document.elementFromPoint(e.clientX,e.clientY));
    key.onpointermove = e => {
      if (press?.id===e.pointerId && outside(e)) cancel();
    };
    key.onpointercancel = key.onlostpointercapture = cancel;
    key.oncontextmenu = e => { if (press?.key===key) e.preventDefault(); };
    key.onpointerup = e => {
      if (press?.id!==e.pointerId) return;
      const held=key.classList.contains('holding'), valid=!outside(e);
      cancel();
      if (valid && held) note(i+1);
      else if (valid) skip=null;
    };
    key.onclick = e => {
      if (skip!==key || !e.detail) number(i+1);
    };
  });

   
  if (!$('print')) return fit;
  $('print-current').onclick = () => {
    $('prefs').close();
    print(true);
    window.print();
  };
  $('print').onclick = () => { print(false); window.print(); };
  addEventListener('afterprint',()=>print(false));
  return fit;
}
 
 
(() => {
  const $ = id => document.getElementById(id), t = JSON.parse($('cfg').textContent);
  try {
    const look = JSON.parse(Soli.store.getItem('solicards-look'));
    if (look?.table) document.documentElement.dataset.table=look.table;
  } catch {}
  const challenge = Soli.challenge(t,'killer',() => {
    const own = read('');
    return { started:g.started || g.paused, resume:own?.started && !own.won ? regular : null };
  }), key = 'solicards-killer';
  const list81 = (a,most) => Array.isArray(a) && a.length===81 && a.every(n => Number.isInteger(n) && n>=0 && n<=most);
   
  const read = suffix => {
    try {
      const saved=JSON.parse(Soli.store.getItem(key+suffix));
      if (suffix!=='' && suffix!=='-daily') return saved;
      if (!saved || !t.lists[saved.level] || !list81(saved.board,9) || !list81(saved.marks,1023) || !Killer.sound(saved.line)) return null;
      for (const steps of ['undo','redo']) if (!Array.isArray(saved[steps])) saved[steps]=[];
      return saved;
    } catch { return null; }
  };
  const write = (suffix,v) => { try { Soli.store.setItem(key+suffix,JSON.stringify(v)); } catch {} };
  const prefs = {auto:true,errors:true,timer:true,sets:false,...read('-prefs')};
  const clock = sec => Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');
  const keys = [...$('keys').children], grid = $('grid'), opt = $('opt');
  const digitList = new Intl.ListFormat(Soli.script);
  const spell = mask => digitList.format(Sudoku.digits(mask).map(String));
  const fill = (text,...values) => values.reduce((s,v) => s.replace('{}',v),text);
  const cells = Array.from({length:81},(_,i) => {
    const b = document.createElement('button');
    b.onclick = () => select(i);
    grid.append(b);
    return b;
  });
  let g, p, solution, tip, last, loading = false;
  const cage = i => p.cages[p.of[i]];
  function tick() {
    const now = performance.now();
    if (last!=null) g.ms += now-last;
    last = g?.started && !g.paused && !g.won && !document.hidden ? now : null;
    if (g) Soli.write($('time'),clock(Math.floor(g.ms/1000)));
  }
  function save() {
    if (!g) return;
    tick();
    g.help=!!tip;
    write(g.date ? '-daily' : '',g);
    write('-active',!!g.date);
  }
  setInterval(tick,500);
  addEventListener('pagehide',save);
  document.addEventListener('visibilitychange',save);

   
  function reason(step) {
    const {kind,d,sum,have,mask,n,total,touch,rest} = step;
    const zone = () => (n===1 ? t[step.zone+'45'] : fill(t[{row:'rows',col:'cols',box:'boxes'}[step.zone]+'45'],n,total))+' ';
    switch (kind) {
      case 'last': return fill(t.lastCell,sum,have,d);
      case 'fits': return fill(t.cageFits,spell(mask),d);
      case 'sets': return fill(t.cageSets,sum);
      case 'must-row': return fill(t.mustRow,spell(mask));
      case 'must-col': return fill(t.mustCol,spell(mask));
      case 'must-box': return fill(t.mustBox,spell(mask));
      case 'in': return zone()+fill(t.inside,total-d,d);
      case 'in-more': return zone()+fill(t.insides,total-rest,rest);
      case 'out': return zone()+(have ? fill(t.known,touch,have,d) : fill(t.outside,touch,d));
      case 'out-more': return zone()+(have ? fill(t.knowns,touch,have,rest) : fill(t.outsides,touch,rest));
      case 'pair': case 'hidden': case 'point': case 'claim': return fill(t[kind],spell(step.keep || step.mask));
      case 'one': return fill(t.oneCell,d);
      case 'need': return fill(t.cageNeed,d);
      default: return fill(t[kind],d);
    }
  }
  function lesson() {
    if (!tip) return;
    const step = tip.steps[g.page] || tip;
     
    $('reason').textContent = reason(step.kind==='fits' && tip.steps.length ? {...step,kind:'single'} : step);
    $('step').hidden = !tip.steps.length;
    $('step').textContent = (g.page+1)+' / '+(tip.steps.length+1)+' ›';
    if (!tip.steps.length) return {...step,masks:[]};
    const m = Killer.initial(p,g.board), show = new Set([tip.i]);
    for (const prior of tip.steps.slice(0,g.page)) for (const [i,mask] of prior.cuts) m[i] &= ~mask;
    for (const [i] of step.cuts || []) show.add(i);
    for (const i of step.open || (step.area ? [] : step.from)) show.add(i);
    return {...step,masks:m.map((x,i) => show.has(i) && !g.board[i] ? x : 0),gone:new Map(step.cuts)};
  }
   
  function talk() {
    const own = g.selected<0 ? null : cage(g.selected);
    $('cage').hidden = !!tip || !!g.won;
    $('sum').textContent = own ? fill(t.cage,own.sum) : '';
    $('sets').hidden = !own || own.cells.length===1;
    $('sets').setAttribute('aria-pressed',prefs.sets);
    $('ways').replaceChildren();
    if (!own) { $('need').textContent = t.start; return; }
    const {open,sum,used} = Killer.left(own,g.board), fresh = open.length===own.cells.length;
    $('need').textContent = open.length ? own.cells.length===1 ? t.alone : fresh && open.length>1 ? fill(t.inCells,open.length) : open.length>1 ? fill(t.toGo,sum,open.length) : fill(t.toGo1,sum) :
      sum ? fill(t.cageMakes,own.sum-sum) : t.done;
    if ($('sets').hidden || !prefs.sets || !open.length) return;
    const ways = Killer.sets(open.length,sum,used);
    if (!ways.length) $('ways').textContent = t.none;
    $('ways').classList.toggle('long',open.length>4 || ways.length>8);
    $('ways').append(...ways.map(x => { const b=document.createElement('b'); b.textContent=Sudoku.digits(x).join(open.length>4 ? '' : '\u2009'); return b; }));
  }
  function draw() {
    const {board,marks,selected,locked,paused,won} = g, blocked = paused || won;
    const step = lesson(), match = locked || board[selected], full = !board.includes(0);
    const counts = Array(10).fill(0), mates = selected<0 ? [] : cage(selected).cells;
    cells.forEach((b,i) => {
      const v = board[i], wrong = v && v!==solution[i] && (prefs.errors || full || tip?.i===i);
      if (!wrong) counts[v]++;
      const classes = [wrong ? 'wrong' : ''];
      if (step) {
        if (step.from.includes(i)) classes.push('source-cell');
        if (step.open?.includes(i)) classes.push('chain-end');
        if (step.gone?.has(i)) classes.push('cut');
        if (step.i===i) classes.push('target');
      } else {
         
        if (!won && Sudoku.peers[selected]?.includes(i)) classes.push('peer');
        if (!won && mates.includes(i)) classes.push('mate');
        if (!won && v && v===match) classes.push('equal');
        if (i===selected) classes.push('chosen');
      }
      const mask = step?.masks[i] || marks[i];
      if (!v && mask) classes.push('notes');
      b.className = classes.join(' ');
      b.tabIndex = i===(selected<0 ? 0 : selected) ? 0 : -1;
      const notes = Sudoku.digits(mask);
      if (v || !mask) b.textContent = v || '';
      else b.innerHTML = notes.map(d => '<span style="grid-area:'+Math.ceil(d/3)+'/'+((d-1)%3+1)+'"'+
        (step?.gone?.get(i) & (1<<d) ? ' class="remove"' : '')+'>'+d+'</span>').join('');
      b.setAttribute('aria-label',(Math.floor(i/9)+1)+', '+(i%9+1)+' · '+fill(t.cage,cage(i).sum)+' · '+(v || (mask ? t.notes+' '+notes.join(', ') : t.empty))+(wrong ? ' · '+t.wrong : ''));
    });
    const lit = step ? step.i!=null && ['last','one','need'].includes(step.kind) || /^(sets|must)/.test(step.kind) ? cage(step.from[0]) : null : selected<0 ? null : cage(selected);
    $('active').setAttribute('d',lit && !won ? KillerArt.outline(lit) : '');
    grid.style.visibility = $('cages').style.visibility = paused ? 'hidden' : '';
    $('resume').hidden = !paused;
    $('time').hidden = !prefs.timer;
    $('progress').textContent = paused ? '' : board.filter(Boolean).length+' / 81';
    $('pause').disabled = blocked;
    $('undo').disabled = blocked || !g.undo.length;
    $('redo').disabled = blocked || !g.redo.length;
    $('erase').disabled = blocked || selected<0 || !(board[selected] || marks[selected]);
    $('notes').disabled = $('hint').disabled = $('sets').disabled = blocked;
    if ($('print-current')) $('print-current').disabled = paused;
    $('notes').setAttribute('aria-pressed',g.pencil);
    $('hint').setAttribute('aria-pressed',!!tip);
    $('lesson').hidden = !tip || paused;
    $('talk').style.visibility = paused ? 'hidden' : '';
    keys.forEach((k,i) => {
      k.disabled = blocked;
      k.classList.toggle('used',counts[i+1]>=9);
      k.classList.toggle('related',!blocked && !step && match===i+1);
      k.setAttribute('aria-pressed',locked===i+1);
    });
    talk();
     
    const words = $('lesson'), kept = parseFloat(getComputedStyle($('talk')).minHeight);
    words.style.fontSize = '';
    if (!words.hidden) for (let size = parseFloat(getComputedStyle(words).fontSize); size > 13 && $('talk').offsetHeight > kept + 1;) words.style.fontSize = --size + 'px';
     
    fitGrid();
    save();
  }
  function finish() {
    tick();
    g.won = Math.max(1,Math.floor(g.ms/1000));
    const stats = read('-stats') || {};
    const s = stats[g.level] ||= {wins:0,total:0,best:g.won,streak:0};
    s.wins++; s.total+=g.won; s.best=Math.min(s.best,g.won);
    const day = Date.parse(g.date || Soli.dealDate())/86400000;
    if (s.day==null || day>s.day) { s.streak = s.day===day-1 ? s.streak+1 : 1; s.day = day; }
    write('-stats',stats);
    g.stats = s;
    result();
  }
  function result() {
    const s = g.stats;
    grid.closest('.sdk').classList.add('solved');
    $('result').textContent = opt.selectedOptions[0].textContent+' · 81/81 · '+clock(g.won);
    $('wins').textContent = s.wins;
    $('streak').textContent = s.streak;
    $('best').textContent = clock(s.best);
    $('average').textContent = clock(Math.round(s.total/s.wins));
    const previous = g.date && read('');
    const resume = previous && !previous.won && (previous.started || previous.paused);
    $('again').textContent = resume ? t.back : t.anew;
    $('again').onclick = resume ? regular : () => fresh(g.level);
    challenge(g.date,g.won);
    EndShow.review(t,$('outcome').textContent+' · 81/81',{won:true,board:grid,anchor:grid.parentElement,panel:$('resultBox'),inline:true,plain:true});
  }
   
  const snapshot = () => ({board:g.board.slice(),marks:g.marks.slice(),selected:g.selected});
  function history(from,to) {
    if (!from.length) return;
    to.push(snapshot());
    Object.assign(g,from.pop());
    tip = null; g.locked=0;
    draw();
  }
  function enter(i,d,pencil=g.pencil,fromHint=false) {
    tip = null;
    if (i<0 || (!d && !g.board[i] && !g.marks[i]) || (pencil && d && g.board[i]) || (d && d===g.board[i])) return draw();
    g.undo.push(snapshot()); g.redo=[];
    if (d && pencil) g.marks[i] ^= 1<<d;
    else {
      g.board[i]=d; g.marks[i]=0;
       
      if (prefs.auto && d && (!prefs.errors || d===solution[i])) {
        for (const j of [...Sudoku.peers[i],...cage(i).cells]) g.marks[j] &= ~(1<<d);
      }
    }
    if (!fromHint) Soli.played();
    if (g.locked && g.board.filter((v,j)=>v===g.locked && (!prefs.errors || v===solution[j])).length>=9) {
      g.locked=0; g.selected=-1;
    }
    if (g.board.every((v,j)=>v===solution[j])) { g.selected=i; finish(); }
    draw();
  }
  function select(i) {
    if (!g || g.paused || g.won) return;
    tip=null; g.started=true;
    g.selected = i;  
    if (g.locked && !g.board[i]) enter(i,g.locked);
    else { g.locked=0; draw(); }
  }
  function number(d) {
    if (!g || g.paused || g.won) return;
    tip=null; g.started=true;
    if (g.locked || g.selected<0) {
      g.locked = g.locked===d ? 0 : d;
      g.selected=-1;
      draw();
    } else enter(g.selected,d);
  }
   
  function putDown() {
    if (!g || g.paused || g.won || tip || g.selected<0 && !g.locked) return;
    g.selected=-1; g.locked=0;
    draw();
  }
  $('erase').onclick = () => enter(g.selected,0);
  $('undo').onclick = () => history(g.undo,g.redo);
  $('redo').onclick = () => history(g.redo,g.undo);
  $('notes').onclick = () => { g.pencil=!g.pencil; tip=null; draw(); };
  $('sets').onclick = () => { prefs.sets=!prefs.sets; write('-prefs',prefs); draw(); };
  $('pause').onclick = () => { g.paused=true; draw(); $('resume').focus({preventScroll:true}); };
  $('resume').onclick = () => { g.paused=false; draw(); };
  $('settings').onclick = () => $('prefs').showModal();
  for (const k of ['auto','errors','timer']) {
    $(k).checked=prefs[k];
    $(k).onchange = () => { prefs[k]=$(k).checked; write('-prefs',prefs); if (g) draw(); };
  }
   
  function printGrid(current) {
    if (!g) return;
    const notes=!current ? '' : g.marks.map((mask,i) => !mask || g.board[i] ? '' : Sudoku.digits(mask).map(d => {
      const x=i%9*100+22+(d-1)%3*28, y=Math.floor(i/9)*100+44+Math.floor((d-1)/3)*23;
      return `<text x="${x}" y="${y}">${d}</text>`;
    }).join('')).join('');
    $('print-grid').innerHTML='<svg viewBox="-5 -5 910 910">'+KillerArt.sheet(p,current ? g.board : [])+
      '<g text-anchor="middle" font-size="21">'+notes+'</g></svg>';
  }
  const fitGrid = sudokuControls(keys,number,d => {
    if (!g || g.paused || g.won || g.selected<0 || g.board[g.selected]) return false;
    if (d) { g.started=true; enter(g.selected,d,true); }
    return true;
  },printGrid,putDown);
  function explain() {
    const wrong = g.board.findIndex((v,i)=>v && v!==solution[i]);
    if (wrong>=0) return {kind:'fix',i:wrong,d:0,from:[],steps:[]};
    const next = Killer.hint(p,g.board,g.level);
    if (next) return next;
     
    const b = g.board.map(() => 0);
    while (b.includes(0)) {
      const h = Killer.hint(p,b,g.level);
      if (!g.board[h.i]) return h;
      b[h.i]=h.d;
    }
  }
  $('hint').onclick = () => {
    if (tip) return enter(tip.i,tip.d,false,true);
    g.started=true; g.pencil=false; g.locked=0;
    tip=explain(); g.page=0; g.selected=tip.i;
    draw();
    $('lesson').scrollIntoView({block:'nearest'});
  };
  $('step').onclick = () => {
    g.page=(g.page+1)%(tip.steps.length+1);
    draw();
    $('lesson').scrollIntoView({block:'nearest'});
  };
  addEventListener('keydown',e => {
    if (loading || !g || g.paused || g.won || e.altKey || e.ctrlKey || e.metaKey || document.querySelector('dialog[open]') ||
        !Soli.gameKey(e,grid.contains(e.target) ? e.target : grid)) return;
    const key=Soli.digits(e.key);
    const delta = {ArrowLeft:-1,ArrowRight:1,ArrowUp:-9,ArrowDown:9}[e.key];
    if (delta) {
      g.locked=0;
      const i = g.selected < 0 ? cells.indexOf(document.activeElement) : g.selected, j = i+delta;
      if (i<0) select(0);
      else if (j>=0 && j<81 && (Math.abs(delta)===9 || Math.floor(j/9)===Math.floor(i/9))) select(j);
      cells[g.selected < 0 ? i : g.selected]?.focus({preventScroll:true});
    } else if (/^[1-9]$/.test(key)) number(Number(key));
    else if (e.key==='Escape') putDown();
    else if (e.key.toLowerCase()==='n') $('notes').onclick();
    else if (['Backspace','Delete','0'].includes(key) && !$('erase').disabled) enter(g.selected,0);
    else return;
    e.preventDefault();
  });
  async function load(level,date='',saved) {
    if (loading) return;
    if (g) save();
    loading=true;
    document.querySelector('.sdk').inert=true;
    document.querySelector('.sdk').classList.remove('solved');
    $('day').disabled=opt.disabled=$('new').disabled=true;
    if ($('print')) $('print').disabled=true;
    EndShow.reset();
    try {
      if (!saved) {
        const response = await fetch(t.lists[level]);
        if (!response.ok) throw Error();
        const list = (await response.text()).trim().split('\n');
         
        const n = date ? Soli.dayIndex(date,list.length*16) : Math.floor(Math.random()*list.length*16);
        const line = Killer.write(Killer.turn(Killer.read(list[n%list.length]),Math.floor(n/list.length)));
        const none = Array(81).fill(0);
        saved = {level,date,line,board:none,marks:none.slice(),selected:-1,locked:0,
          pencil:false,undo:[],redo:[],ms:0,started:false,paused:false,won:0};
      }
      g=saved; p=Killer.read(g.line); solution=p.solution; last=null; tip=g.help && !g.won ? explain() : null;
      opt.value=g.level;
      $('day').setAttribute('aria-pressed',!!g.date);
      $('dashes').setAttribute('d',KillerArt.path(p.cages));
      $('sums').innerHTML=KillerArt.labels(p.cages,23.5);  
      printGrid(false);
      $('print-grid').innerHTML='<svg viewBox="-5 -5 910 910">'+KillerArt.sheet(p)+'</svg>';
      if (g.won) result();
      else challenge(g.date);
      draw();
    } catch (error) {
      if (g) { opt.value=g.level; tip=null; draw(); }
      $('cage').hidden=true;
      $('reason').textContent=t.offline;
      $('lesson').hidden=false;
      $('step').hidden=true;
    } finally {
      loading=false;
      document.querySelector('.sdk').inert=!g;
      $('day').disabled=opt.disabled=$('new').disabled=false;
      if ($('print')) $('print').disabled=!g;
    }
  }
  function fresh(level) {
    const previous=g && !g.date ? g : read('');
    if (!previous || previous.won || !previous.undo.length && !previous.redo.length) return load(level);
    Soli.confirmNew(g?.date ? {...t,sure:t.replace} : t,()=>load(level),'',()=>{ if (g) opt.value=g.level; else regular(); });
  }
   
  $('new').onclick = () => g?.date && g.date!==Soli.dealDate() ? regular() : fresh(g?.level ?? +opt.value);
  opt.onchange = () => fresh(+opt.value);
  function today(ask=true) {
    const date=Soli.dealDate(), old=read('-daily');
    const next=()=>load(1,date,old?.date===date ? old : null), stay=()=>load(1,old.date,old);
    if (!old || old.date===date || old.won || !old.undo.length && !old.redo.length) next();
    else if (ask && Soli.parkDaily(key+'-daily',old.date,old)) next();
    else if (ask) Soli.confirmNew(t,next,'',stay); else stay();
  }
  function regular() {
    const old=read('');
    load(old?.level ?? (+opt.dataset.initial || 0),'',old);
  }
  $('day').onclick = () => g?.date===Soli.dealDate() ? regular() : today();
  if (new URLSearchParams(location.search).has('daily')) today();
  else if (read('-active')) today(false);
  else regular();
})();
