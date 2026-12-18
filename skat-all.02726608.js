// Skat (Pagat, international rules). 0..3 are the Buben in trump order,
// then seven cards per suit (Kreuz, Pik, Herz, Karo), A 10 K D 9 8 7.
var Skat = (() => {
  const deck = Array.from({length:32},(_,i) => i), seats = [0,1,2], next = p => (p+1)%3;
  const suit = c => c<4 ? c : Math.floor((c-4)/7), rank = c => c<4 ? 3 : [0,4,1,2,5,6,7][(c-4)%7];
  const eyes = deck.map(c => c<4 ? 2 : [11,10,4,3,0,0,0][(c-4)%7]), sum = a => a.reduce((n,c) => n+eyes[c],0);
  const games = [0,1,2,3,4,5], base = [12,11,10,9,24], fixed = [23,35,46,59];
  const color = games.map(t => deck.map(c => t!==5 && (c<4 || suit(c)===t) ? -1 : suit(c)));
  const order = games.map(t => deck.map(c => t===5 ? suit(c)*8+rank(c) : color[t][c]<0 ? c : 32+c));
  const trumps = base.map((_,t) => deck.filter(c => color[t][c]<0));
  const bids = [...new Set(fixed.concat(...base.map((b,t) => deck.slice(2,trumps[t].length+8).map(n => n*b))))].sort((a,b) => a-b);
  const defaults = {deals:12,seeger:false,ramsch:false};
  let rand = Math.random;
  function shuffle(d) {
    for (let i=d.length-1;i>0;i--) { const j=Math.floor(rand()*(i+1)), c=d[i]; d[i]=d[j]; d[j]=c; }
    return d;
  }
  function start(o={}, dealer=Math.floor(rand()*3), cards=shuffle(deck.slice())) {
    const hand=[[],[],[]], fore=next(dealer), middle=next(fore);
    let i=0, skat;
    for (const n of [3,4,3]) {
      for (const p of [fore,middle,dealer]) hand[p].push(...cards.slice(i,i+=n));
      if (!skat) skat=cards.slice(i,i+=2);
    }
    return {o:{...defaults,...o}, dealer,fore,hand,skat,phase:'bid',turn:middle,hear:fore,ask:middle,
      bid:0,held:[0,0,0],calls:['','',''],solo:-1,blind:false,t:4,ann:0,trick:[],history:[],voids:[0,0,0],points:[0,0,0],taken:[0,0,0]};
  }
  const offer = s => s.turn===s.hear && s.bid ? s.bid : bids[bids.indexOf(s.bid)+1];
  function bid(s,yes) {
    const p=s.turn, answer=p===s.hear && s.bid>0, n=offer(s);
    if (yes && !n) throw Error('Reizwert');
    s.calls[p]=yes ? answer ? 'Ja '+n : String(n) : 'Passe';
    if (yes) {
      s.bid=s.held[p]=n;
      if (s.ask!==s.hear) { s.turn=answer ? s.ask : s.hear; return; }
    } else {
      const first=s.ask!==s.dealer && s.ask!==s.hear;
      if (answer) s.hear=s.ask;
      if (first) { s.turn=s.ask=s.dealer; return; }
      if (!s.bid && s.ask===s.dealer) { s.turn=s.ask=s.fore; return; }
    }
    if (!s.bid) { s.phase=s.o.ramsch ? 'play' : 'done'; s.turn=s.fore; return; }
    s.phase='take'; s.turn=s.solo=s.hear;
  }
  function take(s,blind) {
    s.blind=blind;
    if (!blind) { s.hand[s.solo].push(...s.skat); s.skat=[]; }
    s.phase=blind ? 'declare' : 'press';
  }
  function press(s,pair) {
    const h=s.hand[s.solo];
    if (pair.length!==2 || pair[0]===pair[1] || !pair.every(c => h.includes(c))) throw Error('Skat');
    s.skat=pair.slice(); s.hand[s.solo]=h.filter(c => !pair.includes(c)); s.phase='declare';
  }
  const allowed = (s,t,a) => t===5 ? (a===0 || a===3) && fixed[+s.blind+2*(a===3)]>=s.bid :
    base[t] && (!a || s.blind && a>=1 && a<=3);
  function declare(s,t,ann=0) {
    if (!allowed(s,t,ann)) throw Error('Ansage');
    Object.assign(s,{t,ann,phase:'play',turn:s.fore});
  }
  function legal(s,p=s.turn) {
    const h=s.hand[p], f=color[s.t];
    if (!s.trick.length) return h.slice();
    const a=h.filter(c => f[c]===f[s.trick[0][1]]);
    return a.length ? a : h.slice();
  }
  const beats = (t,c,b) => color[t][c]===color[t][b] ? order[t][c]<order[t][b] : color[t][c]===-1;
  function play(s,c) {
    const p=s.turn, h=s.hand[p], f=color[s.t];
    if (!legal(s).includes(c)) throw Error('Bedienen');
    if (s.trick.length && f[c]!==f[s.trick[0][1]]) s.voids[p]|=1<<(1+f[s.trick[0][1]]);
    h.splice(h.indexOf(c),1); s.trick.push([p,c]); s.turn=next(p);
    if (s.trick.length<3) return -1;
    const w=s.trick.reduce((a,b) => beats(s.t,b[1],a[1]) ? b : a)[0];
    for (const [,x] of s.trick) s.points[w]+=eyes[x];
    s.taken[w]++; s.history.push(s.trick); s.trick=[]; s.turn=w;
    if (s.history.length===10 || s.t===5 && w===s.solo) s.phase='done';
    return w;
  }

  function spitzen(h,t) {
    const top=h.includes(0), i=trumps[t].findIndex(c => h.includes(c)!==top);
    return (top ? 1 : -1)*(i<0 ? trumps[t].length : i);
  }
  function value(t,m,blind,a,pts=61,k=5) {
    if (t===5) return {value:fixed[+blind+2*(a===3)],steps:[]};
    const steps=['Spiel'];
    if (blind) steps.push('Hand');
    if (a || pts>=90 || pts<=30) steps.push('Schneider');
    if (a) steps.push('angesagt');
    if (a>=2 || k===10 || !k) steps.push('Schwarz');
    if (a>=2) steps.push('angesagt');
    if (a===3) steps.push('Ouvert');
    return {m,steps,value:(Math.abs(m)+steps.length)*base[t]};
  }
  function settle(s,m,pts,k) {
    const {t,ann,solo}=s, r=value(t,m,s.blind,ann,pts,k), over=r.value<s.bid;
    const win=!over && (t===5 ? !k : ann>=2 ? k===10 : pts>=(ann ? 90 : 61));
    const cost=over ? Math.ceil(s.bid/base[t])*base[t] : r.value, raw=win ? cost : -2*cost;
    const delta=seats.map(p => p===solo ? raw+(s.o.seeger ? win ? 50 : -50 : 0) : s.o.seeger && !win ? 40 : 0);
    return {...r,pts,k,over,win,cost,raw,delta};
  }
  function ramsch(points,taken) {
    const high=Math.max(...points), through=taken.indexOf(10);
    return points.map((n,p) => through>=0 ? p===through ? 120 : 0 : n!==high || high===40 ? 0 : -high*(taken.includes(0) ? 2 : 1));
  }
  function score(s) {
    if (s.solo<0) {
      if (!s.o.ramsch) return {delta:[0,0,0]};
      const points=s.points.slice(); points[s.turn]+=sum(s.skat);
      return {points,delta:ramsch(points,s.taken)};
    }
    const p=s.solo,h=s.skat.concat(s.history.flat().filter(x => x[0]===p).map(x => x[1]));
    return settle(s,s.t===5 ? 0 : spitzen(h,s.t),s.points[p]+sum(s.skat),s.taken[p]);
  }

  // Players. Only the acting hand, public plays, ouvert and known discards
  // cross this boundary. In particular even the soloist cannot see a Hand skat.
  function view(s,p) {
    const {fore,t,ann,blind,solo,held,bid,voids,points,taken,trick,history}=s;
    return {p,h:s.hand[p],open:ann===3 && solo!==p ? s.hand[solo] : null,
      bury:p===solo && !blind && (s.phase==='play' || s.phase==='declare') ? s.skat : null,
      fore,t,ann,blind,solo,held,bid,voids,points,taken,trick,history};
  }
  const unseen = h => deck.filter(c => !h.includes(c));
  function best(a,fn) {
    let v=-Infinity, pick;
    for (const x of a) { const n=fn(x); if (n>v) { v=n; pick=x; } }
    return pick;
  }
  // Estimate tricks from trump length, sure entries and protected tens.
  function strength(h,t) {
    if (t===5) {
      let holes=0;
      for (let s=0;s<4;s++) {
        const a=h.filter(c => suit(c)===s).map(rank).sort((x,y) => y-x);
        for (let i=0;i<a.length;i++) holes+=Math.max(0,7-i*2-a[i]);
      }
      return 10-holes*1.6;
    }
    let n=0,j=0;
    for (const c of h) {
      if (c<4) { j++; n+=1.55-c*.19; }
      else if (color[t][c]<0) n+=1+eyes[c]*.04;
      else if (eyes[c]===11) n+=1.55;
      else if (eyes[c]===10) n+=h.includes(c-1) ? 1.4 : h.some(x => x!==c && color[t][x]===suit(c)) ? .55 : .12;
    }
    return n+(t===4 ? j*.38-1 : 0);
  }
  function bury(h,t) {
    const f=color[t], a=h.slice(), pair=[];
    for (let i=0;i<2;i++) {
      const c=best(a,x => {
        if (t===5) return strength(a.filter(y => x!==y),5);
        if (f[x]<0) return -40+order[t][x]/32;
        const lone=!a.some(y => x!==y && f[x]===f[y]);
        return (eyes[x]===11 ? -15 : eyes[x]===10 && a.includes(x-1) ? -6 : eyes[x])+(lone ? 6 : 0);
      });
      pair.push(c); a.splice(a.indexOf(c),1);
    }
    return pair;
  }
  // One policy is shared by the fast player and the simulated deals.
  // Lead long through the soloist, short to partner. Smear on partner's winner.
  function policy(h,t,p,d,n,b,w,pot,lead) {
    const f=color[t], partner=w!==d && p!==d && d>=0;
    let score=-Infinity,pick=-1,follow=false;
    for (const c of h) {
      const same=n && f[c]===f[lead];
      if (same && !follow) { follow=true; score=-Infinity; }
      if (!same && follow) continue;
      const tr=f[c]<0, val=eyes[c], high=t===5 ? 7-rank(c) : tr ? 12-trumps[t].indexOf(c) : 7-(c-4)%7;
      let v;
      if (t===5 || d<0) {
        const wantLow=d<0 || p===d, win=n && beats(t,c,b);
        v=!n ? -high : wantLow ? win ? -20-high : 20+high+val : w===d && !win ? 30+high : -high;
      } else if (!n) {
        let len=0;
        for (const x of h) if (f[x]===f[c]) len++;
        v=tr ? p===d ? 14+high : -high :
          (val===11 ? 14 : val===10 ? -5 : 6-val)+(p===d ? 0 : next(p)===d ? len : -len);
      } else if (partner && (n===2 || f[b]<0 || eyes[b]===11)) v=val*2-high*.2;
      else if (beats(t,c,b)) v=(tr && !same && pot<4 ? 1 : 20)+(n===2 ? val-high*.35 : high);
      else v=-val-high*.25;
      if (v>score) { score=v; pick=c; }
    }
    return pick;
  }
  function current(t,trick) {
    let b=-1,w=-1,pot=0;
    for (const [q,c] of trick) { pot+=eyes[c]; if (b<0 || beats(t,c,b)) { b=c; w=q; } }
    return {b,w,pot};
  }
  // Roll out one candidate on a copy. Follow the led suit even after a cut.
  function rollout(hands,t,d,p,pts,k,trick=[],first=-1) {
    const a=hands.map(h => h.slice());
    let {b,w,pot}=current(t,trick), n=trick.length, lead=n ? trick[0][1] : -1;
    while (a[p].length) {
      const h=a[p], c=first>=0 ? first : policy(h,t,p,d,n,b,w,pot,lead);
      first=-1; h.splice(h.indexOf(c),1); pot+=eyes[c];
      if (!n) lead=c;
      if (!n || beats(t,c,b)) { w=p; b=c; }
      if (++n===3) {
        if (d<0) { pts[w]+=pot; k[w]++; }
        else if (w===d) { pts+=pot; k++; if (t===5) break; }
        p=w; pot=n=0;
      } else p=next(p);
    }
    return {pts,k,last:w};
  }

  function limit(v,level) {
    const {h,p,fore}=v, t=best(games,x => strength(h,x)), m=t===5 ? 0 : spitzen(h,t);
    if (level<3) return strength(h,t)<(level===1 ? 6 : 7.6) ? 0 : value(t,m,false,0).value;
    // Use identical samples at every bid. A bad find can shorten a run of
    // missing matadors, so count wins separately for each possible ceiling.
    const pool=unseen(h), a=[[],[],[]], trials=40, wins=new Map();
    for (let i=0;i<trials;i++) {
      shuffle(pool);
      const full=h.concat(pool[0],pool[1]), pair=bury(full,t);
      a[p]=full.filter(c => !pair.includes(c)); a[next(p)]=pool.slice(2,12); a[next(next(p))]=pool.slice(12);
      const {pts,k}=rollout(a,t,p,fore,sum(pair),0);
      if (t===5 ? k : pts<61) continue;
      const n=value(t,t===5 ? 0 : spitzen(full,t),false,0,pts,k).value;
      wins.set(n,(wins.get(n)||0)+1);
    }
    let total=0;
    for (const n of [...wins.keys()].sort((a,b) => b-a)) {
      total+=wins.get(n);
      if (total>=trials*.68) return n;
    }
    return 0;
  }
  function plans(v,level) {
    const {h,p,bid,fore,blind}=v, full=v.bury ? h.concat(v.bury) : h;
    const pool=unseen(full), a=[[],[],[]], choices=[];
    for (const t of games) {
      if (t===5 && bid>(blind ? 59 : 46)) continue;
      const pair=h.length===12 ? bury(h,t) : v.bury || [], keep=h.filter(c => !pair.includes(c));
      const m=t===5 ? 0 : spitzen(full,t), ann=t===5 && bid>(blind ? 35 : 23) ? 3 : 0;
      const n=value(t,m,blind,ann).value;
      let score=strength(keep,t)+(n<bid ? -4 : 0);
      if (level===3) {
        a[p]=keep; score=0;
        for (let i=0;i<24;i++) {
          shuffle(pool); a[next(p)]=pool.slice(0,10); a[next(next(p))]=pool.slice(10,20);
          const skat=blind ? pool.slice(20) : pair;
          const {pts,k}=rollout(a,t,p,fore,sum(skat),0);
          const val=value(t,blind && t!==5 ? spitzen(h.concat(skat),t) : m,blind,ann,pts,k).value;
          score+=val>=bid && (t===5 ? !k : pts>=61) ? val : -2*Math.max(val,bid);
        }
      }
      choices.push({t,ann,pair,score});
    }
    return best(choices,x => x.score);
  }

  // Partition unseen cards by which seats could still hold them. Excess
  // forced cards must be in the skat. Weight feasible deals by the auction.
  function sampler(v) {
    const {p,t,solo,open,voids,held,history,trick,h,bury}=v, f=color[t];
    const seen=history.flat().concat(trick), a=next(p), b=next(a);
    const size=q => 10-history.length-Number(trick.some(x => x[0]===q));
    const groups=[[],[],[],[]], known=h.concat(open||[],bury||[],seen.map(x => x[1]));
    const can=(q,c) => !(open && q===solo || voids[q] & (1<<(1+f[c])));
    for (const c of unseen(known)) groups[+can(a,c)+2*can(b,c)].push(c);
    return () => {
      const hands=[[],[],[]], skat=groups[0].slice(), free=shuffle(groups[3].slice());
      hands[p]=h;
      for (const q of [a,b]) {
        if (open && q===solo) { hands[q]=open; continue; }
        const forced=shuffle(groups[q===a ? 1 : 2].slice());
        while (forced.length>size(q)) skat.push(forced.pop());
        hands[q]=forced;
      }
      // Randomly place any remaining unknown discards, including cards
      // playable by just one opponent.
      while (!bury && skat.length<2) {
        const sets=[free,hands[a],hands[b]].filter(x => x!==open && x.length);
        let i=Math.floor(rand()*sets.reduce((n,x) => n+x.length,0));
        for (const x of sets) { if (i<x.length) { skat.push(x.pop()); break; } i-=x.length; }
      }
      let weight=1;
      for (const q of [a,b]) {
        const cards=hands[q];
        while (cards.length<size(q)) cards.push(free.pop());
        if (cards===open) continue;
        for (const c of cards) {
          if (q===solo && t!==5 && f[c]<0) weight*=1.65;
          if (held[q] && (c<4 || eyes[c]===11)) weight*=1+Math.min(held[q],60)/200;
        }
      }
      return {hands,skat:bury||skat,weight};
    };
  }
  function choose(v,level) {
    const {p,t,h,solo:d,trick,history,points,taken,bid,ann,blind}=v, f=color[t];
    const lead=trick[0]?.[1], same=h.filter(c => f[c]===f[lead]), moves=same.length ? same : h;
    if (moves.length===1) return moves[0];
    const {b,w,pot}=current(t,trick);
    if (level===1) return moves[Math.floor(rand()*moves.length)];
    const quick=policy(h,t,p,d,trick.length,b,w,pot,lead);
    if (level===2) return quick;
    const sample=sampler(v), scores=Array(32).fill(0);
    const past=history.flat().concat(trick).filter(x => x[0]===d).map(x => x[1]);
    for (let i=0;i<24;i++) {
      const {hands,skat,weight}=sample();
      if (d<0) {
        for (const c of moves) {
          const r=rollout(hands,t,d,p,points.slice(),taken.slice(),trick,c);
          r.pts[r.last]+=sum(skat);
          scores[c]+=ramsch(r.pts,r.k)[p];
        }
        continue;
      }
      const pts=points[d]+sum(skat);
      const m=t===5 ? 0 : spitzen(hands[d].concat(past,skat),t);
      for (const c of moves) {
        const r=rollout(hands,t,d,p,pts,taken[d],trick,c);
        const n=value(t,m,blind,ann,r.pts,r.k).value;
        const win=n>=bid && (t===5 ? !r.k : ann>=2 ? r.k===10 : r.pts>=(ann ? 90 : 61));
        scores[c]+=weight*((win ? 90 : -90)+(t===5 ? 0 : r.pts+(win ? n : -n)*.4));
      }
    }
    return best([quick,...moves],c => scores[c]*(d<0 || p===d ? 1 : -1));
  }
  function decide(s,level,cache={}) {
    const v=view(s,s.turn);
    switch (s.phase) {
      case 'bid': return !!offer(s) && offer(s)<=(cache.limit??=limit(v,level));
      case 'take': return level===3 && strength(v.h,4)>=11 && value(4,spitzen(v.h,4),true,0).value>=v.bid;
      case 'press': return (cache.plan=plans(v,level)).pair;
      case 'declare': return cache.plan || plans(v,level);
      case 'play': return choose(v,level);
    }
  }
  function move(s,x) {
    switch (s.phase) {
      case 'bid': return bid(s,x);
      case 'take': return take(s,x);
      case 'press': return press(s,x);
      case 'declare': return declare(s,x.t,x.ann);
      case 'play': return play(s,x);
    }
  }
  return {deck,seats,next,suit,rank,color,order,trumps,eyes,sum,games,bids,base,defaults,start,offer,bid,take,press,allowed,declare,
    legal,beats,play,spitzen,value,settle,ramsch,score,view,sampler,limit,decide,move,random:f => rand=f};
})();
if (typeof module!=='undefined') module.exports=Skat;
// The rules keep their card ids and plain text suit signs, including in saved deals.
// Choose pictures and translate the signs only when displaying them.
function deckView(cfg) {
  const localStorage = Soli.store;
  const decks = cfg.decks?.length ? cfg.decks : [{cols:13,ratio:1.454}], key = 'solicards-deck-' + document.documentElement.lang;
  let pack = decks.find(d => d.id === localStorage.getItem(key)) || decks[0];
  const board = document.getElementById('board'), end = document.getElementById('end');
  const style = document.getElementById('sty'), root = document.documentElement;
  const symbols = ['♠︎','♥︎','♣︎','♦︎'];
  const suit = s => (pack.suitNames || pack.suits || symbols)[s];
  const escape = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
  function text(s) {
    const plain = escape(s ?? '');
    if (!pack.signs) return plain;
    return plain.replace(/[♠♥♣♦]\uFE0E?/g, sign => {
      const i = '♠♥♣♦'.indexOf(sign[0]);
      const name = escape(suit(i));
      const description = plain.includes(name) ? 'aria-hidden="true"' : `role="img" aria-label="${name}"`;
      return `<span class="suit-sign" ${description} style="--s:${i}"></span>`;
    });
  }
  function label(r,s) {
    const rank = pack.ranks[r], name = pack.suits[s];
    if (pack.order === 'sr') return [name, pack.lower === false ? rank : rank.toLocaleLowerCase(root.lang)].join(pack.join ?? ' ');
    return [rank, pack.of, name].filter(Boolean).join(' ');
  }
  function face(element, rank, sign) {
    const mark = text(sign);
    element.querySelector('b').textContent = rank;
    element.querySelector('u').innerHTML = mark;
    element.querySelector('em').innerHTML = element.classList.contains('pic') ? escape(rank) : mark;
  }
  function choose(d) {
    pack = d;
    try { localStorage.setItem(key,d.id); } catch { /* private window */ }
  }
  function dress() {
    root.style.setProperty('--back', `url(${pack.back || '/img/back.svg'})`);
    for (const e of [board,end,style]) {
      e.style.setProperty('--ratio',pack.ratio);
      e.style.setProperty('--cols',pack.cols);
      if (pack.signs) e.style.setProperty('--signs', `url(/img/${pack.signs}.svg)`);
      else e.style.removeProperty('--signs');
    }
    style.classList.toggle('indexed',!!pack.small);
    if (pack.small) {
      style.style.setProperty('--classic', `url(${pack.src})`);
      style.style.setProperty('--large', `url(${pack.small})`);
    }
    for (const b of style.querySelectorAll('[data-deck]')) b.setAttribute('aria-pressed', b.dataset.deck === pack.id);
    // The German instructions use different nouns and articles for the two packs.
    for (const e of document.querySelectorAll('[data-deck-copy]')) {
      e.dataset.original ??= e.textContent;
      e.textContent = cfg.deckCopy?.[pack.signs]?.[e.dataset.deckCopy] || e.dataset.original;
    }
  }
  function source(cw) {
    const small = pack.small && (cw < 84 || innerWidth <= 900 || root.dataset.cards === 'big');
    if (pack.letters && innerWidth <= 900) return pack.src.replace('.webp','-s.webp');
    return small ? pack.small : pack.src;
  }
  function layout(cw, jumbo) {
    const src = source(cw);
    for (const e of [board,end]) {
      if (src && (!pack.letters || pack !== decks[0])) e.style.setProperty('--deck', `url(${src})`);
      else e.style.removeProperty('--deck');
    }
    board.classList.toggle('jumbo', !pack.small && jumbo);
  }
  function palette(change) {
    if (decks.length < 2 || !decks.some(d => d.signs)) return;
    const row = document.createElement('div');
    row.className = 'deck-choices';
    for (const d of decks) {
      const button = document.createElement('button');
      button.type = 'button'; button.dataset.deck = d.id;
      button.setAttribute('aria-pressed',pack === d);
      button.innerHTML = `<i class="mini" style="--deck:url(${d.src || '/img/cards.webp'});--cols:${d.cols};--ratio:${d.ratio};--r:0;--s:1"></i>${escape(d.name)}`;
      button.onclick = ev => { ev.stopPropagation(); choose(d); change(d); };
      row.append(button);
    }
    style.prepend(row);
  }
  return { get pack() { return pack; }, decks, symbols, suit, text, label, face, choose, dress, source, layout, palette };
}
// Three seats, clockwise from the bottom. Save at each decision, including
// the last trick and the signed entries on the scoresheet.
(() => {
  const $=id => document.getElementById(id), cfg=JSON.parse($('cfg').textContent), T=cfg.t, R=Skat, view=deckView(cfg);
  const board=$('board'), KEY='solicards-skat', RKEY=KEY+'-rules', OPTS=cfg.options;
  const read=(k,d) => { try { return JSON.parse(Soli.store.getItem(k))??d; } catch { return d; } };
  const write=(k,v) => { try { Soli.store.setItem(k,JSON.stringify(v)); } catch { /* private window */ } };
  const rules={...R.defaults,...read(RKEY,{})}, quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const name=p => T.names[p], signed=n => n>0 ? '+'+n : String(n), esc=s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;');
  const saved=read(KEY,{});
  let S=saved.S||R.start(rules), sheet=saved.sheet||[], level=read(KEY+'-opt',2), cache=[{},{},{}];
  let picks=[], game=-1, collect=false, timer, hint, message='';
  const save=() => write(KEY,{S,sheet});
  const totals=() => R.seats.map(p => sheet.reduce((v,r) => v+r.delta[p],0));
  const add=(tag,cls) => { const e=document.createElement(tag); e.className=cls; board.append(e); return e; };
  const tags=R.seats.map(() => add('span','tag')), box=add('div','pick'), call=add('div','sk-call');
  call.setAttribute('role','status'); box.setAttribute('aria-live','polite');
  const rows=[2,0,1,3], su=c => rows[R.suit(c)], rk=c => [0,12,11,10,9,8,7,6][R.rank(c)];
  const label=c => view.label(rk(c),su(c));
  const gameName=t => t<4 ? view.suit(rows[t]) : T.games[t];
  // Keep the original contract titles on disk so older lists switch decks too.
  function displayTitle(title) {
    const [first,...rest]=title.split(' '), t=T.games.indexOf(first);
    return t<0 ? title : [gameName(t),...rest].join(' ');
  }
  const cards=R.deck.map(c => {
    const e=add('div','card'+(su(c)%2 ? ' red' : '')+(rk(c)>9 ? ' pic' : ''));
    e.dataset.c=c;
    e.innerHTML='<i class="face" style="--s:'+su(c)+';--r:'+rk(c)+'"><b></b><u></u><em></em></i><i class="back"></i>';
    e.onclick=() => tap(c);
    e.onkeydown=ev => { if (ev.key==='Enter'||ev.key===' ') { ev.preventDefault(); tap(c); } };
    return e;
  });
  function dress() {
    view.dress();
    cards.forEach((e,c) => {
      const col=rk(c), rank=view.pack.indices?.[col] ?? (col>=10 ? view.pack.letters[col-10] : col ? col+1 : 'A');
      view.face(e,rank,view.symbols[su(c)]);
    });
  }
  const position=p => T.positions[(p+3-S.fore)%3];
  function contract(t=S.t,a=S.ann) {
    if (t===5) return 'Null'+(a ? ' Ouvert' : '')+(S.blind ? ' Hand' : '');
    if (a===3) return T.games[t]+' Ouvert';
    return T.games[t]+(S.blind ? ' Hand' : '')+(a ? ' '+T.ann[a] : '');
  }
  function estimate(t,a) {
    // Don't reveal the skat or a computer's matadors. Give the public
    // minimum for opponents and the soloist's provisional value for Hand.
    const known=S.solo===0 && t!==5;
    const h=known && S.hand[0].concat(S.blind ? [] : S.skat,S.history.flat().concat(S.trick).filter(x => !x[0]).map(x => x[1]));
    const m=known ? R.spitzen(h,t) : 1;
    return R.value(t,m,S.blind,a).value;
  }
  const action=(id,text,off=false) => '<button data-a="'+id+'"'+(off ? ' disabled' : '')+'>'+text+'</button>';
  function ask() {
    const title=s => '<p>'+s+'</p>';
    if (S.phase==='bid') {
      const n=R.offer(S), hear=S.hear===0 && S.bid;
      const limit=level<3 ? R.limit(R.view(S,0),2) : 0;
      const line=hear ? name(S.ask)+' reizt '+n+'. Hältst du?' : !n ? 'Höchster Reizwert' : S.ask===S.hear ? 'Beide passen. Spielst du?' : 'Du reizt gegen '+name(S.hear);
      return title(line)+(level<3 ? '<span>'+(n && n<=limit ? 'Tipp · Bis '+limit+' reizen' : 'Tipp · Lieber passen')+'</span>' : '')+
        (n ? action('yes',hear ? 'Ja' : n) : '')+action('pass','Passe');
    }
    if (S.phase==='take') return title('Reizwert '+S.bid)+action('take','Skat aufnehmen')+action('hand','Hand');
    if (S.phase==='press') return title('Wähl zwei Karten zum Drücken')+'<span>Aufgenommen · '+S.found.map(label).join(' und ')+'</span>'+action('press','Drücken',picks.length!==2);
    if (S.phase!=='declare') return '';
    const n=(t,a) => '<i>'+(S.blind && t!==5 ? '≈' : '')+estimate(t,a)+'</i>', btn=(t,a,text) => action('ann'+a,text+' '+n(t,a),!R.allowed(S,t,a));
    if (game<0) return title('Was spielst du bei '+S.bid+'?')+R.games.map(t =>
      action('game'+t,gameName(t)+' '+n(t,0),!R.allowed(S,t,0))).join('')+btn(5,3,'Null Ouvert');
    return title(gameName(game)+' Hand bei '+S.bid)+T.ann.map((x,a) => btn(game,a,x)).join('')+action('back','Zurück');
  }
  function render() {
    const W=board.clientWidth, cx=W/2, room=Soli.height()-board.getBoundingClientRect().top-scrollY-72;
    const H=Math.max(516,Math.min(room,696)), narrow=W<650, split=narrow && S.hand[0].length>6;
    const cols=narrow ? 6 : S.phase==='press' ? 12 : 10;
    const cw=Math.min(104,(W-10)/cols-4,(H-178)/(narrow ? 5.7 : S.ann===3 ? 5.6 : 4.65)), ch=cw*view.pack.ratio;
    const open=S.ann===3 && S.solo>0, top=open ? ch+8 : ch*.52, low=H-ch-5-(split ? ch+5 : 0);
    const cy=(top+low)/2-12, play=S.phase==='play'||collect, me=!collect && !S.turn && S.phase!=='done';
    board.style.height=H+'px'; board.style.setProperty('--cw',cw+'px'); board.style.setProperty('--ch',ch+'px');
    view.layout(cw,cw<84 || look.cards==='big');
    board.dataset.turn=me ? 'me' : ''; board.dataset.phase=S.phase;
    const legal=me && play ? R.legal(S) : [], put=new Map();
    function row(h,x,y,width,up,z,scale=1) {
      const step=Math.min(cw+4,(width-cw*scale)/Math.max(1,h.length-1));
      const a=up ? [...h].sort((a,b) => R.order[S.t][a]-R.order[S.t][b]) : h;
      a.forEach((c,i) => put.set(c,[x-cw/2+(i-(a.length-1)/2)*step,y-(picks.includes(c) ? narrow ? 3 : 15 : 0),up,z+i,scale]));
    }
    if (split) {
      const mine=[...S.hand[0]].sort((a,b) => R.order[S.t][a]-R.order[S.t][b]), cut=Math.ceil(mine.length/2);
      row(mine.slice(0,cut),cx,low,W-10,true,300);
      row(mine.slice(cut),cx,low+ch+5,W-10,true,320);
    } else row(S.hand[0],cx,low,W-10,true,300);
    for (const p of [1,2]) {
      const up=open && S.solo===p, x=W*(p===1 ? .25 : .75);
      if (up) row(S.hand[p],cx,4,W-10,true,100);
      else if (!open) row(S.hand[p],x,top-ch,Math.min(W*.43,cw*3.5),false,100);
    }
    if (S.phase==='bid'||S.phase==='take') row(S.skat,cx,top+29,2*cw,false,200,.76);
    const trick=collect ? S.history.at(-1) : S.trick;
    for (const [p,c] of trick) put.set(c,[cx-cw/2+[0,-1.06,1.06][p]*cw,cy-ch*(p ? .84 : .18),true,400,1]);
    cards.forEach((e,c) => {
      const pos=put.get(c); e.hidden=!pos;
      if (!pos) return;
      const [x,y,face,z,k]=pos, mine=z>=300 && z<400 && me && (play || S.phase==='press');
      e.style.transform='translate('+x+'px,'+y+'px) scale('+k+')'; e.style.zIndex=z;
      e.classList.toggle('exposed',open && z<200 && narrow);
      e.classList.toggle('up',face); e.classList.toggle('mine',mine); e.classList.toggle('sel',picks.includes(c));
      e.classList.toggle('no',mine && play && !legal.includes(c));
      e.setAttribute('aria-label',face ? label(c) : 'Verdeckt'); e.tabIndex=mine ? 0 : -1;
      e.setAttribute('role',mine ? 'button' : 'img');
    });
    tags.forEach((e,p) => {
      e.style.left=(p ? W*(p===1 ? .25 : .75) : cx)+'px'; e.style.top=(p ? top+17 : low-23)+'px';
      e.hidden=!p && S.phase==='press';
      e.classList.toggle('on',S.turn===p && !collect);
      const note=play ? S.t===5 ? S.taken[p]+(S.taken[p]===1 ? ' Stich' : ' Stiche') : S.points[p]+(S.points[p]===1 ? ' Auge' : ' Augen') : S.phase==='bid' && S.calls[p] || position(p);
      e.textContent=name(p)+' · '+note;
    });
    const text=me ? ask() : '';
    box.hidden=!text; box.innerHTML=text;
    box.style.top=((top+low)/2+(['bid','take'].includes(S.phase) ? ch*.43 : 0))+'px';
    call.style.bottom=(H-low+42)+'px';
    if (play) {
      const n=S.t===5 ? '' : S.solo ? 'ab ' : S.blind ? 'ca. ' : '';
      call.textContent=S.solo<0 ? 'Ramsch' : name(S.solo)+' · '+displayTitle(contract())+' · '+n+estimate(S.t,S.ann)+' · gereizt '+S.bid;
      if (message) tags[0].textContent=message;
    } else call.textContent=text ? '' : name(S.turn)+(S.phase==='bid' ? ' reizt' : S.phase==='done' ? '' : ' · Reizwert '+S.bid);
    $('scoreline').innerHTML='<span>Spiel '+(sheet.length+1)+' / '+S.o.deals+'</span>'+totals().map((n,p) => '<span>'+name(p)+' <b>'+n+'</b></span>').join('');
  }
  function finish() {
    const r=R.score(S), p=S.solo, nullGame=S.t===5;
    const title=p<0 ? S.o.ramsch ? 'Ramsch' : 'Eingepasst' : contract();
    const line=p<0 ? '' : name(p)+' · '+displayTitle(title)+' · '+signed(r.raw);
    if (!S.listed) {
      sheet.push({title,delta:r.delta}); S.listed=true; save();
    }
    const total=totals(), over=sheet.length===S.o.deals, high=Math.max(...total), winner=total.indexOf(high);
    const heading=total.lastIndexOf(high)!==winner ? T.draw : winner===0 ? 'Du gewinnst die Liste' : name(winner)+' gewinnt die Liste';
    let html='';
    if (p>=0) {
      const steps=r.steps.map((x,i) => x+' '+(Math.abs(r.m)+i+1));
      const calc=nullGame ? title+' zählt '+r.value : (r.m>0 ? 'mit ' : 'ohne ')+Math.abs(r.m)+', '+steps.join(', ')+', mal '+R.base[S.t]+' = '+r.value;
      html='<p>'+line+'</p><div>'+r.k+(r.k===1 ? ' Stich' : ' Stiche')+(nullGame ? '' : ' · '+r.pts+(r.pts===1 ? ' Auge' : ' Augen'))+' · gereizt '+S.bid+'</div>'+
        '<p class="calc">'+calc+'</p>'+(r.over ? '<div>Überreizt · '+r.cost+' zählt doppelt</div>' : '')+
        (S.o.seeger ? '<div>Seeger-Fabian · '+(r.win ? '+50' : '−50 · Gegenspieler je +40')+'</div>' : '');
    } else if (r.points) html='<p>'+r.points.map((x,i) => name(i)+' '+x).join(' · ')+' Augen</p>';
    if (S.history.length) html+='<div>Im Skat · '+S.skat.map(label).join(', ')+'</div>';
    const row=(x,a,cls='') => '<tr class="'+cls+'"><th>'+esc(x)+'</th>'+a.map(n => '<td>'+signed(n)+'</td>').join('')+'</tr>';
    const list=sheet.map((x,i) => row((i+1)+'. '+displayTitle(x.title),x.delta)).join('');
    $('endh').textContent=over ? heading : p<0 ? title : (p===0)===r.win ? 'Gewonnen' : 'Verloren';
    $('endb').innerHTML=html+'<div class="sk-list"><table><thead><tr><th>Liste</th>'+T.names.map(n => '<th>'+n+'</th>').join('')+
      '</tr></thead><tbody>'+list+'</tbody><tfoot>'+row('Gesamt',total,'sum')+'</tfoot></table></div>';
    $('endgo').textContent=over ? 'Neue Liste' : 'Nächstes Spiel';
    $('endgo').onclick=() => start(over);
    $('end').hidden=false;
    const listBox=$('endb').querySelector('.sk-list'), rows=listBox.querySelectorAll('tbody tr');
    for (const tr of rows) {
      const height=listBox.scrollHeight-tr.offsetTop+rows[0].offsetTop;
      if (height<=listBox.clientHeight) { listBox.style.height=height+'px'; break; }
    }
    listBox.scrollTop=listBox.scrollHeight;
    $('endgo').focus({preventScroll:true});
  }
  function start(fresh) {
    Computer.reset();
    clearTimeout(timer); collect=false; message=''; picks=[]; game=-1; cache=[{},{},{}];
    if (fresh) sheet=[];
    S=fresh ? R.start(rules) : R.start(S.o,R.next(S.dealer));
    $('end').hidden=true; advance();
  }
  function advance() {
    collect=false; save(); render();
    if (S.phase==='done') return finish();
    if (S.turn) timer=Computer.schedule(() => step(R.decide(S,level,cache[S.turn])),quiet ? 100 : S.phase==='play' ? 630 : 510);
  }
  function step(x) {
    if (!S.turn && S.phase==='take' && !x) S.found=S.skat.slice();
    if (!S.turn) Soli.played();
    const w=R.move(S,x);
    picks=[]; game=-1; message='';
    if (w>=0) {
      save(); collect=true; render(); timer=setTimeout(advance,quiet ? 180 : 1050);
    } else advance();
  }
  function tap(c) {
    if (collect || S.turn || !S.hand[0].includes(c)) return;
    if (S.phase==='press') {
      if (picks.includes(c)) picks=picks.filter(x => x!==c);
      else if (picks.length<2) picks.push(c);
      render();
    } else if (S.phase==='play') {
      if (R.legal(S).includes(c)) step(c);
      else { message='Bitte bedienen'; render(); }
    }
  }
  box.onclick=ev => {
    const id=ev.target.closest('button')?.dataset.a;
    if (!id || S.turn || collect) return;
    if (id==='back') { game=-1; render(); }
    else if (id.startsWith('game')) {
      const t=Number(id.slice(4));
      if (!S.blind || t===5) step({t,ann:0});
      else { game=t; render(); }
    } else if (id.startsWith('ann')) step({t:game<0 ? 5 : game,ann:Number(id.slice(3))});
    else step(id==='press' ? picks : id==='yes'||id==='hand');
  };
  $('hint').onclick=() => {
    if (collect || S.turn || S.phase==='done') return;
    const x=R.decide(S,3);
    if (S.phase==='press') { picks=x.slice(); return render(); }
    const id=S.phase==='bid' ? x ? 'yes' : 'pass' : S.phase==='take' ? x ? 'hand' : 'take' :
      game>=0 ? 'ann0' : x.ann===3 ? 'ann3' : 'game'+x.t;
    const e=S.phase==='play' ? cards[x] : box.querySelector('[data-a="'+id+'"]');
    if (!e) return;
    clearTimeout(hint); board.querySelector('.hint')?.classList.remove('hint');
    e.classList.add('hint'); hint=setTimeout(() => e.classList.remove('hint'),1350);
  };
  $('new').textContent='Neue Liste';
  $('new').onclick=() => { if ((!S.bid && !sheet.length && !S.history.length) || confirm(T.sure)) start(true); };
  $('opt').value=level;
  $('opt').onchange=() => { level=Number($('opt').value); cache=[{},{},{}]; write(KEY+'-opt',level); render(); };
  const panel = $('rulesBox');
  if (panel) {
    const fill = () => { panel.innerHTML = `<h2>${esc(T.rules)}</h2>${OPTS.map((o) => (o.values ? `<label class="opt"><span>${esc(o.label)}${o.note ? `<small>${esc(o.note)}</small>` : ''}</span><select data-o="${o.id}">${o.values.map((v, i) => `<option value="${v}"${String(rules[o.id]) === String(v) ? ' selected' : ''}>${esc(o.names?.[i] ?? v)}</option>`).join('')}</select></label>` : `<label class="opt"><input type="checkbox" data-o="${o.id}"${rules[o.id] ? ' checked' : ''}> <span>${esc(o.label)}${o.note ? `<small>${esc(o.note)}</small>` : ''}</span></label>`)).join('')}<p class="note">${esc(T.rulesNote)}</p><button type="button" class="done">${esc(T.done)}</button>`; };
    $('rules').onclick = () => { fill(); panel.showModal(); };
    panel.addEventListener('click', (ev) => { if (ev.target === panel || ev.target.closest('.done')) panel.close(); });
    panel.addEventListener('change', (ev) => { const o = ev.target.dataset.o; if (!o) return; rules[o] = ev.target.type === 'checkbox' ? ev.target.checked : Number(ev.target.value); try { Soli.store.setItem(RKEY, JSON.stringify(rules)); } catch { /* private window */ } });
  }
  const root = document.documentElement, look = { table: 'green', back: 'red', cards: 'classic' }; try { Object.assign(look, JSON.parse(Soli.store.getItem('solicards-look') || '{}')); } catch { /* private window */ }
  const paint = () => { for (const k in look) root.dataset[k] = look[k]; }; paint();
  const sty = $('sty');
  sty.innerHTML = Object.entries({ table: ['green', 'blue', 'wine', 'night'], back: ['red', 'blue', 'green', 'black'], cards: ['classic', 'big'] }).map(([k, v]) => `<div data-row="${k}">${v.map((x) => `<button type="button" class="sw sw-${k}" data-k="${k}" data-v="${x}" aria-label="${T.styles[k]} · ${T.styles[x]}"></button>`).join('')}</div>`).join('');
  sty.onclick = (ev) => { const b = ev.target.closest('button'); if (!b) { if (ev.target === sty) sty.close(); return; } look[b.dataset.k] = b.dataset.v; try { Soli.store.setItem('solicards-look', JSON.stringify(look)); } catch { /* private window */ } paint(); render(); };
  dress();
  view.palette(() => { dress(); render(); });
  $('style').setAttribute('aria-label',T.style);
  $('style').onclick = () => sty.showModal();

  $('end').classList.add('skat-end'); $('end').querySelector('.fan').hidden=true;
  addEventListener('resize',render);
  advance();
  requestAnimationFrame(() => requestAnimationFrame(() => board.classList.add('ready')));
})();
