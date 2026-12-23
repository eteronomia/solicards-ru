 
 
 
const W=350, H=202, DRUM=16;
const PLAN=[
  {wheels:3, belts:0, m:8,   teeth:[8,13], air:14, wide:225},
  {wheels:8, belts:2, m:4.7, teeth:[9,13], air:8,  wide:290}
];
 
const on=(b,i)=>b[0]===i || b[1]===i;
const far=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const tip=(w,m)=>m*(w[2]/2+.85);
 
function off(p,a,b) {
  const [x,y]=[b[0]-a[0],b[1]-a[1]], t=Math.max(0,Math.min(1,((p[0]-a[0])*x+(p[1]-a[1])*y)/(x*x+y*y)));
  return far(p,[a[0]+t*x,a[1]+t*y]);
}
const side=(a,b,c)=>Math.sign((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]));
const meet=(a,b,c,d)=>side(a,b,c)!==side(a,b,d) && side(c,d,a)!==side(c,d,b);
const apart=(a,b,c,d)=>meet(a,b,c,d) ? 0 : Math.min(off(a,c,d),off(b,c,d),off(c,a,b),off(d,a,b));
 
function joints({m,wheels,belts}) {
  const out=belts.map(([i,j,c])=>[i,j,c?-1:1,'belt']);
  wheels.forEach((a,i)=>wheels.forEach((b,j)=>{ if (j<i && Math.abs(far(a,b)-m*(a[2]+b[2])/2)<.5) out.push([j,i,-1,'teeth']); }));
  return out;
}
 
function walk(data,from,js=joints(data)) {
  const ways={[from]:{way:[from],dir:1,by:[]}}, line=[from];
  for (const i of line) for (const [a,b,s,how] of js) {
    const j=a===i ? b : b===i ? a : -1;
    if (j<0 || ways[j]) continue;
    ways[j]={way:[...ways[i].way,j],dir:ways[i].dir*s,by:[...ways[i].by,how==='teeth' ? how : s<0 ? 'crossed' : 'open']};
    line.push(j);
  }
  return ways;
}
const say=d=>d>0 ? 'R' : 'L';

