 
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
 
var Climb = (() => {
  let rand = Math.random;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const shuffle = (a) => { for (let i = a.length - 1; i; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const su = (c) => Math.floor(c / 13), rk = (c) => c % 13, J = 52;
  const same = (a, b) => a.length === b.length && a.every((c) => b.includes(c));
  const top = (S) => S.pile.at(-1), active = (S, p) => !S.order.includes(p);

   
  const rank = (c) => c === J ? 13 : (c + 11) % 13, face = (r, s) => s * 13 + (r + 2) % 13;
  const reverse = (S) => S.rev !== S.back;
  const power = (r, rev) => rev && r !== 13 ? 12 - r : r;
  const strength = (S, c) => power(rank(c), reverse(S));
  const has = (m, r) => m.rank <= r && r < m.rank + (m.run ? m.cards.length : 1);
   
   
  function groups(h) {
    const out = [], wild = h.includes(J), masks = new Uint8Array(13);
    for (const c of h) {
      const r = rank(c), suits = c === J ? 0 : 1 << su(c);
      if (c !== J) masks[r] |= suits;
      out.push({ cards: [c], rank: r, suits, run: false, as: -1 });
    }
    for (let r = 0; r < 13; r++) {
      for (let bits = masks[r]; bits; bits = (bits - 1) & masks[r]) {
        const cards = [];
        for (let s = 0; s < 4; s++) if (bits & (1 << s)) cards.push(face(r, s));
        if (cards.length > 1) out.push({ cards, rank: r, suits: bits, run: false, as: -1 });
        if (wild) for (let s = 0; s < 4; s++) if (!(bits & (1 << s))) {
          out.push({ cards: [...cards, J], rank: r, suits: bits | (1 << s), run: false, as: face(r, s) });
        }
      }
    }
    for (let s = 0; s < 4; s++) for (let r = 0; r <= 10; r++) {
      const suits = 1 << s, cards = [];
      let gap = -1;
      for (let k = r; k < 13; k++) {
        if (!(masks[k] & suits)) {
          if (!wild || gap >= 0) break;
          gap = k - r;
        }
        cards.push(face(k, s));
        if (cards.length < 3) continue;
        if (gap < 0) out.push({ cards: cards.slice(), rank: r, suits, run: true, as: -1 });
        if (wild) for (let i = 0; i < cards.length; i++) if (gap < 0 || gap === i) {
          const a = cards.slice(); a[i] = J;
          out.push({ cards: a, rank: r, suits, run: true, as: cards[i] });
        }
      }
    }
    return out;
  }
  function reason(S, m) {
    const b = top(S);
    if (!b) return '';
    if (m.cards.length !== b.cards.length) return 'count';
    if (m.run !== b.run) return 'shape';
    if (S.lock && m.suits && m.suits !== S.lock) return 'locked';
    if (b.rank === 13) return S.o.spade && m.cards[0] === 2 ? '' : 'weak';
    if (m.rank === 13) return '';
    return (reverse(S) ? m.rank < b.rank : m.rank > b.rank) ? '' : 'weak';
  }
  const quad = (S, m) => S.o.revolution && !m.run && m.cards.length === 4;
  const cut = (S, m) => S.o.eight && has(m, 5);
  const lock = (S, m) => S.lock || (S.o.bind && top(S)?.suits === m.suits ? m.suits : 0);
  const foul = (S, m) => S.o.foul && (m.rank === 13 || has(m, S.rev ? 0 : 12) || has(m, 5));
  const tens = (S, m) => S.o.ten && has(m, 7) ? m.run ? 1 : m.cards.length : 0;
  function effects(S, m) {
    const events = S.events, suit = lock(S, m);
    if (top(S)?.rank === 13) events.push('spade');
    if (suit && !S.lock) events.push('bind');
    S.lock = suit;
    if (quad(S, m)) { S.pending = !S.pending; events.push('revolution'); }
    if (S.o.jack && has(m, 8)) { S.back = !S.back; events.push('jack'); }
    if (cut(S, m)) events.push('eight');
    return tens(S, m);
  }
  function clear(S) {
    if (S.pending) S.rev = !S.rev;
    S.pending = S.back = false; S.lock = 0;
  }
  function finish(S, p, m) {
    const last = (q) => { S.order[S.order.lastIndexOf(-1)] = q; };
    if (foul(S, m)) { last(p); S.events.push('foul'); }
    else S.order[S.order.indexOf(-1)] = p;
    const king = S.prev[0];
    if (S.o.fall && king != null && S.order[0] >= 0 && active(S, king)) {
      last(king); S.events.push('fall');
    }
    if (S.order.indexOf(-1) !== S.order.lastIndexOf(-1)) return;
    S.order[S.order.indexOf(-1)] = S.hand.findIndex((_, i) => active(S, i));
    const pts = S.hand.map((_, i) => 3 - S.order.indexOf(i));
    S.totals = S.totals.map((v, i) => v + pts[i]);
    S.result = { pts, winners: S.round < S.o.rounds ? [] : range(4).filter((i) => S.totals[i] === Math.max(...S.totals)) };
  }
  function trade(S, p) {
    const i = S.prev.indexOf(p), n = i === 0 || i === 3 ? 2 : 1;
    const required = i < 2 ? [] : S.hand[p].slice().sort((a, b) => rank(b) - rank(a)).slice(0, n);
    return { n, required, to: S.prev[3 - i] };
  }
  const japan = {
    seats: 4, deck: 53, groups, reason, strength, foul, effects, clear, cut, finish, trade,
    defaults: { rounds: 5, revolution: true, eight: true, spade: true, bind: true, fall: true, jack: false, ten: false, foul: false },
    lead: (S) => S.prev[3] ?? Math.floor(rand() * 4), choose
  };

   
  const value = (c) => 4 * rank(c) + [0,3,1,2][su(c)];
  function southern(h) {
    const out = [], ranks = range(13).map(() => []), pairs = ranks.map(() => []);
    const add = (cards, run, bomb = 0) => {
      const high = cards.at(-1);
      out.push({ cards, rank: rank(high), high: value(high), run, bomb, as: -1 });
    };
    for (const c of h.slice().sort((a,b) => value(a) - value(b))) ranks[rank(c)].push(c);
    for (const [r, row] of ranks.entries()) {
      for (let bits = 1; bits < 1 << row.length; bits++) {
        const cards = row.filter((_, i) => bits & (1 << i));
        add(cards, false, cards.length === 4 ? 2 : 0);
        if (cards.length === 2) pairs[r].push(cards);
      }
    }
     
    function extend(r, cards, double) {
      if (r >= 12) return;
      for (const part of (double ? pairs : ranks)[r]) {
        const a = cards.concat(part), n = a.length / (double ? 2 : 1);
        if (n >= 3) add(a, true, double ? (n === 3 ? 1 : n - 1) : 0);
        extend(r + 1, a, double);
      }
    }
    for (let r = 0; r <= 9; r++) { extend(r, [], false); extend(r, [], true); }
    return out;
  }
  function southReason(S, m) {
    const b = top(S), n = b?.cards.length;
    if (!b) return S.opening != null && !m.cards.includes(S.opening) ? 'opening' : '';
    if (m.bomb && (b.bomb ? m.bomb > b.bomb : b.rank === 12 && m.bomb >= [0,1,2,4][n])) return '';
    if (m.cards.length !== n) return 'count';
    if (m.run !== b.run || m.bomb !== b.bomb) return 'shape';
    return m.high > b.high ? '' : 'weak';
  }
  function instant(h, first) {
    const counts = range(13).map(() => 0);
    for (const c of h) counts[rank(c)]++;
    const pairs = counts.reduce((n, k) => n + (k >> 1), 0);
    if (first) return counts[0] === 4 || (h.includes(2) && counts.slice(0,3).every((n) => n >= 2)) ||
      counts.filter((n) => n >= 3).length >= 3 || (pairs === 6 && counts.includes(3));
    return counts[12] === 4 || pairs === 6 || counts.slice(0,12).every(Boolean) ||
      counts.slice(0,12).map((n) => +(n >= 2)).join('').includes('11111') ||
      h.every((c) => su(c) % 2 === su(h[0]) % 2) || !counts.slice(8,11).some(Boolean);
  }
   
  function stale(h) {
    const twos = h.reduce((n,c) => n + (rank(c) === 12 ? value(c) - 47 : 0), 0);
    const bombs = southern(h).filter((m) => m.bomb).map((m) => m.cards.reduce((v,c) => v | 1 << h.indexOf(c), 0));
    return twos + (bombs.some((a) => bombs.some((b) => !(a & b))) ? 8 : bombs.length ? 4 : 0);
  }
  function settle(S) {
    const n = S.order.length, last = S.order.at(-1);
    const pts = S.hand.map((_, i) => S.instant && i !== S.order[0] ? 0 : n - 1 - S.order.indexOf(i));
    if (S.o.penalty && !S.instant) pts[last] -= stale(S.hand[last]);
    S.totals = S.totals.map((v, i) => v + pts[i]);
    S.result = { pts, winners: S.round < S.o.rounds ? [] : range(n).filter((i) => S.totals[i] === Math.max(...S.totals)) };
  }
  const south = {
    deck: 52, deal: 13, offset: 0, dealer: 0, passOut: true, groups: southern, reason: southReason,
    strength: (_, c) => value(c), choose: southMove, instant,
    defaults: { players: 4, rounds: 5, instant: true, penalty: false },
    lead(S, prev) {
      const first = !prev || prev.instant, n = S.hand.length;
      let p = S.prev[0];
      if (first) {
        S.opening = S.hand.flat().reduce((a,b) => value(a) < value(b) ? a : b);
        p = S.hand.findIndex((h) => h.includes(S.opening));
      }
      if (S.o.instant) {
        const order = range(n).map((i) => (p + i) % n), win = order.find((q) => instant(S.hand[q], first));
        if (win != null) {
          S.instant = true; S.order = [win, ...order.filter((q) => q !== win)];
          S.events.push('instant'); settle(S);
        }
      }
      return p;
    },
    effects(S, m) {
      S.opening = null;
      if (m.bomb && top(S)?.rank === 12 && !top(S).bomb) S.events.push('chop');
      return 0;
    },
    finish(S, p) {
      S.order[S.order.indexOf(-1)] = p;
      if (S.order.indexOf(-1) !== S.order.length - 1) return;
      S.order[S.order.length - 1] = S.hand.findIndex((_, i) => active(S, i));
      settle(S);
    }
  };

  function southMove(S, h, level, variant = true) {
    const all = southern(h), moves = all.filter((m) => !southReason(S, m)), pass = { cards: [] };
    if (!moves.length) return pass;
    if (level === 1) return moves.reduce((a,b) => a.high <= b.high ? a : b);
    const win = moves.find((m) => m.cards.length === h.length);
    if (win) return win;
    const danger = Math.min(...S.sizes.filter(Boolean)), follow = !!top(S);
    let best = pass, score = -Infinity;
    function consider(m, x) { if (x > score) { score = x; best = m; } }
    if (level === 2) {
      for (const m of moves) consider(m, m.cards.length * 22 - m.high);
      return best;
    }
     
    const full = (1 << h.length) - 1, memo = new Map([[0,0]]), byCard = h.map(() => []);
    const known = new Set([...S.seen, ...h]);
    let highest = 51;
    while (highest >= 0 && known.has(face(highest >> 2, [0,2,3,1][highest % 4]))) highest--;
    for (const m of all) {
      m.mask = m.cards.reduce((v,c) => v | 1 << h.indexOf(c), 0);
      m.price = m.bomb ? .04 : 1.5 - m.high * .026 - (m.cards.length > 1 ? .26 : 0);
      byCard[31 - Math.clz32(m.mask)].push(m);
    }
    function left(mask) {
      if (memo.has(mask)) return memo.get(mask);
      let v = Infinity;
      for (const m of byCard[31 - Math.clz32(mask)]) if ((m.mask & mask) === m.mask) v = Math.min(v, m.price + left(mask ^ m.mask));
      memo.set(mask, v); return v;
    }
    const base = left(full);
    if (follow && danger > 2) score = 0;
    for (const m of moves) {
      const n = m.cards.length, rest = full ^ m.mask;
      let x = base - left(rest) + n * .07;
      if (variant) {
        const safe = m.high > highest || n > Math.max(...S.sizes);
        const end = byCard[31 - Math.clz32(rest)].some((b) => b.mask === rest);
        if (!follow) x += n * .28;
        if (follow && n > 1) x += .5;
        if (end) x += safe ? 10 : .9;
        if (follow && (safe || m.bomb)) x += .8;
        if (!follow && m.bomb && !end) x -= 1;
        if (danger === 1 && n === 1) x += m.high * .055 - 2.4;
        if (danger <= 2 && safe) x += .9;
      }
      consider(m, x);
    }
    return best;
  }

  function engine(spec) {
    const next = (S, p) => (p + 1) % S.hand.length;
    function start(o = {}, prev) {
      const options = { ...spec.defaults, ...o }, seats = range(options.players ?? spec.seats);
      const S = { o: options, round: (prev?.round || 0) + 1, prev: prev?.order || [],
        totals: prev?.totals || seats.map(() => 0), order: seats.map(() => -1), hand: seats.map(() => []),
        rev: false, pile: [], seen: [], passed: [], events: [], give: [], turns: 0, phase: prev && spec.trade ? 'trade' : 'play' };
      spec.clear?.(S);
      const dealer = S.prev[spec.dealer ?? S.prev.length - 1] ?? Math.floor(rand() * seats.length);
      const pack = shuffle(range(spec.deck)), first = dealer + (spec.offset ?? 1);
      pack.slice(0, spec.deal ? spec.deal * seats.length : pack.length).forEach((c, i) => S.hand[(first + i) % seats.length].push(c));
      S.lead = spec.lead(S, prev); S.turn = S.phase === 'trade' ? 0 : S.lead;
      return S;
    }
    const legal = (S) => S.result || S.phase !== 'play' ? [] : spec.groups(S.hand[S.turn]).filter((m) => !spec.reason(S, m));
    function exchange(S, cards) {
      const p = S.turn, { n, required } = spec.trade(S, p);
      if (cards.length !== n || (required.length && !same(cards, required))) return false;
      S.give[p] = cards.slice(); S.turn = next(S, p);
      if (!S.turn) {
        S.hand = S.hand.map((h, i) => h.filter((c) => !S.give[i].includes(c)).concat(S.give[spec.trade(S, i).to]));
        S.phase = 'play'; S.turn = S.lead;
      }
      return true;
    }
    function advance(S, p, clear) {
       
      let q = next(S, p);
      while ((!active(S, q) || (spec.passOut && S.passed.includes(q))) && q !== top(S).p) q = next(S, q);
      if (clear || q === top(S).p) {
        q = top(S).p; S.pile = []; S.passed = []; spec.clear?.(S);
        while (!active(S, q)) q = next(S, q);
      }
      S.turn = q;
    }
    function play(S, a) {
      const p = S.turn, h = S.hand[p], { cards } = a;
      if (S.result || !Array.isArray(cards) || new Set(cards).size !== cards.length || !cards.every((c) => h.includes(c))) return false;
      if (S.phase === 'trade') return exchange(S, cards);
      if (S.phase === 'discard') {
        if (cards.length > S.limit) return false;
        S.phase = 'play'; S.hand[p] = h.filter((c) => !cards.includes(c));
      } else if (!cards.length) {
        if (!top(S)) return false;
        S.events = []; S.passed.push(p); advance(S, p, false); S.turns++; return true;
      } else {
        const m = legal(S).find((x) => same(x.cards, cards) && x.as === (a.as ?? -1));
        if (!m) return false;
        S.events = []; if (!spec.passOut) S.passed = []; S.turns++;
        S.limit = spec.effects(S, m); S.pile.push({ ...m, p }); S.seen.push(...cards);
        S.hand[p] = h.filter((c) => !cards.includes(c));
        if (S.limit && S.hand[p].length) { S.phase = 'discard'; return true; }
      }
      if (!S.hand[p].length) spec.finish(S, p, top(S));
      if (!S.result) advance(S, p, spec.cut?.(S, top(S)));
      return true;
    }
     
    function computer(S, level, variant) {
      const p = S.turn, { o, rev, back, pending, lock, pile, seen, phase, limit } = S;
      const sizes = S.hand.map((_, i) => i === p || !active(S, i) ? 0 : S.hand[i].length);
      return spec.choose({ o, rev, back, pending, lock, pile, seen, phase, limit, sizes, opening: S.opening,
        trade: phase === 'trade' ? spec.trade(S, p) : null }, S.hand[p].slice(), level, variant);
    }
    return { spec, start, legal, play, choose: computer };
  }

   
   
  function counter(S, h) {
    const unseen = new Set(range(53)), max = Math.max(...S.sizes);
    for (const c of [...S.seen, ...h]) unseen.delete(c);
    return (m) => {
      const n = m.cards.length;
      if (n > max || cut(S, m)) return true;
      const suits = lock(S, m), joker = Number(unseen.has(J));
      if (m.rank === 13) return !(S.o.spade && unseen.has(2) && (!suits || suits === 1));
      if (n === 1 && joker) return false;
      const step = reverse(S) !== (S.o.jack && has(m, 8)) ? -1 : 1;
      for (let r = m.rank + step; r >= 0 && r <= (m.run ? 13 - n : 12); r += step) {
        let count = joker;
        for (let s = 0; s < 4; s++) if (!suits || suits & (1 << s)) {
          if (m.run) {
            count = joker;
            for (let k = r; k < r + n; k++) if (unseen.has(face(k, s))) count++;
          } else if (unseen.has(face(r, s))) count++;
          if (count >= n) return false;
        }
      }
      return true;
    };
  }
  function choose(S, h, level, variant = true) {
    const all = groups(h), together = new Set();
    if (level === 2 || S.phase !== 'play') for (const m of all) {
      if (m.as < 0 && m.cards.length > 1) for (const c of m.cards) together.add(c);
    }
    const value = (c) => strength(S, c) + (level > 1 && together.has(c) ? 5 : 0) +
      (level === 3 && ((S.o.eight && rank(c) === 5) || (S.o.ten && rank(c) === 7)) ? 10 : 0);
    if (S.phase !== 'play') {
      if (S.trade?.required.length) return { cards: S.trade.required };
      return { cards: h.sort((a, b) => value(a) - value(b)).slice(0, S.trade?.n ?? S.limit) };
    }
    const moves = all.filter((m) => !reason(S, m)), pass = { cards: [] };
    if (!moves.length) return pass;
    const rev = reverse(S), cost = (m) => power(m.rank, rev);
    if (level === 1) return moves.reduce((a, b) => cost(a) <= cost(b) ? a : b);
    const win = moves.find((m) => m.cards.length === h.length && !foul(S, m));
    if (win) return win;
    const follow = !!top(S), danger = Math.min(...S.sizes.filter(Boolean)) <= 2;
    let best = pass, score = follow && !danger ? 0 : -Infinity;
    function consider(m, x) { if (x > score) { score = x; best = m; } }
    if (level === 2) {
      for (const m of moves) {
        const n = m.cards.length;
        let x = 12 - cost(m) + (n - 1) * 7 - (m.as >= 0 ? 11 : 0);
        if (n === 1 && together.has(m.cards[0])) x -= 9;
        if (n === h.length) x -= 100;
        consider(m, x);
      }
      return best;
    }
     
     
    const full = (1 << h.length) - 1, byCard = h.map(() => []), memo = [new Map(), new Map()], safe = counter(S, h);
    for (const m of all) {
      m.mask = m.cards.reduce((v, c) => v | (1 << h.indexOf(c)), 0);
      byCard[31 - Math.clz32(m.mask)].push(m);
    }
    function left(mask, flip) {
      if (!mask) return 0;
      const cache = memo[+flip];
      if (cache.has(mask)) return cache.get(mask);
      let v = Infinity;
      for (const m of byCard[31 - Math.clz32(mask)]) if ((mask & m.mask) === m.mask) {
        const r = power(m.rank, flip);
        const price = cut(S, m) ? .06 : m.rank === 13 ? 0 : 1.45 - r * .105 - (m.cards.length > 1 ? .24 : 0);
        v = Math.min(v, price + left(mask ^ m.mask, flip));
      }
      cache.set(mask, v); return v;
    }
    const base = left(full, S.rev);
    for (const m of moves) {
      const n = m.cards.length, rest = full ^ m.mask, flip = (S.rev !== S.pending) !== quad(S, m);
      const master = safe(m), drop = tens(S, m);
      let x = base - left(rest, flip) + drop * .95 + n * .07;
      if (master) x += follow ? .78 : .12;
      if (follow && !master && !danger) x -= .28;
      if (!rest) x -= 100;
      if (variant && rest) {
         
         
        const end = byCard[31 - Math.clz32(rest)].filter((b) => b.mask === rest);
        if (end.length) {
          if (end.every((b) => foul({ o: S.o, rev: flip }, b))) x -= 4;
          else x += master ? 10 : .5;
        }
        if (m.cards.includes(J) && h.length > 4) x -= .45;
        if (!follow && !danger && n === 1 && (master || cost(m) >= 11)) x -= .6;
        if (danger && master) x += .8;
      }
      consider(m, x);
    }
    return best;
  }
  return { daifugo: engine(japan), tienlen: engine(south), random: (f) => { rand = f; }, su, rk, top, same };
})();
if (typeof module !== 'undefined') module.exports = Climb;
 
(() => {
  const localStorage = Soli.store;
  const $ = (id) => document.getElementById(id), cfg = JSON.parse($('cfg').textContent), G = cfg.game, T = cfg.t;
  const R = Climb[G], { spec } = R, { rk, su, top, same } = Climb, pack = cfg.decks[0];
  const board = $('board'), KEY = 'solicards-' + G, RKEY = KEY + '-rules', OPTS = cfg.options;
  const read = (key, def) => { try { return JSON.parse(localStorage.getItem(key)) ?? def; } catch { return def; } };
  const write = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch {   } };
  const rules = { ...spec.defaults, ...read(RKEY, {}) }, labels = Object.fromEntries(OPTS.map((o) => [o.id, o.label]));
  const suit = ['♠︎','♥︎','♣︎','♦︎'], ranks = ['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
  const label = (c) => c === 52 ? pack.joker : pack.order === 'rs' ? pack.ranks[rk(c)] + pack.join + pack.suits[su(c)] : pack.suits[su(c)] + pack.join + pack.ranks[rk(c)];
  let S, size, cleared, pause, level = read(KEY + '-opt', 2), picked = [], moves = [], receipt = false, timer, flash, hint;
  const save = () => write(KEY, { S, receipt });
  const mine = () => !S.result && (receipt || S.turn === 0);
  const phase = () => receipt ? 'begin' : S.phase;
  const place = (i) => i === S.hand.length - 1 ? T.places.at(-1) : T.places[i];
  const standing = (p) => S.instant ? p === S.order[0] ? T.instant : T.tied : place(S.order.indexOf(p));
  const jp = document.documentElement.lang === 'ja', comma = jp ? '、' : ', ';
  const previous = (p) => spec.trade ? place(S.prev.indexOf(p)) || '' : '';
  const opening = () => T.opening.replace('{}', label(S.opening));
  const say = (text) => { $('message').textContent = text; };
  const selected = () => moves.filter((m) => same(picked, m.cards));
  document.documentElement.style.setProperty('--back', 'url(' + pack.back + ')');
  board.innerHTML = '<div id="seats"></div><div id="state"></div><div id="pile"></div><div id="message" aria-live="polite"></div><div id="actions"><button id="submit" class="act"></button><button id="pass"></button></div><div id="hand"></div><div id="event" role="status"></div><dialog class="rules declare" id="declare"></dialog>';
  $('end').classList.add('climbEnd');
  function card(c, extra = '', as = -1) {
    const v = as < 0 ? c : as, s = su(v), r = rk(v);
    const corner = v === 52 ? '' : '<b>' + ranks[r] + '</b><u>' + suit[s] + '</u><em>' + suit[s] + '</em>';
    return `<span class="card up ${extra}${s % 2 ? ' red' : ''}${v === 52 ? ' joker' : as >= 0 ? ' wild' : ''}" aria-label="${label(c)}${as < 0 ? '' : '（' + label(as) + '）'}"><i class="face" style="--s:${s};--r:${r}">${corner}</i></span>`;
  }
  function seats() {
    $('seats').innerHTML = S.hand.slice(1).map((h, i) => {
      const p = i + 1, n = h.length, out = S.order.includes(p), active = !receipt && !S.result && S.phase !== 'trade' && p === S.turn;
      const status = out ? standing(p) : n + T.cards;
      const note = (cleared?.passed || S.passed).includes(p) ? '<b>' + T.pass + '</b>' : '';
      const backs = out ? '' : h.map(() => '<span class="card"><i class="back"></i></span>').join('');
      return `<div><div class="backs" style="--n:${Math.max(1, n - 1)}">${backs}</div><span class="tag${active ? ' on' : ''}">${T.names[p]}　${status}</span><small>${previous(p)} ${note}</small></div>`;
    }).join('');
    const marks = suit.filter((s, i) => S.lock & (1 << i)).join('');
    $('state').textContent = [S.rev && labels.revolution, S.pending && (S.rev ? T.reset : T.pending),
      S.back && labels.jack, marks && T.bind + ' ' + marks].filter(Boolean).join('　');
    $('scoreline').innerHTML = '<span>' + T.round.replace('{}', S.round) + (jp ? ' ／ ' : '/') + S.o.rounds + '</span>' +
      S.totals.map((v, i) => '<span>' + T.names[i] + ' <b>' + v + '</b></span>').join('');
  }
  function drawPile() {
    const area = $('pile'), w = board.clientWidth - 16;
    if (receipt) {
      const row = (title, cards) => '<div><small>' + title + '</small><div class="group">' + cards.map((c) => card(c)).join('') + '</div></div>';
      area.innerHTML = row(T.gave, S.give[0]) + row(T.got, S.give[spec.trade(S, 0).to]); return;
    }
    if (!S.pile.length && !cleared) {
      area.innerHTML = S.phase === 'trade' ? '<strong>' + previous(0) + '　' + T.trade + '</strong>' : '<span class="slot"></span>'; return;
    }
     
    const pile = cleared?.pile || S.pile, n = pile.at(-1).cards.length, cw = parseFloat(board.style.getPropertyValue('--cw'));
    const change = pile.length > 1 && pile.at(-2).cards.length !== n;
    const reserve = change ? Math.min(w * .24, cw * .55 * pile.at(-2).cards.length) : 0;
    const step = Math.min(cw + 4, (w - cw - reserve) / Math.max(1, n - 1)), width = cw + (n - 1) * step;
    const history = change ? pile.slice(-2) : pile.slice(-(1 + Math.min(7, Math.floor((w - width) / (cw * .46 * n)))));
    const offset = change ? reserve : Math.min(width - cw * .44, (w - width) / Math.max(1, history.length - 1));
    area.innerHTML = history.map((m, i) => {
      const old = i < history.length - 1;
      const cards = m.cards.map((c) => card(c, '', c === 52 ? m.as : -1)).join('');
      const spread = old ? Math.min(step, offset / m.cards.length) : step;
      const overlap = old ? offset - (cw + (m.cards.length - 1) * spread) : 0;
      return `<div class="group${spread < cw * .88 && m.cards.length > 1 ? ' tight' : ''}" style="--spread:${spread}px;--offset:${overlap}px;--depth:${history.length - 1 - i}">${cards}</div>`;
    }).join('');
  }
  function hand() {
    const h = S.hand[0].slice().sort((a, b) => spec.strength(S, a) - spec.strength(S, b) || a - b);
    const w = board.clientWidth, count = w < 660 && h.length > Math.floor(w / 44) ? Math.ceil(h.length / 2) : h.length;
    const rows = count < h.length ? 2 : 1, cw = Math.min(w < 660 ? 60 : size, Math.floor((w - 12) / Math.max(count, 1)) - 4);
    const width = Math.max(44, cw), gap = Math.min(5, (w - 10 - count * width) / Math.max(1, count - 1));
    const area = $('hand'), legal = new Set(moves.flatMap((m) => m.cards));
    board.style.setProperty('--height', (rows * (width * pack.ratio + 17) + 6) + 'px');
    area.style.cssText = `--cw:${width}px;--ch:${width * pack.ratio}px;--gap:${gap}px`;
    area.innerHTML = h.map((c, i) => {
      const sel = picked.includes(c), dim = mine() && S.phase === 'play' && !receipt && !legal.has(c);
      return (i % count ? '' : '<div>') + `<button data-id="${c}" aria-label="${label(c)}" aria-pressed="${sel}"${!mine() || receipt ? ' disabled' : ''}>${card(c, sel ? 'sel' : dim ? 'no' : '')}</button>` +
        ((i + 1) % count && i < h.length - 1 ? '' : '</div>');
    }).join('');
  }
  function explain() {
    if (receipt) return previous(0) + '　' + T.round.replace('{}', S.round);
    if (!mine()) return S.order.includes(0) ? standing(0) : spec.passOut && S.passed.includes(0) ? T.pass : '';
    if (S.phase === 'trade') {
      const { required, n } = spec.trade(S, 0);
      return (required.length ? T.auto : T.give).replace('{}', n);
    }
    if (S.phase === 'discard') return T.limit.replace('{}', S.limit);
    if (hint && !picked.length) return T.pass;
    if (!picked.length) return S.opening != null ? opening() : !top(S) ? T.lead : moves.length ? T.select : T.none;
    const options = selected();
    if (options.length) return options.every((m) => picked.length === S.hand[0].length && spec.foul?.(S, m)) ? T.penalty :
      hint?.as >= 0 ? T.joker + '（' + label(hint.as) + '）' : T.turn;
    if (S.opening != null && !picked.includes(S.opening)) return opening();
    if (spec.passOut && moves.some((m) => picked.every((c) => m.cards.includes(c)))) return T.select;
    if (top(S) && picked.length !== top(S).cards.length) return T.count;
    const m = spec.groups(picked).find((x) => x.cards.length === picked.length);
    return m ? T[spec.reason(S, m)] : T.invalid;
  }
  const players = CardReview.seats(cfg,4,render);
  function render() {
    if (S.closing) cleared=S.closing;
    players.resize(S.hand.length);
    T.names = players.names;
    const w = board.clientWidth, room = Soli.height() - board.getBoundingClientRect().top - scrollY - 68;
    size = Math.max(54, Math.min(90, Math.floor((room - 287) / (2 * pack.ratio))));
    const cw = Math.min(w < 660 ? 75 : size, Math.floor(w * .17));
    board.style.setProperty('--cw', cw + 'px'); board.style.setProperty('--ch', cw * pack.ratio + 'px');
    board.style.height = room + 'px';
    board.classList.toggle('jumbo', w < 900 || look.cards === 'big');
    board.dataset.turn = mine() ? 'me' : ''; board.dataset.phase = phase();
    moves = mine() && !receipt ? R.legal(S) : [];
    seats(); drawPile(); hand();
    const play = phase() === 'play', discard = phase() === 'discard';
    $('submit').textContent = T[phase()]; $('submit').disabled = !mine() || (play ? !selected().length : discard ? !picked.length : !receipt && picked.length !== spec.trade(S, 0).n);
    $('pass').hidden = !discard && !play; $('pass').disabled = !mine() || (play && !top(S));
    $('pass').textContent = discard ? T.skip : T.pass;
    $('pass').classList.toggle('suggest', !!hint && !picked.length);
    $('hint').disabled = !mine() || receipt;
    say(explain());
  }
  $('hand').onclick = (ev) => {
    const b = ev.target.closest('button');
    if (!b || !mine() || receipt) return;
    const c = +b.dataset.id, trade = S.phase === 'trade' && spec.trade(S, 0);
    if (trade.required?.length) return say(explain());
    hint = null;
    if (picked.includes(c)) picked = picked.filter((x) => x !== c);
    else if (S.phase === 'play') {
      const choices = moves.filter((m) => m.cards.includes(c));
      if (!choices.length) {
        if (S.opening != null) return say(opening());
        const possible = spec.groups(S.hand[0]).filter((m) => m.cards.includes(c)).map((m) => spec.reason(S, m));
        return say(T[['locked','weak','shape','count'].find((s) => possible.includes(s)) || 'invalid']);
      }
      if (picked.length && !choices.some((m) => picked.every((x) => m.cards.includes(x)))) {
        if (!top(S)) return say(T.invalid);
        picked = [];
      }
      picked.push(c);
      if (choices.every((m) => same(m.cards, choices[0].cards))) picked = choices[0].cards.slice();
    } else {
      if (picked.length >= (trade.n || S.limit)) picked.shift();
      picked.push(c);
    }
    render(); $('hand').querySelector('[data-id="' + c + '"]').focus({ preventScroll: true });
  };
  $('hint').onclick = () => { hint = R.choose(S, 3); picked = hint.cards.slice(); render(); };
  $('pass').onclick = () => move({ cards: [] });
  $('submit').onclick = () => {
    if (receipt) { receipt = false; return update(); }
    if (S.phase !== 'play') return move({ cards: picked });
    const choices = selected();
    if (choices.length === 1) return move(choices[0]);
    const d = $('declare');
    d.innerHTML = '<p>' + T.as + '</p>' + choices.map((m, i) => `<button data-n="${i}" data-as="${m.as}">${label(m.as)}</button>`).join('') + '<button>' + T.cancel + '</button>';
    d.onclick = (ev) => {
      if (!ev.target.matches('button')) return;
      d.close(); if (ev.target.dataset.n != null) move(choices[+ev.target.dataset.n]);
    };
    d.showModal();
  };
  function announce(events) {
    clearTimeout(flash);
    $('event').textContent = events.map((k) => T[k] || labels[k]).join('　');
    flash = setTimeout(() => { $('event').textContent = ''; }, 1050);
  }
  function move(a) {
    const human = mine(), before = S.phase, pile = S.pile, passed = S.passed;
    clearTimeout(pause); cleared = null;
    if (!R.play(S, a)) return say(T.invalid);
    if (human) Soli.played();
     
     
    if (pile.length && !S.pile.length) {
      cleared = { pile, passed: a.cards.length ? [] : passed };
      if (S.result) S.closing = cleared;
      else pause = setTimeout(() => { cleared = null; seats(); drawPile(); }, S.events.length ? 850 : 380);
    }
    if (before === 'trade') {
      while (S.phase === 'trade') R.play(S, R.choose(S, level));
      receipt = true;
    }
    if (before !== 'discard' || S.events.includes('fall')) announce(S.events);
    update();
  }
  function update() {
    clearTimeout(timer); picked = []; hint = null;
    if (S.phase === 'trade') picked = spec.trade(S, 0).required;
    save(); render();
    if (S.result) timer = setTimeout(finish, S.events.length ? 800 : 360);
    else if (!mine()) timer = Computer.schedule(() => move(R.choose(S, level)), S.events.includes('chop') ? 970 : S.order.includes(0) ? 105 : S.events.length ? 970 : S.passed.length ? 400 : 620);
  }
  function deal(fresh) {
    EndShow.reset(); Computer.reset();
    clearTimeout(pause); cleared = null; receipt = false; S = fresh ? R.start(rules) : R.start(S.o, S); announce(S.events); update();
  }
  function finish() {
    const { pts, winners } = S.result, over = !!winners.length, end = $('end');

    $('endh').textContent = over ? T.winner.replace('{}', winners.map((p) => T.names[p]).join(comma)) : T.result.replace('{}', S.round);
    $('endb').innerHTML = '<table><thead><tr>' + [T.place,T.name,T.points,T.total].map((v) => '<th>' + v + '</th>').join('') +
      '</tr></thead><tbody>' + S.order.map((p) => `<tr class="${p ? '' : 'you'}"><th>${standing(p)}</th><th>${T.names[p]}</th><td>${pts[p]}</td><td>${S.totals[p]}</td></tr>`).join('') + '</tbody></table>';
    $('endgo').textContent = over ? T.again : T.next;
    $('endgo').onclick = () => { end.hidden = true; board.closest('.desk').inert = false; deal(over); };
    const first = S.order[0];
    const why = T.names[first]+' · '+standing(first)+' · '+T.points+' '+pts[first];
    const evidence = CardReview.rows(S.hand,T.names,c=>c===52 ? pack.joker : CardReview.mini(rk(c),su(c),label(c)));
    $('endb').innerHTML += evidence;
    CardReview.show(T,why,over?winners.length===1 && winners[0]===0:first===0,evidence,!over);
  }
  $('new').onclick = () => { if ((!S.turns && !S.prev.length) || confirm(T.sure)) deal(true); };
  $('opt').value = level;
  $('opt').onchange = () => { level = +$('opt').value; write(KEY + '-opt', level); };
  const panel = $('rulesBox');
  $('rules').onclick = () => {
    panel.innerHTML = '<h2>' + T.rules + '</h2>' + OPTS.map((o, i) => {
      const name = '<span>' + o.label + '<small>' + o.note + '</small></span>';
      const input = o.values ? name + `<select data-o="${o.id}">` + o.values.map((v, i) => `<option value="${v}"${rules[o.id] === v ? ' selected' : ''}>${o.names[i]}</option>`).join('') + '</select>' :
        `<input type="checkbox" data-o="${o.id}"${rules[o.id] ? ' checked' : ''}>` + name;
      return '<label class="opt">' + input + '</label>' + (o.values && !OPTS[i + 1]?.values ? '<h2>' + T.local + '</h2>' : '');
    }).join('') + '<p class="note">' + T.rulesNote + '</p><button class="done">' + T.done + '</button>';
    panel.showModal();
  };
  panel.onclick = (e) => { if (e.target === panel || e.target.closest('.done')) panel.close(); };
  panel.onchange = ({ target: b }) => { rules[b.dataset.o] = b.type === 'checkbox' ? b.checked : +b.value; write(RKEY, rules); };
  const root = document.documentElement, look = { table: 'green', back: 'red', cards: 'classic' }; try { Object.assign(look, JSON.parse(localStorage.getItem('solicards-look') || '{}')); } catch {   }
  const paint = () => { for (const k in look) root.dataset[k] = look[k]; }; paint();
  const sty = $('sty');
  $('style').setAttribute('aria-label', T.style);
  sty.innerHTML = Object.entries({ table: ['green', 'blue', 'wine', 'night'], back: ['red', 'blue', 'green', 'black'], cards: ['classic', 'big'] }).map(([k, v]) => `<div data-row="${k}">${v.map((x) => `<button type="button" class="sw sw-${k}" data-k="${k}" data-v="${x}" aria-label="${T.styles[k]}${comma}${T.styles[x]}"></button>`).join('')}</div>`).join('');
  sty.onclick = (ev) => { const b = ev.target.closest('button'); if (!b) { if (ev.target === sty) sty.close(); return; } look[b.dataset.k] = b.dataset.v; try { localStorage.setItem('solicards-look', JSON.stringify(look)); } catch {   } paint(); render(); };
  $('style').onclick = () => sty.showModal();
  addEventListener('resize', render);
  const saved = read(KEY);
  if (saved?.S) { ({ S, receipt } = saved); update(); } else deal(true);
})();
