 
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
 
var Hana = (() => {
  const month = (c) => (c >> 2) + 1, cards = Array.from({ length: 48 }, (_, i) => i);
  const lights = [0,8,28,40,44], animals = [4,12,16,20,24,29,32,36,41], ribbons = [1,5,9,13,17,21,25,33,37,42];
  const kind = cards.map((c) => lights.includes(c) ? 0 : animals.includes(c) ? 1 : ribbons.includes(c) ? 2 : 3);
  const groups = (h) => {
    const g = [[],[],[],[]];
    for (const c of h) { g[kind[c]].push(c); if (c === 32) g[3].push(c); }
    return g;
  };
  const dryLights = lights.filter((c) => c !== 40);
  const sets = [[8,32],[28,32],[24,36,20],[1,5,9],[21,33,37]], redBlue = sets[3].concat(sets[4]);
  const examples = [lights, dryLights, [0,8,28,40], [0,8,28], ...sets, redBlue, animals.slice(0,5), ribbons.slice(0,5),
    cards.filter((c) => kind[c] === 3).slice(0,10), [0,1,2,3], [0,2,5,6,8,9,24,26]];
  const names = ['五光','四光','雨四光','三光','花見で一杯','月見で一杯','猪鹿蝶','赤短','青短','赤短・青短の重複','たね','たん','かす','手四','くっつき'];
  const points = [10,8,7,5,5,5,5,5,5,10,1,1,1,6,6];
  const role = (id, cards, extra = 0) => ({ id, name: names[id], cards, pts: points[id] + extra });
  function yaku(h, o = {}) {
    const g = groups(h), light = g[0], rain = light.includes(40), n = light.length, out = [];
    if (n === 5 || n === 4 || (n === 3 && !rain)) out.push(role(n === 5 ? 0 : n === 3 ? 3 : rain ? 2 : 1, light));
    const both = redBlue.every((c) => h.includes(c));
    for (let i = o.cup === false ? 2 : 0; i < (both ? 3 : 5); i++) if (sets[i].every((c) => h.includes(c))) out.push(role(i + 4, sets[i]));
    if (both) out.push(role(9, redBlue));
    for (let i = 1; i <= 3; i++) {
      const extra = g[i].length - (i === 3 ? 10 : 5);
      if (extra >= 0) out.push(role(9 + i, g[i], extra));
    }
    return out;
  }
  function near(h, other, o) {
    const out = [], g = groups(h);
    const add = (i,n) => { if (n > 0 && n <= 2) out.push([n,i]); };
    for (let i = o.cup ? 0 : 2; i < sets.length; i++) {
      const set = sets[i], have = set.filter((c) => h.includes(c)).length;
      if (have && !set.some((c) => other.includes(c))) add(4+i,set.length-have);
    }
    const dry = g[0].filter((x) => x !== 40).length;
    if (dryLights.filter((c) => !other.includes(c)).length >= 3) add(3,3-dry);
    if (!other.some((c) => kind[c] === 0)) { add(1,4-dry); add(0,5-g[0].length); }
    if (dry < 4 && !other.includes(40) && other.filter((c) => kind[c] === 0).length < 2) add(2,4-g[0].length);
    for (let i = 1; i <= 3; i++) add(9+i,(i === 3 ? 10 : 5)-g[i].length);
    return out.sort((a,b) => a[0]-b[0]).slice(0,2).map(([n,i]) => names[i] + ' あと' + n + '枚');
  }
  function opening(h) {
    const four = h.find((c) => matches(h, c).length === 4);
    if (four != null) return role(13, matches(h, four));
    if (h.length === 8 && h.every((c) => matches(h, c).length === 2)) return role(14, h);
  }
  const matches = (h, c) => h.filter((a) => month(a) === month(c));
  const sum = (list) => list.reduce((v, y) => v + y.pts, 0);
  function score(list, o, counter) {
    const base = sum(list), double = base >= 7 && o.double !== false;
    return { base, double, counter, pts: base * (double ? 2 : 1) * (counter ? 2 : 1) };
  }
  function shuffle(d) {
    for (let i = d.length - 1; i; i--) { const j = Math.floor(Math.random() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
    return d;
  }
  function start(o = {}, prev, pack = () => shuffle(cards.slice())) {
    const dealer = prev ? (prev.result.win < 0 ? 1 - prev.dealer : prev.result.win) : Math.floor(Math.random() * 2);
    const S = { o: prev ? prev.o : { rounds: 6, cup: true, double: true, months: true, ...o }, dealer, turn: dealer,
      history: prev ? prev.history.slice() : [], totals: prev ? prev.totals.slice() : [0,0], won: [[],[]], called: [0,0], phase: 'hand' };
    do {
      S.deck = pack(); S.table = []; S.hand = [[],[]];
      for (let i = 0; i < 4; i++) for (const h of [S.table,S.hand[1-dealer],S.hand[dealer]]) h.push(...S.deck.splice(0,2));
    } while (S.table.some((c) => matches(S.table,c).length === 4));
    for (const h of S.hand) h.sort((a,b) => a-b);
    const first = S.hand.map(opening);
    if (first.some(Boolean)) finish(S, first.every(Boolean) ? -1 : first[0] ? 0 : 1, first.filter(Boolean));
    return S;
  }
  function finish(S, win, list = []) {
    const result = win < 0 ? score([],S.o,false) : score(list,S.o,!!S.called[1-win]);
    if (win >= 0) S.totals[win] += result.pts;
    S.history.push(S.totals.slice());
    S.phase = 'end'; S.result = { ...result, win, list, over: S.history.length === S.o.rounds };
  }
   
  function play(S, a) {
    const p = S.turn, h = S.hand[p];
    if (S.phase === 'hand') {
      if (!h.includes(a)) throw Error('Missing card');
      h.splice(h.indexOf(a), 1); S.face = a; S.phase = 'played'; return;
    }
    if (S.phase === 'call') {
      if (a === 'stop') return finish(S, p, S.list);
      if (a !== 'koi') throw Error('Expected decision');
      S.called[p] = sum(S.list);
    } else {
      if (!['played','draw'].includes(S.phase)) throw Error('Round over');
      let take = matches(S.table, S.face);
      if (take.length === 2) { if (!take.includes(a)) throw Error('Expected match'); take = [a]; }
      if (!take.length) S.table.push(S.face);
      else { S.won[p].push(S.face, ...take); S.table = S.table.filter((c) => !take.includes(c)); }
      if (S.phase === 'played') { S.face = S.deck.pop(); S.phase = 'draw'; return; }
      delete S.face;
      const list = yaku(S.won[p], S.o);
       
      if (sum(list) > S.called[p]) {
        if (!h.length) return finish(S, p, list);
        S.phase = 'call'; S.list = list; return;
      }
    }
    delete S.list;
    if (!S.hand[1-p].length) return finish(S, -1);
    S.turn = 1-p; S.phase = 'hand';
  }

   
  function view(S) {
    const { turn: p, phase, table, face, o, list, history } = S;
    return { phase, table, face, o, list, hand: S.hand[p], mine: S.won[p], theirs: S.won[1-p], counter: !!S.called[1-p],
      gap: S.totals[p] - S.totals[1-p], last: history.length === o.rounds - 1 };
  }
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  function choose(V, level) {
    const { phase, face, hand, table, mine, theirs, o } = V;
    if (phase === 'call') {
      if (level === 1) return Math.random() < .75 ? 'koi' : 'stop';
      if (level === 2) return 'stop';
      return risk(V) ? 'koi' : 'stop';
    }
    const lead = phase === 'hand', options = lead ? hand : matches(table, face);
    if (!lead && options.length !== 2) return null;
    if (options.length === 1 || (level === 1 && Math.random() < .75)) return pick(options);
    const hard = level === 3, own = groups(mine), opp = groups(theirs), base = sum(yaku(mine,o));
    const unseen = hard && cards.filter((c) => c !== face && !hand.includes(c) && !table.includes(c) && !mine.includes(c) && !theirs.includes(c));
     
    function value(c, h, other, g) {
      let v = [.45,.32,.32,.16][kind[c]];
      if (kind[c] === 0 && c !== 40 && dryLights.filter((x) => !other.includes(x)).length >= 3) v += [.6,1.4,4,3][g[0].filter((x) => x !== 40).length];
      for (const set of sets) if (set.includes(c) && (o.cup || !set.includes(32)) && !set.some((x) => other.includes(x))) {
        const need = set.filter((x) => !h.includes(x)).length;
        v += [0,5,1.65,.55][need];
      }
      for (let i = 1; i <= 3; i++) if (kind[c] === i || (c === 32 && i === 3)) v += 1 / Math.max(1,(i === 3 ? 10 : 5) - g[i].length);
      return v;
    }
    let best, max = -Infinity;
    for (const a of options) {
      const c = lead ? a : face, targets = lead ? matches(table,c) : [a];
      for (const take of targets.length === 2 ? targets.map((x) => [x]) : [targets]) {
        const gain = [c,...take], pts = take.length ? sum(yaku(mine.concat(gain),o)) - base : 0;
        let v = pts * 4;
        if (!hard) v += (take.length ? 1 : -1) * gain.reduce((n,x) => n + [1,.7,.5,.2][kind[x]],0);
        else {
          const left = matches(unseen,c);
          const attack = gain.reduce((n,x) => n + value(x,mine,theirs,own),0);
          const block = gain.reduce((n,x) => n + value(x,theirs,mine,opp),0);
          if (take.length) v += attack + (left.length ? .85 * block : -attack * .5);
          else v -= left.length ? attack + block + left.reduce((n,x) => n + value(x,theirs,mine,opp),0) / left.length : 0;
        }
        if (v > max) { best = a; max = v; }
      }
    }
    return best;
  }
   
  function risk(V) {
    const { mine, theirs, table, hand, o, last, gap, counter, list } = V;
    const bank = score(list,o,counter);
    if (last && gap + bank.pts !== 0) return gap + bank.pts < 0;
    const unseen = cards.filter((c) => !hand.includes(c) && !table.includes(c) && !mine.includes(c) && !theirs.includes(c));
    function next(h, c) {
      const t = matches(table,c);
      if (!t.length) return 0;
      const gain = (a) => sum(yaku(h.concat(c,a),o));
      return t.length === 2 ? Math.max(...t.map(gain)) : gain(t);
    }
    const danger = sum(yaku(theirs,o)), threats = unseen.filter((c) => next(theirs,c) > danger).length;
    const safe = hand.some((c) => next(mine,c) > bank.base && !matches(unseen,c).length);
    if (safe && !threats) return true;
    const outs = hand.filter((c) => next(mine,c) > bank.base).length;
    return !counter && !threats && bank.base < 7 && outs > 0 && hand.length > 1;
  }
  return { month, kind, groups, examples, names, points, yaku, near, opening, score, start, matches, play, view, choose };
})();
if (typeof module !== 'undefined') module.exports = Hana;
 
(() => {
  const localStorage = Soli.store;
  const H = Hana, $ = (id) => document.getElementById(id), cfg = JSON.parse($('cfg').textContent), T = cfg.t, pack = cfg.decks[0];
  const board = $('board'), end = $('end'), key = 'solicards-' + cfg.game, root = document.documentElement;
  const read = (k, def) => { try { return JSON.parse(localStorage.getItem(k)) ?? def; } catch { return def; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {   } };
  const rules = { ...Object.fromEntries(cfg.options.map((o) => [o.id,o.def])), ...read(key + '-rules',{}) };
  const names = T.names || H.names;
  const round = (n) => T.round.replace('{}',n);
  const points = (n) => n + (n === 1 ? T.point : T.pointsUnit);
   
  const progress = new Map();
  if (T.near) H.names.forEach((name,i) => {
    for (const n of [1,2]) progress.set(name + ' あと' + n + '枚', names[i] + T.near.replace('{}',n));
  });
  let S = read(key)?.S || H.start(rules), level = read(key + '-opt',2), timer, waiting;
  board.innerHTML = '<div class="top"><b id="rival"></b><div id="backs"></div><button id="guide">' + T.list + '</button></div><div id="theirs"></div><div id="field"></div><div id="mine"></div><div id="message" aria-live="polite"></div><div id="hand"></div>';
  board.insertAdjacentHTML('afterend','<dialog id="book" class="rules"><header><h2>' + T.heading + '</h2><button>' + T.done + '</button></header></dialog><dialog id="callBox" class="rules" aria-label="' + T.callLabel + '"></dialog>');
  const book = $('book'), box = $('callBox');
  book.append(document.querySelector('.yaku').cloneNode(true));
  function guide() {
    book.querySelectorAll('[data-yaku="4"],[data-yaku="5"]').forEach((el) => el.classList.toggle('off',!S.o.cup));
    book.showModal(); book.scrollTop = 0;
  }
  $('guide').onclick = guide;
  book.onclick = (e) => { if (e.target === book || e.target.closest('button')) book.close(); };
  const flower = (c) => pack.flowers[c >> 2];
  const label = (c) => pack.labels[c];
  const card = (c) => `<i role="img" aria-label="${label(c)}" class="hf" style="--r:${c >> 2};--s:${c % 4}">${H.month(c)}</i>`;
  const button = (c, cls, enabled) => `<button data-id="${c}" aria-label="${label(c)}" class="${cls}"${enabled ? '' : ' disabled'}>${card(c)}</button>`;
  function captures(p) {
    const h = S.won[p], groups = H.groups(h), near = H.near(h,S.won[1-p],S.o);
    const row = groups.map((a,i) => `<div><span>${pack.suits[i]} <b>${a.length}</b></span><div style="--n:${Math.max(1,a.length-1)}">${a.map(card).join('')}</div></div>`);
    return `<div class="takes">${row.join('')}</div><small>${S.called[p] ? '<b>' + T.active + '</b>' + T.gap : ''}${near.map((msg) => progress.get(msg) || msg).join(T.gap)}</small>`;
  }
  function layout() {
    const top = board.getBoundingClientRect().top + scrollY, w = board.clientWidth;
    const wide = innerWidth > 760 && innerHeight <= 500;
    const h = wide ? innerHeight-42 : Math.min(780,Math.max(405,Soli.height() - top - (innerWidth <= 760 ? 44 : 74)));
    const hand = wide ? Math.min(44,h*.14) : Math.max(Math.min(42,w/8),Math.min((w-35)/8,h*.122,86)), mini = wide ? 18 : Math.min(h*.054,40);
    board.style.cssText = `height:${h}px;--hand:${hand}px;--mini:${mini}px`;
    const field = $('field'), gap = w < 600 ? 6 : 10;
    const twoRows = (field.clientHeight-gap-10)/3.28;
    const one = wide || w > 600 && (w-gap)/(S.table.length+1)-gap > twoRows;
    const n = Math.max(4,one ? S.table.length : Math.ceil(S.table.length/2));
    const width = Math.min(110,(w-gap*(n+1))/(n+1),one ? (field.clientHeight-(wide ? 8 : 40))/1.64 : twoRows);
    field.classList.toggle('single',one);
    field.style.cssText = `--n:${n};--w:${width}px;--gap:${gap}px`;
  }
  const players = CardReview.seats(cfg,2,render);
  const player = players.names;
  function render() {
    const { turn:p, phase, face, table, hand, o, dealer, history, totals } = S, lead = phase === 'hand';
    const targets = face == null ? [] : H.matches(table,face), pick = !p && targets.length === 2;
    waiting = !p && (lead || pick || phase === 'call');
    board.dataset.turn = waiting ? 'me' : 'wait';
    board.dataset.phase = phase;
    root.classList.toggle('noMonths',!o.months);
    $('rival').textContent = player[1] + (dealer ? T.dealer : '');
    $('backs').innerHTML = S.result ? hand[1].map(card).join('') : '<i></i>'.repeat(hand[1].length);
    $('theirs').innerHTML = captures(1); $('mine').innerHTML = captures(0);
    $('field').innerHTML = `<div class="stock">${face == null ? '<i></i>' : card(face)}<span>${phase === 'played' ? T.hand : T.stock + S.deck.length}</span></div><div class="spread">` +
      table.map((c) => button(c,targets.includes(c) ? 'lit' : '',pick && targets.includes(c))).join('') + '</div>';
    $('message').textContent = pick ? T.pick : lead ? (p ? T.theirTurn : T.turn) :
      phase === 'call' ? T.made[p] : face == null ? '' :
      (targets.length ? (targets.length === 3 ? T.takeFour : T.takeTwo) : T.play)[p] + T.gap + flower(face);
    $('hand').innerHTML = hand[0].map((c) => button(c,lead && !p && H.matches(table,c).length ? 'ready' : '',lead && !p)).join('');
    $('scoreline').innerHTML = `<span>${round(history.length + +!S.result)}${T.of.replace('{}',o.rounds)}</span><span>${T.you}${dealer ? '' : T.dealer} <b>${totals[0]}</b></span><span>${T.rival} <b>${totals[1]}</b></span>`;
    $('hint').disabled = !waiting;
    layout();
  }
  function hint() {
    if (!waiting) return;
    const a = H.choose(H.view(S),3);
    const b = S.phase === 'call' ? $(a) : board.querySelector('button:enabled[data-id="' + a + '"]');
    if (b) {
      (S.phase === 'call' ? $('advice') : $('message')).textContent = T.suggest + (S.phase === 'call' ? b.textContent : label(a));
      b.classList.add('best');
    }
  }
  $('hint').onclick = hint;
  function preview(c) {
    if (S.phase !== 'hand' || !waiting) return;
    for (const b of board.querySelectorAll('.spread button')) b.classList.toggle('lit',c != null && H.month(+b.dataset.id) === H.month(c));
  }
  for (const type of ['pointerover','pointerdown','focusin']) $('hand').addEventListener(type,(e) => {
    const b = e.target.closest('button'); if (b) preview(+b.dataset.id);
  });
  for (const type of ['pointerleave','pointercancel','focusout']) $('hand').addEventListener(type,() => preview());
  board.addEventListener('click',(e) => {
    const b = e.target.closest('button[data-id]:enabled');
    if (waiting && b) move(+b.dataset.id);
  });
  const roles = (list) => list.map((y) => `<div class="made"><strong>${names[y.id]}${T.gap}${points(y.pts)}</strong><div style="--n:${Math.max(1,y.cards.length-1)}">${y.cards.map(card).join('')}</div></div>`).join('');
  function decision() {
    const { pts } = H.score(S.list,S.o,!!S.called[1-S.turn]);
    box.innerHTML = `<div>${roles(S.list)}</div>` + (S.turn ? '<p>' + T.thinking + '</p>' :
      `<p>${T.risk}</p><div class="buttons"><button id="koi">${T.koi}</button><button id="stop">${T.stop}${points(pts)}</button></div><div class="tools"><button id="look">${T.list}</button><button id="advice">${T.hint}</button></div>`);
    if (!S.turn) {
      $('look').onclick = guide; $('advice').onclick = hint;
      for (const a of ['koi','stop']) $(a).onclick = () => move(a);
    }
    box.showModal();
  }
  box.oncancel = (e) => e.preventDefault();
  function finish() {
    const { win, list, over, base, double, counter, pts } = S.result, [a,b] = S.totals;
    const victory = (p) => p < 0 ? T.draw : T.victory[p];
    $('endh').textContent = over ? victory(a === b ? -1 : +(a < b)) : round(S.history.length) + T.gap + victory(win);
    const tally = double || counter ? points(base) + (double ? T.seven : '') + (counter ? T.counter : '') + T.equals + points(pts) : points(pts);
    const calc = win < 0 ? (list.length ? T.both : T.neither) :
      (over ? player[win] + T.gap : '') + (double || counter ? '' : T.sum) + tally;
    $('endb').innerHTML = roles(list) + `<p>${calc}</p><table><thead><tr><th>${T.totals}</th><th>${T.you}</th><th>${T.rival}</th></tr></thead><tbody>` +
      S.history.map(([x,y],i) => `<tr><th>${round(i+1)}</th><td>${x}</td><td>${y}</td></tr>`).join('') + '</tbody></table>';
    $('endgo').textContent = over ? T.again : T.next;
    $('endgo').onclick = () => { end.hidden = true; board.closest('.desk').inert = false; deal(over); };
    let why = win < 0 ? calc : [player[win],...list.map(y=>names[y.id]),tally].join(T.gap);
    if (over) why += T.gap + [T.totals,player[0]+' '+a,player[1]+' '+b,$('endh').textContent].join(T.gap);
    $('message').textContent = '';
    for (const c of list.flatMap(y=>y.cards))
      board.querySelectorAll('.hf').forEach(el=>{ if (el.getAttribute('aria-label')===label(c)) el.classList.add('closing'); });
    const made = [...new Set(list.flatMap(y=>y.cards))];
    CardReview.show(T,why,over?a>b:win===0,CardReview.cards(made,card),!over);
  }
  end.className = 'hanaEnd';
  function move(a) {
    if (box.open) box.close();
    if (!S.turn) Soli.played();
    H.play(S,a); run(a === 'koi');
  }
  function run(called = false) {
    write(key,{ S }); render();
    if (S.result) return finish();
    if (called) $('message').textContent = T.called[1-S.turn];
    if (S.phase === 'call') decision();
    if (waiting) return;
    const ms = S.phase === 'call' ? 1550 : called ? 1150 : S.phase === 'hand' ? 520 : 900;
    function next() {
      if (book.open || $('rulesBox').open || $('sty').open) { timer = setTimeout(next,250); return; }
      move(H.choose(H.view(S),level));
    }
    timer = Computer.schedule(next,ms);
  }
  function deal(fresh) {
    EndShow.reset(); Computer.reset(); clearTimeout(timer); S = H.start(rules,fresh ? null : S); run(); }
  $('new').onclick = () => { if (!S.result && confirm(T.sure)) deal(true); };
  $('opt').value = level;
  $('opt').onchange = () => { level = +$('opt').value; write(key + '-opt',level); };
  const panel = $('rulesBox');
  $('rules').onclick = () => {
    panel.innerHTML = `<h2>${T.rules}</h2>` + cfg.options.map(({id,label,note,values,names}) => `<label class="opt">` +
      (values ? `<span>${label}</span><select data-o="${id}">${values.map((v,i) => `<option value="${v}"${rules[id] === v ? ' selected' : ''}>${names[i]}</option>`).join('')}</select>` :
        `<input type="checkbox" data-o="${id}"${rules[id] ? ' checked' : ''}><span>${label}<small>${note}</small></span>`) + '</label>').join('') +
      `<p class="note">${T.rulesNote}</p><button class="done">${T.done}</button><p class="credit">${pack.credit}</p>`;
    panel.showModal();
  };
  panel.onclick = (e) => { if (e.target === panel || e.target.closest('.done')) panel.close(); };
  panel.onchange = ({target:b}) => {
    rules[b.dataset.o] = b.type === 'checkbox' ? b.checked : +b.value; write(key + '-rules',rules);
    if (b.dataset.o === 'months') { S.o.months = rules.months; write(key,{ S }); root.classList.toggle('noMonths',!rules.months); }
  };
  const sty = $('sty'), look = read('solicards-look',{});
  root.dataset.table = look.table || 'green';
  sty.innerHTML = '<div>' + ['green','blue','wine','night'].map((x) => `<button class="sw sw-table" data-v="${x}" aria-label="${T.styles[x]}"></button>`).join('') + '</div>';
  $('style').setAttribute('aria-label',T.style);
  $('style').onclick = () => sty.showModal();
  sty.onclick = (e) => {
    const x = e.target.dataset.v;
    if (x) { root.dataset.table = look.table = x; write('solicards-look',look); }
    if (x || e.target === sty) sty.close();
  };
  addEventListener('resize',layout);
  document.fonts.ready.then(layout);
  run();
})();
