 
 
 
 
let drawn;
const looks=A=>drawn||(drawn=[
  A.dot(50,50,42,A.red),
  `<path d="M50 2 98 50 50 98 2 50Z" fill="${A.red}"/>`,
  `<path d="M13 13H87V87H13Z" fill="${A.teal}"/>`,
  `<path d="M4 74A46 46 0 0 1 96 74Z" fill="${A.teal}"/>`,
  `<path d="M50 6 98 90H2Z" fill="${A.gold}"/>`,
  `<path d="M80 5A46 46 0 1 0 80 95A54 54 0 0 1 80 5Z" fill="${A.gold}"/>`,
  `<path d="M${A.poly(5,54,50,55).split('L').map((p,i)=>p+'L'+A.poly(5,24,50,55,36).split('L')[i]).join('L')}Z" fill="${A.ink}"/>`,
  `<path fill-rule="evenodd" d="M50 5A45 45 0 1 1 50 95A45 45 0 1 1 50 5ZM50 28A22 22 0 1 0 50 72A22 22 0 1 0 50 28Z" fill="${A.ink}"/>`
]);
 
const BLOCK=99, tint=(f,A)=>f===BLOCK ? '#96601a' : [A.red,A.teal,A.gold,A.ink][f>>1];
const pens={'+':'M-6 0H6M0 -6V6','-':'M-6 0H6','=':'M-6 -3.5H6M-6 3.5H6'};
const pen=(s,x,y,A,k=1)=>`<path d="${pens[s]}" transform="translate(${x} ${y})${k===1?'':` scale(${k})`}" fill="none" stroke="${A.ink}" stroke-width="2.6" stroke-linecap="round"/>`;
const figure=(f,x,y,s,A)=>A.at(+(x-s/2).toFixed(2),+(y-s/2).toFixed(2),s/100,looks(A)[f]);
 
const total=(n,x,y,size,c,A)=>A.text(n,x+(String(n).length<2 ? size*.27 : 0),y+size*.35,size,c);
 
function side(t,x,y,s,step,A,known={},out=[]) {
  const gap=s<25?15:13;
  return t.map(([sign,f],i)=>{
    const p=x-s/2-gap-(t.length-1-i)*step;
    return (i||sign<0 ? pen(sign<0?'-':'+',p-step/2,y,A,s<25?.86:1) : '')
      +(f in known ? A.text(known[f],p,y+s*.32,s*.92,tint(f,A)) : out.includes(i)
        ? `<g opacity=".38">${figure(f,p,y,s,A)}</g><path d="M${p-s*.5} ${y+s*.54}L${p+s*.5} ${y-s*.54}" fill="none" stroke="${A.ink}" stroke-width="2.4" stroke-linecap="round"/>`
        : figure(f,p,y,s,A));
  }).join('')+pen('=',x,y,A);
}
const count=t=>{ const c={}; for (const [s,f] of t) c[f]=(c[f]||0)+s; for (const f in c) if (!c[f]) delete c[f]; return c; };
 
const terms=c=>Object.keys(c).flatMap(f=>Array(Math.abs(c[f])).fill([Math.sign(c[f]),+f])).sort((a,b)=>b[0]-a[0]);
 
function left(a,b,k) {
  const c=count([...a.t,...b.t.map(([s,f])=>[s*k,f])]), f=Object.keys(c);
  return f.length===1 && c[f[0]]>0 ? {f:+f[0],times:c[f[0]],n:a.n+k*b.n} : null;
}
function pairs(lines) {
  const v=[];
  lines.forEach((a,i)=>lines.forEach((b,j)=>{
    if (i<j && left(a,b,1)) v.push([i,j,1]);
    if (i!==j && left(a,b,-1)) v.push([i,j,-1]);
  }));
  return v;
}
 
