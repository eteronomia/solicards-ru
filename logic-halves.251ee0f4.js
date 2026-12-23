 
 
 
 
 
 
 
 
const N=8, near=[1,N,-1,-N];  
 
const moves=[
  ['slide',1,0,0,1],['half',-1,0,0,-1],['flip',-1,0,0,1],['flip',1,0,0,-1],['quarter',0,-1,1,0],['quarter',0,1,-1,0],['both',0,1,1,0],['both',0,-1,-1,0]
].map(([name,a,b,c,d])=>[name,(x,y)=>[a*x+b*y,c*x+d*y],a,b,c,d]);
const byRow=(a,b)=>a[1]-b[1]||a[0]-b[0];
function place(c) {
  const mx=Math.min(...c.map(p=>p[0])), my=Math.min(...c.map(p=>p[1]));
  return c.map(([x,y])=>[x-mx,y-my]).sort(byRow);
}
const put=(c,f)=>place(c.map(([x,y])=>f(x,y)));
const size=c=>[Math.max(...c.map(p=>p[0]))+1,Math.max(...c.map(p=>p[1]))+1];
const has=(c,x,y)=>c.some(p=>p[0]===x&&p[1]===y);
const cells=(d,a,v)=>[...a].flatMap((s,i)=>s===v ? [[i%d.w,Math.floor(i/d.w)]] : []);
 
const spread=c=>{ let a=0, b=0, q=0; for (const [x,y] of c) { a+=x; b+=y; q+=x*x+y*y; } return c.length*q-a*a-b*b; };
 
const twin=(a,b)=>{
  if (a.length!==b.length || spread(a)!==spread(b)) return undefined;
  const k=String(place(b)); return moves.find(m=>String(put(a,m[1]))===k);
};
 
const lies=new Uint8Array(400), spots=new Int16Array(16);
function overlap(one,two) {
  let best=0;
  lies.fill(0);
  for (const [x,y] of place(two)) lies[(y+3)*20+x+3]=1;
  for (const [,,a,b,c,d] of moves.slice(1)) {
    let mx=99, my=99;
    for (const [x,y] of one) { mx=Math.min(mx,a*x+b*y); my=Math.min(my,c*x+d*y); }
    one.forEach(([x,y],i)=>{ spots[i]=(c*x+d*y-my+3)*20+a*x+b*y-mx+3; });
    for (let dy=-40;dy<=40;dy+=20) for (let go=dy-2;go<=dy+2;go++) {
      let n=0;
      for (let i=0;i<one.length;i++) n+=lies[spots[i]+go];
      if (n>best) best=n;
    }
  }
  return best;
}
 
function cuts(on,count,most) {
  const found=new Map(), first=on.indexOf(1), part=new Uint8Array(N*N), been=new Uint8Array(N*N), wall=new Uint8Array(N*N*2), path=[];
  const inner=v=>on[v]&&on[v-1]&&on[v-N]&&on[v-N-1], between=(i,j)=>Math.min(i,j)*2+(i-j===N||j-i===N);
  function done(bends) {
     
    const list=[first]; part.fill(0); part[first]=1;
    for (const i of list) for (const d of near) {
      const j=i+d;
      if (!on[j] || part[j] || wall[between(i,j)]) continue;
      part[j]=1;
      if (list.push(j)>count/2) return;
    }
    if (list.length===count/2) { const k=part.join(''); if (!found.has(k)) found.set(k,{part:part.slice(),bends,path:path.slice()}); }
  }
  function go(v,d,bends) {
     
    const a=d<2 ? v : d===2 ? v-1 : v-N, b=d===0 ? v-N : d===1 ? v-1 : v-N-1;
    if (!on[a] || !on[b]) return;
    const w=between(a,b), t=v+near[d];
    wall[w]=1; path.push(t);
    if (!inner(t)) { if (t>path[0]) done(bends); }
    else if (!been[t]) {
      been[t]=1;
      for (const e of [0,1,2,3]) if ((e+2)%4!==d && (e===d || bends<most)) go(t,e,bends+(e!==d));
      been[t]=0;
    }
    wall[w]=0; path.pop();
  }
  for (let v=N+1;v<N*N;v++) if (!inner(v)) for (const d of [0,1,2,3]) { path.push(v); go(v,d,0); path.pop(); }
  return [...found.values()];
}
 
