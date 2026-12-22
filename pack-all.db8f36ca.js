 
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
 
var Pack = (() => {
  let rand = Math.random;
  const range = n => Array.from({length:n}, (_,i) => i), rank = c => c % 13, red = c => Math.floor(c / 13) % 2;
  const pick = a => a[Math.floor(rand()*a.length)];
  function shuffle(a) {
    for (let i=a.length-1;i;i--) { const j=Math.floor(rand()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; }
    return a;
  }
  function start(g, options={}, prev) {
    const o = {players:g==='gofish'?3:2, size:15, target:25, ...options}, n=o.players, stock=shuffle(range(52));
    const dealer=Math.floor(rand()*n), turn=(dealer+1)%n, seats=range(n);
    const S={g,o,turn,stock,hand:seats.map(()=>[]),points:seats.map(()=>0),history:[],moves:0};
    if (g==='speed') {
      S.totals=prev?.totals.slice() || [0,0];
      S.draw=seats.map(()=>stock.splice(0,o.size));
      S.hand=S.draw.map(d=>d.splice(0,5));
      S.piles=[[],[]]; S.ready=false; return S;
    }
    const size=g==='gofish' && n>2 ? 5 : 7;
    for (let i=0;i<size*n;i++) S.hand[(turn+i)%n].push(stock.pop());
    if (g==='gofish') { S.books=seats.map(()=>[]); seats.forEach(p=>books(S,p)); }
    else S.piles=range(8).map(i=>i<4?[stock.pop()]:[]);
    return S;
  }
  function finish(S, scores, over=true) {
    const top=Math.max(...scores), best=scores.indexOf(top);
    S.result={winner:scores.lastIndexOf(top)===best?best:-1,over};
  }
  const remove=(a,c)=>a.splice(a.indexOf(c),1);
   
  const fits=(a,b)=>[1,12].includes(Math.abs(rank(a)-rank(b)));
  const moves=(h,t)=>h.flatMap(c=>t.flatMap((x,i)=>fits(c,x)?[{c,i}]:[]));
  const plays=(S,p)=>moves(S.hand[p],S.piles.map(a=>a.at(-1)));
  const blocked=S=>!plays(S,0).length && !plays(S,1).length;
  const pace=level=>[0,3200,1950,1100][level];
  function speed(S,p,{c,i,flip}) {
    if (flip) {
      if (!blocked(S)) return false;
      if (S.stock.length<2) {
        for (const a of S.piles) S.stock.push(...a.splice(0,a.length-1));
        shuffle(S.stock);
      }
      S.piles.forEach(a=>a.push(S.stock.pop())); S.ready=true;
    } else {
      const h=S.hand[p];
      if (!h.includes(c) || !fits(c,S.piles[i]?.at(-1))) return false;
      S.piles[i].push(c); remove(h,c);
      if (S.draw[p].length) h.push(S.draw[p].pop());
      if (!h.length) {
        S.points[p]=S.hand[1-p].length+S.draw[1-p].length;
        S.totals[p]+=S.points[p]; finish(S,S.totals,S.totals[p]>=S.o.target);
      }
    }
    return true;
  }
  function race(S,p,l) {
    const h=S.hand[p], t=S.piles.map(a=>a.at(-1)), a=moves(h,t);
    if (!a.length) return null;
    if (l===1) return pick(a);
     
    function depth(hand,t,m,left) {
      const rest=hand.filter(c=>c!==m.c), tops=t.slice(); tops[m.i]=m.c;
      const next=moves(rest,tops);
      return left && next.length ? 1+Math.max(...next.map(x=>depth(rest,tops,x,left-1))) : .01*next.length;
    }
    return best(a,m=>depth(h,t,m,l===3?4:0));
  }
  function best(a,score) {
    let high=-Infinity, out;
    for (const m of a) { const v=score(m); if (v>high) { high=v; out=m; } }
    return out;
  }
   
  const count=(h,r)=>h.filter(c=>rank(c)===r).length;
  function books(S,p) {
    const made=[];
    for (let r=0;r<13;r++) if (count(S.hand[p],r)===4) {
      S.hand[p]=S.hand[p].filter(c=>rank(c)!==r); made.push(r); S.books?.[p].push(r); S.points[p]++;
    }
    return made;
  }
  function fish(S,p,{q,r}) {
    if (q===p || !S.hand[q] || !count(S.hand[p],r)) return false;
    const got=S.hand[q].filter(c=>rank(c)===r);
    S.hand[q]=S.hand[q].filter(c=>rank(c)!==r);
    const c=got.length?null:S.stock.pop(), hit=c!=null && rank(c)===r;
    S.hand[p].push(...(got.length?got:[c]));
    S.history.push({p,q,r,n:got.length,hit,made:books(S,p)});
    if (!S.stock.length || S.hand.some(h=>!h.length)) finish(S,S.points);
    else if (!got.length && !hit) S.turn=(p+1)%S.o.players;
    return true;
  }
  function ask(S,p,l) {
    const h=S.hand[p], ranks=[...new Set(h.map(rank))], others=range(S.o.players).filter(q=>q!==p);
    if (l===1) return {q:pick(others),r:pick(ranks)};
    const known=S.hand.map(()=>[]), miss=S.hand.map(()=>[]);
    for (const e of l===3?S.history:S.history.slice(-2)) {
      known[e.q][e.r]=0; miss[e.q][e.r]=1;
      known[e.p][e.r]=(known[e.p][e.r]||1)+e.n+Number(e.hit);
      if (!e.n && !e.hit) miss[e.p]=[];
      for (const r of e.made) known[e.p][r]=0;
    }
    return best(others.flatMap(q=>ranks.map(r=>({q,r}))),({q,r})=>{
      const n=count(h,r), k=known[q][r]||0;
      return (k?100+k*5:miss[q][r]?-50:0)+(l===3?S.hand[q].length-n*2+(k+n===4?30:0):0)+rand();
    });
  }
   
  const down=(c,x)=>rank(c)+1===rank(x) && red(c)!==red(x);
  function corners(h,a) {
    const out=[];
    for (let i=0;i<8;i++) {
      const x=a[i].at(-1);
      const ok=c=>x==null ? i<4 || rank(c)===12 : down(c,x);
      for (const c of h) if (ok(c)) out.push({c,i});
      for (let j=0;j<4;j++) if (a[j].length && (x!=null || i>=4) && ok(a[j][0])) out.push({j,i});
    }
    return out;
  }
  function kings(S,p,m) {
    const h=S.hand[p], a=S.piles, all=corners(h,a);
    if (m.end) {
      if (all.some(x=>x.c!=null)) return false;
      if (S.stock.length) h.push(S.stock.pop());
      S.turn=(p+1)%S.o.players;
      if (!S.stock.length && S.hand.every(b=>!corners(b,a).length)) finish(S,S.hand.map(b=>-b.length));
    } else {
      if (!all.some(x=>x.c===m.c && x.i===m.i && x.j===m.j)) return false;
      if (m.j!=null) a[m.i].push(...a[m.j].splice(0));
      else { remove(h,m.c); a[m.i].push(m.c); }
      if (!h.length) { S.points[p]=1; finish(S,S.points); }
    }
    return true;
  }
  function build(S,p,l) {
    const h=S.hand[p], a=S.piles, all=corners(h,a);
    if (!all.length) return {end:true};
    if (l===1) return pick(all.filter(m=>m.c!=null)) || (S.stock.length?{end:true}:pick(all));
    if (l===2) return all.find(m=>m.c!=null && (a[m.i].length || m.i>=4)) || all.find(m=>m.c!=null) || (S.stock.length && rand()<.2?{end:true}:all[0]);
     
    let budget=450;
    function search(h,a,d) {
      let value=-100*h.length - a.reduce((n,b,i)=>n+(b.length?rank(b.at(-1))*.1:i<4?5:0),0), move;
      if (h.length && d && --budget>0) {
        const first=a.findIndex(b=>!b.length), corner=a.findIndex((b,i)=>i>=4 && !b.length);
        const opts=corners(h,a).filter(m=>a[m.i].length || m.i===corner || (m.i===first && rank(m.c)!==12));
        opts.sort((x,y)=>Number(y.c!=null)-Number(x.c!=null) || y.i-x.i);
        for (const m of opts) {
          const b=a.slice(), hand=m.c==null?h:h.filter(c=>c!==m.c);
          b[m.i]=a[m.i].concat(m.c??a[m.j]); if (m.j!=null) b[m.j]=[];
          const v=search(hand,b,d-1).value-.1;
          if (v>value) { value=v; move=m; }
          if (value>-90 || budget<=0) break;
        }
      }
      return {value,move};
    }
    return search(h,a,7).move || all.find(m=>m.c!=null) || (S.stock.length?{end:true}:all[0]);
  }
  function play(S,p,m) {
    if (!m || S.result || (S.g!=='speed' && p!==S.turn)) return false;
    if (!({speed,gofish:fish,kings})[S.g](S,p,m)) return false;
    S.moves++; return true;
  }
  const choose=(S,p,l)=>({speed:race,gofish:ask,kings:build})[S.g](S,p,l);
  return {start,play,choose,pace,plays,blocked,corners,rank,random:f=>{rand=f;}};
})();
if (typeof module === 'object') module.exports = Pack;
 
(() => {
  const $=id=>document.getElementById(id), cfg=JSON.parse($('cfg').textContent), G=cfg.game, T=cfg.t;
  const KEY='solicards-'+G, RKEY=KEY+'-rules', OPTS=cfg.options, board=$('board'), deck=cfg.decks[0];
  const read=(k,d)=>{ try { return JSON.parse(Soli.store.getItem(k))??d; } catch { return d; } };
  const write=(k,v)=>{ try { Soli.store.setItem(k,JSON.stringify(v)); } catch {} };
  const rules={...Object.fromEntries(OPTS.map(o=>[o.id,o.def])),...read(RKEY,{})};
  const speed=G==='speed', fish=G==='gofish', quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rank=Pack.rank, suit=c=>Math.floor(c/13), ranks=['A','2','3','4','5','6','7','8','9','10','J','Q','K'], suits=['♠︎','♥︎','♣︎','♦︎'];
  const name=c=>ranks[rank(c)]+suits[suit(c)], label=c=>deck.ranks[rank(c)]+' of '+deck.suits[suit(c)];
  const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
  const saved=read(KEY,{}), wins=saved.wins||[0,0];
  let S=saved.S, level=read(KEY+'-opt',2), timer, sel={}, who=1, note='', catchNote='', due=0;
  board.classList.add('pack');
  document.documentElement.style.setProperty('--back','url('+deck.back+')');
  const back='<span class="card"><i class="back"></i></span>';
  function card(c) {
    const s=suit(c),r=rank(c);
    return `<span class="card up ${s%2?'red':''} ${r>9?'pic':''}"><i class="face" style="--s:${s};--r:${r}"><b>${ranks[r]}</b><u>${suits[s]}</u><em>${suits[s]}</em></i></span>`;
  }
  const button=(k,v,html,on=false,lit=false,title='')=>`<button data-${k}="${v}" class="${on?'chosen':''} ${lit?'lit':''}" ${title?'aria-label="'+esc(title)+'"':''}>${html}</button>`;
  const pile=n=>'<span class="stack">'+(n?back:'')+'<strong>'+n+'</strong></span>';
  const players = CardReview.seats(cfg,4,render);
  function render() {
    players.resize(S.hand.length);
    T.names = players.names;
    const h=S.hand[0], blocked=speed && Pack.blocked(S), mine=!S.result && (speed || !S.turn);
    const moves=speed?Pack.plays(S,0):fish?[]:Pack.corners(h,S.piles);
    board.dataset.turn=mine?'me':'';
    board.classList.toggle('jumbo',board.clientWidth<760 || look.cards==='big');
    let center='', prompt='', action='', seats='';
    for (let p=1;p<S.hand.length;p++) {
      const n=S.hand[p].length, text=T.names[p]+' · '+n+(n===1?' card':' cards');
      seats+=fish?button('q',p,text,who===p):'<strong class="'+(!speed && p===S.turn?'active':'')+'">'+text+'</strong>';
    }
    if (speed) {
      seats+=pile(S.draw[1].length);
      const reserves=S.stock.length-(S.ready?0:2);
      center=pile(Math.floor(reserves/2))+S.piles.map((a,i)=>button('i',i,a.length?card(a.at(-1)):back,false,moves.some(m=>m.c===sel.c && m.i===i),a.length?label(a.at(-1)):'Center pile')).join('')+pile(Math.ceil(reserves/2));
      prompt=!S.ready?'One up or down':blocked?'Both players are stuck':!moves.length?'Wait for '+T.names[1]+' to play':sel.c!=null?'Pick a center pile':'Tap a card to play';
      action=blocked?button('flip',1,S.ready?'Flip two cards':'Start'):'<strong>Draw pile · '+S.draw[0].length+'</strong>';
    } else if (fish) {
      const last=S.history.at(-1);
      const event=last ? T.names[last.p]+' asked '+(last.q?T.names[last.q]:'you')+' for '+T.plurals[last.r]+'.' : '';
      center=pile(S.stock.length)+'<div>'+ event +'<br><strong>'+esc(catchNote)+'</strong></div>';
      prompt=mine?'Tap a card to ask '+T.names[who]:T.names[S.turn]+"’s turn";
      action=mine && S.hand.length>2?'Tap a name to switch players':'';
    } else {
      center=[4,0,5,3,-1,1,7,2,6].map(i=>{
        if (i<0) return pile(S.stock.length);
        const a=S.piles[i], lit=moves.some(m=>m.i===i && (sel.c!=null?sel.c===m.c:sel.j!=null && sel.j===m.j));
        const first=a.length>1?'<small>'+name(a[0])+'</small>':'';
        return button('i',i,a.length?first+card(a.at(-1)):'<span class="empty">'+(i<4?'Any':'K')+'</span>',sel.j===i,lit,a.length?a.map(label).join(', '):i<4?'Any card':'King');
      }).join('');
      const can=moves.some(m=>m.c!=null);
      prompt=!mine?T.names[S.turn]+"’s turn":sel.c!=null || sel.j!=null?'Tap a highlighted space':can?(moves.some(m=>m.j!=null)?'Choose a card or move a pile':'Choose a card'):moves.length?'Move a pile or end your turn':'End your turn';
      if (mine && !can) action=button('end',1,S.stock.length?'Draw and end turn':'Pass');
    }
    const cards=speed?h:[...h].sort((a,b)=>rank(a)-rank(b));
    const per=h.length?Math.ceil(h.length/Math.ceil(h.length/(board.clientWidth<620?9:14))):1;
    const hand=cards.map(c=>button('c',c,card(c),sel.c===c,!fish && mine && moves.some(m=>m.c===c),label(c))).join('');
    board.innerHTML='<div class="seats">'+seats+'</div><div class="center">'+center+'</div><div class="prompt" aria-live="polite">'+esc(note||prompt)+'</div><div class="controls">'+action+'</div><div class="holding" style="--n:'+per+'">'+hand+'</div>';
    if (S.result) { board.querySelector('.prompt').textContent=''; board.querySelector('.controls').replaceChildren(); }
    if (speed && due && !blocked) {
      board.querySelector('.seats').insertAdjacentHTML('beforeend','<i class="pace"></i>');
      board.querySelector('.pace').animate([{scale:'1 1'},{scale:'0 1'}],{duration:Math.max(0,due-performance.now()),fill:'forwards'});
    }
    const cells=(speed?S.totals:S.points).map((v,p)=>'<span>'+T.names[p]+' <b>'+v+'</b></span>').join('');
    $('scoreline').innerHTML=(fish?'<span>Books</span>':'')+(speed||fish?cells:'')+(speed?'<span>Game to <b>'+S.o.target+'</b></span>':'')+
      '<span class="tally">Wins <b>'+wins[0]+'</b></span><span class="tally">Losses <b>'+wins[1]+'</b></span>';
  }
  function finish() {
    const {winner,over}=S.result, win=winner===0;
    $('endh').textContent=!over?T.handEnd:winner<0?'Tie game':win?'You win':T.names[winner]+' wins';

    $('endb').innerHTML='<table><thead><tr><th></th><th>'+(fish?'Books':speed?'This hand':'Cards left')+'</th>'+(speed?'<th>Total</th>':'')+'</tr></thead><tbody>'+
      S.hand.map((h,p)=>'<tr><th>'+T.names[p]+'</th><td>'+(fish||speed?S.points[p]:h.length)+'</td>'+(speed?'<td>'+S.totals[p]+'</td>':'')+'</tr>').join('')+'</tbody></table>';
    $('endgo').textContent=over?T.again:T.next;
    $('endgo').onclick=()=>deal(!over);
    const hands=S.hand.map((h,p)=>speed?h.concat(S.draw[p]):h);
    const why=fish ? 'Books · '+T.names.map((n,p)=>n+' '+S.points[p]).join(' · ') :
      'Cards left · '+T.names.map((n,p)=>n+' '+hands[p].length).join(' · ');
    const face=c=>CardReview.mini(rank(c),suit(c),label(c));
    const evidence=CardReview.rows(fish && S.books ? S.books.map(a=>a.flatMap(r=>[r,r+13,r+26,r+39])) : hands,T.names,face);
    $('endb').innerHTML+=evidence;
    CardReview.show(T,why,win,evidence,!over);
  }
  function next() {
    clearTimeout(timer); due=0;
    if (S.result) { players.resize(S.hand.length); T.names=players.names; finish(); }
    else if (speed && Pack.plays(S,1).length) {
      const ms=Pack.pace(level)*(1+.3*Math.random());
      due=performance.now()+Computer.delay(ms); timer=Computer.schedule(()=>move(1,Pack.choose(S,1,level)),ms);
    } else if (!speed && S.turn) timer=Computer.schedule(()=>move(S.turn,Pack.choose(S,S.turn,level)),quiet?150:fish?1600:680);
    write(KEY,{S,wins}); render();
  }
  function deal(again=false) {
    EndShow.reset(); Computer.reset();
    S=Pack.start(G,again?S.o:rules,again?S:null); sel={}; note=''; catchNote=''; who=1;
    $('end').hidden=true; board.inert=false; next();
  }
  function move(p,m) {
    const prev=S.hand[0].slice();
    if (!Pack.play(S,p,m)) { note="That doesn't fit"; sel={}; return render(); }
    if (!p) Soli.played();
    sel={}; note='';
    if (fish) {
      const e=S.history.at(-1), drawn=S.hand[0].find(c=>!prev.includes(c));
      catchNote=e.made.length?T.names[p]+' made a book of '+T.plurals[e.made[0]]+'!':
        e.n?T.names[p]+' got '+e.n+(e.n===1?' card.':' cards.')+(p || S.result?'':' Ask again!'):
        e.hit?(p || S.result?'A match!':'A match! Ask again.'):p?'Go fish!':'Go fish! You drew the '+label(drawn)+'.';
    }
    if (S.result?.over && S.result.winner>=0) wins[Number(S.result.winner!==0)]++;
    next();
  }
  board.onclick=ev=>{
    const b=ev.target.closest('button'); if (!b || board.dataset.turn!=='me') return;
    const d=b.dataset; note='';
    if (d.end || d.flip) return move(0,d);
    if (d.q) who=+d.q;
    if (d.c!=null) {
      const c=+d.c;
      if (fish) return move(0,{q:who,r:rank(c)});
      const a=(speed?Pack.plays(S,0):Pack.corners(S.hand[0],S.piles)).filter(m=>m.c===c);
      if (speed && a.length===1) return move(0,a[0]);
      if (!a.length) note='Try another card';
      sel=a.length && sel.c!==c?{c}:{};
    }
    if (d.i!=null) {
      const i=+d.i;
      if (sel.j===i) sel={};
      else if (sel.c!=null || sel.j!=null) return move(0,{...sel,i});
      else if (!speed && Pack.corners(S.hand[0],S.piles).some(m=>m.j===i)) sel={j:i};
      else note=speed?'Choose a card first':'Choose a card or a movable pile';
    }
    render();
  };
  $('hint').onclick=()=>{
    if (board.dataset.turn!=='me') return;
    const m=Pack.choose(S,0,3); note='';
    if (fish) { who=m.q; sel={c:S.hand[0].find(c=>rank(c)===m.r)}; }
    else if (m && !m.end) { sel=m; note='Tap the highlighted pile'; }
    else if (m?.end) note='End your turn';
    render();
  };
  $('new').onclick=()=>{ if (!S.moves || confirm(T.sure)) deal(); };
  const pickLevel = $('opt'); pickLevel.value = String(level); if (pickLevel.selectedIndex < 0) { pickLevel.value = '2'; level = 2; }
  pickLevel.onchange = () => { level = Number(pickLevel.value); try { Soli.store.setItem(`${KEY}-opt`, level); } catch {   } };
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
  sty.innerHTML = Object.entries({ table: ['green', 'blue', 'wine', 'night'], back: ['red', 'blue', 'green', 'black'], cards: ['classic', 'big'] }).map(([k, v]) => `<div data-row="${k}">${v.map((x) => `<button type="button" class="sw sw-${k}" data-k="${k}" data-v="${x}" aria-label="${k}: ${x}"></button>`).join('')}</div>`).join('');
  sty.onclick = (ev) => { const b = ev.target.closest('button'); if (!b) { if (ev.target === sty) sty.close(); return; } look[b.dataset.k] = b.dataset.v; try { Soli.store.setItem('solicards-look', JSON.stringify(look)); } catch {   } paint(); render(); };
  $('style').onclick = () => sty.showModal();

  if (speed) {
     
     
    function resume() {
      if (!board.inert && !document.hidden && !panel.open && !sty.open) next();
    }
    new MutationObserver(() => {
      if (board.inert) clearTimeout(timer);
      else resume();
    }).observe($('last-move'), {attributeFilter:['aria-busy']});
    for (const dialog of [panel,sty]) {
      dialog.addEventListener('beforetoggle',e=>{ if (e.newState==='open') clearTimeout(timer); });
      dialog.addEventListener('close',resume);
    }
    document.addEventListener('visibilitychange',()=>{ if (document.hidden) clearTimeout(timer); else resume(); });
  }
  addEventListener('resize',render);
  if (S) next(); else deal();
})();
