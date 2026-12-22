 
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
    const {board, see, back} = current;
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

  function present(words, line, won, solo = false, options = {}) {
    const {board = get('board'), panel = get(solo ? 'won' : 'end'), anchor, inline, bar, cards = true, cascade = false} = options;
    const actions = solo || anchor ? null : bar || get('actions');
    if (!current) {
      const see = document.createElement('button'), back = document.createElement('button');
      const desk = board.closest('.desk'), dialog = panel instanceof HTMLDialogElement;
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
        bar.className = 'boardFinish'; bar.dir = 'auto';
        current.why = why; bar.append(why,see); anchor.after(bar);
        panel.append(back);
      } else panel.querySelector(solo ? '#again' : '#endgo').after(back);
       
       
      const reveal = () => requestAnimationFrame(() => {
        if (!see.isConnected || (dialog ? panel.open : !panel.hidden)) return;
        const row=board.querySelector('.closingRow');
        if (row) {
          row.scrollIntoView({block:'nearest',behavior:'instant'});
          return;
        }
        const top = board.getBoundingClientRect().top;
         
         
        const bottom = Math.max(...[see, board.querySelector('.seas .own'), bar && get('scoreline')].map(e => e?.getBoundingClientRect().bottom || 0));
        if (bottom > innerHeight || top < 0 && bottom-top < innerHeight)
          scrollBy({top:Math.max(top-6,bottom-innerHeight+12),behavior:'instant'});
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
        back.focus({preventScroll:!inline}); panel.scrollTop = 0;
        const report=panel.querySelector('#endb');
        if (report) report.scrollTop = 0;
        const list = panel.querySelector('.sk-list');
        if (list) list.scrollTop = list.scrollHeight;
      }
      back.onclick = () => {
        hide();
        see.focus({preventScroll:!solo});
        if (!solo) reveal();
      };
      see.onclick = open;
      if (won && !reduced()) {
        see.dataset.won='true';
        if (cascade) {
          see.dataset.celebrate='true';
          party({...options,board,label:words.see},open);
        } else if (inline) open();
        else rest(open);
      }
      if (solo) {
        const bar = document.createElement('div');
        bar.className = 'soloFinish';
        bar.append(line,see); board.before(bar);
        bar.scrollIntoView({block:'nearest'});
      }
    }
    if (anchor) current.why.textContent = line;
     
    if ((solo || anchor || bar) && result.textContent!==line) result.textContent=line;
    if (actions) {
      const message = bar ? bar.querySelector('p') : get('message');
      if (message.textContent!==line) message.textContent=line;
      if (!actions.contains(current.see)) actions.append(current.see);
    }
  }

   
  function review(T, line, {board = get('board'), anchor = board, panel = get('end'), inline = false, won = false, ...options} = {}) {
    if (current && (current.panel !== panel || !current.see.isConnected)) reset();
    present(T.ending,line,won,false,{board,anchor,panel,inline,cards:false,...options});
  }

  function hands(sets, names, points, face, groups=[]) {
    return '<div class="endHands">' + sets.map((hand,i) =>
      '<section><header>'+names[i]+ ' · '+points[i]+'</header>'+combinations(groups[i] || [])+'<div class="leftovers">'+hand.map(c=>face(c)).join('')+'</div></section>'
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
      T.tags = T.names.map((name,i) => {
        if (positions || innerWidth > 760 || !i || n === 2 || clean(custom[i]) || i === 2 && T.partner) return name;
        return T.shortSeats[n === 3 && i === 2 ? 2 : i-1];
      });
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
    row.style.left=Math.max(0,Math.min(b.width-row.offsetWidth,at.left+at.width/2-b.left-row.offsetWidth/2))+'px';
    const width=pieces[0].offsetWidth;
    const overlap=Math.min(3,(b.width-26-width*pieces.length)/Math.max(1,pieces.length-1));
    spread.style.setProperty('--overlap',overlap+'px');
    let index=0, delay=1500+Math.max(0,cards.length-4)*100;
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
    get('endb').insertAdjacentHTML('beforeend',hands(leftovers,T.names,pts,tile,bySeat));
    if (c>=0) {
      get(discard).classList.add('closing');
      plays.push({cards:[c],target:get(discard).querySelector('.stone')});
    }
    if (!won && p>0) closingRow(get('rivals').children[get('out1')?3-p:p-1] || get('rivals'),line,plays,tile);
    get('sets').querySelector('.closing')?.scrollIntoView({block:'nearest'});
  }
  return {playTurn, closingRow, rest, stop, present, review, boardSeats, hands, reset, seats, tiles};
})();
 
 
var Mill = (() => {
  const full=0xffffff, lines=[], near=Array(24).fill(0), pairs=near.map(()=>[]);
  const at=i=>1<<i, index=b=>31-Math.clz32(b);
  function count(b) {
    b-=(b>>>1)&0x555555;
    b=(b&0x333333)+((b>>>2)&0x333333);
    b=(b+(b>>>4))&0x0f0f0f;
    return (b*0x010101>>>16)&255;
  }
  function line(a,b,c) {
    const mask=at(a)|at(b)|at(c);
    lines.push(mask);
    for (const i of [a,b,c]) pairs[i].push(mask^at(i));
    near[a]|=at(b); near[c]|=at(b); near[b]|=at(a)|at(c);
  }
  for (let i=0;i<24;i+=2) line(i,i+1,i%8===6?i-6:i+2);
  for (let i=1;i<8;i+=2) line(i,i+8,i+16);
  function mills(b) {
    let mask=0;
    for (const l of lines) if ((b&l)===l) mask|=l;
    return mask;
  }
  function start({fly=true,protect=false,brazil=false}={}) {
    return {b:[0,0],turn:0,hand:18,fly,protect,brazil,quiet:0,history:[],historySize:0,last:null};
  }
  const flying=(s,p=s.turn)=>!s.hand && s.fly && count(s.b[p])===3;
  function moves(s) {
    const us=s.b[s.turn], them=s.b[1-s.turn], empty=full^(us|them), list=[];
    const free=s.hand || flying(s);
    let takes;
    for (let left=s.hand?0:us;;left&=left-1) {
      const bit=left&-left, from=index(bit), rest=us^bit;
      for (let targets=empty&(free?full:near[from]);targets;targets&=targets-1) {
        const to=index(targets&-targets), [a,b]=pairs[to];
        if ((rest&a)===a || (rest&b)===b) {
          takes ??= (them&~mills(them)) || (s.protect?0:them);
          for (let t=takes;t;t&=t-1) list.push({from,to,take:index(t&-t),mill:true});
          if (!takes) list.push({from,to,take:-1,mill:true});
        } else list.push({from,to,take:-1,mill:false});
      }
      if (!left || !(left&(left-1))) break;
    }
    return list;
  }
  function after(s,m,path) {
    const p=s.turn, turn=1-p, b=s.b.slice(), hand=Math.max(0,s.hand-1);
    if (m.from>=0) b[p]^=at(m.from);
    b[p]|=at(m.to);
    if (m.take>=0) b[turn]^=at(m.take);
    const quiet=s.hand || m.mill ? 0 : s.quiet+1;
     
    const key=(b[0]*0x1000000+b[1])*2+turn;
     
     
    const n=s.hand || m.take>=0 ? 0 : s.historySize;
    const history=hand?[]:n===0?[key]:path?s.history:s.history.slice();
    const length=hand?0:n+1;
    let repeats=1;
    if (n) {
      history[n]=key;
      for (let i=n-2;i>=0;i-=2) if (history[i]===key) repeats++;
    }
    const draw=repeats>=3 || quiet>=50 || s.brazil && length>10 && count(b[0])===3 && count(b[1])===3;
    return {b,turn,hand,fly:s.fly,protect:s.protect,brazil:s.brazil,quiet,history,historySize:length,draw,last:m};
  }
  function result(s) {
    const a=s.b[s.turn], b=s.b[1-s.turn];
    if (count(a)+Math.ceil(s.hand/2)<3) return 1-s.turn;
    if (!s.hand && !flying(s)) {
      let left=a;
      while (left && !(near[index(left&-left)]&~(a|b))) left&=left-1;
      if (!left) return 1-s.turn;
    }
    return s.draw ? -1 : null;
  }
   
   
  function threats(s) {
    const a=s.b[s.turn], b=s.b[1-s.turn], free=s.hand || flying(s);
    let n=0;
    for (const l of lines) {
      const gap=l&~a;
      if (!(l&b) && gap && !(gap&(gap-1)) && (free || near[index(gap)]&a&~l)) n++;
    }
    return n;
  }
  function value(s) {
    const a=s.b[s.turn], b=s.b[1-s.turn];
    let v=120*(count(a)-count(b));
    for (let left=a|b;left;left&=left-1) {
      const bit=left&-left, adj=near[index(bit)];
      v+=(a&bit?1:-1)*(s.hand?7*count(adj):4*count(adj&~(a|b)));
    }
    for (const l of lines) {
      if (!(l&b) && count(l&a)===2) v+=13;
      if (!(l&a) && count(l&b)===2) v-=13;
    }
    return v;
  }
  function choose(s,level,rand=Math.random,block=true) {
    const hard=level===3, end=performance.now()+48;
    let list=moves(s);
    if (level===1 && (!block || rand()<.25)) {
      const captures=list.filter(m=>m.mill);
      if (captures.length && rand()<.75) list=captures;
      return list[Math.floor(rand()*list.length)];
    }
    for (let i=list.length-1;i;i--) {
      const j=Math.floor(rand()*(i+1));
      [list[i],list[j]]=[list[j],list[i]];
    }
    if (!hard) {
      let best=-Infinity, pick;
      for (const m of list) {
        const t=after(s,m), v=result(t)===s.turn?10000:-value(t)-(block?48*threats(t):0);
        if (v>best) { best=v; pick=m; }
      }
      return pick;
    }
     
     
    let rank=-Infinity, candidates=[];
    for (const m of list) {
      const t=after(s,m), r=result(t);
      if (r===s.turn) return m;
      const v=32*+m.mill-(r===-1?0:threats(t));
      if (v>rank) { rank=v; candidates=[]; }
      if (v===rank) candidates.push(m);
    }
    list=candidates;
    if (s.hand>=15 && list.some(m=>count(near[m.to])===4)) list=list.filter(m=>count(near[m.to])===4);
    if (list.length===1) return list[0];
    const stop={}, win=10000;
    let left=3600, pick=list[0];
    function search(t,d,lo,hi,ply) {
      if (--left<0 || !(left%16) && performance.now()>end) throw stop;
      const r=result(t);
      if (r!=null) return r===-1?0:ply-win;
      if (!d) return value(t);
      const ms=moves(t);
      let best=-Infinity;
      for (let capture=1;capture>=0;capture--) for (const m of ms) {
        if (+m.mill!==capture) continue;
        const v=-search(after(t,m,true),d-1,-hi,-lo,ply+1);
        if (v>best) best=v;
        if (v>lo) lo=v;
        if (lo>=hi) return best;
      }
      return best;
    }
    try {
      for (let depth=1;depth<=7;depth++) {
        let best=-Infinity, next;
        for (const m of list) {
          const v=-search(after(s,m),depth-1,-Infinity,-best,1);
          if (v>best) { best=v; next=m; }
        }
        pick=next;
        if (Math.abs(best)>win-100) break;
        list.splice(list.indexOf(pick),1); list.unshift(pick);
      }
    } catch (e) { if (e!==stop) throw e; }
    return pick;
  }
  return {start,moves,after,result,choose,count,mills,lines,near,flying};
})();
if (typeof module!=='undefined') module.exports=Mill;
 