const figures=[
  '6uu6 auuu cssc cuui cuuu eusu euus iuuu muum ssss 226uu 233vf 2essc 2euss 2euuo 2muuo 2uuu8 4euuo 4muuo 4see6 4suee 4uuu8 6cssc ccccu cccss cccuc'
    +' cccuu ccuuc ccuui 22fesc 22feso 22ussc 23uuc8 26uu62 2eess4 44eu6e 44ssoo 44uee6 4666ue 46uu64 4cceuo 4ceus8 4cssc4 4cuuc4 4sccs4 4ssss4 88sscc 8cccsc'
    +' 8cssc8 8ssss8 ccccco cccccu ccccuc cccucc cceccs ccsccs ccsscc cossoc csccsc e6666s sccccs 11vue uuccu uucuc uucui uuucc 1fvc88 1pffp1 2quuq2 4suus4'
    +' 6seus8 6ue632 8avva8 8cvvc8 8sffs8 8uu722 cucucc ghvvhg givvig gsffsg iiuucc iucccu iuccuc ocffco ucccuc',
  'fuu vvi 7uus 7vuo 7vvg euus ffuu fuuu fvvu vf31 vufv 1hvvg 2ffus 2vfvs 6efeo 6feu8 6ffuo 6uef8 6uuf9 6vev8 6vfvo 7eue8 7eveo 7fvuo 7uuf8 7uvfo evfvg'
    +' fecsu ffvug guffe sucfe uucff uvv11 176uee 177uec 1fuuu4 1vvhhg 2fuuu8 376uue 377uuc 37ffsc 37uusc 477ees 4ffuu4 4fuuug 577ues 676euu 677eus 67eu88'
    +' 67fuo8 67fvoo 6eufec 77vuo8 7eeees 7f66ue 7fssu8 8ffuu2 8fuuu2 8scef4 8sff72 8ssef6 8suue4 8ue762 8uu722 ccecsu ccssgg ceccus ceufe6 ceuusc cfeeu6'
    +' eecsus eeuugg efecs8 euu733 f6666u f766eu feecs4 fefcsk ggvffe gooouv gssscu gssssv guv622 obffe6 odff76 oeeec4 oef766 osff62 ossefe ossssc ossssu'
    +' osvf72 ouee44 ouf762 qeeec6 qef767 scve32 scvu33 secsc8 seeee4 sef776 sooous ssssss suecco suee64 suu664 suv732 usee62 uuee66 uuu666 vv7711 vvj111',
  '1vvv fvv6 vvf3 vvj7 vvv7 4svvc fvnhg ssvsc uvf31 uvv11 177uec 2eusso 2evv6c 3233fv 3eeeug 3efeuk 3effeu 44svvs 46eefs 477vee 4csvec 4eeefu 4eeuec'
    +' 4eeve8 4euvec 4ksvsu 4soruu 4ssvss 4ssvuu 4uvvc4 577ues 666uuo 66effs 66euso 66uffc 66vvfc 6cceus 6ctvus 6cufe8 6eeffu 6efve8 6ktvsu 6spruu 7666eu'
    +' 766uug 767eeu 767veu 767vum 76fffs 776uuo 777uus 7eeuug 7eevui 7efuuk 7feuuo 88ssvs 8csuvs 8eeeev 8eeuf8 8essuo 8euef4 8euufc 8ooovu 8ossvu 8ssufe'
    +' 8ssuvu 8uuufe aeefev aefuf8 aevef4 auv736 beeecu beufui beveuk c7mue8 c8ccuv c8stvs ccouuo ccsvfc ccsvvs cecceu cecuug ceeuee ceuff4 ceusoc ceuuoe'
    +' ceuvee ceuvfc coopvu coouuc cossuc costvu csouus cssefe cssff6 cssvfe cucuuk cueff2 cuevfa cusuus cuuec4 cuv772 cuvuc4 e8ttvs ec6uum ecessu ecuueo'
    +' ecvvm6 eecsus eeeuug eefvf8 eeueu8 eeusos eeuuuo eevff4 eoppvu escuui esdff2 eseuum esuec8 eucsuo eucuuq eueuuk euuecc euvucc f6muug f7muuo fdssgo'
    +' fdssuq fdtsgs fdttgu fessus feussg feuuug fv7713 gossuv gssee7 gssssv gssuuv kssucu msseui msuucu o8ssvt ocsuvt oessuq oeuufd ogsstv oooovv oossvv'
    +' osoqvv ossseu ossssu ossuff ossve6 ouvs44 qeusuq quuc4c s8stvt sgsttv soopvv soouue soouus ssouuu sssuef sssueu sssvee ssuu6u suee64 suucc4 suvsc4'
    +' u8ssug uossuo usee62 usssug ussuui ususuk usvsc8 uuee66 uussuo uuu666 uuv766 vff331 vn7751 vsssgg vvf446 vvm444 vvv111'
].map(s=>s.split(' '));
 
