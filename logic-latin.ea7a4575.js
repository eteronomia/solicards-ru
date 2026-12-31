 
 
 
const BIT=[1,2,4,8,16,32,64,128];
const span=(n,f)=>Array.from({length:n},(_,i)=>f(i));
 
const MAPS={};
const map=n=>MAPS[n] || (MAPS[n] = span(n*n,i=>{
  const row=span(n,k=>(i/n|0)*n+k).filter(k=>k!==i), col=span(n,k=>k*n+i%n).filter(k=>k!==i);
  return {row,col,all:[...row,...col]};
}));
const count=m=>{ let c=0; for (;m;m&=m-1) c++; return c; };
const held=(g,list)=>list.reduce((m,k)=>g[k]===null ? m : m|BIT[g[k]],0);
const signsOf=data=>[...new Set(data.g.filter(v=>v!==null))];
 
function fills(g,n,full) {
  let best=-1, free=0, few=9;
  for (let i=0;i<g.length;i++) if (g[i]===null) {
    const m=full&~held(g,map(n)[i].all), c=count(m);
    if (!c) return false;
    if (c<few) { few=c; best=i; free=m; }
  }
  if (best<0) return true;
  for (let v=0;v<8;v++) if (free&BIT[v]) {
    g[best]=v; const ok=fills(g,n,full); g[best]=null;
    if (ok) return true;
  }
  return false;
}
 
function table(g,n) {
  const t={n,full:BIT[n]-1,g,r:Array(n).fill(0),c:Array(n).fill(0)};
  g.forEach((v,i)=>{ if (v!==null) { t.r[i/n|0]|=BIT[v]; t.c[i%n]|=BIT[v]; } });
  return t;
}
const put=(t,i,v)=>{ t.g[i]=v; t.r[i/t.n|0]|=BIT[v]; t.c[i%t.n]|=BIT[v]; };
const take=(t,i)=>{ const b=~BIT[t.g[i]]; t.g[i]=null; t.r[i/t.n|0]&=b; t.c[i%t.n]&=b; };
const one=m=>m && !(m&m-1) ? 31-Math.clz32(m) : -1;
 
 
function known(t,i,plain) {
  const {n,g,r,c,full}=t, y=i/n|0, x=i%n, free=full&~(r[y]|c[x]), v=one(free);
  if (v>=0 || plain) return v;
  let row=free, col=free;
  for (let k=0;k<n;k++) {
    if (k!==x && g[y*n+k]===null) row&=c[k];
    if (k!==y && g[k*n+x]===null) col&=r[k];
  }
  const w=one(row);
  return w>=0 ? w : one(col);
}
 
