 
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
 
var Snakes=(()=>{
  const jumps={2:23,5:25,12:33,48:69,31:50,36:78,46:66,60:81,73:94,
    30:9,40:20,43:17,54:27,85:56,89:70,98:62};
  const cell=n=>{ const row=Math.floor((n-1)/10), x=(n-1)%10; return [row%2?9-x:x,9-row]; };
  function start({players=2,exact=false,friends=false,mx=false}={}) {
    return {players,mx,exact,friends,b:Array(players).fill(1),wait:Array(players).fill(false),p:0,sixes:0,over:false};
  }
   
  function roll(s,random=Math.random) {
    if(s.over) return;
    const p=s.p, from=s.b[p], d=1+Math.floor(random()*6), walk=[];
    s.sixes=d===6?s.sixes+1:0;
    let to=from, note='';
    if(s.mx && s.sixes===3) {
      to=1; s.wait[p]=true; note='reset';
    } else if(s.wait[p] && d!==6) note='waitSix';
    else {
      s.wait[p]=false;
      if(s.mx && s.exact && from+d>100) note='stay';
      else {
        for(let i=1;i<=d;i++) {
          const n=from+i;
          walk.push(n>100?200-n:n);
          if(n===100 && !s.exact) break;
        }
        const land=walk.at(-1);
        to=jumps[land]||land;
        if(to!==land) note=to>land?'ladder':'snake';
      }
    }
    s.b[p]=to;
    s.over=to===100;
    if(!s.over && (d!==6 || note==='reset')) {
      s.p=(p+1)%s.b.length; s.sixes=0;
    }
    return s.last={p,d,from,walk,to,note};
  }
  return {start,roll,jumps,cell};
})();
if(typeof module!=='undefined') module.exports=Snakes;
(()=>{
  const G=Snakes, $=id=>document.getElementById(id), cfg=JSON.parse($('cfg').textContent), T=cfg.t;
  const root=document.documentElement, key='solicards-snakes-'+root.lang, board=$('board'), panel=$('rulesBox'), sty=$('sty');
  const read=(k,d)=>{ try { return JSON.parse(Soli.store.getItem(k))??d; } catch { return d; } };
  const write=(k,v)=>{ try { Soli.store.setItem(k,JSON.stringify(v)); } catch {} };
  const look={table:'green',...read('solicards-look',{})}, quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const defaults={mx:root.lang==='es',...Object.fromEntries(cfg.options.map(o=>[o.id,o.def]))};
  let S=read(key,null)||G.start(defaults), timer, moving=false;
  const colors=['#d12b39','#165ac5','#ffbd18','#138353'];
  const marks=['<circle r="19"/>','<path d="M0 -26 26 19H-26Z"/>','<path d="M0 -26 25 0 0 26 -25 0Z"/>','<rect x="-18" y="-18" width="36" height="36"/>'];
  const token=p=>'<svg viewBox="-50 -50 100 100" aria-hidden="true"><circle r="46" fill="'+colors[p]+'" stroke="#311b12" stroke-width="7"/><circle r="38" fill="none" stroke="#fff9" stroke-width="5"/><g fill="'+(p===2?'#49280b':'#fff9e6')+'">'+marks[p]+'</g></svg>';
  const xy=n=>{ const [x,y]=G.cell(n); return [x*100+68,y*100+67]; };
  function field() {
    let tiles='', numbers='', routes='', k=0;
    for(let n=1;n<=100;n++) {
      const [x,y]=G.cell(n), fill=n===100||n===1?'#ffcd61':(x+y)%2?'#fff5d8':['#abe2d0','#b6dded','#ffccad','#cfe6a3'][(x+2*y)%4];
      tiles+='<rect x="'+x*100+'" y="'+y*100+'" width="100" height="100" fill="'+fill+'"/>';
      const right=[18,12,52,36,57,73].includes(n);
      numbers+='<text x="'+(x*100+(n===100?50:right?74:25))+'" y="'+(y*100+34)+'" stroke="'+fill+'">'+n+'</text>';
    }
    for(const [a,b] of Object.entries(G.jumps)) {
      let [x,y]=xy(+a), [u,v]=xy(b);
      if(b>a && x!==u) { x-=18; u-=18; }
      const len=Math.hypot(u-x,v-y);
      const path=(d,c,w,attr='')=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" '+attr+'/>';
      const route=d=>path(d,'transparent',1,'id="route'+a+'"');
      routes+='<g id="link'+a+'">';
      if(b>a) {
        const angle=Math.atan2(u-x,y-v)*180/Math.PI, count=Math.round(len/31);
        let wood='M-13 6V-'+len+'M13 6V-'+len;
        for(let i=0;i<count;i++) wood+='M-13 -'+((i+.5)*len/count)+'h26';
        routes+=route('M'+x+' '+y+'L'+u+' '+v)+'<g transform="translate('+x+' '+y+') rotate('+angle+')">'+path(wood,'#713716',11)+path(wood,'#ef9534',6)+path(wood,'#ffd77e',2)+'</g>';
      } else {
        const [edge,skin]=[['#872027','#ef5341'],['#472474','#9855c9'],['#00535b','#0eaa9b']][k++%3];
         
        const bends={
          30:'C930 838 1002 834 945 871 S835 858 868 967',
          40:'C44 739 103 749 68 782 S83 847 68 867',
          43:'C248 698 393 646 369 719 S399 810 368 867',
          54:'C710 538 628 551 662 589 S657 698 668 767',
          85:'C497 242 408 254 463 299 S459 395 468 467',
          89:'C829 275 957 239 969 296 S938 342 968 367',
          98:'C276 220 140 119 172 219 S157 305 168 367'
        };
        const d='M'+x+' '+y+bends[a];
        routes+=route(d)+path(d,edge,31)+path(d,skin,23)+path(d,'#fff0ad',8,'stroke-dasharray="2 24"')+
          '<g transform="translate('+x+' '+y+') rotate(20)"><path d="M-25 5l-13 9m-6 -4 6 4v7" stroke="#b22038" stroke-width="5"/><ellipse rx="29" ry="22" fill="'+skin+'" stroke="'+edge+'" stroke-width="5"/>'+
          [-12,11].map(cx=>'<circle cx="'+cx+'" cy="-9" r="10" fill="white"/><circle cx="'+(cx-3)+'" cy="-8" r="5" fill="#28162b"/>').join('')+'<path d="M-13 6q9 10 18 2" stroke="'+edge+'" stroke-width="4"/></g>';
      }
      routes+='</g>';
    }
    return '<svg viewBox="0 0 1000 1000" aria-hidden="true">'+tiles+'<g fill="none" stroke-linecap="round" stroke-linejoin="round">'+routes+'</g><g font-size="36" font-weight="700" fill="#302b24" text-anchor="middle" paint-order="stroke" stroke-width="6">'+numbers+'</g></svg>';
  }
  board.innerHTML='<div class="track">'+field()+'<div id="men"></div></div><div class="players"></div><div class="turn"><button id="roll"></button><div aria-live="polite"></div></div>';
  const seats=EndShow.boardSeats(T,()=>T.colors,()=>{ paint(); if(S.over) finish(); });
  const find=name=>board.querySelector('.'+name), label=p=>seats.name(p,S.friends?T.colors[p]:p?T.cpu+(S.players>2?' '+p:''):T.you);
  const cpu=()=>!S.friends && S.p!==0;
  function pieces(b,point) {
    $('men').innerHTML=b.map((n,p)=>{
      const group=b.flatMap((m,i)=>m===n?[i]:[]), j=group.indexOf(p), many=group.length>2;
      const [x,y]=point && p===S.last.p?point:xy(n);
      const dx=group.length===1?-18:many?(j%2)*30-33:j*43-39, dy=many?(j>>1)*27-12:0;
      return '<div style="left:'+(x+dx)/10+'%;top:'+(y+dy)/10+'%;width:'+(many?2.85:group.length>1?4.3:5.7)+'%">'+token(p)+'</div>';
    }).join('');
  }
  function paint() {
    const m=S.last, p=moving?m.p:S.p, d=m?.d||5, dots=['','5','19','159','1379','13579','134679'][d];
    const b=S.b.slice(); if(moving) b[p]=m.from;
    pieces(b);
    find('players').innerHTML=b.map((n,i)=>'<span class="'+(p===i?'on':'')+'">'+token(i)+label(i)+' <b>'+n+'</b></span>').join('');
    if(S.over && !moving) $('men').children[S.p].classList.add('decisive');
    const button=$('roll'), action=S.over&&!moving?'100':moving?T.skip:cpu()?T.auto:S.wait[p]?T.waitSix:S.sixes?T.againRoll:T.roll;
    button.disabled=!moving && (cpu()||S.over);
    board.dataset.turn = !moving && !cpu() && !S.over ? 'me' : '';
    button.innerHTML='<span class="'+(moving?'spin':'')+'">'+[...dots].map(x=>'<i style="grid-area:'+Math.ceil(x/3)+'/'+((x-1)%3+1)+'"></i>').join('')+'</span>';
    button.setAttribute('aria-label',action+' '+d);
    const note=m?.note, jump=note==='snake'||note==='ladder';
    const result=!m?'':token(m.p)+(note==='waitSix'||note==='stay'
      ?T.stay
      :(note?T[note]+' ':'')+(jump?m.walk.at(-1):m.from)+' → '+m.to);
    find('turn').lastChild.innerHTML='<strong>'+label(p)+' · '+action+'</strong><small>'+(moving?T.rolling+' · '+d:result|| (S.exact?T.exactOn:T.normal))+'</small>';
    board.querySelector('.lit')?.classList.remove('lit');
    if(jump && !moving) $('link'+m.walk.at(-1)).classList.add('lit');
  }
  function finish() {
    $('end').querySelector('.fan').innerHTML=token(S.p);
    $('endh').textContent=S.friends||S.p?T.winner.replace('{}',label(S.p)):T.won;
    $('endb').innerHTML='<table>'+S.b.map((n,i)=>'<tr><th>'+token(i)+label(i)+'</th><td>'+n+'</td></tr>').join('')+'</table>';
    $('endgo').textContent=T.again;
    EndShow.review(T,$('endh').textContent+' · '+S.last.from+' → '+S.last.to,{won:!S.friends && S.p===0});
  }
  function ready() {
    clearTimeout(timer); moving=false; paint();
    if(S.over) return finish();
    if(cpu() && !panel.open && !sty.open) timer=Computer.schedule(roll,S.last.note?900:500);
  }
  function roll() {
    if(moving||S.over||panel.open||sty.open) return;
    if(!cpu()) Soli.played();
    const m=G.roll(S), b=S.b.slice(), land=m.walk.at(-1), path=$('route'+land);
    write(key,S);
    if(quiet) return ready();
    moving=true; paint();
    let i=0, step=0;
    function walk() {
      if(i<m.walk.length) {
        b[m.p]=m.walk[i++]; pieces(b);
        timer=setTimeout(walk,i===m.walk.length?190:95);
      } else if(path && step<16) {
        const {x,y}=path.getPointAtLength(path.getTotalLength()*++step/16);
        pieces(b,[x,y]); timer=setTimeout(walk,25);
      } else ready();
    }
    timer=setTimeout(walk,m.walk.length?210:400);
  }
  board.onclick=e=>{ if(moving) ready(); else if(!cpu() && e.target.closest('#roll')) roll(); };
  function fresh(options=S) {
    EndShow.reset();
    Computer.reset(); S=G.start(options); write(key,S); ready(); }
  $('new').onclick=()=>{ if(!S.last || confirm(T.sure)) fresh(); };
  $('endgo').onclick=()=>{ $('end').hidden=true; board.closest('.desk').inert=false; fresh(); };
  $('rules').onclick=()=>{
    panel.innerHTML='<h2>'+T.rules+'</h2>'+cfg.options.map(o=>'<label class="opt"><span>'+o.label+'</span><select data-o="'+o.id+'">'+o.values.map((v,i)=>
      '<option value="'+i+'"'+(S[o.id]===v?' selected':'')+'>'+o.names[i]+'</option>').join('')+'</select></label>').join('')+'<button class="done">'+T.start+'</button>';
    seats.edit(panel); panel.showModal();
  };
  panel.onclick=e=>{
    if(e.target===panel) panel.close();
    if(e.target.closest('.done') && (!S.last || confirm(T.sure))) {
      const options={...defaults};
      for(const o of cfg.options) options[o.id]=o.values[panel.querySelector('[data-o="'+o.id+'"]').value];
      panel.close(); fresh(options);
    }
  };
  function resume() { if(!moving && !S.over && cpu() && !panel.open && !sty.open) ready(); }
  panel.onclose=sty.onclose=resume;
  function dress() { root.dataset.table=look.table; }
  sty.innerHTML='<div data-row="table">'+['green','blue','wine','night'].map(v=>'<button class="sw sw-table" data-v="'+v+'" aria-label="'+(T.styles?.[v]||v)+'"></button>').join('')+'</div>';
  sty.onclick=({target:b})=>{ if(b===sty) sty.close(); if(b.dataset.v) { look.table=b.dataset.v; dress(); write('solicards-look',look); } };
  $('style').onclick=()=>sty.showModal();
  board.closest('main').classList.add('snakes-page');
  dress(); ready();
   
  if (new URLSearchParams(location.search).has('friend') && !S.friends) {
    $('rules').onclick();
    panel.querySelector('[data-o=friends]').value=1;
  }
})();
