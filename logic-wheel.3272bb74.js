 
 
 
 

 
 
const ways=n=>{
  const all=[], by={};
  for (let i=0;i<n;i++) { all.push({leaf:i}); by[1<<i]=[i]; }
  const count=m=>m.toString(2).split('1').length-1;
  const sets=Array.from({length:(1<<n)-1},(_,i)=>i+1).sort((a,b)=>count(a)-count(b));
  for (const m of sets) if (count(m)>1) {
    by[m]=[];
    for (let a=(m-1)&m;a;a=(a-1)&m) if (a<(m^a)) for (const i of by[a]) for (const j of by[m^a])
      for (const op of n<4 ? '+-_*/' : '+-_*') { by[m].push(all.length); all.push({op,i,j}); }
  }
  return all;
};
const WAYS={2:ways(2),3:ways(3),4:ways(4)};
const work=v=>{
  const list=WAYS[v.length], out=new Float64Array(list.length);
  for (let n=0;n<list.length;n++) {
    const w=list[n];
    if (w.op===undefined) { out[n]=v[w.leaf]; continue; }
    const a=out[w.i], b=out[w.j];
    out[n]=w.op==='+' ? a+b : w.op==='*' ? a*b : w.op==='-' ? Math.abs(a-b) : w.op==='_' ? a-b : Math.max(a,b)/Math.min(a,b);
  }
  return out;
};
 
 
 
 
let last, lastFound;
function possible(data,only) {
  if (data===last) return lastFound;
  const {f,m}=data, found=new Set(), up=(a,b)=>a-b;
  for (const sorted of [false,true]) {
    if (only && [...found].some(x=>x!==only)) return new Set();
     
    const list=WAYS[f[0].length], order=v=>sorted ? [...v].sort(up) : v, one=work(order(f[0])), two=work(order(f[1]));
    let three;
    for (const s of [1,-1]) for (let i=0;i<list.length;i++) {
      const p=one[i]*s, d=m[0]-p;
       
      if (Math.abs(d)>9 && p<3) continue;
      const q=two[i]*s;
      if (Math.abs(m[1]-q-d)>1e-9 && Math.abs(m[0]*q-m[1]*p)>1e-9) continue;
      const r=(three=three||work(order(f[2])))[i]*s;
      if (d===0 && q===m[1]) found.add(r);
       
      if (Math.abs(d)<=9 && m[1]-q===d && (f[0].length<4 || simple(list,i))) found.add(r+d);
      for (const k of [2,3,4,5]) {
        if (p*k===m[0] && q*k===m[1]) found.add(r*k);
        if (p===m[0]*k && q===m[1]*k) found.add(r/k);
      }
    }
  }
  last=data; lastFound=found;
  return found;
}
const simple=(list,i)=>{ const w=list[i]; return w.op===undefined || (w.op!=='*' && simple(list,w.i) && simple(list,w.j)); };

 
 
 
const signs=n=>n ? signs(n-1).flatMap(c=>[-1,0,1].map(x=>[...c,x])) : [[]];
const SIGNS={2:signs(2),3:signs(3),4:signs(4)};
let lastOdd, lastOddFound;
function odd(data) {
  if (data===lastOdd) return lastOddFound;
  const {f,m}=data, n=f[0].length, found=new Set();
   
  const fits=(a,b,c,most=0)=>{ const d=m[0]-a; if (Math.abs(d)<=most && m[1]-b===d) found.add(c+d); };
  for (const c of SIGNS[n]) {
    const [a,b,z]=f.map(v=>v.reduce((s,x,i)=>s+x*c[i],0));
    fits(a*a,b*b,z*z);
    for (let i=0;i<n;i++) if (c[i]===0) {
      for (const k of [2,3]) fits(a+k*f[0][i],b+k*f[1][i],z+k*f[2][i],n<4 ? 3 : 0);
      fits(a+f[0][i]**2,b+f[1][i]**2,z+f[2][i]**2);
    }
  }
  for (let i=0;i<n;i++) {
    for (const k of [2,3,4,5]) fits(f[0][i]*k,f[1][i]*k,f[2][i]*k,9);
    for (let j=0;j<n;j++) if (i!==j) for (const k of [-3,-2,-1,1,2,3]) fits(...f.map(v=>(v[i]+k)*v[j]));
  }
  if (n===4) for (const [a,b,c,d] of [[0,1,2,3],[0,2,1,3],[0,3,1,2]]) for (const s of [1,-1]) for (const t of [1,-1])
    fits(...f.map(v=>s*v[a]*v[b]+t*v[c]*v[d]),9);
  lastOdd=data; lastOddFound=found;
  return found;
}

 
 
