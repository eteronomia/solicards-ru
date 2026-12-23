 
 
 
 
 
 
 
 
const STEPS=[[1,0],[0,1],[1,1],[-1,1]];
const LEVELS=[
  {w:4,h:3,u:62,units:[6,6,7],sides:[4,6],inside:0,most:1,thin:.3,gaps:3,own:[5,9.5],time:[8,13.5]},
  {w:6,h:4,u:49,units:[7,8],sides:[5,7],inside:1,most:5,thin:.18,gaps:2,own:[9,20],time:[22,30]},
  {w:8,h:5,u:40,units:[9,10],sides:[6,9],inside:2,most:12,thin:.09,gaps:3,own:[21,40],time:[50,66]}
];
const far=(a,b)=>Math.max(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1])), eq=(a,b)=>a[0]===b[0]&&a[1]===b[1];
 
function slot(W,H,x,y,X,Y) {
  if (y>Y || y===Y&&x>X) { const a=x, b=y; x=X; y=Y; X=a; Y=b; }
  if (x<0||X<0||x>=W||X>=W||y<0||Y>=H) return -1;
  return (y*W+x)*4+(y===Y ? 0 : X===x ? 1 : X>x ? 2 : 3);
}
const open=d=>{ const net=new Uint8Array((d.w+1)*(d.h+1)*4); [...d.net].forEach((c,i)=>{ const v=parseInt(c,16); for (let k=0;k<4;k++) net[i*4+k]=v>>k&1; }); return net; };
 
function lies(net,w,h,a,m) {
  const W=w+1, at=[], r=a.ring, n=r.length, big=Math.max(Math.abs(m[0]),Math.abs(m[1])), xs=[], ys=[]; let x0=99,y0=99,x1=-99,y1=-99;
  for (let i=0;i<n;i++) {
    const x=xs[i]=m[0]*r[i][0]+m[1]*r[i][1], y=ys[i]=m[2]*r[i][0]+m[3]*r[i][1];
    if (x<x0) x0=x; if (x>x1) x1=x; if (y<y0) y0=y; if (y>y1) y1=y;
  }
  if (x1-x0>w || y1-y0>h) return false;
  for (let i=0;i<n;i++) {
    const j=i+1===n ? 0 : i+1, dx=(xs[j]-xs[i])/big, dy=(ys[j]-ys[i])/big;
    for (let k=0;k<big;k++) at.push(slot(W,h+1,xs[i]-x0+k*dx,ys[i]-y0+k*dy,xs[i]-x0+(k+1)*dx,ys[i]-y0+(k+1)*dy));
  }
  for (let y=0;y<=h-y1+y0;y++) for (let x=0;x<=w-x1+x0;x++) {
    const move=(y*W+x)*4; let i=0; while (i<at.length && net[at[i]+move]) i++;
    if (i===at.length) return true;
  }
  return false;
}
const WAYS=[[1,0,0,1],[0,-1,1,0],[-1,0,0,-1],[0,1,-1,0],[-1,0,0,1],[1,0,0,-1],[0,1,1,0],[0,-1,-1,0]];
 
const OTHER=[...WAYS.slice(1),[2,0,0,2]];
const elsewhere=(net,w,h,a)=>OTHER.some(m=>lies(net,w,h,a,m));
const inside=(ring,x,y)=>{
  let v=false;
  for (let i=0,j=ring.length-1;i<ring.length;j=i++) {
    const p=ring[i], q=ring[j];
    if ((p[1]>y)!==(q[1]>y) && x<(q[0]-p[0])*(y-p[1])/(q[1]-p[1])+p[0]) v=!v;
  }
  return v;
};
 
