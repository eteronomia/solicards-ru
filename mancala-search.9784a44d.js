 
 
 
 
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
 
const Mancala = (() => {
  function start(tr=false,stones=4,turn=0,variant=0) {
    const b=Array(14).fill(tr?4:stones);
    b[6]=b[13]=0;
    return {b,tr,turn,variant};
  }
  function moves(s) {
    if (s.end) return [];
    const out=[];
    for (let i=s.turn*7;i<s.turn*7+6;i++) if (s.b[i]) out.push(i);
    return out;
  }
  const row=(b,i)=>b[i]+b[i+1]+b[i+2]+b[i+3]+b[i+4]+b[i+5];
   
  function sow(s,i,last,t={b:Array(14)}) {
    const {turn:p,tr,variant}=s, basic=variant===1, b=t.b, home=6+7*p;
    for (let k=0;k<14;k++) b[k]=s.b[k];
    let n=b[i], j=tr && n>1 ? i-1 : i;
    b[i]=0;
    while (n--) {
      j=(j+1)%14;
      if (!basic && j===19-home) j=(j+1)%14;
      b[j]++;
      if (last) last.path.push(j);
      if (!n && variant===2 && j!==home && b[j]>1) {
        n=b[j]; b[j]=0;
      }
    }
    const own=j<home && j>=home-6, opposite=12-j;
    let take=0;
    if (!basic && own && b[j]===1 && b[opposite]) {
      take=1+b[opposite]; b[j]=b[opposite]=0;
    } else if (tr && !own && j!==home && !(b[j]%2)) {
      take=b[j]; b[j]=0;
    }
    b[home]+=take;
    const a=row(b,0), z=row(b,7), end=!a || !z;
    if (end && !basic) {
      b[6]+=tr?z:a; b[13]+=tr?a:z;
      b.fill(0,0,6); b.fill(0,7,13);
    }
    const extra=!end && (j===home || basic && j===19-home);
    if (last) Object.assign(last,{extra,take,sweep:end && !basic?a+z:0,recipient:(tr?z:a)?6:13});
    t.variant=variant; t.tr=tr; t.turn=extra?p:1-p; t.end=end;
    return t;
  }
  function after(s,i) {
    if (!moves(s).includes(i)) throw Error('Illegal pit '+i);
    const last={i,path:[]}, t=sow(s,i,last);
    t.last=last;
    return t;
  }
  const result=s=>s.end?s.variant===1?(row(s.b,0)?-1:1):Math.sign(s.b[6]-s.b[13]):null;

   
  const stack=[];
  const child=(s,i,ply)=>sow(s,i,null,stack[ply]?? (stack[ply] ={b:Array(14)}));
   
   
  function win(s,half,ply=0) {
    const h=6+7*s.turn;
    for (let i=h-1;i>=h-6;i--) if (s.b[i]) {
      const t=child(s,i,ply);
      if (t.b[h]>half || t.turn===s.turn && win(t,half,ply+1)!=null) return i;
    }
  }
   
   
  function careless(s,list,rand) {
    const h=6+7*s.turn;
    let best=-Infinity, pick;
    for (const i of list) {
      const t=child(s,i,0), end=t.end ? 50*Math.sign(t.b[h]-t.b[19-h]) : +(t.turn===s.turn);
      const v=t.b[h]-s.b[h]+end+3*rand();
      if (v>best) { best=v; pick=i; }
    }
    return pick;
  }
  function choose(s,level,rand=Math.random,weight=level>=3 ? .25 : 0) {
    const list=moves(s);
    if (list.length<2) return list[0];
    const basic=s.variant===1;
    if (level===1 && basic) {
      return list.find(i=>child(s,i,0).end) ?? list[Math.floor(rand()*list.length)];
    }
    if (level===1) return careless(s,list,rand);
    const until=performance.now()+(level===4?550:60), hard=level>=3, half=s.b.reduce((a,b)=>a+b)/2;
    if (hard && !basic) {
      const m=win(s,half);
      if (m!=null) return m;
    }
     
     
    const stop={};
    let nodes=0;
    function score(t,p,d,lo,hi,ply) {
      const {b,turn:q}=t, diff=(b[6]-b[13])*(p?-1:1);
      if (basic) {
        if (t.end) return result(t)*(p?-1:1)*(500+d);
        if (d<=0 && q!==p) {
           
          let v=0;
          for(let i=0;i<6;i++) v+=(b[7+i]-b[i])*(9-i);
          return v*(p?-1:1);
        }
      } else if (t.end || Math.max(b[6],b[13])>half) return Math.sign(diff)*100+diff;
      if (!basic && d<=0 && q!==p) return diff+weight*(row(b,p*7)-row(b,7-p*7));
      if (!(++nodes%32) && performance.now()>until) throw stop;
      if (q!==p) [lo,hi]=[-hi,-lo];
      let best=-Infinity;
      for (let i=7*q+5;i>=7*q;i--) if (b[i]) {
        const v=score(child(t,i,ply),q,d-1,lo,hi,ply+1);
        if (v>best) best=v;
        if (v>lo) lo=v;
        if (lo>=hi) break;
      }
      return q===p?best:-best;
    }
    const offset=Math.floor(rand()*list.length);
    let pick=list[offset];
    try {
      for (let d=2;d<=(level===4?14:hard?s.variant?5:10:basic?4:2);d+=s.variant?1:2) {
        let best=-Infinity, next;
        for (let j=0;j<list.length;j++) {
          const i=list[(j+offset)%list.length], v=score(child(s,i,0),s.turn,d-1,best,Infinity,1);
          if (v>best) { best=v; next=i; }
        }
        pick=next;
      }
    } catch(e) { if (e!==stop) throw e; }
    return pick;
  }
   
  return {start,moves,after,result,
    choose:(s,level,rand=Math.random,...a)=>choose(s,Levels.gear(s.variant?'sow-'+s.variant:s.tr?'mangala':'mancala',level,rand),rand,...a)};
})();
if (typeof module!=='undefined') module.exports=Mancala;

self.onmessage=({data:{game,method,args}})=>{
  const rules=Mancala;
  self.postMessage({move:rules[method](...args),cache:method==='decide'?args[2]:null});
};
