 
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
 
 
 
var Checkers = (() => {
  const sets = {
    ru:{ back:true, fly:true, crown:true, quiet:15 },
    en:{ first:-1, quiet:40 },
    pl:{ back:true, fly:true, most:true, quiet:15 },
    it:{ flip:true, most:true, italian:true, quality:true, quiet:40 },
    nl:{ n:10, back:true, fly:true, most:true, quiet:25 },
    es:{ light:true, fly:true, most:true, quality:true, quiet:20 },
    pt:{ back:true, fly:true, most:true, quiet:25 },
    tr:{ straight:true, fly:true, most:true, quiet:25 },
    de:{ fly:true, quiet:25 }
  };
  sets.uk = sets.ru; sets.fr = sets.nl;
  for (const r of new Set(Object.values(sets))) {
    const n = r.n ||= 8;
    r.first ||= 1;
    const dirs = r.straight ? [[-1,0],[0,-1],[0,1],[1,0]] : [[-1,-1],[-1,1],[1,-1],[1,1]];
    r.next = dirs.map(([dy,dx]) => Array.from({length:n*n},(_,i) => {
      const y = Math.floor(i/n)+dy, x = i%n+dx;
      return x<0 || y<0 || x>=n || y>=n ? -1 : y*n+x;
    }));
    r.cells = r.next[0].map((_,i) => i).filter(i => r.straight || (i%n+Math.floor(i/n))%2 !== +!!r.flip);
  }
  function start(id) {
    const { n, first:turn, cells, straight } = sets[id], b = Array(n*n).fill(0);
    for (const i of cells) {
      const y = Math.floor(i/n);
      if (!straight || y && y<n-1) b[i] = y<n/2-1 ? -1 : y>n/2 ? 1 : 0;
    }
    return { id,b,turn,quiet:0,limit:0,history:[],last:null };
  }
  const edge = (i,p,n) => p>0 ? i<n : i>=n*(n-1);
  function moves({id,b,turn:p}) {
    const r = sets[id], { n, next } = r, jumps = [], steps = [], path = [], take = [];
    let best = -1;
    function jump(i,king,prev,kings,first) {
      const fly = king && r.fly;
      let more = false;
      for (let d=0; d<4; d++) {
        if (!king && !r.back && (r.straight ? d===(p>0?3:0) : (d<2)!==(p>0))) continue;
        if (r.straight && prev===3-d) continue;
        const line = next[d];
        let j = line[i];
        if (fly) while (b[j]===0) j = line[j];
        const victim = -p*b[j];
        if (!(victim>0) || !king && r.italian && victim===2 || take.includes(j)) continue;
        for (let k=line[j]; b[k]===0; k=line[k]) {
          more = true;
          if (r.straight) b[j] = 0;
          path.push(k); take.push(j);
          jump(k,king || r.crown && edge(k,p,n),d,kings+victim-1,first || (victim===2 ? take.length : 0));
          take.pop(); path.pop();
          if (r.straight) b[j] = -p*victim;
          if (!fly) break;
        }
      }
      if (more || !take.length) return;
       
      let rank = r.most ? take.length*10000 : 0;
      if (r.quality) rank += kings*100 + (r.italian ? (king ? 5000 : 0)-first : 0);
      if (rank<best) return;
      if (rank>best) { best = rank; jumps.length = 0; }
      jumps.push({path:path.slice(),take:take.slice(),piece:p*(king || edge(i,p,n) ? 2 : 1)});
    }
    for (const i of r.cells) {
      if (b[i]*p<=0) continue;
      const king = b[i]===2*p;
      b[i] = 0; path.push(i);
      jump(i,king,-1,0,0);
      path.pop(); b[i] = king ? 2*p : p;
      if (jumps.length) continue;
      for (let d=0; d<4; d++) {
        if (!king && (r.straight ? d===(p>0?3:0) : (d<2)!==(p>0))) continue;
        const line = next[d];
        for (let j=line[i]; b[j]===0; j=line[j]) {
          steps.push({path:[i,j],take:[],piece:king || edge(j,p,n) ? 2*p : p});
          if (!king || !r.fly) break;
        }
      }
    }
    return jumps.length ? jumps : steps;
  }
   
  const key = s => String.fromCharCode(s.turn,...s.b);
  function after(s,m) {
    const {id,turn:p} = s, b = s.b.slice(), from = m.path[0], capture = m.take.length;
    const king = b[from]===2*p, reversible = !capture && (king || id==='tr' && (from>>3)===(m.path.at(-1)>>3));
    b[from] = 0;
    for (const i of m.take) b[i] = 0;
    b[m.path.at(-1)] = m.piece;
    const t = { id,b,turn:-p,last:m,quiet:reversible ? s.quiet+1 : 0,
      history:reversible ? s.history.concat(key(s)) : [],limit:0 };
    const r = sets[id];
    t.draw = t.quiet>=2*r.quiet;
    if (t.history.length>=4) {
      const k = key(t), i = t.history.indexOf(k);
      if (i>=0 && t.history.indexOf(k,i+1)>=0) t.draw = true;
    }
    if (r.crown || r.n===10 || r.straight || id==='pt') {
      let a=0, z=0, aw=0, zw=0;
      for (const i of r.cells) {
        if (b[i]>0) { a++; if (b[i]===2) aw++; }
        if (b[i]<0) { z++; if (b[i]===-2) zw++; }
      }
      if (a===1 && z===1 && (r.straight ? aw || zw : !r.crown && aw && zw)) t.draw = true;
      const strong = z===1 && zw ? 1 : a===1 && aw ? -1 : 0;
      const many = strong>0 ? a : z, kings = strong>0 ? aw : zw;
      if (strong && (r.crown ? kings>=3 : r.n===10 && many===3 && kings)) {
        const established = !capture && (king || m.piece===p || kings>(r.crown ? 3 : 1));
        t.limit = established ? s.limit + (r.crown ? +(p===strong) : 1) : 0;
        if (t.limit >= (r.crown ? 15 : 32)) t.draw = true;
      }
    }
    return t;
  }
  const result = (s,list=moves(s)) => !list.length ? -s.turn : s.draw ? 0 : null;
  function value(s,positional) {
    const { n,cells,fly } = sets[s.id];
    let score=0, count=0, balance=0;
    for (const i of cells) {
      const v = s.b[i];
      if (!v) continue;
      const p = v>0 ? 1 : -1, king = v===2*p;
      count++; balance+=p;
      score += p*(king ? (fly ? 290 : 175) : 100);
      if (!positional) continue;
      const x = i%n, y = Math.floor(i/n), advance = p>0 ? n-1-y : y;
      const centre = n-1-Math.abs(x-(n-1)/2)-Math.abs(y-(n-1)/2);
      score += p*(king ? centre*3 : centre + (advance ? advance*advance*.65 : 9));
    }
    return s.turn*(score + (positional ? 65*balance/count : 0));
  }
   
   
  function choose(s,level,rand=Math.random,positional=true) {
    const list = moves(s), hard = level===3;
    if (list.length<2) return list[0];
    if (level===1 && rand()<.55) return list[Math.floor(rand()*list.length)];
    const end = performance.now()+80, small = s.b.filter(Boolean).length<=5;
    let left = hard ? (small ? 5000 : 1350) : 400;
    const stop = {}, win = 100000;
    function search(t,d,lo,hi,ply) {
      if (--left<0 || !(left%32) && performance.now()>end) throw stop;
      const ms = moves(t);
      if (!ms.length) return ply-win;
      if (t.draw) return 0;
      if (d<=0 && (!ms[0].take.length || !hard)) return value(t,positional);
      let best = -Infinity;
      for (const m of ms) {
        const v = -search(after(t,m),d-1,-hi,-lo,ply+1);
        if (v>best) best=v;
        if (v>lo) lo=v;
        if (lo>=hi) break;
      }
      return best;
    }
    for (let i=list.length-1;i;i--) {
      const j = Math.floor(rand()*(i+1));
      [list[i],list[j]]=[list[j],list[i]];
    }
    const depth = hard ? (small ? 18 : 8) : level;
    let pick = list[0];
    try {
      for (let d=1;d<=depth;d++) {
        let best = -Infinity, next;
        for (const m of list) {
          const v = -search(after(s,m),d-1,-Infinity,-best,1);
          if (v>best) { best=v; next=m; }
        }
        pick = next;
        if (Math.abs(best)>win-100) break;
        list.splice(list.indexOf(pick),1); list.unshift(pick);
      }
    } catch (e) { if (e!==stop) throw e; }
    return pick;
  }
  return { sets,start,moves,after,result,choose };
})();
if (typeof module !== 'undefined') module.exports = Checkers;
 
 
(() => {
  const $ = id => document.getElementById(id), cfg = JSON.parse($('cfg').textContent), T = cfg.t;
  const lang = document.documentElement.lang, key = 'solicards-checkers-'+lang, board = $('board');
  const read = (k,d) => { try { return JSON.parse(Soli.store.getItem(key+k)) ?? d; } catch { return d; } };
  const write = (k,v) => { try { Soli.store.setItem(key+k,JSON.stringify(v)); } catch {} };
  const rules = { first:0,mark:true,big:0,...read('-rules',{}) }, saved = read('',{});
  const wins = saved.wins || [0,0], reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let { S,me,mark,path=[] } = saved, level = read('-opt',2), timer, list, winner, hint;
  const save = () => !Friends.active && write('',{S,me,mark,path,wins});
  const stone = v => v ? '<i class="stone'+(v<0?' dark':'')+(Math.abs(v)===2?' king':'')+'"></i>' : '';
  const routes = () => list.filter(m => path.every((i,k) => i===m.path[k]));
  board.innerHTML = '<div class="players"></div><div class="squares"></div><div class="message" role="status"></div>';
  const grid = board.children[1], score = $('scoreline');
  function render() {
    const r = Checkers.sets[S.id], n = r.n, b = S.b.slice(), pos = path.at(-1), chain = path.length>1;
    const mine = S.turn===me && winner==null, taking = list[0]?.take.length, options = routes();
    const starts = new Set(list.map(m=>m.path[0])), targets = new Set(options.map(m=>m.path[path.length]));
    const hit = chain ? options[0].take.slice(0,path.length-1) : [];
    if (chain) {
      let v = b[path[0]];
      b[path[0]]=0;
      if (r.straight) for (const i of hit) b[i]=0;
      if (r.crown && path.some(i=>Math.floor(i/n)===(S.turn>0?0:n-1))) v=S.turn*2;
      b[pos]=v;
    }
    const side = p => '<span>'+stone(p)+(Friends.active?Friends.name(p):p===me?T.you:T.cpu)+' <b>'+b.filter(v=>v*p>0).length+'</b></span>';
    board.firstChild.innerHTML = side(me)+side(-me);
    score.innerHTML = '<span>'+T.wins+' <b>'+wins[0]+'</b></span><span>'+T.losses+' <b>'+wins[1]+'</b></span>';
    board.lastChild.textContent = winner!=null ? title() : !mine ? T.thinking : chain ? T.chain : path.length ? T.land : taking && mark ? T.must : Friends.active ? '' : T.turn;
    $('hint').disabled = !mine;
    grid.style.setProperty('--n',n);
    grid.classList.toggle('straight',!!r.straight);
    grid.innerHTML = b.map((_,k) => {
      const i = (Friends.active?Friends.facing():me)>0 ? k : b.length-1-k, v=b[i], x=i%n, y=Math.floor(i/n);
      const start = mine && !chain && starts.has(i), target = mine && path.length && targets.has(i);
      const cls = [(x+y+!!r.flip+!!r.light)%2?'walnut':'maple', i===pos?'chosen':'',
        start && (!taking || mark) ? taking?'forced':'ready':'',target?'target':'',hint===i?'tip':'',
        hit.includes(i)?'taken':'',!path.length && S.last?.path.includes(i)?'recent':''].join(' ');
      const label = String.fromCharCode(97+x)+(n-y)+(v?' '+(Friends.active?Friends.name(Math.sign(v)):v*me>0?T.you:T.cpu)+' '+(Math.abs(v)===2?T.king:T.man):'');
      return '<button data-i="'+i+'" class="'+cls+'" aria-label="'+label+'"'+(start || target?'':' disabled')+'>'+stone(v)+'</button>';
    }).join('');
    board.dataset.turn = mine?'me':winner==null?'cpu':'end';
    board.dataset.step = path.length;
  }
  function title() { return !winner ? T.draw : winner===me ? T.won : T.lost; }
  function finish() {
    const end = $('end');
    end.querySelector('.fan').hidden = true;
    $('endh').textContent = title();
    $('endb').innerHTML = '<div class="checkers-end">'+stone(winner*2)+'</div><p>'+T.wins+' '+wins[0]+' · '+T.losses+' '+wins[1]+'</p>';
    $('endgo').textContent = T.again;
    const reason=S.b.some(v=>v*S.turn>0) ? T.ending.blocked : T.ending.captured;
    EndShow.review(T,winner ? title()+' · '+reason : T.draw,{won:winner===me});
  }
  function update(count=false) {
    clearTimeout(timer);
    list = Checkers.moves(S); winner = Checkers.result(S,list);
    if (count && winner) wins[+(winner!==me)]++;
    save(); render();
    if (winner!=null) timer=setTimeout(finish,650);
    else if (S.turn!==me) timer=Computer.schedule(() => {
      const move = Checkers.choose(S,level);
      path=[move.path[0]];
      function jump() {
        path.push(move.path[path.length]);
        if (path.length===move.path.length) return play(move);
        render(); timer=setTimeout(jump,reduced.matches?100:520);
      }
      jump();
    },reduced.matches?120:650);
  }
  function play(m) { if (Friends.play(m.path)) return; if (S.turn===me) Soli.played(); S=Checkers.after(S,m); path=[]; hint=null; update(true); }
  grid.onclick = e => {
    const el = e.target.closest('button');
    if (!el || el.disabled) return;
    const i=+el.dataset.i;
    hint=null;
    if (path.length && routes().some(m=>m.path[path.length]===i)) {
      path.push(i);
      const m=routes()[0];
      if (m.path.length===path.length) return play(m);
    } else path = path[0]===i ? [] : [i];
    save(); render();
    if (!e.detail) grid.querySelector('.target,button:enabled')?.focus({preventScroll:true});
  };
  $('hint').onclick = () => {
    const m = path.length>1 ? routes()[0] : Checkers.choose(S,3);
    if (path.length<2) path=[m.path[0]];
    hint=m.path[path.length]; render();
  };
  function fresh() {
    EndShow.reset();
    Computer.reset();
    $('end').hidden=true; board.closest('.desk').inert=false;
    S=Checkers.start(rules.big?'nl':lang); me=rules.first?-S.turn:S.turn;
    mark=rules.mark; path=[]; hint=null; update();
  }
  const sure = document.createElement('dialog');
  sure.className='sure';
  sure.innerHTML='<p>'+T.sure+'</p><div><button>'+T.keep+'</button><button class="go">'+T.neu+'</button></div>';
  document.body.append(sure);
  sure.onclick = e => {
    if (e.target===sure || e.target.closest('button')) sure.close();
    if (e.target.closest('.go')) fresh();
  };
  $('new').onclick = () => S.last && winner==null ? sure.showModal() : fresh();
  $('endgo').onclick = fresh;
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
  sty.innerHTML=Object.entries({table:['green','blue','wine','night']}).map(([k,vs]) =>
    '<div data-row="'+k+'">'+vs.map(v=>'<button class="sw sw-'+k+'" data-k="'+k+'" data-v="'+v+'" aria-label="'+(T.styles?.[k]||k)+' '+(T.styles?.[v]||v)+'"></button>').join('')+'</div>').join('');
  sty.onclick = e => {
    if (e.target===sty) return sty.close();
    const b=e.target.closest('button'); if (!b) return;
    look[b.dataset.k]=b.dataset.v; paint();
    try { Soli.store.setItem('solicards-look',JSON.stringify(look)); } catch {}
  };
  $('style').onclick=()=>sty.showModal();
  Friends.mount(Checkers,rules,s=>{
    clearTimeout(timer); S=s; me=Friends.me(); mark=rules.mark;
    path=[]; hint=null; list=Checkers.moves(S); winner=Checkers.result(S,list); render();
  },({id},route)=>{
    const n=Checkers.sets[id].n;
    return route.map(i=>String.fromCharCode(97+i%n)+(n-Math.floor(i/n))).join(' → ');
  },Checkers.start(lang).turn<0?[cfg.friends[19],cfg.friends[18]]:undefined);
  Friends.solo(()=>{ if (S) update(); else fresh(); });
})();
