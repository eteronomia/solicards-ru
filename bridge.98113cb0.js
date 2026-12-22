 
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
 
 
const CardReview = (() => {
  const get = id => document.getElementById(id);
  function seats(cfg, count, redraw, partners = false) {
    const T = cfg.t, words = T.cardSeats, you = T.you;
    const key = 'solicards-' + cfg.game + '-names';
    const read = k => { try { return JSON.parse(Soli.store.getItem(k)); } catch { return []; } };
    const write = (k,v) => { try { Soli.store.setItem(k,JSON.stringify(v)); } catch {} };
    const panel = get('rulesBox'), names = [], model = {names,playerNames:words.playerNames};
    let size = count, paired = partners;
    const positions = n => n === 2 ? [you,words.opponent] :
      n === 3 ? [you,words.left,words.right] :
      n === 5 ? [you,'Ouest','Nord-Ouest','Nord-Est','Est'] :
      [you,words.left,paired ? words.partner : words.top,words.right];
    const editor = EndShow.seats(model,key,read,write,() => { apply(size); redraw(); },positions);
    function apply(n) {
      size = n;
      editor.apply(n);
      names.splice(0,names.length,...model.names);
      T.you = names[0];
      if (n === 2) T.cpu = T.rival = names[1];
      for (const p of [0,1]) {
        const node = get('p'+p)?.previousSibling;
        if (node?.nodeType === Node.TEXT_NODE) node.data = names[p]+' ';
      }
    }
    apply(size);
    const edit = () => editor.edit(panel,size,(name,i) => {
      if (!i || size === 2 || paired && i === 2) return name;
      return words.descriptions?.[name] || words.opponent+' ('+name+')';
    });
    if (cfg.game === 'bridge') {
      panel.innerHTML = '<button class="done">'+T.done+'</button>';
      get('rules').onclick = () => panel.showModal();
      panel.querySelector('button').onclick = () => panel.close();
    }
     
    new MutationObserver(() => {
      if (panel.open && !panel.querySelector('.seatNames')) edit();
    }).observe(panel,{childList:true,attributes:true,attributeFilter:['open']});
    return {names, resize(n, teams = partners) {
      if (n !== size || paired !== teams) {
        paired = teams;
        apply(n);
        if (panel.open) edit();
      }
    }};
  }
  function show(T,line,won,evidence = '',short = false) {
    let bar = get('handReview');
    if (!bar) {
      bar = document.createElement('section');
      bar.id = 'handReview';
      bar.innerHTML = '<div class="evidence"></div><p role="status" dir="auto"></p>';
      get('board').after(bar);
    }
    const style = getComputedStyle(get('board'));
    for (const key of ['--deck','--ratio','--cols']) bar.style.setProperty(key,style.getPropertyValue(key));
    bar.firstChild.innerHTML = evidence;
    const pictures=['#board .winningCard.up .face,.br-pos0 .face','#board .sel.up .face,#board .closing .face,#board .closing.hf,#board .last .face,#board .decisive .face',
      '#handReview .reviewCards:first-of-type .mini,#handReview .hf,#board .card.up .face',
      '#handReview .mini,#board .hf,#board .mini','#board .face'];
    EndShow.present(T.ending,line,won,false,{bar,short,pictures});
  }
  function cards(list,face,value) {
    return list.map(c => '<span>'+face(c)+(value ? '<b>'+value(c)+'</b>' : '')+'</span>').join('');
  }
  const mini = (rank,suit,label) => '<i class="mini" role="img" aria-label="'+label+'" style="--r:'+rank+';--s:'+suit+'"></i>';
  function rows(hands,names,face,value) {
    return hands.map((h,p) => h.length ? '<div class="reviewCards"><strong>'+names[p]+'</strong>'+cards(h,face,value)+'</div>' : '').join('');
  }
  function tricks(history,names,face,value) {
    return history.map(({trick,winner},i) => '<div class="reviewCards"><strong>'+(i+1)+'. '+names[winner]+'</strong>'+
      cards(trick.map(x=>x[1]),face)+(value ? '<b>'+value(trick,i)+'</b>' : '')+'</div>').join('');
  }
  return {seats,show,mini,rows,tricks,cards};
})();
 
 
var Bridge = (() => {
  const range = n => Array.from({length:n}, (_,i) => i);
  const seats = range(4), suit = c => Math.floor(c / 13), rank = c => c % 13;
  const strain = b => (b-1)%5, level = b => Math.ceil(b/5), bid = (n,s) => 5*n-4+s;
  const hcp = h => h.reduce((v,c) => v+Math.max(0,rank(c)-8),0);
  const shape = h => seats.map(s => h.filter(c => suit(c) === s).length);
  const balanced = a => Math.min(...a)>=2 && a.filter(n=>n===2).length<=1;
  function shuffle(a,random=Math.random) {
    for(let i=a.length-1;i;i--) {
      const j = Math.floor(random()*(i+1));
      [a[i],a[j]]=[a[j],a[i]];
    }
    return a;
  }
  function deal(mini=true, round=0, total=[0,0], part=[0,0], pack=shuffle(range(52))) {
    const hands=seats.map(p=>pack.slice(13*p,13*p+13).sort((a,b)=>b-a));
    const dealer=(round+2)%4;
    const g={mini,round,total,part,dealer,hands,turn:dealer,calls:[],contract:0,x:0,
      phase:mini?'choose':'auction',played:[],trick:[],taken:[0,0]};
    if(mini) {
      const pts=g.points=hands.map(hcp), sum=pts[0]+pts[2];
      if(sum===20) return deal(mini,round,total,part);
      const side=Number(sum<20);
       
      const first=(dealer+((dealer^side)&1))%4;
      g.turn=g.dec=pts[first]>=pts[first^2]?first:first^2;
    }
    return g;
  }
  function next(g) {
    if(g.round===3) return deal(g.mini);
    const total=g.total.slice();
    total[g.result.side]+=g.result.sum;
    return deal(g.mini,g.round+1,total,g.result.part);
  }
  function legal(g,b) {
    if(!Number.isInteger(b)) return false;
    if(g.phase==='choose') return b>0 && b<=35;
    if(g.phase!=='auction') return false;
    const theirs=(g.turn^g.bidder)&1;
    return b===0 || b>g.contract && b<=35 || !!g.contract &&
      (b===-1 && theirs===1 && !g.x || b===-2 && !theirs && g.x===1);
  }
  function start(g) {
    g.phase='play'; g.turn=(g.dec+1)%4; g.dummy=g.dec^2;
  }
  function call(g,b) {
    if(!legal(g,b)) throw Error('Illegal call');
    if(g.mini) { g.contract=b; start(g); return; }
    g.calls.push(b);
    if(b>0) { g.bidder=g.turn; g.contract=b; g.x=0; }
    if(b<0) g.x=-b;
    g.turn=(g.turn+1)%4;
    if(g.calls.length>=4 && g.calls.slice(-3).every(v=>!v)) {
      if(!g.contract) { Object.assign(g,deal(false,g.round,g.total,g.part)); return; }
      const i=g.calls.findIndex((v,i)=>v>0 && strain(v)===strain(g.contract) && !((g.dealer+i+g.bidder)&1));
      g.dec=(g.dealer+i)%4; start(g);
    }
  }
  function miniBid(g) {
    const a=shape(g.hands[g.dec]), d=shape(g.hands[g.dec^2]);
    const fit=[3,2,1,0].sort((i,j)=>a[j]+d[j]-a[i]-d[i])[0];
    const s=a[fit]+d[fit]>=8?fit:4, pts=g.points[g.dec]+g.points[g.dec^2];
    return bid(pts>=37?7:pts>=33?6:pts>=(s<2?28:25)?[5,5,4,4,3][s]:pts>=23?2:1,s);
  }

   
   
  function meaning(c,b) {
    const s=strain(b), n=level(b), first=c.findIndex(v=>v>0);
    if(b<=0) return [b===0?'pass':b===-1?'double':'redouble'];
    if(first<0) {
      if(b===5 || b===10) return ['balanced',b===5?'15-17':'20-21'];
      if(s===4) return ['nt3'];
      if(b===6) return ['strong'];
      if(n===2) return ['weak',s];
      if(n===1) return ['open',s,s>=2?5:3];
      return ['long',s];
    }
    const a=c.slice(first), partner=a.at(-2);
    if(a[0]===5 && a[1]===0) {
      if(a.length===2 && b>=6 && b<=8) return b===6?['ask']:['transfer',s+1];
      if(a.length===4 && !a[3]) {
        if(a[2]===6 && b>=7 && b<=9) return b===7?['none']:['major',s];
        if([7,8].includes(a[2]) && b===a[2]+1) return ['accept',s];
      }
    }
    if(a.length===2 && a[0]===6 && !a[1] && b===7) return ['waiting'];
    if(s===4) {
      if(a.length===4 && a[0]===6 && !a[1] && a[2]===7 && !a[3] && b===10) return ['strong'];
      if(a.length===2 && !a[1] && a[0]<=5 && n<=2) return ['nt'+n];
      return ['nt3'];
    }
    if(partner>0 && strain(partner)===s) return ['support',s];
    return ['natural',s];
  }
  function suggest(c,h) {
    const p=hcp(h), a=shape(h), bal=balanced(a);
    const order=[3,2,1,0].sort((i,j)=>a[j]-a[i]), best=order[0];
    const f=c.findIndex(v=>v>0), r=c.slice(f), last=c.findLast(v=>v>0)||0;
    if(f<0) {
      if(p>=22) return 6;
      if(bal && (p===20||p===21)) return 10;
      if(bal && p>=15 && p<=17) return 5;
      if(p>=12) return bid(1,a[3]>=5 && a[3]>=a[2]?3:a[2]>=5?2:a[1]>a[0] || a[1]===a[0] && a[1]>=4?1:0);
      if(p>=6 && p<=10 && best && a[best]===6) return bid(2,best);
      return 0;
    }
    const o=r[0], s=strain(o), game=t=>bid(t<2?5:t===4?3:4,t);
    if(r.length===1 && o<5 && p>=12 && a[best]>=5 && best!==s) return bid(best>s?1:2,best);
    if(r.length===1 && level(o)>=3 && p>=17 && (s===4 || a[s]>=4)) return -1;
    if(r.length===2 && !r[1]) {
      if(o===5) {
        const major=a[3]>=a[2]?3:2;
        if(a[major]>=5) return bid(2,major-1);
        if(p>=8 && a[major]===4) return 6;
        return p>=16?30:p>=10?15:p>=8?10:0;
      }
      if(o===10) return p>=12?30:p>=4?15:0;
      if(o===6) return 7;
      if(o>10) return 0;
      if(o>5) return a[s]>=3 && p>=16?game(s):0;
      if(p<6) return 0;
      if(s>=2 && a[s]>=3) return bid(p>=13?4:p>=10?3:2,s);
      for(const t of [2,3]) if(t>s && a[t]>=4) return bid(1,t);
      if(a[best]>=5 && p>=11 && best!==s) return bid(2,best);
      if(s<2 && a[s]>=5 && p<13) return bid(p>=10?3:2,s);
      return p>=13?15:p>=10?10:5;
    }
    if(r.length===4 && !r[1] && !r[3] && r[2]) {
      const b=r[2], t=strain(b);
      if(o===5) {
        if(b===6) return a[2]>=4?8:a[3]>=4?9:7;
        if(b===7 || b===8) return b+1;
        return b===10 && p===17?15:0;
      }
      if(o===6 && b===7) return a[best]>=5?bid(best===0||best===1?3:2,best):10;
      if(o<5 && b<15) {
        if(t===s) return p+(level(b)===3?10:6)>=25?game(s):0;
        if(t>=2 && t<4 && a[t]>=4) return Math.max(b+5,bid(p>=19?4:p>=16?3:2,t));
        if(t===4 && p+(b===10?10:6)>=25) return 15;
        if(a[s]>=6 && b<bid(2,s)) return bid(2,s);
        if(t<4) return p>=15?15:b<5?5:10;
      }
    }
    if(r.length===6 && !r[1] && !r[3] && !r[5] && r[4]>0) {
      const t=strain(r[4]);
      if(o===5 && [7,8].includes(r[2]) && r[4]===r[2]+1)
        return p<8?0:a[t]>=6?bid(p>=10?4:3,t):p>=10?15:10;
      if(o===5 && r[2]===6 && r[4]<10)
        return t>=2 && a[t]>=4?bid(p>=10?4:3,t):p>=10?15:10;
      if(o===6 && r[2]===7 && p>=4 && last<15) return t>=2 && t<4 && a[t]>=3?game(t):15;
      if(o<5 && last<15 && p>=13) return t>=2 && t<4 && a[t]>=4?game(t):15;
    }
    if(r.length===8 && o===5 && !r[1] && !r[3] && !r[5] && !r[7]) {
      const t=strain(r[4]), b=r[6];
      if([7,8].includes(r[2]) && t>=2 && t<4 && a[t]>=3 && [10,15].includes(b))
        return bid(p===17 || b===15?4:3,t);
      if(b===10 && p===17) return 15;
      if([13,14].includes(b) && p===17) return b+5;
    }
    return 0;
  }
  function hint(g) {
    const b=suggest(g.calls,g.hands[g.turn]);
    return legal(g,b)?b:0;
  }
  const vulnerable=(round,side)=>round===3 || round===side+1;
  function score({contract,dec,x,taken,round,part}) {
    part=part.slice();
    const side=dec&1, v=vulnerable(round,side), s=strain(contract), n=level(contract);
    const extra=taken[side]-6-n, lines={}, rate=s<2?20:30;
    if(extra<0) {
      let penalty=0;
      for(let i=1;i<=-extra;i++) penalty+=!x?v?100:50:x*(i===1?v?200:100:v||i>3?300:200);
      lines.down=penalty;
    } else {
      lines.base=(rate*n+(s===4?10:0))*(1<<x);
      part[side]+=lines.base;
      if(extra) lines.over=extra*(x?x*(v?200:100):rate);
      if(x) lines.bonus=50*x;
      if(n>=6) lines.slam=(n-5)*(v?750:500);
      if(part[side]>=100) { lines.game=v?500:300; part=[0,0]; }
      else if(round===3) lines.partial=100;
    }
    return {side:side^Number(extra<0),part,lines,sum:Object.values(lines).reduce((a,b)=>a+b,0)};
  }
  function moves(h,trick) {
    if(!trick.length) return h;
    const follow=h.filter(c=>suit(c)===suit(trick[0]));
    return follow.length?follow:h;
  }
  const beats=(c,b,t)=>suit(c)===suit(b)?c>b:suit(c)===t;
  function winner(trick,t) {
    let w=0;
    for(let i=1;i<trick.length;i++) if(beats(trick[i],trick[w],t)) w=i;
    return w;
  }
  function play(g,c) {
    const h=g.hands[g.turn];
    if(g.phase!=='play' || !moves(h,g.trick).includes(c)) throw Error('Illegal card');
    h.splice(h.indexOf(c),1);
    g.played.push([g.turn,c]); g.trick.push(c);
    g.turn=(g.turn+1)%4;
    if(g.trick.length===4) {
      g.turn=(g.turn+winner(g.trick,strain(g.contract)))%4;
      g.taken[g.turn&1]++; g.trick=[];
      if(g.played.length===52) { g.phase='end'; g.result=score(g); }
    }
  }
   
  function visible(g) {
    const {turn,dec,dummy,played,trick,contract,calls,dealer,points}=g;
    const hands=seats.map(p=>p===turn || (g.mini || played.length) && (p===dummy || turn===dummy && p===dec)?g.hands[p]:null);
    return {turn,dec,played,trick,contract,calls,dealer,points,hands};
  }
  return {range,seats,suit,rank,strain,level,shuffle,shape,hcp,balanced,deal,next,call,legal,meaning,suggest,hint,miniBid,
    vulnerable,score,moves,beats,winner,play,visible};
})();
if(typeof module!=='undefined') module.exports=Bridge;
 
 
function deckView(cfg) {
  const localStorage = Soli.store;
  const decks = cfg.decks?.length ? cfg.decks : [{cols:13,ratio:1.454}], key = 'solicards-deck-' + document.documentElement.lang;
  let pack = decks.find(d => d.id === localStorage.getItem(key)) || decks[0];
  const board = document.getElementById('board'), end = document.getElementById('end');
  const style = document.getElementById('sty'), root = document.documentElement;
  const symbols = ['♠︎','♥︎','♣︎','♦︎'];
  const suit = s => (pack.suitNames || pack.suits || symbols)[s];
  const escape = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
  function text(s) {
    const plain = escape(s ?? '');
    if (!pack.signs) return plain;
    return plain.replace(/[♠♥♣♦]\uFE0E?/g, sign => {
      const i = '♠♥♣♦'.indexOf(sign[0]);
      const name = escape(suit(i));
      const description = plain.includes(name) ? 'aria-hidden="true"' : `role="img" aria-label="${name}"`;
      return `<span class="suit-sign" ${description} style="--s:${i}"></span>`;
    });
  }
  function label(r,s) {
    const rank = pack.ranks[r], name = pack.suits[s];
    if (pack.order === 'sr') return [name, pack.lower === false ? rank : rank.toLocaleLowerCase(root.lang)].join(pack.join ?? ' ');
    return [rank, pack.of, name].filter(Boolean).join(' ');
  }
  function face(element, rank, sign) {
    const mark = text(sign);
    element.querySelector('b').textContent = rank;
    element.querySelector('u').innerHTML = mark;
    element.querySelector('em').innerHTML = element.classList.contains('pic') ? escape(rank) : mark;
  }
  function choose(d) {
    pack = d;
    try { localStorage.setItem(key,d.id); } catch {   }
  }
  function dress() {
    root.style.setProperty('--back', `url(${pack.back || '/img/back.svg'})`);
    for (const e of [board,end,style]) {
      e.style.setProperty('--ratio',pack.ratio);
      e.style.setProperty('--cols',pack.cols);
      if (pack.signs) e.style.setProperty('--signs', `url(/img/${pack.signs}.svg)`);
      else e.style.removeProperty('--signs');
    }
    style.classList.toggle('indexed',!!pack.small);
    if (pack.small) {
      style.style.setProperty('--classic', `url(${pack.src})`);
      style.style.setProperty('--large', `url(${pack.small})`);
    }
    for (const b of style.querySelectorAll('[data-deck]')) b.setAttribute('aria-pressed', b.dataset.deck === pack.id);
     
    for (const e of document.querySelectorAll('[data-deck-copy]')) {
      e.dataset.original ??= e.textContent;
      e.textContent = cfg.deckCopy?.[pack.signs]?.[e.dataset.deckCopy] || e.dataset.original;
    }
  }
  function source(cw) {
    const small = pack.small && (cw < 84 || innerWidth <= 900 || root.dataset.cards === 'big');
    if (pack.letters && innerWidth <= 900) return pack.src.replace('.webp','-s.webp');
    return small ? pack.small : pack.src;
  }
  function layout(cw, jumbo) {
    const src = source(cw);
    for (const e of [board,end]) {
      if (src && (!pack.letters || pack !== decks[0])) e.style.setProperty('--deck', `url(${src})`);
      else e.style.removeProperty('--deck');
    }
    board.classList.toggle('jumbo', !pack.small && jumbo);
  }
  function palette(change) {
    if (decks.length < 2 || !decks.some(d => d.signs)) return;
    const row = document.createElement('div');
    row.className = 'deck-choices';
    for (const d of decks) {
      const button = document.createElement('button');
      button.type = 'button'; button.dataset.deck = d.id;
      button.setAttribute('aria-pressed',pack === d);
      button.innerHTML = `<i class="mini" style="--deck:url(${d.src || '/img/cards.webp'});--cols:${d.cols};--ratio:${d.ratio};--r:0;--s:1"></i>${escape(d.name)}`;
      button.onclick = ev => { ev.stopPropagation(); choose(d); change(d); };
      row.append(button);
    }
    style.prepend(row);
  }
  return { get pack() { return pack; }, decks, symbols, suit, text, label, face, choose, dress, source, layout, palette };
}
(() => {
  const B=Bridge, $=id=>document.getElementById(id), cfg=JSON.parse($('cfg').textContent);
  const T=cfg.t, board=$('board'), deck=deckView(cfg), store=Soli.store, key='solicards-bridge';
  const signs=['♣︎','♦︎','♥︎','♠︎',T.nt], seats=CardReview.seats(cfg,4,draw,true).names, pairs=[T.us,T.them];
  const ranks=['2','3','4','5','6','7','8','9','10',...(deck.pack.letters||'JQK'),'A'];
  const look={table:'green',back:'red',cards:'classic'};
  let g, timer, worker, seq=0, selected=1, note='', redealt=false, last=false, review=false, best;
  try {
    Object.assign(look,JSON.parse(store.getItem('solicards-look')));
    $('opt').value=store.getItem(key+'-level')||'2';
    g=JSON.parse(store.getItem(key));
  } catch {}
  if(!g) g=B.deal();
  const delay=ms=>matchMedia('(prefers-reduced-motion: reduce)').matches?80:ms;
  function save() {
    try { store.setItem(key,JSON.stringify(g)); store.setItem(key+'-level',$('opt').value); } catch {}
  }
  const human=()=>!g.turn || g.phase==='play' && !(g.dec&1) && g.turn===2;
  const name=b=>b>0?B.level(b)+signs[B.strain(b)]:b===0?T.pass:b===-1?'X':'XX';
  function contract() {
    const label=name(g.contract)+'X'.repeat(g.x)+' · '+seats[g.dec];
    return g.mini?label:button('history',1,label+' ▾');
  }
  function explain(c,b) {
    const [k,s,n]=B.meaning(c,b);
    return name(b)+' · '+T.mean[k].replace('{}',signs[s]||s).replace('#',n);
  }
  const button=(key,value,label,active=false,off=false)=>`<button data-${key}="${value}" ${active?'aria-pressed="true"':''} ${off?'disabled':''}>${label}</button>`;
  function card(c,can=false,dim=false) {
    const r=B.rank(c), s=B.suit(c), face=[2,3,1,0][s];
    return `<button class="card up${face%2?' red':''}${r>=9&&r<=11?' pic':''}${dim?' no':''}" data-c="${c}"
      aria-label="${deck.label((r+1)%13,face)}" ${can?'':'disabled'}>
      <i class="face" style="--s:${face};--r:${(r+1)%13}"><b>${ranks[r]}</b><u>${signs[s]}</u><em>${signs[s]}</em></i></button>`;
  }
  function hand(p) {
    const active=g.phase==='play' && g.turn===p && human() && !last;
    const legal=active?B.moves(g.hands[p],g.trick):[];
    return `<div class="br-hand">${g.hands[p].map(c=>card(c,legal.includes(c),active&&!legal.includes(c))).join('')}</div>`;
  }
  const line=(a,b)=>`<div class="br-line"><span>${a}</span><strong>${b}</strong></div>`;
  const message=text=>`<div class="br-msg" role="status">${text}</div>`;
  function calls() {
    return `<div class="br-auction"><div>${B.seats.map(i=>`<strong>${seats[(i+g.dealer)%4]}</strong>`).join('')}
      ${g.calls.map((b,i)=>button('why',i,name(b))).join('')}</div></div>`;
  }
   
  const history=document.createElement('dialog');
  history.className='br-history';
  board.after(history);
  history.onclick=e=>{
    const i=e.target.closest('button')?.dataset.why;
    if(i!=null) history.querySelector('.br-msg').textContent=explain(g.calls.slice(0,+i),g.calls[+i]);
    else if(e.target===history || e.target.closest('[data-close]')) history.close();
  };
  function bidding() {
    const mini=g.mini, mine=mini?g.dec===0:human();
    const points=mini?`<div class="br-points">${B.seats.map(i=>(g.dealer+i)%4).map(p=>`<div>${seats[p]}<strong>${g.points[p]}</strong></div>`).join('')}</div>`:calls();

    const auto=mini && !mine && B.miniBid(g);
    const action=auto?button('begin',1,T.play+' · '+name(auto)+' · '+T.tricks+' '+(6+B.level(auto))):
      `<div class="br-row">${B.range(7).map(i=>button('level',i+1,i+1,i+1===selected,!mine||(i+1)*5<=g.contract)).join('')}</div>
       <div class="br-row">${signs.map((s,i)=>{
         const b=5*selected-4+i;
         return button('bid',b,name(b),false,!mine||!B.legal(g,b));
       }).join('')}</div>${mini?'':`<div class="br-row">${[0,-1,-2].map(b=>button('bid',b,name(b),false,!mine||!B.legal(g,b))).join('')}</div>`}`;
    return `<div class="br-panel"><div>${mini?T.mini:redealt?T.redeal:T.auction}</div>${points}
      ${message(note||(mini?seats[g.dec]+' · '+(mine?T.pick+' · '+T.tricks+' '+(6+selected):T.declarer):mine?T.turn:seats[g.turn]+' …'))}
      ${action}</div>${mini&&mine?'<div>'+seats[2]+'</div>'+hand(2):''}
      <div>${seats[0]} · ${B.hcp(g.hands[0])} ${T.hcp}</div>${hand(0)}`;
  }
  function play() {
    const shown=g.dummy===0?2:g.dummy;
    const counts=pairs.map((pair,i)=>pair+' '+g.taken[i]+(i===(g.dec&1)?'/'+(6+B.level(g.contract)):'')).join(' · ');
    const current=last||g.phase==='end'?g.played.slice(-4):g.trick.length?g.played.slice(-g.trick.length):[];
    const who=p=>seats[p]+(p===g.dummy?' · '+T.dummy:p===g.dec?' · '+T.declarer:'');
    return `<div class="br-strip"><strong>${contract()}</strong><span>${T.tricks} · ${counts}</span></div>
      ${g.mini || g.played.length?`<div>${who(shown)}</div>${hand(shown)}`:'<div class="br-hand"><i class="br-back"></i></div>'}
      <div class="br-trick">${current.map(([p,c])=>`<div class="br-pos${p}">${card(c)}<span>${seats[p]}</span></div>`).join('')}</div>
      ${message(last||g.phase==='end'?seats[g.turn]+' · '+T.tricks+' +1':who(g.turn)+(human()?' · '+(g.trick.length?T.tap:T.leadTip):' …'))}
      <div>${who(0)}</div>${hand(0)}`;
  }
  const original=()=>B.seats.map(p=>g.played.filter(([q])=>q===p).map(([,c])=>c).sort((a,b)=>b-a));
  function end() {
    const {side,lines,sum}=g.result, totals=g.total.slice();
    totals[side]+=sum;
    const result=totals[0]===totals[1]?T.draw:totals[0]>totals[1]?T.won:T.lost;
    const detail=review?original().map((h,p)=>line(seats[p], [3,2,1,0].map(s=>signs[s]+(h.filter(c=>B.suit(c)===s).map(c=>ranks[B.rank(c)]).join('')||'·')).join(' '))).join('')+
      message(best==null?T.computing:best===false?T.timeout:T.best+' · '+best+' / 13'):
      Object.entries(lines).map(([k,v])=>line(T[k],v)).join('')+line(pairs[side],'+'+sum);
    return `<div class="br-panel br-end"><h2>${g.round===3?result:T.handEnd}</h2>
      ${line(T.contract,contract())}${line(T.tricks,g.taken[g.dec&1]+' / '+(6+B.level(g.contract)))}
      <hr>${detail}<hr>${line(pairs[0],totals[0])}${line(pairs[1],totals[1])}
      ${button('review',1,review?T.total:T.show)} ${button('next',1,g.round===3?T.again:T.next,true)}</div>`;
  }
  function draw() {
    const biddingNow=['choose','auction'].includes(g.phase);
    const tabs=`<div class="br-tabs">${button('mode',1,'MiniBridge',g.mini)}${button('mode',0,T.full,!g.mini)}</div>`;
    board.innerHTML=tabs+(biddingNow?bidding():play());
    if (g.phase==='end' && !last) {
      const {side,sum}=g.result;
      $('endb').innerHTML=end();
      const title=$('endb').querySelector('h2');
      $('endh').textContent=title.textContent; title.remove();
      const next=$('endb').querySelector('[data-next]');
      $('endgo').textContent=next.textContent; next.remove();
      $('endgo').onclick=()=>restart(g.mini,true);
      const why=name(g.contract)+'X'.repeat(g.x)+' · '+seats[g.dec]+' · '+T.tricks+' '+g.taken[g.dec&1]+'/'+(6+B.level(g.contract))+' · '+pairs[side]+' +'+sum;
      CardReview.show(T,why,g.round===3 ? $('endh').textContent===T.won : side===0 && sum>0,'',g.round!==3);
    }
    $('scoreline').innerHTML=`<span>${T.dealOf} <b>${g.round+1}/4</b></span><span>${T.vul} <b>${[T.neither,pairs[0],pairs[1],T.both][g.round]}</b></span>`+
      (g.phase==='end'?'':pairs.map((a,i)=>`<span>${a} <b>${g.total[i]}</b> (${g.part[i]})</span>`).join(''));
    $('hint').disabled=last||g.phase==='end'||!human();
    const a=board.querySelector('.br-auction');
    if(a) a.scrollTop=a.scrollHeight;
  }
  function ask(hint=false) {
    if(!worker) worker=new Worker(cfg.worker);
    const id=++seq;
    worker.onmessage=({data})=>{
      if(id!==data.id || seq!==id) return;
      if(data.best!=null) {clearTimeout(timer); best=data.best; draw();}
      else if(hint) board.querySelector(`[data-c="${data.card}"]`)?.classList.add('hint');
      else move(data.card);
    };
    if(g.phase==='end') timer=setTimeout(()=>{
      worker.terminate(); worker=null; best=false; draw();
    },15000);
    worker.postMessage(g.phase==='end'?{id,review:{hands:original(),dec:g.dec,contract:g.contract}}:
      {id,v:B.visible(g),level:hint?3:+$('opt').value});
  }
  function advance() {
    seq++; clearTimeout(timer); note=''; last=false;
    selected=Math.min(7,Math.floor(g.contract/5)+1);
    save(); draw();
    if(g.phase==='auction' && !human()) timer=setTimeout(()=>move(B.hint(g)),delay(550));
    if(g.phase==='play' && !human()) timer=setTimeout(()=>ask(),delay(350));
  }
  function move(value) {
    if(g.phase==='play') {
      B.play(g,value);
      if(!g.trick.length) {
        last=true; seq++; save(); draw(); timer=setTimeout(advance,delay(950)); return;
      }
    } else {
      if(human()) redealt=false;
      B.call(g,value);
      if(!g.mini && !g.calls.length) redealt=true;
    }
    advance();
  }
  function restart(mini,next=false) {
    if(!next && (g.round || g.played.length || g.calls.length) && !(g.phase==='end' && g.round===3) && !confirm(T.sure)) return;
    EndShow.reset(); worker?.terminate(); worker=null; redealt=false; review=false; best=undefined;
    g=next?B.next(g):B.deal(mini); advance();
  }
  $('endb').onclick=board.onclick=e=>{
    const d=e.target.closest('button:not(:disabled)')?.dataset;
    if(!d) return;
    if(d.mode!=null) { if(!!+d.mode!==g.mini) restart(!!+d.mode); }
    else if(d.history) {
      history.innerHTML=calls()+message(T.auction)+button('close',1,T.done);
      history.showModal();
    }
    else if(d.level) {selected=+d.level; note=T.tricks+' · '+(6+selected); draw();}
    else if(d.why) {
      board.querySelector('.hint')?.classList.remove('hint');
      note=explain(g.calls.slice(0,+d.why),g.calls[+d.why]);
      board.querySelector('.br-msg').textContent=note;
    }
    else if(d.review) {review=!review; draw(); if(review && best===undefined) {best=null; ask();}}
    else if(d.next) restart(g.mini,true);
    else if(d.begin) move(B.miniBid(g));
    else if(d.bid || d.c) {Soli.played(); move(+(d.bid||d.c));}
  };
  $('hint').onclick=()=>{
    if(g.phase==='play') {if(!board.querySelector('.hint')) ask(true); return;}
    const b=g.mini?B.miniBid(g):B.hint(g);
    if(b>0) selected=B.level(b);
    note=g.mini?name(b)+' · '+(g.points[0]+g.points[2])+' '+T.hcp+' · '+T.tricks+' '+(6+selected):explain(g.calls,b);
    draw();
    board.querySelector(`[data-bid="${b}"]`)?.classList.add('hint');
  };
  $('new').onclick=()=>restart(g.mini);
  $('opt').onchange=save;
  const sty=$('sty');
  sty.innerHTML=Object.entries({table:['green','blue','wine','night'],back:['red','blue','green','black'],cards:['classic','big']})
    .map(([k,v])=>`<div data-row="${k}">${v.map(x=>`<button class="sw sw-${k}" data-k="${k}" data-v="${x}" aria-label="${k} ${x}"></button>`).join('')}</div>`).join('');
  function paint() {
    Object.assign(document.documentElement.dataset,look);
    deck.layout(90,look.cards==='big');
  }
  sty.onclick=e=>{
    if(e.target===sty) sty.close();
    if(!e.target.dataset.k) return;
    look[e.target.dataset.k]=e.target.dataset.v; paint();
    try { store.setItem('solicards-look',JSON.stringify(look)); } catch {}
  };
  $('style').onclick=()=>sty.showModal();
  deck.dress(); paint(); advance();
})();
