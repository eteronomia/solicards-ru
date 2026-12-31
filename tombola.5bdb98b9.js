 
const Caller = (() => {
  function squares(list,called,progress,label=String) {
    const seen=new Set(called);
    return list.map(n=>{
      const hit=seen.has(n), mark=hit?(n===called.at(-1)?'tb-hit tb-last':'tb-hit'):'';
      return `<span class="${mark}"${hit?' aria-label="'+label(n)+' · '+progress+'"':''}>${n?label(n):''}</span>`;
    }).join('');
  }
  function board(kind,called,caption) {
    const values=Array.from({length:kind},(_,i)=>i+1);
    if(kind===90)return squares(values,called,caption);
     
    const cols=values.map((_,i)=>Math.floor(i%15/3)*15+Math.floor(i/15)*3+i%3+1);
    return [...'BINGO'].map(c=>'<b>'+c+'</b>').join('')+squares(cols,called,caption);
  }
   
   
   
  function voice(lang,changed,own=false) {
    const synth=window.speechSynthesis, want={pt:'pt-br',zh:'zh-cn'}[lang]||lang.toLowerCase();
    let on=false, speaking, channel;
    function ready() {
      try {
        if (!window.SpeechSynthesisUtterance) return;
        const code=v=>v.lang.toLowerCase().replace('_','-');
        const rank=v=>(v.localService?4:0)+(code(v)===want?2:0)+(v.default?1:0);
         
        return synth.getVoices().filter(v=>(!own || v.localService) && code(v)!=='zh-hk' &&
          code(v).split('-')[0]===want.split('-')[0]).sort((a,b)=>rank(b)-rank(a))[0];
      } catch {}
    }
    function silence() {
      if (!speaking) return;
      speaking=null;
      try { synth.cancel(); } catch {}
    }
    function off() {
      silence();
      if (on) { on=false; changed(); }
    }
    function say(text) {
      if (!on || document.hidden || !text) return;
      silence();
      const chosen=ready();
      if (!chosen) return off();
      try {
        const words=speaking=new SpeechSynthesisUtterance(text);
        words.lang=chosen.lang;
        words.voice=chosen;
        words.onend=()=>{ if (speaking===words) speaking=null; };
        words.onerror=()=>{ if (speaking===words) off(); };
        synth.speak(words);
      } catch { off(); }
    }
    try {
      channel=new BroadcastChannel('solicards-voice');
      channel.onmessage=off;
    } catch {}
    synth?.addEventListener?.('voiceschanged',()=>{
      if (!ready()) off();
      changed(true);
    });
    addEventListener('pagehide',off);
    document.addEventListener('visibilitychange',()=>{ if (document.hidden) off(); });
    return {ready,say,silence,off,start() { channel?.postMessage('on'); on=true; },get on(){return on;}};
  }
  function start(draw,seconds=5) {
    return setInterval(draw,seconds*1000);
  }
  return {board,squares,voice,start};
})();
if(typeof module!=='undefined') module.exports=Caller;
 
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
 