function told(lines,ask) {
  const row=(t,n)=>[...Array.from({length:8},(_,f)=>t.reduce((m,[s,g])=>m+(g===f?s:0),0)),n], m=lines.map(l=>row(l.t,l.n)), q=row(ask,0);
  let r=0;
  for (let c=0;c<8;c++) {
    const p=m.findIndex((l,i)=>i>=r && Math.abs(l[c])>1e-9);
    if (p<0) continue;
    [m[r],m[p]]=[m[p],m[r]];
    for (const l of [...m.slice(r+1),q]) { const k=l[c]/m[r][c]; if (k) for (let j=c;j<9;j++) l[j]-=k*m[r][j]; }
    r++;
  }
  return q.slice(0,8).every(v=>Math.abs(v)<1e-9) ? +(-q[8]).toFixed(6) : null;
}
 
 
function stack(lines) {
  let best, low=9;
  const grow=(list,c,cost)=>{
    const kinds=Object.keys(c);
    if (list.length>1 && kinds.length===1) { if (cost<low) { low=cost; best=list; } return; }
    if (list.length<3) for (const l of lines) if (!list.includes(l)) {
      const d=count([...terms(c),...l.t]);
      if (kinds.some(f=>!(f in d))) grow([...list,l],d,cost+Object.values(d).filter(v=>v<0).length);
    }
  };
  for (const l of lines) grow([l],count(l.t),l.t.filter(x=>x[0]<0).length/4);
  return best;
}
 
 
function way(lines,ask) {
  const known={}, steps=[];
  for (let guard=0;guard<12 && ask.some(([,f])=>!(f in known));guard++) {
    const kinds=lines.map(l=>[...new Set(l.t.map(x=>x[1]))]), open=kinds.map(k=>k.filter(f=>!(f in known))), before={...known};
    let i=lines.findIndex((l,j)=>open[j].length===1 && l.t.every(x=>x[0]>0));
    if (i<0) i=open.findIndex(v=>v.length===1);
     
    const rest=l=>l.t.reduce((n,[s,f])=>f in known ? n-s*known[f] : n,l.n);
    if (i>=0) {
      const f=open[i][0], l=lines[i];
      known[f]=rest(l)/l.t.reduce((n,[s,g])=>g===f ? n+s : n,0);
      steps.push({line:l,known:before,f,v:known[f],uses:kinds[i].filter(g=>g!==f),gives:f});
    } else if (!steps.length) {
      const p=pairs(lines).sort((a,b)=>b[2]-a[2])[0], list=p ? [lines[p[0]],lines[p[1]]] : stack(lines);
      if (!list) break;
      const k=p ? p[2] : 1, all=count(list.flatMap((l,j)=>l.t.map(([s,f])=>[j ? s*k : s,f]))), f=+Object.keys(all)[0], n=list.reduce((m,l,j)=>m+(j ? k : 1)*l.n,0);
      known[f]=n/all[f]; steps.push({list,k,f,times:all[f],n,v:known[f],uses:[],gives:f});
    } else {
      const all=[];
      lines.forEach((l,j)=>{
        const part=l.t.filter(([,f])=>!(f in known)), same=part.every(x=>x[0]===part[0][0]);
        if (part.length<2 || part.length===l.t.length) return;
        const sign=same ? part[0][0] : 1, r={t:part.map(([s,f])=>[s*sign,f]).sort((a,b)=>b[0]-a[0]),n:sign*rest(l)};
        if (r.n>0) for (const m of lines) {
          const o=m!==l && left(m,r,same ? -1 : 1);
          if (o && !(o.f in known)) all.push({l,m,r,same,o,uses:kinds[j].filter(g=>g in known)});
        }
      });
      if (!all.length) break;
      const {l,m,r,same,o,uses}=all.sort((a,b)=>a.uses.length-b.uses.length)[0], name=r.t.join();
      known[o.f]=o.n/o.times;
      steps.push({line:l,known:before,block:r.t,n:r.n,uses,gives:name},
        same ? {line:{t:[...Array(o.times).fill([1,o.f]),[1,BLOCK]],n:m.n},known:{[BLOCK]:r.n},f:o.f,v:known[o.f],uses:[name],gives:o.f}
          : {list:[r,m],k:1,...o,v:known[o.f],uses:[name],gives:o.f});
    }
  }
   
  const need=new Set(ask.map(x=>x[1]));
  return {steps:steps.reverse().filter(q=>{ if (!need.has(q.gives)) return false; q.uses.forEach(f=>need.add(f)); return true; }).reverse(),known};
}
 
 
 
