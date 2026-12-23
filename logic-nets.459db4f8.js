 
 
 
 
 
const read=s=>s.split('/').flatMap((r,y)=>[...r].flatMap((c,x)=>c==='#' ? [[2*x,2*y,2,2]] : []));
const lists=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,read(v)]));
 
const closes=lists({cross:'..#./####/..#.', tee:'#.../####/#...', hook:'..##/###./#...', bent:'..##/###./.#..', tail:'..##/###./..#.', stairs:'..##/.##./##..'});
const blocks=['###/###','#../###/.##','####/##..','##./###/.#.','#../###/##.','####/.##.','#../##./###','.###/###.'].map(read);
 
 
 
const slow=['.###/##../#...','.###/##../.#..','.###/.#../##..'].map(read);
const quick=['#.##/###.','##./.##/##.','#../###/#.#','####/#.#.','####/#..#','####/#.../#...','####/.#../.#..'].map(read);
const boxes=lists({L:'#./#./#./##', Y:'#./#./##/#.', T:'#../###/#..', F:'#../###/.#.', Z:'#../###/..#', N:'#./#./##/.#', W:'#../##./.##'});
const turn=(c,n,flip)=>{
  let v=flip ? c.map(([x,y,w,h])=>[-x-w,y,w,h]) : c;
  while (n--) v=v.map(([x,y,w,h])=>[-y-h,x,h,w]);
  const mx=Math.min(...v.map(p=>p[0])), my=Math.min(...v.map(p=>p[1]));
  return v.map(([x,y,w,h])=>[x-mx,y-my,w,h]).sort((a,b)=>a[1]-b[1]||a[0]-b[0]);
};
const size=c=>[Math.max(...c.map(p=>p[0]+p[2])),Math.max(...c.map(p=>p[1]+p[3]))];
 
const place=(x,y)=>(y+1)*32+x+1, cells=c=>new Map(c.flatMap(([x,y,w,h],i)=>Array.from({length:w*h},(_,k)=>[place(x+k%w,y+Math.floor(k/w)),i])));
 
function fold(c) {
  const of=cells(c), done=new Map(), minus=v=>v.map(n=>-n||0);
  const go=(x,y,at,out,right,down)=>{
    const i=of.get(place(x,y));
    done.set(place(x,y),{x,y,i,at:at.join(),out:out.join(),axis:out.findIndex(n=>n)});
    for (const [dx,dy,way,r,d] of [[1,0,right,minus(out),down],[-1,0,minus(right),out,down],[0,1,down,right,minus(out)],[0,-1,minus(down),right,out]]) {
      const next=place(x+dx,y+dy);
      if (!of.has(next) || done.has(next)) continue;
      if (of.get(next)===i) go(x+dx,y+dy,at.map((n,k)=>n+2*way[k]),out,right,down);
      else go(x+dx,y+dy,at.map((n,k)=>n+way[k]-out[k]),way,r,d);
    }
  };
  go(c[0][0],c[0][1],[0,0,0],[0,0,1],[1,0,0],[0,1,0]);
  return [...done.values()];
}
 
function trouble(c) {
  const has=(x,y)=>c.some(p=>p[0]===x && p[1]===y && p[2]*p[3]===4), block=c.find(([x,y])=>has(x,y) && has(x+2,y) && has(x,y+2) && has(x+2,y+2));
  if (block) return [[block[0],block[1],4,4]];
  const all=fold(c), twice=all.filter(f=>all.some(g=>g!==f && g.at===f.at));
  return [...new Set(twice.map(f=>f.i))].map(i=>{
    const own=twice.filter(f=>f.i===i), x=Math.min(...own.map(f=>f.x)), y=Math.min(...own.map(f=>f.y));
    return [x,y,Math.max(...own.map(f=>f.x))-x+1,Math.max(...own.map(f=>f.y))-y+1];
  });
}
const isCube=c=>!trouble(c).length;
 
 
const made={};
function lids(name) {
  if (made[name]) return made[name];
  const box=boxes[name], walls=new Set(fold(box).map(f=>f.out)), halves=[], all={right:[[],[],[]],wrong:[[],[],[]]};
  for (const [x,y] of box) for (const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]]) {
     
    const X=x+2*dx, Y=y+2*dy;
    if (box.some(([a,b])=>{ const far=(a-X)*dx+(b-Y)*dy; return far>=0 && far<=2 && Math.abs((a-X)*dy+(b-Y)*dx)<=2; })) continue;
    for (const half of [[dx<0 ? x-1 : X,dy<0 ? y-1 : Y,dx ? 1 : 2,dx ? 2 : 1],...[0,1].map(e=>dx ? [X,Y+e,2,1] : [X+e,Y,1,2])]) {
      const f=fold([...box,half]).filter(f=>f.i===5);
      if (!walls.has(f[0].out)) halves.push({half,at:f.map(f=>f.at),strip:half[dx ? 2 : 3]-1,edge:[X,Y]});
    }
  }
  halves.forEach((a,i)=>halves.slice(i+1).forEach(b=>{
    const gap=k=>Math.max(a.half[k]-b.half[k]-b.half[k+2],b.half[k]-a.half[k]-a.half[k+2]);
    if (gap(0)<1 && gap(1)<1) return;
    const c=turn([...box,a.half,b.half],0), covered=new Set([...a.at,...b.at]).size;
     
    if (covered<3 || Math.max(...size(c))>8 || !a.strip && !b.strip && (a.edge[0]===b.edge[0] ? Math.abs(a.edge[1]-b.edge[1]) : a.edge[1]===b.edge[1] ? Math.abs(a.edge[0]-b.edge[0]) : 0)===8) return;
    all[covered===4 ? 'right' : 'wrong'][a.strip+b.strip].push(c);
  }));
  return made[name]=all;
}
const PALE='#f1e3c0', r2=n=>+n.toFixed(2);
 
