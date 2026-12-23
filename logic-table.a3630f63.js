 
 
 
 
const RULES={
  sum:     {f:(a,b)=>a+b,     say:(a,b,c)=>[a,'+',b,'=',c]},
  less:    {f:(a,b)=>a-b,     say:(a,b,c)=>[a,'-',b,'=',c]},
  times:   {f:(a,b)=>a*b,     say:(a,b,c)=>[a,'×',b,'=',c]},
  share:   {f:(a,b)=>a/b,     say:(a,b,c)=>[a,'=',b,'×',c]},
  sumstep: {f:(a,b,k)=>a+b+k, say:(a,b,c,k)=>[a,'+',b,k<0?'-!':'+!',{red:Math.abs(k)},'=',c]},
  step:    {f:(a,b,k)=>a*b+k, say:(a,b,c,k)=>[a,'×',b,k<0?'-!':'+!',{red:Math.abs(k)},'=',c]},
  same:    {f:(a,b,k)=>k-a-b, say:(a,b,c,k)=>[a,'+',b,'+',c,'=',{red:k}]},
  twice:   {f:(a,b)=>2*a+b,   say:(a,b,c)=>[{red:2},'×!',a,'+',b,'=',c]},
  second:  {f:(a,b)=>a+2*b,   say:(a,b,c)=>[a,'+',{red:2},'×!',b,'=',c]}
};
const ROWS=[[0,1,2],[3,4,5],[6,7,8]], COLS=[[0,3,6],[1,4,7],[2,5,8]], SLANTS=[[0,4,8],[2,4,6]];
const values=(n,l)=>l.map(i=>n[i]), whole=(n,l)=>values(n,l).every(v=>v!==null);
 
const LOOSE=[];
for (let p=-1;p<2;p++) for (let q=-1;q<2;q++) LOOSE.push((a,b)=>p*a+q*b);
for (const [p,q] of [[2,1],[1,2],[2,-1],[-1,2],[2,0],[0,2]]) LOOSE.push((a,b)=>p*a+q*b);
LOOSE.push((a,b)=>a*b);
 
const EXACT=[(a,b)=>a/b,(a,b)=>b/a,(a,b)=>b*b/a,(a,b)=>Math.abs(a-b)];
for (let p=-3;p<4;p++) for (let q=-3;q<4;q++) if (p||q) EXACT.push((a,b)=>p*a+q*b);
for (let p=-1;p<2;p++) for (let q=-1;q<2;q++) if (p||q) EXACT.push((a,b)=>(p*a+q*b)/2,(a,b)=>a*b+p*a+q*b);
 
function readings(n,gap) {
  const out=new Set();
  for (const lines of [ROWS,COLS]) {
    const open=lines.find(l=>l.includes(gap)), [[a,b,c],[d,e,f]]=lines.filter(l=>l!==open).map(l=>values(n,l));
    const fill=w=>{ for (let v=1;v<100;v++) { const [g,h,i]=open.map(j=>j===gap ? v : n[j]); if (w(g,h)===i) out.add(v); } };
    for (const w of LOOSE) { const k=c-w(a,b); if (f-w(d,e)===k) fill((g,h)=>w(g,h)+k); }
    for (const w of EXACT) if (w(a,b)===c && w(d,e)===f) fill(w);
  }
  return out;
}
 
const FAR=[
   
  (a,b,c)=>a+b===c||a+c===b||b+c===a ? 1 : NaN,(a,b,c)=>a*b===c||a*c===b||b*c===a ? 1 : NaN,
  (a,b,c)=>a-b*c,(a,b,c)=>b-a*c,(a,b,c)=>c/(a+b),(a,b,c)=>c/(a-b),(a,b,c)=>c/a/b,(a,b,c)=>c*b/a,(a,b,c)=>c*a/b,
  (a,b,c)=>c-Math.abs(a-b),(a,b,c)=>c/Math.abs(a-b),(a,b,c)=>2*c-a-b,(a,b,c)=>2*c-a+b,(a,b,c)=>2*c+a-b,
  (a,b,c)=>c-a*a-b,(a,b,c)=>c-a-b*b,(a,b,c)=>c-a*a+b,(a,b,c)=>Math.max(a,b,c)-Math.min(a,b,c)];
 
for (let p=-3;p<4;p++) for (let q=-3;q<4;q++) if (p!==-1||q!==-1) FAR.push((a,b,c)=>c-p*a-q*b);
for (let p=-2;p<3;p++) for (let q=-2;q<3;q++) FAR.push((a,b,c)=>c-a*b-p*a-q*b);
 
