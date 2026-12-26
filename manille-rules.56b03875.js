 
 
function manilleFamily({ game, GAMES, OPT, shuffle, full, short, su, rk, startPlay, random }) {
  function rules(id) {
    const be = id === 'manillen', cat = id === 'botifarra';
    const order = cat ? [8,0,11,10,9,7,6,5,4,3,2,1] : [9,0,12,11,10,8,7,6];
    const deck = cat ? full.filter(c => rk(c) < 12) : short;
    const ranks = [];
    order.forEach((r,i) => ranks[r] = order.length-i);
    const rank = c => ranks[rk(c)], value = c => Math.max(0,rank(c) - order.length + 5);
    const beats = (c,b,t) => su(c) === su(b) ? rank(c) > rank(b) : su(c) === t;
    const best = S => S.trick.reduce((a,b) => beats(b[1],a[1],S.trump) ? b : a);
    const winner = S => best(S)[0];
    const dir = be ? 1 : 3, next = p => (p+dir)%4;
    const base = be ? 30 : cat ? 36 : 34, trickValue = be ? 0 : 1;
    const limit = cat ? 3 : 2;
    OPT[id] = be ? {target:101, cap:false} : cat ? {target:101, discard:0} : {target:50};
    GAMES[id] = {dir, teams:true, manille:true, deal, winner};

    function deal(S, pack = shuffle(deck.slice())) {
      let i = 0;
      for (const n of cat ? [4,4,4] : be ? [3,2,3] : [4,4]) {
        let p = S.dealer;
        for (let j=0; j<4; j++) {
          p = next(p);
          S.hand[p].push(...pack.slice(i,i+n));
          i += n;
        }
      }
      return Object.assign(S,{size:order.length, phase:'trump', turn:S.dealer, taker:-1,
        trump:-1, raises:0, factor:1, passed:false, calls:[]});
    }
     
    function options(S) {
      if (S.phase !== 'trump') return [];
      if (S.taker < 0) return be || S.turn !== S.dealer ? [0,1,2,3,4] : [0,1,2,3,4,5];
      return [6,7];
    }
    function take(S,b) {
      if (!options(S).includes(b)) throw Error('Invalid Manille call');
      const p = S.turn;
      S.calls.push([p,b]);
      if (b === 5) { S.turn = (p+2)%4; return; }
      if (b === 7) {
        if (S.passed) startPlay(S);
        else { S.turn = (p+2)%4; S.passed = true; }
        return;
      }
      if (b === 6) { S.raises++; S.factor *= 2; }
      else { S.taker = p; S.trump = b; S.factor = b === 4 ? 2 : 1; }
      S.passed = false;
      S.turn = next(p);
      if (S.raises === limit || (be && S.o.cap && factor(S) === 4)) startPlay(S);
    }
    function legal(S,p) {
      const h = S.hand[p];
      if (!S.trick.length) return h;
      const led = su(S.trick[0][1]), same = h.filter(c => su(c) === led);
      const pool = same.length ? same : h, [q,b] = best(S), partner = p%2 === q%2;
      const wins = pool.filter(c => beats(c,b,S.trump));
      if (!partner && wins.length) return wins;
      if (be && !same.length && su(b) === S.trump) {
        const free = pool.filter(c => su(c) !== S.trump || wins.includes(c));
        if (free.length) return free;
      }
      if (!cat || S.o.discard === 1) return pool;
      const canLoad = partner || (S.trick.length === 1 && (!same.length || S.o.discard === 2));
      return pool.filter(c => wins.includes(c) || (canLoad && value(c)) ||
        !pool.some(x => su(x) === su(c) && rank(x) < rank(c)));
    }
    const factor = (S, sweep = false) => Math.min(S.o.cap ? 4 : Infinity,
      S.factor * (be && S.carry ? 2 : 1) * (be && sweep ? 2 : 1));
    function score(S, carry = S.carry) {
      const tricks = [0,0], cards = [0,0], pts = [0,0];
      S.won.forEach((h,p) => {
        tricks[p%2] += h.length/4;
        for (const c of h) cards[p%2] += value(c);
      });
      const total = cards.map((v,i) => v+tricks[i]*trickValue);
      const side = total.findIndex(v => v>base), sweep = be && tricks.includes(8);
      const times = factor({...S,carry},sweep);
      if (side >= 0) pts[side] = (total[side]-base)*times;
      return {cards,tricks,total,side,sweep,times,pts,carry:be && side<0 ? 1 : 0};
    }

     
    const pick = a => a[Math.floor(random()*a.length)];
    function chooseTrump(S,p,level) {
      if (level === 1) return S.taker < 0 ? pick(options(S)) : 7;
      const h = S.hand[p], strength = [0,0,0,0];
      let points = 0, masters = 0;
      for (const c of h) {
        strength[su(c)] += 3+value(c);
        points += value(c);
        if (value(c) === 5) masters++;
      }
      const top = Math.max(...strength), suit = strength.indexOf(top);
      if (S.taker < 0) {
        if (level === 3 && masters >= 3 && points >= 23) return 4;
        if (!be && p === S.dealer && top < (cat ? 19 : 15)) return 5;
        return suit;
      }
      const power = points + (strength[S.trump] || 0) + masters*2;
      return power >= (S.trump === 4 ? 25 : cat ? 41 : 36) + S.raises*3 ? 6 : 7;
    }
    function choose(S,p,level) {
      const L = legal(S,p);
      if (L.length === 1) return L[0];
      if (level === 1) {
         
         
        if (S.trick.length === 3) {
          const [q,b] = best(S);
          if (q%2 === p%2) {
            const take = beats(choose(S,p,2),b,S.trump);
            return pick(L.filter(c => beats(c,b,S.trump) === take));
          }
        }
        return pick(L);
      }
      const hard = level === 3, h = S.hand[p], t = S.trump;
      const seen = hard ? new Set([...S.won.flat(), ...S.trick.map(x => x[1]), ...h]) : null;
      const master = c => hard ? !order.some(r => ranks[r]>rank(c) && !seen.has(13*su(c)+r)) : value(c) === 5;
      const tr = c => su(c) === t;
      const [q,b] = S.trick.length ? best(S) : [-1,-1];
      const mate = q>=0 && q%2===p%2, last = S.trick.length === 3;
      const trumpsOut = hard && t!==4 && order.some(r => !seen.has(13*t+r));
      const mayCut = (i,s) => trumpsOut && s!==t && !S.shown[i].includes(t) &&
        (S.shown[i].includes(s) || order.every(r => seen.has(13*s+r)));
      const safe = mate && (last || (master(b) && !mayCut(next(p),su(b))));
      function worth(c) {
        const v = value(c), r = rank(c), s = su(c);
        if (q<0) {
          if (!hard) return r;
          const long = h.filter(x => su(x)===s).length;
          const risk = mayCut(next(p),s) || mayCut(next(p+2),s);
          if (master(c) && !risk) return 60 + v - long + (tr(c) && long > h.length/3 ? 5 : 0);
          return -2*v-r/10-long-(tr(c)?5:0)-(risk?6:0);
        }
        const wins = beats(c,b,t);
        if (mate && (safe || !hard)) {
           
          const keep = hard && master(c) && (tr(c) || !trumpsOut || wins);
          return 5*v - (tr(c) ? 6 : 0) - (wins ? 1 : 0) - (keep ? 30 : 0);
        }
         
         
        if (mate && mayCut(next(p),su(b)) && !tr(c)) return -r;
        if (wins && (!mate || master(c))) {
          if (!last && hard && master(c)) return 40+v;
          return 20-r;
        }
        return -r - (tr(c) ? 8 : 0) - (hard && master(c) ? 15 : 0);
      }
      let high = -Infinity, choice;
      for (const c of L) { const n = worth(c); if (n>high) { high=n; choice=c; } }
      return choice;
    }
     
    function daily(date, handNo) {
      let seed = Date.parse(date)/86400000 + 7919*handNo + 104729*base;
      const cards = deck.slice();
      for (let i=cards.length-1; i>0; i--) {
        seed = (Math.imul(seed,1664525)+1013904223) >>> 0;
        const j = Math.floor(seed*(i+1)/4294967296);
        [cards[i],cards[j]] = [cards[j],cards[i]];
      }
      return cards;
    }
    return {...game(id), daily, rank, value, winner, legal, score, choose, chooseTrump, take, options,
      factor, base, trickValue, over:(S,totals) => Math.max(...totals) >= S.o.target};
  }
  return Object.fromEntries(['manillen','manille','botifarra'].map(id => [id,rules(id)]));
}
if (typeof module === 'object') module.exports = manilleFamily;
