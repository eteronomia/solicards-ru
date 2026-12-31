 
 
 
 
 
const U=40;                                                      
 
const sights={}, lines=(W,D,eye)=>{
  const side=eye==='left' || eye==='right', deep=side ? W : D;
  return sights[W+eye+D]?? (sights[W+eye+D] =Array.from({length:side ? D : W},(_,i)=>Array.from({length:deep},(_,d)=>{
    const [x,y]={below:[i,D-1-d],above:[W-1-i,d],left:[d,i],right:[W-1-d,D-1-i]}[eye];
    return y*W+x;
  })));
};
const top=(p,line)=>line.reduce((best,i)=>p[i]>p[best] ? i : best);
const view=(p,rows)=>rows.map(l=>p[top(p,l)]);
const back=a=>[...a].reverse(), most=a=>Math.max(...a);
const lean=a=>a.reduce((s,v,i)=>s+Math.abs(v-a[a.length-1-i]),0);             
const stairs=a=>a.every((v,i)=>!i || v>=a[i-1]) || a.every((v,i)=>!i || v<=a[i-1]);

 
 
const open=[
  {W:3,D:2,H:4,low:1,eyes:['below']},
  {W:4,D:4,H:5,low:2,eyes:['below','above','left','left','right','right']}
];
function plain({W,D,H,low,eyes},R) {
  const eye=R.pick(eyes), rows=lines(W,D,eye), n=rows.length;
   
  const x=R.list(n,()=>R.between(low,H)), at=n>3 ? R.between(1,2) : R.rand(n), y=x.map((v,i)=>i===at ? v+1 : v);
  if (most(y)>H || most(x)<H-1 || [x,y].some(a=>new Set(a).size<(n>3 ? 3 : 2) || lean(a)<(n>3 ? 3 : 2) || n>3 && stairs(a))) return null;
  const [answer,near]=R.coin() ? [x,y] : [y,x], p=[];
   
  for (let k=0;k<40;k++) {
    rows.forEach((line,i)=>{
      const [first,...rest]=R.shuffle(line);
      rest.forEach(c=>{ p[c]=R.between(1,answer[i]); });
      p[first]=answer[i];
       
      if (near[i]<answer[i]) rest.forEach((c,k)=>{ p[c]=k ? Math.min(p[c],near[i]) : near[i]; });
    });
     
    if (rows.filter((l,i)=>p[l[0]]<answer[i]).length<(n>3 ? 2 : 1) || n>3 && rows.some(l=>new Set(l.map(c=>p[c])).size<2)) continue;
    return {data:{w:W,plan:p,eye},answer,wrong:[back(answer),near,back(near)],why:eye};
  }
  return null;
}

 
 
