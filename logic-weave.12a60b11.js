 
 
 
 
const LIMIT=7;
const gapOf=row=>row.flatMap((b,i)=>b===null?[i]:[]);
const repeats=(v,p)=>v.every((x,i)=>i<p || x===v[i-p]);
const shortest=v=>{ let p=1; while (!repeats(v,p)) p++; return p; };
const fill=(row,piece)=>{ let k=0; return row.map(b=>b===null?piece[k++]:b); };
const looped=(unit,n,from=0)=>Array.from({length:n},(_,i)=>unit[(from+i)%unit.length]);
const kinds=v=>new Set(v).size;
 
 
function readings(v) {
  const gap=gapOf(v), out=[];
  for (let p=1;p<=LIMIT;p++) {
    let ok=true, seen=0; const at={};
    v.forEach((x,i)=>{
      if (x===null) return;
      if (i%p in at) { seen++; if (at[i%p]!==x) ok=false; } else at[i%p]=x;
    });
    const r=gap.map(i=>at[i%p] ?? null);
    if (ok && (seen>=3 || r.every(x=>x!==null)) && r.some(x=>x!==null)) out.push(r);
  }
   
  const n=v.length, pairs=v.map((x,i)=>[x,v[n-1-i]]);
  if (pairs.every(([a,b])=>a===null || b===null || a===b)) {
    const r=gap.map(i=>v[n-1-i]);
    if (r.some(x=>x!==null)) out.push(r);
  }
  return out;
}
const allows=(v,piece)=>readings(v).some(r=>r.every((x,i)=>x===null || x===piece[i]));

 
const FORMS=[
  s=>`<circle r="38" ${s}/>`,
  s=>`<rect x="-32.5" y="-32.5" width="65" height="65" ${s}/>`,
  s=>`<path d="M0 -42L42 0L0 42L-42 0Z" ${s}/>`,
  s=>`<path d="M0 -37L41 33H-41Z" ${s}/>`
];
function bead(b,x,y,u,A,plain) {
  const [form,filling]=b, c=[A.teal,A.red,A.gold,A.ink][form];
  return A.at(+x.toFixed(2),+y.toFixed(2),+(u*.0096).toFixed(4),
    FORMS[form](`fill="${plain ? '#e9dfc8' : filling==='0' ? c : A.paper}" stroke="${c}" stroke-width="12" stroke-linejoin="round"`)
    +(filling==='2' && !plain ? A.dot(0,form==='3'?10:0,14,c) : ''));
}
 
const swatch=(b,x,y,u,A)=>A.at(+x.toFixed(2),+y.toFixed(2),+(u*.0096).toFixed(4),
  `<rect x="-42" y="-24" width="84" height="48" rx="8" fill="${b[1]==='0'?A.ink:A.paper}" stroke="${A.ink}" stroke-width="10"/>`+(b[1]==='2'?A.dot(0,0,13,A.ink):''));
const thread=(x1,x2,y,w,A)=>`<path d="M${x1} ${y}H${x2}" stroke="${A.ink}" stroke-width="${w}"/>`;
const WIDE=640;

