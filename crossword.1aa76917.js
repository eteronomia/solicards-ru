 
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
         
        const undo = solo && get('undo');
        if (undo && bottom - undo.getBoundingClientRect().top + 4 <= innerHeight)
          top = Math.min(top, undo.getBoundingClientRect().top - 4);
        if (bottom > innerHeight || (top < 0 && bottom-top <= innerHeight))
          scrollBy({top:Math.max(bottom-innerHeight, Math.min(0,top)),behavior:'instant'});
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
      if (Soli.keyboard) panel.querySelector('button:not([hidden])')?.focus({preventScroll:true});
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
      if (bar) {
        tuck(board,bar);
        current.shape = new ResizeObserver(() => tuck(board,bar));
        current.shape.observe(board);
      }
      board.classList.add('finished');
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
          ...[see, board.querySelector('.seas .own'), bar && get('scoreline')].map(e => e?.getBoundingClientRect().bottom || 0));
        if (bottom > innerHeight || top < 0 && bottom-top < innerHeight)
          scrollBy({top:Math.max(top-6,bottom-innerHeight+6),behavior:'instant'});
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
    row.className='closingRow'; row.dir='auto';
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
const crosswordRuns = function runs(mask) {
  const n = Math.sqrt(mask.length), entries = [];
  let number = 0;
  for (let i=0; i<mask.length; i++) {
    if (mask[i]==='#') continue;
    let start = false;
    for (const step of [1,n]) {
      const room = step===1 ? n-i%n : n-Math.floor(i/n);
      if (room<2 || mask[i+step]==='#' || (room<n && mask[i-step]!=='#')) continue;
      if (!start) number++;
      start = true;
      const cells = [];
      for (let j=i; cells.length<room && mask[j]!=='#'; j+=step) cells.push(j);
      entries.push({number,down:step!==1,cells});
    }
  }
  return entries;
};
(() => {
  const $=id=>document.getElementById(id);
  const el=id=>$('cw-'+id);
  const t=JSON.parse($('cfg').textContent), lang=document.documentElement.lang;
  const board=el('grid'), size=$('opt'), level=el('level'), result=el('result');
  const touch=matchMedia('(max-width:760px),(any-pointer:coarse)');
  const key='solicards-crossword-1-'+Soli.edition;
  const indices=n=>t.grids.flatMap((s,i)=>s.length===n*n?[i]:[]);
  const sizes=[...size.options].map(o=>+o.value);
  const dailyOrder=indices(sizes[0]).flatMap((_,i)=>sizes.map(n=>indices(n)[i]));
  let state={size:sizes[innerWidth<=760?0:1],level:0,regular:{}};
  let snapshot;
  function read() {
    try {
      const raw=Soli.store.getItem(key);
      if (raw===snapshot) return;
      snapshot=raw;
      const saved=JSON.parse(raw);
      if (!sizes.includes(saved?.size) || !saved.regular) return;
       
      const fits=s=>Array.isArray(s?.letters) && t.grids[s.id]?.length===s.letters.length &&
        s.letters.every((c,i)=>(c==='#')===(t.grids[s.id][i]==='#'));
      for (const n of sizes) if (!fits(saved.regular[n])) delete saved.regular[n];
      if (!fits(saved.daily)) delete saved.daily;
      return saved;
    } catch {}
  }
  state=read()||state;
   
  if (sizes.includes(history.state?.crosswordSize)) state.size=history.state.crosswordSize;
  function save() {
    try {
      const raw=JSON.stringify(state);
      Soli.store.setItem(key,raw);
      snapshot=raw;
    } catch {}
  }
  let slot, grid, n, entries, cells, active, pos, done, selected;
  const fresh=(id,date)=>({id,date,letters:[...t.grids[id]].map(c=>c==='#'?'#':''),undo:[],reveals:0});
  const clue=e=>t.clues[e.answer][state.level];
  const empty=e=>e.cells.find(c=>!slot.letters[c]);
  const numbers=[];
   
  const typed=[];
  const errors=new Set();
  const challenge=Soli.challenge(t,null,()=>{
    const own=state.regular[state.size], begun=s=>s?.letters.some(c=>c && c!=='#');
    return {started:begun(slot),resume:begun(own) && own.letters.join('')!==t.grids[own.id] ? ()=>load(false) : null};
  });
   
  const arrow=down=>`<svg class="sign" viewBox="0 0 12 12" role="img" aria-label="${t.dirs[+down]}"><path d="${down?'M6 1.5v9M2.5 7 6 10.5 9.5 7':'M1.5 6h9M7 2.5 10.5 6 7 9.5'}"/></svg>`;
  function layout(answers=false) {
    return [...grid].map((c,i)=>c==='#'?'<i></i>':
      `<span><small>${numbers[i]||''}</small><b>${answers?c:''}</b></span>`).join('');
  }
   
   
  function sync() {
    const saved=read();
    if (!saved) return true;
    state.regular=saved.regular;
    state.daily=saved.daily;
    const latest=slot.date?state.daily:state.regular[state.size];
    if (latest?.id!==slot.id || latest.date!==slot.date) {
      load(!!slot.date,false);
      return false;
    }
    const changed=JSON.stringify(slot)!==JSON.stringify(latest);
    slot=latest;
    if (changed) {
      typed.length=0;
      errors.clear();
      render();
    }
    return true;
  }
  addEventListener('storage',e=>{if (e.key===key) sync();});
  function load(daily,persist=true) {
    EndShow.reset();
    errors.clear();
    typed.length=0;
    if (daily) {
      const day=Soli.dealDate();
      if (state.daily?.date!==day) state.daily=fresh(dailyOrder[Soli.dayIndex(day,dailyOrder.length)],day);
      slot=state.daily;
    } else {
      slot=state.regular[state.size] ||= fresh(indices(state.size)[0]);
    }
    const url=new URL(location.href);
    if (daily!==url.searchParams.has('daily') || history.state?.crosswordSize!==state.size) {
      if (daily && !url.searchParams.has('daily')) url.searchParams.set('daily','');
      if (!daily) url.searchParams.delete('daily');
      history.replaceState({...history.state,crosswordSize:state.size},'',url);
    }
    $('day').setAttribute('aria-pressed',String(daily));
    challenge(slot.date);
    grid=t.grids[slot.id];
    n=Math.sqrt(grid.length);
    size.value=n;
    size.disabled=daily;
    $('new').textContent=daily?t.free:newLabel;
    el('again').textContent=daily?t.free:t.again;
    level.selectedIndex=state.level;
    board.style.setProperty('--n',n);
    numbers.length=0;
    entries=crosswordRuns(grid).sort((a,b)=>a.down-b.down);
    for (const e of entries) {
      e.answer=e.cells.map(i=>grid[i]).join('');
      numbers[e.cells[0]]=e.number;
    }
    board.innerHTML=layout();
    cells=[...board.children];
    cells.forEach((cell,i)=>{
      if (grid[i]==='#') return;
      cell.tabIndex=-1;
      cell.setAttribute('role','button');
      cell.onclick=()=>{
        select(i);
      };
    });
    for (let d=0;d<2;d++) el('list'+d).replaceChildren();
    for (const e of entries) {
      const button=e.button=document.createElement('button');
      button.innerHTML='<b>'+e.number+'</b><span></span>';
      button.lastChild.textContent=clue(e);
      button.onclick=()=>{
        typed.length=0;
        jump(e);
        focusGrid();
      };
      el('list'+Number(e.down)).append(button);
    }
    if (typeof ResizeObserver!=='undefined') for (const d of [0,1]) {
      const list=el('list'+d);
      const more=()=>list.parentElement.classList.toggle('cw-more',list.scrollTop+list.clientHeight<list.scrollHeight-1);
      list.onscroll=more;
      if (!list.resize) {
        list.resize=new ResizeObserver(more);
        list.resize.observe(list);
      }
      more();
    }
    selected=false;
    jump(entries.find(e=>empty(e)!=null)||entries[0]);
    if (persist) save();
  }
  function focusGrid() {
    cells[pos].focus({preventScroll:true});
    if (touch.matches && !done) el('play').scrollIntoView({block:'nearest',behavior:'instant'});
  }
  function jump(e) {
    active=e;
    pos=empty(e)??e.cells[0];
    render();
  }
  function select(i,down) {
    typed.length=0;
    const choices=entries.filter(e=>e.cells.includes(i));
    if (down==null) down=selected && i===pos?!active.down:active.down;
    active=choices.find(e=>e.down===down)||choices[0];
    pos=i;
    selected=true;
    render();
    focusGrid();
  }
  function next(step,skipFilled=false) {
    if (!skipFilled) typed.length=0;
    const at=entries.indexOf(active);
    for (let i=1;i<=entries.length;i++) {
      const e=entries[(at+step*i+entries.length)%entries.length];
      if (!skipFilled || empty(e)!=null) return jump(e);
    }
    render();
  }
  function render(played=false) {
    done=slot.letters.join('')===grid;
    for (const [i,cell] of cells.entries()) {
      if (grid[i]==='#') continue;
      cell.lastChild.textContent=slot.letters[i];
      cell.className=i===pos?'here':!done && active.cells.includes(i)?'lit':'';
      if (errors.has(i)) cell.classList.add('error');
      cell.tabIndex=i===pos?0:-1;
      cell.setAttribute('aria-label',[(Math.floor(i/n)+1),i%n+1,slot.letters[i],errors.has(i)?t.bad:'',i===pos?clue(active):''].join(' '));
    }
    for (const e of entries) {
      e.button.className=active===e && !done?'lit':empty(e)==null?'filled':'';
      if (active===e && !done) {
        const list=e.button.parentElement;
        const y=e.button.getBoundingClientRect().top-list.getBoundingClientRect().top;
        if (y<0 || y+e.button.offsetHeight>list.clientHeight) list.scrollTop+=y-list.clientHeight/3;
      }
    }
    el('label').innerHTML=active.number+' '+arrow(active.down);
    el('text').textContent=clue(active);
    el('status').textContent=!done && slot.letters.every(Boolean)?t.full:'';
    if (done) {
      const line=(name,n)=>'<span>'+name+' <b>'+n+'</b></span> ';
      el('count').innerHTML=line(t.count,entries.length+' / '+entries.length)+(slot.reveals?line(t.helps,slot.reveals):'');
      if (played) for (const d of [0,1]) el('list'+d).scrollTop=0;
      EndShow.review(t,t.done,{board,panel:result,won:played});
    } else EndShow.reset();
    el('current').hidden=el('keys').hidden=done;
    $('undo').disabled=done || !slot.undo.length;
    el('reveal').disabled=done || slot.letters[pos]===grid[pos];
    el('check').disabled=done || !active.cells.some(i=>slot.letters[i]);
    if (done && slot.date) Soli.finish('crossword',slot.date);
  }
  function edit(value,reveal=false,backspace=false) {
    if (!sync() || done || (reveal && slot.letters[pos]===grid[pos])) return;
    Soli.played();
    selected=true;
    const prev=[pos,entries.indexOf(active),slot.reveals];
    if (reveal || (!value && !backspace)) typed.length=0;
    if (backspace && !slot.letters[pos]) {
      while (typed.at(-1)?.[0]===pos) typed.pop();
      if (typed.length) [pos,active]=typed.pop();
      else pos=active.cells[Math.max(0,active.cells.indexOf(pos)-1)];
    }
    if (!value && !slot.letters[pos]) {
      render();
      focusGrid();
      return;
    }
    if (value && !reveal) typed.push([pos,active]);
    errors.delete(pos);
    const previous=slot.letters[pos];
    slot.undo.push([...prev,pos,previous]);
    slot.letters[pos]=value;
    if (reveal) slot.reveals++;
    if (value && slot.letters.join('')!==grid) {
      const rest=active.cells.slice(active.cells.indexOf(pos)+1);
      const target=(previous && !reveal?rest[0]:rest.find(c=>!slot.letters[c]))??empty(active);
      if (target==null) next(1,true);
      else { pos=target; render(); }
    } else render(true);
    save();
    focusGrid();

  }
  function enter(value) {
    if (!sync() || done) return;
    const upper=value.toUpperCase();
    const chars=t.replace[upper]||upper.normalize('NFD').replace(/[\u0300-\u036f]/g,'');
    if (!/^[A-Z]{1,2}$/.test(chars)) return;
     
    if (chars.length===2) {
      const at=active.cells.indexOf(pos), before=active.cells[at-1];
       
      if (before!=null && !slot.letters[pos] && slot.letters[before]===chars[0] && typed.at(-1)?.[0]!==before) {
        return edit(chars[1]);
      }
      const second=active.cells[at+1];
      if (second==null) return;
      const word=active;
      edit(chars[0]);
      if (done || (pos!==second && slot.letters[second]===chars[1])) return;
      active=word;
      pos=second;
    }
    edit(chars.at(-1));
  }
  $('undo').onclick=()=>{
    if (!sync() || done || !slot.undo.length) return;
    const [where,index,helps,i,letter]=slot.undo.pop();
    typed.length=0;
    errors.delete(i);
    slot.letters[i]=letter;
    slot.reveals=helps;
    pos=where;
    active=entries[index];
    render();
    focusGrid();
    save();
  };
  el('check').onclick=()=>{
    const wrong=active.cells.filter(i=>slot.letters[i] && slot.letters[i]!==grid[i]);
    for (const i of wrong) errors.add(i);
    render();
    el('status').textContent=wrong.length?t.wrong:t.ok;
    focusGrid();
  };
  el('reveal').onclick=()=>edit(grid[pos],true);
  el('prev').onclick=()=>{next(-1); focusGrid();};
  el('next').onclick=()=>{next(1); focusGrid();};
  level.onchange=()=>{
    sync();
    state.level=level.selectedIndex;
    for (const e of entries) e.button.lastChild.textContent=clue(e);
    render();
    save();
  };
  function another(sure) {
    if (!sync()) return;
    if (!slot.date && !done && slot.undo.length && sure!==true) return Soli.confirmNew(t,()=>another(true));
    const free=state.regular[state.size];
    if (free && (!slot.date || free.letters.join('')===t.grids[free.id])) {
      const ids=indices(state.size);
      state.regular[state.size]=fresh(ids[(ids.indexOf(free.id)+1)%ids.length]);
    }
    load(false);
  }
  const newLabel=$('new').textContent;
  $('new').onclick=el('again').onclick=another;
  size.onchange=()=>{const n=+size.value; sync(); state.size=n; load(false);};
  $('day').onclick=()=>{const daily=slot.date!==Soli.dealDate(); sync(); load(daily);};
  for (const row of t.keys) {
    const line=document.createElement('div');
    for (const c of row) {
      const button=document.createElement('button');
      button.textContent=c;
      button.onclick=()=>edit(c);
      line.append(button);
    }
    el('keys').append(line);
  }
  const erase=document.createElement('button');
  erase.setAttribute('aria-label',t.erase);
  erase.innerHTML='<svg class="sign wide" viewBox="0 0 16 12" aria-hidden="true"><path d="M5.5 1.5h9v9h-9L1.5 6ZM8 4l4 4m0-4L8 8"/></svg>';
  erase.onclick=()=>edit('',false,true);
  el('keys').lastChild.append(erase);
  document.addEventListener('keydown',e=>{
    if (done || e.altKey || e.ctrlKey || e.metaKey || e.target.closest('header,footer,dialog,input,textarea,a,[contenteditable]')) return;
    const letter=e.key.length===1 && /\p{L}/u.test(e.key);
    if (e.target.closest('select') && (!letter || (e.target!==size && e.target!==level))) return;
    const offsets={ArrowLeft:-1,ArrowRight:1,ArrowUp:-n,ArrowDown:n};
    if (letter) enter(e.key);
    else if (e.key==='Backspace' || e.key==='Delete') edit('',false,e.key==='Backspace');
    else if (e.target.closest('button')) return;
    else if (e.key==='Enter') {next(e.shiftKey?-1:1); focusGrid();}
    else if (e.key===' ') select(pos,!active.down);
    else if (offsets[e.key]) {
      const step=offsets[e.key],down=Math.abs(step)>1;
      let i=pos+step;
      while (grid[i]==='#') i+=step;
      if (grid[i] && (down || Math.floor(i/n)===Math.floor(pos/n))) select(i,down);
    } else return;
    e.preventDefault();
  });
  function sheets() {
    const groups=t.dirs.map((dir,d)=>'<h3>'+dir+'</h3>'+entries.filter(e=>+e.down===d)
      .map(e=>'<div><b>'+e.number+'</b> '+clue(e)+'</div>').join('')).join('');
    el('printout').innerHTML=[false,true].map(solution=>
      `<article><h2>${solution?t.solution:t.name} · SoliCards</h2><div class="cw-grid" style="--n:${n}">${layout(solution)}</div>${solution?'':'<section>'+groups+'</section>'}</article>`).join('');
  }
  addEventListener('beforeprint',sheets);
  el('print').onclick=()=>{sheets();window.print();};
  load(new URLSearchParams(location.search).has('daily'));
})();
