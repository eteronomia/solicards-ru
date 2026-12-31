 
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
 
 
if (typeof Levels === 'undefined' && typeof require === 'function') var Levels = require('./levels.js');  
var Bridge = (() => {
  const range = n => Array.from({length:n}, (_,i) => i);
  const seats = range(4), suit = c => Math.floor(c / 13), rank = c => c % 13;
  const strain = b => (b-1)%5, level = b => Math.ceil(b/5), bid = (n,s) => 5*n-4+s;
  const hcp = h => h.reduce((v,c) => v+Math.max(0,rank(c)-8),0);
  const shape = h => seats.map(s => h.filter(c => suit(c) === s).length);
  const balanced = a => Math.min(...a)>=2 && a.filter(n=>n===2).length<=1;
  function shuffle(a,random=Math.random) {
    for(let i=a.length-1;i;i--) {
      const j = Math.floor(random()*(i+1));
      [a[i],a[j]]=[a[j],a[i]];
    }
    return a;
  }
  function deal(mini=true, round=0, total=[0,0], part=[0,0], pack=shuffle(range(52))) {
    const hands=seats.map(p=>pack.slice(13*p,13*p+13).sort((a,b)=>b-a));
    const dealer=(round+2)%4;
    const g={mini,round,total,part,dealer,hands,turn:dealer,calls:[],contract:0,x:0,
      phase:mini?'choose':'auction',played:[],trick:[],taken:[0,0]};
    if(mini) {
      const pts=g.points=hands.map(hcp), sum=pts[0]+pts[2];
      if(sum===20) return deal(mini,round,total,part);
      const side=Number(sum<20);
       
      const first=(dealer+((dealer^side)&1))%4;
      g.turn=g.dec=pts[first]>=pts[first^2]?first:first^2;
    }
    return g;
  }
  function next(g) {
    if(g.round===3) return deal(g.mini);
    const total=g.total.slice();
    total[g.result.side]+=g.result.sum;
    return deal(g.mini,g.round+1,total,g.result.part);
  }
  function legal(g,b) {
    if(!Number.isInteger(b)) return false;
    if(g.phase==='choose') return b>0 && b<=35;
    if(g.phase!=='auction') return false;
    const theirs=(g.turn^g.bidder)&1;
    return b===0 || b>g.contract && b<=35 || !!g.contract &&
      (b===-1 && theirs===1 && !g.x || b===-2 && !theirs && g.x===1);
  }
  function start(g) {
    g.phase='play'; g.turn=(g.dec+1)%4; g.dummy=g.dec^2;
  }
  function call(g,b) {
    if(!legal(g,b)) throw Error('Illegal call');
    if(g.mini) { g.contract=b; start(g); return; }
    g.calls.push(b);
    if(b>0) { g.bidder=g.turn; g.contract=b; g.x=0; }
    if(b<0) g.x=-b;
    g.turn=(g.turn+1)%4;
    if(g.calls.length>=4 && g.calls.slice(-3).every(v=>!v)) {
      if(!g.contract) { Object.assign(g,deal(false,g.round,g.total,g.part)); return; }
      const i=g.calls.findIndex((v,i)=>v>0 && strain(v)===strain(g.contract) && !((g.dealer+i+g.bidder)&1));
      g.dec=(g.dealer+i)%4; start(g);
    }
  }
  function miniBid(g) {
    const a=shape(g.hands[g.dec]), d=shape(g.hands[g.dec^2]);
    const fit=[3,2,1,0].sort((i,j)=>a[j]+d[j]-a[i]-d[i])[0];
    const s=a[fit]+d[fit]>=8?fit:4, pts=g.points[g.dec]+g.points[g.dec^2];
    if(s<2 && pts>=25 && pts<28) {
      const major=[3,2].find(i=>a[i]+d[i]>=8);
      return major===undefined ? 15 : bid(4,major);
    }
    return bid(pts>=37?7:pts>=33?6:pts>=(s<2?28:25)?[5,5,4,4,3][s]:pts>=23?2:1,s);
  }

   
   
  function meaning(c,b) {
    const s=strain(b), n=level(b), first=c.findIndex(v=>v>0);
    if(b===-1 && first===c.length-1 && first>=0 && c[first]<5) return ['takeout'];
    if(b===20 && c.at(-1)===0 && [5,10].includes(c.at(-2))) return ['invite'];
    if(b<=0) return [b===0?'pass':b===-1?'double':'redouble'];
    if(first<0) {
      if(b===5 || b===10) return ['balanced',b===5?'15-17':'20-21'];
      if(s===4) return ['nt3'];
      if(b===6) return ['strong'];
      if(n===2) return ['weak',s];
      if(n===1) return ['open',s,s>=2?5:3];
      return ['long',s];
    }
    const a=c.slice(first), partner=a.at(-2);
    if(a[0]===5 && a[1]===0) {
      if(a.length===2 && b>=6 && b<=8) return b===6?['ask']:['transfer',s+1];
      if(a.length===4 && !a[3]) {
        if(a[2]===6 && b>=7 && b<=9) return b===7?['none']:['major',s];
        if([7,8].includes(a[2]) && b===a[2]+1) return ['accept',s];
      }
    }
    if(a.length===2 && a[0]===6 && !a[1] && b===7) return ['waiting'];
    if(s===4) {
      if(a.length===4 && a[0]===6 && !a[1] && a[2]===7 && !a[3] && b===10) return ['strong'];
      if(a.length===2 && !a[1] && a[0]<=5 && n<=2) return ['nt'+n];
      return ['nt3'];
    }
    if(partner>0 && strain(partner)===s) return ['support',s];
    return ['natural',s];
  }
  function suggest(c,h) {
    const p=hcp(h), a=shape(h), bal=balanced(a);
    const order=[3,2,1,0].sort((i,j)=>a[j]-a[i]), best=order[0];
    const f=c.findIndex(v=>v>0), r=c.slice(f), last=c.findLast(v=>v>0)||0;
    if(f<0) {
      if(p>=22) return 6;
      if(bal && (p===20||p===21)) return 10;
      if(bal && p>=15 && p<=17) return 5;
      if(p>=12) return bid(1,a[3]>=5 && a[3]>=a[2]?3:a[2]>=5?2:a[1]>a[0] || a[1]===a[0] && a[1]>=4?1:0);
      if(p>=6 && p<=10 && best && a[best]===6) return bid(2,best);
      return 0;
    }
    const o=r[0], s=strain(o), game=t=>bid(t<2?5:t===4?3:4,t);
     
     
    const cheapest=t=>bid(level(last)+(t<=strain(last)),t);
    if(o<5 && r.length===1 && p>=13 && a[s]<=2 && seats.every(t=>t===s || a[t]>=3)) return -1;
    if(o<5 && r.length===3 && r[1]===-1 && !r[2]) {
      const t=order.find(i=>i!==s);
      return p>=13 && bal && a[s]>=3 ? 15 : p>=12 && t>=2 ? game(t) : cheapest(t)+(p>=9 ? 5 : 0);
    }
    if(r.length===2 && r[1] && last<15) {
      if(o===5 && p>=10) return a[best]>=6 && best>=2 ? game(best) : 15;
      if(o<5) {
        if(s>=2 && a[s]>=3 && p>=6) return p>=13 ? game(s) : Math.max(cheapest(s),bid(p>=10?3:2,s));
        if(p>=10 && best!==s && a[best]>=5 && best!==strain(last)) return cheapest(best);
        if(p>=13) return 15;
        if(r[1]===-1 && p>=10) return -2;
      }
    }
    if(r.length===3 && r[1]>0 && last<15) {
       
      const t=strain(r[1]);
      if(t<4 && a[t]>=3 && p>=8) return p>=13 ? game(t) : cheapest(t);
      if(p>=13) return 15;
    }
    if(r.length===4 && r[1] && !r[2] && !r[3] && last<15) {
      if(o===6) return a[best]>=5 && best>=2 ? game(best) : 15;
      if(o===5 && strain(last)<4 && a[strain(last)]>=4 && p>=16) return -1;
      if(o<5 && p>=16 && a[s]>=6) return cheapest(s);
    }
     
     
    if(r.length>=4 && !r.at(-1) && r.at(-2)===20 &&
        [5,10].includes(r.at(-4))) return p>=(r.at(-4)===10?21:17) ? 30 : 0;
    if(r.length>=4 && !r.at(-1) && r.at(-2)>=11 && r.at(-2)<15 &&
        r.at(-4)>0 && !r.slice(0,-2).some(b=>b>0 && strain(b)===strain(last))) {
      const t=strain(last);
      return t>=2 && a[t]>=3 ? game(t) : 15;
    }
    if(r.length===1 && o<5 && p>=12 && a[best]>=5 && best!==s) return bid(best>s?1:2,best);
    if(r.length===1 && level(o)>=3 && p>=17 && (s===4 || a[s]>=4)) return -1;
    if(r.length===2 && !r[1]) {
      if(o===5) {
        const major=a[3]>=a[2]?3:2;
        if(a[major]>=5) return bid(2,major-1);
        if(p>=8 && a[major]===4) return 6;
        return p>=16?30:p>=10?15:p>=8?10:0;
      }
      if(o===10) return p>=12?30:p>=4?15:0;
      if(o===6) return 7;
      if(o>10) return 0;
      if(o>5) {
         
        if(s>=2 && a[s]>=2 && p>=19) return game(s);
        if(p>=19 && bal && seats.every(t=>t===s || h.some(c=>suit(c)===t && rank(c)>=11))) return 15;
        return a[s]>=3 && p>=16?game(s):0;
      }
      if(p<6) return 0;
      if(s>=2 && a[s]>=3) return bid(p>=13?4:p>=10?3:2,s);
      for(const t of [2,3]) if(t>s && a[t]>=4) return bid(1,t);
      if(a[best]>=5 && p>=11 && best!==s) return bid(2,best);
      if(s<2 && a[s]>=5 && p<13) return bid(p>=10?3:2,s);
      return p>=13?15:p>=10?10:5;
    }
    if(r.length===4 && !r[1] && !r[3] && r[2]) {
      const b=r[2], t=strain(b);
      if(o===5) {
        if(b===6) return a[2]>=4?8:a[3]>=4?9:7;
        if(b===7 || b===8) return b+1;
        return b===10 && p===17?15:0;
      }
      if(o===6 && b===7) return a[best]>=5?bid(best===0||best===1?3:2,best):10;
      if(o<5 && b<15) {
        if(t===s) return p+(level(b)===3?10:6)>=25?game(s):0;
        if(t>=2 && t<4 && a[t]>=4) return Math.max(b+5,bid(p>=19?4:p>=16?3:2,t));
        if(t===4 && p+(b===10?10:6)>=25) return 15;
        if(a[s]>=6 && b<bid(2,s)) return bid(2,s);
        if(t<4) return p>=15?15:b<5?5:10;
      }
    }
    if(r.length===6 && !r[1] && !r[3] && !r[5] && r[4]>0) {
      const t=strain(r[4]);
      if(o===5 && [7,8].includes(r[2]) && r[4]===r[2]+1)
        return p<8?0:a[t]>=6?bid(p>=10?4:3,t):p>=10?15:10;
      if(o===5 && r[2]===6 && r[4]<10)
        return t>=2 && a[t]>=4?bid(p>=10?4:3,t):p>=10?15:10;
      if(o===6 && r[2]===7 && p>=4 && last<15) return t>=2 && t<4 && a[t]>=3?game(t):15;
      if(o<5 && last<15 && p>=13) return t>=2 && t<4 && a[t]>=4?game(t):15;
    }
    if(r.length===8 && o===5 && !r[1] && !r[3] && !r[5] && !r[7]) {
      const t=strain(r[4]), b=r[6];
      if([7,8].includes(r[2]) && t>=2 && t<4 && a[t]>=3 && [10,15].includes(b))
        return bid(p===17 || b===15?4:3,t);
      if(b===10 && p===17) return 15;
      if([13,14].includes(b) && p===17) return b+5;
    }
    return 0;
  }
  function hint(g) {
    const b=suggest(g.calls,g.hands[g.turn]);
    return legal(g,b)?b:0;
  }
  const vulnerable=(round,side)=>round===3 || round===side+1;
  function score({contract,dec,x,taken,round,part}) {
    part=part.slice();
    const side=dec&1, v=vulnerable(round,side), s=strain(contract), n=level(contract);
    const extra=taken[side]-6-n, lines={}, rate=s<2?20:30;
    if(extra<0) {
      let penalty=0;
      for(let i=1;i<=-extra;i++) penalty+=!x?v?100:50:x*(i===1?v?200:100:v||i>3?300:200);
      lines.down=penalty;
    } else {
      lines.base=(rate*n+(s===4?10:0))*(1<<x);
      part[side]+=lines.base;
      if(extra) lines.over=extra*(x?x*(v?200:100):rate);
      if(x) lines.bonus=50*x;
      if(n>=6) lines.slam=(n-5)*(v?750:500);
      if(part[side]>=100) { lines.game=v?500:300; part=[0,0]; }
      else if(round===3) lines.partial=100;
    }
    return {side:side^Number(extra<0),part,lines,sum:Object.values(lines).reduce((a,b)=>a+b,0)};
  }
  function moves(h,trick) {
    if(!trick.length) return h;
    const follow=h.filter(c=>suit(c)===suit(trick[0]));
    return follow.length?follow:h;
  }
  const beats=(c,b,t)=>suit(c)===suit(b)?c>b:suit(c)===t;
  function winner(trick,t) {
    let w=0;
    for(let i=1;i<trick.length;i++) if(beats(trick[i],trick[w],t)) w=i;
    return w;
  }
  function play(g,c) {
    const h=g.hands[g.turn];
    if(g.phase!=='play' || !moves(h,g.trick).includes(c)) throw Error('Illegal card');
    h.splice(h.indexOf(c),1);
    g.played.push([g.turn,c]); g.trick.push(c);
    g.turn=(g.turn+1)%4;
    if(g.trick.length===4) {
      g.turn=(g.turn+winner(g.trick,strain(g.contract)))%4;
      g.taken[g.turn&1]++; g.trick=[];
      if(g.played.length===52) { g.phase='end'; g.result=score(g); }
    }
  }
   
  function visible(g) {
    const {turn,dec,dummy,played,trick,contract,calls,dealer,points}=g;
    const hands=seats.map(p=>p===turn || (g.mini || played.length) && (p===dummy || turn===dummy && p===dec)?g.hands[p]:null);
    return {turn,dec,played,trick,contract,calls,dealer,points,hands};
  }
   
  const gear=(n,random)=>Levels.gear('bridge',n,random);
  return {range,seats,suit,rank,strain,level,shuffle,shape,hcp,balanced,deal,next,call,legal,meaning,suggest,hint,miniBid,
    vulnerable,score,moves,beats,winner,play,visible,gear};
})();
if(typeof module!=='undefined') module.exports=Bridge;
 
 
 
