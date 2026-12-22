 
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
 
const Mancala = (() => {
  function start(tr=false,stones=4,turn=0) {
    const b=Array(14).fill(tr?4:stones);
    b[6]=b[13]=0;
    return {b,tr,turn};
  }
  function moves(s) {
    const out=[];
    for (let i=s.turn*7;i<s.turn*7+6;i++) if (s.b[i]) out.push(i);
    return out;
  }
  const row=(b,i)=>b[i]+b[i+1]+b[i+2]+b[i+3]+b[i+4]+b[i+5];
   
  function sow(s,i,last,t={b:Array(14)}) {
    const {turn:p,tr}=s, b=t.b, home=6+7*p;
    for (let k=0;k<14;k++) b[k]=s.b[k];
    let n=b[i], j=tr && n>1 ? i-1 : i;
    b[i]=0;
    while (n--) {
      j=(j+1)%14;
      if (j===19-home) j=(j+1)%14;
      b[j]++;
      if (last) last.path.push(j);
    }
    const own=j<home && j>=home-6, opposite=12-j;
    let take=0;
    if (own && b[j]===1 && (tr || b[opposite])) {
      take=1+b[opposite]; b[j]=b[opposite]=0;
    } else if (tr && !own && j!==home && !(b[j]%2)) {
      take=b[j]; b[j]=0;
    }
    b[home]+=take;
    const a=row(b,0), z=row(b,7), end=!a || !z;
    if (end) {
      b[6]+=tr?z:a; b[13]+=tr?a:z;
      b.fill(0,0,6); b.fill(0,7,13);
    }
    const extra=!end && j===home;
    if (last) Object.assign(last,{extra,take,sweep:end?a+z:0,recipient:(tr?z:a)?6:13});
    t.tr=tr; t.turn=extra?p:1-p; t.end=end;
    return t;
  }
  function after(s,i) {
    if (!moves(s).includes(i)) throw Error('Illegal pit '+i);
    const last={i,path:[]}, t=sow(s,i,last);
    t.last=last;
    return t;
  }
  const result=s=>s.end?Math.sign(s.b[6]-s.b[13]):null;

   
  const stack=[];
  const child=(s,i,ply)=>sow(s,i,null,stack[ply]??={b:Array(14)});
   
   
  function win(s,half,ply=0) {
    const h=6+7*s.turn;
    for (let i=h-1;i>=h-6;i--) if (s.b[i]) {
      const t=child(s,i,ply);
      if (t.b[h]>half || t.turn===s.turn && win(t,half,ply+1)!=null) return i;
    }
  }
  function choose(s,level,rand=Math.random,weight=level===3 ? .25 : 0) {
    const list=moves(s);
    if (list.length<2) return list[0];
    if (level===1) return list[Math.floor(rand()*list.length)];
    const until=performance.now()+24, hard=level===3, half=s.b.reduce((a,b)=>a+b)/2;
    if (hard) {
      const m=win(s,half);
      if (m!=null) return m;
    }
     
     
    const stop={};
    let nodes=0;
    function score(t,p,d,lo,hi,ply) {
      const {b,turn:q}=t, diff=(b[6]-b[13])*(p?-1:1);
      if (t.end || Math.max(b[6],b[13])>half) return Math.sign(diff)*100+diff;
      if (d<=0 && q!==p) return diff+weight*(row(b,p*7)-row(b,7-p*7));
      if (!(++nodes%32) && performance.now()>until) throw stop;
      if (q!==p) [lo,hi]=[-hi,-lo];
      let best=-Infinity;
      for (let i=7*q+5;i>=7*q;i--) if (b[i]) {
        const v=score(child(t,i,ply),q,d-1,lo,hi,ply+1);
        if (v>best) best=v;
        if (v>lo) lo=v;
        if (lo>=hi) break;
      }
      return q===p?best:-best;
    }
    const offset=Math.floor(rand()*list.length);
    let pick=list[offset];
    try {
      for (let d=2;d<=(hard?6:2);d+=2) {
        let best=-Infinity, next;
        for (let j=0;j<list.length;j++) {
          const i=list[(j+offset)%list.length], v=score(child(s,i,0),s.turn,d-1,best,Infinity,1);
          if (v>best) { best=v; next=i; }
        }
        pick=next;
      }
    } catch(e) { if (e!==stop) throw e; }
    return pick;
  }
  return {start,moves,after,result,choose};
})();
if (typeof module!=='undefined') module.exports=Mancala;
 
