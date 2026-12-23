 
 
 
 
 
 
 
const deep=.62, tall=1.1;                       
const flat=.5, steep=1.22, climb=2*flat/steep;  
const rim=.3;                                   
const up=(h,x,y)=>h[x]?.[y] ?? 0;
const cells=h=>h.flatMap((row,x)=>row.map((n,y)=>[x,y,n]));
const total=h=>cells(h).reduce((s,c)=>s+c[2],0);
const most=h=>Math.max(...h.flat());
const behind=h=>h.map((row,x)=>row.map((_,y)=>h[h.length-1-x][row.length-1-y]));
 
const buried=(h,x,y,z)=>z<up(h,x,y) && up(h,x+1,y)>=z && up(h,x,y+1)>=z;
const hidden=h=>cells(h).reduce((s,[x,y,n])=>s+Array.from({length:n},(_,i)=>buried(h,x,y,i+1)).filter(Boolean).length,0);

 
 
 
const limits=(h,x,y)=>[[1,0],[0,1],[1,1]].map(([dx,dy])=>{
  let free=1;
  for (let k=0;k<4;k++) free=Math.min(free,k+1-(up(h,x+dx+k,y+dy+k)-h[x][y])/climb);
  return Math.max(0,free);
});
 
 
function readable(h) {
  const W=h.length, D=h[0].length, read=h.map(row=>row.map(()=>0)), all=h.map(()=>[]);
  const half=(u,v)=>v>=u ? u*u/2 : u*v-v*v/2;                          
  for (let s=W+D-2;s>=0;s--) for (let x=Math.max(0,s-D+1);x<W && x<=s;x++) {
    const y=s-x, [a,b,c]=all[x][y]=limits(h,x,y), share=half(a,c)+half(b,c);
    if (share<.01) continue;
    if (share<.45) return null;
    read[x][y]=x===W-1 || y===D-1 || [[x+1,y,1],[x,y+1,0]].some(([X,Y,side])=>read[X][Y]===2 && h[X][Y]<=h[x][y] && all[X][Y][2]>0 && all[X][Y][side]>=.5) ? 2 : 1;
  }
  return read;
}
 
const spots=[.1,.37,.63,.9];
function free(h,px,py,pz) {
  let x=Math.floor(px+1e-9), y=Math.floor(py+1e-9);
  for (;;) {
    const tx=x+1-px, ty=y+1-py, t=Math.min(tx,ty);
    if (tx<=ty+1e-9) x++;
    if (ty<=tx+1e-9) y++;
    if (x>=h.length || y>=h[0].length) return true;
    if (h[x][y]>pz+climb*t+1e-6) return false;
  }
}
const shows=(h,x,y,z)=>{
  const top=z===h[x][y], right=up(h,x+1,y)<z, left=up(h,x,y+1)<z;
  return (top || right || left) && spots.some(a=>spots.some(b=>top && free(h,x+a,y+b,z) || right && free(h,x+1,y+a,z-b) || left && free(h,x+a,y+1,z-b)));
};
const unseen=h=>{ const back=behind(h); return (x,y,z)=>!shows(h,x,y,z) && !shows(back,h.length-1-x,h[0].length-1-y,z); };

 
 
const plan=[
  {sizes:[[2,2],[3,2],[2,3],[3,2],[2,3],[4,2],[2,4],[3,3],[3,3],[3,3]],top:4,hidden:[1,3],layers:2,steps:2,roof:4,gap:[1,1]},
  {sizes:[[3,3],[4,3],[3,4]],top:4,cubes:[16,20],hidden:[4,20],layers:3,steps:3,roof:3,gap:[1,2]},
  {sizes:[[4,3],[3,4]],cubes:[21,28],away:3,gap:[2,3]}
];
const shade={top:'#fffcf2',left:'#ecdab0',right:'#cdb27c', gold:'#dc9f2e'};

 
 
