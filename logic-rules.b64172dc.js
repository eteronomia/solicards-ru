 
 
const three=[0,1,2], [SHAPE,MANY,FILL,SIZE]=[0,1,2,3], features=[SHAPE,MANY,FILL,SIZE];
 
 
 
const ways={ across:(r,c)=>c, down:(r,c)=>r, falling:(r,c)=>(r+c)%3, rising:(r,c)=>(r+2*c)%3 };
const orders=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
 
 
const pairs=[[0,0],[1,0],[0,1],[1,1]];

 
function allowed(t,feature) {
  const rows=[[t[0],t[1],t[2]],[t[3],t[4],t[5]],[t[6],t[7]]], columns=[[t[0],t[3],t[6]],[t[1],t[4],t[7]],[t[2],t[5]]];
  const out=new Set();
   
  if (t[2]===t[5]) out.add(t[2]);
  if (t[6]===t[7]) out.add(t[6]);
  for (const [p,q,[a,b]] of [rows,columns]) {
    const both=f=>f(...p)&&f(...q), set=[...new Set(p)];
    if (both((x,y,z)=>x===y&&y===z) && a===b) out.add(a);
    if (set.length===3 && new Set(q).size===3 && q.every(v=>set.includes(v)) && a!==b && set.includes(a) && set.includes(b)) out.add(set.find(v=>v!==a&&v!==b));
     
    if (both((x,y,z)=>x===z)) out.add(a);
    if (both((x,y,z)=>y===z)) out.add(b);
    if (feature===SHAPE) continue;
     
    if (both((x,y,z)=>z-y===p[2]-p[1])) out.add(b+p[2]-p[1]);
    if (both((x,y,z)=>z-x===p[2]-p[0])) out.add(a+p[2]-p[0]);
     
    if (both((x,y,z)=>y-x===z-y)) out.add(2*b-a);
    if (feature!==MANY) continue;
     
    for (const f of [(x,y)=>x+y,(x,y)=>x+y-1,(x,y)=>x+y+1,(x,y)=>Math.abs(x-y),(x,y)=>Math.abs(x-y)+1,x=>2*x,(x,y)=>2*y,(x,y)=>x*y,Math.max,Math.min])
      if (both((x,y,z)=>f(x,y)===z)) out.add(f(a,b));
    if (both((x,y,z)=>x+y+z===p[0]+p[1]+p[2])) out.add(p[0]+p[1]+p[2]-a-b);
  }
   
  if (t[1]===t[3] && t[2]===t[4] && t[4]===t[6] && t[5]===t[7]) out.add(t[1]);
  if (t[1]===t[5] && t[5]===t[6] && t[2]===t[3] && t[3]===t[7] && t[0]===t[4]) out.add(t[0]);
  return [...out].filter(v=>feature===MANY ? v>0&&v<5 : v>=0&&v<(feature===SHAPE ? 4 : 3));
}

 
 
const adds=[[1,1,2],[1,2,3],[2,1,3],[1,3,4],[3,1,4],[2,2,4]];
let found;
const sums=()=>found || (found = ['sum','rest'].flatMap(why=>adds.flatMap(a=>adds.flatMap(b=>adds.map(c=>({why,rows:[a,b,c],t:[a,b,c].flatMap(r=>why==='sum' ? r : [...r].reverse())})))))
  .filter(({rows,t})=>{ const v=allowed(t.slice(0,8),MANY); return new Set(rows).size===3 && t[2]!==t[5] && v.length===1 && v[0]===t[8]; }));
 
const ends=[['sum',4,3],['sum',4,3],['sum',3,4],['sum',3,4],['sum',4,1],['rest',1,4],['rest',1,2],['rest',2,1],['rest',1,3],['rest',3,1]];

