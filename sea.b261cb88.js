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
// Sea battle on two grids of 10 × 10 squares. The state holds only what both players may know: the shots and
// the answers. Where the ships lie is kept outside it: in the page when you play the computer, on the server
// when you play by link. A fleet is a list of [first square, direction], 0 to the right and 1 downwards,
// in the order of its sizes.
var Sea = (() => {
  const fleets = [[4,3,3,2,2,2,1,1,1,1], [5,4,3,3,2], [5,4,4,3,3,3,2,2,2,2]];
  const near = Array.from({length:100}, (_,i) => {
    const list = [];
    for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) {
      const X = i%10 + x, Y = (i/10|0) + y;
      if ((x || y) && X >= 0 && X < 10 && Y >= 0 && Y < 10) list.push(Y*10 + X);
    }
    return list;
  });
  const beside = near.map((list,i) => list.filter(j => Math.abs(i-j) === 10 || Math.abs(i-j) === 1));
  const fits = (i,d,n) => Number.isInteger(i) && i >= 0 && (d === 0 ? i < 100 && i%10 + n <= 10 : d === 1 && i + 10*(n-1) < 100);
  const squares = ([i,d],n) => Array.from({length:n}, (_,k) => i + k*(d ? 10 : 1));

  // The numbers of the ships that overlap or touch another one, corners included.
  function clashes(ships,fleet) {
    const owner = Array(100).fill(-1), bad = new Set();
    ships.forEach((ship,k) => { if (ship) for (const i of squares(ship,fleets[fleet][k])) {
      if (owner[i] >= 0) { bad.add(k); bad.add(owner[i]); } else owner[i] = k;
    } });
    owner.forEach((k,i) => { if (k >= 0) for (const j of near[i]) if (owner[j] >= 0 && owner[j] !== k) { bad.add(k); bad.add(owner[j]); } });
    return bad;
  }
  const valid = (ships,fleet) => Array.isArray(ships) && ships.length === fleets[fleet].length &&
    ships.every((s,k) => Array.isArray(s) && s.length === 2 && fits(s[0],s[1],fleets[fleet][k])) && !clashes(ships,fleet).size;
  function random(fleet,rand = Math.random) {
    for (;;) {
      const ships = [], free = Array(100).fill(true);
      for (const n of fleets[fleet]) {
        const list = [];
        for (let i = 0; i < 100; i++) for (let d = 0; d < (n > 1 ? 2 : 1); d++) {
          if (fits(i,d,n) && squares([i,d],n).every(j => free[j])) list.push([i,d]);
        }
        if (!list.length) break;
        const ship = list[Math.floor(rand()*list.length)];
        ships.push(ship);
        for (const i of squares(ship,n)) { free[i] = false; for (const j of near[i]) free[j] = false; }
      }
      if (ships.length === fleets[fleet].length) return ships;
    }
  }

  // seen[0] is what the first player knows about the waters of the second: 0 nothing, 1 a miss, 2 a hit,
  // 3 a sunken ship, 4 water because a sunken ship lies beside it. left[0]: the sizes still to be found there.
  function start(o = {}) {
    const fleet = fleets[o.fleet] ? +o.fleet : 0;
    return { fleet, again:!!o.again, turn:1, seen:[Array(100).fill(0),Array(100).fill(0)],
      left:[fleets[fleet].slice(),fleets[fleet].slice()], shots:0, last:null, winner:null };
  }
  const legal = (s,i) => Number.isInteger(i) && s.winner == null && s.seen[s.turn-1][i] === 0;
  // The squares of the damaged ship around i, without i itself.
  function wounds(seen,i) {
    const list = [i];
    for (const j of list) for (const k of beside[j]) if (seen[k] === 2 && !list.includes(k)) list.push(k);
    return list.slice(1);
  }
  // What the owner of these ships has to say: 0 miss, 1 hit, 2 sunk.
  function answer(ships,s,i) {
    const k = ships.findIndex((ship,k) => squares(ship,fleets[s.fleet][k]).includes(i));
    if (k < 0) return 0;
    const seen = s.seen[s.turn-1];
    return squares(ships[k],fleets[s.fleet][k]).every(j => j === i || seen[j] === 2) ? 2 : 1;
  }
  function play(s,i,result) {
    if (!legal(s,i) || ![0,1,2].includes(result)) return false;
    const p = s.turn, seen = s.seen[p-1], left = s.left[p-1];
    if (result === 2) {
      const ship = [i,...wounds(seen,i)], k = left.indexOf(ship.length);
      if (k < 0) return false;
      left.splice(k,1);
      for (const j of ship) seen[j] = 3;
      for (const j of ship) for (const q of near[j]) if (!seen[q]) seen[q] = 4;
    } else seen[i] = result+1;
    s.shots++; s.last = {p,i,result};
    if (!left.length) s.winner = p;
    else if (!result || !s.again) s.turn = 3-p;
    return true;
  }

  // All a shooter may look at. The computer gets nothing else.
  const view = (s,p) => ({ seen:s.seen[p-1], left:s.left[p-1] });
  const pick = (list,rand) => list[Math.floor(rand()*list.length)];
  function choose({seen,left},level,rand = Math.random) {
    const free = seen.flatMap((v,i) => v ? [] : [i]), hit = seen.indexOf(2);
    if (!free.length) return;
    if (level === 1) {
      // Easy often goes on beside a hit, but forgets which way the ship lies and shoots anywhere otherwise.
      const around = seen.flatMap((v,i) => v === 2 ? beside[i].filter(j => !seen[j]) : []);
      return pick(around.length && rand() < .6 ? around : free,rand);
    }
    if (level === 2) {
      if (hit >= 0) {
        const ship = [hit,...wounds(seen,hit)], ends = ship.flatMap(i => beside[i].filter(j => !seen[j]));
        const line = ship.length > 1 ? ends.filter(j => ship[0]%10 === ship[1]%10 ? j%10 === hit%10 : (j/10|0) === (hit/10|0)) : ends;
        return pick(line.length ? line : ends,rand);
      }
      // Every other square is enough until only single squares are left. Medium doesn't always keep to that.
      const other = free.filter(i => (i%10 + (i/10|0)) % 2 === 0);
      return pick(left.some(n => n > 1) && other.length && rand() < .65 ? other : free,rand);
    }
    // Hard counts in how many ways each remaining ship could still cover a square.
    const score = Array(100).fill(0), ship = hit >= 0 ? [hit,...wounds(seen,hit)] : null;
    for (const n of new Set(left)) {
      const copies = left.filter(m => m === n).length;
      for (let i = 0; i < 100; i++) for (let d = 0; d < (n > 1 ? 2 : 1); d++) {
        if (!fits(i,d,n)) continue;
        const list = squares([i,d],n);
        if (!list.every(j => seen[j] === 0 || seen[j] === 2)) continue;
        // After a hit only that ship counts. Ships never touch, so a hit beside this place must be part of it.
        if (ship && !ship.every(j => list.includes(j))) continue;
        if (list.some(j => near[j].some(q => seen[q] === 2 && !list.includes(q)))) continue;
        for (const j of list) if (!seen[j]) score[j] += copies;
      }
    }
    const best = Math.max(...score);
    return pick(best ? free.filter(i => score[i] === best) : free,rand);
  }
  return { fleets, near, beside, fits, squares, clashes, valid, random, start, legal, answer, play, view, choose, wounds };
})();
if (typeof module !== 'undefined') module.exports = Sea;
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
// Sea battle on two sheets of squared paper. First lay out your ships, then shoot at the other sheet.
// The computer is only ever shown Sea.view: its own shots and the answers. Between friends the answers come from the
// room on the server, or on one screen from Friends, and a cover sheet hides the ships while the phone changes hands.
(() => {
  const P = Pencil, {$,T,board,rules} = P, seas = document.createElement('div');
  const letters = [...(T.letters || 'ABCDEFGHIJ')], name = i => letters[i%10]+((i/10|0)+1);
  const edge = `<div class="cols" aria-hidden="true">${letters.map(c => `<span>${c}</span>`).join('')}</div><div class="nums" aria-hidden="true">${letters.map((_,i) => `<span>${i+1}</span>`).join('')}</div>`;
  seas.className = 'seas';
  seas.innerHTML = `<div class="foe"><div class="sheet sea">${edge}<div class="grid">${Array.from({length:100},(_,i) => `<button type="button" data-i="${i}"></button>`).join('')}</div><div class="ghosts" aria-hidden="true"></div></div><div class="fleet" aria-hidden="true"></div></div>
<div class="own"><div class="sheet sea">${edge}<div class="harbor"><div class="ships"></div><div class="shots" aria-hidden="true">${'<i></i>'.repeat(100)}</div></div></div><div class="fleet" aria-hidden="true"></div></div>
<div class="yard"><p class="advice"></p><button type="button" class="shuffle"></button><button type="button" class="go"></button></div>
`;
  const cover = document.createElement('div');
  cover.className = 'cover'; cover.hidden = true; cover.innerHTML = '<strong></strong><button type="button"></button>';
  const find = s => seas.querySelector(s), grid = find('.grid'), harbor = find('.harbor'), dock = find('.ships'), ghosts = find('.ghosts');
  const targets = [...grid.children], shots = [...find('.shots').children];
  let {S,me = 1,ships = [],draft,phase = 'place'} = P.saved, timer, room, eyes, hidden = [], held = -1;
  const fleet = () => Sea.fleets[S.fleet];
  grid.setAttribute('role','group'); grid.setAttribute('aria-label',T.foe); harbor.setAttribute('role','group'); harbor.setAttribute('aria-label',T.own);
  find('.shuffle').textContent = T.shuffle; find('.go').textContent = T.go; cover.lastChild.textContent = T.ready;

  // Ships are drawn in ink: an outline with hatching. While they are being laid out they are buttons.
  function hulls(box,list,moving) {
    const bad = moving ? Sea.clashes(list,S.fleet) : new Set(), tag = moving ? 'button' : 'span';
    if (box.children.length !== list.length || box.dataset.moving !== String(!!moving)) {
      box.innerHTML = list.map((_,k) => `<${tag} class="hull" data-k="${k}"${moving ? ' type="button"' : ''}></${tag}>`).join('');
      box.dataset.moving = !!moving;
    }
    list.forEach((ship,k) => {
      const e = box.children[k], [i,d] = ship, n = fleet()[k];
      e.className = 'hull'+(d ? ' down' : '')+(bad.has(k) ? ' bad' : '')+(moving && k === held ? ' top' : '')+(e.classList.contains('lift') ? ' lift' : '');
      e.style.cssText = `--x:${i%10};--y:${i/10|0};--n:${n}`;
      if (moving) e.setAttribute('aria-label',T.ship.replace('{}',n)+', '+name(i)+(bad.has(k) ? '. '+T.touch : ''));
    });
    return !bad.size;
  }
  const ok = () => {
    const fine = hulls(dock,draft,true);
    find('.go').disabled = !fine;
    find('.advice').textContent = fine ? T.help : T.touch;
    find('.advice').classList.toggle('warn',!fine);
  };
  function keep() { ok(); if (!Friends.active) save(); }
  const put = (k,x,y,d) => {
    const n = fleet()[k], X = Math.max(0,Math.min(d ? 9 : 10-n,x)), Y = Math.max(0,Math.min(d ? 10-n : 9,y));
    if (draft[k][0] === Y*10+X && draft[k][1] === d) return;
    draft[k] = [Y*10+X,d];
    ok();
  };
  // Turn a ship around the square that was tapped.
  function turn(k,at = 0) {
    const [i,d] = draft[k], x = i%10, y = i/10|0;
    if (fleet()[k] > 1) put(k,d ? x-at : x+at,d ? y+at : y-at,1-d);
    keep();
  }
  dock.onpointerdown = e => {
    const el = e.target.closest('.hull');
    if (!el || dock.dataset.moving !== 'true' || e.button) return;
    const k = +el.dataset.k, box = harbor.getBoundingClientRect(), cell = box.width/10, [i,d] = draft[k];
    const gx = (e.clientX-box.left)/cell-i%10, gy = (e.clientY-box.top)/cell-(i/10|0), x = e.clientX, y = e.clientY;
    let moved = false;
    held = k; // the ship you moved last lies on top of one it overlaps
    const follow = e => {
      if (!moved && Math.hypot(e.clientX-x,e.clientY-y) < 7) return;
      moved = true; el.classList.add('lift');
      put(k,Math.round((e.clientX-box.left)/cell-gx),Math.round((e.clientY-box.top)/cell-gy),d);
    };
    el.setPointerCapture(e.pointerId);
    el.onpointermove = follow;
    el.onpointerup = el.onpointercancel = e => {
      // A quick flick may end further on than its last reported move.
      if (e.type === 'pointerup') follow(e);
      el.onpointermove = el.onpointerup = el.onpointercancel = null;
      el.classList.remove('lift');
      if (e.type === 'pointerup' && !moved) turn(k,Math.floor(Math.max(0,d ? gy : gx)));
      else keep();
    };
  };
  dock.onkeydown = e => {
    const el = e.target.closest('.hull');
    if (!el || dock.dataset.moving !== 'true') return;
    const k = +el.dataset.k, [i,d] = draft[k], by = { ArrowLeft:[-1,0], ArrowRight:[1,0], ArrowUp:[0,-1], ArrowDown:[0,1] }[e.key];
    if (by) { e.preventDefault(); put(k,i%10+by[0],(i/10|0)+by[1],d); keep(); }
    else if (['Enter',' ','r','R'].includes(e.key)) { e.preventDefault(); turn(k); }
  };
  find('.shuffle').onclick = () => { draft = Sea.random(S.fleet); keep(); };
  find('.go').onclick = () => {
    if (!Sea.valid(draft,S.fleet)) return;
    if (Friends.active) return Friends.place(draft);
    ships[me-1] = draft; ships[2-me] = Sea.random(S.fleet); phase = 'play'; draft = null;
    update();
  };

  const seat = () => eyes ?? me;
  const ink = (cls,d,n = 0) => `<svg class="ink ${cls}" viewBox="0 0 100 100" aria-hidden="true">${d.map(p => P.path(p,n)).join('')}</svg>`;
  // 1 a miss, 2 a hit, 3 sunk, 4 water beside a sunken ship.
  function mark(e,v,i,still) {
    if (+(e.dataset.v || 0) === v) return;
    const was = +(e.dataset.v || 0), cls = still || was === 2 ? '' : 'draw';
    e.dataset.v = v;
    e.innerHTML = !v ? '' : v === 1 ? `<s class="miss ${cls}"></s>` : v === 4 ? '<s></s>' : ink('hitmark x '+cls,P.strokes.x[i%3]);
  }
  // The ships of a fleet in small, the sunken ones struck out.
  function tally(box,left) {
    const rest = left.slice();
    box.innerHTML = fleet().map(n => {
      const k = rest.indexOf(n);
      if (k >= 0) rest.splice(k,1);
      return `<span class="${k < 0 ? 'sunk' : ''}" style="--n:${n}"></span>`;
    }).join('');
  }
  // A sunken ship gets its outline on the other sheet. When the game is over the rest appears in pencil.
  function wrecks(seen,all) {
    const list = [], done = new Set();
    seen.forEach((v,i) => {
      if (v !== 3 || done.has(i)) return;
      const ship = [i]; for (const j of ship) for (const q of Sea.beside[j]) if (seen[q] === 3 && !ship.includes(q)) ship.push(q);
      ship.forEach(j => done.add(j)); ship.sort((a,b) => a-b);
      list.push(`<span class="hull wreck${S.winner!=null && S.last?.p===seat() && ship.includes(S.last.i)?' decisive':''}${ship[1] - ship[0] === 10 ? ' down' : ''}" style="--x:${i%10};--y:${i/10|0};--n:${ship.length}"></span>`);
    });
    (all || []).forEach(([i,d],k) => { if (seen[i] !== 3) list.push(`<span class="hull pencil-line${d ? ' down' : ''}" style="--x:${i%10};--y:${i/10|0};--n:${fleet()[k]}"></span>`); });
    const html = list.join('');
    if (ghosts.dataset.html !== html) { ghosts.innerHTML = html; ghosts.dataset.html = html; }
  }
  function render(still = false) {
    const v = seat(), placing = phase === 'place', done = S.winner != null;
    const mine = !placing && !done && S.turn === v && cover.hidden && !(Friends.active && Friends.local && seas.dataset.wait);
    board.dataset.phase = phase;
    board.dataset.aim = done || placing ? '' : mine ? 'foe' : 'own';
    if (placing) {
      draft ??= Sea.random(S.fleet);
      ok();
      shots.forEach((e,i) => mark(e,0,i,true)); targets.forEach((e,i) => mark(e,0,i,true)); ghosts.innerHTML = ghosts.dataset.html = '';
    } else {
      const seen = S.seen[v-1], theirs = S.seen[2-v], own = Friends.active ? hidden[v-1] : ships[v-1], other = Friends.active ? hidden[2-v] : ships[2-v];
      hulls(dock,own || [],false);
      if (done && S.last?.p===3-v) own?.forEach(([start,d],k) => {
        if (Array.from({length:fleet()[k]},(_,j)=>start+j*(d?10:1)).includes(S.last.i))
          dock.children[k].classList.add('decisive');
      });
      targets.forEach((e,i) => {
        mark(e,seen[i],i,still);
        e.className = S.last?.p === v && S.last.i === i ? 'last' : '';
        e.setAttribute('aria-label',name(i)+(seen[i] ? ' '+[,T.miss,T.hit,T.sunk,T.miss][seen[i]] : ''));
        e.setAttribute('aria-disabled',!mine || !!seen[i]);
      });
      shots.forEach((e,i) => { mark(e,theirs[i],i,still); e.className = S.last?.p === 3-v && S.last.i === i ? 'last' : ''; });
      wrecks(seen,done || room?.end!=null && Friends.active ? other : null);
    }
    tally(find('.foe .fleet'),S.left[v-1]); tally(find('.own .fleet'),S.left[2-v]);
    // The figure beside a name: how many of that player's ships are still afloat.
    // Each name stands over its own sheet: the other player's on the left, where you shoot.
    const list = (Friends.active ? P.pair(room).list : [{name:T.you,side:me,score:P.series[0]},{name:T.cpu,side:3-me,score:P.series[1]}]).sort((a,b) => (a.side === v)-(b.side === v));
    P.players(list.map(p => ({...p,pen:p.side === v ? 'x' : 'o',mark:'<i class="boat" aria-hidden="true"></i>',score:S.left[2-p.side].length,on:!done && !placing && S.turn === p.side})),T.wins,list[0].score+' : '+list[1].score);
    $('hint').disabled = !mine;
    const l = S.last, word = l && [T.miss,T.hit,T.sunk][l.result];
    const by = l && (Friends.active ? Friends.local ? T.player.replace('{}',l.p === room.host+1 ? 1 : 2) : l.p === v ? T.you : T.friend : l.p === me ? T.you : T.cpu);
    const report = l ? by+': '+name(l.i)+' · '+word : '';
    if (done && !Friends.active) P.finish(S.winner === me ? T.won : T.lost,T.ending.sunk+' · '+name(l.i));
    else if (placing) P.tell('');
    else P.tell(Friends.active ? '' : mine ? l?.p === me && l.result ? T.more : T.turn : T.thinking,report || mine && T.aim);
    board.dataset.turn = done ? 'end' : placing ? 'place' : mine ? 'me' : 'cpu';
  }
  const save = () => P.save({S,me,ships,draft,phase});
  function update(still) {
    clearTimeout(timer);
    save(); render(still);
    if (phase === 'play' && S.winner == null && S.turn !== me)
      timer = P.think(() => shoot(Sea.choose(Sea.view(S,3-me),P.level)),750,S.last?.p === 3-me);
  }
  function shoot(i) {
    if (Friends.play(i)) return;
    const mine = S.turn === me;
    if (!Sea.legal(S,i)) return;
    Sea.play(S,i,Sea.answer(ships[2-S.turn],S,i));
    if (mine) Soli.played();
    if (S.winner != null) P.count(S.winner === me ? 0 : 1);
    update();
  }
  grid.onclick = e => {
    const b = e.target.closest('button');
    if (b && b.getAttribute('aria-disabled') === 'false') shoot(+b.dataset.i);
  };
  P.walk(grid,() => 10);
  $('hint').onclick = () => {
    for (const e of targets) e.classList.remove('tip');
    targets[Sea.choose(Sea.view(S,me),3)].classList.add('tip');
  };
  function fresh() {
    Computer.reset();
    clearTimeout(timer);
    S = Sea.start(rules); me = P.first() ? 1 : 2; ships = []; draft = null; phase = 'place';
    update();
  }
  P.begin({ parts:[seas,cover], fresh, busy:() => phase === 'play' && S.winner == null && S.shots > 0 });

  // On one screen: show the result to the shooter for a moment, then cover both sheets until the other is ready.
  function hand(side) {
    delete seas.dataset.wait;
    cover.hidden = false;
    board.classList.add('covered');
    cover.firstChild.textContent = T.handover.replace('{}',T.player.replace('{}',side === room.host+1 ? 1 : 2));
    cover.lastChild.onclick = () => { cover.hidden = true; board.classList.remove('covered'); eyes = side; draft = null; render(true); };
    cover.lastChild.focus({preventScroll:true});
  }
  P.friends(Sea,rules,(s,r,fleets) => {
    clearTimeout(timer);
    const was = phase, again = room && (r.moves.length < room.moves || s.fleet !== S?.fleet);
    S = s; hidden = fleets; phase = r.ready.every(Boolean) || r.end != null && r.moves.length ? 'play' : 'place';
    if (again) draft = null;
    const first = !room;
    room = {...r,moves:r.moves.length};
    // Ships that are on the server, or whose game was given up before the first shot, stay where they are.
    const settle = () => {
      const set = phase === 'place' && (r.end != null || !Friends.local && r.ready[Friends.seat]);
      board.classList.toggle('set',set);
      if (set) hulls(dock,draft,false);
    };
    if (!Friends.local) {
      eyes = Friends.seat+1;
      if (phase === 'place' && r.ready[Friends.seat]) draft = (fleets[Friends.seat] || draft || Sea.random(s.fleet)).map(x => [...x]);
      render(first || again);
      return settle();
    }
    const next = phase === 'place' ? (r.ready[0] ? 2 : 1) : s.turn;
    if (r.end != null) { cover.hidden = true; board.classList.remove('covered'); delete seas.dataset.wait; eyes ??= s.winner || 1; render(first); return settle(); }
    settle();
    if (first && !r.moves.length && !r.ready[0]) { eyes = next; return render(true); }
    if (eyes === next && !first && cover.hidden) return render(was !== phase);
    if (first || was !== phase || phase === 'place' || again) { eyes = next; render(true); return hand(next); }
    seas.dataset.wait = 1;
    render();
    timer = setTimeout(() => hand(next),P.reduced.matches ? 500 : 1300);
  },() => '',[T.player.replace('{}',1),T.player.replace('{}',2)],(r,{seat,local,done}) => {
    const n = k => T.player.replace('{}',k === r.host ? 1 : 2);
    if (done) return local ? T.wins2.replace('{}',n(r.end)) : r.end === seat ? T.won : T.lostTo;
    if (!r.ready.every(Boolean)) return local ? n(+r.ready[0])+': '+T.place : r.ready[seat] ? T.waiting : T.place;
    return local ? T.toMove.replace('{}',n(r.turn)) : r.turn === seat ? T.turn : T.friendTurn;
  });
  Friends.solo(() => { if (S) update(true); else fresh(); });
})();
