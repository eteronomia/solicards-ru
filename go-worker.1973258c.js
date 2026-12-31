 
 
const GoRules = (() => {
  const PASS = -1, ACCEPT = -2, RESUME = -3, KOMI = 5.5;
  const grids = new Map();
  function grid(n) {
    if (!grids.has(n)) grids.set(n, Array.from({length:n*n}, (_,i) =>
      [i-n, i+n, i%n ? i-1 : -1, i%n<n-1 ? i+1 : -1].filter(j => j>=0 && j<n*n)));
    return grids.get(n);
  }
   
  const key = (b,turn) => String.fromCharCode(turn,...b);
  function start(n=9) {
    if (![9,13,19].includes(n)) throw Error('Go size');
    const b = Array(n*n).fill(0);
    return {n,b,turn:1,phase:'play',history:[key(b,1)],ply:0,last:null,
      prisoners:[0,0,0],passStones:[0,0,0],passes:0,marks:[],accepted:0};
  }
  function group(b,adj,i) {
    const stones = [i], libs = [], seen = new Uint8Array(b.length);
    seen[i] = 1;
    for (const p of stones) for (const j of adj[p]) {
      if (seen[j]) continue;
      seen[j] = 1;
      if (b[j] === b[i]) stones.push(j);
      else if (!b[j]) libs.push(j);
    }
    return {stones,libs};
  }
   
  function trial(s,i) {
    if (!Number.isInteger(i) || s.b[i]!==0) return {error:'occupied'};
    const {turn,n}=s, adj=grid(n), b=s.b.slice();
    b[i]=turn;
    let taken=0;
    for (const j of adj[i]) if (b[j]===3-turn) {
      const g=group(b,adj,j);
      if (!g.libs.length) for (const p of g.stones) { b[p]=0; taken++; }
    }
    if (!taken && !adj[i].some(j=>!b[j]) && !group(b,adj,i).libs.length) return {error:'suicide'};
    const id=key(b,3-turn);
    if (s.history.includes(id)) return {error:'ko'};
    return {b,id,taken};
  }
  function area(b) {
    const adj=grid(Math.sqrt(b.length)), owner=b.slice(), seen=new Uint8Array(b.length);
    const stones=[0,0,0], territory=[0,0,0];
    for (let i=0;i<b.length;i++) {
      if (b[i]) { stones[b[i]]++; continue; }
      if (seen[i]) continue;
      const region=[i];
      seen[i]=1;
      let edge=0;
      for (const p of region) for (const j of adj[p]) {
        if (b[j]) edge|=b[j];
        else if (!seen[j]) { seen[j]=1; region.push(j); }
      }
      const color=edge===3 ? 0 : edge;
      territory[color]+=region.length;
      for (const j of region) owner[j]=color;
    }
    const total=[0,stones[1]+territory[1],stones[2]+territory[2]+KOMI];
    return {owner,stones,territory,total,winner:total[1]>total[2]?1:2};
  }
  function pass(s) {
    s.ply++; s.passes++;
    s.lastPass=s.turn;
    s.turn=3-s.turn;
    s.passStones[s.turn]++;
    s.history.push(key(s.b,s.turn));
  }
  function settle(s) {
    s.turn=3-s.lastPass;
    if (s.turn===2) pass(s);
    for (const i of s.marks) {
      s.prisoners[3-s.b[i]]++;
      s.b[i]=0;
    }
    s.phase='end';
    s.score=area(s.b);
    s.winner=s.score.winner;
  }
  function play(s,m) {
    if (s.phase==='end' || !Number.isInteger(m)) return false;
    if (s.phase==='mark') {
      if (m===RESUME) {
        s.phase='play'; s.turn=3-s.lastPass; s.marks=[]; s.accepted=0;
      } else if (m===ACCEPT) {
        if (s.accepted) settle(s);
        else { s.accepted=s.turn; s.turn=3-s.turn; }
      } else if (s.b[m]) {
        const {stones}=group(s.b,grid(s.n),m);
        s.marks=s.marks.includes(m)?s.marks.filter(i=>!stones.includes(i)):s.marks.concat(stones);
        s.accepted=0;
      } else return false;
    } else if (m===PASS) {
      pass(s);
      if (s.passes===2) s.phase='mark';
      if (s.passes===4) settle(s);
    } else {
      const t=trial(s,m);
      if (t.error) return false;
      s.b=t.b; s.history.push(t.id); s.ply++; s.last=m;
      s.prisoners[s.turn]+=t.taken;
      s.turn=3-s.turn; s.passes=0;
    }
    return true;
  }
  function coord(n,i) { return 'ABCDEFGHJKLMNOPQRST'[i%n]+(n-Math.floor(i/n)); }
   
   
  function daily(day) {
    let seed=Number(String(day).replace(/\D/g,'')) || 1;
    const pick=n=>Math.floor(((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)*n);
    const adj=grid(9);
    for (;;) {
      const s=start(), b=s.b, target=pick(81);
      b[target]=2;
      for (let k=1+pick(4);k;k--) {
        const {libs}=group(b,adj,target);
        b[libs[pick(libs.length)]]=2;
      }
      const {stones,libs}=group(b,adj,target);
      libs.splice(pick(libs.length),1);
      for (const j of libs) b[j]=1;
      for (let k=0;k<14;k++) {
        const i=pick(81);
        if (!b[i] && !adj[i].some(j=>stones.includes(j))) b[i]=1+pick(2);
      }
      if (b.some((p,i)=>p && !group(b,adj,i).libs.length)) continue;
      s.history=[key(b,1)]; s.target=stones;
      return s;
    }
  }
   
   
  const corners=[
    {view:0,turn:1,save:true,rows:[
      '...XO O',
      'XXXXOOO',
      '.OOOO O',
      'OO  OOO',
      ' O',
      'OO'
    ]},
    {view:3,turn:2,save:false,rows:[
      'XX.XXXO O',
      'OOOX.XOOO',
      'O OXXXO O',
      'OOOX.XOOO',
      '  OXXXO',
      '  OO.OO',
      '   OOO '
    ]},
    {view:0,turn:1,save:false,cut:2,falseEye:0,rows:[
      '.X.XXXO O',
      'XOOX.XOOO',
      '.OOXXXO O',
      'OOOX.XOOO',
      ' OOXXXO',
      'OOOOOOO'
    ]},
    {view:6,turn:2,save:true,rows:[
      'X..XXXO O',
      'O.XX.XOOO',
      'OOX.XXO O',
      ' OXXXXOOO',
      'OOOOOOO'
    ]},
    {view:5,turn:2,save:false,rows:[
      'XX.XXXO O',
      '..OX.XOOO',
      '.OOXXXO O',
      'OOOX.XOOO',
      ' OOXXXO',
      'OOOOOOO'
    ]},
    {view:2,turn:1,save:true,rows:[
      'X..XXXO O',
      'O..X.XOOO',
      'OOXXXXO_O',
      ' OX.XXOOO',
      'OOXXXXO',
      ' OOOOOO'
    ]}
  ];
  function corner(index,transform=corners[index].view) {
    const {turn,save,rows,cut,falseEye}=corners[index], startPos=start(), local=[];
    const stone=save?turn:3-turn, adj=grid(9);
    function map(i) {
      if (i==null) return;
      let x=i%9,y=i/9|0;
      if (transform&1) [x,y]=[y,x];
      return (transform&2?8-x:x)+9*(transform&4?8-y:y);
    }
    let anchor;
    rows.forEach((row,y)=>[...row].forEach((v,x)=>{
      const i=map(9*y+x);
      if (v==='X') anchor?? (anchor =i);
      if (v==='X' || v==='.') local.push(i);
      startPos.b[i]=v==='X'?stone:v==='O'?3-stone:0;
    }));
    startPos.turn=turn;
    startPos.history=[key(startPos.b,turn)];
     
     
    function inspect(s) {
      if (s.b[anchor]!==stone) return {stones:[],eyes:[],winner:3-stone};
      const {stones,libs}=group(s.b,adj,anchor);
      const eyes=libs.filter(i=>adj[i].every(j=>stones.includes(j)));
      return {stones,eyes,winner:eyes.length>=2?stone:0};
    }
    function after(s,m) {
      const t={...s,history:s.history.slice(),prisoners:s.prisoners.slice(),passStones:s.passStones.slice()};
      if (play(t,m)) return t;
    }
     
     
    function prove(s,who,left) {
      const {winner,stones}=inspect(s);
      if (winner) return winner===who?{depth:0}:null;
      const proving=s.turn===who;
      if (left<(proving?1:2)) return null;
      const choices=local.filter(i=>!s.b[i]);
      if (!proving) {
        choices.push(PASS);
         
        const rank=i=>i===PASS?1:adj[i].some(j=>stones.includes(j))?0:2;
        choices.sort((a,b)=>rank(a)-rank(b));
      }
      const replies=[];
      let best;
      for (const move of choices) {
        const t=after(s,move);
        if (!t) continue;
        const child=prove(t,who,left-1);
        if (!child) {
          if (!proving) return null;
          continue;
        }
        const edge={move,child,depth:child.depth+1};
        if (proving) return edge;
        replies.push(edge);
        if (!best || edge.depth>best.depth) best=edge;
      }
      return best?{...best,replies}:null;
    }
     
     
    function solve(s) {
      for (let depth=0;depth<=12;depth++) {
        const who=depth%2?s.turn:3-s.turn;
        const proof=prove(s,who,depth);
        if (proof) return {...proof,winner:who};
      }
      throw Error('Unresolved corner');
    }
    return {start:startPos,turn,stone,save,anchor,local,cut:map(cut),falseEye:map(falseEye),inspect,after,solve};
  }
  return {corner,cornerCount:corners.length,start,grid,group,key,trial,play,area,daily,coord,PASS,ACCEPT,RESUME,KOMI};
})();
if (typeof module!=='undefined') module.exports=GoRules;
 
 
const GoAI = (() => {
  const G=typeof GoRules==='undefined'?require('./go-rules.js'):GoRules;
  function chains(s) {
    const adj=G.grid(s.n), at=[], groups=[];
    for (let i=0;i<s.b.length;i++) if (s.b[i] && !at[i]) {
      const g=G.group(s.b,adj,i);
      groups.push(g);
      for (const j of g.stones) at[j]=g;
    }
    return {adj,at,groups};
  }
  function next(s,i) {
    const t=G.trial(s,i);
    if (!t.error) return {n:s.n,b:t.b,turn:3-s.turn,last:i,ply:s.ply+1,history:s.history.concat(t.id)};
  }
   
   
  function ladder(s,target,attacker,depth,budget) {
    if (!s.b[target]) return true;
    if (!depth || --budget.left<0) return false;
    const adj=G.grid(s.n), {libs,stones}=G.group(s.b,adj,target), chasing=s.turn===attacker;
    if (libs.length>2 || (!chasing && libs.length>1)) return false;
    if (!chasing) for (const i of stones) for (const j of adj[i]) if (s.b[j]===attacker) {
      const line=G.group(s.b,adj,j);
      if (line.libs.length===1 && !libs.includes(line.libs[0])) libs.push(line.libs[0]);
    }
    for (const i of libs) {
      const child=next(s,i);
      if (child && ladder(child,target,attacker,depth-1,budget)===chasing) return chasing;
    }
    return !chasing;
  }
   
   
   
  function eye(s,g,{adj,at}) {
    const {b}=s, color=b[g.stones[0]], space=g.libs.slice();
    if (!space.length || space.length>6 || g.stones.length<3) return;
    let inside;
    for (const i of space) for (const j of adj[i]) {
      if (at[j]===g || space.includes(j)) continue;
      if (b[j]) {
        if (b[j]===color || inside!=null || at[j].stones.length!==1) return;
        inside=j;
      }
      if (space.push(j)>6) return;
    }
    for (const i of g.stones) for (const j of adj[i]) {
      if (b[j] && b[j]!==color && j!==inside && at[j].libs.length<2) return;
    }
     
     
    const connected=[space[0]];
    for (const i of connected) for (const j of adj[i])
      if (space.includes(j) && !connected.includes(j)) connected.push(j);
    if (connected.length!==space.length) return;
    const degree=space.map(i=>adj[i].filter(j=>space.includes(j)).length);
    const shape=degree.slice().sort().join('');
    if (inside==null && (shape==='11' || shape==='2222')) return {dead:true};
    if (!['112','1113','12223','11114','112224'].includes(shape)) return;
    const vital=space[degree.indexOf(Math.max(...degree))];
    if (inside==null) return {vital};
    if (inside===vital) return {dead:true};
  }

  function urgent(s) {
    const tree=chains(s);
    let best=0, move;
    for (const g of tree.groups) {
      if (g.stones.length<=best || g.libs.length>6) continue;
      const shape=eye(s,g,tree);
      if (shape?.vital!=null && next(s,shape.vital)) {
        best=g.stones.length;
        move=shape.vital;
      }
    }
    return move;
  }

  function choices(s,level,rand,root) {
    const {adj,at}=chains(s), {b,n,turn:p}=s, moves=[];
    const owners=s.ply>1 && (b.includes(p) || s.ply>n) ? G.area(b).owner : null;
    for (let i=0;i<b.length;i++) if (!b[i]) {
      let air=0, friend=0, enemy=0, save=0, take=0, attack=0, help=0, target=-1;
      const used=[];
      for (const j of adj[i]) {
        if (!b[j]) { air++; continue; }
        const g=at[j];
        if (used.includes(g)) continue;
        used.push(g);
        const size=g.stones.length;
        if (b[j]===p) {
          friend++;
          if (g.libs.length===1) save+=size;
          else if (g.libs.length===2) help+=size;
        } else {
          enemy++;
          if (g.libs.length===1) take+=size;
          else if (g.libs.length===2) { attack+=size; target=j; }
        }
      }
      if (!take && !save && (owners?.[i] || !air && !enemy)) continue;
      if (!take && air<2 && !friend) continue;
      if (s.ply>b.length*1.55 && !take && !save || s.ply>b.length*2) continue;
      const x=i%n, y=i/n|0, edge=Math.min(x,y,n-1-x,n-1-y);
      const near=s.last!=null && adj[i].includes(s.last);
      let value;
      if (level===1) value=rand()*11+(near?3:0)+take*8;
      else if (level===2) value=rand()*11+take*17+save*12+attack*2;
      else {
        value=take*22+save*16+help*2+attack*3+Math.min(3,edge)*.6+friend+enemy*1.2;
        if (level===3) value+=rand()*12;
        else if (level===4) value+=rand()*8;
        else {
           
           
          let diagonal=0;
          for (const j of adj[i]) if (!b[j]) for (const k of adj[j]) if (b[k]===p) diagonal++;
          value+=Math.min(diagonal,2)*1.3+air*.7+(enemy>1?3:0)+(friend>1?3:0)
            -(edge===0?4:edge===1?1.5:0)+(edge===2||edge===3?1:0)+rand()*.45;
        }
      }
      if (root && level>=4 && target>=0 && !take && !save && air+friend>=2) {
        const child=next(s,i);
        if (child && ladder(child,target,p,2*n,{left:40})) value+=attack*10;
      }
      moves.push({i,value,take});
    }
    moves.sort((a,b)=>b.value-a.value);
    return moves;
  }
  function evaluate(s) {
    const {adj,groups}=chains(s), {b,turn}=s;
    let v=0;
    for (const {stones,libs} of groups) {
      const mine=b[stones[0]]===turn;
      const worth=libs.length===1?(mine?.22:-.92):libs.length===2?.7:1;
      v+=(mine?1:-1)*stones.length*worth;
    }
    for (let i=0;i<b.length;i++) if (!b[i]) {
      let influence=0;
      for (const j of adj[i]) {
        if (b[j]) influence+=b[j]===turn?4:-4;
        else for (const k of adj[j]) if (b[k]) influence+=b[k]===turn?1:-1;
      }
      v+=influence/(4+Math.abs(influence));
    }
    return v;
  }
  function search(s,depth,alpha,beta,level,rand,root=false) {
    if (!depth) return evaluate(s);
    let best=-Infinity, move=G.PASS, width=root?6:depth===2?3:2;
    const adj=G.grid(s.n);
    for (const m of choices(s,level,rand,root)) {
      const child=next(s,m.i);
      if (!child) continue;
      const own=G.group(child.b,adj,m.i);
      if (!m.take && own.libs.length===1) continue;
      if (level!==5) return m.i;
      const bonus=Math.min(15,m.value)*.025;
      const v=bonus-search(child,depth-1,bonus-beta,bonus-alpha,level,rand);
      if (v>best) { best=v; move=m.i; }
      alpha=Math.max(alpha,best);
      if (alpha>=beta || !--width) break;
    }
    if (root) return move;
    return best===-Infinity?evaluate(s):best;
  }
  function choose(s,level,rand=Math.random) {
    if (s.phase==='mark') {
       
       
      const tree=chains(s);
      for (const g of tree.groups) {
        const i=g.stones[0], marked=s.marks.includes(i), enemy=3-s.b[i];
        const dead=eye(s,g,tree)?.dead || g.libs.length===1 && ladder({...s,turn:3-enemy},i,enemy,2*s.n,{left:100});
        if (dead!==marked) return s.accepted || marked ? G.RESUME : i;
      }
      return G.ACCEPT;
    }
     
     
    if (s.passes>=2) {
      const tree=chains(s);
      for (const g of tree.groups) {
        if (s.b[g.stones[0]]===s.turn || !eye(s,g,tree)?.dead) continue;
        for (const i of g.libs) if (next(s,i)) return i;
      }
    }
    if (level===5) {
      const vital=urgent(s);
      if (vital!=null) return vital;
    }
    return search(s,3,-Infinity,Infinity,level,rand,true);
  }
  return {choose,ladder};
})();
if (typeof module!=='undefined') module.exports=GoAI;
self.onmessage=({data:{position,level}})=>self.postMessage(GoAI.choose(position,level));
