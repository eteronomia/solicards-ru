 
 
 
 
const rowOf=(r,f)=>r.map(f).join('');
 
 
 
const X=10;
function readings({rows,ask},most=500) {
  const out=new Set(), code=[], seen=[X];
  const list=rows.map(({signs,digits})=>{
    const kinds=[...new Set(signs)], lying=Array(X+1).fill(0);
    for (const d of digits) { lying[d]++; if (d && !seen.includes(d)) seen.push(d); }
    return {kinds,times:kinds.map(s=>count(signs,s)),lying};
  });
   
  const deal=rest=>{
    if (!rest) { out.add(rowOf(ask,s=>code[s]===X ? 'x' : code[s]??'?')); return; }
     
    let next=0, few=9;
    for (let i=0;i<list.length;i++) if (rest>>i&1) {
      let n=0;
      for (const s of list[i].kinds) if (code[s]===undefined) n++;
      if (n<few) { few=n; next=i; }
    }
    const {kinds,times,lying}=list[next], left=[...lying], open=[], need=[];
     
    const take=(d,n)=>{ const use=Math.min(n,left[d]); left[d]-=use; left[0]-=n-use; return use; };
    kinds.forEach((s,i)=>{ if (code[s]===undefined) { open.push(s); need.push(times[i]); } else take(code[s],times[i]); });
    if (left[0]<0) return;
     
    const give=i=>{
      if (i===open.length) { deal(rest&~(1<<next)); return; }
      const n=need[i];
      for (const d of seen) if (left[d]+left[0]>=n) {
        const use=take(d,n);
        code[open[i]]=d; give(i+1);
        left[d]+=use; left[0]+=n-use;
        if (out.size>=most) break;
      }
      code[open[i]]=undefined;
    };
    give(0);
  };
  deal((1<<rows.length)-1);
  return out;
}
 
const every=data=>{ const out=readings(data); for (const {number} of orders(data)) out.add(number); return out; };
 
let asked=null, found=null;
const fits=data=>{ if (asked!==data) { found=every(data); asked=data; } return found; };
const shuffles=n=>n===1 ? [[0]] : shuffles(n-1).flatMap(p=>Array.from({length:n},(_,i)=>[...p.slice(0,i),n-1,...p.slice(i)]));
const all=[,,shuffles(2),shuffles(3),shuffles(4)];
 
function orders({rows,ask}) {
  const n=rows[0].signs.length;
  return all[n].flatMap(o=>{
    const code={};
    for (const {signs,digits} of rows) for (let i=0;i<n;i++) {
      const s=signs[o[i]];
      if (!digits[i]) continue;
      if (code[s]!==undefined && code[s]!==digits[i]) return [];
      code[s]=digits[i];
    }
     
    const last=ask.length===n ? o : o[0] ? [...ask.keys()].reverse() : [...ask.keys()];
    return [{number:rowOf(last,i=>code[ask[i]]??'?')}];
  });
}
const count=(list,v)=>list.filter(x=>x===v).length;
const near=(a,b)=>[...a].filter((d,i)=>d===b[i]).length;
 
 
 
function choose(answer,pool,R) {
  const target=R.pick([0,1,2,3,3,3,3,3]), loose=answer.length>3 && R.rand(5)<3 ? 1 : 0;
  for (let k=0;k<120;k++) {
    const three=[0,1,2].map(()=>R.pick(pool)), four=[answer,...three];
    if (new Set(three).size<3) continue;
    const alone=[...answer].filter((d,i)=>!three.some(w=>w[i]===d)).length;
    if (alone>(k<80 ? loose : 1)) continue;
     
    const sum=four.map(a=>four.reduce((n,b)=>n+(a===b ? 0 : near(a,b)/(2*a.length-near(a,b))),0));
    const above=sum.filter(n=>n>sum[0]+1e-9).length, level=sum.filter(n=>Math.abs(n-sum[0])<1e-9).length;
    if (above<=target && target<above+level) return three;
  }
  return null;
}
 
