 
(() => {
  function method(target,name,value) {
    if (!target[name]) Object.defineProperty(target,name,{value,writable:true,configurable:true});
  }
  function at(index) {
    const n=Math.trunc(index)||0, i=n<0 ? this.length+n : n;
    if (i>=0 && i<this.length) return this[i];
  }
  for (const prototype of [Array.prototype,String.prototype,Object.getPrototypeOf(Uint8Array.prototype)]) {
    method(prototype,'at',at);
    if (prototype===String.prototype) continue;
    method(prototype,'findLastIndex',function(test,that) {
      for (let i=this.length-1;i>=0;i--) if (test.call(that,this[i],i,this)) return i;
      return -1;
    });
    method(prototype,'findLast',function(test,that) {
      const i=this.findLastIndex(test,that);
      if (i>=0) return this[i];
    });
  }
  method(String.prototype,'replaceAll',function(find,put) {
    return this.replace(find instanceof RegExp ? find : new RegExp(String(find).replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'g'),put);
  });
  if (globalThis.Element) {
    for (const prototype of [Element.prototype,Document.prototype,DocumentFragment.prototype]) method(prototype,'replaceChildren',function(...nodes) {
      while (this.lastChild) this.removeChild(this.lastChild);
      this.append(...nodes);
    });
    method(Element.prototype,'getAnimations',()=>[]);
  }
  if (typeof Intl!=='undefined' && !Intl.Segmenter) Intl.Segmenter=class { segment(text) { return [...text].map(segment=>({segment})); } };
  method(Object,'hasOwn',(o,k)=>Object.prototype.hasOwnProperty.call(o,k));
   
  method(globalThis,'structuredClone',value=>{
    const copies=new Map();
    function copy(x) {
      if (!x || typeof x!=='object') return x;
      if (copies.has(x)) return copies.get(x);
      if (ArrayBuffer.isView(x) || x instanceof ArrayBuffer) return x.slice();
      const out=Array.isArray(x)?new Array(x.length):{};
      copies.set(x,out);
      for (const k of Object.keys(x)) out[k]=copy(x[k]);
      return out;
    }
    return copy(value);
  });
})();
 
 
 
 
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
 
 
 
