 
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
  function start(tr=false,count=0) {
    return {game:'tombola',tr,seed:crypto.getRandomValues(new Uint32Array(1))[0],counts:[count],called:[],wins:[]};
  }
   
  function score(card,called,tr) {
    const rows = [0,1,2].map(y => card.slice(9*y,9*y+9).filter(n => n && called.has(n)));
    const full = rows.filter(row => row.length===5);
    const best = rows.reduce((a,b) => b.length>a.length ? b : a);
    return tr ? full.map((_,i) => full.slice(0,i+1).flat())
      : [2,3,4,5].filter(n => best.length>=n).map(n => best.slice(0,n)).concat(full.length===3 ? [full.flat()] : []);
  }
  function over(r) { return r.called.length===90 || r.wins.length===(r.tr ? 3 : 5); }
  function draw(r,random=Math.random) {
    if (over(r)) return false;
    const called = new Set(r.called), left = numbers.filter(n => !called.has(n));
    const n = left[Math.floor(random()*left.length)];
    called.add(n);
    r.called.push(n);
    const stage = r.wins.length;
    r.counts.forEach((_,seat) => deal(r,seat).forEach((card,index) => {
      if (!card.includes(n)) return;
      const hits = score(card,called,r.tr)[stage];
      if (!hits) return;
      r.wins[stage] ??= {at:r.called.length, winners:[]};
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
  const local='tombola-'+lang, storage=!document.body.classList.contains('embed');
  const read=k=>{ try { if (storage) return JSON.parse(sessionStorage.getItem(k)); } catch {} };
  const save=(k,v)=>{ try { if (storage) sessionStorage.setItem(k,JSON.stringify(v)); } catch {} };
  let r=read(local) || T.start(lang==='tr'), seat=0, cards=false, results=false, sheets=1;
  let code='', socket, retry, online=[], pending=false, auto, sound=false, printing=false;
  const action=(id,label,attrs='')=>`<button type="button" id="tb-${id}" ${attrs}>${label}</button>`;
  const pressed=b=>`aria-pressed="${!!b}"`;
  const disabled=b=>b?'disabled':'';
  const stages=()=>r.tr?t.turkish:t.stages;
  const name=n=>t.smorfia?.[n-1] || '';
  const count=()=>r.counts[seat];
  const limit=()=>code ? seat ? 12 : 120 : Infinity;
  const label=(s,i)=>`${s?t.player+' '+s+' · ':''}${t.card} ${i+1}`;
  const latest=()=>r.called.at(-1);
  function squares(list,blank=false) {
    return list.map(n=>{
      const hit=!blank && r.called.includes(n);
      const mark=hit?(n===latest()?'tb-hit tb-last':'tb-hit'):'';
      return `<span class="${mark}"${hit?' aria-label="'+n+' · '+t.progress+'"':''}>${n||''}</span>`;
    }).join('');
  }
  function ticket(card,i,s,blank=false) {
    const total=card.filter(n=>r.called.includes(n)).length;
    return `<div class="tb-ticket" data-color="${r.tr?i%3+1:0}">
      <div class="tb-caption">${label(s,i)} <span>${blank?(r.tr?'Tombala':'Tombola'):total+' / 15'}</span></div>
      <div class="tb-grid">${squares(card,blank)}</div></div>`;
  }
  function winners(summary) {
    return r.wins.map(({at,winners},i)=>{
      const list=winners.map(w=>label(w.seat,w.index)+(summary?`<small>${w.hits.join(' · ')}</small>`:'')).join(summary?'':' / ');
      return `<div><b>${stages()[i]} · ${r.called[at-1]}</b><span>${list}</span></div>`;
    }).join('');
  }
  function stop() { clearInterval(auto); auto=0; }
  function voice() {
    if (!sound) return;
    speechSynthesis.cancel();
    const say=new SpeechSynthesisUtterance(latest()+' '+name(latest()));
    say.lang=lang;
    speechSynthesis.speak(say);
  }
  function render(fresh=false) {
    const end=T.over(r), n=latest(), lastWin=r.wins.at(-1), done=end && lastWin;
    if (end) stop();
    if (fresh) voice();
    const history=r.called.slice(-5,-1).reverse();
    const focus=document.activeElement?.id;
    const voiceButton='speechSynthesis' in window ? action('voice',t.sound,pressed(sound)) : '';
    const announcement=!end && lastWin?.at===r.called.length ? `<div class="tb-news" role="status">${stages()[r.wins.length-1]} · ${lastWin.winners.map(w=>label(w.seat,w.index)).join(' / ')}</div>` : '';
    const invite=code ? `<div class="tb-row tb-link"><span>${t.code} <b id="tb-number">${code}</b></span>
      <span>${seat ? t.player+' '+seat : t.phones+' · '+online.slice(1).filter(Boolean).length}</span>
      ${!seat && !n?action('share',t.share):''}</div>` : '';
    const chip=`<div class="tb-recent" aria-live="polite" aria-atomic="true">
      <div class="tb-disc${fresh?' tb-fresh':''}">${n||'✶'}</div>
      <div class="tb-info"><div class="tb-name">${!n?(seat?t.wait:t.start):name(n)||t.progress+' · '+r.called.length+' / 90'}</div>
      <div class="tb-previous" aria-label="${t.last}">${history.map(k=>`<b title="${name(k)}">${k}</b>`).join('') || (n?t.last:t.progress+' · 0 / 90')}</div></div></div>`;
    const controls=`<div class="tb-row tb-controls">${end?action('result',results?t.back:t.result):seat?
      `<span>${online[0]?t.progress+' · '+r.called.length+' / 90':t.offline}</span>` :
      action('draw',t.draw,disabled(auto))+action('auto',auto?t.pause:t.auto,pressed(auto))}${voiceButton}</div>`;
    let surface='';
    if (results) {
      surface=`<div class="tb-summary"><h2>${t.result}</h2><div class="tb-log">${winners(true)||t.done}</div>
        ${seat?'':action('again',t.again)}</div>`;
    } else {
      if (done) surface=`<div class="tb-finish" role="status"><strong>${stages().at(-1)}!</strong> ${t.full}</div>`+
        lastWin.winners.map(w=>ticket(T.deal(r,w.seat)[w.index],w.index,w.seat)).join('');
      else if (end) surface=`<strong>${t.done}</strong>`;
      const adjust=cards && !n ? action('less','−',`aria-label="${t.less}" ${disabled(count()<=(seat?1:0))}`)+
        action('add','+ '+t.add,disabled(count()>=limit())) : '';
      surface+=announcement+`<div class="tb-row tb-tabs">${action('board',t.board,pressed(!cards))}${action('cards',t.cards+' · '+count(),pressed(cards)+' '+disabled(n && !count()))}
        ${adjust||`<span>${r.called.length} / 90</span>`}</div>`;
      if (cards) surface+=T.deal(r,seat).map((card,i)=>
        done && lastWin.winners.some(w=>w.seat===seat && w.index===i)?'':ticket(card,i,seat)).join('');
      else surface+=`<div class="tb-grid tb-board">${squares(T.numbers)}</div>`;
    }
    const log=!results && r.wins.length?`<div class="tb-log" aria-live="polite">${winners(false)}</div>`:'';
    board.innerHTML=invite+`<div class="tb-layout"><div class="tb-call">${chip}${controls}${log}</div><div class="tb-main">${surface}</div></div>`;
    board.dataset.tr=r.tr;
    if (!end || results) EndShow.stop();
    else if (fresh && done && lastWin.winners.some(w=>w.seat===seat))
      EndShow.party({board,pictures:['.tb-main .tb-last','.tb-main .tb-hit'],label:t.result},()=>$('tb-result').click());
    $('new').textContent=seat?t.leave:t.neu;
    $('tb-print').hidden=!!seat;
    $('tb-room').disabled=!!n && !code;
    if (focus && board.contains($(focus))) $(focus).focus({preventScroll:true});
    if (fresh && end) {
      box.close();
      board.scrollIntoView({block:'start'});
    }
  }
  function change(kind,n) {
    if (pending) return;
    if (code) {
      if (socket?.readyState!==1) return;
      pending=true;
      socket.send(JSON.stringify({kind,n,turn:r.called.length,seed:r.seed}));
      return;
    }
    if (kind==='again') {
      r=T.start(lang==='tr',count());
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
  function disconnect() {
    stop();
    clearTimeout(retry);
    const old=socket;
    socket=null;
    old?.close();
    pending=false;
    if (code) history.replaceState(null,'',location.pathname+location.search);
    code='';
    online=[];
    seat=0;
    results=cards=false;
    r=read(local)||T.start(lang==='tr');
    render();
  }
  async function host() {
    dialog(t.connecting,'');
    try {
      let response;
      for (let attempt=0;attempt<3;attempt++) {
        response=await fetch('/api/room/tombola',{method:'POST',headers:{'Content-Type':'application/json'},
          body:JSON.stringify({tr:r.tr,count:count(),seed:r.seed})});
        if (response.status!==409) break;
      }
      if (!response?.ok || !response.headers.get('content-type')?.includes('application/json')) throw Error();
      const {id,key}=await response.json();
      if (!/^[1-9]\d{6}$/.test(id) || !key) throw Error();
      if (box.open) connect(id,key);
    } catch { if (box.open) dialog(t.unavailable,''); }
  }
  function connect(id,key=read('tb-'+id)||'tombola',attempt=0) {
    code=id;
    dialog(t.connecting,'');
    let first=true;
    const ws=socket=new WebSocket(location.origin.replace(/^http/,'ws')+'/api/room/'+id,key);
    ws.onmessage=e=>{
      if (socket!==ws) return;
      const msg=JSON.parse(e.data);
      const fresh=!first && r.seed===msg.r.seed && r.called.length<msg.r.called.length;
      if (r.seed!==msg.r.seed) { results=false; if (printing) closePaper(); }
      key=msg.key;
      save('tb-'+id,key);
      if (first) {
        first=false;
        attempt=0;
        history.replaceState(null,'','#room='+id);
        cards=!!msg.seat;
        box.close();
      }
      pending=false;
      online=msg.here;
      seat=msg.seat;
      r=msg.r;
      if (printing && latest()) closePaper();
      render(fresh);
    };
    ws.onclose=e=>{
      if (socket!==ws) return;
      if (![4001,4004].includes(e.code) && attempt<4) {
        dialog(t.connecting,'');
        retry=setTimeout(()=>connect(id,key,attempt+1),1000*(attempt+1));
      } else {
        disconnect();
        dialog(t.unavailable,'');
      }
    };
  }
  function preview() {
    stop();
    printing=true;
    document.body.classList.add('tb-printing');
    const all=T.deal({...r,counts:{[seat]:sheets*6}},seat);
    const use=!seat && !latest();
    paper.innerHTML=`<div class="tb-settings"><h2>${t.preview}</h2>
      <div class="tb-row">${t.sheets} ${action('minus','−',`aria-label="${t.less}" ${disabled(sheets===1)}`)}${sheets}${action('plus','+',`aria-label="${t.add}" ${disabled(sheets*6>=limit())}`)}</div>
      ${use?`<p>${t.paper}</p>`:''}<div class="tb-row">${action('return',t.close)}${use?action('use',t.use):''}${action('pdf',t.print)}</div></div>`+
      Array.from({length:sheets},(_,i)=>`<div class="tb-sheet">${all.slice(i*6,i*6+6).map((card,j)=>ticket(card,i*6+j,seat,true)).join('')}</div>`).join('')+
      `<div class="tb-sheet tb-cut"><h2>${t.cut}</h2><div>${squares(T.numbers,true)}</div></div>`;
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
    draw:()=>change('draw'),
    auto:()=>{
      if (auto) stop();
      else { auto=setInterval(()=>change('draw'),5000); change('draw'); }
      render();
    },
    voice:()=>{ sound=!sound; if (!sound) speechSynthesis.cancel(); else if (latest()) voice(); render(); },
    board:()=>{cards=false;render();},
    cards:()=>{cards=true; if (!count() && !latest()) change('count',1); else render();},
    add:()=>change('count',count()+1),
    less:()=>{if(count()===1) cards=false; change('count',count()-1);},
    result:()=>{results=!results;render();board.scrollIntoView({block:'start'});},
    again:()=>{box.close();stop();change('again');},
    dismiss:()=>box.close(),
    close:()=>box.close(),
    room:rooms,host,
    leave:()=>{box.close();disconnect();},
    share:async button=>{
      try { await navigator.clipboard.writeText(link(code)); button.textContent=t.copied; }
      catch { dialog(t.code+' '+code,`<input readonly id="tb-url">`); $('tb-url').value=link(code); $('tb-url').select(); }
    },
    print:()=>{sheets=Math.max(1,Math.ceil(count()/6));preview();},
    minus:()=>{sheets--;preview();},
    plus:()=>{sheets++;preview();},
    pdf:()=>window.print(),
    use:()=>{change('count',sheets*6);cards=false;closePaper();},
    return:closePaper
  };
  document.addEventListener('click',e=>{
    const button=e.target.closest('button');
    if (!button) return;
    if (button.id==='new') {
      if (seat) rooms();
      else if ((!latest() && !count()) || T.over(r)) handlers.again();
      else dialog(t.sure,`<div class="tb-row">${action('close',t.keep)}${action('again',t.neu)}</div>`);
    } else if (button.id.startsWith('tb-')) handlers[button.id.slice(3)]?.(button);
  });
  box.addEventListener('close',()=>{
    if (code && !box.open && socket?.readyState!==1) disconnect();
  });
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden && auto) { stop();render(); }
  });
  render();
  const id=location.hash.match(/^#room=([1-9]\d{6})$/)?.[1];
  if (id) connect(id);
})();
