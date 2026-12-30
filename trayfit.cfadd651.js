 
const TrayFit = (() => {
  const edges = [[1,0],[0,1],[-1,0],[0,-1]];
  function normalize(cells) {
    const left = Math.min(...cells.map(p=>p[0])), top = Math.min(...cells.map(p=>p[1]));
    return cells.map(([x,y])=>[x-left,y-top]).sort(([x,y],[u,v])=>y-v || x-u);
  }
  const key = cells => cells.map(([x,y])=>x+5*y).join('.');
  const turn = cells => normalize(cells.map(([x,y])=>[-y,x]));
  const flip = cells => normalize(cells.map(([x,y])=>[-x,y]));
  const size = cells => [1+Math.max(...cells.map(p=>p[0])),1+Math.max(...cells.map(p=>p[1]))];
  function forms(cells, fixed=false) {
    const result = new Map();
    for (let face of fixed ? [cells] : [cells,flip(cells)]) {
      for (let n=0;n<4;n++,face=turn(face)) result.set(key(face),face);
    }
    return result;
  }
  function generate() {
    let group = new Map([['0',[[0,0]]]]);
    for (let count=1;count<5;count++) {
      const next = new Map();
      for (const shape of group.values()) for (const [x,y] of shape) for (const [dx,dy] of edges) {
        const u=x+dx, v=y+dy;
        if (shape.some(([a,b])=>a===u && b===v)) continue;
        const variants = forms(normalize([...shape,[u,v]]));
        const first = [...variants.keys()].sort()[0];
        next.set(first,variants.get(first));
      }
      group=next;
    }
    return [...group.values()];
  }
   
  const shapes = Object.fromEntries(generate().map((cells,i)=>['PYFXTLUZVNWI'[i],cells]));
  const squares = ({id,x,y,cells}) => cells.map(([u,v])=>[x+u,y+v]);
  const offset = (p,w) => squares(p).map(([x,y])=>y*w+x);
  function fits(board,placed,p) {
    if (!board.faces[p.id] || !Number.isInteger(p.x) || !Number.isInteger(p.y) ||
        !forms(board.faces[p.id],board.fixed).has(key(p.cells))) return false;
    const occupied = new Set(placed.filter(q=>q.id!==p.id).flatMap(q=>offset(q,board.w)));
    return squares(p).every(([x,y])=>x>=0 && y>=0 && x<board.w && y<board.h && !occupied.has(y*board.w+x));
  }
  function solved(board,placed) {
    return placed.length*5===board.w*board.h && new Set(placed.map(p=>p.id)).size===placed.length &&
      placed.every(p=>fits(board,placed,p));
  }

   
  function partition({w,h},placed) {
    const grid=Array(w*h).fill('.');
    for (const p of placed) for (const i of offset(p,w)) grid[i]=p.id;
    const mirror=grid.map((_,i)=>grid[i+w-1-2*(i%w)]);
    return [grid.join(''),mirror.join(''),grid.reverse().join(''),mirror.reverse().join('')].sort()[0];
  }

  function tray(ids,w,fixed=false,faces=shapes) {
    const n=ids.length*5, h=n/w, start={}, rows=Array.from({length:n},()=>[]);
    for (const [j,id] of [...ids].entries()) {
      start[id]=faces[id];
      for (const cells of forms(start[id],fixed).values()) {
        const [width,height]=size(cells);
        for (let y=0;y<=h-height;y++) for (let x=0;x<=w-width;x++) {
          const pose={id,x,y,cells}, indices=offset(pose,w);
          rows[indices[0]].push({pose,indices,bit:1<<j});
        }
      }
    }
    const neighbors=rows.map((_,i)=>edges.filter(([dx,dy])=>i%w+dx>=0 && i%w+dx<w &&
      i+dy*w>=0 && i+dy*w<n).map(([dx,dy])=>i+dx+dy*w));
    return {w,h,ids,faces:start,fixed,rows,neighbors};
  }

   
  function search(board,placed=[],exclude='') {
    const {w,h,ids,rows,neighbors}=board, n=w*h;
    const filled=new Uint8Array(n), seen=new Uint8Array(n), queue=new Uint8Array(n);
    const path=placed.slice();
    let failures=0, mask=0;
    for (const p of placed) {
      const bit=1<<ids.indexOf(p.id);
      if (mask&bit || !fits(board,placed,p)) return {cover:null,failures};
      mask|=bit;
      for (const i of offset(p,w)) filled[i]=1;
    }
     
    function possible(first) {
      seen.set(filled);
      for (let i=first;i<n;i++) if (!seen[i]) {
        seen[i]=1;
        queue[0]=i;
        let end=1;
        for (let j=0;j<end;j++) for (const k of neighbors[queue[j]]) if (!seen[k]) {
          seen[k]=1;
          queue[end++]=k;
        }
        if (end%5) return false;
      }
      return true;
    }
    function visit(first,used) {
      while (filled[first]) first++;
      if (first===n) return !exclude || partition(board,path)!==exclude;
      if (!possible(first)) return false;
      next: for (const {pose,indices,bit} of rows[first]) {
        if (used&bit) continue;
        for (const i of indices) if (filled[i]) continue next;
        for (const i of indices) filled[i]=1;
        path.push(pose);
        if (visit(first+1,used|bit)) return true;
        failures++;
        path.pop();
        for (const i of indices) filled[i]=0;
      }
      return false;
    }
    const cover=visit(0,mask) ? path : null;
    return {cover,failures};
  }

  function hint(board,placed) {
    const {cover}=search(board,placed);
    if (cover) return {target:cover[placed.length]};
     
    let lo=0, hi=placed.length;
    while (lo+1<hi) {
      const mid=(hi+lo)>>1;
      if (search(board,placed.slice(0,mid)).cover) lo=mid;
      else hi=mid;
    }
    return {remove:placed[lo]};
  }

  const sets=[
    ['LTY','LVN','PUN','LPV','PUY','PUF','PUV'],
    ['PTVWYF','ITVYNF','LIPTWN','IPUYZN','LIPVWY','LPWYZN','PUYZNF','LIPWYZ','LIPTUX','LPVWYZ','LIUYZF','LIPTUZ','ITVYZN','LIPTWY','ITUVWN','ITUVZF','LIUWYN','LIPTVZ'],
    ['TXYWZNFUVPLI'],['TXYWZNFUVPLI']
  ];
  const cache=new Map();
  function ranked(level,fixed=false) {
    const k=level+':'+fixed;
    if (!cache.has(k)) {
      const w=[5,6,10,12][level];
      const list=sets[level].map(ids=>{
        let board=tray(ids,w);
        if (fixed) {
          const faces={};
          for (const p of search(board).cover) {
            faces[p.id]=forms(shapes[p.id],true).has(key(p.cells)) ? shapes[p.id] : flip(shapes[p.id]);
          }
          board=tray(ids,w,true,faces);
        }
        const {cover,failures}=search(board);
        if (!cover) throw Error('Unsolvable tray '+ids);
        return {board,failures};
      });
      cache.set(k,list.sort((a,b)=>a.failures-b.failures));
    }
    return cache.get(k);
  }
  function deal(level=0,index=0,fixed=false) {
    const list=ranked(level,fixed), {board}=list[index%list.length];
    const rack={};
    for (const [j,id] of [...board.ids].entries()) {
      let face=board.faces[id];
      if (index && !fixed && (index+j)%3===0) face=flip(face);
      for (let r=index ? (index*3+j+Math.floor(index/4))%4 : 0;r>0;r--) face=turn(face);
      rack[id]=face;
    }
    return {board,state:{rack,placed:[],selected:board.ids[0]}};
  }
  function daily(date=new Date()) {
    const local=Date.UTC(date.getFullYear(),date.getMonth(),date.getDate());
    const day=Math.floor(local/86400000);
    return {level:[0,1,1,2,1,0,3][day%7], index:day, fixed:false, date:new Date(local).toISOString().slice(0,10)};
  }
   
  function move(board,state,action,x,y) {
    const {selected:id,placed,rack}=state;
    const old=placed.find(p=>p.id===id);
    let cells=rack[id];
    if (action==='lift') {
      return old ? {...state,placed:placed.filter(p=>p!==old)} : state;
    }
    if (action==='turn' || action==='flip') {
      if (action==='flip' && board.fixed) return state;
      cells=action==='turn' ? turn(cells) : flip(cells);
      if (key(cells)===key(rack[id])) return state;
      if (!old) return {...state,rack:{...rack,[id]:cells}};
      x=old.x; y=old.y;
    } else if (action!=='place' || (old && old.x===x && old.y===y)) return state;
    const pose={id,x,y,cells};
    if (!fits(board,placed,pose)) return state;
    const next=[...placed.filter(p=>p!==old),pose];
    const free=action==='place' && [...board.ids].find(k=>!next.some(p=>p.id===k));
    return {rack:{...rack,[id]:cells},placed:next,selected:free || id};
  }

  return {shapes,turn,flip,forms,key,size,squares,tray,search,partition,solved,fits,hint,ranked,deal,daily,move};
})();
if (typeof module!=='undefined') module.exports=TrayFit;
(() => {
  const R=TrayFit, $=id=>document.getElementById(id);
  const {t}=JSON.parse($('cfg').textContent);
  const tray=$('tf-tray'), rack=$('tf-rack'), root=$('tf'), level=$('opt');
  const colors={L:'#db593e',T:'#479dd2',Y:'#efa137',P:'#239d8f',V:'#9773cc',N:'#ed866b',
    U:'#6aabd8',F:'#ca527e',I:'#94b852',X:'#edb147',W:'#5683c6',Z:'#46bd9d'};
  let board,state,mode,history=[],mark,alternate,showOther=false,drag;
  let cursor=[0,0];
  const unit=40;
  const onBoard=id=>state.placed.find(p=>p.id===id);
  const inside=(p,x,y)=>p.cells.some(([u,v])=>p.x+u===x && p.y+v===y);
  const focused=()=>document.activeElement===tray;
  const cellKey=([x,y])=>x+','+y;

   
  function outline(cells) {
    const edges=new Map();
    for (const [x,y] of cells) {
      const corners=[[x,y],[x+1,y],[x+1,y+1],[x,y+1]];
      for (let i=0;i<4;i++) {
        const a=cellKey(corners[i]), b=cellKey(corners[(i+1)%4]);
        if (!edges.delete(b+' '+a)) edges.set(a+' '+b,[a,b]);
      }
    }
    const next=new Map(edges.values()), first=next.keys().next().value;
    let d='M', at=first;
    do {
      d+=at.split(',').map(n=>n*unit).join(' ')+' ';
      at=next.get(at);
    } while (at!==first);
    return d+'Z';
  }
  function piece({id,cells,x=0,y=0},chosen=false,kind='') {
    const d=outline(cells), [a,b]=cells[0], dotX=(a+.5)*unit, dotY=(b+.5)*unit;
    const seams=cells.map(([u,v])=>`M${u*unit} ${v*unit}h40v40h-40z`).join('');
    return `<g transform="translate(${x*unit} ${y*unit})" data-piece="${id}" class="tf-piece ${kind}${chosen?' tf-chosen':''}">
      <path d="${d}" fill="${colors[id]}" class="tf-body"/>
      <path d="${seams}" fill="none" stroke="#432412" stroke-opacity=".16"/>
      <path d="${d}" class="tf-edge"/>
      ${chosen?`<circle cx="${dotX}" cy="${dotY}" r="5" fill="#fff6d2" stroke="#513124" stroke-width="2"/>`:''}
      ${kind==='tf-wrong'?`<path d="M${dotX-10} ${dotY-10}l20 20m0-20l-20 20" stroke="#fff9ef" stroke-width="12"/><path d="M${dotX-10} ${dotY-10}l20 20m0-20l-20 20" stroke="#b21719" stroke-width="7"/>`:''}
    </g>`;
  }
  function paint() {
    const {w,h}=board;
    const placed=showOther?alternate:state.placed;
    const moving=drag?.active;
    tray.classList.toggle('tf-dragging',!!moving);
    let html='';
    for (let y=0;y<h;y++) for (let x=0;x<w;x++) {
      html+=`<rect x="${x*unit+1}" y="${y*unit+1}" width="38" height="38" rx="2" fill="#f3e2be"/>`;
    }
    for (const p of placed) {
      if (moving && p.id===drag.id) continue;
      html+=piece(p,!done() && p.id===state.selected,mark?.remove===p?'tf-wrong':'');
    }
    if (moving) {
      const p=drag.pose;
      const over=R.squares(p).some(([x,y])=>x>=0 && y>=0 && x<w && y<h);
      html+=piece(p,false,!over || R.fits(board,state.placed,p)?'tf-preview':'tf-invalid');
    } else if (mark?.target) html+=piece(mark.target,false,'tf-target');
    if (focused() && !done()) html+=`<rect x="${cursor[0]*unit+4}" y="${cursor[1]*unit+4}" width="32" height="32" fill="none" stroke="#1b2633" stroke-width="3" stroke-dasharray="6 3"/>`;
    tray.innerHTML=html;
  }
  const done=()=>state.placed.length===board.ids.length;
  function draw() {
    const {ids,w,h,fixed}=board, won=done();
    const id=state.selected;
    root.dataset.count=ids.length;
    root.classList.toggle('tf-complete',won);
    tray.setAttribute('viewBox',`0 0 ${w*unit} ${h*unit}`);
    tray.setAttribute('aria-label',t.tray+' '+h+' × '+w);
    root.style.setProperty('--tf-ratio',w/h);
    const before=document.activeElement?.dataset.id;
    rack.innerHTML=[...ids].map(k=>{
      const cells=state.rack[k], [width,height]=R.size(cells);
      const side=Math.max(width,height,ids.length===3?4:3)*unit+20, active=k===id && !onBoard(k);
      return `<button data-id="${k}" aria-label="${t.piece} ${k}" aria-pressed="${active}"${onBoard(k)?' disabled':''}>
        <svg viewBox="${(width*unit-side)/2} ${(height*unit-side)/2} ${side} ${side}" aria-hidden="true">${piece({id:k,cells},active)}</svg></button>`;
    }).join('');
    if (before) (onBoard(before)?tray:rack.querySelector('[data-id="'+before+'"]')).focus({preventScroll:true});
    const stamp=fixed?t.fixed:'';
    $('tf-status').textContent=[stamp,won?t.won:stamp?'':t.start].filter(Boolean).join(' · ');
    $('day').setAttribute('aria-pressed',!!mode.date);
    level.value=mode.level+(fixed?4:0);
    $('undo').disabled=!history.length || showOther;
    $('hint').disabled=won;
    $('tf-lift').disabled=!onBoard(id);
    $('tf-turn').disabled=R.key(state.rack[id])===R.key(R.turn(state.rack[id]));
    $('tf-flip').disabled=fixed || R.key(state.rack[id])===R.key(R.flip(state.rack[id]));
    if (won && alternate===undefined) alternate=R.search(board,[],R.partition(board,state.placed)).cover;
    $('tf-other').hidden=!won || !alternate;
    $('tf-other').textContent=showOther?t.mine:t.other;
    paint();
  }
  const challenge=Soli.challenge(t,null,()=>({started:!!state?.placed.length,resume:null}));
  function start(next) {
    mode=next;
    challenge(mode.date || '');
    ({board,state}=R.deal(next.level,next.index,next.fixed));
    history=[]; mark=drag=alternate=undefined; showOther=false; cursor=[0,0];
    draw();
  }
  function choose(next) {
    if (!done() && state.placed.length) Soli.confirmNew(t,()=>start(next));
    else start(next);
  }
  function change(action,x,y,face) {
    if (done()) return;
    const id=state.selected;
    const current=face?{...state,rack:{...state.rack,[id]:face}}:state;
    const next=R.move(board,current,action,x,y);
    mark=undefined;
    if (next!==current) {
      history.push(state);
      state=next;
      Soli.played();
      if (mode.date && done()) Soli.finish('trayfit',mode.date);
    } else {
      tray.animate?.([{outline:'3px solid #ff6656'},{outline:'3px solid transparent'}],{duration:420});
    }
    draw();
  }
  function select(id) {
    if (id!==state.selected) mark=undefined;
    state={...state,selected:id};
    draw();
  }
  function tap(x,y) {
    if (done() || x<0 || y<0 || x>=board.w || y>=board.h) return;
    cursor=[x,y];
    const p=state.placed.find(q=>inside(q,x,y)), target=mark?.target;
    if (p) select(p.id);
    else if (target && inside(target,x,y)) change('place',target.x,target.y,target.cells);
    else change('place',x-state.rack[state.selected][0][0],y);
  }

  $('tf-turn').onclick=()=>change('turn');
  $('tf-flip').onclick=()=>change('flip');
  $('tf-lift').onclick=()=>change('lift');
  $('tf-other').onclick=()=>{showOther=!showOther;draw();};
  $('undo').onclick=()=>{
    if (!history.length || showOther) return;
    state=history.pop(); mark=alternate=undefined;
    draw();
  };
  $('hint').onclick=()=>{
    mark=R.hint(board,state.placed);
    const p=mark.target || mark.remove;
    state={...state,selected:p.id};
    cursor=R.squares(p)[0];
    draw();
  };
  level.onchange=()=>{
    const option=+level.value;
    level.value=mode.level+(board.fixed?4:0);
    choose({level:option%4,index:0,fixed:option>=4});
  };
  $('day').onclick=()=>choose(mode.date===Soli.dealDate()?{level:mode.level,index:mode.index+1,fixed:board.fixed}:R.daily());
  $('new').onclick=()=>choose({level:mode.level,index:mode.index+1,fixed:board.fixed});
  rack.onclick=e=>{
    const button=e.target.closest('button');
    if (button && !button.disabled) select(button.dataset.id);
  };
  tray.onfocus=tray.onblur=()=>paint();
  tray.onkeydown=e=>{
    const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if (d) {
      cursor=[Math.min(board.w-1,Math.max(0,cursor[0]+d[0])),Math.min(board.h-1,Math.max(0,cursor[1]+d[1]))];
      paint();
    } else if (e.key==='Enter'||e.key===' ') tap(...cursor);
    else if (e.key==='Delete'||e.key==='Backspace') change('lift');
    else return;
    e.preventDefault();
  };

  function point(e,svg) {
    const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    return [p.x/unit,p.y/unit];
  }
  function press(e) {
    if (done() || e.button!==0 || !e.isPrimary || drag) return;
    const svg=e.target.closest('svg');
    if (!svg) return;
    let [x,y]=point(e,svg).map(Math.floor);
    const p=svg===tray ? state.placed.find(q=>inside(q,x,y)) : null;
    const id=p?.id || svg.parentElement.dataset.id;
    if (svg!==tray && !id) return;
    let anchor=[0,0];
    if (id) {
      const distance=([u,v])=>(u+(p?.x||0)-x)**2+(v+(p?.y||0)-y)**2;
      anchor=state.rack[id].reduce((a,b)=>distance(a)<=distance(b)?a:b);
    }
    drag={id,anchor,startX:e.clientX,startY:e.clientY,pointer:e.pointerId,fromTray:svg===tray};
    root.setPointerCapture(e.pointerId);
  }
  tray.onpointerdown=rack.onpointerdown=press;
  root.onpointermove=e=>{
    if (!drag?.id || drag.pointer!==e.pointerId) return;
    if (!drag.active && Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)<5) return;
    const [x,y]=point(e,tray).map(Math.floor), {id,anchor}=drag;
    drag.active=true;
    drag.pose={id,x:x-anchor[0],y:y-anchor[1],cells:state.rack[id]};
    paint();
  };
  root.onpointerup=e=>{
    if (!drag || drag.pointer!==e.pointerId) return;
    const {active,fromTray,id,anchor}=drag;
    drag=undefined;
    const [x,y]=point(e,tray).map(Math.floor);
    if (active) {
      state={...state,selected:id};
      change('place',x-anchor[0],y-anchor[1]);
    } else if (fromTray) tap(x,y);
    else if (id) select(id);
  };
  root.onlostpointercapture=root.onpointercancel=()=>{if (drag) {drag=undefined;paint();}};

  const sty=$('sty');
  let look;
  try { look=JSON.parse(Soli.store.getItem('solicards-look')); } catch {}
  look=look || {};
  function felt() {
    document.documentElement.dataset.table=look.table || 'green';
    sty.querySelectorAll('[data-v]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===document.documentElement.dataset.table));
  }
  $('style').onclick=()=>sty.showModal();
  sty.onclick=e=>{
    if (e.target===sty) sty.close();
    if (!e.target.dataset.v) return;
    look.table=e.target.dataset.v;
    felt();
    Soli.store.setItem('solicards-look',JSON.stringify(look));
  };
  felt();
  start(new URLSearchParams(location.search).has('daily') ? R.daily() : {level:0,index:0,fixed:false});
})();