var Riichi = (() => {
  let rand = Math.random;
  const range = n => Array.from({length:n}, (_,i) => i), seats = range(4), kinds = range(34);
  const next = p => (p+1)%4, kind = t => t >> 2, total = a => a.reduce((s,x) => s+x, 0);
  const suit = k => k < 27 ? Math.floor(k/9) : 3, EDGE = kinds.map(k => k > 26 || k%9 === 0 || k%9 === 8);
  const GREEN = [19,20,21,23,25,32], RED = [16,52,88], isRed = (o,t) => !!o.red && RED.includes(t);
  const doraOf = k => k < 27 ? (k%9 === 8 ? k-8 : k+1) : k < 31 ? 27+(k-26)%4 : 31+(k-30)%3;
  const count = tiles => { const c = new Int8Array(34); for (const t of tiles) c[t >> 2]++; return c; };

   
   
  const POW = range(9).map(i => 5**i), memo = [new Map(), new Map()];
  function cost(key, runs) {
    const cache = memo[runs]; let out = cache.get(key);
    if (out) return out;
    let now = new Uint8Array(250).fill(99); now[0] = 0;
    for (let i=0, rest=key; i<(runs ? 9 : 7); i++, rest=Math.floor(rest/5)) {
      const have = rest%5, then = new Uint8Array(250).fill(99);
      for (let s=0; s<250; s++) {
        if (now[s] === 99) continue;
        const a = s%5, b = Math.floor(s/5)%5, m = Math.floor(s/25)%5, h = Math.floor(s/125);
        for (let r=0; r<=(runs && i<7 ? 4-m : 0); r++) for (let t=0; t<2 && m+r+t<5; t++) for (let q=0; q+h<2; q++) {
          const need = a+b+r+3*t+2*q, to = r+5*a+25*(m+r+t)+125*(h+q);
          if (need < 5) then[to] = Math.min(then[to], now[s]+Math.max(0,need-have));
        }
      }
      now = then;
    }
    out = new Uint8Array(10);
    for (let m=0; m<5; m++) { out[m] = now[25*m]; out[m+5] = now[25*m+125]; }
    cache.set(key,out); return out;
  }
  function keysOf(c) { const k = [0,0,0,0]; for (let i=0; i<34; i++) if (c[i]) k[suit(i)] += c[i]*POW[i%9]; return k; }
  const X = new Uint8Array(10), Y = new Uint8Array(10);
  function merge(a, b, out, sets) {
    for (let m=0; m<=sets; m++) {
      let bare = 99, pair = 99;
      for (let j=0; j<=m; j++) {
        bare = Math.min(bare, a[j]+b[m-j]);
        pair = Math.min(pair, a[j+5]+b[m-j], a[j]+b[m-j+5]);
      }
      out[m] = bare; out[m+5] = pair;
    }
  }
  function distance(k, sets) {  
    merge(cost(k[0],1),cost(k[1],1),X,sets); merge(X,cost(k[2],1),Y,sets);
    const z = cost(k[3],0); let best = 99;
    for (let j=0; j<=sets; j++) best = Math.min(best, Y[j+5]+z[sets-j], Y[j]+z[sets-j+5]);
    return best;
  }
   
  function shanten(c, melds=0) {
    const best = distance(keysOf(c),4-melds)-1;
    if (melds) return best;
    let ones = 0, pairs = 0, ends = 0, twin = 0;
    for (let i=0; i<34; i++) if (c[i]) {
      ones++; if (c[i] > 1) pairs++;
      if (EDGE[i]) { ends++; if (c[i] > 1) twin = 1; }
    }
    return Math.min(best, 6-pairs+Math.max(0,7-ones), 13-ends-twin);
  }
  function waits(c, melds=0) {
    if (shanten(c,melds)) return [];
    return kinds.filter(k => { if (c[k] > 3) return false; c[k]++; const won = shanten(c,melds) < 0; c[k]--; return won; });
  }

   
  function readings(c) {
    const out = [], g = [];
    function walk(i, pair) {
      while (i < 34 && !c[i]) i++;
      if (i === 34) { out.push({pair, sets:g.slice()}); return; }
      if (c[i] > 2) { c[i] -= 3; g.push({k:i}); walk(i,pair); g.pop(); c[i] += 3; }
      if (i < 27 && i%9 < 7 && c[i+1] && c[i+2]) {
        c[i]--; c[i+1]--; c[i+2]--; g.push({k:i, run:true}); walk(i,pair); g.pop(); c[i]++; c[i+1]++; c[i+2]++;
      }
    }
    for (const pair of kinds) if (c[pair] > 1) { c[pair] -= 2; walk(0,pair); c[pair] += 2; }
    return out;
  }
  const up = n => Math.ceil(n/100)*100, LIMITS = [[13,8000],[11,6000],[8,4000],[6,3000],[5,2000]];
  const basePoints = (han, fu) => (LIMITS.find(([n]) => han >= n) || [0,Math.min(2000,fu*2**(han+2))])[1];
   
   
  function value(w) {
    const {melds,o} = w, win = kind(w.t), c = count(w.tiles), closed = melds.every(m => !m.open);
    if (shanten(c,melds.length) >= 0) return;
    const all = [...w.tiles, ...melds.flatMap(m => m.tiles)], ks = all.map(kind);
    const honors = ks.some(k => k > 26), suits = new Set(ks.filter(k => k < 27).map(suit)), ends = ks.every(k => EDGE[k]);
    const called = melds.map(m => ({k:Math.min(...m.tiles.map(kind)), run:m.type === 'chi', kan:m.type === 'kan', open:m.open}));
    const luck = [], top = [], found = [];
    if (w.riichi) luck.push([w.riichi > 1 ? 'double' : 'riichi', w.riichi]);
    if (w.ippatsu) luck.push(['ippatsu',1]);
    if (w.tsumo && closed) luck.push(['tsumo',1]);
    if (w.rob) luck.push(['chankan',1]);
    if (w.kan) luck.push(['rinshan',1]); else if (w.last) luck.push([w.tsumo ? 'haitei' : 'houtei',1]);
    if (!ks.some(k => EDGE[k]) && (closed || o.open)) luck.push(['tanyao',1]);
    const flush = suits.size !== 1 ? [] : honors ? [['honitsu',closed ? 3 : 2]] : [['chinitsu',closed ? 6 : 5]];
    const hits = signs => total(signs.map(i => ks.filter(k => k === doraOf(i)).length));
    const bonus = [['dora',hits(w.dora)+(w.doraCount || 0)],['ura',w.riichi ? hits(w.ura || []) : 0],['red',all.filter(t => isRed(o,t)).length]].filter(b => b[1]);
    if (w.first) top.push(w.first);
    if (!suits.size) top.push('tsuuiisou');
    if (ks.every(k => GREEN.includes(k))) top.push('ryuuiisou');
    if (ends && !honors) top.push('chinroutou');
    function add(yaku, parts, more=[]) {
      const limit = [...top,...more];
      if (limit.length) {
        found.push({yaku:limit.map(y => [y,0]), yakuman:limit.length, han:0, fu:0, sum:0, parts:[], base:8000*limit.length});
      } else if (yaku.length) {
        const list = [...yaku,...bonus], han = total(list.map(y => y[1])), sum = total(parts.map(x => x[1]));
        const fu = sum === 25 ? 25 : Math.ceil(sum/10)*10;
        found.push({yaku:list, yakuman:0, han, fu, sum, parts, base:basePoints(han,fu)});
      }
    }
    if (!melds.length) {
      const own = kinds.filter(k => c[k]);
      if (own.length === 13 && ends) add([],[],['kokushi']);
      if (own.length === 7 && own.every(k => c[k] === 2)) add([...luck,['chiitoi',2],...(ends ? [['honroutou',2]] : []),...flush],[['chiitoi',25]]);
    }
    const s = suits.size === 1 && !honors && !melds.length ? 9*[...suits][0] : -1;
    const gates = s >= 0 && c[s] > 2 && c[s+8] > 2 && range(7).every(i => c[s+i+1]);
    for (const {pair,sets} of readings(c)) for (let at=-1; at<sets.length; at++) {
      const g = sets[at];
      if (g ? g.run ? win < g.k || win > g.k+2 : win !== g.k : win !== pair) continue;
       
      const groups = [...sets.map((x,i) => ({...x, open:i === at && !x.run && !w.tsumo})), ...called];
      const wait = !g ? 'tanki' : !g.run ? '' : win === g.k+1 ? 'kanchan' : win === g.k ? g.k%9 === 6 && 'penchan' : g.k%9 === 0 && 'penchan';
      const runs = groups.filter(x => x.run), trips = groups.filter(x => !x.run), has = k => trips.some(x => x.k === k);
      const hidden = trips.filter(x => !x.open).length, kans = trips.filter(x => x.kan).length;
      const worthy = k => k > 30 ? 2 : 2*((k === 27+w.seat)+(k === 27+w.wind));
      const pinfu = closed && runs.length === 4 && !wait && !worthy(pair);
      const parts = [['base',20]];
      if (closed && !w.tsumo) parts.push(['menzen',10]);
      for (const x of trips) parts.push([x.kan ? x.open ? 'minkan' : 'ankan' : x.open ? 'minko' : 'anko',(x.kan ? 8 : 2)*(x.open ? 1 : 2)*(EDGE[x.k] ? 2 : 1),x.k]);
      if (worthy(pair)) parts.push(['pair',worthy(pair),pair]);
      if (wait) parts.push([wait,2]);
      if (w.tsumo && !pinfu) parts.push(['self',2]);
      if (parts.length === 1 && !pinfu) parts.push(['open',10]);
      const yaku = luck.slice();
      if (pinfu) yaku.push(['pinfu',1]);
      if (closed) {
        const twins = new Map(); for (const x of runs) twins.set(x.k,(twins.get(x.k)||0)+1);
        const n = total([...twins.values()].map(x => Math.floor(x/2)));
        if (n) yaku.push(n > 1 ? ['ryanpeikou',3] : ['iipeikou',1]);
      }
      if (has(27+w.seat)) yaku.push(['seat',1,w.seat]);
      if (has(27+w.wind)) yaku.push(['round',1,w.wind]);
      ['haku','hatsu','chun'].forEach((y,i) => { if (has(31+i)) yaku.push([y,1]); });
      const run = k => runs.some(x => x.k === k);
      if (range(9).some(n => run(n) && run(n+9) && run(n+18))) yaku.push(['sanshoku',closed ? 2 : 1]);
      if ([0,9,18].some(n => run(n) && run(n+3) && run(n+6))) yaku.push(['ittsuu',closed ? 2 : 1]);
      if (runs.length && EDGE[pair] && groups.every(x => EDGE[x.k] || x.run && x.k%9 === 6)) yaku.push(honors ? ['chanta',closed ? 2 : 1] : ['junchan',closed ? 3 : 2]);
      if (trips.length === 4) yaku.push(['toitoi',2]);
      if (hidden === 3) yaku.push(['sanankou',2]);
      if (range(9).some(n => has(n) && has(n+9) && has(n+18))) yaku.push(['doukou',2]);
      if (kans === 3) yaku.push(['sankantsu',2]);
      if (ends) yaku.push(['honroutou',2]);
      const dragons = [31,32,33].filter(has).length, winds = [27,28,29,30].filter(has).length, more = [];
      if (dragons === 2 && pair > 30) yaku.push(['shousangen',2]);
      if (hidden === 4) more.push('suuankou');
      if (dragons === 3) more.push('daisangen');
      if (winds === 4) more.push('daisuushii'); else if (winds === 3 && pair > 26 && pair < 31) more.push('shousuushii');
      if (kans === 4) more.push('suukantsu');
      if (gates) more.push('chuuren');
      add([...yaku,...flush],parts,more);
    }
    return found.sort((a,b) => b.base-a.base || b.han-a.han || b.fu-a.fu)[0];
  }

   
  function charge(d, dealer, p, from, base, honba=0) {
    for (const q of from < 0 ? seats.filter(q => q !== p) : [from]) {
      const x = from < 0 ? up(base*(p === dealer || q === dealer ? 2 : 1))+100*honba : up(base*(p === dealer ? 6 : 4))+300*honba;
      d[q] -= x; d[p] += x;
    }
  }
  function start(o={}) {
    return deal({o:{length:0, red:true, open:true, ...o}, first:Math.floor(rand()*4), round:0, honba:0, sticks:0, points:seats.map(() => 25000)});
  }
  function deal({o,first,round,honba,sticks,points}) {
    const wall = range(136);
    for (let i=135; i>0; i--) { const j = Math.floor(rand()*(i+1)); [wall[i],wall[j]] = [wall[j],wall[i]]; }
    const spare = wall.splice(0,4), signs = wall.splice(0,5), under = wall.splice(0,5), dealer = (first+round)%4;
    const S = {o, first, round, honba, sticks, points:points.slice(), dealer, wall, spare, signs, under, shown:1, late:0,
      hand:seats.map(() => wall.splice(-13).sort((a,b) => a-b)), melds:seats.map(() => []), river:seats.map(() => []),
      riichi:[0,0,0,0], quick:[0,0,0,0], miss:[0,0,0,0], pao:[0,0,0,0], still:true, turns:0, turn:dealer, claim:null, result:null};
    draw(S); return S;
  }
  const advance = S => deal({...S, round:S.result.round, honba:S.result.honba});
  function draw(S, kan=false) {  
    const t = kan ? S.spare.pop() : S.wall.pop();
    if (kan) { S.spare.unshift(S.wall.shift()); S.still = false; S.quick = [0,0,0,0]; }
    S.hand[S.turn].push(t);
    Object.assign(S, {phase:'play', claim:null, drawn:t, kan, ban:[]});
  }
  const windOf = S => S.round >> 2, seatOf = (S,p) => (p-S.dealer+4)%4;
  const closed = (S,p) => S.melds[p].every(m => !m.open), kans = (S,p) => S.melds[p].filter(m => m.type === 'kan').length;
  const allKans = S => total(seats.map(p => kans(S,p)));
   
  function worth(S, p, t, tsumo, more={}) {
    return value({tiles:tsumo ? S.hand[p] : [...S.hand[p],t], melds:S.melds[p], t, tsumo, seat:seatOf(S,p), wind:windOf(S), riichi:S.riichi[p],
      ippatsu:S.quick[p], kan:tsumo && S.kan, rob:!tsumo && !!S.claim && S.claim.type !== 'discard', last:!S.wall.length,
      first:tsumo && S.still && !S.river[p].length ? p === S.dealer ? 'tenhou' : 'chiihou' : '',
      dora:S.signs.slice(0,S.shown).map(kind), ura:more.final ? S.under.slice(0,S.shown).map(kind) : [], o:S.o, ...more});
  }
  const ready = (S,p) => waits(count(S.hand[p]),S.melds[p].length);
  const burnt = (S,p,ws=ready(S,p)) => !!S.miss[p] || S.river[p].some(r => ws.includes(kind(r.t)));
   
  function pick(S, p, ks) {
    let out = [[]];
    for (const k of ks) out = out.flatMap(a => {
      const own = S.hand[p].filter(t => kind(t) === k && !a.includes(t));
      return [own.find(t => !isRed(S.o,t)),own.find(t => isRed(S.o,t))].filter(t => t != null).map(t => [...a,t]);
    });
    const seen = new Set();
    return out.filter(a => { const id = a.slice().sort((x,y) => x-y).join(); return !seen.has(id) && seen.add(id); });
  }
   
  function bans(k, ks) {
    if (ks[0] === ks[1]) return [k];
    const low = Math.min(...ks), far = k < low ? k+3 : k > low+1 ? k-3 : -1;
    return far >= 0 && far < 27 && suit(far) === suit(k) ? [k,far] : [k];
  }
  function options(S, p) {
    const out = {}; if (S.result) return out;
    const h = S.hand[p], c = count(h), n = S.melds[p].length;
    if (S.phase === 'play') {
      if (p !== S.turn) return out;
      if (S.drawn >= 0) {
        const k = kind(S.drawn), far = shanten(c,n);
        if (far < 0 && worth(S,p,S.drawn,true)) out.tsumo = true;
        if (S.wall.length && allKans(S) < 4) {
          const ok = kinds.filter(x => c[x] === 4 && (!S.riichi[p] || x === k && calm(c,n,k)) || c[x] && S.melds[p].some(m => m.type === 'pon' && kind(m.t) === x));
          if (ok.length) out.kan = ok;
        }
        if (S.still && !S.river[p].length && kinds.filter(x => c[x] && EDGE[x]).length > 8) out.abort = true;
        if (!S.riichi[p] && closed(S,p) && S.points[p] >= 1000 && S.wall.length > 3 && far < 1) {
          const ok = kinds.filter(x => { if (!c[x]) return false; c[x]--; const s = shanten(c,n); c[x]++; return s === 0; });
          if (ok.length) out.riichi = h.filter(t => ok.includes(kind(t)));
        }
      }
      out.discard = S.riichi[p] ? [S.drawn] : h.filter(t => !S.ban.includes(kind(t)));
      return out;
    }
    const {t,from,type,doom} = S.claim, k = kind(t);
    if (p === from) return out;
    if (c[k] < 4) {
      c[k]++;
      if (shanten(c,n) < 0) {
        const v = worth(S,p,t,false);
        if (v && (type !== 'closed' || v.yaku.some(y => y[0] === 'kokushi')) && !burnt(S,p)) out.ron = true;
      }
      c[k]--;
    }
    if (type !== 'discard' || doom || !S.wall.length || S.riichi[p]) return out;
     
    const free = ks => { const ban = bans(k,ks), left = c.slice(); ks.forEach(x => left[x]--); return kinds.some(x => left[x] > 0 && !ban.includes(x)); };
    if (c[k] > 1 && free([k,k])) out.pon = pick(S,p,[k,k]);
    if (c[k] === 3 && allKans(S) < 4) out.kan = [k];
    if (p === next(from) && k < 27) {
      const ways = [[k-2,k-1],[k-1,k+1],[k+1,k+2]].filter(ks => ks.every(x => x >= 0 && suit(x) === suit(k) && c[x]) && free(ks));
      if (ways.length) out.chi = ways.flatMap(ks => pick(S,p,ks));
    }
    return out;
  }
   
  function calm(c, n, k) {
    const a = c.slice(), b = c.slice(); a[k] = 3; b[k] = 0;
    return String(waits(a,n)) === String(waits(b,n+1));
  }
  const same = (a, b) => a && b && a.length === b.length && a.every(x => b.includes(x));
  function play(S, a, p=S.turn) {
    if (S.result) return false;
    const w = S.claim;
    if (w && (!w.wait.includes(p) || w.got[p])) return false;
    const can = options(S,p), {type} = a;
    if (w) {
      if (type !== 'pass' && !(type === 'ron' ? can.ron : type === 'kan' ? can.kan : can[type]?.some(x => same(x,a.tiles)))) return false;
      w.got[p] = a;
      if (w.wait.every(q => w.got[q])) settle(S);
      return true;
    }
    if (type === 'tsumo' && can.tsumo) finish(S,[p]);
    else if (type === 'abort' && can.abort) close(S,{type:'void', why:'nine', p, stay:true});
    else if (type === 'kan' && can.kan?.includes(a.k)) {
      const own = S.hand[p].filter(t => kind(t) === a.k), added = S.melds[p].some(m => m.type === 'pon' && kind(m.t) === a.k);
      S.hand[p] = S.hand[p].filter(t => kind(t) !== a.k).sort((x,y) => x-y);
      ask(S,{type:added ? 'added' : 'closed', t:own[0], tiles:own, from:p});
    } else if (type === 'discard' && (a.riichi ? can.riichi : can.discard)?.includes(a.t)) {
      const river = S.river[p], first = S.still && !river.length;
      S.hand[p] = S.hand[p].filter(t => t !== a.t).sort((x,y) => x-y);
      river.push({t:a.t, n:++S.turns, ...(a.t === S.drawn ? {cut:1} : {}), ...(a.riichi ? {side:1} : {})});
      S.shown += S.late; S.late = 0;
      if (!S.riichi[p]) S.miss[p] = 0;
      S.quick[p] = 0;
      ask(S,{type:'discard', t:a.t, from:p, riichi:a.riichi ? first ? 2 : 1 : 0});
    } else return false;
    return true;
  }
   
  function ask(S, w) {
    S.phase = 'claim'; S.drawn = -1; S.kan = false;
    const owners = seats.filter(p => kans(S,p)), firsts = seats.map(p => S.river[p].length === 1 ? kind(S.river[p][0].t) : -1);
    const doom = w.type !== 'discard' ? '' : S.still && S.turns === 4 && firsts[0] > 26 && firsts[0] < 31 && firsts.every(k => k === firsts[0]) ? 'winds' :
      w.riichi && seats.every(p => p === w.from || S.riichi[p]) ? 'riichi' : allKans(S) === 4 && owners.length > 1 ? 'kans' : '';
    S.claim = {...w, doom, got:{}, wait:[]};
    S.claim.wait = seats.filter(p => Object.keys(options(S,p)).length);
    if (!S.claim.wait.length) settle(S);
  }
  function settle(S) {
    const w = S.claim, {from,t} = w, k = kind(t), order = [1,2,3].map(i => (from+i)%4), said = x => order.filter(p => w.got[p]?.type === x);
    const rons = said('ron');
    if (rons.length === 3) return close(S,{type:'void', why:'three', stay:true});
    if (rons.length) return finish(S,rons);
    if (w.type !== 'closed') for (const p of order) if (ready(S,p).includes(k)) S.miss[p] = 1;
    if (w.riichi) { S.riichi[from] = w.riichi; S.points[from] -= 1000; S.sticks++; S.quick[from] = 1; }
    if (w.type === 'closed') {
      S.melds[from].push({type:'kan', open:false, tiles:w.tiles, t, from}); S.shown += S.late+1; S.late = 0;
      return draw(S,true);
    }
    if (w.type === 'added') {
      const m = S.melds[from].find(m => m.type === 'pon' && kind(m.t) === k);
      m.type = 'kan'; m.tiles.push(t); m.added = t; S.shown += S.late; S.late = 1;
      return draw(S,true);
    }
    if (w.doom) return close(S,{type:'void', why:w.doom, stay:true});
    const p = [...said('pon'),...said('kan'),...said('chi')][0];
    if (p == null) {
      if (!S.wall.length) return drain(S);
      S.turn = next(from); return draw(S);
    }
    const {type} = w.got[p], tiles = type === 'kan' ? S.hand[p].filter(x => kind(x) === k) : w.got[p].tiles;
    S.river[from].at(-1).gone = 1; S.still = false; S.quick = [0,0,0,0]; S.turn = p;
    S.hand[p] = S.hand[p].filter(x => !tiles.includes(x));
    S.melds[p].push({type, open:true, tiles:[...tiles,t].sort((a,b) => a-b), t, from});
    const sets = S.melds[p].filter(m => m.type !== 'chi').map(m => kind(m.t));
    if (k > 30 && sets.filter(x => x > 30).length === 3) S.pao[p] = {yaku:'daisangen', q:from};
    if (k > 26 && k < 31 && sets.filter(x => x > 26 && x < 31).length === 4) S.pao[p] = {yaku:'daisuushii', q:from};
    if (type === 'kan') { S.late++; return draw(S,true); }
    Object.assign(S, {phase:'play', claim:null, drawn:-1, kan:false, ban:bans(k,tiles.map(kind))});
  }
  function finish(S, winners) {
    const w = S.claim, from = w ? w.from : -1, t = w ? w.t : S.drawn, d = [0,0,0,0];
    const wins = winners.map((p,i) => {
      const v = worth(S,p,t,!w,{final:true}), gain = [0,0,0,0], honba = i ? 0 : S.honba, debt = S.pao[p], owes = debt && debt.q !== from && v.yaku.some(y => y[0] === debt.yaku);
      if (owes) {
         
        const x = p === S.dealer ? 48000 : 32000, half = w ? x/2 : x;
        gain[debt.q] -= half+(w ? 0 : 300*honba); gain[p] += x+300*honba;
        if (w) gain[from] -= half+300*honba;
        if (v.base > 8000) charge(gain,S.dealer,p,from,v.base-8000);
      } else charge(gain,S.dealer,p,from,v.base,honba);
      gain.forEach((x,q) => { d[q] += x; });
      return {p, t, from, v, gain, honba, ...(owes ? {pao:debt.q} : {})};
    });
    const sticks = S.sticks; d[winners[0]] += 1000*sticks; S.sticks = 0;
    close(S,{type:'win', wins, d, sticks, stay:winners.includes(S.dealer)});
  }
  function drain(S) {  
    const tenpai = seats.map(p => ready(S,p).length > 0), n = tenpai.filter(Boolean).length, d = [0,0,0,0];
    const flow = seats.filter(p => S.river[p].length && S.river[p].every(r => !r.gone && EDGE[kind(r.t)]));
    if (flow.length) for (const p of flow) charge(d,S.dealer,p,-1,2000);
    else if (n%4) seats.forEach(p => { d[p] = tenpai[p] ? 3000/n : -3000/(4-n); });
    close(S,{type:'draw', tenpai, flow, d, stay:tenpai[S.dealer]});
  }
  const ranking = S => seats.slice().sort((a,b) => S.points[b]-S.points[a] || (a-S.first+4)%4-(b-S.first+4)%4);
  function close(S, r) {
    const last = S.o.length ? 7 : 3, d = r.d || [0,0,0,0], before = S.points;
    S.points = before.map((x,i) => x+d[i]); S.phase = 'end'; S.claim = null;
    const lead = ranking(S)[0], best = S.points[lead], round = S.round+Number(!r.stay);
     
    const over = Math.min(...S.points) < 0 || (r.stay ? S.round >= last && r.type !== 'void' && lead === S.dealer && best >= 30000 : round > last && (best >= 30000 || round > last+4));
    if (over) { S.points[lead] += 1000*S.sticks; S.sticks = 0; }
    S.result = {...r, d, before, round, honba:r.type === 'win' && !r.stay ? 0 : S.honba+1, over, rank:over ? ranking(S) : null};
  }

   
  function unseen(S, p) {  
    const left = new Int8Array(34).fill(4), see = t => { left[kind(t)]--; };
    S.hand[p].forEach(see); S.signs.slice(0,S.shown).forEach(see);
    for (const q of seats) { for (const r of S.river[q]) if (!r.gone) see(r.t); for (const m of S.melds[q]) m.tiles.forEach(see); }
    if (S.claim && S.claim.type !== 'discard') (S.claim.tiles || [S.claim.t]).forEach(see);
    return left;
  }
  const honorsOf = (S,p) => [31,32,33,27+seatOf(S,p),27+windOf(S)];
   
  function frame(S, p, melds=S.melds[p]) {
    const ks = melds.flatMap(m => m.tiles.map(kind)), yaku = honorsOf(S,p), suits = [...new Set(ks.filter(k => k < 27).map(suit))];
    return {n:melds.length, closed:melds.every(m => !m.open), yaku, suits, simple:S.o.open && !ks.some(k => EDGE[k]), trips:melds.every(m => m.type !== 'chi'),
      sets:total(melds.map(m => m.type === 'chi' ? 0 : yaku.filter(y => y === kind(m.t)).length)), tiles:melds.flatMap(m => m.tiles), han:0};
  }
   
  function far(c, x, left) {
    x.han = 0;
    if (x.closed) return shanten(c,x.n);
    const sets = 4-x.n, k = keysOf(c); let best = 9;
    const take = (s, han) => { if (s < best || s === best && han > x.han) { best = s; x.han = han; } };
    const own = x.sets+x.yaku.filter(y => c[y] > 2).length;
    if (own) take(distance(k,sets)-1,own);
    else if (sets) for (const y of new Set(x.yaku)) if (c[y] === 2 && left[y] > 0) {
      k[3] -= 2*POW[y-27]; take(distance(k,sets-1),x.yaku.filter(z => z === y).length); k[3] += 2*POW[y-27];
    }
    if (x.simple) take(distance([0,1,2].map(s => k[s]-c[9*s]-c[9*s+8]*POW[8]).concat(0),sets)-1,1);
    if (x.suits.length < 2) {
      const s = x.suits.length ? x.suits[0] : [0,1,2].sort((a,b) => k[b]%4-k[a]%4)[0];
      take(distance([0,1,2].map(i => i === s ? k[i] : 0).concat(k[3]),sets)-1,2+own);
    }
    if (x.trips) {
      const a = Array.from(c).sort((p,q) => q-p); let need = Math.max(0,2-a[sets]);
      for (let i=0; i<sets; i++) need += Math.max(0,3-a[i]);
      take(need-1,2+own);
    }
    return best;
  }
  function gain(c, x, left, s) {  
    let n = 0;
    for (let k=0; k<34; k++) if (left[k] > 0 && c[k] < 4) { c[k]++; if (far(c,x,left) < s) n += left[k]; c[k]--; }
    return n;
  }
   
  function risk(S, q, k, left) {
    const river = S.river[q], since = (S.riichi[q] ? river.find(r => r.side) : river.at(-1))?.n || 0;
    const safe = x => river.some(r => kind(r.t) === x) || S.river.some(a => a.some(r => r.n > since && kind(r.t) === x));
    if (safe(k)) return 0;
    if (k > 26) return [.1,1,3,5][Math.min(3,left[k])];
    const n = k%9, at = i => n+i >= 0 && n+i < 9 ? left[k+i] : 0; let out = Math.min(1,left[k]/2);
    for (const i of [-1,1]) if (at(i) && at(2*i)) out += n+3*i >= 0 && n+3*i < 9 ? safe(k+3*i) ? 0 : 5.5 : 1;
    if (at(-1) && at(1)) out += 1.2;
    return out;
  }
   
  function threats(S, p) {
    return seats.filter(q => q !== p).map(q => {
      const turn = S.river[q].length, open = S.melds[q].filter(m => m.open), boss = q === S.dealer ? 1.5 : 1;
      if (S.riichi[q]) return [q,1,6000*boss];
      const doras = open.flatMap(m => m.tiles).filter(t => isRed(S.o,t) || S.signs.slice(0,S.shown).some(i => doraOf(kind(i)) === kind(t))).length;
      const likely = open.length ? Math.min(.95,[0,.02,.1,.35,.95][open.length]+turn/18*[0,.25,.5,.6,0][open.length]) : Math.max(0,turn-9)*.012;
      return [q,likely,(open.length ? 1800+1800*doras : 4500)*boss];
    });
  }
  const POINTS = [700,1300,2600,5000,7700,8000,12000,12000,16000,16000,16000,24000,24000,32000];
  const points = (han, boss) => { const h = Math.min(13,Math.max(0,han)), i = Math.floor(h); return (POINTS[i]+(h-i)*((POINTS[i+1] || 32000)-POINTS[i]))*(boss ? 1.5 : 1); };
   
  function guess(S, c, x, reds, tune=TUNE) {
    const signs = S.signs.slice(0,S.shown).map(t => doraOf(kind(t)));
    let han = reds+total(signs.map(d => c[d]+x.tiles.filter(t => kind(t) === d).length))+x.tiles.filter(t => isRed(S.o,t)).length;
    if (!x.closed) return han+x.han+tune.open;
    let ends = 0, most = 0; const per = [0,0,0,0];
    for (let k=0; k<34; k++) { if (EDGE[k]) ends += c[k]; per[suit(k)] += c[k]; }
    for (const s of [0,1,2]) most = Math.max(most,per[s]);
    for (const y of x.yaku) han += c[y] > 2 ? 1 : c[y] > 1 ? .4 : 0;
    return han+tune.closed+(ends === 0 ? 1 : ends === 1 ? .6 : ends < 4 ? .2 : 0)+(most+per[3] > 12 ? 3 : most+per[3] > 11 ? 1 : 0);
  }
   
   
  const CLOSED = [[.12,1.18,5,1.03,0],[-1.38,.6,12,1.54,1.27],[-2.58,.81,24,2.63,0],[-3.8,.78,40,4.46,0],[-5,1.2,60,6,0]];
  const OPEN = [[.11,.97,5,1.01,0],[-.99,.62,12,1.87,.7],[-1.84,.73,24,2.29,0],[-3.4,1,40,4.5,0],[-5,1,60,6,0]], ALARM = [-.25,-.4,-.7,-1.2,-2];
  function chance(s, n, good, turns, closed, alarm) {
    if (n <= 0 || turns < 1) return 0;
    const [a,b,usual,c,d] = (closed ? CLOSED : OPEN)[Math.min(4,s)];
    return 1/(1+Math.exp(-(a+b*Math.log(n/usual)+c*Math.log(turns/10)+d*Math.log(Math.max(.5,good)/5)+(alarm ? ALARM[Math.min(4,s)] : 0)-Math.max(0,s-4))));
  }
   
   
  const TUNE = {keep:8, push:.042, call:.8, open:.3, closed:2.8, draw:1200, risky:3};
   
  function rate(S, p, x, allowed, level, tune=TUNE) {
    const h = S.hand[p], c = count(h), left = unseen(S,p), turns = Math.floor(S.wall.length/4), boss = p === S.dealer;
    const foes = threats(S,p), alarm = foes.some(f => S.riichi[f[0]]), reds = h.filter(t => isRed(S.o,t)).length, signs = S.signs.slice(0,S.shown).map(t => doraOf(kind(t)));
    const danger = k => total(foes.map(([q,likely,pay]) => likely*pay*risk(S,q,k,left)/100))*(signs.includes(k) ? 1.4 : 1);
    const list = [];
    for (const k of new Set(allowed.map(kind))) {
      const own = allowed.filter(t => kind(t) === k), t = own.find(a => !isRed(S.o,a)) ?? own[0];
      c[k]--; list.push({t, k, s:far(c,x,left), red:isRed(S.o,t)}); c[k]++;
    }
    const least = Math.min(...list.map(a => a.s));
    for (const a of list) {
      const {k} = a; c[k]--;
      a.n = a.s < least+(level > 2 && alarm ? 2 : 1) ? gain(c,x,left,a.s) : 0;
      far(c,x,left);
      const num = k < 27, n = k%9, base = num ? Math.min(n,8-n,3)*1.1+1 : x.yaku.includes(k) ? left[k] > 1 ? 2.4 : .8 : left[k] ? .4 : 0;
      a.keep = base+(signs.some(d => d === k) ? 3 : num && signs.some(d => suit(d) === suit(k) && Math.abs(d-k) < 3) ? 1 : 0)+(a.red ? 4 : 0);
      a.han = guess(S,c,x,reds-Number(a.red),tune); a.risk = danger(k); c[k]++;
    }
    if (level < 3) return list.sort((a,b) => a.s-b.s || b.n-a.n || a.keep-b.keep);
    for (const a of list) {
      c[a.k]--;
      const pay = points(a.han,boss);
      if (a.s === 0) {
         
        const tiles = h.filter(t => t !== a.t), melds = S.melds[p], ws = waits(c,x.n).filter(k => left[k] > 0), live = total(ws.map(k => left[k]));
        const furiten = ws.some(k => k === a.k || S.river[p].some(r => kind(r.t) === k));
        const mean = more => {
          let sum = 0, can = 0;
          for (const k of ws) {
            const v = value({tiles:[...tiles,4*k+3], melds, t:4*k+3, tsumo:false, seat:seatOf(S,p), wind:windOf(S), riichi:0, dora:S.signs.slice(0,S.shown).map(kind), ura:[], o:S.o, ...more});
            if (v) { sum += left[k]*v.base*(!more.riichi ? 1 : v.base < 1000 ? 1.8 : v.base < 2000 ? 1.5 : 1.2); can += left[k]; }
          }
          return [can ? sum/can*(boss ? 6 : 4) : 0,can];
        };
        const [quiet,can] = mean({}), self = mean({tsumo:true})[0], calm = quiet ? (quiet*2+self)/3 : self;
        a.ev = chance(0,furiten ? live*.45 : can+.45*(live-can),5,turns,x.closed,alarm)*calm;
        if (x.closed && S.points[p] >= 1000 && S.wall.length > 3 && live) {
          const win = chance(0,furiten ? live*.45 : live,5,turns,true,alarm), loud = win*mean({riichi:1})[0]-1000*(1-win);
          if (loud > a.ev) { a.ev = loud; a.riichi = true; }
        }
      } else if (a.s === 1 && a.n) {
         
        let sum = 0;
        for (let k=0; k<34; k++) if (left[k] > 0 && c[k] < 4) {
          c[k]++;
          if (far(c,x,left) === 0) {
            let top = 0; left[k]--;
            for (let e=0; e<34; e++) if (c[e]) { c[e]--; if (far(c,x,left) === 0) top = Math.max(top,gain(c,x,left,0)); c[e]++; }
            left[k]++; sum += left[k]*top;
          }
          c[k]--;
        }
        a.ev = chance(1,a.n,sum/a.n,turns,x.closed,alarm)*pay;
      } else a.ev = chance(a.s,a.n,5,turns,x.closed,alarm)*pay;
       
      const ahead = total(foes.map(([,likely,pay]) => likely > .3 ? likely*pay : 0))*tune.push*(a.s ? Math.min(turns,3) : Math.min(turns*.5,tune.risky));
       
      if (a.s < 2) a.ev += tune.draw*Math.exp(-turns/6)*(a.s ? 1-(1-Math.min(.9,a.n/75))**turns : 1);
      a.value = Math.max(a.ev-ahead,0);
      a.score = a.value-a.risk-a.keep*tune.keep*(a.value ? 1 : .2);
      c[a.k]++;
    }
    return list.sort((a,b) => b.score-a.score);
  }
   
   
  function novice(S, p, can) {
    const h = S.hand[p], c = count(h), n = S.melds[p].length;
    const fits = k => {  
      const at = i => k < 27 && k%9+i >= 0 && k%9+i < 9 ? c[k+i] : 0;
      if (c[k] > 2 || at(1) && at(2) || at(-1) && at(1) || at(-1) && at(-2)) return 6;
      return Math.max(c[k] > 1 ? 3 : 0,at(-1) || at(1) ? 2.5 : at(-2) || at(2) ? 1.5 : 0)+(EDGE[k] ? 0 : .5);
    };
    if (S.phase === 'claim') {
      const k = kind(S.claim.t), s = shanten(c,n), ways = [...(can.pon || []).map(tiles => ({type:'pon',tiles})),...(can.chi || []).map(tiles => ({type:'chi',tiles}))];
      const a = ways[Math.floor(rand()*ways.length)];
      if (!a || rand() > (a.type === 'pon' ? .5 : .3)) return {type:'pass'};
      a.tiles.forEach(t => c[kind(t)]--);
      return shanten(c,n+1) < s ? a : {type:'pass'};
    }
    if (S.riichi[p]) return {type:'discard', t:S.drawn};
    if (can.abort) return {type:'abort'};
    const ready = can.discard.filter(t => { c[kind(t)]--; const s = shanten(c,n); c[kind(t)]++; return s === 0; });
    const pool = ready.length && rand() < .8 ? ready : can.discard, mood = kinds.map(k => fits(k)+rand()*1.5);
    const t = pool.reduce((a,b) => mood[kind(b)] < mood[kind(a)] || kind(a) === kind(b) && isRed(S.o,a) ? b : a);  
    return {type:'discard', t, ...(can.riichi?.includes(t) && rand() < .6 ? {riichi:true} : {})};
  }
  function choose(S, p=S.turn, level=2, tune=TUNE) {
    const can = options(S,p), h = S.hand[p];
    if (can.tsumo) return {type:'tsumo'};
    if (can.ron) return {type:'ron'};
    if (level === 1) return novice(S,p,can);
    const x = frame(S,p), left = unseen(S,p), c = count(h), alarm = seats.some(q => q !== p && S.riichi[q]);
    if (S.phase === 'claim') {
      const {t} = S.claim, k = kind(t), ways = [...(can.pon || []).map(tiles => ({type:'pon',tiles})),...(can.chi || []).map(tiles => ({type:'chi',tiles}))];
      if (!ways.length) return {type:'pass'};
      const s = far(c,x,left), n = gain(c,x,left,s), han = guess(S,c,x,h.filter(t => isRed(S.o,t)).length,tune);
      const turns = Math.floor(S.wall.length/4), boss = p === S.dealer;
      let top = null, now = level > 2 ? chance(s,n,5,turns,x.closed,alarm)*points(han,boss)*tune.call : s;
      for (const a of ways) {
        const meld = {type:a.type, open:true, tiles:[...a.tiles,t], t}, T = {...S, phase:'play', hand:S.hand.map((b,q) => q === p ? h.filter(x => !a.tiles.includes(x)) : b), melds:S.melds.map((b,q) => q === p ? [...b,meld] : b)};
        const y = frame(T,p), ban = bans(k,a.tiles.map(kind)), best = rate(T,p,y,T.hand[p].filter(t => !ban.includes(kind(t))),level,tune)[0];
        if (!best || best.s >= s && level < 3 || best.s > s) continue;
        if (level < 3) {
           
          if (alarm && best.s || !(y.sets || y.simple && best.s < 2 || best.s === 0) || best.s > 2) continue;
          if (best.s < now) { now = best.s; top = a; }
        } else if (best.score > now && !(alarm && best.s)) { now = best.score; top = a; }
      }
      return top || {type:'pass'};
    }
    if (S.riichi[p]) return can.kan ? {type:'kan', k:can.kan[0]} : {type:'discard', t:S.drawn};
    const edges = kinds.filter(k => c[k] && EDGE[k]).length;
    if (can.abort && edges < 11) return {type:'abort'};
    const list = rate(S,p,x,can.discard,level,tune), best = list[0];
    if (can.kan && !alarm) for (const k of can.kan) {
      const b = c.slice(), mine = c[k] === 4; b[k] = 0;
      const y = {...x, n:x.n+Number(mine), tiles:mine ? [...x.tiles,...h.filter(t => kind(t) === k)] : x.tiles};
      if (mine && far(b,y,left) <= best.s && (best.s < 3 || level === 2) || !mine && best.s < 2 && far(b,x,left) <= best.s) return {type:'kan',k};
    }
    if (level === 2) {
       
      const passed = k => seats.every(q => q === p || !S.riichi[q] || !risk(S,q,k,left));
      const slip = !alarm && best.s > 0 && rand() < .22 ? list.filter(a => a.s === best.s)[1+Math.floor(rand()*2)] : null;  
      const pick = alarm && best.s > 0 && list.find(a => passed(a.k)) || slip || best;
      return {type:'discard', t:pick.t, ...(can.riichi?.includes(pick.t) && pick.n ? {riichi:true} : {})};
    }
    return {type:'discard', t:best.t, ...(best.riichi && can.riichi?.includes(best.t) ? {riichi:true} : {})};
  }
   
  const player = Levels.wrap('riichi', choose, () => rand());
  return {choose:player, rate, frame, unseen, risk, start, deal, advance, play, options, value, worth, waits, shanten, ready, burnt, readings, count, kind, suit, isRed, doraOf, seatOf, windOf, ranking, closed, charge, basePoints,
    EDGE, random:f => rand = f};
})();
if (typeof module !== 'undefined') module.exports = Riichi;
 
 
var RiichiHands = (() => {
  const examples = {
    riichi:'123m 567s 789p 444m 22s',
    tsumo:'234s 567m 777p 123p 44z',
    pinfu:'123m 456m 678p 99s 345s',
    yakuhai:'234m 678p 345s 88s p777z',
    tanyao:'234m 567m 345p 678s 55s',
    ippatsu:'234p 666s 789m 234s 11p',
    iipeikou:'234m 234m 567p 123s 99s',
    haitei:'345s 666m 123p 789s 22z',
    houtei:'555p 123s 789m 678s 33z',
    rinshan:'234s 123m 666p 22z a9999m',
    chankan:'345m 123s 789p 44z 456s',
    sanshoku:'345m 345p 345s 789m 22p',
    chiitoi:'22m 55m 77p 99p 33s 44z 66z',
    ittsuu:'123p 456p 789p 345m 88s',
    toitoi:'888s 333z 77p 555p p222m',
    sanankou:'333m 777p 555s 234s 99m',
    chanta:'123m 789p 123s 444z 99s',
    double:'123m 456p 333s 678s 44p',
    shousangen:'555z 666z 77z 234m 789s',
    honroutou:'111m 999p 444z 99s p111s',
    doukou:'222m 222p 222s 567s 88m',
    sankantsu:'123p 99s k2222m k6666p k8888s',
    honitsu:'123s 456s 888s 222z 77z',
    junchan:'123m 789m 123p 999s 11s',
    ryanpeikou:'234m 234m 678p 678p 55s',
    chinitsu:'123p 345p 567p 888p 99p',
    suuankou:'222m 444p 777s 333z 55p',
    daisangen:'555z 666z 777z 234p 99s',
    kokushi:'19m 19p 19s 1234567z 7z',
    shousuushii:'111z 222z 333z 44z 567m',
    daisuushii:'111z 222z 333z 55m p444z',
    tsuuiisou:'111z 222z 555z 77z p666z',
    ryuuiisou:'234s 234s 666s 888s 66z',
    chinroutou:'111m 999m 111p 11s p999s',
    chuuren:'111p 234p 567p 8999p 5p',
    suukantsu:'55p k1111m k4444p k7777s k2222z',
    tenhou:'234m 345p 789p 222s 11z',
    chiihou:'567m 111p 678s 333z 55m'
  };
  const labels = {c:'chi',p:'pon',k:'kan',a:'kan'};
  function parse(text, options={}) {
    const used = new Set(), tiles = [], melds = [], groups = [];
    for (const token of text.split(' ')) {
      const prefix = labels[token[0]] ? token[0] : '', s = 'mpsz'.indexOf(token.at(-1));
      const group = [...token.slice(prefix.length,-1)].map(n => {
        const k = 9*s+(+n || 5)-1, five = s < 3 && k%9 === 4;
        const t = [1,2,3,0].map(i=>4*k+i).find(t=>!used.has(t) && (five && !(t%4)) === (n==='0'));
        if (t == null || k>33 || s<0) throw Error(token);
        used.add(t);
        return t;
      });
      if (prefix) melds.push({type:labels[prefix],open:prefix!=='a',tiles:group,t:group[0],from:3});
      else tiles.push(...group);
      groups.push(group);
    }
    return {tiles,groups,melds,t:tiles.at(-1),o:{open:true,red:true},seat:1,wind:0,dora:[],...options};
  }
  function example(id) {
    return parse(examples[id],{riichi:id==='double'?2:+['riichi','ippatsu'].includes(id),
      ippatsu:id==='ippatsu', tsumo:['tsumo','haitei','rinshan','suuankou','tenhou','chiihou'].includes(id),
      last:['haitei','houtei'].includes(id),kan:id==='rinshan',rob:id==='chankan',
      first:['tenhou','chiihou'].includes(id)?id:'', seat:id==='tenhou'?0:1});
  }
  return {examples,example,parse};
})();
if (typeof module !== 'undefined') module.exports = RiichiHands;
(() => {
  const R=Riichi, $=id=>document.getElementById('rg-'+id), ja=document.documentElement.lang==='ja';
  const T=JSON.parse($('words').textContent), requested=new URLSearchParams(location.search).get('hand');
  const id=Object.hasOwn(RiichiHands.examples,requested)?requested:'pinfu';
  const initial=RiichiHands.example(id), fill=(s,n)=>s.replace('{}',n), num=n=>n.toLocaleString('en');
  const check=k=>$(k).checked, val=k=>Number($(k).value);
  const five=k=>k<27&&k%9===4;
  let pieces=[], win, sample=true, warning='';
  const total=()=>pieces.reduce((n,p)=>n+(p.type?3:1),0);
  const singles=()=>pieces.filter(p=>!p.type).map(p=>p.tiles[0]);
  const melds=()=>pieces.filter(p=>p.type);
  function example() {
    pieces=[...initial.tiles.map(t=>({tiles:[t]})),...initial.melds];
    win=initial.t;
    $('seat').value=initial.seat;
    $('win').value=+initial.tsumo;
    $('riichi').checked=!!initial.riichi;
    $('double').checked=initial.riichi===2;
    $('ippatsu').checked=initial.ippatsu;
    $('event').value=initial.last?1:initial.kan?2:initial.rob?3:initial.first?4:0;
  }
  function clear() {
    sample=false; pieces=[]; win=null;
    for(const k of ['riichi','ippatsu','double']) $(k).checked=false;
    for(const k of ['event','bonus','honba']) $(k).value=0;
  }
  function label(k,red=false) {
    return k>=27?T.honors[k-27]:(red?T.redName:'')+fill(T.suits[R.suit(k)],k%9+1);
  }
  function face(k,red=false) {
    return `<i style="--x:${red?R.suit(k):k%9};--y:${red?4:R.suit(k)}"></i>`;
  }
  function palette() {
    const kinds=Array.from({length:34},(_,i)=>i);
    $('keys').innerHTML=[...kinds,...(check('red')?[4,13,22]:[])].map((k,i)=>
      `<button data-kind="${k}" data-red="${+(i>=34)}" aria-label="${label(k,i>=34)}">${face(k,i>=34)}</button>`).join('');
  }
  function add(k,red) {
    if(sample) {
      pieces=[]; win=null; sample=false;
      $('event').value=0;
    }
    const redRun=val('mode')===5, mode=redRun?1:val('mode');
    if(total()+(mode?3:1)>14 || mode&&melds().length>=4)
      return ja?'先に牌を戻してください。':'Undo a tile first.';
    if(mode===1&&(k>=27||k%9>6)) return ja?'チーは1〜7の数牌から。':'Start a run with 1 to 7.';
    const kinds=mode===1?[k,k+1,k+2]:Array(mode>=3?4:mode?3:1).fill(k);
    if(redRun&&(!check('red')||!kinds.some(five))) return ja?'赤ありで3〜5から選んでください。':'Enable red fives and start on 3, 4 or 5.';
    const used=new Set(pieces.flatMap(p=>p.tiles)),tiles=[];
    for(const n of kinds) {
      const wantRed=(!!red&&n===k)||(redRun&&five(n));
      const t=[1,2,3,0].map(i=>4*n+i).find(t=>!used.has(t)&&
        (!five(n)||!check('red')||wantRed===(t%4===0)||(mode&&t%4===0)));
      if(t==null) return ja?'その牌はもうありません。':'No more copies of that tile.';
      used.add(t); tiles.push(t); red=false;
    }
    pieces.push(mode?{tiles,type:['','chi','pon','kan','kan'][mode],open:mode!==4}:{tiles});
    if(!mode) win=tiles[0];
    $('mode').value=0;
  }
  function describe() {
    const row=singles().sort((a,b)=>a-b).filter(t=>t!==win);
    if(win!=null) row.push(win);
    const tile=t=>face(R.kind(t),R.isRed({red:check('red')},t));
    const hand=row.map(t=>`<button data-tile="${t}" aria-pressed="${t===win}" aria-label="${label(R.kind(t),R.isRed({red:check('red')},t))}">${tile(t)}</button>`).join('');
    const sets=melds().map(m=>`<span class="rg-set ${m.open?'called':'concealed'}">${m.tiles.map(tile).join('')}</span>`).join('');
    $('hand').style.setProperty('--count',14+melds().filter(m=>m.type==='kan').length);
    $('hand').innerHTML=sets+hand;
    const opened=melds().some(m=>m.open);
    $('status').textContent=(sample?(ja?'例 · ':'Example · '):'')+(opened?ja?'鳴きあり':'Open':ja?'門前':'Closed')+' '+total()+'/14';
    $('hint').textContent=warning || ([1,5].includes(val('mode'))?ja?'一番小さい牌を選択':'Pick the lowest tile':
      sample?ja?'下の牌で新しく入力':'Tap below to start':
      total()===14?ja?'上がり牌を手牌から選択':'Tap your winning tile':ja?'上がり牌は最後に':'Winning tile last');
    $('undo').disabled=!pieces.length;
    const event=val('event');
    const locked=opened||event===4;
    if(locked) $('riichi').checked=false;
    $('riichi').disabled=locked;
    for(const k of ['ippatsu','double']) {
      $(k).disabled=!check('riichi') || k==='ippatsu'&&event===2;
      if($(k).disabled) $(k).checked=false;
    }
    if(event>=2) $('win').value=event===3?0:1;
    $('win').disabled=event>=2;
    $('play').href=$('play').pathname+(sample?'#practice='+id:'');
    $('play').textContent=sample?(ja?'この役を練習する':'Practice this yaku'):(ja?'麻雀を打つ':'Play riichi mahjong');
    $('result').innerHTML=score();
    $('quick').textContent=$('result').querySelector('strong')?.textContent || $('result').textContent;
  }
  function score() {
    if(total()<14) return ja?'あと'+(14-total())+'枚で点数が出ます。':'Tiles left to enter: '+(14-total());
    if(!$('bonus').checkValidity()||!$('honba').checkValidity()) return ja?'ドラと本場は0以上の整数で入力してください。':'Check your dora and repeat counts.';
    const seat=val('seat'), tsumo=val('win'), event=val('event');
    if((event===2&&!melds().some(m=>m.type==='kan')) || (event===4&&melds().length))
      return ja?'カンの有無と上がり方を確認してください。':'Check the win type and any calls or kans.';
    const w={tiles:singles(),t:win,melds:melds(),seat,wind:val('wind'),tsumo,riichi:check('double')?2:+check('riichi'),
      ippatsu:check('ippatsu'),last:event===1,kan:event===2,rob:event===3,first:event===4?(seat?'chiihou':'tenhou'):'',
      o:{red:check('red'),open:check('open')},dora:[],doraCount:val('bonus')};
    if(R.shanten(R.count(w.tiles),w.melds.length)!==-1) return ja?'上がり形になっていません。':'These tiles don’t form a complete hand.';
    const v=R.value(w);
    if(!v) return ja?'役なし。ドラだけでは上がれません。':'No yaku. Dora alone can’t make a winning hand.';
    const d=[0,0,0,0];
    R.charge(d,seat?3:0,0,tsumo?-1:1,v.base,val('honba'));
    const limit=v.yakuman>1?fill(T.times,v.yakuman):v.yakuman?T.limits[5]:v.han>=13?T.counted:
      T.limits[[2000,3000,4000,6000].indexOf(v.base)+1];
    const value=v.yakuman?limit:[fill(T.hanUnit,v.han),fill(T.fuUnit,v.fu),limit].filter(Boolean).join(' ');
    const a=num(-d[1]), b=num(-d[3]);
    if(event===3 && w.tiles.concat(w.melds.flatMap(m=>m.tiles)).filter(t=>R.kind(t)===R.kind(win)).length>1)
      return ja?'搶槓では相手が同じ牌を3枚持っています。':'For robbing a kan, the other player needs all three remaining copies.';
    const reason=v.yaku.map(([y])=>T.yaku[y]).join(ja?'・':' + ');
    const payment=ja?reason+'で、'+(!tsumo?'振り込んだ人が'+a+'点':seat?'子が各'+a+'点、親が'+b+'点':'3人が各'+a+'点')+'を払います。':
      'With '+reason+', you collect '+(tsumo?(seat?b+' from East and '+a+' from each other player.':a+' from each player.'):a+' from the discarder.');
    const line=(name,value)=>`<li><span>${name}</span><b>${value}</b></li>`;
    const han=v.yaku.map(([y,n,wind])=>line(T.yaku[y]+(wind!=null?' '+T.winds[wind]:''),n?fill(T.hanUnit,n):'')).join('');
    const fu=v.parts.map(([f,n,k])=>line(T.fu[f]+(k!=null?' '+label(k):''),fill(T.fuUnit,n))).join('');
    const round=v.fu===v.sum?'':line(fill(T.rounded,v.sum),fill(T.fuUnit,v.fu));
    return `<strong>${value} · ${num(d[0])}${ja?'点':' points'}</strong><p>${payment}</p><ul>${han}</ul><ul>${fu}${round}</ul>`;
  }
  $('keys').onclick=e=>{
    const b=e.target.closest('button');
    if(!b) return;
    warning=add(+b.dataset.kind,+b.dataset.red);
    describe();
  };
  $('hand').onclick=e=>{
    const b=e.target.closest('button');
    if(b) {
      win=+b.dataset.tile;
      warning='';
      describe();
      $('hand').querySelector('[data-tile="'+win+'"]').focus({preventScroll:true});
    }
  };
  $('clear').onclick=()=>{clear(); warning=''; describe();};
  $('undo').onclick=()=>{
    sample=false; warning='';
    const removed=pieces.pop();
    if(removed?.tiles.includes(win)) win=singles().at(-1);
    describe();
  };
  document.querySelector('.rg-calc').oninput=e=>{
    warning='';
    if(e.target===$('red')) {
       
      for(const k of [4,13,22]) {
        const used=pieces.flatMap(p=>p.tiles).filter(t=>R.kind(t)===k);
        if(!check('red')&&used.includes(4*k)&&used.length<4) {
          const t=[1,2,3].map(n=>4*k+n).find(n=>!used.includes(n));
          for(const p of pieces) p.tiles=p.tiles.map(n=>n===4*k?t:n);
          if(win===4*k) win=t;
        }
      }
      palette();
    }
    describe();
  };
  $('print').onclick=()=>window.print();
  example(); palette(); describe();
})();
