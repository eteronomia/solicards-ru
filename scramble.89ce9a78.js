 
const wordVersion=date=>date<'2026-12-31'?1:2;

 
function wordThemes(config,select,change) {
  const panel=document.getElementById('word-themes'), trigger=document.getElementById('word-choice');
   
  document.body.append(panel);
  const buttons=[...panel.querySelectorAll('[data-theme]')];
  const loaded=new Map([[0,config.first]]);
  function show(index,label,locked=false) {
    select.selectedIndex=index;
    trigger.textContent=label??select.options[index]?.textContent;
    trigger.disabled=locked;
    for (const button of buttons) button.setAttribute('aria-pressed',String(+button.dataset.theme===index));
  }
  trigger.onclick=()=>{
    panel.showModal();
    panel.scrollTop=0;
    panel.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest'});
  };
  panel.onclick=e=>{
    const button=e.target.closest('button');
    if (!button && e.target!==panel) return;
    panel.close();
    if (button?.hasAttribute('data-theme')) change(+button.dataset.theme);
  };
  function get(index) {
    if (!loaded.has(index)) {
      const url=index===-1?config.legacy:config.urls[index-1];
      loaded.set(index,fetch(url).then(response=>{
        if (!response.ok) throw Error(response.status);
        return response.json();
      }).then(value=>{ loaded.set(index,value); return value; })
        .catch(error=>{ loaded.delete(index); throw error; }));
    }
    return loaded.get(index);
  }
  return {show,get};
}
 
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
 
 
 
function nearby(date, country=globalThis.soliCountry || '', feastOnly=false) {
  const holidays={
    2025:[304,420,420,129,1020,301,29],
    2026:[217,405,412,217,1108,218,30],
    2027:[209,328,502,206,1029,208,29],
    2028:[229,416,416,126,1017,128,29],
    2029:[213,401,408,213,1105,116,29],
    2030:[305,421,428,203,1026,105,30,1226,29],
    2031:[225,413,413,123,1114,1216,29],
    2032:[210,328,502,211,1102,1204,30],
    2033:[301,417,424,131,1022,1123,30],
    2034:[221,409,409,219,1110,1112,30],
    2035:[206,325,429,208,1030,1101,30]
  };
  const y=date.getFullYear(), m=date.getMonth(), d=date.getDate();
   
  const day=Date.UTC(y,m,d), ids=new Set();
  function include(id,mmdd,before=0,after=0,year=y) {
    if (!mmdd) return;
    const delta=(day-Date.UTC(year,Math.floor(mmdd/100)-1,mmdd%100))/86400000;
    if (feastOnly ? delta===0 : delta>=-before && delta<=after) ids.add(id);
  }
  const [carnival,easter,pascha,lunar,diwali]=holidays[y] || [];
  const orthodox=['RS','GE','RU','BY','MK','ME','MD','KZ','EG'].includes(country);
  const eastern=orthodox || ['GR','CY','RO','BG','UA'].includes(country);
  for (const year of [y-1,y,y+1]) {
    if (!orthodox) include('christmas',1225,24,12,year);
     
    include('christmas',107,orthodox?14:1,1,year);
    include('newyear',101,7,6,year);
    const row=holidays[year] || [];
    for (let i=5;i<row.length;i+=2) include('ramadan',row[i],0,row[i+1]-1,year);
  }
  if (!eastern) include('easter',easter,14,1);
  include('easter',pascha,eastern?14:6,1);
  include('lunar',lunar,7,14);
  include('diwali',diwali,7,2);
  include('nowruz',321,7,12);
  include('valentines',214,13);
  include('carnival',carnival,14);
  if (!country || country==='BR') include('junina',624,23,6);
  if (!country || country==='MX') include('muertos',1102,8);
  if (!country || country==='US' || country==='CA') {
    const [month,weekday,n]=country==='CA'?[10,1,2]:[11,4,4];
    const first=new Date(y,month-1,1).getDay();
    include('thanksgiving',month*100+1+(weekday+7-first)%7+7*(n-1),14,1);
  }
  include('halloween',1031,20);
  if (!feastOnly) {
    const south='AR AU BO BR CL EC ID NZ PE PY UY ZA NA ZW BW MZ AO MG MU RE FJ WS TO PF NC PG TL'.split(' ').includes(country);
    ids.add(['winter','spring','summer','fall'][Math.floor((m+1+(south?6:0))%12/3)]);
  }
  return [...ids];
}
if (typeof module!=='undefined') module.exports=nearby;
 
