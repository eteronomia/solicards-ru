 
 
 
const steps={e:[1,0],w:[-1,0],n:[0,1],s:[0,-1]}, back={e:'w',w:'e',n:'s',s:'n'};
const rolled={e:([e,n,u])=>[u,n,-e], w:([e,n,u])=>[-u,n,e], n:([e,n,u])=>[e,u,-n], s:([e,n,u])=>[e,-u,n]};
 
const pips=[[],[[0,0]],[[-1,-1],[1,1]],[[-1,-1],[0,0],[1,1]],[[-1,-1],[-1,1],[1,-1],[1,1]],
  [[-1,-1],[-1,1],[0,0],[1,-1],[1,1]],[[-1,-1],[-1,0],[-1,1],[1,-1],[1,0],[1,1]]];
const axis=v=>v<4?v-1:6-v, sign=v=>v<4?1:-1, times=(v,k)=>v.map(x=>x*k||0);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 
function stand(top,left) {
  const at=[], i=axis(top), j=axis(left), k=3-i-j;
  at[i]=times([0,0,1],sign(top)); at[j]=times([-1,0,0],sign(left));
  at[k]=cross(at[(k+1)%3],at[(k+2)%3]);
  return at;
}
const side=(at,dir)=>[1,2,3,4,5,6].find(v=>times(at[axis(v)],sign(v)).every((x,i)=>x===dir[i]));
const seen=[[0,0,1],[-1,0,0],[0,-1,0]];
const along=path=>[...path].reduce((all,c)=>[...all,[all.at(-1)[0]+steps[c][0],all.at(-1)[1]+steps[c][1]]],[[0,0]]);
const X=47, Y=26, H=50, floor=(e,n)=>[(e-n)*X,-(e+n)*Y];
const r1=x=>Math.round(x*10)/10, pt=p=>p.map(r1).join(' '), shape=(ps,fill,stroke,w)=>`<path d="M${ps.map(pt).join('L')}Z" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round"/>`;
const tile=(e,n,k)=>[[-k,-k],[k,-k],[k,k],[-k,k]].map(([a,b])=>floor(e+a,n+b));
 
function die(at,A,lit,bold=1) {
  const views=[
    [[X/100,-Y/100,X/100,Y/100,-X,-H],A.paper,([e,n])=>[e,-n]],
    [[X/100,Y/100,0,H/100,-X,-H],'#f3e8cd',([,n,u])=>[-n,-u]],
    [[X/100,-Y/100,0,H/100,0,Y-H],'#e3d8bd',([e,,u])=>[e,-u]]
  ];
  const corner=(m,x,y)=>[m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]];
  return views.map(([m,c],i)=>shape([[0,0],[100,0],[100,100],[0,100]].map(([x,y])=>corner(m,x,y)),i===lit?'#f0cd86':c,A.ink,2.6*bold)).join('')
    +views.map(([m,,flat],i)=>{
      const v=side(at,seen[i]), [p,q]=[0,1,2].filter(k=>k!==axis(v)).map(k=>at[k]);
      return `<g transform="matrix(${m.map(x=>Math.round(x*1000)/1000).join(' ')})">`+pips[v].map(([a,b])=>{
        const [x,y]=flat(p.map((_,k)=>p[k]*a+q[k]*b));
        return A.dot(50+x*27,50+y*27,(v===1?13:10.5)*(bold>1.5?1.2:1),A.ink);
      }).join('')+'</g>';
    }).join('');
}
 
