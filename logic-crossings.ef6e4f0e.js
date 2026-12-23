 
 
 
 
 
 
 
 
 
 
 
 
 
 
const LEVELS=[
  {cords:5,cols:8,rest:4,all:[10,15],red:[5,7],far:[100,90,85,45,100],flip:100},
  {cords:6,cols:10,rest:6,loop:[3,5],all:[15,22],red:[7,9],other:[8,9],far:[100,90,70,50,40,40],flip:80}
];

 
function build(l,R) {
  let row=R.list(l.cords,i=>({cord:i,met:null}));
  const cols=[], span=l.loop ? R.between(...l.loop) : 0, open=l.loop ? R.between(0,l.cols-2-span) : -1, shut=l.loop ? open+span+1 : -1;
  for (let c=0;c<l.cols;c++) {
    const events=[], busy=new Set();
    if (c===open) {
      const g=R.between(1,row.length-1);
      events.push([1,g,0]); busy.add(g+'|');
    }
    if (c===shut) {
      const fits=R.list(row.length-1,i=>i).filter(i=>{
        const a=row[i], b=row[i+1];
        return a.cord!==b.cord && (a.cord<0||b.cord<0) && a.used!==false && b.used!==false && !(a.at===c-1) && !(b.at===c-1);
      });
      if (!fits.length) return null;
      const i=R.pick(fits);
      events.push([2,i,0]); busy.add(i).add(i+1);
    }
    for (const i of R.shuffle(R.list(row.length-1,i=>i))) {
      const a=row[i], b=row[i+1];
      if (busy.has(i)||busy.has(i+1)||busy.has((i+1)+'|')||(a.met===b&&b.met===a)||a.rest===c||b.rest===c||R.rand(l.rest)===0) continue;
       
      const over=a.low===b.low ? R.rand(2) : a.low ? 1 : 0;
      a.low=!over; b.low=!!over; a.at=b.at=c;
      events.push([0,i,over]); busy.add(i).add(i+1);
    }
    if (!events.length) return null;
    events.sort((a,b)=>a[1]-b[1]||b[0]-a[0]);
    const next=[];
    for (let i=0;i<=row.length;i++) {
      if (events.some(e=>e[0]===1&&e[1]===i)) {
        const a={cord:-1,used:false}, b={cord:-1,used:false};
        a.met=b; b.met=a; a.rest=b.rest=c+1; next.push(a,b);
      }
      if (i===row.length) break;
      const e=events.find(e=>e[0]!==1&&e[1]===i), a=row[i], b=row[i+1];
      if (!e) next.push(a);
      else {
        if (e[0]===0) { a.met=b; b.met=a; a.used=b.used=true; next.push(b,a); }
        else {
          const from=Math.min(a.cord,b.cord), to=Math.max(a.cord,b.cord);
          for (const s of [...row,...next]) if (s.cord===from) s.cord=to;
        }
        i++;
      }
    }
    row=next; cols.push(events);
  }
  return row.length===l.cords ? cols : null;
}

 
 
function joints(cords,cols) {
  let n=cords;
  return cols.map(events=>{
    const left=[], right=[];
    for (let i=0;i<=n;i++) {
      if (events.some(e=>e[0]===1&&e[1]===i)) { const r=right.length; right.push({turn:r+1},{turn:r}); }
      if (i===n) break;
      const e=events.find(e=>e[0]!==1&&e[1]===i), r=right.length;
      if (!e) { left.push({to:r}); right.push({to:i}); continue; }
      if (e[0]===2) left.push({turn:i+1},{turn:i});
      else {
        const over=e[2]===1;
        left.push({to:r+1,mate:i+1,top:over},{to:r,mate:i,top:!over});
        right.push({to:i+1,mate:r+1,top:!over},{to:i,mate:r,top:over});
      }
      i++;
    }
    n=right.length;
    return {left,right};
  });
}
 
