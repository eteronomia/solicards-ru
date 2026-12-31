 
 
const tidy=s=>[...s].sort().join(''), count=(h,f)=>[...h].filter(c=>c===f).length, times=(h,k)=>tidy(h.repeat(k));
const weigh=(h,w)=>[...h].reduce((n,f)=>n+w[f],0);
 
function without(h,part) {
  const left=[...h];
  for (const f of part) { const i=left.indexOf(f); if (i<0) return null; left.splice(i,1); }
  return left.join('');
}
const common=([a,b])=>[...'01234'].map(f=>f.repeat(Math.min(count(a,f),count(b,f)))).join('');
const clean=f=>{ const c=common(f); return f.map(h=>without(h,c)); };
 
 
let asked='', found=[];
function weights({facts}) {
  if (asked===facts.join()) return found;
  asked=facts.join(); found=[];
   
  const used=[], w={}, waiting=facts.map(f=>[...new Set(f.join(''))]), fresh=f=>f.filter(c=>!used.includes(c));
  while (waiting.length) { waiting.sort((a,b)=>fresh(a).length-fresh(b).length); used.push(...fresh(waiting.shift())); }
  const sums=facts.map(([a,b])=>used.map(f=>count(a,f)-count(b,f)));
   
  const rule=used.map((_,i)=>sums.findIndex(s=>s[i] && s.slice(i+1).every(n=>n===0)));
  const go=(i,now)=>{
    if (i===used.length) { if (now.every(n=>n===0)) found.push({...w}); return; }
    const k=rule[i], only=k<0 ? 0 : -now[k]/sums[k][i];
    if (k>=0 && !(only>=1 && only<=12 && Number.isInteger(only))) return;
    for (let n=only||1;n<=(only||12);n++) { w[used[i]]=n; go(i+1,now.map((s,j)=>s+n*sums[j][i])); }
  };
  go(0,sums.map(()=>0));
  return found;
}
 
 
 
function path({facts,load},goal) {
  const rules=facts.map(clean).flatMap(([a,b])=>[[a,b],[b,a]]), known={[load]:{steps:0,figures:0}}, line=[load];
  for (const heap of line) {
    const {steps,figures}=known[heap];
    if (heap===goal) { const way=[]; for (let h=heap;h;h=known[h].from) way.unshift(h); return way; }
    for (const [out,into] of rules) for (let k=1,rest=without(heap,out);rest!==null;k++,rest=without(rest,out)) {
      const next=tidy(rest+into.repeat(k)), all=figures+next.length, was=known[next];
      if (next.length>6) break;
      if (!was) line.push(next);
      if (!was || was.steps===steps+1 && was.figures>all) known[next]={from:heap,steps:steps+1,figures:all};
    }
  }
  return null;
}
 
const pack=h=>[...h].reduce((n,f)=>n+(1<<4*f),0), unpack=n=>'0'.repeat(n&15)+'1'.repeat(n>>4&15)+'2'.repeat(n>>8&15)+'3'.repeat(n>>12);
const size=n=>(n&15)+(n>>4&15)+(n>>8&15)+(n>>12), holds=(n,part)=>((n|0x8888)-part&0x8888)===0x8888, kinds=n=>(n|n>>1|n>>2)&0x1111;
 
const heaps=n=>{ const out=[]; const go=(h,f)=>{ if (h) out.push(h); if (h.length<3) for (let i=f;i<n;i++) go(h+i,i); }; go('',0); return out; };
const all=heaps(3);

 
 
