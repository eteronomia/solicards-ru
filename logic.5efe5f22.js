// Adapted from LDNOOBW, © 2012-2020 Shutterstock, Inc., CC BY 4.0.
 
 
const Decent = (() => {
  const cache = new Map();
  function words(lang) {
    const list = require('./wordsearch/filter.json');
    const local = require('./languages.json')[lang]?.blocked.join(' ') ?? list[lang.split('-')[0]];
    if (!local) throw Error('Missing filter for '+lang);
    return [...new Set((local+' '+list.en).split(/\s+/).filter(Boolean))];
  }
   
  function dictionary(lang) {
    if (typeof document !== 'undefined') {
      const bytes = Uint8Array.from(atob(JSON.parse(document.getElementById('letter-filter').textContent)),c=>c.charCodeAt(0));
      return new TextDecoder().decode(bytes).split(' ');
    }
    return words(lang);
  }
   
  const small = lang => lang==='el'
    ? s=>s.toLowerCase().normalize('NFD').replace(/\u0301/g,'').replace(/ς/g,'σ')
    : s=>s.normalize().toLowerCase();
  function compile(lang) {
    if (cache.has(lang)) return cache.get(lang);
    const lower = small(lang);
    const dotted=lang==='tr'||lang==='az';
    const entries=dictionary(lang);
    if (dotted) entries.push(...entries.map(w=>w.toUpperCase()));
    const patterns = [...new Set(entries.map(lower))].map(s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));
    const match = new RegExp(patterns.join('|'),'u');
    const test=s=>match.test(lower(s)) || (dotted && match.test(s.normalize().toLocaleLowerCase(lang)));
    const blocked=cells=>test(cells.join('')) || test([...cells].reverse().join(''));
    cache.set(lang,blocked);
    return blocked;
  }
   
   
  function typed(lang) {
    const plain = lang==='en' ? [] : ['negro','jajko','saco'], lower = small(lang);
    const list = new Set(dictionary(lang).map(lower).filter(w=>!plain.includes(w)));
    return text=>[lower(text.normalize('NFKC')),lower(text.normalize('NFKC').toLocaleLowerCase(lang))]
      .some(s=>s.split(/[^\p{L}\p{M}]+/u).some(w=>list.has(w)));
  }
   
  function grid(cells,width,blocked) {
    for (const [dx,dy] of [[1,0],[0,1],[1,1],[-1,1]]) {
      for (let i=0;i<cells.length;i++) {
        const x=i%width;
        if (x-dx>=0 && x-dx<width && i>=dy*width) continue;
        const line=[];
        for (let j=i,col=x; j<cells.length && col>=0 && col<width; j+=dy*width+dx,col+=dx) line.push(cells[j]);
        if (blocked(line)) return true;
      }
    }
    return false;
  }
  function arrange(cells,blocked,random=Math.random) {
    const a=[...cells];
    for (let k=0;k<100;k++) {
      for (let i=a.length-1;i>0;i--) {
        const j=Math.floor(random()*(i+1));
        [a[i],a[j]]=[a[j],a[i]];
      }
      if (!blocked(a)) return a;
    }
    return null;
  }
   
  const digits = cells => /69|96|666|1488|8841|80085|58008|5318008|8008135|420|024/.test(cells.join(''));
   
  const numbers = cells => digits(cells) || (cells.length>1 && digits([...cells].reverse()));
  function numberGrid(width,random=Math.random) {
    const cells=Array.from({length:width*width},(_,i)=>i+1);
    const bad=a=>grid(a,width,numbers);
    const shuffled=arrange(cells,bad,random);
    if (shuffled) return shuffled;
     
    let seed=9430;
    const spare=arrange(cells,bad,()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    if (!spare) throw Error('No safe number grid');
    return spare;
  }
  function roomCode(pick) {
    let code;
    do code=String(1000000+pick(9000000)); while (numbers([code]));
    return code;
  }
  return {words,compile,typed,grid,arrange,numbers,numberGrid,roomCode};
})();
if (typeof module!=='undefined') module.exports=Decent;
 
