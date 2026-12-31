 
 
 
const round=n=>Math.round(n*100)/100, long=(x,y)=>Math.sqrt(x*x+y*y), far=(p,q)=>long(p[0]-q[0],p[1]-q[1]);
 
const off=(p,s)=>{ const x=s[2]-s[0], y=s[3]-s[1]; return (x*(p[1]-s[1])-y*(p[0]-s[0]))/long(x,y); };
function cross(s,t) {
  const [a,b,c,d]=s, [e,f,g,h]=t, n=(c-a)*(h-f)-(d-b)*(g-e), S=long(c-a,d-b), T=long(g-e,h-f);
  if (Math.abs(n)<S*T*.01) return null;
  const u=((e-a)*(h-f)-(f-b)*(g-e))/n, v=((e-a)*(d-b)-(f-b)*(c-a))/n, x=.5/S, y=.5/T;
  return u<-x||u>1+x||v<-y||v>1+y ? null : [a+u*(c-a),b+u*(d-b)];
}
const edges=loop=>loop.map((p,i)=>[...p,...loop[(i+1)%loop.length]]);
const strokes=({loops,cuts})=>[...loops.flatMap(edges),...cuts];
 
 
function paths(data) {
  const all=strokes(data), points=[];
  return all.map(s=>{
    const hits=all.map(t=>cross(s,t)).filter(Boolean).sort((a,b)=>far(s,a)-far(s,b));
    return [...new Set(hits.map(p=>{
      const i=points.findIndex(q=>far(p,q)<.5);
      return i<0 ? points.push(p) : i+1;
    }))];
  });
}
function triangles(all) {
  const hit=all.map((s,i)=>all.map((t,j)=>i>j ? cross(s,t) : null)), found=[];
  for (let i=0;i<hit.length;i++) for (let j=0;j<i;j++) if (hit[i][j]) for (let k=0;k<j;k++) if (hit[i][k]&&hit[j][k]&&far(hit[i][j],hit[i][k])>1) found.push([hit[i][j],hit[i][k],hit[j][k]]);
  return found;
}
const area=c=>Math.abs(c.reduce((n,p,i)=>{ const q=c[(i+1)%c.length]; return n+p[0]*q[1]-q[0]*p[1]; },0)/2);
 
const side=(p,a,b)=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])>0;
const within=(p,[a,b,c])=>{ const s=side(p,a,b); return s===side(p,b,c)&&s===side(p,c,a); };
const middle=c=>[0,1].map(k=>c.reduce((n,p)=>n+p[k],0)/c.length);
 
function pieces(data) {
  const all=strokes(data), tips=data.loops.flat(), hull=tips.length>4&&data.star ? tips.slice().sort((p,q)=>Math.atan2(p[1]-data.h/2,p[0]-data.w/2)-Math.atan2(q[1]-data.h/2,q[0]-data.w/2)) : data.loops[0];
  let cells=[hull];
  for (const s of all) cells=cells.flatMap(c=>{
    const side=c.map(p=>off(p,s)), a=[], b=[], mark=[];
    if (side.every(v=>v>-.5)||side.every(v=>v<.5)) return [c];
    c.forEach((p,i)=>{
      const j=(i+1)%c.length, q=c[j], v=side[i], w=side[j];
      if (Math.abs(v)<=.5) { a.push(p); b.push(p); mark.push(p); } else (v>0?a:b).push(p);
      if (Math.abs(v)>.5&&Math.abs(w)>.5&&v*w<0) { const t=v/(v-w), m=[p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])]; a.push(m); b.push(m); mark.push(m); }
    });
    const m=middle(mark), inside=far(m,s)+long(m[0]-s[2],m[1]-s[3])<long(s[2]-s[0],s[3]-s[1])+.5;
    return inside ? [a,b] : [c];
  });
   
  return data.star ? cells.filter(c=>!c.some((p,i)=>all.every(s=>Math.abs(off(p,s))>.5||Math.abs(off(c[(i+1)%c.length],s))>.5))) : cells;
}
 