const simple=[,[],[],[],[]];
for (const side of ['x','xx','xxx','xxxx','xz','xxz','xxzz']) for (let b=1;b<5;b++) {
  if (side.length===b && !side.includes('z')) continue;
   
  for (let k=1;k*side.length<5;k++) for (let e=k===1 ? 1 : 0;k*side.length+e<5 && k*b+e<5;e++) simple[k*b+e].push([side,b,side.repeat(k)+'y'.repeat(e),'swap']);
   
  const half={xx:'x',xxxx:'xx',xxzz:'xz'}[side];
  if (half && b%2===0) simple[b/2].push([side,b,half,'half']);
}
function easy(R) {
   
  const looks=R.shuffle(['0','1','2','3']), name=h=>tidy([...h].map(f=>looks['xyz'.indexOf(f)]).join(''));
  const goal=R.pick([1,2,2,3,3,4,4]), [side,b,load,why]=R.pick(simple[goal]), fact=[name(side),name('y'.repeat(b))];
  const [answer,...wrong]=[goal,...R.shuffle([1,2,3,4].filter(n=>n!==goal))].map(n=>name('y'.repeat(n)));
  return {data:{facts:[R.coin()?fact:fact.reverse()],load:name(load)},answer,wrong,why};
}

 
const known={};
function balances(w) {
  if (known[w]) return known[w];
  const by={}, plain=[];
  for (const h of all) (((o$,k$,v$)=>o$[k$] ?? (o$[k$]=v$()))(by,weigh(h,w),()=>([]))).push(h);
  for (const g of Object.values(by)) for (let i=0;i<g.length;i++) for (let j=0;j<i;j++) {
    const f=[g[i],g[j]];
    if (!common(f)) plain.push({pans:f,rule:f.map(pack),wide:Math.min(...f.map(h=>h.length))>1});
  }
  return known[w]=plain;
}
function medium(R,want) {
   
  const n=3, w=[1,2,3,4,5,6,7,8,9], chosen=[];
  while (w.length>n) w.splice(R.rand(w.length),1);
  const plain=balances(w);
  if (plain.length<n-1) return null;
   
  let wide=R.coin() ? 1 : 0;
  for (let t=0;chosen.length<n-1;t++) {
    if (t>9) return null;
    const f=R.pick(plain);
    if (chosen.includes(f) || f.wide && !wide) continue;
    if (f.wide) wide=0;
    chosen.push(f);
  }
   
  for (let t=0;t<40;t++) {
    const f=R.rand(n), g=want.kinds===2 ? (f+1+R.rand(n-1))%n : f, more=want.count ? R.rand(Math.min(want.size,3)) : 0;
    const many=1+R.rand(want.size-1||1), full=(many<<4*f)+(want.size-many<<4*g), heap=full-(more<<4*f), turn=R.rand(n-1);
    let now=heap, steps=0;
    for (;steps<n-1;steps++) {
      const {rule}=chosen[(turn+steps)%(n-1)], side=R.rand(2), out=rule[side], into=rule[1-side];
      let k=0;
      while (holds(now,out)) { now-=out; k++; }
       
      if (!k || size(now)+size(into)*k+more>6) break;
      now+=into*k;
    }
     
     
    if (steps<n-1 || size(now)+more>3 || kinds(now)&kinds(heap)) continue;
    const load=unpack(now+(more<<4*f)), goal=unpack(full), facts=chosen.map(f=>f.pans);
    if (facts.flat().includes(load)) continue;
    let of=goal[0];
    if (!want.count) {
       
      const others=['0','1','2'].filter(f=>!load.includes(f) && !goal.includes(f)), two=want.kinds===2 ? [...new Set(goal)] : others.length ? [goal[0],R.pick(others)] : null;
      if (!two) continue;
      of=two.join('');
    }
    const q=dress({facts,load,goal,of},R), fits=weights(q.data), one=fits[0], used=Object.keys(one||{});
     
    if (used.length<n || new Set(Object.values(one)).size<n || fits.some(v=>used.some(f=>v[f]*one[used[0]]!==one[f]*v[used[0]]))) return null;
    return q;
  }
  return null;
}
 
 
function dress({facts,load,goal,of},R) {
  const looks=R.shuffle([...(facts.length>3 ? '01234' : '0123')]), name=h=>tidy([...h].map(f=>looks[f]).join(''));
  const options=of.length<2 ? [1,2,3,4].map(k=>of.repeat(k)) : Array.from({length:goal.length+1},(_,k)=>tidy(of[0].repeat(k)+of[1].repeat(goal.length-k)));
  const data={facts:R.shuffle(facts.map(f=>R.coin()?f:[f[1],f[0]])).map(f=>f.map(name)),load:name(load)};
  return {data,answer:name(goal),wrong:R.shuffle(options.filter(h=>h!==goal)).slice(0,3).map(name),why:facts.some(common) ? 'off' : 'chain'};
}

 
 
 
 