const Logic = (() => {
  const kinds = ['grid','shapes','numbers','odd','turn','mirror','cube','paper'];
   
  const offers = {grid:[0,1,2],shapes:[0,1,2],numbers:[0,1,2],odd:[0,1],turn:[0,1],mirror:[0,1],cube:[0,1,2],paper:[0,1,2]};
  const list = (n, f = i => i) => Array.from({length:n}, (_,i) => f(i));
  function random(seed) {
    return n => {
      seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
      return Math.floor(seed / 4294967296 * n);
    };
  }
  function shuffle(items, rand) {
    const a = [...items];
    for (let i=a.length-1;i>0;i--) {
      const j = rand(i+1);
      [a[i],a[j]] = [a[j],a[i]];
    }
    return a;
  }
   
  function transform(s, op) {
    const n = Math.sqrt(s.length);
    return list(s.length,i => {
      const x = i%n, y = Math.floor(i/n);
      return s[op === 'flip' ? y*n+n-1-x : (n-1-x)*n+y];
    }).join('');
  }
  function turn(s, times) {
    for (let i=0;i<times;i++) s = transform(s);
    return s;
  }
  const flip = s => transform(s,'flip');
  const combine = (a,b,cancel) => list(a.length,i =>
    cancel && a[i] === b[i] ? '0' : a[i] === '0' ? b[i] : a[i]).join('');
  const key = a => JSON.stringify(a);
   
   
   
  function unfold({n,folds,holes},slips=[]) {
    const steps=[holes], size=[[n,n]];
    for (const [w,h,axis] of folds) size.push(axis==='x' ? [w/2,size.at(-1)[1]] : [size.at(-1)[0],h/2]);
    for (let k=folds.length-1;k>=0;k--) {
      const [w,h,axis]=folds[k], across=axis==='x' ? 0:1, crease=(across ? h : w)/2, full=size[k][across], slip=slips[k]||'';
      const fresh=steps.at(-1).flatMap(i=>{
        const at=[i%n,Math.floor(i/n)], v=at[across];
        at[across]=slip.includes('c') ? v+full-crease : slip.includes('m') ? full-1-v : 2*crease-1-v;
        if (slip.includes('t')) at[1-across]=size[k][1-across]-1-at[1-across];
        return at[across]<crease || at[across]>=full ? [] : [at[1]*n+at[0]];
      });
      steps.push([...steps.at(-1),...fresh].sort((a,b)=>a-b));
    }
    return steps;
  }
   
  function accepts(p,a) {
    const {kind,tiles:t} = p;
    switch (kind) {
      case 'grid': {
        const modes = [false,true].filter(c => [0,3].every(i => combine(t[i],t[i+1],c) === t[i+2]));
        return modes.some(c => combine(t[6],t[7],c) === a);
      }
      case 'numbers': {
        const [u,v,w,x,y] = t;
        const b=v-u, c=w-v, d=x-w, e=y-x;
        return (b===d && c===e && a===y+d) ||
          (c-b===d-c && d-c===e-d && a===y+2*e-d) ||
          (d===b+c && e===c+d && a===y+d+e);
      }
      case 'shapes': return [1,2,3].some(r => [1,2,3].some(q =>
        t.every((v,i) => turn(v,i%2 ? q : r)===(i+1<t.length ? t[i+1] : a))));
      case 'odd': return flip(a)!==a;
      case 'turn': return turn(t[0],p.turns)===a;
      case 'mirror': return flip(t[0])===a;
      case 'paper': return key(unfold(p).at(-1))===key(a);
      case 'cube': {
         
        const i=a.findIndex(v=>v===t[4] || v===t[5]);
        if (i<0) return false;
        const front=t.indexOf(a[(i+1)%3]);
        return front>=0 && front<4 && a[(i+2)%3]===t[(front+(a[i]===t[4]?1:3))%4];
      }
    }
  }
   
  const extra = {};
  const add = k => { extra[k.id]=k; };
  function draw(k,level,seed) {
    const rand=random(seed);
    const R={rand,list,shuffle:a=>shuffle(a,rand),pick:a=>a[rand(a.length)],between:(a,b)=>a+rand(b-a+1),coin:()=>rand(2)===1};
    for (let attempt=0;attempt<400;attempt++) {
      const q=k.make(level,R);
      if (!q) continue;
      if (k.id==='code') {
        const guard=typeof Decent==='undefined' ? require('./decent.js') : Decent;
        if (q.data.rows.some(row=>guard.numbers(row.digits)) ||
            [q.answer,...q.wrong].some(s=>guard.numbers([s]))) continue;
      }
       
      const seen=new Map();
      for (const a of [q.answer,...q.wrong]) {
        const look=k.look ? k.look(q.data,a) : key(a);
        if (!seen.has(look)) seen.set(look,a);
      }
      const choices=[...seen.values()].slice(0,4);
      if (choices.length<4) continue;
      const p={kind:k.id,level,data:q.data,why:q.why||'',choices:k.sorted ? choices.sort((a,b)=>a-b) : R.shuffle(choices)};
       
      const right=k.among ? k.among(p.data,p.choices) : p.choices.flatMap((a,i)=>k.accepts(p.data,a)?[i]:[]);
      if (right.length!==1 || key(p.choices[right[0]])!==key(q.answer)) continue;
      p.correct=right[0];
      return p;
    }
    throw Error('No unique puzzle: '+[k.id,level,seed]);
  }
   
  const four = f => [f(0,0),f(1,0),f(0,1),f(1,1)];
   
   
  const figures=[
    'e800ec00fc00f800f4007c00be00f8807c80ea804e80ae803e804f802f80f4407c403e40c74074c0',
    '11f819f815f813f81f441fc41f641f5422f42af426f411f419f415f413f41f8c22fc11fc1fa22be21f3211f219f215f213f223ea11fa1f461f2611f623ae22be17d111f119f115f113f122f911f922f511f5117d1f231f1311f311d7',
    '17d817c413e41be417d41d741bec27dc17dc117c157c1d7c13e21be217e21d7213ea1bea17c613e61be617e61d7627ce17ce13ae1bae13ee19be13be27d92eb913e31be317e313eb17c713e7'
  ].map(v=>v.match(/..../g));
   
  function figure({rand,pick},group,eye) {
    const s=turn(parseInt(pick(figures[group]),16).toString(2).padStart(16,'0'),rand(4)), v=rand(2) ? flip(s) : s;
    if (!eye) return v;
    const at=pick(list(16).filter(i=>v[i]==='1' && [i%4 ? i-1 : -1,i%4<3 ? i+1 : -1,i-4,i+4].filter(j=>v[j]==='1').length===1));
    return list(16,i=>i===at ? '2' : v[i]).join('');
  }
   
  const nets = ['203002110121','203012110121','203012110221'];
   
   
  const creases = ['422 633 633','533 633 633 633 643 643 644','53232 53243 54243 54343 63253 63254 64343 64353 64354 65353 65354 65454'].map(v=>v.split(' '));
   
   
  const make = {
    grid(p,step,{rand,mix}) {
      const t=p.tiles, n=step ? 4 : 3;
      const dots=(...lists)=>{ const on=lists.flat(); return list(n*n,i=>on.includes(i) ? '1':'0').join(''); };
      let one,two,both,free;
      p.cancel=step===2;
      for (let row=0;row<3;row++) {
         
         
        const [a,b,c]=step ? [3,3,[[1,1,2],[0,2,3]][step-1][row]] : [1+rand(2),1+rand(2),0];
        free=mix(list(n*n));
        [one,two,both]=[a,b,c].map(v=>free.splice(0,v));
        t.push(dots(one,both),dots(two,both),dots(one,two,p.cancel ? [] : both));
      }
      p.ask=step<2 ? 2 : rand(2);
       
      if (step===2) t.splice(6,3,dots(two,both),dots(one,two)); else t.pop();
      const moved=(from,to,yes)=>from.map((v,i)=>yes && !i ? to : v);
      const [near,far]=mix([one,two]);
      const all=four((x,y)=>
        step===0 ? dots(moved(one,free[0],x),moved(two,free[1],y)) :
        step===1 ? dots(moved(near,free[0],x),far,y ? free.slice(1,3) : both) :
        dots(one,x ? two[0] : both[0],y ? two[1] : both[1],both[2]));
      if (new Set([...t,all[0]]).size!==9) return;
       
      if (step<2 && [false,true].some(c=>[0,1].every(i=>combine(t[i],t[i+3],c)===t[i+6]))) return;
      return all;
    },
    shapes(p,step,{rand,pick}) {
      const t=p.tiles, once=rand(2) ? 1:3;
      const [r,q]=step<2 ? [once,once] : pick([[1,2],[2,1],[2,3],[3,2]]);
      p.moves=list(step<2 ? 3:5,i=>i%2 ? q : r);
      t.push(figure({rand,pick},step));
      for (const move of p.moves) t.push(turn(t.at(-1),move));
      const answer=t.pop(), other=turn(answer,1+rand(3));
      return step<2 ? four((x,y)=>(y ? flip : v=>v)(x ? other : answer)) : list(4,i=>turn(answer,i));
    },
    numbers(p,step,{rand,pick,ways:[s,r]}) {
      const t=p.tiles;
      let start, slip, second=r*pick([1,2,10]);
      if (step===0) {
        p.gaps=Array(5).fill(pick([2,3,4,4,5,5,6,10,11,12]));
        start=1+rand(60);
        slip=s; second=r*(2+rand(2));
      } else if (step===1) {
        const [b,c]=shuffle([11+rand(19),6+rand(14)].map(v=>v*pick([1,1,-1])),rand);
        if (Math.abs(Math.abs(b)-Math.abs(c))<4) return;
        p.gaps=[b,c,b,c,b];
        start=12+rand(70);
        slip=c-b;
      } else if (step===2) {
         
        const way=pick([1,-1,0]), more=11+rand(way ? 4:9), first=way ? way*(6+rand(10)) : -16-rand(20);
        p.gaps=list(5,i=>first+i*more*(way||1));
        if (!way && (p.gaps[3]<=0 || p.gaps.some(v=>Math.abs(v)<3))) return;
        start=way>0 ? 3+rand(30) : way ? 199-rand(30) : 50+rand(60);
        slip=s*more;
      } else {
         
         
        const b=1+rand(8), c=b+1+rand(6);
        if (c===2*b || 2*c===3*b) return;
        p.gaps=[b,c,b+c,b+2*c,2*b+3*c];
        start=1+rand(20);
        slip=s; second=r*2;
      }
      t.push(start);
      for (const gap of p.gaps) t.push(t.at(-1)+gap);
       
      const carries=p.gaps.filter((gap,i)=>(!step || i<4) && Math.max(t[i],t[i+1])>20 && Math.min(t[i],t[i+1])%10+Math.abs(gap)%10>9).length;
      if (step<3 && (carries<[0,2,3][step] || carries>[1,3,4][step])) return;
      const answer=t.pop(), all=four((x,y)=>answer+x*slip+y*second), least=step ? 0 : t[4];
      return Math.min(...t,...all)>0 && Math.min(...all)>least && Math.max(...t,...all)<(step ? 200:100) && all;
    },
    odd(p,step,{rand,mix,pick}) {
       
       
      const half=()=>{
        const on=mix(list(8)).slice(0,3);
        return list(4,y=>step ? pick(['12','21','13','31','23','32']) : [0,1].map(x=>on.includes(2*y+x) ? '1':'0').join(''));
      };
      const whole=rows=>rows.map(v=>v+v[1]+v[0]).join('');
      const a=[...whole(half())], right=mix(list(16).filter(i=>i%4>1));
       
      const i=right.find(i=>a[i]!=='0'), j=step ? i^1 : right.find(i=>a[i]==='0');
      [a[i],a[j]]=[a[j],a[i]];
      return [rand(2) ? a.join('') : flip(a.join('')),...list(3,()=>whole(half()))];
    },
    turn(p,step,{rand,pick}) {
      const s=figure({rand,pick},step,true);
      p.tiles.push(s);
       
      p.moves=step ? pick([[1,1,1],[3,3,3],[1,2,3],[3,2,1],[2,1,2],[2,3,2]]) : [pick([1,3])];
      p.turns=p.moves.reduce((a,b)=>a+b)%4;
      const other=step ? pick([1,2,3].filter(v=>v!==p.turns)) : 4-p.turns;
      return four((x,y)=>{ const v=turn(s,x ? other : p.turns); return y ? flip(v) : v; });
    },
    mirror(p,step,{mix,pick}) {
      const back=v=>[...v].reverse().join('');
      let s;
      if (!step) {
        s=mix([...'111220000']).join('');
        const all=four((x,y)=>{ const v=x ? s : flip(s); return y ? turn(v,2) : v; });
        if (all.some((v,i)=>all.some((w,j)=>j<i && [...v].filter((c,k)=>c!==w[k]).length<4))) return;
        p.tiles.push(s);
        return all;
      }
       
      const row=()=>{ let v; do v=mix([...pick(['1100','2200','1200','1120','1220'])]).join(''); while (v[0]===v[3] || v[1]===v[2]); return v; };
      const rows=list(4,row), [i,j]=mix(list(4));
      p.tiles.push(rows.join(''));
      return four((x,y)=>rows.map((v,k)=>x && k===i || y && k===j ? v : back(v)).join(''));
    },
    cube(p,step,{rand,mix,pick}) {
      const t=p.tiles;
      t.push(...mix(list(6)));
       
      if (!step) t.splice(4,2,6,7);
      p.net=step<2 ? [[0,1],[1,1],[2,1],[3,1],[step ? rand(4) : 1,0],[step ? rand(4) : 1,2]] :
        pick(nets).match(/../g).map(v=>[+v[0],+v[1]]);
       
      if (step===2 && rand(2)) p.net=[0,3,2,1,4,5].map(i=>[4-p.net[i][0],p.net[i][1]]);
       
      const flat=p.net.some(v=>v[0]===4) && p.net.some(v=>v[0]===0);
      for (let k=step && (flat ? 2*rand(2) : rand(4));k>0;k--) p.net=p.net.map(([x,y])=>[-y,x]);
      const low=[0,1].map(k=>Math.min(...p.net.map(v=>v[k])));
      p.net=p.net.map(v=>v.map((n,k)=>n-low[k]));
       
       
      const i=rand(4), cap=4+rand(2), k=rand(3), a=[cap,i,(i+(cap===4 ? 1:3))%4], b=a.map(v=>v<4 ? (v+2)%4 : 9-v), next=1+rand(2);
      return [[0,1,2].map(v=>a[(v+k)%3]),...[0,1,2].map(v=>mix([a[v],b[v],b[(v+next)%3]]))].map(c=>c.map(v=>t[v]));
    },
    paper(p,step,{rand,mix,pick}) {
      const [n,...c]=[...pick(creases[step])].map(Number), half=c.length/2, [x,y]=mix([c.slice(0,half),c.slice(half)]);
      const cuts={x,y}, size={x:n,y:n}, flaps=[];
       
      p.view=rand(4);
      p.n=n;
      p.folds=[];
      for (const axis of mix([...(step===2 ? 'xxyy' : 'xy')]).slice(0,step ? 4 : 1)) {
        const crease=cuts[axis].shift();
        p.folds.push(axis==='x' ? [2*crease,size.y,'x'] : [size.x,2*crease,'y']);
        flaps.push([axis,2*crease-size[axis]]);
        size[axis]=crease;
      }
      const spots=mix(list(size.x*size.y,i=>i%size.x+Math.floor(i/size.x)*n));
      if (step<2) {
         
        const covered=i=>flaps.every(([axis,from])=>(axis==='x' ? i%n : Math.floor(i/n))>=from);
        p.holes=spots.filter(covered).slice(0,step ? 2 : pick([1,2,2])).sort((a,b)=>a-b);
        if (!step) return four((x,y)=>unfold(p,[(x ? 'c':'')+(y ? 't':'')]).at(-1));
      } else {
         
        p.holes=spots.flatMap((a,i)=>spots.slice(0,i).map(b=>[a,b])).find(holes=>{
          const many=unfold({...p,holes}).map(v=>v.length);
          return many[4]<11 && many.every((v,i)=>!i || v>many[i-1]);
        });
        if (!p.holes) return;
      }
      const [f,g]=mix(list(p.folds.length)), slip=()=>pick(step===1 ? ['c','t'] : ['c','t','m']), [a,b]=[slip(),slip()];
      const all=four((x,y)=>unfold(p,p.folds.map((v,k)=>k===f && x ? a : k===g && y ? b : '')).at(-1));
      return all.every(v=>v.length<11) && all;
    }
  };
  function generate(kind,level,seed) {
    if (extra[kind]) return draw(extra[kind],level,seed);
     
    let mixed=Math.imul(seed^seed>>>15,739982445)+Math.imul(kinds.indexOf(kind)*4+level+1,695872825);
    mixed=Math.imul(mixed^mixed>>>12,695872825);
    const rand=random((mixed^mixed>>>15)>>>0), mix=a=>shuffle(a,rand), pick=a=>a[rand(a.length)];
    const tools={rand,mix,pick,ways:[rand(2)*2-1,rand(2)*2-1]};
    for (let attempt=0;attempt<400;attempt++) {
       
      const p={kind,level,tiles:[]}, all=make[kind](p,kind==='numbers' ? level : Math.min(level,offers[kind].at(-1)),tools);
      if (!all || new Set(all.map(key)).size!==4) continue;
      p.choices=mix(all);
      if (kind==='numbers') {
        const guard=typeof Decent==='undefined' ? require('./decent.js') : Decent;
        if (guard.numbers([...p.tiles,all[0]]) || guard.numbers(p.choices)) continue;
      }
      const valid=p.choices.flatMap((v,i)=>accepts(p,v)?[i]:[]);
      if (valid.length!==1 || p.choices[valid[0]]!==all[0]) continue;
      p.correct=valid[0];
      return p;
    }
    throw Error('No unique puzzle: '+[kind,level,seed]);
  }
  return {kinds,offers,extra,add,generate,accepts,unfold,flip,turn};
})();
if (typeof module!=='undefined') module.exports=Logic;
 
