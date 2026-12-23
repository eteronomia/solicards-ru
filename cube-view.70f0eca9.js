 
 
export default function cubeView(canvas) {
  const ctx=canvas.getContext('2d'), half=Math.PI/2;
  const unit=[[1,0,0],[0,1,0],[0,0,1]];
  function rotate(p,a,angle) {
    const b=(a+1)%3,c=(a+2)%3, v=p.slice(), s=Math.sin(angle), t=Math.cos(angle);
    v[b]=p[b]*t-p[c]*s;
    v[c]=p[b]*s+p[c]*t;
    return v;
  }
  let yaw,pitch,width,height,scale,g,state,hint,tiles=[];
  const home=()=>{ yaw=-.62; pitch=.47; };
  home();
  function project(v) {
    const [x,y,z]=rotate(rotate(v,1,yaw),0,pitch);
    return [x,-y,z];
  }
  function resize() {
    width=canvas.clientWidth; height=canvas.clientHeight;
    const dpr=Math.min(devicePixelRatio,3);
    canvas.width=Math.round(width*dpr); canvas.height=Math.round(height*dpr);
    ctx.setTransform(dpr,0,0,dpr,width*dpr/2,height*dpr/2);
    paint();
  }
  function paint(move,angle=0) {
    const {n,spots}=g, colors=g.colors(state), turn=g.turns[move];
    scale=Math.min(width,height)/((3.55)*n);
    ctx.clearRect(-width/2,-height/2,width,height);
    tiles=[];
    const order=turn?Math.sign(project(unit[turn.a])[2]):0;
    const add=(p,v,spot)=>{
      const a=v.findIndex(Boolean), b=(a+1)%3,c=(a+2)%3;
      const slice=turn?p[turn.a]:0, twist=turn && slice===turn.k;
      const view=q=>project(twist?rotate(q,turn.a,angle):q);
      const normal=view(v);
      if (normal[2]<.001) return;
      const [x,y]=view(p.map((d,i)=>d+v[i]));
      tiles.push({x,y,b,c,u:view(unit[b]),w:view(unit[c]),normal,spot,layer:slice*order});
    };
    for (const spot of spots) add(spot.p,spot.v,spot);
     
    if (turn && angle) for (const d of [-1,1]) {
      const k=turn.k+d*2;
      if (Math.abs(k)>=n) continue;
      for (let i=1-n;i<n;i+=2) for (let j=1-n;j<n;j+=2) {
        const a=turn.a,p=[];
        p[(a+1)%3]=i; p[(a+2)%3]=j;
        for (const sign of [d,-d]) {
          p[a]=sign===d?turn.k:k;
          add(p,unit[a].map(v=>v*sign));
        }
      }
    }
    if (turn) tiles.sort((a,b)=>a.layer-b.layer);
    ctx.save();
    ctx.scale(scale,scale);
    for (const {x,y,u,w,normal,spot} of tiles) {
      ctx.save();
      ctx.transform(u[0],u[1],w[0],w[1],x,y);
      const square=(r,curve,color)=>{
        ctx.fillStyle=color;
        ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-r,-r,r*2,r*2,curve) : ctx.rect(-r,-r,r*2,r*2); ctx.fill();
      };
      square(1.015,.09,'#14161a');
      if (spot) {
        square(.912,.18,Cube.palette[colors[spot.id]]);
        square(.912,.18,'rgba(12,15,20,'+(.085+.08*normal[1]+.06*normal[0])+')');
        ctx.strokeStyle='#ffffff45'; ctx.lineWidth=.024; ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
    if (hint && !move) arrow(g.turns[hint]);
  }
  function arrow({a,k,d}) {
     
    const strip=tiles.filter(t=>t.spot.p[a]===k && !t.spot.v[a])
      .sort((x,y)=>y.normal[2]-x.normal[2]);
    if (!strip.length) return;
    const v=strip[0].spot.v, p=v.map((q,i)=>i===a?k:q*g.n);
    const [x,y]=project(p), [dx,dy]=project(rotate(v,a,d*half));
    const length=scale*(g.n-.36)*Math.hypot(dx,dy), r=Math.min(scale*.38,length*.26);
    ctx.save(); ctx.translate(x*scale,y*scale); ctx.rotate(Math.atan2(dy,dx));
    ctx.beginPath(); ctx.moveTo(-length,0); ctx.lineTo(length,0);
    ctx.moveTo(length-r*1.6,-r); ctx.lineTo(length,0); ctx.lineTo(length-r*1.6,r);
    ctx.lineCap=ctx.lineJoin='round';
    for (const [width,color] of [[.98,'#191919'],[.47,'#fff']]) {
      ctx.lineWidth=r*width; ctx.strokeStyle=color; ctx.stroke();
    }
    ctx.restore();
  }
  function pick(e) {
    const box=canvas.getBoundingClientRect();
    for (const t of tiles) {
      const {x,y,u,w}=t, dx=(e.clientX-box.left-width/2)/scale-x, dy=(e.clientY-box.top-height/2)/scale-y;
      const det=u[0]*w[1]-u[1]*w[0];
      if (Math.abs(dx*w[1]-dy*w[0])<=Math.abs(det) && Math.abs(dy*u[0]-dx*u[1])<=Math.abs(det)) return t;
    }
  }
  function drag(t,dx,dy,locked) {
    let best;
    for (const a of [t.b,t.c]) {
      if (locked!=null && locked!==a) continue;
      const [x,y]=project(rotate(t.spot.v,a,half));
      const distance=(dx*x+dy*y)/Math.hypot(x,y);
      if (best && Math.abs(best.distance)>Math.abs(distance)) continue;
      const angle=Math.max(-half,Math.min(half,distance/(scale*g.n)));
      const move=Object.keys(g.turns).find(m=>{
        const turn=g.turns[m];
        return turn.a===a && turn.k===t.spot.p[a] && turn.d===(angle<0?-1:1);
      });
      best={move,angle,distance,a};
    }
    paint(best.move,best.angle);
    return best;
  }
   
   
  function letter(move) {
    const m=move[0], axis=unit[Cube.axis(m)].map(x=>x*Cube.sign(m));
    const v=rotate(rotate(axis,1,half*Math.round(yaw/half)),0,half*Math.round(pitch/half));
    const a=v.findIndex(x=>Math.abs(x)>.5);
    const f=Cube.faces[2*a+(v[a]<0?1:0)];
    return (Cube.faces.includes(m)?f:f.toLowerCase())+move.slice(1);
  }
  function orbit(dx,dy) { yaw+=dx; pitch+=dy; paint(); }
  function show(next,move) {
    state=next; hint=move;
    if (hint && Math.abs(project(unit[g.turns[hint].a])[2])>.94) home();
    paint();
  }
  return {paint,show,letter,pick,drag,orbit,home,resize,open(model,next) {
    g=model; state=next; hint=null; home(); resize();
  }};
}
