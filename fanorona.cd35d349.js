const Fanorona = (() => {
  const points=Array.from({length:45},(_,i)=>i);
  const near=points.map(i=>points.filter(j=>i!==j &&
    Math.abs(i%9-j%9)<=1 && Math.abs(Math.floor(i/9)-Math.floor(j/9))<=1 &&
    (i%2===0 || i%9===j%9 || Math.abs(i-j)===1)));
  const key=(board,turn)=>turn+board.join('');
  function start() {
    const board=[...Array(18).fill(2),2,1,2,1,0,2,1,2,1,...Array(18).fill(1)];
    return {board,turn:1,last:[],chain:false,seen:[key(board,1)],result:0};
  }

  function line(board,i,d,enemy) {
    const taken=[];
    while(board[i+d]===enemy && near[i].includes(i+d)) {
      i+=d;
      taken.push(i);
    }
    return taken;
  }
  function options(board,turn,path) {
    const captures=[], quiet=[];
    const last=path.at(-1), previous=last?.to-last?.from;
    for(const from of last?[last.to]:points) {
      if(board[from]!==turn) continue;
      for(const to of near[from]) {
        const d=to-from;
        if(board[to] || d===previous || last && path.some(m=>m.from===to)) continue;
        const a=line(board,to,d,3-turn), w=line(board,from,-d,3-turn);
        if(a.length) captures.push({from,to,kind:'approach',taken:a});
        if(w.length) captures.push({from,to,kind:'withdrawal',taken:w});
        if(!last && !captures.length) quiet.push({from,to,kind:'paika',taken:[]});
      }
    }
    return captures.length?captures:quiet;
  }
  const moves=s=>s.result?[]:options(s.board,s.turn,s.chain?s.last:[]);
  function after(board,m) {
    const b=board.slice();
    b[m.to]=b[m.from];
    b[m.from]=0;
    for(const i of m.taken) b[i]=0;
    return b;
  }
   
  function play(s,step) {
    if(s.result || !step && !s.chain) throw Error('Turn already closed');
    const m=step && moves(s).find(x=>x.from===step.from && x.to===step.to && x.kind===step.kind);
    if(step && !m) throw Error('Illegal step');
    const board=m?after(s.board,m):s.board;
    const last=s.chain?s.last.slice():[];
    if(m) last.push(m);
    const turn=3-s.turn;
    if(!board.includes(turn)) return {...s,board,last,chain:false,result:s.turn};
    if(m?.taken.length && options(board,s.turn,last).length) return {...s,board,last,chain:true};
    const now=key(board,turn);
    const seen=last[0].taken.length?[now]:[...s.seen,now];
    return {board,last,turn,seen,chain:false,result:seen.filter(k=>k===now).length>=3?-1:0};
  }

   
  function turns(board,turn,path,visit) {
    for(const m of options(board,turn,path)) {
      const b=after(board,m);
      path.push(m);
      const done=visit(b,path) || m.taken.length && turns(b,turn,path,visit);
      path.pop();
      if(done) return true;
    }
    return false;
  }
  function value(board,side) {
    let own=0,other=0,freedom=0;
    for(const i of points) {
      if(!board[i]) continue;
      const mine=board[i]===side;
      if(mine) own++; else other++;
      for(const j of near[i]) if(!board[j]) freedom+=(mine?1:-1)*(i%2?1:2);
    }
    return !other?10000:!own?-10000:(own-other)*100+freedom;
  }
  function choose(s,level,random=Math.random) {
    if(s.result) return [];
    if(!level) return moves(s).slice(0,1);
    const path=s.chain?s.last.slice():[], skip=path.length;
    let best=-Infinity, plan=[], ties=0;
    function compare(b,p) {
      let score=value(b,s.turn);
      if(level===2 && score!==10000) {
        let worst=Infinity;
        turns(b,3-s.turn,[],reply=>{
          worst=Math.min(worst,value(reply,s.turn));
          return worst<best;
        });
        score=worst;
      }
      if(score>best) { best=score; ties=0; }
      if(score===best && random()<1/++ties) plan=p.slice(skip);
    }
    if(skip) compare(s.board,path);
    turns(s.board,s.turn,path,compare);
    return plan;
  }
  return {points,near,start,moves,play,choose};
})();
if(typeof module==='object') module.exports=Fanorona;

