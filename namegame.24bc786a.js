 
 
const Ballpoint = (() => {
  const {game} = JSON.parse(document.getElementById('cfg').textContent);
  const [cols,rows] = {hangman:[4,2], namegame:[8,5], tictactoe:[8,7], sos:[8,8], dots:[6,6], seabattle:[6,10]}[game];
  requestAnimationFrame(() => {
     
    const host = document.querySelector('#board.pencil') || document.body;
    host.insertAdjacentHTML('beforeend', `<svg width="0" height="0" style="position:absolute" aria-hidden="true">
      <defs><image id="pen-sheet" width="${cols}" height="${rows}" preserveAspectRatio="none"/></defs></svg>`);
    const sheet = document.getElementById('pen-sheet');
    sheet.onload = () => document.body.classList.add('pen-ready');
    sheet.setAttribute('href','/img/pen/'+game+'-v1.webp');
  });
  const tile = (i,x=0,y=0,w=1,h=1) => {
     
    const strip = game==='dots' && i>=12 && i<30;
    const top = (i/cols|0)+(strip?48/116:0);
    return `<svg class="pen-patch" x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${i%cols} ${top} 1 ${strip?20/116:1}" preserveAspectRatio="none" aria-hidden="true"><use href="#pen-sheet"/></svg>`;
  };
  return {tile};
})();
 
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
    const face = '.mini,.stone', box = e => e.getBoundingClientRect(), {top,bottom} = box(list), y = list.scrollTop;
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
    panel.hidden = false; Soli.dots(panel);
    if (!says(result,line)) result.textContent = line;
    current.reveal();
  }

   
  function whole(board) {
    if (innerWidth > 760 && !Soli.sideways()) return;
    requestAnimationFrame(() => {
      const button = get('seeResult'), r = board.parentNode.getBoundingClientRect(); if (!button || !get('end').hidden) return;
      const top = r.height > innerHeight + 8 ? Math.max(r.top, button.getBoundingClientRect().bottom + 10 - innerHeight) : Math.max(0, r.bottom - innerHeight) || Math.min(0, r.top);
      scrollBy({ top, behavior: 'instant' });
    });
  }
  function present(words, line, won, solo = false, options = {}) {
    Soli.told?.(won);
    const {board = get('board'), panel = get(solo ? 'won' : 'end'), anchor, inline, bar, cards = true, cascade = false} = options;
    for (const place of [panel, bar]) place?.classList.toggle('bigPrint', printed(board));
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
        const {top,bottom:edge} = board.getBoundingClientRect();
         
         
         
        const foot = e => e?.getBoundingClientRect().bottom || 0;
        const must = Math.max(anchor===board ? edge : 0, ...[see, board.querySelector('.seas .own, :scope > .sheet')].map(foot));
        const bottom = Math.max(must, bar ? foot(get('scoreline')) : 0), whole = top < 0 && bottom-top < innerHeight;
        const cards = [...board.querySelectorAll('.card.up:not([hidden])')].map(e => e.getBoundingClientRect()).filter(r => r.height);
        const first = Math.min(...cards.map(r => r.top));
         
         
        if (bottom > innerHeight || whole || first < 0) scrollBy({behavior:'instant',
          top:whole ? top-6 : Math.max(must-innerHeight+6, Math.min(bottom-innerHeight+6, first-6))});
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
        Soli.dots(panel); trim(report); moreBelow(report);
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
      else if (won && !options.manual && !reduced()) {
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
    if (current.why && !says(current.why,line)) { current.why.textContent = line; Soli.dots(current.why); }
     
    if ((solo || anchor || bar) && !says(result,line)) result.textContent=line;
    if (actions) {
      const message = bar ? bar.querySelector('p') : get('message');
      if (!says(message,line)) pieces(message,line);
      if (!actions.contains(current.see)) actions.append(current.see);
    }
    if (!first) return;
    const reason = current.why || (bar ? bar.querySelector('p') : get('message'));
    if (reason) {
      reason.id || (reason.id = 'result-reason');
      current.see.setAttribute('aria-describedby',reason.id);
    }
    if (Soli.keyboard && (document.activeElement===document.body || board.contains(document.activeElement)))
      current.see.focus({preventScroll:true});
  }

   
  const says = (e, line) => e.textContent===(globalThis.ownDigits?.(line) ?? line);

   
  function pieces(e, line) {
    const text = document.createElement('span'), parts = line.split(' · '), most = Math.min(26,(e.parentNode?.clientWidth || 999) / 9.5);  
    parts.forEach((part,i) => {
       
      const end = part.lastIndexOf('. ')+2, whole = document.createElement('span');
      const cut = part.length < most ? 0 : end > 1 && part.length-end < most ? end : part.lastIndexOf(' ')+1;
      whole.className = 'whole'; whole.textContent = part.slice(cut);
      if (i) text.append(' · ');
      text.append(part.slice(0,cut),whole);
    });
    e.replaceChildren(text); Soli.dots(e);
  }

   
  function review(T, line, {board = get('board'), anchor = board, panel = get('end'), inline = false, won = false, ...options} = {}) {
    const plain = options.plain || panel.classList.contains('endbox');
    if (current && (current.panel !== panel || (plain || options.direct ? current.see : !current.see?.isConnected))) reset();
    if (plain) {
      Soli.told?.(won);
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

   
   
   
  const card = (rank, suit, label, letter = '', sign = '') => '<i class="mini'+(letter ? ' marked'+(suit%2 ? ' red' : '')+(rank>9 ? ' pic' : '') : '')+
    '" role="img" aria-label="'+label+'" style="--r:'+rank+';--s:'+suit+'">'+(letter ? '<b>'+letter+'</b><u>'+sign+'</u><em>'+sign+'</em>' : '')+'</i>';
  const printed = board => board.classList.contains('jumbo') || !!board.querySelector('#melds.jumbo');
  function hands(sets, names, points, face, groups=[], first=0, left='') {
    const seats = sets.map((_,i) => i);
    if (first > 0) seats.unshift(...seats.splice(first,1));
    return '<div class="endHands">' + seats.map(i => {
      const laid = combinations(groups[i] || []), rest = '<div class="leftovers">'+sets[i].map(c=>face(c)).join('')+'</div>';
      return '<section data-seat="'+i+'"><header>'+names[i]+ ' · '+points[i]+'</header>'+(left && sets[i].length ? '<p>'+left+'</p>'+rest+laid : laid+rest)+'</section>';
    }).join('')+'</div>';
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
   
   
   
   
  async function playTurn(S,rules,level,move,reply) {
    const choose=t=>reply(rules,t,level);
    const first=level===4 ? await choose(S) : rules.choose(S,level);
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
      const next=level===4 ? await choose(trial) : rules.choose(trial,level);
      if (!lays(next) && next.type!=='discard') break;
      actions.push(next);
    }
    move(first);
  }

   
   
  function closingRow(seat,plays) {
    if (current.replayed) { current.settle?.(); return; }
    if (reduced() || !seat) return;
    const steps=plays.filter(step=>step.cards.length && step.target);
    if (!steps.length) return;
    current.replayed=true;
    const {board}=current, at=seat.getBoundingClientRect(), motions=[], fields=new Set();
    let delay=350;
    for (const step of steps) {
      const nodes=step.nodes?.length ? step.nodes : [step.target], pace=Math.min(140,560/nodes.length);
      for (const el of nodes) {
        const box=el.getBoundingClientRect(), dx=at.x+at.width/2-box.x-box.width/2, dy=at.y+at.height/2-box.y-box.height/2;
        const from={transform:'translate('+dx+'px,'+dy+'px) scale(.8)',zIndex:60};
        motions.push(el.animate([{...from,opacity:0},{...from,opacity:1,offset:.08},{transform:'none',zIndex:60,opacity:1}],
          {delay,duration:450,easing:'cubic-bezier(.3,.7,.3,1)',fill:'backwards'}));
        delay+=pace;
      }
      const field=step.target.closest('#melds,#sets');
      if (field) fields.add(field);
      delay+=300;
    }
    for (const field of fields) field.classList.add('arriving');
    const timer=setTimeout(()=>{ current?.settle?.(); current?.reveal?.(); },delay+450);
    const hurry=()=>current?.settle?.();
    board.addEventListener('pointerdown',hurry);
    current.settle=()=>{
      clearTimeout(timer); board.removeEventListener('pointerdown',hurry);
      for (const m of motions) m.cancel();
      for (const field of fields) field.classList.remove('arriving');
      current.settle=null;
    };
  }
  function combinations(groups) {
    return groups.map(({html,last,decided})=>'<div class="endGroup'+(last?' playedNow':'')+(decided?' decided':'')+'">'+html+'</div>').join('');
  }
   
  function tiles(S,T,line,tile,group,order,discard,c=S.result.c,short=false) {
    const {winners,p,pts,groups}=S.result;
    Soli.told?.(p===0 && !S.result.cancel);
    const won=winners.length ? winners.includes(0) && winners.length<S.hand.length : p===0;
     
    const why=short ? [line.replace(/[.]$/,''),...pts.map((v,p)=>v ? (T.tags || T.names)[p]+' '+(v>0 ? '+' : '')+v : '').filter(Boolean)].join(' · ') : line;
    present(T.ending,why,won,false,{cards:false,short});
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
    const leftovers=S.hand.map((h,i)=>groups && p===i ? [] : order(i));
    get('endb').insertAdjacentHTML('beforeend',hands(leftovers,T.names,pts,tile,bySeat,p>=0 ? p : winners[0]));
    if (c>=0) {
      get(discard).classList.add('closing');
      plays.push({cards:[c],target:get(discard).querySelector('.stone')});
    }
    if (!won && p>0) closingRow(get('rivals').children[get('out1')?3-p:p-1] || get('rivals'),plays);
    get('sets').querySelector('.closing')?.scrollIntoView({block:'nearest'});
  }
  return {whole, playTurn, closingRow, rest, stop, present, review, boardSeats, card, hands, reset, seats, tiles};
})();
// Adapted from LDNOOBW, © 2012-2020 Shutterstock, Inc., CC BY 4.0.
 
 
const Decent = (() => {
  const cache = new Map();
  function words(lang) {
    const list = require('./wordsearch/filter.json');
    const local = require('./languages.json')[lang]?.blocked.join(' ') ?? list[lang.split('-')[0]];
    if (!local) throw Error('Missing filter for '+lang);
    return [...new Set((local+' '+list.en).split(/\s+/).filter(Boolean))];
  }
   
  function dictionary(lang) {
    if (typeof document !== 'undefined') {
      const bytes = Uint8Array.from(atob(JSON.parse(document.getElementById('letter-filter').textContent)),c=>c.charCodeAt(0));
      return new TextDecoder().decode(bytes).split(' ');
    }
    return words(lang);
  }
   
  const small = lang => lang==='el'
    ? s=>s.toLowerCase().normalize('NFD').replace(/\u0301/g,'').replace(/ς/g,'σ')
    : s=>s.normalize().toLowerCase();
  function compile(lang) {
    if (cache.has(lang)) return cache.get(lang);
    const lower = small(lang);
    const dotted=lang==='tr'||lang==='az';
    const entries=dictionary(lang);
    if (dotted) entries.push(...entries.map(w=>w.toUpperCase()));
    const patterns = [...new Set(entries.map(lower))].map(s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));
    const match = new RegExp(patterns.join('|'),'u');
    const test=s=>match.test(lower(s)) || (dotted && match.test(s.normalize().toLocaleLowerCase(lang)));
    const blocked=cells=>test(cells.join('')) || test([...cells].reverse().join(''));
    cache.set(lang,blocked);
    return blocked;
  }
   
   
  function typed(lang) {
    const plain = lang==='en' ? [] : ['negro','jajko','saco'], lower = small(lang);
    const list = new Set(dictionary(lang).map(lower).filter(w=>!plain.includes(w)));
    return text=>[lower(text.normalize('NFKC')),lower(text.normalize('NFKC').toLocaleLowerCase(lang))]
      .some(s=>s.split(/[^\p{L}\p{M}]+/u).some(w=>list.has(w)));
  }
   
  function grid(cells,width,blocked) {
    for (const [dx,dy] of [[1,0],[0,1],[1,1],[-1,1]]) {
      for (let i=0;i<cells.length;i++) {
        const x=i%width;
        if (x-dx>=0 && x-dx<width && i>=dy*width) continue;
        const line=[];
        for (let j=i,col=x; j<cells.length && col>=0 && col<width; j+=dy*width+dx,col+=dx) line.push(cells[j]);
        if (blocked(line)) return true;
      }
    }
    return false;
  }
  function arrange(cells,blocked,random=Math.random) {
    const a=[...cells];
    for (let k=0;k<100;k++) {
      for (let i=a.length-1;i>0;i--) {
        const j=Math.floor(random()*(i+1));
        [a[i],a[j]]=[a[j],a[i]];
      }
      if (!blocked(a)) return a;
    }
    return null;
  }
   
  const digits = cells => /69|96|666|1488|8841|80085|58008|5318008|8008135|420|024/.test(cells.join(''));
   
  const numbers = cells => digits(cells) || (cells.length>1 && digits([...cells].reverse()));
  function numberGrid(width,random=Math.random) {
    const cells=Array.from({length:width*width},(_,i)=>i+1);
    const bad=a=>grid(a,width,numbers);
    const shuffled=arrange(cells,bad,random);
    if (shuffled) return shuffled;
     
    let seed=9430;
    const spare=arrange(cells,bad,()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    if (!spare) throw Error('No safe number grid');
    return spare;
  }
  function roomCode(pick) {
    let code;
    do code=String(1000000+pick(9000000)); while (numbers([code]));
    return code;
  }
   
   
  function cells(text,lang) {
    const out=[];
    for (const {segment} of new Intl.Segmenter(lang).segment(text)) {
      if (out.length && /[\u094d\u09cd\u0a4d\u0acd\u0c4d\u0ccd\u0d4d]$/.test(out.at(-1)) && /^\p{L}/u.test(segment)) out[out.length-1]+=segment;
      else out.push(segment);
    }
    return out;
  }
  return {words,compile,typed,grid,arrange,numbers,numberGrid,roomCode,cells};
})();
if (typeof module!=='undefined') module.exports=Decent;
 
const NameGame = (() => {
   
  const editions = {
    de:['ABCDEFGHIJKLMNOPRSTUVWZ',6,5,10,20],
    es:['ABCDEFGHIJLMNOPRSTUV',6,5,10,10],
    pt:['ABCDEFGHIJLMNOPQRSTUVXZ',6,5,10,10],
    'pt-PT':['ABCDEFGHIJLMNOPQRSTUVXZ',6,5,10,10],
    pl:['ABCDEFGHIJKLŁMNOPRSTUWZ',6,5,10,15],
    fr:['ABCDEFGHIJLMNOPQRSTUVZ',6,1,2,2],
    it:['ABCDEFGILMNOPRSTUVZ',6,5,10,20],
    tr:['ABCÇDEFGHIİKLMNOÖPRSŞTUÜVYZ',5,5,10,20],
    he:['אבגדהוזחטיכלמנסעפצקרשת',5,5,10,15],
    en:['ABCDEFGHIJKLMNOPRSTW',4,5,10,10]
  };
  function fold(lang, word) {
    const s=word.normalize('NFC').toLocaleUpperCase(lang).replace(/[^\p{L}\p{M}\p{N}]/gu,'');
    if (lang==='fr') return s.replace(/Œ/g,'OE').replace(/Æ/g,'AE').normalize('NFD').replace(/\p{M}/gu,'');
    if (lang==='tr') return s.normalize('NFD').replace(/\u0302/g,'').normalize('NFC');
     
    if (lang==='es') return s.normalize('NFD').replace(/(N\u0303)|\p{M}/gu,'$1').normalize('NFC');
    return ['pt','pt-PT','it','en','he'].includes(lang) ? s.normalize('NFD').replace(/\p{M}/gu,'') : s;
  }
  function starts(lang,word,letter) {
    const initial=fold(lang,word).charAt(0);
    return initial===letter || ((lang==='de' || lang==='pl') && initial.normalize('NFD')[0]===letter);
  }
  function draw(lang, used) {
    const left=[...editions[lang][0]].filter(c=>!used.includes(c));
    if (!left.length) return;
     
    const guard = typeof Decent==='undefined' ? require('./decent.js') : Decent;
    const blocked=guard.compile(lang);
    const suffix=guard.arrange(left,tail=>blocked([...used,...tail]));
    if (suffix) return suffix[0];
     
    function complete(prefix,rest) {
      if (!rest.length) return true;
      return rest.find(c=>!blocked([...prefix,c]) &&
        complete([...prefix,c],rest.filter(x=>x!==c)));
    }
     
    for (let i=0;i<=used.length;i++) {
      const first=complete(used.slice(i),left);
      if (first) return first;
    }
    throw Error('No safe letter draw');
  }
  const width=r=>r.lang==='he' && r.easy ? 4 : editions[r.lang][1];
  function score(lang, letter, rows, struck, n=editions[lang][1]) {
    const [,,shared,unique,only]=editions[lang];
    const valid=rows.map((row,i)=>Array.from({length:n},(_,j)=>{
      const word=row[j]||'';
      return !struck[i][j] && starts(lang,word,letter) ? fold(lang,word) : '';
    }));
    return valid.map(row=>row.map((word,j)=>{
      if (!word) return 0;
      const column=valid.map(other=>other[j]).filter(Boolean);
      return column.length===1 ? only : column.indexOf(word)===column.lastIndexOf(word) ? unique : shared;
    }));
  }
  const roundOptions=lang=>[1,2,3,5,editions[lang][0].length];
  function create({lang,screen,seconds,rounds,easy=false}) {
    if (!Object.hasOwn(editions,lang) || typeof lang!=='string' || typeof screen!=='boolean' ||
        !(lang==='he' && seconds===0 || [60,90,120].includes(seconds)) || !roundOptions(lang).includes(rounds)) throw Error('options');
    if (lang==='he' && typeof easy!=='boolean') throw Error('options');
    return {game:'namegame',lang,...(lang==='he' && {easy}),screen,seconds,rounds,host:0,phase:'lobby',used:[],history:[],players:[],turn:0};
  }
   
  const shareable=(word,lang)=>lang==='he' ?
    /^[א-ת\p{M} ׳״־’'‐‑-]+$/u.test(word) && /[א-ת]/u.test(word) :
    /^(?:[\p{L}\p{M} ’'ʼ‐‑-]|\.(?= |$))+$/u.test(word.normalize('NFKC')) && /\p{L}/u.test(word);
  const canStop=(lang,word,letter)=>shareable(word,lang) && starts(lang,word,letter);
  function protect(r) {
    if (r.cover || !['review','end'].includes(r.phase)) return;
    const guard=typeof Decent==='undefined' ? require('./decent.js') : Decent;
    const blocked=guard.typed(r.lang);
    r.rows=r.rows.map(row=>row.map(word=>shareable(word,r.lang)?word:''));
    r.cover=r.rows.map(row=>row.map(word=>!!word && (blocked(word) || blocked(fold(r.lang,word.normalize('NFKC'))))));
  }
  function closeRows(r,here) {
    r.players.forEach((s,i)=>{ if (!here[s]) r.rows[i].fill(''); });
    r.phase='review';
    protect(r);
  }
  function depart(r,seat) {
    const i=r.players.indexOf(seat);
    if (r.phase!=='write' || i<0) return false;
    r.rows[i].fill('');
    return true;
  }
  function remove(r,seat,here) {
    const i=r.players.indexOf(seat);
    if (i<0) return;
    for (const list of [r.players,r.rows,r.votes,r.cover,...r.history]) list?.splice(i,1);
     
    r.votes=r.votes.map(row=>row.map(group=>group.filter(s=>s!==seat && here[s])));
    r.quorum=r.players.filter(s=>here[s]).length;
    if (r.caller===seat) r.caller=null;
  }
  function publicRows(r) {
    return r.rows.map((row,i)=>row.map((word,j)=>r.cover?.[i][j] || !shareable(word,r.lang)?'':word));
  }
  function tally(r) {
    if (r.result) return {total:r.result,round:[],points:[],struck:[]};
    const struck=r.votes.map(row=>row.map(v=>v.length>(r.quorum||r.players.length)/2));
    const points=score(r.lang,r.used.at(-1),publicRows(r),struck,width(r));
    const round=points.map(row=>row.reduce((a,b)=>a+b,0));
    const total=round.map((n,i)=>r.history.reduce((sum,h)=>sum+h[i],n));
    return {struck,points,round,total};
  }
   
  function join(r,seat) {
    if ((!seat && r.screen) || r.players.includes(seat)) return false;
    r.players.push(seat);
    for (const scores of r.history) scores.push(0);
    if (r.phase==='write' || r.phase==='review') {
      const row=Array(width(r)).fill('');
      r.rows.push(row);
      r.votes.push(row.map(()=>[]));
      r.cover?.push(row.map(()=>false));
    }
    return true;
  }
  function restart(r) {
    const turn=r.turn+1;
    delete r.result;
    Object.assign(r,create(r),{turn,rows:[],votes:[],cover:[]});
  }
  function change(r,seat,a,now,here) {
    protect(r);
     
    if (['vote','hide','reveal'].includes(a.kind) && a.target!==undefined && r.players[a.i]!==a.target) return false;
    const host=seat===here.findIndex((on,s)=>on && (!s || r.phase==='lobby' || r.players.includes(s))), i=r.players.indexOf(seat), n=width(r);
    if (r.phase==='write' && now>=r.until) {
       
      if (!r.seconds) {
        restart(r);
        return true;
      }
      closeRows(r,here);
      if (a.kind!=='remove') return true;
    }
    if (a.turn!==r.turn) return false;
    if (seat===0 && (a.kind==='approve' || a.kind==='remove') && r.phase!=='end') {
      if (!Number.isInteger(a.target) || a.target<1 || !here[a.target]) return false;
      if (a.kind==='approve') return r.phase!=='lobby' && join(r,a.target);
      remove(r,a.target,here);
    } else if (seat===0 && ['hide','reveal'].includes(a.kind) && r.phase==='review') {
      if (!Number.isInteger(a.i) || !Number.isInteger(a.j) || !r.cover?.[a.i] ||
          !shareable(r.rows[a.i]?.[a.j]||'',r.lang)) return false;
      r.cover[a.i][a.j]=a.kind==='hide';
    } else if (host && a.kind==='again' && r.phase==='end') {
      restart(r);
    } else if (host && a.kind==='draw' && (r.phase==='lobby'||r.phase==='review')) {
      if (r.used.length>=r.rounds) return false;
      if (!r.used.length) {
        const players=here.flatMap((on,k)=>on && (k || !r.screen)?[k]:[]);
        if (players.length<2) return false;
        r.players=players;
      } else {
        r.history.push(tally(r).round);
      }
      r.used.push(draw(r.lang,r.used));
      r.rows=r.players.map(()=>Array(n).fill(''));
      delete r.cover;
      r.quorum=0;
      r.votes=r.rows.map(row=>row.map(()=>[]));
      r.phase='write';
      r.until=now+(r.seconds||3600)*1000;
      r.caller=null;
      r.turn++;
    } else if (i>=0 && r.phase==='write' && ['write','stop'].includes(a.kind)) {
      if (!Array.isArray(a.row) || a.row.length!==n || a.row.some(x=>typeof x!=='string'||x.length>40)) return false;
      if (a.kind==='stop') {
        if (!a.row.every(x=>canStop(r.lang,x,r.used.at(-1)))) return false;
        r.caller=seat;
      }
       
      r.rows[i]=a.row.map(word=>word.replace(/[\p{Cc}\p{Cs}\p{Bidi_Control}\u2028\u2029]/gu,''));
      if (a.kind==='stop') {
        closeRows(r,here);
        if (r.lang==='he') r.until=now;
      } else if (!r.seconds) r.until=now+3600000;
    } else if (i>=0 && r.phase==='review' && a.kind==='vote') {
      if (!Number.isInteger(a.i) || !Number.isInteger(a.j) || !r.rows[a.i]?.[a.j]?.trim() || r.cover?.[a.i]?.[a.j]) return false;
       
      r.quorum=r.players.filter(s=>here[s]).length;
      r.votes=r.votes.map(row=>row.map(votes=>votes.filter(s=>here[s])));
      const word=fold(r.lang,r.rows[a.i][a.j]);
      const add=!r.votes[a.i][a.j].includes(seat);
      r.rows.forEach((row,k)=>{
        if (k!==a.i && (!word || fold(r.lang,row[a.j])!==word)) return;
        const votes=r.votes[k][a.j].filter(s=>s!==seat);
        if (add) votes.push(seat);
        r.votes[k][a.j]=votes;
      });
    } else if (host && r.phase==='review' && a.kind==='finish' && r.used.length===r.rounds) {
      if (r.lang==='he') {
        r.result=tally(r).total;
        r.rows=[];
        r.votes=[];
        r.cover=[];
        r.history=[];
      }
      r.phase='end';
    } else return false;
    return true;
  }
  function view(r,seat) {
    if (r.phase==='lobby') return r;
    if (seat && !r.players.includes(seat)) {
      const {game,lang,screen,turn,expires}=r;
      return {game,lang,screen,turn,expires,phase:'pending'};
    }
    if (r.phase!=='write') {
      protect(r);
      return {...r,rows:publicRows(r)};
    }
    const {rows,votes,...visible}=r;
    return {...visible,own:rows[r.players.indexOf(seat)]};
  }
  return {editions,fold,starts,canStop,draw,score,roundOptions,create,tally,join,depart,change,view};
})();
if (typeof module!=='undefined') module.exports=NameGame;
(() => {
  const N=NameGame, $=id=>document.getElementById(id);
  const {name,columns:full,answers,known,t,points,editions}=JSON.parse($('cfg').textContent);
  const lang=Soli.edition, letters=N.editions[lang][0], board=$('board');
  const hebrew=lang==='he';
  let columns=full,easy=false,column=0,expiry;
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const button=(id,label,primary=false,attrs='')=>`<button id="ng-${id}" class="${primary?'ng-main':''}" ${attrs}>${esc(label)}</button>`;
  const line=html=>`<div class="ng-line">${html}</div>`;
  const note=html=>`<div class="ng-note">${html}</div>`;
  const player=s=>t.player+' '+(s+Number(!r.screen));
  const options=(id,label,values,current)=>`<label>${label} <select id="ng-${id}">${values.map(v=>`<option ${v===current?'selected':''}>${v}</option>`).join('')}</select></label>`;
  const modes=hebrew || lang==='de'?['solo','room']:['paper','solo','room'];
  let first=lang==='de'?N.draw(lang,[]):null;
  let mode=modes[0],seconds=hebrew?0:90,rounds=3,screen=false,r,seat=0,here=[],code='',ws,retry,offset=0;
  let wait,idle,lastReply,timer,loading=false,error='',attempt=0,version=0,pendingStop=false;
  const settings=()=>({lang,screen,seconds,rounds,game:'namegame',...(hebrew && {easy})});
  const progress=(current,count)=>hebrew?current+' '+t.of+' '+count:current+' / '+count;
  const round=()=>t.round+' '+progress(r.used.length,r.rounds);
  const lead=()=>!code || seat===here.findIndex((on,s)=>on && (!s || r?.phase==='lobby' || r?.players?.includes(s)));
  const active=()=>r?.phase==='write';
  const left=()=>Math.max(0,Math.ceil((r.until-Date.now()-offset)/1000));
  const clock=n=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
  const labels=()=>columns.map(c=>`<span>${esc(c)}</span>`).join('');
   
  const letter=c=>{
    const i='ABCDEFGHIJKLMNOPQRSTUVWXYZŁÇİÖŞÜ?'.indexOf(c);
    return i<0 || typeof Ballpoint==='undefined' ? esc(c) :
      `<span class="ng-ink">${esc(c)}${Ballpoint.tile(i)}</span>`;
  };
  const card=c=>`<div class="ng-card${c!=='?'?' move-paper':''}">${letter(c)}</div>`;
  const duration=n=>n?t.seconds+' · '+n:t.untimed;
  const face=()=>hebrew?`<div class="ng-face">
    <strong>${code && r.players.includes(seat)?player(seat)+' · ':''}${round()}</strong>
    <div class="ng-initial">${t.letter} <b>${r.used.at(-1)}</b></div>
    ${r?.seconds?`<div role="timer" dir="ltr" id="ng-time">${clock(left())}</div><div class="ng-track"><div id="ng-fill"></div></div>`:''}
    </div>`:`<div class="ng-face">${card(r?.used.at(-1)||(mode==='solo'&&first)||'?')}
    <div><strong>${code && r.players.includes(seat)?player(seat)+' · ':''}${r ? round() : ''}</strong><div role="timer" id="ng-time">${clock(r?left():seconds)}</div>
    <div class="ng-track"><div id="ng-fill"></div></div></div></div>`;
  function home() {
    const tabs=modes.map(k=>button(hebrew && k==='room'?'friends':k,t[k],false,`aria-pressed="${mode===k}"`)).join('');
    const setup=line((hebrew?`<label>${t.categories} <select id="ng-easy"><option value="0">${t.full}</option><option value="1" ${easy?'selected':''}>${t.easy}</option></select></label>
      <label>${t.timer} <select id="ng-seconds"><option value="0">${t.untimed}</option>${[60,90,120].map(n=>`<option value="${n}" ${n===seconds?'selected':''}>${n} ${t.seconds}</option>`).join('')}</select></label>`:
      options('seconds',t.seconds,[60,90,120],seconds))+options('rounds',t.rounds,N.roundOptions(lang),rounds));
    const room=`<label class="ng-check"><input id="ng-screen" type="checkbox" ${screen?'checked':''}> ${t.screen} (${t.noSeat})</label>
      ${button('host',t.host,true)}<form id="ng-form"><input id="ng-code" placeholder="${t.code}" aria-label="${t.code}" inputmode="numeric" pattern="[1-9][0-9]{6}" maxlength="7" required>${button('join',t.join)}</form>`;
    if (hebrew) return `<div class="ng-setup">${line(tabs)}${note(
      `<div class="ng-columns">${labels()}</div>`+setup+(mode==='room'?room:button('draw',t.apply,true)))}
      ${error?`<p role="alert">${esc(error)}</p>`:''}</div>`;
    return `<div class="ng-setup">${line(tabs)}<div class="ng-pair">${face()}${note(
      `<div class="ng-columns">${labels()}</div>`+setup+(mode==='room'?room:button('draw',t.draw,true)))}</div>
      ${error?`<p role="alert">${esc(error)}</p>`:''}</div>`;
  }
  let shareField=false;
  const roomLink=()=>location.origin+location.pathname.replace(/^\/embed\//,'/')+'#room='+code;
  const linkField=()=>`<input readonly aria-label="${esc(t.share)}" value="${esc(roomLink())}">`;
  const present=()=>here.filter((on,i)=>on && (i || !r.screen)).length;
  function roster(players=r?.players) {
    if (!code || seat || !r || r.phase==='end') return '';
    const action=(kind,s)=>`<button data-seat="${kind}" data-target="${s}">${esc(t[kind])}</button>`;
    const list=here.flatMap((on,s)=>{
      if (!s || !on) return [];
      const pending=r.phase!=='lobby' && !players.includes(s);
      return [`<div>${player(s)} ${pending?action('approve',s):''}${action('remove',s)}</div>`];
    });
    return list.length?`<details class="ng-seats" ${here.some((on,s)=>on && s && r.phase!=='lobby' && !players.includes(s))?'open':''}><summary>${t.players||t.player} · ${present()}</summary>${list.join('')}</details>`:'';
  }
  function lobby() {
    return `<div class="ng-lobby">${note(`<strong>${t.code}</strong><div id="ng-number">${code}</div>
      <p>${t.rounds} · ${r.rounds} &nbsp; ${duration(r.seconds)}</p>
      ${hebrew?`<p>${columns.join(' · ')}</p>`:''}
      <p>${t.waiting} · <span id="ng-present">${present()}</span> / 40</p>
      <strong>${!seat && r.screen?t.screen:player(seat)}</strong>
      ${!lead()?'':button('draw',t.draw,true,present()<2?'disabled':'')}`)}
      ${line((shareField?linkField():button('share',t.share))+button('leave',t.leave))}</div>`;
  }
  async function share(b) {
    const url=roomLink();
    try {
      await navigator.clipboard.writeText(url);
      b.textContent=t.copied;
    } catch {
      if (url!==roomLink() || !$('ng-share')) return;
      shareField=true;
      $('ng-share').outerHTML=linkField();
      board.querySelector('.ng-lobby input').select();
    }
  }
  function writing() {
    const input=mode==='solo'||(code && r.players.includes(seat));
    const fields=columns.map((c,i)=>`<label>${esc(c)}<input dir="${hebrew?'rtl':'auto'}" maxlength="40" autocomplete="off" spellcheck="false" enterkeyhint="${i===columns.length-1?'done':'next'}" value="${esc(r.own?.[i]||'')}"></label>`);
    return `<div class="ng-pair ${input?'ng-writing':'ng-caller'}">${face()}
      ${input?note(`<div class="ng-fields">${fields.join('')}</div>`+button('stop',t.stop,true)):
        `<div class="ng-categories">${labels()}</div>${mode==='paper'?button('stop',t.stop,true):''}`}
      </div><p id="ng-net" role="status" hidden>${t.connecting}</p>`;
  }
  function solo() {
    const letter=r.used.at(-1);
    if (hebrew) return note(`<table><thead><tr><th>${t.categories}</th><th>${t.answers}</th></tr></thead>
      <tbody>${columns.map((c,j)=>`<tr><th>${esc(c)}</th><td>${esc(r.own[j])||'·'}${r.own[j] && !N.canStop(lang,r.own[j],letter)?`<small> · ${t.wrong} ${letter}</small>`:''}</td></tr>`).join('')}</tbody></table>`);
    const examples=answers[letters.indexOf(letter)].map((example,j)=>{
      const list=known?.[j]?.filter(w=>N.starts(lang,w,letter));
      if (!list?.length || r.used.length===1) return example;
      return list[r.used.length%list.length];
    });
    const familiar=j=>known?.[j]?.some(w=>N.fold(lang,w)===N.fold(lang,r.own[j])) && N.starts(lang,r.own[j],letter);
    return note(`<table><thead><tr><th></th><th>${t.you}</th><th>${t.examples}</th></tr></thead>
      <tbody>${columns.map((c,j)=>`<tr><th>${esc(c)}</th><td dir="auto">${esc(r.own[j])||'·'}${familiar(j)?'<span aria-hidden="true" class="ng-known"></span>':''}</td><td>${esc(examples[j])||'·'}</td></tr>`).join('')}</tbody></table>`);
  }
  function review() {
    const canVote=r.phase==='review' && r.players.includes(seat);
    const cell=(i,j)=>{
      const word=r.rows[i][j].trim();
      const text=`<span dir="auto">${esc(word)||'·'}</span> <b></b> ${hebrew?'<em></em> ':''}<small></small>`;
      const inner=word && canVote?`<button data-i="${i}" data-j="${j}">${text}</button>`:text;
      const covered=r.cover?.[i]?.[j];
      const control=!seat && r.phase==='review' && (covered || word)?
        `<button data-cover="${covered?'reveal':'hide'}" data-i="${i}" data-j="${j}">${covered?t.reveal:t.hide}</button>`:'';
      return `<td>${inner}${control}</td>`;
    };
    const sum=title=>`<tr><th>${title}</th>${'<td></td>'.repeat(r.players.length)}</tr>`;
    const steps=hebrew?`<div class="ng-steps">${button('prev',t.previous,false,column?'':'disabled')}
      <strong>${columns[column]} · ${progress(column+1,columns.length)}</strong>
      ${button('forward',t.forward,false,column+1===columns.length?'disabled':'')}</div>`:'';
    return steps+`<div class="ng-scroll" style="--count:${r.players.length}"><table><thead><tr><th>${t.letter} ${r.used.at(-1)}</th>
      ${r.players.map(s=>`<th class="${s===seat?'ng-mine':''}">${player(s)}</th>`).join('')}</tr></thead><tbody>
      ${columns.map((c,j)=>`<tr ${hebrew && j!==column?'hidden':''}><th>${esc(c)}</th>${r.players.map((_,i)=>cell(i,j)).join('')}</tr>`).join('')}
      </tbody><tfoot>${sum(t.round)}${sum(t.total)}</tfoot></table></div>${canVote?`<p>${t.vote}</p>`:''}`;
  }
   
  function scores() {
    const table=board.querySelector('.ng-scroll table');
    const {points,struck,round,total}=N.tally(r);
    r.players.forEach((_,i)=>{
      columns.forEach((_,j)=>{
        const cell=table.tBodies[0].rows[j].cells[i+1], votes=r.votes[i][j];
        cell.classList.toggle('ng-out',struck[i][j]);
        cell.querySelector('button:not([data-cover])')?.setAttribute('aria-pressed',votes.includes(seat));
        cell.querySelector('b').textContent=points[i][j];
        if (hebrew) {
          const word=r.rows[i][j], value=points[i][j];
          cell.querySelector('em').textContent=struck[i][j]?t.rejected:value===5?t.duplicate:value===15?t.alone:
            word && !value?t.wrong+' '+r.used.at(-1):'';
        }
        cell.querySelector('small').innerHTML=votes.length?`<svg class="sign" viewBox="0 0 12 12" aria-hidden="true"><path d="m2.5 2.5 7 7m0-7-7 7"/></svg> ${votes.length}/${r.quorum||r.players.length}`:'';
      });
      table.tFoot.rows[0].cells[i+1].textContent=round[i];
      table.tFoot.rows[1].cells[i+1].textContent=total[i];
    });
  }
  function outcome() {
    const {total}=N.tally(r), high=Math.max(0,...total);  
    const winners=r.players.filter((_,i)=>(hebrew || high) && total[i]===high);
    const label=winners.length>1?t.tie:t.winner;
    return {won:winners.includes(seat),heading:high || hebrew?`<h2>${label} · ${winners.map(player).join(', ')} · ${high}</h2>`:''};
  }
  function summary() {
    const {round,total}=N.tally(r);
    return outcome().heading+`<div class="ng-scroll"><table><thead><tr><th>${t.player}</th>
      ${r.used.map(c=>`<th>${c}</th>`).join('')}<th>${t.total}</th></tr></thead><tbody>
      ${r.players.map((s,i)=>`<tr><th>${player(s)}</th>${[...r.history,round,total].map(row=>`<td>${row[i]}</td>`).join('')}</tr>`).join('')}
      </tbody></table></div><button id="ng-again" class="go">${esc(t.again)}</button>`;
  }
  function reviewAction() {
    if (hebrew && code && column+1<columns.length) return '';
    const last=r.used.length===r.rounds;
    return r.phase==='end'?'':!lead()?'':!last?button('draw',t.next,true):
      code?button('finish',t.finish,true):button('again',t.again,true);
  }
  function stopped() {
    if (hebrew && r.result) return outcome().heading+note(`<table><thead><tr><th>${t.player}</th><th>${t.total}</th></tr></thead>
      <tbody>${r.players.map((s,i)=>`<tr><th>${player(s)}</th><td>${r.result[i]}</td></tr>`).join('')}</tbody></table>`)+
      line((lead()?button('again',t.again,true):'')+button('leave',t.leave));
    const why=r.caller==null?t.timeout:code?player(r.caller)+' · '+t.stop:'';
    const heading=r.phase==='end' && outcome().heading;
    return (heading || `<h2>${[r.used.at(-1),round(),why].filter(Boolean).join(' · ')}</h2>`)+
      (code?review():mode==='solo'?solo():note(`<div class="ng-columns">${labels()}</div><p>${esc(points.match(/[^.]+\./g).slice(0,2).join(''))}</p>`))+line(reviewAction());
  }
  function tick() {
    if (!r.seconds) return;
    const n=left();
    Soli.write($('ng-time'),clock(n));
    $('ng-fill').style.width=(n*100/r.seconds)+'%';
    if (n) {
       
      if (timer==null) {
        board.querySelectorAll('input').forEach(el=>el.disabled=false);
        validate();
        awake();
        timer=setInterval(tick,200);
      }
      if (code && !wait && Date.now()-lastReply>=10000) send('sync');
      return;
    }
    clearInterval(timer);
    timer=null;
    if (!code) stop(false);
    else {
      awake();
      board.querySelectorAll('input,button').forEach(el=>el.disabled=true);
      send('time');
    }
  }
  let lock;
  function awake() {
    if (active() && r.seconds && !document.hidden && left()) {
      lock?? (lock =navigator.wakeLock?.request('screen').catch(()=>{}));
    } else {
      lock?.then(handle=>handle?.release()).catch(()=>{});
      lock=null;
    }
  }
  document.addEventListener('visibilitychange',()=>{
    awake();
    if (!document.hidden && r && code) send('sync');
  });
  function render(ending=false) {
    if (r?.phase==='review') Soli.told?.(false);
    awake();
    clearInterval(timer);
    if (hebrew) {
      $('ng-settings').hidden=!active() || !!code;
      $('ng-room').hidden=!active() || !!code;
      columns=(r?r.easy:easy)?t.shortColumns:full;
      if (r?.phase!=='review') column=0;
    }
    const x=board.querySelector('.ng-scroll')?.scrollLeft||0;
    board.innerHTML=loading?line(t.connecting):!r?home():r.phase==='pending'?note(`<strong>${player(seat)}</strong><p id="ng-pending">${t.pending}</p>${button('leave',t.leave)}`):r.phase==='lobby'?lobby():active()?writing():stopped();
    if (code && !loading && r) board.insertAdjacentHTML('beforeend','<div id="ng-roster">'+roster()+'</div>');
    if (code && !loading && !r.result && ['review','end'].includes(r?.phase)) scores();
    const panel=$('ng-summary');
    if (!loading && !hebrew && r?.phase==='end') {
      if (ending || !panel.querySelector('#ng-again')) {
        EndShow.reset();
        panel.innerHTML=summary();
        panel.querySelector('#ng-again')?.addEventListener('click',()=>send('again'));
        EndShow.review(t,round(),{board,panel,won:ending && outcome().won});
      }
       
      panel.querySelector('#ng-again').hidden=!lead();
    } else {
      EndShow.reset();
      panel.replaceChildren();
    }
    if (x && board.querySelector('.ng-scroll')) board.querySelector('.ng-scroll').scrollLeft=x;
    if ($('ng-print')) $('ng-print').disabled=active()||loading;
    if (active() && !loading) {
      validate();
      if (!r.seconds) return;
      timer=setInterval(tick,200);
      tick();
    }
  }
  function validate() {
    const inputs=[...board.querySelectorAll('.ng-fields input')];
    if (!inputs.length) return;
    r.own=inputs.map(el=>el.value);
    const valid=word=>(code || hebrew?N.canStop:N.starts)(lang,word,r.used.at(-1));
    inputs.forEach(el=>el.setAttribute('aria-invalid',String(!!el.value && !valid(el.value))));
    $('ng-stop').disabled=!r.own.every(valid);
  }
  const local='ng-local-'+lang, drafts='ng-draft';
   
  function keepDraft() {
    if (hebrew) return;
    try { sessionStorage.setItem(drafts,JSON.stringify({code,turn:r.turn,own:r.own})); } catch {}
  }
  function draft() {
    if (hebrew) return;
    try {
      const saved=JSON.parse(sessionStorage.getItem(drafts));
      if (saved.code===code && saved.turn===r.turn && Array.isArray(saved.own) && saved.own.length===columns.length &&
          saved.own.every(word=>typeof word==='string' && word.length<=40)) return saved.own;
    } catch {}
  }
  function saveLocal() {
    if (hebrew) return;
    try { sessionStorage.setItem(local,JSON.stringify({mode,r})); } catch {}
  }
  function restoreLocal() {
    if (hebrew) return;
    try {
      const saved=JSON.parse(sessionStorage.getItem(local));
      if (!saved || !modes.includes(saved.mode) || saved.mode==='room') return;
      const {used,own,until,phase,caller}=saved.r;
      const game=N.create(saved.r);
      if (game.lang!==lang || !['write','review'].includes(phase) || !Number.isFinite(until) ||
          !Array.isArray(used) || !used.length || used.length>game.rounds || new Set(used).size!==used.length ||
          !used.every(c=>[...letters].includes(c)) || !Array.isArray(own) || own.length!==columns.length ||
          !own.every(word=>typeof word==='string' && word.length<=40)) return;
      r={...game,used,own,until,phase,caller};
      mode=saved.mode;
      Soli.round?.(own.some(Boolean));
      seconds=r.seconds;
      rounds=r.rounds;
    } catch {}
  }
  function draw(opening=false) {
    Soli.round?.();
    if (!opening) Soli.played(true);
    if (code) return send('draw');
    r?? (r =N.create(settings()));
    r.used.push(first && !r.used.length?first:N.draw(lang,r.used));
    first=null;
    r.own=columns.map(()=>'');
    r.phase='write';
    r.until=Date.now()+1000*seconds;
    saveLocal();
    render();
  }
  function stop(manual) {
    if (code) {
      pendingStop=true;
      return send('stop',{row:r.own});
    }
    r.caller=manual && (!r.seconds || left())?0:null;
    r.phase='review';
    saveLocal();
    render();
  }
  function answered() {
    clearTimeout(wait);
    wait=null;
  }
  function expectReply(socket) {
    wait?? (wait =setTimeout(()=>{
      if (ws!==socket) return;
       
      socket.onclose({code:1006});
      socket.close();
    },7000));
  }
   
  function listen(socket) {
    clearTimeout(idle);
    idle=setTimeout(()=>{
      if (ws!==socket) return;
      if (!document.hidden && !wait && socket.readyState===1) {
        socket.send('ping');
        expectReply(socket);
      }
      listen(socket);
    },25000);
  }
  function send(kind,data={}) {
    if (loading || ws?.readyState!==1) return;
    ws.send(JSON.stringify({kind,turn:r.turn,...data}));
    if (kind!=='write') expectReply(ws);
  }
  function reset(own=true) {
    clearTimeout(expiry);
    if (!hebrew && r && (code || own)) try { sessionStorage.removeItem(code?drafts:local); } catch {}
    if (lang==='de') first=N.draw(lang,[]);
    version++;
    clearTimeout(retry);
    clearTimeout(idle);
    answered();
    ws?.close();
    ws=r=null;
    offset=seat=attempt=0;
    loading=shareField=pendingStop=false;
    if (code && location.hash==='#room='+code) history.replaceState(null,'',location.pathname+location.search);
    code=error='';
    printSheets(rounds);
    if (hebrew && mode==='solo' && own) return draw();
    render();
  }
  function fail(message=t.unavailable) {
    reset();
    mode='room';
    error=message;
    render();
  }
  async function host() {
    const job=++version;
    loading=true;
    render();
    try {
      let res;
      for (let tries=0;tries<3 && job===version;tries++) {
        res=await fetch('/api/room/namegame',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(settings())});
        if (res.status!==409) break;
      }
      if (!res.ok) throw Error();
      const data=await res.json();
      if (job===version) connect(data.id,data.key);
    } catch { if (job===version) fail(t.createError); }
  }
  function connecting() {
    loading=true;
    if (active()) $('ng-net').hidden=false;
    else render();
  }
   
  function tabSeat(id,key,msg) {
    try {
      const group='ng-seats', old='ng-'+id;
      const seats=JSON.parse(sessionStorage.getItem(group)||'{}');
      const legacy=sessionStorage.getItem(old);
      sessionStorage.removeItem(old);
      if (key===undefined) return seats[id]?.until>Date.now()?seats[id].key:legacy;
      if (key) seats[id]={key,until:Date.now()+msg.r.expires-msg.now};
      else delete seats[id];
      sessionStorage.setItem(group,JSON.stringify(seats));
      Soli.expireSeats?.(group);
      return key;
    } catch {}
  }
  function connect(id,key,guest) {
    mode='room';
    code=id;
    connecting();
    if (!key) key=tabSeat(id);
     
    if (!key) guest?? (guest =['namegame',Soli.newSeatKey()]);
    const socket=ws=new WebSocket(location.origin.replace(/^http/,'ws')+'/api/room/'+id,key||guest);
    expectReply(socket);
    socket.onmessage=e=>{
      if (ws!==socket) return;
      answered();
      listen(socket);
      if (e.data==='pong') return;
      lastReply=Date.now();
      const msg=JSON.parse(e.data);
      key=msg.key;
      if (!tabSeat(id,key,msg) && msg.r.lang!==lang) return fail();
      if (msg.r.lang!==lang) {
        const link=document.querySelector(`link[hreflang="${msg.r.lang}"]`);
        const path=editions?.[msg.r.lang] || (link && new URL(link.href).pathname);
        if (!path) return fail();
        ws=null;
        socket.close();
        location.replace(path+'#room='+id);
        return;
      }
      if (location.hash!=='#room='+id) history.replaceState(null,'','#room='+id);
      attempt=0;
      offset=msg.now-Date.now();
      if (hebrew) {
        clearTimeout(expiry);
        expiry=setTimeout(()=>{ tabSeat(id,null); fail(); },Math.max(0,msg.r.expires-msg.now));
      }
      const wasLead=lead();
      here=msg.here;
      seat=msg.seat;
      if ($('ng-roster') && !seat && r?.phase===msg.r.phase) {
        const el=$('ng-roster');
        const open=el.querySelector('details')?.open;
        el.innerHTML=roster(msg.r.players);
        if (open && el.firstChild) el.firstChild.open=true;
      }
      if (!loading && r?.phase==='lobby' && msg.r.phase==='lobby' && wasLead===lead() && r.turn===msg.r.turn) {
        $('ng-present').textContent=present();
        if (lead()) $('ng-draw').disabled=present()<2;
        return;
      }
      if (msg.r.phase!=='lobby') shareField=false;
       
      if (active() && msg.r.phase==='write' && r.turn===msg.r.turn) {
        r.players=msg.r.players;
        if (loading) {
          loading=false;
          if (r.own) send(pendingStop?'stop':'write',{row:r.own});
          $('ng-net').hidden=true;
        }
        tick();
        return;
      }
      if (!loading && r?.phase==='review' && msg.r.phase==='review' && r.turn===msg.r.turn &&
          JSON.stringify([r.rows,r.cover,r.players])===JSON.stringify([msg.r.rows,msg.r.cover,msg.r.players])) {
        r=msg.r;
        scores();
        if (wasLead!==lead()) board.querySelector('.ng-line').innerHTML=reviewAction();
        return;
      }
      loading=pendingStop=false;
      const ending=msg.r.phase==='end' && r?.phase!=='end';
      if (r?.rounds!==msg.r.rounds) printSheets(msg.r.rounds);
      r=msg.r;
      const typed=active() && r.own && !r.own.some(Boolean) && draft();
      if (typed) send('write',{row:r.own=typed});
      render(ending);
    };
    socket.onclose=e=>{
      if (ws!==socket) return;
      answered();
      ws=null;
      if (e.code===4001) {
        tabSeat(id,null);
        return fail(t.replaced);
      }
      if (e.code===4004) tabSeat(id,null);
      if (e.code===4004 || e.code===4008 || (++attempt>3 && !key)) return fail();
      connecting();
      retry=setTimeout(()=>connect(id,key,guest),1000*Math.min(attempt,5));
    };
  }
  board.onchange=e=>{
    if (e.target.id==='ng-easy') { easy=!!+e.target.value; render(); }
    if (e.target.id==='ng-screen') screen=e.target.checked;
    if (e.target.id==='ng-rounds') { rounds=+e.target.value; printSheets(rounds); }
    if (e.target.id==='ng-seconds') {
      seconds=+e.target.value;
      if (!hebrew) Soli.write($('ng-time'),clock(seconds));
    }
  };
  board.oninput=e=>{
    if (!e.target.closest('.ng-fields')) return;
    Soli.played();
    pendingStop=false;
    validate();
    if (code) {
      send('write',{row:r.own});
      keepDraft();
    } else saveLocal();
  };
  board.onkeydown=e=>{
    if (e.key==='Enter' && e.target.closest('.ng-fields') && !e.isComposing) {
      const next=e.target.parentNode.nextElementSibling;
      if (next) next.querySelector('input').focus(); else e.target.blur();
    }
  };
  board.onsubmit=e=>{ e.preventDefault(); connect($('ng-code').value); };
  function configure(id) {
    mode=id==='room' || id==='friends'?'room':'solo';
    if (r && !code && r.used.length===1) first=r.used[0];
    r=null;
    error='';
    if (id==='solo') draw(); else render();
  }
  board.onclick=e=>{
    const b=e.target.closest('button');
    if (!b) return;
    const id=b.id.slice(3);
    if (hebrew && ['prev','forward'].includes(id)) {
      column+=id==='forward'?1:-1;
      render();
    } else if (hebrew && ['friends','solo'].includes(id)) {
      configure(id);
    } else if (['paper','solo','room'].includes(id)) { mode=id; error=''; render(); }
    else if (id==='host') host();
    else if (id==='share') share(b);
    else if (id==='leave') reset();
    else if (id==='draw') draw();
    else if (id==='stop') stop(true);
    else if (id==='again') code?send('again'):reset();
    else if (id==='finish') send('finish');
    else if (b.dataset.seat) send(b.dataset.seat,{target:+b.dataset.target});
    else if (b.dataset.i) {
      const i=+b.dataset.i;
      send(b.dataset.cover || 'vote',{i,j:+b.dataset.j,target:r.players[i]});
    }
  };
  $('new').onclick=()=>{
    if (!r) { mode=modes[0]; reset(); }
    else Soli.confirmNew(t,()=>{ if (hebrew) mode='solo'; reset(); });
  };
  function printSheets(count) {
    if (!$('ng-print')) return;
    const page=`<div><h2>${esc(name)}</h2><p>${[...letters].map(letter).join(' · ')}</p><table><thead><tr>
      ${[t.letter,...columns,t.total].map(c=>`<th>${esc(c)}</th>`).join('')}</tr></thead>
      <tbody>${('<tr>'+'<td></td>'.repeat(columns.length+2)+'</tr>').repeat(12)}</tbody></table><p>${esc(points)}</p></div>`;
    $('ng-sheet').innerHTML=page.repeat(Math.ceil(count/12));
  }
  if (hebrew) {
    $('ng-print')?.remove();
    $('new').insertAdjacentHTML('beforebegin',button('settings',t.settings)+button('room',t.room));
    for (const id of ['settings','room']) $('ng-'+id).onclick=()=>{
      if (r?.own?.some(Boolean)) Soli.confirmNew(t,()=>configure(id));
      else configure(id);
    };
  }
  if ($('ng-print')) $('ng-print').onclick=()=>window.print();
  const roomId=()=>location.hash.match(/^#room=([1-9]\d{6})$/)?.[1];
  window.addEventListener('hashchange',()=>{
    const id=roomId();
    if (id && id!==code) {
      reset(false);  
      connect(id);
    } else if (!id && code) history.replaceState(null,'','#room='+code);
  });
  const id=roomId();
  if (!id) restoreLocal();
  printSheets(rounds);
  if (id) connect(id); else if (hebrew) draw(true); else render();
})();
