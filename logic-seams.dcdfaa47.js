 
 
 
 
const PLACES=[3,4], WIDE=[0,0,0,15,13], JOINT=3, STEP=100+JOINT, GROUT='#b9a67c', SAND='#ecd9ad';
const r1=v=>Math.round(v*10)/10;
const spot=(n,e)=>{ const s=e/n|0, p=(e%n+.5)*100/n; return [[p,0],[100,p],[p,100],[0,p]][s]; };
const INWARD=[[0,1],[-1,0],[0,-1],[1,0]];
 
 
function curve(n,a,b) {
  const p=spot(n,a), q=spot(n,b), s=a/n|0, t=b/n|0, [ux,uy]=INWARD[s], [vx,vy]=INWARD[t], wide=Math.abs(p[0]-q[0]), high=Math.abs(p[1]-q[1]);
  if ((s+t)%2===0) { const h=s===t ? (wide+high)*.67 : 52; return [p,p,[p[0]+ux*h,p[1]+uy*h],[q[0]+vx*h,q[1]+vy*h],q,q]; }
  const r=Math.min(wide,high), m=ux ? [q[0],p[1]] : [p[0],q[1]], on=k=>[[m[0]-ux*k,m[1]-uy*k],[m[0]-vx*k,m[1]-vy*k]];
  const [c,d]=on(r), [e,f]=on(r*.448);
  return [p,c,e,f,d,q];
}
const num=v=>v.map(r1).join(' ');
const path=([p,c,e,f,d,q])=>`M${num(p)}${c===p ? '' : 'L'+num(c)}C${num(e)} ${num(f)} ${num(d)}${d===q ? '' : 'L'+num(q)}`;
const dots={}, room=new Map(), strains=new Map();
 
function points(n,a,b) {
  const key=n*10000+a*100+b;
  if (dots[key]) return dots[key];
  const [p,c,e,f,d,q]=curve(n,a,b), all=[p];
  for (let i=0;i<=40;i++) {
    const t=i/40, u=1-t;
    all.push([0,1].map(z=>u*u*u*c[z]+3*u*u*t*e[z]+3*u*t*t*f[z]+t*t*t*d[z]));
  }
  all.push(q);
  const way=[0]; for (let i=1;i<all.length;i++) way.push(way[i-1]+Math.hypot(all[i][0]-all[i-1][0],all[i][1]-all[i-1][1]));
  const list=[]; let j=1;
  for (let i=0;i<=24;i++) {
    const w=way[way.length-1]*i/24; while (j<all.length-1&&way[j]<w) j++;
    const k=way[j]>way[j-1] ? (w-way[j-1])/(way[j]-way[j-1]) : 0;
    list.push([0,1].map(z=>all[j-1][z]+(all[j][z]-all[j-1][z])*k));
  }
  return dots[key]=list;
}
 
function fits(n,x,y) {
  const key=((((n*2+x[2])*24+x[0])*24+x[1])*24+y[0])*48+y[1]*2+y[2];
  if (room.has(key)) return room.get(key);
  const P=points(n,x[0],x[1]), Q=points(n,y[0],y[1]), clear=WIDE[n]+2.8;
  let near=0;
  for (const p of P) if (Q.some(q=>(p[0]-q[0])**2+(p[1]-q[1])**2<clear*clear)) near++;
  let long=0; for (let i=1;i<P.length;i++) long+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);
  const ends=[P[0],P[24]].every(p=>Q.every(q=>Math.hypot(p[0]-q[0],p[1]-q[1])>=clear))
    && [Q[0],Q[24]].every(p=>P.every(q=>Math.hypot(p[0]-q[0],p[1]-q[1])>=clear));
  const ok= near===0 || x[2]!==y[2] && ends && near*long/24<clear*3.4;
  room.set(key,ok); return ok;
}
 
