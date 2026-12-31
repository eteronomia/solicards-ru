 
 
 
 
const TOP=8, FEW=6;
 
function next([a,b,c,d]) {
  const p=b-a, q=c-b, r=d-c, out=[];
  if (p===r) out.push(d+q);                                   
  if (r-q===q-p) out.push(d+r+(r-q));                         
  if (p===q && q!==r) out.push(d+r);                          
  if (a+b===c && b+c===d) out.push(c+d);                      
  if (a+b===c && a+b+c===d) out.push(a+b+c+d);                
  if (a-b===c && b-c===d) out.push(c-d);                      
  if (a && b && b/a===c/b && c/b===d/c) out.push(d*d/c);      
  if (a && b && c/a===d/b) out.push(c*c/a);                   
  if (d===a && !(a===b && b===c)) out.push(b);                
  return [...new Set(out)].filter(v=>v>=0 && v<=TOP && v%1===0);
}
 
const also=([a,b,c,d])=>a===b && c===d && b!==c ? [a] :           
  c===d && b-a===2*(c-b) ? [d] :                                  
  b===c && a!==b && d-c===b-a && d+b-a<=TOP ? [d+b-a] : [];       
 
const even=[[1,1,1,1],[-1,-1,-1,-1]], pause=[1,-1,2,-2].flatMap(v=>[[v,0,v,0],[0,v,0,v]]), bend=[[2,1,0,-1],[-2,-1,0,1]];
const swing=[1,2,3,4].flatMap(p=>[1,2,3,4].filter(q=>q!==p).flatMap(q=>[[p,-q,p,-q],[-p,q,-p,q]]));
 
 
 
const known=new Map();
function endings(kind,i) {
  const all=known.get(kind)||[], least=i ? 1 : 3;
  if (all[+!i]) return all[+!i];
  const by={};
  for (const steps of kind) for (let from=least;from<=TOP;from++) {
    const v=steps.reduce((l,p)=>[...l,l.at(-1)+p],[from]), [a,b,c,d,e]=v;
     
    if (Math.min(...v)<least || Math.max(...v)>(!i && steps.every(p=>p===-1) ? TOP : FEW) || next(v).length!==1) continue;
    for (const w of new Set([d,d+d-c,e+e-d,e+1,e-1,c])) if (w!==e && !also(v).includes(w)) (((o$,k$,v$)=>o$[k$] || (o$[k$]=v$()))(by,[e,w],()=>([]))).push(v);
  }
  all[+!i]=Object.entries(by).map(([k,rows])=>[...k.split(',').map(Number),rows]).filter(([e,w])=>by[[w,e]]);
  known.set(kind,all);
  return all[+!i];
}
 
const PIPS=['','4','26','246','0268','02468','035268','0352684','01235678'].map(s=>[...s].map(i=>[i%3-1,(i/3|0)-1]));
const SPOT={o:[0,0],a:[0,-1.155],b:[-.5,-.289],c:[.5,-.289],d:[-1,.577],e:[0,.577],f:[1,.577],l:[-.55,.15],r:[.55,.15],t:[0,-.62],u:[-.55,.34],v:[.55,.34]};
const THREE=['','o','lr','tuv','adef','bcdef','abcdef'].map(s=>[...s].map(k=>SPOT[k]));
 