function follow(map,start,slip=-1) {
  const way=[]; let c=0, i=start, right=true, met=0;
  while (c>=0 && c<map.length) {
    const side=right ? map[c].left : map[c].right, j=side[i];
    if (j.turn!==undefined) { way.push({c,right,i,turn:j.turn}); i=j.turn; right=!right; }
    else {
      const to=j.mate!==undefined && met===slip ? side[j.mate].to : j.to;
      if (j.mate!==undefined) met++;
      way.push({c,right,i,to,mate:j.mate,top:j.top}); i=to;
    }
    c+=right ? 1 : -1;
  }
  return {way,met,end:c<0 ? null : i};
}

 
const SIGNS=[
  A=>`<rect x="21" y="21" width="58" height="58" fill="${A.teal}"/>`,
  A=>`<path d="M50 14L89 82H11Z" fill="${A.gold}"/>`,
  A=>`<path d="M50 9L91 50L50 91L9 50Z" fill="${A.ink}"/>`,
  A=>`<circle cx="50" cy="50" r="28" fill="none" stroke="${A.gold}" stroke-width="16"/>`,
  A=>`<path d="M39 15H61V39H85V61H61V85H39V61H15V39H39Z" fill="${A.teal}"/>`,
  A=>`<path d="${star(43,19)}" fill="${A.ink}"/>`,
  A=>`<path d="M20 18H80L59 50L80 82H20L41 50Z" fill="${A.gold}"/>`
];
function star(R,r) {
  return 'M'+Array.from({length:10},(_,i)=>{
    const a=(i*36-90)*Math.PI/180, d=i%2?r:R;
    return (50+d*Math.cos(a)).toFixed(1)+' '+(54+d*Math.sin(a)).toFixed(1);
  }).join('L')+'Z';
}

 
const f=n=>Math.round(n*100)/100;
const high=(k,t)=>{ const r=1-t; return r*r*(k[0]*r+3*k[1]*t)+t*t*(3*k[2]*r+k[3]*t); };
const steep=(k,t)=>3*((k[1]-k[0])*(1-t)*(1-t)+2*(k[2]-k[1])*t*(1-t)+(k[3]-k[2])*t*t);
const part=(k,p,q)=>{ const d=(q-p)/3, a=high(k,p), b=high(k,q); return [a,a+steep(k,p)*d,b-steep(k,q)*d,b]; };

 
 
function layout({cords,cols,start},{w,h,pen,ball,end,wide}) {
  const map=joints(cords,cols), pad=Math.max(end/2,ball)+.5, lead=Math.round(ball*.7), x0=ball+.5+lead, u=(w-end-pen-lead-x0)/cols.length;
  const count=[cords,...map.map(m=>m.right.length)], red=count.map(()=>new Set());
  if (wide) for (const s of follow(map,start).way) { const c=s.right ? s.c : s.c+1, d=s.right ? s.c+1 : s.c; red[c].add(s.i); if (s.turn===undefined) red[d].add(s.to); else red[c].add(s.turn); }
   
  const wish=count.map((n,c)=>Array.from({length:n-1},(_,i)=>
    red[c].has(i)&&red[c].has(i+1) ? 2.6 : map[c-1]?.right[i].turn===i+1 || map[c]?.left[i].turn===i+1 ? 1.35 : 1));
  const total=wish.map(v=>v.reduce((a,b)=>a+b,0)), least=(h-2*pad)/Math.max(...total)*.88;
   
   
  const heights=wish.map((v,c)=>{ let y=pad; return [pad,...v.map(n=>y+=n/total[c]*(h-2*pad))]; });
  for (let pass=0;pass<12;pass++) for (let c=1;c<cols.length;c++) {
    const v=heights[c], n=v.length, gap=i=>wish[c][i]*least, down=[], up=[];
    for (let i=0;i<n;i++) {
      const a=map[c-1].right[i].to, b=map[c].left[i].to;
      v[i]=v[i]*.4+.3*((a===undefined ? v[i] : heights[c-1][a])+(b===undefined ? v[i] : heights[c+1][b]));
    }
     
    let roof=pad, floor=h-pad;
    for (let i=0;i<n;i++) { down[i]=Math.max(v[i],i ? down[i-1]+gap(i-1) : pad); up[n-1-i]=Math.min(v[n-1-i],i ? up[n-i]-gap(n-1-i) : h-pad); }
    for (let i=0;i<n;i++) {
      up[i]=Math.max(up[i],roof); roof+=gap(i);
      down[n-1-i]=Math.min(down[n-1-i],floor); floor-=gap(n-2-i);
    }
    for (let i=0;i<n;i++) v[i]=(down[i]+up[i])/2;
  }
  const x=c=>x0+c*u, y=(c,i)=>heights[c][i];
   
  const lean=(c,i)=>{
    const a=c>0 ? map[c-1].right[i].to : undefined, b=c<cols.length ? map[c].left[i].to : undefined;
    return a===undefined||b===undefined ? 0 : (y(c+1,b)-y(c-1,a))/2;
  };
  const curve=(c,i,to)=>{ const a=y(c,i), b=y(c+1,to); return [a,a+lean(c,i)/3,b-lean(c+1,to)/3,b]; };
   
  const meet=(c,i)=>{
    const side=map[c].left, k=curve(c,i,side[i].to), o=curve(c,side[i].mate,side[side[i].mate].to), sign=Math.sign(k[0]-o[0]);
    let a=0, b=1;
    for (let n=0;n<16;n++) { const t=(a+b)/2; if ((high(k,t)-high(o,t))*sign>0) a=t; else b=t; }
    const m=steep(k,a)/u, n=steep(o,a)/u;
    return {t:a,m,sine:Math.abs(m-n)/Math.hypot(1,m)/Math.hypot(1,n)};
  };
   
  const reach=(c,i,j)=>Math.min(Math.abs(y(c,i)-y(c,j))*.72,u*.92);
  return {map,x,y,u,lead,curve,meet,reach};
}
const SIZES=[
  {w:350,h:200,ball:9,pen:6.5,gap:4,small:6,end:30},{w:350,h:200,ball:9,pen:6,gap:3.7,small:5.5,end:27},
  {w:350,h:200,ball:9,pen:5.4,gap:3,small:5,end:25},{w:350,h:200,ball:9,pen:4.8,gap:2.8,small:4.5,end:23}
];
const HALF=[-3,-2,-1,0,1,2,3].map(q=>[Math.cos(q*Math.PI/6),Math.sin(q*Math.PI/6)]);
 
