 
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
 
 
function hintButtonFor(cfg, request, show, clear, spend) {
  const hint = document.getElementById('hint'), joker = document.getElementById('use-joker');
  const message = document.getElementById('hint-message');
   
  addEventListener('load', () => setTimeout(() => fetch(cfg.hints).catch(() => {}), 3000), { once:true });
  let worker, line = [];
   
  function say(text) {
    if (message.textContent === text) return;
    message.textContent = text;
    message.classList.toggle('speaking', !!text);
  }
  function cancel() {
    worker?.terminate();
    worker = null;
    hint.removeAttribute('aria-busy');
  }
  addEventListener('pagehide', cancel);
  document.addEventListener('visibilitychange', () => { if (document.hidden) cancel(); });
  function display() {
    if (line.length) return show(line[0]);
     
    if (!joker.hidden) joker.classList.add('hint');
    say(cfg.noWay + (document.getElementById('undo').disabled ? '' : cfg.retry));
  }
  hint.onclick = () => {
    if (worker || document.hidden) return;
    const state = request();
    if (!state) return;
    joker.classList.remove('hint');
    say('');
    if (line.length) return display();
    const ms = matchMedia('(pointer:coarse), (max-width:760px)').matches ? 1400 : 460;
    hint.setAttribute('aria-busy','true');
    try {
      const current = worker = new Worker(cfg.hints);
      current.onmessage = ({ data }) => {
        if (worker !== current) return;
        cancel(); line = data; display();
      };
      current.onerror = () => { if (worker === current) cancel(); };
      current.postMessage({ ...state, ms, scripts:cfg.rules, cfg:{ game:cfg.game, seeds:!!cfg.seeds, decks:!!cfg.decks } });
    } catch { cancel(); }
  };
  joker.onclick = spend;
  return {
    say,
    count(n) {
      const shown = globalThis.ownDigits?.(String(n || '')) ?? String(n || '');  
      if (joker.dataset.n === shown) return;
      joker.hidden = !n;
      joker.dataset.n = shown;
      joker.setAttribute('aria-label',joker.title+' '+n);
    },
    changed(move) {
      cancel(); joker.classList.remove('hint'); clear(); say('');
      if (move && line.length && line[0].every((v,i)=>move[i] === v)) line.shift();
      else line = [];
    }
  };
}
(() => {
  const M = Mahjong, $ = (id) => document.getElementById(id), cfg = JSON.parse($('cfg').textContent), T = cfg.t, L = cfg.labels;
  const board = $('board'), pick = $('opt'), shape = $('shape'), sty = $('sty'), KEY = 'solicards3-mahjong';
  const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches, narrow = () => innerWidth < 720;
  const read = (k) => { try { return JSON.parse(Soli.store.getItem(k)) || {}; } catch { return {}; } };
  const write = (k,v) => { try { Soli.store.setItem(k, JSON.stringify(v)); } catch {   } };
  const me = read('solicards-me'), look = { table: 'green', tiles: 'green', ...read('solicards-look') };
  me.pts ||= 0; me.days ||= {};
  const prefs = read(KEY + '-options'), dailyKey = (date) => 'mahjong' + date;
  let opt = prefs.opt || 2, layout = prefs.layout || 0, day = '', moves = 0, sec = 0, timer, won = false, banked = false;
  let g, P, past = [], selected = -1, els = [], width, height, hintTimer;
  const hints = hintButtonFor(cfg, () => !won && { P, grid:g }, showPair, clearHint,
    () => { if (!won && P.jok.length) shuffle(); });
  const score = () => P.tiles.filter((t) => !t).length * 10 * opt;
  const save = () => games.save({ P, won, past:won ? past.slice(-1) : past, day, moves, sec, opt, layout });
  const count = () => P.tiles.filter(Boolean).length;
  const daily = (date) => M.seed(date + 'mahjong');
  function bank(extra = 0) {
    if (banked || !moves) return;
    const latest = read('solicards-me');
    Object.assign(me.days, latest.days);
    me.pts = (latest.pts ?? me.pts) + score() + extra;
    banked = true; write('solicards-me', { ...latest, pts: me.pts, days: me.days });
  }
  function tick() { if (!timer) timer = setInterval(() => { if (!document.hidden && !won) { sec++; stats(); if (sec % 5 === 0) save(); } }, 1000); }
  const clock = () => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
  const bonus = () => Math.max(0,600-sec)*opt;
  const formatPoints = n => n.toLocaleString(document.documentElement.lang);
  function stats() {
    const points = score() + (won ? bonus() : 0);
    const all = me.pts + (banked ? 0 : points);
    Soli.write($('pts'), formatPoints(points));
    Soli.write($('total-pts'), formatPoints(all));
    Soli.write($('lvl'), 1 + Math.floor(all / 1000));
    if ($('lvl').parentElement.hidden !== (all < 1000)) $('lvl').parentElement.hidden = all < 1000;
    Soli.write($('moves'), moves); Soli.write($('time'), clock()); if ($('undo').disabled !== (!past.length || won)) $('undo').disabled = !past.length || won;
  }
  function deal(date = '', level = opt, index = layout) {
    if (day && !date && !won && !banked) { save(); banked = true; }
    games.select(date); bank(); clearInterval(timer); timer = 0; EndShow.reset(); $('won').hidden = true; stuck.close();
    opt = level; layout = index; day = date; moves = sec = 0; past = []; won = banked = false;
    if (!day) write(KEY + '-options', { opt, layout });
    const tall = narrow(); g = M.layout(M.layouts[layout], tall);
    P = { ...M.deal(g, day ? daily(day) : Math.random), tall, jok: opt === 3 ? [1,1,1] : [] };
    calendar.show(day); save(); mount();
    if (!quiet) els.forEach((e,i) => {
      const ms = g.spots[i].y*18;
      e.classList.add('dealing');
      e.animate([{scale:'1 1'},{scale:'.05 1'}],{duration:110,delay:ms}).onfinish = () => {
        e.classList.remove('dealing'); e.animate([{scale:'.05 1'},{scale:'1 1'}],110);
      };
    });
  }
  function mount() {
    hints.changed();
    selected = -1; pick.value = opt; shape.value = layout;
     
    g = M.layout(M.layouts[layout], P.tall);
    board.replaceChildren();
    els = g.spots.map(({z},i) => {
      const e = document.createElement('button'); e.type = 'button'; e.dataset.i = i; e.className = 'tile';
      e.innerHTML = '<i class="mj-face"></i>'; e.style.setProperty('--light', .88 + z*.045);
      e.onclick = () => tap(i); board.append(e); return e;
    });
    size(); draw();
  }
  function size() {
    const w = board.clientWidth, top = board.getBoundingClientRect().top + scrollY;
    const flat = Soli.sideways(), h = Math.max(flat ? 240 : 370, Soli.height() - top - (flat ? 58 : narrow() ? 55 : 78)), d = g.depth;
     
     
    const min = flat ? 22 : narrow() ? Math.max(30,Math.min(39,(innerHeight-126)/(g.h*1.315+d*.115))) : 38;
    width = Math.floor(Math.min((w-6)/(g.w+d*.075), Math.max(min, h/(g.h*1.315+d*.115)), 108));
    height = Math.round(width * 1.315);
    const dx = Math.round(width*.075), dy = Math.round(width*.115);
    board.style.height = (height*g.h + d*dy + 6) + 'px'; board.style.setProperty('--tw', width+'px'); board.style.setProperty('--th', height+'px');
    els.forEach((e,i) => {
      const {x,y,z} = g.spots[i];
      e.style.left = Math.round((w-g.w*width-d*dx)/2 + x*width + (d-z-1)*dx)+'px';
      e.style.top = Math.round(3+y*height+(d-z-1)*dy)+'px'; e.style.zIndex = 1+z*1000+y*30+x*2;
    });
  }
  function draw() {
    const lit = look['free'+opt] ?? (opt === 1);
    hints.count(P.jok.length);
    board.classList.toggle('light', lit); board.classList.toggle('indices', !!look.indices); stats();
    els.forEach((e,i) => {
      const t = won ? past.at(-1)?.tiles[i] : P.tiles[i]; e.hidden = !t; if (!t) return;
      const f = e.firstChild, label = t < 28 ? String((t-1)%9+1) : 'ESWN'[t-28] || '';
      f.style.setProperty('--col',(t-1)%9); f.style.setProperty('--row',Math.floor((t-1)/9));
      e.dataset.mark = label; e.classList.toggle('blocked', !M.free(g,P.tiles,i));
      e.setAttribute('aria-label', String.fromCodePoint(0x1f000 + (t < 28 ? [7,25,16][Math.floor((t-1)/9)]+(t-1)%9 : t < 35 ? t-28 : t-1)) + ' ' + label);
      e.setAttribute('aria-pressed',selected === i);
    });
  }
  const stuck = document.createElement('dialog'); stuck.className = 'sure'; stuck.id = 'stuck'; stuck.setAttribute('aria-label',L.stuck);
  stuck.innerHTML = '<p></p><div><button></button><button class="go"></button></div>';
  stuck.firstChild.textContent = L.stuck; stuck.querySelector('button').textContent = cfg.undo; stuck.querySelector('.go').textContent = L.shuffle;
  stuck.querySelector('button').onclick = undo; stuck.querySelector('.go').onclick = shuffle;
  document.body.append(stuck);
  function check() {
    if (!count()) return win();
    if (!M.pair(g,P.tiles)) { stuck.querySelector('button').disabled = !past.length; stuck.showModal(); }
  }
  function after() { Soli.played(); moves++; tick(); selected = -1; save(); draw(); check(); }
  function tap(i) {
    if (won || !P.tiles[i]) return;
    if (!M.pair(g,P.tiles)) return check();
    const e = els[i], j = selected;
    if (!M.free(g,P.tiles,i)) {
      if (!quiet) e.animate([0,-3,3,-2,2,0].map((x) => ({ translate: x+'px' })), 210);
      return;
    }
    els.forEach((b) => b.classList.remove('lit'));
    if (i === j || j < 0 || M.kind(P.tiles[i]) !== M.kind(P.tiles[j])) {
      selected = i === j ? -1 : i; draw(); return;
    }
    hints.changed([Math.min(i,j), Math.max(i,j)]);
    past.push(P);
    const tiles = P.tiles.slice(); tiles[i] = tiles[j] = 0;
    const proof = P.proof.filter((p) => !p.includes(i) && !p.includes(j));
    P = { ...P, tiles, proof: proof.length === P.proof.length-1 ? proof : [] };
    if (count() && !quiet) for (const k of [i,j]) {
      const ghost = els[k].cloneNode(true); ghost.classList.add('vanish'); ghost.tabIndex = -1; board.append(ghost);
      ghost.animate([{opacity:1},{opacity:0,translate:'0 -8px',scale:.84}],180).onfinish = () => ghost.remove();
    }
    after();
  }
  function undo() {
    if (!past.length || won) return;
    stuck.close(); P = past.pop(); moves = Math.max(0,moves-1); mount(); save(); check();
  }
  function shuffle() {
    hints.changed(); stuck.close(); past.push(P);
    P = { ...P, ...M.deal(g, Math.random, P.tiles), jok: P.jok.slice(1) };
    const j = $('joker'); j.hidden = false; j.animate([{ opacity: 0, transform: 'translate(-50%,-30%) rotate(-14deg) scale(.7)' }, { opacity: 1, transform: 'translate(-50%,-50%) rotate(0deg)', offset: 0.2 }, { opacity: 1, transform: 'translate(-50%,-50%) rotate(2deg)', offset: 0.75 }, { opacity: 0, transform: 'translate(-50%,-80%) rotate(9deg) scale(.9)' }], { duration: quiet ? 700 : 1500, easing: 'ease-out' }).onfinish = () => { j.hidden = true; };
    after();
  }
  function clearHint() {
    clearTimeout(hintTimer);
    els.forEach(e => e.classList.remove('lit'));
  }
  function showPair(pair) {
    selected = -1; draw(); clearTimeout(hintTimer);
    els.forEach((e,i) => e.classList.toggle('lit', pair.includes(i)));
    hintTimer = setTimeout(() => els.forEach((e) => e.classList.remove('lit')), 1800);
  }
  function win() {
    hints.changed();
    const restored = banked;
    if (day) me.days[dailyKey(day)] = 1;
    bank(bonus());
    won = true;
    clearInterval(timer); timer = 0;
    save(); stats();
    const points = bonus() ? formatPoints(score())+' + '+formatPoints(bonus())+' = '+formatPoints(score()+bonus()) : formatPoints(score());
    $('result').textContent = T.time+' '+clock()+' · '+T.moves+' '+moves+'\n'+T.points+' '+points;
    calendar.show(day, sec, moves);
     
    past.at(-1)?.tiles.forEach((v,i) => {
      if (!v) return;
      const e = els[i]; e.hidden = false; e.disabled = true;
      e.classList.add('decisive'); e.setAttribute('aria-pressed',false);
    });
    const pairs = P.tiles.length/2;
    EndShow.present(T.ending,$('wonh').textContent+' · '+pairs+'/'+pairs,true,true,{cards:false,restored});
  }
  const paint = () => {
    document.documentElement.dataset.table = look.table; board.dataset.tiles = look.tiles;
    sty.querySelectorAll('.sw').forEach((b) => b.setAttribute('aria-pressed', look[b.dataset.k] === b.dataset.v));
  };
  sty.innerHTML = Object.entries({table:['green','blue','wine','night'], tiles:['green','blue','bamboo']}).map(([k,v]) =>
    '<div>'+v.map((x,i) => `<button class="sw sw-${k}" data-k="${k}" data-v="${x}" aria-label="${T.styles[k]} · ${T.styles[x]}" style="--col:${6+i}"></button>`).join('')+'</div>').join('') +
    `<label><input type="checkbox" id="bright"> ${L.free}</label><label><input type="checkbox" id="indices"> ${L.indices}</label>`;
  $('style').onclick = () => { $('bright').checked = look['free'+opt] ?? (opt === 1); $('indices').checked = !!look.indices; sty.showModal(); };
  sty.onclick = (ev) => {
    const b = ev.target;
    if (b === sty) return sty.close();
    if (b.dataset.k) look[b.dataset.k] = b.dataset.v;
    else if (b.matches('input')) look[b.id === 'bright' ? 'free'+opt : b.id] = b.checked;
    else return;
    write('solicards-look',look); paint(); draw();
  };
  paint();
  const games = Soli.games(KEY,T,openGame);
  const calendar = Soli.daily(T, me.days, dailyKey, openGame, 'mahjong', () => moves && !won, games);
  function restore(s) {
    if (!s?.P || ![1,2,3].includes(s.opt) || !Number.isInteger(s.layout) || !M.layouts[s.layout]) return false;
    const size = M.layout(M.layouts[s.layout],narrow()).spots.length;
    function boardState(p) {
      if (!Array.isArray(p?.tiles) || p.tiles.length !== size ||
          !p.tiles.every(t=>Number.isInteger(t) && t>=0 && t<=42)) return false;
       
      if (!Array.isArray(p.proof) || !p.proof.every(pair=>Array.isArray(pair) && pair.length===2 &&
          pair.every(i=>Number.isInteger(i) && i>=0 && i<size))) p.proof=[];
      return true;
    }
    function position(p) {
      if (!boardState(p)) return false;
      if (!Array.isArray(p.jok)) p.jok=[];
      delete p.alt;
      return true;
    }
    if (!position(s.P)) return false;
    if (!Array.isArray(s.past) || !s.past.every(position)) s.past=[];
    return true;
  }
  function openGame(date) {
    if (P && !won) save();
    const s = games.select(date);
    if (P && !!day !== !!date) banked = true;
     
    if ((!P || day !== date && (date || !s?.won)) && restore(s)) {
      clearInterval(timer); timer = 0; EndShow.reset(); $('won').hidden = true; stuck.close();
      ({ P, past = [], day = '', moves, sec, opt, layout } = s);
      won = false; banked = !!s.won && !count();
      calendar.show(day); mount(); save(); if (moves) tick(); check();
    } else if (date) deal(date, 2, 0);
    else {
      const options = read(KEY + '-options');
      deal('', options.opt || 2, options.layout || 0);
    }
  }
  const ordinary = () => day ? openGame('') : deal();
  $('new').onclick = () => day ? ordinary() : calendar.askNew(ordinary); $('again').onclick = ordinary; $('undo').onclick = undo;
  pick.onchange = () => {
    const level = +pick.value, label = pick.selectedOptions[0].textContent;
    pick.value = opt;
    calendar.askNew(() => deal('',level,[0,1,0,2][level]), label, true);
  };
  shape.onchange = () => {
    const index = +shape.value, label = shape.selectedOptions[0].textContent;
    shape.value = layout;
    calendar.askNew(() => deal('',[2,1,3,2,2,2][index],index), label, true);
  };
  addEventListener('keydown', (ev) => {
    if (ev.target.isContentEditable || ev.target.closest?.('input, textarea, dialog')) return;
    const z = ev.key.toLowerCase() === 'z' || (ev.code === 'KeyZ' && !/^[a-z]$/i.test(ev.key));
    if (!z || !(ev.ctrlKey || ev.metaKey) || ev.shiftKey || ev.altKey) return;
    ev.preventDefault(); undo();
  });
  addEventListener('resize', size);
  const url = new URL(location.href);
  if (url.searchParams.has('daily')) {
    url.searchParams.delete('daily');
    history.replaceState(history.state, '', url);
  }
  openGame(games.initial);
  document.fonts.ready.then(size);
})();
