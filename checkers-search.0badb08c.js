 
 
 
 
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
 
 
 
var Checkers = (() => {
  const sets = {
    ru:{ back:true, fly:true, crown:true, quiet:15 },
    en:{ first:-1, quiet:40 },
    pl:{ back:true, fly:true, most:true, quiet:15 },
    it:{ flip:true, most:true, italian:true, quality:true, quiet:40 },
    nl:{ n:10, back:true, fly:true, most:true, quiet:25 },
    es:{ flip:true, light:true, fly:true, most:true, quality:true, quiet:20 },
    'pt-PT':{ flip:true, fly:true, most:true, quality:true, quiet:20 },
    pt:{ back:true, fly:true, most:true, quiet:25 },
    tr:{ straight:true, fly:true, most:true, quiet:25 },
    th:{ rows:2, fly:true, immediate:true, remove:true, stopOnCrown:true, quiet:20 },
    de:{ immediate:true, fly:true, quiet:25 },
     
    cs:{ fly:true, kingFirst:true, quietPlies:15 },
    sk:{ fly:true, kingFirst:true, quietPlies:15, rows:2, blockedDraw:true },
    he:{ back:true, fly:true, stopOnCrown:true, quiet:15 },
    'he-most':{ back:true, fly:true, most:true, quiet:15 },
    sr:{ singleKing:true, quiet:25 },
    hr:{ first:-1, fly:true, continueKing:true, quiet:25 },
    no:{ back:true, fly:true, quiet:25 },
    ro:{ fly:true, quiet:25 }
  };
  Object.assign(sets,{
    uk:sets.ru, fr:sets.nl, lt:sets.ru, lv:sets.ru, et:sets.ru,
    ja:sets.en, vi:sets.en, ko:sets.en, fi:sets.en, sv:sets.ru,
    da:sets.de, el:sets.de, bg:sets.cs, hu:sets.ro
  });
   
  const other = {sk:'cs',fi:'ro',sv:'en',he:'he-most',ro:'no',hu:'no',bg:'ru',hr:'ru',sr:'ru'};
  const board = (lang,big) => big===2 ? other[lang] || lang : big ? 'nl' : lang;
  for (const [id,r] of Object.entries(sets)) {
    if (r.strength) continue;
    const n = r.n || (r.n = 8);
    r.first || (r.first = 1);
     
    const own = 'checkers-'+id;
    r.strength = Levels.mix[own] ? own : 'checkers-'+(r.straight ? 'tr' : n>8 ? 'nl' : r.fly ? 'ru' : 'en');
    const dirs = r.straight ? [[-1,0],[0,-1],[0,1],[1,0]] : [[-1,-1],[-1,1],[1,-1],[1,1]];
    r.next = dirs.map(([dy,dx]) => Array.from({length:n*n},(_,i) => {
      const y = Math.floor(i/n)+dy, x = i%n+dx;
      return x<0 || y<0 || x>=n || y>=n ? -1 : y*n+x;
    }));
    r.cells = r.next[0].map((_,i) => i).filter(i => r.straight || (i%n+Math.floor(i/n))%2 !== +!!r.flip);
  }
  function start(id,twenty=true) {
    const { n, first:turn, cells, straight, rows=n/2-1 } = sets[id], b = Array(n*n).fill(0);
    for (const i of cells) {
      const y = Math.floor(i/n);
      if (!straight || y && y<n-1) b[i] = y<rows ? -1 : y>=n-rows ? 1 : 0;
    }
    const s = { id,b,turn,quiet:0,limit:0,history:[],last:null };
    if (id==='th') s.twenty=twenty;
    return s;
  }
   
   
  function opening(id,seed) {
    let s=start(id);
    for (let i=0;i<6;i++) {
      const ms=moves(s);
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      s=after(s,ms[Math.floor(seed*ms.length/4294967296)]);
    }
    return s;
  }
  const edge = (i,p,n) => p>0 ? i<n : i>=n*(n-1);
  function moves({id,b,turn:p}) {
    const r = sets[id], { n, next } = r, jumps = [], steps = [], path = [], take = [];
    const remove = r.straight || r.remove;
    let best = -1;
    function jump(i,king,prev,kings,first) {
      const fly = king && r.fly;
      const stop = take.length && (king ? r.singleKing : r.stopOnCrown && edge(i,p,n));
      let more = false;
      for (let d=0; !stop && d<4; d++) {
        if (!king && !r.back && (r.straight ? d===(p>0?3:0) : (d<2)!==(p>0))) continue;
        if (remove && prev===3-d) continue;
        const line = next[d];
        let j = line[i];
        if (fly) while (b[j]===0) j = line[j];
        const victim = -p*b[j];
        if (!(victim>0) || !king && r.italian && victim===2 || take.includes(j)) continue;
         
         
        const start = jumps.length;
        let continues = false;
        for (let k=line[j]; b[k]===0; k=line[k]) {
          more = true;
          if (remove) b[j] = 0;
          path.push(k); take.push(j);
          jump(k,king || r.crown && edge(k,p,n),d,kings+victim-1,first || (victim===2 ? take.length : 0));
          take.pop(); path.pop();
          if (remove) b[j] = -p*victim;
          if (!fly || r.immediate) break;
          if (r.crown || r.kingFirst || r.stopOnCrown || r.continueKing) {
            const n = take.length+1;
            if (jumps.at(-1).take.length>n) {
              if (!continues) while (jumps[start].take.length===n) jumps.splice(start,1);
              continues = true;
            } else if (continues) jumps.pop();
          }
        }
      }
      if (more || !take.length) return;
       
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
    if (r.kingFirst && jumps.some(m=>b[m.path[0]]===2*p))
      return jumps.filter(m=>b[m.path[0]]===2*p);
    return jumps.length ? jumps : steps;
  }
   
  const key = s => String.fromCharCode(s.turn,...s.b);
  function repeated(s) {
    if (s.history.length<4) return false;
    const k=key(s), i=s.history.indexOf(k);
    return i>=0 && s.history.indexOf(k,i+1)>=0;
  }
  function drawReason(s) {
    if (!moves(s).length) return 'blocked';
    if (!s.draw) return null;
    if (repeated(s)) return 'repeat';
    const r=sets[s.id];
    if (s.lone || r.n===10 && s.b.filter(Boolean).length===2) return 'lone';
    if (s.limit===10 && s.b.filter(Boolean).length===3) return 'fiveMoves';
    if (r.n===10 && s.limit===32 || r.crown && s.limit===15) return 'material';
    return 'quiet';
  }
   
  function escapes(s) {
    const list=moves(s);
    if (list[0]?.take.length) return false;
    return list.some(({path:[from,to],piece})=>{
      const b=s.b.slice();
      b[from]=0; b[to]=piece;
      return !moves({id:s.id,b,turn:-s.turn})[0]?.take.length;
    });
  }
  function after(s,m) {
    const {id,turn:p} = s, b = s.b.slice(), from = m.path[0], capture = m.take.length;
    const king = b[from]===2*p, reversible = !capture && (king || id==='tr' && (from>>3)===(m.path.at(-1)>>3));
    b[from] = 0;
    for (const i of m.take) b[i] = 0;
    b[m.path.at(-1)] = m.piece;
    const t = { id,b,turn:-p,last:m,quiet:reversible ? s.quiet+1 : 0,
      history:reversible ? s.history.concat(key(s)) : [],limit:0 };
    const r = sets[id];
    if (id==='th') {
      t.twenty=s.twenty!==false;
       
      const pieces=b.filter(Boolean);
      if (pieces.some(v=>Math.abs(v)===1)) t.quiet=0;
      t.draw=t.twenty && t.quiet>=2*r.quiet;
      if (pieces.length===2 && pieces.includes(2) && pieces.includes(-2) && escapes(t))
        t.draw=t.lone=true;
    } else t.draw = t.quiet>=(r.quietPlies ?? 2*r.quiet);
    if (repeated(t)) t.draw=true;
     
    if ((id==='es' || id==='pt-PT') && !capture && king) {
      const pieces=r.cells.filter(i=>s.b[i]);
      if (pieces.length===4 && pieces.every(i=>Math.abs(s.b[i])===2)) {
        const strong=pieces.reduce((v,i)=>v+s.b[i],0)/2;
        if (Math.abs(strong)===2 && pieces.some(i=>i%9===0 && s.b[i]===strong)) {
          t.limit=s.limit+1;
          if (t.limit>=24) t.draw=true;
        }
      }
    }
    if (r.crown || r.n===10 || r.straight || id==='pt') {
      let a=0, z=0, aw=0, zw=0;
      for (const i of r.cells) {
        if (b[i]>0) { a++; if (b[i]===2) aw++; }
        if (b[i]<0) { z++; if (b[i]===-2) zw++; }
      }
      if (a===1 && z===1 && (r.straight ? aw || zw : !r.crown && aw && zw) && !moves(t)[0]?.take.length) t.draw = true;
      const strong = z===1 && zw ? 1 : a===1 && aw ? -1 : 0;
      const many = strong>0 ? a : z, kings = strong>0 ? aw : zw;
      if (strong && many===2 && kings && !r.straight) {
        t.limit = capture || !king && m.piece!==p && (p!==strong || kings===1) ? 0 : s.limit+1;
        if (t.limit>=10) t.draw = true;
      } else if (strong && (r.crown ? kings>=3 : r.n===10 && many===3 && kings)) {
        const established = !capture && (king || m.piece===p || p===strong && kings>(r.crown ? 3 : 1));
        t.limit = established ? s.limit + (r.crown ? +(p===strong) : 1) : 0;
        if (t.limit >= (r.crown ? 15 : 32)) t.draw = true;
      }
    }
    return t;
  }
  function result(s,list=moves(s)) {
    if (list.length) return s.draw ? 0 : null;
    return sets[s.id].blockedDraw && s.b.some(v=>v*s.turn>0) ? 0 : -s.turn;
  }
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
   
   
  function careless(s,list,rand) {
    const looks = rand()<.5;
    let best = -Infinity, pick;
    for (const m of list) {
      const t = after(s,m), ms = moves(t);
      if (result(t,ms)===s.turn) return m;
      const lost = looks ? 100*Math.max(...ms.map(r => r.take.length)) : 0;
      const v = 60*rand()-value(t,true)-lost;
      if (v>best) { best=v; pick=m; }
    }
    return pick;
  }
   
   
   
   
   
  function choose(s,level,rand=Math.random,positional=true) {
    const list = moves(s);
    if (list.length<2) return list[0];
    const thai = s.id==='th';
    if (thai ? level===0 : level===1) return careless(s,list,rand);
     
     
    if (thai && level===1) positional=false;
    const small = s.b.filter(Boolean).length<=5;
    const wide = level===4 || thai && level===3 && small;
    const end = performance.now()+(wide ? 700 : 80);
    let left = wide ? (small ? 32000 : 7200) : small ? 5000 : 1350;
    const stop = {}, win = 100000;
    function search(t,d,lo,hi,ply) {
      if (--left<0 || !(left%32) && performance.now()>end) throw stop;
      const ms = moves(t);
      const outcome=result(t,ms);
      if (outcome!=null) return outcome ? ply-win : 0;
      if (d<=0 && !ms[0].take.length) return value(t,positional);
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
    const depth = thai && level===1 ? 1 : thai && level===2 ? 3 : small ? 18 : 8;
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
   
   
  function prepare(s,level,rand=Math.random) {
    level=Levels.gear(sets[s.id].strength,level,rand);
    const list=moves(s);
    if (list.length<2) return {move:list[0]};
    if (level===1) return {move:careless(s,list,rand)};
    return {level,rolls:Array.from({length:list.length-1},()=>rand())};
  }
  function search(s,level,rolls) {
    let i=0;
    return choose(s,level,()=>rolls[i++]);
  }
   
  return { sets,board,start,opening,moves,after,result,drawReason,prepare,search,
    choose:(s,level,rand=Math.random,...a) => choose(s,s.id==='th' ? level : Levels.gear(sets[s.id].strength,level,rand),rand,...a) };
})();
if (typeof module !== 'undefined') module.exports = Checkers;

self.onmessage=({data:{game,method,args}})=>{
  const rules=Checkers;
  self.postMessage({move:rules[method](...args),cache:method==='decide'?args[2]:null});
};
