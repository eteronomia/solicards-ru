 
 
 
const TOP=1, RIGHT=2, BOTTOM=4, LEFT=8;
const sides=[0,15,TOP|LEFT,TOP|RIGHT,BOTTOM|RIGHT,BOTTOM|LEFT];  
const halves=c=>c.filter(v=>v>1).length, area=c=>c.reduce((n,v)=>n+(v>1?1:v*2),0);
const cells=f=>[...f.join('')].map(Number);
const turn=f=>[...f[0]].map((_,x)=>f.map(r=>'012345'[[0,1,3,4,5,2][r[x]]]).reverse().join(''));
const flip=f=>f.map(r=>[...r].map(v=>[0,1,3,2,5,4][v]).reverse().join(''));
 
 
 
const stocks=[
  '111100100 011110100 100111100 010111100 001111100 010111010 111110100 111101100 110111100 101111100 011111100 110111010 101111010'
    +' 111111100 111111010 111011110 011111110 111101101 101111101',
  '001012120 001041120 001542120 001542310 001112120 001041112 001501311 001112310 001501112 001412110 001411120 001541110 001401112'
    +' 041412120 035501311 001541312 011423150 001541123 001542115 010415123 011123350 001112235 031501312 042415231 035541312 041412235'
    +' 011412110 011112120 010415111 011411120 001411112 001541111 001111312 001112115 001111123 011112310 031501111 041410111 001111231'
    +' 104101112 010115311 011411201 011411103 105101311 012410111 011410115 041411231 031541112 041411123 031541311 012115231 015411231'
    +' 015411123 104311412 104112315 011112235 041411111 015111311 011411112 015411111 011111312 011111123 104111112 104111311 011111231'
    +' 105111112 105111311 111101153 415111312 112315411 111312415 112115231 115311412 111112235',
  '0004100411042314154111111 0011104231415411112011200 0041104101411011114212320 0004100411112311204131112 0010004150412351154111111'
    +' 0041111111150013154203120 0041004215420111501111112 0004100421412011154111112 0041104231420411111231120 0015004235420411541111111'
    +' 0004145421112011154211120 0011111231120413541203120 0004145421112013154103111 0015004235415411111211120 0015004115412311154211120'
    +' 0411142311100311000131112 0000104501423111541111111 0015004115421111011211120 0004111111100413541103112 0415041035111113111203120'
    +' 0041104101412411241211120 0041104231415421111031110 0015004235415011115111112 0041104231420011154131111 0015004115412311204111112'
    +' 0004115411112311204211120 0041104201424111411211120 0041504111412311154231120 0411541111150313154203120 0041111231120421541011110'
    +' 0011104111412311204211120 0041504111411111201231120 0111142311100313111203120 0041104111420111111212320 0041104241420111501131111'
    +' 0041104231420411541111112 0411141121112013154203120 0041504111412311204131112 0041504111423111503131112 0411141231120011500111112'
    +' 0004145411131111011211120 0000104111412311154111112 0041504111420411541131111 0411141111150011154212320 0411142311100313541103111'
    +' 0011104111423111541231120 0041104211420111541111231 0411141211120313504103111 0015004115423111541131111 0411541031110411141231120'
    +' 0411541111123113541203120 0041004235415411111111111 0411141201115013115103112 0411141231110013154103111 0041511111120411541211120'
    +' 0041511111150313154103111 0041111231110413141103112 0411541101111513111203120 0004111111112313154103112 0004111111112311154231120'
    +' 0411142311150311154211120 0411141231120411541211120 0411141231115413111203120 0041104231415411111132311 0411541111120413541103112'
    +' 0411141231110413141103231 0041104111423121541511112 0041104111412311154132311 0004111111123111541211120 1111510031100411541131112'
    +' 0004111111123111503131112 0411141111123111004211120 0004145411112311154131111 0411142311350314154111112 0411141121112011150132311'
    +' 0115041215120111541131111 1004515411112311204111111 0411141101112411241211120 0041511111123113541103111 0411542311150311154131111'
    +' 0411541231120411541131111 0411541111112311154231120 0411142311154113111103231 0041511211120111541111112 0411141031111111111212320'
    +' 0411141111111013115103231 0411142311150121151511112 0411541111112311204131112 0411542041154111111131112 0411541231310414141111111'
    +' 0411141231115011115132311 0411141111123121503511112 0411142311150111151132311 0411141111120411541111232'
].map((s,level)=>{
  const by=[];  
  for (const t of s.split(' ')) { const f=t.match(level<2 ? /.../g : /...../g), c=cells(f); (by[area(c)]=by[area(c)]||[]).push({f,n:halves(c)}); }
  return by;
});
 
