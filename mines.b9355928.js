 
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
 
function minefield(level) {
  const [w, h, count] = [[9, 9, 10], [16, 16, 40], [30, 16, 99]][level], size = w * h;
  const near = Array.from({ length: size }, (_, i) => {
    const a = [];
    for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) {
      const j = i + y * w + x;
      if (j >= 0 && j < size && i % w + x >= 0 && i % w + x < w && j !== i) a.push(j);
    }
    return a;
  });
  function solve(board, first, visible) {
     
    const state = new Uint8Array(size), todo = [], edge = new Set(), mines = [];
    let left = size - count, hint;
    function put(i, mine, a, b) {
      if (state[i]) return;
      if (visible && !mine && visible[i] !== 1) { hint ||= { i, a, b, mines }; return; }
      state[i] = mine ? 2 : 1;
      if (mine) mines.push(i);
      else { left--; todo.push(i); }
      for (const j of near[i]) if (state[j] === 1) todo.push(j);
    }
    if (visible) visible.forEach((v, i) => { if (v === 1) put(i, false); });
    else put(first, false);
    while (left && !hint) {
      while (todo.length && !hint) {
        const i = todo.pop(); let n = board[i], k = 0;
        for (const j of near[i]) { if (!state[j]) k++; else if (state[j] === 2) n--; }
        if (n && n < k) { edge.add(i); continue; }
        edge.delete(i);
        if (k) for (const j of near[i]) put(j, n > 0, i);
      }
      if (!left || hint) break;
      if (mines.length === count) {
        for (let i = 0; i < size; i++) put(i, false);
        break;
      }
       
       
      const sets = [];
      for (const i of edge) {
        const u = []; let n = board[i];
        for (const j of near[i]) { if (!state[j]) u.push(j); else if (state[j] === 2) n--; }
        sets.push({ i, u, n });
      }
      for (const a of sets) for (const b of sets) {
        if (a === b || a.n < b.n || Math.abs(a.i - b.i) > 2 * w + 2) continue;
        let diff = a.n - b.n;
        for (const j of a.u) if (!b.u.includes(j) && --diff < 0) break;
        if (diff) continue;
        for (const j of a.u) if (!b.u.includes(j)) put(j, true, a.i, b.i);
        for (const j of b.u) if (!a.u.includes(j)) put(j, false, a.i, b.i);
        if (hint) return hint;
      }
      if (!todo.length) break;
    }
    return visible ? hint : left === 0;
  }
  function deal(first, seed) {
    const pool = near.map((_, i) => i).filter((i) => i !== first && !near[first].includes(i));
    for (;;) {
      const board = Array(size).fill(0);
      for (let i = 0; i < count; i++) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        const k = i + Math.floor(seed / 4294967296 * (pool.length - i));
        [pool[i], pool[k]] = [pool[k], pool[i]];
        board[pool[i]] = -1;
        for (const j of near[pool[i]]) if (board[j] >= 0) board[j]++;
      }
      if (solve(board, first)) return board;
    }
  }
  const opening = (i,daily) => daily ? 7*w+7 : i;
  return { w, h, size, count, near, deal, solve, opening };
}
if (typeof module !== 'undefined') module.exports = minefield;