const LogicArt = (() => {
  const ink='#193d37', teal='#146654', red='#a5372b', gold='#af7522', paper='#fffcf2';
  const svg=(w,h,body)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" aria-hidden="true">${body}</svg>`;
  const at=(x,y,s,body)=>`<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`;
  const box=(x,y,w,h,fill=paper,r=6,stroke='#cabb9e')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`;
  const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const text=(s,x,y,size=34,c=ink)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${c}" font-size="${size}" font-weight="700">${s}</text>`;
  const range=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
   
   
  function stamp(s,kind,axis=false,mark=()=>false) {
    const n=Math.sqrt(s.length), u=84/n;
    return range(s.length,i=>{
      const x=8+(i%n+.5)*u, y=8+(Math.floor(i/n)+.5)*u, dots=kind==='grid';
      if (s[i]==='0') return dot(x,y,2.2,'#c7beab');
      const open=s[i]==='2' || dots && mark(i);
      if (kind==='mirror') return box(x-u*.39,y-u*.39,u*.78,u*.78,teal,1.5,teal)+(open ? box(x-u*.18,y-u*.18,u*.36,u*.36,paper,0,paper) : '');
      return dot(x,y,u*(s[i]==='3' ? .2:.4),dots || mark(i) ? red : teal)+(open ? dot(x,y,u*.22,paper) : '');
    })+(axis?'<path d="M50 3V97" stroke="#ad7122" stroke-width="2.5" pathLength="95" stroke-dasharray="5 4"/>':'');
  }
   
  function figure(s,c) {
    const on=[...s].flatMap((v,i)=>v==='0' ? [] : [[i%4,i>>2,v]]), low=k=>Math.min(...on.map(p=>p[k])), size=k=>Math.max(...on.map(p=>p[k]))-low(k)+1;
    const w=size(0), h=size(1), u=84/Math.max(w,h), at=on.map(([x,y,v])=>[50+(x-low(0)-w/2)*u,50+(y-low(1)-h/2)*u,v]);
    return `<path d="${at.map(([x,y])=>`M${x} ${y}h${u}v${u}h${-u}Z`).join('')}" fill="${c}" stroke="${c}" stroke-width="2" stroke-linejoin="round"/>`+
      at.map(([x,y,v])=>v==='2' ? dot(x+u/2,y+u/2,u*.25,paper) : '').join('');
  }
   
   
  const glyphs=[
    dot(50,50,31,red),
    box(22,22,56,56,teal,3,teal),
    '<path d="M25 25H75V75H25Z" fill="none" stroke="'+gold+'" stroke-width="15" stroke-linejoin="round"/>',
    '<path d="M15 50H85M50 15V85" stroke="'+ink+'" stroke-width="17"/>',
    dot(50,50,35,teal)+dot(50,50,18,paper),
    [[27,27],[73,27],[27,73],[73,73]].map(([x,y])=>dot(x,y,13,red)).join('')
  ];
  const face=(v,c)=>box(1,1,98,98,c,2,ink)+(glyphs[v]||'');
  const cube=a=>[
    ['.47 -.25 .47 .25 3 26',paper],
    ['.47 .25 0 .47 3 26','#f3e8cd'],
    ['.47 -.25 0 .47 50 51','#e3d8bd']
  ].map(([m,c],i)=>`<g transform="matrix(${m})">${face(a[i],c)}</g>`).join('');
   
   
  function sheet(p,holes,k=0,crease=-1,push=false,old=holes) {
    const n=p.n, u=96/n, at=v=>2+v*u, [cw,ch,cx]=p.folds[crease]||[], size=k=>p.folds.slice(0,k).reduce(([w,h],[a,b,x])=>x==='x' ? [a/2,h] : [w,b/2],[n,n]), [W,H]=size(k);
     
    const area=(x,y,w,h,c)=>`<path d="M${at(x)} ${at(y)}h${w*u}v${h*u}h${-w*u}Z" fill="${c}"/><path d="${range(w-1,i=>`M${at(x+i+1)} ${at(y)}v${h*u}`)}${range(h-1,i=>`M${at(x)} ${at(y+i+1)}h${w*u}`)}" fill="none" stroke="#c2b9a2" stroke-width="1.5"/>`;
    let art=box(2,2,96,96,'#e6dfcf',1)+area(0,0,W,H,paper);
    for (const [i,[a,b,x]] of p.folds.slice(0,k).entries()) {
      const [w,h]=size(i), across=x==='x', from=across ? a-w : b-h, wide=across ? Math.min(a/2,W)-from : W, high=across ? H : Math.min(b/2,H)-from;
      if (wide<=0 || high<=0) continue;
      art+=area(across ? from : 0,across ? 0 : from,wide,high,'#f0dfb9')+(from && !(cx===x && (across ? cw : ch)===2*from) ? `<path d="${across ? `M${at(from)} 2v${H*u}` : `M2 ${at(from)}h${W*u}`}" stroke="${ink}" stroke-width="2"/>` : '');
    }
    art+=box(2,2,W*u,H*u,'none',1,ink);
    if (p.folds[crease]) {
      const [a,b,x]=p.folds[crease], across=x==='x', long=(across ? H : W)*u, flap=(across ? W-a/2 : H-b/2)*u, r=Math.max(13,Math.min(18,flap*.7));
       
       
      art+=`<g transform="translate(${across ? at(a/2) : 2+long/2} ${across ? 2+long/2 : at(b/2)}) rotate(${across ? 0 : 90})"><path d="M0 -${long/2}v${long}" stroke="${red}" stroke-width="2.5" pathLength="${Math.round((long+3)/7)*7-3}" stroke-dasharray="4 3"/>${push ? `<path d="M${r} 0H${1-r}M${8-r} -8L${-r} 0L${8-r} 8" fill="none" stroke="${teal}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>` : ''}</g>`;
    }
    art+=holes.map(i=>dot(at(i%n+.5),at(Math.floor(i/n)+.5),u*.38,red)+(old.includes(i) ? '' : dot(at(i%n+.5),at(Math.floor(i/n)+.5),u*.19,paper))).join('');
    return p.view ? `<g transform="translate(${p.view&1 ? 100:0} ${p.view&2 ? 100:0}) scale(${p.view&1 ? -1:1} ${p.view&2 ? -1:1})">${art}</g>` : art;
  }
  function picture(p,a,axis=false) {
    if (p.kind==='cube') return cube(a);
    if (p.kind==='paper') return sheet(p,a);
    if (p.kind==='numbers') return text(a,50,65,a>99?43:53);
    if (p.kind==='shapes' || p.kind==='turn') return figure(a,p.kind==='turn' ? gold : teal);
    return stamp(a,p.kind,axis);
  }
  const card=(p,a)=>extra[p.kind] ? svg(100,100,extra[p.kind].card(p.data,a,A)) : svg(100,100,picture(p,a,p.kind==='odd'));
  const blank=box(1,1,98,98,'#f8eaca',8,gold)+text('?',50,70,62,red);
  const cell=(p,a)=>a==null?blank:box(1,1,98,98)+picture(p,a);
   
  const found=art=>box(1,1,98,98,'#f8eaca',8,gold)+art;
   
  const arrow=r=>`<g transform="translate(50 50) scale(${r===3?-1:1} 1)" fill="none" stroke="${red}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"><path d="M-26 19A32 32 0 1 1 32 0M16 -12L32 2L45 -14"/></g>`;
  const degrees=r=>r===2?'180°':'90°';
   
  const bend=r=>`<g transform="translate(50 50) scale(${r===3?-1:1} 1)" fill="none" stroke-linecap="round" stroke-linejoin="round"><circle r="30" stroke="#d6cab0" stroke-width="4"/><circle r="4.5" fill="${ink}"/><path d="M0 -30A30 30 0 0 1 ${r===2?'0 30':'30 0'}M${r===2?'14 16L0 30L14 44':'16 -14L30 0L44 -14'}" stroke="${red}" stroke-width="8"/></g>`;
   
  const line=(d,c=red)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
  const signs={
    '→':line('M-17 0H15M8 -8L16 0L8 8'),
    '↔':line('M-10 0H10M-6 -6L-12 0L-6 6M6 -6L12 0L6 6',ink),
    '⇆':`<path d="M-9 -11V11L-24 0ZM9 -11V11L24 0Z" fill="${red}" stroke="${red}" stroke-width="2" stroke-linejoin="round"/><path d="M0 -20V20" stroke="${red}" stroke-width="3" pathLength="32" stroke-dasharray="4 3"/>`
  };
  const sign=(s,x,y=50,k=1)=>signs[s] ? at(x,y,k,signs[s]) : text(s,x,y+11,34,red);
  const poly=(n,r,x=50,y=50,turn=0)=>Array.from({length:n},(_,i)=>{
    const a=(turn-90+i*360/n)*Math.PI/180;
    return (x+r*Math.cos(a)).toFixed(2)+' '+(y+r*Math.sin(a)).toFixed(2);
  }).join('L');
   
  const A={ink,teal,red,gold,paper,svg,at,box,dot,text,line,sign,arrow,poly,blank};
   
  A.row=(items,ops=[],gap=54)=>svg(items.length*(100+gap)-gap,100,items.map((art,i)=>
    at(i*(100+gap),0,1,art)+(i===items.length-1 ? '' : ops[i] ? sign(ops[i],i*(100+gap)+100+gap/2) : '')).join(''));
  A.tile=(body,fill=paper)=>box(1,1,98,98,fill)+body;
  let extra={};
  const use=kinds=>{ extra=kinds; };
   
  const quarter=(items)=>items.map((art,i)=>at(6+i%2*46,6+(i>>1)*46,.42,box(1,1,98,98,i===3?'#f8eaca':paper,10,i===3?gold:'#cabb9e')+art)).join('');
  const hook=r=>`<g transform="rotate(${r*90} 50 50)"><path d="M26 18H50V58H76V82H26Z" fill="${teal}"/></g>`;
  const flag='<path d="M5 10H15V14H43L35 29L43 44H15V90H5Z" fill="'+teal+'"/>';
  const small={
    grid:()=>box(8,8,60,60,'#f3e8cd',5,gold)+`<rect x="32" y="32" width="60" height="60" rx="5" fill="${paper}" fill-opacity=".72" stroke="${ink}" stroke-width="2"/>`+dot(24,24,8,red)+dot(50,50,9,red)+dot(76,50,8,red)+dot(50,76,8,red),
    shapes:()=>quarter([hook(0),hook(1),hook(2),text('?',50,72,66,red)]),
    numbers:()=>quarter([text(2,50,74,70),text(4,50,74,70),text(6,50,74,70),text('?',50,72,66,red)]),
    odd:()=>box(4,4,92,92)+'<path d="M50 9V91" stroke="'+gold+'" stroke-width="3.5" pathLength="32" stroke-dasharray="4 3" stroke-linecap="round"/>'+[[28,26],[72,26],[28,50],[72,50],[28,74]].map(([x,y])=>dot(x,y,8.5,teal)).join('')+dot(80,74,8.5,red),
    turn:()=>at(-8,-6,.66,hook(0))+at(42,40,.66,hook(1))+`<g fill="none" stroke="${red}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="M56 14C74 14 84 22 84 40"/><path d="M74 31L84 42L94 31"/></g>`,
    mirror:()=>flag+`<g transform="translate(100 0) scale(-1 1)">${flag}</g>`+'<path d="M50 6V94" stroke="'+red+'" stroke-width="4" pathLength="32" stroke-dasharray="4 3" stroke-linecap="round"/>',
    cube:()=>cube([0,2,1]),
    paper:()=>`<path d="M10 10H90V90H10Z" fill="#e6dfcf" stroke="#c2b9a2" stroke-width="2"/><path d="M10 10H50V90H10Z" fill="${paper}" stroke="${ink}" stroke-width="2.5"/><path d="M50 10V90" stroke="${red}" stroke-width="3.5" pathLength="32" stroke-dasharray="4 3"/>`+dot(30,64,8,red)+at(52,32,.9,line('M22 0H-14M-6 -8L-14 0L-6 8'))
  };
  const thumb=id=>small[id] ? small[id]() : extra[id].thumb(A);
   
  function clue(p,answered) {
    if (extra[p.kind]) return extra[p.kind].clue(p.data,A);
    const t=p.tiles, gap=answered ? found(picture(p,p.choices[p.correct])) : blank;
    switch(p.kind) {
      case 'grid': {
        const shown=[...t.slice(0,6+p.ask),null,...t.slice(6+p.ask)];
        return svg(316,316,range(9,i=>at(i%3*108,Math.floor(i/3)*108,1,shown[i]==null ? gap : cell(p,shown[i]))));
      }
      case 'numbers':
      case 'shapes': return svg(t.length*108+100,100,range(t.length+1,i=>at(i*108,0,1,i<t.length ? cell(p,t[i]) : gap)));
      case 'odd': return '';
      case 'mirror': return svg(308,100,cell(p,t[0])+sign('⇆',154,50,1.5)+at(208,0,1,gap));
      case 'turn': return svg(232+p.moves.length*64,100,cell(p,t[0])+p.moves.map((r,i)=>
        at(118+i*64,4,.6,bend(r))+text(degrees(r),148+i*64,92,23,red)).join('')+at(132+p.moves.length*64,0,1,gap));
      case 'cube': {
        const [w,h]=[0,1].map(k=>Math.max(...p.net.map(v=>v[k]))+1);
        return svg(w*100,h*100,t.map((v,i)=>at(p.net[i][0]*100,p.net[i][1]*100,1,face(v,paper))).join(''));
      }
      case 'paper': {
        const [first,second]=lines([...p.folds.map((f,i)=>sheet(p,[],i,i,true)),sheet(p,p.holes,p.folds.length)]);
         
        if (!second) return strip(first);
         
        return svg(408,222,row(first)+at(0,122,1,row(second))).replace('<svg','<svg class="two" style="max-height:clamp(150px,27vh,230px)"')+strip([...first,...second.slice(1)]).replace('<svg','<svg class="one"');
      }
    }
  }
   
  const row=(items,ops=[])=>items.map((art,i)=>{
    const op=ops[i]||'→';
    const symbol=typeof op==='number'?at(i*154+103,26,.48,bend(op)):op===' '?'':sign(op,i*154+127);
    return at(i*154,0,1,art)+(i===items.length-1?'':symbol);
  }).join('');
  const strip=(items,ops)=>svg(items.length*154-54,100,row(items,ops));
   
  const lines=items=>items.length>4 ? [items.slice(0,3),['',...items.slice(3)]] : [items];
  function solution(p,engine) {
    if (extra[p.kind]) return extra[p.kind].solution(p.data,p.choices[p.correct],A);
    const t=p.tiles, a=p.choices[p.correct];
    switch(p.kind) {
      case 'grid': {
         
        const row=[...t.slice(6,6+p.ask),a,...t.slice(6+p.ask)], twice=i=>row[0][i]!=='0' && row[1][i]!=='0';
        return strip(row.map((v,k)=>(k===p.ask ? found : art=>box(1,1,98,98)+art)(stamp(v,'grid',false,k<2 ? twice : undefined))),['+','=']);
      }
      case 'numbers': {
        const [b,c,d,e,f]=p.gaps, size=Math.abs, signed=v=>(v<0 ? '−' : '+')+size(v);
        const rule=['','',`<div>${size(e)} + ${size(c-b)} = ${size(f)}</div>`,
          `<div class="logic-sums"><span>${b} + ${c} = ${d}</span><span>${c} + ${d} = ${e}</span><span>${d} + ${e} = ${f}</span></div>`][p.level];
        return '<div>'+p.gaps.map(signed).join(' · ')+'</div>'+rule+'<b>'+t[4]+(f<0 ? ' − ' : ' + ')+size(f)+' = '+a+'</b>';
      }
      case 'shapes': {
        const [r]=p.moves;
         
        if (p.moves.length===3) return strip([...t.map(v=>cell(p,v)),found(picture(p,a))],p.moves);
        return '<div class="logic-moves">'+p.moves.map(r=>'<span>'+svg(100,100,bend(r))+degrees(r)+'</span>').join('')+'</div>'+
          strip([cell(p,t[0]),cell(p,t[1]),cell(p,t[4]),found(picture(p,a))],[r,' ',r]);
      }
      case 'turn': {
         
        const left=p.turns===3 ? [3] : Array(p.turns).fill(1), back=p.moves.filter(r=>r===3).length>p.moves.filter(r=>r===1).length;
        const all=p.moves.flatMap(r=>r===2 ? (back ? [3,3] : [1,1]) : [r]), row=[...all,0,...left];
         
        let x=-70;
        const signs=row.map((r,i)=>{ x+=70+(r===3 && row[i-1]===1 ? 10 : r===1 && row[i-1]===3 ? -10 : 0); return r ? at(x,15,.7,bend(r)) : sign('=',x+35); }).join('');
        return (p.moves.length>1 ? svg(x+70,100,signs) : '')+strip([t[0],...left.map((r,i)=>engine.turn(t[0],r===3 ? 3 : i+1))].map((v,i)=>(i===left.length ? found : art=>box(1,1,98,98)+art)(picture(p,v))),left);
      }
      case 'mirror': return strip([cell(p,t[0]),found(picture(p,a))],['⇆']);
      case 'odd': {
        const other=engine.flip(a);
        return strip([a,other].map((v,i)=>stamp(v,'odd',true,j=>v[j]!==[other,a][i][j])),['≠']);
      }
      case 'paper': {
        const steps=engine.unfold(p), n=p.folds.length;
        return lines(steps.map((holes,i)=>sheet(p,holes,n-i,i ? n-i : -1,false,steps[i-1]))).map(v=>'<div class="logic-sums">'+strip(v)+'</div>').join('');
      }
      case 'cube': return svg(694,100,[[0,2],[1,3],[4,5]].map(([i,j],k)=>at(k*180,20,.6,face(t[i],paper))+sign('↔',k*180+76)+at(k*180+92,20,.6,face(t[j],paper))).join('')+sign('→',553)+at(594,0,1,cube(a)));
    }
  }
  return {clue,card,solution,thumb,use,A};
})();
if (typeof module!=='undefined') module.exports=LogicArt;
 
 
function logicDescription(p,t,choice) {
  const [row,col,empty,dot,ring,small,square,symbol,,to,turn,line]=t.grid;
  const [right,down,left,up]=t.ways;
  const clue=choice===undefined, d=p.data, a=choice, k=p.kind;
  const list=xs=>xs.join(', '), series=xs=>xs.join('. ');
  const sym=i=>symbol+' '+String.fromCharCode(65+Number(i));
  const signs=s=>list([...s].map(sym));
  const at=([x,y])=>row+' '+(y+1)+' '+col+' '+(x+1);
  const points=ps=>list(ps.map(at));
  const rows=(cells,w,read=String)=>{
    const parts=[];
    for(let i=0;i<cells.length;i+=w)
      parts.push(row+' '+(i/w+1)+', '+list([...cells.slice(i,i+w)].map(x=>x==null?'?':read(x))));
    return series(parts);
  };
  const matrix=(s,key=[empty,dot,ring,small])=>rows(s,Math.sqrt(s.length),v=>key[v]);
  const clock=m=>m==null?'?':(Math.floor(m/60)%12||12)+':'+String(m%60).padStart(2,'0');
  const face=([h,l,r])=>list([up+' '+h,left+' '+l,right+' '+r]);
  const spin=i=>turn+' '+(i===3?left:right)+' '+(i===3?90:i*90)+'°';
  switch(k) {
    case 'odd': return clue?'':matrix(a);
    case 'grid': {
      if(!clue) return matrix(a);
      const tiles=p.tiles.slice();
      tiles.splice(6+p.ask,0,null);
      return series(tiles.map((v,i)=>at([i%3,Math.floor(i/3)])+'. '+(v?matrix(v):'?')));
    }
    case 'mirror': case 'turn': case 'shapes': {
      const figure=s=>matrix(s,[empty,square,square+' '+ring]);
      return clue?series([...p.tiles.map(figure),...k==='turn'?p.moves.map(spin):[],'?']):figure(a);
    }
    case 'numbers': return clue?list([...p.tiles,'?']):String(a);
    case 'cube': {
      const mark=i=>[dot,square,square+' '+ring,'+',ring,'4 '+dot][i]??empty;
      return clue?series(p.tiles.map((v,i)=>at(p.net[i])+', '+mark(v))):face(a.map(mark));
    }
    case 'paper': {
      const n=p.n, flipX=p.view&1, flipY=p.view&2;
      const holes=ids=>points(ids.map(i=>[flipX?n-1-i%n:i%n,flipY?n-1-Math.floor(i/n):Math.floor(i/n)]));
      return clue?series([n+' × '+n,...p.folds.map(([x,y,axis])=>axis==='x'?
        (flipX?right:left)+' '+col+' '+(flipX?n-x/2:x/2):(flipY?down:up)+' '+row+' '+(flipY?n-y/2:y/2)),holes(p.holes)]):holes(a);
    }
    case 'area': {
      const key=[empty,square,up+' '+left,up+' '+right,down+' '+right,down+' '+left];
      return matrix((clue?d.figure:a).join(''),key);
    }
    case 'cards': {
      const card=c=>c?c[0]+' '+sym(c[1]):empty;
      return clue?rows(d.cards,d.cards.length===9?3:5,card):card(a);
    }
    case 'clocks': return clue?list(d.times.map(clock)):clock(a);
    case 'code': return clue?series([...d.rows.map(r=>signs(r.signs)+' = '+list(r.digits.map(x=>x||'?'))),signs(d.ask)+' = ?']):list([...a]);
    case 'crossings': return clue?series([row+' '+(d.start+1),...d.cols.map((xs,i)=>col+' '+(i+1)+', '+
      list(xs.map(([kind,j])=>[line+' × ',line+' + ',line+' − '][kind]+(j+1)+' / '+(j+2)))),signs(d.ends)]):sym(a);
    case 'cycles': {
      const mark=(v,i)=>sym(['dot','triangle','square','diamond'].indexOf(v.form))+' '+((i==null?v.at:v.at[i])+1)+
        ' '+((i==null?v.open:v.open[i])?ring:dot);
      return clue?series([d.n,...d.marks[0].at.map((_,i)=>list(d.marks.map(v=>mark(v,i))))]):list(a.map(v=>mark(v)));
    }
    case 'dominoes': return clue?rows(d.tiles,d.tiles.length===9?3:d.tiles.length,v=>v.join(' / ')):a.join(' / ');
    case 'family': {
      const shape=v=>list([...(v.l||[v.n]).map(n=>n?line+' × '+n:ring),sym('esh'.indexOf(v.f)),
        v.k && dot+' × '+v.k,v.c && '× '+v.c,v.m && line+' × '+v.m,
        v.s && line+' '+sym('shb'.indexOf(v.s)),...[v.o,v.g,v.y,v.v].filter(x=>x!=null).map(sym)].filter(Boolean));
      return clue?series(d.three.map(shape)):shape(a);
    }
    case 'fit': return points(clue?d.hole:a);
    case 'gears': {
      if(!clue) return list([...a].map((s,i)=>'AB'[i]+' '+turn+' '+(s==='R'?right:left)));
      const links=d.belts.map(([i,j,c])=>line+' '+(i+1)+(c?' × ':' = ')+(j+1));
      d.wheels.forEach(([x,y,n],i)=>d.wheels.slice(0,i).forEach(([u,v,m],j)=>{
        if(Math.abs(Math.hypot(x-u,y-v)-d.m*(n+m)/2)<.5) links.push((j+1)+' × '+(i+1));
      }));
      return series([(d.drive[0]+1)+' '+turn+' '+(d.drive[1]>0?right:left),...links,...d.marks.map((j,i)=>'AB'[i]+' = '+(j+1))]);
    }
    case 'grow': return clue?series(d.row.map(list)):list(a);
    case 'halves': return rows(clue?d.cells:a,d.w,v=>[empty,dot,ring][v]);
    case 'hidden': return clue?series([...d.net].flatMap((hex,i)=>{
      const dirs=[right,down,down+' '+right,down+' '+left].filter((_,j)=>parseInt(hex,16)&(1<<j));
      return dirs.length?[at([i%(d.w+1),Math.floor(i/(d.w+1))])+', '+list(dirs)]:[];
    })):points(a.ring);
    case 'intruder': return clue?'':a.cubes?series(a.cubes.map(list)):points(a.cells)+
      (a.mark?', '+dot+' '+at(a.mark):'')+(a.lean?', '+turn+' '+a.lean+'°':'');
    case 'latin': return clue?rows(d.g.map((x,i)=>i===d.q?'?':x==null?empty:sym(x)),d.n):sym(a);
    case 'match': return matrix(clue?d.big:d.four[a],[dot,ring,square,square+' '+ring,sym(4),sym(4)+' '+ring]);
    case 'mirrorclock': return clue?clock(d.seen)+(d.turn?', '+spin(d.turn):''):clock(a);
    case 'nets': return clue?'':series(a.map(([x,y,w,h])=>at([x,y])+', '+w+' × '+h));
    case 'pile': return clue?rows(d.h.flat(),d.h[0].length):String(a);
    case 'rails': return clue?series([col+' '+(d.start+1),...d.bridges.map(([x,y])=>at([x,y])+' '+to+' '+(x+2)),signs(d.ends)]):sym(a);
    case 'rank': return clue?series(d.scales.map(([l,r,v])=>signs(l)+[' > ',' = ',' < '][v+1]+signs(r))):sym(a);
    case 'repair': return clue?rows(d.tiles,d.w,v=>v==='-'?'?':sym(v)):series(a.c.map((q,i)=>at(q)+' '+sym(a.t[i])));
    case 'repeat': return signs(clue?d.row:a);
    case 'roll': return clue?series([face([d.top,d.left,d.right]),list([...d.path].map(c=>({e:up+' '+right,n:up+' '+left,s:down+' '+right,w:down+' '+left})[c]))]):String(a);
    case 'rules': {
      const picture=([s,n,f,z])=>sym(s)+' × '+n+', '+sym(f)+' '+(z+1);
      return clue?rows([...d.tiles,null],3,picture):picture(a);
    }
    case 'scales': return clue?series([...d.facts.map(([l,r])=>signs(l)+' = '+signs(r)),signs(d.load)+' = ?']):signs(a);
    case 'seams': {
      const end=i=>[up,right,down,left][Math.floor(i/d.n)]+' '+(1+i%d.n);
      const tile=lines=>list(lines.map(([i,j,c])=>line+' '+sym(c-1)+' '+end(i)+' '+to+' '+end(j)));
      return clue?rows(d.around,3,tile):tile(a);
    }
    case 'seesaw': return clue?series([d.above,d.stand].filter(Boolean).map(set=>list(set.map(([i,n])=>
      (i<0?left:right)+' '+Math.abs(i)+', '+(n==null?'?':n||sym(0)))))):String(a);
    case 'stacks': {
      const side=s=>({left,right,above:up,below:down})[s];
      return clue?series([rows(d.plan,d.w,v=>v||'?'),...d.seen?[side(d.side)+' '+list(d.seen)]:[],side(d.eye)+' ?']):list(a);
    }
    case 'stamp': {
      const stamp=v=>list([sym(v.body),...(v.kind==='one'?[]:[sym(v.plain)]),sym(v.colour),
        ...(v.way>3?[left+' '+right]:[]),spin(v.way%4),v.dark?dot:ring,...v.swap?[right+' '+left]:[],...v.two?['× 2']:[]]);
      return clue?series([stamp(d.a),stamp(d.b),stamp(d.c),'?']):stamp(a);
    }
    case 'sums': {
      const sum=ts=>ts.map(([s,x],i)=>(s<0?' − ':i?' + ':'')+sym(x)).join('');
      return clue?series([...d.lines.map(l=>sum(l.t)+' = '+l.n),sum(d.ask)+' = ?']):String(a);
    }
    case 'table': return clue?rows(d.n.map((v,i)=>i===d.gap?'?':v??empty),3):String(a);
    case 'triangles': return clue?series(d.paths.map(path=>line+' '+path.map(i=>dot+' '+i).join(' '+to+' '))):String(a);
    case 'weave': return series((clue?d.rows:a).map(xs=>list(xs.map(x=>x==null?'?':sym(x[0])+' '+(x[1]==='1'?ring:dot)))));
    case 'wheel': return clue?series(d.f.map((xs,i)=>list(xs)+' = '+(d.m[i]??'?'))):String(a);
  }
}
if (typeof module!=='undefined') module.exports=logicDescription;
 
