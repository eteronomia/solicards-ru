 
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
 
var Remi=(()=>{
  let rand=Math.random;
  const range=n=>Array.from({length:n},(_,i)=>i), colors=range(4);
  const rank=c=>c%13+1, face=c=>c>=104?52:c%52, wild=c=>c>=104;
  const stones=groups=>groups.flatMap(g=>g.tiles), sum=a=>a.reduce((s,x)=>s+x,0);
  const value=(c,set=true,high=false)=>rank(c)===1?set?25:high?10:5:rank(c)>=10?10:5;
  const suits=f=>colors.map(i=>13*i+f%13);
  function shuffle(a) {
    for(let i=a.length-1;i>0;i--) {
      const k=Math.floor(rand()*(i+1)); [a[i],a[k]]=[a[k],a[i]];
    }
    return a;
  }
  const doubles=h=>h.filter(c=>c<52 && h.includes(c+52));
  function start(o={},old) {
    o={players:4,min:50,double:false,...o};
    const n=o.players, seats=range(n), first=old?(old.first+1)%n:Math.floor(rand()*n);
    const wall=shuffle(range(106)), atu=wall.splice(wall.findIndex(c=>!wild(c)),1)[0];
     
     
    const cut=rank(atu)*7-1;
    wall.push(...wall.splice(0,cut));
    const hand=seats.map(()=>[]);
    for(let k=0;k<2*n;k++) hand[(first+k)%n].push(...wall.splice(0,k?7:8));
    return {o,first,turn:first,turns:0,round:old?old.round+1:1,totals:old?old.totals.slice():seats.map(()=>0),
      phase:'play',hand,atu,bonus:hand.findIndex(h=>h.some(c=>face(c)===face(atu))),stock:wall.reverse(),
      pile:[],table:[],bank:seats.map(()=>0),open:seats.map(()=>false),taken:seats.map(()=>[]),paid:[],
      offers:hand.map(h=>doubles(h)[0]??-1),result:null};
  }
  const patterns=[], links=range(53).map(()=>range(53).map(()=>[]));
  function pattern(faces,set=false) {
    const points=sum(faces.map((f,i)=>value(f,set,i>0)));
    patterns.push({faces,set,points});
    if(faces.length===3) for(const x of faces) for(const y of faces) if(x!==y)
      links[x][y].push(faces.find(f=>f!==x && f!==y));
  }
  for(let r=0;r<13;r++) {
    const all=suits(r); pattern(all,true);
    for(const f of all) pattern(all.filter(x=>x!==f),true);
    for(const f of all) for(let n=3;n<=14-r;n++)
      pattern(range(n).map(k=>f+k-(r+k>=13?13:0)));
  }
   
   
   
  function best(hand,need=false,reserve=false,exact=false) {
    if(hand.length<3+Number(reserve)) return [];
    if(hand.length>20) {
       
       
      const rack=hand.slice().sort((a,b)=>face(a)-face(b));
      for(const g of patterns) {
        if(exact ? !g.faces.includes(face(rack[0])) : g.faces.length!==3) continue;
        const rest=rack.slice(),tiles=[];
        for(const f of g.faces) {
          const i=rest.findIndex(t=>face(t)===f);
          if(i<0 && !wild(rest.at(-1))) break;
          tiles.push(rest.splice(i,1)[0]);
        }
        if(tiles.length!==g.faces.length || tiles.filter(wild).length*3>tiles.length) continue;
        if(!exact) return [{...g,tiles}];
        const tail=best(rest,false,false,true);
        if(tail.length) return [{...g,tiles},...tail];
      }
      return [];
    }
    const h=hand.slice().sort((a,b)=>face(a)-face(b)), n=h.length;
    const at=new Int32Array(53), choices=range(n).map(()=>[]), seen=new Map();
    h.forEach((c,i)=>at[face(c)]|=1<<i);
    const j=at[52], count=j?j&(j-1)?2:1:0, tiles=[];
    let second=0;
    for(let i=1;i<n;i++) if(face(h[i])===face(h[i-1])) second|=1<<i;
    function visit(g,i,mask,left) {
      if(i===g.faces.length) {
        const old=seen.get(mask);
        if(!old || g.points>old.points) seen.set(mask,{...g,tiles:tiles.slice(0,i),mask,skip:((mask&second)>>1)&~mask});
        return;
      }
      for(let b=(at[g.faces[i]]|(left?j:0))&~mask;b;b&=b-1) {
        const bit=b&-b;
        tiles[i]=h[31-Math.clz32(bit)];
        visit(g,i+1,mask|bit,left-Number(!!(bit&j)));
      }
    }
    outer: for(const g of patterns) {
      const m=g.faces.length;
      if(m>n || m>8 && !(exact && m===n)) continue;
      const limit=Math.min(count,Math.floor(m/3));
      let missing=0;
      for(const f of g.faces) if(!at[f] && ++missing>limit) continue outer;
      visit(g,0,0,limit);
    }
    const memo=new Map(), fail={score:-Infinity};
    for(const g of seen.values()) choices[31-Math.clz32(g.mask&-g.mask)].push(g);
    function solve(mask,run,keep) {
      if(!mask) return run||keep?fail:{score:0};
      const key=mask*4+run*2+Number(keep);
      if(memo.has(key)) return memo.get(key);
      const bit=mask&-mask;
      let top=exact?fail:solve(mask^bit,run,false);
      for(const g of choices[31-Math.clz32(bit)]) if(!(mask&g.skip) && (mask&g.mask)===g.mask) {
        const rest=solve(mask^g.mask,run&&g.set,keep);
        const score=rest.score+(need?g.points*100+g.tiles.length:g.tiles.length*1000+g.points)-.01;
        if(score>top.score) top={score,g,rest};
      }
      memo.set(key,top); return top;
    }
    const groups=[];
    for(let x=solve((1<<n)-1,need,reserve);x.g;x=x.rest) groups.push(x.g);
    return groups;
  }
  const owns=(h,a)=>new Set(a).size===a.length && a.every(c=>h.includes(c));
  function plan(S,selected) {
    const p=S.turn,h=S.hand[p], need=!S.open[p];
    if(selected && (!owns(h,selected) || selected.length>=h.length)) return;
    const groups=best(selected||h,need,!selected,!!selected);
    if(!groups.length || selected && stones(groups).length!==selected.length ||
      need && sum(groups.map(g=>g.points))<S.o.min) return;
    return groups;
  }
   
   
  function attach(g,c,left=false) {
    const a=g.faces, f=face(c), t=g.tiles;
    if(wild(c) && (t.filter(wild).length+1)*3>t.length+1) return;
    if(g.set) {
      if(t.length===4) return;
      const real=t.filter(x=>!wild(x)).map(face);
      if(!wild(c) && (rank(f)!==rank(a[0]) || real.includes(f))) return;
      const tiles=t.concat(c), missing=suits(a[0]).find(x=>!tiles.some(y=>face(y)===x));
      return {...g,tiles,faces:tiles.map(x=>wild(x)?missing:face(x))};
    }
    for(const front of [left,!left]) {
      const end=front?a[0]:a.at(-1);
      if(rank(end)===1) continue;
      const x=front?end-1:rank(end)===13?end-12:end+1;
      if(wild(c) || f===x) return {...g,tiles:front?[c,...t]:t.concat(c),faces:front?[x,...a]:a.concat(x)};
    }
  }
   
   
  function swaps(S,selected) {
    const p=S.turn,h=selected||S.hand[p], out=[];
    if(!S.open[p] || h.length<3 || S.hand[p].length<4 || !owns(S.hand[p],h)) return out;
    S.table.forEach((g,i)=>{
      if(S.now && g.p!==p) return;
      g.tiles.forEach((j,k)=>{
        if(!wild(j)) return;
        const want=g.set?suits(g.faces[0]).filter(f=>!g.tiles.some(c=>face(c)===f)):[g.faces[k]];
        const pay=want.map(f=>h.find(c=>face(c)===f));
        if(pay.includes(undefined) || pay.length+2>=S.hand[p].length) return;
        const rest=h.filter(c=>!pay.includes(c) && !wild(c));
        for(const x of rest) for(const y of rest) if(x<y && links[face(x)][face(y)].length)
          out.push({type:'swap',i,j,pay,pair:[x,y]});
      });
    });
    return out;
  }
  function finish(S,p=-1,c=-1) {
    const instant=p>=0 && S.now, doubled=S.o.double && wild(c);
    const pts=S.hand.map((h,i)=>{
      const left=sum(h.map(x=>wild(x)?25:value(x)));
      const base=S.open[i]?S.bank[i]-left:-200;
      return (base+(S.bonus===i?25:0)+(i===p?instant?200:100:0))*(i===p && doubled?2:1);
    });
    S.totals=S.totals.map((v,i)=>v+pts[i]);
    const winners=S.round===S.o.players?range(S.o.players).filter(i=>S.totals[i]===Math.max(...S.totals)):[];
    S.result={p,c,instant,doubled,pts,winners};
  }
   
  function variants(g) {
    if(g.set || !g.tiles.some(wild)) return [g];
    const real=g.tiles.filter(c=>!wild(c)), js=g.tiles.filter(wild), out=[g];
    for(const pattern of patterns) {
      const {faces,set}=pattern;
      if(set || faces.length!==g.tiles.length || faces[0]===g.faces[0]) continue;
      const left=real.slice(), tiles=[];
      for(const f of faces) {
        const i=left.findIndex(c=>face(c)===f);
        tiles.push(i<0?js[tiles.filter(wild).length]:left.splice(i,1)[0]);
      }
      if(!left.length) out.push({...pattern,tiles});
    }
    return out;
  }
  function play(S,a) {
    if(S.result) return false;
    const p=S.turn,h=S.hand[p], {type,c,i,selected}=a;
    function score(g,tiles) {
      g.tiles.forEach((t,k)=>{
        if(!tiles.includes(t)) return;
        if(!wild(t)) S.bank[p]+=value(t,g.set,k>0);
        else if(!S.paid.includes(t)) { S.bank[p]+=50; S.paid.push(t); }
      });
    }
    function orient(groups) {
      if(!a.starts) return groups;
      return groups.map((g,i)=>variants(g).find(v=>v.faces[0]===a.starts[i])||g);
    }
    function lay(groups) {
      const used=stones(groups);
      S.hand[p]=S.hand[p].filter(t=>!used.includes(t));
      for(const g of groups) { score(g,g.tiles); S.table.push({...g,p}); }
      if(!S.open[p]) S.now=S.open[p]=true;
    }
    if(type==='exchange' && !S.turns && i>0 && S.offers[i]>=0 && doubles(S.hand[0]).includes(c)) {
      const d=S.offers[i];
      for(const k of [0,52]) {
        S.hand[0][S.hand[0].indexOf(c+k)]=d+k;
        S.hand[i][S.hand[i].indexOf(d+k)]=c+k;
      }
      S.offers.fill(-1); return true;
    }
    if(type==='cancel' && S.before) {
      const b=S.before; delete S.before;
      Object.assign(S,b); return true;
    }
    if(S.phase==='draw') {
      if(type==='draw') {
        if(!S.stock.length) {
          if(S.rebuilt || S.pile.length<2) { finish(S); return true; }
          S.rebuilt=true; S.stock=shuffle(S.pile.splice(1)); S.taken=S.taken.map(()=>[]);
        }
        h.push(S.stock.pop());
      } else if(type==='atu') {
        S.before={phase:'draw',hand:S.hand.map(a=>a.slice()),bank:S.bank.slice(),table:S.table.slice(),
          open:S.open.slice(),paid:S.paid.slice(),now:false};
        h.push(S.atu);
      } else if(type==='take' && S.open[p] && h.length>2 && S.pile.length>1) {
        if(i==null || i===S.pile.length-1) {
          h.push(S.pile.pop()); S.taken[p].push(h.at(-1));
        } else {
          if(!Number.isInteger(i) || i<1 || i>=S.pile.length-1 || selected?.length!==2 || !owns(h,selected)) return false;
          const groups=best([...selected,S.pile[i]],false,false,true);
          if(!groups.length) return false;
          const row=S.pile.splice(i); h.push(...row); S.taken[p].push(...row.slice(1)); lay(orient(groups));
        }
      } else return false;
      S.phase='play'; return true;
    }
    if(type==='discard' && h.includes(c) && (!S.before || h.length===1 && c!==S.atu)) {
      h.splice(h.indexOf(c),1); S.pile.push(c); S.turns++;
      S.taken[p]=S.taken[p].filter(t=>t!==c);
      if(!h.length) { delete S.before; finish(S,p,c); }
      else { S.turn=(p+1)%S.o.players; S.phase='draw'; S.now=false; }
      return true;
    }
    if(!S.turns) return false;
    if(type==='lay') {
      const groups=plan(S,selected);
      if(!groups) return false;
      const chosen=orient(groups);
      if(!S.open[p] && sum(chosen.map(g=>g.points))<S.o.min) return false;
      lay(chosen); return true;
    }
    if(!S.open[p] || h.length<2) return false;
    if(type==='add' && h.includes(c) && S.table[i] && (!S.now || S.table[i].p===p)) {
      const g=attach(S.table[i],c,a.left);
      if(!g) return false;
      score(g,[c]); S.table[i]=g; h.splice(h.indexOf(c),1); return true;
    }
    if(type==='swap') {
      const m=swaps(S,selected).find(m=>m.i===i && (a.j==null || m.j===a.j) &&
        (!a.pair || m.pair.every(t=>a.pair.includes(t))));
      if(!m) return false;
      const g=S.table[i], tiles=g.tiles.slice(), k=tiles.indexOf(m.j);
      tiles.splice(k,1,...m.pay);
      const fixed={...g,tiles,faces:g.set?tiles.map(face):g.faces};
      score(fixed,m.pay); S.table[i]=fixed;
      S.hand[p]=h.filter(t=>!m.pay.includes(t));
      lay(orient(best([...m.pair,m.j]))); return true;
    }
    return false;
  }
  function attack(S,h) {
    for(const c of h) {
      const i=S.table.findIndex(g=>(!S.now || g.p===S.turn) && attach(g,c));
      if(i>=0) return {type:'add',c,i};
    }
  }
  function pickup(S,h,depth) {
    const row=S.pile, last=row.at(-1);
    if(h.length<=2 || row.length<2) return;
    if(wild(last) || attack(S,[last])) return {type:'take'};
    for(let i=row.length-1;i>=Math.max(1,row.length-1-depth);i--) {
      const f=face(row[i]);
      for(const x of h) for(const y of h) if(x<y) {
        const a=face(x),b=face(y);
        if(links[a][b].includes(f) || (wild(y) && links[a][f].length) || (wild(row[i]) && links[a][b].length))
          return i===row.length-1?{type:'take'}:{type:'take',i,selected:[x,y]};
      }
    }
  }
  function choose(S,level=3,policy={}) {
    const p=S.turn,h=S.hand[p], open=S.open[p], hard=level===3, easy=level===1;
    if(S.phase==='draw') {
      if(open && h.length===1 && attack(S,[S.atu])) return {type:'atu'};
      if(open && !easy) {
        const take=pickup(S,h,hard?policy.depth??2:0);
        if(take) return take;
      }
      return {type:'draw'};
    }
    if(h.length===1) return S.before && h[0]===S.atu ? {type:'cancel'} : {type:'discard',c:h[0]};
    if(S.before && open && h.includes(S.atu)) {
      const m=attack(S,[S.atu]); if(m) return m;
    }
    let groups;
    if(S.turns) {
      groups=plan(S);
      if(groups && (!easy || rand()<.45)) {
        const left=h.length-stones(groups).length;
         
         
        if(open || !hard || left===1 || left>(policy.wait??3) || S.open.some(Boolean) || S.turns>16)
          return {type:'lay'};
      }
      if(open && (!easy || rand()<.5)) {
        const m=hard && swaps(S)[0] || attack(S,h);
        if(m) return m;
      }
    }
    if(S.before) return {type:'cancel'};
    const made=stones(groups||best(h)), next=(p+1)%S.o.players;
    const visible=new Set([S.atu,...h,...S.pile,...stones(S.table)]);
    const known=[...new Set(S.taken[next])].filter(t=>!visible.has(t));
    const live=new Int8Array(53).fill(2);
    for(const c of visible) live[face(c)]--;
    for(const t of new Set(S.taken.flat())) if(!visible.has(t)) live[face(t)]--;
    let low=Infinity,c;
    for(const t of h) {
      const f=face(t);
      let score=wild(t)?500:made.includes(t)?100:0;
      if(easy) score=score*.04+rand()*12;
      else if(!hard) {
        for(const x of h) if(links[f][face(x)].length) score++;
        score+=rand()*5;
      } else {
        for(const x of h) for(const v of links[f][face(x)])
          score+=live[v]*(made.includes(x)?.15:1)*(open?1:value(v)/5);
        score+=value(t)*(open?-.5:.12);
        if(S.open[next]) {
          if(S.table.some(g=>attach(g,t)) || known.some(x=>known.some(y=>links[face(x)][face(y)].includes(f)))) score+=300;
          if(known.some(x=>links[f][face(x)].length)) score+=8;
        }
      }
      if(score<low) { low=score; c=t; }
    }
    return {type:'discard',c};
  }
  return {start,play,choose,variants,best,plan,stones,swaps,attach,doubles,face,rank,wild,value,random:f=>rand=f};
})();
if(typeof module!=='undefined') module.exports=Remi;
 
