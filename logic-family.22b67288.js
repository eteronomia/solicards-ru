 
 
 
 
const worlds={
  group:{n:[0,3,4,5],c:[1,2,3],f:['e','s','h']},
  ring:{n:[0,3,4,5,6],f:['e','s','h'],o:[0,1]},
  pips:{n:[0,3,4,5,6],k:[1,2,3],f:['e','s','h']},
  sides:{n:[3,4,5,6],s:['s','h','b'],f:['e','s','h'],o:[0,1]},
  halves:{n:[3,4,5,6],y:[0,1],k:[1,2,3],f:['e','s','h'],v:[0,1]},
  dots:{n:[3,4,5,6],k:[1,2,3,4,5,6],f:['e','s','h']},
  nest:{n:[3,4,5,6],m:[3,4,5,6],f:['e','s','h'],g:[0,1]}
};
const fine={
   
  group:a=>!(a.n===3&&a.c===3), pips:a=>!(a.n===3&&a.k===3), halves:a=>!(a.n===3&&a.k===3), sides:a=>a.s!=='b'||a.n<5
};
 
const sets=(size,from)=>size ? [3,4,5,6].filter(n=>n>=from).flatMap(n=>sets(size-1,n).map(l=>[n,...l])) : [[]], total=l=>l.reduce((x,n)=>x+n,0);
const mixed=[2,3,4].flatMap(size=>sets(size,3)).filter(l=>total(l)>=10&&total(l)<=18).flatMap(l=>['e','s','h'].map(f=>({w:'mix',l,f})));
const all=Object.fromEntries(Object.entries(worlds).map(([w,features])=>[w,Object.entries(features)
  .reduce((list,[key,values])=>list.flatMap(a=>values.map(v=>({...a,[key]:v}))),[{w}]).filter(fine[w]||(()=>true))]));
all.mix=mixed;
 
function facts(a) {
  const {w,v,...t}=a, b=a.k??a.c??a.m;
  if (a.l) return {f:a.f,c:a.l.length,all:total(a.l),sorts:new Set(a.l).size,w,l:a.l};
   
  t.flat=a.n>2&&a.n<6;
  if (w==='halves') {
    const pts=uneven[a.n][1-a.y][v], level=y=>pts.filter(p=>p[1]===y).length>1, ys=pts.map(p=>p[1]);
    t.flat=level(Math.max(...ys)); t.top=level(Math.min(...ys)); t.wall=pts.some((p,i)=>p[0]===pts[(i+1)%pts.length][0]);
  }
  if (b==null) return t;
  return {...t,less:a.n-b,sum:a.n+b,times:a.n?a.n*b:-b};
}
function shared(three) {
  const list=three.map(facts), same=f=>list.every(t=>f(t)===f(list[0]));
  const loose=['flat','top','wall','w','l'], out=Object.keys(list[0]).filter(key=>!loose.includes(key)&&same(t=>t[key])).map(key=>[t=>t[key],list[0][key],key]);
  const has=key=>out.some(x=>x[2]===key), add=(f,key)=>{ if (same(f)) out.push([f,f(list[0]),key]); };
   
  for (const key of ['n','k','c','m']) if (key in list[0] && !has(key)) add(t=>t[key]%2,key+' odd');
  if (three[0].l) {
     
    const every=[...[3,4,5,6].map(n=>t=>t.l.includes(n)),t=>t.sorts===1,t=>t.sorts===t.l.length,t=>t.sorts<t.l.length,t=>t.l.every(n=>n%2),t=>t.l.every(n=>n%2===0)];
    for (const f of every) if (list.every(f)) add(f,'every');
    return out;
  }
  if (!has('n')) add(t=>t.flat,'flat');
  if ('top' in list[0]) add(t=>t.top,'top');
   
  if (three[0].w==='nest') add(t=>t.f===(t.g?'h':'e'),'alike');
  if (list.every(t=>t.wall)) add(t=>t.wall,'wall');
  if ('s' in list[0] && !has('s')) add(t=>t.s==='s','straight');
  if (['dots','nest'].includes(three[0].w) && !has('less')) add(t=>Math.sign(t.less),'more');
  return out;
}
 
