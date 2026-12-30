 
 
 
 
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
 
 
var Maexchen = (() => {
  const range=n => Array.from({length:n},(_,i) => i);
   
  const ORDER=[31,32,41,42,43,51,52,53,54,61,62,63,64,65,11,22,33,44,55,66,21], TOP=ORDER.length-1;
  const rank=n => ORDER.indexOf(n);
   
  const value=([a,b]) => 10*Math.max(a,b)+Math.min(a,b);
   
  function rules({lives=5,same=0}={}) { return {lives:lives===3 ? 3 : 5,same:same ? 1 : 0,key:[lives===3 ? 3 : 5,same ? 1 : 0].join('-')}; }
  const alive=S => range(S.lives.length).filter(p => S.lives[p]>0);
  function after(S,p) { do p=(p+1)%S.lives.length; while (!S.lives[p]); return p; }
  const begin=(S,first) => Object.assign(S,{turn:first,phase:'throw',dice:null,said:null,log:[],show:null,round:(S.round||0)+1});
  function start(o={}) {
    const r=rules(o), n=o.players||3;
    return begin({o,r,lives:Array(n).fill(r.lives),out:[],end:false,round:0},(o.first||0)%n);
  }
   
  const higher=(r,said,n) => rank(n)>=0 && (!said || rank(n)>rank(said.n) || r.same===1 && n===said.n);
   
  const open=S => ORDER.some(n => higher(S.r,S.said,n));

   
  function play(S,move,random=Math.random) {
    if (S.end) return false;
    if (move==='next') {
      if (!S.show) return false;
      const {loser}=S.show;
      if (!--S.lives[loser]) S.out.push(loser);
      const left=alive(S);
      if (left.length===1) { S.end=true; S.winner=left[0]; return true; }
       
      begin(S,S.lives[loser] ? loser : after(S,loser));
      return true;
    }
    if (S.show) return false;
    if (move==='throw') {
      if (S.phase==='say' || S.phase==='answer' && !open(S)) return false;
      S.dice=[1+Math.floor(random()*6),1+Math.floor(random()*6)]; S.phase='say';
      return true;
    }
    if (move==='lift') {
      if (S.phase!=='answer') return false;
      const real=value(S.dice), right=rank(real)>=rank(S.said.n);
      S.show={by:S.turn,said:{...S.said},real,right,loser:right ? S.turn : S.said.p};
      return true;
    }
    if (S.phase!=='say' || !higher(S.r,S.said,move)) return false;
    S.said={p:S.turn,n:move}; S.log.push(S.said);
    S.turn=after(S,S.turn); S.phase='answer';
    return true;
  }
  const last=S => !!S.show && S.lives[S.show.loser]===1;
   
  const ranks=S => [S.winner,...S.out.slice().reverse()];

   
   
  const view=S => ({r:S.r,phase:S.phase,own:S.phase==='say' ? value(S.dice) : null,said:S.said && {...S.said},before:S.log.length>1 ? S.log.at(-2).n : null,players:alive(S).length});
  const CHANCE=ORDER.map(n => (n%11 ? 2 : 1)/36);
   
  const above=n => { let s=0; for (let k=rank(n)+1;k<=TOP;k++) s+=CHANCE[k]; return s; };

   
   
  const LIES=[.34,.24,.17,.12,.08,.05];
  const lies=s => { const m=TOP-s, a=LIES.slice(0,m), sum=a.reduce((x,y) => x+y,0); return a.map(x => x/sum); };
  const doubt=n => n===21 ? 1 : .04+.8/(1+Math.exp((above(n)-.3)*11));
   
  function lied(n,s) { const k=rank(n)-s-1, l=(s<0 ? 0 : 1-above(ORDER[s]))*(lies(s)[k]||.01); return l/(l+CHANCE[rank(n)]); }

   
 
  const plans={};
  function plan(players) {
    if (plans[players]) return plans[players];
    const loss={[TOP]:[1,...Array(players-1).fill(0)]};
    for (let s=TOP-1;s>=-1;s--) {
      const low=1-(s<0 ? 1 : above(ORDER[s])), list=lies(s), row=Array(players).fill(0);
      row[0]=low*Math.min(...range(TOP-s).map(i => cost(loss,s+1+i,-1)));
      for (let k=s+1;k<=TOP;k++) row[0]+=CHANCE[k]*Math.min(...range(TOP-s).map(i => cost(loss,s+1+i,k)));
      for (let j=1;j<players;j++) for (let i=0;i<TOP-s;i++) {
        const n=s+1+i, p=low*(list[i]||0)+CHANCE[n];  
        row[j]+=p*(j===players-1 ? answer(loss,n,s).best : (1-doubt(ORDER[n]))*loss[n][j+1]);
      }
      loss[s]=row;
    }
    return plans[players]=loss;
  }
   
  const cost=(loss,n,k) => { const q=doubt(ORDER[n]); return q*(k<n ? 1 : 0)+(1-q)*loss[n][1]; };
   
  function answer(loss,n,s) { const lift=1-lied(ORDER[n],s), go=loss[n][0]; return {lift,go,best:n===TOP ? lift : Math.min(lift,go)}; }
  function full(V,random) {
    const loss=plan(V.players), s=V.said ? rank(V.said.n) : -1;
    if (V.phase==='answer') { const a=answer(loss,s,V.before ? rank(V.before) : -1); return s===TOP || a.lift+(random()-.5)*.06<a.go ? 'lift' : 'throw'; }
    const k=rank(V.own); let best=2, move=null;
    for (let n=s+1;n<=TOP;n++) { const c=cost(loss,n,k)+random()*.05; if (c<best) { best=c; move=ORDER[n]; } }
    return move;
  }
   
  function simple(V,random) {
    const s=V.said ? rank(V.said.n) : -1;
    if (V.phase==='answer') return s===TOP || random()<(above(V.said.n)<.3 ? .8 : above(V.said.n)<.5 ? .35 : .05) ? 'lift' : 'throw';
    return rank(V.own)>s ? V.own : ORDER[Math.min(TOP,s+1+Math.floor(random()*3))];
  }
   
  function careless(V,random) {
    const s=V.said ? rank(V.said.n) : -1, any=() => ORDER[s+1+Math.floor(random()*(TOP-s))];
    if (V.phase==='answer') return s===TOP || random()<.22 ? 'lift' : 'throw';
    return random()<.3 ? any() : rank(V.own)>s ? V.own : ORDER[s+1];
  }
   
   
   
  const tables=new Map();
  function claims(players,s,same) {
    const key=[players,s,same].join('/');
    if (tables.has(key)) return tables.get(key);
    const loss=plan(players), moves=range(TOP+1).filter(n=>n>s || same && n===s);
    const bids=ORDER.map(()=>0), falseBids=bids.slice();
    const rows=CHANCE.map((prob,k)=>{
      const costs=moves.map(n=>{
        const reply=answer(loss,n,s);
        const ask=n===TOP?1:.18*doubt(ORDER[n])+.82/(1+Math.exp(25*(reply.lift-reply.go)));
        return ask*Number(k<n)+(1-ask)*loss[n][1];
      });
      const best=Math.min(...costs);
      const weights=costs.map(c=>Math.exp((best-c)*42)), sum=weights.reduce((a,b)=>a+b,0);
      moves.forEach((n,j)=>{
        const likelihood=prob*weights[j]/sum;
        bids[n]+=likelihood;
        if (n>k) falseBids[n]+=likelihood;
      });
      return {weights,sum};
    });
    const result={rows,bluff:bids.map((x,i)=>x?falseBids[i]/x:0)};
    tables.set(key,result);
    return result;
  }
  function anticipate(V,random) {
    const s=V.said?rank(V.said.n):-1;
    if (V.phase==='say') {
       
       
      if (s<0 && random()<.7) return V.own;
      const {weights,sum}=claims(V.players,s,V.r.same).rows[rank(V.own)];
      let target=random()*sum;
      const start=s<0?0:s+Number(!V.r.same);
      for (let j=0;j<weights.length;j++) if ((target-=weights[j])<=0) return ORDER[start+j];
      return ORDER[TOP];
    }
    if (s===TOP) return 'lift';
    const before=V.before?rank(V.before):-1;
    const bluff=claims(V.players,before,V.r.same).bluff[s];
    const expected=.8*bluff+.2*lied(V.said.n,before);
    return 1-expected<plan(V.players)[s][0]?'lift':'throw';
  }
   
  function choose(V,level,random=Math.random) {
    if (V.phase==='throw') return 'throw';
     
    if (V.phase==='say' && V.r.same && V.said && (V.said.n===21 || V.own===V.said.n)) return V.said.n;
    const gear=Levels.gear('maexchen',level,random);
    if (gear===4) return anticipate(V,random);
    return (gear===3 ? full : gear===2 ? simple : careless)(V,random);
  }
  return {ORDER,rules,start,play,higher,open,rank,value,last,alive,after,ranks,view,above,lied,choose,plan,gears:{full,simple,careless}};
})();
if (typeof module!=='undefined') module.exports=Maexchen;

self.onmessage=({data:{game,method,args}})=>{
  const rules=Maexchen;
  self.postMessage({move:rules[method](...args),cache:method==='decide'?args[2]:null});
};
