 
 
var SchnapsenCore = {
  eyes: [0,2,3,4,10,11],
  mate: (c, points) => points === 3 ? c + 1 : points === 4 ? c - 1 : -1,
  pair: trump => trump ? 40 : 20,
  value: score => score < 0 ? 3 : score < 33 ? 2 : 1
};
if (typeof module === 'object') module.exports = SchnapsenCore;
 
var TuteStock = (() => {
  const PTS = [11,0,10,0,0,0,0,2,3,4], STR = [9,0,8,1,2,3,4,5,6,7];
  const suit = c => c / 10 | 0;
  function beats(a,b,trump,ranks=STR) {
    return suit(a) === suit(b) ? ranks[b%10] > ranks[a%10] : suit(b) === trump;
  }
  function play(S,p,c) {
    S.hand[p].splice(S.hand[p].indexOf(c),1);
    S.trick.push([p,c]);
    S.turn = (p+S.hand.length-1)%S.hand.length;
  }
  function winner(S,ranks) {
    return S.trick.reduce((high,next) => beats(high[1],next[1],suit(S.trump),ranks) ? next : high)[0];
  }
  function collect(S,w) {
    for (const [,c] of S.trick) S.pile[w%2].push(c);
    S.trick = [];
    S.turn = S.lead = w;
    return w;
  }
  function draw(S,after) {
    const out = [], n = S.hand.length;
    if (S.deck.length) for (let i=0;i<n;i++) {
      const p = (S.lead+n-i)%n;
      S.hand[p].push(S.deck.pop());
      if (after) after(S);
      out.push([p,S.hand[p].at(-1)]);
    }
    return out;
  }
  return {PTS,STR,beats,play,winner,collect,draw};
})();
if (typeof module === 'object') module.exports = TuteStock;
 
