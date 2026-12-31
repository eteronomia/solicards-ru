 
 
 
 
 
 
 
 
 
 
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);

 
const turn=c=>c.map(([x,y])=>[-y,x]), flip=c=>c.map(([x,y])=>[-x,y]), turns=c=>[c,turn(c),turn(turn(c)),turn(turn(turn(c)))];
function place(c,lean=0) {
   
  const mx=Math.min(...c.map(p=>p[0])), my=Math.min(...c.map(p=>p[1])), [dx,dy]=c[0];
  const cells=c.map(([x,y])=>[x-mx,y-my]).sort((a,b)=>a[1]-b[1]||a[0]-b[0]);
  return {cells,mark:[dx-mx,dy-my],lean};
}
const loose=a=>[a.mark,...a.cells.filter(p=>!same(p,a.mark))], outline=a=>JSON.stringify(a.cells);
const wide=a=>[0,1].map(i=>Math.max(...a.cells.map(p=>p[i]))+1);
const quarters=(a,b)=>turns(loose(a)).findIndex(c=>same(place(c),b));
const SIDES=[[1,0],[-1,0],[0,1],[0,-1]];
 
function grow(n,R,across=p=>p) {
  const c=[], put=p=>{ for (const q of [p,across(p)]) if (!c.some(o=>same(o,q))) c.push(q); };
  put([0,0]);
  while (c.length<n) { const [x,y]=R.pick(c), [dx,dy]=R.pick(SIDES); put([x+dx,y+dy]); }
  return c;
}
function flat(level,R) {
  const across=R.pick([([x,y])=>[-x,y],([x,y])=>[-1-x,y],([x,y])=>[y,x]]), c=level ? grow(7,R) : grow(R.pick([4,5,5,6,6,6]),R,across);
  const mark=R.pick(c), all=turns([mark,...c.filter(p=>p!==mark)]).map(v=>place(v)), mirrored=turns(flip(loose(all[0]))).map(v=>place(v)), [w,h]=wide(all[0]);
   
  if (c.length>7-!level || w>4 || h>4 || new Set([...all,...mirrored].map(v=>JSON.stringify(v))).size!==8) return null;
  if (!level) {
    const answer=R.pick(mirrored), twin=all.find(v=>outline(v)===outline(answer)), back=place(flip(loose(answer)));
    if (!twin || new Set(all.map(outline)).size<4) return null;
    const rest=R.shuffle(all.filter(v=>v!==twin)).slice(0,2), other=rest.find(v=>quarters(back,v));
    return {data:{u:21,other,spin:quarters(back,other)<3 ? 1 : 3},answer,wrong:[twin,...rest]};
  }
  const far=Math.max(...all[0].cells.flatMap(([x,y])=>[0,1,2,3].map(k=>Math.hypot(x+(k&1)-w/2,y+(k>>1)-h/2))));
  if (far>2.55 || all.some(v=>mirrored.some(m=>outline(m)===outline(v)))) return null;
   
  const lean=[], angles=R.shuffle(R.list(24,i=>i*15).filter(v=>v%90)), gap=(v,all)=>Math.min((v%all+all)%all,all-(v%all+all)%all);
  for (const v of angles) if (lean.length<3 && lean.every(o=>gap(v-o,360)>=45)) lean.push(v);
  const own=angles.find(v=>lean.every(o=>gap(v+o,180)>=30 && gap(v-o,360)>=30));
  if (lean.length<3 || own===undefined) return null;
  const wrong=lean.map(v=>({...all[0],lean:v}));
  return {data:{u:18.6,other:wrong[0],spin:(lean[0]+own)%360<=180 ? 1 : 3},answer:{...mirrored[0],lean:own},wrong};
}
const f=v=>+v.toFixed(2);
 
function edge(cells) {
  const sides=cells.flatMap(([x,y])=>[[x,y,x+1,y],[x+1,y,x+1,y+1],[x+1,y+1,x,y+1],[x,y+1,x,y]]), loops=[];
  const left=sides.filter(([a,b,c,d])=>!sides.some(s=>same(s,[c,d,a,b])));
  while (left.length) {
    const loop=[left.shift()];
    for (let i;(i=left.findIndex(s=>s[0]===loop[loop.length-1][2] && s[1]===loop[loop.length-1][3]))>=0;) loop.push(...left.splice(i,1));
    loops.push(loop.map(s=>s.slice(0,2)));
  }
  return loops;
}
function page(a,u,A) {
  const [w,h]=wide(a), x0=50-w*u/2, y0=50-h*u/2;
  const body=`<path d="${edge(a.cells).map(loop=>`M${loop.map(([x,y])=>f(x0+x*u)+' '+f(y0+y*u)).join('L')}Z`).join('')}" fill="${A.teal}"/>`
    +A.dot(f(x0+(a.mark[0]+.5)*u),f(y0+(a.mark[1]+.5)*u),f(u*.27),A.paper);
  return a.lean ? `<g transform="rotate(${a.lean} 50 50)">${body}</g>` : body;
}

 
 
