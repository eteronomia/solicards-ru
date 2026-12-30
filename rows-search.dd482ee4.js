 
 
 
 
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
 
var Rows = (() => {
  function start(g, lang, o = {}) {
    const rev = g === 'reversi', n = o.size || (rev ? 8 : 15), d = n+2, c = d*(n/2|0)+(n/2|0);
    const b = Array(d*d).fill(-1), cells = [];
    for (let y = 1; y <= n; y++) for (let x = 1; x <= n; x++) { cells.push(y*d+x); b[y*d+x] = 0; }
    if (rev) { b[c] = b[c+d+1] = 2; b[c+1] = b[c+d] = 1; }
    const dirs = [1,d,d-1,d+1];
    return { g, lang, o, rev, n, d, b, cells, dirs, rays:dirs.concat(dirs.map(v => -v)), left:n*n-(rev ? 4 : 0),
      caro:lang === 'vi', exact:['vi','ko','en'].includes(lang), limit:lang === 'ko' || (lang === 'ja' && !!o.limit),
      turn:1, last:0, pass:0, winner:null, line:[] };
  }

   
   
  const WIN = 1e7;
  function shape(s,i,p,line) {
    const {b,dirs,exact,caro} = s;
    let score = 0, threes = 0, fours = 0, ends = 0;
    for (const v of dirs) {
      let a = i-v, z = i+v;
      while (b[a] === p) a -= v;
      while (b[z] === p) z += v;
      const len = (z-a)/v-1, l = !b[a], r = !b[z];
      if (len >= 5) {
        if ((!exact || len === 5) && (!caro || l || r)) {
          if (line) for (let j = a+v; j < z; j += v) line.push(j);
          return WIN;
        }
        continue;
      }
      if (!l && !r) continue;
       
      let open = false, straight = false;
      for (let side = 0; side < 2; side++) {
        const step = side ? v : -v, gap = side ? z : a, other = side ? a : z;
        if (b[gap]) continue;
        let j = gap+step;
        while (b[j] === p) j += step;
        const span = len + (j-gap)/step;
        if (span >= 5 && (!exact || span === 5) && (!caro || !b[other] || !b[j])) {
          ends++;
          if (len !== 4 || !straight) fours++;
          straight = len === 4;
        } else if (span === 4 && !b[j] && !b[other] &&
          (!exact || (b[j+step] !== p && b[other-step] !== p))) open = true;
        score += span === 4 ? 42 : span === 3 ? 9 : 1;
      }
      if (open) threes++;
      score += len*len;
    }
    if (s.limit && (p === 1 || s.lang === 'ko') && (threes > 1 || (s.lang === 'ja' && fours > 1))) return -1;
    return score + (ends > 1 ? 500000 : fours && threes ? 80000 : threes > 1 ? 30000 : fours ? 3000 : threes ? 1400 : 0);
  }

   
  function flips(s,i,p,out,ray,choices) {
    const b = s.b;
    let count = 0;
    for (const v of s.rays) {
      if (ray!=null && ray!==v) continue;
      let j = i+v;
      if (b[j] !== 3-p) continue;
      do j += v; while (b[j] === 3-p);
      if (b[j] !== p) continue;
      if (choices) { choices.push(i+v); continue; }
      if (!out) return 1;
      while ((j -= v) !== i) { out.push(j); count++; }
    }
    return count;
  }
  function lines(s,i,p=s.turn) {
    const choices=[];
    if (s.rev && s.o.single && s.b[i]===0) flips(s,i,p,null,null,choices);
    return choices;
  }
  function legal(s,i,p = s.turn) {
    if (Array.isArray(i)) return s.winner==null && i.length===2 && Number.isInteger(i[0]) && lines(s,i[0],p).includes(i[1]);
    if (!Number.isInteger(i)) return false;
    return s.winner == null && s.b[i] === 0 && (s.rev ? !!flips(s,i,p) : !s.limit || shape(s,i,p) >= 0);
  }
  const any = s => s.cells.some(i => legal(s,i));
  function count(s) {
    const n = [0,0,0];
    for (const i of s.cells) n[s.b[i]]++;
    if (s.rev && s.lang === 'ja' && s.winner) n[s.winner] += n[0];
    return n;
  }
  function play(s,i) {
    if (!legal(s,i)) return false;
    const p = s.turn, selected=Array.isArray(i);
    if (selected) { const [at,adjacent]=i; i=at; s.flipped=[adjacent]; }
    if (s.rev) {
      const f = [];
      if (s.o.single && !selected && lines(s,i).length!==1) return false;
      flips(s,i,p,f,selected?s.flipped[0]-i:null);
      if (s.o.single) s.flipped=f;
      for (const j of f) s.b[j] = p;
    } else if (shape(s,i,p,s.line) === WIN) s.winner = p;
    s.b[i] = p; s.last = i; s.left--; s.pass = 0;
    if (s.winner) return true;
    s.turn = 3-p;
    if (!any(s)) {
      s.turn = p;
      if (s.rev && any(s)) s.pass = 3-p;
      else {
        const [,a,b] = count(s);
        s.winner = !s.rev || a === b ? 0 : a > b ? 1 : 2;
      }
    }
    return true;
  }

  function candidates(s,p) {
    const m = [], b = s.b;
    for (const i of s.cells) {
      if (b[i]) continue;
      let near = false;
      for (const v of s.rays) if (b[i+v] > 0) { near = true; break; }
      if (!near) continue;
      const a = shape(s,i,p), h = shape(s,i,3-p);
      if (a >= 0 || h >= 0) m.push({i,a,h});
    }
    return m;
  }
   
   
  function force(s,p,m,depth,budget) {
    for (const x of m) {
      if (x.a < 3000) continue;
      if (x.a === WIN) return x.i;
      if (performance.now() > budget.until) break;
      s.b[x.i] = p;
      const next = candidates(s,p), wins = next.filter(y => y.a === WIN);
      let ok = false;
      if (wins.length && !next.some(y => y.h === WIN)) {
        const y = wins[0];
        ok = wins.length > 1 || y.h < 0;
        if (!ok && depth > 1) {
          s.b[y.i] = 3-p;
          ok = !!force(s,p,candidates(s,p),depth-1,budget);
          s.b[y.i] = 0;
        }
      }
      s.b[x.i] = 0;
      if (ok) return x.i;
    }
    return 0;
  }
   
  const plain = ({b,d},i,p) => [1,-1,d,-d].some(v => [1,2,3,4].every(k => b[i+k*v] === p));
   
   
  function gomoku(s,level,rand) {
    const p = s.turn, c = (s.b.length-1)/2;
    if (!s.last && s.left === s.n*s.n) return c;
    const m = candidates(s,p), own = m.filter(x => x.a >= 0);
    if (!own.length) return s.cells.find(i => legal(s,i));
    const win = own.find(x => x.a === WIN);
    if (win) return win.i;
    const looks = level > 1 || rand() < .7, blocks = own.filter(x => x.h === WIN);
    const block = looks ? blocks[0] : blocks.find(x => plain(s,x.i,3-p));
    if (block) return block.i;
    if (level >= 3) {
      const budget = {until:performance.now()+(level===4?420:52)};
      for (const d of [1,3,7,s.left]) {
        const move = force(s,p,m,d,budget);
        if (move) return move;
      }
      const enemy = m.map(({i,a,h}) => ({i,a:h,h:a}));
      for (const d of [1,3,7,s.left]) {
        const j = force(s,3-p,enemy,d,budget);
        if (j && legal(s,j)) return j;
      }
    }
    if (level===4) {
       
       
      const until=performance.now()+360;
      let pick, expired=false;
      function search(side,depth,alpha,beta,ply) {
        const list=ply ? candidates(s,side) : m;
        let blocks=0, threat, attack=0, defence=0;
        for (const x of list) {
          if (x.a===WIN) return WIN-ply;
          if (x.h===WIN) { blocks++; threat=x; }
          attack=Math.max(attack,x.a);
          defence=Math.max(defence,x.h);
        }
        if (blocks>1 || threat && threat.a<0) return ply+1-WIN;
        if (!blocks && attack>=500000) return WIN-ply-2;
        if (ply>=12 || depth<=0 && !blocks) return attack-.72*defence;
        const moves=blocks ? [threat] : list.filter(x=>x.a>=0)
          .sort((a,b)=>b.a+.91*b.h-a.a-.91*a.h).slice(0,ply ? 6 : 10);
        let best=-Infinity;
        for (const x of moves) {
          if (performance.now()>until) { expired=true; return 0; }
          s.b[x.i]=side;
          const score=-search(3-side,depth-1,-beta,-alpha,ply+1);
          s.b[x.i]=0;
          if (expired) return 0;
          if (score>best) { best=score; if (!ply) pick=x.i; }
          alpha=Math.max(alpha,best);
          if (alpha>=beta) break;
        }
        return moves.length ? best : 0;
      }
      search(p,4,-Infinity,Infinity,0);
      if (pick!=null) return pick;
    }
    let best = -Infinity, move;
    for (const {i,a,h} of own) {
      const value = level < 3 ? Math.min(a,3000) + (looks ? .85*Math.min(h,3000) : 0) + rand()*(level === 1 ? 200 : 18) :
        a + .97*h + rand()*4 - Math.abs(i-c)/s.d;
      if (value > best) { best = value; move = i; }
    }
    return move;
  }

   
   
  function reversi(s,level,rand) {
    const {b,n,d,cells} = s, weights = [], order = cells.slice();
    for (const i of cells) {
      const x = i%d, y = i/d|0, u = Math.min(x,n+1-x), v = Math.min(y,n+1-y);
      weights[i] = u === 1 && v === 1 ? 180 : u <= 2 && v <= 2 ? -32 : u === 1 || v === 1 ? 10 : 0;
    }
    order.sort((a,b) => weights[b]-weights[a]);
    const choices=(i,p)=>s.o.single?lines(s,i,p):[null];
    const until = performance.now()+(level===4?560:55), INF = 1e8;
    let nodes = 0, expired = false, move;
    function search(p,depth,alpha,beta,pass,root) {
      if (!(++nodes%256) && performance.now() > until) expired = true;
      const q = 3-p, f = [];
      let best = -INF, pick;
      if (depth && !expired) outer: for (const i of order) {
        if (b[i]) continue;
        for (const j of choices(i,p)) {
        if (!flips(s,i,p,f,j==null?null:j-i)) continue;
        b[i] = p;
        for (const j of f) b[j] = p;
        const val = -search(q,depth-1,-beta,-alpha,false,false);
        b[i] = 0;
        for (const j of f) b[j] = q;
        f.length = 0;
        if (expired) break outer;
        if (val > best) { best = val; pick = j==null?i:[i,j]; }
        if (val > alpha) alpha = val;
        if (alpha >= beta) break outer;
        }
      }
      if (expired) return 0;
      if (best > -INF) { if (root) move = pick; return best; }
      if (depth && !pass) return -search(q,depth,-beta,-alpha,true,false);
      let diff = 0, pos = 0, us = 0, them = 0, empty = 0;
      for (const i of cells) {
        if (b[i]) {
          const sign = b[i] === p ? 1 : -1;
          diff += sign; pos += sign*weights[i];
        } else {
          empty++; us += flips(s,i,p); them += flips(s,i,q);
        }
      }
      if (!us && !them) return Math.sign(diff)*10000 + diff + (s.lang === 'ja' ? Math.sign(diff)*empty : 0);
      return pos + 12*(us-them) + (empty < 14 ? diff*2 : -diff);
    }
    const squares = order.filter(i => legal(s,i));
    const moves=s.o.single?squares.flatMap(i=>lines(s,i).map(j=>[i,j])):squares;
     
    if (level === 1) {
      const sees = rand() < .6, rest = count(s)[3-s.turn];
      let best = -1;
      for (const m of moves) {
        const i=s.o.single?m[0]:m;
        const n = flips(s,i,s.turn,[],s.o.single?m[1]-i:null), val = n + rand()*3 + (n === rest ? 99 : sees && weights[i] > 99 ? 50 : 0);
        if (val > best) { best = val; move = m; }
      }
      return move;
    }
    move = moves[0];
    if (moves.length > 1) {
      search(s.turn,Math.min(level,3),-INF,INF,false,true);
      if (level===4) {
        const depth=s.left<=11 ? s.left : 5;
        for (let d=4;d<=depth && !expired;d++) search(s.turn,d,-INF,INF,false,true);
      }
       
      if (level === 3 && s.left > 3 && s.left <= 8 && !expired) search(s.turn,s.left,-INF,INF,false,true);
    }
    return move;
  }
  function choose(s,level,rand = Math.random) {
    if (s.winner != null) return;
    return (s.rev ? reversi : gomoku)(s,level,rand);
  }
   
  return { start, lines, legal, play, count, choose:(s,level,rand = Math.random) => choose(s,Levels.gear(s.g,level,rand),rand) };
})();
if (typeof module !== 'undefined') module.exports = Rows;

self.onmessage=({data:{game,method,args}})=>{
  const rules=Rows;
  self.postMessage({move:rules[method](...args),cache:method==='decide'?args[2]:null});
};
