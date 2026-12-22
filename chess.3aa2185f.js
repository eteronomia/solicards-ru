 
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
 
 
var ChessArt = piece => {
  const white=piece>0, type=Math.abs(piece);
  const ink='#201d21', detail=white?ink:'#f3ddb2', body=white?'#fffaf0':'#28252b';
  const base='M9 42Q9 38 13 36H35Q39 38 39 42Z';
  const paths=[
    null,
    ['M12 42Q12 37 17 35Q21 30 20 24A8 8 0 1 1 28 24Q27 30 31 35Q36 37 36 42Z','M19 24H29M17 35H31'],
    ['M13 36Q13 30 22 24L24 19Q20 23 16 24L12 28Q6 28 6 22L14 12L19 10L18 4L24 8L28 5L29 10Q41 16 37 36Z '+base,
      'M26 12Q34 16 33 30M10 23L11 22M17 16L19 15M14 36H34'],
    ['M13 36Q19 33 19 27Q8 19 21 10L24 7L27 10Q40 19 29 27Q29 33 35 36Z '+base,
      'M29 13L23 20M18 26H30M19 30H29M14 36H34'],
    ['M13 36L16 18L11 15V7H17V12H21V7H27V12H31V7H37V15L32 18L35 36Z '+base,
      'M16 19H32M16 32H32M14 36H34'],
    ['M13 36L7 14L16 22L15 10L21 20L24 7L27 20L33 10L32 22L41 14L35 36Z '+base,
      'M13 27Q24 23 35 27M14 31Q24 28 34 31M14 36H34'],
    ['M13 36Q12 29 9 25Q3 12 16 14Q16 10 24 10Q32 10 32 14Q45 12 39 25Q36 29 35 36Z '+base,
      'M16 15Q23 17 24 25Q25 17 32 15M13 28Q24 24 35 28M14 32Q24 29 34 32M14 36H34']
  ];
  const [outline,lines]=paths[type];
  const balls=type===5?[[7,13],[15,9],[24,6],[33,9],[41,13]]:type===3?[[24,6]]:[];
  return `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 48 48" fill="${body}" stroke="${ink}" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round">
    ${type===6?'<path d="M24 3V11M20 6H28" stroke-width="3"/>':''}
    <path d="${outline}"/><path d="${lines}" fill="none" stroke="${detail}" stroke-width="1.7"/>
    ${balls.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.25"/>`).join('')}</svg>`;
};
if(typeof module!=='undefined') module.exports=ChessArt;
((C,art)=>{
  const $=id=>document.getElementById(id), {t:T,worker:url,uci}=JSON.parse($('cfg').textContent);
  const key='solicards-chess-'+document.documentElement.lang;
  const read=()=>{try{return JSON.parse(Soli.store.getItem(key));}catch{}};
  const save=()=>{if(Friends.active) return;try{Soli.store.setItem(key,JSON.stringify(g));}catch{}};
   
  const {name,from,to,after,check,san,promo}=C, letters=['','',...T.letters];
  const board=$('board'), dialog=document.createElement('dialog');
  dialog.className='sure chess-options';
  document.body.append(dialog);
  const initial=(side,minutes,level,stats,wood)=>({
    side,minutes,level,stats,wood,me:side||(Math.random()<.5?1:-1),moves:[],times:[],
    left:[minutes*60000,minutes*60000],since:Date.now(),date:new Date().toISOString().slice(0,10).replaceAll('-','.')
  });
  let g=read()||initial(1,0,3,{},false),s,positions,notation,list,task,timer,drag,reviewing=false;
  const own=()=>!g.reason&&s.turn===g.me;
  const color=p=>p>0?T.white:T.black;
  const sideName=p=>Friends.active?(Friends.local||p!==g.me?'':T.you):p===g.me?T.you:g.level===7?'Stockfish':T.cpu;
  const hasPlayed=()=>g.moves.length>(g.me<0?1:0);
  const canUndo=()=>!g.reason&&hasPlayed();
  const format=n=>String(Math.floor(n/60))+':'+String(n%60).padStart(2,'0');
  const label=v=>color(v)+', '+T.pieces[Math.abs(v)-1];
  board.innerHTML=`<div class="ch-play"><div id="rival"></div><div id="squares"></div><div id="player"></div></div>
    <div class="ch-sheet"><div id="notice" role="status"></div>
    <div id="ch-note" role="status"></div><div id="ch-options"></div><div id="finish"></div><div id="analysis"></div>
    <div class="ch-tools"><button id="undo">${T.cancel}</button><button id="flip">${T.flip}</button></div>
    <div class="ch-head"><strong>${T.moves}</strong><button id="ch-pgn">${T.copy}</button></div>
    <div id="record"></div></div>`;
  const grid=$('squares');
  const revealBoard=()=>grid.parentElement.scrollIntoView({block:'nearest',behavior:'instant'});
  const options=()=>`<select aria-label="${T.side}" class="ch-color">${[1,-1,0].map(p=>`<option value="${p}" ${g.side===p?'selected':''}>${p?color(p):T.random}</option>`).join('')}</select>
    <select aria-label="${T.clock}" class="ch-time">${[0,5,10,15].map(n=>`<option value="${n}" ${g.minutes===n?'selected':''}>${n?n+' '+(T.minute||'min'):T.none}</option>`).join('')}</select>`;
  const note=$('ch-note');
  let engine,request;
  async function connect(signal) {
     
    const sw=!document.body.classList.contains('embed')&&navigator.serviceWorker;
    if(sw&&!sw.controller)
      await new Promise(ok=>{sw.addEventListener('controllerchange',ok,{once:true});setTimeout(ok,1500);});
    signal.throwIfAborted();
    const module=await import(uci);
    signal.throwIfAborted();
    return module.connect(signal);
  }
  async function stockfish(analyse=false) {
    const id=request={};
    try {
      if(!engine) {
        const controller=new AbortController();
        engine={controller,ready:connect(controller.signal)};
      }
      if(!engine.loaded) note.textContent=T.loading;
      const fish=await engine.ready;
      if(request!==id) return;
      engine.loaded=true;
      note.textContent=analyse?'':T.stockfish;
      if(own()) {request=null;return;}
      const ms=g.minutes?Math.min(1500,Math.max(30,remaining(s.turn)/18)):1500;
      id.searching=true;
      const result=await fish.search(g,positions,analyse,ms);
      if(request!==id) return;
      request=null;
      if(analyse) {
        if(g.level!==7) stopFish(true);
        g.stockReview=true; review(result);
      }
      else play(result);
    } catch {
      if(request!==id) return;
      stopFish(true);
      note.textContent=analyse?'':T.fallback;
      if(analyse) return ask({review:true},review);
      g.level=6;
      update();
    }
  }
  function stopFish(release=false) {
     
    if(release||request?.searching) {
      engine?.controller.abort();
      engine=null;
    }
    request=null;
  }
  function stop(release=false) {
    stopFish(release);
    clearTimeout(timer);
    task?.terminate(); task=null;
  }
  function ask(data,callback) {
    const w=task=new Worker(url);
    w.onmessage=e=>{
      if(task!==w) return;
      w.terminate(); task=null; callback(e.data);
    };
    w.postMessage({positions,moves:g.moves,level:g.level,me:g.me,...data});
  }
  function rebuild() {
    s=C.parse(g.fen);
    positions=[s];
    notation=[];
    for(const m of g.moves) {
      notation.push(san(s,m,letters));
      positions.push(s=after(s,m));
    }
    list=C.moves(s);
  }
  function fresh(container,level=g.level) {
    drag=null;
    const side=container.querySelector('.ch-color'), time=container.querySelector('.ch-time');
    stop(level!==7); dialog.close(); reviewing=false; note.textContent='';
    g=initial(side?+side.value:g.side,time?+time.value:g.minutes,level,g.stats,g.wood);
    rebuild(); update(); revealBoard();
  }
  function setup(level=g.level) {
    dialog.innerHTML=`<p>${g.moves.length&&!g.reason?T.sure:T.neu}</p><div>${options()}</div>
      <div><button>${T.keep}</button><button class="go">${T.neu}</button></div>`;
    dialog.onclick=e=>{
      if(e.target.closest('.go')) fresh(dialog,level);
      else if(e.target===dialog||e.target.closest('button')) dialog.close();
    };
    dialog.showModal();
  }
  $('new').onclick=()=>setup();
  $('opt').onchange=e=>{
    const level=+e.target.value;
    if(g.moves.length&&!g.reason) {e.target.value=g.level;setup(level);}
    else fresh(board,level);
  };
  $('ch-options').onchange=()=>fresh(board);
  $('flip').onclick=()=>{g.flip=!g.flip;save();draw();revealBoard();};
  $('style').onclick=()=>{g.wood=!g.wood;$('style').setAttribute('aria-pressed',g.wood);save();draw();};
  $('undo').onclick=()=>{
    if(!canUndo()||tick()) return;
    stop();
    const n=g.moves.length-(own()?2:1);
    g.left=g.times[n]; g.times.length=g.moves.length=n;
    g.since=Date.now(); clear(); rebuild(); update();
  };
  $('hint').onclick=()=>{
    if(!own()) return;
    $('hint').disabled=true;
    ask({hint:true,ms:750},m=>{
      if(!own()||tick()) return;
      g.hint=m; g.selected=from(m); save(); draw(); $('hint').disabled=false;
    });
  };
  function remaining(p) {
    return Math.max(0,g.left[+(p<0)]-(s.turn===p&&!g.reason&&g.since?Math.max(0,Date.now()+Friends.offset-g.since):0));
  }
  function tick() {
    if(!s||!g.minutes||g.reason) return false;
    for(const p of [1,-1]) $('clock'+p).textContent=format(Math.ceil(remaining(p)/1000));
    if(remaining(s.turn)>0) return false;
    if(Friends.active) { Friends.tick(); return true; }
    g.left[+(s.turn<0)]=0;
    finish('timeout'); return true;
  }
  setInterval(tick,150);
  function finish(reason) {
    stop(); dialog.close(); clear(); drag=null;
    note.textContent='';
    g.reason=reason;
    const winner=-s.turn;
    const canMate=s.b.some(a=>a*winner>0&&a*winner<6);
    g.winner=(reason==='mate'||(reason==='timeout'&&canMate))?winner:0;
    const stats=g.stats[g.level]??=[0,0,0];
    stats[!g.winner?1:g.winner===g.me?0:2]++;
    save(); render();
  }
  function clear() {
    delete g.selected; delete g.hint; delete g.pending;
  }
  function play(m,dragged=false) {
    if(g.reason||tick()||!list.includes(m)) return;
    if(Friends.play(m)) return;
    if(own()) Soli.played();
    stop();
    if(g.pending) dialog.close();
    clear();
    g.times.push([...g.left]);
    g.left[+(s.turn<0)]=remaining(s.turn); g.since=Date.now();
    notation.push(san(s,m,letters,list));
    g.moves.push(m); positions.push(s=after(s,m)); list=C.moves(s);
    const reason=C.end(s,positions.slice(0,-1).map(C.key),list);
    if(reason) finish(reason); else update();
    slide(m,dragged);
  }
  function slide(m,dragged) {
    if(!dragged&&!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const [x,y]=xy(from(m)),[u,v]=xy(to(m));
      grid.querySelector('[data-i="'+to(m)+'"] svg')?.animate([
        {translate:(x-u)*100+'% '+(y-v)*100+'%'},{translate:'0 0'}
      ],{duration:170,easing:'ease-out'});
    }
  }
  function update() {
    save(); render();
    if(g.reason||tick()) return;
    if(g.pending) choose(g.pending);
    if(g.level===7) return stockfish();
    if(!own()) {
      const start=Date.now();
      const ms=g.minutes?Math.min([0,0,0,100,220,550,1950][g.level],Math.max(30,remaining(s.turn)/18)):undefined;
      ask({ms},m=>{timer=setTimeout(()=>play(m),Math.min(390-(Date.now()-start),g.minutes?remaining(s.turn)/4:390));});
    }
  }
  const facing=()=> (g.flip?-1:1)*(Friends.active?Friends.facing():g.me);
  function xy(i) {
    const x=i&7,y=i>>4;
    return facing()>0?[x,7-y]:[7-x,y];
  }
   
  let cursor=C.index(g.me===1?'e2':'e7');
  grid.addEventListener('focusin',e=>{
    const cell=e.target.closest('button');
    if(!cell) return;
    grid.querySelector('[tabindex="0"]')?.setAttribute('tabindex','-1');
    cell.tabIndex=0;
    cursor=+cell.dataset.i;
  });
  grid.onkeydown=e=>{
    const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:16,ArrowDown:-16}[e.key];
    if(!d) return;
    e.preventDefault();
    grid.querySelector('[data-i="'+(cursor+d*facing())+'"]')?.focus({preventScroll:true});
  };
  function draw() {
    const focused=grid.contains(document.activeElement);
    const view=reviewing?positions[reviewing.i]:s;
    const last=g.moves[(reviewing?reviewing.i:g.moves.length)-1];
    const king=check(view)?view.turn>0?view.w:view.k:-1;
    const checks=[];
    if(g.reason==='mate' && !reviewing) C.attacked(view.b,king,-view.turn,checks);
    grid.classList.toggle('wood',!!g.wood);
    const targets=list.filter(m=>from(m)===g.selected).map(to);
    grid.innerHTML=C.squares.map((_,n)=>{
      const i=C.squares[facing()>0?n^56:n^7],v=view.b[i],coord=name(i);
      const capture=v||(i===s.ep&&s.b[g.selected]===s.turn);
      const classes=[((n>>3)^n)&1?'ch-dark':'',i===king?'ch-check':checks.includes(i)?'ch-mate':'',
        i===g.selected?'ch-picked':last&&(i===from(last)||i===to(last))?'ch-last':'',
        targets.includes(i)?capture?'ch-take':'ch-dot':'',v*s.turn>0&&own()?'ch-ready':''].join(' ');
      return `<button tabindex="${i===cursor?0:-1}" data-i="${i}" data-sq="${coord}" class="${classes}" aria-label="${coord}${v?' '+label(v):''}">
        ${n%8?'':'<small>'+coord[1]+'</small>'}${n<56?'':'<small class="file">'+coord[0]+'</small>'}${v?art(v):''}</button>`;
    }).join('');
    if(focused) grid.querySelector('[tabindex="0"]')?.focus({preventScroll:true});
    const arrow=reviewing?reviewing.move:g.hint;
    if(arrow) {
      const [x,y]=xy(from(arrow)),[u,v]=xy(to(arrow)),angle=Math.atan2(v-y,u-x)*180/Math.PI,len=100*Math.hypot(u-x,v-y);
      grid.insertAdjacentHTML('beforeend',`<svg class="ch-arrow" viewBox="0 0 800 800" aria-hidden="true">
        <path transform="translate(${x*100+50} ${y*100+50}) rotate(${angle})" fill="#b12814" stroke="white" stroke-width="2" opacity=".87"
        d="M0 -9H${len-38}V-24L${len} 0L${len-38} 24V9H0Z"/></svg>`);
    }
    for(const [id,p] of [['rival',-facing()],['player',facing()]]) {
      $(id).className='ch-person'+(s.turn===p&&!g.reason&&g.since?' active':'');
      const time=reviewing?g.times[reviewing.i][+(p<0)]:remaining(p);
      $(id).innerHTML=art(6*p)+sideName(p)+'<span>'+color(p)+'</span>'+(g.minutes?'<b id="clock'+p+'">'+format(Math.ceil(time/1000))+'</b>':'');
    }
  }
  function render() {
    draw();
    board.dataset.turn=g.reason?'end':own()?'me':'cpu';
    $('opt').value=g.level;
    $('style').setAttribute('aria-pressed',!!g.wood);
    $('hint').disabled=!own(); $('undo').disabled=!canUndo();
    $('notice').textContent=g.reason?(g.winner?g.winner===g.me?T.won:T.lost:T.draw):
      (check(s)?T.check+' · ':'')+(own()?T.turn:T.thinking);
    $('ch-options').innerHTML=canUndo()||g.reason?'':options();
    $('analysis').innerHTML='';
    if(!Friends.active) EndShow.reset();
    $('finish').hidden=true;
    $('finish').innerHTML=g.reason&&!Friends.active?`<strong>${g.winner===g.me?T.won+' · ':''}${T[g.reason]}</strong>
      ${g.winner===-g.me&&hasPlayed()?'<button id="why">'+T.why+'</button>':''}
      <table>${[T.level,T.games,T.wins,T.draws,T.losses].map((title,r)=>
        '<tr><th scope="row">'+title+'</th>'+Array.from({length:7},(_,i)=>{
          const stats=g.stats[i+1]||[0,0,0], value=[i+1,stats[0]+stats[1]+stats[2],...stats][r];
          return '<td class="'+(g.level===i+1?'current':'')+'">'+value+'</td>';
        }).join('')+'</tr>').join('')}</table>
      <button id="again">${T.again}</button>${T.forTwo?`<a class="for-two" href="${T.forTwo[0]}">${T.forTwo[1]}</a>`:''}`:'';
    if($('again')) {
      $('again').onclick=()=>fresh(board);
      EndShow.review(T,T[g.reason],{won:g.winner===g.me,anchor:$('notice'),panel:$('finish'),inline:true});
    }
    if($('why')) $('why').onclick=()=>{
      if(g.stockReview) return review(g.errors);
      $('why').textContent=T.thinking; $('why').disabled=true;
      stockfish(true);
    };
    $('record').innerHTML=notation.map((move,i)=>(i%2?'':'<span>'+(1+(i>>1))+'.</span>')+'<b>'+move+'</b>').join('');
    $('record').lastElementChild?.setAttribute('aria-current','step');
    $('record').scrollTop=$('record').scrollHeight;
    $('ch-pgn').disabled=!g.moves.length; $('ch-pgn').textContent=T.copy;
  }
  function review(errors) {
    EndShow.reset(); g.errors=errors; save();
    $('finish').hidden=true;
    $('analysis').innerHTML='<strong>'+T.why+'</strong>'+(errors.length?errors.map(({i,move},n)=>
      `<button data-error="${n}"><bdo dir="ltr">${1+(i>>1)}${g.me>0?'.':'...'} ${san(positions[i],g.moves[i],letters)}?</bdo> · ${T.better} <bdo dir="ltr">${san(positions[i],move,letters)}</bdo></button>`).join(''):T.noError)+'<button id="back">'+T.done+'</button>';
    function show(n) {
      reviewing=errors[n]; draw();
      const record=$('record'), move=record.querySelectorAll('b')[reviewing.i];
      record.querySelector('[aria-current]')?.removeAttribute('aria-current');
      move.setAttribute('aria-current','step');
      record.scrollTop=move.offsetTop-(record.clientHeight-move.offsetHeight)/2;
      $('analysis').querySelectorAll('[data-error]').forEach((b,i)=>b.setAttribute('aria-pressed',i===n));
      revealBoard();
    }
    $('analysis').onclick=e=>{
      if(e.target.dataset.error!=null) show(+e.target.dataset.error);
      if(e.target.id==='back') {reviewing=false;render();}
    };
    if(errors.length) show(0);
  }
  $('ch-pgn').onclick=async()=>{
    const result=!g.reason?'*':!g.winner?'1/2-1/2':g.winner>0?'1-0':'0-1';
    const tags={Event:'SoliCards',Site:'https://solicards.com',Date:g.date,Round:'-',White:sideName(1)||T.white,Black:sideName(-1)||T.black,Result:result};
    const pgn=Object.entries(tags).map(([k,v])=>'['+k+' "'+v+'"]').join('\n')+'\n\n'+
      g.moves.map((m,i)=>(i%2?'':(1+(i>>1))+'. ')+san(positions[i],m)).join(' ')+' '+result;
    try{await navigator.clipboard.writeText(pgn);$('ch-pgn').textContent=T.copied;}
    catch{dialog.innerHTML='<textarea readonly></textarea><button>'+T.done+'</button>';dialog.onclick=event=>{if(event.target.closest('button')) dialog.close();};
      dialog.showModal();const field=dialog.querySelector('textarea');field.value=pgn;field.select();}
  };
  function choose(matches) {
    g.pending=matches;save();
    dialog.innerHTML='<p>'+T.promote+'</p><div>'+matches.map(m=>`<button data-m="${m}" aria-label="${label(s.turn*promo(m))}">${art(s.turn*promo(m))}</button>`).join('')+'</div>';
    dialog.onclick=e=>{
      const b=e.target.closest('button');
      if(b) play(+b.dataset.m);
    };
    dialog.showModal();
  }
  dialog.onpointerdown=e=>{ if(e.target===dialog) dialog.close(); };
  dialog.onclose=()=>{if(g.pending){delete g.pending; save();}};
  function cancelHint() {
    if(task&&own()) {task.terminate();task=null;$('hint').disabled=false;}
  }
  function tap(i,dragged=false) {
    if(!own()||tick()) return;
    cancelHint();
    const matches=list.filter(m=>from(m)===g.selected&&to(m)===i);
    if(matches.length>1) return choose(matches);
    if(matches.length) return play(matches[0],dragged);
     
    g.selected=(g.hint||i!==g.selected)&&s.b[i]*g.me>0?i:undefined;
    delete g.hint;
    save();draw();
  }
  grid.onclick=e=>{
    const cell=e.target.closest('button');
    if(!e.detail&&cell) {
      tap(+cell.dataset.i);
    }
  };
  grid.onpointerdown=e=>{
    const cell=e.target.closest('button');
    if(!own()||!cell||!e.isPrimary||e.button!==0) return;
    const i=+cell.dataset.i;
    drag={i,x:e.clientX,y:e.clientY,id:e.pointerId};
    grid.setPointerCapture(e.pointerId);
  };
  grid.onpointermove=e=>{
    if(!drag||drag.id!==e.pointerId||s.b[drag.i]*g.me<=0) return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.svg&&Math.hypot(dx,dy)>6) {
      cancelHint(); g.selected=drag.i;delete g.hint;draw();
      drag.svg=grid.querySelector('[data-i="'+drag.i+'"] svg');
      drag.svg.classList.add('ch-drag');
    }
    if(drag.svg) drag.svg.style.translate=dx+'px '+dy+'px';
  };
  grid.onpointercancel=()=>{drag=null;draw();};
  grid.onpointerup=e=>{
    if(!drag||drag.id!==e.pointerId) return;
    const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('#squares button');
    const d=drag;drag=null;
    if(d.svg) {draw();save();}
    if(target&&(!d.svg||+target.dataset.i!==d.i)) tap(+target.dataset.i,!!d.svg);
  };
  Friends.mount(C,{},(s,r)=>{
    stop(true); note.textContent=''; dialog.close(); reviewing=false; drag=null;
    const moved=g.friend && r.moves.length===g.moves.length+1;
    const flip=g.friend && g.flip;
    g={...initial(Friends.me(),r.minutes,g.level,{},g.wood),friend:true,flip,moves:r.moves,
      left:r.left,since:r.since,reason:r.end==null?'':r.reason||'draw',
      winner:r.end===0?1:r.end===1?-1:0};
    rebuild(); render();
    if(moved) slide(r.moves.at(-1));
  },()=>notation.at(-1),[T.white,T.black]);
  Friends.solo(()=>{ rebuild(); update(); });
})(Chess,ChessArt);