const YAW=29.5*Math.PI/180, TILT=33*Math.PI/180, [sy,cy,st,ct]=[Math.sin(YAW),Math.cos(YAW),Math.sin(TILT),Math.cos(TILT)];
const EYE=[sy*ct,cy*ct,st], flatten=([x,y,z])=>[x*cy-y*sy,(x*sy+y*cy)*st-z*ct];
const UNIT=[[1,0,0],[0,1,0],[0,0,1]], add=(a,b,k=1)=>a.map((v,i)=>v+k*b[i]), dot=(a,b)=>a.reduce((n,v,i)=>n+v*b[i],0);
 
const WAYS=[[0,1,2],[1,2,0],[2,0,1],[0,2,1],[2,1,0],[1,0,2]].flatMap((axis,k)=>Array.from({length:8},(_,n)=>{
  const sign=[n&1 ? -1 : 1,n&2 ? -1 : 1,n&4 ? -1 : 1];
  return {axis,sign,hand:(k<3 ? 1 : -1)*sign[0]*sign[1]*sign[2]};
}));
 
const shades=[];
function shade(x,y,z) {
  const d=[x,y,z], key=(x*7+y)*7+z;
  return shades[key]|| (shades[key] =[0,1,2].map(side=>{
    let bits=0;
    for (let k=0;k<16;k++) {
      const p=[0,0,0]; p[side]=1; p[(side+1)%3]=(k%4+.5)/4; p[(side+2)%3]=((k>>2)+.5)/4;
      if (Math.max(1e-6,...d.map((v,i)=>(v-p[i])/EYE[i]))<Math.min(...d.map((v,i)=>(v+1-p[i])/EYE[i]))-1e-6) bits|=1<<k;
    }
    return bits;
  }));
}
const count=n=>{ let c=0; for (;n;n&=n-1) c++; return c; };
 
 
const readable=c=>c.every((p,i)=>{
  const hidden=[0,0,0], far=[0,0,0];
  for (let j=0;j<c.length;j++) {
    const x=c[j][0]-p[0], y=c[j][1]-p[1], z=c[j][2]-p[2];
    if (j===i || x<0 || y<0 || z<0) continue;
    const s=shade(x,y,z);
    for (let k=0;k<3;k++) { hidden[k]|=s[k]; if (Math.abs(i-j)>1) far[k]|=s[k]; }
  }
  return count(hidden[0])+count(hidden[1])+count(hidden[2])<=37 && count(far[0])+count(far[1])+count(far[2])<=11;
});
const views=new Map();    
function space(R) {
   
  const n=R.pick([3,4,4]), long=R.list(n,()=>1), way=[UNIT[0],UNIT[1]], c=[[0,0,0]];
  for (let k=n;k<6;) { const i=R.rand(n); if (long[i]<3) { long[i]++; k++; } }
  while (way.length<n) { const d=UNIT[R.rand(3)].map(v=>v*(R.coin() ? 1 : -1)); if (!dot(d,way[way.length-1])) way.push(d); }
  way.forEach((d,i)=>{ for (let k=0;k<long[i];k++) c.push(add(c[c.length-1],d)); });
   
   
  if (!way.some(d=>d[2]) || way.some((d,i)=>i>1 && dot(d,way[i-2])<0 && long[i-1]<3)) return null;
   
  if (c.some((p,i)=>c.some((q,j)=>j>i+3 && Math.max(...add(p,q,-1).map(Math.abs))<2))) return null;
  const key=JSON.stringify(c);
  if (!views.has(key)) views.set(key,WAYS.map(w=>{
    const v=w.axis.map((a,i)=>{ const line=c.map(p=>p[a]*w.sign[i]), least=Math.min(...line); return line.map(n=>n-least); });
    return {...w,cubes:c.map((_,i)=>[v[0][i],v[1][i],v[2][i]])};
  }).filter(v=>readable(v.cubes)));
   
   
  const stay=(a,b)=>[0,1,2].map(i=>a.axis[i]===b.axis[i] ? a.sign[i]*b.sign[i] : 0), sum=v=>v[0]+v[1]+v[2];
  const apart=(a,b)=>{ const v=stay(a,b); return sum(v)===0 || sum(v)===-1 && v.includes(0); };
  const hand=R.coin() ? 1 : -1, all=R.shuffle(views.get(key)), three=all.filter(v=>v.hand===hand), odd=all.filter(v=>v.hand!==hand);
  for (const a of three) for (const b of three) if (apart(a,b)) for (const d of three) if (apart(a,d) && apart(b,d)) {
    const answer=odd.find(o=>[a,b,d].every(v=>sum(stay(o,v))!==1));
    if (!answer) continue;
    const u=Math.min(21,...[answer,a,b,d].map(v=>{ const {w,h}=extent(v.cubes); return 95/Math.max(w,h); }));
    const [first,...rest]=[answer,a,b,d].map(v=>({cubes:v.cubes}));
    return {data:{u:f(u),other:rest[0],spin:1},answer:first,wrong:rest};
  }
  return null;
}
function extent(c) {
  const at=c.flatMap(p=>[0,1,2,3,4,5,6,7].map(k=>flatten(add(p,[k&1,k>>1&1,k>>2])))), [x0,x1,y0,y1]=[0,1].flatMap(i=>[Math.min(...at.map(q=>q[i])),Math.max(...at.map(q=>q[i]))]);
  return {w:x1-x0,h:y1-y0,x:(x0+x1)/2,y:(y0+y1)/2};
}
const TONES=[['#0f4a3d','#1d6f5d','#5e9c8a'],['#8a5a17','#a96d1c','#c98f35']];
function solid(c,u,A) {
  const mid=extent(c), at=p=>{ const [x,y]=flatten(p); return f(50+(x-mid.x)*u)+' '+f(50+(y-mid.y)*u); };
   
  const art=c.map((p,i)=>[p,TONES[i ? 0 : 1]]).sort((a,b)=>dot(a[0],EYE)-dot(b[0],EYE)).flatMap(([p,tone])=>UNIT.map((d,side)=>{
    const o=add(p,d), a=UNIT[(side+1)%3], b=UNIT[(side+2)%3];
    if (c.some(q=>q[0]===o[0] && q[1]===o[1] && q[2]===o[2])) return '';
     
    const dots=tone!==TONES[1] ? '' : `<circle r=".25" fill="${A.paper}" stroke="none" transform="matrix(${[a,b].map(v=>flatten(v).map(n=>f(n*u)).join(' ')).join(' ')} ${at(add(add(o,a,.5),b,.5))})"/>`;
    return `<path d="M${at(o)}L${at(add(o,a))}L${at(add(add(o,a),b))}L${at(add(o,b))}Z" fill="${tone[side]}"/>`+dots;
  }));
  return `<g stroke="${A.paper}" stroke-width="1.6" stroke-linejoin="round">${art.join('')}</g>`;
}

 
 
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const bends=c=>{ const s=c.slice(1).map((p,i)=>add(p,c[i],-1)); return s.map((a,i)=>s.slice(0,i).map((b,j)=>{ const n=cross(a,b); return [dot(a,b),...s.slice(0,j).map(d=>dot(n,d))]; })).join('|'); };

