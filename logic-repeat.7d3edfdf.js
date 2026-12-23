 
 
 
const lines={4:[2,2],6:[3,3],9:[3,3,3]};
const counts=[['22','31','211'],['222','321','2211'],['3222','3321']];
 
const order=s=>{ const seen=[]; return [...s].map(v=>{ if (!seen.includes(v)) seen.push(v); return seen.indexOf(v)+1; }).join(''); };
const swap=(s,i,j)=>{ const t=[...s]; [t[i],t[j]]=[t[j],t[i]]; return t.join(''); };
 
const pairs=s=>[...s].flatMap((v,i)=>v===s[i+1] ? [i] : []);
 
const loose=s=>[...s].reduce((n,v,i)=>n+(i%3<2 && v===s[i+1])+(v===s[i+3]),0)<2;
 
const back=(s,j)=>j ? s.lastIndexOf(s[j],j-1) : -1;
 
const forms=[
  '<circle r="9.4"/>',
  '<path d="M0 -11L8 0L0 11L-8 0Z"/>',
  '<path d="M-8 -8H8V8H-8Z"/>',
  '<path d="M-8 -9H8L2.6 0L8 9H-8L-2.6 0Z"/>',
  '<path d="M0 -9L9.6 7.6H-9.6Z"/>',
  '<path d="M0 -10.5L2.9 -3.2L10.5 -2.7L4.6 2.2L6.6 9.6L0 5.4L-6.6 9.6L-4.6 2.2L-10.5 -2.7L-2.9 -3.2Z"/>',
  '<path d="M-3 -9.5H3V-3H9.5V3H3V9.5H-3V3H-9.5V-3H-3Z"/>',
  '<path d="M2.5 -9.4A10 10 0 1 0 9 4.4A7.4 7.4 0 1 1 2.5 -9.4Z"/>'
];
const sign=(v,x,y,k,A)=>{
  const c=[A.red,A.teal,A.gold,A.ink][v>>1];
  return `<g transform="translate(${x} ${y}) scale(${k})" fill="${c}" stroke="${c}" stroke-width="1.2" stroke-linejoin="round">${forms[v]}</g>`;
};
const band=(x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="#f1e5c8"/>`;
function picture(s,A) {
  const rows=lines[s.length], n=rows.length, wide=Math.max(...rows), h=n===3 ? 32 : wide===3 ? 38 : 46, gap=n===3 ? 2 : 5;
  const step=wide===3 ? 32 : 44, k=n===3 ? 1.28 : wide===3 ? 1.32 : 1.55, top=50-(n*h+(n-1)*gap)/2;
  let i=0;
  return rows.map((m,r)=>{
    const y=top+r*(h+gap);
    return band(0,y,100,h)+Array.from({length:m},(_,j)=>sign(+s[i++],50+(j-(m-1)/2)*step,y+h/2,k,A)).join('');
  }).join('');
}
export default {
  id:'repeat', family:'codes',
   
  levels:[0,1,2],
  make(level,R) {
    level=Math.min(level,2);
    const base=R.shuffle([...R.pick(counts[level])].flatMap((n,i)=>Array(+n).fill(i))).join(''), n=base.length;
    if (level<2 ? pairs(base).length>[2,1][level] : !loose(base) || base.lastIndexOf(base[0])<1) return null;
     
    const four=[base], fresh=t=>!four.some(f=>order(f)===order(t)), near=R.shuffle(R.list(n*n,i=>[Math.floor(i/n),i%n]).filter(([i,j])=>i<j && base[i]!==base[j]));
    if (!level) for (const [i,j] of near) { const t=swap(base,i,j); if (four.length<4 && fresh(t)) four.push(t); }
     
     
     
    const same=[0,2,3][level], like=s=>order(s).slice(0,same)===order(base).slice(0,same) && (level<2 ? pairs(s).length<2 : loose(s));
    const shared=q=>q.every(s=>[...s].every((_,j)=>q.some(t=>t!==s && back(t,j)===back(s,j))));
    const fit=level ? near.filter(([i,j])=>(level<2 || (base[i]!==base[0] && base[j]!==base[0])) && fresh(swap(base,i,j)) && like(swap(base,i,j))) : [];
    search: for (const [m,u] of fit.entries()) for (const v of fit.slice(m+1)) {
      const one=swap(base,...u), q=[base,one,swap(base,...v),swap(one,...v)];
      if (like(q[3]) && shared(q) && new Set(q.map(order)).size===4) { four.push(...q.slice(1)); break search; }
    }
    if (four.length<4) return null;
    const all=four.map(order);
    const right=R.rand(4), colours=R.shuffle([0,1,2,3]), k=new Set(base).size;
    const mine=colours.slice(0,k).map(c=>2*c+R.rand(2)), left=[0,1,2,3,4,5,6,7].filter(v=>!mine.includes(v));
     
    const theirs=R.shuffle([0,1,2,3]).slice(0,k).map(c=>R.pick(left.filter(v=>v>>1===c)));
    const row=[...all[right]].map(v=>mine[v-1]).join('');
     
     
    const paint=s=>{ const t=R.shuffle(theirs); return [...s].map(v=>t[v-1]).join(''); }, hits=t=>[...t].filter((v,i)=>v>>1===row[i]>>1).length;
    const alone=list=>[Math.min(...list),Math.max(...list)].some(m=>list[right]===m && list.filter(v=>v===m).length===1);
    for (let i=0;i<30;i++) {
      const drawn=all.map(paint), many=drawn.map(hits), alike=drawn.map(s=>drawn.reduce((n,t)=>n+[...t].filter((v,j)=>v===s[j]).length,0));
      if (Math.max(...many)<=n/2 && !alone(many) && !(alone(alike) && R.coin())) return {data:{row},answer:drawn[right],wrong:drawn.filter((_,j)=>j!==right)};
    }
    return null;
  },
  accepts:(d,a)=>order(a)===order(d.row),
  clue:(d,A)=>A.svg(100,100,picture(d.row,A)),
  card:(d,a,A)=>picture(a,A),
   
  solution(d,a,A) {
    const rows=lines[a.length], u=36, gap=8, num=order(a); let i=0, x=0, art='';
    for (const m of rows) {
      art+=band(x,0,m*u,34)+band(x,62,m*u,34);
      for (let j=0;j<m;j++,i++) {
        const c=x+(j+.5)*u;
        art+=sign(+d.row[i],c,17,1.2,A)+A.text(num[i],c,55.5,21)+sign(+a[i],c,79,1.2,A);
      }
      x+=m*u+gap;
    }
     
    return A.svg(x-gap,96,art).replace('<svg ','<svg style="max-height:104px" ');
  },
  thumb(A) {
    return [[0,2,0],[5,6,5]].map((s,r)=>band(2,6+r*46,96,42)+s.map((v,j)=>sign(v,19+j*31,27+r*46,1.3,A)).join('')).join('');
  }
};
