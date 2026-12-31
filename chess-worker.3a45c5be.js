 
(() => {
  function method(target,name,value) {
    if (!target[name]) Object.defineProperty(target,name,{value,writable:true,configurable:true});
  }
  function at(index) {
    const n=Math.trunc(index)||0, i=n<0 ? this.length+n : n;
    if (i>=0 && i<this.length) return this[i];
  }
  for (const prototype of [Array.prototype,String.prototype,Object.getPrototypeOf(Uint8Array.prototype)]) {
    method(prototype,'at',at);
    if (prototype===String.prototype) continue;
    method(prototype,'findLastIndex',function(test,that) {
      for (let i=this.length-1;i>=0;i--) if (test.call(that,this[i],i,this)) return i;
      return -1;
    });
    method(prototype,'findLast',function(test,that) {
      const i=this.findLastIndex(test,that);
      if (i>=0) return this[i];
    });
  }
  method(String.prototype,'replaceAll',function(find,put) {
    return this.replace(find instanceof RegExp ? find : new RegExp(String(find).replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'g'),put);
  });
  if (globalThis.Element) {
    for (const prototype of [Element.prototype,Document.prototype,DocumentFragment.prototype]) method(prototype,'replaceChildren',function(...nodes) {
      while (this.lastChild) this.removeChild(this.lastChild);
      this.append(...nodes);
    });
    method(Element.prototype,'getAnimations',()=>[]);
  }
  if (typeof Intl!=='undefined' && !Intl.Segmenter) Intl.Segmenter=class { segment(text) { return [...text].map(segment=>({segment})); } };
  method(Object,'hasOwn',(o,k)=>Object.prototype.hasOwnProperty.call(o,k));
   
  method(globalThis,'structuredClone',value=>{
    const copies=new Map();
    function copy(x) {
      if (!x || typeof x!=='object') return x;
      if (copies.has(x)) return copies.get(x);
      if (ArrayBuffer.isView(x) || x instanceof ArrayBuffer) return x.slice();
      const out=Array.isArray(x)?new Array(x.length):{};
      copies.set(x,out);
      for (const k of Object.keys(x)) out[k]=copy(x[k]);
      return out;
    }
    return copy(value);
  });
})();
importScripts('/chess-rules.b0b48a9d.js');
 
