 
 
 
const mod=n=>((n-1)%10+10)%10+1;
const row=(g,i)=>[0,1,2].map(j=>g[i*3+j]), column=(g,i)=>[0,1,2].map(j=>g[j*3+i]);
const lines=g=>[[0,1,2].map(i=>row(g,i)),[0,1,2].map(i=>column(g,i))];
 
const step=(a,b)=>{ const d=(b-a+10)%10; return d>5 ? d-10 : d; };

 
const allowed=(whole,gap,h)=>{
  const out=new Set(), others=[0,1,2].filter(i=>i!==h), all=[1,2,3,4,5,6,7,8,9,10];
  const eq=(a,b)=>(a-b)%10===0;
  const say=fits=>{ if (whole.every(l=>fits(l,whole[0]))) for (const v of all) {
    const l=gap.slice(); l[h]=v; if (fits(l,whole[0])) out.add(v);
  } };
  say(([x,y,z])=>eq(y-x,z-y));                                      
  say(([x,y,z])=>eq(x+y,z)); say(([x,y,z])=>eq(y+z,x)); say(([x,y,z])=>eq(x+z,y));
  say(([x,y,z])=>z===Math.abs(x-y)); say(([x,y,z])=>x===Math.abs(y-z)); say(([x,y,z])=>y===Math.abs(x-z));
  say(([x,y,z])=>x*y===z); say(([x,y,z])=>y*z===x);
   
  for (const [a,b,c] of [[1,1,1],[1,1,-1],[1,-1,1],[1,-1,-1],[-1,2,-1]]) say((l,o)=>eq(a*l[0]+b*l[1]+c*l[2],a*o[0]+b*o[1]+c*o[2]));
  for (const i of others) {
    say((l,o)=>eq(l[h]-l[i],o[h]-o[i]));                            
    say((l,o)=>eq(l[h]+l[i],o[h]+o[i]));                            
    say(l=>l[h]===2*l[i]); say(l=>l[i]===2*l[h]);
  }
  return out;
};
const suitsAllowed=(whole,gap)=>{
  const out=new Set(), seen=gap.filter(s=>s!==null);
  if (whole.every(l=>new Set(l).size===1) && seen[0]===seen[1]) out.add(seen[0]);
  const set=l=>[...l].sort().join();
  if (whole.every(l=>new Set(l).size===3) && set(whole[0])===set(whole[1])) for (const s of whole[0]) if (!seen.includes(s)) out.add(s);
  return out;
};
 
 
 
const AMOUNTS=[[1,1,-1],[1,-1,1],[1,-1,-1],[-1,2,-1],[1,1,1],[1,1,0],[1,0,1],[0,1,1],[1,-1,0],[1,0,-1],[0,1,-1]].map(q=>l=>q[0]*l[0]+q[1]*l[1]+q[2]*l[2]);
const LINES=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8]], TEN=[1,2,3,4,5,6,7,8,9,10];
 
function endings(cards) {
  const m=cards.map(c=>c ? c[0] : null), h=cards.indexOf(null), whole=l=>l.every(i=>m[i]!==null), at=l=>l.map(i=>m[i]);
  const rows=LINES.slice(0,3), columns=LINES.slice(3), openRow=at(rows.find(whole)), openColumn=at(columns.find(whole));
  const [r,c]=[rows,columns].map(g=>g.find(l=>l.includes(h))), [r1,c1]=[rows,columns].map(g=>g.find(l=>!l.includes(h) && !whole(l)));
  const p=r1.find(i=>c.includes(i)), q=c1.find(i=>r.includes(i)), ends=new Set(), near=new Set();
  const fits=(l,f,k,known)=>TEN.filter(v=>f(l.map(i=>i in known ? known[i] : m[i]??v))===k);
  AMOUNTS.forEach((f,i)=>AMOUNTS.forEach((g,j)=>{
    const k=f(openRow), n=g(openColumn);
    if (!(i===j && k===n || i<4 && j<4 && !k && !n)) return;
    const down=fits(r1,f,k,{}).flatMap(v=>fits(c,g,n,{[p]:v})), along=fits(c1,g,n,{}).flatMap(v=>fits(r,f,k,{[q]:v}));
    for (const v of [...down,...along]) near.add(v);
    for (const v of down) if (along.includes(v)) ends.add(v);
  }));
   
  const suit=cards.map(c=>c ? c[1] : null), three=[...new Set(suit.filter(s=>s!==null))], suits=new Set();
  for (const s of three) for (const a of three) for (const b of three) {
    const full=suit.slice(); full[h]=s; full[p]=a; full[q]=b;
    if (three.length===3 && LINES.every(l=>new Set(l.map(i=>full[i])).size===3)) suits.add(s);
  }
  return {ends,near,suits,p,q};
}
 