function first(t,q) {
  if (known(t,q,true)>=0) return [];
  for (const i of map(t.n)[q].all) if (t.g[i]===null) {
    const v=known(t,i,true);
    if (v<0) continue;
    put(t,i,v); const ok=known(t,q,true)>=0; take(t,i);
    if (ok) return [i];
  }
  return null;
}
 
 
 
 
const CODE='01234abcdeABCDEvwxyz', LONG=[
   
  `d24ba1A2Dee13ac04Bxd2DA4b edacbaB43C10C4DczDb0d21a4 0DeB2bcd0e3Eb2v40cDBc1a4d CD014acdebw4cAd4AbD231e2a 1C0D4dzc0Ba3b42ebdca20eBD
21Aey3c4ba0e2dbB032EE3Ba2 a2dbec0be31Dza234A2B4B2dA d1xA4c0e1daD1E2eca3b1ED20 d142aaDBe2bE2v3e20dbc0DB4 edcba0E32BbAe3x2B04Dd21a4
4ca31x4dbAadbceB02EDD1e02 4yCAbbe32a0BEDc2a14dd201e dvbeC14dc0aced1EB203C301E EB023Czdb0acedbDA142132ae eBcdva2eb3D014CBD02424dab
dB4C0ec301bzA32ca14da3CBe 1ecAD4D12Adae120xdE1c1a34 0eB2DBa4322dae1Dbx0E4cdba 1zdCa3B2A4e0b32acebd2D0E1 bC40Dea1dca132e2DA41d4Cbv
CBe0d4D21ab2adeAEyc1301ec a2e31edb02w4dC0cb0EDD021E e23ba2DE01dBvc4aebdc1AC43 AwCd4104cd3c0eb2e3baEDBa2 bdaeccbe03ax1D4d42BA4A32B
24DA1b0Exd43CB00c13edbaec aD21zeC3a13BEcAb40d2c0bed 4B23Ace0b33cBaEbvD42adec1 4dxaBdc0beaebc310D4C21E3A 4d1c0A4CbD2aed1Bcy0E3bae2`,
   
  `C0B4d012DeD2EA1BE3xaedabc E2BDAcde0B1ayE23bAC4aec13 dcbea412AdBE0D2CvD1eA34Cb BC3E0cdeabA12ye4ABc3D4Ab2 0CdeBDABc42DzbAe1ad2B42a3
0E3bcd2aebC143AEABc3BD2az aE2bDc3EvBbcde04BA32d01CE 1veDC0EbC3ecd0bCdaB4312EA 3E20BC1Ed0eabcdbD0exACD14 4CBDa1EDACdb02ea32ebc04By
43ABCd1ecabA2DEc410DaCdz1 DcAwE1dC4A4a3CBabed2Ce103 ad1ce4BC03DxAeb2E31aBA4D2 2B4A3eC3bAbdac4d0CzBa41DC e2bdaDEcvb01eC3C30BE1Ad4C
DcB0413C4A4aDwC2eAD1ab4cd CeB3vA142dDCAB4ba3ec4D20b eb3a2By0cE3CBeACaEd1042bD 13cA4DCbE0c4aDbaBe2Dz0d1C D021EEcBA31eadc0de2BCby4A
dbxEaCaBD4B4A230de1cE23Ab 0cedbC03b441AcyD4BaCBD2eA 31EC04AbDCb32AEcea1daxdE1 2bDA4za23BAcE1Dde1c0bdAE2 21A3E3ECB0a2B4db3eaceA3Cw
B2EA3abcdeE30BcdzB2a2AD41 30bce214DAA2dEb1Ec0yEDa1C CD14Abeayc0bd24D2eABE0cB3 EB3a230ec10dxbEC4BdABCae3 D1CaE10zcDCE0314cdb0ADbe2
1aced3bE2AE3BAC0cdB4Cev31 ABC43Dveb2B4DcA2d1a44c0dB B3ECaA13E2c410dzaC3bdC0Be a3BEcea2w3dBE2Ab20dE24DA1 23ABedC4Awa412Dbad4c4BCD0`
].map(v=>v.split(/\s/));
function ready(level,R) {
  const code=R.pick(LONG[level]), n=5, five=[0,1,2,3,4], rows=R.shuffle(five), cols=R.shuffle(five), turned=R.coin(), all=[], part=[], way=[];
  span(n*n,i=>{
    const r=rows[i/n|0], c=cols[i%n], j=turned ? c*n+r : r*n+c, k=CODE.indexOf(code[i]);
    all[j]=k%5; part[j]=k/5|0;
  });
  const g=all.map((v,i)=>part[i] ? null : v), t=table(g.slice(),n), left=span(n*n,i=>i).filter(i=>part[i]===2);
   
  while (left.length) {
    const now=left.filter(i=>known(t,i,true)>=0), i=now.find(i=>way.length && map(n)[way.at(-1)].all.includes(i)) ?? now[0];
    put(t,i,all[i]); way.push(i); left.splice(left.indexOf(i),1);
  }
  return {all,g,q:part.indexOf(3),way};
}
 
function square(n,R) {
  const g=Array(n*n).fill(null);
  const go=i=>{
    if (i===n*n) return true;
    const used=held(g,map(n)[i].all);
    for (const v of R.shuffle(span(n,k=>k))) if (!(used&BIT[v])) { g[i]=v; if (go(i+1)) return true; }
    g[i]=null; return false;
  };
  go(0); return g;
}
 
const SIGNS=[
  A=>`<circle r="33" fill="${A.red}"/>`,
  A=>`<rect x="-29" y="-29" width="58" height="58" rx="3" fill="${A.teal}"/>`,
  A=>`<path d="M0 -38L38 0L0 38L-38 0Z" fill="${A.gold}" stroke="${A.gold}" stroke-width="4" stroke-linejoin="round"/>`,
  A=>`<path d="M-11 -35H11V-11H35V11H11V35H-11V11H-35V-11H-11Z" fill="${A.ink}" stroke="${A.ink}" stroke-width="3" stroke-linejoin="round"/>`,
  A=>`<path d="M0 -33L36 29H-36Z" fill="${A.red}" stroke="${A.red}" stroke-width="5" stroke-linejoin="round"/>`,
  A=>`<circle r="27" fill="none" stroke="${A.teal}" stroke-width="15"/>`,
  A=>`<path d="M-29 -33H29L-29 33H29Z" fill="${A.gold}" stroke="${A.gold}" stroke-width="5" stroke-linejoin="round"/>`,
  A=>`<path d="M-37 19A37 37 0 0 1 37 19Z" fill="${A.ink}" stroke="${A.ink}" stroke-width="4" stroke-linejoin="round"/>`
];
const U=72, sand='#cabb9e', cream='#f8eaca';
const sign=(v,x,y,u,A)=>A.at(+x.toFixed(2),+y.toFixed(2),+(u/100).toFixed(3),SIGNS[v](A));
 
