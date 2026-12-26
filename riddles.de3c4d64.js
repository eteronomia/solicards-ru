 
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
    board.classList.remove('finished');
    const review = get('handReview');
    if (review) {
      review.remove();
      if (current.scroll != null) scrollTo({top:current.scroll,behavior:'instant'});
    }
    current.fan?.remove();
    current.hide();
    see?.closest('.soloFinish,.boardFinish')?.remove(); see?.remove(); back?.remove(); get('trail')?.remove();
    current = null;
    result.textContent = '';
     
    if (replay) Soli.returnToBoard(board);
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
    if (!(list?.scrollHeight > list?.clientHeight)) return;
    list.classList.remove('trimmed'); list.style.maxHeight = '';
    const face = '.pip,.mini,.stone', box = e => e.getBoundingClientRect(), {top,bottom} = box(list), y = list.scrollTop;
    const card = [...list.querySelectorAll(face)].find(e => box(e).bottom+y > bottom);
    if (!card || box(card).top+y+box(card).height*.6 < bottom-18) return;
    const hand = card.closest('.endHands > section,.reviewCards'), first = hand && box(hand.querySelector(face)).top > box(card).top-6;
    const room = box(first ? hand : card.closest('.endGroup') || card).top+y-top-4;  
    if (room > 60 && room < list.clientHeight) { list.classList.add('trimmed'); list.style.maxHeight = room+'px'; }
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
    const {board = get('board'), panel = get(solo ? 'won' : 'end'), anchor, inline, bar, cards = true, cascade = false, plain = false} = options;
    if (options.direct) return alongside(board,panel,line,solo);
    const actions = solo || anchor ? null : bar || get('actions');
    const first = !current;
    if (!current) {
      const see = document.createElement('button'), back = document.createElement('button');
      const desk = board.closest('.desk'), dialog = typeof panel.showModal === 'function';
      function hide() {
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
        if (plain) see.dataset.plain = 'true'; else if (main) main.after(back); else panel.append(back);
      } else panel.querySelector(solo ? '#again' : '#endgo').after(back);
       
       
      const reveal = () => requestAnimationFrame(() => {
        if (!see.isConnected) return;
        if (dialog ? panel.open : !panel.hidden) { trim(panel.querySelector('#endb')); return; }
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
         
        if (event?.detail) {
          const guard=e=>{
            if (e.detail && Math.hypot(e.clientX-event.clientX,e.clientY-event.clientY)<24) {
              e.preventDefault(); e.stopImmediatePropagation();
            }
          };
          panel.addEventListener('click',guard,true);
          setTimeout(()=>panel.removeEventListener('click',guard,true),320);
        }
        if (won && cards && (solo || bar || board.classList.contains('rummy')) && !panel.querySelector('.fan')) {
          const fan=current.fan=document.createElement('div');
          fan.className='fan'; fan.setAttribute('aria-hidden','true');
          const faces=[...document.querySelectorAll('#board .card.up:not(.joker) .face,#handReview .mini,#board .closing.hf')];
          for (let i=0;i<4;i++) {
            const item=document.createElement('i');
            item.style.cssText='--n:'+i+';--s:'+i+';--r:0';
            if (!solo && faces.length) {
              const css=getComputedStyle(faces[i%faces.length]);
              if (css.backgroundImage!=='none') {
                item.style.backgroundImage=css.backgroundImage;
                item.style.backgroundSize=css.backgroundSize;
                item.style.backgroundPosition=css.backgroundPosition;
              }
            }
            fan.append(item);
          }
          panel.prepend(fan);
        }
        stop(); current.settle?.(); delete see.dataset.celebrate;
        if (dialog) panel.showModal();
        else panel.hidden = false;
        if (inline) see.parentNode.hidden = true;
        else if (!dialog) desk.inert = true;
        if (!plain) {
          back.focus({preventScroll:!inline});
          if (inline) panel.scrollIntoView({block:'nearest'});
        } else if (document.readyState === 'complete') {
          if (Soli.keyboard) { panel.tabIndex = -1; panel.focus({preventScroll:true}); }
          panel.scrollIntoView({block:'nearest'});
        }
        panel.scrollTop = 0;
        const report=panel.querySelector('#endb');
        if (report) report.scrollTop = 0;
        trim(report);
        const list = panel.querySelector('.sk-list');
        if (list) list.scrollTop = list.scrollHeight;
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
      if (plain) open();
      else if (won && !reduced()) {
        see.dataset.won='true';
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
        bar.scrollIntoView({block:'nearest'});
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
    if (current && (current.panel !== panel || (options.direct ? current.see : !current.see?.isConnected))) reset();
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
let syllables;
const separators = /[\s'’ʼ.״׳"־\-]/gu;
const serbian = {
  а:'a', б:'b', в:'v', г:'g', д:'d', ђ:'đ', е:'e', ж:'ž', з:'z', и:'i',
  ј:'j', к:'k', л:'l', љ:'lj', м:'m', н:'n', њ:'nj', о:'o', п:'p', р:'r',
  с:'s', т:'t', ћ:'ć', у:'u', ф:'f', х:'h', ц:'c', ч:'č', џ:'dž', ш:'š'
};
const Riddle = {
  daily(deck, date) {
    const n = Math.floor(Date.parse(date)/86400000) % deck.length;
    return deck[n<0 ? n+deck.length : n];  
  },
  shuffle(chars) {
    for (let i=chars.length-1;i>0;i--) {
      const j = Math.floor(Math.random()*(i+1));
      [chars[i],chars[j]] = [chars[j],chars[i]];
    }
    return chars;
  },
  fold(text, lang, keepMarks=false) {
    let s = text.normalize('NFKC').toLocaleLowerCase(lang).trim().replace(/^[¿¡]+|[!?؟！。]+$/gu,'');
     
    if (lang === 'pt-PT') s = s.replace(/^(?:o|a|os|as|um|uma|uns|umas)\s+/u,'');
    if (lang === 'ro') s = s.replace(/^(?:un|o|niște|niste)\s+/u,'');
    s = s.replace(separators,'');
    if (keepMarks) return s;
     
    if (lang === 'es') return s.normalize('NFD').replace(/(n\u0303)|\p{M}/gu,'$1').normalize();
    if (lang === 'da' || lang === 'no') return s.normalize('NFD').replace(/(a\u030a)|\p{M}/gu,'$1').normalize();
    if (lang === 'ja') return s.replace(/[ァ-ヶ]/g,c => String.fromCharCode(c.charCodeAt(0)-96));
    if (lang === 'ru') return s.replace(/ё/g,'е').replace(/\p{M}/gu,'');
    if (lang === 'ar') return s.normalize('NFD').replace(/[\p{M}ـ]/gu,'').replace(/ى/g,'ي').replace(/ة/g,'ه');
    if (lang === 'sr') s = s.replace(/\p{Script=Cyrillic}/gu,c=>serbian[c] ?? c);
     
    if (lang === 'te') return s.replace(/[\u200c\u200d]/gu,'');
    if (lang === 'hi') return s.replace(/[\u200c\u200d़]/gu,'').replace(/ँ/gu,'ं');
    if (lang === 'ko' || lang.startsWith('zh')) return s;
    return s.normalize('NFD').replace(/\p{M}/gu,'').replace(/ł/g,'l').replace(/ı/g,'i').replace(/ß/g,'ss')
      .replace(/ς/g,'σ').replace(/ґ/g,'г').replace(/đ/g,'d').replace(/œ/g,'oe').replace(/ø/g,'o').replace(/æ/g,'ae')
      .replace(/[ךםןףץ]/g,c=>'כמנפצ'['ךםןףץ'.indexOf(c)]);
  },
  matches(answer, guess, lang) {
    if (lang === 'ar') {  
      const forms = (x) => [this.fold(x,lang), this.fold(x,lang).replace(/^ال(?=..)/,'')];
      return forms(answer).some((x) => forms(guess).includes(x));
    }
     
    const marked = lang === 'vi' && this.fold(guess,lang,true) !== this.fold(guess,lang);
    return this.fold(answer,lang,marked) === this.fold(guess,lang,marked);
  },
   
  parts(answer) {
    const text = answer.normalize();
    if (!/[\p{Script=Devanagari}\p{Script=Telugu}]/u.test(text)) return [...text];
    syllables ??= new Intl.Segmenter('hi', {granularity:'grapheme'});
    return Array.from(syllables.segment(text),part=>part.segment);
  },
  letters(answer) { return this.parts(answer.normalize().replace(separators,'')); },
  hint(answer, pattern) {
    const chars = this.letters(answer);
    return pattern.replace('{a}',chars[0]).replace('{n}',chars.length);
  },
  tray(guess,tray,toggle,answer,lang,undo,note) {
    let used;
    function fillGuess() {
       
      const letters = used.map(b=>b.textContent);
      let value = '', i = 0;
      for (const c of Riddle.parts(answer())) {
        if (i===letters.length) break;
        value += Riddle.letters(c).length ? letters[i++] : c;
      }
      guess.value = value;
    }
    function tiles() {
      const chars = Riddle.letters(answer());
      Riddle.shuffle(chars);
      if (chars.length>1 && chars.join('')===Riddle.letters(answer()).join('')) chars.push(chars.shift());
      used = [];
      function tile(label,fn) {
        const b = document.createElement('button');
        b.textContent = label;
        b.onclick = () => { fn(b); fillGuess(); note(); };
        tray.append(b);
        return b;
      }
      tray.replaceChildren();
      for (const c of chars) tile(c,b=>{ used.push(b); b.disabled = true; });
      tile('⌫',()=>{ if (used.length) used.pop().disabled = false; }).setAttribute('aria-label',undo);
    }
    function mode(on) {
      const text = guess.value;
      tray.hidden = !on;
      guess.readOnly = on;
      toggle.setAttribute('aria-pressed',String(on));
      if (!on) return;
      tiles();
      for (const c of Riddle.letters(text)) {
        const available = [...tray.children].slice(0,-1).filter(b=>!b.disabled);
        const next = available.find(b=>b.textContent===c) || available.find(b=>Riddle.matches(b.textContent,c,lang));
        if (!next) { guess.value=''; tiles(); break; }
        used.push(next);
        next.disabled=true;
      }
      fillGuess();
    }
    toggle.onclick = () => { mode(tray.hidden); if (tray.hidden) guess.focus(); };
    return () => mode(!tray.hidden);
  },
  explanation({a,why}) { return a+' · '+why; }
};
if (typeof module !== 'undefined') module.exports = Riddle;
(() => {
  const $ = id => document.getElementById(id);
  const t = JSON.parse($('cfg').textContent), lang = Soli.edition;
  const {deck} = t, guess = $('guess'), tray = $('r-tray'), levels = $('opt');
  const challenge = Soli.challenge(t,'riddles',() => ({started:solved || !!guess.value,resume:null}));
  const key = 'solicards-riddles-'+lang;
  const state = {index:[0,1],level:0};
  try {
    const saved = JSON.parse(Soli.store.getItem(key));
    if (saved && [0,1].includes(saved.level) && saved.index?.length===2 && saved.index.every((v,i)=>deck[v] && v%2===i)) Object.assign(state,saved);
  } catch {}
  const save = () => { try { Soli.store.setItem(key,JSON.stringify(state)); } catch {} };
  const day = () => Riddle.daily(deck,Soli.dealDate());
  let card, date, start, hinted, solved;
  function refresh() {
    const details = document.querySelectorAll('#example details,#faq details');
    if (details.length) {
      const r = day(), ld = document.querySelector('script[type="application/ld+json"]');
      const data = JSON.parse(ld.textContent);
      const items = data['@graph'].find(node=>node['@type']==='FAQPage').mainEntity;
       
      const examples = deck.slice(1).filter(x=>x!==r).slice(0,items.length-1);
      details.forEach((el,i)=>{
        const puzzle = i ? examples[i-1] : r;
        items[i].name = (el.querySelector('summary h3') || el.querySelector('summary')).textContent = puzzle.q;
        items[i].acceptedAnswer.text = el.querySelector('p').textContent = Riddle.explanation(puzzle);
      });
      ld.textContent = JSON.stringify(data);
    }
    if (date && date!==Soli.dealDate()) open(true);
    const now = new Date();
    setTimeout(refresh,now.setUTCHours(24,0,0,0)-Date.now()+100);
  }
  function note(error=false) {
    $('r-note').textContent = [error?t.retry:'',hinted?Riddle.hint(card.a,t.hint):''].filter(Boolean).join(' ');
  }
  const resetTray = Riddle.tray(guess,tray,$('letters'),()=>card.a,lang,t.undo,note);
  function open(today=false) {
    EndShow.reset();
    $('r-answer').hidden = true;
    date = today ? Soli.dealDate() : '';
    card = today ? day() : deck[state.index[state.level]];
    levels.selectedIndex = deck.indexOf(card)%2;
    $('day').setAttribute('aria-pressed',String(today));
    $('r-label').textContent = today ? t.daily : levels.selectedOptions[0].textContent+' · ';
    if (!today) {
      const count = document.createElement('bdi');
      count.dir = 'ltr';
      count.textContent = (1+(deck.indexOf(card)>>1))+' / '+(deck.length/2);
      $('r-label').append(count);
    }
    $('r-question').textContent = card.q;
    $('r-result').hidden = true;
    $('r-play').hidden = false;
    guess.value = '';
    hinted = solved = false;
    note();
    resetTray();
    start = Date.now();
    challenge(date);
    if (today && state.date===date) finish(state.seconds,true);
    save();
  }
  function finish(seconds,restored=false) {
    solved = true;
    $('r-play').hidden = true;
    const answer = $('r-answer');
    answer.hidden = false;
    answer.classList.toggle('right',!!seconds);
    document.querySelector('#r-result .spoken-only').textContent = card.a;
    document.querySelector('#r-result p').textContent = card.why;
    answer.replaceChildren(...Riddle.letters(card.a).map(c=>{
      const tile = document.createElement('span');
      tile.textContent = c;
      return tile;
    }));
    const n = answer.children.length;
    answer.style.setProperty('--n',n<12 ? n : 8);  
    EndShow.review(t,seconds ? '✓ '+card.a : card.a,{
      board:answer,anchor:answer,panel:$('r-result'),inline:true,plain:true,
      won:!!seconds && !restored,short:true});
    if (date) {
      state.date = date;
      state.seconds = seconds;
      save();
      if (seconds) challenge(date,seconds);
    }
  }
  $('r-form').onsubmit = e => {
    e.preventDefault();
    if (solved) return;
    Soli.played();
    if ([card.a,...card.also].some(a=>Riddle.matches(a,guess.value,lang))) {
      finish(Math.min(86399,Math.max(1,Math.round((Date.now()-start)/1000))));
    } else { note(true); if (tray.hidden) guess.select(); }
  };
  guess.oninput = () => note();
  $('reveal').onclick = () => finish(0);
  $('hint').onclick = () => { hinted = true; note(); };
  $('new').onclick = $('again').onclick = () => {
    const i = state.level;
    if (!date || deck[state.index[i]]===card) state.index[i]=(state.index[i]+2)%deck.length;
    open();
  };
  levels.onchange = () => { state.level=levels.selectedIndex; open(); };
  $('day').onclick = () => open(!date);
  $('sheet').onclick = () => window.print();
  addEventListener('beforeprint',()=>{
    document.querySelectorAll('#r-print ol').forEach((list,k)=>{
      list.replaceChildren();
      for (let i=0;i<8;i++) {
        const item = document.createElement('li');
        const r = deck[(deck.indexOf(card)+2*i)%deck.length];
        item.textContent = k?r.a:r.q;
        list.append(item);
      }
    });
  });
  open(new URLSearchParams(location.search).has('daily'));
  refresh();
})();