const Scramble = (() => {
  const upper=(s,lang)=>s.normalize().replaceAll('ß','ẞ').toLocaleUpperCase(lang);
  function fold(s,lang) {
    const word=upper(s,lang);
    if (/^(hi|th|ja|ko|zh)/.test(lang)) return word;
     
    if (['ru','uk','bg'].includes(lang)) return word.replaceAll('\u0301','').replaceAll('Ё','Е');
    if (lang==='ar') return word.replace(/[\u064b-\u0652\u0670]/g,'');
    return word.normalize('NFD').replace(/\p{M}/gu,'').replaceAll('Ł','L').replaceAll('Đ','D')
      .replaceAll('Ø','O').replaceAll('ẞ','SS').replaceAll('Æ','AE').replaceAll('Œ','OE');
  }
  function random(seed) {
    let n=seed;
    return max=>{
      n=(Math.imul(n,1664525)+1013904223)>>>0;
      return Math.floor(n/4294967296*max);
    };
  }
  function mix(a,pick) {
    const b=[...a];
    for (let i=b.length-1;i>0;i--) {
      const j=pick(i+1);
      [b[i],b[j]]=[b[j],b[i]];
    }
    return b;
  }
  const daily=date=>({seed:Date.parse(date+'T00:00:00Z')/86400000,level:0});
  function start(data,{level,seed,version,pack,previous,avoidLast}) {
    if (version===2 && data.mixed) {
      const pick=random(seed), cards=pack || data.mixed;
      const width=level?Math.max(10,Math.ceil(cards.length/3)):cards.length;
      const first=level?Math.floor((cards.length-width)*(level-1)/2):0;
      const pool=mix(cards.slice(first,first+width),pick);
      if (previous) {
         
        const seen=new Set(previous), last=new Set(avoidLast ? previous.slice(-10) : []);
        const rank=word=>last.has(word) ? 2 : seen.has(word) ? 1 : 0;
        pool.sort((a,b)=>rank(a[1].join(''))-rank(b[1].join('')));
      }
      const round=pool.slice(0,10).map(([theme,answer,variants,hint,,form])=>{
        const tiles=[...variants[pick(variants.length)]].map(i=>answer[i]);
        return {theme,answer,tiles,hint,form};
      });
      const s={round,results:[],turn:1,score:[0,0],index:0};
      reset(s);
      return s;
    }
    const pick=random(seed);
    const pool=level?data.levels[level-1]:data.levels.flat();
    const round=mix(pool,pick).slice(0,10).map(i=>{
      const {theme,word,variants}=data.cards[i];
      const decode=w=>[...w].map(c=>data.alphabet[c.charCodeAt(0)-256]);
      return {theme,answer:decode(word),tiles:decode(variants[pick(variants.length)])};
    });
    const s={round,results:[],turn:1,score:[0,0],index:0};
    reset(s);
    return s;
  }
  function reset(s) {
    s.slots=s.round[s.index].tiles.map(()=>-1);
    s.fixed=[];
  }
  function accepts(card,text,lang) {
    const typed=upper(text.trim(),lang);
    if (!/\p{Script=Latin}/u.test(card.answer[0])) return fold(typed,lang)===fold(card.answer.join(''),lang);
     
    let guesses=[''];
    for (const tile of card.answer) {
      const plain=fold(tile,lang), forms=new Set([tile,plain]);
      if (lang==='de' && 'ÄÖÜ'.includes(tile)) forms.add(plain+'E');
      if (lang==='tr' && tile==='I') forms.add('İ');
      if (lang==='vi') forms.add(tile.normalize('NFD').replace(/[\u0300\u0301\u0303\u0309\u0323]/g,'').normalize());
      guesses=guesses.flatMap(prefix=>[...forms].map(form=>prefix+form)).filter(s=>typed.startsWith(s));
      if (!guesses.length) return false;
    }
    return guesses.includes(typed);
  }
  const correct=(s,i)=>{ const {tiles,answer}=s.round[s.index]; return i>=0 && tiles[s.slots[i]]===answer[i]; };
   
  const HINT=-16, hint=s=>HINT-s.slots.findIndex((_,i)=>!correct(s,i));
   
  function play(s,m) {
    if (s.winner!=null || !Number.isInteger(m)) return false;
    const {index,slots,fixed,results,turn}=s;
    const {tiles,answer}=s.round[index];
    if (results.length>index) {
      if (m!==-3) return false;
      s.index++; s.turn=3-turn; reset(s);
      return true;
    }
    if (m<=HINT) {
      const i=HINT-m;
      if (fixed.length || i>=slots.length || correct(s,i)) return false;
      const id=tiles.findIndex((c,k)=>c===answer[i] && !correct(s,slots.indexOf(k)));
      const old=slots.indexOf(id);
      if (old>=0) slots[old]=slots[i];
      slots[i]=id; fixed.push(i);
    } else if (m===-2 || m===-4) {
       
      const used=new Set();
      answer.forEach((c,i)=>{
        slots[i]=tiles.findIndex((v,j)=>c===v && !used.has(j));
        used.add(slots[i]);
      });
    } else {
      const id=Math.floor(m/16), to=m%16-1, from=slots.indexOf(id);
      if (m<0 || id>=tiles.length || to>=slots.length || from===to || fixed.includes(from) || fixed.includes(to)) return false;
      if (from>=0) slots[from]=to<0?-1:slots[to];
      if (to>=0) slots[to]=id;
    }
    if (slots.every((_,i)=>correct(s,i))) {
      results.push(m!==-2);
      if (m!==-2) s.score[turn-1]++;
      if (results.length===10) {
        const [a,b]=s.score;
        s.winner=a===b?0:a>b?1:2;
        s.result=true;
      }
    }
    return true;
  }
  function engine(lists) {
    return {
      start:(game,lang,options)=>start(lists[lang],options),
      play(s,m) {
         
        if (!Array.isArray(m)) return m!==-4 && play(s,m);
        const {answer,tiles}=s.round[s.index];
        return m.length===tiles.length && new Set(m).size===tiles.length &&
          m.every((id,i)=>Number.isInteger(id) && tiles[id]===answer[i]) && play(s,-4);
      }
    };
  }
  return {start,play,HINT,hint,engine,fold,accepts,daily,random,mix};
})();
if (typeof module!=='undefined') module.exports=Scramble;
(async () => {
  const $=id=>document.getElementById(id);
  const data=ScrambleWords, {t,player,themes}=JSON.parse($('cfg').textContent), lang=Soli.edition;
  const seats=[1,2].map(n=>player.replace('{}',n)), board=$('board'), input=$('sc-type');
  const bank=$('sc-bank'), slots=$('sc-slots'), opt=$('opt'), feedback=$('sc-feedback');
  const engine=Scramble.engine({[lang]:data}), options={level:1,...(themes?{version:2}:{})}, key='solicards-scramble-'+lang;
  const whole=Number.isSafeInteger;
  const sound=s=>!!s && whole(s.seed) && [0,1,2,3].includes(s.level) && Array.isArray(s.moves) &&
    s.moves.every(m=>whole(m) || Array.isArray(m) && m.every(whole));
  const known=s=>sound(s?.regular) && s.regular.level>0 &&
    (!s.daily || sound(s.daily) && /^\d{4}-\d\d-\d\d$/.test(s.daily.date));
  Soli.store.register?.(key,known);
  let state, saves, parked, slot, date, drag, finishTimer;
   
  function fresh(level,theme) {
    if (themes) {
      const words=state?.round.map(c=>c.answer.join('')) || [];
      const earlier=slot && slot.theme===theme && slot.level===level ? slot.previous || [] : [];
      const previous=[...earlier.filter(w=>!words.includes(w)),...words];
      return {version:2,level,seed:crypto.getRandomValues(new Uint32Array(1))[0],theme,previous,avoidLast:true,moves:[]};
    }
    const seen=new Set(state?.round.map(c=>c.answer.join('')));
    const again=seed=>Scramble.start(data,{level,seed}).round.filter(c=>seen.has(c.answer.join(''))).length;
    const [[,seed]]=[...crypto.getRandomValues(new Uint32Array(60))].map(n=>[again(n),n]).sort((a,b)=>a[0]-b[0]);
    return {level,seed,moves:[]};
  }
  try {
    const saved=JSON.parse(Soli.store.getItem(key));
    if (known(saved)) saves=saved;
  } catch {}
  if (themes && (location.hash.startsWith('#room=') || wordVersion(Soli.dealDate())===1 && location.search.includes('daily') ||
      saves && (!saves.regular.version || saves.daily && !saves.daily.version && saves.daily.date===Soli.dealDate()))) {
    await fetch(data.legacy).then(r=>r.json()).then(legacy=>Object.assign(data,legacy)).catch(()=>{
       
      if (saves && !saves.regular.version) { parked=saves.regular; saves.regular=fresh(1); }
    });
  }
  saves?? (saves ={regular:fresh(1)});
  const chooser=themes && wordThemes({...themes,first:data.mixed},$('sc-theme'),index=>newGame(+opt.value,index));
  const packs=new Map();
  const save=()=>{ try { Soli.store.setItem(key,JSON.stringify(parked ? {...saves,regular:parked} : saves)); } catch {} };
   
  const mark=round=>[...round.map(c=>c.answer.join('')).join(' ')].reduce((n,c)=>Math.imul(n,31)+c.codePointAt(0)|0,7);
  function load(slot) {
    let source=data;
    if (!slot.version && slot.date && data.seasons) {
      const now=nearby(new Date(slot.date+'T12:00:00'));
      source={...data,levels:data.levels.map(ids=>ids.filter(i=>{
        const season=data.seasons[data.cards[i].theme];
        return !season || now.includes(season);
      }))};
    }
    const s=Scramble.start(source,{...slot,pack:packs.get(slot.theme)}), words=mark(s.round);
    if (slot.words!==words) { slot.words=words; slot.moves=[]; }
    for (const m of slot.moves) engine.play(s,m);
    return s;
  }
  const running=slot=>slot.moves.length && (slot.version===2?!slot.done:!load(slot).result);
  const challenge=Soli.challenge(t,null,()=>({
    started:slot?.moves.length, resume:date && running(saves.regular)?()=>open(false):null
  }));
  const card=()=>state.round[state.index];
  const settled=()=>state.results.length>state.index;
  const available=()=>state && !state.result && !board.inert && (!Friends.active || Friends.mine);
  function open(daily) {
    const id=++pending;
    if (themes && daily && !data.cards && (wordVersion(Soli.dealDate())===1 || saves.daily?.date===Soli.dealDate() && !saves.daily.version)) {
      return fetch(data.legacy).then(r=>r.json()).then(legacy=>{
        Object.assign(data,legacy);
        if (id===pending && !Friends.active) open(true);
      },()=>{ if (!state && id===pending) open(false); });
    }
    EndShow.reset();
    const day=daily?Soli.dealDate():'';
    if (daily && saves.daily?.date!==day) saves.daily={date:day,...Scramble.daily(day),...(themes && wordVersion(day)===2?{version:2,theme:1+((Date.parse(day)/86400000)%themes.playable.length+themes.playable.length)%themes.playable.length}:{}),moves:[]};
    const target=daily?saves.daily:saves.regular;
    if (target.theme && !packs.has(target.theme)) return fetchPack(target.theme,()=>open(daily));
    date=day;
    slot=target;
    Soli.round?.(slot.moves.some(m => !whole(m) || m > Scramble.HINT));
    state=load(slot);
    options.level=opt.value=saves.regular.level;
    $('day').setAttribute('aria-pressed',String(daily));
    const url=new URL(location.href);
    if (url.searchParams.has('daily')!==daily) {
      if (daily) url.searchParams.set('daily',''); else url.searchParams.delete('daily');
      history.replaceState(history.state,'',url);
    }
    challenge(date);
    render();
    save();
  }
  let pending=0;
  async function fetchPack(index,ready) {
    const id=++pending;
    try {
      const pack=await chooser.get(index);
      if (id!==pending || Friends.active) return;
      packs.set(index,pack);
    } catch {
      if (!state && id===pending) {
        if (saves.regular.theme===index) { parked=saves.regular; saves.regular=fresh(1); }
        open(false);
      }
      return;
    }
    ready();
  }
  function newGame(level,theme) {
    pending++;
     
    if (theme==null && date && level===saves.regular.level && running(saves.regular)) return open(false);
    const next=()=>{
      const index=theme==null?saves.regular.theme:1+themes.playable.indexOf(theme);
      const begin=()=>{ parked=null; saves.regular=fresh(level,index); open(false); };
      if (index && !packs.has(index)) fetchPack(index,begin);
      else begin();
    };
    if (running(saves.regular)) Soli.confirmNew(t,next,'',()=>{ opt.value=saves.regular.level; dispatchEvent(new Event('resize')); });
    else next();
  }
  function move(m) {
    if (!available()) return;
    Soli.played(whole(m) && m<=Scramble.HINT);
    if (Friends.active) {
       
      const help=whole(m) && m<=Scramble.HINT;
      if (!whole(m) || m<0 && !help) return Friends.play(m);
      if (!engine.play(state,m)) return;
      if (settled()) return Friends.play([...state.slots]);
      if (help) Friends.play(m);
      return render(true);
    }
    if (!engine.play(state,m)) return;
    slot.moves.push(m);
    if (slot.version) slot.done=!!state.result;
    save();
    render(m!==-3);
  }
  function tile(id,to) {
    const piece=document.createElement('button');
    if (to!=null) piece.dataset.to=to;
    if (id<0) {
      piece.className='sc-hole'; piece.tabIndex=-1;
      if (to==null) piece.setAttribute('aria-hidden','true');
      else piece.setAttribute('aria-label',String(to+1));
    } else {
      piece.dataset.id=id;
      piece.textContent=card().tiles[id];
      if (to!=null && state.fixed.includes(to)) piece.className='sc-fixed';
      piece.disabled=settled() || piece.className==='sc-fixed';
      piece.onclick=()=>{
        const dest=to==null?state.slots.indexOf(-1):-1;
        if (to!=null || dest>=0) move(id*16+dest+1);
      };
    }
    return piece;
  }
  function sign(ok) {
    const e=document.createElement('span');
    e.textContent=ok?'✓':'×';
    e.setAttribute('role','img');
    e.setAttribute('aria-label',ok?t.found:t.missed);
    return e;
  }
   
  function review() {
    const n=state.results.filter(Boolean).length, missed=state.results.length-n;
    $('sc-review').replaceChildren(...(Friends.active?seats:[]).map((name,i)=>{
      const head=document.createElement('h3'), count=document.createElement('b');
      count.textContent=state.score[i];
      head.append(name,count);
      return head;
    }),...state.results.map((ok,i)=>{
      const row=document.createElement('div'), word=document.createElement('bdi');
      row.className=ok?'sc-yes':'sc-no';
      word.textContent=state.round[i].answer.join('')+(state.round[i].form?' ('+state.round[i].form+')':'');
      row.append(sign(ok),word);
      return row;
    }));
    if (Friends.active) return;
    const line=[n && t.foundTotal+'\u00a0'+n,missed && t.missedTotal+'\u00a0'+missed].filter(Boolean).join(' · ');
    $('endh').textContent=line; Soli.dots($('endh'));
    Soli.told?.(!missed);
    EndShow.review(t,line,{inline:true,plain:true,short:true});
  }
  function render(animate=false) {
    clearTimeout(finishTimer);
    const {index,results}=state, {tiles,theme}=card(), done=!!state.result;
    if (done && date && !Friends.active && !state.marked) {
      Soli.finish('scramble',date);
      state.marked=true;
    }
    const old=new Map();
    if (animate && !matchMedia('(prefers-reduced-motion: reduce)').matches)
      for (const b of board.querySelectorAll('[data-id]')) old.set(b.dataset.id,b.getBoundingClientRect());
    input.value=settled()?'':state.slots.map(id=>tiles[id]??'').join('');
    $('hint').disabled=done || settled() || !!state.fixed.length || Friends.active && !Friends.mine;
     
    const last=done && old.size && !Friends.active;
    $('sc-play').hidden=done && !last;
    $('sc-review').hidden=!done || last;
    const label=card().hint?themes.names[theme]:data.themes[theme];
    if (chooser && !Friends.active) chooser.show(slot?.theme?theme:-1,slot?.theme?label:t.name);
    if (done && !last) return review();
    $('sc-review').replaceChildren();
    if (last) finishTimer=setTimeout(()=>render(),900);
    board.style.setProperty('--count',tiles.length);
    $('sc-clue').textContent=card().hint && state.fixed.length?card().hint:label;
    $('sc-clue').classList.toggle('sc-hint',!!card().hint && !!state.fixed.length);
    $('sc-progress').replaceChildren(...state.round.map((_,i)=>{
      const step=i<results.length?sign(results[i]):document.createElement('span');
      if (i>=results.length) step.textContent=i+1;
      step.className=i<results.length?(results[i]?'sc-yes':'sc-no'):i===index?'sc-current':'';
      return step;
    }));
    slots.replaceChildren(...state.slots.map((id,i)=>tile(id,i)));
    bank.replaceChildren(...tiles.map((_,i)=>tile(state.slots.includes(i)?-1:i)));
    $('sc-actions').hidden=settled();
    $('sc-next').hidden=!settled() || done;
     
    const said=settled()?[results[index]?'✓ '+t.right:'× '+t.solution,card().answer.join('')]:[state.slots.includes(-1)?'':t.wrong];
    feedback.replaceChildren(...said.map((text,i)=>Object.assign(document.createElement('span'),{textContent:text,className:i?'spoken-only':''})));
    if (old.size) for (const b of board.querySelectorAll('[data-id]')) {
      const a=old.get(b.dataset.id), z=b.getBoundingClientRect();
      if (a && (a.x!==z.x || a.y!==z.y))
        b.animate([{translate:(a.x-z.x)+'px '+(a.y-z.y)+'px'},{translate:'0 0'}],{duration:150,easing:'ease-out'});
    }
  }

  board.onpointerdown=e=>{
    const b=e.target.closest('button[data-id]');
    if (!b || b.disabled || e.button!==0 || !e.isPrimary || !available()) return;
    drag={b,x:e.clientX,y:e.clientY,id:e.pointerId};
    b.setPointerCapture(e.pointerId);
  };
  board.onpointermove=e=>{
    if (drag?.id!==e.pointerId) return;
    const {b,x,y}=drag, dx=e.clientX-x, dy=e.clientY-y;
    if (!drag.active && Math.hypot(dx,dy)<7) return;
    drag.active=true;
    Soli.liftPiece(b,dx,dy,e);
    b.classList.add('sc-drag');
  };
  board.onpointerup=board.onpointercancel=e=>{
    if (drag?.id!==e.pointerId) return;
    if (e.type==='pointerup') board.onpointermove(e);
    const {b,active}=drag;
    drag=null;
    if (!active || !b.isConnected) return;
    b.onclick=null;
     
    let target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-to],#sc-bank');
    if (!target) target=Soli.nearDrop(e,slots.children);
    if (target && e.type==='pointerup') move(+b.dataset.id*16+(target===bank?0:+target.dataset.to+1));
    if (b.isConnected) render(true);
  };
   
  input.onfocus=()=>input.select();
  $('sc-form').onsubmit=e=>{
    e.preventDefault();
    if (settled() || !available()) return;
    if (!Scramble.accepts(card(),input.value,lang)) {
      feedback.textContent=t.wrong;
      input.select();
      return;
    }
    const ids=card().tiles.map((_,i)=>i);
    move(card().answer.map(c=>ids.splice(ids.findIndex(i=>card().tiles[i]===c),1)[0]));
     
     
    if (settled() && !state.result) $('sc-next').focus({preventScroll:true});
  };
  document.addEventListener('keydown',e=>{
    if (!available() || e.ctrlKey || e.metaKey || e.altKey || e.isComposing ||
        document.querySelector('dialog[open]') || e.target.closest('input,select,textarea,[contenteditable]')) return;
    if (settled()) {
      if (e.key==='Enter' && e.target===document.body) { e.preventDefault(); move(-3); }
    } else if (e.key==='Backspace') {
      e.preventDefault();
      const last=state.slots.map((id,i)=>id>=0 && !state.fixed.includes(i)).lastIndexOf(true);
      if (last>=0) move(state.slots[last]*16);
    } else if (e.key.length===1 && /\p{L}/u.test(e.key)) {
      e.preventDefault();
      input.focus({preventScroll:true});
      input.setRangeText(e.key,input.selectionStart,input.selectionEnd,'end');
    }
  });
  $('sc-skip').onclick=()=>move(-2);
  $('sc-next').onclick=e=>{
    move(-3);
    if (e.detail===0 && available() && !settled()) input.focus({preventScroll:true});
  };
  $('hint').onclick=()=>move(Scramble.hint(state));
  $('day').onclick=()=>open(date!==Soli.dealDate());
  $('new').onclick=$('endgo').onclick=opt.onchange=()=>newGame(+opt.value);

   
  const sheets=$('sc-sheets');
  addEventListener('beforeprint',()=>{
    sheets.replaceChildren();
    if (!state || Friends.active) return;
    for (const answers of [false,true]) {
      const page=document.createElement('section'), heading=document.createElement('h2');
      heading.textContent=answers?t.solution:t.name;
      page.append(heading);
      for (const [i,c] of state.round.entries()) {
        const line=document.createElement('div');
        for (const text of [i+1,c.hint?themes.names[c.theme]:data.themes[c.theme],c.tiles.join(' '),answers?c.answer.join(''):'']) {
          const part=document.createElement('span'); part.textContent=text; line.append(part);
        }
        page.append(line);
      }
      sheets.append(page);
    }
  });
  addEventListener('afterprint',()=>sheets.replaceChildren());
  if ($('sc-print')) $('sc-print').onclick=()=>window.print();
   
  let seed;
  Friends.mount(engine,options,(s,r)=>{
    pending++;
    const same=seed===r.options.seed && state?.index===s.index && !settled() && s.results.length===s.index;
    if (same) { s.slots=state.slots; s.fixed=state.fixed; }
    const animate=seed===r.options.seed && state?.index===s.index && board.hasAttribute('data-friend');
    seed=r.options.seed;
    challenge('');
    state=s;
    opt.value=r.options.level;
    render(animate);
  },()=>'',seats);
  Friends.solo(()=>open(new URLSearchParams(location.search).has('daily')));
})();