const names=['red','teal','gold','ink'];
 
 
function figure(shape,fill,x,y,r,A) {
  const c=A[names[shape]], n=v=>+v.toFixed(2), P=l=>'M'+l.map(([a,b])=>n(x+a*r)+' '+n(y+b*r)).join('L')+'Z';
  const whole=[
    `M${n(x-r)} ${n(y)}A${r} ${r} 0 0 1 ${n(x+r)} ${n(y)}A${r} ${r} 0 0 1 ${n(x-r)} ${n(y)}Z`,
    P([[-.9,-.9],[.9,-.9],[.9,.9],[-.9,.9]]), P([[0,-.96],[1.06,.88],[-1.06,.88]]), P([[0,-1.12],[.86,0],[0,1.12],[-.86,0]])
  ][shape];
  const half=[
    `M${n(x-r)} ${n(y)}A${r} ${r} 0 0 0 ${n(x+r)} ${n(y)}Z`,
    P([[-.9,0],[.9,0],[.9,.9],[-.9,.9]]), P([[-.714,.28],[.714,.28],[1.06,.88],[-1.06,.88]]), P([[-.86,0],[.86,0],[0,1.12]])
  ][shape];
  const path=(d,f)=>`<path d="${d}" fill="${f}" stroke="${c}" stroke-width="3.4" stroke-linejoin="round"/>`;
  return path(whole,fill===2 ? c : A.paper)+(fill===1 ? path(half,c) : '');
}
const spots=[,[[50,50]],[[26,50],[74,50]],[[50,27],[26,73],[74,73]],[[26,26],[74,26],[26,74],[74,74]]];
 
const scale=tiles=>[,[13,20,30],[10,14.4,20],[10,14,19.5],[10,14,19.5]][Math.max(...column(tiles,MANY))];
const picture=([shape,many,fill,size],s,A)=>spots[many].map(([x,y])=>figure(shape,fill,x,y,s[size],A)).join('');
const column=(t,f)=>t.map(p=>p[f]);

 
const tied=(table,f,g)=>[[f,g],[g,f]].some(([x,y])=>{ const m={}; return table.every(p=>(m[p[x]]?? (m[p[x]] =p[y]))===p[y]); });

