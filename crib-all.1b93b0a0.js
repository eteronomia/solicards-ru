 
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
 
var Crib = (() => {
  const rk = (c) => c % 13, su = (c) => Math.floor(c / 13), pip = (c) => Math.min(10, rk(c) + 1);
  const deck = Array.from({ length: 52 }, (_, i) => i), sort = (h) => h.sort((a,b) => rk(a) - rk(b) || a - b);
  let rand = Math.random;
  function shuffle() {
    const d = deck.slice();
    for (let i = 51; i; i--) { const j = Math.floor(rand() * (i + 1)); [d[i],d[j]] = [d[j],d[i]]; }
    return d;
  }

   
  function show(h, starter, crib = false) {
    const a = starter == null ? h : [...h, starter], steps = [];
    let total = 0;
    const add = (kind, cards, n) => steps.push({ kind, cards, n, total: total += n });
    const sums = [0], runs = [], pairs = [], fifteens = [];
    let longest = 3;
    for (let m = 1; m < 1 << a.length; m++) {
      const i = 31 - Math.clz32(m), rest = m ^ (1 << i);
      sums[m] = sums[rest] + pip(a[i]);
      const cards = a.filter((_, j) => m & (1 << j)), n = cards.length;
      if (sums[m] === 15) fifteens.push(cards);
      if (n === 2 && rk(cards[0]) === rk(cards[1])) pairs.push(cards);
      if (n < longest) continue;
      const r = cards.map(rk);
      if (new Set(r).size === n && Math.max(...r) - Math.min(...r) === n - 1) {
        if (n > longest) { runs.length = 0; longest = n; }
        runs.push(cards);
      }
    }
    for (const f of fifteens.sort((x,y) => x.length - y.length)) add('fifteen', f, 2);
    for (const p of pairs) add('pair', p, 2);
    for (const r of runs) add('run', r, r.length);
    if (h.every((c) => su(c) === su(h[0]))) {
      if (starter != null && su(starter) === su(h[0])) add('flush', a, 5);
      else if (!crib) add('flush', h, 4);
    }
    const jack = h.find((c) => rk(c) === 10 && su(c) === su(starter));
    if (jack != null) add('nobs', [jack,starter], 1);
    return { steps, total };
  }

   
  const cache = new Uint8Array(13 ** 5), freq = new Uint8Array(13), sums = new Uint8Array(32);
  function ranks(a,b,c,d,e) {
    const key = (((a * 13 + b) * 13 + c) * 13 + d) * 13 + e;
    if (cache[key]) return cache[key] - 1;
    let n = 0, size = 1, len = 0, copies = 1;
    for (const r of [a,b,c,d,e]) {
      n += 2 * freq[r]++;
      for (let i = 0; i < size; i++) if ((sums[size+i] = sums[i] + Math.min(10,r+1)) === 15) n += 2;
      size *= 2;
    }
    for (const f of freq) {
      if (f) { len++; copies *= f; }
      else { if (len >= 3) n += len * copies; len = 0; copies = 1; }
    }
    freq.fill(0);
    if (len >= 3) n += len * copies;
    cache[key] = n + 1;
    return n;
  }
  function score(h, s, crib = false) {
    const [a,b,c,d] = h, suit = su(s);
    let n = ranks(rk(a),rk(b),rk(c),rk(d),rk(s));
    if (su(a) === su(b) && su(a) === su(c) && su(a) === su(d)) n += suit === su(a) ? 5 : crib ? 0 : 4;
    return n + h.includes(13 * suit + 10);
  }

   
  function combination(pile, c) {
    const r = rk(c);
    let hi = r, lo = r, seen = 1 << r, run = 0, n = 1;
    for (let i = pile.length - 1; i >= 0; i--) {
      const k = rk(pile[i]);
      if (n === 1 && k === r) {
        while (i >= 0 && rk(pile[i--]) === r) n++;
        return n * (n - 1);
      }
      if (seen & (1 << k)) break;
      seen |= 1 << k; hi = Math.max(hi,k); lo = Math.min(lo,k);
      if (++n >= 3 && hi - lo === n - 1) run = n;
    }
    return run;
  }
  const bonus = (n) => n === 15 || n === 31 ? 2 : 0;
  const fits = (h, count) => h.some((c) => pip(c) + count <= 31);
  const defaults = { target: 121, manual: 0 };
  function start(o = {}) {
    const S = { o: { ...defaults, ...o }, scores: [0,0], pegs: [[-1,0],[-1,0]], cuts: [], round: 0 };
    do { S.cut = shuffle().slice(0,2); S.cuts.push(S.cut); } while (pip(S.cut[0]) === pip(S.cut[1]));
    S.dealer = +(pip(S.cut[0]) > pip(S.cut[1]));
    deal(S); return S;
  }
  function deal(S) {
    if (S.round++) S.dealer = 1 - S.dealer;
    Object.assign(S, { phase: 'throw', turn: 0, hand: [[],[]], discard: [[],[]], starter: null,
      ledger: [], history: [], count: 0, pile: [], events: [], go: null, index: 0, claim: null });
    const d = shuffle();
    for (let i = 0; i < 12; i++) S.hand[(1 - S.dealer + i) % 2].push(d.pop());
    S.hand.forEach(sort);
     
    S.stock = d[Math.floor(rand() * (d.length - 4)) + 1];
  }
  function award(S, p, n, kind) {
    if (!n || S.result) return;
    const samePlay = S.events.at(-1)?.p === p;
    S.events.push({ p, n, kind });
    (S.ledger ||= []).push({p,n,kind});
    S.scores[p] = Math.min(S.o.target, S.scores[p] + n);
    S.pegs[p][+(S.pegs[p][0] > S.pegs[p][1]) ^ +samePlay] = S.scores[p];
    if (S.scores[p] === S.o.target) S.result = { winner: p, skunk: S.o.target - S.scores[1-p] > 30 };
  }
  function discard(S, cards) {
    const p = S.turn, h = S.hand[p];
    if (!Array.isArray(cards) || cards.length !== 2 || cards[0] === cards[1] || !cards.every((c) => h.includes(c))) return false;
    S.discard[p] = cards.slice(); S.hand[p] = h.filter((c) => !cards.includes(c));
    if (!p) { S.turn = 1; return true; }
    S.starter = S.stock; delete S.stock;
    S.phase = 'play'; S.turn = 1 - S.dealer;
    if (rk(S.starter) === 10) award(S,S.dealer,2,'heels');
    return true;
  }
  function peg(S, c) {
    const p = S.turn, q = 1-p, h = S.hand[p], i = h.indexOf(c);
    if (i < 0 || S.count + pip(c) > 31) return false;
    h.splice(i,1); S.events = []; S.go = null;
    const extra = combination(S.pile,c), same = S.pile.length && rk(S.pile.at(-1)) === rk(c);
    S.pile.push(c); S.count += pip(c); S.history.push({ p, c });
    const other = fits(S.hand[q],S.count), close = !other && !fits(h,S.count);
    if (!other && S.hand[q].length && S.count < 31) S.go = q;
    if (extra) award(S,p,extra,same ? ({2:'pair',6:'royal',12:'quad'})[extra] : 'run');
    award(S,p,bonus(S.count),S.count === 15 ? 'fifteen' : 'thirty');
    if (!S.result && close && S.count < 31) award(S,p,1,'last');
    S.turn = other ? q : p;
    if (close && !S.result) S.phase = 'reset';
    return true;
  }
  function reset(S) {
    S.pile = []; S.count = 0; S.go = null; S.events = [];
    if (!S.hand[0].length && !S.hand[1].length) { S.phase = 'show'; S.turn = 1 - S.dealer; }
    else { S.phase = 'play'; if (S.hand[1-S.turn].length) S.turn = 1-S.turn; }
    return true;
  }
  const held = (S,p) => S.history.filter((x) => x.p === p).map((x) => x.c);
  function reveal(S) {
    const crib = S.index === 2, cards = sort(crib ? S.discard.flat() : held(S,S.turn));
    return { crib, cards, ...show(cards,S.starter,crib) };
  }
  function count(S, claim) {
    const { total, crib } = reveal(S), manual = !S.turn && S.o.manual;
    if (manual && (!Number.isInteger(claim) || claim < 0 || claim > total)) return false;
    S.claim = manual ? claim : total;
    S.events = []; award(S,S.turn,S.claim,crib ? 'crib' : 'hand');
    if (manual) award(S,1,total-claim,'muggins');
    S.phase = 'shown'; return true;
  }
  function play(S,a) {
    if (S.result) return false;
    switch (S.phase) {
      case 'throw': return discard(S,a);
      case 'play': return peg(S,a);
      case 'reset': return reset(S);
      case 'show': return count(S,a);
      case 'shown':
        if (++S.index === 3) deal(S);
        else { S.turn = S.dealer; S.phase = 'show'; S.events = []; S.claim = null; }
        return true;
    }
  }

   
   
   
  function cribValues(six) {
    const unknown = deck.filter((c) => !six.includes(c)), f = Array(13).fill(0), suits = [0,0,0,0];
    for (const c of unknown) { f[rk(c)]++; suits[su(c)]++; }
    const triples = new Uint16Array(455*4);
    let size = 0;
    for (let i = 0; i < 13; i++) for (let j = i; j < 13; j++) for (let k = j; k < 13; k++) {
      const ways = f[i] * (f[j] - (j === i)) * (f[k] - (k === j) - (k === i)) / (i === k ? 6 : i === j || j === k ? 2 : 1);
      if (ways) { triples[size++] = i; triples[size++] = j; triples[size++] = k; triples[size++] = ways; }
    }
    const nobs = suits.reduce((n,v,s) => n + (unknown.includes(13*s+10) ? 2*(v-1)/(46*45) : 0),0);
    function value(a,b) {
      let n = 0;
      for (let t = 0; t < size; t += 4) n += triples[t+3] * ranks(rk(a),rk(b),triples[t],triples[t+1],triples[t+2]);
      const m = suits[su(a)];
      if (su(a) === su(b)) n += 5 * m*(m-1)*(m-2)/6;
      return n / 15180 + nobs + (rk(a) === 10 ? m/46 : 0) + (rk(b) === 10 ? suits[su(b)]/46 : 0);
    }
    return { unknown, value };
  }
  function toss(h, own, level, need, danger, endgame) {
    if (level === 1) { const i = Math.floor(rand()*6); return [h[i],h[(i+1+Math.floor(rand()*5))%6]]; }
    const crib = level === 3 && cribValues(h);
     
    const late = crib && endgame && Math.min(need,danger) <= 10;
    const samples = late && crib.unknown.map((s) => {
      const pool = crib.unknown.filter((c) => c !== s), other = [];
      while (other.length < 4) other.push(pool.splice(Math.floor(rand()*pool.length),1)[0]);
      return { other, pts: score(other,s) };
    });
    let best, high = -Infinity;
    for (let i = 0; i < 5; i++) for (let j = i+1; j < 6; j++) {
      const keep = h.filter((_,k) => k !== i && k !== j), pair = [h[i],h[j]];
      let v = 0;
      if (!crib) v = show(keep).total;
      else {
        const box = crib.value(...pair);
        for (let k = 0; k < 46; k++) {
          const s = crib.unknown[k], hand = score(keep,s);
          v += hand;
          if (!late) continue;
          const { other, pts } = samples[k], heels = rk(s) === 10 ? 2 : 0;
          const left = need - (own ? heels : 0), threat = danger - (own ? 0 : heels);
          const outcome = trial(keep,other,[],0,greedy(own ? other : keep,[],0),left,threat,own,hand,pts,box);
          v += outcome;
        }
        v = v / 46 + (own ? box : -box);
      }
      if (v > high) { high = v; best = pair; }
    }
    return best;
  }
  function greedy(h, pile, count) {
    let high = -1, best;
    for (const c of h) if (count + pip(c) <= 31) {
      const v = combination(pile,c) + bonus(count+pip(c));
      if (v > high) { best = c; high = v; }
    }
    return best;
  }
   
  const hands = [[],[]], sequence = [], points = [0,0];
  function trial(mine, other, pile, count, first, need, danger, dealer = false, hand = null, opp = 0, box = 0) {
    const h = hands, a = sequence, pts = points;
    h[0].length = h[1].length = a.length = pts[0] = pts[1] = 0;
    for (const x of mine) h[0].push(x);
    for (const x of other) h[1].push(x);
    for (const x of pile) a.push(x);
    let p = +dealer, c = first;
    if (need <= 0) return 50;
    if (danger <= 0) return -50;
    while (c != null) {
      const handNow = h[p];
      for (let i = handNow.indexOf(c); i < handNow.length-1; i++) handNow[i] = handNow[i+1];
      handNow.pop();
      count += pip(c); pts[p] += combination(a,c) + bonus(count); a.push(c);
      c = greedy(h[1-p],a,count);
      if (c != null) p = 1-p;
      else if ((c = greedy(h[p],a,count)) == null) {
        if (count < 31) pts[p]++;
        count = a.length = 0;
        if (h[1-p].length) p = 1-p;
        c = greedy(h[p],a,count);
      }
      if (pts[0] >= need) return 50;
      if (pts[1] >= danger) return -50;
    }
    if (hand != null) {
      if (dealer && pts[1]+opp >= danger) return -50;
      if (pts[0]+hand+(dealer ? box : 0) >= need) return 50;
      if (!dealer && pts[1]+opp+box >= danger) return -50;
    }
    return pts[0] - pts[1];
  }
  function choose(S, level, endgame = true) {
    const p = S.turn, h = S.hand[p], need = S.o.target-S.scores[p], danger = S.o.target-S.scores[1-p];
    if (S.phase === 'throw') return toss(h,p === S.dealer,level,need,danger,endgame);
    const legal = h.filter((c) => pip(c)+S.count <= 31);
    if (legal.length < 2 || level === 1) return legal[Math.floor(rand()*legal.length)];
    if (level === 2) return greedy(h.slice().reverse(),S.pile,S.count);
    const seen = [...h,...S.discard[p],S.starter,...S.history.map((x) => x.c)];
    const pool = deck.filter((c) => !seen.includes(c) && (S.go !== 1-p || pip(c)+S.count > 31));
    const n = 4 - held(S,1-p).length, values = legal.map(() => 0);
    for (let t = 0; t < (n ? 48 : 1); t++) {
      for (let i = 0; i < n; i++) {
        const j = i + Math.floor(rand()*(pool.length-i));
        [pool[i],pool[j]] = [pool[j],pool[i]];
      }
      const other = pool.slice(0,n);
      legal.forEach((c,i) => { values[i] += trial(h,other,S.pile,S.count,c,endgame ? need : Infinity,endgame ? danger : Infinity); });
    }
    return legal[values.indexOf(Math.max(...values))];
  }
  return { start, play, choose, reveal, show, score, combination, cribValues, rk, su, pip, defaults, random: (f) => { rand = f; } };
})();
if (typeof module !== 'undefined') module.exports = Crib;
 
