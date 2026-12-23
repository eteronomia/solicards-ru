 
 
 
 
 
const spin=(g,w)=>((g&3)+(g>3 ? 4-(w&3) : w&3))%4+((g^w)&4);
const [RIGHT,HALF,LEFT,MIRROR,FLIP]=[1,2,3,4,6];
 
const turned=g=>p=>({...p,way:spin(g,p.way)});
const changes={
  right:turned(RIGHT), left:turned(LEFT), half:turned(HALF), mirror:turned(MIRROR), flip:turned(FLIP),
  fill:p=>({...p,dark:1-p.dark}),
   
  swap:p=>p.two ? null : {...p,swap:1-p.swap},
  two:p=>p.kind!=='one' ? null : {...p,two:1-p.two,swap:0}
};
const key=p=>[p.kind,p.body,p.plain,p.colour,p.way,p.dark,p.swap,p.two].join();
const act=(p,names)=>names.reduce((q,n)=>q && changes[n](q),p);
const names={1:['right'],2:['half'],3:['left'],4:['mirror'],5:['mirror','right'],6:['flip'],7:['mirror','left']};

 
const bodies=[
  ['M-.8 .97L-.8 -.97L-.36 -.97L-.36 -.2L.16 -.8L.8 -.06L.8 .97Z',.02,.4,.4],                                              
  ['M-.74 -.97L.02 -.97L.02 .16L.2 .16C.62 .16 .76 .5 .76 .97L-.74 .97Z',-.17,.54,.31],                                        
  ['M-.95 .92C-.1 .5 -.05 -.35 -.6 -.98C.4 -.75 .95 0 .95 .92Z',.4,.33,.33],                                                   
  ['M-.84 .3C-.84 -.45 -.3 -.95 .78 -.97C.3 -.72 .06 -.5 .04 -.33C.5 -.33 .84 -.05 .84 .32C.84 .7 .48 .97 0 .97C-.48 .97 -.84 .7 -.84 .3Z',0,.33,.41],  
  ['M-.92 -.95L.95 -.95L.58 -.36L.95 .24L-.46 .24L-.46 .95L-.92 .95Z',-.14,-.355,.35],                                        
  ['M.92 -.97L.92 .97L.36 .97L.36 .36C.22 .44 .06 .46 -.14 .46C-.58 .46 -.92 .14 -.92 -.26C-.92 -.66 -.58 -.97 -.14 -.97Z',-.1,-.26,.38]  
];
const plains=[
  'M0 -.98C.54 -.98 .98 -.54 .98 0C.98 .54 .54 .98 0 .98C-.54 .98 -.98 .54 -.98 0C-.98 -.54 -.54 -.98 0 -.98Z',
  'M-.9 -.9L.9 -.9L.9 .9L-.9 .9Z',
  'M0 -1.16L1.16 0L0 1.16L-1.16 0Z',
  'M-.56 -.56C-.6 -1.18 .6 -1.18 .56 -.56C1.18 -.6 1.18 .6 .56 .56C.6 1.18 -.6 1.18 -.56 .56C-1.18 .6 -1.18 -.6 -.56 -.56Z'
];
const colours=['teal','red','ink','gold'];
 
const move=(x,y,w)=>{ if (w>3) x=-x; for (let i=w&3;i;i--) [x,y]=[-y,x]; return [x,y]; };
function path(d,w,x,y,r,full,c,A,pen=4.5) {
  const out=d.replace(/(-?[\d.]+) (-?[\d.]+)/g,(_,a,b)=>{ const [p,q]=move(+a,+b,w); return +(x+p*r).toFixed(2)+' '+ +(y+q*r).toFixed(2); });
  return `<path d="${out}" fill="${full ? c : A.paper}" stroke="${c}" stroke-width="${pen}" stroke-linejoin="round"/>`;
}
function picture(p,A) {
  const c=A[colours[p.colour]], [d,ax,ay,ar]=bodies[p.body], w=p.way, e=plains[p.plain];
  if (p.kind==='one') return (p.two ? [26,74] : [50]).map(x=>path(d,w,x,50,p.two ? 18 : p.swap ? 19 : 35,p.dark,c,A)).join('');
  if (p.kind==='in') {
     
    const inner=(s,x,y,r)=>path(s,w,x,y,r,!p.dark,p.dark ? A.paper : c,A,p.dark ? .5 : 1.5);
    if (p.swap) return path(e,0,50,50,p.plain===2 ? 38 : 39,p.dark,c,A)+inner(d,50,50,p.plain===2 ? 17.5 : 20);
    const [x,y]=move(ax,ay,w);
    return path(d,w,50,50,39,p.dark,c,A)+inner(e,50+x*39,50+y*39,ar*39*(p.plain===2 ? .92 : 1));
  }
   
  const [big,small]=[26,15.5], r=p.swap ? small : big, s=p.swap ? big : small, at=(k,l)=>{ const [x,y]=move(k,l,w); return [50+x,50+y]; };
  return path(d,w,...at(r-42,42-r),r,p.dark,c,A)+path(e,0,...at(42-s,s-42),s*(p.plain===2 ? .92 : 1),!p.dark,c,A);
}

 
 
