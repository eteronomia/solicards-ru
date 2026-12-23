 
 
 
const near=[[1,0],[-1,0],[0,1],[0,-1]];
const key=c=>c.map(p=>p.join('')).join(' ');
const has=(c,x,y)=>c.some(p=>p[0]===x&&p[1]===y);
function place(c) {
  const mx=Math.min(...c.map(p=>p[0])), my=Math.min(...c.map(p=>p[1]));
  return c.map(([x,y])=>[x-mx,y-my]).sort((a,b)=>a[1]-b[1]||a[0]-b[0]);
}
const size=c=>[Math.max(...c.map(p=>p[0]))+1,Math.max(...c.map(p=>p[1]))+1];
const turn=(c,n=1)=>n ? turn(place(c.map(([x,y])=>[-y,x])),n-1) : c;
const flip=c=>place(c.map(([x,y])=>[-x,y]));
 
const name=c=>[0,1,2,3].map(n=>key(turn(c,n))).sort()[0];
const free=c=>[name(c),name(flip(c))].sort()[0];
 
function sound(c) {
  if (Math.max(...size(c))>4) return false;
  const seen=[c[0]];
  for (const [x,y] of seen) for (const [a,b] of near) if (has(c,x+a,y+b) && !has(seen,x+a,y+b)) seen.push([x+a,y+b]);
  if (seen.length<c.length) return false;
  for (let y=-1;y<4;y++) for (let x=-1;x<4;x++) {
    const [a,b,d,e]=[has(c,x,y),has(c,x+1,y),has(c,x,y+1),has(c,x+1,y+1)];
    if (a===e && b===d && a!==b) return false;
  }
  for (const [x,y] of c) for (const [a,b] of near) if (!has(c,x+a,y+b) && near.every(([p,q])=>has(c,x+a+p,y+b+q))) return false;
  return true;
}
 
const corners=c=>{
  let n=0;
  for (let y=-1;y<4;y++) for (let x=-1;x<4;x++) n+=(has(c,x,y)+has(c,x+1,y)+has(c,x,y+1)+has(c,x+1,y+1))%2;
  return n;
};
 
const edge=c=>c.reduce((n,[x,y])=>n+near.filter(([a,b])=>!has(c,x+a,y+b)).length,0);
 
const beside=c=>{
  const out=[];
  for (const [x,y] of c) for (const [a,b] of near) if (!has(c,x+a,y+b) && !has(out,x+a,y+b)) out.push([x+a,y+b]);
  return out;
};
function grow(n,R) {
  let c=[[0,0]];
  while (c.length<n) c=[...c,R.pick(beside(c))];
  return place(c);
}
 
const plain=[
  [[0,0],[1,0],[2,0],[1,1],[1,2]],[[0,0],[2,0],[0,1],[1,1],[2,1]],[[0,0],[0,1],[0,2],[1,2],[2,2]],[[0,0],[0,1],[1,1],[1,2],[2,2]],
  [[0,0],[1,0],[1,1],[1,2],[2,2]],[[0,0],[0,1],[0,2],[0,3],[1,3]],[[0,0],[1,0],[0,1],[1,1],[0,2]],[[1,0],[0,1],[1,1],[1,2],[1,3]]
];
 
const shapes=R=>R.shuffle(plain).slice(0,4).map(c=>R.coin()?flip(c):c);
function moved(R) {
  const base=grow(4,R), out=[], names=new Set();
  for (const q of R.shuffle(beside(base))) {
    const c=place([...base,q]);
     
    if (!sound(c) || key(c)===key(turn(c)) || names.has(free(c))) continue;
    names.add(free(c)); out.push(c);
    if (out.length===4) return out;
  }
  return null;
}
 
 
function twins(R) {
  const a=grow(7,R);
  if (!sound(a) || corners(a)<8 || name(a)===name(flip(a))) return null;
  for (const [x,y] of R.shuffle(a)) {
    const rest=a.filter(p=>p[0]!==x||p[1]!==y);
    for (const [u,v] of R.shuffle(beside(rest))) {
      if (Math.max(Math.abs(u-x),Math.abs(v-y))!==1) continue;
      const b=place([...rest,[u,v]]);
      if (String(size(b))!==String(size(a)) || corners(b)!==corners(a) || edge(b)!==edge(a)) continue;
      if (!sound(b) || name(b)===name(flip(b)) || free(b)===free(a)) continue;
      return [a,flip(a),b,flip(b)];
    }
  }
  return null;
}
 
