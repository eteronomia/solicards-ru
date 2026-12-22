// The game owns the final position and the score. Only this button opens the score.
const EndShow = (() => {
  const get = id => document.getElementById(id);
  let current;
  function reset() {
    if (!current) return;
    const {board, see, back} = current;
    board.classList.remove('finished');
    const review = get('handReview');
    if (review) {
      review.remove();
      if (current.scroll != null) scrollTo({top:current.scroll,behavior:'instant'});
    }
    current.hide();
    see.closest('.soloFinish,.boardFinish')?.remove(); see.remove(); back.remove(); get('trail')?.remove();
    current = null;
  }

  function gather(label, done) {
    const layer = document.createElement('button');
    layer.id = 'trail';
    layer.setAttribute('aria-label', label);
    layer.innerHTML = [-1.5,-.5,.5,1.5].map(i => '<i style="--offset:'+i+'"></i>').join('');
    document.body.append(layer);
    const finish = () => {
      if (!layer.isConnected) return;
      layer.remove(); done();
    };
    layer.onclick = finish;
    layer.onkeydown = e => { if (e.key === 'Escape') finish(); };
    layer.focus({preventScroll:true});
    setTimeout(finish, 950);
  }

  function present(words, line, won, solo = false, options = {}) {
    const {board = get('board'), panel = get(solo ? 'won' : 'end'), anchor, inline, bar} = options;
    const actions = solo || anchor ? null : bar || get('actions');
    if (!current) {
      const see = document.createElement('button'), back = document.createElement('button');
      const desk = board.closest('.desk'), dialog = panel instanceof HTMLDialogElement;
      function hide() {
        if (dialog) panel.close();
        else panel.hidden = true;
        if (!inline && !dialog) desk.inert = false;
        if (anchor && see.parentNode) see.parentNode.hidden = false;
      }
      current = {board, panel, see, back, hide, scroll:bar ? scrollY : null};
      board.classList.add('finished');
      see.id = 'seeResult'; see.textContent = words.see;
      back.id = 'seeTable'; back.textContent = words.back;
      if (anchor) {
        const bar = document.createElement('div'), why = document.createElement('span');
        bar.className = 'boardFinish'; bar.dir = 'auto'; why.setAttribute('role','status');
        current.why = why; bar.append(why,see); anchor.after(bar);
        panel.append(back);
      } else panel.querySelector(solo ? '#again' : '#endgo').after(back);
      // A tall table can grow as the last melds turn up. Keep the explanation
      // and its button on screen together, without hiding any part of the table.
      const reveal = () => requestAnimationFrame(() => {
        if (!see.isConnected || (dialog ? panel.open : !panel.hidden)) return;
        const top = board.getBoundingClientRect().top;
        // On a phone the home fleet sits beside the result button and can extend below it.
        const bottom = Math.max(see.getBoundingClientRect().bottom, board.querySelector('.seas .own')?.getBoundingClientRect().bottom || 0);
        if (bottom > innerHeight || top < 0 && bottom-top < innerHeight)
          scrollBy({top:Math.max(top-6,bottom-innerHeight+12),behavior:'instant'});
      });
      if (!solo) {
        // A restored hand can render before Chrome restores the scroll position.
        if (document.readyState === 'complete') reveal();
        else addEventListener('pageshow',() => document.fonts.ready.then(() => requestAnimationFrame(reveal)),{once:true});
      }
      let first = true;
      function open() {
        if (dialog) panel.showModal();
        else panel.hidden = false;
        if (inline) see.parentNode.hidden = true;
        else if (!dialog) desk.inert = true;
        back.focus({preventScroll:!inline}); panel.scrollTop = 0;
        if (bar) get('endb').scrollTop = 0;
        const list = panel.querySelector('.sk-list');
        if (list) list.scrollTop = list.scrollHeight;
      }
      back.onclick = () => {
        hide();
        see.focus({preventScroll:!solo});
        if (!solo) reveal();
      };
      see.onclick = () => {
        if (first && won && !matchMedia('(prefers-reduced-motion: reduce)').matches) gather(words.see,open);
        else open();
        first = false;
      };
      if (solo) {
        const bar = document.createElement('div');
        bar.className = 'soloFinish'; bar.setAttribute('role','status');
        bar.append(line,see); board.before(bar);
        bar.scrollIntoView({block:'nearest'});
      }
    }
    if (anchor) current.why.textContent = line;
    if (actions) {
      (bar ? bar.querySelector('p') : get('message')).textContent = line;
      if (!actions.contains(current.see)) actions.append(current.see);
    }
  }

  // A board can have its own score sheet, a native dialog, or the shared end panel.
  function review(T, line, {board = get('board'), anchor = board, panel = get('end'), inline = false, won = false} = {}) {
    if (current && (current.panel !== panel || !current.see.isConnected)) reset();
    present(T.ending,line,won,false,{board,anchor,panel,inline});
  }

  function hands(sets, names, points, face) {
    return '<div class="endHands">' + sets.map((hand,i) =>
      '<section><header>'+names[i]+' · '+points[i]+'</header><div>'+hand.map(c=>face(c)).join('')+'</div></section>'
    ).join('')+'</div>';
  }
  // The saved deal contains seat numbers only. Never copy a name into game state.
  function seats(T, key, read, write, refresh, positions) {
    const defaults = T.names.slice(), saved = read(key, []);
    const custom = Array.isArray(saved) ? saved : [];
    // These labels also appear in HTML attributes and move announcements.
    const clean = text => typeof text === 'string' ? text.replace(/[<>&"$]/g,'').trim().slice(0,20) : '';
    function labels(n) {
      if (positions) return positions(n);
      if (n === 2) return defaults.slice(0,2);
      const full = [defaults[0],T.firstSeat,defaults[2],defaults[3]];
      if (n === 3) full.splice(2,1);
      return full;
    }
    function apply(n) {
      T.seatLabels = labels(n);
      T.names = T.seatLabels.map((name,i) => clean(custom[i]) || name);
      T.tags = T.names.map((name,i) => {
        if (positions || innerWidth > 760 || !i || n === 2 || clean(custom[i]) || i === 2 && T.partner) return name;
        return T.shortSeats[n === 3 && i === 2 ? 2 : i-1];
      });
    }
    function edit(panel, n, describe = name => name) {
      const field = document.createElement('details'), title = document.createElement('summary');
      field.className = 'seatNames'; title.textContent = T.playerNames; field.append(title);
      labels(n).forEach((name,i) => {
        const label = document.createElement('label'), input = document.createElement('input');
        input.maxLength = 20; input.autocomplete = 'off'; input.value = clean(custom[i]);
        input.onchange = event => event.stopPropagation();
        input.oninput = () => { custom[i] = clean(input.value); write(key,custom); refresh(); };
        label.append(describe(name,i),input); field.append(label);
      });
      panel.querySelector('.seatNames')?.remove();
      panel.querySelector('.done').before(field);
    }
    return {apply,edit,name:(i,fallback) => clean(custom[i]) || fallback};
  }
  function boardSeats(T, labels, refresh) {
    const read = key => { try { return JSON.parse(Soli.store.getItem(key)); } catch {} };
    const write = (key,value) => { try { Soli.store.setItem(key,JSON.stringify(value)); } catch {} };
    const key = 'solicards-names-'+location.pathname;
    return seats({names:[],playerNames:T.playerNames},key,read,write,refresh,labels);
  }
  function tiles(S,T,line,tile,group,label,discard,c=S.result.c) {
    const {winners,p,pts,groups}=S.result;
    get('endb').insertAdjacentHTML('beforeend',hands(S.hand,T.names,pts,tile));
    const why=c>=0 ? line+' '+T.ending.last.replace('{}',label(c)) : line;
    present(T.ending,why,winners.length ? winners.length===1 && winners[0]===0 : p===0);
    get('rack').inert=true;
    get('sets').innerHTML=(groups || S.table).map(g=>{
      const closing=p>=0 && (groups || g.p===p || g.tiles.some(t=>S.fresh?.includes(t)));
      return '<button disabled class="'+(closing?'closing':'')+'">'+group(g)+'</button>';
    }).join('');
    if (c>=0) get(discard).classList.add('closing');
    get('sets').querySelector('.closing')?.scrollIntoView({block:'nearest'});
  }
  return {present, review, boardSeats, hands, reset, seats, tiles};
})();
// Xiangqi. a10..i1 in reading order. Positive pieces are red. A move is 100*from + to.
var Xiangqi = (() => {
  const K=1, A=2, E=3, H=4, R=5, C=6, P=7, abs = Math.abs;
  const from = m => Math.floor(m/100), to = m => m%100;
  const range = n => Array.from({length:n}, (_,i) => i);
  const cross = [[1,0],[-1,0],[0,1],[0,-1]], diag = [[1,1],[1,-1],[-1,1],[-1,-1]];
  const rays = [], steps = [], horses = [], value = [], base = [0,10000,205,220,425,950,465,95];
  // Precompute destinations and the point that must be empty (horse leg or elephant eye).
  for (const i of range(90)) {
    const x = i%9, y = Math.floor(i/9);
    const at = (a,b) => x+a<0 || x+a>8 || y+b<0 || y+b>9 ? -1 : i+a+9*b;
    rays[i] = cross.map(([a,b]) => {
      const r = [];
      for (let j=1; at(j*a,j*b)>=0; j++) r.push(at(j*a,j*b));
      return r;
    });
    horses[i] = [];
    steps[i] = []; value[i] = [];
    for (const s of [1,-1]) {
      const rank = s>0 ? 9-y : y, mid = 4-abs(x-4);
      const points = [0,0,0,0,mid*6 + Math.min(rank,5)*7,mid*2 + Math.min(rank,6)*4,mid*4,
        mid*4 + (rank<5 ? 7*(rank-3) : rank===9 ? 45 : 85 + mid*10 + (rank-5)*12)];
      for (let p=1;p<=7;p++) {
        steps[i][7+p*s] = [];
        value[i][7+p*s] = s*(base[p]+points[p]);
      }
      value[i][7] = 0;
      const add = (p,a,b,block=-1) => {
        const j = at(a,b);
        if (j>=0) steps[i][7+p*s].push([j,block]);
      };
      for (const [a,b] of cross) {
        if (abs(x+a-4)<=1 && rank-b*s<=2) add(K,a,b);
        for (const d of [-1,1]) add(H,2*a+b*d,2*b+a*d,at(a,b));
      }
      for (const [a,b] of diag) {
        if (abs(x+a-4)<=1 && rank-b*s<=2) add(A,a,b);
        if (rank-2*b*s<=4) add(E,2*a,2*b,at(a,b));
      }
      add(P,0,-s);
      if (rank>=5) { add(P,1,0); add(P,-1,0); }
    }
  }
  for (const i of range(90)) for (const [j,k] of steps[i][7+H]) horses[j].push([i,k]);

  // Only attacking pieces can reach the opposite palace.
  function check(b,s,k=b.indexOf(s)) {
    if (b[k-9*s]===-s*P || b[k-1]===-s*P || b[k+1]===-s*P) return true;
    for (const [i,leg] of horses[k]) if (b[i]===-s*H && !b[leg]) return true;
    for (const ray of rays[k]) {
      let screen = false;
      for (const j of ray) if (b[j]) {
        const p = -s*b[j];
        if (screen) { if (p===C) return true; break; }
        if (p===R || p===K) return true;
        screen = true;
      }
    }
    return false;
  }
  function moves(b,s,captures=false) {
    const list = [];
    for (let i=0;i<90;i++) {
      const p = b[i]*s;
      if (p<=0) continue;
      if (p===R || p===C) {
        for (const ray of rays[i]) {
          let screen = false;
          for (const j of ray) {
            if (!b[j]) { if (!screen && !captures) list.push(i*100+j); continue; }
            if (p===C && !screen) { screen = true; continue; }
            if (s*b[j]<0) list.push(i*100+j);
            break;
          }
        }
      } else for (const [j,leg] of steps[i][7+b[i]])
        if (!b[leg] && (captures ? s*b[j]<0 : s*b[j]<=0)) list.push(i*100+j);
    }
    return list;
  }
  function legal(b,s) {
    const k = b.indexOf(s);
    return moves(b,s).filter(m => {
      const i=from(m), j=to(m), old=b[j];
      b[j]=b[i]; b[i]=0;
      const ok = !check(b,s,i===k ? j : k);
      b[i]=b[j]; b[j]=old;
      return ok;
    });
  }
  const key = (b,s) => String.fromCharCode(s,...b.map(p => p+7));
  function position(b,turn=1) {
    return { b,turn,last:null,history:[key(b,turn)],checks:[0],line:[],result:null };
  }
  function start() {
    const b = Array(90).fill(0);
    for (const s of [1,-1]) {
      const put = (i,p) => b[s>0 ? 89-i : i] = s*p;
      [R,H,E,A,K,A,E,H,R].forEach((p,i) => put(i,p));
      put(19,C); put(25,C);
      for (let i=27;i<=35;i+=2) put(i,P);
    }
    return position(b);
  }
  // Three occurrences with the same side to move. Only unilateral perpetual check loses.
  function repetition(S,id,gives) {
    const hi = S.history.lastIndexOf(id);
    if (hi<=0) return null;
    const lo = S.history.lastIndexOf(id,hi-1);
    if (lo<0) return null;
    let us = gives, them = true;
    for (let i=S.checks.length-1;i>lo;i-=2) {
      if (!S.checks[i]) them=false;
      if (i-1>lo && !S.checks[i-1]) us=false;
    }
    return us===them ? {winner:0,why:'repeat'} : {winner:us ? -S.turn : S.turn,why:'perpetual'};
  }
  function play(S,m) {
    const {b,turn:s} = S, i=from(m), j=to(m);
    if (S.result || !legal(b,s).includes(m)) return false;
    if (b[j]) { S.history=[]; S.checks=[]; }
    b[j]=b[i]; b[i]=0; S.last=m;
    if (S.line.length<6) S.line.push(m);
    const gives = check(b,-s), id = key(b,-s);
    if (!legal(b,-s).length) S.result = {winner:s,why:gives?'mate':'stale'};
    else if (!b.some(p => abs(p)>=H)) S.result={winner:0,why:'bare'};
    else S.result = repetition(S,id,gives);
    S.history.push(id); S.checks.push(+gives); S.turn=-s;
    if (!S.result && S.history.length>120) S.result={winner:0,why:'quiet'};
    return true;
  }

  // Central cannon, screen horses, same-direction cannons and a soldier opening.
  const book = [
    [7067,724,8869,120,8988], [7067,724,8869,2938],
    [7067,2522,8869,724,8988], [6467,120,8265], [8869,2522,6467],
    [5647,2522,7067]
  ];
  let random = Math.random;
  function choose(S,level,noise) {
    const b = S.b.slice(), s = S.turn, root = legal(b,s);
    if (S.result || !root.length) return null;
    const hard = level===3;
    if (hard && S.line.length<6) {
      const lines = book.filter(l => S.line.every((m,i) => l[i]===m) && root.includes(l[S.line.length]));
      if (lines.length) return lines[Math.floor(random()*lines.length)][S.line.length];
    }
    const deadline = Date.now()+155, mate = 50000, stop = {};
    let nodes=0, best=root[0], score=0;
    for (let i=0;i<90;i++) score+=value[i][7+b[i]];
    const delta = (i,j) => value[j][7+b[i]]-value[i][7+b[i]]-value[j][7+b[j]];
    const order = m => {
      const j=to(m), i=from(m);
      return b[j] ? 20*base[abs(b[j])]-base[abs(b[i])] : Math.sign(b[i])*delta(i,j);
    };
    // Negamax with incremental scoring. In quiescence search all evasions of check.
    function search(t,d,a,z,v,ply) {
      if (hard && (++nodes>14000 || (!(nodes%256) && Date.now()>deadline))) throw stop;
      const k=b.indexOf(t), danger=check(b,t,k), quiet=d<=0 && !danger;
      if (d<=0 && (!hard || d<=-6)) return v;
      if (quiet) { if (v>=z) return v; a=Math.max(a,v); }
      const list=moves(b,t,quiet);
      list.sort((m,n) => order(n)-order(m));
      let found=false;
      for (const m of list) {
        const i=from(m), j=to(m), old=b[j], next=v+t*delta(i,j);
        b[j]=b[i]; b[i]=0;
        if (!check(b,t,i===k ? j : k)) {
          found=true;
          const n=-search(-t,d-1,-z,-a,-next,ply+1);
          a=Math.max(a,n);
        }
        b[i]=b[j]; b[j]=old;
        if (a>=z) break;
      }
      return found || quiet ? a : ply-mate;
    }
    const limit=hard ? 5 : level, spread=noise ?? (hard ? 0 : level===2 ? 85 : 260);
    root.sort((m,n) => order(n)-order(m));
    try {
      for (let d=hard ? 1 : limit;d<=limit;d++) {
        let a=-mate, pick=best;
        for (const m of root) {
          const i=from(m), j=to(m), old=b[j], next=s*(score+delta(i,j));
          b[j]=b[i]; b[i]=0;
          const rep = !old && repetition(S,key(b,-s),check(b,-s));
          const jitter = spread*(random()-.5);
          let n = rep ? rep.winner*s*(mate-1) : jitter-search(-s,d-1,-mate,jitter-a,-next,1);
          if ((!hard || d===1) && check(b,-s) && !legal(b,-s).length) n=mate-1;
          b[i]=b[j]; b[j]=old;
          if (n>a) { a=n; pick=m; }
        }
        best=pick;
        if (a>=mate-30) break;
        root.unshift(...root.splice(root.indexOf(best),1));
      }
    } catch (e) { if (e!==stop) throw e; }
    return best;
  }
  return {start,position,legal,check,play,choose,from,to,random:f => { random=f; }};
})();
if (typeof module !== 'undefined') module.exports = Xiangqi;
// Chinese chess. Keep the point numbers fixed and rotate the table for Black.
(() => {
  const $ = id => document.getElementById(id), cfg = JSON.parse($('cfg').textContent), T = cfg.t, X = Xiangqi;
  const board = $('board'), KEY = 'solicards-xiangqi';
  const read = (k,d) => { try { return JSON.parse(Soli.store.getItem(k)) ?? d; } catch { return d; } };
  const write = (k,v) => { try { Soli.store.setItem(k,JSON.stringify(v)); } catch { /* private window */ } };
  const look = { table:'green', ...read('solicards-look',{}) }, rules = { first:1, pictures:0, ...read(KEY+'-rules',{}) };
  let { S,me,wins } = read(KEY,{ S:X.start(),me:rules.first,wins:[0,0] });
  let level = read(KEY+'-opt',2), picked=-1, hint=-1, timer;
  const glyph = p => T.glyphs[p>0 ? 0 : 1][Math.abs(p)-1], color = p => p>0 ? T.red : T.black;
  const name = p => T.pieces ? T.pieces[Math.abs(p)-1] : glyph(p), mine = () => !S.result && S.turn===me;
  const view = i => (Friends.active?Friends.facing():me)>0 ? i : 89-i;

  // Lines end at the river except for the outside files. Brackets mark the cannon and soldier points.
  function lines() {
    let path='M5 5h80v90H5z M35 5l20 20m0 -20L35 25 M35 75l20 20m0 -20L35 95';
    for (let x=15;x<85;x+=10) path+='M'+x+' 5v40m0 10v40';
    for (let y=15;y<95;y+=10) path+='M5 '+y+'h80';
    for (const y of [25,35,65,75]) for (const x of (y===25 || y===75 ? [15,75] : [5,25,45,65,85]))
      for (const dx of [-1,1]) for (const dy of [-1,1]) if (x+dx>4 && x+dx<86)
        path+='M'+(x+2*dx)+' '+(y+.6*dy)+'h'+(-1.4*dx)+'v'+(1.4*dy);
    return '<svg class="print" viewBox="0 0 90 100" aria-hidden="true"><rect x="4" y="4" width="82" height="92" stroke-width=".55"/><path d="'+path+'"/><text x="25" y="52.5">楚 河</text><text x="65" y="52.5">'+T.river+'</text></svg>';
  }
  // Crown, shield, elephant, horse, wheeled chariot, cannon and infantry.
  const art = [
    'M5 19h14M5 16L3 6l5 4 4-7 4 7 5-4-2 10z',
    'M12 2l8 3v6q0 6-8 11-8-5-8-11V5zM12 6v11M8 10h8',
    'M8 6Q1 2 2 11q0 6 6 4m8-9q7-4 6 5 0 6-6 4M10 15C4 11 7 4 12 4s8 7 2 11v3q0 4-6 2l-1-2m3-8h.2m3.6 0h.2',
    'M4 21q0-6 6-9l-5 2-2-3 6-6V2l4 3q8 1 7 16zM9 9h.4M14 9q4 4 2 8',
    'M3 5v9h17l2-9-5 3-5-4-5 4zM10 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0m10 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
    'M7 11L4 6l3-2 12 7-2 4h-3M4 16a5 5 0 1 0 10 0 5 5 0 1 0-10 0M9 16h.3M14 18l7 2',
    'M7 8a5 5 0 1 0 10 0 5 5 0 1 0-10 0M10 13l-2 5H6l-1 3h14l-1-3h-2l-2-5'
  ];
  function disc(p) {
    const face = rules.pictures ? '<svg viewBox="0 0 24 24"><path d="'+art[Math.abs(p)-1]+'"/></svg>' : glyph(p);
    return '<span class="disc'+(p>0?' vermilion':'')+'">'+face+'</span>';
  }
  board.innerHTML='<div class="notice" role="status"></div><div class="wood">'+lines()+'</div>';
  const wood=board.lastElementChild, notice=board.firstElementChild;
  for (let i=0;i<90;i++) wood.append(document.createElement('button'));
  board.append($('scoreline'));
  const cells=[...wood.querySelectorAll('button')];
  function render(msg) {
    const check=X.check(S.b,S.turn), show=rules.moves ?? level===1;
    const legal=picked>=0 && show ? X.legal(S.b,S.turn).filter(m => X.from(m)===picked).map(X.to) : [];
    board.dataset.turn=S.result ? 'end' : mine() ? 'me' : 'cpu';
    $('hint').disabled=!mine();
    notice.classList.toggle('danger',check);
    notice.textContent=S.result ? T[S.result.why] : [check ? T.check : '',msg || (mine() ? picked<0 ? T.turn : name(S.b[picked]) : T.wait)].filter(Boolean).join(' · ');
    cells.forEach((el,n) => {
      const i=view(n), p=S.b[i], mark=S.last!=null && (i===X.from(S.last) || i===X.to(S.last));
      el.dataset.i=i;
      el.className=[mark?'recent':'',i===picked?'chosen':'',i===hint?'suggest':legal.includes(i)?'legal':'',check && p===S.turn?'checked':''].join(' ');
      const label=(p ? color(p)+' '+name(p)+' ' : '')+String.fromCharCode(97+i%9)+(10-Math.floor(i/9));
      el.setAttribute('aria-label',label);
      el.title=p ? name(p) : '';
      el.innerHTML=p ? disc(p) : '';
    });
    $('scoreline').innerHTML='<span>'+T.you+' · '+color(me)+'</span><span>'+T.wins+' <b>'+wins[0]+'</b></span><span>'+T.losses+' <b>'+wins[1]+'</b></span>';
  }
  function finish() {
    const {winner,why}=S.result;
    $('endh').textContent=!winner ? T.draw : winner===me ? T.won : T.lost;
    $('endb').innerHTML='<p>'+T[why]+'</p>';
    $('end').querySelector('.xqMedal').innerHTML=winner ? disc(winner) : disc(1)+disc(-1);
    $('endgo').textContent=T.again;
    EndShow.review(T,$('endh').textContent+' · '+T[why]);
  }
  function update() {
    clearTimeout(timer); picked=hint=-1;
    write(KEY,{S,me,wins}); render();
    if (S.result) timer=setTimeout(finish,1100);
    else if (!mine()) timer=Computer.schedule(() => play(X.choose(S,level)),matchMedia('(prefers-reduced-motion: reduce)').matches ? 140 : 630);
  }
  function play(m) {
    if (Friends.active && !X.legal(S.b,S.turn).includes(m)) return render(T.invalid);
    if (Friends.play(m)) return;
    const human = mine();
    if (!X.play(S,m)) return render(T.invalid);
    if (human) Soli.played();
    if (S.result?.winner) wins[S.result.winner===me ? 0 : 1]++;
    update();
  }
  wood.onclick = e => {
    const b=e.target.closest('button');
    if (!b || !mine()) return;
    const i=+b.dataset.i;
    hint=-1;
    if (S.b[i]*me>0) { picked=i===picked ? -1 : i; render(); }
    else if (picked>=0) play(100*picked+i);
  };
  $('hint').onclick=() => { const m=X.choose(S,3); picked=X.from(m); hint=X.to(m); render(T.hint); };
  function fresh() {
    EndShow.reset();
    Computer.reset(); S=X.start(); me=rules.first; $('end').hidden=true; board.closest('.desk').inert=false; update(); }
  $('new').onclick=() => { if (!S.last || S.result || confirm(T.sure)) fresh(); };
  $('endgo').onclick=fresh;
  $('opt').value=level;
  $('opt').onchange=() => { level=+$('opt').value; write(KEY+'-opt',level); render(); };
  const panel=$('rulesBox');
  $('rules').onclick=() => {
    panel.innerHTML='<h2>'+T.rules+'</h2>'+cfg.options.map(o =>
      '<label class="opt"><span>'+o.label+'<small>'+o.note+'</small></span><select data-o="'+o.id+'">'+o.values.map((v,i) =>
        '<option value="'+v+'"'+(v===(rules[o.id] ?? +(level===1))?' selected':'')+'>'+o.names[i]+'</option>').join('')+'</select></label>'
    ).join('')+'<button class="done">'+T.done+'</button>';
    panel.showModal();
  };
  panel.onchange=({target:b}) => { rules[b.dataset.o]=+b.value; write(KEY+'-rules',rules); render(); };
  panel.onclick=e => { if (e.target===panel || e.target.closest('.done')) panel.close(); };
  const sty=$('sty'), paint=() => { document.documentElement.dataset.table=look.table; };
  $('style').setAttribute('aria-label',T.style);
  sty.innerHTML='<div>'+['green','blue','wine','night'].map(v => '<button class="sw sw-table" data-v="'+v+'" aria-label="'+T.styles[v]+'"></button>').join('')+'</div>';
  sty.onclick=e => {
    if (e.target===sty) sty.close();
    if (e.target.dataset.v) { look.table=e.target.dataset.v; write('solicards-look',look); paint(); }
  };
  $('style').onclick=() => sty.showModal();
  // As in Cribbage, leave a whole link at the start of the phone strip.
  function align() {
    const nav=document.querySelector('.head.strip .games');
    if (!nav || innerWidth>760) return;
    const edge=nav.getBoundingClientRect().left;
    const first=[...nav.querySelectorAll('a')].find(a => a.getBoundingClientRect().left>=edge-1);
    const shift=first?.getBoundingClientRect().left-edge;
    if (shift>1) {
      nav.style.paddingInlineEnd=(parseFloat(getComputedStyle(nav).paddingInlineEnd)+shift)+'px';
      nav.scrollLeft+=shift;
    }
  }
  addEventListener('resize',align);
  document.fonts.ready.then(align);
  paint();
  Friends.mount(X,rules,s=>{
    clearTimeout(timer); S=s; me=Friends.me(); picked=hint=-1; render();
  },(s,m)=>[X.from(m),X.to(m)].map(i=>String.fromCharCode(97+i%9)+(10-Math.floor(i/9))).join(' → '),[T.red,T.black]);
  Friends.solo(()=>{ update(); });
})();