(() => {
  const localStorage = Soli.store;
  const $ = id=>document.getElementById(id), cfg=JSON.parse($('cfg').textContent), T=cfg.t, R=Remi;
  const board=$('board'), KEY='solicards-remiro', RKEY=KEY+'-rules', OPTS=cfg.options, pack=cfg.decks[0];
  const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const read = (key, def) => { try { return JSON.parse(localStorage.getItem(key)) ?? def; } catch { return def; } };
  const write = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch {   } };
  const seats = EndShow.seats(T,KEY+'-names',read,write,render);
  const rules = { ...Object.fromEntries(OPTS.map((o) => [o.id, o.def])), ...read(RKEY, {}) };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  let S, slots=[], picked=[], drawn=-1, drag, timer, level=read(KEY+'-opt',2);
  const mine=()=>!S.result && S.turn===0, playing=()=>mine() && S.phase==='play';
  const save=()=>write(KEY,{S,slots,drawn});
  const label=c=>R.wild(c)?'Joly':R.rank(c)+' '+pack.suits[Math.floor(R.face(c)/13)];
  const tile=(c,extra='')=>c==null?'<i class="stone empty"></i>':
    `<i class="stone ${extra}" role="img" aria-label="${label(c)}" style="--r:${R.wild(c)?13:c%13};--s:${R.wild(c)?0:Math.floor(R.face(c)/13)}"></i>`;
  const group=g=>g.tiles.map((c,k)=>R.wild(c)?tile(g.set && g.tiles.length===3?c:g.faces[k],'sub'):tile(c)).join('');
  const button=(id,text,on=true)=>`<button id="${id}" ${on?'':'disabled'}>${text}</button>`;
  const rows=()=>Math.max(2,Math.ceil(S.hand[0].length/8));
  const offer=()=>!S.turns && S.offers[0]>=0 && S.offers.slice(1).some(x=>x>=0);
  function arrange(byNumber) {
    const h=S.hand[0], used=byNumber?[]:R.stones(R.best(h));
    const key=c=>byNumber?R.wild(c)?99:R.rank(c)*5+R.face(c)/13:R.face(c);
    slots=used.concat(h.filter(c=>!used.includes(c)).sort((a,b)=>key(a)-key(b)));
    picked=[]; sync();
  }
  function sync() {
    const h=S.hand[0];
    slots=Array.from({length:rows()*8},(_,i)=>h.includes(slots[i])?slots[i]:null);
    for(const c of h) if(!slots.includes(c)) slots[slots.indexOf(null)]=c;
    save();
  }
  function push(from,to) {
    const c=slots[from]; slots[from]=null;
    let hole=from;
    slots.forEach((v,i)=>{ if (v==null && Math.abs(i-to)<Math.abs(hole-to)) hole=i; });
    const step=Math.sign(to-hole);
    for (let i=hole;i!==to;i+=step) slots[i]=slots[i+step];
    slots[to]=c; save(); render();
  }
  board.classList.add('okey'); board.style.setProperty('--cols',8);
  board.innerHTML='<div id="rivals"></div><div id="sets"></div><div id="middle"></div><div id="message" aria-live="polite"></div><div id="rack"></div><div id="actions"></div><dialog id="choice"></dialog>';
  $('end').classList.add('okeyEnd','remiroEnd');
  const box=$('choice');
  const canDiscard=c=>playing() && !offer() && (!S.before || S.hand[0].length===1 && c!==S.atu);
  const canTake=()=>mine() && !playing() && S.open[0] && S.hand[0].length>2;
  const slot=(id,title,content,on)=>button(id,content+'<span>'+title+'</span>',!!on);
  function pile(i) {
    const last=i===S.pile.length-1, ok=i && canTake() && (last ||
      picked.length===2 && R.best([...picked,S.pile[i]]).length);
    return button('row'+i,tile(S.pile[i]),ok);
  }
  function target(i) {
    const g=S.table[i];
    if(!playing() || !S.open[0] || S.hand[0].length<2 || S.now && g.p) return;
    if(picked.length===1 && R.attach(g,picked[0])) return {type:'add',c:picked[0],i};
    return R.swaps(S,picked).find(m=>m.i===i && m.pay.length+2===picked.length);
  }
  function meld(i) {
    const g=S.table[i];
    return `<button data-i="${i}" ${target(i)?'':'disabled'} title="${T.names[g.p]}">${group(g)}</button>`;
  }
  function render(note) {
    seats.apply(S.hand.length);
    $('hint').disabled=!mine() || offer();
    board.dataset.turn = mine() || offer() ? 'me' : '';
    const draw=mine()&&!playing(), hand=S.hand[0], c=picked[0], one=picked.length===1, open=S.open[0];
    board.classList.toggle('large',look.cards==='big');
    $('rivals').innerHTML=S.hand.map((h,p)=>!p?'':`<div class="${S.turn===p?'on':''}">
      <b>${T.tags[p]} · ${S.totals[p]}</b>
      <span class="rail">${h.map(()=>'<i></i>').join('')}</span>
      <small>${S.open[p]?'S-a etalat · '+h.length:h.length+' '+(h.length===1?'piatră':'pietre')}</small></div>`).reverse().join('');
    const stock=S.stock.length?'Trage · '+S.stock.length:S.rebuilt || S.pile.length<2?'Punctaj':'Amestecă';
    const n=S.pile.length;
    $('middle').innerHTML='<div class="near">'+slot('atu','Atu',tile(S.atu),draw)+
      slot('draw',stock,'<i class="stone reverse"></i>',draw)+
      slot('take','Ia ultima',tile(n>1?S.pile.at(-1):null),canTake() && n>1)+
      slot('discard','Aruncă',tile(playing() && one?c:null),one && canDiscard(c))+'</div>'+
      '<div class="line">'+S.pile.map((t,i)=>i<n-9?'':pile(i)).join('')+button('past','Șir · '+n,n)+'</div>';
    const indices=S.table.map((_,i)=>i), show=[];
    let room=board.clientWidth<600?12:Math.min(25,Math.floor((board.clientWidth-110)/34));
    for(const i of indices.reverse().sort((a,b)=>!!target(b)-!!target(a))) {
      const len=S.table[i].tiles.length;
      if(show.length && len>room) continue;
      show.unshift(i); room-=len+.5;
    }
    if (draw && !canTake()) {
      $('take').disabled=false;
      $('take').classList.add('unavailable');
    }
    $('sets').innerHTML=show.map(meld).join('')+(show.length<S.table.length?button('all','Toate · '+S.table.length):'');
    $('rack').inert=!!S.result;
    $('rack').innerHTML=Array.from({length:rows()},(_,r)=>'<div>'+slots.map((t,i)=>Math.floor(i/8)!==r?'':`<button data-slot="${i}" ${t==null?'aria-label="Loc liber"':`data-c="${t}" aria-pressed="${picked.includes(t)}" aria-label="${label(t)}"`}>${t==null?'':tile(t,t===drawn?'fresh':'')}</button>`).join('')+'</div>').join('');
    const last=playing() && hand.length===1, end=last && canDiscard(hand[0]);
    $('actions').innerHTML=button('runs','Formații')+button('pairs','Numere')+
      (offer()?button('trade','Schimbă dubla')+button('skip','Refuză'):
       (playing() && S.turns?button('lay',open?'Pune jos':'Etalează'):'')+
       (S.before?button('cancel','Renunță'):'')+button('throw',end?'Închide':'Aruncă',!$('discard').disabled));
    const swap=show.some(i=>target(i)?.type==='swap');
    function drawPrompt() {
      if(!canTake() || n<2) return S.stock.length?'Trage o piatră din teanc.':'Apasă „'+stock+'”.';
      if(!S.stock.length) return S.rebuilt?'Punctaj sau șir?':'Amestecă sau ia din șir.';
      return 'Trage sau ia din șir.';
    }
    $('message').textContent=note || (offer()?'Ai o dublă. Vrei să faci schimb?':!mine()?T.names[S.turn]+' e la rând.':
      draw?drawPrompt():
      swap?'Apasă pe formație ca să iei joly-ul.':end?'Aruncă ultima piatră.':
      last?'Nu poți arunca atuul. Apasă pe „Renunță”.':S.before?'Joacă atuul și închide sau renunță.':
      show.some(i=>target(i))?'Apasă pe formație ca să lipești piatra.':
      !S.turns?'Alege o piatră de aruncat.':picked.length>1?picked.length+' pietre alese.':
      open?'Pune jos sau aruncă o piatră.':'Etalează cel puțin '+S.o.min+' de puncte sau aruncă o piatră.');
    $('scoreline').innerHTML=`<span>Mâna ${S.round} din ${S.o.players}</span><span>${T.names[0]} <b>${S.totals[0]}</b></span>`+
      (S.bonus>=0?'<span>Atu · '+T.names[S.bonus]+' +25</span>':'');
    if(S.result) report();
  }
  function next() {
    clearTimeout(timer);
    if(!offer() && !S.result && S.turn) timer=Computer.schedule(()=>drag?next():EndShow.playTurn(S,R,level,move),quiet?12:450);
  }
  function move(a, staging=false) {
    const p=S.turn;
    const before=S.table.flatMap(g=>g.tiles);
    if(!R.play(S,a)) {
      $('message').textContent=a.type==='lay' && !S.open[0]?'O suită și cel puțin '+S.o.min+' de puncte.':'Verifică formația și lasă o piatră de aruncat.';
      return;
    }
    if (a.type==='draw' || a.type==='take') S.fresh=[];
    (S.fresh ||= []).push(...S.table.flatMap(g=>g.tiles).filter(c=>!before.includes(c)));
    if (staging) return;
    if (!p) Soli.played();
    if(!p || a.type==='exchange') {
      picked=[];
      if(['draw','take','atu'].includes(a.type)) drawn=S.hand[0].at(-1);
      if(!S.hand[0].includes(drawn) || a.type==='discard') drawn=-1;
    }
    sync(); render(); next();
  }
  function deal(fresh) {
    EndShow.reset(); Computer.reset();
    S=fresh?R.start(rules):R.start(S.o,S); drawn=-1; drag=null;
    $('end').hidden=true; board.closest('.desk').inert=false;
    arrange(false); render(); next();
  }
  function report() {
    const {winners,p,pts,instant,doubled}=S.result, over=winners.length>0;
    $('endh').textContent=over?'Sfârșitul partidei':'Mâna '+S.round;
    const line=p<0?'Nimeni n-a închis.':(p?T.names[p]+' a închis':'Ai închis')+(instant?' pe tablă':'')+(doubled?' cu joly. Punctaj dublu.':'.');
    $('endb').innerHTML='<p>'+line+'</p>'+
      '<table><thead><tr><th></th><th>Mâna '+S.round+'</th><th>Total</th></tr></thead><tbody>'+
      pts.map((v,i)=>`<tr class="${winners.includes(i)?'victor':''}"><th>${T.names[i]}</th><td>${v}</td><td>${S.totals[i]}</td></tr>`).join('')+
      '</tbody></table>'+(over?'<p>'+(winners.length>1?'Egalitate · '+winners.map(i=>T.names[i]).join(', '):winners[0]?T.names[winners[0]]+' a câștigat partida.':'Ai câștigat partida!')+'</p>':'');
    $('endgo').textContent=over?T.again:T.next; $('endgo').onclick=()=>deal(over);
    EndShow.tiles(S,T,line,tile,group,label,'take');
  }
  function dialog(title,html) {
    box.innerHTML='<b>'+title+'</b><div>'+html+'</div>'+button('closeBox','Înapoi');
    box.showModal();
  }
  function preview(a,groups) {
    if(!groups?.some(g=>g.tiles.some(R.wild))) return move(a);
    const options=groups.map(R.variants), index=groups.map(()=>0);
    function show() {
      const chosen=options.map((list,i)=>list[index[i]]);
      dialog(options.some(list=>list.length>1)?'Apasă pe suită ca să muți joly-ul.':'Verifică formațiile cu joly.',chosen.map((g,i)=>button('v'+i,group(g),options[i].length>1)).join('')+
        button('confirm','Pune jos',S.open[0] || chosen.reduce((v,g)=>v+g.points,0)>=S.o.min));
      box.onclick=e=>{
        const b=e.target.closest('button');
        if(!b) return;
        box.close(); box.onclick=null;
        if(b.id==='confirm') move({...a,starts:chosen.map(g=>g.faces[0])});
        else if(b.id[0]==='v') { const i=+b.id.slice(1); index[i]=(index[i]+1)%options[i].length; show(); }
        e.stopPropagation();
      };
    }
    show();
  }
  board.onclick=e=>{
    const b=e.target.closest('button');
    if(!b || b.disabled) return;
    const id=b.id, c=picked[0];
    if(box.open) box.close();
    if(b.dataset.slot!=null) {
      if(b.dataset.c!=null) {
        const t=+b.dataset.c;
        picked=picked.includes(t)?picked.filter(x=>x!==t):playing() && S.turns || canTake()?[...picked,t]:[t];
        render();
      } else if(picked.length===1) push(slots.indexOf(c),+b.dataset.slot);
    } else if(id==='runs' || id==='pairs') { arrange(id==='pairs'); render(); }
    else if(id==='past') dialog('Șirul de pietre',S.pile.map((_,i)=>pile(i)).join(''));
    else if(id==='all') dialog('Formații',S.table.map((_,i)=>meld(i)).join(''));
    else if(id==='trade') dialog('Ce dublă dai la schimb?',R.doubles(S.hand[0]).map(t=>button('pair'+t,tile(t)+tile(t))).join(''));
    else if(id.startsWith('pair')) move({type:'exchange',i:S.offers.findIndex((x,i)=>i && x>=0),c:+id.slice(4)});
    else if(id==='skip') { S.offers.fill(-1); sync(); render(); next(); }
    else if(!mine()) return;
    else if(id==='take' && !canTake()) $('message').textContent=!S.open[0]?'Etalează înainte să iei din șir.':'Ai nevoie de cel puțin trei pietre pe tablă.';
    else if(b.dataset.i!=null) {
      const a=target(+b.dataset.i);
      if(a.type==='swap') preview({...a,selected:picked},R.best([...a.pair,a.j]));
      else if(R.wild(a.c) && !S.table[a.i].set) {
        const g=S.table[a.i];
        dialog('La ce capăt?', [false,true].map(left=>button('end'+Number(left),group(R.attach(g,a.c,left)))).join(''));
        box.onclick=ev=>{
          const el=ev.target.closest('button');
          if(!el) return;
          box.close(); box.onclick=null;
          if(el.id.startsWith('end')) move({...a,left:el.id==='end1'});
          ev.stopPropagation();
        };
      } else move(a);
    } else if(id==='throw' || id==='discard') move({type:'discard',c});
    else if(id==='lay') {
      const selected=picked.length?picked:undefined;
      preview({type:'lay',selected},R.plan(S,selected));
    } else if(id.startsWith('row')) {
      const i=+id.slice(3);
      if(i===S.pile.length-1) move({type:'take'});
      else preview({type:'take',selected:picked,i},R.best([...picked,S.pile[i]]));
    } else if(['draw','take','atu','cancel'].includes(id)) move({type:id});
  };
  box.onclose=()=>{ if(!box.open) box.replaceChildren(); };
  box.oncancel=()=>{ box.onclick=null; };
  const rack=$('rack');
  rack.onpointerdown=e=>{
    const b=e.target.closest('[data-c]');
    if (!b || e.button || drag) return;
    drag={from:+b.dataset.slot,x:e.clientX,y:e.clientY,id:e.pointerId,b};
    b.setPointerCapture(e.pointerId);
  };
  rack.onpointermove=e=>{
    if (!drag || drag.id!==e.pointerId) return;
    const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
    if (!drag.moved && Math.hypot(dx,dy)<6) return;
    drag.moved=true; drag.b.classList.add('moving'); drag.b.style.translate=dx+'px '+dy+'px';
  };
  rack.onpointercancel=()=>{ drag=null; render(); };
  rack.onpointerup=e=>{
    if (!drag || drag.id!==e.pointerId) return;
    const {from,moved,b}=drag; drag=null;
    if (!moved) return;
    b.style.pointerEvents='none';
    const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('button');
    if (target?.dataset.slot!=null) push(from,+target.dataset.slot);
    else if (canDiscard(slots[from]) && ['discard','throw'].includes(target?.id)) move({type:'discard',c:slots[from]});
    else render();
  };
  $('hint').onclick=()=>{
    if(!mine() || offer()) return;
    const a=R.choose(S,3);
    picked=a.type==='swap'?[...a.pay,...a.pair]:a.selected|| (a.c==null?[]:[a.c]); render();
    let b;
    if(a.type==='take' && a.i!=null) b=$('row'+a.i);
    else if(a.i!=null) b=board.querySelector('[data-i="'+a.i+'"]');
    else b=$(a.type==='discard'?'throw':a.type);
    b?.classList.add('suggest');
  };
  $('new').onclick=()=>{ if (confirm(T.sure)) deal(true); };
  document.documentElement.style.setProperty('--back','url('+pack.back+')');
  const pickLevel = $('opt'); pickLevel.value = String(level); if (pickLevel.selectedIndex < 0) { pickLevel.value = '2'; level = 2; }
  pickLevel.onchange = () => { level = Number(pickLevel.value); try { localStorage.setItem(`${KEY}-opt`, level); } catch {   } };
  const panel = $('rulesBox');
  if (panel) {
    const fill = () => { panel.innerHTML = `<h2>${esc(T.rules)}</h2>${OPTS.map((o) => (o.values ? `<label class="opt"><span>${esc(o.label)}${o.note ? `<small>${esc(o.note)}</small>` : ''}</span><select data-o="${o.id}">${o.values.map((v, i) => `<option value="${v}"${String(rules[o.id]) === String(v) ? ' selected' : ''}>${esc(o.names?.[i] ?? v)}</option>`).join('')}</select></label>` : `<label class="opt"><input type="checkbox" data-o="${o.id}"${rules[o.id] ? ' checked' : ''}> <span>${esc(o.label)}${o.note ? `<small>${esc(o.note)}</small>` : ''}</span></label>`)).join('')}<p class="note">${esc(T.rulesNote)}</p><button type="button" class="done">${esc(T.done)}</button>`; };
    $('rules').onclick = () => { fill(); seats.edit(panel,rules.players || S.hand.length); panel.showModal(); };
    panel.addEventListener('click', (ev) => { if (ev.target === panel || ev.target.closest('.done')) panel.close(); });
    panel.addEventListener('change', (ev) => { const o = ev.target.dataset.o; if (!o) return; rules[o] = ev.target.type === 'checkbox' ? ev.target.checked : Number(ev.target.value); if (o === 'players') seats.edit(panel,rules.players); try { localStorage.setItem(RKEY, JSON.stringify(rules)); } catch {   } });
  }
  const root = document.documentElement, look = { table: 'green', back: 'red', cards: 'classic' }; try { Object.assign(look, JSON.parse(localStorage.getItem('solicards-look') || '{}')); } catch {   }
  const paint = () => { for (const k in look) root.dataset[k] = look[k]; }; paint();
  const sty = $('sty'); sty.classList.add('okeyStyle','remiroStyle');
  $('style').setAttribute('aria-label','Aspect');
  const styles={green:'Masă verde',blue:'Masă albastră',wine:'Masă vișinie',night:'Masă gri',classic:'Pietre normale',big:'Pietre mari'};
  sty.innerHTML = Object.entries({ table: ['green', 'blue', 'wine', 'night'], cards: ['classic', 'big'] }).map(([k, v]) => `<div data-row="${k}">${v.map((x) => `<button type="button" class="sw sw-${k}" data-k="${k}" data-v="${x}" aria-label="${styles[x]}"></button>`).join('')}</div>`).join('');
  sty.onclick = (ev) => { const b = ev.target.closest('button'); if (!b) { if (ev.target === sty) sty.close(); return; } look[b.dataset.k] = b.dataset.v; try { localStorage.setItem('solicards-look', JSON.stringify(look)); } catch {   } paint(); render(); };
  $('style').onclick = () => sty.showModal();
  const saved=read(KEY);
  if (saved?.S) { ({S,slots,drawn}=saved); render(); next(); } else deal(true);
})();