function told(p,rows,seen) {
  const full=[...p], found=[], limit={};
  rows.forEach((line,i)=>{
    const c=line.find(j=>!p[j]), high=most(line.map(j=>p[j]));
    if (c===undefined) return;
    if (seen[i]>high) { full[c]=seen[i]; found.push(c); } else limit[c]=high;
  });
  return {full,found,limit};
}
function covered(eye,side,R) {
  const cols=lines(4,4,eye), rows=lines(4,4,side);
   
  const holes=R.shuffle(rows).slice(0,R.pick([3,4,4])).map(l=>R.pick(l)), high={}, room=Array(16).fill(5);
  for (const c of holes.slice(0,holes.length>3 ? R.between(2,3) : 2)) {
    high[c]=R.pick([3,4,4,5,5]);
    for (const line of [...rows,...cols]) if (line.includes(c)) for (const j of line) room[j]=Math.min(room[j],high[c]-1);
  }
  const p=room.map((m,i)=>high[i] || R.between(1,m)), seen=view(p,rows);
  for (const c of holes) p[c]=0;
  if (lean(seen)<3 || stairs(seen) || cols.some(l=>l.filter(c=>!p[c]).length>2)) return null;
  const {full,found,limit}=told(p,rows,seen), bare=view(p,cols), answer=view(full,cols);
   
  if (Object.keys(limit).some(c=>answer[cols.findIndex(l=>l.includes(+c))]<limit[c])) return null;
   
  const raised=answer.filter((v,i)=>v>bare[i]).length;
  if (raised<2 || raised===holes.length || lean(answer)<3 || stairs(answer)) return null;
   
   
  const near=view(told(p,rows,back(seen)).full,cols);
  if (near.reduce((q,v,i)=>q+v-answer[i],0)) return null;
  const four=[answer,near,back(answer),back(near)];
  if (new Set(four.map(String)).size<4 || lean(near)<3 || stairs(near)) return null;
   
  if ([0,3].some(i=>four.filter(a=>a[i]===answer[i]).length<2)) return null;
  return {data:{w:4,plan:p,eye,side,seen},answer,wrong:[back(answer),near,back(near)],why:eye};
}

 
function skyline(a,x,y,u,A,gap=2) {
  const s=u-gap, r=v=>+v.toFixed(2);
  const cubes=a.map((h,i)=>Array.from({length:h},(_,k)=>`M${r(x+i*u+gap/2)} ${r(y-k*u)}h${r(s)}v${r(-s)}h${r(-s)}Z`).join('')).join('');
  return `<path d="${cubes}" fill="${A.teal}"/>`
    +`<path d="M${r(x-4)} ${r(y+1.5)}h${r(a.length*u+8)}" stroke="${A.ink}" stroke-width="3" stroke-linecap="round"/>`;
}
const look=(x,y,s,A)=>A.at(x,y,s,`<path d="M-23 0Q0 -25 23 0Q0 25 -23 0Z" fill="${A.paper}" stroke="${A.ink}" stroke-width="3.5" stroke-linejoin="round"/>`
  +A.dot(0,0,8.5,A.teal)+A.dot(0,0,3.8,A.ink));
const gold='#dc9f2e';

 
 
function plan({w:W,plan:p,eye,side,seen},A,tops,full=p,found=[]) {
  const D=p.length/W, g=W*U, k=D*U, wide=s=>s==='left' || s==='right';
  const room={below:0,above:0,left:0,right:0};
  room[eye]=wide(eye) ? tops ? 108 : 92 : tops ? 84 : 66;
  if (side) room[side]=tops ? 110 : 184;
  const x=2+room.left, y=2+room.above, mid=i=>[x+(i%W+.5)*U,y+(Math.floor(i/W)+.5)*U];
  const place=(i,fill)=>`<rect x="${x+i%W*U}" y="${y+Math.floor(i/W)*U}" width="${U}" height="${U}" fill="${fill}"/>`;
  let art=`<rect x="${x}" y="${y}" width="${g}" height="${k}" rx="3" fill="${A.paper}"/>`;
  p.forEach((v,i)=>{ if (tops?.includes(i)) art+=place(i,A.teal); else if (!full[i]) art+=place(i,'#eadcba'); });
  for (let i=1;i<W;i++) art+=`<path d="M${x+i*U} ${y}v${k}" stroke="#bfb08f" stroke-width="2.5"/>`;
  for (let i=1;i<D;i++) art+=`<path d="M${x} ${y+i*U}h${g}" stroke="#bfb08f" stroke-width="2.5"/>`;
  art+=`<rect x="${x}" y="${y}" width="${g}" height="${k}" rx="3" fill="none" stroke="${A.ink}" stroke-width="3.5"/>`;
  p.forEach((v,i)=>{
    const [cx,cy]=mid(i), told=found.includes(i);
    art+=(told ? A.dot(cx,cy,16,gold) : '')+A.text(full[i]||'?',cx,cy+10,29,tops?.includes(i) && !told ? A.paper : A.ink);
  });
   
  for (const from of side ? [eye,side] : [eye]) {
    const [dx,dy]={below:[0,1],above:[0,-1],left:[-1,0],right:[1,0]}[from], turn={below:0,right:-90,above:180,left:90}[from];
    const mx=x+g/2+dx*g/2, my=y+k/2+dy*k/2, h=wide(from), half=(h ? k : g)/2, second=from===side;
    const far=tops ? h ? second ? 83 : 81 : 66 : h ? second ? 59 : 65 : 48, ex=mx+dx*far, ey=my+dy*far;
    art+=look(ex,ey,1.1,A);
    if (tops) lines(W,D,from).forEach((line,i)=>{
      const [cx,cy]=mid(line[0]), [tx,ty]=h ? [mx+dx*(second ? 21 : 17),cy] : [cx,my+dy*17];
      art+=second ? A.dot(tx,ty,16,gold)+A.text(seen[i],tx,ty+10,29) : A.text(full[tops[i]],tx,ty+9,26,A.teal);
    });
    art+=`<g transform="translate(${mx} ${my}) rotate(${turn})">`
      +(tops ? A.line(`M${-half+5} ${second ? 50 : 42}H${half-5}M${half-13} ${second ? 42 : 34}l8 8l-8 8`,A.gold)
        : A.line(h ? second ? 'M0 26V9M-8 17L0 9L8 17' : 'M0 32V10M-8 18L0 10L8 18' : 'M0 27V9M-8 17L0 9L8 17'))+'</g>';
    if (tops || !side) continue;
     
    if (second) {
      const bw=86, bh=116, near=ex+dx*30, bx=dx<0 ? near-7-bw : near+7, by=ey-bh/2, r=8, edge=dx<0 ? bx+bw : bx;
      art+=`<path d="M${bx+r} ${by}h${bw-2*r}q${r} 0 ${r} ${r}v${bh-2*r}q0 ${r} ${-r} ${r}h${-(bw-2*r)}q${-r} 0 ${-r} ${-r}v${-(bh-2*r)}q0 ${-r} ${r} ${-r}Z" fill="${A.paper}" stroke="${A.gold}" stroke-width="2.5"/>`
        +`<path d="M${edge} ${ey-8}L${near} ${ey}L${edge} ${ey+8}" fill="${A.paper}" stroke="${A.gold}" stroke-width="2.5" stroke-linejoin="round"/>`
        +skyline(seen,bx+7,by+bh-14,18,A);
    } else art+=A.at(ex+36,ey-18,.36,A.blank);
  }
  return {art,w:g+room.left+room.right+4,h:k+room.above+room.below+4};
}