const DIGITS=[(a,b,c)=>(a+b+c)%10,(a,b,c)=>[a,b,c].join('').split('').reduce((p,v)=>p+ +v,0)];
const like=(p,q)=>Math.abs(p-q)<1e-9;
function farfetched(n,gap) {
  const found=[];
  for (const lines of [ROWS,COLS]) {
    const open=lines.find(l=>l.includes(gap)), [one,two]=lines.filter(l=>l!==open).map(l=>values(n,l));
    for (const w of [...FAR,...DIGITS]) { const k=w(...one); if (like(k,w(...two))) found.push(v=>like(w(...open.map(i=>i===gap ? v : n[i])),k)); }
  }
  return v=>found.some(f=>f(v));
}
 
const joined=(one,two)=>LOOSE.some(w=>w(1,2)!==-3 && one[2]-w(one[0],one[1])===two[2]-w(two[0],two[1]))
  || EXACT.some(w=>w(one[0],one[1])===one[2] && w(two[0],two[1])===two[2]) || FAR.some(w=>like(w(...one),w(...two)));
 
function arrivals(n,gap) {
  const lines=[...ROWS,...COLS], total=values(n,lines.find(l=>whole(n,l))).reduce((p,q)=>p+q), out=new Set();
  (function go(m) {
    for (const l of [...lines,...SLANTS]) {
      const open=l.filter(i=>m[i]===null), v=total-values(m,l).reduce((p,q)=>p+q,0);
      if (open.length!==1) continue;
      if (open[0]===gap) out.add(v); else go(m.map((x,i)=>i===open[0] ? v : x));
    }
  })(n);
  return out;
}
 
 
const PLAN=[
  [['sum',0],['less',0]],
  [['sum',1],['less',1],['times',1],['sumstep',0],['times',0],['share',0]],
  [['square',0],['twice',1],['square',0],['second',1],['square',0],['step',1],['square',0],['square',0]]
];
function pair(level,rule,R) {
  switch (rule) {
    case 'sum': { const m=[12,49][level]; return [R.between(level?11:2,m),R.between(level?11:2,m)]; }
    case 'less': { const c=R.between(level?11:2,level?45:11), b=R.between(level?11:2,level?45:9); return [b+c,b]; }
    case 'share': { const b=R.between(2,9); return [b*R.between(3,12),b]; }
    case 'times': return [R.between(2,12),R.between(2,9)];
    case 'step': return [R.between(2,10),R.between(2,9)];
    case 'sumstep': return [R.between(3,30),R.between(3,30)];
    default: return [R.between(2,24),R.between(2,24)];
  }
}
 
 
function wrongs(answer,slips,under,level,fits,R) {
  const ok=v=>Number.isInteger(v)&&v>0&&v<100&&v!==answer&&Math.abs(v-answer)<=Math.max(7,answer*.45)&&fits(v);
  const real=R.shuffle([...new Set(slips)].filter(ok)).slice(0,4), near=[1,2,3,10].flatMap(x=>[answer-x,answer+x]);
  const list=[...new Set([...real,...R.shuffle([...real.flatMap(v=>[v+1,v-1,v+10,v-10]),...near].filter(ok))])];
  const three=[...list.filter(v=>v<answer).slice(0,under),...list.filter(v=>v>answer).slice(0,3-under)];
   
  return three.length<3 || level && Math.max(answer,...three)-Math.min(answer,...three)<6 ? null : three;
}
 