const bend={h:{3:-.42,4:-.52,5:-.5,6:-.5},b:{3:.46,4:.32}}, big={0:.86,3:1.14,4:1.06,5:1,6:.98};
const corners=(n,r,x,y)=>Array.from({length:n},(_,i)=>{
  const t=((n===4?45:0)-90+i*360/n)*Math.PI/180;
  return [x+r*Math.cos(t),y+r*Math.sin(t)];
});
const uneven={  
  3:[[[[50,14],[83,84],[17,84]],[[17,18],[83,18],[50,86]]],[[[14,82],[70,20],[86,82]],[[12,18],[88,70],[42,84]]]],
  4:[[[[50,10],[80,42],[50,90],[20,42]],[[33,20],[67,20],[88,82],[12,82]]],[[[18,16],[46,16],[86,84],[18,84]],[[34,12],[66,24],[88,88],[14,66]]]],
  5:[[[[50,10],[86,52],[70,88],[30,88],[14,52]],[[24,16],[76,16],[88,46],[50,90],[12,46]]],[[[16,88],[16,48],[32,12],[84,46],[84,88]],[[38,12],[86,42],[58,78],[12,88],[12,54]]]],
  6:[[[[34,12],[66,12],[88,56],[70,88],[30,88],[12,56]],[[50,10],[82,30],[74,84],[50,92],[26,84],[18,30]]],[[[14,86],[14,54],[30,14],[56,14],[88,64],[88,86]],[[50,12],[88,12],[82,70],[60,88],[34,80],[12,54]]]]
};
 
const known=new Map(Object.values(all).flat().map(a=>[a,{t:facts(a),name:JSON.stringify(a)}])), key=a=>known.get(a)?.name??JSON.stringify(a);
const f1=v=>+v.toFixed(1), P=([x,y])=>f1(x)+' '+f1(y);
 
function around(points,d) {
  const n=points.length, side=points.map((p,i)=>{
    const q=points[(i+1)%n], dx=q[0]-p[0], dy=q[1]-p[1], l=Math.hypot(dx,dy);
    return {x:p[0]+dy/l*d,y:p[1]-dx/l*d,dx,dy};
  });
  return points.map((_,i)=>{
    const a=side[(i+n-1)%n], b=side[i], t=((b.x-a.x)*b.dy-(b.y-a.y)*b.dx)/(a.dx*b.dy-a.dy*b.dx);
    return [a.x+a.dx*t,a.y+a.dy*t];
  });
}
 
const rooms=new Map();
function room(points) {
  if (rooms.has(points)) return rooms.get(points);
  let best=1, spot=[50,50];
  for (let x=20;x<=80;x+=2) for (let y=20;y<=80;y+=2) {
    const d=Math.min(...points.map((p,i)=>{ const q=points[(i+1)%points.length], dx=q[0]-p[0], dy=q[1]-p[1]; return ((y-p[1])*dx-(x-p[0])*dy)/Math.hypot(dx,dy); }));
    if (d>best+.01 || d>best-.01 && Math.abs(x-50)<Math.abs(spot[0]-50)) { best=Math.max(best,d); spot=[x,y]; }
  }
  rooms.set(points,spot);
  return spot;
}
 
function folded(points) {
  const out=[];
  points.forEach((p,i)=>{
    const q=points[(i+1)%points.length];
    if (p[0]<=50) out.push([100-p[0],p[1]]);
    if ((p[0]<50)!==(q[0]<50) && p[0]!==50 && q[0]!==50) out.push([50,p[1]+(50-p[0])/(q[0]-p[0])*(q[1]-p[1])]);
  });
  return 'M'+out.map(P).join('L')+'Z';
}
 
