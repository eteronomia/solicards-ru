 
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
 
 
var Marias=(() => {
  const deck=Array.from({length:32},(_,i) => i), seats=[0,1,2], next=p => (p+1)%3;
  const suit=c => c>>3, rank=c => c&7, power=(c,t) => t<0 ? [0,1,2,4,5,6,3,7][rank(c)] : rank(c);
  const defaults={deals:12,nt:true,skip:false};
  let rand=Math.random;
  function shuffle(d) {
    for (let i=d.length-1;i>0;i--) { const j=Math.floor(rand()*(i+1)); [d[i],d[j]]=[d[j],d[i]]; }
    return d;
  }
  function start(o={},fore=Math.floor(rand()*3),cards=shuffle(deck.slice())) {
    const hand=[[],[],[]], a=next(fore), b=next(a);
    hand[fore]=cards.slice(0,7); hand[a]=cards.slice(7,12).concat(cards.slice(22,27));
    hand[b]=cards.slice(12,17).concat(cards.slice(27));
    return {o:{...defaults,...o},fore,hand,rest:cards.slice(17,22),turn:fore,solo:fore,phase:'trump',
      t:-1,shown:-1,game:'suit',talon:[],seven:-1,hundred:-1,mul:[1,1],trick:[],history:[],
      points:[0,0],meld:[0,0],best:[0,0],taken:[0,0,0],out:[0,0,0],last7:0};
  }
  function again(s) {
    const d=s.talon.concat(...s.history.map(h => h.map(x => x[1])),...s.hand);
    const n=2+Math.floor(rand()*29);
    return start(s.o,next(s.fore),d.slice(n).concat(d.slice(0,n)));
  }
  const pair=(h,c) => (rank(c)===4 || rank(c)===5) && h.includes(c^1);
  const canDrop=(s,c) => s.replaced || s.game!=='suit' || (c!==s.shown && rank(c)<6);
  const side=(s,p) => +(p!==s.solo);
  function options(s) {
    const {turn:p,hand,phase,game,seven,hundred,mul,solo,o,t}=s, h=hand[p];
    if (phase==='trump') return [...h,'blind'];
    if (phase==='choose') return o.nt ? ['suit','betl','durch'] : ['suit'];
    if (phase==='drop') return h.filter(c => canDrop(s,c));
    if (phase==='approve') return ['pass','take'];
    if (phase==='higher') return game==='betl' ? ['durch'] : ['betl','durch'];
    if (phase==='play') return legal(s,h);
    const a=phase==='declare' ? ['game'] : ['pass'];
    if (phase==='declare'||phase==='defend' && game==='suit') {
      if (seven<0 && h.includes(t*8)) a.push('seven');
      if (hundred<0 && h.some(c => pair(h,c))) a.push('hundred');
      if (a.length===3) a.push('both');
    }
    for (const i of [0,1]) {
      const who=i ? seven : hundred<0 ? solo : hundred;
      if (who<0 || phase==='declare') continue;
      const against=who!==solo;
      if (mul[i]===1 && (against ? phase==='reply' : phase==='defend')) a.push('f'+i);
      if (mul[i]===2 && (against ? phase==='last' : phase==='reply')) a.push('r'+i);
    }
    return a;
  }
  function approve(s) {
    s.turn=next(s.solo);
    s.phase=s.game==='durch' ? 'defend' : 'approve';
    if (!s.o.nt) { s.phase='declare'; s.turn=s.solo; }
  }
  function auction(s,x) {
    const p=s.turn,h=s.hand[p];
    if (s.phase==='drop') {
      if (!Array.isArray(x)||x.length!==2||x[0]===x[1]||!x.every(c => h.includes(c)&&canDrop(s,c))) throw Error('talon');
      s.talon=x.slice(); s.hand[p]=h.filter(c => !x.includes(c));
      if (s.replaced) s.phase='higher';
      else approve(s);
      return;
    }
    if (!options(s).includes(x)) throw Error(s.phase+' '+x);
    switch (s.phase) {
      case 'trump':
        s.shown=x==='blind' ? s.rest[0] : x; s.t=suit(s.shown);
        h.push(...s.rest); s.rest=[]; s.phase=s.o.nt ? 'choose' : 'drop'; return;
      case 'choose': case 'higher':
        s.game=x;
        if (x!=='suit') s.shown=s.t=-1;
        if (s.phase==='choose') s.phase='drop'; else approve(s);
        return;
      case 'approve':
        if (x==='take') {
          h.push(...s.talon); s.talon=[]; s.solo=p; s.shown=s.t=-1;
          s.replaced=true; s.phase='drop'; return;
        }
        s.turn=next(p);
        if (s.turn===s.solo) {
          if (s.game==='suit') s.phase='declare';
          else { s.turn=next(s.solo); s.phase='defend'; }
        }
        return;
    }
    if (x==='seven'||x==='both') s.seven=p;
    if (x==='hundred'||x==='both') { s.hundred=p; s.mul[0]=1; }
    if (/^[fr]/.test(x)) s.mul[+x[1]]*=2;
    if (s.phase==='declare') { s.phase='defend'; s.turn=next(p); return; }
     
    if (x!=='pass' && options(s).length>1) return;
    do {
      if (s.phase==='reply') { s.phase='last'; s.turn=next(s.solo); }
      else {
        s.turn=next(s.turn);
        if (s.turn===s.solo) {
          if (s.phase==='last') {
            s.skip=s.o.skip && s.game==='suit' && s.mul[0]===1 && s.seven<0 && s.hundred<0;
            s.phase=s.skip ? 'done' : 'play'; return;
          }
          s.phase='reply';
        }
      }
    } while (options(s).length===1);
  }
  const beats=(c,b,t) => suit(c)===suit(b) ? power(c,t)>power(b,t) : suit(c)===t;
  const winner=(trick,t) => trick.reduce((a,b) => beats(b[1],a[1],t) ? b : a);
  function legal(s,h=s.hand[s.turn]) {
    const {trick,t}=s;
    let a=h;
    if (trick.length) {
      const lead=suit(trick[0][1]), b=winner(trick,t)[1];
      a=h.filter(c => suit(c)===lead);
      if (!a.length) a=h.filter(c => suit(c)===t);
      if (!a.length) a=h;
      const higher=a.filter(c => beats(c,b,t));
      if (higher.length) a=higher;
    }
    return s.seven===s.turn && a.length>1 ? a.filter(c => c!==t*8) : a;
  }
  function play(s,c,sim=false) {
    const {turn:p,t,trick}=s,h=s.hand[p], k=side(s,p);
    if (!sim) {
      if (!legal(s).includes(c)) throw Error('renonc');
       
      if (trick.length || c===8*t) for (const d of deck)
        if (!legal(s,[c,d]).includes(c)) s.out[p]|=1<<d;
    }
    const m=t>=0 && pair(h,c) ? suit(c)===t ? 40 : 20 : 0;
    s.meld[k]+=m; s.best[k]=Math.max(s.best[k],m);
    h.splice(h.indexOf(c),1); trick.push([p,c,m]);
    if (trick.length<3) { s.turn=next(p); return -1; }
    const [w,b]=winner(trick,t), last=!h.length;
    s.taken[w]++;
    if (t>=0) {
      s.points[side(s,w)]+=10*(+last+trick.filter(x => rank(x[1])>=6).length);
      const seven=last && trick.find(x => x[1]===t*8);
      if (seven) s.last7=(seven[0]===s.solo ? 1 : -1)*(b===t*8 ? 1 : -1);
    }
    s.history.push(trick); s.trick=[]; s.turn=w;
    if (last) s.phase='done';
    return w;
  }
  function score(s) {
    const {t,game,solo,points,meld,best,mul,seven,hundred,last7}=s;
    const count=t<0 ? [s.taken[solo],10-s.taken[solo]] : points.map((n,i) => n+meld[i]);
    let main=1, bonus=0, quiet=false;
    if (t<0) main=game==='betl' ? count[0] ? -5 : 5 : count[1] ? -10 : 10;
    else if (!s.skip) {
      if (hundred>=0) {
        const k=side(s,hundred), n=points[k]+best[k];
        main=(k ? -4 : 4)*(n>=100 ? 1+(count[k]-100)/10 : -(100-n+meld[1-k])/10);
      } else {
        const high=Math.max(...count);
        quiet=high>=100;
        main=(count[0]>count[1] ? 1 : -1)*(quiet ? 2*(1+(high-100)/10) : 1);
      }
      if (seven<0) bonus=last7;
      else {
        const sign=seven===solo ? 1 : -1;
        bonus=sign*(last7===sign ? 2 : -2);
      }
    }
    const red=t===1 ? 2 : 1;
    main*=red*mul[0]; bonus*=red*mul[1];
    const net=main+bonus;
    return {count,main,bonus,quiet,delta:seats.map(p => p===solo ? net*2 : -net || 0)};
  }
  const move=(s,x) => s.phase==='play' ? play(s,x) : auction(s,x);
   
  function view(s,p=s.turn) {
    const {phase,o,turn,fore,solo,game,replaced,seven,hundred,mul,trick,history,out,points,meld,best,taken,last7}=s;
    const visible=p===fore || !['trump','choose','drop','approve'].includes(phase);
    return {phase,o,turn,fore,solo,game,replaced,seven,hundred,mul,trick,history,out,points,meld,best,taken,last7,
      shown:visible ? s.shown : -1,t:visible ? s.t : -1,hand:{[p]:s.hand[p]},
      talon:p===solo && phase==='play' ? s.talon : null};
  }
   
   
  function sampler(v) {
    const {turn:p,solo,t,shown,seven,trick,history,out,talon}=v, a=next(p), b=next(a);
    const past=history.flat().concat(trick), seen=new Set([...past.map(x => x[1]),...v.hand[p],...talon||[]]);
    const fixed=new Map([[shown,solo],[8*t,seven]]);
    for (const [q,c,m] of past) if (m) fixed.set(c^1,q);
    const cards=deck.filter(c => !seen.has(c)), masks=[], need=Array(8).fill(0);
    for (const c of cards) {
      const owner=fixed.get(c);
      let m=owner>=0 ? owner===a ? 1 : 2 : (out[a]>>c&1 ? 0 : 1)|(out[b]>>c&1 ? 0 : 2)|(!talon && (t<0||rank(c)<6) ? 4 : 0);
      masks[c]=m;
      for (let i=1;i<8;i++) if ((m&i)===m) need[i]++;
    }
    const size=q => 10-history.length-Number(trick.some(x => x[0]===q));
    return () => {
      const hand=[[],[],[]], pile=[], n=need.slice(), space=[size(a),size(b),talon ? 0 : 2];
      hand[p]=v.hand[p];
      for (const c of shuffle(cards)) {
        const mask=masks[c];
        let choices=mask;
        for (let i=1;i<7;i++) {
          if ((mask&i)===mask) n[i]--;
          else if (n[i]===((i&1 ? space[0] : 0)+(i&2 ? space[1] : 0)+(i&4 ? space[2] : 0))) choices&=~i;
        }
        const u=choices&1 ? space[0] : 0, w=choices&2 ? space[1] : 0;
        const x=rand()*(u+w+(choices&4 ? space[2] : 0)), j=x<u ? 0 : x<u+w ? 1 : 2;
        if (!choices || !space[j]) throw Error('inconsistent play');
        space[j]--; (j===2 ? pile : hand[j ? b : a]).push(c);
      }
      return {hand,talon:talon||pile};
    };
  }
  const maxBy=(a,f) => { let x, hi=-Infinity; for (const y of a) { const n=f(y); if (n>hi) { hi=n; x=y; } } return x; };
  function policy(s,a) {
    const {t,turn:p,solo,trick,game}=s, mine=p===solo;
    if (a.length===1) return a[0];
    const b=trick.length && winner(trick,t);
    return maxBy(a,c => {
      const r=power(c,t), trump=suit(c)===t;
      if (t<0) {
        const high=(game==='durch')===mine;
        return (!b ? high : beats(c,b[1],t) ? !high : high) ? r : -r;
      }
      if (!b) return (r===7 ? 10 : r===6 ? -9 : -r)+(trump ? mine ? 4 : -5 : 0);
      const win=beats(c,b[1],t), home=win || (!mine && b[0]!==solo);
      return (r>=6 ? home ? 10 : -15 : 0)-r-(trump && !r ? 3 : 0);
    });
  }
  function rollout(v,hand,c) {
    const s={...v,hand:hand.map(h => h.slice()),trick:v.trick.slice(),history:v.history.slice(),
      points:v.points.slice(),meld:v.meld.slice(),best:v.best.slice(),taken:v.taken.slice()};
    while (true) {
      play(s,c,true);
      if (s.phase==='done') break;
      c=policy(s,legal(s));
    }
    const r=score(s);
    return r.delta[v.solo]+(v.t<0 ? 0 : .025*(r.count[0]-r.count[1]));
  }
  function choose(v,a) {
    const sample=sampler(v), scores=Array(32).fill(0);
    for (let i=0;i<16;i++) {
      const {hand}=sample();
      for (const c of a) scores[c]+=rollout(v,hand,c);
    }
    return maxBy([policy(v,a),...a],c => scores[c]*(v.turn===v.solo ? 1 : -1));
  }
  function decide(s,level) {
    const v=view(s),{turn:p,t,solo,phase,game}=v,h=v.hand[p],a=options(v);
    const random=xs => xs[Math.floor(rand()*xs.length)];
    if (phase==='drop') {
      if (level===1) return shuffle(a).slice(0,2);
      const high=game==='durch'||v.replaced && (game==='betl'||h.map(c => power(c,-1)).sort((x,y) => y-x).slice(0,10).reduce((x,y) => x+y,0)>=53);
      const loss=c => game==='suit' && !v.replaced ? (suit(c)===t ? 20 : 0)+(pair(h,c) ? 12 : 0)+
        3*h.filter(d => suit(d)===suit(c)).length+rank(c) : power(c,-1)*(high ? 1 : -1);
      return a.sort((x,y) => loss(x)-loss(y)).slice(0,2);
    }
    if (a.length===1) return a[0];
    if (phase==='play') return level===1 ? random(a) : level===2 ? policy(v,a) : choose(v,a);
    if (phase==='trump') return level===1 ? random(h) : maxBy(h,c => h.reduce((n,d) => n+(suit(c)===suit(d) ?
      5+rank(d)+(pair(h,d) ? 4 : 0) : 0),0)-rank(c)*.01);
    if (level===1) return a[0];
    if (['approve','choose','higher'].includes(phase)) {
      const sorted=h.map(c => power(c,-1)).sort((x,y) => x-y), sum=l => l.reduce((x,y) => x+y,0);
      const betl=sum(sorted.slice(0,10))<=20 && game==='suit', durch=sum(sorted.slice(-10))>=53;
      if (phase==='approve') return betl||durch ? 'take' : 'pass';
      return durch ? 'durch' : betl ? 'betl' : a[0];
    }
    if (t<0) return 'pass';
    const tr=h.filter(c => suit(c)===t), aces=h.filter(c => rank(c)===7).length;
    const strength=tr.length+aces+Number(tr.some(c => pair(h,c)))*2;
    const has=x => a.includes(x);
    if (strength>=9 && has('hundred')) return has('both') && tr.length>=5 ? 'both' : 'hundred';
    if (has('seven') && tr.length>=5) return 'seven';
    if (phase==='declare') return 'game';
    if (has('f1') && tr.length>=3) return 'f1';
    if (has('r1') && tr.length>=6) return 'r1';
    if (has('f0') && (v.hundred>=0 ? strength>=4 : strength>=6)) return 'f0';
    if (has('r0') && strength>=8) return 'r0';
    return 'pass';
  }
  return {deck,seats,next,suit,rank,power,defaults,start,again,move,legal,options,score,view,sampler,decide,random:f => rand=f};
})();
if (typeof module!=='undefined') module.exports=Marias;
 
 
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
  const $=id => document.getElementById(id), cfg=JSON.parse($('cfg').textContent), T=cfg.t, R=Marias, view=deckView(cfg);
  const board=$('board'), KEY='solicards-marias', RKEY=KEY+'-rules', OPTS=cfg.options;
  const read=(k,d) => { try { return JSON.parse(Soli.store.getItem(k))??d; } catch { return d; } };
  const write=(k,v) => { try { Soli.store.setItem(k,JSON.stringify(v)); } catch {   } };
  const rules={...R.defaults,...read(RKEY,{})}, quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const players=CardReview.seats(cfg,3,render);
  T.names=players.names;
  const name=p => T.names[p], signed=n => n>0 ? '+'+n : String(n), esc=s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;');
  const saved=read(KEY,{});
  let S=saved.S||R.start(rules), sheet=saved.sheet||[], level=read(KEY+'-opt',2);
  let picks=[], collect=false, timer, hint;
  const save=() => write(KEY,{S,sheet});
  const totals=() => R.seats.map(p => sheet.reduce((v,r) => v+r.delta[p],0));
  const add=(tag,cls) => { const e=document.createElement(tag); e.className=cls; board.append(e); return e; };
  const tags=R.seats.map(() => add('span','tag')), box=add('div','pick'), call=add('div','ma-call');
  const su=R.suit, rk=c => [6,7,8,10,11,12,9,0][R.rank(c)], label=c => view.label(rk(c),su(c));
  call.setAttribute('role','status'); box.setAttribute('aria-live','polite');
  const cards=R.deck.map(c => {
    const e=add('div','card'+(su(c)%2 ? ' red' : '')+(rk(c)>9 ? ' pic' : ''));
    e.dataset.c=c;
    e.innerHTML='<i class="face" style="--s:'+su(c)+';--r:'+rk(c)+'"><b></b><u></u><em></em></i><i class="back"></i>';
    e.onclick=() => tap(c);
    e.onkeydown=ev => { if (ev.key==='Enter'||ev.key===' ') { ev.preventDefault(); tap(c); } };
    return e;
  });
  function dress() {
    view.dress();
    cards.forEach((e,c) => {
      const col=rk(c), rank=view.pack.indices?.[col] ?? (col>=10 ? view.pack.letters[col-10] : col ? col+1 : 'A');
      view.face(e,rank,view.symbols[su(c)]);
    });
  }
  const part=i => i ? T.seven : S.t<0 ? T[S.game] : S.hundred>=0 ? T.hundred : T.game;
  function contract() {
    const {phase,solo,t,fore,game,seven,hundred,mul}=S, start=['trump','choose','drop','approve','higher'].includes(phase);
    const trump=t<0 ? '' : view.pack.indices[rk(S.shown)]+view.text(view.symbols[t])+' '+view.suit(t);
    if (start) {
      if (phase==='trump') return '';
      if (phase==='higher'||phase==='drop' && S.replaced) return name(solo)+' · '+T.talon;
      return name(solo)+' · '+(game!=='suit' ? T[game] : fore ? T.suit+' · '+T.hidden : trump);
    }
    const item=(p,i) => part(i)+(p>=0 && p!==solo ? ' '+T.against : '')+(mul[i]>1 ? ' ×'+mul[i] : '');
    return [name(solo),trump,phase==='declare' ? T.suit : item(hundred,0),seven>=0 ? item(seven,1) : ''].filter(Boolean).join(' · ');
  }
  function ask(a) {
    const {phase}=S;
    const button=(x,text,off=false) => '<button data-a="'+x+'"'+(off ? ' disabled' : '')+'>'+text+'</button>';
    const title='<p>'+(phase==='defend' && !a.some(x => x[0]==='f') ? T.declare : T[phase])+'</p>';
    if (phase==='trump') return title+'<span>'+T.blindNote+'</span>'+button('blind',T.blind);
    if (phase==='drop') return title+'<span>'+(S.t<0 ? T.free : T.ban)+'</span>'+button('bury',T.bury+' '+picks.length+'/2',picks.length<2);
    return title+a.map(x => {
      const text=/^[fr]/.test(x) ? (x[0]==='f' ? 'Flek' : 'Re')+' · '+part(+x[1]) :
        T[x]+(phase==='defend' && ['hundred','seven','both'].includes(x) ? ' '+T.against : '');
      return button(x,text);
    }).join('');
  }
  function render() {
    const W=board.clientWidth, cx=W/2, room=Soli.height()-board.getBoundingClientRect().top-scrollY-64;
    const narrow=W<680, H=Math.max(520,Math.min(room,710)), split=narrow && S.hand[0].length>6;
    const cols=narrow ? 6 : S.hand[0].length>10 ? 12 : 10;
    const cw=Math.min(105,(W-12)/cols-5,(H-180)/(narrow ? 6.1 : 4.9)), ch=cw*view.pack.ratio;
    const top=ch*.48, low=H-ch-7-(split ? ch+10 : 0), cy=(top+90+low-44)/2;
    const play=S.phase==='play'||collect, me=!collect && !S.turn && S.phase!=='done';
    board.style.height=H+'px'; board.style.setProperty('--cw',cw+'px'); board.style.setProperty('--ch',ch+'px');
    view.layout(cw,false);
    board.dataset.turn=me ? 'me' : ''; board.dataset.phase=S.phase;
    const a=me ? R.options(S) : [], put=new Map(), active=me && ['trump','drop','play'].includes(S.phase);
    function row(h,x,y,w,z) {
      const step=Math.min(cw+5,(w-cw)/Math.max(1,h.length-1));
      h.forEach((c,i) => put.set(c,[x-cw/2+(i-(h.length-1)/2)*step,y,z+i]));
    }
    const t=S.phase==='trump' ? 0 : S.t;
    const mine=S.hand[0].slice().sort((a,b) => su(a)-su(b)||R.power(a,t)-R.power(b,t));
    const cut=split ? Math.ceil(mine.length/2) : mine.length;
    row(mine.slice(0,cut),cx,low,W-10,300); row(mine.slice(cut),cx,low+ch+10,W-10,320);
    for (const p of [1,2]) row(S.hand[p],W*(p===1 ? .25 : .75),top-ch,Math.min(W*.42,cw*3.6),100);
    const trick=(collect || S.phase==='done') && S.history.length ? S.history.at(-1) : S.trick;
    for (const [p,c] of trick) put.set(c,[cx-cw/2+[0,-1.12,1.12][p]*cw,cy-ch*(p ? .84 : .16),400]);
    cards.forEach((e,c) => {
      const pos=put.get(c); e.hidden=!pos;
      if (!pos) return;
      const [x,y,z]=pos, own=z>=300 && z<400, face=z>=300, enabled=own && active && a.includes(c);
      e.style.transform='translate('+x+'px,'+y+'px)'; e.style.zIndex=z;
      e.classList.toggle('up',face); e.classList.toggle('mine',enabled); e.classList.toggle('sel',picks.includes(c));
      e.classList.toggle('no',own && active && !enabled);
      e.setAttribute('aria-label',face ? label(c) : T.back); e.tabIndex=enabled ? 0 : -1;
      e.setAttribute('role',enabled ? 'button' : 'img');
    });
    tags.forEach((e,p) => {
      e.style.left=(p ? W*(p===1 ? .25 : .75) : cx)+'px'; e.style.top=(p ? top+18 : low-26)+'px';
      e.classList.toggle('on',S.turn===p && !collect);
      const m=trick.find(x => x[0]===p)?.[2], k=+(p!==S.solo);
      const note=m ? T.meld+' +'+m : play ? S.t<0 ? T.tricks+' '+S.taken[p] :
        (k ? T.defence+' ' : '')+(S.points[k]+S.meld[k]) : p===S.fore ? 'Forhont' : '';
      e.textContent=name(p)+(note ? ' · '+note : '');
    });
    box.hidden=!me||play; box.innerHTML=box.hidden ? '' : ask(a); box.style.top=cy+'px';
    call.style.top=(top+39)+'px'; call.innerHTML=contract();
    if (!box.hidden) {
      const min=call.offsetTop+(call.textContent ? call.offsetHeight+6 : 0), max=low-46;
      box.style.top=((min+max)/2)+'px';
    }
    $('scoreline').innerHTML='<span>'+T.round+' '+(sheet.length+Number(!S.listed))+' / '+S.o.deals+'</span>'+
      totals().map((n,p) => '<span>'+name(p)+' <b>'+n+'</b></span>').join('');
  }
  function finish() {
    const r=R.score(S);
    if (!S.listed) { sheet.push({delta:r.delta}); S.listed=true; save(); }
    render();
    const total=totals(), over=sheet.length===S.o.deals, high=Math.max(...total), winner=total.indexOf(high);
    const heading=total.lastIndexOf(high)!==winner ? T.draw : T.winner+' · '+name(winner);
    const row=(x,a) => '<tr><th>'+x+'</th>'+a.map(n => '<td>'+n+'</td>').join('')+'</tr>';
    const count=S.skip ? T.skip : (S.t<0 ? T.tricks : T.points)+' · '+name(S.solo)+' '+r.count[0]+' / '+T.defence+' '+r.count[1];
    const main=(r.quiet ? T.quiet : part(0))+' '+signed(r.main);
    const seven=r.bonus ? ' · '+(S.seven<0 ? T.silent : T.seven)+' '+signed(r.bonus) : '';
    $('endh').textContent=over ? heading : T.handEnd;
    $('endb').innerHTML='<p>'+contract()+'</p><div>'+count+'</div><p class="ma-net">'+T.each+' · '+main+seven+'</p>'+
      '<table><thead>'+row('',T.names)+'</thead><tbody>'+row(T.round+' '+sheet.length,r.delta.map(signed))+row(T.total,total.map(signed))+'</tbody></table>';
    $('endgo').textContent=over ? T.match : T.next;
    $('endgo').onclick=() => start(over);
    const face=c=>CardReview.mini(rk(c),su(c),label(c));
    const tricks=S.history.map((trick,i)=>({trick,winner:S.history[i+1]?.[0][0] ?? S.turn}));
    $('endb').innerHTML+=CardReview.tricks(tricks,T.names,face,(trick,i)=>S.t<0 ? 1 :
      10*(trick.filter(x=>R.rank(x[1])>=6).length + Number(i===tricks.length-1)));
    CardReview.show(T,$('endb').querySelector('p').textContent+' · '+count,over ? winner===0 && total.lastIndexOf(high)===0 : r.delta[0]>0,'',!over);
  }
  function start(fresh) {
    EndShow.reset(); Computer.reset();
    clearTimeout(timer); collect=false; picks=[];
    if (fresh) sheet=[];
    S=fresh ? R.start(rules) : R.again(S);
    $('end').hidden=true; advance();
  }
  function advance() {
    collect=false; save(); render();
    if (S.phase==='done') return finish();
    if (S.turn) timer=Computer.schedule(() => step(R.decide(S,level)),quiet ? 100 : S.phase==='play' ? 650 : 480);
  }
  function step(x) {
    if (!S.turn) Soli.played();
    const w=R.move(S,x);
    picks=[];
    if (w>=0) {
      save(); collect=true; render(); timer=setTimeout(advance,quiet ? 240 : 1150);
    } else advance();
  }
  function tap(c) {
    if (collect || S.turn || !cards[c].classList.contains('mine') || cards[c].hidden) return;
    if (S.phase==='drop') {
      if (picks.includes(c)) picks=picks.filter(x => x!==c);
      else if (picks.length<2) picks.push(c);
      render();
    } else step(c);
  }
  box.onclick=ev => {
    const id=ev.target.closest('button')?.dataset.a;
    if (id && !S.turn && !collect) step(id==='bury' ? picks : id);
  };
  $('hint').onclick=() => {
    if (collect || S.turn || S.phase==='done') return;
    const x=R.decide(S,3);
    if (S.phase==='drop') { picks=x.slice(); return render(); }
    const e=typeof x==='number' ? cards[x] : box.querySelector('[data-a="'+x+'"]');
    clearTimeout(hint); board.querySelector('.hint')?.classList.remove('hint');
    e.classList.add('hint'); hint=setTimeout(() => e.classList.remove('hint'),1350);
  };
  $('new').textContent=T.match;
  $('new').onclick=() => { if ((!sheet.length && S.phase==='trump') || confirm(T.sure)) start(true); };
  $('opt').value=level;
  $('opt').onchange=() => { level=Number($('opt').value); write(KEY+'-opt',level); render(); };
  const panel = $('rulesBox');
  if (panel) {
    const fill = () => { panel.innerHTML = `<h2>${esc(T.rules)}</h2>${OPTS.map((o) => (o.values ? `<label class="opt"><span>${esc(o.label)}${o.note ? `<small>${esc(o.note)}</small>` : ''}</span><select data-o="${o.id}">${o.values.map((v, i) => `<option value="${v}"${String(rules[o.id]) === String(v) ? ' selected' : ''}>${esc(o.names?.[i] ?? v)}</option>`).join('')}</select></label>` : `<label class="opt"><input type="checkbox" data-o="${o.id}"${rules[o.id] ? ' checked' : ''}> <span>${esc(o.label)}${o.note ? `<small>${esc(o.note)}</small>` : ''}</span></label>`)).join('')}<p class="note">${esc(T.rulesNote)}</p><button type="button" class="done">${esc(T.done)}</button>`; };
    $('rules').onclick = () => { fill(); panel.showModal(); };
    panel.addEventListener('click', (ev) => { if (ev.target === panel || ev.target.closest('.done')) panel.close(); });
    panel.addEventListener('change', (ev) => { const o = ev.target.dataset.o; if (!o) return; rules[o] = ev.target.type === 'checkbox' ? ev.target.checked : Number(ev.target.value); try { Soli.store.setItem(RKEY, JSON.stringify(rules)); } catch {   } });
  }
  const root = document.documentElement, look = { table: 'green', back: 'red', cards: 'classic' }; try { Object.assign(look, JSON.parse(Soli.store.getItem('solicards-look') || '{}')); } catch {   }
  const paint = () => { for (const k in look) root.dataset[k] = look[k]; }; paint();
  const sty = $('sty');
  sty.innerHTML = Object.entries({ table: ['green', 'blue', 'wine', 'night'], back: ['red', 'blue', 'green', 'black'], cards: ['classic', 'big'] }).map(([k, v]) => `<div data-row="${k}">${v.map((x) => `<button type="button" class="sw sw-${k}" data-k="${k}" data-v="${x}" aria-label="${T.styles[k]} · ${T.styles[x]}"></button>`).join('')}</div>`).join('');
  sty.onclick = (ev) => { const b = ev.target.closest('button'); if (!b) { if (ev.target === sty) sty.close(); return; } look[b.dataset.k] = b.dataset.v; try { Soli.store.setItem('solicards-look', JSON.stringify(look)); } catch {   } paint(); render(); };
  dress();
  view.palette(() => { dress(); render(); });
  $('style').setAttribute('aria-label',T.style);
  $('style').onclick = () => sty.showModal();

  $('end').classList.add('marias-end');
  addEventListener('resize',render);
  advance();
  requestAnimationFrame(() => requestAnimationFrame(() => board.classList.add('ready')));
})();