function board(n,u,q,A) {
  const w=n*u, x=2+q%n*u, y=2+(q/n|0)*u;
   
  const c=(col,row)=>q===row*n+col ? 9 : 0, bend=(r,dx,dy)=>r ? `a9 9 0 0 1 ${dx*9} ${dy*9}` : '';
  return `<rect x="2" y="2" width="${w}" height="${w}" rx="9" fill="${A.paper}"/>`
    +`<path d="M${x+c(0,0)} ${y}H${x+u-c(n-1,0)}${bend(c(n-1,0),1,1)}V${y+u-c(n-1,n-1)}${bend(c(n-1,n-1),-1,1)}H${x+c(0,n-1)}${bend(c(0,n-1),-1,-1)}V${y+c(0,0)}${bend(c(0,0),1,-1)}Z" fill="${cream}"/>`
    +`<path d="${span(n-1,i=>`M${2+(i+1)*u} 2V${2+w}M2 ${2+(i+1)*u}H${2+w}`).join('')}" stroke="${sand}" stroke-width="${n===4 ? 2.2 : 2.8}"/>`
    +`<rect x="2" y="2" width="${w}" height="${w}" rx="9" fill="none" stroke="${A.teal}" stroke-width="${n===4 ? 3.6 : 4}"/>`;
}
export default {
  id:'latin', family:'patterns',
  make(level,R) {
     
    for (let i=0;i<3;i++) R.rand(2);
    const n=level<2 ? 4 : 5, full=BIT[n]-1, M=map(n);
     
    const four=[0,1,2,3].map(c=>c+4*R.rand(2)), names=R.shuffle(n===4 ? four : [...four,R.pick(span(8,i=>i).filter(v=>!four.includes(v)))]);
    const done=({all,g,q,way},why)=>{
       
      const open=full&~held(g,M[q].all), others=R.shuffle(span(n,v=>v).filter(v=>v!==all[q])).sort((a,b)=>!(open&BIT[a])-!(open&BIT[b]));
      return {data:{n,q,g:g.map(v=>v===null ? null : names[v]),way},answer:names[all[q]],wrong:others.map(v=>names[v]),why};
    };
    if (level>1) return done(ready(level-2,R),'more');
    const kind=level===0 ? R.pick(['row','column','both']) : 'one';
    for (let go=0;go<40;go++) {
      const all=square(n,R), q=R.rand(n*n), g=all.slice(), {row,col}=M[q]; g[q]=null;
      let way=[];
      if (level===0) {
        g.fill(null);
        if (kind==='both') {
          const a=R.between(1,2), b=a===1 ? 2 : R.between(1,2);
          for (const k of [...R.shuffle(row).slice(0,a),...R.shuffle(col).slice(0,b)]) g[k]=all[k];
          if (count(held(g,M[q].all))!==3) continue;
        } else {
          const [line,other]=kind==='row' ? [row,col] : [col,row];
          for (const k of line) g[k]=all[k];
          for (const k of R.shuffle(other).slice(0,R.rand(2))) g[k]=all[k];
        }
         
        const rest=R.shuffle(span(16,i=>i).filter(i=>i!==q && !M[q].all.includes(i)));
        for (const k of rest.slice(0,R.between(3,4))) g[k]=all[k];
      } else {
         
        const gone=[], t=table(g,n);
        for (const k of R.shuffle(span(n*n,i=>i).filter(i=>i!==q))) { take(t,k); if (first(t,q)) gone.push(k); else put(t,k,all[k]); }
         
        const long=()=>![...t.r,...t.c].some(m=>one(full&~m)>=0) && known(t,q,false)<0;
        if (!long()) continue;
         
        const goal=R.between(6,8);
        gone.sort((a,b)=>(all[b]===all[q])-(all[a]===all[q]));
        for (const k of gone) {
          if (g.filter(x=>x!==null).length>=goal) break;
          put(t,k,all[k]); if (!long()) take(t,k);
        }
        way=first(t,q);
      }
      const seen=span(n,v=>g.filter(x=>x===v).length), mine=seen[all[q]];
      if (seen.includes(0)) continue;
       
      if (seen.filter(c=>c<=mine).length===1 && R.rand(level ? 12 : 4)) continue;
      return done({all,g,q,way},kind);
    }
    return null;
  },
  accepts(data,a) {
    const signs=signsOf(data), full=signs.reduce((m,v)=>m|BIT[v],0), g=data.g.slice();
    if (!signs.includes(a) || held(g,map(data.n)[data.q].all)&BIT[a]) return false;
    g[data.q]=a; return fills(g,data.n,full);
  },
  clue({n,g,q},A) {
    const x=i=>2+(i%n+.5)*U, y=i=>2+((i/n|0)+.5)*U;
    return A.svg(n*U+4,n*U+4,board(n,U,q,A)+g.map((v,i)=>v===null ? '' : sign(v,x(i),y(i),n===4 ? 62 : 68,A)).join('')+A.text('?',x(q),y(q)+17,n===4 ? 48 : 54,A.red));
  },
  card:(data,a,A)=>sign(a,50,50,82,A),
   
   
  solution({n,q,way,...data},answer,A) {
    const g=data.g.slice(), full=signsOf(data).reduce((m,v)=>m|BIT[v],0), M=map(n), steps=[...way,q], found=[];
     
    const plan=(i,line,x,y,u)=>span(n*n,k=>`<rect x="${(x+k%n*u).toFixed(1)}" y="${(y+(k/n|0)*u).toFixed(1)}" width="${(u-1.4).toFixed(1)}" height="${(u-1.4).toFixed(1)}" rx="1.5" fill="${k===i ? A.red : line.includes(k) ? g[k]===null ? '#c9bd9e' : found.includes(k) ? A.gold : A.teal : '#e9dfc8'}"/>`).join('');
    const last=(i,v,x,y,b)=>`<rect x="${x.toFixed(1)}" y="${y-b/2}" width="${b}" height="${b}" rx="6" fill="${cream}" stroke="${A.gold}" stroke-width="${i===q ? 3 : 1.5}"/>`+sign(v,x+b/2,y,b-6,A);
    const art=steps.map((i,s)=>{
      const v=Math.log2(full&~held(g,M[i].all)), {row,col}=M[i];
       
      const line=count(held(g,row))===n-1 ? row : count(held(g,col))===n-1 ? col : M[i].all;
      const from=line.filter((k,j)=>g[k]!==null && line.findIndex(m=>g[m]===g[k])===j);
      let art, x;
      if (n>4) {
        x=2+s%3*118.5;
        art=A.text(s+1,x+7,32,17)+plan(i,line,x+17,7,7.8)+A.sign('→',x+66.5,26,.5)+last(i,v,x+76.5,26,33);
      } else {
        x=way.length ? 36.5 : 52.5;
        art=(way.length ? A.text(s+1,x-23,39,22) : '')+plan(i,line,x,7,12);
        x+=70;
        from.forEach((k,j)=>{
          if (found.includes(k)) art+=`<rect x="${x+j*36+2}" y="15" width="32" height="32" rx="5" fill="${cream}" stroke="${A.gold}" stroke-width="1.5"/>`;
          art+=sign(g[k],x+(j+.5)*36,31,found.includes(k) ? 28 : 31,A);
        });
        art+=A.sign('→',x+132,31,.8)+last(i,v,x+156,31,42);
      }
      g[i]=v; found.push(i);
      return art;
    });
    return (n>4 ? span(Math.ceil(art.length/3),i=>art.slice(i*3,i*3+3).join('')) : art).map(line=>A.svg(350,n>4 ? 52 : 62,line)).join('');
  },
  thumb(A) {
    const u=30.6, o=4, g=[0,1,2,1,2,0,2,null,1], x=i=>o+(i%3+.5)*u, y=i=>o+((i/3|0)+.5)*u;
    return `<rect x="${o}" y="${o}" width="92" height="92" rx="7" fill="${A.paper}"/><rect x="${o+u}" y="${o+2*u}" width="${u}" height="${u}" fill="${cream}"/>`
      +`<path d="${[1,2].map(i=>`M${o+i*u} ${o}V96M${o} ${o+i*u}H96`).join('')}" stroke="${sand}" stroke-width="2.5"/>`
      +`<rect x="${o}" y="${o}" width="92" height="92" rx="7" fill="none" stroke="${A.teal}" stroke-width="5"/>`
      +g.map((v,i)=>v===null ? A.text('?',x(i).toFixed(1),(y(i)+9.8).toFixed(1),28,A.red) : sign(v,x(i),y(i),v===2 ? 28 : 31,A)).join('');
  }
};
