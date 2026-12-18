// Home games. Same card numbers as the four-seat table. No DOM or clocks here.
var Pack = (() => {
  let rand = Math.random;
  const range = n => Array.from({length:n}, (_,i) => i), rank = c => c % 13, red = c => Math.floor(c / 13) % 2;
  const pick = a => a[Math.floor(rand()*a.length)];
  function shuffle(a) {
    for (let i=a.length-1;i;i--) { const j=Math.floor(rand()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; }
    return a;
  }
  function start(g, options={}, prev) {
    const o = {players:g==='gofish'?3:2, size:15, target:25, ...options}, n=o.players, stock=shuffle(range(52));
    const dealer=Math.floor(rand()*n), turn=(dealer+1)%n, seats=range(n);
    const S={g,o,turn,stock,hand:seats.map(()=>[]),points:seats.map(()=>0),history:[],moves:0};
    if (g==='speed') {
      S.totals=prev?.totals.slice() || [0,0];
      S.draw=seats.map(()=>stock.splice(0,o.size));
      S.hand=S.draw.map(d=>d.splice(0,5));
      S.piles=[[],[]]; S.ready=false; return S;
    }
    const size=g==='gofish' && n>2 ? 5 : 7;
    for (let i=0;i<size*n;i++) S.hand[(turn+i)%n].push(stock.pop());
    if (g==='gofish') seats.forEach(p=>books(S,p));
    else S.piles=range(8).map(i=>i<4?[stock.pop()]:[]);
    return S;
  }
  function finish(S, scores, over=true) {
    const top=Math.max(...scores), best=scores.indexOf(top);
    S.result={winner:scores.lastIndexOf(top)===best?best:-1,over};
  }
  const remove=(a,c)=>a.splice(a.indexOf(c),1);
  // Speed (Pagat, Spit / Speed). A single reserve represents pairs turned together.
  const fits=(a,b)=>[1,12].includes(Math.abs(rank(a)-rank(b)));
  const moves=(h,t)=>h.flatMap(c=>t.flatMap((x,i)=>fits(c,x)?[{c,i}]:[]));
  const plays=(S,p)=>moves(S.hand[p],S.piles.map(a=>a.at(-1)));
  const blocked=S=>!plays(S,0).length && !plays(S,1).length;
  const pace=level=>[0,3200,1950,1100][level];
  function speed(S,p,{c,i,flip}) {
    if (flip) {
      if (!blocked(S)) return false;
      if (S.stock.length<2) {
        for (const a of S.piles) S.stock.push(...a.splice(0,a.length-1));
        shuffle(S.stock);
      }
      S.piles.forEach(a=>a.push(S.stock.pop())); S.ready=true;
    } else {
      const h=S.hand[p];
      if (!h.includes(c) || !fits(c,S.piles[i]?.at(-1))) return false;
      S.piles[i].push(c); remove(h,c);
      if (S.draw[p].length) h.push(S.draw[p].pop());
      if (!h.length) {
        S.points[p]=S.hand[1-p].length+S.draw[1-p].length;
        S.totals[p]+=S.points[p]; finish(S,S.totals,S.totals[p]>=S.o.target);
      }
    }
    return true;
  }
  function race(S,p,l) {
    const h=S.hand[p], t=S.piles.map(a=>a.at(-1)), a=moves(h,t);
    if (!a.length) return null;
    if (l===1) return pick(a);
    // Keep an exit on the other pile. Search only the cards already in hand.
    function depth(hand,t,m,left) {
      const rest=hand.filter(c=>c!==m.c), tops=t.slice(); tops[m.i]=m.c;
      const next=moves(rest,tops);
      return left && next.length ? 1+Math.max(...next.map(x=>depth(rest,tops,x,left-1))) : .01*next.length;
    }
    return best(a,m=>depth(h,t,m,l===3?4:0));
  }
  function best(a,score) {
    let high=-Infinity, out;
    for (const m of a) { const v=score(m); if (v>high) { high=v; out=m; } }
    return out;
  }
  // Go Fish. History contains only public questions, transfers and shown draws.
  const count=(h,r)=>h.filter(c=>rank(c)===r).length;
  function books(S,p) {
    const made=[];
    for (let r=0;r<13;r++) if (count(S.hand[p],r)===4) {
      S.hand[p]=S.hand[p].filter(c=>rank(c)!==r); made.push(r); S.points[p]++;
    }
    return made;
  }
  function fish(S,p,{q,r}) {
    if (q===p || !S.hand[q] || !count(S.hand[p],r)) return false;
    const got=S.hand[q].filter(c=>rank(c)===r);
    S.hand[q]=S.hand[q].filter(c=>rank(c)!==r);
    const c=got.length?null:S.stock.pop(), hit=c!=null && rank(c)===r;
    S.hand[p].push(...(got.length?got:[c]));
    S.history.push({p,q,r,n:got.length,hit,made:books(S,p)});
    if (!S.stock.length || S.hand.some(h=>!h.length)) finish(S,S.points);
    else if (!got.length && !hit) S.turn=(p+1)%S.o.players;
    return true;
  }
  function ask(S,p,l) {
    const h=S.hand[p], ranks=[...new Set(h.map(rank))], others=range(S.o.players).filter(q=>q!==p);
    if (l===1) return {q:pick(others),r:pick(ranks)};
    const known=S.hand.map(()=>[]), miss=S.hand.map(()=>[]);
    for (const e of l===3?S.history:S.history.slice(-2)) {
      known[e.q][e.r]=0; miss[e.q][e.r]=1;
      known[e.p][e.r]=(known[e.p][e.r]||1)+e.n+Number(e.hit);
      if (!e.n && !e.hit) miss[e.p]=[];
      for (const r of e.made) known[e.p][r]=0;
    }
    return best(others.flatMap(q=>ranks.map(r=>({q,r}))),({q,r})=>{
      const n=count(h,r), k=known[q][r]||0;
      return (k?100+k*5:miss[q][r]?-50:0)+(l===3?S.hand[q].length-n*2+(k+n===4?30:0):0)+rand();
    });
  }
  // Kings in the Corner. Piles 0..3 are the sides, 4..7 the corners.
  const down=(c,x)=>rank(c)+1===rank(x) && red(c)!==red(x);
  function corners(h,a) {
    const out=[];
    for (let i=0;i<8;i++) {
      const x=a[i].at(-1);
      const ok=c=>x==null ? i<4 || rank(c)===12 : down(c,x);
      for (const c of h) if (ok(c)) out.push({c,i});
      for (let j=0;j<4;j++) if (a[j].length && (x!=null || i>=4) && ok(a[j][0])) out.push({j,i});
    }
    return out;
  }
  function kings(S,p,m) {
    const h=S.hand[p], a=S.piles, all=corners(h,a);
    if (m.end) {
      if (all.some(x=>x.c!=null)) return false;
      if (S.stock.length) h.push(S.stock.pop());
      S.turn=(p+1)%S.o.players;
      if (!S.stock.length && S.hand.every(b=>!corners(b,a).length)) finish(S,S.hand.map(b=>-b.length));
    } else {
      if (!all.some(x=>x.c===m.c && x.i===m.i && x.j===m.j)) return false;
      if (m.j!=null) a[m.i].push(...a[m.j].splice(0));
      else { remove(h,m.c); a[m.i].push(m.c); }
      if (!h.length) { S.points[p]=1; finish(S,S.points); }
    }
    return true;
  }
  function build(S,p,l) {
    const h=S.hand[p], a=S.piles, all=corners(h,a);
    if (!all.length) return {end:true};
    if (l===1) return pick(all.filter(m=>m.c!=null)) || (S.stock.length?{end:true}:pick(all));
    if (l===2) return all.find(m=>m.c!=null && (a[m.i].length || m.i>=4)) || all.find(m=>m.c!=null) || (S.stock.length && rand()<.2?{end:true}:all[0]);
    // Search chains of hand plays and pile moves. Empty sides are interchangeable.
    let budget=450;
    function search(h,a,d) {
      let value=-100*h.length - a.reduce((n,b,i)=>n+(b.length?rank(b.at(-1))*.1:i<4?5:0),0), move;
      if (h.length && d && --budget>0) {
        const first=a.findIndex(b=>!b.length), corner=a.findIndex((b,i)=>i>=4 && !b.length);
        const opts=corners(h,a).filter(m=>a[m.i].length || m.i===corner || (m.i===first && rank(m.c)!==12));
        opts.sort((x,y)=>Number(y.c!=null)-Number(x.c!=null) || y.i-x.i);
        for (const m of opts) {
          const b=a.slice(), hand=m.c==null?h:h.filter(c=>c!==m.c);
          b[m.i]=a[m.i].concat(m.c??a[m.j]); if (m.j!=null) b[m.j]=[];
          const v=search(hand,b,d-1).value-.1;
          if (v>value) { value=v; move=m; }
          if (value>-90 || budget<=0) break;
        }
      }
      return {value,move};
    }
    return search(h,a,7).move || all.find(m=>m.c!=null) || (S.stock.length?{end:true}:all[0]);
  }
  function play(S,p,m) {
    if (!m || S.result || (S.g!=='speed' && p!==S.turn)) return false;
    if (!({speed,gofish:fish,kings})[S.g](S,p,m)) return false;
    S.moves++; return true;
  }
  const choose=(S,p,l)=>({speed:race,gofish:ask,kings:build})[S.g](S,p,l);
  return {start,play,choose,pace,plays,blocked,corners,rank,random:f=>{rand=f;}};
})();
if (typeof module === 'object') module.exports = Pack;
// Speed, Go Fish and Kings in the Corner. Only public cards go on the felt.
(() => {
  const $=id=>document.getElementById(id), cfg=JSON.parse($('cfg').textContent), G=cfg.game, T=cfg.t;
  const KEY='solicards-'+G, RKEY=KEY+'-rules', OPTS=cfg.options, board=$('board'), deck=cfg.decks[0];
  const read=(k,d)=>{ try { return JSON.parse(Soli.store.getItem(k))??d; } catch { return d; } };
  const write=(k,v)=>{ try { Soli.store.setItem(k,JSON.stringify(v)); } catch {} };
  const rules={...Object.fromEntries(OPTS.map(o=>[o.id,o.def])),...read(RKEY,{})};
  const speed=G==='speed', fish=G==='gofish', quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rank=Pack.rank, suit=c=>Math.floor(c/13), ranks=['A','2','3','4','5','6','7','8','9','10','J','Q','K'], suits=['♠︎','♥︎','♣︎','♦︎'];
  const name=c=>ranks[rank(c)]+suits[suit(c)], label=c=>deck.ranks[rank(c)]+' of '+deck.suits[suit(c)];
  const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
  const saved=read(KEY,{}), wins=saved.wins||[0,0];
  let S=saved.S, level=read(KEY+'-opt',2), timer, sel={}, who=1, note='', due=0;
  board.classList.add('pack');
  document.documentElement.style.setProperty('--back','url('+deck.back+')');
  const back='<span class="card"><i class="back"></i></span>';
  function card(c) {
    const s=suit(c),r=rank(c);
    return `<span class="card up ${s%2?'red':''} ${r>9?'pic':''}"><i class="face" style="--s:${s};--r:${r}"><b>${ranks[r]}</b><u>${suits[s]}</u><em>${suits[s]}</em></i></span>`;
  }
  const button=(k,v,html,on=false,lit=false,title='')=>`<button data-${k}="${v}" class="${on?'chosen':''} ${lit?'lit':''}" ${title?'aria-label="'+esc(title)+'"':''}>${html}</button>`;
  const pile=n=>'<span class="stack">'+(n?back:'')+'<strong>'+n+'</strong></span>';
  function render() {
    const h=S.hand[0], blocked=speed && Pack.blocked(S), mine=!S.result && (speed || !S.turn);
    const moves=speed?Pack.plays(S,0):fish?[]:Pack.corners(h,S.piles);
    board.dataset.turn=mine?'me':'';
    board.classList.toggle('jumbo',board.clientWidth<760 || look.cards==='big');
    let center='', prompt='', action='', seats='';
    for (let p=1;p<S.hand.length;p++) {
      const n=S.hand[p].length, text=T.names[p]+' · '+n+(n===1?' card':' cards');
      seats+=fish?button('q',p,text,who===p):'<strong class="'+(!speed && p===S.turn?'active':'')+'">'+text+'</strong>';
    }
    if (speed) {
      seats+=pile(S.draw[1].length);
      const reserves=S.stock.length-(S.ready?0:2);
      center=pile(Math.floor(reserves/2))+S.piles.map((a,i)=>button('i',i,a.length?card(a.at(-1)):back,false,moves.some(m=>m.c===sel.c && m.i===i),a.length?label(a.at(-1)):'Center pile')).join('')+pile(Math.ceil(reserves/2));
      prompt=!S.ready?'One up or down':blocked?'Both players are stuck':!moves.length?'Wait for Anna to play':sel.c!=null?'Pick a center pile':'Tap a card to play';
      action=blocked?button('flip',1,S.ready?'Flip two cards':'Start'):'<strong>Draw pile · '+S.draw[0].length+'</strong>';
    } else if (fish) {
      const last=S.history.at(-1);
      const event=last ? T.names[last.p]+' asked '+(last.q?T.names[last.q]:'you')+' for '+T.plurals[last.r]+'.' : '';
      center=pile(S.stock.length)+'<div>'+ event +'<br><strong>'+esc(S.note||'')+'</strong></div>';
      prompt=mine?'Tap a card to ask '+T.names[who]:T.names[S.turn]+"’s turn";
      action=mine && S.hand.length>2?'Tap a name to switch players':'';
    } else {
      center=[4,0,5,3,-1,1,7,2,6].map(i=>{
        if (i<0) return pile(S.stock.length);
        const a=S.piles[i], lit=moves.some(m=>m.i===i && (sel.c!=null?sel.c===m.c:sel.j!=null && sel.j===m.j));
        const first=a.length>1?'<small>'+name(a[0])+'</small>':'';
        return button('i',i,a.length?first+card(a.at(-1)):'<span class="empty">'+(i<4?'Any':'K')+'</span>',sel.j===i,lit,a.length?a.map(label).join(', '):i<4?'Any card':'King');
      }).join('');
      const can=moves.some(m=>m.c!=null);
      prompt=!mine?T.names[S.turn]+"’s turn":sel.c!=null || sel.j!=null?'Tap a highlighted space':can?(moves.some(m=>m.j!=null)?'Choose a card or move a pile':'Choose a card'):moves.length?'Move a pile or end your turn':'End your turn';
      if (mine && !can) action=button('end',1,S.stock.length?'Draw and end turn':'Pass');
    }
    const cards=speed?h:[...h].sort((a,b)=>rank(a)-rank(b));
    const per=h.length?Math.ceil(h.length/Math.ceil(h.length/(board.clientWidth<620?9:14))):1;
    const hand=cards.map(c=>button('c',c,card(c),sel.c===c,!fish && mine && moves.some(m=>m.c===c),label(c))).join('');
    board.innerHTML='<div class="seats">'+seats+'</div><div class="center">'+center+'</div><div class="prompt" aria-live="polite">'+esc(note||prompt)+'</div><div class="controls">'+action+'</div><div class="holding" style="--n:'+per+'">'+hand+'</div>';
    if (speed && due && !blocked) {
      board.querySelector('.seats').insertAdjacentHTML('beforeend','<i class="pace"></i>');
      board.querySelector('.pace').animate([{scale:'1 1'},{scale:'0 1'}],{duration:Math.max(0,due-performance.now()),fill:'forwards'});
    }
    const cells=(speed?S.totals:S.points).map((v,p)=>'<span>'+T.names[p]+' <b>'+v+'</b></span>').join('');
    $('scoreline').innerHTML=(fish?'<span>Books</span>':'')+(speed||fish?cells:'')+(speed?'<span>Game to <b>'+S.o.target+'</b></span>':'')+
      '<span class="tally">Wins <b>'+wins[0]+'</b></span><span class="tally">Losses <b>'+wins[1]+'</b></span>';
  }
  function finish() {
    const {winner,over}=S.result, win=winner===0;
    $('endh').textContent=!over?T.handEnd:winner<0?'Tie game':win?'You win':T.names[winner]+' wins';
    $('end').querySelector('.fan').hidden=!over || !win;
    $('endb').innerHTML='<table><thead><tr><th></th><th>'+(fish?'Books':speed?'This hand':'Cards left')+'</th>'+(speed?'<th>Total</th>':'')+'</tr></thead><tbody>'+
      S.hand.map((h,p)=>'<tr><th>'+T.names[p]+'</th><td>'+(fish||speed?S.points[p]:h.length)+'</td>'+(speed?'<td>'+S.totals[p]+'</td>':'')+'</tr>').join('')+'</tbody></table>';
    $('endgo').textContent=over?T.again:T.next;
    $('endgo').onclick=()=>deal(!over);
    $('end').hidden=false; board.inert=true; $('endgo').focus();
  }
  function next() {
    clearTimeout(timer); due=0;
    if (S.result) finish();
    else if (speed && Pack.plays(S,1).length) {
      const ms=Pack.pace(level)*(1+.3*Math.random());
      due=performance.now()+Computer.delay(ms); timer=Computer.schedule(()=>move(1,Pack.choose(S,1,level)),ms);
    } else if (!speed && S.turn) timer=Computer.schedule(()=>move(S.turn,Pack.choose(S,S.turn,level)),quiet?150:fish?1600:680);
    write(KEY,{S,wins}); render();
  }
  function deal(again=false) {
    Computer.reset();
    S=Pack.start(G,again?S.o:rules,again?S:null); sel={}; note=''; who=1;
    $('end').hidden=true; board.inert=false; next();
  }
  function move(p,m) {
    const prev=S.hand[0].slice();
    if (!Pack.play(S,p,m)) { note="That doesn't fit"; sel={}; return render(); }
    if (!p) Soli.played();
    sel={}; note='';
    if (fish) {
      const e=S.history.at(-1), drawn=S.hand[0].find(c=>!prev.includes(c));
      S.note=e.made.length?T.names[p]+' made a book of '+T.plurals[e.made[0]]+'!':
        e.n?T.names[p]+' got '+e.n+(e.n===1?' card.':' cards.')+(p || S.result?'':' Ask again!'):
        e.hit?(p || S.result?'A match!':'A match! Ask again.'):p?'Go fish!':'Go fish! You drew the '+label(drawn)+'.';
    }
    if (S.result?.over && S.result.winner>=0) wins[Number(S.result.winner!==0)]++;
    next();
  }
  board.onclick=ev=>{
    const b=ev.target.closest('button'); if (!b || board.dataset.turn!=='me') return;
    const d=b.dataset; note='';
    if (d.end || d.flip) return move(0,d);
    if (d.q) who=+d.q;
    if (d.c!=null) {
      const c=+d.c;
      if (fish) return move(0,{q:who,r:rank(c)});
      const a=(speed?Pack.plays(S,0):Pack.corners(S.hand[0],S.piles)).filter(m=>m.c===c);
      if (speed && a.length===1) return move(0,a[0]);
      if (!a.length) note='Try another card';
      sel=a.length && sel.c!==c?{c}:{};
    }
    if (d.i!=null) {
      const i=+d.i;
      if (sel.j===i) sel={};
      else if (sel.c!=null || sel.j!=null) return move(0,{...sel,i});
      else if (!speed && Pack.corners(S.hand[0],S.piles).some(m=>m.j===i)) sel={j:i};
      else note=speed?'Choose a card first':'Choose a card or a movable pile';
    }
    render();
  };
  $('hint').onclick=()=>{
    if (board.dataset.turn!=='me') return;
    const m=Pack.choose(S,0,3); note='';
    if (fish) { who=m.q; sel={c:S.hand[0].find(c=>rank(c)===m.r)}; }
    else if (m && !m.end) { sel=m; note='Tap the highlighted pile'; }
    else if (m?.end) note='End your turn';
    render();
  };
  $('new').onclick=()=>{ if (!S.moves || confirm(T.sure)) deal(); };
  const pickLevel = $('opt'); pickLevel.value = String(level); if (pickLevel.selectedIndex < 0) { pickLevel.value = '2'; level = 2; }
  pickLevel.onchange = () => { level = Number(pickLevel.value); try { Soli.store.setItem(`${KEY}-opt`, level); } catch { /* private window */ } };
  const panel = $('rulesBox');
  if (panel) {
    const fill = () => { panel.innerHTML = `<h2>${esc(T.rules)}</h2>${OPTS.map((o) => (o.values ? `<label class="opt"><span>${esc(o.label)}${o.note ? `<small>${esc(o.note)}</small>` : ''}</span><select data-o="${o.id}">${o.values.map((v, i) => `<option value="${v}"${String(rules[o.id]) === String(v) ? ' selected' : ''}>${esc(o.names?.[i] ?? v)}</option>`).join('')}</select></label>` : `<label class="opt"><input type="checkbox" data-o="${o.id}"${rules[o.id] ? ' checked' : ''}> <span>${esc(o.label)}${o.note ? `<small>${esc(o.note)}</small>` : ''}</span></label>`)).join('')}<p class="note">${esc(T.rulesNote)}</p><button type="button" class="done">${esc(T.done)}</button>`; };
    $('rules').onclick = () => { fill(); panel.showModal(); };
    panel.addEventListener('click', (ev) => { if (ev.target === panel || ev.target.closest('.done')) panel.close(); });
    panel.addEventListener('change', (ev) => { const o = ev.target.dataset.o; if (!o) return; rules[o] = ev.target.type === 'checkbox' ? ev.target.checked : Number(ev.target.value); try { Soli.store.setItem(RKEY, JSON.stringify(rules)); } catch { /* private window */ } });
  }
  const root = document.documentElement, look = { table: 'green', back: 'red', cards: 'classic' }; try { Object.assign(look, JSON.parse(Soli.store.getItem('solicards-look') || '{}')); } catch { /* private window */ }
  const paint = () => { for (const k in look) root.dataset[k] = look[k]; }; paint();
  const sty = $('sty');
  sty.innerHTML = Object.entries({ table: ['green', 'blue', 'wine', 'night'], back: ['red', 'blue', 'green', 'black'], cards: ['classic', 'big'] }).map(([k, v]) => `<div data-row="${k}">${v.map((x) => `<button type="button" class="sw sw-${k}" data-k="${k}" data-v="${x}" aria-label="${k}: ${x}"></button>`).join('')}</div>`).join('');
  sty.onclick = (ev) => { const b = ev.target.closest('button'); if (!b) { if (ev.target === sty) sty.close(); return; } look[b.dataset.k] = b.dataset.v; try { Soli.store.setItem('solicards-look', JSON.stringify(look)); } catch { /* private window */ } paint(); render(); };
  $('style').onclick = () => sty.showModal();

  if (speed) {
    // Both players can move at once in Speed. Pause the opponent while the
    // real hand is inaccessible, just as when the rules are open.
    function resume() {
      if (!board.inert && !document.hidden && !panel.open && !sty.open) next();
    }
    new MutationObserver(() => {
      if (board.inert) clearTimeout(timer);
      else resume();
    }).observe($('last-move'), {attributeFilter:['aria-busy']});
    for (const dialog of [panel,sty]) {
      dialog.addEventListener('beforetoggle',e=>{ if (e.newState==='open') clearTimeout(timer); });
      dialog.addEventListener('close',resume);
    }
    document.addEventListener('visibilitychange',()=>{ if (document.hidden) clearTimeout(timer); else resume(); });
  }
  addEventListener('resize',render);
  if (S) next(); else deal();
})();
