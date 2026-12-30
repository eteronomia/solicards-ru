 
var Xiangqi = (() => {
  const K=1, A=2, E=3, H=4, R=5, C=6, P=7, abs = Math.abs;
  const from = m => Math.floor(m/100), to = m => m%100;
  const range = n => Array.from({length:n}, (_,i) => i);
  const cross = [[1,0],[-1,0],[0,1],[0,-1]], diag = [[1,1],[1,-1],[-1,1],[-1,-1]];
  const rays = [], steps = [], horses = [], value = [], base = [0,10000,205,220,425,950,465,95];
   
  for (const i of range(90)) {
    const x = i%9, y = Math.floor(i/9);
    const at = (a,b) => x+a<0 || x+a>8 || y+b<0 || y+b>9 ? -1 : i+a+9*b;
    rays[i] = cross.map(([a,b]) => {
      const r = [];
      for (let j=1; at(j*a,j*b)>=0; j++) r.push(at(j*a,j*b));
      return r;
    });
    horses[i] = [];
    steps[i] = []; value[i] = [];
    for (const s of [1,-1]) {
      const rank = s>0 ? 9-y : y, mid = 4-abs(x-4);
      const points = [0,0,0,0,mid*6 + Math.min(rank,5)*7,mid*2 + Math.min(rank,6)*4,mid*4,
        mid*4 + (rank<5 ? 7*(rank-3) : rank===9 ? 45 : 85 + mid*10 + (rank-5)*12)];
      for (let p=1;p<=7;p++) {
        steps[i][7+p*s] = [];
        value[i][7+p*s] = s*(base[p]+points[p]);
      }
      value[i][7] = 0;
      const add = (p,a,b,block=-1) => {
        const j = at(a,b);
        if (j>=0) steps[i][7+p*s].push([j,block]);
      };
      for (const [a,b] of cross) {
        if (abs(x+a-4)<=1 && rank-b*s<=2) add(K,a,b);
        for (const d of [-1,1]) add(H,2*a+b*d,2*b+a*d,at(a,b));
      }
      for (const [a,b] of diag) {
        if (abs(x+a-4)<=1 && rank-b*s<=2) add(A,a,b);
        if (rank-2*b*s<=4) add(E,2*a,2*b,at(a,b));
      }
      add(P,0,-s);
      if (rank>=5) { add(P,1,0); add(P,-1,0); }
    }
  }
  for (const i of range(90)) for (const [j,k] of steps[i][7+H]) horses[j].push([i,k]);

   
  function check(b,s,k=b.indexOf(s)) {
    if (b[k-9*s]===-s*P || b[k-1]===-s*P || b[k+1]===-s*P) return true;
    for (const [i,leg] of horses[k]) if (b[i]===-s*H && !b[leg]) return true;
    for (const ray of rays[k]) {
      let screen = false;
      for (const j of ray) if (b[j]) {
        const p = -s*b[j];
        if (screen) { if (p===C) return true; break; }
        if (p===R || p===K) return true;
        screen = true;
      }
    }
    return false;
  }
  function moves(b,s,captures=false) {
    const list = [];
    for (let i=0;i<90;i++) {
      const p = b[i]*s;
      if (p<=0) continue;
      if (p===R || p===C) {
        for (const ray of rays[i]) {
          let screen = false;
          for (const j of ray) {
            if (!b[j]) { if (!screen && !captures) list.push(i*100+j); continue; }
            if (p===C && !screen) { screen = true; continue; }
            if (s*b[j]<0) list.push(i*100+j);
            break;
          }
        }
      } else for (const [j,leg] of steps[i][7+b[i]])
        if (!b[leg] && (captures ? s*b[j]<0 : s*b[j]<=0)) list.push(i*100+j);
    }
    return list;
  }
  function legal(b,s) {
    const k = b.indexOf(s);
    return moves(b,s).filter(m => {
      const i=from(m), j=to(m), old=b[j];
      b[j]=b[i]; b[i]=0;
      const ok = !check(b,s,i===k ? j : k);
      b[i]=b[j]; b[j]=old;
      return ok;
    });
  }
  const key = (b,s) => String.fromCharCode(s,...b.map(p => p+7));
  function position(b,turn=1) {
    return { b,turn,last:null,history:[key(b,turn)],checks:[0],line:[],result:null };
  }
  function start() {
    const b = Array(90).fill(0);
    for (const s of [1,-1]) {
      const put = (i,p) => b[s>0 ? 89-i : i] = s*p;
      [R,H,E,A,K,A,E,H,R].forEach((p,i) => put(i,p));
      put(19,C); put(25,C);
      for (let i=27;i<=35;i+=2) put(i,P);
    }
    return position(b);
  }
   
  function repetition(S,id,gives) {
    const hi = S.history.lastIndexOf(id);
    if (hi<=0) return null;
    const lo = S.history.lastIndexOf(id,hi-1);
    if (lo<0) return null;
    let us = gives, them = true;
    for (let i=S.checks.length-1;i>lo;i-=2) {
      if (!S.checks[i]) them=false;
      if (i-1>lo && !S.checks[i-1]) us=false;
    }
    return us===them ? {winner:0,why:'repeat'} : {winner:us ? -S.turn : S.turn,why:'perpetual'};
  }
  function play(S,m) {
    const {b,turn:s} = S, i=from(m), j=to(m);
    if (S.result || !legal(b,s).includes(m)) return false;
    if (b[j]) { S.history=[]; S.checks=[]; }
    b[j]=b[i]; b[i]=0; S.last=m;
    if (S.line.length<6) S.line.push(m);
    const gives = check(b,-s), id = key(b,-s);
    if (!legal(b,-s).length) S.result = {winner:s,why:gives?'mate':'stale'};
    else if (!b.some(p => abs(p)>=H)) S.result={winner:0,why:'bare'};
    else S.result = repetition(S,id,gives);
    S.history.push(id); S.checks.push(+gives); S.turn=-s;
    if (!S.result && S.history.length>120) S.result={winner:0,why:'quiet'};
    return true;
  }

   
  const book = [
    [7067,724,8869,120,8988], [7067,724,8869,2938],
    [7067,2522,8869,724,8988], [6467,120,8265], [8869,2522,6467],
    [5647,2522,7067]
  ];
  let random = Math.random;
   
  const strengths=[0,.25,.86,1.255,1.535,2];
  function choose(S,level,noise) {
    const x=strengths[level] ?? strengths[2], n=Math.floor(x);
    return think(S,1+n+Number(random()<x-n),noise);
  }
   
   
  function think(S,level,noise) {
    const b = S.b.slice(), s = S.turn, root = legal(b,s);
    if (S.result || !root.length) return null;
    const hard = level===3;
    if (hard && S.line.length<6) {
      const lines = book.filter(l => S.line.every((m,i) => l[i]===m) && root.includes(l[S.line.length]));
      if (lines.length) return lines[Math.floor(random()*lines.length)][S.line.length];
    }
    const deadline = Date.now()+155, mate = 50000, stop = {};
    let nodes=0, best=root[0], score=0;
    for (let i=0;i<90;i++) score+=value[i][7+b[i]];
    const delta = (i,j) => value[j][7+b[i]]-value[i][7+b[i]]-value[j][7+b[j]];
    const order = m => {
      const j=to(m), i=from(m);
      return b[j] ? 20*base[abs(b[j])]-base[abs(b[i])] : Math.sign(b[i])*delta(i,j);
    };
     
    function search(t,d,a,z,v,ply) {
      if (hard && (++nodes>14000 || (!(nodes%256) && Date.now()>deadline))) throw stop;
      const k=b.indexOf(t), danger=check(b,t,k), quiet=d<=0 && !danger;
      if (d<=0 && (!hard || d<=-6)) return v;
      if (quiet) { if (v>=z) return v; a=Math.max(a,v); }
      const list=moves(b,t,quiet);
      list.sort((m,n) => order(n)-order(m));
      let found=false;
      for (const m of list) {
        const i=from(m), j=to(m), old=b[j], next=v+t*delta(i,j);
        b[j]=b[i]; b[i]=0;
        if (!check(b,t,i===k ? j : k)) {
          found=true;
          const n=-search(-t,d-1,-z,-a,-next,ply+1);
          a=Math.max(a,n);
        }
        b[i]=b[j]; b[j]=old;
        if (a>=z) break;
      }
      return found || quiet ? a : ply-mate;
    }
     
    function risk(j) {
      const takers=moves(b,-s,true).filter(m => to(m)===j);
      if (!takers.length) return 0;
      const p=b[j], worth=base[abs(p)];
      b[j]=-p;
      const guarded=moves(b,s,true).some(m => to(m)===j);
      b[j]=p;
      return guarded ? Math.max(0,worth-Math.min(...takers.map(m => base[abs(b[from(m)])]))) : worth;
    }
    const looks=level===1 && random()<.8, limit=hard ? 5 : level, spread=noise ?? (hard ? 0 : level===2 ? 85 : 160);
    root.sort((m,n) => order(n)-order(m));
    try {
      for (let d=hard ? 1 : limit;d<=limit;d++) {
        let a=-mate, pick=best;
        for (const m of root) {
          const i=from(m), j=to(m), old=b[j], next=s*(score+delta(i,j));
          b[j]=b[i]; b[i]=0;
          const rep = !old && repetition(S,key(b,-s),check(b,-s));
          const jitter = spread*(random()-.5);
          let n = rep ? rep.winner*s*(mate-1) : jitter-search(-s,d-1,-mate,jitter-a,-next,1);
          if (looks && !rep) n-=risk(j);
          if ((!hard || d===1) && !legal(b,-s).length) n=mate-1;  
          b[i]=b[j]; b[j]=old;
          if (n>a) { a=n; pick=m; }
        }
        best=pick;
        if (a>=mate-30) break;
        root.unshift(...root.splice(root.indexOf(best),1));
      }
    } catch (e) { if (e!==stop) throw e; }
    return best;
  }
  return {start,position,legal,check,play,choose,from,to,random:f => { random=f; }};
})();
if (typeof module !== 'undefined') module.exports = Xiangqi;

self.onmessage=({data:{game,method,args}})=>{
  const rules=Xiangqi;
  self.postMessage({move:rules[method](...args),cache:method==='decide'?args[2]:null});
};
