// Original SoliCards Staunton drawings on a 48-unit square. Shared by the
// live board, the promotion picker, overview and share pictures.
var ChessArt = piece => {
  const white=piece>0, type=Math.abs(piece);
  const ink='#201d21', detail=white?ink:'#f3ddb2', body=white?'#fffaf0':'#28252b';
  const base='M9 42Q9 38 13 36H35Q39 38 39 42Z';
  const paths=[
    null,
    ['M12 42Q12 37 17 35Q21 30 20 24A8 8 0 1 1 28 24Q27 30 31 35Q36 37 36 42Z','M19 24H29M17 35H31'],
    ['M13 36Q13 30 22 24L24 19Q20 23 16 24L12 28Q6 28 6 22L14 12L19 10L18 4L24 8L28 5L29 10Q41 16 37 36Z '+base,
      'M26 12Q34 16 33 30M10 23L11 22M17 16L19 15M14 36H34'],
    ['M13 36Q19 33 19 27Q8 19 21 10L24 7L27 10Q40 19 29 27Q29 33 35 36Z '+base,
      'M29 13L23 20M18 26H30M19 30H29M14 36H34'],
    ['M13 36L16 18L11 15V7H17V12H21V7H27V12H31V7H37V15L32 18L35 36Z '+base,
      'M16 19H32M16 32H32M14 36H34'],
    ['M13 36L7 14L16 22L15 10L21 20L24 7L27 20L33 10L32 22L41 14L35 36Z '+base,
      'M13 27Q24 23 35 27M14 31Q24 28 34 31M14 36H34'],
    ['M13 36Q12 29 9 25Q3 12 16 14Q16 10 24 10Q32 10 32 14Q45 12 39 25Q36 29 35 36Z '+base,
      'M16 15Q23 17 24 25Q25 17 32 15M13 28Q24 24 35 28M14 32Q24 29 34 32M14 36H34']
  ];
  const [outline,lines]=paths[type];
  const balls=type===5?[[7,13],[15,9],[24,6],[33,9],[41,13]]:type===3?[[24,6]]:[];
  return `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 48 48" fill="${body}" stroke="${ink}" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round">
    ${type===6?'<path d="M24 3V11M20 6H28" stroke-width="3"/>':''}
    <path d="${outline}"/><path d="${lines}" fill="none" stroke="${detail}" stroke-width="1.7"/>
    ${balls.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.25"/>`).join('')}</svg>`;
};
if(typeof module!=='undefined') module.exports=ChessArt;
((C,art)=>{
  const $=id=>document.getElementById(id), {t:T,worker:url,uci}=JSON.parse($('cfg').textContent);
  const key='solicards-chess-'+document.documentElement.lang;
  const read=()=>{try{return JSON.parse(Soli.store.getItem(key));}catch{}};
  const save=()=>{if(Friends.active) return;try{Soli.store.setItem(key,JSON.stringify(g));}catch{}};
  // Keep each piece symbol intact, including the two-letter king Кр.
  const {name,from,to,after,check,san,promo}=C, letters=['','',...T.letters];
  const board=$('board'), dialog=document.createElement('dialog');
  dialog.className='sure chess-options';
  document.body.append(dialog);
  const initial=(side,minutes,level,stats,wood)=>({
    side,minutes,level,stats,wood,me:side||(Math.random()<.5?1:-1),moves:[],times:[],
    left:[minutes*60000,minutes*60000],since:Date.now(),date:new Date().toISOString().slice(0,10).replaceAll('-','.')
  });
  let g=read()||initial(1,0,3,{},false),s,positions,notation,list,task,timer,drag,reviewing=false;
  const own=()=>!g.reason&&s.turn===g.me;
  const color=p=>p>0?T.white:T.black;
  const sideName=p=>Friends.active?(Friends.local||p!==g.me?'':T.you):p===g.me?T.you:g.level===7?'Stockfish':T.cpu;
  const hasPlayed=()=>g.moves.length>(g.me<0?1:0);
  const canUndo=()=>!g.reason&&hasPlayed();
  const format=n=>String(Math.floor(n/60))+':'+String(n%60).padStart(2,'0');
  const label=v=>color(v)+', '+T.pieces[Math.abs(v)-1];
  board.innerHTML=`<div class="ch-play"><div id="rival"></div><div id="squares"></div><div id="player"></div></div>
    <div class="ch-sheet"><div id="notice" role="status"></div>
    <div id="ch-note" role="status"></div><div id="ch-options"></div><div id="finish"></div><div id="analysis"></div>
    <div class="ch-tools"><button id="undo">${T.cancel}</button><button id="flip">${T.flip}</button></div>
    <div class="ch-head"><strong>${T.moves}</strong><button id="ch-pgn">${T.copy}</button></div>
    <div id="record"></div></div>`;
  const grid=$('squares');
  const revealBoard=()=>grid.parentElement.scrollIntoView({block:'nearest',behavior:'instant'});
  const options=()=>`<select aria-label="${T.side}" class="ch-color">${[1,-1,0].map(p=>`<option value="${p}" ${g.side===p?'selected':''}>${p?color(p):T.random}</option>`).join('')}</select>
    <select aria-label="${T.clock}" class="ch-time">${[0,5,10,15].map(n=>`<option value="${n}" ${g.minutes===n?'selected':''}>${n?n+' '+(T.minute||'min'):T.none}</option>`).join('')}</select>`;
  const note=$('ch-note');
  let engine,request;
  async function connect(signal) {
    // Let the first visit's service worker take control before the lazy imports.
    const sw=!document.body.classList.contains('embed')&&navigator.serviceWorker;
    if(sw&&!sw.controller)
      await new Promise(ok=>{sw.addEventListener('controllerchange',ok,{once:true});setTimeout(ok,1500);});
    signal.throwIfAborted();
    const module=await import(uci);
    signal.throwIfAborted();
    return module.connect(signal);
  }
  async function stockfish(analyse=false) {
    const id=request={};
    try {
      if(!engine) {
        const controller=new AbortController();
        engine={controller,ready:connect(controller.signal)};
      }
      if(!engine.loaded) note.textContent=T.loading;
      const fish=await engine.ready;
      if(request!==id) return;
      engine.loaded=true;
      note.textContent=analyse?'':T.stockfish;
      if(own()) {request=null;return;}
      const ms=g.minutes?Math.min(1500,Math.max(30,remaining(s.turn)/18)):1500;
      id.searching=true;
      const result=await fish.search(g,positions,analyse,ms);
      if(request!==id) return;
      request=null;
      if(analyse) {
        if(g.level!==7) stopFish(true);
        g.stockReview=true; review(result);
      }
      else play(result);
    } catch {
      if(request!==id) return;
      stopFish(true);
      note.textContent=analyse?'':T.fallback;
      if(analyse) return ask({review:true},review);
      g.level=6;
      update();
    }
  }
  function stopFish(release=false) {
    // Reuse a pending download across moves, but release it when leaving level 7.
    if(release||request?.searching) {
      engine?.controller.abort();
      engine=null;
    }
    request=null;
  }
  function stop(release=false) {
    stopFish(release);
    clearTimeout(timer);
    task?.terminate(); task=null;
  }
  function ask(data,callback) {
    const w=task=new Worker(url);
    w.onmessage=e=>{
      if(task!==w) return;
      w.terminate(); task=null; callback(e.data);
    };
    w.postMessage({positions,moves:g.moves,level:g.level,me:g.me,...data});
  }
  function rebuild() {
    s=C.parse(g.fen);
    positions=[s];
    notation=[];
    for(const m of g.moves) {
      notation.push(san(s,m,letters));
      positions.push(s=after(s,m));
    }
    list=C.moves(s);
  }
  function fresh(container,level=g.level) {
    drag=null;
    const side=container.querySelector('.ch-color'), time=container.querySelector('.ch-time');
    stop(level!==7); dialog.close(); reviewing=false; note.textContent='';
    g=initial(side?+side.value:g.side,time?+time.value:g.minutes,level,g.stats,g.wood);
    rebuild(); update(); revealBoard();
  }
  function setup(level=g.level) {
    dialog.innerHTML=`<p>${g.moves.length&&!g.reason?T.sure:T.neu}</p><div>${options()}</div>
      <div><button>${T.keep}</button><button class="go">${T.neu}</button></div>`;
    dialog.onclick=e=>{
      if(e.target.closest('.go')) fresh(dialog,level);
      else if(e.target===dialog||e.target.closest('button')) dialog.close();
    };
    dialog.showModal();
  }
  $('new').onclick=()=>setup();
  $('opt').onchange=e=>{
    const level=+e.target.value;
    if(g.moves.length&&!g.reason) {e.target.value=g.level;setup(level);}
    else fresh(board,level);
  };
  $('ch-options').onchange=()=>fresh(board);
  $('flip').onclick=()=>{g.flip=!g.flip;save();draw();revealBoard();};
  $('style').onclick=()=>{g.wood=!g.wood;$('style').setAttribute('aria-pressed',g.wood);save();draw();};
  $('undo').onclick=()=>{
    if(!canUndo()||tick()) return;
    stop();
    const n=g.moves.length-(own()?2:1);
    g.left=g.times[n]; g.times.length=g.moves.length=n;
    g.since=Date.now(); clear(); rebuild(); update();
  };
  $('hint').onclick=()=>{
    if(!own()) return;
    $('hint').disabled=true;
    ask({hint:true,ms:750},m=>{
      if(!own()||tick()) return;
      g.hint=m; g.selected=from(m); save(); draw(); $('hint').disabled=false;
    });
  };
  function remaining(p) {
    return Math.max(0,g.left[+(p<0)]-(s.turn===p&&!g.reason&&g.since?Math.max(0,Date.now()+Friends.offset-g.since):0));
  }
  function tick() {
    if(!s||!g.minutes||g.reason) return false;
    for(const p of [1,-1]) $('clock'+p).textContent=format(Math.ceil(remaining(p)/1000));
    if(remaining(s.turn)>0) return false;
    if(Friends.active) { Friends.tick(); return true; }
    g.left[+(s.turn<0)]=0;
    finish('timeout'); return true;
  }
  setInterval(tick,150);
  function finish(reason) {
    stop(); dialog.close(); clear(); drag=null;
    note.textContent='';
    g.reason=reason;
    const winner=-s.turn;
    const canMate=s.b.some(a=>a*winner>0&&a*winner<6);
    g.winner=(reason==='mate'||(reason==='timeout'&&canMate))?winner:0;
    const stats=g.stats[g.level]??=[0,0,0];
    stats[!g.winner?1:g.winner===g.me?0:2]++;
    save(); render();
  }
  function clear() {
    delete g.selected; delete g.hint; delete g.pending;
  }
  function play(m,dragged=false) {
    if(g.reason||tick()||!list.includes(m)) return;
    if(Friends.play(m)) return;
    if(own()) Soli.played();
    stop();
    if(g.pending) dialog.close();
    clear();
    g.times.push([...g.left]);
    g.left[+(s.turn<0)]=remaining(s.turn); g.since=Date.now();
    notation.push(san(s,m,letters,list));
    g.moves.push(m); positions.push(s=after(s,m)); list=C.moves(s);
    const reason=C.end(s,positions.slice(0,-1).map(C.key),list);
    if(reason) return finish(reason);
    update();
    if(!dragged&&!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const [x,y]=xy(from(m)),[u,v]=xy(to(m));
      grid.querySelector('[data-i="'+to(m)+'"] svg')?.animate([
        {translate:(x-u)*100+'% '+(y-v)*100+'%'},{translate:'0 0'}
      ],{duration:170,easing:'ease-out'});
    }
  }
  function update() {
    save(); render();
    if(g.reason||tick()) return;
    if(g.pending) choose(g.pending);
    if(g.level===7) return stockfish();
    if(!own()) {
      const start=Date.now();
      const ms=g.minutes?Math.min([0,0,0,100,220,550,1950][g.level],Math.max(30,remaining(s.turn)/18)):undefined;
      ask({ms},m=>{timer=setTimeout(()=>play(m),Math.min(390-(Date.now()-start),g.minutes?remaining(s.turn)/4:390));});
    }
  }
  const facing=()=> (g.flip?-1:1)*(Friends.active?Friends.facing():g.me);
  function xy(i) {
    const x=i&7,y=i>>4;
    return facing()>0?[x,7-y]:[7-x,y];
  }
  // One tab stop on the board. Arrow keys follow its current orientation.
  let cursor=C.index(g.me===1?'e2':'e7');
  grid.addEventListener('focusin',e=>{
    const cell=e.target.closest('button');
    if(!cell) return;
    grid.querySelector('[tabindex="0"]')?.setAttribute('tabindex','-1');
    cell.tabIndex=0;
    cursor=+cell.dataset.i;
  });
  grid.onkeydown=e=>{
    const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:16,ArrowDown:-16}[e.key];
    if(!d) return;
    e.preventDefault();
    grid.querySelector('[data-i="'+(cursor+d*facing())+'"]')?.focus({preventScroll:true});
  };
  function draw() {
    const focused=grid.contains(document.activeElement);
    const view=reviewing?positions[reviewing.i]:s;
    const last=g.moves[(reviewing?reviewing.i:g.moves.length)-1];
    const king=check(view)?view.turn>0?view.w:view.k:-1;
    grid.classList.toggle('wood',!!g.wood);
    const targets=list.filter(m=>from(m)===g.selected).map(to);
    grid.innerHTML=C.squares.map((_,n)=>{
      const i=C.squares[facing()>0?n^56:n^7],v=view.b[i],coord=name(i);
      const capture=v||(i===s.ep&&s.b[g.selected]===s.turn);
      const classes=[((n>>3)^n)&1?'ch-dark':'',i===king?'ch-check':'',
        i===g.selected?'ch-picked':last&&(i===from(last)||i===to(last))?'ch-last':'',
        targets.includes(i)?capture?'ch-take':'ch-dot':'',v*s.turn>0&&own()?'ch-ready':''].join(' ');
      return `<button tabindex="${i===cursor?0:-1}" data-i="${i}" data-sq="${coord}" class="${classes}" aria-label="${coord}${v?' '+label(v):''}">
        ${n%8?'':'<small>'+coord[1]+'</small>'}${n<56?'':'<small class="file">'+coord[0]+'</small>'}${v?art(v):''}</button>`;
    }).join('');
    if(focused) grid.querySelector('[tabindex="0"]')?.focus({preventScroll:true});
    const arrow=reviewing?reviewing.move:g.hint;
    if(arrow) {
      const [x,y]=xy(from(arrow)),[u,v]=xy(to(arrow)),angle=Math.atan2(v-y,u-x)*180/Math.PI,len=100*Math.hypot(u-x,v-y);
      grid.insertAdjacentHTML('beforeend',`<svg class="ch-arrow" viewBox="0 0 800 800" aria-hidden="true">
        <path transform="translate(${x*100+50} ${y*100+50}) rotate(${angle})" fill="#b12814" stroke="white" stroke-width="2" opacity=".87"
        d="M0 -9H${len-38}V-24L${len} 0L${len-38} 24V9H0Z"/></svg>`);
    }
    for(const [id,p] of [['rival',-facing()],['player',facing()]]) {
      $(id).className='ch-person'+(s.turn===p&&!g.reason&&g.since?' active':'');
      const time=reviewing?g.times[reviewing.i][+(p<0)]:remaining(p);
      $(id).innerHTML=art(6*p)+sideName(p)+'<span>'+color(p)+'</span>'+(g.minutes?'<b id="clock'+p+'">'+format(Math.ceil(time/1000))+'</b>':'');
    }
  }
  function render() {
    draw();
    board.dataset.turn=g.reason?'end':own()?'me':'cpu';
    $('opt').value=g.level;
    $('style').setAttribute('aria-pressed',!!g.wood);
    $('hint').disabled=!own(); $('undo').disabled=!canUndo();
    $('notice').textContent=g.reason?(g.winner?g.winner===g.me?T.won:T.lost:T.draw):
      (check(s)?T.check+' · ':'')+(own()?T.turn:T.thinking);
    $('ch-options').innerHTML=canUndo()||g.reason?'':options();
    $('analysis').innerHTML='';
    $('finish').hidden=false;
    $('finish').innerHTML=g.reason?`<strong>${T[g.reason]}</strong>
      ${g.winner===-g.me&&hasPlayed()?'<button id="why">'+T.why+'</button>':''}
      <table>${[T.level,T.games,T.wins,T.draws,T.losses].map((title,r)=>
        '<tr><th scope="row">'+title+'</th>'+Array.from({length:7},(_,i)=>{
          const stats=g.stats[i+1]||[0,0,0], value=[i+1,stats[0]+stats[1]+stats[2],...stats][r];
          return '<td class="'+(g.level===i+1?'current':'')+'">'+value+'</td>';
        }).join('')+'</tr>').join('')}</table>
      <button id="again">${T.again}</button>${T.forTwo?`<a class="for-two" href="${T.forTwo[0]}">${T.forTwo[1]}</a>`:''}`:'';
    if($('again')) $('again').onclick=()=>fresh(board);
    if($('why')) $('why').onclick=()=>{
      if(g.stockReview) return review(g.errors);
      $('why').textContent=T.thinking; $('why').disabled=true;
      stockfish(true);
    };
    $('record').innerHTML=notation.map((move,i)=>(i%2?'':'<span>'+(1+(i>>1))+'.</span>')+'<b>'+move+'</b>').join('');
    $('record').lastElementChild?.setAttribute('aria-current','step');
    $('record').scrollTop=$('record').scrollHeight;
    $('ch-pgn').disabled=!g.moves.length; $('ch-pgn').textContent=T.copy;
  }
  function review(errors) {
    g.errors=errors; save();
    $('finish').hidden=true;
    $('analysis').innerHTML='<strong>'+T.why+'</strong>'+(errors.length?errors.map(({i,move},n)=>
      `<button data-error="${n}"><bdo dir="ltr">${1+(i>>1)}${g.me>0?'.':'...'} ${san(positions[i],g.moves[i],letters)}?</bdo> · ${T.better} <bdo dir="ltr">${san(positions[i],move,letters)}</bdo></button>`).join(''):T.noError)+'<button id="back">'+T.done+'</button>';
    function show(n) {
      reviewing=errors[n]; draw();
      const record=$('record'), move=record.querySelectorAll('b')[reviewing.i];
      record.querySelector('[aria-current]')?.removeAttribute('aria-current');
      move.setAttribute('aria-current','step');
      record.scrollTop=move.offsetTop-(record.clientHeight-move.offsetHeight)/2;
      $('analysis').querySelectorAll('[data-error]').forEach((b,i)=>b.setAttribute('aria-pressed',i===n));
      revealBoard();
    }
    $('analysis').onclick=e=>{
      if(e.target.dataset.error!=null) show(+e.target.dataset.error);
      if(e.target.id==='back') {reviewing=false;render();}
    };
    if(errors.length) show(0);
  }
  $('ch-pgn').onclick=async()=>{
    const result=!g.reason?'*':!g.winner?'1/2-1/2':g.winner>0?'1-0':'0-1';
    const tags={Event:'SoliCards',Site:'https://solicards.com',Date:g.date,Round:'-',White:sideName(1)||T.white,Black:sideName(-1)||T.black,Result:result};
    const pgn=Object.entries(tags).map(([k,v])=>'['+k+' "'+v+'"]').join('\n')+'\n\n'+
      g.moves.map((m,i)=>(i%2?'':(1+(i>>1))+'. ')+san(positions[i],m)).join(' ')+' '+result;
    try{await navigator.clipboard.writeText(pgn);$('ch-pgn').textContent=T.copied;}
    catch{dialog.innerHTML='<textarea readonly></textarea><button>'+T.done+'</button>';dialog.onclick=event=>{if(event.target.closest('button')) dialog.close();};
      dialog.showModal();const field=dialog.querySelector('textarea');field.value=pgn;field.select();}
  };
  function choose(matches) {
    g.pending=matches;save();
    dialog.innerHTML='<p>'+T.promote+'</p><div>'+matches.map(m=>`<button data-m="${m}" aria-label="${label(s.turn*promo(m))}">${art(s.turn*promo(m))}</button>`).join('')+'</div>';
    dialog.onclick=e=>{
      const b=e.target.closest('button');
      if(b) play(+b.dataset.m);
    };
    dialog.showModal();
  }
  dialog.onpointerdown=e=>{ if(e.target===dialog) dialog.close(); };
  dialog.onclose=()=>{if(g.pending){delete g.pending; save();}};
  function cancelHint() {
    if(task&&own()) {task.terminate();task=null;$('hint').disabled=false;}
  }
  function tap(i,dragged=false) {
    if(!own()||tick()) return;
    cancelHint();
    const matches=list.filter(m=>from(m)===g.selected&&to(m)===i);
    if(matches.length>1) return choose(matches);
    if(matches.length) return play(matches[0],dragged);
    // A hint preselects the piece. Accept both a destination tap and a full move.
    g.selected=(g.hint||i!==g.selected)&&s.b[i]*g.me>0?i:undefined;
    delete g.hint;
    save();draw();
  }
  grid.onclick=e=>{
    const cell=e.target.closest('button');
    if(!e.detail&&cell) {
      tap(+cell.dataset.i);
    }
  };
  grid.onpointerdown=e=>{
    const cell=e.target.closest('button');
    if(!own()||!cell||!e.isPrimary||e.button!==0) return;
    const i=+cell.dataset.i;
    drag={i,x:e.clientX,y:e.clientY,id:e.pointerId};
    grid.setPointerCapture(e.pointerId);
  };
  grid.onpointermove=e=>{
    if(!drag||drag.id!==e.pointerId||s.b[drag.i]*g.me<=0) return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.svg&&Math.hypot(dx,dy)>6) {
      cancelHint(); g.selected=drag.i;delete g.hint;draw();
      drag.svg=grid.querySelector('[data-i="'+drag.i+'"] svg');
      drag.svg.classList.add('ch-drag');
    }
    if(drag.svg) drag.svg.style.translate=dx+'px '+dy+'px';
  };
  grid.onpointercancel=()=>{drag=null;draw();};
  grid.onpointerup=e=>{
    if(!drag||drag.id!==e.pointerId) return;
    const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('#squares button');
    const d=drag;drag=null;
    if(d.svg) {draw();save();}
    if(target&&(!d.svg||+target.dataset.i!==d.i)) tap(+target.dataset.i,!!d.svg);
  };
  Friends.mount(C,{},(s,r)=>{
    stop(true); note.textContent=''; dialog.close(); reviewing=false; drag=null;
    const flip=g.friend && g.flip;
    g={...initial(Friends.me(),r.minutes,g.level,{},g.wood),friend:true,flip,moves:r.moves,
      left:r.left,since:r.since,reason:r.end==null?'':r.reason||'draw',
      winner:r.end===0?1:r.end===1?-1:0};
    rebuild(); render();
  },()=>notation.at(-1),[T.white,T.black]);
  Friends.solo(()=>{ rebuild(); update(); });
})(Chess,ChessArt);
