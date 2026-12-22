 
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
 
 
function hintButtonFor(cfg, request, show, clear, spend) {
  const hint = document.getElementById('hint'), joker = document.getElementById('use-joker');
  const message = document.getElementById('hint-message');
  let worker, line = [];
  function cancel() {
    worker?.terminate();
    worker = null;
    hint.removeAttribute('aria-busy');
  }
  addEventListener('pagehide', cancel);
  document.addEventListener('visibilitychange', () => { if (document.hidden) cancel(); });
  function display() {
    if (line.length) return show(line[0]);
    message.textContent = cfg.noWay + (document.getElementById('undo').disabled ? '' : cfg.retry);
  }
  hint.onclick = () => {
    if (worker || document.hidden) return;
    const state = request();
    if (!state) return;
    message.textContent = '';
    if (line.length) return display();
    const ms = matchMedia('(pointer:coarse), (max-width:760px)').matches ? 1400 : 460;
    hint.setAttribute('aria-busy','true');
    try {
      const current = worker = new Worker(cfg.hints);
      current.onmessage = ({ data }) => {
        if (worker !== current) return;
        cancel(); line = data; display();
      };
      current.onerror = () => { if (worker === current) { cancel(); display(); } };
      current.postMessage({ ...state, ms, scripts:cfg.rules, cfg:{ game:cfg.game, seeds:!!cfg.seeds, decks:!!cfg.decks } });
    } catch { cancel(); display(); }
  };
  joker.onclick = spend;
  return {
    count(n) {
      if (joker.dataset.n === String(n || '')) return;
      joker.hidden = !n;
      joker.dataset.n = n || '';
      joker.setAttribute('aria-label',joker.title+' '+n);
    },
    changed(move) {
      cancel(); clear(); message.textContent = '';
      if (move && line.length && line[0].every((v,i)=>move[i] === v)) line.shift();
      else line = [];
    }
  };
}
(() => {
  const M = Mahjong, $ = (id) => document.getElementById(id), cfg = JSON.parse($('cfg').textContent), T = cfg.t, L = cfg.labels;
  const board = $('board'), pick = $('opt'), shape = $('shape'), sty = $('sty'), KEY = 'solicards3-mahjong';
  const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches, narrow = () => innerWidth < 720;
  const read = (k) => { try { return JSON.parse(Soli.store.getItem(k)) || {}; } catch { return {}; } };
  const write = (k,v) => { try { Soli.store.setItem(k, JSON.stringify(v)); } catch {   } };
  const me = read('solicards-me'), look = { table: 'green', tiles: 'green', ...read('solicards-look') };
  me.pts ||= 0; me.days ||= {};
  const prefs = read(KEY + '-options'), dailyKey = (date) => 'mahjong' + date;
  let opt = prefs.opt || 2, layout = prefs.layout || 0, day = '', moves = 0, sec = 0, timer, won = false, banked = false;
  let g, P, past = [], selected = -1, els = [], width, height, hintTimer;
  const hints = hintButtonFor(cfg, () => !won && { P, grid:g }, showPair, clearHint,
    () => { if (!won && P.jok.length) shuffle(); });
  const score = () => P.tiles.filter((t) => !t).length * 10 * opt;
  const save = () => games.save(won ? null : { P, past, day, moves, sec, opt, layout });
  const count = () => P.tiles.filter(Boolean).length;
  const daily = (date) => M.seed(date + 'mahjong');
  function bank(extra = 0) {
    if (banked || !moves) return;
    const latest = read('solicards-me');
    Object.assign(me.days, latest.days);
    me.pts = (latest.pts ?? me.pts) + score() + extra;
    banked = true; write('solicards-me', { ...latest, pts: me.pts, days: me.days });
  }
  function tick() { if (!timer) timer = setInterval(() => { if (!document.hidden && !won) { sec++; stats(); if (sec % 5 === 0) save(); } }, 1000); }
  const clock = () => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
  function stats() { const all = me.pts + (banked ? 0 : score()); $('pts').textContent = all.toLocaleString(document.documentElement.lang); $('lvl').textContent = 1 + Math.floor(all / 1000); $('moves').textContent = moves; $('time').textContent = clock(); $('undo').disabled = !past.length || won; }
  function deal(date = '', level = opt, index = layout) {
    if (day && !date && !won && !banked) { save(); banked = true; }
    games.select(date); bank(); clearInterval(timer); timer = 0; EndShow.reset(); $('won').hidden = true; stuck.close();
    opt = level; layout = index; day = date; moves = sec = 0; past = []; won = banked = false;
    if (!day) write(KEY + '-options', { opt, layout });
    const tall = narrow(); g = M.layout(M.layouts[layout], tall);
    P = { ...M.deal(g, day ? daily(day) : Math.random), tall, jok: opt === 3 ? [1,1,1] : [] };
    calendar.show(day); save(); mount();
    if (!quiet) els.forEach((e,i) => {
      const ms = g.spots[i].y*18;
      e.classList.add('dealing');
      e.animate([{scale:'1 1'},{scale:'.05 1'}],{duration:110,delay:ms}).onfinish = () => {
        e.classList.remove('dealing'); e.animate([{scale:'.05 1'},{scale:'1 1'}],110);
      };
    });
  }
  function mount() {
    hints.changed();
    selected = -1; pick.value = opt; shape.value = layout;
    g = M.layout(M.layouts[layout], narrow());
    if (P.tall !== narrow()) {
       
      const left = count(), a = P.tiles.filter(Boolean);
      const alt = { tiles: P.tiles, proof: P.proof };
      const next = P.alt || (left === g.spots.length && day ? M.deal(g,daily(day)) :
        M.deal(g, M.seed(P.tiles.join(',')), g.spots.map((_,i) => a[i] || 0)));
      P = { ...P, ...next, alt, tall: narrow() };
      save();
    }
    board.replaceChildren();
    els = g.spots.map(({z},i) => {
      const e = document.createElement('button'); e.type = 'button'; e.dataset.i = i; e.className = 'tile';
      e.innerHTML = '<i class="mj-face"></i>'; e.style.setProperty('--light', .88 + z*.045);
      e.onclick = () => tap(i); board.append(e); return e;
    });
    size(); draw();
  }
  function size() {
    const w = board.clientWidth, top = board.getBoundingClientRect().top + scrollY;
    const flat = Soli.sideways(), h = Math.max(flat ? 240 : 370, Soli.height() - top - (flat ? 40 : narrow() ? 55 : 78)), d = g.depth;
    width = Math.floor(Math.min((w-6)/(g.w+d*.075), Math.max(flat ? 28 : narrow() ? 39 : 38, h/(g.h*1.315+d*.115)), 108));
    height = Math.round(width * 1.315);
    const dx = Math.round(width*.075), dy = Math.round(width*.115);
    board.style.height = (height*g.h + d*dy + 6) + 'px'; board.style.setProperty('--tw', width+'px'); board.style.setProperty('--th', height+'px');
    els.forEach((e,i) => {
      const {x,y,z} = g.spots[i];
      e.style.left = Math.round((w-g.w*width-d*dx)/2 + x*width + (d-z-1)*dx)+'px';
      e.style.top = Math.round(3+y*height+(d-z-1)*dy)+'px'; e.style.zIndex = 1+z*1000+y*30+x*2;
    });
  }
  function draw() {
    const lit = look['free'+opt] ?? (opt === 1);
    hints.count(P.jok.length);
    board.classList.toggle('light', lit); board.classList.toggle('indices', !!look.indices); stats();
    els.forEach((e,i) => {
      const t = won ? past.at(-1)?.tiles[i] : P.tiles[i]; e.hidden = !t; if (!t) return;
      const f = e.firstChild, label = t < 28 ? String((t-1)%9+1) : 'ESWN'[t-28] || '';
      f.style.setProperty('--col',(t-1)%9); f.style.setProperty('--row',Math.floor((t-1)/9));
      e.dataset.mark = label; e.classList.toggle('blocked', !M.free(g,P.tiles,i));
      e.setAttribute('aria-label', String.fromCodePoint(0x1f000 + (t < 28 ? [7,25,16][Math.floor((t-1)/9)]+(t-1)%9 : t < 35 ? t-28 : t-1)) + ' ' + label);
      e.setAttribute('aria-pressed',selected === i);
    });
  }
  const stuck = document.createElement('dialog'); stuck.className = 'sure'; stuck.id = 'stuck';
  stuck.innerHTML = '<p></p><div><button></button><button class="go"></button></div>';
  stuck.firstChild.textContent = L.stuck; stuck.querySelector('button').textContent = cfg.undo; stuck.querySelector('.go').textContent = L.shuffle;
  stuck.querySelector('button').onclick = undo; stuck.querySelector('.go').onclick = shuffle;
  document.body.append(stuck);
  function check() {
    if (!count()) return win();
    if (!M.pair(g,P.tiles)) { stuck.querySelector('button').disabled = !past.length; stuck.showModal(); }
  }
  function after() { Soli.played(); moves++; tick(); selected = -1; save(); draw(); check(); }
  function tap(i) {
    if (won || !P.tiles[i]) return;
    const e = els[i], j = selected;
    if (!M.free(g,P.tiles,i)) {
      if (!quiet) e.animate([0,-3,3,-2,2,0].map((x) => ({ translate: x+'px' })), 210);
      return;
    }
    els.forEach((b) => b.classList.remove('lit'));
    if (i === j || j < 0 || M.kind(P.tiles[i]) !== M.kind(P.tiles[j])) {
      selected = i === j ? -1 : i; draw(); return;
    }
    hints.changed([Math.min(i,j), Math.max(i,j)]);
    past.push(P);
    const tiles = P.tiles.slice(); tiles[i] = tiles[j] = 0;
    const proof = P.proof.filter((p) => !p.includes(i) && !p.includes(j));
    P = { ...P, alt: null, tiles, proof: proof.length === P.proof.length-1 ? proof : [] };
    if (count() && !quiet) for (const k of [i,j]) {
      const ghost = els[k].cloneNode(true); ghost.classList.add('vanish'); ghost.tabIndex = -1; board.append(ghost);
      ghost.animate([{opacity:1},{opacity:0,translate:'0 -8px',scale:.84}],180).onfinish = () => ghost.remove();
    }
    after();
  }
  function undo() {
    if (!past.length || won) return;
    stuck.close(); P = past.pop(); moves++; mount(); save(); check();
  }
  function shuffle() {
    hints.changed(); stuck.close(); past.push(P);
    P = { ...P, alt: null, ...M.deal(g, Math.random, P.tiles), jok: P.jok.slice(1) };
    const j = $('joker'); j.hidden = false; j.animate([{ opacity: 0, transform: 'translate(-50%,-30%) rotate(-14deg) scale(.7)' }, { opacity: 1, transform: 'translate(-50%,-50%) rotate(0deg)', offset: 0.2 }, { opacity: 1, transform: 'translate(-50%,-50%) rotate(2deg)', offset: 0.75 }, { opacity: 0, transform: 'translate(-50%,-80%) rotate(9deg) scale(.9)' }], { duration: quiet ? 700 : 1500, easing: 'ease-out' }).onfinish = () => { j.hidden = true; };
    after();
  }
  function clearHint() {
    clearTimeout(hintTimer);
    els.forEach(e => e.classList.remove('lit'));
  }
  function showPair(pair) {
    selected = -1; draw(); clearTimeout(hintTimer);
    els.forEach((e,i) => e.classList.toggle('lit', pair.includes(i)));
    hintTimer = setTimeout(() => els.forEach((e) => e.classList.remove('lit')), 1800);
  }
  function win() {
    hints.changed();
    if (day) me.days[dailyKey(day)] = 1; bank(Math.max(0,600-sec)*opt); won = true; clearInterval(timer); save(); stats();
    $('result').textContent = T.time+' '+clock()+' · '+T.moves+' '+moves;
    calendar.show(day, sec, moves);
     
    past.at(-1)?.tiles.forEach((v,i) => {
      if (!v) return;
      const e = els[i]; e.hidden = false; e.disabled = true;
      e.classList.add('decisive'); e.setAttribute('aria-pressed',false);
    });
    const pairs = P.tiles.length/2;
    EndShow.present(T.ending,$('wonh').textContent+' · '+pairs+'/'+pairs,true,true,{pictures:['.tile.decisive .mj-face'],delay:260});
  }
  const paint = () => {
    document.documentElement.dataset.table = look.table; board.dataset.tiles = look.tiles;
    sty.querySelectorAll('.sw').forEach((b) => b.setAttribute('aria-pressed', look[b.dataset.k] === b.dataset.v));
  };
  sty.innerHTML = Object.entries({table:['green','blue','wine','night'], tiles:['green','blue','bamboo']}).map(([k,v]) =>
    '<div>'+v.map((x,i) => `<button class="sw sw-${k}" data-k="${k}" data-v="${x}" aria-label="${x}" style="--col:${6+i}"></button>`).join('')+'</div>').join('') +
    `<label><input type="checkbox" id="bright"> ${L.free}</label><label><input type="checkbox" id="indices"> ${L.indices}</label>`;
  $('style').onclick = () => { $('bright').checked = look['free'+opt] ?? (opt === 1); $('indices').checked = !!look.indices; sty.showModal(); };
  sty.onclick = (ev) => {
    const b = ev.target;
    if (b === sty) return sty.close();
    if (b.dataset.k) look[b.dataset.k] = b.dataset.v;
    else if (b.matches('input')) look[b.id === 'bright' ? 'free'+opt : b.id] = b.checked;
    else return;
    write('solicards-look',look); paint(); draw();
  };
  paint();
  const games = Soli.games(KEY,T,openGame);
  const calendar = Soli.daily(T, me.days, dailyKey, openGame, 'mahjong', () => moves && !won, games);
  function openGame(date) {
    if (P && !won) save();
    const s = games.select(date);
    if (P && !!day !== !!date) banked = true;
    if (s?.P && (!P || day !== date)) {
      clearInterval(timer); timer = 0; EndShow.reset(); $('won').hidden = true; stuck.close();
      ({ P, past = [], day = '', moves, sec, opt, layout } = s);
      won = banked = false;
      calendar.show(day); mount(); save(); if (moves) tick(); check();
    } else if (date) deal(date, 2, 0);
    else deal();
  }
  const ordinary = () => day ? openGame('') : deal();
  $('new').onclick = () => calendar.askNew(ordinary); $('again').onclick = ordinary; $('undo').onclick = undo;
  pick.onchange = () => {
    const level = +pick.value, label = pick.selectedOptions[0].textContent;
    pick.value = opt;
    calendar.askNew(() => deal('',level,[0,1,0,2][level]), label, true);
  };
  shape.onchange = () => {
    const index = +shape.value, label = shape.selectedOptions[0].textContent;
    shape.value = layout;
    calendar.askNew(() => deal('',[2,1,3,2,2,2][index],index), label, true);
  };
  addEventListener('keydown', (ev) => { if ((ev.ctrlKey || ev.metaKey) && ev.key === 'z') { ev.preventDefault(); undo(); } });
  addEventListener('resize', () => { if (narrow() !== P.tall && !won) { stuck.close(); mount(); check(); } else size(); });
  const url = new URL(location.href);
  if (url.searchParams.has('daily')) {
    url.searchParams.delete('daily');
    history.replaceState(history.state, '', url);
  }
  openGame(games.initial);
  document.fonts.ready.then(size);
})();