function outline(points,s='s',mid,curve=bend[s]?.[points.length]) {
  const n=points.length; let path='M'+P(points[0]), rough=[];
  points.forEach((p,i)=>{
    const q=points[(i+1)%n];
    if (s==='s') { path+=i<n-1 ? 'L'+P(q) : 'Z'; rough.push(p); return; }
    const mx=(p[0]+q[0])/2, my=(p[1]+q[1])/2, l=Math.hypot(mx-mid[0],my-mid[1]), r=Math.hypot(p[0]-mid[0],p[1]-mid[1])*curve;
    const c=[mx+(mx-mid[0])/l*r,my+(my-mid[1])/l*r];
    path+='Q'+P(c)+' '+P(q);
    for (let j=0;j<12;j++) { const t=j/12, u=1-t; rough.push([0,1].map(k=>u*u*p[k]+2*u*t*c[k]+t*t*q[k])); }
  });
  return {path:s==='s'?path:path+'Z',points,rough};
}
function round(r,x,y) {
  const rough=Array.from({length:60},(_,i)=>[x+r*Math.cos(i*Math.PI/30),y+r*Math.sin(i*Math.PI/30)]);
   
  const a=f1(x-r), b=f1(x+r), half=+((b-a)/2).toFixed(2), arc=`A${half} ${half} 0 0 1 `;
  return {path:`M${a} ${f1(y)}${arc}${b} ${f1(y)}${arc}${a} ${f1(y)}Z`,points:[],rough};
}
 
function stripes({rough,points},gap,width,colour) {
   
  const ys=rough.map(p=>p[1]), lo=Math.min(...ys), hi=points.length===3 ? Math.max(...points.map(p=>p[1])) : Math.max(...ys), count=Math.round((hi-lo)/gap)-1, step=(hi-lo)/(count+1);
  let d='';
  for (let i=0;i<count;i++) {
    const y=lo+(i+1)*step+.013, cuts=[];
    rough.forEach((p,j)=>{
      const q=rough[(j+1)%rough.length];
      if ((p[1]<y)!==(q[1]<y)) cuts.push(p[0]+(y-p[1])/(q[1]-p[1])*(q[0]-p[0]));
    });
    cuts.sort((a,b)=>a-b);
    for (let j=0;j+1<cuts.length;j+=2) if (cuts[j+1]-cuts[j]>width*2.6) d+=`M${f1(cuts[j])} ${f1(y)}H${f1(cuts[j+1])}`;
  }
  return `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${width}"/>`;
}
const stroke=(path,colour,width,fill='none')=>`<path d="${path}" fill="${fill}" stroke="${colour}" stroke-width="${width}" stroke-linejoin="round"/>`;
function figure(shape,f,{line,fill},width=4.5,gap=8.5) {
  return (f==='s' ? stripes(shape,gap,gap*.42,fill) : '')+stroke(shape.path,line,width,f==='h'?fill:'none');
}
const spots={1:[[0,0]],2:[[-1.05,0],[1.05,0]],3:[[0,-1.05],[-1.05,.8],[1.05,.8]],4:[[-1,-1],[1,-1],[1,1],[-1,1]],
  5:[[-1.35,-1.35],[1.35,-1.35],[0,0],[1.35,1.35],[-1.35,1.35]],6:[[-2,-1],[0,-1],[2,-1],[2,1],[0,1],[-2,1]]};
const heaps={1:[[50,50]],2:[[26,50],[74,50]],3:[[50,28],[26,70],[74,70]],
  4:[[29,29],[71,29],[29,71],[71,71]],5:[[22,24],[78,24],[50,50],[22,76],[78,76]],6:[[18,31],[50,31],[82,31],[18,69],[50,69],[82,69]]};
 
