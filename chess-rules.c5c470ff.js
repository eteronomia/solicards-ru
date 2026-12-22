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
  function attacked(b,i,p,checks) {
    if(b[i-p*15]===p||b[i-p*17]===p) {
      if(!checks) return true;
      for(const j of [i-p*15,i-p*17]) if(b[j]===p) checks.push(j);
    }
    for(const d of knight) if(b[i+d]===2*p) { if(!checks) return true; checks.push(i+d); }
    for(let n=0;n<8;n++) {
      const d=all[n];
      for(let j=i+d;!(j&136);j+=d) {
        const a=b[j]*p;
        if(!a) continue;
        if(a===5 || a===(n<4?3:4) || (a===6 && j===i+d)) { if(!checks) return true; checks.push(j); }
        break;
      }
    }
    return !!checks?.length;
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