const cross=(p,q,r,s)=>p[0]+q[0]===r[0]+s[0] && p[1]+q[1]===r[1]+s[1];
function sound(ring) {
  const n=ring.length; let x0=99, y0=99, x1=-99, y1=-99;
  for (let i=0;i<n;i++) { const p=ring[i]; if (p[0]<x0) x0=p[0]; if (p[0]>x1) x1=p[0]; if (p[1]<y0) y0=p[1]; if (p[1]>y1) y1=p[1]; }
  if (x1-x0>3 || y1-y0>3) return false;
  for (let i=0;i<n;i++) {
    const p=ring[i], q=ring[i+1===n ? 0 : i+1];
    if (far(p,q)!==1) return false;
    for (let j=i+1;j<n;j++) if (eq(p,ring[j]) || cross(p,q,ring[j],ring[j+1===n ? 0 : j+1])) return false;
  }
  return true;
}
 
function measure(ring) {
  const n=ring.length; let bends=0, twice=0, slant=0;
  for (let i=0;i<n;i++) {
    const o=ring[i ? i-1 : n-1], p=ring[i], q=ring[i+1===n ? 0 : i+1];
    if (o[0]+q[0]!==2*p[0] || o[1]+q[1]!==2*p[1]) bends++;
    if (p[0]!==q[0] && p[1]!==q[1]) slant++;
    twice+=p[0]*q[1]-q[0]*p[1];
  }
  return [slant,Math.abs(twice)/2,bends];
}
 
 
function tidy(ring) {
  const n=ring.length, r=[]; let x=99, y=99, k=0;
  for (let i=0;i<n;i++) { const p=ring[i], o=ring[k]; if (p[0]<x) x=p[0]; if (p[1]<y) y=p[1]; if (p[1]<o[1] || p[1]===o[1]&&p[0]<o[0]) k=i; }
  const a=ring[(k+1)%n], b=ring[(k+n-1)%n], way=a[1]*10+a[0]>b[1]*10+b[0] ? n-1 : 1;
  for (let i=0;i<n;i++) { const p=ring[(k+i*way)%n]; r.push([p[0]-x,p[1]-y]); }
  return {ring:r};
}
const name=a=>{ let s=''; for (const p of a.ring) s+=p[0]*4+p[1]+' '; return s; };
 
const twins=(a,b)=>{ const s=name(b); return WAYS.some(([p,q,r,t])=>name(tidy(a.ring.map(([x,y])=>[p*x+q*y,r*x+t*y])))===s); };

 
 
function weave({w,h,thin},R) {
  const W=w+1, H=h+1, net=new Uint8Array(W*H*4), half=R.rand(4)===0;
  const other=half ? ([x,y])=>[w-x,h-y] : ([x,y])=>[w-x,y];
  const pair=(x,y,X,Y)=>[slot(W,H,x,y,X,Y),slot(W,H,...other([x,y]),...other([X,Y]))];
  for (let y=0;y<H;y++) for (let x=0;x<W;x++) {
    if (x<w) net[slot(W,H,x,y,x+1,y)]=1;
    if (y<h) net[slot(W,H,x,y,x,y+1)]=1;
  }
  const odd=R.coin();
  for (let y=0;y<h;y++) for (let x=0;x<w;x++) {
    const a=slot(W,H,x,y,x+1,y+1), b=slot(W,H,x+1,y,x,y+1);
    if (net[a]||net[b]) continue;
     
    const down=((x+y)%2===0)===odd !== (R.rand(100)<26);
    for (const s of down ? pair(x,y,x+1,y+1) : pair(x+1,y,x,y+1)) net[s]=1;
  }
  const deg=(x,y)=>{ let n=0; for (let i=-1;i<2;i++) for (let j=-1;j<2;j++) if (i||j) { const s=slot(W,H,x,y,x+i,y+j); if (s>=0&&net[s]) n++; } return n; };
  const list=[];
  for (let y=0;y<H;y++) for (let x=0;x<W;x++) STEPS.forEach(([i,j],k)=>{
    const s=slot(W,H,x,y,x+i,y+j), frame=k===0&&(y===0||y===h) || k===1&&(x===0||x===w);
    if (s>=0 && net[s] && !frame) list.push([x,y,x+i,y+j]);
  });
  let out=Math.round(list.length*thin*(1+R.rand(50)/100));
  for (const l of R.shuffle(list)) {
    if (out<=0) break;
     
    if (l[0]!==l[2] && l[1]!==l[3] && R.rand(3)) continue;
    const s=pair(...l); if (!net[s[0]]) continue;
    for (const v of s) net[v]=0;
    const ends=[[l[0],l[1]],[l[2],l[3]]];
    if ([...ends,...ends.map(other)].some(p=>deg(...p)<3 && !((p[0]===0||p[0]===w)&&(p[1]===0||p[1]===h)))) for (const v of s) net[v]=1;
    else out-=s[0]===s[1] ? 1 : 2;
  }
  return net;
}
 