const apart=(a,b)=>{ const x=a.join(''), y=b.join(''); return [...x].filter((v,i)=>v!==y[i]).length; };
 
const corner=[null,[[0,0],[1,0],[1,1],[0,1]],[[0,0],[1,0],[0,1]],[[0,0],[1,0],[1,1]],[[1,0],[1,1],[0,1]],[[0,0],[1,1],[0,1]]];
function outline(f,X,Y) {
  const edges=new Map();
  f.forEach((r,y)=>[...r].forEach((v,x)=>{
    const p=(corner[v]||[]).map(([a,b])=>(x+a)+','+(y+b));
    p.forEach((a,i)=>{ const b=p[(i+1)%p.length]; if (edges.get(b)?.has(a)) edges.get(b).delete(a); else edges.set(a,(edges.get(a)||new Set()).add(b)); });
  }));
  let d='';
  for (const [a,s] of edges) while (s.size) {
    const walk=[];
    for (let p=a;;) { const [q]=edges.get(p); edges.get(p).delete(q); walk.push(p.split(',').map(Number)); if ((p=q)===a) break; }
    d+='M'+walk.filter(([x,y],i)=>{
      const [a,b]=walk[(i+walk.length-1)%walk.length], [e,g]=walk[(i+1)%walk.length];
      return (x-a)*(g-y)!==(y-b)*(e-x);
    }).map(([x,y])=>X(x)+' '+Y(y)).join('L')+'Z';
  }
  return d;
}
const inner=(f,X,Y,u)=>f.flatMap((r,y)=>[...r].map((v,x)=>
  (sides[v]&RIGHT && sides[r[x+1]||0]&LEFT ? `M${X(x+1)} ${Y(y)}v${u}` : '')
  +(sides[v]&BOTTOM && sides[f[y+1]?.[x]||0]&TOP ? `M${X(x)} ${Y(y+1)}h${u}` : ''))).join('');
const pale='#d9cdb3', soft='#79ab9b';
 
function sheet(f,u,x0,y0,A,free=[0,0],split,pen=1.8) {
  const w=f[0].length, h=f.length, X=n=>+(x0+n*u).toFixed(2), Y=n=>+(y0+n*u).toFixed(2), [l,t]=free;
  let grid='';
  for (let x=-l;x<=w+l;x++) grid+=`M${X(x)} ${Y(-t)}V${Y(h+t)}`;
  for (let y=-t;y<=h+t;y++) grid+=`M${X(-l)} ${Y(y)}H${X(w+l)}`;
  const half=split ? f.flatMap((r,y)=>[...r].map((v,x)=>v>1 ? 'M'+corner[v].map(([a,b])=>X(x+a)+' '+Y(y+b)).join('L')+'Z' : '')).join('') : '';
  const lines=inner(f,X,Y,u);
  return `<path d="${grid}" stroke="${pale}" stroke-width="${pen}" stroke-linecap="square"/><path d="${outline(f,X,Y)}" fill="${A.teal}" fill-rule="evenodd"/>`
    +(half ? `<path d="${half}" fill="${A.gold}"/>` : '')+(lines ? `<path d="${lines}" stroke="${split?A.paper:soft}" stroke-width="${split?3:pen}"/>` : '');
}
 
