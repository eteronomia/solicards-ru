 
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
 
var Rows = (() => {
  function start(g, lang, o = {}) {
    const rev = g === 'reversi', n = o.size || (rev ? 8 : 15), d = n+2, c = d*(n/2|0)+(n/2|0);
    const b = Array(d*d).fill(-1), cells = [];
    for (let y = 1; y <= n; y++) for (let x = 1; x <= n; x++) { cells.push(y*d+x); b[y*d+x] = 0; }
    if (rev) { b[c] = b[c+d+1] = 2; b[c+1] = b[c+d] = 1; }
    const dirs = [1,d,d-1,d+1];
    return { g, lang, o, rev, n, d, b, cells, dirs, rays:dirs.concat(dirs.map(v => -v)), left:n*n-(rev ? 4 : 0),
      caro:lang === 'vi', exact:['vi','ko','en'].includes(lang), limit:lang === 'ko' || (lang === 'ja' && !!o.limit),
      turn:1, last:0, pass:0, winner:null, line:[] };
  }

   
   
  const WIN = 1e7;
  function shape(s,i,p,line) {
    const {b,dirs,exact,caro} = s;
    let score = 0, threes = 0, fours = 0, ends = 0;
    for (const v of dirs) {
      let a = i-v, z = i+v;
      while (b[a] === p) a -= v;
      while (b[z] === p) z += v;
      const len = (z-a)/v-1, l = !b[a], r = !b[z];
      if (len >= 5) {
        if ((!exact || len === 5) && (!caro || l || r)) {
          if (line) for (let j = a+v; j < z; j += v) line.push(j);
          return WIN;
        }
        continue;
      }
      if (!l && !r) continue;
       
      let open = false, straight = false;
      for (let side = 0; side < 2; side++) {
        const step = side ? v : -v, gap = side ? z : a, other = side ? a : z;
        if (b[gap]) continue;
        let j = gap+step;
        while (b[j] === p) j += step;
        const span = len + (j-gap)/step;
        if (span >= 5 && (!exact || span === 5) && (!caro || !b[other] || !b[j])) {
          ends++;
          if (len !== 4 || !straight) fours++;
          straight = len === 4;
        } else if (span === 4 && !b[j] && !b[other] &&
          (!exact || (b[j+step] !== p && b[other-step] !== p))) open = true;
        score += span === 4 ? 42 : span === 3 ? 9 : 1;
      }
      if (open) threes++;
      score += len*len;
    }
    if (s.limit && (p === 1 || s.lang === 'ko') && (threes > 1 || (s.lang === 'ja' && fours > 1))) return -1;
    return score + (ends > 1 ? 500000 : fours && threes ? 80000 : threes > 1 ? 30000 : fours ? 3000 : threes ? 1400 : 0);
  }

   
  function flips(s,i,p,out) {
    const b = s.b;
    let count = 0;
    for (const v of s.rays) {
      let j = i+v;
      if (b[j] !== 3-p) continue;
      do j += v; while (b[j] === 3-p);
      if (b[j] !== p) continue;
      if (!out) return 1;
      while ((j -= v) !== i) { out.push(j); count++; }
    }
    return count;
  }
  function legal(s,i,p = s.turn) {
    return s.winner == null && s.b[i] === 0 && (s.rev ? !!flips(s,i,p) : !s.limit || shape(s,i,p) >= 0);
  }
  const any = s => s.cells.some(i => legal(s,i));
  function count(s) {
    const n = [0,0,0];
    for (const i of s.cells) n[s.b[i]]++;
    if (s.rev && s.lang === 'ja' && s.winner) n[s.winner] += n[0];
    return n;
  }
  function play(s,i) {
    if (!legal(s,i)) return false;
    const p = s.turn;
    if (s.rev) {
      const f = []; flips(s,i,p,f);
      for (const j of f) s.b[j] = p;
    } else if (shape(s,i,p,s.line) === WIN) s.winner = p;
    s.b[i] = p; s.last = i; s.left--; s.pass = 0;
    if (s.winner) return true;
    s.turn = 3-p;
    if (!any(s)) {
      s.turn = p;
      if (s.rev && any(s)) s.pass = 3-p;
      else {
        const [,a,b] = count(s);
        s.winner = !s.rev || a === b ? 0 : a > b ? 1 : 2;
      }
    }
    return true;
  }

  function candidates(s,p) {
    const m = [], b = s.b;
    for (const i of s.cells) {
      if (b[i]) continue;
      let near = false;
      for (const v of s.rays) if (b[i+v] > 0) { near = true; break; }
      if (!near) continue;
      const a = shape(s,i,p), h = shape(s,i,3-p);
      if (a >= 0 || h >= 0) m.push({i,a,h});
    }
    return m;
  }
   
   
  function force(s,p,m,depth,budget) {
    for (const x of m) {
      if (x.a < 3000) continue;
      if (x.a === WIN) return x.i;
      if (performance.now() > budget.until) break;
      s.b[x.i] = p;
      const next = candidates(s,p), wins = next.filter(y => y.a === WIN);
      let ok = false;
      if (wins.length && !next.some(y => y.h === WIN)) {
        const y = wins[0];
        ok = wins.length > 1 || y.h < 0;
        if (!ok && depth > 1) {
          s.b[y.i] = 3-p;
          ok = !!force(s,p,candidates(s,p),depth-1,budget);
          s.b[y.i] = 0;
        }
      }
      s.b[x.i] = 0;
      if (ok) return x.i;
    }
    return 0;
  }
  function gomoku(s,level,rand) {
    const p = s.turn, c = (s.b.length-1)/2;
    if (!s.last && s.left === s.n*s.n) return c;
    const m = candidates(s,p), own = m.filter(x => x.a >= 0);
    if (!own.length) return s.cells.find(i => legal(s,i));
    const win = own.find(x => x.a === WIN);
    if (win) return win.i;
    const block = own.find(x => x.h === WIN);
    if (block && (level > 1 || rand() < .72)) return block.i;
    if (level === 3) {
      const budget = {until:performance.now()+52};
      for (const d of [1,3,7,s.left]) {
        const move = force(s,p,m,d,budget);
        if (move) return move;
      }
      const enemy = m.map(({i,a,h}) => ({i,a:h,h:a}));
      for (const d of [1,3,7,s.left]) {
        const j = force(s,3-p,enemy,d,budget);
        if (j && legal(s,j)) return j;
      }
    }
    let best = -Infinity, move;
    const slip = level === 1 && rand() < .35;
    for (const {i,a,h} of own) {
      const value = slip ? rand() : level === 1 ? a + .48*h + rand()*65 :
        level === 2 ? Math.min(a,3000) + .85*Math.min(h,3000) + rand()*18 :
        a + .97*h + rand()*4 - Math.abs(i-c)/s.d;
      if (value > best) { best = value; move = i; }
    }
    return move;
  }

   
   
  function reversi(s,level,rand) {
    const {b,n,d,cells} = s, weights = [], order = cells.slice();
    for (const i of cells) {
      const x = i%d, y = i/d|0, u = Math.min(x,n+1-x), v = Math.min(y,n+1-y);
      weights[i] = u === 1 && v === 1 ? 180 : u <= 2 && v <= 2 ? -32 : u === 1 || v === 1 ? 10 : 0;
    }
    order.sort((a,b) => weights[b]-weights[a]);
    const until = performance.now()+55, INF = 1e8;
    let nodes = 0, expired = false, move;
    function search(p,depth,alpha,beta,pass,root) {
      if (!(++nodes%256) && performance.now() > until) expired = true;
      const q = 3-p, f = [];
      let best = -INF, pick;
      if (depth && !expired) for (const i of order) {
        if (b[i] || !flips(s,i,p,f)) continue;
        b[i] = p;
        for (const j of f) b[j] = p;
        const val = -search(q,depth-1,-beta,-alpha,false,false);
        b[i] = 0;
        for (const j of f) b[j] = q;
        f.length = 0;
        if (expired) break;
        if (val > best) { best = val; pick = i; }
        if (val > alpha) alpha = val;
        if (alpha >= beta) break;
      }
      if (expired) return 0;
      if (best > -INF) { if (root) move = pick; return best; }
      if (depth && !pass) return -search(q,depth,-beta,-alpha,true,false);
      let diff = 0, pos = 0, us = 0, them = 0, empty = 0;
      for (const i of cells) {
        if (b[i]) {
          const sign = b[i] === p ? 1 : -1;
          diff += sign; pos += sign*weights[i];
        } else {
          empty++; us += flips(s,i,p); them += flips(s,i,q);
        }
      }
      if (!us && !them) return Math.sign(diff)*10000 + diff + (s.lang === 'ja' ? Math.sign(diff)*empty : 0);
      return pos + 12*(us-them) + (empty < 14 ? diff*2 : -diff);
    }
    const moves = order.filter(i => legal(s,i));
    if (level === 1) {
      let best = -1;
      for (const i of moves) {
        const val = flips(s,i,s.turn,[]) + rand()*3;
        if (val > best) { best = val; move = i; }
      }
      return move;
    }
    move = moves[0];
    if (moves.length > 1) {
      search(s.turn,level === 2 ? 1 : 3,-INF,INF,false,true);
       
      if (level === 3 && s.left > 3 && s.left <= 8 && !expired) search(s.turn,s.left,-INF,INF,false,true);
    }
    return move;
  }
  function choose(s,level,rand = Math.random) {
    if (s.winner != null) return;
    return (s.rev ? reversi : gomoku)(s,level,rand);
  }
  return { start, legal, play, choose, count };
})();
if (typeof module !== 'undefined') module.exports = Rows;
 
