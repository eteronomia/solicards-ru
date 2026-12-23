 
 
 
const pad=2;
const swap=(s,[i,j])=>{ const t=[...s]; [t[i],t[j]]=[t[j],t[i]]; return t.join(''); };
const put=(s,[i],v)=>s.slice(0,i)+v+s.slice(i+1);
 
function tile(v,x,y,u,A) {
  const form=v>>1, colour=[A.red,A.teal,A.gold][form], w=u*.15, look=`fill="${v&1 ? A.paper : colour}" stroke="${colour}" stroke-width="${w.toFixed(2)}"`;
  const f=n=>+n.toFixed(2), r=u*[.4,.36,.465][form]-w*[.5,.5,.71][form];
  if (form===0) return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" ${look}/>`;
  if (form===1) return `<rect x="${f(x-r)}" y="${f(y-r)}" width="${f(2*r)}" height="${f(2*r)}" ${look}/>`;
  return `<path d="M${f(x)} ${f(y-r)}L${f(x+r)} ${f(y)}L${f(x)} ${f(y+r)}L${f(x-r)} ${f(y)}Z" ${look}/>`;
}
const plate='<rect width="100" height="100" rx="5" fill="#f3e8cd"/>';
const mosaic=(s,A,show=()=>true)=>{
  const n=Math.sqrt(s.length), u=(100-2*pad)/n;
  return [...s].map((v,i)=>show(i) ? tile(+v,pad+(i%n+.5)*u,pad+(Math.floor(i/n)+.5)*u,u,A) : '').join('');
};
 
 
 
const LEVELS=[
  {n:3,moved:false,span:[8,12]},
  {n:4,moved:true,span:[24,32]}
];
 
 
function seconds(four,answer,n) {
  let left=[0,1,2,3], t=0;
  for (let r=0;r<n && left.length>1;r++) {
    const row=s=>s.slice(r*n,r*n+n);
    t+=.7+left.length*(n>3 ? 2 : 1.5);
    left=left.filter(i=>row(four[i])===row(four[answer]));
  }
  return t;
}
export default {
  id:'match', family:'eyes', sorted:true, levels:[0,1],
  make(level,R) {
    const {n,moved,span}=LEVELS[Math.min(level,1)], kinds='012345', near=(a,b)=>Math.abs(a%n-b%n)<2 && Math.abs(Math.floor(a/n)-Math.floor(b/n))<2;
    const base=R.shuffle(R.list(n*n,i=>kinds[i%kinds.length])).join('');
    for (let tries=0;tries<40;tries++) {
       
      const places=[];
      for (let k=0;places.length<3 && k<60;k++) {
        const i=R.rand(n*n), across=R.coin(), j=!moved ? i : across ? i+1 : i+n;
        if (j>=n*n || (moved && across && j%n===0) || (moved && base[i]===base[j])) continue;
        if (!places.flat().some(p=>near(p,i)||near(p,j))) places.push([i,j]);
      }
      if (places.length<3) continue;
      const other=i=>R.pick([...kinds].filter(v=>v!==base[i])), change=places.map(p=>moved ? [p] : [p,other(p[0])]);
      const make=(s,[p,v])=>moved ? swap(s,p) : put(s,p,v);
       
       
      const four=R.shuffle(R.coin() ? [base,make(base,change[0]),make(base,change[1]),make(make(base,change[0]),change[1])]
        : [base,...change.map(c=>make(base,c))]);
      const answer=R.rand(4), t=seconds(four,answer,n);
      if (t>=span[0] && t<=span[1]) return {data:{big:four[answer],four},answer,wrong:[0,1,2,3].filter(i=>i!==answer)};
    }
    return null;
  },
  accepts:(d,a)=>d.four[a]===d.big,
  look:(d,a)=>d.four[a],
  clue:(d,A)=>A.svg(100,100,plate+mosaic(d.big,A)),
  card:(d,a,A)=>plate+mosaic(d.four[a],A),
   
  solution(d,answer,A) {
    const n=Math.sqrt(d.big.length), u=(100-2*pad)/n;
    const body=d.four.map((s,k)=>{
      const off=[...s].flatMap((v,i)=>v===d.big[i] ? [] : [i]);
      const rings=off.filter(i=>!(i%n && off.includes(i-1)) && !off.includes(i-n)).map(i=>{
        const w=(i+1)%n && off.includes(i+1) ? 2 : 1, h=off.includes(i+n) ? 2 : 1, g=1;
        return `<rect x="${pad+i%n*u-g}" y="${pad+Math.floor(i/n)*u-g}" width="${w*u+2*g}" height="${h*u+2*g}" rx="${Math.min(8,u/2)}" fill="${A.paper}" stroke="${A.ink}" stroke-width="3.5"/>`;
      }).join('');
      const art=off.length ? plate+'<g opacity=".28">'+mosaic(s,A,i=>!off.includes(i))+'</g>'+rings+mosaic(s,A,i=>off.includes(i))
        : plate+mosaic(s,A)+`<rect x="-3" y="-3" width="106" height="106" rx="7" fill="none" stroke="${A.teal}" stroke-width="5"/>`;
      return A.at(6+k*116,6,1,art)+A.text(k+1,56+k*116,130,20,off.length ? A.ink : A.teal);
    }).join('');
     
    return A.svg(460,132,body).replace('<svg ','<svg style="max-height:none" ');
  },
  thumb(A) {
    const u=22, one=x=>A.box(x+1,14,46,72,'#f3e8cd',5)+['0','3','5','0','2','4'].map((v,i)=>tile(+v,x+2+(i%2+.5)*u,17+(Math.floor(i/2)+.5)*u,u,A)).join('');
    return one(0)+one(52);
  }
};
