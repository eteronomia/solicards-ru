 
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
 
 
const WordSearch = (() => {
  const reverse = s => s.split('').reverse().join('');
  const cache = new Map();
  function lines(n) {
    if (cache.has(n)) return cache.get(n);
    const all = [];
    for (const [dx,dy] of [[1,0],[0,1],[1,1],[-1,1]]) {
      for (let i=0; i<n*n; i++) {
        let x=i%n, y=Math.floor(i/n);
        if (x-dx>=0 && x-dx<n && y>=dy) continue;
        const line=[];
        for (; x>=0 && x<n && y<n; x+=dx,y+=dy) line.push(y*n+x);
        all.push(line);
      }
    }
    cache.set(n,all);
    return all;
  }

  function make({alphabet,groups,blocked},theme,n,seed) {
    function random(limit) {
      seed = (Math.imul(seed,1664525)+1013904223) >>> 0;
      return Math.floor(seed / 4294967296 * limit);
    }
    const count = n===8 ? 5 : n===10 ? 7 : 9;
    const group = groups[theme];
     
    const beginner = group.levels && n===8;
    const pool = (group.levels?.[n] || group.words).filter(w=>w.length<=n);
    const index = Object.create(null);
    function add(s,id) {
      let node = index;
      for (const c of s) node = node[c] ||= {};
      node.id = id;
    }
    for (const s of blocked) add(s,-1);
    const grid = Array(n*n);
    const decode = c => alphabet[c.charCodeAt(0)-256];
     
     
    function check(fixed,paths) {
      const seen = new Set();
      for (const line of lines(n)) for (let i=0; i<line.length; i++) {
        let node=index;
        for (let j=i; j<line.length; j++) {
          node=node[grid[line[j]]];
          if (!node) break;
          if (node.id===undefined) continue;
           
           
          if (node.id===-1 && group.levels && paths.some(path=>{
            const a=path.indexOf(line[i]), b=path.indexOf(line[j]);
            return a>=0 && b>=0 && Math.abs(a-b)===j-i;
          })) continue;
          const path=paths[node.id];
          if (path && (path[0]===line[i] && path.at(-1)===line[j] ||
                       path[0]===line[j] && path.at(-1)===line[i])) {
            seen.add(node.id);
            continue;
          }
          for (let k=j; k>=i; k--) if (!fixed[line[k]]) return line[k];
          return -1;
        }
      }
      return seen.size===count ? null : -1;
    }
    for (let round=0; round<300; round++) {
      grid.fill('');
      const paths=[], chosen=[];
      const order=pool.slice();
      for (let i=order.length-1;i>0;i--) {
        const j=random(i+1);
        [order[i],order[j]]=[order[j],order[i]];
      }
      for (const w of order) {
        if (chosen.some(v=>[v,reverse(v)].some(r=>r.includes(w)||w.includes(r)))) continue;
        chosen.push(w);
        if (chosen.length===count) break;
      }
      if (chosen.length<count) continue;
      chosen.sort((a,b)=>b.length-a.length);
      for (const word of chosen) {
        for (let attempt=0; attempt<100; attempt++) {
          const [dx,dy]=[[1,0],[0,1],[1,1],[-1,1]][random(beginner ? 2 : 4)];
          const x=random(n-Math.abs(dx)*(word.length-1))+(dx<0 ? word.length-1 : 0);
          const y=random(n-dy*(word.length-1));
          const path=Array.from(word,(_,j)=>x+y*n+j*(dx+n*dy));
          if (!beginner && random(2)) path.reverse();
          if (path.some((p,j)=>grid[p] && grid[p]!==word[j])) continue;
          path.forEach((p,j)=>grid[p]=word[j]);
          paths.push(path);
          break;
        }
        if (paths.length!==chosen.indexOf(word)+1) break;
      }
      if (paths.length!==count) continue;
      chosen.forEach((w,i)=>{ add(w,i); add(reverse(w),i); });
      const fixed=grid.slice();
      const filler=()=>String.fromCharCode(256+random(alphabet.length));
      for (let i=0;i<grid.length;i++) if (!grid[i]) grid[i]=filler();
      for (let k=0;k<100;k++) {
        const p=check(fixed,paths);
        if (p===null) return {n,theme,cells:grid.map(decode),paths,words:chosen.map(w=>[...w].map(decode).join(''))};
        if (p<0) break;
        grid[p]=filler();
      }
      chosen.forEach(w=>{ add(w,blocked.includes(w)?-1:undefined); add(reverse(w),blocked.includes(reverse(w))?-1:undefined); });
    }
    throw Error('Cannot place '+groups[theme].name+' on '+n);
  }
  function daily(data,date) {
    const day = Date.parse(date+'T00:00:00Z')/86400000;
    return make(data,day%data.groups.length,10,day);
  }
  return {make,daily};
})();
if (typeof module !== 'undefined') module.exports = WordSearch;
 