(() => {
  const $=id=>document.getElementById(id), cfg=JSON.parse($('cfg').textContent), T=cfg.t;
  const lang=document.documentElement.lang, key='solicards-mill-'+lang, board=$('board');
  const read=(k,d)=>{ try { return JSON.parse(Soli.store.getItem(key+k)) ?? d; } catch { return d; } };
  const write=(k,v)=>{ try { Soli.store.setItem(key+k,JSON.stringify(v)); } catch {} };
  const rules={fly:true,protect:false,...read('-rules',{})}, saved=read('',{}), wins=saved.wins||[0,0];
  let {S,from=-1,to=-1}=saved, level=read('-opt',2), timer, list, winner, hint;
  const save=()=>!Friends.active && write('',{S,from,to,wins});
  const stone=p=>'<i class="disc'+(p?' black':'')+'"></i>';
  const points=Mill.near.map((_,i)=>{
    const d=3-(i>>3), x=3+d*[-1,0,1,1,1,0,-1,-1][i%8], y=3+d*[-1,-1,-1,0,1,1,1,0][i%8];
    return {x:60+x*100,y:60+y*100,label:'abcdefg'[x]+(7-y)};
  });
  board.innerHTML='<div class="players"></div><div class="grid"></div><div class="message" role="status"></div>';
  const grid=board.children[1], score=$('scoreline');
  const routes=()=>list.filter(m=>m.from===from && (to<0 || m.to===to));
  const title=()=>winner===-1?T.draw:winner?T.lost:T.won;
  function render() {
    const me=Friends.active?Friends.me():0, mine=winner==null && S.turn===me, taking=to>=0, b=S.b.slice(), last=S.last;
    if (taking) {
      if (from>=0) b[me]^=1<<from;
      b[me]|=1<<to;
    }
    function side(p) {
      const n=(S.hand+p)>>1, left=n-(taking && from<0 && p===me?1:0);
      return '<span>'+stone(p)+(Friends.active?Friends.name(p):p?T.cpu:T.you)+' <b>'+(Mill.count(b[p])+left)+'</b>'+
        (S.hand?'<small>'+T.reserve+' '+left+'</small>':'')+'</span>';
    }
    board.firstChild.innerHTML=side(0)+side(1);
    score.innerHTML='<span>'+T.wins+' <b>'+wins[0]+'</b></span><span>'+T.losses+' <b>'+wins[1]+'</b></span>';
    board.lastChild.textContent=winner!=null?'':!mine?T.thinking:taking?Friends.active?T.friendTake:T.take:S.hand?T.place:
      Mill.flying(S)?T.fly:from>=0?T.land:T.move;
    $('hint').disabled=!mine;
    const starts=new Set(list.map(m=>m.from)), targets=new Set(routes().map(m=>taking?m.take:m.to));
    const dest=taking?to:from<0?last?.to:null, owner=taking?me:1-S.turn;
    let closed=0;
    for (const l of Mill.lines) if (dest!=null && (l&1<<dest) && (l&b[owner])===l) closed|=l;
    grid.innerHTML=points.map(({x,y,label},i)=>{
      const bit=1<<i, p=b[0]&bit?0:b[1]&bit?1:-1;
      const start=mine && !taking && starts.has(i), target=mine && targets.has(i);
      const cls=[i===hint?'tip':'',from===i && !taking?'chosen':'',target?(taking?'take':from>=0?'target':''):'',
        closed&bit?'line':i===dest?'recent':'',from<0 && !taking && last?.take===i?'removed':''].join(' ');
      return '<button data-i="'+i+'" style="left:'+x/7.2+'%;top:'+y/7.2+'%" class="'+cls+'" aria-label="'+
        label+(p<0?'':' '+(Friends.active?Friends.name(p):p?T.cpu:T.you))+'"'+(target || start?'':' disabled')+'>'+(p<0?'':stone(p))+'</button>';
    }).join('');
    board.dataset.turn=winner!=null?'end':mine?'me':'cpu';
  }
  function finish() {
    const end=$('end');
    end.querySelector('.fan').hidden=true;
    $('endh').textContent=title();
    $('endb').innerHTML='<div class="mill-end">'+(winner===-1?stone(0)+stone(1):stone(winner))+'</div><p>'+T.wins+' '+wins[0]+' · '+T.losses+' '+wins[1]+'</p>';
    $('endgo').textContent=T.again;
    EndShow.review(T,winner<0 ? T.draw : title()+' · '+(Mill.count(S.b[S.turn])+Math.ceil(S.hand/2)<3 ? T.ending.few : T.ending.blocked),{won:winner===0});
  }
  function update(count=false) {
    clearTimeout(timer);
    list=Mill.moves(S); winner=Mill.result(S);
    if (count && winner!=null && winner>=0) wins[winner]++;
    save(); render();
    if (winner!=null) timer=setTimeout(finish,700);
    else if (S.turn) timer=Computer.schedule(()=>play(Mill.choose(S,level)),650);
  }
  function play(m) {
    if (Friends.play([m.from,m.to,m.take])) return;
    if (!S.turn) Soli.played();
    S=Mill.after(S,m); from=to=-1; hint=null; update(true);
  }
  grid.onclick=e=>{
    const el=e.target.closest('button');
    if (!el || el.disabled) return;
    const i=+el.dataset.i;
    hint=null;
    if (to>=0) return play(routes().find(m=>m.take===i));
    if (S.b[Friends.active?Friends.me():0]&1<<i) from=from===i?-1:i;
    else {
      const m=routes().find(m=>m.to===i);
      if (m.take<0) return play(m);
      to=i;
    }
    save(); render();
    if (!e.detail) grid.querySelector('.take,.target,button:enabled')?.focus({preventScroll:true});
  };
  $('hint').onclick=()=>{
    if (to>=0) hint=routes()[0].take;
    else {
      const m=Mill.choose(S,3);
      from=m.from; hint=m.to;
    }
    render();
  };
  function fresh() {
    EndShow.reset();
    Computer.reset();
    S=Mill.start({...rules,brazil:lang==='pt'}); from=to=-1; hint=null; update();
  }
  const sure = document.createElement('dialog');
  sure.className='sure';
  sure.innerHTML='<p>'+T.sure+'</p><div><button>'+T.keep+'</button><button class="go">'+T.neu+'</button></div>';
  document.body.append(sure);
  sure.onclick = e => {
    if (e.target===sure || e.target.closest('button')) sure.close();
    if (e.target.closest('.go')) fresh();
  };
  $('new').onclick = () => (S.last || to>=0) && winner==null ? sure.showModal() : fresh();
  $('endgo').onclick = () => { $('end').hidden=true; board.closest('.desk').inert=false; fresh(); };
  $('opt').value=level;
  $('opt').onchange = e => { level=+e.target.value; write('-opt',level); };
  const panel=$('rulesBox');
  $('rules').onclick = () => {
    panel.innerHTML='<h2>'+T.rules+'</h2>'+cfg.options.map(o=>'<label class="opt">'+
      '<input type="checkbox" data-o="'+o.id+'"'+(rules[o.id]?' checked':'')+'>'+
      '<span>'+o.label+'<small>'+o.note+'</small></span></label>').join('')+
      '<p class="note">'+T.rulesNote+'</p><button class="done">'+T.done+'</button>';
    panel.showModal();
  };
  panel.onchange = ({target:b}) => { rules[b.dataset.o]=b.checked; write('-rules',rules); };
  panel.onclick = e => { if (e.target===panel || e.target.closest('.done')) panel.close(); };
  const root=document.documentElement, sty=$('sty'), look={table:'green',back:'red',cards:'classic'};
  try { Object.assign(look,JSON.parse(Soli.store.getItem('solicards-look'))); } catch {}
  const paint = () => { for (const k in look) root.dataset[k]=look[k]; };
  paint();
  sty.innerHTML=Object.entries({table:['green','blue','wine','night'],back:['red','blue','green','black'],cards:['classic','big']}).map(([k,vs]) =>
    '<div data-row="'+k+'">'+vs.map(v=>'<button class="sw sw-'+k+'" data-k="'+k+'" data-v="'+v+'" aria-label="'+(T.styles?.[k]||k)+' '+(T.styles?.[v]||v)+'"></button>').join('')+'</div>').join('');
  sty.onclick = e => {
    if (e.target===sty) return sty.close();
    const b=e.target.closest('button'); if (!b) return;
    look[b.dataset.k]=b.dataset.v; paint();
    try { Soli.store.setItem('solicards-look',JSON.stringify(look)); } catch {}
  };
  $('style').onclick=()=>sty.showModal();
  Friends.mount(Mill,rules,s=>{
    clearTimeout(timer); S=s; list=Mill.moves(S); winner=Mill.result(S);
    from=to=-1; hint=null; render();
  },({last:m})=>(m.from<0?'':points[m.from].label+' → ')+points[m.to].label+(m.take<0?'':' × '+points[m.take].label));
  Friends.solo(()=>{ if (S) update(); else fresh(); });
})();
