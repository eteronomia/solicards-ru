// White moves up (+1), black down (-1). A move includes every landing.
// Wikipedia: Russian, English, International, Italian, Brazilian and Turkish
// draughts and Warcaby. Spanish and German use local house rules.
var Checkers = (() => {
  const sets = {
    ru:{ back:true, fly:true, crown:true, quiet:15 },
    en:{ first:-1, quiet:40 },
    pl:{ back:true, fly:true, most:true, quiet:15 },
    it:{ flip:true, most:true, italian:true, quality:true, quiet:40 },
    nl:{ n:10, back:true, fly:true, most:true, quiet:25 },
    es:{ light:true, fly:true, most:true, quality:true, quiet:20 },
    pt:{ back:true, fly:true, most:true, quiet:25 },
    tr:{ straight:true, fly:true, most:true, quiet:25 },
    de:{ fly:true, quiet:25 }
  };
  sets.uk = sets.ru; sets.fr = sets.nl;
  for (const r of new Set(Object.values(sets))) {
    const n = r.n ||= 8;
    r.first ||= 1;
    const dirs = r.straight ? [[-1,0],[0,-1],[0,1],[1,0]] : [[-1,-1],[-1,1],[1,-1],[1,1]];
    r.next = dirs.map(([dy,dx]) => Array.from({length:n*n},(_,i) => {
      const y = Math.floor(i/n)+dy, x = i%n+dx;
      return x<0 || y<0 || x>=n || y>=n ? -1 : y*n+x;
    }));
    r.cells = r.next[0].map((_,i) => i).filter(i => r.straight || (i%n+Math.floor(i/n))%2 !== +!!r.flip);
  }
  function start(id) {
    const { n, first:turn, cells, straight } = sets[id], b = Array(n*n).fill(0);
    for (const i of cells) {
      const y = Math.floor(i/n);
      if (!straight || y && y<n-1) b[i] = y<n/2-1 ? -1 : y>n/2 ? 1 : 0;
    }
    return { id,b,turn,quiet:0,limit:0,history:[],last:null };
  }
  const edge = (i,p,n) => p>0 ? i<n : i>=n*(n-1);
  function moves({id,b,turn:p}) {
    const r = sets[id], { n, next } = r, jumps = [], steps = [], path = [], take = [];
    let best = -1;
    function jump(i,king,prev,kings,first) {
      const fly = king && r.fly;
      let more = false;
      for (let d=0; d<4; d++) {
        if (!king && !r.back && (r.straight ? d===(p>0?3:0) : (d<2)!==(p>0))) continue;
        if (r.straight && prev===3-d) continue;
        const line = next[d];
        let j = line[i];
        if (fly) while (b[j]===0) j = line[j];
        const victim = -p*b[j];
        if (!(victim>0) || !king && r.italian && victim===2 || take.includes(j)) continue;
        for (let k=line[j]; b[k]===0; k=line[k]) {
          more = true;
          if (r.straight) b[j] = 0;
          path.push(k); take.push(j);
          jump(k,king || r.crown && edge(k,p,n),d,kings+victim-1,first || (victim===2 ? take.length : 0));
          take.pop(); path.pop();
          if (r.straight) b[j] = -p*victim;
          if (!fly) break;
        }
      }
      if (more || !take.length) return;
      // Quantity, then (Italy) capturing king, kings taken, first king taken.
      let rank = r.most ? take.length*10000 : 0;
      if (r.quality) rank += kings*100 + (r.italian ? (king ? 5000 : 0)-first : 0);
      if (rank<best) return;
      if (rank>best) { best = rank; jumps.length = 0; }
      jumps.push({path:path.slice(),take:take.slice(),piece:p*(king || edge(i,p,n) ? 2 : 1)});
    }
    for (const i of r.cells) {
      if (b[i]*p<=0) continue;
      const king = b[i]===2*p;
      b[i] = 0; path.push(i);
      jump(i,king,-1,0,0);
      path.pop(); b[i] = king ? 2*p : p;
      if (jumps.length) continue;
      for (let d=0; d<4; d++) {
        if (!king && (r.straight ? d===(p>0?3:0) : (d<2)!==(p>0))) continue;
        const line = next[d];
        for (let j=line[i]; b[j]===0; j=line[j]) {
          steps.push({path:[i,j],take:[],piece:king || edge(j,p,n) ? 2*p : p});
          if (!king || !r.fly) break;
        }
      }
    }
    return jumps.length ? jumps : steps;
  }
  // Draw clocks run in half moves. Only reversible positions need remembering.
  const key = s => String.fromCharCode(s.turn,...s.b);
  function after(s,m) {
    const {id,turn:p} = s, b = s.b.slice(), from = m.path[0], capture = m.take.length;
    const king = b[from]===2*p, reversible = !capture && (king || id==='tr' && (from>>3)===(m.path.at(-1)>>3));
    b[from] = 0;
    for (const i of m.take) b[i] = 0;
    b[m.path.at(-1)] = m.piece;
    const t = { id,b,turn:-p,last:m,quiet:reversible ? s.quiet+1 : 0,
      history:reversible ? s.history.concat(key(s)) : [],limit:0 };
    const r = sets[id];
    t.draw = t.quiet>=2*r.quiet;
    if (t.history.length>=4) {
      const k = key(t), i = t.history.indexOf(k);
      if (i>=0 && t.history.indexOf(k,i+1)>=0) t.draw = true;
    }
    if (r.crown || r.n===10 || r.straight || id==='pt') {
      let a=0, z=0, aw=0, zw=0;
      for (const i of r.cells) {
        if (b[i]>0) { a++; if (b[i]===2) aw++; }
        if (b[i]<0) { z++; if (b[i]===-2) zw++; }
      }
      if (a===1 && z===1 && (r.straight ? aw || zw : !r.crown && aw && zw)) t.draw = true;
      const strong = z===1 && zw ? 1 : a===1 && aw ? -1 : 0;
      const many = strong>0 ? a : z, kings = strong>0 ? aw : zw;
      if (strong && (r.crown ? kings>=3 : r.n===10 && many===3 && kings)) {
        const established = !capture && (king || m.piece===p || kings>(r.crown ? 3 : 1));
        t.limit = established ? s.limit + (r.crown ? +(p===strong) : 1) : 0;
        if (t.limit >= (r.crown ? 15 : 32)) t.draw = true;
      }
    }
    return t;
  }
  const result = (s,list=moves(s)) => !list.length ? -s.turn : s.draw ? 0 : null;
  function value(s,positional) {
    const { n,cells,fly } = sets[s.id];
    let score=0, count=0, balance=0;
    for (const i of cells) {
      const v = s.b[i];
      if (!v) continue;
      const p = v>0 ? 1 : -1, king = v===2*p;
      count++; balance+=p;
      score += p*(king ? (fly ? 290 : 175) : 100);
      if (!positional) continue;
      const x = i%n, y = Math.floor(i/n), advance = p>0 ? n-1-y : y;
      const centre = n-1-Math.abs(x-(n-1)/2)-Math.abs(y-(n-1)/2);
      score += p*(king ? centre*3 : centre + (advance ? advance*advance*.65 : 9));
    }
    return s.turn*(score + (positional ? 65*balance/count : 0));
  }
  // Iterative deepening. Finish forced exchanges before evaluating a leaf.
  // Keep the last complete pass if the clock or node budget expires.
  function choose(s,level,rand=Math.random,positional=true) {
    const list = moves(s), hard = level===3;
    if (list.length<2) return list[0];
    if (level===1 && rand()<.55) return list[Math.floor(rand()*list.length)];
    const end = performance.now()+80, small = s.b.filter(Boolean).length<=5;
    let left = hard ? (small ? 5000 : 1350) : 400;
    const stop = {}, win = 100000;
    function search(t,d,lo,hi,ply) {
      if (--left<0 || !(left%32) && performance.now()>end) throw stop;
      const ms = moves(t);
      if (!ms.length) return ply-win;
      if (t.draw) return 0;
      if (d<=0 && (!ms[0].take.length || !hard)) return value(t,positional);
      let best = -Infinity;
      for (const m of ms) {
        const v = -search(after(t,m),d-1,-hi,-lo,ply+1);
        if (v>best) best=v;
        if (v>lo) lo=v;
        if (lo>=hi) break;
      }
      return best;
    }
    for (let i=list.length-1;i;i--) {
      const j = Math.floor(rand()*(i+1));
      [list[i],list[j]]=[list[j],list[i]];
    }
    const depth = hard ? (small ? 18 : 8) : level;
    let pick = list[0];
    try {
      for (let d=1;d<=depth;d++) {
        let best = -Infinity, next;
        for (const m of list) {
          const v = -search(after(s,m),d-1,-Infinity,-best,1);
          if (v>best) { best=v; next=m; }
        }
        pick = next;
        if (Math.abs(best)>win-100) break;
        list.splice(list.indexOf(pick),1); list.unshift(pick);
      }
    } catch (e) { if (e!==stop) throw e; }
    return pick;
  }
  return { sets,start,moves,after,result,choose };
})();
if (typeof module !== 'undefined') module.exports = Checkers;
// The saved position is always at a turn boundary. Keep the chosen path too,
// so a reload in the middle of a jump doesn't let you change pieces.
(() => {
  const $ = id => document.getElementById(id), cfg = JSON.parse($('cfg').textContent), T = cfg.t;
  const lang = document.documentElement.lang, key = 'solicards-checkers-'+lang, board = $('board');
  const read = (k,d) => { try { return JSON.parse(Soli.store.getItem(key+k)) ?? d; } catch { return d; } };
  const write = (k,v) => { try { Soli.store.setItem(key+k,JSON.stringify(v)); } catch {} };
  const rules = { first:0,mark:true,big:0,...read('-rules',{}) }, saved = read('',{});
  const wins = saved.wins || [0,0], reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let { S,me,mark,path=[] } = saved, level = read('-opt',2), timer, list, winner, hint;
  const save = () => !Friends.active && write('',{S,me,mark,path,wins});
  const stone = v => v ? '<i class="stone'+(v<0?' dark':'')+(Math.abs(v)===2?' king':'')+'"></i>' : '';
  const routes = () => list.filter(m => path.every((i,k) => i===m.path[k]));
  board.innerHTML = '<div class="players"></div><div class="squares"></div><div class="message" role="status"></div>';
  const grid = board.children[1], score = $('scoreline');
  function render() {
    const r = Checkers.sets[S.id], n = r.n, b = S.b.slice(), pos = path.at(-1), chain = path.length>1;
    const mine = S.turn===me && winner==null, taking = list[0]?.take.length, options = routes();
    const starts = new Set(list.map(m=>m.path[0])), targets = new Set(options.map(m=>m.path[path.length]));
    const hit = chain ? options[0].take.slice(0,path.length-1) : [];
    if (chain) {
      let v = b[path[0]];
      b[path[0]]=0;
      if (r.straight) for (const i of hit) b[i]=0;
      if (r.crown && path.some(i=>Math.floor(i/n)===(S.turn>0?0:n-1))) v=S.turn*2;
      b[pos]=v;
    }
    const side = p => '<span>'+stone(p)+(Friends.active?Friends.name(p):p===me?T.you:T.cpu)+' <b>'+b.filter(v=>v*p>0).length+'</b></span>';
    board.firstChild.innerHTML = side(me)+side(-me);
    score.innerHTML = '<span>'+T.wins+' <b>'+wins[0]+'</b></span><span>'+T.losses+' <b>'+wins[1]+'</b></span>';
    board.lastChild.textContent = winner!=null ? title() : !mine ? T.thinking : chain ? T.chain : path.length ? T.land : taking && mark ? T.must : Friends.active ? '' : T.turn;
    $('hint').disabled = !mine;
    grid.style.setProperty('--n',n);
    grid.classList.toggle('straight',!!r.straight);
    grid.innerHTML = b.map((_,k) => {
      const i = (Friends.active?Friends.facing():me)>0 ? k : b.length-1-k, v=b[i], x=i%n, y=Math.floor(i/n);
      const start = mine && !chain && starts.has(i), target = mine && path.length && targets.has(i);
      const cls = [(x+y+!!r.flip+!!r.light)%2?'walnut':'maple', i===pos?'chosen':'',
        start && (!taking || mark) ? taking?'forced':'ready':'',target?'target':'',hint===i?'tip':'',
        hit.includes(i)?'taken':'',!path.length && S.last?.path.includes(i)?'recent':''].join(' ');
      const label = String.fromCharCode(97+x)+(n-y)+(v?' '+(Friends.active?Friends.name(Math.sign(v)):v*me>0?T.you:T.cpu)+' '+(Math.abs(v)===2?T.king:T.man):'');
      return '<button data-i="'+i+'" class="'+cls+'" aria-label="'+label+'"'+(start || target?'':' disabled')+'>'+stone(v)+'</button>';
    }).join('');
    board.dataset.turn = mine?'me':winner==null?'cpu':'end';
    board.dataset.step = path.length;
  }
  function title() { return !winner ? T.draw : winner===me ? T.won : T.lost; }
  function finish() {
    const end = $('end');
    end.querySelector('.fan').hidden = true;
    $('endh').textContent = title();
    $('endb').innerHTML = '<div class="checkers-end">'+stone(winner*2)+'</div><p>'+T.wins+' '+wins[0]+' · '+T.losses+' '+wins[1]+'</p>';
    $('endgo').textContent = T.again;
    end.hidden = false; board.closest('.desk').inert = true; $('endgo').focus();
  }
  function update(count=false) {
    clearTimeout(timer);
    list = Checkers.moves(S); winner = Checkers.result(S,list);
    if (count && winner) wins[+(winner!==me)]++;
    save(); render();
    if (winner!=null) timer=setTimeout(finish,650);
    else if (S.turn!==me) timer=Computer.schedule(() => {
      const move = Checkers.choose(S,level);
      path=[move.path[0]];
      function jump() {
        path.push(move.path[path.length]);
        if (path.length===move.path.length) return play(move);
        render(); timer=setTimeout(jump,reduced.matches?100:520);
      }
      jump();
    },reduced.matches?120:650);
  }
  function play(m) { if (Friends.play(m.path)) return; if (S.turn===me) Soli.played(); S=Checkers.after(S,m); path=[]; hint=null; update(true); }
  grid.onclick = e => {
    const el = e.target.closest('button');
    if (!el || el.disabled) return;
    const i=+el.dataset.i;
    hint=null;
    if (path.length && routes().some(m=>m.path[path.length]===i)) {
      path.push(i);
      const m=routes()[0];
      if (m.path.length===path.length) return play(m);
    } else path = path[0]===i ? [] : [i];
    save(); render();
    if (!e.detail) grid.querySelector('.target,button:enabled')?.focus({preventScroll:true});
  };
  $('hint').onclick = () => {
    const m = path.length>1 ? routes()[0] : Checkers.choose(S,3);
    if (path.length<2) path=[m.path[0]];
    hint=m.path[path.length]; render();
  };
  function fresh() {
    Computer.reset();
    $('end').hidden=true; board.closest('.desk').inert=false;
    S=Checkers.start(rules.big?'nl':lang); me=rules.first?-S.turn:S.turn;
    mark=rules.mark; path=[]; hint=null; update();
  }
  const sure = document.createElement('dialog');
  sure.className='sure';
  sure.innerHTML='<p>'+T.sure+'</p><div><button>'+T.keep+'</button><button class="go">'+T.neu+'</button></div>';
  document.body.append(sure);
  sure.onclick = e => {
    if (e.target===sure || e.target.closest('button')) sure.close();
    if (e.target.closest('.go')) fresh();
  };
  $('new').onclick = () => S.last && winner==null ? sure.showModal() : fresh();
  $('endgo').onclick = fresh;
  $('opt').value=level;
  $('opt').onchange = e => { level=+e.target.value; write('-opt',level); };
  const panel=$('rulesBox');
  $('rules').onclick = () => {
    panel.innerHTML='<h2>'+T.rules+'</h2>'+cfg.options.map(o => '<label class="opt">'+
      (o.values?'':'<input type="checkbox" data-o="'+o.id+'"'+(rules[o.id]?' checked':'')+'>')+
      '<span>'+o.label+'<small>'+o.note+'</small></span>'+(o.values?'<select data-o="'+o.id+'">'+o.values.map((v,i)=>
        '<option value="'+v+'"'+(rules[o.id]===v?' selected':'')+'>'+o.names[i]+'</option>').join('')+'</select>':'')+'</label>').join('')+
      '<p class="note">'+T.rulesNote+'</p><button class="done">'+T.done+'</button>';
    panel.showModal();
  };
  panel.onchange = ({target:b}) => { rules[b.dataset.o]=b.type==='checkbox'?b.checked:+b.value; write('-rules',rules); };
  panel.onclick = e => { if (e.target===panel || e.target.closest('.done')) panel.close(); };
  const root=document.documentElement, sty=$('sty'), look={table:'green',back:'red',cards:'classic'};
  try { Object.assign(look,JSON.parse(Soli.store.getItem('solicards-look'))); } catch {}
  const paint = () => { for (const k in look) root.dataset[k]=look[k]; };
  paint();
  sty.innerHTML=Object.entries({table:['green','blue','wine','night']}).map(([k,vs]) =>
    '<div data-row="'+k+'">'+vs.map(v=>'<button class="sw sw-'+k+'" data-k="'+k+'" data-v="'+v+'" aria-label="'+(T.styles?.[k]||k)+' '+(T.styles?.[v]||v)+'"></button>').join('')+'</div>').join('');
  sty.onclick = e => {
    if (e.target===sty) return sty.close();
    const b=e.target.closest('button'); if (!b) return;
    look[b.dataset.k]=b.dataset.v; paint();
    try { Soli.store.setItem('solicards-look',JSON.stringify(look)); } catch {}
  };
  $('style').onclick=()=>sty.showModal();
  Friends.mount(Checkers,rules,s=>{
    clearTimeout(timer); S=s; me=Friends.me(); mark=rules.mark;
    path=[]; hint=null; list=Checkers.moves(S); winner=Checkers.result(S,list); render();
  },({id},route)=>{
    const n=Checkers.sets[id].n;
    return route.map(i=>String.fromCharCode(97+i%n)+(n-Math.floor(i/n))).join(' → ');
  },Checkers.start(lang).turn<0?[cfg.friends[19],cfg.friends[18]]:undefined);
  Friends.solo(()=>{ if (S) update(); else fresh(); });
})();
