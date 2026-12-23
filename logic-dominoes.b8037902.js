 
 
 
 
const m7=n=>((n%7)+7)%7, uniq=a=>[...new Set(a)];
 
const signed=s=>s>0 ? '+'+s : s<0 ? '−'+-s : '', near=n=>{ const s=m7(n); return s>3 ? s-7 : s; };
const same=(a,b)=>a[0]===b[0] && a[1]===b[1];

 
 
function inside(v,strict) {
  const g=v.indexOf(null), out=[0,1,2,3,4,5,6].filter(x=>{
    const [a,b,c,d]=v.map(n=>n===null ? x : n), p=m7(b-a);
    return m7(c-b)===p && m7(d-c)===p || m7(a+b)===c && m7(b+c)===d;
  });
  if (!strict && g%3===0) out.push(v[3-g],v[g ? 1 : 2]);
  return uniq(out);
}
 
function follow([a,b,c,d],strict) {
  const p=m7(b-a), q=m7(c-b), r=m7(d-c), out=[];
  if (m7(q-p)===m7(r-q)) out.push(m7(d+r+q-p));        
  if (p===r) out.push(m7(d+q));                         
  if (m7(a+b)===c && m7(b+c)===d) out.push(m7(c+d));    
  if (a===d) out.push(b);                               
  if (!strict) {
    out.push(m7(2*c-a));                                
    if (b===d) out.push(a);                             
     
    for (const s of [1,2,3,-1,-2,-3]) {
      let x=a, t=s; const walk=[x];
      for (let i=0;i<4;i++) { if (x+t>6 || x+t<0) t=-t; walk.push(x+=t); }
      if (walk.slice(0,4).join()===[a,b,c,d].join()) out.push(walk[4]);
    }
  }
  return uniq(out);
}
 
const upright=t=>t.map((p,i)=>p && i%2 ? [p[1],p[0]] : p);
const half=(t,h)=>t.map(p=>p && p[h]);
const fitting=(t,h,strict)=>t.length<5 ? inside(half(t,h),strict) : follow(half(t,h),strict);
 
const whole=t=>[p=>p[0]+p[1],p=>p[0]-p[1]].some(f=>{ const v=t.map(f); return v.every((x,i)=>i===0 || x-v[i-1]===v[1]-v[0]); });

 
 
 
const makes=[(a,b)=>m7(a+b),(a,b)=>m7(a-b),(a,b)=>m7(2*b-a)];
const others=[(a,b)=>Math.abs(a-b),(a,b)=>Math.max(a,b),(a,b)=>Math.min(a,b),(a,b)=>a,(a,b)=>Math.min(6,a+b),(a,b)=>(a+b)/2,(a,b)=>a*b,
  (a,b)=>2*b,...[1,2,-1,-2].flatMap(k=>[(a,b)=>m7(a+b+k),(a,b)=>m7(a-b+k)])];
const all=[...makes,...others], orders=[[0,1,2],[1,0,2],[0,2,1],[2,0,1],[1,2,0],[2,1,0]];
const stays=[l=>m7(l[0]+l[1]+l[2]),l=>m7(l[1]-l[0]),l=>m7(l[2]-l[1]),l=>m7(l[2]-l[0])], sorted=l=>[...l].sort().join();
function square(t,h,strict) {
  const v=half(t,h), out=[];
  for (const g of [[0,3,6].map(r=>v.slice(r,r+3)),[0,1,2].map(c=>[v[c],v[c+3],v[c+6]])]) {
    const open=g.find(l=>l.includes(null)), gap=open.indexOf(null), [p,q]=g.filter(l=>l!==open);
    const law=keeps=>{ for (let x=0;x<7;x++) { const l=[...open]; l[gap]=x; if (keeps(l)) out.push(x); } };
    for (const f of stays) if (f(p)===f(q)) law(l=>f(l)===f(p));
    for (const f of strict ? makes : all) for (const [i,j,k] of orders)
      if (f(p[i],p[j])===p[k] && f(q[i],q[j])===q[k]) law(l=>f(l[i],l[j])===l[k]);
    if (!strict && new Set(p).size===3 && sorted(p)===sorted(q)) law(l=>sorted(l)===sorted(p));    
  }
  return uniq(out);
}
 