const Tombola = (() => {
  const range = n => Array.from({length:n}, (_,i) => i);
  const numbers = range(90).map(i => i+1);
  function strip(seed) {
     
    function shuffle(a) {
      for (let i=a.length-1; i>0; i--) {
        seed = (Math.imul(seed,1664525)+1013904223) >>> 0;
        const j = Math.floor(seed / 4294967296 * (i+1));
        [a[i],a[j]] = [a[j],a[i]];
      }
      return a;
    }
    const columns = range(9).map(() => []);
    for (const n of numbers) columns[Math.min(8,Math.floor(n/10))].push(n);
    const cards = range(6).map(() => Array(27).fill(0));
    const size = cards.map(() => 0), rows = cards.map(() => [0,0,0]);
     
     
    for (const c of shuffle(range(9))) {
      const pool = shuffle(columns[c]);
      const order = shuffle(range(6)).sort((a,b) => size[a]-size[b]);
      const extra = pool.length-6;
      for (const [k,i] of order.entries()) {
        const count = k<extra ? 2 : 1;
        size[i] += count;
        const values = pool.splice(0,count).sort((a,b) => a-b);
        const places = shuffle(range(3)).sort((a,b) => rows[i][a]-rows[i][b]).slice(0,count).sort();
        places.forEach((y,j) => { rows[i][y]++; cards[i][y*9+c] = values[j]; });
      }
    }
    return cards;
  }
  function deal(r,seat) {
    const cards = [];
    for (let i=0; i<r.counts[seat]; i+=6) {
      cards.push(...strip(r.seed + Math.imul(seat,0x9e3779b9) + Math.imul(i/6,0x85ebca6b)));
    }
    return cards.slice(0,r.counts[seat]);
  }
  function start(tr=false,count=0,tambola=false) {
    return {game:'tombola',tr,tambola,seed:crypto.getRandomValues(new Uint32Array(1))[0],counts:[count],called:[],wins:[]};
  }
   
  function score(card,called,tr) {
    const rows = [0,1,2].map(y => card.slice(9*y,9*y+9).filter(n => n && called.has(n)));
    const full = rows.filter(row => row.length===5);
    const best = rows.reduce((a,b) => b.length>a.length ? b : a);
    return tr ? full.map((_,i) => full.slice(0,i+1).flat())
      : [2,3,4,5].filter(n => best.length>=n).map(n => best.slice(0,n)).concat(full.length===3 ? [full.flat()] : []);
  }
  function over(r) { return r.called.length===90 || r.wins.length===(r.tr ? 3 : 5); }
   
   
  function award(r,called,n) {
    const awards = [];
    for (const win of r.wins) awards[win.stage] = win;
    r.counts.forEach((_,seat) => deal(r,seat).forEach((card,index) => {
      if (!card.includes(n)) return;
      const hits = card.filter(k => called.has(k));
      const line = Math.floor(card.indexOf(n)/9);
      const row = card.slice(line*9,line*9+9).filter(k => called.has(k));
      function record(stage,numbers) {
        const win = awards[stage] ?? (awards[stage] = {stage,at:r.called.length,winners:[]});
        if (win.at===r.called.length) win.winners.push({seat,index,hits:numbers});
      }
      if (hits.length===5) record(0,hits);
      if (row.length===5) record(line+1,row);
      if (hits.length===15) record(4,hits);
    }));
    r.wins.push(...awards.filter(win => win.at===r.called.length));
  }
  function draw(r,random=Math.random) {
    if (over(r)) return false;
    const called = new Set(r.called), left = numbers.filter(n => !called.has(n));
    const n = left[Math.floor(random()*left.length)];
    called.add(n);
    r.called.push(n);
    if (r.tambola) {
      award(r,called,n);
      return true;
    }
    const stage = r.wins.length;
    r.counts.forEach((_,seat) => deal(r,seat).forEach((card,index) => {
      if (!card.includes(n)) return;
      const hits = score(card,called,r.tr)[stage];
      if (!hits) return;
      r.wins[stage] ?? (r.wins[stage] = {at:r.called.length, winners:[]});
      r.wins[stage].winners.push({seat,index,hits});
    }));
    return true;
  }
  return {numbers,start,strip,deal,score,draw,over};
})();
if (typeof module!=='undefined') module.exports=Tombola;
(() => {
  const T=Tombola, $=id=>document.getElementById(id);
  const {t}=JSON.parse($('cfg').textContent), lang=document.documentElement.lang;
  const board=$('board'), box=$('tb-box'), paper=$('tb-paper');
  Soli.watchStatus(board);
  const local='tombola-'+lang, storage=!document.body.classList.contains('embed');
  const read=k=>{ try { if (storage) return JSON.parse(sessionStorage.getItem(k)); } catch {} };
  const save=(k,v)=>{ try { if (storage) sessionStorage.setItem(k,JSON.stringify(v)); } catch {} };
  function roomKey(id,value) {
    if (!storage) return;
    const group='solicards-tombola', ref=id;
    try {
      const seats=JSON.parse(Soli.store.getItem(group)||'{}'), now=Date.now();
      let changed=false;
      for (const k of Object.keys(seats)) if (!(seats[k]?.until>now)) { delete seats[k]; changed=true; }
      if (value) seats[ref]={key:value,until:now+48*3600000};
      if (changed || value!==undefined) {
        Soli.store.setItem(group,JSON.stringify(seats));
        Soli.expireSeats?.(group);
      }
      if (value===undefined) {
        const old=read('tb-'+id);
        if (old) sessionStorage.removeItem('tb-'+id);
        return seats[ref]?.key ?? old;
      }
      return seats[ref]?.key;
    } catch {}
  }
  function restore() {
    const saved=read(local), tr=lang==='tr', tambola=lang==='en';
    if (saved?.game==='tombola' && saved.tr===tr && Number.isInteger(saved.seed) &&
        Array.isArray(saved.counts) && saved.counts.length===1 && Number.isSafeInteger(saved.counts[0]) && saved.counts[0]>=0 &&
        Array.isArray(saved.called) && saved.called.every(n=>T.numbers.includes(n)) && new Set(saved.called).size===saved.called.length &&
        Array.isArray(saved.wins) && saved.wins.length<=(tr?3:5) && saved.wins.every(win=>
          Array.isArray(win?.winners) && win.winners.every(w=>w?.seat===0 && Number.isInteger(w.index) &&
            w.index>=0 && w.index<saved.counts[0] && Array.isArray(w.hits)))) {
       
      if (tambola && !saved.tambola) {
        const calls=saved.called;
        Object.assign(saved,{tambola,called:[],wins:[]});
        for (const n of calls) T.draw(saved,()=> {
          const left=T.numbers.filter(k=>!saved.called.includes(k));
          return (left.indexOf(n)+.5)/left.length;
        });
      }
      return saved;
    }
    return T.start(tr,0,tambola);
  }
  let r=restore(), seat=0, cards=false, results=false, sheets=1, tickets=6;
  Soli.round?.(r.called.length);
  let code='', socket, retry, online=[], pending=false, lastDraw, auto, printing=false;
  const action=(id,label,attrs='')=>`<button type="button" id="tb-${id}" ${attrs}>${label}</button>`;
  const pressed=b=>`aria-pressed="${!!b}"`;
  const disabled=b=>b?'disabled':'';
  const stages=()=>r.tambola?t.tambola:r.tr?t.turkish:t.stages;
  const name=n=>(r.tambola?t.calls?.[n]:t.smorfia?.[n-1]) || '';
  const count=()=>r.counts[seat];
  const limit=()=>code ? seat ? 12 : 120 : Infinity;
  const label=(s,i)=>`${s?t.player+' '+s+' · ':''}${t.card} ${i+1}`;
  const latest=()=>r.called.at(-1);
  function squares(list,blank=false) {
    return Caller.squares(list,blank?[]:r.called,t.progress);
  }
  function ticket(card,i,s,blank=false) {
    const total=card.filter(n=>r.called.includes(n)).length;
    return `<div class="tb-ticket" data-color="${r.tr?i%3+1:0}">
      <div class="tb-caption">${label(s,i)} <span>${blank?(r.tambola?'Tambola':r.tr?'Tombala':'Tombola'):total+' / 15'}</span></div>
      <div class="tb-grid">${squares(card,blank)}</div></div>`;
  }
  function winners(summary) {
    return r.wins.map(({at,winners,stage},i)=>{
      const list=winners.map(w=>label(w.seat,w.index)+(summary?`<small>${w.hits.join(' · ')}</small>`:'')).join(summary?'':' / ');
      return `<div><b>${stages()[stage??i]} · ${r.called[at-1]}</b><span>${list}</span></div>`;
    }).join('');
  }
  function stop() { clearInterval(auto); auto=0; }
   
  const speaker=Caller.voice(lang,list=>{ if (list) render(); else $('tb-voice')?.setAttribute('aria-pressed','false'); });
  const voice=()=>latest() && speaker.say(latest()+' '+name(latest()));
  function render(fresh=false) {
    const end=T.over(r), n=latest(), lastWin=r.wins.at(-1), done=end && lastWin;
    if (end) stop();
    if (fresh) { shown=performance.now(); Soli.played(); voice(); }
    if (end) Soli.told?.(!!code && done && lastWin.winners.some(w=>w.seat===seat));
    const history=r.called.slice(-5,-1).reverse();
    const focus=document.activeElement?.id;
    const voiceButton=speaker.ready() ? action('voice',t.sound,pressed(speaker.on)) : '';
    const announcement=r.wins.map(({at,winners,stage},i)=> !end && at===r.called.length ?
      `<div class="tb-news" data-spoken>${stages()[stage??i]} · ${winners.map(w=>label(w.seat,w.index)).join(' / ')}</div>` : '').join('');
    const invite=code ? `<div class="tb-row tb-link"><span>${t.code} <b id="tb-number">${code}</b></span>
      <span>${seat ? t.player+' '+seat : t.phones+' · '+online.slice(1).filter(Boolean).length}</span>
      ${!seat && !n?action('share',t.share):''}</div>` : '';
    const chip=`<div class="tb-recent" data-spoken aria-atomic="true">
      <div class="tb-disc${fresh?' tb-fresh':''}">${n||'✶'}</div>
      <div class="tb-info"><div class="tb-name">${!n?(seat?t.wait:t.start):name(n)||t.progress+' · '+r.called.length+' / 90'}</div>
      <div class="tb-previous" aria-label="${t.last}">${history.map(k=>`<b title="${name(k)}">${k}</b>`).join('') || (n?t.last:t.progress+' · 0 / 90')}</div></div></div>`;
    const controls=`<div class="tb-row tb-controls">${end?(results && !seat?action('again',t.again):'')+action('result',results?t.back:t.result):seat?
      (online[0]?'':`<span>${t.offline}</span>`) :
      action('draw',t.draw,disabled(auto))+action('auto',auto?'Ⅱ '+t.pause:'▷ '+t.auto,pressed(auto))}${voiceButton}</div>`;
    let surface='';
    if (results) {
      surface=`<div class="tb-summary"><h2>${t.result}</h2><div class="tb-log">${winners(true)||t.done}</div></div>`;
    } else {
      if (done) surface=`<div class="tb-finish" data-spoken><strong>${stages().at(-1)}!</strong> ${t.full}</div>`+
        lastWin.winners.map(w=>ticket(T.deal(r,w.seat)[w.index],w.index,w.seat)).join('');
      else if (end) surface=`<strong>${t.done}</strong>`;
      const adjust=cards && !n ? action('less','−',`aria-label="${t.less}" ${disabled(count()<=(seat?1:0))}`)+
        action('add','+ '+t.add,disabled(count()>=limit())) : '';
      surface+=announcement+`<div class="tb-row tb-tabs">${action('board',t.board,pressed(!cards))}${action('cards',t.cards+' · '+count(),pressed(cards)+' '+disabled(n && !count()))}
        ${adjust||(name(n)?`<span>${r.called.length} / 90</span>`:'')}</div>`;
      if (cards) surface+=T.deal(r,seat).map((card,i)=>
        done && lastWin.winners.some(w=>w.seat===seat && w.index===i)?'':ticket(card,i,seat)).join('');
      else surface+=`<div class="tb-grid tb-board">${squares(T.numbers)}</div>`;
    }
    const log=!results && r.wins.length?`<div class="tb-log" data-spoken>${winners(false)}</div>`:'';
    board.innerHTML=invite+`<div class="tb-layout"><div class="tb-call">${chip}${controls}${log}</div><div class="tb-main">${surface}</div></div>`;
    board.dataset.tr=r.tr;
    if (!end || results) EndShow.stop();
    else if (fresh && done && lastWin.winners.some(w=>w.seat===seat))
      EndShow.rest(()=>$('tb-result').click());
    $('new').textContent=seat?t.leave:t.neu;
    $('tb-print').hidden=!!seat;
    $('tb-room').disabled=!!n && !code;
    if (focus && board.contains($(focus))) $(focus).focus({preventScroll:true});
    if (fresh && end) {
      box.close();
      board.scrollIntoView({block:'start'});
    }
  }
   
  let shown=-Infinity;
  function change(kind,n) {
    if (pending) return;
    if (code) {
      if (socket?.readyState!==1) return;
      pending=true;
      if (kind==='draw') lastDraw={seed:r.seed,turn:r.called.length};
      watch(socket,7000);
      socket.send(JSON.stringify({kind,n,turn:r.called.length,seed:r.seed}));
      return;
    }
    if (kind==='again') {
      shown=-Infinity;
      Soli.round?.();
      r=T.start(lang==='tr',count(),lang==='en');
      results=false;
    } else if (kind==='count') r.counts[0]=n;
    else if (!T.draw(r)) return;
    save(local,r);
    render(kind==='draw');
  }
  function dialog(title,content) {
    stop();
    render();
    box.innerHTML=`<div class="tb-row"><h2 id="tb-title">${title}</h2>${action('dismiss','×',`aria-label="${t.close}"`)}</div>${content}`;
    if (!box.open) box.showModal();
  }
  function rooms() {
    if (code) return dialog(t.code+' '+code,`<p>${t.phones} · ${online.slice(1).filter(Boolean).length}</p><div class="tb-row">
      ${latest()?'':action('share',t.share)}${action('leave',t.leave)}</div>`);
    dialog(t.room,`<p>${t.before}</p>${action('host',t.host,disabled(count()>120))}
      <form id="tb-join"><label for="tb-code">${t.seat}</label><div class="tb-row">
      <input id="tb-code" required inputmode="numeric" pattern="[1-9][0-9]{6}" maxlength="7" placeholder="${t.code}"><button>${t.join}</button></div></form>`);
    $('tb-join').onsubmit=e=>{e.preventDefault(); connect($('tb-code').value);};
  }
  const link=id=>location.origin+location.pathname.replace(/^\/embed\//,'/')+'#room='+id;
  let deadline, idle, joining=false;
  function watch(ws,ms=8000) {
    clearTimeout(idle);
    clearTimeout(deadline);
    deadline=setTimeout(()=>ws.onclose({code:1006}),ms);
  }
  function checkIdle(ws) {
    clearTimeout(idle);
    idle=setTimeout(()=>{
      if (socket!==ws || pending) return;
      if (document.hidden) return checkIdle(ws);
      watch(ws,7000);
      if (ws.readyState===1) ws.send('ping');
    },25000);
  }
  function disconnect() {
    joining=false;
    speaker.off();
    stop();
    clearTimeout(retry);
    clearTimeout(idle);
    clearTimeout(deadline);
    const old=socket;
    socket=null;
    old?.close();
    pending=false; lastDraw=null;
    if (code) history.replaceState(null,'',location.pathname+location.search);
    code='';
    online=[];
    seat=0;
    results=cards=false;
    r=restore();
    render();
  }
  async function host() {
    dialog(t.connecting,'');
    const title=$('tb-title');
    const current=()=>box.open && $('tb-title')===title;
    try {
      let response;
      for (let attempt=0;attempt<3;attempt++) {
        response=await fetch('/api/room/tombola',{method:'POST',headers:{'Content-Type':'application/json'},
          signal:Soli.roomTimeout(7000),body:JSON.stringify({tr:r.tr,tambola:r.tambola,count:count(),seed:r.seed})});
        if (!current()) return;
        if (response.status!==409) break;
      }
      if (!response?.ok || !response.headers.get('content-type')?.includes('application/json')) throw Error();
      const {id,key}=await response.json();
      if (!/^[1-9]\d{6}$/.test(id) || !key) throw Error();
      if (current()) connect(id,key);
    } catch { if (current()) dialog(t.unavailable,''); }
  }
  function connect(id,key=roomKey(id)||['tombola',Soli.newSeatKey()],attempt=0) {
     
    if (!attempt) roomKey(id,key);
    joining=true;
    resumeKey=key;
    code=id;
    dialog(t.connecting,'');
    let first=true;
    let ws;
    try { ws=socket=new WebSocket(location.origin.replace(/^http/,'ws')+'/api/room/'+id,key); }
    catch { disconnect(); dialog(t.unavailable,''); return; }
    watch(ws);
    ws.onmessage=e=>{
      if (socket!==ws) return;
      if (e.data==='pong' && pending) return;
      clearTimeout(deadline);
      checkIdle(ws);
      if (e.data==='pong') return;
      let msg;
      try { msg=JSON.parse(e.data); } catch {}
      if (msg?.r?.game!=='tombola' || !Array.isArray(msg.r.called) || !Array.isArray(msg.r.counts) ||
          !Array.isArray(msg.r.wins) || !Array.isArray(msg.here)) {
        disconnect(); dialog(t.unavailable,''); return;
      }
       
      const repeat=first && !msg.seat && lastDraw?.seed===msg.r.seed && lastDraw?.turn===msg.r.called.length;
      lastDraw=null;
      const fresh=!first && r.seed===msg.r.seed && r.called.length<msg.r.called.length;
      if (r.seed!==msg.r.seed) { shown=-Infinity; results=false; if (printing) closePaper(); }
      resumeKey=key=msg.key;
      roomKey(id,key);
      if (first) {
        first=joining=false;
        attempt=0;
        history.replaceState(null,'','#room='+id);
        cards=!!msg.seat && !!msg.r.counts[msg.seat];
        box.close();
      }
      pending=false;
      online=msg.here;
      seat=msg.seat;
      r=msg.r;
      if (printing && latest()) closePaper();
      render(fresh);
      if (repeat) change('draw');
    };
    ws.onclose=e=>{
      if (socket!==ws) return;
      clearTimeout(deadline);
      clearTimeout(idle);
      socket=null;
      ws.close();
      pending=false;
      if (![4001,4004,4008].includes(e.code) && (attempt<4 || !Array.isArray(key))) {
        joining=true;  
        dialog(t.connecting,'');
        retry=setTimeout(()=>connect(id,key,attempt+1),1000*Math.min(5,attempt+1));
      } else {
        disconnect();
        dialog(t.unavailable,'');
      }
    };
  }
  function ticketSheets(total) {
    const all=T.deal({...r,counts:{[seat]:total}},seat);
    return Array.from({length:Math.ceil(total/6)},(_,i)=>`<div class="tb-sheet">${all.slice(i*6,i*6+6).map((card,j)=>ticket(card,i*6+j,seat,true)).join('')}</div>`).join('');
  }
  function preview() {
    stop();
    printing=true;
    document.body.classList.add('tb-printing');
    const use=!seat && !latest();
    const buttons=[use?action('use',t.use):'',action('pdf',t.print)];
    if (r.tambola) buttons.reverse();
    const quantity=r.tambola ?
      `<label class="tb-row">${t.cards} <input id="tb-quantity" type="number" inputmode="numeric" min="1" max="${Math.max(120,count())}" required value="${tickets}"></label>
      <label class="tb-row"><input id="tb-extra" type="checkbox">${t.cut}</label>` :
      `<div class="tb-row">${t.sheets} ${action('minus','−',`aria-label="${t.less}" ${disabled(sheets===1)}`)}${sheets}${action('plus','+',`aria-label="${t.add}" ${disabled(sheets*6>=limit())}`)}</div>`;
    paper.innerHTML=`<div class="tb-settings"><h2>${t.preview}</h2>
      ${quantity}
      ${use?`<p>${t.paper}</p>`:''}<div class="tb-row">${action('return',t.close)}${buttons.join('')}</div></div>`+
      ticketSheets(r.tambola?tickets:sheets*6)+
      `<div class="tb-sheet tb-cut"><h2>${t.cut}</h2><div>${squares(T.numbers,true)}</div></div>`;
    if (r.tambola) {
      const input=$('tb-quantity'), extra=$('tb-extra'), cut=paper.querySelector('.tb-cut');
      cut.hidden=true;
      extra.onchange=()=>{cut.hidden=!extra.checked;};
      input.onfocus=()=>input.select();
      input.onchange=()=>input.reportValidity();
      input.oninput=()=>{
        const valid=input.validity.valid;
        $('tb-pdf').disabled=!valid;
        if (use) $('tb-use').disabled=!valid;
        for (const sheet of paper.querySelectorAll('.tb-sheet:not(.tb-cut)')) sheet.remove();
        if (!valid) return;
        tickets=input.valueAsNumber;
        cut.insertAdjacentHTML('beforebegin',ticketSheets(tickets));
      };
    }
    paper.scrollIntoView({block:'start'});
  }
  function closePaper() {
    printing=false;
    document.body.classList.remove('tb-printing');
    paper.replaceChildren();
    render();
    window.scrollTo(0,0);
  }
  const handlers={
    draw:()=>{ if (performance.now()-shown>=500) change('draw'); },
    auto:()=>{
      if (auto) stop();
      else { auto=Caller.start(()=>change('draw')); change('draw'); }
      render();
    },
    voice:()=>{
      if (speaker.on) speaker.off();
      else if (speaker.ready()) { speaker.start(); voice(); }
      render();
    },
    board:()=>{cards=false;render();},
    cards:()=>{cards=true; if (!count() && !latest()) change('count',1); else render();},
    add:()=>change('count',count()+1),
    less:()=>{if(count()===1) cards=false; change('count',count()-1);},
    result:()=>{results=!results;render();board.scrollIntoView({block:'start'});},
    again:()=>{box.close();stop();speaker.silence();change('again');},
    dismiss:()=>{ if (joining) disconnect(); box.close(); },
    close:()=>box.close(),
    room:rooms,host,
    leave:()=>{box.close();disconnect();},
    share:async button=>{
      try { await navigator.clipboard.writeText(link(code)); button.textContent=t.copied; }
      catch { dialog(t.code+' '+code,`<input readonly id="tb-url">`); $('tb-url').value=link(code); $('tb-url').select(); }
    },
    print:()=>{sheets=Math.max(1,Math.ceil(count()/6));tickets=count()||6;preview();},
    minus:()=>{sheets--;preview();},
    plus:()=>{sheets++;preview();},
    pdf:()=>window.print(),
    use:()=>{change('count',r.tambola?tickets:sheets*6);cards=false;closePaper();},
    return:closePaper
  };
  document.addEventListener('click',e=>{
    if (code && !e.defaultPrevented && e.target.closest('a[href="#how"]') && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      return $('how').scrollIntoView();
    }
    const button=e.target.closest('button');
    if (!button) return;
    if (button.id==='new') {
      if (seat) rooms();
      else if ((!latest() && !count()) || T.over(r)) handlers.again();
      else { stop(); render(); Soli.confirmNew(t,handlers.again); }
    } else if (button.id.startsWith('tb-')) handlers[button.id.slice(3)]?.(button);
  });
  box.addEventListener('cancel',()=>{ if (joining) disconnect(); });
   
   
  let resumeKey;
  function suspend() {
    stop();
    clearTimeout(retry);
    clearTimeout(idle);
    clearTimeout(deadline);
    const old=socket;
    socket=null;
    old?.close();
  }
  addEventListener('pagehide',suspend);
  addEventListener('pageshow',event=>{
    if (!event.persisted) return;
    if (code && !socket) connect(code,resumeKey);
    else render();
  });
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden) {
      if (auto) { stop();render(); }
      if (code && r.called.length) suspend();
    } else if (code && !socket) {
      clearTimeout(retry);
      connect(code,resumeKey);
    }
  });
  render();
  addEventListener('hashchange',()=>{ if (location.hash.startsWith('#room=')) location.reload(); });
  const id=location.hash.match(/^#room=([1-9]\d{6})$/)?.[1];
  if (id) connect(id);
})();