const levels=[
  {moves:['slide','half','flip','quarter'],right:[0,1],wrong:[0,3],off:5},
  {moves:['half','flip','quarter'],right:[1,2],wrong:[1,3],off:3},
  {moves:['quarter','both'],right:[1,4],wrong:[1,4],off:6}
];
 
function traits(c) {
  const p=place(c), on=new Uint8Array(N*N);
  for (const [x,y] of p) on[(y+1)*N+x+1]=1;
  let row=0, bends=0, ends=0;
  for (let i=0;i<N*(N-1);i++) {
    bends+=(on[i]+on[i+1]+on[i+N]+on[i+N+1])%2;
    if (!on[i]) continue;
    if (on[i+1]+on[i-1]+on[i+N]+on[i-N]===1) ends++;
    for (const d of [1,N]) { let k=0; while (on[i+k*d]) k++; if (k>row) row=k; }
  }
  return [size(p).sort().join(),row,bends,ends];
}
 
function apart(c) {
  const step=c.path.slice(1).map((v,i)=>v-c.path[i]), only=d=>!(step.includes(d) && step.includes(-d));
  return only(1) || only(N);
}
 
function corners(c) {
  const next=new Map(), k=(x,y)=>y*20+x;
  for (const [x,y] of c) {
    if (!has(c,x,y-1)) next.set(k(x,y),[x+1,y]);
    if (!has(c,x+1,y)) next.set(k(x+1,y),[x+1,y+1]);
    if (!has(c,x,y+1)) next.set(k(x+1,y+1),[x,y+1]);
    if (!has(c,x-1,y)) next.set(k(x,y+1),[x,y]);
  }
  const start=[...c].sort(byRow)[0], walk=[start];
  for (let p=next.get(k(...start));k(...p)!==k(...start);p=next.get(k(...p))) walk.push(p);
  return walk.filter((p,i)=>{
    const a=walk[(i+walk.length-1)%walk.length], b=walk[(i+1)%walk.length];
    return a[0]!==b[0] && a[1]!==b[1];
  });
}
const n2=v=>+v.toFixed(2);
const spot=(x0,y0,u)=>([x,y])=>n2(x0+x*u)+' '+n2(y0+y*u);
 
function grid(c,at) {
  let d='';
  for (const [x,y] of c) {
    if (has(c,x+1,y)) d+='M'+at([x+1,y])+'L'+at([x+1,y+1]);
    if (has(c,x,y+1)) d+='M'+at([x,y+1])+'L'+at([x+1,y+1]);
  }
  return d;
}
const ring=(c,at)=>'M'+corners(c).map(at).join('L')+'Z';
const shape=(c,at,fill,rule,rim,w,over)=>{
  const d=ring(c,at);
  return `<path d="${d}" fill="${fill}"/>${over ? `<path d="${ring(over[0],at)}" fill="${over[1]}"/>` : ''}<path d="${grid(c,at)}" fill="none" stroke="${rule}" stroke-width="1.5"/><path d="${d}" fill="none" stroke="${rim}" stroke-width="${w}" stroke-linejoin="round"/>`;
};
 
function cutLine(d,a) {
  const v=(x,y)=>x<0||y<0||x>=d.w||y>=d.h ? '0' : a[y*d.w+x], link=new Map();
  const join=(p,q)=>{ for (const [s,t] of [[p,q],[q,p]]) { const k=s.join(); link.set(k,[...link.get(k)||[],t]); } };
  for (let y=0;y<d.h;y++) for (let x=0;x<d.w;x++) if (v(x,y)!=='0') {
    if (v(x+1,y)!=='0' && v(x+1,y)!==v(x,y)) join([x+1,y],[x+1,y+1]);
    if (v(x,y+1)!=='0' && v(x,y+1)!==v(x,y)) join([x,y+1],[x+1,y+1]);
  }
  let p=[...link].find(e=>e[1].length===1)[0].split(',').map(Number), last='';
  const walk=[p];
  for (;;) {
    const q=link.get(p.join()).find(t=>t.join()!==last);
    if (!q) break;
    last=p.join(); p=q; walk.push(p);
  }
  return walk.filter((p,i)=>!i || i===walk.length-1 || (walk[i-1][0]!==walk[i+1][0] && walk[i-1][1]!==walk[i+1][1]));
}
 