function draw(h,a,line,{A,low=deep,high=tall,gold=()=>false,floor=true,wall=0,board=0}) {
  const W=h.length, D=h[0].length, m=rim;
  const p=(x,y,z=0)=>((x-y)*a).toFixed(2)+' '+((x+y)*low*a-z*high*a).toFixed(2);
  const face=(kind,fill,pts,ink=A.ink,w=line)=>`<path class="${kind}" d="M${pts.join('L')}Z" fill="${fill}" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round"/>`;
  let art='';
  if (board) {
    const edge=[p(-m,-m),p(W+m,-m),p(W+m,D+m),p(-m,D+m)], red=board>0 ? [p(-m,D+m),p(-m,D-m),p(m,D+m)] : [p(W+m,-m),p(W-m,-m),p(W+m,m)];
    art+=face('board','#efe4ca',edge,'#a38e62',2)+`<path class="corner" d="M${red.join('L')}Z" fill="${A.red}" stroke="${A.red}" stroke-width="2" stroke-linejoin="round"/>`;
  }
  if (wall) art+=face('wall','#f3e9d0',[p(0,0),p(0,0,wall),p(W,0,wall),p(W,0)],'#c2ad82',2)
    +face('wall','#faf3e1',[p(0,0),p(0,0,wall),p(0,D,wall),p(0,D)],'#c2ad82',2);
  if (floor) for (const [x,y,n] of cells(h)) if (!n) art+=face('floor',board ? '#f8f0dc' : '#f0e6cd',[p(x,y),p(x+1,y),p(x+1,y+1),p(x,y+1)],'#c2ad82',2);
  for (const [x,y,n] of cells(h)) {
    for (let z=1;z<=n;z++) {
      if (up(h,x,y+1)<z) art+=face('left',shade.left,[p(x,y+1,z),p(x+1,y+1,z),p(x+1,y+1,z-1),p(x,y+1,z-1)]);
      if (up(h,x+1,y)<z) art+=face('right',shade.right,[p(x+1,y,z),p(x+1,y+1,z),p(x+1,y+1,z-1),p(x+1,y,z-1)]);
    }
    if (n) art+=face('top',gold(x,y) ? shade.gold : shade.top,[p(x,y,n),p(x+1,y,n),p(x+1,y+1,n),p(x,y+1,n)]);
  }
  return art;
}

 
function heap(R,W,D,goal,top,L) {
  const h=R.list(W,()=>R.list(D,()=>0)), taste=R.pick([0,1,2]);
  for (let n=0;n<goal;n++) {
    const free=cells(h).filter(([x,y,z])=>z<top && (!x || h[x-1][y]>z) && (!y || h[x][y-1]>z));
    if (!free.length) return null;
    const [x,y]=R.pick(free.flatMap(c=>Array(1+c[2]*taste).fill(c)));
    h[x][y]++;
  }
   
  if (!h[W-1][0] || !h[0][D-1]) return null;
  const all=h.flat(), high=most(h), out=hidden(h);
   
  if (high<L.layers || all.filter(n=>n===high).length>L.roof || new Set(all.filter(Boolean)).size<L.steps) return null;
  return out<L.hidden[0] || out>L.hidden[1] ? null : h;
}
 
 
function hill(R,W,D) {
  const h=R.list(W,()=>Array(D).fill(null)), ridge=[];             
  for (let x=0,y=D-1;;) {
    ridge[x]=y; h[x][y]=R.pick([2,3,3,3,4,4]);
    if (x===W-1 && !y) break;
    if (x===W-1 || y && R.coin()) y--; else x++;
  }
  const front=(x,y)=>y>=ridge[x], drop=[0,1,1,1,2];
  for (let s=0;s<W+D-1;s++) for (let x=0;x<W;x++) {
    const y=s-x, u=W-1-x, v=D-1-y;                                    
    if (y>=0 && y<D && h[x][y]===null && front(x,y)) h[x][y]=Math.max(0,Math.min(x ? h[x-1][y] : 9,y ? h[x][y-1] : 9)-R.pick(drop));
    if (v>=0 && v<D && h[u][v]===null && !front(u,v)) h[u][v]=Math.max(0,Math.min(h[u+1]?.[v] ?? 9,h[u][v+1] ?? 9)-R.pick(drop));
  }
  return h;
}
 
function twice(h,L) {
  const n=total(h);
  if (n<L.cubes[0] || n>L.cubes[1] || most(h)<3) return false;
  const one=readable(h), two=one && readable(behind(h));
  if (!two) return false;
  const back=behind(two), all=cells(h);
  return all.every(([x,y])=>one[x][y]===2 || back[x][y]===2) && [one,back].every(v=>v.flat().filter(n=>!n).length>=L.away);
}