let last, both;
const loose=t=>{ if (t!==last) { last=t; both=[0,1].map(h=>square(t,h)); } return both; };

 
const spots=['','4','08','048','0268','02468','023568'];
function tile(p,A,{lying=false,rim='#8d7c5c',wide=2.5,fill='#fffaf0',pips=5}={}) {
  const w=lying?96:48, h=lying?48:96, o=wide/2, pip=[];
  p.forEach((n,k)=>{ for (const i of spots[n]) {
    const x=11.5+i%3*12.5, y=11.5+Math.floor(i/3)*12.5+k*48;
    pip.push(A.dot(lying ? y : x, lying ? 48-x : y, pips, A.ink));
  } });
  return `<rect x="${o}" y="${o}" width="${w-wide}" height="${h-wide}" rx="7" fill="${fill}" stroke="${rim}" stroke-width="${wide}"/>`
    +`<path d="${lying ? 'M48 7V41' : 'M7 48H41'}" stroke="#8d7c5c" stroke-width="2.5" stroke-linecap="round"/>`
    +A.dot(lying?48:24,lying?24:48,3.6,A.gold)+pip.join('');
}
const gap=(A,lying)=>`<rect x="1" y="1" width="${lying?94:46}" height="${lying?46:94}" rx="7" fill="#f8eaca" stroke="${A.gold}" stroke-width="2.5"/>`
  +A.text('?',lying?48:24,lying?38:62,40,A.red);

