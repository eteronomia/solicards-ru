 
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
 
 
var Star = (() => {
  const cells=[], index=new Map(), seats=[0,1,2,3,4,5], opposite=p=>(p+3)%6;
  for (let r=-8;r<=8;r++) for (let q=-8;q<=8;q++) {
    const z=-q-r, depth=[r,-q,z,-r,q,-z];
    if (depth.filter(x=>x>4).length>1 || Math.abs(z)>8) continue;
    index.set(q+','+r,cells.length);
    cells.push({q,r,x:q+r/2,y:r*Math.sqrt(3)/2,depth,point:depth.findIndex(x=>x>4)});
  }
  const camps=seats.map(p=>cells.flatMap((c,i)=>c.point===p?[i]:[]));
  const links=cells.map(({q,r})=>[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]].map(([u,v])=>
    [index.get([q+u,r+v].join()),index.get([q+2*u,r+2*v].join())]).filter(([j])=>j!=null));
  const layouts=[,,[0,3],[0,2,4],[0,1,3,4],[0,1,2,4,5],seats];
  function start(n=2,first=0) {
    const order=layouts[n], b=cells.map(()=>0);
    for (const p of order) for (const i of camps[p]) b[i]=p+1;
    return {b,order,turn:order[first],last:null};
  }
  const home=(b,p)=>camps[opposite(p)].filter(i=>b[i]===p+1).length;
  function after({b,order,turn:p,recent=[]},path) {
    b=b.slice(); b[path[0]]=0; b[path.at(-1)]=p+1;
    recent=recent.slice(); recent[p]=path;
    return {b,order,recent,turn:order[(order.indexOf(p)+1)%order.length],last:path,winner:home(b,p)===10?p:null};
  }
   
   
  function moves({b,turn:p},prefix=[],force) {
    const goal=opposite(p), contested=camps[p].some(i=>b[i]===goal+1);
    const all=[], clear=[], seen=new Uint8Array(121);
    for (let a=0;a<121;a++) {
      if (b[a]!==p+1 || prefix.length && a!==prefix[0]) continue;
      function add(path) {
        const c=cells[path.at(-1)];
        if (c.point>=0 && c.point!==p && c.point!==goal) return;
        if (contested && c.point===p && cells[a].point!==p) return;
        all.push(path);
        if (contested && cells[a].point===p && c.depth[p]<cells[a].depth[p]) clear.push(path);
      }
      const queue=[prefix.length?prefix:[a]];
      for (const i of queue[0]) seen[i]=a+1;
      if (prefix.length>1) add(prefix);
      for (let k=0;k<queue.length;k++) {
        const path=queue[k], i=path.at(-1);
        for (const [j,h] of links[i]) {
          if (!b[j]) {
            if (path.length===1) add([a,j]);
          } else if (j!==a && b[h]===0 && seen[h]!==a+1) {
            seen[h]=a+1;
            const next=path.concat(h);
            add(next); queue.push(next);
          }
        }
      }
    }
    const forced=force ?? !!clear.length;
    return {list:forced?clear:all,forced};
  }
   
   
  function options(s,path,{list,forced}=moves(s)) {
    const a=path[0], i=path.at(-1), steps=[], hops=[];
    if (path.length>1 && links[a].some(([j])=>j===path[1])) return {steps,hops,done:false};
    if (path.length===1) for (const m of list) if (m[0]===a && links[a].some(([j])=>j===m[1])) steps.push(m[1]);
    for (const [j,h] of links[i]) if (j!==a && s.b[j] && s.b[h]===0 && !path.includes(h) &&
      moves(s,path.concat(h),forced).list.length) hops.push(h);
    return {steps,hops,done:path.length>1 && list.some(m=>m[0]===a && m.at(-1)===i)};
  }
  const value=seats.map(p=>cells.map(c=>{
    const d=c.depth[p]+8, side=Math.abs(c.depth[(p+1)%6]-c.depth[(p+5)%6]);
    return d+.035*d*d+.14*side;
  }));
  function gain(path,p,hard) {
    const a=path[0], i=path.at(-1);
    return hard ? value[p][a]-value[p][i] : cells[a].depth[p]-cells[i].depth[p];
  }
   
  const queue=new Uint8Array(121), seen=new Uint32Array(121);
  let stamp=0;
  function best(b,p) {
    let v=0;
    for (let a=0;a<121;a++) if (b[a]===p+1) {
      queue[0]=a; seen[a]=++stamp;
      for (let k=0,n=1;k<n;k++) {
        const adj=links[queue[k]];
        for (let d=0;d<adj.length;d++) {
          const j=adj[d][0], h=adj[d][1];
          if (!b[j] || j===a || b[h]!==0 || seen[h]===stamp) continue;
          seen[h]=stamp; queue[n++]=h;
          const c=cells[h].point;
          if (c<0 || c===p || c===opposite(p)) v=Math.max(v,value[p][a]-value[p][h]);
        }
      }
    }
    return v;
  }
  function choose(s,level,rand=Math.random,tune=1) {
    const {turn:p,b,order}=s, {list}=moves(s), hard=level===3;
    const goal=opposite(p), count=home(b,p);
    const back=s.recent?.[p];
    if (hard && list.length>10) {
      list.sort((a,b)=>gain(b,p,true)-gain(a,p,true));
      const keep=list.filter(m=>cells[m.at(-1)].point===goal && cells[m[0]].point!==goal);
      list.splice(10);
      for (const m of keep) if (!list.includes(m)) list.push(m);
    }
    let pick, high=-Infinity;
    for (const path of list) {
      const a=path[0], i=path.at(-1), enter=+(cells[i].point===goal)-+(cells[a].point===goal);
      if (count+enter===10) return path;
      let v=gain(path,p,hard)+enter*(count>=7?3:1)+rand()*(hard ? .45 : level===2 ? 1.8 : 5);
      if (back && a===back.at(-1) && i===back[0]) v-=4;
      if (hard) {
        const t=after(s,path);
         
        const friends=j=>links[j].filter(([k])=>t.b[k]===p+1 && k!==i).length;
        v+=.16*(friends(i)-friends(a))+.38*Math.min(7,best(t.b,p));
        for (const q of order) if (q!==p) v-=tune*.36*Math.min(7,best(t.b,q))/(order.length-1);
      }
      if (v>high) { high=v; pick=path; }
    }
    return pick;
  }
  return {cells,camps,links,opposite,start,home,moves,options,after,choose};
})();
if (typeof module!=='undefined') module.exports=Star;
 