function sorted(data) {
  const cells=pieces(data).map(middle);
  return triangles(strokes(data)).map(t=>({t,n:cells.filter(p=>within(p,t)).length,m:middle(t)}))
    .sort((a,b)=>a.n-b.n||Math.round((a.m[1]-b.m[1])/12)||a.m[0]-b.m[0]);
}
const sizes=list=>[...new Set(list.map(t=>t.n))].map(n=>list.filter(t=>t.n===n).length);

 
const ring=(n,r,turn=0)=>Array.from({length:n},(_,i)=>{ const a=(turn-90+i*360/n)*Math.PI/180; return [r*Math.cos(a),r*Math.sin(a)]; });
const shapes=[
  {loops:[[[0,-100],[116,100],[-116,100]]],parts:[2,3,4],often:2},
  {loops:[[[0,-100],[145,100],[-145,100]]],parts:[2,3,4],often:1},
  {loops:[[[-100,-100],[100,-100],[100,100],[-100,100]]],parts:[2,3,4],often:2},
  {loops:[[[-140,-95],[140,-95],[140,95],[-140,95]]],parts:[2,3,4],often:1},
  {loops:[[[0,-100],[125,0],[0,100],[-125,0]]],parts:[2,3],often:1},
  {loops:[[[-75,-95],[75,-95],[145,95],[-145,95]]],parts:[2,3],often:2},
  {loops:[[[-80,-95],[150,-95],[80,95],[-150,95]]],parts:[2,3],often:1},
  {loops:[ring(6,102)],parts:[2],often:2},
  {loops:[ring(6,112,30)],parts:[2],often:1},
  {loops:[ring(5,108)],parts:[2],often:2},
  {loops:[[[0,-100],[95,-20],[95,100],[-95,100],[-95,-20]]],parts:[2],often:2},
  {star:5,loops:[[0,2,4,1,3].map(i=>ring(5,108)[i])],often:1},
  {star:6,loops:[ring(3,108),ring(3,108,180)],often:1}
];
const moves=[([x,y])=>[-x,y],([x,y])=>[x,-y],([x,y])=>[-x,-y],([x,y])=>[y,x]];
const kits=shapes.flatMap(({loops,star,parts=[1],often})=>parts.flatMap(n=>{
  let spots;
  if (star) {
    const tips=ring(star,108), inner=star===5 ? 108*Math.cos(Math.PI*.4)/Math.cos(Math.PI*.2) : 108/Math.sqrt(3), dents=ring(star,inner,180/star);
    spots=tips.flatMap((p,i)=>[p,dents[i]]);
  } else spots=edges(loops[0]).flatMap(([a,b,c,d])=>Array.from({length:n},(_,i)=>[a+(c-a)*i/n,b+(d-b)*i/n]));
  const sides=loops.flatMap(edges), pool=[], N=spots.length;
  const where=p=>spots.findIndex(q=>far(p,q)<.5);
  for (let i=0;i<N;i++) for (let j=i+1;j<N;j++) {
    if (star && i%2===0 && (j-i===2||j-i===N-2)) continue;
    if (!sides.some(s=>Math.abs(off(spots[i],s))<.5&&Math.abs(off(spots[j],s))<.5)) pool.push([i,j]);
  }
  const twins=moves.filter(f=>spots.every(p=>where(f(p))>=0)).map(f=>pool.map(([i,j])=>{
    const a=where(f(spots[i])), b=where(f(spots[j])); return pool.findIndex(([k,l])=>k===Math.min(a,b)&&l===Math.max(a,b));
  }));
  const cuts=pool.map(([i,j])=>[...spots[i],...spots[j]]);
  return Array(often).fill({loops,star,pool:cuts,twins,sides,all:[...sides,...cuts],friends:[],hits:[]});
}));
 
const clash=(s,t)=>{
  const lean=Math.abs((s[2]-s[0])*(t[3]-t[1])-(s[3]-s[1])*(t[2]-t[0]))/long(s[2]-s[0],s[3]-s[1])/long(t[2]-t[0],t[3]-t[1]);
  return lean<.01 ? Math.abs(off(s,t))<20 : lean<.38&&!!cross(s,t);
};
 