export default {
  id:'dominoes', family:'numbers',
   
  levels:[0,1,2],
  make(level,R) {
     
     
    const rules=[['one'],['steps','steps','down'],['sum','minus','minus','jumps','jumps']][Math.min(level,2)], why=rules[R.rand(9999)%rules.length];
    const place=R.rand(9996)%4;
    for (let i=0;i<300;i++) { const q=this.lay(why,place,R); if (q) return q; }
    return null;
  },
  lay(why,place,R) {
    let t=[], answer, errors, set;
    if (why==='one' || why==='steps' || why==='down') {
      const [s,u]=why==='one' ? [R.pick([1,-1]),0] : why==='steps' ? R.shuffle([1,2,-1,R.pick([1,2,3])]) : [-R.between(1,3),R.pick([1,2,3,-1,-2])];
      if (s===u) return null;
      const n=why==='one' ? 4 : 5, a=R.rand(7), b=R.rand(7), free=R.list(n,i=>[a+s*i,b+u*i]);
       
      const low=free.some(p=>p[0]<0||p[1]<0), high=free.some(p=>p[0]>6||p[1]>6);
      if (why==='one' && (low||high) || why==='steps' && (low||!high) || why==='down' && free.every(p=>p[0]>=0)) return null;
       
      const swap=R.coin(), row=free.map(p=>p.map(m7)).map(p=>swap ? [p[1],p[0]] : p), at=n===4 ? place : 4;
      answer=row[at]; t=row.map((p,i)=>i===at ? null : p);
      if ([0,1].some(h=>{ const l=fitting(t,h,true); return l.length!==1||l[0]!==answer[h]; })) return null;
      if ([0,1].every(h=>fitting(upright(t),h,true).length)) return null;
      set=[0,1].map(h=>[...fitting(t,h),...fitting(upright(t),h)]);
       
      errors=[0,1].map(h=>{
        const v=answer[h], step=near(row[1][h]-row[0][h]);
        return [m7(v-step),m7(v+step),m7(v-2*step),m7(v+(at<2 ? 2 : -2)*step),m7(v+1),m7(v-1)];
      });
    } else {
      const f={sum:(x,y)=>m7(x+y),minus:(x,y)=>m7(x-y),jumps:(x,y)=>m7(2*y-x)}[why], g=[];
      for (let r=0;r<3;r++) {
        const a=[R.rand(7),R.rand(7)], b=[R.rand(7),R.rand(7)];
        g.push(a,b,[f(a[0],b[0]),f(a[1],b[1])]);
      }
       
      const own=R.rand(3), spot=R.pick(why==='sum' ? [0,1] : why==='minus' ? [0,0,1,1,2] : [0,1,1,2]), at=own*3+spot, full=[0,3,6].filter(r=>r!==own*3);
      answer=g[at]; t=g.map((p,i)=>i===at ? null : p);
      const seen=t.filter(Boolean), beside=[0,1,2].map(i=>t[own*3+i]).filter(Boolean);
       
      if (seen.flat().filter(n=>n===0).length>3 || new Set(seen.map(p=>p.join())).size<8) return null;
      if (why!=='jumps') {
         
         
        const over=full.map(r=>[0,1].map(h=>why==='sum' ? t[r][h]+t[r+1][h]>6 : t[r][h]<t[r+1][h]));
        if (!over[0][0] || !over[1].some(x=>x) || over.flat().every(x=>x)) return null;
        if (beside.some(p=>p.includes(0))) return null;
      } else {
         
        const steps=[0,1].map(h=>[0,3,6].map(r=>m7(g[r+1][h]-g[r][h])));
        if (steps.some(s=>s.includes(0) || new Set(s).size<3) || steps[0].some((s,r)=>s===steps[1][r])) return null;
         
        if (spot===1 && (beside[0][0]-beside[1][0]+beside[0][1]-beside[1][1])%2===0) return null;
         
        const [r]=full; if (t[r][0]+t[r+2][0]===2*t[r+1][0]) return null;
         
        if ([1,-1].some(k=>full.every(r=>[0,1].every(h=>m7(t[r][h]+k*t[r+1][h])===t[r+2][h])))) return null;
      }
      if ([0,1].some(h=>square(t,h,true).some(v=>v!==answer[h]))) return null;
      set=loose(t);
      errors=[0,1].map(h=>{
        const v=answer[h], [a,b]=half(beside,h);
        return [m7(a+b),m7(a-b),m7(b-a),Math.abs(a-b),(a+b)%6,m7(v+1),m7(v-1),t[(at+3)%9][h],t[(at+6)%9][h],a,b];
      });
    }
    const pool=errors.map((l,h)=>uniq(l).filter(v=>v!==answer[h] && !set[h].includes(v)));
    if (pool.some(l=>l.length<2)) return null;
    for (let i=0;i<8;i++) { const wrong=this.mistakes(t,answer,pool.map(l=>R.shuffle(l)),R); if (wrong) return {data:{tiles:t},answer,wrong,why}; }
    return null;
  },
   
  mistakes(t,answer,[p,q],R) {
    const [x,y]=answer;
     
     
    const wrong=R.pick([
      [[p[0],y],[x,q[0]],[p[0],q[0]]],
      [[p[0],y],[x,q[0]],[p[0],q[0]]],
      [[p[0],y],[p[0],q[0]],[p[1],q[0]]],
      [[x,q[0]],[p[0],q[0]],[p[0],q[1]]],
      [[p[0],y],[x,q[0]],[p[0],q[1]]],
      [[p[0],y],[x,q[0]],[p[1],q[0]]]
    ]);
    const four=[answer,...wrong];
     
    if (new Set(four.map(v=>[...v].sort().join())).size<4) return null;
    if (four.some(v=>t.some(s=>s && same(s,v)))) return null;
     
    if (t.length>5 && wrong.some(v=>v[0]+v[1]===x+y || v[0]-v[1]===x-y)) return null;
    return wrong;
  },
  accepts({tiles:t},a) {
    if (t.length>5) return [0,1].every(h=>loose(t)[h].includes(a[h]));
     
    if (t.length>4 && whole(t.map(p=>p||a))) return true;
    return [t,upright(t)].some(row=>[0,1].every(h=>fitting(row,h).includes(a[h])));
  },
  clue({tiles:t},A) {
    if (t.length<6) return A.svg(t.length*63-15,96,t.map((p,i)=>A.at(i*63,0,1,p ? tile(p,A) : gap(A))).join(''));
    return A.svg(328,172,t.map((p,i)=>A.at(i%3*116,Math.floor(i/3)*62,1,p ? tile(p,A,{lying:true}) : gap(A,true))).join(''));
  },
  card({tiles:t},a,A) {
    return t.length<6 ? A.at(26,2,1,tile(a,A)) : A.at(2,26,1,tile(a,A,{lying:true}));
  },
  solution({tiles:t},a,A) {
    const mine={rim:A.teal,wide:4};
    if (t.length<6) {
      const row=t.map(p=>p||a);
      return A.svg(row.length*92-44,96,row.map((p,i)=>A.at(i*92,0,1,tile(p,A,t[i] ? {} : mine))
        +(i<t.length-1 ? [0,1].map(h=>A.text(signed(near(row[i+1][h]-p[h])),i*92+70,33+h*48,25,h ? A.red : A.teal)).join('') : '')).join(''));
    }
     
    const at=t.indexOf(null), own=Math.floor(at/3)*3, nine=t.map(p=>p||a), row=nine.slice(own,own+3), [p,q]=row;
    const fits=f=>[0,3,6].every(k=>[0,1].every(h=>f(nine[k][h],nine[k+1][h])===nine[k+2][h]));
    const kind=fits((x,y)=>m7(x+y)) ? '+' : fits((x,y)=>m7(x-y)) ? '−' : '';
    const under=(s,x,h)=>A.text(s,x,70,s.length>3 ? 18 : 20,h ? A.red : A.teal);
    return A.svg(376,74,row.map((v,i)=>{
      const x=i*140;
      return A.at(x,0,1,tile(v,A,{lying:true,...(own+i===at ? mine : {})}))+[0,1].map(h=>{
         
        const n=kind==='+' ? p[h]+q[h] : kind ? p[h]-q[h] : 2*q[h]-p[h];
        return under(i===2 && n>6 ? n+'−7' : i===2 && n<0 ? '−'+-n+'+7' : String(v[h]),x+(i===2 ? 22+h*52 : 24+h*48),h);
      }).join('')+(i===2 ? '' : kind ? A.sign(i ? '=' : kind,x+118,24)
        : [0,1].map(h=>A.text(signed(q[h]-p[h]),x+118,20+h*24,20,h ? A.red : A.teal)).join(''));
    }).join(''));
  },
  thumb(A) { return A.at(0,4,.96,tile([5,2],A,{wide:3.5,pips:6.2}))+A.at(54,4,.96,gap(A)); }
};
