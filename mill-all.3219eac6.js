// Nine Men's Morris. Points run clockwise from the top left of each square,
// outside in. Each player occupies a 24-bit mask. One move includes the take.
var Mill = (() => {
  const full=0xffffff, lines=[], near=Array(24).fill(0), pairs=near.map(()=>[]);
  const at=i=>1<<i, index=b=>31-Math.clz32(b);
  function count(b) {
    b-=(b>>>1)&0x555555;
    b=(b&0x333333)+((b>>>2)&0x333333);
    b=(b+(b>>>4))&0x0f0f0f;
    return (b*0x010101>>>16)&255;
  }
  function line(a,b,c) {
    const mask=at(a)|at(b)|at(c);
    lines.push(mask);
    for (const i of [a,b,c]) pairs[i].push(mask^at(i));
    near[a]|=at(b); near[c]|=at(b); near[b]|=at(a)|at(c);
  }
  for (let i=0;i<24;i+=2) line(i,i+1,i%8===6?i-6:i+2);
  for (let i=1;i<8;i+=2) line(i,i+8,i+16);
  function mills(b) {
    let mask=0;
    for (const l of lines) if ((b&l)===l) mask|=l;
    return mask;
  }
  function start({fly=true,protect=false,brazil=false}={}) {
    return {b:[0,0],turn:0,hand:18,fly,protect,brazil,quiet:0,history:[],historySize:0,last:null};
  }
  const flying=(s,p=s.turn)=>!s.hand && s.fly && count(s.b[p])===3;
  function moves(s) {
    const us=s.b[s.turn], them=s.b[1-s.turn], empty=full^(us|them), list=[];
    const free=s.hand || flying(s);
    let takes;
    for (let left=s.hand?0:us;;left&=left-1) {
      const bit=left&-left, from=index(bit), rest=us^bit;
      for (let targets=empty&(free?full:near[from]);targets;targets&=targets-1) {
        const to=index(targets&-targets), [a,b]=pairs[to];
        if ((rest&a)===a || (rest&b)===b) {
          takes ??= (them&~mills(them)) || (s.protect?0:them);
          for (let t=takes;t;t&=t-1) list.push({from,to,take:index(t&-t),mill:true});
          if (!takes) list.push({from,to,take:-1,mill:true});
        } else list.push({from,to,take:-1,mill:false});
      }
      if (!left || !(left&(left-1))) break;
    }
    return list;
  }
  function after(s,m,path) {
    const p=s.turn, turn=1-p, b=s.b.slice(), hand=Math.max(0,s.hand-1);
    if (m.from>=0) b[p]^=at(m.from);
    b[p]|=at(m.to);
    if (m.take>=0) b[turn]^=at(m.take);
    const quiet=s.hand || m.mill ? 0 : s.quiet+1;
    // Placements and captures are irreversible. Include the side to play.
    const key=(b[0]*0x1000000+b[1])*2+turn;
    // In the search tree siblings share scratch space beyond their parent’s
    // history. A capture starts a new sequence so it cannot overwrite a prefix.
    const n=s.hand || m.take>=0 ? 0 : s.historySize;
    const history=hand?[]:n===0?[key]:path?s.history:s.history.slice();
    const length=hand?0:n+1;
    let repeats=1;
    if (n) {
      history[n]=key;
      for (let i=n-2;i>=0;i-=2) if (history[i]===key) repeats++;
    }
    const draw=repeats>=3 || quiet>=50 || s.brazil && length>10 && count(b[0])===3 && count(b[1])===3;
    return {b,turn,hand,fly:s.fly,protect:s.protect,brazil:s.brazil,quiet,history,historySize:length,draw,last:m};
  }
  function result(s) {
    const a=s.b[s.turn], b=s.b[1-s.turn];
    if (count(a)+Math.ceil(s.hand/2)<3) return 1-s.turn;
    if (!s.hand && !flying(s)) {
      let left=a;
      while (left && !(near[index(left&-left)]&~(a|b))) left&=left-1;
      if (!left) return 1-s.turn;
    }
    return s.draw ? -1 : null;
  }
  // Count lines that can close next turn. Sliding a member of the pair
  // into its own gap doesn't make a mill.
  function threats(s) {
    const a=s.b[s.turn], b=s.b[1-s.turn], free=s.hand || flying(s);
    let n=0;
    for (const l of lines) {
      const gap=l&~a;
      if (!(l&b) && gap && !(gap&(gap-1)) && (free || near[index(gap)]&a&~l)) n++;
    }
    return n;
  }
  function value(s) {
    const a=s.b[s.turn], b=s.b[1-s.turn];
    let v=120*(count(a)-count(b));
    for (let left=a|b;left;left&=left-1) {
      const bit=left&-left, adj=near[index(bit)];
      v+=(a&bit?1:-1)*(s.hand?7*count(adj):4*count(adj&~(a|b)));
    }
    for (const l of lines) {
      if (!(l&b) && count(l&a)===2) v+=13;
      if (!(l&a) && count(l&b)===2) v-=13;
    }
    return v;
  }
  function choose(s,level,rand=Math.random,block=true) {
    const hard=level===3, end=performance.now()+48;
    let list=moves(s);
    if (level===1 && (!block || rand()<.25)) {
      const captures=list.filter(m=>m.mill);
      if (captures.length && rand()<.75) list=captures;
      return list[Math.floor(rand()*list.length)];
    }
    for (let i=list.length-1;i;i--) {
      const j=Math.floor(rand()*(i+1));
      [list[i],list[j]]=[list[j],list[i]];
    }
    if (!hard) {
      let best=-Infinity, pick;
      for (const m of list) {
        const t=after(s,m), v=result(t)===s.turn?10000:-value(t)-(block?48*threats(t):0);
        if (v>best) { best=v; pick=m; }
      }
      return pick;
    }
    // Never pass up a win. Close a mill first, then prevent as many
    // immediate replies as possible, including by removing a threat.
    let rank=-Infinity, candidates=[];
    for (const m of list) {
      const t=after(s,m), r=result(t);
      if (r===s.turn) return m;
      const v=32*+m.mill-(r===-1?0:threats(t));
      if (v>rank) { rank=v; candidates=[]; }
      if (v===rank) candidates.push(m);
    }
    list=candidates;
    if (s.hand>=15 && list.some(m=>count(near[m.to])===4)) list=list.filter(m=>count(near[m.to])===4);
    if (list.length===1) return list[0];
    const stop={}, win=10000;
    let left=3600, pick=list[0];
    function search(t,d,lo,hi,ply) {
      if (--left<0 || !(left%16) && performance.now()>end) throw stop;
      const r=result(t);
      if (r!=null) return r===-1?0:ply-win;
      if (!d) return value(t);
      const ms=moves(t);
      let best=-Infinity;
      for (let capture=1;capture>=0;capture--) for (const m of ms) {
        if (+m.mill!==capture) continue;
        const v=-search(after(t,m,true),d-1,-hi,-lo,ply+1);
        if (v>best) best=v;
        if (v>lo) lo=v;
        if (lo>=hi) return best;
      }
      return best;
    }
    try {
      for (let depth=1;depth<=7;depth++) {
        let best=-Infinity, next;
        for (const m of list) {
          const v=-search(after(s,m),depth-1,-Infinity,-best,1);
          if (v>best) { best=v; next=m; }
        }
        pick=next;
        if (Math.abs(best)>win-100) break;
        list.splice(list.indexOf(pick),1); list.unshift(pick);
      }
    } catch (e) { if (e!==stop) throw e; }
    return pick;
  }
  return {start,moves,after,result,choose,count,mills,lines,near,flying};
})();
if (typeof module!=='undefined') module.exports=Mill;
// Keep the unfinished turn across reloads, including a compulsory capture.
(() => {
  const $=id=>document.getElementById(id), cfg=JSON.parse($('cfg').textContent), T=cfg.t;
  const lang=document.documentElement.lang, key='solicards-mill-'+lang, board=$('board');
  const read=(k,d)=>{ try { return JSON.parse(Soli.store.getItem(key+k)) ?? d; } catch { return d; } };
  const write=(k,v)=>{ try { Soli.store.setItem(key+k,JSON.stringify(v)); } catch {} };
  const rules={fly:true,protect:false,...read('-rules',{})}, saved=read('',{}), wins=saved.wins||[0,0];
  let {S,from=-1,to=-1}=saved, level=read('-opt',2), timer, list, winner, hint;
  const save=()=>!Friends.active && write('',{S,from,to,wins});
  const stone=p=>'<i class="disc'+(p?' black':'')+'"></i>';
  const points=Mill.near.map((_,i)=>{
    const d=3-(i>>3), x=3+d*[-1,0,1,1,1,0,-1,-1][i%8], y=3+d*[-1,-1,-1,0,1,1,1,0][i%8];
    return {x:60+x*100,y:60+y*100,label:'abcdefg'[x]+(7-y)};
  });
  board.innerHTML='<div class="players"></div><div class="grid"></div><div class="message" role="status"></div>';
  const grid=board.children[1], score=$('scoreline');
  const routes=()=>list.filter(m=>m.from===from && (to<0 || m.to===to));
  const title=()=>winner===-1?T.draw:winner?T.lost:T.won;
  function render() {
    const me=Friends.active?Friends.me():0, mine=winner==null && S.turn===me, taking=to>=0, b=S.b.slice(), last=S.last;
    if (taking) {
      if (from>=0) b[me]^=1<<from;
      b[me]|=1<<to;
    }
    function side(p) {
      const n=(S.hand+p)>>1, left=n-(taking && from<0 && p===me?1:0);
      return '<span>'+stone(p)+(Friends.active?Friends.name(p):p?T.cpu:T.you)+' <b>'+(Mill.count(b[p])+left)+'</b>'+
        (S.hand?'<small>'+T.reserve+' '+left+'</small>':'')+'</span>';
    }
    board.firstChild.innerHTML=side(0)+side(1);
    score.innerHTML='<span>'+T.wins+' <b>'+wins[0]+'</b></span><span>'+T.losses+' <b>'+wins[1]+'</b></span>';
    board.lastChild.textContent=winner!=null?title():!mine?T.thinking:taking?Friends.active?T.friendTake:T.take:S.hand?T.place:
      Mill.flying(S)?T.fly:from>=0?T.land:T.move;
    $('hint').disabled=!mine;
    const starts=new Set(list.map(m=>m.from)), targets=new Set(routes().map(m=>taking?m.take:m.to));
    const dest=taking?to:from<0?last?.to:null, owner=taking?me:1-S.turn;
    let closed=0;
    for (const l of Mill.lines) if (dest!=null && (l&1<<dest) && (l&b[owner])===l) closed|=l;
    grid.innerHTML=points.map(({x,y,label},i)=>{
      const bit=1<<i, p=b[0]&bit?0:b[1]&bit?1:-1;
      const start=mine && !taking && starts.has(i), target=mine && targets.has(i);
      const cls=[i===hint?'tip':'',from===i && !taking?'chosen':'',target?(taking?'take':from>=0?'target':''):'',
        closed&bit?'line':i===dest?'recent':'',from<0 && !taking && last?.take===i?'removed':''].join(' ');
      return '<button data-i="'+i+'" style="left:'+x/7.2+'%;top:'+y/7.2+'%" class="'+cls+'" aria-label="'+
        label+(p<0?'':' '+(Friends.active?Friends.name(p):p?T.cpu:T.you))+'"'+(target || start?'':' disabled')+'>'+(p<0?'':stone(p))+'</button>';
    }).join('');
    board.dataset.turn=winner!=null?'end':mine?'me':'cpu';
  }
  function finish() {
    const end=$('end');
    end.querySelector('.fan').hidden=true;
    $('endh').textContent=title();
    $('endb').innerHTML='<div class="mill-end">'+(winner===-1?stone(0)+stone(1):stone(winner))+'</div><p>'+T.wins+' '+wins[0]+' · '+T.losses+' '+wins[1]+'</p>';
    $('endgo').textContent=T.again;
    end.hidden=false; board.closest('.desk').inert=true; $('endgo').focus();
  }
  function update(count=false) {
    clearTimeout(timer);
    list=Mill.moves(S); winner=Mill.result(S);
    if (count && winner!=null && winner>=0) wins[winner]++;
    save(); render();
    if (winner!=null) timer=setTimeout(finish,700);
    else if (S.turn) timer=Computer.schedule(()=>play(Mill.choose(S,level)),650);
  }
  function play(m) {
    if (Friends.play([m.from,m.to,m.take])) return;
    if (!S.turn) Soli.played();
    S=Mill.after(S,m); from=to=-1; hint=null; update(true);
  }
  grid.onclick=e=>{
    const el=e.target.closest('button');
    if (!el || el.disabled) return;
    const i=+el.dataset.i;
    hint=null;
    if (to>=0) return play(routes().find(m=>m.take===i));
    if (S.b[Friends.active?Friends.me():0]&1<<i) from=from===i?-1:i;
    else {
      const m=routes().find(m=>m.to===i);
      if (m.take<0) return play(m);
      to=i;
    }
    save(); render();
    if (!e.detail) grid.querySelector('.take,.target,button:enabled')?.focus({preventScroll:true});
  };
  $('hint').onclick=()=>{
    if (to>=0) hint=routes()[0].take;
    else {
      const m=Mill.choose(S,3);
      from=m.from; hint=m.to;
    }
    render();
  };
  function fresh() {
    Computer.reset();
    S=Mill.start({...rules,brazil:lang==='pt'}); from=to=-1; hint=null; update();
  }
  const sure = document.createElement('dialog');
  sure.className='sure';
  sure.innerHTML='<p>'+T.sure+'</p><div><button>'+T.keep+'</button><button class="go">'+T.neu+'</button></div>';
  document.body.append(sure);
  sure.onclick = e => {
    if (e.target===sure || e.target.closest('button')) sure.close();
    if (e.target.closest('.go')) fresh();
  };
  $('new').onclick = () => (S.last || to>=0) && winner==null ? sure.showModal() : fresh();
  $('endgo').onclick = () => { $('end').hidden=true; board.closest('.desk').inert=false; fresh(); };
  $('opt').value=level;
  $('opt').onchange = e => { level=+e.target.value; write('-opt',level); };
  const panel=$('rulesBox');
  $('rules').onclick = () => {
    panel.innerHTML='<h2>'+T.rules+'</h2>'+cfg.options.map(o=>'<label class="opt">'+
      '<input type="checkbox" data-o="'+o.id+'"'+(rules[o.id]?' checked':'')+'>'+
      '<span>'+o.label+'<small>'+o.note+'</small></span></label>').join('')+
      '<p class="note">'+T.rulesNote+'</p><button class="done">'+T.done+'</button>';
    panel.showModal();
  };
  panel.onchange = ({target:b}) => { rules[b.dataset.o]=b.checked; write('-rules',rules); };
  panel.onclick = e => { if (e.target===panel || e.target.closest('.done')) panel.close(); };
  const root=document.documentElement, sty=$('sty'), look={table:'green',back:'red',cards:'classic'};
  try { Object.assign(look,JSON.parse(Soli.store.getItem('solicards-look'))); } catch {}
  const paint = () => { for (const k in look) root.dataset[k]=look[k]; };
  paint();
  sty.innerHTML=Object.entries({table:['green','blue','wine','night'],back:['red','blue','green','black'],cards:['classic','big']}).map(([k,vs]) =>
    '<div data-row="'+k+'">'+vs.map(v=>'<button class="sw sw-'+k+'" data-k="'+k+'" data-v="'+v+'" aria-label="'+(T.styles?.[k]||k)+' '+(T.styles?.[v]||v)+'"></button>').join('')+'</div>').join('');
  sty.onclick = e => {
    if (e.target===sty) return sty.close();
    const b=e.target.closest('button'); if (!b) return;
    look[b.dataset.k]=b.dataset.v; paint();
    try { Soli.store.setItem('solicards-look',JSON.stringify(look)); } catch {}
  };
  $('style').onclick=()=>sty.showModal();
  Friends.mount(Mill,rules,s=>{
    clearTimeout(timer); S=s; list=Mill.moves(S); winner=Mill.result(S);
    from=to=-1; hint=null; render();
  },({last:m})=>(m.from<0?'':points[m.from].label+' → ')+points[m.to].label+(m.take<0?'':' × '+points[m.take].label));
  Friends.solo(()=>{ if (S) update(); else fresh(); });
})();