export default {
  id:'stacks', family:'space', levels:[0,1,2],
  make(level,R) {
    if (level<2) return plain(open[level],R);
    const eye=R.pick(['below','above']), side=R.pick(['left','right']);
    for (let i=0;i<200;i++) { const q=covered(eye,side,R); if (q) return q; }
    return null;
  },
  accepts({w:W,plan:p,eye,side,seen},a) {
    const D=p.length/W, {full,limit}=side ? told(p,lines(W,D,side),seen) : {full:p,limit:{}};
    return lines(W,D,eye).every((line,i)=>{
      const low=most(line.map(c=>full[c]));
      return a[i]>=low && a[i]<=Math.max(low,...line.map(c=>limit[c]||0));
    });
  },
  clue(data,A) { const {art,w,h}=plan(data,A); return A.svg(w,h,art); },
  card({w:W},a,A) {
    const n=a.length, H=W>3 ? 5 : 4, u=Math.min(88/n,88/H,22);
    return skyline(a,50-n*u/2,49+H*u/2,u,A);
  },
   
   
  solution(data,a,A) {
    const {w:W,plan:p,eye,side,seen}=data, D=p.length/W, n=a.length;
    const {full,found}=side ? told(p,lines(W,D,side),seen) : {full:p,found:[]};
    const {art,w,h}=plan(data,A,lines(W,D,eye).map(l=>top(full,l)),full,found);
    const H=most(a), u=Math.min(34,(h-52)/H), x=w+(side ? 24 : 38), base=(h+H*u-48)/2, end=x+n*u;
    const right=skyline(a,x,base,u,A,2.5)+a.map((v,i)=>A.text(v,x+(i+.5)*u,base+27,26,A.teal)).join('')
      +A.line(`M${x+3} ${base+43}H${end-3}M${end-11} ${base+35}l8 8l-8 8`,A.gold);
     
    return A.svg(end+4,h+4,art+right).replace('<svg ',`<svg style="max-height:${Math.round(h*(n>3 ? .74 : .8))}px" `);
  },
  thumb(A) { return skyline([2,3,1,2],14,59,18,A,2.5)+look(50,82,1.05,A); }
};