function possible({cards}) {
  if (cards.includes(0)) { const {near,suits}=endings(cards); return {values:near,suits}; }
  const n=cards.length, h=cards.indexOf(null), values=new Set(), suits=new Set();
  if (n<9) {
     
    for (const k of [1,2]) for (let v=1;v<11;v++) {
      const l=cards.map(c=>c ? c[0] : v); let told=false, fits=true;
      for (let i=2*k;i<n;i++) { fits&& (fits =(l[i]-2*l[i-k]+l[i-2*k])%10===0); told|| (told =h===i||h===i-k||h===i-2*k); }
      if (fits && told) values.add(v);
    }
     
    for (let k=1;k<5;k++) if (cards.every((c,i)=>!c || !cards[i-k] || c[1]===cards[i-k][1])) for (const c of [cards[h-k],cards[h+k]]) if (c) suits.add(c[1]);
    return {values,suits};
  }
  lines(cards).forEach((group,down)=>{
    const at=down ? h%3 : Math.floor(h/3), place=down ? Math.floor(h/3) : h%3;
    const pick=(l,i)=>l.map(c=>c && c[i]), whole=group.filter((_,i)=>i!==at);
    for (const v of allowed(whole.map(l=>pick(l,0)),pick(group[at],0),place)) values.add(v);
    for (const s of suitsAllowed(whole.map(l=>pick(l,1)),pick(group[at],1))) suits.add(s);
     
    const total=group.map(l=>l.reduce((n,c)=>n+(c ? c[0] : 0),0)), [a,b]=[0,1,2].filter(i=>i!==at);
    values.add((at===1 ? (total[a]+total[b])/2 : 2*total[at ? b : a]-total[at ? a : b])-total[at]);
  });
   
  const bySuit=[0,1,2,3].map(s=>cards.filter(c=>c && c[1]===s).map(c=>c[0])), full=bySuit.filter(l=>l.length===3), short=bySuit.findIndex(l=>l.length===2);
  if (full.length===2 && short>=0) {
    const sum=l=>l.reduce((n,v)=>n+v,0), l=bySuit[short], place=cards.slice(0,h).filter(c=>c[1]===short).length;
    if (sum(full[0])===sum(full[1])) values.add(sum(full[0])-sum(l));
    if (full.every(([x,y,z])=>(x+z-2*y)%10===0)) for (let v=1;v<11;v++) { const [x,y,z]=[...l.slice(0,place),v,...l.slice(place)]; if ((x+z-2*y)%10===0) values.add(v); }
  }
  return {values,suits};
}
 
const sums=cards=>lines(cards).some(group=>[([x,y,z])=>x+y===z,([x,y,z])=>x-y===z].some(fits=>group.every(l=>fits(l.map(c=>c[0])))));
 
