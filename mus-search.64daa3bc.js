 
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
 
var Mus = (() => {
  const {deal,shuffle,random,roll,any} = SpanishPack();
  const order = p => [p,(p+3)%4,(p+2)%4,(p+1)%4];
  const rank = (c,o) => o.kings===4 ? c%10 : [0,0,9,3,4,5,6,7,8,9][c%10];
  const lances = ['Grande','Chica','Pares','Juego','Punto'];
  function value(h,o={}) {
    const r=h.map(c=>rank(c,o)).sort((a,b)=>b-a), pairs=[];
    for (let i=1;i<4;i++) if (r[i]===r[i-1]) pairs.push(r[i]);
    const kind = pairs.length===2 && pairs[0]!==pairs[1] ? 3 : pairs.length;
    const sum = r.reduce((v,k)=>v+(k>=7 ? 10 : k+1),0);
    const real = !!o.real && sum===31 && r[1]===6;
    const game = real ? 9 : [33,34,35,36,37,40,32,31].indexOf(sum)+1;
    return {r,kind,sum,real,game,keys:[r.reduce((v,k)=>10*v+k,0),
      r.reduceRight((v,k)=>10*v+9-k,0), kind*100+(pairs[0]||0)*10+(pairs[1]||0),game,sum]};
  }
  function start(o={},prev,first) {
    o = {target:2,kings:8,real:false,...o};
    first ?? (first = prev ? (prev.first+3)%4 : Math.floor(roll()*4));
    return {...deal(4,4,first),o,games:prev ? prev.games.slice() : [0,0],
      score:prev && prev.game==null ? prev.score.slice() : [0,0],
      phase:'mus',bin:[],round:0,passes:0,lance:-1,book:[],awards:[],log:[]};
  }
  function say(s,p,text) {
    s.said[p]=text;
    s.log.push([p,text,s.lance]);
  }
  function award(s,p,n,why) {
    const team=p%2;
    s.awards.push({p,n,l:s.lance,why});
    s.score[team]=Math.min(40,s.score[team]+n);
    if (s.score[team]===40) {
      s.done=true;
      s.game=team;
      if (++s.games[team]>=s.o.target) s.winner=team;
    }
  }
  function best(s,l) {
    return order(s.first).reduce((p,q)=>s.values[q].keys[l]>s.values[p].keys[l]?q:p);
  }
  function settle(s) {
    for (const [l,{fold,stake}] of s.book.entries()) {
      if (s.done) break;
      s.lance=l;
      if (stake==null || (fold!=null && l<2)) continue;
      const p=fold ?? best(s,l);
      const bonus = v => l===2 ? v.kind : l===3 ? v.game ? v.sum===31 ? 3 : 2 : 0 : 0;
      const n = l<2 ? stake||1 : l===4 ? stake+1 : stake+bonus(s.values[p])+bonus(s.values[(p+2)%4]);
      if (n) award(s,p,n,fold!=null ? 'cedido' : stake ? 'querido' : 'paso');
    }
    s.done=true;
  }
  function begin(s,l) {
    s.lance=l; s.offer=0; s.before=1; s.caller=null; s.passes=0;
    s.active=order(s.first);
    s.turn=s.first;
    s.phase='bid';
    if (l===2 || l===3) {
      s.active=s.active.filter(p=>s.values[p].keys[l]>0);
      for (const p of order(s.first)) say(s,p,lances[l]+(s.active.includes(p)?' sí':' no'));
      s.phase='declare';
    }
  }
  function close(s,stake,fold) {
    s.book[s.lance]={stake,fold};
    if (s.lance>=3) settle(s);
    else begin(s,s.lance+1);
  }
  function legal(s) {
    if (s.done) return [];
    if (s.phase==='mus') return ['mus','cut'];
    if (s.phase==='discard') return Array.from({length:15},(_,i)=>i+1);
    if (s.phase==='declare') return ['next'];
    if (s.offer==='ordago') return ['no','yes'];
    const a=s.offer ? ['no','yes'] : ['pass'];
    for (let n=s.offer+2;n<=40;n++) a.push(n);
    return [...a,'ordago'];
  }
  function discard(s,mask) {
    const p=s.turn, h=s.hand[p], out=h.filter((_,i)=>mask>>i&1);
    s.hand[p]=h.filter((_,i)=>!(mask>>i&1));
    say(s,p,'Dame '+['','una','dos','tres','cuatro'][out.length]);
    if (++s.passes<4) s.bin.push(...out);
    while (s.hand[p].length<4) {
      if (!s.deck.length) { s.deck=shuffle(s.bin); s.bin=[]; }
      s.hand[p].push(s.deck.pop());
    }
    if (s.passes===4) { s.bin.push(...out); s.phase='mus'; s.passes=0; s.round++; }
    s.turn=(p+3)%4;
  }
  function play(s,a) {
    if (!legal(s).includes(a)) return false;
    const p=s.turn;
    s.turns++;
    if (s.phase==='discard') discard(s,a);
    else if (s.phase==='mus') {
      say(s,p,a==='cut'?'No hay mus':'Mus');
      if (a==='cut') {
        s.values=s.hand.map(h=>value(h,s.o));
        begin(s,0);
      } else {
        s.turn=(p+3)%4;
        if (++s.passes===4) { s.phase='discard'; s.passes=0; }
      }
    } else if (s.phase==='declare') {
      if (s.active.length===0 && s.lance===3) {
        s.book[3]={}; begin(s,4);
      } else if (new Set(s.active.map(q=>q%2)).size<2) close(s,0);
      else { s.turn=s.active[0]; s.phase='bid'; }
    } else if (a==='pass') {
      say(s,p,'Paso');
      if (++s.passes===s.active.length) close(s,0);
      else s.turn=s.active[s.passes];
    } else if (a==='no') {
      say(s,p,'No quiero');
      if (s.reply.length) s.turn=s.reply.shift();
      else {
        award(s,s.caller,s.before,'no');
        if (!s.done) close(s,0,s.caller);
      }
    } else if (a==='yes') {
      say(s,p,'Quiero');
      if (s.offer==='ordago') {
        const w=best(s,s.lance);
        award(s,w,40-s.score[w%2],'órdago');
      } else close(s,s.offer);
    } else {
      say(s,p,a==='ordago'?'Órdago':s.offer?'Subo a '+a:a===2?'Envido':'Envido '+a);
      s.before=s.offer||1; s.offer=a; s.caller=p;
      s.reply=s.active.filter(q=>q%2!==p%2);
      s.turn=s.reply.shift();
    }
    return true;
  }
   
   
  function choose(s,level) {
    if (s.phase==='declare') return 'next';
    const p=s.turn,h=s.hand[p],v=value(h,s.o), {r,kind,sum,game}=v;
    const gear=Levels.gear('mus',level,roll), strong=gear>=3;
    if (s.phase==='mus') {
      if (s.round>=3) return 'cut';
      if (gear===1) return roll()<.6?'mus':'cut';
      return kind>=2 || game>=6 || (game && kind) || r[1]===9 || (strong && r[2]===0 && kind) ? 'cut':'mus';
    }
    if (s.phase==='discard') {
      if (gear===1) return any(legal(s));
      let mask=0;
      h.forEach((c,i)=>{
        const k=rank(c,s.o);
        if (k!==9 && !(strong && (r.indexOf(k)!==r.lastIndexOf(k) || k>=7 && r[1]>=7))) mask|=1<<i;
      });
      return mask||1;
    }
    const l=s.lance, mano=s.active[0]===p;
    const power=[r[2]===9 ? 1 : r[1]===9 ? .85 : r[0]===9 ? .30+r[1]*.045 : .13,
      r[1]===0 ? 1 : r[2]===0 ? .9 : r[3]===0 ? .72-r[2]*.052 : .1,
      kind===3 ? .97 : kind===2 ? .82 : .12+Math.floor(v.keys[2]%100/10)*.055,
      game>=8 ? 1 : game===7 ? .72 : .17+game*.06, sum>=30 ? 1 : sum>=28 ? .73 : sum>=26 ? .5 : .16][l];
    const sure=mano && [r[3]===9,r[0]===0,r[3]===9,game===9 || (!s.o.real && game===8),sum===30][l];
    const strength=power+(mano?.05:0);
    if (gear===1) return s.offer ? (roll()<.55?'yes':'no') : roll()<.36?2:'pass';
    if (gear===4) {
       
       
      const opponents=s.active.filter(q=>q%2!==p%2).length;
      const mine=s.score[p%2], theirs=s.score[1-p%2];
      const chance=l===0 ? r[2]===9?.99:r[1]===9?.78+r[2]*.019:r[0]===9?.18+r[1]*.031:.06 :
        l===1 ? r[1]===0?.97-r[2]*.018:r[3]===0?.68-r[2]*.048:.09 :
        l===2 ? kind===3?.98:kind===2?.90:.12+Math.floor(v.keys[2]%100/10)*.061 :
        l===3 ? game>=8?mano?1:.77:game===7?.49:game*.05 :
        sum===30?mano?1:.84:sum>=27?.34+(sum-27)*.11:.15;
      const edge=chance+(opponents===1?.11:0)+(mano?.035:0);
      if (s.offer) {
        if (theirs+s.before>=40 || sure) return 'yes';
        if (s.offer==='ordago') {
          const conceded=s.book.filter(b=>b.fold!=null && b.fold%2!==p%2).length;
          const threshold=theirs>=38 || conceded ? .6 : mine<theirs-15 ? .65 : .86;
          return edge>=threshold?'yes':'no';
        }
        if (edge>.91 && s.offer<=6 && mine+s.offer<40) return s.offer+4;
        const cost=Math.min(s.offer,40-theirs)-s.before;
        return edge>=Math.max(s.offer>=4?.74:.46,cost/(cost+Math.min(s.offer,40-mine)))?'yes':'no';
      }
      if (sure || edge>=.87) return 6;
      if (edge>.64) return 2;
      return 'pass';
    }
    if (s.offer) {
       
      if (strong && s.score[1-p%2]+s.before>=40) return 'yes';
       
       
      if (strong && s.score[p%2]+s.offer>=40 && strength>=.85) return 'yes';
      if (strong && (sure || (strength>=.99 && s.offer!=='ordago'))) return s.offer==='ordago'?'yes':'ordago';
      if (strong && strength>.85 && s.offer<=6) return s.offer+4;
      const limit=s.offer==='ordago' ? .92 : s.offer>6 ? .74 : .55;
      return strength>=(strong?limit:.48) || s.score[1-p%2]+s.before>=40 ? 'yes':'no';
    }
    if (strong && sure && s.score[p%2]<30 && roll()<.35) return 'ordago';
    if (strong && power>=.82) return 4;
    return strength>.57 || (strong && roll()<.13) ? 2 : 'pass';
  }
  return {start,legal,play,choose,random,value,best,lances};
})();
if (typeof module === 'object') module.exports = Mus;

self.onmessage=({data:{game,method,args}})=>{
  const rules=Mus;
  self.postMessage({move:rules[method](...args),cache:method==='decide'?args[2]:null});
};
