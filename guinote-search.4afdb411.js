 
var SpanishPack = () => {
  let rand = Math.random;
  function shuffle(d) {
    for (let i=d.length-1;i>0;i--) {
      const j = Math.floor(rand()*(i+1));
      [d[i],d[j]] = [d[j],d[i]];
    }
    return d;
  }
  function deal(n,size,first) {
    const deck = shuffle(Array.from({length:40},(_,i)=>i));
    const hand = Array.from({length:n},()=>[]);
    for (let i=0;i<size*n;i++) hand[(first+n-i%n)%n].push(deck.pop());
    return {hand,deck,first,turn:first,said:hand.map(()=>''),turns:0};
  }
  return {deal,shuffle,random:f=>{rand=f;},roll:()=>rand(),any:a=>a[Math.floor(rand()*a.length)]};
};
if (typeof module === 'object') module.exports = SpanishPack;
 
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
 
var Guinote = (() => {
  const {deal,random,roll,any}=SpanishPack();
  const suit=c=>c/10|0, ranks=TuteStock.STR.slice(), pts=TuteStock.PTS.slice();
  [ranks[7],ranks[8]]=[ranks[8],ranks[7]];
  [pts[7],pts[8]]=[pts[8],pts[7]];
  const points=c=>pts[c%10], high=s=>TuteStock.winner(s,ranks);
  const beats=(s,c)=>TuteStock.beats(s.trick.find(([p])=>p===high(s))[1],c,suit(s.trump),ranks);
  const song=(s,t)=>t===suit(s.trump)?40:20;
  const total=s=>s.base.map((b,i)=>b+s.cards[i]+s.cantes[i]+s.last[i]);
  function start(o={},prev,first) {
    o={players:4,target:1,higher:false,...o};
    const n=o.players, vueltas=!!prev && prev.game==null;
    first ?? (first = prev ? (prev.lead+n-1)%n : Math.floor(roll()*n));
    const s=deal(n,6,first), trump=s.deck.pop();
    s.deck.unshift(trump);
    return {...s,o,trump,vueltas,lead:first,trick:[],history:[],pile:[[],[]],songs:[],known:s.hand.map(()=>[]),
      phase:'play',cards:[0,0],cantes:[0,0],last:[0,0],base:vueltas?total(prev):[0,0],
      games:prev?prev.games.slice():[0,0]};
  }
  function follow(s) {
    const p=s.turn, h=s.hand[p];
    if (s.deck.length || !s.trick.length) return h.slice();
    const same=h.filter(c=>suit(c)===suit(s.trick[0][1]));
    const allowed=same.length?same:h;
    if (high(s)%2===p%2) return allowed.slice();
    const win=allowed.filter(c=>beats(s,c));
    return win.length?win:allowed.slice();
  }
  function options(s,p) {
    const h=s.hand[p],t=suit(s.trump),a=[];
    if (s.deck.length && s.trump!==10*t+6 && h.includes(10*t+6)) a.push('swap');
    if (s.phase==='sing') for (const c of h) {
      if (c%10===9 && h.includes(c-2) && !s.songs.some(x=>x.t===suit(c))) a.push('sing'+suit(c));
    }
    return a;
  }
  function legal(s) {
    if (s.done) return [];
    if (s.phase==='play') return follow(s);
    if (s.phase==='collect') return ['take'];
    return [...options(s,s.turn),'skip'];
  }
  function win(s,team) {
    s.done=true; s.game=team;
    if (++s.games[team]>=s.o.target) s.winner=team;
  }
  function settle(s) {
    const [a,b]=total(s), team=s.lead%2;
    s.done=true;
    if (a<101 && b<101) return;
    if (a>=101 && b>=101 && !s.o.higher) win(s,s.cards[team]+s.last[team]>=30?team:1-team);
    else win(s,a===b?team:+(b>a));
  }
   
   
  function offers(s,phase) {
    s.phase=phase;
    s.queue=s.o.players===4 ? [s.lead,(s.lead+2)%4] : [s.lead];
    advance(s);
  }
  function advance(s) {
    while (s.queue.length) {
      s.turn=s.queue[0];
      if (options(s,s.turn).length) return;
      s.queue.shift();
    }
    if (s.phase==='exchange') draw(s);
    else { s.turn=s.lead; s.phase='play'; }
  }
  function draw(s) {
    for (const [p,c] of TuteStock.draw(s)) if (c===s.trump) {
      s.known[p].push(c);
      s.drewTrump=p;
    }
    offers(s,'sing');
  }
  function collect(s) {
    const p=high(s), team=p%2;
    s.said.fill('');
    s.history.push({trick:s.trick,winner:p});
    s.cards[team]+=s.trick.reduce((n,[,c])=>n+points(c),0);
    TuteStock.collect(s,p);
    if (s.vueltas && total(s)[team]>=101) win(s,team);
    else if (!s.hand[p].length) { s.last[team]=10; settle(s); }
    else if (s.deck.length===s.o.players) offers(s,'exchange');
    else draw(s);
  }
  function play(s,a) {
    if (!legal(s).includes(a)) return false;
    s.turns++;
    const p=s.turn, t=suit(s.trump);
    if (a==='take') collect(s);
    else if (typeof a==='number') {
      TuteStock.play(s,p,a);
      s.known[p]=s.known[p].filter(c=>c!==a);
      if (s.trick.length===s.o.players) s.phase='collect';
    } else {
      if (a==='swap') {
        s.exchange={p,card:s.trump};
        s.hand[p][s.hand[p].indexOf(10*t+6)]=s.trump;
        s.known[p].push(s.trump);
        s.trump=s.deck[0]=10*t+6;
        s.said[p]+='Cambio el siete. ';
      } else if (a==='skip') s.queue.shift();
      else {
        const k=+a.slice(4),v=song(s,k);
        s.songs.push({p,t:k});
        s.known[p]=[...new Set([...s.known[p],10*k+7,10*k+9])];
        s.cantes[p%2]+=v;
        s.said[p]+=v===40?'Las cuarenta. ':'Veinte en '+['espadas','copas','bastos','oros'][k]+'. ';
        if (s.vueltas && total(s)[p%2]>=101) win(s,p%2);
      }
      if (!s.done) advance(s);
    }
    return true;
  }
   
   
   
  function ending(s,moves) {
    const p=s.turn, trump=suit(s.trump), bit=c=>1<<c;
    const seen=new Set([...s.hand[p],...s.pile.flat(),...s.trick.map(x=>x[1])]);
    const cards=[...s.hand[p],...Array.from({length:40},(_,i)=>i).filter(c=>!seen.has(c))];
    const mine=bit(s.hand[p].length)-1, other=bit(cards.length)-1-mine;
    const suits=[0,0,0,0], pairs=[0,0,0,0], memo=new Map();
    for (const [i,c] of cards.entries()) {
      suits[suit(c)]|=bit(i);
      if (c%10===7 || c%10===9) pairs[suit(c)]|=bit(i);
    }
    const card=b=>cards[31-Math.clz32(b)];
    const beatsLead=(c,d)=>TuteStock.beats(c,d,trump,ranks);
    const songs=s.songs.reduce((m,x)=>m|bit(x.t),0);
    function trick(a,b,lead,us,them,said) {
      const key=[a,b,lead,us,them,said].join('/');
      if (memo.has(key)) return memo.get(key);
      let value=lead? -Infinity:Infinity;
      const left=lead?a:b;
      for (let r=left;r;r&=r-1) {
        const c=r&-r;
        const v=reply(lead?a^c:a,lead?b:b^c,lead,card(c),us,them,said);
        value=lead?Math.max(value,v):Math.min(value,v);
      }
      memo.set(key,value);
      return value;
    }
    function score(a,b,win,pointsWon,us,them,said) {
      if (win) us+=pointsWon; else them+=pointsWon;
      if (s.vueltas && (us>=101 || them>=101)) return win?300:-300;
      if (!a) {
        if (win) us+=10; else them+=10;
        if (us>=101 && them>=101 && !s.o.higher) {
          let won=win?us-s.base[p]-s.cantes[p]:them-s.base[1-p]-s.cantes[1-p];
          for (let t=0;t<4;t++) if ((said&bit(t)) && !(songs&bit(t)) &&
              (win?mine:other)&pairs[t]) won-=song(s,t);
          const made=won>=30;
          return win===made?300:-300;
        }
        if (us>=101 || them>=101) return (us===them?win:us>them)?300:-300;
        return us-them;
      }
      for (let t=0;t<4;t++) if (!(said&bit(t)) && (pairs[t]&(win?a:b))===pairs[t] && pairs[t] && (pairs[t]&(pairs[t]-1))) {
        if (win) us+=song(s,t); else them+=song(s,t);
        said|=bit(t);
      }
      if (s.vueltas && (us>=101 || them>=101)) return win?300:-300;
      return trick(a,b,win,us,them,said);
    }
    function reply(a,b,lead,c,us,them,said) {
      const hand=lead?b:a, allowed=(hand&suits[suit(c)]) || hand;
      let winners=0;
      for (let r=allowed;r;r&=r-1) if (beatsLead(c,card(r&-r))) winners|=r&-r;
      let value=lead?Infinity:-Infinity;
      for (let r=winners||allowed;r;r&=r-1) {
        const d=r&-r;
        const v=score(lead?a:a^d,lead?b^d:b,winners?!lead:lead,points(c)+points(card(d)),us,them,said);
        value=lead?Math.min(value,v):Math.max(value,v);
      }
      return value;
    }
    const totals=total(s), us=totals[p], them=totals[1-p], first=s.trick[0]?.[1];
    const values=moves.map(c=>{
      const a=mine^bit(cards.indexOf(c));
      return first==null ? reply(a,other,true,c,us,them,songs) :
        score(a,other,beatsLead(first,c),points(c)+points(first),us,them,songs);
    });
    return moves[values.indexOf(Math.max(...values))];
  }
   
  function choose(s,level) {
    const a=legal(s),p=s.turn,h=s.hand[p],t=suit(s.trump);
    if (a.length===1) return a[0];
    const g=Levels.gear(s.o.players===4?'guinote':'guinote-2',level,roll);
    if (s.phase!=='play') {
      const songs=a.filter(m=>m.startsWith('sing'));
      if (songs.length) return songs.find(m=>+m.slice(4)===t)||songs[0];
      return points(s.trump)>0?'swap':'skip';
    }
    if (g===1) return any(a);
    if (g===4 && s.o.players===2 && !s.deck.length) return ending(s,a);
    const last=s.trick.length===s.o.players-1, leader=s.trick.length?high(s):null;
    const team=leader!=null && leader%2===p%2;
    const pot=s.trick.reduce((n,[,c])=>n+points(c),0);
    const rich=c=>points(c)>=10, trump=c=>suit(c)===t;
    if (g>=3 && last && s.vueltas) {
      const need=101-total(s)[p%2]-pot;
      const finish=a.find(c=>(team || beats(s,c)) && points(c)>=need);
      if (finish!=null) return finish;
    }
    const keep=c=>[7,9].includes(c%10) && h.includes(c%10===9?c-2:c+2) && !s.songs.some(x=>x.t===suit(c));
    const waiting=h.some(keep);
     
    const gone=c=>h.includes(c) || s.pile.some(cards=>cards.includes(c)) || s.trick.some(([,x])=>x===c);
    const top=c=>c%10===0 || c%10===2 && gone(suit(c)*10);
     
     
    const strong=g===4;
    const remaining=strong ? Array.from({length:40},(_,i)=>i).filter(c=>!gone(c) && (!s.deck.length || c!==s.trump)):[];
    const firm=c=>!remaining.some(x=>suit(x)===suit(c) && ranks[x%10]>ranks[c%10]);
    const safe=team && (last || s.trick.some(([q,c])=>q===leader && top(c) && (trump(c) || !s.deck.length)));
    function rate(c) {
      const v=points(c),r=ranks[c%10],tr=trump(c);
      if (g===2) return (s.trick.length && beats(s,c)?16:0)-r-(tr?4:0);
      const seven=tr && c%10===6 && s.deck.length && points(s.trump)>0;
      const cost=v+r*.38+(tr?7:0)+(keep(c)?song(s,suit(c)):0)+(seven?6:0);
      if (!s.trick.length) {
        if (strong && firm(c) && (tr || !remaining.some(trump))) return 30+v;
        if (strong && !tr && rich(c) && remaining.some(trump) && s.deck.length) return -cost-5;
        if (tr && top(c) && (waiting || !s.deck.length)) return 16;
        if (!tr && top(c) && (waiting || s.deck.length)) return 11;
        return -cost+(tr && !s.deck.length?5:0);
      }
      if (safe) return 2*v-(tr?24:0)-(keep(c)?42:0);
       
      if (team && (!beats(s,c) || tr)) return -cost;
      if (!beats(s,c)) return -cost;
      if (strong && last && !team) {
        const extra=s.deck.length===s.o.players?points(s.trump):0;
        return pot*2+v*1.5+(waiting?24:0)+4-cost-extra;
      }
      const take=last?2*v:rich(c)&&!tr?4:0;
      return take+pot*2+(waiting?22:0)+4-cost;
    }
    return a.reduce((x,c)=>rate(c)>rate(x)?c:x);
  }
  return {start,legal,play,choose,random,points,total,song,high,settle};
})();
if (typeof module === 'object') module.exports = Guinote;

self.onmessage=({data:{game,method,args}})=>{
  const rules=Guinote;
  self.postMessage({move:rules[method](...args),cache:method==='decide'?args[2]:null});
};