function tidy(data,size) {
  const {map,x,y,u,curve,meet,reach}=layout(data,size), free=size.pen*1.5+4, spots=[];
  for (let c=0;c<map.length;c++) {
    const {left,right}=map[c], lines=left.flatMap((j,i)=>j.to===undefined ? [] : [{i,j,k:curve(c,i,j.to)}]);
    for (const {i,j,k} of lines) if (j.mate>i) {
      const {t,sine}=meet(c,i), p=[x(c)+t*u,high(k,t)];
      if (sine<.76 || spots.some(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<size.pen+18)) return false;
      spots.push(p);
    }
    for (let n=1;n<lines.length;n++) {
      const a=lines[n-1], b=lines[n];
      if (a.j.mate!==b.i) for (const t of [.25,.5,.75]) if (Math.abs(high(a.k,t)-high(b.k,t))<free*Math.hypot(1,Math.min(Math.abs(steep(a.k,t)),Math.abs(steep(b.k,t)))/u)) return false;
    }
    for (const [side,at,way] of [[left,c,1],[right,c+1,-1]]) for (let i=0;i<side.length;i++) {
      const other=side[i].turn;
      if (!(other>i)) continue;
       
      const r=(y(at,other)-y(at,i))/2, mid=y(at,i)+r, d=reach(at,i,other);
      for (const {k} of lines) for (let t=0;t<=1;t+=.1) {
        const py=high(k,t), px=x(c)+t*u;
        if (Math.abs(py-mid)<r+free) for (const [cos,sin] of HALF) if (Math.hypot(x(at)+way*d*cos-px,mid+r*sin-py)<free) return false;
      }
    }
  }
  return true;
}

const GRAY='#aaa188';
 
function tangle(data,A,size) {
  const {w,h,pen,gap,ball,small,end,shown}=size, {cords,cols,start,ends}=data, {map,x,y,u,lead,curve,meet,reach}=layout(data,size), x0=x(0);
  const path=(first,cut)=>{
    const straight=(X,Y)=>`C${f(X-lead*2/3)} ${Y} ${f(X-lead/3)} ${Y} ${f(X)} ${Y}`, from=f(y(0,first));
    let d='M'+f(x0-lead)+' '+from+straight(x0,from);
    for (const s of follow(map,first).way) {
      const c=s.right ? s.c : s.c+1;
      if (s.turn!==undefined) {
        const X=x(c)+(s.right ? 4 : -4)/3*reach(c,s.i,s.turn);
        d+=`C${f(X)} ${f(y(c,s.i))} ${f(X)} ${f(y(c,s.turn))} ${f(x(c))} ${f(y(c,s.turn))}`;
        continue;
      }
      const [i,to]=s.right ? [s.i,s.to] : [s.to,s.i], k=curve(s.c,i,to);
      const piece=(p,q)=>{
        const v=part(k,p,q), X=n=>f(x(s.c)+u*(p+(q-p)*n/3));
        if (!s.right) return {at:X(3)+' '+f(v[3]),go:`C${X(2)} ${f(v[2])} ${X(1)} ${f(v[1])} ${X(0)} ${f(v[0])}`};
        return {at:X(0)+' '+f(v[0]),go:`C${X(1)} ${f(v[1])} ${X(2)} ${f(v[2])} ${X(3)} ${f(v[3])}`};
      };
      if (s.mate===undefined || !cut(s)) { d+=piece(0,1).go; continue; }
      const {t,m,sine}=meet(s.c,i);
      const half=(pen/2+gap)/sine/u/Math.hypot(1,m), [p,q]=s.right ? [piece(0,t-half),piece(t+half,1)] : [piece(t+half,1),piece(0,t-half)];
      d+=p.go+'M'+q.at+q.go;
    }
    return d+straight(x(cols.length)+lead,f(y(cols.length,follow(map,first).end)));
  };
  const draw=(d,c,wide)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${wide}" stroke-linejoin="round"/>`;
  const all=Array.from({length:cords},(_,i)=>i), under=s=>!s.top;
  let art;
  if (shown===undefined) art=all.map(i=>draw(path(i,under),A.teal,pen)).join('');
  else {
     
    const own=new Set(follow(map,start).way.filter(s=>s.mate!==undefined).map(s=>s.c+' '+(s.right ? s.i : s.to)));
    const self=s=>under(s) && own.has(s.c+' '+map[s.c].left[s.right ? s.i : s.to].mate);
    art=all.filter(i=>i!==start).map(i=>draw(path(i,()=>false),GRAY,1.8)).join('')+draw(path(start,self),A.red,pen);
  }
  art+=all.map(i=>i===start ? '' : A.dot(f(x0-lead),f(y(0,i)),small,shown===undefined ? A.teal : GRAY)).join('')+A.dot(f(x0-lead),f(y(0,start)),ball,A.red);
  return A.svg(w,h,art+ends.map((e,i)=>shown!==undefined&&e!==shown ? '' : `<g transform="translate(${w-end} ${f(y(cols.length,i)-end/2)}) scale(${end/100})">${SIGNS[e](A)}</g>`).join(''));
}

 
function sideBySide(map) {
  let row=[];
  for (const {left} of map) {
    const next=[];
    for (let i=0;i+1<left.length;i++) {
      const a=left[i], b=left[i+1];
      if (a.to===undefined||b.to!==a.to+1||a.mate!==undefined||b.mate!==undefined) continue;
      next[a.to]=(row[i]||0)+1;
      if (next[a.to]>2) return true;
    }
    row=next;
  }
  return false;
}

 
 
