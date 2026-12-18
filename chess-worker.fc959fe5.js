// 0x88 board, a1 = 0. Positive pieces are white. Moves pack from, to and promotion.
var Chess = (() => {
  const start = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  const files='abcdefgh', letters='  NBRQK', glyph=' PNBRQK';
  const name=i=>files[i&7]+(1+(i>>4)), index=s=>files.indexOf(s[0])+16*(+s[1]-1);
  const from=m=>m&127, to=m=>(m>>7)&127, promo=m=>m>>14;
  const uci=m=>name(from(m))+name(to(m))+(promo(m)?letters[promo(m)].toLowerCase():'');
  const squares=Array.from({length:64},(_,i)=>i+(i&56));
  const knight=[14,18,31,33,-14,-18,-31,-33], diag=[15,-15,17,-17], line=[1,-1,16,-16], all=diag.concat(line);
  const dirs=[[],[],knight,diag,line,all,all];
  const rights={0:2,7:1,4:3,112:8,119:4,116:12};
  function parse(fen=start) {
    const [rows,color,castle,ep,half,full]=fen.split(' '), b=Array(128).fill(0);
    let i=112;
    for(const c of rows) {
      if(c==='/') i-=24;
      else if(+c) i+=+c;
      else b[i++]=glyph.indexOf(c.toUpperCase())*(c===c.toUpperCase()?1:-1);
    }
    const mask=[...'KQkq'].reduce((v,c,i)=>v|(castle.includes(c)?1<<i:0),0);
    return {b,turn:color==='w'?1:-1,mask,ep:ep==='-'?-1:index(ep),half:+half||0,full:+full||1,w:b.indexOf(6),k:b.indexOf(-6)};
  }
  function attacked(b,i,p) {
    if(b[i-p*15]===p||b[i-p*17]===p) return true;
    for(const d of knight) if(b[i+d]===2*p) return true;
    for(let n=0;n<8;n++) {
      const d=all[n];
      for(let j=i+d;!(j&136);j+=d) {
        const a=b[j]*p;
        if(!a) continue;
        if(a===5 || a===(n<4?3:4) || (a===6 && j===i+d)) return true;
        break;
      }
    }
    return false;
  }
  const check=(s,p=s.turn)=>attacked(s.b,p===1?s.w:s.k,-p);
  function pseudo(s,tactical=false) {
    const {b,turn:p,mask,ep}=s, out=[];
    for(const i of squares) {
      const a=b[i]*p;
      if(a<=0) continue;
      if(a===1) {
        const step=i+16*p, promotion=step<8||step>=112;
        if(!b[step]&&!promotion&&!tactical) {
          out.push(i+128*step);
          if((i>>4)===(p===1?1:6)&&!b[step+16*p]) out.push(i+128*(step+16*p));
        }
        for(let j=step-1;j<=step+1;j++) {
          if(j&136 || (j===step ? !promotion||b[j] : b[j]*p>=0&&j!==ep)) continue;
          const m=i+128*j;
          if(promotion) for(let r=5;r>=2;r--) out.push(m+(r<<14));
          else out.push(m);
        }
        continue;
      }
      for(const d of dirs[a]) {
        for(let j=i+d;!(j&136);j+=d) {
          if(b[j]*p>0) break;
          if(!tactical||b[j]) out.push(i+128*j);
          if(b[j]||a===2||a===6) break;
        }
      }
      if(a===6&&!tactical&&mask&&i===(p===1?4:116)) {
        const r=p===1?mask:mask>>2;
        for(const d of [1,-1]) {
          if(!(r&(d===1?1:2)) || b[i+d] || b[i+2*d] || (d<0&&b[i-3])) continue;
          if(b[i+(d>0?3:-4)]===4*p&&!check(s)&&!attacked(b,i+d,-p)) out.push(i+128*(i+2*d));
        }
      }
    }
    return out;
  }
  function after(s,m) {
    const i=from(m),j=to(m),p=s.turn,b=s.b.slice(),a=b[i]*p;
    const t={b,turn:-p,mask:s.mask&~(rights[i]|rights[j]),ep:-1,half:a===1||b[j]?0:s.half+1,full:s.full+(p<0),w:s.w,k:s.k};
    b[j]=promo(m)*p||b[i]; b[i]=0;
    if(a===1) {
      if(j===s.ep) b[j-16*p]=0;
      if(Math.abs(j-i)===32) t.ep=(i+j)>>1;
    } else if(a===6) {
      if(p>0) t.w=j; else t.k=j;
      if(Math.abs(j-i)===2) { b[j>i?i+3:i-4]=0; b[(i+j)>>1]=4*p; }
    }
    return t;
  }
  const moves=s=>pseudo(s).filter(m=>!check(after(s,m),s.turn));
  // A nominal en passant square counts only if it changes the legal moves.
  function key(s) {
    const ep=s.ep>=0&&moves(s).some(m=>to(m)===s.ep&&s.b[from(m)]===s.turn)?s.ep:-1;
    return s.b.join(',')+'/'+s.turn+'/'+s.mask+'/'+ep;
  }
  function insufficient(s) {
    let count=0, colors=0, knights=0;
    for(const i of squares) {
      const a=Math.abs(s.b[i]);
      if(!a||a===6) continue;
      if(a===2) knights++;
      else if(a===3) colors|=1<<((i^(i>>4))&1);
      else return false;
      count++;
    }
    return count<=1||(!knights&&colors!==3);
  }
  function end(s,history=[],list=moves(s)) {
    if(!list.length) return check(s)?'mate':'stale';
    if(insufficient(s)) return 'material';
    if(s.half>=100) return 'fifty';
    if(s.half>=8) {
      const k=key(s);
      if(history.filter(x=>x===k).length>=2) return 'repeat';
    }
    return '';
  }
  function san(s,m,L=letters,list=moves(s)) {
    const i=from(m),j=to(m),a=Math.abs(s.b[i]),cap=s.b[j]||a===1&&j===s.ep;
    const t=after(s,m),suffix=check(t)?moves(t).length?'+':'#':'';
    if(a===6&&Math.abs(i-j)===2) return (i<j?'O-O':'O-O-O')+suffix;
    let str=a===1?cap?files[i&7]:'':L[a];
    if(a!==1) {
      const others=list.filter(x=>x!==m&&to(x)===j&&s.b[from(x)]===s.b[i]).map(from);
      if(others.length) str+=!others.some(x=>(x&7)===(i&7))?files[i&7]:!others.some(x=>x>>4===i>>4)?name(i)[1]:name(i);
    }
    return str+(cap?'x':'')+name(j)+(promo(m)?'='+L[promo(m)]:'')+suffix;
  }
  return {start,parse,squares,name,index,from,to,promo,uci,pseudo,attacked,check,moves,after,key,insufficient,end,san};
})();
if(typeof module!=='undefined') module.exports=Chess;
// The build prefixes this worker with chess-rules.js. Node uses the same search.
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
  const price=[0,100,320,335,510,940,20000], mate=30000;
  const pst=price.map((_,a)=>Array.from({length:128},(_,i)=>{
    const x=i&7,y=i>>4,center=7-Math.abs(x-3.5)-Math.abs(y-3.5);
    return [0,y*y*2+center*4-(y===1&&(x===3||x===4)?14:0),center*11-(y===0?14:0),
      center*6-(y===0?12:0),y===6?24:center*2,center*2,center*10][a];
  }));
  function shield(b,i,p) {
    let v=(i>>4)===(p===1?0:7)&&((i&7)<3||(i&7)>5)?36:0;
    for(let d=15;d<=17;d++) if(b[i+p*d]===p) v+=13;
    return v;
  }
  function evaluate(s) {
    let material=0,value=0,wb=0,bb=0;
    for(const i of squares) {
      const v=s.b[i];
      if(!v||Math.abs(v)===6) continue;
      const a=Math.abs(v),p=v>0?1:-1;
      if(a>1) material+=price[a];
      if(a===3) { if(p>0) wb++; else bb++; }
      value+=p*(price[a]+pst[a][p>0?i:i^112]);
    }
    value+=30*((wb>=2)-(bb>=2));
    const phase=Math.min(1,material/3500);
    value+=phase*(shield(s.b,s.w,1)-shield(s.b,s.k,-1))+(1-phase)*(pst[6][s.w]-pst[6][s.k]);
    return Math.round(value*s.turn)+6;
  }
  function hash(s) {
    let h=32*s.ep+16*s.turn+s.mask;
    for(const i of squares) if(s.b[i]) h=Math.imul(h^((i<<4)+s.b[i]),16777619);
    return h;
  }
  // The first two levels see immediate gains. They notice exposed pieces
  // with different reliability, but both protect their queen.
  function novice(s,list,level,rng) {
    let best=-Infinity,move;
    for(const m of list) {
      const t=after(s,m),j=to(m),a=Math.abs(t.b[j]);
      let score=-evaluate(t)+rng()*(level===1?260:72);
      if(a!==6&&attacked(t.b,j,t.turn)&&(a>=4||level===2||rng()<.35)) {
        score-=price[a]*(a!==5&&attacked(t.b,j,s.turn)?.35:.96);
      }
      if(check(t)) score+=C.moves(t).length?25:mate;
      if(score>best) {best=score;move=m;}
    }
    return {move,score:best};
  }
  function search(s,level,{rng=Math.random,ms=[0,0,0,100,220,550,1950][level],limit=Infinity,
    depth=[0,1,1,1,2,3,40][level],history=[],line=[],useBook=true,forced=0}={}) {
    const list=C.moves(s);
    if(useBook&&line.length<8&&s.full<=4) {
      const choices=book.filter(b=>b.length>line.length&&line.every((m,i)=>b[i]===m));
      const pick=choices[Math.floor(rng()*choices.length)]?.[line.length];
      const move=list.find(m=>C.uci(m)===pick);
      if(move) return {move};
    }
    if(level<3) return novice(s,list,level,rng);
    const deadline=Date.now()+ms, stop={}, table=new Map(), killers=[],historyScore=new Int32Array(16384);
    const stack=[],noise=level===3?115:level===4?32:0;
    let nodes=0,answer={move:list[0],score:0,depth:0},root;
    function neg(pos,d,alpha,beta,ply) {
      if(++nodes>limit || (nodes%256===0&&Date.now()>=deadline)) throw stop;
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
      if(q&&!inCheck) {
        best=evaluate(pos);
        if(best>=beta) return best;
        alpha=Math.max(alpha,best);
      }
      const moves=ply===0&&forced?[forced]:C.pseudo(pos,q&&!inCheck);
      const rank=m=>{
        if(m===(ply?entry?.move:answer.move)) return 100000;
        const a=Math.abs(pos.b[to(m)]);
        if(a||promo(m)) return 20000+1000*(a+promo(m))-Math.abs(pos.b[from(m)]);
        return m===killers[ply]?15000:Math.min(14000,historyScore[m]);
      };
      const ranks=moves.map(rank);
      let count=0;
      for(let n=0;n<moves.length;n++) {
        let k=n;
        for(let z=n+1;z<moves.length;z++) if(ranks[z]>ranks[k]) k=z;
        const m=moves[k],quiet=!pos.b[to(m)]&&!promo(m);
        moves[k]=moves[n]; ranks[k]=ranks[n];
        const child=after(pos,m);
        if(check(child,pos.turn)) continue;
        count++;
        const bias=ply===0&&noise?Math.round(noise*rng()):0;
        const next=d-1;
        let v;
        if(count>1&&d>=2) {
          const reduce=d>=3&&quiet&&count>5&&!inCheck&&!check(child)?1:0;
          v=-neg(child,next-reduce,-alpha-1+bias,-alpha+bias,ply+1)+bias;
          if(v>alpha&&(reduce||v<beta)) v=-neg(child,next,-beta+bias,-alpha+bias,ply+1)+bias;
        } else v=-neg(child,next,-beta+bias,-alpha+bias,ply+1)+bias;
        if(v>best) { best=v; pick=m; }
        if(v>alpha) alpha=v;
        if(alpha>=beta) {
          if(quiet&&!q) { killers[ply]=m; historyScore[m]+=d*d; }
          break;
        }
      }
      if(!count&&q&&!inCheck&&!C.pseudo(pos).some(m=>!check(after(pos,m),pos.turn))) return 0;
      if(!count&&(!q||inCheck)) return inCheck?ply-mate:0;
      if(!ply) root=pick;
      if(!q&&table.size<120000&&Math.abs(best)<mate-100)
        table.set(h,{move:pick,d,v:best,flag:best<=low?-1:best>=beta?1:0});
      return best;
    }
    try {
      for(let d=1;d<=depth;d++) {
        const score=neg(s,d,-Infinity,Infinity,0);
        answer={move:root,score,depth:d};
        if(Math.abs(score)>=mate-100) break;
      }
    } catch(e) { if(e!==stop) throw e; }
    return {...answer,nodes};
  }
  return {search,hash};
})(typeof Chess==='undefined'?require('./chess-rules.js'):Chess);
if(typeof module!=='undefined') module.exports=Player;
onmessage=({data:{positions,moves,level,me,review,hint,ms}})=>{
  if(review) {
    const errors=[];
    // Two searches per turn. Share the review budget across long games.
    const budget=1800, deadline=Date.now()+budget;
    const ms=Math.min(120,Math.ceil(budget/moves.length));
    // Start at the finish so slow devices still cover the decisive moves.
    for(let i=moves.length-1;i>=0&&Date.now()<deadline;i--) {
      const s=positions[i];
      if(s.turn!==me) continue;
      const opts={depth:4,useBook:false,ms};
      const best=Player.search(s,6,opts);
      if(best.move===moves[i]||!best.depth) continue;
      // Compare both moves at the same completed depth, from the player's side.
      const played=Player.search(s,6,{...opts,depth:best.depth,forced:moves[i]});
      if(played.depth!==best.depth&&Math.abs(played.score)<29900) continue;
      const loss=best.score-played.score;
      // Ignore small evaluation changes and moves that only delay forced mate.
      if(loss>=50&&best.score>-29900) errors.push({i,loss,move:best.move});
    }
    postMessage(errors.sort((a,b)=>b.loss-a.loss).slice(0,2));
    return;
  }
  const s=positions.pop();
  postMessage(Player.search(s,hint?6:level,{line:moves.map(Chess.uci),history:positions.map(Player.hash),ms,useBook:!hint}).move);
};
