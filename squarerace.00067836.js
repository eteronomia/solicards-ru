const SquareRace = (() => {
  const HOME=24, GATE=15;
  const route=[22,23,24,19,14,9,4,3,2,1,0,5,10,15,20,21,16,11,6,7,8,13,18,17,12];
  const paths=[route];
  for(let i=1;i<4;i++) paths.push(paths[i-1].map(cell=>(4-cell%5)*5+Math.floor(cell/5)));
  const safe=new Set(paths.map(p=>p[0]));
  const outcomes=[[1,4],[2,6],[3,4],[4,1],[8,1]];
  const faces=mask=>[1,2,4,8].map(bit=>!!(mask&bit));
  const count=mask=>faces(mask).filter(Boolean).length||8;
  const cast=(random=Math.random)=>[1,2,4,8].reduce((mask,bit)=>random()<.5?mask|bit:mask,0);

  function start(n=2,opening=false) {
    return {sides:(n===2?[0,2]:[0,1,2,3]).map(seat=>({seat,p:[0,0,0,0],captures:0,ready:!opening})),
      turn:0,streak:0,roll:0,mask:null,last:null,pass:'',winner:null};
  }
  function home(side) {return side.p.filter(x=>x===HOME).length}
  function steps(s,i,d) {
    const side=s.sides[i],path=paths[side.seat],moves=[];
    if(!side.ready && d<4)return moves;
    for(let k=0;k<4;k++){
      const from=side.p[k],to=from+d;
      if(side.p.indexOf(from)!==k || to>HOME || (to>GATE && !side.captures))continue;
      const cell=path[to];
      let hit=-1,victim=-1;
      if(to!==HOME && !safe.has(cell)){
        if(side.p.includes(to))continue;
        for(let j=0;j<s.sides.length;j++)if(i!==j){
          const rival=s.sides[j],pos=paths[rival.seat].indexOf(cell);
          victim=rival.p.indexOf(pos);
          if(victim>=0){hit=j;break}
        }
      }
      moves.push({i,k,from,to,cell,hit,victim});
    }
    return moves;
  }
  function blocked(s){
    return s.sides.every((side,i)=>!side.captures && !outcomes.some(([d])=>steps(s,i,d).length));
  }
  function advance(s){
    s.turn=(s.turn+1)%s.sides.length;
    s.streak=0;
  }
  function legal(s){return s.roll && s.winner===null?steps(s,s.turn,s.roll):[]}
  function roll(s,mask){
    if(s.roll || s.winner!==null)return;
    const d=count(mask),side=s.sides[s.turn];
    s.mask=mask;
    s.streak=d>=4?s.streak+1:0;
    if(d>=4)side.ready=true;
    s.pass=s.streak===3?'third':!side.ready?'wait':!steps(s,s.turn,d).length?'skip':'';
    if(!s.pass)s.roll=d;
    else if(blocked(s))s.winner=-1;
    else advance(s);
  }
  function apply(s,m){
    const side=s.sides[m.i];
    side.p[m.k]=m.to;
    side.ready=true;
    if(m.hit>=0){
      s.sides[m.hit].p[m.victim]=0;
      side.captures++;
    }
  }
  function play(s,k){
    const m=legal(s).find(move=>move.k===k);
    if(!m)return;
    apply(s,m);
    s.last=m;
    const extra=s.roll>=4 || m.hit>=0;
    s.roll=0;
    if(home(s.sides[s.turn])===4)s.winner=s.turn;
    else if(blocked(s))s.winner=-1;
    else if(!extra)advance(s);
    return m;
  }

   
  function value(s,m){
    const side=s.sides[m.i];
    if(m.to===HOME && home(side)===3)return 500;
    const capture=m.hit>=0,bonus=capture || m.to-m.from>=4;
    return m.to-m.from+(bonus?3:0)+(m.to===HOME?3:0)
      +(capture? s.sides[m.hit].p[m.victim]+(side.captures?1:10):0);
  }
  function expect(s,i,streak){
    let sum=0;
    for(const [d,f] of outcomes){
      if(streak===2 && d>=4)continue;
      let best=0;
      for(const m of steps(s,i,d))best=Math.max(best,value(s,m));
      sum+=best*f;
    }
    return sum/16;
  }
  function score(s,m,level){
    if(level===1)return (m.hit>=0?2:0)+(m.to===HOME?3:0);
    const next={sides:s.sides.map(side=>({...side,p:side.p.slice()}))};
    apply(next,m);
    const extra=s.roll>=4 || m.hit>=0;
    let v=value(s,m)+expect(next,m.i,extra?s.streak:0)*(extra?1:.4);
    for(let i=0;i<next.sides.length;i++)if(i!==m.i)v-=expect(next,i,0)*(extra?.35:.9);
    return v;
  }
  function choose(s,level,random=Math.random){
    const moves=legal(s);
    if(level && moves.length>1){
      const scores=moves.map(m=>score(s,m,level)),best=Math.max(...scores);
      const top=moves.filter((m,j)=>scores[j]===best);
      return top[Math.floor(random()*top.length)];
    }
    return moves[Math.floor(random()*moves.length)];
  }
  return {HOME,GATE,paths,safe,faces,count,cast,start,home,blocked,legal,roll,play,choose};
})();