function rim(c,u) {
  const of=cells(c), next=new Map();
  for (const k of of.keys()) {
    const x=k%32-1, y=(k>>5)-1;
    if (!of.has(k-32)) next.set(k,[x+1,y]);
    if (!of.has(k+1)) next.set(k+1,[x+1,y+1]);
    if (!of.has(k+32)) next.set(k+33,[x,y+1]);
    if (!of.has(k-1)) next.set(k+32,[x,y]);
  }
  const way=[];
  for (let p=[...next.keys()][0],q;(q=next.get(p));p=place(...q)) {
    way.push(q); next.delete(p);
  }
   
  const n=way.length, corners=way.filter(([x,y],i)=>{ const a=way[(i+n-1)%n], b=way[(i+1)%n]; return !(a[0]===b[0] || a[1]===b[1]); });
  return 'M'+corners.map(([x,y])=>r2(x*u)+' '+r2(y*u)).join('L')+'Z';
}
 
function sheet(c,u,A,squares='',top='') {
  const folds=c.flatMap(([x,y,w,h])=>c.map(([a,b,v,k])=>{
    const l=Math.max(x,a), t=Math.max(y,b), wide=Math.min(x+w,a+v)-l, high=Math.min(y+h,b+k)-t;
    return x+w===a && high>0 ? `M${r2(a*u)} ${r2(t*u)}v${r2(high*u)}` : y+h===b && wide>0 ? `M${r2(l*u)} ${r2(b*u)}h${r2(wide*u)}` : '';
  })).join(''), edge=rim(c,u);
  return `<path d="${edge}" fill="${PALE}"/>${squares}<path d="${folds}" fill="none" stroke="${A.teal}" stroke-width="2.2"/>${top}`
    +`<path d="${edge}" fill="none" stroke="${A.ink}" stroke-width="3.2" stroke-linejoin="round"/>`;
}
const patch=([x,y,w,h],u,fill)=>`<path d="M${r2(x*u)} ${r2(y*u)}h${r2(w*u)}v${r2(h*u)}h${r2(-w*u)}Z" fill="${fill}"/>`;
 
const side=(k,A)=>`<path d="M0 0H100V100H0Z" fill="${[A.teal,PALE,A.gold][k]}"/>`+(k===0 ? A.dot(50,50,18,A.paper) : k===1 ? `<circle cx="50" cy="50" r="19" fill="none" stroke="${A.ink}" stroke-width="11"/>` : '');
 
function spoiled(c,u,A) {
  const t=trouble(c), [x,y,w]=t[0].map(n=>n*u);
  return sheet(c,u,A,t.map(p=>patch(p,u,A.red)).join(''),t.length>1 ? '' : `<path d="M${x+2*u} ${y}v${w}M${x} ${y+2*u}h${w}" fill="none" stroke="${PALE}" stroke-width="2.6"/>`);
}
function pairs(c,u,A) {
  const all=fold(c), axis=c.map((_,i)=>all.find(f=>f.i===i).axis), half=c.findIndex(p=>p[2]*p[3]<4);
   
  const order=[...new Set([axis[Math.max(half,0)],...axis])];
  return sheet(c,u,A,c.map((p,i)=>{
    const [x,y,w,h]=p, k=order.indexOf(axis[i]);
    if (w*h===4) return A.at(r2(x*u),r2(y*u),u/50,side(k,A));
    const [a,b]=c.find(([a,b,v,k])=>v*k===4 && (Math.min(x+w,a+2)-Math.max(x,a))+(Math.min(y+h,b+2)-Math.max(y,b))>0 && Math.min(x+w,a+2)>=Math.max(x,a) && Math.min(y+h,b+2)>=Math.max(y,b));
     
    const out=x>=a+2 ? [2,0] : x+w<=a ? [-2,0] : y>=b+2 ? [0,2] : [0,-2], cx=a+1+out[0], cy=b+1+out[1], ex=Math.sign(x+w/2-cx), ey=Math.sign(y+h/2-cy), r=.36;
    return patch(p,u,A.teal)+`<path d="M${r2((cx-ey*r)*u)} ${r2((cy+ex*r)*u)}A${r2(r*u)} ${r2(r*u)} 0 0 0 ${r2((cx+ey*r)*u)} ${r2((cy-ex*r)*u)}Z" fill="${A.paper}"/>`;
  }).join(''));
}
 
