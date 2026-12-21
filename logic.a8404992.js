// The same integer stream drives the drawings and the order of the four choices.
const Logic = (() => {
  const kinds = ['grid','shapes','numbers','odd','turn','mirror','cube','paper'];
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
  // Square stamps read across, then down. A turn is one clockwise quarter turn.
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
  function unfold({n,folds,holes}) {
    const steps = [holes];
    for (const [w,h,axis] of [...folds].reverse()) {
      const old = steps.at(-1);
      steps.push([...old,...old.map(i => axis === 'x' ? i+w-1-2*(i%n) : i+(h-1-2*Math.floor(i/n))*n)].sort((a,b)=>a-b));
    }
    return steps;
  }
  // Solve from the visible clues, including every answer meeting the net constraints.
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
      case 'shapes': {
        const turns=[1,2,3];
        return turns.some(r => turn(t[0],r)===t[1] && turn(t[2],r)===t[3] && turn(t[4],r)===a) &&
          turns.some(r => turn(t[1],r)===t[2] && turn(t[3],r)===t[4]);
      }
      case 'odd': return flip(a)!==a;
      case 'turn': return turn(t[0],p.turns)===a;
      case 'mirror': return flip(t[0])===a;
      case 'paper': return key(unfold(p).at(-1))===key(a);
      case 'cube': {
        // Cycle top, front and right around their shared corner until a cap is on top.
        const i=a.findIndex(v=>v===t[4] || v===t[5]);
        if (i<0) return false;
        const front=t.indexOf(a[(i+1)%3]);
        return front>=0 && front<4 && a[(i+2)%3]===t[(front+(a[i]===t[4]?1:3))%4];
      }
    }
  }
  function generate(kind,level,seed) {
    const rand = random(seed), mix = a => shuffle(a,rand);
    const stamp = (n,count) => mix(list(n*n,i => i<count ? '1':'0')).join('');
    for (let attempt=0;attempt<100;attempt++) {
      const p = {kind,level,tiles:[]}, t=p.tiles;
      let answer, wrong=[];
      const n = (kind==='odd' ? [3,4,5,6] : [3,3,4,5])[level], count = [3,4,7,12][level];
      if (kind==='grid') {
        p.cancel = level>=2;
        for (let row=0;row<3;row++) {
          const a=stamp(n,count-1), b=stamp(n,count-1), c=combine(a,b,p.cancel);
          if ([a,b].includes(c) || !c.includes('1') || (level!==0 && ![...a].some((v,i)=>v==='1' && b[i]==='1'))) break;
          t.push(a,b,c);
        }
        if (t.length!==9) continue;
        answer=t.pop();
        wrong=[combine(t[6],t[7],!p.cancel),t[6],t[7],flip(answer),turn(answer,1)];
        if (level>0) wrong = [wrong[0], ...list(5,()=>mix(answer).join('')), ...wrong.slice(1)];
      } else if (kind==='numbers') {
        const b=1+rand(8), c=level===0 ? b : b+1+rand(6);
        // The gaps grow by c-b, b, c. Avoid a second pattern of paired
        // increases (1,1,2,2) or steadily growing increases (1,2,3,4).
        if (level===3 && (c===2*b || 2*c===3*b)) continue;
        const d=[b,b,2*c-b,b+c][level], e=[b,c,2*d-c,c+d][level];
        p.gaps=[b,c,d,e,[b,d,2*e-d,d+e][level]];
        t.push(1+rand(20));
        for (const gap of p.gaps) t.push(t.at(-1)+gap);
        answer=t.pop();
        wrong=mix([1,-1,b,-b,c,-c,2,-2].map(x=>answer+x).filter(x=>x>t.at(-1)));
      } else if (kind==='odd') {
        // Keep the number of dots constant. Move one dot off its reflected position.
        const half=Math.floor(n/2), size=[1,2,4,7][level];
        const positions=list(n*half,i => Math.floor(i/half)*n+i%half);
        const middle=n%2 ? mix(list(n,i=>i*n+half)).slice(0,rand(n)) : [];
        const symmetric=()=> {
          const cells=[...middle,...mix(positions).slice(0,size)];
          const s=list(n*n,i=>cells.includes(i)?'1':'0').join('');
          return combine(s,flip(s),false);
        };
        wrong=list(3,symmetric);
        const s=symmetric().split('');
        const left=mix(positions).find(i=>s[i]==='1'), empty=mix(positions).find(i=>s[i]==='0');
        s[left]='0'; s[empty]='1';
        answer=rand(2) ? s.join('') : flip(s.join(''));
      } else if (kind==='paper') {
        p.n=level<2 ? 4:8;
        let w=p.n,h=w;
        p.folds=[];
        const first=rand(2)?'x':'y';
        for (const axis of [first,first==='x'?'y':'x',first].slice(0,[1,2,2,3][level])) {
          p.folds.push([w,h,axis]);
          if (axis==='x') w/=2; else h/=2;
        }
        const spots=list(w*h,i=>i%w+Math.floor(i/w)*p.n);
        const punch=()=>mix(spots).slice(0,[1,1,3,4][level]).sort((a,b)=>a-b);
        p.holes=punch();
        answer=unfold(p).at(-1);
        wrong=list(16,()=>unfold({...p,holes:punch()}).at(-1));
      } else if (kind==='cube') {
        t.push(...mix(list(6)));
        p.tabs=level===0 ? [1,1] : [rand(4),rand(4)];
        p.vertical=level===3;
        const i=level===0 ? 1:rand(4), top=level>1 && rand(2) ? 5:4;
        const front=t[i], right=t[(i+(top===4?1:3))%4];
        answer=[t[top],front,right];
        // Every impossible view puts opposite faces together. At higher levels
        // the impossible pair need not be the two lower faces.
        const pairs=[[t[0],t[2]],[t[1],t[3]],[t[4],t[5]]];
        wrong=mix(pairs.flatMap(pair=>t.filter(v=>!pair.includes(v)).map(v=>
          level===0 ? [v,...pair] : mix([v,...pair]))));
        if (level===3) {
          // Keep two of the three faces in place.
          const opposite=v=>pairs.find(pair=>pair.includes(v)).find(x=>x!==v);
          wrong=answer.map((_,j)=>answer.map((v,k)=>k===j?opposite(answer[(j+1)%3]):v));
        }
      } else {
        const s=stamp(n,count);
        const rotations=list(4,i=>turn(s,i)), reflections=rotations.map(flip);
        if (new Set([...rotations,...reflections]).size!==8) continue;
        t.push(s);
        if (kind==='shapes') {
          const r=level===0 ? 1:1+rand(3);
          const other=level<2 ? r : (r+rand(2))%3+1;
          p.moves=[r,other,r,other,r];
          for (const move of p.moves) t.push(turn(t.at(-1),move));
          answer=t.pop();
          wrong=rotations;
        } else {
          p.turns=level===0 ? 1:1+rand(3);
          answer=kind==='turn' ? rotations[p.turns] : flip(s);
          wrong=mix(kind==='turn'?reflections:rotations);
          if (level>=2) {
            // Close alternatives move just one dot.
            wrong=[...list(3,()=>{
              const a=[...answer], ids=mix(list(a.length));
              const i=ids.find(i=>a[i]==='1'), j=ids.find(i=>a[i]==='0');
              a[i]='0'; a[j]='1';
              return a.join('');
            }),...wrong];
          }
        }
      }
      const choices=[...new Map([answer,...wrong].map(v=>[key(v),v])).values()].slice(0,4);
      if (choices.length!==4) continue;
      p.choices=mix(choices);
      // A repeated punch can replace an array in the Map with an equal copy.
      // Score the actual displayed choices by their contents, never by identity.
      const valid=p.choices.flatMap((v,i)=>accepts(p,v)?[i]:[]);
      if (valid.length!==1 || key(p.choices[valid[0]])!==key(answer)) continue;
      p.correct=valid[0];
      return p;
    }
    throw Error('No unique puzzle: '+[kind,level,seed]);
  }
  function daily(day) {
    const rand=random(Date.parse(day+'T00:00:00Z')/86400000);
    return [...shuffle(kinds,rand),...shuffle(kinds,rand).slice(0,2)].map((kind,i)=>
      generate(kind,Math.floor(i*4/10),rand(4294967296)));
  }
  return {kinds,generate,daily,accepts,unfold,flip,turn};
})();
if (typeof module!=='undefined') module.exports=Logic;
// One drawing vocabulary for the table, worked examples and share pictures.
const LogicArt = (() => {
  const ink='#193d37', teal='#146654', red='#a5372b', gold='#af7522', paper='#fffcf2';
  const svg=(w,h,body)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" aria-hidden="true">${body}</svg>`;
  const at=(x,y,s,body)=>`<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`;
  const box=(x,y,w,h,fill=paper,r=6,stroke='#cabb9e')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`;
  const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const text=(s,x,y,size=34,c=ink)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${c}" font-size="${size}" font-weight="700">${s}</text>`;
  const range=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  function stamp(s,kind,axis=false,compare) {
    const n=Math.sqrt(s.length), u=84/n, round=kind==='grid'||kind==='odd';
    return range(s.length,i=>{
      const x=8+(i%n+.5)*u, y=8+(Math.floor(i/n)+.5)*u;
      if (s[i]==='0') return dot(x,y,1.8,'#c7beab');
      if (compare && compare[i]!==s[i]) return dot(x,y,u*.4,red)+dot(x,y,u*.18,paper);
      return round ? dot(x,y,u*.4,kind==='grid'?red:teal) :
        box(x-u*.43,y-u*.43,u*.86,u*.86,teal,2,teal);
    })+(axis?'<path d="M50 3V97" stroke="#ad7122" stroke-width="2.5" stroke-dasharray="5 4"/>':'');
  }
  const glyphs=[
    dot(50,50,30,red),
    box(22,22,56,56,teal,3,teal),
    '<path d="M50 8 92 50 50 92 8 50Z" fill="'+gold+'"/>',
    '<path d="M15 50H85M50 15V85" stroke="'+ink+'" stroke-width="16"/>',
    dot(50,50,35,teal)+dot(50,50,18,paper),
    '<path d="M23 23 77 77M23 77 77 23" stroke="'+red+'" stroke-width="16"/>'
  ];
  const face=(v,c)=>box(1,1,98,98,c,2,ink)+glyphs[v];
  const cube=a=>[
    ['.47 -.25 .47 .25 3 26',paper],
    ['.47 .25 0 .47 3 26','#f3e8cd'],
    ['.47 -.25 0 .47 50 51','#e3d8bd']
  ].map(([m,c],i)=>`<g transform="matrix(${m})">${face(a[i],c)}</g>`).join('');
  function sheet(p,holes,fold) {
    const n=p.n,u=96/n, [w,h,axis]=fold||[n,n];
    let art=box(2,2,96,96,'#e6dfcf',1)+box(2,2,w*u,h*u,paper,1,ink);
    for(let i=1;i<w;i++) art+=`<path d="M${2+i*u} 2v${h*u}" stroke="#c2b9a2"/>`;
    for(let i=1;i<h;i++) art+=`<path d="M2 ${2+i*u}h${w*u}" stroke="#c2b9a2"/>`;
    if (axis) {
      const x=2+w*u/2,y=2+h*u/2;
      art+=`<g transform="translate(${x} ${y}) rotate(${axis==='x'?0:90})"><path d="M0 -${(axis==='x'?h:w)*u/2}v${(axis==='x'?h:w)*u}" stroke="${red}" stroke-width="2" stroke-dasharray="4 3"/><path d="M18 0H-16l7-7m-7 7 7 7" fill="none" stroke="${teal}" stroke-width="4"/></g>`;
    }
    return art+holes.map(i=>dot(2+(i%n+.5)*u,2+(Math.floor(i/n)+.5)*u,u*.38,red)).join('');
  }
  function picture(p,a,axis=false) {
    if (p.kind==='cube') return cube(a);
    if (p.kind==='paper') return sheet(p,a);
    if (p.kind==='numbers') return text(a,50,65,a>99?43:53);
    return stamp(a,p.kind,axis);
  }
  const card=(p,a)=>svg(100,100,picture(p,a,p.kind==='odd'));
  const blank=box(1,1,98,98,'#f8eaca',8,gold)+text('?',50,70,62,red);
  const cell=(p,a)=>a==null?blank:box(1,1,98,98)+picture(p,a);
  // Draw the arrow ourselves so clockwise and anticlockwise stay distinct in any font.
  const arrow=r=>`<g transform="translate(50 50) scale(${r===3?-1:1} 1)" fill="none" stroke="${red}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"><path d="M-26 19A32 32 0 1 1 32 0M16 -12L32 2L45 -14"/></g>`;
  const degrees=r=>r===2?'180°':'90°';
  function clue(p) {
    const t=p.tiles;
    switch(p.kind) {
      case 'grid': return svg(316,316,range(9,i=>at(i%3*108,Math.floor(i/3)*108,1,cell(p,t[i]))));
      case 'numbers':
      case 'shapes': return svg(640,100,range(6,i=>at(i*108,0,1,cell(p,t[i]))));
      case 'odd': return '';
      case 'mirror':
      case 'turn': return svg(308,100,cell(p,t[0])+(p.kind==='mirror'?text('◀ ┆ ▶',154,58,25,red):
        at(107,30,.38,arrow(p.turns))+text(degrees(p.turns),174,58,24,red))+at(208,0,1,blank));
      case 'cube': {
        const net=t.map((v,i)=>at(100*(i<4?i:p.tabs[i-4]),i===4?0:i===5?200:100,1,face(v))).join('');
        return p.vertical ? svg(300,400,'<g transform="translate(300 0) rotate(90)">'+net+'</g>') : svg(400,300,net);
      }
      case 'paper': return strip([...p.folds.map(f=>sheet(p,[],f)),sheet(p,p.holes,folded(p))]);
    }
  }
  function folded(p) {
    const [w,h,a]=p.folds.at(-1);
    return [a==='x'?w/2:w,a==='y'?h/2:h];
  }
  function strip(items,ops=[]) {
    return svg(items.length*154-54,100,items.map((art,i)=>{
      const op=ops[i]||'→';
      const symbol=typeof op==='number'?at(i*154+103,26,.48,arrow(op)):text(op,i*154+127,61,34,red);
      return at(i*154,0,1,art)+(i===items.length-1?'':symbol);
    }).join(''));
  }
  function solution(p,engine) {
    const t=p.tiles, a=p.choices[p.correct];
    const tiles=(items,ops)=>strip(items.map(v=>cell(p,v)),ops);
    switch(p.kind) {
      case 'grid': return tiles([t[6],t[7],a],[p.cancel?'⊕':'+','=']);
      case 'numbers': {
        const [b,c,d,e,f]=p.gaps;
        const rule=['','',`<div>${e} + ${c-b} = ${f}</div>`,
          `<div class="logic-sums"><span>${b} + ${c} = ${d}</span><span>${c} + ${d} = ${e}</span><span>${d} + ${e} = ${f}</span></div>`][p.level];
        return '<div>+'+p.gaps.join(' · +')+'</div>'+rule+'<b>'+t[4]+' + '+f+' = '+a+'</b>';
      }
      case 'shapes': return '<div class="logic-moves">'+p.moves.map(r=>'<span>'+svg(100,100,arrow(r))+degrees(r)+'</span>').join('')+'</div>'+tiles([t[4],a]);
      case 'turn': return p.turns===3 ? tiles([t[0],a],[3]) : tiles(Array.from({length:p.turns+1},(_,i)=>engine.turn(t[0],i)),Array(p.turns).fill(1));
      case 'mirror':
      case 'odd': {
        const s=p.kind==='odd'?a:t[0];
        const pair=[s,engine.flip(s)];
        return strip(pair.map((v,i)=>stamp(v,p.kind,true,p.kind==='odd'?pair[1-i]:null)),[p.kind==='odd'?'≠':'⇆']);
      }
      case 'paper': return strip(engine.unfold(p).map((holes,i)=>{
        const next=p.folds[p.folds.length-i];
        return sheet(p,holes,i===0?folded(p):next?.slice(0,2));
      }));
      case 'cube': return svg(622,100,[[0,2],[1,3],[4,5]].map(([i,j],k)=>at(k*156,20,.6,face(t[i]))+text('↔',k*156+76,59,25)+at(k*156+92,20,.6,face(t[j]))).join('')+text('→',492,61)+at(522,0,1,cube(a)));
    }
  }
  return {clue,card,solution};
})();
if (typeof module!=='undefined') module.exports=LogicArt;
(() => {
  const $ = id => document.getElementById(id);
  const t = JSON.parse($('cfg').textContent);
  const challenge = Soli.challenge(t,'logic'), key = 'solicards-logic-day';
  const choices = $('choices'), opt = $('opt'), again = $('again');
  let regular, index=0, level=0, day='', puzzles, puzzle, answered, timed=false, interval;
  try {
    const look=JSON.parse(Soli.store.getItem('solicards-look'));
    if (look?.table) document.documentElement.dataset.table=look.table;
  } catch {}

  function clock() {
    clearInterval(interval);
    $('elapsed').textContent='';
    if (!timed || answered) return;
    const start=performance.now();
    function tick() {
      const seconds=Math.floor((performance.now()-start)/1000);
      $('elapsed').textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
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
    puzzle=day ? puzzles[index] : regular;
    answered=false;
    clock();
    $('explanation').hidden=true;
    $('logic-play').dataset.kind=puzzle.kind;
    $('position').textContent=day ? (index+1)+' / 10' : '';
    $('question').textContent=t.prompt[puzzle.kind];
    $('clue').innerHTML=LogicArt.clue(puzzle);
    $('day').setAttribute('aria-pressed',String(!!day));
    $('new').textContent=day ? t.regular : t.next;
    opt.disabled=!!day;
    opt.value=puzzle.level;
    choices.innerHTML=puzzle.choices.map((a,i)=>
      `<button type="button"><span>${i+1}</span>${LogicArt.card(puzzle,a)}</button>`).join('');
    if (focus) {
      choices.firstChild.focus({preventScroll:true});
      $('logic-play').scrollIntoView({block:'nearest'});
    }
  }
  function free(advance,focus=false) {
    if (day) { day=''; challenge(''); }
    const kind=regular ? (Logic.kinds.indexOf(regular.kind)+Number(advance))%Logic.kinds.length : 0;
    if (!regular || advance || regular.level!==level)
      regular=Logic.generate(Logic.kinds[kind],level,Math.floor(Math.random()*4294967296));
    show(focus);
  }
  function daily() {
    day=Soli.dealDate();
    puzzles=Logic.daily(day);
    index=0;
    try {
      const saved=JSON.parse(Soli.store.getItem(key));
      if (saved?.day===day && Number.isInteger(saved.index) && saved.index>0 && saved.index<=10)
        index=saved.index;
    } catch {}
    const complete=index===10;
    if (complete) index=9;
    challenge(day);
    show();
    if (complete) reveal(null);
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
    const reason=t.reason[kind];
    const overlap=kind==='grid' && (puzzle.cancel?t.cancel:t.keep);
    $('reason').textContent=(Array.isArray(reason)?reason[puzzle.level]:reason)+(overlap?' '+overlap:'');
    $('steps').innerHTML=LogicArt.solution(puzzle,Logic);
    again.textContent=last?t.regular:t.next;
    $('complete').textContent=last && t.done ? t.done : '';
    $('explanation').hidden=false;
    if (i===null) return;
    Soli.played();
    if (day) {
      // Only a bookmark, never the chosen answers or the time.
      try { Soli.store.setItem(key,JSON.stringify({day,index:index+1})); } catch {}
      if (last) Soli.finish('logic',day);
    }
    again.focus({preventScroll:true});
    $('explanation').scrollIntoView({block:'nearest'});
  }
  choices.onclick=e=>{
    const button=e.target.closest('button');
    if (button) reveal([...choices.children].indexOf(button));
  };
  document.addEventListener('keydown',e=>{
    if (e.defaultPrevented || e.repeat || e.altKey || e.ctrlKey || e.metaKey ||
        e.target.closest('input,select,textarea,dialog,[contenteditable]') || document.querySelector('dialog[open]')) return;
    if (/^[1-4]$/.test(e.key)) reveal(Number(e.key)-1);
    if (/^Arrow(Left|Right)$/.test(e.key) && choices.contains(e.target)) {
      const i=[...choices.children].indexOf(e.target);
      choices.children[(i+(e.key==='ArrowRight'?1:3))%4].focus();
    }
  });
  opt.onchange=()=>{ level=Number(opt.value); free(false); };
  $('day').onclick=()=>day===Soli.dealDate()?free(false):daily();
  $('new').onclick=()=>free(!day);
  again.onclick=()=>{
    if (day && index<9) { index++; show(true); }
    else free(!day,true);
  };
  if (new URLSearchParams(location.search).has('daily')) daily();
  else free(false);
})();