const PLANS=[
  [{why:'chain',lines:['aa/aaa','ab/ab/aab'],ask:'b'}],
  [{why:'chain',lines:['aa/aaa','ab/aab/abb','abc/bbc/bcc'],ask:'c'},
    {why:'inside',lines:['abc','bc','ab/aab/abb'],ask:'b/c'}],
  [{why:'minus',lines:['ab-c','cd-b','a-d','bc/bbc/bcc'],ask:'bd/cd'},
    {why:'minus',lines:['ab-c','c-d','ad-b','bc/bbc'],ask:'bd/cd'},
    {why:'minus',lines:['ab-c','c-d','ad-b','bd/bdd'],ask:'bc/cd'},
    {why:'minus',lines:['abc','de-bc','a-de','bbc','dde'],ask:'be/cd'},
    {why:'minus',lines:['a-bc','bcde','a-de','bbc','dde'],ask:'be/cd'}]
];
export default {
  id:'sums', family:'numbers',
   
  levels:[0,1,2],
  make(level,R) {
    level=Math.min(level,2);
     
    const far=n=>R.rand(n*997)%n, plan=PLANS[level][far(PLANS[level].length)], under=far(4);
    for (let i=0;i<120;i++) { const q=this.draft(level,plan,under,R); if (q) return q; }
    return null;
  },
  draft(level,plan,under,R) {
    const five=plan.lines.length>4, id=R.shuffle(five ? [R.rand(2),2+R.rand(2),4+R.rand(2),6,7] : [0,1,2,3].map(k=>2*k+R.rand(2)));
    const v={}, one=t=>R.pick(t.split('/')), names=t=>[...t].map(x=>id['abcde'.indexOf(x)]);
     
    id.forEach((f,i)=>{ do v[f]=level<2 ? R.between(level+1,9+level) : i ? R.between(2,9) : R.between(10,15); while (Object.keys(v).some(g=>+g!==f&&v[g]===v[f])); });
     
    let lines=plan.lines.map(t=>{
      const [plus,minus='']=one(t).split('-'), t2=[...R.shuffle(names(plus)).map(f=>[1,f]),...R.shuffle(names(minus)).map(f=>[-1,f])];
      return {t:t2,n:t2.reduce((n,[s,f])=>n+s*v[f],0)};
    });
    if (lines.some(l=>l.n<1||l.n>40) || new Set(lines.map(l=>l.n)).size<lines.length) return null;
    const ask=R.shuffle(names(one(plan.ask))), why=plan.why, start=lines.slice(0,level+1);
    if (why!=='chain') {
      lines=R.shuffle(lines);
       
      if (start.every(l=>lines.indexOf(l)<start.length)) return null;
    }
     
    if (level) {
      const p=pairs(lines), asked=ask.map(f=>[1,f]);
      if (why==='inside' ? p.some(([i,j])=>!start.includes(lines[i])||!start.includes(lines[j])) : p.length) return null;
      if (lines.some((_,i)=>told(lines.filter((_,j)=>j!==i),asked)!==null)) return null;
      if (!asked.every(([,f])=>f in way(lines,asked).known)) return null;
    }
    const answer=ask.reduce((n,f)=>n+v[f],0), used=[...new Set(lines.flatMap(l=>l.t.map(x=>x[1])))];
     
    const last=lines.filter(l=>l.t.some(x=>x[1]===ask[0]));
    const roof=ask.length>1 ? 40 : Math.min(30,...last.filter(l=>l.t.every(x=>x[0]>0)).map(l=>l.n-1));
    const slips=[...used.map(f=>v[f]),...last.flatMap(l=>used.filter(f=>f!==ask[0]).map(f=>Math.abs(l.n-v[f]))),answer*2,
      ...(ask.length>1 ? used.flatMap(f=>used.map(g=>v[f]+v[g])) : [])];
    const near=[1,-1,2,-2,3,-3].map(n=>answer+n), fits=n=>n>0&&n<=roof&&n!==answer&&Math.abs(n-answer)<=Math.max(6,answer*.7);
    const list=[...R.shuffle([...new Set(slips.filter(fits))]).slice(0,4),...R.shuffle(near.filter(fits))].filter((n,i,all)=>all.indexOf(n)===i);
     
    const low=list.filter(n=>n<answer).slice(0,under), high=list.filter(n=>n>answer).slice(0,3-under);
    if (low.length+high.length<3) return null;
    return {data:{lines,ask:ask.map(f=>[1,f])},answer,wrong:[...low,...high],why};
  },
  accepts:({lines,ask},a)=>told(lines,ask)===a,
  clue({lines,ask},A) {
    const s=27, step=52, rh=[52,47,42,38][lines.length-2], long=Math.max(...lines.map(l=>l.t.length),ask.length);
    const w=Math.max(230,(long-1)*step+s+110), h=(lines.length+1)*rh+12;
    const x=(w-((long-1)*step+s+13+50))/2+(long-1)*step+s+13, foot=lines.length*rh+8;
    return A.svg(w,h,A.box(1,1,w-2,h-2)
      +`<path d="M1.75 ${foot}H${w-1.75}V${h-7}A5.25 5.25 0 0 1 ${w-7} ${h-1.75}H7A5.25 5.25 0 0 1 1.75 ${h-7}Z" fill="#f8eaca"/><path d="M1 ${foot}H${w-1}" stroke="${A.gold}" stroke-width="2"/>`
      +lines.map((l,i)=>side(l.t,x,6+(i+.5)*rh,s,step,A)+total(l.n,x+32,6+(i+.5)*rh,28,A.ink,A)).join('')
      +side(ask,x,foot+rh/2+1,s,step,A)+A.text('?',x+32,foot+rh/2+12,32,A.red));
  },
  card:(data,a,A)=>A.text(a,50,68,52),
  solution({lines,ask},answer,A) {
    const {steps,known}=way(lines,ask), x=160, s=21, step=48, rh=31, y=rh/2, rows=[];
     
    const long=Math.max(...steps.map(q=>q.list ? Math.max(...q.list.map(l=>l.t.length))+.6 : q.line.t.length)), more=steps.some(q=>q.block) ? 36 : 0;
    const from=x-15-(long-1)*step-s/2, to=344+more, wide=Math.max(350,Math.ceil(to-from+6)), shift=Math.round((wide-from-to)/2);
    const row=body=>rows.push(A.svg(wide,rh,A.at(shift,0,1,body)));
    const result=(f,v,end)=>A.sign('→',224,y,.62)+(end ? `<rect x="${246+more}" y="1.5" width="98" height="${rh-3}" rx="5" fill="#f8eaca" stroke="${A.gold}" stroke-width="1.5"/>` : '')
      +(f.length ? f : [[1,f]]).map(([sign,g],i,all)=>figure(g,267+more-42*(all.length-1-i),y,s,A)+(i ? pen(sign<0?'-':'+',246+more,y,A,.86) : '')).join('')+pen('=',293+more,y,A)+total(v,320+more,y,22,f.length ? tint(BLOCK) : A.ink,A);
    steps.forEach((q,i)=>{
      const end=i===steps.length-1 && ask.length===1;
      if (!q.list) { row(side(q.line.t,x,y,s,step,A,q.known)+total(q.line.n,x+26,y,22,A.ink,A)+(q.block ? result(q.block,q.n) : result(q.f,q.v,end))); return; }
       
      let up=q.list[0];
      for (const l of q.list.slice(1)) {
        const c=count([...up.t,...l.t.map(([s,f])=>[s*q.k,f])]), gone=[...new Set(up.t.map(m=>m[1]))].filter(f=>!(f in c)).sort((a,b)=>a-b);
        const sorted=t=>{
          const stay=t.filter(m=>!gone.includes(m[1])).sort((a,b)=>b[0]-a[0]||a[1]-b[1]), go=gone.flatMap(f=>t.filter(m=>m[1]===f));
          return stay.length && stay[0][0]<0 ? [...go,...stay] : [...stay,...go];
        };
        const over=sorted(up.t), under=sorted(l.t), out=t=>t.flatMap((m,i)=>gone.includes(m[1]) ? [i] : []), edge=x-15-(Math.max(over.length,under.length)-1)*step-s-4;
        row(side(over,x,y,s,step,A,{},out(over))+total(up.n,x+26,y,22,A.ink,A));
        row(side(under,x,y,s,step,A,{},out(under))+total(l.n,x+26,y,22,A.ink,A)
          +pen(q.k>0?'+':'-',edge-12,y,A)+`<path d="M${edge-20} ${rh-1}H${x+42}" stroke="${A.ink}" stroke-width="2"/>`);
        up={t:terms(c),n:up.n+q.k*l.n};
      }
      row(side(up.t,x,y,s,step,A)+total(up.n,x+26,y,22,A.ink,A)+(q.times>1||q.k>0 ? result(q.f,q.v,false) : ''));
    });
    if (ask.length>1) row(`<rect x="${x-15-2*step+4}" y="1.5" width="${2*step+60}" height="${rh-3}" rx="5" fill="#f8eaca" stroke="${A.gold}" stroke-width="1.5"/>`
      +side(ask,x,y,s,step,A,known)+total(answer,x+26,y,22,A.ink,A));
    return rows.join('');
  },
  thumb:A=>figure(0,20,29,40,A)+A.at(50.5,29,1.5,pen('+',0,0,A))+figure(2,82,29,44,A)
    +A.at(30,76,1.6,pen('=',0,0,A))+A.text(7,63,91,46)
};