const plans=[
  ('001=3 01=2 111=23 112 33 3|001=3 011=22 02=11 013 222 2|011=2 02=111 02=3 003 1111 1|000=2 011=3 03=111 23 1111 1|011=2 022=13 02=111 133 2222 2|'
    +'01=2 113=122 11=3 023 1111 1|013=122 01=2 02=11 23 1111 1|000=11 001=02 03=112 033 2222 2|000=2 002=11 003=012 033 1111 1|'
    +'001=12 003=112 02=3 113 222 2|002=03 011=22 022=111 033 1111 1|003=11 02=3 13=22 223 1111 01|001=2 012=3 111=3 113 222 02|'
    +'000=2 03=11 112=33 223 1111 01|000=3 011=22 02=11 113 222 02|001=22 01=3 111=23 113 222 02|001=2 012=3 03=112 13 022 02|'
    +'001=2 022=33 113=22 333 1222 12|011=23 03=12 13=22 133 0022 02|03=12 111=22 112=33 333 0222 02|011=3 02=111 03=12 333 1222 12|'
    +'003=112 011=2 12=3 133 0222 02|002=11 022=111 12=3 112 0003 03|002=11 012=3 022=111 003 112 12|002=011 011=3 22=3 003 222 12|'
    +'003=111 03=22 122=23 222 1111 01|000=12 002=111 003=012 033 1111 12|022=33 03=11 113=122 223 1111 01|000=1 003=22 033=123 113 222 02|'
    +'001=3 013=122 11=3 022 111 13|002=3 003=11 013=23 333 2222 12|000=12 001=22 003=012 033 222 12|000=3 001=03 003=22 113 0022 02|'
    +'002=111 003=022 03=111 222 0003 03|002=03 003=111 03=22 222 0111 01|022=23 11=2 122=33 222 0033 03|002=111 112=3 222=23 003 122 12|'
    +'003=112 013=022 11=2 113 0022 02|002=3 022=13 112=23 033 1112 12|003=22 022=23 122=33 133 0222 02|022=3 03=122 111=12 222 0003 03|'
    +'002=3 003=23 03=112 113 0222 02|00=1 012=13 022=113 33 1112 12|002=13 03=11 113=122 222 0111 01|000=22 002=011 011=23 222 113 13|'
    +'000=01 03=22 112=3 222 1113 13|000=1 012=13 113=22 33 1112 12|013=23 023=111 111=33 333 1122 12').split('|'),
  ('12=003 23=14 24=013 34=111 344 1222 12|14=003 233=044 33=124 4=012 244 1133 13|14=033 223=014 233=114 3=001 144 3333 23|'
    +'114=023 14=003 33=024 3=011 144 233 23|113=022 12=03 24=133 4=112 044 1333 13|13=004 22=013 2=001 44=123 144 233 23|'
    +'24=113 2=01 33=014 3=002 034 1222 12|13=004 14=022 22=004 23=14 224 1113 13|223=114 23=04 33=014 4=112 144 0333 03|'
    +'223=134 23=014 44=113 4=002 344 1222 12|113=024 233=224 2=001 33=112 334 1222 12|123=004 22=003 334=044 33=122 034 2222 12|'
    +'113=022 124=034 34=222 4=002 144 2223 23|112=033 12=004 233=224 3=001 334 1222 12|111=023 122=034 22=13 34=023 444 2222 23|'
    +'02=001 12=003 233=044 4=011 134 2222 02|12=003 133=024 34=133 34=222 144 2223 23|111=022 114=034 24=113 4=002 044 1133 13|'
    +'011=002 14=003 33=024 4=011 044 233 23|011=002 23=111 24=033 33=022 244 3333 13|033=014 111=002 14=023 24=133 144 2233 23|'
    +'111=003 222=14 223=033 4=003 044 2223 23|113=033 122=033 23=111 4=013 044 2333 23|111=023 13=012 13=04 22=04 224 0333 03|'
    +'04=022 22=011 24=113 333=044 444 3333 13|22=011 33=004 34=014 44=223 144 0333 03|113=004 23=014 34=024 44=223 444 3333 23|'
    +'222=033 224=134 22=011 4=001 144 2223 23|111=03 114=024 122=003 24=013 244 1133 13|02=001 113=044 33=014 44=112 444 2222 23|'
    +'112=004 124=034 3=11 44=033 444 2223 23|011=002 111=04 22=004 3=002 044 133 13|123=034 13=004 14=022 24=033 044 1113 13|'
    +'123=034 12=003 2=01 33=014 334 2222 12|111=024 23=013 33=014 34=111 344 1222 12|222=003 22=011 234=144 4=012 044 233 23|'
    +'111=022 114=034 22=003 4=001 44 223 23|133=124 13=004 22=04 33=122 044 1113 13|24=033 24=122 33=14 3=001 144 2223 23|'
    +'14=123 33=022 4=012 4=111 224 0333 03|111=04 11=03 12=011 133=024 044 2223 23|022=013 122=033 14=022 223=114 144 2222 23|'
    +'14=113 222=114 22=013 23=004 034 1122 12|111=003 124=034 14=023 23=111 144 2333 23|112=004 24=123 333=124 4=012 144 2333 23|'
    +'122=033 14=022 34=024 44=223 244 1333 13|112=03 224=033 234=144 4=112 044 233 23|112=04 123=024 124=033 2=111 134 0222 02').split('|')
];
function deep(level,R) {
  const facts=R.pick(plans[level-2]).split(' '), [load,goal,of]=facts.splice(-3);
  return dress({facts:facts.map(f=>f.split('=')),load,goal,of},R);
}