const equal=cards=>['row','column'].find((_,i)=>lines(cards)[i].every(l=>step(l[0][0],l[1][0])===step(l[1][0],l[2][0])));

 
const W=70;
const suit=['M0-1C.27-1 .47-.8 .47-.55C.47-.43 .43-.32 .36-.24C.42-.27 .48-.28 .55-.28C.82-.28 1-.07 1 .18C1 .44 .8 .64 .54 .64C.35 .64 .19 .54 .1 .39C.12 .68 .2 .87 .4 1H-.4C-.2 .87-.12 .68-.1 .39C-.19 .54-.35 .64-.54 .64C-.8 .64-1 .44-1 .18C-1-.07-.82-.28-.55-.28C-.48-.28-.42-.27-.36-.24C-.43-.32-.47-.43-.47-.55C-.47-.8-.27-1 0-1Z',
  'M0-1.08C.2-.68 .5-.3 .8 0C.5 .3 .2 .68 0 1.08C-.2 .68-.5 .3-.8 0C-.5-.3-.2-.68 0-1.08Z',
  'M0 1C-.3 .6-1 .2-1-.4C-1-.75-.76-.96-.49-.96C-.26-.96-.08-.82 0-.6C.08-.82 .26-.96 .49-.96C.76-.96 1-.75 1-.4C1 .2 .3 .6 0 1Z',
  'M0-1C.28-.62 .95-.25 .95 .25C.95 .52 .76 .68 .53 .68C.34 .68 .19 .59 .1 .43C.12 .7 .2 .88 .4 1H-.4C-.2 .88-.12 .7-.1 .43C-.19 .59-.34 .68-.53 .68C-.76 .68-.95 .52-.95 .25C-.95-.25-.28-.62 0-1Z'];
 
const value=(A,v,c)=>v===10 ? A.text(1,W/2-12.5,45.5,46,c)+`<ellipse cx="${W/2+9}" cy="30" rx="9.6" ry="12.6" fill="none" stroke="${c}" stroke-width="6.4"/>` : A.text(v===1?'A':v,W/2,46,46,c);
const frame=(A,fill,line,w)=>`<rect x="2" y="2" width="${W-4}" height="96" rx="8" fill="${fill}" stroke="${line}" stroke-width="${w}"/>`;
 
const face=(A,[v,s],mark)=>{
  const c=s===1||s===2 ? A.red : A.ink;
  return (mark ? frame(A,mark===1 ? '#fff1cc' : '#e4eee4',mark===1 ? A.gold : A.teal,4) : frame(A,'#fffefb','#b3a482',2.5))
    +value(A,v,c)+`<path d="${suit[s]}" transform="translate(${W/2} 73) scale(16.5)" fill="${c}"/>`;
};
const gapCard=A=>frame(A,'#f8eaca',A.gold,3)+A.text('?',W/2,69,56,A.red);
 
const back=A=>frame(A,A.teal,A.teal,2.5)+`<path d="M11 11H59V89H11ZL59 89M11 37L43 89M11 63L27 89M27 11L59 63M43 11L59 37M59 11L11 89M59 37L27 89M59 63L43 89M43 11L11 63M27 11L11 37" fill="none" stroke="#a9c4b5" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>`;
const put=(A,c)=>c ? face(A,c) : c===0 ? back(A) : gapCard(A);
 
 
function chain(A,cards,marks,between,gap,line,found) {
  const y=50, signs={plus:x=>A.line(`M${x-11} ${y}H${x+11}M${x} ${y-11}V${y+11}`),minus:x=>A.line(`M${x-11} ${y}H${x+11}`),equals:x=>A.line(`M${x-11} ${y-6}H${x+11}M${x-11} ${y+6}H${x+11}`)};
  const from=line ? 96 : 0, wide=from+cards.length*(W+gap)-gap;
   
  const high=line ? 110 : 100;
  return A.svg(wide,high,A.at(0,(high-100)/2,1,(line ? Array.from({length:9},(_,i)=>
    `<rect x="${i%3*22}" y="${8+Math.floor(i/3)*29}" width="18" height="25" rx="3" fill="${!line.includes(i) ? '#ddd0b2' : found[i]===1 ? A.gold : found[i]===2 ? A.teal : '#8d7c58'}"/>`).join('') : '')
    +cards.map((c,i)=>{
      const x=from+i*(W+gap), b=between[i], m=x+W+gap/2;
      return A.at(x,0,1,face(A,c,marks[i]))+(b===undefined||i===cards.length-1 ? '' : signs[b] ? signs[b](m) : A.text(b,m,y+10,29,A.red));
    }).join('')));
}
const signed=d=>(d<0?'\u2212':'+')+Math.abs(d);

 
const ROWS=[[1,1],[1,2],[1,2],[1,-1],[1,-2],[2,1],[2,-1],[2,2],[2,-2]];
 
