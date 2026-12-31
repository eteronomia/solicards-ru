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
   
   
  function cells(text,lang) {
    const out=[];
    for (const {segment} of new Intl.Segmenter(lang).segment(text)) {
      if (out.length && /[\u094d\u09cd\u0a4d\u0acd\u0c4d\u0ccd\u0d4d]$/.test(out.at(-1)) && /^\p{L}/u.test(segment)) out[out.length-1]+=segment;
      else out.push(segment);
    }
    return out;
  }
  return {words,compile,typed,grid,arrange,numbers,numberGrid,roomCode,cells};
})();
if (typeof module!=='undefined') module.exports=Decent;
 
const Logic = (() => {
  const kinds = ['grid','shapes','numbers','odd','turn','mirror','cube','paper'];
  const offers=Object.fromEntries(kinds.map(k=>[k,[0,1,2,3]]));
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
   
   
  const pose=(s,r)=>turn(r>=4 ? flip(s) : s,r%4);
  const inverse=r=>r>=4 ? r : (4-r)%4;
  const apply=(s,ops)=>ops.reduce(pose,s);
  const undo=ops=>ops.slice().reverse().map(inverse);
  const unique=a=>new Set(a.map(key)).size===a.length;
  const equal=(x,y)=>key(x)===key(y);
  const poses=list(8);
  const reflect=(s,axis,swap)=>[...pose(s,axis)].map(v=>swap && v!=='0' ? 3-v : v).join('');

   
   
  function stencil(t) {
    const ways=[];
    for (const r of poses) for (const s of poses) {
      const pairs=[0,3,6].map(i=>[pose(t[i],r),pose(t[i+1],s)]);
      for (const op of [0,1,2,3,4,5,6]) {
        const run=([a,b])=>list(a.length,i=>{
          const x=+a[i],y=+b[i];
          return [x^y,x|y,x&y,x&!y,y&!x,x,y][op];
        }).join('');
        if (run(pairs[0])===t[2] && run(pairs[1])===t[5]) ways.push(run(pairs[2]));
      }
    }
    return ways;
  }
   
  function openCorner(p,axis=p.axis) {
    const {n,holes}=p, side=p.folds[0][2]==='x'?p.folds[0][0]/2:p.folds[0][1]/2;
    const all=new Set(holes);
    for(const i of holes) {
      const x=i%n,y=i/n|0;
      all.add(axis===7 ? x*n+y : (side-1-x)*n+side-1-y);
    }
    return [...all].sort((a,b)=>a-b);
  }
  function paperSteps(p,slips=[]) {
    return [p.holes,...unfold({...p,holes:openCorner(p)},slips)];
  }
  function spatial(p,step,{pick,mix,rand}) {
    const t=p.tiles;
    switch(p.kind) {
      case 'turn': case 'mirror': {
        const mirror=p.kind==='mirror';
        const s=mirror ? mix([...'1122000120010200']).join('') : figure({rand,pick},2,true);
        const slant=pick([5,7]), r=pick([1,2,3]), other=pick([4,6]);
        const ops=mirror ? [slant,r] : [r,other];
        if (step===3) ops.push(pick([4,5,6,7]));
        const path=step===3 ? undo(ops) : ops;
        const paths=[path,...path.map((_,i)=>path.filter((_,j)=>i!==j)),path.slice().reverse(),
          path.map(v=>v>=4?v^2:v),path.map(inverse)];
        const all=[...new Set(paths.map(v=>apply(s,v)))].slice(0,4);
        if (all.length!==4 || all[0]===s || !unique(poses.map(v=>pose(s,v)))) return;
        t.push(s);
        p.task=step===3?'before':'after';
        p.ops=ops;
        return all;
      }
      case 'odd': {
        p.task='diagonal';
        p.axis=pick([5,7]);
        p.swap=step===3;
        const fields=list(4,()=>{
          const a=Array(25).fill('0'), half=mix(list(25).filter(i=>i%5>(i/5|0)));
          const marks=mix([...'1111222200']);
          half.forEach((v,i)=>{a[v]=marks[i];});
          const b=reflect(a.join(''),7,p.swap);
          return a.map((v,i)=>v==='0'?b[i]:v);
        });
         
        const first=fields[0], side=mix(list(25).filter(i=>i%5>(i/5|0) && first[i]!=='0'));
        const i=side[0],j=side.find(j=>first[j]!==first[i]);
        [first[i],first[j]]=[first[j],first[i]];
        const all=fields.map(a=>turn(a.join(''),(p.axis===5?1:0)+rand(2)*2));
        if (all.some(s=>[1,2,3,4,5,6,7].some(r=>r!==p.axis && [true,false].some(c=>reflect(s,r,c)===s)))) return;
        return all;
      }
      case 'grid': {
        p.task='stencil';
        p.ops=[pick([1,3])];
        p.ask=2;
        p.cancel=true;
        const dots=()=>mix([...'1111100000000000']).join('');
        for(let i=0;i<3;i++) {
          const a=dots(),b=dots(),c=combine(apply(a,p.ops),b,true);
          if (![4,6,8].includes(c.split('1').length-1)) return;
          t.push(a,b,c);
        }
        const answer=t.pop();
        const all=[answer,...[0,2,4-p.ops[0]].map(r=>combine(turn(t[6],r),t[7],true))];
        if (!unique([...t,...all]) || all.some(s=>s.split('1').length!==answer.split('1').length)) return;
        if(stencil(t).some(v=>v!==answer)) return;
        return all;
      }
      case 'shapes': {
        p.task='alternate';
        const a=pick([1,3]), b=2;
        p.ops=rand(2)?[a,b]:[b,a];
        const start=figure({rand,pick},2,true), bare=start.replace('2','1'), home=start.indexOf('2');
        if(!unique(poses.map(r=>pose(bare,r)))) return;
        const far=mix(list(16).filter(i=>start[i]==='1' && Math.abs(i%4-home%4)+Math.abs((i>>2)-(home>>2))>=3))[0];
        if(far==null) return;
        const other=bare.slice(0,far)+'2'+bare.slice(far+1);
        let direction=0;
        for(let i=0;i<5;i++){
          t.push(turn([start,other,other,start][i%4],direction));
          direction=(direction+p.ops[i%2])%4;
        }
        return four((x,y)=>turn(y?start:other,x?(direction+4+p.ops[1]-p.ops[0])%4:direction));
      }
      case 'paper': {
        p.task='crease';
        p.axis=pick([5,7]);
        p.view=rand(4);
        const n=p.n=pick([6,7,8]), k=n-pick([2,3]);
        if(k<4) return;
        p.folds=rand(2)?[[k*2,n,'x'],[k,k*2,'y']]:[[n,k*2,'y'],[k*2,k,'x']];
        const kept=i=>p.axis===7 ? i%n<=(i/n|0) : i%n+(i/n|0)<k;
        const on=list(n*n).filter(i=>kept(i) && i%n<k && (i/n|0)<k);
        p.holes=mix(on).slice(0,2).sort((a,b)=>a-b);
        const steps=paperSteps(p);
        if(steps.some((a,i)=>i && a.length<=steps[i-1].length)) return;
        const all=[steps[3],...[[pick(['c','t'])],['',pick(['c','t'])],['c','c']].map(s=>paperSteps(p,s).at(-1))];
        if (!all.every(v=>v.length>=6&&v.length<=14) || !unique(all)) return;
        return all;
      }
      case 'cube': {
        p.task='corner';
        make.cube(p,2,{rand,mix,pick});
         
        const cap=rand(2), i=rand(4), dir=cap?3:1;
        const all=four((x,y)=>{
          const c=cap^x^y, j=(i+2*x)%4, k=(i+dir+2*y)%4;
          const v=[t[4+c],t[j],t[k]], start=rand(3);
          if(x||y) v.reverse();
          return v.map((_,n)=>v[(start+n)%3]);
        });
        return all;
      }
    }
  }

  function accepts(p,a) {
    const {kind,tiles:t} = p;
    if (extra[kind]) return p.task ? extraReading(extra[kind],p.data,p.task,a,p.choices) :
      extra[kind].among ? extra[kind].among(p.data,p.choices).some(i=>equal(p.choices[i],a)) : extra[kind].accepts(p.data,a);
    switch (p.task) {
      case 'before': return apply(a,p.ops)===t[0];
      case 'after': return apply(t[0],p.ops)===a;
      case 'diagonal': return reflect(a,p.axis,p.swap)!==a;
      case 'crease': return equal(a,paperSteps(p).at(-1));
      case 'stencil': return combine(apply(t[6],p.ops),t[7],true)===a;
      case 'alternate': return completeShape(t,a);
    }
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
  const add = k => {
    extra[k.id]={...k,originalLevels:k.levels||[0,1,2,3],levels:[0,1,2,3]};
  };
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
      const answer=t.pop(), least=step ? 0 : t[4];
      const [,,d,e]=p.gaps;
      const all=step===3 ? [answer,t[4]+2*e-d,t[4]+2*e,t[4]+2*d] : four((x,y)=>answer+x*slip+y*second);
      if(step===3) p.task='gaps';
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
   
  const plus=(x,y)=>x+y, minus=(x,y)=>x-y, times=(x,y)=>x*y;
  const arithmetic=[plus,minus,(x,y)=>y-x,times,(x,y)=>x/y,(x,y)=>y/x,(x,y)=>Math.abs(x-y),
    (x,y)=>2*x-y,(x,y)=>2*y-x,(x,y)=>2*x+y,(x,y)=>2*y+x,(x,y)=>(x+y)/2,
    x=>x,(_,y)=>y,(x,y)=>x*y+x+y,(x,y)=>x*y-x-y,(x,y)=>x*x+y,(x,y)=>x+y*y];
  const field=(rows,i)=>rows.map(row=>row.map(tile=>tile[i]));
  function predictions([[a,b,c],[d,e,f],[g,h]]) {
    const out=new Set();
    for(const fn of arithmetic) {
      const delta=c-fn(a,b);
      if (Number.isFinite(delta) && delta===f-fn(d,e)) out.add(fn(g,h)+delta);
    }
    if (unique([a,b,c]) && [d,e,f].slice().sort().join() === [a,b,c].slice().sort().join() &&
        g!==h && [a,b,c].includes(g) && [a,b,c].includes(h)) out.add([a,b,c].find(x=>x!==g && x!==h));
    if(c===f) out.add(c);
    return out;
  }
  function ambiguous(rows,choices) {
     
    return choices[0].some((right,i)=>{
      return choices.slice(1).some(a=>a[i]!==right && otherPattern(rows,i,a[i]));
    });
  }
  const triplet=(R,xs)=>R.shuffle(xs).slice(0,3);
  const rotateRow=(a,n)=>a.slice(n).concat(a.slice(0,n));
  function matrices(kind,R) {
    const {between:b,rand,pick,shuffle:mix}=R;
    let data={}, rows, choices;
    if (kind==='cards') {
       
      const suits=triplet(R,[0,1,2,3]), sign=pick([1,-1]), offset=pick([2,3,-2,-3]);
      rows=list(3,i=>{
        const x=b(2,9),y=b(2,9);
        return [x,y,x+sign*y+offset].map((v,j)=>[v,suits[(i+j)%3]]);
      });
      if(rows.flat().some(([v])=>v<1||v>10) || !unique(rows.flat())) return;
      const [[x],[y],[z,s]]=rows[2], slip=x+sign*y;
      if(slip<1||slip>10) return;
      choices=four((i,j)=>[i?slip:z,j?suits[2]:s]);
      if (choices.slice(1).some(a=>rows.flat().some(t=>equal(a,t)))) return;
    } else if (kind==='dominoes') {
      const way=rand(2);
      rows=list(3,()=>{
        const a=[b(1,5),b(1,5)], c=[b(1,5),b(1,5)];
        return [a,c,[a[0]+c[1], Math.abs(a[1]-c[0])]];
      });
      const [x,y,z]=rows[2];
      if(rows.some(([a,c,v])=>v[0]>6 || a[0]===a[1] || c[0]===c[1]) || x[0]+y[0]>6) return;
      choices=four((i,j)=>[i?x[0]+y[0]:z[0],j?Math.abs(x[1]-y[1]):z[1]]);
       
      if ([1,-1].some(s=>rows.slice(0,2).every(([a,b,c])=>(s*(a[1]-b[0])-c[1])%7===0) &&
        choices.some(v=>v[1]!==z[1] && (s*(x[1]-y[0])-v[1])%7===0))) return;
      if(way) { rows=rows.map(row=>row.map(a=>a.reverse())); choices=choices.map(a=>a.reverse()); }
      data.tiles=rows.flat().slice(0,8);
    } else if (kind==='rules') {
      const shapes=triplet(R,[0,1,2,3]), shades=mix([0,1,2]), sizes=mix([0,1,2]);
      rows=list(3,i=>{
        const a=pick([1,2,3]), y=b(1,4-a);
        return [a,y,a+y].map((v,j)=>[shapes[(i+j)%3],v,shades[(i+2*j)%3],sizes[(i+j)%3]]);
      });
      const [x,,z]=rows[2];
      if(rows[0][2][1]===rows[1][2][1]) return;
       
      const miscount=z[1]+pick([-1,1]);
      if(miscount>4) return;
      choices=four((i,j)=>[z[0],i?miscount:z[1],j?x[2]:z[2],z[3]]);
      data.tiles=rows.flat().slice(0,8);
    } else if (kind==='grow') {
      const sides=triplet(R,[3,4,5,6]);
      rows=list(3,i=>{
        const a=b(1,3), c=b(1,6-a), x=b(4,6), y=b(1,x-1);
        return [[sides[i],a,x],[sides[(i+1)%3],c,y],[sides[(i+2)%3],a+c,x-y]];
      });
      const [,,z]=rows[2];
      const inner=z[1]+pick([-1,1]), outer=z[2]+pick([-1,1]);
      if(inner>6 || outer>6) return;
      choices=four((i,j)=>[z[0],i?inner:z[1],j?outer:z[2]]);
      if(choices.some(v=>!v[1]||!v[2])) return;
      data={look:rand(3),mark:rand(3),ray:rand(2),has:[1,1,1]};
    } else if (kind==='table') {
      const sign=pick([1,-1]);
      rows=list(3,()=>{
        const x=b(3,9),y=b(3,9);
        return [[x],[y],[x*y+sign*(x+y)]];
      });
      const [[x],[y],[z]]=rows[2];
      choices=[[z],[x*y+sign*x],[x*y+sign*y],[x*y-sign*(x+y)]];
      if (rows.some(([a,c])=>a[0]===c[0]) || !unique(rows.map(([a,c])=>a[0]+c[0]))) return;
    } else if (kind==='wheel') {
      const pair=pick([[0,2,1,3],[1,3,0,2]]), [a,c,x,y]=pair;
      const f=list(3,()=>mix([1,2,3,4,5,6,7,8,9]).slice(0,4)), z=f[2];
      const ways=[];
      for (let i=0;i<4;i++) for(let j=i+1;j<4;j++) {
        const [u,v]=[0,1,2,3].filter(h=>h!==i&&h!==j);
        for(const op of [plus,minus,times,(a,b)=>Math.abs(a-b)])
          for(const sign of [-1,1]) ways.push(t=>t[i]*t[j]+sign*op(t[u],t[v]));
      }
      const m=f.map(v=>v[a]*v[c]+Math.abs(v[x]-v[y]));
      choices=[m[2],z[a]*z[c]+z[x]+z[y],z[a]*z[c]-Math.abs(z[x]-z[y]),z[x]*z[y]+Math.abs(z[a]-z[c])];
      if (Math.min(...choices)<2 || m[0]===m[1] || !unique(choices) ||
        ways.some(fn=>fn(f[0])===m[0] && fn(f[1])===m[1] && choices.slice(1).includes(fn(z)))) return;
      return {task:'opposite',data:{f,m:m.slice(0,2)},choices};
    }
    if (!rows || !unique(choices) || ambiguous(rows,choices)) return;
     
    if (kind==='cards' || kind==='table') {
      const byColumn=predictions([0,1,2].map(j=>rows.map(row=>row[j][0])));
      if (choices.some(([n])=>n!==choices[0][0] && byColumn.has(n))) return;
    }
    rows[2].pop();
    return {task:'matrix',data:{...data,rows},choices};
  }

   
  const dial=v=>(v%720+720)%720;
  const clockGap=(a,b)=>dial(b-a+360)-360;
  function clockSeries(R) {
    const start=5*R.rand(144),sign=R.pick([1,-1]),b=sign*5*R.between(2,6),c=sign*5*R.between(3,8);
    if(b===c || 2*b===c) return;
    const gaps=[b,c,b+c,b+2*c,2*b+3*c], times=[start];
    for(const g of gaps) times.push(dial(times.at(-1)+g));
    const a=times.pop(),last=times.at(-1);
    const wrong=dial(last+R.pick([2*gaps[3]-gaps[2],2*gaps[3]])), carry=R.pick([-60,60]);
    const choices=four((x,y)=>dial((x?wrong:a)+(y?carry:0)));
    if(!unique(choices) || [...times,...choices].some(t=>Math.abs((t/2-t%60*6+540)%360-180)<16)) return;
    return {task:'dial',data:{times},choices};
  }
  function track(R) {
    const forms=R.shuffle(['dot','triangle','diamond','square']), n=12;
    const start=R.rand(n),second=R.rand(n),dir=R.pick([1,-1]),pace=R.pick([2,3,4,5]);
    const marks=(a,b,i)=>[a,b].map((x,j)=>({form:forms[j],at:(x+120)%n,open:!!((i+j)%2)}));
    const frames=[marks(start,second,0)];
     
    for(let i=0;i<5;i++){
      const a=frames[i][0].at;
      frames.push(marks(a+dir*(pace+i),a,i+1));
    }
    if(frames.some(([a,b])=>a.at===b.at) || !unique(frames)) return;
    const answer=frames.pop(), [a,b]=frames[4];
    const choices=four((x,y)=>marks(a.at+dir*(pace+4-x),y?b.at:a.at,5));
    if(choices.some(([u,v])=>u.at===v.at) || !equal(answer,choices[0])) return;
    return {task:'track',data:{n,frames},choices};
  }
  function linked(kind,R) {
    if (kind==='family') {
       
      const sum=R.between(8,10), diff=R.pick([-2,-1,1,2]), fills=['h','e','s'];
      const first=R.shuffle([3,4,5,6].filter(n=>sum-n>=3&&sum-n<=6));
      const pips=R.shuffle([1,2,3,4,5,6].filter(n=>n+diff>0&&n+diff<7));
      if(first.length<3) return;
      const rows=list(3,i=>[0,1].map(j=>({w:'dots',n:j?sum-first[i]:first[i],k:pips[i]+j*diff,f:R.pick(fills)})));
      const a=rows[2].pop(),other=rows[2][0];
      if(first.length<3 || a.n===other.n) return;
      const choices=four((i,j)=>({...a,n:i?other.n:a.n,k:j?other.k:a.k}));
      return {task:'partners',data:{rows},choices};
    }
    if (kind==='stamp') {
      const ops=R.shuffle([1,3,5,7]).slice(0,2);
      if ((ops[0]>=4)===(ops[1]>=4)) return;
      const act=(v,r)=>({...v,way:((r+(r>=4?-v.way:v.way)+8)%4)+((r^v.way)&4),
        swap:v.swap^+(r>=4),dark:v.dark^+(r<4)});
      const starts=R.shuffle([0,1,2,3,4,5]).slice(0,3).map(body=>({kind:'by',body,plain:R.rand(4),colour:R.rand(3),way:R.rand(8),dark:R.rand(2),swap:R.rand(2),two:0}));
      const rows=ops.map((r,i)=>[starts[i],act(starts[i],r)]);
      const s=starts[2], a=act(s,ops[0]),answer=act(a,ops[1]);
      return {task:'double',data:{rows,s},choices:[answer,act(act(s,ops[1]),ops[0]),{...answer,swap:1-answer.swap},{...answer,dark:1-answer.dark}]};
    }
    if (kind==='weave') {
      const step=R.pick([1,2]);
      const beads=()=>R.shuffle(['00','10','20','30']).slice(0,3).map(s=>s[0]+R.rand(2));
      const shift=v=>rotateRow(v,step).map((b,i)=>b[0]+(1-v[i][1]));
      const a=beads(),b=beads(),c=beads();
      if([a,b,c].some(v=>v.every(s=>s[1]===v[0][1]))) return;
      const choices=four((i,j)=>[rotateRow(c,i?3-step:step).map((v,h)=>v[0]+(j?c[h][1]:1-c[h][1]))]);
      if (!unique(choices) || equal(a,b) || equal(b,c) || equal(a,c)) return;
      return {task:'beads',data:{rows:[[a,shift(a)],[b,shift(b)],[c]]},choices};
    }
  }
   
   
  function route(path,start,bits) {
    return path.reduce((trace,[lane,gate])=>{
      const at=trace.at(-1), active=gate<0 || (bits>>gate&1);
      return [...trace,active && (at===lane||at===lane+1) ? 2*lane+1-at : at];
    },[start]);
  }
  function routes(kind,level,R) {
    const hard=level===3, n=hard?6:5, length=hard?12:9, lanes=list(n), codes=list(hard?4:2);
    const path=[], gaps=R.shuffle(list(length-2,i=>i+1)).slice(0,hard?4:2);
    for(let i=0;i<length;i++){
      const lane=R.pick(lanes.slice(0,-1).filter(x=>path.at(-1)?.[0]!==x));
      path.push([lane,gaps.includes(i)?gaps.indexOf(i)%(hard?2:1):-1]);
    }
    const ends=R.shuffle(list(6)).slice(0,n), bits=R.pick(codes);
    const tracks=codes.map(c=>lanes.map(i=>route(path,i,c).at(-1)));
    const from=R.pick(lanes.filter(i=>new Set(tracks.map(v=>v[i])).size>=(hard?3:2)));
    if(from==null) return;
    const clues=[];
    for(const i of R.shuffle(lanes.filter(i=>i!==from))){
      if(tracks.some(t=>clues.every(([x,y])=>t[x]===y) && t[i]!==tracks[bits][i])) clues.push([i,tracks[bits][i]]);
      if(tracks.filter(t=>clues.every(([x,y])=>t[x]===y)).length===1) break;
    }
    if(clues.length!==(hard?2:1) || tracks.filter(t=>clues.every(([x,y])=>t[x]===y)).length!==1) return;
    const answer=tracks[bits][from], via=route(path,from,bits);
    if(via.filter((v,i)=>i && via[i-1]!==v).length<(hard?4:3)) return;
    const err=[...tracks.map(t=>t[from]),...path.map((_,i)=>route(path.filter((_,j)=>i!==j),from,bits).at(-1)),
      ...via.slice(0,-1),...lanes.filter(i=>Math.abs(i-answer)===1)];
    const blocked=clues.map(([,j])=>j);
    const wrong=R.shuffle([...new Set(err)].filter(i=>i!==answer && !blocked.includes(i)));
    if(wrong.length<3) return;
    return {task:'switches',data:{path,from,ends,clues},choices:[answer,...wrong.slice(0,3)].map(i=>ends[i])};
  }
  const direction=(start,links,bits)=>links.reduce((v,k)=>k===-1 || k>=0 && (bits>>k&1)?-v:v,start);
  function transmission(level,R) {
     
    const bits=R.rand(level===3?4:2), link=()=>R.pick([-2,-1]), start=()=>R.pick([-1,1]);
    const line=links=>[start(),R.shuffle(links)];
    const rows=[line([0,link(),link()])];
    if(level===3) rows.push(line([0,1,link()]));
    for(const row of rows) row.push(direction(...row,bits));
    const query=line([0,link(),level===3?1:0,link()]);
    if(query[1].indexOf(0)>1 || query[1].lastIndexOf(level===3?1:0)<2) return;
    const signs=[2,4].map(n=>direction(query[0],query[1].slice(0,n),bits)>0?'R':'L').join('');
    return {task:'belts',data:{rows,query},choices:[signs,...['LL','LR','RL','RR'].filter(s=>s!==signs)]};
  }
  function timeShift(k,level,R) {
    const from=draw(k,1,R.rand(4294967296)), d=from.data;
    const delta=R.pick([35,45,75,85,95,105,125])*R.pick([1,-1]);
    const t=dial(-d.seen), a=dial(t+delta), choices=[a,dial(t-delta),dial(d.seen+delta),dial(a-Math.sign(delta)*60)];
    if(!unique(choices)) return;
    const first=draw(k,1,R.rand(4294967296)).data;
    if (first.seen===d.seen) return;
    return {task:'elapsed',data:{...d,...level===2?{delta}:{first,then:dial(-first.seen+delta)}},choices};
  }
  function balances(kind,R) {
    const [a,b,c,d]=R.shuffle(list(kind==='rank'?5:6)).slice(0,4);
    if(kind==='rank') {
       
      const scales=R.shuffle([[a+''+b,''+c+c,0],[''+c+b,''+d+d,0],[''+d+a,''+a+a,1]]);
      for (const s of scales) if(R.coin()) { [s[0],s[1]]=[s[1],s[0]]; s[2]=-s[2]||0; }
      return {task:'order',data:{scales},choices:[b,d,c,a].map(String)};
    }
    const [x,y,z]=R.shuffle(list(8,i=>i+2)).slice(0,3);
    if(kind==='sums') {
      const term=(...xs)=>xs.map(i=>[1,i]);
      const lines=R.shuffle([{t:term(a,b),n:x+y},{t:term(b,c),n:y+z},{t:term(c,a),n:x+z}]);
      const ask=[[1,a],[1,c],[-1,b],[1,c]];
      return {task:'pairs',data:{lines,ask},choices:[x+2*z-y,x+z-y,2*x+z-y,x+2*z+y]};
    }
     
     
    const k=3, u=2*x+y, v=k*x+2*y;
    const split=n=>{const p=R.between(2,Math.floor((n-1)/2)); return [[1,n-2*p],[2,p]];};
    if(u<9 || v>33) return;
    const above=[[-2,null],[-1,0],...split(u)], stand=[[-k,null],[-2,0],...split(v)];
    if([...above,...stand].some(([i,n])=>n>16)) return;
    return {task:'lever',data:{marks:4,stand,above},choices:[x,y,v-u,u]};
  }
   
   
  function layers(kind,level,R) {
    const n=kind==='fit'?4:3, r=R.pick(level===2?[1,3]:[5,7]);
    if (kind==='match') {
      const outlines=R.shuffle([...'002244024']).join(''), fill=R.shuffle([...'111100000']).join('');
      const set=(v,w)=>[...v].map((c,i)=>+c+ +w[i]).join('');
      const first=level===3?R.pick([1,3]):0;
      const choices=four((i,j)=>set(pose(outlines,i?(first+2)%4:first),pose(fill,j?r^2:r)));
      if(choices.some((s,i)=>choices.slice(0,i).some(t=>[...s].filter((c,j)=>c!==t[j]).length<3))) return;
      return {task:'mosaic',data:{outlines,fill,first,r},choices};
    }
    const base=draw(extra.fit,1,R.rand(4294967296)),{hole}=base.data;
    const mask=list(n*n,i=>hole.some(([x,y])=>x===i%n && y===(i/n|0))?'1':'0').join('');
    const order=R.shuffle(list(16).filter(i=>mask[i]==='1'));
    const left=order.slice(0,4), right=order.slice(4);
    if(level===3) {
      const shared=R.shuffle(list(16).filter(i=>mask[i]==='0')).slice(0,2);
      left.push(...shared);right.push(...shared);
    }
    const tile=spots=>list(16,i=>spots.includes(i)?'1':'0').join('');
    const a=tile(left), b=pose(tile(right),inverse(r));
    if(pose(b,r)===b) return;
    return {task:'cutout',data:{a,b,r,cancel:level===3},choices:[base.choices[base.correct],...base.choices.filter((_,i)=>i!==base.correct)]};
  }
  function splitArea(q,R) {
    const {figure}=q.data;
    const a=[], b=[];
    for(const row of figure) {
      let x='',y='';
      for(const c of row) {
        const [u,v]=c==='1' && R.coin()?R.pick([['2','4'],['3','5']]):R.shuffle([c,R.rand(4)?'0':c]);
        x+=u;y+=v;
      }
      a.push(x);b.push(y);
    }
    if (!a.some((s,i)=>[...s].some((c,j)=>c!=='0' && c===b[i][j]))) return;
    return {a,b};
  }
  const normalized=ps=>{
    const low=j=>Math.min(...ps.map(p=>p[j]));
    return ps.map(([x,y])=>[x-low(0),y-low(1)]).sort((a,b)=>a[1]-b[1]||a[0]-b[0]);
  };
  function netsWithMarks(R) {
    const at=R.rand(4),foot=R.rand(4),r=R.rand(4);
    const net=[[0,1],[1,1],[2,1],[3,1],[at,0],[foot,2]].map(([x,y])=>{
      for(let j=0;j<r;j++) [x,y]=[-y,x];
      return [x,y];
    });
    const origin=[0,1].map(i=>Math.min(...net.map(p=>p[i])));
    const symbols=R.shuffle(list(6)), order=R.shuffle(list(6));
    const data={net:net.map(p=>p.map((x,i)=>x-origin[i])),pairs:[[0,2],[1,3],[4,5]].map(pair=>R.shuffle(pair.map(i=>symbols[i])))};
    const answer=symbols.slice(), slips=[];
    for(const i of order) for(const j of order) if(i!==j && !data.pairs.some(p=>p.includes(symbols[i])&&p.includes(symbols[j]))) {
      const v=answer.slice();
      [v[i],v[j]]=[v[j],v[i]];
      if(!slips.some(t=>equal(t,v))) slips.push(v);
    }
    return {task:'nets',data,choices:[answer,...R.shuffle(slips).slice(0,3)]};
  }
  function markedWays(s) {
    const a=list(16).filter(i=>s[i]==='1'), b=list(16).filter(i=>s[i]==='2');
    return poses.flatMap(r=>{
      const moved=a.map(i=>pose(list(16,j=>i===j?'1':'0').join(''),r).indexOf('1'));
      const delta=Math.min(...b)-Math.min(...moved), dest=moved.map(v=>v+delta);
      if(!dest.every(v=>b.includes(v)) || new Set(dest.map((v,i)=>v%4-moved[i]%4)).size!==1) return [];
      return [a.map((v,i)=>[v,dest[i]])];
    });
  }
  function splitHalves(R) {
     
     
    const w=4,h=4,rotation=R.rand(4);
    const cuts=['1111111122222222','1122112211221122','1112111212221222','1112112211221222'];
    const choices=R.shuffle(cuts.map(s=>turn(s,rotation))), pairs=R.pick(markedWays(choices[0]));
    const colours=R.shuffle([0,0,1,2,...list(4,()=>R.rand(3))]);
    if(!pairs) return;
    const marks=Array(16);
    pairs.forEach(([a,b],i)=>{marks[a]=marks[b]=colours[i];});
    if(choices.slice(1).some(s=>markedWays(s).some(m=>m.every(([a,b])=>marks[a]===marks[b])))) return;
    return {task:'marked',data:{w,h,cells:'1'.repeat(16),marks},choices};
  }
  function pieces(k,level,R) {
    const kind=k.id;
    if(kind==='fit'||kind==='match') return layers(kind,level,R);
    if(kind==='nets') return netsWithMarks(R);
    if(kind==='halves') return splitHalves(R);
    const base=draw(k,kind==='seams'?1:kind==='triangles'?1:2,R.rand(4294967296));
    const d=base.data,answer=base.choices[base.correct], choices=[answer,...base.choices.filter((_,i)=>i!==base.correct)];
    switch(kind) {
      case 'area': {
        const data=splitArea(base,R);
        if(data) return {task:'union',data,choices};
        return;
      }
      case 'triangles': {
        const cuts=R.shuffle(d.cuts);
        if(cuts.length<3) return;
        return {task:'lines',data:{w:d.w,h:d.h,loops:d.loops,a:cuts.slice(0,2),b:cuts.slice(2)},choices};
      }
      case 'hidden': {
        const parts=[[],[]];
        for(const v of d.net) {
          const mask=R.rand(16);
          parts[0].push((parseInt(v,16)&mask).toString(16));
          parts[1].push((parseInt(v,16)&~mask).toString(16));
        }
        const data={w:d.w,h:d.h,a:parts[0].join(''),b:parts[1].join('')};
        if([data.a,data.b].some(net=>k.accepts({...d,net},answer))) return;
        return {task:'lines',data,choices};
      }
      case 'repeat': {
        const r=R.pick([5,7]), row=pose(d.row,r);
        if(row===d.row || choices.some(v=>k.accepts({row},v))) return;
        return {task:'pattern',data:{row,r},choices};
      }
      case 'repair': {
        const perm=R.pick(['120','201']), map=v=>[...v].map(c=>perm[c]).join('');
        return {task:'repaint',data:{...d,perm},choices:choices.map(a=>({...a,t:map(a.t)}))};
      }
      case 'seams': {
        const r=R.pick(level===2?[1,3]:[5,7]);
        return {task:'align',data:{n:d.n,around:d.around,tone:d.tone,r},choices};
      }
      case 'stacks': {
         
        const cells=d.plan.flatMap((v,i)=>v>=2&&v<=4?[i]:[]);
        if(cells.length<4) return;
        const mask=R.shuffle(cells).slice(0,4);
        const plan=d.plan.map((v,i)=>mask.includes(i)?v-1:v);
        if(k.accepts({...d,plan},answer)) return;
        return {task:'build',data:{...d,plan,mask},choices};
      }
      case 'pile': {
        const top=d.h.map(row=>row.map(v=>v?R.between(0,v):0));
         
        const lost=top.flat().reduce(plus), total=answer-lost;
        if(lost<5 || total<6 || !top.flat().includes(2)) return;
        return {task:'remove',data:{...d,top},choices:[total,answer-top.flat().filter(Boolean).length,total+1,total-1]};
      }
      case 'roll': {
        const r=R.pick([1,3]), yaw=(l,v)=>r===1?[7-v,l]:[v,7-l];
        const [left,right]=yaw(d.left,d.right);
        const turns=list(4,i=>{
          const sides=[left,right,7-left,7-right];
          return list(6,j=>j+1).find(v=>k.accepts({...d,left:sides[i],right:sides[(i+1)%4]},v));
        });
        if(!unique(turns)) return;
        return {task:'yaw',data:{...d,left,right,r},choices:[answer,...turns.filter(n=>n!==answer)]};
      }
      case 'intruder': {
         
        const reflected=R.shuffle(list(4)).slice(0,2);
        return {task:'glass',data:{u:d.u},choices:choices.map((body,i)=>({body,mirror:reflected.includes(i)}))};
      }
    }
  }
   
   
   
  function otherPattern(rows,feature,candidate) {
    const [[a,b,c],[d,e,f],[u,v]]=field(rows,feature);
    if(predictions([[a,b,c],[d,e,f],[u,v]]).has(candidate)) return true;
    return [[a,d,u],[b,e,v]].some(([x,y,z])=>
      x!==y && (z===x && candidate===c || z===y && candidate===f) && c!==f);
  }
  function anotherPair(rows,v) {
    const [[a,b],[c,d],[e]]=rows;
    const tests=[
      (x,y)=>x+y,(x,y)=>x-y,(x,y)=>y-x,(x,y)=>x*y,
      (x,y)=>Math.abs(x-y),(x,y)=>x/y,(x,y)=>y/x
    ];
    return ['n','k'].every(key=>tests.some(op=>op(a[key],b[key])===op(c[key],d[key]) &&
      op(c[key],d[key])===op(e[key],v[key])));
  }
  function projected(rows,answer) {
    const image=(s,p)=>p.map(i=>s[i]).join(''), perms=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
    const example=[rows[0],rows[1],[rows[2][0],answer[0]]];
    return [0,1].every(j=>perms.some(perm=>[0,1].some(reverse=>example.every(([a,b])=>{
      const sample=a.map(x=>+x[j]^(reverse && j?1:0));
      return image(sample,perm)===b.map(v=>v[j]).join('');
    }))));
  }
  function completeShape(t,a) {
    const bare=s=>s.replace('2','1');
    const all=[...t,a], left=all.map(bare);
    const directions=left.slice(1).map((v,i)=>poses.find(r=>pose(left[i],r)===v));
    if (directions.some((r,i)=>r==null || r!==directions[i%2])) return false;
    const marks=all.map(v=>pose(v,poses.find(r=>pose(bare(v),r)===left[0])).indexOf('2'));
    return marks[0]!==marks[1] && marks[1]===marks[2] && marks[0]===marks[3] && marks[3]===marks[4] && marks[1]===marks[5];
  }
  function extraReading(k,d,task,a,choices) {
    switch(task) {
      case 'matrix': {
        const [u,v]=d.rows[2];
        if(k.id==='dominoes') return [0,1].some(i=>[...d.rows.slice(0,2),[u,v,a]].every(([x,y,z])=>
          z[i]===x[i]+y[1-i] && z[1-i]===Math.abs(x[1-i]-y[i])));
        if(k.id==='table') return [-1,1].some(s=>[...d.rows.slice(0,2),[u,v,a]].every(([[x],[y],[z]])=>z===x*y+s*(x+y)));
        if(k.id==='cards') return a[1]===d.rows[0][1][1] && [-1,1].some(s=>{
          const diffs=[...d.rows.slice(0,2),[u,v,a]].map(([x,y,z])=>z[0]-x[0]-s*y[0]);
          return new Set(diffs).size===1;
        });
        if(a[0]!==d.rows[0][1][0] || a[1]!==u[1]+v[1]) return false;
        return k.id==='grow'?a[2]===u[2]-v[2]:a[2]===d.rows[0][0][2] && a[3]===d.rows[0][1][3];
      }
      case 'partners': return anotherPair(d.rows,a);
      case 'beads': return projected(d.rows,a);
      case 'switches': return list(4).some(code=>d.clues.every(([i,j])=>route(d.path,i,code).at(-1)===j) &&
        d.ends[route(d.path,d.from,code).at(-1)]===a);
      case 'belts': return list(4).some(bits=>d.rows.every(([dir,links,end])=>direction(dir,links,bits)===end) &&
        [2,4].map(i=>direction(d.query[0],d.query[1].slice(0,i),bits)>0?'R':'L').join('')===a);
      case 'dial': {
        const gaps=[...d.times.slice(1),a].map((x,i)=>clockGap(d.times[i],x));
        return gaps.slice(2).every((x,i)=>x===gaps[i]+gaps[i+1]) || k.accepts(d,a);
      }
      case 'elapsed': return dial(a+d.seen)===dial(d.delta??d.first.seen+d.then);
      case 'opposite': return [0,1].some(i=>d.f.every((f,j)=>f[i]*f[i+2]+Math.abs(f[1-i]-f[3-i])===(d.m[j]??a)));
      case 'track': {
        const frames=[...d.frames,a], delta=(frames[1][0].at-frames[0][0].at+12)%12;
        return frames.slice(1).every(([x,y],i)=>y.at===frames[i][0].at &&
          (x.at-y.at+12)%12===(delta+(delta<6?i:-i)+12)%12 && x.open!==frames[i][0].open && y.open!==frames[i][1].open);
      }
      case 'double': {
        let v=d.s;
        for(const [x,y] of d.rows) {
          const flip=(x.way^y.way)&4, dir=flip?-1:1;
          v={...v,way:((y.way+dir*(v.way-x.way)+8)%4)+((flip^v.way)&4),swap:v.swap^x.swap^y.swap,dark:v.dark^x.dark^y.dark};
        }
        return equal(a,v);
      }
      case 'pairs': {
        const sum=d.lines.reduce((n,l)=>n+l.n,0)/2;
        return a===d.ask.reduce((n,[s,f])=>n+s*(sum-d.lines.find(l=>l.t.every(([,id])=>id!==f)).n),0);
      }
      case 'lever': {
        const torque=bar=>bar.reduce((v,[x,y])=>v+x*(y??a),0);
        return torque(d.above)*2===torque(d.stand);
      }
      case 'order': {
        const [x,y,s]=d.scales.find(([, ,v])=>v);
        const mid=(s===1?x:y)[0], light=(s===1?y:x)[0];
        return a!==mid && a!==light && d.scales.filter(([x,y,v])=>v===0).every(([x,y])=>(x+y).split(a).length===2);
      }
      case 'mosaic': {
        const fill=pose(d.fill,d.r), shape=pose(d.outlines,d.first);
        return [...a].every((v,i)=>+v===+fill[i]+ +shape[i]);
      }
      case 'cutout': {
        const mask=combine(d.a,pose(d.b,d.r),d.cancel);
        return k.accepts({hole:normalized([...mask].flatMap((v,i)=>+v?[[i%4,i>>2]]:[]))},a);
      }
      case 'union': {
        const figure=d.a.map((row,i)=>[...row].map((x,j)=>{
          const y=d.b[i][j];return x==='0'?y:y==='0'||x===y?x:'1';
        }).join(''));
        return k.accepts({figure},a);
      }
      case 'lines': return k.accepts(k.id==='hidden'?{...d,net:[...d.a].map((x,i)=>(parseInt(x,16)|parseInt(d.b[i],16)).toString(16)).join('')}:{...d,cuts:[...d.a,...d.b]},a);
      case 'pattern': return k.accepts({row:pose(d.row,d.r)},a);
      case 'align': return k.accepts(d,a);
      case 'repaint': return k.accepts(d,{...a,t:[...a.t].map(v=>d.perm.indexOf(v)).join('')});
      case 'build': return k.accepts({...d,plan:d.plan.map((n,i)=>n+Number(d.mask.includes(i)))},a);
      case 'remove': return k.accepts(d,a+d.top.flat().reduce(plus));
      case 'glass': return k.among(d,choices.map(v=>v.body)).some(i=>equal(choices[i],a));
      case 'yaw': {
        const [left,right]=d.r===1?[d.right,7-d.left]:[7-d.right,d.left];
        return k.accepts({...d,left,right},a);
      }
      case 'nets': return [[0,2],[1,3],[4,5]].every(([x,y])=>d.pairs.some(pair=>pair.includes(a[x]) && pair.includes(a[y])));
      case 'marked': return markedWays(a).some(m=>m.every(([x,y])=>d.marks[x]===d.marks[y]));
    }
    throw Error('Unknown rule '+task);
  }
  function advanced(k,level,seed) {
    const kind=k.id, rand=random(Math.imul(seed^seed>>>16,2246822519)>>>0);
    const R={rand,list,shuffle:a=>shuffle(a,rand),pick:a=>a[rand(a.length)],between:(a,b)=>a+rand(b-a+1),coin:()=>rand(2)===1};
    for (let i=0;i<1200;i++) {
      let q;
      switch(kind) {
        case 'rules': case 'grow': case 'cards': case 'dominoes': case 'wheel': case 'table':
          q=matrices(kind,R); break;
        case 'clocks': q=clockSeries(R); break;
        case 'cycles': q=track(R); break;
        case 'stamp': case 'weave': case 'family': q=linked(kind,R); break;
        case 'gears': q=transmission(level,R); break;
        case 'rails': case 'crossings': q=routes(kind,level,R); break;
        case 'mirrorclock': q=timeShift(k,level,R); break;
        case 'seesaw': case 'rank': case 'sums': q=balances(kind,R); break;
        default: q=pieces(k,level,R);
      }
      if (!q || q.choices.length!==4 || !unique(q.choices)) continue;
      const valid=q.choices.filter(a=>extraReading(k,q.data,q.task,a,q.choices));
      if(valid.length!==1 || valid[0]!==q.choices[0]) continue;
      if(kind==='wheel' && q.choices.slice(1).some(a=>k.accepts(q.data,a))) continue;  
      const choices=R.shuffle(q.choices);
      return {kind,level,task:q.task,data:q.data,choices,correct:choices.indexOf(q.choices[0])};
    }
    throw Error('No unique puzzle: '+[kind,level,seed]);
  }
   
  function generate(kind,level,seed) {
    for (let more=0;;more++) {
      try { return question(kind,level,seed+more>>>0); }
      catch (e) { if (more===5) throw e; }
    }
  }
  function question(kind,level,seed) {
    if (extra[kind]) {
      const k=extra[kind];
      return k.originalLevels.includes(level) ? draw(k,level,seed) : advanced(k,level,seed);
    }
     
    let mixed=Math.imul(seed^seed>>>15,739982445)+Math.imul(kinds.indexOf(kind)*4+level+1,695872825);
    mixed=Math.imul(mixed^mixed>>>12,695872825);
    const rand=random((mixed^mixed>>>15)>>>0), mix=a=>shuffle(a,rand), pick=a=>a[rand(a.length)];
    const tools={rand,mix,pick,ways:[rand(2)*2-1,rand(2)*2-1]};
    for (let attempt=0;attempt<400;attempt++) {
       
      const p={kind,level,tiles:[]};
      const next=level===3 && kind!=='numbers' || level===2 && ['odd','mirror','turn'].includes(kind);
      const all=next ? spatial(p,level,tools) : make[kind](p,level,tools);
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
  return {kinds,offers,extra,add,generate,accepts,unfold,flip,turn,pose,undo,reflect,paperSteps};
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
  const card=(p,a)=>p.task ? svg(100,100,answerArt(p,a)) : extra[p.kind] ? svg(100,100,extra[p.kind].card(p.data,a,A)) : svg(100,100,picture(p,a,p.kind==='odd'));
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
   
   
  const rotated=(v,body)=>`<g transform="rotate(${90*v} 50 50)">${body}</g>`;
  const posed=(v,body)=>rotated(v%4,v>=4?`<g transform="translate(100 0) scale(-1 1)">${body}</g>`:body);
  const move=v=>v<4?bend(v):rotated(v%4/2,sign('⇆',50,50,1.42));
  const axis=v=>rotated(v%4/2,'<path d="M50 -16V116" stroke="'+gold+'" stroke-width="2.8" stroke-dasharray="5 4"/>');
  const hour=m=>(Math.floor(m/60)||12)+':'+String(m%60).padStart(2,'0');
  const span=m=>(m<0?'−':'+')+Math.floor(Math.abs(m)/60)+':'+String(Math.abs(m)%60).padStart(2,'0');

  const inside=(picture,x,y,w,h)=>{
    const [,u,v,body]=picture.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"[^>]*>([\s\S]*)<\/svg>$/);
    const k=Math.min(w/u,h/v);
    return at(x+(w-u*k)/2,y+(h-v*k)/2,k,body);
  };
  const chain=(items,ops=[],gap=46)=>svg(items.length*(100+gap)-gap,100,items.map((v,i)=>{
    const x=i*(100+gap), op=ops[i]??'→';
    return at(x,0,1,v)+(i===items.length-1?'':typeof op==='number'?at(x+100,50-gap/2,gap/100,move(op)):sign(op,x+100+gap/2));
  }).join(''));
  const arrayArt=(rows,draw,step=108,height=108)=>svg(step*Math.max(...rows.map(r=>r.length))-step+100,height*(rows.length-1)+100,
    rows.map((r,y)=>r.map((v,x)=>at(x*step,y*height,1,v==null?blank:draw(v,x,y))).join('')).join(''));
  const smallGrid=(a,w,h=w)=>range(w*h,i=>{
    const u=94/Math.max(w,h),x=50+(i%w-w/2)*u,y=50+((i/w|0)-h/2)*u;
    return box(x,y,u,u,paper,0)+(a[i]?text(a[i],x+u/2,y+u*.77,u*.75):'');
  });
  const marked=(d,body)=>body+d.marks.map((v,i)=>!v?'':dot(18.5+21*(i%4),18.5+21*(i>>2),6,v===1?teal:red)
    +(v===2?dot(18.5+21*(i%4),18.5+21*(i>>2),2.8,paper):'')).join('');
  const markedNet=(d,values)=>{
    const [w,h]=[0,1].map(i=>Math.max(...d.net.map(p=>p[i]))+1),u=98/Math.max(w,h);
    return d.net.map(([x,y],i)=>at(50+(x-w/2)*u,50+(y-h/2)*u,u/100,values[i]==null?box(2,2,96,96,paper,1,'#cabb9e'):face(values[i],paper))).join('');
  };
  function answerArt(p,a) {
    const d=p.data, k=extra[p.kind], raw=v=>k.card(d,v,A);
    switch(p.task) {
      case 'diagonal': return stamp(a,'odd')+axis(p.axis);
      case 'matrix': return k.card(d,p.kind==='table'?a[0]:a,A);
      case 'mosaic': return k.card({four:[a]},0,A);
      case 'align': return posed(d.r,raw(a));
      case 'nets': return markedNet(d,a);
      case 'marked': return marked(d,raw(a));
      case 'glass': return at(6,0,.88,posed(a.mirror?4:0,raw(a.body)))+
        (a.mirror?sign('⇆',50,89,.54):sign('→',50,89,.59));
      default: return k?raw(a):picture(p,a,p.kind==='odd');
    }
  }
  function cornerFold(p,punched=false) {
    const slash=p.axis===5, n=p.n, u=96/n, side=p.folds[0][2]==='x'?p.folds[0][0]/2:p.folds[0][1]/2;
    const hi=2+side*u, mid=(2+hi)/2;
    const crease=line(slash?`M2 ${hi}L${hi} 2`:`M2 2L${hi} ${hi}`,red)
      .replace('stroke-width="4"','stroke-dasharray="4 3" stroke-width="2.6"');
    const flap=`<path d="M${hi} ${slash?hi:2}H2L${hi} ${slash?2:hi}Z" fill="#e6dfcf"/>`;
    const inked=sheet({...p,view:0},punched?p.holes:[],2)+(punched?flap:'')+crease+
      (punched?'':`<g transform="translate(${mid} ${mid}) rotate(${slash?45:-45})">`+line('M16 0H-16M-7 -8L-16 0L-7 8',teal)+'</g>');
    return `<g transform="translate(${p.view&1?100:0} ${p.view&2?100:0}) scale(${p.view&1?-1:1} ${p.view&2?-1:1})">${inked}</g>`;
  }
  function spatialClue(p) {
    const t=p.tiles;
    if(p.task==='diagonal') return p.swap?svg(170,48,at(10,0,.48,stamp('1','odd'))+sign('↔',85,24)+at(112,0,.48,stamp('2','odd'))):'';
    if(p.task==='crease') return chain([sheet(p,[],0,0,true),sheet(p,[],1,1,true),cornerFold(p),cornerFold(p,true)],[],33);
    const parts=[cell(p,t[0]),blank];
    if(p.task==='before') parts.reverse();
    return svg(230+80*p.ops.length,100,parts[0]+p.ops.map((v,i)=>at(115+80*i,10,.8,move(v))).join('')+at(130+80*p.ops.length,0,1,parts[1]));
  }
  function spatialSteps(p,L) {
    const t=p.tiles, a=p.choices[p.correct];
    switch(p.task) {
      case 'stencil': return chain([cell(p,t[6]),cell(p,L.pose(t[6],p.ops[0])),cell(p,t[7]),found(picture(p,a))],[p.ops[0],'+','=']);
      case 'diagonal': {
        const match=L.reflect(a,p.axis,p.swap), bad=i=>a[i]!==match[i];
        return chain([a,match].map(s=>stamp(s,'odd',false,bad)+axis(p.axis)),['≠']);
      }
      case 'alternate': return chain([...t,a].map(v=>cell(p,v)),[...p.ops,...p.ops,p.ops[0]]);
      case 'after': case 'before': {
        const ops=p.task==='before'?L.undo(p.ops):p.ops, path=[t[0]];
        for(const v of ops) path.push(L.pose(path.at(-1),v));
        return chain(path.map(v=>cell(p,v)),ops);
      }
      case 'crease': {
        const steps=L.paperSteps(p);
        return chain([cornerFold(p,true),...steps.slice(1).map((holes,i)=>sheet(p,holes,2-i,-1,false,steps[i]))]);
      }
      case 'corner': {
        const k=a.findIndex(v=>t.indexOf(v)>3), rim=a.map((_,i)=>a[(i+k)%3]);
        return chain([face(rim[0],paper),face(rim[1],paper),face(rim[2],paper),cube(a)],['→','→','=']);
      }
    }
  }

  function switches(p,bits) {
    const {path,from,ends,clues}=p.data, n=ends.length, across=p.kind==='crossings';
    const u=across?30:19, v=across?37:48, width=path.length*u+82, height=v*n+10;
    const xy=(x,y)=>across?[x,y]:[y,x], pt=(i,j)=>xy(35+u*i,v*(j+.5)+5);
    let atLane=from, art='', accent='';
    const join=(a,b,c=ink,w=3)=>`<path d="M${a.join(' ')}L${b.join(' ')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
    for(let i=0;i<path.length;i++){
      const [x,g]=path[i], known=bits!=null||g<0, pass=g<0 || (bits>>g&1);
      const start=j=>pt(i,j),end=j=>pt(i+1,j);
      for(let j=0;j<n;j++) {
        const y=pass && (j===x||j===x+1)?2*x+1-j:j;
        const body=across?join(start(j),end(y)):join(start(j),end(j));
        if(across && x+1===j && pass) art+=join(start(j),end(y),paper,8);
        art+=body;
        if(bits!=null && j===atLane) accent+=across?join(start(j),end(y),red,4):
          join(start(j),pt(i+.5,j),red,4)+join(pt(i+.5,j),pt(i+.5,y),red,4)+join(pt(i+.5,y),end(y),red,4);
      }
      if(!across && pass) art+=join(pt(i+.5,x),pt(i+.5,x+1));
      if(!known) {
        const [cx,cy]=pt(i+.5,x+.5);
        art+=box(cx-12,cy-12,24,24,'#f8eaca',3,gold)+text('xy'[g],cx,cy+6,21,red);
      }
      if(pass && (atLane===x||atLane===x+1)) atLane=2*x+1-atLane;
    }
    const label=(x,y,s)=>text(s,x,y+7,20,teal);
    for(let j=0;j<n;j++){
      const i=clues.findIndex(([a])=>a===j),h=clues.findIndex(([,b])=>b===j);
      if (i>=0) art+=label(...xy(20,v*(j+.5)+5),i+1);
      if (h>=0) art+=label(...xy(width-38,v*(j+.5)+5),h+1);
      const [x,y]=xy(width-16,v*(j+.5)+5);
      art+=at(x-13,y-13,.26,answerArt(p,ends[j]));
    }
    return svg(...xy(width,height),art+accent+dot(...pt(0,from),7,red));
  }
  function belts(d,bits) {
    const rows=[...d.rows,d.query];
    return svg(354,rows.length*65,rows.map(([start,links,end],i)=>{
      const wheel=(x,dir,letter='')=>at(x,0,.62,box(4,4,92,92,paper,46,ink)+(dir?arrow(dir===1?1:3):'')+text(letter,50,62,34,teal));
      let dir=start;
      return at(0,65*i,1,wheel(0,start)+links.map((g,j)=>{
        const x=31+j*73, cross=g===-1 || g>=0 && (bits>>g&1);
        if(cross) dir=-dir;
        const label=i===rows.length-1?(['','A','','B'][j]):'';
        return (g>=0 && bits==null?box(x+18,18,37,26,'#f8eaca',4,gold)+text('xy'[g],x+36,38,24,red)
          :line(`M${x+17} 18l39 ${cross?26:0}M${x+17} 44l39 ${cross?-26:0}`,ink))+
          wheel(x+42,bits!=null?dir:j===links.length-1?end:0,label);
      }).join(''));
    }).join(''));
  }
   
   
  function connections(p,bits) {
    const {kind,data:d}=p, gears=kind==='gears',rails=kind==='rails';
    const count=p.level===3?2:1;
    const marks=range(count,i=>{
      const y=82+(i-(count-1)/2)*70, pass=bits>>i&1;
      const shape=rails?'M5 -25V25M65 -25V25'+(pass?'M5 0H65':''):
        pass?'M0 -19L70 19M0 19L70 -19':'M0 -19H70M0 19H70';
      return text('xy'[i],23,y+12,44,red)+text('=',72,y+12,38)+at(101,y,1,line(shape,teal));
    });
    const trace=gears?belts({...d,rows:[]},bits):switches(p,bits);
    return svg(gears?730:490,164,marks+inside(trace,192,1,gears?530:294,162))
      .replace('<svg ','<svg style="max-height:112px" ');
  }
  function stage(p,worked) {
    const {task,kind,data:d}=p, a=worked?p.choices[p.correct]:null, k=extra[kind];
    const show=v=>answerArt(p,v), tile=v=>A.tile(show(v)), native=(data=d)=>k.clue(data,A);
    const inner=(pic,x=0,y=0,w=100,h=100)=>inside(pic,x,y,w,h);

    const pairs=(rows,draw=tile)=>svg(270,rows.length*108-8,rows.map(([x,y],i)=>at(0,i*108,1,
      draw(x)+sign('→',135)+at(170,0,1,y==null?blank:draw(y)))).join(''));

    const stripNumbers=(s,b)=>svg(430,86,text(s,215,31,26)+text(b,215,74,30,teal));
    switch(task) {
      case 'matrix': {
        const rows=d.rows.map(r=>r.slice());rows[2].push(a);
        if (!worked && kind==='dominoes') return native({tiles:rows.flat()});
        if (!worked && kind==='cards') return native({cards:rows.flat()});
        if (!worked) return arrayArt(rows,tile,116);
        const [u,v]=rows[2], [x,y]=u,[z,w]=v;
        const withMath=(op1,op2)=>svg(460,112,inside(chain([tile(u),tile(v),found(show(a))],['+','=']),0,0,188,112)
          +text(op1,326,44,25)+text(op2,326,86,25,teal));
        if(kind==='cards') {
          const [i,j]=d.rows[0], sign=rows.every(([a,b,c])=>a[0]+b[0]-c[0]===i[0]+j[0]-d.rows[0][2][0])?1:-1;
          const offset=a[0]-x-sign*z;
          return svg(480,104,inner(chain(rows[2].map(tile)),0,0,234,104)+
            text(x+(sign===1?' + ':' − ')+z+(offset>0?' + ':' − ')+Math.abs(offset)+' = '+a[0],355,65,28,teal));
        }
        if(kind==='table') return stripNumbers(x+' × '+z+' = '+x*z+'     '+x+' + '+z+' = '+(x+z),
          x*z+(a[0]>x*z?' + ':' − ')+(x+z)+' = '+a[0]);
        if(kind==='dominoes') {
          const eq=(x,y,n)=>x+y===n?x+' + '+y+' = '+n:Math.max(x,y)+' − '+Math.min(x,y)+' = '+n;
          return withMath(eq(x,w,a[0]),eq(y,z,a[1]));
        }
        if(kind==='grow') return withMath(y+' + '+w+' = '+a[1],u[2]+' − '+v[2]+' = '+a[2]);
        return svg(425,106,inner(chain(rows[2].map(tile)),0,0,218,106)+text(y+' + '+w+' = '+a[1],322,65,32,teal));
      }
      case 'opposite': {
        if(!worked) return native();
        const [x,y,z,w]=d.f[2], [u,v,s,t]=x*z+Math.abs(y-w)===a?[x,z,y,w]:[y,w,x,z];
        return stripNumbers(u+' × '+v+' = '+u*v+'     '+Math.max(s,t)+' − '+Math.min(s,t)+' = '+Math.abs(s-t),u*v+' + '+Math.abs(s-t)+' = '+a);
      }
      case 'partners': case 'beads': {
        const rows=[...d.rows.slice(0,2),[d.rows[2][0],a]];
        if(!worked) return pairs(rows,v=>tile(kind==='weave'?[v]:v));
        if(kind==='family') {
          const b=d.rows[2][0];
          return svg(462,100,inside(chain([tile(b),tile(a)]),0,0,235,100)+
            text(b.n+' + '+a.n+' = '+(b.n+a.n),352,38,25)+text(b.k+(a.k>b.k?' + ':' − ')+Math.abs(b.k-a.k)+' = '+a.k,352,80,25,teal));
        }
        const from=d.rows[2][0];
        return chain([tile([from]),tile([a[0].map((v,i)=>v[0]+from[i][1])]),tile(a)]);
      }
      case 'double': {
        const [x,y]=d.rows;
        if(!worked) return svg(435,320,[x,y,[d.s,null]].map(([u,v],i)=>at(0,i*110,1,
          text(['1','2','1 + 2'][i],58,61,34,teal)+at(130,0,1,tile(u))+sign('→',268)+at(320,0,1,v?tile(v):blank))).join(''));
        const r=x[0].way,g=x[1].way,flip=x[0].swap!==x[1].swap, op=((g+(flip?r:-r)+8)%4)+(flip?4:0);
        const mid={...d.s,way:(op+(flip?-d.s.way:d.s.way)+8)%4+((op^d.s.way)&4),swap:d.s.swap^+flip,dark:d.s.dark^+!flip};
        return chain([tile(d.s),tile(mid),tile(a)]);
      }
      case 'track': {
        if(!worked) return native({n:d.n,marks:d.frames[0].map((m,i)=>({
          form:m.form,at:d.frames.map(v=>v[i].at),open:d.frames.map(v=>v[i].open)
        }))});
        const frames=[...d.frames,a], dx=(d.frames[1][0].at-d.frames[0][0].at+12)%12,signum=dx>6?-1:1;
        return svg(555,110,frames.slice(2).map((v,i)=>at(150*i,5,1,tile(v))+(i<3?text((signum<0?'−':'+')+(Math.min(dx,12-dx)+2+i),150*i+125,66,26,red):'')).join(''));
      }
      case 'dial': {
        if(!worked) return native();
        const gaps=d.times.slice(1).map((v,i)=>(v-d.times[i]+1080)%720-360), sum=gaps[2]+gaps[3];
        return stripNumbers(gaps[2]+' + ('+gaps[3]+') = '+sum,hour(d.times[4])+' '+span(sum)+' = '+hour(a));
      }
      case 'belts': {
        const bits=worked?[0,1,2,3].find(b=>d.rows.every(([dir,links,end])=>links.reduce((v,j)=>j===-1||j>=0&&(b>>j&1)?-v:v,dir)===end)):null;
        return worked?connections(p,bits):belts(d,null);
      }
      case 'switches': {
        const bits=worked?[0,1,2,3].find(b=>d.clues.every(([i,j])=>d.path.reduce((x,[l,g])=>
          (g<0 || b>>g&1) && (x===l||x===l+1)?2*l+1-x:x,i)===j)):null;
        return worked?connections(p,bits):switches(p,null);
      }
      case 'elapsed': {
        const delta=d.delta??((d.then+d.first.seen+1080)%720-360);
        const panel=(v,to)=>inside(native(v),0,0,190,126)+sign('→',196,63)+text(to,274,74,32);
        if(worked) return stripNumbers('12:00 − '+hour(d.seen)+' = '+hour((720-d.seen)%720),hour((720-d.seen)%720)+' '+span(delta)+' = '+hour(a));
        return d.first?svg(340,258,panel(d.first,hour(d.then))+at(0,132,1,panel(d,'?'))):
          svg(410,205,inner(native(),0,0,285,205)+text(span(delta),337,113,35));
      }
      case 'lever': {
        if(!worked) return native();
        const [u,v]=[d.above,d.stand].map(s=>s.reduce((x,[i,w])=>x+i*w,0));
        return stripNumbers('2 × '+u+' = '+2*u,2*u+' − '+v+' = '+a);
      }
      case 'order': {
        if(!worked) return native({scales:d.scales.map(([l,r,v])=>[l,r,-v])});
        const low=d.scales.find(s=>s[2]), [x,y]=low[2]===1?low:[low[1],low[0]];
        const first=x[0], last=y[0], mid=p.choices.find(v=>![first,last,a].includes(v));
        return chain([last,mid,first,a].map(tile),['&lt;','&lt;','&lt;']);
      }
      case 'pairs': {
        if(!worked) return native();
        const total=d.lines.reduce((t,line)=>t+line.n,0)/2, vals=d.ask.map(([s,x])=>s*(total-d.lines.find(l=>l.t.every(([,id])=>id!==x)).n));
        return stripNumbers('('+d.lines.map(l=>l.n).join(' + ')+') ÷ 2 = '+total,vals.join(' + ').replace('+ -','− ')+' = '+a);
      }
      case 'mosaic': case 'cutout': {
        const mosaic=task==='mosaic', draw=v=>mosaic?show(v):A.tile(stamp(v,'mirror'));
        const op=mosaic?'+':d.cancel?'⊕':'+';
        const items=[draw(d.outlines||d.a),draw(d.fill||d.b)];
        if(worked) return chain([posed(d.first||0,items[0]),posed(d.r,items[1]),found(show(a))],[op,'=']);
        const square=box(31,31,38,38,teal,3,teal);
        const example=mosaic ? square+sign('+',101)+dot(150,50,17,paper)+
          '<circle cx="150" cy="50" r="15" fill="none" stroke="'+red+'" stroke-width="8"/>'+
          sign('=',200)+at(200,0,1,square+box(38,38,24,24,paper,0,paper))
          :square+sign('⊕',101)+at(100,0,1,square)+sign('=',200)+at(200,0,1,box(31,31,38,38,paper,3,gold));
        return svg(388,166,(mosaic||d.cancel?at(237,105,.51,example):'')+items[0]+(d.first?at(21,103,.57,move(d.first)):'')+sign(op,119)+at(138,0,1,items[1])+at(159,103,.57,move(d.r))+sign('=',262)+at(284,0,1,blank));
      }
      case 'lines': case 'union': {
        const pic=v=>task==='union'?show(v):native(kind==='hidden'?{...d,net:v}:{...d,cuts:v});
        if(worked) {
          if(task==='union') {
            const full=d.a.map((s,i)=>[...s].map((v,j)=>!+v?d.b[i][j]:+d.b[i][j]&&d.b[i][j]!==v?'1':v).join(''));
            return chain([show(full),show(a)],['=']);
          }
          if(kind==='hidden') return k.solution({...d,net:[...d.a].map((c,i)=>(parseInt(c,16)|parseInt(d.b[i],16)).toString(16)).join('')},a,A);
          return svg(300,100,inner(native({...d,cuts:[...d.a,...d.b]}),0,0,190,100)+sign('=',213)+text(a,265,68,46));
        }
        if(task==='union') return chain([show(d.a),show(d.b)],['+']);
        return svg(424,144,inner(pic(d.a),0,0,194,144)+sign('+',212,72)+inner(pic(d.b),230,0,194,144));
      }
      case 'pattern': case 'align': case 'yaw': {
        if(task==='pattern') return worked?chain([tile(d.row),posed(d.r,tile(d.row)),tile(a)],[d.r,'=']):chain([tile(d.row),blank],[d.r]);
        if(task==='align') {
          const ops=d.r>=4?[4,d.r-4]:[4-d.r];
          if(worked) return chain([show(a),...ops.length===2?[posed(4,show(a))]:[],k.card(d,a,A)],ops);
          return svg(438,236,inner(native(),0,0,300,236)+(ops.length===2?
            at(326,0,.9,move(4))+rotatedAt(371,117)+at(326,146,.9,move(ops[1])):
            at(317,68,1,move(ops[0]))));
        }
        if(!worked) return svg(480,224,at(2,56,.9,bend(d.r))+sign('→',112,102)+inner(native(),136,0,340,224));
        const [left,right]=d.r===1?[d.right,7-d.left]:[7-d.right,d.left];
        return k.solution({...d,left,right},a,A);
      }
      case 'marked': return worked?chain([marked(d,A.tile(smallGrid([],4))),show(a)]):svg(100,100,marked(d,smallGrid([],4)));
      case 'nets': {
        if(worked) return chain(d.pairs.map(pair=>markedNet(d,a.map(id=>pair.includes(id)?id:null))),['+','+']);
        return svg(808,100,d.pairs.map(([x,y],i)=>at(280*i,0,1,face(x,paper)+sign('↔',125)+at(148,0,1,face(y,paper)))).join(''));
      }
      case 'glass': return worked?chain([show(a),k.card(d,a.body,A),k.card(d,p.choices.find(v=>v!==a).body,A)],[a.mirror?'⇆':'→','≠']):
        chain([figure('1000100011200000',teal),posed(4,figure('1000100011200000',teal))],[4],82);
      case 'repaint': {
        const chip=t=>k.card(d,{c:[[0,0],[1,0],[2,0]],t},A);
        if(worked) return chain([k.card(d,{...a,t:[...a.t].map(v=>d.perm.indexOf(v)).join('')},A),show(a)]);
        return svg(536,214,inner(native(),0,0,380,214)+at(405,0,1,chip('012'))+at(405,115,1,chip(d.perm))+rotatedAt(455,107));
      }
      case 'build': case 'remove': {
        const plus=task==='build', cells=plus?d.plan.map((_,i)=>+d.mask.includes(i)):d.top.flat(),w=plus?4:d.h[0].length;
        if(worked) {
          if(plus) return k.solution({...d,plan:d.plan.map((v,i)=>v+cells[i])},a,A);
          const lost=cells.reduce((x,y)=>x+y);
          return k.solution(d,a+lost,A)+'<div>'+(a+lost)+' − '+lost+' = <b>'+a+'</b></div>';
        }
        return svg(485,206,inner(native(),0,0,300,206)+sign(plus?'+':'−',322,103)+at(354,42,1.22,smallGrid(cells,w,cells.length/w)));
      }
    }
  }
  const rotatedAt=(x,y)=>at(x,y,1,'<g transform="rotate(90)">'+sign('→',0,0)+'</g>');
   
  function clue(p,answered) {
    if(p.task && p.data) return stage(p,false);
    if(['diagonal','before','after','crease'].includes(p.task)) return spatialClue(p);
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
    if(p.task && p.data) return stage(p,true);
    if(p.task && p.task!=='gaps') return spatialSteps(p,engine);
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
 
const logicCaptions=Object.fromEntries(`ar|أي إجابة تناسب اللغز؟|ماذا كان في البداية؟|ابدأ من النهاية وارجع خطوة خطوة.|طبّق القاعدة نفسها في كل صف.|اجمع الفرقين الأخيرين.|ضع صورة فوق الأخرى.|يجب أن تتطابق العلامات أيضًا.|الحرف نفسه يدل على الوصلة نفسها.|اتبع الأسهم بالترتيب.
az|Hansı cavab uyğundur?|Əvvəldə nə var idi?|Sondan əvvələ doğru get.|Hər sətirdə eyni qaydanı tətbiq et.|Son iki fərqi topla.|Şəkilləri üst-üstə qoy.|İşarələr də üst-üstə düşməlidir.|Eyni hərf eyni əlaqəni göstərir.|Oxları ardıcıllıqla izlə.
bg|Кой отговор е верен?|Какво имаше в началото?|Започни от края.|За всеки ред важи едно и също правило.|Събери последните две разлики.|Наложи едната картинка върху другата.|Знаците също трябва да съвпадат.|Една и съща буква означава една и съща връзка.|Следвай стрелките поред.
bn|কোন উত্তরটি মেলে?|শুরুতে কী ছিল?|শেষ থেকে উল্টো দিকে এগোন।|প্রতি সারিতে একই নিয়ম মেনে চলুন।|শেষ দুটো ফারাক যোগ করুন।|একটি ছবির ওপর অন্যটি রাখুন।|চিহ্নগুলোও মিলতে হবে।|একই অক্ষর মানে একই সংযোগ।|তীরচিহ্নগুলো একে একে অনুসরণ করুন।
ca|Quina resposta hi encaixa?|Què hi havia al principi?|Comença pel final.|Fes servir la mateixa regla a cada fila.|Suma els dos últims salts.|Posa una imatge damunt de l’altra.|Les marques també han de coincidir.|La mateixa lletra indica la mateixa connexió.|Segueix les fletxes per ordre.
cs|Která odpověď se hodí?|Co bylo na začátku?|Postupuj od konce.|V každém řádku platí stejné pravidlo.|Sečti poslední dva rozdíly.|Polož obrázky na sebe.|I značky se musí překrývat.|Stejné písmeno znamená stejné spojení.|Postupuj po šipkách v daném pořadí.
da|Hvilket svar passer?|Hvad kom først?|Start bagfra.|Brug samme regel i hver række.|Læg de to sidste forskelle sammen.|Læg billederne oven på hinanden.|Mærkerne skal også passe sammen.|Samme bogstav betyder samme forbindelse.|Følg pilene i rækkefølge.
de|Welche Antwort passt?|Was stand am Anfang?|Geh Schritt für Schritt zurück.|Für jede Zeile gilt dieselbe Regel.|Addiere die letzten beiden Differenzen.|Leg die Bilder übereinander.|Auch die Markierungen müssen passen.|Gleiche Buchstaben stehen für die gleiche Verbindung.|Folge den Pfeilen der Reihe nach.
el|Ποια απάντηση ταιριάζει;|Τι υπήρχε στην αρχή;|Ξεκίνα από το τέλος.|Εφάρμοσε τον ίδιο κανόνα σε κάθε σειρά.|Πρόσθεσε τις δύο τελευταίες διαφορές.|Βάλε τη μία εικόνα πάνω στην άλλη.|Πρέπει να ταιριάζουν και τα σημάδια.|Το ίδιο γράμμα δείχνει την ίδια σύνδεση.|Ακολούθησε τα βέλη με τη σειρά.
en|Which answer fits?|What came first?|Work backwards.|Use the same rule in each row.|Add the last two gaps.|Lay one picture over the other.|Match the marks too.|The same letter means the same link.|Follow the arrows in order.
es|¿Qué respuesta encaja?|¿Qué había al principio?|Hay que empezar por el final.|La regla es la misma en cada fila.|Se suman las dos últimas diferencias.|Se pone una imagen sobre la otra.|Las marcas también deben coincidir.|La misma letra indica la misma conexión.|Se siguen las flechas en orden.
et|Milline vastus sobib?|Mis oli alguses?|Alusta lõpust.|Igas reas kehtib sama reegel.|Liida kaks viimast vahet.|Pane pildid üksteise peale.|Ka märgid peavad kattuma.|Sama täht tähistab sama ühendust.|Järgi nooli järjekorras.
fa|کدام پاسخ درست است؟|در ابتدا چه بود؟|از آخر به اول برگردید.|در هر ردیف همان قاعده را به کار ببرید.|دو اختلاف آخر را با هم جمع کنید.|دو تصویر را روی هم بگذارید.|نشانه‌ها هم باید روی هم بیفتند.|حرف یکسان یعنی اتصال یکسان.|پیکان‌ها را به ترتیب دنبال کنید.
fi|Mikä vastaus sopii?|Mikä oli alussa?|Aloita lopusta ja etene taaksepäin.|Käytä joka rivillä samaa sääntöä.|Laske kaksi viimeistä erotusta yhteen.|Aseta kuvat päällekkäin.|Myös merkkien pitää osua kohdakkain.|Sama kirjain tarkoittaa samaa yhteyttä.|Seuraa nuolia järjestyksessä.
fil|Aling sagot ang tama?|Ano ang nasa simula?|Magsimula sa dulo at bumalik sa umpisa.|Gamitin ang parehong tuntunin sa bawat hanay.|Pagdagdagin ang huling dalawang pagitan.|Pagpatungin ang dalawang larawan.|Dapat magtapat din ang mga marka.|Kapag pareho ang titik, pareho ang dugtungan.|Sundan ang mga palaso nang sunod-sunod.
fr|Quelle réponse convient ?|Qu’y avait-il au départ ?|Partez de la fin.|Appliquez la même règle à chaque ligne.|Additionnez les deux derniers écarts.|Superposez les deux images.|Les marques aussi doivent coïncider.|Une même lettre indique le même lien.|Suivez les flèches dans l’ordre.
he|איזו תשובה מתאימה?|מה היה בהתחלה?|מתחילים מהסוף וחוזרים אחורה.|בכל שורה משתמשים באותו כלל.|מחברים את שני ההפרשים האחרונים.|מניחים תמונה אחת על השנייה.|גם הסימנים צריכים להתאים.|אות זהה מציינת חיבור זהה.|עוקבים אחרי החצים לפי הסדר.
hi|कौन-सा जवाब सही है?|शुरू में क्या था?|आखिरी कदम से उलटे क्रम में चलें।|हर पंक्ति में एक ही नियम लगाएँ।|आखिरी दो अंतर जोड़ें।|एक चित्र के ऊपर दूसरा रखें।|निशान भी मिलने चाहिए।|एक ही अक्षर का मतलब एक ही जोड़ है।|तीरों के क्रम में आगे बढ़ें।
hr|Koji je odgovor točan?|Što je bilo na početku?|Kreni od kraja.|U svakom redu vrijedi isto pravilo.|Zbroji posljednje dvije razlike.|Stavi jednu sliku preko druge.|I oznake se moraju poklapati.|Isto slovo označava istu vezu.|Prati strelice redom.
hu|Melyik válasz illik ide?|Mi volt az elején?|Indulj el a végétől visszafelé.|Minden sorban ugyanaz a szabály.|Add össze az utolsó két különbséget.|Tedd egymásra a két képet.|A jeleknek is fedniük kell egymást.|Azonos betű azonos kapcsolatot jelöl.|Kövesd sorban a nyilakat.
id|Jawaban mana yang cocok?|Seperti apa awalnya?|Mulai dari akhir lalu telusuri ke belakang.|Gunakan aturan yang sama di setiap baris.|Jumlahkan dua selisih terakhir.|Tumpuk kedua gambar.|Tandanya juga harus berimpit.|Huruf yang sama berarti sambungan yang sama.|Ikuti panah secara berurutan.
is|Hvaða svar passar?|Hvað kom fyrst?|Byrjaðu á endanum og farðu aftur á bak.|Notaðu sömu reglu í hverri röð.|Leggðu saman síðustu tvö bilin.|Leggðu aðra myndina ofan á hina.|Merkin þurfa líka að passa saman.|Sami bókstafur táknar sömu tengingu.|Fylgdu örvunum í réttri röð.
it|Quale risposta va bene?|Cosa c’era prima?|Parti dalla fine.|Usa la stessa regola in ogni riga.|Somma le ultime due differenze.|Sovrapponi le due figure.|Anche i segni devono coincidere.|La stessa lettera indica lo stesso collegamento.|Segui le frecce in ordine.
ja|どれが当てはまりますか？|最初はどれですか？|最後から逆にたどります。|どの行にも同じきまりを使います。|最後の2つの差を足します。|2つの絵を重ねます。|印もぴったり重ねます。|同じ文字ならつなぎ方も同じです。|矢印を順にたどります。
ka|რომელი პასუხია სწორი?|რა იყო დასაწყისში?|ბოლოდან დაიწყეთ.|ყველა რიგში ერთი და იგივე წესი გამოიყენეთ.|შეკრიბეთ ბოლო ორი სხვაობა.|სურათები ერთმანეთს დაადეთ.|ნიშნებიც უნდა დაემთხვეს.|ერთი და იგივე ასო ერთსა და იმავე კავშირს აღნიშნავს.|ისრებს თანმიმდევრობით მიჰყევით.
kk|Қай жауап сәйкес келеді?|Басында не болды?|Соңынан бастап кері жүріңіз.|Әр қатарға бірдей ережені қолданыңыз.|Соңғы екі айырманы қосыңыз.|Суреттерді бірінің үстіне бірін қойыңыз.|Белгілер де сәйкес келуі керек.|Бірдей әріп бірдей байланысты білдіреді.|Көрсеткілер бойымен ретімен жүріңіз.
ko|어느 답이 맞을까요?|처음에는 어떤 모습이었을까요?|끝에서부터 거꾸로 따라가세요.|각 줄에 같은 규칙을 적용하세요.|마지막 두 차를 더하세요.|두 그림을 겹쳐 보세요.|표시도 겹쳐야 해요.|같은 글자라면 연결하는 방법도 같아요.|화살표를 차례로 따라가세요.
lt|Kuris atsakymas tinka?|Kas buvo pradžioje?|Pradėk nuo galo.|Kiekvienoje eilutėje galioja ta pati taisyklė.|Sudėk du paskutinius skirtumus.|Uždėk vieną paveikslėlį ant kito.|Žymės taip pat turi sutapti.|Ta pati raidė reiškia tą pačią jungtį.|Sek rodyklėmis iš eilės.
lv|Kura atbilde der?|Kas bija sākumā?|Sāc no beigām.|Katrā rindā izmanto vienu un to pašu likumu.|Saskaiti abas pēdējās starpības.|Uzliec vienu attēlu uz otra.|Arī atzīmēm jāsakrīt.|Tas pats burts nozīmē to pašu savienojumu.|Seko bultiņām pēc kārtas.
mk|Кој одговор е точен?|Што имаше на почетокот?|Почни од крајот.|Во секој ред важи истото правило.|Собери ги последните две разлики.|Стави ја едната слика врз другата.|И ознаките треба да се совпаднат.|Истата буква означува иста врска.|Следи ги стрелките по ред.
ms|Jawapan mana yang sesuai?|Bagaimana rupanya pada mulanya?|Mula dari hujung dan undur ke belakang.|Gunakan peraturan yang sama bagi setiap baris.|Tambah dua beza terakhir.|Tindihkan kedua-dua gambar.|Tandanya juga mesti sepadan.|Huruf yang sama bermaksud sambungan yang sama.|Ikut anak panah satu demi satu.
ne|कुन उत्तर मिल्छ?|सुरुमा के थियो?|अन्तिमबाट पछाडि फर्कनुहोस्।|हरेक लहरमा एउटै नियम लगाउनुहोस्।|अन्तिम दुई फरक जोड्नुहोस्।|एउटा चित्रमाथि अर्को राख्नुहोस्।|चिह्नहरू पनि मिल्नुपर्छ।|एउटै अक्षरले एउटै जोड जनाउँछ।|तीरका चिन्हहरू क्रमैसँग पछ्याउनुहोस्।
nl|Welk antwoord past?|Wat stond er eerst?|Werk terug vanaf het einde.|Gebruik in elke rij dezelfde regel.|Tel de laatste twee verschillen op.|Leg de plaatjes op elkaar.|Ook de tekens moeten op elkaar passen.|Dezelfde letter geeft dezelfde verbinding aan.|Volg de pijlen één voor één.
no|Hvilket svar passer?|Hva kom først?|Begynn på slutten og gå bakover.|Bruk den samme regelen på hver rad.|Legg sammen de to siste forskjellene.|Legg bildene oppå hverandre.|Merkene må også passe sammen.|Samme bokstav betyr samme kobling.|Følg pilene i rekkefølge.
pl|Która odpowiedź pasuje?|Co było na początku?|Zacznij od końca.|W każdym rzędzie stosuj tę samą zasadę.|Dodaj dwie ostatnie różnice.|Nałóż jeden obrazek na drugi.|Znaki też muszą się pokrywać.|Ta sama litera oznacza to samo połączenie.|Idź po kolei za strzałkami.
pt|Qual resposta se encaixa?|O que veio primeiro?|Comece pelo fim.|Use a mesma regra em cada linha.|Some as duas últimas diferenças.|Ponha uma imagem sobre a outra.|As marcas também precisam coincidir.|A mesma letra indica a mesma ligação.|Siga as setas na ordem.
pt-pt|Qual é a resposta certa?|O que estava no início?|Comece pelo fim.|Aplique a mesma regra a cada linha.|Some as duas últimas diferenças.|Sobreponha as duas imagens.|As marcas também têm de coincidir.|A mesma letra indica a mesma ligação.|Siga as setas por ordem.
ro|Care răspuns se potrivește?|Ce a fost la început?|Pornește de la sfârșit.|Aplică aceeași regulă pe fiecare rând.|Adună ultimele două diferențe.|Suprapune cele două imagini.|Și semnele trebuie să se potrivească.|Aceeași literă arată aceeași legătură.|Urmează săgețile în ordine.
ru|Какой ответ подходит?|Что было в начале?|Начните с конца.|В каждой строке действует одно и то же правило.|Сложите две последние разности.|Наложите одну картинку на другую.|Метки тоже должны совпасть.|Одинаковые буквы означают одинаковые соединения.|Следуйте по стрелкам по порядку.
sk|Ktorá odpoveď sa hodí?|Čo bolo na začiatku?|Postupuj od konca.|V každom riadku platí rovnaké pravidlo.|Sčítaj posledné dva rozdiely.|Polož obrázky na seba.|Aj značky sa musia prekrývať.|Rovnaké písmeno znamená rovnaké spojenie.|Postupuj podľa šípok v danom poradí.
sl|Kateri odgovor ustreza?|Kaj je bilo na začetku?|Začni na koncu.|V vsaki vrstici velja isto pravilo.|Seštej zadnji dve razliki.|Položi sliki drugo na drugo.|Tudi oznake se morajo ujemati.|Ista črka pomeni isto povezavo.|Sledi puščicam po vrsti.
sq|Cila përgjigje përshtatet?|Çfarë kishte në fillim?|Nisu nga fundi.|Zbato të njëjtin rregull në çdo rresht.|Mblidh dy diferencat e fundit.|Vendos një figurë mbi tjetrën.|Edhe shenjat duhet të përputhen.|E njëjta shkronjë tregon të njëjtën lidhje.|Ndiq shigjetat me radhë.
sr|Koji je odgovor tačan?|Šta je bilo na početku?|Kreni od kraja.|U svakom redu važi isto pravilo.|Saberi poslednje dve razlike.|Stavi jednu sliku preko druge.|I oznake moraju da se poklope.|Isto slovo označava istu vezu.|Prati strelice redom.
sv|Vilket svar passar?|Vad kom först?|Börja i slutet och gå bakåt.|Använd samma regel på varje rad.|Lägg ihop de två sista skillnaderna.|Lägg bilderna på varandra.|Märkena ska också passa ihop.|Samma bokstav betyder samma koppling.|Följ pilarna i tur och ordning.
sw|Jibu lipi linafaa?|Kulikuwa na nini mwanzoni?|Anza mwishoni na urudi nyuma.|Tumia kanuni ileile katika kila mstari.|Jumlisha tofauti mbili za mwisho.|Weka picha moja juu ya nyingine.|Alama pia zilingane.|Herufi ileile inaonyesha muunganisho uleule.|Fuata mishale kwa mpangilio.
te|ఏ జవాబు సరిపోతుంది?|మొదట ఏముంది?|చివరి నుంచి వెనక్కి రండి.|ప్రతి వరుసకూ ఒకే నియమాన్ని వాడండి.|చివరి రెండు తేడాలను కలపండి.|ఒక బొమ్మపై మరో బొమ్మ పెట్టండి.|గుర్తులు కూడా సరిపోవాలి.|ఒకే అక్షరం ఉంటే కలిపే విధానం కూడా ఒకటే.|బాణాలను వరుసగా అనుసరించండి.
ta|எந்த விடை பொருந்தும்?|முதலில் என்ன இருந்தது?|கடைசியிலிருந்து பின்னோக்கிச் செல்லுங்கள்.|ஒவ்வொரு வரிசையிலும் அதே விதியைப் பயன்படுத்துங்கள்.|கடைசி இரண்டு வித்தியாசங்களைக் கூட்டுங்கள்.|ஒரு படத்தின் மேல் மற்றொன்றை வையுங்கள்.|குறிகளும் பொருந்த வேண்டும்.|ஒரே எழுத்து இருந்தால் இணைப்பும் ஒன்றே.|அம்புக்குறிகளை வரிசையாகப் பின்தொடருங்கள்.
mr|कोणतं उत्तर जुळतं?|सुरुवातीला काय होतं?|शेवटापासून मागे जा.|प्रत्येक ओळीत तोच नियम वापरा.|शेवटच्या दोन फरकांची बेरीज करा.|एका चित्रावर दुसरं चित्र ठेवा.|खुणाही जुळल्या पाहिजेत.|अक्षर सारखं असेल तर जोडणीही सारखीच असते.|बाणांच्या क्रमाने पुढे जा.
ml|ഏത് ഉത്തരമാണ് ചേരുന്നത്?|ആദ്യം എന്തായിരുന്നു?|അവസാനത്തിൽനിന്ന് പിന്നോട്ട് പോകൂ.|ഓരോ വരിയിലും ഒരേ നിയമം ഉപയോഗിക്കൂ.|അവസാനത്തെ രണ്ട് വ്യത്യാസങ്ങൾ കൂട്ടൂ.|ഒരു ചിത്രത്തിനു മുകളിൽ മറ്റേത് വയ്ക്കൂ.|അടയാളങ്ങളും ഒത്തുവരണം.|അക്ഷരം ഒന്നാണെങ്കിൽ ബന്ധിപ്പിക്കുന്ന രീതിയും ഒന്നുതന്നെ.|അമ്പടയാളങ്ങൾ ക്രമത്തിൽ പിന്തുടരൂ.
kn|ಯಾವ ಉತ್ತರ ಸರಿಹೊಂದುತ್ತದೆ?|ಮೊದಲು ಏನಿತ್ತು?|ಕೊನೆಯಿಂದ ಹಿಂದಕ್ಕೆ ಹೋಗಿ.|ಪ್ರತಿ ಸಾಲಿನಲ್ಲೂ ಅದೇ ನಿಯಮ ಬಳಸಿ.|ಕೊನೆಯ ಎರಡು ವ್ಯತ್ಯಾಸಗಳನ್ನು ಕೂಡಿಸಿ.|ಒಂದು ಚಿತ್ರದ ಮೇಲೆ ಇನ್ನೊಂದನ್ನು ಇಡಿ.|ಗುರುತುಗಳೂ ಸರಿಹೊಂದಬೇಕು.|ಅಕ್ಷರ ಒಂದೇ ಆಗಿದ್ದರೆ ಜೋಡಣೆಯೂ ಒಂದೇ.|ಬಾಣಗಳನ್ನು ಕ್ರಮವಾಗಿ ಅನುಸರಿಸಿ.
gu|કયો જવાબ બરાબર બેસે છે?|શરૂઆતમાં શું હતું?|છેલ્લેથી પાછળ તરફ જાઓ.|દરેક હરોળમાં એ જ નિયમ વાપરો.|છેલ્લા બે ફરકનો સરવાળો કરો.|એક ચિત્ર પર બીજું ચિત્ર મૂકો.|નિશાનીઓ પણ મળતી આવવી જોઈએ.|અક્ષર સરખો હોય તો જોડાણ પણ સરખું હોય.|તીર પ્રમાણે ક્રમમાં આગળ વધો.
pa|ਕਿਹੜਾ ਜਵਾਬ ਢੁਕਦਾ ਹੈ?|ਸ਼ੁਰੂ ਵਿੱਚ ਕੀ ਸੀ?|ਅਖ਼ੀਰ ਤੋਂ ਪਿੱਛੇ ਵੱਲ ਚੱਲੋ।|ਹਰ ਕਤਾਰ ਵਿੱਚ ਉਹੀ ਨਿਯਮ ਵਰਤੋ।|ਆਖ਼ਰੀ ਦੋ ਫ਼ਰਕ ਜੋੜੋ।|ਇੱਕ ਤਸਵੀਰ ਉੱਤੇ ਦੂਜੀ ਰੱਖੋ।|ਨਿਸ਼ਾਨ ਵੀ ਮੇਲ ਖਾਣੇ ਚਾਹੀਦੇ ਹਨ।|ਅੱਖਰ ਇੱਕੋ ਹੋਵੇ ਤਾਂ ਜੋੜ ਵੀ ਇੱਕੋ ਹੁੰਦਾ ਹੈ।|ਤੀਰਾਂ ਦੇ ਕ੍ਰਮ ਅਨੁਸਾਰ ਅੱਗੇ ਵਧੋ।
th|คำตอบไหนเข้ากัน|ตอนแรกเป็นแบบไหน|ไล่ย้อนจากท้ายมาข้างหน้า|ใช้กฎเดียวกันทุกแถว|บวกผลต่างสองค่าล่าสุดเข้าด้วยกัน|วางภาพทั้งสองซ้อนกัน|เครื่องหมายต้องตรงกันด้วย|ตัวอักษรเดียวกันหมายถึงการเชื่อมแบบเดียวกัน|ตามลูกศรไปทีละอัน
tr|Hangi cevap uyuyor?|Başta ne vardı?|Sondan başa doğru git.|Her satırda aynı kuralı uygula.|Son iki farkı topla.|İki resmi üst üste koy.|İşaretler de örtüşmeli.|Aynı harf aynı bağlantıyı gösterir.|Okları sırayla takip et.
uk|Яка відповідь підходить?|Що було спочатку?|Почніть з кінця.|У кожному рядку діє те саме правило.|Додайте дві останні різниці.|Накладіть один малюнок на інший.|Позначки теж мають збігтися.|Однакові літери означають однакові з’єднання.|Рухайтеся за стрілками по черзі.
ur|کون سا جواب درست ہے؟|شروع میں کیا تھا؟|آخر سے پیچھے کی طرف چلیں۔|ہر قطار میں ایک ہی قاعدہ لگائیں۔|آخری دو فرق جمع کریں۔|ایک تصویر کے اوپر دوسری رکھیں۔|نشان بھی ملنے چاہییں۔|ایک ہی حرف ایک ہی جوڑ دکھاتا ہے۔|تیروں کے مطابق ترتیب سے چلیں۔
uz|Qaysi javob mos keladi?|Boshida nima bor edi?|Oxiridan boshlab orqaga yuring.|Har bir qatorga bir xil qoidani qoʻllang.|Oxirgi ikki farqni qoʻshing.|Rasmlarni ustma-ust qoʻying.|Belgilar ham mos tushishi kerak.|Bir xil harf bir xil bogʻlanishni bildiradi.|Strelkalar boʻylab tartib bilan yuring.
vi|Đáp án nào phù hợp?|Ban đầu là hình nào?|Lần ngược từ cuối về đầu.|Dùng cùng một quy luật cho mỗi hàng.|Cộng hai hiệu cuối cùng.|Đặt hai hình chồng lên nhau.|Các dấu cũng phải trùng nhau.|Chữ giống nhau thì cách nối cũng giống nhau.|Lần lượt đi theo các mũi tên.
zh|哪个答案合适？|最初是什么样？|从最后一步往回推。|每一行都用同一个规律。|把最后两个差相加。|把两幅图叠在一起。|标记也要重合。|相同的字母表示相同的连接方式。|按顺序跟着箭头走。
zh-tw|哪個答案符合？|一開始是什麼樣子？|從最後一步往回推。|每一橫列都用同一個規律。|把最後兩個差相加。|把兩張圖疊在一起。|記號也要重合。|相同的字母表示相同的接法。|依序沿著箭頭走。`.split('\n').map(s=>{
  const [code,...phrases]=s.split('|');
  return [code,phrases];
}));
 
 
 
function fitLogicSteps() {
  const get=id=>document.getElementById(id);
  const play=get('logic-play'), explanation=get('explanation'), steps=get('steps');
  if(!play || !steps || !explanation) return;
  const restore=[];
  function set(el,values) {
    for(const [name,value] of Object.entries(values)) {
      const was=el.style[name];
      restore.push(()=>{el.style[name]=was;});
      el.style[name]=value;
    }
  }
  function fit() {
    while(restore.length) restore.pop()();
    if(explanation.hidden || innerWidth>900) return;
    const excess=()=>Math.ceil(play.getBoundingClientRect().height)-innerHeight+8;
    if(excess()<=0) return;
    if(innerWidth>innerHeight) {
      set(get('question'),{fontSize:'16px',lineHeight:'1.15'});
      set(explanation,{fontSize:'15px',lineHeight:'1.2'});
      return;
    }
    set(explanation,{padding:'10px',marginTop:'8px',lineHeight:'1.2'});
    set(steps,{margin:'5px auto'});
    set(get('clue'),{margin:'4px auto 0'});
    set(play.querySelector('.logic-sheet'),{padding:'10px'});
    if(excess()>0) {
      set(get('question'),{fontSize:'16px'});
      set(explanation,{fontSize:'15px'});
      for(const img of play.querySelectorAll('#choices svg')) set(img,{maxHeight:'44px'});
      for(const img of play.querySelectorAll('#clue svg')) set(img,{maxHeight:'16svh'});
    }
    const extra=excess();
    if(extra<=0) return;
    const rows=[...steps.querySelectorAll(':scope > svg')];
    const heights=rows.map(el=>el.getBoundingClientRect().height);
    const total=heights.reduce((n,h)=>n+h,0);
    if(total) rows.forEach((row,i)=>set(row,{maxHeight:Math.max(12,Math.floor(heights[i]*(total-extra)/total))+'px'}));
  }
  new MutationObserver(fit).observe(explanation,{attributes:true,attributeFilter:['hidden']});
  window.addEventListener('resize',fit);
}
if(typeof MutationObserver!=='undefined') {
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',fitLogicSteps,{once:true});
  else fitLogicSteps();
}

 
 
const ordinaryReason=new WeakMap();
function logicLabels(p,t) {
  const prior=ordinaryReason.get(t);
  if(prior) {
    t.reason[prior.kind]=prior.value;
    ordinaryReason.delete(t);
  }
  if(!p.task) return;
  const lang=document.documentElement.lang.toLowerCase(), k=p.kind, d=p.data;
  const [fits,before,back,rule,add,join,marks,same,follow]=logicCaptions[lang]||logicCaptions[lang.split('-')[0]]||logicCaptions.en;
  const original=t.reason[k];
  let title=t.prompt[k], reason=rule;
  switch(p.task) {
    case 'matrix': if(!['rules','cards','table','dominoes'].includes(k)) title=fits; break;
    case 'before': title=before;reason=back;break;
    case 'after': title=fits;reason=follow;break;
    case 'stencil': reason=rule;break;
    case 'gaps': case 'dial': reason=add;break;
    case 'corner': reason=t.reason.cube+' '+follow;break;
    case 'crease': reason=t.reason.paper;break;
    case 'diagonal': reason=original;break;
    case 'alternate': reason=follow;break;
    case 'opposite': reason=rule;break;
    case 'partners': case 'beads': case 'double': title=fits;break;
    case 'track': reason=follow;break;
    case 'switches': title=t.prompt[k]+' '+same;reason=original.along||original;break;
    case 'belts': title=same;reason=original.both||original;break;
    case 'elapsed': title=fits;reason=back;break;
    case 'lever': reason=original;break;
    case 'pairs': reason=rule;break;
    case 'order': reason=original.order||original;break;
    case 'cutout': title=follow+' '+fits;reason=d.cancel?t.cancel:join;break;
    case 'mosaic': title=fits;reason=join;break;
    case 'union': case 'lines': title=join+' '+t.prompt[k];reason=join;break;
    case 'align': case 'repaint': title=follow+' '+fits;reason=follow;break;
    case 'yaw': reason=original.many||follow;break;
    case 'pattern': title=follow+' '+t.prompt[k];reason=original;break;
    case 'marked': title=t.prompt[k]+' '+marks;reason=marks;break;
    case 'nets': title=t.reason.cube;reason=marks;break;
    case 'glass': reason=back;break;
    case 'build': reason=original[d.eye]||join;break;
    case 'remove': title=fits;reason=original;break;  
  }
  document.getElementById('question').textContent=title;
  ordinaryReason.set(t,{kind:k,value:original});
  t.reason[k]=reason;
}
 
 
function logicDescription(p,t,choice,nested=false) {
  const [row,col,empty,dot,ring,small,square,symbol,,to,turn,line]=t.grid;
  const [right,down,left,up]=t.ways;
  const clue=choice===undefined, d=p.data, a=choice, k=p.kind;
  const list=xs=>xs.join(', '), series=xs=>xs.join('. ');
  const sym=i=>symbol+' '+String.fromCharCode(65+Number(i));
  const signs=s=>list([...s].map(sym));
   
  const at=([x,y])=>row+' '+Number((y+1).toFixed(2))+' '+col+' '+Number((x+1).toFixed(2));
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
  if (!nested && clue && typeof document!=='undefined' && t.reason) logicLabels(p,t);
  const op=v=>v<4?spin(v):line+' '+['↕','╱','↔','╲'][v-4];
  const base=(kind,data,a)=>logicDescription({kind,data},t,a,true);
  const visual=v=>base(k,d,v);
  const shape=s=>matrix(s,[empty,square,square+' '+ring]);
  const speak=v=>{
    if(k==='cycles') return list(v.map(m=>sym(['dot','triangle','square','diamond'].indexOf(m.form))+' '+(m.at+1)+' '+(m.open?ring:dot)));
    if(k==='weave') return base(k,d,[v]);
    if(k==='table') return String(v[0]);
    return visual(v);
  };
  if(p.task) switch(p.task) {
    case 'before': case 'after': return clue?series([p.task==='before'?'?':shape(p.tiles[0]),...p.ops.map(op),p.task==='before'?shape(p.tiles[0]):'?']):shape(a);
    case 'diagonal': return clue?op(p.axis)+(p.swap?', '+dot+' ↔ '+ring:''):matrix(a);
    case 'crease': return clue?op(p.view===1||p.view===2?p.axis^2:p.axis)+'. '+logicDescription({...p,task:''},t,undefined,true):logicDescription({...p,task:''},t,a,true);
    case 'order': return clue?base(k,{scales:d.scales.map(([l,r,v])=>[l,r,-v])}):visual(a);
    case 'matrix': case 'partners': case 'beads': return clue?series(d.rows.map((r,i)=>row+' '+(i+1)+'. '+series(r.map(speak))))+'. ?':speak(k==='weave'?a[0]:a);
    case 'double': return clue?series([...d.rows.map((r,i)=>(i+1)+'. '+r.map(speak).join(' '+to+' ')),'1 + 2. '+speak(d.s)+' '+to+' ?']):speak(a);
    case 'track': return clue?series([d.n,...d.frames.map(speak),'?']):speak(a);
    case 'switches': return clue?series([dot+' '+(d.from+1),...d.path.map(([i,g])=>(i+1)+' / '+(i+2)+' '+(g<0?'×':'xy'[g])),...d.clues.map(([i,j])=>(i+1)+' '+to+' '+(j+1)),signs(d.ends)]):sym(a);
    case 'belts': return clue?series([...d.rows,d.query].map(([s,path,end])=>list([s>0?right:left,...path.map(i=>i<0?i===-1?'×':'=':'xy'[i]),end?end>0?right:left:'A 2, B 4']))):visual(a);
    case 'elapsed': return clue?series([d.first?base(k,d.first)+' '+to+' '+clock(d.then):String(d.delta),base(k,d)+' '+to+' ?']):clock(a);
    case 'mosaic': {
      const read=s=>matrix(s,[dot,ring,square,square+' '+ring,sym(4),sym(4)+' '+ring]);
      return clue?series([read(d.outlines),d.first?op(d.first):'',read(d.fill),op(d.r)]):read(a);
    }
    case 'cutout': return clue?series([shape(d.a),d.cancel?'⊕':'+',shape(d.b),op(d.r)]):points(a);
    case 'union': return clue?visual(d.a)+' + '+visual(d.b):visual(a);
    case 'lines': return clue?series([d.a,d.b].map(v=>k==='hidden'?base(k,{...d,net:v}):series([...d.loops.map(points),...v.map(([x,y,u,z])=>points([[x,y],[u,z]]))]))):visual(a);
    case 'align': return clue?series([...d.r>=4?[op(4),op(d.r-4)]:[op(4-d.r)],visual()]):op(d.r)+'. '+visual(a);
    case 'pattern': case 'yaw': return (clue?op(d.r)+'. ':'')+visual(a);
    case 'marked': return clue?matrix(d.marks.join(''),[empty,dot,ring]):visual(a);
    case 'nets': return clue?series(d.pairs.map(v=>v.map(sym).join(' ↔ '))):series(d.net.map((q,i)=>at(q)+' '+sym(a[i])));
    case 'glass': {
      if(clue) return op(4);
      if(!a.mirror) return visual(a.body);
      return visual({cubes:a.body.cubes.map(([x,y,z])=>[y,x,z])})+', '+op(4);
    }
    case 'repaint': return clue?visual()+' '+signs('012')+' '+to+' '+signs(d.perm):visual(a);
    case 'build': return clue?visual()+' + '+rows(d.plan.map((_,i)=>+d.mask.includes(i)),d.w):visual(a);
    case 'remove': return clue?visual()+' − '+rows(d.top.flat(),d.top[0].length):String(a);
  }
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
    case 'code': {
      if(!clue) return list([...a]);
      const link=d.mixed?' ⇄ ':' = ';
      const mixed=t.reason?.code?.mixed;
      const intro=d.mixed && mixed ? [mixed.split(/[.。।۔]/)[0]] : [];
      return series([...intro,...d.rows.map(r=>signs(r.signs)+link+list(r.digits.map(x=>x||'?'))),signs(d.ask)+' = ?']);
    }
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
  const offers=Object.fromEntries(kinds.map(k=>[k,[0,1,2,3]]));
   
  const prior={...offers};
  for (const k of kinds) if (!['latin','code','scales'].includes(k)) prior[k]=[0,1,2];
  for (const k of ['turn','mirror','mirrorclock','fit','seams','gears','odd','match','crossings','rails']) prior[k]=[0,1];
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
    const available=day<'2026-12-31' ? prior : offers;
    const n=Date.parse(day+'T00:00:00Z')/86400000, turn=Math.floor(n/4);
    const ten=round(null,random(turn*7919+13)).slice(n%4*10,n%4*10+10), rand=random(n*104729+7), result=[];
     
    for (const step of [...steps].reverse()) {
      const near=k=>available[k].filter(v=>v<=step).at(-1), best=Math.max(...ten.map(near));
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
    words?? (words =import(t.words).then(m=>{
      Object.assign(t.prompt,m.default.prompt);
      Object.assign(t.reason,m.default.reason);
    }));
    files[kind]?? (files[kind] =Promise.all([import(t.files[kind]),words]).then(([m])=>{
      Logic.add(m.default);
      LogicArt.use(Logic.extra);
    }).catch(e=>{ files[kind]=words=null; throw e; }));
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
    Soli.round?.();
    Soli.played();
    Soli.told?.(i===correct);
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