const friends=(kit,i)=>kit.friends[i]|| (kit.friends[i] =kit.pool.map((t,j)=>i!==j&&!clash(kit.pool[i],t)&&!kit.sides.some(s=>clash(kit.pool[i],s)||clash(t,s))));
const meet=(kit,i)=>kit.hits[i]|| (kit.hits[i] =kit.all.map((t,j)=>i===j ? null : cross(kit.all[i],t)));
 
function count(rows,used) {
  let n=0;
  for (let i=0;i<used.length;i++) for (let j=0;j<i;j++) { const p=rows[i][used[j]]; if (p) for (let k=0;k<j;k++) { const q=rows[i][used[k]]; if (q&&rows[j][used[k]]&&far(p,q)>1) n++; } }
  return n;
}
 
 
 
 
const LEVELS=[
  {span:[3,7],gap:1,lines:4,odd:7,time:[7,12.5],empty:.55,slip:4},
  {span:[9,14],gap:1,lines:6,odd:7,time:[21,28.5],empty:.5,slip:5},
  {span:[20,28],gap:2,lines:8,odd:4,time:[46,64],empty:.35,slip:10}
];

export default {
  id:'triangles', family:'eyes', sorted:true, levels:[0,1,2],
  make(level,R) {
     
     
     
    const L=LEVELS[Math.min(level,2)], [low,high]=L.span, gap=L.gap, place=R.list(6,()=>R.rand(4))[5], want=R.between(low+place*gap,high-(3-place)*gap);
    let kit;
    for (let go=0;go<400;go++) {
       
      if (go%40===0) kit=R.pick(kits);
      const {pool,twins,star}=kit;
       
      const twin=R.rand(L.odd) ? R.pick(twins) : null, mine=[], used=[...kit.sides.keys()], rows=used.map(i=>meet(kit,i));
      const add=i=>{ mine.push(i); used.push(i+kit.sides.length); rows.push(meet(kit,i+kit.sides.length)); };
       
      let x=0;
      for (let t=0;t<40&&x<want&&mine.length<L.lines;t++) {
        const i=R.rand(pool.length), j=twin ? twin[i] : i, mates=friends(kit,i);
        if (mine.includes(i)||!mine.every(m=>mates[m])) continue;
        if (i!==j&&!(mates[j]&&mine.every(m=>friends(kit,j)[m]))) continue;
        add(i); if (i!==j) add(j);
        x=count(rows,used);
      }
      if (mine.length>L.lines||x<low||x>high||Math.abs(x-want)>go/80) continue;
       
      const points=[]; let crowded=false;
      for (let i=0;i<used.length&&!crowded;i++) for (let j=0;j<i;j++) if (rows[i][used[j]]) {
        const p=rows[i][used[j]]; let fresh=true;
        for (const q of points) { const d=far(p,q); if (d<=.5) fresh=false; else if (d<21) { crowded=true; break; } }
        if (crowded) break;
        if (fresh) points.push(p);
      }
      if (crowded) continue;
      const upside=!star&&R.rand(5)===0 ? -1 : 1, turn=([x,y])=>[x,y*upside];
      const raw=kit.loops.map(l=>l.map(turn)), flat=raw.flat(), left=Math.min(...flat.map(p=>p[0]))-4, top=Math.min(...flat.map(p=>p[1]))-4;
      const put=p=>{ const [x,y]=turn(p); return [round(x-left),round(y-top)]; };
      const data={w:Math.ceil(Math.max(...flat.map(p=>p[0]))-left+4),h:Math.ceil(Math.max(...flat.map(p=>p[1]))-top+4),
        loops:kit.loops.map(l=>l.map(put)),cuts:mine.sort((a,b)=>a-b).map(i=>[...put(pool[i].slice(0,2)),...put(pool[i].slice(2))])};
      if (star) data.star=star;
      const cells=pieces(data);
       
      const room=cells.map(area), full=room.reduce((n,v)=>n+v,0);
      if (Math.max(...room)>full*L.empty) continue;
      if (cells.some(c=>area(c)*2/c.reduce((n,p,i)=>n+far(p,c[(i+1)%c.length]),0)<8)) continue;
      const by=sizes(sorted(data)), sum=by.reduce((a,n)=>[...a,n+(a.at(-1)||0)],[]);
      if (by.length<2||by.length>6) continue;
       
       
      const time=.7+.4*cells.length+1.8*(x-by[0])+3*(by.length-1);
      if (time<L.time[0]||time>L.time[1]) continue;
       
      const slips=[...sum,...by.map(n=>x-n),cells.length,sum[0]+1,x-1,x+by.at(-1),x+by[1]];
      const pick=(ok,n)=>{
        const got=[], near=R.shuffle([1,2,3,4,5,6,7,8,9]).flatMap(d=>[x-d,x+d]), usual=v=>v>=low&&v<=high;
        for (const v of [...R.shuffle(slips.filter(usual)),...near.filter(usual),...R.shuffle(slips),...near]) if (got.length<n&&v>1&&ok(v)&&Math.abs(v-x)<=L.slip&&[x,...got].every(o=>Math.abs(o-v)>=gap)) got.push(v);
        return got;
      };
      const wrong=[...pick(v=>v<x,place),...pick(v=>v>x,3-place)];
      if (wrong.length<3) continue;
      data.paths=paths(data);
      return {data,answer:x,wrong};
    }
    return null;
  },
  accepts:(data,a)=>triangles(strokes(data)).length===a,
  clue(data,A) {
    const loops=data.loops.map(l=>`M${l.map(p=>p.join(' ')).join('L')}Z`).join('');
    return A.svg(data.w,data.h,`<path d="${loops}" fill="#f8eaca"/>`+
      `<path d="${data.cuts.map(([a,b,c,d])=>`M${a} ${b}L${c} ${d}`).join('')}${loops}" fill="none" stroke="${A.teal}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`);
  },
  card:(data,a,A)=>A.text(a,50,65,53),
   
  solution(data,a,A) {
    const list=sorted(data), by=sizes(list), rows=Math.min(data.w>data.h*1.2 ? 5 : 4,Math.ceil(a/5)), cols=Math.ceil(a/rows), colours=[A.teal,A.red,A.gold];
    const k=Math.min(58/data.h,(350/cols-7)/data.w), step=Math.min(350/cols,data.w*k+16), group=[...new Set(list.map(t=>t.n))], H=round(data.h*k+4);
    const path=c=>`M${c.map(p=>round(p[0]*k)+' '+round(p[1]*k)).join('L')}Z`, frame=data.loops.map(path).join('');
    const inner=data.cuts.map(([p,q,r,s])=>`M${round(p*k)} ${round(q*k)}L${round(r*k)} ${round(s*k)}`).join('');
    const one=({t,n})=>`<path d="${frame}" fill="${A.paper}"/><path d="${path(t)}" fill="${colours[group.indexOf(n)%3]}"/><path d="${inner}${frame}" fill="none" stroke="#c4b799" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/>`+
       
      `<path d="${path(t)}" fill="none" stroke="${colours[group.indexOf(n)%3]}" stroke-width="1.8" stroke-linejoin="round"/>`;
    let art='';
    for (let r=0;r<rows;r++) {
      const some=list.splice(0,Math.ceil(list.length/(rows-r))), x=(350-some.length*step)/2+(step-data.w*k)/2;
      art+=A.svg(350,H,some.map((t,i)=>A.at(round(x+i*step),2,1,one(t))).join(''));
    }
    return art+`<div style="margin-top:5px">${by.map((n,i)=>`<b style="color:${colours[i%3]}">${n}</b>`).join(' + ')} = <b>${a}</b></div>`;
  },
  thumb:A=>`<path d="M6 89H94L50 63Z" fill="${A.red}"/><path d="M50 11L94 89H6ZM6 89L72 50M94 89L28 50" fill="none" stroke="${A.teal}" stroke-width="5.5" stroke-linejoin="round" stroke-linecap="round"/>`
};