function build(level,R) {
  const p=PLAN[level], {m}=p, wheels=[], belts=[], links=[];
  const size=()=>R.between(...p.teeth);
  const need=R.shuffle(Array.from({length:p.wheels-1},(_,i)=>i>0 && i<=p.belts));
  let box=[0,0,0,0];
  const fits=(w,ex,axis)=>{
    const r=tip(w,m), b=[Math.min(box[0],w[0]-r),Math.min(box[1],w[1]-r),Math.max(box[2],w[0]+r),Math.max(box[3],w[1]+r)];
    if (b[2]-b[0]>W-6 || b[3]-b[1]>H-6) return null;
    if (wheels.some((v,i)=>i!==ex && far(v,w)<r+tip(v,m)+p.air)) return null;
    if (belts.some(([i,j])=>off(w,wheels[i],wheels[j])<r+DRUM+p.air)) return null;
    if (axis && (wheels.some((v,i)=>i!==ex && off(v,wheels[ex],w)<tip(v,m)+DRUM+p.air)
      || belts.some(([i,j])=>apart(wheels[i],wheels[j],wheels[ex],w)<2*DRUM+p.air+4))) return null;
    return b;
  };
  const first=[0,0,size()], r0=tip(first,m); wheels.push(first); box=[-r0,-r0,r0,r0];
  for (const belt of need) {
    let done=false;
    for (let t=0;t<30 && !done;t++) {
      const ex=R.rand(wheels.length), v=wheels[ex], n=size(), a=R.rand(360)*Math.PI/180;
      if (links.filter(l=>l.includes(ex)).length>2 || (belt && (n<10 || v[2]<10 || belts.some(b=>on(b,ex))))) continue;
       
      const d=belt ? 2*Math.max(tip(v,m),m*(n/2+.85))+20+R.rand(18) : m*(v[2]+n)/2;
      const w=[v[0]+d*Math.cos(a),v[1]+d*Math.sin(a),n], b=fits(w,ex,belt);
      if (!b) continue;
      if (belt) belts.push([ex,wheels.length,R.rand(2)]);
      links.push([ex,wheels.length]); wheels.push(w); box=b; done=true;
    }
    if (!done) return null;
  }
  if (box[2]-box[0]<p.wide || (level && !wheels.some((_,i)=>links.filter(l=>l.includes(i)).length>2))) return null;
  const dx=W/2-(box[0]+box[2])/2, dy=3-box[1], round=n=>Math.round(n*100)/100;
  return {m,h:Math.ceil(box[3]-box[1]+6),wheels:wheels.map(([x,y,n])=>[round(x+dx),round(y+dy),n]),belts};
}
export default {
  id:'gears', family:'machines',
   
  levels:[0,1],
  make(level,R) {
    level=Math.min(level,1);
     
    const coin=()=>R.list(5,()=>R.rand(2)).reduce((p,n)=>p^n,0)===1, same=coin(), dir=coin() ? 1 : -1;
    for (let t=0;t<60;t++) {
      const data=build(level,R);
      if (!data) continue;
      const all=data.wheels.map((_,i)=>i), js=joints(data), good=[];
      for (const d of all) {
         
        if (data.wheels[d][2]<(level ? 10 : 9) || data.belts.some(b=>on(b,d))) continue;
        const ways=walk(data,d,js);
        for (const a of all) for (const b of all) {
          if (a===d || b===d || a===b || data.wheels[a][0]>data.wheels[b][0] || (ways[a].dir===ways[b].dir)!==same) continue;
          const [x,y]=[a,b].map(i=>ways[i].by), steps=x.length+y.length;
          if (Math.max(x.length,y.length)>5) continue;
           
          if (level && (steps<7 || Math.max(x.length,y.length)<4 || Math.min(x.length,y.length)<2 || !data.belts.every(([i,j])=>[a,b].some(k=>ways[k].way.includes(i) && ways[k].way.includes(j))))) continue;
          good.push([d,a,b]);
        }
      }
      if (!good.length) continue;
      const [d,a,b]=R.pick(good), ways=walk(data,d,js), by=[...ways[a].by,...ways[b].by];
      const answer=say(ways[a].dir*dir)+say(ways[b].dir*dir), open=by.includes('open'), crossed=by.includes('crossed');
      return {data:{...data,drive:[d,dir],marks:[a,b]},answer,wrong:R.shuffle(['RR','RL','LR','LL'].filter(v=>v!==answer)),
        why:open && crossed ? 'both' : open ? 'open' : crossed ? 'crossed' : 'teeth'};
    }
    return null;
  },
  accepts(data,a) {
    const ways=walk(data,data.drive[0]);
    return data.marks.map(i=>say(ways[i].dir*data.drive[1])).join('')===a;
  },
  clue(data,A) {
    const {m,h,wheels,belts,drive,marks}=data, turn=phases(data);
    const art=wheels.map(([x,y,n],i)=>{
      const k=marks.indexOf(i), hub=belts.some(b=>on(b,i));
      return gear(x,y,n,m,turn[i],i===drive[0] ? A.teal : k<0 ? PALE : [A.red,A.gold][k],A.ink)
        +(i===drive[0] ? turning(x,y,m*(n/2-1)*.64,drive[1],A.paper,m<5 ? 3.4 : m*.66) : k<0 ? A.dot(x,y,hub ? 3.5 : m*.75,A.ink) : '');
    });
    const letters=marks.map((i,k)=>{
      const [x,y,n]=wheels[i], s=Math.min(m*n*.42,30)*(belts.some(b=>on(b,i)) ? 0 : 1) || 20;
      return A.text('AB'[k],x,y+s*.35,s,A.paper);
    });
    return A.svg(W,h,art.join('')+belts.map(([i,j,c])=>belt(wheels[i],wheels[j],DRUM,c,A.ink,4)).join('')+letters.join(''));
  },
  card(data,a,A) {
     
    return [0,1].map(k=>hand(A,32.5+k*35,36+k*41,a[k]==='R' ? 1 : -1,k)).join('');
  },
   
  solution(data,answer,A) {
    const ways=walk(data,data.drive[0]), [a,b]=data.marks.map(i=>ways[i]);
    if (a.way[1]!==b.way[1] && a.way.length+b.way.length<7)
      return line(data,ways,[...a.way.slice(1).reverse(),...b.way],A);
     
    const [long,short]=a.way.length>b.way.length ? [a.way,b.way] : [b.way,a.way];
    if (short.every((i,k)=>long[k]===i)) return line(data,ways,long,A);
     
    const wide=Math.max(length(data,a.way),length(data,b.way));
    return [a,b].map(w=>'<div>'+line(data,ways,w.way,A,wide)+'</div>').join('');
  },
  thumb(A) {
    const a=-.76, X=35, Y=64, x=X+49.6*Math.cos(a), y=Y+49.6*Math.sin(a);
    return gear(X,Y,9,6.2,0,A.teal,A.teal)+turning(X,Y,11.8,1,A.paper,4.4)+gear(x,y,7,6.2,phase(0,9,a,7),A.red,A.red)+A.dot(x,y,6.5,A.paper);
  }
};

 
const PALE='#ead9b4';
const at=(x,y,r,a)=>Math.round((x+r*Math.cos(a))*100)/100+' '+Math.round((y+r*Math.sin(a))*100)/100;
 
