 
 
const DAY=720, mod=(a,n)=>((a%n)+n)%n;
 
const signed=d=>{ const v=mod(d,DAY); return v>360 ? v-DAY : v; };
const steps=t=>t.slice(1).map((v,i)=>signed(v-t[i]));
 
const next=(t,n)=>{
  const s=t.slice(1).map((v,i)=>mod(v-t[i],n)), g=mod(s[1]-s[0],n), out=new Set(), add=d=>out.add(mod(t.at(-1)+d,n));
  if (s.every((v,i)=>!i||mod(v-s[i-1],n)===g)) add(s.at(-1)+g);                  
  if (t.length<5) return out;
  if (s[0]===s[2] && s[1]===s[3]) add(s[0]);                                     
  if (mod(s[0]+s[1],n)===s[2] && mod(s[1]+s[2],n)===s[3]) add(s[2]+s[3]);        
  if (s.every((v,i)=>!i||v===mod(2*s[i-1],n))) add(2*s[3]);                      
  for (const p of [1,2,3,4]) if (t.every((v,i)=>i<p||v===t[i-p])) out.add(t[5-p]);  
  return out;
};
 
const filled=(t,n,every)=>t.includes(null) ? Array.from({length:n/every},(_,i)=>t.map(v=>v===null ? i*every : v)) : [t];
const after=(t,n,every)=>new Set(filled(t,n,every).flatMap(f=>[...next(f,n)]));
 
const clear=t=>t===0 || Math.abs(mod(t/2-t%60*6+180,360)-180)>=15;
const point=(turn,r)=>{ const a=turn*2*Math.PI; return (50+r*Math.sin(a)).toFixed(2)+' '+(50-r*Math.cos(a)).toFixed(2); };
const face=(A,fill=A.paper,ring=A.teal)=>`<circle cx="50" cy="50" r="46.5" fill="${fill}" stroke="${ring}" stroke-width="4"/>`;
 
const ticks=(A,small=true)=>(small ? `<path d="${Array.from({length:12},(_,i)=>i%3 ? `M${point(i/12,37.5)}L${point(i/12,40.5)}` : '').join('')}" stroke="${A.ink}" stroke-width="2.6" stroke-linecap="round"/>` : '')
  +`<path d="${[0,3,6,9].map(i=>`M${point(i/12,38)}L${point(i/12,40)}`).join('')}" stroke="${A.ink}" stroke-width="5" stroke-linecap="round"/>`;
 
const hands=(t,A)=>`<path d="M50 50L${point(t/DAY,21)}" stroke="${A.ink}" stroke-width="11" stroke-linecap="round"/>`
  +`<path d="M50 50L${point(t%60/60,31.5)}" stroke="${A.red}" stroke-width="4.5" stroke-linecap="round"/>`+A.dot(50,50,5.5,A.red);
const clock=(t,A)=>face(A)+ticks(A)+hands(t,A);
 
const narrow=(s,x,y,size,c)=>`<text x="${x-.5}" y="${y}" text-anchor="middle" fill="${c}" font-size="${size}" font-weight="700" letter-spacing="-1">${s}</text>`;
const digits=t=>(Math.floor(t/60)||12)+':'+String(t%60).padStart(2,'0');
 