function small(f,A,split) {
  const w=f[0].length, h=f.length, u=h>4 ? 19.4 : 30, pen=split?2.4:2.2;
  return sheet(f,u,50-w*u/2,50-h*u/2,A,[0,0],split,pen);
}
export default {
  id:'area', family:'pieces', levels:[0,1,2],
  make(level,R) {
    const stock=stocks[Math.min(level,2)], step=level<2 ? 2 : 1, sizes=stock.flatMap((q,a)=>[a]), used=[];
     
    const find=(T,wish=()=>true)=>{
      const some=stock[T].filter(q=>wish(q.n) && used.every(u=>u.q!==q));
      for (let i=0;some.length && i<8;i++) {
        const q=R.pick(some); let f=R.coin() ? flip(q.f) : q.f;
        for (let k=R.rand(4);k;k--) f=turn(f);
        if (used.every(u=>apart(f,u.f)>=f.length**2/3)) { used.push({q,f}); return {f,n:q.n}; }
      }
    };
     
     
    const rank=R.rand(4), ragged=R.rand(4), want=R.pick(sizes);
    const less=sizes.filter(T=>T<want && T>=want-step*2-step%2), more=sizes.filter(T=>T>want && T<=want+step*2+step%2);
    if (rank && !less.length || rank<3 && !more.length) return null;
    const first=find(want), answer=find(want,n=>!level || n!==first.n);
    if (!answer) return null;
     
    const others=R.shuffle(R.list(3,i=>R.pick(i<rank ? less : more))); let trap;
    const at=level ? others.findIndex(T=>trap=find(T,n=>n===want+first.n-T)) : 3;
    if (at<0) return null;
    const wrong=others.map((T,j)=>j===at ? trap : find(T));
    if (!wrong.every(Boolean)) return null;
    if (wrong.filter(q=>q.n<answer.n).length>ragged || wrong.filter(q=>q.n<=answer.n).length<ragged) return null;
    return {data:{figure:first.f},answer:answer.f,wrong:R.shuffle(wrong.map(q=>q.f)),why:['squares','halves','hole'][Math.min(level,2)]};
  },
  accepts:({figure},a)=>area(cells(a))===area(cells(figure)),
  clue({figure},A) {
    const w=figure[0].length, h=figure.length, u=h>4?26:34;
    return A.svg((w+6)*u+4,(h+2)*u+4,`<rect x="2" y="2" width="${(w+6)*u}" height="${(h+2)*u}" fill="${A.paper}"/>`+sheet(figure,u,3*u+2,u+2,A,[3,1]));
  },
  card:(data,a,A)=>small(a,A),
   
  solution({figure},a,A) {
    const sq=(x,y,s,c)=>`<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="${c}"/>`;
    const odd=area(cells(a))%2, icon=odd?212:186, wide=icon+26;
    const number=(n,y,c=A.ink)=>`<text x="173" y="${y}" text-anchor="end" fill="${c}" font-size="34" font-weight="700">${n>1?Math.floor(n/2):''}</text>`
      +(n%2 ? `<text x="${n>1?173:152}" y="${y}" fill="${c}" font-size="34" font-weight="700">½</text>` : '');
    const sum=f=>{
      const c=cells(f), n=halves(c), full=c.filter(v=>v===1).length;
      const art=small(f,A,true);
      if (!n) return art+A.text(full,146,65,44)+sq(178,36,28,A.teal);
      return art+number(full*2,26)+sq(icon,1,26,A.teal)
        +A.text('+',117,59,30,A.red)+number(n,60)+`<path d="M${icon} 34h26l-26 26Z" fill="${A.gold}"/><path d="M${icon+26} 34v26h-26Z" fill="${A.gold}"/><path d="M${icon+26} 34l-26 26" stroke="${A.paper}" stroke-width="3"/>`
        +`<path d="M106 67H${wide}" stroke="${A.ink}" stroke-width="3"/>`+number(area(c),98,A.red);
    };
    const step=halves(cells(a)) ? wide+54 : 278;
    return A.svg(step+(halves(cells(a)) ? wide : 208),100,sum(figure)+A.sign('=',halves(cells(a)) ? wide+26 : 243)+A.at(step,0,1,sum(a)));
  },
   
  thumb:A=>`<path d="M4 3H50V49H4Z" fill="${A.teal}"/><path d="M50 53L96 99H4Z" fill="${A.gold}"/><path d="M27 3V49M4 26H50" stroke="${soft}" stroke-width="4"/><path d="M29 76H71M27 78V99M50 60V99M73 78V99" stroke="#dcbb86" stroke-width="4"/><path d="M25 78L29 74V78ZM75 78L71 74V78Z" fill="#dcbb86"/>`
    +`<path d="M64 21H86M64 32H86" stroke="${A.ink}" stroke-width="7" stroke-linecap="round"/>`
};
