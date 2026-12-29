 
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
 
const Lines = (() => {
  const cells = Array.from({ length: 81 }, (_, i) => i);
  const step = (i, d) => i + d >= 0 && i + d < 81 && Math.abs(i % 9 - (i + d) % 9) <= 1 ? i + d : -1;
  const near = cells.map(i => [1,-1,9,-9].map(d => step(i,d)).filter(j => j >= 0));
  const runs = [];
  for (const i of cells) for (const d of [1,9,10,8]) {
    const run = [];
    for (let j = i; j >= 0; j = step(j,d)) run.push(j);
    if (run.length >= 5) runs.push(run);
  }
  const windows = cells.map(() => []);
  for (const run of runs) {
    const five = run.slice(0,5);
    for (const i of five) windows[i].push(five);
  }

  function reach(board, from) {
    const prev = Array(81).fill(-1), queue = [from];
    prev[from] = from;
    for (const i of queue) for (const j of near[i]) {
      if (!board[j] && prev[j] < 0) { prev[j] = i; queue.push(j); }
    }
    return prev;
  }
  function path(board, from, to) {
    if (!board[from] || board[to] !== 0) return [];
    const prev = reach(board,from), route = [];
    if (prev[to] < 0) return [];
    for (let j = to; j !== from; j = prev[j]) route.push(j);
    return [...route, from].reverse();
  }
  function clear(board) {
     
    const removed = new Set();
    let points = 0;
    for (const run of runs) {
      const color = board[run[0]];
      if (!color || board[step(run[0],run[0]-run[1])] === color) continue;
      let n = 1;
      while (n < run.length && board[run[n]] === color) n++;
      if (n < 5) continue;
      points += 10 + (n-5)*5 + (points ? 10 : 0);
      for (let j = 0; j < n; j++) removed.add(run[j]);
    }
    const gone = [...removed].map(i => [i,board[i]]);
    for (const i of removed) board[i] = 0;
    return { gone, points };
  }
  function random(g, n) {
    g.seed = (Math.imul(g.seed,1664525) + 1013904223) >>> 0;
    return Math.floor(g.seed / 4294967296 * n);
  }
  function drop(g) {
    const empty = cells.filter(i => !g.board[i]), added = [];
    for (const color of g.next) {
       
      const k = random(g,empty.length);
      if (!empty.length) continue;
      const [i] = empty.splice(k,1);
      g.board[i] = color;
      added.push(i);
    }
    g.next = Array.from({length:3}, () => random(g,7)+1);
    return added;
  }
  function start(seed) {
    const g = { seed, score:0, board:Array(81).fill(0) };
    do {
      g.board.fill(0);
      g.next = Array.from({length:7}, () => random(g,7)+1);
      drop(g);
    } while (clear(g.board).points);
    return g;
  }
  function move(game, from, to) {
    const route = path(game.board,from,to);
    if (!route.length) return null;
    const g = { ...game, board:game.board.slice() };
    g.board[to] = g.board[from];
    g.board[from] = 0;
    let result = clear(g.board), added = [];
    if (!result.points) {
      added = drop(g);
      result = clear(g.board);
    }
     
    const refill = g.board.some(Boolean) ? [] : drop(g);
    g.score += result.points;
    return { game:g, route, added, refill, ...result };
  }
   
   
   
  const weights = [1,40,1600,64000,2560000];
  function hint(board) {
    let best, value = -Infinity;
    for (const from of cells) {
      const color = board[from];
      if (!color) continue;
      const prev = reach(board,from);
      for (const to of cells) {
        if (board[to] || prev[to] < 0) continue;
        let score = 0;
        for (const run of windows[to]) {
          let count = 0;
          for (const i of run) {
            if (i === from || !board[i]) continue;
            if (board[i] !== color) { count = -1; break; }
            count++;
          }
          if (count >= 0) score += weights[count];
        }
        if (score > value) { value = score; best = {from,to}; }
      }
    }
    return best;
  }
  const marks = [
    '<circle cx="10" cy="10" r="6"/>',
    '<path d="M3 4h14v4H3zm0 8h14v4H3z"/>',
    '<path d="M10 1 19 17H1Z"/>',
    '<path d="M8 1h4v7h7v4h-7v7H8v-7H1V8h7z"/>',
    '<path d="M10 0 19 10 10 20 1 10Z"/>',
    '<circle cx="10" cy="10" r="7" stroke="#173540" stroke-width="4" fill="none"/>',
    '<path d="M10 0l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/>'
  ];
  const marble = c => c ? '<span aria-hidden="true" class="marble" data-c="'+c+'"><svg viewBox="0 0 20 20">'+marks[c-1]+'</svg></span>' : '';
  return { path, clear, start, move, hint, marble };
})();
if (typeof module !== 'undefined') module.exports = Lines;

