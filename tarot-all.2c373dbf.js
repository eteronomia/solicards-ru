 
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
 
 
var Tarot = (() => {
  let rand = Math.random;
  const range = n => Array.from({length:n}, (_,i) => i), deck = range(78);
  const su = c => c >= 56 ? 4 : Math.floor(c/14), rk = c => c >= 56 ? c-55 : c%14+1;
  const bout = c => c === 56 || c >= 76, plain = c => c < 56 && rk(c) < 14;
  const value = c => bout(c) ? 4.5 : .5 + (c >= 56 ? 0 : Math.max(0,rk(c)-10));
  const sum = a => a.reduce((x,c) => x+value(c),0), need = [56,51,41,36], times = [0,1,2,4,6];
  const sizes = {3:[13,15,18],4:[10,13,15],5:[8,10,13]};
  const right = (n,p) => (p+n-1)%n, dogSize = n => n === 5 ? 3 : 6;
  const sec = h => h.includes(56) && !h.some(c => c > 56);
  function shuffle(a) {
    for (let i=a.length-1;i;i--) { const j=Math.floor(rand()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; }
    return a;
  }
  function deal(o, dealer = Math.floor(rand()*o.players), cards = shuffle(deck.slice())) {
    const n=o.players, k=n===3 ? 4 : 3, d=dogSize(n), packets=(78-d)/k;
    const gaps=shuffle(range(packets-1)).slice(0,d), hand=range(n).map(()=>[]), dog=[];
    let i=0, p=dealer;
    for (let j=0;j<packets;j++) {
      p=right(n,p); hand[p].push(...cards.slice(i,i+k)); i+=k;
      if (gaps.includes(j)) dog.push(cards[i++]);
    }
    const dry=hand.findIndex(sec);
    return {o,n,dealer,hand,dog,dry,phase:dry<0?'bid':'cancel',turn:right(n,dealer),bids:range(n).map(()=>-1),
      bid:0,taker:-1,called:-1,partner:-1,known:false,discard:[],shown:[],slam:false,grips:[],trick:[],past:[]};
  }
  function calls(h) {
    const a=[];
    for (let r=13;r>=10;r--) {
      const row=[r,r+14,r+28,r+42]; a.push(...row);
      if (!row.every(c=>h.includes(c))) break;
    }
    return a;
  }
  function drops(h,n,picked=[]) {
    const d=dogSize(n), free=h.filter(plain).length, trumps=picked.filter(c=>c>=56).length;
    return picked.length>=d ? [] : h.filter(c=>!picked.includes(c) && (plain(c) || c>56 && c<76 && trumps<d-free));
  }
  function handful(h,n,shown=[]) {
    const tr=h.filter(c=>c>=56).concat(shown).sort((a,b)=>a-b);
    return sizes[n].filter(k=>k<=tr.length).map(k=>tr.slice(0,k).reverse());
  }
  const lead = t => t.length ? t[0][1]===77 ? t.length>1 ? su(t[1][1]) : -1 : su(t[0][1]) : -1;
  function high(t) {
    let a=-1;
    for (const [,c] of t) if (c>=56 && c<77 && c>a) a=c;
    return a;
  }
  function legal(h,t,called=-1) {
    const s=lead(t);
    if (s<0) {
      if (called<0) return h;
      const a=h.filter(c=>c===called || su(c)!==su(called));
      return a.length ? a : h;
    }
    if (s<4 && h.some(c=>su(c)===s)) return h.filter(c=>c===77 || su(c)===s);
    const top=high(t);
    if (!h.some(c=>c>=56 && c<77)) return h;
    return h.some(c=>c>top && c>=56 && c<77) ? h.filter(c=>c>=56 && c>top) : h.filter(c=>c>=56);
  }
  const beats = (c,b) => c!==77 && (b===77 || c>b && (su(c)===su(b) || c>=56));
  function master(t) {
    let a=t[0];
    for (const v of t) if (beats(v[1],a[1])) a=v;
    return a;
  }
  const attack = (S,p) => p===S.taker || p===S.partner;
   
   
  function take(t,w,last,sweep,side) {
    let pts=0, ends=0;
    for (const [p,c] of t) {
      const retained=c===77 && !last;
      const owner=retained ? side(p) : c===77 && !sweep ? !side(p) : side(w);
      if (owner) { pts+=value(c); if (bout(c)) ends++; }
      if (retained) pts+=(+side(w)-side(p))*.5;
    }
    return {pts,ends};
  }
  function mark(n,taker,partner,bid,points,bouts,petit,grip,chelem) {
    const diff=points-need[bouts], win=diff>=0, sign=win?1:-1, margin=Math.ceil(Math.abs(diff));
    const base=sign*(25+margin)+petit, factor=times[bid], unit=base*factor+sign*grip+chelem;
    const scores=range(n).map(p=>unit*(p===taker ? partner<0?n-1:2 : p===partner?1:-1));
    return {points,bouts,target:need[bouts],win,margin,petit,base,factor,grip:sign*grip,chelem,unit,scores};
  }
  function score(S) {
    const side=p=>attack(S,p), last=S.past.at(-1), sweep=S.past.every(v=>side(v.w)===side(last.w));
    const pile=S.bid<3 ? S.discard : S.bid===3 ? S.dog : [];
    let points=sum(pile), bouts=pile.filter(bout).length;
    for (const v of S.past) {
      const a=take(v.t,v.w,v===last,v.special,side); points+=a.pts; bouts+=a.ends;
    }
    const end=last.special ? S.past.at(-2) : last;
    const petit=end.t.some(([,c])=>c===56) ? side(end.w)?10:-10 : 0;
    const grip=S.grips.reduce((a,g)=>a+g.bonus,0);
    const chelem=sweep && side(last.w) ? S.slam?400:200 : (S.slam?-200:0)+(sweep?-200:0);
    return mark(S.n,S.taker,S.partner,S.bid,points,bouts,petit,grip,chelem);
  }
  function begin(S) {
    S.phase=!S.past.length && S.o.grips && handful(S.hand[S.turn],S.n,S.turn===S.taker?S.shown:[]).length ? 'announce':'play';
  }
  function choices(S) {
    const h=S.hand[S.turn];
    switch(S.phase) {
      case 'bid': return [0,...[1,2,3,4].filter(b=>b>S.bid)];
      case 'call': return calls(h);
      case 'discard': return drops(h,S.n);
      case 'slam': return [0,1];
      case 'announce': return range(1+handful(h,S.n,S.turn===S.taker?S.shown:[]).length);
      case 'play': return legal(h,S.trick,S.past.length?-1:S.called);
      case 'dog': case 'shown': case 'collect': return [0];
      default: return [];
    }
  }
  function move(S,a) {
    const p=S.turn, h=S.hand[p], n=S.n;
    if (S.phase==='discard') {
      if (!Array.isArray(a) || a.length!==dogSize(n) || !a.every((c,i)=>drops(h,n,a.slice(0,i)).includes(c))) throw Error('Écart');
    } else if (!choices(S).includes(a)) throw Error(S.phase+' '+a);
    switch(S.phase) {
      case 'bid':
        S.bids[p]=a;
        if (a) { S.bid=a; S.taker=p; }
        if (p!==S.dealer && a!==4) { S.turn=right(n,p); break; }
        if (!S.bid) { S.phase='cancel'; break; }
        S.turn=S.taker; S.phase=n===5?'call':S.bid<3?'dog':'slam'; break;
      case 'call':
        S.called=a; S.partner=S.hand.findIndex((v,i)=>i!==p && v.includes(a));
        S.known=S.bid<3 && S.dog.includes(a);
        S.phase=S.bid<3?'dog':'slam'; break;
      case 'dog': h.push(...S.dog); S.phase='discard'; break;
      case 'discard':
        S.discard=a.slice(); S.shown=a.filter(c=>c>=56); S.hand[p]=h.filter(c=>!a.includes(c));
        if (sec(S.hand[p])) { S.dry=p; S.phase='cancel'; }
        else S.phase=S.shown.length?'shown':'slam';
        break;
      case 'shown': S.phase='slam'; break;
      case 'slam': S.slam=!!a; if (!a) S.turn=right(n,S.dealer); begin(S); break;
      case 'announce':
        if (a) S.grips.push({p,cards:handful(h,n,p===S.taker?S.shown:[])[a-1],bonus:10+10*a});
        S.phase='play'; break;
      case 'play':
        if (a===S.called) S.known=true;
        h.splice(h.indexOf(a),1); S.trick.push([p,a]);
        if (S.trick.length<n) { S.turn=right(n,p); begin(S); break; }
        const t=S.trick, leader=t[0][0];
        const special=!h.length && t[0][1]===77 && S.past.every(v=>attack(S,v.w)===attack(S,leader));
        S.turn=special?leader:master(t)[0]; S.past.push({t,w:S.turn,special}); S.phase='collect'; break;
      case 'collect':
        S.trick=[];
        if (!h.length) { S.phase='done'; S.known=true; S.result=score(S); }
        else S.phase='play';
    }
  }

   
  function view(S) {
    const {n,dealer,phase,turn:p,bids,bid,taker,called,known,shown,grips,trick,past}=S;
    const h=S.hand[p];
    return {n,dealer,phase,p,bids,bid,taker,called,shown,grips,trick,past,h,
      partner:known?S.partner:h.includes(called)?(p===taker?-1:p):-2,
      dog:bid && bid<3 && !['bid','call'].includes(phase)?S.dog:[], out:p===taker?S.discard:[]};
  }
  const pick=a=>a[Math.floor(rand()*a.length)];
  function drop(h,n) {
     
    const d=dogSize(n), suits=range(4).map(s=>h.filter(c=>su(c)===s));
    let best=-Infinity, out=[];
    const free=h.filter(plain).sort((a,b)=>value(b)-value(a) || rk(a)-rk(b));
    if (free.length<=d) return free.concat(h.filter(c=>c>56 && c<76).sort((a,b)=>a-b).slice(0,d-free.length));
    for (let mask=0;mask<16;mask++) {
      const a=suits.flatMap((v,i)=>mask>>i&1?v:[]);
      if (a.length>d || !a.every(plain)) continue;
      for (const c of free) if (a.length<d && !a.includes(c)) a.push(c);
      let v=sum(a);
      for (const suit of suits) {
        const left=suit.filter(c=>!a.includes(c));
        if (!left.length) v+=5;
        else if (left.some(c=>rk(c)===14) && left.some(c=>rk(c)===13)) v+=4;
      }
      if (v>best) { best=v; out=a; }
    }
    return out;
  }
  const cost=c=>c===77?1 : c===56?20 : c>=56?(c-55)*.17 : value(c)+rk(c)*.01;
   
  function quick(a,t,side,p,n) {
    if (a.length===1) return a[0];
    const m=t.length?master(t):null, ally=m && side[m[0]]===side[p], last=t.length===n-1;
    let best=-Infinity, choice;
    for (const c of a) {
      let v=-cost(c);
      if (!m || m[1]===77) {
        if (c<56) v=rk(c)===14?10:-value(c);
        else if (c===76) v=2;
      } else {
        const wins=beats(c,m[1]);
        if (wins && !ally) v+=10;
        if (c===56 && (wins && (last || m[1]<56) || ally && last)) v=18;
        else if (c===77) v=ally?-4:-.35;
        else if (ally && (last || m[1]>=56 || rk(m[1])===14) && c<56) v=value(c);
      }
      if (v>best) { best=v; choice=c; }
    }
    return choice;
  }
   
   
  function roll(hands,side,p,trick,called,first,depth,ends=0,dog=null) {
    const n=hands.length, h=hands.map(a=>a.slice());
    let t=trick.slice(), points=0;
    for (let i=0;i<depth;i++) {
      while (t.length<n) {
        const a=h[p], c=first??quick(legal(a,t,called),t,side,p,n);
        first=null; a.splice(a.indexOf(c),1); t.push([p,c]); p=right(n,p);
      }
      p=master(t)[0];
      const last=!h[p].length, v=take(t,p,last,false,j=>side[j]);
      points+=v.pts; ends+=v.ends;
      if (last && t.some(x=>x[1]===56)) points+=side[p]?10:-10;
      if (last) break;
      t=[]; called=-1;
    }
    if (dog) return [points-need[ends],points+sum(dog)-need[ends+dog.filter(bout).length]];
    return points-need[ends];
  }
  const strength=h=>h.reduce((v,c)=>v+(bout(c)?6:0)+(c>=56?1+rk(c)/14:value(c)-.5),0);
  function bidFor(V,level) {
    const {n,h,p,dealer,bid}=V;
    if (level===1) return rand()<.42 && bid<2 ? bid+1 : 0;
    if (level===2) {
      const v=strength(h)*n/4, b=v>43?3:v>31?2:v>24?1:0;
      return b>bid?b:0;
    }
    const pool=deck.filter(c=>!h.includes(c)), called=n===5?callFor(h):-1;
    let withDog=0, sans=0, contre=0;
    const trials=32;
    for (let i=0;i<trials;i++) {
      shuffle(pool);
      let j=0;
      const hands=range(n).map(k=>k===p?h:pool.slice(j,j+=h.length)), dog=pool.slice(j);
      const side=hands.map((a,k)=>k===p || a.includes(called));
      const [b,s]=roll(hands,side,right(n,dealer),[],called,null,h.length,0,dog);
      const gain=x=>Math.sign(x+.01)*(25+Math.abs(x));
      contre+=gain(b); sans+=gain(s);
      if (bid>=2) continue;
      const full=h.concat(dog), out=drop(full,n);
      hands[p]=full.filter(c=>!out.includes(c));
      withDog+=gain(roll(hands,side,right(n,dealer),[],called,null,h.length)+sum(out));
    }
    if (contre>0 && 6*contre>Math.max(4*sans,2*withDog)) return 4;
    if (bid<3 && sans>0 && 4*sans>2*withDog) return 3;
    return bid>=2 || withDog<=0 ? 0 : withDog>trials*7 || bid ? 2 : 1;
  }
  function callFor(h) {
    const a=calls(h).filter(c=>!h.includes(c));
    return a.sort((x,y)=>h.filter(c=>su(c)===su(y)).length-h.filter(c=>su(c)===su(x)).length)[0]??13;
  }
  function sampler(V) {
    const {n,p,h,taker,shown,trick,past,grips,bid,dog,out,bids}=V;
    const seen=new Set([...h,...out,...shown]), voids=range(n).map(()=>new Set()), cap=range(n).map(()=>76);
    const fixed=new Map(), slots=range(n).map(()=>h.length);
    for (const {t} of [...past,{t:trick}]) {
      const s=lead(t); let top=-1;
      for (const [k,c] of t) {
        seen.add(c);
        if (t===trick) slots[k]--;
        if (c===77) continue;
        if (su(c)!==s) { voids[k].add(s); if (c<56) voids[k].add(4); }
        if (c>=56 && c<top) cap[k]=Math.min(cap[k],top);
        if (c>=56) top=Math.max(top,c);
      }
    }
    for (const g of grips) for (const c of g.cards) fixed.set(c,g.p);
    const pool=deck.filter(c=>!seen.has(c)), seats=range(n).filter(k=>k!==p);
    const buried=out.length?0:dogSize(n)-shown.length;
    slots.push(buried);
    if (buried) seats.push(n);
    const allowed=pool.map(c=>seats.filter(k=>{
      if (fixed.has(c)) return k===fixed.get(c);
      if (k===n) return bid>=3 || plain(c);
      return (!dog.includes(c) || k===taker) && (c===77 || !voids[k].has(su(c)) && c<=cap[k]);
    }));
    const order=range(pool.length).sort((a,b)=>allowed[a].length-allowed[b].length);
     
     
    function sample() {
      const hands=range(n+1).map(()=>[]), left=slots.slice(); hands[p]=h;
      for (const i of order) {
        const c=pool[i]; let total=0,k=-1;
        for (const j of allowed[i]) if (left[j]) {
          const weight=left[j]*(j!==n && bids[j]>0 && (c>=56 || value(c)>2) ? 1.35+.3*bids[j] : 1);
          total+=weight; if (rand()*total<weight) k=j;
        }
        if (k<0) return null;
        hands[k].push(c); left[k]--;
      }
      hands.pop();
      return hands;
    }
    return {sample,pool};
  }
  function search(V,a) {
    const {h,n,p,trick,taker,called,past,partner}=V, {sample,pool}=sampler(V);
    const trumps=pool.filter(c=>c>=56 && c<77), mine=h.filter(c=>c>=56 && c<77);
    const hunt=trumps.includes(56) && mine.length>trumps.length/(n-1)+1;
    const ends=past.reduce((v,x)=>v+take(x.t,x.w,false,false,k=>k===taker || k===partner).ends,0);
    const points=a.map(()=>0);
    let count=0;
    for (let i=0;i<40 && count<9;i++) {
      const hands=sample(); if (!hands) continue;
      const side=hands.map((b,k)=>k===taker || k===partner || partner===-2 && b.includes(called));
      count++;
      for (let j=0;j<a.length;j++) {
        const c=a[j], sign=side[p]?1:-1;
        let v=sign*roll(hands,side,p,trick,past.length?-1:called,c,Math.min(5,h.length),ends);
        if (h.length>5) {
           
          v-=cost(c)*.48;
          if (!trick.length && hunt && c>=56 && c<77) v+=2;
          if (c===56 && trick.length && high(trick)<0 && trick.length===n-1) v+=12;
        }
        points[j]+=v;
      }
    }
    return count?a[points.indexOf(Math.max(...points))]:quick(a,trick,range(n).map(k=>k===taker || k===partner),p,n);
  }
  function choose(S,level) {
    const V=view(S), {phase,h,p,n,taker,partner,trick}=V, a=choices(S);
    if (phase==='bid') return bidFor(V,level);
    if (phase==='call') return callFor(h);
    if (phase==='discard') {
      if (level===3) return drop(h,n);
      const b=shuffle(a.filter(plain));
      if (level===2) b.sort((x,y)=>value(y)-value(x));
      return b.concat(a.filter(c=>c>=56)).slice(0,dogSize(n));
    }
    if (phase==='announce') return a.at(-1);
    if (phase==='slam') return +(level===3 && h.every(c=>c>=56 || rk(c)===14) && h.includes(76));
    if (phase!=='play' || a.length===1) return a[0];
    if (level===1) return pick(a);
    if (level===3) return search(V,a);
    const m=trick.length?master(trick):null, team=k=>k===taker || k===partner;
    const wins=m && team(m[0])!==team(p) ? a.filter(c=>beats(c,m[1])):[];
    return (wins.length?wins:a.slice()).sort((x,y)=>cost(x)-cost(y))[0];
  }
  return {take,attack,deal,choices,move,choose,view,sampler,legal,master,mark,score,sec,handful,drops,calls,deck,su,rk,bout,value,sum,need,times,right,dogSize,random:f=>rand=f};
})();
if (typeof module !== 'undefined') module.exports = Tarot;
 
(() => {
  const $=id=>document.getElementById(id), cfg=JSON.parse($('cfg').textContent), T=cfg.t, R=Tarot, pack=cfg.decks[0];
  const board=$('board'), KEY='solicards-tarot', RKEY=KEY+'-rules', OPTS=cfg.options;
  const read=(k,d)=>{ try { return JSON.parse(Soli.store.getItem(k))??d; } catch { return d; } };
  const write=(k,v)=>{ try { Soli.store.setItem(k,JSON.stringify(v)); } catch {   } };
  const rules={...Object.fromEntries(OPTS.map(o=>[o.id,o.def])),...read(RKEY,{})};
  const root=document.documentElement, look={table:'green',back:'red',cards:'classic',...read('solicards-look',{})};
  const quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const suits=['♠︎','♥︎','♣︎','♦︎'], {su,rk}=R;
  const rank=c=>c===77?'★':c>=56 || rk(c)<=10 ? rk(c):'VCDR'[rk(c)-11];
  const short=c=>rank(c)+(suits[su(c)]||'');
  const label=c=>c===77?'Excuse':c>=56?rk(c)+' d’atout':pack.ranks[rk(c)-1]+' de '+pack.suits[su(c)];
  const order=c=>[0,1,3,4,2][su(c)]*30-rk(c);
  const signed=x=>x>0?'+'+x:String(x).replace('-','−');
  const bouts=k=>k+(k>1?' bouts':' bout');
  const button=(a,t,off=false)=>'<button data-a="'+a+'"'+(off?' disabled':'')+'>'+t+'</button>';
  const saved=read(KEY,{});
  let S=saved.S, totals=saved.totals, round=saved.round, level=read(KEY+'-opt',2), picks=[], timer, reveal=null;
  const names=()=>players.names;
  const seat=p=>names()[p], end=$('end');
  const player=p=>S.n===5 ? seat(p) : 'Le joueur '+(p===1?'de gauche':p===2 && S.n===4?'d’en face':'de droite');
  end.classList.add('tarotEnd');
  function card(c,cls='',attrs='') {
    const back=c==null, x=back?78:c;
    return '<span class="card '+(back?'':(su(c)%2?'red ':'')+(pack.scans.includes(c)?'':'blank ')+(c>=56?'atout ':'')+'up ')+cls+'" '+attrs+
      (back?' aria-hidden="true"':' aria-label="'+label(c)+'"')+'><i class="'+(back?'back':'face')+'" data-pip="'+(suits[su(c)]||rank(c))+'" style="--r:'+x%20+';--s:'+Math.floor(x/20)+'">'+
      (back?'':'<b>'+rank(c)+(c<56?'<br>'+suits[su(c)]:'')+'</b>')+'</i></span>';
  }
  function row(a,render=card) {
    return '<div class="row '+(a.length>=8?'crowded ':'')+(a.length>=13?'dense':'')+'" style="--gaps:'+Math.max(1,a.length-1)+'">'+a.map(c=>render(c)).join('')+'</div>';
  }
  function hand() {
    const h=S.hand[0].slice().sort((a,b)=>order(a)-order(b)), cut=h.length>7?Math.ceil(h.length/2):h.length;
    const legal=S.turn || reveal ? null : S.phase==='play'?R.choices(S):S.phase==='discard'?R.drops(h,S.n,picks):null;
    const mine=c=>{
      const sel=picks.includes(c), active=legal && (sel || legal.includes(c));
      return card(c,(legal?'mine ':'')+(sel?'sel':legal&&!active?'no':''),'data-c="'+c+'"'+(active?' role="button" tabindex="0"':''));
    };
    return '<div class="hand">'+row(h.slice(0,cut),mine)+row(h.slice(cut),mine)+'</div>';
  }
  function seats() {
    return '<div class="seats">'+names().slice(1).map((name,i)=>{
      const p=i+1, say=S.phase==='bid' && S.bids[p]>=0?T.bids[S.bids[p]]:'';
      return '<div><div class="backs">'+card().repeat(Math.min(7,S.hand[p].length))+'</div><span class="tag '+(S.turn===p?'on':'')+'">'+name+'</span><div>'+say+'</div></div>';
    }).join('')+'</div>';
  }
  function contract() {
    const {called,taker,partner,known}=S;
    let t=T.bids[S.bid]+' · '+seat(taker);
    if (called>=0) t+=' · '+short(called)+(known?partner<0?' (solo)':' + '+seat(partner):S.hand[0].includes(called)?taker?' (avec vous)':' (solo)':'');
    return t+(S.slam?' · Chelem':'');
  }
  function status() {
    if (!S.bid) return T.dealOf+' '+(round+1)+' / '+S.o.deals+' · '+(S.dealer?player(S.dealer)+' donne':'Vous donnez');
    let k=0;
    for (const v of S.past) for (const [p,c] of v.t) if (R.bout(c)) {
      let owner=v.w, flip=false;
      if (c===77 && !v.special) { owner=p; flip=S.phase==='collect' && !S.hand[0].length && v===S.past.at(-1); }
      if ((owner===S.taker || S.known && owner===S.partner)!==flip) k++;
    }
    return '<b>'+contract()+'</b><br>'+bouts(k)+' · Objectif '+R.need[k]+' pts';
  }
  function table() {
    const {phase:f,turn:p,n}=S, d=R.dogSize(n), a=R.choices(S), me=!p;
    const title=t=>'<strong>'+t+'</strong>', menu=(t,s)=>'<div class="pick"><p>'+t+'</p>'+s+'</div>';
    const show=(t,h,b)=>title(t)+(h.length>12?row(h.slice(0,9))+row(h.slice(9)):row(h))+button(0,b);
    if (reveal) return show(seat(reveal.p)+' · Poignée +'+reveal.bonus,reveal.cards,T.done);
    if (f==='cancel') {
      if (S.dry<0) return title(T.againDeal)+button(0,'Redonner');
      const h=S.hand[S.dry], k=Math.ceil(h.length/2);
      return title('Petit sec · '+seat(S.dry))+row(h.slice(0,k))+row(h.slice(k))+button(0,'Redonner');
    }
    if (f==='dog') return show(T.dog,S.dog,me?T.take:T.done);
    if (f==='shown') return show('Atouts écartés',S.shown,T.done);
    if (f==='bid' && me) return menu(T.ask,a.slice(1).map(b=>button(b,T.bids[b]+' <i>× '+R.times[b]+'</i>')).join('')+button(0,T.pass));
    if (f==='call' && me) return menu(T.callCard,a.map(c=>button(c,short(c)+(S.hand[0].includes(c)?' (solo)':''))).join(''));
    if (f==='discard' && me) return title(T.drop)+row(picks)+button(0,'Écarter '+picks.length+' / '+d,picks.length!==d);
    if (f==='slam' && me) return menu('Avant l’entame',button(0,T.play)+button(1,T.slam));
    if (f==='announce' && me) return menu('Annoncez-vous une poignée ?',a.map(b=>button(b,b?T.grip[b-1]+' +'+(10+b*10):T.skip)).join(''));
    if (f==='play' || f==='collect' || S.result) {
      const positions={3:[[50,100],[28,0],[72,0]],4:[[50,100],[20,50],[50,0],[80,50]],5:[[50,100],[9,50],[35,0],[65,0],[91,50]]}[n];
      return (S.result ? S.past.at(-1).t : S.trick).map(([k,c])=>{
        const [x,y]=positions[k];
        return '<div class="played" style="left:'+x+'%;top:'+y+'%;translate:-'+x+'% -'+y+'%">'+card(c)+'</div>';
      }).join('');
    }
    return title(player(p)+' '+({bid:'réfléchit…',discard:'fait son écart…',call:'choisit la carte à appeler…',slam:'réfléchit…',announce:'réfléchit…'}[f]||''));
  }
  function prompt() {
    if (reveal) return '';
    if (S.phase==='collect') return S.turn?player(S.turn)+' remporte le pli':'Vous remportez le pli';
    if (S.phase==='play') {
      if (S.turn) return player(S.turn)+' joue…';
      if (!S.past.length && S.called>=0 && S.trick.every(x=>x[1]===77)) return 'Pas d’entame à '+pack.suits[su(S.called)]+', sauf avec '+short(S.called)+'.';
      return S.trick.length?T.turn:T.leadTip;
    }
    if (S.phase==='discard' && !S.turn) return S.hand[0].filter(c=>c<56 && rk(c)<14).length<R.dogSize(S.n)?
      'Gardez rois et bouts. Les atouts écartés seront montrés.':'Gardez les rois, les atouts et l’Excuse.';
    return '';
  }
  const players = CardReview.seats(cfg,4,render);
  function render() {
    players.resize(S.n);
    board.dataset.phase=S.phase;
    board.innerHTML=seats()+'<div class="contract">'+status()+'</div><div class="center">'+table()+'</div><div class="prompt" aria-live="polite">'+prompt()+'</div>'+hand();
    $('scoreline').innerHTML=names().map((n,i)=>'<span>'+n+' <b>'+totals[i]+'</b></span>').join('');
    $('hint').disabled=!!(S.turn || reveal || !['bid','call','discard','play','slam','announce'].includes(S.phase));
    board.dataset.turn = !$('hint').disabled ? 'me' : '';
  }
  function finish() {
    const r=S.result, over=round+1===S.o.deals, best=Math.max(...totals), tie=totals.filter(x=>x===best).length>1;
    $('endh').textContent=over?totals[0]!==best?T.lost:tie?T.draw:T.won:r.win?'Contrat rempli':'Chute';
    $('endb').innerHTML='<p>Donne '+(round+1)+' / '+S.o.deals+' · '+contract()+'</p>'+
      '<div>Attaque · '+bouts(r.bouts)+' · '+String(r.points).replace('.',',')+' / '+r.target+' pts<br>'+
      (r.margin?'Contrat '+signed(r.win?r.margin:-r.margin):'Juste fait')+(r.petit?' · Petit au bout '+signed(r.petit):'')+
      (r.grip?'<br>Poignée '+signed(r.grip):'')+(r.chelem?'<br>Chelem '+signed(r.chelem):'')+'</div>'+
      '<p>('+(r.win?'':'−')+'25 '+(r.win?'+':'−')+' '+r.margin+(r.petit?' '+signed(r.petit):'')+') × '+r.factor+
      (r.grip?' '+signed(r.grip):'')+(r.chelem?' '+signed(r.chelem):'')+' = '+signed(r.unit)+'</p>'+
      '<table><thead><tr><th></th><th>Donne</th><th>Partie</th></tr></thead><tbody>'+
      names().map((name,p)=>'<tr><th>'+name+'</th><td>'+signed(r.scores[p])+'</td><td>'+signed(totals[p])+'</td></tr>').join('')+'</tbody></table>';
    $('endgo').textContent=over?T.again:T.next;
    $('endgo').onclick=()=>{ end.hidden=true; if (over) fresh(); else { round++; next(); } };
    $('endb').innerHTML+=CardReview.tricks(S.past.map(({t,w})=>({trick:t,winner:w})),names(),
      c=>'<span class="pip">'+short(c)+'</span>',(trick,i)=>'Attaque +'+R.take(trick,S.past[i].w,i===S.past.length-1,S.past[i].special,p=>R.attack(S,p)).pts);
    const pile=S.bid<3 ? S.discard : S.dog;
    $('endb').innerHTML+=CardReview.rows([pile],[S.bid<3?'Écart':T.dog],c=>'<span class="pip">'+short(c)+'</span>',R.value);
    CardReview.show(T,seat(S.taker)+' · '+(r.win?'Contrat rempli':'Chute')+' · '+String(r.points).replace('.',',')+' / '+r.target+' pts',over ? totals[0]===best && !tie : r.scores[0]>0,'',!over);
  }
  function next() { EndShow.reset(); Computer.reset(); S=R.deal(S.o,R.right(S.n,S.dealer)); update(); }
  function fresh() {
    EndShow.reset(); Computer.reset(); totals=Array(rules.players).fill(0); round=0; S=R.deal({...rules}); reveal=null; update(); }
  function play(a) {
    if (reveal) reveal=null;
    else if (S.phase==='cancel') return next();
    else {
      const announce=S.phase==='announce' && a;
      if (!S.turn && S.phase !== 'collect') Soli.played();
      R.move(S,a);
      if (announce) reveal=S.grips.at(-1);
      if (S.result) totals=totals.map((v,p)=>v+S.result.scores[p]);
    }
    update();
  }
  function update() {
    clearTimeout(timer); picks=[];
    write(KEY,{S,round,totals,reveal});
    render();
    if (S.result) return finish();
    if (reveal || ['dog','shown','cancel'].includes(S.phase)) return;
    if (S.phase==='collect') timer=setTimeout(()=>play(R.choose(S,level)),1050);
    else if (S.turn) timer=Computer.schedule(()=>play(R.choose(S,level)),quiet?120:620);
  }
  function tap(e) {
    const b=e.target.closest('[data-a]'), c=e.target.closest('.mine:not(.no)');
    if (b && !b.disabled) return play(S.phase==='discard'?picks:Number(b.dataset.a));
    if (!c) return;
    const v=Number(c.dataset.c);
    if (S.phase==='play') return play(v);
    picks=picks.includes(v)?picks.filter(x=>x!==v):[...picks,v]; render();
    board.querySelector('[data-c="'+v+'"]').focus({preventScroll:true});
  }
  board.onclick=tap;
  board.onkeydown=e=>{ if (e.target.matches('.mine') && ['Enter',' '].includes(e.key)) { e.preventDefault(); tap(e); } };
  $('hint').onclick=()=>{
    const a=R.choose(S,3);
    if (Array.isArray(a)) { picks=a; return render(); }
    const el=board.querySelector(S.phase==='play'?'[data-c="'+a+'"]':'[data-a="'+a+'"]');
    if (el) { el.classList.add('suggest'); el.focus(); setTimeout(()=>el.classList.remove('suggest'),1700); }
  };
  $('new').onclick=()=>{ if (!round && !S.past.length || confirm(T.sure)) fresh(); };
  $('opt').value=level; $('opt').onchange=e=>write(KEY+'-opt',level=Number(e.target.value));
  const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
  const panel = $('rulesBox');
  if (panel) {
    const fill = () => { panel.innerHTML = `<h2>${esc(T.rules)}</h2>${OPTS.map((o) => (o.values ? `<label class="opt"><span>${esc(o.label)}${o.note ? `<small>${esc(o.note)}</small>` : ''}</span><select data-o="${o.id}">${o.values.map((v, i) => `<option value="${v}"${String(rules[o.id]) === String(v) ? ' selected' : ''}>${esc(o.names?.[i] ?? v)}</option>`).join('')}</select></label>` : `<label class="opt"><input type="checkbox" data-o="${o.id}"${rules[o.id] ? ' checked' : ''}> <span>${esc(o.label)}${o.note ? `<small>${esc(o.note)}</small>` : ''}</span></label>`)).join('')}<p class="credit">${pack.credit}</p><p class="note">${esc(T.rulesNote)}</p><button type="button" class="done">${esc(T.done)}</button>`; };
    $('rules').onclick = () => { fill(); panel.showModal(); };
    panel.addEventListener('click', (ev) => { if (ev.target === panel || ev.target.closest('.done')) panel.close(); });
    panel.addEventListener('change', (ev) => { const o = ev.target.dataset.o; if (!o) return; rules[o] = ev.target.type === 'checkbox' ? ev.target.checked : Number(ev.target.value); try { Soli.store.setItem(RKEY, JSON.stringify(rules)); } catch {   } });
  }
  const paint = () => { for (const k in look) root.dataset[k] = look[k]; }; paint();
  const sty = $('sty');
  sty.innerHTML = Object.entries({ table: ['green', 'blue', 'wine', 'night'], back: ['red', 'blue', 'green', 'black'], cards: ['classic', 'big'] }).map(([k, v]) => `<div data-row="${k}">${v.map((x) => `<button type="button" class="sw sw-${k}" data-k="${k}" data-v="${x}" aria-label="${k}: ${x}"></button>`).join('')}</div>`).join('');
  sty.onclick = (ev) => { const b = ev.target.closest('button'); if (!b) { if (ev.target === sty) sty.close(); return; } look[b.dataset.k] = b.dataset.v; try { Soli.store.setItem('solicards-look', JSON.stringify(look)); } catch {   } paint(); };
  $('style').onclick = () => sty.showModal();

  sty.classList.add('tarotStyle');
  if (S) { reveal=saved.reveal; update(); } else fresh();
})();