const LOOKS=A=>[[A.teal,A.teal,A.paper,A.red],[A.paper,A.ink,A.red,A.gold],[A.red,A.red,A.paper,A.ink],[A.paper,A.teal,A.ink,A.red]];
const MARK=[
  (x,y,s,c,A)=>A.dot(x.toFixed(1),y.toFixed(1),s,c),
  (x,y,s,c)=>`<path d="M${x.toFixed(1)} ${(y-s*1.12).toFixed(1)}l${s*1.12} ${s*1.12}l${-s*1.12} ${s*1.12}l${-s*1.12} ${-s*1.12}Z" fill="${c}"/>`,
  (x,y,s,c)=>`<path d="M${(x-s*.8).toFixed(1)} ${(y-s*.8).toFixed(1)}h${(s*1.6).toFixed(1)}v${(s*1.6).toFixed(1)}h${(-s*1.6).toFixed(1)}Z" fill="${c}"/>`
];
function around(n,kind,c) {
  return Array.from({length:n},(_,i)=>`<g transform="rotate(${+(i*360/n).toFixed(2)} 50 50)">${kind ?
    `<path d="M50 1.6L54.2 12H45.8Z" fill="${c}" stroke="${c}" stroke-width="2.2" stroke-linejoin="round"/>` :
    `<path d="M50 3.75V10.25" stroke="${c}" stroke-width="6.5" stroke-linecap="round"/>`}</g>`).join('');
}
function figure([n,inside,out],{look,mark,ray,has},A) {
  const [fill,edge,dots,rays]=LOOKS(A)[look], small=has[2], R=small?32:n===4?43:41, k=small?1:1.28;
   
  const y=n===3 && !small ? 56 : 50, u=small?13.4:n===3?16:17.5;
  return `<path d="M${A.poly(n,R,50,y,n%2 ? 0 : 180/n)}Z" fill="${fill}" stroke="${edge}" stroke-width="4" stroke-linejoin="round"/>`
    +(has[1] ? (n===3 ? THREE : PIPS)[inside].map(p=>MARK[mark](50+p[0]*u,y+p[1]*u,4.8*k,dots,A)).join('') : '')
    +(small ? around(out,ray,rays) : '');
}
export default {
   
  id:'grow', family:'patterns', levels:[0,1,2],
  make(level,R) {
     
    for (let i=0;i<3;i++) R.rand(2);
     
    const has=level===0 ? [1,1,0] : level===1 ? R.pick([[1,1,0],[1,0,1],[1,1,1]]) : [1,1,1];
    const live=level===0 ? [R.pick([0,1,1])] : level===1 ? (has[1]&&has[2] ? [1,2] : has[1] ? [0,1] : [0,2]) : [0,1,2];
     
    const ways=[()=>[even],()=>R.shuffle([even,R.pick([even,pause])]),()=>R.shuffle([swing,swing,R.pick([swing,swing,bend,bend,bend,pause])])][Math.min(level,2)]();
    const ends=[0,1,2].map(i=>{
      const j=live.indexOf(i);
      if (j<0) { const v=R.between(i?2:3,i?4:5), up=R.rand(2); return has[i] ? [v+up,v+1-up,[Array(5).fill(v+up)]] : [0,0,[[0,0,0,0,0]]]; }
      return R.pick(endings(ways[j],i));
    });
    const seq=ends.map(([,,rows])=>R.pick(rows)), kinds=live.map(i=>[0,1,2,3].map(k=>seq[i][k+1]-seq[i][k]));
    if (new Set(kinds.map(String)).size<kinds.length) return null;
    const answer=seq.map(v=>v[4]), off=ends.map(([,w])=>w);
    const spare=has[1] && !live.includes(1) ? 1 : has[2] && !live.includes(2) ? 2 : 0, parts=level===0 ? [live[0],spare] : live;
     
     
    const wrong=(parts.length===2 ? [[1,0],[0,1],[1,1]] : R.rand(5) ? [[1,1,0],[1,0,1],[0,1,1]] : [[1,0,0],[0,1,0],[0,0,1]]).map(on=>{
      const a=[...answer]; on.forEach((x,j)=>{ if (x) a[parts[j]]=off[parts[j]]; }); return a;
    });
     
    if ([answer,...wrong,...[0,1,2,3].map(i=>seq.map(v=>v[i]))].some(a=>a[0]===3 && a[1]>5)) return null;
    const row=[0,1,2,3].map(i=>seq.map(v=>v[i]));
    return {data:{row,has,look:R.rand(4),mark:R.rand(3),ray:R.rand(2)},answer,wrong,
      why:level===0 ? (live[0]===0 ? 'corners' : 'one') : level===1 ? 'two' : kinds.some(k=>k[0]!==k[2] || !k[0] || !k[1]) ? 'three' : 'turns'};
  },
  accepts:({row},a)=>a.every((v,i)=>{ const f=row.map(f=>f[i]); return next(f).includes(v) || also(f).includes(v); }),
  clue(d,A) { return A.row([...d.row.map(f=>A.tile(A.at(2,2,.96,figure(f,d,A)))),A.blank],[],6); },
  card(d,a,A) { return figure(a,d,A); },
   
  solution(d,a,A) {
    const cols=[0,1,2].filter(i=>d.has[i]), w=178, gap=9;
     
    const sample=i=>i ? figure([5,i===1?4:0,i===2?5:0],{...d,has:[1,i===1,i===2]},A) :
      `<path d="M${A.poly(5,38,50,50)}Z" fill="${A.paper}" stroke="${A.ink}" stroke-width="6" stroke-linejoin="round"/>`
        +A.poly(5,38,50,50).split('L').map(p=>A.dot(...p.split(' '),11,A.red)).join('');
    return A.svg(cols.length*(w+gap)-gap,100,cols.map((i,c)=>{
      const v=[...d.row,a].map(f=>f[i]);
      return A.at(c*(w+gap),0,1,A.box(1,1,w-2,98,'none',8)+A.at(w/2-21,3,.42,sample(i))
        +v.map((n,k)=>A.text(n,20+k*34.5,69,27,k===4?A.red:A.ink)).join('')
        +v.slice(1).map((n,k)=>{ const s=n-v[k]; return A.text(s ? (s>0?'+':'\u2212')+Math.abs(s) : '=',37.25+k*34.5,90,20,A.teal); }).join(''));
    }).join(''));
  },
  thumb(A) {
    const d={look:0,mark:0,has:[1,0,0]};
    return A.at(-1,-4,.52,figure([3,0,0],d,A))+A.at(49,-1,.52,figure([4,0,0],d,A))+A.at(-1,49,.52,figure([5,0,0],d,A))+A.text('?',75,92,50,A.red);
  }
};