const ROUND=[1,0, 1,1, 0,1, -1,1, -1,0, -1,-1, 0,-1, 1,-1];
function find(net,w,h,n,fine,R) {
  const sx=R.rand(w+1), sy=R.rand(h+1), from=R.rand(8), step=R.pick([1,3,5,7]), W=w+1, ring=[[sx,sy]]; let tries=0, found=false;
  while (ring.length<n) ring.push([0,0]);
   
  const list=[0,2,1,3,-4,-4*W-2,-4*W+1,-4*W+7];
   
  const go=(m,x,y,x0,x1,y0,y1)=>{
    const left=n-m;
    if (++tries>240) return true;
    if (!left) {
       
      return found=Math.abs(x-sx)<2 && Math.abs(y-sy)<2 && net[slot(W,h+1,x,y,sx,sy)]===1 && fine(ring);
    }
    for (let k=0;k<8;k++) {
      const d=(from+m*3+k*step)%8, X=x+ROUND[2*d], Y=y+ROUND[2*d+1];
      if (X<0 || Y<0 || X>w || Y>h || X-sx>left || sx-X>left || Y-sy>left || sy-Y>left) continue;
      if (!net[(y*W+x)*4+list[d]] || X-x0>3 || x1-X>3 || Y-y0>3 || y1-Y>3) continue;
      let i=0; while (i<m && (ring[i][0]!==X || ring[i][1]!==Y)) i++;
      if (i<m) continue;
      ring[m][0]=X; ring[m][1]=Y;
      if (go(m+1,X,Y,X<x0 ? X : x0,X>x1 ? X : x1,Y<y0 ? Y : y0,Y>y1 ? Y : y1)) return true;
    }
    return false;
  };
  go(1,sx,sy,sx,sx,sy,sy);
  return found ? ring : null;
}
 
