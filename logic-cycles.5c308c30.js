 
 
const mod=(a,n)=>((a%n)+n)%n;
const spots=n=>{
  if (n===6) return Array.from({length:6},(_,i)=>[50+33*Math.sin(i*Math.PI/3),50-33*Math.cos(i*Math.PI/3)].map(v=>+v.toFixed(2)));
  const side=n/4, lo=n===12?15.5:19, u=(100-2*lo)/side, at=[];
  for (let i=0;i<n;i++) {
    const k=i%side*u, s=Math.floor(i/side), hi=100-lo;
    at.push([[lo+k,lo],[hi,lo+k],[hi-k,hi],[lo,hi-k]][s].map(v=>+v.toFixed(2)));
  }
  return at;
};
const size=n=>n===12 ? .82 : 1;
const track='#cdbd9c', place='#b5a27c';
const board=n=>{
  const p=spots(n);
  return `<path d="M${p.map(q=>q.join(' ')).join('L')}Z" fill="none" stroke="${track}" stroke-width="2.5" stroke-linejoin="round"/>`
    +p.map(q=>`<circle cx="${q[0]}" cy="${q[1]}" r="${n===12?3.6:4.2}" fill="${place}"/>`).join('');
};
 
const forms=['dot','square','triangle','diamond'];
const mark=(form,open,x,y,k,A)=>{
  const colour={dot:A.teal,square:A.red,triangle:A.gold,diamond:A.ink}[form];
  const d={dot:'M0 -10A10 10 0 1 1 0 10A10 10 0 1 1 0 -10Z',square:'M-8.6 -8.6H8.6V8.6H-8.6Z',
    triangle:'M0 -10L10.4 8H-10.4Z',diamond:'M0 -11.4L11.4 0L0 11.4L-11.4 0Z'}[form];
  return A.at(x,y,k,`<path d="${d}" fill="${open?A.paper:colour}" stroke="${colour}" stroke-width="4" stroke-linejoin="round"/>`);
};
const picture=(n,marks,A)=>board(n)+marks.map(m=>mark(m.form,m.open,...spots(n)[m.at],size(n),A)).join('');
 
const nextPlaces=(at,n)=>{
  const s=at.slice(1).map((p,i)=>mod(p-at[i],n)), out=new Set();
  const d=mod(s[1]-s[0],n);
  if (s.every((v,i)=>!i||mod(v-s[i-1],n)===d)) out.add(mod(at[4]+s[3]+d,n));  
  if (s[0]===s[2]&&s[1]===s[3]) out.add(mod(at[4]+s[0],n));                  
  for (const p of [1,2,3]) if (at.every((v,i)=>i<p||v===at[i-p])) out.add(at[5-p]);  
  if (at[4]===at[0]) out.add(at[1]);                                           
  if (at[4]===at[2]&&at[3]===at[1]) out.add(at[1]);                            
  return out;
};
const nextOpen=o=>o.every(v=>v===o[0]) ? o[0] : !o[4];
 
 
const trail=(n,from,step,colour)=>{
  const p=spots(n), way=Array.from({length:Math.abs(step)+1},(_,i)=>p[mod(from+Math.sign(step)*i,n)]);
  return `<path d="M${way.map(q=>q.join(' ')).join('L')}" fill="none" stroke="${colour}" stroke-width="4" stroke-linejoin="round"/>`
    +way.slice(0,-1).map(q=>`<circle cx="${q[0]}" cy="${q[1]}" r="${n===12?4.8:5.6}" fill="${colour}"/>`).join('');
};
 