const signs=[
  A=>A.dot(50,50,35,A.red),
  A=>`<rect x="19" y="19" width="62" height="62" rx="3" fill="${A.teal}"/>`,
  A=>`<path d="M50 15 88 82H12Z" fill="${A.gold}" stroke="${A.gold}" stroke-width="4" stroke-linejoin="round"/>`,
  A=>`<path d="M39 14H61V39H86V61H61V86H39V61H14V39H39Z" fill="${A.ink}"/>`,
  A=>`<circle cx="50" cy="50" r="27" fill="none" stroke="${A.teal}" stroke-width="16"/>`,
  A=>`<path d="M50 9 86 50 50 91 14 50Z" fill="${A.ink}"/>`,
  A=>`<path d="M${star.join('L')}Z" fill="${A.red}" stroke="${A.red}" stroke-width="3" stroke-linejoin="round"/>`,
  A=>`<path d="M70 15A37 37 0 1 0 70 85A40 40 0 0 1 70 15Z" fill="${A.gold}" stroke="${A.gold}" stroke-width="3" stroke-linejoin="round"/>`
];
const star=Array.from({length:10},(_,i)=>{
  const a=(i*36-90)*Math.PI/180, r=i%2?18.5:41;
  return (50+r*Math.cos(a)).toFixed(1)+' '+(53+r*Math.sin(a)).toFixed(1);
});
const digit=(A,d,x,y,size)=>A.text(d,x,+(y+size*.36).toFixed(1),size);
const sign=(A,s,x,y,size)=>A.at(+(x-size/2).toFixed(1),+(y-size/2).toFixed(1),size/100,signs[s](A));
 