function cube(s,A,seam) {
  const w=s*.866, h=s/2, m=(...v)=>v.map(n=>+(n/100).toFixed(4)).join(' ');
  return `<g transform="matrix(${m(w,-h,w,h)} ${-w} ${-h})">${side(1,A)}</g><g transform="matrix(${m(w,h,0,s)} ${-w} ${-h})">${side(0,A)}</g><g transform="matrix(${m(w,-h,0,s)} 0 0)">${side(2,A)}</g>`
    +(seam ? `<path d="M${r2(-w/2)} ${r2(-h/2)}v${s}" stroke="${A.ink}" stroke-width="2.6"/>` : '')
    +`<path d="M0 ${-s}L${w} ${-h}V${h}L0 ${s}L${-w} ${h}V${-h}ZM${-w} ${-h}L0 0L${w} ${-h}M0 0V${s}" fill="none" stroke="${A.ink}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/>`;
}
export default {
  id:'nets', family:'space', levels:[0,1,2],
  make(level,R) {
    let four;
    if (!level) four=[closes[R.pick(['cross','tee'])],...R.shuffle(blocks).slice(0,3)];
    else if (level===1) four=[closes[R.pick(['hook','bent','tail','stairs'])],R.pick(slow),...R.shuffle(quick).slice(0,2)];
    else {
       
       
      four=R.shuffle(['Z','N','W',R.pick(['T','F']),R.pick(['L','Y'])]).slice(0,4).map((name,i)=>{
        const all=lids(name), strips=R.pick([0,1,1,1,2,2]);
        return all.right[strips].length && all.wrong[strips].length ? R.pick(all[i ? 'wrong' : 'right'][strips]) : null;
      });
      if (four.includes(null)) return null;
    }
    const [answer,...wrong]=four.map(c=>turn(c,R.rand(4),R.coin()));
    return {data:{longest:Math.max(...[answer,...wrong].flatMap(size)),wrong},answer,wrong:R.shuffle(wrong),why:level ? 'same' : 'block'};
  },
  among(data,choices) {
     
    const good=choices.map(isCube);
    data.wrong=choices.filter((c,i)=>!good[i]);
    return good.flatMap((yes,i)=>yes ? [i] : []);
  },
  clue:()=>'',
   
  card(data,c,A) {
    const u=Math.min(13,96/data.longest), [w,h]=size(c);
    return A.at(r2(50-w*u/2),r2(50-h*u/2),1,sheet(c,u,A));
  },
   
  solution(data,c,A) {
    if (c.length>6) {
       
      const u=14, s=49, gap=36, [w,h]=size(c), high=Math.max(h*u,2*s), low=Math.max(...data.wrong.map(v=>size(v)[1]))*u, sum=data.wrong.reduce((n,v)=>n+size(v)[0]*u+gap,-gap);
      const first=w*u+64+2*s*.866, wide=Math.max(sum,first)+4, left=(wide-first)/2, H=high+low+40;
      let x=(wide-sum)/2;
      return A.svg(r2(wide),H,A.at(r2(left),r2(2+(high-h*u)/2),1,pairs(c,u,A))+A.sign('→',r2(left+w*u+32),2+high/2)+A.at(r2(left+w*u+64+s*.866),2+high/2,1,cube(s,A,true))
        +`<path d="M${r2(wide/2-85)} ${high+19}h170" stroke="#cabb9e" stroke-width="2.5"/>`
        +data.wrong.map(v=>{ const [w,h]=size(v), art=A.at(r2(x),r2(high+36+(low-h*u)/2),1,spoiled(v,u,A)); x+=w*u+gap; return art; }).join('')).replace('<svg ',`<svg style="max-height:${Math.round(H*.7)}px" `);
    }
    const all=[c,...data.wrong], s=37, gap=20, extra=54+2*s*.866+46+2*gap;
    const wide=all.reduce((n,v)=>n+size(v)[0],0), tall=Math.max(...all.map(v=>size(v)[1]));
    const u=Math.min(12,(100-4)/tall,(566-4-extra)/wide), H=Math.max(tall*u,2*s)+4;
    let x=2, art='';
    const put=(v,body)=>{ const [w,h]=size(v); art+=A.at(r2(x),r2(H/2-h*u/2),1,body); x+=w*u; };
    put(c,pairs(c,u,A));
    art+=A.sign('→',x+27,H/2); x+=54;
    art+=A.at(x+s*.866,H/2,1,cube(s,A)); x+=2*s*.866+23;
    art+=`<path d="M${x} 4V${H-4}" stroke="#cabb9e" stroke-width="2.5"/>`; x+=23;
    data.wrong.forEach((v,i)=>{
      if (i) x+=gap;
      put(v,spoiled(v,u,A));
    });
    return A.svg(r2(x+2),r2(H),art);
  },
  thumb(A) {
     
    const flat={...A,dot:()=>''}, plain=v=>v.replace(/<circle[^>]*>/g,'');
    return A.at(3,3,1,plain(pairs(turn(closes.cross,0,true),10.5,flat)))+A.at(75.5,73.5,1,plain(cube(24,flat)));
  }
};
