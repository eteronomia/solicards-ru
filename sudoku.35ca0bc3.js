 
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
 
var Sudoku = (() => {
  const all = 1022, nine = Array.from({length:9}, (_,i) => i);
  const rows = nine.map(r => nine.map(c => r*9+c));
  const cols = nine.map(c => nine.map(r => r*9+c));
  const boxes = nine.map(b => nine.map(i => 27*Math.floor(b/3)+3*(b%3)+9*Math.floor(i/3)+i%3));
  const units = [...rows,...cols,...boxes], cells = rows.flat();
  const peers = cells.map(i => [...new Set(units.filter(u => u.includes(i)).flat())].filter(j => j!==i));
  const size = Array.from({length:1024}, (_,x) => x.toString(2).split('1').length-1);
  const digit = bit => 31-Math.clz32(bit);
  const digits = mask => nine.map(i => i+1).filter(d => mask & (1<<d));
  const initial = board => board.map((v,i) => v ? 0 : peers[i].reduce((m,j) => m & ~(1<<board[j]),all));
  function single(m) {
    for (const i of cells) if (size[m[i]]===1) return {i,d:digit(m[i]),kind:'single',from:peers[i]};
    for (const [k,u] of units.entries()) {
      let seen=0, twice=0;
      for (const i of u) { twice |= seen & m[i]; seen |= m[i]; }
      const only = seen & ~twice;
      if (only) {
        const d = digit(only);
        return {i:u.find(i => m[i] & (1<<d)),d,kind:['row','col','box'][Math.floor(k/9)],from:u};
      }
    }
  }
   
  function cut(m,level,kind,from,unit,mask) {
    const out = unit.filter(i => m[i] & mask && !from.includes(i));
    if (out.length) return {level,kind,from,out,mask};
  }
  function locks(m) {
    for (const u of units) {
      const pairs = u.filter(i => size[m[i]]===2);
      for (const a of pairs) for (const b of pairs) if (b>a && m[a]===m[b]) {
        const step = cut(m,1,'pair',[a,b],u,m[a]);
        if (step) return step;
      }
    }
    for (const unit of units) {
      const pairs = new Map(), box = boxes.includes(unit);
      for (let bit=2; bit<=512; bit*=2) {
        const from = unit.filter(i => m[i]&bit);
        if (!from.length) continue;
         
        if (from.length===2) {
          const key = from.join();
          if (pairs.has(key)) {
            const keep = bit|pairs.get(key);
            const mask = (m[from[0]]|m[from[1]]) & ~keep;
            if (mask) return {level:1,kind:'hidden',from,out:from.filter(i => m[i]&mask),mask,keep};
          }
          pairs.set(key,bit);
        }
        const first=from[0];
        const targets = box ? [rows[Math.floor(first/9)],cols[first%9]] :
          [boxes[Math.floor(first/27)*3+Math.floor(first%9/3)]];
        for (const target of targets) if (from.every(i => target.includes(i))) {
          const step = cut(m,1,box?'point':'claim',from,target,bit);
          if (step) return step;
        }
      }
    }
  }
  function advanced(m) {
    for (const u of units) {
      const small = u.filter(i => m[i] && size[m[i]]<=3);
      for (const a of small) for (const b of small) if (b>a) for (const c of small) if (c>b) {
        const mask = m[a]|m[b]|m[c];
        if (size[mask]===3) {
          const step = cut(m,2,'triple',[a,b,c],u,mask);
          if (step) return step;
        }
      }
    }
    for (const lines of [rows,cols]) for (let bit=2; bit<=512; bit*=2) {
      const across = lines===rows ? cols : rows;
      const pairs = new Map();
      for (const line of lines) {
        const places = nine.filter(i => m[line[i]]&bit);
        if (places.length!==2) continue;
        const key = places.join(), corners = places.map(i => line[i]);
        if (pairs.has(key)) {
          const step = cut(m,2,'wing',pairs.get(key).concat(corners),places.flatMap(i => across[i]),bit);
          if (step) return step;
        }
        pairs.set(key,corners);
      }
    }
  }
   
   
  function chain(m,limit) {
    for (const start of cells) if (size[m[start]]===2) for (const d of digits(m[start])) {
      const end = 1<<d, queue = [[[start],m[start]^end]], visited = new Set();
      for (const [path,link] of queue) {
        const tail = path.at(-1);
        for (const i of peers[tail]) {
          if (size[m[i]]!==2 || !(m[i]&link) || path.includes(i)) continue;
          const other = m[i]^link, key = i*1024+other;
          if (visited.has(key)) continue;
          visited.add(key);
          const next = path.concat(i);
          if (other===end && next.length>=3) {
            const step = cut(m,next.length===3 ? 2 : 3,'chain',next,peers[start].filter(j => peers[i].includes(j)),end);
            if (step) return step;
          }
          if (next.length<(limit===2 ? 3 : 10)) queue.push([next,other]);
        }
      }
    }
  }
  function hint(board,limit=3) {
    const m = initial(board), steps = [];
    let grade = 0;
    for (;;) {
      const place = single(m);
      if (place) return {...place,steps,grade};
      const step = limit>=1 && locks(m) || limit>=2 && advanced(m) || limit>=2 && (chain(m,2) || limit>=3 && chain(m,3));
      if (!step) return null;
      steps.push(step);
      grade = Math.max(grade,step.level);
      for (const i of step.out) m[i] &= ~step.mask;
    }
  }
  function solve(puzzle,limit=3) {
    const board = Array.from(puzzle,Number);
    let grade = 0;
    while (board.includes(0)) {
      const step = hint(board,limit);
      if (!step) return null;
      grade = Math.max(grade,step.grade);
      board[step.i] = step.d;
    }
    return {board,grade};
  }
  return {peers,units,initial,digits,hint,solve};
})();
if (typeof module!=='undefined') module.exports = Sudoku;
(() => {
  const $ = id => document.getElementById(id), t = JSON.parse($('cfg').textContent);
  try {
    const look = JSON.parse(Soli.store.getItem('solicards-look'));
    if (look?.table) document.documentElement.dataset.table=look.table;
  } catch {}
  const challenge = Soli.challenge(t,'sudoku'), key = 'solicards-sudoku';
  const read = suffix => { try { return JSON.parse(Soli.store.getItem(key+suffix)); } catch { return null; } };
  const write = (suffix,v) => { try { Soli.store.setItem(key+suffix,JSON.stringify(v)); } catch {} };
  const prefs = {auto:true,errors:true,timer:true,...read('-prefs')};
  const clock = sec => Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');
  const keys = [...$('keys').children], grid = $('grid'), opt = $('opt');
  const againLabel = $('again').textContent;
  const digitList = new Intl.ListFormat(document.documentElement.lang);
  const cells = Array.from({length:81},(_,i) => {
    const b = document.createElement('button');
    b.onclick = () => select(i);
    grid.append(b);
    $('print-grid').append(document.createElement('span'));
    return b;
  });
  let g, solution, tip, last, loading = false;
  function tick() {
    const now = performance.now();
    if (last!=null) g.ms += now-last;
    last = g?.started && !g.paused && !g.won && !document.hidden ? now : null;
    if (g) $('time').textContent = clock(Math.floor(g.ms/1000));
  }
  function save() {
    if (!g) return;
    tick();
    g.help=!!tip;
    write(g.date ? '-daily' : '',g);
    write('-active',!!g.date);
  }
  setInterval(tick,500);
  addEventListener('pagehide',save);
  document.addEventListener('visibilitychange',save);

  function lesson() {
    if (!tip) return;
    const step = tip.steps[g.page] || tip;
    const digits = step.mask ? digitList.format(Sudoku.digits(step.keep || step.mask).map(String)) : step.d;
    $('reason').textContent = t[step.kind].replace('{}',digits);
    $('step').hidden = !tip.steps.length;
    $('step').textContent = (g.page+1)+' / '+(tip.steps.length+1)+' ›';
    if (!tip.steps.length) return step;
    const masks = Sudoku.initial(g.board);
    for (const prior of tip.steps.slice(0,g.page)) for (const i of prior.out) masks[i] &= ~prior.mask;
    return {...step,masks};
  }
  function draw() {
    const {board,marks,selected,locked,paused,won} = g, blocked = paused || won;
    const step = lesson(), match = locked || board[selected], full = !board.includes(0);
    const counts = Array(10).fill(0);
    cells.forEach((b,i) => {
      const v = board[i], wrong = v && v!==solution[i] && (prefs.errors || full || tip?.i===i);
      if (!wrong) counts[v]++;
      const classes = [g.clues[i] ? 'given' : '',wrong ? 'wrong' : ''];
      if (step) {
        if (step.from.includes(i)) classes.push('source-cell');
        if (step.kind==='chain' && (i===step.from[0] || i===step.from.at(-1))) classes.push('chain-end');
        if (step.out?.includes(i)) classes.push('cut');
        if (step.i===i) classes.push('target');
      } else {
        if (Sudoku.peers[selected]?.includes(i)) classes.push('peer');
        if (v && v===match) classes.push('equal');
        if (i===selected) classes.push('chosen');
      }
      b.className = classes.join(' ');
      b.tabIndex = i===(selected<0 ? 0 : selected) ? 0 : -1;
      const mask = step?.masks?.[i] ?? marks[i], notes = Sudoku.digits(mask);
      if (v || !mask) b.textContent = v || '';
      else b.innerHTML = notes.map(d => '<span style="grid-area:'+Math.ceil(d/3)+'/'+((d-1)%3+1)+'"'+
        (classes.includes('cut') && (step.mask & (1<<d)) ? ' class="remove"' : '')+'>'+d+'</span>').join('');
      b.setAttribute('aria-label',(Math.floor(i/9)+1)+', '+(i%9+1)+' · '+(v || (mask ? t.notes+' '+notes.join(', ') : t.empty))+(wrong ? ' · '+t.wrong : ''));
    });
    grid.style.visibility = paused ? 'hidden' : '';
    $('resume').hidden = !paused;
    $('time').hidden = !prefs.timer;
    $('progress').textContent = paused ? '' : board.filter(Boolean).length+' / 81';
    $('pause').disabled = blocked;
    $('undo').disabled = blocked || !g.undo.length;
    $('redo').disabled = blocked || !g.redo.length;
    $('erase').disabled = blocked || selected<0 || !!g.clues[selected] || !(board[selected] || marks[selected]);
    $('notes').disabled = $('hint').disabled = blocked;
    $('notes').setAttribute('aria-pressed',g.pencil);
    $('hint').setAttribute('aria-pressed',!!tip);
    $('lesson').hidden = !tip || paused;
    keys.forEach((k,i) => {
      k.disabled = blocked;
      k.classList.toggle('used',counts[i+1]>=9);
      k.setAttribute('aria-pressed',locked===i+1);
    });
    save();
  }
  function finish() {
    tick();
    g.won = Math.max(1,Math.floor(g.ms/1000));
    const stats = read('-stats') || {};
    const s = stats[g.level] ||= {wins:0,total:0,best:g.won,streak:0};
    s.wins++; s.total+=g.won; s.best=Math.min(s.best,g.won);
    const now = new Date(), day = Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000;
    if (day!==s.day) { s.streak = s.day===day-1 ? s.streak+1 : 1; s.day = day; }
    write('-stats',stats);
    g.stats = s;
    result();
  }
  function result() {
    const s = g.stats;
    $('result').textContent = opt.selectedOptions[0].textContent+' · '+clock(g.won);
    $('wins').textContent = s.wins;
    $('streak').textContent = s.streak;
    $('best').textContent = clock(s.best);
    $('average').textContent = clock(Math.round(s.total/s.wins));
    const previous = g.date && read('');
    const resume = previous && !previous.won && (previous.started || previous.paused);
    $('again').textContent = resume ? t.back : againLabel;
    $('again').onclick = resume ? regular : () => fresh(g.level);
    challenge(g.date,g.won);
    EndShow.review(t,$('outcome').textContent+' · 81/81',{won:true,pictures:['#'+grid.id+' .chosen','#'+grid.id+' button'],board:grid,anchor:grid.parentElement,panel:$('resultBox')});
  }
   
  const snapshot = () => ({board:g.board.slice(),marks:g.marks.slice(),selected:g.selected});
  function history(from,to) {
    if (!from.length) return;
    to.push(snapshot());
    Object.assign(g,from.pop());
    tip = null; g.locked=0;
    draw();
  }
  function enter(i,d,pencil=g.pencil) {
    tip = null;
    if (i<0 || g.clues[i] || (pencil && d && g.board[i]) || (d && d===g.board[i])) return draw();
    g.undo.push(snapshot()); g.redo=[];
    if (d && pencil) g.marks[i] ^= 1<<d;
    else {
      g.board[i]=d; g.marks[i]=0;
       
      if (prefs.auto && d && (!prefs.errors || d===solution[i])) {
        for (const j of Sudoku.peers[i]) g.marks[j] &= ~(1<<d);
      }
    }
    Soli.played();
    if (g.locked && g.board.filter((v,j)=>v===g.locked && (!prefs.errors || v===solution[j])).length>=9) {
      g.locked=0; g.selected=-1;
    }
    if (g.board.every((v,j)=>v===solution[j])) { g.selected=i; finish(); }
    draw();
  }
  function select(i) {
    if (!g || g.paused || g.won) return;
    tip=null; g.started=true;
    g.selected = i===g.selected && !g.locked ? -1 : i;
    if (g.locked && !g.board[i]) enter(i,g.locked);
    else { g.locked=0; draw(); }
  }
  function number(d) {
    if (!g || g.paused || g.won) return;
    tip=null; g.started=true;
    if (g.locked || g.selected<0 || g.clues[g.selected]) {
      g.locked = g.locked===d ? 0 : d;
      g.selected=-1;
      draw();
    } else enter(g.selected,d);
  }
  keys.forEach((k,i) => k.onclick = () => number(i+1));
  $('erase').onclick = () => enter(g.selected,0);
  $('undo').onclick = () => history(g.undo,g.redo);
  $('redo').onclick = () => history(g.redo,g.undo);
  $('notes').onclick = () => { g.pencil=!g.pencil; tip=null; draw(); };
  $('pause').onclick = () => { g.paused=true; draw(); $('resume').focus({preventScroll:true}); };
  $('resume').onclick = () => { g.paused=false; draw(); };
  $('settings').onclick = () => $('prefs').showModal();
  for (const k of Object.keys(prefs)) {
    $(k).checked=prefs[k];
    $(k).onchange = () => { prefs[k]=$(k).checked; write('-prefs',prefs); if (g) draw(); };
  }
  $('print').onclick = () => window.print();
  function explain() {
    const wrong = g.board.findIndex((v,i)=>v && v!==solution[i]);
    if (wrong>=0) return {kind:'fix',i:wrong,d:0,from:[],steps:[]};
    const next = Sudoku.hint(g.board);
    if (next) return next;
     
     
    const b = g.clues.slice();
    while (b.includes(0)) {
      const h = Sudoku.hint(b);
      if (!g.board[h.i]) return h;
      b[h.i]=h.d;
    }
  }
  $('hint').onclick = () => {
    if (tip) return enter(tip.i,tip.d,false);
    g.started=true; g.pencil=false; g.locked=0;
    tip=explain(); g.page=0; g.selected=tip.i;
    draw();
    $('lesson').scrollIntoView({block:'nearest'});
  };
  $('step').onclick = () => {
    g.page=(g.page+1)%(tip.steps.length+1);
    draw();
    $('lesson').scrollIntoView({block:'nearest'});
  };
  addEventListener('keydown',e => {
    if (loading || !g || g.paused || g.won || e.altKey || e.ctrlKey || e.metaKey || document.querySelector('dialog[open]') ||
        e.target.matches('select,input,textarea') || e.target.closest('header,footer')) return;
    const delta = {ArrowLeft:-1,ArrowRight:1,ArrowUp:-9,ArrowDown:9}[e.key];
    if (delta) {
      g.locked=0;
      const i = g.selected, j = i+delta;
      if (i<0) select(0);
      else if (j>=0 && j<81 && (Math.abs(delta)===9 || Math.floor(j/9)===Math.floor(i/9))) select(j);
      cells[g.selected].focus({preventScroll:true});
    } else if (/^[1-9]$/.test(e.key)) number(+e.key);
    else if (e.key.toLowerCase()==='n') $('notes').onclick();
    else if (['Backspace','Delete','0'].includes(e.key) && !$('erase').disabled) enter(g.selected,0);
    else return;
    e.preventDefault();
  });
  async function load(level,date='',saved) {
    if (loading) return;
    if (g) save();
    loading=true;
    document.querySelector('.sdk').inert=true;
    $('day').disabled=opt.disabled=$('new').disabled=$('print').disabled=true;
    EndShow.reset(); $('resultBox').close();
    try {
      if (!saved) {
        const response = await fetch(t.lists[level]);
        if (!response.ok) throw Error();
        const list = (await response.text()).trim().split('\n');
        let index = date ? Date.parse(date)/86400000%list.length : Math.floor(Math.random()*list.length);
        if (!date && list[index]===g?.clues.join('')) index=(index+1)%list.length;
        const clues = Array.from(list[index],Number);
        saved = {level,date,clues,board:clues.slice(),marks:clues.map(()=>0),selected:-1,locked:0,
          pencil:false,undo:[],redo:[],ms:0,started:false,paused:false,won:0};
      }
      const solved = Sudoku.solve(saved.clues);
      if (!solved) throw Error();
      g=saved; solution=solved.board; last=null; tip=g.help ? explain() : null;
      opt.value=g.level;
      $('day').setAttribute('aria-pressed',!!g.date);
      [...$('print-grid').children].forEach((el,i) => el.textContent=g.clues[i] || '');
      if (g.won) result();
      else challenge(g.date);
      draw();
    } catch (error) {
      if (g) { opt.value=g.level; tip=null; draw(); }
      $('reason').textContent=t.offline;
      $('lesson').hidden=false;
      $('step').hidden=true;
    } finally {
      loading=false;
      document.querySelector('.sdk').inert=!g;
      $('day').disabled=opt.disabled=$('new').disabled=false;
      $('print').disabled=!g;
    }
  }
  function fresh(level) {
    const previous=g && !g.date ? g : read('');
    if ((previous?.undo.length || previous?.redo.length) && !previous.won && !confirm(g?.date ? t.replace : t.sure)) {
      if (g) opt.value=g.level;
      else regular();
      return;
    }
    load(level);
  }
  $('new').onclick = () => fresh(g?.level ?? +opt.value);
  opt.onchange = () => fresh(+opt.value);
  function today() {
    const date=Soli.dealDate(), old=read('-daily');
    load(1,date,old?.date===date ? old : null);
  }
  function regular() {
    const old=read('');
    load(old?.level || 0,'',old);
  }
  $('day').onclick = () => g?.date===Soli.dealDate() ? regular() : today();
  if (new URLSearchParams(location.search).has('daily') || read('-active')) today();
  else regular();
})();
