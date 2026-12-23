 
 
 
 
const near=[[1,0],[-1,0],[0,1],[0,-1]];
const has=(c,x,y)=>c.some(p=>p[0]===x&&p[1]===y);
const key=c=>c.map(p=>p.join('')).join(' ');
const size=c=>[Math.max(...c.map(p=>p[0]))+1,Math.max(...c.map(p=>p[1]))+1];
function place(c) {
  const mx=Math.min(...c.map(p=>p[0])), my=Math.min(...c.map(p=>p[1]));
  return c.map(([x,y])=>[x-mx,y-my]).sort((a,b)=>a[1]-b[1]||a[0]-b[0]);
}
const moves={
  mirror:c=>place(c.map(([x,y])=>[-x,y])), over:c=>place(c.map(([x,y])=>[x,-y])),
  half:c=>place(c.map(([x,y])=>[-x,-y])), quarter:c=>place(c.map(([x,y])=>[-y,x]))
};
const beside=c=>{
  const out=[];
  for (const [x,y] of c) for (const [a,b] of near) if (!has(c,x+a,y+b) && !has(out,x+a,y+b)) out.push([x+a,y+b]);
  return out;
};
 
function sound(c) {
  if (Math.max(...size(c))>4) return false;
  const seen=[c[0]];
  for (const [x,y] of seen) for (const [a,b] of near) if (has(c,x+a,y+b) && !has(seen,x+a,y+b)) seen.push([x+a,y+b]);
  if (seen.length<c.length) return false;
  for (let y=-1;y<4;y++) for (let x=-1;x<4;x++) {
    const [a,b,d,e]=[has(c,x,y),has(c,x+1,y),has(c,x,y+1),has(c,x+1,y+1)];
    if (a===e && b===d && a!==b) return false;
  }
  return !beside(c).some(([x,y])=>near.every(([a,b])=>has(c,x+a,y+b)));
}
function grow(n,R) {
  let c=[[0,0]];
  while (c.length<n) c=[...c,R.pick(beside(c))];
  c=place(c);
  return sound(c) ? c : null;
}
 
const lies=c=>[c,moves.mirror(c)].flatMap(a=>[a,moves.quarter(a),moves.half(a),moves.quarter(moves.half(a))]).map(key);
 
function change(a,R) {
  for (const [x,y] of R.shuffle(a)) {
    const rest=a.filter(p=>p[0]!==x||p[1]!==y);
    for (const [u,v] of R.shuffle(beside(rest))) {
      const far=Math.max(Math.abs(u-x),Math.abs(v-y)), b=place([...rest,[u,v]]);
      if (far===1 && String(size(b))===String(size(a)) && sound(b) && !lies(a).includes(key(b))) return b;
    }
  }
  return null;
}
 
function shapes(R) {
  const a=grow(6,R);
  if (!a) return null;
  const [w,h]=size(a), how=R.pick(['mirror','half','mirror','half','flips',w===h ? 'turns' : 'flips']), q=moves.quarter;
  if (how==='turns') return {why:how,four:[a,q(a),q(q(a)),q(q(q(a)))]};
  if (how==='flips') return {why:how,four:[a,moves.mirror(a),moves.over(a),moves.half(a)]};
  const b=change(a,R);
  return b && {why:how,four:[a,moves[how](a),b,moves[how](b)]};
}
 
const cols=Array.from({length:16},(_,x)=>x);
 