var Italian40 = (() => {
  const suit = c => c / 10 | 0, kk = c => c % 10;
  const sum = (cards, f) => cards.reduce((n,c) => n + f(c), 0);
  const VALS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const VAL = (c, o) => (o?.vals || VALS)[kk(c)], PRIM = [16, 12, 13, 14, 15, 18, 21, 10, 10, 10], SETTE = 36, RE_BELLO = 39;
   
  const napola = (pile) => { let n = 0; while (n < 10 && pile.includes(30 + n)) n++; return n >= 3 ? n : 0; };
   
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
   
  function sMoves(S, p) { const out = []; for (const c of S.hand[p]) { const t = sTakes(c, S.table, S.o); if (t.length) t.forEach((x) => out.push({ c, take: x })); else out.push({ c, take: [] }); } return out; }
   
  function sSweepUp(S) { const left = S.table.splice(0); if (S.last >= 0) S.pile[S.last].push(...left); return left; }
  const prim = (pile) => { let t = 0; for (let s = 0; s < 4; s++) { const v = pile.filter((c) => suit(c) === s).map((c) => PRIM[kk(c)]); if (!v.length) return -1; t += Math.max(...v); } return t; };
   
  function sScore(S) {
    const most = (a, b) => (a > b ? [1, 0] : b > a ? [0, 1] : [0, 0]), P = S.pile;
    const r = { cards: P.map((x) => x.length), coins: P.map((x) => x.filter((c) => suit(c) === 3).length), prim: P.map(prim) };
    const row = { cards: most(...r.cards), coins: most(...r.coins), sette: P.map((x) => +x.includes(SETTE)), prim: r.prim[0] < 0 && r.prim[1] < 0 ? [0, 0] : most(...r.prim), scope: S.scope.slice() };
    if (S.o?.reBello) row.reBello = P.map((x) => +x.includes(RE_BELLO));
    if (S.o?.napola) row.napola = P.map(napola);
    if (S.o?.settanta) row.settanta = P.map((x) => +[6, 16, 26, 36].every((c) => x.includes(c)));
    return { r, row, total: [0, 1].map((p) => Object.values(row).reduce((n, v) => n + v[p], 0)) };
  }

  const TSTR = [7, 8, 9, 0, 1, 2, 3, 4, 5, 6], TTHIRD = [3, 1, 1, 0, 0, 0, 0, 1, 1, 1];
  const tLegal = (S, p) => { const h = S.hand[p]; if (!S.trick.length) return h.slice(); const f = h.filter((c) => suit(c) === suit(S.trick[0][1])); return f.length ? f : h.slice(); };
  const tThirds = (S, p) => sum(S.pile[p], (c) => TTHIRD[kk(c)]) + (S.last === p ? 3 : 0);
  const tScore = (S) => [0, 1].map((p) => Math.floor(tThirds(S, p) / 3) + (S.acc?.[p] || 0));
  return { VALS, PRIM, SETTE, RE_BELLO, napola, sTakes, sMoves, sSweepUp, prim, sScore, TSTR, TTHIRD, tLegal, tThirds, tScore };
})();
if (typeof module === "object") module.exports = Italian40;
 
 
 
 
var Levels = (() => {
  const mix = {
    sevenbridge: [0, 1], pageone: [0, 1],
    yut: [0, 1],
    pachisi: [0.99, 1.61],
    ur: [0, 1],
    senet: [0, 1],
    congkak: [0, 1],
    ninehouses: [0, 1],
    janggi: [0, 1],
    makruk: [0, 1],
    tafl: [0.65, 1.48],
    briscola: [0, 0.31, 1.28],
    riichi: [0, 0.55],
    belote: [0, 0.49, 1.24],
    burraco: [0.5, 1.52],
    buraco: [1.01, 1.29],
    bigtwo: [0, 1],
    daifugo: [0, 0.93],
    matgo: [0, 0.65],
    koikoi: [0, 0.79],
    truco: [0, 0.5, 1.38],
    trucobr: [0, 1.4],
    coinche: [1.13, 1.44],
    tienlen: [0, 0.75],
    gofish: [0, 0.95],
    families: [0, 0.63],
    schwimmen: [0.44, 0.74],
    thirtyone: [0.63, 0.84],
    cribbage: [0, 0.9],
    kings: [0, 0.83],
    'buraco-aberto': [1.49, 1.71],
    canasta: [0.88, 1.73],
    indian: [0.3, 0.59],
    gin: [0.57, 0.88],
    speed: [0, 1.45],
    basic: [1.11, 1.51],
    tongits: [0, 0.79],
    remi: [0, 0.5],
    romme: [0.3, 0.76],
    rami: [0, 1.16],
    zole: [0.25, 1.25],
    skat: [0, 1.07, 1.38],
    remik: [0.51, 1.23],
    zoliky: [0.86, 1.31],
    hearts: [0, 0.66, 1.24],
    carioca: [0.53, 1.26],
    spades: [0.18, 0.8, 1.42],
    okey: [0, 0.49, 1.25],
    beccaccino: [0.4, 0.94],
    machiavelli: [0, 0.56],
    scopa: [0, 0.33, 1.33],
    tablic: [0.41, 1.04],
    'tablic-4': [0.47, 1.04],
    'tablic-251': [0.65, 1.32],  
    'tablic-4-251': [0.7, 1.32],
    bridge: [0, 0.59],
    'okey-101': [0, 0.66, 1.59],
    durak: [0, 0.47, 1.12],
    perevodnoy: [0.28, 0.89],
    remiro: [0.3, 1.11],
    tute: [0, 1.24],
    hartenjagen: [0.3, 0.97],
    cruce: [0.3, 1.15],
    tarok: [0, 0.78],
    tarot: [0, 0.75],
    whist: [0.3, 1.14],
    brisca: [0, 0.86],
    euchre: [0.3, 0.82],
    escoba: [0, 0.85],
    scala40: [0.3, 0.87],
    tysiac: [1.01, 1.34],
    pisti: [0, 1.32],
    batak: [0, 0.44, 0.76],
    klaverjassen: [0.48, 1.1],
    sueca: [0, 0.56, 1.11],
    jass: [1.15, 1.5],
    prsi: [0, 0.62],
    courtpiece: [0.36, 0.84],
    fivehundred: [0.49, 1.12],
    twentyfive: [0, 1.05],
    'twentyfive-45': [0, 0.9],
    callbreak: [0.3, 0.83],
    rentz: [0.15, 0.85],
    whistro: [0.4, 1.05],
    ohhell: [0.51, 1.07],
    tarneeb: [0.3, 0.88],
    plump: [0.42, 1.45],
    boerenbridge: [0.42, 1.12],
    maumau: [0, 0.83],
    marias: [0, 1.23],
    belot: [0.98, 1.3],
    reversi: [0.34, 0.74, 1.04],
    maubr: [0, 0.8],
    huit: [0, 0.8],
    vriatter: [0, 0.8],
    onecard: [0, 0.8],
    crazy8: [0, 0.69],
    star: [0.54, 1.1],
    makao: [0, 0.81],
    pesten: [0, 0.67],
    schnapsen: [0, 1.37],
    pinochle: [0.3, 0.83],
    bela: [0.3, 0.81],
    chkobba: [0, 1.06],
    baloot: [0.59, 1.31],
    mill: [0, 0.5, 1.06],
    morabaraba: [0.35, 1.16],
    tressette: [1.27, 1.49, 1.71],
    king: [0.08, 0.49, 1.03],
    go: [0, 1],  
    gomoku: [0, 0.8, 1.61],
    kierki: [0.3, 1],
    santase: [0, 1.47],
    'xo-3': [0.3, 0.95],
    'xo-4': [0, 0.42],
    'xo-5': [0, 1.12],
    'xo-9': [1.34, 1.69],
    sea: [0, 0.55],
    'sos-6': [0.75, 1.17],
    'sos-8': [0.86, 1.35],
    'sos-10': [1.3, 1.66],
    mancala: [0, 0.54, 0.99],
    'ludo-tr': [0, 0.79],
    'yatzy-es': [0, 1.24],
    'truco-4': [0, 1.22],
    'trucobr-4': [0, 1.49],
    'pisti-4': [0, 1.33],
    'ludo-pt': [0.45, 0.91],
    'ludo-en': [0, 0.83],
    'ludo-de': [0, 0.62],
    'ludo-pl': [0, 0.84],
    parques: [0, 0.54],
    'ludo-es': [0.39, 1.03],
    'yatzy-north': [0.09, 1.44],
    'yatzy-boxes': [0, 1.47],
    'domino-0': [0.41, 0.94, 1.47],
    'domino-1': [0.51, 0.88, 1.41],
    'domino-2': [0, 0.51, 1.04],
    'domino-3': [0, 0.25, 1.17],
    'domino-4': [0, 0.31, 1.29],
    mexicantrain: [1.33, 1.72],
    pisyedili: [0, 0.72],
    whot: [0, 0.82],
    agonia: [0, 0.68],
    macao: [0.2, 0.74],
    'sedma-ro': [0, 1.31],
    'sedma-hu': [0, 1.41],
    'sedma-cs': [0.41, 1.23],
    'sedma-sk': [1.09, 1.54],
    xeri: [0.91, 1.5],
    tarot3: [0, 0.86],
    tysiac2: [1.25, 1.57],
    vandatta: [0, 0.62],
    schafkopf: [0, 1.16],
    doppelkopf: [0, 1.1],
    'backgammon-bg': [0.04, 0.3, 0.78],
    'checkers-en': [0.24, 0.58, 0.86],
    'checkers-tr': [0.31, 0.61, 0.86],
    'checkers-nl': [0.26, 0.59, 0.86],
    'checkers-ru': [0.24, 0.57, 0.83],
    'backgammon-tavla': [0.85, 1.06],
    'backgammon-shesh': [0.85, 1.06],
    'backgammon-portes': [0.85, 1.06],
    'dots-3': [0.38, 1.35],
    'dots-4': [0.15, 1.21],
    'dots-5': [0.61, 1.35],
    'dots-6': [0.62, 1.37],
    mangala: [0.59, 1.21],
    'backgammon-narde': [0, 0.65],
    'backgammon-moultezim': [0, 0.65],
    'backgammon-fevga': [0, 0.59],
    'backgammon-plakoto': [0.01, 0.81],
    'backgammon-tapa': [0.02, 0.86],
    'backgammon-gul': [0, 0.9],
    toc: [1.03, 1.46],
    jackaroo: [1.04, 1.46],
    dog: [1, 1.47],
    crokinole: [0.34, 1.25],
    carrom: [0.93, 1.4],
    chinchon: [0.78, 0.91],
    cinquillo: [0, 0.5],
    manillen: [0.62, 1.1],
    manille: [0.4, 0.87],
    botifarra: [0.87, 1.47],
    bauernschnapsen: [0.56, 0.81],
    watten: [0.52, 0.75],
    wiezen: [0, 0.53],
    rikken: [0, 0.49, 0.91],
    toepen: [0, 1],
    mus: [0, 0.45, 0.95],
    guinote: [0, 0.22, 1.11],
    'guinote-2': [0, 0.38, 0.76],
    burako: [0.55, 1.14],
    tranca: [0.97, 1.38],
    canastra: [0.42, 0.87],
    'canastra-2': [0.3, 0.87],
    jamb: [0, 1],
    farkle: [0, 1],
    liarsdice: [0.66, 1.15],
    handfoot: [.44, .82],
    sevens: [0, 1],
    bluffcards: [0, 1],
    maexchen: [0, 0.66, 1.31],
    shutbox: [0, 0.66],
    batakgomme: [0, 0.65],
    scopone: [0.86, 1.18],
    'ludo-bg': [0, 0.82],
    'ludo-nl': [0, 0.81],
    'ludo-sv': [0, 0.9],
    'ludo-da': [0.47, 1.2],
    'ludo-no': [0, 0.85],
    'ludo-hi': [0.39, 0.93],
    'ludo-cs': [0, 0.78],
    'ludo-ro': [0, 0.79],
    'ludo-lv': [0, 0.82],
    'ludo-ru': [0, 0.85],
    'ludo-uk': [0, 0.75],
    'ludo-el': [0, 0.86],
    'ludo-he': [0, 0.63],
    'checkers-pl': [0.24, 0.57, 0.83],
    'checkers-es': [0.24, 0.57, 0.83],
    'checkers-pt': [0.24, 0.57, 0.83],
    'checkers-pt-PT': [0.24, 0.57, 0.83],
    'checkers-de': [0.24, 0.57, 0.83],
    'checkers-it': [0.24, 0.58, 0.86],
    president: [0, 0.75],
    'president-de': [0, 0.9],
    'president-da': [0.17, 1.02],
    'president-fr': [0, 1.03],
    'president-nl': [0, 0.7],
    'tressette-4': [0.88, 1.44],
    'briscola-4': [0, 0.53],
    'brisca-4': [0.34, 0.7],
    'tute-4': [0, 0.62],
  };
   
   
  const beginner = new Set([
    'batak','scopa','okey','okey-101','briscola','tressette','king','durak',
    'hearts','spades','belote','skat','sueca','truco',
    'reversi','mill','gomoku','mancala','backgammon-bg',
    'mus','mus-4','guinote','guinote-2','maexchen','snapcards','ratmatch','nertz',
    ...Object.keys(mix).filter(id=>/^(checkers|domino)-/.test(id))
  ]);
   
  const expert = new Set([
    'belote','checkers-it','checkers-pl','checkers-es','checkers-pt-PT','checkers-pt','checkers-de','checkers-en','checkers-nl','checkers-ru','checkers-tr','domino-2','domino-3',
    'gomoku','guinote-2','king','maexchen','mus','mancala','reversi','scopa','spades'
  ]);
   
  const editions={
    guinote:['guinote','guinote-2'],
    checkers:Object.keys(mix).filter(id=>id.startsWith('checkers-')),
    domino:[0,1,2,3,4].map(i=>'domino-'+i), okey:['okey','okey-101'],
    truco:['truco','truco-4'], trucobr:['trucobr','trucobr-4'],
    backgammon:['backgammon-bg']
  };
  function offers(game,lang,choices=expert) {
    if (game==='mancala' && lang==='tr') return false;
    return (editions[game] || [game]).some(id=>choices.has(id));
  }
  function gear(game, level, rand = Math.random) {
    if (level===0 && (game==='batak' || game==='okey' || game==='okey-101' || game==='briscola' || game==='scopa' || game==='durak')) return 0;
    const m=mix[game];
    if (!m || level>2) return level===0 ? 1 : level;
    const x=m[level-(3-m.length)] ?? 0, low=x<1 ? 1 : 2;
    return rand() < x - low + 1 ? low + 1 : low;
  }
   
  const wrap = (game, player, rand, at = 2) => (...a) => {
    a[at] = gear(typeof game === 'function' ? game(a[0]) : game, a[at], rand);
    return player(...a);
  };
  return { mix, gear, wrap, beginner, expert, offers };
})();
if (typeof module === 'object') module.exports = Levels;
 
 
 
 
if (typeof SchnapsenCore === 'undefined') var SchnapsenCore = require('./schnapsen-core.js');
if (typeof Italian40 === 'undefined') var Italian40 = require('./italian40.js');
if (typeof Tablic === 'undefined' && typeof module === 'object' && typeof require === 'function') var Tablic = require('./tablic-rules.js');  
var Duel = (() => {
  const { VALS, PRIM, SETTE, RE_BELLO, napola, sTakes, sMoves, sSweepUp, prim, sScore, TSTR, TTHIRD, tLegal, tThirds, tScore } = Italian40;
  const suit = (c) => c / 10 | 0, kk = (c) => c % 10, range = (n) => Array.from({ length: n }, (_, i) => i);
  let rand = Math.random;
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const copy = (S) => JSON.parse(JSON.stringify(S));
   
  function twin(S) {
    const T = { ...S };
    for (const k in T) if (Array.isArray(T[k])) { const a = T[k] = T[k].slice(); for (let i = 0; i < a.length; i++) if (Array.isArray(a[i])) a[i] = a[i].slice(); }
    return T;
  }
   
  const masked = (S, opponent, deck = []) => ({ ...S, deck, hand: S.hand.map((h,p) => p === opponent ? [] : h) });
  const sum = (a, f) => a.reduce((n, x) => n + f(x), 0);

   
 
 
  function race(n, deal, value, K, z = 0, step = 32) {
    let live = range(n).slice(1), k = 0; const s = new Array(n).fill(0), q = new Array(n).fill(0);
    const bound = (i, x) => s[i] / k + x * Math.sqrt(Math.max(0, q[i] / k - (s[i] / k) ** 2) / k);
    while (live.length && k < K) {
      for (const end = Math.min(K, k + step); k < end; k++) { const D = deal(), v = value(D, 0); for (const i of live) { const d = value(D, i) - v; s[i] += d; q[i] += d * d; } }
      const top = Math.max(0, ...live.map((i) => bound(i, -2))); live = live.filter((i) => bound(i, 2) > 0 && bound(i, 2) >= top);
       
      if (live.length && bound(live[0], -2.5) > 0 && (live.length === 1 || live.every((i) => bound(i, 2) === top))) return live[0];
    }
    let best = 0, high = 0; for (const i of live) if (bound(i, -z) > high) { best = i; high = bound(i, -z); }
    return best;
  }
   
  const lead = (moves, first) => [first, ...moves.filter((m) => m !== first)];

   
   
  const {PTS,STR,beats:bBeats,play:bPlay} = TuteStock;
   
   
   
  const BOPT = { sevenHigh: false, jackHigh: false, reTurn: false, open: false };
   
  const BASE = { P: PTS, R: STR };
  function bTab(o) {
    if (!o?.jackHigh && !o?.sevenHigh) return BASE;
    const P = PTS.slice(), R = STR.slice();
    if (o?.jackHigh) { P[7] = 3; P[8] = 2; R[7] = 6; R[8] = 5; }
    if (o?.sevenHigh) { P[6] = 10; P[2] = 0; R[6] = 8; R[2] = 0.5; }
    return { P, R };
  }
  const bPts = (pile, o) => { const { P } = bTab(o); return sum(pile, (c) => P[kk(c)]); };
   
 
  function bStart(first, o = {}) {
    const d = shuffle(range(40)), S = { g: 'briscola', o: { ...BOPT, ...o }, hand: [[], []], pile: [[], []], trick: [], first, lead: first, turn: first, deck: [], trump: -1 };
    for (let i = 0; i < 3; i++) for (const p of [first, 1 - first]) S.hand[p].push(d.pop());
    S.trump = d.pop();
    while (S.o.reTurn && (kk(S.trump) === 0 || kk(S.trump) === 2)) { d.splice(Math.floor(rand() * (d.length + 1)), 0, S.trump); S.trump = d.pop(); }
    S.deck = [S.trump, ...d];
    return S;
  }
  const bWinner = S => TuteStock.winner(S,bTab(S.o).R);
  const bCollect = S => TuteStock.collect(S,bWinner(S));
  const bDraw = S => TuteStock.draw(S);
  const bOver = (S) => !S.trick.length && !S.deck.length && !S.hand[0].length && !S.hand[1].length;

   
 
  function bCard(h, a, ts, P, R, noise) {
    let best = h[0], bv = -Infinity;
    for (const c of h) {
      const k = c % 10, tr = suit(c) === ts; let v;
      if (a < 0) v = -P[k] - (tr ? 6 + R[k] : 0) - R[k] * 0.2;  
      else {
        const win = bBeats(a, c, ts, R), pts = P[a % 10] + P[k];
        v = win ? pts : -pts;
        if (win && tr) v -= 3 + R[k] * 0.8 + P[k];  
        if (!win) v -= R[k] * 0.05 + (tr ? 5 : 0);  
      }
      if (noise) v += rand() * noise;
      if (v > bv) { bv = v; best = c; }
    }
    return best;
  }
  const any = (a) => a[Math.floor(rand() * a.length)];
   
 
 
  function bEasy(h, a, ts, { P, R }) {
    const rich = (c) => P[c % 10] >= 10, trump = (c) => suit(c) === ts, small = h.filter((c) => !rich(c)), plain = h.filter((c) => !(rich(c) && trump(c)));
    const rest = small.length ? small : plain.length ? plain : h;
    if (a < 0) return any(plain.length && rand() < 0.15 ? plain : rest);
    const win = h.filter((c) => bBeats(a, c, ts, R)), own = win.filter((c) => !trump(c));
    if (win.length && rich(a)) return own.length ? any(own) : win.reduce((x, c) => (R[c % 10] < R[x % 10] ? c : x));
    if (own.length && rand() < 0.75) return any(own);
    return any(rest);
  }
  const bQuick = (S, p, noise) => { const { P, R } = bTab(S.o); return bCard(S.hand[p], S.trick.length ? S.trick[0][1] : -1, suit(S.trump), P, R, noise); };
   
  function bGuess(S, p) {
    const o = 1 - p, open = S.o?.open, known = S.known ? S.known[o] : open ? S.hand[o] : [], seen = new Set([...S.hand[p], ...S.pile[0], ...S.pile[1], ...S.trick.map((x) => x[1]), ...known]);
    if (S.deck.length) seen.add(S.trump);
    const top = open && S.deck.length > 1 ? [S.deck[S.deck.length - 1]] : [];  
    top.forEach((c) => seen.add(c));
    const u = range(40).filter((c) => !seen.has(c)), need = S.hand[o].length - known.length;
    return () => {
      shuffle(u); const hand = []; hand[p] = S.hand[p]; hand[o] = known.concat(u.slice(0, need));
      return { ...S, hand, deck: S.deck.length ? [S.trump, ...u.slice(need), ...top] : [] };
    };
  }
   
  function bRoll(W, p, c) {
    const { P, R } = bTab(W.o), hand = [W.hand[0].slice(), W.hand[1].slice()], deck = W.deck.slice(), ts = suit(W.trump), won = W.known && W.o.change && W.pile.map((x) => x.length > 0);
    let q = p, a = W.trick.length ? W.trick[0][1] : -1, net = 0;
     
    const change = (w) => { const i = deck.length && won[w] ? hand[w].indexOf(ts * 10 + (P[deck[0] % 10] ? 6 : 1)) : -1; if (i >= 0) [hand[w][i], deck[0]] = [deck[0], hand[w][i]]; };
    for (;;) {
      hand[q].splice(hand[q].indexOf(c), 1);
      if (a < 0) { a = c; q = 1 - q; }
      else {
        if (!bBeats(a, c, ts, R)) q = 1 - q;
        const v = P[a % 10] + P[c % 10]; net += q === p ? v : -v; a = -1;
        if (won) { won[q] = true; if (deck.length === 2) { change(q); change(1 - q); } }
        if (deck.length) { hand[q].push(deck.pop()); hand[1 - q].push(deck.pop()); }
      }
      if (!hand[q].length) return net;
      if (won) change(q);
      c = bCard(hand[q], a, ts, P, R, 1.5);
    }
  }
   
  function bExact(T, p) {
    if (T.trick.length === 2) { const { P } = bTab(T.o), U = twin(T), w = bCollect(U), v = P[kk(T.trick[0][1])] + P[kk(T.trick[1][1])]; return (w === p ? v : -v) + bExact(U, p); }
    if (!T.hand[T.turn].length) return 0;
    const me = T.turn === p; let best = me ? -Infinity : Infinity;
    for (const c of T.hand[T.turn]) { const U = twin(T); bPlay(U, T.turn, c); const v = bExact(U, p); best = me ? Math.max(best, v) : Math.min(best, v); }
    return best;
  }
   
  function bChoose(S, p, level) {
    const H = S.hand[p];
    if (H.length === 1) return H[0];
    if (level===0) {
       
      const lead=S.trick[0]?.[1], {R}=bTab(S.o);
      if (lead!=null) {
        const win=H.find(c=>bBeats(lead,c,suit(S.trump),R));
        if (win!=null) return win;
      }
      return H.reduce((a,b)=>R[kk(a)]<R[kk(b)] ? a : b);
    }
    if (level === 1) return bEasy(H, S.trick.length ? S.trick[0][1] : -1, suit(S.trump), bTab(S.o));
    if (level === 2) return bQuick(S, p, 0);
    const deal = bGuess(S, p), M = lead(H, bQuick(S, p, 0)), { P } = bTab(S.o);
    if (S.deck.length) return M[race(M.length, deal, (W, i) => bRoll(W, p, M[i]) - 0.01 * P[kk(M[i])], S.known ? (level===4?288:96) : level===4 ? 720 : 240)];
    const v = M.map((c) => { const T = twin(deal()); bPlay(T, p, c); return bExact(T, p); });
    return M[v.indexOf(Math.max(...v))];
  }

   
  function bDouble(Table) {
    const { su, rk } = Table;
    const R = Table.pairs('briscola-4', { series:1 }, {
      deal:4,
      prepare(S, pack) {
        S.size = 5;
        S.up = pack[16];
        S.deck = [S.up, ...pack.slice(17).reverse()];
      },
      after(S, draw) { draw(S); draw(S); }
    });
    function play(S, p, c) {
       
      if (S.trick.length === 7) return R.play(S, p, c);
      TuteStock.play(S, p, c);
      S.known[p] = S.known[p].filter(x => x !== c);
      return -1;
    }
    const cost = (S,c) => R.value(S,c) + (su(c) === S.trump ? 6 : 0) + S.rank[rk(c)] / 20;
    const cheapest = (S,h) => h.reduce((a,b) => cost(S,b) < cost(S,a) ? b : a);
    const secure = (S,p) => S.trick.length === 7 ||
      S.trick.some(([q,c]) => q%2 === p%2 && su(c) === S.trump && rk(c) === 0);
    function quick(S,p) {
      const h = S.hand[p], n = S.trick.length;
      if (!n) return cheapest(S,h);
      const winner = R.winner(S);
      if (winner % 2 === p % 2) {
        const plain = h.filter(c => su(c) !== S.trump);
        if (plain.length && secure(S,p))
          return plain.reduce((a,b) => R.value(S,b) > R.value(S,a) ? b : a);
        return cheapest(S,plain.length ? plain : h);
      }
      const taking = h.filter(c => R.winner({...S,trick:[...S.trick,[p,c]]}) === p);
      if (taking.length && (n === 7 || S.trick.some(([,c]) => R.value(S,c)))) return cheapest(S,taking);
      return cheapest(S,h);
    }
    function choose(S,p,level) {
      const h = S.hand[p];
      if (h.length === 1) return h[0];
      if (!level) return any(h);
      if (level === 1) return cheapest(S,h);
      const first = quick(S,p);
      if (level === 2 || (secure(S,p) && R.winner(S) % 2 === p % 2)) return first;
       
       
      const fixed = S.known.map((a,q) => q === p ? h : a);
      const seen = new Set([...fixed.flat(), ...S.won.flat(), ...S.trick.map(x => x[1]), S.up]);
      const pool = range(40).map(c => suit(c)*13 + kk(c)).filter(c => !seen.has(c));
      const scores = h.map(c => c === first ? 0.1 : 0);
      for (let i=0; i<16; i++) {
        shuffle(pool);
        let at = 0;
        const hands = fixed.map((a,q) => a.concat(pool.slice(at, at += S.hand[q].length - a.length)));
        const stock = S.deck.length ? [S.up,...pool.slice(at)] : [];
        h.forEach((card,j) => {
          const U = twin({...S, hand:hands, deck:stock});
          play(U,p,card);
          while (U.phase === 'play') play(U,U.turn,quick(U,U.turn));
          scores[j] += R.score(U).cards[p%2];
        });
      }
      return h[scores.indexOf(Math.max(...scores))];
    }
    return {...R, play, choose};
  }

   
  function brStart(first, o = {}) {
    const S = bStart(first);
    S.g = 'brisca'; S.o = { target: o.target ?? 3, change: o.change ?? true }; S.known = [[], []];
    return S;
  }
   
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

   
  function tute() {
    const points = c => PTS[kk(c)], worth = (s,t) => s===t ? 40 : 20;
    function start(first,o={}) {
      const d=shuffle(range(40)), S={g:'tute',o:{size:o.size??8,target:o.target??1,double:o.double??121},
        first,lead:first,turn:first,hand:[[],[]],pile:[[],[]],known:[[],[]],songs:[[],[]],trick:[],can:false,tute:0};
      for (let i=0;i<S.o.size;i++) for (const p of [first,1-first]) S.hand[p].push(d.pop());
       
      if (S.hand.some(h=>sum(h,points)<=10)) return start(first,o);
      S.trump=d.pop(); S.deck=[S.trump,...d]; exchange(S);
      return S;
    }
     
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
     
    function offer(h,songs,t) {
      for (const k of [9,8]) if (h.includes(k) && h.includes(k+10) && h.includes(k+20) && h.includes(k+30)) return k;
      let s=-1;
      for (const c of h) if (kk(c)===9 && h.includes(c-1) && !songs.includes(suit(c))) {
        s=suit(c); if (s===t) break;
      }
      return s;
    }
    const cante = S => S.can ? offer(S.hand[S.turn],S.songs[S.turn],suit(S.trump)) : -1;
    function cantes(S) {
      const s=cante(S), p=S.turn;
      if (s<0) return [];
      if (s>=8 || s===suit(S.trump)) return [s];
      return [s,...range(4).filter(t=>t!==s && !S.songs[p].includes(t) &&
        S.hand[p].includes(t*10+8) && S.hand[p].includes(t*10+9))];
    }
    function sing(S,s=cante(S)) {
      const p=S.turn; if (!cantes(S).includes(s)) return false;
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
      return S.tute ? [] : TuteStock.draw(S,exchange);
    }
    function score(S) {
      const cards=S.pile.map(h=>sum(h,points)), songs=S.songs.map(h=>sum(h,s=>worth(s,suit(S.trump))));
      const last=[0,0], total=[0,0]; if (!S.tute) last[S.lead]=10;
      const pts=cards.map((v,p)=>v+songs[p]+last[p]), w=S.tute || pts[0]===pts[1]?S.lead:+(pts[1]>pts[0]);
      const forty=S.songs[w].includes(suit(S.trump));
      total[w]=S.tute || pts[w]>=S.o.double || forty && last[w] && pts[1-w]<70 ? 2 : 1;
      return {cards,songs,last,pts,total};
    }

     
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
      if (level===1) return bEasy(list,S.trick.length?S.trick[0][1]:-1,t,BASE);
      if (level===2) return quick(S.hand[p],S.trick[0]?.[1],t,S.deck.length,S.songs[p],false);
      const known=S.known[1-p], seen=new Set([...S.hand[p],...S.pile.flat(),...known,...S.trick.map(x=>x[1])]);
      if (S.deck.length) seen.add(S.trump);
      const unseen=range(40).filter(c=>!seen.has(c));
      if (!S.deck.length) return exact(S,p,list,known.concat(unseen));
       
      const change=changeCard(S);
      const scores=list.map(()=>0), n=S.deck.length-1;
      for (let k=0;k<(level===4?84:28);k++) {
        shuffle(unseen);
        const j=STR[kk(S.trump)]>1 ? unseen.indexOf(change) : -1;
        if (j>=n) { const i=Math.floor(rand()*n); [unseen[i],unseen[j]]=[unseen[j],unseen[i]]; }
        const d=[S.trump,...unseen.slice(0,n)], other=known.concat(unseen.slice(n));
        list.forEach((c,j)=>scores[j]+=roll(S,p,c,other,d,t));
      }
      return list[scores.indexOf(Math.max(...scores))];
    }
    return {start,legal,play:brPlay,beats:bBeats,collect,draw,exchange,cante,cantes,sing,points,over:S=>!!S.tute || bOver(S),score,choose};
  }

   
   
   
   
  const VAL = (c, o = opt) => (o?.vals || VALS)[kk(c)], CVALS = [1, 2, 3, 4, 5, 6, 7, 9, 8, 10];
  const KEEP = 0.5;  
   
 
   
   
   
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
  const aceSweep = (S, m) => S.o?.ace === 2 && kk(m.c) === 0 && m.take.length === S.table.length && !S.table.some((t) => kk(t) === 0);
   
  function sPlay(S, p, m) {
    const ace = m.take.length && aceSweep(S, m);
    S.hand[p].splice(S.hand[p].indexOf(m.c), 1); S.turn = 1 - p;
    if (!m.take.length) { S.table.push(m.c); return false; }
    S.table = S.table.filter((t) => !m.take.includes(t)); S.pile[p].push(m.c, ...m.take); S.last = p;
    if (ace || S.table.length || (!S.deck.length && !S.hand[0].length && !S.hand[1].length)) return false;
    S.scope[p]++; S.sweeps[p].push(m.c); return true;
  }
   
  function sDeal(S) { const out = []; for (let i = 0; i < 3; i++) for (const p of [S.first, 1 - S.first]) { const c = S.deck.pop(); S.hand[p].push(c); out.push([p, c]); } return out; }
  const sEmpty = (S) => !S.hand[0].length && !S.hand[1].length;
   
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
    if (S.o.setenta) return result;  
    const old = row.prim; delete row.prim; delete r.prim;
    r.sevens = S.pile.map((x) => x.filter((c) => kk(c) === 6).length);
    row.sevens = r.sevens.map((n, p) => +(n > r.sevens[1 - p]));
    result.total = result.total.map((n, p) => n - old[p] + row.sevens[p]);
    return result;
  }
   
  function esExact(S, p) {
    if (sEmpty(S)) { sSweepUp(S); const t = (S.o.fifteen ? esScore(S) : sScore(S)).total; return t[p] - t[1 - p]; }
    const values = sMoves(S, S.turn).map((m) => { const T = twin(S); sPlay(T, T.turn, m); return esExact(T, p); });
    return S.turn === p ? Math.max(...values) : Math.min(...values);
  }

   
   
   
   
   
   
   
  const COPT = { target: 21, vals: CVALS };
  function cStart(first, o = {}) {
    const d = shuffle(range(40));
    return { g: 'chkobba', o: { ...COPT, ...o, vals: CVALS }, hand: [[], []], pile: [[], []], table: [], deck: d, scope: [0, 0], sweeps: [[], []], last: -1, first, turn: first, open: d.pop() };
  }
   
 
  function cOpen(S, keep) {
    const f = S.first, d = S.deck; (keep ? S.hand[f] : S.table).push(S.open); S.open = -1;
    for (let i = 0; i < 3; i++) for (const p of [f, 1 - f]) if (S.hand[p].length < 3) S.hand[p].push(d.pop());
    while (S.table.length < 4) S.table.push(d.pop());
    const n = {}; for (const c of S.table) n[VAL(c, S.o)] = (n[VAL(c, S.o)] || 0) + 1;
    if (Math.max(...Object.values(n)) >= 3) Object.assign(S, cStart(f, S.o));
  }
   
  const cOpenChoose = (S, p, level) => (judge(S.o), W[S.open] >= (level === 1 ? rand() : 0.25));
  function cScore(S) {
    const most = (a, b) => (a > b ? [1, 0] : b > a ? [0, 1] : [0, 0]), P = S.pile, n = (x, k) => x.filter((c) => kk(c) === k).length;
    const r = { cards: P.map((x) => x.length), coins: P.map((x) => x.filter((c) => suit(c) === 3).length), sevens: P.map((x) => n(x, 6)), sixes: P.map((x) => n(x, 5)) };
    const row = { cards: most(...r.cards), coins: most(...r.coins), sette: P.map((x) => +x.includes(SETTE)), barmila: r.sevens[0] !== r.sevens[1] ? most(...r.sevens) : most(...r.sixes), scope: S.scope.slice() };
    return { r, row, total: [0, 1].map((p) => Object.values(row).reduce((t, v) => t + v[p], 0)) };
  }

   
   
  let opt = null, W = [];  
  const judge = (o) => { if (o !== opt) { opt = o; W = range(40).map(WORTH); } };
  const WORTH = (c) => 0.055 + (suit(c) === 3 ? 0.2 : 0) + (c === SETTE ? 1 : 0) + (opt.fifteen && !opt.setenta ? (kk(c) === 6 ? 0.4 : 0) : [0.06, 0, 0, 0, 0, 0.12, 0.3, 0, 0, 0][kk(c)]) + (opt.reBello && c === RE_BELLO ? 1 : 0) + (opt.napola && c >= 30 && c <= 32 ? 0.35 : 0) + (opt.settanta && kk(c) === 6 ? 0.1 : 0);
  const gain = (S, m) => (m.take.length ? W[m.c] + sum(m.take, (c) => W[c]) + (m.take.length === S.table.length && !aceSweep(S, m) && !(S.deck.length === 0 && S.hand[0].length + S.hand[1].length === 1) ? 1 : 0) : 0);
   
  const tally = (cards) => { const n = new Array(16).fill(0); n[0] = cards.length; for (const c of cards) n[VAL(c)]++; return n; };
   
  function chance(unseen, h, v) {
    const n = unseen[0], k = v > 0 && unseen[v]; if (!k || !h) return 0; if (n - k < h) return 1;
    let q = 1; for (let i = 0; i < h; i++) q *= (n - k - i) / (n - i); return 1 - q;
  }
   
 
  function danger(table, unseen, h, last) {
    if (!table.length || !h) return 0;
    const need = (v) => opt.fifteen ? 15 - v : v, all = need(sum(table, VAL)), sweep = all <= 10 && !last ? chance(unseen, h, all) : 0;
    let worst = 0; for (const t of table) worst = Math.max(worst, W[t] * chance(unseen, h, need(VAL(t))));
    if (opt.ace && !table.some((t) => kk(t) === 0)) worst = Math.max(worst, sum(table, (c) => W[c]) * chance(unseen, h, 1));  
    return sweep * 1.05 + worst * 0.75;
  }
  const sUnseen = (S, p) => { const seen = new Set([...S.hand[p], ...S.table, ...S.pile[0], ...S.pile[1]]); return range(40).filter((c) => !seen.has(c)); };
   
  function sQuick(S, p, m, unseen) {
    const after = m.take.length ? S.table.filter((t) => !m.take.includes(t)) : [...S.table, m.c], h = S.hand[1 - p].length, last = !S.deck.length && h <= 1 && S.hand[p].length <= 1;
    return gain(S, m) - (m.take.length ? 0 : W[m.c] * 0.3 + (m.c === SETTE ? 0.6 : 0)) - danger(after, unseen, h, last);
  }
   
 
  function sEasy(S, M) {
    const seen = M.filter((m) => m.take.length < 3 || m.take.length === S.table.length || rand() < 0.5), L = seen.some((m) => m.take.length) ? seen.filter((m) => m.take.length) : M;
    let best = null, bv = -Infinity;
    for (const m of L) { const v = (m.take.length ? gain(S, m) : -W[m.c]) + rand() * 0.4; if (v > bv) { bv = v; best = m; } }
    return best;
  }
   
  function sChoose(S, p, level) {
    judge(S.o || SOPT); const M = sMoves(S, p), unseen = sUnseen(S, p), un = tally(unseen);
    if (M.length === 1) return M[0];
    if (level===0) {
       
      const most=Math.max(...M.map(m=>m.take.length));
      return any(M.filter(m=>m.take.length===most));
    }
    if (level === 1) return sEasy(S, M);
    const quick = M.map((m) => sQuick(S, p, m, un));
    if (level === 2) return M[quick.indexOf(Math.max(...quick))];
     
     
    const o = 1 - p, h = S.hand[o].length;
    if ((opt.fifteen || level===4) && !S.deck.length) {
      const hand = S.hand.slice(); hand[o] = unseen;
      const values = M.map((m) => { const T = twin({ ...S, hand }); sPlay(T, p, m); return esExact(T, p); });
      return M[values.indexOf(Math.max(...values))];
    }
    const guesses = Array.from({ length: opt.fifteen ? (level===4?96:32) : level===4 ? 180 : 90 }, () => shuffle(unseen.slice()).slice(0, h));
    const all = tally(unseen.concat(S.hand[p]));
    let best = M[0], bv = -Infinity;
    M.forEach((m, i) => {
      let v = 0;
      for (const hand of guesses) {
        const T = { ...S, hand: [], deck: { length: S.deck.length }, table: S.table.slice(), pile: [[], []], scope: [0, 0], sweeps: [[], []] };
        T.hand[p] = S.hand[p].slice(); T.hand[o] = hand.slice(); const mine = gain(T, m); sPlay(T, p, m);
        if (!T.hand[o].length) { v += mine; continue; }
         
        const left = all.slice(); left[0] -= h + 1; left[VAL(m.c)]--; for (const c of hand) left[VAL(c)]--;
        let worst = -Infinity, reply = null;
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

   
   
   
   
   
   
  const TOPT = { target: 21, accusi: false, show: true };
  function tSets(h, drawn) {
    const sets = [];
    for (let s=0; s<4; s++) {
      const a = [0,1,2].map(k=>s*10+k);
      if (a.every(c=>h.includes(c))) sets.push(a);
    }
    for (let k=0; k<3; k++) {
      const a = h.filter(c=>kk(c)===k);
      if (a.length>=3) sets.push(a);
    }
    return drawn == null ? sets : sets.filter(a=>a.includes(drawn));
  }
  const tAccusi = h => sum(tSets(h),a=>a.length);
  function tDeclare(S,p,c) {
    for (const cards of tSets(S.hand[p],c)) {
      S.acc[p] += cards.length;
      (S.declarations ?? (S.declarations = [])).push({p,cards});
      for (const x of cards) if (!S.seen[p].includes(x)) S.seen[p].push(x);
    }
  }
  function tStart(first, o = {}) {
    const d = shuffle(range(40)), S = { g: 'tressette', o: { ...TOPT, ...o }, hand: [[], []], pile: [[], []], trick: [], first, lead: first, turn: first, deck: [], seen: [[], []], gone: [[0, 0, 0, 0], [0, 0, 0, 0]], last: -1, acc: [0, 0] };
    if (o.hr) {
      S.o.target = o.target ?? 41;
      S.o.show = true;
      for (let round=0; round<2; round++) for (const p of [first,1-first])
        for (let i=0; i<5; i++) S.hand[p].push(d.pop());
      S.deck = d;
      return S;
    }
    for (let i = 0; i < 10; i++) for (const p of [first, 1 - first]) S.hand[p].push(d.pop());
    S.deck = d; if (S.o.accusi) for (const p of [first,1-first]) tDeclare(S,p);
    return S;
  }
   

  function tPlay(S, p, c) {
    if (S.o.hr) {
      if (p !== S.turn || S.trick.length === 2 || !tLegal(S,p).includes(c)) return false;
      if (S.o.accusi && !S.pile[0].length && !S.pile[1].length) tDeclare(S,p);
    }
    S.hand[p].splice(S.hand[p].indexOf(c), 1); S.seen[p] = S.seen[p].filter((x) => x !== c);
    if (S.trick.length && suit(c) !== suit(S.trick[0][1])) S.gone[p][suit(S.trick[0][1])] = 1;  
    S.trick.push([p, c]); S.turn = 1 - p;
  }
  const tWinner = (S) => { const [[p1, a], [p2, b]] = S.trick; return suit(b) === suit(a) && TSTR[kk(b)] > TSTR[kk(a)] ? p2 : p1; };
  function tCollect(S) { const w = tWinner(S); S.pile[w].push(S.trick[0][1], S.trick[1][1]); S.trick = []; S.lead = S.turn = w; if (!S.hand[0].length && !S.hand[1].length && !S.deck.length) S.last = w; return w; }
   
  function tDraw(S) {
    const out = [];
    if (S.deck.length) for (const p of [S.lead, 1 - S.lead]) { const c = S.deck.pop(); S.hand[p].push(c); if (S.o.show) S.seen[p].push(c); else S.gone[p] = [0, 0, 0, 0]; if (!S.o.hr && S.o.accusi && kk(c)<3) tDeclare(S,p,c); out.push([p, c]); }
    return out;
  }
  const tOver = (S) => !S.trick.length && !S.deck.length && !S.hand[0].length && !S.hand[1].length;


   
  const tGone = (S) => { const out = [0, 0, 0, 0]; for (const x of S.pile) for (const c of x) out[suit(c)] |= 1 << TSTR[c % 10]; return out; };
   
 
  const tUp = [0, 0, 0, 0];
  function tCard(h, a, gone, noise, sets) {
    const n = h.length, led = a < 0 ? -1 : suit(a); let best = -1, bv = -Infinity, must = false;
    if (a < 0) { for (let s = 0; s < 4; s++) tUp[s] = gone[s]; for (let i = 0; i < n; i++) tUp[suit(h[i])] |= 1 << TSTR[h[i] % 10]; }
    else for (let i = 0; i < n; i++) if (suit(h[i]) === led) { must = true; break; }
    for (let i = 0; i < n; i++) {
      const c = h[i], s = suit(c), k = c % 10, r = TSTR[k]; let v;
      if (must && s !== led) continue;
      if (a < 0) v = tUp[s] >> r + 1 === 1023 >> r + 1 ? 2 + TTHIRD[k] : -TTHIRD[k] * 1.2 - r * 0.12;  
      else {
        const win = s === led && r > TSTR[a % 10], pts = TTHIRD[a % 10] + TTHIRD[k];
        v = win ? pts + 0.6 - r * 0.06 : -pts - r * 0.05;
      }
      if (sets && k < 3 && h.some((x) => x !== c && kk(x) < 3 && (kk(x) === k || suit(x) === s))) v -= 0.7;
      if (noise) v += rand() * noise;
      if (v > bv) { bv = v; best = c; }
    }
    return best;
  }
  const tQuick = (S, p) => tCard(S.hand[p], S.trick.length ? S.trick[0][1] : -1, tGone(S), 0, !S.o.hr && S.o.accusi && S.deck.length);
   
  const tEasy = (S, p) => tCard(S.hand[p], S.trick.length ? S.trick[0][1] : -1, [0, 0, 0, 0], 3);
   
  function tGuess(S, p) {
    const o = 1 - p, known = new Set([...S.hand[p], ...S.pile[0], ...S.pile[1], ...S.trick.map((x) => x[1]), ...S.seen[o]]);
    const u = range(40).filter((c) => !known.has(c));
    return () => {
      shuffle(u); const other = S.seen[o].slice(), deck = [], full = S.hand[o].length;
      for (const c of u) (other.length < full && !S.gone[o][suit(c)] ? other : deck).push(c);
      while (other.length < full) other.push(deck.pop());
      const hand = []; hand[p] = S.hand[p]; hand[o] = other; return { ...S, hand, deck };
    };
  }
   
  function tRoll(W, p, c, before) {
    const hand = [W.hand[0].slice(), W.hand[1].slice()], deck = W.deck.slice(), gone = before.slice(), sets = !W.o.hr && W.o.accusi;
    let q = p, a = W.trick.length ? W.trick[0][1] : -1, net = 0;
    for (;;) {
      hand[q].splice(hand[q].indexOf(c), 1);
      if (a < 0) { a = c; q = 1 - q; }
      else {
        if (suit(c) !== suit(a) || TSTR[c % 10] < TSTR[a % 10]) q = 1 - q;
        const v = TTHIRD[a % 10] + TTHIRD[c % 10]; net += q === p ? v : -v;
        gone[suit(a)] |= 1 << TSTR[a % 10]; gone[suit(c)] |= 1 << TSTR[c % 10]; a = -1;
        if (deck.length) for (const o of [q, 1 - q]) {
          const d = deck.pop(); hand[o].push(d);
          if (sets && kk(d) < 3) for (const x of tSets(hand[o], d)) net += o === p ? 3 * x.length : -3 * x.length;
        }
        else if (!hand[q].length) return net + (q === p ? 3 : -3);
      }
      c = tCard(hand[q], a, gone, 0.6, sets && deck.length);
    }
  }
  function tExact(T, p) {
    if (T.trick.length === 2) { const U = twin(T); tCollect(U); return tExact(U, p); }
    if (!T.hand[T.turn].length) return tThirds(T, p) - tThirds(T, 1 - p);
    const me = T.turn === p; let best = me ? -Infinity : Infinity;
    for (const c of tLegal(T, T.turn)) { const U = twin(T); tPlay(U, T.turn, c); const v = tExact(U, p); best = me ? Math.max(best, v) : Math.min(best, v); }
    return best;
  }
  function tChoose(S, p, level) {
    const L = tLegal(S, p); if (L.length === 1) return L[0];
    if (S.o.hr && level === 1) {
      const cost = c => 10*TTHIRD[kk(c)]+TSTR[kk(c)];
      return L.reduce((a,b) => cost(a) <= cost(b) ? a : b);
    }
    if (level < 3) return level === 1 ? tEasy(S, p) : tQuick(S, p);
    const deal = tGuess(S, p), M = lead(L, tQuick(S, p)), gone = tGone(S);
    if (S.deck.length || S.hand[0].length + S.hand[1].length > (level===4 ? 10 : 8)) return M[race(M.length, deal, (W, i) => tRoll(W, p, M[i], gone), level===4 ? 256 : 96)];
    const v = M.map((c) => { const T = twin(deal()); tPlay(T, p, c); return tExact(T, p); });
    return M[v.indexOf(Math.max(...v))];
  }

   
   
   
   
   
  const su = (c) => Math.floor(c / 13), rk = (c) => c % 13, J = 10;
  const PF = {
     
    pisti: { hand: 4, worth: (c) => (rk(c) === J || rk(c) === 0 ? 1 : 0) + (c === 27 ? 2 : 0) + (c === 48 ? 3 : 0) },
     
    xeri: { hand: 6, worth: (c) => (rk(c) === 0 || rk(c) >= 9 ? 1 : 0) + (c === 48 || c === 27 ? 1 : 0) },
  };
  const FOPT = { pisti: { players: 4, target: 151, jackPisti: 20 }, xeri: { target: 151, jackXeri: 20, lastNo: false } };
  const FW = { pisti: range(52).map(PF.pisti.worth), xeri: range(52).map(PF.xeri.worth) };
  function fStart(game, first, o = {}) {
    const C = PF[game], top = (t) => t[t.length - 1];
    for (;;) {
      const S = { g: game, o: { ...FOPT[game], ...o }, hand: [[], []], pile: [[], []], table: [], down: 0, hid: [], bottom: -1, deck: shuffle(range(52)), scope: [0, 0], bonus: [0, 0], sweeps: [[], []], last: -1, first, turn: first };
      const hands = () => { for (let i = 0; i < C.hand; i++) for (const p of [first, 1 - first]) S.hand[p].push(S.deck.pop()); };
      if (game === 'pisti') {
         
        if (rk(S.deck[0]) === J) { const i = S.deck.findIndex((c) => rk(c) !== J); [S.deck[0], S.deck[i]] = [S.deck[i], S.deck[0]]; }
        S.bottom = S.deck[0];
         
         
        for (let i = 0; i < 4; i++) S.table.push(S.deck.pop());
        S.down = 3; while (rk(top(S.table)) === J && S.down > 0) { S.table.push(S.table.splice(S.down - 1, 1)[0]); S.down--; }
        if (rk(top(S.table)) === J) continue;
        S.hid = S.table.slice(0, S.down);
        S.n = S.o.players === 4 ? 4 : 2;
        S.hand = range(S.n).map(()=>[]);
        fDeal(S); return S;
      }
       
       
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
   
 
  function fBonus(S, c) {
    const t = S.table; if (t.length !== 1 || rk(c) !== rk(t[0])) return 0;
    if (!S.deck.length && sum(S.hand,h=>h.length)===1 && (S.g === 'pisti' || S.o.lastNo)) return 0;
    return rk(c) === J ? (S.g === 'pisti' ? S.o.jackPisti : S.o.jackXeri) || 20 : 10;
  }
   
  function fPlay(S, p, m) {
    const b = m.take.length ? fBonus(S, m.c) : 0;
    S.hand[p].splice(S.hand[p].indexOf(m.c), 1); S.turn = (p+1)%S.hand.length;
    if (!m.take.length) { S.table.push(m.c); return false; }
    p %= 2;
    if (S.down) S.peek = p;
    S.pile[p].push(m.c, ...S.table); S.table = []; S.down = 0; S.last = p;
    if (!b) return false;
    S.scope[p]++; S.bonus[p] += b; S.sweeps[p].push(m.c); return true;
  }
  function fDeal(S) {
    const out = [], n=S.hand.length;
    for (let i=0; i<PF[S.g].hand*n; i++) {
      const p=(S.first+i)%n, c=S.deck.pop();
      S.hand[p].push(c); out.push([p,c]);
    }
    return out;
  }
  function fSweepUp(S) { const left = S.table.splice(0); if (S.last >= 0) S.pile[S.last].push(...left); S.down = 0; return left; }
  function fScore(S) {
    const W = FW[S.g], n = S.pile.map((x) => x.length), most = n[0] > n[1] ? [3, 0] : n[1] > n[0] ? [0, 3] : [0, 0];
    const row = { cards: most, points: S.pile.map((x) => sum(x, (c) => W[c])), scope: S.bonus.slice() };
    return { r: { cards: n }, row, total: [0, 1].map((p) => row.cards[p] + row.points[p] + row.scope[p]) };
  }
  const fCopy = (S) => ({ ...S, hid: S.hid.slice(), hand: [S.hand[0].slice(), S.hand[1].slice()], pile: [S.pile[0].slice(), S.pile[1].slice()], table: S.table.slice(), deck: S.deck.slice(), scope: S.scope.slice(), bonus: S.bonus.slice(), sweeps: [S.sweeps[0].slice(), S.sweeps[1].slice()] });
   
  function fUnseen(S, p) {
    const seen = new Array(52).fill(false), out = [];
    for (const c of S.hand[p]) seen[c] = true;
    for (const x of S.pile) for (const c of x) seen[c] = true;
    for (let i = S.down; i < S.table.length; i++) seen[S.table[i]] = true;
    if (S.bottom >= 0) seen[S.bottom] = true;
    if (S.peek !== p%2) for (const c of S.hid) seen[c] = false;
    for (let c = 0; c < 52; c++) if (!seen[c]) out.push(c);
    return out;
  }
  const rankCount = (cards) => { const n = new Array(13).fill(0); for (const c of cards) n[rk(c)]++; return n; };
   
 
  function fQuick(S, p, m, un, u) {
    const W = FW[S.g], h = S.hand[(p+1)%S.hand.length].length, t = S.table, pts = sum(t.slice(S.down), (c) => W[c]) + W[m.c];
    if (m.take.length) { const b = fBonus(S, m.c); return pts + (t.length + 1) * 0.12 + b - (rk(m.c) === J && t.length < 3 && !b ? 1.2 : 0); }
    const risk = (k) => (h && u ? 1 - Math.pow(1 - Math.min(1, k / u), h) : 0), jack = rk(m.c) === J, same = un[rk(m.c)];
    const lone = t.length ? 0 : risk(same) * (jack ? (S.g === 'pisti' ? S.o.jackPisti : S.o.jackXeri) || 20 : 10);
    return -(pts + (t.length + 1) * 0.12) * Math.min(1, risk(same) + (jack ? 0 : risk(un[J]))) - lone - W[m.c] * 0.3 - (jack ? 1.5 : 0);
  }
   
  function fPolicy(S, p) {
    const M = fMoves(S, p); if (M.length === 1) return M[0];
    const unseen = fUnseen(S, p), un = rankCount(unseen); let best = M[0], bv = -Infinity;
    for (const m of M) { const v = fQuick(S, p, m, un, unseen.length); if (v > bv) { bv = v; best = m; } }
    return best;
  }
   
  function fSample(S, p, unseen) {
    const o = 1-p, T = fCopy(masked(S,o)), pool = shuffle(unseen.slice());
    const bottom = S.bottom >= 0 && !S.deck.length && o !== S.first &&
      !S.table.includes(S.bottom) && !S.pile.some(pile => pile.includes(S.bottom));
     
    let k = S.peek === p ? 0 : S.hid.length;
    if (k) T.hid = pool.slice(0,k);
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
   
  function fRoll(T, p) {
    for (;;) { if (sEmpty(T)) { if (!T.deck.length) break; fDeal(T); } const q = T.turn; fPlay(T, q, fPolicy(T, q)); }
    return fLead(T, p);
  }
   
 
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
   
 
  function fEasy(S, M) {
    const W = FW[S.g], n = S.table.length, pts = sum(S.table.slice(S.down), (c) => W[c]); let best = null, bv = -Infinity;
    for (const m of M) {
      const jack = rk(m.c) === J, b = m.take.length ? fBonus(S, m.c) : 0;
      const v = (m.take.length ? (jack && !b ? pts + n * 0.4 - 1 : 9 + b) : -W[m.c] - (jack ? 4 : 0)) + rand() * 3;
      if (v > bv) { bv = v; best = m; }
    }
    return best;
  }
  const FCFG = { guesses: 0, exact: true, blend: 0 };
  function fChoose(S, p, level) {
    const M = fMoves(S, p); if (M.length === 1) return M[0];
    if (level === 1) return fEasy(S, M);
    if (level < 3) {  
      const seen = new Set([...S.hand[p], ...S.table.slice(S.down), ...(S.bottom >= 0 && S.deck.length ? [S.bottom] : [])]), unseen = range(52).filter((c) => !seen.has(c));
      const un = rankCount(unseen), v = M.map((m) => fQuick(S, p, m, un, unseen.length)); return M[v.indexOf(Math.max(...v))];
    }
     
     
    if (S.n===4) return fPolicy(S,p);
    const unseen = fUnseen(S, p), un = rankCount(unseen), t = M.map((m) => FCFG.blend * fQuick(S, p, m, un, unseen.length));
    if (!S.deck.length && FCFG.exact) {  
      for (let k = 0; k < (S.hid.length ? 12 : 1); k++) { const D = fSample(S, p, unseen); M.forEach((m, i) => { const T = fCopy(D); fPlay(T, p, m); t[i] += fExact(T, p, -Infinity, Infinity) / 12; }); }
    } else if (FCFG.guesses) { for (let k = 0; k < FCFG.guesses; k++) { const D = fSample(S, p, unseen); M.forEach((m, i) => { const T = fCopy(D); fPlay(T, p, m); t[i] += fRoll(T, p) / FCFG.guesses; }); } }
    else return fPolicy(S, p);
    return M[t.indexOf(Math.max(...t))];
  }
   
  const dsu = c => c < 36 ? Math.floor(c / 9) : Math.floor((c-36)/4);
  const dk = c => c < 36 ? c % 9 : c % 4 - 4;
  const dLow = S => S.o.pack === 52 ? 36 + S.ts*4 : S.ts*9 + (S.o.pack === 24 ? 3 : 0);
  const dBeats = (d, a, ts) => dsu(d) === dsu(a) ? dk(d) > dk(a) : dsu(d) === ts;
  const dCards = S => S.table.flat().filter(c => c >= 0);
  const dDef = S => S.def ?? 1-S.att;
  const dMax = S => S.o.five && !S.round ? 5 : 6;
   
  function dNext(S, seat) {
    const n = S.hand.length;
    for (let i=1; i<=n; i++) {
      const slot = (seat+i)%n;
      if (S.hand[slot].length) return [slot,slot];
      if (S.o.pairs) return [(slot+2)%4,slot];
    }
    return [seat,seat];
  }
  function dStart(first, options = {}) {
    const o = {swap:true, players:2, pack:36, ...options};
    if (o.players !== 4) o.pairs = false;
    if (o.players > 4 && o.pack === 24) o.pack = 36;
    const d = shuffle(range(o.pack === 52 ? 52 : 36).filter(c=>o.pack !== 24 || dk(c)>=3));
    const seats = range(o.players);
    const S = {g:'durak', o, hand:seats.map(()=>[]), deck:d, trump:d[0], ts:dsu(d[0]),
      table:[], out:[], phase:'attack', round:0, six:-1, swapped:-1, known:seats.map(()=>[]), res:null};
    for (let i=0; i<6; i++) for (const p of seats) S.hand[p].push(d.pop());
    if (!d.length) S.known.at(-1).push(S.trump);
    if (first < 0 || first >= o.players) {
      const low = S.hand.map(h=>Math.min(99,...h.filter(c=>dsu(c)===S.ts).map(dk)));
      first = Math.min(...low)===99 ? Math.floor(rand()*o.players) : low.indexOf(Math.min(...low));
    }
    S.first = S.att = S.turn = first;
    S.def = S.slot = (first+1)%o.players;
    S.limit = dMax(S);
    S.six = S.hand.findIndex(h=>h.includes(dLow(S)));
    dSwap(S);
    return S;
  }
  function dSwap(S) {
    const six = dLow(S);
    if (!S.o.swap || S.six < 0 || S.trump === six || !S.deck.length || S.deck[0] !== S.trump || !S.hand[S.six].includes(six)) return;
    const h = S.hand[S.six]; h[h.indexOf(six)] = S.trump; S.known[S.six].push(S.trump); S.deck[0] = six; S.trump = six; S.swapped = S.six;
  }
  function dMoves(S) {
    if (S.res != null) return [];
    const h = S.hand[S.turn];
    if (S.phase === 'defend') {
      const open = S.table.filter(pair=>pair[1]<0), moves = [];
      for (const [a] of open) for (const c of h) if (dBeats(c,a,S.ts))
        moves.push(open.length===1 ? {c} : {c,against:a});
      if (S.o.transfer && open.length===S.table.length) {
        const [q] = dNext(S,S.slot ?? S.turn);
        const capacity = q===S.turn ? 0 : Math.min(dMax(S),S.hand[q].length);
        for (const c of h) if (dk(c)===dk(open[0][0])) {
          if (capacity>open.length) moves.push({c,pass:true});
          if (capacity>=open.length && S.o.ticket && dsu(c)===S.ts && S.shown!==c) moves.push({c,show:true});
        }
      }
      return [...moves,{take:true}];
    }
    if (!S.table.length) return h.map(c=>({c}));
    const ranks = new Set(dCards(S).map(dk));
    const add = S.table.length < S.limit && (S.phase!=='throw' || S.o.after!==false);
    return [...(add ? h.filter(c=>ranks.has(dk(c))).map(c=>({c})) : []),{done:true}];
  }
  function dPlay(S,m) {
    const p = S.turn, def = dDef(S), n = S.hand.length;
    if (m.c !== undefined) {
      if (m.show) {
        S.shown = m.c;
        if (!S.known[p].includes(m.c)) S.known[p].push(m.c);
      } else {
        S.hand[p].splice(S.hand[p].indexOf(m.c),1);
        S.known[p] = S.known[p].filter(x=>x!==m.c);
      }
      if (m.pass || m.show) {
        if (m.pass) S.table.push([m.c,-1]);
        S.origin ?? (S.origin = S.att);
        S.att = p;
        [S.def,S.slot] = dNext(S,S.slot ?? p);
        S.turn = S.def;
        S.limit = Math.min(dMax(S),S.hand[S.def].length);
      } else if (S.phase==='defend') {
        S.table.find(([a,b])=>b<0 && (m.against==null || a===m.against))[1] = m.c;
        if (S.table.every(pair=>pair[1]>=0)) { S.phase='attack'; S.turn=S.att; }
      } else {
        S.table.push([m.c,-1]);
        if (S.phase==='attack') { S.phase='defend'; S.turn=def; }
      }
      return [];
    }
    if (m.take) { S.phase='throw'; S.turn=S.att; return []; }
     
    if (S.table.length<S.limit && !(S.phase==='throw' && S.o.after===false)) {
      for (let q=(p+1)%n; q!==S.att; q=(q+1)%n) {
        if (q===def || !S.hand[q].length || (S.o.pairs && q%2===def%2)) continue;
        S.turn=q;
        if (dMoves(S).length>1) return [];
      }
    }
    const all=dCards(S), took=S.phase==='throw', a=S.origin ?? S.att, drawn=[];
    if (S.history) S.history.push({a:S.att,def,took,cards:S.table,shown:S.shown});
    S.table=[]; delete S.origin; delete S.shown;
    if (took) { S.hand[def].push(...all); S.known[def].push(...all); } else S.out.push(...all);
    const order=range(n).map(i=>(a+i)%n);
    if (a!==def) order.push(...order.splice(order.indexOf(def),1));
    for (const q of order) while (S.hand[q].length<6 && S.deck.length) {
      const c=S.deck.pop(), h=S.hand[q];
      h.push(c);
      if (c===dLow(S)) { S.six=q; dSwap(S); }
      drawn.push([q,h.at(-1)]);
    }
    S.round=(S.round||0)+1;
    S.phase='attack';
    if (!S.deck.length) {
      const left=order.filter(q=>S.hand[q].length);
      if (!left.length) S.res=-1;
      else if (S.o.pairs ? left.every(q=>q%2===left[0]%2) : left.length===1) S.res=left[0];
    }
    if (S.res===null) {
       
       
      if (S.o.transfer && !S.deck.length && !S.search) {
        const key=S.hand.map(h=>h.slice().sort((x,y)=>x-y).join(',')).join('|')+';'+def;
        if (!took) S.positions=[];
        S.positions ?? (S.positions = []);
        S.repeat=S.positions.includes(key);
        if (!S.repeat) S.positions.push(key);
      }
      const slot=S.slot ?? def;
       
      const [next,seat]=!took && S.hand[def].length ? [def,slot] : !took && S.o.pairs ? [(def+2)%4,slot] : dNext(S,slot);
      S.att=S.turn=next;
      [S.def,S.slot]=dNext(S,seat);
      S.limit=Math.min(6,S.hand[S.def].length);
    }
    return drawn;
  }
   
   
  const dVal = (S,c) => dk(c) + (dsu(c)===S.ts ? 14 : 0);
  function dQuick(S,easy=false) {
    const M=dMoves(S), h=S.hand[S.turn], late=S.deck.length<=4;
    const cost=m=>dVal(S,m.c)+(easy ? rand()*11 : 0);
    const cards=M.filter(m=>m.c!=null).map(m=>[m,cost(m)]).sort((a,b)=>a[1]-b[1]).map(x=>x[0]);
    if (S.phase==='defend') {
      const pass=!S.repeat && cards.find(m=>m.pass), show=!S.repeat && cards.find(m=>m.show);
      const beat=cards.find(m=>!m.pass && !m.show), pile=S.table.length;
      if (pass && !S.deck.length && h.length===1) return pass;
      if (pass && dsu(pass.c)!==S.ts && (!beat || pile>1 || cost(pass)<=cost(beat)+1)) return pass;
      if (show && (!beat || pile>1 || dsu(beat.c)===S.ts || dk(beat.c)>4)) return show;
      if (pass && (!beat || pile>1 && dsu(beat.c)===S.ts)) return pass;
      if (!beat) return {take:true};
      const k=dk(beat.c);
      if (easy && dsu(beat.c)===S.ts && h.length>1) return k>=5 && rand()<.65 ? {take:true} : beat;
      return dsu(beat.c)!==S.ts || late || k<=3 || pile>=3 || (pile>=2 && k<=5) ? beat : {take:true};
    }
    if (!S.table.length) {
      if (easy) return cards[0];
      const lead=c=>dVal(S,c)-.7*h.filter(x=>dk(x)===dk(c)).length;
      return cards.sort((x,y)=>lead(x.c)-lead(y.c))[0];
    }
    if (!S.deck.length && h.length===1 && cards.length) return cards[0];
    if (easy && rand()<.22) return {done:true};
    return cards.find(({c})=>dsu(c)!==S.ts ? late || dk(c)<=(easy ? 7 : S.phase==='throw' ? 5 : 3) :
      !S.deck.length && (S.phase!=='throw' || dk(c)<=3)) || {done:true};
  }
  const dKey = (S) => `${S.hand[0].slice().sort((a, b) => a - b)}|${S.hand[1].slice().sort((a, b) => a - b)}|${S.table.join(';')}|${S.phase}${S.att}${S.turn}${S.limit}|${S.shown}|${S.origin}|${!S.round}`;
  const dCopy = (S) => ({ ...S, history:null, search:true, hand: [S.hand[0].slice(), S.hand[1].slice()], table: S.table.map((x) => x.slice()), deck: [], out: [], known: [[],[]] });
   
  function dExact(S, p, memo, budget, depth=0) {
    if (S.res !== null) return S.res === -1 ? 0 : S.res === p ? -1 : 1;
    if (budget.n-- <= 0 || depth>=180) throw budget;
    const key = dKey(S); if (memo.has(key)) return memo.get(key);
     
    memo.set(key,0);
    const me = S.turn === p; let best = me ? -2 : 2;
    const M = dMoves(S).sort((x, y) => (x.c === undefined ? 99 : dVal(S, x.c)) - (y.c === undefined ? 99 : dVal(S, y.c)));
    for (const m of M) { const T = dCopy(S); dPlay(T, m); const v = dExact(T, p, memo, budget, depth+1); if (me ? v > best : v < best) best = v; if (best === (me ? 1 : -1)) break; }
    memo.set(key, best); return best;
  }
  function dChoose(S, p, level) {
    const M = dMoves(S); if (M.length === 1) return M[0];
    if (level===0) {
       
      return M.filter(m=>m.c!=null).sort((a,b)=>dk(a.c)-dk(b.c))[0] || M[0];
    }
    if (level === 1 || S.repeat) return dQuick(S,level===1);
    if (level >= 3 && !S.deck.length && S.hand.length===2) {  
      if (level===4) {
        const seen=new Set([...S.out,...dCards(S),...S.hand[p]]);
        const hand=S.hand.slice();
        hand[1-p]=range(36).filter(c=>!seen.has(c));
        S={...S,hand};
      }
      const memo = new Map(), budget = { n: level===4 ? 48000 : 8000 }, quick = dQuick(S);
      try {
        let best = null, bv = -2;
        for (const m of [quick, ...M]) { const T = dCopy(S); dPlay(T, m); const v = dExact(T, p, memo, budget); if (v > bv) { bv = v; best = m; } if (bv === 1) break; }
        return best;
      } catch (x) { if (x !== budget) throw x; }
    }
    return dQuick(S);
  }
   
   
   
   
   
   
  const er = (c) => (c >= 52 ? -1 : c % 13), es = (c) => (c >= 52 ? -1 : c / 13 | 0), JOKER = (c) => c >= 52;
  const R2 = 1, R3 = 2, R4 = 3, R5 = 4, R7 = 6, R8 = 7, R9 = 8, R10 = 9, RJ = 10, RQ = 11, RK = 12, RA = 0;
   
   
  function oneCounter(S, c) {
    const t = top(S);
    if (t === 53) return false;
    if (c === 53) return true;
    if (t === 52) return false;
    if (c === 52) return true;
    if (er(t) === R2) return er(c) === R2 || (er(c) === RA && (S.o.anyAce || es(c) === es(t)));
    return er(c) === RA && !(t === 0 && S.o.spade);
  }
  const EG = {
    maubr: { cards: 52, hand: 7, start: 'inactive', wild: c => er(c) === RJ,
      draw: c => er(c) === R7 ? 3 : 0, counter: (S,c) => er(c) === R7, again: c => er(c) === RA },
    huit: { cards: 52, hand: 8, start: 'bury', special: c => [RA,R2,R7,R8,RJ].includes(er(c)),
      wild: c => er(c) === R8, draw: c => er(c) === R2 ? 2 : 0,
      counter: (S,c) => S.o.aces && er(top(S)) === RA && [RA,R8].includes(er(c)), again: c => er(c) === RJ },
    vriatter: { cards: 52, hand: 7, start: 'inactive', wild: c => er(c) === R8, draws: 3 },
    onecard: { cards: 54, hand: 7, start: 'bury', jokerAny: true,
      special: c => JOKER(c) || [RA,R2,R7,RJ,RQ,RK].includes(er(c)),
      wild: c => er(c) === R7, matchedWild: true, counter: oneCounter,
      draw: c => c === 53 ? 7 : c === 52 ? 5 : er(c) === RA ? 3 : er(c) === R2 ? 2 : 0,
      again: c => [RJ,RK].includes(er(c)) },
    prsi: { cards: 32, hand: 4, wild: c => er(c) === RQ, counter: (S, c) => er(c) === R7, wait: c => er(c) === RA },
    pisyedili: { cards: 52, hand: 7, start: 'clubs', wild: (c) => er(c) === RJ, notOnWild: true, counter: (S, c) => er(c) === R7 },
     
     
    vandatta: { cards: 52, hand: 7, start: 'plain', wild: c => er(c) === R8, multi: true,
      again: c => er(c) === RA, gift: c => er(c) === RA, draws: 3 },
    crazy8: { cards: 52, hand: 7, start: 'apply', wild: (c) => er(c) === R8, draw: (c) => (er(c) === R2 ? 2 : 0), counter: (S, c) => er(c) === R2, again: (c) => er(c) === RQ, wildOnDraw: false },
     
     
    maumau: { cards: 32, hand: 5, start: 'inactive', wild: (c) => er(c) === RJ, notOnWild: true, draw: (c) => (er(c) === R7 ? 2 : 0), counter: (S, c) => er(c) === R7, again: (c) => er(c) === R8 },
     
     
     
    makao: { cards: 52, hand: 5, start: 'bury', special: (c) => [RA, R2, R3, R4, RJ, RQ].includes(er(c)) || c === 12 + 13 || c === 12, wild: (c) => er(c) === RA, draw: (c) => (er(c) === R2 ? 2 : er(c) === R3 ? 3 : c === 25 || c === 12 ? 5 : 0), counter: (S, c) => (er(c) === R2 || er(c) === R3 || c === 25 || c === 12) && (es(c) === es(top(S)) || er(c) === er(top(S)) || (er(c) >= RK && er(top(S)) >= RK)), wait: (c) => er(c) === R4, demand: (c) => er(c) === RJ, queen: true, multi: true },
     
     
    pesten: { cards: 54, hand: 7, start: 'bury', special: (c) => JOKER(c) || [R2, R7, R8, RJ, RK].includes(er(c)), wild: (c) => er(c) === RJ, jokerAny: true, draw: (c) => (JOKER(c) ? 5 : er(c) === R2 ? 2 : 0), counter: (S, c) => JOKER(c) || er(c) === R2, again: (c) => [R7, R8, RK].includes(er(c)), newSuit: true },
     
     
    agonia: { cards: 52, hand: 7, start: 'bury', special: (c) => [RA, R7, R8, R9].includes(er(c)), wild: (c) => er(c) === RA, notOnWild: true, draw: (c) => (er(c) === R7 ? 2 : 0), counter: (S, c) => er(c) === R7, again: (c) => er(c) === R8 || er(c) === R9, noFinish: (c) => [RA, R7, R8, R9].includes(er(c)), points: (c) => (er(c) === RA ? 11 : er(c) >= RJ ? 10 : er(c) + 1) },
     
     
     
    macao: { cards: 54, hand: 5, start: 'bury', special: (c) => JOKER(c) || [RA, R2, R3, R4, RK].includes(er(c)), wild: (c) => er(c) === RA, jokerAny: true, draw: (c) => (c === 52 ? 5 : c === 53 ? 10 : er(c) === R2 ? 2 : er(c) === R3 ? 3 : er(c) === RK ? 5 : 0), counter: (S, c) => JOKER(c) || [R2, R3, RK].includes(er(c)), wait: (c) => er(c) === R4, multi: true },
  };
   
  for (const G of Object.values(EG)) for (const k of ['wild', 'draw', 'again', 'wait', 'demand', 'noFinish']) if (G[k]) { const t = range(54).map((c) => G[k](c)); G[k] = (c) => t[c]; }
  const EOPT = {
    maubr: { stack: true, repeat: false }, huit: { aces: false }, vriatter: { firstSuit: false },
    onecard: { spade: true, anyAce: false, limit: true },
    prsi: { red: false }, pisyedili: { deals: 3, auto: false, tuzla: false }, crazy8: {}, maumau: { stack: true }, makao: { stack: true }, pesten: { stack: true, freeJack:false }, agonia: { target: 50 }, macao: {} };
  const top = (S) => S.pile[S.pile.length - 1];
  const eSuit = (S) => (S.suit >= 0 ? S.suit : es(top(S)));
  function eStart(game, first, o = {}, match, pack) {
    const G = EG[game], ids = G.cards === 32 ? range(52).filter((c) => er(c) === RA || er(c) >= R7) : range(G.cards);
    const S = { g: game, o: { ...EOPT[game], ...o }, hand: [[], []], deck: pack || shuffle(ids), pile: [], suit: -1, suitBy: -1, draw: 0, wait: 0, waiter: -1, demand: -1, demandLeft: 0, turn: first, first, phase: 'play', more: -1, res: -1, drawnCard: -1, turns: 0 };
    for (let i = 0; i < (S.o.hand || G.hand); i++) for (const p of [first, 1 - first]) if (!match || i < G.hand - match[p]) S.hand[p].push(S.deck.pop());
    S.lack = S.hand.map((h) => [[h.length, []]]);
    if (G.start === 'clubs') return Object.assign(S, { opening: 2, missed: false, deal: 1 });
     
     
    let c = S.deck.pop();
    if (G.start === 'bury') while (G.special(c) && !(game === 'huit' && !S.o.aces && er(c) === R7)) { S.deck.unshift(c); c = S.deck.pop(); }
    S.pile.push(c);
    if (G.start === 'apply') {
      if (G.wild(c)) S.suit = es(c);  
      if (G.draw(c)) S.draw = G.draw(c);
      if (G.again(c)) S.turn = 1 - first;  
    }
    return S;
  }
   
  function eFits(S, c) {
    const G = EG[S.g], t = top(S);
    if (S.opening) return es(c) === 2;
    if (S.phase === 'more') return er(c) === S.more;
    if (S.draw > 0) return !!G.counter && S.o.stack !== false && G.counter(S, c);
    if (S.wait > 0 && S.turn === S.waiter && !G.wait?.(c)) return false;
    if (S.demand >= 0) return er(c) === S.demand || er(c) === RJ;
    if (JOKER(c)) return !!G.jokerAny;
    if (JOKER(t)) return true;
    if (G.queen && (er(c) === RQ || er(t) === RQ)) return true;
    if (S.g==='pesten' && er(c)===RJ && S.o.freeJack===false) return es(c)===eSuit(S);
    if (S.g === 'vriatter' && S.o.firstSuit && S.turns < 2) return es(c) === es(t) && !G.wild(c);
    if (!G.matchedWild && G.wild(c) && S.g !== 'makao') return !(G.notOnWild && G.wild(t) && (S.suit >= 0 || G.start === 'clubs'));
    return es(c) === eSuit(S) || er(c) === er(t);
  }
   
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
  function eTake(S, p, n) {
    const got = [];
    for (let i = 0; i < n; i++) {
      eRefill(S);
      if (!S.deck.length) break;
      const c = S.deck.pop();
      S.hand[p].push(c);
      got.push([p, c]);
    }
    if (S.lack && got.length) S.lack[p].push([got.length, []]);
    if (S.g === 'onecard' && S.o.limit && S.hand[p].length >= 20) {
      S.res = 1 - p;
      S.bust = true;
    }
    return got;
  }
   
 
  function eNote(S, p, played = -1) {
    const L = S.lack[p], whot = S.g === 'whot', wild = whot ? (c) => wn(c) === 20 : EG[S.g].wild, fits = whot ? wFits : eFits;
    if (played >= 0) { let i = L.length - 1; while (i > 0 && L[i][1].includes(played)) i--; if (L[i] && !--L[i][0]) L.splice(i, 1); return; }
    const not = range(54).filter((c) => !wild(c) && fits(S, c));
    for (const g of L) for (const c of not) if (!g[1].includes(c)) g[1].push(c);
  }
   
  function eGuess(S, o, unseen) {
    const pool = shuffle(unseen.slice()), n = S.hand[o].length, hand = [];
    if (S.lack) for (const [k, not] of S.lack[o]) for (let i = 0; i < k && hand.length < n; i++) { const j = pool.findIndex((c) => !not.includes(c)); hand.push(...pool.splice(Math.max(0, j), 1)); }
    while (hand.length < n && pool.length) hand.push(pool.pop());
    return { hand, deck: pool };
  }
   
 
  function ahead(S, p, moves, first, unseen, play, rule, value) {
    const same = (m) => m.c === first.c && (m.suit ?? -1) === (first.suit ?? -1) && (m.demand ?? -1) === (first.demand ?? -1), o = 1 - p;
    const at = moves.findIndex(same); if (at > 0) moves.unshift(moves.splice(at, 1)[0]);
    if (moves.length === 1) return moves[0];
    const pile = S.deck.length > 24 ? S.pile.slice(-1) : S.pile;  
    return moves[race(moves.length, () => { const { hand, deck } = eGuess(S, o, unseen), D = { ...S, lack: null, hand: [], deck, pile }; D.hand[p] = S.hand[p]; D.hand[o] = hand; return D; }, (D, i) => {
      const T = { ...D, hand: [D.hand[0].slice(), D.hand[1].slice()], deck: D.deck.slice(), pile: D.pile.slice() }; play(T, moves[i]);
      for (let n = 0; T.res < 0 && n < 60; n++) play(T, rule(T, T.turn));
      return value(T);
    }, Math.min(160, Math.ceil(960 / moves.length)), 0.7)];  
  }
   
  const out = (p) => (T) => (T.res === p ? 30 : T.res === 1 - p ? -30 : T.hand[1 - p].length - T.hand[p].length);
   
 
  function ePlay(S, m) {
    const G = EG[S.g], p = S.turn, o = 1 - p; let got = [];
    if (S.lack && (m.draw || m.take || m.wait)) eNote(S, p);
    const end = (again) => {
      if (G.draws) S.taken = 0;
      S.phase = 'play'; S.more = -1; S.drawnCard = -1; S.turns++; if (!again) S.turn = o;
      if (S.demand >= 0 && --S.demandLeft <= 0) S.demand = -1;
      if (S.g === 'makao' && S.suit >= 0 && S.turn === S.suitBy) S.suit = -1;  
    };
    if (m.draw) {
      got = eTake(S, p, 1);
      if (S.g === 'onecard' || (S.g === 'maubr' && !S.o.repeat)) { end(false); return got; }
      if (got.length && eFits(S, got[0][1])) { S.phase = 'drawn'; S.drawnCard = got[0][1]; return got; }
      if (S.g === 'maubr' && S.o.repeat && got.length) return got;
      if (G.draws && got.length && (S.taken = (S.taken || 0) + 1) < G.draws) return got;
      end(false); return got;
    }
    if (m.pass || m.done) { end(m.done && G.gift?.(top(S))); return []; }
    if (m.take) {
      const n = S.g === 'onecard' && S.o.limit ? Math.min(S.draw,20-S.hand[p].length) : S.draw;
      got = eTake(S, p, n);
      S.draw = 0;
      end(S.g === 'agonia');
      return got;
    }
    if (m.wait) { S.wait--; if (!S.wait) S.waiter = -1; end(false); return []; }  
    const c = m.c; if (S.lack) eNote(S, p, c); S.hand[p].splice(S.hand[p].indexOf(c), 1); S.pile.push(c); S.drawnCard = -1;
    if (!S.hand[p].length) {
      S.res = p; S.phase = 'play';
       
      if (['maubr','huit','vriatter','onecard'].includes(S.g)) {
        S.draw = 0; S.suit = S.suitBy = -1;
      }
      return [];
    }
    S.suit = G.wild(c) ? m.suit : -1; S.suitBy = G.wild(c) ? p : -1;
     
    if (G.demand && G.demand(c)) { S.demand = m.demand ?? -1; S.demandLeft = S.demand >= 0 ? 3 : 0; }
    let d = G.draw ? G.draw(c) : 0, again = G.again?.(c);
    if (S.g === 'onecard' && S.o.spade && c === 0) d = 5;
    if (S.g === 'huit' && S.o.aces) {
      if (er(c) === RA) d = 2;
      if (er(c) === R8) S.draw = 0;
      again = er(c) === R7;
    }
    if (d && !(S.g === 'makao' && S.wait && S.waiter === o)) S.draw += d;
    if (G.wait && G.wait(c)) { S.wait++; S.waiter = o; }
    if (G.gift?.(c)) got = eTake(S, o, 1);
     
    if (G.multi && S.o.multi !== false && S.hand[p].some((x) => er(x) === er(c))) { S.phase = 'more'; S.more = er(c); return got; }
    end(again && !d);
    return got;
  }
   
   
  function eBestSuit(S, p, skip, not = -1) {
    const G = EG[S.g], n = [0, 0, 0, 0]; for (const c of S.hand[p]) if (c !== skip && c < 52 && !G.wild(c)) n[es(c)]++;
    if (not >= 0) n[not] = -1;  
    return n.indexOf(Math.max(...n));
  }
   
  function eDemand(S, p, skip) {
    const n = [0, 0, 0, 0, 0, 0]; let best = -1, most = 0;
    for (const c of S.hand[p]) { const r = er(c); if (c !== skip && r >= R5 && r <= R10) n[r - R5]++; }
    for (let i = 0; i < 6; i++) if (n[i] > most) { most = n[i]; best = R5 + i; }
    return best;
  }
   
  const eWith = (S, p, c) => { const G = EG[S.g]; return G.wild(c) ? { c, suit: eBestSuit(S, p, c, G.newSuit ? eSuit(S) : -1) } : G.demand && G.demand(c) ? { c, demand: eDemand(S, p, c) } : { c }; };
   
 
 
 
 
 
  const RULE = {
    maubr: { suit: 1.2, rank: 0.4, wild: 6, till: 1, hit: 4, low: 3, soft: -1.5, again: 2.5, wait: 0, last: 1, pip: 0, keep: 2, miss: 0.025 },
    huit: { suit: 1.2, rank: 0.4, wild: 6, till: 1, hit: 4, low: 3, soft: -1.5, again: 2.5, wait: 0, last: 1, pip: 0, keep: 2, miss: 0.025 },
    vriatter: { suit: 1.2, rank: 0.4, wild: 6, till: 1, hit: 4, low: 3, soft: -1.5, again: 2.5, wait: 0, last: 1, pip: 0, keep: 2, miss: 0.025 },
    onecard: { suit: 1.2, rank: 0.4, wild: 6, till: 1, hit: 4, low: 3, soft: -1.5, again: 2.5, wait: 0, last: 1, pip: 0, keep: 2, miss: 0.025 },
    crazy8: { suit: 1.2, rank: 0, wild: 6, till: 1, hit: 4, low: 3, soft: -1.5, again: 2.5, wait: 0, last: 1, pip: 0, keep: 2, miss: 0.025 },
    vandatta: { suit: 1.2, rank: -0.4, wild: 6, till: 1, hit: 0, low: 0, soft: 0, again: 2.5, wait: 0, last: 1, pip: 0, keep: 2, miss: 0.025 },
    maumau: { suit: 1.2, rank: 0.4, wild: 6, till: 2, hit: 4, low: 3, soft: -1.5, again: 2.5, wait: 0, last: 1, pip: 0, keep: 54, miss: 0.025 },
    pesten: { suit: 1.2, rank: 0, wild: 6, till: 0, hit: 4, low: 1, soft: -6, again: 1.2, wait: 0, last: 1, pip: 0, keep: 3, miss: 0.02 },
    agonia: { suit: 0.6, rank: 0, wild: 6, till: 2, hit: 4, low: 3, soft: -1.5, again: 2.5, wait: 0, last: 3, pip: 0.5, keep: 3, miss: 0 },
    makao: { suit: 0.6, rank: 0, wild: 6, till: 0, hit: 4, low: 3, soft: -3, again: 2.5, wait: 0, last: 1, pip: 0, keep: 54, miss: 0.02 },
    macao: { suit: 1.2, rank: 0, wild: 0, till: 2, hit: 4, low: 2, soft: -9, again: 2.5, wait: -2, last: 1, pip: 0.25, keep: 54, miss: 0 },
    prsi: { suit: 1.2, rank: 0, wild: 99, till: 0, hit: 0, low: 0, soft: 3, again: 0, wait: 0, last: 3, pip: 0, keep: 54, miss: 0.02 },
    pisyedili: { suit: 0.6, rank: 0, wild: 99, till: 0, hit: 9, low: 3, soft: -1.5, again: 2.5, wait: 0, last: 0, pip: 0.25, keep: 1, miss: 0 },
    whot: { suit: 1.2, rank: 0, wild: 6, till: 1, hit: 4, low: 3, soft: -3, again: 2.5, wait: 0, last: 0, pip: 0.1, keep: 54, miss: 0 },
  };
   
  function ruler(g) {
    const N = RULE[g], G = EG[g], no = () => 0, whot = g === 'whot', list = (f) => range(54).map((c) => +f(c)), pips = (c) => (whot ? wn(c) : G.points ? G.points(c) : JOKER(c) ? 10 : Math.min(10, er(c) + 1));
    const K = whot ? { suit: ws, rank: wn, hit: (c) => [2, 5, 14].includes(wn(c)), again: (c) => [1, 8].includes(wn(c)), wait: no, wild: (c) => wn(c) === 20 }
      : { suit: (c) => es(c) + 1, rank: (c) => er(c) + 1, hit: G.draw || (G.counter ? (c) => er(c) === R7 : no), again: G.again || (g === 'pisyedili' ? (c) => er(c) === RA || er(c) === R8 : no), wait: G.wait || no, wild: G.wild };
    const suit = list(K.suit), rank = list(K.rank), hit = list((c) => !!K.hit(c)), wild = list((c) => !!K.wild(c)), own = list((c) => (K.again(c) ? N.again : 0) + (K.wait(c) ? N.wait : 0) + pips(c) * N.pip);
    const last = list((c) => (K.hit(c) || K.again(c) || K.wait(c) || K.wild(c) || !whot && JOKER(c) ? N.last : 0)), ns = new Int8Array(7), nr = new Int8Array(21);
    return { wild, N, fit: 0, worth: 0,
       
      best(S, h, other, fits) {
        const n = h.length; let best = -1, bv = -Infinity; this.fit = 0;
        ns.fill(0); nr.fill(0); for (let i = 0; i < n; i++) { ns[suit[h[i]]]++; nr[rank[h[i]]]++; }
        for (let i = 0; i < n; i++) {
          const c = h[i]; if (!fits(S, c)) continue; this.fit++;
          const v = own[c] + ns[suit[c]] * N.suit + nr[rank[c]] * N.rank - (other > N.till ? wild[c] * N.wild : 0) + hit[c] * (other <= N.low && n < 27 ? N.hit : N.soft) + (n === 2 ? last[c] : 0) + rand() * 0.01;
          if (v > bv) { bv = v; best = c; }
        }
        this.worth = bv; return best;
      } };
  }
   
  function eMedium(S, p) {
    const G = EG[S.g], B = BOOK[S.g], h = S.hand[p], other = S.hand[1 - p].length, more = S.phase === 'more';
    if (S.phase === 'drawn') return B.wild[S.drawnCard] && other > B.N.keep ? { pass: true } : eWith(S, p, S.drawnCard);
    const c = h.length === 1 && G.noFinish && G.noFinish(h[0]) ? -1 : B.best(S, h, other, eFits);
    if (c < 0) return more ? { done: true } : S.draw > 0 ? { take: true } : S.wait > 0 && S.turn === S.waiter ? { wait: true } : { draw: true };
     
    return more && B.worth < 0 && B.fit < h.length ? { done: true } : eWith(S, p, c);
  }
   
 
 
  function casual(S, M, cards, wild, suits, now, suit = es) {
    const n = S.hand[S.turn].length, other = M[M.length - 1], more = S.phase === 'more';
    const miss = n < 2 || other.c !== undefined || other.pass ? 0 : more ? (cards.length < n ? 0.3 : 0) : !other.draw ? 0.25 : n < 3 ? 0
      : cards.every((m) => wild(m.c)) ? 0.5 : (cards.every((m) => suit(m.c) !== now && !wild(m.c)) ? 3 : 1) * RULE[S.g].miss * Math.min(n, 7);
    if (rand() < miss) return other;
    const { c } = cards[Math.floor(rand() * cards.length)];
    return wild(c) ? { c, suit: suits[Math.floor(rand() * suits.length)] } : { c };
  }
  function eChoose(S, p, level) {
    const G = EG[S.g], M = eMoves(S), cards = M.filter((m) => m.c !== undefined);
    if (!cards.length) return M[0];
    if (level === 1) {
      const now = G.newSuit ? eSuit(S) : -1, suits = S.hand[p].filter((c) => !G.wild(c) && !JOKER(c) && es(c) !== now).map(es);
      const m = casual(S, M, cards, G.wild, suits.length ? suits : [eBestSuit(S, p, -1, now)], eSuit(S));
      return m.c !== undefined && G.demand && G.demand(m.c) ? { c: m.c, demand: rand() < 0.5 ? -1 : eDemand(S, p, m.c) } : m;
    }
     
     
    return level === 2 || S.hand[p].length > 26 || S.phase === 'drawn' && !G.wild(S.drawnCard) ? eMedium(S, p) : eHard(S, p);
  }
   
 
  function eHard(S, p) {
    const G = EG[S.g], o = 1 - p, cand = [];
    for (const m of eMoves(S)) {
      if (m.c !== undefined && G.wild(m.c)) { for (let s2 = 0; s2 < 4; s2++) if (!(G.newSuit && s2 === eSuit(S))) cand.push({ c: m.c, suit: s2 }); }
      else if (m.c !== undefined && G.demand && G.demand(m.c)) { cand.push({ c: m.c, demand: -1 }); for (const k of new Set(S.hand[p].filter((x) => er(x) >= R5 && er(x) <= R10 && x !== m.c).map(er))) cand.push({ c: m.c, demand: k }); }
      else cand.push(m);
    }
    if (S.hand[p].length === 1 && cand[0].c !== undefined) return cand[0];  
     
    if (S.hand[p].length === 2 && ['maubr','huit','onecard'].includes(S.g)) {
      for (const m of cand) {
        if (m.c === undefined || !(S.g === 'huit' && S.o.aces ? er(m.c) === R7 : G.again(m.c))) continue;
        const last = S.hand[p].find(c => c !== m.c);
        if (eFits({...S, pile:[m.c], suit:-1, draw:0, phase:'play'}, last)) return m;
      }
    }
    const seen = new Set([...S.hand[p], ...S.pile]), unseen = (G.cards === 32 ? range(52).filter((c) => er(c) === RA || er(c) >= R7) : range(G.cards)).filter((c) => !seen.has(c));
     
    return ahead(S, p, cand, eMedium(S, p), unseen, ePlay, eMedium, G.points ? (T) => sum(T.hand[o], G.points) - sum(T.hand[p], G.points) : out(p));
  }
  function eScore(S) { const G = EG[S.g], pts = (h) => sum(h, (c) => (G.points ? G.points(c) : JOKER(c) ? 25 : er(c) === R8 && S.g === 'crazy8' ? 50 : er(c) >= RJ ? 10 : er(c) + 1)); return [pts(S.hand[0]), pts(S.hand[1])]; }
  const eights = (game) => ({ size: EG[game].cards === 54 ? 54 : 52, suit: es, rank: er, start: (first, o, match, pack) => eStart(game, first, o, undefined, pack), moves: eMoves, play: ePlay, fits: eFits, choose: eChoose, score: eScore, spec: EG[game], top, suitNow: eSuit });
   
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
    if (S.lack && !m.pass) eNote(S, p, m.c);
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
       
      S.phase = 'play'; S.draw = 0;
      if (!h.length) S.res = p;
      return eTake(S, o, 2);
    }
    if (!h.length) {
      if (S.o.red && c !== RED7 && (r === R7 || eFits(S, RED7))) S.phase = 'return';
      else S.res = p;
    }
    return [];
  }
  function prMedium(S, p) {
    if (S.phase === 'return') return prMoves(S)[0];
    const c = BOOK.prsi.best(S, S.hand[p], S.hand[1 - p].length, eFits);
    if (c < 0) return S.draw ? { take: true } : S.wait ? { wait: true } : { draw: true };
    return er(c) === RQ ? { c, suit: eBestSuit(S, p, c) } : { c };
  }
  function prChoose(S, p, level) {
    if (S.phase === 'return') return prMoves(S)[0];
    if (level === 2) return prMedium(S, p);
    const all = prMoves(S), fallback = all.at(-1), moves = all.slice(0, -1);
    if (!moves.length) return fallback;
    if (level === 1) return casual(S, all, moves, EG.prsi.wild, S.hand[p].map(es), eSuit(S));
    const mine = S.hand[p], cards = [];
     
    let upper = false;
    for (const m of moves) {
      if (er(m.c) !== RQ) cards.push(m);
      else if (!upper) { upper = true; for (let suit = 0; suit < 4; suit++) cards.push({ c: m.c, suit }); }
    }
    if (cards.length === 1 || (mine.length === 1 && !S.o.red)) return cards[0];
    const seen = new Set([...mine, ...S.pile]);
    return ahead(S, p, cards, prMedium(S, p), range(52).filter((c) => (er(c) === RA || er(c) >= R7) && !seen.has(c)), prPlay, prMedium, out(p));
  }
  const PRSI = { ...eights('prsi'), start: prStart, play: prPlay, moves: prMoves, choose: prChoose, score: S => [+(S.res === 0), +(S.res === 1)] };
   
   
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
    if (S.lack && !m.pass && (p || !S.missed)) eNote(S, p, m.c);  
    S.ace = false; if (!p) S.missed = false;
    if (m.take) { take(p, S.draw); S.draw = 0; return end(false); }
    if (m.pass) return end(false, h.length === 1);
    if (m.draw) {
      if (S.opening) { do { take(p, 1); if (S.lack && es(h.at(-1)) !== 2) eNote(S, p); } while (S.deck.length && es(h.at(-1)) !== 2); return got; }
      take(p, 1);
      if (got.length && eFits(S, h.at(-1))) { S.phase = 'drawn'; S.drawnCard = h.at(-1); return got; }
      return end(false, h.length === 1);
    }
    const put = (c) => S.pile.push(h.splice(h.indexOf(c), 1)[0]), r = er(m.c);
    put(m.c); S.suit = -1;
    if (S.opening) { S.opening--; return end(false); }
    if (r === RA) {
       
      let n = 1;
      for (let i = h.length - 1; i >= 0; i--) if (er(h[i]) === RA) { if (S.lack) eNote(S, p, h[i]); put(h[i]); n++; }
      S.ace = true; take(o, n); if (o === 0 && got.length) S.missed = false;
      return end(true, h.length === 1);
    }
    if (!h.length) { S.res = p; S.draw = 0; return end(true); }
    if (r === RJ) S.suit = m.suit;
    if (r === R7) S.draw += 3;
    return end(r === R8 && !S.o.tuzla, h.length === 1);
  }
   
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
  function yMedium(S, p) {
    if (S.missed && !p) return S.draw ? { take: true } : { draw: true };
    const B = BOOK.pisyedili, other = S.hand[1 - p].length, c = S.phase === 'drawn' ? S.drawnCard : B.best(S, S.hand[p], other, eFits);
    if (c < 0) return S.draw ? { take: true } : { draw: true };
    if (S.opening || er(c) !== RJ) return { c };
    return S.phase === 'drawn' && other > B.N.keep ? { pass: true } : { c, suit: eBestSuit(S, p, c) };
  }
  function yChoose(S, p, level) {
    if (level === 2 && S.phase !== 'tek') return yMedium(S, p);
    const M = yMoves(S), cards = M.filter((m) => m.c !== undefined), wild = EG.pisyedili.wild;
    if (!cards.length) return M[0];
    if (level === 1) return casual(S, M, cards, S.opening ? () => false : wild, S.hand[p].map(es), S.opening ? 2 : eSuit(S));
    const all = [];
    for (const m of cards) if (S.opening || !wild(m.c)) all.push(m); else for (let suit = 0; suit < 4; suit++) all.push({ c: m.c, suit });
    if (S.phase === 'drawn' && all.length > 1) all.push({ pass: true });  
    return all.length > 1 ? yHard(S, p, all) : all[0];
  }
  function yHard(S, p, cards) {
    const o = 1 - p, seen = new Set([...S.hand[p], ...S.pile]);
     
     
    const cost = (h) => sum(h, (c) => Math.min(er(c) + 1, 10) + (er(c) === R7 ? 20 : er(c) === RA ? 6.5 : 0));
    const value = (T) => (cost(T.hand[o]) - cost(T.hand[p])) * (T.res < 0 ? 0.5 : er(top(T)) === R7 ? 3 : er(top(T)) === RJ ? 2 : 1);
    return ahead({ ...S, o: { ...S.o, auto: true } }, p, cards, yMedium(S, p), range(52).filter((c) => !seen.has(c)), yPlay, yMedium, value);
  }
  const YEDILI = { ...eights('pisyedili'), moves: yMoves, play: yPlay, score: yScore, choose: yChoose, suitNow: (S) => S.opening ? 2 : eSuit(S) };
   
   
   
   
   
   
  const WH = [...[1, 2, 3, 4, 5, 7, 8, 10, 11, 12, 13, 14].map((n) => [0, n]), ...[1, 2, 3, 4, 5, 7, 8, 10, 11, 12, 13, 14].map((n) => [1, n]), ...[1, 2, 3, 5, 7, 10, 11, 13, 14].map((n) => [2, n]), ...[1, 2, 3, 5, 7, 10, 11, 13, 14].map((n) => [3, n]), ...[1, 2, 3, 4, 5, 7, 8].map((n) => [4, n]), ...Array.from({ length: 5 }, () => [5, 20])];
  const WS = WH.map((x) => x[0]), WN = WH.map((x) => x[1]), ws = (c) => WS[c], wn = (c) => WN[c];
  const BOOK = {}; for (const g in RULE) BOOK[g] = ruler(g);
  function wStart(first, o = {}) {
    const S = { g: 'whot', o, hand: [[], []], deck: shuffle(range(54)), pile: [], suit: -1, draw: 0, drawBy: 0, wait: 0, waiter: -1, demand: -1, turn: first, first, phase: 'play', res: -1, turns: 0 };
    for (let i = 0; i < 6; i++) for (const p of [first, 1 - first]) S.hand[p].push(S.deck.pop());
    S.lack = [[[6, []]], [[6, []]]];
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
  function wTake(S, p, n) { const got = []; for (let i = 0; i < n; i++) { wRefill(S); if (!S.deck.length) break; const c = S.deck.pop(); S.hand[p].push(c); got.push([p, c]); } if (S.lack && got.length) S.lack[p].push([got.length, []]); return got; }
  function wPlay(S, m) {
    const p = S.turn, o = 1 - p; let got = [];
    if (S.lack) eNote(S, p, m.c);
    const end = (again) => { S.turns++; if (!again) S.turn = o; };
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
  function wMedium(S, p) {
    const c = BOOK.whot.best(S, S.hand[p], S.hand[1 - p].length, wFits);
    return c < 0 ? S.draw > 0 ? { take: true } : { draw: true } : wn(c) === 20 ? { c, suit: wBest(S, p, c) } : { c };
  }
  function wChoose(S, p, level) {
    const M = wMoves(S), cards = M.filter((m) => m.c !== undefined); if (!cards.length) return M[0];
    if (level === 1) { const suits = S.hand[p].filter((c) => wn(c) !== 20).map(ws); return casual(S, M, cards, (c) => wn(c) === 20, suits.length ? suits : [0], S.suit >= 0 ? S.suit : S.pile.length ? ws(wTop(S)) : -1, ws); }
    if (level === 2) return wMedium(S, p);
     
    const cand = []; for (const m of M) { if (m.c !== undefined && wn(m.c) === 20) for (let s = 0; s < 5; s++) cand.push({ c: m.c, suit: s }); else cand.push(m); }
    if (S.hand[p].length === 1) return cand[0];  
    const seen = new Set([...S.hand[p], ...S.pile]);
    return ahead(S, p, cand, wMedium(S, p), range(54).filter((c) => !seen.has(c)), wPlay, wMedium, out(p));
  }
  const WHOT_GAME = { size: 54, suit: ws, rank: wn, col: (c) => c % 14, row: (c) => Math.floor(c / 14), names: Array.from({ length: 21 }, (_, i) => String(i)), symbols: ['●', '▲', '✚', '■', '★', ''], shapes: 5, start: wStart, moves: wMoves, play: wPlay, fits: wFits, choose: wChoose, score: (S) => S.hand.map((h) => sum(h, (c) => (ws(c) === 4 ? 2 * wn(c) : wn(c)))), spec: { cards: 54, wild: (c) => wn(c) === 20 }, top: wTop, suitNow: (S) => S.suit, calls: true };
   
   
  function sixty(at) {
    const n = at ? 5 : 6, cards = range(4 * n), suit = (c) => Math.floor(c / n), rank = (c) => c % n;
    const points = cards.map((c) => SchnapsenCore.eyes[6 - n + rank(c)]), bit = (c) => 1 << c;
    const mask = (h) => h.reduce((m, c) => m | bit(c), 0), suits = range(4).map((s) => mask(cards.filter((c) => suit(c) === s)));
    const mate = cards.map((c) => SchnapsenCore.mate(c,points[c]));
    function start(first, o = {}, prev) {
       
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
    const award = (h, c, t, sharp, won) => mate[c] >= 0 && (h & bit(mate[c])) && (!sharp || (won && points[c] === 4)) ? SchnapsenCore.pair(suit(c) === t) : 0;
    const marriage = (S, c) => !S.trick.length && !S.draw && !S.result ? award(mask(S.hand[S.turn]), c, suit(S.trump), S.o.sharp, S.pile[S.turn].length) : 0;
    function actions(S) {
      if (S.result || S.trick.length && !S.meld) return [];
      const won = S.pile[S.turn].length, out = won ? ['call'] : [];
      if (S.meld || !S.hand[S.turn].length) return [...out,'pass'];
      if (open(S)) {
        const enough = S.deck.length > 2;
        if (at && !S.o.sharp || enough) out.push('close');
        if (S.draw) out.push('draw');
        else if ((at && !S.o.sharp || won && enough) && S.hand[S.turn].includes(n * suit(S.trump))) out.push('swap');
      }
      return out;
    }
    const value = SchnapsenCore.value;
    const score = (S, p) => S.pile[p].length ? S.pts[p] : -1;
    function finish(S, w, why) {
      const failed = S.closed >= 0 && w !== S.closed, other = w < 0 ? 0 : score(S, 1-w);
      const v = w < 0 ? 0 : failed ? Math.max(2, S.price) : why === 'wrong' ? (S.pile[w].length ? 2 : 3)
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
         
        const a = S.trick[0][1];
        if (suit(m) !== suit(a)) S.voids[p] |= suits[suit(a)] | (suit(m) === t ? 0 : suits[t]);
        else if (m < a) S.voids[p] |= suits[suit(a)] & (-2 << a);
      }
      const v = marriage(S,m);
      if (v) { (S.pile[p].length ? S.pts : S.bonus)[p] += v; if (!S.known[p].includes(mate[m])) S.known[p].push(mate[m]); }
      brPlay(S,p,m);
      if (v) { S.meld = v; S.turn = p; }  
      return [];
    }
    function tally(S, match) {
      const { w,v } = S.result, total = match.slice(); if (w >= 0) total[w] += v;
      const round = total.map((x) => at ? Math.max(0,7-x) : x), bum = S.bum;
      if (at && round[w] === 0) { bum[w]++; total.fill(0); }
      S.round = round;
      return { total, over: (at ? bum : total)[w] >= S.o.target };
    }

     
     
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
    const cfg = { samples: 24, protect: true }, EASY = 6;  
    function quick(S, moves, keep, noise = 0) {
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
        if (noise) v += rand()*noise;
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
        return quick(S,moves,false,level === 1 ? EASY : 0);
      }
      const close = act.includes('close'), choices = S.draw ? S.hand[p] : moves;
      if (!close && choices.length === 1) return choices[0];
      const h = mask(S.hand[p]), known = S.known[q], seen = h | mask(known) | mask(S.pile[0]) | mask(S.pile[1]) |
        (S.trick.length ? bit(S.trick[0][1]) : 0) | (S.deck.length ? bit(S.trump) : 0);
      const pool = cards.filter((c) => !(bit(c) & (seen | S.voids[q]))), need = S.hand[q].length-known.length;
      const strict = !open(S), solve = solver(S,close ? p : S.closed);
      const sums = choices.map(() => 0), shut = sums.slice();
       
       
      let worlds = 1;
      for (let i = 1; i <= need; i++) worlds = worlds*(pool.length-i+1)/i;
      if (strict && worlds <= 64) {
        function visit(i,left,k) {
          if (!left) { for (let j = 0; j < choices.length; j++) sums[j] += solve(h,k,choices[j]); return; }
          for (; i <= pool.length-left; i++) visit(i+1,left-1,k | bit(pool[i]));
        }
        visit(0,need,mask(known));
      } else for (let i = 0; i < cfg.samples*(level===4?3:1); i++) {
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

   
   
  function sedma() {
    const cards = range(32), rank = c => c & 7, fat = c => (c & 3) === 3;
    const points = a => sum(a,c => fat(c) ? 10 : 0), cfg = { samples: 64, save: true };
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
     
     
    function quick(S,list,smart,noise = 1) {
      const h = S.hand[S.turn], a = S.trick, held = S.winner%2 === S.turn%2, led = a.length ? rank(a[0][1]) : -1;
      let best, top = -Infinity, rich = !S.deck.length && h.length === 1;
      if (smart) for (const x of a) if (fat(x[1])) rich = true;
      for (const c of list) {
        const r = rank(c), f = fat(c); let v = 0;
        if (c !== 'stop') {
          if (led < 0) { v = !r ? -6 : f ? -2 : 0; if (smart && r) for (const x of h) if (x !== c && rank(x) === r) { v += 4; break; } }
          else if (held) v = f ? 5 : !r ? -3 : 0;
          else if (!r || r === led) v = !r && smart && !rich ? -2 : f ? 6 : r ? 5 : 4;
          else v = f ? -4 : 0;
        }
        const t = v + rand()*noise;
        if (t > top) { top = t; best = c; }
      }
      return best;
    }
    function choose(S,p,level) {
      const list = moves(S);
      if (list.length === 1) return list[0];
      if (S.swap) return S.hand[p].some(c => !rank(c) || fat(c)) ? 'keep' : 'swap';
      if (level < 3) return quick(S,list,false,level === 1 ? 6 : 1);
      const seen = new Set([...S.hand[p],...S.pile[0],...S.pile[1],...S.trick.map(x=>x[1])]);
      const pool = cards.filter(c => !seen.has(c)), L = lead(list,quick(S,list,cfg.save));
       
       
      return L[race(L.length, () => {
        shuffle(pool);
        let k = 0;
        return {hands:S.hand.map((h,q) => q === p ? h : pool.slice(k,k+=h.length)),rest:pool.slice(k)};
      }, (D,i) => {
        const T = {...S,hand:D.hands.map(h=>h.slice()),deck:D.rest.slice(),pile:S.pile.map(a=>a.slice()),trick:S.trick.slice()};
        play(T,L[i]);
        while (!T.over) {
          if (T.take) collect(T);
          else play(T,quick(T,moves(T),cfg.save));
        }
        const r = score(T);
        return (r.win < 0 ? 0 : r.win === p%2 ? 1 : -1)*r.value + (r.pts[p%2]-r.pts[1-p%2])/100;
      }, cfg.samples*(level===4?2:1), 0, 16)];
    }
    return {size:32, suit:c=>c>>3, rank, col:c=>(rank(c)+6)%13, pic:c=>rank(c)>=4 && rank(c)<7,
      names:['7','8','9','10','J','Q','K','A'], start, moves, play, collect, score, choose, points, cfg};
  }

  const fishing = (game) => ({ size: 52, suit: su, rank: rk, worth: (c) => FW[game][c], start: (first, o) => fStart(game, first, o), takes: (c, table, o, S) => fTakes(S, c), moves: fMoves, play: fPlay, deal: fDeal, empty: S=>S.hand.every(h=>!h.length), sweepUp: fSweepUp, score: fScore, choose: fChoose, unseen: fUnseen });

  const games = {
    suit, kk, VAL, PTS, STR, PRIM, SETTE, setRandom: (f) => { rand = f; if (typeof Tablic !== 'undefined') Tablic.setRandom(f); },
    sedma: sedma(), santase: sixty(false), schnapsen: sixty(true),
    pisti: fishing('pisti'), xeri: fishing('xeri'), fishCfg: FCFG,
    maubr: eights('maubr'), huit: eights('huit'), vriatter: eights('vriatter'), onecard: eights('onecard'),
    prsi: PRSI, pisyedili: YEDILI, whot: WHOT_GAME, crazy8: eights('crazy8'), vandatta: eights('vandatta'), maumau: eights('maumau'), makao: eights('makao'), pesten: eights('pesten'), agonia: { ...eights('agonia'), matchOver: (scores,limit) => Math.max(...scores) > limit && scores[0] !== scores[1] }, macao: eights('macao'),
     
    durak: { size: 52, suit: dsu, rank: c=>dk(c)+4, defender:dDef, next:S=>dNext(S,S.slot ?? S.turn)[0], col: (c) => (dk(c) === 8 ? 0 : dk(c) + 5), pic: (c) => dk(c) >= 5 && dk(c) <= 7, names: ['2','3','4','5','6','7','8','9','10','J','Q','K','A'], start: dStart,
      nextFirst: (s,o=s?.o) => s?.res == null || o?.lead===1 ? -1 : s.res < 0 ? s.first : o?.lead===2 ? s.res : (s.res+1)%(s.hand?.length||2), moves: dMoves, play: dPlay, beats: dBeats, choose: dChoose },
    tressette: { start: tStart, legal: tLegal, play: tPlay, winner: tWinner, collect: tCollect, draw: tDraw, over: tOver, thirds: tThirds, score: tScore, accusi: tAccusi, choose: tChoose },
    tute: tute(),
    brisca: { start: brStart, offer: brOffer, change: brChange, play: brPlay, beats: bBeats, winner: bWinner, collect: bCollect, draw: bDraw, over: bOver, points: bPts, score: brScore, choose: bChoose },
    escoba: { start: esStart, takes: (c, t) => sTakes(c, t, { fifteen: true }), moves: sMoves, play: sPlay, deal: sDeal, empty: sEmpty, sweepUp: sSweepUp, score: esScore, choose: sChoose },
    briscola: { start: bStart, play: bPlay, beats: bBeats, winner: bWinner, collect: bCollect, draw: bDraw, over: bOver, points: bPts, table: bTab, choose: bChoose, double: bDouble },
    chkobba: { start: cStart, open: cOpen, openChoose: cOpenChoose, takes: sTakes, moves: sMoves, play: sPlay, deal: sDeal, empty: sEmpty, sweepUp: sSweepUp, score: cScore, choose: sChoose },
    scopa: { start: sStart, takes: sTakes, moves: sMoves, play: sPlay, deal: sDeal, empty: sEmpty, sweepUp: sSweepUp, score: sScore, prim, napola, choose: sChoose, aceSweep },
  };
   
   
  for (const [id, G] of Object.entries(games)) for (const f of ['choose','openChoose']) if (G?.[f]) G[f] = Levels.wrap(id === 'tressette' ? S => S.o.hr ? 'treseta' : id : id === 'durak' ? S=>S.o.transfer ? 'perevodnoy' : id : id === 'sedma' ? (S) => 'sedma-' + S.o.country : id === 'pisti' ? (S) => S.n === 4 ? 'pisti-4' : id : id, G[f], () => rand());
   
  if (typeof Tablic !== 'undefined') { Tablic.setLevels(Levels.mix); games.tablic = Tablic; }
  return games;
})();
if (typeof module === 'object') module.exports = Duel;

self.onmessage=({data:{game,method,args}})=>{
  const rules=Duel[game];
  self.postMessage({move:rules[method](...args),cache:method==='decide'?args[2]:null});
};