const SQUARES=[1,2,3,4,5,6,7].flatMap(a=>[1,2,3,4,5,6,7].flatMap(b=>[1,2,3,4,5,6,7].flatMap(c=>[1,2,3,4,5,6,7].map(d=>[a,b,c,d])))).filter(l=>l[0]+l[1]+l[2]+l[3]<11);
export default {
  id:'cards', family:'numbers',
   
  levels:[0,1,2],
  make(level,R) {
    level=Math.min(level,2);
     
    const far=n=>R.rand(n*997)%n;
    if (level===2) return this.hidden(R,[far(3),1+far(2),far(2),far(2)],far(3)>0,far(2),far(2));
    const kind=ROWS[far(ROWS.length)];
    for (let i=0;i<60;i++) { const q=this.draft(level,R,kind); if (q) return q; }
    return null;
  },
   
  draft(level,R,[turns,d]) {
    const suits=R.shuffle([0,1,2,3]);
    let cards, h, why, near;
    if (!level) {
      const a=R.between(1,10), plain=R.list(5,i=>a+i*d);
      if (plain.some(v=>v<1||v>10)) return null;
      cards=plain.map((v,i)=>[v,suits[i%turns]]);
       
      h=Math.abs(d)<2 ? 4 : R.pick([4,4,3,2,1,0]);
      why=(turns===1 ? 'same' : 'turns')+(d>0 ? '-up' : '-down');
      const v=cards[h][0];
      near={values:[h ? mod(v+d) : mod(v-d),v+1,v-1,v+2,v-2],suits:turns===1 ? suits.slice(1) : suits.slice(0,turns)};
    } else {
      const steps=R.shuffle([1,2,3]).map(s=>R.coin()?s:-s), plain=steps.map(d=>{ const a=R.between(1,10); return [a,a+d,a+2*d]; });
      if (plain.flat().some(v=>v<1||v>10)) return null;
      const order=[0,1,2].map(()=>R.shuffle(suits.slice(0,3)));
      if (new Set(order.map(String)).size===1) return null;
      cards=R.list(9,i=>[plain.flat()[i],order.flat()[i]]);
       
      if (equal(cards)!=='row' || sums(cards)) return null;
      h=R.rand(9); why='rows';
      const mine=Math.floor(h/3), place=h%3, v=cards[h][0], d=steps[mine], other=steps[(mine+1+R.rand(2))%3], next=plain[mine][place ? place-1 : 1];
      near={values:[place===2 ? v+d : v-d,place ? next+other : next-other,v+1,v-1],suits:suits.slice(0,3)};
    }
    return this.pack(cards,cards.map((c,i)=>i===h ? null : c),near,why,R);
  },
   
   
  hidden(R,[row,on,right,below],steps,minus,down) {
     
    const column=(row+on)%3, gr=(row+1+below)%3, gc=(column+1+right)%3, places={row,column,gr,gc,h:gr*3+gc,p:(3-row-gr)*3+gc,q:gr*3+3-column-gc};
    const all=R.shuffle(SQUARES).map(([a,b,c,d])=>minus ? [a+b+c+d,b+d,a+c,c+d,d,c,a+b,b,a] : [a,b,a+b,c,d,c+d,a+c,b+d,a+b+c+d]);
     
    const even=n=>[LINES[row],LINES[3+column]].some(l=>n[l[0]]+n[l[2]]===2*n[l[1]]);
    for (const plain of [...all.filter(n=>even(n)===steps),...all.filter(n=>even(n)!==steps)].slice(0,60)) { const q=this.square(R,plain,places,minus,down); if (q) return q; }
    return null;
  },
  square(R,plain,{row,column,gr,gc,h,p,q},minus,down) {
     
    const suits=R.shuffle([0,1,2,3]).slice(0,3), turn=((gr-row+3)%3===(gc-column+3)%3) ? 1 : 2;
    const cards=plain.map((v,i)=>[v,suits[(Math.floor(i/3)*turn+i%3)%3]]), shown=cards.map((c,i)=>i===h ? null : i===p||i===q ? 0 : c);
    const {ends}=endings(shown), v=cards[h][0];
    if (ends.size!==1 || !ends.has(v)) return null;
     
    const way=down ? [LINES[(p-gc)/3],LINES[3+gc]] : [LINES[3+q%3],LINES[gr]], ace=way.flat().some(i=>plain[i]===1);
    if (ace && ![...LINES[row],...LINES[3+column]].some(i=>plain[i]===1)) return null;
    const [x,y]=way[1].filter(i=>i!==h).map(i=>plain[i]), beside=cards[gr*3+column][1];
    const near={values:[x+y===v ? Math.abs(x-y) : x+y,plain[p],plain[q],v+1,v-1,v+2,v-2],suits:suits.filter(s=>s!==beside)};
    return this.pack(cards,shown,near,(minus ? 'minus' : 'plus')+(ace ? '-ace' : ''),R,{down});
  },
   
  pack(cards,shown,near,why,R,more) {
     
    const h=shown.indexOf(null), taken=c=>shown.some(t=>t && t[0]===c[0] && t[1]===c[1]), answer=cards[h];
    if (new Set(cards.map(String)).size<cards.length) return null;
     
    const data={cards:shown,...more}, can=possible(data);
    if (can.suits.size!==1) return null;
     
    const pairs=[...new Set(near.values)].filter(v=>v>0&&v<11&&!can.values.has(v)).flatMap(v=>near.suits.filter(s=>s!==answer[1]).map(s=>[v,s]))
      .filter(([v,s])=>![[v,answer[1]],[answer[0],s],[v,s]].some(taken));
    if (!pairs.length) return null;
    const [v,s]=R.pick(pairs.slice(0,5));
    return {data,answer,wrong:[[v,answer[1]],[answer[0],s],[v,s]],why};
  },
  accepts(data,[v,s]) {
    const can=possible(data);
    return can.values.has(v) && can.suits.has(s);
  },
  clue({cards}, A) {
    const n=cards.length, gap=n===9 ? 12 : 9, wide=n===9 ? 3 : n, high=n/wide;
    return A.svg(wide*(W+gap)-gap,high*(100+gap)-gap,cards.map((c,i)=>A.at(i%wide*(W+gap),Math.floor(i/wide)*(100+gap),1,put(A,c))).join(''));
  },
  card(data, a, A) { return A.at((100-W)/2,0,1,face(A,a)); },
   
   
  solution({cards,down}, answer, A) {
    const h=cards.indexOf(null), full=cards.map(c=>c||answer), i=Math.floor(h/3);
    const steps=l=>l.slice(1).map((c,i)=>signed(step(l[i][0],c[0])));
    if (cards.length<9) return chain(A,full,full.map((_,i)=>+(i===h)),steps(full),46);
    if (!cards.includes(0)) return chain(A,row(full,i),[0,1,2].map(j=>+(j===h%3)),steps(row(full,i)),62);
    const {p,q}=endings(cards), key=down ? p : q, open=LINES.find(l=>l.every(i=>cards[i])).map(i=>cards[i][0]), plus=open[0]+open[1]===open[2];
    const way=down ? [LINES[Math.floor(p/3)],LINES[3+p%3]] : [LINES[3+q%3],LINES[i]], [first,then]=way, j=first.indexOf(key), others=first.filter(i=>i!==key).map(i=>cards[i]);
     
    const [x,y]=others.map(c=>c[0]), value=(plus ? j===2 : j===0) ? x+y : plus ? y-x : x-y;
    const used=others.map(c=>c[1]), three=[...new Set(cards.filter(c=>c).map(c=>c[1]))];
    full[key]=[value,three.find(s=>!used.includes(s))];
    const found={[h]:1,[key]:2};
    return way.map(l=>chain(A,l.map(i=>full[i]),l.map(i=>found[i]),[plus ? 'plus' : 'minus','equals'],52,l,found)).join('');
  },
  thumb(A) {
    return A.at(.5,15.5,.69,face(A,[3,3]))+A.at(51.2,15.5,.69,gapCard(A));
  }
};
