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
 
 
const Noutore = (() => {
  const guard = typeof Decent === 'undefined' ? require('./decent.js') : Decent;
  const logic = typeof Logic === 'undefined' ? require('./logic-rules.js') : Logic;
  const day = ms => Math.floor((ms + 9 * 3600000) / 86400000);
  const date = n => new Date(n * 86400000);
  const key = n => date(n).toISOString().slice(0,10);
  const label = n => {
    const d = date(n);
    return (d.getUTCMonth()+1)+'月'+d.getUTCDate()+'日（'+'日月火水木金土'[d.getUTCDay()]+'）';
  };
  function keisan(random) {
     
    const pick = n => Math.floor(random()*n);
    for (;;) {
      const [a,b,c] = Array.from({length:3},()=>4+pick(16));
      const clues = [a+a,a+b,b+c], answer = a+c;
      if (new Set([a,b,c]).size<3 || clues.includes(answer)) continue;
      const choices = new Set([answer]);
      while (choices.size<4) choices.add(answer+pick(11)-5);
      const values = [...choices].sort((x,y)=>x-y);
      if (!guard.numbers(values) && !guard.numbers(clues) && !guard.numbers([a,b,c])) {
        return {clues,answer,choices:values,values:[a,b,c]};
      }
    }
  }
  function round(n,extra,rows) {
    let seed = Math.imul(n,2654435761) + Math.imul(extra,2246822519);
    const random = () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    const sum = keisan(random);
    const index = ((n+extra*73)%rows.length+rows.length)%rows.length;
    const [,answer,u,l,r,d,kana,others] = rows[index].split('|');
    const blocked = guard.compile('ja');
    const choices = guard.arrange([answer,...others.slice(0,5)],a=>guard.grid(a,3,blocked)||blocked(a),random);
    const kanji = {answer,choices,clues:[u,l,r,d],words:[u+answer,l+answer,answer+r,answer+d],readings:kana.split('・')};
    const pairs = guard.arrange([1,2,3,4,5,6,1,2,3,4,5,6],a=>guard.grid(a,4,guard.numbers),random);
    const turn = logic.generate('turn',0,seed);
    const numbers = guard.numberGrid(5,random);
    return {sum,kanji,pairs,turn,numbers};
  }
  return {day,date,key,label,round};
})();
if (typeof module!=='undefined') module.exports = Noutore;

