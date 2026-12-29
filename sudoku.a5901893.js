 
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
  const challenge = Soli.challenge(t,'sudoku',() => {
    const own = t.level==null ? read('') : read('-game-'+t.level);
    return { started:g.started || g.paused, resume:own?.started && !own.won ? regular : null };
  }), key = 'solicards-sudoku';
   
  const read = suffix => {
    try {
      const saved=JSON.parse(Soli.store.getItem(key+suffix));
      if (suffix && suffix!=='-daily' && !/^-game-[0-4]$/.test(suffix)) return saved;
      if (!saved || ![saved.board,saved.clues,saved.marks].every(a=>Array.isArray(a) && a.length===81) ||
          !saved.clues.every(n=>Number.isInteger(n) && n>=0 && n<=9) ||
          !saved.board.every((n,i)=>Number.isInteger(n) && n>=0 && n<=9 && (!saved.clues[i] || n===saved.clues[i]))) return null;
      const solved=Sudoku.solve(saved.clues);
      if (!solved || !t.lists[solved.grade]) return null;
      if (suffix==='-daily') {
        if (!saved.date || solved.grade!==1) return null;
      } else if (saved.date || suffix && suffix!=='-game-'+solved.grade) return null;
      saved.level=solved.grade;
      if (saved.played==null) saved.played=!!(saved.undo?.length || saved.redo?.length);
      function repair(step) {
        if (![step?.board,step?.marks].every(a=>Array.isArray(a) && a.length===81)) return false;
        saved.clues.forEach((v,i)=>{ if (v) { step.board[i]=v; step.marks[i]=0; } });
        return true;
      }
      repair(saved);
      for (const steps of ['undo','redo']) saved[steps]=Array.isArray(saved[steps]) ? saved[steps].filter(repair) : [];
      return saved;
    } catch { return null; }
  };
  const write = (suffix,v) => { try { Soli.store.setItem(key+suffix,JSON.stringify(v),
    v?.undo?.length || v?.redo?.length ? () => JSON.stringify({...v,undo:[],redo:[]}) : null); } catch {} };
   
   
  const legacy=read('');
  if (legacy && !read('-game-'+legacy.level)) write('-game-'+legacy.level,legacy);
  const destination=location.hash.match(/^#level-([0-4])$/);
  const recent = read('-recent');
  const order = Array.isArray(recent) ? recent.filter(i=>Number.isInteger(i) && t.lists[i]) : [];
  function remember(game) {
    if (!game || game.date || !game.started || game.won || order[0]===game.level) return;
    if (order.includes(game.level)) order.splice(order.indexOf(game.level),1);
    order.unshift(game.level);
    write('-recent',order);
  }
  remember(legacy);
  if (destination) window.history.replaceState(window.history.state,'',location.pathname+location.search);
  const prefs = {auto:true,errors:true,timer:true,...read('-prefs')};
  const clock = sec => Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');
  const keys = [...$('keys').children], grid = $('grid'), opt = $('opt');
  const againLabel = $('again').textContent;
  const digitList = new Intl.ListFormat(Soli.script);
  const cells = Array.from({length:81},(_,i) => {
    const b = document.createElement('button');
    b.onclick = () => select(i);
    grid.append(b);
    $('print-grid').append(document.createElement('span'));
    return b;
  });
  let g, solution, tip, last, loading = false;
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
    remember(g);
    if (!g.date) write('-game-'+g.level,g);
    write(g.date ? '-daily' : '',g);
    write('-active',!!g.date);
  }
  setInterval(tick,500);
  addEventListener('pagehide',save);
  document.addEventListener('visibilitychange',save);

  function lesson() {
    if (!tip) return;
    const step = tip.steps[g.page] || tip;
    const digits = step.mask ? digitList.format(Sudoku.digits(step.keep || step.mask).map(String)) : step.d;
     
    const where = step.kind==='chain' || step.kind==='colour' ? '' : (Math.floor(tip.i/9)+1)+', '+(tip.i%9+1)+' · ';
    $('reason').textContent = where+t[step.kind].replace('{}',digits);
    $('step').hidden = !tip.steps.length;
    $('step').textContent = (g.page+1)+' / '+(tip.steps.length+1)+' ›';
    if (!tip.steps.length) return step;
    const masks = Sudoku.initial(g.board);
    for (const prior of tip.steps.slice(0,g.page)) for (const i of prior.out) masks[i] &= ~prior.mask;
    return {...step,masks};
  }
  function draw() {
    const {board,marks,selected,locked,paused,won} = g, blocked = paused || won;
    const step = lesson(), match = locked || board[selected], full = !board.includes(0);
    const counts = Array(10).fill(0);
    cells.forEach((b,i) => {
      const v = board[i], wrong = v && v!==solution[i] && (prefs.errors || full || tip?.i===i);
      if (!wrong) counts[v]++;
      const classes = [g.clues[i] ? 'given' : '',wrong ? 'wrong' : ''];
      if (step) {
        if (step.from.includes(i)) classes.push('source-cell');
        if (step.kind==='chain' && (i===step.from[0] || i===step.from.at(-1))) classes.push('chain-end');
        if (step.kind==='colour' && step.from.includes(i)) classes.push(step.blue.includes(i) ? 'sky' : 'gold');
        if (step.out?.includes(i)) classes.push('cut');
        if (step.i===i) classes.push('target');
      } else {
        if (Sudoku.peers[selected]?.includes(i)) classes.push('peer');
        if (v && v===match) classes.push('equal');
        if (i===selected) classes.push('chosen');
      }
      const mask = step?.masks?.[i] ?? marks[i];
      if (!v && mask) classes.push('notes');
      b.className = classes.join(' ');
      b.tabIndex = i===(selected<0 ? 0 : selected) ? 0 : -1;
      const notes = Sudoku.digits(mask);
      if (v || !mask) b.textContent = v || '';
      else b.innerHTML = notes.map(d => '<span style="grid-area:'+Math.ceil(d/3)+'/'+((d-1)%3+1)+'"'+
        (classes.includes('cut') && (step.mask & (1<<d)) ? ' class="remove"' : '')+'>'+d+'</span>').join('');
      b.setAttribute('aria-label',(Math.floor(i/9)+1)+', '+(i%9+1)+' · '+(v || (mask ? t.notes+' '+notes.join(', ') : t.empty))+(wrong ? ' · '+t.wrong : ''),
        step?.kind==='colour' ? step.mask : 0);
    });
    grid.style.visibility = paused ? 'hidden' : '';
    $('resume').hidden = !paused;
    $('time').hidden = !prefs.timer;
    $('progress').textContent = paused ? '' : board.filter(Boolean).length+' / 81';
    $('pause').disabled = blocked;
    $('undo').disabled = blocked || !g.undo.length;
    $('redo').disabled = blocked || !g.redo.length;
    $('erase').disabled = blocked || selected<0 || !!g.clues[selected] || !(board[selected] || marks[selected]);
    $('notes').disabled = $('hint').disabled = blocked;
    if ($('print-current')) $('print-current').disabled = paused;
    $('notes').setAttribute('aria-pressed',g.pencil);
    $('hint').setAttribute('aria-pressed',!!tip);
    $('lesson').hidden = !tip || paused;
    keys.forEach((k,i) => {
      k.disabled = blocked;
      k.classList.toggle('used',counts[i+1]>=9);
      k.classList.toggle('related',!blocked && !step && match===i+1);
      k.setAttribute('aria-pressed',locked===i+1);
    });
    save();
  }
  function finish() {
    tick();
    g.won = Math.max(1,Math.floor(g.ms/1000));
    if (g.assisted) return result();
    const stats = read('-stats') || {};
    const s = stats[g.level] ||= {wins:0,total:0,best:g.won,streak:0};
    s.wins++; s.total+=g.won; s.best=Math.min(s.best,g.won);
    const day = Date.parse(g.date || Soli.dealDate())/86400000;
    if (s.day==null || day>s.day) { s.streak = s.day===day-1 ? s.streak+1 : 1; s.day = day; }
    write('-stats',stats);
    g.stats = s;
    result();
  }
  const victory = $('outcome').textContent;
  function result() {
    const s = g.stats;
    grid.closest('.sdk').classList.add('solved');
    $('result').textContent = opt.selectedOptions[0].textContent+' · 81/81 · '+clock(g.won);
    $('outcome').textContent = g.assisted ? t.assisted : victory;
    $('wins').closest('dl').hidden = !!g.assisted;
    if (!g.assisted) {
      $('wins').textContent = s.wins;
      $('streak').textContent = s.streak;
      $('best').textContent = clock(s.best);
      $('average').textContent = clock(Math.round(s.total/s.wins));
    }
    const previous = g.date && (t.level==null ? read('') : read('-game-'+t.level));
    const resume = previous && !previous.won && (previous.started || previous.paused);
    $('again').textContent = resume ? t.back : againLabel;
    $('again').onclick = resume || g.date && t.level!=null ? regular : () => fresh(g.level);
    if (g.assisted) {
      challenge(g.date);
      if (g.date) Soli.finish('sudoku',g.date);
    } else challenge(g.date,g.won);
    EndShow.review(t,$('outcome').textContent+' · 81/81',{won:!g.assisted,board:grid,anchor:grid.parentElement,panel:$('resultBox'),inline:true,plain:true});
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
    const appliedHint=!!tip && d===tip.d && i===tip.i;
    tip = null;
    if (i<0 || (!d && !g.board[i] && !g.marks[i]) || g.clues[i] || (pencil && d && g.board[i]) || (d && d===g.board[i])) return draw();
    g.undo.push(snapshot()); g.redo=[];
    if (d && pencil) g.marks[i] ^= 1<<d;
    else {
      g.board[i]=d; g.marks[i]=0;
       
      if (prefs.auto && d && (!prefs.errors || d===solution[i])) {
        for (const j of Sudoku.peers[i]) g.marks[j] &= ~(1<<d);
      }
    }
     
    if (!g.date && !g.played && d && !appliedHint) {
      g.played=true;
      document.dispatchEvent(new CustomEvent('sudoku-start',{detail:{level:g.level}}));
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
    if (g.locked || g.selected<0 || g.clues[g.selected]) {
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
  $('pause').onclick = () => { g.paused=true; draw(); $('resume').focus({preventScroll:true}); };
  $('resume').onclick = () => { g.paused=false; draw(); };
  $('settings').onclick = () => $('prefs').showModal();
  for (const k of Object.keys(prefs)) {
    $(k).checked=prefs[k];
    $(k).onchange = () => { prefs[k]=$(k).checked; write('-prefs',prefs); if (g) draw(); };
  }
   
  function printGrid(current) {
    if (!g) return;
    [...$('print-grid').children].forEach((el,i) => {
      const value=(current ? g.board : g.clues)[i], notes=current && !value && g.marks[i];
      el.classList.toggle('pencil',!!notes);
      el.classList.toggle('entry',!!current && !g.clues[i] && !!value);
      if (!notes) el.textContent=value || '';
      else el.innerHTML=Sudoku.digits(notes).map(d=>'<span style="grid-area:'+Math.ceil(d/3)+'/'+((d-1)%3+1)+'">'+d+'</span>').join('');
    });
  }
  sudokuControls(keys,number,d => {
    if (!g || g.paused || g.won || g.selected<0 || g.board[g.selected]) return false;
    if (d) { g.started=true; enter(g.selected,d,true); }
    return true;
  },printGrid,putDown);
  function explain() {
    const wrong = g.board.findIndex((v,i)=>v && v!==solution[i]);
    if (wrong>=0) return {kind:'fix',i:wrong,d:0,from:[],steps:[]};
    const next = Sudoku.hint(g.board);
    if (next) return next;
     
     
    const b = g.clues.slice();
    while (b.includes(0)) {
      const h = Sudoku.hint(b);
      if (!g.board[h.i]) return h;
      b[h.i]=h.d;
    }
  }
  $('hint').onclick = () => {
    if (tip) {
      if (tip.d) g.assisted=true;
      return enter(tip.i,tip.d,false,true);
    }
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
      const cell=cells[g.selected < 0 ? i : g.selected];
      cell?.focus({preventScroll:true});
      cell?.scrollIntoView({block:'nearest',inline:'nearest'});
    } else if (/^[1-9]$/.test(key)) {
       
      const focused=cells.indexOf(document.activeElement);
      if (focused>=0 && g.selected<0 && !g.locked && !g.clues[focused]) g.selected=focused;
      number(Number(key));
    }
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
        let index = date ? Soli.dayIndex(date,list.length) : Math.floor(Math.random()*list.length);
        if (!date && list[index]===g?.clues.join('')) index=(index+1)%list.length;
        const clues = Array.from(list[index],Number);
        saved = {level,date,clues,board:clues.slice(),marks:clues.map(()=>0),selected:-1,locked:0,
          pencil:false,undo:[],redo:[],ms:0,started:false,played:false,paused:false,won:0};
      }
      const solved = Sudoku.solve(saved.clues);
      if (!solved) throw Error();
      g=saved; solution=solved.board; last=null; tip=g.help ? explain() : null;
      opt.value=g.level;
      const back=$('saved-grid');
      const previous=order.find(i=>{
        if (!g.date && i===g.level) return false;
        const game=read('-game-'+i);
        return game?.started && !game.won;
      });
      back.hidden=previous==null;
      if (!back.hidden) {
        const name=opt.options[previous].textContent;
        back.textContent=t.resume+' · '+name;
        back.title=t.back+' · '+name;
        back.onclick=()=>switchLevel(previous);
      }
      $('day').setAttribute('aria-pressed',!!g.date);
      printGrid(false);
      [...$('print-grid').children].forEach((el,i) => el.textContent=g.clues[i] || '');
      if (g.won) result();
      else challenge(g.date);
      draw();
    } catch (error) {
      if (g) { opt.value=g.level; tip=null; draw(); }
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
    const previous=g && !g.date ? g : read('-game-'+level);
    if (!previous || previous.won || !previous.undo.length && !previous.redo.length) return load(level);
    Soli.confirmNew(g?.date ? {...t,sure:t.replace} : t,()=>load(level),'',()=>{ if (g) opt.value=g.level; else regular(); });
  }
  if (!matchMedia('(pointer:coarse)').matches) document.fonts.ready.then(()=>{
    if (!location.hash && !scrollY && $('keys').getBoundingClientRect().bottom>innerHeight) Soli.show(true);
  });
  $('new').onclick = () => g?.date && (t.level!=null || g.date!==Soli.dealDate()) ? regular() : fresh(g?.level ?? +opt.value);
  function switchLevel(level) {
    const url=opt.options[level].dataset.path;
    if (url) {
      opt.value=g?.level ?? level;
      location.assign(url);
    } else load(level,'',read('-game-'+level));
  }
  opt.onchange = () => switchLevel(+opt.value);
  function today(ask=true) {
    const date=Soli.dealDate(), old=read('-daily');
    const next=()=>load(1,date,old?.date===date ? old : null), stay=()=>load(1,old.date,old);
    if (!old || old.date===date || old.won || !old.undo.length && !old.redo.length) next();
    else if (ask && Soli.parkDaily(key+'-daily',old.date,old)) next();
    else if (ask) Soli.confirmNew(t,next,'',stay); else stay();
  }
  function regular() {
    const own=read('');
    const level=t.level ?? own?.level ?? (+opt.dataset.initial || 0);
    load(level,'',read('-game-'+level) || (own?.level===level ? own : null));
  }
  $('day').onclick = () => {
    if (g?.date===Soli.dealDate()) regular();
    else if (t.dailyPath) location.assign(t.dailyPath);
    else today();
  };
  if (new URLSearchParams(location.search).has('daily')) {
    if (t.dailyPath) location.replace(t.dailyPath);
    else today();
  }
  else if (t.level==null && destination && t.lists[+destination[1]]) load(+destination[1],'',read('-game-'+destination[1]));
  else if (t.level==null && read('-active')) today(false);
  else regular();
})();