function starBoard(C,b) {
  const colors=['#1371cd','#b24792','#138060','#ce3632','#6744bb','#c06806'];
  const marks=['M0 -7L7 0 0 7 -7 0Z','M-6 -6H6V6H-6Z','M0 -8L7 5H-7Z',
    'M-6 0A6 6 0 1 0 6 0A6 6 0 1 0 -6 0','M-7 -2H-2V-7H2V-2H7V2H2V7H-2V2H-7Z','M-7 -5L0 0 7 -5V1L0 7 -7 1Z'];
  const outline='M0 277L80 139H240L160 0 240 -139H80L0 -277 -80 -139H-240L-160 0 -240 139H-80Z';
  const position=c=>[40*c.x,+(40*c.y).toFixed(2)];
  const lines=C.links.map((adj,i)=>adj.map(([j])=>j>i?'M'+position(C.cells[i])+'L'+position(C.cells[j]):'').join('')).join('');
  return '<svg viewBox="-270 -308 540 616" xmlns="http://www.w3.org/2000/svg"><defs>'+
    '<linearGradient id="maple" x2=".8" y2="1"><stop stop-color="#fff0c1"/><stop offset="1" stop-color="#deb074"/></linearGradient>'+
    '<linearGradient id="pit" x2="0" y2="1"><stop stop-color="#553018"/><stop offset="1" stop-color="#c3935b"/></linearGradient>'+
    colors.map((color,p)=>'<radialGradient id="glass'+p+'" cx=".34" cy=".24" r=".8"><stop stop-color="white"/><stop offset=".25" stop-color="'+color+'"/><stop offset=".72" stop-color="'+color+'"/><stop offset="1" stop-color="#231828"/></radialGradient>'+
      '<g id="ball'+p+'"><circle r="15" cy="2" fill="#432305" opacity=".65"/><circle r="15" fill="url(#glass'+p+')" stroke="#361d15"/><path fill="#fffdf3" d="'+marks[p]+'"/></g>').join('')+
    '</defs><g stroke-linejoin="round"><path d="'+outline+'" stroke="#4a210e" stroke-width="54"/><path d="'+outline+'" stroke="#95582b" stroke-width="50"/>'+
    '<path d="'+outline+'" fill="url(#maple)" stroke="url(#maple)" stroke-width="42"/></g>'+
    colors.map((color,p)=>'<path transform="rotate('+60*p+')" d="M-83 156H83L0 296Z" fill="'+color+'" opacity=".22"/>').join('')+
    '<path stroke="#79441c" opacity=".36" stroke-width="1.4" d="'+lines+'"/>'+
    C.cells.map((c,i)=>'<g transform="translate('+position(c)+')"><circle r="10" cy="1" fill="#fff1bc"/><circle r="10" fill="url(#pit)"/>'+
      (b?.[i]?'<use href="#ball'+(b[i]-1)+'"/>':'')+'</g>').join('')+
    '<g class="trail"></g><g class="pieces"></g></svg>';
}
if (typeof module!=='undefined') {
  const C=require('./star-rules.js');
  module.exports=starBoard(C,C.start(6).b);
} else (() => {
  const $=id=>document.getElementById(id), cfg=JSON.parse($('cfg').textContent), T=cfg.t, board=$('board');
  const key='solicards-star-'+document.documentElement.lang;
  const read=(k,d)=>{ try { return JSON.parse(Soli.store.getItem(key+k)) ?? d; } catch { return d; } };
  const write=(k,v)=>{ try { Soli.store.setItem(key+k,JSON.stringify(v)); } catch {} };
  const rules={players:2,length:1,...read('-rules',{})}, reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let {S,path=[],wins,length}=read('',{}), level=read('-opt',2), timer, legal, targets, hint;
  const save=()=>!Friends.active && write('',{S,path,wins,length});
  const ball=p=>'<svg aria-hidden="true" viewBox="-18 -18 36 36"><use href="#ball'+p+'"/></svg>';
  const seats=EndShow.boardSeats(T,()=>T.colors,()=>{ render(); if(S.winner!=null) finish(); });
  const name=p=>Friends.active?T.colors[p]:seats.name(p,p?T.cpu+(S.order.length>2?' '+S.order.indexOf(p):''):T.you);
  board.innerHTML='<div class="players"></div><div class="field">'+starBoard(Star)+'</div>'+
    '<div class="message"><span role="status"></span><button hidden>'+T.done+'</button></div>';
  const grid=board.querySelector('.pieces'), trail=board.querySelector('.trail'), done=board.querySelector('button');
  const title=()=>S.winner===0?T.won:T.winner.replace('{}',name(S.winner));
  function render() {
    const {turn:p,order,b,winner}=S, mine=p===(Friends.active?Friends.me():0) && winner==null, i=path.at(-1), chain=path.length>1;
    const starts=new Set(mine && !chain?legal.list.map(m=>m[0]):[]);
    targets=mine && path.length?Star.options(S,path,legal):{steps:[],hops:[]};
    const route=chain?path:!path.length?S.last:null;
    trail.innerHTML=route?'<polyline points="'+route.map(j=>{const c=Star.cells[j];return [40*c.x,40*c.y];}).join(' ')+'"/>':'';
    grid.innerHTML=Star.cells.map(({x,y},j)=>{
      const v=j===i?p+1:path[0]===j?0:b[j], target=targets.steps.includes(j)||targets.hops.includes(j);
      const ready=starts.has(j), enabled=ready||target;
      const cls=[ready?'ready':'',i===j?'chosen':'',target?'target':'',j===hint?'tip':'',route?.includes(j)?'visited':''].join(' ');
      return '<g data-i="'+j+'" class="'+cls+'" transform="translate('+40*x+' '+40*y+')"'+
        (enabled?' role="button" tabindex="0" aria-label="'+(v?name(v-1):T.land)+' '+(j+1)+'"':'')+'>'+
        '<circle r="19"/>'+(target?'<circle r="20" opacity="0"/>':'')+(v?'<use href="#ball'+(v-1)+'"/>':'')+'</g>';
    }).join('');
    board.firstChild.innerHTML=order.map(q=>'<span class="'+(p===q?'active':'')+'">'+ball(q)+name(q)+
      ' <b>'+Star.home(b,q)+'</b></span>').join('');
    board.querySelector('[role=status]').textContent=winner!=null?title():!mine?T.thinking.replace('{}',name(p)):
      chain?targets.done?targets.hops.length?T.chain:T.stop:T.through:i!=null?T.land:legal.forced?T.clear:T.tap;
    done.hidden=!targets.done;
    $('hint').disabled=!mine || chain && !targets.hops.length;
    $('scoreline').innerHTML=length===1?T.goal:'<span>'+T.wins+' / '+length+'</span>'+order.map(q=>'<span>'+ball(q)+wins[q]+'</span>').join('');
    board.dataset.turn=winner!=null?'end':mine?'me':'cpu';
  }
  function finish() {
    const end=$('end');
    end.querySelector('.fan').hidden=true;
    $('endh').textContent=title();
    $('endb').innerHTML='<div class="star-end">'+ball(S.winner)+'</div>'+(length>1?'<p>'+T.wins+' '+wins[S.winner]+' / '+length+'</p>':'');
    $('endgo').textContent=wins[S.winner]===length?T.again:T.nextGame;
    EndShow.review(T,title()+' · '+T.ending.camp,{won:S.winner===0,short:wins[0]<length});
  }
  function update() {
    clearTimeout(timer);
    legal=Star.moves(S); hint=null; save(); render();
    if (S.winner!=null) timer=setTimeout(finish,850);
    else if (S.turn) timer=Computer.schedule(()=>{
      const m=Star.choose(S,level);
      path=[m[0]];
      function hop() {
        path.push(m[path.length]);
        if (path.length===m.length) return play();
        render(); timer=setTimeout(hop,reduced.matches?80:360);
      }
      hop();
    },reduced.matches?100:540);
  }
  function play() {
    if (Friends.play(path)) return;
    if (!S.turn) Soli.played();
    S=Star.after(S,path); path=[];
    if (S.winner!=null) wins[S.winner]++;
    update();
  }
  grid.onclick=e=>{
    const el=e.target.closest('[role=button]');
    if (!el) return;
    const i=+el.dataset.i;
    hint=null;
    if (targets.steps.includes(i)) { path.push(i); return play(); }
    if (targets.hops.includes(i)) path.push(i);
    else path=path[0]===i?[]:[i];
    save(); render();
    if (!e.detail) (grid.querySelector('.target') || (targets.done?done:grid.querySelector('[role=button]')))?.focus({preventScroll:true});
  };
  grid.onkeydown=e=>{
    if (e.key==='Enter'||e.key===' ') { e.preventDefault(); e.target.dispatchEvent(new MouseEvent('click',{bubbles:true})); }
  };
  done.onclick=play;
  $('hint').onclick=()=>{
    if (path.length<2) {
      const m=Star.choose(S,3);
      path=[m[0]]; hint=m[1];
    } else hint=targets.hops[0];
    save(); render();
  };
  function fresh(next=false) {
    EndShow.reset();
    Computer.reset();
    if (!next) { wins=Array(6).fill(0); length=rules.length; }
    const n=next?S.order.length:rules.players;
    S=Star.start(n,wins.reduce((a,b)=>a+b)%n); path=[]; update();
  }
  const sure = document.createElement('dialog');
  sure.className='sure';
  sure.innerHTML='<p>'+T.sure+'</p><div><button>'+T.keep+'</button><button class="go">'+T.neu+'</button></div>';
  document.body.append(sure);
  sure.onclick = e => {
    if (e.target===sure || e.target.closest('button')) sure.close();
    if (e.target.closest('.go')) fresh();
  };
  $('new').onclick = () => (S.last || path.length>1 || wins.some(Boolean)) && S.winner==null ? sure.showModal() : fresh();
  $('endgo').onclick = () => { $('end').hidden=true; board.closest('.desk').inert=false; fresh(wins[S.winner]<length); };
  $('opt').value=level;
  $('opt').onchange = e => { level=+e.target.value; write('-opt',level); };
  const panel=$('rulesBox');
  $('rules').onclick = () => {
    panel.innerHTML='<h2>'+T.rules+'</h2>'+cfg.options.map(o => '<label class="opt">'+
      '<span>'+o.label+'<small>'+o.note+'</small></span><select data-o="'+o.id+'">'+o.values.map((v,i)=>
        '<option value="'+v+'"'+(rules[o.id]===v?' selected':'')+'>'+o.names[i]+'</option>').join('')+'</select></label>').join('')+
      '<p class="note">'+T.rulesNote+'</p><button class="done">'+T.done+'</button>';
    seats.edit(panel); panel.showModal();
  };
  panel.onchange = ({target:b}) => { rules[b.dataset.o]=+b.value; write('-rules',rules); };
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
  if (T.style) $('style').setAttribute('aria-label',T.style);
  $('style').onclick=()=>sty.showModal();
  Friends.mount(Star,rules,s=>{
    clearTimeout(timer); S=s; path=[]; legal=Star.moves(S); length=1; hint=null; render();
  },(s,m)=>m.map(i=>i+1).join(' → '),[T.colors[0],T.colors[3]]);
  Friends.solo(()=>{ if (S) update(); else fresh(); });
})();