if (typeof document !== 'undefined') (() => {
  const $ = id => document.getElementById(id), t = JSON.parse($('cfg').textContent);
  const grid = $('lines-board'), challenge = Soli.challenge(t,'lines',() => ({
    started:slot.started || full(slot),
    resume:state.regular?.started && !full(state.regular) ? () => open(false) : null
  })), key = 'solicards-lines';
  const {marble} = Lines;
  const cells = Array.from({length:81}, (_,i) => {
    const b = document.createElement('button');
    b.setAttribute('aria-pressed',false);
    b.dataset.i = i; b.tabIndex = i ? -1 : 0;
    grid.append(b);
    return b;
  });
  let state;
  try { state = JSON.parse(Soli.store.getItem(key)); } catch {}
  if (!state?.stats) state = { stats:{ games:0, total:0, best:0 } };
  const valid = g => g?.board?.length === 81 && Array.isArray(g.board) && g.board.some(Boolean) &&
    g.next?.length === 3 && Array.isArray(g.next) && g.next.every(c => Number.isInteger(c) && c>0 && c<=7) &&
    g.board.every(c => Number.isInteger(c) && c>=0 && c<=7) && Number.isInteger(g.seed) && Number.isInteger(g.score);
  for (const name of ['regular','daily']) {
    if (!valid(state[name]?.game)) delete state[name];
    else if (!valid(state[name].previous)) delete state[name].previous;
  }
  let mode, slot, picked, target, press, animation, suggesting;
  const full = s => s?.game.board.every(Boolean);
  function save() {
    try { Soli.store.setItem(key,JSON.stringify(state)); } catch {}
  }
   
  function count(stats,s) {
    if (!full(s)) return;
    stats.games++; stats.total += s.game.score;
    stats.best = Math.max(stats.best,s.game.score);
  }
  function open(daily, reset = false) {
    skip();
    mode = daily ? 'daily' : 'regular';
    const day = daily ? Soli.dealDate() : '';
    slot = state[mode];
    if (reset || !slot || slot.day !== day) {
      count(state.stats,slot);
      const seed = day ? Number(day.replaceAll('-','')) : Math.floor(Math.random()*4294967296);
      slot = state[mode] = { day, game:Lines.start(seed) };
    }
    state.mode = mode;
    $('day').setAttribute('aria-pressed',daily);
    $('new').textContent = daily ? t.replay : t.newGame;
    challenge(day);
    save(); draw();
  }
  const painted = [];
  let marked = [];
  function draw() {
    picked = target = -1; press = null;
    const {board,score,next} = slot.game, over = full(slot);
    const stats = {...state.stats};
    count(stats,state.daily); count(stats,state.regular);
    $('points').textContent = score;
     
    $('best').closest('.records').classList.toggle('none',!stats.games);
    $('best').textContent = stats.games ? stats.best : '';
    $('avg').textContent = stats.games ? (stats.total/stats.games).toLocaleString(document.documentElement.lang,{maximumFractionDigits:1}) : '';
    const incoming = next.slice(0,board.filter(c => !c).length);
    $('next').innerHTML = incoming.map(marble).join('');
    $('next').setAttribute('aria-label',incoming.map(c => t.colors[c]).join(', '));
    $('incoming').hidden = over;
    if (over) {
      $('total').textContent = score;
      EndShow.review(t,t.end,{board:grid,panel:$('resultBox')});
    } else EndShow.reset();
    if (over && slot.day) Soli.finish('lines',slot.day);
    $('undo').disabled = !slot.previous;
    $('hint').disabled = over;
    cells.forEach((b,i) => {
      b.toggleAttribute('data-final',over && (slot.final?.includes(i) || slot.previous?.board[i]===0));
      if (painted[i] === board[i]) return;
      painted[i] = board[i];
      b.style.background = '';
      b.innerHTML = marble(board[i]);
      b.setAttribute('aria-label', (1+Math.floor(i/9))+', '+(1+i%9)+' · '+t.colors[board[i]]);
    });
    show(-1);
  }
  function show(to, tip = false) {
    suggesting = tip;
    const board = slot.game.board;
    target = board[to] === 0 && picked >= 0 ? to : -1;
    const route = Lines.path(board,picked,target);
    const next = route.length ? route : [picked,target].filter(i => i >= 0);
    for (const i of new Set([...marked,...next])) {
      const b = cells[i];
      const cls = i === picked ? 'picked' : i === target ? route.length ? 'trail target' : 'blocked' : route.includes(i) ? 'trail' : '';
      if (b.className !== cls) b.className = cls;
      if (b.getAttribute('aria-pressed') !== String(i === picked)) b.setAttribute('aria-pressed',i === picked);
    }
    marked = next;
    Soli.write($('note'),full(slot) ? '' : target >= 0 && !route.length ? t.blocked : tip ? t.tip : picked >= 0 ? t.place : t.pick);
  }
  function skip() {
    clearTimeout(animation);
    grid.getAnimations({subtree:true}).forEach(a => a.cancel());
    if (animation) { animation = null; draw(); }
  }
  function play(to) {
    const result = Lines.move(slot.game,picked,to);
    if (!result) { show(to); return; }
    Soli.played();
    slot.started = true;
    slot.previous = slot.game;
    slot.game = result.game;
    if (full(slot)) slot.final = [to,...result.added];
    const size = grid.getBoundingClientRect().width/9;
    save(); draw();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const {route,added,gone,points,refill} = result;
    const duration = Math.min(205,35*route.length);
     
    for (const i of refill) {
      painted[i] = null;
      cells[i].replaceChildren();
    }
    for (const [i,c] of gone) {
      painted[i] = null;
      cells[i].innerHTML = marble(c);
      cells[i].style.background = '#ffce55';
    }
     
    for (const i of added) cells[i].firstChild.animate([{scale:0},{scale:1}],{delay:duration,duration:125,fill:'backwards'});
    cells[to].firstChild.animate(route.map(i => ({
      transform:'translate('+(i%9-to%9)*size+'px,'+(Math.floor(i/9)-Math.floor(to/9))*size+'px)'
    })),duration);
    if (points) {
      $('note').textContent = '+'+points;
      for (const [i] of gone) cells[i].firstChild.animate([{opacity:1,scale:1},{opacity:0,scale:.4}],{delay:duration+300,duration:145,fill:'forwards'});
      animation = setTimeout(skip,duration+450);
    }
  }
  $('undo').onclick = () => {
    skip();
    if (!slot.previous) return;
    slot.game = slot.previous; delete slot.previous; delete slot.final;
    save(); draw();
  };
  $('hint').onclick = e => {
    skip();
    const hint = Lines.hint(slot.game.board);
    if (!hint) return;
    picked = hint.from;
    show(hint.to,true);
    if (!e.detail) focusCell(hint.to);
  };
  $('new').onclick = () => {
    const daily = mode === 'daily', next = () => open(daily,true);
    if (!slot.started || full(slot)) next(); else Soli.confirmNew(daily ? {...t,sure:t.restart} : t,next);
  };
  $('again').onclick = () => open(mode==='daily',true);
  $('day').onclick = () => open(mode !== 'daily' || slot.day !== Soli.dealDate());
  function at(e) {
    const el = document.elementFromPoint(e.clientX,e.clientY);
    return grid.contains(el) ? Number(el.closest('button')?.dataset.i ?? -1) : -1;
  }
  grid.onpointerdown = e => {
    if (press || e.button || !e.isPrimary || full(slot)) return;
    skip();
    const i = at(e);
    grid.setPointerCapture(e.pointerId);
    press = {id:e.pointerId, before:picked, i, suggesting};
    if (slot.game.board[i]) picked = i;
    show(i);
  };
  grid.onpointermove = e => {
    if (suggesting || picked < 0 || (press ? press.id !== e.pointerId : e.pointerType !== 'mouse')) return;
    const i = at(e);
    if ((slot.game.board[i]===0 ? i : -1) !== target) show(i);
  };
  grid.onpointerleave = () => { if (!press && !suggesting && target >= 0) show(-1); };
  grid.onlostpointercapture = grid.onpointercancel = e => {
    if (press?.id === e.pointerId) { picked = press.before; press = null; show(-1); }
  };
  grid.onpointerup = e => {
    if (press?.id !== e.pointerId) return;
    const i = at(e), {before, i:start, suggesting:tip} = press;
    press = null;
    if (i < 0 || !tip && i === before && start === i) picked = -1;
    if (picked >= 0 && slot.game.board[i] === 0) play(i);
    else show(-1);
  };
  grid.onclick = e => {
    if (e.detail || full(slot)) return;
    skip();
    const i = +e.target.dataset.i;
    if (slot.game.board[i]) picked = picked === i ? -1 : i;
    else if (picked >= 0) return play(i);
    show(-1);
  };
  function focusCell(i) {
    grid.querySelector('[tabindex="0"]').tabIndex = -1;
    cells[i].tabIndex = 0;
    cells[i].focus();
  }
  grid.onkeydown = e => {
    const i = +e.target.dataset.i;
    if (e.key === 'Escape') { picked = -1; show(-1); }
    const step = {ArrowLeft:-1,ArrowRight:1,ArrowDown:9,ArrowUp:-9}[e.key];
    if (!step) return;
    e.preventDefault();
    const j = i+step;
    if (!cells[j] || Math.abs(j%9-i%9)>1) return;
    focusCell(j); show(j);
  };
  open(new URLSearchParams(location.search).has('daily') || state.mode === 'daily');
})();
