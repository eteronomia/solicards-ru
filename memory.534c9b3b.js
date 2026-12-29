 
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
 
 
const Pairs = (() => {
  function random(seed) {
    let n = seed;
    return () => {
      n = (Math.imul(n,1664525) + 1013904223) >>> 0;
      return n / 4294967296;
    };
  }
  function shuffle(a, rng) {
    for (let i=a.length-1;i>0;i--) {
      const j = Math.floor(rng()*(i+1));
      [a[i],a[j]] = [a[j],a[i]];
    }
    return a;
  }
   
  const memory = (mode, cards) => mode === 4 ? cards : mode === 2 ? 3 : cards > 16 ? 5 : 4;
  function start(pool, size, mode, day='', rng=Math.random) {
    if (day) {
      rng = random(Number(day.replaceAll('-','')));
      mode = 0;
      size = 8;
    }
    const faces = shuffle(pool.slice(),rng).slice(0,size);
    if (new Set(faces).size !== size) throw Error('Missing pairs');
    const cards = shuffle([...faces,...faces],rng);
    return {cards, day, mode, moves:0, turn:0, open:[], seen:[], owner:cards.map(()=>null), score:[0,0]};
  }
  function flip(s,i) {
    if (s.open.length === 2 || s.owner[i] !== null || s.open.includes(i)) return false;
    s.open.push(i);
    if (s.mode >= 2) {
      s.seen = s.seen.filter(([at]) => at !== i);
      s.seen.push([i,s.cards[i]]);
      s.seen = s.seen.slice(-memory(s.mode,s.cards.length));
    }
    return true;
  }
  function settle(s) {
    if (s.open.length !== 2) return;
    const [i,j] = s.open;
    s.moves++;
    if (s.cards[i] === s.cards[j]) {
      s.owner[i] = s.owner[j] = s.turn;
      s.score[s.turn]++;
      s.seen = s.seen.filter(([at]) => at !== i && at !== j);
    } else if (s.mode) s.turn = 1-s.turn;
    s.open = [];
  }
  function choose(free, seen, first, rng=Math.random) {
    const known = new Map(seen);
    const choices = free.filter(i=>i !== first);
    for (const i of choices) {
      if (!known.has(i)) continue;
      if (first != null ? known.get(i) === known.get(first) :
          choices.some(j => i !== j && known.get(j) === known.get(i))) return i;
    }
    const unknown = choices.filter(i=>!known.has(i));
    const pool = unknown.length ? unknown : choices;
    return pool[Math.floor(rng()*pool.length)];
  }
  const free = owner => owner.flatMap((p,i)=>p === null ? [i] : []);
  const done = s => !s.owner.includes(null);
  return {start,flip,settle,choose,free,done,random,memory};
})();
if (typeof module !== 'undefined') module.exports = Pairs;
(() => {
  const $ = id => document.getElementById(id);
  const t = JSON.parse($('cfg').textContent), grid = $('pair-grid'), tally = $('pair-tally');
  const deck = $('pair-deck'), size = $('opt'), mode = $('pair-mode');
  const foot = $('pair-foot'), finish = $('pair-finish');
  const query = new URLSearchParams(location.search), local = query.get('friend') === 'local';
  const key = local ? 'solicards-pairs-two' : 'solicards-pairs';
  const desk = document.querySelector('.desk'), felt = desk.firstElementChild;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const whole = n => Number.isSafeInteger(n) && n >= 0;
  const record = o => !!o && typeof o === 'object' && !Array.isArray(o);
   
  function valid(g) {
    const n = g?.cards?.length, place = i => whole(i) && i < n;
    return record(g) && [12,16,24].includes(n) && Array.isArray(g.cards) && g.cards.every(whole) &&
      Array.isArray(g.owner) && g.owner.length === n && g.owner.every(p => [null,0,1].includes(p)) &&
      Array.isArray(g.open) && g.open.length < 3 && g.open.every(place) &&
      Array.isArray(g.seen) && g.seen.every(p => Array.isArray(p) && p.length === 2 && place(p[0]) && whole(p[1])) &&
      Array.isArray(g.score) && g.score.length === 2 && g.score.every(whole) && [0,1].includes(g.turn) &&
      whole(g.mode) && g.mode < 5 && whole(g.moves) && typeof g.deck === 'string' && typeof g.day === 'string';
  }
  Soli.store.register?.(key,b => record(b) && [b.regular,b.daily].every(g => g === undefined || valid(g)));
  let book = {}, game, timer, pack, since, columns;
  try { book = JSON.parse(Soli.store.getItem(key)) || {}; } catch {}
  for (const g of [book.regular,book.daily]) if (g && !whole(g.ms)) g.ms=0;
  const now = () => Math.floor(performance.now());
  const running = g => !!g?.started && !Pairs.done(g);
  const challenge = Soli.challenge(t,'pairs',() => ({started:game.started, resume:running(book.regular) ? () => open('') : null}));
  const elapsed = () => game.ms + (since != null ? now()-since : 0);
  function save() {
    game.ms = elapsed();
    since = running(game) && !document.hidden ? now() : null;
    book.active = game.day ? 'daily' : 'regular';
    book[book.active] = game;
    try { Soli.store.setItem(key,JSON.stringify(book)); } catch {}
  }
   
   
  function fit() {
    const count = game.cards.length, strip = parseFloat(getComputedStyle(foot).minHeight) || 0;
    const available = Soli.height()-grid.getBoundingClientRect().top-scrollY-strip-
      (desk.getBoundingClientRect().bottom-foot.getBoundingClientRect().bottom)-3;
    const width = felt.clientWidth-2*parseFloat(getComputedStyle(felt).paddingLeft);
    const gap = width < 500 ? 8 : 14;
    const card = n => Math.min(163,(width+gap)/n-gap,((available+gap)*n/count-gap)/pack.ratio);
    const n = (count === 12 ? [4,6] : count === 16 ? [4,8] : [4,6,8]).reduce((a,b) => card(b) > card(a) ? b : a);
    grid.style.gridTemplateColumns = 'repeat('+n+',1fr)';
    grid.style.gap = gap+'px';
    grid.style.width = Math.floor(Math.max(42,card(n))*n+gap*(n-1))+'px';
    if (columns !== n) Soli.gridKeys(grid,[...grid.children],columns = n);
  }
  const clock = () => {
    const sec = Math.floor(elapsed()/1000);
    return Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');
  };
  const bot = () => game.mode >= 2 && game.turn === 1;
  const name = p => game.mode >= 2 ? (p ? t.cpu : t.you) : t.player.replace('{}',p+1);
  const turn = () => game.mode === 1 ? t.toMove.replace('{}',name(game.turn)) : bot() ? t.thinking : t.turn;
  function reason() {
    const [a,b] = game.score;
    const told = (text,x,y) => text+(/[!.！。।]$/.test(text) ? ' ' : ' · ')+t.score.replace('{}',x).replace('{}',y);
    if (!game.mode) return t.complete;
    if (a === b) return told(t.draw,a,b);
    if (game.mode === 1) return told(t.wins2.replace('{}',name(a > b ? 0 : 1)),Math.max(a,b),Math.min(a,b));
    return told(a > b ? t.won : t.lost,a,b);
  }
  function paint() {
    const over = Pairs.done(game);
    const turnKey = over ? 'done' : bot() ? 'cpu' : String(game.turn);
    if (grid.dataset.turn !== turnKey) grid.dataset.turn = turnKey;
    for (const [i,el] of [...grid.children].entries()) {
      const owner = game.owner[i], visible = owner !== null || game.open.includes(i), card = game.cards[i];
      const disabled = String(visible || over || bot());
      if (el.getAttribute('aria-disabled') !== disabled) el.setAttribute('aria-disabled',disabled);
      if (el.hasAttribute('aria-label') && el.classList.contains('turned') === visible &&
          el.classList.contains('unpaired') === (visible && owner===null)) continue;
      if (visible) el.querySelector('i').style.backgroundPosition =
        (card%pack.cols)*100/(pack.cols-1)+'% '+Math.floor(card/pack.cols)*100/(pack.rows-1)+'%';
      el.classList.toggle('turned',visible);
      el.classList.toggle('unpaired',visible && owner===null);
       
      el.setAttribute('aria-label',(i+1)+(visible ? ' · '+pack.name+' '+(card+1) : '')+
        (owner !== null && game.mode ? ' · '+name(owner) : ''));
      if (owner !== null && game.mode) el.dataset.seat = owner+1;
    }
    if (!game.mode) {
      tally.innerHTML = '<span>'+t.pairs+' <b>'+game.score[0]+'/'+game.cards.length/2+'</b></span>'+
        '<span>'+t.moves+' <b>'+game.moves+'</b></span><span>'+t.time+' <b id="pair-clock">'+clock()+'</b></span>';
    } else {
      tally.innerHTML = '<span class="pair-turn">'+(over ? t.pairs : turn())+'</span><span class="seats">'+game.score.map((n,p) =>
        '<span class="seat'+(!over && game.turn === p ? ' on' : '')+'" data-seat="'+(p+1)+'">'+
        (game.mode === 1 ? '' : '<span>'+name(p)+'</span> ')+'<b>'+n+'</b></span>').join('')+'</span>';
    }
    if (!over) return;
     
    const line = reason();
    $('pair-line').textContent = line.replaceAll(' · ','\u00a0· ');
    EndShow.review(t,line,{board:grid,anchor:grid,panel:finish,inline:true,plain:true});
  }
  function flip(i) {
    if (!Pairs.flip(game,i)) return;
    if (!game.started) {
      game.started = true;
      Soli.played();
    }
    save();
    paint();
    Soli.speak(i+1,pack.name+' '+(game.cards[i]+1));
    advance();
  }
   
  function settle() {
    clearTimeout(timer);
    const [a,b] = game.open, hit = game.cards[a] === game.cards[b];
    Pairs.settle(game);
    if (game.day && Pairs.done(game)) {
      game.seconds = Math.min(86399,Math.max(1,Math.round(elapsed()/1000)));
      challenge(game.day,game.seconds,game.moves);
    }
    save();
    paint();
    if (Pairs.done(game)) return;
    Soli.speak(hit && t.pairs+' '+game.score.slice(0,game.mode ? 2 : 1).join(' · '),game.mode && turn());
    advance();
  }
  function advance() {
    clearTimeout(timer);
    if (document.hidden || Pairs.done(game)) return;
    if (game.open.length === 2) {
      const [a,b] = game.open;
      timer = setTimeout(settle,game.cards[a] !== game.cards[b] ? 1200 : motion.matches ? 100 : 430);
    } else if (bot()) {
      timer = setTimeout(() => flip(Pairs.choose(Pairs.free(game.owner),game.seen,game.open[0])),850);
    }
  }
  function tap(i) {
    if (bot()) return;
     
    if (game.open.length === 2) {
      if (game.open.includes(i)) return;
      settle();
      if (bot()) return;
    }
    flip(i);
  }
  function controls() {
    deck.value = pack.id;
    size.value = game.cards.length/2;
    mode.value = game.mode;
    mode.disabled = size.disabled = deck.disabled = !!game.day;
    $('day').setAttribute('aria-pressed',!!game.day);
  }
  function open(day, fresh=false) {
    clearTimeout(timer);
    EndShow.reset();
    since = null;
    const old = book[day ? 'daily' : 'regular'];
     
    const set = fresh && !game.day ? {deck:deck.value,pairs:Number(size.value),mode:Number(mode.value)} :
      old ? {deck:old.deck,pairs:old.cards.length/2,mode:old.mode} : {pairs:8,mode:local ? 1 : 0};
    pack = t.decks.find(d => d.id === (day ? 'pictures' : set.deck)) || t.decks[0];
    if (!fresh && old?.day === day && old.deck === pack.id) game = old;
    else {
      game = Pairs.start(pack.pool,set.pairs,set.mode,day);
      game.deck = pack.id;
      game.ms = 0;
    }
    controls();
    challenge(day,game.seconds,game.moves);
    grid.dataset.deck = pack.id;
    grid.style.setProperty('--ratio',pack.ratio);
    grid.style.setProperty('--sheet','url('+(innerWidth <= 900 && pack.small || pack.src)+')');
    grid.style.setProperty('--paper','url('+pack.back+')');
    grid.style.setProperty('--scale',pack.cols*100+'% '+pack.rows*100+'%');
    const faces = new Image();
    faces.src = innerWidth <= 900 && pack.small || pack.src;
    faces.decode().catch(() => {});
    grid.replaceChildren(...game.cards.map((_,i) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.innerHTML = '<span><i></i></span>';
      el.onclick = () => tap(i);
      return el;
    }));
    columns = 0;
    save();
    paint();
    fit();
    advance();
  }
   
  function ask(next) {
    if (!running(book.regular)) return next();
    Soli.confirmNew(t,next,'',() => { controls(); dispatchEvent(new Event('resize')); });
  }
  const fresh = () => ask(() => open('',true));
  $('new').onclick = $('again').onclick = fresh;
  mode.onchange = size.onchange = deck.onchange = fresh;
  $('day').onclick = () => {
    save();
    open(game.day === Soli.dealDate() ? '' : Soli.dealDate());
  };
  document.addEventListener('visibilitychange',() => { save(); advance(); });
  addEventListener('pagehide',save);
  setInterval(() => { if (since != null && $('pair-clock')) Soli.write($('pair-clock'),clock()); },500);
  const today = Soli.dealDate(), friend = query.has('friend');
   
  open(!friend && (query.has('daily') || book.active === 'daily' && book.daily?.day === today && running(book.daily)) ? today : '');
   
  if (friend) {
    const url = new URL(location.href);
    if (!local) url.searchParams.delete('friend');
    history.replaceState(history.state,'',url);
    if (game.mode !== 1) { mode.value = 1; fresh(); }
  }
  const resize = new ResizeObserver(fit);
  for (const el of document.querySelectorAll('.head,.bar,.pair-top,#daily-line')) resize.observe(el);
  addEventListener('resize',fit);
})();
