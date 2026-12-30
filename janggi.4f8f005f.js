 
var Janggi = (() => {
  const G=1, A=2, E=3, H=4, R=5, C=6, P=7;
  const PASS=0, from=m=>Math.floor(m/100), to=m=>m%100;
  const points=fn=>Array.from({length:90},(_,i)=>fn(i,i%9,Math.floor(i/9)));
  const at=(x,y)=>x>=0 && x<9 && y>=0 && y<10 ? y*9+x : -1;
  const palace=points((i,x,y)=>x>=3 && x<=5 ? y<=2 ? -1 : y>=7 ? 1 : 0 : 0);
  const cross=[[1,0],[-1,0],[0,1],[0,-1]], diagonal=[[1,1],[1,-1],[-1,1],[-1,-1]];
  const marked=points((i,x,y)=>palace[i] && (i===13 || i===76 || x!==4 && y%7!==1));
  const rays=points((i,x,y)=>{
    const lines=[];
    for (const [dx,dy] of cross.concat(diagonal)) {
      const slant=dx*dy;
      if (slant && !marked[i]) continue;
      const line=[];
      for (let n=1;;n++) {
        const j=at(x+n*dx,y+n*dy);
        if (j<0 || slant && palace[i]!==palace[j]) break;
        line.push(j);
      }
      if (line.length) lines.push(line);
    }
    return lines;
  });
   
  function routes(p,i,x,y) {
    const side=Math.sign(p), type=Math.abs(p), out=[];
    if (type===H || type===E) {
      for (const [dx,dy] of cross) for (const sign of [-1,1]) {
        const a=dx+sign*dy,b=dy+sign*dx;
        const leg=at(x+dx,y+dy), knee=at(x+dx+a,y+dy+b);
        if (type===H && knee>=0) out.push([knee,leg]);
        const end=at(x+dx+2*a,y+dy+2*b);
        if (type===E && end>=0) out.push([end,leg,knee]);
      }
    } else for (const line of rays[i]) {
      const j=line[0];
      if (type===P ? (Math.floor(j/9)-y)*side<=0 : palace[i]===side && palace[j]===side) out.push([j]);
    }
    return out;
  }
  const paths={}, threats=points(()=>[]);
  for (const t of [G,A,E,H,P]) for (const p of [t,-t]) {
    paths[p]=points((i,x,y)=>{
      const list=routes(p,i,x,y);
      for (const [j,a,b] of list) threats[j].push([i,p,a,b]);
      return list;
    });
  }
  function attackers(b,side,all=false) {
    const king=b.indexOf(side), found=[];
    for (const [i,p,a,c] of threats[king]) {
      if (p*side<0 && b[i]===p && !b[a] && !b[c]) {
        found.push(i);
        if (!all) return found;
      }
    }
    for (const line of rays[king]) {
      let screen=false;
      for (const i of line) {
        const p=b[i];
        if (!p) continue;
        if (p===-side*(screen?C:R)) {
          found.push(i);
          if (!all) return found;
        }
        if (screen || Math.abs(p)===C) break;
        screen=true;
      }
    }
    return found;
  }
  const check=(b,side)=>attackers(b,side).length>0;
  function facing(b) {
    const top=b.indexOf(-G), bottom=b.indexOf(G);
    if (top%9!==bottom%9) return false;
    for (let i=top+9;i<bottom;i+=9) if (b[i]) return false;
    return true;
  }
  function candidates(b,side,only) {
    const list=[];
    for (let i=only??0;i<=(only??89);i++) {
      const p=b[i], t=p*side;
      if (t<=0) continue;
      if (t===R || t===C) {
        for (const line of rays[i]) {
          let ready=t===R;
          for (const j of line) {
            const q=b[j]*side;
            if (t===C && Math.abs(q)===C) break;
            if (!ready) {
              if (q) ready=true;
            } else {
              if (q<=0 && q!==-G) list.push(i*100+j);
              if (q) break;
            }
          }
        }
      } else for (const [j,a,c] of paths[p][i]) {
        const q=b[j]*side;
        if (!b[a] && !b[c] && q<=0 && q!==-G) list.push(i*100+j);
      }
    }
    return list;
  }
  function moved(b,m) {
    if (m===PASS) return b;
    const next=b.slice();
    next[to(m)]=b[from(m)];
    next[from(m)]=0;
    return next;
  }
  function legal(b,side,only) {
    const open=facing(b);
    const list=candidates(b,side,only).filter(m=>{
      const next=moved(b,m);
      return (!open || !facing(next)) && !check(next,side);
    });
    if (only==null && !check(b,side)) list.push(PASS);
    return list;
  }
  const key=(b,side)=>String.fromCharCode(side+8,...b.map(p=>p+8));
  function position(b,turn=1) {
    return {b,turn,last:null,history:[key(b,turn)],result:null};
  }
  function start(cho=0,han=0) {
    const b=Array(90).fill(0);
    for (const side of [1,-1]) {
      const home=i=>side===1?81+i%9-9*Math.floor(i/9):i;
      const mask=side===1?cho:han;
      const row=[R,H,E,A,0,A,E,H,R];
      if (mask&1) [row[1],row[2]]=[E,H];
      if (mask&2) [row[6],row[7]]=[H,E];
      row.forEach((p,i)=>{ if (p) b[home(i)]=p*side; });
      b[home(13)]=side;
      for (const i of [19,25]) b[home(i)]=side*C;
      for (const i of [27,29,31,33,35]) b[home(i)]=side*P;
    }
    return position(b);
  }
   
  const wing=m=>Number.isInteger(m) && m>=-4 && m<0 ? m>=-2 ? 1 : -1 : 0;
  function play(s,m) {
    if (s.result || !Number.isInteger(m)) return false;
    if (wing(m)) {
      if (s.last!==null) return false;
      const i=(wing(m)>0?81:0)+(m%2?1:6);
      [s.b[i],s.b[i+1]]=[s.b[i+1],s.b[i]];
      s.history[0]=key(s.b,s.turn);
      return true;
    }
    if (m<0 || m>8989 || !legal(s.b,s.turn).includes(m)) return false;
    const why=m===PASS && (facing(s.b)?'accepted':s.last===PASS?'passes':null);
    s.escaped=check(s.b,s.turn);
    s.b=moved(s.b,m);
    s.turn=-s.turn;
    s.last=m;
    const id=key(s.b,s.turn);
    s.history.push(id);
    if (check(s.b,s.turn) && !legal(s.b,s.turn).length) s.result={winner:-s.turn,why:'mate'};
    else if (why || s.history.filter(x=>x===id).length>=3) s.result={winner:0,why:why||'repeat'};
    return true;
  }

  const value=[0,0,32,38,53,130,72,21], mate=100000;
  function score(b,side) {
    let v=0;
    for (let i=0;i<90;i++) {
      const p=b[i];
      if (!p) continue;
      const y=Math.floor(i/9),t=Math.abs(p);
      const bonus=t===P ? (p>0?9-y:y)*2 : t===H || t===E ? 4-Math.abs(i%9-4) : 0;
      v+=Math.sign(p)*(value[t]+bonus);
    }
    return v*side;
  }
  function choose(s,level,random=Math.random) {
    if (s.result) return null;
    const choices=legal(s.b,s.turn);
    const worth=(b,m)=>m===PASS?-1:value[Math.abs(b[to(m)])];
    if (level===1) {
      const best=Math.max(...choices.map(m=>worth(s.b,m)));
      const good=choices.filter(m=>worth(s.b,m)===best);
      return good[Math.floor(random()*good.length)];
    }
    const seen=new Map();
    for (const id of s.history) seen.set(id,(seen.get(id)||0)+1);
     
    function search(b,side,last,depth,alpha,beta,root=false) {
      const moves=root?choices:legal(b,side);
      if (!moves.length) return -mate-depth;
      moves.sort((a,c)=>worth(b,c)-worth(b,a));
      let best=-Infinity, pick;
      for (const m of moves) {
        const next=moved(b,m);
        const id=key(next,-side), count=seen.get(id)||0;
        let v;
        if (m===PASS && (last===PASS || facing(b)) || count>=2) v=0;
        else if (depth>1) {
          seen.set(id,count+1);
          v=-search(next,-side,m,depth-1,-beta,-alpha);
          seen.set(id,count);
        } else {
          const danger=check(next,-side);
          v=danger && !legal(next,-side).length ? mate : score(next,side)+(danger?6:0);
        }
        if (v>best) { best=v; pick=m; }
        alpha=Math.max(alpha,best);
        if (alpha>=beta) break;
      }
      return root?pick:best;
    }
    return search(s.b,s.turn,s.last,level===2?2:3,-Infinity,Infinity,true);
  }
  return {start,position,from,to,wing,check,attackers,facing,legal,play,choose,PASS};
})();
if (typeof module!=='undefined') module.exports=Janggi;
(() => {
  const $=id=>document.getElementById(id), T=JSON.parse($('cfg').textContent).t, C=Janggi;
  const board=$('board'), level=$('opt'), key='solicards-janggi-'+Soli.edition;
  function read(k,d) { try { return JSON.parse(Soli.store.getItem(k))??d; } catch { return d; } }
  function save(k,v) { try { Soli.store.setItem(k,JSON.stringify(v)); } catch {} }
  let s=read(key,null)||C.start(), selected=-1, hint=null, timer, ended=false;
  Soli.round?.(s.last!==null);
  level.value=read(key+'-level',2);
  level.onchange=()=>save(key+'-level',+level.value);
  const sideName=p=>p>0?T.cho:T.han;
  const pieceName=p=>T.pieces[p===-7?7:Math.abs(p)-1];
  const face=()=>Friends.active?Friends.facing():1;
  const view=i=>face()>0?i:89-i;
  const mine=()=>!ended && !s.result && (Friends.active?Friends.mine:s.turn===1);
  const point=i=>(i%9+1)+'·'+(10-Math.floor(i/9));
  function piece(p) {
    const t=Math.abs(p), size=t===1?'general':t===2 || t===7?'small':'';
    return '<span class="jg-piece '+size+(p<0?' han':'')+'" aria-hidden="true"><span>'+T.letters[+(p<0)][t-1]+'</span></span>';
  }
  function lines() {
    let path='M5 5h80v90H5z M35 5l20 20m0 -20L35 25 M35 75l20 20m0 -20L35 95';
    for (let x=15;x<85;x+=10) path+='M'+x+' 5v90';
    for (let y=15;y<95;y+=10) path+='M5 '+y+'h80';
    for (const y of [25,35,65,75]) for (const x of (y===25 || y===75?[15,75]:[5,25,45,65,85]))
      for (const dx of [-1,1]) for (const dy of [-1,1]) if (x+dx>4 && x+dx<86)
        path+='M'+(x+2*dx)+' '+(y+.7*dy)+'h'+(-1.3*dx)+'v'+(1.3*dy);
    return '<svg viewBox="0 0 90 100" aria-hidden="true"><rect x="4" y="4" width="82" height="92" stroke-width=".45"/><path d="'+path+'"/><g></g></svg>';
  }
  board.parentElement.classList.add('jg-shell');
  board.innerHTML='<div class="jg-edge"></div><div class="jg-wood">'+lines()+'</div><div class="jg-edge"></div>';
  const wood=board.children[1], routes=wood.querySelector('g');
  const cells=Array.from({length:90},()=>wood.appendChild(document.createElement('button')));
  Soli.gridKeys(wood,cells,9);
  const initial=C.start().b;
  function captured(side) {
    const left=s.b.slice(), taken=[];
    for (const p of initial) if (p*side<0) {
      const i=left.indexOf(p);
      if (i<0) taken.push(piece(p)); else left[i]=0;
    }
    return '<span class="jg-taken" aria-hidden="true">'+taken.join('')+'</span>';
  }
  function edge(el,side,danger,open,pass) {
    const turn=s.turn===side, active=turn && !ended && !s.result;
    const label=sideName(side);
    let note='';
    if (s.result) {
      if (s.result.winner) note=turn?T.mate:T.winSide;
      else if (s.result.why==='accepted') note=turn?T.draw:T.accepted;
      else note=turn?T[s.result.why]:T.draw;
    } else if (active && danger) note=T.check;
    else if (active && open) note=T.facing;
    else if (!turn && s.last===C.PASS) note=T.passed;
    else if (!turn && s.escaped) note=T.escape;
    const title=label+(note?' · '+note:Friends.active?'':' · '+(side>0?T.you:T.cpu));
    const swap=s.last===null && !ended && (!Friends.active || Friends.local || Friends.me()===side && Friends.started);
    function button(right) {
      const m=(side>0?-1:-3)-Number(face()>0?right:!right);
      const n=(side===face()?81:0)+(right?6:1);
      const name=label+' '+(right?T.rightWing:T.leftWing)+' '+T.swap;
      return '<button data-wing="'+m+'" title="'+name+'" aria-label="'+name+'">'+
        pieceName(s.b[view(n)])+' ⇄ '+pieceName(s.b[view(n+1)])+'</button>';
    }
    el.classList.toggle('jg-on',active);
    el.setAttribute('aria-live','polite');
    el.innerHTML=(swap?button(false):captured(side))+'<b>'+title+'</b>'+
      (active && pass?'<button data-pass class="'+(hint===0?'jg-hint':'')+'">'+(open?T.accept:T.pass)+'</button>':'')+
      (swap?button(true):'');
  }
  function trace(a,b,kind) {
    const xy=i=>[view(i)%9*10+5,Math.floor(view(i)/9)*10+5];
    const steps=[a];
    const dx=b%9-a%9,dy=Math.floor(b/9)-Math.floor(a/9);
    if ([3,4].includes(Math.abs(s.b[a]))) steps.push(a+(Math.abs(dx)>Math.abs(dy)?Math.sign(dx):9*Math.sign(dy)));
    steps.push(b);
    return '<polyline class="'+kind+'" points="'+steps.map(i=>xy(i).join(',')).join(' ')+'"/>';
  }
  function render() {
    const can=mine(), king=s.b.indexOf(s.turn), attacks=C.attackers(s.b,s.turn,true);
    const danger=attacks.length>0, open=C.facing(s.b), done=ended || !!s.result;
    const moves=can?C.legal(s.b,s.turn):[];
    const targets=moves.filter(m=>m && (hint===null || hint===m) && C.from(m)===selected).map(C.to);
    const replies=danger && can && selected<0?moves:[];
    board.dataset.turn=done?'end':can?'me':'other';
    board.dataset.jgPly=s.history.length-1;
    $('hint').disabled=!can;
    Computer.free(!Friends.active && (can || done),!Friends.active && can);
    const paths=attacks.map(i=>trace(i,king,'jg-danger'));
    if (open) paths.push(trace(s.b.indexOf(1),s.b.indexOf(-1),'jg-open'));
    for (const m of replies) paths.push(trace(C.from(m),C.to(m),'jg-reply'));
    if (Math.abs(s.b[selected])===6) for (const i of targets) paths.push(trace(selected,i,'jg-jump'));
    routes.innerHTML=paths.join('');
    for (let n=0;n<90;n++) {
      const cell=cells[n],i=view(n),p=s.b[i];
      const last=s.last>0 && (i===C.from(s.last) || i===C.to(s.last));
      const target=targets.includes(i) || replies.some(m=>C.to(m)===i);
      cell.dataset.i=i;
      cell.setAttribute('aria-label',(p?sideName(p)+' '+pieceName(p)+' ':'')+point(i));
      cell.title=p?sideName(p)+' '+pieceName(p):'';
      cell.className=[last?'jg-last':'',i===selected?'jg-chosen':'',target?'jg-target':'',
        hint>0 && C.to(hint)===i?'jg-hint':'',danger && i===king?'jg-checked':'',
        attacks.includes(i)?'jg-attacker':'',open && Math.abs(p)===1?'jg-facing':''].join(' ');
      cell.innerHTML=p?piece(p):'';
    }
    edge(board.firstElementChild,-face(),danger,open,moves.includes(0));
    edge(board.lastElementChild,face(),danger,open,moves.includes(0));
  }
  function update() {
    clearTimeout(timer);
    selected=-1; hint=null;
    if (s.result) Soli.told?.(s.result.winner===1);
    save(key,s);
    render();
    if (!s.result && s.turn<0) timer=Computer.schedule(()=>{
      C.play(s,C.choose(s,+level.value));
      update();
    },600);
  }
  function play(m) {
    if (Friends.play(m)) return;
    if (C.play(s,m)) {
      if (!C.wing(m)) Soli.played();
      update();
    }
  }
  board.onclick=e=>{
    const button=e.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-wing')) return play(+button.dataset.wing);
    if (!mine()) return;
    if (button.hasAttribute('data-pass')) return play(0);
    const i=+button.dataset.i;
    if (s.b[i]*s.turn>0) {
      selected=selected===i && hint===null?-1:i;
      hint=null;
      render();
    } else if (selected>=0 && button.classList.contains('jg-target')) play(selected*100+i);
  };
  $('hint').onclick=()=>{
    if (!mine()) return;
    hint=C.choose(s,3);
    selected=hint?C.from(hint):-1;
    render();
  };
  function fresh() {
    Soli.round?.();
    Computer.reset(); Computer.forget(); s=C.start(); update();
  }
  $('new').onclick=()=>s.last!==null && !s.result?Soli.confirmNew(T,fresh):fresh();
  const sty=$('sty'), look=read('solicards-look',{table:'green'});
  const paint=()=>{ document.documentElement.dataset.table=look.table; };
  sty.innerHTML='<div>'+['green','blue','wine','night'].map(v=>
    '<button class="sw sw-table" data-v="'+v+'" aria-label="'+T.styles[v]+'"></button>').join('')+'</div>';
  sty.onclick=e=>{
    if (e.target===sty) sty.close();
    if (e.target.dataset.v) { look.table=e.target.dataset.v; save('solicards-look',look); paint(); }
  };
  $('style').onclick=()=>sty.showModal();
  paint();
  Computer.undo(()=>s,was=>{ s=was; update(); });
  Friends.mount(C,{},(state,r)=>{
    clearTimeout(timer);
    s=state; ended=r.end!=null; selected=-1; hint=null;
    render();
  },(_,m)=>C.wing(m)?'':m===0?T.pass:point(C.from(m))+' → '+point(C.to(m)),[T.cho,T.han]);
  Friends.solo(()=>update(),()=>render());
})();
