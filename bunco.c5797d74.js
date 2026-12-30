 
 
 
var Bunco = (() => {
  const range=n => Array.from({length:n},(_,i) => i);
  const ROUNDS=6, MOST=32;
   
  const worth=(round,dice) => dice.every(d => d===dice[0]) ? dice[0]===round ? 21 : 5 : dice.filter(d => d===round).length;

   
  function plan(guests) {
    const over=guests%4===1 ? 1 : 0, tables=Math.ceil((guests-over)/4);
    return {tables,rests:over,ghosts:tables*4+over-guests};
  }
  const pair=(four,k) => [four[k],four[k+2]];
  const isGhost=(S,p) => p>=S.guests;
  function shuffle(a,random) { for (let i=a.length-1;i>0;i--) { const j=Math.floor(random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }

   
  function start(guests=12,random) {
    const {tables,rests,ghosts}=plan(guests), list=range(guests), n=guests+ghosts;
    if (random) shuffle(list,random);
    const bench=rests ? [list.pop()] : [], seats=range(tables).map(() => []);
     
    range(ghosts).forEach(i => seats[tables-1-i%tables].push(guests+i));
    for (const four of seats) while (four.length<4) four.push(list.shift());
    const zero=() => Array(n).fill(0);
    return {guests,seats:seats.map(four => four.sort((a,b) => random ? 0 : a-b)),bench,round:1,set:1,rung:false,won:Array(tables).fill(null),
      wins:zero(),losses:zero(),buncos:zero(),rests:zero(),last:null,over:false};
  }
  const ready=S => S.rung && !S.over && S.won.every(w => w!=null);

   
  function bunco(S,p) {
    if (S.over || !S.seats.flat().includes(p)) return false;
    S.buncos[p]++; S.last=p;
     
    if (S.seats[0].includes(p) && !S.rung) { S.rung=true; S.won[0]=S.seats[0].indexOf(p)%2; }
    return true;
  }
  function ring(S) { if (S.rung || S.over) return false; S.rung=true; return true; }
  function win(S,table,k) {
    if (!S.rung || S.over || !S.seats[table] || k!==0 && k!==1) return false;
    S.won[table]=k; return true;
  }
   
  function table(S,[a,b],[c,d]) {
    if (isGhost(S,a)&&isGhost(S,c) || isGhost(S,b)&&isGhost(S,d)) [c,d]=[d,c];
    return [a,b,c,d];
  }
  function move(S) {
    const before=[]; S.seats.forEach((four,i) => four.forEach(p => { before[p]=i; }));
    const {seats,won}=S, last=seats.length-1, up=seats.map((four,i) => pair(four,won[i])), down=seats.map((four,i) => pair(four,1-won[i]));
    const next=last ? seats.map((_,i) => i ? table(S,down[i],i<last ? up[i+1] : down[0]) : table(S,up[0],up[1])) : [[seats[0][0],seats[0][2],seats[0][3],seats[0][1]]];
     
    if (S.bench.length) {
      const four=next[last], stay=(last ? [0,1] : [0,1,2,3]).sort((i,j) => S.rests[four[i]]-S.rests[four[j]] || i-j)[0];
      S.rests[S.bench[0]]++; [four[stay],S.bench[0]]=[S.bench[0],four[stay]];
    }
    S.seats=next;
     
    S.came=next.map((four,i) => four.map(p => before[p]==null ? 0 : Math.sign(before[p]-i)));
  }
   
  function next(S) {
    if (!ready(S)) return false;
    S.seats.forEach((four,i) => { for (const p of pair(four,S.won[i])) S.wins[p]++; for (const p of pair(four,1-S.won[i])) S.losses[p]++; });
    move(S); S.rung=false; S.won=S.won.map(() => null);
    if (S.round===ROUNDS) S.over=true; else S.round++;
    return true;
  }
   
  const played=S => S.over && S.seats.length===1 ? [0,3,1,2].map(i => S.seats[0][i]) : S.seats[0];
  function another(S) { if (!S.over) return false; S.over=false; S.round=1; S.set++; return true; }

   
  function best(list,guests) {
    const most=Math.max(...list.slice(0,guests));
    return most ? range(guests).filter(p => list[p]===most) : [];
  }
   
  const round=(number,first=0) => ({number,turn:first,points:[0,0],dice:[],got:null,end:null});
  function roll(G,random=Math.random) {
    if (G.end!=null) return false;
    if (G.got===0) G.turn=(G.turn+1)%4;
    G.dice=range(3).map(() => 1+Math.floor(random()*6)); G.got=worth(G.number,G.dice);
    G.points[G.turn%2]+=G.got;
    if (G.points[G.turn%2]>=21) G.end=G.turn%2;
    return true;
  }
  const awards=S => ({wins:best(S.wins,S.guests),buncos:best(S.buncos,S.guests),last:S.last!=null && S.last<S.guests ? [S.last] : [],losses:best(S.losses,S.guests)});
  const order=S => range(S.guests).sort((a,b) => S.wins[b]-S.wins[a] || S.buncos[b]-S.buncos[a] || a-b);
  return {ROUNDS,MOST,worth,plan,start,pair,isGhost,ready,bunco,ring,win,next,played,another,round,roll,awards,order};
})();
if (typeof module!=='undefined') module.exports=Bunco;
 
(() => {
  const $=id=>document.getElementById(id), cfg=JSON.parse($('cfg').textContent), T=cfg.t, KEY='solicards-bunco-'+Soli.edition;
  const read=(k,d)=>{ try { return JSON.parse(Soli.store.getItem(k))??d; } catch { return d; } };
  const say=(text,...values)=>values.reduce((s,v)=>s.replace('{}',()=>v),text);
  const plain=s=>s.replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
  const copy=x=>JSON.parse(JSON.stringify(x)), quiet=matchMedia('(prefers-reduced-motion: reduce)');
  const face=n=>['','5','19','159','1379','13579','134679'][n].split('').map(x=>'<i style="grid-area:'+(1+Math.floor((x-1)/3))+' / '+(1+(x-1)%3)+'"></i>').join('');
  const saved=read(KEY,{}), good=s=>Array.isArray(s?.seats) && Array.isArray(s.won) && Array.isArray(s.wins);
  let S=good(saved.S) ? saved.S : Bunco.start(12), names=Array.isArray(saved.names) ? saved.names : [], past=Array.isArray(saved.past) ? saved.past : [], note=saved.note||'';
  Soli.round?.(past.length);
  let practice=!!saved.practice, P=good(saved.P?.S) ? saved.P : fresh(), timer, drawn='';
  const board=$('board');
  board.innerHTML='<div class="bc-modes" role="group"><button data-mode="0">'+T.keeper+'</button><button data-mode="1">'+T.practice+'</button></div>'+
    '<div class="bc-play"><div class="bc-round"></div><p id="msg" role="status"></p><div class="bc-tools"><button id="roll"></button><button id="bc-bunco">'+T.bunco+'</button><button id="bc-undo">'+T.undo+'</button></div></div>'+
    '<div class="bc-room"></div><div class="pad"></div>';
  const room=board.querySelector('.bc-room'), pad=board.querySelector('.pad'), head=board.querySelector('.bc-round');
  const save=()=>{ try { Soli.store.setItem(KEY,JSON.stringify({S,names,past:past.slice(-30),note,practice,P})); } catch {} };
  const ghost=p=>Bunco.isGhost(S,p), name=p=>ghost(p) ? T.ghost : plain(names[p]?.trim() || say(T.guest,p+1));
  const begun=()=>S.set>1 || S.round>1 || S.rung || S.over || S.buncos.some(Boolean);
  const place=i=>i ? say(T.table,i+1) : T.head, list=all=>all.join(', ');
  function fresh() { return {S:Bunco.start(4),G:Bunco.round(1,Math.floor(Math.random()*4))}; }
  const dice=now=>'<span class="bc-dice" aria-hidden="true">'+[1,2,3,4,5,6].map(n=>'<span class="die '+(n===now ? 'now' : '')+'">'+face(n)+'</span>').join('')+'</span>';
  const line=(cells,cls='')=>'<div class="line '+cls+'">'+cells.map((v,i)=>i ? '<b>'+v+'</b>' : '<span>'+v+'</span>').join('')+'</div>';

   
  function message() {
    const last=note ? note+' ' : '';
    if (S.over) return last+say(T.setOver,S.set);
    if (S.rung) return last+(Bunco.ready(S) ? T.allIn : T.winners);
    return last+(begun() || names.some(Boolean) ? say(T.running,S.round) : T.first);
  }
  function tables() {
    return S.seats.map((four,i)=>'<section class="bc-table'+(i ? '' : ' first')+'" aria-label="'+place(i)+'"><b class="bc-no">'+(i ? i+1 : T.head)+'</b>'+four.map((p,k)=>{
      const won=S.won[i], cls=(won==null ? '' : won===k%2 ? ' won' : ' lost')+(ghost(p) ? ' ghost' : '')+(!S.rung && !S.over && S.came?.[i][k] ? S.came[i][k]>0 ? ' up' : ' down' : '');
      return '<button class="seat s'+k+cls+'" data-t="'+i+'" data-k="'+k%2+'"'+(S.rung && !S.over ? ' aria-pressed="'+(won===k%2)+'"' : ' disabled')+'><span>'+name(p)+'</span>'+(S.buncos[p] ? '<i>'+S.buncos[p]+'</i>' : '')+'</button>';
    }).join('')+'</section>').join('')+(S.bench.length ? '<p class="bc-bench">'+say(T.bench,name(S.bench[0]))+'</p>' : '');
  }
  function standings() {
    let html='';
    if (S.over) {
      const {wins,buncos,last,losses}=Bunco.awards(S), row=(title,who,n)=>who.length ? '<div class="award"><span>'+title+'</span><b>'+list(who.map(name))+'</b><i>'+(n||'')+'</i></div>' : '';
      html+='<div class="awards">'+row(T.mostWins,wins,S.wins[wins[0]])+row(T.mostBuncos,buncos,S.buncos[buncos[0]])+row(T.lastBunco,last)+row(T.mostLosses,losses,S.losses[losses[0]])+'</div>';
    }
    return html+line([T.name,T.wins,T.losses,T.buncos],'heading')+Bunco.order(S).map(p=>line([name(p),S.wins[p],S.losses[p],S.buncos[p]])).join('');
  }

   
  const who=p=>p ? say(T.player,p+1) : T.you;
  function lesson() {
    const {G}=P, four=P.S.seats[0], p=four[G.turn], you=!p, dice=G.dice.join(' ');
    if (P.S.over) { const n=P.S.wins[0]; return say(T.wonRounds,n); }
    if (!G.dice.length) return you ? say(T.yourStart,G.number) : say(T.starter,who(p),G.number);
    const what=G.got===21 ? T.bigBunco : G.got===5 ? T.threeOther : !G.got ? T.nothing : G.got===1 ? T.onePoint : say(T.somePoints,G.got);
    const first=you ? say(T.youRolled,dice,what) : say(T.theyRolled,who(p),dice,what);
    if (G.end!=null) return first+' '+(four.indexOf(0)%2===G.end ? T.bellWon : T.bellLost);
    const next=four[(G.turn+1)%4];
    return first+' '+(G.got ? you ? T.rollAgain : '' : next ? say(T.nextIs,who(next)) : T.yourTurn);
  }
  const mine=()=>{ const {G,S:s}=P, four=s.seats[0]; return !s.over && G.end==null && !four[G.got===0 ? (G.turn+1)%4 : G.turn]; };
  function lessonTable() {
    const {G,S:s}=P, four=Bunco.played(s), down=four.indexOf(0), turn=G.end!=null ? -1 : G.got===0 ? (G.turn+1)%4 : G.turn;
    return '<section class="bc-table lesson"><span class="bc-tray">'+(G.dice.length ? G.dice : [1,1,1]).map(n=>'<span class="die'+(G.dice.length ? '' : ' idle')+'">'+face(n)+'</span>').join('')+'</span>'+four.map((p,k)=>
      '<span class="seat s'+(k-down+6)%4+(k===turn && !s.over ? ' turn' : '')+(G.end==null ? '' : k%2===G.end ? ' won' : ' lost')+'"><span>'+who(p)+'</span>'+(s.buncos[p] ? '<i>'+s.buncos[p]+'</i>' : '')+'</span>').join('')+'</section>';
  }
  function lessonPad() {
    const {G,S:s}=P, four=Bunco.played(s), down=four.indexOf(0), team=k=>Bunco.pair(four,k).sort((a,b)=>a-b).map(who).join(T.and);
    const rows=[down%2,1-down%2].map(k=>line([team(k),G.points[k]],G.end===k ? 'current' : ''));
    return line([T.team,T.points],'heading two')+rows.map(r=>r.replace('class="line ','class="line two ')).join('')+line([T.players,T.wins,T.losses,T.buncos],'heading')+Bunco.order(s).map(p=>line([who(p),s.wins[p],s.losses[p],s.buncos[p]])).join('');
  }

  function render(rolling=false) {
    const s=practice ? P.S : S, number=practice ? P.G.number : S.round, tools=board.querySelector('.bc-tools');
    board.classList.toggle('practice',practice);
    board.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.mode===+practice));
    head.innerHTML=dice(s.over ? 0 : number)+'<b>'+(s.over ? practice ? T.end : say(T.setNo,S.set) : say(T.round,number))+'</b>';
    const text=practice ? lesson() : message(), go=$('roll');
    if (drawn!==text) $('msg').innerHTML=drawn=text;
     
    $('bc-bunco').hidden=practice; $('bc-undo').hidden=practice || !past.length; $('bc-bunco').disabled=S.over;
    go.textContent=practice ? s.over ? T.again : P.G.end!=null ? P.G.number<6 ? say(T.playRound,P.G.number+1) : T.result : T.roll : S.over ? T.another : S.rung ? S.round<6 ? T.next : T.finish : T.bell;
    go.disabled=practice ? !(s.over || P.G.end!=null || mine()) : S.rung && !S.over && !Bunco.ready(S);
    room.innerHTML=practice ? lessonTable() : tables(); pad.innerHTML=practice ? lessonPad() : standings();
    board.dataset.phase=practice ? 'practice' : S.over ? 'over' : S.rung ? 'winners' : 'round';
    if (s.over) Soli.told?.(false);
    if (rolling && !quiet.matches) room.querySelectorAll('.bc-tray .die').forEach((d,i)=>d.animate([{rotate:'-95deg',scale:'.84'},{rotate:'18deg',scale:'1.06'},{rotate:'0deg'}],220+i*25));
    save();
  }
   
  function step(change,text='') {
    const before=copy(S), guests=names; if (change()===false) return;
    past.push({S:before,note,names:guests===names ? undefined : guests}); note=text; render();
  }
  function computer() {
    clearTimeout(timer);
    if (!practice || P.S.over || P.G.end!=null || mine()) return;
    timer=setTimeout(()=>{ Bunco.roll(P.G); if (P.G.got===21) P.S.buncos[P.S.seats[0][P.G.turn]]++; render(true); computer(); },P.G.got ? 900 : P.G.dice.length ? 1500 : 1700);
  }
  function lessonStep() {
    const {G,S:s}=P;
    if (s.over) P=fresh();
    else if (G.end!=null) {
      const first=s.seats[0][(G.turn+1)%4];
      Bunco.ring(s); Bunco.win(s,0,G.end); Bunco.next(s);
      if (!s.over) P.G=Bunco.round(s.round,s.seats[0].indexOf(first));
    } else if (mine()) { Bunco.roll(G); if (G.got===21) s.buncos[0]++; render(true); return computer(); }
    render(); computer();
  }
  $('roll').onclick=()=>{
    if (practice ? P.S.over : S.over) Soli.round?.();
    Soli.played?.(practice ? P.S.over : S.over);
    if (practice) return lessonStep();
    if (S.over) step(()=>Bunco.another(S));
    else if (!S.rung) step(()=>Bunco.ring(S),say(T.roundOver,S.round));
    else step(()=>Bunco.next(S),S.round<6 ? T.moved : '');
  };
  $('bc-undo').onclick=()=>{ const last=past.pop(); if (last) { ({S,note,names=names}=last); render(); } };
  room.onclick=e=>{ const b=e.target.closest('button'); if (b && !b.disabled) { const t=+b.dataset.t, k=+b.dataset.k; if (S.won[t]!==k) step(()=>Bunco.win(S,t,k)); } };
  board.querySelector('.bc-modes').onclick=e=>{ const b=e.target.closest('button'); if (b) { practice=b.dataset.mode==='1'; render(); computer(); } };

   
  const ask=$('bc-who');
  $('bc-bunco').onclick=()=>{
    ask.innerHTML='<h2 id="bc-who-title">'+T.who+'</h2>'+S.seats.map((four,i)=>'<h3>'+place(i)+'</h3><div>'+four.map(p=>'<button data-p="'+p+'">'+name(p)+'</button>').join('')+'</div>').join('')+'<button class="done" data-close>'+T.cancel+'</button>';
    ask.showModal();
  };
  ask.onclick=e=>{
    const b=e.target.closest('button');
    if (e.target===ask || b && 'close' in b.dataset) ask.close();
    else if (b) { const p=+b.dataset.p, ends=!S.rung && S.seats[0].includes(p); ask.close(); step(()=>Bunco.bunco(S,p),say(ends ? T.buncoEnds : T.buncoFor,name(p))); }
  };

   
  const guests=$('bc-guests'); let count=S.guests, typed=[];
  const fields=()=>{ guests.querySelector('.bc-names').innerHTML=Array.from({length:count},(_,p)=>'<label><span>'+(p+1)+'</span><input maxlength="16" autocomplete="off" data-p="'+p+'" value="'+plain(typed[p]||'')+'" placeholder="'+say(T.guest,p+1)+'"></label>').join('');
    const {tables,rests,ghosts}=Bunco.plan(count); guests.querySelector('.bc-plan').textContent=say(tables===1 ? T.planOne : T.plan,tables)+(ghosts ? ' '+(ghosts>1 ? T.planGhosts : T.planGhost) : rests ? ' '+T.planRest : ''); };
  $('bc-open').onclick=()=>{
    count=S.guests; typed=[...names];
    guests.innerHTML='<h2 id="bc-guests-title">'+T.guests+'</h2><label class="opt"><span>'+T.howMany+'</span><select>'+Array.from({length:29},(_,i)=>'<option'+(i+4===count ? ' selected' : '')+'>'+(i+4)+'</option>').join('')+'</select></label><p class="note bc-plan"></p><div class="bc-names"></div><p class="note">'+T.lots+'</p><button class="done">'+T.done+'</button>';
    fields(); guests.showModal();
  };
  guests.oninput=({target:b})=>{ if (b.dataset.p) typed[b.dataset.p]=b.value; };
  guests.onchange=({target:b})=>{ if (b.matches('select')) { count=+b.value; fields(); } };
  guests.onkeydown=e=>{ if (e.key==='Enter' && e.target.matches('input')) { e.preventDefault(); const all=[...guests.querySelectorAll('input')], next=all[all.indexOf(e.target)+1]; if (next) next.focus(); else guests.querySelector('.done').click(); } };
  guests.onclick=e=>{
    if (e.target===guests) return guests.close();
    if (!e.target.closest('.done')) return;
    guests.close(); practice=false; clearTimeout(timer);
    const other=count!==S.guests, written=typed.some((n,p)=>p<count && n?.trim());
    const go=()=>{ if (other || !begun() && written) step(()=>{ names=typed; S=Bunco.start(count,Math.random); },T.drawn); else { names=typed; render(); } };
    if (other && begun()) Soli.confirmNew(T,go); else go();
  };

   
  const sheets=$('bc-print'); if (sheets) sheets.onclick=()=>$('sheets').scrollIntoView({behavior:quiet.matches ? 'auto' : 'smooth'});
  $('new').onclick=()=>{
    if (practice) { if (P.S.round>1 || P.G.dice.length) Soli.confirmNew(T,()=>{ P=fresh(); render(); computer(); }); return; }
    const go=()=>step(()=>{ S=Bunco.start(S.guests,Math.random); },T.drawn);
    if (begun()) Soli.confirmNew(T,go); else go();
  };
  render(); computer();
})();
