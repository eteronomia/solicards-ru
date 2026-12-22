 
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
 
var Tysiac=(() => {
  const deck=Array.from({length:24},(_,i) => i), defaults={players:3};
  const suit=c => Math.floor(c/6), points=deck.map(c => [0,2,3,4,10,11][c%6]), values=[40,100,60,80];
  const sum=a => a.reduce((n,c) => n+points[c],0), mate=c => c%6===2 || c%6===3 ? c^1 : -1;
  const meld=(h,c) => h.includes(mate(c)) ? values[suit(c)] : 0;
  const limit=h => Math.min(360,h.reduce((v,c) => v+(c%6===2 ? meld(h,c) : 0),120));
  let rand=Math.random;
  function shuffle(d) {
    for (let i=d.length-1;i>0;i--) { const j=Math.floor(rand()*(i+1)), c=d[i]; d[i]=d[j]; d[j]=c; }
    return d;
  }
  function start({players:n=3}={},dealer=Math.floor(rand()*n),d=shuffle(deck.slice()),total=Array(n).fill(0)) {
    const solo=(dealer+1)%n, size=n===3 ? 7 : 10, calls=Array(n).fill(null);
    calls[solo]=100;
    return {n,dealer,total,phase:'bid',solo,turn:(solo+1)%n,bid:100,calls,
      hand:calls.map((_,p) => d.slice(p*size,(p+1)*size)), musik:d.slice(n*size), shown:[],given:[],
      trick:[],history:[],trump:-1,bonus:total.map(() => 0),pts:total.map(() => 0),excluded:total.map(() => 0),known:total.map(() => [])};
  }
  const beats=(c,b,t) => suit(c)===suit(b) ? c>b : suit(c)===t;
  function bestCard(trick,t) {
    return trick.reduce((a,x) => beats(x[1],a[1],t) ? x : a);
  }
  function follow(h,trick,t) {
    if (!trick.length) return h;
    const lead=suit(trick[0][1]), same=h.filter(c => suit(c)===lead), pool=same.length ? same : h;
    const b=bestCard(trick,t)[1], higher=pool.filter(c => beats(c,b,t));
    return higher.length ? higher : pool;
  }
  const legal=s => follow(s.hand[s.turn],s.trick,s.trump);
  function play(s,c) {
    const {hand,turn:p,trick,n}=s, h=hand[p];
    if (!legal(s).includes(c)) throw Error('Illegal play');
     
    if (trick.length) {
      for (const x of deck) if (!follow([c,x],trick,s.trump).includes(c)) s.excluded[p]|=1<<x;
    } else if (meld(h,c)) {
      s.bonus[p]+=meld(h,c); s.trump=suit(c); s.known[p].push(mate(c));
    } else if (mate(c)>=0) s.excluded[p]|=1<<mate(c);
    h.splice(h.indexOf(c),1); trick.push([p,c]); s.turn=(p+1)%n;
    if (trick.length<n) return;
    const w=bestCard(trick,s.trump)[0];
    s.pts[w]+=sum(trick.map(x => x[1])); s.history.push(trick); s.trick=[]; s.turn=w;
    if (!h.length) { s.phase='done'; s.pts[w]+=sum(s.musik); }
    return w;
  }
  function move(s,x) {
    const {phase,turn:p,hand,n,calls,bid}=s, h=hand[p];
    if (phase==='bid') {
      if (x!==0 && (x!==bid+10 || x>limit(h))) throw Error('Bid');
      calls[p]=x;
      if (x) { s.solo=p; s.bid=x; }
      do { s.turn=(s.turn+1)%n; } while (calls[s.turn]===0);
      if (s.turn===s.solo) s.phase='take';
    } else if (phase==='take') {
      if (x!==0 && !(n===2 && x===1)) throw Error('Musik');
      const a=s.musik.splice(2*x,n);
      if (bid>100) s.shown=a;
      h.push(...a); s.phase='give';
    } else if (phase==='give') {
      if (x.length!==2 || x[0]===x[1] || !x.every(c => h.includes(c))) throw Error('Give');
      hand[p]=h.filter(c => !x.includes(c)); s.given=x.slice();
      if (n===2) s.musik.push(...x);
      else x.forEach((c,i) => hand[(p+i+1)%n].push(c));
      s.phase='raise';
    } else if (phase==='raise') {
      if (!Number.isInteger(x) || x%10 || x<bid || x>Math.max(bid,limit(h))) throw Error('Contract');
      s.bid=x; s.phase='play';
    } else if (phase==='play') return play(s,x);
  }
  const round=x => Math.floor((x+4)/10)*10;
  function score(s) {
    const raw=s.pts.map((x,p) => x+s.bonus[p]), win=raw[s.solo]>=s.bid;
    const delta=raw.map((x,p) => p===s.solo ? win ? s.bid : -s.bid : Math.min(round(x),990-s.total[p]));
    const total=delta.map((x,p) => s.total[p]+x);
    return {raw,win,delta,total,over:total[s.solo]>=1000};
  }

   
  function view(s) {
    const {n,turn:p,solo:d,trick,phase,trump,bid,pts,bonus,excluded,shown}=s;
    const known=s.known.map(a => a.slice()), out=[];
    if (p===d) {
      if (n===3) s.given.forEach((c,i) => known[(p+1+i)%n].push(c));
      else out.push(...s.given);
    }
    const seen=s.history.flat().concat(trick).map(x => x[1]);
    return {n,p,d,trick,phase,trump,bid,excluded,shown,known,out,seen,h:s.hand[p],raw:pts.map((x,i) => x+bonus[i])};
  }
   
   
  function sampler(v) {
    const {n,p,h,seen,out,known,excluded,trick}=v, a=(p+1)%n, b=n===3 ? (a+1)%n : -1;
    const left=[],right=out.slice(),pool=[];
    for (const c of deck) {
      if (h.includes(c)||seen.includes(c)||out.includes(c)) continue;
      if (known[a].includes(c) || b>=0 && excluded[b] & (1<<c)) left.push(c);
      else if (b>=0 && known[b].includes(c) || excluded[a] & (1<<c)) right.push(c);
      else pool.push(c);
    }
    const cut=h.length-Number(trick.some(x => x[0]===a))-left.length;
    return () => {
      shuffle(pool);
      const hand=[]; hand[p]=h.slice(); hand[a]=left.concat(pool.slice(0,cut));
      const rest=right.concat(pool.slice(cut));
      if (b>=0) hand[b]=rest;
      return {hand,extra:b<0 ? sum(rest) : 0};
    };
  }
  function best(a,f) {
    let pick,top=-Infinity;
    for (const c of a) { const x=f(c); if (x>top) { top=x; pick=c; } }
    return pick;
  }
   
   
  function policy(h,lead,b,t) {
    let pick,top=-Infinity;
    for (const c of h) {
      const pair=meld(h,c);
      const x=lead<0 ? pair-c%2+points[c]+(c%6===5 ? 10 : 0) :
        (suit(c)===lead ? 100 : 0)+(beats(c,b,t) ? 70 : 0)-points[c]-(pair ? 12 : 0);
      if (x>top) { top=x; pick=c; }
    }
    return pick;
  }
  const quick=(h,trick,t) => policy(h,trick.length ? suit(trick[0][1]) : -1,trick.length ? bestCard(trick,t)[1] : -1,t);
  function rollout(v,{hand,extra},first) {
    const a=hand.map(h => h.slice()), raw=v.raw.slice(), trick=v.trick;
    let t=v.trump,p=v.p,k=trick.length,lead=k ? suit(trick[0][1]) : -1,pot=0,b=-1,w;
    for (const [q,c] of trick) {
      if (b<0 || beats(c,b,t)) { b=c; w=q; }
      pot+=points[c];
    }
    while (a[p].length) {
      const h=a[p], c=first??policy(h,lead,b,t); first=undefined;
      if (!k) {
        lead=suit(c);
        const value=meld(h,c);
        if (value) { raw[p]+=value; t=lead; }
      }
      if (!k || beats(c,b,t)) { b=c; w=p; }
      h.splice(h.indexOf(c),1); pot+=points[c];
      if (++k===v.n) {
        p=w; raw[p]+=pot; k=pot=0; lead=-1;
      } else p=(p+1)%v.n;
    }
    raw[p]+=extra;
    return raw;
  }
  const cost=(h,c) => points[c]+(meld(h,c) || (mate(c)>=0 ? 8 : 0));
  const cheap=h => h.slice().sort((a,b) => cost(h,a)-cost(h,b)).slice(0,2);
  function give(v,pair,world) {
    const {p,n}=v, hand=world.hand.map(h => h.slice());
    hand[p]=v.h.filter(c => !pair.includes(c));
    if (n===3) pair.forEach((c,i) => hand[(p+i+1)%n].push(c));
    return {hand,extra:world.extra+(n===2 ? sum(pair) : 0)};
  }
  function plan(v) {
    const {h,p,n}=v, pool=deck.filter(c => !h.includes(c)), pairs=[];
    for (const c of h) for (const x of h) if (x>c && !meld(h,c) && !meld(h,x)) pairs.push([c,x]);
    if (!pairs.length) pairs.push(cheap(h));
     
     
    const scores=pairs.map(() => 0), until=performance.now()+55;
    for (let i=0;i<24;i++) {
      shuffle(pool);
      const hand=[]; hand[p]=h; hand[(p+1)%n]=pool.slice(0,n===3 ? 7 : 10);
      if (n===3) hand[(p+2)%n]=pool.slice(7);
      const w={hand,extra:n===2 ? sum(pool.slice(10)) : 0};
      for (let j=0;j<pairs.length;j++) {
        const raw=rollout(v,give(v,pairs[j],w)), x=raw[p];
        scores[j]+=x+(x>=v.bid ? v.bid : 0)-(raw.reduce((a,b) => a+b)-x)/(n-1);
      }
      if (performance.now()>until) break;
    }
    return pairs[scores.indexOf(Math.max(...scores))];
  }
  function estimate(v) {
    const {h,p,n,phase}=v, pool=deck.filter(c => !h.includes(c)), sample=sampler(v), scores=[];
    for (let i=0;i<64;i++) {
      if (phase==='bid') {
        shuffle(pool);
        const full=h.concat(pool.slice(0,n)), hand=[];
        hand[p]=full; hand[(p+1)%n]=pool.slice(n,n===3 ? 10 : 12);
        if (n===3) hand[(p+2)%n]=pool.slice(10);
        scores.push(rollout(v,give({...v,h:full},cheap(full),{hand,extra:n===2 ? sum(pool.slice(12)) : 0}))[p]);
      } else scores.push(rollout(v,sample())[p]);
    }
    scores.sort((a,b) => a-b);
    return Math.floor(scores[phase==='bid' ? 26 : 6]/10)*10;
  }
  function choose(v) {
    const until=performance.now()+55;
    const {h,trick,trump,p,d,bid,n}=v, moves=follow(h,trick,trump);
    if (moves.length===1) return moves[0];
    const sample=sampler(v), scores=deck.map(() => 0);
    for (let i=0;i<24;i++) {
      const w=sample();
      for (const c of moves) {
        const raw=rollout(v,w,c), made=raw[d]>=bid ? bid : -bid;
        scores[c]+=raw[p]+(p===d ? made : -made/(n-1))-(raw.reduce((a,b) => a+b)-raw[p])/(n-1);
      }
      if (performance.now()>until) break;
    }
    return best([quick(h,trick,trump),...moves],c => scores[c]);
  }
  function decide(s,level,cache={}) {
    const v=view(s), {phase,h,bid,n,trick,trump}=v;
    if (phase==='bid' || phase==='raise') {
      const max=limit(h), target=level===3 ? phase==='bid' ? cache.limit??=estimate(v) : estimate(v) :
        max-120+h.reduce((a,c) => a+(c%6===5 ? 20 : c%6===4 ? 10 : 0),level===1 ? 40 : phase==='bid' ? 20 : 0);
      const offer=Math.min(max,target);
      return phase==='bid' ? offer>=bid+10 ? bid+10 : 0 : Math.max(bid,offer);
    }
    if (phase==='take') return n===2 && rand()<.5 ? 1 : 0;
    if (phase==='give') return level===3 ? plan(v) : level===2 ? cheap(h) : shuffle(h.slice()).slice(0,2);
    if (level===3) return choose(v);
    if (level===2) return quick(h,trick,trump);
    const moves=follow(h,trick,trump);
    return moves.find(c => !trick.length && meld(h,c))??moves[Math.floor(rand()*moves.length)];
  }
  return {deck,points,values,suit,sum,meld,limit,start,legal,move,score,view,sampler,decide,defaults,random:f => rand=f};
})();
if (typeof module!=='undefined') module.exports=Tysiac;
(() => {
  const localStorage = Soli.store;
  const $=id => document.getElementById(id), cfg=JSON.parse($('cfg').textContent), T=cfg.t, R=Tysiac, pack=cfg.decks[0];
  const board=$('board'), KEY='solicards-tysiac', RKEY=KEY+'-rules', OPTS=cfg.options;
  const read=(k,d) => { try { return JSON.parse(localStorage.getItem(k))??d; } catch { return d; } };
  const write=(k,v) => { try { localStorage.setItem(k,JSON.stringify(v)); } catch {   } };
  const rules={...R.defaults,...read(RKEY,{})}, quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const players=CardReview.seats(cfg,3,render);
  T.names=players.names;
  const name=p => T.names[p], signed=n => n>0 ? '+'+n : String(n), esc=s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;');
  const saved=read(KEY,{});
  let S=saved.S||R.start(rules), level=read(KEY+'-opt',2), cache=[{},{},{}];
  let picks=[], reveal=false, collect=false, timer, hint, message='';
  const add=(tag,cls) => { const e=document.createElement(tag); e.className=cls; board.append(e); return e; };
  const tags=[0,1,2].map(() => add('span','tag')), box=add('div','pick'), call=add('div','contract');
  call.setAttribute('role','status'); box.setAttribute('aria-live','polite');
  const su=R.suit, rk=c => [8,10,11,12,9,0][c%6];
  const label=c => pack.ranks[rk(c)]+' '+pack.suits[su(c)];
  const short=c => ['9','W','D','K','10','A'][c%6], sign=c => ['♠︎','♥︎','♣︎','♦︎'][su(c)];
  const cards=R.deck.map(c => {
    const e=add('div','card'+(su(c)%2 ? ' red' : '')+(rk(c)>9 ? ' pic' : ''));
    e.dataset.c=c;
    e.innerHTML='<i class="face" style="--s:'+su(c)+';--r:'+rk(c)+'"><b>'+short(c)+'</b><u>'+sign(c)+'</u><em>'+sign(c)+'</em></i><i class="back"></i>';
    e.onclick=() => tap(c);
    e.onkeydown=ev => { if (ev.key==='Enter'||ev.key===' ') { ev.preventDefault(); tap(c); } };
    return e;
  });
  const note=add('div','notice'), slots=[0,1].map(() => add('div','slot'));
  const action=(id,text,off=false) => '<button data-a="'+id+'"'+(off ? ' disabled' : '')+'>'+text+'</button>';
  function ask() {
    const {phase,bid,n}=S, max=R.limit(S.hand[0]);
    if (reveal) return action('next','Dalej');
    if (phase==='bid') return (bid<max ? action(bid+10,bid+10) : '')+action(0,'Pas');
    if (phase==='take') return n===3 ? action(0,'Weź musik') : action(0,'Lewy musik')+action(1,'Prawy musik');
    if (phase==='give') return action('give',n===3 ? 'Oddaj karty' : 'Odłóż karty',picks.length!==2 || picks.includes(null));
    if (phase==='raise') {
      let html='';
      for (let i=bid;i<=Math.max(bid,max);i+=10) html+='<option>'+i+'</option>';
      return '<p>Za ile grasz?</p><select aria-label="Punkty">'+html+'</select>'+action('raise','Gram');
    }
    return '';
  }
  function render() {
    players.resize(S.n);
    const {phase,n,turn,solo,bid,trump,hand}=S, give=phase==='give' && !turn && !reveal, play=phase==='play'||collect;
    const W=board.clientWidth, cx=W/2, narrow=W<700, split=narrow && hand[0].length>6;
    const H=Math.max(542,Math.min(Soli.height()-board.getBoundingClientRect().top-scrollY-64,690));
    const cols=narrow ? 6 : Math.max(8,hand[0].length);
    const cw=Math.min(narrow ? 60 : 103,(W-12)/cols-5,(H-180)/(narrow ? 5.8 : 4)), ch=cw*1.454;
    const low=H-6-ch-(split ? ch+6 : 0), back=Math.min(ch*.62,78), top=back+87, cy=(top+low-36)/2;
    const me=!collect && !turn && phase!=='done', legal=me && play ? R.legal(S) : [], put=new Map();
    board.style.height=H+'px'; board.style.setProperty('--cw',cw+'px'); board.style.setProperty('--ch',ch+'px');
    board.classList.toggle('jumbo',cw<84 || look.cards==='big');
    board.dataset.turn=me ? 'me' : ''; board.dataset.phase=phase;
    function row(h,x,y,k,z,face=true,step=cw+5) {
      h.forEach((c,i) => put.set(c,[x+(i-(h.length-1)/2)*step,y,k,z+i,face]));
    }
    const found=solo ? S.shown : S.found;
    const mine=hand[0].filter(c => !reveal || !found.includes(c)).sort((a,b) => a-b), cut=split ? Math.ceil(mine.length/2) : mine.length;
    row(mine.slice(0,cut),cx,low,1,300); row(mine.slice(cut),cx,low+ch+6,1,320);
    for (let p=1;p<n;p++) row(hand[p].filter(c => !reveal || !found.includes(c)),n===2 ? cx : W*(p===1 ? .25 : .75),3,back/ch,100,false,Math.min(cw*.34,(W*.43-back/1.454)/hand[p].length));
    if (reveal) {
      const k=Math.min(1,(low-top-142)/ch);
      row(found,cx,cy-25-k*ch/2,k,200,true,k*cw+6);
    } else if (phase==='bid'||phase==='take') {
      const k=Math.min(1,(low-36-top-112)/ch);
      if (n===3) row(S.musik,cx,cy-42-ch*k/2,k,200,false,k*cw*.8);
      else for (const i of [0,1]) row(S.musik.slice(i*2,i*2+2),cx+(i ? 1 : -1)*Math.max(58,k*cw),cy-42-ch*k/2,k,200,false,k*cw*.45);
    }
    const trick=(collect || S.phase==='done') && S.history.length ? S.history.at(-1) : S.trick;
    for (const [p,c] of trick) {
      const x=n===3 ? [0,-1.12,1.12][p] : p ? -.57 : .57;
      put.set(c,[cx+x*cw,cy-ch*(p ? .78 : .22),1,400,true]);
    }
    const k=Math.min(1,(low-top-133)/ch), sy=cy-24-ch*k/2;
    slots.forEach((e,i) => {
      e.hidden=!give;
      if (!give) return;
      const x=cx+(i ? 1 : -1)*Math.max(53,cw*.72);
      e.innerHTML='<span>'+(n===3 ? name(i+1) : 'Karta '+(i+1))+'</span>';
      Object.assign(e.style,{left:x+'px',top:sy+'px',width:cw*k+'px',height:ch*k+'px'});
      if (picks[i]!=null) put.set(picks[i],[x,sy,k,410,true]);
    });
    cards.forEach((e,c) => {
      const pos=put.get(c); e.hidden=!pos;
      if (!pos) return;
      const [x,y,k,z,face]=pos, active=me && hand[0].includes(c) && (play || give);
      e.style.transform='translate('+(x-cw/2)+'px,'+(y-ch*(1-k)/2)+'px) scale('+k+')'; e.style.zIndex=z;
      e.classList.toggle('up',face); e.classList.toggle('mine',active);
      e.classList.toggle('no',active && play && !legal.includes(c));
      e.setAttribute('aria-label',face ? label(c) : 'Zakryta karta'); e.tabIndex=active ? 0 : -1;
      e.setAttribute('role',active ? 'button' : 'img');
    });
    tags.forEach((e,p) => {
      e.hidden=p>=n || (!p && give);
      if (e.hidden) return;
      e.style.left=(p && n===3 ? W*(p===1 ? .25 : .75) : cx)+'px'; e.style.top=(p ? back+23 : low-23)+'px';
      e.classList.toggle('on',turn===p && !collect);
      const points=S.pts[p]+S.bonus[p], x=phase==='bid' ? S.calls[p]===0 ? 'pas' : S.calls[p] : play ? points+' pkt' : '';
      e.textContent=name(p)+(x ? ' · '+x : '');
    });
    call.style.top=(back+59)+'px';
    const contract=phase==='bid' ? 'Licytacja · '+name(solo) :
      !play && phase!=='done' ? name(solo)+' · min.' : solo ? name(solo)+' gra za' : 'Grasz za';
    call.textContent=contract+' '+bid+'  |  Atut · '+(trump<0 ? 'brak' : pack.suits[trump]);
    const text=me ? ask() : '';
    box.hidden=!text; box.innerHTML=text;
    box.style.top=(give ? sy+k*ch+42 : reveal ? cy+Math.min(ch,low-top-142)/2+20 : phase==='bid'||phase==='take' ? cy+Math.min(ch,low-36-top-112)/2+6 : cy)+'px';
    note.style.top=(low-(give ? 23 : 58))+'px';
    note.textContent=message;
    if (give || phase==='raise') {
      note.textContent=found.length ? 'Musik · '+found.map(c => short(c)+sign(c)).join('  ') : '';
    }
    if (reveal) { note.textContent='Musik'; note.style.top=(cy-46-Math.min(ch,low-top-142)/2)+'px'; }
    if (phase==='play' && !S.history.length && solo && n===3 && !message) {
      const c=S.given[(n-solo)%n-1]; note.textContent='Dostajesz '+short(c)+sign(c);
    }
    $('scoreline').innerHTML=(S.phase==='done' ? R.score(S).total : S.total).map((x,p) => '<span>'+name(p)+' <b>'+x+'</b></span>').join('');
  }
  function finish() {
    const r=R.score(S), p=S.solo;
    const row=(title,a,cls='') => '<tr class="'+cls+'"><th>'+title+'</th>'+a.map(x => '<td>'+x+'</td>').join('')+'</tr>';
    $('endh').textContent=r.over ? p ? 'Wygrywa '+name(p) : 'Wygrywasz!' : T.handEnd;
    $('endb').innerHTML='<p>'+name(p)+' · '+r.raw[p]+' (cel '+S.bid+')</p><table><thead><tr><th></th>'+
      S.total.map((_,i) => '<th>'+name(i)+'</th>').join('')+'</tr></thead><tbody>'+row('Karty',S.pts)+row('Meldunki',S.bonus)+
      row('Zapis',r.delta.map(signed),'sum')+row('Razem',r.total,'sum')+'</tbody></table>';
    $('endgo').textContent=r.over ? 'Nowa partia' : T.next;
    $('endgo').onclick=() => start(r.over ? null : r.total);
    const face=c=>CardReview.mini(rk(c),su(c),label(c));
    const tricks=S.history.map((trick,i)=>({trick,winner:S.history[i+1]?.[0][0] ?? S.turn}));
    $('endb').innerHTML+=CardReview.tricks(tricks,T.names,face,trick=>R.sum(trick.map(x=>x[1])));
    const musik=S.musik.length ? CardReview.rows([S.musik],['Musik · '+name(S.turn)],face,c=>R.sum([c])) : '';
    $('endb').innerHTML+=musik;
    CardReview.show(T,name(p)+' · '+r.raw[p]+' pkt (cel '+S.bid+') · '+signed(r.delta[p]),r.over?!p:r.delta[0]>Math.max(...r.delta.slice(1)),musik,!r.over);
  }
  function start(total) {
    EndShow.reset(); Computer.reset();
    clearTimeout(timer); reveal=false; collect=false; message=''; picks=[]; cache=[{},{},{}];
    S=total ? R.start({players:S.n},(S.dealer+1)%S.n,undefined,total) : R.start(rules);
    $('end').hidden=true; advance();
  }
  function advance() {
    collect=false; write(KEY,{S}); render();
    if (S.phase==='done') return finish();
    if (S.turn) timer=Computer.schedule(() => step(R.decide(S,level,cache[S.turn])),quiet ? 100 : S.phase==='give' ? 1600 : 730);
  }
  function step(x) {
    const {turn:p,phase}=S;
    if (!p && phase==='take') S.found=S.musik.slice(x*2,x*2+S.n);
    if (!S.trick.length) message='';
    if (phase==='play' && !S.trick.length) {
      const v=R.meld(S.hand[p],x);
      if (v) message=name(p)+' · Meldunek '+v;
    }
    const w=R.move(S,x);
    if (!p) Soli.played();
    reveal=phase==='take' && (!p || S.shown.length>0);
    picks=[];
    if (w>=0) {
      write(KEY,{S}); collect=true; render(); timer=setTimeout(() => { message=''; advance(); },quiet ? 180 : 1100);
    } else advance();
  }
  function tap(c) {
    if (collect || reveal || S.turn || !S.hand[0].includes(c)) return;
    if (S.phase==='give') {
      const i=picks.indexOf(c);
      if (i>=0) picks[i]=null;
      else if (picks.indexOf(null)>=0) picks[picks.indexOf(null)]=c;
      else if (picks.length<2) picks.push(c);
      render();
    } else if (S.phase==='play' && R.legal(S).includes(c)) step(c);
  }
  box.onclick=ev => {
    const id=ev.target.closest('button')?.dataset.a;
    if (!id || S.turn || collect) return;
    if (id==='next') { reveal=false; return render(); }
    step(id==='give' ? picks : id==='raise' ? Number(box.querySelector('select').value) : Number(id));
  };
  $('hint').onclick=() => {
    if (collect || reveal || S.turn || S.phase==='done') return;
    const x=R.decide(S,3);
    if (S.phase==='give') { picks=x.slice(); return render(); }
    if (S.phase==='raise') box.querySelector('select').value=x;
    const e=S.phase==='play' ? cards[x] : box.querySelector('[data-a="'+(S.phase==='raise' ? 'raise' : x)+'"]');
    clearTimeout(hint); board.querySelector('.hint')?.classList.remove('hint');
    e.classList.add('hint'); hint=setTimeout(() => e.classList.remove('hint'),1350);
  };
  $('new').onclick=() => { if (confirm(T.sure)) start(); };
  $('opt').value=level;
  $('opt').onchange=() => { level=Number($('opt').value); cache=[{},{},{}]; write(KEY+'-opt',level); render(); };
  const panel = $('rulesBox');
  if (panel) {
    const fill = () => { panel.innerHTML = `<h2>${esc(T.rules)}</h2>${OPTS.map((o) => (o.values ? `<label class="opt"><span>${esc(o.label)}${o.note ? `<small>${esc(o.note)}</small>` : ''}</span><select data-o="${o.id}">${o.values.map((v, i) => `<option value="${v}"${String(rules[o.id]) === String(v) ? ' selected' : ''}>${esc(o.names?.[i] ?? v)}</option>`).join('')}</select></label>` : `<label class="opt"><input type="checkbox" data-o="${o.id}"${rules[o.id] ? ' checked' : ''}> <span>${esc(o.label)}${o.note ? `<small>${esc(o.note)}</small>` : ''}</span></label>`)).join('')}<p class="note">${esc(T.rulesNote)}</p><button type="button" class="done">${esc(T.done)}</button>`; };
    $('rules').onclick = () => { fill(); panel.showModal(); };
    panel.addEventListener('click', (ev) => { if (ev.target === panel || ev.target.closest('.done')) panel.close(); });
    panel.addEventListener('change', (ev) => { const o = ev.target.dataset.o; if (!o) return; rules[o] = ev.target.type === 'checkbox' ? ev.target.checked : Number(ev.target.value); try { localStorage.setItem(RKEY, JSON.stringify(rules)); } catch {   } });
  }
  const root = document.documentElement, look = { table: 'green', back: 'red', cards: 'classic' }; try { Object.assign(look, JSON.parse(localStorage.getItem('solicards-look') || '{}')); } catch {   }
  const paint = () => { for (const k in look) root.dataset[k] = look[k]; }; paint();
  const sty = $('sty');
  sty.innerHTML = Object.entries({ table: ['green', 'blue', 'wine', 'night'], back: ['red', 'blue', 'green', 'black'], cards: ['classic', 'big'] }).map(([k, v]) => `<div data-row="${k}">${v.map((x) => `<button type="button" class="sw sw-${k}" data-k="${k}" data-v="${x}" aria-label="${k}: ${x}"></button>`).join('')}</div>`).join('');
  sty.onclick = (ev) => { const b = ev.target.closest('button'); if (!b) { if (ev.target === sty) sty.close(); return; } look[b.dataset.k] = b.dataset.v; try { localStorage.setItem('solicards-look', JSON.stringify(look)); } catch {   } paint(); render(); };
  $('style').onclick = () => sty.showModal();

  $('end').classList.add('tysiac-end');
  addEventListener('resize',render);
  advance();
  requestAnimationFrame(() => requestAnimationFrame(() => board.classList.add('ready')));
})();