const needed=(piece,hole)=>[1,3,2,0].find(n=>key(turn(piece,n))===key(hole));
 
function outline(c,x0,y0,u) {
  const next={}, at=(x,y)=>x+','+y;
  for (const [x,y] of c) {
    if (!has(c,x,y-1)) next[at(x,y)]=[x+1,y];
    if (!has(c,x+1,y)) next[at(x+1,y)]=[x+1,y+1];
    if (!has(c,x,y+1)) next[at(x+1,y+1)]=[x,y+1];
    if (!has(c,x-1,y)) next[at(x,y+1)]=[x,y];
  }
  const walk=[c[0]];
  for (let p=next[at(...c[0])]; at(...p)!==at(...c[0]); p=next[at(...p)]) walk.push(p);
  const bends=walk.filter((p,i)=>{
    const a=walk[(i+walk.length-1)%walk.length], b=walk[(i+1)%walk.length];
    return a[0]!==b[0] && a[1]!==b[1];
  });
  return 'M'+bends.map(([x,y])=>(x0+x*u)+' '+(y0+y*u)).join('L')+'Z';
}
const draw=(d,fill,stroke,w)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round"/>`;
const centred=(c,u,x=50,y=50)=>{ const [w,h]=size(c); return [x-w*u/2,y-h*u/2]; };
 
function piece(c,u,A,mark) {
  const [x,y]=centred(c,u);
  return draw(outline(c,x,y,u),A.red,A.red,2)+(mark ? A.dot(x+(mark[0]+.5)*u,y+(mark[1]+.5)*u,u*.22,A.paper) : '');
}
 
function tip(c) {
  const [w,h]=size(c), score=([x,y])=>near.filter(([a,b])=>has(c,x+a,y+b)).length*100-Math.hypot(x+.5-w/2,y+.5-h/2);
  return [...c].sort((a,b)=>score(a)-score(b))[0];
}
const turnMark=(mark,c,n)=>{  
  let [x,y]=mark, h=size(c)[1], w=size(c)[0];
  for (;n;n--) { [x,y]=[h-1-y,x]; [w,h]=[h,w]; }
  return [x,y];
};
export default {
  id:'fit', family:'pieces', levels:[0,1],
  make(level,R) {
    const why=level ? 'mirror' : R.pick(['shapes','near']), four={shapes,near:moved,mirror:twins}[why](R);
    if (!four) return null;
    const pieces=four.map(c=>turn(place(c),R.rand(4))), i=R.rand(4), answer=pieces[i];
     
    const hole=turn(answer,R.pick((level===0?[1,3]:[1,2,3]).filter(n=>key(turn(answer,n))!==key(answer))));
    return {data:{hole},answer,wrong:R.shuffle(pieces.filter((_,j)=>j!==i)),why};
  },
  accepts:(data,a)=>needed(a,data.hole)!==undefined,
  clue({hole},A) {
    const u=26, [x,y]=centred(hole,u,150,75);
    return A.svg(300,150,`<rect width="300" height="150" rx="10" fill="${A.teal}"/><rect x="7" y="7" width="286" height="136" rx="5" fill="none" stroke="${A.gold}" stroke-width="1.5"/>`
      +draw(outline(hole,x,y,u),A.paper,A.ink,3));
  },
  card:(data,a,A)=>piece(a,21,A),
   
  solution({hole},a,A) {
    const n=needed(a,hole), mark=tip(a), then=turnMark(mark,a,n), u=19, [x,y]=centred(hole,u), d=outline(hole,x,y,u);
    const board=`<rect width="100" height="100" rx="8" fill="${A.teal}"/>`+draw(d,A.paper,A.ink,6)+draw(d,A.red,A.paper,3)
      +A.dot(x+(then[0]+.5)*u,y+(then[1]+.5)*u,u*.22,A.paper);
    return A.svg(420,100,piece(a,u,A,mark)+A.at(107,14,.48,A.arrow(n))+A.text(n===2?'180°':'90°',131,88,26,A.red)
      +A.at(162,0,1,piece(hole,u,A,then))+A.sign('→',291)+A.at(320,0,1,board));
  },
  thumb(A) {
    const c=[[0,0],[1,0],[2,0],[2,1]], u=20;
    return `<rect x="1" y="1" width="98" height="54" rx="7" fill="${A.teal}"/>`+draw(outline(c,20,8,u),A.paper,A.ink,3)
      +draw(outline(turn(c,2),20,60,u),A.red,A.red,2);
  }
};
