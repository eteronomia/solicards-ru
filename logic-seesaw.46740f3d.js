 
 
 
 
const pull=(stand,a,sack)=>stand.reduce((n,[p,w])=>n+p*(w===null ? a : w||sack),0);
 
const sackOf=above=>above ? -pull(above,0,0)/above.reduce((n,[p,w])=>n+(w ? 0 : p),0) : 0;
const total=side=>side.reduce((n,[p,w])=>n+p*w,0), heavy=side=>side.reduce((n,[,w])=>n+w,0);
 
const clear=list=>new Set(list).size===list.length;
 
const both=(left,right,side)=>[...left.map(([p,w])=>[p*side,w]),...right.map(([p,w])=>[-p*side,w])].sort((a,b)=>a[0]-b[0]);

 
function one(R) {
  const [d,far]=R.shuffle([2,3,4,5]).slice(0,2), w=d/gcd(d,far)*R.between(1,5), x=w*far/d;
  if (w<2 || w>12 || x<2 || x>12 || w===d) return null;                     
  return {marks:5,stand:[[d,null]],other:[[far,w]],x,slips:[w,w+far-d,w*far,x*d*d/far]};
}
const gcd=(a,b)=>b ? gcd(b,a%b) : a;
 
function two(R) {
  const [d,e]=spots(R,2), [f,g]=spots(R,2), near=[[e,R.between(2,9)]], other=[[f,R.between(3,12)],[g,R.between(3,12)]];
  const L=total(other), S=total(near), x=(L-S)/d;
  if (d<2 || L<=20 || S<5) return null;
  return {marks:4,stand:[[d,null],...near],other,x,slips:[L/d,(L+S)/d,L-S,heavy(other),heavy(other)-near[0][1]]};
}
 
function sack(R) {
  const s=R.between(3,12), w=()=>R.between(2,12), twice=R.rand(5)<2, [[a,b],[c,d]]=[spots(R,2),spots(R,2)].sort((p,q)=>twice ? q[0]-p[0] : 0);
  if (twice && a===c) return null;
   
  const left=[[a,0],[b,w()]], right=[[c,twice ? 0 : w()],[d,0]], pulls=(twice ? a-c : a)*s;
  right[1][1]=(pulls+b*left[1][1]-c*right[0][1])/d;
  const v=right[1][1], upper=[...left,...right].map(q=>q[1]).filter(Boolean);
  if (!Number.isInteger(v) || v<2 || v>12 || !clear(upper) || pulls+b*left[1][1]<=20) return null;
  if (!twice && right[0][1]+v-left[1][1]===s) return null;                  
   
  const n=R.pick([2,3]), roles=R.shuffle([0,w(),w(),w()]), mine=spots(R,n), theirs=spots(R,5-n);
  const near=mine.slice(1).map((p,i)=>[p,roles[i]]), other=theirs.map((p,i)=>[p,roles[n-1+i]]), sum=(side,k)=>side.reduce((t,[p,q])=>t+p*(q||k),0);
  const e=mine[0], L=sum(other,s), S=sum(near,s), x=(L-S)/e;
  if (e<2 || L<=20 || !clear([...near,...other].map(q=>q[1])) || x===s) return null;
  if ([...near,...other].some(([,q])=>q===x || q===s)) return null;
  const plain=side=>side.reduce((t,[,q])=>t+(q||s),0);
  if (plain(other)-plain(near)===x) return null;
  return {marks:4,stand:[[e,null],...near],other,x,above:both(left,right,R.coin() ? 1 : -1),
    slips:[s,(sum(other,0)-sum(near,0))/e,L-S,L/e,plain(other)-plain(near),(L+S)/e]};
}
const spots=(R,n)=>R.shuffle([1,2,3,4]).slice(0,n);
 
 
const weight=(s,A,open)=>`<path transform="translate(0 1)" d="M-15 -2H15Q16.5 -2 16.5 -4V-25Q16.5 -31 10 -31H5V-35H7A4.5 4.5 0 0 0 7 -44H-7A4.5 4.5 0 0 0 -7 -35H-5V-31H-10Q-16.5 -31 -16.5 -25V-4Q-16.5 -2 -15 -2Z" fill="${open?'#f8eaca':A.red}" stroke="${open?A.gold:A.red}" stroke-width="2.5" stroke-linejoin="round"/>`
  +A.text(s,0,-7.5,24,open?A.red:A.paper);
 
const bag=A=>`<path d="M-11.5 0C-20 -3 -19 -21 -5.5 -30L-9.5 -42Q-4.5 -39 0 -42Q4.5 -39 9.5 -42L5.5 -30C19 -21 20 -3 11.5 0Z" fill="${A.gold}" stroke="${A.gold}" stroke-width="2.5" stroke-linejoin="round"/><path d="M-6 -30.5H6" stroke="${A.ink}" stroke-width="4.5" stroke-linecap="round"/>`;
const support=(x,y,w,h,A)=>`<path d="M${x} ${y+2}L${x+w} ${y+h}H${x-w}Z" fill="${A.gold}" stroke="${A.gold}" stroke-width="4" stroke-linejoin="round"/>`;
 
