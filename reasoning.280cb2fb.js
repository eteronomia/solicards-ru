(()=>{
 
const kinds = ['series','code','pair','odd','family','path','rank','seats','time','sets','cube','flip'];
function random(seed) {
  return n => {
    seed = (Math.imul(seed,1664525)+1013904223) >>> 0;
    return Math.floor(seed/4294967296*n);
  };
}
function shuffle(items,r) {
  const a = [...items];
  for(let i=a.length-1;i>0;i--) {
    const j=r(i+1);
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
}
function daily(date) {
  const r=random(Date.parse(date)/86400000);
  return shuffle(kinds,r).slice(0,10).map((kind,i)=>[kind,Math.floor(i/4),r(2**32)]);
}
const range = n => Array.from({length:n},(_,i)=>i);
const mod = (x,n) => (x%n+n)%n;
const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const letter = x => alphabet[mod(x,26)];
const arrow = ['↑','→','↓','←'];
const signed = x => (x>0?'+':'−')+Math.abs(x);
const keyOf = x => JSON.stringify(x);

function make(kind,level,seed,variant) {
  const r=random(seed), pick=a=>a[r(a.length)], mix=a=>shuffle(a,r);
  const a=1+r(level?6:3), b=a+1+r(4), sign=pick([1,-1]);
  const ids=mix(range(14)), n=level+2;
  const bit=variant??r(2);
  function question(facts,answer,others) {
    const distinct=[...new Map(others.map(v=>[keyOf(v),v])).values()].filter(v=>keyOf(v)!==keyOf(answer));
    if(distinct.length<3) throw Error(kind);
    const choices=mix([answer,...mix(distinct).slice(0,3)]);
    return {kind,level,facts,choices,right:choices.indexOf(answer)};
  }
  const near=(x,step=2)=>[1,-1,step,-step,3,-3,4,-4].map(d=>x+d);
  if(kind==='series') {
     
    const start=bit?r(26):sign===1?2+r(17):level?110+r(38):18+r(10);
    const terms=[start];
    for(let i=0;i<5;i++) terms.push(terms[i]+sign*[a,i%2?b:a,a+i*(b-a)][level]);
    const convert=x=>bit?mod(x,26):x;
    const end=terms.pop();
    return question({bit,terms:terms.map(convert)},convert(end),near(end,a).map(convert));
  }
  if(kind==='code') {
    const shifts=[sign*a,sign*a,sign*a,sign*a];
    if(level>0) shifts[1]=shifts[3]=-sign*b;
    if(level===2) shifts[2]=sign*(a+2);
    const shift=(xs,dir)=>xs.map((x,i)=>mod(x+dir*shifts[i],26));
    const input=mix(range(26)).slice(0,n), source=mix(range(26)).slice(0,n);
    const answer=shift(input,bit?-1:1);
     
    const other=shift(input,bit?1:-1);
    const even=answer.map((v,i)=>i%2?v:other[i]);
    const odd=answer.map((v,i)=>i%2?other[i]:v);
    return question({bit,source,target:shift(source,1),input},answer,[even,odd,other]);
  }
  if(kind==='pair') {
    const start=bit?r(26):a, m=2+r(3), add=1+r(5);
    const f=x=>bit?mod((level===2?-x:x)+sign*b,26):[x+b,m*x,m*x+add][level];
    const x=[start,start+a,start+b], y=x.map(f);
    if(bit && level===1) y[2]=mod(x[2]+sign*(b+2),26);
    if(bit && level===1) y[1]=mod(x[1]+sign*(b+1),26);
    return question({bit,x:x.map(v=>bit?mod(v,26):v),y:y.slice(0,2)},y[2],near(y[2],a).map(v=>bit?mod(v,26):v));
  }
  if(kind==='odd') {
    const divisor=level===2?7+r(9):n+r(n), rem=level===2?1+r(divisor-1):0;
    const xs=mix(range(level===2?28:12)).slice(0,4).map(v=>(v+1)*divisor+rem);
    return question({divisor,rem},xs.pop()+sign*(1+r(divisor-1)),xs);
  }
  if(kind==='family') {
     
    const [child,parent,other,grand]=ids, sex=range(3).map(()=>r(2));
    const edges=[[child,parent,sex[0]],[parent,grand,sex[1]]];
    let who=grand, sibling=null;
    if(level) {
      sibling=[parent,other,sex[2]];
      if(level===2) edges[1][0]=other;
      if(bit && level===1) who=other;
    }
    const kin=who===grand?0:4;
    const answer=kin+2*sex[0]+(kin?sex[2]:sex[1]);
    return question({edges:mix(edges),sibling,who,child},answer,range(4).map(i=>i+kin));
  }
  if(kind==='path') {
    const dirs=[r(4)];
    dirs.push(mod(dirs[0]+sign,4));
    if(level) dirs.push((dirs[0]+2)%4);
    if(level===2) dirs.push((dirs[1]+2)%4);
    const route=dirs.map((d,i)=>[d,a+i+r(2)]);
    for(let i=2;i<route.length;i++) {
      const first=route[i-2][1], diff=1+r(level+1);
      route[i][1]=first+(first>diff && r(2)?-diff:diff);
    }
    const total=d=>route.reduce((s,[u,n])=>s+(d===u?n:(d+2)%4===u?-n:0),0);
    const answer=total(0)>0?(total(1)>0?1:7):(total(1)>0?3:5);
    return question({route},answer,[1,3,5,7]);
  }
  if(kind==='rank') {
    const count=level?24+r(56):8+r(10), front=level?8+r(count-15):2+r(count-3), shift=level?(level===2?3+r(5):1+r(2))*sign:0;
    const back=count-front+1;
    const answer=level===2?count:back+shift;
    return question({front,shift,...level===2?{back:back+shift}:{count}},answer,near(answer).filter(x=>x>0 && (level===2 || x<=count)));
  }
  if(kind==='seats') {
    const size=level+4, order=ids.slice(0,size);
     
    const chain=level && bit?[order[0],...mix(order.slice(1))]:level?mix(order):order;
    const links=chain.slice(1).map((id,i)=>{
      const gap=order.indexOf(id)-order.indexOf(chain[i]);
      return [chain[i],id,bit?mod(gap,size):gap];
    });
    const pos=bit&&level?order.indexOf(chain[level+1+r(3)]):bit?1+r(size-1):r(size);
    return question({bit,links:level?mix(links):links,anchor:bit?order[0]:null,pos},order[pos],order);
  }
  if(kind==='time') {
    const day=r(7), start=level===2?1260+r(180):r(1440);
    const delta=level===0?2+r(13):45+r(180)+(level===2?(1+r(5))*1440:0);
    const value=level===0?(day+delta)%7:mod(start+delta,level===1?1440:10080);
    if(level===2) {
       
      const wrongTime=mod(value%1440+pick([-60,60,-10,10]),1440);
      const at=(d,m)=>mod(Math.floor(value/1440)+d,7)*1440+m;
      return question({day,start,delta},value,[at(0,wrongTime),at(sign,value%1440),at(sign,wrongTime)]);
    }
    const offsets=level?[-60,60,-10,10]:[-1,1,-2,2];
    return question({day,start,delta},value,offsets.map(d=>mod(value+d,level?1440:7)));
  }
  if(kind==='sets') {
    const [x,y,z,w]=ids, last=level===2?w:z;
    const first=level?1:0, end=bit?2:0;  
    const clues=[[first,x,y],[end,y,z]];
    if(level===2) clues.splice(1,0,[0,y,z]), clues[2]=[end,z,w];
    const answer=[level?(bit?3:1):end,x,last];
    const others=range(4).filter(i=>i!==answer[0]).map(i=>[i,x,last]);
    return question({clues:mix(clues)},answer,others);
  }
  if(kind==='cube') {
     
    const net=mix([1,2,3,4,5,6]), face=r(6);
    let dice=net.slice();
    const moves=[];
    for(let i=0;i<level+(level===2?1:0);i++) {
      const d=pick(range(4).filter(d=>i===0 || d!==(moves[i-1]+2)%4));
      moves.push(d);
      const far=d+1, near=(d+2)%4+1;
      [dice[0],dice[far],dice[5],dice[near]]=[dice[near],dice[0],dice[far],dice[5]];
    }
    return question({net,moves,face:net[face]},level?dice[0]:net[[5,3,4,1,2,0][face]],net);
  }
  if(kind==='flip') {
    const patterns=['1110010000100001100010000','1000010000100001000011100','1110010100111001000010000','1000011000011000010000110'];
    let pixels=[...pick(patterns)];
    if(level) pixels[r(5)*5+4]='2';
    if(level===2) pixels[r(5)*5+3]='1';
    const flip=(h,v)=>range(25).map(i=>pixels[(v?4-Math.floor(i/5):Math.floor(i/5))*5+(h?4-i%5:i%5)]).join('');
    const views=[flip(false,false),flip(true,false),flip(false,true),flip(true,true)];
    if(new Set(views).size<4) return make(kind,level,r(2**32),bit);
    const source=views[r(4)];
    const rotate=s=>range(25).map(i=>s[(4-i%5)*5+Math.floor(i/5)]).join('');
    const turn=level===2?rotate:s=>s;
    return question({bit,source},turn(views[views.indexOf(source)^(bit?2:1)]),views.map(turn));
  }
  throw Error(kind);
}



const ink='#193f64', red='#a43224';
const svg=(w,h,body,label='')=>`<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" fill="${ink}" ${label?'role="img" aria-label="'+label+'"':'aria-hidden="true"'}>${body}</svg>`;
const text=(x,y,s,color=ink,size=16)=>`<text x="${x}" y="${y+5}" font-size="${size}" font-weight="600" text-anchor="middle" fill="${color}">${s}</text>`;
const line=(d,color=ink,width=2)=>`<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linejoin="round"/>`;
const circle=(x,y,r,fill='none',stroke=ink)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
const square=(x,y,n,fill='none')=>`<rect x="${x}" y="${y}" width="${n}" height="${n}" fill="${fill}" stroke="${ink}"/>`;
const join=xs=>xs.join('   ');
const shift=(x,y)=>mod(y-x+13,26)-13;
const clock=m=>[Math.floor(m/60)%24,m%60].map(x=>String(x).padStart(2,'0')).join(':');
function netPicture(net,highlight=[]) {
  return svg(144,110,[[1,1],[1,0],[2,1],[1,2],[0,1],[3,1]].map(([x,y],i)=>
    square(2+x*35,2+y*35,35,highlight.includes(net[i])?'#f9d690':i?'#fffaf0':'#d7e8f4')+text(20+x*35,20+y*35,net[i],ink,21)).join(''),net.join(', '));
}
function grid(source,axis) {
  const size=axis===undefined?65:90, cell=(size-10)/5;
  return svg(size,size,[...source].map((v,i)=>square(2+i%5*cell,2+Math.floor(i/5)*cell,cell,v==='1'?ink:'#fffdf7')+
    (v==='2'?circle(2+(i%5+.5)*cell,2+(Math.floor(i/5)+.5)*cell,cell*.29,red,red):'')).join('')+
    (axis===undefined?'':line(axis?'M2 87H82':'M87 2V82',red,3)),source.match(/...../g).join(' / '));
}
function plot(route,upto) {
  const pts=[[0,0]];
  for(const [d,n] of route) {
    const [x,y]=pts.at(-1);
    pts.push([x+[0,n,0,-n][d],y+[-n,0,n,0][d]]);
  }
  const limits=[0,1].map(i=>pts.map(p=>p[i]));
  const min=limits.map(v=>Math.min(...v)), span=limits.map((v,i)=>Math.max(...v)-min[i]);
  const scale=Math.min(170/span[0],76/span[1]);
  const path=pts.map(p=>p.map((v,i)=>[100,52][i]+(v-min[i]-span[i]/2)*scale));
  const [x,y]=path[upto];
  return svg(200,106,(upto?line('M'+path.slice(0,upto+1).join('L'),ink,3):'')+circle(...path[0],5,'white')+(upto?circle(x,y,5,red,red):''));
}
function seating(order,round,w,visible,pos=-1,live=false) {
  const size=order.length;
  const labels=order.map(v=>w.ids.split(' ')[v]);
  const points=order.map((v,i)=>{
    const t=2*Math.PI*i/size;
    return round?[50+36*Math.sin(t),50-36*Math.cos(t)]:[100*(i+.5)/size,50];
  });
  const ends=round?'':`<div class="rq-ends"><span>${w.left}</span><span>${w.right}</span></div>`;
  const table=round?svg(150,150,circle(75,75,31,'#eee4c9')+line('M59 85A19 19 0 1 1 91 85M81 81L91 85L95 74',ink,3)):'';
  const places=points.map(([x,y],i)=>{
    const label=visible.has(order[i])?labels[i]:'';
    const style=`style="left:${x}%;top:${y}%"`;
    if(live) return `<button type="button" class="rq-seat" ${style} aria-label="${i+1}" aria-expanded="false"></button>`;
    return `<span class="rq-seat${pos===i?' rq-mark':''}" ${style}>${label}</span>`;
  }).join('');
  return `<div class="rq-map">${ends}<div class="rq-${round?'round':'row'}">${table}${places}</div></div>`;
}
function circles(chain,id) {
  const [[type,x,y]]=chain, last=chain.at(-1), no=last[0]===2;
  const labels=[y,...chain.slice(1).map(a=>a[2])];
  if(no) labels.pop();
  if(!type) labels.unshift(x);
  const cx=no?67:60;
  let body=labels.map((v,i)=>circle(cx,57,22+16*i)+text(cx,47-i*16,id(v),ink,15)).join('');
  if(type) body+=circle(cx-31,61,23,'none',red)+text(cx-31,61,id(x),red,15)+circle(cx-14,59,3,red,red);
  if(no) body+=circle(156,57,31)+text(156,57,id(last[2]));
  return svg(no?193:120,114,body);
}
const ordinal=n=>n+(['th','st','nd','rd'][n%100>=11&&n%100<=13?0:n%10]||'th');
const math=s=>`<div class="rq-math">${s}</div>`;
const bullets=lines=>lines.length?'<ul class="rq-lines">'+lines.map(s=>'<li>'+s+'</li>').join('')+'</ul>':'';

function describe(q,w) {
  const {kind,level,choices,right,facts:f}=q, {bit}=f, answer=choices[right];
  const say=(key,...args)=>w[key].replace(/\{(\d+)\}/g,(_,i)=>args[i]);
  const id=i=>w.ids.split(' ')[i], list=(key,i)=>w[key].split(';')[i];
  const bold=v=>'<b>'+id(v)+'</b>', unit=(k,n)=>list(k,+(n!==1));
  const ord=n=>w.lang==='en'?ordinal(n):n;
  const value=x=>bit?letter(x):x;
  const letters=xs=>xs.map(letter).join(' ');
  const name=list('names',kinds.indexOf(kind));
  let ask='', clue='', figure='', options=choices.map(String), steps=[], frames=[],lines=[], note='';
  const loop=bit?w.az:'';
  const move=(a,b,n)=>say(n>0?'up':'down',value(a),value(b),Math.abs(n));
  const finish=(a,n)=>say(n>0?'goUp':'goDown',value(a),Math.abs(n),value(answer));
  if(kind==='series') {
    const ts=f.terms, gaps=ts.slice(1).map((v,i)=>v-ts[i]);
    if(bit) {
      gaps[0]=shift(ts[0],ts[1]);
      for(let i=1;i<4;i++) gaps[i]=Math.sign(gaps[0])*mod(gaps[i]*Math.sign(gaps[0]),26);
    }
    const step=level===2?2*gaps[3]-gaps[2]:gaps[0];
    ask=w['gap'+level]+' '+w.next;
    clue=join([...ts.map(value),'?']);
    note=loop;
    options=choices.map(value).map(String);
    steps=[move(ts[0],ts[1],gaps[0]),[
      say('sameGap',value(ts[1]),value(ts[2])),say('alternate',Math.abs(gaps[0]),Math.abs(gaps[1])),
      say('grow',gaps.map(Math.abs).join(', '),Math.abs(gaps[1]-gaps[0]),Math.abs(step))
    ][level],finish(ts[4],step)];
    frames[1]=math(join(gaps.map(signed)));
  }
  if(kind==='code') {
    ask=say('code'+bit,letters(f.input));
    clue=say('example',letters(f.source),letters(f.target));
    note=w.az;
    options=choices.map(letters);
    const shifts=f.source.map((x,i)=>shift(x,f.target[i]));
    const work=(xs,ys,dir)=>'<div class="rq-math rq-columns">'+xs.map((x,i)=>
      `<span>${letter(x)}<small>${Math.abs(shifts[i])} ${dir*shifts[i]>0?w.plus:w.minus}</small>${letter(ys[i])}</span>`).join('')+'</div>';
    steps=[say(shifts[0]>0?'up':'down',letter(f.source[0]),letter(f.target[0]),Math.abs(shifts[0])),
      say(bit?'undo':'apply',letters(f.input)),say('readCode',letters(answer))];
    frames=[work(f.source,f.target,1),work(f.input,answer,bit?-1:1)];
  }
  if(kind==='pair') {
    const {x,y}=f;
    ask=say('pair'+bit+level,value(x[2]));
    note=loop;
    clue=join(x.map((v,i)=>value(v)+' → '+(i===2?'?':value(y[i]))));
    const m=(y[1]-y[0])/(x[1]-x[0]), c=y[0]-m*x[0];
    if(bit) {
      const first=shift(x[0],y[0]), next=shift(x[2],answer);
      const n=mod(x[2]-x[1],26);
      steps=level===2?[move(x[0],x[1],mod(x[1]-x[0],26)),move(y[0],y[1],-mod(x[1]-x[0],26)),
        say('reverse',letter(x[1]),letter(x[2]),n),finish(y[1],-n)]:
        [move(x[0],y[0],first),level?say('pairStep',Math.abs(next)-1,Math.abs(next)):say('sameGap',letter(x[1]),letter(y[1])),finish(x[2],next)];
      options=choices.map(letter);
    } else if(level===2) {
      steps=[say('factor',x[1]-x[0],y[1]-y[0],m),say('extra',x[0]+' × '+m,x[0]*m,c,y[0]),say('finishPair',x[2],answer)];
      frames=[math((y[1]-y[0])+' ÷ '+(x[1]-x[0])+' = '+m),'',math(x[2]+' × '+m+' + '+c+' = '+answer)];
    } else {
      const rule=level?'multiply':'add';
      steps=[say(rule,x[0],y[0],level?m:c),w.checkPair,say('finishPair',x[2],answer)];
      frames=x.map((v,i)=>math(v+(level?' × '+m:' + '+c)+' = '+(y[i]??answer)));
    }
  }
  if(kind==='odd') {
    ask=say(level===2?'odd1':'odd0',f.divisor,f.rem);
    const calc=v=>v+' = '+Math.floor(v/f.divisor)+' × '+f.divisor+' + '+v%f.divisor;
    steps=[say('divide',choices[0],f.divisor),say('common',f.rem),say('different',answer,answer%f.divisor)];
    frames=[math(calc(choices[0])),math(choices.slice(1).map(calc).join('<br>'))];
  }
  if(kind==='family') {
    const {child,edges,sibling,who}=f;
    const [,p]=edges.find(e=>e[0]===child), [via,g,sex]=edges.find(e=>e[0]!==child);
    const kin=([x,y,z])=>say('kin'+z,bold(x),bold(y));
    const sib=sibling?kin([p,sibling[1],sibling[2]+2]):'';
    lines=edges.map(kin);
    if(sib) lines.push(sib);
    ask=say('relation',id(who),id(child));
    options=choices.map(i=>list('roles',i));
    const tree=(showG,showS)=>svg(144,100,
      line('M42 60V78'+(showG?'M42 39V24H74V18':'')+(showS&&showG?'M74 24H107V39':'')+(showS&&!showG?'M54 49H95':''))+
      [[child,42,88],[p,42,49],...showG?[[g,74,9]]:[],...showS?[[sibling[1],107,49]]:[]]
        .map(([v,x,y])=>text(x,y,id(v),who===v?red:ink,17)).join(''));
    steps=[kin(edges.find(e=>e[0]===child)),...(sibling?[sib]:[]),
      ...(who===g?[via===p?kin([p,g,sex]):say('shared',bold(via),bold(p),bold(g),list('parent',sex))]:[]),
      say(answer%2?'relativeF':'related',bold(who),bold(child),list('relative',answer))];
    frames=[tree(false,false),...(sibling?[tree(false,true)]:[]),tree(who===g,!!sibling)];
  }
  if(kind==='path') {
    ask=w.path;
    const dir=d=>list(w.lang==='tr'?'dirs':'dirsLow',2*d);
    lines=f.route.map(([d,n])=>say('travel',n,dir(d),unit('unit',n)));
    options=choices.map(i=>list('dirs',i));
    steps=[w.north];
    frames=[plot(f.route,0)];
    for(let i=0;i<Math.min(2,f.route.length);i++) {
      const [d,n]=f.route[i], opp=f.route[i+2];
      if(opp) {
        const [u,m]=opp;
        steps.push(say('cancel',Math.max(n,m),Math.min(n,m),Math.abs(n-m),dir(n>m?d:u),dir(n>m?u:d)));
      } else steps.push(say('draw',n,dir(d),unit('unit',n)));
      frames.push(plot(f.route,opp?3+i:(level?f.route.length:i+1)));
    }
    steps.push(say('end',list('dirsLow',answer)));
  }
  if(kind==='rank') {
    const {front,shift,count,back}=f, k=Math.abs(shift), now=front-shift;
    if(count) lines.push(say('queue',count));
    lines.push(say('front',ord(front)));
    if(k) lines.push(say(shift>0?'forward':'back',k,unit('places',k)));
    if(back) lines.push(say('rear',ord(back)));
    ask=level===2?w.total:w.rank;
    if(k) {
      steps.push(say('now',ord(now)));
      frames.push(math(front+(shift>0?' − ':' + ')+k+' = '+now));
    }
    steps.push(now===2?w.oneAhead:say('ahead',now-1));
    frames.push(math(now+' − 1 = '+(now-1)));
    if(back) {
      steps.push(say('sum',back,answer));
      frames.push(math((now-1)+' + '+back+' = '+answer));
    } else {
      steps.push(say('behind',count-now),say('fromBack',ord(answer)));
      frames.push(math(count+' − '+now+' = '+(count-now)));
    }
  }
  if(kind==='seats') {
    const {links,anchor,pos}=f, size=links.length+1;
    const seats=n=>unit('seatUnit',n);
    ask=bit?say('round',pos,seats(pos),id(anchor)):say('row',ord(pos+1));
    lines=links.map(([x,y,d])=>say(bit?'clockwise':d>0?'rightOf':'leftOf',bold(y),bold(x),Math.abs(d),seats(Math.abs(d))));
    options=choices.map(id);
     
    const chain=[], left=links.slice();
    let at=anchor??links.find(([x])=>!links.some(([,y])=>x===y))[0];
    const places=new Map([[at,0]]);
    while(left.length) {
      const i=left.findIndex(([a,b])=>a===at||b===at);
      const [x,y,d]=left.splice(i,1)[0], other=at===x?y:x;
      const gap=bit?mod(at===x?d:-d,size):at===x?d:-d;
      chain.push([at,other,gap]);
      places.set(other,places.get(at)+gap);
      at=other;
    }
    const position=v=>bit?mod(places.get(v),size):places.get(v);
    const order=[...places.keys()].sort((a,b)=>position(a)-position(b));
    figure=seating(order,bit,w,new Set(),-1,true);
    note=w.note;
    const seen=new Set();
    function place(count) {
      const group=chain.splice(0,count);
      const [a,b,d]=group[0], k=Math.abs(d);
      if(!seen.size) {
        if(bit) steps.push(say('clockStart',bold(a),d,seats(d),bold(b)));
        else steps.push(say(k===1?'adjacent':'pairSeat',bold(d>0?a:b),bold(d>0?b:a),k-1,seats(k-1)));
      } else if(count===1) {
        steps.push(say(bit?'bySteps':d<0?'goLeft':'goRight',k,seats(k),bold(a),bold(b)));
      } else {
        const [,y,n]=group[1];
        const distance=t=>bit?t:say(t<0?'toLeft':'toRight',Math.abs(t));
        steps.push(say(bit?'moveTwo':'rowTwo',bold(a),distance(d),bold(b),distance(n),bold(y)));
      }
      for(const [x,y] of group) {seen.add(x); seen.add(y);}
      frames.push(seating(order,bit,w,seen));
    }
    place(1);
    place(links.length===5?2:1);
    place(chain.length);
    steps.push(bit?say('roundEnd',pos,seats(pos),bold(anchor),bold(answer)):say('rowEnd',bold(answer),pos+1));
    frames.push(seating(order,bit,w,seen,pos));
  }
  if(kind==='time') {
    const {day,start,delta}=f, days=i=>list('days',i%7);
    const date=m=>days(day+Math.floor(m/1440))+' '+clock(m);
    const d=Math.floor(delta/1440), min=delta%1440, h=Math.floor(min/60);
    ask=[say('weekday',days(day),delta),say('clock',clock(start),min),say('both',days(day),clock(start),d,unit('dayUnit',d),min)][level];
    options=choices.map([days,clock,date][level]);
    if(!level) {
      const rest=delta%7;
      steps=[say('startDay',days(day)),rest?(delta<7?say('shortWeek',delta):say('weeks',rest,unit('dayUnit',rest))):
        delta===7?w.oneWeek:say('fullWeek',delta/7,unit('weekUnit',delta/7)),rest?say('land',days(day),days(answer)):say('backDay',days(day))];
      if(delta>=7) frames[1]=math(delta+' = '+Math.floor(delta/7)+' × 7'+(rest?' + '+rest:''));
      frames[2]=math(range((rest||7)+1).map(i=>days(day+i)).join(' → '));
    } else {
      const finish=clock(start+min);
      const addMinutes=n=>n===0?say('noMinutes',finish):n===1?say('oneMinute',finish):say('addMin',n,finish);
      if(h) {
        steps=[say('minutes',min),say('addHours',clock(start),clock(start+60*h)),addMinutes(min%60)];
        frames=[math(min+' '+list('short',1)+' = '+h+' '+list('short',0)+' '+min%60+' '+list('short',1))];
      } else {
        const toHour=60-start%60;
        steps=[say('underHour',clock(start)),say('toHour',toHour,clock(start+toHour)),
          min<toHour?say('stayHour',min,finish):addMinutes(min-toHour)];
      }
      if(level===2) {
        const extra=+(start+min>=1440);
        steps.push(extra?say('midnight',days(day+d+1)):say('sameDay',d,unit('dayUnit',d),days(day+d)));
        frames[3]=math(days(day)+' → '+days(day+d)+(extra?' → '+days(day+d+1):''));
      }
    }
  }
  if(kind==='sets') {
    const statement=([type,x,y])=>say(['all','some','none','outside'][type],id(x),id(y));
    const ordered=[], left=f.clues.slice();
    while(left.length) ordered.push(left.splice(left.findIndex(c=>!left.some(a=>a[2]===c[1])),1)[0]);
    lines=f.clues.map(statement);
    ask=w.sets;
    options=choices.map(statement);
    steps=ordered.map(([type,a,b])=>say(['inside','point','apart'][type],bold(a),bold(b)));
    steps.push(options[right]);
    frames=ordered.map((_,i)=>circles(ordered.slice(0,i+1),id));
  }
  if(kind==='cube') {
    const {net,moves,face}=f;
    ask=say(level?'cube1':'cube0',level?net[0]:face);
    figure=netPicture(net);
    clue=join(moves.map(d=>arrow[d]));
    const pairs=[[0,5],[1,3],[2,4]].map(([i,j])=>[net[i],net[j]]);
    let top=net[0], sides=net.slice(1,5);
    const cross=()=>svg(100,94,[[1,1],[1,0],[2,1],[1,2],[0,1]].map(([x,y],i)=>
      square(5+x*30,2+y*30,30,i?'#fffaf0':'#f9d690')+text(20+x*30,17+y*30,[top,...sides][i])).join(''));
    steps=[say('fold',top)];
    frames=[cross()];
    if(level<2) {
      steps.push(say('bottom',net[5],net[0]));
      frames.push(netPicture(net,[net[0],net[5]]));
    }
    if(!level) {
      steps.push(say('opposite',face,answer));
      frames.push(netPicture(net,[face,answer]));
    }
    for(const d of moves) {
      const near=(d+2)%4,next=sides[near];
      sides[d]=top;
      sides[near]=pairs.find(p=>p.includes(top)).find(v=>v!==top);
      top=next;
      steps.push(say('roll',list('sides',d),list('sides',near),top));
      frames.push(cross());
    }
  }
  if(kind==='flip') {
    ask=level===2?w['reflect'+bit]+' '+w.turn:w['flip'+bit];
    figure=grid(f.source,bit);
    options=choices.map(x=>grid(x));
    const rows=f.source.match(/...../g);
    const reflected=(bit?rows.reverse():rows.map(r=>[...r].reverse().join(''))).join('');
    steps=[w['swap'+bit],w['edge'+bit],w['rest'+bit]];
    frames=[figure,grid([...reflected].map((v,i)=>(bit?i<5:i%5===0)?v:'0').join('')),grid(reflected)];
    if(level===2) {steps.push(w.turned);frames.push(grid(answer));}
  }
  return {kind,name,ask,clue,figure,options,right,steps,frames,lines,note,
    labels:kind==='seats'?[...new Set(f.links.flatMap(a=>a.slice(0,2)))].map(id).sort():[]};
}

function stem(v,live=false) {
  const title=live?'<h2 tabindex="-1">'+v.ask+'</h2>':'<p>'+v.ask+'</p>';
  const hints=bullets(v.lines);
  const note=v.note&&(live||!v.labels.length)?'<div class="rq-note">'+v.note+'</div>':'';
  const picture=live?v.figure:v.figure.replaceAll('<button ','<span ').replaceAll('</button>','</span>');
  const data=v.clue?'<p class="rq-data">'+v.clue+'</p>':'';
  return v.labels.length?title+picture+note+hints:hints+title+picture+data+note;
}
function exercise(view) {
  return `<div class="rq-stem">${stem(view,true)}</div>
    <div class="rq-answers">${view.options.map((v,i)=>`<button type="button"><small>${i+1}</small><span>${v}</span></button>`).join('')}</div>`;
}
function solution(view) {
  return '<ol class="rq-'+view.kind+'-steps">'+view.steps.map((step,i)=>'<li><div>'+step+'</div>'+(view.frames[i]||'')+'</li>').join('')+'</ol>';
}
function worksheet(w,ui,title,seed) {
  const sheets=range(30).map(i=>describe(make(kinds[i%12],Math.floor(i/12),seed+7919*i),w));
   
  const page=(heading,rows)=>`<section><h2>${heading}</h2><div>${range(3).map(col=>
    '<div>'+rows.slice(col*10,col*10+10).map((row,i)=>'<div><b>'+(10*col+i+1)+'.</b> '+row+'</div>').join('')+'</div>'
  ).join('')}</div></section>`;
  const pictures=v=>v.figure.replaceAll('<button ','<span ').replaceAll('</button>','</span>');
  const questions=sheets.map(v=>pictures(v)+v.lines.join(' ')+' '+v.ask+' <strong>'+v.clue+'</strong> '+
    (v.labels.length?'':v.note)+'<div>'+v.options.map((o,i)=>`<span>${i+1}) ${o}</span>`).join(' ')+'</div>');
  const answers=sheets.map(v=>{
    const diagram=v.frames.findLast(s=>s && !s.includes('rq-math'))||'';
    const work=v.frames.filter(s=>s?.includes('rq-math')).at(-1)||'';
    return `<strong>${v.right+1}) ${v.options[v.right]}</strong>${diagram||work}<div>${v.kind==='sets'?'':v.steps.at(-1)}</div>`;
  });
  return page(title,questions)+page(ui.key,answers);
}

const el=id=>document.getElementById(id);
const cfg=JSON.parse(el('cfg').textContent), {w,ui}=cfg;
const topic=el('rq-topic'), level=el('opt'), task=el('rq-task'), result=el('rq-result');
const next=el('rq-next'), timer=el('rq-timer'), board=el('rq-board');
const key='solicards-reasoning-2-'+Soli.edition;
const retry=el('rq-retry');
let picks=[], review=null, seat=null;
const number=()=>review?review[index]:index;
const current=()=>make(...plan[number()]);
function storageKey() {
  const local=new Date();
  const day=new Date(local.getTime()-local.getTimezoneOffset()*60000).toISOString().slice(0,10);
  return key+(date===day?'':'-archive');
}
let date='', index=0, previousLevel, plan, view, chosen, timed=false, interval, bag=[], historyOfClues=[];
let question, own;  
const challenge=Soli.challenge(cfg,'reasoning',()=>({started:index>0||chosen!=null,resume:own?()=>practice():null}));
const rand=n=>Math.floor(Math.random()*n);
function tick() {
  clearInterval(interval);
  timer.disabled=chosen!=null;
  timer.setAttribute('aria-pressed',String(timed));
  if(!timed || chosen!=null) return;
  const start=performance.now();
  function write() {
    const s=Math.floor((performance.now()-start)/1000);
    Soli.write(timer.lastElementChild,Math.floor(s/60)+':'+String(s%60).padStart(2,'0'));
  }
  write();
  interval=setInterval(write,1000);
}
function show(q,focus) {
  question=q;
  chosen=null;
  Soli.round?.();
  seat=null;
  view=describe(q,w);
  result.hidden=true;
  task.innerHTML=exercise(view);
  el('rq-index').textContent=date?(review?ui.review+' ':'')+(index+1)+' / '+(review?.length??10):'';
  el('day').setAttribute('aria-pressed',String(!!date));
  el('new').textContent=date?ui.free:ui.next;
  topic.disabled=level.disabled=!!date;
  if(date) level.value=String(q.level);
  topic.hidden=!!date && !document.body.classList.contains('embed');
  tick();
  if(focus) {
    task.querySelector('h2').focus({preventScroll:true});
    board.scrollIntoView({block:board.offsetHeight>innerHeight?'end':'nearest'});
  }
}
function practice(focus=true) {
  if(date) {
    date=''; review=null; level.value=previousLevel; challenge('');
    if(own?.topic===topic.value) {
      const {q,notes,pick}=own;
      show(q,focus);
      task.querySelectorAll('.rq-seat').forEach((b,i)=>{b.textContent=notes[i];});
      if(pick!=null) answer(pick,true);
      return;
    }
  }
  if(!bag.length) {
    bag=shuffle(kinds,rand);
    if(w.names.split(';')[kinds.indexOf(bag.at(-1))]===view?.name) bag.reverse();
  }
  const kind=topic.value||bag.pop();
  let q, signature;
  for(let i=0;i<30;i++) {
    q=make(kind,+level.value,rand(2**32));
    const {ask,clue,figure,lines}=describe(q,w);
    signature=ask+lines.join()+clue+figure+(kind==='odd'?q.choices.join():'');
    if(!historyOfClues.includes(signature)) break;
  }
  historyOfClues=[signature,...historyOfClues.slice(0,19)];
  show(q,focus);
}
function today() {
  if(!date) {
    previousLevel=level.value;
    if(question) own={q:question,topic:topic.value,pick:chosen,notes:[...task.querySelectorAll('.rq-seat')].map(b=>b.textContent)};
  }
  date=Soli.dealDate();
  const url=new URL(location.href);
  url.searchParams.set('daily','');
  if(url.searchParams.has('date')) url.searchParams.set('date',date);
  history.replaceState(history.state,'',url);
  plan=daily(date);
  index=0;
  picks=[];
  review=null;
   
  const kept=slot=>{try {return JSON.parse(Soli.store.getItem(slot));} catch {}};
  const saved=[storageKey(),key].map(kept).find(s=>s?.date===date);
  const valid=i=>Number.isInteger(i)&&i>=0&&i<4;
  if(Array.isArray(saved?.picks) && saved.picks.length<=10 && saved.picks.every(valid)) {
    picks=saved.picks;
    if(picks.length===10 && Array.isArray(saved.review) && saved.review.length && saved.review.length<=10 &&
      saved.review.every(i=>Number.isInteger(i)&&i>=0&&i<10)) review=saved.review;
    const limit=review?.length??10;
    if(Number.isInteger(saved.index) && saved.index>=0 && saved.index<limit &&
      (review || picks.length===saved.index+Number(valid(saved.chosen)))) index=saved.index;
    else {picks=[];review=null;}
  }
  show(current(),false);
  if(valid(saved?.chosen) && (review||picks[index]===saved.chosen)) answer(saved.chosen,true);
  challenge(date);
}
function save() {
  try {Soli.store.setItem(storageKey(),JSON.stringify({date,index,picks,review,chosen}));} catch {}
}
function missed() {
  return picks.flatMap((pick,i)=>make(...plan[i]).right===pick?[]:[i]);
}
function closeNotes() {
  task.querySelector('.rq-pencil')?.remove();
  seat?.setAttribute('aria-expanded','false');
  seat=null;
}
function pencil(button) {
  const same=seat===button;
  closeNotes();
  if(same) return;
  seat=button;
  seat.setAttribute('aria-expanded','true');
  const box=document.createElement('div');
  box.className='rq-pencil';
  for(const label of [...view.labels,'']) {
    const b=document.createElement('button');
    b.type='button';
    b.textContent=label||w.erase;
    b.onclick=()=>{
      for(const other of task.querySelectorAll('.rq-seat')) if(other.textContent===label) other.textContent='';
      seat.textContent=label;
      seat.focus({preventScroll:true});
      closeNotes();
    };
    box.append(b);
  }
  task.querySelector('.rq-map').after(box);
  box.firstChild.focus({preventScroll:true});
}
function answer(i,restore=false) {
  if(chosen!=null) return;
  if(!restore) Soli.played();
  if(!restore) Soli.told?.(i===view.right);
  chosen=i;
  tick();
  closeNotes();
  for(const b of task.querySelectorAll('.rq-seat')) b.disabled=true;
  task.querySelector('.rq-map + .rq-note')?.remove();
  task.querySelectorAll('.rq-answers button').forEach((b,j)=>{
    b.disabled=true;
    if(j===view.right || j===i) {
      b.className=j===view.right?'rq-yes':'rq-no';
      b.querySelector('small').textContent=j===view.right?'✓':'×';
    }
  });
  if(date && !review) picks[index]=i;
  const last=date && index===(review?.length??10)-1;
  const errors=last?missed():[];
  retry.hidden=!errors.length;
  const summary=last?'<p>'+ui.done+' '+ui.count.replace('{}',10-errors.length)+'</p>':'';
  result.hidden=false;
  result.firstElementChild.innerHTML=`<strong>${i===view.right?ui.yes:ui.no} <span>${view.options[view.right]}</span></strong>${solution(view)}${summary}`;
  next.textContent=last?ui.free:ui.next;
  if(date && !restore) {
    save();
    if(last&&!review) Soli.finish('reasoning',date);
  }
  if(!restore) {
    next.focus({preventScroll:true});
    result.scrollIntoView({block:'nearest'});
  }
}
task.onclick=e=>{
  const place=e.target.closest('.rq-seat');
  if(place && chosen==null) return pencil(place);
  const button=e.target.closest('.rq-answers button');
  if(button) answer([...task.querySelectorAll('.rq-answers button')].indexOf(button));
};
timer.onclick=()=>{timed=!timed;tick();};
retry.onclick=()=>{
  review=missed();
  index=0;
  show(current(),true);
  save();
};
next.onclick=()=>{
  if(date && index<(review?.length??10)-1) {index++;show(current(),true);save();}
  else practice();
};
el('new').onclick=()=>practice();
el('day').onclick=()=>date===Soli.dealDate()?practice():today();
topic.onchange=level.onchange=()=>practice();
document.querySelectorAll('[data-topic]').forEach(a=>a.onclick=e=>{
  e.preventDefault();
  topic.value=a.dataset.topic;
  practice();
});
document.addEventListener('keydown',e=>{
  if(seat && e.key==='Escape') {seat.focus();closeNotes();return;}
  if(e.ctrlKey||e.altKey||e.metaKey||e.repeat||e.target.closest('select,input,textarea,dialog')||document.querySelector('dialog[open]')) return;
  if(/^[1-4]$/.test(e.key)) answer(+e.key-1);
});
if(el('rq-print')) {
  const printout=el('rq-printout');
  addEventListener('beforeprint',()=>{printout.innerHTML=worksheet(w,ui,document.querySelector('h1').textContent,rand(2**32));});
  el('rq-print').onclick=()=>window.print();
}
if(new URLSearchParams(location.search).has('daily')) today();
else practice(false);

})();