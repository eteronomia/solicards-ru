 
 
 

 
 
function prove(scales) {
  const figures=[...new Set(scales.map(s=>s[0]+s[1]).join(''))].sort(), r={}, steps=[];
  for (const a of figures) { r[a]={}; for (const b of figures) r[a][b]=a===b ? 1 : 0; }
  let news=true;
  const learn=(a,b,strict)=>{ if (r[a][b]) return false; r[a][b]=strict ? 2 : 1; if (!strict) r[b][a]=1; return news=true; };
   
   
  const read=(s,i)=>{
    const both=cut(s)[0], found=[];
    for (const [light,heavy] of s[2]<0 ? [[1,0]] : s[2]>0 ? [[0,1]] : [[0,1],[1,0]]) for (const m of [0,1]) for (const n of [0,1]) {
      const u=s[light], d=s[heavy], out=u[m], off=d[n], rest=u[1-m], stays=d[1-n];
      if (!rest || !stays || rest===stays || (!out && off) || (both && (out!==both || off!==both))) continue;
      const more=out===off ? 1 : !off ? 2 : r[off][out];
      if (!more || r[rest][stays]) continue;
      const step={i,off,out,rest,stays,strict:!!(s[2] || more===2)};
      if (s[0][1] && s[1][1]) found.push(step); else learn(rest,stays,step.strict);
    }
     
    const best=found.find(p=>!found.some(q=>r[p.rest][q.rest]===2 || r[q.stays][p.stays]===2));
    if (best) { learn(best.rest,best.stays,best.strict); steps.push(best); }
  };
  const single=s=>!s[0][1] && !s[1][1];
  while (news) {
    news=false;
    scales.forEach((s,i)=>{ if (single(s)) read(s,i); });
    for (const b of figures) for (const a of figures) if (r[a][b]) for (const c of figures) if (r[b][c] && a!==c) learn(a,c,r[a][b]+r[b][c]>2);
    if (!news) scales.forEach((s,i)=>{ if (!news && !single(s)) read(s,i); });
  }
  return {figures,r,steps};
}
const heaviest=({figures,r})=>figures.filter(a=>!figures.some(b=>r[a][b]===2));

 
 
function line(scales,{figures,r}) {
  const s=scales.find(s=>!s[2] && (s[0]+s[1]).length===3), [pair,one]=s ? (s[0][1] ? s : [s[1],s[0]]) : [];
  const units=[...pair ? [pair] : [],...figures.filter(f=>!pair?.includes(f))];
   
  const than=(a,b)=>a===b ? 1 : a===pair ? r[one][b] : b!==pair ? r[a][b] : r[a][one] || ([...pair].some(f=>r[a][f]) ? 2 : 0);
  const below=a=>units.filter(b=>than(b,a)===2).length, heaps=units.sort((a,b)=>below(a)-below(b));
  const signs=heaps.slice(1).map((b,i)=>['','=','<'][than(heaps[i],b)]);
  return signs.includes('') ? null : {heaps,signs};
}

const rises=scales=>scales.map(s=>s[2]<0 ? s[1] : s[2]>0 ? s[0] : '').join('');
const falls=scales=>scales.map(s=>s[2]<0 ? s[0] : s[2]>0 ? s[1] : '').join('');
const cut=s=>[...s[0]].filter(f=>s[1].includes(f));
 
 
const out=scales=>scales.map(s=>s[2] ? [...s[s[2]>0 ? 0 : 1]].filter(f=>!cut(s).includes(f)).join('') : s.slice(0,2).filter((h,i)=>h[1] && (h[0]===h[1] || !s[1-i][1])).join('')).join('');
 
 
const known={};
function all(w) {
  if (known[w]) return known[w];
  const n=w.length, one=w.map((v,i)=>[String(i),v]), two=[], out={order:[],same:[],sum:[],off:[],even:[]};
  for (let i=0;i<n;i++) for (let j=i;j<n;j++) two.push([i+''+j,w[i]+w[j]]);
  const near=(a,b)=>{ const [x,y]=[w[a],w[b]].sort((p,q)=>p-q); return x<y && !w.some(v=>v>x && v<y); };
  const put=(a,b)=>[a[0],b[0],Math.sign(b[1]-a[1])];
  for (let i=0;i<n;i++) for (let j=0;j<i;j++) if (w[i]===w[j] || near(i,j)) out[w[i]===w[j] ? 'same' : 'order'].push(put(one[j],one[i]));
  for (const p of two) for (const s of one) if (p[1]===s[1] && p[0][0]!==p[0][1]) out.sum.push(put(p,s));
  two.forEach((p,i)=>{ for (const q of two.slice(0,i)) {
    const s=put(q,p), twice=[p,q].some(h=>h[0][0]===h[0][1]);
    if (cut(s).length) { if (!twice && near(...[...s[0]+s[1]].filter(f=>f!==cut(s)[0]))) out.off.push(s); }
    else if (!s[2] && new Set(p[0]+q[0]).size>2 && [0,1].some(m=>near(p[0][m],q[0][0]) || near(p[0][m],q[0][1]))) out.even.push(s);
  } });
  return known[w]=out;
}

 
 