var BridgeBot = (B => {
  const {suit,rank,strain,seats,range}=B;
  const pop=new Uint8Array(8192);
  for(let i=1;i<8192;i++) pop[i]=1+pop[i&(i-1)];
  const high=v=>31-Math.clz32(v);
  const timeout={};
   
  const depths=new Uint8Array(8192*16);
  for(let m=1;m<8192;m++) {
    let a=m,j=1;
    while(a) {
      const r=high(a);
      depths[16*m+j++]=13-r; a^=1<<r;
    }
  }
  function solve(hands,turn,trick,t,deadline=Infinity) {
    const h=new Int32Array(16), left=new Int32Array(4), table=new Map();
    for(const p of seats) for(const c of hands[p]) {
      h[4*p+suit(c)]|=1<<rank(c); left[suit(c)]|=1<<rank(c);
    }
    const lists=range(53).map(()=>new Int32Array(13));
     
     
    const owners=hands[turn].length>6?seats.map(()=>new Int32Array(8192)):null;
    if(hands[turn].length>6) {
      for(let s=0;s<4;s++) {
        const owner=owners[s];
        for(let mask=1;mask<=left[s];mask++) {
          const bit=1<<high(mask);
          const p=h[s]&bit?0:h[s+4]&bit?1:h[s+8]&bit?2:3;
          owner[mask]=(owner[mask^bit]<<2)|p;
        }
      }
    }
    const relative=hands[turn].length>6;
    let nodes=0,proof=0;
     
    function union(a,b) {
      return Math.max(a&15,b&15)|Math.max(a&240,b&240)|Math.max(a&3840,b&3840)|Math.max(a&61440,b&61440);
    }
    function search(p,n,k,i,lead,win,w,contested) {
      if((++nodes&8191)===0 && Date.now()>deadline) throw timeout;
      proof=0;
      if(k<=0 || k>n) return k<=0;
      let key, prior, pref=-1;
      const me=p*4, max=!(p&1);
      if(!i && n>2) {
        key=4*n+p;
        for(let j=0;j<16;j++) if((j&3)!==3) key=key*14+pop[h[j]];
        prior=table.get(key);
        if(relative && prior) {
          const a=owners[0][left[0]],b=owners[1][left[1]],c=owners[2][left[2]],d=owners[3][left[3]];
          for(let e=prior;e;e=e.next) {
            if(e.yes?k>e.k:k<e.k) continue;
            if(((a^e.a)&e.ma)|((b^e.b)&e.mb)|((c^e.c)&e.mc)|((d^e.d)&e.md)) continue;
            proof=depths[16*left[0]+e.i]|depths[16*left[1]+e.j]<<4|
              depths[16*left[2]+e.l]<<8|depths[16*left[3]+e.m]<<12;
            return e.yes;
          }
        } else for(let e=prior;e;e=e.next) {
          if(((left[0]^e.a)&e.ma)|((left[1]^e.b)&e.mb)|((left[2]^e.c)&e.mc)|((left[3]^e.d)&e.md)) continue;
          if(e.yes?k<=e.k:k>=e.k) { proof=e.proof; return e.yes; }
          if(e.yes===max) pref=e.best;
        }
      }
       
       
      const need=max?k:n-k+1;
       
       
      if(!i && need<=4 && (t===4 || n-pop[h[(me^8)+t]]>=need-1)) {
        let cash=0, ranks=0;
        for(let s=0;s<4;s++) {
          const mine=h[me+s];
          if(!mine || mine<(left[s]^mine)) continue;
          let run=mine & (-1 << (high(left[s]^mine)+1));
          if(t<4 && s!==t) {
            let count=pop[run];
            if(h[(me^4)+t]) count=Math.min(count,pop[h[(me^4)+s]]);
            if(h[(me^12)+t]) count=Math.min(count,pop[h[(me^12)+s]]);
            while(pop[run]>count) run&=run-1;
          }
          if(!run) continue;
          cash+=pop[run]; ranks|=(13-high(run&-run))<<(4*s);
          if(cash>=need) { proof=ranks; return max; }
        }
      }
      const list=lists[4*n-i];
      const follow=i && h[me+lead];
      let len=0, all=0, result=!max, best=-1;
      const ws=win>>4, wr=win&15;
      for(let s=0;s<4;s++) {
        if(follow && s!==lead) continue;
        let m=h[me+s];
        if(!m) continue;
        const others=(left[s]^m) | (i && ws===s?1<<wr:0);
        const partner=h[(me^8)+s], opp=h[(me^4)+s]|h[(me^12)+s];
        while(m) {
          const bit=m&-m,r=high(bit),card=s*16+r;
          m^=bit;
           
          while(m && (m&-m)<(others&-bit&-(others&-bit) || 8192)) m&=m-1;
          const takes=s===ws?r>wr:s===t;
          let priority;
          if(!i) priority= r>high(opp)?80-r:partner>opp?55-r:s===t?23-r:pop[h[me+s]]*3-r;
          else if(!((w^p)&1)) priority=(s===t && !follow?0:30)-r;
          else priority=takes?(i===2 && s===lead && h[((me+4)&15)+s]>bit?35+r:75-r):(s===t?0:25)-r;
          if(card===pref) priority+=150;
          const v=(priority+32)*64+card;
          let j=len++;
          while(j && list[j-1]<v) { list[j]=list[j-1]; j--; }
          list[j]=v;
        }
      }
      let skip=0;
      for(let j=0;j<len;j++) {
        const card=list[j]&63,s=card>>4,r=card&15,bit=1<<r;
        if((skip>>(4*s)&15) && 13-r>(skip>>(4*s)&15)-1) continue;
        const takes=!i || (s===ws?r>wr:s===t);
        const winner=takes?p:w, wc=takes?card:win;
        const compare=i && s===ws || (!takes && contested);
        h[me+s]^=bit; left[s]^=bit;
        let ok;
        if(i===3) {
          ok=search(winner,n-1,k-1+(winner&1),0,0,0,0,false);
          if(compare) proof=union(proof,(13-(wc&15))<<((wc>>4)*4));
        } else ok=search((p+1)&3,n,k,i+1,i?lead:s,wc,winner,compare);
        h[me+s]|=bit; left[s]|=bit;
        if(ok===max) { result=ok; best=card; all=proof; break; }
         
        const depth=proof>>(4*s)&15;
        if(13-r>depth) skip|=(depth+1)<<(4*s);
        all=union(all,proof);
      }
      proof=all;
      if(key && table.size<350000) {
        if(relative) {
          const i=pop[left[0]>>(13-(all&15))],j=pop[left[1]>>(13-(all>>4&15))],
            l=pop[left[2]>>(13-(all>>8&15))],m=pop[left[3]>>(13-(all>>12&15))];
          table.set(key,{k,yes:result,next:prior,i,j,l,m,
            a:owners[0][left[0]],b:owners[1][left[1]],c:owners[2][left[2]],d:owners[3][left[3]],
            ma:(1<<(2*i))-1,mb:(1<<(2*j))-1,mc:(1<<(2*l))-1,md:(1<<(2*m))-1});
        } else table.set(key,{k,yes:result,proof,best,next:prior,a:left[0],b:left[1],c:left[2],d:left[3],
          ma:-1<<(13-(all&15)),mb:-1<<(13-(all>>4&15)),mc:-1<<(13-(all>>8&15)),md:-1<<(13-(all>>12&15))});
      }
      return result;
    }
    const i=trick.length, j=B.winner(trick,t), c=trick[j], n=hands[turn].length;
    const w=(turn+4-i+j)%4, contested=i && trick.filter(x=>suit(x)===suit(c)).length>1;
    let lo=0,hi=n;
    while(lo<hi) {
      const k=(lo+hi+1)>>1;
      if(search(turn,n,k,i,i?suit(trick[0]):0,i?suit(c)*16+rank(c):0,w,contested)) lo=k;
      else hi=k-1;
    }
    return lo;
  }
   
   
  function sampler(v,random) {
    const known=new Set(), past=seats.map(()=>[]), voids=seats.map(()=>0);
    const hidden=seats.filter(p=>!v.hands[p]), tests=seats.map(()=>[]);
    for(const p of seats) for(const c of v.hands[p]||[]) known.add(c);
    for(let i=0;i<v.played.length;i++) {
      const [p,c]=v.played[i], s=suit(v.played[i-i%4][1]);
      known.add(c); past[p].push(c);
      if(suit(c)!==s) voids[p]|=1<<s;
    }
    const opening=v.calls.findIndex(b=>b>0);
    const opener=opening<0?-1:(v.dealer+opening)%4;
    const pool=range(52).filter(c=>!known.has(c));
    for(let i=0;i<v.calls.length;i++) {
      const p=(v.dealer+i)%4,b=v.calls[i],prev=v.calls.slice(0,i);
      if(b>0) tests[p].push(B.meaning(prev,b));
      else if(!b && !prev.some(x=>x>0)) tests[p].push(['passed']);
    }
    function cost(p,h) {
      const orig=h.concat(past[p]), pts=B.hcp(orig);
      if(v.points) return Math.abs(pts-v.points[p]);
      const a=B.shape(orig);
      let err=0;
      for(const [kind,s,n] of tests[p]) {
        switch(kind) {
          case 'passed': err+=Math.max(0,pts-11); break;
          case 'open': err+=Math.max(0,12-pts,pts-21)+3*Math.max(0,n-a[s]); break;
          case 'weak': err+=Math.max(0,6-pts,pts-10)+3*Math.abs(6-a[s]); break;
          case 'balanced': err+=Math.max(0,...(s==='15-17'?[15-pts,pts-17]:[20-pts,pts-21]))+(B.balanced(a)?0:3); break;
          case 'strong': err+=Math.max(0,22-pts); break;
          case 'transfer': err+=3*Math.max(0,5-a[s]); break;
          case 'ask': err+=Math.max(0,8-pts,4-Math.max(a[2],a[3])); break;
          case 'none': err+=Math.max(0,a[2]-3,a[3]-3); break;
          case 'support': err+=2*Math.max(0,3-a[s]); break;
          case 'natural': case 'major': case 'long': err+=2*Math.max(0,4-a[s]); break;
        }
      }
      if(!err && p===opener && B.suggest([],orig)!==v.calls[opening]) err++;
      return err;
    }
    function attempt() {
      const h=v.hands.slice();
       
      const slots=hidden.flatMap(p=>range(13-past[p].length).map(()=>p)), fill=[];
      function place(c,seen) {
        for(let i=0;i<slots.length;i++) {
          if(seen[i] || voids[slots[i]] & (1<<suit(c))) continue;
          seen[i]=true;
          if(fill[i]==null || place(fill[i],seen)) { fill[i]=c; return true; }
        }
        return false;
      }
      B.shuffle(pool,random);
      for(const c of pool) place(c,[]);
      for(const p of hidden) h[p]=[];
      fill.forEach((c,i)=>h[slots[i]].push(c));
      let error=hidden.reduce((e,p)=>e+cost(p,h[p]),0);
      for(let j=0;error && j<180;j++) {
        const a=hidden[Math.floor(random()*hidden.length)], b=hidden.find(p=>p!==a && (hidden.length===2 || random()<.5));
        if(b==null || !h[a].length || !h[b].length) continue;
        const i=Math.floor(random()*h[a].length), k=Math.floor(random()*h[b].length), x=h[a][i], y=h[b][k];
        if(voids[a]&(1<<suit(y)) || voids[b]&(1<<suit(x))) continue;
        h[a][i]=y; h[b][k]=x;
        const next=hidden.reduce((e,p)=>e+cost(p,h[p]),0);
        if(next<=error) error=next;
        else { h[a][i]=x; h[b][k]=y; }
      }
      return {h,error};
    }
    return () => {
       
       
      let best=attempt();
      for(let i=0;best.error && i<6;i++) {
        const next=attempt();
        if(next.error<best.error) best=next;
      }
      return best.h;
    };
  }
   
   
   
  function choose(v,level,random=Math.random) {
    const {turn,trick,hands}=v, t=strain(v.contract), legal=B.moves(hands[turn],trick);
    if(legal.length===1) return legal[0];
    const sample=sampler(v,random), values=legal.map(()=>0);
    const n=hands[turn].length, deadline=Date.now()+650;
    let count=0;
    function price(c) {
      const r=rank(c);
      return r*.009+Math.max(0,r-7)*.105+(suit(c)===t?.32:0);
    }
    const spent=new Uint8Array(52), second=[], prices=range(52).map(price);
    let nodes=0;
    function finish(h,tr,p,depth,value,alpha,beta) {
      if((++nodes&8191)===0 && Date.now()>deadline) throw timeout;
      if(tr.length===4) {
        const w=(p+B.winner(tr,t))%4;
        const total=value+(((w^turn)&1)?0:1);
        return depth===1?total:finish(h,second,w,1,total,alpha,beta);
      }
      const opp=(p^turn)&1, hand=h[p];
      let follow=-1;
      if(tr.length) {
        const led=suit(tr[0]);
        for(const c of hand) if(!spent[c] && suit(c)===led) {follow=led; break;}
      }
      let best=opp?Infinity:-Infinity;
      for(const c of hand) {
        if(spent[c] || follow>=0 && suit(c)!==follow) continue;
        tr.push(c); spent[c]=1;
        const score=finish(h,tr,(p+1)%4,depth,value+(opp?prices[c]:-prices[c]),alpha,beta);
        tr.pop(); spent[c]=0;
        if(opp) { best=Math.min(best,score); beta=Math.min(beta,best); }
        else { best=Math.max(best,score); alpha=Math.max(alpha,best); }
        if(beta<=alpha) break;
      }
      return best;
    }
    const samples=[0,1,3,n<=6?8:7,n<=7?14:18][level];
    for(let i=0;i<samples && Date.now()<deadline;i++) {
      const h=sample(), exact=n<=[0,3,4,6,7][level], scores=[];
      try {
        for(const c of legal) {
          const tr=trick.concat(c);
          if(exact) {
            const a=h.slice(); a[turn]=a[turn].filter(x=>x!==c);
            const full=tr.length===4, p=full?(turn+1+B.winner(tr,t))%4:(turn+1)%4;
            const ns=solve(a,p,full?[]:tr,t,deadline)+(full && !(p&1)?1:0);
            scores.push((turn&1?n-ns:ns)-price(c)*.002);
          } else {
            spent[c]=1;
            scores.push(finish(h,tr,(turn+1)%4,level>=3?2:1,-prices[c],-Infinity,Infinity));
            spent[c]=0;
          }
        }
      } catch(e) { if(e===timeout) break; throw e; }
      count++;
      scores.forEach((s,j)=>values[j]+=s);
    }
    const scores=values.map(v=>v/(count||1)+random()*[0,1.3,.28,.001,.001][level]);
    return legal[scores.indexOf(Math.max(...scores))];
  }
  return {choose,solve,sampler};
})(typeof Bridge==='undefined'?require('./bridge-rules.js'):Bridge);
if(typeof module!=='undefined') module.exports=BridgeBot;
else self.onmessage=({data:{v,level,id,review}})=>{
  if(review) {
    const {hands,dec,contract}=review;
    const ns=BridgeBot.solve(hands,(dec+1)%4,[],Bridge.strain(contract));
    self.postMessage({id,best:dec&1?13-ns:ns});
  } else self.postMessage({id,card:BridgeBot.choose(v,level)});
};
