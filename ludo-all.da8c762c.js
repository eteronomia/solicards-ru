 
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
 
 
var Ludo=(()=>{
  const games={
    pt:{q:13,start:2,lane:51,end:56,one:true,bounce:true,towers:true},
    tr:{q:13,start:2,lane:51,end:56},
    pl:{q:10,start:1,lane:40,end:43,slots:true},
    es:{q:17,start:5,lane:64,end:71,parchis:true}
  };
  const game=lang=>({de:'pl',hu:'pl',vi:'pt',fr:'tr',en:'tr',id:'tr',ar:'tr'})[lang]||lang;
  function start({game='pt',players=4,second=false,forced=false}={},die=()=>1+Math.floor(Math.random()*6)) {
    const b=Array(players*4).fill(-1), seats=players===2?[0,2]:[0,1,2,3].slice(0,players);
    let pool=seats.map((_,p)=>p);
    while(pool.length>1) {
      const rolls=pool.map(()=>die()), top=Math.max(...rolls);
      pool=pool.filter((_,i)=>rolls[i]===top);
    }
    return {game,...games[game],players,second,forced,b,seats,p:pool[0],rank:[],six:0,tries:0,d:0,bonus:0,last:-1,over:false};
  }
  const owner=i=>i>>2;
  const square=(s,p,d)=>d<s.lane ? (s.q*s.seats[p]+s.start+d)%(4*s.q) : 100+10*p+d-s.lane;
  const safe=(s,x)=>x>=100 || x%s.q===s.start || s.parchis && (x%17===0 || x%17===12);
  const home=(s,d)=>d>=(s.slots?s.lane:s.end);
  const note=(s,m)=>m?.take.length?'hit':m && home(s,m.to)?'finish':'';
   
  const code=(list,m)=>list.filter(x=>x.i===m.i).length>1?[m.i,m.take[0]]:m.i;
  function count(s,p) {
    let n=0;
    for(let i=p*4;i<p*4+4;i++) if(home(s,s.b[i])) n++;
    return n;
  }
  function roll(s,die=()=>1+Math.floor(Math.random()*6)) {
    if(s.over || s.d || s.bonus) return;
    s.d=die();
    if(s.d===6) s.six++;
    s.penalty=-1;
    if(s.parchis && s.six===3 && s.last>=0 && s.b[s.last]<s.lane) {
      s.penalty=s.last; s.b[s.last]=-1;
    }
  }
  function legal(s) {
    const {b,p,parchis,bonus,d}=s;
    if(s.over || !d || parchis && s.six===3) return [];
    const at=[], moves=[], yard=[], begin=p*4, stop=begin+4;
    for(let i=0;i<b.length;i++) {
      if(b[i]<0) { if(i>=begin && i<stop) yard.push(i); continue; }
      if(b[i]===s.end && !s.slots) continue;
      const x=square(s,owner(i),b[i]);
      (at[x]??=[]).push(i);
    }
    const step=bonus || (parchis && d===6 && !yard.length ? 7 : d);
    const barrier=x=>x<68 && x%17===5 && at[x]?.length===2 && at[x].every(i=>b[i]===0);
    const waiting=s.slots && yard.length && b.slice(begin,stop).every(a=>a<0 || home(s,a));
    for(let i=begin;i<stop;i++) {
      const a=b[i];
      if(a<0) {
        if(bonus || (parchis ? d!==5 : d!==6 && !(s.one && d===1))) continue;
      } else if(waiting || a===s.end) continue;
      let to=a<0?0:a+step;
      if(to>s.end && s.bounce) to=2*s.end-to;
      if(to>s.end) continue;
      const x=square(s,p,to), group=at[x]||[], friends=group.filter(j=>owner(j)===p), enemies=group.filter(j=>owner(j)!==p);
      const add=(take=[],pair=-1,open=false)=>moves.push({i,to,take,pair,open});
      if(to===s.end && !s.slots && !parchis) { add([],-1,!!s.towers && at[square(s,p,a)].length===2); continue; }
      if(parchis) {
        if(a<0) {
          if(yard.length===4) add(enemies,yard.find(j=>j!==i));
          else if(group.length<2) add();
          else for(const j of enemies) add([j]);
          continue;
        }
        let blocked=false;
        for(let k=a+1;k<=to && k<s.lane;k++) if(barrier(square(s,p,k))) { blocked=true; break; }
        if(!blocked && group.length<2) add(safe(s,x)?[]:enemies,-1,a===0 && barrier(square(s,p,0)));
      } else if(s.towers) {
        const mate=at[square(s,p,a)]?.find(j=>j!==i && owner(j)===p);
        if(enemies.length===2 && mate!=null && !safe(s,x)) add(enemies,mate,true);
        else if(group.length<2 && (!enemies.length || !safe(s,x))) add(enemies,-1,mate!=null);
      } else if(!friends.length) add(safe(s,x)?[]:enemies);
    }
    if(parchis && !bonus) {
      if(d===5 && (yard.length===4 || s.forced) && moves.some(m=>b[m.i]<0)) return moves.filter(m=>b[m.i]<0);
      if(d===6 && moves.some(m=>m.open)) return moves.filter(m=>m.open);
    }
    return s.towers && moves.some(m=>m.open) ? moves.filter(m=>m.open) : moves;
  }
  function move(s,m) {
    const {b,p,d,bonus}=s;
    s.bonus=0;
    if(!bonus) s.last=m?.i??-1;
    if(m) {
      const out=b[m.i]<0;
      for(const j of m.take) b[j]=-1;
      b[m.i]=m.to;
      if(m.pair>=0) b[m.pair]=m.to;
      if(count(s,p)===4) {
        s.rank.push(p);
        if(!s.second || s.rank.length===2 || s.players===2) {
          if(s.players===2 && s.second) s.rank.push(1-p);
          s.over=true; return;
        }
      } else if(s.parchis && !out) {
        s.bonus=m.take.length?20:m.to===s.end?10:0;
        if(s.bonus) return;
      }
    }
    s.d=0;
    if(!s.rank.includes(p)) {
      if(d===6 && !(s.parchis && s.six===3)) { s.tries=0; return; }
      if(s.slots && !m && b.slice(4*p,4*p+4).every(a=>a<0 || home(s,a)) && ++s.tries<3) return;
    }
    s.six=s.tries=0; s.last=-1;
    do s.p=(s.p+1)%s.players; while(s.rank.includes(s.p));
  }
   
  function gain(s,m) {
    const a=s.b[m.i];
    let score=a<0?(s.one?4:14)*(1+(m.pair>=0)):m.to-a;
    for(const j of m.take) score+=s.b[j]+10;
    if(m.to===s.end || s.slots && m.to>=s.lane && a<s.lane) score+=6;
    if(s.parchis && a>=0) score+=m.take.length?20:m.to===s.end?10:0;
    return score;
  }
  function reply(s,p,d) {
    const t={...s,p,d,six:d===6?(p===s.actor?s.six:0)+1:0};
    let best=0;
    for(const m of legal(t)) {
      let v=p===s.actor?gain(t,m):0;
      if(p!==s.actor) for(const j of m.take) if(owner(j)===s.actor) v+=s.b[j]+12+(s.parchis?20:0);
      best=Math.max(best,v);
    }
    return best;
  }
  function value(s,m,risk) {
    const {game,players,second,forced,seats,p,six,tries,d,bonus,last}=s;
    const t={game,...games[game],players,second,forced,seats,p,six,tries,d,bonus,last,b:s.b.slice(),rank:s.rank.slice(),actor:p};
    move(t,m);
    if(t.rank.includes(s.p)) return 1e5;
    let v=gain(s,m);
    if(t.bonus) return v+reply(t,t.p,t.d)-(t.bonus);
    if(t.p===s.p) for(let d=1;d<=6;d++) v+=reply(t,t.p,d)/6;
    for(let p=0;p<s.players;p++) if(p!==s.p && !s.rank.includes(p))
      for(let d=1;d<=6;d++) v-=risk*reply(t,p,d)/6;
    return v;
  }
  function choose(s,level,rand=Math.random,risk=1) {
    const moves=legal(s);
    if(moves.length<2) return moves[0];
    if(level===1) return moves[Math.floor(rand()*moves.length)];
    let best=-Infinity, pick;
    const seen=new Set();
    for(const m of moves) {
      const a=s.b[m.i], key=a+':'+m.take;
      if(seen.has(key)) continue;
      seen.add(key);
      const v=level===2 ? (m.take.length?100:0)+(a<0?5:0) : value(s,m,risk);
      if(v>best) { best=v; pick=m; }
    }
    return pick;
  }
  return {games,game,start,square,safe,count,note,code,roll,legal,move,choose};
})();
if(typeof module!=='undefined') module.exports=Ludo;
(()=>{
  const L=Ludo, $=id=>document.getElementById(id), cfg=JSON.parse($('cfg').textContent), T=cfg.t;
  const root=document.documentElement, lang=root.lang, key='solicards-ludo-'+lang, board=$('board'), panel=$('rulesBox'), sty=$('sty');
  const read=(k,d)=>{ try { return JSON.parse(Soli.store.getItem(k))??d; } catch { return d; } };
  const write=(k,v)=>{ try { Soli.store.setItem(k,JSON.stringify(v)); } catch {} };
  const rules={game:L.game(lang),...Object.fromEntries(cfg.options.map(o=>[o.id,o.def])),...read(key+'-rules',{})};
  const look={table:'green',...read('solicards-look',{})}, quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let S=read(key,null)||L.start(rules), level=read(key+'-opt',2), timer, hint, moves, choice;
  const colors=['#c43332','#138059','#edae21','#1969b2'], order=S.parchis?[2,3,0,1]:[0,1,2,3];
  const seats=EndShow.boardSeats(T,()=>S.seats.map((k,p)=>p?T.colors[k]:T.you),()=>{ paint(); if(S.over) finish(); });
  const color=p=>order[S.seats[p]], label=p=>Friends.active?Friends.local||p!==Friends.seat?T.colors[S.seats[p]]:T.you:seats.name(p,p?T.cpu+(S.players>2?' '+p:''):T.you);
  const turn=()=>(Friends.active?Friends.mine:!S.p) && !S.over;
  const marks=['<circle r="23"/>','<path d="M0 -29 27 21H-27Z"/>','<path d="M0 -29 29 0 0 29 -29 0Z"/>','<rect x="-21" y="-21" width="42" height="42"/>'];
  const token=c=>'<svg viewBox="-50 -50 100 100" aria-hidden="true"><circle r="47" fill="'+colors[c]+'" stroke="#422516" stroke-width="5"/><circle r="40" fill="url(#lustre)" stroke="#fff9" stroke-width="3"/><g fill="'+(c===2?'#49280b':'#fff9e6')+'">'+marks[c]+'</g></svg>';
  const w=S.parchis?2:1, side=S.parchis?22:S.slots?11:15, r=(side-1)/2, pos=[], yards=[];
  function field() {
    const center=S.slots?.5:1.5*w, edge=side/2, size=edge-(S.slots?1.5:center), z=edge-size/2, gap=size*.18;
    let svg='<defs><linearGradient id="lustre" x2="25%" y2="100%"><stop stop-color="#fff" stop-opacity=".48"/><stop offset=".46" stop-opacity="0"/><stop offset="1" stop-opacity=".24"/></linearGradient></defs>';
    for(let k=0;k<4;k++) {
      const col=colors[order[k]], mirror=S.parchis?1:-1;
      function xy(x,y) {
        for(let i=0;i<k;i++) [x,y]=[y,-x];
        return [mirror*x,y];
      }
      const [cx,cy]=xy(z,z);
      svg+='<rect x="'+(cx-size/2)+'" y="'+(cy-size/2)+'" width="'+size+'" height="'+size+'" fill="'+col+'"/>';
      svg+='<rect x="'+(cx-size*.38)+'" y="'+(cy-size*.38)+'" width="'+size*.76+'" height="'+size*.76+'" rx=".35" fill="#fff5dc" stroke="#43231188" stroke-width=".08"/>';
      yards[k]=[];
      for(let j=0;j<4;j++) {
        const a=cx+(j%2?gap:-gap), b=cy+(j<2?-gap:gap);
        yards[k].push([a,b]);
        svg+='<circle cx="'+a+'" cy="'+b+'" r="'+size*.145+'" fill="'+col+'" fill-opacity=".16" stroke="'+col+'" stroke-width=".055"/>';
      }
      svg+='<path d="M0 0L'+xy(-center,center)+' '+xy(center,center)+'Z" fill="'+col+'"/>';
      let n=k*S.q;
      function cell(x,y,horizontal=false,lane=false) {
        const [a,b]=xy(x,y), dx=horizontal?w:1, dy=horizontal?1:w, width=k%2?dy:dx, height=k%2?dx:dy;
        const out=!lane && n%S.q===S.start, safe=!lane && L.safe(S,n);
        if(lane) {
          const p=S.seats.indexOf(k);
          if(p>=0) pos[L.square(S,p,S.lane+r-1-y)]=[a,b];
        } else pos[n]=[a,b];
        const ink=out && order[k]!==2?'#fff':'#3e2d1f';
        svg+='<g transform="translate('+a+' '+b+')"><rect x="'+(-width/2)+'" y="'+(-height/2)+'" width="'+width+'" height="'+height+'" fill="'+(out||lane?col:'#fff8e6')+'" fill-opacity="'+(lane?.78:1)+'" stroke="#745437" stroke-width=".036"/>';
        if(!lane && S.parchis) {
          if(safe && !out) svg+='<circle r=".47" fill="#ead6ad" stroke="#573817" stroke-width=".045"/>';
          svg+='<text fill="'+ink+'" transform="rotate('+(width<height?-90:0)+')" font-size=".78" font-weight="600" text-anchor="middle" y=".26">'+(n||68)+'</text>';
        } else if(out) svg+='<path fill="'+ink+'" d="M0 -.39 .1 -.13 .38 -.12 .16 .06 .24 .35 0 .19 -.24 .35 -.16 .06 -.38 -.12 -.1 -.13Z"/>';
        else if(!lane && n%S.q===0) svg+='<path d="M-.29 .15 0 -.16 .29 .15" fill="none" stroke="'+col+'" stroke-width=".14" transform="rotate('+(-90*k*mirror)+')"/>';
        svg+='</g>';
        if(!lane) n++;
      }
      cell(0,r,true);
      for(let y=r;y>center;y--) cell(w,y,true);
      for(let x=S.slots?2:center+.5;x<=r;x++) cell(x,w);
      for(let y=r-1;y>center;y--) cell(0,y,true,true);
    }
    return '<svg class="track" viewBox="'+[-edge,-edge,side,side].join(' ')+'" aria-hidden="true">'+svg+'</svg>';
  }
  let drawn;
  function setup() {
    drawn=S.players;
    board.innerHTML='<div class="race"><div class="seats"></div><div class="cross">'+field()+'<div class="men"></div></div><div class="turn"></div></div>';
  }
  const find=name=>board.querySelector('.'+name);
  function paint(rolling=false) {
    const mine=turn(), on=!Friends.active || Friends.started;
    moves=mine && S.d?L.legal(S):[];
    find('seats').innerHTML=S.seats.map((k,p)=>'<span class="'+(p===S.p && on?'active':'')+'">'+token(color(p))+label(p)+(Friends.active?Friends.badge(p):'')+' <b>'+L.count(S,p)+'/4</b></span>').join('');
    const piles={};
    S.b.forEach((a,i)=>{
      if(a===S.end && !S.slots && !(S.over && S.recent===i)) return;
      const x=a===S.end && !S.slots?'home':a<0?-1-i:L.square(S,i>>2,a);
      (piles[x]??=[]).push(i);
    });
    let html='';
    for(const [x,pile] of Object.entries(piles)) {
      const yard=x<0, [a,b]=x==='home'?[0,0]:yard?yards[S.seats[pile[0]>>2]][pile[0]%4]:pos[x];
      pile.forEach((i,j)=>{
        const p=i>>2, play=choice?choice.some(m=>m.take.includes(i)):moves.some(m=>m.i===i);
        const shift=(j-(pile.length-1)/2)*(S.parchis?.89:.48), vertical=S.parchis && Math.abs(a)>Math.abs(b);
        const dx=a+(pile.length>2?(j%2-.5)*.51:vertical?0:shift), dy=b+(pile.length>2?((j>>1)-.5)*.51:vertical?shift:0);
        const scale=yard?(S.slots?1.03:1.59):pile.length>2?.55:pile.length>1?.83:.98;
        const piece=!Friends.active && T.pieces?.[S.seats[p]] || label(p)+(T.piece?' '+T.piece:'');
        html+='<button class="pawn'+(S.recent===i?' recent':'')+(play?' play':'')+(hint===i?' tip':'')+'" data-i="'+i+'" style="left:'+(50+100*dx/side)+'%;top:'+(50+100*dy/side)+'%;width:'+100*scale/side+'%" aria-label="'+piece+' '+(i%4+1)+'" '+(play?'':'disabled')+'>'+token(color(p))+'</button>';
      });
    }
    const origin=S.over && find('men').querySelector('[data-i="'+S.recent+'"]')?.getBoundingClientRect();
    find('men').innerHTML=html;
    if(origin && !quiet) {
      const pawn=find('men').querySelector('.recent'), to=pawn.getBoundingClientRect();
      pawn.animate([{translate:(origin.x-to.x)+'px '+(origin.y-to.y)+'px'},{translate:'0 0'}],{duration:340,easing:'ease-out'});
    }
    const can=mine && !S.d, d=S.d||S.face||6;
    const seven=S.parchis && S.d===6 && !S.b.slice(S.p*4,S.p*4+4).includes(-1);
    const msg=S.over?'':choice?T.victim:S.six===3 && S.parchis?T.penalty:S.bonus||seven?(mine?T.bonus+' ':label(S.p)+' +')+(S.bonus||7):
      Friends.active && !mine?friendly():!mine?label(S.p):can?S.six?T.againRoll:T.roll:moves.length?T.tap:T.pass;
    const dots=['','5','19','159','1379','13579','134679'][d];
    const note=!S.over && S.note && S.recent!=null?token(color(S.recent>>2))+(S.note==='hit'?T.hit:T.finish):'';
    find('turn').innerHTML='<button id="roll" aria-label="'+T.roll+(T.dieFace?'. '+T.dieFace:'')+' '+d+'" '+(can?'':'disabled')+' class="'+(rolling?'spin':'')+'">'+[...dots].map(x=>'<i style="grid-area:'+Math.ceil(x/3)+'/'+((x-1)%3+1)+'"></i>').join('')+'</button><div aria-live="polite">'+msg+(note?'<small>'+note+'</small>':'')+'</div>';
    $('hint').disabled=!moves.length || !!choice;
    board.dataset.turn = mine ? 'me' : '';
  }
  const places=()=>S.rank.map((p,i)=>'<p>'+(i+1)+'. '+label(p)+'</p>').join('');
   
  function friendly() {
    if(S.over) return places();
    return !Friends.started?'':S.d && (Friends.local || S.p===Friends.seat)?T.pass:label(S.p);
  }
  function finish() {
    $('end').querySelector('.fan').outerHTML='<div class="fan ludo-winner">'+token(color(S.rank[0]))+'</div>';
    $('endh').textContent=S.rank[0]?T.place:T.won;
    $('endb').innerHTML=places();
    $('endgo').textContent=T.again;
    const finishers=S.rank[0]===S.p ? label(S.p) : S.rank.map((p,i)=>(i+1)+'. '+label(p)).join(' · ');
    EndShow.review(T,finishers+' · '+T.ending.home,{won:S.rank[0]===0});
  }
  function roll() {
    if(Friends.active) return Friends.roll();
    L.roll(S); S.face=S.d; S.note='';
    update(true);
  }
  function play(m) {
    if(Friends.active) return Friends.play(L.code(moves,m));
    S.recent=m?.i; S.note=L.note(S,m);
    L.move(S,m); update();
  }
  function advanceLudo() { S.d?play(L.choose(S,level)):roll(); }
  function update(rolling=false) {
    clearTimeout(timer); hint=choice=null; write(key,S); paint(rolling);
    if(S.over) return finish();
    if(S.p || S.d && !moves.length)
      timer=Computer.schedule(advanceLudo,quiet?10:S.d?650:510);
  }
  board.onclick=e=>{
    const b=e.target.closest('button');
    if(!b || b.disabled || !turn()) return;
    if(b.id==='roll') return roll();
    const i=+b.dataset.i;
    const list=choice?choice.filter(m=>m.take.includes(i)):moves.filter(m=>m.i===i);
    if(list.length>1) { choice=list; hint=null; return paint(); }
    if(list.length) { if(!Friends.active) Soli.played(); play(list[0]); }
  };
  $('hint').onclick=()=>{ hint=L.choose(S,3).i; paint(); };
  function fresh() {
    EndShow.reset();
    Computer.reset(); S=L.start(rules); setup(); update(); }
  $('new').onclick=()=>{ if(!S.face || confirm(T.sure)) fresh(); };
  $('endgo').onclick=()=>{ $('end').hidden=true; board.closest('.desk').inert=false; fresh(); };
  $('opt').value=level;
  $('opt').onchange=()=>write(key+'-opt',level=+$('opt').value);
  $('rules').onclick=()=>{
    panel.innerHTML='<h2>'+T.rules+'</h2>'+cfg.options.map(o=>'<label class="opt"><span>'+o.label+'</span><select data-o="'+o.id+'">'+o.values.map((v,i)=>
      '<option value="'+i+'"'+(rules[o.id]===v?' selected':'')+'>'+o.names[i]+'</option>').join('')+'</select></label>').join('')+'<p class="note">'+T.rulesNote+'</p><button class="done">'+T.done+'</button>';
    seats.edit(panel); panel.showModal();
  };
  panel.onchange=({target:b})=>{ const id=b.dataset.o; rules[id]=cfg.options.find(o=>o.id===id).values[b.value]; write(key+'-rules',rules); };
  panel.onclick=e=>{ if(e.target===panel||e.target.closest('.done')) panel.close(); };
  function dress() { root.dataset.table=look.table; }
  if(T.styleLabel) $('style').setAttribute('aria-label',T.styleLabel);
  sty.innerHTML='<div data-row="table">'+['green','blue','wine','night'].map(v=>'<button class="sw sw-table" data-v="'+v+'" aria-label="'+T.styles[v]+'"></button>').join('')+'</div>';
  sty.onclick=({target:b})=>{ if(b===sty) sty.close(); if(b.dataset.v) { look.table=b.dataset.v; dress(); write('solicards-look',look); } };
  $('style').onclick=()=>sty.showModal();
  $('scoreline').hidden=true;
  board.closest('main').classList.add('ludo-page');
  dress(); setup();
   
  Friends.mount(L,rules,(s,step)=>{
    clearTimeout(timer);
    if(s) { S=s; hint=choice=null; if(drawn!==S.players) setup(); }
    paint(step?.roll && !!S.d);
    return step?.roll?650:510;
  },({did:m})=>m?T.colors[S.seats[m.by]]+' '+m.die:'',n=>(n===2?[0,2]:[0,1,2,3].slice(0,n)).map(k=>T.colors[k]));
  Friends.solo(update);
})();