export default {
   
  id:'weave', family:'patterns', levels:[0,1,2],
  make(level,R) {
    const forms=R.shuffle([0,1,2,3]);
    let units, n, h, why='one', bases;
    const beads=(fs,gs)=>fs.map((f,i)=>f+''+gs[i]);
    if (level===0) {
      const p=R.pick([2,3,3]); n=p===2?8:9; h=2;
      const some=p===2 ? [0,1] : R.pick([[0,1,2],[0,1,2],[0,0,1],[0,1,1]]), open=R.pick([-1,0,1]);
      units=[some.map(i=>forms[i]+(i===open?'1':'0'))];
    } else if (level===1) {
      const p=R.pick([4,5,5]); n=p===4 ? 13 : 14; h=3;
      units=[R.list(p,()=>forms[R.rand(2)]+''+R.rand(2))];
       
      const u=units[0], after={}; u.forEach((b,i)=>(after[b]?? (after[b] =new Set())).add(u[(i+1)%p]));
      if (kinds(u)<3 || kinds(u.map(b=>b[0]))<2 || kinds(u.map(b=>b[1]))<2 || !Object.values(after).some(s=>s.size>1)) return null;
    } else {
      why='split'; n=14; h=3;
       
      const [a,b]=R.pick([[5,3],[4,5],[5,4]]);
      bases=[R.list(a,()=>forms[R.rand(3)]),R.list(b,()=>R.rand(2))];
      if (bases.some((u,i)=>shortest(looped(u,20))!==[a,b][i]) || kinds(bases[0])<3) return null;
    }
     
    const spots=[];
    const lengths=(bases||units).map(u=>u.length);
    for (let g=2;g+h<=n-2;g++) if (lengths.every(p=>Array.from({length:p},(_,c)=>
      Array.from({length:n},(_,i)=>i).filter(i=>i%p===c && (i<g || i>=g+h)).length).every(k=>k>1))) spots.push(g);
    if (!spots.length) return null;
    const g=R.pick(spots), cut=v=>v.slice(g,g+h), hide=v=>v.map((x,i)=>i>=g && i<g+h ? null : x);
    if (why==='split') {
      const [f,o]=bases.map(u=>looped(u,n)), full=beads(f,o);
      const other=(u,right)=>R.shuffle(u.map((_,i)=>looped(u,h,i))).find(w=>w.join()!==right.join());
      const f2=other(bases[0],cut(f)), o2=other(bases[1],cut(o));
      if (!f2 || !o2) return null;
      return {data:{rows:[hide(full)]},answer:[cut(full)],wrong:[[beads(f2,cut(o))],[beads(cut(f),o2)],[beads(f2,o2)]],why};
    }
    const u=units[0];
    if (shortest(looped(u,20))!==u.length) return null;
    const row=looped(u,n), r=cut(row), pool=[...new Set(u)];
     
     
    const follows=(a,b)=>u.some((x,k)=>x===a && u[(k+1)%u.length]===b) ? 1 : 0;
    const ends=w=>level ? follows(row[g-1],w[0])+follows(w[h-1],row[g+h]) : 0;
    let wrong=[...new Map(R.shuffle(u.map((_,k)=>looped(u,h,k))).filter(w=>w.join()!==r.join()).sort((a,b)=>ends(b)-ends(a)).map(w=>[w.join(),w])).values()];
    if (wrong.length<3 || R.rand(3)===0) {
       
      const [i,j]=R.shuffle(r.map((_,k)=>k)), swap=(v,k,b)=>v.map((x,m)=>m===k?b:x);
      const x=R.pick(pool.filter(b=>b!==r[i])), y=R.pick(pool.filter(b=>b!==r[j]));
      wrong=[swap(r,i,x),swap(r,j,y),swap(swap(r,i,x),j,y)];
    }
    return {data:{rows:[hide(row)]},answer:[r],wrong:wrong.slice(0,3).map(w=>[w]),why};
  },
  accepts(data,a) {
    return data.rows.every((row,i)=>[0,1].every(k=>allows(row.map(b=>b===null?null:b[k]),a[i].map(b=>b[k]))));
  },
  clue({rows},A) {
    const n=rows[0].length, u=(WIDE-12)/n, step=u*1.3, high=step*rows.length, gap=gapOf(rows[0]);
    const x=i=>6+(i+.5)*u, w=gap.length*u, wide=x(gap[0])-u/2;
    return A.svg(WIDE,+(high+4).toFixed(1),rows.map((row,r)=>{
      const y=+(2+step*(r+.5)).toFixed(2);
      return thread(0,WIDE,y,4,A)+row.map((b,i)=>b===null?'':bead(b,x(i),y,u,A)).join('');
    }).join('')
      +`<rect x="${wide.toFixed(2)}" y="3.5" width="${w.toFixed(2)}" height="${(high-3).toFixed(2)}" rx="8" fill="#f8eaca" stroke="${A.gold}" stroke-width="3"/>`
      +A.text('?',+(wide+w/2).toFixed(2),+(high/2+2+(rows.length>1?22:17)).toFixed(2),rows.length>1?62:50,A.red));
  },
  card(data,a,A) {
    const n=a[0].length, u=n===2?47:32.4, ys=a.length===1?[50]:[29,71];
    return a.map((row,r)=>thread(0,100,ys[r],3.5,A)+row.map((b,i)=>bead(b,50+(i-(n-1)/2)*u,ys[r],u,A)).join('')).join('');
  },
   
  solution({rows},a,A) {
    const n=rows[0].length, u=(WIDE-12)/n, gap=gapOf(rows[0]), x=i=>6+(i+.5)*u, row=u+15;
    const full=rows.map((r,i)=>fill(r,a[i])), split=shortest(full[0])>LIMIT;
    const lines=split ? [0,1].map(k=>({beads:full[0],p:shortest(full[0].map(b=>b[k])),k})) : full.map(v=>({beads:v,p:shortest(v)}));
    const high=lines.length*row;
    let art=`<rect x="${(x(gap[0])-u/2).toFixed(2)}" y="0" width="${(gap.length*u).toFixed(2)}" height="${high.toFixed(1)}" rx="7" fill="#f3d793"/>`;
    lines.forEach(({beads,p,k},r)=>{
      const y=r*row+u/2+1, low=+(r*row+u+3).toFixed(2);
      if (k!==1) art+=thread(0,WIDE,+y.toFixed(2),4,A);
      art+=beads.map((b,i)=>k===1 ? swatch(b,x(i),y,u,A) : bead(b,x(i),y,u,A,k===0)).join('');
      for (let i=0;i<n;i+=p) {
         
        const from=(x(i)-u/2+4).toFixed(2), whole=i+p<=n, to=(whole ? x(i+p-1)+u/2-4 : WIDE-1).toFixed(2);
        art+=`<path d="M${from} ${low}v6H${to}${whole?'v-6':''}" fill="none" stroke="${A.ink}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`;
      }
    });
    return A.svg(WIDE,+high.toFixed(1),art);
  },
  thumb(A) {
    return `<path d="M3 29H77A21 21 0 0 1 77 71H3" fill="none" stroke="${A.ink}" stroke-width="4" stroke-linecap="round"/>`
      +['00','10','00'].map((b,i)=>bead(b,20+i*28.5,29,30.5,A)).join('')+bead('10',20,71,30.5,A)+bead('10',77,71,30.5,A)
      +`<rect x="33.5" y="56" width="30" height="30" rx="5" fill="#f8eaca" stroke="${A.gold}" stroke-width="2.5"/>`+A.text('?',48.5,81,28,A.red);
  }
};