(() => {
  const C=SquareRace,$=id=>document.getElementById(id),el=id=>$('sr-'+id);
  const {t}=JSON.parse($('cfg').textContent);
  const grid=el('grid'),shells=el('shells'),roll=el('roll'),seats=el('seats'),settings=el('settings'),result=el('result');
  const quiet=matchMedia('(prefers-reduced-motion: reduce)');
  let local=new URLSearchParams(location.search).get('friend')==='local',opening=false;
  let s,selected,tip,handover,busy,timer,history,tape,cursor;
  const over=()=>s.winner!==null;
  const human=()=>local || s.turn===0;
  const name=i=>t.names[s.sides[i].seat];
  const coord=cell=>'ABCDE'[cell%5]+(1+Math.floor(cell/5));
  const xy=cell=>[cell%5*20+10,Math.floor(cell/5)*20+10];
  const token=(seat,attrs='')=>`<i class="sr-piece sr-p${seat}" ${attrs}></i>`;
  const message=()=>s.winner===-1?t.blocked:t.win.replace('%s',name(s.winner));
  const thrown=()=>s.mask===null?'':C.count(s.mask)===8?t.eight:C.count(s.mask)===4?t.four:t.number.replace('%d',C.count(s.mask));
  function reset(){
    clearTimeout(timer);
    Soli.round?.();
    s=C.start(+seats.value,opening);
    history=[]; tape=[]; cursor=0;
    selected=tip=null;
    busy=handover=false;
    el('level').disabled=local;
    render();
  }
  function draw(moves){
    const piles=Array.from({length:25},()=>[]);
    for(const [i,side] of s.sides.entries())side.p.forEach((p,k)=>{
      piles[C.paths[side.seat][p]].push({i,k,seat:side.seat});
    });
    const path=C.paths[s.sides[s.turn].seat],current=moves.find(m=>m.k===(tip??selected));
    const last=s.last,origin=last && C.paths[s.sides[last.i].seat][last.from];
    grid.innerHTML=piles.map((pile,cell)=>{
      const m=moves.find(a=>path[a.from]===cell);
      const classes=['sr-cell'];
      if(C.safe.has(cell))classes.push('sr-safe');
      if(cell===12)classes.push('sr-home');
      if(m)classes.push('sr-legal');
      if(m && m===current)classes.push('sr-source');
      if(current?.cell===cell)classes.push('sr-target');
      if(cell===last?.cell)classes.push('sr-last');
      if(cell===origin)classes.push('sr-from');
      const size=Math.max(1,Math.ceil(Math.sqrt(pile.length)));
      const pieces=pile.map(({i,k,seat})=>token(seat,`data-piece="${i}-${k}"`)).join('');
      const label=[coord(cell),...pile.map(({i})=>t.piece.replace('%s',name(i)))].join(' ');
      const active=human() && !busy && (m || current?.cell===cell);
      return `<button class="${classes.join(' ')}" aria-label="${label}" data-cell="${cell}" ${active?'':'disabled'}><span style="--across:${size}">${pieces}</span></button>`;
    }).join('');
    const trace=current||last;
    if(!trace)return;
    const points=C.paths[s.sides[trace.i].seat].slice(trace.from,trace.to+1).map(xy);
    const [x,y]=points.at(-1),[a,b]=points.at(-2);
    const angle=Math.atan2(y-b,x-a)*180/Math.PI;
    grid.insertAdjacentHTML('beforeend',`<svg class="sr-trace ${current?'sr-preview':''}" aria-hidden="true" viewBox="0 0 100 100"><polyline points="${points.join(' ')}"/><path transform="translate(${x} ${y}) rotate(${angle})" d="M-12 -2l3 2-3 2"/></svg>`);
  }
  function render(){
    const showing=busy?s.last.i:s.turn;
    const moves=C.legal(s),side=s.sides[showing],canRoll=!over()&&!busy&&human()&&!s.roll;
    el('players').innerHTML=s.sides.map(({seat},i)=>
      `<strong data-seat="${i}" class="${(over()?s.winner:showing)===i?'on':''}">${token(seat)}${name(i)}${!local && !i?' ('+t.you+')':''}</strong>`).join('');
    draw(moves);
    const outcome=thrown(),note=s.pass?t[s.pass]:side.captures?t.open:t.gate;
    el('status').textContent=over()?message():[outcome,note].filter(Boolean).join(' · ');
    shells.innerHTML=C.faces(s.mask??5).map(open=>`<i class="${open?'sr-mouth':''}"></i>`).join('');
    shells.disabled=!canRoll || handover;
    shells.setAttribute('aria-label',canRoll?t.roll:outcome||t.roll);
    roll.textContent=over()?t.result:handover?t.go.replace('%s',name(s.turn)):s.roll?(selected===null?t.move:t.land):s.last?.i===s.turn&&!s.pass?t.again:t.roll;
    roll.disabled=busy || (!over() && !canRoll);
    $('hint').disabled=busy || !human() || !moves.length;
    $('undo').disabled=!history.length;
  }
  function schedule(delay,action){
    clearTimeout(timer);
    timer=setTimeout(action,delay);
  }
  function next(old){
    if(over()) Soli.told?.(!local && s.winner===0);
    handover=local && old!==s.turn && !over();
    render();
    if(!human()&&!over()&&!s.roll)schedule(s.pass?1450:900,throwShells);
  }
  function throwShells(){
    if(busy||over()||s.roll||handover)return;
    if(human()) Soli.played();
    if(human())history.push({s:structuredClone(s),cursor});
    const old=s.turn;
    if(cursor===tape.length)tape.push(C.cast());
    C.roll(s,tape[cursor++]);
    next(old);
    if(!quiet.matches)for(const shell of shells.children)
      shell.animate([{translate:'0 -13px',rotate:'-150deg'},{translate:'0 0',rotate:'0deg'}],{duration:280});
    if(s.roll && !human())schedule(1000,()=>move(C.choose(s,+el('level').value).k));
  }
  function move(k){
    const old=s.turn,m=C.play(s,k);
    if(!m)return;
    const caught=m.hit>=0 && grid.querySelector(`[data-piece="${m.hit}-${m.victim}"]`).getBoundingClientRect();
    const start=grid.querySelector(`[data-piece="${old}-${k}"]`).getBoundingClientRect();
    selected=tip=null;
    const duration=quiet.matches?0:220+65*(m.to-m.from);
    if(!duration)return next(old);
    busy=true;
    render();
    const side=s.sides[old],piece=grid.querySelector(`[data-piece="${old}-${k}"]`);
    const rect=grid.getBoundingClientRect(),end=piece.getBoundingClientRect();
    const points=C.paths[side.seat].slice(m.from,m.to).map(cell=>{
      const [x,y]=xy(cell);
      return {translate:`${rect.left+x*rect.width/100-end.left-end.width/2}px ${rect.top+y*rect.height/100-end.top-end.height/2}px`};
    });
    points[0]={translate:`${start.left+(start.width-end.width)/2-end.left}px ${start.top+(start.height-end.height)/2-end.top}px`,scale:String(start.width/end.width)};
    piece.classList.add('sr-moving');
    piece.animate([...points,{translate:'0 0'}],{duration,easing:'ease-in-out'});
    if(caught){
      const victim=grid.querySelector(`[data-piece="${m.hit}-${m.victim}"]`);
      const back=victim.getBoundingClientRect();
      victim.classList.add('sr-moving');
      victim.animate([{
        translate:`${caught.left+(caught.width-back.width)/2-back.left}px ${caught.top+(caught.height-back.height)/2-back.top}px`,
        scale:String(caught.width/back.width)
      },{translate:'0 0',scale:'1'}],{duration:280,delay:duration-60,fill:'backwards',easing:'ease-out'});
    }
    schedule(duration+(caught?220:0),()=>{busy=false;next(old)});
  }
  grid.onclick=e=>{
    const button=e.target.closest('button');
    if(!button||button.disabled||busy||!human())return;
    if(button.classList.contains('sr-target'))return move(tip??selected);
    const m=C.legal(s).find(m=>C.paths[s.sides[m.i].seat][m.from]===+button.dataset.cell);
    if(!m)return;
    selected=m.k;
    tip=null;
    render();
    if(!e.detail)grid.querySelector('.sr-target').focus({preventScroll:true});
  };
  $('hint').onclick=()=>{
    tip=C.choose(s,2,()=>0).k;
    draw(C.legal(s));
  };
  $('undo').onclick=()=>{
    clearTimeout(timer);
    ({s,cursor}=history.pop());
    selected=tip=null;
    busy=handover=false;
    render();
  };
  shells.onclick=throwShells;
  roll.onclick=()=>{
    if(over()){
      result.querySelector('h2').textContent=message();
      result.querySelector('table').innerHTML=`<tr><th></th><th>${t.home}</th><th>${t.captures}</th></tr>`+
        s.sides.map((side,i)=>`<tr><th>${name(i)}</th><td>${C.home(side)}</td><td>${side.captures}</td></tr>`).join('');
      return result.showModal();
    }
    if(handover){handover=false;return render()}
    throwShells();
  };
  result.querySelector('button').onclick=()=>result.close();
  el('options').onclick=()=>{
    el('mode').selectedIndex=Number(local);
    el('opening').checked=opening;
    settings.returnValue='';
    settings.showModal();
  };
  settings.onclose=()=>{
    if(settings.returnValue!=='apply')return;
    local=!!el('mode').selectedIndex;
    opening=el('opening').checked;
    reset();
  };
  $('new').onclick=seats.onchange=()=>{
    if(over()||!history.length)return reset();
    Soli.confirmNew(t,reset,'',()=>seats.value=s.sides.length);
  };
  const sty=$('sty');
  $('style').onclick=()=>sty.showModal();
  sty.onclick=e=>{
    if(e.target.dataset.v)document.documentElement.dataset.table=e.target.dataset.v;
    if(e.target===sty || e.target.dataset.v)sty.close();
  };
  const files='ABCDE'.split('').map((letter,i)=>`<text x="${10+i*20}" y="-1.7">${letter}</text><text x="-2.7" y="${11+i*20}">${i+1}</text>`).join('');
  el('frame').insertAdjacentHTML('beforeend',`<svg aria-hidden="true" class="sr-labels" viewBox="0 0 100 100">${files}</svg>`);
  reset();
})();