const walk=(at,to,n)=>{
  const s=[...at,to].slice(1).map((p,i)=>mod(p-(i?at[i]:at[0]),n));
  if (s.every(v=>v===s[0])) return s.map(v=>v>n/2 ? v-n : v);
  return mod(s[1]-s[0],n)===1 ? s : s.map(v=>v-n);
};
export default {
   
  id:'cycles', family:'patterns', levels:[0,1,2],
  make(level,R) {
    const looks=R.shuffle(forms), way=()=>R.coin()?1:-1;
     
    if (level && ['dot','diamond'].every(f=>looks.indexOf(f)<2)) return null;
    let n, plan;  
     
     
    const far=()=>n===8 ? 3 : 5, two=level===1 && R.rand(5)<2;
    if (level===0) { n=R.pick([4,6,6,8,8,8]); plan=[[way()*(n<8?1:R.between(1,2)),0,false]]; }
    else if (two) { n=8; plan=R.shuffle([[way(),0,false],[way()*2,0,false]]); }
    else if (level===1) { n=R.pick([8,12,12]); plan=[[way()*far(),0,R.coin()]]; }
    else {
      n=R.pick([8,12,12]);
      const w=way();
      plan=[[w*(n===8?1:R.between(1,2)),w,false],[(R.rand(4)?-w:w)*far(),0,R.rand(3)>0]];
    }
    if (plan.length===2 && plan[0][0]===plan[1][0] && !plan[0][1]) return null;
    const full=plan.map(([s,g,blink],i)=>{
      const at=[R.rand(n)], first=R.coin();
      for (let k=0;k<5;k++) at.push(mod(at[k]+s+g*k,n));
      return {form:looks[i],at,open:at.map((_,k)=>blink ? (k%2===1)!==first : false),last:s+g*4};
    });
     
    if (full.length===2 && full[0].at.some((p,k)=>p===full[1].at[k])) return null;
     
    if (full.every(m=>[0,1].every(k=>m.at[k]===m.at[k+3] && m.open[k]===m.open[k+3]))) return null;
    const right=full.map(m=>({form:m.form,at:m.at[5],open:m.open[5]}));
     
    const slip=(m,all=true)=>{
      const from=m.at[4], s=m.last, d=Math.sign(s);
      const p=mod(R.pick([from+s+d,from+s-d,...(all?[from-s,from]:[])]),n);
      return p===m.at[5] ? null : p;
    };
    let wrong;
    if (full.length===1) {
      const [m]=full, [a]=right, set=(at,open)=>[{form:a.form,at,open}];
      if (m.open.some(v=>v)) {
        const b=slip(m);
        if (b==null) return null;
        wrong=[set(b,a.open),set(a.at,!a.open),set(b,!a.open)];
      } else {
         
        const back=mod(m.at[4]-m.last,n), near=slip(m,false), far=mod(back+R.pick([1,-1]),n);
        if (new Set([a.at,back,near,far]).size<4) return null;
        wrong=[near,back,far].map(p=>set(p,a.open));
      }
    } else {
       
       
      const b=full.map(m=>slip(m)), other=i=>({...right[i],at:b[i]});
      if (b.includes(null) || b[0]===b[1] || b[0]===right[1].at || b[1]===right[0].at) return null;
      const blinks=full[1].open.some(v=>v) && !R.rand(5);
      wrong=[[right[0],other(1)],[other(0),right[1]],blinks ? [right[0],{...right[1],open:!right[1].open}] : [other(0),other(1)]];
    }
    const blink=full.some(m=>m.open.some(v=>v));
    return {data:{n,marks:full.map(m=>({form:m.form,at:m.at.slice(0,5),open:m.open.slice(0,5)}))},
      answer:right,wrong,why:(level>1 ? 'grow' : two ? 'two' : 'one')+(blink?'-turns':'')};
  },
  accepts({n,marks},a) {
    return a.length===marks.length && marks.every(m=>{
      const x=a.find(v=>v.form===m.form);
      return x && nextPlaces(m.at,n).has(x.at) && x.open===nextOpen(m.open);
    });
  },
   
  clue({n,marks},A) {
    const tiles=[0,1,2,3,4].map(k=>A.tile(picture(n,marks.map(m=>({form:m.form,at:m.at[k],open:m.open[k]})),A)));
    return A.svg(356,228,[...tiles,A.blank].map((t,k)=>{
      const x=k%3*128, y=Math.floor(k/3)*128;
      return A.at(x,y,1,t)+(k%3<2 ? A.sign('→',x+114,y+50,.55) : '');
    }).join('')+`<path d="M306 104V113H50V123M44.5 117.5L50 123L55.5 117.5" fill="none" stroke="${A.red}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`);
  },
   
  card({n},a,A) { const k=n===8?1.1:1.05; return A.at((50-50*k).toFixed(2),(50-50*k).toFixed(2),k,picture(n,a,A)); },
   
  solution({n,marks},answer,A) {
    const two=marks.length===2, wide=314;
    const lines=marks.map((m,i)=>{
      const to=answer.find(v=>v.form===m.form), s=walk(m.at,to.at,n), y=two ? 24+i*52 : 50;
      return A.box(262,y-20,52,40,'#f8eaca',6,'#dcc48f')
        +A.at(-2,y-20,.4,A.arrow(s[0]>0?1:3))
        +[...m.open,to.open].map((o,k)=>mark(m.form,o,54+k*47+(k>4?10:0),y,.78,A)+(k<5 ? A.text(Math.abs(s[k]),77.5+k*47+(k>3?9:0),y+9,26,A.ink) : '')).join('');
    }).join('');
    const tiles=marks.map((m,i)=>{
      const to=answer.find(v=>v.form===m.form), s=walk(m.at,to.at,n)[4], p=spots(n);
      const colour={dot:A.teal,square:A.red,triangle:A.gold,diamond:A.ink}[m.form];
      return A.at(wide+14+i*112,0,1,A.tile(board(n)+trail(n,m.at[4],s,colour)
        +mark(m.form,to.open,...p[to.at],size(n),A)));
    }).join('');
    return A.svg(wide+14+marks.length*112-12,100,lines+tiles);
  },
   
  thumb(A) {
    const p=[[17,17],[50,17],[83,17],[83,50],[83,83],[50,83],[17,83],[17,50]];
    return `<path d="M83 50V83H17V17" fill="none" stroke="${place}" stroke-width="5" stroke-linejoin="round"/>`
      +[4,5,7].map(i=>A.dot(...p[i],7,place)).join('')+`<path d="M17 17H83V50" fill="none" stroke="${A.teal}" stroke-width="7" stroke-linejoin="round"/>`
      +[0,1,2].map(i=>A.dot(...p[i],8.5,A.teal)).join('')+mark('dot',false,...p[3],1.25,A)+mark('square',false,...p[6],1.25,A);
  }
};