const draw=(a,u,A)=>a.cubes ? solid(a.cubes,u,A) : page(a,u,A);
export default {
  id:'intruder', family:'patterns', levels:[0,1,2],
  make:(level,R)=>level<2 ? flat(level,R) : space(R),
   
  among(data,choices) {
    const names=choices.map(a=>a.cubes ? bends(a.cubes) : turns(loose(a)).map(c=>JSON.stringify(place(c))).sort()[0]);
    return names.flatMap((n,i)=>names.indexOf(n)===names.lastIndexOf(n) ? [i] : []);
  },
  clue:()=>'',
  card:(data,a,A)=>draw(a,data.u,A),
   
  solution:(data,a,A)=>A.svg(436,100,draw(a,data.u,A)+A.sign('⇆',134)+A.at(168,0,1,`<g transform="translate(100 0) scale(-1 1)">${draw(a,data.u,A)}</g>`)
    +A.at(282,30,.4,A.arrow(data.spin))+A.at(336,0,1,draw(data.other,data.u,A))).replace('<svg ','<svg style="max-height:none" '),
   
  thumb:A=>[0,90,0,180].map((turned,i)=>`<g transform="translate(${3+i%2*50} ${3+(i>>1)*50}) scale(.44) rotate(${turned} 50 50)${i===2 ? ' translate(100 0) scale(-1 1)' : ''}"><path d="M14 4H50V60H86V96H14Z" fill="${i===2 ? A.red : A.teal}"/></g>`).join('')
};