const kanjiRows = ["1|花|草|火|見|屋|くさばな・ひばな・はなみ・はなや|木原地紙力山星口","2|石|小|宝|油|段|こいし・ほうせき・せきゆ・いしだん|鳥学道屋物箱島山","3|意|得|用|外|味|とくい・ようい・いがい・いみ|点法手事紙語国具","1|手|右|切|紙|本|みぎて・きって・てがみ・てほん|足目耳和白台絵日","2|画|映|計|家|面|えいが・けいかく・がか・がめん|像算量器作平表地","3|油|原|給|絵|断|げんゆ・きゅうゆ・あぶらえ・ゆだん|因料作食水紙裁決","1|文|作|注|字|庫|さくぶん・ちゅうもん・もじ・ぶんこ|品家業者目意入水","2|市|都|朝|場|民|とし・あさいち・いちば・しみん|内合食日刊広国工","3|寒|防|大|冷|暖|ぼうかん・だいかん・かんれい・かんだん|火犯会雨空人学切","1|夜|今|前|空|中|こんや・ぜんや・よぞら・よなか|春青大朝後半回方","2|番|順|交|号|組|じゅんばん・こうばん・ばんごう・ばんぐみ|位調序通換流記紅","3|究|研|追|極|明|けんきゅう・ついきゅう・きゅうきょく・きゅうめい|修磨加求跡南北説","1|魚|金|小|屋|肉|きんぎょ・こざかな・さかなや・ぎょにく|色星物曜石学花雨","2|遠|望|永|足|近|ぼうえん・えいえん・えんそく・えんきん|月郷久住手満最付","3|曲|作|名|線|芸|さっきょく・めいきょく・きょくせん・きょくげい|品家業文所前直工","1|算|計|暗|数|式|けいさん・あんざん・さんすう・さんしき|画時号記雲黒回公","2|合|試|都|図|計|しあい・つごう・あいず・ごうけい|験食着市内会地時","3|軽|手|気|食|快|てがる・きがる・けいしょく・けいかい|紙足袋温分力朝明","1|月|正|毎|見|日|しょうがつ・まいつき・つきみ・つきひ|門午面式年週朝回","2|答|返|解|案|辞|へんとう・かいとう・とうあん・とうじ|事信品決説散考祝","3|平|公|水|凡|均|こうへい・すいへい・へいぼん・へいきん|園開共道泳分玉非","1|音|足|雨|楽|読|あしおと・あまおと・おんがく・おんどく|元首先速具雲水空","2|茶|麦|紅|色|室|むぎちゃ・こうちゃ・ちゃいろ・ちゃしつ|畑芽葉白金青教和","3|始|開|年|発|終|かいし・ねんし・しはつ・しじゅう|店花運末間中出最","1|電|発|送|話|車|はつでん・そうでん・でんわ・でんしゃ|見明表音売行会汽","2|工|大|加|事|夫|だいく・かこう・こうじ・くふう|会人豆雨速熱算食","3|重|貴|慎|量|力|きちょう・しんちょう・じゅうりょう・じゅうりょく|族社方数大電全水","1|上|屋|海|着|手|おくじょう・かいじょう・うわぎ・じょうず|内根外台水岸面鳥","2|知|通|無|識|恵|つうち・むち・ちしき・ちえ|報信行料理事意恩","3|集|編|特|中|合|へんしゅう・とくしゅう・しゅうちゅう・しゅうごう|成曲別急長入試都","1|楽|音|気|曲|園|おんがく・きらく・がっきょく・らくえん|色声読公分合温球","2|紙|手|白|面|袋|てがみ・はくし・しめん・かみぶくろ|足本品首黒鳥米馬","3|商|行|年|品|店|ぎょうしょう・ねんしょう・しょうひん・しょうてん|動事列間末初作書","1|書|図|読|店|道|としょ・どくしょ・しょてん・しょどう|形工面者本商歩水","2|教|宗|仏|室|科|しゅうきょう・ぶっきょう・きょうしつ・きょうか|派像事茶和理外学","3|相|真|人|手|談|しんそう・にんそう・あいて・そうだん|夏冬上気口形右雑","1|火|強|弱|山|曜|つよび・よわび・かざん・かよう|風力気化点音虫小","2|多|最|過|数|忙|さいた・かた・たすう・たぼう|高大近新去程人少","3|品|作|上|質|格|さくひん・じょうひん・ひんしつ・ひんかく|文家業下空手良性","1|先|指|足|生|頭|ゆびさき・あしさき・せんせい・せんとう|学名定音元首店水","2|時|同|臨|計|刻|どうじ・りんじ・とけい・じこく|級意席海人合深体","3|運|幸|開|転|河|こううん・かいうん・うんてん・うんが|福先始店発会回銀","1|国|外|全|語|立|がいこく・ぜんこく・こくご・こくりつ|出見食科員校体力","3|帰|復|回|宅|省|ふっき・かいき・きたく・きせい|習活元転数答住反","3|階|上|音|段|級|じょうかい・おんかい・かいだん・かいきゅう|着空手楽色声石初","1|光|日|月|線|速|にっこう・げっこう・こうせん・こうそく|食記曜見夜直高急","2|正|大|訂|月|解|たいしょう・ていせい・しょうがつ・せいかい|会人豆雨空三満分","2|客|観|乗|席|室|かんきゃく・じょうきゃく・きゃくせき・きゃくしつ|光察測車船用空教","1|親|両|母|切|友|りょうしん・ははおや・しんせつ・しんゆう|手足目方国語大学","2|草|若|雑|原|花|わかくさ・ざっそう・そうげん・くさばな|者葉木手誌音学談","3|去|過|消|年|就|かこ・しょうきょ・きょねん・きょしゅう|程多費化火来少成","1|船|汽|風|長|旅|きせん・ふうせん・せんちょう・ふなたび|水上力速校社店会","2|星|流|衛|座|空|りゅうせい・えいせい・せいざ・ほしぞら|行水氷通生王青夜","3|落|下|段|語|葉|げらく・だんらく・らくご・らくよう|車校山水階英国紅","1|林|森|山|道|業|しんりん・さんりん・りんどう・りんぎょう|頂鉄地中水農工作","1|弱|強|気|点|音|きょうじゃく・きよわ・じゃくてん・よわね|風本発温分球合重","3|真|写|純|珠|空|しゃしん・じゅんしん・しんじゅ・しんくう|生実白金銀数青夜","1|本|絵|見|屋|当|えほん・みほん・ほんや・ほんとう|画具馬物事学花米","2|理|料|無|由|科|りょうり・むり・りゆう・りか|金言知事用自教外","3|使|駆|天|用|命|くし・てんし・しよう・しめい|動然空気才井利活","1|春|青|立|風|分|せいしゅん・りっしゅん・はるかぜ・しゅんぶん|空年竹色場体気冬","2|家|作|農|族|賃|さっか・のうか・かぞく・やちん|品文業物村民運船","3|式|公|形|場|典|こうしき・けいしき・しきじょう・しきてん|園開平成容態広祭","1|海|近|深|水|岸|きんかい・しんかい・かいすい・かいがん|所道年夜大雨川湖","2|才|天|秀|能|知|てんさい・しゅうさい・さいのう・さいち|気空井下作候通承","3|遊|周|回|泳|具|しゅうゆう・かいゆう・ゆうえい・ゆうぐ|囲辺年答転数水道","1|作|名|原|品|業|めいさく・げんさく・さくひん・さぎょう|前人所点文子商工","2|売|発|商|店|買|はつばい・しょうばい・ばいてん・ばいばい|電表見品業人書購","3|助|補|救|手|言|ほじょ・きゅうじょ・じょしゅ・じょげん|給足充急済選右方","1|空|青|星|手|港|あおぞら・ほしぞら・からて・くうこう|色年春葉雲図入歌","2|園|公|学|芸|児|こうえん・がくえん・えんげい・えんじ|開平式校年生文幼","3|全|保|万|盛|景|ほぜん・ばんぜん・ぜんせい・ぜんけい|険温存年能一風光","1|足|遠|手|音|首|えんそく・てあし・あしおと・あしくび|方発近前紙本品話","3|考|参|思|案|慮|さんこう・しこう・こうあん・こうりょ|加照列想原提配遠","3|度|程|態|胸|数|ていど・たいど・どきょう・どすう|様勢回点人分日年","1|車|電|汽|道|庫|でんしゃ・きしゃ・しゃどう・しゃこ|話気池力船水歩書","2|当|本|担|番|日|ほんとう・たんとう・とうばん・とうじつ|屋社店任順交毎元","3|実|事|果|行|力|じじつ・かじつ・じっこう・じつりょく|務前情物汁旅電全","1|外|海|県|出|国|かいがい・けんがい・がいしゅつ・がいこく|水岸鳥面名道洋立","2|米|白|新|粒|粉|はくまい・しんまい・こめつぶ・こめこ|鳥紙黒馬年聞作品","3|開|展|打|拓|放|てんかい・だかい・かいたく・かいほう|示望覧者球席解追","2|牛|子|水|乳|肉|こうし・すいぎゅう・ぎゅうにゅう・ぎゅうにく|供犬孫道玉田泳平","2|語|英|物|学|尾|えいご・ものがたり・ごがく・ごび|字文雄音理質入見","3|期|予|短|待|限|よき・たんき・きたい・きげん|算約定歌所縮招制","1|体|全|正|育|重|ぜんたい・しょうたい・たいいく・たいじゅう|国員力校月門教二","2|野|分|平|球|菜|ぶんや・へいや・やきゅう・やさい|解数類和日等地青","3|球|地|電|技|根|ちきゅう・でんきゅう・きゅうぎ・きゅうこん|図面下元話力車屋","1|雨|大|小|雲|具|おおあめ・こさめ・あまぐも・あまぐ|会人豆空鳥屋道文","2|白|空|紅|紙|菜|くうはく・こうはく・はくし・はくさい|気港手中茶葉花色","3|区|地|学|別|間|ちく・がっく・くべつ・くかん|図球面校力生特時","1|子|親|王|犬|牛|おやこ・おうじ・こいぬ・こうし|友切方指国様女手","2|強|勉|最|風|調|べんきょう・さいきょう・きょうふう・きょうちょう|大高小新後初台順","3|動|感|自|機|詞|かんどう・じどう・どうき・どうし|想謝覚由然信好歌","1|店|書|本|員|先|しょてん・ほんてん・てんいん・みせさき|道物名屋当日人駅","2|走|競|完|者|行|きょうそう・かんそう・そうしゃ・そうこう|争技泳全成了読旅","3|礼|失|朝|儀|服|しつれい・ちょうれい・れいぎ・れいふく|敗点業食刊日神洋","1|色|金|茶|紙|水|きんいろ・ちゃいろ・いろがみ・いろみず|魚星屋会室道手海","2|母|父|祖|親|国|ふぼ・そぼ・ははおや・ぼこく|兄方先子両外全英","3|次|目|順|回|元|もくじ・じゅんじ・じかい・じげん|玉標的番位序前足","1|会|大|社|話|場|たいかい・しゃかい・かいわ・かいじょう|人雨空員長電広工","2|記|日|暗|念|録|にっき・あんき・きねん・きろく|本光曜算雲残登収","3|和|平|調|室|服|へいわ・ちょうわ・わしつ・わふく|日等原子査教洋夏","1|数|人|点|学|字|にんずう・てんすう・すうがく・すうじ|口気形大火線入漢","2|新|最|更|聞|年|さいしん・こうしん・しんぶん・しんねん|高近小大初後来少","3|所|近|名|属|得|きんじょ・めいしょ・しょぞく・しょとく|道年代人前作金納","1|土|赤|国|地|曜|あかつち・こくど・とち・どよう|字道白色語内外王","2|金|現|貯|魚|色|げんきん・ちょきん・きんぎょ・きんいろ|在実場代銀蔵赤茶","3|世|出|中|界|話|しゅっせ・ちゅうせい・せかい・せわ|口発場心央学電会","1|校|学|登|正|長|がっこう・とうこう・こうせい・こうちょう|生年力者山場家社","2|活|生|部|動|字|せいかつ・ぶかつ・かつどう・かつじ|物水産分屋運数漢","3|調|順|強|子|査|じゅんちょう・きょうちょう・ちょうし・ちょうさ|番位序風力化王検","1|朝|早|毎|顔|食|そうちょう・まいあさ・あさがお・ちょうしょく|口足春速回年月週","2|自|各|独|由|然|かくじ・どくじ・じゆう・しぜん|地国駅立身特理全","3|安|治|目|全|値|ちあん・めやす・あんぜん・やすね|水玉的標次印高万","1|風|台|北|車|船|たいふう・きたかぜ・ふうしゃ・ふうせん|所本紙地国海方口","2|方|地|夕|向|法|ちほう・ゆうがた・ほうこう・ほうほう|球図面日食空意文","3|面|仮|方|積|倒|かめん・ほうめん・めんせき・めんどう|名設定法向式体転","1|頭|先|店|上|部|せんとう・てんとう・ずじょう・とうぶ|生週月年長員屋地","2|原|高|草|因|稿|こうげん・そうげん・げんいん・げんこう|校級速温花木地要","3|起|奮|再|点|用|ふんき・さいき・きてん・きよう|発闘会開生満使利","1|水|海|雨|玉|着|かいすい・あまみず・みずたま・みずぎ|岸外鳥風音具天雲","2|今|昨|古|後|夜|さっこん・ここん・こんご・こんや|日年秋代典本前深","3|宮|神|王|殿|中|じんぐう・おうきゅう・きゅうでん・きゅうちゅう|社様話子国手本年","1|口|出|入|笛|数|でぐち・いりぐち・くちぶえ・くちかず|発荷前場学国社門","2|内|案|室|緒|面|あんない・しつない・ないしょ・ないめん|温長料一地表画平","3|銀|純|水|行|河|じゅんぎん・すいぎん・ぎんこう・ぎんが|白金粋道平泳旅急","1|名|有|地|前|人|ゆうめい・ちめい・なまえ・めいじん|直力形友図面下球","2|雲|雨|暗|海|間|あまぐも・あんうん・うんかい・くもま|具水音天算記外時","3|速|風|高|達|力|ふうそく・こうそく・そくたつ・そくりょく|景船車校原級上電","1|中|空|年|心|央|くうちゅう・ねんじゅう・ちゅうしん・ちゅうおう|気港手白上下始間","2|光|観|電|景|沢|かんこう・でんこう・こうけい・こうたく|客察測車気力話風","3|根|屋|大|本|気|やね・だいこん・こんぽん・こんき|上内外会空人絵天","1|馬|竹|白|車|力|たけうま・はくば・ばしゃ・ばりき|林刀紙鳥黒米電汽","2|点|満|弱|数|検|まんてん・じゃくてん・てんすう・てんけん|足月開員気音人車","3|持|維|所|参|続|いじ・しょじ・じさん・じぞく|新得有在長用降相","1|社|神|本|会|員|じんじゃ・ほんしゃ・しゃかい・しゃいん|話様宮当日屋校店","2|鳥|小|白|居|類|ことり・はくちょう・とりい・ちょうるい|学石屋雨紙米黒馬","3|取|採|聴|材|引|さいしゅ・ちょうしゅ・しゅざい・とりひき|用点算覚力木値強","1|木|大|植|曜|馬|たいぼく・うえき・もくよう・もくば|人会気雨物林黒白","2|形|人|図|式|成|にんぎょう・ずけい・けいしき・けいせい|気口数書工公完合","3|住|移|定|所|宅|いじゅう・ていじゅう・じゅうしょ・じゅうたく|動転行食員期場自","1|女|少|男|子|王|しょうじょ・だんじょ・じょし・じょおう|年数天国玉電原様","2|地|土|各|図|球|とち・かくち・ちず・ちきゅう|曜木足自国駅合野","3|進|前|直|路|歩|ぜんしん・ちょくしん・しんろ・しんぽ|回半後日角接道散","1|町|下|港|内|長|したまち・みなとまち・ちょうない・ちょうちょう|水車山手家村駅市","2|大|広|最|会|豆|こうだい・さいだい・たいかい・だいず|場告小新高近後初","3|負|勝|抱|担|荷|しょうぶ・ほうふ・ふたん・ふか|利者手分重積出入","1|小|大|中|鳥|屋|だいしょう・ちゅうしょう・ことり・こや|会人雨空心央学本","2|西|東|関|洋|日|とうざい・かんさい・せいよう・にしび|北南京口心係太毎","3|代|時|交|表|金|じだい・こうたい・だいひょう・だいきん|間計期通換流発料","1|回|今|前|転|答|こんかい・ぜんかい・かいてん・かいとう|日年月週半後運正","2|組|番|紅|合|織|ばんぐみ・あかぐみ・くみあい・そしき|号地犬白茶葉集結","2|荷|出|入|物|台|しゅっか・にゅうか・にもつ・にだい|口場学国社動生屋","1|図|地|合|書|工|ちず・あいず・としょ・ずこう|下面球元計同体人","2|力|電|全|量|士|でんりょく・ぜんりょく・りきりょう・りきし|車気話池国校員体","3|速|急|時|報|度|きゅうそく・じそく・そくほう・そくど|行用須間計代情角","1|田|水|油|園|畑|すいでん・ゆでん・でんえん・たはた|力道平泳絵公茶麦","2|顔|笑|横|色|面|えがお・よこがお・かおいろ・がんめん|声道断長茶景地表","3|乗|試|同|車|客|しじょう・どうじょう・じょうしゃ・じょうきゃく|験食合級時電観旅","1|学|入|見|校|年|にゅうがく・けんがく・がっこう・がくねん|口場門社物本方事","1|食|夕|朝|事|品|ゆうしょく・ちょうしょく・しょくじ・しょくひん|方顔空日仕市作商","3|局|結|対|面|番|けっきょく・たいきょく・きょくめん・きょくばん|果合論象応話表順","1|間|人|昼|食|近|にんげん・ひるま・かんしょく・まぢか|気形数口前夜米外","2|雪|初|大|国|道|はつゆき・おおゆき・ゆきぐに・ゆきみち|日春夏耳会雨人空","2|温|気|常|度|泉|きおん・じょうおん・おんど・おんせん|分球力識連時角源","1|天|雨|晴|気|才|うてん・せいてん・てんき・てんさい|具雲音水空電人元","2|角|直|三|度|材|ちょっかく・さんかく・かくど・かくざい|進接前月日温毎木","3|号|信|記|外|令|しんごう・きごう・ごうがい・ごうれい|用頼念録事者海命","1|元|地|足|気|日|じもと・あしもと・げんき・がんじつ|図面球下音首先天","2|心|安|関|配|得|あんしん・かんしん・しんぱい・こころえ|全定静係節西分取","3|事|返|行|情|態|へんじ・ぎょうじ・じじょう・じたい|信品答動列間感状","1|山|火|雪|道|林|かざん・ゆきやま・やまみち・さんりん|力星口国空雲竹鉄","2|分|気|半|数|解|きぶん・はんぶん・ぶんすう・ぶんかい|温球力日年月人正","3|守|留|厳|備|衛|るす・げんしゅ・しゅび・しゅえい|学意重格冬準設防","1|目|注|科|玉|次|ちゅうもく・かもく・めだま・もくじ|文意水入学親年白","2|声|音|歌|優|援|おんせい・うたごえ・せいゆう・せいえん|楽色読手詞曲女応","3|習|予|復|慣|得|よしゅう・ふくしゅう・しゅうかん・しゅうとく|算約定活帰旧納所","1|字|漢|数|引|体|かんじ・すうじ・じびき・じたい|語文方学気式全立","3|黒|暗|漆|字|帯|あんこく・しっこく・くろじ・くろおび|算記雲器漢数地包","3|身|出|変|長|分|しゅっしん・へんしん・しんちょう・みぶん|口発場化更形校半","1|前|名|午|後|半|なまえ・ごぜん・ぜんご・ぜんはん|人所物作字門先手","2|読|音|愛|書|者|おんどく・あいどく・どくしょ・どくしゃ|楽声色情用好図記","3|対|絶|反|象|話|ぜったい・はんたい・たいしょう・たいわ|景好頂応省射現電","2|肉|牛|豚|屋|食|ぎゅうにく・ぶたにく・にくや・にくしょく|乳車汁夕本花昼和","2|引|強|吸|力|用|ごういん・きゅういん・いんりょく・いんよう|風調化気収入電使","3|育|教|飼|児|成|きょういく・しいく・いくじ・いくせい|室師科材料幼完合","1|室|教|和|内|温|きょうしつ・わしつ・しつない・しつおん|科育会食服風国気","2|交|親|社|通|換|しんこう・しゃこう・こうつう・こうかん|子友切指長員会流","3|化|変|文|石|粧|へんか・ぶんか・かせき・けしょう|身更形字章庫宝岩","1|日|休|曜|記|光|きゅうじつ・ようび・にっき・にっこう|校業止息暗電手月","2|長|校|成|所|期|こうちょう・せいちょう・ちょうしょ・ちょうき|庭内外功績人場学","3|感|予|実|想|謝|よかん・じっかん・かんそう・かんしゃ|定約算験家力空月","1|人|大|名|参|気|おとな・めいじん・にんじん・にんき|会雨学空前所物作","2|門|正|校|前|松|せいもん・こうもん・もんぜん・かどまつ|月午面式長庭内外","3|急|特|緊|行|須|とっきゅう・きんきゅう・きゅうこう・きゅうす|別長産性張密旅必","1|道|水|歩|具|路|すいどう・ほどう・どうぐ・どうろ|泳平玉田行数文車","2|近|最|付|所|道|さいきん・ふきん・きんじょ・ちかみち|大高新初録属場水","3|業|卒|職|務|績|そつぎょう・しょくぎょう・ぎょうむ・ぎょうせき|員場人種事公成実","1|下|地|天|車|校|ちか・てんか・げしゃ・げこう|図上面球気才空電","2|台|舞|屋|所|風|ぶたい・やたい・だいどころ・たいふう|曲上根内外場住春","3|決|解|対|心|算|かいけつ・たいけつ・けっしん・けっさん|答説散象応話中暗","1|歌|校|短|声|手|こうか・たんか・うたごえ・かしゅ|長庭内外文気所期","2|友|親|学|人|達|しんゆう・がくゆう・ゆうじん・ともだち|子切指校年生名上","3|港|空|開|町|湾|くうこう・かいこう・みなとまち・こうわん|気白手始店発下海","1|場|工|広|所|面|こうじょう・ひろば・ばしょ・ばめん|事業具学間大住地","2|通|交|普|学|信|こうつう・ふつう・つうがく・つうしん|換流番及入見自発","3|指|薬|中|定|導|くすりゆび・なかゆび・してい・しどう|局品草心央学安主","1|川|小|谷|上|岸|おがわ・たにがわ・かわかみ・かわぎし|石鳥屋雨間学海地","2|線|直|曲|路|香|ちょくせん・きょくせん・せんろ・せんこう|角接前名目芸道水","3|主|地|家|食|語|じぬし・やぬし・しゅしょく・しゅご|面下球族庭賃昼英","1|生|学|一|活|物|がくせい・いっしょう・せいかつ・せいぶつ|校年力者番人回日","2|竹|青|若|林|馬|あおだけ・わかたけ・ちくりん・たけうま|空年春葉者草手白","3|終|最|始|点|了|さいしゅう・しじゅう・しゅうてん・しゅうりょう|近高大初発業満完","1|年|来|少|上|中|らいねん・しょうねん・としうえ・ねんじゅう|月週日春女数客水","2|岩|溶|砂|石|場|ようがん・さがん・がんせき・いわば|液解糖浜漠宝広工","3|表|発|代|情|紙|はっぴょう・だいひょう・ひょうじょう・ひょうし|電見売金用理愛手","1|気|天|元|分|温|てんき・げんき・きぶん・きおん|空文国才日年手金","2|首|足|手|都|輪|あしくび・てくび・しゅと・くびわ|元音跡先紙袋品車","3|送|輸|回|迎|料|ゆそう・かいそう・そうげい・そうりょう|出入収答転数歓材","1|計|時|合|画|算|とけい・ごうけい・けいかく・けいさん|間代期同図体予暗","1|粉|米|花|雪|末|こめこ・かふん・こなゆき・ふんまつ|国粒作屋火見束園","2|義|正|講|務|理|せいぎ・こうぎ・ぎむ・ぎり|月面直午師座習演","3|功|成|年|績|労|せいこう・ねんこう・こうせき・こうろう|長立果人代間末金","3|側|外|片|面|近|そとがわ・かたがわ・そくめん・そっきん|国出食見手方道足","1|材|人|食|料|木|じんざい・しょくざい・ざいりょう・ざいもく|気口生形品事器堂","1|防|予|消|水|音|よぼう・しょうぼう・ぼうすい・ぼうおん|定算習約火化費去","3|証|保|検|明|書|ほしょう・けんしょう・しょうめい・しょうしょ|育温安険査討索出","2|影|人|面|響|絵|ひとかげ・おもかげ・えいきょう・かげえ|気口生形積会談接","2|念|記|残|願|頭|きねん・ざんねん・ねんがん・ねんとう|事録者号業高暑雪","1|圧|気|水|力|縮|きあつ・すいあつ・あつりょく・あっしゅく|分温体象田車泳道","3|借|貸|拝|家|用|たいしゃく・はいしゃく・しゃくや・しゃくよう|与出見読礼受観活","1|現|表|出|在|実|ひょうげん・しゅつげん・げんざい・げんじつ|面紙情示口発場席","1|額|金|半|面|縁|きんがく・はんがく・がくめん・がくぶち|魚色庫属分年日島","2|環|循|一|境|状|じゅんかん・いっかん・かんきょう・かんじょう|生回日部人年度番","3|針|方|秒|金|路|ほうしん・びょうしん・はりがね・しんろ|向法角言速面式位","3|論|結|議|文|理|けつろん・ぎろん・ろんぶん・ろんり|果局婚合題事会長","1|陸|内|着|地|上|ないりく・ちゃくりく・りくち・りくじょう|部容科側物席色手","2|状|現|賞|態|況|げんじょう・しょうじょう・じょうたい・じょうきょう|在金場象品味行与","1|給|月|時|食|水|げっきゅう・じきゅう・きゅうしょく・きゅうすい|光末見曜日計間刻","2|象|印|気|徴|牙|いんしょう・きしょう・しょうちょう・ぞうげ|刷紙章字分温力体","3|例|先|実|外|文|せんれい・じつれい・れいがい・れいぶん|生頭週日験力行家","1|加|追|参|工|点|ついか・さんか・かこう・かてん|記伸求考観道大満","2|続|連|接|出|行|れんぞく・せつぞく・ぞくしゅつ・ぞっこう|絡休合想近点着客","2|確|正|的|認|実|せいかく・てきかく・かくにん・かくじつ|月面直午中解常式","3|樹|植|果|木|皮|しょくじゅ・かじゅ・じゅもく・じゅひ|物林民実肉汁糖草","2|型|金|原|紙|番|かながた・げんけい・かたがみ・かたばん|魚庫属色因料作点","1|関|玄|機|係|心|げんかん・きかん・かんけい・かんしん|米人妙械能会体種","2|約|予|節|束|分|よやく・せつやく・やくそく・やくぶん|定算習報目水電句","2|容|内|美|器|積|ないよう・びよう・ようき・ようせき|外側科部術人化点","3|背|猫|上|景|中|ねこぜ・うわぜい・はいけい・せなか|舌下空着達手陸級","2|卵|産|鶏|白|黄|さんらん・けいらん・らんぱく・らんおう|業物地出肉舎純紅","3|液|血|溶|体|晶|けつえき・ようえき・えきたい・えきしょう|圧管色統解岩接質","2|効|有|特|果|率|ゆうこう・とっこう・こうか・こうりつ|名料利無別急色産","1|成|完|達|功|長|かんせい・たっせい・せいこう・せいちょう|全了食走人者筆社","3|準|基|標|備|急|きじゅん・ひょうじゅん・じゅんび・じゅんきゅう|本地金礎識語高的","1|規|新|定|則|模|しんき・じょうぎ・きそく・きぼ|年聞車作休日員期","1|布|毛|配|地|団|もうふ・はいふ・ぬのじ・ふとん|糸皮筆玉達分色線","2|利|有|便|用|益|ゆうり・べんり・りよう・りえき|名料効無乗宜活収","3|舞|乱|演|台|踊|らんぶ・えんぶ・ぶたい・ぶよう|雑用立数技奏出説","2|賞|鑑|受|状|味|かんしょう・じゅしょう・しょうじょう・しょうみ|定識験付信領注講","3|量|分|重|産|販|ぶんりょう・じゅうりょう・りょうさん・りょうはん|野担配解力点大心","1|季|四|雨|節|語|しき・うき・きせつ・きご|角方月国天具音雲","2|視|重|無|野|点|じゅうし・むし・しや・してん|量大心要料理地事","3|句|文|俳|点|集|もんく・はいく・くてん・くしゅう|化字学章優人書法","2|判|評|審|断|子|ひょうばん・しんぱん・はんだん・はんこ|価論点語査議理美","1|産|生|特|地|業|せいさん・とくさん・さんち・さんぎょう|活命徒物別急色技","3|略|省|概|語|図|しょうりゃく・がいりゃく・りゃくご・りゃくず|力庁察要念算説観","2|香|線|芳|水|料|せんこう・ほうこう・こうすい・こうりょう|路分図形名給飲材","2|歴|履|学|史|代|りれき・がくれき・れきし・れきだい|修物問者校生科力","1|選|当|予|手|考|とうせん・よせん・せんしゅ・せんこう|日時番地定算習報","3|脳|頭|大|波|裏|ずのう・だいのう・のうは・のうり|上部金皮学会空切","1|低|高|最|温|下|こうてい・さいてい・ていおん・ていか|校原台速初後近大","2|求|要|追|人|職|ようきゅう・ついきゅう・きゅうじん・きゅうしょく|点素約旨加記伸跡","3|景|背|光|気|観|はいけい・こうけい・けいき・けいかん|中骨後広線年速源","3|格|資|価|式|差|しかく・かかく・かくしき・かくさ|料源金本値質産材","1|底|海|靴|力|辺|かいてい・くつぞこ・そこぢから・ていへん|岸外草洋下川実近","2|導|指|誘|入|線|しどう・ゆうどう・どうにゅう・どうせん|先名定示惑発因致","2|差|時|落|異|額|じさ・らくさ・さい・さがく|間計刻代葉下第語","2|唱|合|独|歌|和|がっしょう・どくしょう・しょうか・しょうわ|格計図同立自身学","3|達|上|発|筆|者|じょうたつ・はったつ・たっぴつ・たっしゃ|下着空手車表見明","1|設|建|施|計|備|けんせつ・しせつ・せっけい・せつび|物築材前工行策主","1|器|楽|食|用|具|がっき・しょっき・きよう・きぐ|曲園団屋事品堂物","3|志|有|意|望|願|ゆうし・いし・しぼう・しがん|名料効無見味外識","3|旗|校|白|手|色|こうき・しろはた・きしゅ・はたいろ|長庭舎内米鳥紙馬","2|腕|右|手|章|力|みぎうで・しゅわん・わんしょう・わんりょく|側折端紙足首品本","1|塩|岩|食|水|味|がんえん・しょくえん・しおみず・しおあじ|石山場屋事品器堂","1|松|門|赤|林|葉|かどまつ・あかまつ・まつばやし・まつば|前番出柱字道色飯","3|給|支|供|料|油|しきゅう・きょうきゅう・きゅうりょう・きゅうゆ|店出配度持物用養","2|評|好|書|価|判|こうひょう・しょひょう・ひょうか・ひょうばん|調意感機店道類面","1|積|面|体|雪|極|めんせき・たいせき・せきせつ・せっきょく|会白談接力育温重","2|連|関|一|絡|休|かんれん・いちれん・れんらく・れんきゅう|係心節東生回日部","3|需|内|特|要|給|ないじゅ・とくじゅ・じゅよう・じゅきゅう|容科側部別急色産","2|潮|満|干|風|時|まんちょう・かんちょう・しおかぜ・しおどき|点足月員物草渉支","3|鋼|鉄|製|板|材|てっこう・せいこう・こうはん・こうざい|道棒分橋品法作造","1|養|栄|休|分|育|えいよう・きゅうよう・ようぶん・よういく|光誉華転日校業息","1|製|木|手|品|造|もくせい・てせい・せいひん・せいぞう|材曜工目紙足首袋","3|帯|地|熱|状|域|ちたい・ねったい・たいじょう・たいいき|図下面球気心湯量","2|質|品|性|問|量|ひんしつ・せいしつ・しつもん・しつりょう|物種名数格能別分","2|認|確|公|識|定|かくにん・こうにん・にんしき・にんてい|実率保信園平開式","1|順|手|筆|番|調|てじゅん・ひつじゅん・じゅんばん・じゅんちょう|紙首品足記者先算","3|銅|青|赤|像|線|せいどう・しゃくどう・どうぞう・どうせん|空年葉春字道飯色","1|映|反|上|画|像|はんえい・じょうえい・えいが・えいぞう|対省復応下達空着","2|測|計|観|定|量|けいそく・かんそく・そくてい・そくりょう|画算器時光客察点","3|眼|肉|近|科|鏡|にくがん・きんがん・がんか・めがね|体食屋声所年道代","3|砂|土|黄|糖|漠|どしゃ・こうさ・さとう・さばく|地曜木台色金身黒","1|灯|電|街|台|油|でんとう・がいとう・とうだい・とうゆ|車話気池路角道頭","2|限|制|無|界|定|せいげん・むげん・げんかい・げんてい|度作服約料理事地","3|誌|日|雑|面|上|にっし・ざっし・しめん・しじょう|本記光曜草音用貨","1|芸|工|陶|人|名|こうげい・とうげい・げいにん・げいめい|事場夫作器業職有","1|賞|入|大|味|品|にゅうしょう・たいしょう・しょうみ・しょうひん|学場口院会切空雨","2|議|会|協|題|事|かいぎ・きょうぎ・ぎだい・ぎじ|社場費員力調同定","3|展|発|進|示|望|はってん・しんてん・てんじ・てんぼう|表明見学歩路指希","1|熱|電|情|気|湯|でんねつ・じょうねつ・ねっき・ねっとう|車話力池報緒景勢","3|縮|短|圧|小|尺|たんしゅく・あっしゅく・しゅくしょう・しゅくしゃく|所期歌編力倒勝着","2|価|定|評|格|値|ていか・ひょうか・かかく・かち|期休日員判論点語","1|機|危|動|械|能|きき・どうき・きかい・きのう|険害急地物作画力","2|格|合|性|好|別|ごうかく・せいかく・かっこう・かくべつ|計唱図同質能差分","1|報|情|予|告|道|じょうほう・よほう・ほうこく・ほうどう|熱景緒勢定算習約","3|奏|演|伴|者|法|えんそう・ばんそう・そうしゃ・そうほう|技劇出説走侶芸目","3|辞|答|祝|書|典|とうじ・しゅくじ・じしょ・じてん|案弁日福電賀古国","1|観|外|景|光|客|がいかん・けいかん・かんこう・かんきゃく|国食出部気色品勝","1|貨|金|銀|物|車|きんか・ぎんか・かもつ・かしゃ|魚額庫属行河紙賞","2|復|回|往|習|元|かいふく・おうふく・ふくしゅう・ふくげん|転答数覧来路年診","3|酸|炭|乳|素|味|たんさん・にゅうさん・さんそ・さんみ|火化鉱歯牛児液風","1|劇|喜|演|場|団|きげき・えんげき・げきじょう・げきだん|色技奏芸説習目歌","3|識|知|常|別|者|ちしき・じょうしき・しきべつ・しきしゃ|恵人事能温時連夏","1|印|目|消|刷|象|めじるし・けしいん・いんさつ・いんしょう|玉薬的標火化費去","2|編|長|短|集|成|ちょうへん・たんぺん・へんしゅう・へんせい|所男女期気縮完調","2|解|理|分|答|決|りかい・ぶんかい・かいとう・かいけつ|由科想論野量担配","3|漁|大|豊|業|船|たいりょう・ほうりょう・ぎょぎょう・ぎょせん|雨会学切富作年満","1|別|区|特|紙|名|くべつ・とくべつ・べっし・べつめい|分間画域急色産技","1|割|分|役|合|引|ぶんかつ・やくわり・わりあい・わりびき|野量担配者所場目","1|良|改|不|好|質|かいりょう・ふりょう・りょうこう・りょうしつ|正札行造安満足明","3|販|通|再|売|路|つうはん・さいはん・はんばい・はんろ|学行信知会生開来","1|卒|高|大|業|園|こうそつ・だいそつ・そつぎょう・そつえん|校原台速会切空雨","2|能|可|才|力|率|かのう・さいのう・のうりょく・のうりつ|否決変視気女知色","3|網|漁|金|戸|目|ぎょもう・かなあみ・あみど・あみめ|業船師港魚庫属色","3|幕|字|閉|内|間|じまく・へいまく・まくうち・まくあい|体数形画鎖案仲時","2|願|出|志|書|望|しゅつがん・しがん・がんしょ・がんぼう|発口席場向士辞失","1|満|不|円|月|点|ふまん・えんまん・まんげつ・まんてん|足便安明形周柱高","1|末|週|年|日|尾|しゅうまつ・ねんまつ・まつじつ・まつび|間刊休代長内始齢","3|骨|背|鉄|格|太|せぼね・てっこつ・こっかく・ほねぶと|中景後広道板棒分","2|静|安|冷|止|脈|あんせい・れいせい・せいし・じょうみゃく|全心定息水房気風","3|領|受|要|収|域|じゅりょう・ようりょう・りょうしゅう・りょういき|験付賞信点素約旨","3|梅|紅|白|雨|林|こうばい・はくばい・つゆ・ばいりん|葉茶花色鳥米馬紙","2|財|家|私|産|布|かざい・しざい・ざいさん・さいふ|族事具庭立服物用","3|納|収|滞|得|豆|しゅうのう・たいのう・なっとく・なっとう|入穫益集在留空支","2|便|郵|船|利|乗|ゆうびん・ふなびん・べんり・びんじょう|送政舶長体内旅員","2|許|免|特|可|容|めんきょ・とっきょ・きょか・きょよう|除税状責別急色産","1|演|公|出|技|奏|こうえん・しゅつえん・えんぎ・えんそう|園平開式口発場席","3|郷|故|帰|土|里|こきょう・ききょう・きょうど・きょうり|事意障本国省路宅","2|過|通|経|去|程|つうか・けいか・かこ・かてい|学行信知済験営路","2|賃|家|運|金|貸|やちん・うんちん・ちんぎん・ちんたい|族事具庭動転営送","3|燃|不|可|料|焼|ふねん・かねん・ねんりょう・ねんしょう|足便安明能決変否","1|菜|野|白|園|食|やさい・はくさい・さいえん・さいしょく|球原山外米紙鳥雪","2|統|伝|系|一|計|でんとう・けいとう・とういつ・とうけい|言記達説列図時譜","1|料|材|無|理|金|ざいりょう・むりょう・りょうり・りょうきん|木質量事人色限線","3|座|星|講|席|標|せいざ・こうざ・ざせき・ざひょう|空雲団図師演習義","1|録|記|付|音|画|きろく・ふろく・ろくおん・ろくが|事号念者近属着加","3|我|自|無|慢|流|じが・むが・がまん・がりゅう|分動然由料理人色","2|性|個|女|格|能|こせい・じょせい・せいかく・せいのう|人別室数子王優神","2|職|就|転|業|場|しゅうしょく・てんしょく・しょくぎょう・しょくば|寝任学航校作居送","1|航|運|出|海|空|うんこう・しゅっこう・こうかい・こうくう|動転河送発入口場","3|綿|木|真|花|糸|もめん・まわた・めんか・めんし|材曜工目実空夏心","1|種|品|各|類|目|ひんしゅ・かくしゅ・しゅるい・しゅもく|物質名数地国自駅","3|境|環|国|界|内|かんきょう・こっきょう・きょうかい・けいだい|状語旗土産立家際","2|著|名|共|者|作|めいちょ・きょうちょ・ちょしゃ・ちょさく|前札物人同通感有","3|素|水|酸|直|材|すいそ・さんそ・すなお・そざい|田泳道車性味化欠","2|断|判|決|面|水|はんだん・けつだん・だんめん・だんすい|定明別子心勝算着","1|夢|初|正|中|想|はつゆめ・まさゆめ・むちゅう・むそう|日夏耳雪月直解面","3|収|回|吸|入|穫|かいしゅう・きゅうしゅう・しゅうにゅう・しゅうかく|転答数覧引水着気","2|構|機|結|造|成|きこう・けっこう・こうぞう・こうせい|会能械体果局婚合","1|達|友|配|人|成|ともだち・はいたつ・たつじん・たっせい|情好愛形分布色線","3|離|距|分|陸|島|きょり・ぶんり・りりく・りとう|量配解類大上半散","1|果|成|結|物|実|せいか・けっか・くだもの・かじつ|長功合局植本食真","2|技|実|競|術|能|じつぎ・きょうぎ・ぎじゅつ・ぎのう|験力行家走争馬泳","2|設|開|新|置|定|かいせつ・しんせつ・せっち・せってい|始店会放年聞車作","3|訳|通|翻|語|文|つうやく・ほんやく・やくご・やくぶん|学信行案意国英和","1|壁|外|土|紙|画|がいへき・つちかべ・かべがみ・へきが|国食出部地木曜台","1|牧|遊|放|場|草|ゆうぼく・ほうぼく・ぼくじょう・ぼくそう|具覧歩泳送出広流","3|輪|指|車|唱|郭|ゆびわ・しゃりん・りんしょう・りんかく|先名定示道庫体内","1|試|入|追|合|験|にゅうし・ついし・しあい・しけん|学場口院加記伸求","2|造|製|構|船|花|せいぞう・こうぞう・ぞうせん・ぞうか|品法作鉄成想図内","3|航|就|欠|路|行|しゅうこう・けっこう・こうろ・こうこう|職学寝任点席場員","1|案|名|提|内|外|めいあん・ていあん・あんない・あんがい|前札物人出供示携","1|結|団|連|果|局|だんけつ・れんけつ・けっか・けっきょく|体長地員絡続休日","3|照|日|対|明|合|にっしょう・たいしょう・しょうめい・しょうごう|本光記曜面象話応","2|備|準|設|品|考|じゅんび・せつび・びひん・びこう|急則拠計定置立営","1|景|夜|風|色|品|やけい・ふうけい・けしき・けいひん|空中道間雨速船車","3|装|衣|服|置|飾|いしょう・ふくそう・そうち・そうしょく|食類料用従地配位","2|延|遅|順|長|期|ちえん・じゅんえん・えんちょう・えんき|刻速番調序位路守","2|輸|運|空|血|出|うんゆ・くうゆ・ゆけつ・ゆしゅつ|動命河航港気白手","1|鏡|眼|手|台|餅|めがね・てかがみ・きょうだい・かがみもち|科球前光紙足首品","3|簡|書|木|単|略|しょかん・もっかん・かんたん・かんりゃく|店道類物曜材工目","2|制|体|強|度|服|たいせい・きょうせい・せいど・せいふく|育温力重風化弱調","3|態|状|生|度|勢|じょうたい・せいたい・たいど・たいせい|況活命徒産物年月","1|節|季|関|分|約|きせつ・かんせつ・せつぶん・せつやく|語刊係心東西門連","2|営|経|運|業|利|けいえい・うんえい・えいぎょう・えいり|済験由過動転河送","2|信|送|受|頼|念|そうしん・じゅしん・しんらい・しんねん|金別料迎験付話賞","3|磁|青|電|石|場|せいじ・でんじ・じしゃく・じば|空年葉春車話気池","2|浴|入|温|室|衣|にゅうよく・おんよく・よくしつ・ゆかた|学場口院水度泉風","1|初|最|年|日|雪|さいしょ・ねんしょ・しょにち・はつゆき|高低近後末間長内","3|類|人|種|似|別|じんるい・しゅるい・るいじ・るいべつ|気口生形目子族名","2|告|予|忠|白|知|よこく・ちゅうこく・こくはく・こくち|算習報約実義心犬","1|窓|車|同|口|際|しゃそう・どうそう・まどぐち・まどぎわ|道輪内体時級意年","3|床|起|温|下|屋|きしょう・おんしょう・ゆかした・とこや|立点源業度泉風室","3|版|出|初|画|権|しゅっぱん・しょはん・はんが・はんけん|口発場席日夏耳雪","2|講|受|開|師|座|じゅこう・かいこう・こうし・こうざ|験付賞信始店会放","1|優|俳|声|勝|先|はいゆう・せいゆう・ゆうしょう・ゆうせん|句人量色楽援明帯","1|団|集|楽|体|地|しゅうだん・がくだん・だんたい・だんち|合中会計器園曲屋","1|愛|親|友|情|犬|しんあい・ゆうあい・あいじょう・あいけん|子切指族人達好交","3|鉱|鉄|採|山|物|てっこう・さいこう・こうざん・こうぶつ|道板棒分用点集取","3|査|調|検|定|証|ちょうさ・けんさ・さてい・さしょう|子味理節討索出品","2|筋|鉄|腹|肉|道|てっきん・ふっきん・きんにく・すじみち|橋板棒分部巻式車","2|席|出|着|順|上|しゅっせき・ちゃくせき・せきじゅん・せきじょう|入口発場地手物陸","3|技|特|球|師|量|とくぎ・きゅうぎ・ぎし・ぎりょう|別急色産場体根速","1|情|友|表|報|熱|ゆうじょう・ひょうじょう・じょうほう・じょうねつ|達好人愛面紙示現","2|適|快|最|当|度|かいてき・さいてき・てきとう・てきど|活晴調感初後近高","2|資|投|物|料|源|とうし・ぶっし・しりょう・しげん|票書入手語理体価","1|宅|自|帰|配|地|じたく・きたく・たくはい・たくち|分動然由国省路郷","3|縁|血|無|側|日|けつえん・むえん・えんがわ・えんにち|液圧管統料理地事","1|説|小|伝|明|得|しょうせつ・でんせつ・せつめい・せっとく|学鳥雨川言統記達","2|検|点|探|査|討|てんけん・たんけん・けんさ・けんとう|数火灯線求索究偵","3|因|原|要|果|数|げんいん・よういん・いんが・いんすう|料作理則素約旨求","2|接|直|面|近|客|ちょくせつ・めんせつ・せっきん・せっきゃく|線前後通積会談白","3|群|大|魚|島|衆|たいぐん・ぎょぐん・ぐんとう・ぐんしゅう|空会学切肉介類屋","1|祖|先|元|父|母|せんぞ・がんそ・そふ・そぼ|生頭週日気年手金","2|標|目|座|本|識|もくひょう・ざひょう・ひょうほん・ひょうしき|印薬的玉席長談右","1|信|自|通|号|用|じしん・つうしん・しんごう・しんよう|分動然由学行路知","3|札|改|名|束|所|かいさつ・なふだ・さつたば・ふだしょ|正良行造前物人作","2|段|値|手|差|落|ねだん・しゅだん・だんさ・だんらく|札紙足首品本前袋","1|芸|手|園|術|能|しゅげい・えんげい・げいじゅつ・げいのう|紙品足首児長内庭","3|鉛|亜|黒|筆|色|あえん・こくえん・えんぴつ・なまりいろ|流種板字豆猫星帯","1|糖|黒|砂|分|度|こくとう・さとう・とうぶん・とうど|板字豆猫山場金地","2|健|保|強|康|全|ほけん・きょうけん・けんこう・けんぜん|育温安険力風火弱","3|率|確|能|直|先|かくりつ・のうりつ・そっちょく・そっせん|認実定保力面動楽","2|管|配|血|理|制|はいかん・けっかん・かんり・かんせい|達布分列液圧色統","3|冷|寒|空|水|房|かんれい・くうれい・れいすい・れいぼう|気風色波港中手白","1|河|銀|運|口|川|ぎんが・うんが・かこう・かせん|行貨色紙動転営送","1|宝|国|家|石|物|こくほう・かほう・ほうせき・たからもの|語旗内外族事具庭"];
(() => {
  const $ = id=>document.getElementById('nt-'+id);
  const {day,date,key,label,round} = Noutore;
  const today = ()=>Soli.archive ? Date.parse(Soli.archive)/86400000 : day(Date.now());  
  const make = (n,extra=0)=>round(n,extra,kanjiRows);
  const board = $('board'), note = $('note'), next = $('next'), calendar = $('calendar');
  const stampKey = 'solicards-noutore-'+Soli.edition+'-stats';
  Soli.store.register(stampKey,a=>Array.isArray(a) && a.every(s=>typeof s==='string' && /^\d{4}-\d\d-\d\d$/.test(s)));
  const stamps = ()=>JSON.parse(Soli.store.getItem(stampKey)||'[]');
  let n=today(), serial=0, step=0, data, ended, hint, reveal, month, savedStep=0;
  let started,interval;
  const {tasks:names} = JSON.parse(document.getElementById('cfg').textContent).t;
  const letters = [...'アイウエ'];
  const button = (text,i)=>`<button data-index="${i}">${text}</button>`;
  const group = (cells,kind)=>`<div class="nt-${kind}">${cells.map(button).join('')}</div>`;
  const figures = ['●','▲','■'];
  const line = (a,b,value)=>`<div><b>${figures[a]}</b>＋<b>${figures[b]}</b>＝<strong>${value}</strong></div>`;
  function sumLines({clues:[x,y,z],answer},show) {
    return `<div class="nt-sum">${line(0,0,x)+line(0,1,y)+line(1,2,z)+line(2,0,show?answer:'？')}</div>`;
  }
  function compounds(k,show) {
    return '<div class="nt-words">'+k.clues.map((c,i)=>{
      const gap='<b>'+(show?k.answer:'□')+'</b>';
      return '<div>'+(i<2?c+gap:gap+c)+(show?'<small>'+k.readings[i]+'</small>':'')+'</div>';
    }).join('')+'</div>';
  }
  function figure(s) {
    const rows = s.match(/.{4}/g).map(row=>[...row].map(c=>['空白','黒','白い点'][c]).join('、')).join('。');
    return `<span class="nt-shape" role="img" aria-label="上の段から、${rows}">${[...s].map(c=>'<i data-fill="'+c+'"></i>').join('')}</span>`;
  }
  const direction = turn=>turn.turns===1?'右':'左';
  const position = i=>(Math.floor(i/4)+1)+'段目、左から'+(i%4+1)+'番目';
  const chosen = i=>board.querySelector('[data-index="'+i+'"]');
  const unlight = ()=>board.querySelector('.nt-lit')?.classList.remove('nt-lit');
  function clock() {
    const s=Math.floor((performance.now()-started)/1000);
    Soli.write($('watch'),Math.floor(s/60)+'分'+String(s%60).padStart(2,'0')+'秒');
  }
  function timing(on) {
    clearInterval(interval);
    $('watch').hidden=!on;
    $('time').setAttribute('aria-pressed',on);
    $('time').textContent=on?'計測をやめる':'時間を計る';
    if (on) {
      started=performance.now();
      clock();
      interval=setInterval(clock,1000);
    }
  }
  $('time').onclick=()=>timing($('watch').hidden);
  function showMonth(value) {
    month=new Date(Date.UTC(value.getUTCFullYear(),value.getUTCMonth(),1));
    const year=month.getUTCFullYear(), m=month.getUTCMonth();
    const seen=new Set(stamps());
    $('month').textContent=year+'年'+(m+1)+'月';
    $('forward').disabled=month>=new Date(Date.UTC(date(n).getUTCFullYear(),date(n).getUTCMonth(),1));
    const cells=[...'日月火水木金土'].map(c=>'<strong>'+c+'</strong>');
    for (let i=0;i<month.getUTCDay();i++) cells.push('<span></span>');
    for (let i=1;i<=new Date(Date.UTC(year,m+1,0)).getUTCDate();i++) {
      const current=month.getTime()/86400000+i-1;
      const done=seen.has(key(current));
      cells.push(`<span${current===n?' aria-current="date"':''}><b${done?' class="nt-stamp" aria-label="'+i+'日、済み"':''}>${i}</b></span>`);
    }
    $('days').innerHTML=cells.join('');
  }
  const moveMonth=by=>showMonth(new Date(Date.UTC(month.getUTCFullYear(),month.getUTCMonth()+by,1)));
  $('prev').onclick=()=>moveMonth(-1);
  $('forward').onclick=()=>moveMonth(1);
  function stamp() {
    if (!serial) Soli.finish('noutore',n===today()?Soli.dealDate():key(n));  
    const dates = new Set(stamps());
    dates.add(key(n));
    const local=Soli.store.setItem(stampKey,JSON.stringify([...dates]))!==false;
    $('local').textContent=local?'このブラウザに記録しました。':'このページを閉じると記録は消えます。';
    showMonth(date(n));
    calendar.open=true;
    clearInterval(interval);
    $('time').hidden=true;
  }
  function progress() {
    [...$('steps').children].forEach((el,i)=>{
      el.className=i<step || i===step && ended?'nt-stamp':'';
      el.setAttribute('aria-label',(i+1)+'問目、'+names[i]+(el.className?'、済み':''));
      if (i===step) el.setAttribute('aria-current','step');
      else el.removeAttribute('aria-current');
    });
  }
  function finish(reason) {
    Soli.told?.(true);
    ended=true;
    progress();
    for (const cell of board.querySelectorAll('button')) cell.disabled=true;
    $('hint').hidden=$('show').hidden=true;
    note.textContent=reason;
    next.hidden=false;
    next.textContent=step===4?'別の5問':'次へ　'+names[step+1];
    if (step===4) {
      stamp();
      note.textContent+='　今日のスタンプがつきました。';
    }
    if (Soli.keyboard) next.focus({preventScroll:true});
    const edge=(step===4?calendar:next).getBoundingClientRect().bottom;
    if (edge>innerHeight) {
       
      const room=(step===4?note:$('paper')).getBoundingClientRect().top;
      scrollBy(0,Math.min(edge-innerHeight+8,Math.max(room-8,0)));
    }
  }
  function choice(answer,explain) {
    reveal=()=>{
      chosen(answer).classList.add('nt-right');
      finish(explain());
    };
    return i=>{
      if (i===answer) return reveal();
      chosen(i).classList.add('nt-wrong');
      note.textContent='もう一度選んでみてください。';
    };
  }
  function calculation({sum:s}) {
    $('task').textContent='同じ形は同じ数です。最後の答えは？';
    board.innerHTML=sumLines(s,false)+group(s.choices,'answers');
    hint=()=>chosen(s.choices.indexOf(s.answer));
    return choice(s.choices.indexOf(s.answer),()=>{
      board.querySelector('.nt-sum > div:last-child strong').textContent=s.answer;
      const [a,b,c]=s.values;
      return `●は${a}、▲は${b}、■は${c}。最後は${c}＋${a}＝${s.answer}です。`;
    });
  }
  function characters({kanji:k}) {
    $('task').textContent='四つの□に共通する漢字はどれ？';
    board.innerHTML=compounds(k,false)+group(k.choices,'kanji');
    hint=()=>chosen(k.choices.indexOf(k.answer));
    return choice(k.choices.indexOf(k.answer),()=>{
      board.firstElementChild.outerHTML=compounds(k,true);
      return '「'+k.answer+'」で四つの熟語ができました。';
    });
  }
  function memory({pairs}) {
    $('task').textContent='二つずつめくって、同じ数字を探します。';
    board.innerHTML=group(pairs.map(()=>'？'),'pairs');
    const cells=[...board.querySelectorAll('button')], matched=new Set();
    let open=[];
    function display(i,up) {
      const cell=cells[i];
      cell.textContent=up?pairs[i]:'？';
      cell.classList.toggle('nt-open',up);
      cell.setAttribute('aria-label',position(i)+(up?'、'+pairs[i]:'、裏向き'));
    }
    cells.forEach((_,i)=>display(i,false));
    Soli.gridKeys(board,cells,4);
    hint=()=>{
      const i=open.length===1 ? open[0] : pairs.findIndex((v,j)=>!matched.has(j));
      return cells[open.length===1 ? pairs.findIndex((v,k)=>k!==i && v===pairs[i]) : i];
    };
    reveal=null;
    return i=>{
      if (matched.has(i)) return;
      if (open.length===2) {
        open.forEach(j=>display(j,false));
        open=[];
      }
      if (open.includes(i)) return;
      display(i,true);
      open.push(i);
      if (open.length===1) note.textContent='もう一つめくってください。';
      else if (pairs[i]!==pairs[open[0]]) note.textContent='場所を覚えたら、次のマスをどうぞ。';
      else {
        for (const j of open) {
          matched.add(j);
          cells[j].classList.add('nt-right');
          cells[j].setAttribute('aria-disabled','true');
        }
        open=[];
        if (matched.size===pairs.length) finish('同じ数字が6組そろいました。');
        else note.textContent=pairs[i]+'と'+pairs[i]+'がそろいました。';
      }
    };
  }
  function rotation({turn:t}) {
    $('task').textContent='見本を'+direction(t)+'に90度回すと、どの図になる？';
    board.innerHTML=figure(t.tiles[0])+group(t.choices.map((s,i)=>letters[i]+figure(s)),'turns');
    const point=t.choices[t.correct].indexOf('2');
    hint=()=>chosen(t.correct);
    return choice(t.correct,()=>'「'+letters[t.correct]+'」です。白い点は'+position(point)+'に移ります。');
  }
  function order({numbers}) {
    board.innerHTML=group(numbers,'numbers');
    Soli.gridKeys(board,[...board.querySelectorAll('button')],5);
    let value=1;
    const ask=()=>$('task').textContent='1から25まで順に。次は「'+value+'」です。';
    ask();
    hint=()=>chosen(numbers.indexOf(value));
    reveal=null;
    return i=>{
      if (numbers[i]!==value) {
        note.textContent='次は「'+value+'」を押してください。';
        return;
      }
      chosen(i).classList.add('nt-right');
      chosen(i).setAttribute('aria-disabled','true');
      if (value===25) {
        $('task').textContent='1から25まで順に押せました。';
        finish('これで5問、終わりです。');
      } else {
        value++;
        note.textContent='';
        ask();
        Soli.speak($('task').textContent);
      }
    };
  }
  function play(i,initial=false) {
    Soli.round?.();
    step=i;
    if (!serial) savedStep=i;
    ended=false;
    progress();
    note.textContent='';
    next.hidden=true;
    $('date').textContent=serial?'別の5問':label(n);
    $('today').setAttribute('aria-pressed',!serial && !Soli.archive);
    $('hint').hidden=false;
    $('paper').dataset.step=i;
    const take=[calculation,characters,memory,rotation,order][i](data);
    board.onclick=e=>{
      const cell=e.target.closest('button');
      if (!cell || ended) return;
      Soli.played();
      unlight();
      take(Number(cell.dataset.index));
    };
    $('show').hidden=!reveal;
    $('show').onclick=reveal && (()=>{ Soli.round?.(); reveal(); });
     
    $('hint').onclick=()=>{
      const cell=hint();
      unlight(); cell.classList.add('nt-lit');
      Soli.speak(cell.getAttribute('aria-label')||cell.textContent);
      Soli.hintFocus(cell);
    };
    if (!initial) {
      if (Soli.keyboard) $('task').focus({preventScroll:true});
      $('paper').scrollIntoView({block:'nearest'});
    }
  }
  let extra=0;
  function start(more,initial=false) {
    if (n!==today()) {n=today(); savedStep=extra=0;}
    serial=more?++extra:0;
    data=make(n,serial);
    calendar.open=false;
    showMonth(date(n));
    $('time').hidden=false;
    timing(!$('watch').hidden);
    play(more?0:savedStep,initial);
  }
  document.getElementById('new').onclick=()=>start(true);
  $('today').onclick=()=>{
    if(Soli.archive) location.assign(location.pathname);
    else if(serial || n!==today()) start(false);
  };
  next.onclick=()=>step===4?start(true):play(step+1);
  document.addEventListener('visibilitychange',()=>{
    if (!document.hidden && n!==today()) start(false);
  });
  start(false,true);

  function sheet(n,{sum,kanji,pairs,turn,numbers},show) {
    const grid=(values,width)=>`<div class="nt-grid-${width}">${values.map(v=>'<span>'+v+'</span>').join('')}</div>`;
    const targets=[5,10,15,20,25];
    const boxes=targets.map(v=>{
      const i=numbers.indexOf(v);
      return `<div>${v} は　${show?Math.floor(i/5)+1:'　'} 段目、左から ${show?i%5+1:'　'} 番目</div>`;
    }).join('');
    const [a,b,c]=sum.values;
    return `<article>
    <header><strong>${date(n).getUTCFullYear()}年${label(n)}</strong><strong>日替わりの5問　${show?'答え':'問題'}</strong></header>
    <div class="nt-two">
    <section><h2>1　図形の計算</h2>同じ形は同じ数です。
      ${sumLines(sum,show)}
      <p>${show?`●＝${a}　▲＝${b}　■＝${c}`:'答え　____________'}</p></section>
    <section><h2>2　漢字の穴埋め</h2>同じ漢字を入れましょう。
      ${compounds(kanji,show)}
      <p>${show?'答え　'+kanji.answer:kanji.choices.join('　')}</p></section>
    </div>
    <section><h2>3　数字のペア</h2>
      左の表を覚えたら、表を見ずに右の空欄に数字を書きましょう。
      <div class="nt-tables">${grid(pairs,4)}${grid(pairs.map((v,i)=>show||i===pairs.indexOf(v)?v:''),4)}</div></section>
    <section><h2>4　図形の回転</h2>
      見本を${direction(turn)}に90度回すと、どの図になりますか。記号に丸をつけましょう。
      <div class="nt-tables">${[turn.tiles[0],...turn.choices].map((s,i)=>`<div>${figure(s)}<b>${i===0?'見本':show&&i===turn.correct+1?'（'+letters[i-1]+'）':letters[i-1]}</b></div>`).join('')}</div></section>
    <section><h2>5　数字探し</h2>
      1から25まで順に探し、右にある五つの数字の位置を書きましょう。
      <div class="nt-tables">${grid(numbers,5)}<div class="nt-lines">${boxes}</div></div></section>
    </article>`;
  }
  let count=1;
  function sheets() {
    const first=today();
    $('printout').innerHTML=Array.from({length:count},(_,i)=>{
      const set=make(first+i);
      return sheet(first+i,set,false)+sheet(first+i,set,true);
    }).join('');
  }
  function print(days) {
    count=days;
    sheets();
    window.print();
  }
  $('print').onclick=()=>print(1);
  $('week').onclick=()=>print(7);
  addEventListener('beforeprint',()=>{if (!$('printout').childElementCount) sheets();});
  addEventListener('afterprint',()=>{count=1; $('printout').replaceChildren();});
})();
