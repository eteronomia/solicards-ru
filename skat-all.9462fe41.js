 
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
 
 
var Skat = (() => {
  const deck = Array.from({length:32},(_,i) => i), seats = [0,1,2], next = p => (p+1)%3;
  const suit = c => c<4 ? c : Math.floor((c-4)/7), rank = c => c<4 ? 3 : [0,4,1,2,5,6,7][(c-4)%7];
  const eyes = deck.map(c => c<4 ? 2 : [11,10,4,3,0,0,0][(c-4)%7]), sum = a => a.reduce((n,c) => n+eyes[c],0);
  const games = [0,1,2,3,4,5], base = [12,11,10,9,24], fixed = [23,35,46,59];
  const color = games.map(t => deck.map(c => t!==5 && (c<4 || suit(c)===t) ? -1 : suit(c)));
  const order = games.map(t => deck.map(c => t===5 ? suit(c)*8+rank(c) : color[t][c]<0 ? c : 32+c));
  const trumps = base.map((_,t) => deck.filter(c => color[t][c]<0));
  const bids = [...new Set(fixed.concat(...base.map((b,t) => deck.slice(2,trumps[t].length+8).map(n => n*b))))].sort((a,b) => a-b);
  const defaults = {deals:12,seeger:false,ramsch:false};
  let rand = Math.random;
  function shuffle(d) {
    for (let i=d.length-1;i>0;i--) { const j=Math.floor(rand()*(i+1)), c=d[i]; d[i]=d[j]; d[j]=c; }
    return d;
  }
  function start(o={}, dealer=Math.floor(rand()*3), cards=shuffle(deck.slice())) {
    const hand=[[],[],[]], fore=next(dealer), middle=next(fore);
    let i=0, skat;
    for (const n of [3,4,3]) {
      for (const p of [fore,middle,dealer]) hand[p].push(...cards.slice(i,i+=n));
      if (!skat) skat=cards.slice(i,i+=2);
    }
    return {o:{...defaults,...o}, dealer,fore,hand,skat,phase:'bid',turn:middle,hear:fore,ask:middle,
      bid:0,held:[0,0,0],calls:['','',''],solo:-1,blind:false,t:4,ann:0,trick:[],history:[],voids:[0,0,0],points:[0,0,0],taken:[0,0,0]};
  }
  const offer = s => s.turn===s.hear && s.bid ? s.bid : bids[bids.indexOf(s.bid)+1];
  function bid(s,yes) {
    const p=s.turn, answer=p===s.hear && s.bid>0, n=offer(s);
    if (yes && !n) throw Error('Reizwert');
    s.calls[p]=yes ? answer ? 'Ja '+n : String(n) : 'Passe';
    if (yes) {
      s.bid=s.held[p]=n;
      if (s.ask!==s.hear) { s.turn=answer ? s.ask : s.hear; return; }
    } else {
      const first=s.ask!==s.dealer && s.ask!==s.hear;
      if (answer) s.hear=s.ask;
      if (first) { s.turn=s.ask=s.dealer; return; }
      if (!s.bid && s.ask===s.dealer) { s.turn=s.ask=s.fore; return; }
    }
    if (!s.bid) { s.phase=s.o.ramsch ? 'play' : 'done'; s.turn=s.fore; return; }
    s.phase='take'; s.turn=s.solo=s.hear;
  }
  function take(s,blind) {
    s.blind=blind;
    if (!blind) { s.hand[s.solo].push(...s.skat); s.skat=[]; }
    s.phase=blind ? 'declare' : 'press';
  }
  function press(s,pair) {
    const h=s.hand[s.solo];
    if (pair.length!==2 || pair[0]===pair[1] || !pair.every(c => h.includes(c))) throw Error('Skat');
    s.skat=pair.slice(); s.hand[s.solo]=h.filter(c => !pair.includes(c)); s.phase='declare';
  }
  const allowed = (s,t,a) => t===5 ? (a===0 || a===3) && fixed[+s.blind+2*(a===3)]>=s.bid :
    base[t] && (!a || s.blind && a>=1 && a<=3);
  function declare(s,t,ann=0) {
    if (!allowed(s,t,ann)) throw Error('Ansage');
    Object.assign(s,{t,ann,phase:'play',turn:s.fore});
  }
  function legal(s,p=s.turn) {
    const h=s.hand[p], f=color[s.t];
    if (!s.trick.length) return h.slice();
    const a=h.filter(c => f[c]===f[s.trick[0][1]]);
    return a.length ? a : h.slice();
  }
  const beats = (t,c,b) => color[t][c]===color[t][b] ? order[t][c]<order[t][b] : color[t][c]===-1;
  function play(s,c) {
    const p=s.turn, h=s.hand[p], f=color[s.t];
    if (!legal(s).includes(c)) throw Error('Bedienen');
    if (s.trick.length && f[c]!==f[s.trick[0][1]]) s.voids[p]|=1<<(1+f[s.trick[0][1]]);
    h.splice(h.indexOf(c),1); s.trick.push([p,c]); s.turn=next(p);
    if (s.trick.length<3) return -1;
    const w=s.trick.reduce((a,b) => beats(s.t,b[1],a[1]) ? b : a)[0];
    for (const [,x] of s.trick) s.points[w]+=eyes[x];
    s.taken[w]++; s.history.push(s.trick); s.trick=[]; s.turn=w;
    if (s.history.length===10 || s.t===5 && w===s.solo) s.phase='done';
    return w;
  }

  function spitzen(h,t) {
    const top=h.includes(0), i=trumps[t].findIndex(c => h.includes(c)!==top);
    return (top ? 1 : -1)*(i<0 ? trumps[t].length : i);
  }
  function value(t,m,blind,a,pts=61,k=5) {
    if (t===5) return {value:fixed[+blind+2*(a===3)],steps:[]};
    const steps=['Spiel'];
    if (blind) steps.push('Hand');
    if (a || pts>=90 || pts<=30) steps.push('Schneider');
    if (a) steps.push('angesagt');
    if (a>=2 || k===10 || !k) steps.push('Schwarz');
    if (a>=2) steps.push('angesagt');
    if (a===3) steps.push('Ouvert');
    return {m,steps,value:(Math.abs(m)+steps.length)*base[t]};
  }
  function settle(s,m,pts,k) {
    const {t,ann,solo}=s, r=value(t,m,s.blind,ann,pts,k), over=r.value<s.bid;
    const win=!over && (t===5 ? !k : ann>=2 ? k===10 : pts>=(ann ? 90 : 61));
    const cost=over ? Math.ceil(s.bid/base[t])*base[t] : r.value, raw=win ? cost : -2*cost;
    const delta=seats.map(p => p===solo ? raw+(s.o.seeger ? win ? 50 : -50 : 0) : s.o.seeger && !win ? 40 : 0);
    return {...r,pts,k,over,win,cost,raw,delta};
  }
  function ramsch(points,taken) {
    const high=Math.max(...points), through=taken.indexOf(10);
    return points.map((n,p) => through>=0 ? p===through ? 120 : 0 : n!==high || high===40 ? 0 : -high*(taken.includes(0) ? 2 : 1));
  }
  function score(s) {
    if (s.solo<0) {
      if (!s.o.ramsch) return {delta:[0,0,0]};
      const points=s.points.slice(); points[s.turn]+=sum(s.skat);
      return {points,delta:ramsch(points,s.taken)};
    }
    const p=s.solo,h=s.skat.concat(s.history.flat().filter(x => x[0]===p).map(x => x[1]));
    return settle(s,s.t===5 ? 0 : spitzen(h,s.t),s.points[p]+sum(s.skat),s.taken[p]);
  }

   
   
  function view(s,p) {
    const {fore,t,ann,blind,solo,held,bid,voids,points,taken,trick,history}=s;
    return {p,h:s.hand[p],open:ann===3 && solo!==p ? s.hand[solo] : null,
      bury:p===solo && !blind && (s.phase==='play' || s.phase==='declare') ? s.skat : null,
      fore,t,ann,blind,solo,held,bid,voids,points,taken,trick,history};
  }
  const unseen = h => deck.filter(c => !h.includes(c));
  function best(a,fn) {
    let v=-Infinity, pick;
    for (const x of a) { const n=fn(x); if (n>v) { v=n; pick=x; } }
    return pick;
  }
   
  function strength(h,t) {
    if (t===5) {
      let holes=0;
      for (let s=0;s<4;s++) {
        const a=h.filter(c => suit(c)===s).map(rank).sort((x,y) => y-x);
        for (let i=0;i<a.length;i++) holes+=Math.max(0,7-i*2-a[i]);
      }
      return 10-holes*1.6;
    }
    let n=0,j=0;
    for (const c of h) {
      if (c<4) { j++; n+=1.55-c*.19; }
      else if (color[t][c]<0) n+=1+eyes[c]*.04;
      else if (eyes[c]===11) n+=1.55;
      else if (eyes[c]===10) n+=h.includes(c-1) ? 1.4 : h.some(x => x!==c && color[t][x]===suit(c)) ? .55 : .12;
    }
    return n+(t===4 ? j*.38-1 : 0);
  }
  function bury(h,t) {
    const f=color[t], a=h.slice(), pair=[];
    for (let i=0;i<2;i++) {
      const c=best(a,x => {
        if (t===5) return strength(a.filter(y => x!==y),5);
        if (f[x]<0) return -40+order[t][x]/32;
        const lone=!a.some(y => x!==y && f[x]===f[y]);
        return (eyes[x]===11 ? -15 : eyes[x]===10 && a.includes(x-1) ? -6 : eyes[x])+(lone ? 6 : 0);
      });
      pair.push(c); a.splice(a.indexOf(c),1);
    }
    return pair;
  }
   
   
  function policy(h,t,p,d,n,b,w,pot,lead) {
    const f=color[t], partner=w!==d && p!==d && d>=0;
    let score=-Infinity,pick=-1,follow=false;
    for (const c of h) {
      const same=n && f[c]===f[lead];
      if (same && !follow) { follow=true; score=-Infinity; }
      if (!same && follow) continue;
      const tr=f[c]<0, val=eyes[c], high=t===5 ? 7-rank(c) : tr ? 12-trumps[t].indexOf(c) : 7-(c-4)%7;
      let v;
      if (t===5 || d<0) {
        const wantLow=d<0 || p===d, win=n && beats(t,c,b);
        v=!n ? -high : wantLow ? win ? -20-high : 20+high+val : w===d && !win ? 30+high : -high;
      } else if (!n) {
        let len=0;
        for (const x of h) if (f[x]===f[c]) len++;
        v=tr ? p===d ? 14+high : -high :
          (val===11 ? 14 : val===10 ? -5 : 6-val)+(p===d ? 0 : next(p)===d ? len : -len);
      } else if (partner && (n===2 || f[b]<0 || eyes[b]===11)) v=val*2-high*.2;
      else if (beats(t,c,b)) v=(tr && !same && pot<4 ? 1 : 20)+(n===2 ? val-high*.35 : high);
      else v=-val-high*.25;
      if (v>score) { score=v; pick=c; }
    }
    return pick;
  }
  function current(t,trick) {
    let b=-1,w=-1,pot=0;
    for (const [q,c] of trick) { pot+=eyes[c]; if (b<0 || beats(t,c,b)) { b=c; w=q; } }
    return {b,w,pot};
  }
   
  function rollout(hands,t,d,p,pts,k,trick=[],first=-1) {
    const a=hands.map(h => h.slice());
    let {b,w,pot}=current(t,trick), n=trick.length, lead=n ? trick[0][1] : -1;
    while (a[p].length) {
      const h=a[p], c=first>=0 ? first : policy(h,t,p,d,n,b,w,pot,lead);
      first=-1; h.splice(h.indexOf(c),1); pot+=eyes[c];
      if (!n) lead=c;
      if (!n || beats(t,c,b)) { w=p; b=c; }
      if (++n===3) {
        if (d<0) { pts[w]+=pot; k[w]++; }
        else if (w===d) { pts+=pot; k++; if (t===5) break; }
        p=w; pot=n=0;
      } else p=next(p);
    }
    return {pts,k,last:w};
  }

  function limit(v,level) {
    const {h,p,fore}=v, t=best(games,x => strength(h,x)), m=t===5 ? 0 : spitzen(h,t);
    if (level<3) return strength(h,t)<(level===1 ? 6 : 7.6) ? 0 : value(t,m,false,0).value;
     
     
    const pool=unseen(h), a=[[],[],[]], trials=40, wins=new Map();
    for (let i=0;i<trials;i++) {
      shuffle(pool);
      const full=h.concat(pool[0],pool[1]), pair=bury(full,t);
      a[p]=full.filter(c => !pair.includes(c)); a[next(p)]=pool.slice(2,12); a[next(next(p))]=pool.slice(12);
      const {pts,k}=rollout(a,t,p,fore,sum(pair),0);
      if (t===5 ? k : pts<61) continue;
      const n=value(t,t===5 ? 0 : spitzen(full,t),false,0,pts,k).value;
      wins.set(n,(wins.get(n)||0)+1);
    }
    let total=0;
    for (const n of [...wins.keys()].sort((a,b) => b-a)) {
      total+=wins.get(n);
      if (total>=trials*.68) return n;
    }
    return 0;
  }
  function plans(v,level) {
    const {h,p,bid,fore,blind}=v, full=v.bury ? h.concat(v.bury) : h;
    const pool=unseen(full), a=[[],[],[]], choices=[];
    for (const t of games) {
      if (t===5 && bid>(blind ? 59 : 46)) continue;
      const pair=h.length===12 ? bury(h,t) : v.bury || [], keep=h.filter(c => !pair.includes(c));
      const m=t===5 ? 0 : spitzen(full,t), ann=t===5 && bid>(blind ? 35 : 23) ? 3 : 0;
      const n=value(t,m,blind,ann).value;
      let score=strength(keep,t)+(n<bid ? -4 : 0);
      if (level===3) {
        a[p]=keep; score=0;
        for (let i=0;i<24;i++) {
          shuffle(pool); a[next(p)]=pool.slice(0,10); a[next(next(p))]=pool.slice(10,20);
          const skat=blind ? pool.slice(20) : pair;
          const {pts,k}=rollout(a,t,p,fore,sum(skat),0);
          const val=value(t,blind && t!==5 ? spitzen(h.concat(skat),t) : m,blind,ann,pts,k).value;
          score+=val>=bid && (t===5 ? !k : pts>=61) ? val : -2*Math.max(val,bid);
        }
      }
      choices.push({t,ann,pair,score});
    }
    return best(choices,x => x.score);
  }

   
   
  function sampler(v) {
    const {p,t,solo,open,voids,held,history,trick,h,bury}=v, f=color[t];
    const seen=history.flat().concat(trick), a=next(p), b=next(a);
    const size=q => 10-history.length-Number(trick.some(x => x[0]===q));
    const groups=[[],[],[],[]], known=h.concat(open||[],bury||[],seen.map(x => x[1]));
    const can=(q,c) => !(open && q===solo || voids[q] & (1<<(1+f[c])));
    for (const c of unseen(known)) groups[+can(a,c)+2*can(b,c)].push(c);
    return () => {
      const hands=[[],[],[]], skat=groups[0].slice(), free=shuffle(groups[3].slice());
      hands[p]=h;
      for (const q of [a,b]) {
        if (open && q===solo) { hands[q]=open; continue; }
        const forced=shuffle(groups[q===a ? 1 : 2].slice());
        while (forced.length>size(q)) skat.push(forced.pop());
        hands[q]=forced;
      }
       
       
      while (!bury && skat.length<2) {
        const sets=[free,hands[a],hands[b]].filter(x => x!==open && x.length);
        let i=Math.floor(rand()*sets.reduce((n,x) => n+x.length,0));
        for (const x of sets) { if (i<x.length) { skat.push(x.pop()); break; } i-=x.length; }
      }
      let weight=1;
      for (const q of [a,b]) {
        const cards=hands[q];
        while (cards.length<size(q)) cards.push(free.pop());
        if (cards===open) continue;
        for (const c of cards) {
          if (q===solo && t!==5 && f[c]<0) weight*=1.65;
          if (held[q] && (c<4 || eyes[c]===11)) weight*=1+Math.min(held[q],60)/200;
        }
      }
      return {hands,skat:bury||skat,weight};
    };
  }
  function choose(v,level) {
    const {p,t,h,solo:d,trick,history,points,taken,bid,ann,blind}=v, f=color[t];
    const lead=trick[0]?.[1], same=h.filter(c => f[c]===f[lead]), moves=same.length ? same : h;
    if (moves.length===1) return moves[0];
    const {b,w,pot}=current(t,trick);
    if (level===1) return moves[Math.floor(rand()*moves.length)];
    const quick=policy(h,t,p,d,trick.length,b,w,pot,lead);
    if (level===2) return quick;
    const sample=sampler(v), scores=Array(32).fill(0);
    const past=history.flat().concat(trick).filter(x => x[0]===d).map(x => x[1]);
    for (let i=0;i<24;i++) {
      const {hands,skat,weight}=sample();
      if (d<0) {
        for (const c of moves) {
          const r=rollout(hands,t,d,p,points.slice(),taken.slice(),trick,c);
          r.pts[r.last]+=sum(skat);
          scores[c]+=ramsch(r.pts,r.k)[p];
        }
        continue;
      }
      const pts=points[d]+sum(skat);
      const m=t===5 ? 0 : spitzen(hands[d].concat(past,skat),t);
      for (const c of moves) {
        const r=rollout(hands,t,d,p,pts,taken[d],trick,c);
        const n=value(t,m,blind,ann,r.pts,r.k).value;
        const win=n>=bid && (t===5 ? !r.k : ann>=2 ? r.k===10 : r.pts>=(ann ? 90 : 61));
        scores[c]+=weight*((win ? 90 : -90)+(t===5 ? 0 : r.pts+(win ? n : -n)*.4));
      }
    }
    return best([quick,...moves],c => scores[c]*(d<0 || p===d ? 1 : -1));
  }
  function decide(s,level,cache={}) {
    const v=view(s,s.turn);
    switch (s.phase) {
      case 'bid': return !!offer(s) && offer(s)<=(cache.limit??=limit(v,level));
      case 'take': return level===3 && strength(v.h,4)>=11 && value(4,spitzen(v.h,4),true,0).value>=v.bid;
      case 'press': return (cache.plan=plans(v,level)).pair;
      case 'declare': return cache.plan || plans(v,level);
      case 'play': return choose(v,level);
    }
  }
  function move(s,x) {
    switch (s.phase) {
      case 'bid': return bid(s,x);
      case 'take': return take(s,x);
      case 'press': return press(s,x);
      case 'declare': return declare(s,x.t,x.ann);
      case 'play': return play(s,x);
    }
  }
  return {deck,seats,next,suit,rank,color,order,trumps,eyes,sum,games,bids,base,defaults,start,offer,bid,take,press,allowed,declare,
    legal,beats,play,spitzen,value,settle,ramsch,score,view,sampler,limit,decide,move,random:f => rand=f};
})();
if (typeof module!=='undefined') module.exports=Skat;
 
 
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
  const $=id => document.getElementById(id), cfg=JSON.parse($('cfg').textContent), T=cfg.t, R=Skat, view=deckView(cfg);
  const board=$('board'), KEY='solicards-skat', RKEY=KEY+'-rules', OPTS=cfg.options;
  const read=(k,d) => { try { return JSON.parse(Soli.store.getItem(k))??d; } catch { return d; } };
  const write=(k,v) => { try { Soli.store.setItem(k,JSON.stringify(v)); } catch {   } };
  const rules={...R.defaults,...read(RKEY,{})}, quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const players=CardReview.seats(cfg,3,render);
  T.names=players.names;
  const name=p => T.names[p], signed=n => n>0 ? '+'+n : String(n), esc=s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;');
  const saved=read(KEY,{});
  let S=saved.S||R.start(rules), sheet=saved.sheet||[], level=read(KEY+'-opt',2), cache=[{},{},{}];
  let picks=[], game=-1, collect=false, timer, hint, message='';
  const save=() => write(KEY,{S,sheet});
  const totals=() => R.seats.map(p => sheet.reduce((v,r) => v+r.delta[p],0));
  const add=(tag,cls) => { const e=document.createElement(tag); e.className=cls; board.append(e); return e; };
  const tags=R.seats.map(() => add('span','tag')), box=add('div','pick'), call=add('div','sk-call');
  call.setAttribute('role','status'); box.setAttribute('aria-live','polite');
  const rows=[2,0,1,3], su=c => rows[R.suit(c)], rk=c => [0,12,11,10,9,8,7,6][R.rank(c)];
  const label=c => view.label(rk(c),su(c));
  const gameName=t => t<4 ? view.suit(rows[t]) : T.games[t];
   
  function displayTitle(title) {
    const [first,...rest]=title.split(' '), t=T.games.indexOf(first);
    return t<0 ? title : [gameName(t),...rest].join(' ');
  }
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
  const position=p => T.positions[(p+3-S.fore)%3];
  function contract(t=S.t,a=S.ann) {
    if (t===5) return 'Null'+(a ? ' Ouvert' : '')+(S.blind ? ' Hand' : '');
    if (a===3) return T.games[t]+' Ouvert';
    return T.games[t]+(S.blind ? ' Hand' : '')+(a ? ' '+T.ann[a] : '');
  }
  function estimate(t,a) {
     
     
    const known=S.solo===0 && t!==5;
    const h=known && S.hand[0].concat(S.blind ? [] : S.skat,S.history.flat().concat(S.trick).filter(x => !x[0]).map(x => x[1]));
    const m=known ? R.spitzen(h,t) : 1;
    return R.value(t,m,S.blind,a).value;
  }
  const action=(id,text,off=false) => '<button data-a="'+id+'"'+(off ? ' disabled' : '')+'>'+text+'</button>';
  function ask() {
    const title=s => '<p>'+s+'</p>';
    if (S.phase==='bid') {
      const n=R.offer(S), hear=S.hear===0 && S.bid;
      const limit=level<3 ? R.limit(R.view(S,0),2) : 0;
      const line=hear ? name(S.ask)+' reizt '+n+'. Hältst du?' : !n ? 'Höchster Reizwert' : S.ask===S.hear ? 'Beide passen. Spielst du?' : 'Du reizt gegen '+name(S.hear);
      return title(line)+(level<3 ? '<span>'+(n && n<=limit ? 'Tipp · Bis '+limit+' reizen' : 'Tipp · Lieber passen')+'</span>' : '')+
        (n ? action('yes',hear ? 'Ja' : n) : '')+action('pass','Passe');
    }
    if (S.phase==='take') return title('Reizwert '+S.bid)+action('take','Skat aufnehmen')+action('hand','Hand');
    if (S.phase==='press') return title('Wähl zwei Karten zum Drücken')+'<span>Aufgenommen · '+S.found.map(label).join(' und ')+'</span>'+action('press','Drücken',picks.length!==2);
    if (S.phase!=='declare') return '';
    const n=(t,a) => '<i>'+(S.blind && t!==5 ? '≈' : '')+estimate(t,a)+'</i>', btn=(t,a,text) => action('ann'+a,text+' '+n(t,a),!R.allowed(S,t,a));
    if (game<0) return title('Was spielst du bei '+S.bid+'?')+R.games.map(t =>
      action('game'+t,gameName(t)+' '+n(t,0),!R.allowed(S,t,0))).join('')+btn(5,3,'Null Ouvert');
    return title(gameName(game)+' Hand bei '+S.bid)+T.ann.map((x,a) => btn(game,a,x)).join('')+action('back','Zurück');
  }
  function render() {
    const W=board.clientWidth, cx=W/2, room=Soli.height()-board.getBoundingClientRect().top-scrollY-72;
    const H=Math.max(516,Math.min(room,696)), narrow=W<650, split=narrow && S.hand[0].length>6;
    const cols=narrow ? 6 : S.phase==='press' ? 12 : 10;
    const cw=Math.min(104,(W-10)/cols-4,(H-178)/(narrow ? 5.7 : S.ann===3 ? 5.6 : 4.65)), ch=cw*view.pack.ratio;
    const open=S.ann===3 && S.solo>0, top=open ? ch+8 : ch*.52, low=H-ch-5-(split ? ch+5 : 0);
    const cy=(top+low)/2-12, play=S.phase==='play'||collect, me=!collect && !S.turn && S.phase!=='done';
    board.style.height=H+'px'; board.style.setProperty('--cw',cw+'px'); board.style.setProperty('--ch',ch+'px');
    view.layout(cw,cw<84 || look.cards==='big');
    board.dataset.turn=me ? 'me' : ''; board.dataset.phase=S.phase;
    const legal=me && play ? R.legal(S) : [], put=new Map();
    function row(h,x,y,width,up,z,scale=1) {
      const step=Math.min(cw+4,(width-cw*scale)/Math.max(1,h.length-1));
      const a=up ? [...h].sort((a,b) => R.order[S.t][a]-R.order[S.t][b]) : h;
      a.forEach((c,i) => put.set(c,[x-cw/2+(i-(a.length-1)/2)*step,y-(picks.includes(c) ? narrow ? 3 : 15 : 0),up,z+i,scale]));
    }
    if (split) {
      const mine=[...S.hand[0]].sort((a,b) => R.order[S.t][a]-R.order[S.t][b]), cut=Math.ceil(mine.length/2);
      row(mine.slice(0,cut),cx,low,W-10,true,300);
      row(mine.slice(cut),cx,low+ch+5,W-10,true,320);
    } else row(S.hand[0],cx,low,W-10,true,300);
    for (const p of [1,2]) {
      const up=open && S.solo===p, x=W*(p===1 ? .25 : .75);
      if (up) row(S.hand[p],cx,4,W-10,true,100);
      else if (!open) row(S.hand[p],x,top-ch,Math.min(W*.43,cw*3.5),false,100);
    }
    if (S.phase==='bid'||S.phase==='take') row(S.skat,cx,top+29,2*cw,false,200,.76);
    const trick=(collect || S.phase==='done') && S.history.length ? S.history.at(-1) : S.trick;
    for (const [p,c] of trick) put.set(c,[cx-cw/2+[0,-1.06,1.06][p]*cw,cy-ch*(p ? .84 : .18),true,400,1]);
    cards.forEach((e,c) => {
      const pos=put.get(c); e.hidden=!pos;
      if (!pos) return;
      const [x,y,face,z,k]=pos, mine=z>=300 && z<400 && me && (play || S.phase==='press');
      e.style.transform='translate('+x+'px,'+y+'px) scale('+k+')'; e.style.zIndex=z;
      e.classList.toggle('closing',S.phase==='done' && trick.some(([p,id])=>p===S.turn && id===c));
      e.classList.toggle('exposed',open && z<200 && narrow);
      e.classList.toggle('up',face); e.classList.toggle('mine',mine); e.classList.toggle('sel',picks.includes(c));
      e.classList.toggle('no',mine && play && !legal.includes(c));
      e.setAttribute('aria-label',face ? label(c) : 'Verdeckt'); e.tabIndex=mine ? 0 : -1;
      e.setAttribute('role',mine ? 'button' : 'img');
    });
    tags.forEach((e,p) => {
      e.style.left=(p ? W*(p===1 ? .25 : .75) : cx)+'px'; e.style.top=(p ? top+17 : low-23)+'px';
      e.hidden=!p && S.phase==='press';
      e.classList.toggle('on',S.turn===p && !collect);
      const note=play ? S.t===5 ? S.taken[p]+(S.taken[p]===1 ? ' Stich' : ' Stiche') : S.points[p]+(S.points[p]===1 ? ' Auge' : ' Augen') : S.phase==='bid' && S.calls[p] || position(p);
      e.textContent=name(p)+' · '+note;
    });
    const text=me ? ask() : '';
    box.hidden=!text; box.innerHTML=text;
    box.style.top=((top+low)/2+(['bid','take'].includes(S.phase) ? ch*.43 : 0))+'px';
    call.style.bottom=(H-low+42)+'px';
    if (play) {
      const n=S.t===5 ? '' : S.solo ? 'ab ' : S.blind ? 'ca. ' : '';
      call.textContent=S.solo<0 ? 'Ramsch' : name(S.solo)+' · '+displayTitle(contract())+' · '+n+estimate(S.t,S.ann)+' · gereizt '+S.bid;
      if (message) tags[0].textContent=message;
    } else call.textContent=S.phase==='done' || text ? '' : name(S.turn)+(S.phase==='bid' ? ' reizt' : S.phase==='done' ? '' : ' · Reizwert '+S.bid);
    $('scoreline').innerHTML='<span>Spiel '+(sheet.length+Number(!S.listed))+' / '+S.o.deals+'</span>'+totals().map((n,p) => '<span>'+name(p)+' <b>'+n+'</b></span>').join('');
  }
  function finish() {
    const r=R.score(S), p=S.solo, nullGame=S.t===5;
    const title=p<0 ? S.o.ramsch ? 'Ramsch' : 'Eingepasst' : contract();
    const line=p<0 ? '' : name(p)+' · '+displayTitle(title)+' · '+signed(r.raw);
    if (!S.listed) {
      sheet.push({title,delta:r.delta}); S.listed=true; save();
    }
    render();
    const total=totals(), over=sheet.length===S.o.deals, high=Math.max(...total), winner=total.indexOf(high);
    const heading=total.lastIndexOf(high)!==winner ? T.draw : winner===0 ? 'Du gewinnst die Liste' : name(winner)+' gewinnt die Liste';
    const eyes=n=>n+(n===1 ? ' Auge' : ' Augen');
    const taken=r.k+(r.k===1 ? ' Stich' : ' Stiche');
    let html='';
    if (p>=0) {
      const steps=r.steps.map((x,i) => x+' '+(Math.abs(r.m)+i+1));
      const calc=nullGame ? title+' zählt '+r.value : (r.m>0 ? 'mit ' : 'ohne ')+Math.abs(r.m)+', '+steps.join(', ')+', mal '+R.base[S.t]+' = '+r.value;
      html='<p>'+line+'</p><div>'+taken+(nullGame ? '' : ' · '+eyes(r.pts))+' · gereizt '+S.bid+'</div>'+
        '<p class="calc">'+calc+'</p>'+(r.over ? '<div>Überreizt · '+r.cost+' zählt doppelt</div>' : '')+
        (S.o.seeger ? '<div>Seeger-Fabian · '+(r.win ? '+50' : '−50 · Gegenspieler je +40')+'</div>' : '');
    } else if (r.points) html='<p>'+r.points.map((x,i) => name(i)+' '+x).join(' · ')+' Augen</p>';
    if (S.history.length) html+='<div>Im Skat · '+S.skat.map(label).join(', ')+(nullGame ? '' : ' · '+eyes(R.sum(S.skat))+' · '+name(p<0 ? S.turn : p))+'</div>';
    const row=(x,a,cls='') => '<tr class="'+cls+'"><th>'+esc(x)+'</th>'+a.map(n => '<td>'+signed(n)+'</td>').join('')+'</tr>';
    const list=sheet.map((x,i) => row((i+1)+'. '+displayTitle(x.title),x.delta)).join('');
    $('endh').textContent=over ? heading : p<0 ? title : (p===0)===r.win ? 'Gewonnen' : 'Verloren';
    $('endb').innerHTML=html+'<div class="sk-list"><table><thead><tr><th>Liste</th>'+T.names.map(n => '<th>'+n+'</th>').join('')+
      '</tr></thead><tbody>'+list+'</tbody><tfoot>'+row('Gesamt',total,'sum')+'</tfoot></table></div>';
    $('endgo').textContent=over ? 'Neue Liste' : 'Nächstes Spiel';
    $('endgo').onclick=() => start(over);
    const face=c=>CardReview.mini(rk(c),su(c),label(c));
    const tricks=S.history.map((trick,i)=>({trick,winner:S.history[i+1]?.[0][0] ?? S.turn}));
    $('endb').innerHTML+=CardReview.tricks(tricks,T.names,face,nullGame ? null : trick=>R.sum(trick.map(x=>x[1])));
    let why=title;
    if (r.points) {
      why+=' · '+r.points.map((x,i)=>name(i)+' '+eyes(x)+' ('+signed(r.delta[i])+')').join(' · ');
    } else if (p>=0) {
      const count=nullGame ? taken : S.ann>=2 ? r.k+' von 10 Stichen' : eyes(r.pts)+(S.ann ? ' (ab 90)' : ' (ab 61)');
      const outcome=r.over ? 'überreizt ('+S.bid+' > '+r.value+')' : r.win ? 'gewonnen' : 'verloren';
      why=[name(p),displayTitle(title),count,outcome].join(' · ');
      if (p && !over) why+=' · '+(r.win ? 'Du verlierst' : 'Du gewinnst');
    }
    if (over) why+=' · '+heading+' · '+total.join(' / ');
    CardReview.show(T,why,over ? winner===0 && total.lastIndexOf(high)===0 : p>=0 && (p===0)===r.win,
      tricks.length ? CardReview.rows([S.skat],['Skat'],face,nullGame ? null : c=>R.eyes[c]) : '',!over);
  }
  function start(fresh) {
    EndShow.reset(); Computer.reset();
    clearTimeout(timer); collect=false; message=''; picks=[]; game=-1; cache=[{},{},{}];
    if (fresh) sheet=[];
    S=fresh ? R.start(rules) : R.start(S.o,R.next(S.dealer));
    $('end').hidden=true; advance();
  }
  function advance() {
    collect=false; save(); render();
    if (S.phase==='done') return finish();
    if (S.turn) timer=Computer.schedule(() => step(R.decide(S,level,cache[S.turn])),quiet ? 100 : S.phase==='play' ? 630 : 510);
  }
  function step(x) {
    if (!S.turn && S.phase==='take' && !x) S.found=S.skat.slice();
    if (!S.turn) Soli.played();
    const w=R.move(S,x);
    picks=[]; game=-1; message='';
    if (w>=0) {
      save(); collect=true; render(); timer=setTimeout(advance,quiet ? 180 : 1050);
    } else advance();
  }
  function tap(c) {
    if (collect || S.turn || !S.hand[0].includes(c)) return;
    if (S.phase==='press') {
      if (picks.includes(c)) picks=picks.filter(x => x!==c);
      else if (picks.length<2) picks.push(c);
      render();
    } else if (S.phase==='play') {
      if (R.legal(S).includes(c)) step(c);
      else { message='Bitte bedienen'; render(); }
    }
  }
  box.onclick=ev => {
    const id=ev.target.closest('button')?.dataset.a;
    if (!id || S.turn || collect) return;
    if (id==='back') { game=-1; render(); }
    else if (id.startsWith('game')) {
      const t=Number(id.slice(4));
      if (!S.blind || t===5) step({t,ann:0});
      else { game=t; render(); }
    } else if (id.startsWith('ann')) step({t:game<0 ? 5 : game,ann:Number(id.slice(3))});
    else step(id==='press' ? picks : id==='yes'||id==='hand');
  };
  $('hint').onclick=() => {
    if (collect || S.turn || S.phase==='done') return;
    const x=R.decide(S,3);
    if (S.phase==='press') { picks=x.slice(); return render(); }
    const id=S.phase==='bid' ? x ? 'yes' : 'pass' : S.phase==='take' ? x ? 'hand' : 'take' :
      game>=0 ? 'ann0' : x.ann===3 ? 'ann3' : 'game'+x.t;
    const e=S.phase==='play' ? cards[x] : box.querySelector('[data-a="'+id+'"]');
    if (!e) return;
    clearTimeout(hint); board.querySelector('.hint')?.classList.remove('hint');
    e.classList.add('hint'); hint=setTimeout(() => e.classList.remove('hint'),1350);
  };
  $('new').textContent='Neue Liste';
  $('new').onclick=() => { if ((!S.bid && !sheet.length && !S.history.length) || confirm(T.sure)) start(true); };
  $('opt').value=level;
  $('opt').onchange=() => { level=Number($('opt').value); cache=[{},{},{}]; write(KEY+'-opt',level); render(); };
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

  $('end').classList.add('skat-end');
  addEventListener('resize',render);
  advance();
  requestAnimationFrame(() => requestAnimationFrame(() => board.classList.add('ready')));
})();
