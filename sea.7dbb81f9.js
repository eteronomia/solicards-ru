 
 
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
 
 
 
 
var Levels = (() => {
  const mix = {
    sevenbridge: [0, 1], pageone: [0, 1],
    yut: [0, 1],
    pachisi: [0.99, 1.61],
    ur: [0, 1],
    senet: [0, 1],
    congkak: [0, 1],
    ninehouses: [0, 1],
    janggi: [0, 1],
    makruk: [0, 1],
    tafl: [0.65, 1.48],
    briscola: [0, 0.31, 1.28],
    riichi: [0, 0.55],
    belote: [0, 0.49, 1.24],
    burraco: [0.5, 1.52],
    buraco: [1.01, 1.29],
    bigtwo: [0, 1],
    daifugo: [0, 0.93],
    matgo: [0, 0.65],
    koikoi: [0, 0.79],
    truco: [0, 0.5, 1.38],
    trucobr: [0, 1.4],
    coinche: [1.13, 1.44],
    tienlen: [0, 0.75],
    gofish: [0, 0.95],
    families: [0, 0.63],
    schwimmen: [0.44, 0.74],
    thirtyone: [0.63, 0.84],
    cribbage: [0, 0.9],
    kings: [0, 0.83],
    'buraco-aberto': [1.49, 1.71],
    canasta: [0.88, 1.73],
    indian: [0.3, 0.59],
    gin: [0.57, 0.88],
    speed: [0, 1.45],
    basic: [1.11, 1.51],
    tongits: [0, 0.79],
    remi: [0, 0.5],
    romme: [0.3, 0.76],
    rami: [0, 1.16],
    zole: [0.25, 1.25],
    skat: [0, 1.07, 1.38],
    remik: [0.51, 1.23],
    zoliky: [0.86, 1.31],
    hearts: [0, 0.66, 1.24],
    carioca: [0.53, 1.26],
    spades: [0.18, 0.8, 1.42],
    okey: [0, 0.49, 1.25],
    beccaccino: [0.4, 0.94],
    machiavelli: [0, 0.56],
    scopa: [0, 0.33, 1.33],
    tablic: [0.41, 1.04],
    'tablic-4': [0.47, 1.04],
    'tablic-251': [0.65, 1.32],  
    'tablic-4-251': [0.7, 1.32],
    bridge: [0, 0.59],
    'okey-101': [0, 0.66, 1.59],
    durak: [0, 0.47, 1.12],
    perevodnoy: [0.28, 0.89],
    remiro: [0.3, 1.11],
    tute: [0, 1.24],
    hartenjagen: [0.3, 0.97],
    cruce: [0.3, 1.15],
    tarok: [0, 0.78],
    tarot: [0, 0.75],
    whist: [0.3, 1.14],
    brisca: [0, 0.86],
    euchre: [0.3, 0.82],
    escoba: [0, 0.85],
    scala40: [0.3, 0.87],
    tysiac: [1.01, 1.34],
    pisti: [0, 1.32],
    batak: [0, 0.44, 0.76],
    klaverjassen: [0.48, 1.1],
    sueca: [0, 0.56, 1.11],
    jass: [1.15, 1.5],
    prsi: [0, 0.62],
    courtpiece: [0.36, 0.84],
    fivehundred: [0.49, 1.12],
    twentyfive: [0, 1.05],
    'twentyfive-45': [0, 0.9],
    callbreak: [0.3, 0.83],
    rentz: [0.15, 0.85],
    whistro: [0.4, 1.05],
    ohhell: [0.51, 1.07],
    tarneeb: [0.3, 0.88],
    plump: [0.42, 1.45],
    boerenbridge: [0.42, 1.12],
    maumau: [0, 0.83],
    marias: [0, 1.23],
    belot: [0.98, 1.3],
    reversi: [0.34, 0.74, 1.04],
    maubr: [0, 0.8],
    huit: [0, 0.8],
    vriatter: [0, 0.8],
    onecard: [0, 0.8],
    crazy8: [0, 0.69],
    star: [0.54, 1.1],
    makao: [0, 0.81],
    pesten: [0, 0.67],
    schnapsen: [0, 1.37],
    pinochle: [0.3, 0.83],
    bela: [0.3, 0.81],
    chkobba: [0, 1.06],
    baloot: [0.59, 1.31],
    mill: [0, 0.5, 1.06],
    morabaraba: [0.35, 1.16],
    tressette: [1.27, 1.49, 1.71],
    king: [0.08, 0.49, 1.03],
    go: [0, 1],  
    gomoku: [0, 0.8, 1.61],
    kierki: [0.3, 1],
    santase: [0, 1.47],
    'xo-3': [0.3, 0.95],
    'xo-4': [0, 0.42],
    'xo-5': [0, 1.12],
    'xo-9': [1.34, 1.69],
    sea: [0, 0.55],
    'sos-6': [0.75, 1.17],
    'sos-8': [0.86, 1.35],
    'sos-10': [1.3, 1.66],
    mancala: [0, 0.54, 0.99],
    'ludo-tr': [0, 0.79],
    'yatzy-es': [0, 1.24],
    'truco-4': [0, 1.22],
    'trucobr-4': [0, 1.49],
    'pisti-4': [0, 1.33],
    'ludo-pt': [0.45, 0.91],
    'ludo-en': [0, 0.83],
    'ludo-de': [0, 0.62],
    'ludo-pl': [0, 0.84],
    parques: [0, 0.54],
    'ludo-es': [0.39, 1.03],
    'yatzy-north': [0.09, 1.44],
    'yatzy-boxes': [0, 1.47],
    'domino-0': [0.41, 0.94, 1.47],
    'domino-1': [0.51, 0.88, 1.41],
    'domino-2': [0, 0.51, 1.04],
    'domino-3': [0, 0.25, 1.17],
    'domino-4': [0, 0.31, 1.29],
    mexicantrain: [1.33, 1.72],
    pisyedili: [0, 0.72],
    whot: [0, 0.82],
    agonia: [0, 0.68],
    macao: [0.2, 0.74],
    'sedma-ro': [0, 1.31],
    'sedma-hu': [0, 1.41],
    'sedma-cs': [0.41, 1.23],
    'sedma-sk': [1.09, 1.54],
    xeri: [0.91, 1.5],
    tarot3: [0, 0.86],
    tysiac2: [1.25, 1.57],
    vandatta: [0, 0.62],
    schafkopf: [0, 1.16],
    doppelkopf: [0, 1.1],
    'backgammon-bg': [0.04, 0.3, 0.78],
    'checkers-en': [0.24, 0.58, 0.86],
    'checkers-tr': [0.31, 0.61, 0.86],
    'checkers-nl': [0.26, 0.59, 0.86],
    'checkers-ru': [0.24, 0.57, 0.83],
    'backgammon-tavla': [0.85, 1.06],
    'backgammon-shesh': [0.85, 1.06],
    'backgammon-portes': [0.85, 1.06],
    'dots-3': [0.38, 1.35],
    'dots-4': [0.15, 1.21],
    'dots-5': [0.61, 1.35],
    'dots-6': [0.62, 1.37],
    mangala: [0.59, 1.21],
    'backgammon-narde': [0, 0.65],
    'backgammon-moultezim': [0, 0.65],
    'backgammon-fevga': [0, 0.59],
    'backgammon-plakoto': [0.01, 0.81],
    'backgammon-tapa': [0.02, 0.86],
    'backgammon-gul': [0, 0.9],
    toc: [1.03, 1.46],
    jackaroo: [1.04, 1.46],
    dog: [1, 1.47],
    crokinole: [0.34, 1.25],
    carrom: [0.93, 1.4],
    chinchon: [0.78, 0.91],
    cinquillo: [0, 0.5],
    manillen: [0.62, 1.1],
    manille: [0.4, 0.87],
    botifarra: [0.87, 1.47],
    bauernschnapsen: [0.56, 0.81],
    watten: [0.52, 0.75],
    wiezen: [0, 0.53],
    rikken: [0, 0.49, 0.91],
    toepen: [0, 1],
    mus: [0, 0.45, 0.95],
    guinote: [0, 0.22, 1.11],
    'guinote-2': [0, 0.38, 0.76],
    burako: [0.55, 1.14],
    tranca: [0.97, 1.38],
    canastra: [0.42, 0.87],
    'canastra-2': [0.3, 0.87],
    jamb: [0, 1],
    farkle: [0, 1],
    liarsdice: [0.66, 1.15],
    handfoot: [.44, .82],
    sevens: [0, 1],
    bluffcards: [0, 1],
    maexchen: [0, 0.66, 1.31],
    shutbox: [0, 0.66],
    batakgomme: [0, 0.65],
    scopone: [0.86, 1.18],
    'ludo-bg': [0, 0.82],
    'ludo-nl': [0, 0.81],
    'ludo-sv': [0, 0.9],
    'ludo-da': [0.47, 1.2],
    'ludo-no': [0, 0.85],
    'ludo-hi': [0.39, 0.93],
    'ludo-cs': [0, 0.78],
    'ludo-ro': [0, 0.79],
    'ludo-lv': [0, 0.82],
    'ludo-ru': [0, 0.85],
    'ludo-uk': [0, 0.75],
    'ludo-el': [0, 0.86],
    'ludo-he': [0, 0.63],
    'checkers-pl': [0.24, 0.57, 0.83],
    'checkers-es': [0.24, 0.57, 0.83],
    'checkers-pt': [0.24, 0.57, 0.83],
    'checkers-pt-PT': [0.24, 0.57, 0.83],
    'checkers-de': [0.24, 0.57, 0.83],
    'checkers-it': [0.24, 0.58, 0.86],
    president: [0, 0.75],
    'president-de': [0, 0.9],
    'president-da': [0.17, 1.02],
    'president-fr': [0, 1.03],
    'president-nl': [0, 0.7],
    'tressette-4': [0.88, 1.44],
    'briscola-4': [0, 0.53],
    'brisca-4': [0.34, 0.7],
    'tute-4': [0, 0.62],
  };
   
   
  const beginner = new Set([
    'batak','scopa','okey','okey-101','briscola','tressette','king','durak',
    'hearts','spades','belote','skat','sueca','truco',
    'reversi','mill','gomoku','mancala','backgammon-bg',
    'mus','mus-4','guinote','guinote-2','maexchen','snapcards','ratmatch','nertz',
    ...Object.keys(mix).filter(id=>/^(checkers|domino)-/.test(id))
  ]);
   
  const expert = new Set([
    'belote','checkers-it','checkers-pl','checkers-es','checkers-pt-PT','checkers-pt','checkers-de','checkers-en','checkers-nl','checkers-ru','checkers-tr','domino-2','domino-3',
    'gomoku','guinote-2','king','maexchen','mus','mancala','reversi','scopa','spades'
  ]);
   
  const editions={
    guinote:['guinote','guinote-2'],
    checkers:Object.keys(mix).filter(id=>id.startsWith('checkers-')),
    domino:[0,1,2,3,4].map(i=>'domino-'+i), okey:['okey','okey-101'],
    truco:['truco','truco-4'], trucobr:['trucobr','trucobr-4'],
    backgammon:['backgammon-bg']
  };
  function offers(game,lang,choices=expert) {
    if (game==='mancala' && lang==='tr') return false;
    return (editions[game] || [game]).some(id=>choices.has(id));
  }
  function gear(game, level, rand = Math.random) {
    if (level===0 && (game==='batak' || game==='okey' || game==='okey-101' || game==='briscola' || game==='scopa' || game==='durak')) return 0;
    const m=mix[game];
    if (!m || level>2) return level===0 ? 1 : level;
    const x=m[level-(3-m.length)] ?? 0, low=x<1 ? 1 : 2;
    return rand() < x - low + 1 ? low + 1 : low;
  }
   
  const wrap = (game, player, rand, at = 2) => (...a) => {
    a[at] = gear(typeof game === 'function' ? game(a[0]) : game, a[at], rand);
    return player(...a);
  };
  return { mix, gear, wrap, beginner, expert, offers };
})();
if (typeof module === 'object') module.exports = Levels;
 
 
 
 
var Sea = (() => {
  const fleets = [[4,3,3,2,2,2,1,1,1,1], [5,4,3,3,2], [5,4,4,3,3,3,2,2,2,2]];
  const near = Array.from({length:100}, (_,i) => {
    const list = [];
    for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) {
      const X = i%10 + x, Y = (i/10|0) + y;
      if ((x || y) && X >= 0 && X < 10 && Y >= 0 && Y < 10) list.push(Y*10 + X);
    }
    return list;
  });
  const beside = near.map((list,i) => list.filter(j => Math.abs(i-j) === 10 || Math.abs(i-j) === 1));
  const fits = (i,d,n) => Number.isInteger(i) && i >= 0 && (d === 0 ? i < 100 && i%10 + n <= 10 : d === 1 && i + 10*(n-1) < 100);
  const squares = ([i,d],n) => Array.from({length:n}, (_,k) => i + k*(d ? 10 : 1));

   
   
  const lines = Array.from({length:6}, (_,n) => {
    const out = [];
    for (let i=0; i<100; i++) for (let d=0; d<(n>1?2:1); d++)
      if (n && fits(i,d,n)) out.push({i,d,cells:squares([i,d],n)});
    return out;
  });

   
  function clashes(ships,fleet,touch) {
    const owner = Array(100).fill(-1), bad = new Set();
    ships.forEach((ship,k) => { if (ship) for (const i of squares(ship,fleets[fleet][k])) {
      if (owner[i] >= 0) { bad.add(k); bad.add(owner[i]); } else owner[i] = k;
    } });
    if (!touch) owner.forEach((k,i) => { if (k >= 0) for (const j of near[i]) if (owner[j] >= 0 && owner[j] !== k) { bad.add(k); bad.add(owner[j]); } });
    return bad;
  }
  const valid = (ships,fleet,touch) => Array.isArray(ships) && ships.length === fleets[fleet].length &&
    ships.every((s,k) => Array.isArray(s) && s.length === 2 && fits(s[0],s[1],fleets[fleet][k])) && !clashes(ships,fleet,touch).size;
  function random(fleet,rand = Math.random,touch = false) {
    for (;;) {
      const ships = [], free = Array(100).fill(true);
      for (const n of fleets[fleet]) {
        const list = lines[n].filter(line => line.cells.every(j => free[j]));
        if (!list.length) break;
        const {i,d,cells} = list[Math.floor(rand()*list.length)];
        ships.push([i,d]);
        for (const i of cells) { free[i] = false; if (!touch) for (const j of near[i]) free[j] = false; }
      }
      if (ships.length === fleets[fleet].length) return ships;
    }
  }

   
   
  function start(o = {}) {
    const fleet = fleets[o.fleet] ? +o.fleet : 0;
    return { fleet, touch:!!o.touch, wrecks:[[],[]], again:!!o.again, turn:1, seen:[Array(100).fill(0),Array(100).fill(0)],
      left:[fleets[fleet].slice(),fleets[fleet].slice()], shots:0, last:null, winner:null };
  }
  const legal = (s,i) => Number.isInteger(i) && s.winner == null && s.seen[s.turn-1][i] === 0;
   
  function wounds(seen,i) {
    const list = [i];
    for (const j of list) for (const k of beside[j]) if (seen[k] === 2 && !list.includes(k)) list.push(k);
    return list.slice(1);
  }
   
  function answer(ships,s,i) {
    const k = ships.findIndex((ship,k) => squares(ship,fleets[s.fleet][k]).includes(i));
    if (k < 0) return 0;
    const seen = s.seen[s.turn-1];
    const ship = squares(ships[k],fleets[s.fleet][k]);
    if (!ship.every(j => j === i || seen[j] === 2)) return 1;
     
    return s.touch ? ship : 2;
  }
  function play(s,i,result) {
    const sunk = s.touch && Array.isArray(result);
    if (!legal(s,i) || !sunk && result !== 0 && result !== 1 && (s.touch || result !== 2)) return false;
    const p = s.turn, seen = s.seen[p-1], left = s.left[p-1];
    if (sunk || result === 2) {
      const ship = sunk ? result : [i,...wounds(seen,i)], k = left.indexOf(ship.length);
      if (k < 0) return false;
      if (sunk) {
        const d = +(ship[1]-ship[0] === 10);
        if (!ship.includes(i) || !fits(ship[0],d,ship.length) ||
            ship.some((j,n) => j !== ship[0]+n*(d ? 10 : 1) || j !== i && seen[j] !== 2)) return false;
        s.wrecks[p-1].push(ship);
        result = 2;
      }
      left.splice(k,1);
      for (const j of ship) seen[j] = 3;
      if (!s.touch) for (const j of ship) for (const q of near[j]) if (!seen[q]) seen[q] = 4;
    } else seen[i] = result+1;
    s.shots++; s.last = {p,i,result};
    if (!left.length) s.winner = p;
    else if (!result || !s.again) s.turn = 3-p;
    return true;
  }

   
  const view = (s,p) => ({ touch:s.touch, seen:s.seen[p-1], left:s.left[p-1] });
  const pick = (list,rand) => list[Math.floor(rand()*list.length)];
  function choose({seen,left,touch},level,rand = Math.random) {
    const free = seen.flatMap((v,i) => v ? [] : [i]), hit = seen.indexOf(2);
    if (!free.length) return;
    if (level < 3) {
      if (hit >= 0) {
        const ship = [hit,...wounds(seen,hit)], ends = ship.flatMap(i => beside[i].filter(j => !seen[j]));
        const line = ship.length > 1 ? ends.filter(j => ship[0]%10 === ship[1]%10 ? j%10 === hit%10 : (j/10|0) === (hit/10|0)) : ends;
        if (ends.length) {
          if (level === 2 || line.length === 1) return pick(line.length ? line : ends,rand);
           
           
          const misses = ship.reduce((n,i) => n + beside[i].filter(j => seen[j] === 1).length,0);
          if (rand() < 1-.5*misses) return pick(line.length && rand() < .3 ? line : ends,rand);
        }
      }
      if (level === 1) return pick(free,rand);
       
      const other = free.filter(i => (i%10 + (i/10|0)) % 2 === 0);
      return pick(left.some(n => n > 1) && other.length && rand() < .65 ? other : free,rand);
    }
     
    const score = Array(100).fill(0), ship = hit >= 0 ? [hit,...wounds(seen,hit)] : null;
    for (const n of new Set(left)) {
      const copies = left.filter(m => m === n).length;
       
      if (touch && n === 1) continue;
      for (const {cells} of lines[n]) {
        let hits = 0, possible = true;
        for (const j of cells) {
          if (seen[j] === 2) hits++;
          else if (seen[j]) { possible = false; break; }
        }
        if (!possible || hit >= 0 && !hits) continue;
         
         
        if (!touch && ship && !ship.every(j => cells.includes(j))) continue;
        if (!touch && hit >= 0 && cells.some(j => near[j].some(q => seen[q] === 2 && !cells.includes(q)))) continue;
        for (const j of cells) if (!seen[j]) score[j] += copies * (touch ? 1 + hits*hits : 1);
      }
    }
    if (level===4 && !touch && hit<0) {
       
       
      for (const i of free) {
        const clear=near[i].filter(j=>!seen[j]).length;
        score[i]*=1+clear*.12;
      }
    }
    const best = Math.max(...score);
    return pick(best ? free.filter(i => score[i] === best) : free,rand);
  }
   
  return { fleets, near, beside, fits, squares, clashes, valid, random, start, legal, answer, play, view, wounds,
    choose:(v,level,rand = Math.random) => choose(v,Levels.gear('sea',level,rand),rand) };
})();
if (typeof module !== 'undefined') module.exports = Sea;
 
 
const Pencil = (() => {
  const $ = id => document.getElementById(id), cfg = JSON.parse($('cfg').textContent), T = cfg.t;
  const lang = Soli.edition, key = 'solicards-'+cfg.game+'-'+lang, board = $('board');
  const read = (k,d) => { try { return JSON.parse(Soli.store.getItem(key+k)) ?? d; } catch { return d; } };
  const write = (k,v) => { try { Soli.store.setItem(key+k,JSON.stringify(v)); } catch {   } };
  const rules = {...Object.fromEntries(cfg.options.map(o => [o.id,o.def])),...read('-rules',{})};
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const saved = read('',{});
  let level = read('-opt',2), series = saved.series || [0,0,0], starts = saved.starts || 0, game;
  board.classList.add('pencil');

   
  const strokes = {
    x:[['M19 17C38 36 60 61 83 84','M81 16C62 37 39 60 17 83'],['M16 21C37 39 62 59 84 80','M83 19C60 38 41 62 20 85'],['M21 15C41 40 59 58 81 85','M85 21C64 41 37 58 16 80']],
    o:[['M57 15C32 11 14 30 16 53C18 75 37 87 56 84C77 81 88 63 84 43C80 24 65 14 47 16'],['M45 14C24 18 12 38 16 58C20 79 42 89 62 82C82 75 89 52 80 34C72 18 56 12 40 17'],['M61 17C39 9 17 23 15 47C13 70 31 87 53 85C75 83 88 65 85 44C82 26 69 14 52 15']],
    s:[['M73 27C65 12 36 12 30 29C25 44 43 48 53 51C68 55 79 62 72 77C64 90 33 88 26 72'],['M71 24C60 11 33 15 30 32C28 46 46 49 56 53C70 58 78 68 69 79C58 91 33 86 27 74'],['M75 29C68 14 40 10 31 26C24 41 41 47 52 50C66 54 77 60 74 74C69 90 37 90 25 75']]
  };
  const path = (d,n = 0) => `<path d="${d}" pathLength="1"${n ? ` style="--after:${n}"` : ''}/>`;
   
  const tile = Ballpoint.tile;
  const slot = (i,n) => (i*7+Math.floor(i/n)*5)%n;
  function ink(kind,i,cls = '',red = false) {
    const index = cfg.game === 'sos' ? (red?24:0)+(kind==='o'?12:0)+slot(i,12)
      : (kind==='o'?24:0)+slot(i,24);
     
    const cols = cfg.game === 'seabattle' ? 6 : 8;
    const source = `<use class="pen-patch" transform="scale(100) translate(${-index%cols} ${-(index/cols|0)})" href="#pen-sheet"/>`;
    return `<svg class="ink ${cls}" viewBox="0 0 100 100" aria-hidden="true">${strokes[kind][(i*7+(i>>2))%3].map(path).join('')}${source}</svg>`;
  }
   
  if (cfg.game==='tictactoe' || cfg.game==='sos') {
    for (const grid of document.querySelectorAll('.plate.grid .squares')) {
      for (const [i,cell] of [...grid.children].entries()) {
        const mark=cell.textContent.toLowerCase();
        if (strokes[mark]) cell.innerHTML=ink(mark,i,mark==='o'?'o':'x',mark==='o');
      }
    }
  }
   
  function stroke(x,y,X,Y,i,thickness,double=false) {
    const dx=X-x, dy=Y-y;
    const width=Math.hypot(dx,dy);
    const cut = double ? tile(i,0,-thickness*.55,width,thickness*.5)+tile(i,0,.05*thickness,width,thickness*.5)
      : tile(i,0,-thickness/2,width,thickness);
    return `<g transform="translate(${x} ${y}) rotate(${Math.atan2(dy,dx)*180/Math.PI})">${cut}</g>`;
  }
   
  const rule = (x,y,X,Y,k = 0) => {
    const dx = X-x, dy = Y-y, bend = ((k*37%11)-5)/900;
    const fallback = path(`M${x} ${y}Q${(x+X)/2 + dy*bend} ${(y+Y)/2 - dx*bend} ${X} ${Y}`,k);
    if (cfg.game!=='tictactoe') return fallback;
    const major = Math.abs(dx+dy)>5;
    return fallback+stroke(x,y,X,Y,48+slot(k,8),major ? .13 : .088);
  };

   
  function first() {
    const you = rules.first === 1 || rules.first !== 2 && starts % 2 === 0;
    starts++;
    return you;
  }
  function count(result) { series[result]++; }
  const save = state => { if (!Friends.active) write('',{...state,series,starts}); };

   
  const sure = document.createElement('dialog');
  let then;
  sure.className = 'sure'; sure.setAttribute('aria-label',T.sure);
  sure.innerHTML = `<p>${T.sure}</p><div><button>${T.keep}</button><button class="go">${T.neu}</button></div>`;
  document.body.append(sure);
  sure.onclick = e => {
    if (e.target === sure || e.target.closest('button')) sure.close();
    if (e.target.closest('.go')) then();
  };
  function ask(go) { if (game.busy()) { then = go; sure.showModal(); } else go(); }

   
  const chips = cfg.options.find(o => o.chips), bar = document.createElement('div'), about = document.createElement('p');
  bar.className = 'chips'; about.className = 'about';
  if (chips) {
    bar.setAttribute('role','group'); bar.setAttribute('aria-label',chips.label);
    bar.innerHTML = chips.values.map((v,i) => `<button type="button" data-v="${v}">${chips.names?.[i] ?? v+' × '+v}</button>`).join('');
    bar.onclick = e => {
      const v = +e.target.dataset.v;
      if (!v || v === rules[chips.id]) return;
      ask(() => {
        if (game.begun && !game.begun() && starts) starts--;
        rules[chips.id] = v; write('-rules',rules); game.fresh();
      });
    };
  }
  function mark(value = rules[chips?.id]) {
    for (const b of bar.children) b.setAttribute('aria-pressed',+b.dataset.v === value);
    about.textContent = typeof T.about === 'string' ? T.about : T.about?.[value] ?? '';
    about.hidden = !about.textContent;
  }

   
  const people = document.createElement('div');
  people.className = 'players';
  function players(list,label,value) {
    const one = p => `<span class="${p.pen}${p.on ? ' on' : ''}">${p.mark || ''}<em>${p.name}</em><b>${p.score}</b></span>`;
    people.innerHTML = one(list[0])+`<small>${label} <b dir="ltr">${value}</b></small>`+one(list[1]);
  }

   
  const say = document.createElement('p'), end = $('end');
  say.className = 'tell'; say.setAttribute('role','status');
  end.removeAttribute('role'); end.removeAttribute('aria-modal'); end.removeAttribute('aria-labelledby');
  end.querySelector('.fan').remove(); $('endb').remove();
  $('endgo').textContent = T.again;
  $('endgo').onclick = () => game.fresh();
  function tell(text,note = '') {
     
    if (!Friends.active) { EndShow.reset(); end.hidden = true; }
    say.hidden = false;
    if (!note && say.textContent===text) return;
    say.textContent = text;
    if (note) { const small = document.createElement('small'); small.textContent = note; say.append(small); }
  }
  function finish(text,detail) {
    say.hidden = true;
    const line=[text,detail].filter(Boolean).join(' · ');
    $('endh').textContent=text;
    if (detail) $('endh').append(Object.assign(document.createElement('small'),{textContent:detail}));
    EndShow.review(T,line,{anchor:say,inline:true,won:text===T.won,direct:cfg.game==='tictactoe' && text!==T.won});
  }

  $('new').onclick = () => ask(() => game.fresh());
  $('opt').value = level;
  $('opt').onchange = e => write('-opt',level = +e.target.value);
  const panel = $('rulesBox');
  panel.innerHTML = `<h2>${T.rules}</h2>` + cfg.options.filter(o => !o.chips).map(o =>
    `<label class="opt"><span>${o.label}${o.note ? '<small>'+o.note+'</small>' : ''}</span><select data-o="${o.id}">${o.values.map((v,i) =>
      `<option value="${v}"${rules[o.id] === v ? ' selected' : ''}>${o.names?.[i] ?? v}</option>`).join('')}</select></label>`
  ).join('') + `<p class="note">${T.rulesNote}</p><button class="done">${T.done}</button>`;
  panel.onchange = e => {
    if (!e.target.dataset.o) return;
    rules[e.target.dataset.o] = +e.target.value;
    write('-rules',rules);
    if (e.target.dataset.o === 'first') starts = 0;
    if (!(game.begun || game.busy)()) game.fresh();  
  };
  panel.onclick = e => { if (e.target === panel || e.target.closest('.done')) panel.close(); };
  $('rules').onclick = () => panel.showModal();
  const sty = $('sty'), look = {table:'green',back:'red',cards:'classic'}, root = document.documentElement;
  try { Object.assign(look,JSON.parse(Soli.store.getItem('solicards-look'))); } catch {   }
  const paint = () => { for (const k in look) root.dataset[k] = look[k]; };
  paint();
  sty.innerHTML = '<div data-row="table">'+['green','blue','wine','night'].map(v =>
    `<button class="sw sw-table" data-v="${v}" aria-label="${T.styles?.table || 'Table'} ${T.styles?.[v] || v}"></button>`).join('')+'</div>';
  sty.onclick = e => {
    if (e.target === sty) return sty.close();
    if (!e.target.dataset.v) return;
    look.table = e.target.dataset.v; paint();
    try { Soli.store.setItem('solicards-look',JSON.stringify(look)); } catch {   }
  };
  $('style').onclick = () => sty.showModal();

   
  function walk(grid,columns,at = i => i) {
    grid.addEventListener('keydown',e => {
      const step = { ArrowLeft:-1, ArrowRight:1, ArrowUp:-columns(), ArrowDown:columns() }[e.key];
      if (!step || !e.target.dataset.i) return;
      e.preventDefault();
      const list = [...grid.querySelectorAll('button')], from = at(list.indexOf(e.target)), to = from+step;
      if (to < 0 || to >= list.length || Math.abs(step) === 1 && Math.floor(to/columns()) !== Math.floor(from/columns())) return;
      list[at(to)].focus();
    });
  }
   
   
  const think = (move,ms = 420,on = false) => {
    const wait = reduced.matches ? 70 : ms;
    return Computer.schedule(move,on && !reduced.matches ? Math.max(900,wait) : wait,on);
  };

   
  function pair(r) {
    const s = r.score || [0,0,0], done = r.end == null ? -1 : r.end < 0 ? 2 : r.end === r.host ? 0 : 1;
    const total = s.map((n,k) => n + (k === done ? 1 : 0)), host = r.host, mine = Friends.local || Friends.seat === host;
    const names = Friends.local ? [1,2].map(n => T.player.replace('{}',n)) : mine ? [T.you,T.friend] : [T.friend,T.you];
    const list = [{side:host+1,name:names[0],score:total[0]},{side:2-host,name:names[1],score:total[1]}];
    return { list:mine ? list : list.reverse(), draws:total[2] };
  }
   
  const back = (look,go) => Computer.undo(() => ({...look(),series}),was => {
    EndShow.reset(); end.hidden = true; board.closest('.desk').inert = false;
    series = was.series; go(was);
  });
  function begin(g) {
    game = g;
    board.append(tools,...(chips ? [bar,about] : []),people,...g.parts,say,end);
  }
  const tools = document.createElement('div');
  tools.className = 'tools';
  function friends(...args) {
    Friends.mount(...args);
    tools.append($('last-move'));
  }
  return { $, cfg, T, lang, board, read, write, rules, saved, reduced, path, ink, rule, tile, stroke, slot, first, count, save, ask, mark, players, friends, tell, finish, walk, think, back, pair, begin,
    get level() { return level; }, get series() { return series; } };
})();
 
 
 