const others=(n,out)=>[0,1,2,3].slice(0,n).filter(i=>!out.includes(i));
const RULES={2:[],3:[],4:[]};
const rule=(n,why,dark,light,value,sum,k=0)=>RULES[n].push({why,dark,light,k,sum,value:v=>value(dark.map(i=>v[i]),light.map(i=>v[i]))});
rule(2,'sum',[0,1],[],d=>d[0]+d[1],'D+D');
rule(2,'times',[0,1],[],d=>d[0]*d[1],'D*D');
rule(3,'sum',[0,1,2],[],d=>d[0]+d[1]+d[2],'D+D+D');
rule(4,'sum',[0,1,2,3],[],d=>d[0]+d[1]+d[2]+d[3],'D+D+D+D');
rule(3,'product',[0,1,2],[],d=>d[0]*d[1]*d[2],'D*D*D');
for (let k=2;k<=6;k++) {
  rule(3,'less',[0,1,2],[],d=>d[0]+d[1]+d[2]-k,'D+D+D-K',k);
  rule(3,'more',[0,1,2],[],d=>d[0]+d[1]+d[2]+k,'D+D+D+K',k);
}
for (const i of [0,1,2]) {
  const o=others(3,[i]);
  rule(3,'minus',o,[i],(d,l)=>d[0]+d[1]-l[0],'D+D-L');
  rule(3,'timesplus',o,[i],(d,l)=>d[0]*d[1]+l[0],'D*D+L');
  rule(3,'timesminus',o,[i],(d,l)=>d[0]*d[1]-l[0],'D*D-L');
  rule(3,'sumtimes',o,[i],(d,l)=>(d[0]+d[1])*l[0],'(D+D)*L');
}
 