function plain(level,name,down,gap,under,R) {
  const {f}=RULES[name], k=/step/.test(name) ? R.between(1,name==='step'?6:9)*(R.coin()?1:-1) : 0, lines=down ? COLS : ROWS;
  const l=[0,1,2].map(()=>pair(level,name,R));
   
  if (level===2) {
    const i=gap<3 ? 1 : 0, [p,q]=[l[0][i],l[1][i]];
    l[2][i]=R.coin() ? p+q : p-q;
  }
  const t=l.map(([a,b])=>[a,b,f(a,b,k)]), n=Array(9);
  lines.forEach((line,i)=>line.forEach((j,p)=>{ n[j]=t[i][p]; }));
  if (n.some(v=>!Number.isInteger(v)||v<(level?2:1)||v>99) || new Set(n).size<(name==='times'||name==='share' ? 7 : 8)) return null;
  if (t.some(r=>new Set(r).size<3) || [0,1].some(j=>new Set(t.map(r=>r[j])).size<3)) return null;
  const answer=n[gap]; n[gap]=null;
  if (readings(n,gap).size!==1) return null;
  const strange=farfetched(n,gap), other=(down ? ROWS : COLS).find(x=>x.includes(gap)), [c,d]=values(n,other.filter(x=>x!==gap)), all=[];
  const [a,b,e]=values(n,lines.find(x=>x.includes(gap)));
   
  if (a!==null && b!==null) all.push(a+b,Math.abs(a-b),a*b,2*a+b,a+2*b,2*a-b,answer-k,answer+k,a*b+k+1);
  else { const x=a??b; all.push(e-x,Math.abs(2*e-x),(e+x)/2,e-2*x,Math.round((e-x)/2)+1,Math.round((e-x)/3),Math.round(e/x)+1,Math.round(e/x)-1,Math.abs(answer-k),answer+k,2*answer); }
  all.push(f(c,d,k),c+d,Math.abs(c-d),2*d-c);
  const wrong=wrongs(answer,all,under,level,v=>!strange(v),R);
  return wrong && {data:{n,gap,rule:name,down,step:k},answer,wrong,why:name+(down?'down':'')};
}
 
 
function crossed(row,col,gap,under,R) {
  const w=R.between(24,49), u=R.between(11,w-11), total=2*w, n=Array(9).fill(null), at=(r,c)=>r*3+c, low=11;
   
  const lines=[ROWS[row],COLS[col]], [first,then]=R.coin() ? lines : lines.reverse(), set=R.coin() ? [u,w-u,w] : [w,u,w-u];
  first.forEach((i,j)=>{ n[i]=set[j]; });
  const rest=then.filter(i=>n[i]===null), left=total-n[at(row,col)];
  if (left<2*low+1) return null;
  n[rest[0]]=R.between(low,left-low); n[rest[1]]=left-n[rest[0]];
  if (joined(values(n,ROWS[row]),values(n,COLS[col]))) return null;
   
  const r=(gap/3|0), c=gap%3, r1=3-row-r, c1=3-col-c, a=total-n[at(r1,col)], b=total-n[at(row,c1)], k=total-n[at(row,c)]-a;
  const from=Math.max(low,low-k), to=Math.min(99,a-low,b-low,99-k);
  if (to<from) return null;
  const shown=R.between(from,to), between=a-shown, other=b-shown, answer=k+shown;
  n[at(r1,c1)]=shown;
  if (new Set([...n.filter(v=>v!==null),between,other,answer]).size<9) return null;
  const top=n[at(row,c)], side=n[at(r,col)], strange=arrivals(n,gap);
   
  const slips=[between,other,answer+10,answer-10,total-top-shown,total-side-shown,total-top-side,Math.abs(a-top)];
  const wrong=wrongs(answer,slips,under,2,v=>!strange.has(v)&&!n.includes(v),R);
  return wrong && {data:{n,gap,rule:'same',down:0,step:total},answer,wrong,why:'square'};
}
const COL=110, ROW=71, line=['#cabb9e','#f8eaca'];
const PENS={'+':'M-6 0H6M0 -6V6','-':'M-6 0H6','=':'M-6 -3.5H6M-6 3.5H6','×':'M-4.6 -4.6L4.6 4.6M-4.6 4.6L4.6 -4.6'};
const pen=(s,x,y,c)=>`<path d="${PENS[s]}" transform="translate(${x} ${y})" fill="none" stroke="${c}" stroke-width="2.6" stroke-linecap="round"/>`;
 
const plan=(line,found,x,y,A)=>Array.from({length:9},(_,j)=>
  `<rect x="${x+j%3*9.5}" y="${y+(j/3|0)*9.5}" width="7.5" height="7.5" rx="1.5" fill="${!line.includes(j) ? '#ddd0b2' : found[j] ?? A.teal}"/>`).join('');