export default {
  id:'scales', family:'machines',
  make(level,R) {
    if (!level) return easy(R);
    if (level>1) return deep(level,R);
     
    const want=R.pick([...[1,2,3,4].map(size=>({kinds:1,size,count:true})),...[3,4].flatMap(size=>[1,1,2,2].map(kinds=>({kinds,size})))]);
    for (let i=0;i<400;i++) { const q=medium(R,want); if (q) return q; }
    return null;
  },
   
  accepts(data,a) { return weights(data).some(w=>weigh(a,w)===weigh(data.load,w)); },
  clue({facts,load}, A) {
    const rows=[...facts,[load,'?']], u=Math.max(...rows.flat().map(h=>h.length))>3 ? 18.5 : 23, flat=rows.length>4 ? 5 : 0, h=H-3*flat, air=flat ? 9 : 14;
    const pictures=rows.map(([a,b])=>scales(A,a,b,u,flat));
    if (rows.length===2) return A.svg(W,2*H+12,pictures.map((p,i)=>A.at(0,i*(H+12),1,p)).join(''));
    const last=rows.length-1;
    return A.svg(2*W+GAP,Math.ceil(rows.length/2)*(h+air)-air,pictures.map((p,i)=>A.at(i===last && i%2===0 ? (W+GAP)/2 : i%2*(W+GAP),(i>>1)*(h+air),1,p)).join(''));
  },
  card(data,a,A) { return heap(A,a,37); },
  solution(data,answer,A) {
    const tile=(h,fresh='',off='')=>A.tile(heap(A,h,h.length>4 ? 25 : 34,fresh,off));
    const rows=[], cut=f=>{ const c=common(f); return A.row(f.map(h=>tile(h,'',c)),['=']); };
    const way=path(data,answer);
     
    if (!way) return A.row([data.load,answer].map(h=>tile(times(h,data.facts[0].join('').length/(data.load+answer).length),'',h)),['=']);
    for (const f of data.facts) if (common(f)) rows.push(cut(f));
    const tiles=way.map((h,i)=>tile(h,i ? without(h,common([h,way[i-1]])) : ''));
    if (data.facts.length<2) {
      const f=data.facts[0], [l,r]=count(f[0],answer[0]) ? [f[1],f[0]] : f;
      rows.push(A.row([tile(l),tile(r),...tiles],['=','→','=']));
    }
     
    else for (let i=0;i<tiles.length;i+=5) rows.push(chain(A,tiles.slice(i,i+5),i>0,tiles.length>5));
     
    return rows.map((r,i)=>r.replace(/viewBox="0 0 (\d+) 100"/,i ? 'viewBox="0 -10 $1 112"' : 'viewBox="0 0 $1 102"')).join('');
  },
  thumb(A) {
    return `<path d="M50 60V82M23 60H77M23 60V50M77 60V50" fill="none" stroke="${A.ink}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`
      +`<path d="M30 88Q30 80 38 80H62Q70 80 70 88Z" fill="${A.ink}"/>`+[23,77].map(x=>pan(A,x,46,20)).join('')
      +piece(A,'2',23,28.5,32)+piece(A,'0',77,29.5,32);
  }
};

 
const W=176, H=74, GAP=20, FLOOR=31;
function piece(A,f,x,y,u) {
  const r=u/2;
  if (f==='0') return `<rect x="${x-r*.88}" y="${y-r*.88}" width="${u*.88}" height="${u*.88}" rx="${u*.06}" fill="${A.teal}"/>`;
  if (f==='1') return `<circle cx="${x}" cy="${y}" r="${u*.35}" fill="none" stroke="${A.ink}" stroke-width="${u*.22}"/>`;
  if (f==='2') return A.dot(x,y,u*.46,A.red);
  if (f==='4') return `<path d="M${Array.from({length:10},(_,i)=>{ const a=(i*36-90)*Math.PI/180, l=u*(i%2 ? .23 : .5); return +(x+l*Math.cos(a)).toFixed(2)+' '+ +(y+u*.04+l*Math.sin(a)).toFixed(2); }).join('L')}Z" fill="${A.teal}" stroke="${A.teal}" stroke-width="${u*.07}" stroke-linejoin="round"/>`;
  return `<path d="M${x} ${y-r*.86}L${x+r*.94} ${y+r*.8}H${x-r*.94}Z" fill="${A.gold}" stroke="${A.gold}" stroke-width="${u*.07}" stroke-linejoin="round"/>`;
}
const pan=(A,x,y,r)=>`<path d="M${x-r} ${y}H${x+r}Q${x+r-3} ${y+7} ${x+r-12} ${y+7}H${x-r+12}Q${x-r+3} ${y+7} ${x-r} ${y}Z" fill="${A.ink}" stroke="${A.ink}" stroke-width="2" stroke-linejoin="round"/>`;
 
