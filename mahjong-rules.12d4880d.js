// Tile ids start at one. Zero is an empty space. Half steps let the turtle's head touch two rows.
const Mahjong = (() => {
  const layouts = ['turtle', 'garden', 'tower', 'bridge', 'diamond', 'wall'], cache = new Map();
  function layout(name, tall = false) {
    const key = name + tall; if (cache.has(key)) return cache.get(key);
    const spots = [], rows = (z, widths, cx = 0, cy = 0) => widths.forEach((w, j) => {
      for (let i = 0; i < w; i++) spots.push({ x: cx + i - w / 2, y: cy + j - widths.length / 2, z });
    });
    const blocks = (...sizes) => sizes.forEach(([w, h], z) => rows(z, Array(h).fill(w)));
    if (name === 'turtle') {
      if (tall) { rows(0, [6,8,8,8,8,8,8,8,8,6]); blocks([0,0],[6,7],[4,5],[2,3]); }
      else { rows(0, [12,8,10,12,12,10,8,12]); rows(0, [1], -6.5); rows(0, [2], 7); blocks([0,0],[6,6],[4,4],[2,2],[1,1]); }
    } else if (name === 'garden') blocks(tall ? [6,10] : [10,6]);
    else if (name === 'tower') blocks(...[[8,6],[6,6],[6,4],[4,4],[4,3],[2,3],[2,1]].map(([w,h]) => tall ? [h,w] : [w,h]));
    else if (name === 'bridge') {
      for (const d of [-1,1]) [[5,8],[4,6],[2,3]].forEach(([w,h], z) => tall ? rows(z, Array(w).fill(h), 0, 3*d) : rows(z, Array(h).fill(w), 3*d));
      rows(0, tall ? [4] : [1,1,1,1]);
      spots.sort((a,b) => a.z-b.z);
    } else if (name === 'diamond') {
      if (tall) { rows(0, [4,6,8,8,8,8,8,8,6,4]); rows(1,[2,4,6,8,8,6,4,2]); rows(2,[2,4,6,6,4,2]); blocks([0,0],[0,0],[0,0],[4,3]); }
      else { rows(0, [4,6,8,10,12,12,10,8,6,4]); rows(1, [4,6,8,10,8,6,4]); rows(2, [2,4,6,4,2]); }
    } else if (name === 'wall') tall ? blocks([8,10],[6,8],[4,4]) : blocks([14,6],[10,4],[10,2]);
    else throw Error(name);
    const min = (k) => Math.min(...spots.map((s) => s[k])), x0 = min('x'), y0 = min('y');
    spots.forEach((s) => { s.x -= x0; s.y -= y0; });
    const links = spots.map(({x,y,z}) => {
      const above = [], left = [], right = [];
      spots.forEach((p, i) => {
        if (Math.abs(p.y - y) >= 1) return;
        if (p.z > z && Math.abs(p.x - x) < 1) above.push(i);
        if (p.z === z && Math.abs(p.x - x) === 1) (p.x < x ? left : right).push(i);
      });
      return { above, left, right };
    });
    const max = (k) => 1 + Math.max(...spots.map((s) => s[k]));
    const grid = { spots, links, w: max('x'), h: max('y'), depth: max('z') }; cache.set(key, grid); return grid;
  }
  function free(grid, tiles, i) {
    if (!tiles[i]) return false;
    const { above, left, right } = grid.links[i], occupied = (j) => tiles[j];
    return !above.some(occupied) && (!left.some(occupied) || !right.some(occupied));
  }
  const kind = (t) => t <= 34 ? t : t <= 38 ? 35 : 36;
  const pack = () => Array.from({ length: 144 }, (_, i) => i < 136 ? 1 + (i >> 2) : i - 101);
  function seed(s) {
    let n = 1779033703; for (const c of s) n = Math.imul(n ^ c.charCodeAt(0), 3432918353);
    return () => { n = (n + 0x6D2B79F5) | 0; let x = Math.imul(n ^ n >>> 15, 1 | n); x ^= x + Math.imul(x ^ x >>> 7, 61 | x); return ((x ^ x >>> 14) >>> 0) / 4294967296; };
  }
  function mix(a, rand) {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  const open = (g, a) => g.spots.map((_, i) => i).filter((i) => free(g, a, i));
  function pair(g, a) {
    const seen = [];
    for (const i of open(g, a)) { const k = kind(a[i]); if (seen[k] != null) return [seen[k], i]; seen[k] = i; }
  }
  // With a proposed solution replay it strictly. Otherwise search with full knowledge of hidden tiles.
  function solve(g, tiles, proof, limit = 5000, end = Infinity) {
    const a = tiles.slice(), path = [];
    if (proof) {
      for (const [i,j] of proof) {
        if (i === j || !free(g,a,i) || !free(g,a,j) || kind(a[i]) !== kind(a[j])) return false;
        a[i] = a[j] = 0;
      }
      return a.some(Boolean) ? false : proof;
    }
    // Decide which copy pairs with the first of each group (three possible partitions).
    // For a bound, allow an undecided group to release even its third tile as soon
    // as it is exposed. A position stuck even with that advantage is impossible.
    const groups = Array.from({ length: 37 }, () => []), fixed = new Uint8Array(37);
    tiles.forEach((t,i) => { if (t) groups[kind(t)].push(i); });
    const present = groups.filter((f) => f.length), n = tiles.filter(Boolean).length;
    const trial = new Uint8Array(37);
    function run(relax) {
      for (let i = 0; i < a.length; i++) a[i] = tiles[i];
      path.length = 0; trial.fill(0);
      let changed, count = 0;
      do {
        changed = false;
        for (const f of present) {
          const k = kind(tiles[f[0]]);
          if (fixed[k]) {
            for (let i = 0; i < 4; i++) {
              const j = i ^ fixed[k];
              if (i < j && free(g,a,f[i]) && free(g,a,f[j])) {
                a[f[i]] = a[f[j]] = 0; changed = true; count += 2; path.push([f[i],f[j]]);
              }
            }
          } else {
            let prev = -1;
            for (let i = 0; i < f.length; i++) if (free(g,a,f[i])) {
              if (relax && trial[k]) {
                a[f[i]] = 0; changed = true; count++; continue;
              }
              if (prev < 0) { prev = i; continue; }
              trial[k] = prev ^ i;
              a[f[prev]] = a[f[i]] = 0; changed = true; count += 2; path.push([f[prev],f[i]]); prev = -1;
            }
          }
        }
      } while (changed);
      return count;
    }
    function search() {
      if (--limit < 0 || (end !== Infinity && performance.now() >= end)) return null;
      if (run(true) !== n) return false;
      if (run(false) === n) return true;
      // Fail first. Test all partitions against the bound and branch on the
      // most constrained kind. XOR by 1, 2 or 3 pairs the four indices two by two.
      let pick, choices;
      for (const f of present) {
        const k = kind(tiles[f[0]]);
        if (fixed[k] || f.length < 4) continue;
        const possible = [];
        for (let j = 1; j <= 3; j++) { fixed[k] = j; if (run(true) === n) possible.push(j); }
        fixed[k] = 0;
        if (!possible.length) return false;
        if (!choices || possible.length < choices.length) { pick = k; choices = possible; }
        if (choices.length === 1) break;
      }
      const options = choices.map((j) => { fixed[pick] = j; return [run(false), j]; });
      for (const [,j] of options.sort((a,b) => b[0]-a[0])) {
        fixed[pick] = j; const ok = search(); if (ok !== false) return ok;
      }
      fixed[pick] = 0; return false;
    }
    const result = search(); return result ? path : result;
  }
  function deal(g, rand = Math.random, remaining) {
    const deck = remaining ? remaining.filter(Boolean) : [];
    if (!remaining) {
      const all = pack(), pairs = mix(Array.from({ length: 72 }, (_, i) => all.slice(i*2, i*2+2)), rand);
      deck.push(...pairs.slice(0, g.spots.length/2).flat());
    }
    const groups = Array.from({ length: 37 }, () => []);
    deck.forEach((t) => groups[kind(t)].push(t));
    const pairs = [];
    for (const group of groups) if (group.length) { mix(group, rand); while (group.length) pairs.push(group.splice(0,2)); }
    mix(pairs, rand);
    // Peel the empty shape, then build it from the bottom in reverse order. A stranded
    // stack can have only one open tile. In that case rebuild the remainder on the base.
    for (let trial = 0; ; trial++) {
      const a = remaining && trial < 12 ? remaining.slice() : g.spots.map((_,i) => +(i < deck.length)), proof = [];
      while (proof.length < pairs.length) {
        const f = open(g,a); if (f.length < 2) break;
        const i = f.splice(Math.floor(rand()*f.length),1)[0], j = f[Math.floor(rand()*f.length)];
        a[i] = a[j] = 0; proof.push([i,j]);
      }
      if (proof.length !== pairs.length) continue;
      for (let n = pairs.length - 1; n >= 0; n--) { const [i,j] = proof[n]; [a[i],a[j]] = pairs[n]; }
      if (solve(g,a,proof)) return { tiles: a, proof };
    }
  }
  return { layouts, layout, pack, seed, mix, free, kind, pair, solve, deal };
})();
if (typeof module !== 'undefined') module.exports = Mahjong;