function arrow(points,A,w,head) {
  const [[a,b],[x,y]]=points.slice(-2), l=Math.hypot(x-a,y-b), dx=(x-a)/l*head, dy=(y-b)/l*head;
  const barb=k=>[x-dx+k*dy,y-dy-k*dx];
  return `<path d="M${points.map(pt).join('L')}M${[barb(.85),[x,y],barb(-.85)].map(pt).join('L')}" fill="none" stroke="${A.red}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
}
function scene(at,path,A) {
  const cells=along(path), end=cells.at(-1), last=steps[path.at(-1)];
   
  const order=cells.slice(0,-1).sort((a,b)=>b[0]+b[1]-a[0]-a[1]);
   
  const far=path==='e'||path==='n' ? .42 : .2;
  const way=[...cells.slice(0,-1),[end[0]+last[0]*far,end[1]+last[1]*far]].map(p=>floor(...p));
  return order.map(p=>shape(tile(...p,.5),'#efe4ca','#a38e62',2.2)).join('')+shape(tile(...end,.5),'#f0cd86',A.gold,3)
    +arrow(way,A,5,13)+A.at(0,0,.86,die(at,A));
}
function frame(path) {
  const all=along(path).flatMap(p=>tile(...p,.5)).concat([[0,-.86*(H+Y)]]), xs=all.map(p=>p[0]), ys=all.map(p=>p[1]);
  return [Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)];
}
export default {
  id:'roll', family:'space', levels:[0,1,2],
  make(level,E) {
     
    let h=E.rand(4294967296);
    const rand=n=>{ h=h+0x6d2b79f5>>>0; let t=Math.imul(h^h>>>15,h|1); t^=t+Math.imul(t^t>>>7,t|61); return ((t^t>>>14)>>>0)%n; };
    const pick=l=>l[rand(l.length)], shuffle=l=>{ const a=[...l]; for (let i=a.length;i>1;) { const j=rand(i--); [a[i],a[j]]=[a[j],a[i]]; } return a; };
     
     
    const length=[1,3,7][level]??7, straight=length>3 && rand(2) ? 1+rand(length-1) : 0;
    let path='';
    while (path.length<length) path+=!path ? pick(length>1 ? 'ensw' : 'enswsw') : path.length===straight ? path.at(-1) : pick('ew'.includes(path.at(-1)) ? 'ns' : 'ew');
    const cells=along(path), last=cells.at(-1), is=(p,e,n)=>p[0]===e && p[1]===n;
     
    if (new Set(cells.map(String)).size<=length || cells.some(p=>is(p,1,1)) || length>1 && (is(last,1,0) || is(last,0,1))) return null;
    const [x0,y0,x1,y1]=frame(path);
    if (x1-x0>400 || y1-y0>225) return null;
    const top=1+rand(6), left=pick([1,2,3,4,5,6].filter(v=>v!==top&&v!==7-top)), at=stand(top,left);
    const run=(p,from=at)=>[...p].reduce((a,c)=>a.map(rolled[c]),from), up=a=>side(a,[0,0,1]), answer=up(run(path));
     
     
    const slips=shuffle([up(run(path.slice(0,-1))), up(run(path.slice(1))), top]);
    const rest=[...new Set([...slips.slice(0,2),...shuffle([1,2,3,4,5,6])])].filter(v=>v!==answer && v!==7-answer);
    const wrong=rand(5)<3 ? [7-answer,...rest.slice(0,2)] : rest.slice(0,3);
    return {data:{top,left,right:side(at,[0,-1,0]),path},answer,wrong,why:level ? 'many' : path==='e'||path==='n' ? 'seen' : 'hidden'};
  },
   
  accepts({top,left,right,path},a) {
    let t=top, l=left, r=right;
    for (const c of path) {
      if (c==='e') [t,l]=[l,7-t];
      if (c==='w') [t,l]=[7-l,t];
      if (c==='n') [t,r]=[r,7-t];
      if (c==='s') [t,r]=[7-r,t];
    }
    return a===t;
  },
  clue({top,left,path},A) {
    const [x0,y0,x1,y1]=frame(path), w=Math.max(290,x1-x0+8), h=Math.max(170,y1-y0+8);
    return A.svg(r1(w),r1(h),A.at(r1((w-x0-x1)/2),r1((h-y0-y1)/2),1,scene(stand(top,left),path,A)));
  },
  card(data,a,A) {
    return A.box(12,12,76,76,A.paper,11,A.ink)+pips[a].map(([x,y])=>A.dot(50+x*21,50+y*21,a===1?10:8.2,A.ink)).join('');
  },
   
   
   
  solution({top,left,path},answer,A) {
    const wide=2*X+27, states=[...path].reduce((all,c)=>[...all,all.at(-1).map(rolled[c])],[stand(top,left)]);
    const row=states.length>5 ? Math.ceil(states.length/2) : states.length, rows=Math.ceil(states.length/row);
    const art=A.svg(row*wide-11,rows*128-6,states.map((at,i)=>{
      const c=path[i], x=i%row*wide+X+8, y=86+Math.floor(i/row)*128, art=A.at(x,y,1,die(at,A,!c ? 0 : c==='e' ? 1 : c==='n' ? 2 : -1,1.25));
      if (!c) return art;
       
      const [dx,dy]=floor(...steps[c]), k=1/Math.hypot(dx,dy), out=l=>[x+dx/2+dx*k*l,y+(c==='w'||c==='s' ? 0 : -H)+dy/2+dy*k*l];
      return art+arrow([out(8),out(31)],A,5.5,12);
    }).join(''));
    return rows>1 ? art.replace('<svg ','<svg style="max-height:150px" ') : art;
  },
  thumb(A) {
    const way=arrow([floor(0,-.4),floor(0,-1.3)],A,8,17);
    return A.at(34,54,.67,shape(tile(0,-1,.5),'#f0cd86',A.gold,4)+way+die(stand(3,1),A,-1,1.9));
  }
};