function loose(c,at,fill) {
  const p=corners(c), e=.12, go=(a,b)=>[Math.sign(b[0]-a[0]),Math.sign(b[1]-a[1])];
  const d='M'+p.map((q,i)=>{
    const [a,b]=go(p[(i+p.length-1)%p.length],q), [x,y]=go(q,p[(i+1)%p.length]);
    return at([q[0]-e*(b+y),q[1]+e*(a+x)]);
  }).join('L')+'Z';
  return `<path d="${d}" fill="${fill}"/><path d="${grid(c,at)}" fill="none" stroke="rgba(255,252,242,.4)" stroke-width="1.8"/>`;
}
const sand='#f4ead2', shade='#dfcb9b', rule='#c3ae80';
 
function tip(c) {
  const [w,h]=size(place(c)), mx=Math.min(...c.map(p=>p[0])), my=Math.min(...c.map(p=>p[1]));
  const s=([x,y])=>4*[[1,0],[-1,0],[0,1],[0,-1]].filter(([p,q])=>has(c,x+p,y+q)).length-Math.hypot(x-mx+.5-w/2,y-my+.5-h/2);
  return [...c].sort((a,b)=>s(a)-s(b))[0];
}
export default {
  id:'halves', family:'pieces', levels:[0,1,2],
  make(level,R) {
    level=Math.min(level,2);
    const L=levels[level], rows=[...R.pick(figures[level])].map(v=>parseInt(v,32)), found=[];
    rows.forEach((r,y)=>{ for (let x=0;x<5;x++) if (r>>(4-x)&1) found.push([x,y]); });
     
    const c=R.shuffle(moves).map(m=>put(found,m[1])).find(p=>size(p)[0]>=size(p)[1]), [w,h]=size(c), on=new Uint8Array(N*N), good=[], bad=[];
    for (const [x,y] of c) on[(y+1)*N+x+1]=1;
    const strip=f=>{ let s=''; for (let y=1;y<=h;y++) for (let x=1;x<=w;x++) s+=on[y*N+x] ? f(y*N+x) : '0'; return s; };
    const d={w,h,cells:strip(()=>'1')};
    for (const k of cuts(on,c.length,L.wrong[1])) {
      k.one=[]; k.two=[];
      for (const p of c) (k.part[(p[1]+1)*N+p[0]+1] ? k.one : k.two).push(p);
      if (k.move=twin(k.two,k.one)) good.push(k); else bad.push(k);
    }
     
    const most=level || c.length<15 ? L.right[1] : 0;
    const right=good.filter(k=>L.moves.includes(k.move[0]) && k.bends>=L.right[0] && k.bends<=most && k.path.length>2 && apart(k));
    if (!right.length) return null;
    const g=R.pick(right);
    let wrong=R.shuffle(bad.filter(k=>k.bends>=L.wrong[0] && k.path.length>(level ? 2 : 1) && Math.abs(k.path.length-g.path.length)<=L.off));
    if (level) {
       
      wrong=wrong.filter(k=>apart(k) && (k.miss=c.length/2-overlap(k.one,k.two))<level+2);
      for (const k of wrong) { const t=traits(k.two); k.same=traits(k.one).filter((v,i)=>v===t[i]).length; }
       
      if (level===2) wrong=wrong.filter(k=>k.same>1);
      const close=k=>k.same>level || k.miss<2;
      wrong.sort((p,q)=>close(q)-close(p));
    }
    if (wrong.length<3) return null;
     
    if (!level) {
       
      const plain=k=>k.bends*9+k.path.length, i=wrong.findIndex(k=>plain(k)<=plain(g));
      if (i<0 && R.rand(4)) return null;
      if (i>0) wrong.unshift(...wrong.splice(i,1));
    } else {
       
       
      const short=k=>k.path.length<=g.path.length, four=[g,...wrong.slice(0,6),...wrong.slice(6).filter(short).slice(0,2)];
      const far=four.map(p=>four.map(q=>{ let n=0; for (let i=0;i<N*N;i++) n+=p.part[i]!==q.part[i]; return Math.min(n,c.length-n); }));
       
      const guess=v=>v.some(x=>x<v[0]) ? 0 : 1/v.filter(x=>x===v[0]).length, heed=[R.rand(4) ? 2 : 0,R.rand(4) ? 1 : 0];
      let least=9, best;
      for (let x=1;x<four.length;x++) for (let y=x+1;y<four.length;y++) for (let z=y+1;z<four.length;z++) {
        const t=[0,x,y,z], tell=heed[0]*guess(t.map(i=>four[i].path.length))+heed[1]*guess(t.map(i=>t.reduce((n,j)=>n+far[i][j],0)));
        if (tell<least) { least=tell; best=[four[x],four[y],four[z]]; }
      }
      if (!best.some(short) && R.rand(8)) return null;
      wrong=best;
    }
    const show=k=>strip(i=>k.part[i] ? '1' : '2');
    return {data:d,answer:show(g),wrong:wrong.map(show),why:g.move[0]};
  },
  accepts:(d,a)=>!!twin(cells(d,a,'2'),cells(d,a,'1')),
  clue(d,A) {
    const u=26, H=d.h*u+4;
    return A.svg(300,H,shape(cells(d,d.cells,'1'),spot(150-d.w*u/2,H/2-d.h*u/2,u),sand,rule,A.ink,3));
  },
  card(d,a,A) {
    const u=Math.min(21,93/Math.max(d.w,d.h)), at=spot(50-d.w*u/2,50-d.h*u/2,u), line='M'+cutLine(d,a).map(at).join('L');
     
    return shape(cells(d,d.cells,'1'),at,sand,rule,A.ink,2.5,[cells(d,a,'2'),shade])
      +`<path d="${line}" fill="none" stroke="${A.red}" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round"/>`;
  },
   
  solution(d,a,A) {
    const one=cells(d,a,'1'), two=cells(d,a,'2'), move=twin(two,one)[1];
    const u=Math.min(24,98/d.h), W=d.w*u+2;
    const mark=tip(one), spun=two.map(([x,y])=>({p:[x,y],q:move(x,y)})), m0=Math.min(...spun.map(s=>s.q[0])), m1=Math.min(...spun.map(s=>s.q[1]));
    const home=place(one), [w,h]=size(home), o0=Math.min(...one.map(p=>p[0])), o1=Math.min(...one.map(p=>p[1]));
    const mark2=spun.find(s=>s.q[0]-m0===mark[0]-o0 && s.q[1]-m1===mark[1]-o1).p;
    const part=(c,at,fill,m)=>loose(c,at,fill)+`<circle cx="${at([m[0]+.5,0]).split(' ')[0]}" cy="${at([0,m[1]+.5]).split(' ')[1]}" r="${n2(u*.19)}" fill="${A.paper}"/>`;
    const at=spot(1,50-d.h*u/2,u), x1=W+50, x2=x1+w*u+50, y=50-h*u/2, m=[mark[0]-o0,mark[1]-o1];
    return A.svg(n2(x2+w*u+1),100,part(one,at,A.teal,mark)+part(two,at,A.gold,mark2)+A.sign('→',n2(W+25))
      +part(home,spot(x1,y,u),A.teal,m)+`<path d="M${n2(x2-33)} 45h16M${n2(x2-33)} 55h16" fill="none" stroke="${A.red}" stroke-width="4" stroke-linecap="round"/>`+part(home,spot(x2,y,u),A.gold,m));
  },
  thumb(A) {
     
    const at=spot(5,14,18), art=(p,fill)=>`<path d="M${p.map(at).join('L')}Z" fill="${fill}" stroke="${A.ink}" stroke-width="5" stroke-linejoin="round"/>`;
    return art([[0,0],[4,0],[4,1],[5,1],[5,4],[1,4],[1,3],[0,3]],sand)+art([[0,0],[3,0],[3,2],[2,2],[2,4],[1,4],[1,3],[0,3]],shade)
      +`<path d="M${[[3,0],[3,2],[2,2],[2,4]].map(at).join('L')}" fill="none" stroke="${A.red}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
};