const rhythms='0102 0012 0021 00102 00201 01012 02021 01022 02011 00112 00221'.split(' ');
 
 
const track=(at,kind,clean)=>({at,kind,clean,m:at.reduce((n,x)=>n|1<<x,0)});
const tracks=[];
for (let d=2;d<16;d++) for (let s=0;s<d;s++) tracks.push(track(cols.filter(x=>x%d===s),'even',d>2&&d<6));
for (const kind of ['grow','double']) for (let d=1;d<6;d++) for (let s=0;s<6;s++) {
  const at=[]; for (let x=s,n=d;x<16;x+=n,n=kind==='grow' ? n+1 : 2*n) at.push(x);
  const clean=at.length>3 && (d<2 ? s<4 : s<d-1);  
  if (at.length>2) tracks.push(track(at,kind,clean),track(at.map(x=>15-x).reverse(),kind,clean));
}
const mask=(row,kind)=>row.reduce((n,v,x)=>v===kind ? n|1<<x : n,0);
const follow=(row,kind,over)=>{ const k=mask(row,kind), o=mask(row,over); return tracks.find(t=>!(k&~t.m) && !(t.m&~(k|o))); };
const pickTrack=(kind,R)=>R.pick(tracks.filter(t=>t.clean && t.kind===kind));
 
 
 
function line(level,xs,R) {
  const more=R.coin();
  for (let k=0;k<80;k++) {
    let row, wrong;
    if (level===1) {
      const w=R.pick(rhythms), s=R.rand(w.length), i=R.between(1,w.length-1);
      row=cols.map(x=>w[(x+s)%w.length]); wrong=xs.map(x=>w[(x+s+i)%w.length]);
    } else {
      const two=R.shuffle([pickTrack('grow',R),pickTrack('even',R)]), [gold,dark]=two;
      row=cols.map(x=>gold.at.includes(x) ? '2' : dark.at.includes(x) ? '1' : '0');
      if (xs.length) {
         
        const clear=(t,v)=>t.at.some((x,i)=>[0,1,2].slice(0,t.kind==='grow' ? 3 : 2).every(j=>row[t.at[i+j]]===v && !xs.includes(t.at[i+j])));
        if (!clear(gold,'2') || !clear(dark,'1')) continue;
        wrong=xs.map(x=>row[x]);
        if (xs.length<2) wrong=[R.pick(['0','1','2'])];
        else { const i=R.rand(xs.length-1); [wrong[i],wrong[i+1]]=[wrong[i+1],wrong[i]]; }
      }
    }
    if (!xs.length) return {row};
    const fills=[xs.map(x=>row[x]).join(''),wrong.join('')], [n,m]=fills.map(t=>t.replace(/0/g,'').length);
    if (fills[0]!==fills[1] && (n===m || n-m===(more ? 1 : -1))) return {row,fills};
  }
  return null;
}
const gap=d=>[...d.tiles].flatMap((v,i)=>v==='-' ? [[i%d.w,Math.floor(i/d.w)]] : []);
 
 
function carries(d,t) {
  const {w,tiles}=d, h=tiles.length/w, hole=gap(d), full=[...tiles]; hole.forEach(([x,y],i)=>{ full[y*w+x]=t[i]; });
  const row=y=>{
    const r=full.slice(y*w,y*w+w), after=(most,same)=>{ for (let m=1;m<=most;m++) if (r.every((v,i)=>i<m || same(v,r[i-m]))) return true; return false; };
    const goes=(k,over)=>!r.includes(k) || follow(r,k,over) || after(8,(a,b)=>a===over || b===over || (a===k)===(b===k));
    return after(10,(a,b)=>a===b) || goes('2') && goes('1','2') || goes('1') && goes('2','1');
  };
  const same=rule=>{ const seen=[]; return full.every((v,i)=>{ const k=rule(i%w,Math.floor(i/w)); return (seen[k]=seen[k]||v)===v; }); };
  if ([...new Set(hole.map(p=>p[1]))].every(row)) return true;
  for (let m=2;m<7;m++) for (let a=0;a<m;a++) if (same((x,y)=>(x+a*y)%m)) return true;
  return [2,3,4].some(m=>same((x,y)=>x+w*(y%m))) || same((x,y)=>y*w+Math.min(x,w-1-x)) || same((x,y)=>x+w*Math.min(y,h-1-y)) || same((x,y)=>Math.min(y*w+x,w*h-1-y*w-x));
}

 
const sand='#e9cf98', joint='#7fb0a4', thick=u=>Math.max(u*.09,2.1);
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
const path=(d,fill,stroke,w)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round"/>`;
 