const hop=(x1,x2,c)=>{
  const y=62, top=36, mid=(x1+x2)/2, a=Math.atan2(y-top,x2-mid), arm=s=>(x2-11*Math.cos(a+s)).toFixed(2)+' '+(y-11*Math.sin(a+s)).toFixed(2);
  return `<path d="M${x1} ${y}Q${mid} ${top} ${x2} ${y}M${arm(.62)}L${x2} ${y}L${arm(-.62)}" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
};
export default {
  id:'clocks', family:'numbers',
   
  levels:[0,1,2],
  make(level,R) {
    level=Math.min(level,2);
     
    const far=n=>R.rand(n*997)%n, way=()=>R.coin()?1:-1, count=level ? 5 : 3;
    let start, s, why;  
    if (level===0) {
      const d=[30,30,60,60,90,90,120][far(7)];
      start=far(24)*30+(d%60===0 && R.coin() ? 15 : 0); s=Array(3).fill(d); why='same';
    } else start=far(144)*5;
    if (level===1) {
      const back=far(3)===0;
      s=Array(5).fill(back ? -[15,20,25,35,40][far(5)] : [15,20,25,25,35,40,40,45,50][far(9)]); why=back ? 'back' : 'same';
    }
    if (level===2) {
       
      if (far(5)) {
        const g=R.pick([10,15,20,25,30]), small=R.pick([5,10,15,20,25,30]), up=R.rand(3)>0, w=way();
        const all=[0,1,2,3,4].map(k=>small+g*k);
        s=(up ? all : all.reverse()).map(v=>v*w); why=(up ? 'grow' : 'shrink')+(w<0 ? '-back' : '');
      } else {
        const both=R.coin(), a=5*R.between(3,17), b=5*R.between(3,17)*(both ? 1 : -1), pair=R.coin() ? [a,b] : [b,a];
        if (Math.abs(a-Math.abs(b))<15) return null;
        s=[0,1,2,3,4].map(k=>pair[k%2]); why=both ? 'turns' : 'turns-back';
      }
    }
    const t=[start];
    for (const d of s) t.push(mod(t.at(-1)+d,DAY));
    if (new Set(t).size<=count || !t.every(clear)) return null;
     
     
     
    const hour=60*way(), last=s.at(-1), slip=R.pick(level===0 ? [30*way()] : level===1 ? [5*way(),10*way(),-2*last] : [s[3]-last,s[3]-last,s[3]-last,5*way(),10*way()]);
    if (slip%60===0) return null;
    const answer=t.pop(), wrong=[slip+hour,slip,hour].map(d=>mod(answer+d,DAY));
     
    if ([answer,...wrong].some(v=>!clear(v) || v%60>45)) return null;
     
    if (level===2) {
      t[R.coin() ? 1 : 3]=null;
      if (after(t,DAY,5).size!==1) return null;
    }
    return {data:{times:t},answer,wrong,why};
  },
   
  accepts({times:t},a) {
    const hand=f=>t.map(v=>v===null ? v : f(v));
    return after(t,DAY,5).has(a) || t.length===5 && !t.includes(null) && a===mod(t[2]+2*(t[4]-t[1])-(t[3]-t[0]),DAY)
      || after(hand(v=>v%60),60,5).has(a%60) && after(hand(v=>Math.floor(v/60)),12,1).has(Math.floor(a/60));
  },
   
  clue({times},A) {
    const all=[...times.map(t=>t===null ? face(A,'#efe7d3','#8fa79c')+ticks(A) : clock(t,A)),face(A,'#f8eaca',A.gold)+A.text('?',50,70,58,A.red)];
    if (all.length===4) return A.svg(356,74,all.map((art,k)=>A.at(k*94,0,.74,art)+(k<3 ? A.sign('→',k*94+84,37,.42) : '')).join(''));
    return A.svg(356,212,all.map((art,k)=>{
      const x=k%3*128, y=Math.floor(k/3)*112;
      return A.at(x,y,1,art)+(k%3<2 ? A.sign('→',x+114,y+50,.5) : '');
    }).join(''));
  },
  card(data,a,A) { return clock(a,A); },
   
  solution({times},a,A) {
    const all=[...filled(times,DAY,5).find(f=>next(f,DAY).has(a)),a], n=all.length, s=steps(all), x=k=>47+k*91;
    const turns=s[0]===s[2] && s[0]!==s[1], long=s.some(v=>Math.abs(v)>=60);
    const span=v=>(v<0 ? '\u2212' : '+')+(long ? Math.floor(Math.abs(v)/60)+':'+String(Math.abs(v)%60).padStart(2,'0') : Math.abs(v));
    return A.svg(n*91+4,102,A.box(x(n-1)-42,68.5,88,33,'#f8eaca',6,A.gold)
      +s.map((v,k)=>{ const c=turns && (s[0]*s[1]<0 ? v<0 : k%2) ? A.red : A.teal; return hop(x(k)+10,x(k+1)-10,c)+narrow(span(v),x(k)+45.5,29,27,c); }).join('')
      +all.map((t,k)=>narrow(digits(t),x(k),95.5,29,times[k]===null ? '#96601a' : A.ink)).join(''));
  },
   
  thumb(A) {
    return face(A)+`<path d="M50 50L${point(0,31.5)}A31.5 31.5 0 0 1 ${point(1/3,31.5)}Z" fill="#ecd6a4"/>`+ticks(A,false)+hands(560,A);
  }
};
