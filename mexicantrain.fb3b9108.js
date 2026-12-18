// Like Domino, hands store the smaller end first and trains store oriented
// tiles. Use base 13 so each end fits in one digit. Train n is shared.
var MexicanTrain = (() => {
  const tiles=[], first=c=>Math.floor(c/13), last=c=>c%13, flip=c=>13*last(c)+first(c);
  const has=(c,x)=>first(c)===x || last(c)===x, other=(c,x)=>first(c)===x?last(c):first(c);
  const cost=(c,blank)=>(first(c)||blank)+(last(c)||blank);
  for(let a=0;a<=12;a++) for(let b=a;b<=12;b++) tiles.push(13*a+b);

  function start(o={},prev,rand=Math.random) {
    o={players:4,blank:0,...o};
    const n=o.players, round=prev?prev.round+1:1, engine=13-round;
    const stock=tiles.filter(c=>c!==14*engine);
    for(let i=stock.length-1;i;i--) {
      const j=Math.floor(rand()*(i+1));
      [stock[i],stock[j]]=[stock[j],stock[i]];
    }
    const lead=prev?(prev.lead+1)%n:Math.floor(rand()*n);
    return {o,lead,turn:lead,round,engine,stock,hand:Array.from({length:n},()=>stock.splice(0,15)),
      trains:Array.from({length:n+1},()=>[]),marked:Array(n).fill(false),opening:n,
      cover:null,passes:0,history:prev?prev.history.slice():[],score:prev?prev.score.slice():Array(n).fill(0)};
  }
  const end=(s,i)=>s.trains[i].length?last(s.trains[i].at(-1)):s.engine;
  function moves(s) {
    const out=[];
    if(s.result) return out;
    s.trains.forEach((_,i)=>{
      if(s.cover!=null ? s.cover!==i : i!==s.turn && (s.opening || i!==s.o.players && !s.marked[i])) return;
      const x=end(s,i);
      for(const c of s.hand[s.turn]) if(has(c,x)) out.push({c,i});
    });
    return out;
  }
  function finish(s,blocked) {
    const left=s.hand.map(h=>h.reduce((v,c)=>v+cost(c,s.o.blank),0));
    s.history.push(left);
    left.forEach((v,p)=>s.score[p]+=v);
    const winners=s.score.map((_,p)=>p);
    function lowest(value) {
      const min=Math.min(...winners.map(value));
      for(let j=winners.length-1;j>=0;j--) if(value(winners[j])!==min) winners.splice(j,1);
    }
    lowest(p=>s.score[p]);
    lowest(p=>-s.history.filter(h=>!h[p]).length);
    lowest(p=>Math.min(...s.history.map(h=>h[p]||Infinity)));
    s.result={blocked,left,winners,over:s.engine===0};
  }
  function play(s,a) {
    if(!a || s.result) return false;
    const p=s.turn,h=s.hand[p],options=moves(s);
    if(a.draw || a.pass) {
      if(options.length || !!a.draw!==!!s.stock.length) return false;
      if(a.draw) {
        h.push(s.stock.pop());
        if(moves(s).length) return true;
      }
      // Opening a train can give an earlier passer a new play.
      if(!s.marked[p] || s.opening) s.passes=0;
      s.marked[p]=true;
      if(!s.stock.length && !s.opening && ++s.passes===s.o.players) finish(s,true);
    } else {
      const {c,i}=a;
      if(!options.some(m=>m.c===c && m.i===i)) return false;
      h.splice(h.indexOf(c),1);
      const x=end(s,i);
      s.trains[i].push(first(c)===x?c:flip(c));
      if(i===p) s.marked[p]=false;
      s.passes=0;
      s.cover=null;
      if(!h.length) finish(s,false);
      else if(first(c)===last(c)) {
        // The station double is already out. For any other number
        // there are exactly 13 distinct tiles that could show it.
        let seen=0;
        for(const row of s.trains) for(const t of row) if(has(t,x)) seen++;
        if(seen<13) { s.cover=i; return true; }
      }
    }
    if(s.opening) s.opening--;
    if(!s.result) s.turn=(p+1)%s.o.players;
    return true;
  }

  // Search trails through our own tiles. Limit the work for unusually
  // large hands and count a double as a link back to the same number.
  function trail(hand,x,skip) {
    const used=new Set([skip]);
    let budget=500;
    function length(from) {
      let best=0;
      if(--budget<0) return 0;
      for(const c of hand) if(has(c,from) && !used.has(c)) {
        used.add(c);
        best=Math.max(best,1+length(other(c,from)));
        used.delete(c);
      }
      return best;
    }
    return length(x);
  }
  function choose(s,level=3,rand=Math.random,weights=[8,30,0,15]) {
    const options=moves(s);
    if(!options.length) return s.stock.length?{draw:true}:{pass:true};
    if(options.length===1 || level===1) return options[Math.floor(rand()*options.length)];
    const p=s.turn,h=s.hand[p], [chain,extra,publicPlay,close]=weights;
    let high=-Infinity,best;
    for(const m of options) {
      const {c,i}=m, x=other(c,end(s,i)), double=first(c)===last(c);
      let value=cost(c,s.o.blank);
      if(level===2) value+=double*8+rand()*4;
      else {
        const follow=h.some(t=>t!==c && has(t,x));
        value+=chain*trail(h,i===p?x:end(s,p),c);
        if(double) value+=extra*(follow?1:-1);
        if(i!==p) value+=publicPlay;
        else if(s.marked[p]) value+=close;
      }
      if(value>high) { high=value; best=m; }
    }
    return best;
  }
  return {start,moves,play,choose,end,tiles,first,last,flip,cost};
})();
if(typeof module!=='undefined') module.exports=MexicanTrain;
var TrainArt = (() => {
  // Above nine, group the pips in two columns on either side of a gap.
  const colors=['','#202325','#154fa0','#a12431','#166043','#843c8c','#ad5013',
    '#006772','#5c3923','#38318c','#922851','#344e0f','#172a43'];
  function face(n) {
    const dots=[];
    function dot(x,y,r) { dots.push(`<circle cx="${x}" cy="${y}" r="${r}"/>`); }
    if(n<=9) {
      for(const i of ['','4','08','048','0268','02468','023568','0234568','01235678','012345678'][n])
        dot(5+i%3*7,5+Math.floor(i/3)*7,2.65);
    } else {
      for(const x of [3.5,8.5,15.5,20.5]) {
        const pair=n===10 && (x===8.5 || x===15.5) || n===11 && x===15.5;
        for(const y of pair?[8,16]:[5,12,19]) dot(x,y,2.02);
      }
    }
    return `<g fill="${colors[n]}">${dots.join('')}</g>`;
  }
  const body=(a,b)=>`${face(a)}<path d="M2 24H22" stroke="#95866c" stroke-width=".8"/>
    <circle cx="12" cy="24" r="1.25" fill="#b28b4d"/><g transform="translate(0 24)">${face(b)}</g>`;
  function tile(a,b,across=false) {
    return `<svg viewBox="0 0 ${across?'48 24':'24 48'}" role="img" aria-label="${a} · ${b}">
      <g transform="${across?'translate(0 24) rotate(-90)':'translate(0)'}">${body(a,b)}</g></svg>`;
  }
  function preview() {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 118 78">${[[12,9],[12,12],[12,5]].map(([a,b],i)=>
      `<g transform="translate(${8+35*i} ${i===1?3:8}) rotate(${8*(i-1)} 16 32) scale(1.32)">
      <rect width="24" height="48" rx="3" y="1.6" fill="#af9161"/>
      <rect width="24" height="48" rx="3" fill="#fff8e6"/>${body(a,b)}</g>`).join('')}</svg>`;
  }
  return {tile,preview};
})();
if(typeof module!=='undefined') module.exports=TrainArt;
(() => {
  const $=id=>document.getElementById(id), cfg=JSON.parse($('cfg').textContent), T=cfg.t, R=MexicanTrain;
  const key='solicards-mexicantrain', board=$('board'), panel=$('rulesBox'), sty=$('sty');
  const read=(k,d)=>{ try { return JSON.parse(Soli.store.getItem(k))??d; } catch { return d; } };
  const write=(k,v)=>{ try { Soli.store.setItem(k,JSON.stringify(v)); } catch {} };
  const quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const look={table:'green',cards:'classic',...read('solicards-look',{})};
  const paint=()=>{ for(const k in look) document.documentElement.dataset[k]=look[k]; };
  const opts=read(key+'-rules',Object.fromEntries(cfg.options.map(o=>[o.id,o.def])));
  let level=read(key+'-opt',2), s=read(key), picked, timer;
  const mine=()=>!s.result && !s.turn;
  const name=p=>p?'CPU '+p:T.you;
  const tile=(c,row=false)=>TrainArt.tile(R.first(c),R.last(c),row && R.first(c)!==R.last(c));
  const engine='<svg aria-hidden="true" viewBox="0 0 32 22"><path d="M1 1h14v3h-1v5h8V6h-1V3h8v3h-1v8l3 3H2V4H1zM5 4v5h6V4z" fill-rule="evenodd"/><circle cx="7" cy="18" r="4"/><circle cx="16" cy="18" r="4"/><circle cx="25" cy="18" r="4"/></svg>';
  board.classList.add('domino');
  board.innerHTML='<div class="station"></div><div class="tracks"></div><div class="prompt" aria-live="polite"></div><div class="rack"></div>';
  const part=k=>board.querySelector('.'+k);
  function render() {
    const moves=mine()?R.moves(s):[], locked=s.cover!=null;
    part('station').innerHTML=`<span>Hand ${s.round} of 13</span><b>Station ${tile(14*s.engine,true)} ${s.engine}</b><span>Boneyard · ${s.stock.length}</span>`;
    part('tracks').innerHTML=s.trains.map((row,i)=>{
      const x=R.end(s,i), shared=i===s.o.players, label=shared?'Mexican':name(i);
      const active=moves.some(m=>m.i===i && (picked==null || picked===m.c));
      const marked=s.marked[i], status=marked?'Open':shared?(s.opening?'Closed':'Open to all'):s.hand[i].length+' left';
      const cover=s.cover===i;
      return `<button data-train="${i}" class="${active?'fits':''} ${cover?'cover':''}" ${active && picked!=null?'':'disabled'}
        aria-label="${shared?'Mexican Train':i?label:'Your train'} ${status}, ${cover?'cover double ':''}${x}">
        <span class="owner">${label}${marked?' · '+s.hand[i].length:''}<small class="${marked?'marked':''}">${marked?engine:''}${status}</small></span>
        <span class="rail">${row.slice().reverse().map(c=>`<span>${tile(c,true)}</span>`).join('')}</span>
        <b>${x}</b></button>`;
    }).join('');
    const action=s.stock.length?'draw':'pass';
    const prompt=s.result?'':s.turn?name(s.turn)+(locked?' must cover '+R.end(s,s.cover):' is playing'):
      picked!=null?'Tap a train':!moves.length?'No match':
      locked?'Cover double '+R.end(s,s.cover):s.opening?'Start your train':'Tap a tile';
    part('prompt').innerHTML=`<span>${prompt}</span>`+(mine() && !moves.length?
      `<button id="${action}">${action==='draw'?'Draw a tile':'Pass'}</button>`:'');
    part('rack').innerHTML=s.hand[0].map(c=>`<button data-c="${c}" aria-pressed="${picked===c}"
      ${moves.some(m=>m.c===c)?'':'disabled'}>${tile(c)}</button>`).join('');
    $('scoreline').innerHTML=s.score.map((v,i)=>`<span>${name(i)} <b>${v}</b></span>`).join('');
    $('hint').disabled=!mine();
    board.dataset.turn=mine()?'me':'';
    if(s.result) report();
  }
  function report() {
    const {blocked,left,winners,over}=s.result;
    $('endh').textContent=over?(winners.length>1?'Tie':winners[0]?name(winners[0])+' wins':'You won'):blocked?'Blocked hand':T.handEnd;
    $('endb').innerHTML=s.hand.map((h,p)=>`<div class="remain"><span>${name(p)} · ${h.length} left</span><div>${h.map(c=>tile(c)).join('')}</div></div>`).join('')+
      `<table><thead><tr><th>Hand ${s.round}</th><th>Before</th><th>This hand</th><th>Total</th></tr></thead><tbody>`+
      left.map((v,i)=>`<tr class="${(over?winners.includes(i):v===Math.min(...left))?'winner':''}"><th>${name(i)}</th><td>${s.score[i]-v}</td><td>+${v}</td><td>${s.score[i]}</td></tr>`).join('')+
      '</tbody></table>';
    $('endgo').textContent=over?T.again:T.next; $('endgo').onclick=()=>deal(over);
    $('end').hidden=false; board.closest('.desk').inert=true; $('endgo').focus({preventScroll:true});
  }
  function update() {
    clearTimeout(timer); picked=null; write(key,s); render();
    if(!s.result && s.turn) timer=Computer.schedule(()=>move(R.choose(s,level)),quiet?15:650);
  }
  function move(a) {
    const human=mine();
    if(!R.play(s,a)) return;
    if(human) Soli.played();
    update();
  }
  function deal(fresh) {
    Computer.reset();
    $('end').hidden=true; board.closest('.desk').inert=false;
    s=fresh?R.start(opts):R.start(s.o,s); update();
  }
  board.onclick=e=>{
    const b=e.target.closest('button');
    if(!mine() || !b || b.disabled) return;
    if(b.id==='draw' || b.id==='pass') return move({[b.id]:true});
    if(b.dataset.train!=null) return move({c:picked,i:+b.dataset.train});
    const c=+b.dataset.c;
    picked=picked===c?null:c; render();
    if(picked!=null) board.querySelector('.fits').focus({preventScroll:true});
  };
  $('hint').onclick=()=>{
    if(!mine()) return;
    const a=R.choose(s);
    picked=a.c; render();
    const b=a.draw?$('draw'):a.pass?$('pass'):board.querySelector('[data-train="'+a.i+'"]');
    b.classList.add('advice');
  };
  $('opt').value=level;
  $('opt').onchange=e=>write(key+'-opt',level=+e.target.value);
  $('new').onclick=()=>{ if(confirm(T.sure)) deal(true); };
  panel.innerHTML=`<h2>${T.rules}</h2>`+cfg.options.map(o=>`<label class="opt"><span>${o.label}</span><select data-o="${o.id}">${o.values.map((v,i)=>
    `<option value="${v}" ${opts[o.id]===v?'selected':''}>${o.names[i]}</option>`).join('')}</select></label>`).join('')+
    `<p class="note">${T.rulesNote}</p><button class="done">${T.done}</button>`;
  $('rules').onclick=()=>panel.showModal();
  panel.onchange=e=>{ opts[e.target.dataset.o]=+e.target.value; write(key+'-rules',opts); };
  panel.onclick=e=>{ if(e.target===panel || e.target.closest('.done')) panel.close(); };
  sty.classList.add('dominoStyle');
  sty.innerHTML=['table','cards'].map((k,i)=>'<div>'+ (i?['classic','big']:['green','blue','wine','night']).map((v,j)=>
    `<button class="sw sw-${k}" data-k="${k}" data-v="${v}" aria-label="${T.styles[4*i+j]}">${i?tile(90):''}</button>`).join('')+'</div>').join('');
  $('style').onclick=()=>sty.showModal();
  sty.onclick=e=>{
    const b=e.target.closest('button');
    if(!b) { if(e.target===sty) sty.close(); return; }
    look[b.dataset.k]=b.dataset.v; write('solicards-look',look); paint();
  };
  $('end').classList.add('dominoEnd'); $('end').querySelector('.fan').remove();
  paint(); if(s) update(); else deal(true);
})();