(() => {
  const localStorage = Soli.store;
  const $ = (id) => document.getElementById(id), cfg = JSON.parse($('cfg').textContent), T = cfg.t, pack = cfg.decks[0];
  const board = $('board'), KEY = 'solicards-cribbage', { rk, su, pip } = Crib;
  const read = (k,d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const write = (k,v) => { try { localStorage.setItem(k,JSON.stringify(v)); } catch {   } };
  const rules = { ...Crib.defaults,...read(KEY+'-rules',{}) };
  const look = { table:'green', back:'red', cards:'classic', ...read('solicards-look',{}) };
  const suit = ['♠︎','♥︎','♣︎','♦︎'], ranks = ['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
  const label = (c) => pack.ranks[rk(c)] + ' of ' + pack.suits[su(c)];
  const short = (c) => ranks[rk(c)] + suit[su(c)];
  const player = (p) => p ? T.cpu : T.you;
  const numbers = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty twenty-one twenty-two twenty-three twenty-four twenty-five twenty-six twenty-seven twenty-eight twenty-nine'.split(' ');
  let S = read(KEY)?.S || Crib.start(rules), level = read(KEY+'-opt',2), picked = [], timer, step = -1, geometry;
  const quiet = matchMedia('(prefers-reduced-motion: reduce)');
  board.innerHTML = '<div id="wood" aria-hidden="true"></div><div id="scene"></div>';
  board.prepend($('scoreline'));
  const wood = $('wood'), scene = $('scene');
  const cribName = () => S.dealer ? T.theirCrib : T.yourCrib;
  const counting = () => S.phase === 'shown' && step < Crib.reveal(S).steps.length;
  const manual = () => S.phase === 'show' && !S.turn && S.o.manual;
  const mine = () => !S.result && S.turn === 0 && ['throw','play'].includes(S.phase);
  const px = (x) => x + 'px';
  const action = (id,t,off = false) => `<button id="${id}" class="act"${off ? ' disabled' : ''}>${t}</button>`;
  function card(c, extra = '') {
    if (c == null) return '<span class="card"><i class="back"></i></span>';
    const r = rk(c), s = su(c);
    return `<span class="card up ${extra}${s%2 ? ' red' : ''}${r > 9 ? ' pic' : ''}" role="img" aria-label="${label(c)}"><i class="face" style="--s:${s};--r:${r}"><b>${ranks[r]}</b><u>${suit[s]}</u><em>${suit[s]}</em></i></span>`;
  }
  const backs = (n) => '<div class="backs">' + card().repeat(n) + '</div>';

   
   
  function tracks() {
    const w = wood.clientWidth, h = wood.clientHeight, cols = w < 760 ? 30 : 60, rows = (S.o.target-1)/cols;
    const dx = (w-12)/(cols + cols/5 + 5), dy = (h-10)/(rows*2.35);
    const x = (n) => 6 + dx*(3.25 + n + Math.floor(n/5));
    function hole(p,n) {
      const row = Math.min(rows-1,Math.floor(Math.max(n-1,0)/cols)), back = row%2, k = Math.max(n-1,0)%cols;
      let left = x(back ? cols-1-k : k);
      if (n <= 0) left = x(0) + (n-1.5)*dx;
      if (n === S.o.target) left = back ? x(0)-1.5*dx : x(cols-1)+1.5*dx;
      return [left,5 + dy*(row*2.35 + .675 + (back ? 1-p : p))];
    }
    const key = [w,h,rows].join();
    if (key !== geometry) {
      geometry = key;
      const r = Math.min(dx,dy)*.26, parts = [];
      for (let p = 0; p < 2; p++) {
        for (let i = -1; i <= S.o.target; i++) {
          const [a,b] = hole(p,i);
          parts.push(`<circle cx="${a}" cy="${b}" r="${r}"/>`);
        }
        for (let j = 1; j < rows; j++) {
          const [a,b] = hole(p,j*cols), [,end] = hole(p,j*cols+1);
          parts.push(`<path d="M${a} ${b} q${(j%2 ? 1 : -1)*dx*(p ? 1.4 : 3.6)} ${(end-b)/2} 0 ${end-b}"/>`);
        }
      }
      for (let i = 5; i < cols; i += 5) parts.push(`<path d="M${x(i)-dx} 5v${h-10}"/>`);
      wood.innerHTML = '<svg width="100%" height="100%">' + parts.join('') + '</svg>' +
        [0,1].map((p) => `<i class="peg p${p}"></i>`.repeat(2)).join('');
      wood.style.setProperty('--pin',px(Math.min(dx,dy)*.88));
    }
    wood.querySelectorAll('i').forEach((el,i) => {
      const p = i >> 1, n = S.pegs[p][i%2], [a,b] = hole(p,n), prev = el.dataset.n;
      el.style.left = px(a); el.style.top = px(b); el.dataset.n = n;
      if (prev != null && +prev < n && !quiet.matches) {
        const [u,v] = hole(p,+prev);
        el.animate([{ transform:`translate(${u-a}px,${v-b}px)` },{ transform:`translate(${(u-a)/2}px,${(v-b)/2-15}px) scale(1.35)` },{ transform:'none' }],380);
      }
    });
    const side = (p) => `<span><i class="peg p${p}"></i>${player(p)} <b>${S.scores[p]}</b></span>`;
    $('scoreline').innerHTML = side(0) + '<span>' + T.target + ' ' + S.o.target + '</span>' + side(1);
  }
  function layout() {
    const w = board.clientWidth, top = board.getBoundingClientRect().top + scrollY;
    const room = Math.max(325,Math.min(760,Soli.height() - top - (innerWidth > 760 ? 36 : 16)));
    board.style.height = px(room);
    board.classList.toggle('jumbo', w < 900 || look.cards === 'big');
    board.style.setProperty('--wood',px(Math.min(w < 760 ? 99 : 96,room*.16)));
    const space = room - wood.offsetHeight - 36;
    const cw = Math.max(34,Math.min(102,S.phase === 'throw' ? (space-(w < 760 ? 174 : 226))/2.7 : (space-(w < 760 ? 115 : 144))/4.2));
    for (const [k,v] of Object.entries({ hand: Math.min(cw,(w-32)/(S.phase === 'throw' ? 6 : 4)),
      small: Math.min(cw*.7,w*.145), pile: Math.min(cw,w*.18), show: Math.max(42,Math.min(125,(w-43)/5,(space-(w < 760 ? 181 : 239))/1.67)) })) board.style.setProperty('--'+k,px(v));
    tracks();
  }
  function hand() {
    return '<div id="hand">' + S.hand[0].map((c) => {
      const sel = picked.includes(c), dim = S.count + pip(c) > 31;
      return `<button data-id="${c}" aria-label="${label(c)}" aria-pressed="${sel}"${dim || !mine() ? ' disabled' : ''}>${card(c,sel ? 'sel' : dim ? 'no' : '')}</button>`;
    }).join('') + '</div>';
  }
  function events() {
    return S.events.length ? player(S.events[0].p) + ' · ' + S.events.map((e) => T[e.kind]+' +'+e.n).join(', ') : '';
  }
  function playArea() {
    const n = S.pile.length, prev = S.history.length-n, w = board.clientWidth;
    const spread = Math.min(w*.085,54,(w*.75 - Math.min(w*.18,102))/Math.max(1,n-1));
    const pile = S.pile.map((c,i) => {
      const a = i-(n-1)/2;
      return `<div style="--angle:${a*3}deg;--arc:${a*a*1.3}px">${card(c)}</div>`;
    }).join('');
    const tip = S.result ? '' : S.go === 0 ? T.go : S.go === 1 ? T.passed : S.phase === 'reset' ? (S.history.length === 8 ? T.show : T.reset) :
      S.turn ? T.thinking : n ? T.turn : T.lead;
    return `<div class="rack">
      <div>${backs(4)}${cribName()}</div><div>${backs(S.hand[1].length)}${T.cpu}</div><div>${card(S.starter)}${T.starter}</div>
    </div><div class="pegging" style="--spread:${spread}px">
      <div class="played">${prev ? backs(prev) : ''}${pile}</div><strong>${S.count}</strong>
    </div><div class="call" role="status"><b>${events()}</b><div>${tip}</div></div>${hand()}`;
  }
  function throwArea() {
    const cuts = S.round === 1 ? T.cut.replace('{}',short(S.cut[0])).replace('{}',short(S.cut[1])) : '';
    return `<div class="opponent">${backs(6)}${T.cpu}</div>
      <div class="throwInfo">${cuts}<strong>${cribName()}</strong><div>${T.choose}</div></div>
      ${hand()}${action('throw',T.throw,picked.length !== 2)}`;
  }
  function spoken(s, last) {
    const n = numbers[s.total], and = last ? 'And ' : '';
    if (s.kind === 'fifteen') return 'Fifteen ' + n;
    if (s.kind === 'nobs') return 'His nobs makes ' + n;
    const name = s.kind === 'pair' ? 'a pair' : s.kind === 'run' ? 'a run of '+numbers[s.n] : 'a flush of '+numbers[s.n];
    return (and || 'A ') + name.slice(and ? 0 : 2) + ' is ' + n;
  }
  function showArea() {
    const { cards, steps, total, crib } = Crib.reveal(S), s = steps[step], done = S.phase === 'shown' && !s;
    const name = crib ? cribName() : S.turn ? T.theirHand : T.yourHand;
    const points = S.phase === 'show' ? T.ask : (s ? s.total : total) + (s?.total === 1 || total === 1 ? ' point' : ' points');
    const missed = S.events.find((e) => e.kind === 'muggins');
    const faces = [...cards,S.starter].map((c) => card(c,s?.cards.includes(c) ? 'sel' : '')).join('');
    const recap = [...new Set(steps.map((x) => x.kind))].map((k) => {
      const pts = steps.reduce((n,x) => n + (x.kind === k ? x.n : 0),0);
      return T[k] + ' +' + pts;
    }).join(' · ');
    const words = s ? spoken(s,step > 0 && step === steps.length-1) : done ? recap || T.none : '';
    const line = missed ? 'You peg ' + S.claim + '. Muggins gives ' + T.cpu + ' ' + missed.n + '.' : '';
    const button = manual() ? `<form id="claim"><button type="button" data-d="-1" aria-label="Subtract one">−</button><input id="amount" inputmode="numeric" maxlength="2" value="0" aria-label="Points"><button type="button" data-d="1" aria-label="Add one">+</button>${action('submit',T.claim)}</form>` :
      done ? action('next',[T.nextShow,T.seeCrib,T.deal][S.index]) : action('skip',T.skip);
    return `<div class="showName">${name}<strong>${points}</strong></div>
      <div id="spread">${faces}<span>${T.starter}</span></div>
      <div class="call" role="status"><b>${words}</b><div>${line}</div></div>${button}`;
  }
  const players = CardReview.seats(cfg,2,render);
  function render() {
    const phase = S.phase;
    board.dataset.phase = phase; board.dataset.turn = mine() ? 'me' : '';
    $('hint').disabled = !mine();
    layout();
    scene.innerHTML = phase === 'throw' ? throwArea() : ['play','reset'].includes(phase) ? playArea() : showArea();
  }
  function finish() {
    const {winner,skunk} = S.result || {};
    const final = !!S.result, title = final ? winner ? T.cpu+' wins' : T.victory : T.handEnd;

    $('endh').textContent = title;
    $('endb').innerHTML = '<p>' + (skunk ? T.skunk + '<br>' : '') + T.you + ' ' + S.scores[0] + ' · ' + T.cpu + ' ' + S.scores[1] + '</p>';
    const face = c => CardReview.mini(rk(c),su(c),label(c));
    const hands = S.hand.map((h,p)=>h.concat(S.history.filter(x=>x.p===p).map(x=>x.c)));
    const ledger = S.ledger || S.events;
    const line = ({p,kind,n})=>player(p)+' · '+(T[kind] || kind)+' +'+n;
    let html = ledger.filter(e=>!['hand','crib','muggins'].includes(e.kind)).map(line).join('<br>');
    for (let i=0;i<3;i++) {
      const crib = i===2, p = i ? S.dealer : 1-S.dealer, cards = crib ? S.discard.flat() : hands[p];
      const shown = S.phase==='shown' && i<=S.index;
      const steps = shown ? Crib.show(cards,S.starter,crib).steps : [];
      html += CardReview.rows([[...cards,S.starter]],[player(p)+(crib?' · crib':'')],face);
      if (shown) html += steps.map(x=>T[x.kind]+' +'+x.n).join(' · ') || T.none;
    }
    $('endb').innerHTML += html + ledger.filter(e=>e.kind==='muggins').map(line).join('<br>');
    $('next')?.setAttribute('hidden','');
    $('endgo').textContent = final ? T.again : T.deal;
    $('endgo').onclick = () => { EndShow.reset(); if (final) fresh(); else move(); };
    const last = S.events.at(-1);
    const remaining = final && S.phase!=='shown' ? CardReview.rows([S.hand[1],S.discard.flat()],[T.cpu,cribName()],face) : '';
    CardReview.show(T,(last ? line(last)+' · ' : '')+T.you+' '+S.scores[0]+' · '+T.cpu+' '+S.scores[1],final ? !winner : last?.p===0,remaining,!final);
  }
  function tick() {
    clearTimeout(timer);
    step++;
    if (step && $('spread')) {
       
      const spread = $('spread'), cards = [...Crib.reveal(S).cards,S.starter], group = Crib.reveal(S).steps[step];
      for (const [i,c] of cards.entries()) spread.children[i].classList.toggle('sel',!!group?.cards.includes(c));
      const next = document.createElement('div'); next.innerHTML = showArea();
      scene.querySelector('.showName').replaceWith(next.firstElementChild);
      scene.querySelector('.call').innerHTML = next.querySelector('.call').innerHTML;
      if (!group) $('skip').replaceWith(next.lastElementChild);
    } else render();
    if (counting()) timer = setTimeout(tick,1200);
    else if (S.result || S.index===2) timer = setTimeout(finish,350);
  }
  function update() {
    clearTimeout(timer); step = -1; picked = [];
    if (S.phase === 'throw' && S.turn) Crib.play(S,Crib.choose(S,level));
    if (S.phase === 'show' && !manual()) Crib.play(S);
    write(KEY,{ S });
    if (S.phase === 'shown') return tick();
    render();
    if (S.result) timer = setTimeout(finish,850);
    else if (S.phase === 'reset') timer = setTimeout(move,1800);
    else if (S.phase === 'play' && S.turn) timer = Computer.schedule(() => move(Crib.choose(S,level)), S.events.length || S.go != null ? 1600 : 850);
  }
  function move(a) { const human = !S.turn; if (Crib.play(S,a)) { if (human) Soli.played(); update(); } }
  scene.onclick = (e) => {
    const b = e.target.closest('button');
    if (counting()) { step = Crib.reveal(S).steps.length-1; return tick(); }
    if (!b || b.disabled || S.result) return;
    if (b.id === 'next') return S.index===2 ? finish() : move();
    if (b.id === 'throw') return move(picked);
    if (b.dataset.d) {
      const input = $('amount');
      input.value = Math.max(0,Math.min(29,(parseInt(input.value) || 0) + Number(b.dataset.d))); return;
    }
    if (!mine() || b.dataset.id == null) return;
    const c = +b.dataset.id;
    if (S.phase === 'play') return move(c);
    if (picked.includes(c)) picked = picked.filter((x) => x !== c);
    else { if (picked.length === 2) picked.shift(); picked.push(c); }
    render(); scene.querySelector('[data-id="'+c+'"]').focus({ preventScroll:true });
  };
  scene.onfocusin = (e) => { if (e.target.id === 'amount') e.target.select(); };
  scene.onsubmit = (e) => {
    e.preventDefault();
    const v = $('amount').value;
    if (/^\d+$/.test(v) && Crib.play(S,+v)) update();
    else { scene.querySelector('.call b').textContent = T.over; $('amount').select(); }
  };
  $('hint').onclick = () => { picked = [Crib.choose(S,3)].flat(); render(); };
  function fresh() {
    EndShow.reset(); Computer.reset(); S = Crib.start(rules); update(); }
  $('new').onclick = () => { if (S.round === 1 && S.phase === 'throw' || confirm(T.sure)) fresh(); };

  $('opt').value = level;
  $('opt').onchange = () => { level = +$('opt').value; write(KEY+'-opt',level); };
  const panel = $('rulesBox');
  $('rules').onclick = () => {
    panel.innerHTML = '<h2>' + T.rules + '</h2>' + cfg.options.map((o) =>
      `<label class="opt"><span>${o.label}<small>${o.note}</small></span><select data-o="${o.id}">${o.values.map((v,i) =>
        `<option value="${v}"${v === rules[o.id] ? ' selected' : ''}>${o.names[i]}</option>`).join('')}</select></label>`
    ).join('') + '<p class="note">'+T.rulesNote+'</p><button class="done">'+T.done+'</button>';
    panel.showModal();
  };
  panel.onchange = ({target:b}) => { rules[b.dataset.o] = +b.value; write(KEY+'-rules',rules); };
  panel.onclick = (e) => { if (e.target === panel || e.target.closest('.done')) panel.close(); };
  const root = document.documentElement, sty = $('sty'), paint = () => { for (const k in look) root.dataset[k] = look[k]; }; paint();
  sty.innerHTML = Object.entries({ table: ['green', 'blue', 'wine', 'night'], back: ['red', 'blue', 'green', 'black'], cards: ['classic', 'big'] }).map(([k, v]) => `<div data-row="${k}">${v.map((x) => `<button type="button" class="sw sw-${k}" data-k="${k}" data-v="${x}" aria-label="${k}: ${x}"></button>`).join('')}</div>`).join('');
  sty.onclick = (ev) => { const b = ev.target.closest('button'); if (!b) { if (ev.target === sty) sty.close(); return; } look[b.dataset.k] = b.dataset.v; try { localStorage.setItem('solicards-look', JSON.stringify(look)); } catch {   } paint(); render(); };
  $('style').onclick = () => sty.showModal();
  root.style.setProperty('--back','url('+pack.back+')');
   
  function fit() {
    layout();
    const nav = document.querySelector('.head.strip .games');
    if (!nav || innerWidth > 760) return;
    const edge = nav.getBoundingClientRect().left;
    const first = [...nav.querySelectorAll('a')].find((a) => a.getBoundingClientRect().left >= edge);
    if (first && first.getBoundingClientRect().left > edge+1) {
      const shift = first.getBoundingClientRect().left-edge;
      nav.style.paddingInlineEnd = (parseFloat(getComputedStyle(nav).paddingInlineEnd)+shift)+'px';
      nav.scrollLeft += shift;
    }
  }
  addEventListener('resize',fit);
  document.fonts.ready.then(fit);
  update();
})();