function draw(a,A,how={}) {
  const c={line:A.teal,fill:A.teal,dots:A.red,...how}, out=[], marks=[];
  const mark=(points,colour,r)=>{ if (colour) marks.push(...points.map(p=>A.dot(f1(p[0]),f1(p[1]),r,colour))); };
  if (a.c||a.l) {
    const group=a.w==='group', many=a.c||a.l.length, r=group ? [0,31,22,21.5][a.c] : [0,0,21,20.5,18,15.5,14.5][many], w=group?4:3.2;
     
    const most=many>1 ? [0,0,24,24,21,28,16][many]-w/2-1.9 : 50;
    heaps[many].forEach(([x,y],i)=>{
      const n=a.l?a.l[i]:a.n, wide={0:.9,3:.866,4:.707,5:.951,6:.866}[n], size=Math.min(r*(n?big[n]:1),most/wide);
      const s=n ? outline(corners(n,size,x,y+(n===3?r*.24:0))) : round(size*.9,x,y);
      out.push(figure(s,a.f,c,w,group?7:5.6)); mark(s.points,c.mark,a.l?4.6:4.2);
    });
    return out.join('')+marks.join('');
  }
  let mid=[50,50], s, ring;
  if (a.w==='halves') {
    const pts=uneven[a.n][1-a.y][a.v];
    s=outline(pts); mid=room(pts);
  } else {
    const wide=a.w==='dots'||a.w==='nest', r=(wide?45:33.5)*(big[a.n]);
    if (a.n===3) mid=[50,50+r*(wide?.25:.22)];
    if (!a.n) { s=round(r,50,50); ring=()=>round(r+8.5,50,50); }
    else {
      const side=a.s||'s';
      s=outline(corners(a.n,r,...mid),side,mid);
      ring=()=>{
        if (side==='s') return outline(around(s.points,8.5));
         
        const far=r+(side==='b' ? 10 : [0,0,0,17,14,12,11][a.n]), cos=Math.cos(Math.PI/a.n);
        return outline(corners(a.n,far,...mid),side,mid,2*(r*(cos+bend[side][a.n]/2)+8.5-far*cos)/far);
      };
    }
  }
  if (a.w==='nest') {
    const r=17.5*big[a.m], q=outline(corners(a.m,r,mid[0],mid[1]+(a.m===3?r*.2:0)));
    out.push(figure(s,a.g?'h':'e',{line:c.line,fill:c.outer||c.line}));
    if (a.g) out.push(stroke(q.path,A.paper,13,A.paper));
    out.push(figure(q,a.f,{line:c.inside||c.line,fill:c.fill},4,6.4));
    mark(s.points,c.mark,6);
  } else {
    out.push(figure(s,a.f,c));
    if (a.o) out.push(stroke(ring().path,c.ring||c.line,3.2));
    if (a.k && !c.axis) {
       
      const far=a.k>4?7.8:8.8, r=a.k>4?4.7:5.4, low=a.w==='dots'&&a.n===3&&a.k>3 ? 5 : 0;
      const at=spots[a.k].map(([x,y])=>[mid[0]+x*far,mid[1]+low+y*far]);
      if (a.f!=='e') out.push(...at.map(p=>A.dot(f1(p[0]),f1(p[1]),r+2,A.paper)));
      out.push(...at.map(p=>A.dot(f1(p[0]),f1(p[1]),r,c.dots)));
    }
    mark(s.points,c.mark,6);
  }
  if (c.axis) out.push(stroke(folded(s.points),c.axis,3.8),`<path d="M50 1V99" stroke="${A.paper}" stroke-width="6"/><path d="M50 1V99" stroke="${c.axis}" stroke-width="3" pathLength="67" stroke-dasharray="7 5"/>`);
  return out.join('')+marks.join('');
}
 
const twice=(values,R)=>{ const [a,b]=R.shuffle(values); return R.shuffle([a,a,b]); };
 