function strain(n,a,b) {
  const key=(n*24+a)*24+b;
  if (!strains.has(key)) strains.set(key,effort(n,a,b));
  return strains.get(key);
}
function effort(n,a,b) {
  const s=a/n|0, t=b/n|0, p=spot(n,a), q=spot(n,b);
  if (s===t) return 1+Math.abs(a-b)*.35;
  const dx=Math.abs(p[0]-q[0]), dy=Math.abs(p[1]-q[1]);
  return ((s+t)%2 ? Math.abs(dx-dy) : Math.min(dx,dy))/60;
}
const restless=(n,tile)=>tile.reduce((v,[a,b])=>v+strain(n,a,b)**2,0)/tile.length;
const far=(n,[a,b])=>{ const p=spot(n,a), q=spot(n,b); return Math.hypot(p[0]-q[0],p[1]-q[1]); };
 
function best(n,sides,R,times) {
  let out=null, low=1e9;
  for (let i=0;i<times;i++) { const t=join(n,sides,R); if (!t) break; const v=restless(n,t); if (v<low) { low=v; out=t; } }
  return out;
}
const even=sides=>{ let odd=0; for (const l of sides) for (const k of l) odd^=k; return !odd; };
 
function join(n,sides,R) {
  if (!even(sides)) return null;
  const ends=sides.flat(), open=ends.flatMap((k,e)=>k ? [e] : []);
  let tries=40;
  const go=(left,bands)=>{
    if (!left.length) return bands;
    if (--tries<0) return null;
    const a=left[0], k=ends[a], mates=[];
    for (let i=1;i<left.length;i++) {
      const b=left[i];
      if (ends[b]!==k || (b/n|0)===(a/n|0) && b-a>2) continue;
      const band=[a,b,k];
      if (bands.every(o=>fits(n,o,band))) mates.push([strain(n,a,b)+R.rand(100)/160,band]);
    }
    if (mates.length>1) mates.sort((b,c)=>b[0]-c[0]);
    for (const [,band] of mates) {
      const done=go(left.filter(e=>e!==a&&e!==band[1]),[...bands,band]);
      if (done) return done;
    }
    return null;
  };
  return go(open,[]);
}
const side=(n,tile,s)=>{
  const list=Array(n).fill(0);
  for (const [a,b,k] of tile) for (const e of [a,b]) if ((e/n|0)===s) list[e%n]=k;
  return list;
};
const same=(a,b)=>a.join()===b.join();
 
const wanted=d=>[side(d.n,d.around[1],2),side(d.n,d.around[5],3),side(d.n,d.around[7],0),side(d.n,d.around[3],1)];
 
function freshSide(level,R,many=level||!R.rand(4) ? 2 : 1) {
  const list=Array(PLACES[level]).fill(0);
  R.shuffle(R.list(PLACES[level],i=>i)).slice(0,many).forEach((p,i)=>{ list[p]=level*i+1; });
  return list;
}
 
function slips(list) {
  const out=[], n=list.length;
  for (let i=0;i+1<n;i++) if (list[i]!==list[i+1]) { const c=list.slice(); [c[i],c[i+1]]=[c[i+1],c[i]]; out.push(c); }
  out.push(list.slice().reverse());
  const i=list.indexOf(1), j=list.indexOf(2);
  if (i>=0&&j>=0) { const c=list.slice(); c[i]=2; c[j]=1; out.push(c,c); }
  return out.filter(c=>!same(c,list));
}
 
 
const rim=(n,e)=>{ const [x,y]=spot(n,e); return [x,100+y,300-x,400-y][e/n|0]; };
const CORNER=[[300,'0 100'],[200,'100 100'],[100,'100 0']];
function fields(n,tile) {
  return tile.filter(b=>b[2]===1).map(([a,b])=>{
    const [p,q]=rim(n,a)<rim(n,b) ? [a,b] : [b,a];
    return path(curve(n,p,q))+CORNER.filter(c=>c[0]<rim(n,q)&&c[0]>rim(n,p)).map(c=>'L'+c[1]).join('')+'Z';
  }).join('');
}
function tileArt(n,tile,tone,A) {
  const w=WIDE[n], tones=[A.paper,SAND], pen=(b,c,v)=>`<path d="${path(curve(n,b[0],b[1]))}" fill="none" stroke="${c}" stroke-width="${r1(v)}"/>`;
  return `<rect width="100" height="100" fill="${tones[tone]}"/><path d="${fields(n,tile)}" fill="${tones[1-tone]}" fill-rule="evenodd"/>`
    +tile.filter(b=>b[2]===1).map(b=>pen(b,A.teal,w)).join('')
    +tile.filter(b=>b[2]===2).map(b=>pen(b,A.paper,w+4)+pen(b,A.red,w)+pen(b,A.paper,w*.3)).join('');
}
 
