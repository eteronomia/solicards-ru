 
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
 
const Lines = (() => {
  const cells = Array.from({ length: 81 }, (_, i) => i);
  const step = (i, d) => i + d >= 0 && i + d < 81 && Math.abs(i % 9 - (i + d) % 9) <= 1 ? i + d : -1;
  const near = cells.map(i => [1,-1,9,-9].map(d => step(i,d)).filter(j => j >= 0));
  const runs = [];
  for (const i of cells) for (const d of [1,9,10,8]) {
    const run = [];
    for (let j = i; j >= 0; j = step(j,d)) run.push(j);
    if (run.length >= 5) runs.push(run);
  }
  const windows = cells.map(() => []);
  for (const run of runs) {
    const five = run.slice(0,5);
    for (const i of five) windows[i].push(five);
  }

  function reach(board, from) {
    const prev = Array(81).fill(-1), queue = [from];
    prev[from] = from;
    for (const i of queue) for (const j of near[i]) {
      if (!board[j] && prev[j] < 0) { prev[j] = i; queue.push(j); }
    }
    return prev;
  }
  function path(board, from, to) {
    if (!board[from] || board[to] !== 0) return [];
    const prev = reach(board,from), route = [];
    if (prev[to] < 0) return [];
    for (let j = to; j !== from; j = prev[j]) route.push(j);
    return [...route, from].reverse();
  }
  function clear(board) {
     
    const removed = new Set();
    let points = 0;
    for (const run of runs) {
      const color = board[run[0]];
      if (!color || board[step(run[0],run[0]-run[1])] === color) continue;
      let n = 1;
      while (n < run.length && board[run[n]] === color) n++;
      if (n < 5) continue;
      points += 10 + (n-5)*5 + (points ? 10 : 0);
      for (let j = 0; j < n; j++) removed.add(run[j]);
    }
    const gone = [...removed].map(i => [i,board[i]]);
    for (const i of removed) board[i] = 0;
    return { gone, points };
  }
  function random(g, n) {
    g.seed = (Math.imul(g.seed,1664525) + 1013904223) >>> 0;
    return Math.floor(g.seed / 4294967296 * n);
  }
  function drop(g) {
    const empty = cells.filter(i => !g.board[i]), added = [];
    for (const color of g.next) {
       
      const k = random(g,empty.length);
      if (!empty.length) continue;
      const [i] = empty.splice(k,1);
      g.board[i] = color;
      added.push(i);
    }
    g.next = Array.from({length:3}, () => random(g,7)+1);
    return added;
  }
  function start(seed) {
    const g = { seed, score:0, board:Array(81).fill(0) };
    do {
      g.board.fill(0);
      g.next = Array.from({length:7}, () => random(g,7)+1);
      drop(g);
    } while (clear(g.board).points);
    return g;
  }
  function move(game, from, to) {
    const route = path(game.board,from,to);
    if (!route.length) return null;
    const g = { ...game, board:game.board.slice() };
    g.board[to] = g.board[from];
    g.board[from] = 0;
    let result = clear(g.board), added = [];
    if (!result.points) {
      added = drop(g);
      result = clear(g.board);
    }
     
    const refill = g.board.some(Boolean) ? [] : drop(g);
    g.score += result.points;
    return { game:g, route, added, refill, ...result };
  }
   
   
   
  const weights = [1,40,1600,64000,2560000];
  function hint(board) {
    let best, value = -Infinity;
    for (const from of cells) {
      const color = board[from];
      if (!color) continue;
      const prev = reach(board,from);
      for (const to of cells) {
        if (board[to] || prev[to] < 0) continue;
        let score = 0;
        for (const run of windows[to]) {
          let count = 0;
          for (const i of run) {
            if (i === from || !board[i]) continue;
            if (board[i] !== color) { count = -1; break; }
            count++;
          }
          if (count >= 0) score += weights[count];
        }
        if (score > value) { value = score; best = {from,to}; }
      }
    }
    return best;
  }
  const marks = [
    '<circle cx="10" cy="10" r="6"/>',
    '<path d="M3 4h14v4H3zm0 8h14v4H3z"/>',
    '<path d="M10 1 19 17H1Z"/>',
    '<path d="M8 1h4v7h7v4h-7v7H8v-7H1V8h7z"/>',
    '<path d="M10 0 19 10 10 20 1 10Z"/>',
    '<circle cx="10" cy="10" r="7" stroke="#173540" stroke-width="4" fill="none"/>',
    '<path d="M10 0l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/>'
  ];
  const marble = c => c ? '<span aria-hidden="true" class="marble" data-c="'+c+'"><svg viewBox="0 0 20 20">'+marks[c-1]+'</svg></span>' : '';
  return { path, clear, start, move, hint, marble };
})();
if (typeof module !== 'undefined') module.exports = Lines;

