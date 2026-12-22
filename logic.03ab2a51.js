 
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
 
const Logic = (() => {
  const kinds = ['grid','shapes','numbers','odd','turn','mirror','cube','paper'];
  const list = (n, f = i => i) => Array.from({length:n}, (_,i) => f(i));
  function random(seed) {
    return n => {
      seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
      return Math.floor(seed / 4294967296 * n);
    };
  }
  function shuffle(items, rand) {
    const a = [...items];
    for (let i=a.length-1;i>0;i--) {
      const j = rand(i+1);
      [a[i],a[j]] = [a[j],a[i]];
    }
    return a;
  }
   
  function transform(s, op) {
    const n = Math.sqrt(s.length);
    return list(s.length,i => {
      const x = i%n, y = Math.floor(i/n);
      return s[op === 'flip' ? y*n+n-1-x : (n-1-x)*n+y];
    }).join('');
  }
  function turn(s, times) {
    for (let i=0;i<times;i++) s = transform(s);
    return s;
  }
  const flip = s => transform(s,'flip');
  const combine = (a,b,cancel) => list(a.length,i =>
    cancel && a[i] === b[i] ? '0' : a[i] === '0' ? b[i] : a[i]).join('');
  const key = a => JSON.stringify(a);
  function unfold({n,folds,holes}) {
    const steps = [holes];
    for (const [w,h,axis] of [...folds].reverse()) {
      const old = steps.at(-1);
      steps.push([...old,...old.map(i => axis === 'x' ? i+w-1-2*(i%n) : i+(h-1-2*Math.floor(i/n))*n)].sort((a,b)=>a-b));
    }
    return steps;
  }
   
  function accepts(p,a) {
    const {kind,tiles:t} = p;
    switch (kind) {
      case 'grid': {
        const modes = [false,true].filter(c => [0,3].every(i => combine(t[i],t[i+1],c) === t[i+2]));
        return modes.some(c => combine(t[6],t[7],c) === a);
      }
      case 'numbers': {
        const [u,v,w,x,y] = t;
        const b=v-u, c=w-v, d=x-w, e=y-x;
        return (b===d && c===e && a===y+d) ||
          (c-b===d-c && d-c===e-d && a===y+2*e-d) ||
          (d===b+c && e===c+d && a===y+d+e);
      }
      case 'shapes': {
        const turns=[1,2,3];
        return turns.some(r => turn(t[0],r)===t[1] && turn(t[2],r)===t[3] && turn(t[4],r)===a) &&
          turns.some(r => turn(t[1],r)===t[2] && turn(t[3],r)===t[4]);
      }
      case 'odd': return flip(a)!==a;
      case 'turn': return turn(t[0],p.turns)===a;
      case 'mirror': return flip(t[0])===a;
      case 'paper': return key(unfold(p).at(-1))===key(a);
      case 'cube': {
         
        const i=a.findIndex(v=>v===t[4] || v===t[5]);
        if (i<0) return false;
        const front=t.indexOf(a[(i+1)%3]);
        return front>=0 && front<4 && a[(i+2)%3]===t[(front+(a[i]===t[4]?1:3))%4];
      }
    }
  }
  function generate(kind,level,seed) {
    const rand = random(seed), mix = a => shuffle(a,rand);
    const stamp = (n,count) => mix(list(n*n,i => i<count ? '1':'0')).join('');
    for (let attempt=0;attempt<100;attempt++) {
      const p = {kind,level,tiles:[]}, t=p.tiles;
      let answer, wrong=[];
      const n = (kind==='odd' ? [3,4,5,6] : [3,3,4,5])[level], count = [3,4,7,12][level];
      if (kind==='grid') {
        p.cancel = level>=2;
        for (let row=0;row<3;row++) {
          const a=stamp(n,count-1), b=stamp(n,count-1), c=combine(a,b,p.cancel);
          if ([a,b].includes(c) || !c.includes('1') || (level!==0 && ![...a].some((v,i)=>v==='1' && b[i]==='1'))) break;
          t.push(a,b,c);
        }
        if (t.length!==9) continue;
        answer=t.pop();
        wrong=[combine(t[6],t[7],!p.cancel),t[6],t[7],flip(answer),turn(answer,1)];
        if (level>0) wrong = [wrong[0], ...list(5,()=>mix(answer).join('')), ...wrong.slice(1)];
      } else if (kind==='numbers') {
        const b=1+rand(8), c=level===0 ? b : b+1+rand(6);
         
         
        if (level===3 && (c===2*b || 2*c===3*b)) continue;
        const d=[b,b,2*c-b,b+c][level], e=[b,c,2*d-c,c+d][level];
        p.gaps=[b,c,d,e,[b,d,2*e-d,d+e][level]];
        t.push(1+rand(20));
        for (const gap of p.gaps) t.push(t.at(-1)+gap);
        answer=t.pop();
        wrong=mix([1,-1,b,-b,c,-c,2,-2].map(x=>answer+x).filter(x=>x>t.at(-1)));
      } else if (kind==='odd') {
         
        const half=Math.floor(n/2), size=[1,2,4,7][level];
        const positions=list(n*half,i => Math.floor(i/half)*n+i%half);
        const middle=n%2 ? mix(list(n,i=>i*n+half)).slice(0,rand(n)) : [];
        const symmetric=()=> {
          const cells=[...middle,...mix(positions).slice(0,size)];
          const s=list(n*n,i=>cells.includes(i)?'1':'0').join('');
          return combine(s,flip(s),false);
        };
        wrong=list(3,symmetric);
        const s=symmetric().split('');
        const left=mix(positions).find(i=>s[i]==='1'), empty=mix(positions).find(i=>s[i]==='0');
        s[left]='0'; s[empty]='1';
        answer=rand(2) ? s.join('') : flip(s.join(''));
      } else if (kind==='paper') {
        p.n=level<2 ? 4:8;
        let w=p.n,h=w;
        p.folds=[];
        const first=rand(2)?'x':'y';
        for (const axis of [first,first==='x'?'y':'x',first].slice(0,[1,2,2,3][level])) {
          p.folds.push([w,h,axis]);
          if (axis==='x') w/=2; else h/=2;
        }
        const spots=list(w*h,i=>i%w+Math.floor(i/w)*p.n);
        const punch=()=>mix(spots).slice(0,[1,1,3,4][level]).sort((a,b)=>a-b);
        p.holes=punch();
        answer=unfold(p).at(-1);
        wrong=list(16,()=>unfold({...p,holes:punch()}).at(-1));
      } else if (kind==='cube') {
        t.push(...mix(list(6)));
        p.tabs=level===0 ? [1,1] : [rand(4),rand(4)];
        p.vertical=level===3;
        const i=level===0 ? 1:rand(4), top=level>1 && rand(2) ? 5:4;
        const front=t[i], right=t[(i+(top===4?1:3))%4];
        answer=[t[top],front,right];
         
         
        const pairs=[[t[0],t[2]],[t[1],t[3]],[t[4],t[5]]];
        wrong=mix(pairs.flatMap(pair=>t.filter(v=>!pair.includes(v)).map(v=>
          level===0 ? [v,...pair] : mix([v,...pair]))));
        if (level===3) {
           
          const opposite=v=>pairs.find(pair=>pair.includes(v)).find(x=>x!==v);
          wrong=answer.map((_,j)=>answer.map((v,k)=>k===j?opposite(answer[(j+1)%3]):v));
        }
      } else {
        const s=stamp(n,count);
        const rotations=list(4,i=>turn(s,i)), reflections=rotations.map(flip);
        if (new Set([...rotations,...reflections]).size!==8) continue;
        t.push(s);
        if (kind==='shapes') {
          const r=level===0 ? 1:1+rand(3);
          const other=level<2 ? r : (r+rand(2))%3+1;
          p.moves=[r,other,r,other,r];
          for (const move of p.moves) t.push(turn(t.at(-1),move));
          answer=t.pop();
          wrong=rotations;
        } else {
          p.turns=level===0 ? 1:1+rand(3);
          answer=kind==='turn' ? rotations[p.turns] : flip(s);
          wrong=mix(kind==='turn'?reflections:rotations);
          if (level>=2) {
             
            wrong=[...list(3,()=>{
              const a=[...answer], ids=mix(list(a.length));
              const i=ids.find(i=>a[i]==='1'), j=ids.find(i=>a[i]==='0');
              a[i]='0'; a[j]='1';
              return a.join('');
            }),...wrong];
          }
        }
      }
      const choices=[...new Map([answer,...wrong].map(v=>[key(v),v])).values()].slice(0,4);
      if (choices.length!==4) continue;
      p.choices=mix(choices);
       
       
      const valid=p.choices.flatMap((v,i)=>accepts(p,v)?[i]:[]);
      if (valid.length!==1 || key(p.choices[valid[0]])!==key(answer)) continue;
      p.correct=valid[0];
      return p;
    }
    throw Error('No unique puzzle: '+[kind,level,seed]);
  }
  function daily(day) {
    const rand=random(Date.parse(day+'T00:00:00Z')/86400000);
    return [...shuffle(kinds,rand),...shuffle(kinds,rand).slice(0,2)].map((kind,i)=>
      generate(kind,Math.floor(i*4/10),rand(4294967296)));
  }
  return {kinds,generate,daily,accepts,unfold,flip,turn};
})();
if (typeof module!=='undefined') module.exports=Logic;
 
