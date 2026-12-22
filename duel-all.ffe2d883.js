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
// SoliCards card games against the computer: the rules and the computer player, with no page code, so they can be tested
// on their own (node tools/test-duel.mjs). Rules: pagat.com (Briscola, Scopa), the standard two-player games.
// A card is a number 0..39: suit * 10 + k. Suits follow the card picture: 0 ♠ spade, 1 ♥ coppe, 2 ♣ bastoni, 3 ♦ denari.
// k 0..6 are the ace to the 7; k 7, 8, 9 are the jack (fante), queen (donna, the cavallo of Italian cards) and king (re).
var Duel = (() => {
  const suit = (c) => Math.floor(c / 10), kk = (c) => c % 10, range = (n) => Array.from({ length: n }, (_, i) => i);
  let rand = Math.random;
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const copy = (S) => JSON.parse(JSON.stringify(S));
  // Replace the unseen cards before copying a position for a simulation.
  const masked = (S, opponent, deck = []) => ({ ...S, deck, hand: S.hand.map((h,p) => p === opponent ? [] : h) });
  const sum = (a, f) => a.reduce((n, x) => n + f(x), 0);

  // ---------- Briscola ----------
  // Order, high to low: ace, three, king, queen, jack, 7, 6, 5, 4, 2. Points: ace 11, three 10, king 4, queen 3, jack 2 (120 in all).
  const PTS = [11, 0, 10, 0, 0, 0, 0, 2, 3, 4], STR = [9, 0, 8, 1, 2, 3, 4, 5, 6, 7];
  // Regional rules (o): sevenHigh, the 7 takes the 3's place (lower Piedmont, Oltrepò, Nuoro area, parts of Liguria);
  // jackHigh, with French cards the jack ranks and scores above the queen (Tuscany, the south); reTurn, a turned-up ace or
  // 3 goes back into the stock; open, briscola scoperta (both hands and the top of the stock face up).
  const BOPT = { sevenHigh: false, jackHigh: false, reTurn: false, open: false };
  /** Points and order of the ten ranks under the rules in play. */
  function bTab(o) {
    if (o?.change !== undefined && !o.jackHigh && !o.sevenHigh) return { P: PTS, R: STR };
    const P = PTS.slice(), R = STR.slice();
    if (o?.jackHigh) { P[7] = 3; P[8] = 2; R[7] = 6; R[8] = 5; }
    if (o?.sevenHigh) { P[6] = 10; P[2] = 0; R[6] = 8; R[2] = 0.5; }
    return { P, R };
  }
  const bPts = (pile, o) => { const { P } = bTab(o); return sum(pile, (c) => P[kk(c)]); };
  /** A new deal. first: who plays first (the player after the dealer). Three cards each, the next card turned up as the
   *  briscola; it lies under the stock and is the last card drawn. */
  function bStart(first, o = {}) {
    const d = shuffle(range(40)), S = { g: 'briscola', o: { ...BOPT, ...o }, hand: [[], []], pile: [[], []], trick: [], first, lead: first, turn: first, deck: [], trump: -1 };
    for (let i = 0; i < 3; i++) for (const p of [first, 1 - first]) S.hand[p].push(d.pop());
    S.trump = d.pop();
    while (S.o.reTurn && (kk(S.trump) === 0 || kk(S.trump) === 2)) { d.splice(Math.floor(rand() * (d.length + 1)), 0, S.trump); S.trump = d.pop(); }
    S.deck = [S.trump, ...d];
    return S;
  }
  /** Does b, played second, beat a, the card led? Same suit: the higher card. Another suit: only a briscola. */
  const bBeats = (a, b, ts, R = STR) => (suit(b) === suit(a) ? R[kk(b)] > R[kk(a)] : suit(b) === ts);
  function bPlay(S, p, c) { S.hand[p].splice(S.hand[p].indexOf(c), 1); S.trick.push([p, c]); S.turn = 1 - p; }
  const bWinner = (S) => (bBeats(S.trick[0][1], S.trick[1][1], suit(S.trump), bTab(S.o).R) ? S.trick[1][0] : S.trick[0][0]);
  /** The trick goes to its winner, who leads next. */
  function bCollect(S) { const w = bWinner(S); S.pile[w].push(S.trick[0][1], S.trick[1][1]); S.trick = []; S.lead = S.turn = w; return w; }
  /** After a trick the winner draws first, then the other player. Returns [player, card] pairs. */
  function bDraw(S) { const out = []; if (S.deck.length) for (const p of [S.lead, 1 - S.lead]) { const c = S.deck.pop(); S.hand[p].push(c); out.push([p, c]); } return out; }
  const bOver = (S) => !S.trick.length && !S.deck.length && !S.hand[0].length && !S.hand[1].length;

  /** Quick rule-of-thumb play, used by the medium computer and inside the hard computer's look-ahead. */
  function bQuick(S, p, noise) {
    const ts = suit(S.trump), tr = (c) => suit(c) === ts, { P, R } = bTab(S.o); let best = S.hand[p][0], bv = -Infinity;
    for (const c of S.hand[p]) {
      let v;
      if (!S.trick.length) v = -P[kk(c)] - (tr(c) ? 6 + R[kk(c)] : 0) - R[kk(c)] * 0.2; // lead low, keep points and trumps
      else {
        const a = S.trick[0][1], win = bBeats(a, c, ts, R), pts = P[kk(a)] + P[kk(c)];
        v = win ? pts : -pts;
        if (win && tr(c)) v -= 3 + R[kk(c)] * 0.8 + (P[kk(c)] ? 4 : 0); // a trump spent is a trump lost (tested over 8,000 games)
        if (!win) v -= R[kk(c)] * 0.05 + (tr(c) ? 5 : 0); // losing anyway: throw the smallest card, never a trump
      }
      if (noise) v += rand() * 1.5;
      if (v > bv) { bv = v; best = c; }
    }
    return best;
  }
  /** One way the hidden cards could lie, as far as player p can know: everything p has not seen is shuffled. */
  function bGuess(S, p) {
    const o = 1 - p, open = S.o?.open, seen = new Set([...S.hand[p], ...S.pile[0], ...S.pile[1], ...S.trick.map((x) => x[1])]);
    if (S.deck.length) seen.add(S.trump);
    const top = open && S.deck.length > 1 ? [S.deck[S.deck.length - 1]] : []; // briscola scoperta: the other hand and the top card are known
    if (open) [...S.hand[o], ...top].forEach((c) => seen.add(c));
    if (S.known) {
      const known = S.known[o]; known.forEach((c) => seen.add(c));
      const u = shuffle(range(40).filter((c) => !seen.has(c))), hand = S.hand.slice();
      hand[o] = known.concat(u.splice(0, S.hand[o].length - known.length));
      return { ...S, hand, deck: S.deck.length ? [S.trump, ...u] : [] };
    }
    const u = shuffle(range(40).filter((c) => !seen.has(c))), T = copy(masked(S, open ? -1 : o));
    if (!open) T.hand[o] = u.splice(0, S.hand[o].length);
    T.deck = S.deck.length ? [S.trump, ...u, ...top] : [];
    return T;
  }
  /** Plays a guessed game to the end; returns player p's points minus the other player's. */
  function bRoll(T, p) {
    for (;;) {
      if (T.trick.length === 2) {
        bCollect(T);
        if (T.known && T.deck.length === 2) for (const q of [T.lead, 1 - T.lead]) brChange(T, q);
        bDraw(T);
      }
      if (!T.hand[T.turn].length) break;
      if (T.known) brChange(T, T.turn);
      bPlay(T, T.turn, bQuick(T, T.turn, true));
    }
    return bPts(T.pile[p], T.o) - bPts(T.pile[1 - p], T.o);
  }
  /** Once the stock is empty every card is known: the rest of the game is searched to the end. */
  function bExact(T, p) {
    if (T.trick.length === 2) { const { P } = bTab(T.o), U = copy(T), w = bCollect(U), v = P[kk(T.trick[0][1])] + P[kk(T.trick[1][1])]; return (w === p ? v : -v) + bExact(U, p); }
    if (!T.hand[T.turn].length) return 0;
    const me = T.turn === p; let best = me ? -Infinity : Infinity;
    for (const c of T.hand[T.turn]) { const U = copy(T); bPlay(U, T.turn, c); const v = bExact(U, p); best = me ? Math.max(best, v) : Math.min(best, v); }
    return best;
  }
  /** The computer's card. level 1 easy, 2 medium, 3 hard. Also used for the hint, with p = 0. */
  function bChoose(S, p, level) {
    const H = S.hand[p];
    if (H.length === 1) return H[0];
    if (level === 1) return rand() < 0.5 ? H[Math.floor(rand() * H.length)] : bQuick(S, p, true);
    if (level === 2) return bQuick(S, p, false);
    const worlds = Array.from({ length: S.deck.length ? (S.known ? 48 : 160) : 1 }, () => bGuess(S, p));
    let best = H[0], bv = -Infinity;
    for (const c of H) {
      let v = 0;
      for (const W of worlds) { const T = W.known ? { ...W, deck: W.deck.slice(), hand: W.hand.map((h) => h.slice()), pile: W.pile.map((h) => h.slice()), known: W.known.slice(), trick: W.trick.slice() } : copy(W); bPlay(T, p, c); v += S.deck.length ? bRoll(T, p) : bExact(T, p); }
      v = v / worlds.length - (S.deck.length ? 0.01 * bTab(S.o).P[kk(c)] : 0);
      if (v > bv) { bv = v; best = c; }
    }
    return best;
  }

  // ---------- Brisca (es.wikipedia.org/wiki/Brisca, two-player sequence from Pagat) ----------
  function brStart(first, o = {}) {
    const S = bStart(first);
    S.g = 'brisca'; S.o = { target: o.target ?? 3, change: o.change ?? true }; S.known = [[], []];
    return S;
  }
  // Above the seven in trick order: an ace, three or picture. A seven can itself be exchanged for the two.
  function brOffer(S, p) {
    if (!S.o.change || !S.deck.length || !S.pile[p].length) return -1;
    const c = suit(S.trump) * 10 + (PTS[kk(S.trump)] ? 6 : 1);
    return S.hand[p].includes(c) ? c : -1;
  }
  function brChange(S, p) {
    const c = brOffer(S, p); if (c < 0) return false;
    S.hand[p][S.hand[p].indexOf(c)] = S.trump;
    S.known[p] = S.known[p].filter((x) => x !== c).concat(S.trump);
    S.trump = S.deck[0] = c; return true;
  }
  function brPlay(S, p, c) { S.known[p] = S.known[p].filter((x) => x !== c); bPlay(S, p, c); }
  function brScore(S) {
    const points = S.pile.map((x) => bPts(x)), cards = S.pile.map((x) => x.length);
    const d = points[0] - points[1] || cards[0] - cards[1];
    return { points, cards, total: [+(d > 0), +(d < 0)] };
  }

  // ---------- Tute for two (es.wikipedia.org/wiki/Tute, Pagat's Tute corriente) ----------
  function tute() {
    const points = c => PTS[kk(c)], worth = (s,t) => s===t ? 40 : 20;
    function start(first,o={}) {
      const d=shuffle(range(40)), S={g:'tute',o:{size:o.size??8,target:o.target??1,double:o.double??121},
        first,lead:first,turn:first,hand:[[],[]],pile:[[],[]],known:[[],[]],songs:[[],[]],trick:[],can:false,tute:0};
      for (let i=0;i<S.o.size;i++) for (const p of [first,1-first]) S.hand[p].push(d.pop());
      // Tirar las cartas: the same dealer deals again on ten card points or fewer.
      if (S.hand.some(h=>sum(h,points)<=10)) return start(first,o);
      S.trump=d.pop(); S.deck=[S.trump,...d]; exchange(S);
      return S;
    }
    // Automatic at the deal and on drawing. If the two was already played, the four can replace it.
    const changeCard = S => {
      const base=suit(S.trump)*10;
      return base+(points(S.trump)?6:S.pile.some(h=>h.includes(base+1))?3:1);
    };
    function exchange(S) {
      while (S.deck.length && STR[kk(S.trump)]>1) {
        const c=changeCard(S);
        const p=S.hand.findIndex(h=>h.includes(c)); if (p<0) break;
        S.hand[p][S.hand[p].indexOf(c)]=S.trump;
        S.known[p]=S.known[p].filter(x=>x!==c).concat(S.trump);
        S.deck[0]=S.trump=c;
      }
    }
    function follow(h,a,t,open) {
      if (a===undefined || open && suit(a)!==t) return h;
      const same=h.filter(c=>suit(c)===suit(a));
      if (open) return same.length?same:h;
      const win=(same.length?same:h).filter(c=>bBeats(a,c,t));
      return win.length?win:same.length?same:h;
    }
    const legal = S => follow(S.hand[S.turn],S.trick[0]?.[1],suit(S.trump),S.deck.length);
    // One declaration between taking the trick and drawing, with tute ahead of las cuarenta.
    function offer(h,songs,t) {
      for (const k of [9,8]) if (h.includes(k) && h.includes(k+10) && h.includes(k+20) && h.includes(k+30)) return k;
      let s=-1;
      for (const c of h) if (kk(c)===9 && h.includes(c-1) && !songs.includes(suit(c))) {
        s=suit(c); if (s===t) break;
      }
      return s;
    }
    const cante = S => S.can ? offer(S.hand[S.turn],S.songs[S.turn],suit(S.trump)) : -1;
    function sing(S) {
      const s=cante(S), p=S.turn; if (s<0) return false;
      S.can=false;
      if (s>=8) S.tute=s;
      else {
        S.songs[p].push(s);
        for (const c of [s*10+8,s*10+9]) if (!S.known[p].includes(c)) S.known[p].push(c);
      }
      return true;
    }
    function collect(S) { const w=bCollect(S); S.can=!!S.deck.length; return w; }
    function draw(S) {
      S.can=false;
      const out=[];
      if (S.deck.length && !S.tute) for (const p of [S.lead,1-S.lead]) {
        const c=S.deck.pop(); S.hand[p].push(c); exchange(S);
        out.push([p,S.hand[p].at(-1)]);
      }
      return out;
    }
    function score(S) {
      const cards=S.pile.map(h=>sum(h,points)), songs=S.songs.map(h=>sum(h,s=>worth(s,suit(S.trump))));
      const last=[0,0], total=[0,0]; if (!S.tute) last[S.lead]=10;
      const pts=cards.map((v,p)=>v+songs[p]+last[p]), w=S.tute || pts[0]===pts[1]?S.lead:+(pts[1]>pts[0]);
      const forty=S.songs[w].includes(suit(S.trump));
      total[w]=S.tute || pts[w]>=S.o.double || forty && last[w] && pts[1-w]<70 ? 2 : 1;
      return {cards,songs,last,pts,total};
    }

    // Once the stock is gone, all remaining cards can be deduced. Cache each pair of hand masks at trick boundaries.
    function exact(S,p,list,other) {
      const h=[S.hand[p],other], t=suit(S.trump), memo=new Int16Array(2<<(h[0].length+h[1].length));
      const mask=h.map(a=>(1<<a.length)-1);
      const replies=h.map((a,i)=>h[1-i].map(c=>{
        let same=0,win=0,trump=0;
        a.forEach((b,j)=>{ if (suit(b)===suit(c)) { same|=1<<j; if (bBeats(c,b,t)) win|=1<<j; }
          if (suit(b)===t) trump|=1<<j; });
        return [win,same,trump];
      }));
      function search(i) {
        const key=((mask[0]<<h[1].length)+mask[1])*2+i;
        if (memo[key]) return memo[key]-300;
        let best=-300;
        for (let j=0;j<h[i].length;j++) if (mask[i]>>j&1) best=Math.max(best,lead(i,j,best));
        memo[key]=best+300; return best;
      }
      // Twice the points plus one for the last trick as a tie-break.
      function value(i,a,b) {
        const w=bBeats(a,b,t)?1-i:i;
        return (w? -1:1)*(2*(points(a)+points(b))+(mask[0]?search(w):21));
      }
      function lead(i,j,bound=-300) {
        const q=1-i, [win,same,trump]=replies[q][j], m=mask[q], moves=m&win || m&same || m&trump || m;
        mask[i]^=1<<j; let worst=300;
        for (let k=0;k<h[q].length;k++) if (moves>>k&1) {
          mask[q]^=1<<k; worst=Math.min(worst,(i?-1:1)*value(i,h[i][j],h[q][k])); mask[q]=m;
          if (worst<=bound) break;
        }
        mask[i]^=1<<j; return worst;
      }
      const scores=list.map(c=>{
        const j=h[0].indexOf(c);
        if (!S.trick.length) return lead(0,j);
        mask[0]^=1<<j; const v=value(1,S.trick[0][1],c); mask[0]^=1<<j; return v;
      });
      return list[scores.indexOf(Math.max(...scores))];
    }
    function quick(h,a,t,open,songs,keep) {
      let best=-Infinity, pick;
      for (const c of follow(h,a,t,open)) {
        const k=kk(c), tr=suit(c)===t;
        let v=-STR[k]-(tr?8:0);
        if (a!==undefined && bBeats(a,c,t)) v+=tr && suit(a)!==t && !points(a)?0:24;
        if (open && keep && k>=8 && !songs.includes(suit(c))) v-=h.includes(c^1)?30:5;
        if (v>best) { best=v; pick=c; }
      }
      return pick;
    }
    // Play the same sampled deal out for each candidate. Only public cards and our own hand enter the sample.
    function roll(S,p,c,other,d,t) {
      const h=[S.hand[p].slice(),other.slice()], songs=[S.songs[p].slice(),S.songs[1-p].slice()];
      let a=S.trick[0]?.[1], i=0, n=d.length, net=0, up=S.trump;
      let twoGone=S.pile.some(x=>x.includes(t*10+1));
      function take(j) {
        const x=--n?d[n]:up;
        if (n && points(up) && x===t*10+6) {
          h[j].push(up); up=x;
          const low=t*10+(twoGone?3:1);
          for (const hand of h) if (hand.includes(low)) { hand[hand.indexOf(low)]=up; up=low; }
        } else if (n && !points(up) && STR[kk(up)]>1 && x===t*10+(twoGone?3:1)) {
          h[j].push(up); up=x;
        } else h[j].push(x);
      }
      for (;;) {
        h[i].splice(h[i].indexOf(c),1);
        if (a===undefined) { a=c; i=1-i; }
        else {
          if (!bBeats(a,c,t)) i=1-i;
          const sign=i?-1:1;
          if (a===t*10+1 || c===t*10+1) twoGone=true;
          net+=sign*(points(a)+points(c)); a=undefined;
          if (!h[i].length) return net+10*sign;
          if (n) {
            const s=offer(h[i],songs[i],t);
            if (s>=8) return sign*200;
            if (s>=0) { songs[i].push(s); net+=sign*worth(s,t); }
            take(i); take(1-i);
          }
        }
        c=quick(h[i],a,t,n,songs[i],!i);
      }
    }
    function choose(S,p,level) {
      const list=legal(S), t=suit(S.trump);
      if (list.length===1) return list[0];
      if (level===1) return list[Math.floor(rand()*list.length)];
      if (level===2) return quick(S.hand[p],S.trick[0]?.[1],t,S.deck.length,S.songs[p],false);
      const known=S.known[1-p], seen=new Set([...S.hand[p],...S.pile.flat(),...known,...S.trick.map(x=>x[1])]);
      if (S.deck.length) seen.add(S.trump);
      const unseen=range(40).filter(c=>!seen.has(c));
      if (!S.deck.length) return exact(S,p,list,known.concat(unseen));
      // The card that would have changed the pinte cannot be in either hand.
      const change=changeCard(S);
      const scores=list.map(()=>0), n=S.deck.length-1;
      for (let k=0;k<28;k++) {
        shuffle(unseen);
        const j=STR[kk(S.trump)]>1 ? unseen.indexOf(change) : -1;
        if (j>=n) { const i=Math.floor(rand()*n); [unseen[i],unseen[j]]=[unseen[j],unseen[i]]; }
        const d=[S.trump,...unseen.slice(0,n)], other=known.concat(unseen.slice(n));
        list.forEach((c,j)=>scores[j]+=roll(S,p,c,other,d,t));
      }
      return list[scores.indexOf(Math.max(...scores))];
    }
    return {start,legal,play:brPlay,beats:bBeats,collect,draw,exchange,cante,sing,points,over:S=>!!S.tute || bOver(S),score,choose};
  }

  // ---------- Scopa ----------
  // Capture values: ace 1, 2 to 7 their number, jack 8, queen 9, king 10. Primiera values: 7 21, 6 18, ace 16, 5 15, 4 14,
  // 3 13, 2 12, picture cards 10. The settebello is the 7 of denari (diamonds), card 36.
  // Chkobba (Tunisia) swaps two values: queen 8, jack 9 (o.vals); the computer's judging uses the rules of its hand (opt).
  const VALS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], CVALS = [1, 2, 3, 4, 5, 6, 7, 9, 8, 10];
  const VAL = (c, o = opt) => (o?.vals || VALS)[kk(c)], PRIM = [16, 12, 13, 14, 15, 18, 21, 10, 10, 10], SETTE = 36, RE_BELLO = 39;
  /** Napola: ace, 2 and 3 of denari are worth 3 points, and one more for every next denaro in a row (all ten: 10). */
  const napola = (pile) => { let n = 0; while (n < 10 && pile.includes(30 + n)) n++; return n >= 3 ? n : 0; };
  const KEEP = 0.5; // hard computer: how much its own next take counts (tested: 0.5 beats 0 and 0.8)
  /** A new hand. first: who plays first. Three cards each, then four face up on the table; three or four kings on the table
   *  make a sweep impossible, so those cards are shuffled and dealt again. */
  // Regional rules a player can switch on (o): target 11, 16 or 21; re bello (the king of denari is a point); napola (ace,
  // 2 and 3 of denari score 3, and one more for each next denaro in a row); assi (scopa d'assi: an ace takes the whole table
  // when no ace lies on it: ace 1 asso piglia tutto, a scopa; ace 2 scopa d'assi, not a scopa); settanta (all four 7s: a point).
  const SOPT = { target: 11, reBello: false, napola: false, ace: 0, settanta: false };
  function sStart(first, o = {}) {
    let S;
    do {
      const d = shuffle(range(40)); S = { g: 'scopa', o: { ...SOPT, ...o }, hand: [[], []], pile: [[], []], table: [], deck: d, scope: [0, 0], sweeps: [[], []], last: -1, first, turn: first };
      for (let i = 0; i < 3; i++) for (const p of [first, 1 - first]) S.hand[p].push(d.pop());
      for (let i = 0; i < 4; i++) S.table.push(d.pop());
    } while (!o.fifteen && S.table.filter((c) => kk(c) === 9).length >= 3);
    return S;
  }
  /** Every capture card c can make. A table card of the same value must be taken before any sum of cards. */
  function sTakes(c, table, o) {
    if (o?.ace && kk(c) === 0 && table.length && !table.some((t) => kk(t) === 0)) return [table.slice()];
    const v = o?.fifteen ? 15 - VAL(c, o) : VAL(c, o), one = o?.fifteen ? [] : table.filter((t) => VAL(t, o) === v);
    if (one.length) return one.map((t) => [t]);
    const out = [];
    (function add(i, n, pick) {
      if (n === v) { out.push(pick.slice()); return; }
      for (let j = i; j < table.length; j++) if (n + VAL(table[j], o) <= v) { pick.push(table[j]); add(j + 1, n + VAL(table[j], o), pick); pick.pop(); }
    })(0, 0, []);
    return out;
  }
  /** Every move: a card and what it takes. A card that can take must take; any card may be played. */
  function sMoves(S, p) { const out = []; for (const c of S.hand[p]) { const t = sTakes(c, S.table, S.o); if (t.length) t.forEach((x) => out.push({ c, take: x })); else out.push({ c, take: [] }); } return out; }
  const aceSweep = (S, m) => S.o?.ace === 2 && kk(m.c) === 0 && m.take.length === S.table.length && !S.table.some((t) => kk(t) === 0);
  /** Plays a move. Clearing the table is a scopa, except with the very last card of the hand. Returns true for a scopa. */
  function sPlay(S, p, m) {
    const ace = m.take.length && aceSweep(S, m);
    S.hand[p].splice(S.hand[p].indexOf(m.c), 1); S.turn = 1 - p;
    if (!m.take.length) { S.table.push(m.c); return false; }
    S.table = S.table.filter((t) => !m.take.includes(t)); S.pile[p].push(m.c, ...m.take); S.last = p;
    if (ace || S.table.length || (!S.deck.length && !S.hand[0].length && !S.hand[1].length)) return false;
    S.scope[p]++; S.sweeps[p].push(m.c); return true;
  }
  /** Both hands empty: three more cards each (none to the table). Returns [player, card] pairs in dealing order. */
  function sDeal(S) { const out = []; for (let i = 0; i < 3; i++) for (const p of [S.first, 1 - S.first]) { const c = S.deck.pop(); S.hand[p].push(c); out.push([p, c]); } return out; }
  const sEmpty = (S) => !S.hand[0].length && !S.hand[1].length;
  /** End of the hand: the cards left on the table go to the last player who took. Returns them. */
  function sSweepUp(S) { const left = S.table.splice(0); if (S.last >= 0) S.pile[S.last].push(...left); return left; }
  const prim = (pile) => { let t = 0; for (let s = 0; s < 4; s++) { const v = pile.filter((c) => suit(c) === s).map((c) => PRIM[kk(c)]); if (!v.length) return -1; t += Math.max(...v); } return t; };
  /** The points of a hand: most cards, most denari, the settebello, the primiera (one card of every suit needed), the scope. */
  function sScore(S) {
    const most = (a, b) => (a > b ? [1, 0] : b > a ? [0, 1] : [0, 0]), P = S.pile;
    const r = { cards: P.map((x) => x.length), coins: P.map((x) => x.filter((c) => suit(c) === 3).length), prim: P.map(prim) };
    const row = { cards: most(...r.cards), coins: most(...r.coins), sette: P.map((x) => +x.includes(SETTE)), prim: r.prim[0] < 0 && r.prim[1] < 0 ? [0, 0] : most(...r.prim), scope: S.scope.slice() };
    if (S.o?.reBello) row.reBello = P.map((x) => +x.includes(RE_BELLO));
    if (S.o?.napola) row.napola = P.map(napola);
    if (S.o?.settanta) row.settanta = P.map((x) => +[6, 16, 26, 36].every((c) => x.includes(c)));
    return { r, row, total: [0, 1].map((p) => Object.values(row).reduce((n, v) => n + v[p], 0)) };
  }

  // ---------- Escoba del quince (pagat.com/fishing/escoba.html) ----------
  function esStart(first, o = {}) {
    const S = sStart(first, { target: o.target ?? 21, setenta: o.setenta ?? 0, fifteen: true });
    S.g = 'escoba';
    const n = sum(S.table, (c) => VAL(c, S.o)), dealer = 1 - first;
    if (n === 15 || n === 30) {
      S.scope[dealer] = n / 15; S.sweeps[dealer] = S.table.slice(0, n / 15);
      S.pile[dealer] = S.table.splice(0); S.last = dealer;
    }
    return S;
  }
  function esScore(S) {
    const result = sScore(S), { r, row } = result;
    if (S.o.setenta) return result; // original additive setenta, one card of each suit
    const old = row.prim; delete row.prim; delete r.prim;
    r.sevens = S.pile.map((x) => x.filter((c) => kk(c) === 6).length);
    row.sevens = r.sevens.map((n, p) => +(n > r.sevens[1 - p]));
    result.total = result.total.map((n, p) => n - old[p] + row.sevens[p]);
    return result;
  }
  // The last six cards are known by elimination. Search the captures and score the leftovers too.
  function esExact(S, p) {
    if (sEmpty(S)) { sSweepUp(S); const t = esScore(S).total; return t[p] - t[1 - p]; }
    const values = sMoves(S, S.turn).map((m) => { const T = copy(S); sPlay(T, T.turn, m); return esExact(T, p); });
    return S.turn === p ? Math.max(...values) : Math.min(...values);
  }

  // ---------- Chkobba, the Tunisian Scopa (pagat.com/fishing/scopa.html#chkobba) ----------
  // French cards without 8s, 9s and 10s (the 40-card ids of Scopa: k 7 jack, 8 queen, 9 king), queen 8 and jack 9. After the
  // cut the dealer's opponent draws one card and keeps it (two more for them, three for the dealer, four to the table) or
  // puts it face up on the table (three each, three more to the table). Three or four cards of one value on the table: deal
  // again. Capturing as in Scopa; a chkobba is a point, never with the dealer's last card. A hand scores Karta (most cards,
  // none at 20-20), Dinari (most diamonds, none at 5-5), Barmila (most 7s; at 2-2 most 6s; at 2-2 again none) and Sab'a
  // el-Hayya (the 7 of diamonds), one point each. Game to 21 (11 or 31 by agreement); a tie plays another deal.
  const COPT = { target: 21, vals: CVALS };
  function cStart(first, o = {}) {
    const d = shuffle(range(40));
    return { g: 'chkobba', o: { ...COPT, ...o, vals: CVALS }, hand: [[], []], pile: [[], []], table: [], deck: d, scope: [0, 0], sweeps: [[], []], last: -1, first, turn: first, open: d.pop() };
  }
  /** The opening card is kept or put on the table, then the deal; three or four cards of one value on the table: a new
   *  shuffle and a new opening card (S.open set again). */
  function cOpen(S, keep) {
    const f = S.first, d = S.deck; (keep ? S.hand[f] : S.table).push(S.open); S.open = -1;
    for (let i = 0; i < 3; i++) for (const p of [f, 1 - f]) if (S.hand[p].length < 3) S.hand[p].push(d.pop());
    while (S.table.length < 4) S.table.push(d.pop());
    const n = {}; for (const c of S.table) n[VAL(c, S.o)] = (n[VAL(c, S.o)] || 0) + 1;
    if (Math.max(...Object.values(n)) >= 3) Object.assign(S, cStart(f, S.o));
  }
  /** Keep the opening card if it is worth keeping (a 7, a diamond, the 7 of diamonds), else start the table with it. */
  const cOpenChoose = (S, p, level) => (level === 1 ? rand() < 0.5 : (opt = S.o, WORTH(S.open) >= 0.25));
  function cScore(S) {
    const most = (a, b) => (a > b ? [1, 0] : b > a ? [0, 1] : [0, 0]), P = S.pile, n = (x, k) => x.filter((c) => kk(c) === k).length;
    const r = { cards: P.map((x) => x.length), coins: P.map((x) => x.filter((c) => suit(c) === 3).length), sevens: P.map((x) => n(x, 6)), sixes: P.map((x) => n(x, 5)) };
    const row = { cards: most(...r.cards), coins: most(...r.coins), sette: P.map((x) => +x.includes(SETTE)), barmila: r.sevens[0] !== r.sevens[1] ? most(...r.sevens) : most(...r.sixes), scope: S.scope.slice() };
    return { r, row, total: [0, 1].map((p) => Object.values(row).reduce((t, v) => t + v[p], 0)) };
  }

  // What a card is worth, in match points, to the player who ends up with it: about 0.055 for the cards point, 0.2 for the
  // denari point, the settebello is a whole point, and sevens (then sixes and aces) carry the primiera.
  let opt = SOPT; // the rules of the hand being judged, read by WORTH
  const WORTH = (c) => 0.055 + (suit(c) === 3 ? 0.2 : 0) + (c === SETTE ? 1 : 0) + (opt.fifteen && !opt.setenta ? (kk(c) === 6 ? 0.4 : 0) : [0.06, 0, 0, 0, 0, 0.12, 0.3, 0, 0, 0][kk(c)]) + (opt.reBello && c === RE_BELLO ? 1 : 0) + (opt.napola && c >= 30 && c <= 32 ? 0.35 : 0) + (opt.settanta && kk(c) === 6 ? 0.1 : 0);
  const gain = (S, m) => (m.take.length ? WORTH(m.c) + sum(m.take, WORTH) + (m.take.length === S.table.length && !aceSweep(S, m) && !(S.deck.length === 0 && S.hand[0].length + S.hand[1].length === 1) ? 1 : 0) : 0);
  /** Chance that a hand of h cards, drawn from the unseen cards, holds at least one card of value v. */
  function chance(unseen, h, v) {
    const n = unseen.length, k = unseen.filter((c) => VAL(c) === v).length; if (!k || !h) return 0; if (n - k < h) return 1;
    let q = 1; for (let i = 0; i < h; i++) q *= (n - k - i) / (n - i); return 1 - q;
  }
  /** What the other player could take from the table left behind: a scopa when the cards add up to 10 or less, and the
   *  cards worth most. */
  function danger(table, unseen, h, last) {
    if (!table.length || !h) return 0;
    const need = (v) => opt.fifteen ? 15 - v : v, all = need(sum(table, VAL)), sweep = all <= 10 && !last ? chance(unseen, h, all) : 0;
    let worst = 0; for (const t of table) worst = Math.max(worst, WORTH(t) * chance(unseen, h, need(VAL(t))));
    if (opt.ace && !table.some((t) => kk(t) === 0)) worst = Math.max(worst, sum(table, WORTH) * chance(unseen, h, 1)); // an ace would take it all
    return sweep * 1.05 + worst * 0.75;
  }
  const sUnseen = (S, p) => { const seen = new Set([...S.hand[p], ...S.table, ...S.pile[0], ...S.pile[1]]); return range(40).filter((c) => !seen.has(c)); };
  /** Rule-of-thumb value of a move for player p: what it takes, minus what it leaves for the other player. */
  function sQuick(S, p, m, unseen) {
    const after = m.take.length ? S.table.filter((t) => !m.take.includes(t)) : [...S.table, m.c], h = S.hand[1 - p].length, last = !S.deck.length && h <= 1 && S.hand[p].length <= 1;
    return gain(S, m) - (m.take.length ? 0 : WORTH(m.c) * 0.3 + (m.c === SETTE ? 0.6 : 0)) - danger(after, unseen, h, last);
  }
  /** The computer's move. level 1 easy, 2 medium, 3 hard. Also used for the hint, with p = 0. */
  function sChoose(S, p, level) {
    opt = S.o || SOPT; const M = sMoves(S, p), unseen = sUnseen(S, p);
    if (M.length === 1) return M[0];
    if (level === 1) return rand() < 0.45 ? M[Math.floor(rand() * M.length)] : M.reduce((a, b) => (gain(S, b) + rand() * 0.05 > gain(S, a) ? b : a));
    const quick = M.map((m) => sQuick(S, p, m, unseen));
    if (level === 2) return M[quick.indexOf(Math.max(...quick))];
    // Hard: for each move, many guesses of the other player's hand; in each, their best answer, then this player's best
    // reply with the cards really in hand.
    const o = 1 - p, h = S.hand[o].length;
    if (opt.fifteen && !S.deck.length) {
      const hand = S.hand.slice(); hand[o] = unseen;
      const values = M.map((m) => { const T = copy({ ...S, hand }); sPlay(T, p, m); return esExact(T, p); });
      return M[values.indexOf(Math.max(...values))];
    }
    const guesses = Array.from({ length: opt.fifteen ? 32 : 90 }, () => shuffle(unseen.slice()).slice(0, h));
    let best = M[0], bv = -Infinity;
    M.forEach((m, i) => {
      let v = 0;
      for (const hand of guesses) {
        const T = opt.fifteen ? { ...S, hand: S.hand.slice(), deck: [], table: S.table.slice(), pile: S.pile.map((x) => x.slice()), scope: S.scope.slice(), sweeps: [[], []] } : copy(masked(S, o, Array(S.deck.length)));
        if (opt.fifteen) { T.hand[p] = S.hand[p].slice(); T.deck.length = S.deck.length; }
        T.hand[o] = hand.slice(); const mine = gain(T, m); sPlay(T, p, m);
        if (!T.hand[o].length) { v += mine; continue; }
        const left = sUnseen(T, o); let worst = -Infinity, reply = null;
        for (const r of sMoves(T, o)) { const x = sQuick(T, o, r, left); if (x > worst) { worst = x; reply = r; } }
        const back = gain(T, reply); sPlay(T, o, reply);
        let next = 0; if (T.hand[p].length) for (const r of sMoves(T, p)) next = Math.max(next, gain(T, r));
        v += mine - back + next * KEEP;
      }
      v = v / guesses.length + quick[i] * 0.05;
      if (v > bv) { bv = v; best = m; }
    });
    return best;
  }

  // ---------- Tressette (two players with a stock: pagat.com/tressette/tressette.html) ----------
  // Order 3, 2, ace, re, cavallo, fante, 7, 6, 5, 4; no trumps; a player must follow suit when able. Points in thirds: the
  // ace 3 (one point), each 3, 2 and figure 1, the last trick 3; each player's thirds are rounded down (11 points a hand).
  // Ten cards each, the other twenty make a stock: after each trick the winner draws first, then the other player.
  // Regional rules (o): target 11, 21, 31 or 41; accusi (declarations: napoletana, ace-2-3 of a suit, 3 points; three or four
  // 3s, 2s or aces, 3 or 4 points); show (each drawn card is shown to the other player, the usual two-player rule).
  const TSTR = [7, 8, 9, 0, 1, 2, 3, 4, 5, 6], TTHIRD = [3, 1, 1, 0, 0, 0, 0, 1, 1, 1], TOPT = { target: 21, accusi: false, show: true };
  function tAccusi(h) {
    let n = 0;
    for (let s = 0; s < 4; s++) if ([0, 1, 2].every((k) => h.includes(s * 10 + k))) n += 3;
    for (const k of [0, 1, 2]) { const m = [0, 1, 2, 3].filter((s) => h.includes(s * 10 + k)).length; if (m >= 3) n += m; }
    return n;
  }
  function tStart(first, o = {}) {
    const d = shuffle(range(40)), S = { g: 'tressette', o: { ...TOPT, ...o }, hand: [[], []], pile: [[], []], trick: [], first, lead: first, turn: first, deck: [], seen: [[], []], gone: [[0, 0, 0, 0], [0, 0, 0, 0]], last: -1, acc: [0, 0] };
    for (let i = 0; i < 10; i++) for (const p of [first, 1 - first]) S.hand[p].push(d.pop());
    S.deck = d; if (S.o.accusi) S.acc = S.hand.map(tAccusi);
    return S;
  }
  /** The cards p may play: the suit led, when p holds it. */
  const tLegal = (S, p) => { const h = S.hand[p]; if (!S.trick.length) return h.slice(); const f = h.filter((c) => suit(c) === suit(S.trick[0][1])); return f.length ? f : h.slice(); };
  function tPlay(S, p, c) {
    S.hand[p].splice(S.hand[p].indexOf(c), 1); S.seen[p] = S.seen[p].filter((x) => x !== c);
    if (S.trick.length && suit(c) !== suit(S.trick[0][1])) S.gone[p][suit(S.trick[0][1])] = 1; // p holds no more of that suit
    S.trick.push([p, c]); S.turn = 1 - p;
  }
  const tWinner = (S) => { const [[p1, a], [p2, b]] = S.trick; return suit(b) === suit(a) && TSTR[kk(b)] > TSTR[kk(a)] ? p2 : p1; };
  function tCollect(S) { const w = tWinner(S); S.pile[w].push(S.trick[0][1], S.trick[1][1]); S.trick = []; S.lead = S.turn = w; if (!S.hand[0].length && !S.hand[1].length && !S.deck.length) S.last = w; return w; }
  /** After a trick the winner draws first; a drawn card is shown (or, when hidden, the other player loses track of p's suits). */
  function tDraw(S) {
    const out = [];
    if (S.deck.length) for (const p of [S.lead, 1 - S.lead]) { const c = S.deck.pop(); S.hand[p].push(c); if (S.o.show) S.seen[p].push(c); else S.gone[p] = [0, 0, 0, 0]; out.push([p, c]); }
    return out;
  }
  const tOver = (S) => !S.trick.length && !S.deck.length && !S.hand[0].length && !S.hand[1].length;
  const tThirds = (S, p) => sum(S.pile[p], (c) => TTHIRD[kk(c)]) + (S.last === p ? 3 : 0);
  const tScore = (S) => [0, 1].map((p) => Math.floor(tThirds(S, p) / 3) + (S.acc?.[p] || 0));
  /** Is c the highest card of its suit still in play (so leading it surely wins)? */
  const tTop = (S, p, c) => { const out = new Set([...S.pile[0], ...S.pile[1], ...S.hand[p]]); for (let k = 0; k < 10; k++) if (TSTR[k] > TSTR[kk(c)] && !out.has(suit(c) * 10 + k)) return false; return true; };
  function tQuick(S, p, noise) {
    const L = tLegal(S, p); let best = L[0], bv = -Infinity;
    for (const c of L) {
      let v;
      if (!S.trick.length) v = (tTop(S, p, c) ? 2 + TTHIRD[kk(c)] : -TTHIRD[kk(c)] * 1.2 - TSTR[kk(c)] * 0.12);
      else {
        const a = S.trick[0][1], win = suit(c) === suit(a) && TSTR[kk(c)] > TSTR[kk(a)], pts = TTHIRD[kk(a)] + TTHIRD[kk(c)];
        v = win ? pts + 0.6 - TSTR[kk(c)] * 0.06 : -pts - TSTR[kk(c)] * 0.05;
      }
      if (noise) v += rand() * 0.6;
      if (v > bv) { bv = v; best = c; }
    }
    return best;
  }
  /** One way the hidden cards could lie for p: the other player's shown cards are known, the rest come from suits they still hold. */
  function tGuess(S, p) {
    const o = 1 - p, known = new Set([...S.hand[p], ...S.pile[0], ...S.pile[1], ...S.trick.map((x) => x[1]), ...S.seen[o]]);
    const u = shuffle(range(40).filter((c) => !known.has(c))), need = S.hand[o].length - S.seen[o].length;
    let pick = u.filter((c) => !S.gone[o][suit(c)]).slice(0, need); if (pick.length < need) pick = pick.concat(u.filter((c) => !pick.includes(c)).slice(0, need - pick.length));
    const T = copy(masked(S, o)); T.hand[o] = [...S.seen[o], ...pick]; T.deck = u.filter((c) => !pick.includes(c));
    return T;
  }
  function tRoll(T, p) {
    for (;;) { if (T.trick.length === 2) { tCollect(T); tDraw(T); } if (!T.hand[T.turn].length) break; tPlay(T, T.turn, tQuick(T, T.turn, true)); }
    return tThirds(T, p) - tThirds(T, 1 - p);
  }
  function tExact(T, p) {
    if (T.trick.length === 2) { const U = copy(T); tCollect(U); return tExact(U, p); }
    if (!T.hand[T.turn].length) return tThirds(T, p) - tThirds(T, 1 - p);
    const me = T.turn === p; let best = me ? -Infinity : Infinity;
    for (const c of tLegal(T, T.turn)) { const U = copy(T); tPlay(U, T.turn, c); const v = tExact(U, p); best = me ? Math.max(best, v) : Math.min(best, v); }
    return best;
  }
  function tChoose(S, p, level) {
    const L = tLegal(S, p); if (L.length === 1) return L[0];
    if (level === 1) return rand() < 0.5 ? L[Math.floor(rand() * L.length)] : tQuick(S, p, true);
    if (level === 2) return tQuick(S, p, false);
    const exact = !S.deck.length && S.hand[0].length + S.hand[1].length <= 8, worlds = Array.from({ length: exact ? 1 : 120 }, () => tGuess(S, p));
    let best = L[0], bv = -Infinity;
    for (const c of L) { let v = 0; for (const W of worlds) { const T = copy(W); tPlay(T, p, c); v += exact ? tExact(T, p) : tRoll(T, p); } if (v > bv) { bv = v; best = c; } }
    return best;
  }

  // ---------- Pile capture with French cards: Pişti (pagat.com/fishing/pishti.html), Xeri (pagat.com/fishing/xeri.html) ----------
  // 52 cards, c = suit * 13 + rank (rank 0 ace, 1 to 9 the 2 to 10, 10 jack, 11 queen, 12 king). A card of the same rank as
  // the top card of the pile takes the whole pile, and a jack takes it whatever the top card. Taking a lone card by matching
  // it is a pişti (xeri): 10 points, or 20 for a jack on a lone jack (a jack on another lone card is a plain capture). The
  // last player who took gets what is left in the middle. The other player is the dealer and plays second.
  const su = (c) => Math.floor(c / 13), rk = (c) => c % 13, J = 10;
  const PF = {
    // Pişti: 2 of clubs 2 points, 10 of diamonds 3, every ace and jack 1; four cards each a deal; no pişti with the last card.
    pisti: { hand: 4, worth: (c) => (rk(c) === J || rk(c) === 0 ? 1 : 0) + (c === 27 ? 2 : 0) + (c === 48 ? 3 : 0) },
    // Xeri: every ace, king, queen, jack and 10 1 point, the 10 of diamonds and the 2 of clubs one more; six cards each a deal.
    xeri: { hand: 6, worth: (c) => (rk(c) === 0 || rk(c) >= 9 ? 1 : 0) + (c === 48 || c === 27 ? 1 : 0) },
  };
  const FOPT = { pisti: { target: 151, jackPisti: 20 }, xeri: { target: 151, jackXeri: 20, lastNo: false } };
  const FW = { pisti: range(52).map(PF.pisti.worth), xeri: range(52).map(PF.xeri.worth) };
  function fStart(game, first, o = {}) {
    const C = PF[game], top = (t) => t[t.length - 1];
    for (;;) {
      const S = { g: game, o: { ...FOPT[game], ...o }, hand: [[], []], pile: [[], []], table: [], down: 0, hid: [], bottom: -1, deck: shuffle(range(52)), scope: [0, 0], bonus: [0, 0], sweeps: [[], []], last: -1, first, turn: first };
      const hands = () => { for (let i = 0; i < C.hand; i++) for (const p of [first, 1 - first]) S.hand[p].push(S.deck.pop()); };
      if (game === 'pisti') {
        // The bottom card of the pack lies face up under it and is never a jack (it is dealt last, to the dealer).
        if (rk(S.deck[0]) === J) { const i = S.deck.findIndex((c) => rk(c) !== J); [S.deck[0], S.deck[i]] = [S.deck[i], S.deck[0]]; }
        S.bottom = S.deck[0];
        // Four cards to the middle, three face down and the top one face up. A jack turned up stays, and the next card is
        // turned up on it; with four jacks the cards are dealt again.
        for (let i = 0; i < 4; i++) S.table.push(S.deck.pop());
        S.down = 3; while (rk(top(S.table)) === J && S.down > 0) { S.table.push(S.table.splice(S.down - 1, 1)[0]); S.down--; }
        if (rk(top(S.table)) === J) continue;
        S.hid = S.table.slice(0, S.down); // nobody sees these, not even after they are taken (they go face down to a pile)
        hands(); return S;
      }
      // Xeri: six cards each, then four face up in the middle; if the top card is a jack or the top two are equal, the four
      // go back into the pack, which is shuffled, and four more are dealt.
      hands();
      for (;;) {
        for (let i = 0; i < 4; i++) S.table.push(S.deck.pop());
        if (rk(S.table[3]) !== J && rk(S.table[3]) !== rk(S.table[2])) return S;
        S.deck.push(...S.table.splice(0)); shuffle(S.deck);
      }
    }
  }
  const fTakes = (S, c) => (S.table.length && (rk(c) === J || rk(c) === rk(S.table[S.table.length - 1])) ? [S.table.slice()] : []);
  const fMoves = (S, p) => S.hand[p].map((c) => ({ c, take: fTakes(S, c)[0] || [] }));
  /** The pişti (xeri) points card c would make now: a lone card taken by its match. None with the last card in Pişti, nor in
   * Xeri when that rule is on; a jack on a lone jack is worth 20 (or what the rules say). */
  function fBonus(S, c) {
    const t = S.table; if (t.length !== 1 || rk(c) !== rk(t[0])) return 0;
    if (!S.deck.length && S.hand[0].length + S.hand[1].length === 1 && (S.g === 'pisti' || S.o.lastNo)) return 0;
    return rk(c) === J ? (S.g === 'pisti' ? S.o.jackPisti : S.o.jackXeri) || 20 : 10;
  }
  /** Plays a move; returns true for a pişti (xeri). */
  function fPlay(S, p, m) {
    const b = m.take.length ? fBonus(S, m.c) : 0;
    S.hand[p].splice(S.hand[p].indexOf(m.c), 1); S.turn = 1 - p;
    if (!m.take.length) { S.table.push(m.c); return false; }
    S.pile[p].push(m.c, ...S.table); S.table = []; S.down = 0; S.last = p;
    if (!b) return false;
    S.scope[p]++; S.bonus[p] += b; S.sweeps[p].push(m.c); return true;
  }
  function fDeal(S) { const C = PF[S.g], out = []; for (let i = 0; i < C.hand; i++) for (const p of [S.first, 1 - S.first]) { const c = S.deck.pop(); S.hand[p].push(c); out.push([p, c]); } return out; }
  function fSweepUp(S) { const left = S.table.splice(0); if (S.last >= 0) S.pile[S.last].push(...left); S.down = 0; return left; }
  function fScore(S) {
    const W = FW[S.g], n = S.pile.map((x) => x.length), most = n[0] > n[1] ? [3, 0] : n[1] > n[0] ? [0, 3] : [0, 0];
    const row = { cards: most, points: S.pile.map((x) => sum(x, (c) => W[c])), scope: S.bonus.slice() };
    return { r: { cards: n }, row, total: [0, 1].map((p) => row.cards[p] + row.points[p] + row.scope[p]) };
  }
  const fCopy = (S) => ({ ...S, hid: S.hid.slice(), hand: [S.hand[0].slice(), S.hand[1].slice()], pile: [S.pile[0].slice(), S.pile[1].slice()], table: S.table.slice(), deck: S.deck.slice(), scope: S.scope.slice(), bonus: S.bonus.slice(), sweeps: [S.sweeps[0].slice(), S.sweeps[1].slice()] });
  /** The cards player p has not seen: the other hand, the pack (but Pişti's bottom card, face up) and the cards face down. */
  function fUnseen(S, p) {
    const seen = new Array(52).fill(false), out = [];
    for (const c of S.hand[p]) seen[c] = true;
    for (const x of S.pile) for (const c of x) seen[c] = true;
    for (let i = S.down; i < S.table.length; i++) seen[S.table[i]] = true;
    if (S.bottom >= 0) seen[S.bottom] = true;
    for (const c of S.hid) seen[c] = false;
    for (let c = 0; c < 52; c++) if (!seen[c]) out.push(c);
    return out;
  }
  const rankCount = (cards) => { const n = new Array(13).fill(0); for (const c of cards) n[rk(c)]++; return n; };
  /** What a move is worth to p now: what it takes, or, for a card dropped on the pile, the risk that the other player takes
   * the pile with a card of that rank or a jack. un[r] is how many cards of rank r p has not seen, u how many in all. */
  function fQuick(S, p, m, un, u) {
    const W = FW[S.g], h = S.hand[1 - p].length, t = S.table, pts = sum(t.slice(S.down), (c) => W[c]) + W[m.c];
    if (m.take.length) { const b = fBonus(S, m.c); return pts + (t.length + 1) * 0.12 + b - (rk(m.c) === J && t.length < 3 && !b ? 1.2 : 0); }
    const risk = (k) => (h && u ? 1 - Math.pow(1 - Math.min(1, k / u), h) : 0), jack = rk(m.c) === J, same = un[rk(m.c)];
    const lone = t.length ? 0 : risk(same) * (jack ? (S.g === 'pisti' ? S.o.jackPisti : S.o.jackXeri) || 20 : 10);
    return -(pts + (t.length + 1) * 0.12) * Math.min(1, risk(same) + (jack ? 0 : risk(un[J]))) - lone - W[m.c] * 0.3 - (jack ? 1.5 : 0);
  }
  /** The Medium player: the move worth most right now. */
  function fPolicy(S, p) {
    const M = fMoves(S, p); if (M.length === 1) return M[0];
    const unseen = fUnseen(S, p), un = rankCount(unseen); let best = M[0], bv = -Infinity;
    for (const m of M) { const v = fQuick(S, p, m, un, unseen.length); if (v > bv) { bv = v; best = m; } }
    return best;
  }
  /** One guess at what p cannot see: the cards face down (in the middle or already in a pile), the other hand, the pack. */
  function fSample(S, p, unseen) {
    const o = 1-p, T = fCopy(masked(S,o)), pool = shuffle(unseen.slice());
    const bottom = S.bottom >= 0 && !S.deck.length && o !== S.first &&
      !S.table.includes(S.bottom) && !S.pile.some(pile => pile.includes(S.bottom));
    // Replace simultaneously: a guess may itself be one of the original hidden cards.
    T.hid = pool.slice(0,S.hid.length); let k = T.hid.length;
    for (const x of [T.table, ...T.pile]) for (let i=0; i<x.length; i++) {
      const j = S.hid.indexOf(x[i]);
      if (j >= 0) x[i] = T.hid[j];
    }
    T.hand[o] = pool.slice(k, k + S.hand[o].length - Number(bottom));
    k += T.hand[o].length;
    if (bottom) T.hand[o].push(S.bottom);
    T.deck = pool.slice(k);
    if (S.deck.length && S.bottom >= 0) T.deck.unshift(S.bottom);
    return T;
  }
  const fLead = (T, p) => { fSweepUp(T); const t = fScore(T).total; return t[p] - t[1 - p]; };
  /** Plays a guessed game out to the end, both players as Medium; returns p's lead. */
  function fRoll(T, p) {
    for (;;) { if (sEmpty(T)) { if (!T.deck.length) break; fDeal(T); } const q = T.turn; fPlay(T, q, fPolicy(T, q)); }
    return fLead(T, p);
  }
  /** With the pack used up every card is known: the rest is played out exactly (alpha-beta), from p's side. Cards of one rank
   * and one value are the same move. */
  function fExact(S, p, a, b) {
    if (sEmpty(S)) return fLead(fCopy(S), p);
    const q = S.turn, W = FW[S.g], tried = new Set(); let best = q === p ? -Infinity : Infinity;
    for (const c of S.hand[q]) {
      const key = rk(c) * 8 + W[c]; if (tried.has(key)) continue; tried.add(key);
      const T = fCopy(S); fPlay(T, q, { c, take: fTakes(T, c)[0] || [] }); const v = fExact(T, p, a, b);
      if (q === p) { best = Math.max(best, v); a = Math.max(a, v); } else { best = Math.min(best, v); b = Math.min(b, v); }
      if (a >= b) break;
    }
    return best;
  }
  const FCFG = { guesses: 0, exact: true, blend: 0 };
  function fChoose(S, p, level) {
    const M = fMoves(S, p); if (M.length === 1) return M[0];
    if (level === 1 && rand() < 0.45) return M[Math.floor(rand() * M.length)];
    if (level < 3) { // Easy and Medium keep no count: they see their own hand and the open cards only
      const seen = new Set([...S.hand[p], ...S.table.slice(S.down), ...(S.bottom >= 0 && S.deck.length ? [S.bottom] : [])]), unseen = range(52).filter((c) => !seen.has(c));
      const un = rankCount(unseen), v = M.map((m) => fQuick(S, p, m, un, unseen.length) + (level === 1 ? rand() * 2 : 0)); return M[v.indexOf(Math.max(...v))];
    }
    // Hard counts every card played. With the pack used up it plays the rest exactly (for Pişti, over guesses at the three
    // cards nobody saw). FCFG.guesses > 0 adds play-outs of every move before that (tested: no better, so off).
    const unseen = fUnseen(S, p), un = rankCount(unseen), t = M.map((m) => FCFG.blend * fQuick(S, p, m, un, unseen.length));
    if (!S.deck.length && FCFG.exact) { // the other hand is known, but for Pişti's face-down cards: a few guesses, each played out exactly
      for (let k = 0; k < (S.hid.length ? 12 : 1); k++) { const D = fSample(S, p, unseen); M.forEach((m, i) => { const T = fCopy(D); fPlay(T, p, m); t[i] += fExact(T, p, -Infinity, Infinity) / 12; }); }
    } else if (FCFG.guesses) { for (let k = 0; k < FCFG.guesses; k++) { const D = fSample(S, p, unseen); M.forEach((m, i) => { const T = fCopy(D); fPlay(T, p, m); t[i] += fRoll(T, p) / FCFG.guesses; }); } }
    else return fPolicy(S, p);
    return M[t.indexOf(Math.max(...t))];
  }
  // ---------- Durak, Podkidnoy, two players (pagat.com/beating/podkidnoy_durak.html) ----------
  // 36 cards, c = suit * 9 + k, k 0..8 the 6, 7, 8, 9, 10, jack, queen, king, ace. Six cards each; the next card is turned
  // up for trumps and lies under the pack, drawn last. The attacker leads any card; the defender beats it with a higher card
  // of its suit or any trump (a trump only with a higher trump), or takes every card of the bout. Cards added to an attack
  // match a rank already in the bout: at most six attack cards, and never more than the defender held at the start of the
  // bout. A beaten attack goes out and the defender attacks next; after a take the same player attacks again. Both draw
  // back to six, attacker first. With the pack gone, the last player holding cards at the end of a bout is the durak.
  // Here the attacker adds one card at a time and the defender answers each, as in online play.
  const dsu = (c) => Math.floor(c / 9), dk = (c) => c % 9, DOPT = { swap: true };
  const dBeats = (d, a, ts) => (dsu(d) === dsu(a) ? dk(d) > dk(a) : dsu(d) === ts);
  const dCards = (S) => S.table.flat().filter((c) => c >= 0);
  function dStart(first, o = {}) {
    const d = shuffle(range(36)), S = { g: 'durak', o: { ...DOPT, ...o }, hand: [[], []], deck: d, trump: d[0], ts: dsu(d[0]), table: [], out: [], att: 0, turn: 0, phase: 'attack', limit: 6, six: -1, swapped: -1, known: [[], []], first, res: null };
    for (let i = 0; i < 6; i++) for (const p of [0, 1]) S.hand[p].push(d.pop());
    // the first game: the lowest trump leads (pagat); later games: the player who was not the durak (the page passes it)
    if (first < 0) { const low = (p) => Math.min(99, ...S.hand[p].filter((c) => dsu(c) === S.ts).map(dk)); first = low(0) < low(1) ? 0 : low(1) < low(0) ? 1 : rand() < 0.5 ? 0 : 1; }
    S.first = S.att = S.turn = first;
    for (const p of [0, 1]) if (S.hand[p].includes(S.ts * 9)) S.six = p;
    dSwap(S); return S;
  }
  /** The trump six, dealt or drawn (not picked up), is exchanged for the turned-up trump while the pack lasts (pagat). */
  function dSwap(S) {
    const six = S.ts * 9;
    if (!S.o.swap || S.six < 0 || S.trump === six || !S.deck.length || S.deck[0] !== S.trump || !S.hand[S.six].includes(six)) return;
    const h = S.hand[S.six]; h[h.indexOf(six)] = S.trump; S.known[S.six].push(S.trump); S.deck[0] = six; S.trump = six; S.swapped = S.six;
  }
  /** What the player to act may do: a card, take (the defender), or done (the attacker: the bout is over, nothing to add). */
  function dMoves(S) {
    const h = S.hand[S.turn];
    if (S.phase === 'defend') { const a = S.table[S.table.length - 1][0]; return [...h.filter((c) => dBeats(c, a, S.ts)).map((c) => ({ c })), { take: true }]; }
    if (!S.table.length) return h.map((c) => ({ c }));
    const ranks = new Set(dCards(S).map(dk)), add = S.table.length < S.limit ? h.filter((c) => ranks.has(dk(c))) : [];
    return [...add.map((c) => ({ c })), { done: true }];
  }
  /** Plays a move; at the end of a bout returns the cards drawn from the pack, as [player, card]. */
  function dPlay(S, m) {
    const p = S.turn, def = 1 - S.att;
    if (m.c !== undefined) {
      S.hand[p].splice(S.hand[p].indexOf(m.c), 1); S.known[p] = S.known[p].filter((x) => x !== m.c);
      if (S.phase === 'defend') { S.table[S.table.length - 1][1] = m.c; S.phase = 'attack'; S.turn = S.att; }
      else { S.table.push([m.c, -1]); if (S.phase === 'attack') { S.phase = 'defend'; S.turn = def; } }
      return [];
    }
    if (m.take) { S.phase = 'throw'; S.turn = S.att; return []; }
    const all = dCards(S), took = S.phase === 'throw', a = S.att, six = S.ts * 9, drawn = []; S.table = [];
    if (took) { S.hand[def].push(...all); S.known[def].push(...all); } else S.out.push(...all);
    for (const q of [a, def]) while (S.hand[q].length < 6 && S.deck.length) { const c = S.deck.pop(); S.hand[q].push(c); drawn.push([q, c]); if (c === six) S.six = q; }
    dSwap(S);
    S.att = took ? a : def; S.phase = 'attack'; S.turn = S.att; S.limit = Math.min(6, S.hand[1 - S.att].length);
    if (!S.deck.length) { const e = S.hand.map((x) => !x.length); if (e[0] || e[1]) S.res = e[0] && e[1] ? -1 : e[0] ? 1 : 0; } // the durak, or -1: a draw
    return drawn;
  }
  // ---------- the computer at Durak ----------
  const dVal = (S, c) => dk(c) + (dsu(c) === S.ts ? 10 : 0); // what a card is worth keeping
  /** Medium (and Hard before the endgame): dump low cards, beat as cheaply as possible, keep trumps while the pack lasts. */
  function dQuick(S) {
    const M = dMoves(S), h = S.hand[S.turn], late = S.deck.length <= 4, val = (c) => dVal(S, c);
    if (S.phase === 'defend') {
      const beat = M.filter((m) => m.c !== undefined).sort((x, y) => val(x.c) - val(y.c));
      if (!beat.length) return { take: true };
      const b = beat[0].c, trump = dsu(b) === S.ts, pile = S.table.length;
      // a trump only when it is low, the pack is nearly gone, or the pile to pick up is big
      return !trump || late || dk(b) <= 3 || pile >= 3 || (dk(b) <= 5 && pile >= 2) ? beat[0] : { take: true };
    }
    const cards = M.filter((m) => m.c !== undefined), same = (c) => h.filter((x) => dk(x) === dk(c)).length;
    if (!S.table.length) return cards.sort((x, y) => val(x.c) - 0.7 * (same(x.c) - 1) - (val(y.c) - 0.7 * (same(y.c) - 1)))[0];
    // adding to the bout: low non-trumps, or anything not a high trump once the pack is gone
    const ok = cards.filter((m) => (dsu(m.c) !== S.ts && (dk(m.c) <= (S.phase === 'throw' ? 5 : 3) || late)) || (!S.deck.length && dk(m.c) <= 3)).sort((x, y) => val(x.c) - val(y.c));
    return ok[0] || { done: true };
  }
  const dKey = (S) => `${S.hand[0].slice().sort((a, b) => a - b)}|${S.hand[1].slice().sort((a, b) => a - b)}|${S.table.join(';')}|${S.phase}${S.att}${S.turn}${S.limit}`;
  const dCopy = (S) => ({ ...S, hand: [S.hand[0].slice(), S.hand[1].slice()], table: S.table.map((x) => x.slice()), deck: S.deck.slice(), out: S.out.slice(), known: [S.known[0].slice(), S.known[1].slice()] });
  /** With the pack gone every card is known: the result with best play (1 a win for p, -1 p is the durak, 0 a draw). */
  function dExact(S, p, memo, budget) {
    if (S.res !== null) return S.res === -1 ? 0 : S.res === p ? -1 : 1;
    if (budget.n-- <= 0) throw budget;
    const key = dKey(S); if (memo.has(key)) return memo.get(key);
    const me = S.turn === p; let best = me ? -2 : 2;
    const M = dMoves(S).sort((x, y) => (x.c === undefined ? 99 : dVal(S, x.c)) - (y.c === undefined ? 99 : dVal(S, y.c)));
    for (const m of M) { const T = dCopy(S); dPlay(T, m); const v = dExact(T, p, memo, budget); if (me ? v > best : v < best) best = v; if (best === (me ? 1 : -1)) break; }
    memo.set(key, best); return best;
  }
  function dChoose(S, p, level) {
    const M = dMoves(S); if (M.length === 1) return M[0];
    if (level === 1 && rand() < 0.5) { const sane = S.phase === 'defend' && M.length > 1 ? M.filter((m) => !m.take) : M; return sane[Math.floor(rand() * sane.length)]; }
    if (level === 3 && !S.deck.length) { // Hard, the endgame: exact, as long as it can be worked out quickly
      const memo = new Map(), budget = { n: 60000 }, quick = dQuick(S);
      try {
        let best = null, bv = -2;
        for (const m of [quick, ...M]) { const T = dCopy(S); dPlay(T, m); const v = dExact(T, p, memo, budget); if (v > bv) { bv = v; best = m; } if (bv === 1) break; }
        return best;
      } catch (x) { if (x !== budget) throw x; }
    }
    return dQuick(S);
  }
  // ---------- Shedding games: Crazy Eights and its national forms, two players ----------
  // Cards 0..51 as in Pişti (suit * 13 + rank: 0 ace, 1-9 the 2-10, 10 jack, 11 queen, 12 king), 52 and 53 the black and
  // red jokers. Play a card of the top card's suit or rank, or a wild card, or draw one card from the stock. The first
  // player out of cards wins. Each game's special cards follow its source (pagat.com for Crazy Eights; the Polish, German,
  // Dutch, Greek and Romanian Wikipedia for Makao, Mau-Mau, Pesten, Agonia and Macao). With two players a skip, a reverse
  // and "play again" all give the same player another turn. Calls such as "Makao" or "last card" are made by the game.
  const er = (c) => (c >= 52 ? -1 : c % 13), es = (c) => (c >= 52 ? -1 : Math.floor(c / 13)), JOKER = (c) => c >= 52;
  const R2 = 1, R3 = 2, R4 = 3, R5 = 4, R7 = 6, R8 = 7, R9 = 8, R10 = 9, RJ = 10, RQ = 11, RK = 12, RA = 0;
  // Each game: deck, cards each, how the first card is turned, and its special cards. draw: a penalty the next player
  // passes on with a counter card or takes; wild: plays on anything and names a suit; again: the same player plays again.
  const EG = {
    prsi: { cards: 32, hand: 4, wild: c => er(c) === RQ, counter: (S, c) => er(c) === R7, wait: c => er(c) === RA },
    pisyedili: { cards: 52, hand: 7, start: 'clubs', wild: (c) => er(c) === RJ, notOnWild: true, counter: (S, c) => er(c) === R7 },
    // pagat: 52 cards, 7 each; 8 wild (any time, not on a 2 penalty); 2 the next player draws two, passed on with another
    // 2; queen skips; ace reverses (nothing with two players). A special first card acts as if the dealer had played it.
    crazy8: { cards: 52, hand: 7, start: 'apply', wild: (c) => er(c) === R8, draw: (c) => (er(c) === R2 ? 2 : 0), counter: (S, c) => er(c) === R2, again: (c) => er(c) === RQ, wildOnDraw: false },
    // de.wikipedia: 32 cards (7 to ace), 5 each; 7 the next draws two, passed on with a 7; 8 skips; the jack (Bube) wishes a
    // suit and plays on anything, but not on a jack ("Bube auf Bube stinkt"). The first card's function does not count.
    maumau: { cards: 32, hand: 5, start: 'inactive', wild: (c) => er(c) === RJ, notOnWild: true, draw: (c) => (er(c) === R7 ? 2 : 0), counter: (S, c) => er(c) === R7, again: (c) => er(c) === R8 },
    // pl.wikipedia: 52 cards, 5 each; 2 and 3 draw two and three, kings of hearts and spades five ("bitne"), passed on with
    // any of them that fits; 4 the next waits a turn (answered with a 4); jack demands a plain rank (5 to 10) for a round;
    // ace changes the suit; queen goes on anything and anything on her; equal cards may be played together.
    makao: { cards: 52, hand: 5, start: 'bury', special: (c) => [RA, R2, R3, R4, RJ, RQ].includes(er(c)) || c === 12 + 13 || c === 12, wild: (c) => er(c) === RA, draw: (c) => (er(c) === R2 ? 2 : er(c) === R3 ? 3 : c === 25 || c === 12 ? 5 : 0), counter: (S, c) => (er(c) === R2 || er(c) === R3 || c === 25 || c === 12) && (es(c) === es(top(S)) || er(c) === er(top(S)) || (er(c) >= RK && er(top(S)) >= RK)), wait: (c) => er(c) === R4, demand: (c) => er(c) === RJ, queen: true, multi: true },
    // nl.wikipedia: 54 cards, 7 each; 2 draws two and the joker five, passed on with a 2 or a joker; the joker plays on
    // anything; 7 plays again; 8 skips; the jack (boer) names a new suit; the king plays again; ace reverses (nothing).
    pesten: { cards: 54, hand: 7, start: 'bury', special: (c) => JOKER(c) || [R2, R7, R8, RJ, RK].includes(er(c)), wild: (c) => er(c) === RJ, jokerAny: true, draw: (c) => (JOKER(c) ? 5 : er(c) === R2 ? 2 : 0), counter: (S, c) => JOKER(c) || er(c) === R2, again: (c) => [R7, R8, RK].includes(er(c)), newSuit: true },
    // el.wikipedia: 52 cards, 7 each; the ace is wild, names the suit, never on an ace; 7 draws two, passed on with a 7;
    // 8 plays again; 9 skips; no player may finish with an ace, a 7, an 8 or a 9. The first card is never one of those.
    agonia: { cards: 52, hand: 7, start: 'bury', special: (c) => [RA, R7, R8, R9].includes(er(c)), wild: (c) => er(c) === RA, notOnWild: true, draw: (c) => (er(c) === R7 ? 2 : 0), counter: (S, c) => er(c) === R7, again: (c) => er(c) === R8 || er(c) === R9, noFinish: (c) => [RA, R7, R8, R9].includes(er(c)), points: (c) => (er(c) === RA ? 11 : er(c) >= RJ ? 10 : er(c) + 1) },
    // ro.wikipedia: 54 cards, 5 each; 2 and 3 draw, the red king five for the next, the black king five (for the previous,
    // the same with two), the black joker five, the red one ten; all of them pass each other on; 4 the next waits; the ace
    // plays on anything and names a suit; jokers play on anything.
    macao: { cards: 54, hand: 5, start: 'bury', special: (c) => JOKER(c) || [RA, R2, R3, R4, RK].includes(er(c)), wild: (c) => er(c) === RA, jokerAny: true, draw: (c) => (c === 52 ? 5 : c === 53 ? 10 : er(c) === R2 ? 2 : er(c) === R3 ? 3 : er(c) === RK ? 5 : 0), counter: (S, c) => JOKER(c) || [R2, R3, RK].includes(er(c)), wait: (c) => er(c) === R4, multi: true },
  };
  const ECFG = { K: 96, H: 20 }; // hard: guesses per move, and turns looked ahead (tested: beats 48 and 12)
  const EOPT = { prsi: { red: false }, pisyedili: { deals: 3, auto: false, tuzla: false }, crazy8: {}, maumau: { stack: true }, makao: { stack: true }, pesten: { stack: true }, agonia: { target: 50 }, macao: {} };
  const top = (S) => S.pile[S.pile.length - 1];
  const eSuit = (S) => (S.suit >= 0 ? S.suit : es(top(S)));
  function eStart(game, first, o = {}, match) {
    const G = EG[game], ids = G.cards === 32 ? range(52).filter((c) => er(c) === RA || er(c) >= R7) : range(G.cards);
    const S = { g: game, o: { ...EOPT[game], ...o }, hand: [[], []], deck: shuffle(ids), pile: [], suit: -1, suitBy: -1, draw: 0, wait: 0, waiter: -1, demand: -1, demandLeft: 0, turn: first, first, phase: 'play', more: -1, res: -1, void: [[], []], drawnCard: -1, turns: 0 };
    for (let i = 0; i < (S.o.hand || G.hand); i++) for (const p of [first, 1 - first]) if (!match || i < G.hand - match[p]) S.hand[p].push(S.deck.pop());
    if (G.start === 'clubs') return Object.assign(S, { opening: 2, missed: false, deal: 1 });
    // the first card: never a special one (turned until a plain card comes), or its function ignored, or (Crazy Eights)
    // played as if by the dealer
    let c = S.deck.pop();
    if (G.start === 'bury') while (G.special(c)) { S.deck.unshift(c); c = S.deck.pop(); }
    S.pile.push(c);
    if (G.start === 'apply') {
      if (G.wild(c)) S.suit = es(c); // the dealer "names" the suit of the eight itself
      if (G.draw(c)) S.draw = G.draw(c);
      if (G.again(c)) S.turn = 1 - first; // a queen turned up: the first player is skipped
    }
    return S;
  }
  /** Can card c be played now (not counting the last-card rule)? */
  function eFits(S, c) {
    const G = EG[S.g], t = top(S);
    if (S.opening) return es(c) === 2;
    if (S.phase === 'more') return er(c) === S.more;
    if (S.draw > 0) return !!G.counter && S.o.stack !== false && G.counter(S, c);
    if (S.wait > 0 && S.turn === S.waiter) return !!G.wait && G.wait(c);
    if (S.demand >= 0) return er(c) === S.demand || er(c) === RJ;
    if (JOKER(c)) return !!G.jokerAny;
    if (JOKER(t)) return true;
    if (G.queen && (er(c) === RQ || er(t) === RQ)) return true;
    if (G.wild(c)) return !(G.notOnWild && G.wild(t) && (S.suit >= 0 || G.start === 'clubs'));
    return es(c) === eSuit(S) || er(c) === er(t);
  }
  /** The moves of the player to act: {c, suit?, demand?} plays a card; draw, take (the penalty), wait, pass, done. */
  function eMoves(S) {
    const G = EG[S.g], h = S.hand[S.turn], out = [];
    const cards = h.filter((c) => eFits(S, c) && !(G.noFinish && h.length === 1 && G.noFinish(c)));
    if (S.phase === 'drawn') { const c = S.drawnCard; if (cards.includes(c)) out.push({ c }); out.push({ pass: true }); return out; }
    for (const c of cards) out.push({ c });
    if (S.phase === 'more') out.push({ done: true });
    else if (S.draw > 0) out.push({ take: true });
    else if (S.wait > 0 && S.turn === S.waiter) out.push({ wait: true });
    else out.push({ draw: true });
    return out;
  }
  function eRefill(S) { if (S.deck.length) return; const t = S.pile.pop(); S.deck = shuffle(S.pile.splice(0)); S.pile.push(t); }
  function eTake(S, p, n) { const got = []; for (let i = 0; i < n; i++) { eRefill(S); if (!S.deck.length) break; const c = S.deck.pop(); S.hand[p].push(c); got.push([p, c]); } return got; }
  /** Plays a move; returns the cards drawn, as [player, card]. A wild card carries the suit chosen (m.suit), a Makao jack
   *  its demand (m.demand, -1 for none). */
  function ePlay(S, m) {
    const G = EG[S.g], p = S.turn, o = 1 - p; let got = [];
    const end = (again) => {
      S.phase = 'play'; S.more = -1; S.drawnCard = -1; S.turns++; if (!again) S.turn = o;
      if (S.demand >= 0 && --S.demandLeft <= 0) S.demand = -1;
      if (S.g === 'makao' && S.suit >= 0 && S.turn === S.suitBy) S.suit = -1; // an ace's suit holds for the next player only
      if (S.turns > 400 && S.res < 0) S.res = S.hand[0].length <= S.hand[1].length ? 0 : 1; // a stalled game (never seen)
    };
    if (m.draw) {
      if (S.demand >= 0 || S.suit >= 0) S.void[p].push(S.demand >= 0 ? 'r' + S.demand : eSuit(S)); // what this player seems to lack
      got = eTake(S, p, 1); if (got.length && eFits(S, got[0][1])) { S.phase = 'drawn'; S.drawnCard = got[0][1]; return got; }
      end(false); return got;
    }
    if (m.pass || m.done) { end(false); return []; }
    if (m.take) { got = eTake(S, p, S.draw); S.draw = 0; end(false); return got; }
    if (m.wait) { S.wait--; if (!S.wait) S.waiter = -1; end(false); return []; } // a turn lost; stacked 4s cost more
    const c = m.c; S.hand[p].splice(S.hand[p].indexOf(c), 1); S.pile.push(c); S.drawnCard = -1;
    if (!S.hand[p].length) { S.res = p; S.phase = 'play'; return []; } // out: the last card's effect is ignored
    S.suit = G.wild(c) ? m.suit : -1; S.suitBy = G.wild(c) ? p : -1;
    // a Makao jack's demand holds for the whole next round, the jack's own player included (three turn ends from now)
    if (G.demand && G.demand(c)) { S.demand = m.demand ?? -1; S.demandLeft = S.demand >= 0 ? 3 : 0; }
    const d = G.draw ? G.draw(c) : 0; if (d) S.draw += d;
    if (G.wait && G.wait(c)) { S.wait++; S.waiter = o; }
    // several equal cards may follow (Makao, Macao): penalties and waits add up, the last ace or jack decides
    if (G.multi && S.hand[p].some((x) => er(x) === er(c))) { S.phase = 'more'; S.more = er(c); return []; }
    end(!!(G.again && G.again(c)) && !d);
    return [];
  }
  // ---------- the computer at the shedding games ----------
  /** The suit to name: the one held most (ignoring wild cards), else a suit the other player seems to lack. */
  function eBestSuit(S, p, skip, not = -1) {
    const G = EG[S.g], n = [0, 0, 0, 0]; for (const c of S.hand[p]) if (c !== skip && !JOKER(c) && !G.wild(c)) n[es(c)]++;
    if (not >= 0) n[not] = -1; // Pesten: a new suit must differ from the one in play
    return n.indexOf(Math.max(...n));
  }
  /** Medium (level 2) and hard (3): play what is safe, keep wild and counter cards, attack when the other is low. */
  function eChoose(S, p, level) {
    const G = EG[S.g], M = eMoves(S), cards = M.filter((m) => m.c !== undefined), other = S.hand[1 - p].length;
    const dress = (m) => { if (G.wild(m.c)) m.suit = eBestSuit(S, p, m.c, G.newSuit ? eSuit(S) : -1); if (G.demand && G.demand(m.c)) { const n = {}; for (const c of S.hand[p]) if (er(c) >= R5 && er(c) <= R10 && c !== m.c) n[er(c)] = (n[er(c)] || 0) + 1; const k = Object.keys(n).sort((a, b) => n[b] - n[a])[0]; m.demand = k === undefined || level === 1 ? -1 : +k; } return m; };
    if (!cards.length) return M[0];
    // Easy: a casual player, any card that fits and any suit, and half the time it just takes a penalty it could pass on
    if (level === 1) {
      const take = M.find((m) => m.take); if (take && rand() < 0.5) return take;
      const m = { ...cards[Math.floor(rand() * cards.length)] }; if (G.wild(m.c)) m.suit = Math.floor(rand() * 4); if (G.demand && G.demand(m.c)) m.demand = -1;
      if (G.newSuit && m.suit === eSuit(S)) m.suit = (m.suit + 1) % 4; return m;
    }
    if (level === 3 && S.phase !== 'drawn') return eHard(S, p);
    if (S.phase === 'drawn') return dress({ ...cards[0] }); // a drawn card that fits is played
    const held = (c) => S.hand[p].filter((x) => es(x) === es(c)).length, same = (c) => S.hand[p].filter((x) => er(x) === er(c)).length;
    const score = (m) => {
      const c = m.c, special = G.wild(c) || JOKER(c) || (G.draw && G.draw(c)) || (G.again && G.again(c)) || (G.wait && G.wait(c));
      let v = held(c) * 1.2 + same(c) * (G.multi ? 1.5 : 0.4);
      if (G.wild(c)) v -= other <= 2 ? 0 : 6;            // keep a wild card for later, unless the end is near
      if (G.draw && G.draw(c)) v += other <= 3 ? 4 : -1.5; // attack when the other player is close to going out
      if (G.again && G.again(c)) v += 2.5;                  // another turn is always worth having
      if (special && S.hand[p].length === 2) v += 1;
      if (level === 3) {
        // hard: count what has gone and what the other seems to lack; leave them a suit they cannot follow
        const nextSuit = G.wild(c) ? eBestSuit(S, p, c) : es(c);
        if (S.void[1 - p].includes(nextSuit)) v += 3;
        const out = new Set([...S.pile, ...S.hand[p]]), live = range(G.cards === 54 ? 54 : 52).filter((x) => !out.has(x) && es(x) === nextSuit).length;
        v -= live * 0.15;
        if (S.draw > 0 && G.counter) v += 5; // answering a penalty beats taking it
      }
      return v + rand() * 0.01;
    };
    let best = cards[0], bv = -Infinity; for (const m of cards) { const v = score(m); if (v > bv) { bv = v; best = m; } }
    // Keep a wild card for later only if the group cannot finish the hand.
    if (S.phase === 'more' && bv < 0 && cards.length < S.hand[p].length) return M.find((m) => m.done);
    return dress({ ...best });
  }
  /** Hard: every candidate move (each suit for a wild card) played out to the end of the hand many times, the other
   *  hand and the stock guessed from the unseen cards, both sides playing as Medium; the move that wins most is chosen. */
  function eHard(S, p) {
    const G = EG[S.g], o = 1 - p, cand = [];
    for (const m of eMoves(S)) {
      if (m.c !== undefined && G.wild(m.c)) { for (let s2 = 0; s2 < 4; s2++) if (!(G.newSuit && s2 === eSuit(S))) cand.push({ c: m.c, suit: s2 }); }
      else if (m.c !== undefined && G.demand && G.demand(m.c)) { cand.push({ c: m.c, demand: -1 }); for (const k of new Set(S.hand[p].filter((x) => er(x) >= R5 && er(x) <= R10 && x !== m.c).map(er))) cand.push({ c: m.c, demand: k }); }
      else cand.push(m);
    }
    if (cand.length === 1) return cand[0];
    const seen = new Set([...S.hand[p], ...S.pile]), unseen = (S.g === 'maumau' ? range(52).filter((c) => er(c) === RA || er(c) >= R7) : range(G.cards)).filter((c) => !seen.has(c));
    const t = cand.map(() => 0);
    // a few turns ahead: how many more cards the other holds than this player, and going out decides it outright
    const value = (T) => (T.res === p ? 30 : T.res === o ? -30 : T.hand[o].length - T.hand[p].length);
    for (let k = 0; k < ECFG.K; k++) {
      const pool = shuffle(unseen.slice()), D = copy(masked(S, o)); D.hand[o] = pool.slice(0, S.hand[o].length); D.deck = pool.slice(S.hand[o].length);
      cand.forEach((m, i) => { const T = copy(D); ePlay(T, m); let n = 0; while (T.res < 0 && n++ < ECFG.H) ePlay(T, eChoose(T, T.turn, 2)); t[i] += value(T); });
    }
    return cand[t.indexOf(Math.max(...t))];
  }
  function eScore(S) { const G = EG[S.g], pts = (h) => sum(h, (c) => (G.points ? G.points(c) : JOKER(c) ? 25 : er(c) === R8 && S.g === 'crazy8' ? 50 : er(c) >= RJ ? 10 : er(c) + 1)); return [pts(S.hand[0]), pts(S.hand[1])]; }
  const eights = (game) => ({ size: EG[game].cards === 54 ? 54 : 52, suit: es, rank: er, start: (first, o) => eStart(game, first, o), moves: eMoves, play: ePlay, fits: eFits, choose: eChoose, score: eScore, spec: EG[game], top, suitNow: eSuit });
  // Prší (cs.wikipedia). The winner gets one fewer card next time, down to zero.
  const RED7 = 13 + R7;
  function prStart(first, o = {}, match = [0, 0]) {
    const S = eStart('prsi', first, o, match), c = top(S), bottom = es(S.deck[0]);
    if (er(c) === RQ) S.suit = bottom;
    if (er(c) === R7 && es(c) === bottom) S.draw = 2;
    if (er(c) === RA) { S.wait = 1; S.waiter = first; }
    return S;
  }
  function prMoves(S) {
    if (S.res >= 0) return [];
    if (S.phase !== 'return') return eMoves(S);
    return S.hand[S.turn].includes(RED7) ? [{ c: RED7 }, { pass: true }] : [{ pass: true }];
  }
  function prPlay(S, m) {
    const p = S.turn, o = 1 - p, h = S.hand[p];
    S.turns++; S.turn = o;
    if (m.pass) { S.phase = 'play'; S.res = o; return []; }
    if (m.wait) { S.wait = 0; S.waiter = -1; return []; }
    if (m.draw || m.take) { const n = S.draw || 1; S.draw = 0; return eTake(S, p, n); }
    const c = m.c, r = er(c);
    S.pile.push(h.splice(h.indexOf(c), 1)[0]);
    S.suit = r === RQ ? m.suit : -1;
    S.wait = r === RA ? 1 : 0; S.waiter = S.wait ? o : -1;
    S.draw = r === R7 ? S.draw + 2 : 0;
    if (S.phase === 'return') {
      // Červená sedma vrací is distinct from the variant where the whole chain comes back.
      S.phase = 'play'; S.draw = 0;
      if (!h.length) S.res = p;
      return eTake(S, o, 2);
    }
    if (!h.length) {
      if (S.o.red && c !== RED7 && eFits(S, RED7)) S.phase = 'return';
      else S.res = p;
    }
    return [];
  }
  function prMedium(S, p) {
    if (S.phase === 'return') return prMoves(S)[0];
    const h = S.hand[p], n = [0, 0, 0, 0];
    for (const c of h) n[es(c)]++;
    let best = -1, v = -Infinity;
    for (const c of h) if (eFits(S, c)) {
      const x = er(c) === RQ ? -1 : n[es(c)];
      if (x > v) { best = c; v = x; }
    }
    if (best < 0) return S.draw ? { take: true } : S.wait ? { wait: true } : { draw: true };
    return er(best) === RQ ? { c: best, suit: eBestSuit(S, p, best) } : { c: best };
  }
  function prChoose(S, p, level) {
    if (S.phase === 'return') return prMoves(S)[0];
    if (level === 2) return prMedium(S, p);
    const moves = prMoves(S), fallback = moves.pop();
    if (!moves.length) return fallback;
    if (level === 1) {
      if ((S.draw || S.wait) && rand() < .5) return fallback;
      const m = moves[Math.floor(rand() * moves.length)];
      if (er(m.c) === RQ) m.suit = Math.floor(rand() * 4);
      return m;
    }
    const mine = S.hand[p], o = 1 - p, count = S.hand[o].length, cards = [];
    // Uppers are interchangeable once the suit is named.
    let upper = false;
    for (const m of moves) {
      if (er(m.c) !== RQ) cards.push(m);
      else if (!upper) { upper = true; for (let suit = 0; suit < 4; suit++) cards.push({ c: m.c, suit }); }
    }
    if (cards.length === 1 || (mine.length === 1 && !S.o.red)) return cards[0];
    const seen = new Set([...mine, ...S.pile]), pool = range(52).filter(c => (er(c) === RA || er(c) >= R7) && !seen.has(c));
    const scores = cards.map(() => 0);
    for (let k = 0; k < 48; k++) {
      shuffle(pool);
      for (let i = 0; i < cards.length; i++) {
        const hand = []; hand[p] = mine.slice(); hand[o] = pool.slice(0, count);
        const T = { ...S, hand, deck: pool.slice(count), pile: S.pile.slice() };
        prPlay(T, cards[i]);
        for (let j = 0; j < 12 && T.res < 0; j++) prPlay(T, prMedium(T, T.turn));
        scores[i] += T.res === p ? 30 : T.res === o ? -30 : hand[o].length - hand[p].length;
      }
    }
    return cards[scores.indexOf(Math.max(...scores))];
  }
  const PRSI = { ...eights('prsi'), start: prStart, play: prPlay, moves: prMoves, choose: prChoose, score: S => [+(S.res === 0), +(S.res === 1)] };
  // Pis Yedili (Turkish Wikipedia). Both players open with clubs. A ten reverses the order,
  // which leaves the same opponent next at this two-seat table. Tuzla plays eights as plain cards.
  function yMoves(S) {
    if (S.res >= 0) return [];
    if (S.phase === 'tek') return [{ tek: true }, { tek: false }];
    if (S.missed && !S.turn) return [S.draw ? { take: true } : { draw: true }];
    const M = eMoves(S);
    return S.opening && M.length > 1 ? M.slice(0, -1) : M;
  }
  function yPlay(S, m) {
    const p = S.turn, o = 1 - p, h = S.hand[p], got = [];
    const take = (who, n) => got.push(...eTake(S, who, n));
    const end = (again, call) => {
      S.turns++; S.drawnCard = -1; S.phase = 'play';
      if (call && !p && !S.o.auto) { S.phase = 'tek'; S.after = again ? p : o; }
      else if (!again) S.turn = o;
      return got;
    };
    if (S.phase === 'tek') { S.missed = !m.tek; S.turn = S.after; S.phase = 'play'; return got; }
    S.ace = false; if (!p) S.missed = false;
    if (m.take) { take(p, S.draw); S.draw = 0; return end(false); }
    if (m.pass) return end(false, h.length === 1);
    if (m.draw) {
      if (S.opening) { do { take(p, 1); } while (S.deck.length && es(h.at(-1)) !== 2); return got; }
      take(p, 1);
      if (got.length && eFits(S, h.at(-1))) { S.phase = 'drawn'; S.drawnCard = h.at(-1); return got; }
      return end(false, h.length === 1);
    }
    const put = (c) => S.pile.push(h.splice(h.indexOf(c), 1)[0]), r = er(m.c);
    put(m.c); S.suit = -1;
    if (S.opening) { S.opening--; return end(false); }
    if (r === RA) {
      // All aces together, then another play even when the last ace emptied the hand.
      let n = 1;
      for (let i = h.length - 1; i >= 0; i--) if (er(h[i]) === RA) { put(h[i]); n++; }
      S.ace = true; take(o, n); if (o === 0 && got.length) S.missed = false;
      return end(true, h.length === 1);
    }
    if (!h.length) { S.res = p; S.draw = 0; return end(true); }
    if (r === RJ) S.suit = m.suit;
    if (r === R7) S.draw += 3;
    return end(r === R8 && !S.o.tuzla, h.length === 1);
  }
  // Score only once. Extra cards count too, including any more sevens and aces they bring.
  function yScore(S) {
    if (!S.points) {
      const o = 1 - S.res, h = S.hand[o], r = er(top(S));
      S.factor = r === R7 ? 3 : r === RJ ? 2 : 1;
      S.extra = 0;
      for (const c of h) if (er(c) === R7 || er(c) === RA) S.extra += eTake(S, o, er(c) === R7 ? 3 : 1).length;
      S.points = S.hand.map((cards) => S.factor * sum(cards, (c) => Math.min(er(c) + 1, 10)));
    }
    return S.points;
  }
  // Medium follows its longest suit and saves the jack. In simulations it plays both hands.
  function yMedium(S, p) {
    if (S.missed && !p) return S.draw ? { take: true } : { draw: true };
    const h = S.hand[p], n = [0, 0, 0, 0];
    for (const c of h) n[es(c)]++;
    let best = -1, v = -Infinity;
    for (const c of h) {
      if (S.phase === 'drawn' ? c !== S.drawnCard : !eFits(S, c)) continue;
      const x = er(c) === RJ ? -1 : n[es(c)];
      if (x > v) { best = c; v = x; }
    }
    if (best < 0) return S.draw ? { take: true } : { draw: true };
    return !S.opening && er(best) === RJ ? { c: best, suit: eBestSuit(S, p, best) } : { c: best };
  }
  function yChoose(S, p, level) {
    if (level === 2 && S.phase !== 'tek') return yMedium(S, p);
    const M = yMoves(S), cards = M.filter((m) => m.c !== undefined), wild = EG.pisyedili.wild;
    if (!cards.length) return M[0];
    if (level === 1) {
      if (S.draw && rand() < 0.5) return M.at(-1);
      const m = cards[Math.floor(rand() * cards.length)];
      if (!S.opening && wild(m.c)) m.suit = Math.floor(rand() * 4);
      return m;
    }
    for (const m of cards) if (!S.opening && wild(m.c)) m.suit = eBestSuit(S, p, m.c);
    return cards.length > 1 ? yHard(S, p, cards) : cards[0];
  }
  function yHard(S, p, cards) {
    const o = 1 - p, mine = S.hand[p], count = S.hand[o].length, seen = new Set([...mine, ...S.pile]);
    const pool = range(52).filter((c) => !seen.has(c)), K = 96, H = 20;
    // Keep a seven in reserve while the opponent has plenty of cards.
    const scores = cards.map((m) => !S.draw && er(m.c) === R7 && count > 3 ? -K : 0);
    const opts = { ...S.o, auto: true };
    // Same sampled deal for every candidate. Only the opponent's count is public.
    for (let k = 0; k < K; k++) {
      shuffle(pool);
      for (let i = 0; i < cards.length; i++) {
        const hand = []; hand[p] = mine.slice(); hand[o] = pool.slice(0, count);
        const T = { ...S, hand, deck: pool.slice(count), pile: S.pile.slice(), o: opts };
        yPlay(T, cards[i]);
        for (let j = 0; j < H && T.res < 0; j++) yPlay(T, yMedium(T, T.turn));
        scores[i] += T.res === p ? 30 : T.res === o ? -30 : hand[o].length - hand[p].length;
      }
    }
    return cards[scores.indexOf(Math.max(...scores))];
  }
  const YEDILI = { ...eights('pisyedili'), moves: yMoves, play: yPlay, score: yScore, choose: yChoose, suitNow: (S) => S.opening ? 2 : eSuit(S) };
  // ---------- Whot! (Nigeria), two players (pagat.com/com/whot.html, the Nigerian rules) ----------
  // 54 cards: circles and triangles 1 2 3 4 5 7 8 10 11 12 13 14, crosses and squares 1 2 3 5 7 10 11 13 14, stars 1 2 3 4 5
  // 7 8, five Whot cards (20). Six cards each; the first player opens with any card. Play the shape or the number of the top
  // card, or a Whot, which names the shape to follow. 1 Hold On and 8 Suspension: you play again (two players); 2 Pick Two
  // and 5 Pick Three: the other draws two or three, or answers with the same number and the count adds up; 14 General
  // Market: the other draws one. Drawing ("going to market") ends the turn. First out wins.
  const WH = [...[1, 2, 3, 4, 5, 7, 8, 10, 11, 12, 13, 14].map((n) => [0, n]), ...[1, 2, 3, 4, 5, 7, 8, 10, 11, 12, 13, 14].map((n) => [1, n]), ...[1, 2, 3, 5, 7, 10, 11, 13, 14].map((n) => [2, n]), ...[1, 2, 3, 5, 7, 10, 11, 13, 14].map((n) => [3, n]), ...[1, 2, 3, 4, 5, 7, 8].map((n) => [4, n]), ...Array.from({ length: 5 }, () => [5, 20])];
  const ws = (c) => WH[c][0], wn = (c) => WH[c][1], WCFG = { K: 64, H: 16 };
  function wStart(first, o = {}) {
    const S = { g: 'whot', o, hand: [[], []], deck: shuffle(range(54)), pile: [], suit: -1, draw: 0, drawBy: 0, wait: 0, waiter: -1, demand: -1, turn: first, first, phase: 'play', res: -1, turns: 0 };
    for (let i = 0; i < 6; i++) for (const p of [first, 1 - first]) S.hand[p].push(S.deck.pop());
    return S;
  }
  const wTop = (S) => S.pile[S.pile.length - 1];
  function wFits(S, c) {
    if (S.draw > 0) return wn(c) === S.drawBy;
    if (!S.pile.length || wn(c) === 20) return true;
    if (S.suit >= 0) return ws(c) === S.suit;
    return ws(c) === ws(wTop(S)) || wn(c) === wn(wTop(S));
  }
  function wMoves(S) { const out = S.hand[S.turn].filter((c) => wFits(S, c)).map((c) => ({ c })); out.push(S.draw > 0 ? { take: true } : { draw: true }); return out; }
  function wRefill(S) { if (S.deck.length || S.pile.length < 2) return; const t = S.pile.pop(); S.deck = shuffle(S.pile.splice(0)); S.pile.push(t); }
  function wTake(S, p, n) { const got = []; for (let i = 0; i < n; i++) { wRefill(S); if (!S.deck.length) break; const c = S.deck.pop(); S.hand[p].push(c); got.push([p, c]); } return got; }
  function wPlay(S, m) {
    const p = S.turn, o = 1 - p; let got = [];
    const end = (again) => { S.turns++; if (!again) S.turn = o; if (S.turns > 500 && S.res < 0) S.res = S.hand[0].length <= S.hand[1].length ? 0 : 1; };
    if (m.draw) { got = wTake(S, p, 1); end(false); return got; }
    if (m.take) { got = wTake(S, p, S.draw); S.draw = 0; S.drawBy = 0; end(false); return got; }
    const c = m.c, n = wn(c); S.hand[p].splice(S.hand[p].indexOf(c), 1); S.pile.push(c);
    if (!S.hand[p].length) { S.res = p; return []; }
    S.suit = n === 20 ? m.suit : -1;
    if (n === 2 || n === 5) { S.draw += n === 2 ? 2 : 3; S.drawBy = n; }
    if (n === 14) got = wTake(S, o, 1);
    end(n === 1 || n === 8);
    return got;
  }
  function wBest(S, p, skip) { const k = [0, 0, 0, 0, 0]; for (const c of S.hand[p]) if (c !== skip && wn(c) !== 20) k[ws(c)]++; return k.indexOf(Math.max(...k)); }
  function wMedium(S, p, M) {
    const cards = M.filter((m) => m.c !== undefined), other = S.hand[1 - p].length; if (!cards.length) return M[0];
    const held = (c) => S.hand[p].filter((x) => ws(x) === ws(c)).length;
    let best = cards[0], bv = -Infinity;
    for (const m of cards) {
      const n = wn(m.c); let v = held(m.c) * 1.2;
      if (n === 20) v -= other <= 2 ? 0 : 6; if (n === 2 || n === 5) v += other <= 3 ? 4 : 0.5; if (n === 1 || n === 8) v += 2.5; if (n === 14) v += 1.5;
      if (v > bv) { bv = v; best = m; }
    }
    return wn(best.c) === 20 ? { c: best.c, suit: wBest(S, p, best.c) } : { c: best.c };
  }
  function wChoose(S, p, level) {
    const M = wMoves(S), cards = M.filter((m) => m.c !== undefined); if (!cards.length) return M[0];
    if (level === 1) { const take = M.find((m) => m.take); if (take && rand() < 0.5) return take; const m = cards[Math.floor(rand() * cards.length)]; return wn(m.c) === 20 ? { c: m.c, suit: Math.floor(rand() * 5) } : { c: m.c }; }
    if (level === 2) return wMedium(S, p, M);
    // Hard: each candidate (each shape for a Whot) played a few turns ahead against guesses of the unseen cards
    const cand = []; for (const m of M) { if (m.c !== undefined && wn(m.c) === 20) for (let s = 0; s < 5; s++) cand.push({ c: m.c, suit: s }); else cand.push(m); }
    const o = 1 - p, seen = new Set([...S.hand[p], ...S.pile]), unseen = range(54).filter((c) => !seen.has(c)), t = cand.map(() => 0);
    const value = (T) => (T.res === p ? 30 : T.res === o ? -30 : T.hand[o].length - T.hand[p].length);
    for (let k = 0; k < WCFG.K; k++) {
      const pool = shuffle(unseen.slice()), D = copy(masked(S, o)); D.hand[o] = pool.slice(0, S.hand[o].length); D.deck = pool.slice(S.hand[o].length);
      cand.forEach((m, i) => { const T = copy(D); wPlay(T, m); let n = 0; while (T.res < 0 && n++ < WCFG.H) wPlay(T, wMedium(T, T.turn, wMoves(T))); t[i] += value(T); });
    }
    return cand[t.indexOf(Math.max(...t))];
  }
  const WHOT_GAME = { size: 54, suit: ws, rank: wn, col: (c) => c % 14, row: (c) => Math.floor(c / 14), names: Array.from({ length: 21 }, (_, i) => String(i)), symbols: ['●', '▲', '✚', '■', '★', ''], shapes: 5, start: wStart, moves: wMoves, play: wPlay, fits: wFits, choose: wChoose, score: (S) => S.hand.map((h) => sum(h, (c) => (ws(c) === 4 ? 2 * wn(c) : wn(c)))), spec: { cards: 54, wild: (c) => wn(c) === 20 }, top: wTop, suitNow: (S) => S.suit, calls: true };
  // ---------- Сантасе (bg.wikipedia.org, Pagat 66) and Schnapsen (Pagat, de.wikipedia.org) ----------
  // Consecutive ranks from low to high. A mask fits all 24 cards, one bit per card.
  function sixty(at) {
    const n = at ? 5 : 6, cards = range(4 * n), suit = (c) => Math.floor(c / n), rank = (c) => c % n;
    const points = cards.map((c) => [0,2,3,4,10,11][6 - n + rank(c)]), bit = (c) => 1 << c;
    const mask = (h) => h.reduce((m, c) => m | bit(c), 0), suits = range(4).map((s) => mask(cards.filter((c) => suit(c) === s)));
    const mate = cards.map((c) => points[c] === 3 ? c + 1 : points[c] === 4 ? c - 1 : -1);
    function start(first, o = {}, prev) {
      // The winner deals in Bulgaria. Gather the cards and cut without another shuffle.
      let d;
      if (!at && prev) {
        if (prev.result.w >= 0) first = 1 - prev.result.w; else first = prev.first;
        d = prev.deck.concat(...prev.pile, ...prev.hand, prev.trick.map((x) => x[1]));
        d.push(...d.splice(0, 1 + Math.floor(rand() * (d.length - 1))));
      } else d = shuffle(cards.slice());
      const hand = [[], []], batch = (k) => { for (const p of [first, 1-first]) for (let i = 0; i < k; i++) hand[p].push(d.pop()); };
      batch(3); if (!at) batch(3);
      const trump = d.pop(); if (at) batch(2);
      return { g: at ? 'schnapsen' : 'santase', o: { target: at ? 1 : 11, ...o }, first, lead: first, turn: first, hand, trump, deck: [trump,...d],
        trick: [], pile: [[],[]], pts: [0,0], bonus: [0,0], known: [[],[]], voids: [0,0], closed: -1, meld: 0, draw: false,
        bum: prev?.bum?.slice() || [0,0], extra: !at && o.carry && prev?.result.w === -1 ? 1 : 0 };
    }
    const open = (S) => S.closed < 0 && S.deck.length > 0;
    const beats = (a, b, t) => suit(a) === suit(b) ? b > a : suit(b) === t;
    function follow(h, a, t) {
      const same = h & suits[suit(a)], higher = same & (-2 << a);
      return higher || same || (h & suits[t]) || h;
    }
    function legal(S) {
      if (S.result || S.draw || S.meld || !S.hand[S.turn].length) return [];
      const h = S.hand[S.turn]; if (!S.trick.length || open(S)) return h;
      const m = follow(mask(h), S.trick[0][1], suit(S.trump)); return h.filter((c) => m & bit(c));
    }
    const award = (h, c, t, sharp, won) => mate[c] >= 0 && (h & bit(mate[c])) && (!sharp || (won && points[c] === 4)) ? (suit(c) === t ? 40 : 20) : 0;
    const marriage = (S, c) => !S.trick.length && !S.draw && !S.result ? award(mask(S.hand[S.turn]), c, suit(S.trump), S.o.sharp, S.pile[S.turn].length) : 0;
    function actions(S) {
      if (S.result || S.trick.length && !S.meld) return [];
      if (S.meld || !S.hand[S.turn].length) return ['call','pass'];
      const won = S.pile[S.turn].length, out = won || !at ? ['call'] : [];
      if (open(S)) {
        const enough = S.deck.length > 2;
        if (!S.o.sharp || enough) out.push('close');
        if (S.draw) out.push('draw');
        else if ((at && !S.o.sharp || won && enough) && S.hand[S.turn].includes(n * suit(S.trump))) out.push('swap');
      }
      return out;
    }
    const value = (score) => score < 0 ? 3 : score < 33 ? 2 : 1;
    const score = (S, p) => S.pile[p].length ? S.pts[p] : -1;
    function finish(S, w, why) {
      const failed = S.closed >= 0 && w !== S.closed, other = w < 0 ? 0 : score(S, 1-w);
      const v = w < 0 ? 0 : why === 'wrong' ? (S.pile[w].length ? 2 : 3) : failed ? Math.max(2, S.price)
        : at && S.closed >= 0 ? S.price : at && why === 'last' ? 1 : value(other);
      S.result = { w, why, v: v && v + S.extra };
    }
    function collect(S) {
      const [[p,a],[q,b]] = S.trick, w = beats(a,b,suit(S.trump)) ? q : p;
      S.turn = S.lead = w; S.pile[w].push(a,b); S.trick = []; S.pts[w] += points[a] + points[b] + S.bonus[w]; S.bonus[w] = 0;
      if (open(S)) { if (at) return bDraw(S); S.draw = true; }
      else if (!S.hand[w].length && (S.closed < 0 || S.closed !== w)) {
        if (!at && S.closed < 0) S.pts[w] += 10;
        finish(S, at || S.closed >= 0 ? w : S.pts[0] > S.pts[1] ? 0 : S.pts[1] > S.pts[0] ? 1 : -1, S.closed < 0 ? 'last' : 'failed');
      }
      return [];
    }
    function play(S, m) {
      const p = S.turn, q = 1-p, t = suit(S.trump);
      if (m === 'call') { const ok = S.pts[p] >= 66; finish(S, ok ? p : q, ok ? 'call' : 'wrong'); return []; }
      if (m === 'pass') { if (S.meld) { S.meld = 0; S.turn = q; } else finish(S, q, 'failed'); return []; }
      if (m === 'close') { S.closed = p; S.price = value(score(S,q)); S.draw = false; return []; }
      if (m === 'draw') { S.draw = false; return bDraw(S); }
      if (m === 'swap') {
        const c = n*t; S.hand[p][S.hand[p].indexOf(c)] = S.trump; S.known[p].push(S.trump); S.trump = S.deck[0] = c; return [];
      }
      if (S.trick.length && !open(S)) {
        // Underplaying proves there was no higher card. Discarding also rules out trumps.
        const a = S.trick[0][1];
        if (suit(m) !== suit(a)) S.voids[p] |= suits[suit(a)] | (suit(m) === t ? 0 : suits[t]);
        else if (m < a) S.voids[p] |= suits[suit(a)] & (-2 << a);
      }
      const v = marriage(S,m);
      if (v) { (S.pile[p].length ? S.pts : S.bonus)[p] += v; if (!S.known[p].includes(mate[m])) S.known[p].push(mate[m]); }
      brPlay(S,p,m);
      if (v) { S.meld = v; S.turn = p; } // opportunity to go out before the reply
      return [];
    }
    function tally(S, match) {
      const { w,v } = S.result, total = match.slice(); if (w >= 0) total[w] += v;
      const round = total.map((x) => at ? Math.max(0,7-x) : x), bum = S.bum;
      if (at && round[w] === 0) { bum[w]++; total.fill(0); }
      S.round = round;
      return { total, over: (at ? bum : total)[w] >= S.o.target };
    }

    // Minimax in one possible world, no draws. Negative scores encode an unvalidated marriage as -1 minus its value.
    // Search in the leader's perspective. Reverse the bounds only when the lead changes.
    function solver(S, closer) {
      const t = suit(S.trump), price = S.closed >= 0 ? S.price : value(score(S,1-S.turn)), sharp = S.o.sharp;
      const win = (p,b) => closer < 0 ? value(b) : p !== closer ? Math.max(2,price) : at ? price : value(b);
      function search(p,h,k,a,b,led,lo,hi,force) {
        let options = force || (led < 0 ? h : follow(h,led,t)), best = -5;
        while (options) {
          const c = 31 - Math.clz32(options), rest = h ^ bit(c); options ^= bit(c);
          let v;
          if (led < 0) {
            const bonus = award(h,c,t,sharp,a >= 0), next = a < 0 ? a-bonus : a+bonus;
            v = next >= 66 ? win(p,b) : -search(1-p,k,rest,b,next,c,-hi,-lo);
          } else {
            const take = beats(led,c,t), w = take ? p : 1-p, x = take ? a : b, y = take ? b : a;
            const pts = (x < 0 ? -1-x : x) + points[c] + points[led];
            if (!rest && closer < 0) v = at ? 1 : pts+10 === y ? 0 : pts+10 > y ? value(y) : -value(pts+10);
            else if (!rest && (w !== closer || pts < 66)) v = (w === closer ? -1 : 1) * Math.max(2,price);
            else if (pts >= 66) v = win(w,y);
            else v = take ? search(w,rest,k,pts,y,-1,lo,hi) : search(w,k,rest,pts,y,-1,-hi,-lo);
            if (!take) v = -v;
          }
          best = Math.max(best,v); lo = Math.max(lo,v); if (lo >= hi) break;
        }
        return best;
      }
      return (h,k,c) => {
        const p = S.turn, x = (i) => score(S,i)-S.bonus[i], a = x(p), b = x(1-p);
        return search(p,h,k,a,b,S.trick.length ? S.trick[0][1] : -1,-4,4,bit(c));
      };
    }
    const cfg = { samples: 24, protect: true }; // compare 8 and 24 samples with test-duel.mjs --66
    function quick(S, moves, keep) {
      const t = suit(S.trump), a = S.trick[0]?.[1], h = mask(S.hand[S.turn]);
      let best, high = -Infinity;
      for (const c of moves) {
        const pair = mate[c] >= 0 && (h & bit(mate[c])), tr = suit(c) === t;
        let v = -points[c] - (tr ? 10 : 0);
        if (a === undefined) v += marriage(S,c);
        else {
          if (beats(a,c,t)) v = points[c] + points[a] - (tr ? 9 : 0);
          if (keep && pair) v -= tr ? 40 : 20;
        }
        if (v > high) { high = v; best = c; }
      }
      return best;
    }
    function roll(S, other, deck, c) {
      const p = S.turn, hand = []; hand[p] = S.hand[p].slice(); hand[1-p] = other.slice();
      const T = { ...S, hand, deck: deck.slice(), pile: S.pile.map((x) => x.slice()), trick: S.trick.slice(), known: [[],[]],
        pts: S.pts.slice(), bonus: S.bonus.slice(), voids: [0,0] };
      play(T,c);
      while (!T.result) {
        if (T.trick.length === 2) collect(T);
        else if ((!T.trick.length || T.meld) && T.pts[T.turn] >= 66) play(T,'call');
        else if (T.meld) play(T,'pass');
        else if (T.draw) play(T,'draw');
        else if (!T.trick.length && actions(T).includes('swap')) play(T,'swap');
        else play(T,quick(T,legal(T),cfg.protect));
      }
      return T.result.w === p ? T.result.v : -T.result.v;
    }
    function choose(S,p,level) {
      const act = actions(S), moves = legal(S), q = 1-p;
      if (act.includes('call') && S.pts[p] >= 66) return 'call';
      if (act.includes('pass')) return 'pass';
      if (act.includes('swap')) return 'swap';
      if (level < 3) {
        if (S.draw) return 'draw';
        if (level === 1) return moves[Math.floor(rand()*moves.length)];
        return quick(S,moves,false);
      }
      const close = act.includes('close'), choices = S.draw ? S.hand[p] : moves;
      if (!close && choices.length === 1) return choices[0];
      const h = mask(S.hand[p]), known = S.known[q], seen = h | mask(known) | mask(S.pile[0]) | mask(S.pile[1]) |
        (S.trick.length ? bit(S.trick[0][1]) : 0) | (S.deck.length ? bit(S.trump) : 0);
      const pool = cards.filter((c) => !(bit(c) & (seen | S.voids[q]))), need = S.hand[q].length-known.length;
      const strict = !open(S), solve = solver(S,close ? p : S.closed);
      const sums = choices.map(() => 0), shut = sums.slice();
      // After closing, cards under the talon are still unknowable. Search to the last trick for each
      // possible opposing hand, sampling hands only when there are too many for a phone.
      let worlds = 1;
      for (let i = 1; i <= need; i++) worlds = worlds*(pool.length-i+1)/i;
      if (strict && worlds <= 64) {
        function visit(i,left,k) {
          if (!left) { for (let j = 0; j < choices.length; j++) sums[j] += solve(h,k,choices[j]); return; }
          for (; i <= pool.length-left; i++) visit(i+1,left-1,k | bit(pool[i]));
        }
        visit(0,need,mask(known));
      } else for (let i = 0; i < cfg.samples; i++) {
        const u = shuffle(pool), other = known.concat(u.slice(0,need)), k = mask(other);
        const deck = [S.trump,...u.slice(need)];
        if (S.draw) {
          const T = { ...S, hand: [[],[]], deck: deck.slice() }; T.hand[p] = S.hand[p].slice(); T.hand[q] = other.slice(); play(T,'draw');
          sums[0] += roll(T,T.hand[q],T.deck,quick(T,T.hand[p],true));
        }
        choices.forEach((c,j) => {
          if (close) shut[j] += solve(h,k,c);
          if (!S.draw) sums[j] += strict ? solve(h,k,c) : roll(S,other,deck,c);
        });
      }
      const best = Math.max(...sums);
      if (close && Math.max(...shut) > (S.draw ? sums[0] : best)) return 'close';
      if (S.draw) return 'draw';
      const tied = choices.filter((c,i) => sums[i] === best);
      return tied.length > 1 ? quick(S,tied,true) : tied[0];
    }
    return { size: cards.length, suit, rank, col: (c) => [8,10,11,12,9,0][6-n+rank(c)], pic: (c) => points[c] >= 2 && points[c] <= 4,
      names: (at ? ['B','D','K','10','A'] : ['9','J','Q','K','10','A']), points, start, legal, actions, marriage, play, collect, choose, tally, cfg };
  }

  // Sedma, Zsírozás and Șeptică. Seats numbered clockwise, partners share a pile.
  // Pagat (Sedma, Zsírozás), Czech and Hungarian Wikipedia. Romanian house rules in sedma.json.
  function sedma() {
    const cards = range(32), rank = c => c % 8, fat = c => rank(c) === 3 || rank(c) === 7;
    const points = a => sum(a,c => fat(c) ? 10 : 0), cfg = { samples: 32, save: true };
    const next = (S,p) => (p + (S.o.country === 'hu' ? S.n-1 : 1)) % S.n;
    const equal = a => a.length === 4 && a.every(c => rank(c) === rank(a[0]));
    function burn(S,p) {
      if (S.o.country === 'cs' && equal(S.hand[p])) { S.burn = 4; S.winner = p; S.over = true; }
    }
    function start(first,o = {},prev) {
      const n = o.players || 2;
      if (prev) {
        const w = score(prev).win;
        if (o.country === 'sk') first = (o.exact ? w === first%2 : points(prev.pile[first%2]) >= 60) ? next(prev,first) : first;
        else if (o.country === 'cs') first = (first + (w === first%2 ? 2 : 1)) % n;
        else first = next(prev,first);
      }
      const S = {g:'sedma',n,o,first,turn:first,lead:first,winner:first,deck:shuffle(cards.slice()),hand:range(n).map(()=>[]),
        trick:[],pile:[[],[]],take:false,over:false,swap:!!prev && n === 4 && o.country === 'cs'};
      for (let i=0; i<2; i++) for (let j=0,p=first; j<n; j++,p=next(S,p)) S.hand[p].push(S.deck.pop(),S.deck.pop());
      for (let j=0,p=first; j<n && !S.over; j++,p=next(S,p)) burn(S,p);
      return S;
    }
    const beats = (S,c) => !rank(c) || rank(c) === rank(S.trick[0][1]);
    function moves(S) {
      if (S.take || S.over) return [];
      if (S.swap) return ['keep','swap'];
      const a = S.trick, h = S.hand[S.turn], n = a.length;
      if (n && S.turn === S.lead) return [...h.filter(c => beats(S,c)),'stop'];
      if (S.o.country === 'cs' && n%S.n >= 2 && rank(a[n-1][1]) === rank(a[n-2][1])) {
        const forced = h.filter(c => rank(c) === rank(a[n-1][1]));
        if (forced.length) return forced;
      }
      return h;
    }
    function play(S,c) {
      const p = S.turn, a = S.trick, h = S.hand[p];
      if (S.swap) {
        const q = (p+2)%4;
        if (c === 'swap') [S.hand[p],S.hand[q]] = [S.hand[q],h];
        S.swap = false; return;
      }
      if (c === 'stop') { S.take = true; return; }
      h.splice(h.indexOf(c),1); a.push([p,c]);
      // In Slovak 60:20 the final seven cannot save a side with no tricks.
      if (beats(S,c) && !(S.o.exact && !rank(c) && !S.deck.length && !h.length && !(a.length%S.n) && !S.pile[p%2].length)) S.winner = p;
      S.turn = next(S,p);
      if (S.turn !== S.lead) return;
      if (S.o.country === 'cs' && a.length === 4 && equal(a.map(x=>x[1]))) { S.burn = 1; S.over = true; return; }
      const closed = S.o.country === 'cs' ? !a.slice(1-S.n).some(x => beats(S,x[1])) :
        S.o.country !== 'sk' && S.winner%2 === S.lead%2;
      S.take = closed || !S.hand[S.lead].some(x => beats(S,x));
    }
    function collect(S) {
      const w = S.winner, out = [];
      for (const [,c] of S.trick) S.pile[w%2].push(c);
      S.lead = S.turn = w; S.take = false; S.trick = [];
      const count = Math.min(4-S.hand[w].length,S.deck.length/S.n);
      for (let i=0,p=w; i<count*S.n; i++) {
        const c = S.deck.pop(); S.hand[p].push(c); out.push(c); burn(S,p);
        if (S.over) break;
        if (S.o.country !== 'hu' || (i+1)%count === 0) p = next(S,p);
      }
      if (!S.hand[w].length) S.over = true;
      return out;
    }
    function score(S) {
      const last = S.winner%2, pts = S.pile.map(points);
      if (S.burn) return {pts,win:last,value:S.burn};
      if (S.o.country === 'cs') pts[last] += 10;
      let win = pts[0] === pts[1] ? S.o.country === 'hu' ? last : -1 : +(pts[1]>pts[0]);
      const all = S.pile.some(a => a.length === 32);
      if (S.o.exact && !all && pts[win] !== 60) win = -1;
      return {pts,win,value:win < 0 ? 0 : all ? S.o.exact ? 2 : 3 : !pts[1-win] ? 2 : 1};
    }
    // Medium takes a trick when possible. In rollouts save lone sevens for points
    // and lead from pairs, so a second copy can defend the first.
    function quick(S,list,smart) {
      const h = S.hand[S.turn], a = S.trick, held = S.winner%2 === S.turn%2;
      const rich = smart && (a.some(x => fat(x[1])) || (!S.deck.length && h.length === 1));
      let best, top = -Infinity;
      for (const c of list) {
        const pair = smart && h.some(x => c !== x && rank(c) === rank(x));
        const v = c === 'stop' ? 0 : !a.length ? !rank(c) ? -6 : (pair ? 4 : 0) - (fat(c) ? 2 : 0) :
          held ? fat(c) ? 5 : !rank(c) ? -3 : 0 :
          beats(S,c) ? !rank(c) && smart && !rich ? -2 : fat(c) ? 6 : rank(c) ? 5 : 4 : fat(c) ? -4 : 0;
        const t = v + rand();
        if (t > top) { top = t; best = c; }
      }
      return best;
    }
    function choose(S,p,level) {
      const list = moves(S);
      if (list.length === 1) return list[0];
      if (level === 1) return list[Math.floor(rand()*list.length)];
      if (S.swap) return S.hand[p].some(c => !rank(c) || fat(c)) ? 'keep' : 'swap';
      if (level === 2) return quick(S,list,false);
      const seen = new Set([...S.hand[p],...S.pile[0],...S.pile[1],...S.trick.map(x=>x[1])]);
      const pool = cards.filter(c => !seen.has(c)), sums = list.map(()=>0);
      // Compare all plays on the same samples. Neither the stock nor anyone else's
      // cards are read, including the partner's. Suits are interchangeable.
      for (let i=0; i<cfg.samples; i++) {
        shuffle(pool);
        let k = 0;
        const hands = S.hand.map((h,q) => q === p ? h : pool.slice(k,k+=h.length));
        list.forEach((c,j) => {
          const T = {...S,hand:hands.map(h=>h.slice()),deck:pool.slice(k),pile:S.pile.map(a=>a.slice()),trick:S.trick.slice()};
          play(T,c);
          while (!T.over) {
            if (T.take) collect(T);
            else play(T,quick(T,moves(T),cfg.save));
          }
          const r = score(T);
          sums[j] += (r.win < 0 ? 0 : r.win === p%2 ? 1 : -1)*r.value + (r.pts[p%2]-r.pts[1-p%2])/100;
        });
      }
      return list[sums.indexOf(Math.max(...sums))];
    }
    return {size:32, suit:c=>c>>3, rank, col:c=>(rank(c)+6)%13, pic:c=>rank(c)>=4 && rank(c)<7,
      names:['7','8','9','10','J','Q','K','A'], start, moves, play, collect, score, choose, points, cfg};
  }

  const fishing = (game) => ({ size: 52, suit: su, rank: rk, worth: (c) => FW[game][c], start: (first, o) => fStart(game, first, o), takes: (c, table, o, S) => fTakes(S, c), moves: fMoves, play: fPlay, deal: fDeal, empty: sEmpty, sweepUp: fSweepUp, score: fScore, choose: fChoose, unseen: fUnseen });

  return {
    suit, kk, VAL, PTS, STR, PRIM, SETTE, setRandom: (f) => { rand = f; },
    sedma: sedma(), santase: sixty(false), schnapsen: sixty(true),
    pisti: fishing('pisti'), xeri: fishing('xeri'), fishCfg: FCFG,
    prsi: PRSI, pisyedili: YEDILI, eightsCfg: ECFG, whot: WHOT_GAME, crazy8: eights('crazy8'), maumau: eights('maumau'), makao: eights('makao'), pesten: eights('pesten'), agonia: eights('agonia'), macao: eights('macao'),
    // Durak: 36 cards on the French picture (column 0 the ace, 5 the six); play(S, m), the player to act is S.turn
    durak: { size: 36, suit: dsu, rank: dk, col: (c) => (dk(c) === 8 ? 0 : dk(c) + 5), pic: (c) => dk(c) >= 5 && dk(c) <= 7, names: ['6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'], start: dStart, moves: dMoves, play: dPlay, beats: dBeats, choose: dChoose },
    tressette: { start: tStart, legal: tLegal, play: tPlay, winner: tWinner, collect: tCollect, draw: tDraw, over: tOver, thirds: tThirds, score: tScore, accusi: tAccusi, choose: tChoose },
    tute: tute(),
    brisca: { start: brStart, offer: brOffer, change: brChange, play: brPlay, beats: bBeats, winner: bWinner, collect: bCollect, draw: bDraw, over: bOver, points: bPts, score: brScore, choose: bChoose },
    escoba: { start: esStart, takes: (c, t) => sTakes(c, t, { fifteen: true }), moves: sMoves, play: sPlay, deal: sDeal, empty: sEmpty, sweepUp: sSweepUp, score: esScore, choose: sChoose },
    briscola: { start: bStart, play: bPlay, beats: bBeats, winner: bWinner, collect: bCollect, draw: bDraw, over: bOver, points: bPts, table: bTab, choose: bChoose },
    chkobba: { start: cStart, open: cOpen, openChoose: cOpenChoose, takes: sTakes, moves: sMoves, play: sPlay, deal: sDeal, empty: sEmpty, sweepUp: sSweepUp, score: cScore, choose: sChoose },
    scopa: { start: sStart, takes: sTakes, moves: sMoves, play: sPlay, deal: sDeal, empty: sEmpty, sweepUp: sSweepUp, score: sScore, prim, napola, choose: sChoose, aceSweep },
  };
})();
if (typeof module === 'object') module.exports = Duel;
// The rules keep their card ids and plain text suit signs, including in saved deals.
// Choose pictures and translate the signs only when displaying them.
function deckView(cfg) {
  const localStorage = Soli.store;
  const decks = cfg.decks?.length ? cfg.decks : [{cols:13,ratio:1.454}], key = 'solicards-deck-' + document.documentElement.lang;
  let pack = decks.find(d => d.id === localStorage.getItem(key)) || decks[0];
  const board = document.getElementById('board'), end = document.getElementById('end');
  const style = document.getElementById('sty'), root = document.documentElement;
  const symbols = ['♠︎','♥︎','♣︎','♦︎'];
  const suit = s => (pack.suitNames || pack.suits || symbols)[s];
  const escape = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
  function text(s) {
    const plain = escape(s ?? '');
    if (!pack.signs) return plain;
    return plain.replace(/[♠♥♣♦]\uFE0E?/g, sign => {
      const i = '♠♥♣♦'.indexOf(sign[0]);
      const name = escape(suit(i));
      const description = plain.includes(name) ? 'aria-hidden="true"' : `role="img" aria-label="${name}"`;
      return `<span class="suit-sign" ${description} style="--s:${i}"></span>`;
    });
  }
  function label(r,s) {
    const rank = pack.ranks[r], name = pack.suits[s];
    if (pack.order === 'sr') return [name, pack.lower === false ? rank : rank.toLocaleLowerCase(root.lang)].join(pack.join ?? ' ');
    return [rank, pack.of, name].filter(Boolean).join(' ');
  }
  function face(element, rank, sign) {
    const mark = text(sign);
    element.querySelector('b').textContent = rank;
    element.querySelector('u').innerHTML = mark;
    element.querySelector('em').innerHTML = element.classList.contains('pic') ? escape(rank) : mark;
  }
  function choose(d) {
    pack = d;
    try { localStorage.setItem(key,d.id); } catch { /* private window */ }
  }
  function dress() {
    root.style.setProperty('--back', `url(${pack.back || '/img/back.svg'})`);
    for (const e of [board,end,style]) {
      e.style.setProperty('--ratio',pack.ratio);
      e.style.setProperty('--cols',pack.cols);
      if (pack.signs) e.style.setProperty('--signs', `url(/img/${pack.signs}.svg)`);
      else e.style.removeProperty('--signs');
    }
    style.classList.toggle('indexed',!!pack.small);
    if (pack.small) {
      style.style.setProperty('--classic', `url(${pack.src})`);
      style.style.setProperty('--large', `url(${pack.small})`);
    }
    for (const b of style.querySelectorAll('[data-deck]')) b.setAttribute('aria-pressed', b.dataset.deck === pack.id);
    // The German instructions use different nouns and articles for the two packs.
    for (const e of document.querySelectorAll('[data-deck-copy]')) {
      e.dataset.original ??= e.textContent;
      e.textContent = cfg.deckCopy?.[pack.signs]?.[e.dataset.deckCopy] || e.dataset.original;
    }
  }
  function source(cw) {
    const small = pack.small && (cw < 84 || innerWidth <= 900 || root.dataset.cards === 'big');
    if (pack.letters && innerWidth <= 900) return pack.src.replace('.webp','-s.webp');
    return small ? pack.small : pack.src;
  }
  function layout(cw, jumbo) {
    const src = source(cw);
    for (const e of [board,end]) {
      if (src && (!pack.letters || pack !== decks[0])) e.style.setProperty('--deck', `url(${src})`);
      else e.style.removeProperty('--deck');
    }
    board.classList.toggle('jumbo', !pack.small && jumbo);
  }
  function palette(change) {
    if (decks.length < 2 || !decks.some(d => d.signs)) return;
    const row = document.createElement('div');
    row.className = 'deck-choices';
    for (const d of decks) {
      const button = document.createElement('button');
      button.type = 'button'; button.dataset.deck = d.id;
      button.setAttribute('aria-pressed',pack === d);
      button.innerHTML = `<i class="mini" style="--deck:url(${d.src || '/img/cards.webp'});--cols:${d.cols};--ratio:${d.ratio};--r:0;--s:1"></i>${escape(d.name)}`;
      button.onclick = ev => { ev.stopPropagation(); choose(d); change(d); };
      row.append(button);
    }
    style.prepend(row);
  }
  return { get pack() { return pack; }, decks, symbols, suit, text, label, face, choose, dress, source, layout, palette };
}
// SoliCards: Briscola and Scopa against the computer. The rules and the computer player live in duel-rules.js (the build
// joins the two files); this part lays out the table, moves the cards and takes taps. The words come from the page (cfg.t).
(() => {
  const localStorage = Soli.store;
  const cfg = JSON.parse(document.getElementById('cfg').textContent), G = cfg.game, T = cfg.t, $ = (id) => document.getElementById(id);
  const R = Duel[G], SD = G === 'sedma', PY = G === 'pisyedili', PR = G === 'prsi', wide = PY || PR, AT = G === 'schnapsen', SIX = AT || G === 'santase', PILE = G === 'pisti' || G === 'xeri', DK = G === 'durak', CK = G === 'chkobba', ES = G === 'escoba', BR = G === 'brisca', TU = G === 'tute', BS = TU || SIX || BR || G === 'briscola', SC = G === 'scopa' || CK || ES, SH = !!R.spec, TR = !PILE && !DK && !SC && !SH, TS = G === 'tressette', MATCH = G !== 'briscola', N = R.size || 40;
  const suit = R.suit || Duel.suit, kk = R.rank || Duel.kk, BIG = N >= 52, board = $('board'), quiet = matchMedia('(prefers-reduced-motion: reduce)').matches, KEY = `solicards-${G}` + (SD ? `-${T.country}` : '');
  const JOK = SH && N === 54 && !R.symbols, ROW = (c) => (R.row ? R.row(c) : suit(c)); // jokers (Pesten, Macao); a card's row in its picture
  const localizedScopa = G === 'scopa' && ['de', 'en'].includes(document.documentElement.lang);
  const view = deckView(cfg), SUIT = R.symbols || view.symbols, NAME = R.names || (BIG ? ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'] : ['A', '2', '3', '4', '5', '6', '7', 'J', 'Q', 'K']);
  // a card's name for screen readers, in the page's language: "Asso di denari", "Άσος καρό", "Karo as" (Turkish names the suit first)
  const label = (c) => {
    if (JOK && c >= 52) return T.joker || 'Joker';
    const r = pack?.ranks; if (!r || (r.length !== 13 && r.length !== NAME.length)) return NAME[kk(c)] + SUIT[suit(c)];
    return view.label(r.length === 13 ? col(c) : kk(c), suit(c)) + (ES && kk(c) >= 7 ? ' = ' + (kk(c) + 1) : '');
  };
  let S = null, level = Number(localStorage.getItem(`${KEY}-opt`)) || 2, wins = [0, 0], match = [0, 0], busy = true, gen = 0, geo = {}, art = false;
  let pending = new Set(), float = null, lift = -1, last = new Map(), told = false, swapSeen = -1;
  const look = { table: 'green', back: 'red', cards: 'classic' }; try { Object.assign(look, JSON.parse(localStorage.getItem('solicards-look') || '{}')); } catch { /* private window */ }
  // Each country's game is played with its own cards: the page lists the decks of its language (cfg.decks,
  // the first is the default) and the regional rules a player can switch on (cfg.options, used from the next game on). An
  // Italian deck is one picture of 10 columns (ace to 7, fante, cavallo, re) by 4 rows (spade, coppe, bastoni, denari); the
  // French deck is the solitaire picture of 13 columns.
  const DECKS = view.decks, signed = DECKS.some(d => d.signs);
  let pack = view.pack;
  const germanDurak = DK && document.documentElement.lang === 'de';
  const OPTS = cfg.options || [], RKEY = `${KEY}-rules`, rules = Object.fromEntries(OPTS.map((o) => [o.id, o.def]));
  if (PY) delete rules.auto; // until explicitly set, Tek follows the level
  try { Object.assign(rules, JSON.parse(localStorage.getItem(RKEY) || '{}')); } catch { /* private window */ }
  const ruleSet = () => ({ ...(PY ? { auto: level === 1 } : {}), ...rules, ...(SD ? {country:T.country} : {}), jackHigh: !!rules.jackHigh && pack.cols === 13 });
  const col = (c) => (R.col ? R.col(c) : BIG ? kk(c) : pack.cols === 10 ? kk(c) : [0, 1, 2, 3, 4, 5, 6, 10, 11, 12][kk(c)]);
  /** A small picture of a card in the chosen deck, for the capture choice and the score table. */
  const mini = (c) => `<i class="mini${suit(c) % 2 ? ' red' : ''}" role="img" aria-label="${label(c)}" style="--r:${col(c)};--s:${ROW(c)}"><b>${pack.cols === 10 ? '' : NAME[kk(c)] + SUIT[suit(c)]}</b></i>`;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const STOP = {}, wait = (ms) => new Promise((ok) => setTimeout(ok, Computer.delay(quiet ? Math.min(ms, 140) : ms)));
  /** Waits, then stops the running sequence if a new game started meanwhile. */
  async function hold(ms) { const g = gen; await wait(ms); if (g !== gen) throw STOP; }
  async function think(ms) { await hold(ms); Computer.begin(); }
  async function run(f) { try { await f(); } catch (x) { if (x !== STOP) throw x; } }
  /** The score that wins the match. In Xeri, when both players pass it in the same hand, the game goes on to 100 more (pagat). */
  const goal = () => { let t = S?.o?.target || (TS ? 21 : PILE ? 151 : 11); if (G === 'xeri') while (Math.min(...match) >= t) t += 100; return t; };
  const won = () => Math.max(...match) >= goal() && match[0] !== match[1];
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ S, wins, match })); } catch { /* private window */ } };

  // ---------- the table ----------
  const els = Array.from({ length: N }, (_, c) => {
    if (JOK && c >= 52) { const e = document.createElement('div'); e.className = `card joker${c === 53 ? ' red' : ''}`; e.dataset.c = c; e.innerHTML = '<i class="face"></i><i class="back"></i>'; return e; }
    const e = document.createElement('div'), pic = R.pic ? R.pic(c) : kk(c) > (BIG ? 9 : 6);
    e.className = `card${suit(c) % 2 ? ' red' : ''}${pic ? ' pic' : ''}`; e.dataset.c = c;
    e.innerHTML = `<i class="face" style="--s:${ROW(c)}"><b></b><u></u><em></em></i><i class="back"></i>`;
    if (ES && pic) { const v = document.createElement('small'); v.textContent = pack.ranks[kk(c)] + ' = ' + (kk(c) + 1); e.firstChild.append(v); }
    return e;
  });
  /** Puts the chosen deck on the cards (and on the fan of the winning screen). */
  function dress() {
    if (!SIX && !germanDurak && pack.letters) { NAME.splice(-3, 3, ...pack.letters.slice(0, 3)); NAME[0] = pack.letters[3] || 'A'; }
    // German Durak can switch packs. Its last four ranks are jack through ace.
    const ranks = germanDurak ? [...NAME.slice(0, -4), ...pack.letters.slice(0, 3), pack.letters[3] || 'A'] : NAME;
    const it = pack.cols === 10; board.classList.toggle('italian', it);
    view.dress();
    document.documentElement.toggleAttribute('data-fixedback', !!pack.fixedBack); // a back printed in its own colours (the Atlas deck)
    // Italian cards carry no corner numbers; a small number (1 to 10, ace to re) lets a fanned hand be read, as on numbered decks.
    els.forEach((e, c) => {
      if (JOK && c >= 52) return e.setAttribute('aria-label', T.joker || 'Joker');
      // Mau-Mau uses 52 ids. The empty columns in the German sheet have no card.
      if (SH && signed) e.hidden = PR ? kk(c) > 0 && kk(c) < 6 : !!pack.indices && !pack.indices[col(c)];
      e.firstChild.style.setProperty('--r', col(c));
      e.setAttribute('aria-label', label(c));
      const rank = it ? kk(c) + ((ES || BR || TU) && kk(c) >= 7 ? 3 : 1) : pack.indices?.[col(c)] ?? ranks[kk(c)];
      view.face(e, rank, SUIT[suit(c)]);
    });
  }
  const add = (tag, cls, text = '') => { const e = document.createElement(tag); e.className = cls; e.textContent = text; board.append(e); return e; };
  const deckSlot = add('div', 'slot'), pileSlot = [add('div', 'slot'), add('div', 'slot')];
  // The first layout reads the board width before it sizes the cards.
  if (pack.src && !pack.letters && !pack.small) board.style.setProperty('--deck', `url(${pack.src})`);
  els.forEach((e) => board.append(e));
  const players = CardReview.seats(cfg,2,render,true);
  const tags = [add('span', 'tag', T.you), add('span', 'tag', T.cpu)], left = add('span', 'tag count'), say = add('p', 'say');
  const trumpTag = BS || DK || SH ? add('span', 'tag trump') : null; // trumps all game long; shedding games: the suit, penalty or demand in force
  // Durak: no captured piles. The heap of beaten cards lies top right; your Take / Done button sits bottom right.
  const act = DK || SH ? add('button', 'act') : null;
  const exchange = BR ? add('button', 'act', T.change) : null;
  if (BR) {
    exchange.type = 'button'; exchange.hidden = true;
    exchange.onclick = () => { if (!busy && !S.done && S.turn === 0 && R.change(S, 0)) { render(); save(); } };
  }
  if (DK) { pileSlot[0].style.display = 'none'; tags[0].style.display = 'none'; tags[1].textContent = T.outPile; act.type = 'button'; act.hidden = true; act.onclick = () => doAct(); }
  if (SH) { for (const e of [...pileSlot, ...tags]) e.style.display = 'none'; act.type = 'button'; act.hidden = true; act.onclick = () => doAct(); deckSlot.onclick = () => drawCard(); }
  const countTag = wide ? add('span', 'tag') : null;
  if (PY) { pileSlot[0].style.display = ''; $('p1').parentNode.after(Object.assign(document.createElement('span'), { id: 'dealNo' })); }
  say.setAttribute('aria-live', 'polite');

  // ---------- Tute ----------
  const sung = TU && add('span','sung');
  if (TU) sung.setAttribute('aria-live','polite');
  const song = s => s===9 ? T.kings : s===8 ? T.horses : s===suit(S.trump) ? T.forty : T.twenty+view.suit(s);
  function tuteTip() {
    const a=S.trick[0]?.[1], t=suit(S.trump);
    if (a===undefined) return told ? T.leadTip : T.tap;
    if (S.deck.length && suit(a)!==t) return T.turn;
    const c=R.legal(S)[0];
    if (suit(c)!==suit(a)) return suit(c)===t ? T.cut : T.turn;
    if (!S.deck.length && R.beats(a,c,t)) return T.mount;
    return suit(a)===t ? T.drag : T.follow;
  }
  async function tuteCante() {
    const s=R.cante(S), p=S.turn;
    if (s<0) return;
    if (!p && await ask(T.songs,[T.sing+song(s),T.skip])) return;
    R.sing(S); S.declaration=[p,s];
    render(); await hold(1350);
  }
  const declaration = () => S.declaration ? who(S.declaration[0])+' · '+song(S.declaration[1]) : S.message || '';
  function endTute() {
    const r=R.score(S);
    if (!S.done) {
      match=match.map((v,p)=>v+r.total[p]); S.done=true;
      if (won()) wins[r.total[0]?0:1]++;
      busy=false; save(); render();
    }
    const over=won(), rows=S.tute ? [] : [[T.cards,r.cards],[T.songs,r.songs],[T.last,r.last],[T.points,r.pts]];
    rows.push([T.games,r.total]); if (goal()>1) rows.push([T.game,match]);
    const html=(S.tute ? '<p>'+esc(declaration())+'</p>' : '')+
      '<table><thead><tr><th></th><th>'+esc(T.you)+'</th><th>'+esc(T.cpu)+'</th></tr></thead><tbody>'+
      rows.map(([name,v])=>'<tr'+(name===T.points || name===T.games?' class="sum"':'')+'><th>'+esc(name)+'</th><td>'+v[0]+'</td><td>'+v[1]+'</td></tr>').join('')+'</tbody></table>';
    finish(over ? r.total[0] ? T.won : T.lost : T.handEnd,over && !!r.total[0],html,over ? T.again : T.next,()=>newGame(over));
  }

  // ---------- Sedma ----------
  let choosing = false;
  const seats = SD && range(4).map(() => add('span','tag seat')), status = SD && add('div','holder');
  const decisions = SD && add('div','decisions'), goOn = SD && document.createElement('button'), stop = SD && document.createElement('button');
  if (SD) {
    status.setAttribute('aria-live','polite'); decisions.append(goOn,stop);
    goOn.onclick = () => {
      if (S.swap) return sedmaMove('swap');
      const cards = R.moves(S).filter(Number.isInteger);
      if (cards.length === 1) return sedmaMove(cards[0]);
      choosing = true; render(); els[cards[0]].focus();
    };
    stop.onclick = () => sedmaMove(S.swap ? 'keep' : 'stop');
  }
  const sedmaStart = () => R.start(T.country==='hu' ? Math.floor(Math.random()*rules.players) : 0,ruleSet());
  const who = p => players.names[p];
  const side = p => S.n === 4 ? p ? T.them : T.us : who(p);
  function sedmaLayout(W,room,g) {
    const ratio = pack.ratio, cw = Math.floor(Math.min(114,(W-4*g)/4,Math.max(58,(room-145)/3/ratio)));
    const ch = cw*ratio, yMid = ch+69, yLow = yMid+ch+66;
    geo = {W,cw,ch,yMid,yLow,g,deck:[5,yMid]};
    board.style.setProperty('--cw',cw+'px'); board.style.setProperty('--ch',ch+'px'); board.style.height = yLow+ch+6+'px';
    view.layout(cw,cw<84 || !art || look.cards === 'big');
    deckSlot.style.transform = 'translate(5px,'+yMid+'px)';
    left.style.left = 5+cw/2+'px'; left.style.top = yMid+ch-14+'px';
    status.style.top = yMid-35+'px'; decisions.style.top = yLow-55+'px';
    for (const e of [...tags,...pileSlot]) e.hidden = true;
  }
  function sedmaCards(set) {
    const {W,cw,ch,yMid,yLow,g} = geo, n = S.trick.length;
    const fan = (h,x,y,space,own) => {
      const step = Math.min(cw+g,(space-cw)/Math.max(1,h.length-1));
      h.forEach((c,i) => { if (!pending.has(c)) set(c,x-cw/2+step*(i-(h.length-1)/2),y,own,300+i); });
    };
    fan(S.hand[0],W/2,yLow,W,true);
    seats.forEach((e,p) => {
      e.hidden = !p || p>=S.n; if (e.hidden) return;
      const x = S.n===2 ? W/2 : W*(2*p-1)/6;
      fan(S.hand[p],x,2,S.n===2 ? W*.84 : W/3-12,false);
      e.textContent = who(p); e.style.left = x+'px'; e.style.top = ch+15+'px';
      e.classList.toggle('on',S.turn===p && !S.take);
    });
    S.pile.forEach((a,p) => a.forEach((c,i) => set(c,W/2-cw/2,p?0:yLow,false,i,0,true)));
    // Keep at least the rank exposed. Long tricks wrap in play order.
    const area = W-cw-28, rows = n>8 && area < cw*10 ? 2 : 1, per = Math.ceil(n/rows);
    const scale = Math.min(rows===2 ? .66 : 1,area/(cw*(1+.62*Math.max(0,per-1))));
    const width = cw*scale, step = Math.min(width+g,(area-width)/Math.max(1,per-1));
    let best = -1;
    S.trick.forEach(([p,c],i) => {
      if (p===S.winner && (!kk(c) || kk(c)===kk(S.trick[0][1]))) best = c;
      const x = cw+20+(area-cw-step*(per-1))/2+i%per*step;
      set(c,x,yMid+(rows===1?0:(i<per?-1:1)*ch*(1-scale)/2),true,400+i);
      els[c].style.setProperty('--played',scale);
    });
    els.forEach((e,c)=>{ if (!S.trick.some(x=>x[1]===c)) e.style.removeProperty('--played'); e.classList.toggle('holding',c===best); });
  }
  function sedmaStats(ready) {
    const decision = ready && (S.swap || S.trick.length && S.lead===0 && !choosing);
    decisions.hidden = !ready;
    goOn.textContent = S.swap ? T.swap : T.more;
    stop.textContent = S.swap ? T.keepHand : S.winner%2 ? T.stop : T.takeNow;
    status.textContent = S.trick.length ? T.holds+' · '+who(S.winner) : S.swap && ready ? T.swapTip : ready ? T.turn : who(S.turn);
    if (!decision) {
      decisions.textContent = ready ? choosing ? T.pick : T.tap : '';
    } else if (!goOn.isConnected) { decisions.textContent = ''; decisions.append(goOn,stop); }
    for (const p of [0,1]) $('p'+p).parentNode.firstChild.textContent = side(p)+' ';
  }
  function sedmaMove(c) {
    if (busy || S.turn || !R.moves(S).includes(c)) return render();
    busy = true; choosing = false; R.play(S,c); Soli.played(); save(); render(); run(next);
  }
  async function sedmaNext() {
    for (;;) {
      if (S.over) {
        const r = R.score(S), gain = [0,0];
        if (r.win>=0) { gain[r.win]=r.value; if (!S.done) match[r.win]+=r.value; }
        const over = won(); if (!S.done && over) wins[r.win]++;
        S.done = true; save(); render();
        const row = (title,a) => '<tr class="sum"><th>'+esc(title)+'</th><td>'+a.join('</td><td>')+'</td></tr>';
        const title = over ? r.win ? T.lost : T.won : r.win<0 ? T.noScore : T.handEnd;
        const html = '<table><thead><tr><th></th><th>'+esc(side(0))+'</th><th>'+esc(side(1))+'</th></tr></thead><tbody>'+
          (S.burn ? '' : row(T.cards,S.pile.map(R.points)))+
          (S.o.country==='cs' && !S.burn ? row(T.last,S.winner%2?[0,10]:[10,0]) : '')+
          (S.o.country==='hu' && r.pts[0]===40 ? row(T.last,S.winner%2?['','✓']:['✓','']) : '')+
          row(S.burn ? T.burn : T.points,gain)+row(T.game,match)+'</tbody></table>';
        finish(title,over && !r.win,html,over?T.again:T.next,()=>newGame(over)); return;
      }
      if (S.take) {
        await hold(1150);
        S.closing = S.trick.slice(); const drawn = R.collect(S);
        if (drawn.length) await dealFrom(drawn); else { render(); await hold(300); }
        continue;
      }
      if (!S.turn) { busy=false; save(); render(); return; }
      await think(700);
      R.play(S,R.choose(S,S.turn,level)); render();
    }
  }

  // ---------- Сантасе and Schnapsen ----------
  const buttons = {};
  if (SIX) {
    board.classList.add('sixty');
    for (const id of ['close','swap','draw','call','pass']) {
      const b = buttons[id] = add('button','act '+id,T[id]); b.hidden = true; b.type = 'button';
      b.onclick = () => { if (!busy && !S.done && !S.turn && R.actions(S).includes(id)) sixtyMove(id); };
    }
  }
  function sixtyStats(ready) {
    const moves = ready ? R.actions(S) : [], closed = S.closed >= 0;
    for (const id in buttons) buttons[id].hidden = !moves.includes(id);
    buttons.pass.textContent = S.meld ? T.pass : T.give;
    tags[0].textContent = T.you + ((rules.show ?? level < 3) && !S.o.sharp ? ' · '+S.pts[0] : '');
    if (closed) left.textContent = T.closed;
    left.style.left = Math.max(geo.cw/2,left.offsetWidth/2+2)+'px';
    if (AT) {
      $('p0').textContent = S.round?.[0] ?? 7-match[0]; $('p1').textContent = S.round?.[1] ?? 7-match[1];
      $('goal').parentElement.firstChild.textContent = T.bummerl+' ';
      $('goal').textContent = S.bum.join(' : ');
    }
    tell(S.done ? '' : S.note || (ready ? S.draw ? T.takeTip : S.meld ? T.meldTip : !S.hand[0].length ? T.lastTip : !told ? T.tap : T.turn : ''));
  }
  function sixtyMove(m) {
    busy = true; told = true; S.note = '';
    run(async () => { await sixtyStep(m); await next(); });
  }
  async function sixtyStep(m) {
    const cpu = S.turn, drawn = R.play(S,m);
    const msg = m === 'close' ? T.closed : m === 'swap' ? T.changed : m === 'call' ? T.called : S.meld ? S.meld+' '+SUIT[suit(m)] : '';
    if (msg && !cpu && m === 'close') S.note = T.turn;
    else if (msg) S.note = (S.note || (cpu ? T.cpu : T.you))+' · '+msg;
    render(); save();
    if (drawn.length) await dealFrom(drawn.map((x) => x[1]));
    else if (msg) await hold(m === 'call' ? 1700 : 680);
  }
  async function sixtyNext() {
    while (!S.result) {
      if (S.trick.length === 2) {
        await hold(900); S.closing = S.trick.slice(); const drawn = R.collect(S); save();
        if (drawn.length) { pending = new Set(drawn.map((x) => x[1])); render(); await hold(360); await dealFrom([...pending]); }
        else { render(); await hold(360); }
      } else if (S.turn) {
        busy = true; render(); await think(600); await sixtyStep(R.choose(S,1,level));
      } else { busy = false; save(); render(); return; }
    }
    const {w,v,why} = S.result;
    if (!S.done) {
      const result = R.tally(S,match);
      match = result.total; S.over = result.over; S.done = true; if (S.over) wins[w]++;
    }
    const over = S.over;
    busy = false; save(); render();
    const rows = [[T.eyes,S.pts],[T.gamePoints,[w === 0 ? v : 0,w === 1 ? v : 0]],[T.game,S.round]];
    if (AT && S.o.target > 1) rows.push([T.bummerl,S.bum]);
    const line = why === 'wrong' ? T.wrong : S.closed >= 0 && w !== S.closed ? T.failed : why === 'last' ? T.last : S.note;
    const html = '<p>'+view.text(line)+'</p><table><thead><tr><th></th><th>'+esc(T.you)+'</th><th>'+esc(T.cpu)+'</th></tr></thead><tbody>'+
      rows.map(([name,r],i) => '<tr'+(i ? ' class="sum"' : '')+'><th>'+esc(name)+'</th><td>'+r[0]+'</td><td>'+r[1]+'</td></tr>').join('')+'</tbody></table>';
    finish(over ? (w ? T.lost : T.won) : w < 0 ? T.draw : T.handEnd, over && !w, html, over ? T.again : T.next, () => newGame(over));
  }

  const prRows = (width, cw) => Math.max(1, Math.ceil((S?.hand[0].length || 0) / (1 + Math.floor((width - cw) / 36))));
  function layout() {
    const W = board.clientWidth, g = Math.max(6, Math.min(14, W * 0.012)), top = board.getBoundingClientRect().top + scrollY;
    const promptGap = germanDurak ? 28 : 0; // keep the prompt clear of the second card in each pair
    const flat = Soli.sideways(), room = Math.max(flat ? 270 : 380, Soli.height() - top - (flat ? 34 : 58) - promptGap - (wide ? 86 : 0)), B = BS || PILE || DK || SH, many = TU || SIX || TS || DK || SH || G === 'xeri'; // ten or six cards in hand (Durak: often more)
    if (SD) return sedmaLayout(W,room,g);
    const split = TU && W<600;
    const fit = (cw) => { const ch = cw * (pack.ratio || 1.454), gy = TU ? 64 : SIX ? 58 : Math.max(12, ch * 0.13), mid = SC && Math.floor((W + g) / (cw + g)) < 7 ? 2 : 1; return { ch, gy, mid, h: (split ? ch+g : 0) + ch * (2 + mid) + gy * 2 + (mid - 1) * g + (TR ? ch * 0.12 : DK ? ch * 0.22 : 0) }; };
    // Briscola: the pack and its turned-up briscola lie in the middle, left of the trick. Scopa: the pack sits top left and
    // the middle is all table.
    let cw = Math.min(122, (W - 3 * g) / 4.25, B ? (W - 2 * g) / 3.8 : TS ? (W - 2 * g) / 3.3 : (W - 2 * g) / 4.05);
    if (split) cw=Math.min(cw,(W-4*g)/5.24);
    while (cw > (flat ? 48 : 58) && fit(cw).h + (PR ? 48 * (prRows(W-g, cw)-1) : 0) > room) cw -= 2;
    const { ch, gy, mid } = fit(cw), pileX = W - cw * 1.24, yMid = ch + gy, yLow = promptGap + (wide ? 86 : 0) + yMid + mid * ch + (mid - 1) * g + gy + (TR ? ch * 0.12 : DK ? ch * 0.22 : 0);
    const handW = 3 * cw + 2 * g; let myC = many ? (pileX - g) / 2 : W / 2; if (myC + handW / 2 > pileX - g) myC = Math.max(handW / 2, pileX - g - handW / 2);
    const deck = TR || PILE || SH ? [0, yMid] : [0, 0], free = pileX - g - (DK ? cw * 1.76 + g * 2 : cw * 1.1 + g), step = TR || PILE || DK || SH ? cw + g : Math.max(cw * 0.3, Math.min(cw + g, (free - cw) / 2));
    const trick = Math.max(W / 2, cw * (B ? 1.76 : 1.1) + g + cw + g / 2), midH = mid * ch + (mid - 1) * g;
    const pileC = wide ? W * 0.47 : Math.max(W / 2, cw * 1.76 + g + cw * 0.72); // Pişti, Xeri: the middle pile, clear of the pack and its bottom card
    geo = { W, g, cw, ch, gy, yMid, yLow, pileX, mid, step, split, oppC: TR || PILE || SH ? myC : DK ? cw * 1.76 + g * 2 + free / 2 : cw * 1.1 + g + free / 2, free, myC, deck, trick, midH, pileC };
    board.style.setProperty('--cw', `${cw}px`); board.style.setProperty('--ch', `${ch}px`); board.style.height = `${yLow + ch + 6 + (split ? ch+g : 0)}px`;
    view.layout(cw, pack.cols !== 10 && (cw < 84 || !art || look.cards === 'big'));
    const at = (e, x, y) => { e.style.transform = `translate(${x}px,${y}px)`; }, pin = (e, x, y) => { e.style.left = `${x}px`; e.style.top = `${y}px`; };
    at(deckSlot, ...deck); at(pileSlot[1], pileX, 0); at(pileSlot[0], pileX, yLow);
    pin(tags[1], pileX + cw / 2, ch - 13); pin(tags[0], pileX + cw / 2, yLow + ch - 13); pin(left, deck[0] + cw / 2, deck[1] + ch - 13);
    geo.trumpX = SH ? pileC : deck[0] + cw * (DK ? 0.5 : 0.88);
    if (trumpTag) pin(trumpTag, SH ? pileC : geo.trumpX, SH ? yMid - 4 : deck[1] + (DK ? 16 : -2)); // above the pack (Durak: on it), clear of the trick
    if (TU) {
      pin(trumpTag,cw*.88,yMid-22);
      pin(tags[1],Math.min(W-45,pileX+cw/2),ch-13);
      sung.style.top=(yMid-22)+'px';
      board.style.setProperty('--cante',(yLow-32)+'px');
    }
    if (SIX) {
      pin(trumpTag, cw * .86, yMid - 18);
      pin(tags[1], Math.min(W-tags[1].offsetWidth/2-2,pileX+cw/2), ch-14);
      pin(buttons.close, 48, yLow-30); pin(buttons.swap, 146, yLow-30);
      pin(buttons.draw, 146, yLow-30); pin(buttons.call, W-54, yLow-30); pin(buttons.pass, W-164, yLow-30);
    }
    if (wide) {
      if (PR) geo.handSize = S?.hand[0].length;
      const x = Math.min(W - 58, pileC + Math.max(cw * (PR ? 2 : 1.75), 141));
      geo.myC = W / 2; geo.oppC = (W - (PR ? 110 : 100)) / 2; geo.pileX = W; geo.deck = [Math.max(4, pileC - cw * 2.12), yMid];
      at(deckSlot, ...geo.deck); at(pileSlot[0], pileC - cw / 2, yMid);
      pin(left, geo.deck[0] + cw / 2, yMid + ch - 13);
      pin(trumpTag, x, yMid + ch / 2 - 26); pin(act, x, yMid + ch / 2 + 25);
      pin(countTag, W - 46, ch / 2);
      return;
    }
    if (BR) pin(exchange, pileX + cw / 2, yLow + ch * 0.42);
    if (act) pin(act, pileX + cw / 2, yLow + ch * 0.42);
  }

  /** Where every card lies now, from the game state. Cards still being dealt wait on top of the pack. */
  function render() {
    if (SD) players.resize(S.n);
    if (!DK) tags.forEach((tag,p)=>tag.textContent=who(p));
    if (PR && geo.handSize !== S.hand[0].length) layout();
    const { cw, ch, g, W, yMid, yLow, pileX, mid, step, oppC, myC, deck: [dx, dy], trick } = geo, put = new Map();
    const set = (c, x, y, up, z, rot = 0, deep = false) => put.set(c, { x, y, up, z, rot, deep }), legal = new Set(SD ? R.moves(S) : SIX || TU ? R.legal(S) : TS ? R.legal(S, 0) : (DK || SH) && S.turn === 0 ? R.moves(S).filter((m) => m.c !== undefined).map((m) => m.c) : []);
    S.deck.forEach((c, i) => { if (((BS || DK) && c === S.trump && (!SIX || S.closed < 0)) || (G === 'pisti' && i === 0)) set(c, dx + cw * 0.527, dy, true, 1, 1); else { const d = Math.min(i, 8) * 0.35; set(c, dx - d, dy - d, !!S.o?.open && i === S.deck.length - 1, 2 + i, 0, S.deck.length - i > 6); } });
    [...pending].forEach((c, i) => set(c, dx - 3.2, dy - 3.2, false, 120 + i));
    if (!SD) for (const p of [0, 1]) {
      // your own hand is shown sorted by suit and value
      const order = (c) => (DK && suit(c) === S.ts ? 4 : suit(c)) * 20 + kk(c), h = p ? S.hand[p] : [...S.hand[0]].sort((a, b) => order(a) - order(b)), room = wide && p ? W - 110 : p && DK ? geo.free : pileX - g, sp = Math.min(p ? step : cw + g, h.length > 1 ? (room - cw) / (h.length - 1) : cw), x0 = Math.max(0, (p ? oppC : myC) - (cw + sp * (h.length - 1)) / 2), y = p ? 0 : yLow;
      if (germanDurak && !p) {
        board.classList.toggle('overlap', sp < cw && h.length > 1);
        board.style.setProperty('--corner', Math.max(14, Math.min(26, sp * 0.75)) + 'px');
      }
      if (PR && p) countTag.style.left = Math.min(W-52, Math.max(W/2 + cw*2.7, x0 + sp*(h.length-1) + cw + 60)) + 'px';
      if (!p && (wide || SH && pack.signs)) {
        // Keep the rank and sign exposed even after several draw penalties.
        const width = wide ? room : Math.min(room,W-130), corner = PY ? 24 : cw*.37;
        const rows = PR ? prRows(width, cw) : Math.max(1, Math.ceil(h.length / (1 + Math.floor((width - cw) / corner)))), per = Math.ceil(h.length / rows);
        const gap = Math.min(cw + g, (width - cw) / Math.max(1, per - 1)), stepY = PR ? 48 : PY ? 58 : cw*.73;
        board.style.height = (yLow + ch + 6 + stepY * (rows - 1)) + 'px';
        if (PR) board.classList.toggle('packed', gap < cw*.92 || rows > 1);
        if (PY) {
          board.style.setProperty('--corner', Math.min(24, gap * 0.77) + 'px');
          board.classList.toggle('tight', gap < cw * 0.36 || rows > 1);
        }
        h.forEach((c, i) => {
          const row = Math.floor(i / per), n = Math.min(per, h.length - row * per);
          if (!pending.has(c)) set(c, ((wide ? W : width) - cw - (n - 1) * gap) / 2 + i % per * gap, y + row * stepY, true, 300 + i);
        });
        continue;
      }
      if (geo.split && !p) {
        const per=h.length>4?Math.ceil(h.length/2):h.length;
        h.forEach((c,i)=>{
          const row=Math.floor(i/per), n=Math.min(per,h.length-row*per);
          if (!pending.has(c)) set(c,myC-(n*(cw+g)-g)/2+i%per*(cw+g),y+row*(ch+g),true,300+i);
        });
      } else h.forEach((c, i) => { if (!pending.has(c)) set(c, x0 + i * sp, y - (c === lift ? ch * (ES || localizedScopa ? 0.07 : 0.16) : 0), !p || S.done || !!S.o?.open || (TS && S.seen[1].includes(c)) || (TU && S.known[1].includes(c)), 300 + i); });
      const py = p ? 0 : yLow, sw = S.sweeps?.[p] || [];
      sw.forEach((c, j) => set(c, pileX, py + (j - (sw.length - 1) / 2) * 7, true, 5 + j, 1));
      ((!SH && S.pile?.[p]) || []).filter((c) => !sw.includes(c)).forEach((c, i, a) => { const d = Math.min(i, 12) * 0.3; set(c, pileX - d, py - d, false, 20 + i, 0, a.length - i > 4); });
    }
    if (SD) sedmaCards(set);
    else if (TR) ((!S.trick.length && (S.done || S.result || R.over?.(S))) ? S.closing || [] : S.trick).forEach(([p, c], i) => set(c, p ? trick - cw - g / 2 : trick + g / 2, yMid + (p ? 0 : ch * 0.12), true, 400 + i));
    else if (DK) { // the bout: each attack card with its beating card on top, a little lower; the beaten cards top right
      const bout = S.bout || S.table, n = bout.length, x0 = g, room = W - 2 * g, w = cw * 1.25, sp = n > 1 ? Math.min(w + g, (room - w) / (n - 1)) : 0, left = x0 + Math.max(0, (room - w - sp * Math.max(0, n - 1)) / 2);
      bout.forEach(([a, d], i) => { set(a, left + i * sp, yMid, true, 200 + i * 2); if (d >= 0) set(d, left + i * sp + cw * 0.25, yMid + ch * 0.2, true, 201 + i * 2); });
      S.out.forEach((c, i) => { if (put.has(c)) return; const d = Math.min(i, 12) * 0.3; set(c, pileX - d, -d, false, 20 + i, 0, S.out.length - i > 4); });
    }
    else if (PILE || SH) { // one pile in the middle: the last cards fan a little so its size shows; Pişti's first three lie face down
      const t = SH ? S.pile : S.table, n = t.length, y = yMid + (mid * ch + (mid - 1) * g - ch) / 2;
      const stack = wide && S.draw / (PR ? 2 : 3), spread = PR ? Math.min(.61, .96 / Math.max(1, stack-1)) : .27;
      t.forEach((c, i) => {
        if (pending.has(c)) return;
        const f = Math.max(0, i - (n - (stack || (wide ? Math.min(n, 4) : 4))));
        const offset = stack ? (f - (stack - 1) / 2) * spread : f * (wide ? 0.06 : 0.14) - Math.min(3, n - 1) * (wide ? 0.03 : 0.07);
        set(c, geo.pileC - cw / 2 + offset * cw, y + f * 2, i >= (S.down || 0), 200 + i);
      });
    } else {
      const n = S.table.length, per = Math.max(1, Math.floor((W + g) / (cw + g))), rows = n > per && mid > 1 ? 2 : 1, h = mid * ch + (mid - 1) * g;
      const first = rows === 2 ? Math.ceil(n / 2) : n;
      S.table.forEach((c, i) => {
        const r = i < first ? 0 : 1, k = r ? i - first : i, m = r ? n - first : first, sp = Math.min(cw + g, (W - cw) / Math.max(1, m - 1));
        const y = yMid + (h - (rows * ch + (rows - 1) * g)) / 2 + r * (ch + g);
        if (!pending.has(c)) set(c, W / 2 - (cw + sp * (m - 1)) / 2 + k * sp, y, true, 200 + i);
      });
    }
    if (CK && S.open >= 0) set(S.open, S.first ? dx + cw * 0.55 : W / 2 - cw / 2, S.first ? dy + ch * 0.12 : yMid + (geo.midH - ch) / 2, !S.first, 460);
    // When the hands turn up in the count, keep the deciding play above them.
    const final = S.done && !SD && (DK ? S.bout : SH ? [S.pile.at(-1)] : S.capture ||
      (S.trick?.length ? S.trick : S.closing || []).map(x=>x[1]));
    board.classList.toggle('lastPlay',!!final?.length);
    if (final?.length) {
      const y = trumpTag ? 42 : 10, width = cw*(DK ? 1.25 : 1);
      const gap = Math.min(width+g*1.5,(W-width)/Math.max(1,final.length-1));
      const left = (W-width-gap*(final.length-1))/2;
      board.style.height = (y+ch*(DK ? 1.2 : 1)+10)+'px';
      put.clear();
      final.forEach((card,i)=>{
        const x = left+i*gap;
        if (DK) {
          const [attack,defence] = card;
          set(attack,x,y,true,400+i*2);
          if (defence>=0) set(defence,x+cw*.25,y+ch*.2,true,401+i*2);
        } else set(card,x,y,true,400+i);
      });
    }
    if (float) {
      const at = put.get(float.over);
      // A Scopa capture can land in the last column or just above the player's hand.
      const x = at.x + cw * 0.24, y = at.y + ch * 0.16;
      if (G === 'scopa') set(float.c, Math.min(x, W - cw), Math.min(y, yLow - ch - 6), true, 450);
      else set(float.c, x, y, true, 450);
    }
    for (let c = 0; c < N; c++) {
      const v = put.get(c), e = els[c];
      e.hidden = !!final?.length && !v;
      e.classList.toggle('closing',!!final?.length && (G === 'scopa' ? c === S.capture?.[0] :
        G === 'briscola' && S.closing?.some(([p,id])=>p === S.lead && id === c)));
      if (!v) continue;
      e.style.transform = `translate(${v.x}px,${v.y}px)${v.rot ? ' rotate(90deg)' : ''}${SD ? ' scale(var(--played,1))' : ''}`; e.style.zIndex = v.z;
      e.classList.toggle('up', v.up); e.classList.toggle('deep', v.deep);
      if (PR) e.classList.toggle('stacked', S.draw >= 6 && kk(c) === 6 && S.pile.includes(c) && c !== R.top(S));
      e.setAttribute('aria-hidden', String(!v.up));
      const mine = !S.done && S.hand[0].includes(c) && !pending.has(c) && c !== float?.c; e.classList.toggle('mine', mine);
      e.classList.toggle('no', mine && (TU || SD || SIX || TS || DK || SH) && !busy && S.turn === 0 && !legal.has(c));
      if (SIX) {
        const pair = mine && !busy && !S.turn && R.marriage(S,c);
        if (pair) e.dataset.pair = pair; else delete e.dataset.pair;
        e.setAttribute('aria-label', label(c)+(pair ? ' · '+pair : ''));
      }
      if (mine) { e.tabIndex = 0; e.setAttribute('role', 'button'); } else { e.removeAttribute('tabindex'); e.removeAttribute('role'); }
    }
    if (act && DK) { const m = !busy && S.turn === 0 && S.res === null ? R.moves(S).find((x) => x.c === undefined) : null; act.hidden = !m; if (m) act.textContent = m.take ? T.take : S.phase === 'throw' ? T.pass : T.beaten; }
    if (act && SH) { const m = !busy && S.turn === 0 && S.res < 0 ? R.moves(S).find((x) => x.c === undefined) : null; act.hidden = !m; if (m) act.textContent = m.take ? (T.take.includes('{}') ? T.take.replace('{}', S.draw) : `${T.take} ${S.draw}`) : m.wait ? T.wait : m.done ? T.done : m.pass ? T.pass : T.drawCard; }
    if (PR && box) box.style.top = (yLow - 48) + 'px';
    last = put; stats();
  }
  function stats() {
    const ready = !busy && S.turn === 0 && !S.done; board.dataset.turn = ready ? 'me' : '';
    if (BR) {
      const offer = ready ? R.offer(S, 0) : -1;
      exchange.hidden = offer < 0;
      if (offer >= 0) { exchange.textContent = T.change + ' ' + (kk(offer) + 1); exchange.setAttribute('aria-label', T.change + ' ' + label(offer) + ' por ' + label(S.trump)); }
    }
    tags[0].classList.toggle('on', ready); tags[1].classList.toggle('on', S.turn === 1 && !S.done && busy);
    left.textContent = S.deck.length; left.hidden = !S.deck.length;
    if (PY) {
      pileSlot[0].hidden = !!S.pile.length;
      const s = R.suitNow(S);
      trumpTag.textContent = SUIT[s] + ' ' + pack.suits[s] + (S.draw ? ' +' + S.draw : '');
      countTag.textContent = S.hand[1].length + ' ' + T.cardsLeft;
      $('dealNo').textContent = T.deal + ' ' + S.deal + '/' + S.o.deals;
    }
    else if (PR) {
      const s = R.suitNow(S);
      trumpTag.innerHTML = suitOption(s) + (S.draw && S.phase !== 'return' ? ' +' + S.draw : '');
      countTag.textContent = T.cpu + ' · ' + S.hand[1].length;
    }
    else if (trumpTag && SH) { const st = [S.draw ? `+${S.draw}` : '', S.wait && S.waiter >= 0 ? `${T.wait} ${S.wait}` : '', S.demand >= 0 ? `${T.demand}: ${NAME[S.demand]}` : '', S.suit >= 0 ? `${T.suitNow}: ${SUIT[S.suit]}` : ''].filter(Boolean).join(' · '); trumpTag.innerHTML = view.text(st); trumpTag.hidden = !st; }
    else if (trumpTag) {
      const s = suit(S.trump);
      trumpTag.innerHTML = view.text(T.trump + ': ' + view.suit(s) + (pack.signs ? ' ' + SUIT[s] : ''));
      trumpTag.style.left = `${Math.max(trumpTag.offsetWidth / 2 + 4, geo.trumpX)}px`; } // never cut off at the edge
    if ($('goal')) $('goal').textContent = goal();
    if (!$('p0')) { /* Durak: only wins and losses */ } else if (!MATCH) { $('p0').textContent = R.points(S.pile[0], S.o); $('p1').textContent = R.points(S.pile[1], S.o); }
    else { $('p0').textContent = match[0]; $('p1').textContent = match[1]; }
    if (TU) sung.textContent=declaration();
    if (SD) sedmaStats(ready);
    if (SIX) sixtyStats(ready);
    $('w0').textContent = wins[0]; $('w1').textContent = wins[1];
  }
  function flash(list) { list.filter(Boolean).forEach((e) => { e.classList.remove('hint'); void e.offsetWidth; e.classList.add('hint'); setTimeout(() => e.classList.remove('hint'), 1300); }); }
  const glow = (cards, on) => cards.forEach((c) => els[c].classList.toggle('sel', on));
  /** A word in the middle of the table: "Your turn", or a big "Scopa!". */
  function tell(text, big = false) {
    const { W, cw, ch, g, yMid, yLow, midH, myC, trick } = geo, B = TR;
    const full = B ? S?.trick.length : SH ? S?.pile.length : S?.table.length, low = !big && !!text && !!full;
    let x = B ? trick : W / 2, y = yMid + (B ? ch * 0.56 : midH / 2), max = B ? 2 * Math.min(trick - cw * (BS ? 1.76 : 1.1) - g, W - trick) - 8 : W * 0.92;
    if (low) { // cards in the middle: the tip goes left of the hand (right of the pile) when there is room, else under them
      const n = S.hand[0].length, sp = Math.min(cw + g, n > 1 ? (geo.pileX - g - cw) / (n - 1) : cw), room = myC - (cw + sp * (n - 1)) / 2 - 24, right = W - 4 - (geo.pileC + cw * 0.71 + 14);
      if ((PILE || SH) && right >= 150) { x = W - 4 - right / 2; y = yMid + ch / 2; max = right; }
      else if (!PILE && !SH && room >= 200) { x = room / 2 + 12; y = yLow + ch / 2; max = room; } else { x = W / 2; y = yMid + midH - 18; max = W * 0.92; }
    }
    if (DK && low) { x = W / 2; y = yLow - 3; max = W * 0.92; } // Durak: just above your hand, growing upwards (class up)
    if (big) { x = W / 2; y = yMid + midH / 2; max = W * 0.92; }
    if (TU) { x=W/2; y=yLow-32; max=W; }
    if (SIX) { x = W/2; y = ch+16; max = W; }
    if (wide) { x = W / 2; y = yLow - 48; max = W - 8; }
    Object.assign(say.style, { left: `${x}px`, top: `${y}px`, maxWidth: `${max}px` });
    say.dataset.message = text || ''; say.innerHTML = view.text(text); say.classList.toggle('big', big); say.classList.toggle('low', low); say.classList.toggle('up', DK && low && !big);
    if (big) { say.style.animation = 'none'; void say.offsetWidth; say.style.animation = ''; }
  }

  // ---------- one game ----------
  /** Cards fly from the pack: the hands one by one, then the briscola or the four table cards. */
  async function dealFrom(list) {
    pending = new Set(list); render(); await hold(quiet ? 0 : 420);
    for (const c of list) { pending.delete(c); render(); await hold(list.length > 8 ? 55 : 110); }
    await hold(260);
  }
  function startCards() {
    if (SD) return S.hand.flat();
    if (SIX) {
      const batch = (i,j) => [S.first,1-S.first].flatMap((p) => S.hand[p].slice(i,j));
      return [...batch(0,3),...(AT ? [S.trump] : []),...batch(3),...(AT ? [] : [S.trump])];
    }
    if (PR) return [...range(R.spec.hand).flatMap(i => [S.first, 1-S.first].map(p => S.hand[p][i]).filter(c => c !== undefined)), ...S.pile];
    const out = []; for (let i = 0; i < S.hand[0].length; i++) for (const p of [S.first, 1 - S.first]) out.push(S.hand[p][i]); return G === 'pisti' ? [...S.table, ...out] : [...out, ...(BS || DK ? [S.trump] : TS ? [] : SH ? S.pile : S.table)]; }
  function announceSweep(p, count = 1) {
    tags.forEach((tag, i) => tag.classList.toggle('on', i === p));
    tell((p ? T.cpu : T.you) + ' · ' + (count === 2 ? T.double : T.scopa), true);
  }
  async function openingDeal() {
    // Show an opening escoba before the four cards move to the dealer.
    const d = 1 - S.first, count = ES && S.scope[d];
    if (count) { S.table = S.pile[d].splice(0); S.sweeps[d] = []; }
    await dealFrom(startCards());
    if (count) {
      await hold(800); S.sweeps[d] = S.table.slice(0, count); S.pile[d] = S.table.splice(0); render();
      announceSweep(d, count); await hold(1400); tell('');
    }
    await next();
  }
  function newGame(fresh = true) {
    Computer.reset();
    EndShow.reset(); gen++; busy = true; lift = -1; float = null; closePick(); if (ES) els.forEach((e) => e.classList.remove('sel')); $('end').hidden = true; tell('');
    if (MATCH && fresh) match = [0, 0];
    const deal = PY && !fresh ? S.deal + 1 : 1;
    if (SD) { choosing=false; S=fresh ? sedmaStart() : R.start(S.first,S.o,S); }
    else S = R.start(DK ? (S ? (S.res >= 0 ? 1 - S.res : S.first) : -1) : S ? 1 - S.first : 0, (TU || ES || BR || SIX || PY || PR) && !fresh ? S.o : ruleSet(), PR ? match : SIX && !fresh ? S : undefined); if (PY) S.deal = deal; save(); swapSeen = -1;
    board.classList.remove('lastPlay'); layout();
    run(openingDeal);
  }
  async function cpuChange() {
    if (!R.change(S, 1)) return;
    render(); tell(T.swapCpu); await hold(1100); tell('');
  }
  /** Plays on until it is the player's turn or the game ends: tricks are taken, cards drawn, the computer plays. */
  async function next() {
    if (SD) return sedmaNext();
    if (SIX) return sixtyNext();
    for (;;) {
      if (CK && S.open >= 0) { await opening(); continue; }
      if (SH) {
        if (S.res >= 0) return endShed();
        if (PR && S.phase === 'return' && R.moves(S).length === 1) { R.play(S,{pass:true}); continue; }
        if (PY && S.phase === 'tek') {
          busy = true;
          const tek = await ask(T.last, [T.tek, T.continue]) === 0;
          R.play(S, { tek }); save(); continue;
        }
        if (S.turn === 1) { busy = true; tell(''); render(); await think(S.phase === 'play' ? 720 : 420); await shStep(R.choose(S, 1, level)); continue; }
        if (PY) {
          busy = false; render();
          tell(S.opening ? (R.moves(S)[0].draw ? T.clubs : T.tap) : S.missed ? T.forgot : S.phase === 'drawn' ? T.drawnTip : S.draw ? (R.moves(S).length > 1 ? T.mustAnswer : T.sevens) : S.ace ? T.ace : T.turn);
          return;
        }
        if (PR) { busy = false; render(); tell(prTip()); return; }
        busy = false; render(); tell(!told ? T.tap : S.phase === 'drawn' ? T.drawnTip : S.phase === 'more' ? T.moreTip : S.draw ? `${T.mustAnswer} +${S.draw}` : ''); return;
      }
      if (DK) {
        if (S.swapped >= 0 && S.swapped !== swapSeen) { swapSeen = S.swapped; render(); tell(S.swapped ? T.swapCpu : T.swapMe); await hold(1500); }
        if (S.res !== null) return endDurak();
        const M = R.moves(S);
        if (S.turn === 1) { busy = true; tell(''); render(); await think(S.table.length ? 640 : 780); await step(R.choose(S, 1, level)); continue; }
        // nothing to add (or nothing that beats): Done or Take by itself
        if (M.length === 1 && M[0].c === undefined) { busy = true; render(); if (M[0].take) tell(T.noBeat); await hold(M[0].take ? 1300 : 650); tell(''); await step(M[0]); continue; }
        busy = false; render(); tell(!told ? T.tap : S.phase === 'defend' ? T.defend : S.phase === 'throw' ? T.throwMore : S.table.length ? T.addMore : T.turn); return;
      }
      if (TR) {
        if (S.trick.length === 2) {
          busy = true; render(); await hold(850); S.closing = S.trick.slice(); R.collect(S); render(); if (!S.deck.length) save(); await hold(400);
          if (TU && S.deck.length) { await tuteCante(); if (S.tute) return endTute(); }
          if (BR && S.deck.length === 2) {
            // Last chance after winning the first trick, even if the player already played a card.
            await cpuChange();
            while (R.offer(S, 0) >= 0 && await ask(T.lastChance, [T.change, T.pass]) === 0) {
              R.change(S, 0); render(); await hold(450); await cpuChange();
            }
          }
          const drawn = R.draw(S); if (drawn.length) { save(); await dealFrom(drawn.map((x) => x[1])); }
          continue;
        }
        if (R.over(S)) return TU ? endTute() : TS ? endHand() : endGame();
        if (S.turn === 1) { busy = true; tell(''); render(); await think(S.trick.length ? 620 : 760); if (BR) { await cpuChange(); save(); } R.play(S, 1, R.choose(S, 1, level)); render(); save(); await hold(360); continue; }
      } else {
        if (R.empty(S)) {
          if (S.deck.length) { busy = true; const d = R.deal(S); await dealFrom(d.map((x) => x[1])); save(); continue; }
          if (S.table.length) { busy = true; render(); await hold(600); R.sweepUp(S); render(); save(); await hold(650); }
          return endHand();
        }
        if (S.turn === 1) { busy = true; tell(''); render(); await think(720); await show(1, R.choose(S, 1, level)); continue; }
      }
      busy = false; render();
      const empty = TR ? !S.trick.length : !S.table.length;
      tell(TU ? tuteTip() : !told ? T.tap : empty ? T.turn : ''); return;
    }
  }
  /** Scopa: the card lands on what it takes, those cards light up, then all go to the player's pile. */
  async function show(p, m) {
    if (ES && !p && m.take.length) { lift = m.c; render(); glow(m.take, true); await hold(480); lift = -1; }
    if (m.take.length) {
      float = { c: m.c, over: PILE ? m.take[m.take.length - 1] : m.take[0] }; render(); await hold(p ? 560 : 300);
      glow(m.take, true); await hold(p ? 520 : 260); glow(m.take, false); float = null;
    }
    S.capture = [m.c,...m.take];
    const sc = R.play(S, p, m); if (!p) Soli.played(); render(); save();
    if (sc) {
      if (ES || localizedScopa) announceSweep(p);
      else tell(T.scopa, true);
      await hold(1100); tell('');
    } else await hold(300);
  }
  /** Chkobba: the player who plays first draws one card and keeps it or starts the table with it; then the deal. */
  async function opening() {
    busy = true; render(); let keep;
    if (S.first === 1) { tell(T.cpuOpens); await hold(1100); keep = R.openChoose(S, 1, level); }
    else keep = (await ask(T.openAsk, [T.keepIt, T.toTable], els[S.open])) === 0;
    const before = new Set([...S.hand[0], ...S.hand[1], ...S.table]); R.open(S, keep); save();
    if (S.open >= 0) { tell(T.redeal); render(); await hold(1400); return; } // three or four of a value on the table: a new deal
    tell(S.first === 1 ? (keep ? T.cpuKept : T.cpuTabled) : ''); render();
    await dealFrom(startCards().filter((c) => !before.has(c))); save(); await hold(500); tell('');
  }
  function prTip() {
    const can = R.moves(S).length > 1;
    if (S.phase === 'return') return T.back;
    if (S.wait) return can ? T.ace : T.stand;
    if (S.draw) return can ? T.mustAnswer : (S.draw > 4 ? T.many : T.sevens).replace('{}', S.draw);
    return can ? T.turn : T.noCard;
  }
  const suitOption = s => view.text(`${SUIT[s]} ${pack.suitNames?.[s] || pack.suits?.[s] || ''}`.trim());
  // Numeric choices are suit ids, so an open question can follow a deck change.
  function ask(text, labels, lit) {
    return new Promise((ok) => {
      closePick(true); box = document.createElement('div'); box.className = 'pick'; box.dataset.ask = '1'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', text);
      const p = document.createElement('p'); p.textContent = text; box.append(p);
      if (wide) { box.style.top = (geo.yLow - 48) + 'px'; box.classList.add(labels.length === 4 ? 'chooseSuit' : 'tek'); }
      labels.forEach((l, i) => {
        const b = document.createElement('button'); b.type = 'button';
        if (typeof l === 'number') { b.dataset.suit = l; b.innerHTML = suitOption(l); }
        else b.innerHTML = view.text(l);
        b.onclick = () => { closePick(); ok(i); }; box.append(b);
      });
      if (lit) lit.classList.add('sel');
      box.style.left = `${geo.W / 2}px`; if (!wide) box.style.top = TU ? 'var(--cante)' : '0px'; board.append(box);
      // A delayed question must not pull the reader back from the instructions.
      if (board.getBoundingClientRect().bottom > 0) box.querySelector('button').focus();
    });
  }
  /** A shedding game: one move; drawn cards fly from the stock, a call is made at one card left ("Makao!"). */
  async function shStep(m) {
    const p = S.turn, before = S.hand[p].length, got = R.play(S, m); if (!p) Soli.played(); render(); save();
    if (got.length) { await hold(280); await dealFrom(got.map((x) => x[1])); save(); } else await hold(320);
    if (PR) {
      if (p && m.wait || m.c !== undefined && got.length && S.res < 0) { tell(m.wait ? T.cpuWait : p ? T.againYou : T.againCpu); await hold(1100); tell(''); }
      return;
    }
    if (!PY && m.c !== undefined && S.suit >= 0 && R.spec.wild(m.c) && S.res < 0) { tell(`${T.suitNow}: ${SUIT[S.suit]}`, true); await hold(900); tell(''); }
    if (S.res < 0 && S.hand[p].length === 1 && (before > 1 || PY && (before === 0 && S.phase !== 'drawn' || m.pass)) && T.call && S.phase !== 'tek') { tell(T.call, true); await hold(1000); tell(''); }
    else if (S.res < 0 && S.hand[p].length === 2 && before > 2 && T.call2) { tell(T.call2, true); await hold(1000); tell(''); } // Whot: "semi last card"
  }
  /** Your card: a wild card asks for the suit, a Makao jack for the demand. */
  async function shPlay(c) {
    const M = R.moves(S), m = M.find((x) => x.c === c);
    if (!m) { tell(S.phase === 'more' ? T.moreTip : PR && (S.wait || S.draw || S.phase === 'return') ? prTip() : PY && S.missed ? T.forgot : S.draw ? (PY ? T.mustAnswer : `${T.mustAnswer} +${S.draw}`) : T.cantPlay); return flash(M.filter((x) => x.c !== undefined).map((x) => els[x.c])); }
    const mv = { c };
    busy = true; act.hidden = true; board.dataset.turn = '';
    if (!(PY && S.opening) && R.spec.wild(c) && (S.hand[0].length > 1 || PR && S.o.red)) {
      const allowed = range(R.shapes || 4).filter((s2) => !(R.spec.newSuit && s2 === R.suitNow(S))); // Whot: five shapes
      mv.suit = allowed[await ask(T.chooseSuit, allowed, PR ? els[c] : null)];
    } else if (R.spec.wild(c)) mv.suit = suit(c);
    if (R.spec.demand && R.spec.demand(c) && S.hand[0].length > 1) { const ranks = [4, 5, 6, 7, 8, 9]; const i = await ask(T.chooseDemand, [...ranks.map((k) => NAME[k]), T.noDemand]); mv.demand = i < ranks.length ? ranks[i] : -1; }
    await run(async () => { await shStep(mv); await next(); });
  }
  function drawCard() { if (!SH || busy || S.turn !== 0 || S.res >= 0) return; const m = R.moves(S).find((x) => x.draw || x.take); if (m) { told = true; tell(''); busy = true; run(async () => { await shStep(m); await next(); }); } }
  const opponent = () => T.cpu === T.cardSeats.opponent && T.ending.opponent || T.cpu;
  const outLine = () => S.res ? (T.cpuOut || T.ending.out).replace('{}',opponent()) : T.youOut || T.ending.out.replace('{}',T.you);
  function endShed() {
    const r = S.res, pts = R.score(S), lowGame = G === 'agonia';
    if (PR) {
      if (!S.done) { match[r] += pts[r]; if (match[r] === R.spec.hand) wins[r]++; }
      const over = match[r] === R.spec.hand;
      S.done = true; busy = false; save(); render();
      const row = (title, values) => `<tr><th>${title}</th><td>${values[0]}</td><td>${values[1]}</td></tr>`;
      const line = `<table><thead><tr><th></th><th>${T.you}</th><th>${T.cpu}</th></tr></thead><tbody>${row(T.total, match)}${over ? '' : row(T.nextHand, match.map(n => R.spec.hand-n))}</tbody></table>`;
      return finish(over ? (r ? T.lost : T.won) : outLine(), over && !r, line, over ? T.again : T.next, () => newGame(over));
    }
    if (PY) {
      const over = S.deal >= S.o.deals;
      if (!S.done) match = match.map((x, p) => x + pts[p]);
      const winner = match[0] === match[1] ? -1 : match[0] < match[1] ? 0 : 1;
      if (!S.done && over && winner >= 0) wins[winner]++;
      S.done = true; busy = false; save(); render();
      const row = (name, a, b, cls = '') => `<tr class="${cls}"><th>${esc(name)}</th><td>${a}</td><td>${b}</td></tr>`;
      const line = `<table><thead><tr><th>${T.deal} ${S.deal}/${S.o.deals}</th><th>${T.you}</th><th>${T.cpu}</th></tr></thead><tbody>` +
        (S.extra ? row(T.extra, r ? S.extra : 0, r ? 0 : S.extra) : '') +
        row(T.penalty, ...pts.map((v) => v && S.factor > 1 ? (v / S.factor) + ' × ' + S.factor + ' = ' + v : v)) + row(T.game, ...match, 'sum') + '</tbody></table>';
      return finish(!over ? T.handEnd : winner < 0 ? T.draw : winner === 0 ? T.won : T.lost, over && winner === 0, line, over ? T.again : T.next, () => newGame(over));
    }
    if (!S.done && lowGame) { match = match.map((x, p) => x + pts[p]); } // Agonia: the cards left count against their holder
    const over = !lowGame || (Math.max(...match) >= goal() && match[0] !== match[1]), winner = lowGame ? (match[0] < match[1] ? 0 : 1) : r;
    if (!S.done && over) wins[winner]++; S.done = true; busy = false; save(); render();
    const line = lowGame ? `<table><thead><tr><th></th><th>${esc(T.you)}</th><th>${esc(T.cpu)}</th></tr></thead><tbody><tr><th>${esc(T.penalty)}</th><td>${pts[0]}</td><td>${pts[1]}</td></tr><tr class="sum"><th>${esc(T.game)}</th><td>${match[0]}</td><td>${match[1]}</td></tr></tbody></table>` : `<p>${esc(outLine())}</p>`;
    finish(over ? (winner === 0 ? T.won : T.lost) : T.handEnd, over && winner === 0, line, over ? T.again : T.next, () => newGame(over));
  }
  /** Durak: one move with its pauses; at the end of a bout the drawn cards fly from the pack. */
  async function step(m) {
    if (!S.turn) Soli.played();
    const bout = S.table;
    const drawn = R.play(S, m); if (S.res !== null) S.bout = bout; render(); save();
    if (drawn.length) { await hold(420); await dealFrom(drawn.map((x) => x[1])); save(); } else await hold(260);
  }
  function doAct() {
    if (SH) { if (busy || S.turn !== 0 || S.res >= 0) return; const m = R.moves(S).find((x) => x.c === undefined); if (m) { told = true; tell(''); busy = true; run(async () => { await shStep(m); await next(); }); } return; }
    if (busy || S.turn !== 0 || S.res !== null) return;
    const m = R.moves(S).find((x) => x.c === undefined); if (!m) return;
    told = true; tell(''); busy = true; run(async () => { await step(m); await next(); });
  }
  function endDurak() {
    const r = S.res; if (!S.done && r >= 0) wins[r === 1 ? 0 : 1]++; S.done = true; busy = false; save(); render();
    finish(r === 1 ? T.won : r === 0 ? T.lost : T.draw, r === 1, `<p>${esc(r === 1 ? T.durakCpu.replace('{}',opponent()) : r === 0 ? T.durakYou : T.drawLong)}</p>`, T.again, () => newGame());
  }
  async function play(c, take) {
    if (busy || S.done || S.turn !== 0 || !S.hand[0].includes(c)) return;
    if (TU && !R.legal(S).includes(c)) return flash(R.legal(S).map(x=>els[x]));
    if (SD) return sedmaMove(c);
    if (SIX) {
      if (!R.legal(S).includes(c)) return flash([...R.legal(S).map((x) => els[x]), ...Object.values(buttons).filter((b) => !b.hidden && b !== buttons.call)]);
      return sixtyMove(c);
    }
    told = true; tell(''); closePick(); lift = -1;
    if (SH) return shPlay(c);
    if (DK) {
      const M = R.moves(S), m = M.find((x) => x.c === c);
      if (!m) { tell(S.phase === 'defend' ? T.cantBeat : T.cantAdd); return flash(M.filter((x) => x.c !== undefined).map((x) => els[x.c])); }
      busy = true; return run(async () => { await step(m); await next(); });
    }
    if (TS && !R.legal(S, 0).includes(c)) { tell(T.follow); return flash(R.legal(S, 0).map((x) => els[x])); } // you must follow suit
    if (TR) { busy = true; R.play(S, 0, c); Soli.played(); render(); save(); return run(next); }
    const opts = take ? [take] : R.takes(c, S.table, S.o, S);
    if (opts.length > 1) return pick(c, opts);
    busy = true; await run(async () => { await show(0, { c, take: opts[0] || [] }); await next(); });
  }
  function addScore(points) {
    if (!S.done) {
      match = match.map((v,p) => v + points[p]);
      if (won()) wins[match[0] > match[1] ? 0 : 1]++;
      S.done = true;
    }
    return won();
  }
  function endGame() {
    if (BR) {
      const r = R.score(S); const over = addScore(r.total);
      busy = false; save(); render();
      const rows = [[T.points, r.points], [T.cards, r.cards], [T.hands, match]];
      const html = `<table><thead><tr><th></th><th>${esc(T.you)}</th><th>${esc(T.cpu)}</th></tr></thead><tbody>${rows.map(([name, v], i) => `<tr${i === 2 ? ' class="sum"' : ''}><th>${esc(name)}</th><td>${v[0]}</td><td>${v[1]}</td></tr>`).join('')}</tbody></table>`;
      finish(over ? (r.total[0] ? T.won : T.lost) : r.total[0] ? T.handWon : r.total[1] ? T.handLost : T.draw, over && !!r.total[0], html, over ? T.again : T.next, () => newGame(over));
      return;
    }
    const a = R.points(S.pile[0], S.o), b = R.points(S.pile[1], S.o), res = a > b ? 0 : b > a ? 1 : -1;
    if (!S.done && res >= 0) wins[res]++; S.done = true; busy = false; save(); render();
    finish(res === 0 ? T.won : res === 1 ? T.lost : T.draw, res === 0, `<p>${esc(T.you)} ${a} · ${esc(T.cpu)} ${b}</p>`, T.again, () => newGame());
  }
  function endHand() {
    if (TS) return endTressette();
    if (PILE) return endPile();
    const r = R.score(S); const over = addScore(r.total);
    busy = false; save(); render();
    const mark = (row, p) => (r.row[row][p] ? ' class="got"' : ''), cell = (row, p, v) => `<td${mark(row, p)}>${v}</td>`;
    const rows = CK ? [['cards', T.cards, r.r.cards], ['coins', T.coins, r.r.coins], ['sette', T.sette, r.row.sette.map((x) => (x ? mini(36) : '-'))], ['barmila', T.barmila, r.r.sevens.map((n, p) => (r.r.sevens[0] === r.r.sevens[1] ? `${n} · ${r.r.sixes[p]}` : n))], ['scope', T.scope, r.row.scope]]
      : [['cards', T.cards, r.r.cards], ['coins', T.coins, r.r.coins], ['sette', T.sette, r.row.sette.map((x) => (x ? mini(36) : '-'))], r.row.sevens ? ['sevens', T.sevens, r.r.sevens] : ['prim', T.prim, r.r.prim.map((x) => (x < 0 ? '-' : x))], ['scope', T.scope, r.row.scope]];
    if (r.row.reBello) rows.push(['reBello', T.reBello, r.row.reBello.map((x) => (x ? mini(39) : '-'))]);
    if (r.row.napola) rows.push(['napola', T.napola, r.row.napola.map((x) => x || '-')]);
    if (r.row.settanta) rows.push(['settanta', T.settanta, r.row.settanta.map((x) => (x ? 1 : '-'))]);
    const html = `<table><thead><tr><th></th><th>${esc(T.you)}</th><th>${esc(T.cpu)}</th></tr></thead><tbody>${rows.map(([k, n, v]) => `<tr><th>${esc(n)}</th>${cell(k, 0, v[0])}${cell(k, 1, v[1])}</tr>`).join('')}<tr class="sum"><th>${esc(T.total)}</th><td>${r.total[0]}</td><td>${r.total[1]}</td></tr><tr class="sum"><th>${esc(T.game)}</th><td>${match[0]}</td><td>${match[1]}</td></tr></tbody></table>`;
    finish(over ? (match[0] > match[1] ? T.won : T.lost) : T.handEnd, over && match[0] > match[1], html, over ? T.again : T.next, () => newGame(over));
  }
  /** Pişti and Xeri: most cards (3 points), the points of the cards taken, the pişti (xeri), and the match. */
  function endPile() {
    const r = R.score(S); const over = addScore(r.total);
    busy = false; save(); render();
    const rows = [[T.cards, r.r.cards, r.row.cards], [T.cardPoints, r.row.points, r.row.points], [T.scope, S.scope.map((x, p) => (x ? r.row.scope[p] : '-')), r.row.scope]];
    const html = `<table><thead><tr><th></th><th>${esc(T.you)}</th><th>${esc(T.cpu)}</th></tr></thead><tbody>${rows.map(([n, v, got]) => `<tr><th>${esc(n)}</th>${[0, 1].map((p) => `<td${got[p] && got[p] >= got[1 - p] ? ' class="got"' : ''}>${v[p]}</td>`).join('')}</tr>`).join('')}<tr class="sum"><th>${esc(T.total)}</th><td>${r.total[0]}</td><td>${r.total[1]}</td></tr><tr class="sum"><th>${esc(T.game)}</th><td>${match[0]}</td><td>${match[1]}</td></tr></tbody></table>`;
    finish(over ? (match[0] > match[1] ? T.won : T.lost) : T.handEnd, over && match[0] > match[1], html, over ? T.again : T.next, () => newGame(over));
  }
  /** Tressette: the points of the cards (in thirds), the last trick, the declarations, and the match. */
  function endTressette() {
    const third = (t) => `${Math.floor(t / 3) || (t % 3 ? '' : 0)}${['', '⅓', '⅔'][t % 3]}`, card = [0, 1].map((p) => R.thirds(S, p) - (S.last === p ? 3 : 0)), tot = R.score(S);
    const over = addScore(tot);
    busy = false; save(); render();
    const rows = [[T.cardPoints, card.map(third)], [T.lastTrick, [0, 1].map((p) => (S.last === p ? 1 : '-'))], ...(S.o?.accusi ? [[T.accusi, S.acc.map((x) => x || '-')]] : [])];
    const html = `<table><thead><tr><th></th><th>${esc(T.you)}</th><th>${esc(T.cpu)}</th></tr></thead><tbody>${rows.map(([n, v]) => `<tr><th>${esc(n)}</th><td>${v[0]}</td><td>${v[1]}</td></tr>`).join('')}<tr class="sum"><th>${esc(T.total)}</th><td>${tot[0]}</td><td>${tot[1]}</td></tr><tr class="sum"><th>${esc(T.game)}</th><td>${match[0]}</td><td>${match[1]}</td></tr></tbody></table>`;
    finish(over ? (match[0] > match[1] ? T.won : T.lost) : T.handEnd, over && match[0] > match[1], html, over ? T.again : T.next, () => newGame(over));
  }
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  // Primiera uses one card per suit. Keep these four and their values together.
  function scopaCount(r,names) {
    const value = c => Duel.PRIM[kk(c)];
    const best = S.pile.map(h => range(4).map(s =>
      h.filter(c=>suit(c)===s).sort((a,b)=>value(b)-value(a))[0]).filter(c=>c!=null));
    const labels = names.map((name,p)=>[name,T.cards+' '+r.r.cards[p],T.coins+' '+r.r.coins[p],
      T.prim+' '+(r.r.prim[p]<0 ? '-' : r.r.prim[p])].join(' · '));
    return CardReview.rows(best,labels,mini,value) +
      CardReview.rows(S.sweeps,names.map((name,p)=>name+' · '+T.scope+' +'+S.scope[p]),mini);
  }
  function finish(title, happy, html, button, go) {
    const box = $('end'); $('endh').textContent = title; $('endb').innerHTML = html;
    const b = $('endgo'); b.textContent = button; b.onclick = () => { box.hidden = true; go(); };
    const names = [side(0),side(1)];
    const summary = pts => names.map((name,p)=>name+' '+pts[p]).join(' · ');
    let why, evidence = '', value, scopa;
    if (SH || DK) {
      const reason = DK ? $('endb').textContent : outLine();
      why = [reason?.replace(/[.]$/,''),summary(S.hand.map(h=>h.length))].filter(Boolean).join(' · ');
      if (PY || G === 'agonia') value = c => PY ? Math.min(kk(c)+1,10) : R.spec.points(c);
      evidence = CardReview.rows(S.hand,names,c=>JOK && c>=52 ? label(c) : mini(c),value);
    } else {
      const r = SIX ? S.result : G === 'briscola' ? null : R.score(S);
      const points = SIX ? S.pts : TS ? r : BR ? r.points : TU || SD ? r.pts || r.total :
        r ? r.total : S.pile.map(h=>R.points(h,S.o));
      why = summary(points);
      if (SC || PILE) {
        if (G === 'scopa') {
          scopa = scopaCount(r,names);
          if (S.last >= 0) scopa = '<div>'+T.lastTrick+' · '+esc(names[S.last])+'</div>'+scopa;
          why = names.map((name,p)=>{
            const awards = Object.entries(r.row).filter(([,v])=>v[p]).map(([k,v])=>T[k]+(v[p]>1 ? ' ×'+v[p] : ''));
            return name+' '+points[p]+(awards.length ? ' ('+awards.join(', ')+')' : '');
          }).join(' · ');
          if (won()) why += ' · '+T.game+' '+match.join(' / ')+' · '+title;
        } else {
          const w = points[0] === points[1] ? -1 : +(points[0]<points[1]);
          const reasons = Object.keys(r.row).filter(k=>r.row[k][w]>0).map(k=>k==='points' ? T.cardPoints : T[k]).filter(Boolean);
          if (reasons.length) why += ' · '+reasons.join(', ');
        }
      } else if (SIX) {
        const reason = $('endb').querySelector('p')?.textContent || (r.why === 'call' ? T.called : '');
        why = [summary(points),reason].filter(Boolean).join(' · ');
      }
      else if (TU && S.tute) why = declaration();
      else if (SD) why = (S.burn ? T.burn : T.points)+' · '+summary(r.pts);
      else if (!TS && !TU) {
        value = c => R.points([c],S.o);
        if (G === 'briscola') {
          why = title+' · '+summary(points);
          if (S.closing) why += ' · '+T.lastTrick+' · '+names[S.lead]+' +'+R.points(S.closing.map(x=>x[1]),S.o);
        }
      }
      if (PILE) value = R.worth;
      if (TU) value = R.points;
      if (TS) value = c => ['0','⅓','⅔','1'][R.thirds({pile:[[c]],last:-1},0)];
      if (SIX) value = c => R.points[c];
      if (SD) value = c => R.points([c]);
      const piles = value ? S.pile.map(h=>h.filter(c=>Number(value(c))!==0)) : S.pile;
      const labels = PILE ? names.map((name,p)=>name+' · '+T.cards+' '+S.pile[p].length) : names;
      evidence = CardReview.rows(piles,labels,mini,value);
      if (PILE) evidence += CardReview.rows(S.sweeps,names.map((name,p)=>name+' · '+T.scope+' +'+S.bonus[p]),mini);
      if (SIX) {
        const last = !AT && r.why === 'last';
        for (const p of [0,1]) {
          const bonus = S.pts[p]-S.pile[p].reduce((n,c)=>n+value(c),0)-(last && p===S.lead ? 10 : 0);
          if (bonus) evidence += '<div>'+names[p]+' · '+T.marriages+' +'+bonus+'</div>';
        }
      }
      if (SD && S.closing && !S.trick.length) evidence = CardReview.cards(S.closing.map(x=>x[1]),mini)+evidence;
      if (TU) evidence += S.songs.map((songs,p)=>songs.map(s=>'<div>'+esc(names[p])+' · '+esc(song(s))+'</div>').join('')).join('');
      if ((SIX || TU) && S.hand.some(h=>h.length)) evidence += CardReview.rows(S.hand,players.names,mini);
    }
    $('endb').insertAdjacentHTML('beforeend',(scopa || '')+evidence);
    if (PILE) $('endb').insertAdjacentHTML('beforeend',CardReview.rows(S.pile,names,mini));
    CardReview.show(T,why,happy,scopa || evidence);
  }

  // ---------- Scopa: which cards to take, when there is a choice ----------
  let box = null;
  function pick(c, opts) {
    lift = c; render(); closePick(true);
    box = document.createElement('div'); box.className = 'pick'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', T.choose);
    const p = document.createElement('p'); p.textContent = T.choose; box.append(p);
    if (ES) { p.textContent = T.choose + ' (' + (kk(c) + 1) + ' + ' + (14 - kk(c)) + ' = 15)'; glow(opts.flat(), true); }
    for (const t of opts) {
      const b = document.createElement('button'); b.type = 'button'; b.innerHTML = t.map(mini).join(''); b.setAttribute('aria-label', t.map(label).join(' + '));
      b.onclick = () => play(c, t); b.onpointerenter = b.onfocus = () => glow(t, true); b.onpointerleave = b.onblur = () => glow(t, false);
      if (ES) {
        b.innerHTML = '<span>' + b.innerHTML + '</span>' + t.map((x) => kk(x) + 1).join(' + ');
        b.onpointerenter = b.onfocus = () => { glow(opts.flat(), false); glow(t, true); };
        b.onpointerleave = b.onblur = () => glow(opts.flat(), true);
      }
      box.append(b);
    }
    const x = document.createElement('button'); x.type = 'button'; x.className = 'no'; x.textContent = T.cancel; x.onclick = () => { closePick(); lift = -1; render(); }; box.append(x);
    box.style.left = `${geo.W / 2}px`; box.style.top = '0px'; board.append(box); box.querySelector('button').focus();
    if (ES) glow(opts.flat(), true);
  }
  function closePick(keep) { if (box) { box.remove(); box = null; els.forEach((e) => e.classList.remove('sel')); } if (!keep) lift = -1; }

  // ---------- hands: tap or drag a card from the hand ----------
  let grab = null;
  board.addEventListener('pointerdown', (ev) => {
    const e = ev.target.closest('.card'); if (grab || !e || ev.button || !e.classList.contains('mine') || busy) return;
    ev.preventDefault(); const v = last.get(Number(e.dataset.c)); grab = { id: ev.pointerId, c: Number(e.dataset.c), e, x: ev.clientX, y: ev.clientY, on: false, v };
  });
  addEventListener('pointermove', (ev) => {
    if (grab?.id !== ev.pointerId) return; const dx = ev.clientX - grab.x, dy = ev.clientY - grab.y;
    if (!grab.on && Math.hypot(dx, dy) < 8) return;
    grab.on = true; grab.e.classList.add('drag'); grab.e.style.zIndex = 900; grab.e.style.transform = `translate(${grab.v.x + dx}px,${grab.v.y + dy}px)`;
  });
  addEventListener('pointerup', (ev) => {
    if (grab?.id !== ev.pointerId) return; const g = grab; grab = null; g.e.classList.remove('drag');
    if (!g.on) return play(g.c);
    const y = g.v.y + ev.clientY - g.y; if (y > geo.yLow - geo.ch * 0.35) return render(); // let go in the hand: nothing happens
    if (SC) { // dropped on a table card: take the capture that includes it, if there is just one
      const x = g.v.x + ev.clientX - g.x, opts = R.takes(g.c, S.table, S.o, S), on = S.table.find((t) => { const p = last.get(t); return Math.abs(p.x - x) < geo.cw * 0.6 && Math.abs(p.y - y) < geo.ch * 0.6; });
      const fit = on === undefined ? [] : opts.filter((t) => t.includes(on)); if (fit.length === 1) return play(g.c, fit[0]);
    }
    play(g.c);
  });
  addEventListener('pointercancel', (ev) => { if (grab?.id === ev.pointerId) { grab.e.classList.remove('drag'); grab = null; render(); } });
  board.addEventListener('click', (ev) => { const e = SH && ev.target.closest('.card'); if (e && S.deck.includes(Number(e.dataset.c))) drawCard(); }); // shedding games: tap the stock to draw
  board.addEventListener('keydown', (ev) => { const e = ev.target.closest('.card.mine'); if (e && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); play(Number(e.dataset.c)); } });
  addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && box && !box.dataset.ask) { closePick(); render(); }
    const n = ev.key === '0' ? 10 : Number(ev.key); if (n >= 1 && n <= 10 && !ev.ctrlKey && !ev.metaKey && !ev.altKey && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName) && document.activeElement?.closest?.('dialog') == null && S?.hand[0][n - 1] !== undefined) play(S.hand[0][n - 1]);
  });
  addEventListener('pointerdown', (ev) => { if (box && !box.dataset.ask && !box.contains(ev.target) && !ev.target.closest('.card.mine')) { closePick(); render(); } }, true); // a question must be answered

  // ---------- buttons ----------
  function hint() {
    if (busy || S.turn !== 0 || S.done) return;
    if (SD) { const m = R.choose(S,0,3); return flash([els[m] || (m === 'swap' ? goOn : choosing ? els[R.moves(S)[0]] : stop)]); }
    if (SIX) { const m = R.choose(S,0,3); if (pack.signs && !buttons[m]) tell(label(m)); return flash([buttons[m] || els[m]]); }
    if (BR && R.offer(S, 0) >= 0) return flash([exchange, els[R.offer(S, 0)]]);
    if (TR) return flash([els[R.choose(S, 0, 3)]]);
    if (DK || SH) { const m = R.choose(S, 0, 3); return flash(m.c !== undefined ? [els[m.c]] : [act]); }
    const m = R.choose(S, 0, 3); flash([m.c, ...m.take].map((c) => els[c]));
  }
  let sure = null;
  function askNew() {
    const started = S && !S.done && (SH ? S.turns > 0 || PY && S.deal > 1 || PR && match.some(Boolean) : (S.pile ? S.pile[0].length + S.pile[1].length : 36 - S.deck.length - 12) + (S.trick?.length || 0) + (S.table?.length || 0) > 0 || match[0] + match[1] > 0);
    if (!started) return newGame();
    if (!sure) {
      sure = document.createElement('dialog'); sure.className = 'sure';
      const p = document.createElement('p'); p.textContent = T.sure; const row = document.createElement('div');
      const keep = document.createElement('button'); keep.type = 'button'; keep.textContent = T.keep; keep.onclick = () => sure.close();
      const go = document.createElement('button'); go.type = 'button'; go.className = 'go'; go.textContent = T.neu; go.onclick = () => { sure.close(); newGame(); };
      row.append(keep, go); sure.append(p, row); document.body.append(sure); sure.addEventListener('click', (ev) => { if (ev.target === sure) sure.close(); });
    }
    sure.showModal(); sure.querySelector('button').focus();
  }
  $('new').onclick = askNew; $('hint').onclick = hint;
  /** Rules and cards: the deck of the region and the regional rules, picked by the player. */
  const panel = $('rulesBox');
  function fillPanel() {
    const deckRow = DECKS.length > 1 && !signed ? `<h2>${esc(T.decks)}</h2><div class="decks">${DECKS.map((d) => `<button type="button" data-deck="${d.id}"${d === pack ? ' aria-pressed="true"' : ''}><i class="mini" style="--ratio:${d.ratio};--deck:url(${d.small || d.src || '/img/cards.webp'});--cols:${d.cols};--r:0;--s:3"></i><span>${esc(d.name)}</span></button>`).join('')}</div>${pack.credit ? `<p class="credit">${esc(pack.credit)}</p>` : ''}` : '';
    const shown = OPTS.filter((o) => !o.french || pack.cols === 13);
    const ruleRows = shown.length ? `<h2>${esc(T.rules)}</h2>${shown.map((o) => (o.values ? `<label class="opt"><span>${esc(o.label)}${o.note ? `<small>${esc(o.note)}</small>` : ''}</span><select data-o="${o.id}">${o.values.map((v, i) => `<option value="${v}"${String(rules[o.id]) === String(v) ? ' selected' : ''}>${esc(o.names?.[i] ?? v)}</option>`).join('')}</select></label>` : `<label class="opt"><input type="checkbox" data-o="${o.id}"${(PY && o.id === 'auto' ? ruleSet().auto : rules[o.id] ?? (SIX && o.id === 'show' && level < 3)) ? ' checked' : ''}> <span>${esc(o.label)}${o.note ? `<small>${esc(o.note)}</small>` : ''}</span></label>`)).join('')}<p class="note">${esc(T.rulesNote)}</p>` : '';
    panel.innerHTML = `${deckRow}${ruleRows}${(TU || BR || ES || signed) && pack.credit ? `<p class="credit">${esc(pack.credit)}</p>` : ''}<button type="button" class="done">${esc(T.done)}</button>`;
  }
  if (panel) {
    $('rules').onclick = () => { fillPanel(); panel.showModal(); };
    panel.addEventListener('click', (ev) => {
      if (ev.target === panel || ev.target.closest('.done')) return panel.close();
      const b = ev.target.closest('[data-deck]'); if (!b) return;
      view.choose(DECKS.find(d => d.id === b.dataset.deck));
      changeDeck(); fillPanel();
    });
    panel.addEventListener('change', (ev) => {
      const o = ev.target.dataset.o; if (!o) return;
      rules[o] = ev.target.type === 'checkbox' ? ev.target.checked : Number(ev.target.value); if (SIX) render(); try { localStorage.setItem(RKEY, JSON.stringify(rules)); } catch { /* private window */ }
    });
  }
  const pickLevel = $('opt'); pickLevel.value = String(level); if (pickLevel.selectedIndex < 0) { pickLevel.value = '2'; level = 2; }
  pickLevel.onchange = () => { level = Number(pickLevel.value); if (SIX) render(); if (PY && rules.auto === undefined) { S.o.auto = level === 1; save(); } try { localStorage.setItem(`${KEY}-opt`, level); } catch { /* private window */ } };

  // ---------- table and card styles (the same as the solitaire games) ----------
  const root = document.documentElement, sty = $('sty'), paint = () => { for (const k in look) root.dataset[k] = look[k]; }; paint();
  sty.innerHTML = Object.entries({ table: ['green', 'blue', 'wine', 'night'], back: ['red', 'blue', 'green', 'black'], cards: ['classic', 'big'] }).map(([k, v]) => `<div data-row="${k}">${v.map((x) => `<button type="button" class="sw sw-${k}" data-k="${k}" data-v="${x}" aria-label="${k}: ${x}"></button>`).join('')}</div>`).join('');
  sty.onclick = (ev) => { const b = ev.target.closest('button'); if (!b) { if (ev.target === sty) sty.close(); return; } look[b.dataset.k] = b.dataset.v; try { localStorage.setItem('solicards-look', JSON.stringify(look)); } catch { /* private window */ } paint(); layout(); render(); };
  function changeDeck() {
    pack = view.pack;
    art = false; dress(); layout(); loadArt(); render();
    if (SH) {
      for (const b of board.querySelectorAll('.pick [data-suit]')) b.innerHTML = suitOption(b.dataset.suit);
      if (say.dataset.message) tell(say.dataset.message, say.classList.contains('big'));
    }
  }
  if (T.styles && (signed || germanDurak || (G === 'scopa' && root.lang === 'de'))) {
    $('style').setAttribute('aria-label',T.style);
    for (const b of sty.querySelectorAll('button')) b.setAttribute('aria-label',T.styles[b.dataset.k] + ' · ' + T.styles[b.dataset.v]);
  }
  view.palette(changeDeck);
  $('style').onclick = () => sty.showModal();

  // ---------- start ----------
  let size = [innerWidth, innerHeight];
  addEventListener('resize', () => { if (innerWidth === size[0] && Math.abs(innerHeight - size[1]) < 140) return; size = [innerWidth, innerHeight]; layout(); render(); tell(say.dataset.message, say.classList.contains('big')); if (box) { box.style.left = `${geo.W / 2}px`; if (wide) box.style.top = (geo.yLow - 48) + 'px'; } });
  const deck = new Image(); deck.onload = () => { art = true; layout(); if (S) render(); };
  const loadArt = () => { deck.src = view.source(geo.cw) || getComputedStyle(root).getPropertyValue('--deck').replace(/^\s*url\(["']?|["']?\)\s*$/g, ''); };
  dress(); layout(); loadArt();
  let saved = null; try { saved = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { /* nothing saved */ }
  if (saved?.S?.g === G && Array.isArray(saved.S.hand)) {
    ({ S, wins = [0, 0], match = [0, 0] } = saved); told = true; swapSeen = S.swapped ?? -1;
    // Older versions could save a collected trick just before both players drew.
    if ((G === 'briscola' || TS) && S.deck.length && !S.trick.length && S.hand.every(h => h.length === (TS ? 9 : 2))) {
      R.draw(S); save();
    }
    render();
    if (S.done && TU) endTute(); else run(next);
  } else { S = SD ? sedmaStart() : R.start(DK ? -1 : 0, ruleSet()); save(); pending = new Set(startCards()); render(); pending.clear(); run(openingDeal); }
  requestAnimationFrame(() => requestAnimationFrame(() => board.classList.add('ready')));
})();