function scales(A,left,right,u,flat) {
  const x=[43,W-43], step=u+1.5, floor=FLOOR-flat, beam=50-2*flat, foot=H-1-3*flat, top=Math.max(1,floor-31), box=floor-2-top;
  const on=(h,i)=>h==='?' ? A.box(x[i]-15,top,30,box,'#f8eaca',5,A.gold)+A.text('?',x[i],top+box/2+7.5,22,A.red)
    : [...h].map((f,j)=>piece(A,f,x[i]+(j-(h.length-1)/2)*step,floor-1.5-u*.46,u)).join('');
  return `<path d="M${x[0]} ${floor+6}V${beam}H${x[1]}V${floor+6}M${W/2} ${beam}V${foot-5}" fill="none" stroke="${A.ink}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`
    +A.dot(W/2,beam,5,A.ink)+`<path d="M${W/2-22} ${foot}Q${W/2-22} ${foot-7} ${W/2-14} ${foot-7}H${W/2+14}Q${W/2+22} ${foot-7} ${W/2+22} ${foot}Z" fill="${A.ink}"/>`
    +x.map(v=>pan(A,v,floor,40)).join('')+on(left,0)+on(right,1);
}
 
 
function chain(A,tiles,next,long) {
  const gap=tiles.length>3 || long ? 36 : 54, start=long ? gap : 0;
  return A.svg(long ? 5*(100+gap) : tiles.length*(100+gap)-gap,100,tiles.map((t,i)=>(i || next ? A.sign('=',start+i*(100+gap)-gap/2) : '')+A.at(start+i*(100+gap),0,1,t)).join(''));
}
 
function heap(A,h,u,fresh='',off='') {
  const n=h.length, rows=[[],[1],[2],[1,2],[2,2],[2,3],[3,3]][n], step=u+(n>4 ? 5 : 8);
  const new_=[...fresh], gone=[...off]; let i=0;
  return rows.map((m,r)=>Array.from({length:m},(_,c)=>{
    const f=h[i++], x=50+(c-(m-1)/2)*step, y=50+(r-(rows.length-1)/2)*step;
    const mark=l=>{ const j=l.indexOf(f); if (j<0) return false; l.splice(j,1); return true; };
    const k=step/2;
    const cross=mark(gone), art=piece(A,f,x,y,u);
    return (mark(new_) ? `<rect x="${x-k-.5}" y="${y-k-.5}" width="${step+1}" height="${step+1}" fill="#f5dc9d"/>` : '')
      +(cross ? `<g opacity=".38">${art}</g><path d="M${x-k+2} ${y+k-2}L${x+k-2} ${y-k+2}" stroke="${A.red}" stroke-width="5" stroke-linecap="round"/>` : art);
  }).join('')).join('');
}