function change(a,R) {
  const n=a.ring.length, i=R.rand(n), p=a.ring.at(i-1), q=a.ring[(i+1)%n], old=a.ring[i], to=[];
  for (let x=p[0]-1;x<p[0]+2;x++) for (let y=p[1]-1;y<p[1]+2;y++)
    if (Math.max(Math.abs(x-q[0]),Math.abs(y-q[1]))===1 && (x!==old[0]||y!==old[1]) && (x!==p[0]||y!==p[1])) to.push([x,y]);
  if (!to.length) return null;
  const ring=a.ring.slice(); ring[i]=R.pick(to);
  return sound(ring) ? tidy(ring) : null;
}
 
 
 
 
function survey(net,w,h,a) {
  const r=a.ring, n=r.length, W=w+1, at=[], side=[], full=[]; let c=0, wide=0, high=0, time=.7, least=99, s=0;
  const bend=i=>{ const o=r[i], p=r[i ? i-1 : n-1], q=r[i+1===n ? 0 : i+1]; return p[0]+q[0]!==2*o[0] || p[1]+q[1]!==2*o[1]; };
  while (!bend(s)) s++;
  for (let k=0;k<n;k++) {
    const i=(s+k)%n, p=r[i], q=r[(i+1)%n];
    if (bend(i)) c++; if (p[0]>wide) wide=p[0]; if (p[1]>high) high=p[1];
    at.push(slot(W,h+1,p[0],p[1],q[0],q[1])); side.push(c);
  }
  for (let y=0;y<=h-high;y++) for (let x=0;x<=w-wide;x++) {
    const move=(y*W+x)*4; let miss=0, broken=0, last=0;
    for (let k=0;k<n;k++) if (!net[at[k]+move]) { miss++; if (side[k]!==last) { broken++; last=side[k]; } }
    if (miss<least) least=miss;
    if (!miss) { full.push([x,y]); time+=1+c; } else if (miss<n*.7) time+=.5*(1-miss/n/.7)**1.5*(1+(c+1)/(broken+1));
  }
  return {time,least,full};
}
 
 
function trio(all,of,fits,R) {
  const n=all.length, sets=[], least=all.every(x=>x.of[1]>=of[1]); let most=0;
  for (let i=0;i<n;i++) for (let j=i+1;j<n;j++) for (let k=j+1;k<n;k++) {
    const t=[all[i],all[j],all[k]];
    if (fits(t) && of.every((v,m)=>t.some(x=>x.of[m]<=v) && t.some(x=>x.of[m]>=v))) {
      const same=least ? t.filter(x=>x.of[1]===of[1]).length : 0;
      if (same>most) { most=same; sets.length=0; }
      if (same===most) sets.push(t.map(x=>x.a));
    }
  }
  return sets.length ? R.pick(sets) : [];
}
const path=(a,u,x,y)=>'M'+a.ring.map(p=>(x+p[0]*u)+' '+(y+p[1]*u)).join('L')+'Z';
const pen=(d,colour,wide,fill='none')=>`<path d="${d}" fill="${fill}" stroke="${colour}" stroke-width="${wide}" stroke-linecap="round" stroke-linejoin="round"/>`;
 