const twin=w=>spin(w,5);
const flag=k=>k==='fill' ? 'dark' : k;

export default {
   
  id:'stamp', family:'patterns', levels:[0,1,2],
  make(level,R) {
     
    for (let i=0;i<3;i++) R.rand(2);
    const kind=level===0 ? 'one' : R.pick(level===1 ? ['one','in','by'] : ['in','by']);
    const other=kind==='one' ? 'two' : 'swap', straight=[RIGHT,LEFT,HALF,MIRROR,FLIP], tilted=[5,7];
     
    let g=0, more=[];
    if (level===0) { if (R.rand(5)<3) g=R.pick(straight); else more=[R.pick(['fill','two','swap'])]; }
    else { g=R.pick(level===1 ? straight : tilted); more=[R.pick(['fill',other])]; }
    const steps=[...(names[g]||[]),...more];
    const [b1,b2]=R.shuffle([0,1,2,3,4,5]), [e1,e2]=R.shuffle([0,1,2,3]), [c1,c2]=R.shuffle(R.pick([[0,1],[0,3],[1,2],[1,3],[2,3]]));
    const start={dark:R.rand(2),swap:0,two:0};
    if (kind!=='one') start.swap=R.rand(2);
    else if (more.includes('two')) start.two=R.rand(2);
    else if (more.includes('swap')) start.swap=R.rand(2);
     
     
    const way=level ? R.rand(8) : R.pick([0,4]);
    const way2=level && g<4 ? (way&4)+(way+R.between(1,3))%4 : way;
    const a={kind,body:b1,plain:kind==='one' ? 0 : e1,colour:c1,way,...start}, c={...a,body:b2,plain:kind==='one' ? 0 : e2,colour:c2,way:way2};
     
     
    const x=more[0], y=kind==='one' ? null : x==='fill' ? 'swap' : 'fill', turnedOver=level>1 && R.coin();
    if (level>1) { c[flag(x)]^=turnedOver; c[flag(y)]^=turnedOver ? R.rand(2) : 1; }
    const b=act(a,steps), answer=act(c,steps);
     
     
    const ways=R.shuffle([0,1,2,3,4,5,6,7].filter(h=>h!==g && spin(h,way2)!==b.way)).sort((p,q)=>near(q)-near(p)), place=(q,h)=>({...q,way:spin(h,c.way)});
     
    function near(h) { return (h===0)+(h===spin(HALF,g))+2*(g<4 && h===(4-g)%4)+((h^g)===4)+(g===5||g===7 ? (h===(g&3)||h===MIRROR)*2 : 0)+(g===0 ? (h===MIRROR||h===HALF)*2 : 0); }
    const pool=R.shuffle(ways.slice(0,4));
    let wrong;
    if (level && kind==='by') {
       
      const far=place(answer,pool.find(h=>![answer.way,twin(answer.way)].includes(spin(h,c.way)))), over=q=>({...q,way:twin(q.way)});
      const z=turnedOver ? y : x;
      wrong=R.coin() ? [over(answer),far,over(far)] : [over(answer),changes[z](answer),changes[z](over(answer))];
    } else if (g && (!more.length || R.rand(level>1 ? 2 : 3)===0)) {
       
      const equal=level===0 ? straight : level>1 ? [...tilted,RIGHT,LEFT] : null;
      wrong=(equal ? R.shuffle(equal.filter(h=>h!==g)) : pool).slice(0,3).map(h=>place(answer,h));
    }
    else {
      const h=pool[0], z=turnedOver ? y : x, o=g ? 'way' : R.pick(['way','way',x==='fill' ? (kind==='one' ? 'two' : 'swap') : 'fill']);
      const without=(q,n)=>n==='way' ? place(q,h) : changes[n](q);
      if (!without(answer,o)||!changes[z](answer)) return null;
      wrong=[changes[z](answer),without(answer,o),without(changes[z](answer),o)];
    }
    if (wrong.some(q=>!q)) return null;
    return {data:{a,b,c},answer,wrong,why:steps.length>1 ? ['two','three'][steps.length-2]
      : more[0]==='two' ? (start.two ? 'single' : 'double') : more[0]==='swap' ? (kind==='one' ? (start.swap ? 'big' : 'small') : kind==='in' ? 'inside' : 'sizes') : steps[0]};
  },
   
   
   
   
  accepts({a,b,c},answer) {
    const after=k=>c[k]^a[k]^b[k], parts=['dark','swap','two'];
    if (answer.body===c.body && answer.kind===c.kind) {
      if (a.way!==b.way && answer.way===b.way && parts.every(k=>answer[k]===after(k))) return true;
      const g=[0,1,2,3,4,5,6,7].find(h=>spin(h,a.way)===b.way);
      if (answer.way===spin(g,c.way) && parts.every(k=>answer[k]===after(k) || a[k]!==b[k] && answer[k]===b[k])) return true;
    }
    const goal=key(b), want=key(answer), short=p=>p.way+8*p.dark+16*p.swap+32*p.two, seen=new Set();
    let edge=[[a,c]], fits=false;
    for (let n=0;n<=3;n++) {
      const next=[];
      for (const [p,q] of edge) {
        if (short(p)===short(b) && key(p)===goal) { if (key(q)!==want) return false; fits=true; }
        if (n<3) for (const f of Object.values(changes)) {
          const u=f(p), v=f(q), id=u && v && short(u)*64+short(v);
          if (u && v && !seen.has(id)) { seen.add(id); next.push([u,v]); }
        }
      }
      edge=next;
    }
    return fits;
  },
  look:(data,p)=>key(p),
  clue({a,b,c},A) {
    const w=286, t=(p,x,y)=>A.at(x,y,1,A.tile(picture(p,A)));
    return A.svg(w,216,t(a,0,1)+A.sign('→',w/2,51,1.35)+t(b,w-100,1)+t(c,0,115)+A.sign('→',w/2,165,1.35)+A.at(w-100,115,1,A.blank));
  },
  card(data,p,A) { return picture(p,A); },
   
  solution({a,b,c},answer,A) {
    const g=[0,1,2,3,4,5,6,7].find(h=>spin(h,a.way)===b.way), steps=[...(names[g]||[])];
    if (a.dark!==b.dark) steps.push('fill');
    if (a.two!==b.two) steps.push('two'); else if (a.swap!==b.swap) steps.push('swap');
    const sign=(n,x)=>n==='mirror' ? A.sign('⇆',x,50,.84) : n==='flip' ? `<g transform="translate(${x} 50) rotate(90)">${A.sign('⇆',0,0,.84)}</g>`
      : n==='right'||n==='left'||n==='half' ? A.at(x-21,14,.42,A.arrow(n==='left' ? 3 : 1))+A.text(n==='half' ? '180°' : '90°',x+1,82,n==='half' ? 18.5 : 21,A.red) : A.sign('→',x,50);
     
    const strip=(w,art)=>A.svg(w,104,A.at(0,2,1,art)), tiles=[], put=(p,x,last)=>tiles.push(A.at(x,0,1,A.box(1,1,98,98,last ? '#f8eaca' : A.paper,6,last ? A.gold : '#cabb9e')+picture(p,A)));
    if (steps.length===1) {
      put(a,0); put(b,156); put(c,300); put(answer,456,true);
      return strip(556,tiles.join('')+sign(steps[0],128)+sign(steps[0],428));
    }
    let p=c, art='';
    put(p,0);
    steps.forEach((n,i)=>{ p=changes[n](p); put(p,(i+1)*156,i===steps.length-1); art+=sign(n,i*156+128); });
    return strip(steps.length*156+100,tiles.join('')+art);
  },
  thumb(A) {
    const s=(body,x,y,full,c)=>path(bodies[body][0],0,x,y,18,full,c,A,5);
    return s(0,26,26,true,A.teal)+s(0,74,26,false,A.teal)+s(4,26,75,true,A.red)+A.box(52,53,44,44,'#f8eaca',6,A.gold)+A.text('?',74,87,34,A.red);
  }
};