const sum={n:4,kinds:['sum','order'],why:'sum'}, even={n:4,kinds:['even','order','order'],why:'even'};
const plans=[
  [sum,sum,{n:4,kinds:['order','order','order'],why:'order'}],
  [even,{n:5,kinds:['even','same','order','order'],why:'even'},{n:5,kinds:['off','same','order','order'],why:'off'}],
  [{n:5,kinds:['off','even','even','even'],why:'both'}]
];

export default {
  id:'rank', family:'machines',
   
  levels:[0,1,2],
  make(level,R) {
    level=Math.min(level,2);
     
    const list=plans[level], {n,kinds,why}=list[R.list(5,()=>R.rand(60)).reduce((a,b)=>a+b)%list.length], ties=kinds.filter(k=>k==='same').length;
    for (let t=0;t<300;t++) {
       
      const w=R.shuffle(level<2 ? [1,2,3,4,5,6,7] : [1,2,3,4,5,6,7,8,9]).slice(0,n-ties).sort((a,b)=>a-b);
      for (let i=0;i<ties;i++) w.push(R.pick(w.slice(0,-1-i)));
      w.sort((a,b)=>a-b);
      const pool=all(w), scales=[];
      for (const k of kinds) if (pool[k].length) scales.push(R.pick(pool[k]));
      if (scales.length<kinds.length || new Set(scales.map(String)).size<kinds.length) continue;
      if (new Set(scales.map(s=>s[0]+s[1]).join('')).size<n) continue;
       
       
      const top=String(n-1), left=gone=>[...top+'0123'].filter((f,i,l)=>+f<n && l.indexOf(f)===i && !gone.includes(f)), up=left(rises(scales)), open=left(out(scales));
      if (level && (up.join()===top || open.length<=level)) continue;
       
      const down=falls(scales);
      if (level && up.filter(f=>down.includes(f)).join()===top && R.rand(4)) continue;
      const p=prove(scales);
      if (heaviest(p).join()!==top || !line(scales,p)) continue;
       
      const without=i=>prove(scales.filter((_,j)=>j!==i));
      if (level>1 ? p.steps.some((s,k)=>without(s.i).steps.length!==k) : scales.some((s,i)=>{ const q=without(i); return q.figures.length===n && heaviest(q).length===1; })) continue;
       
      if (level>1 && p.steps.every((s,k)=>s.off===s.out || p.steps.slice(0,k).some(t=>t.rest===s.off && t.stays===s.out))) continue;
       
      const looks=R.shuffle(['0','1','2','3','4']), name=h=>R.shuffle([...h].map(f=>looks[f])).join('');
      const chain=(up=>[...scales].sort((p,q)=>(up ? 1 : -1)*(p[0]+p[1]<q[0]+q[1] ? -1 : 1)))(R.coin());
      const data={scales:(why==='order' ? chain : R.shuffle(scales)).map(([a,b,tip])=>R.coin() ? [name(a),name(b),tip] : [name(b),name(a),-tip||0])};
       
      const {steps}=prove(data.scales);
      if (steps.length!==kinds.filter(k=>k==='off'||k==='even').length || steps.some(s=>!s.strict)) continue;
      const wrong=p.figures.filter(f=>f!==top).reverse().sort((a,b)=>open.includes(b)-open.includes(a));
      return {data,answer:looks[top],wrong:wrong.map(f=>looks[f]),why};
    }
    return null;
  },
   
  accepts(data,a) { return heaviest(prove(data.scales)).includes(a); },
  clue({scales}, A) {
    const p=scales.map(s=>balance(A,s)), up=p.length>2 ? 2*H+12 : H;
    return A.svg(2*W+GAP,up,p.map((g,i)=>A.at(p.length===3&&i===2 ? (W+GAP)/2 : i%2*(W+GAP),i>1 ? H+12 : 0,1,g)).join(''));
  },
  card(data,a,A) { return piece(A,a,50,50,56); },
  solution(data,answer,A) {
    const p=prove(data.scales), rows=[];
    for (const s of p.steps) {
      const all=data.scales[s.i], left=all[0].includes(s.rest) && all[1].includes(s.stays);
      const end=balance(A,left ? [s.rest,s.stays,1] : [s.stays,s.rest,-1],SMALL);
      if (s.off===s.out) rows.push(strip(A,[[balance(A,all,WIDE,s.off),WIDE.wide],[end,SMALL.wide]],['→']));
      else rows.push(strip(A,[[balance(A,all,WIDE),WIDE.wide],[balance(A,left ? [s.out,s.off,-1] : [s.off,s.out,1],SMALL),SMALL.wide],[end,SMALL.wide]],['+','→']));
    }
    const {heaps,signs}=line(data.scales,p), u=60, last=heaps.length-1;
    const tiles=heaps.map((h,i)=>{
      const wide=h.length>1 ? 122 : u;
      return [A.box(1,1,wide-2,u-2,i===last ? '#f5dc9d' : A.paper,6,i===last ? A.gold : '#cabb9e')+[...h].map((f,j)=>piece(A,f,wide/2+(j-(h.length-1)/2)*66,u/2,36)).join('')+(h.length>1 ? A.at(wide/2,u/2,.8,A.line(pens['+'])) : ''),wide];
    });
    rows.push(strip(A,tiles,signs,u,34));
     
    return rows.map(v=>rows[1] ? v.replace(/viewBox="0 0 (\S+) (\d+)"/,(_,x,y)=>`viewBox="0 -7 ${x} ${+y+7}"`) : v).join('');
  },
  thumb(A) {
    return `<path d="M50 70V88" stroke="${A.ink}" stroke-width="5"/><path d="M20 44V61L80 79V62" fill="none" stroke="${A.ink}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`
      +A.dot(50,70,5.5,A.ink)+foot(A,50,88,20)+pan(A,20,38,18.5)+pan(A,80,56,18.5)+piece(A,'2',20,21,32)+piece(A,'0',80,39,33);
  }
};

 
 
