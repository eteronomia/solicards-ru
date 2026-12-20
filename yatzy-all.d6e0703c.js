// Five dice. A sheet has one bit per open box and one for a scored (not crossed out) five.
var Yatzy = (() => {
  const range = n => Array.from({length:n},(_,i) => i), sum = a => a.reduce((x,y) => x+y,0);
  function rules(lang,{order=0,variant=0}={}) {
    const es = lang === 'es', north = !es && !['de','nl','fr'].includes(lang);
    const n = north ? 15 : es ? 11-variant : 13, five = es ? 9 : n-1;
    const goal = es ? 0 : order && ['en','no'].includes(lang) ? 42 : 63;
    const sharp = north && variant, rolls = north || es || !variant ? 3 : lang === 'fr' ? 1 : 2;
    const repeat = north || es ? 0 : lang === 'de' ? 50 : 100;
    const early = order && lang === 'no', bonus = es ? 0 : north ? 50 : 35;
    const key = [north?'n':es?'g'+n:'y'+repeat,order,goal,+sharp,rolls,+early].join('-');
    return {lang,es,north,n,five,goal,sharp,rolls,repeat,early,bonus,order,key,all:(1<<n)-1};
  }
  function scores(r,d,fresh) {
    const c = range(7).fill(0);
    for (const v of d) c[v]++;
    const a = c.slice(1).map((x,i) => x*(i+1)), total = sum(a), high = k => c.findLastIndex(x => x>=k);
    const house = c.includes(3) && c.includes(2), five = c.includes(5), straight = c.filter(Boolean).length===5;
    const small = straight && !c[6], large = straight && !c[1];
    if (r.es) {
      const plus = fresh ? 5 : 0;
      return a.concat(small || large || straight && !c[2] ? 20+plus : 0,house ? 30+plus : 0,high(4)>0 ? 40+plus : 0,five ? 60 : 0,five ? 60 : 0).slice(0,r.n);
    }
    if (r.north) {
      const pairs = range(7).filter(i => c[i]>=2), k = r.sharp && fresh ? 2 : 1;
      return a.concat((pairs.at(-1)||0)*2*k,pairs.length===2 ? sum(pairs)*2*k : 0,
        Math.max(0,high(3))*3*k,Math.max(0,high(4))*4*k,small?15*k:0,large?20*k:0,house?total*k:0,total,five?50*k:0);
    }
    const run = c.slice(1).map(x => +!!x).join('').includes('1111');
    return a.concat(high(3)>0?total:0,high(4)>0?total:0,house?25:0,run?30:0,small||large?40:0,total,five?50:0);
  }
  // With a repeat, use the matching number first. If it is filled the roll is a joker below.
  function allowed(r,m,live,a) {
    const first = m & -m, five = a[r.five];
    if (r.order) return first | (r.early && five ? m & (1<<r.five) : 0);
    if (r.repeat && live && five) return (m & (1<<(a.findIndex(Boolean)))) || (m & ~63) || m;
    return m;
  }
  function points(r,i,live,a) {
    if (i===10 && r.es && !live) return 0;
    if (live && r.repeat && a[r.five] && i>=8 && i<=10) return [25,30,40][i-8];
    return a[i];
  }
  function start(o={},lang='da') {
    const r = rules(lang,o);
    return {o,r,sheets:range(o.players||2).map(() => ({boxes:range(r.n).fill(null),extra:0,m:r.all,upper:0,live:false})),
      turn:0,roll:0,dice:[1,2,3,4,5],held:0,locked:0,fresh:false,end:false};
  }
  const total = (r,s) => sum(s.boxes)+s.extra+(s.upper>=r.goal?r.bonus:0);
  function choices(S) {
    const {r,dice,fresh,turn,sheets} = S, {m,live} = sheets[turn], a = scores(r,dice,fresh);
    const mask = allowed(r,m,live,a);
    return a.map((_,i) => S.roll && !S.end && mask>>i&1 ? points(r,i,live,a) : null);
  }
  function play(S,move,random=Math.random) {
    const {r,turn,sheets,roll,held} = S, s = sheets[turn];
    if (S.end) return false;
    if (move==='roll') {
      if (roll>=r.rolls || held===31) return false;
      S.dice = S.dice.map((v,i) => held>>i&1 ? v : 1+Math.floor(random()*6));
      S.roll++; S.fresh = r.es ? !roll : !held;
      if (r.es) {
        S.locked = held;
        if (!roll && S.dice.every(v => v===S.dice[0])) { S.end = true; S.instant = turn; }
      }
    } else if (move.hold!=null) {
      if (!roll || roll>=r.rolls || (move.hold&S.locked)!==S.locked || (move.hold&31)!==move.hold) return false;
      S.held = move.hold;
    } else {
      const i = move.box, p = choices(S)[i];
      if (!Number.isInteger(i) || p==null) return false;
      if (s.live && r.repeat && S.dice.every(v => v===S.dice[0])) s.extra+=r.repeat;
      s.boxes[i]=p; s.m^=1<<i;
      if (i<6) s.upper+=p;
      if (i===r.five && p) s.live=true;
      if (r.es && i===10 && p) { S.end=true; S.instant=turn; return true; }
      S.turn=(turn+1)%sheets.length; S.roll=S.held=S.locked=0;
      S.end=!sheets[S.turn].m;
    }
    return true;
  }

  // Unordered rolls form a lattice. Averaging the six children adds one random die.
  // Taking the best parent releases one more die. Both passes visit just 462 nodes.
  const dice=[[]], id=new Map([['',0]]), code=d => d.slice().sort().join('');
  for (let i=0;i<dice.length;i++) if (dice[i].length<5) for (let k=dice[i].at(-1)||1;k<=6;k++) {
    const d=dice[i].concat(k); id.set(code(d),dice.length); dice.push(d);
  }
  // Six base-six digits count each face, so a subset needs no sorting during play.
  const powers=[0,1,6,36,216,1296,7776], byCount=new Int16Array(46656);
  dice.forEach((d,i)=>{ byCount[sum(d.map(k=>powers[k]))]=i; });
  const H=210, N=462, next=new Int16Array(H*6), sub=dice.map(() => []);
  for (let i=0;i<H;i++) for (let k=1;k<=6;k++) {
    const j=id.get(code(dice[i].concat(k))); next[i*6+k-1]=j;
    if (sub[j].at(-1)!==i) sub[j].push(i);
  }
  const holds=dice.map((d,i) => range(1<<d.length).map(mask => id.get(code(d.filter((_,k) => mask>>k&1))))
    .filter((x,j,a) => a.indexOf(x)===j && x<H));
  const contains=(h,l) => holds[h].includes(l);
  function average(v) {
    for (let i=H-1;i>=0;i--) {
      const j=i*6;
      v[i]=(v[next[j]]+v[next[j+1]]+v[next[j+2]]+v[next[j+3]]+v[next[j+4]]+v[next[j+5]])/6;
    }
  }
  function improve(v) {
    for (let i=1;i<N;i++) {
      const p=sub[i]; let b=v[i];
      for (let j=0;j<p.length;j++) if (v[p[j]]>b) b=v[p[j]];
      v[i]=b;
    }
  }
  // For Generala the second decision may only add to the first hold.
  let locked;
  function prepareLocks() {
    if (!locked) locked=range(H).map(h => {
      const count=new Map();
      function add(i) {
        if (i>=H) count.set(i,(count.get(i)||0)+1);
        else for (let k=0;k<6;k++) add(next[i*6+k]);
      }
      add(h);
      // Each row is a multiplicity, the number of legal continuations and their indices.
      const rows=[];
      for (const [i,n] of count) {
        const keep=holds[i].filter(j=>contains(j,h));
        rows.push(n,keep.length+1,i,...keep);
      }
      return {rows:Uint16Array.from(rows),den:6**(5-dice[h].length)};
    });
  }
  function lockedMeans(v,options=range(H),out=v.slice()) {
    for (const h of options) {
      let x=0;
      const {rows,den}=locked[h];
      for (let k=0;k<rows.length;) {
        const n=rows[k++], size=rows[k++], end=k+size;
        let b=v[rows[k++]];
        while (k<end) b=Math.max(b,v[rows[k++]]);
        x+=n*b;
      }
      out[h]=x/den;
    }
    return out;
  }

  // Index only reachable subtotals. Merge all totals that can no longer make the bonus.
  function book(r) {
    if (r.es) prepareLocks();
    const index=new Int32Array(2*r.all+2), states=[], reachable=range(64).map((_,m) => {
      let a=new Set([0]), max=0;
      for (let k=1;k<=6;k++) if (m>>(k-1)&1) max+=5*k;
      else a=new Set([...a].flatMap(x => range(6).map(n => Math.min(r.goal,x+n*k))));
      return [...new Set([...a].map(x => x+max<r.goal ? 0 : x))].sort((a,b) => a-b);
    });
    const offsets=reachable.map(rows=>{
      const a=new Uint8Array(r.goal+1);
      rows.forEach((u,i)=>{a[u]=i;});
      return a;
    });
    let count=0;
    for (let m=0;m<=r.all;m++) {
      if (r.order && m && (m|(m&-m)-1)!==r.all && !(r.early && (m|(m&-m)-1)===(r.all>>1))) continue;
      const two=!(m>>r.five&1) && (r.repeat || r.es && r.n===11);
      for (let l=0;l<=+!!two;l++) {
        const rows=reachable[m&63], base=count;
        index[2*m+l]=base; count+=rows.length;
        states.push({m,l,rows,base});
      }
    }
    const ev=new Float64Array(count);
    function load(bytes) {
      let i=0;
      for (const {base,rows} of states) {
        let v=0;
        for (let k=base;k<base+rows.length;k++) {
          const d=bytes[i++];
          v=d===255 ? bytes[i++] | bytes[i++]<<8 : v+d;
          ev[k]=v/10;
        }
      }
      if (i!==bytes.length) throw Error('Wrong Yatzy table');
    }
    const lookup=(m,l,u) => ev[index[2*m+l]+offsets[m&63][Math.min(u,r.goal)]];
    const plain=dice.map(d => d.length===5 && scores(r,d,false));
    const special=r.sharp||r.es ? dice.map(d => d.length===5 && scores(r,d,true)) : plain;
    // Compile the box choices once per mask, then vary just the bonus subtotal.
    function compile(m,l,table,only,v,u,level,box) {
      const list=[];
      for (let i=only||H;i<(only?only+1:N);i++) {
        const a=table[i], extra=l && a[r.five] ? r.repeat : 0;
        for (let bits=allowed(r,m,l,a);bits;bits&=bits-1) {
          const bit=bits&-bits, j=31-Math.clz32(bit), p=points(r,j,l,a);
          const live=l || j===r.five && p && (r.repeat || r.es && r.n===11);
          const add=j<6?p:0, offset=index[(m^bit)*2+(live?1:0)], row=offsets[(m^bit)&63];
          if (!v) list.push({i,j,p:p+extra,add,offset,row});
          else {
            const value=p+extra+future(level,u,add,offset,row);
            if (value>v[i]) { v[i]=value; if (box) box[i]=j; }
          }
        }
      }
      return list;
    }
    function future(level,u,add,offset,row) {
      return level===3 ? ev[offset+row[Math.min(r.goal,u+add)]] : u<r.goal && u+add>=r.goal ? r.bonus : 0;
    }
    function fill(v,list,u) {
      v.fill(-Infinity);
      for (let k=0;k<list.length;k++) {
        const {i,p,add,offset,row}=list[k];
        v[i]=Math.max(v[i],p+future(3,u,add,offset,row));
      }
    }
    // With sharp dice, releasing all five restores the double scores even on throw three.
    function reroll(v,f) {
      average(v);
      if (r.sharp) { average(f); v[0]=f[0]; }
    }
    function generate() {
      const v=new Float64Array(N), f=v.slice();
      for (const {m,l,rows,base} of states) {
        const a=m && compile(m,l,plain), b=m && special!==plain && compile(m,l,special);
        for (let k=0;k<rows.length;k++) {
          const u=rows[k];
          if (!m) { ev[base+k]=u===r.goal?r.bonus:0; continue; }
          fill(v,a,u);
          if (b) fill(f,b,u);
          for (let t=r.rolls-1;t>0;t--) {
            reroll(v,f);
            if (r.es && t===2) { v.set(lockedMeans(v).subarray(0,H)); break; }
            improve(v);
            if (b) for (let i=H;i<N;i++) f[i]=Math.max(f[i],v[i]);
          }
          if (r.es) improve(v);
          if (b) for (let i=H;i<N;i++) v[i]=Math.max(f[i],v[i]);
          average(v); ev[base+k]=v[0];
        }
      }
      return ev;
    }
    const box=new Int8Array(N), v=new Float64Array(N), f=v.slice(), subsets=new Int32Array(32);
    function choose(S,level) {
      if (!S.roll) return 'roll';
      const {m,live,upper}=S.sheets[S.turn], l=+(live && !!(r.repeat || r.es && r.n===11));
      for (let mask=1;mask<32;mask++) subsets[mask]=subsets[mask&(mask-1)]+powers[S.dice[31-Math.clz32(mask&-mask)]];
      const i=byCount[subsets[31]];
      if (r.es && live && m&1024 && plain[i][9]) return {box:10};
      const last=S.roll===r.rolls || level===1;
      compile(m,l,plain,last && i,v.fill(-Infinity),upper,level,box);
      const b=special!==plain && (S.fresh || r.sharp);
      if (b) compile(m,l,special,(last || r.es) && i,f.fill(-Infinity),upper,level,S.fresh?box:null);
      let best=b && S.fresh ? f[i] : v[i], move={box:box[i]};
      if (last) return move;
      reroll(v,f);
      let means=v;
      if (level===3 && S.roll===1 && r.rolls===3) {
        if (r.es) means=lockedMeans(v,holds[i],f);
        else {
          improve(v);
          if (r.sharp) for (let j=H;j<N;j++) f[j]=Math.max(f[j],v[j]);
          reroll(v,f);
        }
      }
      for (let mask=0;mask<31;mask++) {
        if ((mask&S.locked)!==S.locked) continue;
        const h=byCount[subsets[mask]];
        if (means[h]>best+1e-8) { best=means[h]; move={hold:mask}; }
      }
      return move;
    }
    return {generate,load,choose,states,ev,mean:() => lookup(r.all,0,0)};
  }
  return {rules,start,play,choices,total,scores,book};
})();
if (typeof module!=='undefined') module.exports=Yatzy;
// The same sheet stays on the table while the dice pass from player to player.
(() => {
  const $=id=>document.getElementById(id), cfg=JSON.parse($('cfg').textContent), T=cfg.t;
  const board=$('board'), lang=document.documentElement.lang, KEY='solicards-yatzy-'+lang;
  const read=(k,d)=>{ try { return JSON.parse(Soli.store.getItem(k))??d; } catch { return d; } };
  const write=(k,v)=>{ try { Soli.store.setItem(k,JSON.stringify(v)); } catch {} };
  const rules={...Object.fromEntries(cfg.options.map(o=>[o.id,o.def])),...read(KEY+'-rules',{})};
  const look={table:'green',back:'red',cards:'classic',...read('solicards-look',{})};
  const quiet=matchMedia('(prefers-reduced-motion: reduce)'), best=read(KEY+'-best',{});
  let S=read(KEY)?.S||Yatzy.start(rules,lang), level=read(KEY+'-opt',2), preview=read(KEY+'-show',level===1);
  let timer,busy=false,book,ready;
  const player=p=>Friends.active ? Friends.name(p) : p ? T.bot+' '+p : T.you;
  // On one screen every player is here. By link you can only play your own column.
  const mine=()=>!S.end && (Friends.active ? Friends.mine : !S.turn);
  // A third column leaves no room for more than a number on a phone.
  const heading=p=>!Friends.active ? player(p) : !Friends.local && p===Friends.seat ? T.you :
    '<span>'+(S.sheets.length>2 ? p+1 : player(p))+Friends.badge(p)+'</span>';
  const face=n=>['','5','19','159','1379','13579','134679'][n].split('').map(x=>'<i style="grid-area:'+(1+Math.floor((x-1)/3))+' / '+(1+(x-1)%3)+'"></i>').join('');
  const totals=()=>S.sheets.map(s=>Yatzy.total(S.r,s));
  const stats=()=>'<span>'+T.average+' <b>'+cfg.means[S.r.key]+'</b></span><span>'+T.best+' <b>'+(best[S.r.key]??'·')+'</b></span>';
  function prepare() {
    if (S.sheets.length===1) return;
    if (!book) book=Yatzy.book(S.r);
    if (level!==3 || ready) return;
    const b=book, key=S.r.key;
    ready=fetch('/yatzy-ev/'+key+'.bin').then(res=>res.arrayBuffer()).then(buf=>{ b.load(new Uint8Array(buf)); return true; }).catch(()=>false);
  }
  board.innerHTML='<div class="cup"><div class="stats"></div><div class="toss"><div class="tray"></div>'+
    S.dice.map((_,i)=>'<button class="die" data-d="'+i+'"></button>').join('')+
    '</div><div class="throw"><button id="roll"></button><span id="msg" role="status"></span></div></div><div class="pad"></div>';
  $('scoreline').remove();
  const dice=[...board.querySelectorAll('.die')], pad=board.querySelector('.pad');
  function sheet() {
    const {sheets,r,turn}=S, a=Yatzy.choices(S), choosing=mine();
    const line=(name,values,cls='',i=null)=>{
      const open=choosing && i!=null && a[i]!=null;
      return '<div class="line '+cls+(open?' open':'')+'">'+
        (open?'<button data-b="'+i+'" aria-label="'+name+(preview?' '+a[i]:'')+'">'+name+'</button>':'<span>'+name+'</span>')+
        values.map((v,p)=>'<b class="'+(p===turn?'current ':'')+(v==null && p===turn && open?'possible':'')+'">'+
          (v??(p===turn && open ? preview?a[i]:'·':''))+'</b>').join('')+'</div>';
    };
    let html=line(T.round+' '+Math.min(r.n,r.n+1-sheets[turn].boxes.filter(x=>x==null).length)+' / '+r.n,sheets.map((_,p)=>heading(p)),'heading');
    for (let i=0;i<r.n;i++) {
      if (i===6 && !r.es) {
        html+=line(T.sub+' / '+r.goal,sheets.map(s=>s.upper),'sum');
        html+=line(T.bonus,sheets.map(s=>s.upper>=r.goal?r.bonus:0),'sum');
      }
      html+=line(T.boxes[i],sheets.map(s=>s.boxes[i]),i===6?'lower':'',i);
    }
    if (r.repeat) html+=line(T.extra,sheets.map(s=>s.extra),'sum');
    pad.style.setProperty('--players',sheets.length);
    pad.innerHTML=html+line(T.sum,totals(),'foot');
  }
  function render(rolling=false) {
    const {roll,turn,r,held,locked,end}=S, last=roll===r.rolls, wait=Friends.active ? !end && !mine() : !!turn;
    board.querySelector('.stats').innerHTML=stats();
    dice.forEach((b,i)=>{
      const kept=!!(held>>i&1);
      b.disabled=!!(end || wait || !roll || last || locked>>i&1 || busy);
      b.setAttribute('aria-pressed',kept); b.setAttribute('aria-label',T.die+' '+(i+1)+', '+S.dice[i]);
      b.innerHTML=face(S.dice[i]);
      if (rolling && !kept && !quiet.matches) b.animate([{rotate:'-95deg',scale:'.84'},{rotate:'18deg',scale:'1.06'},{rotate:'0deg'}],240+i*14);
    });
    $('roll').disabled=!!(busy||wait||end||last||held===31);
    board.dataset.turn = !wait && !end && !busy ? 'me' : '';
    $('roll').textContent=(wait?player(turn):T.roll)+' '+roll+'/'+r.rolls;
    $('msg').textContent=Friends.active && (wait || end)?'':wait?T.wait:!roll?T.turn:last||held===31?T.choose:T.hold;
    $('hint').textContent=T.show; $('hint').setAttribute('aria-pressed',preview);
    sheet();
  }
  function finish() {
    if (sure.open) sure.close();
    const scores=totals(), winners=scores.map((n,p)=>S.instant!=null?p===S.instant:n===Math.max(...scores));
    if (S.instant==null) best[S.r.key]=Math.max(best[S.r.key]||0,scores[0]);
    write(KEY+'-best',best);
    $('endh').textContent=S.instant!=null?T.instant:scores.length===1?T.sum:winners.filter(Boolean).length>1?T.draw:winners[0]?T.victory:T.defeat;
    const result=S.instant!=null
      ? '<p>'+(winners[0]?T.victory:T.defeat+(scores.length>2?' ('+player(S.instant)+')':''))+'</p>'
      : '<table>'+scores.map((v,p)=>'<tr><th>'+player(p)+'</th><td class="'+(winners[p]?'got':'')+'">'+v+'</td></tr>').join('')+'</table>';
    $('endb').innerHTML=result+'<div class="stats">'+stats()+'</div>';
    const fan=$('end').querySelector('.fan,.finishDice'); fan.className='finishDice';
    fan.innerHTML=S.dice.map(n=>'<span class="die">'+face(n)+'</span>').join('');
    $('endgo').textContent=T.again; $('end').hidden=false; board.closest('.desk').inert=true; $('endgo').focus();
  }
  async function computer() {
    const game=S;
    if (!S.roll) return move('roll');
    const strong=level===3 && await ready;
    if (game!==S) return;
    const a=book.choose(S,strong?3:Math.min(level,2));
    if (a.hold==null) return move(a);
    Yatzy.play(S,a); render();
    timer=setTimeout(()=>move('roll'),quiet.matches?80:340);
  }
  function update(rolling=false) {
    clearTimeout(timer); write(KEY,{S});
    busy=rolling && !quiet.matches && !S.end;
    if (S.end) finish();
    render(rolling);
    if (busy) timer=setTimeout(()=>{busy=false;render(); if (S.turn) timer=Computer.schedule(computer,420);},300);
    else if (!S.end && S.turn) timer=Computer.schedule(computer,quiet.matches?90:520);
  }
  function move(a) {
    if (Friends.active) {
      if (a==='roll') Friends.roll(S.held);
      else if (a.box!=null) Friends.play(a.box);
      else if (Yatzy.play(S,a)) render(); // what you keep is sent with the next throw
    } else if (Yatzy.play(S,a)) update(a==='roll');
  }
  board.onclick=e=>{
    const b=e.target.closest('button');
    if (!b || b.disabled || busy || !mine()) return;
    if (b.id==='roll') { if (!Friends.active) Soli.played(); move('roll'); }
    else if (b.dataset.d!=null) move({hold:S.held^(1<<+b.dataset.d)});
    else if (b.dataset.b!=null) move({box:+b.dataset.b});
  };
  $('hint').onclick=()=>{preview=!preview;write(KEY+'-show',preview);render();};
  function fresh() {
    Computer.reset();
    $('end').hidden=true; board.closest('.desk').inert=false;
    const key=S.r.key; S=Yatzy.start(rules,lang);
    if (key!==S.r.key) book=ready=null;
    prepare();
    update();
  }
  const sure=document.createElement('dialog'); sure.className='sure';
  sure.innerHTML='<p>'+T.sure+'</p><div><button>'+T.keep+'</button><button class="go">'+T.neu+'</button></div>';
  document.body.append(sure);
  sure.onclick=e=>{
    if (e.target===sure || e.target.closest('button')) sure.close();
    if (e.target.closest('.go')) fresh();
  };
  $('new').onclick=()=>{ if (S.end || !S.roll && S.sheets[0].m===S.r.all) fresh(); else sure.showModal(); };
  $('endgo').onclick=fresh;
  $('opt').value=level;
  $('opt').onchange=()=>{level=+$('opt').value;prepare();write(KEY+'-opt',level);preview=level===1;write(KEY+'-show',preview);render();};
  const panel=$('rulesBox');
  $('rules').onclick=()=>{
    panel.innerHTML='<h2>'+T.rules+'</h2>'+cfg.options.map(o=>
      '<label class="opt"><span>'+o.label+'<small>'+o.note+'</small></span><select data-o="'+o.id+'">'+o.values.map((v,i)=>
        '<option value="'+v+'"'+(v===rules[o.id]?' selected':'')+'>'+o.names[i]+'</option>').join('')+'</select></label>'
    ).join('')+'<p class="note">'+T.rulesNote+'</p><button class="done">'+T.done+'</button>';
    panel.showModal();
  };
  panel.onchange=({target:b})=>{rules[b.dataset.o]=+b.value;write(KEY+'-rules',rules);};
  panel.onclick=e=>{if(e.target===panel||e.target.closest('.done')) panel.close();};
  const root = document.documentElement, sty = $('sty'), paint = () => { for (const k in look) root.dataset[k] = look[k]; }; paint();
  sty.innerHTML = Object.entries({ table: ['green', 'blue', 'wine', 'night'] }).map(([k, v]) => `<div data-row="${k}">${v.map((x) => `<button type="button" class="sw sw-${k}" data-k="${k}" data-v="${x}" aria-label="${k}: ${x}"></button>`).join('')}</div>`).join('');
  sty.onclick = (ev) => { const b = ev.target.closest('button'); if (!b) { if (ev.target === sty) sty.close(); return; } look[b.dataset.k] = b.dataset.v; try { Soli.store.setItem('solicards-look', JSON.stringify(look)); } catch { /* private window */ } paint(); render(); };
  $('style').onclick = () => sty.showModal();
  Friends.mount(Yatzy,rules,(s,step)=>{
    clearTimeout(timer); busy=false;
    if (s) S=s;
    const thrown=step?.roll && step.last;
    render(thrown);
    // First what was kept, then the throw, then time to read it.
    return thrown?950:step?.roll?420:700;
  },({did:m,sheets})=>m?T.boxes[m.box]+': '+sheets[m.by].boxes[m.box]:'');
  Friends.solo(()=>{ prepare(); update(); });
})();