(() => {
  const P = Pencil, {$,T,board,rules} = P, seas = document.createElement('div');
  const letters = [...(T.letters || 'ABCDEFGHIJ')], name = i => letters[i%10]+((i/10|0)+1);
  const edge = `<div class="cols" aria-hidden="true">${letters.map(c => `<span>${c}</span>`).join('')}</div><div class="nums" aria-hidden="true">${letters.map((_,i) => `<span>${i+1}</span>`).join('')}</div>`;
  seas.className = 'seas';
  seas.innerHTML = `<div class="foe"><div class="sheet sea">${edge}<div class="grid">${Array.from({length:100},(_,i) => `<button type="button" data-i="${i}"></button>`).join('')}</div><div class="ghosts" aria-hidden="true"></div></div><div class="fleet" aria-hidden="true"></div></div>
<div class="own"><div class="sheet sea">${edge}<div class="harbor"><div class="ships"></div><div class="shots" aria-hidden="true">${'<i></i>'.repeat(100)}</div></div></div><div class="fleet" aria-hidden="true"></div></div>
<div class="yard"><p class="advice"></p><button type="button" class="shuffle"></button><button type="button" class="go"></button></div>
`;
  const cover = document.createElement('div');
  cover.className = 'cover'; cover.hidden = true; cover.innerHTML = '<strong></strong><button type="button"></button>';
  const find = s => seas.querySelector(s), grid = find('.grid'), harbor = find('.harbor'), dock = find('.ships'), ghosts = find('.ghosts');
  const targets = [...grid.children], shots = [...find('.shots').children];
  let {S,me = 1,ships = [],draft,phase = 'place'} = P.saved, timer, room, eyes, hidden = [], held = -1;
  Soli.round?.(S?.shots);
  const fleet = () => Sea.fleets[S.fleet];
  grid.setAttribute('role','group'); grid.setAttribute('aria-label',T.foe); harbor.setAttribute('role','group'); harbor.setAttribute('aria-label',T.own);
  find('.shuffle').textContent = T.shuffle; find('.go').textContent = T.go; cover.lastChild.textContent = T.ready;

   
  function hull(i,n,down,red=false) {
    const index=36+(red?10:0)+(i%2)*5+n-1;
    return `<svg class="outline" aria-hidden="true" viewBox="0 0 1 1" preserveAspectRatio="none"><g transform="rotate(${down?90:0} .5 .5)">${P.tile(index)}</g></svg>`;
  }
  function hulls(box,list,moving) {
    const bad = moving ? Sea.clashes(list,S.fleet,S.touch) : new Set(), tag = moving ? 'button' : 'span';
    if (box.children.length !== list.length || box.dataset.moving !== String(!!moving)) {
      box.innerHTML = list.map((_,k) => `<${tag} class="hull" data-k="${k}"${moving ? ' type="button"' : ''}></${tag}>`).join('');
      box.dataset.moving = !!moving;
    }
    list.forEach((ship,k) => {
      const e = box.children[k], [i,d] = ship, n = fleet()[k];
      e.className = 'hull'+(d ? ' down' : '')+(bad.has(k) ? ' bad' : '')+(moving && k === held ? ' top' : '')+(e.classList.contains('lift') ? ' lift' : '');
      e.style.cssText = `--x:${i%10};--y:${i/10|0};--n:${n}`;
      const art=hull(i,n,d,bad.has(k));
      if (e.dataset.art!==art) { e.innerHTML=art; e.dataset.art=art; }
      if (moving) e.setAttribute('aria-label',T.ship.replace('{}',n)+', '+name(i)+(bad.has(k) ? '. '+(S.touch ? T.overlap : T.touch) : ''));
    });
    return !bad.size;
  }
  const ok = () => {
    const fine = hulls(dock,draft,true);
    find('.go').disabled = !fine;
    find('.advice').textContent = fine ? T.help : (S.touch ? T.overlap : T.touch);
    find('.advice').classList.toggle('warn',!fine);
  };
  function keep() { ok(); if (!Friends.active) save(); }
  const put = (k,x,y,d) => {
    const n = fleet()[k], X = Math.max(0,Math.min(d ? 9 : 10-n,x)), Y = Math.max(0,Math.min(d ? 10-n : 9,y));
    if (draft[k][0] === Y*10+X && draft[k][1] === d) return;
    draft[k] = [Y*10+X,d];
    ok();
  };
   
  function turn(k,at = 0) {
    const [i,d] = draft[k], x = i%10, y = i/10|0;
    if (fleet()[k] > 1) put(k,d ? x-at : x+at,d ? y+at : y-at,1-d);
    keep();
  }
  dock.onpointerdown = e => {
    const el = e.target.closest('.hull');
    if (!el || dock.dataset.moving !== 'true' || e.button || !e.isPrimary) return;
    const k = +el.dataset.k, box = harbor.getBoundingClientRect(), cell = box.width/10, [i,d] = draft[k];
    const gx = (e.clientX-box.left)/cell-i%10, gy = (e.clientY-box.top)/cell-(i/10|0), x = e.clientX, y = e.clientY;
    const id = e.pointerId;
    let moved = false;
    held = k;  
    const follow = e => {
      if (e.pointerId !== id) return;
      if (!moved && Math.hypot(e.clientX-x,e.clientY-y) < 7) return;
      moved = true; el.classList.add('lift');
      const col=(e.clientX-box.left)/cell-gx, row=(e.clientY-box.top)/cell-gy;
      put(k,Math.round(col),Math.round(row),d);
       
      const [spot]=draft[k];
      el.style.translate=(col-spot%10)*cell+'px '+(row-(spot/10|0))*cell+'px';
    };
    el.setPointerCapture(e.pointerId);
    el.onpointermove = follow;
    el.onpointerup = el.onlostpointercapture = el.onpointercancel = e => {
      if (e.pointerId !== id) return;
      if (e.type === 'pointerup') follow(e);
      el.onpointermove = el.onpointerup = el.onlostpointercapture = el.onpointercancel = null;
      const rect = moved && el.getBoundingClientRect();
      if (moved && e.type !== 'pointerup') put(k,i%10,i/10|0,d);
      el.style.translate = '';
      el.classList.remove('lift');
      Soli.land(el,rect);
      if (e.type === 'pointerup' && !moved) turn(k,Math.floor(Math.max(0,d ? gy : gx)));
      else keep();
    };
  };
  dock.onkeydown = e => {
    const el = e.target.closest('.hull');
    if (!el || dock.dataset.moving !== 'true') return;
    const k = +el.dataset.k, [i,d] = draft[k], by = { ArrowLeft:[-1,0], ArrowRight:[1,0], ArrowUp:[0,-1], ArrowDown:[0,1] }[e.key];
    if (by) { e.preventDefault(); put(k,i%10+by[0],(i/10|0)+by[1],d); keep(); }
    else if (['Enter',' ','r','R'].includes(e.key)) { e.preventDefault(); turn(k); }
  };
  find('.shuffle').onclick = () => { draft = Sea.random(S.fleet,Math.random,S.touch); keep(); };
  find('.go').onclick = () => {
    if (!Sea.valid(draft,S.fleet,S.touch)) return;
    if (Friends.active) return Friends.place(draft);
    ships[me-1] = draft; ships[2-me] = Sea.random(S.fleet,Math.random,S.touch); phase = 'play'; draft = null;
    update();
  };

  const seat = () => eyes ?? me;
   
  function mark(e,v,i,still) {
    if (+(e.dataset.v || 0) === v) return;
    const was = +(e.dataset.v || 0), cls = still || was === 2 ? '' : 'draw';
    e.dataset.v = v;
    e.innerHTML = !v ? '' : v === 1 ? `<s class="miss ${cls}">${P.tile(24+P.slot(i,12))}</s>` : v === 4 ? '<s></s>' : P.ink('x',i,'hitmark x '+cls);
  }
   
  function tally(box,left) {
    const rest = left.slice();
    box.innerHTML = fleet().map((n,i) => {
      const k = rest.indexOf(n);
      if (k >= 0) rest.splice(k,1);
      return `<span class="${k < 0 ? 'sunk' : ''}" style="--n:${n}">${hull(i,n,false,k<0)}</span>`;
    }).join('');
  }
   
  function wrecks(seen,all) {
    const list = [], done = new Set();
    seen.forEach((v,i) => {
      if (v !== 3 || done.has(i)) return;
      const ship = S.touch ? S.wrecks[seat()-1].find(a => a.includes(i)).slice() : [i];
      if (!S.touch) for (const j of ship) for (const q of Sea.beside[j]) if (seen[q] === 3 && !ship.includes(q)) ship.push(q);
      ship.forEach(j => done.add(j)); ship.sort((a,b) => a-b);
      list.push(`<span class="hull wreck${S.winner!=null && S.last?.p===seat() && ship.includes(S.last.i)?' decisive':''}${ship[1] - ship[0] === 10 ? ' down' : ''}" style="--x:${i%10};--y:${i/10|0};--n:${ship.length}">${hull(i,ship.length,ship[1]-ship[0]===10,true)}</span>`);
    });
    (all || []).forEach(([i,d],k) => { if (seen[i] !== 3) list.push(`<span class="hull pencil-line${d ? ' down' : ''}" style="--x:${i%10};--y:${i/10|0};--n:${fleet()[k]}">${hull(i,fleet()[k],d)}</span>`); });
    const html = list.join('');
    if (ghosts.dataset.html !== html) { ghosts.innerHTML = html; ghosts.dataset.html = html; }
  }
  function render(still = false) {
    const v = seat(), placing = phase === 'place', done = S.winner != null;
    const mine = !placing && !done && S.turn === v && cover.hidden && !(Friends.active && Friends.local && seas.dataset.wait);
    board.dataset.phase = phase;
    board.dataset.aim = done || placing ? '' : mine ? 'foe' : 'own';
    if (placing) {
      draft ?? (draft = Sea.random(S.fleet,Math.random,S.touch));
      ok();
      shots.forEach((e,i) => mark(e,0,i,true)); targets.forEach((e,i) => mark(e,0,i,true)); ghosts.innerHTML = ghosts.dataset.html = '';
    } else {
      const seen = S.seen[v-1], theirs = S.seen[2-v], own = Friends.active ? hidden[v-1] : ships[v-1], other = Friends.active ? hidden[2-v] : ships[2-v];
      hulls(dock,own || [],false);
      if (done && S.last?.p===3-v) own?.forEach(([start,d],k) => {
        if (Array.from({length:fleet()[k]},(_,j)=>start+j*(d?10:1)).includes(S.last.i))
          dock.children[k].classList.add('decisive');
      });
      targets.forEach((e,i) => {
        mark(e,seen[i],i,still);
        e.className = S.last?.p === v && S.last.i === i ? 'last' : '';
        e.setAttribute('aria-label',name(i)+(seen[i] ? ' '+[,T.miss,T.hit,T.sunk,T.miss][seen[i]] : ''));
        e.setAttribute('aria-disabled',!mine || !!seen[i]);
      });
      shots.forEach((e,i) => { mark(e,theirs[i],i,still); e.className = S.last?.p === 3-v && S.last.i === i ? 'last' : ''; });
      wrecks(seen,done || room?.end!=null && Friends.active ? other : null);
    }
    tally(find('.foe .fleet'),S.left[v-1]); tally(find('.own .fleet'),S.left[2-v]);
     
     
    const list = (Friends.active ? P.pair(room).list : [{name:T.you,side:me,score:P.series[0]},{name:T.cpu,side:3-me,score:P.series[1]}]).sort((a,b) => (a.side === v)-(b.side === v));
    P.players(list.map(p => ({...p,pen:p.side === v ? 'x' : 'o',mark:`<i class="boat" aria-hidden="true">${hull(1,p.side===v?2:3,false,p.side!==v)}</i>`,score:S.left[2-p.side].length,on:!done && !placing && S.turn === p.side})),T.wins,list[0].score+' : '+list[1].score);
    $('hint').disabled = !mine;
    const l = S.last, word = l && [T.miss,T.hit,T.sunk][l.result];
    const by = l && (Friends.active ? Friends.local ? T.player.replace('{}',l.p === room.host+1 ? 1 : 2) : l.p === v ? T.you : T.friend : l.p === me ? T.you : T.cpu);
    const report = l ? by+': '+name(l.i)+' · '+word : '';
    if (done && !Friends.active) P.finish(S.winner === me ? T.won : T.lost,T.ending.sunk+' · '+name(l.i));
    else if (placing) P.tell('');
    else P.tell(Friends.active ? '' : mine ? l?.p === me && l.result ? T.more : T.turn : T.thinking,report || mine && T.aim);
    board.dataset.turn = done ? 'end' : placing ? 'place' : mine ? 'me' : 'cpu';
  }
  const save = () => P.save({S,me,ships,draft,phase});
  function update(still) {
    clearTimeout(timer);
    save(); render(still);
    if (phase === 'play' && S.winner == null && S.turn !== me)
      timer = P.think(() => shoot(Sea.choose(Sea.view(S,3-me),P.level)),750,S.last?.p === 3-me);
  }
  function shoot(i) {
    if (Friends.play(i)) return;
    const mine = S.turn === me;
    if (!Sea.legal(S,i)) return;
    Sea.play(S,i,Sea.answer(ships[2-S.turn],S,i));
    if (mine) Soli.played(); else Soli.speak(T.cpu,name(i));
    if (S.winner != null) P.count(S.winner === me ? 0 : 1);
    update();
  }
  grid.onclick = e => {
    const b = e.target.closest('button');
    if (b && b.getAttribute('aria-disabled') === 'false') shoot(+b.dataset.i);
  };
  P.walk(grid,() => 10);
  $('hint').onclick = () => {
    for (const e of targets) e.classList.remove('tip');
    targets[Sea.choose(Sea.view(S,me),3)].classList.add('tip');
  };
  function fresh() {
    Computer.reset();
    clearTimeout(timer);
    S = Sea.start(rules); me = P.first() ? 1 : 2; ships = []; draft = null; phase = 'place';
    update();
  }
  P.begin({ parts:[seas,cover], fresh, busy:() => phase === 'play' && S.winner == null && S.shots > 0 });

   
  function hand(side) {
    delete seas.dataset.wait;
    cover.hidden = false;
    board.classList.add('covered');
    cover.firstChild.textContent = T.handover.replace('{}',T.player.replace('{}',side === room.host+1 ? 1 : 2));
    cover.lastChild.onclick = () => { cover.hidden = true; board.classList.remove('covered'); eyes = side; draft = null; render(true); };
    cover.lastChild.focus({preventScroll:true});
  }
  P.friends(Sea,rules,(s,r,fleets) => {
    clearTimeout(timer);
    const was = phase, again = room && (r.moves.length < room.moves || s.fleet !== S?.fleet || s.touch !== S?.touch);
    S = s; hidden = fleets; phase = r.ready.every(Boolean) || r.end != null && r.moves.length ? 'play' : 'place';
    if (!room || again) draft = null;
    const first = !room;
    room = {...r,moves:r.moves.length};
     
    const settle = () => {
      const set = phase === 'place' && (r.end != null || !Friends.local && r.ready[Friends.seat]);
      board.classList.toggle('set',set);
      if (set) hulls(dock,draft,false);
    };
    if (!Friends.local) {
      eyes = Friends.seat+1;
      if (phase === 'place' && r.ready[Friends.seat]) draft = (fleets[Friends.seat] || draft || Sea.random(s.fleet,Math.random,s.touch)).map(x => [...x]);
      render(first || again);
      return settle();
    }
    const next = phase === 'place' ? (r.ready[0] ? 2 : 1) : s.turn;
    if (r.end != null) { cover.hidden = true; board.classList.remove('covered'); delete seas.dataset.wait; eyes ?? (eyes = s.winner || 1); render(first); return settle(); }
    settle();
    if (first && !r.moves.length && !r.ready[0]) { eyes = next; return render(true); }
    if (eyes === next && !first && cover.hidden) return render(was !== phase);
    if (first || was !== phase || phase === 'place' || again) { eyes = next; render(true); return hand(next); }
    seas.dataset.wait = 1;
    render();
    timer = setTimeout(() => hand(next),P.reduced.matches ? 500 : 1300);
  },() => '',[T.player.replace('{}',1),T.player.replace('{}',2)],(r,{seat,local,done}) => {
    const n = k => T.player.replace('{}',k === r.host ? 1 : 2);
    if (done) return local ? T.wins2.replace('{}',n(r.end)) : r.end === seat ? T.won : T.lostTo;
    if (!r.ready.every(Boolean)) return local ? n(+r.ready[0])+': '+T.place : r.ready[seat] ? T.waiting : T.place;
    return local ? T.toMove.replace('{}',n(r.turn)) : r.turn === seat ? T.turn : T.friendTurn;
  });
  Friends.solo(() => { if (S) update(true); else fresh(); });
})();