function joints(c,x0,y0,u) {
  let d=''; const [w,h]=size(c);
  for (let x=1;x<w;x++) for (let y=0;y<h;y++) if (has(c,x-1,y)&&has(c,x,y)) {
    let n=1; while (has(c,x-1,y+n)&&has(c,x,y+n)) n++;
    d+=`M${x0+x*u} ${y0+y*u}v${n*u}`; y+=n;
  }
  for (let y=1;y<h;y++) for (let x=0;x<w;x++) if (has(c,x,y-1)&&has(c,x,y)) {
    let n=1; while (has(c,x+n,y-1)&&has(c,x+n,y)) n++;
    d+=`M${x0+x*u} ${y0+y*u}h${n*u}`; x+=n;
  }
  return d;
}
const square=([x,y],t,x0,y0,u,A)=>t!=='1'&&t!=='2' ? '' :
  `<rect x="${x0+x*u}" y="${y0+y*u}" width="${u}" height="${u}" fill="${t==='1'?A.teal:A.gold}"/>`+(t==='2'?A.dot(x0+(x+.5)*u,y0+(y+.5)*u,u*.2,A.paper):'');
function tiles(c,t,x0,y0,u,A,colour) {
  const mixed=/[02]/.test(t);
  return path(outline(c,x0,y0,u),mixed ? sand : colour||A.teal,'none',0)+(mixed ? c.map((p,i)=>square(p,t[i],x0,y0,u,A)).join('') : '')
    +path(joints(c,x0,y0,u),'none',mixed ? A.paper : colour ? '#d79a8f' : joint,thick(u));
}
const edge=(c,x,y,u,colour,w)=>path(outline(c,x,y,u),'none',colour,w);
const whole=(w,h)=>Array.from({length:w*h},(_,i)=>[i%w,Math.floor(i/w)]);
 
