 
var Table = (() => {
  let rand = Math.random;
  const seats = [0,1,2,3], next = p => (p+3)%4, su = c => Math.floor(c/13), rk = c => c%13;
  const cards = seats.flatMap(s => Array.from({length:10},(_,i) => s*13+i));
  const rows = () => seats.map(() => []);
  function shuffle(a) {
    for (let i=a.length-1;i>0;i--) {
      const j = Math.floor(rand()*(i+1));
      [a[i],a[j]] = [a[j],a[i]];
    }
    return a;
  }
  const value = (S,c) => S.points[rk(c)];
  const beats = (S,a,b) => su(a) === su(b) ? S.rank[rk(b)] > S.rank[rk(a)] : su(b) === S.trump;
  const best = S => S.trick.reduce((a,b) => beats(S,a[1],b[1]) ? b : a);
  const winner = S => best(S)[0];

  function pairs(game, defaults, variant = {}) {
    function start(dealer,o={},handNo=0,pack=shuffle(cards.slice())) {
      const lead = next(dealer), S = {g:game,o:{...defaults,...o},handNo,dealer,lead,turn:lead,phase:'play',size:10,
        hand:rows(),won:rows(),known:rows(),trick:[],last:[],tricks:0,taken:[0,0,0,0],bids:[-1,-1,-1,-1],
        rank:[9,0,8,1,2,3,4,5,6,7],points:[11,0,10,0,0,0,0,2,3,4],deck:[]};
      if (S.o.jackHigh) { S.rank[7]=6; S.rank[8]=5; S.points[7]=3; S.points[8]=2; }
      if (S.o.sevenHigh) { S.rank[2]=.5; S.rank[6]=8; S.points[2]=0; S.points[6]=10; }
      let p = lead;
      const n = variant.deal || 3;
      for (let i=0;i<4*n;i++,p=next(p)) S.hand[p].push(pack[i]);
      if (variant.deal) variant.prepare(S,pack);
      else {
        const rest = pack.slice(12);
        while (S.o.reTurn && [0,2].includes(rk(rest[0]))) {
          const c = rest.shift();
          rest.splice(1+Math.floor(rand()*rest.length),0,c);
        }
        S.up = rest.shift();
        S.deck = [S.up,...rest.reverse()];
      }
      S.trump = su(S.up);
      return S;
    }
    const legal = (S,p) => variant.legal ? variant.legal(S,S.hand[p],best,beats) : S.hand[p];
    function draw(S,trial=false) {
      if (!S.deck.length) return;
      let p=S.lead;
      for (let i=0;i<4;i++,p=next(p)) {
        const c = S.deck.pop();
        S.hand[p].push(c);
        if (!trial && !S.deck.length) S.known[p].push(c);
      }
    }
    function play(S,p,c) {
      S.hand[p].splice(S.hand[p].indexOf(c),1);
      S.known[p] = S.known[p].filter(x => x !== c);
      variant.observe?.(S,p,c);
      S.trick.push([p,c]);
      if (S.trick.length < 4) { S.turn=next(p); return -1; }
      const w = winner(S);
      S.taken[w]++;
      S.won[w].push(...S.trick.map(x => x[1]));
      S.last = S.trick; S.trick = []; S.turn = S.lead = w;
      if (++S.tricks === S.size) S.phase = 'done';
      else if (variant.after) variant.after(S,draw);
      else draw(S);
      return w;
    }
    function score(S) {
      const cards = [0,1].map(t => [...S.won[t],...S.won[t+2]].reduce((v,c) => v+value(S,c),0));
      if (variant.score) return variant.score(S,cards);
      return {cards,pts:[+(cards[0]>60),+(cards[1]>60)]};
    }
    const over = (S,t) => S.o.series === 1 || Math.max(t[0],t[1]) >= (S.o.series || S.o.target);

     
    function quick(S,p,L) {
      const n=S.trick.length, [w,top]=n ? best(S) : [-1,-1], mate=w===(p^2);
      const pot=S.trick.reduce((v,x)=>v+value(S,x[1]),0);
      let high=-Infinity, pick;
      for (const c of L) {
        const t=su(c)===S.trump, r=S.rank[rk(c)], v=value(S,c), takes=n && beats(S,top,c);
        let x=-v-r*.09-(t ? 5 : 0);
        if (mate && n===3) x=v-(t ? 5 : 0)-r*.05;
        else if (takes && !mate) x+=(pot+v+1)*(n===3 ? 2 : n===2 ? 1.15 : .8);
        if (variant.weight) x+=variant.weight(S,p,c,n,r);
        if (x>high) { high=x; pick=c; }
      }
      return pick;
    }

     
     
    function choose(S,p,level) {
      let L=legal(S,p);
       
       
      if (L.length>1 && S.trick.length>=2 && winner(S)===(p^2)) {
        const plain=L.filter(c=>su(c)!==S.trump);
        if (plain.length) L=plain;
        if (S.trick.length===3 && plain.length) {
          const give=c=>value(S,c)+(variant.weight?.(S,p,c,3,S.rank[rk(c)]) || 0);
          const most=Math.max(...L.map(give));
          L=L.filter(c=>give(c)===most);
        }
      }
      if (L.length===1) return L[0];
      if (level===1 && variant.beginner) return variant.beginner(S,L);
      if (level===1) return L[Math.floor(rand()*L.length)];
      const first=quick(S,p,L);
      if (level===2) return first;
      const fixed=seats.map(q => q===p ? S.hand[p] : S.known[q]);
      const seen=new Set([...fixed.flat(),...S.won.flat(),...S.trick.map(x=>x[1])]);
      if (S.deck.length) seen.add(S.up);
      const pool=cards.filter(c=>!seen.has(c)), sums=L.map(c=>c===first ? .1 : 0);
      const margin=variant.margin?.(S,p);
      const sample=variant.sample?.(S,p,fixed,pool,shuffle);
      for (let i=0;i<(variant.trials || 16);i++) {
        shuffle(pool);
        let cursor=0;
        const hands=sample ? sample() : fixed.map((h,q)=>h.concat(pool.slice(cursor,cursor+=S.hand[q].length-h.length)));
        const stock=S.deck.length ? [S.up,...pool.slice(cursor)] : [];
        L.forEach((card,j)=>{
          const U={...S,hand:hands.map(h=>h.slice()),trick:S.trick.slice(),deck:stock.slice()};
          if (variant.bonus) U.taken=S.taken.slice();
          let q=p, c=card, diff=margin;
          for (;;) {
            U.hand[q].splice(U.hand[q].indexOf(c),1); U.trick.push([q,c]);
            if (U.trick.length===4) {
              q=U.lead=winner(U);
              const points=U.trick.reduce((v,x)=>v+value(S,x[1]),0);
              if (variant.bonus) {
                U.taken[q]++;
                const sign=q%2===p%2 ? 1 : -1;
                diff+=sign*(points+variant.bonus(U,q));
                if (!U.hand[q].length || U.tute) {
                   
                   
                  sums[j]+=U.tute ? sign*60 : diff+36*(Math.sign(diff) || sign);
                  break;
                }
              } else if (q%2===p%2) sums[j]+=points;
              U.trick=[]; draw(U,true);
              if (!U.hand[q].length || ++U.tricks>=S.tricks+(variant.depth || 4)) break;
            } else q=next(q);
            c=quick(U,q,legal(U,q));
          }
        });
      }
      return L[sums.indexOf(Math.max(...sums))];
    }
    return {game,spec:{dir:3,teams:true},start,next,legal,winner,play,draw,value,score,over,choose:Levels.wrap(game,choose,()=>rand()),...variant.actions};
  }
  return {su,rk,pairs,setRandom:f=>{rand=f;},'briscola-4':pairs('briscola-4',{series:1})};
})();
if (typeof module === 'object') module.exports = Table;
 