for (const dark of [[0,3],[1,2],[0,1],[2,3],[0,2],[1,3]]) {
  const light=others(4,dark);
  if (dark[0]===0) {
    rule(4,'twoplus',dark,light,(d,l)=>d[0]*d[1]+l[0]*l[1],'(D*D)+(L*L)');
    rule(4,'gaps',dark,light,(d,l)=>Math.abs(d[0]-d[1])*Math.abs(l[0]-l[1]));
  }
  rule(4,'twominus',dark,light,(d,l)=>d[0]*d[1]-l[0]*l[1],'(D*D)-(L*L)');
}
const fitting=({f,m})=>RULES[f[0].length].filter(r=>r.value(f[0])===m[0] && r.value(f[1])===m[1]);

 
const TRI=[[53,18.5],[18.5,94.5],[87.5,94.5]], HALF=[[20.5,53],[85.5,53]], WHEEL=[[28.5,29],[77.5,29],[28.5,77],[77.5,77]];
function figure(v,mid,A,{dark=[],light=[],size=22}={}) {
  const num=(s,x,y,c,z=s>9 ? size*.88 : size)=>A.text(s,x,(y+z*.355).toFixed(1),z,c);
  const ring=(x,y,r,fill,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${c}" stroke-width="3.5"/>`;
  let art, cy;
  if (v.length===3) {
    cy=72;
    art=`<path d="M53 18.5 87.5 94.5H18.5Z" fill="#ece3cc" stroke="${A.teal}" stroke-width="4" stroke-linejoin="round"/>`
      +v.map((n,i)=>ring(...TRI[i],16.5,dark.includes(i) ? A.teal : A.paper,light.includes(i) ? A.gold : A.teal)
        +num(n,...TRI[i],dark.includes(i) ? A.paper : A.ink)).join('');
  } else if (v.length===2) {
    cy=53;
    art=`<circle cx="53" cy="53" r="50.5" fill="${A.paper}" stroke="${A.teal}" stroke-width="3.5"/><path d="M53 2.5V103.5" stroke="${A.teal}" stroke-width="3.5"/>`
      +v.map((n,i)=>num(n,...HALF[i],A.ink,size*1.25)).join('');
  } else {
    cy=53;
    const part=['M53 53V2.5A50.5 50.5 0 0 0 2.5 53Z','M53 53V2.5A50.5 50.5 0 0 1 103.5 53Z','M53 53V103.5A50.5 50.5 0 0 1 2.5 53Z','M53 53V103.5A50.5 50.5 0 0 0 103.5 53Z'];
    art=part.map((d,i)=>`<path d="${d}" fill="${dark.includes(i) ? A.teal : light.includes(i) ? '#f3dfb4' : A.paper}"/>`).join('')
      +`<path d="M53 2.5V103.5M2.5 53H103.5" stroke="${dark.length ? A.paper : A.teal}" stroke-width="3.5"/><circle cx="53" cy="53" r="50.5" fill="none" stroke="${A.teal}" stroke-width="3.5"/>`
      +v.map((n,i)=>num(n,...WHEEL[i],dark.includes(i) ? A.paper : A.ink)).join('');
  }
  return art+(mid===null ? ring(53,cy,17.5,'#f8eaca',A.gold)+num('?',53,cy,A.red,26)
    : ring(53,cy,17.5,A.red,A.red)+num(mid,53,cy,A.paper,size>22 ? 24 : mid>9 ? 21.5 : 22));
}

export default {
  id:'wheel', family:'numbers', sorted:true,
   
  levels:[0,1,2],
  make(level,R) {
    level=Math.min(level,2);
    const why=R.pick([['sum'],['less','more','minus','minus','product'],['twoplus','twominus']][level]), n=level+2;
    const rule=R.pick(RULES[n].filter(r=>r.why===why)), top={sum:9,less:12,more:12,minus:12,product:6,twoplus:8,twominus:9}[why];
     
    const place=R.rand(4096)%4;
    for (let round=0;round<300;round++) {
      const f=R.list(3,()=>R.shuffle(R.list(top-(level ? 1 : 0),i=>i+(level ? 2 : 1))).slice(0,n));
      const all=f.map(rule.value);
      if (all.some((x,i)=>x<Math.max(5,why==='sum'||why==='more' ? Math.max(...f[i])+2 : 5) || x>99) || new Set(all).size<3) continue;
       
      if (level && [[0,1],[0,2],[1,2]].some(([a,b])=>f[a].filter((x,i)=>x===f[b][i]).length>1)) continue;
      const data={f,m:all.slice(0,2)}, answer=all[2];
      const can=possible(data,answer);
      if (can.size!==1 || !can.has(answer) || fitting(data).length!==1) continue;
       
      const taboo=new Set([answer,...this.row(data),...odd(data)]), low=why==='sum'||why==='more' ? Math.max(...f[2]) : 1;
      const slips=RULES[n].map(r=>r.value(f[2])).filter(x=>x>answer*.45 && x<answer*2.1);
      const wide=Math.max(3,Math.round(answer*.14));
      const near=R.list(6,()=>answer+(R.coin() ? 1 : -1)*R.between(1,wide)).concat(answer+10,answer-10);
      const pool=[...new Set([...R.shuffle(slips).slice(0,5),...R.shuffle([...near,...slips.map(x=>x+R.between(-2,2))])])]
        .filter(x=>x>low && x<100 && !taboo.has(x));
      const below=pool.filter(x=>x<answer).slice(0,place), above=pool.filter(x=>x>answer).slice(0,3-place);
      if (below.length+above.length<3) continue;
      return {data,answer,wrong:[...below,...above],why};
    }
    return null;
  },
   
  row:({m:[a,b]})=>[a,b,2*b-a,b*b/a],
  accepts(data,a) { return possible(data).has(a) || odd(data).has(a) || this.row(data).includes(a); },
  clue({f,m},A) {
    return A.svg(350,f[0].length===3 ? 113 : 106,f.map((v,i)=>A.at(i*122,0,1,figure(v,i<2 ? m[i] : null,A))).join(''));
  },
  card:(data,a,A)=>A.text(a,50,66,46),
   
  solution(data,answer,A) {
    const {f,m}=data, r=fitting(data)[0], plain=!r.light.length, all=[...m,answer];
    const wide={'(':9,')':9,K:13}, signs={'+':'+','-':'\u2212','*':'\u00d7'};
    let x=98, art=A.at(0,0,f[0].length===3 ? .68 : .72,figure(f[2],answer,A,{dark:plain ? [] : r.dark,light:r.light,size:25}));
    const put=(s,x,y,c,anchor='middle')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${c}" font-size="18" font-weight="700">${s}</text>`;
     
    const order=[...r.dark,...r.light].map(i=>f.some(v=>v[i]>9) ? 25 : 13);
    const cols=[...r.sum].map(t=>{ const w='DL'.includes(t) ? order.shift() : wide[t]||24; x+=w; return [t,x-w/2]; });
    f.forEach((v,row)=>{
      const y=19+row*25, D=r.dark.map(i=>v[i]), L=r.light.map(i=>v[i]);
      for (const [t,at] of cols) art+=put(t==='D' ? D.shift() : t==='L' ? L.shift() : t==='K' ? r.k : signs[t]||t,at,y,
        t==='D' ? A.teal : t==='L' ? '#96601a' : t==='K' ? A.red : A.ink);
      art+=put('=',x+13,y,A.ink)+put(all[row],x+50,y,row===2 ? A.red : A.ink,'end');
    });
    return A.svg(x+52,77,art);
  },
  thumb(A) {
    const spots=[[50,20],[20,80],[80,80]];
    return `<path d="M50 20 80 80H20Z" fill="#ece3cc" stroke="${A.teal}" stroke-width="5" stroke-linejoin="round"/>`
      +spots.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="17" fill="${A.teal}"/>`+A.text([2,3,4][i],x,y+9.5,27,A.paper)).join('')
      +A.text('?',50,70,36,A.red);
  }
};
