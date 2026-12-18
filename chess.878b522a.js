// 0x88 board, a1 = 0. Positive pieces are white. Moves pack from, to and promotion.
var Chess = (() => {
  const start = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  const files='abcdefgh', letters='  NBRQK', glyph=' PNBRQK';
  const name=i=>files[i&7]+(1+(i>>4)), index=s=>files.indexOf(s[0])+16*(+s[1]-1);
  const from=m=>m&127, to=m=>(m>>7)&127, promo=m=>m>>14;
  const uci=m=>name(from(m))+name(to(m))+(promo(m)?letters[promo(m)].toLowerCase():'');
  const squares=Array.from({length:64},(_,i)=>i+(i&56));
  const knight=[14,18,31,33,-14,-18,-31,-33], diag=[15,-15,17,-17], line=[1,-1,16,-16], all=diag.concat(line);
  const dirs=[[],[],knight,diag,line,all,all];
  const rights={0:2,7:1,4:3,112:8,119:4,116:12};
  function parse(fen=start) {
    const [rows,color,castle,ep,half,full]=fen.split(' '), b=Array(128).fill(0);
    let i=112;
    for(const c of rows) {
      if(c==='/') i-=24;
      else if(+c) i+=+c;
      else b[i++]=glyph.indexOf(c.toUpperCase())*(c===c.toUpperCase()?1:-1);
    }
    const mask=[...'KQkq'].reduce((v,c,i)=>v|(castle.includes(c)?1<<i:0),0);
    return {b,turn:color==='w'?1:-1,mask,ep:ep==='-'?-1:index(ep),half:+half||0,full:+full||1,w:b.indexOf(6),k:b.indexOf(-6)};
  }
  function attacked(b,i,p) {
    if(b[i-p*15]===p||b[i-p*17]===p) return true;
    for(const d of knight) if(b[i+d]===2*p) return true;
    for(let n=0;n<8;n++) {
      const d=all[n];
      for(let j=i+d;!(j&136);j+=d) {
        const a=b[j]*p;
        if(!a) continue;
        if(a===5 || a===(n<4?3:4) || (a===6 && j===i+d)) return true;
        break;
      }
    }
    return false;
  }
  const check=(s,p=s.turn)=>attacked(s.b,p===1?s.w:s.k,-p);
  function pseudo(s,tactical=false) {
    const {b,turn:p,mask,ep}=s, out=[];
    for(const i of squares) {
      const a=b[i]*p;
      if(a<=0) continue;
      if(a===1) {
        const step=i+16*p, promotion=step<8||step>=112;
        if(!b[step]&&!promotion&&!tactical) {
          out.push(i+128*step);
          if((i>>4)===(p===1?1:6)&&!b[step+16*p]) out.push(i+128*(step+16*p));
        }
        for(let j=step-1;j<=step+1;j++) {
          if(j&136 || (j===step ? !promotion||b[j] : b[j]*p>=0&&j!==ep)) continue;
          const m=i+128*j;
          if(promotion) for(let r=5;r>=2;r--) out.push(m+(r<<14));
          else out.push(m);
        }
        continue;
      }
      for(const d of dirs[a]) {
        for(let j=i+d;!(j&136);j+=d) {
          if(b[j]*p>0) break;
          if(!tactical||b[j]) out.push(i+128*j);
          if(b[j]||a===2||a===6) break;
        }
      }
      if(a===6&&!tactical&&mask&&i===(p===1?4:116)) {
        const r=p===1?mask:mask>>2;
        for(const d of [1,-1]) {
          if(!(r&(d===1?1:2)) || b[i+d] || b[i+2*d] || (d<0&&b[i-3])) continue;
          if(b[i+(d>0?3:-4)]===4*p&&!check(s)&&!attacked(b,i+d,-p)) out.push(i+128*(i+2*d));
        }
      }
    }
    return out;
  }
  function after(s,m) {
    const i=from(m),j=to(m),p=s.turn,b=s.b.slice(),a=b[i]*p;
    const t={b,turn:-p,mask:s.mask&~(rights[i]|rights[j]),ep:-1,half:a===1||b[j]?0:s.half+1,full:s.full+(p<0),w:s.w,k:s.k};
    b[j]=promo(m)*p||b[i]; b[i]=0;
    if(a===1) {
      if(j===s.ep) b[j-16*p]=0;
      if(Math.abs(j-i)===32) t.ep=(i+j)>>1;
    } else if(a===6) {
      if(p>0) t.w=j; else t.k=j;
      if(Math.abs(j-i)===2) { b[j>i?i+3:i-4]=0; b[(i+j)>>1]=4*p; }
    }
    return t;
  }
  const moves=s=>pseudo(s).filter(m=>!check(after(s,m),s.turn));
  // A nominal en passant square counts only if it changes the legal moves.
  function key(s) {
    const ep=s.ep>=0&&moves(s).some(m=>to(m)===s.ep&&s.b[from(m)]===s.turn)?s.ep:-1;
    return s.b.join(',')+'/'+s.turn+'/'+s.mask+'/'+ep;
  }
  function insufficient(s) {
    let count=0, colors=0, knights=0;
    for(const i of squares) {
      const a=Math.abs(s.b[i]);
      if(!a||a===6) continue;
      if(a===2) knights++;
      else if(a===3) colors|=1<<((i^(i>>4))&1);
      else return false;
      count++;
    }
    return count<=1||(!knights&&colors!==3);
  }
  function end(s,history=[],list=moves(s)) {
    if(!list.length) return check(s)?'mate':'stale';
    if(insufficient(s)) return 'material';
    if(s.half>=100) return 'fifty';
    if(s.half>=8) {
      const k=key(s);
      if(history.filter(x=>x===k).length>=2) return 'repeat';
    }
    return '';
  }
  function san(s,m,L=letters,list=moves(s)) {
    const i=from(m),j=to(m),a=Math.abs(s.b[i]),cap=s.b[j]||a===1&&j===s.ep;
    const t=after(s,m),suffix=check(t)?moves(t).length?'+':'#':'';
    if(a===6&&Math.abs(i-j)===2) return (i<j?'O-O':'O-O-O')+suffix;
    let str=a===1?cap?files[i&7]:'':L[a];
    if(a!==1) {
      const others=list.filter(x=>x!==m&&to(x)===j&&s.b[from(x)]===s.b[i]).map(from);
      if(others.length) str+=!others.some(x=>(x&7)===(i&7))?files[i&7]:!others.some(x=>x>>4===i>>4)?name(i)[1]:name(i);
    }
    return str+(cap?'x':'')+name(j)+(promo(m)?'='+L[promo(m)]:'')+suffix;
  }
  return {start,parse,squares,name,index,from,to,promo,uci,pseudo,attacked,check,moves,after,key,insufficient,end,san};
})();
if(typeof module!=='undefined') module.exports=Chess;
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
  const $=id=>document.getElementById(id), {t:T,worker:url}=JSON.parse($('cfg').textContent);
  const key='solicards-chess-'+document.documentElement.lang;
  const read=()=>{try{return JSON.parse(Soli.store.getItem(key));}catch{}};
  const save=()=>{try{Soli.store.setItem(key,JSON.stringify(g));}catch{}};
  const {name,from,to,after,check,san,promo}=C, letters='  '+T.letters;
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
  const sideName=p=>p===g.me?T.you:T.cpu;
  const hasPlayed=()=>g.moves.length>(g.me<0?1:0);
  const canUndo=()=>!g.reason&&hasPlayed();
  const format=n=>String(Math.floor(n/60))+':'+String(n%60).padStart(2,'0');
  const label=v=>color(v)+', '+T.pieces[Math.abs(v)-1];
  board.innerHTML=`<div class="ch-play"><div id="rival"></div><div id="squares"></div><div id="player"></div></div>
    <div class="ch-sheet"><div id="notice" role="status"></div>
    <div id="ch-options"></div><div id="finish"></div><div id="analysis"></div>
    <div class="ch-tools"><button id="undo">${T.cancel}</button><button id="flip">${T.flip}</button></div>
    <div class="ch-head"><strong>${T.moves}</strong><button id="ch-pgn">${T.copy}</button></div>
    <div id="record"></div></div>`;
  const grid=$('squares');
  const revealBoard=()=>grid.parentElement.scrollIntoView({block:'nearest',behavior:'instant'});
  const options=()=>`<select aria-label="${T.side}" class="ch-color">${[1,-1,0].map(p=>`<option value="${p}" ${g.side===p?'selected':''}>${p?color(p):T.random}</option>`).join('')}</select>
    <select aria-label="${T.clock}" class="ch-time">${[0,5,10,15].map(n=>`<option value="${n}" ${g.minutes===n?'selected':''}>${n?n+' min':T.none}</option>`).join('')}</select>`;
  function stop() {
    clearTimeout(timer);
    task?.terminate(); task=null;
  }
  function ask(data,callback) {
    stop();
    const w=task=new Worker(url);
    w.onmessage=e=>{
      if(task!==w) return;
      stop(); callback(e.data);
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
    stop(); dialog.close(); reviewing=false;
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
    return Math.max(0,g.left[+(p<0)]-(s.turn===p&&!g.reason?Math.max(0,Date.now()-g.since):0));
  }
  function tick() {
    if(!g.minutes||g.reason) return false;
    for(const p of [1,-1]) $('clock'+p).textContent=format(Math.ceil(remaining(p)/1000));
    if(remaining(s.turn)>0) return false;
    g.left[+(s.turn<0)]=0;
    finish('timeout'); return true;
  }
  setInterval(tick,150);
  function finish(reason) {
    stop(); dialog.close(); clear(); drag=null;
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
    if(!own()) {
      const start=Date.now();
      const ms=g.minutes?Math.min([0,0,0,100,220,550,1950][g.level],Math.max(30,remaining(s.turn)/18)):undefined;
      ask({ms},m=>{timer=setTimeout(()=>play(m),Math.min(390-(Date.now()-start),g.minutes?remaining(s.turn)/4:390));});
    }
  }
  const facing=()=>g.flip?-g.me:g.me;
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
      $(id).className='ch-person'+(s.turn===p&&!g.reason?' active':'');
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
      <table>${[T.level,T.games,T.wins,T.draws,T.losses].map((title,r)=>
        '<tr><th scope="row">'+title+'</th>'+Array.from({length:6},(_,i)=>{
          const stats=g.stats[i+1]||[0,0,0], value=[i+1,stats[0]+stats[1]+stats[2],...stats][r];
          return '<td class="'+(g.level===i+1?'current':'')+'">'+value+'</td>';
        }).join('')+'</tr>').join('')}</table>
      ${g.winner===-g.me&&hasPlayed()?'<button id="why">'+T.why+'</button>':''}<button id="again">${T.again}</button>`:'';
    if($('again')) $('again').onclick=()=>fresh(board);
    if($('why')) $('why').onclick=()=>{
      if(g.errors) return review(g.errors);
      $('why').textContent=T.thinking; $('why').disabled=true;
      ask({review:true},review);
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
      `<button data-error="${n}">${1+(i>>1)}${g.me>0?'.':'...'} ${san(positions[i],g.moves[i],letters)}? · ${T.better} ${san(positions[i],move,letters)}</button>`).join(''):T.noError)+'<button id="back">'+T.done+'</button>';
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
    const tags={Event:'SoliCards',Site:'https://solicards.com',Date:g.date,Round:'-',White:sideName(1),Black:sideName(-1),Result:result};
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
    if(task&&own()) {stop();$('hint').disabled=false;}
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
  rebuild(); update();
})(Chess,ChessArt);