function seasonSheet(game,group,number,solution='') {
  const {n,words,cells,paths}=game;
  const step=606/n, x=i=>360+(i%n-(n-1)/2)*step, y=i=>458+(Math.floor(i/n)-(n-1)/2)*step;
  const text=(x,y,size,s,attr='')=>`<text x="${x}" y="${y}" font-size="${size}" ${attr}>${s}</text>`;
  const ring=path=>{
    const a=path[0], b=path.at(-1), angle=Math.atan2(y(b)-y(a),x(b)-x(a))*180/Math.PI;
    const r=step*(angle%90 ? .36 : .425);
    return `<rect transform="translate(${x(a)} ${y(a)}) rotate(${angle})" x="${-r}" y="${-r}" width="${Math.hypot(x(b)-x(a),y(b)-y(a))+2*r}" height="${2*r}" rx="${r}" fill="none" stroke="black" stroke-width="2.6"/>`;
  };
  return `<svg viewBox="0 0 720 980" xmlns="http://www.w3.org/2000/svg" text-anchor="middle" font-weight="600" font-family="var(--font-body)" aria-hidden="true">
  <path d="M32 10H688Q688 32 710 32V948Q688 948 688 970H32Q32 948 10 948V32Q32 32 32 10Z M52 138H668 M52 778H668" fill="none" stroke="black" stroke-width="2"/>
  <image href="${group.art}" x="48" y="29" width="100" height="100"/>
  ${text(418,81,Math.min(39,752/group.name.length),group.name,'font-family="var(--font-display)" font-weight="700"')}
  ${text(418,116,22,[solution,n+' × '+n,number].filter(Boolean).join(' · '))}
  ${solution?paths.map(ring).join(''):''}
  ${cells.map((c,i)=>text(x(i),y(i)+step*.213,step*.59,c,'paint-order="stroke" stroke="white" stroke-width="2"')).join('')}
  ${words.map((w,i)=>text(141+219*(i%3),832+49*Math.floor(i/3),Math.min(30,250/w.length),w)).join('')}
  </svg>`;
}
if (typeof module!=='undefined') module.exports=seasonSheet;
function seasonalPrinting(t,play) {
  let first, selected, active;
  const sheets=document.getElementById('ws-sheets');
  for(const row of document.querySelectorAll('.sheet-row')) {
    const i=Number(row.dataset.index), group=t.data.groups[i];
    const level=row.querySelector('.sheet-level'), number=row.querySelector('.sheet-number');
    const puzzles=new Map();
    function current() {
      const key=level.value+'/'+number.value;
      if (!puzzles.has(key)) {
        let game;
        do {
          game=WordSearch.make(t.data,i,+level.value,Math.floor(Math.random()*4294967296));
        } while ([...puzzles.values()].some(p=>p.cells.join('')===game.cells.join('')));
        puzzles.set(key,game);
      }
      return puzzles.get(key);
    }
    function preview() {
      const game=current();
      row.querySelector('.sheet-preview').innerHTML=seasonSheet(game,group,number.value);
      selected={game,group,number:number.value};
      first ??= selected;
    }
    preview();
    level.onchange=number.onchange=preview;
    row.querySelector('.sheet-go').onclick=()=>{preview();window.print();};
    const start=row.querySelector('.sheet-play');
    if(start) start.onclick=()=>{
      document.querySelector('.sheet-table').hidden=false;
      preview();
      play(selected);
      document.querySelector('.desk').scrollIntoView({block:'center'});
    };
  }
  document.getElementById('ws-print').onclick=()=>{
    selected=active;
    window.print();
  };
  addEventListener('beforeprint',()=>{
    const {game,group,number}=selected;
    sheets.innerHTML=['',t.solution].map(s=>'<section>'+seasonSheet(game,group,number,s)+'</section>').join('');
  });
  addEventListener('afterprint',()=>sheets.replaceChildren());
   
  return {first,activate(game,sheet){
    active=selected=sheet ?? {game,group:t.data.groups[game.theme],number:''};
  }};
}
(() => {
  const $ = id=>document.getElementById(id);
  const t=JSON.parse($('cfg').textContent), lang=document.documentElement.lang;
  const board=$('ws-board'), list=$('ws-words'), theme=$('ws-theme'), size=$('opt'), big=$('ws-big');
  const key='solicards-wordsearch-v1-'+lang;
  const fresh=(theme=0,n=10)=>({theme,n,seed:Math.floor(Math.random()*4294967296),found:[]});
  let state={regular:fresh()};
  try {
    const saved=JSON.parse(Soli.store.getItem(key));
    if (!t.season && t.data.groups[saved?.regular?.theme] && [8,10,12].includes(saved.regular.n)) state=saved;
  } catch {}
  const save=()=>{try { if (!t.season) Soli.store.setItem(key,JSON.stringify(state)); } catch {}};
  let printing, game, slot, cells, marks, start, press, cursor=0, hint=-1;

  function stroke(a,b,color) {
    const n=game.n;
    return `<line x1="${a%n+.5}" y1="${Math.floor(a/n)+.5}" x2="${b%n+.5}" y2="${Math.floor(b/n)+.5}" stroke="${color}" stroke-width=".89" stroke-linecap="round"/>`;
  }
  function overlay(lines) {
    return `<svg viewBox="0 0 ${game.n} ${game.n}" aria-hidden="true">${lines}</svg>`;
  }
  function highlight(i) {
    const path=game.paths[i];
    return stroke(path[0],path.at(-1),['#83d9ae','#ffd47d','#99d4ec','#f6ada1'][i%4]);
  }
  function aligned(a,b) {
    const dx=Math.abs(b%game.n-a%game.n);
    const dy=Math.abs(Math.floor(b/game.n)-Math.floor(a/game.n));
    return !dx || !dy || dx===dy;
  }
  function paint(end=start) {
    let lines=slot.found.map(highlight).join('');
    if (start!=null) lines+=stroke(start,aligned(start,end) ? end : start,'#f9c657');
    marks.innerHTML=lines;
  }
  function update() {
    start=press=null;
    paint();
    for (const [i,li] of [...list.children].entries()) li.classList.toggle('ws-found',slot.found.includes(i));
    const done=slot.found.length===game.words.length;
    $('hint').disabled=done;
    $('ws-status').textContent=done ? '✓ '+t.won : '';
    if (done) {
      for (const i of game.paths[slot.found.at(-1)]) cells[i].classList.add('ws-last');
      const panel=$('ws-result');
      panel.querySelector('p').textContent=game.words.join(' · ');
      EndShow.review(t,game.words[slot.found.at(-1)],{board,anchor:$('ws-status'),panel,won:true,
        pictures:['#ws-board .ws-last','#ws-board button']});
    }
    if (done && slot.date) Soli.finish('wordsearch',slot.date);
    save();
  }
  function open(daily, sheet) {
    EndShow.reset();
    if (daily && state.daily?.date!==Soli.dealDate()) state.daily={date:Soli.dealDate(),found:[]};
    slot=daily ? state.daily : state.regular;
    game=sheet?.game ?? (daily ? WordSearch.daily(t.data,slot.date) : WordSearch.make(t.data,slot.theme,slot.n,slot.seed));
    const url=new URL(location.href);
    if (daily && !url.searchParams.has('daily')) {
      url.searchParams.set('daily','');
      history.replaceState(history.state,'',url);
    } else if (!daily && url.searchParams.has('daily')) {
      url.searchParams.delete('daily');
      history.replaceState(history.state,'',url);
    }
    $('day').setAttribute('aria-pressed',String(daily));
    $('ws-date').hidden=!daily;
    $('ws-date').textContent=daily ? t.daily+' · '+new Date(slot.date).toLocaleDateString(lang,{timeZone:'UTC'}) : '';
    if (t.season) printing.activate(game,sheet);
    theme.selectedIndex=game.theme;
    size.value=game.n;
    board.style.setProperty('--n',game.n);
    board.innerHTML=overlay('')+game.cells.map((c,i)=>`<button tabindex="${i?-1:0}" aria-label="${c}, ${Math.floor(i/game.n)+1}, ${i%game.n+1}">${c}</button>`).join('');
    marks=board.firstElementChild;
    cells=[...board.querySelectorAll('button')];
    cursor=0;
    hint=-1;
    list.innerHTML=game.words.map(w=>`<li>${w}</li>`).join('');
    update();
  }

  function focus(p) {
    cells[cursor].tabIndex=-1;
    cursor=p;
    cells[p].tabIndex=0;
    cells[p].focus({preventScroll:true});
  }
  function choose(a,b) {
    Soli.played();
    if (a==null) {
      start=b;
      paint();
      return;
    }
    const i=game.paths.findIndex(path=>path[0]===a && path.at(-1)===b || path[0]===b && path.at(-1)===a);
    if (i>=0 && !slot.found.includes(i)) {
      slot.found.push(i);
      if (hint===i) clearHint();
    }
    update();
  }
  function point(e,from) {
    const r=board.getBoundingClientRect(), n=game.n;
    const x=(e.clientX-r.left)*n/r.width, y=(e.clientY-r.top)*n/r.height;
    const inside=x>=0 && y>=0 && x<n && y<n;
    const cell=inside ? Math.floor(x)+Math.floor(y)*n : null;
    if (from==null || (inside && aligned(from,cell))) return cell;
     
    if (x<-.5 || y<-.5 || x>n+.5 || y>n+.5) return null;
    const col=from%n, row=Math.floor(from/n);
    const dx=x-col-.5, dy=y-row-.5, ax=Math.abs(dx), ay=Math.abs(dy);
     
    const slope=Math.tan(Math.PI/8);
    const sx=ax<ay*slope ? 0 : Math.sign(dx);
    const sy=ay<ax*slope ? 0 : Math.sign(dy);
    const steps=Math.round((dx*sx+dy*sy)/(sx*sx+sy*sy));
    const limit=(v,d)=>d<0 ? v : d>0 ? n-1-v : n;
    return from+Math.min(steps,limit(col,sx),limit(row,sy))*(sx+sy*n);
  }
  board.onpointerdown=e=>{
    if (!e.isPrimary || e.button || press) return;
    const p=point(e);
    if (p==null) return;
    e.preventDefault();
    focus(p);
    board.setPointerCapture(e.pointerId);
    press={id:e.pointerId,p,previous:start};
    if (start==null) start=p;
    paint(p);
  };
  board.onpointermove=e=>{
    if (press?.id!==e.pointerId) return;
    const p=point(e,press.p);
    if (p!==press.p) start=press.p;
    paint(p ?? press.p);
  };
  board.onpointerup=e=>{
    if (press?.id!==e.pointerId) return;
     
     
    e.stopPropagation();
    const down=press, p=point(e,down.p);
    press=null;
    if (p==null) return update();
    choose(p===down.p ? down.previous : down.p,p);
  };
  board.onlostpointercapture=board.onpointercancel=e=>{ if (press?.id===e.pointerId) update(); };
  board.onclick=e=>{
    if (!e.detail && cells.includes(e.target)) choose(start,cells.indexOf(e.target));
  };
  board.onkeydown=e=>{
    if (e.key==='Escape') { clearHint(); update(); return; }
    const n=game.n, x=cursor%n;
    const delta={ArrowLeft:x>0?-1:0,ArrowRight:x<n-1?1:0,ArrowUp:-n,ArrowDown:n}[e.key];
    if (delta==null) return;
    e.preventDefault();
    const p=cursor+delta;
    if (cells[p]) { focus(p); paint(p); }
  };
  function clearHint() {
    board.querySelector('.ws-tip')?.classList.remove('ws-tip');
    list.querySelector('.ws-tip')?.classList.remove('ws-tip');
  }
  $('hint').onclick=()=>{
    update();
    clearHint();
    do { hint=(hint+1)%game.words.length; } while (slot.found.includes(hint));
    const p=game.paths[hint][0];
    cells[p].classList.add('ws-tip');
    list.children[hint].classList.add('ws-tip');
    focus(p);
  };
  $('day').onclick=()=>open(slot.date!==Soli.dealDate());
  function startNew() {
    state.regular=fresh(theme.selectedIndex,Number(size.value));
    open(false);
  }
  size.onchange=theme.onchange=$('new').onclick=startNew;
  big.checked=!!state.large;
  big.onchange=()=>{ state.large=big.checked; save(); };
  if (t.season) {
    printing=seasonalPrinting(t,play);
    function play(sheet) {
      state.regular=fresh(sheet.game.theme,sheet.game.n);
      open(false,sheet);
    }
    play(printing.first);
    return;
  }
  $('ws-print').onclick=()=>window.print();
  addEventListener('beforeprint',()=>{
    const title=(slot.date?t.daily:t.name)+' · '+t.data.groups[game.theme].name;
    $('ws-sheets').innerHTML=[false,true].map(answer=>`<section>
      <h2>${answer?t.solution:title}</h2>
      <div class="ws-board" dir="ltr" style="--n:${game.n}">${overlay(answer?game.paths.map((_,i)=>highlight(i)).join(''):'')}
      ${game.cells.map(c=>`<span>${c}</span>`).join('')}</div>
      <ul>${game.words.map(w=>`<li>${w}</li>`).join('')}</ul></section>`).join('');
  });
  addEventListener('afterprint',()=> $('ws-sheets').replaceChildren());
  open(new URLSearchParams(location.search).has('daily'));
})();
