const Pegsolo = (() => {
   
   
  function board(rows,gap,route) {
    const triangle=rows.length===5;
    const holes=rows.flatMap((n,y)=>Array.from({length:n},(_,i)=>({
      x:triangle?i:i+(7-n)/2,y
    })));
    const at=(x,y)=>holes.findIndex(p=>p.x===x && p.y===y);
    const axes=[[1,0],[0,1]];
    if (triangle) axes.push([1,1]);
    const jumps=[];
    for (const [from,{x,y}] of holes.entries()) for (const [u,v] of axes) {
      for (const sign of [-1,1]) {
        const dx=u*sign, dy=v*sign, to=at(x+2*dx,y+2*dy);
        if (to<0) continue;
        const over=at(x+dx,y+dy);
        jumps.push(Object.freeze({from,over,to,delta:2**to-2**from-2**over}));
      }
    }
    const start=2**holes.length-1-2**gap;
    return {holes,jumps,start,route,at};
  }

   
   
  const boards={
    english:board([3,3,7,7,7,3,3],16,[
      [18,16],[5,17],[12,10],[26,12],[3,5],[9,11],[2,10],[7,9],[21,7],[23,21],
      [6,8],[20,22],[0,2],[25,23],[10,24],[12,10],[29,17],[17,5],[2,10],[23,21],
      [30,22],[32,30],[16,14],[13,15],[15,3],[10,8],[3,15],[15,27],[30,22],[21,23],[28,16]
    ]),
    french:board([3,5,7,7,7,5,3],0,[
      [2,0],[11,1],[13,11],[7,5],[27,13],[10,12],[8,10],[1,11],[3,5],[22,8],
      [23,9],[25,23],[29,16],[10,24],[35,25],[33,31],[8,10],[30,17],[19,32],
      [36,26],[17,19],[19,6],[14,12],[28,14],[11,13],[14,12],[6,19],[19,32],
      [32,30],[34,24],[25,23],[23,9],[9,11],[11,1],[0,2]
    ]),
    triangle:board([1,2,3,4,5],0,[
      [5,0],[3,5],[11,4],[0,3],[6,1],[13,11],[10,12],[9,2],[12,5],[2,9],[14,5],[5,3],[3,0]
    ])
  };
  const alternatives={
    english:[
      [
        [18,16],[15,17],[28,16],[21,23],[13,15],[30,22],[32,30],[23,21],[25,23],[20,22],
        [23,21],[9,23],[10,24],[2,10],[23,25],[0,2],[8,22],[6,8],[26,24],[12,26],
        [3,15],[15,27],[30,22],[21,23],[23,25],[26,24],[29,17],[17,5],[2,10],[11,9],
        [4,16]
      ]
    ],
    french:[
      [
        [10,0],[6,4],[8,10],[3,5],[19,6],[14,12],[32,19],[28,26],[22,8],[6,4],
        [23,9],[30,32],[33,31],[25,23],[29,16],[9,23],[35,25],[11,9],[8,10],[19,6],
        [7,5],[21,19],[19,32],[36,26],[26,24],[17,30],[34,24],[23,25],[25,11],[11,9],
        [0,10],[9,11],[2,0],[11,1],[0,2]
      ],
      [
        [10,0],[8,10],[6,4],[3,5],[23,9],[22,8],[19,6],[21,19],[33,20],[14,12],
        [6,4],[25,27],[35,25],[36,26],[27,13],[29,31],[18,5],[9,11],[0,10],[2,0],
        [17,30],[34,24],[25,27],[28,26],[19,32],[32,30],[30,17],[11,9],[8,10],[17,4],
        [13,11],[4,6],[7,5],[11,1],[0,2]
      ],
      [
        [10,0],[12,10],[2,12],[1,11],[17,4],[3,5],[30,17],[8,10],[32,30],[29,31],
        [22,24],[11,9],[13,11],[27,13],[14,12],[28,14],[17,30],[15,17],[34,24],[11,13],
        [25,27],[7,20],[27,13],[14,12],[17,30],[30,32],[36,26],[19,32],[33,31],[35,25],
        [25,11],[12,10],[9,11],[11,1],[0,2]
      ],
      [
        [10,0],[24,10],[34,24],[36,34],[6,4],[15,17],[19,6],[29,16],[3,5],[14,12],
        [32,19],[6,4],[17,30],[4,17],[8,10],[28,26],[34,24],[25,35],[11,25],[25,23],
        [22,24],[19,32],[33,31],[21,19],[35,25],[25,23],[23,9],[19,6],[17,4],[0,10],
        [9,11],[7,5],[2,0],[11,1],[0,2]
      ]
    ],
    triangle:[],
  };
   
   
  const has=(mask,i)=>i<30 ? !!(mask & (1<<i)) : !!((mask/1073741824) & (1<<(i-30)));
  const legal=(mask,m)=>has(mask,m.from) && has(mask,m.over) && !has(mask,m.to);
  const jump=(b,from,to)=>b.jumps.find(m=>m.from===from && m.to===to);
  const moves=g=>boards[g.board].jumps.filter(m=>legal(g.mask,m));
  const holes=name=>boards[name].holes.map(p=>({...p}));
  const occupied=(g,i)=>Number.isInteger(i) && i>=0 && i<boards[g.board].holes.length && has(g.mask,i);
  const count=g=>boards[g.board].holes.reduce((n,_,i)=>n+has(g.mask,i),0);

   
   
  function ways(mask,n) {
    if (n===1) return 1;
    let total=0;
    for (const m of boards.english.jumps) if (legal(mask,m)) {
      total+=ways(mask+m.delta,n-1);
      if (total>=2) return 2;
    }
    return total;
  }
  function generate() {
     
     
    const b=boards.english, pool=[];
    let layer=b.holes.map((_,i)=>2**i);
    for (let n=2;n<=6;n++) {
      const next=new Set();
      for (const mask of layer) for (const m of b.jumps)
        if (has(mask,m.to) && !has(mask,m.from) && !has(mask,m.over)) next.add(mask-m.delta);
      layer=[...next].filter(mask=>ways(mask,n)===1);
      if (n>=5) pool.push(...layer);
    }
    return pool;
  }
  let pool;
  function daily(day) {
    if (typeof day!=='string' || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return null;
    const time=Date.parse(day+'T00:00:00Z');
    if (!Number.isFinite(time) || new Date(time).toISOString().slice(0,10)!==day) return null;
    pool || (pool = generate());
     
    const index=((time/86400000)*1291%pool.length+pool.length)%pool.length;
    return {board:'english',day,mask:pool[index],path:[]};
  }
  function game(name='english') {
    if (typeof name!=='string' || !Object.hasOwn(boards,name)) return null;
    return {board:name,day:'',mask:boards[name].start,path:[]};
  }
  function move(g,from,to) {
    const m=jump(boards[g.board],from,to);
    if (!m || !legal(g.mask,m)) return null;
    return {...g,mask:g.mask+m.delta,path:[...g.path,[from,to]]};
  }
  function undo(g) {
    if (!g.path.length) return null;
    const m=jump(boards[g.board],...g.path.at(-1));
    return {...g,mask:g.mask-m.delta,path:g.path.slice(0,-1)};
  }
  function save(g) {
    return {v:1,board:g.board,day:g.day,path:g.path.map(pair=>pair.slice())};
  }
  function restore(data) {
    if (data?.v!==1 || typeof data.board!=='string' || typeof data.day!=='string' || !Array.isArray(data.path)) return null;
    let g=data.day?daily(data.day):game(data.board);
    if (!g || g.board!==data.board || data.path.length>=count(g)) return null;
    for (const pair of data.path) {
      if (!Array.isArray(pair) || pair.length!==2) return null;
      g=move(g,...pair);
      if (!g) return null;
    }
    return g;
  }
  function result(g) {
    const left=count(g), won=left===1;
    let key='';
    if (won) {
      if (g.board==='english' && g.mask===2**16) key='pegCentre';
      else if (g.board==='french' && g.mask===4) key='pegRight';
      else if (g.board==='triangle' && g.mask===1) key='pegTop';
      else key='pegOne';
    } else if (!moves(g).length) key='pegStuck';
    return {left,won,done:!!key,key};
  }

   
   
  function book(name) {
    const b=boards[name], table=new Map();
    const images=name==='english'?8:name==='triangle'?2:1;
    for (const route of [b.route,...alternatives[name]]) for (let k=0;k<images;k++) {
      const map=b.holes.map(({x,y})=>{
        if (name==='triangle') return b.at(k?y-x:x,y);
        if (k&1) x=6-x;
        if (k&2) y=6-y;
        return k&4?b.at(y,x):b.at(x,y);
      });
      const line=route.map(([a,c])=>jump(b,map[a],map[c]));
      let mask=b.start;
      for (let i=0;i<line.length;i++) {
        const first=line[i];
        if (!table.has(mask)) table.set(mask,first);
        const used=new Set();
        for (let j=i;j<Math.min(line.length,i+7);j++) {
          const m=line[j];
          if (j>i && !used.has(m.from) && !used.has(m.over) && !used.has(m.to)) {
            let alt=mask+m.delta;
            for (let p=i;p<j;p++) {
              if (!table.has(alt)) table.set(alt,line[p]);
              alt+=line[p].delta;
            }
          }
          used.add(m.from);
          used.add(m.over);
          used.add(m.to);
        }
        mask+=first.delta;
      }
    }
     
     
    for (const mask of [...table.keys()]) {
      if (mask===b.start) continue;
      for (const m of b.jumps) {
        if (!has(mask,m.to) || has(mask,m.from) || has(mask,m.over)) continue;
        const before=mask-m.delta;
        if (!table.has(before)) table.set(before,m);
      }
    }
    return table;
  }
  const books=new Map();
   
   
  function solution(g,limit=20000) {
    if (count(g)===1) return [];
    if (!books.has(g.board)) books.set(g.board,book(g.board));
    const b=boards[g.board], table=books.get(g.board), dead=new Set();
    function visit(mask,n) {
      if (n===1) return [];
      if (dead.has(mask)) return null;
      const known=table.get(mask);
      if (!known && --limit<0) return undefined;
      for (const m of known?[known]:b.jumps) if (legal(mask,m)) {
        const rest=visit(mask+m.delta,n-1);
        if (rest===undefined) return undefined;
        if (rest) return [[m.from,m.to],...rest];
      }
      dead.add(mask);
      return null;
    }
    return visit(g.mask,count(g));
  }
  function hint(g) {
    if (count(g)===1) return null;
    let line=solution(g), back=0;
     
     
    while (!line && g.path.length) {
      g=undo(g);
      back++;
      line=solution(g,g.day?20000:500);
    }
    if (!line?.length) return null;
    const [from,to]=line[0];
    return {back,from,to};
  }
  return {game,daily,holes,occupied,count,moves,move,undo,save,restore,result,solution,hint};
})();
 
const Quick = (() => {
  const $ = id => document.getElementById(id);
  const {game,t} = JSON.parse($('cfg').textContent);
  const lang = document.documentElement.lang;
  const formats = [];
  function number(n,digits=0) {
    formats[digits] || (formats[digits] = new Intl.NumberFormat(lang,{minimumFractionDigits:digits,maximumFractionDigits:digits,useGrouping:false}));
    return formats[digits].format(n);
  }
  const say = (key,n) => t[key].replace(/\{(n|name)\}/,()=>n);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const sound = $('q-sound'), soundKey = 'solicards-quick-sound';
  function load(k) { try { return Soli.store.getItem(k); } catch { return null; } }
  function keep(k,v) { try { Soli.store.setItem(k,v); } catch {} }
  Soli.store.register?.(soundKey,v=>v===0 || v===1);
  let audio, enabled = load(soundKey)==='1';
  sound.setAttribute('aria-pressed',enabled);
  function unlock() {
    if (!enabled) return;
    try {
      audio || (audio = new AudioContext());
      if (audio.state==='suspended') audio.resume().catch(()=>{});
    } catch {}
  }
  function ring(bell=false,wood=false) {
    if (!enabled || !audio) return;
    const at = audio.currentTime;
    for (const pitch of bell ? [870,1743,2240] : wood ? [326,786,1592] : [460]) {
      const o=audio.createOscillator(), gain=audio.createGain(), end=at+(bell ? .58 : .04);
      o.frequency.value=pitch;
      if (wood) o.frequency.exponentialRampToValueAtTime(pitch*.72,end);
      gain.gain.setValueAtTime(.055,at);
      gain.gain.exponentialRampToValueAtTime(.0001,end);
      o.connect(gain).connect(audio.destination);
      o.start(at);
      o.stop(end);
    }
  }
  sound.onclick = () => {
    enabled=!enabled;
    sound.setAttribute('aria-pressed',enabled);
    keep(soundKey,enabled?'1':'0');
    unlock();
    ring();
  };
  function played(passive) {
    unlock();
    Soli.played(passive);
  }
  function records(mode,format,score,higher=false,day=new Date().toDateString()) {
    const key='solicards-quick-'+game+'-'+mode;
    const daily=mode.startsWith?.('daily'), fair=n=>Number.isFinite(n) && (n>=0 || game==='mole');
    Soli.store.register?.(key,v=>v && typeof v.day==='string' && fair(v.best) && Array.isArray(v.last) && v.last.length<6 && v.last.every(fair));
    const kept=JSON.parse(load(key));
    let row=daily && kept?.day!==day ? null : kept;  
    if (score!==undefined) {
      const best = row?.day===day ? (higher ? Math.max : Math.min)(row.best,score) : score;
      row={day,best,last:[score,...(row?.last||[]).slice(0,4)]};
      if (!daily || !(Date.parse(kept?.day)>Date.parse(day))) keep(key,JSON.stringify(row));
    }
    const log=$('q-records');
    log.hidden=!row;
    log.replaceChildren();
    if (!row) return;
     
    const previous=score===undefined ? row.last : row.last.slice(1);
    for (const [label,value] of [[t.best,row.day===day && format(row.best)],[t.last,previous.map(v=>format(v)).join(' · ')]]) {
      if (!value) continue;
      const item=document.createElement('span'), b=document.createElement('b');
      b.textContent=value;
      item.append(label+' ',b);
      log.append(item);
    }
  }
  function report(message='',done=false) {
    $('q-report').hidden=!message;
    $('q-report').textContent=message;
    $('q-retry').hidden=!done;
  }
  function restart(fn) { $('q-retry').onclick=fn; }
   
  function stamp(e) {
    const ts=e.timeStamp;
    return ts>1e12 ? ts-performance.timeOrigin : ts;
  }
  function press(el,fn,keyboard=fn) {
    el.addEventListener('pointerdown',e=>{
      if (e.button!==0) return;
      e.preventDefault();
      if (document.activeElement!==el) el.focus({preventScroll:true});
      fn(stamp(e),e);
    });
    el.oncontextmenu=e=>e.preventDefault();
     
    el.onkeydown=e=>{
      if (e.key!==' ' && e.key!=='Enter') return;
      e.preventDefault();
      if (!e.repeat) keyboard(stamp(e),e);
    };
    el.onclick=e=>{ if (!e.detail && !e.pointerType) fn(stamp(e),e); };
  }
  function keys(fn) {
    addEventListener('keydown',e=>{
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.isComposing ||
          document.querySelector('dialog[open]') || e.target.closest('input,textarea,select,a,button:not(.q-pad),summary')) return;
      if ([' ','Enter','ArrowLeft','ArrowRight'].includes(e.key)) {
        e.preventDefault();
        if (!e.repeat) fn(stamp(e),e.key);
      }
    });
  }
  return {$,t,number,say,motion,played,ring,records,report,restart,stamp,press,keys,stamp};
})();
(() => {
  const P=Pegsolo, {$,t,number,motion,played,ring,report,restart}=Quick;
  const board=$('q-holes'), choice=$('q-board'), day=$('day'), dayTitle=day.title;
  const key='solicards-pegsolo-v1-'+Soli.edition;
  const slot=g=>g.day?'daily':'board'+g.board;
  const valid=o=>!!o && typeof o==='object' && !Array.isArray(o) &&
    Object.entries(o).every(([k,v])=>{
      if (k==='active') return !!P.game(v);
      const game=P.restore(v);
      return !!game && slot(game)===k && (!game.day || v.date===game.day);
    });
  Soli.store.register(key,valid);
  let book={};
  try {
    const saved=JSON.parse(Soli.store.getItem(key));
    if (valid(saved)) book=saved;
  } catch {}
  const regular=()=>open(P.game(book.active));
  let g,points,holes,selected=-1,guide,rewind,hop;
  const dailyLine=Soli.challenge(t,null,()=>({
    started:g.path.length>0,
    resume:book['board'+book.active]?.path.length?regular:null
  }));

  function persist() {
    if (!g.day) book.active=g.board;
    const old=book.daily;
    if (!Soli.archive && g.day && old?.day && old.day<g.day && old.path.length &&
        !P.result(P.restore(old)).won && !Soli.parkDaily(key,old.day,book)) {
      Soli.store.setItem(key+'-previous',JSON.stringify({day:old.day,value:JSON.stringify(book)}));
    }
    book[slot(g)]=g.day?{...P.save(g),date:g.day}:P.save(g);
    Soli.store.setItem(key,JSON.stringify(book));
  }

  function buildBoard(name) {
    const triangle=name==='triangle', step=triangle?15.3:11.6;
    points=P.holes(name).map(({x,y})=>triangle ?
      [x-y/2,(y-8/3)*Math.sqrt(3)/2] : [x-3,y-3]);
    holes=points.map(([x,y],i)=>{
      const el=document.createElement('button');
      el.dataset.hole=i;
      el.tabIndex=-1;
      el.style.cssText=`left:${50+x*step}%;top:${50+y*step}%;width:${step}%;height:${step}%`;
      el.innerHTML='<span></span>';
      el.onclick=()=>choose(i);
      el.onfocus=()=>roving(i);
      return el;
    });
    board.replaceChildren(...holes);
  }

  function roving(index) {
    holes.forEach((el,i)=>el.tabIndex=i===index?0:-1);
  }
  board.onkeydown=e=>{
    if (e.altKey || e.ctrlKey || e.metaKey || !Soli.gameKey(e,board)) return;
    if (hop) return;
    if (e.key==='Escape') {
      selected=-1;
      rewind=guide=null;
      render();
      return;
    }
    const dir={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
    if (!dir) return;
    e.preventDefault();
    const [x,y]=points[e.target.dataset.hole];
    let best=Infinity, next;
    points.forEach(([a,b],i)=>{
      const dx=a-x, dy=b-y;
      if (dx*dir[0]+dy*dir[1]<.7) return;
      const distance=dx*dx+dy*dy;
      if (distance<best) { best=distance; next=i; }
    });
    holes[next]?.focus({preventScroll:true});
  };

  const label=(s,i)=>s.replace('{n}',number(i+1));
  const jumpText=(s,m)=>s.replace(/\{(from|over|to)\}/g,(_,key)=>number(m[key]+1));
  function paint(r=P.result(g)) {
    const moves=P.moves(g);
    const prev=P.undo(g), last=prev && P.moves(prev).find(m=>m.to===g.path.at(-1)[1] && m.from===g.path.at(-1)[0]);
    board.querySelector('svg')?.remove();
    holes.forEach((el,i)=>{
      const full=P.occupied(g,i), pick=i===selected;
      const target=guide?i===guide.to:moves.some(m=>m.from===selected && m.to===i);
      const landed=i===last?.to, taken=i===last?.over;
      el.className=['peg-hole',full && 'peg-full',pick && 'peg-selected',target && 'peg-target',
        landed && !pick && 'peg-last',taken && !target && 'peg-taken'].filter(Boolean).join(' ');
      el.setAttribute('aria-pressed',pick);
      el.setAttribute('aria-label',[label(full?t.pegMarble:t.pegHole,i),pick && t.pegSelected,target && t.pegTarget,
        landed && t.pegLast,taken && t.pegTaken].filter(Boolean).join(', '));
    });
    if (guide) {
      const [x,y]=points[guide.from], [a,b]=points[guide.to];
      const arrow=document.createElementNS('http://www.w3.org/2000/svg','svg');
      const scale=g.board==='triangle'?15.3:11.6;
      arrow.setAttribute('viewBox','0 0 100 100');
      arrow.setAttribute('aria-hidden','true');
      const angle=Math.atan2(b-y,a-x)*180/Math.PI;
      arrow.innerHTML=`<path transform="translate(${50+x*scale} ${50+y*scale}) rotate(${angle}) scale(${scale})" d="M.36 0H1.54M1.26 -.23 1.55 0 1.26 .23"/>`;
      board.append(arrow);
    }
    $('q-left').textContent=number(r.left);
    $('q-undo').disabled=!g.path.length;
    $('q-undo').classList.toggle('hint',!!rewind);
    $('q-show').hidden=r.won;
    $('q-reset').hidden=r.done;
  }
  function render(message='') {
    const r=P.result(g);
    paint(r);
    const end=r.done?t[r.key].replace('{n}',number(r.left)):'';
    report([end,message || (!end && (selected<0?t.pegChoose:t.pegLand))].filter(Boolean).join(' '),r.done);
  }

  function stopHop() {
    if (hop) { hop.onfinish=null; hop.cancel(); }
    hop=null;
    board.removeAttribute('aria-busy');
  }

  function update(next,hint) {
    stopHop();
    g=next;
    selected=-1;
    rewind=guide=null;
    persist();
    const {won}=P.result(g);
    dailyLine(g.day,won?0:null);
    if (g.day && won) Soli.finish('pegsolo',g.day);
    render();
    if (hint) showHint(hint);
  }

  function choose(i) {
    if (hop || P.result(g).done) return;
    const hinted=guide?.from===i;
    rewind=guide=null;
    const moves=P.moves(g);
    const jump=moves.find(m=>m.from===selected && m.to===i);
    if (!jump) {
      if (i===selected && !hinted) selected=-1;
      else if (moves.some(m=>m.from===i)) selected=i;
      else return render(t.pegInvalid);
      return render();
    }
    played();
    const next=P.move(g,jump.from,i);
    const land=()=>{
      update(next);
      roving(i);
      ring(false,true);
      Soli.speak(jumpText(t.pegJump,jump));
    };
    if (motion.matches) return land();
    const [x,y]=points[jump.from], [a,b]=points[i];
    const el=holes[jump.from], rect=el.getBoundingClientRect();
    const dx=(a-x)*rect.width, dy=(b-y)*rect.height;
    board.setAttribute('aria-busy','true');
    el.classList.add('peg-moving');
    hop=el.firstChild.animate([
      {transform:'none'},
      {transform:`translate(${dx/2}px,${dy/2-rect.height*.22}px) scale(1.13)`},
      {transform:`translate(${dx}px,${dy}px)`}
    ],{duration:245,easing:'ease-in-out'});
    hop.onfinish=land;
  }

  function open(start) {
    if (start.board!==g?.board) buildBoard(start.board);
    choice.value=start.board;
    choice.disabled=!!start.day;
    day.setAttribute('aria-pressed',!!start.day);
    day.setAttribute('aria-label',start.day?t.pegReturn:t.daily);
    day.title=start.day?t.pegReturn:dayTitle;
    if (start.day) {
      const url=new URL(location.href);
      if (!url.searchParams.has('daily')) {
        url.searchParams.set('daily','');
        history.replaceState(history.state,'',url);
      }
    }
    const saved=P.restore(book[slot(start)]);
    update(saved?.day===start.day?saved:start);
    roving(g.path.at(-1)?.[1] ?? P.moves(g)[0].from);
  }

   
  function showHint(hint) {
    rewind=hint.back?hint:null;
    guide=rewind?null:hint;
    selected=guide?guide.from:-1;
    if (guide) roving(selected);
    paint();
    const back=!guide && (hint.back===1?t.pegBackOne:t.pegBack.replace('{n}',number(hint.back)));
     
    if (back) $('q-report').textContent=back;
    Soli.speak(back || jumpText(t.pegGuide,guide));
  }
  $('q-show').onclick=()=>{
    if (hop) return;
    const hint=P.hint(g);
    if (hint) showHint(hint);
  };
  $('q-undo').onclick=()=>{
    if (!g.path.length) return;
    update(P.undo(g),rewind && {...rewind,back:rewind.back-1});
  };
  const reset=()=>update(g.day?P.daily(g.day):P.game(g.board));
  $('q-reset').onclick=reset;
  restart(reset);
  choice.onchange=()=>open(P.game(choice.value));
  const today=()=>open(P.daily(Soli.dealDate()));
  day.onclick=()=>g.day===Soli.dealDate()?regular():today();
  if (new URL(location.href).searchParams.has('daily')) today();
  else regular();
})();