function tones(d) {
  const green=(i,s)=>side(d.n,d.around[i],s).filter(k=>k===1).length, t=[]; t[4]=d.tone;
  t[1]=t[4]+green(1,3); t[0]=t[1]+green(0,0); t[2]=t[1]+green(1,0);
  t[3]=t[4]+green(3,0); t[5]=t[4]+green(1,2);
  t[6]=t[3]+green(3,3); t[7]=t[4]+green(3,1); t[8]=t[7]+green(7,0);
  return t.map(v=>v%2);
}
 
const cut=n=>n%2 ? 43 : 53;
 
function floor(d,put,x,y,w,h,scale,A) {
  const tone=tones(d), W=r1(w*scale), H=r1(h*scale), art=d.around.map((t,i)=>{
    const tx=(i%3-1)*STEP, ty=((i/3|0)-1)*STEP;
    return t && tx<x+w && tx+100>x && ty<y+h && ty+100>y ? A.at(tx,ty,1,tileArt(d.n,t,tone[i],A)) : '';
  }).join('');
  return `<svg x="0" y="0" width="${W}" height="${H}" viewBox="${r1(x)} ${r1(y)} ${r1(w)} ${r1(h)}"><rect x="-200" y="-200" width="500" height="500" fill="${GROUT}"/>${art}${put}</svg>`
    +`<rect x=".75" y=".75" width="${r1(W-1.5)}" height="${r1(H-1.5)}" fill="none" stroke="${A.ink}" stroke-width="1.5"/>`;
}
export default {
   
  id:'seams', family:'pieces', levels:[0,1],
  make(level,R) {
    level=Math.min(level,1);
     
    const n=PLACES[level], order=R.shuffle([0,1,2,3]), open=level || R.coin() ? order : order.slice(0,2);
    const base=R.list(4,s=>freshSide(level,R,open.includes(s) ? level+1 : 0)), [x,y]=order, pickSlip=s=>{ const l=slips(s); return l.length ? R.pick(l) : null; };
    const sx=pickSlip(base[x]), sy=pickSlip(base[y]);
    if (!sx||!sy) return null;
     
    const four=[];
    for (const [i,j] of [[0,0],[1,0],[0,1],[1,1]]) {
      const s=base.slice(); if (i) s[x]=sx; if (j) s[y]=sy;
      const t=best(n,s,R,2); if (!t || restless(n,t)>.62 || !t.some(b=>far(n,b)>55)) return null;
      four.push(t);
    }
    const right=R.rand(4), tile=four[right], own=[0,1,2,3].map(s=>side(n,tile,s));
     
    const edge={};
    const around=[];
    for (let i=0;i<9;i++) {
      if (i===4) { around.push(null); continue; }
      const r=i/3|0, c=i%3; let t=null, low=1e9, kept;
      for (let go=0; go<60 && !(t&&(go>8||low<.35)); go++) {
        const s=[edge['h'+r+c],edge['v'+r+(c+1)],edge['h'+(r+1)+c],edge['v'+r+c]];
        if (i===1) s[2]=own[0]; if (i===5) s[3]=own[1]; if (i===7) s[0]=own[2]; if (i===3) s[1]=own[3];
        const all=s.map(v=>v||freshSide(level,R));
        if (!even(all)) continue;
        const u=best(n,all,R,1), v=u ? restless(n,u) : 1e9;
        if (v<low) { low=v; t=u; kept=all; }
      }
      if (!t || low>1) return null;
      edge['h'+r+c]=kept[0]; edge['v'+r+(c+1)]=kept[1]; edge['h'+(r+1)+c]=kept[2]; edge['v'+r+c]=kept[3];
      around.push(t);
    }
     
    const apart=t=>{
      const off=[0,1,2,3].flatMap(s=>side(n,t,s).flatMap((k,i)=>k===own[s][i] ? [] : [i]));
      return Math.min(...off.slice(1).map((v,i)=>v-off[i]));
    };
    const slip=[four[right^1],four[right^2]].sort((a,b)=>apart(a)-apart(b))[0];
     
    return {data:{n,tone:R.rand(2),around,slip},answer:tile,wrong:R.shuffle(four.filter(t=>t!==tile))};
  },
   
  accepts(d,a) {
    const w=wanted(d); let own=[0,1,2,3].map(s=>side(d.n,a,s));
    for (let turn=0;turn<4;turn++) {
      if (own.every((l,s)=>same(l,w[s]))) return true;
      own=[own[3].slice().reverse(),own[0],own[1].slice().reverse(),own[2]];
    }
    return false;
  },
  clue(d,A) {
    const h=100+2*cut(d.n);
    return A.svg(311,h,floor(d,A.at(0,0,1,A.blank),-105.5,-cut(d.n),311,h,1,A));
  },
  card(d,a,A) { return A.at(2,2,.96,tileArt(d.n,a,d.tone,A)+`<rect width="100" height="100" fill="none" stroke="${GROUT}" stroke-width="2"/>`); },
   
  solution(d,a,A) {
    const want=wanted(d), s=[0,1,2,3].find(s=>!same(side(d.n,d.slip,s),want[s])), have=side(d.n,d.slip,s);
    const all=have.flatMap((k,i)=>k===want[s][i] ? [] : [i]);
     
    const near=all.slice(1).map((v,i)=>[all[i],v]).sort((a,b)=>a[1]-a[0]-b[1]+b[0])[0];
    const off=near.map(i=>spot(d.n,s*d.n+i)), [p,q]=off, [ux,uy]=INWARD[s], cx=(p[0]+q[0])/2-ux*1.5, cy=(p[1]+q[1])/2-uy*1.5;
    const v=Math.max(56,Math.abs(q[0]-p[0])+Math.abs(q[1]-p[1])+30), x=cx-v/2, y=cy-v/2, k=130/v;
    const close=(t,marks)=>floor(d,tileArt(d.n,t,d.tone,A)+marks,x,y,v,v,k,A);
    const frame=(X,Y,w,c,b)=>`<rect x="${r1(X)}" y="${r1(Y)}" width="${r1(w)}" height="${r1(w)}" fill="none" stroke="${c}" stroke-width="${b}"/>`;
    const rings=off.map(([X,Y])=>`<circle cx="${r1(X-ux*1.5)}" cy="${r1(Y-uy*1.5)}" r="${r1(WIDE[d.n]*.5+2)}" fill="none" stroke="${A.ink}" stroke-width="${r1(5/k)}"/>`).join('');
     
    const m=d.n===3 ? 40 : 33, mark=(x,way,c)=>`<path d="${way}" transform="translate(${x} 65)" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;
    const whole=floor(d,tileArt(d.n,a,d.tone,A)+frame(-1.5,-1.5,103,A.gold,5)+frame(x,y,v,A.paper,8.5)+frame(x,y,v,A.ink,4.5),-m,-m,100+2*m,100+2*m,130/(100+2*m),A);
    return A.svg(550,130,whole+mark(171,'M-15 2L-4 13L16 -13',A.teal)+A.at(208,0,1,close(a,''))+mark(379,'M-12 -12L12 12M12 -12L-12 12',A.red)+A.at(412,0,1,close(d.slip,rings)));
  },
   
  thumb(A) {
    const tile=(x,y,t,tone)=>A.at(x,y,.47,tileArt(3,t,tone,A)), ring=[[[3,6,1]],[[8,9,1]],[[0,5,1]]];
    return `<rect x="1" y="1" width="98" height="98" fill="${GROUT}"/>`+tile(2,2,ring[0],0)+tile(51,2,ring[1],0)+tile(2,51,ring[2],0)
      +`<rect x="52" y="52" width="45" height="45" rx="4" fill="#f8eaca" stroke="${A.gold}" stroke-width="2"/>`+A.text('?',74.5,87,36,A.red);
  }
};