function draw(l,own,few,many,R) {
  const cols=build(l,R);
  if (!cols) return null;
  const map=joints(l.cords,cols), all=R.list(l.cords,i=>i), ways=all.map(i=>follow(map,i)), sum=ways.reduce((n,v)=>n+v.met,0)/2;
  if (sum<l.all[0]||sum>l.all[1]||ways.some(v=>v.met<2)) return null;
  const back=v=>v.way.some(s=>s.turn!==undefined);
  const good=all.filter(i=>ways[i].met>=few&&ways[i].met<=many&&back(ways[i])===own);
  if (!good.length || sideBySide(map)) return null;
  const start=R.pick(good), goal=ways[start].end, ends=R.shuffle([0,1,2,3,4,5,6]).slice(0,l.cords);
   
  const slips=R.list(ways[start].met,n=>follow(map,start,n).end).filter(e=>e!==null);
  const wrong=[...new Set([...R.shuffle(slips),...R.shuffle(all)])].filter(e=>e!==goal);
  if (R.rand(100)>=l.far[Math.abs(goal-start)] || goal+start===l.cords-1 && R.rand(100)>=l.flip) return null;
  const data={cords:l.cords,cols,start,ends};
  if (!tidy(data,SIZES[l.cords-4])) return null;
  return {data,answer:ends[goal],wrong:wrong.map(e=>ends[e]),why:own ? 'back' : 'along'};
}

export default {
  id:'crossings', family:'eyes', levels:[0,1],
  make(level,R) {
    const l=LEVELS[Math.min(level,1)], own=!!l.loop && R.rand(4)>0, [few,many]=l.loop&&!own ? l.other : l.red;
    for (let n=0;n<120;n++) { const q=draw(l,own,few,many,R); if (q) return q; }
    return null;
  },
  accepts:(data,a)=>data.ends[follow(joints(data.cords,data.cols),data.start).end]===a,
  clue:(data,A)=>tangle(data,A,SIZES[data.cords-4]),
  card:(data,a,A)=>SIGNS[a](A),
   
  solution:(data,a,A)=>tangle(data,A,{w:data.cords<6 ? 240 : 340,h:66,pen:3.4,gap:1.8,ball:6,small:2.6,end:19,wide:true,shown:a}),
   
  thumb:A=>{
    const go=(k,p,q)=>{ const v=part(k,p,q), X=n=>f(16+74*(p+(q-p)*n/3)); return `M${X(0)} ${f(v[0])}C${X(1)} ${f(v[1])} ${X(2)} ${f(v[2])} ${X(3)} ${f(v[3])}`; };
    const a=[24,24,76,76], b=[76,76,24,24];
    return [go(a,0,.39)+go(a,.61,1),go(b,0,1)].map(d=>`<path d="${d}" fill="none" stroke="${A.teal}" stroke-width="11"/>`).join('')+A.dot(17,76,9,A.teal)+A.dot(17,24,13,A.red);
  }
};
