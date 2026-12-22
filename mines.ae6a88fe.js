 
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
 
function minefield(level) {
  const [w, h, count] = [[9, 9, 10], [16, 16, 40], [30, 16, 99]][level], size = w * h;
  const near = Array.from({ length: size }, (_, i) => {
    const a = [];
    for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) {
      const j = i + y * w + x;
      if (j >= 0 && j < size && i % w + x >= 0 && i % w + x < w && j !== i) a.push(j);
    }
    return a;
  });
  function solve(board, first, visible) {
     
    const state = new Uint8Array(size), todo = [], edge = new Set(), mines = [];
    let left = size - count, hint;
    function put(i, mine, a, b) {
      if (state[i]) return;
      if (visible && !mine && visible[i] !== 1) { hint ||= { i, a, b, mines }; return; }
      state[i] = mine ? 2 : 1;
      if (mine) mines.push(i);
      else { left--; todo.push(i); }
      for (const j of near[i]) if (state[j] === 1) todo.push(j);
    }
    if (visible) visible.forEach((v, i) => { if (v === 1) put(i, false); });
    else put(first, false);
    while (left && !hint) {
      while (todo.length && !hint) {
        const i = todo.pop(); let n = board[i], k = 0;
        for (const j of near[i]) { if (!state[j]) k++; else if (state[j] === 2) n--; }
        if (n && n < k) { edge.add(i); continue; }
        edge.delete(i);
        if (k) for (const j of near[i]) put(j, n > 0, i);
      }
      if (!left || hint) break;
      if (mines.length === count) {
        for (let i = 0; i < size; i++) put(i, false);
        break;
      }
       
       
      const sets = [];
      for (const i of edge) {
        const u = []; let n = board[i];
        for (const j of near[i]) { if (!state[j]) u.push(j); else if (state[j] === 2) n--; }
        sets.push({ i, u, n });
      }
      for (const a of sets) for (const b of sets) {
        if (a === b || a.n < b.n || Math.abs(a.i - b.i) > 2 * w + 2) continue;
        let diff = a.n - b.n;
        for (const j of a.u) if (!b.u.includes(j) && --diff < 0) break;
        if (diff) continue;
        for (const j of a.u) if (!b.u.includes(j)) put(j, true, a.i, b.i);
        for (const j of b.u) if (!a.u.includes(j)) put(j, false, a.i, b.i);
        if (hint) return hint;
      }
      if (!todo.length) break;
    }
    return visible ? hint : left === 0;
  }
  function deal(first, seed) {
    const pool = near.map((_, i) => i).filter((i) => i !== first && !near[first].includes(i));
    for (;;) {
      const board = Array(size).fill(0);
      for (let i = 0; i < count; i++) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        const k = i + Math.floor(seed / 4294967296 * (pool.length - i));
        [pool[i], pool[k]] = [pool[k], pool[i]];
        board[pool[i]] = -1;
        for (const j of near[pool[i]]) if (board[j] >= 0) board[j]++;
      }
      if (solve(board, first)) return board;
    }
  }
  return { w, h, size, count, near, deal, solve };
}
if (typeof module !== 'undefined') module.exports = minefield;

