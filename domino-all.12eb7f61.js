 
const EndShow = (() => {
  const get = id => document.getElementById(id);
  let current;
  function reset() {
    stop();
    current?.settle?.();
    if (!current) return;
    const {board, see, back} = current;
    if (current.reveal) removeEventListener('resize',current.reveal);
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
  }

   
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cancel;
  function stop() { cancel?.(); }
  function party({board=get('board'), pictures, short=false, delay=900, label}, done) {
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
        items=await (typeof pictures==='function' ? pictures() : snapshots(board,pictures,scale,short));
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
        timer=setTimeout(()=>finish(),short?2000:12000);
        let fly=[], n=0, tick=0;
        const count=short ? 14 : typeof pictures==='function' ? Math.min(items.length,60) : 52;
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
            if (c.ivory) { x.fillStyle='#fff9e6'; x.fillRect(c.x,c.y,c.w,c.h); }
            x.drawImage(c.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.w,c.h);
            if (c.border) x.strokeRect(c.x+.5,c.y+.5,c.w-1,c.h-1);
          }
          fly=fly.filter(c=>c.x>-c.w && c.x<W);
          if (n===count && !fly.length && !short) return finish();
          frame=requestAnimationFrame(cascade);
        })();
      }
    });
  }

   
   
  async function snapshots(board,selector,scale,short) {
    const cache=new Map(), images=new Map();
    function load(src) {
      if (!images.has(src)) {
        const img=new Image(); img.src=src;
        images.set(src,img.decode().then(()=>img));
      }
      return images.get(src);
    }
    const root=getComputedStyle(board);
    const defaults=['.ghosts .decisive','.ghosts .hull,.ships .hull','.closedBox,.pieces .visited use,.line .decisive,.lit use,.line .disc,.ch-mate svg,.ch-last svg,.sg-last svg,.recent svg,.decisive svg,.last svg,.recent .stone,.recent .disc,.decisive.man,.last.p1,.last.p2',
      '#squares button svg,.sg-grid svg,.pawn svg,.marble svg,.chain svg,.rail svg,.stone:not(.empty,.reverse),.man,.die,.bgdie,.disc,.pieces use,use[href="#pebble"],.snakes .players svg,.grid .ink,.grid button.p1,.grid button.p2,.boxes [data-b]'];
    const selectors=selector || defaults;
    const items=new Set();
    for (const query of selectors) {
      for (const el of (selector ? document : board).querySelectorAll(query)) {
        if (items.size>=52) break;
        if (el.getClientRects().length && el.getBoundingClientRect().width) items.add(el);
      }
      if (short && items.size>=14) break;
    }
    async function picture(el) {
      const css=getComputedStyle(el), rect=el.getBoundingClientRect();
      const face=el.matches('.face,.mini,.hf,.mj-face,.rm-t,.stone[role=img]');
      const svg=el instanceof SVGSVGElement;
      const long=el.closest('.chain,.rail:not(.point)'), stick=el.matches('.stick'), ship=el.matches('.hull');
      const w=Math.min(innerWidth*.15,face?92:long?62:stick?19:76);
      const h=w*(ship ? .38 : long ? (el.closest('.rail') ? .5 : 2) : stick ? 5 : face ? Math.max(1.25,Math.min(1.85,el.offsetHeight/el.offsetWidth)) : 1);
      const pos={x:Math.max(0,Math.min(innerWidth-w,rect.x+(rect.width-w)/2)),
        y:Math.max(0,Math.min(innerHeight-h,rect.y+(rect.height-h)/2)),w,h};
      const url=face && (css.backgroundImage==='none'?root.getPropertyValue('--deck'):css.backgroundImage).match(/url\(["']?([^"')]+)/)?.[1].replace(/\\/g,'');  
      if (url && !el.closest('.joker')) {
        const [cols,rows]=css.backgroundSize.split(' ').map(v=>parseFloat(v)/100);
        const colsN=cols || +root.getPropertyValue('--cols') || 13, rowsN=rows||4;
        const [x,y]=el.matches('.rm-t') ? ['--x','--y'] : el.matches('.mj-face') ? ['--col','--row'] : ['--r','--s'];
        const col=Number(css.getPropertyValue(x)), row=Number(css.getPropertyValue(y));
        const image=await load(url), sw=image.width/colsN, sh=image.height/rowsN;
        return {...pos,image,sx:col*sw,sy:row*sh,sw,sh,border:true,ivory:el.matches('.rm-t,.mj-face')};
      }
      const dark=el.matches('.dark,.black,.c1,.p1'), text=el.closest('.joker')?'★':el.textContent.trim();
      const key=svg || el.matches('use')?el.outerHTML:[el.getAttribute('class'),css.backgroundColor,text,el.innerHTML].join('|');
      if (!cache.has(key)) cache.set(key,(async()=>{
        const image=document.createElement('canvas'), ctx=image.getContext('2d');
        image.width=Math.ceil(w*scale); image.height=Math.ceil(h*scale); ctx.scale(scale,scale);
        const round=el.matches('.man,.stone,.disc,.p1,.p2,.tb-hit,.tb-disc');
        const ink=el.matches('.ink'), use=el.matches('use'), tile=long || ink || !svg && !use;
        if (tile) {
          const grad=ctx.createRadialGradient(w*.32,h*.25,0,w*.45,h*.45,h*.64);
          grad.addColorStop(0,dark?'#686261':'#fffdf3'); grad.addColorStop(1,dark?'#15100e':'#d5bb8b');
          ctx.fillStyle=round?grad:css.backgroundColor==='rgba(0, 0, 0, 0)'?'#fff5d9':css.backgroundColor;
          ctx.beginPath(); ctx.roundRect(1,1,w-2,h-2,round?w/2:w*.12); ctx.fill();
          ctx.strokeStyle=ship?css.borderColor:'#583b24'; ctx.lineWidth=ship?3:1.5; ctx.stroke();
          if (ship) {
            for (let n=1;n<4;n++) {
              ctx.beginPath(); ctx.arc(w*n/4,h/2,h*.14,0,Math.PI*2); ctx.stroke();
            }
          }
        }
        if (svg || use) {
          const clone=use?document.createElementNS('http://www.w3.org/2000/svg','svg'):el.cloneNode(true);
          if (use) {
            clone.setAttribute('viewBox','-19 -19 38 38');
            clone.append(el.ownerSVGElement.querySelector('defs').cloneNode(true),el.cloneNode(true));
          }
          clone.setAttribute('width',image.width); clone.setAttribute('height',image.height);
          clone.style.color=css.color;
          if (!use) { clone.style.fill=css.fill; clone.style.stroke=css.stroke; }
          if (ink) { clone.style.fill='none'; clone.style.stroke='#294268'; clone.style.strokeWidth=6; }
          for (const [,id] of el.outerHTML.matchAll(/url\(#([\w-]+)\)/g))
            if (!clone.querySelector('#'+id) && get(id)) clone.prepend(get(id).cloneNode(true));
          for (const ref of clone.querySelectorAll('use[href^="#"]')) {
            const id=ref.getAttribute('href').slice(1);
            if (!clone.querySelector('#'+id) && get(id)) clone.prepend(get(id).cloneNode(true));
          }
          const source=new XMLSerializer().serializeToString(clone);
          ctx.drawImage(await load('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(source)),0,0,w,h);
        } else if (el.matches('.boxes [data-b]')) {
          ctx.scale(w/100,h/100);
          ctx.strokeStyle=el.classList.contains('x')?'#204e85':'#b03929';
          ctx.lineWidth=6;
          ctx.stroke(new Path2D(el.firstElementChild.getAttribute('d')));
        } else if (el.matches('.die,.bgdie')) {
          ctx.fillStyle='#32271c';
          for (const dot of el.children) {
            const [r,c]=dot.style.gridArea.split('/').map(Number);
            ctx.beginPath(); ctx.arc(w*c/4,h*r/4,w*.078,0,Math.PI*2); ctx.fill();
          }
        } else if (stick) {
          ctx.fillStyle='#ab3023'; ctx.beginPath(); ctx.arc(w/2,w/2,w/2,0,Math.PI*2); ctx.fill();
        } else if (el instanceof HTMLCanvasElement) ctx.drawImage(el,0,0,w,h);
        else if (text && !el.matches('.man')) {
          ctx.fillStyle=dark?'white':'#362313'; ctx.textAlign='center'; ctx.textBaseline='middle';
          ctx.font='bold '+w*.56+'px sans-serif'; ctx.fillText(text,w/2,h/2,w*.9);
        }
        return {image,sx:0,sy:0,sw:image.width,sh:image.height};
      })());
      return {...pos,...await cache.get(key)};
    }
    return Promise.all([...items].map(picture));
  }

  function present(words, line, won, solo = false, options = {}) {
    const {board = get('board'), panel = get(solo ? 'won' : 'end'), anchor, inline, bar} = options;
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
      board.classList.add('finished');
      see.id = 'seeResult'; see.textContent = words.see;
      back.id = 'seeTable'; back.textContent = words.back;
      if (anchor) {
        const bar = document.createElement('div'), why = document.createElement('span');
        bar.className = 'boardFinish'; bar.dir = 'auto'; why.setAttribute('role','status');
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
         
        const bottom = Math.max(see.getBoundingClientRect().bottom, board.querySelector('.seas .own')?.getBoundingClientRect().bottom || 0);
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
        if (won && (solo || bar || board.classList.contains('rummy')) && !panel.querySelector('.fan')) {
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
        see.dataset.won='true'; see.dataset.celebrate='true';
        party({...options,board,label:words.see},open);
      }
      if (solo) {
        const bar = document.createElement('div');
        bar.className = 'soloFinish'; bar.setAttribute('role','status');
        bar.append(line,see); board.before(bar);
        bar.scrollIntoView({block:'nearest'});
      }
    }
    if (anchor) current.why.textContent = line;
    if (actions) {
      (bar ? bar.querySelector('p') : get('message')).textContent = line;
      if (!actions.contains(current.see)) actions.append(current.see);
    }
  }

   
  function review(T, line, {board = get('board'), anchor = board, panel = get('end'), inline = false, won = false, ...options} = {}) {
    if (current && (current.panel !== panel || !current.see.isConnected)) reset();
    present(T.ending,line,won,false,{board,anchor,panel,inline,...options});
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
    present(T.ending,why,won,false,{short:!winners.length,pictures:['#sets .playedNow .stone,#middle .closing .stone','#sets .closing .stone','#sets .stone,#rack .stone[role=img]']});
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
  return {playTurn, closingRow, party, stop, present, review, boardSeats, hands, reset, seats, tiles};
})();
 
 
var Domino = (() => {
  const tiles=[], first=c=>Math.floor(c/10), last=c=>c%10, flip=c=>10*last(c)+first(c);
  const pips=c=>first(c)+last(c), has=(c,n)=>first(c)===n || last(c)===n;
  for(let a=0;a<=6;a++) for(let b=a;b<=6;b++) tiles.push(10*a+b);
  const next=(s,p)=>(p+(s.o.reverse?3:1))%s.hand.length;
  function start(o={},prev,rand=Math.random) {
    const stock=tiles.slice(), pairs=o.mode===2, n=pairs?4:2;
    for(let i=27;i;i--) {
      const j=Math.floor(rand()*(i+1));
      [stock[i],stock[j]]=[stock[j],stock[i]];
    }
    const hand=Array.from({length:n},()=>stock.splice(0,7));
    const lead=prev?next(prev,prev.lead):pairs?hand.findIndex(h=>h.includes(66)):Math.floor(rand()*2);
    return {o,lead,turn:lead,round:(prev?.round||0)+1,score:prev?prev.score.slice():[0,0],
      hand,stock,line:[],passes:0,missing:Array(n).fill(0)};
  }
  const ends=s=>s.line.length?[first(s.line[0]),last(s.line.at(-1))]:[];
  const draw=s=>!s.result && !s.o.mode && s.stock.length>2;
  function moves(s) {
    if(s.result) return [];
    const out=[], [l,r]=ends(s);
    for(const c of s.hand[s.turn]) {
      if(l==null) {
        if(s.o.mode!==2 || s.round>1 || c===66) out.push({c,side:0});
      } else {
        if(has(c,l)) out.push({c,side:0});
        if(has(c,r)) out.push({c,side:1});
      }
    }
    return out;
  }
  function finish(s,blocked) {
    const left=s.hand.map(h=>h.reduce((v,c)=>v+pips(c),0)), sums=left.slice(0,2);
    if(left.length===4) { sums[0]+=left[2]; sums[1]+=left[3]; }
    const win=!blocked && left.length===4?s.turn%2:sums[0]===sums[1]?-1:+(sums[1]<sums[0]);
    const points=win<0?0:sums[1-win]-(left.length===2?sums[win]:0);
    if(win>=0) s.score[win]+=points;
    s.result={blocked,left,sums,win,points,over:win>=0 && s.score[win]>=100};
  }
  function play(s,a) {
    if(s.result || !a) return false;
    const p=s.turn, h=s.hand[p], [l,r]=ends(s);
    if(a.draw) {
      if(!draw(s)) return false;
      h.push(s.stock.pop()); s.missing[p]=0;
      return true;
    }
    const options=moves(s);
    if(a.pass) {
      if(draw(s) || options.length) return false;
      s.missing[p]|=(1<<l)|(1<<r);
      if(++s.passes===s.hand.length) finish(s,true);
    } else {
      const {c,side}=a;
      if(!options.some(m=>m.c===c && m.side===side)) return false;
      h.splice(h.indexOf(c),1);
      if(side) s.line.push(first(c)===r?c:flip(c));
      else s.line.unshift(l==null || last(c)===l?c:flip(c));
      s.lastTile=side?s.line.length-1:0;
      s.passes=0;
      if(!h.length) finish(s,false);
    }
    if(!s.result) s.turn=next(s,p);
    return true;
  }
   
   
  function choose(s,level=3,rand=Math.random,weights=level===2?[1,4,2,0,0]:s.o.mode?[1,4,2,8,2]:[1,6,1,12,3]) {
    const options=moves(s);
    if(!options.length) return draw(s)?{draw:true}:{pass:true};
    if(options.length===1 || level===1) return options[Math.floor(rand()*options.length)];
    const p=s.turn, h=s.hand[p], q=next(s,p), end=ends(s);
    const own=Array(7).fill(0), unseen=Array(7).fill(7);
    function count(c,inHand) {
      for(const n of first(c)===last(c)?[first(c)]:[first(c),last(c)]) {
        unseen[n]--; if(inHand) own[n]++;
      }
    }
    for(const c of h) count(c,true);
    for(const c of s.line) count(c,false);
    const [cost,double,support,block,control]=weights;
    let high=-Infinity, best;
    for(const m of options) {
      const {c,side}=m, a=first(c), b=last(c);
      const x=end.length?(end[side]===a?b:a):a, y=end.length?end[1-side]:b;
      const live=n=>s.missing[q]>>n&1?0:unseen[n];
      const risk=live(x)+(x===y?0:live(y));
      const count=n=>own[n]-Number(has(c,n));
      const follow=count(x)+(x===y?0:count(y));
      let value=cost*pips(c)+double*(a===b)+support*follow-control*risk+block*(!risk);
      if(level===2) value+=rand()*5;
      else if(!risk && !follow && s.hand.length===2 && !draw(s)) value-=block+support*h.length;
      if(level===3 && s.hand.length===4 && s.missing[(p+2)%4]>>x&1) value-=support;
      if(value>high) { high=value; best=m; }
    }
    return best;
  }
  return {start,moves,draw,play,choose,ends,tiles,first,last,pips,flip};
})();
if(typeof module!=='undefined') module.exports=Domino;
(() => {
  const $=id=>document.getElementById(id), cfg=JSON.parse($('cfg').textContent), T=cfg.t, R=Domino;
  const lang=document.documentElement.lang, key='solicards-domino-'+lang, opt=cfg.options[0], board=$('board');
  const read=(k,d)=>{ try { return JSON.parse(Soli.store.getItem(k))??d; } catch { return d; } };
  const write=(k,v)=>{ try { Soli.store.setItem(k,JSON.stringify(v)); } catch {} };
  const quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const look={table:'green',cards:'classic',...read('solicards-look',{})};
  const paint=()=>{ for(const k in look) document.documentElement.dataset[k]=look[k]; };
  let mode=read(key+'-mode',opt.def), level=read(key+'-opt',2), s=read(key), picked, timer;
  const mine=()=>!s.result && !s.turn, pairs=()=>s.o.mode===2;
  const seatEditor=EndShow.boardSeats(T,()=>T.seats || [T.you,T.cpu],()=>{ render(); });
  const names=()=>(pairs()?T.seats:[T.you,T.cpu]).map((v,p)=>seatEditor.name(p,v)), teams=()=>pairs()?T.teams:names();
  const face=n=>['','4','08','048','0268','02468','023568'][n].split('').map(i=>
    `<circle cx="${5+i%3*7}" cy="${5+Math.floor(i/3)*7}" r="2.65"/>`).join('');
  const tile=c=>`<svg viewBox="0 0 24 48" role="img" aria-label="${R.first(c)} · ${R.last(c)}">
    ${face(R.first(c))}<path d="M2 24H22" stroke="#95866c" stroke-width=".8"/><circle cx="12" cy="24" r="1.25" fill="#b28b4d"/>
    <g transform="translate(0 24)">${face(R.last(c))}</g></svg>`;
  board.innerHTML='<div class="players"></div><div class="chain"></div><div class="prompt" aria-live="polite"></div><div class="stones"></div>';
  const part=k=>board.querySelector('.'+k), chain=part('chain');
   
   
  function layout(limit) {
    let x=0,y=0,d=1,lo=0,hi=0;
    const items=[];
    s.line.forEach((c,i)=>{
      const w=c%11?2:1, bend=w===2 && i<s.line.length-1 && (d>0?x:limit-x)+w>limit;
      const cx=x+d*(bend ? .5 : w/2), cy=y+(bend?1.12:0);
      items.push({c,x:cx,y:cy,angle:bend || w===1?0:-90*d});
      lo=Math.min(lo,cx-(bend ? .5 : w/2)); hi=Math.max(hi,cx+(bend ? .5 : w/2));
      if(bend) { d=-d; y+=2.24; } else x+=d*w;
    });
    const scale=Math.min((chain.clientWidth-92)/(hi-lo), (chain.clientHeight-6)/(y+2),look.cards==='big'?62:52);
    return {items,scale,mid:(lo+hi)/2,x,y,d};
  }
  function line() {
    if(!s.line.length) {
      chain.textContent=s.turn?names()[s.turn]:pairs() && s.round===1?T.six:T.lead;
      return;
    }
    let fit=layout(6);
    for(let n=7;n<=56;n++) {
      const t=layout(n);
      if(t.scale>fit.scale || t.scale===fit.scale && t.y<fit.y) fit=t;
    }
    const {items,scale:u,mid,x,y,d}=fit;
    const at=(a,b)=>`left:calc(50% + ${(a-mid)*u}px);top:calc(50% + ${(b-y/2)*u}px)`;
    chain.style.setProperty('--unit',u+'px');
    chain.innerHTML=items.map((t,i)=>`<div class="${s.result && i===s.lastTile?'decisive':''}" style="${at(t.x,t.y)};rotate:${t.angle}deg">${tile(t.c)}</div>`).join('')+
      R.ends(s).map((v,i)=>`<button data-side="${i}" style="${at(i?x+d*23/u:-23/u,i?y:0)}" ${picked==null?'disabled':''}>${v}</button>`).join('');
  }
  function render() {
    const moves=R.moves(s), can=mine(), h=s.hand[0], size=h.length;
    const seats=pairs()?[1,2,3]:[1], n=s.hand.length;
    const passed=p=>((s.turn-p)*(s.o.reverse?-1:1)+n)%n;
    board.classList.toggle('crowded',size>7);
    part('players').innerHTML=seats.map(p=>`<div class="${s.turn===p?'on':''}">${names()[p]} · ${s.hand[p].length}
      <div>${s.result?s.hand[p].map(tile).join(''):passed(p) && passed(p)<=s.passes?T.passed:'<i></i>'.repeat(s.hand[p].length)}</div></div>`).join('');
    line();
    const draw=R.draw(s), pass=!draw && !moves.length;
    const text=s.result?'':!can?(s.line.length?names()[s.turn]:''):picked!=null?T.pick:moves.length?T.play:draw?T.need:T.stuck;
    part('prompt').innerHTML=`<span>${text}</span>`+(!s.result && (draw || pass)?
      `<button id="${draw?'draw':'pass'}" ${can?'':'disabled'}>${draw?T.take+' · '+s.stock.length:T.pass}</button>`:'');
    part('stones').style.setProperty('--cols',Math.max(7,Math.ceil(size/2)));
    part('stones').innerHTML=h.map(c=>`<button data-c="${c}" aria-pressed="${picked===c}"
      ${can && moves.some(m=>m.c===c)?'':'disabled'}>${tile(c)}</button>`).join('');
    $('scoreline').innerHTML=`<span>${opt.names[opt.values.indexOf(s.o.mode)]} · 100</span>`+
      teams().map((t,i)=>`<span>${t} <b>${s.score[i]}</b></span>`).join('');
    $('hint').disabled=!can;
    board.dataset.turn = mine() ? 'me' : '';
    if(s.result) report();
  }
  function report() {
    const {blocked,left,sums,win,points,over}=s.result;
    $('endh').textContent=over?(win?T.lost:T.victory):blocked?T.blocked:T.handEnd;
    $('endb').innerHTML=(over && blocked?'<p>'+T.blocked+'</p>':'')+
      (!blocked && s.lastTile!=null?'<div class="remain"><span>'+T.ending.out+'</span>'+tile(s.line[s.lastTile])+'</div>':'')+
      s.hand.map((h,p)=>`<div class="remain"><span>${names()[p]} · ${left[p]}</span><div>${h.map(tile).join('')}</div></div>`).join('')+
      `<table><thead><tr><th></th><th>${T.leftover}</th><th>+</th><th>${T.sum}</th></tr></thead><tbody>`+
      teams().map((t,i)=>`<tr class="${win===i?'winner':''}"><th>${t}</th><td>${sums[i]}</td><td>${win===i?points:0}</td><td>${s.score[i]}</td></tr>`).join('')+
      '</tbody></table>'+(win<0?'<p>'+T.tie+'</p>':'');
    $('endgo').textContent=over?T.again:T.next; $('endgo').onclick=()=>deal(over);
    const outcome=win<0 ? T.tie : teams()[win]+' +'+points;
    EndShow.review(T,blocked ? [T.blocked,sums.join(' : '),outcome].join(' · ') :
      names()[s.turn]+' · '+T.ending.out+' · '+(pairs() || win<0 ? outcome : '+'+points),{won:win===0,short:!over});
  }
  function update() {
    clearTimeout(timer); picked=null; write(key,s); render();
    if(!s.result && s.turn) timer=Computer.schedule(()=>move(R.choose(s,level)),quiet?15:650);
  }
  function move(a) {
    const human=mine();
    if(!R.play(s,a)) return;
    if(human) Soli.played();
    update();
  }
  function deal(fresh) {
    EndShow.reset();
    Computer.reset();
    $('end').hidden=true; board.closest('.desk').inert=false;
    s=fresh?R.start({mode,reverse:lang==='es'}):R.start(s.o,s); update();
  }
  board.onclick=e=>{
    const b=e.target.closest('button');
    if(!mine() || !b || b.disabled) return;
    if(b.id==='draw' || b.id==='pass') return move({[b.id]:true});
    if(b.dataset.side!=null) return move({c:picked,side:+b.dataset.side});
    const c=+b.dataset.c, list=R.moves(s).filter(a=>a.c===c);
    if(list.length===1) return move(list[0]);
    picked=picked===c?null:c; render();
    if(picked!=null) chain.querySelector('button').focus({preventScroll:true});
  };
  $('hint').onclick=()=>{
    if(!mine()) return;
    const a=R.choose(s);
    picked=R.moves(s).filter(m=>m.c===a.c).length===2?a.c:null; render();
    const b=a.draw?$('draw'):a.pass?$('pass'):board.querySelector('[data-c="'+a.c+'"]');
    b.classList.add('advice');
    if(picked!=null) chain.querySelector('[data-side="'+a.side+'"]').classList.add('advice');
  };
  $('opt').value=level;
  $('opt').onchange=e=>write(key+'-opt',level=+e.target.value);
  $('new').onclick=()=>{ if(confirm(T.sure)) deal(true); };
  const panel=$('rulesBox'), sty=$('sty');
  panel.innerHTML=`<h2>${T.rules}</h2><label class="opt"><span>${opt.label}</span><select data-o="mode">${opt.values.map((v,i)=>
    `<option value="${v}" ${mode===v?'selected':''}>${opt.names[i]}</option>`).join('')}</select></label>
    <p class="note">${T.rulesNote}</p><button class="done">${T.done}</button>`;
  $('rules').onclick=()=>{ seatEditor.edit(panel); panel.showModal(); };
  panel.onchange=e=>write(key+'-mode',mode=+e.target.value);
  panel.onclick=e=>{ if(e.target===panel || e.target.closest('.done')) panel.close(); };
  sty.classList.add('dominoStyle'); $('style').setAttribute('aria-label',T.theme);
  sty.innerHTML=['table','cards'].map((k,i)=>'<div>'+ (i?['classic','big']:['green','blue','wine','night']).map((v,j)=>
    `<button class="sw sw-${k}" data-k="${k}" data-v="${v}" aria-label="${T.styles[4*i+j]}">${i?tile(46):''}</button>`).join('')+'</div>').join('');
  $('style').onclick=()=>sty.showModal();
  sty.onclick=e=>{
    const b=e.target.closest('button');
    if(!b) { if(e.target===sty) sty.close(); return; }
    look[b.dataset.k]=b.dataset.v; write('solicards-look',look); paint(); render();
  };
  $('end').classList.add('dominoEnd'); $('end').querySelector('.fan').remove();
  paint(); if(s) update(); else deal(true);
  new ResizeObserver(line).observe(chain);
})();