const round=([x,y,r])=>`M${+(x-r).toFixed(1)} ${y}a${r} ${r} 0 1 1 ${2*r} 0a${r} ${r} 0 1 1 ${-2*r} 0Z`;
const spot=[[0,0,9.2],[6.2,-5.6,4.2],[-7.2,4.6,3.8],[2.6,7.8,3.4]].map(round).join(''), drops=[[9.6,-13,2.4],[-8.5,13.2,2.3]].map(round).join('');
const blot=(A,x,y,turn)=>`<path transform="translate(${+x.toFixed(1)} ${+y.toFixed(1)}) rotate(${turn})" d="${spot}${drops}" fill="${A.ink}"/>`;
 
 
 
 
const plans=[
  ('aBd Ace bDe cdE bce|acD Bce bdE Cde ace|abE Ace bDe Cde abc|aDe Bce bdE Cde abe|acD Bce bDe Cde abc|'
    +'aBd Ace bDe Cde abe|aDe bCe bdE cDe ace|acD Bce bDe Cde acde|aDe bCe bdE cDe abce|aBe acE bdE Cde abde|'
    +'abD Ace bDe cdE abce|aBf bcD ceF dEf cdf|aCf bDf ceF deF bde|aCd bDf cEf deF abc|aDf beF cEf deF abe|'
    +'aCd bdF cEf Def abc|aCf bdF cEf Def aef|aCd bDf ceF dEf adf|aCd bDf ceF deF cde|aDf beF cEf dEf cdf|'
    +'aBf bcD ceF dEf acdf|aCd bDf cEf deF abdf|aCd bDf ceF deF acde|acE bDf cEf deF abcf|aCf bdF ceF Def acef|'
    +'aCf bDf ceF deF abef|aDf beF cEf deF abcf|acE Bcd bcE dEe bcde|aBc bCd cdE dEe acde|aCe bCe cDe dEe abde|'
    +'aCd bDe cdE dEe abde|acF bDf cdE eFf cdf|abC bdE cDe eFf abf|acE bdF cDe eFf aef|acE bDf Cdf eFf bef|'
    +'aCe bdF cdE eFf bdef|acF bDf cdE eFf abcf|aCe bdF cdF eFf bdef|adF bEf cFf deF abcf').split('|'),
  ('aCdg bDfG cEfG deFg bcef|aceF bDfh cdGH Efgh bcdg|acdG bDfg cEfg deFG bcde|aCeg bDfG cEfG deFg acdf|'
    +'aCdf bcDg cEfg deFG bdef|aCdg bDfg cEfG deFG bcef|adeG bdFh cDgh EfgH dfgh|aCfh bcGH dfgH eFgh adeg|'
    +'aBfg bcDG cefG dEFg bcde|abdF aCeG Bcfg dEfg bcde|aBdf bcDg cefG dEFg bdeg|aBdf bcDg cefG dEFg befg|'
    +'aCdg bDfG cEfG deFg acef|aBfg bcDG ceFG dEfg bcde|aCdG bDfg cEfg deFG abde|aBdf bcDg ceFG dEfg abeg|'
    +'aCdg bDfg cEfG deFG acef|aCdG bDfg cEfg deFG bcde|aCeg bDfG cEfG deFg bcdf|aBfg bcDG ceFg dEfG bcde|'
    +'abdF aCeG Bcfg dEfg abce|acfH bCgh dfGh eFgH bdef|aCdf bcDg cEfg deFG adef|acfH bCgh dfgH eFGh bdef|'
    +'aBdf bcDg ceFG dEfg bceg|aCfh bcgH dfGh eFgH adeg|aCdg bdfG cEfG DeFg acef|aCdg bdfG cEfG DeFg bcef|'
    +'aBfg bcDG ceFG dEfg abde|adEg bdfH cDgh efGh cegh|aBdf bcDg ceFg dEfg bceg|acEf bDfh cdgH eFgh defh|'
    +'aBdf bcDg cefG deFg bdfg|aceF bDfh cdgH Efgh bcdg').split('|')
];
export default {
  id:'code', family:'codes',
  make(level,R) {
    const mixed=level>0, letters=[...'abcdefgh'], mine=R.shuffle([...signs.keys()]), value=R.shuffle([1,2,3,4,5,6,7,8,9]);
    let rows=[];
    if (level>1) rows=R.pick(plans[level-2]).split(' ').map(r=>[...r]);
    else {
       
       
      const few=letters.slice(0,level ? R.pick([3,4,4]) : 4), where=()=>few.map(s=>rows.map(r=>+r.includes(s)).join(''));
      rows=R.list(3,()=>R.shuffle(few).slice(0,2));
      if (new Set(rows.map(r=>[...r].sort().join())).size<3 || where().includes('000') || new Set(where()).size<few.length) return null;
      const last=R.shuffle(few).slice(0,2+level);
      if (rows.some(r=>last.every(s=>r.includes(s)))) return null;
      rows.push(last);
    }
    const at=c=>letters.indexOf(c.toLowerCase()), sign=c=>mine[at(c)], code=c=>value[at(c)], last=R.shuffle(rows.pop());
    const data={mixed,ask:last.map(sign),rows:R.shuffle(rows).map(r=>{
      const row=R.shuffle(r);
      return {signs:row.map(sign),digits:(mixed ? R.shuffle(r) : row).map(c=>c<'a' ? 0 : code(c))};
    })};
     
    if (mixed && orders(data).length) return null;
    const answer=rowOf(last,code);
    if (level<2 && every(data).size>1) return null;
     
    const pool=new Set(), used=value.slice(0,new Set(rows.flat().map(at)).size);
    for (const skip of data.rows) for (const a of readings({...data,rows:data.rows.filter(r=>r!==skip)},30)) if (!/[?x]/.test(a)) pool.add(a);
    for (let i=0;i<last.length;i++) for (let j=0;j<i;j++) {
      const a=[...answer]; [a[i],a[j]]=[a[j],a[i]]; pool.add(a.join(''));
    }
    for (const v of used) if (!answer.includes(v)) for (let i=0;i<last.length;i++) pool.add(answer.slice(0,i)+v+answer.slice(i+1));
    if (pool.size<12) for (let k=0;k<12;k++) pool.add(R.shuffle(used).slice(0,last.length).join(''));
    pool.delete(answer);
    const wrong=choose(answer,[...pool].filter(a=>new Set(a).size===a.length),R);
    const double=data.ask.some(s=>data.rows.some(r=>count(r.signs,s)>1));
    return wrong && {data,answer,wrong,why:!mixed ? 'order' : double ? 'double' : 'mixed'};
  },
  accepts:(data,a)=>fits(data).has(a),
  clue({rows,ask,mixed},A) {
    const n=rows[0].signs.length, m=ask.length, last=rows.length, four=Math.max(n,m)>3, u=four ? 35 : 39, v=four ? 28 : 30, left=Math.max(n,m)*u+(four ? 10 : 14), right=Math.max(n,m)*v+22, gap=four ? 46 : 50, w=left+gap+right;
    const [h,step]=last>3 ? [40,44] : [45,51], lift=last>3 ? 3.5 : 4.5;
    const mix=A.line('M-17 -9H-13C-2 -9 -2 9 9 9H15M-17 9H-13C-2 9 -2 -9 9 -9H15M10.5 -14.5L16 -9L10.5 -3.5M10.5 3.5L16 9L10.5 14.5');
    const line=(s,y)=>A.box(1,y,left,h,A.paper,6)+s.map((k,i)=>sign(A,k,1+left/2+(i-(s.length-1)/2)*u,y+h/2,32)).join('');
    const x=left+gap;
    return A.svg(w+2,step*last+h+6,rows.map((r,i)=>{
      const y=1+i*step, c=y+h/2;
      return line(r.signs,y)+A.at(1+left+gap/2,c,.9,mixed ? mix : A.line('M-17 0H15M8 -8L16 0L8 8'))
         
        +A.box(x,y,right,h,A.paper,mixed ? h/2 : 6)
        +r.digits.map((d,j)=>{
          const X=x+right/2+(j-(n-1)/2)*(mixed ? v-1.5 : v), up=(i+j)%2 ? 1 : -1;
          if (!mixed) return digit(A,d,X,c,27);
          return d ? `<g transform="rotate(${up*(8+(i*5+j*7)%9)} ${X} ${c+up*lift})">${digit(A,d,X,c+up*lift,27)}</g>` : blot(A,X,c,[0,180,-50,125][(i*3+j)%4]);
        }).join('');
    }).join('')
      +line(ask,4+last*step)+A.at(1+left+gap/2,4+last*step+h/2,.9,A.line('M-17 0H15M8 -8L16 0L8 8'))
      +A.box(x,4+last*step,right,h,'#f8eaca',6,A.gold)+A.text('?',x+right/2,4+last*step+h/2+11,31,A.red));
  },
   
  card(data,a,A) {
    const size=a.length>3 ? 37 : 46, step=a.length>3 ? 22 : 28;
    return [...a].map((d,i)=>digit(A,d,50+(i-(a.length-1)/2)*step,50,size)).join('');
  },
   
   
  solution({rows,ask,mixed},a,A) {
    const w=ask.length>3 ? 78 : mixed ? 84 : 72, gap=6, h=rows.length>3 ? 70 : 62;
    return A.svg(ask.length*(w+gap)-gap+2,h+2,ask.map((s,i)=>{
      const x=1+i*(w+gap), o=mixed ? 11 : 0, d=+a[i];
      const bars=mixed ? rows.map((r,j)=>{
        const c=count(r.signs,s), y=h/2+1+(j-(rows.length-1)/2)*15.5-5.5, dry=count(r.digits,d);
         
        const bar=(bx,bw,on)=>on==='ink' ? `<path transform="translate(${x+bx+bw/2} ${y+5.5}) scale(${bw*.052} .66)" d="${spot}" fill="${A.ink}"/>` : `<rect x="${x+bx}" y="${y}" width="${bw}" height="11" rx="1.5" fill="${on ? A.teal : '#e6dcc4'}"/>`;
        return c>1 ? bar(7,9,1)+bar(18,9,dry<c ? 'ink' : 1) : bar(7,20,dry<c ? 'ink' : c);
      }).join('') : '';
      return A.box(x,1,w,h,A.paper,6)+bars+sign(A,s,x+w/2+o,h/2-13,27)+digit(A,a[i],x+w/2+o,h/2+14,27);
    }).join(''));
  },
  thumb(A) {
    const is=y=>A.at(53,y,1.25,A.line('M-5 -4.5H5M-5 4.5H5',A.ink));
    return sign(A,0,23,26,46)+is(26)+digit(A,3,81,26,48)+sign(A,2,23,74,46)+is(74)+A.text('?',81,91,48,A.red);
  }
};