const H=98, GAP=20, W=166, LOW=80;
const BIG={arm:43,pan:34,wide:W,floor:43,swing:12,stem:23}, WIDE={...BIG,wide:158,floor:39,swing:9,stem:17}, SMALL={arm:30,pan:22,wide:108,floor:39,swing:9,stem:17};
 
function piece(A,f,x,y,u) {
  const body=f==='0' ? `<rect x="7" y="7" width="86" height="86" rx="5" fill="${A.teal}"/>`
    : f==='1' ? `<circle cx="50" cy="50" r="35" fill="none" stroke="${A.ink}" stroke-width="23"/>`
    : f==='2' ? A.dot(50,50,47,A.red)
    : f==='3' ? `<path d="M50 9L95 89H5Z" fill="${A.gold}" stroke="${A.gold}" stroke-width="8" stroke-linejoin="round"/>`
    : `<path d="M${star}Z" fill="${A.teal}" stroke="${A.teal}" stroke-width="7" stroke-linejoin="round"/>`;
  return A.at(+(x-u/2).toFixed(2),+(y-u/2).toFixed(2),u/100,body);
}
const star=Array.from({length:10},(_,i)=>{ const a=(i*36-90)*Math.PI/180, r=i%2 ? 23 : 50; return (50+r*Math.cos(a)).toFixed(1)+' '+(54+r*Math.sin(a)).toFixed(1); }).join('L');
const pan=(A,x,y,r)=>`<path d="M${x-r} ${y}H${x+r}Q${x+r-3} ${y+7} ${x+r-12} ${y+7}H${x-r+12}Q${x-r+3} ${y+7} ${x-r} ${y}Z" fill="${A.ink}" stroke="${A.ink}" stroke-width="2" stroke-linejoin="round"/>`;
const foot=(A,x,y,r)=>`<path d="M${x-r} ${y+6}Q${x-r} ${y-1} ${x-r+8} ${y-1}H${x+r-8}Q${x+r} ${y-1} ${x+r} ${y+6}Z" fill="${A.ink}"/>`;
function balance(A,[left,right,tip],size=BIG,off='') {
  const {arm,wide,swing,stem}=size, c=wide/2, x=[c-arm,c+arm], floor=[size.floor-tip*swing,size.floor+tip*swing], u=27, r=size.pan, beam=size.floor+stem, end=beam+swing+6;
  const on=[left,right].map((h,i)=>[...h].map((f,j)=>{
    const px=x[i]+(j-(h.length-1)/2)*(u+5), py=floor[i]-1.5-u*.47;
    if (f!==off) return piece(A,f,px,py,u);
     
    return `<g opacity=".3">${piece(A,f,px,py,u)}</g><path d="M${px-13} ${py+13}L${px+13} ${py-13}" stroke="${A.red}" stroke-width="3.5" stroke-linecap="round"/>`;
  }).join('')).join('');
  return `<path d="M${c} ${beam}V${end}" stroke="${A.ink}" stroke-width="4"/><path d="M${x[0]} ${floor[0]+6}V${floor[0]+stem}L${x[1]} ${floor[1]+stem}V${floor[1]+6}" fill="none" stroke="${A.ink}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`
    +A.dot(c,beam,5,A.ink)+foot(A,c,end,22)+x.map((v,i)=>pan(A,v,floor[i],r)).join('')+on;
}
 
const pens={'<':'M6 -9L-8 0L6 9','=':'M-8 -5H8M-8 5H8','+':'M-8 0H8M0 -8V8'};
function strip(A,items,signs,h=LOW,gap=48) {
  let x=0, out='';
  items.forEach(([art,wide],i)=>{
    out+=A.at(x,0,1,art); x+=wide;
    if (i<signs.length) { out+=signs[i]==='→' ? A.sign('→',x+gap/2,h/2+2) : A.at(x+gap/2,h/2,1,A.line(pens[signs[i]])); x+=gap; }
  });
  return A.svg(x,h,out);
}