function mixture(R) {
  const sum=R.pick([12,14,15]), fits=[2,3,4].flatMap(size=>sets(size,3)).filter(l=>total(l)===sum), fill=twice(['e','s','h'],R);
  let three;
  for (let i=0;i<20;i++) {
    three=R.shuffle(fits).slice(0,3).map((l,j)=>({w:'mix',l,f:fill[j]}));
    if (shared(three).length===1) break;
    three=null;
  }
  if (!three) return null;
  const answer=R.pick(all.mix.filter(a=>total(a.l)===sum && !three.some(b=>b.l.join()===a.l.join())));
  if (!answer) return null;
   
  const near=all.mix.filter(a=>total(a.l)!==sum && Math.abs(total(a.l)-sum)<3);
  for (let i=0;i<60;i++) {
    const wrong=[R.pick(near),R.pick(near),R.pick(near)], four=[answer,...wrong], n=four.map(a=>a.l.length);
    if (new Set(four.map(a=>a.l.join())).size<4 || new Set(four.map(a=>a.f)).size<2 || n.some(x=>n.filter(y=>y===x).length<2)) continue;
     
    if (wrong.some(a=>Math.abs(total(a.l)-sum)===1)) return {data:{three},answer,wrong,why:'mix-'+sum};
  }
  return null;
}
export default {
   
  id:'family', family:'patterns', levels:[0,1,2],
  make(level,R) {
     
    let x=R.rand(65536); x=Math.imul(x^x>>>5,40503)>>>0; x=Math.imul(x^x>>>13,2654435761)>>>0;
     
    const rules=[
      [['group','n'],['group','c'],['group','f'],['ring','n'],['ring','f'],['ring','o'],['pips','k'],['sides','s']],
      [['sides','n'],['dots','less'],['nest','less'],['halves','y'],['halves','n']],
      [['dots','sum'],['dots','less'],['nest','sum'],['mix','all'],['mix','all']]
    ][Math.min(level,2)], [w,rule]=rules[(x>>>8)%rules.length];
    if (w==='mix') return mixture(R);
    const features=worlds[w], pair=['less','sum'].includes(rule);
     
    const wanted=rule==='c' ? [2,3] : rule==='s' ? ['s','h'] : w==='sides'||w==='halves'&&rule==='n' ? [5,6] : features[rule]||[];
    const value=pair
      ? rule==='less' ? (level>1 ? R.pick([1,2]) : 0) : w==='dots' ? R.pick([7,8,9]) : 9 : wanted[(x>>>20)%wanted.length];
    const member=a=>known.get(a).t[rule]===value, second=w==='nest'?'m':'k';
     
    let three;
    for (let tries=0;tries<40&&!three;tries++) {
      const column={};
      for (const [key,all3] of Object.entries(features)) {
        const values=key==='s' && value>4 ? ['s','h'] : all3;
         
        column[key]=key===rule ? [value,value,value] : values.length>2 && level<2 ? R.shuffle(values).slice(0,3) : twice(values,R);
      }
      if (pair) {
        const couples=R.shuffle([...new Map(all[w].filter(member).map(a=>[a.n,a])).values()]).slice(0,3);
        column.n=couples.map(a=>a.n); column[second]=couples.map(a=>a[second]);
      }
      three=[0,1,2].map(i=>Object.keys(features).reduce((a,key)=>({...a,[key]:column[key][i]}),{w}));
      if (fine[w]&&!three.every(fine[w])) three=null;
      if (!three) continue;
      const common=shared(three);
      if (common.length!==1 || common[0][2]!==rule) three=null;
    }
    if (!three) return null;
     
    const noCircle=rule!=='n' && three.every(a=>a.n);
    const taken=three.map(key), rest=all[w].filter(a=>!(noCircle&&a.n===0) && !taken.includes(key(a)));
     
     
    const same=(a,b)=>Object.keys(features).filter(x=>x!==rule && x!=='v' && a[x]===b[x]).length;
    const answer=R.pick(rest.filter(a=>member(a) && (pair ? !three.some(b=>b.n===a.n) : !three.some(b=>same(a,b)>1))));
    if (!answer) return null;
     
    const misled=four=>['n','k','c','m'].some(x=>{
      if (!(x in answer)) return false;
      const seen=three.map(a=>a[x]), within=four.filter(a=>a[x]>=Math.min(...seen)&&a[x]<=Math.max(...seen));
      return within.length===1 && within[0]!==answer;
    });
    if (pair) {
       
       
       
      const fits=all[w].filter(a=>member(a) && a.n<6), at=(n,m)=>rest.filter(a=>a.n===n && a[second]===m), other=x=>R.pick(fits.filter(a=>a[x]!==answer[x]))[x];
       
      const alike=three.some(a=>a.n===a[second]), loose=a=>rule==='sum' ? alike || a.n!==a[second] : !value || a.n>a[second];
      for (let i=0;i<30;i++) {
        const n=other('n'), m=other(second), lists=[at(answer.n,m),at(n,answer[second]),at(n,m)];
        if (lists.some(l=>!l.length)) continue;
        const wrong=lists.map(l=>R.pick(l));
        if (member(wrong[2]) || !wrong.some(loose) || misled([answer,...wrong])) continue;
        return {data:{three},answer,wrong,why:w+'-'+rule+(value&&rule==='less'?value:'')};
      }
      return null;
    }
    const others=rest.filter(a=>!member(a));
     
    const twofold=['o','y'].find(x=>x!==rule && w!=='sides' && x in answer);
     
    const look=[...Object.keys(features).filter(key=>key!=='v')];
    for (let i=0;i<60;i++) {
      const wrong=[R.pick(others),R.pick(others),R.pick(others)], four=[answer,...wrong];
      if (new Set(four.map(key)).size<4) continue;
      if (twofold && four.filter(a=>a[twofold]===answer[twofold]).length!==3) continue;
      if (misled(four)) continue;
      const alone=four.map(a=>look.filter(x=>four.filter(b=>b[x]===a[x]).length===1).length);
      const like=four.map(a=>four.reduce((n,b)=>n+look.filter(x=>a[x]===b[x]).length,0));
      if (Math.max(...alone.slice(1))<alone[0] || Math.max(...like.slice(1))<like[0]) continue;
      if (new Set(wrong.map(a=>a[rule])).size<(features[rule].length<3 ? 1 : w==='sides'&&rule==='n' ? 3 : 2)) continue;
       
      if (rule==='s' && wrong.filter(a=>a.s==='b').length!==2) continue;
       
      if (wrong.some(a=>!three.some(b=>look.some(x=>a[x]===b[x])))) continue;
      const why=rule==='n' ? w==='sides'||w==='halves' ? 'corners' : 'n-'+value : rule==='o' ? 'line-'+(value?'two':'one')
        : rule==='f'||rule==='s'||rule==='y' ? rule+'-'+value : rule==='c' ? 'number' : 'dots';
      return {data:{three},answer,wrong,why};
    }
    return null;
  },
  accepts(data,a) { return shared(data.three).some(([f,value])=>f(facts(a))===value); },
  clue(data,A) { return A.svg(324,100,data.three.map((a,i)=>A.at(i*112,0,1,A.tile(A.at(5,5,.9,draw(a,A))))).join('')); },
  card(data,a,A) { return A.at(2,2,.96,draw(a,A)); },
   
  solution(data,answer,A) {
    const rule=shared(data.three)[0][2], four=[...data.three,answer], pale='#cfc5ad', soft={line:pale,fill:pale,dots:pale,ring:pale};
    const {red,gold,ink}=A, sum=['less','sum','all'].includes(rule);
    const b=a=>a.k??a.c??a.m;
    const how=a=>a.l ? {...soft,line:gold,mark:red} : sum ? {...soft,line:gold,inside:red,dots:red,...(a.w==='nest'?{outer:pale}:{})}
      : rule==='n' ? a.w==='sides'||a.w==='halves' ? {...soft,mark:red} : {...soft,line:red}
      : rule==='f' ? {...soft,line:a.f==='e'?red:pale,fill:red}
      : rule==='k' ? {...soft,dots:red}
      : rule==='o' ? {...soft,line:red,ring:red}
      : rule==='s' ? {...soft,line:red}
      : rule==='c' ? {...soft,line:red}
      : {line:A.teal,fill:pale,dots:pale,axis:red};
    const span=(t,c)=>`<tspan fill="${c}">${t}</tspan>`;
    const words=a=>a.l ? span(a.l.join(a.l.length>3?'+':' + '),red) : rule==='c' ? span(a.c,red) : rule==='sum' ? span(a.n,gold)+' + '+span(b(a),red)+' = '+(a.n+b(a))
        : a.n===b(a) ? span(a.n,gold)+' = '+span(b(a),red) : span(a.n,gold)+' − '+span(b(a),red)+' = '+(a.n-b(a));
    const note=sum||rule==='c', step=!note?112:answer.l?176:rule==='c'||answer.n===b(answer)?132:172, h=note?132:100, w=step*4-(note?0:8);
    return A.svg(w,h,four.map((a,i)=>A.at(i*step+(note?(step-100)/2:0),0,1,
      (i===3 ? A.box(2,2,96,96,A.paper,8,gold).replace('stroke-width="1.5"','stroke-width="4"') : A.tile(''))+A.at(6,6,.88,draw(a,A,how(a)))
      +(note ? A.text(words(a),50,127,32,ink) : ''))).join(''));
  },
  thumb(A) {
    const s=(n,x,y,f)=>figure(n?outline(corners(n,23*big[n],x,y+(n===3?5:0))):round(20,x,y),f,{line:A.teal,fill:A.teal},5,12);
    return s(3,25,26,'s')+s(0,75,26,'s')+s(4,25,75,'s')+A.box(54,54,42,42,'#f8eaca',7,A.gold).replace('1.5','3')+A.text('?',75,87,34,A.red);
  }
};
