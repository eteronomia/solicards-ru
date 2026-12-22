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
// Positional card tables have their own play area, often redrawn at every move.
// Keep the review outside that area so resizing never dismisses a result.
const CardReview = (() => {
  const get = id => document.getElementById(id);
  function seats(cfg, count, redraw, partners = false) {
    const T = cfg.t, words = T.cardSeats, you = T.you;
    const key = 'solicards-' + cfg.game + '-names';
    const read = k => { try { return JSON.parse(Soli.store.getItem(k)); } catch { return []; } };
    const write = (k,v) => { try { Soli.store.setItem(k,JSON.stringify(v)); } catch {} };
    const panel = get('rulesBox'), names = [], model = {names,playerNames:words.playerNames};
    let size = count, paired = partners;
    const positions = n => n === 2 ? [you,words.opponent] :
      n === 3 ? [you,words.left,words.right] :
      n === 5 ? [you,'Ouest','Nord-Ouest','Nord-Est','Est'] :
      [you,words.left,paired ? words.partner : words.top,words.right];
    const editor = EndShow.seats(model,key,read,write,() => { apply(size); redraw(); },positions);
    function apply(n) {
      size = n;
      editor.apply(n);
      names.splice(0,names.length,...model.names);
      T.you = names[0];
      if (n === 2) T.cpu = T.rival = names[1];
      for (const p of [0,1]) {
        const node = get('p'+p)?.previousSibling;
        if (node?.nodeType === Node.TEXT_NODE) node.data = names[p]+' ';
      }
    }
    apply(size);
    const edit = () => editor.edit(panel,size,(name,i) => {
      if (!i || size === 2 || paired && i === 2) return name;
      return words.descriptions?.[name] || words.opponent+' ('+name+')';
    });
    if (cfg.game === 'bridge') {
      panel.innerHTML = '<button class="done">'+T.done+'</button>';
      get('rules').onclick = () => panel.showModal();
      panel.querySelector('button').onclick = () => panel.close();
    }
    // Deck switches may replace the contents of the open Rules dialog.
    new MutationObserver(() => {
      if (panel.open && !panel.querySelector('.seatNames')) edit();
    }).observe(panel,{childList:true,attributes:true,attributeFilter:['open']});
    return {names, resize(n, teams = partners) {
      if (n !== size || paired !== teams) {
        paired = teams;
        apply(n);
        if (panel.open) edit();
      }
    }};
  }
  function show(T,line,won,evidence = '') {
    let bar = get('handReview');
    if (!bar) {
      bar = document.createElement('section');
      bar.id = 'handReview';
      bar.innerHTML = '<div class="evidence"></div><p role="status" dir="auto"></p>';
      get('board').after(bar);
    }
    const style = getComputedStyle(get('board'));
    for (const key of ['--deck','--ratio','--cols']) bar.style.setProperty(key,style.getPropertyValue(key));
    bar.firstChild.innerHTML = evidence;
    EndShow.present(T.ending,line,won,false,{bar});
  }
  function cards(list,face,value) {
    return list.map(c => '<span>'+face(c)+(value ? '<b>'+value(c)+'</b>' : '')+'</span>').join('');
  }
  const mini = (rank,suit,label) => '<i class="mini" role="img" aria-label="'+label+'" style="--r:'+rank+';--s:'+suit+'"></i>';
  function rows(hands,names,face,value) {
    return hands.map((h,p) => h.length ? '<div class="reviewCards"><strong>'+names[p]+'</strong>'+cards(h,face,value)+'</div>' : '').join('');
  }
  function tricks(history,names,face,value) {
    return history.map(({trick,winner},i) => '<div class="reviewCards"><strong>'+(i+1)+'. '+names[winner]+'</strong>'+
      cards(trick.map(x=>x[1]),face)+(value ? '<b>'+value(trick,i)+'</b>' : '')+'</div>').join('');
  }
  return {seats,show,mini,rows,tricks,cards};
})();
// Two seats, physical sheet indices. Pagat, Argentinean Truco and Brazilian Truco.
// Falta in malas and the 2-point Mineiro ladder follow the Spanish and Portuguese rules respectively.
var Truco = (() => {
  let rand = Math.random;
  const order = [3,4,5,6,11,10,12,0,1,2], fixed = [29,19,0,45], bravas = [0,20,6,36];
  const range = (n) => Array.from({ length:n }, (_, i) => i);
  const french = range(52).filter((c) => order.includes(c % 13)), spanish = range(40);
  const clean = french.filter((c) => fixed.includes(c) || order.indexOf(c % 13) >= 4);
  const pack = (o) => !o.br ? spanish : o.mineiro && o.clean ? clean : french;
  const tops = (o, vira) => !o.br ? bravas : o.mineiro ? fixed : [2,1,0,3].map((s) => 13*s + order[(order.indexOf(vira % 13)+1)%10]);
  function strength(o, vira) {
    const high = tops(o, vira);
    return range(o.br ? 52 : 40).map((c) => high.includes(c) ? 13-high.indexOf(c) :
      o.br ? order.indexOf(c%13) : [7,8,9,0,1,2,3,4,5,6][c%10]);
  }
  const suit = (c) => Math.floor(c/10), pip = (c) => c%10 < 7 ? c%10+1 : 0;
  const flower = ([a,b,c]) => suit(a) === suit(b) && suit(b) === suit(c);
  function count([a,b,c], flor = false) {
    const pair = (x,y) => suit(x) === suit(y) ? 20+pip(x)+pip(y) : Math.max(pip(x),pip(y));
    return flor ? 20+pip(a)+pip(b)+pip(c) : Math.max(pair(a,b),pair(b,c),pair(a,c));
  }
  const original = (S,p) => S.hand[p].concat(S.played[p]);
  const rest = (S) => S.goal-Math.max(...S.score);
  const falta = (S,p) => S.goal === 30 && rest(S) > 15 ? 30-S.score[p] : rest(S);
  function start(o = {}, prev, first = prev ? 1-prev.first : +(rand() < .5)) {
    const d = pack(o).slice(), hand = [[],[]], score = prev ? prev.score.slice() : [0,0];
    const draw = () => d.splice(Math.floor(rand()*d.length),1)[0];
    for (let i=0; i<3; i++) for (const p of [first,1-first]) hand[p].push(draw());
    const vira = o.br && !o.mineiro ? draw() : -1, ladder = !o.br ? [1,2,3,4] : o.mineiro ? [2,4,8,10,12] : [1,3,6,9,12];
    const special = o.br ? score.indexOf(12-ladder[0]) : -1, iron = special >= 0 && score[0] === score[1];
    return { o, score, first, hand, vira, power:strength(o,vira), ladder, goal:o.br ? 12 : o.target || 30,
      iron, special, phase:special >= 0 && !iron ? 'special' : 'play', turn:iron || special < 0 ? first : special,
      actor:first, level:0, caller:-1, played:[[],[]], tricks:[], awards:[], said:['',''], closed:!!o.br };
  }
  // actor owes a card. turn owes the next answer, possibly to an interruption of a truco.
  function legal(S) {
    if (S.done) return [];
    if (S.iron) return ['flip'];
    const { turn:p, phase:f, o, level, ladder } = S, h = S.hand[p];
    if (f === 'special') return ['go','no'];
    if (f === 'flower') return ['both','shrink','contra','rest'];
    if (f === 'both') return ['compare','contra','rest'];
    if (f === 'contra' || f === 'rest') return f === 'rest' ? ['compare','shrink'] : ['compare','shrink','rest'];
    if (!S.closed && o.flor && flower(original(S,p))) return ['flor'];
    const side = ['envido','real','falta'];
    if (f === 'side') return ['yes','no',...side.slice(S.bid === 'falta' ? 3 : S.bid === 'real' ? 1 : 0)];
    const answer = f === 'raise', n = level + +answer, a = answer ? ['yes','no'] : [...h];
    if (!answer && o.br && S.tricks.length) a.push(...h.map((c) => -1-c));
    if (!S.closed && !S.played[p].length) a.push(...side);
    if (S.special < 0 && S.caller !== p && n+1 < ladder.length &&
        (!o.br || ((!o.mineiro || !level || answer) && S.score[p]+ladder[n] < 12))) a.push('raise');
    if (!answer && !o.br) a.push('fold');
    return a;
  }
  function amount(S,a,p = S.turn) {
    if (a === 'raise') return S.ladder[S.level+1+(S.phase === 'raise' ? 1 : 0)];
    if (a === 'envido' || a === 'real') return (S.offer || 0)+(a === 'real' ? 3 : 2);
    if (a === 'falta') return falta(S,p);
    if (a === 'flor') return 3;
    if (a === 'shrink') return 4;
    if (a === 'rest' || (a === 'compare' && S.phase === 'rest')) return rest(S)+6;
    if (['both','contra','compare'].includes(a)) return 6;
    if (a === 'yes' && S.phase === 'side') return S.bid === 'falta' ? falta(S,p) : S.offer;
    if (a === 'no' && S.phase === 'side') return S.before;
    return S.ladder[S.level + +(a === 'yes' || a === 'go')];
  }
  function award(S,p,n,why,last = false) {
    S.awards.push({ p,n,why });
    if (p >= 0) S.score[p] += n;
    if (p >= 0 && S.score[p] >= S.goal) S.winner = p;
    S.done = last || S.winner != null;
  }
  function settle(S,a) {
    const p = S.turn, q = 1-p, flor = S.phase !== 'side', why = flor ? S.phase === 'rest' ? 'rest' : 'flor' : S.bid;
    if (a === 'flor') { S.show = p; award(S,p,3,why); }
    else if (a === 'no' || a === 'shrink') award(S,q,amount(S,a),flor ? why : S.prevBid || why);
    else {
      const v = [0,1].map((i) => count(original(S,i),flor)), w = v[0] === v[1] ? S.first : +(v[1] > v[0]);
      S.show = w;
      S.tanto = v.map((x,i) => i === S.first || i === w ? x : 'good');
      award(S,w,amount(S,a,w),why);
    }
    S.closed = true; S.phase = S.wait ? 'raise' : 'play'; S.turn = S.wait ? 1-S.caller : S.actor;
  }
  // -1 is a tied trick. Two pardas keep the third trick alive.
  function result(first,br,t) {
    const [a,b,c] = t;
    if (t.length < 2) return;
    if (a === b && a >= 0 || a >= 0 && b < 0) return a;
    if (a < 0 && b >= 0) return b;
    if (t.length === 3) return c >= 0 ? c : a >= 0 ? a : br ? -1 : first;
  }
  function play(S,a) {
    if (!legal(S).includes(a)) return false;
    const { turn:p, phase:f, o } = S, q = 1-p, hand = S.hand[p], value = amount(S,a);
    S.turns = (S.turns || 0)+1;
    if (typeof a === 'string' && a !== 'flip') S.said[p] = a === 'raise' ? 'raise'+value : a;
    if (a === 'flor') {
      S.wait = f === 'raise';
      if (flower(original(S,q))) { S.phase = 'flower'; S.turn = q; }
      else settle(S,a);
    } else if (['both','contra','rest'].includes(a)) {
      S.phase = a; S.turn = q;
    } else if (['envido','real','falta'].includes(a)) {
      if (f !== 'side') S.wait = f === 'raise';
      S.before = S.offer || 1; S.offer = value; S.prevBid = S.bid; S.bid = a; S.phase = 'side'; S.turn = q;
    } else if (f === 'side' || a === 'compare' || a === 'shrink') settle(S,a);
    else if (a === 'fold' || a === 'no') award(S,q,value,a === 'fold' ? a : f === 'special' ? f : 'refused',true);
    else if (a === 'raise') {
      if (f === 'raise') { S.level++; S.closed = true; }
      else S.late = S.played[q].length > S.tricks.length;
      S.phase = 'raise'; S.caller = p; S.turn = q;
    } else if (a === 'yes' || a === 'go') {
      S.closed = true; S.level++; S.phase = 'play'; S.turn = S.actor;
    } else {
      const c = S.iron ? hand[0] : a < 0 ? -1-a : a;
      hand.splice(hand.indexOf(c),1); S.played[p].push(a < 0 ? -1 : c);
      S.actor = S.turn = q;
      if (S.played[p].length === S.played[q].length) {
        const power = (i) => S.power[S.played[i].at(-1)] ?? -1, diff = power(0)-power(1);
        const w = diff ? +(diff < 0) : -1;
        S.tricks.push(w); S.closed = true;
        if (w >= 0) S.actor = S.turn = w;
        // Mineiro: a call contests this trick. A tie against an exposed lead defeats the last caller.
        let win = o.mineiro && S.caller >= 0 ? w >= 0 ? w : S.late ? 1-S.caller : S.tricks.length === 3 ? -1 : undefined
          : result(S.first,o.br,S.tricks);
        S.late = false;
        if (win != null) award(S,win,win < 0 ? 0 : value,win < 0 ? 'tie' : S.special >= 0 ? 'special' : S.level ? 'truco' : 'hand',true);
      }
    }
    return true;
  }

  // Estimate every lead against the same sample. Unknown cards come only from the
  // public pack minus our own cards, the vira and the cards played face up.
  function sample(S,h) {
    const { turn:p, power:r, tricks:t } = S, q = 1-p, seen = S.played[q], known = original(S,p);
    const pool = pack(S.o).filter((c) => c !== S.vira && !known.includes(c) && !seen.includes(c));
    const wins = Array(h.length || 1).fill(0), mine = h.map((c) => r[c]), first = S.actor, n = 3-seen.length;
    const exposed = S.played[1-first][t.length], lead = exposed == null ? null : r[exposed] ?? -1;
    const stop = S.o.mineiro && (S.caller >= 0 || S.phase === 'raise');
    // Reuse the two scratch hands and trick history across trials.
    const opp = [], draw = [], hands = [[],[]], tricks = t.slice();
    const deadline = Date.now()+60; let trials = 0;
    for (let k=0; k<160 && trials<56; k++) {
      for (let j=0; j<n; j++) {
        const i = j+Math.floor(rand()*(pool.length-j));
        const c = pool[i]; pool[i] = pool[j]; pool[j] = c; draw[j] = c; opp[j] = r[c];
      }
      // A spoken count is public. Do not condition on an unspoken losing count.
      if (typeof S.tanto?.[q] === 'number' && k < 104) {
        const cards = seen.concat(draw);
        if (count(cards,S.o.flor && flower(cards)) !== S.tanto[q]) continue;
      }
      for (let j=1; j<n; j++) for (let m=j; m>0 && opp[m]<opp[m-1]; m--) {
        const c = opp[m]; opp[m] = opp[m-1]; opp[m-1] = c;
      }
      if (trials && !(trials%8) && Date.now() >= deadline) break;
      trials++;
      for (let i=0; i<wins.length; i++) {
        for (let j=0; j<mine.length; j++) hands[p][j] = mine[j];
        for (let j=0; j<n; j++) hands[q][j] = opp[j];
        hands[p].length = mine.length; hands[q].length = n; tricks.length = t.length;
        let who = first, top = lead, forced = true;
        while (true) {
          const cards = hands[who], last = tricks.at(-1);
          let index = 0;
          if (who === p && forced) { index = i; forced = false; }
          else if (top == null) index = last === who ? 0 : cards.length-1;
          else {
            const need = top + +(last !== who && tricks[0] !== who);
            for (let j=0; j<cards.length; j++) if (cards[j] >= need) { index = j; break; }
          }
          const v = cards[index];
          for (let j=index+1; j<cards.length; j++) cards[j-1] = cards[j];
          cards.pop();
          if (top == null) { top = v; who = 1-who; continue; }
          const w = v === top ? -1 : v > top ? who : 1-who;
          tricks.push(w);
          const win = stop ? w >= 0 ? w : S.late && tricks.length === t.length+1 ? 1-S.caller : tricks.length === 3 ? -1 : undefined
            : result(S.first,S.o.br,tricks);
          if (win != null) { wins[i] += win === p ? 1 : win < 0 ? .5 : 0; break; }
          who = w >= 0 ? w : 1-who; top = null;
        }
      }
    }
    const best = Math.max(...wins), options = h.filter((c,i) => wins[i] >= best-1);
    return { chance:best/trials, card:options[Math.floor(rand()*options.length)] };
  }
  function choose(S,level,variant = true) {
    const moves = legal(S), can = (a) => moves.includes(a), easy = level === 1, hard = level === 3;
    if (moves.length <= 1) return moves[0];
    const { turn:p, phase:f, power:r, score, goal, tricks:t } = S, q = 1-p;
    const h = S.hand[p].slice().sort((a,b) => r[a]-r[b]), high = h.at(-1), low = h[0];
    if (can('contra') || can('compare')) {
      const v = count(h,true);
      if (can('rest') && v >= 33 && !easy) return 'rest';
      if (can('shrink') && v < (easy ? 29 : 25)) return 'shrink';
      return can('compare') ? 'compare' : v >= 30 ? 'contra' : 'both';
    }
    if (can('envido') || f === 'side') {
      const v = count(original(S,p)), edge = v + (S.first === p ? .5 : 0);
      if (f === 'side') {
        const cost = amount(S,'yes'), lose = S.before;
        if (hard && (lose >= cost || score[q]+lose >= goal)) return 'yes';
        if (can('falta') && hard && (edge >= 32 || (edge >= 30 && cost >= rest(S)))) return 'falta';
        if (!easy && can('real') && cost < 7 && edge >= (hard ? 29 : 31)) return 'real';
        return edge >= (easy ? 28 : hard ? (S.bid === 'falta' ? 30 : 26-lose/cost*3) : 26) ? 'yes' : 'no';
      }
      if (hard && edge >= 32 && rand() < .4) return 'real';
      if (edge >= (easy ? 29 : hard ? 23 : 26) || rand() < (easy ? 0 : hard ? .22 : .05)) return 'envido';
    }
    const lead = S.played[q][t.length], beat = h.find((c) => r[c] > (r[lead] ?? -1));
    const strong = r[high] >= 9 && (h.length === 1 || r[h.at(-2)] >= 7);
    const answer = f === 'raise' || f === 'special';
    if (hard) {
      const { chance:x, card } = sample(S,h);
      const old = S.ladder[S.level], next = S.ladder[S.level+1], risk = Math.min(next,goal-score[q]);
      const gain = Math.min(next,goal-score[p]), save = Math.min(old,goal-score[q]);
      if (can('raise') && goal-score[p] > (answer ? next : old)) {
        const threshold = answer ? .77 : .63, bluff = variant ? .04 : .13;
        if (rand() < (x >= threshold ? x > .94 ? .94 : .73 : answer ? bluff*.28 : bluff)) return 'raise';
      }
      if (answer) {
        const premium = variant ? .2 : .1;
        const need = (risk-save)/(gain+risk) + (save === risk ? 0 : premium);
        return x >= need ? f === 'special' ? 'go' : 'yes' : 'no';
      }
      return card;
    }
    if (can('raise') && (strong && (!easy || r[high] >= 11) || !easy && rand() < .055)) return 'raise';
    if (answer) {
      const accept = strong || (!easy && (r[high] >= 8 || t[0] === p || beat != null && lead != null));
      return accept ? f === 'special' ? 'go' : 'yes' : 'no';
    }
    if (easy) return high;
    if (lead != null) return beat ?? low;
    return t[0] === p ? low : high;
  }
  return { start, legal, play, amount, choose, original, count, flower, pack, tops, strength, result, random:(f) => { rand = f; } };
})();
if (typeof module !== 'undefined') module.exports = Truco;
// SoliCards: two seats, one column per trick. Leave the last trick up until the next deal.
(() => {
  const localStorage = Soli.store;
  const $ = (id) => document.getElementById(id), cfg = JSON.parse($('cfg').textContent), T = cfg.t, R = Truco;
  const br = cfg.game === 'trucobr', key = 'solicards-'+cfg.game, board = $('board'), pack = cfg.decks[0];
  const read = (k,d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const write = (k,v) => { try { localStorage.setItem(k,JSON.stringify(v)); } catch { /* private window */ } };
  const rules = { ...Object.fromEntries(cfg.options.map((o) => [o.id,o.def])), ...read(key+'-rules',{}) };
  const root = document.documentElement, look = { table:'green', back:'red', cards:'classic', ...read('solicards-look',{}) };
  const paint = () => { for (const k in look) root.dataset[k] = look[k]; };
  const symbols = ['♠︎','♥︎','♣︎','♦︎'], ranks = ['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
  const rank = (c) => c%pack.cols, suit = (c) => Math.floor(c/pack.cols);
  const label = (c) => [pack.ranks[rank(c)],pack.of,pack.suits[suit(c)]].join(' ');
  let S = read(key)?.S, level = read(key+'-opt',2), timer, hint, cover = false;
  board.classList.add('trucos',br ? 'french' : 'italian');
  board.style.setProperty('--cols',pack.cols); board.style.setProperty('--ratio',pack.ratio);
  if (pack.src) board.style.setProperty('--deck','url('+pack.src+')');
  root.style.setProperty('--back','url('+(pack.back || '/img/back.svg')+')'); paint();
  board.innerHTML = '<div id="rival"></div><div id="tricks"></div><div id="own"></div><div id="news" role="status"></div><div id="calls"></div>';
  function card(c,won = false) {
    if (c == null) return '<span class="slot"></span>';
    if (c < 0) return '<span class="card"><i class="back"></i></span>';
    const r = rank(c), s = suit(c), face = br ? ranks[r] : r+(r > 6 ? 3 : 1);
    const marks = br ? '<u>'+symbols[s]+'</u><em>'+symbols[s]+'</em>' : '';
    return `<span role="img" aria-label="${label(c)}" class="card up${won ? ' sel' : ''}${br && s%2 ? ' red' : ''}${br && r>9 ? ' pic' : ''}"><i class="face" style="--s:${s};--r:${r}"><b>${face}</b>${marks}</i></span>`;
  }
  const speech = (p) => {
    const a = S.said[p];
    if (!a) return '';
    const msg = T[a];
    if (a.startsWith('raise')) return br ? msg+'!' : '¡'+(a === 'raise2' ? msg : T.yes+', '+msg.toLowerCase())+'!';
    if (a === 'shrink') return T.shrinkFull;
    if (a === 'fold') return T.foldFull;
    return msg;
  };
  function seat(p,moves) {
    const mine = !p && moves.some((a) => typeof a === 'number'), id = p ? 'rival' : 'own';
    const cards = S.hand[p].map((c) => {
      if (!mine) return card(!S.done && (S.iron || p) ? -1 : c);
      return `<button data-a="${cover ? -1-c : c}" aria-label="${label(c)}">${card(c,c === hint)}</button>`;
    }).join('');
    const value = S.tanto?.[p], text = value == null ? '' : typeof value === 'string' ? T[value] : value;
    const show = !p && !br && rules.count && !S.tanto, h = show && R.original(S,0), flor = show && S.o.flor && R.flower(h);
    const note = show ? (flor ? T.flor : T.envido)+' '+R.count(h,flor) : text;
    $(id).innerHTML = '<div class="spread">'+cards+'</div><div class="spoken" aria-live="polite"><strong>'+speech(p)+'</strong><span>'+note+'</span></div>';
  }
  function score() {
    const row = (n,p) => {
      const good = !br && S.goal === 30 && n >= 15, v = Math.min(n,S.goal)-(good ? 15 : 0);
      const caption = S.goal === 30 ? ' '+(good ? '('+v+' '+(v === 1 ? T.buena : T.buenas)+')' : v === 1 ? T.mala : T.malas) : '';
      let marks = '';
      if (br) for (let i=0; i<12; i++) marks += '<i class="'+(i<n ? 'filled' : '')+'"></i>';
      else for (let i=0; i<15; i+=5) {
        const paths = ['M2 17V2','M2 2H17','M17 2V17','M17 17H2','M2 17L17 2'];
        marks += '<svg width="20" height="20"><path d="'+paths.slice(0,Math.max(0,v-i)).join('')+'"/></svg>';
      }
      return '<span><span>'+(p ? T.cpu : T.you)+' <b>'+Math.min(n,S.goal)+'</b>'+(good ? '<small>'+caption+'</small>' : caption)+'</span><span aria-hidden="true">'+marks+'</span></span>';
    };
    $('scoreline').innerHTML = '<b>'+T.to+' '+S.goal+'</b>'+S.score.map(row).join('');
  }
  function manilhas() {
    const top = R.tops(S.o,S.vira).map((c) => `<b class="${suit(c)%2 ? 'red' : ''}" aria-label="${label(c)}">${ranks[rank(c)]}${symbols[suit(c)]}</b>`).join(' › ');
    return '<div class="order">'+(S.vira >= 0 ? T.vira+card(S.vira) : T.mineiro)+'<div>'+T.tops+'<div>'+top+'</div></div></div>';
  }
  function summary() {
    if (S.awards[0].p < 0) return T.drawHand;
    return S.awards.map(({p,n,why},i) => {
      const rival = !br && T.cpu === T.cardSeats.opponent ? T.rivalSubject : T.cpu;
      const verb = T.earned[p].replace('{}',rival);
      const who = i && S.awards[0].p === p ? '' : (i && (!p || rival === T.rivalSubject) ? verb.toLowerCase() : verb)+' ';
      const points = n+' '+(n === 1 ? T.point : T.pointsMany);
      if (br && (why === 'refused' || why === 'special' && S.said[1-p] === 'no')) {
        return (p ? T.you : T.cpu)+' '+T.why.refused+T.and+(p ? who : who.toLowerCase())+points;
      }
      const refused = !br && !S.tanto && ['envido','real','falta'].includes(why);
      return who+points+' '+T.why[why]+(refused ? ' («'+T.no+'»)' : '');
    }).join(T.and)+'.';
  }
  const players = CardReview.seats(cfg,2,render);
  function render() {
    const moves = S.turn ? [] : R.legal(S), mine = !!moves.length;
    board.dataset.turn = mine ? 'me' : ''; board.dataset.phase = S.done ? 'end' : S.phase;
    board.classList.toggle('jumbo',br && (innerWidth < 900 || look.cards === 'big'));
    $('hint').disabled = !mine || S.iron;
    seat(1,moves); seat(0,moves); score();
    $('tricks').innerHTML = [0,1,2].map((i) => {
      const w = S.tricks[i], title = w == null ? i+1 : w < 0 ? T.tie : w ? T.cpu : T.you;
      return '<div>'+card(S.played[1][i],w === 1)+'<span>'+title+'</span>'+card(S.played[0][i],w === 0)+'</div>';
    }).join('')+(br ? manilhas() : '');
    const amount = S.ladder[S.level + +(S.phase === 'raise')], over = S.winner != null, special = S.iron ? T.iron : S.special >= 0 ? T.special[+!!S.o.mineiro] : '';
    const mustFlor = moves.includes('flor');
    const call = mustFlor ? T.mustFlor : S.phase === 'side' ? (S.wait && mine ? T.priority : T[S.bid]) :
      S.phase === 'flower' || S.phase === 'both' ? T.flor :
      S.phase === 'contra' || S.phase === 'rest' ? T[S.phase] :
      S.phase === 'raise' && !br ? T['raise'+amount] : special || T.vale+' '+amount;
    const prompt = !mine ? T.waiting : mustFlor || S.iron ? '' : S.phase !== 'play' ? T.respond :
      !moves.includes('envido') && !moves.includes('raise') ? T.playCard : T.tap;
    if (S.done) {
      $('calls').replaceChildren(); $('news').textContent = '';
      $('endh').textContent = over ? S.winner ? T.matchLoss : T.matchWin : T.handEnd;
      const totals = S.score.map((n,p)=>players.names[p]+' '+Math.min(n,S.goal)).join(' · ');
      let why = summary();
      if (!br && S.tanto) {
        const flor = S.awards.some(a=>a.why==='flor' || a.why==='rest');
        const counts = players.names.map((_,p)=>R.count(R.original(S,p),flor));
        why += ' '+(flor ? T.flor : T.envido)+' · '+counts.map((n,p)=>players.names[p]+' '+n).join(' · ');
        if (counts[0] === counts[1]) why += ' · '+T.firstSeat+' '+players.names[S.first];
      }
      $('endb').innerHTML = '<p>'+why+'</p>'+totals;
      $('endgo').textContent = over ? T.again : T.next;
      $('endgo').onclick = () => deal(over);
      CardReview.show(T,over ? why.replace(/[.]$/,'')+' · '+totals+' · '+$('endh').textContent : why,over && !S.winner);
      return;
    }
    $('news').innerHTML =
      '<b>'+call+'</b>'+(prompt ? ' · '+prompt : '');
    $('calls').innerHTML = moves.filter((a) => typeof a === 'string').map((a) => {
      const n = R.amount(S,a), msg = a === 'raise' ? T['raise'+n] : T[a];
      const points = !br && S.goal === 30 && Math.max(...S.score)<15 && (a === 'falta' || a === 'yes' && S.phase === 'side' && S.bid === 'falta') ? T.match : n;
      return `<button data-a="${a}"${hint === a ? ' class="best"' : ''}>${msg}${a === 'flip' ? '' : ' <small>· '+points+'</small>'}</button>`;
    }).join('')+(moves.some((a) => a < 0) ? '<button data-a="cover" aria-pressed="'+cover+'">'+T.cover+'</button>' : '');
  }
  function update(delay = 720) {
    clearTimeout(timer); cover = false; hint = null;
    write(key,{ S }); render();
    if (S.turn && !S.done) timer = Computer.schedule(() => move(R.choose(S,level)),delay);
  }
  function deal(fresh) {
    EndShow.reset(); Computer.reset(); S = fresh ? R.start({ ...rules,br }) : R.start(S.o,S); update(); }
  function move(a) { const human = !S.turn; if (R.play(S,a)) { if (human) Soli.played(); update(typeof a === 'string' ? 1550 : 780); } }
  board.onclick = (ev) => {
    const a = ev.target.closest('button')?.dataset.a;
    if (!a) return;
    if (a === 'next') return deal(S.winner != null);
    if (a === 'cover') { cover = !cover; hint = null; return render(); }
    if (!S.turn) move(isNaN(+a) ? a : +a);
  };
  $('hint').onclick = () => { hint = R.choose(S,3); cover = false; render(); };
  $('new').onclick = () => { if (!S.turns && !S.score.some(Boolean) || S.winner != null || confirm(T.sure)) deal(true); };
  $('opt').value = level;
  $('opt').onchange = () => { level = +$('opt').value; write(key+'-opt',level); };
  const panel = $('rulesBox');
  function options() {
    panel.innerHTML = '<h2>'+T.rules+'</h2>'+cfg.options.map((o) => {
      const name = '<span>'+o.label+'<small>'+o.note+'</small></span>', off = o.id === 'clean' && !rules.mineiro;
      const input = o.values ? name+`<select data-o="${o.id}"${off ? ' disabled' : ''}>`+o.values.map((v,i) =>
        `<option value="${v}"${(off ? 0 : rules[o.id]) === v ? ' selected' : ''}>${o.names[i]}</option>`).join('')+'</select>' :
        `<input type="checkbox" data-o="${o.id}"${rules[o.id] ? ' checked' : ''}>`+name;
      return '<label class="opt">'+input+'</label>';
    }).join('')+'<p class="note">'+T.rulesNote+'</p><button class="done">'+T.done+'</button>'+(pack.credit ? '<p class="credit">'+pack.credit+'</p>' : '');
    // The envido display changes immediately. Only the match settings above it wait.
    const count = panel.querySelector('[data-o="count"]');
    if (count) count.closest('label').before(panel.querySelector('.note'));
  }
  $('rules').onclick = () => { options(); panel.showModal(); };
  panel.onclick = (e) => { if (e.target === panel || e.target.closest('.done')) panel.close(); };
  panel.onchange = ({ target:b }) => {
    rules[b.dataset.o] = b.type === 'checkbox' ? b.checked : +b.value; write(key+'-rules',rules);
    if (b.dataset.o === 'mineiro') options();
    render();
  };
  const sty = $('sty');
  $('style').setAttribute('aria-label',T.style);
  sty.innerHTML = Object.entries({ table:['green','blue','wine','night'], back:['red','blue','green','black'], ...br && { cards:['classic','big'] } }).map(([k,v]) =>
    '<div>'+v.map((x) => `<button class="sw sw-${k}" data-k="${k}" data-v="${x}" aria-label="${T.styles[k]} ${T.styles[x]}"></button>`).join('')+'</div>').join('');
  sty.onclick = (ev) => {
    const b = ev.target.closest('button'); if (!b) { if (ev.target === sty) sty.close(); return; }
    look[b.dataset.k] = b.dataset.v; write('solicards-look',look); paint(); render();
  };
  $('style').onclick = () => sty.showModal();
  addEventListener('resize',render);
  if (S) update(); else deal(true);
})();
