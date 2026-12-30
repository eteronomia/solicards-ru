 
 
 
 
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
 
 
var Domino = (() => {
  const tiles=[], first=c=>Math.floor(c/10), last=c=>c%10, flip=c=>10*last(c)+first(c);
  const pips=c=>first(c)+last(c), has=(c,n)=>first(c)===n || last(c)===n;
  for(let a=0;a<=6;a++) for(let b=a;b<=6;b++) tiles.push(10*a+b);
  const next=(s,p)=>(p+(s.o.reverse?3:1))%s.hand.length;
  const goat=o=>o.mode===6 || o.mode===7, gaple=o=>o.mode===8;
  const solo=o=>o.mode===3 || gaple(o);
  const remaining=(s,p)=>s.hand[p].concat(s.dead?.[p]||[]);
  const bury=o=>gaple(o) && !o.passing;
  const weight=c=>10*pips(c)+first(c);
  const lightest=h=>h.reduce((a,b)=>weight(a)<=weight(b)?a:b);
  function preview(s,{c,side}) {
    const pair=ends(s);
    pair[side]=pair[side]===first(c)?last(c):first(c);
    return pair;
  }
  function start(o={},prev,rand=Math.random) {
    const four=[2,3,4,6,8].includes(o.mode), n=four?4:2;
    let stock,hand;
    do {
      stock=tiles.slice();
      for(let i=27;i;i--) {
        const j=Math.floor(rand()*(i+1));
        [stock[i],stock[j]]=[stock[j],stock[i]];
      }
      hand=Array.from({length:n},()=>stock.splice(0,7));
    } while(gaple(o) && o.bandung && hand.some(h=>h.filter(c=>c%11===0).length>=5));
     
    if(o.mode===7 && !prev && stock.includes(11)) {
      const i=stock.indexOf(11), h=hand[Math.floor(rand()*2)], j=Math.floor(rand()*7);
      [stock[i],h[j]]=[h[j],stock[i]];
    }
    let lead;
    if(gaple(o)) {
      lead=prev?prev.result.win:hand.findIndex(h=>h.includes(0));
      while(!hand[lead].some(c=>c%11===0)) lead=next({o,hand},lead);
    } else if(goat(o)) lead=!prev?hand.findIndex(h=>h.includes(11)):prev.result.blocked?prev.lastPlayer:prev.turn;
    else lead=prev?next(prev,prev.lead):four?hand.findIndex(h=>h.includes(66)):Math.floor(rand()*2);
    return {o,lead,dead:gaple(o)?hand.map(()=>[]):undefined,turn:lead,round:(prev?.round||0)+1,score:prev && !gaple(o)?prev.score.slice():Array(solo(o)?4:2).fill(0),
      hand,stock,line:[],passes:0,missing:Array(n).fill(0)};
  }
  const ends=s=>s.line.length?[first(s.line[0]),last(s.line.at(-1))]:[];
  const draw=s=>!s.result && (s.o.mode===7 ? s.stock.length>1 && !moves(s).length :
    s.o.mode===5 || !s.o.mode && s.o.exhaust ? s.stock.length>0 && !moves(s).length : !s.o.mode && s.stock.length>2);
  function moves(s) {
    if(s.result) return [];
    const out=[], [l,r]=ends(s);
    for(const c of s.hand[s.turn]) {
      if(l==null) {
        if(gaple(s.o) ? s.round===1 ? c===0 : c%11===0 :
           goat(s.o) ? s.round>1 || c===11 : s.hand.length===2 || s.round>1 || c===66) out.push({c,side:0});
      } else {
        if(has(c,l)) out.push({c,side:0});
        if(has(c,r)) out.push({c,side:1});
      }
    }
    return out;
  }
  function finish(s,blocked,bonus=1) {
    const left=s.hand.map((_,p)=>remaining(s,p).reduce((v,c)=>v+pips(c),0)), alone=solo(s.o), six=s.o.mode===4;
    const sums=left.length===4 && !alone ? [left[0]+left[2],left[1]+left[3]] : left.slice();
    const low=Math.min(...sums), first=sums.indexOf(low);
    const win=!blocked ? s.turn%sums.length : sums.lastIndexOf(low)===first ? first : -1;
    if(gaple(s.o)) {
       
      const rank=p=>{
        const h=remaining(s,p);
        return h.length?weight(lightest(h)):-1;
      };
      const winner=!blocked && s.o.passing ? s.turn :
        [0,1,2,3].sort((a,b)=>left[a]-left[b] || rank(a)-rank(b))[0];
      s.result={blocked,left,sums,win:winner,points:0,over:true};
      return;
    }
    if(goat(s.o)) {
      const loser=1-win, points=win<0 || (!s.score[loser] && sums[loser]<13)?0:sums[loser];
      if(points) s.score[loser]+=points;
      s.result={blocked,left,sums,win,points,over:win>=0 && s.score[loser]>=101};
      return;
    }
    const points=win<0?0:six?bonus:alone?sums.reduce((a,b)=>a+b)-low:sums[1-win]-(left.length===2?sums[win]:0);
    if(win>=0) s.score[win]+=points;
    s.result={blocked,left,sums,win,points,over:win>=0 && s.score[win]>=(six?6:100)};
  }
  function play(s,a) {
    if(s.result || !a) return false;
    const p=s.turn, h=s.hand[p], [l,r]=ends(s);
    if(a.draw) {
      if(!draw(s)) return false;
      h.push(s.stock.pop()); s.missing[p]=0;
      return true;
    }
    const options=moves(s);
    if(a.dead!=null) {
      if(!bury(s.o) || options.length || !h.includes(a.dead)) return false;
      s.dead[p].push(h.splice(h.indexOf(a.dead),1)[0]);
      s.missing[p]|=(1<<l)|(1<<r);
      if(!h.length) finish(s,false);
      else if(++s.passes===4) finish(s,true);
    } else if(a.pass) {
      if(bury(s.o)) return false;
      if(draw(s) || options.length) return false;
      s.missing[p]|=(1<<l)|(1<<r);
      if(++s.passes===s.hand.length) finish(s,true);
    } else {
      const {c,side}=a;
      if(!options.some(m=>m.c===c && m.side===side)) return false;
      h.splice(h.indexOf(c),1);
      if(side) s.line.push(first(c)===r?c:flip(c));
      else s.line.unshift(l==null || last(c)===l?c:flip(c));
      s.lastPlayer=p;
      s.lastTile=side?s.line.length-1:0;
      s.passes=0;
      if(!h.length) {
        const bonus=1+Number(first(c)===last(c))+2*Number(has(c,l) && has(c,r));
        finish(s,false,bonus);
      } else if(bury(s.o)) {
         
        const pair=ends(s);
        if(!s.hand.some(hand=>hand.some(t=>has(t,pair[0]) || has(t,pair[1])))) finish(s,true);
      }
    }
    if(!s.result) s.turn=next(s,p);
    return true;
  }
   
   
   
  const choose=(s,level=3,rand=Math.random,...a)=>think(s,Levels.gear('domino-'+(s.o.mode||0),level,rand),rand,...a);
  function think(s,level,rand,weights=level===2?[1,4,2,0,0]:s.o.mode?[1,4,2,8,2]:[1,6,1,12,3]) {
    const options=moves(s);
    if(!options.length && bury(s.o)) {
      const hand=s.hand[s.turn];
       
      return {dead:level===1?hand[Math.floor(rand()*hand.length)]:hand.reduce((a,b)=>pips(a)<pips(b)?a:b)};
    }
    if(!options.length) return draw(s)?{draw:true}:{pass:true};
    if(options.length===1 || level===1) return options[Math.floor(rand()*options.length)];
    if(level===4) return ahead(s,options,rand);
    const p=s.turn, h=s.hand[p], q=next(s,p), end=ends(s);
    const own=Array(7).fill(0), unseen=Array(7).fill(7);
    function count(c,inHand) {
      for(const n of first(c)===last(c)?[first(c)]:[first(c),last(c)]) {
        unseen[n]--; if(inHand) own[n]++;
      }
    }
    for(const c of h) count(c,true);
    for(const c of s.line) count(c,false);
    for(const c of s.dead?.[p]||[]) count(c,false);
    const [cost,double,support,block,control]=weights;
    let high=-Infinity, best;
    for(const m of options) {
      const {c,side}=m, a=first(c), b=last(c);
      const x=end.length?(end[side]===a?b:a):a, y=end.length?end[1-side]:b;
      const live=n=>s.missing[q]>>n&1?0:unseen[n];
      const risk=live(x)+(x===y?0:live(y));
      const count=n=>own[n]-Number(has(c,n));
      const follow=count(x)+(x===y?0:count(y));
      let value=cost*pips(c)+double*(a===b)+support*follow-control*risk+block*(!risk);
       
      if(s.o.mode===4 && h.length===2 && a!==b && h.some(t=>first(t)===last(t) && (has(t,x)||has(t,y)))) value+=1;
      if(level===2) value+=rand()*5;
      else if(!risk && !follow && s.hand.length===2 && !draw(s)) value-=block+support*h.length;
      if(level===3 && !solo(s.o) && s.hand.length===4 && s.missing[(p+2)%4]>>x&1) value-=support;
      if(value>high) { high=value; best=m; }
    }
    return best;
  }
   
   
  function ahead(s,options,rand) {
    const p=s.turn, side=p%s.score.length;
    const seen=new Set([...s.hand[p],...s.line.map(c=>Math.min(c,flip(c)))]);
    const pool=tiles.filter(c=>!seen.has(c));
    const fits=(q,c)=>!(s.missing[q] & (1<<first(c) | 1<<last(c)));
    const sums=options.map(()=>0);
    let trials=0;
    for(let k=0;k<96 && trials<24;k++) {
      const left=pool.slice(), hand=s.hand.map(()=>[]);
      hand[p]=s.hand[p];
      const seats=hand.map((_,q)=>q).filter(q=>q!==p);
      seats.sort((a,b)=>s.missing[b]-s.missing[a]);
      for(const q of seats) {
        const choices=left.filter(c=>fits(q,c));
        while(choices.length && hand[q].length<s.hand[q].length) {
          const c=choices.splice(Math.floor(rand()*choices.length),1)[0];
          left.splice(left.indexOf(c),1);
          hand[q].push(c);
        }
      }
      if(left.length!==s.stock.length) continue;
      for(let i=left.length-1;i>0;i--) {
        const j=Math.floor(rand()*(i+1));
        [left[i],left[j]]=[left[j],left[i]];
      }
      trials++;
      options.forEach((m,i)=>{
        const t={...s,hand:hand.map(h=>h.slice()),stock:left.slice(),line:s.line.slice(),
          missing:s.missing.slice(),score:s.score.slice()};
        play(t,m);
        while(!t.result) play(t,think(t,3,rand));
        const {win,points}=t.result;
        if(win>=0) sums[i]+=(win===side?1:-1)*(points+(t.result.over?100:0));
      });
    }
    return trials ? options[sums.indexOf(Math.max(...sums))] : think(s,3,rand);
  }
  return {goat,gaple,bury,lightest,preview,solo,remaining,start,moves,draw,play,choose,ends,tiles,first,last,pips,flip};
})();
if(typeof module!=='undefined') module.exports=Domino;

self.onmessage=({data:{game,method,args}})=>{
  const rules=Domino;
  self.postMessage({move:rules[method](...args),cache:method==='decide'?args[2]:null});
};
