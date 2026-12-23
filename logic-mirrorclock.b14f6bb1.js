 
 
 
 
const norm=t=>(t%720+720)%720, back=t=>norm(-t);
const digital=t=>(Math.floor(t/60)||12)+':'+String(t%60).padStart(2,'0');
const colours=A=>[A.teal,A.red,A.ink];
const clear=t=>{                                
  const d=Math.abs((t/2-t%60*6)%360), gap=Math.min(d,360-d);
  return gap>21;
};
const pen=(d,c,w)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
 
function clock(t,[shape,colour],A,{plain,turn=0,feet}={}) {
  const c=colours(A)[colour], spin=(x,y)=>[[x,y],[100-y,x],[100-x,100-y],[y,100-x]][turn].map(v=>+v.toFixed(2)).join(' ');
  const tip=(deg,r)=>spin(50+r*Math.sin(deg*Math.PI/180),50-r*Math.cos(deg*Math.PI/180));
  const body=[`<circle cx="50" cy="50" r="49" fill="${c}"/>`,
    `<rect x="3" y="3" width="94" height="94" rx="13" fill="${c}"/>`,
    `<path d="M${A.poly(8,49,50,50,22.5)}Z" fill="${c}" stroke="${c}" stroke-width="4" stroke-linejoin="round"/>`][shape];
  const foot=[104,109,107][shape];
  let s=feet ? pen(`M${spin(27,88)}L${spin(20,foot)}M${spin(73,88)}L${spin(80,foot)}`,A.ink,8)+pen(`M${spin(50,4)}L${spin(50,-6)}M${spin(40,-6)}L${spin(60,-6)}`,A.ink,7) : '';
  s+=body+A.dot(50,50,42,A.paper);
   
  if (!plain) for (let i=1;i<12;i++) s+=pen('M'+tip(i*30,i%3?36.5:35)+'L'+tip(i*30,38),A.ink,i%3?3:4.4);
  if (!plain) s+=`<path class="twelve" d="M${feet ? spin(42.5,9.8)+'L'+spin(57.5,9.8)+'L'+spin(50,17.8) : '44.5 9.8L55.5 9.8L50 15.8'}Z" fill="${A.ink}" stroke="${A.ink}" stroke-width="2" stroke-linejoin="round"/>`;
  return s+pen('M50 50L'+tip(t/2,plain?18:19),A.ink,plain?10.5:7.5)+pen('M50 50L'+tip(t%60*6,plain?30:28),c,plain?8:4.6)+A.dot(50,50,plain?7:5.2,A.ink);
}
const glass='#dfe9e0';
export default {
  id:'mirrorclock', family:'space', levels:[0,1],
  make(level,R) {
    const t=R.rand(12)*60+R.pick(level ? [5,10,20,25,35,40,50,55] : [0,30]), side=R.pick([60,-60]);
     
     
    const across=Math.floor(t/60)*60+(60-t%60)%60, u=norm(R.pick(level ? [t+side,t+side,across] : [t+side,t+360,720-t+360]));
    const all=[t,back(t),u,back(u)].map(norm);
    if (new Set(all).size<4 || !all.every(v=>clear(v) && back(v)!==v)) return null;
    const data={seen:back(t),face:[R.rand(3),R.rand(3)]};
    if (level) Object.assign(data,{digits:true,turn:R.between(1,3)});
    return {data,answer:t,wrong:R.shuffle(all.slice(1)),why:level ? 'digits' : 'one'};
  },
   
  accepts:(data,a)=>norm(a+data.seen)===0,
   
  clue({seen,face,turn},A) {
    const s=1.22, low=turn===2 ? 109.5 : 99, table=162;         
    return A.svg(300,205,
      pen('M20 34V196M280 34V196',A.ink,7)+A.dot(20,29,7.5,A.ink)+A.dot(280,29,7.5,A.ink)
      +pen('M8 199H292',A.ink,9)+pen('M24 95H34M276 95H266',A.ink,7)
      +`<rect x="37" y="7" width="226" height="174" rx="20" fill="${glass}"/>`
      +(turn ? `<path d="M37 ${table}H263V161a20 20 0 0 1 -20 20H57a20 20 0 0 1 -20 -20Z" fill="#c8b184"/>`+pen(`M40 ${table}H260`,'#8f7a4e',2.5) : '')
      +`<rect x="37" y="7" width="226" height="174" rx="20" fill="none" stroke="${A.gold}" stroke-width="10"/>`
      +pen('M50 56L74 32M50 76L62 64',A.paper,5)+pen('M250 132L226 156M250 112L238 124',A.paper,5)
      +(turn ? A.at(150-50*s,+(table-low*s).toFixed(2),s,clock(seen,face,A,{turn,feet:true})) : A.at(77,21,1.46,clock(seen,face,A))));
  },
  card:({face,digits},a,A)=>digits ? A.text(digital(a),50,62,34) : clock(a,face,A),
   
  solution({seen,face,turn},a,A) {
    const time=digital(a), w=time.length*21, frame=`<rect x="3" y="3" width="110" height="110" rx="15" fill="${glass}" stroke="${A.gold}" stroke-width="6"/>`;
    if (turn) {
      const small=(x,t,k)=>A.at(x,16,.84,clock(t,face,A,{turn:k,feet:true}));
      return A.svg(466+w,116,frame+small(16,seen,turn)+A.sign('⇆',146,58)+small(193,a,4-turn)
        +A.at(294,33,.5,A.arrow(turn))+small(353,a,0)+A.sign('=',455,58)+A.text(time,468+w/2,70,36));
    }
    return A.svg(332+w,116,frame+A.at(8.5,8.5,.99,clock(seen,face,A))+A.sign('⇆',149,58,1.1)+A.at(185,8.5,.99,clock(a,face,A))
      +A.sign('=',306,58)+A.text(time,328+w/2,70,36));
  },
   
  thumb(A) {
    return `<rect x="33" y="5" width="62" height="66" rx="13" fill="${glass}" stroke="${A.gold}" stroke-width="7"/>`
      +A.at(43.5,15.5,.43,clock(180,[0,0],A,{plain:true}))+A.dot(27,72,26.5,A.paper)+A.at(3.5,48.5,.47,clock(540,[0,0],A,{plain:true}));
  }
};