function floor(d,[x,y,w,h],x0,y0,u,A) {
  const c=whole(w,h), t=c.map(([a,b])=>d.tiles[(b+y)*d.w+a+x]), hole=c.filter((_,i)=>t[i]==='-'), mixed=/[02]/.test(d.tiles);
  const frame=`M${x0} ${y0}L${x0+w*u} ${y0}L${x0+w*u} ${y0+h*u}L${x0} ${y0+h*u}Z`; let lines='';
  for (let i=1;i<w;i++) lines+=`M${x0+i*u} ${y0}v${h*u}`;
  for (let i=1;i<h;i++) lines+=`M${x0} ${y0+i*u}h${w*u}`;
  return path(frame,mixed ? sand : A.teal,'none',0)+(mixed ? c.map((p,i)=>square(p,t[i],x0,y0,u,A)).join('') : '')
    +path(lines,'none',mixed ? A.paper : joint,thick(u))+path(frame,'none',A.ink,2.5)+(hole.length ? path(outline(hole,x0,y0,u),A.paper,A.ink,3) : '');
}
const loose=(a,u,A,colour)=>{
  const [w,h]=size(a.c), x=50-w*u/2, y=50-h*u/2;
  return tiles(a.c,a.t,x,y,u,A,colour)+edge(a.c,x,y,u,A.ink,2.5);
};
export default {
  id:'repair', family:'pieces', levels:[0,1,2],
  make(level,R) {
    if (!level) {
      const f=shapes(R);
      if (!f || new Set(f.four.map(key)).size<4) return null;
      const four=R.shuffle(f.four).map(c=>({c,t:'1'.repeat(c.length)})), [answer]=four, [w,h]=size(answer.c);
      const X=R.between(2,10-w), Y=R.between(2,6-h);
      return {data:{w:12,tiles:whole(12,8).map(([x,y])=>has(answer.c,x-X,y-Y) ? '-' : '1').join('')},answer,wrong:four.slice(1),why:f.why};
    }
    const c=grow(7,R);
    if (!c) return null;
    const [w,h]=size(c);
    if (h<3) return null;
    const X=R.between(5,11-w), Y=R.between(2,7-h), lines=R.list(9,y=>line(level,c.filter(p=>p[1]===y-Y).map(p=>p[0]+X),R));
    if (lines.includes(null)) return null;
     
    const gaps=lines.filter(l=>l.fills), split=gaps.map(()=>R.rand(3)), four=[0,1,2,3].map(i=>gaps.map((g,y)=>g.fills[+[[1,2],[1,3],[2,3]][split[y]].includes(i)]).join(''));
     
    if (four.some((s,i)=>four.some((t,j)=>j<i && [...s].filter((v,k)=>v!==t[k]).length<2))) return null;
    const [answer,...wrong]=four.map(t=>({c,t}));
    return {data:{w:16,tiles:whole(16,9).map(([x,y])=>has(c,x-X,y-Y) ? '-' : lines[y].row[x]).join('')},answer,wrong,why:'place'};
  },
  accepts:(d,a)=>key(place(gap(d)))===key(a.c) && carries(d,a.t),
  clue(d,A) {
    const u=22, h=d.tiles.length/d.w;
    return A.svg(d.w*u+4,h*u+4,floor(d,[0,0,d.w,h],2,2,u,A));
  },
  card:(d,a,A)=>loose(a,22,A),
   
   
   
  solution(d,a,A) {
    const hole=gap(d), x=Math.min(...hole.map(p=>p[0])), y=Math.min(...hole.map(p=>p[1])), [w,h]=size(a.c);
    if (/[02]/.test(d.tiles)) {
      const t=[...d.tiles]; hole.forEach(([p,q],i)=>{ t[q*d.w+p]=a.t[i]; });
      const m={w:d.w,tiles:t.join('')}, row=r=>t.slice((y+r)*d.w,(y+r+1)*d.w), again=r=>{ const v=row(r); let n=1; while (n<6 && v.some((k,i)=>i>=n && k!==v[i-n])) n++; return n; };
      const rs=Array.from({length:h},(_,r)=>r), framed=(c,X,Y,u)=>edge(c,X,Y,u,A.paper,8)+edge(c,X,Y,u,A.red,5);
      if (rs.every(r=>again(r)<6)) {
        const u=Math.min(100/h,540/d.w); let marks='';
        for (const r of rs) for (let n=again(r),i=n;i<d.w;i+=n) marks+=`M${2+i*u} ${2+r*u}v${u}`;
        return A.svg(d.w*u+4,h*u+4,floor(m,[0,y,d.w,h],2,2,u,A)+path(marks,'none',A.ink,4.5)+framed(a.c,2+x*u,2,u));
      }
      const u=540/d.w, open=r=>a.c.filter(p=>p[1]===r), best=rs.reduce((p,r)=>open(r).length>open(p).length ? r : p,0), v=row(best);
      const jumps=(kind,over,Y,up,colour)=>{
        const {at}=follow(v,kind,over)||{at:[]};
        return path(at.slice(1).map((p,i)=>`M${2+(at[i]+.5)*u} ${Y}q${(p-at[i])*u/2} ${up} ${(p-at[i])*u} 0`).join(''),'none',colour,3.5);
      };
      return A.svg(544,104,jumps('2','',31,-46,A.gold)+jumps('1','2',73,46,A.teal)+floor(m,[0,y+best,d.w,1],2,35,u,A)+framed(open(best).map(p=>[p[0],0]),2+x*u,35,u));
    }
    const n=w+2, u=Math.min(24,96/(h+2),(540-112)/(2*n+w));
    const W=n*u, top=50-(h+2)*u/2, plus=W+28, own=plus+26, is=own+w*u+26, last=is+28;
    const part=X=>floor(d,[x-1,y-1,n,h+2],X,top,u,A);
    const lay=X=>tiles(a.c,a.t,X,top+u,u,A,A.red)+edge(a.c,X,top+u,u,A.ink,2.5);
    return A.svg(last+W+2,100,part(2)+A.sign('+',plus)+lay(own)+A.sign('=',is)+part(last)+lay(last+u));
  },
  thumb(A) {
    const d={w:4,tiles:'01011--00-011010'};
    return floor(d,[0,0,4,4],4,4,23,A);
  }
};