function fanoronaArt(G) {
  const xy=i=>[40+40*(i%9),40+40*Math.floor(i/9)];
  const line=path=>path.map(i=>xy(i).join(',')).join(' ');
  const coord=i=>'ABCDEFGHI'[i%9]+(5-Math.floor(i/9));
  const graph=G.near.map((list,i)=>list.filter(j=>j>i).map(j=>`<polyline points="${line([i,j])}"/>`).join('')).join('');
  const lattice=`<g fill="none" stroke="#764524" stroke-width="1.8">${graph}</g>`;
  const labels=[...'ABCDEFGHI'].map((c,i)=>`<text x="${40+i*40}" y="16">${c}</text>`).join('')+
    [5,4,3,2,1].map((n,i)=>`<text x="11" y="${45+i*40}">${n}</text>`).join('');
  const disks=['',
    '<circle r="16" stroke="#673816" stroke-width="1.4" fill="#ffffec"/><circle r="12" stroke="#b48548" stroke-width="1.7" fill="#fbeac2"/><circle r="5" stroke="#af7942" stroke-width="2" fill="#fffdf3"/>',
    '<circle r="16" stroke="#130e0b" stroke-width="1.5" fill="#202329"/><circle r="12" stroke="#938373" fill="#101620"/><path fill="#d2ac70" d="M0-8 7 0 0 8-7 0Z M0-4-3 0 0 4 3 0Z" fill-rule="evenodd"/>'];
  const outline={
    withdrawal:'<rect x="-18" y="-18" width="36" height="36" rx="4" fill="none" stroke="#a01a22" stroke-width="4"/>',
    approach:'<circle r="18" fill="none" stroke="#006657" stroke-width="4"/>'
  };
  const token=(side,kind)=>`<svg viewBox="-20 -20 40 40" aria-hidden="true">${disks[side]}${outline[kind]||''}</svg>`;
  function diagram(kind) {
    const start=kind==='start', choice=kind==='choice';
    const place=(i,mark)=>`<g transform="translate(${xy(i)})">${mark}</g>`;
    const board=start?G.start().board:Array(45).fill(0);
    if(!start) {
      board[choice?21:22]=1;
      if(kind!=='withdrawal') board[19]=board[20]=2;
      if(kind!=='approach') board[23]=board[24]=2;
    }
    const ids=start?G.points:[19,20,21,22,23,24];
    return `<rect width="400" height="240" fill="#eac18a"/>${start?lattice:'<path d="M80 120H280" stroke="#764524" stroke-width="3"/>'}`+
      ids.map(i=>place(i,(disks[board[i]]||'<circle r="4" fill="#663a19"/>')+
        (choice && board[i]===2?outline[i<21?'withdrawal':'approach']:'')+
        (start?'':`<text y="-26" font-size="16" font-family="sans-serif" fill="#49250f" text-anchor="middle">${coord(i)}</text>`))).join('')+
      (choice?'<path d="M177 113H193V107L207 120 193 133V127H177Z" fill="#a82110" stroke="#fff9de" stroke-width="2"/>':'');
  }
  return {xy,line,coord,lattice,labels,token,diagram};
}
if(typeof module==='object') module.exports=fanoronaArt(require('./fanorona-rules.js'));
else (() => {
  const G=Fanorona, $=id=>document.getElementById(id), el=id=>$('fn-'+id);
  const {t}=JSON.parse($('cfg').textContent);
  const {xy,line,coord,lattice,labels,token}=fanoronaArt(G);
  const grid=el('grid'), settings=el('settings'), result=el('result'), level=el('level');
  let mode=new URLSearchParams(location.search).get('friend')==='local'?2:0;
  let s,history,from,choice,tip,timer,plan;
  const mine=()=>!s.result && (mode===2 || mode+1===s.turn);
  const count=side=>s.board.filter(v=>v===side).length;
  const ending=()=>s.result<0?t.draw:t.wins[s.result-1];
  function render() {
    const moves=G.moves(s), acting=mine(), last=s.last.at(-1);
    const selected=s.chain?last.to:from;
    $('undo').disabled=!history.length || (!acting && !s.result);
    $('hint').disabled=!acting;
    level.disabled=mode===2;
    el('players').innerHTML=t.names.map((name,i)=>{
      const title=name+(mode===2?'':' · '+(mode===i?t.you:t.cpu));
      return `<strong class="${!s.result && s.turn===i+1?'on':''}">${token(i+1)}${title} <span>${count(i+1)}</span></strong>`;
    }).join('');
    el('stop').hidden=!(s.chain && acting && !choice);
    el('see').hidden=!s.result;
    el('choices').hidden=!choice;
    el('status').textContent=s.result?ending():choice?t.choose:!acting?'':s.chain?t.again:
      from>=0?t.target:moves[0]?.kind==='paika'?t.paika:t.capture;
    for(const m of choice||[]) {
      const button=el(m.kind);
      const d=m.to-m.from, dir=m.kind==='approach'?d:-d;
      const arrow=({1:'→',8:'↙',9:'↓',10:'↘','-1':'←','-8':'↗','-9':'↑','-10':'↖'})[dir];
      const first=dir===8 || dir<0 && dir!==-8;
      button.textContent=first?arrow+' '+t[m.kind]:t[m.kind]+' '+arrow;
      button.style.order=first?0:1;
      button.classList.toggle('fn-tip',tip===m);
    }
    const path=last?[...s.last.map(m=>m.from),last.to]:[];
    const trace=last?`<polyline class="fn-trace" points="${line(path)}"/>`:'';
    grid.innerHTML=`<svg viewBox="0 0 400 240" aria-hidden="true">${lattice}${labels}${trace}</svg>`;
    for(const i of G.points) {
      const b=document.createElement('button'), [x,y]=xy(i), side=s.board[i];
      const threat=choice?.find(m=>m.taken.includes(i));
      const source=acting && !s.chain && moves.some(m=>m.from===i);
      const target=acting && moves.some(m=>m.from===selected && m.to===i);
      b.dataset.i=i;
      b.disabled=choice?!threat && i!==choice[0].to:!source && !target;
      b.setAttribute('aria-label',(threat?t[threat.kind]+' ':'')+(side?t.names[side-1]:t.empty)+' '+coord(i));
      b.style.left=x/4+'%';
      b.style.top=y/2.4+'%';
      b.classList.toggle('fn-visited',path.includes(i) && i!==last?.to);
      b.classList.toggle('fn-last',i===last?.to);
      b.classList.toggle('fn-selected',i===selected);
      b.classList.toggle('fn-target',choice?i===choice[0].to:target);
      b.classList.toggle('fn-hint',!!tip && (tip.from===i || tip.to===i || threat===tip));
      if(side) b.innerHTML=token(side,threat?.kind);
      if(threat) b.classList.add('fn-threat');
      grid.append(b);
    }
  }
  function update() {
    clearTimeout(timer);
    from=-1; choice=tip=null;
    render();
    if(!mine() && !s.result) timer=setTimeout(()=>{
      if(!s.chain || !+level.value) plan=G.choose(s,+level.value);
      move(plan.shift() || null);
    },600);
  }
  function move(m) {
    if(mine() && !s.chain) history.push(s);
    if(mine()) Soli.played();
    s=G.play(s,m);
    if(s.result) Soli.told(mode<2 && s.result===mode+1);
    update();
    if(m && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const [x,y]=xy(m.from), [u,v]=xy(m.to);
      const dx=(x-u)*grid.clientWidth/400, dy=(y-v)*grid.clientHeight/240;
      grid.querySelector('.fn-last svg').animate([{transform:`translate(${dx}px,${dy}px)`},{transform:'none'}],230);
    }
  }
  grid.onclick=e=>{
    const b=e.target.closest('button');
    if(!mine() || !b || b.disabled) return;
    const i=+b.dataset.i;
    tip=null;
    if(choice) {
      const m=choice.find(m=>m.taken.includes(i));
      if(m) move(m);
      else { choice=null; render(); }
    } else if(b.classList.contains('fn-target')) {
      const list=G.moves(s).filter(m=>m.from===(s.chain?s.last.at(-1).to:from) && m.to===i);
      if(list.length===1) move(list[0]);
      else { choice=list; render(); }
    } else { from=from===i?-1:i; render(); }
    if(!e.detail) (grid.querySelector('.fn-threat,.fn-target')||grid.querySelector('button:enabled'))?.focus({preventScroll:true});
  };
  $('hint').onclick=()=>{
    if(!mine()) return;
    const suggestion=G.choose(s,2)[0] || G.moves(s)[0];
    tip=choice?choice.find(m=>m.kind===suggestion.kind)||choice[0]:suggestion;
    const status=el('status').textContent;
    if(!choice) from=tip.from;
    render();
    el('status').textContent=status;
  };
  $('undo').onclick=()=>{ if(history.length) { s=history.pop(); update(); } };
  for(const kind of ['withdrawal','approach']) el(kind).onclick=()=>move(choice.find(m=>m.kind===kind));
  el('stop').onclick=()=>move(null);
  function fresh() {
    Soli.round();
    history=[]; s=G.start(); update();
  }
  $('new').onclick=()=>s.last.length && !s.result?Soli.confirmNew(t,fresh):fresh();
  el('options').onclick=()=>{
    el('mode').value=mode;
    settings.returnValue='';
    settings.showModal();
  };
  settings.onclose=()=>{
    if(settings.returnValue==='apply') { mode=+el('mode').value; fresh(); }
  };
  el('see').onclick=()=>{
    result.querySelector('h2').textContent=ending();
    const [taken,left]=result.querySelectorAll('p');
    const total=kind=>s.last.reduce((sum,m)=>sum+(m.kind===kind?m.taken.length:0),0);
    taken.textContent=t.last+' · '+t.approach+' '+total('approach')+', '+t.withdrawal+' '+total('withdrawal');
    left.textContent=t.left+' · '+t.names[0]+' '+count(1)+', '+t.names[1]+' '+count(2);
    result.showModal();
  };
  result.querySelector('button').onclick=()=>result.close();
  fresh();
})();
