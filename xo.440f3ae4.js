 
 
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
 
 
var Xo = (() => {
  const need = {3:3, 4:4, 5:4, 9:3};
  function linesOf(n, k) {
    const lines = [];
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) for (const [dx,dy] of [[1,0],[0,1],[1,1],[-1,1]]) {
      const X = x + dx*(k-1);
      if (X < 0 || X >= n || y + dy*(k-1) >= n) continue;
      lines.push(Array.from({length:k}, (_,j) => (y + dy*j)*n + x + dx*j));
    }
    return lines;
  }
  const lines = Object.fromEntries([3,4,5].map(n => [n, linesOf(n, need[n])]));
  const masks = Object.fromEntries([3,4,5].map(n => [n, lines[n].map(l => l.reduce((m,i) => m | 1 << i, 0))]));
  const three = Array.from({length:512}, (_,m) => masks[3].some(l => (m & l) === l));

  function start(o = {}) {
    const kind = need[o.kind] ? +o.kind : 3, cells = kind * kind;
    const s = { kind, b:Array(cells).fill(0), left:cells, turn:1, last:-1, winner:null, line:[] };
     
    if (kind === 9) Object.assign(s, { small:Array(9).fill(0), next:-1 });
    return s;
  }
  const open = (s,q) => !s.small[q] && (s.next < 0 || s.next === q);
  const legal = (s,i) => Number.isInteger(i) && s.winner == null && s.b[i] === 0 && (s.kind !== 9 || open(s, i/9|0));
  const moves = s => s.b.flatMap((_,i) => legal(s,i) ? [i] : []);

  function play(s,i) {
    if (!legal(s,i)) return false;
    const p = s.turn;
    s.b[i] = p; s.last = i; s.left--; s.turn = 3-p;
    if (s.kind !== 9) {
      s.line = [...new Set(lines[s.kind].filter(l => l.includes(i) && l.every(j => s.b[j] === p)).flat())];
      if (s.line.length) s.winner = p;
      else if (!s.left) s.winner = 0;
      return true;
    }
    const q = i/9|0, part = s.b.slice(q*9, q*9+9);
    if (lines[3].some(l => l.every(j => part[j] === p))) s.small[q] = p;
    else if (!part.includes(0)) s.small[q] = 3;
    s.next = s.small[i%9] ? -1 : i%9;
    const won = lines[3].find(l => l.every(j => s.small[j] === p));
    if (won) { s.winner = p; s.line = won; }
    else if (!s.small.includes(0)) s.winner = 0;
    return true;
  }

   
   
  function solver(kind) {
    const all = masks[kind], cells = lines[kind], goal = need[kind], table = new Map();
    const count = v => { let n = 0; while (v) { v &= v-1; n++; } return n; };
    let left = 0;
     
    function wins(a,b) {
      let w = 0;
      for (const l of all) if (!(l & b)) { const r = l & ~a; if (!(r & r-1)) w |= r; }
      return w;
    }
     
     
    const mine = [1,8,40,40], his = [1,2,12,12], stop = [1,6,30,30], threaten = [1,5,25,25];
    const scores = new Int32Array(kind*kind);
    function order(a,b,defending) {
      let useful = 0;
      scores.fill(0);
      for (let k = 0; k < all.length; k++) {
        const l = all[k], p = l & a, q = l & b;
        if (p && q) continue;
        const n = count(p|q);
        let v = 0;
        if (!q) { v += (defending ? stop : mine)[n]; useful |= l; }
        if (!p) { v += (defending ? threaten : his)[n]; if (!defending || n === goal-2) useful |= l; }
        for (const i of cells[k]) scores[i] += v;
      }
      const list = [], full = a|b;
      for (let i = 0; i < scores.length; i++) {
        if (full >> i & 1 || defending && !(useful >> i & 1)) continue;
        const v = scores[i]*32 + i;
        let k = list.length;
        while (k && list[k-1] < v) { list[k] = list[k-1]; k--; }
        list[k] = v;
      }
      for (let k = 0; k < list.length; k++) list[k] &= 31;
      return list;
    }
    function force(a,b,defending) {
      if (!left--) throw table;
      let aw = 0, bw = 0, live = false;
      for (let k = 0; k < all.length; k++) {
        const l = all[k];
        if (!(l & b)) { live = true; const r = l & ~a; if (!(r & r-1)) aw |= r; }
        else if (!(l & a)) { const r = l & ~b; if (!(r & r-1)) bw |= r; }
      }
      if (defending) {
        if (bw) return false;
        if (aw) return aw & aw-1 ? true : force(a, b|aw, false);
      } else {
        if (aw) return true;
        if (bw) return bw & bw-1 ? false : force(a|bw, b, true);
      }
      if (!live) return false;
      const key = (a*33554432 + b)*2 + defending, seen = table.get(key);
      if (seen !== undefined) return seen;
      let result = defending;
      for (const i of order(a,b,defending)) {
        if ((defending ? force(a, b|1<<i, false) : force(a|1<<i, b, true)) !== defending) { result = !defending; break; }
      }
      table.set(key, result);
      return result;
    }
     
    const ask = (a,b,defending,steps = Infinity) => {
      left = steps;
      if (table.size > 200000) table.clear();
      try { return force(a,b,defending); } catch (e) { if (e !== table) throw e; }
    };
    return { wins, order, ask };
  }
  const solvers = {};
  const bits = m => { const list = []; for (let i = 0; m; i++, m >>>= 1) if (m & 1) list.push(i); return list; };
  const pick = (list,rand) => list[Math.floor(rand()*list.length)];

   
  function own(n,a,b,free,rand) {
    let best = -1, move;
    for (const i of free) {
      let v = 0;
      masks[n].forEach((l,k) => { if (l >> i & 1 && !(l & b)) { let c = 0; for (const j of lines[n][k]) c += a >> j & 1; v += 1+3*c; } });
      v = (1+v)*rand();
      if (v > best) { best = v; move = i; }
    }
    return move;
  }
  function smallBoard(s,level,rand) {
    const n = s.kind, me = s.turn, free = moves(s);
    let a = 0, b = 0;
    s.b.forEach((p,i) => { if (p === me) a |= 1 << i; else if (p) b |= 1 << i; });
    const S = solvers[n] || (solvers[n] = solver(n)), win = bits(S.wins(a,b)), block = bits(S.wins(b,a));
    if (win.length) return pick(win,rand);
     
    if (block.length && (level > 1 || rand() < .4)) return pick(block,rand);
    if (level === 1) return own(n,a,b,free,rand);
    const middle = n === 3 ? [4] : n === 4 ? [5,6,9,10] : [12];
    if (level === 2) {
       
      const busy = S.order(b,a,false);
      return busy[Math.floor(rand()*rand()*Math.min(5,busy.length))];
    }
    const early = free.length >= n*n-1;
    if (early) {
       
      const centre = middle.filter(i => !s.b[i]);
      if (free.length === n*n) return n === 3 ? pick([4,0,2,6,8],rand) : pick(centre,rand);
      if (n === 5) return centre.length ? 12 : pick([6,8,16,18],rand);
      if (n === 3) return centre.length ? 4 : pick([0,2,6,8],rand);
      return pick(centre,rand);
    }
     
    const list = S.order(b,a,true);
    list.push(...free.filter(i => !list.includes(i)));
    if (a & a-1 && S.ask(a,b,false,12000)) for (const i of S.order(a,b,false)) if (S.ask(a|1<<i,b,true)) return i;
    if (n === 5) {
      for (const [steps,tries] of [[20000,3],[Infinity,25]]) {
        for (const i of list.slice(0,tries)) if (S.ask(b,a|1<<i,false,steps) === false) return i;
      }
    }
     
    const safe = list.filter(i => !S.ask(b,a|1<<i,false)).slice(0, n === 3 ? 9 : 5);
    if (!safe.length) return list[0];  
    if (masks[n].every(l => l & b)) return safe[0];
    const traps = safe.map(i => free.filter(j => j !== i && S.ask(a|1<<i,b|1<<j,false)).length), best = Math.max(...traps);
    return pick(safe.filter((_,k) => traps[k] === best),rand);
  }

   
  function nested(s,level,rand) {
    const free = moves(s), me = s.turn, own = Array(9).fill(0), his = Array(9).fill(0);
    s.b.forEach((p,i) => { if (p) (p === me ? own : his)[i/9|0] |= 1 << i%9; });
    const big = p => s.small.reduce((m,v,q) => v === p ? m | 1 << q : m, 0);
    const takes = (side,i) => three[side[i/9|0] | 1 << i%9];
    const game = free.filter(i => takes(own,i) && three[big(me) | 1 << (i/9|0)]);
    if (game.length) return pick(game,rand);
     
    if (level === 1) {
      const won = free.filter(i => takes(own,i)), stop = free.filter(i => takes(his,i));
      return pick(won.length ? won : stop.length && rand() < .5 ? stop : free,rand);
    }
    if (level === 2) {
      let best = -Infinity, move;
      for (const i of free) {
        const q = i/9|0, to = i%9, after = own.slice(); after[q] |= 1 << to;
        const closed = s.small[to] || to === q && three[after[q]];
        let v = rand()*3 + (takes(own,i) ? 6 : 0) + (takes(his,i) ? 3 : 0) + (to === 4 ? 1 : to % 2 ? 0 : .5);
        if (closed) v -= 4;
        else for (let j = 0; j < 9; j++) {
          if (s.b[to*9+j] || to*9+j === i || !three[his[to] | 1 << j]) continue;
          v -= three[big(3-me) | 1 << to] ? 40 : 4;
          break;
        }
        if (v > best) { best = v; move = i; }
      }
      return move;
    }
    return search(s,rand,7000,performance.now() + 240);
  }
   
  function search(s,rand,games,until) {
    const root = { own:[new Int16Array(9),new Int16Array(9)], big:[0,0], shut:0, next:s.next, side:s.turn-1 };
    s.b.forEach((p,i) => { if (p) root.own[p-1][i/9|0] |= 1 << i%9; });
    s.small.forEach((v,q) => { if (v) root.shut |= 1 << q; if (v === 1 || v === 2) root.big[v-1] |= 1 << q; });
    const own = [new Int16Array(9),new Int16Array(9)], big = [0,0], list = new Uint8Array(81);
    let shut, next, side;
    function step(i) {
      const q = i/9|0, m = own[side][q] |= 1 << i%9;
      let over = -1;
      if (three[m]) { shut |= 1 << q; big[side] |= 1 << q; if (three[big[side]]) over = side; }
      else if ((m | own[1-side][q]) === 511) shut |= 1 << q;
      if (over < 0 && shut === 511) over = 2;
      next = shut >> i%9 & 1 ? -1 : i%9;
      side = 1-side;
      return over;
    }
    function fill() {
      let n = 0;
      for (let q = next < 0 ? 0 : next, z = next < 0 ? 9 : next+1; q < z; q++) {
        if (shut >> q & 1) continue;
        const used = own[0][q] | own[1][q];
        for (let j = 0; j < 9; j++) if (!(used >> j & 1)) list[n++] = q*9+j;
      }
      return n;
    }
    const tree = { n:0, w:0, kids:null, move:-1 };
    for (let g = 0; g < games; g++) {
      if (!(g & 127) && g > 900 && performance.now() > until) break;
      own[0].set(root.own[0]); own[1].set(root.own[1]);
      big[0] = root.big[0]; big[1] = root.big[1]; shut = root.shut; next = root.next; side = root.side;
      let node = tree, over = -1;
      const path = [tree];
      while (over < 0) {
        if (!node.kids) {
          if (node !== tree && node.n < 2) break;
          const n = fill();
          node.kids = Array.from({length:n}, (_,k) => ({ n:0, w:0, kids:null, move:list[k] }));
        }
        let best = -1, kid;
        const log = Math.log(node.n+1);
        for (const k of node.kids) {
          const v = k.n ? k.w/k.n + .9*Math.sqrt(log/k.n) : 10 + rand();
          if (v > best) { best = v; kid = k; }
        }
        node = kid; path.push(node);
        over = step(node.move);
      }
      while (over < 0) {
        const n = fill();
        let i = list[rand()*n|0];
         
        for (let k = 0; k < n; k++) {
          const q = list[k]/9|0;
          if (three[own[side][q] | 1 << list[k]%9] && three[big[side] | 1 << q]) { i = list[k]; break; }
        }
        over = step(i);
      }
       
      let mover = 1-root.side;
      for (const v of path) { v.n++; v.w += over === 2 ? .5 : over === mover ? 1 : 0; mover = 1-mover; }
    }
    return tree.kids.reduce((x,y) => y.n > x.n ? y : x).move;
  }
   
  function choose(s,level,rand = Math.random) {
    if (s.winner == null) return (s.kind === 9 ? nested : smallBoard)(s,Levels.gear('xo-'+s.kind,level,rand),rand);
  }
  return { start, legal, moves, play, choose, lines, solver };
})();
if (typeof module !== 'undefined') module.exports = Xo;
 
 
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
  const P = Pencil, {$,T,board,rules} = P, sheet = document.createElement('div');
  sheet.className = 'sheet';
  sheet.innerHTML = '<div class="grid"></div>';
  const grid = sheet.firstChild;
  let {S,me = 1} = P.saved, timer, cells, shown = -1, room;
  Soli.round?.(S?.last>=0);
  const pens = {1:'x',2:'o'};

   
  function frame() {
    const n = S.kind, lines = [];
    grid.style.setProperty('--n',n);
    sheet.dataset.kind = n;
    if (n !== 9) for (let k = 1; k < n; k++) lines.push(P.rule(k+.02,.05,k-.02,n-.05,k),P.rule(.05,k-.02,n-.05,k+.02,k+n));
    const cell = i => `<button type="button" data-i="${i}"></button>`;
    const thin = `<svg class="frame" viewBox="0 0 3 3" aria-hidden="true">${[1,2].map(k => P.rule(k,.16,k+.02,2.84,k)+P.rule(.16,k+.02,2.84,k,k+3)).join('')}</svg>`;
    grid.innerHTML = n === 9
      ? Array.from({length:9},(_,q) => `<div class="small" data-q="${q}">${Array.from({length:9},(_,j) => cell(q*9+j)).join('')}${thin}</div>`).join('')
      : S.b.map((_,i) => cell(i)).join('');
    grid.insertAdjacentHTML('beforeend',n === 9
      ? `<svg class="frame" viewBox="0 0 9 9" aria-hidden="true">${[3,6].map(k => P.rule(k+.02,.08,k-.02,8.92,k)+P.rule(.08,k-.02,8.92,k+.02,k+9)).join('')}</svg>`
      : `<svg class="frame" viewBox="0 0 ${n} ${n}" aria-hidden="true">${lines.join('')}</svg>`);
    cells = [...grid.querySelectorAll('button')];
    shown = -1;
  }
  const square = i => {
    const x = S.kind === 9 ? (i/9|0)%3*3 + i%3 : i%S.kind, y = S.kind === 9 ? (i/27|0)*3 + (i%9/3|0) : i/S.kind|0;
    return String.fromCharCode(65+x)+(y+1);
  };

  function render() {
    const done = S.winner != null, side = Friends.active ? Friends.me() : me, mine = !done && S.turn === side;
    const fresh = S.last >= 0 && S.last !== shown;
    for (const [i,e] of cells.entries()) {
      const p = S.b[i], ok = mine && Xo.legal(S,i);
      if (p && (!e.firstChild || i === S.last && fresh)) e.innerHTML = P.ink(pens[p],i,i === S.last && fresh ? 'draw' : '');
      else if (!p && e.firstChild) e.innerHTML = '';
      e.className = (p ? pens[p] : '')+(i === S.last ? ' last' : '')+(done && S.kind !== 9 && S.line.includes(i) ? ' won' : '');
      e.setAttribute('aria-label',square(i)+(p ? ' '+pens[p].toUpperCase() : ''));
      e.setAttribute('aria-disabled',!ok);
    }
    if (S.kind === 9) for (const box of grid.querySelectorAll('.small')) {
      const q = +box.dataset.q, p = S.small[q];
      const open = !done && !p && (S.next < 0 || S.next === q);
      box.className = 'small'+(open ? ' open' : '')+(p ? ' shut' : '')+(done && S.line.includes(q) ? ' won' : '');
      const mark = box.querySelector('.big');
      if ((p === 1 || p === 2) && !mark) box.insertAdjacentHTML('beforeend',P.ink(pens[p],q,'big '+pens[p]+(fresh ? ' draw' : '')));
      else if (!p && mark) mark.remove();
    }
    shown = S.last;
    const pen = p => P.ink(pens[p],p,'pen');
    if (Friends.active) {
      const {list,draws} = P.pair(room);
      P.players(list.map(p => ({...p,pen:pens[p.side],mark:pen(p.side),on:!done && S.turn === p.side})),T.draws,draws);
    } else {
      const [w,l,d] = P.series;
      P.players([{name:T.you,side:me,score:w},{name:T.cpu,side:3-me,score:l}].map(p => ({...p,pen:pens[p.side],mark:pen(p.side),on:!done && S.turn === p.side})),T.draws,d);
    }
    P.mark(S.kind);
    $('hint').disabled = !mine;
    Computer.free(!Friends.active && (mine || done),!Friends.active && mine);
    if (!done) P.tell(Friends.active ? '' : mine ? T.turn : T.thinking);
    else if (!Friends.active) P.finish(!S.winner ? T.draw : S.winner === me ? T.won : T.lost,S.winner ? T.ending.row.replace('{}',S.kind===9?3:Xo.lines[S.kind][0].length) : '');
    else P.tell('');
    board.dataset.turn = done ? 'end' : mine ? 'me' : 'cpu';
  }
  function update() {
    clearTimeout(timer);
    P.save({S,me});
    render();
    if (S.winner == null && S.turn !== me) timer = P.think(() => play(Xo.choose(S,P.level)));
  }
  function play(i) {
    if (Friends.play(i)) return;
    const mine = S.turn === me;
    if (!Xo.play(S,i)) return;
    if (mine) Soli.played(); else Soli.speak(T.cpu,cells[i].getAttribute('aria-label'));
    if (S.winner != null) P.count(!S.winner ? 2 : S.winner === me ? 0 : 1);
    update();
  }
  grid.onclick = e => {
    const b = e.target.closest('button');
    if (!b || S.winner != null || S.turn !== (Friends.active ? Friends.me() : me)) return;
    const i = +b.dataset.i;
    if (Xo.legal(S,i)) play(i);
    else if (S.kind === 9 && !S.b[i]) {  
      for (const box of grid.querySelectorAll('.open')) { box.classList.remove('nudge'); void box.offsetWidth; box.classList.add('nudge'); }
    }
  };
   
  P.walk(grid,() => S.kind, i => S.kind === 9
    ? Math.floor(i/27)*27 + Math.floor(i%9/3)*9 + Math.floor(i/9)%3*3 + i%3 : i);
  $('hint').onclick = () => {
    for (const c of cells) if (c.classList.contains('tip')) { c.innerHTML = ''; c.classList.remove('tip'); }
    const i = Xo.choose(S,3), e = cells[i];
    e.innerHTML = P.ink(pens[me],i,'draw'); e.classList.add('tip');
  };
  function fresh() {
    Computer.reset(); Computer.forget();
    clearTimeout(timer);
    S = Xo.start({kind:rules.kind}); me = P.first() ? 1 : 2;
    frame(); update();
  }
   
  P.begin({ parts:[sheet], fresh, begun:() => S.winner == null && S.left < (S.kind === 9 ? 80 : S.kind**2-1), busy:() => S.winner == null && (S.kind === 9 ? S.left < 79 : S.kind > 3 && S.left < S.kind**2-2) });
  P.friends(Xo,rules,(s,r) => {
    clearTimeout(timer);
    const other = !S || s.kind !== S.kind || !cells;
    S = s; room = r;
    if (other || S.last < 0 || S.b.some((p,i) => !p && cells[i].firstChild)) frame();
    render();
  },() => '',['X','O']);
  P.back(() => ({S}),was => { S = was.S; frame(); shown = S.last; update(); });
  Friends.solo(() => { if (S) { frame(); shown = S.last; update(); } else fresh(); });
})();