if (typeof document !== 'undefined') (() => {
  const $ = (id) => document.getElementById(id), t = JSON.parse($('cfg').textContent), grid = $('field'), key = 'solicards-mines';
  const read = (suffix = '') => { try { return JSON.parse(Soli.store.getItem(key + suffix)); } catch { return null; } };
  const write = (suffix, x) => { try { Soli.store.setItem(key + suffix, JSON.stringify(x)); } catch {   } };
  const challenge = Soli.challenge(t, 'mines', () => games.status());
  const best = read('-best') || {}, clock = (s) => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  const icon = (id) => '<svg aria-hidden="true"><use href="#' + id + '"/></svg>';
  const phone = matchMedia('(max-width:760px)');
  let f, g, cells, flag, over, tip, order, past, start, clockTimer;
  const games = Soli.games(key,t,openGame);
  const save = () => games.save(over ? { level: g.level } : { ...g, past, flag });
  function openGame(date) {
    if (g && !over) save();
    let s = games.select(date);
    const size = [81,256,480][s?.level];
    const marks=a=>Array.isArray(a) && a.length===size && a.every(n=>n===0 || n===1 || n===2);
    if (!size || !marks(s.seen) || (s.board ? !Array.isArray(s.board) || s.board.length!==size : s.seen.includes(1))) s=null;
    if (s && (!Array.isArray(s.past) || !s.past.every(marks))) s.past=[];
     
    if (date && s?.board && s.last===minefield(s.level).opening(0,true) && !s.past.length && !s.seen.includes(2)) s=null;
    fresh(s?.level ?? (date ? 1 : [0,1,2].includes(games.active?.level) ? games.active.level : 0), date, s);
  }
  function fresh(level, date = '', saved) {
    games.select(date);
    clearInterval(clockTimer); clockTimer = 0;
    f = minefield(level);
    g = saved || { level, date, board: null, seen: Array(f.size).fill(0), sec: 0 };
    past = saved?.past || []; over = false; flag = saved?.flag === true; tip = null;
    $('opt').value = level; EndShow.reset();
    challenge(g.date);
    $('day').setAttribute('aria-pressed', !!g.date);
    $('mine-week').innerHTML = g.date ? Soli.week(t.streak) : '';
    const focus = date && !g.board ? f.opening(0,true) : 0;
    cells = g.seen.map((_, i) => {
      const e = document.createElement('button'); e.dataset.i = i; e.tabIndex = i===focus ? 0 : -1; return e;
    });
    layout(); draw();
    save();
  }
  function layout() {
    const turn = phone.matches && g.level === 2, cols = turn ? f.h : f.w;
    order = cells.map((_, i) => turn ? Math.floor(i / cols) + i % cols * f.w : i);
    grid.style.setProperty('--cols', cols); grid.className = 'level' + g.level;
    grid.replaceChildren(...order.map((i) => cells[i]));
    zoom.hidden = !g.level;
    magnify(false);
    const hard = $('opt').options[2];
    hard.textContent = hard.textContent.replace(/30×16|16×30/, turn ? '16×30' : '30×16');
    const pan=$('pan'), opening=g.date && !g.board;
    pan.scrollTo(opening ? (pan.scrollWidth-pan.clientWidth)/2 : 0,
      opening ? (pan.scrollHeight-pan.clientHeight)/2 : 0);
  }
  phone.onchange = layout;
  function stats() {
    Soli.write($('time'), clock(g.sec));
    const flags = over === 'win' ? f.count : g.seen.filter(v => v === 2).length;
    $('left').textContent = flags > f.count ? flags + '/' + f.count : f.count - flags;
    $('best').parentNode.classList.toggle('none',best[g.level] == null);
    $('best').textContent = best[g.level] == null ? '' : clock(best[g.level]);
    $('flag').setAttribute('aria-pressed', flag); $('flag').disabled = $('hint').disabled = !!over;
    if (g.date && !g.board) $('flag').disabled = true;
    $('undo').disabled = !past.length || over === 'win';
  }
  function draw() {
    syncClock();
    stats();
    const start = g.date && !g.board ? f.opening(0,true) : -1;
    const proven = new Set(tip?.mines);
    cells.forEach((e, i) => {
      const v = g.seen[i], n = g.board?.[i], mine = over && n === -1;
      const state = v === 1 ? 'open' : v === 2 || over === 'win' ? 'marked' : mine ? 'mine' : 'closed';
      const cls = state + (over==='win' && i===g.last ? ' decisive' : '') + (over && v === 2 && !mine ? ' wrong' : '') + (over && i === g.hit ? ' hit' : '') +
        (tip?.i === i || i === start ? ' safe' : tip?.a === i || tip?.b === i ? ' clue' : proven.has(i) ? ' proven' : '');
      if (e.className === cls) return;
      e.className = cls;
      if (v === 1) { e.dataset.n = n; e.textContent = n || (tip?.a === i ? '0' : ''); }
      else e.innerHTML = state === 'closed' ? '' : icon(state === 'marked' ? 'pennant' : 'bomb');
      e.setAttribute('aria-label', (1 + Math.floor(i / f.w)) + ', ' + (1 + i % f.w) + ' · ' + (i === start ? t.opening : v === 1 ? n : state === 'marked' ? t.flag : mine ? t.mine : t.closed));
    });
    $('note').setAttribute('aria-live',over ? 'off' : 'polite');
    const note = start >= 0 ? t.opening : tip ? (g.seen[tip.i] === 2 ? t.remove + ' ' : '') +
      (!g.board ? t.first : tip.b != null ? t.pair : tip.a != null ? t.full.replace('{}', g.board[tip.a]) : t.all) :
      over ? (over === 'win' ? t.won : t.lost) : g.date && g.date !== Soli.dealDate() ? t.daily + ' · ' + g.date : t.logic;
    if ($('note').textContent!==note) $('note').textContent=note;
  }
  function finish(win) {
    over = win ? 'win' : 'lost';
    if (win && (best[g.level] == null || best[g.level] > g.sec)) { best[g.level] = g.sec; write('-best', best); }
    if (win) challenge(g.date, g.sec);
    else if (g.date) Soli.finish('mines',g.date);
    if (g.date) $('mine-week').innerHTML = Soli.week(t.streak);
    $('outcome').textContent = win ? t.won : t.lost;
    $('result').textContent = t.time + ' ' + clock(g.sec) + (best[g.level] != null ? ' · ' + t.best + ' ' + clock(best[g.level]) : '');
    $('back').hidden = win; const safe = f.size-f.count;
    const cleared=g.seen.filter(v=>v===1).length+'/'+safe;
    $('result').textContent=cleared+' · '+$('result').textContent;
    EndShow.review(t,$('outcome').textContent+' · '+cleared,
      {won:win,board:grid,anchor:grid.closest('.tray'),panel:$('resultBox')});
  }
  function play(i, mark = flag) {
    if (over) return;
    if (!g.board && g.date) {
      i = f.opening(i,true);
      if (mark) return;
    }
    g.last=i;
    const s = g.seen, around = f.near[i], v = s[i], chord = v === 1;
    if (chord && (!g.board[i] || around.filter((j) => s[j] === 2).length !== g.board[i] || !around.some((j) => !s[j]))) return;
    if (!chord && !mark && v === 2) return;
    Soli.played();
    tip = null;
    if (!g.board && !mark) {
      g.board = f.deal(i, g.date ? Number(g.date.replaceAll('-', '')) : Math.random() * 4294967296);
    }
    past.push(s.slice());
    if (mark && !chord) {
      s[i] = v ? 0 : 2;
      if (!v && !matchMedia('(prefers-reduced-motion: reduce)').matches) navigator.vibrate?.(12);
    }
    else {
      const q = chord ? around.slice() : [i];
      while (q.length) {
        const j = q.pop();
        if (s[j]) continue;
        if (g.board[j] < 0) { g.hit = j; finish(false); break; }
        s[j] = 1;
        if (!g.board[j]) q.push(...f.near[j]);
      }
      if (!over && s.filter((x) => x === 1).length === f.size - f.count) finish(true);
    }
    draw(); save();
  }
  function undo() {
    if (!past.length || over === 'win') return;
    EndShow.reset(); over = flag = false; tip = null; delete g.hit;
    g.seen = past.pop();
    if (!g.seen.includes(1)) g.board = null;
    draw(); save();
  }
  $('undo').onclick = $('back').onclick = undo;
  const pan = $('pan'), zoom = document.createElement('button');
  zoom.type = 'button';
  zoom.id = 'mine-zoom';
  zoom.setAttribute('aria-label',t.mine+' ±');
  $('flag').after(zoom);
  function magnify(large) {
    const x=(pan.scrollLeft+pan.clientWidth/2)/pan.scrollWidth;
    const y=(pan.scrollTop+pan.clientHeight/2)/pan.scrollHeight;
    pan.classList.toggle('magnified',large);
    zoom.setAttribute('aria-pressed',large);
    zoom.textContent=large ? '−' : '+';
    pan.scrollTo(x*pan.scrollWidth-pan.clientWidth/2,y*pan.scrollHeight-pan.clientHeight/2);
  }
  zoom.onclick = () => magnify(!pan.classList.contains('magnified'));
  $('flag').onclick = () => { flag = !flag; stats(); save(); };
  $('hint').onclick = () => {
    flag = false;
    const middle = f.opening(Math.floor(f.h / 2) * f.w + Math.floor(f.w / 2),g.date);
    tip = g.board ? f.solve(g.board, null, g.seen) : { i: g.seen[middle] ? g.seen.indexOf(0) : middle };
    if (tip.i < 0) tip.i = middle;
    draw(); save();
    if (Soli.keyboard) {
      grid.querySelector('[tabindex="0"]').tabIndex=-1;
      cells[tip.i].tabIndex=0;
      Soli.hintFocus(cells[tip.i]);
    }
    cells[tip.i].scrollIntoView({ block: 'nearest', inline: 'center' });
  };
  function ask(level, date) {
    const replacing = !date && g.date ? games.waiting() : !over && (g.board || g.seen.includes(2));
    if (!replacing) return fresh(level, date);
    Soli.confirmNew(t, () => fresh(level, date), '', () => { $('opt').value = g.level; });
  }
  $('new').onclick = () => g.date ? openGame('') : ask(g.level);
  $('again').onclick = () => fresh(g.level, g.date);
  $('opt').onchange = () => ask(Number($('opt').value));
  $('day').onclick = () => g.date === Soli.dealDate() ? openGame('') : games.allowToday(() => openGame(Soli.dealDate()));

   
  let press, timer, ignore = false;
  function stop() { clearTimeout(timer); press = null; }
  grid.onpointerdown = (e) => {
    stop(); ignore = false;
    const el = e.target.closest('button');
    if (!el || e.button || !e.isPrimary) return;
    press = e;
    if (e.pointerType !== 'mouse' && g.seen[el.dataset.i] !== 1) timer = setTimeout(() => {
      ignore = true; play(+el.dataset.i, true); stop();
    }, 470);
  };
  grid.onpointermove = (e) => { if (press && Math.hypot(e.clientX - press.clientX, e.clientY - press.clientY) > 8) { ignore = true; stop(); } };
  grid.onpointercancel = () => { ignore = true; stop(); };
  addEventListener('pointerup', stop);
  grid.oncontextmenu = (e) => {
    e.preventDefault(); const el = e.target.closest('button');
    if (el && e.pointerType !== 'touch' && !ignore && g.seen[el.dataset.i] !== 1) play(+el.dataset.i, true);
  };
  grid.onclick = (e) => { const el = e.target.closest('button'); if (el && (!ignore || !e.detail)) play(+el.dataset.i); };
  grid.onkeydown = (e) => {
    const i = +e.target.dataset.i, pos = order.indexOf(i);
    const cols = Number(grid.style.getPropertyValue('--cols')), x = pos % cols;
    const step = { ArrowRight:x<cols-1?1:0, ArrowLeft:x?-1:0, ArrowUp:-cols, ArrowDown:cols }[e.key];
    if (e.key === 'f' && g.seen[i] !== 1) play(i, true);
    if (step == null) return;
    e.preventDefault();
    const next = cells[order[pos+step]];
    if (next) { e.target.tabIndex = -1; next.tabIndex = 0; next.focus(); }
  };
  function syncClock() {
    if (!g.board || over || document.hidden || $('daymatch')?.open) {
      clearInterval(clockTimer); clockTimer = 0;
    } else if (!clockTimer) {
      start = performance.now(); clockTimer = setInterval(tick, 250);
    }
  }
  function tick() {
    const dt = Math.floor((performance.now() - start) / 1000);
    if (dt) { g.sec += dt; start += dt * 1000; Soli.write($('time'), clock(g.sec)); if (!(g.sec % 5)) save(); }
  }
  document.addEventListener('close', e => { if (e.target.id === 'daymatch') syncClock(); }, true);
  document.addEventListener('visibilitychange', () => { syncClock(); if (document.hidden) save(); });
  addEventListener('pagehide', save);
  const ended = games.active && !games.active.seen && !new URLSearchParams(location.search).has('daily');
  openGame(ended ? '' : games.initial);
})();