function outline(x,y,n,m,turn) {
  const step=2*Math.PI/n, r=m*n/2, d=[];
  for (let i=0;i<n;i++) for (const [q,k] of [[r-m*.95,-.285],[r+m*.82,-.115],[r+m*.82,.115],[r-m*.95,.285]]) d.push(at(x,y,q,turn+(i+k)*step));
  return `d="M${d.join('L')}Z"`;
}
const painted=(shape,fill,edge)=>`<path ${shape} fill="${fill}" stroke="${edge}" stroke-width="1.6" stroke-linejoin="round"/>`;
const gear=(x,y,n,m,turn,fill,edge)=>painted(outline(x,y,n,m,turn),fill,edge);
 
function phase(turn,n,way,next) {
  const t=(way-turn)*n/2/Math.PI;
  return way+Math.PI+(t-.5)*2*Math.PI/next;
}
function phases(data) {
  const turn=[], {wheels}=data, js=joints(data);
  wheels.forEach((_,s)=>{
    if (turn[s]!==undefined) return;
    turn[s]=0;
    const line=[s];
    for (const i of line) for (const [a,b,,how] of js) {
      const j=a===i ? b : b===i ? a : -1;
      if (j<0 || how!=='teeth' || turn[j]!==undefined) continue;
      turn[j]=phase(turn[i],wheels[i][2],Math.atan2(wheels[j][1]-wheels[i][1],wheels[j][0]-wheels[i][0]),wheels[j][2]);
      line.push(j);
    }
  });
  return turn;
}
 
function turning(x,y,r,dir,colour,w) {
  const p=(q,a)=>at(x,y,q,-Math.PI/2+dir*a), end=1.5, h=w*1.65;
   
  const lean=h/r*.5, tipx=x+r*Math.cos(-Math.PI/2+dir*end), tipy=y+r*Math.sin(-Math.PI/2+dir*end);
  const wing=k=>{ const a=-Math.PI/2+dir*(end+Math.PI/2-lean)+Math.PI+k*.76; return at(tipx,tipy,h,a); };
  return `<path d="M${p(r,-1.95)}A${r.toFixed(2)} ${r.toFixed(2)} 0 1 ${dir>0?1:0} ${p(r,end)}M${wing(-1)}L${p(r,end)}L${wing(1)}" fill="none" stroke="${colour}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
}
 
function belt(p,q,r,crossed,colour,w) {
  const way=Math.atan2(q[1]-p[1],q[0]-p[0]), b=crossed ? Math.acos(2*r/far(p,q)) : Math.PI/2;
  const P=k=>at(p[0],p[1],r,way+k*b), Q=k=>at(q[0],q[1],r,crossed ? way+Math.PI+k*b : way+k*b), big=crossed ? 1 : 0;
   
  return `<path d="M${P(-1)}L${Q(-1)}A${r} ${r} 0 ${big} ${1-big} ${Q(1)}L${P(1)}A${r} ${r} 0 ${big} 1 ${P(-1)}Z" fill="none" stroke="${colour}" stroke-width="${w}" stroke-linejoin="round"/>`;
}
 
const hand=(A,x,y,dir,k)=>A.text('AB'[k],x,y+9.5,27,[A.red,A.gold][k])+turning(x,y,22.5,dir,A.ink,5.2);
const belted=(data,i,j)=>data.belts.find(b=>on(b,i) && on(b,j));
const length=(data,way)=>way.slice(1).reduce((x,i,k)=>x+(belted(data,i,way[k]) ? 112 : 66),80);
 
const row={m:6.6,n:10}, stand=[0,1].map(k=>outline(0,0,row.n,row.m,k*Math.PI/row.n));
function line(data,ways,way,A,wide=length(data,way)) {
  const {drive,marks}=data, r=row.m*row.n/2, x=[40], turn=[1];
  way.slice(1).forEach((i,k)=>{
    const gap=belted(data,i,way[k]);
    x.push(x[k]+(gap ? 112 : 66)); turn.push(gap ? 1 : 1-turn[k]);
  });
  const y=r+8, art=way.map((i,k)=>{
    const mark=marks.indexOf(i), dir=ways[i].dir*drive[1];
    return painted(`transform="translate(${x[k]} ${y})" ${stand[turn[k]]}`,i===drive[0] ? A.teal : mark<0 ? PALE : [A.red,A.gold][mark],A.ink)
      +(mark<0 ? '' : A.text('AB'[mark],x[k],y+7.5,21,A.paper))+turning(x[k],y,18.5,dir,mark<0 && i!==drive[0] ? A.ink : A.paper,4.6);
  });
  const bands=way.slice(1).map((i,k)=>{
    const b=belted(data,i,way[k]);
    return b ? belt([x[k],y],[x[k+1],y],21,b[2],A.ink,4.6) : '';
  });
  return A.svg(wide,2*y,bands.join('')+art.join(''));
}