export default {
   
  id:'rules', family:'patterns', levels:[0,1,2],
  make(level,R) {
     
    for (let i=0;i<3;i++) R.rand(2);
    const hard=level>1, reckon=hard && R.rand(5)>1, two=level===1 && R.coin();
    const active=reckon ? [MANY,...R.shuffle([SHAPE,FILL,SIZE])] : R.shuffle(features).slice(0,hard ? 4 : level===0 ? 1 : two ? 2 : 3);
    const slant=R.pick(['falling','rising']);
    const way=level===0 ? [R.pick(['across','falling','rising'])] : two ? R.shuffle([slant,'loose'])
      : hard ? [reckon ? 'reckon' : 'loose','loose','loose','loose'] : R.shuffle(['across','down',R.pick([slant,'loose'])]);
     
    const lone=level===0 && (active[0]===FILL||active[0]===SIZE), many=lone ? R.between(2,4) : R.between(1,4);
    const fixed=[R.rand(4),many,R.rand(3),R.pick(many===1 ? [1,2] : [2])];
    const values={}, table=Array.from({length:9},()=>[...fixed]);
    let why=['each',two ? 'two' : 'three','four'][Math.min(level,2)], miss;
    active.forEach((f,i)=>{
      if (way[i]==='reckon') {
        let last; [why,last,miss]=R.pick(ends);
        const {t}=R.pick(sums().filter(x=>x.why===why && x.t[8]===last));
        table.forEach((p,n)=>p[f]=t[n]);
        return;
      }
      const steps=way[i]==='across'||way[i]==='down', low=R.rand(2);
      let v=f===SHAPE ? R.shuffle([0,1,2,3]).slice(0,3) : three.map(n=>f===MANY ? n+1+low : n);
      v=f===SHAPE ? v : steps ? (R.coin() ? v : v.reverse()) : R.shuffle(v);
      values[f]=v;
      const rows=three.map(()=>R.pick(orders)), at=way[i]==='loose' ? (r,c)=>rows[r][c] : ways[way[i]];
      table.forEach((p,n)=>p[f]=v[at(Math.floor(n/3),n%3)]);
       
      if (f===MANY && way[i]==='across' && R.coin()) {
        const up=v[1]>v[0], from=R.pick([[0,1,0],[0,1,1],[1,0,0],[1,0,1]]);
        table.forEach((p,n)=>p[f]=from[Math.floor(n/3)]+(up ? n%3+1 : 3-n%3));
        values[f]=[1,2,3,4];
        if (level===0) why=up ? 'more' : 'fewer';
      }
    });
    if (active.some((f,i)=>active.slice(0,i).some(g=>tied(table,f,g)))) return null;
    const answer=table.pop();
    if (features.some(f=>{ const a=allowed(column(table,f),f); return a.length!==1||a[0]!==answer[f]; })) return null;
     
    if (active.some((f,i)=>way[i]==='loose' && table[2][f]===table[5][f])) return null;
    if (level===0 && !lone) {
      const f=active[0], all=f===SHAPE ? [0,1,2,3] : [1,2,3,4];
      return {data:{tiles:table},answer,why,wrong:R.shuffle(all.filter(v=>v!==answer[f])).map(v=>answer.map((x,g)=>g===f ? v : x))};
    }
    if (lone) { active.push(MANY); values[MANY]=[2,3,4]; }
     
     
    const steep=active.filter((f,i)=>way[i]!=='across'&&way[i]!=='down'), easy=active.filter(f=>!steep.includes(f));
    const part=hard ? [MANY,...R.rand(5) ? [R.pick([FILL,SIZE])] : R.shuffle([SHAPE,FILL,SIZE]).slice(0,2)].map(f=>[f]) : active.length===3 ? [easy,steep] : active.map(f=>[f]);
     
    if (part.some(g=>g.length===1 && g[0]===SIZE) && answer[SIZE]===1) return null;
     
     
    const slip=f=>{
      const v=answer[f];
      if (f===MANY && !lone && steep.includes(f)) return miss || (v>2 ? 2 : 3);
      const rest=values[f].filter(x=>x!==v), far=f===SIZE || f!==SHAPE && easy.includes(f) ? rest.filter(x=>Math.abs(x-v)===2) : [];
      return R.pick(far.length ? far : rest);
    };
    const wrong=(part.length===2 ? pairs.slice(1) : [[1,0,0],[0,1,0],[0,0,1]]).map(on=>({on,a:[...answer]}));
    part.forEach((group,i)=>group.forEach(f=>{
      const other=slip(f);
      wrong.forEach(({on,a})=>{ if (on[i]) a[f]=other; });
    }));
    return {data:{tiles:table},answer,wrong:R.shuffle(wrong.map(w=>w.a)),why};
  },
  accepts:({tiles},a)=>features.every(f=>allowed(column(tiles,f),f).includes(a[f])),
  clue:({tiles},A)=>A.svg(314,314,[...tiles,null].map((p,i)=>
    A.at(i%3*107,Math.floor(i/3)*107,1,p ? A.tile(picture(p,scale(tiles),A)) : A.blank)).join('')),
  card:({tiles},a,A)=>picture(a,scale(tiles),A),
   
  solution({tiles},a,A) {
    const all=[...tiles,a], changing=features.filter(f=>tiles.some(p=>p[f]!==tiles[0][f]));
    if (changing.length===1) return A.svg(314,100,all.slice(6).map((p,i)=>
      A.at(i*107,0,1,(i===2 ? A.box(1,1,98,98,'#f8eaca',6,A.gold) : A.tile(''))+picture(p,scale(tiles),A))).join(''));
    return A.svg(changing.length*118-18,100,changing.map((f,n)=>A.at(n*118,0,1,
      A.box(1,1,98,98,A.paper,7)+A.box(66,66,33,33,'#f8eaca',7,A.gold)+all.map((p,i)=>{
        const x=17.5+i%3*32.5, y=17.5+Math.floor(i/3)*32.5;
        return f===MANY ? A.text(p[MANY],x,y+9,26) : figure(f===SHAPE ? p[SHAPE] : a[SHAPE],f===FILL ? p[FILL] : 2,x,y,f===SIZE ? [4,7.5,11.5][p[SIZE]] : 10,A);
      }).join(''))).join(''));
  },
  thumb(A) {
    const tile=(x,y,s,f)=>A.box(x,y,46,46,A.paper,6)+figure(s,f,x+23,y+23,13,A);
    return tile(2,2,0,0)+tile(52,2,0,2)+tile(2,52,1,0)+A.box(52,52,46,46,'#f8eaca',6,A.gold)+A.text('?',75,87,34,A.red);
  }
};