const LogicArt = (() => {
  const ink='#193d37', teal='#146654', red='#a5372b', gold='#af7522', paper='#fffcf2';
  const svg=(w,h,body)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" aria-hidden="true">${body}</svg>`;
  const at=(x,y,s,body)=>`<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`;
  const box=(x,y,w,h,fill=paper,r=6,stroke='#cabb9e')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`;
  const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const text=(s,x,y,size=34,c=ink)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${c}" font-size="${size}" font-weight="700">${s}</text>`;
  const range=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  function stamp(s,kind,axis=false,compare) {
    const n=Math.sqrt(s.length), u=84/n, round=kind==='grid'||kind==='odd';
    return range(s.length,i=>{
      const x=8+(i%n+.5)*u, y=8+(Math.floor(i/n)+.5)*u;
      if (s[i]==='0') return dot(x,y,1.8,'#c7beab');
      if (compare && compare[i]!==s[i]) return dot(x,y,u*.4,red)+dot(x,y,u*.18,paper);
      return round ? dot(x,y,u*.4,kind==='grid'?red:teal) :
        box(x-u*.43,y-u*.43,u*.86,u*.86,teal,2,teal);
    })+(axis?'<path d="M50 3V97" stroke="#ad7122" stroke-width="2.5" stroke-dasharray="5 4"/>':'');
  }
  const glyphs=[
    dot(50,50,30,red),
    box(22,22,56,56,teal,3,teal),
    '<path d="M50 8 92 50 50 92 8 50Z" fill="'+gold+'"/>',
    '<path d="M15 50H85M50 15V85" stroke="'+ink+'" stroke-width="16"/>',
    dot(50,50,35,teal)+dot(50,50,18,paper),
    '<path d="M23 23 77 77M23 77 77 23" stroke="'+red+'" stroke-width="16"/>'
  ];
  const face=(v,c)=>box(1,1,98,98,c,2,ink)+glyphs[v];
  const cube=a=>[
    ['.47 -.25 .47 .25 3 26',paper],
    ['.47 .25 0 .47 3 26','#f3e8cd'],
    ['.47 -.25 0 .47 50 51','#e3d8bd']
  ].map(([m,c],i)=>`<g transform="matrix(${m})">${face(a[i],c)}</g>`).join('');
  function sheet(p,holes,fold) {
    const n=p.n,u=96/n, [w,h,axis]=fold||[n,n];
    let art=box(2,2,96,96,'#e6dfcf',1)+box(2,2,w*u,h*u,paper,1,ink);
    for(let i=1;i<w;i++) art+=`<path d="M${2+i*u} 2v${h*u}" stroke="#c2b9a2"/>`;
    for(let i=1;i<h;i++) art+=`<path d="M2 ${2+i*u}h${w*u}" stroke="#c2b9a2"/>`;
    if (axis) {
      const x=2+w*u/2,y=2+h*u/2;
      art+=`<g transform="translate(${x} ${y}) rotate(${axis==='x'?0:90})"><path d="M0 -${(axis==='x'?h:w)*u/2}v${(axis==='x'?h:w)*u}" stroke="${red}" stroke-width="2" stroke-dasharray="4 3"/><path d="M18 0H-16l7-7m-7 7 7 7" fill="none" stroke="${teal}" stroke-width="4"/></g>`;
    }
    return art+holes.map(i=>dot(2+(i%n+.5)*u,2+(Math.floor(i/n)+.5)*u,u*.38,red)).join('');
  }
  function picture(p,a,axis=false) {
    if (p.kind==='cube') return cube(a);
    if (p.kind==='paper') return sheet(p,a);
    if (p.kind==='numbers') return text(a,50,65,a>99?43:53);
    return stamp(a,p.kind,axis);
  }
  const card=(p,a)=>svg(100,100,picture(p,a,p.kind==='odd'));
  const blank=box(1,1,98,98,'#f8eaca',8,gold)+text('?',50,70,62,red);
  const cell=(p,a)=>a==null?blank:box(1,1,98,98)+picture(p,a);
   
  const arrow=r=>`<g transform="translate(50 50) scale(${r===3?-1:1} 1)" fill="none" stroke="${red}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"><path d="M-26 19A32 32 0 1 1 32 0M16 -12L32 2L45 -14"/></g>`;
  const degrees=r=>r===2?'180°':'90°';
  function clue(p) {
    const t=p.tiles;
    switch(p.kind) {
      case 'grid': return svg(316,316,range(9,i=>at(i%3*108,Math.floor(i/3)*108,1,cell(p,t[i]))));
      case 'numbers':
      case 'shapes': return svg(640,100,range(6,i=>at(i*108,0,1,cell(p,t[i]))));
      case 'odd': return '';
      case 'mirror':
      case 'turn': return svg(308,100,cell(p,t[0])+(p.kind==='mirror'?text('◀ ┆ ▶',154,58,25,red):
        at(107,30,.38,arrow(p.turns))+text(degrees(p.turns),174,58,24,red))+at(208,0,1,blank));
      case 'cube': {
        const net=t.map((v,i)=>at(100*(i<4?i:p.tabs[i-4]),i===4?0:i===5?200:100,1,face(v))).join('');
        return p.vertical ? svg(300,400,'<g transform="translate(300 0) rotate(90)">'+net+'</g>') : svg(400,300,net);
      }
      case 'paper': return strip([...p.folds.map(f=>sheet(p,[],f)),sheet(p,p.holes,folded(p))]);
    }
  }
  function folded(p) {
    const [w,h,a]=p.folds.at(-1);
    return [a==='x'?w/2:w,a==='y'?h/2:h];
  }
  function strip(items,ops=[]) {
    return svg(items.length*154-54,100,items.map((art,i)=>{
      const op=ops[i]||'→';
      const symbol=typeof op==='number'?at(i*154+103,26,.48,arrow(op)):text(op,i*154+127,61,34,red);
      return at(i*154,0,1,art)+(i===items.length-1?'':symbol);
    }).join(''));
  }
  function solution(p,engine) {
    const t=p.tiles, a=p.choices[p.correct];
    const tiles=(items,ops)=>strip(items.map(v=>cell(p,v)),ops);
    switch(p.kind) {
      case 'grid': return tiles([t[6],t[7],a],[p.cancel?'⊕':'+','=']);
      case 'numbers': {
        const [b,c,d,e,f]=p.gaps;
        const rule=['','',`<div>${e} + ${c-b} = ${f}</div>`,
          `<div class="logic-sums"><span>${b} + ${c} = ${d}</span><span>${c} + ${d} = ${e}</span><span>${d} + ${e} = ${f}</span></div>`][p.level];
        return '<div>+'+p.gaps.join(' · +')+'</div>'+rule+'<b>'+t[4]+' + '+f+' = '+a+'</b>';
      }
      case 'shapes': return '<div class="logic-moves">'+p.moves.map(r=>'<span>'+svg(100,100,arrow(r))+degrees(r)+'</span>').join('')+'</div>'+tiles([t[4],a]);
      case 'turn': return p.turns===3 ? tiles([t[0],a],[3]) : tiles(Array.from({length:p.turns+1},(_,i)=>engine.turn(t[0],i)),Array(p.turns).fill(1));
      case 'mirror':
      case 'odd': {
        const s=p.kind==='odd'?a:t[0];
        const pair=[s,engine.flip(s)];
        return strip(pair.map((v,i)=>stamp(v,p.kind,true,p.kind==='odd'?pair[1-i]:null)),[p.kind==='odd'?'≠':'⇆']);
      }
      case 'paper': return strip(engine.unfold(p).map((holes,i)=>{
        const next=p.folds[p.folds.length-i];
        return sheet(p,holes,i===0?folded(p):next?.slice(0,2));
      }));
      case 'cube': return svg(622,100,[[0,2],[1,3],[4,5]].map(([i,j],k)=>at(k*156,20,.6,face(t[i]))+text('↔',k*156+76,59,25)+at(k*156+92,20,.6,face(t[j]))).join('')+text('→',492,61)+at(522,0,1,cube(a)));
    }
  }
  return {clue,card,solution};
})();
if (typeof module!=='undefined') module.exports=LogicArt;
(() => {
  const $ = id => document.getElementById(id);
  const t = JSON.parse($('cfg').textContent);
  const challenge = Soli.challenge(t,'logic'), key = 'solicards-logic-day';
  const choices = $('choices'), opt = $('opt'), again = $('again');
  let regular, index=0, level=0, day='', puzzles, puzzle, answered, timed=false, interval;
  try {
    const look=JSON.parse(Soli.store.getItem('solicards-look'));
    if (look?.table) document.documentElement.dataset.table=look.table;
  } catch {}

  function clock() {
    clearInterval(interval);
    $('elapsed').textContent='';
    if (!timed || answered) return;
    const start=performance.now();
    function tick() {
      const seconds=Math.floor((performance.now()-start)/1000);
      $('elapsed').textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
    }
    tick();
    interval=setInterval(tick,250);
  }
  $('timer').onclick=()=>{
    timed=!timed;
    $('timer').setAttribute('aria-pressed',String(timed));
    clock();
  };

  function show(focus=false) {
    EndShow.reset();
    puzzle=day ? puzzles[index] : regular;
    answered=false;
    clock();
    $('explanation').hidden=true;
    $('logic-play').dataset.kind=puzzle.kind;
    $('position').textContent=day ? (index+1)+' / 10' : '';
    $('question').textContent=t.prompt[puzzle.kind];
    $('clue').innerHTML=LogicArt.clue(puzzle);
    $('day').setAttribute('aria-pressed',String(!!day));
    $('new').textContent=day ? t.regular : t.next;
    opt.disabled=!!day;
    opt.value=puzzle.level;
    choices.innerHTML=puzzle.choices.map((a,i)=>
      `<button type="button"><span>${i+1}</span>${LogicArt.card(puzzle,a)}</button>`).join('');
    if (focus) {
      choices.firstChild.focus({preventScroll:true});
      $('logic-play').scrollIntoView({block:'nearest'});
    }
  }
  function free(advance,focus=false) {
    if (day) { day=''; challenge(''); }
    const kind=regular ? (Logic.kinds.indexOf(regular.kind)+Number(advance))%Logic.kinds.length : 0;
    if (!regular || advance || regular.level!==level)
      regular=Logic.generate(Logic.kinds[kind],level,Math.floor(Math.random()*4294967296));
    show(focus);
  }
  function daily() {
    day=Soli.dealDate();
    puzzles=Logic.daily(day);
    index=0;
    try {
      const saved=JSON.parse(Soli.store.getItem(key));
      if (saved?.day===day && Number.isInteger(saved.index) && saved.index>0 && saved.index<=10)
        index=saved.index;
    } catch {}
    const complete=index===10;
    if (complete) index=9;
    challenge(day);
    show();
    if (complete) reveal(null);
  }
  function reveal(i) {
    if (answered) return;
    answered=true;
    clearInterval(interval);
    const {correct,kind}=puzzle, last=day && index===9;
    for (const [j,button] of [...choices.children].entries()) {
      button.disabled=true;
      if (j===correct || j===i) {
        button.className=j===correct?'logic-right':'logic-wrong';
        button.firstChild.textContent=j===correct?'✓':'×';
      }
    }
    $('feedback').textContent=i==null ? '' : i===correct ? '✓ '+t.right : '× '+t.wrong;
    $('feedback').className=i===correct?'':'logic-miss';
    const reason=t.reason[kind];
    const overlap=kind==='grid' && (puzzle.cancel?t.cancel:t.keep);
    $('reason').textContent=(Array.isArray(reason)?reason[puzzle.level]:reason)+(overlap?' '+overlap:'');
    $('steps').innerHTML=LogicArt.solution(puzzle,Logic);
    again.textContent=last?t.regular:t.next;
    $('complete').textContent=last && t.done ? t.done : '';
    if (i===null) { $('explanation').hidden=false; return; }
    EndShow.review(t,$('feedback').textContent+' '+$('reason').textContent,{
      board:choices,panel:$('explanation'),inline:true,won:i===correct,short:!!day && !last,
      pictures:['.logic-right svg','.logic-right']
    });
    Soli.played();
    if (day) {
       
      try { Soli.store.setItem(key,JSON.stringify({day,index:index+1})); } catch {}
      if (last) Soli.finish('logic',day);
    }
    $('seeResult').focus({preventScroll:true});
  }
  choices.onclick=e=>{
    const button=e.target.closest('button');
    if (button) reveal([...choices.children].indexOf(button));
  };
  document.addEventListener('keydown',e=>{
    if (e.defaultPrevented || e.repeat || e.altKey || e.ctrlKey || e.metaKey ||
        e.target.closest('input,select,textarea,dialog,[contenteditable]') || document.querySelector('dialog[open]')) return;
    if (/^[1-4]$/.test(e.key)) reveal(Number(e.key)-1);
    if (/^Arrow(Left|Right)$/.test(e.key) && choices.contains(e.target)) {
      const i=[...choices.children].indexOf(e.target);
      choices.children[(i+(e.key==='ArrowRight'?1:3))%4].focus();
    }
  });
  opt.onchange=()=>{ level=Number(opt.value); free(false); };
  $('day').onclick=()=>day===Soli.dealDate()?free(false):daily();
  $('new').onclick=()=>free(!day);
  again.onclick=()=>{
    if (day && index<9) { index++; show(true); }
    else free(!day,true);
  };
  if (new URLSearchParams(location.search).has('daily')) daily();
  else free(false);
})();
