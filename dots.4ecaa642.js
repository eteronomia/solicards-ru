// The game owns the final position and the score. Only this button opens the score.
const EndShow = (() => {
  const get = id => document.getElementById(id);
  let current;
  function reset() {
    if (!current) return;
    const {board, see, back} = current;
    board.classList.remove('finished');
    const review = get('handReview');
    if (review) {
      review.remove();
      if (current.scroll != null) scrollTo({top:current.scroll,behavior:'instant'});
    }
    current.hide();
    see.closest('.soloFinish,.boardFinish')?.remove(); see.remove(); back.remove(); get('trail')?.remove();
    current = null;
  }

  function gather(label, done) {
    const layer = document.createElement('button');
    layer.id = 'trail';
    layer.setAttribute('aria-label', label);
    layer.innerHTML = [-1.5,-.5,.5,1.5].map(i => '<i style="--offset:'+i+'"></i>').join('');
    document.body.append(layer);
    const finish = () => {
      if (!layer.isConnected) return;
      layer.remove(); done();
    };
    layer.onclick = finish;
    layer.onkeydown = e => { if (e.key === 'Escape') finish(); };
    layer.focus({preventScroll:true});
    setTimeout(finish, 950);
  }

  function present(words, line, won, solo = false, options = {}) {
    const {board = get('board'), panel = get(solo ? 'won' : 'end'), anchor, inline, bar} = options;
    const actions = solo || anchor ? null : bar || get('actions');
    if (!current) {
      const see = document.createElement('button'), back = document.createElement('button');
      const desk = board.closest('.desk'), dialog = panel instanceof HTMLDialogElement;
      function hide() {
        if (dialog) panel.close();
        else panel.hidden = true;
        if (!inline && !dialog) desk.inert = false;
        if (anchor && see.parentNode) see.parentNode.hidden = false;
      }
      current = {board, panel, see, back, hide, scroll:bar ? scrollY : null};
      board.classList.add('finished');
      see.id = 'seeResult'; see.textContent = words.see;
      back.id = 'seeTable'; back.textContent = words.back;
      if (anchor) {
        const bar = document.createElement('div'), why = document.createElement('span');
        bar.className = 'boardFinish'; bar.dir = 'auto'; why.setAttribute('role','status');
        current.why = why; bar.append(why,see); anchor.after(bar);
        panel.append(back);
      } else panel.querySelector(solo ? '#again' : '#endgo').after(back);
      // A tall table can grow as the last melds turn up. Keep the explanation
      // and its button on screen together, without hiding any part of the table.
      const reveal = () => requestAnimationFrame(() => {
        if (!see.isConnected || (dialog ? panel.open : !panel.hidden)) return;
        const top = board.getBoundingClientRect().top;
        // On a phone the home fleet sits beside the result button and can extend below it.
        const bottom = Math.max(see.getBoundingClientRect().bottom, board.querySelector('.seas .own')?.getBoundingClientRect().bottom || 0);
        if (bottom > innerHeight || top < 0 && bottom-top < innerHeight)
          scrollBy({top:Math.max(top-6,bottom-innerHeight+12),behavior:'instant'});
      });
      if (!solo) {
        // A restored hand can render before Chrome restores the scroll position.
        if (document.readyState === 'complete') reveal();
        else addEventListener('pageshow',() => document.fonts.ready.then(() => requestAnimationFrame(reveal)),{once:true});
      }
      let first = true;
      function open() {
        if (dialog) panel.showModal();
        else panel.hidden = false;
        if (inline) see.parentNode.hidden = true;
        else if (!dialog) desk.inert = true;
        back.focus({preventScroll:!inline}); panel.scrollTop = 0;
        if (bar) get('endb').scrollTop = 0;
        const list = panel.querySelector('.sk-list');
        if (list) list.scrollTop = list.scrollHeight;
      }
      back.onclick = () => {
        hide();
        see.focus({preventScroll:!solo});
        if (!solo) reveal();
      };
      see.onclick = () => {
        if (first && won && !matchMedia('(prefers-reduced-motion: reduce)').matches) gather(words.see,open);
        else open();
        first = false;
      };
      if (solo) {
        const bar = document.createElement('div');
        bar.className = 'soloFinish'; bar.setAttribute('role','status');
        bar.append(line,see); board.before(bar);
        bar.scrollIntoView({block:'nearest'});
      }
    }
    if (anchor) current.why.textContent = line;
    if (actions) {
      (bar ? bar.querySelector('p') : get('message')).textContent = line;
      if (!actions.contains(current.see)) actions.append(current.see);
    }
  }

  // A board can have its own score sheet, a native dialog, or the shared end panel.
  function review(T, line, {board = get('board'), anchor = board, panel = get('end'), inline = false, won = false} = {}) {
    if (current && (current.panel !== panel || !current.see.isConnected)) reset();
    present(T.ending,line,won,false,{board,anchor,panel,inline});
  }

  function hands(sets, names, points, face) {
    return '<div class="endHands">' + sets.map((hand,i) =>
      '<section><header>'+names[i]+' · '+points[i]+'</header><div>'+hand.map(c=>face(c)).join('')+'</div></section>'
    ).join('')+'</div>';
  }
  // The saved deal contains seat numbers only. Never copy a name into game state.
  function seats(T, key, read, write, refresh, positions) {
    const defaults = T.names.slice(), saved = read(key, []);
    const custom = Array.isArray(saved) ? saved : [];
    // These labels also appear in HTML attributes and move announcements.
    const clean = text => typeof text === 'string' ? text.replace(/[<>&"$]/g,'').trim().slice(0,20) : '';
    function labels(n) {
      if (positions) return positions(n);
      if (n === 2) return defaults.slice(0,2);
      const full = [defaults[0],T.firstSeat,defaults[2],defaults[3]];
      if (n === 3) full.splice(2,1);
      return full;
    }
    function apply(n) {
      T.seatLabels = labels(n);
      T.names = T.seatLabels.map((name,i) => clean(custom[i]) || name);
      T.tags = T.names.map((name,i) => {
        if (positions || innerWidth > 760 || !i || n === 2 || clean(custom[i]) || i === 2 && T.partner) return name;
        return T.shortSeats[n === 3 && i === 2 ? 2 : i-1];
      });
    }
    function edit(panel, n, describe = name => name) {
      const field = document.createElement('details'), title = document.createElement('summary');
      field.className = 'seatNames'; title.textContent = T.playerNames; field.append(title);
      labels(n).forEach((name,i) => {
        const label = document.createElement('label'), input = document.createElement('input');
        input.maxLength = 20; input.autocomplete = 'off'; input.value = clean(custom[i]);
        input.onchange = event => event.stopPropagation();
        input.oninput = () => { custom[i] = clean(input.value); write(key,custom); refresh(); };
        label.append(describe(name,i),input); field.append(label);
      });
      panel.querySelector('.seatNames')?.remove();
      panel.querySelector('.done').before(field);
    }
    return {apply,edit,name:(i,fallback) => clean(custom[i]) || fallback};
  }
  function boardSeats(T, labels, refresh) {
    const read = key => { try { return JSON.parse(Soli.store.getItem(key)); } catch {} };
    const write = (key,value) => { try { Soli.store.setItem(key,JSON.stringify(value)); } catch {} };
    const key = 'solicards-names-'+location.pathname;
    return seats({names:[],playerNames:T.playerNames},key,read,write,refresh,labels);
  }
  function tiles(S,T,line,tile,group,label,discard,c=S.result.c) {
    const {winners,p,pts,groups}=S.result;
    get('endb').insertAdjacentHTML('beforeend',hands(S.hand,T.names,pts,tile));
    const why=c>=0 ? line+' '+T.ending.last.replace('{}',label(c)) : line;
    present(T.ending,why,winners.length ? winners.length===1 && winners[0]===0 : p===0);
    get('rack').inert=true;
    get('sets').innerHTML=(groups || S.table).map(g=>{
      const closing=p>=0 && (groups || g.p===p || g.tiles.some(t=>S.fresh?.includes(t)));
      return '<button disabled class="'+(closing?'closing':'')+'">'+group(g)+'</button>';
    }).join('');
    if (c>=0) get(discard).classList.add('closing');
    get('sets').querySelector('.closing')?.scrollIntoView({block:'nearest'});
  }
  return {present, review, boardSeats, hands, reset, seats, tiles};
})();
// Dots and boxes on n × n boxes. Lines are numbered row by row: first the horizontal ones, then the upright ones.
// Whoever draws the fourth side of a box owns it and draws again. Nobody has to take a box.
// In Germany the frame around the field is usually there from the start (edge): those lines belong to nobody, 3.
var Dots = (() => {
  const sizes = [3,4,5,6], boards = {};
  // sides[b]: the four lines of a box. boxes[i]: the one or two boxes of a line.
  function board(n) {
    if (boards[n]) return boards[n];
    const across = n*(n+1), total = 2*across, sides = [], boxes = Array.from({length:total}, () => []);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const list = [y*n+x, (y+1)*n+x, across + y*(n+1)+x, across + y*(n+1)+x+1];
      for (const i of list) boxes[i].push(sides.length);
      sides.push(list);
    }
    return boards[n] = { n, across, total, sides, boxes };
  }
  function start(o = {}) {
    const n = sizes.includes(+o.size) ? +o.size : 5, { boxes } = board(n), e = boxes.map(b => o.edge && b.length === 1 ? 3 : 0);
    return { n, e, box:Array(n*n).fill(0), score:[0,0], turn:1, last:-1, got:[], left:e.filter(v => !v).length, moves:0, winner:null };
  }
  const legal = (s,i) => Number.isInteger(i) && s.winner == null && s.e[i] === 0;
  const drawn = (s,b) => board(s.n).sides[b].reduce((n,i) => n + (s.e[i] ? 1 : 0), 0);
  function play(s,i) {
    if (!legal(s,i)) return false;
    const p = s.turn;
    s.e[i] = p; s.last = i; s.left--; s.moves++;
    s.got = board(s.n).boxes[i].filter(b => drawn(s,b) === 4);
    for (const b of s.got) { s.box[b] = p; s.score[p-1]++; }
    if (!s.got.length) s.turn = 3-p;
    if (!s.left) s.winner = s.score[0] === s.score[1] ? 0 : s.score[0] > s.score[1] ? 1 : 2;
    return true;
  }

  // For thinking ahead: which lines are drawn and how many sides each box has.
  function sketch(s) {
    const B = board(s.n);
    return { B, e:Uint8Array.from(s.e, v => v ? 1 : 0), c:Uint8Array.from(B.sides, (_,b) => drawn(s,b)) };
  }
  function draw(d,i) { d.e[i] = 1; for (const b of d.B.boxes[i]) d.c[b]++; }
  function rub(d,i) { d.e[i] = 0; for (const b of d.B.boxes[i]) d.c[b]--; }
  const safe = (d,i) => !d.e[i] && d.B.boxes[i].every(b => d.c[b] < 2);
  const openSides = (d,b) => d.B.sides[b].filter(i => !d.e[i]);
  const over = (d,i,b) => d.B.boxes[i].find(q => q !== b); // the box on the other side of a line

  // Boxes that can be taken one after the other, beginning with a box that has three sides.
  function strings(d) {
    const seen = new Set(), list = [];
    for (let b = 0; b < d.c.length; b++) {
      if (d.c[b] !== 3 || seen.has(b)) continue;
      const boxes = [b], lines = [openSides(d,b)[0]];
      seen.add(b);
      for (;;) {
        const i = lines.at(-1), next = over(d,i,boxes.at(-1));
        if (next === undefined || seen.has(next) || d.c[next] < 2) { list.push({ boxes, lines, closed:false }); break; }
        boxes.push(next); seen.add(next);
        if (d.c[next] === 3) { list.push({ boxes, lines, closed:true }); break; } // the other end is open too
        lines.push(openSides(d,next).find(j => j !== i));
      }
    }
    return list;
  }
  // With no safe line left the boxes with two sides hang together in chains and rings.
  function chains(d) {
    const seen = new Set(), list = [];
    for (let b = 0; b < d.c.length; b++) {
      if (d.c[b] !== 2 || seen.has(b)) continue;
      const [first,second] = openSides(d,b), boxes = [b], lines = [first,second];
      let ring = false;
      seen.add(b);
      for (const way of [1,0]) {
        for (;;) {
          const i = way ? lines.at(-1) : lines[0], last = way ? boxes.at(-1) : boxes[0], next = over(d,i,last);
          if (next === undefined || d.c[next] !== 2) break;
          if (seen.has(next)) { ring = next === boxes[0] && way === 1 && boxes.length > 3; break; }
          seen.add(next);
          const on = openSides(d,next).find(j => j !== i);
          if (way) { boxes.push(next); lines.push(on); } else { boxes.unshift(next); lines.unshift(on); }
        }
        if (ring) { lines.pop(); break; }
      }
      list.push({ boxes, lines, ring });
    }
    return list;
  }
  // How many boxes more than the other player gets whoever has to open the first of these chains. Opening one gives it
  // away, but the taker may leave the last two boxes of a chain (four of a ring) so that the other has to open the next.
  const memo = new Map();
  function worth(sizes,rings) {
    if (!sizes.length && !rings.length) return 0;
    const key = sizes.join()+'/'+rings.join(), known = memo.get(key);
    if (known !== undefined) return known;
    let best = -Infinity;
    for (const [list,ring] of [[sizes,false],[rings,true]]) for (let k = 0; k < list.length; k++) {
      if (k && list[k] === list[k-1]) continue;
      const n = list[k], rest = list.filter((_,j) => j !== k), after = ring ? worth(sizes,rest) : worth(rest,rings);
      let v = -n - after;
      if (n > (ring ? 3 : 2)) v = Math.min(v, -n + (ring ? 8 : 4) + after);
      if (v > best) best = v;
    }
    if (memo.size > 50000) memo.clear();
    memo.set(key,best);
    return best;
  }
  const sorted = (list,ring) => list.filter(c => c.ring === ring).map(c => c.boxes.length).sort((a,b) => a-b);
  const future = d => { const list = chains(d); return worth(sorted(list,false),sorted(list,true)); };

  const pick = (list,rand) => list[Math.floor(rand()*list.length)];
  function choose(s,level,rand = Math.random) {
    if (s.winner != null) return;
    const d = sketch(s), free = s.e.flatMap((v,i) => v ? [] : [i]), hot = strings(d), quiet = free.filter(i => safe(d,i));
    if (hot.length) {
      const take = pick(hot,rand).lines[0];
      if (level === 1) return rand() < .75 ? take : pick(free,rand);
      if (level === 2 || quiet.length) return take;
      return finish(d,hot) ?? take;
    }
    if (quiet.length) {
      if (level === 1) return pick(rand() < .7 ? quiet : free,rand);
      if (level === 2) return pick(quiet,rand);
      return quiet.length < 13 ? count(d,quiet,rand) : guess(d,quiet,rand);
    }
    // Something has to be given away.
    if (level === 1) return pick(free,rand);
    const list = chains(d);
    if (!list.length) return pick(free,rand);
    if (level === 2) return entry(list.reduce((a,b) => b.boxes.length < a.boxes.length ? b : a));
    const sizes = sorted(list,false), rings = sorted(list,true), without = (a,n) => { const r = a.slice(); r.splice(r.indexOf(n),1); return r; };
    let best = -Infinity, open;
    for (const c of list) {
      const n = c.boxes.length, after = c.ring ? worth(sizes,without(rings,n)) : worth(without(sizes,n),rings);
      let v = -n - after;
      if (n > (c.ring ? 3 : 2)) v = Math.min(v, -n + (c.ring ? 8 : 4) + after);
      if (v > best) { best = v; open = c; }
    }
    return entry(open);
  }
  // Two boxes are opened in the middle, so that the other player can't leave them.
  const entry = c => c.lines[!c.ring && c.boxes.length === 2 ? 1 : 0];

  // Take everything, or leave two (four in a ring) and keep the last word?
  function finish(d,hot) {
    const lines = hot.flatMap(h => h.lines), total = hot.reduce((n,h) => n + h.boxes.length,0);
    for (const i of lines) draw(d,i);
    const after = future(d);
    for (const i of lines) rub(d,i);
    const keep = hot.filter(h => !h.closed && h.boxes.length > 1).sort((a,b) => b.boxes.length - a.boxes.length)[0] ||
      hot.find(h => h.closed && h.boxes.length > 3);
    if (!keep) return;
    const gift = keep.closed ? 4 : 2;
    if (total + after >= total - 2*gift - after) return;
    const other = hot.find(h => h !== keep);
    if (other) return other.lines[0];
    if (keep.boxes.length > gift) return keep.lines[0];
    return keep.lines[1];
  }
  // Few safe lines left: look at every order in which they can be drawn.
  function count(d,quiet,rand) {
    const known = new Map();
    function value(mask) {
      const seen = known.get(mask);
      if (seen !== undefined) return seen;
      let best = -Infinity;
      for (let k = 0; k < quiet.length; k++) {
        if (mask >> k & 1 || !safe(d,quiet[k])) continue;
        draw(d,quiet[k]);
        best = Math.max(best,-value(mask | 1 << k));
        rub(d,quiet[k]);
      }
      if (best === -Infinity) best = future(d);
      known.set(mask,best);
      return best;
    }
    let best = -Infinity, list = [];
    quiet.forEach((i,k) => {
      draw(d,i);
      const v = -value(1 << k);
      rub(d,i);
      if (v > best) { best = v; list = []; }
      if (v === best) list.push(i);
    });
    return pick(list,rand);
  }
  // Too many: draw the rest at random a few hundred times and see how the chains come out.
  function guess(d,quiet,rand) {
    const until = performance.now() + 70, sum = quiet.map(() => 0), tries = quiet.map(() => 0);
    for (let round = 0; round < 60; round++) {
      if (round > 5 && performance.now() > until) break;
      for (let k = 0; k < quiet.length; k++) {
        const order = quiet.slice(), done = [quiet[k]];
        draw(d,quiet[k]);
        for (let m = order.length; m; m--) {
          const j = rand()*m|0, i = order[j];
          order[j] = order[m-1];
          if (safe(d,i)) { draw(d,i); done.push(i); }
        }
        const v = future(d);
        sum[k] += done.length % 2 ? -v : v;
        tries[k]++;
        for (const i of done) rub(d,i);
      }
    }
    let best = -Infinity, move;
    sum.forEach((v,k) => { const mean = v/tries[k]; if (mean > best) { best = mean; move = quiet[k]; } });
    return move;
  }
  return { sizes, board, start, legal, play, choose, drawn, worth, chains, strings, sketch };
})();
if (typeof module !== 'undefined') module.exports = Dots;
// Shared by the paper and pencil games (tic-tac-toe, sea battle, dots and boxes, SOS): settings, the series,
// the dialogs, the end of a game and pens whose strokes draw themselves.
const Pencil = (() => {
  const $ = id => document.getElementById(id), cfg = JSON.parse($('cfg').textContent), T = cfg.t;
  const lang = document.documentElement.lang, key = 'solicards-'+cfg.game+'-'+lang, board = $('board');
  const read = (k,d) => { try { return JSON.parse(Soli.store.getItem(key+k)) ?? d; } catch { return d; } };
  const write = (k,v) => { try { Soli.store.setItem(key+k,JSON.stringify(v)); } catch { /* private window */ } };
  const rules = {...Object.fromEntries(cfg.options.map(o => [o.id,o.def])),...read('-rules',{})};
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const saved = read('',{});
  let level = read('-opt',2), series = saved.series || [0,0,0], starts = saved.starts || 0, game;
  board.classList.add('pencil');

  // Pens. Every path is one unit long, so one animation draws them all. Three hands take turns.
  const strokes = {
    x:[['M19 17C38 36 60 61 83 84','M81 16C62 37 39 60 17 83'],['M16 21C37 39 62 59 84 80','M83 19C60 38 41 62 20 85'],['M21 15C41 40 59 58 81 85','M85 21C64 41 37 58 16 80']],
    o:[['M57 15C32 11 14 30 16 53C18 75 37 87 56 84C77 81 88 63 84 43C80 24 65 14 47 16'],['M45 14C24 18 12 38 16 58C20 79 42 89 62 82C82 75 89 52 80 34C72 18 56 12 40 17'],['M61 17C39 9 17 23 15 47C13 70 31 87 53 85C75 83 88 65 85 44C82 26 69 14 52 15']],
    s:[['M73 27C65 12 36 12 30 29C25 44 43 48 53 51C68 55 79 62 72 77C64 90 33 88 26 72'],['M71 24C60 11 33 15 30 32C28 46 46 49 56 53C70 58 78 68 69 79C58 91 33 86 27 74'],['M75 29C68 14 40 10 31 26C24 41 41 47 52 50C66 54 77 60 74 74C69 90 37 90 25 75']]
  };
  const path = (d,n = 0) => `<path d="${d}" pathLength="1"${n ? ` style="--after:${n}"` : ''}/>`;
  const ink = (kind,i,cls = '') => `<svg class="ink ${cls}" viewBox="0 0 100 100" aria-hidden="true">${strokes[kind][(i*7+(i>>2))%3].map(path).join('')}</svg>`;
  // A ruler line that isn't quite straight, in any units.
  const rule = (x,y,X,Y,k = 0) => {
    const dx = X-x, dy = Y-y, bend = ((k*37%11)-5)/900;
    return path(`M${x} ${y}Q${(x+X)/2 + dy*bend} ${(y+Y)/2 - dx*bend} ${X} ${Y}`,k);
  };

  // Who begins: taking turns from game to game, always you, or always the computer.
  function first() {
    const you = rules.first === 1 || rules.first !== 2 && starts % 2 === 0;
    starts++;
    return you;
  }
  function count(result) { series[result]++; }
  const save = state => { if (!Friends.active) write('',{...state,series,starts}); };

  // A sure question before a game in progress is thrown away.
  const sure = document.createElement('dialog');
  let then;
  sure.className = 'sure';
  sure.innerHTML = `<p>${T.sure}</p><div><button>${T.keep}</button><button class="go">${T.neu}</button></div>`;
  document.body.append(sure);
  sure.onclick = e => {
    if (e.target === sure || e.target.closest('button')) sure.close();
    if (e.target.closest('.go')) then();
  };
  function ask(go) { if (game.busy()) { then = go; sure.showModal(); } else go(); }

  // Board sizes as buttons above the sheet, with one line that says what wins.
  const chips = cfg.options.find(o => o.chips), bar = document.createElement('div'), about = document.createElement('p');
  bar.className = 'chips'; about.className = 'about';
  if (chips) {
    bar.setAttribute('role','group'); bar.setAttribute('aria-label',chips.label);
    bar.innerHTML = chips.values.map((v,i) => `<button type="button" data-v="${v}">${chips.names?.[i] ?? v+' × '+v}</button>`).join('');
    bar.onclick = e => {
      const v = +e.target.dataset.v;
      if (!v || v === rules[chips.id]) return;
      ask(() => { rules[chips.id] = v; write('-rules',rules); game.fresh(); });
    };
  }
  function mark(value = rules[chips?.id]) {
    for (const b of bar.children) b.setAttribute('aria-pressed',+b.dataset.v === value);
    about.textContent = typeof T.about === 'string' ? T.about : T.about?.[value] ?? '';
    about.hidden = !about.textContent;
  }

  // Names, pens and the score of the series.
  const people = document.createElement('div');
  people.className = 'players';
  function players(list,label,value) {
    const one = p => `<span class="${p.pen}${p.on ? ' on' : ''}">${p.mark || ''}<em>${p.name}</em><b>${p.score}</b></span>`;
    people.innerHTML = one(list[0])+`<small>${label} <b dir="ltr">${value}</b></small>`+one(list[1]);
  }

  // The result takes the place of the status line. One tap starts the next game.
  const say = document.createElement('p'), end = $('end');
  say.className = 'tell'; say.setAttribute('role','status');
  end.setAttribute('role','status'); end.removeAttribute('aria-modal'); end.removeAttribute('aria-labelledby');
  end.querySelector('.fan').remove(); $('endb').remove();
  $('endgo').textContent = T.again;
  $('endgo').onclick = () => game.fresh();
  function tell(text,note = '') {
    // A room update (including a rematch request) must keep this player's review open.
    if (!Friends.active) { EndShow.reset(); end.hidden = true; }
    say.hidden = false; say.textContent = text;
    if (note) { const small = document.createElement('small'); small.textContent = note; say.append(small); }
  }
  function finish(text,detail) {
    say.hidden = true; $('endh').textContent = text;
    EndShow.review(T,[text,detail].filter(Boolean).join(' · '),{anchor:say,inline:true});
  }

  $('new').onclick = () => ask(() => game.fresh());
  $('opt').value = level;
  $('opt').onchange = e => write('-opt',level = +e.target.value);
  const panel = $('rulesBox');
  panel.innerHTML = `<h2>${T.rules}</h2>` + cfg.options.filter(o => !o.chips).map(o =>
    `<label class="opt"><span>${o.label}${o.note ? '<small>'+o.note+'</small>' : ''}</span><select data-o="${o.id}">${o.values.map((v,i) =>
      `<option value="${v}"${rules[o.id] === v ? ' selected' : ''}>${o.names?.[i] ?? v}</option>`).join('')}</select></label>`
  ).join('') + `<p class="note">${T.rulesNote}</p><button class="done">${T.done}</button>`;
  panel.onchange = e => {
    if (!e.target.dataset.o) return;
    rules[e.target.dataset.o] = +e.target.value;
    write('-rules',rules);
    if (!game.busy()) { if (e.target.dataset.o === 'first') starts = 0; game.fresh(); } // nothing played yet
  };
  panel.onclick = e => { if (e.target === panel || e.target.closest('.done')) panel.close(); };
  $('rules').onclick = () => panel.showModal();
  const sty = $('sty'), look = {table:'green',back:'red',cards:'classic'}, root = document.documentElement;
  try { Object.assign(look,JSON.parse(Soli.store.getItem('solicards-look'))); } catch { /* first visit */ }
  const paint = () => { for (const k in look) root.dataset[k] = look[k]; };
  paint();
  sty.innerHTML = '<div data-row="table">'+['green','blue','wine','night'].map(v =>
    `<button class="sw sw-table" data-v="${v}" aria-label="${T.styles?.table || 'Table'} ${T.styles?.[v] || v}"></button>`).join('')+'</div>';
  sty.onclick = e => {
    if (e.target === sty) return sty.close();
    if (!e.target.dataset.v) return;
    look.table = e.target.dataset.v; paint();
    try { Soli.store.setItem('solicards-look',JSON.stringify(look)); } catch { /* private window */ }
  };
  $('style').setAttribute('aria-label',T.style || 'Style');
  $('style').onclick = () => sty.showModal();

  // Arrow keys walk over a grid of buttons. The page keeps one tab stop per grid.
  function walk(grid,columns) {
    grid.addEventListener('keydown',e => {
      const step = { ArrowLeft:-1, ArrowRight:1, ArrowUp:-columns(), ArrowDown:columns() }[e.key];
      if (!step || !e.target.dataset.i) return;
      e.preventDefault();
      const list = [...grid.querySelectorAll('button')], from = list.indexOf(e.target), to = from+step;
      if (to < 0 || to >= list.length || Math.abs(step) === 1 && Math.floor(to/columns()) !== Math.floor(from/columns())) return;
      list[to].focus();
    });
  }
  // The computer waits a moment, so that your own stroke is finished first. When it goes on after a box, an SOS or a
  // hit, the whole turn counts as its last move.
  const think = (move,ms = 420,on = false) => {
    const wait = reduced.matches ? 70 : ms;
    return on ? setTimeout(move,Computer.delay(wait)) : Computer.schedule(move,wait);
  };

  // Friends: X and O, two colours, or plain players. The host stays on the left for the whole series.
  function pair(r) {
    const s = r.score || [0,0,0], done = r.end == null ? -1 : r.end < 0 ? 2 : r.end === r.host ? 0 : 1;
    const total = s.map((n,k) => n + (k === done ? 1 : 0)), host = r.host, mine = Friends.local || Friends.seat === host;
    const names = Friends.local ? [1,2].map(n => T.player.replace('{}',n)) : mine ? [T.you,T.friend] : [T.friend,T.you];
    const list = [{side:host+1,name:names[0],score:total[0]},{side:2-host,name:names[1],score:total[1]}];
    return { list:mine ? list : list.reverse(), draws:total[2] };
  }
  function begin(g) {
    game = g;
    board.append(tools,...(chips ? [bar,about] : []),people,...g.parts,say,end);
  }
  // "Play with a friend" and "Last move" sit among the other controls here, not above the sheet.
  const tools = document.createElement('div');
  tools.className = 'tools';
  function friends(...args) {
    Friends.mount(...args);
    tools.append($('friend-start'),$('last-move'));
  }
  return { $, cfg, T, lang, board, read, write, rules, saved, reduced, strokes, path, ink, rule, first, count, save, ask, mark, players, friends, tell, finish, walk, think, pair, begin,
    get level() { return level; }, get series() { return series; } };
})();
// Dots and boxes on squared paper. You draw in blue and the computer in red; between friends the first player is blue.
(() => {
  const P = Pencil, {$,T,board,rules} = P, sheet = document.createElement('div');
  sheet.className = 'sheet';
  sheet.innerHTML = '<div class="grid"></div>';
  const grid = sheet.firstChild;
  let {S,me = 1} = P.saved, timer, art, lines, shown = 0, room;
  const pen = p => (Friends.active ? p === 1 : p === me) ? 'x' : 'o';
  // Where a line runs, in boxes: from dot (x,y) to dot (X,Y).
  const ends = i => {
    const {n,across} = Dots.board(S.n);
    if (i < across) return [i%n, i/n|0, i%n+1, i/n|0];
    const k = i-across;
    return [k%(n+1), k/(n+1)|0, k%(n+1), (k/(n+1)|0)+1];
  };
  const dot = (x,y) => String.fromCharCode(65+x)+(y+1);
  const scribble = 'M14 36L36 14L14 60L60 14L14 86L86 14L38 86L86 38L64 86L86 64';
  const hatch = (b,p) => `<g class="${pen(p)}" transform="translate(${b%S.n+(pen(p) === 'o' ? 1 : 0)} ${b/S.n|0}) scale(${pen(p) === 'o' ? -.01 : .01} .01)">${P.path(scribble)}</g>`;

  function frame() {
    const n = S.n;
    sheet.dataset.size = n;
    grid.style.setProperty('--n',n);
    grid.innerHTML = `<svg class="field" viewBox="0 0 ${n} ${n}" aria-hidden="true"><g class="boxes"></g><g class="glow"></g><g class="lines"></g><g class="dots">${
      Array.from({length:(n+1)**2},(_,i) => `<circle cx="${i%(n+1)}" cy="${i/(n+1)|0}" r=".062"/>`).join('')}</g></svg>`+
      S.e.map((_,i) => { const [x,y,X,Y] = ends(i); return `<button type="button" data-i="${i}" class="${x === X ? 'up' : 'flat'}" style="--x:${(x+X)/2};--y:${(y+Y)/2}" aria-label="${dot(x,y)} ${dot(X,Y)}"></button>`; }).join('');
    art = grid.firstChild; lines = [...grid.querySelectorAll('button')];
    shown = 0;
  }
  // Add only what is new, so that earlier strokes stay still.
  function ink(still) {
    const drawn = S.e.filter(Boolean).length;
    if (drawn < shown) frame();
    const box = art.querySelector('.boxes'), line = art.querySelector('.lines'), glow = art.querySelector('.glow');
    glow.innerHTML = '';
    S.e.forEach((p,i) => {
      if (!p) return;
      const [x,y,X,Y] = ends(i);
      if (i === S.last) glow.innerHTML = `<path d="M${x} ${y}L${X} ${Y}"/>`;
      if (line.querySelector(`[data-e="${i}"]`)) return;
      line.insertAdjacentHTML('beforeend',`<g data-e="${i}" class="${p === 3 ? 'given' : pen(p)}${still ? '' : ' draw'}">${P.rule(x,y,X,Y,i)}</g>`);
    });
    S.box.forEach((p,b) => {
      if (!p || box.querySelector(`[data-b="${b}"]`)) return;
      box.insertAdjacentHTML('beforeend',hatch(b,p));
      const g = box.lastChild;
      g.dataset.b = b;
      if (!still) g.classList.add('draw','late');
    });
    if (S.winner != null) for (const b of Dots.board(S.n).boxes[S.last])
      box.querySelector(`[data-b="${b}"]`)?.classList.add('closedBox');
    shown = drawn;
  }
  function render(still = false) {
    ink(still);
    const done = S.winner != null, side = Friends.active ? Friends.me() : me, mine = !done && S.turn === side;
    const at = document.activeElement;
    for (const [i,e] of lines.entries()) { e.hidden = !!S.e[i]; e.classList.remove('tip'); e.setAttribute('aria-disabled',!mine); }
    if (at.hidden && lines.includes(at)) nearest(at)?.focus({preventScroll:true}); // the line under the keyboard was just drawn
    sheet.classList.toggle('red',pen(S.turn) === 'o');
    const mark = p => `<svg class="ink pen" viewBox="0 0 100 100" aria-hidden="true"><g${pen(p) === 'o' ? ' transform="translate(100 0) scale(-1 1)"' : ''}>${P.path(scribble)}</g></svg>`;
    const who = (list,a,b) => P.players(list.map(p => ({...p,pen:pen(p.side),mark:mark(p.side),score:S.score[p.side-1],on:!done && S.turn === p.side})),T.wins,a+' : '+b);
    if (Friends.active) { const {list} = P.pair(room); who(list,list[0].score,list[1].score); }
    else who([{name:T.you,side:me},{name:T.cpu,side:3-me}],P.series[0],P.series[1]);
    P.mark(S.n);
    $('hint').disabled = !mine;
    if (!done) P.tell(Friends.active ? '' : !mine ? T.thinking : S.got.length ? T.more : T.turn,!Friends.active && mine && S.moves < 2 && T.tap);
    else if (!Friends.active) P.finish(!S.winner ? T.draw : S.winner === me ? T.won : T.lost,S.score[me-1]+' : '+S.score[2-me]);
    else P.tell('');
    board.dataset.turn = done ? 'end' : mine ? 'me' : 'cpu';
  }
  function update(still) {
    clearTimeout(timer);
    P.save({S,me});
    render(still);
    if (S.winner == null && S.turn !== me) timer = P.think(() => play(Dots.choose(S,P.level)),S.got.length ? 360 : 460,S.got.length > 0);
  }
  function play(i) {
    if (Friends.play(i)) return;
    const mine = S.turn === me;
    if (!Dots.play(S,i)) return;
    if (mine) Soli.played();
    if (S.winner != null) P.count(!S.winner ? 2 : S.winner === me ? 0 : 1);
    update();
  }
  grid.onclick = e => {
    const b = e.target.closest('button');
    if (b && S.winner == null && S.turn === (Friends.active ? Friends.me() : me)) play(+b.dataset.i);
  };
  // Rows of flat and upright lines take turns; the arrow keys walk over them.
  function nearest(from,[dx,dy] = [0,0]) {
    const spot = b => [+b.style.getPropertyValue('--x'),+b.style.getPropertyValue('--y')], [x,y] = spot(from);
    let next, best = Infinity;
    for (const b of lines) {
      if (b.hidden) continue;
      const [X,Y] = spot(b), along = (X-x)*dx+(Y-y)*dy, off = dx || dy ? Math.abs((X-x)*dy)+Math.abs((Y-y)*dx) : Math.hypot(X-x,Y-y);
      if ((along > 0 || !dx && !dy) && along+off*2.1 < best) { best = along+off*2.1; next = b; }
    }
    return next;
  }
  grid.addEventListener('keydown',e => {
    const way = { ArrowLeft:[-1,0], ArrowRight:[1,0], ArrowUp:[0,-1], ArrowDown:[0,1] }[e.key];
    if (!way || !e.target.dataset.i) return;
    e.preventDefault();
    nearest(e.target,way)?.focus();
  });
  $('hint').onclick = () => {
    for (const b of lines) b.classList.remove('tip');
    lines[Dots.choose(S,3)].classList.add('tip');
  };
  function fresh() {
    Computer.reset();
    clearTimeout(timer);
    S = Dots.start(rules); me = P.first() ? 1 : 2;
    frame(); update();
  }
  P.begin({ parts:[sheet], fresh, busy:() => S.winner == null && S.moves > 3 });
  P.friends(Dots,rules,(s,r) => {
    clearTimeout(timer);
    const other = !S || s.n !== S.n || !lines || !room;
    S = s; room = r;
    if (other) frame();
    render(other);
  },() => '',[T.blue,T.red]);
  Friends.solo(() => { if (S) { frame(); update(true); } else fresh(); });
})();
