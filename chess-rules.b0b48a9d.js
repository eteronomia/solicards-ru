 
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
  const possibleEp=({b,turn:p,ep:i})=>i>>4===(p>0?5:2)&&!b[i]&&b[i-16*p]===-p&&!b[i+16*p];
  function parse(fen=start) {
    const [rows,color,castle,ep,half,full]=fen.split(' '), b=Array(128).fill(0);
    let i=112;
    for(const c of rows) {
      if(c==='/') i-=24;
      else if(+c) i+=+c;
      else b[i++]=glyph.indexOf(c.toUpperCase())*(c===c.toUpperCase()?1:-1);
    }
    const mask=[...'KQkq'].reduce((v,c,i)=>v|(castle.includes(c)?1<<i:0),0);
    const s={b,turn:color==='w'?1:-1,mask,ep:ep==='-'?-1:index(ep),half:+half||0,full:+full||1,w:b.indexOf(6),k:b.indexOf(-6)};
    if(!possibleEp(s)) s.ep=-1;
    return s;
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
  function fen(s) {
    const rows=[];
    for(let y=7;y>=0;y--) {
      let row='',gap=0;
      for(let x=0;x<8;x++) {
        const v=s.b[16*y+x];
        if(!v) { gap++; continue; }
        row+=(gap||'')+(v>0?glyph[v]:glyph[-v].toLowerCase()); gap=0;
      }
      rows.push(row+(gap||''));
    }
    const rights=[...'KQkq'].filter((_,i)=>s.mask>>i&1).join('');
    return [rows.join('/'),s.turn>0?'w':'b',rights||'-',s.ep<0?'-':name(s.ep),s.half,s.full].join(' ');
  }
   
  function fault(s) {
    const {b,turn:p}=s, all=v=>squares.filter(i=>b[i]===v);
    const w=all(6),k=all(-6);
    if(w.length!==1||k.length!==1) return 'kings';
    [s.w]=w; [s.k]=k;
    if([1,-1].some(v=>all(v).some(i=>i<8||i>=112))) return 'pawns';
    if(check(s,-p)) return 'check';
    const at=(i,v)=>b[i]===v;
    if(!at(4,6)) s.mask&=12; if(!at(116,-6)) s.mask&=3;
    for(const [i,v,bit] of [[7,4,1],[0,4,2],[119,-4,4],[112,-4,8]]) if(!at(i,v)) s.mask&=~bit;
    if(!possibleEp(s)) s.ep=-1;
    return '';
  }
   
  function find(s,text,L=letters,list=moves(s)) {
    const castle=/^[O0o]-?[O0o](-?[O0o])?[+#!?]*$/.exec(text);
    if(castle) return list.find(m=>Math.abs(s.b[from(m)])===6&&to(m)-from(m)===(castle[1]?-2:2));
    const plain=text.replace(/[x:+#!?=.()\s×–-]|e\.?p\.?$/g,'');
    for(const set of [L,letters,['','','♘','♗','♖','♕','♔'],['','','♞','♝','♜','♛','♚']]) for(const low of [0,1]) {
      const t=low?plain.toLowerCase():plain, sign=a=>low?set[a].toLowerCase():set[a];
      const starts=[2,3,4,5,6].filter(a=>set[a]?.trim()&&t.startsWith(sign(a))).sort((a,b)=>set[b].length-set[a].length);
      for(const a of [0,...starts]) {
        const m=/^([a-h])?([1-8])?([a-h][1-8])(.*)$/.exec(a?t.slice(sign(a).length):t);
        if(!m || low && !a && m[1] && !m[2] && /^[A-H]/.test(plain)) continue;
        const turn=m[4]?[5,4,3,2].find(a=>set[a]&&m[4].toLowerCase()===set[a].toLowerCase()):0;
        if(m[4]&&!turn) continue;
        const fit=list.filter(x=>name(to(x))===m[3]&&(!m[1]||name(from(x))[0]===m[1])&&(!m[2]||name(from(x))[1]===m[2])&&
          (a?Math.abs(s.b[from(x)])===a:Math.abs(s.b[from(x)])===1||m[1]&&m[2])&&(promo(x)?promo(x)===(turn||5):!turn));
        if(fit.length===1) return fit[0];
      }
    }
  }
   
  function read(text,L) {
    text=text.trim();
    const line=/^[1-8pnbrqkPNBRQK]+(\/[1-8pnbrqkPNBRQK]+){7}(\s+[wb](\s+\S+){0,4})?$/;
    function position(f) {
      const [rows,side='w',rights='-',ep='-',half='0',full='1']=f.split(/\s+/);
      if(!rows.split('/').every(r=>[...r].reduce((n,c)=>n+(+c||1),0)===8)) return;
      if(rights!=='-'&&(!/^[KQkq]+$/.test(rights)||new Set(rights).size!==rights.length)) return;
      if(ep!=='-'&&!/^[a-h][36]$/.test(ep)) return;
      if(![half,full].every(n=>/^\d+$/.test(n)&&Number.isSafeInteger(+n))||!+full) return;
      const s=parse([rows,side,rights,ep,half,full].join(' '));
      if(!fault(s)) return fen(s);
    }
    if(line.test(text)) {
      const f=position(text);
      if(f) return {fen:f,moves:[]};
      return;
    }
    const tags={};
    text=text.replace(/\[\s*(\w+)\s+"([^"]*)"\s*\]/g,(_,k,v)=>{tags[k]=v;return ' ';}).replace(/\{[^}]*\}/g,' ').replace(/;[^\n]*/g,' ');
    for(let old;old!==text;) { old=text; text=text.replace(/\([^()]*\)/g,' '); }
    let f;
    if(tags.FEN!==undefined) {
      const start=tags.FEN.trim();
      if(!line.test(start)||!(f=position(start))) return;
    }
    let s=parse(f); const out=[];
    for(const word of text.replace(/\$\d+/g,' ').replace(/\d+\s*\.+/g,' ').split(/\s+/)) {
      if(!word||/^(\*|1-0|0-1|1\/2-1\/2|½-½|[!?]+)$/.test(word)) continue;
      const m=(Object.keys(tags).length ? find(s,word) : undefined) ?? find(s,word,L);
      if(!m) return;
      out.push(m); s=after(s,m);
    }
    return out.length||f?{fen:f,moves:out,tags}:undefined;
  }
  return {start,parse,squares,name,index,from,to,promo,uci,pseudo,attacked,check,moves,after,key,insufficient,end,san,fen,fault,find,read,letters};
})();
if(typeof module!=='undefined') module.exports=Chess;