const LogicChoice = (() => {
  const groups={
    patterns:['rules','grid','shapes','cycles','weave','grow','family','stamp','latin'],
    numbers:['numbers','table','sums','dominoes','clocks','wheel','cards'],
    space:['cube','nets','paper','turn','mirror','roll','pile','stacks','mirrorclock'],
    pieces:['fit','repair','seams','area','halves'],
    machines:['scales','gears','seesaw','rank'],
    eyes:['intruder','odd','match','hidden','triangles','crossings','rails'],
    codes:['code','repeat']
  };
  const group=Object.fromEntries(Object.entries(groups).flatMap(([g,list])=>list.map(k=>[k,g]))), kinds=Object.keys(group);
   
   
  const offers=Object.fromEntries(kinds.map(k=>[k,[0,1,2]]));
  for (const k of ['latin','code','scales']) offers[k]=[0,1,2,3];
  for (const k of ['turn','mirror','mirrorclock','fit','seams','gears','odd','match','crossings','rails']) offers[k]=[0,1];
  const has=(kind,level)=>offers[kind].includes(level);
   
  function round(level,rand,last) {
    const left=kinds.filter(k=>level==null || has(k,level)), order=[];
    let before=group[last];
    while (left.length) {
      const others=left.filter(k=>k!==last && group[k]!==before), from=others.length ? others : left;
      const k=from[rand(from.length)];
      left.splice(left.indexOf(k),1);
      order.push(k);
      before=group[k];
    }
    return order;
  }
   
  const steps=[0,0,0,1,1,1,2,2,2,3];
  function random(seed) {
    return n=>{
      seed=seed+0x6d2b79f5|0;
      let x=Math.imul(seed^seed>>>15,1|seed);
      x=x+Math.imul(x^x>>>7,61|x)^x;
      return Math.floor(((x^x>>>14)>>>0)/4294967296*n);
    };
  }
  function daily(day) {
    const n=Date.parse(day+'T00:00:00Z')/86400000, turn=Math.floor(n/4);
    const ten=round(null,random(turn*7919+13)).slice(n%4*10,n%4*10+10), rand=random(n*104729+7), result=[];
     
    for (const step of [...steps].reverse()) {
      const near=k=>offers[k].filter(v=>v<=step).at(-1), best=Math.max(...ten.map(near));
      const [kind]=ten.splice(ten.findIndex(k=>near(k)===best),1);
      result.unshift({kind,level:best,seed:rand(4294967296)});
    }
    return result.sort((a,b)=>a.level-b.level);
  }
  return {groups,kinds,group,offers,has,round,daily};
})();
if (typeof module!=='undefined') module.exports=LogicChoice;
(() => {
  const $ = id => document.getElementById(id);
  const t = JSON.parse($('cfg').textContent), has=LogicChoice.has;
  const challenge = Soli.challenge(t,'logic',() => ({
    started:index > 0, over:!!day && index===9 && answered, resume:regular ? () => free(false) : null
  })), key = 'solicards-logic-day', kept = 'solicards-logic';
  const choices = $('choices'), opt = $('opt'), again = $('again'), menu = $('types-open');
   
  let type='', wish=0, level=0, queue=[], regular, index=0, right=0, day='', ten, puzzle, answered, timed=false, interval, ticket=0;
  try {
    const look=JSON.parse(Soli.store.getItem('solicards-look'));
    if (look?.table) document.documentElement.dataset.table=look.table;
  } catch {}
  const dice=n=>Math.floor(Math.random()*n);
   
  let left=null;
  function remember() {
    try { Soli.store.setItem(kept,JSON.stringify({type,level:wish,...left && {left}})); } catch {}
  }

   
  const files={};
  let words;
  const ready=kind=>Logic.kinds.includes(kind) || kind in Logic.extra;
  function load(kind) {
    if (ready(kind)) return Promise.resolve();
    words??=import(t.words).then(m=>{
      Object.assign(t.prompt,m.default.prompt);
      Object.assign(t.reason,m.default.reason);
    });
    files[kind]??=Promise.all([import(t.files[kind]),words]).then(([m])=>{
      Logic.add(m.default);
      LogicArt.use(Logic.extra);
    }).catch(e=>{ files[kind]=words=null; throw e; });
    return files[kind];
  }
  function ahead(list) {
    (window.requestIdleCallback || setTimeout)(()=>{ for (const kind of list) load(kind).catch(()=>{}); });
  }

  function clock() {
    clearInterval(interval);
    $('elapsed').textContent='';
    if (!timed || answered) return;
    if ($('daymatch')?.open) {
      $('daymatch').addEventListener('close',clock,{once:true});
      return;
    }
    const start=performance.now();
    function tick() {
      const seconds=Math.floor((performance.now()-start)/1000);
      Soli.write($('elapsed'),Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0'));
    }
    tick();
    interval=setInterval(tick,250);
  }
  $('timer').onclick=()=>{
    timed=!timed;
    $('timer').setAttribute('aria-pressed',String(timed));
    clock();
  };

  function show(focus=false) {
    if (history.state?.solution) history.replaceState({...history.state,solution:null},'');
    puzzle=day ? ten[index]=ten[index].choices ? ten[index] : Logic.generate(ten[index].kind,ten[index].level,ten[index].seed) : regular;
    answered=false;
    clock();
    $('explanation').hidden=true;
    $('logic-play').dataset.kind=puzzle.kind;
    $('position').textContent=day ? (index+1)+' / 10' : '';
    $('kind').textContent=t.names[puzzle.kind];
    $('question').textContent=t.prompt[puzzle.kind];
    $('clue').innerHTML=LogicArt.clue(puzzle);
    const description=logicDescription(puzzle,t);
    if (description) {
      $('clue').setAttribute('role','img');
      $('clue').setAttribute('aria-label',description);
    } else {
      $('clue').removeAttribute('role');
      $('clue').removeAttribute('aria-label');
    }
    $('day').setAttribute('aria-pressed',String(!!day));
    $('new').hidden=false;
    $('new').textContent=day ? t.regular : t.next;
     
    opt.hidden=!!day;
    opt.value=puzzle.level;
    choices.classList.add('still');
    choices.innerHTML=puzzle.choices.map((a,i)=>
      `<button type="button"><span>${i+1}</span>${LogicArt.card(puzzle,a)}</button>`).join('');
    puzzle.choices.forEach((value,i)=>choices.children[i].setAttribute('aria-label',(i+1)+'. '+logicDescription(puzzle,t,value)));
    if (focus) {
      choices.firstChild.focus({preventScroll:true});
      $('logic-play').scrollIntoView({block:'nearest'});
    }
  }
   
  function offer() {
    const list=[0,1,2,3].filter(v=>!type || has(type,v));
    level=list.includes(wish) ? wish : list.filter(v=>v<wish).at(-1) ?? list[0];
    opt.value=level;
  }
  async function free(advance,focus=false) {
    const mine=++ticket;
    if ($('daily-retry')) {
      $('daily-retry').remove();
      $('logic-play').hidden=false;
    }
    if (day || new URLSearchParams(location.search).has('daily')) { day=''; challenge(''); }
    if (!regular || advance || regular.level!==level || type && regular.kind!==type) {
      let kind=type, seed=dice(4294967296);
      if (!regular && left && left.level===level && (!type || type===left.kind)) ({kind,seed}=left);
      if (!kind) {
        if (!queue.length) queue=LogicChoice.round(level,dice,regular?.kind);
         
        kind=queue.splice(regular ? 0 : Math.max(queue.findIndex(ready),0),1)[0];
      }
      try { await load(kind); } catch {
         
        if (mine!==ticket) return;
        const near=v=>LogicChoice.kinds.filter(k=>ready(k) && has(k,v));
        const from=[level,2,1,0].find(v=>near(v).length);
        if (from!==level) { type=''; queue=[]; opt.value=level=from; mark(); }
        kind=near(level)[dice(near(level).length)];
      }
      if (mine!==ticket) return;
      regular=Logic.generate(kind,level,seed);
      left={kind,level,seed}; remember();
    }
    show(focus);
    if (!type) ahead(queue.slice(0,2));
  }
  async function daily() {
    const mine=++ticket, date=Soli.dealDate(), plan=LogicChoice.daily(date);
    try { await Promise.all(plan.map(p=>load(p.kind))); } catch {
      if (mine!==ticket) return;
      const link=new URL(location.href);
      link.searchParams.set('daily','');
      history.replaceState(history.state,'',link);
      $('new').textContent=t.regular;
      $('logic-play').hidden=true;
      if (!$('daily-retry')) {
        const retry=document.createElement('button');
        retry.id='daily-retry';
        retry.textContent=t.retry;
        retry.onclick=()=>location.reload();
        $('logic-play').before(retry);
      }
      return;
    }
    if (mine!==ticket) return;
    $('daily-retry')?.remove();
    $('logic-play').hidden=false;
    day=date;
    const url=new URL(location.href);
    if (!url.searchParams.has('daily')) {
      url.searchParams.set('daily','');
      history.replaceState(history.state,'',url);
    }
    ten=plan;
    index=right=0;
    try {
      const saved=JSON.parse(Soli.store.getItem(key));
      if (saved?.day===day && Number.isInteger(saved.index) && saved.index>0 && saved.index<=10) {
        index=saved.index;
         
        right=Number.isInteger(saved.right) && saved.right>=0 && saved.right<=index ? saved.right : null;
      }
    } catch {}
     
    const reviewing=index===10 || (index>0 && history.state?.solution===day+'/'+index);
    if (reviewing) index--;
    challenge(day);
    show();
    if (reviewing) reveal(null);
  }
  function reveal(i) {
    if (answered) return;
    answered=true;
    clearInterval(interval);
    const {correct,kind}=puzzle, last=day && index===9;
    for (const [j,button] of [...choices.children].entries()) {
      button.disabled=true;
      if (j===correct || j===i) {
        button.className=j===correct?'logic-right':'logic-wrong';
        button.firstChild.textContent=j===correct?'✓':'×';
      }
    }
    $('feedback').textContent=i==null ? '' : i===correct ? '✓ '+t.right : '× '+t.wrong;
    $('feedback').className=i===correct?'':'logic-miss';
    const reason=t.reason[kind], overlap=kind==='grid' && (puzzle.cancel?t.cancel:t.keep);
    $('reason').textContent=(typeof reason==='string' ? reason : reason[Array.isArray(reason) ? puzzle.level : puzzle.why])+(overlap?' '+overlap:'');
    $('steps').innerHTML=LogicArt.solution(puzzle,Logic);
    $('clue').innerHTML=LogicArt.clue(puzzle,true);
    again.textContent=last?t.regular:t.next;
    if (day && i===correct && right!=null) right++;
    $('complete').textContent=last ? t.done+(right==null ? '' : ' \u2066✓ '+right+' / 10\u2069') : '';
     
    $('new').hidden=true;
    $('explanation').hidden=false;
    if (day) history.replaceState({...history.state,solution:day+'/'+(index+1)},'');
    const answer=choices.children[correct];
    answer.setAttribute('aria-label',t.right+'. '+answer.getAttribute('aria-label'));
    if (i===null) return;
    if (i!==correct) {
      const miss=choices.children[i];
      miss.setAttribute('aria-label',t.wrong+'. '+miss.getAttribute('aria-label'));
    }
    Soli.speak(i===correct?'':t.wrong+' '+(i+1),t.right+' '+(correct+1),$('reason').textContent);
    Soli.played();
    if (!day) { left=null; remember(); }
    if (day) {
       
      try { Soli.store.setItem(key,JSON.stringify({day,index:index+1,...right!=null && {right}})); } catch {}
      if (last) Soli.finish('logic',day);
    }
    again.focus({preventScroll:true});
    $('explanation').scrollIntoView({block:'nearest'});
  }
   
  choices.onpointermove=e=>{ if (e.movementX || e.movementY) choices.classList.remove('still'); };
  choices.onclick=e=>{
    const button=e.target.closest('button');
    if (button) reveal([...choices.children].indexOf(button));
  };
  document.addEventListener('keydown',e=>{
    if (!puzzle || $('daily-retry') || e.defaultPrevented || e.repeat || e.altKey || e.ctrlKey || e.metaKey ||
        !Soli.gameKey(e,choices) || document.querySelector('dialog[open]')) return;
    const digit=Soli.digits(e.key);
    if (/^[1-4]$/.test(digit)) reveal(Number(digit)-1);
    if (/^Arrow(Left|Right)$/.test(e.key) && choices.contains(e.target)) {
      const i=[...choices.children].indexOf(e.target);
      choices.children[(i+(e.key==='ArrowRight'?1:3))%4].focus();
    }
  });

   
  const source=$('types'), page=source.content ? null : source;
  let box;
  function mark() {
    for (const a of document.querySelectorAll('[data-kind].type'))
      a.toggleAttribute('aria-current',a.dataset.kind===type);
  }
  function open() {
    if (!box) {
      box=document.createElement('dialog');
      box.id='types-box';
      box.setAttribute('aria-labelledby','types-title');
      const head=document.createElement('div'), title=document.createElement('h2'), close=document.createElement('button');
      title.id='types-title';
      title.textContent=menu.textContent;
      close.type='button';
      close.textContent='×';
      close.setAttribute('aria-label',t.close);
      close.onclick=()=>box.close();
      head.append(title,close);
      const list=(source.content || source).querySelector('.types').cloneNode(true);
      const all=list.querySelector('.type').cloneNode(true);
      all.dataset.kind='';
      all.href='#';
      all.classList.add('all');
      all.querySelector('use').setAttribute('href',t.mix);
      all.querySelector('span').textContent=t.all;
      const body=document.createElement('div');
      body.append(all,list);
      box.append(head,body);
      box.onclick=e=>{ if (e.target===box) box.close(); };
      body.onclick=tile;
      document.body.append(box);
    }
    mark();
    box.showModal();
    box.querySelector('[aria-current]')?.scrollIntoView({block:'center'});
    box.querySelector('[aria-current]')?.focus({preventScroll:true});
  }
  function pick(kind,focus) {
    const same=kind===type && !day;
    type=kind;
    if (type) queue=[];
    offer();
    mark();
    remember();
    if (!same) free(!!regular && !!type && regular.kind!==type || !type,focus);
    const url=new URL(location.href);
    url.hash=type;
    url.searchParams.delete('daily');
    history.replaceState(history.state,'',url);
  }
  function tile(e) {
    const a=e.target.closest('.type');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    box?.close();
    pick(a.dataset.kind,true);
    if (page?.contains(a)) document.querySelector('.bar').scrollIntoView();
  }
  menu.onclick=open;
  if (page) page.onclick=tile;
  const named=()=>LogicChoice.kinds.find(k=>'#'+k===location.hash);
  addEventListener('hashchange',()=>{ if (named()) pick(named()); });

  opt.onchange=()=>{
    wish=Number(opt.value);
    queue=[];
    if (type && !has(type,wish)) {
      type='';
      mark();
      const url=new URL(location.href);
      url.hash='';
      history.replaceState(history.state,'',url);
    }
    offer();
    remember();
    free(false);
  };
  $('day').onclick=()=>day===Soli.dealDate()?free(false):daily();
  $('new').onclick=()=>free(!day);
  again.onclick=()=>{
    if (day && index<9) { index++; show(true); }
    else free(!day,true);
  };
  try {
    const saved=JSON.parse(Soli.store.getItem(kept));
    if (LogicChoice.kinds.includes(saved?.type)) type=saved.type;
    if ([0,1,2,3].includes(saved?.level)) wish=saved.level;
    if (LogicChoice.kinds.includes(saved?.left?.kind) && has(saved.left.kind,saved.left.level) && Number.isInteger(saved.left.seed)) left=saved.left;
  } catch {}
  type=named() || type;
  offer();
  mark();
  if (new URLSearchParams(location.search).has('daily')) daily();
  else free(false);
})();