function seesaw(stand,marks,y,foot,A) {
  const step=marks>4 ? 31 : 39, top=y+48, under=top+30;
  let art=support(177,under,foot*.75,foot,A)+`<path d="M${177-foot*.75-30} ${under+foot+3}H${177+foot*.75+30}" stroke="${A.ink}" stroke-width="3" stroke-linecap="round"/>`
    +`<rect x="2" y="${top}" width="350" height="30" rx="6" fill="${A.teal}"/>`;
  for (let i=-marks;i<=marks;i++) if (i) art+=`<path d="M${177+i*step} ${top}v6" stroke="${A.paper}" stroke-width="2.5"/>`+A.text(Math.abs(i),177+i*step,top+25,20,A.paper);
  return art+stand.map(([p,w])=>A.at(177+p*step,top,1,w===0 ? bag(A) : weight(w??'?',A,w===null))).join('');
}
export default {
  id:'seesaw', family:'machines', sorted:true,
   
  levels:[0,1,2],
  make(level,R) {
     
    const place=R.rand(4), draw=[one,two,sack][Math.min(level,2)];
    for (let go=0;go<3000;go++) {
      const q=draw(R);
      if (!q) continue;
      const {marks,stand,other,x,above,slips}=q;
      if (!Number.isInteger(x) || x<1 || x>20) continue;
      if (level && heavy(other)-heavy(stand)===x) continue;                  
      if (level===1 && !clear([x,stand[1][1],...other.map(o=>o[1])])) continue;
       
      const pool=[...R.shuffle(slips),...R.shuffle([x-1,x+1,x-2,x+2,x-3,x+3,x-4,x+4,x-5,x+5])]
        .filter((v,i,a)=>Number.isInteger(v)&&v>0&&v<=20&&v!==x&&a.indexOf(v)===i);
      const wrong=[...pool.filter(v=>v<x).slice(0,place),...pool.filter(v=>v>x).slice(0,3-place)];
      if (wrong.length<3) continue;
      return {data:{marks,stand:both(stand,other,R.coin() ? 1 : -1),...above && {above}},answer:x,wrong};
    }
    return null;
  },
  accepts:({stand,above},a)=>pull(stand,a,sackOf(above))===0,
  clue({marks,stand,above},A) {
    return above ? A.svg(354,218,seesaw(above,marks,0,22,A)+seesaw(stand,marks,112,22,A)) : A.svg(354,124,seesaw(stand,marks,0,40,A));
  },
  card:(data,a,A)=>A.at(50,95,1.95,weight(a,A)),
   
   
  solution({stand,above},a,A) {
    const s=sackOf(above), W=above ? 440 : 350;
    const pen=(d,x)=>`<path d="${d}" transform="translate(${x} 15)" fill="none" stroke="${A.ink}" stroke-width="2.4" stroke-linecap="round"/>`;
    const half=(all,side,cx)=>{
      const mine=all.filter(([p])=>p*side>0), gap=mine.length>2 ? 16 : 30;
      let x=cx-(mine.length*61+(mine.length-1)*gap)/2, art='', sum=0;
      mine.forEach(([p,w],i)=>{
        if (i) { art+=pen('M-4.5 0H4.5M0 -4.5V4.5',x+gap/2); x+=gap; }
        const n=w===null ? a : w||s;
        art+=(w===0 ? `<path d="M${x+3} 30C${x-3} 26 ${x-3} 12 ${x+10} 7L${x+7} 0H${x+24}L${x+21} 7C${x+34} 12 ${x+34} 26 ${x+28} 30Z" fill="${A.gold}" stroke="${A.gold}" stroke-width="1.5" stroke-linejoin="round"/>`
          : A.box(x,1,31,28,w===null?'#f8eaca':A.red,4,w===null?A.gold:A.red))+A.text(n,x+15.5,w===0 ? 25 : 22,20,w===null?A.red:A.paper)
          +pen('M-2.8 -2.8L2.8 2.8M-2.8 2.8L2.8 -2.8',x+36)+A.box(x+41,3,20,24,A.teal,4,A.teal)+A.text(Math.abs(p),x+51,21.5,18,A.paper);
        sum+=Math.abs(p)*n; x+=61;
      });
      return art+A.text('= '+sum,cx,48,20);
    };
    const row=all=>A.svg(W,above ? 79 : 71,half(all,-1,W/4)+half(all,1,W*3/4)+support(W/2,54,13,15,A)+`<rect x="2" y="52" width="${W-4}" height="6" rx="3" fill="${A.teal}"/>`);
    return above ? [above,stand].map(all=>'<div>'+row(all)+'</div>').join('') : row(stand);
  },
  thumb:A=>support(50,66,16,20,A)+`<rect x="3" y="56" width="94" height="11" rx="4" fill="${A.teal}"/>`+A.at(33,56,.95,weight('6',A))+A.at(80,56,.95,weight('?',A,true))
};