const MancalaArt=(()=>{
  const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const colors=[['fffbdd','dec9a3','8a7057'],['92e1d6','30988e','10474b'],['adc2ce','51697c','1e2732'],['ffd19b','cc6745','6f2720']];
  const defs='<defs><linearGradient id="plank" x2=".15" y2="1"><stop stop-color="#f0c187"/><stop offset=".43" stop-color="#c88a51"/><stop offset="1" stop-color="#e2aa6c"/></linearGradient>'+
    '<radialGradient id="bowl" cy=".79" r=".84"><stop stop-color="#bb7743"/><stop offset=".64" stop-color="#804621"/><stop offset="1" stop-color="#391909"/></radialGradient>'+
    colors.map(([a,b,c],i)=>'<radialGradient id="rock'+i+'" cx=".35" cy=".28" r=".74"><stop stop-color="#'+a+'"/><stop offset=".53" stop-color="#'+b+'"/><stop offset="1" stop-color="#'+c+'"/></radialGradient>').join('')+
    '<g id="pebble"><path d="M-14 3Q-15-9 -4-12C5-15 17-8 15 2S2 15-6 12Q-13 10-14 3Z" stroke="#291508" stroke-opacity=".35"/>'+
    '<path d="M-10-3Q-4-12 5-9Q-3-7-10-3" fill="#fff" opacity=".46"/><path d="M-12 6Q-2 2 3 6T13 4" stroke="#fff" stroke-opacity=".2" fill="none"/></g></defs>';
  const wood='<rect x="1" y="1" width="838" height="338" rx="32" fill="#613013"/><rect x="5" y="3" width="830" height="326" rx="28" fill="url(#plank)" stroke="#874822" stroke-width="5"/>'+
    repeat(76,k=>'<path d="M11 '+(23+k*3.8)+'q130 '+(18*Math.sin(k*.23))+' 286 0t275 0t256 0" fill="none" stroke="'+(k%3?'#733512':'#fff0b0')+'" stroke-opacity=".11" stroke-width="'+(k%4*.6+.45)+'"/>')+
    '<rect x="14" y="12" width="812" height="308" rx="20" fill="none" stroke="#81431f" stroke-width="2"/><path d="M146 166H694" stroke="#7b3b1a" opacity=".6"/><path d="M410 166l10-6 10 6-10 6Z" fill="#633012"/>';
  function pos(i) {
    return i===6?[770,166]:i===13?[70,166]:i<6?[170+i*100,223]:[170+(12-i)*100,109];
  }
  function pile(i,ids) {
    const store=i%7===6, n=ids.length;
    return ids.map((id,k)=>{
      const a=k*2.4+i*1.7, r=n===1?0:n<=4?19:Math.sqrt((k+.5)/n)*29;
       
      const level=k%14, off=level%2?1:-1;
      const x=store?off*(13+5*Math.sin(a)):Math.cos(n<=4?i+k*6.28/n:a)*r;
      const y=store?77-25*Math.floor(level/2)+4*Math.cos(a):Math.sin(n<=4?i+k*6.28/n:a)*r;
      const scale=store?1:n<=5?1.06:Math.max(.58,2.4/Math.sqrt(n));
      return '<g transform="translate('+Math.round(x)+' '+Math.round(y)+') scale('+scale+')">'+
        '<ellipse cy="4" rx="15" ry="13" fill="#230d04" opacity=".48"/><use href="#pebble" fill="url(#rock'+id%4+')" transform="rotate('+(id*47%150-75)+')"/></g>';
    }).join('');
  }
  const deal=b=>b.map((n,i)=>Array.from({length:n},(_,j)=>i*5+j));
  function draw(pits=deal([4,4,4,4,4,4,0,4,4,4,4,4,4,0])) {
    return '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 840 340">'+defs+wood+
      pits.map((ids,i)=>{
        const h=i%7===6?208:88, shape='<rect x="-44" y="'+(-h/2)+'" width="88" height="'+h+'" rx="44"';
        return '<g transform="translate('+pos(i).join(' ')+')" data-pit="'+i+'">'+shape+' fill="#ffdba1" transform="translate(0 3)"/>'+
          shape+' fill="url(#bowl)" stroke="#6b3518" stroke-width="2"/><g>'+pile(i,ids)+'</g></g>';
      }).join('')+'</svg>';
  }
  return {draw,deal,pos,pile};
})();
if (typeof module!=='undefined') module.exports=MancalaArt;
(() => {
  const $=id=>document.getElementById(id), cfg=JSON.parse($('cfg').textContent), T=cfg.t;
  const lang=document.documentElement.lang, key='solicards-mancala-'+lang, board=$('board');
  const read=(k,d)=>{ try { return JSON.parse(Soli.store.getItem(key+k)) ?? d; } catch { return d; } };
  const write=(k,v)=>{ try { Soli.store.setItem(key+k,JSON.stringify(v)); } catch {} };
  const rules={first:0,stones:4,...read('-rules',{})}, reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let {S,pits,wins=[0,0]}=read('',{}), level=read('-opt',2), timer, hint, keyboard;
  const save=()=>write('',{S,pits,wins});
  board.innerHTML='<div class="players"></div><div class="tray"></div><div class="message" role="status"></div>';
  const [players,tray,message]=board.children;
  message.dataset.skip=T.skip;
  function setup() {
    tray.innerHTML=MancalaArt.draw(pits)+pits.map((_,i)=>{
      const [x]=MancalaArt.pos(i), tag=i%7===6?'span':'button';
      return '<'+tag+' data-i="'+i+'" class="'+(i>6?'top':'bottom')+'" style="left:'+x/8.4+'%"><b></b></'+tag+'>';
    }).join('')+'<button class="skip" hidden>'+T.skip+'</button>';
    if (Friends.active) render(S.last?.path.at(-1)); else update();
  }
  const title=()=>[T.lost,T.draw,T.won][1+Mancala.result(S)];
  function render(active,hand) {
    const busy=hand!=null, mine=!busy && !S.end && (Friends.active?S.turn===Friends.me():!S.turn), m=S.last;
    const turn=S.turn;
    board.dataset.turn=busy?'sow':S.end?'end':mine?'me':'cpu';
    tray.lastChild.hidden=!busy;
    $('hint').disabled=!mine;
    players.innerHTML='<span>'+(Friends.active?Friends.name(1):T.cpu)+' <b>'+pits[13].length+'</b></span><span>'+(Friends.active?Friends.name(0):T.you)+' <b>'+pits[6].length+'</b></span>';
    $('scoreline').innerHTML='<span>'+T.wins+' <b>'+wins[0]+'</b></span><span>'+T.losses+' <b>'+wins[1]+'</b></span>';
    message.textContent=Friends.active?(m?.extra?T.extra[0]:T.tap):busy?T.sowing+' '+hand:S.end?title():m?.extra?T.extra[turn]:
      m?.take?T.capture[1-turn].replace('{}',m.take)+' · '+(mine?T.turn:T.thinking):mine?T.tap:T.thinking;
    pits.forEach((ids,i)=>{
      const pit=tray.querySelector('[data-pit="'+i+'"]'), btn=tray.children[i+1], n=ids.length;
      if (pit.dataset.n!=null && pit.dataset.n!==String(n)) {
        pit.lastChild.innerHTML=MancalaArt.pile(i,ids);
      }
      pit.dataset.n=n;
      pit.classList.toggle('lit',i===active || hint===i);
      pit.classList.toggle('dim',i%7!==6 && !(mine && Math.floor(i/7)===turn && n) && i!==active);
      btn.firstChild.textContent=n;
      if (i%7!==6) {
        btn.disabled=!(mine && Math.floor(i/7)===turn && n);
        btn.setAttribute('aria-label',(Friends.active?Friends.name(i<6?0:1):i<6?T.you:T.cpu)+', '+T.pit+' '+(i%7+1)+', '+n);
      }
    });
  }
  function finish() {
    const end=$('end'), b=S.b, n=S.last.sweep, a=S.last.recipient===6?n:0;
    const line=(label,x,y,cls='')=>'<tr class="'+cls+'"><th>'+label+'</th><td>'+x+'</td><td>'+y+'</td></tr>';
    end.querySelector('.fan').hidden=true;
    $('endh').textContent=title();
    $('endb').innerHTML='<table><thead><tr><th></th><th>'+T.you+'</th><th>'+T.cpu+'</th></tr></thead><tbody>'+
      line(T.store,b[6]-a,b[13]-n+a)+line(T.leftover,a,n-a)+line(T.sum,b[6],b[13],'sum')+'</tbody></table>';
    $('endgo').textContent=T.again;
    EndShow.review(T,title()+' · '+b[6]+' : '+b[13],{won:Mancala.result(S)===1});
  }
  function update() {
    clearTimeout(timer);
    save(); render(S.last?.path.at(-1));
    if (S.end) timer=setTimeout(finish,800);
    else if (S.turn) timer=Computer.schedule(()=>play(Mancala.choose(S,level)),S.last?.take||S.last?.extra?1250:650);
    else if (keyboard) tray.querySelector('[data-i]:enabled').focus({preventScroll:true});
  }
  function play(i) {
    if (Friends.play(i)) return;
    clearTimeout(timer);
    if (!S.turn) Soli.played();
    hint=null;
    const home=6+7*S.turn, hand=pits[i].splice(0);
    S=Mancala.after(S,i);
    const {path,take}=S.last, j=path.at(-1);
    let k=0;
    function drop() {
      pits[path[k++]].push(hand.shift());
    }
    function settle() {
      clearTimeout(timer);
      while (hand.length) drop();
      if (take) {
        pits[home].push(...pits[j].splice(0));
        if (j>=home-6 && j<home) pits[home].push(...pits[12-j].splice(0));
      }
      if (S.end) {
        const h=S.last.recipient;
        pits.forEach((p,i)=>{ if (i%7!==6) pits[h].push(...p.splice(0)); });
        if (Mancala.result(S)) wins[+(S.b[6]<S.b[13])]++;
      }
      update();
    }
    function step() {
      drop();
      render(path[k-1],hand.length);
      const pile=tray.querySelector('[data-pit="'+path[k-1]+'"]').lastChild.lastChild;
      pile.animate([{translate:'0 -12px',opacity:.25},{translate:'0 0',opacity:1}],140);
      timer=setTimeout(hand.length?step:settle,hand.length?185:take?520:240);
    }
    if (reduced.matches) return settle();
    tray.lastChild.onclick=settle;
    render(i,hand.length);
    timer=setTimeout(step,180);
  }
  tray.onclick=e=>{
    const b=e.target.closest('button[data-i]');
    if (b && !b.disabled) { keyboard=!e.detail; play(+b.dataset.i); }
  };
  $('hint').onclick=()=>{ hint=Mancala.choose(S,3); render(); tray.children[hint+1].focus({preventScroll:true}); };
  function fresh() {
    EndShow.reset();
    Computer.reset();
    clearTimeout(timer);
    S=Mancala.start(lang==='tr',rules.stones,rules.first);
    pits=MancalaArt.deal(S.b); hint=null; keyboard=false; setup();
  }
  const sure = document.createElement('dialog');
  sure.className='sure';
  sure.innerHTML='<p>'+T.sure+'</p><div><button>'+T.keep+'</button><button class="go">'+T.neu+'</button></div>';
  document.body.append(sure);
  sure.onclick = e => {
    if (e.target===sure || e.target.closest('button')) sure.close();
    if (e.target.closest('.go')) fresh();
  };
  $('new').onclick = () => S.last && !S.end ? sure.showModal() : fresh();
  $('endgo').onclick = () => { $('end').hidden=true; board.closest('.desk').inert=false; fresh(); };
  $('opt').value=level;
  $('opt').onchange = e => { level=+e.target.value; write('-opt',level); };
  const panel=$('rulesBox');
  $('rules').onclick = () => {
    panel.innerHTML='<h2>'+T.rules+'</h2>'+cfg.options.map(o => '<label class="opt">'+
      (o.values?'':'<input type="checkbox" data-o="'+o.id+'"'+(rules[o.id]?' checked':'')+'>')+
      '<span>'+o.label+'<small>'+o.note+'</small></span>'+(o.values?'<select data-o="'+o.id+'">'+o.values.map((v,i)=>
        '<option value="'+v+'"'+(rules[o.id]===v?' selected':'')+'>'+o.names[i]+'</option>').join('')+'</select>':'')+'</label>').join('')+
      '<p class="note">'+T.rulesNote+'</p><button class="done">'+T.done+'</button>';
    panel.showModal();
  };
  panel.onchange = ({target:b}) => { rules[b.dataset.o]=b.type==='checkbox'?b.checked:+b.value; write('-rules',rules); };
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
  $('style').onclick=()=>sty.showModal();
  Friends.mount(Mancala,rules,s=>{
    clearTimeout(timer); S=s; pits=MancalaArt.deal(S.b); hint=null; setup();
  },(s,i)=>(Math.floor(i/7)+1)+' · '+T.pit+' '+(i%7+1),['1','2']);
  Friends.solo(()=>{ if (S) setup(); else fresh(); });
})();