if (typeof Table === 'undefined') var Table = require('./pairs-rules.js');
Table['tute-4'] = (() => {
  const {su,rk}=Table;
  function prepare(S,pack) {
    S.up=pack[39]; S.known[S.dealer].push(S.up);
    S.missing=[[],[],[],[]];
    S.declared=[]; S.songs=[0,0];
  }
  function observe(S,p,c) {
    if (!S.trick.length) return;
    const led=su(S.trick[0][1]);
     
     
    const top=F.winner(S), high=S.trick.find(x=>x[0]===top)[1];
    if ((su(c)===led && su(high)===led || su(c)!==led && su(high)===S.trump) &&
        (su(c)!==su(high) || S.rank[rk(c)]<S.rank[rk(high)])) {
      const row=(S.limit ?? (S.limit = [{},{},{},{}]))[p], suit=su(high);
      row[suit]=Math.min(row[suit] ?? 10,S.rank[rk(high)]);
    }
    if (su(c)===led) return;
    S.missing[p].push(led);
    if (su(c)!==S.trump && !S.trick.some(x=>su(x[1])===S.trump)) S.missing[p].push(S.trump);
  }
   
   
  function sample(S,p,fixed,pool,shuffle) {
    const places=fixed.flatMap((h,q)=>Array(S.hand[q].length-h.length).fill(q));
    const slots=places.map((_,i)=>i);
    const allowed=[0,1,2,3].map(s=>slots.filter(i=>!S.missing[places[i]].includes(s)));
    return ()=>{
      const dealt=[], visited=[];
      function fit(c,mark) {
        for (const i of allowed[su(c)]) {
          if (visited[i]===mark || S.rank[rk(c)]>S.limit?.[places[i]][su(c)]) continue;
          visited[i]=mark;
          if (dealt[i]===undefined || fit(dealt[i],mark)) { dealt[i]=c; return true; }
        }
        return false;
      }
      allowed.forEach(shuffle);
      pool.forEach((c,i)=>fit(c,i+1));
      const hands=fixed.map(h=>h.slice());
      dealt.forEach((c,i)=>hands[places[i]].push(c));
      return hands;
    };
  }
  function legal(S,h,best,beats) {
    if (!S.trick.length) return h;
    const led=su(S.trick[0][1]), top=best(S)[1];
    const same=h.filter(c=>su(c)===led), allowed=same.length ? same : h;
    const higher=allowed.filter(c=>beats(S,top,c));
    return higher.length ? higher : allowed;
  }
   
  function after(S) { S.pending=[S.lead,S.lead^2]; }
  function choices(S,p) {
    const h=S.hand[p];
    if (S.taken[p]+S.taken[p^2]===1) for (const r of [9,8]) if (h.filter(c=>rk(c)===r).length===4) return [r];
    const suits=h.filter(c=>rk(c)===9 && h.includes(c-1) && !S.declared.some(d=>d.suit===su(c))).map(su);
    return suits.includes(S.trump) ? [S.trump] : suits;
  }
  function song(S,p,level) {
    const s=choices(S,p)[0];
     
     
    if (s==null || s>=8 || level===1 && p!==S.lead) return s>=8 ? s : -1;
    if (level<3 || s===S.trump) return s;
    const length=x=>S.hand[p].filter(c=>su(c)===x).length;
    return choices(S,p).sort((a,b)=>length(a)-length(b))[0];
  }
  function settle(S,choice) {
    const p=S.turn, s=choice===true ? choices(S,p)[0] : choice;
    let d;
    if (s!=null && s>=0 && choices(S,p).includes(s)) {
      const tute=s>=8, cards=tute ? S.hand[p].filter(c=>rk(c)===s) : [13*s+9,13*s+8];
      d={p,suit:s,cards,points:tute ? 0 : s===S.trump ? 40 : 20};
      S.declared.push(d);
      S.known[p]=[...new Set(S.known[p].concat(cards))];
      S.songs[p%2]+=d.points;
      if (tute) { S.tute=s; S.phase='done'; S.pending=[]; }
    }
    S.pending.shift();
    S.turn=S.pending[0] ?? S.lead;
    if (!S.pending.length) delete S.pending;
    return d;
  }
  function score(S,cards) {
    const last=[0,0], pts=[0,0];
    if (!S.tute) last[S.lead%2]=10;
    const total=cards.map((v,t)=>v+last[t]+S.songs[t]);
    const w=S.tute || total[0]===total[1] ? S.lead%2 : +(total[1]>total[0]);
    pts[w]=S.tute || total[w]>=S.o.double || S.declared.some(d=>d.suit===S.trump && d.p%2===w) && last[w] && total[1-w]<70 ? 2 : 1;
    return {cards,last,songs:S.songs,total,pts};
  }
  function weight(S,p,c,n,r) {
    const pair=(rk(c)===9 || rk(c)===8) && S.hand[p].includes(c+(rk(c)===9?-1:1)) && !S.declared.some(d=>d.suit===su(c));
    return (n===0 && r===9 ? 21 : 0)-(pair ? 13 : 0);
  }
   
  function beginner(S,L) {
    return L.reduce((a,b)=>S.rank[rk(a)]>S.rank[rk(b)] ? a : b);
  }
  function bonus(U,w) {
    if (!U.hand[w].length) return 10;
    let gain=0;
    for (const q of [w,w^2]) {
      const s=choices(U,q)[0];
      if (s==null) continue;
      if (s>=8) { U.tute=s; break; }
      gain+=s===U.trump ? 40 : 20;
      U.declared=U.declared.concat({suit:s});
    }
    return gain;
  }
  function margin(S,p) {
    const [a,b]=F.score(S).cards;
    return (p%2 ? -1 : 1)*(a-b+S.songs[0]-S.songs[1]);
  }
  const F=Table.pairs('tute-4',{target:1,double:121},{deal:10,prepare,observe,sample,legal,after,score,weight,bonus,margin,beginner,depth:10,trials:20,actions:{choices,song,settle}});
  return F;
})();
if (typeof module === 'object') module.exports = Table;
 
 
(() => {
  const localStorage = Soli.store;
  const cfg = JSON.parse(document.getElementById('cfg').textContent), G = ['batakgomme','batakihale'].includes(cfg.game)?'batak':cfg.game, T = cfg.t, $ = (id) => document.getElementById(id);
  const treseta = G === 'tressette-4' && document.documentElement.lang === 'hr';
  const play=T.tablePlay && TablePlay, replay=play?.replay;
  const portugal = G === 'sueca' && Soli.edition === 'pt-PT';
  const kind=cfg.game==='batak' ? new URLSearchParams(location.search).get('tur') : '';
  const preset=cfg.game==='batakgomme'?3:cfg.game==='batakihale'?0:kind==='esli'?1:kind==='koz'?2:null;
   
  const double = cfg.editionKey==='-hr' && G==='briscola-4' && Duel.briscola.double(Table);
  const danish = G === 'danskwhist';
  const ordinary = danish ? danskWhistRules() : G==='kasino' ? {spec:{}} : Table[G];
  const R = !double ? ordinary : {
    ...ordinary,
    start:(dealer,o,...rest)=>(o.double ? double : ordinary).start(dealer,o,...rest),
    play:(s,...args)=>(s.o.double ? double : ordinary).play(s,...args),
    choose:(s,...args)=>(s.o.double ? double : ordinary).choose(s,...args)
  };
  const board = $('board'), quiet = matchMedia('(prefers-reduced-motion: reduce)').matches, KEY = portugal ? 'solicards-sueca-pt-PT' : `solicards-${cfg.game}`+(cfg.editionKey || '')+(kind && preset!=null?'-'+kind:'');
  const AT = G==='bauernschnapsen' || G==='watten';
  const tute = G === 'tute-4', thirds = G === 'tressette-4', brisca = G === 'brisca-4', stockGame = brisca || G === 'briscola-4', paired = thirds || stockGame || tute;
  const shared = cfg.base ? 'solicards-'+cfg.base+(cfg.editionKey || '') : KEY;  
  const today = AT && new URLSearchParams(location.search).has('daily') ? Soli.dealDate() : '';
  const saveKey = today ? KEY+'-today' : KEY;
  const view = deckView(cfg), standard = ['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
  const DK = G === 'doppelkopf', CR = G === 'cruce', PIN = G === 'pinochle', su = DK || PIN ? R.suit : Table.su, { rk } = Table, TEAMS = R.spec.teams, SUIT = view.symbols, NAME = [...standard];
  let pack = view.pack;
  const RENT = G==='rentz', RW = G==='whistro', RO = RENT || RW;
  const TN = G === 'tarneeb';
  const exact = !!R.spec.exact;  
  const TP = G === 'toepen', RK = G === 'rikken';
  let day = (RO || G==='wiezen' || RK || TN || TP || exact) && new URLSearchParams(location.search).has('daily') ? Soli.dealDate() : '';
  const OPTS = (cfg.options || []).filter(o=>preset==null || o.id!=='mode'), RKEY = `${shared}-rules`;
  const BY = G === 'schafkopf';
  const CC = G === 'coinche', CH = G === 'jass', JASS = R.spec.jass, HR = G === 'bela', FR = G === 'belote', NL = G === 'klaverjassen', BG = G === 'belot', SA = G === 'baloot';
  const OH = exact || RW || G === 'ohhell', WH = G === 'whist', BE = G === 'wiezen' || RK, HOME = RO || OH || WH || BE || TN;
  const KING = G === 'king', BAT = G === 'batak', TR = KING || BAT;
  const MN = R.spec.manille, CAT = G === 'botifarra';
  const PT = G === 'sueca', EU = G === 'euchre', PL = G === 'kierki', FAMILY = PL || G === 'hartenjagen';
  const HAND = G === 'hearts' || FR || KING || FAMILY;  
  const rules = Object.fromEntries(OPTS.map((o) => [o.id, o.def])); try { Object.assign(rules, JSON.parse(localStorage.getItem(RKEY) || '{}')); } catch {   }
  if (paired) rules.players = 4;
  if (treseta) rules.hr = true;
  if (preset!=null) rules.mode=preset;
  if (G==='hearts' && !OPTS.some(o=>o.id==='subtract')) delete rules.subtract;  
  const col = c => paired && pack.cols !== 10 && rk(c) > 6 ? rk(c)+3 : rk(c);  
  const label = c => danish && c >= 52 ? T.joker : paired ? view.label(col(c),su(c)) : AT && c===44 ? 'Weli' : EU && c === 52 ? T.benny : CAT && document.documentElement.lang === 'ca' ? pack.ranks[rk(c)] + (su(c) === 0 || su(c) === 3 ? ' d’' : ' de ') + pack.suits[su(c)] :
    CAT || pack.ranks?.length === 13 ? view.label(rk(c),su(c)) : NAME[rk(c)] + SUIT[su(c)];
  const players = CardReview.seats(cfg,4,G==='kasino' ? ()=>render() : render,TEAMS), SEAT = TR ? players.names.slice() : players.names;
  const seat = (p,n) => SEAT[p] + ' · ' + n;
  const arrived = Soli.arrivals();
  let S = null, level = Number(localStorage.getItem(`${shared}-opt`) || '2'), totals = [0, 0, 0, 0], bags = [0, 0], handNo = 0, dealer = 0, wins = [0, 0], busy = true, gen = 0, geo = {}, picks = [], last = new Map(), lastHand = null;
  let sheet = [];
  if (replay) {
    level=replay.level;
    Object.assign(rules,replay.rules);
  }
  const STOP = {}, wait = (ms) => Computer.pause(quiet && ms < 500 ? Math.min(ms, 120) : ms);
  async function hold(ms) { const g = gen; await wait(ms); if (g !== gen) throw STOP; }
  async function think(ms) { await hold(ms); Computer.begin(true); }
  async function run(f) { try { await f(); } catch (x) { if (x !== STOP) throw x; } }
  const save = () => { if (replay) return; try { localStorage.setItem(AT ? saveKey : slot(), JSON.stringify({ day:day || undefined, S, totals, bags, handNo, dealer, wins, carry, sheet: RO || FAMILY || TR || BE ? sheet : undefined })); } catch {   } };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

   
  const els = Array.from({ length: danish ? 55 : DK || PIN ? 104 : EU ? 53 : 52 }, (_, c) => {
    const e = document.createElement('div'), pic = !CAT && rk(c) > (paired ? 6 : 9); e.className = `card${su(c) % 2 ? ' red' : ''}${pic ? ' pic' : ''}`; e.dataset.c = c;
    e.innerHTML = `<i class="face" style="--s:${su(c)};--r:${rk(c)}"><b></b><u></u><em></em></i><i class="back"></i>`;
    if (danish && c >= 52 || EU && c === 52) { e.className = 'card joker'; e.firstChild.innerHTML = ''; e.setAttribute('aria-label', danish ? T.joker : T.benny); }
    board.append(e); return e;
  });
  function dress() {
    last.clear();
    pack = view.pack;
    if (BY) { pack.suits=T.suits; pack.ranks[0]=T.sow; }
    if (HR && pack.id === 'francesi') pack.letters = pack.indices.slice(10);
    view.dress();
    NAME.splice(0,13,...(pack.indices || standard));
    if (pack.letters) { NAME.splice(-3,3,...pack.letters.slice(0,3)); NAME[0] = pack.letters[3] || 'A'; }
    els.forEach((e,c) => {
      if (danish && c >= 52 || EU && c === 52) return;
      if (CAT && rk(c) === 12 || paired && rk(c) > 9) return;
      if (paired) e.firstChild.style.setProperty('--r',col(c));
      view.face(e, paired && pack.cols === 10 ? rk(c)+1 : NAME[col(c)], SUIT[su(c)]);
      e.setAttribute('aria-label', label(c));
    });
  }
  const add = (tag, cls, text = '') => { const e = document.createElement(tag); e.className = cls; e.textContent = text; board.append(e); return e; };
  if (G==='kasino') {
    render = kasinoTable({cfg,board,view,dress,els,label,players,KEY,rules,esc});
    return;
  }
  const tags = SEAT.map((n) => add('span', 'tag', n || '')), say = add('p', 'say'), act = add('button', 'act'); say.setAttribute('aria-live', 'polite');
  if (HAND && $('scoreline')) $('scoreline').dataset.whole = T.game;
  const contract = (AT || BY || CH || JASS || EU || PIN || CR || PT || MN || HOME || TP) && add('span', 'contract'), call = (CH || JASS || paired) && add('span', 'calling');
  const ro = RO && romanianTable({R,T,SEAT,SUIT,NAME,tags,contract,board,esc,flash});
  if (RO) {
    board.classList.add('roTable');
    contract.setAttribute('aria-live','polite');
    if ($('printHand')) $('printHand').onclick=()=>window.print();
  }
  const tn = TN && tarneebTable({R,T,su,SEAT,SUIT,tags,contract,board,esc,flash});
  const wies = BE && (RK ? rikkenTable({R,T,SEAT,SUIT,NAME,tags,contract,board,esc,flash,add,tell,label}) : wiezenTable({R,T,SEAT,SUIT,NAME,tags,contract,board,esc,flash}));
  if (BE) contract.setAttribute('aria-live','polite');
  if (BY) { contract.setAttribute('aria-live','polite'); $('end').classList.add('schafkopfEnd'); }
  if (paired) { call.setAttribute('aria-live', 'polite'); $('end').classList.add('jass'); }
  if (CH || JASS) { contract.setAttribute('aria-live', 'polite'); call.setAttribute('aria-live', 'polite'); $('end').classList.add('jass'); }
  if (TR) { board.classList.add('turkish'); $('end').classList.add('turkishEnd'); }
  const info = (FAMILY || TR) && add('div', 'dealInfo'), grid = PL && add('div', 'lottery');
  if (FAMILY || TR) info.setAttribute('aria-live', 'polite');
  if (FAMILY) $('end').classList.add('familyEnd');
  if (MN) board.classList.add('manilleTable');
  if (EU || PIN || CR || PT || MN) { contract.setAttribute('aria-live', 'polite'); $('end').classList.add('jass'); }
  if (CR) $('end').classList.add('cruceEnd');
  if (SA) $('end').classList.add('balootEnd');
  if (HR) document.body.classList.add('bela-page');
  if (CC) $('end').classList.add('coinche-end');
  const counter = HR && add('span','played');
  const offers = (CC || SA || BG || EU || FR || HR || NL) && SEAT.map((_, p) => p && add('span', 'offer'));
  const bidName = (b) => b < 0 ? T.pass : (pack.signs && b < 4 ? view.suit(b) : T.bids[b]) + (b < 4 ? ' ' + SUIT[b] : '');
  const bgContract = () => [bidName(S.trump), SEAT[S.taker], S.factor > 1 && T.bids[S.factor === 2 ? 6 : 7]].filter(Boolean).join(' · ');
  const meldName = (a) => T[a.type] + ' ' + (a.type === 'square' ? NAME[a.rank] : NAME[rk(a.cards.at(-1))] + SUIT[a.suit]);
  act.type = 'button'; act.hidden = true; act.onclick = () => {
    if (brisca) {
      if (!busy && !S.turn && R.change(S,0)) { save(); render(); }
      return;
    }
    if (TR && S.phase==='bury') {
      R.bury(S,picks); picks=[]; busy=true; Soli.played(); save(); render(); return run(next);
    }
    if (!EU) return doPass(); S.out = S.out === 2 ? -1 : 2; render(); };
   
  function makeTwentyEight() {
    const line=add('div','bid28'), choices=add('div','calls28'), cue=add('div','move28');
    for (const e of [line,choices,cue]) {
      Object.assign(e.style,{position:'absolute',left:'50%',translate:'-50% -50%',zIndex:630,
        color:'var(--color-paper)',font:'600 16px/1.3 var(--font-body)',textAlign:'center',
        display:'flex',gap:'8px',justifyContent:'center',alignItems:'center',width:'max-content'});
      e.setAttribute('aria-live','polite');
    }
    const button=(row,text,action,minor=false)=>{
      const b=document.createElement('button');
      b.type='button'; b.className=minor ? 'act may' : 'act';
      Object.assign(b.style,{position:'static',translate:'none',minWidth:'44px',paddingInline:'10px'});
      b.textContent=text; b.onclick=action; row.append(b); return b;
    };
    function layout(W,H,g) {
       
      if (S?.phase==='done') H-=W<600 ? 108 : 74;
      H=Math.min(740,Math.max(330,H));
      const cw=Math.min(106,(W-20)/5.8,(H-124)/(3.5*pack.ratio)), ch=cw*pack.ratio;
      const rim=W<600 ? 18 : ch*.42, cx=W/2, bottom=H-ch-40, top=rim+57;
      geo={W,H,g,cw,ch,cx,cy:(top+30+bottom-31)/2,extra:0,peek:Math.min(W*.095,ch*.42),trim:ch*.42-rim};
      board.style.setProperty('--cw',cw+'px'); board.style.setProperty('--ch',ch+'px');
      board.style.height=H+'px';
      view.layout(cw,cw<84);
      for (let p=1;p<4;p++) {
        const t=tags[p];
        t.style.left=(t.home=W*(2*p-1)/6)+'px'; t.style.top=(t.homeY=rim+18)+'px';
      }
      tags[0].style.top=bottom+'px';
      line.style.top=top+'px'; choices.style.top=geo.cy+'px'; cue.style.top=bottom+'px';
      geo.trickScale=Math.min(1,(bottom-top-61)/(2.16*ch));
    }
    function trick(at) {
      const {ch,cy,trickScale}=geo;
      for (const pos of at) pos[1]=cy+(pos[1]+ch/2-cy)*trickScale-ch/2;
    }
    function openPiles(put) {
       
      const {W,cw,ch,cx,cy,peek,trim}=geo;
      for (const [p,pile] of S.won.entries()) {
        const cards=pile.filter(c=>!S.last.some(([,x])=>x===c));
        if (!cards.length) continue;
        const size=p===2 ? (.42*ch-trim)/ch : p ? Math.min(.66,(cx-cw*1.6-18)/cw,2*(peek-4)/cw) : .78;
        cards.forEach((c,i)=>{
          const dx=(i-(cards.length-1)/2)*Math.min(cw*size*.48,(W*.6-cw*size)/Math.max(1,cards.length-1));
          const dy=(i-(cards.length-1)/2)*Math.min(ch*size*.28,(geo.H-2*ch-86)/Math.max(1,cards.length-1));
          const v=put.get(c);
          v.up=true;
          v.z=100+i;
          v.rot=v.tilt=0; v.size=size;
          if (!p) {
            v.x=cx+dx-cw/2;
            v.y=geo.H-ch*(1+size)/2-5;
            return;
          }
          v.x=(p===2 ? cx+dx : p===1 ? peek : W-peek)-cw/2;
          v.y=(p===2 ? ch*size/2+1 : cy+dy)-ch/2;
        });
      }
    }
    function move(c) {
      if (busy || S.turn) return;
      busy=true; Soli.played();
      if (S.phase==='name') R.name(S,c);
      else if (S.phase==='play') R.play(S,0,c);
      else R.bid(S,0,c);
      save(); render(); run(next);
    }
    function bidButtons() {
      const list=R.bids(S), numbers=list.filter(n=>n>0);
      if (numbers.length) {
        const select=document.createElement('select');
        select.setAttribute('aria-label',T.bid);
        select.style.height='44px';
        for (const n of numbers) select.add(new Option(n,n));
        choices.append(select);
        button(choices,S.phase==='bid' ? T.bid : T.raise,()=>move(+select.value)).dataset.action='bid';
      }
      if (list.includes(0)) button(choices,T.pass,()=>move(0),true).dataset.action='pass';
      if (list.includes(-1)) button(choices,T.redeal,()=>move(-1),true).dataset.action='redeal';
    }
    function renderBid() {
      line.replaceChildren(); choices.replaceChildren(); cue.replaceChildren();
      const mine=!busy && !S.turn && !['done','redeal'].includes(S.phase);
      board.dataset.turn=mine ? 'me' : '';
      const during=S.phase==='play' || S.phase==='done';
      if (S.phase==='redeal') choices.textContent=T[S.reason]+' · '+T.redeal;
      else {
        if (S.bid) {
          line.textContent=seat(S.bidder,S.bid)+(S.bid>=20 && S.bid<=24 ? ' · '+T.honours : '');
          if (S.shown) line.append(' · '+SUIT[S.trump]);
          else if (S.indicator>=0) {
            const peek=!S.bidder;
            const back=document.createElement(peek ? 'button' : 'span');
            back.setAttribute('aria-label',peek ? T.peek : T.covered);
            Object.assign(back.style,{width:'29px',height:'40px',padding:0,border:0,borderRadius:'3px'});
            back.className='back';
            if (peek) {
              back.type='button'; back.setAttribute('aria-pressed','false');
              back.onclick=()=>{
                const see=back.classList.toggle('back')===false;
                back.classList.toggle('mini',see);
                back.style.setProperty('--s',see ? su(S.indicator) : '');
                back.style.setProperty('--r',see ? rk(S.indicator) : '');
                back.setAttribute('aria-pressed',String(see));
                back.setAttribute('aria-label',see ? label(S.indicator) : T.peek);
              };
            }
            line.append(back);
          }
          if (during) line.append(' · '+T.trick+' '+Math.min(8,S.tricks+(S.collect ? 0 : 1))+'/8');
          line.style.fontSize=geo.W<420 ? '14px' : '16px';
          line.style.maxWidth=geo.W-2*geo.peek-18+'px';
        }
        if (mine && S.phase==='name') choices.textContent=T.cover;
        else if (mine && !during) bidButtons();
        else if (!during && !mine) choices.textContent=S.phase==='auction' ? T.raise : T.bid;
        if (!during && S.calls.length) {
          const [p,n]=S.calls.at(-1);
          if (p!==S.bidder || n!==S.bid) cue.textContent=seat(p,n || T.pass);
        }
        if (mine && during) {
          const legal=R.legal(S);
          if (R.canShow(S)) {
            if (legal.length) {
              const discard=document.createElement('span');
              discard.textContent=T.discardOr; cue.append(discard);
            }
            button(cue,T.showTrump,()=>move('show')).dataset.action='show';
          } else if (S.forced===0) {
            if (!S.bidder) cue.textContent=T.playCover;
            else if (legal.some(c=>su(c)===S.trump)) cue.textContent=T.playTrump;
          } else if (S.trick.length && legal.some(c=>su(c)===su(S.trick[0][1]))) cue.textContent=T.followSuit+' '+SUIT[su(S.trick[0][1])];
          else if (!S.trick.length) cue.textContent=T.leadTip;
        } else if (S.shown?.trick===S.tricks && S.forced>=0) cue.textContent=SEAT[S.turn]+' · '+T.showed;
      }
      const {W,cw}=geo, right=W<600 && S.won[0].length ? cw+10 : 8;
      const spare=W-right-geo.peek-30-tags[0].offsetWidth;
      cue.style.fontSize=W<420 ? '14px' : '16px';
      if (cue.childNodes.length>1 && W<420) {
        const b=cue.lastChild;
        b.style.fontSize='14px'; b.style.paddingInline='7px';
      }
      cue.style.maxWidth=Math.max(110,spare)+'px';
      const span=cue.offsetWidth ? cue.offsetWidth+16 : 0;
      const x=(W-right+Math.min(geo.peek+8,right+20))/2;
      tags[0].style.left=(tags[0].home=x-span/2)+'px';
      cue.style.left=x+(tags[0].offsetWidth+16)/2+'px';
    }
    function hint() {
      if (busy || S.turn || ['done','redeal'].includes(S.phase)) return;
      const c=S.phase==='play' ? R.choose(S,0,3) : R.chooseBid(S,0,3);
      if (c!=='show' && ['play','name'].includes(S.phase)) {
        const target=S.phase==='name' ? choices : els[S.trick[0]?.[1]];
        flash([els[c],target]);
        if (target===choices) choices.animate([{color:'#ffd257'},{color:'white'}],{duration:700,iterations:2});
        return;
      }
      const action=c==='show' ? c : !c ? 'pass' : c<0 ? 'redeal' : 'bid';
      const b=board.querySelector('[data-action="'+action+'"]');
      if (action==='bid') choices.querySelector('select').value=c;
      if (b) { flash([b]); b.animate([{outline:'4px solid var(--color-brass)'},{outline:'4px solid transparent'}],{duration:700,iterations:2}); }
    }
    function review(trick) {
      if (!S.shown || trick!==S.shown.trick) return '';
      return '<p>'+esc(T.beforeCard+' '+(S.shown.index+1)+' · '+SEAT[S.shown.seat]+' · '+SUIT[S.trump])+'</p>';
    }
    function end(restore) {
      const r=S.result || (S.result = R.score(S));
      if (!restore) {
        totals[r.side]+=r.pts[r.side]; handNo++; dealer=R.next(S.dealer); save();
      }
      render();
      const title=r.made ? T.made : T.missed, team=[T.us,T.them];
      const detail=team[r.side]+' · '+T.bid+' '+S.bid+' · '+T.cardPoints+' '+S.taken[r.side]+' · '+(r.made ? '+' : '')+r.pts[r.side];
      finish(title,r.pts[0]>r.pts[1],'<p>'+esc(detail)+'</p><p>'+esc(T.gamePoints+' · '+team[0]+' '+totals[0]+' · '+team[1]+' '+totals[1])+'</p>',T.nextDeal,()=>newHand());
    }
    function markDecision() {
      const points=[0,0], side=S.bidder%2;
      for (const [i,{trick,winner}] of (S.review || []).entries()) {
        const team=winner%2;
        for (const [,c] of trick) points[team]+=R.value(c);
        if (points[team]<(team===side ? S.bid : 29-S.bid)) continue;
        const row=$('endb').querySelectorAll('.reviewCards')[i];
        row.classList.add('decided28');
        row.querySelector('strong').append(' · '+(team===side ? T.made : T.missed)+' · '+points[side]+'/'+S.bid);
        break;
      }
    }
    return {layout,trick,move,renderBid,hint,review,end,openPiles,markDecision};
  }
  const game28=G==='twentyeight' && makeTwentyEight();

  const phone = matchMedia('(max-width: 760px) and (orientation: portrait)');
   
  const handSize = () => S.hand[0].length + Number(!!play && !!(S.collect || S.trick)?.some(([p])=>!p));
  const twoRows = () => paired ? !stockGame && phone.matches : phone.matches && !TN && !BE && !(MN && !view.national()) && !PIN && S && !S.low && !(KING && S.phase === 'select') && !(TR && S.dummy > 0) &&
    (handSize() > 10 || HR && S.hand[0].length === 8 || MN && S.hand[0].length > 7) && (!DK || S.phase === 'play');
   
   
  const shortPlay = () => game28 ? false : paired ? Soli.sideways() : !TN && !TP && !AT && !MN && !BE && !RO && Soli.sideways() && (S?.phase === 'play' || S?.phase === 'done') && !S.low && !(TR && S.dummy > 0);
   
  let steady = 0;
  const keep = (H,extra) => phone.matches ? (steady = Math.max(steady,H+extra))-extra : H;
  let across = null;  
  function layout() {
    across = null;
     
    const W = board.clientWidth, top = board.getBoundingClientRect().top + scrollY, flat = Soli.sideways();
    if (danish) return whistLayout(W, top, flat);
    if (game28) return game28.layout(W,Soli.height()-top-50,Math.min(12,W*.014));
    if(TN) {
      const height=flat ? Math.max(282,innerHeight-46) : Math.max(390,Math.min(800,Soli.height()-top-42));
      geo=tn.layout(W,height,pack.ratio,flat);
      view.layout(geo.cw,geo.cw<84);
      return;
    }
     
    const regional = !flat && W>=760 && (MN || BE || RO || AT);
    const space = Soli.height()-top-Math.max(8,48-Soli.spare());
    const room = regional ? Math.max(435,space) : MN ? Math.max(366,Soli.height()-top-48) : PT && !flat ? Math.max(326, Soli.height() - top - 50) :
      Math.max(flat ? 290 : 430, Soli.height() + (CH ? 0 : CC ? Math.min(24, Soli.spare()) : Soli.spare()) - top - (flat ? 34 : HOME ? 70 : 64));
    const g = Math.max(5, Math.min(12, W * 0.011));
     
     
    const playing = shortPlay(), short = playing || flat && (DK || FR || TR || HOME || PT || MN || EU || FAMILY || CR || BY);
    board.classList.toggle('short-table',short);
    board.classList.toggle('short-play',playing);
    if (AT) return alpineLayout(W,room,g,flat);
    if (TP) return toepLayout(W,W<760 || flat ? room : Math.max(435,Soli.height()-top-46),g,flat);
    if (CR) {
       
      contract.style.left = short ? '16%' : '';
      contract.style.flexDirection = short ? 'column' : '';
    }
    if (short) {
      const H=innerHeight-42, cx=W/2, cw=playing ? Math.min(60,(H-52)/(2.65*pack.ratio)) : Math.min(MN ? 50 : 56,(H-36)/(3.55*pack.ratio)), ch=cw*pack.ratio;
      geo={W,H,g,cw,ch,cx,cy:(H-ch+46)/2,peek:ch*.30,trim:0};
      board.style.height=H+'px';
      board.style.setProperty('--cw',cw+'px');
      board.style.setProperty('--ch',ch+'px');
      view.layout(cw,true);
      tags.forEach((e,p)=>{
        e.style.left=(p ? W*(2*p-1)/6 : 94)+'px';
        e.style.top=(p ? ch*.42+(BE ? 22 : 15) : H-ch-(CR && playing ? 42 : 22))+'px';
      });
      if (playing) {
        if (offers) offers.forEach((e,p)=>{ if (p) { e.style.left=W*(2*p-1)/6+'px'; e.style.top=ch*.42+46+'px'; } });
        if (CC) { offers[2].style.left=(geo.peek+16+cx-2.08*cw)/2+'px'; offers[2].style.top=ch*.42+60+'px'; }  
      }
      if (CR) contract.style.top = (ch*.42+42)+'px';
      if (DK) dkCall.style.bottom=ch+10+'px';
      if (FR || HOME || PT || MN || EU) contract.style.bottom=ch+12+'px';
      geo.own=94;
      if (CH) { call.style.left=cx+'px'; call.style.top=(ch*.42+H-ch+22)/2+'px'; }  
      if (EU && !playing) offers.forEach((e,p)=>{ if (p) { e.style.left=W*(2*p-1)/6+'px'; e.style.top=ch*.42+46+'px'; } });
      if (EU || FAMILY) { act.style.left=cx+'px'; act.style.top=(EU ? geo.cy+40 : H-ch-55)+'px'; }
      if (box) placeBox();
      return;
    }
     
    const available = regional ? room : phone.matches ? Math.max(344, Soli.height() - top - 48) :
      !flat && W >= 760 ? Math.max(435, Soli.height() - top - 46) : Infinity;
    if (DK) return dkLayout(W,room,g,available);
     
    const eight = CC || HR || SA || BG, wide = eight && W >= 600 && !flat;
    const pad = W < 600 ? (CC ? 226 : HR ? 214 : SA || BG ? 220 : 168)
      : wide ? (CC ? 160 : HR ? 136 : SA ? 166 : 148)
      : CC ? 232 : HR ? 162 : SA ? 214 : BG ? 184 : 124;
    const pairs = TR && (S?.o || rules).mode === 1;
    const cw = RO ? Math.max(43,Math.min(108,(W-8)/6.7,(room-145)/(3.65*pack.ratio))) : paired ? twoRows() ? Math.max(46,Math.min(72,(W-28)/5,(available-90)/(4.16*pack.ratio))) : Math.max(46,Math.min(104,(W-8)/(stockGame ? 5 : 7.2),(room-84)/(3.65*pack.ratio))) : regional && (BE || MN) ? Math.min(120,(W-16)/(BE ? 9 : 8),(room-(BE ? 108 : 100))/(3.65*pack.ratio)) :
      MN ? Math.max(48,Math.min(104,W/6,(room-112)/(3.65*pack.ratio))) : BY ? Math.max(54,Math.min(96,W/5.5,(room-180)/5.5)) : CH ? Math.max(54,Math.min(104,W/5.5,(room-125)/5.25)) : CR ? Math.max(43,Math.min(110,(W-12)/(S?.o.players < 4 ? 8.35 : 6.35),(room-180)/(3.7*pack.ratio))) : PT ? Math.max(44,Math.min(102,W/6.1,(room-105)/5.3)) : pairs ? Math.max(50, Math.min(98, (W-8)/6.4, (room-182)/(4.6*pack.ratio))) : PIN ? Math.max(52,Math.min(96,W/6.6,(room-190)/4.7)) : EU ? Math.max(50, Math.min(108, (W - 20) / 5, (room - 140) / 5.25)) : FAMILY || HOME || TR ? Math.max(50, Math.min(108, (W - 8) / 6.4, (room - 186) / (3.65 * pack.ratio))) : JASS ? Math.max(W < 600 ? Math.min(44, (W - 22) / 8) : 34, Math.min(108, (W - 22) / 8, (room - pad) / (3.65 * pack.ratio))) : Math.max(52, Math.min(108, (W - 2 * g) / 7.2, (room - 20) / (4.4 * pack.ratio)));
     
    const ch = cw * pack.ratio, natural = Math.round(paired ? Math.min(room,ch*(twoRows() ? 4.2 : 3.8)+90) : regional ? Math.min(room,810) : BE && W<760 ? Math.max(406,Math.min(innerHeight-top-6, ch*3.65+186)) : MN ? Math.min(room,700) : BY ? Math.max(508,Math.min(room,730)) : CH ? Math.max(ch*1.42+372,Math.min(room,730)) : CR ? Math.max(469,Math.min(room,710)) : PT ? Math.min(room,680) : PIN ? Math.max(500,Math.min(room,710)) : EU ? Math.max(470, Math.min(room, 690)) : TR ? pairs ? ch*4.6+182 : Math.max(W < 600 && KING && S?.phase === 'select' ? 564 : 415, ch*3.65+154) : FAMILY || HOME ? Math.max(HOME ? 470 : 510, ch * 3.65 + 186) : JASS ? ch * 3.65 + pad : Math.max(ch * 4.4, Math.min(room, ch * 4.9)));
     
     
    const extra = twoRows() ? MN ? ch * .56 : ch + 7 : 0, H = keep(Math.min(natural, available - extra), extra);
    const peek = Math.min(ch * 0.42, W * 0.12), cx = W / 2, cy = RO ? (H-ch*.58+14)/2 : BE ? (H-ch*.58+12)/2 : MN ? (H-ch*.58)/2-5 : phone.matches && JASS ? (H-ch+22)/2 : BY ? (H-ch*.58)/2 : CH ? (H-ch*.58)/2-12 : CR ? (H-ch*.58+18)/2 : PT || paired ? (H-ch*.58)/2 : PIN ? (H-(W < 560 ? 160 : W < 760 ? 228 : ch)+ch*.42+8)/2 : EU ? (H - ch * .58 + 12) / 2 : TR ? (H - ch*.58 + 48)/2 : FAMILY || HOME ? (H - ch * .58 + 68) / 2 : JASS ? ch * 1.52 + pad / 2 + 2 - (wide ? HR ? 18 : CC ? 7 : 12 : 0) : G === 'hearts' ? (H - ch * .8) / 2 : ch * 0.62 + ch * 1.12;
    geo = { W, H, g, cw, ch, cx, cy, extra, peek: BY || CH || CR || PIN ? Math.min(peek,W*.075) : EU ? Math.min(peek, W * .08) : peek };
    board.style.setProperty('--cw', `${cw}px`); board.style.setProperty('--ch', `${ch}px`); board.style.height = `${H + extra}px`;
    view.layout(cw, cw < 84);
    const trim = phone.matches && !EU && !PT && !BE && (!MN || extra) ? Math.max(0,ch*.42-13) : 0;
    geo.trim = trim;
    if ((stockGame || tute) && phone.matches) geo.peek=Math.min(peek,32);
    const pin = (e, x, y) => { if (tags.indexOf(e)>0 || offers && offers.includes(e)) y -= trim; e.style.left = `${x}px`; e.style.top = `${y}px`; e.home = x; e.homeY = y; };
     
    const own = (phone, wide = 160) => geo.own = W < 760 ? phone : cx - wide;
    pin(tags[0], W >= 760 ? cx : Math.max(46, cx - Math.min(W * 0.36, cw * 3.2)), H - ch - 24); pin(tags[1], peek + 46, ch * 0.42 + 16); pin(tags[2], cx, ch * 0.42 + 16); pin(tags[3], W - peek - 46, ch * 0.42 + 16);
    if (CR) {
      for (let p = 1; p < 4; p++) pin(tags[p],W*(2*p-1)/6,ch*.42+21);
       
      pin(tags[0],own(46,170),H-ch-44);
      contract.style.top = (ch*.42+43)+'px';
      if (box) placeBox();
      return;
    }
    if (PT || MN) {
      pin(tags[0],own(MN ? 54 : 42,190),H-ch-26);
      const inset = Math.max(42,cw/2+12);
      for (let p=1; p<4; p++) pin(tags[p],MN ? W*(2*p-1)/6 : p === 2 ? cx : p === 1 ? inset : W-inset,ch*.42+19);
      contract.style.bottom = (ch+extra+12)+'px';
    }
    if (paired) pin(tags[0],own(38,190),H-ch-24);
    if (stockGame || tute) for (let p=1;p<4;p++) pin(tags[p],W*p/4,geo.peek+trim+20);
    if (HOME) contract.style.bottom = (ch+extra+12)+'px';
    if (FAMILY || HOME || TR) {
      pin(tags[0], BE ? Math.min(W/6,108) : HOME && W < 760 ? 56 : phone.matches && extra ? 84 : cx, H - ch - 26);
      for (let p = 1; p < 4; p++) pin(tags[p], W * (2 * p - 1) / 6, ch * .42 + (BE ? 21 : 13));
      if (info) info.style.top = (ch * .42 + 35 - trim) + 'px';
      if (TR) info.style.insetInline = (peek + 8) + 'px';  
      if (PL) { grid.style.top = (ch * .42 + 94) + 'px'; grid.style.bottom = (ch + 47) + 'px'; }
      if (box) placeBox();
    }
    if (BY) {
      for (let p=1;p<4;p++) pin(tags[p],W*(2*p-1)/6,ch*.42+17);
      pin(tags[0],cx,H-ch-72);
      contract.style.bottom=(ch+10)+'px';
      if (box) placeBox();
      return;
    }
    if (CH) {
      pin(tags[0],own(32),H-ch-25);
      for (let p=1;p<4;p++) pin(tags[p],W*(2*p-1)/6,ch*.42+17);
      contract.style.bottom=(ch+10)+'px';
      pin(call,cx,cy);
      if (box) placeBox();
      return;
    }
    if (JASS || EU) {
      pin(tags[0], own(CC ? 30 : HR ? 28 : SA ? 32 : BG ? 28 : EU ? 44 : 46), H - ch - (SA ? 34 : EU ? 31 : 26));
      for (let p = 1; p <= 3; p++) pin(tags[p], W * (2 * p - 1) / 6, ch * 0.42 + 17);
      contract.style.bottom = (ch + extra + (SA ? 20 : BG ? 14 : 12)) + 'px';
      if (HR) counter.style.top = (ch*.42+49)+'px';
      if (offers) for (let p = 1; p < 4; p++) pin(offers[p], W * (2 * p - 1) / 6, ch * 0.42 + 49);
      if (box) placeBox();
    }
    if (PIN) {
      for (let p = 1; p < 4; p++) pin(tags[p],W*(2*p-1)/6,ch*.42+20);
      if (box) placeBox();
      return;
    }
    if (G === 'hearts') {
      for (let p = 1; p < 4; p++) pin(tags[p], cx + (p - 2) * (W - 2 * peek) / 3, ch * .42 + 16);
      pin(tags[0], cx, H - ch * 1.22 - 23);
      pin(act, cx, cy + (extra ? 22 : 42));
    } else if (EU) pin(act, cx, cy + 40);
    else if (FAMILY) pin(act, cx, H - ch - 55); else pin(act, Math.min(W - 70, cx + Math.min(W * 0.34, cw * 3)), H - ch - 30);
  }
  function describe() {
    const us = S.g === 'hearts', d = S.handNo, k = Math.min(d, 7);
    let title = T.dealOf + ' ' + (d + 1), note = us ? T.american : T.dutch;
    if (S.g === 'kierki') {
      title = S.low ? T.lottery : title + ' z ' + S.o.deals + ' · ' + T.names[k];
      note = S.low ? (S.base ? T.base + ' ' + NAME[S.base % 13] : T.open) + ' · +800 / +500' : T.costs[k];
      if (S.trump >= 0) title += ' ' + SUIT[S.trump];
      if (!S.low && S.phase === 'play') note += ' · ' + T.trick + ' ' + (S.tricks + (S.collect ? 0 : 1));
      if (d === 6) note = T.all + '\n' + note;
    } else title += S.o.target ? ' · ' + T.target + ' ' + S.o.target : ' / 8';
    const whole = s => Soli.dotted(view.text(s));
    info.innerHTML = '<b>' + whole(title) + '</b><span>' + whole(note) + '</span>';
     
    tags[0].hidden = S.phase === 'pass' || !!S.low && !!say.textContent;
    if (!grid) return;
    grid.hidden = !S.low;
    if (!S.low) return;
    grid.innerHTML = SUIT.map((symbol, s) => {
      let col = '<b>' + view.text(symbol) + '</b>';
      for (let v = 13; v; v--) {
        const on = v >= S.low[s] && v <= S.high[s], base = v === S.base;
        col += '<span class="' + (on ? 'laid' : '') + (base ? ' base' : '') + '">' + (on || base ? NAME[v % 13] : '') + '</span>';
      }
      return '<div>' + col + '</div>';
    }).join('');
  }
   
  let waitSince = 0, waitTimer;
  let calling = false;  
  function showTurn() {
    clearTimeout(waitTimer);
    if (calling) return;
    const play = S?.phase === 'play';
    if (!S || S.phase === 'done' || S.collect || (play ? myTurn() : !S.turn)) {
      waitSince = 0;
      if (say.classList.contains('waiting')) tell('');
      return;
    }
    waitSince || (waitSince = performance.now());
    const delay = 950 - (performance.now() - waitSince);
    if (play && !say.classList.contains('waiting') && delay > 0) { waitTimer = setTimeout(showTurn, delay); return; }
    tell(T.turnOf.replace('{}', SEAT[S.turn]), false, true);
  }
   
   
  function stockScale({W,cx,cw,ch,peek}) {
    return Math.min(W<600 ? .68 : .86,(cx-peek-6-cw*.56)/(ch+cw*.6));
  }
  function around(set,put) {
    const { W, H, cw, ch, cx, g, peek, extra } = geo, small = !thirds || W >= 600, size = small ? peek/ch : 1, cb = cw*size, top = extra ? 13 : ch*.42;
    const place = (c,x,y,z,rot,tilt) => { if (put.has(c)) return; set(c,x,y,false,z,rot); Object.assign(put.get(c),{size:size < 1 ? size : 0, tilt}); };
    const tilts = [0,-2,1.5,-1,2.2,-1.6,.8,-2.2,1.2,-.6], heap = (p,x,y,dx,dy,whole) => S.won[p].forEach((c,i) => {
      const n = Math.floor(i/(S.o.double ? 8 : 4));
      place(c,x+n*dx,y+n*dy,20+i,p%2,tilts[n]);
      if (whole) put.get(c).size = 0;
    });
     
    const inset = (cw-cb)/2;
    const row = stockGame ? S.o.double ? 4 : 3 : extra ? 5 : 10, width = cw+Math.min(cw+g,(W-cw-(extra ? 6 : 8))/(row-1))*(row-1), right = cx+width/2+(extra ? 6 : 14), free = W-right-cw-3, rise = extra ? 27 : ch*.3;
    if (!thirds && !S.hand[0].length && S.phase==='done') {
       
       
      const half=Math.max(12,tags[0].offsetWidth/2);
      const x=Math.max(tags[0].offsetLeft,peek+8+half)+half+12;
      heap(0,x-inset,tags[0].offsetTop-ch/2,1.5,0);
    } else if (free >= 0) heap(0,right,H-ch-4+(extra || 0),Math.min(4,free/9),0,true); else heap(0,W-cw-13,H-ch-4-rise,1,0,true);
     
    const high = small ? ch*(size-1)/2+(thirds ? 0 : 3) : top-ch, step = small ? cb*.52 : Math.min(cb*.25,W*.056), hand = S.hand[2], span = hand.length && cb+step*(hand.length-1);
    hand.forEach((c,i) => place(c,cx-span/2+i*step-inset,high,100+i,0));
    heap(2,cx+span/2+(small ? 14 : 7)-inset,high,small ? 4 : 2,0);
     
    const rows = stockGame ? S.o.double ? 3 : 2 : 9, insetX = peek/2+(thirds ? 0 : 3);
    const space = Math.max(extra ? 40 : 12,free < 0 ? rise+12 : 12);
    for (const p of [1,3]) {
      const from = tags[p].offsetTop+tags[p].offsetHeight/2+(thirds ? 5 : 8);
      const to = H-ch-(!thirds ? space : p === 1 ? extra ? 40 : 12 : free < 0 ? rise+12 : 12);
      const move = small ? 3 : 1.5, gap = small ? 12 : 7;
      const each = Math.max(2,Math.min(cb*(small ? .52 : .42),(to-from-2*cb-gap-9*move)/rows));
      const edge = small ? insetX : peek-ch/2, x = (p === 1 ? edge : W-edge)-cw/2, lift = (cb-ch)/2;
      S.hand[p].forEach((c,i) => place(c,x,from+i*each+lift,100+i,1));
      heap(p,x,from+rows*each+cb+gap+lift,0,move);
    }
  }
   
  let lined = false;  
   
   
   
  const COUNTED = TR && !KING || HOME || EU || G === 'spades' || G === 'callbreak' || G === 'watten', TILT = [0, -2.2, 1.6, -.8, 2.4, -1.5, .9];
  const twoLines = () => RK && !board.classList.contains('short-table');  
  function heaps() {
    const { W, H, cw, ch, cx, cy, trim = 0, peek } = geo, narrow = W < 760, gap = narrow ? 7 : 14;
     
    const size = W < 600 ? 1 : Math.min(peek, ch * .42 - trim) / ch, cb = cw * size, part = size < 1 ? .52 : .42;  
    const cards = S.trick.length + [...S.hand, ...S.won].reduce((n, h) => n + h.length, 0), seats = S.hand.filter((h, p) => h.length || S.won[p]?.length || [...S.trick, ...S.last || []].some(([q]) => q === p)).length || 4;
    const full = Math.max(2, Math.ceil(cards / seats)), hand = PIN ? H - geo.hand - 5 : H - ch - 4;
    const long = (n, most) => cb + Math.min(cb * part, (most - cb) / Math.max(1, n - 1)) * Math.max(0, n - 1);
     
    const gapped = Math.min(cw + geo.g, (W - cw - 8) / Math.max(1, full - 1)), end = cx + (cw + gapped * (full - 1)) / 2 + gap, beside = !geo.extra && end + cw + 4 <= W;
    const mine = beside ? { x: end, y: hand } : { x: W - cw - 3, y: hand - ch * .42 };
     
    const aside = beside || DK && !S.won[0].length ? 0 : cw + 5;
    if (geo.aside !== aside) board.style.setProperty('--heap', (geo.aside = aside) + 'px');
     
     
    const rim = Math.max(0, ch * .42 - trim), low = hand - 6, foot = Math.max(beside ? 0 : ch * .42, DK ? 62 : narrow ? TP ? 90 : 36 : 0) + (twoLines() ? 18 : 0);
    const side = (p, above = 0) => {
      const top = Math.max(above, rim + (BE || TP || EU || DK && innerWidth < 390 ? 40 : 23)), flat = board.classList.contains('short-table'), right = low - foot - (EU || flat ? 21 : 0), most = p === 1 ? low : right;  
      const span = PT || MN ? Math.min(ch * 2.2, H - ch * 2.42 - 95) : AT || TP || DK || BY || CH || JASS || EU || PIN || CR || TR ? ch * 2.5 : H - ch * 2.6;
       
      const len = Math.max(cb, Math.min(span, right - top - gap - cb)), all = long(full, len), mid = AT || TP || DK || BY || CH || JASS || EU || PIN || CR || TR || PT || MN ? cy : H / 2 - ch * .8;
      return { at: Math.max(top, Math.min(mid - all / 2, (flat ? right : low - foot) - gap - cb - all)), len, most, top };
    };
     
    const strip = (p, n, above) => { const { at, len } = side(p, above), tall = long(n, len); return { y: at, step: n > 1 ? (tall - cb) / (n - 1) : 0 }; };
     
    const middle = p => p === 1 ? peek - ch * size / 2 : W - peek + ch * size / 2;
    const topHeap = () => Math.max(4, cx - (cb + Math.min(size < 1 ? cb * part : cw * .36, W * .56 / (full - 1)) * (full - 2)) / 2 - gap - cb);
    const lay = (w, p, put) => {
      if (!w.length) return;
      let x, y, dx = 0, dy = 0;
      const room = (space) => { const step = Math.min(narrow ? 4 : 7, space / Math.max(1, full - 1)); return COUNTED && step > 2.4 ? step : 0; };
       
      if (!p) { ({ x, y } = mine); dx = beside ? room(W - 4 - cw - x) : 0; }
      else if (p === 2) {
        const left = topHeap();
        x = left - (cw - cb) / 2; y = size < 1 ? ch * (size - 1) / 2 : ch * .42 - ch - trim; dx = -room(left - 4);
      }
      else {
        const { at, len, most } = side(p), tall = long(full - 1, len), edge = at + tall + gap;
        x = middle(p) - cw / 2; y = edge + (cb - ch) / 2;
        dy = room(most - edge - cb);
      }
      w.forEach((c, i) => {
        if (put.has(c)) return;
        const k = Math.floor(i / seats), d = Math.min(i, 24) * .22;
        put.set(c, { x: x + k * dx - (dx ? 0 : d), y: y + k * dy - (dy ? 0 : d), up: false, z: 20 + i, rot: p % 2, tilt: TILT[(k * 5 + p) % TILT.length], size: p && size < 1 ? size : 0 });
      });
    };
    return { side, strip, lay, middle, size, cb, mine, left: topHeap() + cb, room: p => long(full - 1, side(p).len) };
  }
   
   
  function turnOver(heap, at, put, sorted) {
    const { W, cw, ch, cx, trickScale: k = 1 } = geo, home = board.getBoundingClientRect(), covered = p => sorted((S.hand[p] || []).filter(c => put.has(c) && !put.get(c).up));
    const lay = (h, s, x, y, dx, dy, rot) => h.forEach((c,i) => put.set(c, { x:x+i*dx-cw/2, y:y+i*dy-ch/2, up:true, z:100+i, rot, scale:s }));
    const fan = (n, wide, room) => n > 1 ? Math.min(wide*.5, (room-wide)/(n-1)) : 0, middle = grid && !grid.hidden && grid.getBoundingClientRect();
    for (const p of [1,3]) {
      const h = covered(p); if (!h.length) continue;
      let free = (p === 1 ? at[1][0] : W-at[3][0]-cw) + cw*(1-k)/2;  
      if (middle) free = Math.min(free, p === 1 ? middle.left-home.left : home.right-middle.right);
      const s = Math.min(1, (free-10)/ch), wide = cw*s, { at:start, top } = heap.side(p), room = heap.room(p);
       
      const pair = AT && h.length === 2 && room < wide*1.5;
      const step = pair ? Math.max(0, Math.min(wide+6, room+start-top-wide)) : fan(h.length, wide, Math.max(wide, room));
      const rise = pair ? Math.max(0, wide+step-room) : 0;
      lay(h, s, p === 1 ? 3+ch*s/2 : W-3-ch*s/2, start-rise+wide/2, 0, step, 1);
    }
    const h = covered(2); if (!h.length) return;
     
    if (info) info.style.visibility = KING && !board.classList.contains('short-table') ? 'hidden' : '';
    let roof = at[2][1]+ch*(1-k)/2;
    for (const line of [info,contract,counter]) if (line?.offsetWidth && line.textContent.trim() && line.style.visibility !== 'hidden') {
      const top = line.getBoundingClientRect().top-home.top;
      if (top < geo.cy) roof = Math.min(roof, top);
    }
    const s = Math.max(.5, Math.min(1, (roof-7)/ch)), wide = cw*s, most = S.won[2]?.length ? 2*(cx-heap.left-6) : W*.6;
    const name = tags[2];
    let step = fan(h.length, wide, Math.max(wide, most)), all = wide+step*(h.length-1), left = cx-all/2;
    if (G === 'wiezen' && innerWidth < 390) {
       
      const start = Math.max(heap.left + 7, tags[1].offsetWidth + 16), end = W - name.offsetWidth - 16;
      step = fan(h.length, wide, Math.max(wide, end - start));
      all = wide + step * (h.length - 1);
      left = Math.max(start, Math.min(cx - all/2, end - all));
    } else if (RENT && !S.lanes && W < 760) {
       
       
      ro.render(S,geo);
      const start = tags[1].getBoundingClientRect().right-home.left+7;
      const end = tags[3].getBoundingClientRect().left-home.left-7;
      left = Math.max(start, Math.min(left, end-all-9-name.offsetWidth));
    } else if (W < 760) {
       
      const side = (tag,edge) => { const r = tag.getBoundingClientRect(); return r.width && r.bottom-home.top > 3 && r.top-home.top < 3+ch*s ? r[edge]-home.left : null; };
      const a = side(tags[1],'right'), b = side(tags[3],'left');
      const start = a === null || a > cx ? 3 : a+7, end = b === null || b < cx ? W-3 : b-7;
      if (h.length > 1 && all > end-start) { step = Math.max(12, (end-start-wide)/(h.length-1)); all = wide+step*(h.length-1); }
      left = Math.max(start, Math.min(left, end-all));
    }
    lay(h, s, left+wide/2, 3+ch*s/2, step, 0, 0);
    across = [name.style.left, name.style.top];
    name.style.left = left+all+9+name.offsetWidth/2+'px'; name.style.top = 3+ch*s*(G === 'wiezen' && innerWidth < 390 ? .25 : .5)+'px';
  }
   
  const ownPlace = () => {
    if (game28) return {top:geo.H+9,bottom:geo.H+9};
    if (stockGame || tute) return null;
    const held = S.out !== 0 && S.hand[0].length, right = held ? geo.W-geo.first+10 : S.won[0]?.some(c => !S.last.some(([,x]) => x === c)) ? geo.W-geo.heap.mine.x+10 : 0;
    return held && !(Soli.sideways() && geo.first > 290) ? null : { top:geo.H-(PIN ? geo.hand+5 : geo.ch+4), bottom:board.clientHeight, left:0, right };
  };
  function render() {
    if (danish) return whistRender();
    if (across) { [tags[2].style.left, tags[2].style.top] = across; across = null; if (info) info.style.visibility = ''; }
    if (tute) board.classList.toggle('tuteWon',!!S?.tute);
    if (busy) board.querySelectorAll('.hint').forEach(e => e.classList.remove('hint'));
    if (!!geo.extra !== !!twoRows() || !!shortPlay() !== board.classList.contains('short-play')) layout();
    if (CR && S) players.resize(S.o.players, S.o.players === 4);
    if (TR && S) {
      players.resize(S.buried?3:4, !!S.teams);
      SEAT.splice(0,4,...players.names);
      if (S.buried) SEAT.splice(2,0,'');
    }
    const { W, H, cw, ch, cx, cy, g } = geo, put = new Map(), set = (c, x, y, up, z, rot = 0, tilt = 0) => put.set(c, { x, y, up, z, rot, tilt });
     
    const own = view.national(), seen = new Set();
     
    const lying = !S ? [] : S.trick.length ? S.trick : S.collect || S.phase === 'done' && !(AT && S.result.why === 'go') && (TP ? S.decided : S.last) || [];
     
    const faces = (cards, w = cw, h = ch, lifted = 0) => { if (!own) Soli.faces(cards.filter(c => put.get(c)?.up).map(c => { seen.add(c); return [els[c], put.get(c).x, put.get(c).y + (picks.includes(c) ? lifted : 0)]; }), w, h); };
    if (S) {
      if (FAMILY) describe();
       
      const order = (c) => game28 ? su(c)*10-R.rank(c) : TN ? su(c)*20-Table.pw(c) : TP ? su(c)*20+R.power(c) : paired ? c : MN ? su(c)*20-R.rank(c) : DK ? (4-R.color(S,c))*30-R.rank(c,S.trump) : BY ? (R.suit(S,c)===4 ? 0 : [2,0,1,3].indexOf(su(c))+1)*30-R.rank(S,c) : CH ? su(c)*20-R.rank(c,S.trump) : CR ? su(c)*20+R.value(c) : PT ? c === S.up ? -1 : su(c)*10+9-R.rank(c) : PIN ? pinOrder(c) : EU && S.trump >= 0 ? R.suit(S.trump,c) * 20 + R.rank(S.trump,c) : su(c) * 20 + (rk(c) === 0 ? 13 : rk(c)), mine = [...(AT ? R.visible(S,0) : S.hand[0])].sort((a, b) => SA ? su(b)*20 + R.strength(S,b) - su(a)*20 - R.strength(S,a) : order(a) - order(b));
      const gap = PT && mine[0] === S.up && mine.length > 1 ? cw+g : 0, steps = mine.length-1-Number(!!gap);
      const sp = Math.min(cw + g, (W - cw - 8 - gap) / Math.max(1,steps)), x0 = Math.max(4, cx - (cw + gap + sp * steps) / 2);
      geo.first = x0;
      if (own && !geo.extra && (TN || BE || phone.matches || DK || G === 'hearts' || TR || PT || MN)) mine.forEach((c, i) => els[c].classList.toggle('overlap', sp < cw && i < mine.length - 1 && (!gap || i > 0)));
      const blind = TP ? S.fold[0] && S.phase !== 'done' : RENT ? S.hidden && !S.chooser : AT ? S.wat && ['schlag','trump'].includes(S.phase) && S.fore!==0 && S.dealer!==0 : MN && G === 'manillen' && S.dealer === 2 && S.taker < 0 || EU && S.up === 52 && S.phase === 'trump' && !S.dealer;
      if (PIN) {
        const low = board.classList.contains('short-play'), rows = mine.length > 6 && W < 760 && !low ? 2 : 1, n = Math.ceil(mine.length/rows);  
        const width = low ? cw : Math.min(cw, (W-10)/Math.max(n,1)-5, rows === 2 ? W > 560 ? 76 : S.phase === 'meld' ? 43 : 52 : 96), height = width*pack.ratio;
        const space = rows*height + (rows-1)*7;
        board.style.setProperty('--pinWidth',width+'px'); geo.hand = space;
        mine.forEach((c,i) => {
          const row = Math.floor(i/n), len = row ? mine.length-n : n, step = width + (rows === 2 ? 5 : g);
          set(c,cx-width/2+(i%n-(len-1)/2)*Math.min(step,(W-width-10)/Math.max(1,len-1)),
            H-space-5+row*(height+7)-(picks.includes(c) ? 4 : 0),true,300+i);
        });
        Soli.cardPrint(board, Math.min(cw, width)); faces(mine, width, height, 4);
      } else if (geo.extra) {
        const per = Math.ceil(mine.length / 2);
        mine.forEach((c,i) => {
          const row = Math.floor(i / per), n = row ? mine.length - per : per;
          const step = Math.min(cw + g, (W - cw - 6) / Math.max(1,n - 1));
          if (own) els[c].classList.toggle('overlap', step < cw && i % per < n - 1);
          set(c, cx - cw/2 + (i % per - (n-1)/2) * step,
            H - ch - 4 + row * geo.extra - (picks.includes(c) ? 5 : 0), true, 300+i);
        });
      } else if (S.out !== 0) mine.forEach((c, i) => set(c, x0 + (gap && i ? gap+(i-1)*sp : i*sp), H - ch - 4 - (picks.includes(c) ? ch * 0.22 : 0), !blind, 300 + i));
      if (!PIN) faces(mine, cw, ch, geo.extra ? 5 : ch * .22);
       
       
       
      const heap = geo.heap = heaps(), side = (p, h, above) => {
        const { y, step } = heap.strip(p, h.length, above), x = heap.middle(p) - cw / 2;
        h.forEach((c, i) => set(c, x, y + i * step + (heap.cb - ch) / 2, false, 100 + i, 1)); };
      if (PT || MN) {
        const open = S.hand[S.dealer].includes(S.up);
        tags[0].style.left = (tags[0].home = open && !S.dealer ? x0+cw/2 : geo.own)+'px';
        for (let p=1; p<4; p++) {
          const show = open && S.dealer === p, h = S.hand[p].filter(c => c !== S.up);
          if (p === 2) {
            const step = Math.min(cw*.36,W*.4/10), span = cw+step*(h.length-1);
            const trumpX = cx + Math.max(44,cw*.68);
            const left = show ? trumpX-span-8 : cx-span/2;
            h.forEach((c,i) => set(c,left+i*step,-ch*.58-(geo.trim||0),false,100+i));
            geo.trumpRight = show ? trumpX + cw : 0;
            if (show) set(S.up,trumpX,4,true,200);
          } else {
            side(p, h, show ? ch*1.42+46 : 0);
            if (show) set(S.up,p === 1 ? 12 : W-cw-12,ch*.42+38,true,200);
          }
        }
        if (MN) {
          const times = S.result?.times || R.factor(S);
          const name = S.taker < 0 ? '' : S.trump === 4 ? T.noTrump : T.trump+' '+SUIT[S.trump];
          contract.innerHTML = view.text(name+(name && times > 1 ? ' ×'+times : ''));
          contract.title = S.taker < 0 ? '' : SEAT[S.taker]+' · '+(pack.suits[S.trump] || T.noTrump);
        } else {
          contract.textContent = T.trump+' '+SUIT[S.trump];
          contract.title = pack.suits[S.trump];
        }
        board.style.setProperty('--step',sp+'px');
      } else if (paired) {
        around(set,put);
        if (S.deck?.length) {
           
          const narrow = W < 600, left = geo.peek+9, size = stockScale(geo);
          const y = narrow ? geo.peek+40+ch*size/2 : cy, x = left+ch*size/2;
          S.deck.forEach((c,i) => {
            set(c,x-cw/2+(i ? .52*ch*size : 0),y-ch/2-i*.09,!i,50+i,i ? 0 : 1);
            put.get(c).size=size;
          });
        }
      }
      else if (!(PIN && S.phase === 'meld')) {
        if (S.out !== 1) side(1, S.hand[1]);
        if (S.out !== 3) side(3, S.hand[3]);
        const tsp = Math.min(cw * 0.36, (W * 0.56) / Math.max(1, S.hand[2].length)); if (S.out !== 2) S.hand[2].forEach((c, i) => set(c, cx - (cw + tsp * (S.hand[2].length - 1)) / 2 + i * tsp, ch * 0.42 - ch - (geo.trim || 0), false, 100 + i));
      }
      if (CR && S.o.players === 2 && S.phase === 'play')
        S.stock.forEach((c,i) => set(c,W*.16-cw/2+i,(board.classList.contains('short-play') ? Math.min(cy-ch/2,H-2*ch-59) : cy-ch/2)-i,false,200-i));
      if (EU && S.phase === 'trump' && S.passes < 4)
        set(S.up, cx - cw / 2, S.up === 52 ? ch * .42 + 36 : board.classList.contains('short-table') ? ch * .52 + 31 : cy - ch - 3, true, 400);
      if (SA && S.phase === 'trump' && S.stage !== 'raise') set(S.up, cx - cw / 2, ch * .42 + 75 - geo.trim, true, 400);
      if (HR && S.phase === 'trump' && mine.length) {
        const i = ((S.dealer+3)%4)*2;
        for (let j=0; j<2; j++) set(S.stock[i+j],cx+cw*(j-1)+g*(j-.5),H-2*ch-13,false,200+j);
      }
      if (FR && S.phase === 'trump') set(S.up, (Soli.sideways()?W*.30:cx) - cw / 2, ch * 0.42 + (Soli.sideways()?46:64), true, 400);
       
      const at = [[cx - cw / 2, cy + ch * 0.08], [cx - cw * 1.55, cy - ch * 0.5], [cx - cw / 2, cy - ch * 1.08], [cx + cw * 0.55, cy - ch * 0.5]];
      if (G === 'spades' || G === 'callbreak') {
         
        const shift = Math.max(0, ch * .42 + 35 - at[2][1]);
        for (const pos of at) pos[1] += shift;
      }
      if (CH) { at[0][1]-=ch*.06; at[2][1]+=ch*.06; }
      if (TP) toepTrick(at);
      if (TR && S.dummy > 0) {
        const h = S.hand[S.dummy].slice().sort((a,b) => order(a)-order(b)), step = Math.min(cw+g,(W-cw-8)/Math.max(1,h.length-1));
        h.forEach((c,i) => {
          if (own) els[c].classList.toggle('overlap',step<cw && i<h.length-1);
          set(c,cx-cw/2+(i-(h.length-1)/2)*step,ch*.42+64,true,300+i);
        });
        faces(h);
        for (const a of at) a[1] += (H+ch*.42-6)/2-cy;
      }
       
      if (board.classList.contains('short-play')) {
         
         
        const top = ch*.42+32, bottom = H-ch-10;
        at.forEach((pos,p) => {
          pos[0] = cx + [0,-2.08,-1.03,1.05][p]*cw;
          pos[1] = p===2 ? top : !p ? bottom-ch : (top+bottom-ch)/2;
        });
      }
      if (BE && board.classList.contains('short-table')) {
         
        const top = ch*.42+36, bottom = H-ch*2-10;
        at[2][1] = top; at[0][1] = bottom; at[1][1] = at[3][1] = (top+bottom)/2;
      }
      if (game28) game28.trick(at);
      else if (DK && phone.matches && dkTrick(at)) geo.low = 0;
      else if ((phone.matches && !TN && !TP && !BE && !AT && !PT && !EU) || (SA || EU) && !Soli.sideways()) {
         
         
        if (DK) dkHead();
        const top = stockGame || tute ? geo.peek+40 : DK ? Math.max(innerHeight <= 640 ? 78 : 94, dkPanel.offsetTop+dkPanel.offsetHeight+5) : SA || EU ? ch*.42 + 70 - geo.trim : MN ? Math.max(48, parseFloat(tags[2].style.top) + 14) : 48 + (BY ? 42 : FAMILY ? 46 : TR && S.dummy > 0 ? ch+52 : TR || CC ? 31 : CR ? 53 : 0) + (RO ? 3 : 0);
        const mid = tags[0].homeY != null && Math.abs(parseFloat(tags[0].style.left)-cx) < cw;  
        const bottom = Math.min(mid ? tags[0].homeY-10 : H, SA ? H-ch-96 : EU ? H-ch-50 : PIN ? H-geo.hand-100 : H-ch-(DK ? 60 : BY || JASS || CH || HOME ? 81 : CR ? 64 : paired ? 34 : geo.extra ? 43 : 75));
        const scale = Math.max(.5,Math.min(1,(bottom-top)/(ch*2.16)));
         
        if (SA) geo.meldTop = (top+bottom+ch*scale)/2 + 5;
        at.forEach(pos => { pos[1] = (top+bottom)/2 + (pos[1]+ch/2-cy)*scale - ch/2; });
        if (DK && bottom-top < ch*scale*2.16) {
           
          at[2][0] -= cw*scale*.56;
          at[0][0] += cw*scale*.56;
          at[2][1] = top - ch*(1-scale)/2;
          at[0][1] = bottom - ch*(1+scale)/2;
          if (bottom-top < ch*scale) for (const pos of at) pos[1] = Math.max(pos[1], top+3-ch*(1-scale)/2);  
        }
        geo.trickScale = scale;
         
        const row = Math.min(1, (bottom-top)/(ch*1.16), (W-geo.peek*2-16)/(cw*4.24));
        if (scale < .72 && row > scale*1.25 && !(TR && S.dummy > 0)) {
          const room = bottom-top-ch*row;
          at.forEach((pos,p) => { pos[0] = cx + [.02,-2.12,-1.05,1.09][p]*cw*row - cw*(1-row)/2; pos[1] = top + room*[1,.5,0,.5][p] - ch*(1-row)/2; });
          geo.trickScale = row;
        }
      } else {
        geo.trickScale = 1;
         
        const name = tags[0], hand = H-ch, low = at[0][1]+ch;
        const between = name.homeY != null && Math.abs(parseFloat(name.style.left)-cx) < (cw+name.offsetWidth)/2;
        if (DK) {
          dkHead();
          const over = dkPanel.offsetLeft < cx && dkPanel.offsetLeft+dkPanel.offsetWidth > cx;  
          const down = over ? Math.max(0, dkPanel.offsetTop+dkPanel.offsetHeight+4-at[2][1]) : 0;
          for (const pos of at) pos[1] += down;
          geo.low = at[0][1]+ch; geo.side = at[3][1]+ch;
        }
        if (PIN) pinLine();
         
        let line = Infinity;
        if (contract?.offsetWidth && !Soli.sideways()) {
          const r = contract.getBoundingClientRect(), b = board.getBoundingClientRect();
          if (r.top-b.top > cy && Math.abs((r.left+r.right)/2-b.left-cx) < (cw+r.width)/2) line = r.top-b.top;
        }
         
        const foot = line - (between && name.homeY < line ? 20 : 0);
        const up = Math.max(0, between ? low+20-hand : 0, low-foot);
         
        at[0][1] -= up; at[1][1] -= up/2; at[3][1] -= up/2; at[2][1] -= Math.max(0, up-ch*.16+3);
        if (!up && tags[2].homeY && !Soli.sideways()) at[2][1] = Math.max(at[2][1], tags[2].homeY+(stockGame || tute ? 20 : 10));
        if (between) name.style.top = (geo.nameY = Math.max(name.homeY, low-up+10))+'px';
         
         
      }
      if (HR && level === 1 && S.o.count && S.phase === 'play') {  
        const top = at[2][1] + ch*(1-geo.trickScale)/2, down = Math.max(0, tags[2].homeY+32-top);
        at[2][1] += down; counter.style.top = Math.min(ch*.42+49, top+down-13)+'px';
      }
      if (G === 'whistro' && !Soli.sideways()) at[2][1] += Math.max(0, tags[2].homeY+48-at[2][1]-ch*(1-geo.trickScale)/2);  
       
      const edges = p => [at[p][0]+cw*(1+geo.trickScale)/2, at[p][1]+ch*(1-geo.trickScale)/2, at[p][1]+ch*(1+geo.trickScale)/2];
      if (stockGame && W<600) {
         
        const lower = geo.peek+40+ch*stockScale(geo)+6;
        const down = Math.max(0,lower-edges(1)[1]);
        at[1][1]+=down; at[3][1]+=down;
      }
      if (treseta && tags[2].homeY!=null) at[2][1] += Math.max(0,tags[2].homeY+20-edges(2)[1]);
      geo.partner = edges(2); geo.mine = edges(0); geo.at = at;
      if (BE) {
         
         
        const open=[1,2,3].filter(p=>R.exposed(S,p)), under=twoLines() ? 12 : 0;
        const extra=open.length?Math.max(0,ch*.42+36+under+open.length*(ch+4)-at[2][1]):0;
        board.style.height=H+extra+'px';
        tags[0].style.top=H+extra-ch-26+'px';
        heap.mine.y+=extra;  
        for(const c of mine) put.get(c).y+=extra;
        for(const pos of at) pos[1]+=extra;
        open.forEach((p,row)=>{
          const h=S.hand[p].slice().sort((a,b)=>order(a)-order(b)), step=Math.min(cw+g,(W-cw-8)/Math.max(1,h.length-1));
          h.forEach((c,i)=>{
            if (own) els[c].classList.toggle('overlap',step<cw && i<h.length-1);
            set(c,cx-cw/2+(i-(h.length-1)/2)*step,ch*.42+35+under+row*(ch+4),true,260+i);
          });
          faces(h);
        });
        board.style.setProperty('--open-space',extra+'px');
      }
      if (S.buried) S.kitty.forEach((c,i)=>set(c,cx-cw*.95+i*cw*.3,-ch*.62,false,100+i));
      if(RO && !S.lanes && !phone.matches) {
        const top=ch*.42+63, bottom=H-ch-53;
        const scale=Math.min(1,(bottom-top)/(ch*2.18));
        at.forEach(pos=>pos[1]=(top+bottom)/2+(pos[1]+ch/2-cy)*scale-ch/2);
        geo.trickScale=scale;
      }
      if (double && S.o.double) {
         
        const margin=geo.peek+12, stock=S.deck.length ? (1.02*ch+cw/2)*stockScale(geo)+6 : 0;
        const top=geo.peek+40, bottom=H-ch-42, room=W-2*margin-stock;
        const size=Math.min(.82,room/(cw*4.38),(bottom-top)/(ch*2.08));
        const dx=cw*size*1.1, dy=ch*size*1.07, x=cx+stock/2, y=(top+bottom)/2;
        geo.trickScale=size;
        lying.forEach(([p,c],i)=>{
          const second=i<4 ? -.5 : .5;
          set(c,x-cw/2+dx*[second,-1.5,second,1.5][p],y-ch/2+dy*[.5,second,-.5,second][p],true,400+i);
        });
      } else lying.forEach(([p, c], i) => set(c, at[p][0], at[p][1], !(RK && S.covered && !i), 400 + i));
      if(RENT && S.lanes) ro.layout(S,geo,put);
      if (TP) toepCards(put,set);
      if (heap.size < 1 && !paired) for (const p of [1,2,3]) {
        const h = (S.buried && p === 2 ? S.kitty : S.hand[p]).filter(c => put.has(c) && !put.get(c).up), all = h.map(c => put.get(c)); if (!h.length) continue;
        if (p === 2) {
          const mid = (all[0].x+all.at(-1).x)/2, step = Math.min(cw*heap.size*.52, h.length > 1 ? all[1].x-all[0].x : cw);
          all.forEach((v,i) => { v.x = mid+(i-(h.length-1)/2)*step; v.y = ch*(heap.size-1)/2; });
        }
        for (const v of all) v.size = heap.size;
      }
      if (!S.low && !paired) S.won.forEach((w, p) => heap.lay(w, p, put));
      if (game28 && S.phase==='done' && !S.collect) game28.openPiles(put);
      if (treseta && S.phase==='done' && !S.collect) {
         
        S.won.forEach((pile,p)=>{
          const cards=pile.filter(c=>!S.last.some(([,id])=>id===c));
          const side=p%2, roof=tags[2].homeY ?? 56, low=tags[0].homeY ?? H-54;
          const right=!p && W>=900;
          const size=Math.min(.68,(p===2 ? roof-19 : W<600 ? 38 : p || right ? 68 : 30)/ch);
          const span=side ? low-roof-42-ch*size : W*(right ? .26 : .65)-cw*size;
          const step=Math.min((side ? ch*.23 : cw*.55)*size,span/Math.max(1,cards.length-1));
          cards.forEach((c,i)=>{
            const shift=(i-(cards.length-1)/2)*step;
            const x=side ? (p===1 ? 7+cw*size/2 : W-7-cw*size/2) : (right ? W*.82 : cx)+shift;
            const y=side ? (low+roof)/2+shift : p===2 ? roof-17-ch*size/2 : low+13+ch*size/2;
            set(c,x-cw/2,y-ch/2,true,100+i);
            put.get(c).size=size;
          });
        });
      }
      if (S.phase === 'done') turnOver(heap, at, put, h => h.slice().sort((a,b) => order(a)-order(b)));
    }
    for (const c of put.keys()) if (!seen.has(c)) faces([c]);
    const winner = !S || !S.collect && S.phase !== 'done' || TP && !S.collect && S.reason !== 'last' || lying.length !== S.last?.length ? -1 : TP ? R.winner({...S,trick:lying}) : S.lead;  
    const legal = new Set(S && S.phase === 'play' && myTurn() && !busy ? R.legal(S, S.turn) : []), news = arrived(S ? AT ? R.visible(S,0) : S.hand[0] : []);
    const ahead = MN && S?.trick.length ? R.winner(S) : -1;
    for (let c = 0; c < els.length; c++) {
      const v = put.get(c), e = els[c];
      if (play && v && !v.up) {
        const old=last.get(c);
        if (old && !old.up && old.x===v.x && old.y===v.y && old.z===v.z && old.rot===v.rot && old.tilt===v.tilt && old.size===v.size) continue;
      }
      if (!v) {
        e.style.visibility = 'hidden';
        if (game28 || AT || BE || exact || RO || TN || TP) {
          e.classList.remove('mine','no','up','closing','hint','winningCard');
          e.removeAttribute('tabindex');
          e.removeAttribute('aria-label');
          e.setAttribute('aria-hidden','true');
        }
        continue;
      }
      e.style.visibility = '';
      e.style.transform = `translate(${v.x}px,${v.y}px)${v.rot || v.tilt ? ` rotate(${(v.rot ? 90 : 0) + (v.tilt || 0)}deg)` : ''}${v.size ? ` scale(${v.size})` : ''}`; e.style.zIndex = v.z; e.classList.toggle('small', !!v.size); e.classList.toggle('up', v.up); e.classList.toggle('drawn', v.up && news.has(c));
      if (play && (!BAT || !S.teams) && v.up && S.phase==='play' && last.get(c)?.mine && S.hand[0].includes(c)) {
        v.mine=true;
        const blocked=!busy && myTurn() && !legal.has(c);
        e.classList.toggle('no',blocked);
        if (e.getAttribute('aria-disabled')!==String(blocked)) e.setAttribute('aria-disabled',blocked);
        continue;
      }
      if(v.scale) e.style.transform+=' scale('+v.scale+')';
      else if (geo.trickScale < 1 && v.z >= 400 && (S.phase === 'play' || S.phase === 'done')) e.style.transform += ' scale('+geo.trickScale+')';
      if (e.getAttribute('aria-hidden')!==String(!v.up)) e.setAttribute('aria-hidden',String(!v.up));
      e.classList.toggle('winningCard',!!(S?.phase === 'done' && lying.some(([p,id])=>p===0 && id===c)));
       
      e.classList.toggle('closing',winner >= 0 && lying.some(([p,id])=>p === winner && id === c));
      if (MN) e.classList.toggle('ahead', ahead >= 0 && S.trick.some(([p,id])=>p === ahead && id === c));
      if (PT) e.classList.toggle('turned',c === S.up && S.hand[S.dealer].includes(c));
      if (own && (RO || TN || BE || TR) && v.z >= 400) e.classList.remove('overlap');
      if (v.up) { if (e.getAttribute('aria-label')!==label(c)) e.setAttribute('aria-label', label(c)); }
      else e.removeAttribute('aria-label');
      const mine = !!S && S.hand[TR && S.turn === S.dummy && !S.taker ? S.turn : 0].includes(c) && v.up; e.classList.toggle('mine', mine);
      if (play) v.mine=mine && S.phase==='play';
      e.classList.toggle('no', mine && S.phase === 'play' && myTurn() && !busy && !legal.has(c)); e.classList.toggle('sel', picks.includes(c));
      if (EU) {
        if (S.phase === 'trump' && S.up === c && c !== 52) e.style.transform += ' scale(1.2)';
        if (mine && S.hand[0].length === 6 && geo.W < 6 * (cw + 4)) e.style.transform += ' scale(' + (geo.W - cw - 8) / (5 * cw + 20) + ')';
        const left = S.trump >= 0 && c === (S.trump ^ 2) * 13 + 10;
        if (v.up && left) e.setAttribute('aria-label', label(c) + ', ' + T.bower + ', ' + pack.suits[S.trump]);
      }
      if (FAMILY) {
        const cost = v.up && R.cost(S, c);
        e.classList.toggle('penalty', !!cost);
        if (cost) e.setAttribute('aria-label', label(c) + ', ' + T.points + ' ' + cost);
      }
      if (CR) {
        const bonus = mine && legal.has(c) && R.call(S,0,c);
        e.dataset.call = bonus ? '+'+bonus : '';
        if (bonus) e.setAttribute('aria-label',label(c)+', '+T.call+' '+bonus);
      }
      if (DK || PIN) e.setAttribute('aria-label',v.up ? label(c) : '');
       
      if (mine && (S.phase==='pass' || S.phase==='bury' || PIN && S.phase==='exchange')) e.setAttribute('aria-pressed',picks.includes(c));
      else if (!e.classList.contains('waitingCard')) e.removeAttribute('aria-pressed');
      if (mine && v.up) {
        if (e.tabIndex!==0) e.tabIndex = 0;
        if (e.getAttribute('role')!=='button') e.setAttribute('role','button');
        e.setAttribute('aria-disabled',busy && S.phase!=='play' || game28 && !['play','name'].includes(S.phase) || e.classList.contains('no') || (TN || BE) && !['play','discard'].includes(S.phase));
      } else {
        e.removeAttribute('tabindex');
        e.removeAttribute('aria-disabled');
        e.setAttribute('role','img');
      }
    }
     
    tags.forEach((t, p) => { if (!SEAT[p]) { t.textContent = ''; return; } t.textContent = S && S.bids?.[p] >= 0 ? `${SEAT[p]} · ${S.taken[p]}/${S.bids[p] === 0 && G === 'spades' ? T.nil : S.bids[p]}` : S && FAMILY && S.pts ? seat(p,S.low ? S.hand[p].length : S.pts[p]) : S?.g === 'hearts' ? seat(p,S.won[p].filter((c) => su(c) === 1).length + (S.won[p].includes(11) ? 13 : 0) - (S.o.omnibus && S.won[p].includes(49) ? 10 : 0)) : SEAT[p]; t.classList.toggle('on', !!S && S.turn === p && S.phase !== 'done'); });
    act.hidden = !(S && S.phase === 'pass' && !busy); if (!act.hidden) { act.textContent = T.passBtn.replace('{}', T[['', 'toLeft', 'across', 'toRight'][S.passDir]]); act.disabled = picks.length !== 3; }
    if (brisca && S && !busy && !S.turn && R.offer(S,0)>=0) {
      act.hidden=false; act.disabled=false; act.textContent=T.change;
      act.style.left=(W<600 ? W-geo.peek-12-act.offsetWidth/2 : W*.8)+'px';
      act.style.top=(W<600 ? geo.peek+62 : cy-54)+'px';
    }
    board.dataset.turn = S && !busy && (((S.phase === 'play' || S.phase === 'discard' || S.phase === 'bury') && myTurn()) || S.phase === 'pass' || ((S.phase === 'bid' || TN && S.phase === 'name' || BE && ['switch','trump','ask'].includes(S.phase)) && S.turn === 0)) ? 'me' : '';
    if (JASS) {
      if (CC && S) ccInfo();
      else if (HR && S) {
        contract.innerHTML = S.trump < 0 ? '' : view.text(T.trump+' · '+view.suit(S.trump)+' '+SUIT[S.trump]+' · '+SEAT[S.taker]);
        counter.textContent = level <= 1 && S.o.count && S.phase === 'play' ? T.played+' '+(4*S.tricks+S.trick.length)+'/32' : '';
      } else if (SA && S) saInfo();
      else if (BG) {
        contract.innerHTML = view.text(S?.taker >= 0 ? bgContract() : '');
        for (let p = 1; p < 4; p++) {
          const bid = S && !S.tricks && !S.trick.length && S.auction.findLast(([q]) => p === q);
          offers[p].innerHTML = view.text(bid ? bidName(bid[1]) : '');
        }
      }
      if (FR || HR || NL) for (let p = 1; p < 4; p++) offers[p].innerHTML = view.text(S ? spoken(p) : '');
      if (FR || NL) contract.innerHTML = view.text(S?.taker >= 0 && (FR || S.phase !== 'done' || S.collect) ? T.trump + ' ' + SUIT[S.trump] + ' · ' + SEAT[S.taker] : '');
      contract.title = CC || SA ? contract.textContent : S?.taker >= 0 ? BG && (!pack.signs || S.trump >= 4) ? T.bids[S.trump] : pack.suits[S.trump] : '';
    }
    if (CH && S) contract.innerHTML=S.trump<0 ? '' : view.text(chName(S.trump)+chTimes(S.trump)+' · '+SEAT[S.taker]);
    if (RO && S) ro.render(S,geo);
    else if (TN && S) tn.render(S);
    else if (BE && S) wies.render(S,busy);
    else if (TP && S) toepInfo();
    else if (HOME && S) {
      const shown = OH || (!S.tricks && S.turn !== S.dealer);
      contract.textContent = S.trump < 0 ? T.noTrump : T.trump + ' ' + (shown ? NAME[rk(S.up)] : '') + SUIT[S.trump];
      if (WH) tags.forEach((e,p)=>{ e.textContent=seat(p,S.taken[p]); });
    }
    if (AT && S) alpineInfo();
    if (BY && S) byInfo();
    if (TR && S) trInfo();
    if (FR && S?.phase==='play') {
      tags.forEach((tag,p)=>{
        const points=S.won[p].reduce((n,c)=>n+Table.points(S,c),0);
        tag.textContent=seat(p,points);
      });
    }
    if (game28 && S) game28.renderBid();
    if (CR && S) crInfo();
    if (EU && S) eInfo();
    if (PIN && S) pinInfo();
    if (DK && S) dkInfo();
    if (TR || FR || BG || CH || PT || SA || exact) showTurn();
    Computer.review(S?.last?.length && S.phase==='play' ? ()=>{
      const {winner,trick}=S.review?.at(-1) || {winner:S.lead,trick:S.last};
      return (game28 ? game28.review(S.tricks-1) : '') + CardReview.last(trick,winner,CR ? [0,1,2,3].map(crSeat) : SEAT,c=>CardReview.mini(col(c),su(c),label(c),NAME[rk(c)],SUIT[su(c)]));
    } : null);
     
    if (S && HAND && !S.low) tags[0].textContent = tags[0].textContent.replace(' · ',' · '+T.thisHand+' ');
    stats(); last = put; mark(); light();
    if (!RO && !TN || geo?.W >= 760) seatNames();
     
    if (contract && !!contract.offsetWidth !== lined) { lined = !lined; if (S && (S.trick?.length || S.collect || S.phase === 'done')) return render(); }
    if (S?.phase === 'done') HandEnd.place(ownPlace());
  }
  const light = () => S && CardReview.light(tags, (TEAMS || S.teams || CR && S.o.players === 4) && (p => p%2),
    S.hand.map((h,p) => [...h, ...S.won[p] || []]), els, S.trick.length ? S.trick : S.collect || S.phase === 'done' && S.last || []);
   
  function seatNames() {
    const { W, peek } = geo, mine = tags[0], half = mine.offsetWidth / 2;
     
     
    const short = board.classList.contains('short-table');
    const sides = paired || !short ? [1,3].map(p => [p,tags[p].offsetWidth / 2]) : [];
     
    if (W < 480 && half) mine.style.left = Math.max(mine.home ?? parseFloat(mine.style.left), Math.min(peek + 8 + half, W / 2)) + 'px';  
     
    if (treseta) {
      const fit = (tag,width) => {
        Object.assign(tag.style,{maxWidth:width+'px',whiteSpace:'nowrap',fontSize:''});
        if (tag.scrollWidth>width) Object.assign(tag.style,{whiteSpace:'normal',fontSize:'12px',textAlign:'center'});
      };
      fit(tags[2],W*.4);
      const side = (W-tags[2].offsetWidth)/2-18;
      for (const p of [1,3]) fit(tags[p],side);
      for (const p of [1,3]) { const at = (W < 600 ? 8 : 0) + tags[p].offsetWidth / 2; tags[p].style.left = (p === 1 ? at : W - at) + 'px'; }
      return;
    } else if (paired) {
       
      if (stockGame && innerWidth < 390 && innerHeight < 580 && half) mine.style.left = 8 + half + 'px';
      for (const [p,width] of sides) { const at = (W < 600 || !thirds ? 8 : 0) + width; tags[p].style.left = (p === 1 ? at : W - at) + 'px'; }
      return;
    }
     
    if (BE && mine.homeY) mine.style.top = mine.homeY - (mine.children.length && !short ? 6 : 0) + 'px';
     
    if (W >= 760 && G === 'hearts' && mine.homeY) mine.style.top = (geo.nameY ?? mine.homeY) - (picks.length ? geo.ch * .22 : 0) + 'px';
    if (short) return;
     
    for (const [p,half] of sides) {
      const e = tags[p];
      if (e.home && half) {
         
        const inset = (DK && innerWidth < 390 ? 0 : peek) + 8 + half;
        let x = Math.max(inset, Math.min(W - inset, e.home));
         
        if (p === 3 && PT && geo.trumpRight) {
          x = Math.min(W - 7 - half, Math.max(x, geo.trumpRight + 10 + half));
        }
        if (G === 'wiezen' && across && innerWidth < 390) x = p === 1 ? 8 + half : W - 8 - half;
        e.style.left = x + 'px';
      }
    }
  }
  let scoreKey;
  function stats() {
    const line = $('scoreline'); if (!line) return;
    if (game28 && S) {
      line.innerHTML=[T.us,T.them].map((n,i)=>'<span>'+esc(n)+' <b>'+S.taken[i]+'</b></span>').join('')+
        '<span>'+esc(T.gamePoints)+' <b>'+totals[0]+' : '+totals[1]+'</b></span>';
      return;
    }
    if (TN && S) return tn.stats(S,line,totals);
    if (TP && S) {
      line.innerHTML = [[T.dealOf,S.handNo+1],[T.target,S.o.target]].map(([n,v])=>'<span>'+esc(n)+' <b>'+v+'</b></span>').join('')+Soli.record(T,wins);
      return;
    }
    if (play) {
      const key=JSON.stringify([SEAT,totals,wins,bags,S?.o.target,G==='spades' && [S?.phase,S?.bids,S?.taken]]);
      if (scoreKey===key) return;
      scoreKey=key;
    }
    if (CR && S) {
      line.innerHTML = [...crNames(),T.target].map((n,i) => '<span>'+n+' <b>'+(i === S.cards.length ? S.o.target : totals[i])+'</b></span>').join('');
      return;
    }
    const cells = TEAMS || TR && S?.teams ? [[T.us, totals[0]], [T.them, totals[1]]] : SEAT.map((n, p) => [n, Math.round(totals[p] * 10) / 10]);
    if (tute && S) {
      const shown = !S.tricks ? T.trump+' · '+label(S.up)+' ('+SEAT[S.dealer]+')' : T.trump+' · '+view.suit(S.trump);
      const scores = S.songs.some(Boolean) ? T.songs+' '+S.songs.join(' / ') : S.o.target>1 ? T.games+' '+totals.slice(0,2).join(' / ') : '';
      line.innerHTML = '<span>'+esc(shown)+'</span>'+(scores ? '<span>'+esc(scores)+'</span>' : '');
      return;
    }
    if (stockGame && S) {
      const status = S.deck.length ? T.deck+' '+S.deck.length : T.trump;
      line.innerHTML = '<span>'+esc(status)+' · <b>'+esc(view.suit(S.trump))+'</b></span>'+
        ((S.o.series || S.o.target) > 1 ? cells.map(([n,v])=>'<span>'+esc(n)+' <b>'+v+'</b></span>').join('') : '');
      return;
    }
    if (AT && S) {
      line.innerHTML=[...cells,[T.target,S.target]].map(([n,v])=>'<span>'+esc(n)+' <b>'+v+'</b></span>').join('');
      return;
    }
    if (BY && S) {
      line.innerHTML=cells.map(([n,v])=>'<span>'+n+' <b>'+v+'</b></span>').join('')+'<span>'+T.dealOf+' <b>'+(S.handNo+1)+'/'+S.o.deals+'</b></span>';
      return;
    }
    if (DK) {
      line.innerHTML=cells.map(([n,v])=>'<span>'+n+' <b>'+v+'</b></span>').join('');
      return;
    }
    if (CH && S) {
      const pts=S.result || S.trump<0 ? [0,0] : R.score(S).pts;
      line.innerHTML=cells.map(([n,v],i)=>'<span>'+esc(n)+' <b>'+(v+pts[i])+'</b></span>').join('')+
        '<span>'+T.target+' <b>'+S.o.target+'</b></span>';
      return;
    }
    if (MN) {
      if (S.phase !== 'trump') tags.forEach((tag,p) => {
        if (S.taken[p]) tag.textContent += ' · '+S.taken[p];
        tag.title = SEAT[p]+' · '+T.tricks+' '+S.taken[p];
      });
      else tags.forEach(tag => tag.removeAttribute('title'));
      line.innerHTML = [...cells,[T.target,S.o.target]].map(([n,v]) => '<span>'+esc(n)+' <b>'+v+'</b></span>').join('');
      return;
    }
    if (PT) {
      const cards = S?.o.show && R.score(S).cards;
      line.innerHTML = cells.map(([n,v],i) => '<span>'+esc(n)+' <b>'+v+'</b>'+(cards ? ' ('+cards[i]+' pt)' : '')+'</span>').join('') +
        '<span>'+esc(T.target)+' <b>4</b></span>' + (carry ? '<span>+'+carry+'</span>' : '');
      return;
    }
    if (G==='spades' && S?.phase==='play') {
      R.score(S,bags).detail.forEach(({made,bid},i)=>{ cells[i][0]+=' '+made+'/'+bid+' ·'; });
    }
    if (FAMILY || TR) {
      line.innerHTML = cells.filter((_,p)=>!S?.buried || p!==2).map(([n, v]) => '<span>' + esc(n) + ' <b>' + v + '</b></span>').join('');
      return;
    }
    const rounds = RO || BE || G === 'callbreak' || OH || NL || (PIN && !S?.o.target), deals = PIN ? 4 : S?.o.deals || 5;
    line.innerHTML = `${cells.map(([n, v]) => `<span>${esc(n)} <b>${v}</b></span>`).join('')}<span>${esc(rounds ? T.dealOf : (BG || SA) && !S?.o.target ? T.single : T.target)} <b>${rounds ? `${Math.min((S?.handNo ?? handNo) + 1, deals)}/${deals}` : S?.o.target || ''}</b></span>${Soli.record(T,wins)}`;
  }
  let told = '';
  function tell(text, big = false, waiting = false) {
    say.classList.toggle('waiting', waiting);
    if (TP) return toepSay(text);
    if (FAMILY && S?.low) tags[0].hidden = !!text;
    if (TN) {
      told=text;
      const cue=S?.phase==='play' && !!text;
      tags[0].hidden=cue;
      say.style.top=cue ? (geo.H-geo.ch-20)+'px' : '';
      say.textContent=text;
      return;
    }
    told = text; const { cx, cy, ch, W, peek } = geo; Object.assign(say.style, { left: `${cx}px`, top: `${AT ? geo.H-ch-geo.line : DK ? geo.H-ch-74 : BY ? geo.H-ch-72 : CH ? geo.H-ch-61 : CR ? geo.H-ch-44 : PT || paired ? geo.H-ch-26 : TR ? geo.H-ch-54 : PIN ? S?.phase === 'play' ? geo.H-geo.hand-88 : geo.ch*.42+56 : SA ? geo.H - ch - 76 : G === 'hearts' && S?.trick.length ? geo.H - ch - 30 : EU ? S?.trick.length || S?.phase === 'trump' ? ch * .42 + 51 : cy - 15 : FAMILY && S?.low ? geo.H - ch - 26 : FAMILY && S?.trick.length ? geo.H - ch - 59 : JASS && S?.phase === 'play' && S.trick.length ? geo.H - ch - (W < 760 ? 59 : 66) : cy - ch * 0.42}px`, maxWidth: `${W - peek * 2 - 24}px` });
    if (MN) {
      say.style.top = (geo.H-ch-27)+'px';
      say.style.left = (W < 760 ? (W-contract.offsetWidth)/2 : cx)+'px';
      say.style.maxWidth = (W < 760 ? Math.max(120,W-contract.offsetWidth-24) : 222)+'px';
      tags[0].hidden = !!text && W<760;
    }
    const message = view.text(text);
     
     
    const following = (HOME || G === 'spades' || G === 'callbreak') && !big && S?.trick.length && text;
    say.classList.toggle('following', !!following);
     
    if (!MN && board.classList.contains('short-table') && !DK && !KING && !big && S?.trick.length) say.style.top = (geo.H-ch-24)+'px';
    else if (following) {
      say.style.top = (geo.H-ch-63)+'px';
      say.style.maxWidth = Math.max(134,W*.35)+'px';
    }
    if (BE) {
      if(following) say.style.maxWidth=(W-geo.peek*2-24)+'px';
      say.style.top = 'calc('+ (S?.trick.length && !board.classList.contains('short-table') ? geo.H-ch-60-(twoLines() && W<760 && contract.textContent.includes('\n') ? 14 : 0) : geo.cy-12) +'px + var(--open-space,0px))';
      if (board.classList.contains('short-table') && S?.trick.length) {
        say.style.top='calc('+(geo.H-ch-24)+'px + var(--open-space,0px))';
         
        if (!big && S.trick.some(([p]) => p === 0)) { const from = cx+geo.cw/2+8, to = W-peek-6; say.style.left = (from+to)/2+'px'; say.style.maxWidth = (to-from)+'px'; }
      }
    } else if (geo.extra && !big && S?.phase === 'play' && (TR || FAMILY || DK || following && !HOME)) {
      say.style.top = (geo.H-ch-(DK ? 35 : 25))+'px';
      say.style.left = (cx+(DK ? 0 : 28))+'px';
      say.style.maxWidth = (DK ? W-206 : W-180)+'px';
      if (DK) dkSay();
      if (BAT) say.style.top=(geo.H-ch-29)+'px';
      if (BAT || following) {  
        const from=parseFloat(tags[0].style.left)+tags[0].offsetWidth/2+8, to=BAT ? W-peek-4 : W-4;
        say.style.left=(from+to)/2+'px';
        say.style.maxWidth=(to-from-6)+'px';
      }
    } else if (waiting || TR && text === T.turn) {
      const short = board.classList.contains('short-table'), y = geo.H - ch - (short ? 22 : SA ? 76 : CR ? 44 : 59);
      say.style.top = y+'px';
       
      if (!CR && !(exact && innerWidth < 390 && !short) && S.trick.some(([p]) => p === 0) && (TR || cy + 1.08 * ch > y - 22)) {
        const left = short ? parseFloat(tags[0].style.left) + 52 : peek + 6, right = cx - geo.cw / 2 - 8;
        say.style.left = (left + right) / 2 + 'px';
        say.style.maxWidth = (right - left) + 'px';
      }
    }
    if (board.classList.contains('short-play') && !big) {
       
       
      const from = cx+geo.cw*2.05+6, to = PT && S.dealer === 3 && S.hand[3].includes(S.up) ? W-geo.cw-18 : W-peek-6;
      say.style.left = (from+to)/2+'px';
      say.style.top = cy+'px';
      say.style.maxWidth = Math.min(W*.29,to-from)+'px';
    }
    if (say.innerHTML !== message) say.innerHTML = message;
     
    if (following && !BE && W < 760 && !(geo.extra && !HOME) && !board.classList.contains('short-play')) say.style.maxWidth = (W-geo.peek*2-24)+'px';
     
     
    if (CR && board.classList.contains('short-play') && !big) {
      const out = S.trick.some(([p]) => p === 0);
      if (out && S.o.players === 3) { say.style.left = W*.2+'px'; say.style.top = (geo.H-ch*.58-27)/2+'px'; }
      else if (out) say.style.top = contract.getBoundingClientRect().top-board.getBoundingClientRect().top-board.clientTop-say.offsetHeight/2-5+'px';
      else { say.style.left = cx+'px'; say.style.maxWidth = W*.42+'px'; say.style.top = geo.H-ch-(S.trick.length ? 18 : 42)+'px'; }
    }
     
    if (CR && !board.classList.contains('short-table')) say.style.left = Math.max(cx, parseFloat(tags[0].style.left)+(tags[0].offsetWidth+say.offsetWidth)/2+8)+'px';
    if(RO) {
      const flat=board.classList.contains('short-table');
      say.style.left=(flat?cx:W*.62)+'px';
      say.style.top=(geo.H-ch-25)+'px';
      say.style.maxWidth=(flat?W*.4:W*.68)+'px';
    }
    say.classList.toggle('big', big);
    if (DK && S) dkSay(); else giveWay();
    if (G === 'hearts') tags[0].hidden = !!(text && (S?.trick.length || geo.extra && S?.phase === 'pass')); }
   
   
  function giveWay() {
    if (geo.aside == null || !say.textContent || say.classList.contains('big') || board.classList.contains('short-table')) return;
    const home = board.getBoundingClientRect().left, s = say.getBoundingClientRect(), box = t => t.offsetWidth ? t.getBoundingClientRect() : null;
    const level = r => r && s.bottom - 4 > r.top && s.top + 4 < r.bottom, mine = box(tags[0]), right = box(tags[3]), middle = (s.left + s.right) / 2;
    const beside = level(mine) && mine.right < middle;
    const from = beside ? mine.right - home + 7 : geo.peek + 7;
    const trump = PT && box(contract);
    const to = Math.min(level(right) ? right.left - home - 7 : Infinity, beside && geo.aside ? geo.W - geo.aside - 7 : Infinity,
      level(trump) && trump.left > middle ? trump.left - home - 7 : Infinity);
    if (s.left >= from + home - 1 && s.right <= to + home + 1 || to === Infinity && !beside) return;
    const last = to === Infinity ? geo.W - 4 : to;
    if (s.width > last - from) say.style.maxWidth = last - from + 'px';
    const half = say.offsetWidth / 2;
    say.style.left = Math.max(from + half, Math.min(last - half, middle - home)) + 'px';
  }
  function flash(list) {
    board.querySelectorAll('.hint').forEach(e => e.classList.remove('hint'));
    for (const e of list) e?.classList.add('hint');
    Soli.hintFocus(list.find(Boolean));
  }

   
  let box = null;
  function dealerTop() {
    const { cy, ch } = geo;
    return S.up === 52 ? ch * 1.42 + 43 : S.passes >= 4 ? cy - 103 : cy + ch * .16 - (innerWidth < 390 && innerHeight < 580 ? 7 : 0);
  }
  function placeBox() {
    if(RO) {
      const flat=board.classList.contains('short-table');
      const top=geo.ch*.42-(geo.trim||0)+(flat || RENT && !S.kind?32:60);
      const bottom=geo.H-geo.ch-(RENT && !flat?12:44);
      box.style.top=(top+bottom)/2+'px';
      box.style.maxHeight=(bottom-top)+'px';
      return;
    }
    if (TN || TP) return;
    if (tute || brisca) { box.style.left=geo.cx+'px'; box.style.top=geo.cy+'px'; return; }
    if (BE) {
      const top=geo.ch*.42+50, bottom=geo.H-geo.ch-52;
      box.style.top=(top+bottom)/2+'px';
      box.style.maxHeight=(bottom-top)+'px';
      return;
    }
    if (BAT && S.phase==='bid' && !board.classList.contains('short-table')) {
      const upper=geo.ch*.42+62, lower=geo.H-geo.ch-(phone.matches ? 8 : 44);
      box.style.top=(upper+lower)/2+'px';
      box.style.maxHeight=(lower-upper)+'px';
      box.style.left=geo.cx+'px';
      return;
    }
    if (board.classList.contains('short-table')) {
      box.style.left=(FR ? geo.W*.67 : BY ? geo.cx : geo.W*.56)+'px';
      box.style.top=(EU ? geo.H-geo.ch-14-box.offsetHeight/2 : geo.cy+5)+'px';  
      return;
    }
    box.style.left = geo.cx + 'px';
    if (AT) {
      box.classList.toggle('answer',S.phase==='answer');
      box.style.top=(S.phase==='answer'?geo.H-geo.ch-28:geo.cy)+'px';
      return;
    }
    if (MN) { box.style.top = geo.cy+'px'; return; }
    const meld = SA && S.phase === 'play';
    if (meld || phone.matches && !EU && !FR && !NL && !(PIN && S.phase === 'meld')) {
      const upper = meld ? geo.meldTop : BG && innerWidth < 390 && S.phase === 'trump' ? geo.ch*.42+52 : SA ? geo.ch*.42 + 75 - geo.trim + (S.stage !== 'raise' ? geo.ch + 5 : 0) :
        KING && S.phase === 'select' ? 2 : DK ? 78 : TR || CC || CR ? 75 : 48;
      const lower = geo.H - (PIN ? geo.hand : geo.ch) - (CC ? 43 : HR || SA ? 49 : 8);
       
      box.style.top = (phone.matches ? (upper+lower)/2 : upper)+'px';
      box.style.maxHeight = (lower-upper)+'px';
      return;
    }
    box.style.maxHeight = '';
    if (CC) { box.style.top = ((geo.H - geo.ch * .58 + 18) / 2)+'px'; return; }
    if (BY) {
       
      const double = box.classList.contains('double'), foot = double && geo.at && Math.max(...S.trick.map(([p]) => geo.at[p][1] + geo.ch * (1 + geo.trickScale) / 2));
      box.style.top = (foot > 0 && phone.matches ? foot + 36 : geo.cy + (double ? (S.lead===0 ? -1 : 1)*geo.ch*.88 : 0))+'px';
      return;
    }
    if (DK || KING) {
       
      const line = DK ? dkPanel : info, upper = Math.max(geo.ch*.42+26,line.offsetTop+line.offsetHeight+8), lower = geo.H-geo.ch-12;
      box.style.top = (upper+lower)/2+'px'; box.style.maxHeight = (lower-upper)+'px';
      return;
    }
    if (CH || TR) { box.style.top = (CH ? Math.max(geo.cy,geo.ch*.42+181) : geo.cy)+'px'; return; }
    if (HR) { box.style.top = (S.phase === 'trump' ? (geo.H - geo.ch * 1.58 + 20) / 2 : geo.cy)+'px'; return; }
    if (CR) { box.style.top = geo.cy+'px'; return; }
    if (PIN) { box.style.top = (S.phase === 'meld' ? geo.H-geo.hand-(innerWidth<390 || Soli.sideways() && innerWidth<=760 ? 34 : 107) : geo.cy)+'px'; return; }
    if (SA) {
      box.style.top = (S.stage === 'raise' ? geo.cy - 60 : geo.ch * 1.42 + 90) + 'px';
      return;
    }
    if (EU) {
      const top = dealerTop() + 42;
      box.style.top = (phone.matches && innerWidth < 390 ? Math.min(top,geo.H-geo.ch-8-box.offsetHeight) : top)+'px';
      return;
    }
    if (OH) { box.style.top = (geo.cy - 98) + 'px'; return; }
    if (PL) { box.style.top = (geo.cy - 60) + 'px'; return; }
    if (BG) {
      box.style.top = (S.phase === 'trump' ? geo.ch * .42 + 66 : geo.H - geo.ch - 106) + 'px';
      return;
    }
    box.style.top = (FR ? geo.ch * 1.42 + 74 : NL ? geo.cy - 54 : geo.cy - geo.ch * 0.6) + 'px';
  }
   
  function mark(question) {
    if (question) box.dataset.choice = '';
    const mine = board.dataset.turn === 'me' || box?.dataset.choice === '';
     
    const between = (tute || brisca) && S?.pending;
    Computer.free(mine || S?.phase === 'done', mine && !between);
  }
  function ask(text, labels, choices, allowed) {
    return new Promise((ok) => {
      if (box) box.remove(); box = document.createElement('div'); box.className = choices ? 'pick suits' : 'pick bids'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', text);
      const p = document.createElement('p'); p.innerHTML = view.text(text); box.append(p); const row = document.createElement('div'); row.className = 'nums'; box.append(row);
      labels.forEach((l, i) => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = view.text(l);
        const suit = choices?.[i];
        if (suit >= 0 && l === SUIT[suit]) { b.className = suit % 2 ? 'r' : ''; b.setAttribute('aria-label', pack.suits[suit]); }
        b.dataset.bid = suit ?? i;
        if (CH) {
          const note=(suit===4 ? T.up : suit===5 ? T.down : '')+chTimes(suit);
          if (note) b.innerHTML+='<small>'+note+'</small>';
        }
        if (TP) b.innerHTML = b.innerHTML.replace(/\n(.+)/,'<small>$1</small>');  
        if (CR && suit) b.innerHTML = '<b>'+suit+'</b><span>= '+33*suit+' '+T.need+'</span>';
        if (SA && allowed) b.disabled = !allowed.includes(suit);
        if (OH) b.disabled = !R.bids(S,0).includes(i);
        if (BG && allowed) {
          b.disabled = !allowed.includes(suit);
          if (suit >= 0 && suit < 4 && suit % 2) b.className = 'r';
        }
        b.onclick = () => { box.remove(); box = null; Soli.moved?.(); ok(i); }; row.append(b); });
      if (MN) box.className = 'pick manillePick'+(choices.length>2 ? ' pickTrump' : '');
      if (AT || CH || CR) box.className = 'pick auction';
      if (HR) box.className = choices ? 'pick auction' : 'pick meld';
      if (SA || BG) box.className = allowed ? 'pick auction' : 'pick meld';
      if (TP) box.className = 'pick toepAsk';
      placeBox(); board.append(box);
      mark(true);
       
      if (board.getBoundingClientRect().bottom > 0) row.querySelector('button:enabled').focus(RO || AT || TP || MN || DK || CH || SA || HR || CR ? {preventScroll:true} : undefined);
    });
  }

   
  const dkPanel = DK && add('div','dkPanel'), dkCall = DK && add('button','dkCall');
  if (DK) {
    $('new').textContent=T.again;
    $('end').classList.add('dkEnd');
    dkPanel.setAttribute('aria-live','polite');
    dkCall.onclick=()=>{
      if (R.call(S,0,Number(dkCall.dataset.n))) { if (!S.collect) save(); render(); }
    };
  }
  function dkLayout(W,room,g,available) {
    const natural=Math.max(500,Math.min(720,room)), cw=Math.min(100,W/5.4,(natural-194)/5.27), ch=cw*pack.ratio;
     
    const extra=twoRows() ? ch+7 : 0, min=innerWidth<390 ? 2*ch+132 : 0;
    const H=keep(Math.min(natural,Math.max(min,available-extra)),extra);
    const cx=W/2, cy=(H-ch*.58+58)/2;
    const trim=phone.matches ? ch*.42-13 : 0;
    geo={W,H,g,cw,ch,cx,cy,extra,trim,peek:Math.min(W*.065,ch*.32)};
    board.style.setProperty('--cw',cw+'px'); board.style.setProperty('--ch',ch+'px'); board.style.height=H+extra+'px';
    view.layout(cw,cw<84);
    tags.forEach((e,p)=>{
      e.style.left=(p ? W*(2*p-1)/6 : e.home=Math.max(58,Math.min(cx-109,80)))+'px';
      e.style.top=(p ? ch*.42+21-trim : H-ch-35)+'px';
    });
    dkPanel.style.top=(ch*.42+40-trim)+'px';
    dkCall.style.bottom=ch+extra+13+'px';
    if (box) placeBox();
  }
  const dkName = (k,n)=>n===1 ? T.sides[k] : T.raises[n-2];
  function dkCalls(all) {
     
    const tight=!all && (phone.matches || Soli.sideways());
    return T.sides.map((name,k)=>{
      let list=S.calls.filter(a=>a[1]===k);
      if (tight && list.length>2) list=[list[0],list[list.length-1]];
      if (tight && geo.extra) list=list.slice(-1);  
      return list.length ? '<div>'+list.map(([p,,n])=>'<b>'+dkName(k,n)+'</b> '+((tight || list.length>3) && SEAT[p].length>3 ? SEAT[p][0]+'.' : SEAT[p])).join(' · ')+'</div>' : '';
    }).join('');
  }
  function dkContract() {
    if (S.solo>=0) return SEAT[S.solo]+' · '+T.solos[S.trump]+(S.duty ? ' ('+T.duty+')' : '');
    if (S.wedding>=0) return T.wedding+' · '+SEAT[S.wedding]+(S.clear ? ' + '+SEAT[S.mate] : '');
    return S.old.includes(2) ? T.silent : T.normal;
  }
   
  function dkHead() {
    const reserve=S.phase==='reserve', side=R.known(S,0), eyes=[0,0,0];
    S.eyes.forEach((n,p)=>{ eyes[side[p]<0 ? 2 : side[p]]+=n; });
     
    const head=T.thisHand+' '+(S.handNo+1)+'/'+S.o.deals, brief=phone.matches && !reserve;
    dkPanel.classList.toggle('line',brief && !!geo.extra);
     
    const parts=[...T.sides.map((name,k)=>name+' <b>'+eyes[k]+'</b>'),...(eyes[2] ? [T.open+' '+eyes[2]] : [])];
    dkPanel.innerHTML='<div>'+(reserve ? '<span>'+head+'</span>' : (brief ? '' : '<span>'+head+'</span><i> · </i>')+'<span>'+dkContract()+'</span>')+'</div>'+
      (reserve ? '' : '<div class="dkEyes">'+(dkPanel.matches('.line') ? '' : '<span class="dkWord">'+T.eyes+'</span> ')+parts.map((part,k)=>'<span>'+part+(k<parts.length-1 ? '<i> ·</i>' : '')+'</span>').join(' ')+'</div>'+dkCalls());
    return side;
  }
   
  function dkSeats() {
    const side=dkHead(), n=R.offer(S,0);
    tags.forEach((e,p)=>{
      e.textContent=SEAT[p]+(S.phase!=='reserve' && side[p]>=0 ? ' · '+T.sides[side[p]] : '');
       
      if (geo && p&1) { const x=geo.W*(2*p-1)/6, keep=(innerWidth<390 ? 0 : geo.peek)+9+e.offsetWidth/2; e.style.left=(p===1 ? Math.max(x,keep) : Math.min(x,geo.W-keep))+'px'; }
    });
    dkCall.hidden=!n; dkCall.dataset.n=n;
    if (n) dkCall.textContent=n===1 ? T.announce[side[0]] : dkName(side[0],n);
  }
  function dkInfo() { dkSeats(); dkSay(); }
   
  function dkTrick(at) {
    dkSeats(); seatNames();
    const { W, H, cw, ch, cx, peek }=geo, home=board.getBoundingClientRect(), top=dkPanel.offsetTop+dkPanel.offsetHeight+4, low=H-ch-9;
    const gap=innerWidth<390 ? 8 : 1;
    const walls=[...tags,dkCall].filter(e=>!e.hidden && e.offsetWidth).map(e=>{ const r=e.getBoundingClientRect(); return [r.left-home.left-5,r.top-home.top-gap,r.right-home.left+5,r.bottom-home.top+gap]; });
    if (geo.aside && S.won[0].length) walls.push([W-geo.aside-3,H-ch-ch*.42-8,W,H]);
    const free=(x,y,w,h)=>x>=peek+5 && x+w<=W-peek-5 && !walls.some(([l,t,r,b])=>x<r && x+w>l && y<b && y+h>t);
    const down=(from,to,f)=>{ for (let y=from;y>=to;y-=3) if (f(y)) return y; };
    for (let s=1;s>.5;s-=.03) for (const [d0,d2,side] of [[0,0,1.05],[.53,-.53,1.59],[-.53,.53,1.59]]) for (const move of [0,-9,9,-18,18,-27,27,-36,36,-48,48]) {
      const w=cw*s, h=ch*s, x=d=>cx+move+d*w-w/2, all=d0 ? low-h : low-2*h-3;
      if (all<top || !free(x(d2),top,w,h)) continue;
      const mine=down(low-h,d0 ? top : top+h+3,y=>free(x(d0),y,w,h));
      const sides=mine!=null && down(Math.max(top,(top+mine)/2),top,y=>free(x(-side),y,w,h) && free(x(side),y,w,h));
      if (mine==null || sides==null) continue;
      [[d0,mine],[-side,sides],[d2,top],[side,sides]].forEach(([d,y],p)=>{ at[p][0]=x(d)-cw*(1-s)/2; at[p][1]=y-ch*(1-s)/2; });
      geo.trickScale=s;
      return true;
    }
  }
   
  function dkSay() {
    if (say.classList.contains('big')) return;
    if (phone.matches && S.phase==='play') {
       
      const both=!dkCall.hidden && told, { W, H, ch, cx, peek }=geo;
      tags[0].style.visibility=both ? 'hidden' : '';
      const from=both ? peek+7 : parseFloat(tags[0].style.left)+tags[0].offsetWidth/2+7, to=dkCall.hidden ? W-(geo.aside || peek)-7 : dkCall.offsetLeft-7;
      say.style.maxWidth=to-from+'px';
      const half=say.offsetWidth/2;
      say.style.left=Math.max(from+half,Math.min(to-half,cx))+'px'; say.style.top=H-ch-8-say.offsetHeight/2+'px';
      return;
    }
    if (!geo.extra) {  
      const foot=S?.trick.some(([p])=>!p) ? geo.low+15 : S?.trick.some(([p])=>p%2) ? geo.side+18 : 0;
      if (geo.low && !Soli.sideways()) say.style.top=Math.max(geo.H-geo.ch-74,Math.min(foot,geo.H-geo.ch-17))+'px';
      return;
    }
    const from=parseFloat(tags[0].style.left)+tags[0].offsetWidth/2+7, to=geo.W-Math.max(23,geo.peek+4);
    const free=dkCall.hidden ? 0 : dkCall.offsetLeft-7;
    say.style.left=(free ? (from+free)/2 : geo.cx)+'px';
    say.style.maxWidth=(free ? free-from : Math.min(geo.W-206,2*(to-geo.cx)))+'px';
    if (S?.phase==='play') say.style.top=parseFloat(tags[0].style.top)+(say.offsetHeight>30 ? 11 : 0)+'px';  
  }
  async function dkReserve() {
    const p=S.turn, choices=R.options(S);
    let b;
    if (!p) {
      const labels=choices.map(t=>t===-1 ? T.healthy : t===-2 ? T.wedding : T.solos[t]);
      b=choices[await ask(S.forced ? T.forced : T.ask,labels,choices)];
    } else {
      await think(280); b=R.chooseBid(S,p,level);
    }
    R.bid(S,p,b); save(); render();
  }
  function dkEnd() {
    const r=R.score(S);
    if (handNo===S.handNo) {
      totals=totals.map((v,p)=>v+r.pts[p]); handNo++; dealer=R.nextDealer(S);
    }
    save(); render();
    const over=handNo>=S.o.deals, top=Math.max(...totals), win=totals[0]===top;
    const title=r.win<0 ? T.noWin : T.sides[r.win]+' '+T.winsDeal;
    const heading=over ? !win ? T.lost : totals.slice(1).includes(top) ? T.draw : T.won : title;
    const marks=r.marks.map(a=>[...new Set(a)].map(key=>T.marks[key]+' +'+a.filter(x=>x===key).length).join(' · '));
    const details=T.sides.map((name,k)=>'<section><b>'+name+' · '+r.eyes[k]+' '+T.eyes+'</b><div>'+marks[k]+'</div></section>').join('');
    const rows=SEAT.map((name,p)=>'<tr'+ahead(over,totals[p],top)+'><th>'+name+'</th><td>'+T.sides[r.side[p]]+'</td><td>'+r.pts[p]+'</td><td>'+totals[p]+'</td></tr>').join('');
    const html='<div>'+dkContract()+(over ? ' · '+title : '')+'</div>'+dkCalls(true)+details+
      '<table><thead><tr><th></th><th></th><th>'+T.thisHand+'</th><th>'+T.game+'</th></tr></thead><tbody>'+rows+'</tbody></table>';
    finish(heading,over && win && !totals.slice(1).includes(top),html,over ? T.again : T.next,()=>over ? newMatch() : newHand());
  }

   
  const crSeat = p => S.o.players === 4 ? SEAT[p] : players.names[S.seats.indexOf(p)];
  const crNames = () => S.o.players === 4 ? [T.us,T.them] : S.seats.map(crSeat);
  function crInfo() {
    contract.classList.toggle('three-seats', S.o.players === 3);
    tags.forEach((tag,p) => {
      tag.hidden = !S.seats.includes(p);
      if (tag.hidden) { tag.textContent = ''; return; }
      const b = S.bids[p];
      tag.textContent = crSeat(p) + (b < 0 ? '' : ' · '+(b || T.pass));
      tag.classList.toggle('bidder',p === S.taker);
    });
    const data = crNames().map((n,i) => n+' '+(S.cards[i]+S.bonus[i])+(S.sides[S.taker] === i ? '/'+33*S.high : ''));
    if (S.trump >= 0) data.splice(1,0,T.trump+' '+SUIT[S.trump]+' '+view.suit(S.trump));
    if (S.o.players === 2 && S.stock.length) data.push(T.draw+' '+S.stock.length);
    contract.innerHTML = data.map((x,i) => S.trump >= 0 && i === 1 ? '<span class="tromf">'+view.text(x)+'</span>' : '<span>'+view.text(x)+'</span>').join('');
  }
  async function crAuction() {
    const p = S.turn;
    busy = !!p; render();
    let b;
    if (p) { await think(500); b = R.chooseBid(S,p,level); }
    else {
      const bids = [0,...Array.from({length:R.limit(S.hand[0])},(_,i) => i+1).filter(n => n > S.high)];
      const i = await ask(T.bidAsk,bids.map(n => n || T.pass),bids);
      b = bids[i]; busy = true;
    }
    R.bid(S,p,b); save(); render();
    if (S.phase === 'play') await hold(380);
  }
  function crEnd() {
    const r = R.score(S), names = crNames();
    if (!S.result) {
      S.result = r; handNo++; dealer = S.next[S.dealer];
      r.pts.forEach((v,i) => totals[i] += v);
      const w = R.match(S,totals);
      if (w >= 0) wins[Number(w !== 0)]++;
      save();
    }
    render();
    const w = R.match(S,totals), over = w >= 0;
    const row = (label,a,cls = '') => '<tr class="'+cls+'"><th>'+esc(label)+'</th>'+names.map((_,i) => '<td>'+a[i]+'</td>').join('')+'</tr>';
    const html = '<p>'+T.bid+' · '+names[r.side]+' · '+S.high+' = '+S.high*33+' '+T.need+'</p>'+
      '<table><thead>'+row('',names)+'</thead><tbody>'+row(T.cards,S.cards)+row(T.calls,S.bonus)+row(T.points,r.raw,'sum')+
      row(T.written,r.pts.map(n => n > 0 ? '+'+n : n))+row(T.game,totals,'sum')+'</tbody></table>'+
      (!over && Math.max(...totals) >= S.o.target ? '<p>'+T.margin+'</p>' : '');
    finish(over ? w === 0 ? T.won : T.lost : T.handEnd,w === 0,html,over ? T.again : T.next,() => over ? newMatch() : newHand());
  }

   
  const saBid = (b) => typeof b === 'number' ? SUIT[b] : T[b];
  function saContract() {
    const b = ['','','double','three','four','coffee'][S.factor];
    return [S.trump === 4 ? T.sun : T.hokom + (S.trump < 0 ? '' : ' ' + SUIT[S.trump]),
      T.buyer + ' ' + SEAT[S.taker], b && T[b + (S.locked ? 'Lock' : '')]].filter(Boolean).join(' · ');
  }
  function saInfo() {
    const bidding = S.phase === 'trump', first = !S.trick.length && !S.tricks;
    for (let p = 1; p < 4; p++) {
      const bids = S.auction.filter(([q]) => q === p);
      const last = bids.findLast(([,b]) => b !== 'pass') || bids.at(-1);
      offers[p].innerHTML = view.text(first && last ? saBid(last[1]) : '');
    }
    contract.innerHTML = view.text(S.taker < 0 ? T.dealer + ' ' + SEAT[S.dealer] : saContract());
    tags[0].hidden = bidding;
    const trick = S.collect || S.trick, winning = trick.length ? R.winner({...S,trick}) : -1;
    for (const e of board.querySelectorAll('.winning')) e.classList.remove('winning');
    if (winning >= 0) els[trick.find(([q]) => q === winning)[1]].classList.add('winning');
  }
  async function saTrump() {
    busy = true; render();
    const p = S.turn, legal = R.options(S), stage = S.stage, old = S.dealer;
    let b;
    if (p) { await think(650); b = R.chooseTrump(S,p,level,totals); }
    else {
      const list = stage === 'suit' ? [0,1,2,3] : stage === 'raise' ? legal : ['hokom','sun','ashkal','pass'];
      const title = stage === 'suit' ? T.suit : stage === 'raise' ? T.raiseAsk : T.rounds[S.round];
      b = list[await ask(title,list.map((x) => legal.includes(x+'Lock') ? T[x]+' '+T.open : saBid(x)),list,legal)];
    }
    R.take(S,b,totals); dealer = S.dealer; save(); render();
    if (old !== dealer) { await announce(0,T.againDeal); await dealAnim(); }
    else if (S.phase === 'play') await hold(850);
  }
  function saTip() {
    if (!S.trick.length) return S.locked && R.legal(S,0).length < S.hand[0].length ? T.locked : T.leadTip;
    const led = su(S.trick[0][1]), same = S.hand[0].filter((x) => su(x) === led), L = R.legal(S,0);
    if (same.length) return L.length < same.length ? T.raise : T.follow;
    if (L.length < S.hand[0].length) return S.trick.some(([,x]) => su(x) === S.trump) ? T.overcut : T.cut;
    return T.free;
  }
  function saCall(key,a) {
    if (key === 'project') return T.projects[a];
    if (key !== 'show') return T[key];
    return T.projects[a.type] + '  \u2066' + a.cards.map((c) => NAME[rk(c)]+SUIT[su(c)]).join(' ') + '\u2069';
  }
  function saEnd(r,over,restore) {
    const w = S.factor === 5 || !S.o.target ? r.w : +(totals[1] > totals[0]);
    if (!restore && over) wins[w]++;
    save(); render();
    const line = S.factor === 5 ? T.gahwa[r.w] : r.sweep >= 0 ? T.sweep[r.w] : S.factor > 1 ? T.doubled[r.w] : (r.failed ? T.failed : T.made)[S.taker%2];
    const rows = [[T.raw,r.raw],[T.cardPts,r.cards],[T.bonus,r.bonus],[T.baloot,r.belote],[T.extra,r.extra],[T.total,r.total],[T.thisHand,r.pts],[T.game,totals]];
    const html = '<b>'+view.text(saContract())+'</b><p>'+esc(line)+'</p><table><thead><tr><th></th><th>'+T.us+'</th><th>'+T.them+
      '</th></tr></thead><tbody>'+rows.map(([name,v],i) => '<tr class="'+(i>=5?'sum':'')+'"><th>'+esc(name)+'</th>'+
      [0,1].map((j) => '<td>'+(S.factor === 5 && v === r.pts ? (j === w ? T.coffee : 0) : v[j])+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
    finish(over ? w ? T.lost : T.won : T.handEnd,over && !w,html,over ? T.again : T.next,() => over ? newMatch() : newHand());
  }

   
  async function announce(p, text) {
    calling = true; if (say.classList.contains('waiting')) tell('');
    call.style.left = p ? tags[p].style.left : CC || HR || BG || SA || text === T.againDeal ? '50%' : '70px';
    call.style.top = (p ? geo.ch * 0.42 - geo.trim + (CC ? 80 : BG || SA || HR ? 50 : 45) : geo.H - geo.ch - (SA ? 76 : 61)) + 'px';
    call.classList.toggle('bonus', text !== T.pass && text !== T.againDeal);
    call.innerHTML = view.text(text);
     
    const trick = S.collect || S.trick, laid = trick.length && !call.matches('.weis, .zvanja');  
    if (laid && !p && trick.some(([q]) => !q)) {
       
      const half = call.offsetWidth/2+6, line = contract.getBoundingClientRect(), home = board.getBoundingClientRect(), y = geo.mine[2]-10;
      const full = line.width && Math.abs((line.top+line.bottom)/2-home.top-y) < 22 && line.left-home.left < geo.mine[0]+half*2;
      call.style.left = (full ? geo.mine[0]-geo.cw*geo.trickScale-half : geo.mine[0]+half)+'px'; call.style.top = y+'px';
    } else if (laid && p === 2) {
      const home = board.getBoundingClientRect(), high = geo.partner[1], height = call.offsetHeight*.7;
      const from = Math.max(...[tags[2], contract, info, ...(offers || [])].filter(e => e?.offsetWidth && e.textContent.trim()).map(e => e.getBoundingClientRect())
        .filter(r => r.top-home.top < high && r.left-home.left < geo.cx+30 && r.right-home.left > geo.cx-30).map(r => r.bottom-home.top), 0);
      if (high-from >= height) call.style.top = (from+high)/2+'px';
      else {
        call.style.top = high+10+'px';
        call.style.left = geo.partner[0]+6+call.offsetWidth/2+'px';
      }
    } else if ((CC || BG || SA) && p === 2) {
      const min = call.offsetWidth / 2 + 3;
      call.style.left = Math.max(min, Math.min(geo.W - min, parseFloat(tags[p].style.left))) + 'px';
    }
    await hold(text === T.pass ? 550 : 1350); call.textContent = ''; calling = false;
  }
   
  const laid = PIN && add('div','laid'), note = PIN && add('div','pinNote');
  const pinOrder = c => su(c)*10 - R.rank(c);
   
  function pinLine() {
    contract.innerHTML = view.text((S.high ? SEAT[S.taker] + ' · ' + S.high : T.dealer + ' · ' + SEAT[S.dealer]) +
      (S.trump >= 0 ? ' · ' + view.suit(S.trump) + ' ' + SUIT[S.trump] : ''));
    contract.style.bottom = (geo.hand+30)+'px';
  }
  function pinInfo() {
    const {H,hand:height,cx,cy} = geo, phase = S.phase, meld = phase === 'meld', bid = phase === 'auction';
    board.dataset.phase = phase;
    if (box) placeBox();
    pinLine();
    tags.forEach((tag,p) => {
      const b = S.bids[p];
      tag.hidden = meld || !p;
      tag.textContent = SEAT[p] + (bid && b !== -1 ? ' · ' + (b === -2 ? T.helpShort : b || T.pass) :
        phase === 'play' ? ' · ' + S.taken[p] : '');
    });
    laid.hidden = !meld;
    if (meld) {
      laid.innerHTML = [2,1,3,0].map(p => {
        const {cards,pts} = S.meld[p];
        const shown = cards.slice().sort((x,y) => pinOrder(x)-pinOrder(y)).map(c =>
          '<i class="' + (su(c)%2 ? 'red' : '') + '" style="--s:' + su(c) + '" aria-label="' + esc(label(c)) + '">' + NAME[rk(c)] + '<span>' + view.text(SUIT[su(c)]) + '</span></i>').join('');
        return '<div><strong>' + esc(SEAT[p]) + ' · ' + pts + '</strong><div>' + shown + '</div></div>';
      }).join('');
      laid.style.bottom = (height+(innerWidth<390 || Soli.sideways() && innerWidth<=760 ? 66 : 162))+'px';
    }
    const play = phase === 'play', trading = phase === 'exchange' && !S.turn && !busy;
     
    const twin = play && S.trick.some(([,c]) => S.hand[0].some(x => su(x) === su(c) && rk(x) === rk(c)));
    note.textContent = play ? twin ? T.first : '' : trading ? S.taker ? T.give : T.back : '';
    note.style.bottom = (trading ? H-cy+32 : height+6)+'px';
    act.hidden = !trading;
    if (trading) {
      act.textContent = T.send + ' · ' + picks.length + '/4'; act.disabled = picks.length !== 4;
      act.style.left = cx+'px'; act.style.top = cy+'px';
    }
    board.dataset.turn = !busy && !S.turn && (trading || play) ? 'me' : '';
    for (const c of S.hand[0]) els[c].classList.toggle('received',!!S.sent[2]?.includes(c) && (trading || meld));
  }
  function focusBid(title) {
    box.setAttribute('role','dialog');
    if (title) box.setAttribute('aria-label',title);
    const rect=board.getBoundingClientRect();
    if (rect.bottom>0 && rect.top<innerHeight) box.querySelector('button:enabled')?.focus({preventScroll:true});
  }
  function pinAsk() {
    return new Promise(ok => {
      box = add('div','pick'); placeBox();
      const finish = x => { box.remove(); box = null; ok(x); };
      const title = document.createElement('p'); box.append(title);
      const button = (text,id,fn) => {
        const b = document.createElement('button'); b.type = 'button'; b.dataset.bid = id;
        b.innerHTML = view.text(text); b.onclick = fn || (() => finish(id)); box.append(b); return b;
      };
      if (S.phase === 'meld') {
        title.textContent = S.trump < 0 ? T.stuck : S.set ? T.set : T.need + ' · ' + Math.max(0,S.high-S.points[S.taker%2]);
        button(S.set ? T.handEnd : T.play,0);
        if (!S.taker && !S.set) button(T.fold,1);
      } else {
        const suits = R.suits(S.hand[0]);
        if (S.phase === 'name') {
          title.textContent = T.choose;
          SUIT.forEach((s,t) => {
            const b = button(s+' '+view.suit(t),t); b.disabled = !suits.includes(t);
            if (t%2) b.className = 'r';
          });
        } else {
          const min = S.high ? S.high+10 : 250;
          title.innerHTML = view.text(suits.length ? T.meld + '   ' + suits.map(t => SUIT[t]+' '+R.meld(S.hand[0],t,S.o.extra).pts).join('   ') : T.noPair);
          if (suits.length) {
            let n = min;
            const update = v => { n += v; minus.disabled = n === min; call.textContent = T.bid+' '+n; };
            const minus = button('−','minus',() => update(-10)), call = button('',1,() => finish(n));
            minus.setAttribute('aria-label',T.lower); button('+','plus',() => update(10)).setAttribute('aria-label',T.raise);
            box.suggest = value => update(value-n);
            update(0); box.append(document.createElement('br'));
          }
          button(T.pass,0);
          button(T.help,-2).title=T.helpTip;
        }
      }
      focusBid(title.textContent || T.bid); mark(true);
    });
  }
  async function pinTurn() {
    const p = S.turn, phase = S.phase;
    busy = true; render();
    if (phase === 'meld') R.begin(S,!!await pinAsk());
    else if (phase === 'exchange') {
      if (!p) { busy = false; render(); return false; }
      await think(700); R.pass(S,R.choosePass(S,p,level));
    } else {
      if (p) await think(620);
      const v = p ? R.chooseBid(S,p,level) : await pinAsk();
      if (!p) Soli.moved?.();
      if (phase === 'auction') R.bid(S,p,v); else R.name(S,v);
    }
    save(); render(); return true;
  }
  function eInfo() {
    const first = !S.tricks && !S.trick.length, bidding = S.phase === 'trump';
    contract.innerHTML = view.text(bidding ? T.dealer + ' · ' + SEAT[S.dealer] :
      T.trump + ' ' + SUIT[S.trump] + ' · ' + SEAT[S.taker] + (S.out >= 0 ? ' · ' + T.solo : ''));
    contract.title = bidding ? '' : view.suit(S.trump);
    contract.style.top = bidding ? dealerTop() + 'px' : '';
    contract.style.bottom = bidding ? '' : (geo.ch + 16) + 'px';
    tags[0].hidden = bidding;
    for (let p = 0; p < 4; p++) {
      if (p === S.out) tags[p].textContent += ' · ' + T.out;
      else if (S.phase === 'play') tags[p].textContent += ' · ' + S.taken[p];
      if (!p) continue;
      const bid = first && S.auction.findLast(([q]) => q === p);
      offers[p].innerHTML = view.text(!bid ? '' : bid[1] >= 0 ?
        (S.passes >= 4 || S.up === 52 ? view.suit(bid[1]) : p === S.dealer ? T.picked : T.ordered) + ' ' + SUIT[bid[1]] :
        p === S.dealer && S.passes >= 4 ? T.down : T.pass);
    }
     
    const beside = bidding && S.passes < 4 && (board.classList.contains('short-table') || parseFloat(offers[2].style.top) + 18 > geo.cy - geo.ch * 1.1);
    offers[2].style.left = geo.cx + (beside ? geo.cw * .6 + 10 : 0) + 'px'; offers[2].style.translate = beside ? '0 -50%' : '';
    act.hidden = !(S.phase === 'discard' && !S.turn && S.up === 52);
    if (!act.hidden) { act.textContent = T.alone; act.setAttribute('aria-pressed', S.out === 2); }
  }
  function eAsk() {
    const blind = S.up === 52, first = !blind && S.passes < 4, a = R.options(S);
    return new Promise((ok) => {
      box = add('div', 'pick ' + (first ? 'order' : 'nameSuit'));
      const finish = (t, alone) => { box.remove(); box = null; ok([t,alone]); };
      const button = (text, id, f) => {
        const b = document.createElement('button'); b.type = 'button'; b.dataset.bid = id;
        b.innerHTML = view.text(text); b.onclick = f; box.append(b); return b;
      };
      if (first) {
        const t = su(S.up);
        if (!R.forced(S)) button(S.dealer ? T.order : T.pickup, t, () => finish(t,false));
        button(T.alone, 'alone', () => finish(t,true));
      } else {
        const title = document.createElement('p'); title.textContent = blind ? T.blind : T.choose; box.append(title);
        let alone = false;
        SUIT.forEach((sign, t) => {
          const b = button(sign + ' ' + view.suit(t), t, () => finish(t,alone));
          b.disabled = !a.includes(t); if (t % 2) b.className = 'r';
        });
        if (!blind) {
          const b = button(T.alone, 'alone', () => b.setAttribute('aria-pressed', alone = !alone));
          b.setAttribute('aria-pressed', 'false');
        }
      }
      if (a.includes(-1)) button(T.pass, -1, () => finish(-1,false));
      placeBox(); focusBid(box.querySelector('p')?.textContent || T.choose); mark(true);
    });
  }
  async function eTrump() {
    busy = true; render();
    if (S.turn) await hold(800);
    const [t, alone] = S.turn ? R.chooseTrump(S, S.turn, level, totals) : await eAsk();
    if (!S.turn) Soli.moved?.();
    const redeal = S.passes === 7 && t < 0;
    R.take(S,t,alone); dealer = S.dealer; save(); render();
    if (redeal) { tell(T.redeal); await hold(1250); tell(''); await dealAnim(); }
    else if (t >= 0) await hold(800);
  }
  function ccLabel(b,short=false) {
    if (b < 0) return b === -1 ? T.pass : b === -2 ? T.double : T.redouble;
    const s = b%10;
    return (b >= 250 ? T.capot : b-s)+' '+(s<4 ? SUIT[s] : short ? T.short[s-4] : T.special[s-4]);
  }
  function ccInfo() {
    const name = S.high ? SEAT[S.taker]+' · '+ccLabel(S.high+S.trump,S.factor>1) : T.dealer+' · '+SEAT[S.dealer];
    contract.textContent = name;
    if (S.factor>1) contract.innerHTML = '<span>'+contract.textContent+'</span><i> · </i><span>'+ccLabel(-S.factor)+' ×'+S.factor+'</span>';
    for (let p=1;p<4;p++) {
      const bid = S.phase === 'trump' && S.auction.findLast(([q]) => p === q);
      offers[p].textContent = bid ? ccLabel(bid[1],true) : '';
    }
    if (S.phase==='play') {
      const pts = S.belote.slice();
      S.won.forEach((h,p) => { for (const c of h) pts[p%2] += R.value(S,c); });
      offers[2].innerHTML = '<span>'+T.thisHand+'</span><i> · </i><span>'+T.us+' '+pts[0]+' · '+T.them+' '+pts[1]+'</span>';
    }
  }
  function ccResult(r) {
    const sum = r.base+' + '+S.high;
    const calc = S.factor===1 ? sum : (S.o.bidOnly ? sum : '('+sum+')')+' × '+S.factor;
    return (r.failed ? T.failed : T.made)+' · '+(r.w ? T.them : T.us)+' · '+calc+' = '+r.pts[r.w];
  }
  function ccAsk() {
    return new Promise(resolve => {
      const a = R.options(S), nums = a.filter(b => b>0 && b%10===0);
      let n = nums[0];
      box = add('div','pick'); placeBox();
      const title = document.createElement('p');
      title.textContent = nums.length ? T.ask : S.factor === 2 ? T.reply : ccLabel(S.high+S.trump);
      box.append(title);
      function row(cls) {
        const e = document.createElement('div'); e.className = cls; box.append(e); return e;
      }
      function button(e,label,b,fn) {
        const el = document.createElement('button'); el.type = 'button'; el.textContent = label;
        el.dataset.bid = b; e.append(el);
        el.onclick = fn || (() => { box.remove(); box = null; resolve(Number(el.dataset.bid)); });
        return el;
      }
      if (nums.length) {
        const points = row('amount'), strain = row('strain');
        function select(x) {
          n = x;
          for (const b of points.children) b.setAttribute('aria-pressed', Number(b.dataset.bid) === n);
          [...strain.children].forEach((b,s) => {
            b.dataset.bid = n+s;
            b.setAttribute('aria-label',(n === 250 ? T.capot : n)+' '+(s<4 ? view.suit(s) : T.special[s-4]));
          });
        }
        for (const x of nums) button(points,x===250 ? T.capot : x,x,()=>select(x));
        for (let s=0;s<(S.o.special ? 6 : 4);s++) {
          const b = button(strain,s<4 ? SUIT[s] : T.special[s-4],n+s);
          if (s<4 && s%2) b.className = 'r';
        }
        select(n);
      }
      const actions = row('actions');
      for (const b of a.filter(x => x<0)) button(actions,ccLabel(b),b);
      focusBid(title.textContent); mark(true);
    });
  }
  async function ccTurn() {
    const old = S.dealer, p = S.turn;
    if (p) {
       
      const interrupt = R.options(S,0).includes(-2);
      let doubled = false;
      if (interrupt) {
        box = add('div','pick'); placeBox();
        const b = document.createElement('button'); b.textContent = T.double; b.dataset.bid = -2; box.append(b); Soli.speak(T.double);
        b.onclick = () => { doubled = true; b.disabled = true; };
      }
      await hold(interrupt ? 1350 : 780);
      if (box) { box.remove(); box = null; }
      if (doubled) R.take(S,-2,0);
      else R.take(S,R.chooseTrump(S,p,level));
    } else R.take(S,await ccAsk());
    dealer = S.dealer; save(); render();
    if (old !== dealer) { await announce(0,T.againDeal); await dealAnim(); }
  }

   
  const takes = (suit, first) => FR && first ? T.take : (HR ? view.suit(suit) + ' ' : '') + SUIT[suit];
  function spoken(p) {
    if (!['trump', 'meld', 'play'].includes(S.phase) || S.tricks || S.trick.length) return '';
    if (S.taker === p) return takes(S.trump, S.passes < 4);
    let q = R.next(S.dealer, S.o);
    for (let i = 0; i < S.passes % 4; i++, q = R.next(q, S.o)) if (q === p) return T.pass;
    return '';
  }
   
  const firstDealer = () => [0, 1, 2, 3].find(d => R.next(d, rules) === 0);
  async function trump() {
    if (CC) return ccTurn();
    if (SA) return saTrump();
    if (EU) return eTrump();
    const p = S.turn, choices = R.options(S), first = FR && S.passes < 4;
    busy = true; render();
    let suit;
    if (BG) {
      const bids = [...R.contracts, S.factor > 1 ? 7 : 6, -1];
      if (!p) suit = bids[await ask(T.ask, bids.map(bidName), bids, choices)];
      else { await think(600); suit = R.chooseTrump(S, p, level); }
      const redeal = S.passes === 3 && suit < 0;
      R.take(S, suit); dealer = S.dealer; save(); render();
      if (redeal) { await announce(0, T.againDeal); await dealAnim(); }
      else if (S.phase === 'play') await hold(900);
      return;
    }
    if (p === 0) {
      const prompt = FR ? (first ? T.ask : T.second) : (choices.includes(-1) ? T.ask : T.forced);
      suit = choices[await ask(prompt, choices.map((s) => s < 0 ? T.pass : HR ? view.suit(s)+' '+SUIT[s] : first ? T.take : SUIT[s]), choices)];
    } else {
      await think(480); suit = R.chooseTrump(S, p, level);
      const words = suit < 0 ? T.pass : takes(suit, first);
      if (offers) { offers[p].innerHTML = view.text(words); seatNames(); Soli.speak(SEAT[p], words); await hold(suit < 0 ? 650 : 1100); }
      else if (suit < 0) await announce(p, T.pass);  
    }
    if (!S.turn) Soli.moved?.();
    const redeal = S.passes === 7 && suit < 0;
    R.take(S, suit); dealer = S.dealer; save(); render();
    if (redeal) { await announce(0, T.againDeal); await dealAnim(); }
    else if (suit >= 0) await hold(620);
  }
   
  const myTurn = () => TR && S.turn === S.dummy ? S.taker === 0 : S.turn === 0;
  const trLabel = k => k<4 ? T.trump+' '+SUIT[k]+' '+pack.suits[k] : T.names[k-4];
  function bidLog() {
    return (S.auction || []).map(([p,b])=>SEAT[p]+' '+(b || T.pass)).join(' · ');
  }
  function contractLine(d) {
    const name=S.teams ? d.p%2 ? T.them : T.us : SEAT[d.p];
    const score=(d.won ? '+' : '−')+d.bid;
    const label=name+' · '+d.made+'/'+d.bid+' ('+score+')';
    if (!d.number) return label;
    const all=S.buried ? 16 : 13;
    const reason=d.won ? d.number===all ? T.lastMade : T.wonAt.replace('{}',d.number) :
      d.number===all ? T.shortBy.replace('{}',d.bid-d.at) :
      T.lostAt.replace('{}',d.number).replace('{}',d.bid-d.at).replace('{}',all-d.number);
    return label+' · '+reason;
  }
  function trInfo() {
    tags[2].hidden=!!S.buried;
    if (S.phase==='bury' && !S.turn && !busy) {
      act.hidden=false; act.disabled=picks.length!==4;
      act.style.left=geo.cx+'px'; act.style.top=geo.cy+'px';
      act.textContent='Göm · '+picks.length+'/4';
    }
    tags[0].hidden = !S.turn && (KING && S.phase==='select' || BAT && phone.matches && S.phase==='bid' || S.phase==='bury');  
    const n = S.handNo+1+' / '+S.o.deals, playing = S.kind >= 0;
    const title = S.phase==='bury' ? S.turn?'Dört kâğıt gömüyor':'Gömeceğin dört kâğıdı seç' : playing ? trLabel(S.kind) : S.fixed ? T.fixed : KING ? T.select : S.phase === 'name' ? T.name : T.auction;
    const caller = S.teams && S.taker === 2 ? SEAT[2] : S.taker >= 0 ? SEAT[S.taker] : '';
    info.textContent = [n,caller,title,S.dummy > 0 ? T.open+' '+(S.dummy === 2 ? T.partner : SEAT[S.dummy]) : S.dummy === 0 ? T.open+' '+T.you : ''].filter(Boolean).join(' · ');
    if (BAT) {
      if (S.phase==='bid' && S.auction?.length) info.textContent=bidLog();
      if (playing) {
        const seat=S.fixed ? 0 : S.taker;
        const made=S.taken[seat]+(S.teams ? S.taken[seat^2] : 0);
        const progress=made+'/'+S.bids[seat];
        info.textContent=[n,caller || SEAT[seat],progress,title,S.dummy>=0 ? T.open+' '+SEAT[S.dummy] : ''].filter(Boolean).join(' · ');
      }
    }
    tags.forEach((e,p) => {
      const b = S.bids[p], name = SEAT[p];
      let value=b<0 ? '' : b || T.pass;
      if (KING) value=S.pts[p];
      else if (playing) value=b ? S.taken[p]+'/'+b : T.pass+' · '+S.taken[p]+(geo.W < 380 ? '' : ' '+T.trick);  
      e.textContent = name+(value !== '' ? ' · '+value : '');
    });
  }
  function trAsk(a) {
    return new Promise(ok => {
      box = add('div','pick'); box.dataset.phase = S.phase; box.setAttribute('role','dialog');
      const select = S.phase === 'select', check = S.phase === 'check', bid = S.phase === 'bid';
      const title = check ? (S.kind === 8 ? T.checkHeart : T.checkTrump) : bid ? T.ask : select ? T.askGame : T.name;
      box.setAttribute('aria-label',title);
      box.innerHTML = '<p>'+esc(title)+'</p>'; mark(true);
      function button(x,label,cls='') {
        const b = document.createElement('button'); b.type = 'button'; b.dataset.bid = x; b.disabled = !a.includes(x);
        b.textContent = label; b.className = cls;
        b.onclick = () => { box.remove(); box = null; ok(x); }; box.append(b); return b;
      }
      if (select) {
        const table = document.createElement('table');
        const row = (label,list) => '<tr><th>'+esc(label)+'</th>'+list.map(x => '<td>'+esc(x)+'</td>').join('')+'</tr>';
        table.innerHTML = row(T.leftOver,SEAT)+row(T.penalty,S.quota.map(q => q[0]))+row(T.trump,S.quota.map(q => q[1]));
        box.append(table);
        S.open.forEach((v,i) => button(i+4,T.names[i]+' · '+v,'pen'));
      }
      if (check) { button(0,T.keepDeal); button(1,T.redeal); }
      else if (bid) {
        const cost=b=>b===(S.buried ? 16 : 13) ? T.cost :
          [b,b,b+1,b,b-1,b].reduce((s,n)=>s.replace('{}',n),T.example);
        const example=a.includes(6) ? 6 : a[0];
        box.firstChild.textContent=example ? T.ask : T.pass;
        for (const x of a) {
          const b=button(x,x || T.pass);
          if (x) b.setAttribute('aria-description',cost(x));
        }
        placeBox();
        box.querySelector('button').focus({preventScroll:true});
        return;
      }
      else SUIT.forEach((s,i) => button(i,s,i%2 ? 'r' : '').setAttribute('aria-label',trLabel(i)));
      placeBox(); box.querySelector('button:enabled').focus({preventScroll:true});
    });
  }
  async function trTurn() {
    busy = true; render();
    const p = S.turn, check = S.phase === 'check';
    if (p) await think(550);
    const x = p ? await Computer.reply(R,S,level,'chooseTrump',undefined,p) : await trAsk(R.options(S));
    R.take(S,x); save(); if (KING) layout(); render();
    if (check && x) { tell(T.cancelDeal); await hold(1200); tell(''); await dealAnim(); }
    else if (S.phase === 'play') await hold(750);
  }
  function trEnd(restore=false) {
    busy = false;
    const pts = R.score(S).pts;
    if (!restore) {
      totals = totals.map((v,p) => v+pts[p]); handNo++; dealer = KING ? S.taker : R.nextDealer(S);
      sheet.push({p:S.taker,k:S.kind,pts});
    }
    const over = R.over(S), out = R.out(S,totals), cols = S.teams ? [0,1] : S.buried ? [0,1,3] : [0,1,2,3];
    const draw = !KING && Table.placing(cols.map(p=>totals[p]))==='draw';
    if (over && !restore && !draw) wins[out[0] ? 0 : 1]++;
    render(); save();
    const header = S.teams ? [T.us,T.them] : cols.map(p=>SEAT[p]);
    const first = p => ahead(over && !KING,!!out[p],true);  
    const row = (label,list,sum=false) => '<tr'+(sum?' class="sum"':'')+'><th>'+esc(label)+'</th>'+cols.map(p => '<td'+(sum ? first(p) : '')+'>'+esc(list[p])+'</td>').join('')+'</tr>';
    const lines = KING ? sheet.map(({k,pts},i) => row((i+1)+'. '+(k<4 ? T.trump+' '+SUIT[k] : T.names[k-4]),pts)).join('') :
      row(T.bid,S.teams ? cols.map(p => p === S.taker%2 ? S.bids[S.taker] : T.pass) : S.bids.map(b => b || T.pass))+
      row(T.taken,S.teams ? cols.map(p => S.taken[p]+S.taken[p+2]) : S.taken)+row(T.thisHand,pts);
    const html = (BAT && S.auction ? '<p>'+esc(bidLog())+'</p>' : '')+
      '<table><thead><tr><th></th>'+header.map((n,k) => '<th'+first(cols[k])+'>'+esc(n)+'</th>').join('')+'</tr></thead><tbody>'+lines+
      (over && KING ? row(T.result,out.map(v => v ? T.safe : T.down),true) : '')+row(T.game,totals,true)+'</tbody></table>';
    const title = S.king >= 0 ? SEAT[S.king]+' · King!' : over ? draw ? T.draw : out[0] ? T.won : T.lost : T.handEnd;
    finish(title,over && !draw && out[0],html,over ? T.again : T.next,() => over ? newMatch() : newHand());
  }
   
  const bySeats=()=>S.taker<0 ? '' : SEAT[S.taker]+(S.mate<0 ? '' : ' + '+SEAT[S.mate]);
  function byName(showSeats=true) {
    const open=S.phase!=='auction', game=open && (S.high===3 || S.high===5) ? pack.suits[S.trump]+'-'+T.names[S.high] : T.names[S.high];
    return [showSeats && bySeats(),game,open && S.ace>=0 && label(S.ace),S.factor===4 ? T.re : S.factor===2 && T.kontra].filter(Boolean).join(' · ');
  }
  function byInfo() {
    const auction=S.phase==='auction' || S.phase==='redeal';
     
    const line=auction && !(S.high && S.turn) ? '' : [bySeats(),byName(false)].filter(Boolean).map(x=>'<span>'+esc(x)+'</span>').join('<i> · </i>');
    if (contract.line!==line) contract.innerHTML=contract.line=line;
    tags[0].hidden=S.phase!=='play' || !!S.turn || busy || !!say.textContent;
    if (S.phase==='kontra') tags.forEach(t=>t.classList.remove('on'));
  }
  function byAsk(a) {
    return new Promise(resolve=>{
      box=add('div','pick'); box.setAttribute('role','dialog');
      const choose=b=>{ box.remove(); box=null; resolve(b); };
      function button(b,text,note,go) {
        const el=document.createElement('button'); el.dataset.bid=b;
        el.innerHTML=text+(note ? '<small>'+note+'</small>' : '');
        el.disabled=!go && !a.includes(b); el.onclick=go || (()=>choose(b)); box.append(el); return el;
      }
      function show(mode) {
        box.className='pick '+mode; box.replaceChildren();
        const ace=mode==='ruf', solo=mode==='solo' || mode==='soloTout';
        if (S.phase!=='auction') {
          box.className='pick double'; box.setAttribute('aria-label',T[S.phase]);
          button(1,T[S.phase]); button(0,T.no);
        } else {
          const title=ace ? T.chooseAce : solo ? T.chooseSuit : S.high ? byName() : T.ask;
          box.setAttribute('aria-label',title);
          box.innerHTML='<p>'+title+'</p>';
          if (ace || solo) {
            for (const s of ace ? [2,0,3] : [2,0,1,3]) {
              const pic=ace ? '<i class="mini" style="--r:0;--s:'+s+'"></i>' : view.text(SUIT[s]);
              button((ace ? 1 : mode==='soloTout' ? 11 : 6)+s,pic+(ace ? label(13*s) : pack.suits[s]));
            }
            const note=document.createElement('small'); note.textContent=ace ? T.need : T.soloNeed;
            box.append(note); button('back',T.back,'',()=>show('byGames'));
          } else if (mode==='tout') {
            button(10,T.names[4],T.allEight);
            button('soloTout',T.names[5],T.allEight,()=>show('soloTout')).disabled=!a.some(b=>b>10);
            button('back',T.back,'',()=>show('byGames'));
          } else {
            const calls=[2,0,3].map(s=>'<span class="'+(a.includes(1+s) ? '' : 'off')+'">'+view.text(SUIT[s])+pack.suits[s]+'</span>').join('');
            if (S.high) {
              const note=document.createElement('small');
              note.textContent=S.duel?.[0]===0 ? T.hold : T.higher;
              box.append(note);
            }
            const ruf=button('ruf',T.names[1]+'<span class="calls">'+calls+'</span>',S.high ? '' : T.need,()=>show('ruf'));
            ruf.disabled=!a.some(b=>b>0 && b<5);
            button(5,T.names[2],S.o.tout ? '' : T.alone);
            button('solo',T.names[3],S.o.tout ? '' : T.solo,()=>show('solo')).disabled=!a.some(b=>b>5 && b<10);
            if (S.o.tout) button('tout','Tout',T.allEight,()=>show('tout')).disabled=!a.some(b=>b>=10);
            button(0,S.high ? T.good : T.pass);
          }
        }
        placeBox(); focusBid();
      }
      show('byGames'); mark(true);
    });
  }
  async function byTurn() {
    busy=true; render();
    const p=S.turn, a=R.bids(S,p);
    if (p && S.phase==='auction') await hold(430);
    if (S.phase==='kontra' && p===R.next(S.taker)) await hold(380);
    const b=a.length===1 ? a[0] : p ? R.chooseBid(S,p,level) : await byAsk(a);
    R.bid(S,p,b); save(); render();
    if (b && S.factor>1) await hold(850);
  }
  function byEnd(restore=false) {
    const r=R.score(S);
    busy=false;
    if (!restore) {
      S.result=r; handNo++; dealer=R.next(dealer);
      totals=totals.map((v,p)=>v+r.pts[p]);
    }
    const over=handNo>=S.o.deals, top=Math.max(...totals), win=totals[0]===top, draw=win && totals.indexOf(top)!==totals.lastIndexOf(top);
    render(); save();
    const names=[SEAT[S.taker],SEAT[S.mate]].filter(Boolean).join(' + ');
    const opponents=SEAT.filter((_,p)=>p!==S.taker && p!==S.mate).join(' + ');
    const eyes=S.high===6 ? '<p>'+names+' · Sie</p>' : S.high ? '<p>'+names+' · '+r.cards+' '+T.eyes+'<br>'+opponents+' · '+(120-r.cards)+' '+T.eyes+'</p>' : '';
    const extra=[T.bonus[r.bonus],r.run && r.run+' '+T.run].filter(Boolean).join(' · ');
    const rows=SEAT.map((n,p)=>'<tr'+ahead(over,totals[p],top)+'><th>'+n+'</th>'+(S.high ? '' : '<td>'+S.cards[p]+'</td>')+'<td>'+(r.pts[p]>0 ? '+' : '')+r.pts[p]+'</td><td>'+totals[p]+'</td></tr>').join('');
    const html='<p>'+byName(false)+'</p>'+eyes+(extra ? '<p>'+extra+'</p>' : '')+'<table><thead><tr><th></th>'+(S.high ? '' : '<th>'+T.eyes+'</th>')+'<th>'+T.thisHand+'</th><th>'+T.game+'</th></tr></thead><tbody>'+rows+'</tbody></table>';
    finish(over ? draw ? T.draw : win ? T.won : T.lost : T.handEnd,over && win && !draw,html,over ? T.again : T.next,()=>over ? newMatch() : newHand());
  }

  const slot = () => KEY + (day ? '-daily' : '');
  const daily = MN && Soli.challenge(T,null,() => ({
    started: S?.tricks || S?.trick.length || handNo,
    resume: day && localStorage.getItem(KEY) ? () => openTable('') : null
  }));
  function openTable(date) {
    day = date;
    let saved;
    try { saved = JSON.parse(localStorage.getItem(slot())); } catch {}
    if (saved?.S?.g !== G || (saved.day || '') !== date) saved = null;
    const url = new URL(location.href);
    if (day) url.searchParams.set('daily',''); else url.searchParams.delete('daily');
    history.replaceState(history.state,'',url);
    $('day').setAttribute('aria-pressed',String(!!day));
    gen++; arrived([]); EndShow.reset(); Computer.reset(); Computer.forget(); $('end').hidden = true; steady = 0;
    box?.remove(); box = null; ended = false; busy = true;
    resumeHand(saved?.S);
    S = saved?.S; handNo = saved?.handNo || 0;
    daily(day);
    layout(); tell('');
    if (!saved) return newMatch();
    ({ totals, bags, dealer, wins, carry } = saved);
    matchRules = S.o;
    if (S.phase === 'done') return jEnd(!!S.result);
    render(); run(next);
  }

   
  let carry = 0, matchRules, ended = false;
  function resumeHand(s) {
    if (!s) return Soli.round?.();
    const asked = (FR || HR || NL) && (s.taker===0 || s.passes > (-s.dealer*(NL || s.o.clockwise ? 1 : 3)-1 & 3));
    Soli.round?.(s.tricks || asked || s.received?.length || s.bids?.[0]>=0 ||
      AT && (s.passed?.includes(0) || s.taker===0 || s.fore===0 && (s.trump>=0 || s.schlag>=0) || s.wat && !s.dealer && s.trump>=0) ||
      [s.trick,s.calls,s.auction,s.bids].some(a=>a?.some?.(c=>c?.[0]===0 || c?.p===0)));
  }
  function newMatch() {
    if((RO || TN || TP || BE || exact) && day && S) { location.assign(location.pathname); return; }
    sheet = []; carry = 0; matchRules = TN && day ? {day,mode:0,western:rules.western} : TP && day ? {day,target:10} : exact && day ? {day} : RO && day ? {day,blind:0,refuse:false,prizes:0} : RK && day ? {day,deals:1} : BE && day ? {day,colour:1,alone:5,deals:1,early:false} : portugal ? { ...rules, portugal } : { ...rules }; totals = [0, 0, 0, 0]; bags = [0, 0]; handNo = 0; dealer = day ? BE || RO || TP ? 3 : Soli.dayIndex(day,4) : TR && rules.mode===3 ? [0,1,3][Math.floor(Math.random()*3)] : CR ? R.seats(rules.players)[Math.floor(Math.random()*rules.players)] : game28 || JASS ? firstDealer() : Math.floor(Math.random() * 4); newHand(true); }
  function newHand(fresh = false) {
    ended = false;
    play?.reset();
    Computer.reset(); Computer.forget();
    if (box) { box.remove(); box = null; }
    if (CH || JASS || paired) call.textContent = '';
    calling = false;
    if (CH) call.classList.remove('weis','notice');
    if (HR) call.classList.remove('zvanja');
    EndShow.reset(); arrived([]); gen++; busy = true; picks = []; lastHand = null; $('end').hidden = true; tell(''); steady = 0;
    if (AT) alpineSeed();
    if (TP) {
      S = fresh ? R.start(dealer,matchRules) : R.nextHand(S);
      toepReset(); dealer = S.dealer; save(); render();
      if (fresh) fitHand();
      return run(async () => { await dealAnim(); await next(); });
    }
    if (stockGame && fresh) matchRules.jackHigh = !!rules.jackHigh && pack.cols === 13;
    const index = (TN || BE) && day && !fresh ? S.dailyIndex+1 : 0;
    const cutPack = FR && replay && replay.rest.length>7 ? replay.rest.slice(7) : day ? R.daily(day,TN || BE ? index : handNo) : BE && !fresh ? R.gather(S) : FR && !fresh && S ? S.won.flat() : undefined;
    if (play) {
      const current=TR || FR ? matchRules : {...rules};
      const context=[...totals,...bags,carry,...(cutPack || [])];
      S=play.deal(Table.setRandom,level,current,dealer,handNo,context,()=>
        BAT ? R.start(dealer,current,handNo,sheet) : R.start(dealer,current,handNo,cutPack));
    } else S = RO ? R.start(dealer,matchRules,handNo,cutPack,sheet) : DK ? R.start(dealer,matchRules,handNo,undefined,fresh ? [] : S.played) : TR ? R.start(dealer,matchRules,handNo,sheet) : R.start(dealer, danish || AT || BY || CH || JASS || paired || FAMILY || EU || PIN || CR || PT || MN || HOME ? matchRules : { ...rules }, handNo, cutPack);
    if (AT) { S.totals=totals.slice(0,2); S.day=today; }
    if ((TN || BE) && day) S.dailyIndex=index;
    if (MN) S.carry = carry;
    if (TR || CR) layout(); save(); render();
    if (danish || play) return run(next);
    if((RO || TN || BE) && fresh) fitHand();
    run(async () => { if (!TN) await dealAnim(); await next(); });
  }
  async function dealAnim() { const keep = S; S = { ...S, hand: [[], [], [], []] }; render(); S = keep; await hold(120); render(); await hold(quiet ? 0 : 520); }
   
  const hrName = a => a.pts+' · '+(a.type === 'square' ? '4 × '+NAME[a.rank] : a.cards.map(c => NAME[rk(c)]).join(' ')+' '+SUIT[a.suit]);
  async function hrMelds() {
    busy = true; render();
    const mine = R.declarations(S.hand[0],S.trump,S.o.prefer);
    if (mine.length) { tags.forEach((tag,p) => tag.classList.toggle('on',!p)); light(); }
    const show = !mine.length || !await ask(mine.map(hrName).join('\n'),[T.declare,T.hide]);
    R.show(S,show); save(); render();
    for (const a of S.winners) {
      call.classList.add('zvanja');
      call.innerHTML = view.text(SEAT[a.p]+' · '+T.bonus)+'<br>'+view.text(hrName(a));
      await hold(1800);
      call.classList.remove('zvanja'); call.textContent = '';
    }
  }
  async function askMelds() {
    const picked = [];
    for (const a of R.declarations(S.hand[0], S.trump)) {
      if (picked.some((b) => b.cards.some((c) => a.cards.includes(c)))) continue;
      const label = T.declare + ' ' + meldName(a).replace(T[a.type], T[a.type].toLowerCase());
      if (!await ask(T.ask, [label, T.hide])) picked.push(a);
    }
    S.choice = picked; save();
  }
   
  const chName = t => t<0 ? T.push : t===4 ? T.high : t===5 ? T.low : SUIT[t]+' '+view.suit(t);
  const chTimes = t => S.o.factors && t>=0 ? ' ×'+R.factor(S,t) : '';
  async function chTrump() {
    busy=true; render();
    const p=S.turn, list=R.options(S);
    if (p) await think(650);
    const t=p ? R.chooseTrump(S,p,level) : list[await ask(S.pushed ? T.pushed : T.ask,list.map(chName),list)];
    R.take(S,t,totals); save(); render();
    if (t<0) {
      call.textContent=p ? SEAT[p]+' '+T.shove : T.sent;
      await hold(1350); call.textContent='';
    } else await hold(650);
  }
   
  async function showSet(p,cards,title=T.accusi+' +'+cards.length) {
    calling = true;
    call.classList.add('accuso');
    if (!tute) call.classList.add('weis');
    const top = geo.partner[1], foot = geo.mine[2], n = cards.length;
    call.style.left = geo.cx+'px'; call.style.top = (top+foot)/2+'px';
    const room = geo.W-46-6*n-(tute ? 2*geo.peek : 0);
    call.style.setProperty('--w', Math.min(room/n, Math.max(geo.cw, Math.min(84,(foot-top-46)/1.6)))+'px');  
    tags.forEach((tag,i) => tag.classList.toggle('on',i === p)); light();  
    call.innerHTML = esc(SEAT[p]+' · '+title)+'<span>'+cards.map(c => CardReview.mini(col(c),su(c),label(c))).join('')+'</span>';
    await hold(1800);
    call.textContent = ''; call.classList.remove('weis','accuso'); calling = false;
  }
  async function chShow(p,key,pts,a) {
    calling=true; if (say.classList.contains('waiting')) tell('');
    call.classList.toggle('weis',!!a);
    call.classList.toggle('notice',!a);
    const cards=a ? '<br>'+view.text(a.square ? '4 × '+NAME[rk(a.cards[0])] : SUIT[su(a.cards[0])]+' '+a.cards.map(c=>NAME[rk(c)]).join(' ')) : '';
    call.innerHTML=esc(SEAT[p]+' · '+T[key]+' '+pts+chTimes(S.trump))+cards;
    await hold(a ? 2200 : 1100);
    call.textContent=''; call.classList.remove('weis','notice'); calling=false;
  }
  function chEnd(restore=false) {
    const r=R.score(S);
    busy=false;
    if (!restore) {
      S.result=r; handNo++; dealer=S.fore;
      for (const k of [0,1]) totals[k]+=r.pts[k];
    }
    const over=Math.max(...totals)>=S.o.target, win=totals[0]>=S.o.target;
    if (over && !restore) wins[win ? 0 : 1]++;
    render(); save();
    const rows=['cards','last','extra','weis','stock'].filter(k=>k==='cards' || r[k].some(Boolean)).map(k=>[T[k],r[k]]);
    rows.push([T.thisHand+chTimes(S.trump),r.pts],[T.game,totals]);
    const html='<p>'+contract.innerHTML+'</p><table><thead><tr><th></th><th>'+T.us+'</th><th>'+T.them+'</th></tr></thead><tbody>'+
      rows.map(([n,v])=>'<tr class="'+(v===totals ? 'sum' : '')+'"><th>'+n+'</th><td>'+v[0]+'</td><td>'+v[1]+'</td></tr>').join('')+'</tbody></table>';
    finish(over ? win ? T.won : T.lost : T.handEnd,win,html,over ? T.again : T.next,()=>over ? newMatch() : newHand());
  }
  async function manilleCall() {
    const p = S.turn, bids = R.options(S);
    const name = b => b < 4 ? (CAT ? T.suits[b]+' ' : '')+SUIT[b] :
      [T.noTrump,T.delegate,T.raises[S.raises],T.pass][b-4];
    busy = true; render();
    let b;
    if (p) {
      await think(610);
      b = R.chooseTrump(S,p,level);
    } else {
      const lastCall = S.calls.findLast(([,bid]) => bid !== 7);
      const question = S.taker < 0 ? S.dealer === 0 ? T.ask : T.partnerAsk :
        SEAT[lastCall[0]]+' · '+(S.raises ? T.raises[S.raises-1] : S.trump === 4 ? T.noTrump : pack.suits[S.trump])+
        ' · '+T.raiseAsk+' ×'+(2*R.factor(S));
      b = bids[await ask(question,bids.map(name),bids)];
      Soli.played();
    }
    const message = SEAT[p]+' · '+name(b);
    R.take(S,b); save(); render();
    if (p) {
      tell(message);
      await hold(900);
      tell('');
    } else await hold(280);
  }

  function manilleTip(card) {
    if (!S.trick.length) return T.leadTip;
    const led = su(S.trick[0][1]), same = S.hand[0].filter(c => su(c) === led);
    const follow = T.follow+' '+SUIT[led];
    if (same.length && card != null && su(card)!==led) return follow;
    const L = R.legal(S,0), win = R.winner(S);
    const takes = c => R.winner({...S,trick:[...S.trick,[0,c]]}) === 0;
    if (win%2 && L.every(takes)) {
      if (same.length) return T.beat+' '+SUIT[led];
      return S.trick.some(([,c])=>su(c)===S.trump) ? T.overcut : T.cut;
    }
    if (L.length < (same.length || S.hand[0].length)) {
      if (!CAT) return T.discardTip;
      if (card != null || !L.some(c => R.value(c) || takes(c))) return T.discardTip;
    }
    return same.length ? follow : T.turn;
  }
  function exactTurn() {
    if (!S.trick.length) return T.leadTip;
    const suit = su(S.trick[0][1]);
    return S.hand[0].some(c => su(c) === suit) ? T.playSuit+' '+SUIT[suit] : T.anyCard;
  }
  async function exchange(final) {
    const p=S.turn, allowed=R.offer(S,p)>=0;
    let yes=allowed;
    if (allowed && !p) {
      render();
      yes=!(await ask(T.lastChance,[T.change,T.pass]));
    }
    if (final) R.settle(S,yes);
    else if (yes) R.change(S,p);
    save();
    if (yes) {
      render();
      if (p) tell(SEAT[p]+' · '+T.change);
      await hold(900); tell('');
    }
  }
  const songName = s => s===9 ? T.kings : s===8 ? T.horses : s===S.trump ? T.forty : T.twenty+view.suit(s);
  async function sing() {
    const p=S.turn, choices=R.choices(S,p);
    let s=R.song(S,p,level);
    if (choices.length && !p) {
      render();
      const i=await ask(T.songs,[...choices.map(x=>T.sing+songName(x)),T.noSong]);
      s=choices[i];
    }
    const d=R.settle(S,s);
    save();
    if (d) {
      render();
      await showSet(p,d.cards,songName(s));
    }
  }
  async function next() {
    if (danish) return whistNext();
    for (;;) {
      if (tute && S.pending) { await sing(); continue; }
      if (brisca && S.pending) { await exchange(true); continue; }
      if (game28 && !['play','done'].includes(S.phase)) {
        if (S.phase==='redeal') { busy=true; render(); await hold(1800); return newHand(); }
        busy=!!S.turn; render();
        if (!busy) return;
        await think(720);
        const choice=R.chooseBid(S,S.turn,level);
        if (S.phase==='name') R.name(S,choice);
        else R.bid(S,S.turn,choice);
        save(); continue;
      }
      if (AT && S.phase!=='done') {
        if (S.phase==='play' && !S.turn) { busy=false; render(); return; }
        await alpineTurn(); continue;
      }
      if (TP && !['play','done'].includes(S.phase)) { await toepTurn(); continue; }
      if(RENT && ['select','refuse'].includes(S.phase)) {
        const p=S.turn, list=R.options(S);
        busy=true; render();
        let k;
        if(p || list.length===1) {
          await think(650);
          k=R.chooseContract(S,p,level);
        } else {
          const question=S.phase==='refuse'?T.refuse:S.hidden?T.hidden:T.select;
          k=list[await ask(question,list.map(x=>T.names[x]),list)];
          Soli.played();
        }
        R.select(S,k); save(); render();
        if(k==='redeal') { tell(T.redeal); await hold(1050); tell(''); }
        continue;
      }
      if ((TN || BE) && S.phase==='redeal') { tell(T.redeal); await hold(1350); if (RK) dealer=R.next(dealer); return newHand(); }
      if (TN && ['bid','name'].includes(S.phase) || BE && ['bid','switch','trump','ask'].includes(S.phase)) {
        const p=S.turn, sure=RK && S.phase==='ask' && R.choices(S).length===1;  
        busy=!!p || sure; render();
        let a;
        if(busy) { await think(870); a=R.chooseBid(S,p,level); }
        else {
          box=add('div',TN?'auction':'pick'); placeBox();
          a=await new Promise(ok=>(TN?tn:wies).ask(S,box,ok));
          box.remove(); box=null; busy=true; Soli.played();
        }
        R.bid(S,p,a); save(); render();
        if(TN && S.phase==='play') await hold(720);
        if(BE && (S.phase==='play' || S.phase==='discard')) { tell(wies.announce(S)); await hold(RK ? 1900 : 1150); tell(''); }
        continue;
      }
      if (BY && S.phase==='redeal') { tell(T.redeal); await hold(1450); dealer=R.next(dealer); return newHand(); }
      if (BY && !['play','done'].includes(S.phase)) { await byTurn(); continue; }
      if (DK && S.phase==='reserve') { await dkReserve(); continue; }
      if (DK && S.phase==='play' && S.turn) {
        const n=R.chooseCall(S,S.turn,level);
        if (n && R.call(S,S.turn,n)) { save(); render(); await hold(750); }
      }
      if (TR && S.phase==='bury') {
        busy=!!S.turn; render();
        if (!busy) return;
        await think(750); R.bury(S,R.buryChoice(S)); save(); render(); continue;
      }
      if (TR && !['play','done'].includes(S.phase)) { await trTurn(); continue; }
      if (CR && S.phase === 'bid') { await crAuction(); continue; }
      if (CR && S.phase === 'redeal') { tell(T.redeal); await hold(1450); dealer = S.next[S.dealer]; return newHand(); }
      if (PIN && !['play','done'].includes(S.phase)) { if (!await pinTurn()) return; continue; }
      if (S.phase === 'trump') { if (MN) await manilleCall(); else if (CH) await chTrump(); else await trump(); continue; }
      if (HR && S.phase === 'meld') { await hrMelds(); continue; }
      if (S.phase === 'discard') {
        busy = !!S.turn; render();
        if (!busy) { tell(T.discard); return; }
        await think(650); R.discard(S,...R.chooseDiscard(S,S.turn,level,totals)); save(); render(); continue;
      }
      if (S.phase === 'pass') { busy = false; render(); tell(T.passTip); return; }
      if (S.phase === 'bid') {
        if (S.turn === 0) {
          busy = false; render(); const lo = R.minBid(S), n = OH ? S.size+1 : 14 - lo;
          const barred = OH && R.bids(S,0).length < n;
          const i = await ask(barred ? T.hook + (exact ? ' '+S.size : '') : T.bidAsk, Array.from({ length: n }, (_, k) => (k + lo === 0 && !OH ? T.nil : String(k + lo))));
          busy = true; if(RW) Soli.played(); R.bid(S, 0, i + lo); save(); render(); continue;
        }
         
        busy = true; render(); await hold(520); R.bid(S, S.turn, R.chooseBid(S, S.turn, level)); save(); render(); continue;
      }
      if (S.phase === 'done') { Computer.dropEarly(); return endHand(); }
      if ((S.low || S.lanes) && !R.legal(S, S.turn).length) {
        busy = true; render(); const tag = tags[S.turn]; tag.textContent = SEAT[S.turn] + ' · ' + T.pass;
        await think(720); R.play(S, S.turn, -1); save(); continue;
      }
      if (SA && !S.turn && !S.tricks && S.choice == null) {
        const a = R.offer(S,0);
        if (a) { busy = true; render(); S.choice = !await ask(T.declare, [T.declare+' '+saCall('show',a), T.hide]); save(); }
      }
      if (BG && !S.turn && !S.tricks && !S.choice) await askMelds();
      if (myTurn()) {
        Computer.free(true,true);  
        const hand=S.hand[S.turn], legal=R.legal(S,S.turn), c=play ? play.choice(hand,legal) : Computer.due(hand);
        if (c!=null) {
          busy=false;
          if (!legal.includes(c)) render();
          return tapCard(c);
        }
      }
      if (play && myTurn()) {
        busy=false; render();
        tell(S.turn ? T.playDummy : S.trick.length && play.opening(S.tricks) || (!S.trick.length && !S.tricks && T.leadTip || T.turn));
        return;
      }
      if (myTurn()) { busy = false; render(); if (game28) return; tell(exact ? exactTurn() : RO ? ro.tip(S) : TN ? tn.tip(S) : BE ? wies.tip(S) : TP ? toepTip() : MN ? manilleTip() : BY ? '' : TR ? S.turn ? T.playDummy : T.turn : SA ? saTip() : S.tricks === 0 && !S.trick.length && !S.low ? T.leadTip : T.turn || ''); return; }
      busy = true;
      if (!play || !S.trick.length) render();
      await think(play ? 430 : S.trick.length ? 520 : 700);
      if (TP && await toepRaise()) continue;
     
      if (brisca && R.offer(S,S.turn)>=0) await exchange(false);
      if (game28) {
        const c=R.choose(S,S.turn,level);
        if (c==='show') { R.play(S,S.turn,c); save(); render(); await hold(850); }
        else await playCard(S.turn,c);
        continue;
      }
      await playCard(S.turn,level===4 ? await Computer.reply(R,S,level,'choose',totals,S.turn) : R.choose(S,S.turn,level,totals));
    }
  }
  async function playCard(p, c) {
    const down = RK && wies.blind(S,p);  
    if (p) Soli.speak(CR ? crSeat(p) : SEAT[p],down ? T.covered : label(c));  
    if (SA) els[c].classList.remove('hint');
    const bonus = (CR || AT && !S.wat) && R.call(S,p,c);
     
    const stock = stockGame && S.deck.length && S.trick.length === (S.o.double ? 7 : 3) && S.deck.slice();
    const w = CH ? R.play(S,p,c,totals) : RK ? R.play(S,p,c,down) : R.play(S, p, c); if (!p) Soli.played();
     
    if (w >= 0 && S.last?.length) (S.review || (S.review = [])).push({trick:S.last,winner:w});
    save();
    if (day && S.phase==='done') {
      const pts=TEAMS ? R.score(S,carry).pts : [];
      if (closes(handNo+1,totals.map((v,i)=>v+(pts[i] || 0)))) Soli.finish(G,day);
    }
    if(S.lanes && S.skip>=0) {
      render(); tell(T.skip+' '+SEAT[S.skip]); await hold(760); tell('');
    }
    if (bonus) { render(); if (AT) tags[0].hidden=true; tell((AT ? SEAT[p]+' · '+pack.suits[su(c)] : crSeat(p)+' · '+T.call)+' +'+bonus); await hold(1050); tell(''); }
    if (CH && S.calls.length) {
      if (w>=0) S.collect=S.last;
      render();
      for (const [q,key,n] of S.calls) await chShow(q,key,n);
    }
    if (thirds) for (const [q,cards] of S.calls) {
      if (w >= 0) S.collect = S.last;
      render(); await showSet(q,cards);
    }
    if (JASS && S.calls.length) {
      if (w >= 0) S.collect = S.last;
      render();
      for (const [q, key, n] of S.calls) await announce(q, SA ? saCall(key,n) : BG && n ? meldName(n) : T[key].replace('{}', key === 'square' ? T.squares[n] : n));
    }
    if (w < 0) { render(); if (!play) await hold(120); return; }
    if (TN && S.phase==='play') tell(tn.takes(w));
    S.collect = S.last;
    if (stock && stock.length !== S.deck.length) {
      const dealt = S;
      S = {...dealt,deck:stock,hand:dealt.hand.map(h=>h.slice(0,dealt.o.double ? -2 : -1))};
      render(); S = dealt;
    } else render();
    await hold(950);  
    S.collect = null;
    if (TN) tell('');
    if (play && S.phase==='done') return;
    render(); if (!TN) save();
    if (CH && S.tricks===1) for (const a of S.open) await chShow(a.p,'weis',a.pts,a);
    if (SA && S.tricks === 1 && S.best) {
      const p = S.bestSeat, a = S.projects[p][0];
      if (S.declared.some((v,q) => q%2 !== S.owner && v === a.type))
        await announce(p, T.projects[a.type]+' · '+(a.square ? T.square+' ' : '')+NAME[a.rank]);
    }
    if (BG && S.tricks === 1) for (const a of S.winners) await announce(0, a ? SEAT[a.p] + ' · ' + meldName(a) : T.cancelled);
    if (!play) await hold(260);
  }
  async function tapCard(c) {
    if (danish) return whistTap(c);
    if (play && S?.phase==='play' && !S.hand[myTurn() ? S.turn : 0].includes(c)) return;
     
    if (TP && box && S.phase==='wash') { box.querySelector('[data-bid="keep"]').click(); return Computer.early(els[c]); }
     
    if (busy && S?.phase==='play' && S.hand[0].includes(c) && S.dummy!==0 && !box) return play ? play.select(els[c]) : Computer.early(els[c]);
    if (busy || !S || (BY && box)) return;
    if (game28 && S.phase==='name' && !S.turn && S.hand[0].includes(c)) return game28.move(c);
    if (S.phase === 'discard') {
      busy = true; tell(''); R.discard(S,c); save(); render(); return run(next);
    }
    if (S.phase==='bury' || PIN && S.phase === 'exchange') { picks = picks.includes(c) ? picks.filter(x => x !== c) : picks.length < 4 ? [...picks,c] : picks; render(); return; }
    if (S.phase === 'pass') { picks = picks.includes(c) ? picks.filter((x) => x !== c) : picks.length < 3 ? [...picks, c] : picks; render(); return; }
    if (S.phase !== 'play' || !myTurn()) return;
    const L = R.legal(S, S.turn); if (!L.includes(c)) {
      if (game28) { render(); return; }
      if (BY) tags[0].hidden=true;
      if (AT) return flash(L.map(x=>els[x]));
      if(RO) tell(ro.tip(S));
      else if (TN) tell(tn.tip(S));
      else if (BE) tell(wies.tip(S));
      else if (TP) tell(toepTip());
      else if (BY) tell(!S.trick.length ? T.leadAce : L.length===1 && L[0]===S.ace ? T.forced :
        R.suit(S,S.trick[0][1])===R.suit(S,L[0]) ? R.suit(S,L[0])===4 ? T.trump : T.follow : T.bound);
      else if (tute) {
        const led=su(S.trick[0][1]), same=S.hand[0].filter(x=>su(x)===led);
        tell(!same.length ? T.cut : L.length<same.length ? T.mount : T.follow);
      }
      else if (MN) tell(manilleTip(c));
      else if (DK) tell(R.color(S,L[0])===4 ? T.cut : T.follow);
      else if (CH) tell(su(c)===S.trump ? T.cut : S.trump>=4 || su(S.trick[0][1])===S.trump ? T.same : T.follow);
      else if (BAT) {
        const {key,card}=R.reason(S,S.turn,c);
        tell(key==='beat' ? T.beat.replace('{}',T.accusative[rk(card)]) : T[key]);
      }
      else if (TR) tell(!S.trick.length && !S.broken && S.trump >= 0 ? T.ban : T.follow);
      else if (SA) tell(saTip());
      else if (PIN || CR) {
        const suit = su(L[0]);
        tell(L.length < S.hand[0].filter(x => su(x) === suit).length ? T.beat : suit === su(S.trick[0][1]) ? T.follow : T.cut);
      } else if (HR || CC) {
        const suit = su(L[0]), follow = suit === su(S.trick[0][1]), over = L.length < S.hand[0].filter(x => su(x) === suit).length;
        tell(follow ? over ? T.raise : T.follow : over ? T.overcut : T.cut);
      } else if (BG) {
        const led = su(S.trick[0][1]), same = S.hand[0].filter((x) => su(x) === led);
        tell(same.length ? L.length < same.length ? T.raise : T.follow : S.trick.some(([, x]) => su(x) === S.trump) ? T.overcut : T.cut);
      } else if (FR) {
        const led=su(S.trick[0][1]), hasSuit=S.hand[0].some(x=>su(x)===led);
        const over=S.hand[0].some(x=>su(x)===S.trump && !L.includes(x));
        tell(hasSuit && (led!==S.trump || su(c)!==led) ? T.follow : over ? T.overcut : T.cut);
      } else if (G==='callbreak' && S.trick.length && !S.hand[0].some(x=>su(x)===su(S.trick[0][1]))) {
        tell(S.trick.some(([,x])=>su(x)===0) ? T.higherSpade : T.playSpade);
      } else if (G==='callbreak' && S.trick.length && su(c)===su(S.trick[0][1])) {
        tell(T.beat);
      } else if (G==='spades' && !S.trick.length) {
        tell(T.unbroken);
      } else if (S.g === 'hearts' && S.trick.length && !S.tricks && S.o.firstClean && !S.hand[0].some((x) => su(x) === 2)) {
        tell(OPTS.find((o) => o.id === 'firstClean').label);
      } else if (!S.low) tell(S.trick.length ? T.follow : S.g === 'hearts' ? S.tricks === 0 ? T.lead2c : T.notYet : T.ban || T.notYet);
      return flash(L.map((x) => els[x]));
    }
    busy = true; tell(''); await run(async () => { await playCard(S.turn, c); await next(); });
  }
  function doPass() {
    if (PIN) {
      if (busy || S.turn || S.phase !== 'exchange' || picks.length !== 4) return;
      busy = true; Soli.moved?.(); R.pass(S,picks); picks = []; save(); render(); return run(next);
    }
    if (busy || !S || S.phase !== 'pass' || picks.length !== 3) return;
    busy = true; const all = [picks, ...[1, 2, 3].map((p) => R.choosePass(S, p))]; picks = []; Soli.moved?.(); R.pass(S, all); save();
    run(async () => { render(); tell(T.received); Soli.speak(T.received,S.received.map(label).join(', ')); S.received.forEach((c) => els[c].classList.add('sel')); await hold(1600); S.received.forEach((c) => els[c].classList.remove('sel')); tell(''); await next(); });
  }
  function manilleResult(r) {
    if (r.side < 0) return T.tie;
    const excess = r.total[r.side]+' − '+R.base;
    const sum = r.times>1 ? '('+excess+') × '+r.times : excess;
    return (r.sweep ? T.sweep+' · ' : '') + [T.us,T.them][r.side]+' · '+sum+' = '+r.pts[r.side];
  }
  const third = n => (Math.floor(n/3) || (n%3 ? '' : 0))+['','⅓','⅔'][n%3];  
  function jEnd(restore = false) {
    const r = restore ? S.result : R.score(S, carry), t = S.taker % 2;
    busy = false;
    if (!restore) {
      S.result = r; carry = r.carry; handNo++; dealer = FR ? R.next(S.dealer,S.o) : R.next(S.dealer);
      totals[0] += r.pts[0]; totals[1] += r.pts[1];
    }
    const outcome = (PIN || FR) && R.match(S,totals), over = PT || MN || paired ? R.over(S,totals) : PIN || FR ? outcome >= 0 : CC || SA || EU || BG || HR ? R.over(S, totals, r) : handNo >= S.o.deals;
    if (SA) return saEnd(r,over,restore);
    const result = BG && !S.o.target ? r.total : totals;
    const draw = PIN || FR ? outcome === 2 : result[0] === result[1], win = PIN ? outcome === 0 : result[0] > result[1] && !draw;
    if (BG || HR) $('end').classList.add('bg-score');
    if (!restore && over && !draw) wins[win ? 0 : 1]++;
    save(); render();
    if (EU || PIN || PT || MN || paired) {
      const line = tute ? S.tute ? SEAT[S.declared.at(-1).p]+' · '+songName(S.tute) :
        T.us+' '+r.total[0]+' · '+T.them+' '+r.total[1]+(r.total[0]===r.total[1] ? ' · '+T.last+' · '+SEAT[S.lead] : '') : stockGame ? T.us+' '+r.cards[0]+' · '+T.them+' '+r.cards[1] : thirds ? over ? T.us+' '+totals[0]+' · '+T.them+' '+totals[1] : r.pts[0] === r.pts[1] ? T.draw : r.pts[0] > r.pts[1] ? T.handWon : T.handLost : MN ? manilleResult(r) : PT ? r.side < 0 ? carry <= 1 ? T.draw : T.extra.replace('{}',carry) : (r.tricks[r.side] === 10 ? T.sweep : T.made)[r.side] : PIN ? (r.failed ? T.failed : T.made)[t] : (r.failed ? T.failed : r.tricks[t] < 5 ? T.made : S.out < 0 ? T.march : T.loner)[t];
      const rows = tute ? [...(S.tute ? [] : [[T.cards,r.cards],[T.songs,r.songs],[T.last,r.last],[T.points,r.total]]),[T.games,r.pts],[T.game,totals]] : stockGame ? [[T.points,r.cards],[T.game,totals]] : thirds ? [[T.cardPoints,r.cards.map(third)],[T.lastTrick,r.last],...(S.o.accusi ? [[T.accusi,r.acc]] : []),[T.total,r.pts],[T.game,totals]] : MN ? [[T.tricks,r.tricks],[T.cardPts,r.cards],[T.thisHand,r.pts],[T.game,totals]] : PT ? [[T.tricks,r.tricks],[T.points,r.cards],[T.thisHand,r.pts],[T.game,totals]] : PIN ? [[T.meld,r.meld],[T.cards,r.cards],[T.thisHand,r.pts],[T.game,totals]] : [[T.tricks, r.tricks], [T.points, r.pts], [T.game, totals]];
      if (MN) {
        if (R.trickValue) rows.splice(2,0,[T.subtotal,r.total]);
        rows.at(-1)[0] += ' / '+S.o.target;
        if (day && over) Soli.finish(G,day);
      }
      const heading = CAT && S.trump < 4 ? T.trump+' · '+pack.suits[S.trump]+(r.times > 1 ? ' ×'+r.times : '') : contract?.textContent;
      const scoreCell = (v,i) => {
        const marks = portugal && v === totals && v[i] > 0 && v[i] <= 7 ? ' <span aria-hidden="true">'+ '/'.repeat(v[i]) +'</span>' : '';
        return '<td>'+esc(v[i])+marks+'</td>';
      };
      const html = (PIN || MN ? '<b>'+esc(heading)+'</b>' : '') + '<p>' + esc(line) + '</p><table><thead><tr><th></th><th>' + esc(T.us) + '</th><th>' + esc(T.them) +
        '</th></tr></thead><tbody>' + rows.map(([name,v]) => '<tr class="' + (v === totals ? 'sum' : '') + '"><th>' + esc(name) + '</th>' + scoreCell(v,0) + scoreCell(v,1) + '</tr>').join('') + '</tbody></table>';
      const handTitle = stockGame || tute ? r.pts[0]===r.pts[1] ? T.draw : r.pts[0]>r.pts[1] ? T.handWon : T.handLost : T.handEnd;
      return finish(over ? draw ? T.draw : win ? T.won : T.lost : handTitle, over && win, html, over ? T.again : T.next, () => over ? day ? openTable('') : newMatch() : newHand());
    }
    if (HR && S.belot >= 0) return finish(win ? T.won : T.lost,win,'<p>'+esc(SEAT[S.belot]+' · '+T.belot)+'</p>',T.again,newMatch);
    const rows = HR ? [[T.cardPts,r.cards],[T.bonus,r.bonus],[T.belote,r.belote],[T.last,r.last]] : BG ? [[T.cardPts, r.cards], [T.bonus, r.bonus], [T.belote, r.belote], [T.last, r.last], [T.extra, r.extra], [T.total, r.total, 'sum']] : [[T.cardPts, r.cards], [T.last, r.last]];
    if (!BG && r.sweep >= 0) rows.push([T.extra, r.extra]);
    if (CC || FR) rows.push([T.belote, r.belote]);
    if (NL || S.o.annonces) rows.push([T.bonus, r.bonus]);
    if (CC || HR) rows.push([T.total,r.total,'sum']);
    if (r.awarded?.some(Boolean)) rows.push([T.awarded, r.awarded]);
    if (!HR || r.failed) rows.push([T.thisHand, r.pts, 'sum']);
    rows.push([T.game, totals, 'sum']);
    const line = CC ? ccResult(r) : HR ? (r.failed ? T.failed : T.made)[t] : r.dispute ? (BG && !S.o.target ? T.equal : T.dispute.replace('{}', carry)) : r.sweep >= 0 ? T.sweep[r.sweep] : (r.failed ? T.failed : T.made)[t];
    const hanging = BG ? `<tr><th>${esc(T.hanging)}</th><td colspan="2">${carry}</td></tr>` : '';
    const html = `${CC || HR ? '<b>'+contract.innerHTML+'</b>' : BG ? '<b>' + view.text(bgContract()) + '</b>' : ''}<p>${esc(line)}</p><table><thead><tr><th></th><th>${esc(T.us)}</th><th>${esc(T.them)}</th></tr></thead><tbody>${rows.map(([name, v, cls]) => `<tr class="${cls || ''}"><th>${esc(name)}</th><td>${v[0]}</td><td>${v[1]}</td></tr>`).join('')}${hanging}</tbody></table>`;
    finish(over ? (draw ? T.draw : win ? T.won : T.lost) : T.handEnd, over && win, html, over ? T.again : T.next, () => over ? newMatch() : newHand());
  }
   
  const ahead = (over, n, best) => over && n === best ? ' class="ahead"' : '';
  function familyEnd(restore = false) {
    const r = R.score(S), polish = S.g === 'kierki';
    busy = false;
    if (!restore) {
      totals = totals.map((v, p) => v + r.pts[p]); handNo++; dealer = R.next(S.dealer);
      sheet.push({ pts: r.pts, trump: S.trump });
    }
    const over = R.over(S, totals), best = polish ? Math.max(...totals) : Math.min(...totals);
    const draw = polish ? totals.filter(n=>n===best).length>1 : Table.placing(totals,true)==='draw', win = !draw && totals[0] === best;
    if (!restore && over && !draw) wins[win ? 0 : 1]++;
    render(); save();
    const row = (n, a, sum) => '<tr class="' + (sum ? 'sum' : '') + '"><th>' + view.text(n) + '</th>' + a.map((v) => '<td' + ahead(over && sum, v, best) + '>' + v + '</td>').join('') + '</tr>';
    const lines = PL ? sheet.map(({ pts, trump }, i) => row(!polish ? T.dealOf + ' ' + (i + 1) : i === 11 ? T.lottery : (i + 1) + '. ' + (i < 7 ? T.short[i] : T.names[7] + ' ' + SUIT[trump]), pts)).join('') : row(T.thisHand, r.pts);
    const html = '<table><thead><tr><th></th>' + SEAT.map((n, p) => '<th' + ahead(over, totals[p], best) + '>' + esc(n) + '</th>').join('') + '</tr></thead><tbody>' + lines + row(T.game, totals, true) + '</tbody></table>' +
      (r.moon >= 0 ? '<p>' + esc(T.moon.replace('{}', SEAT[r.moon]).replace('#', S.g === 'hearts' ? 26 : 15)) + '</p>' : '');
    finish(over ? draw ? T.draw : win ? T.won : T.lost : T.handEnd, over && win, html, over ? T.again : S.handNo === 10 && polish ? T.lottery : T.next, () => over ? newMatch() : newHand());
  }
  function topScore() {
    const best = Math.max(...totals);
    const names = SEAT.filter((_,p) => totals[p] === best);
    return T.highScore+' · '+names.join(', ')+' '+best;
  }

   
  const closes=(hands,t)=>MN ? R.over(S,t) : TP ? toepOver(R.score(S)) : G==='hearts' ? Math.max(...t)>=S.o.target : TEAMS ? Math.max(t[0],t[1])>=S.o.target && t[0]!==t[1] : hands>=S.o.deals;
  function endHand(restore = false) {
    if (danish) return whistEnd(restore);
    if (game28) { layout(); return game28.end(restore); }
    if (AT) return alpineEnd(restore);
    if (TP) return toepEnd(restore);
    if (BY) return byEnd(restore);
    if (DK) return dkEnd();
    if (CH) return chEnd();
    if (TR) return trEnd();
    if (CR) return crEnd();
    if (FAMILY) return familyEnd();
    if (JASS || EU || PIN || PT || MN || paired) return jEnd();
    if (restore && !S.result && G === 'spades') {
       
      const added = R.score(S).bags;
      S.result = R.score(S, bags.map((n, i) => (n + 10 - added[i]) % 10));
    }
    const r = S.result || R.score(S, bags); lastHand = r; busy = false;
    if (!restore) {
      S.result = r;
      if (TEAMS) { totals[0] += r.pts[0]; totals[1] += r.pts[1]; bags = r.bags; } else totals = totals.map((x, p) => Math.round((x + r.pts[p]) * 10) / 10);
      if(RO) sheet.push({p:S.chooser,k:S.kind,...r});
      if (BE) sheet.push(r.pts);
      handNo++; dealer = R.next(dealer);
    }
    const over = closes(handNo,totals);
    const result = BE && S.o.deals===1 ? (r.pts[0]>0?'won':r.pts[0]<0?'lost':'draw') : Table.placing(TEAMS ? totals.slice(0,2) : totals,G==='hearts');
    const iWin = result==='won';
    if(day && over) Soli.finish(G,day);
    if (over && !restore && result!=='draw') wins[iWin ? 0 : 1]++;
    save(); render();
    const rows = TEAMS ? [[T.us, r.pts[0], totals[0]], [T.them, r.pts[1], totals[1]]] : SEAT.map((n, p) => [n, r.pts[p], totals[p]]);
    const best = Math.min(...totals), first = G === 'hearts' ? best : Math.max(...totals);
    const recap = exact ? '<p>'+esc(over ? topScore() : S.bids[0] === S.taken[0] ? T.hit : T.miss)+' · '+esc(contract.textContent)+'</p>' : WH ? '<p>' + T.tricks + ' · ' + (S.taken[0]+S.taken[2]) + ' / ' + (S.taken[1]+S.taken[3]) + '</p>' : OH ? '<p>' + T.tricks + ' · ' + S.taken[0] + ' / ' + S.bids[0] + '</p>' : '';
    const bids = OH || G === 'callbreak';  
    const html = RO ? ro.result(S,sheet,totals) : TN ? tn.result(S,r,totals) : BE ? wies.result(S,sheet,totals) : G === 'spades' ? spadesCount(r) : recap + `<table><thead><tr><th></th>${bids ? '<th>'+(exact ? esc(T.tricks) : '')+'</th>' : ''}<th>${esc(T.thisHand)}</th><th>${esc(T.game)}</th></tr></thead><tbody>${rows.map(([n, a, b], p) => `<tr${ahead(over,b,first)}><th>${esc(n)}</th>${bids ? '<td>'+S.taken[p]+'/'+S.bids[p]+'</td>' : ''}<td>${a}</td><td>${b}</td></tr>`).join('')}</tbody></table>${r.moon >= 0 && G === 'hearts' ? `<p>${esc(T.moon.replace('{}', SEAT[r.moon]))}</p>` : ''}`;
    finish(over ? T[result] : T.handEnd, over && iWin, html, over ? T.again : T.next, () => (over ? newMatch() : newHand()));
  }
   
  function spadesCount(r) {
    const teams = r.detail.map(({bid,made},t) => {
      const nil = [t,t+2].filter(p=>!S.bids[p]), contract = (made>=bid ? 10 : -10)*bid;
      const nils = nil.reduce((v,p)=>v+(S.taken[p] ? -100 : 100),0), extras = Math.max(0,made-bid)+nil.reduce((n,p)=>n+S.taken[p],0);
      return [made+'/'+bid,contract,nils,extras,r.pts[t]-contract-nils-extras,r.pts[t],totals[t]];
    });
    const lines = ['Tricks / bid','Bid points',T.nil,T.bags,'10 bags',T.thisHand,T.game].map((n,i) => [n,...teams.map(v=>v[i])]);
    return '<table><thead><tr><th></th><th>'+esc(T.us)+'</th><th>'+esc(T.them)+'</th></tr></thead><tbody>'+
      lines.filter(([,a,b],i) => i<2 || i>4 || a || b).map(([n,a,b]) => '<tr class="'+(n===T.game ? 'sum' : '')+'"><th>'+esc(n)+'</th><td>'+a+'</td><td>'+b+'</td></tr>').join('')+'</tbody></table>';
  }
   
   
  function closingLine(r, low, detail) {
    if (game28 || AT || TP) return [detail,TP && S.winner < 0 ? 0 : 1];
    if (S.king >= 0) return [SEAT[S.king]+' · King!',1];
    if (HR && S.belot >= 0) return [SEAT[S.belot]+' · '+T.belot,1];
    if (DK) return [(r.win < 0 ? [0,1] : [r.win,1-r.win]).map(k => T.sides[k]+' '+r.eyes[k]).join(' · ')+' '+T.eyes+' · '+SEAT[0]+' '+(r.pts[0] > 0 ? '+' : '')+String(r.pts[0]).replace('-','−'),r.win < 0 ? 0 : 1];
    const names = CR ? crNames() : r.pts.length === 2 || S.teams ? [T.us,T.them] : SEAT, pts = PT ? r.cards : S.buried ? r.pts.map((v,p) => p === 2 ? null : v) : r.pts, t = S.taker%2;
    const [line,named] = HandEnd.rank(names,pts,low,TN ? n => tn.points(S,n) : undefined);
     
    const said = r.moon >= 0 ? T.moon.replace('{}',SEAT[r.moon]).replace('#',S.g === 'hearts' ? 26 : 15) : KING ? T.names[S.kind-4] :
      MN ? r.sweep && T.sweep : JASS && r.sweep >= 0 ? T.extra : r.failed && !PIN && T.failed && (Array.isArray(T.failed) ? T.failed[t] : T.failed);
    return [line+(typeof said === 'string' && said.length <= 30 && !said.includes('{') ? ' · '+said : ''),named];
  }
  function finish(title, happy, html, button, go) {
    ended = button === T.again;
    const box2 = $('end'); $('endh').textContent = title; $('endb').innerHTML = html;
    const b = $('endgo'); b.textContent = button; b.onclick = () => { box2.hidden = true; go(); };
    const r = S.result || R.score(S);
    const pts = r.pts, low = G === 'hearts' || FAMILY && S.g !== 'kierki';
    const face = c => AT ? alpineMini(c) : EU && c === 52 ? CardReview.joker(T.benny) : CardReview.mini(col(c),su(c),label(c),NAME[rk(c)],SUIT[su(c)]);
    const hearts = G === 'hearts', penalty = c => su(c) === 1 ? 1 : c === 11 ? 13 : S.o.omnibus && c === 49 ? -10 : 0;
    const detail = $('endb').querySelector('p')?.textContent;
    let [why,named] = stockGame || tute ? [title+' · '+detail,1] : closingLine(r, low, detail);
    if (TP && button === T.again) why = why.split('. ')[0].replace(/\.$/,'');  
    if (treseta) {
      const scores = ended ? totals : pts;
      named = scores[0] !== scores[1];
      why = HandEnd.line([T.us,T.them],scores,named ? +(scores[1]>scores[0]) : -1)+' · '+(ended ? T.game : T.total);
    } else if (!stockGame && !tute && button === T.again && !(S.king >= 0)) why += ' · '+title;
     
     
    const songs = tute ? CardReview.rows(S.declared.map(d=>d.cards),S.declared.map(d=>SEAT[d.p]+' · '+songName(d.suit)),face) : '';
    if (songs) $('endb').insertAdjacentHTML('beforeend',songs);
    const charged = tute ? S.tute ? CardReview.rows(S.hand,SEAT,face) : songs : thirds ? CardReview.rows(S.declared.map(d=>d[1]),S.declared.map(([p,cards])=>SEAT[p]+' · '+T.accusi+' +'+cards.length),face)+
      CardReview.rows([0,1].map(p=>[...S.won[p],...S.won[p+2]].filter(R.value).sort((a,b)=>R.value(b)-R.value(a) || a-b)),[T.us,T.them],face,c=>third(R.value(c))) : AT ? alpineEvidence(face) : hearts ? CardReview.rows(S.won.map(h=>h.filter(penalty)),SEAT,face,penalty) :
      BY && S.high===6 ? CardReview.rows([S.hand[S.taker]],[SEAT[S.taker]],face) : CardReview.rows(S.hand.map((h,p) => p || S.belot >= 0 ? h : []),SEAT,face);
    const value = game28 ? R.value : stockGame || tute ? c=>R.value(S,c) : AT ? [0,2,5].includes(S.kind) ? R.value : null : hearts ? penalty : PIN ? Table.counter : CC ? c=>R.value(S,c) :
      CH ? c=>R.value(c,S.trump) : BY || DK || PT || CR || MN ? R.value :
      JASS ? c=>Table.points(S,c)*(BG && S.trump===4 ? 2 : 1) : null;
    if (FR) $('endb').insertAdjacentHTML('afterbegin','<b>'+esc(contract.textContent)+'</b>');
    if (!AT && !tute) $('endb').insertAdjacentHTML('beforeend',charged);
    $('endb').innerHTML += CardReview.tricks(S.review || [],CR ? [0,1,2,3].map(crSeat) : SEAT,face,
      thirds ? trick=>third(trick.reduce((v,x)=>v+R.value(x[1]),0)) : value ? trick=>trick.reduce((v,x)=>v+value(x[1]),MN ? R.trickValue : 0) : null,hearts || exact || TN || !!game28);
    if (game28) game28.markDecision();
    if (game28 && S.shown) $('endb').querySelectorAll('.reviewCards')[S.shown.trick]?.insertAdjacentHTML('beforebegin',game28.review(S.shown.trick));
    if (TN) tn.review(S,$('endb'));
    if (AT) {
       
      const report=$('endb');
      report.append(...Array.from(report.querySelectorAll('.reviewCards')).reverse());
      report.querySelector('.reviewCards')?.insertAdjacentHTML('beforebegin',charged);
    }
    if (BAT) {
      const d=R.decision(S);
      const cards=d.trick ? CardReview.tricks([d],SEAT,face) : '';
      $('endb').insertAdjacentHTML('afterbegin','<b>'+esc(contractLine(d))+'</b>'+cards);
    }
    const short=button!==T.again;
    const handWin = exact || RW ? S.taken[0]===S.bids[0] : BE ? pts[0]>0 : TP ? S.winner===0 : !pts.every(n => n===pts[0]) && pts[0] === (low ? Math.min(...pts) : Math.max(...pts));
    const matchWin = S.king >= 0 ? S.king === 0 : title === T.won;
    const bidding=BAT && (S.fixed || !S.taker || S.dummy===0);
    const won=short ? (bidding ? pts[0]>0 : handWin) : matchWin;
    Soli.told?.(S.king >= 0 ? !S.king : bidding || DK || BY ? pts[0]>0 : OH ? S.taken[0]===S.bids[0] :
      handWin && (BE || TP || !pts.slice(1).includes(pts[0])));
    if (MN) {
       
       
      box2.querySelector('.fan')?.remove();
      if (won) box2.insertAdjacentHTML('afterbegin','<div class="fan" aria-hidden="true">'+
        S.last.map(([,c],i)=>'<i style="--n:'+i+';--s:'+su(c)+';--r:'+rk(c)+'"></i>').join('')+'</div>');
    }
     
    if (view.pack.signs) why=why.replace(/ ?([♠♥♣♦])\uFE0E?/g,(_,sign)=>' ('+view.suit('♠♥♣♦'.indexOf(sign))+')');
    play?.finish(S);
    if (tute) CardReview.show(T,why,won,charged,short,true);
    else HandEnd.show(T,why,{ won,short,cards:!BE && !RO && !TN && !TP,room:ownPlace(),named });
  }

   
  play?.drag(tapCard,()=>S?.phase==='play');
  board.addEventListener('click', (ev) => { const e = ev.target.closest('.card.mine'); if (e) tapCard(Number(e.dataset.c)); });
  board.addEventListener('keydown', (ev) => { const e = ev.target.closest('.card.mine'); if (e && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); tapCard(Number(e.dataset.c)); } });
  $('hint').onclick = () => {
    if (danish) return whistHint();
    if (game28) return game28.hint();
    if (S?.phase==='bury' && !S.turn) return flash(R.buryChoice(S).map(c=>els[c]));
    if ((brisca || tute) && box && S.pending) return flash([box.querySelector('button')]);
    if (AT) return alpineHint();
    if (TP) return toepHint();
    if(RENT && box) return flash([box.querySelector('[data-bid="'+R.chooseContract(S,0,3)+'"]')]);
    if ((BE || TN) && box) return box.suggest();
    if (RK && S && !busy) wies.hint(S);
    if (CC && box && !S.turn) {
      const b = R.chooseTrump(S,0,3);
      if (b>0) box.querySelector('[data-bid="'+(b-b%10)+'"]').click();
      return flash([box.querySelector((b>0 ? '.strain ' : '')+'[data-bid="'+b+'"]')]);
    }
    if (BY && box) {
      const b=R.chooseBid(S,0,3), id=box.classList.contains('byGames') && b && b!==5 ? b>=10 ? 'tout' : b>5 ? 'solo' : 'ruf' : box.classList.contains('tout') && b>10 ? 'soloTout' : b;
      return flash([box.querySelector('[data-bid="'+id+'"]') || box.querySelector('[data-bid=back]')]);
    }
    if (DK && box) return flash([box.querySelector('[data-bid="'+R.chooseBid(S,0,3)+'"]')]);
    if (CH && box && S.phase==='trump') return flash([box.querySelector('[data-bid="'+R.chooseTrump(S,0,3)+'"]')]);
    if (box && S && !S.turn && !CC && !BY && !DK && !CH && !CR &&
        ['bid','trump','auction','name','select','check'].includes(S.phase)) {
      let bid = TR || S.phase === 'trump' ? R.chooseTrump(S,0,3,totals) : R.chooseBid(S,0,3), also;
      if (EU) {
        const [suit,alone] = bid;
        if (S.up !== 52 && S.passes >= 4 && suit >= 0) {
          const toggle = box.querySelector('[data-bid="alone"]');
          if (alone !== (toggle.getAttribute('aria-pressed') === 'true')) also = toggle;
        }
        bid = alone && S.up !== 52 && S.passes < 4 ? 'alone' : suit;
      }
      if (PIN && S.phase === 'auction' && bid > 0) {
        box.suggest(bid);
        bid = 1;
      }
      if (S.phase === 'bid' && !TR) bid -= R.minBid(S);
      return flash([box.querySelector('[data-bid="'+bid+'"]'), also]);
    }
    if (busy || !S) return;
    if (CR && S.phase === 'bid') return flash([box?.querySelector('[data-bid="'+R.chooseBid(S,0,3)+'"]')]);
    if (S.phase === 'pass' || PIN && S.phase === 'exchange') { picks = PIN ? R.choosePass(S,0,3) : R.choosePass(S,0); render(); return flash([...picks.map(c => els[c]),act]); }
    if (S.phase === 'discard') return flash([els[R.chooseDiscard(S,0,3,totals)[0]]]);
    if (treseta && myTurn() && S.phase === 'play') {
      const [x,y] = geo.at[0];
      const goal = document.createElement('i'); goal.className = 'hintGoal';
      goal.style.cssText = `position:absolute;pointer-events:none;left:${x}px;top:${y}px;width:${geo.cw}px;height:${geo.ch}px;box-sizing:border-box;border:3px solid var(--color-brass);border-radius:6px`;
      board.append(goal);
      goal.animate({opacity:[1,0]},1400).onfinish = () => goal.remove();
      return flash([els[R.choose(S,0,3)]]);
    }
    if (S.phase === 'play' && myTurn()) flash([els[R.choose(S, S.turn, 3, totals)]]);
  };
  $('new').onclick = () => MN && day ? openTable('') : CardReview.confirmNew(T, !ended && S && (S.tricks > 0 || handNo > 0), newMatch);
  const pickLevel = $('opt'); pickLevel.value = String(level); if (pickLevel.selectedIndex < 0) { pickLevel.value = '2'; level = 2; }
  pickLevel.onchange = () => { level = Number(pickLevel.value); if (HR) render(); try { localStorage.setItem(`${shared}-opt`, level); } catch {   } };
  const panel = $('rulesBox');
  if (panel) {
    const fill = () => { panel.innerHTML = `<h2>${esc(T.rules)}</h2>${OPTS.filter(o=>!o.french || pack.cols===13).map((o) => (o.values ? `<label class="opt"><span>${esc(o.label)}${o.note ? `<small>${esc(o.note)}</small>` : ''}</span><select data-o="${o.id}">${o.values.map((v, i) => `<option value="${v}"${String(rules[o.id]) === String(v) ? ' selected' : ''}>${esc(o.names?.[i] ?? v)}</option>`).join('')}</select></label>` : `<label class="opt"><input type="checkbox" data-o="${o.id}"${rules[o.id] ? ' checked' : ''}> <span>${esc(o.label)}${o.note ? `<small>${esc(o.note)}</small>` : ''}</span></label>`)).join('')}<p class="note">${esc(T.rulesNote)}</p><button type="button" class="done">${esc(T.done)}</button>`; };
    const twoOnly = () => { for (const input of panel.querySelectorAll('[data-o="show"],[data-o="open"],[data-o="size"]')) input.disabled = rules.players === 4; };
    $('rules').onclick = () => {
      fill();
      if(day) for(const x of panel.querySelectorAll('[data-o]')) {
        x.disabled=true;
        if(x.type==='checkbox') x.checked=S.o[x.dataset.o];
        else x.value=String(S.o[x.dataset.o]);
      }
      if (paired) twoOnly();
      panel.showModal();
    };
     
    if (paired) panel.addEventListener('close', () => {
      if (rules.players !== 2) return;
      if (thirds) return Computer.seats(2);
      const started = S && !ended && (S.tricks || handNo || S.trick.some(([p])=>!p));
      Computer.changeSeats(2,rules,RKEY,T,started);
    });
    panel.addEventListener('click', (ev) => { if (ev.target === panel || ev.target.closest('.done')) panel.close(); });
    if (TN) panel.addEventListener('close', () => {
      if (!day && !handNo && !S.tricks && S.phase==='bid' &&
          (rules.mode!==S.o.mode || rules.western!==S.o.western)) newMatch();
    });
    panel.addEventListener('change', (ev) => { const o = ev.target.dataset.o; if (!o) return; rules[o] = ev.target.type === 'checkbox' ? ev.target.checked : Number(ev.target.value); if (paired) twoOnly(); if ((stockGame || tute) && rules.players===2) return; try { localStorage.setItem(RKEY, JSON.stringify(rules)); } catch {   } });
  }
  const root = document.documentElement, look = { table: 'green', back: 'red', cards: 'classic' }; try { Object.assign(look, JSON.parse(localStorage.getItem('solicards-look') || '{}')); } catch {   }
  const paint = () => { for (const k in look) root.dataset[k] = look[k]; }; paint();
  const sty = $('sty');
  sty.innerHTML = Object.entries({ table: ['green', 'blue', 'wine', 'night'], back: ['red', 'blue', 'green', 'black'], cards: ['classic', 'holdem', 'four', 'big', 'old'] }).map(([k, v]) => `<div data-row="${k}">${v.map((x) => `<button type="button" class="sw sw-${k}" data-k="${k}" data-v="${x}" aria-label="${k}: ${x}"></button>`).join('')}</div>`).join('');
  sty.onclick = (ev) => { const b = ev.target.closest('button'); if (!b) { if (ev.target === sty) sty.close(); return; } look[b.dataset.k] = b.dataset.v; try { localStorage.setItem('solicards-look', JSON.stringify(look)); } catch {   } paint(); layout(); render(); follow(); };
  dress();
  view.palette(() => {
    dress(); layout(); render();
    if (HR && box) {
      if (S.phase === 'trump') R.options(S).forEach((s,i) => { if (s >= 0) box.querySelectorAll('button')[i].innerHTML = view.text(view.suit(s)+' '+SUIT[s]); });
      else box.querySelector('p').innerHTML = view.text(R.declarations(S.hand[0],S.trump,S.o.prefer).map(hrName).join('\n'));
    }
     
    if (AT && box) R.options(S).forEach((b,i) => { const e = box.querySelectorAll('button')[i]; if (e) e.innerHTML = view.text(alpineName(b)); });
    follow();
  });
  $('style').onclick = () => sty.showModal();

  Computer.undo(() => ({S,totals,bags,handNo,dealer,wins,carry,sheet}),was => {
    gen++; busy=true; ended=calling=false; picks=[]; lastHand=null;
    if (box) { box.remove(); box=null; }
    play?.reset(); EndShow.reset(); arrived([]); tell('');
    $('end').hidden=true; board.closest('.desk').inert=false;
    if (call) { call.textContent=''; call.classList.remove('weis','notice','zvanja','accuso'); }
    if (TP) toepReset();
    ({S,totals,bags,handNo,dealer,wins,carry,sheet}=was);
    matchRules=S.o; play?.restore(Table.setRandom,S);
    if (TR || CR) layout();
    save(); render(); run(next);
  });

   
  let size = [innerWidth, innerHeight];
   
  function follow() {
    if (box) placeBox();
    if (told) tell(told, say.classList.contains('big'), say.classList.contains('waiting'));
  }
  addEventListener('resize', () => { if (innerWidth === size[0] && innerHeight === size[1]) return; size = [innerWidth, innerHeight]; steady = 0; layout(); render(); follow();
  });
  let saved = null; try { saved = JSON.parse(localStorage.getItem(AT ? saveKey : slot()) || 'null'); } catch {   }
  if(exact && $('printHand')) $('printHand').onclick = () => window.print();
  if(TN || TP || BE || exact || RO) {
    if(day && saved?.S?.o?.day!==day) saved=null;
    const resume=()=>location.assign(location.pathname);
    $('day').setAttribute('aria-pressed',String(!!day));
    $('day').onclick=()=>day===Soli.dealDate()?resume():location.assign(location.pathname+'?daily');
    if(day) {
      $('new').textContent=T.resume;
      $('new').onclick=resume;
      T.again=T.resume;
      T.rulesNote=T.dailyRules;
    }
    Soli.challenge(T,null,()=>({started:!!saved,resume:localStorage.getItem(KEY)?resume:null}))(day);
  }
  layout();
  if (MN) {
    if (document.body.classList.contains('embed')) $('day').after(pickLevel);
    else $('day').classList.add('help');
    $('day').onclick = () => openTable(day === Soli.dealDate() ? '' : Soli.dealDate());
    if ($('printHand')) $('printHand').onclick = () => window.print();
    openTable(new URLSearchParams(location.search).has('daily') ? Soli.dealDate() : '');
    requestAnimationFrame(() => requestAnimationFrame(() => board.classList.add('ready')));
    return;
  }
  if (AT) {
    if (today && saved?.S?.day!==today) saved=null;
    alpineDaily(saved);
  }
   
  if (FR && saved?.S?.g === G && saved.S.o) {
    saved.S.o.clockwise ?? (saved.S.o.clockwise = true);
    saved.S.o.shared ?? (saved.S.o.shared = true);
  }
  resumeHand(saved?.S);
  if (replay) {
    dealer=replay.first;
    handNo=replay.round;
    totals=replay.rest.slice(0,4);
    bags=replay.rest.slice(4,6);
    carry=replay.rest[6];
    wins=Object.freeze([0,1].map(i=>saved?.wins?.[i] || 0));  
    matchRules={...rules};
    newHand(true);
  } else if (saved?.S?.g === G || (FAMILY && saved?.S?.g === 'hearts')) { ({ S, totals, bags, handNo, dealer, wins, carry = 0, sheet = [] } = saved); S.collect = null; matchRules = S.o; play?.restore(Table.setRandom,S); if (TR || CR) layout(); if (BY && S.phase==='done') byEnd(!!S.result); else if (CH && S.phase === 'done') chEnd(!!S.result); else if (CR && S.phase === 'done') crEnd(); else if (TR && S.phase === 'done') trEnd(sheet.length > S.handNo); else if (FAMILY && S.phase === 'done') familyEnd(sheet.length > S.handNo); else if ((JASS || EU || PIN || PT || paired) && S.phase === 'done') jEnd(!!S.result); else if (S.phase === 'done') endHand(handNo > S.handNo); else { render(); busy = true; run(next); } } else newMatch();
  function fitHand() {
    if(location.hash || (!Soli.sideways() && innerWidth>760)) return;
    const show=()=>requestAnimationFrame(()=>Soli.show(true));
    const intro=$('daymatch');
    if(intro) intro.addEventListener('close',show,{once:true});
    else if (TN && document.readyState!=='complete') {
       
      addEventListener('pageshow',()=>document.fonts.ready.then(show),{once:true});
    } else show();
  }
  if((RO || TN || TP || BE) && saved && S.phase!=='done') fitHand();
  requestAnimationFrame(() => requestAnimationFrame(() => board.classList.add('ready')));
})();