var Player = (C => {
  const {from,to,promo,check,after,attacked,squares}=C;
  const book=[
    'e2e4 e7e5 g1f3 b8c6 f1b5 a7a6 b5a4 g8f6',
    'e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 c2c3 g8f6',
    'e2e4 e7e5 g1f3 g8f6 f3e5 d7d6',
    'e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4 g8f6',
    'e2e4 c7c5 g1f3 b8c6 d2d4 c5d4',
    'e2e4 e7e6 d2d4 d7d5 b1c3 g8f6',
    'e2e4 c7c6 d2d4 d7d5 b1c3 d5e4',
    'd2d4 d7d5 c2c4 e7e6 b1c3 g8f6',
    'd2d4 g8f6 c2c4 g7g6 b1c3 f8g7',
    'd2d4 g8f6 c2c4 e7e6 b1c3 f8b4',
    'd2d4 d7d5 g1f3 g8f6 c1f4 e7e6',
    'c2c4 e7e5 b1c3 g8f6 g2g3 d7d5',
    'g1f3 d7d5 d2d4 g8f6 c2c4 e7e6'
  ].map(line=>line.split(' '));
  const mate=30000, price=[0,100,320,335,510,940,20000], weight=[0,0,1,1,2,4,0];
   
   
  const board=half=>[null,...half.map(t=>Int16Array.from({length:128},(_,i)=>i&8||i>127?0:t[(i>>4)*4+Math.min(i&7,7-(i&7))]))];
  const middle=board([
    [0,0,0,0,34,54,59,13,52,67,70,63,52,56,73,89,72,82,88,104,80,69,81,80,72,72,66,78,0,0,0,0],
    [308,274,308,311,307,310,312,303,289,310,316,320,303,318,317,331,310,324,317,344,309,320,311,318,304,308,316,305,279,309,304,309],
    [299,297,272,296,296,318,302,298,288,294,295,288,298,285,299,306,292,296,299,317,294,299,302,305,295,305,298,291,309,293,294,293],
    [363,356,381,391,338,361,373,368,377,372,380,376,380,362,371,375,367,366,379,369,375,372,370,372,367,368,374,371,378,373,370,370],
    [786,788,801,788,795,805,814,796,794,797,797,798,787,798,800,802,803,797,804,807,808,801,805,800,800,793,790,800,785,794,801,800],
    [10,33,-1,29,-5,5,9,-39,-2,-3,-3,-11,-2,-2,2,-12,-1,3,-6,-2,1,1,-3,3,-6,1,0,2,1,1,0,0]]), ending=board([
    [0,0,0,0,98,114,97,98,101,93,88,89,94,107,71,72,105,116,105,91,134,118,107,95,136,134,120,105,0,0,0,0],
    [209,181,209,211,215,213,212,214,205,214,226,209,223,207,220,247,214,227,218,209,218,208,207,229,207,215,215,210,200,212,210,217],
    [240,243,206,241,243,232,247,248,240,243,255,258,247,236,248,254,247,243,240,249,245,249,250,255,237,245,245,244,241,235,239,239],
    [364,401,383,372,380,377,391,381,379,376,379,377,391,387,386,387,365,384,386,377,385,383,376,384,370,369,380,395,385,394,382,381],
    [763,769,769,740,765,767,772,769,767,766,769,769,771,768,766,768,772,777,772,773,770,769,771,769,771,768,763,769,747,761,771,769],
    [-10,-15,-4,-7,-1,-2,2,11,-7,-9,11,16,-19,-4,21,44,-9,-17,2,21,-5,1,-5,13,-1,0,-12,-9,5,6,2,-17]]);
   
   
  const free=[[0,0],[1,-15],[-4,-22],[-25,27],[4,14],[2,80],[31,159],[0,0]], twice=[7, -59], alone=[-21, 15],
    open=[53, 25], half=[30, 27], cover=[25, -12], pair=[66, 11], first=22;
   
  const own=new Int8Array(10), other=new Int8Array(10), low=new Int8Array(10), high=new Int8Array(10), men=new Uint8Array(32);
  function evaluate(s) {
    const b=s.b; let m=0,e=0,phase=0,bishops=0,blacks=0,n=0,white=0,black=0;
    own.fill(0); other.fill(0); low.fill(8); high.fill(-1);
    for(let i=0;i<120;i++) {
      if(i&8) { i+=7; continue; }
      const v=b[i]; if(!v) continue;
      if(v>0) {
        m+=middle[v][i]; e+=ending[v][i]; phase+=weight[v];
        if(v===1) { const x=(i&7)+1; own[x]++; if(low[x]>i>>4) low[x]=i>>4; men[n++]=i; }
        else { if(v===3) bishops++; if(v===4) men[n++]=i; if(v<6) white++; }
      } else {
        m-=middle[-v][i^112]; e-=ending[-v][i^112]; phase+=weight[-v];
        if(v===-1) { const x=(i&7)+1; other[x]++; if(high[x]<i>>4) high[x]=i>>4; men[n++]=i; }
        else { if(v===-3) blacks++; if(v===-4) men[n++]=i; if(v>-6) black++; }
      }
    }
    const add=(p,[x,y])=>{ m+=p*x; e+=p*y; };
    let pawns=0, pawns2=0;
    for(let x=1;x<9;x++) { pawns+=own[x]; pawns2+=other[x]; const d=Math.max(0,own[x]-1)-Math.max(0,other[x]-1); if(d) add(d,twice); }
    while(n) {
      const i=men[--n], x=(i&7)+1, y=i>>4;
      switch(b[i]) {
        case 1: if(high[x-1]<=y&&high[x]<=y&&high[x+1]<=y) add(1,free[y]); if(!own[x-1]&&!own[x+1]) add(1,alone); break;
        case -1: if(low[x-1]>=y&&low[x]>=y&&low[x+1]>=y) add(-1,free[7-y]); if(!other[x-1]&&!other[x+1]) add(-1,alone); break;
        case 4: if(!own[x]) add(1,other[x]?half:open); break;
        case -4: if(!other[x]) add(-1,own[x]?half:open);
      }
    }
    let d=0;
    for(let k=15;k<18;k++) { if(b[s.w+k]===1) d++; if(b[s.k-k]===-1) d--; }
    if(d) add(d,cover);
    d=(bishops>1)-(blacks>1); if(d) add(d,pair);
    if(phase>24) phase=24;
    let v=(m*phase+e*(24-phase))/24;
     
    if(!white&&!pawns||!black&&!pawns2) {
      const p=black||pawns2?-1:1, k=p>0?s.k:s.w, x=k&7, y=k>>4;
      v+=p*(10*(Math.max(3-x,x-4)+Math.max(3-y,y-4))+4*(14-Math.abs((s.w&7)-(s.k&7))-Math.abs((s.w>>4)-(s.k>>4))));
    }
    return Math.round(v*s.turn)+first;
  }
  function hash(s) {
    let h=32*s.ep+16*s.turn+s.mask;
    for(const i of squares) if(s.b[i]) h=Math.imul(h^((i<<4)+s.b[i]),16777619);
    return h;
  }
   
   
   
   
   
   
   
   
  const levels=[null,
    {depth:1,miss:1,later:1,slips:.82,luck:470,greed:60,book:2},
    {depth:1,miss:1,later:1,slips:.7,luck:393,greed:60,book:2},
    {depth:1,miss:1,later:1,slips:.555,luck:319,greed:60,book:2},
    {depth:1,miss:.98,later:1,slips:.31,luck:261,greed:60,book:2},
    {depth:1,miss:.83,later:.95,slips:.07,luck:202,greed:52,book:2},
    {depth:1,miss:.55,later:.84,luck:151,greed:36,book:4},
    {depth:2,miss:.36,later:.56,luck:109,greed:18,book:4},
    {depth:2,miss:.145,later:.28,luck:73,greed:8,book:6},
    {depth:3,positions:7500,miss:.06,later:.16,luck:48,greed:4,book:8},
    {depth:4,positions:12000,miss:.03,later:.1,luck:35,book:8}
  ];
  const teacher={depth:40,positions:120000};  
  function search(s,level,{rng=Math.random,ms=1900,limit=Infinity,history=[],line=[],last=0,useBook=true,forced=0,skip=[],...own}={}) {
    const {depth,positions:enough=Infinity,miss=0,later=0,slips=0,luck:noise=0,greed=0,book:known=0}={...(level>0?levels[level]:level||teacher),...own};
    let list=C.moves(s);
    if(skip.length) list=list.filter(m=>!skip.includes(m));
    if(useBook&&line.length<known&&s.full<=4) {
      const choices=book.filter(b=>b.length>line.length&&line.every((m,i)=>b[i]===m));
      const pick=choices[Math.floor(rng()*choices.length)]?.[line.length];
      const move=list.find(m=>C.uci(m)===pick);
      if(move) return {move};
    }
    const deadline=Date.now()+ms, stop={}, table=new Map(), killers=[],historyScore=new Int32Array(16384);
    const stack=[],path=[last], dice=miss?Float32Array.from({length:4096},rng):null;
     
    function overlooked(pos,m,ply) {
      const i=from(m),j=to(m),a=Math.abs(pos.b[i]),before=to(path[ply]||0),dx=Math.abs((i&7)-(j&7)),dy=Math.abs((i>>4)-(j>>4)),far=Math.max(dx,dy);
      let v=a===1?.45:a===2?.75:a===6?.3:far>3||dx&&dy&&far>2?1:far>1?.8:.45;
      if(a>3&&(j>>4)===(pos.turn>0?7:0)) v*=1.3;  
      if(path[ply]&&(i===before||j===before)) v*=Math.abs(pos.b[j])===5?.25:.5;
      if(!ply) return !!pos.b[j]&&dice[(m*31)&4095]<Math.max(far>2?.4*v*miss:0,slips*(j===before?.45:far>1?1:.75));
      return dice[(m*31+ply*977)&4095]<v*(ply>1?later:miss);
    }
    let nodes=0,answer={move:list[0],score:0,depth:0},root;
    function neg(pos,d,alpha,beta,ply) {
       
      if(++nodes>limit || answer.depth&&(nodes>enough || nodes%256===0&&Date.now()>=deadline)) throw stop;
      const inCheck=check(pos),q=d<=0;
      if(ply>=50) return evaluate(pos);
      const h=hash(pos);
      if(ply) {
        if(C.insufficient(pos)) return 0;
        if(pos.half>=100 && (!inCheck||C.moves(pos).length)) return 0;
        if(pos.half>=4) {
          for(let i=ply-4;i>=0&&i>=ply-pos.half;i-=2) if(stack[i]===h) return 0;
          if(ply<=2&&history.length&&history.includes(h)) return 0;
        }
      }
      stack[ply]=h;
      const entry=q?null:table.get(h), low=alpha;
      if(ply&&entry&&entry.d>=d&&(entry.flag===0||(entry.flag>0?entry.v>=beta:entry.v<=alpha))) return entry.v;
      let best=-Infinity,pick=0;
      const calm=ply&&!inCheck?evaluate(pos):0;
      if(q&&!inCheck) {
        best=calm;
        if(best>=beta) return best;
        alpha=Math.max(alpha,best);
      }
       
      if(ply&&!q&&!inCheck&&beta<mate-100&&calm>=beta) {
        if(d<3&&calm-120*d>=beta) return calm;
        if(d>2&&path[ply]&&pos.b.some(v=>v*pos.turn>1&&v*pos.turn<6)) {
          path[ply+1]=0;
          const v=-neg({...pos,turn:-pos.turn,ep:-1,half:0},d-3,-beta,1-beta,ply+1);
          if(v>=beta) return v>mate-100?beta:v;
        }
      }
      const moves=ply===0?forced?[forced]:list.slice():C.pseudo(pos,q&&!inCheck), blind=miss&&(ply&1||!ply)&&ply<6;
      const rank=m=>{
        if(m===(ply?entry?.move:answer.move)) return 100000;
        const a=Math.abs(pos.b[to(m)]);
        if(a||promo(m)) return 20000+1000*(a+promo(m))-Math.abs(pos.b[from(m)]);
        return m===killers[ply]?15000:Math.min(14000,historyScore[m]);
      };
      const ranks=moves.map(rank);
      let count=0,hidden=0;
      for(let n=0;n<moves.length;n++) {
        let k=n;
        for(let z=n+1;z<moves.length;z++) if(ranks[z]>ranks[k]) k=z;
        const m=moves[k],quiet=!pos.b[to(m)]&&!promo(m);
        moves[k]=moves[n]; ranks[k]=ranks[n];
         
        if(q&&!inCheck&&ply&&!promo(m)) {
          const got=price[Math.abs(pos.b[to(m)])]||100;
          if(calm+got+150<=alpha||got+60<price[Math.abs(pos.b[from(m)])]&&guarded(pos,to(m))) continue;
        }
        const child=after(pos,m);
        if(check(child,pos.turn)) continue;
        if(blind&&overlooked(pos,m,ply)&&(ply||count||n<moves.length-1)) { hidden++; continue; }
        if(!ply&&slips&&(count||n<moves.length-1)&&dice[(m*17+5)&4095]<slips&&check(child)&&!C.moves(child).length) { hidden++; continue; }
        count++;
        path[ply+1]=m;
        const bias=ply===0?(noise?Math.round(noise*rng()):0)+(greed?liking(child):0):0;
        const next=d-1;
        let v;
        if(count>1&&d>=2) {
          const reduce=d>=3&&quiet&&count>4&&!inCheck&&!check(child)?d>4&&count>12?2:1:0;
          v=-neg(child,next-reduce,-alpha-1+bias,-alpha+bias,ply+1)+bias;
          if(v>alpha&&(reduce||v<beta)) v=-neg(child,next,-beta+bias,-alpha+bias,ply+1)+bias;
        } else v=-neg(child,next,-beta+bias,-alpha+bias,ply+1)+bias;
        if(v>best) { best=v; pick=m; if(!ply) root=m; }
        if(v>alpha) alpha=v;
        if(alpha>=beta) {
          if(quiet&&!q) { killers[ply]=m; historyScore[m]+=d*d; }
          break;
        }
      }
      if(!count&&hidden) return evaluate(pos);
      if(!count&&q&&!inCheck&&!C.pseudo(pos).some(m=>!check(after(pos,m),pos.turn))) return 0;
      if(!count&&(!q||inCheck)) return inCheck?ply-mate:0;
      if(!q&&table.size<120000&&Math.abs(best)<mate-100)
        table.set(h,{move:pick,d,v:best,flag:best<=low?-1:best>=beta?1:0});
      return best;
    }
    const guarded=(pos,j)=>pos.b[j+15*pos.turn]===-pos.turn||pos.b[j+17*pos.turn]===-pos.turn;
     
    function liking(t) {
      const queen=t.b.indexOf(5*t.turn);
      return (check(t)?greed:0)+(queen>=0&&attacked(t.b,queen,-t.turn)&&!attacked(s.b,queen,-t.turn)?greed:0);
    }
    try {
      for(let d=1;d<=depth;d++) {
        root=0;
        const score=neg(s,d,-Infinity,Infinity,0);
        answer={move:root,score,depth:d};
        if(Math.abs(score)>=mate-100) break;
      }
    } catch(e) {
      if(e!==stop) throw e;
       
      if(root && !answer.depth) answer.move=root;
    }
     
    const pv=[answer.move];
    for(let t=after(s,answer.move),e;pv.length<8&&(e=table.get(hash(t)))&&e.move&&C.moves(t).includes(e.move);t=after(t,e.move)) pv.push(e.move);
    return {...answer,nodes,pv};
  }
  return {search,hash,evaluate,levels};
})(typeof Chess==='undefined'?require('./chess-rules.js'):Chess);
if(typeof module!=='undefined') module.exports=Player;
 
 
onmessage=({data:{s,level=0,history=[],moves=[],...own}})=>{
  const {move,score,depth,pv}=Player.search(s,level,{history:history.map(Player.hash),line:moves.map(Chess.uci),last:moves.at(-1)||0,useBook:level>0,...own});
  postMessage({move,score,depth,pv,before:Player.evaluate(s)});
};