export default {
  id:'table', family:'numbers', sorted:true,
   
  levels:[0,1,2],
  make(level,R) {
    level=Math.min(level,2);
     
    const far=n=>R.rand(n*997)%n, [name,down]=PLAN[level][far(PLAN[level].length)];
     
    const under=far(4);
     
    const row=far(3), up=far(2), left=far(2);
     
     
    const col=(row+1+far(2))%3;
    const gap=name==='square' ? (row+1+up)%3*3+(col+1+left)%3 : level===2 ? up*3+row : level && !down && /times|share/.test(name) ? row*3+up : 8;
    for (let go=0;go<150;go++) {
      const q=name==='square' ? crossed(row,col,gap,under,R) : plain(level,name,down,gap,under,R);
      if (q) return q;
    }
    return null;
  },
  accepts:({n,gap},a)=>n.filter(v=>v===null).length>1 ? arrivals(n,gap).has(a) : readings(n,gap).has(a)||farfetched(n,gap)(a),
  clue({n,gap},A) {
    const w=3*COL, h=3*ROW, x=v=>2+(v+.5)*COL, y=v=>2+(v+.5)*ROW;
     
    const r=gap/3|0, c=gap%3, X=2+c*COL, Y=2+r*ROW, bend=(x,y)=>r===y && c===x ? 9 : 0, [a,b,d,e]=[bend(0,0),bend(2,0),bend(2,2),bend(0,2)];
    const turn=(size,x,y)=>size ? `a9 9 0 0 1 ${x} ${y}` : '';
    return A.svg(w+4,h+4,`<rect x="2" y="2" width="${w}" height="${h}" rx="9" fill="${A.paper}"/>`
      +`<path d="M${X+a} ${Y}H${X+COL-b}${turn(b,9,9)}V${Y+ROW-d}${turn(d,-9,9)}H${X+e}${turn(e,-9,-9)}V${Y+a}${turn(a,9,-9)}Z" fill="${line[1]}"/>`
      +`<path d="${[1,2].map(i=>`M${2+i*COL} 2V${2+h}M2 ${2+i*ROW}H${2+w}`).join('')}" stroke="${line[0]}" stroke-width="2"/>`
      +`<rect x="2" y="2" width="${w}" height="${h}" rx="9" fill="none" stroke="${A.teal}" stroke-width="3"/>`
      +n.map((v,i)=>v===null ? '' : A.text(v,x(i%3),y(i/3|0)+14,40)).join('')+A.text('?',x(c),y(r)+16,46,A.red));
  },
  card:(data,a,A)=>A.text(a,50,68,52),
   
   
  solution({n,gap,rule,down,step},answer,A) {
    const h=36, y=h/2, size=23, digit=14, space=32, side=26.5+20, brown='#96601a', m=[...n], found={[gap]:A.red};
    let lines=down ? COLS : ROWS;
    if (rule==='same') {
       
      const all=[...ROWS,...COLS], third=ROWS.find(l=>!l.includes(gap) && !whole(n,l)), i=third.find(j=>n[j]===null);
      lines=[...all.filter(l=>whole(n,l)),third,COLS[i%3]];
      m[i]=step-values(n,third).reduce((p,q)=>p+q); found[i]=brown;
    }
    const sums=lines.map(l=>RULES[rule].say(...l.map(i=>i===gap ? {end:answer} : found[i] ? {on:m[i]} : m[i]),step));
    const word=t=>String(typeof t==='object' ? t.red??t.end??t.on : t), long=sums[0].map((_,j)=>Math.max(...sums.map(s=>word(s[j]).length))*digit);
    const wide=sums[0].map((t,j)=>typeof t==='string' ? space : long[j]), left=Math.round((350-side-wide.reduce((p,q)=>p+q))/2);
    return sums.map((s,i)=>{
      let x=left+side;
      return A.svg(350,h,plan(lines[i],found,left,y-13.25,A)+s.map((t,j)=>{
        const from=x, to=x+=wide[j];
        if (typeof t==='string') return pen(t[0],from+space/2,y,t[1] ? A.red : A.ink);
        const w=word(t).length*digit, start=j===s.length-1 ? from : to-w;
        return (t.end ? `<rect x="${start-3.5}" y="3" width="${w+7}" height="${h-6}" rx="5" fill="${line[1]}" stroke="${A.gold}" stroke-width="2"/>` : '')
          +A.text(word(t),start+w/2,y+size*.36,size,t.red ? A.red : t.on ? brown : A.ink);
      }).join(''));
    }).join('');
  },
  thumb(A) {
    const u=30.6, o=4, g=[3,5,8,2,4,6,7,1];
    return `<rect x="${o}" y="${o}" width="92" height="92" rx="7" fill="${A.paper}"/><path d="M${o+2*u} ${o+2*u}H96V89A7 7 0 0 1 89 96H${o+2*u}Z" fill="${line[1]}"/>`
      +`<path d="${[1,2].map(i=>`M${o+i*u} ${o}V96M${o} ${o+i*u}H96`).join('')}" stroke="${line[0]}" stroke-width="2.5"/>`
      +`<rect x="${o}" y="${o}" width="92" height="92" rx="7" fill="none" stroke="${A.teal}" stroke-width="4"/>`
      +[...g,'?'].map((v,i)=>A.text(v,(o+(i%3+.5)*u).toFixed(1),(o+((i/3|0)+.5)*u+10.9).toFixed(1),31,v==='?'?A.red:A.ink)).join('');
  }
};