export default {
  id:'pile', family:'space', sorted:true, levels:[0,1,2],
  make(level,R) {
    const L=plan[Math.min(level,2)], [W,D]=R.pick(L.sizes), hills=R.coin();
     
     
    let h=null, goal=level ? R.between(...L.cubes) : R.pick([5,6,6,7,7,7,8,8]);
    for (let i=0;i<60 && !h;i++) {
      if (level<2) h=heap(R,W,D,goal,L.top,L);
      else {
         
        h=hills ? hill(R,W,D) : R.list(W,()=>R.list(D,()=>R.pick([0,1,1,2,2,3,3,4])));
        if (!twice(h,L)) h=null;
      }
    }
    if (!h) return null;
    goal=total(h);
    const lost=level>1 && unseen(h), out=lost ? cells(h).reduce((s,[x,y,n])=>s+Array.from({length:n},(_,i)=>lost(x,y,i+1)).filter(Boolean).length,0) : hidden(h);
    if (!out) return null;
     
     
    const place=R.rand(4), seen=goal-out, rows=[], [from,to]=L.gap;
    for (let a=from;a<=to;a++) for (let b=from;b<=to;b++) for (let c=from;c<=to;c++) {
      const row=[0,a,a+b,a+b+c], four=row.map(n=>goal+n-row[place]);
      if (four[0]>1) rows.push(four);
    }
    const good=rows.filter(r=>r.includes(seen) || r[0]>seen), four=R.pick(good.length && R.coin() ? good : rows);
    return {data:level<2 ? {h} : {h,twice:true},answer:goal,wrong:four.filter(n=>n!==goal)};
  },
  accepts:({h},a)=>total(h)===a,
  clue({h,twice},A) {
    const W=h.length, D=h[0].length;
    if (twice) {
       
      const span=W+D+4*rim, a=169/span, views=[h,behind(h)];
      const top=Math.max(rim*2*flat,...views.flatMap(cells).map(([x,y,n])=>n*steep-(x+y)*flat))*a+3, H=top+(W+D+rim*2)*flat*a+4;
      return A.svg(350,H.toFixed(1),views.map((v,i)=>`<g transform="translate(${(i ? 348-(W+2*rim)*a : 2+(D+2*rim)*a).toFixed(2)} ${top.toFixed(2)})">${draw(v,a,2.2,{A,low:flat,high:steep,board:i ? -1 : 1})}</g>`).join('')
        +A.at(133,(H-33).toFixed(2),.31,A.arrow(2))+A.text('180°',191,(H-9).toFixed(2),20,A.red));
    }
    const wall=most(h)+.6, a=Math.min(31,196/((W+D)*deep+wall*tall));
    const width=(W+D)*a+6, height=((W+D)*deep+wall*tall)*a+6;
    return A.svg(width.toFixed(1),height.toFixed(1),`<g transform="translate(${(D*a+3).toFixed(2)} ${(wall*tall*a+3).toFixed(2)})">${draw(h,a,2.2,{A,wall})}</g>`);
  },
  card:(data,a,A)=>A.text(a,50,68,53),
   
   
  solution({h,twice},answer,A) {
    const W=h.length, D=h[0].length, m=twice ? rim : 0, a=Math.min(17,104/(W+D)), step=(W+D+4*m)*a+30, floor=((W+D+m)*deep+.55)*a;
    let art='';
    const n=most(h), lost=twice ? unseen(h) : (x,y,z)=>buried(h,x,y,z);
    for (let z=1;z<=n;z++) {
      const slab=h.map(row=>row.map(v=>v>=z ? 1 : 0)), x=2+(z-1)*step;
      art+=`<g transform="translate(${(x+(D+2*m)*a).toFixed(2)} ${(.55*a+2).toFixed(2)})">${draw(slab,a,2.2,{A,high:.55,board:twice ? 1 : 0,gold:(i,j)=>lost(i,j,z)})}</g>`
        +A.text(total(slab),x+(W+D+4*m)*a/2,floor+31,32);
      if (z<n) art+=A.text('+',x+(W+D+4*m)*a+15,floor+31,32,A.red);
    }
    const end=2+n*step-30;
    return A.svg((end+84).toFixed(1),(floor+36).toFixed(1),art+A.text('= '+answer,end+43,floor+31,32,A.red));
  },
  thumb:A=>`<g transform="translate(50 53.5)">${draw([[2,1],[1,0]],21.5,3.4,{A,floor:false})}</g>`
};