(() => {
  const $ = id => document.getElementById(id), {game,t:T,options} = JSON.parse($('cfg').textContent);
  const lang = document.documentElement.lang, key = 'solicards-'+game+'-'+lang, board = $('board');
  const read = (k,d) => { try { return JSON.parse(Soli.store.getItem(k)) ?? d; } catch { return d; } };
  const write = (k,v) => { try { Soli.store.setItem(k,JSON.stringify(v)); } catch {   } };
  const rules = {...Object.fromEntries(options.map(o => [o.id,o.def])),...read(key+'-rules',{})};
  const look = {table:'green',back:'red',cards:'classic',...read('solicards-look',{})};
  const paper = ['cs','hu','vi'].includes(lang), rev = game === 'reversi';
  let {S,wins = [0,0]} = read(key,{}), timer, human, level = read(key+'-opt',2), points;
  board.innerHTML = '<div class="players"></div><div class="grid"></div><p class="status" aria-live="polite"></p>';
  const grid = board.children[1], say = board.lastChild, end = $('end');
  grid.classList.add(rev ? 'disks' : paper ? 'paper' : 'wood');
  end.setAttribute('role','status'); end.removeAttribute('aria-modal');
  end.querySelector('.fan').hidden = true; $('endgo').textContent = T.again;
  board.append(end);
   
   
  const careful = !rev && matchMedia('(pointer: coarse)').matches, place = document.createElement('button');
  let aim;
  place.className = 'place'; place.textContent = '✓'; place.hidden = true;
  place.onclick = () => move(aim);
  if (careful) { board.classList.add('careful'); board.append(place); }
  function show(i) {
    points[aim]?.classList.remove('aim');
    aim = i; place.hidden = !i;
    if (!i) return;
    points[i].classList.add('aim');
    place.setAttribute('aria-label',points[i].getAttribute('aria-label')+' ✓');
  }
  function open(resume) {
    EndShow.reset(); Computer.reset();
    clearTimeout(timer);
    if (!resume) S = Rows.start(game,lang,{...rules});
    human = Friends.active ? Friends.me() : S.o.first ? 2 : 1;
    grid.style.setProperty('--n',S.n);
    grid.innerHTML = S.cells.map(i => `<button data-i="${i}"></button>`).join('');
    points = Object.fromEntries([...grid.children].map(e => [+e.dataset.i,e]));
    render();
  }
  function move(i) {
    if (Friends.play(i)) return;
    const mine = S.turn === human;
    if (!Rows.play(S,i)) { if (!S.b[i]) say.textContent = T.illegal; return; }
    if (mine) Soli.played();
    if (S.winner) wins[+(S.winner !== human)]++;
    render();
  }
  function render() {
    if (!Friends.active) write(key,{S,wins});
    const done = S.winner != null, mine = !done && S.turn === human, n = Rows.count(S);
    const piece = p => paper ? p === 1 ? 'X' : 'O' : p === 1 ? T.black : T.white;
    board.firstChild.innerHTML = [human,3-human].map(p => `<span class="${!done && S.turn === p ? 'on' : ''}"><i class="p${p}">${paper ? piece(p) : ''}</i>${Friends.active ? Friends.name(p) : p === human ? T.you : T.cpu}${rev ? ' '+n[p] : ''}</span>`).join('');
    $('scoreline').innerHTML = `<span>${T.wins} <b>${wins[0]}</b></span><span>${T.losses} <b>${wins[1]}</b></span>`;
    say.hidden = done;
    say.textContent = S.pass && !Friends.active ? mine ? T.cpuPass : T.youPass : mine ? T.turn : T.thinking;
    $('hint').disabled = !mine;
    board.dataset.turn = done ? 'end' : mine ? 'you' : 'cpu';
    show();
    for (const i of S.cells) {
      const e = points[i], p = S.b[i], x = i%S.d, y = i/S.d|0;
      const star = !p && !paper && !rev && (x === y && x === (S.n+1)/2 || [4,S.n-3].includes(x) && [4,S.n-3].includes(y));
      e.className = (p ? 'p'+p : star ? 'star' : rev && mine && Rows.legal(S,i) ? 'available' : '')+(i === S.last ? ' last' : '');
      e.disabled = !mine || !!p;
      e.setAttribute('aria-label',String.fromCharCode(64+x)+y+(p ? ' '+piece(p) : ''));
    }
    end.hidden = true;
    if (done) {
      if (S.line.length) {
        const xy = i => [i%S.d-.5,(i/S.d|0)-.5];
        const [x,y] = xy(S.line[0]), [u,v] = xy(S.line.at(-1));
        grid.insertAdjacentHTML('beforeend',`<svg viewBox="0 0 ${S.n} ${S.n}" aria-hidden="true"><line x1="${x}" y1="${y}" x2="${u}" y2="${v}"/></svg>`);
      }
      $('endh').textContent = !S.winner ? T.draw : S.winner === human ? T.won : T.lost;
      const detail = rev ? n[human]+' : '+n[3-human] : S.line.length ? T.ending.row.replace('{}',S.line.length) : '';
      $('endb').textContent = detail;
      if (!Friends.active) EndShow.review(T,[$('endh').textContent,detail].filter(Boolean).join(' · '),{anchor:say,inline:true,won:S.winner===human});
    } else if (!mine && !Friends.active) timer = Computer.schedule(() => move(Rows.choose(S,level)),matchMedia('(prefers-reduced-motion: reduce)').matches ? 70 : S.pass ? 1200 : 420);
  }
  grid.onclick = e => {
    const i = +e.target.dataset.i;
    if (!i || S.turn !== human) return;
    if (careful && e.detail && i !== aim) show(i); else move(i);
  };
  $('hint').onclick = () => points[Rows.choose(S,3)].classList.add('suggest');
  $('endgo').onclick = () => open();
  const sure = document.createElement('dialog'); sure.className = 'sure';
  sure.innerHTML = `<p>${T.sure}</p><div><button>${T.keep}</button><button class="go">${T.neu}</button></div>`;
  document.body.append(sure);
  sure.onclick = e => { sure.close(); if (e.target.classList.contains('go')) open(); };
  $('new').onclick = () => S.last && S.winner == null ? sure.showModal() : open();
  $('opt').value = level;
  $('opt').onchange = e => write(key+'-opt',level = +e.target.value);
  const panel = $('rulesBox');
  panel.innerHTML = `<h2>${T.rules}</h2>` + options.map(o =>
    `<label class="opt"><span>${o.label}${o.note ? '<small>'+o.note+'</small>' : ''}</span><select data-o="${o.id}">${o.values.map((v,i) =>
      `<option value="${v}"${rules[o.id] === v ? ' selected' : ''}>${o.names?.[i] ?? v+' × '+v}</option>`).join('')}</select></label>`
  ).join('') + `<p class="note">${T.rulesNote}</p><button class="done">${T.done}</button>`;
  panel.onchange = e => { rules[e.target.dataset.o] = +e.target.value; write(key+'-rules',rules); };
  panel.onclick = e => { if (e.target === panel || e.target.closest('.done')) panel.close(); };
  $('rules').onclick = () => panel.showModal();
  const sty = $('sty'), paint = () => Object.assign(document.documentElement.dataset,look);
  sty.innerHTML = Object.entries({table:['green','blue','wine','night']}).map(([k,v]) =>
    `<div data-row="${k}">${v.map(x => `<button class="sw sw-${k}" data-k="${k}" data-v="${x}" aria-label="${T.styles?.[k] || k} ${T.styles?.[x] || x}"></button>`).join('')}</div>`).join('');
  sty.onclick = e => {
    if (e.target === sty) return sty.close();
    const {k,v} = e.target.dataset;
    if (k) { look[k] = v; write('solicards-look',look); paint(); }
  };
  $('style').setAttribute('aria-label',T.style || 'Style');
  $('style').onclick = () => sty.showModal();
  paint();
  Friends.mount(Rows,rules,s=>{ S=s; open(true); },
    (s,i)=>String.fromCharCode(64+i%s.d)+Math.floor(i/s.d),paper?['X','O']:[T.black,T.white]);
  Friends.solo(()=>{ open(!!S); });
})();
