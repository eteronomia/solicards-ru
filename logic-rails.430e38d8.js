 
 
 
 
 
 
 
 
 
const LEVELS=[
  {rails:4,rows:6,bridges:7,turns:[3,3,4],visit:2,least:1},
  {rails:6,rows:10,bridges:17,turns:[8,9],visit:4,least:2}
];
 
function way({bridges,start},skip=-1) {
  const at=[[start,-1]]; let rail=start, met=0;
  for (const [gap,row] of bridges) {
    if ((gap!==rail && gap+1!==rail) || met++===skip) continue;
    rail=gap===rail ? rail+1 : rail-1;
    at.push([rail,row]);
  }
  return at;
}
const last=v=>v[v.length-1][0];
 
 
 
 
function build(l,start,goal,turns,R) {
  const gaps=l.rails-1, rows=R.list(l.rows,()=>[]), at=[];
  const used=(g,r)=>!!rows[r]?.includes(g);
  const turning=R.shuffle(R.list(l.rows,i=>i)).slice(0,turns).sort((a,b)=>a-b);
  let rail=start, before=-1, there=-1, left=turns, twice=0;
  for (let r=0;r<l.rows;r++) {
    at.push([rail]);
    if (!turning.includes(r)) continue;
    left--;
    const ways=[];
    for (const g of [rail-1,rail]) {
      const to=g===rail ? rail+1 : rail-1;
      if (g<0 || g>=gaps || Math.abs(to-goal)>left) continue;
       
      const side=to===g ? g-1 : g+1, free=before+1<r && side>=0 && side<gaps;
      if (g===there && !free && twice) continue;
      ways.push([g,to,g===there ? free ? side : -1 : null]);
    }
    if (!ways.length) return null;
    const [g,to,fill]=R.pick(ways);
    if (fill===-1) twice++;
    else if (fill!==null) rows[R.between(before+1,r-1)].push(fill);
    rows[r].push(g); at[r].push(to); rail=to; there=g; before=r;
  }
   
  let n=l.bridges-rows.reduce((sum,v)=>sum+v.length,0);
  const alone=(g,r,step)=>{ for (let q=r+step;q>=0&&q<l.rows;q+=step) { if (used(g-1,q)||used(g+1,q)) return false; if (used(g,q)) return true; } return false; };
  for (let k=0;k<90 && n>0;k++) {
    const g=R.rand(gaps), r=R.rand(l.rows);
    if (at[r].some(x=>x===g||x===g+1) || used(g-1,r) || used(g,r) || used(g+1,r) || alone(g,r,1) || alone(g,r,-1)) continue;
    rows[r].push(g); n--;
  }
  if (n>0 || rows.some(v=>!v.length)) return null;
  const bridges=rows.flatMap((v,r)=>v.sort((a,b)=>a-b).map(g=>[g,r]));
  return R.list(gaps,g=>bridges.filter(b=>b[0]===g).length).every(c=>c>=l.least) ? {start,bridges} : null;
}

 
const SIGNS=[
  A=>`<rect x="22" y="22" width="56" height="56" fill="${A.teal}"/>`,
  A=>`<path d="M50 14L89 82H11Z" fill="${A.gold}"/>`,
  A=>`<path d="M50 9L91 50L50 91L9 50Z" fill="${A.ink}"/>`,
  A=>`<circle cx="50" cy="50" r="27" fill="none" stroke="${A.gold}" stroke-width="15"/>`,
  A=>`<path d="M39 16H61V39H84V61H61V84H39V61H16V39H39Z" fill="${A.teal}"/>`,
  A=>`<path d="${star(41,18)}" fill="${A.ink}"/>`
];
function star(R,r) {
  return 'M'+Array.from({length:10},(_,i)=>{
    const a=(i*36-90)*Math.PI/180, d=i%2?r:R;
    return (50+d*Math.cos(a)).toFixed(1)+' '+(53+d*Math.sin(a)).toFixed(1);
  }).join('L')+'Z';
}

 
function ladder(data,A,{s,h,ball,end,pen,edge,shown}) {
  const {rails,rows,bridges,start,ends}=data, side=Math.max(end/2,ball)+3, w=side*2+s*(rails-1);
  const top=ball*2+1, foot=h-end*.93-pen/2-1, x=i=>side+i*s;
  const y=r=>+(top+edge+(foot-top-edge*2)*r/(rows-1)).toFixed(1);
  const rail=shown===undefined ? A.teal : '#b5ad98', plank=shown===undefined ? A.gold : '#b5ad98';
  let art=bridges.map(([g,r])=>`<path d="M${x(g)} ${y(r)}H${x(g+1)}" stroke="${plank}" stroke-width="${pen}"/>`).join('')
    +Array.from({length:rails},(_,i)=>`<path d="M${x(i)} ${top}V${foot}" stroke="${rail}" stroke-width="${pen}" stroke-linecap="round"/>`).join('');
  if (shown!==undefined) {
    let d=`M${x(start)} ${top}`;
    for (const [i,r] of way(data).slice(1)) d+=`V${y(r)}H${x(i)}`;
    art+=`<path d="${d}V${foot}" fill="none" stroke="${A.red}" stroke-width="${pen*1.6}" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  art+=ends.map((e,i)=>`<g transform="translate(${x(i)-end/2} ${h-end}) scale(${end/100})"${shown!==undefined&&e!==shown?' opacity=".35"':''}>${SIGNS[e](A)}</g>`).join('');
  return A.svg(w,h,art+A.dot(x(start),ball+1,ball,A.red));
}

export default {
  id:'rails', family:'eyes', levels:[0,1],
  make(level,R) {
    const l=LEVELS[Math.min(level,1)], turns=R.pick(l.turns), from=R.rand(l.rails);
     
    const goal=R.pick(R.list(l.rails,i=>i).filter(i=>Math.abs(i-from)<=turns && (i-from+turns)%2===0));
    for (let n=0;n<600;n++) {
      const plan=build(l,from,goal,turns,R);
      if (!plan) continue;
      const {start,bridges}=plan, data={rails:l.rails,rows:l.rows,bridges,start}, path=way(data);
      if (new Set(path.map(p=>p[0])).size<l.visit) continue;
      data.ends=R.shuffle([0,1,2,3,4,5]).slice(0,l.rails);
       
      const missed=R.shuffle(path.slice(1).map((_,i)=>last(way(data,i))));
      const wrong=[...new Set([missed[0],start,...missed,...R.shuffle(R.list(l.rails,i=>i))])].filter(i=>i!==goal);
      return {data,answer:data.ends[goal],wrong:wrong.map(i=>data.ends[i])};
    }
    return null;
  },
  accepts:(data,a)=>data.ends[last(way(data))]===a,
  clue:(data,A)=>ladder(data,A,{s:data.rails>4 ? 57 : 80,h:205,ball:11,end:32,pen:5,edge:11}),
  card:(data,a,A)=>SIGNS[a](A),
   
  solution:(data,a,A)=>data.rows>6 ? ladder(data,A,{s:63,h:112,ball:6,end:23,pen:2.5,edge:4,shown:a}).replace('<svg ','<svg style="max-height:none" ')
    : ladder(data,A,{s:88,h:76,ball:5.5,end:22,pen:2.4,edge:3.5,shown:a}),
  thumb:A=>{
    const p=(d,c,w)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
    return p('M15 40H50M50 59H85M15 78H50',A.gold,8)+p('M15 26V94M50 26V94M85 26V94',A.teal,8)+A.dot(15,16,14,A.red);
  }
};