function strokes(d,u,x0,y0) {
  const net=open(d), W=d.w+1, H=d.h+1, v=[];
  for (let y=0;y<H;y++) for (let x=0;x<W;x++) STEPS.forEach(([i,j],k)=>{
    const has=(a,b)=>a>=0&&b>=0&&a<W&&b<H&&net[(b*W+a)*4+k];
    if (!has(x,y) || has(x-i,y-j)) return;
    let n=1; while (has(x+n*i,y+n*j)) n++;
    v.push(`M${x0+x*u} ${y0+y*u}L${x0+(x+n*i)*u} ${y0+(y+n*j)*u}`);
  });
  return v.join('');
}
const tint='#f1e3c3', pale='#a9a48f';
export default {
  id:'hidden', family:'eyes', levels:[0,1,2],
  make(level,R) {
    const L=LEVELS[Math.min(level,2)], {w,h}=L, units=R.pick(L.units), net=weave(L,R);
    const good=m=>m[2]>=L.sides[0] && m[2]<=L.sides[1] && m[1]>=1.5;
     
    const fine=ring=>{ const m=measure(ring); return m[0]>=(w*h<20 ? 2 : units*.4) && good(m); };
    for (let t=0;t<24;t++) {
      const ring=find(net,w,h,units,fine,R); if (!ring) continue;
      const a=tidy(ring);
      const own=survey(net,w,h,a);
      if (own.full.length!==1 || own.time<L.own[0] || own.time>L.own[1]) continue;
       
      const [X0,Y0]=own.full[0], line=(x,y,X,Y)=>slot(w+1,h+1,x+X0,y+Y0,X+X0,Y+Y0), across=[];
      const mine=a.ring.map((p,i)=>{ const q=a.ring[(i+1)%units]; return line(p[0],p[1],q[0],q[1]); });
      for (let y=0;y<4;y++) for (let x=0;x<4&&across.length<=L.most;x++) for (let k=0;k<4;k++) {
        const i=STEPS[k][0], j=STEPS[k][1], s=line(x,y,x+i,y+j);
        if (s>=0 && net[s] && !mine.includes(s) && inside(a.ring,x+i/2+.001,y+j/2+.0007)) across.push(k*10+(k===0 ? y : k===1 ? x : k===2 ? x-y+3 : x+y));
      }
      if (across.length<L.inside || across.length>L.most) continue;
       
       
      const pool=[], tried=new Set([name(a)]), slow=(L.time[0]-own.time)/2, fast=L.time[1]-own.time;
      for (let k=0;k<(pool.length ? 36 : 16)&&pool.length<6;k++) {
        const b=change(pool.length&&R.rand(5) ? R.pick(pool).a : a,R); if (!b) continue;
        const of=measure(b.ring), n=name(b); if (!good(of) || tried.has(n)) continue;
        tried.add(n);
        const {time,least}=survey(net,w,h,b);
        if (!least || least>L.gaps || time<slow || time>fast || elsewhere(net,w,h,b)) continue;
         
        if (pool.some(o=>o.of.every((v,m)=>v===of[m]) && twins(o.a,b))) continue;
        pool.push({a:b,of,time});
      }
       
      const wrong=trio(pool,measure(a.ring),t=>{ const s=own.time+(t[0].time+t[1].time+t[2].time)/2; return s>=L.time[0] && s<=L.time[1]; },R);
      if (!wrong.length) continue;
      let s=''; for (let i=0;i<net.length;i+=4) s+=(net[i]+2*net[i+1]+4*net[i+2]+8*net[i+3]).toString(16);
      return {data:{w,h,net:s},answer:a,wrong,why:['plain','one'][new Set(across).size]||'crossed'};
    }
    return null;
  },
  accepts:(d,a)=>{ const net=open(d); return lies(net,d.w,d.h,a,WAYS[0])||elsewhere(net,d.w,d.h,a); },
  look:(d,a)=>name(a),
  clue(d,A) {
    const u=LEVELS.find(l=>l.w===d.w&&l.h===d.h).u, m=5;
    return A.svg(d.w*u+2*m,d.h*u+2*m,pen(strokes(d,u,m,m),A.teal,3));
  },
  card(d,a,A) {
    const u=28, w=Math.max(...a.ring.map(p=>p[0]))*u, h=Math.max(...a.ring.map(p=>p[1]))*u;
    return pen(path(a,u,50-w/2,50-h/2),A.teal,4.5,tint);
  },
   
  solution(d,a,A) {
    const [x,y]=survey(open(d),d.w,d.h,a).full[0], W=94/d.h*d.w+6, all=strokes(d,1,0,0);
    const show=(u,left,top)=>{
      const net=all.replace(/[ML](\S+) (\d+)/g,(m,p,q)=>m[0]+(left+p*u).toFixed(2)+' '+(top+q*u).toFixed(2));
      return `<path d="${path(a,u,left+x*u,top+y*u)}" fill="${tint}"/>`+pen(net,pale,2.5)+pen(path(a,u,left+x*u,top+y*u),A.red,4.5);
    };
    if (d.w*d.h<30) return A.svg(W,100,show(94/d.h,3,3));
     
    const w=Math.max(...a.ring.map(p=>p[0])), h=Math.max(...a.ring.map(p=>p[1])), n=Math.max(w,h)+.7, u=98/n;
    const detail=`<svg x="${W+61}" y="1" width="98" height="98" viewBox="0 0 98 98">${show(u,(n-w)/2*u-x*u,(n-h)/2*u-y*u)}</svg>`;
    return A.svg(W+160,100,show(94/d.h,3,3)+A.sign('→',W+30)+detail+A.box(W+61,1,98,98,'none',4));
  },
  thumb(A) {
    const house='M50 29L71 50V71H29V50Z';
    return `<path d="${house}" fill="${tint}"/>`+pen('M8 8H92V92H8ZM29 8V92M71 8V92M8 71H92M71 8L8 71M29 8L92 71M8 29L71 92M92 29L29 92',A.teal,3.5)+pen(house,A.red,8);
  }
};