if (typeof document !== 'undefined') (() => {
  const $ = (id) => document.getElementById(id), t = JSON.parse($('cfg').textContent), grid = $('field'), key = 'solicards-mines';
  const read = (suffix = '') => { try { return JSON.parse(Soli.store.getItem(key + suffix)); } catch { return null; } };
  const write = (suffix, x) => { try { Soli.store.setItem(key + suffix, JSON.stringify(x)); } catch {   } };
  const challenge = Soli.challenge(t, 'mines');
  const best = read('-best') || {}, clock = (s) => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  const icon = (id) => '<svg aria-hidden="true"><use href="#' + id + '"/></svg>';
  const phone = matchMedia('(max-width:760px)');
  let f, g, cells, flag, over, tip, order, past, start, clockTimer;
  const games = Soli.games(key,t,openGame);
  const save = () => games.save(over ? { level: g.level } : { ...g, past });
  function openGame(date) {
    if (g && !over) save();
    const s = games.select(date);
    fresh(s?.level ?? (date ? 1 : games.active?.level || 0), date, s);
  }
  function fresh(level, date = '', saved) {
    games.select(date);
    clearInterval(clockTimer); clockTimer = 0;
    f = minefield(level);
    g = saved || { level, date, board: null, seen: Array(f.size).fill(0), sec: 0 };
    past = saved?.past || []; over = flag = false; tip = null;
    $('opt').value = level; EndShow.reset(); $('resultBox').close();
    challenge(g.date);
    $('day').setAttribute('aria-pressed', !!g.date);
    $('mine-week').innerHTML = saved && g.date ? Soli.week(t.streak) : '';
    cells = g.seen.map((_, i) => {
      const e = document.createElement('button'); e.dataset.i = i; e.tabIndex = i ? -1 : 0; return e;
    });
    layout(); draw();
    if (date && !saved) { play(7 * f.w + 7); past = []; stats(); save(); }
    else save();
  }
  function layout() {
    const turn = phone.matches && g.level === 2, cols = turn ? f.h : f.w;
    order = cells.map((_, i) => turn ? Math.floor(i / cols) + i % cols * f.w : i);
    grid.style.setProperty('--cols', cols); grid.className = 'level' + g.level;
    grid.replaceChildren(...order.map((i) => cells[i]));
    const hard = $('opt').options[2];
    hard.textContent = hard.textContent.replace(/30×16|16×30/, turn ? '16×30' : '30×16');
    $('pan').scrollTo(0, 0);
  }
  phone.onchange = layout;
  function stats() {
    $('time').textContent = clock(g.sec);
    $('left').textContent = f.count - g.seen.filter((v) => v === 2).length;
    $('best').textContent = best[g.level] == null ? '· · ·' : clock(best[g.level]);
    $('flag').setAttribute('aria-pressed', flag); $('flag').disabled = $('hint').disabled = !!over;
    $('undo').disabled = !past.length || over === 'win';
  }
  function draw() {
    syncClock();
    stats();
    const proven = new Set(tip?.mines);
    cells.forEach((e, i) => {
      const v = g.seen[i], n = g.board?.[i], mine = over && n === -1;
      const state = v === 1 ? 'open' : v === 2 || over === 'win' ? 'marked' : mine ? 'mine' : 'closed';
      const cls = state + (over==='win' && i===g.last ? ' decisive' : '') + (over && v === 2 && !mine ? ' wrong' : '') + (over && i === g.hit ? ' hit' : '') +
        (tip?.i === i ? ' safe' : tip?.a === i || tip?.b === i ? ' clue' : proven.has(i) ? ' proven' : '');
      if (e.className === cls) return;
      e.className = cls;
      if (v === 1) { e.dataset.n = n; e.textContent = n || (tip?.a === i ? '0' : ''); }
      else e.innerHTML = state === 'closed' ? '' : icon(state === 'marked' ? 'pennant' : 'bomb');
      e.setAttribute('aria-label', (1 + Math.floor(i / f.w)) + ', ' + (1 + i % f.w) + ' · ' + (v === 1 ? n : state === 'marked' ? t.flag : mine ? t.mine : t.closed));
    });
    $('note').textContent = tip ? (g.seen[tip.i] === 2 ? t.remove + ' ' : '') +
      (!g.board ? t.first : tip.b != null ? t.pair : tip.a != null ? t.full.replace('{}', g.board[tip.a]) : t.all) :
      over ? (over === 'win' ? t.won : t.lost) : g.date && g.date !== Soli.dealDate() ? t.daily + ' · ' + g.date : t.logic;
  }
  function finish(win) {
    over = win ? 'win' : 'lost';
    if (win && (best[g.level] == null || best[g.level] > g.sec)) { best[g.level] = g.sec; write('-best', best); }
    if (win) challenge(g.date, g.sec);
    $('outcome').textContent = win ? t.won : t.lost;
    $('badge').innerHTML = icon(win ? 'pennant' : 'bomb');
    $('result').textContent = t.time + ' ' + clock(g.sec) + (best[g.level] != null ? ' · ' + t.best + ' ' + clock(best[g.level]) : '');
    $('back').hidden = win; const safe = f.size-f.count;
    EndShow.review(t,$('outcome').textContent+' · '+g.seen.filter(v=>v===1).length+'/'+safe,
      {won:win,pictures:['#field svg','#field button:not(:empty)'],board:grid,anchor:grid.closest('.tray'),panel:$('resultBox')});
  }
  function play(i, mark = flag) {
    if (over) return;
    g.last=i;
    const s = g.seen, around = f.near[i], v = s[i], chord = v === 1;
    if (chord && (!g.board[i] || around.filter((j) => s[j] === 2).length !== g.board[i] || !around.some((j) => !s[j]))) return;
    if (!chord && !mark && v === 2) return;
    Soli.played();
    if (g.date && !$('mine-week').hasChildNodes()) $('mine-week').innerHTML = Soli.week(t.streak);
    tip = null;
    if (!g.board && !mark) {
      g.board = f.deal(i, g.date ? Number(g.date.replaceAll('-', '')) : Math.random() * 4294967296);
    }
    past.push(s.slice());
    if (mark && !chord) s[i] = v ? 0 : 2;
    else {
      const q = chord ? around.slice() : [i];
      while (q.length) {
        const j = q.pop();
        if (s[j]) continue;
        if (g.board[j] < 0) { g.hit = j; finish(false); break; }
        s[j] = 1;
        if (!g.board[j]) q.push(...f.near[j]);
      }
      if (!over && s.filter((x) => x === 1).length === f.size - f.count) finish(true);
    }
    draw(); save();
  }
  function undo() {
    if (!past.length || over === 'win') return;
    EndShow.reset(); $('resultBox').close(); over = flag = false; tip = null; delete g.hit;
    g.seen = past.pop();
    if (!g.seen.includes(1)) g.board = null;
    draw(); save();
  }
  $('undo').onclick = $('back').onclick = undo;
  $('flag').onclick = () => { flag = !flag; stats(); };
  $('hint').onclick = () => {
    flag = false;
    const middle = Math.floor(f.h / 2) * f.w + Math.floor(f.w / 2);
    tip = g.board ? f.solve(g.board, null, g.seen) : { i: g.seen[middle] ? g.seen.indexOf(0) : middle };
    if (tip.i < 0) tip.i = middle;
    draw(); cells[tip.i].scrollIntoView({ block: 'nearest', inline: 'center' });
  };
  function ask(level, date) {
    const replacing = !date && g.date ? games.waiting() : !over && (g.board || g.seen.includes(2));
    if (!replacing || confirm(t.sure)) fresh(level, date);
    else $('opt').value = g.level;
  }
  $('new').onclick = () => g.date ? openGame('') : ask(g.level);
  $('again').onclick = () => fresh(g.level, g.date);
  $('opt').onchange = () => ask(Number($('opt').value));
  $('day').onclick = () => g.date === Soli.dealDate() ? ask(1, g.date) : games.allowToday() && openGame(Soli.dealDate());

   
  let press, timer, ignore = false;
  function stop() { clearTimeout(timer); press = null; }
  grid.onpointerdown = (e) => {
    stop(); ignore = false;
    const el = e.target.closest('button');
    if (!el || e.button || !e.isPrimary) return;
    press = e;
    if (e.pointerType !== 'mouse' && g.seen[el.dataset.i] !== 1) timer = setTimeout(() => {
      ignore = true; play(+el.dataset.i, true); stop();
    }, 470);
  };
  grid.onpointermove = (e) => { if (press && Math.hypot(e.clientX - press.clientX, e.clientY - press.clientY) > 8) { ignore = true; stop(); } };
  grid.onpointercancel = () => { ignore = true; stop(); };
  addEventListener('pointerup', stop);
  grid.oncontextmenu = (e) => {
    e.preventDefault(); const el = e.target.closest('button');
    if (el && e.pointerType !== 'touch' && !ignore && g.seen[el.dataset.i] !== 1) play(+el.dataset.i, true);
  };
  grid.onclick = (e) => { const el = e.target.closest('button'); if (el && (!ignore || !e.detail)) play(+el.dataset.i); };
  grid.onkeydown = (e) => {
    const i = +e.target.dataset.i, step = { ArrowRight: 1, ArrowLeft: -1, ArrowUp: -Number(grid.style.getPropertyValue('--cols')), ArrowDown: Number(grid.style.getPropertyValue('--cols')) }[e.key];
    if (e.key === 'f' && g.seen[i] !== 1) play(i, true);
    if (!step) return;
    e.preventDefault(); const next = cells[order[order.indexOf(i) + step]];
    if (next) { grid.querySelector('[tabindex="0"]').tabIndex = -1; next.tabIndex = 0; next.focus(); }
  };
  function syncClock() {
    if (!g.board || over || document.hidden) {
      clearInterval(clockTimer); clockTimer = 0;
    } else if (!clockTimer) {
      start = performance.now(); clockTimer = setInterval(tick, 250);
    }
  }
  function tick() {
    const dt = Math.floor((performance.now() - start) / 1000);
    if (dt) { g.sec += dt; start += dt * 1000; stats(); if (!(g.sec % 5)) save(); }
  }
  document.addEventListener('visibilitychange', () => { syncClock(); if (document.hidden) save(); });
  addEventListener('pagehide', save);
  openGame(games.initial);
})();
