 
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
    see.closest('.soloFinish,.boardFinish')?.remove(); see.remove(); back.remove(); get('trail')?.remove();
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

  function present(words, line, won, solo = false, options = {}) {
    const {board = get('board'), panel = get(solo ? 'won' : 'end'), anchor, inline, bar, cards = true, cascade = false, plain = false} = options;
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
    if (current && (current.panel !== panel || !current.see.isConnected)) reset();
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
 
const Hangman = (() => {
  const latin='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const alphabets={
    en:latin,es:'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ',pt:latin,fr:latin,de:latin+'ÄÖÜẞ',it:latin,nl:latin,
    pl:'AĄBCĆDEĘFGHIJKLŁMNŃOÓPRSŚTUWYZŹŻ',tr:'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ',
    ru:'АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ',el:'ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ',
    sv:latin+'ÅÄÖ',no:latin+'ÆØÅ',da:latin+'ÆØÅ',fi:latin+'ÅÄÖ',
    cs:'AÁBCČDĎEÉĚFGHIÍJKLMNŇOÓPQRŘSŠTŤUÚŮVWXYÝZŽ',
    sk:'AÁÄBCČDĎEÉFGHIÍJKLĹĽMNŇOÓÔPQRŔSŠTŤUÚVWXYÝZŽ',
    hu:'AÁBCDEÉFGHIÍJKLMNOÓÖŐPQRSTUÚÜŰVWXYZ',ro:'AĂÂBCDEFGHIÎJKLMNOPQRSȘTȚUVWXYZ',
    bg:'АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЬЮЯ',hr:'ABCČĆDĐEFGHIJKLMNOPRSŠTUVZŽ',
    sr:'ABCČĆDĐEFGHIJKLMNOPRSŠTUVZŽ',sl:'ABCČDEFGHIJKLMNOPRSŠTUVZŽ',
    lt:'AĄBCČDEĘĖFGHIĮYJKLMNOPRSŠTUŲŪVZŽ',lv:'AĀBCČDEĒFGĢHIĪJKĶLĻMNŅOPRSŠTUŪVZŽ',
    et:'ABCDEFGHIJKLMNOPQRSŠZŽTUVWÕÄÖÜXY',ca:latin+'Ç',is:'AÁBDÐEÉFGHIÍJKLMNOÓPRSTUÚVXYÝÞÆÖ',
    uk:'АБВГҐДЕЄЖЗИІЇЙКЛМНОПРСТУФХЦЧШЩЬЮЯ',id:latin,vi:'AĂÂBCDĐEÊGHIKLMNOÔƠPQRSTUƯVXY',
    ar:'ابتثجحخدذرزسشصضطظعغفقكلمنهويءةىؤئ',he:'אבגדהוזחטיכלמנסעפצקרשת',
    az:'ABCÇDEƏFGĞHXIİJKQLMNOÖPRSŞTUÜVYZ',fil:'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ',ms:latin,
    uz:[...'ABCDEFG','Gʻ',...'HIJKLMNO','Oʻ',...'PQRSTUVXYZ'],
    ka:'აბგდევზთიკლმნოპჟრსტუფქღყშჩცძწჭხჯჰ',kk:'АӘБВГҒДЕЁЖЗИЙКҚЛМНҢОӨПРСТУҰҮФХҺЦЧШЩЪЫІЬЭЮЯ',
    fa:'ابپتثجچحخدذرزژسشصضطظعغفقکگلمنوهی'
  };
   
  const scripts={ja:/^[ぁ-ゖー]+$/,ko:/^[가-힣]+$/,zh:/^\p{Script=Han}+$/u,
    th:/^[ก-ฮะ-ฺเ-๎]+$/,hi:/^[\u0900-\u0963]+$/,bn:/^[\u0980-\u09e3]+$/};
  scripts['zh-TW']=scripts.zh;
  const fillers={ja:'あいうえおかきくけこさしすせそたちつてとなにぬねの',
    ko:'가나다라마바사아자차카타파하우유사과수박비별산꽃밤물',
    zh:'山水花鸟天空白云小猫太阳月亮星光石头风雨草木鱼虫红大',
    'zh-TW':'山水花鳥天空白雲小貓太陽月亮星光石頭風雨草木魚蟲紅大',
    th:'กขคงจฉชซดตถทนบปผพฟมยรลวสหอ',hi:'कखगघचछजझटठडढतथदधनपफबभमयरलवसह',
    bn:'কখগঘচছজঝটঠডঢতথদধনপফবভমযরলশসহ'};
  function key(lang,c) {
    if (['es','fil'].includes(lang) && c==='Ñ' || lang==='ca' && c==='Ç') return c;
    if (['en','es','pt','it','nl','ca','id','el','fr','fil','ms'].includes(lang))
      return c.normalize('NFD').replace(/\p{M}/gu,'').replace('Œ','O').replace('Æ','A');
    if (lang==='vi') return c.normalize('NFD').replace(/[\u0300\u0301\u0303\u0309\u0323]/g,'').normalize();
    if (lang==='ar') return c.replace(/[أإآٱ]/g,'ا');
    if (lang==='fa') return c.replace(/[أإآٱ]/g,'ا').replace('ئ','ی').replace('ؤ','و').replace(/[ةۀ]/g,'ه');
    if (lang==='he') return ({ך:'כ',ם:'מ',ן:'נ',ף:'פ',ץ:'צ'})[c]||c;
    if (lang==='ru') return c.replace('Ё','Е');
    if (lang==='tr') return c.replace('Â','A').replace('Û','U').replace('Î','İ');
    const alphabet=alphabets[lang];
    if (alphabet && !alphabet.includes(c)) {
      const plain=c.normalize('NFD').replace(/\p{M}/gu,'');
      if (alphabet.includes(plain)) return plain;
    }
    return c;
  }
  function letters(lang,input) {
    if (typeof input!=='string' || input.length>96 || !Object.hasOwn({...alphabets,...scripts},lang)) return [];
     
    if (lang==='uz') input=input.replace(/([og])['’‘ʼ`´ʻ]/gi,'$1ʻ');
    let word=input.replace(/[\s'’‘ʼ`´׳״"·‧・\-‐‑\u200c]/gu,'').normalize().replaceAll('ß','ẞ');
     
    word=lang==='ka' ? word.toLowerCase() : word.toLocaleUpperCase(lang);
     
    if (lang==='tr') word=word.replaceAll('İ\u0307','İ');
    if (lang==='ja') word=word.replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
    if (lang==='nl') word=word.replaceAll('Ĳ','IJ');
    if (lang==='ro') word=word.replaceAll('Ş','Ș').replaceAll('Ţ','Ț');
    if (lang==='fa') word=word.replaceAll('ي','ی').replaceAll('ك','ک');
    if (['ar','he','fa'].includes(lang)) word=word.replace(/\p{M}/gu,'');
    if (scripts[lang] && !scripts[lang].test(word)) return [];
    const cells=lang==='uz' ? word.match(/[OG]ʻ|./gu) || [] : Array.from(new Intl.Segmenter(lang).segment(word),x=>x.segment);
    return cells.every(c=>/^\p{L}[\p{M}\p{L}]*$/u.test(c) && c.length<=8 &&
      (scripts[lang] || [...alphabets[lang]].includes(key(lang,c)))) ? cells : [];
  }
  const han='一二三四五六七八九十百千人大小男女子老少父母兄弟姐妹家好手心耳目口舌牙毛身足鼻眼睛嘴笑哭吃喝走跑跳坐立站睡起看想找用做玩拿放打拍推拉送穿唱叫洗吹在有是我你他她它的了不也上下左右前中外高低快慢多冷早晚春夏秋冬日月星光明天地山水火土木石金雨雪冰河海沙浪湖江泉森林竹草花果茶菜瓜米豆肉蛋牛羊狗兔虎象鹿猴熊鼠蛇蝶桃李梅梨荷松柏香甜酸白青黑灰紫粉色彩亮暗夜午年期分秒今昨每次方正角平安公田村市城路街店屋房窗床桌椅杯碗筷瓶布衣帽鞋球船汽油行自巴空西南北世界新古生友同文字本故事音歌舞工力作真美可病院肚糖包葡萄莓蕉腐被鞭炮糕拜校狸狐枕微虹蝴原野池塘流洞井岸台港峰砂泥岩晴晨露季根枝杏茄玉菇奶狼豚蜜蜂尾羽哥叔朋班室客板主王情容希望勇敢再很都能把己就以去要出些才已知和';
  const chinese={zh:han+'猫狮长颈鸭苹饭面鸡条马铃饺门户时钟镜头柜发钥树云阳风朵红灯笼联烟龙东电车飞鸟鱼书画笔纸脑乐园听说读写见爱学宝贝蓝绿黄气脸脚轻软声热买卖钱进开关国这来还问动场队边远桥后叶卫铁银报网师圆虫医药点兴盐宽给过么们万辆厂机',
    'zh-TW':han+'貓獅長頸鴨蘋飯麵雞條馬鈴餃門戶時鐘鏡頭櫃發鑰樹雲陽風朵紅燈籠聯煙龍東電車飛鳥魚書畫筆紙腦樂園聽說讀寫見愛學寶貝藍綠黃氣臉腳輕軟聲熱買賣錢進開關國這來還問動場隊邊遠橋後葉衛鐵銀報網師圓蟲醫藥點興鹽寬給過麼們萬輛廠機'};
  function alternatives(lang,c) {
    if (chinese[lang]) return [...chinese[lang]];
    if (lang==='ja') return Array.from({length:86},(_,i)=>String.fromCharCode(0x3041+i)).concat('ー');
    if (lang==='ko') return Array.from({length:19},(_,i)=>String.fromCharCode(0xac00+i*588+(c.charCodeAt(0)-0xac00)%588));
    const [vowels,consonants]={
      th:['ะาำเแโใไๅ','กขคฆงจฉชซฌญฎฏฐฑฒณดตถทธนบปผฝพฟภมยรลวศษสหฬอฮ'],
      hi:['अआइईउऊऋएऐओऔऑऍ','कखगघङचछजझञटठडढणतथदधनपफबभमयरलवशषसह'],
      bn:['অআইঈউঊঋএঐওঔ','কখগঘঙচছজঝঞটঠডঢণতথদধনপফবভমযরলশষসহ']}[lang];
    return [...(vowels.includes(c[0])?vowels:consonants)].map(b=>b+c.slice(1));
  }
  function keyboard(lang,word,pool,random=Math.random) {
    if (alphabets[lang]) return [...alphabets[lang]];
    const keys=[...new Set(word)];
    const shuffle=a=>{
      for (let i=a.length-1;i>0;i--) {
        const j=Math.floor(random()*(i+1));
        [a[i],a[j]]=[a[j],a[i]];
      }
      return a;
    };
    if (!pool) {
       
      const options=shuffle(keys.map(c=>shuffle(alternatives(lang,c))));
       
      const size=['ko','hi','th','bn'].includes(lang)?Math.max(18,word.length*2):18;
       
      if (chinese[lang]) for (let i=0;i<2;i++) {
        const c=String.fromCharCode(0x4e00+Math.floor(random()*0x5200));
        if (!keys.includes(c)) keys.push(c);
      }
      while (keys.length<size && options.some(a=>a.length)) {
        for (const a of options) {
          while (a.length && keys.includes(a.at(-1))) a.pop();
          if (a.length && keys.length<size) keys.push(a.pop());
        }
      }
      if (keys.length>=18) return shuffle(keys);
      pool=fillers[lang];
    }
     
    const all=[...new Set([...Object.values(pool).filter(c=>typeof c==='string'),...fillers[lang]])];
    for (const c of shuffle(all)) if (keys.length<18 && !keys.includes(c)) keys.push(c);
    return shuffle(keys);
  }
  function view(lang,word,guesses,show=false) {
    const keys=word.map(c=>key(lang,c)), missed=guesses.filter(c=>!keys.includes(c));
    const found=keys.map(c=>guesses.includes(c)), win=found.every(Boolean);
    const result=win ? 1 : missed.length>=6 ? 0 : null;
    return {missed,found,result,cells:word.map((c,i)=>found[i] || show || result!=null ? c : '')};
  }
   
  function levels(lang,{alphabet,groups}) {
    const words=groups.map(g=>g.words.map(w=>[...w].map(c=>alphabet[c.charCodeAt(0)-256])));
    const count=new Map(), units=w=>[...new Set(w.map(c=>key(lang,c)))];
    for (const w of words.flat()) for (const c of units(w)) count.set(c,(count.get(c)||0)+1);
     
    const score=w=>units(w).reduce((n,c)=>n+1+8/Math.sqrt(count.get(c)),0);
    return words.map(list=>{
      list.sort((a,b)=>score(a)-score(b) || a.length-b.length);
      return [0,1,2].map(i=>list.slice(Math.floor(i*list.length/3),Math.floor((i+1)*list.length/3)));
    });
  }
  function daily(groups,date) {
    const day=Date.parse(date+'T00:00:00Z')/86400000;
    const unique=new Map();
    groups.forEach((g,theme)=>g.forEach((list,level)=>list.forEach(word=>{
      unique.set(word.join(''),{theme,level,word});
    })));
    const cycle=[...unique.values()];
    let seed=1;
    for (let i=cycle.length-1;i>0;i--) {
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const j=Math.floor(seed/4294967296*(i+1));
      [cycle[i],cycle[j]]=[cycle[j],cycle[i]];
    }
    return cycle[(day%cycle.length+cycle.length)%cycle.length];  
  }
   
  function move(r,m,hidden) {
    if (!r.turn) {
      const word=letters(r.lang,m);
      if (word.length<2 || word.length>12) return false;
      hidden[0]=word;
      r.keyboard=keyboard(r.lang,word);
      r.turn=1;
    } else {
      if (!r.keyboard.includes(m) || r.moves.includes(m)) return false;
      r.moves.push(m);
    }
    r.round=view(r.lang,hidden[0],r.moves);
    r.end=r.round.result;
    return true;
  }
  return {letters,key,keyboard,view,levels,daily,move};
})();
if (typeof module!=='undefined') module.exports=Hangman;
(() => {
  const $=id=>document.getElementById(id);
  const {t,data}=JSON.parse($('cfg').textContent), lang=document.documentElement.lang;
  const theme=$('hm-theme'), level=$('opt'), keys=$('hm-keys'), word=$('hm-word');
  const input=$('hm-input'), form=$('hm-set'), parts=document.querySelectorAll('#hm-sketch .hm-part');
  const groups=Hangman.levels(lang,data), storage='solicards-hangman-'+lang;
  let book={}, slot, answer, round, activeKeys, soloKeys;
  function load() {
    try {
      const saved=JSON.parse(Soli.store.getItem(storage));
      if (saved && typeof saved==='object' && !Array.isArray(saved)) book=saved;
    } catch {}
  }
  function save() {
    if (slot.day) book.daily=slot;
    else book.regular=slot;
    try { Soli.store.setItem(storage,JSON.stringify(book)); } catch {}
  }
  const count=s=>t.miss+' \u2066'+s.missed.length+' / 6\u2069';
  const why=s=>s.result?t.win:t.loss;
  const challenge=Soli.challenge(t,null,()=>({
    started:slot.guesses.length,resume:kept() && kept().guesses.length ? ()=>open(false) : null
  }));
  const keyOf=c=>Hangman.key(lang,c);
  function paint(s,guesses,alphabet,done) {
    round=s;
    $('hm-count').querySelector('bdi').textContent=s.missed.length+' / 6';
    parts.forEach((g,i)=>g.setAttribute('opacity',Number(i<s.missed.length)));
    const last=guesses.at(-1);
    word.style.setProperty('--length',s.cells.length);
    word.replaceChildren(...s.cells.map((c,i)=>{
      const el=document.createElement('span');
      el.textContent=c;
      if (c && !s.found[i]) el.className='hm-missing';
      else if (c && keyOf(c)===last) el.className='hm-last';
      return el;
    }));
    $('hm-status').textContent=s.cells.map(c=>c || t.blank).join(', ')+'. '+count(s);
    if (!activeKeys || alphabet.length!==activeKeys.length || alphabet.some((c,i)=>activeKeys[i]!==c)) {
      activeKeys=alphabet;
      keys.style.setProperty('--cols',Math.ceil(alphabet.length/Math.ceil(alphabet.length/9)));
      keys.replaceChildren(...alphabet.map(c=>{
        const button=document.createElement('button');
        button.textContent=c;
        button.onclick=()=>{ if (button.getAttribute('aria-disabled')!=='true') guess(c); };
        return button;
      }));
    }
    for (const b of keys.children) {
      const c=b.textContent, used=guesses.includes(c);
      b.disabled=!used && (done || (Friends.active && !Friends.mine));
      b.setAttribute('aria-disabled',String(used || b.disabled));
      if (used) b.setAttribute('aria-label',c+', '+(s.missed.includes(c)?t.wrong:t.hit));
      else b.removeAttribute('aria-label');
      b.className=used?s.missed.includes(c)?'hm-wrong':'hm-right':'';
      b.classList.toggle('hm-recent',last===c);
    }
  }
  function show(played=false) {
    const s=Hangman.view(lang,answer,slot.guesses);
    paint(s,slot.guesses,soloKeys,s.result!=null);
    if (s.result==null) return;
    if (slot.day) Soli.finish('hangman',slot.day);
    $('endh').textContent=answer.join('');
    $('endb').textContent=why(s)+' '+count(s);
    EndShow.review(t,why(s),{panel:$('hm-end'),won:played && s.result===1});
  }
  const mark=w=>w?.map(c=>[...c].map(x=>x.codePointAt(0).toString(16)).join('.')).join('-');
  function draw(themeId,levelId) {
    const old=book.regular;
    const previous=mark(groups[old?.theme]?.[old?.level]?.[old?.index]);
    const today=book.daily?.day===Soli.dealDate()?mark(Hangman.daily(groups,book.daily.day).word):null;
    if (!book.played || typeof book.played!=='object' || Array.isArray(book.played)) book.played={};
    const history=book.played;
    const seen=new Set(Array.isArray(history[levelId])?history[levelId]:[]);
    if (old?.level===levelId && previous) seen.add(previous);
    const manual=old && (old.theme!==themeId || old.level!==levelId);
     
    for (let n=0;n<=groups.length;n++) {
      const theme=(themeId+n)%groups.length, list=groups[theme][levelId];
      const available=list.filter(w=>mark(w)!==today && mark(w)!==previous);
      let choices=available.filter(w=>!seen.has(mark(w)));
      if (!choices.length && (manual || n===groups.length)) {
        if (manual) for (const w of list) seen.delete(mark(w));
        else seen.clear();
        choices=available;
      }
      if (!choices.length) continue;
      const pick=choices[Math.floor(Math.random()*choices.length)];
      seen.add(mark(pick));
      history[levelId]=[...seen];
      return {theme,level:levelId,index:list.indexOf(pick),guesses:[]};
    }
  }
  function open(daily,fresh=false) {
    EndShow.reset();
    load();
    const old=book.regular;
    if (old && (![old.theme,old.level,old.index].every(Number.isInteger) ||
        !groups[old.theme]?.[old.level]?.[old.index])) delete book.regular;
    const day=daily?Soli.dealDate():null;
    $('endh').textContent=$('endb').textContent='';
    if (daily) {
      const pick=Hangman.daily(groups,day);
      slot={...book.daily,day,theme:pick.theme,level:pick.level};
      if (book.daily?.day!==day) slot.guesses=[];
      answer=pick.word;
    } else {
      if (slot?.day) {
        theme.selectedIndex=book.regular?.theme??0;
        level.selectedIndex=book.regular?.level??0;
      }
      const themeId=theme.selectedIndex, difficulty=level.selectedIndex;
      if (fresh || !groups[book.regular?.theme]?.[book.regular?.level]?.[book.regular?.index]) {
        book.regular=draw(themeId,difficulty);
      }
      slot=book.regular;
      answer=groups[slot.theme][slot.level][slot.index];
    }
    if (!Array.isArray(slot.guesses) || slot.mark!==mark(answer)) slot.guesses=[];
    slot.mark=mark(answer);
    theme.selectedIndex=slot.theme;
    level.selectedIndex=slot.level;
    theme.disabled=level.disabled=daily;
    $('day').setAttribute('aria-pressed',String(daily));
    const url=new URL(location.href);
    if (url.searchParams.has('daily')!==daily) {
      if (daily) url.searchParams.set('daily',''); else url.searchParams.delete('daily');
      history.replaceState(history.state,'',url);
    }
    challenge(day);
     
    let seed=day?Date.parse(day)/86400000:slot.index+1;
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    soloKeys=Hangman.keyboard(lang,answer,data.alphabet,random);
    slot.guesses=[...new Set(slot.guesses.filter(c=>soloKeys.includes(c)))];
    save();
    show();
  }
  let waiting=[];
  function guess(c) {
    if (!activeKeys?.includes(c) || round.result!=null || form.hidden===false) return;
    if (Friends.active) {
      if (Friends.mine) Friends.play(c);
       
      else if (Friends.pending && !waiting.includes(c)) waiting.push(c);
      return;
    }
    if (!slot || slot.guesses.includes(c)) return;
     
    load();
    const latest=slot.day?book.daily:book.regular;
    if (latest && latest!==slot) {
      if (latest.day!==slot.day || latest.mark!==slot.mark || !Array.isArray(latest.guesses))
        return open(!!slot.day);
      if (latest.guesses.length!==slot.guesses.length || latest.guesses.some((k,i)=>k!==slot.guesses[i])) {
        slot.guesses=latest.guesses;
        if (slot.guesses.includes(c) || Hangman.view(lang,answer,slot.guesses).result!=null) return show();
      }
    }
    Soli.played();
    slot.guesses.push(c);
    save();
    show(true);
  }
  document.addEventListener('keydown',e=>{
    if (e.ctrlKey || e.metaKey || (e.altKey && !/^(Mac|iP)/.test(navigator.platform)) || e.isComposing ||
        e.target.matches('input,textarea') || document.querySelector('dialog[open]')) return;
    const typed=Hangman.letters(lang,e.key);
    if (typed.length===1) {
      if (e.target===theme || e.target===level) e.preventDefault();
       
      if (!e.repeat && !['hi','th','bn'].includes(lang)) guess(keyOf(typed[0]));
    }
  });
   
  function kept() {
    const old=book.regular, w=groups[old?.theme]?.[old?.level]?.[old?.index];
    return Array.isArray(w) && old.mark===mark(w) && Array.isArray(old.guesses) && Hangman.view(lang,w,old.guesses).result==null && old;
  }
  function again() {
    load();
    const old=kept();
    open(false,!slot.day || !(old && (old.guesses.length || old.mark!==slot.mark)));
  }
  $('day').onclick=()=>open(slot.day!==Soli.dealDate());
  $('new').onclick=theme.onchange=level.onchange=()=>{
    if (slot.day) return again();
    const next=()=>open(false,true);
    if (round.result!=null || !slot.guesses.length) next();
    else Soli.confirmNew(t,next,'',()=>{ theme.selectedIndex=slot.theme; level.selectedIndex=slot.level; });
  };
  $('endgo').onclick=again;
  $('hm-print').onclick=()=>window.print();
  const valid=()=>{
    const n=Hangman.letters(lang,input.value).length;
    return n>=2 && n<=12;
  };
  input.oninput=()=>{
    const ok=valid();
    form.querySelector('button').disabled=!ok;
    $('hm-error').hidden=ok || !input.value;
    if ($('hm-error').hidden) input.removeAttribute('aria-describedby');
    else input.setAttribute('aria-describedby','hm-error');
    input.setAttribute('aria-invalid',String(!$('hm-error').hidden));
  };
  const reveal=$('hm-show');
  reveal.onchange=()=>input.classList.toggle('hm-masked',Friends.local && !reveal.checked);
  function clearSecret() {
    input.value='';
    input.oninput();
    input.blur();
  }
  form.onsubmit=e=>{
    e.preventDefault();
    if (!Friends.mine || !valid()) return;
    Friends.play(input.value);
  };
  function together(s,r) {
    challenge('');
    $('hm-reveal').hidden=!Friends.local;
    reveal.checked=false;
    reveal.onchange();
    const setting=!r.round;
    form.hidden=!setting || !Friends.mine || r.end!=null;
     
    if (form.hidden && input.value) clearSecret();
    $('hm-count').hidden=word.hidden=keys.hidden=setting;
    if (setting) {
      $('endh').textContent=$('endb').textContent='';
      $('hm-status').textContent='';
      keys.replaceChildren();
      activeKeys=null;
      word.replaceChildren();
      parts.forEach(g=>g.setAttribute('opacity',0));
    } else paint(s,r.moves,r.keyboard,r.end!=null);
    waiting=setting || r.end!=null ? [] : waiting.filter(c=>!r.moves.includes(c));
    if (waiting.length) queueMicrotask(()=>{ if (Friends.mine && waiting.length) Friends.play(waiting.shift()); });
  }
  const roles=[t.secret,t.guess];
  Friends.mount(Hangman,{},together,()=>'',roles,
    (r,{done,seat,local,can})=>done?r.reason?'':why(r.round):!can || !r.round && (local || seat===r.turn)?'':local || seat===r.turn?roles[r.turn]:t.waiting,
    count);
  Friends.solo(()=>open(new URLSearchParams(location.search).has('daily')));
})();