if (typeof document !== 'undefined') (() => {
  const $ = id => document.getElementById(id), t = JSON.parse($('cfg').textContent);
  const grid = $('lines-board'), challenge = Soli.challenge(t,'lines'), key = 'solicards-lines';
  const {marble} = Lines;
  const cells = Array.from({length:81}, (_,i) => {
    const b = document.createElement('button');
    b.dataset.i = i; b.tabIndex = i ? -1 : 0;
    grid.append(b);
    return b;
  });
  let state;
  try { state = JSON.parse(Soli.store.getItem(key)); } catch {}
  if (!state?.stats) state = { stats:{ games:0, total:0, best:0 } };
  const valid = g => g?.board?.length === 81 && Array.isArray(g.board) && g.board.some(Boolean) &&
    g.next?.length === 3 && Array.isArray(g.next) && g.next.every(c => Number.isInteger(c) && c>0 && c<=7) &&
    g.board.every(c => Number.isInteger(c) && c>=0 && c<=7) && Number.isInteger(g.seed) && Number.isInteger(g.score);
  for (const name of ['regular','daily']) {
    if (!valid(state[name]?.game)) delete state[name];
    else if (!valid(state[name].previous)) delete state[name].previous;
  }
  let mode, slot, picked, target, press, animation, suggesting;
  const full = s => s?.game.board.every(Boolean);
  function save() {
    try { Soli.store.setItem(key,JSON.stringify(state)); } catch {}
  }
   
  function count(stats,s) {
    if (!full(s)) return;
    stats.games++; stats.total += s.game.score;
    stats.best = Math.max(stats.best,s.game.score);
  }
  function open(daily, reset = false) {
    skip();
    mode = daily ? 'daily' : 'regular';
    const day = daily ? Soli.dealDate() : '';
    slot = state[mode];
    if (reset || !slot || slot.day !== day) {
      count(state.stats,slot);
      const seed = day ? Number(day.replaceAll('-','')) : Math.floor(Math.random()*4294967296);
      slot = state[mode] = { day, game:Lines.start(seed) };
    }
    state.mode = mode;
    $('day').setAttribute('aria-pressed',daily);
    $('new').textContent = daily ? t.replay : t.newGame;
    challenge(day);
    save(); draw();
  }
  function draw() {
    picked = target = -1; press = null;
    const {board,score,next} = slot.game, over = full(slot);
    const stats = {...state.stats};
    count(stats,state.daily); count(stats,state.regular);
    $('points').textContent = score;
    $('best').textContent = stats.games ? stats.best : '···';
    $('avg').textContent = stats.games ? (stats.total/stats.games).toLocaleString(document.documentElement.lang,{maximumFractionDigits:1}) : '···';
    const incoming = next.slice(0,board.filter(c => !c).length);
    $('next').innerHTML = incoming.map(marble).join('');
    $('next').setAttribute('aria-label',incoming.map(c => t.colors[c]).join(', '));
    $('incoming').hidden = over;
    if (over) {
      $('total').textContent = $('points').parentElement.textContent;
      EndShow.review(t,t.end,{board:grid,panel:$('resultBox')});
    } else EndShow.reset();
    if (over && slot.day) Soli.finish('lines',slot.day);
    $('undo').disabled = !slot.previous;
    $('hint').disabled = over;
    cells.forEach((b,i) => {
      b.toggleAttribute('data-final',over && (slot.final?.includes(i) || slot.previous?.board[i]===0));
      b.style.background = '';
      b.innerHTML = marble(board[i]);
      b.setAttribute('aria-label', (1+Math.floor(i/9))+', '+(1+i%9)+' · '+t.colors[board[i]]);
    });
    show(-1);
  }
  function show(to, tip = false) {
    suggesting = tip;
    const board = slot.game.board;
    target = board[to] === 0 && picked >= 0 ? to : -1;
    const route = Lines.path(board,picked,target);
    cells.forEach((b,i) => {
      const cls = i === picked ? 'picked' : i === target ? route.length ? 'trail target' : 'blocked' : route.includes(i) ? 'trail' : '';
      if (b.className !== cls) b.className = cls;
      if (b.getAttribute('aria-pressed') !== String(i === picked)) b.setAttribute('aria-pressed',i === picked);
    });
    $('note').textContent = full(slot) ? '' : target >= 0 && !route.length ? t.blocked : tip ? t.tip : picked >= 0 ? t.place : t.pick;
  }
  function skip() {
    clearTimeout(animation);
    grid.getAnimations({subtree:true}).forEach(a => a.cancel());
    if (animation) { animation = null; draw(); }
  }
  function play(to) {
    const result = Lines.move(slot.game,picked,to);
    if (!result) { show(to); return; }
    Soli.played();
    slot.started = true;
    slot.previous = slot.game;
    slot.game = result.game;
    if (full(slot)) slot.final = [to,...result.added];
    save(); draw();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const {route,added,gone,points,refill} = result;
    const duration = Math.min(205,35*route.length);
     
    for (const i of refill) cells[i].replaceChildren();
    for (const [i,c] of gone) {
      cells[i].innerHTML = marble(c);
      cells[i].style.background = '#ffce55';
    }
     
    for (const i of added) cells[i].firstChild.animate([{scale:0},{scale:1}],{delay:duration,duration:125,fill:'backwards'});
    const size = grid.getBoundingClientRect().width/9;
    cells[to].firstChild.animate(route.map(i => ({
      transform:'translate('+(i%9-to%9)*size+'px,'+(Math.floor(i/9)-Math.floor(to/9))*size+'px)'
    })),duration);
    if (points) {
      $('note').textContent = '+'+points;
      for (const [i] of gone) cells[i].firstChild.animate([{opacity:1,scale:1},{opacity:0,scale:.4}],{delay:duration+300,duration:145,fill:'forwards'});
      animation = setTimeout(skip,duration+450);
    }
  }
  $('undo').onclick = () => {
    skip();
    if (!slot.previous) return;
    slot.game = slot.previous; delete slot.previous; delete slot.final;
    save(); draw();
  };
  $('hint').onclick = e => {
    skip();
    const hint = Lines.hint(slot.game.board);
    if (!hint) return;
    picked = hint.from;
    show(hint.to,true);
    if (!e.detail) focusCell(hint.to);
  };
  $('new').onclick = () => {
    const daily = mode === 'daily';
    if (!slot.started || full(slot) || confirm(daily ? t.restart : t.sure)) open(daily,true);
  };
  $('again').onclick = () => open(mode==='daily',true);
  $('day').onclick = () => open(mode !== 'daily' || slot.day !== Soli.dealDate());
  function at(e) {
    const el = document.elementFromPoint(e.clientX,e.clientY);
    return grid.contains(el) ? Number(el.closest('button')?.dataset.i ?? -1) : -1;
  }
  grid.onpointerdown = e => {
    if (press || e.button || !e.isPrimary || full(slot)) return;
    skip();
    const i = at(e);
    grid.setPointerCapture(e.pointerId);
    press = {id:e.pointerId, before:picked, i, suggesting};
    if (slot.game.board[i]) picked = i;
    show(i);
  };
  grid.onpointermove = e => {
    if (suggesting || picked < 0 || (press ? press.id !== e.pointerId : e.pointerType !== 'mouse')) return;
    const i = at(e);
    if (i !== target) show(i);
  };
  grid.onpointerleave = () => { if (!press && !suggesting && target >= 0) show(-1); };
  grid.onpointercancel = e => {
    if (press?.id === e.pointerId) { picked = press.before; press = null; show(-1); }
  };
  grid.onpointerup = e => {
    if (press?.id !== e.pointerId) return;
    const i = at(e), {before, i:start, suggesting:tip} = press;
    press = null;
    if (i < 0 || !tip && i === before && start === i) picked = -1;
    if (picked >= 0 && slot.game.board[i] === 0) play(i);
    else show(-1);
  };
  grid.onclick = e => {
    if (e.detail || full(slot)) return;
    skip();
    const i = +e.target.dataset.i;
    if (slot.game.board[i]) picked = picked === i ? -1 : i;
    else if (picked >= 0) return play(i);
    show(-1);
  };
  function focusCell(i) {
    grid.querySelector('[tabindex="0"]').tabIndex = -1;
    cells[i].tabIndex = 0;
    cells[i].focus();
  }
  grid.onkeydown = e => {
    const i = +e.target.dataset.i;
    if (e.key === 'Escape') { picked = -1; show(-1); }
    const step = {ArrowLeft:-1,ArrowRight:1,ArrowDown:9,ArrowUp:-9}[e.key];
    if (!step) return;
    e.preventDefault();
    const j = i+step;
    if (!cells[j] || Math.abs(j%9-i%9)>1) return;
    focusCell(j); show(j);
  };
  open(new URLSearchParams(location.search).has('daily') || state.mode === 'daily');
})();
