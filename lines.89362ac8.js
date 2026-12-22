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
// Cells are numbered left to right, then top to bottom. Zero means empty.
const Lines = (() => {
  const cells = Array.from({ length: 81 }, (_, i) => i);
  const step = (i, d) => i + d >= 0 && i + d < 81 && Math.abs(i % 9 - (i + d) % 9) <= 1 ? i + d : -1;
  const near = cells.map(i => [1,-1,9,-9].map(d => step(i,d)).filter(j => j >= 0));
  const runs = [];
  for (const i of cells) for (const d of [1,9,10,8]) {
    const run = [];
    for (let j = i; j >= 0; j = step(j,d)) run.push(j);
    if (run.length >= 5) runs.push(run);
  }
  const windows = cells.map(() => []);
  for (const run of runs) {
    const five = run.slice(0,5);
    for (const i of five) windows[i].push(five);
  }

  function reach(board, from) {
    const prev = Array(81).fill(-1), queue = [from];
    prev[from] = from;
    for (const i of queue) for (const j of near[i]) {
      if (!board[j] && prev[j] < 0) { prev[j] = i; queue.push(j); }
    }
    return prev;
  }
  function path(board, from, to) {
    if (!board[from] || board[to] !== 0) return [];
    const prev = reach(board,from), route = [];
    if (prev[to] < 0) return [];
    for (let j = to; j !== from; j = prev[j]) route.push(j);
    return [...route, from].reverse();
  }
  function clear(board) {
    // Count each maximal run once. Remove intersections only after scoring both lines.
    const removed = new Set();
    let points = 0;
    for (const run of runs) {
      const color = board[run[0]];
      if (!color || board[step(run[0],run[0]-run[1])] === color) continue;
      let n = 1;
      while (n < run.length && board[run[n]] === color) n++;
      if (n < 5) continue;
      points += 10 + (n-5)*5 + (points ? 10 : 0);
      for (let j = 0; j < n; j++) removed.add(run[j]);
    }
    const gone = [...removed].map(i => [i,board[i]]);
    for (const i of removed) board[i] = 0;
    return { gone, points };
  }
  function random(g, n) {
    g.seed = (Math.imul(g.seed,1664525) + 1013904223) >>> 0;
    return Math.floor(g.seed / 4294967296 * n);
  }
  function drop(g) {
    const empty = cells.filter(i => !g.board[i]), added = [];
    for (const color of g.next) {
      // Consume the same number of draws even if the board has only one vacancy.
      const k = random(g,empty.length);
      if (!empty.length) continue;
      const [i] = empty.splice(k,1);
      g.board[i] = color;
      added.push(i);
    }
    g.next = Array.from({length:3}, () => random(g,7)+1);
    return added;
  }
  function start(seed) {
    const g = { seed, score:0, board:Array(81).fill(0) };
    do {
      g.board.fill(0);
      g.next = Array.from({length:7}, () => random(g,7)+1);
      drop(g);
    } while (clear(g.board).points);
    return g;
  }
  function move(game, from, to) {
    const route = path(game.board,from,to);
    if (!route.length) return null;
    const g = { ...game, board:game.board.slice() };
    g.board[to] = g.board[from];
    g.board[from] = 0;
    let result = clear(g.board), added = [];
    if (!result.points) {
      added = drop(g);
      result = clear(g.board);
    }
    // A completely cleared board needs a new group to keep playing.
    const refill = g.board.some(Boolean) ? [] : drop(g);
    g.score += result.points;
    return { game:g, route, added, refill, ...result };
  }
  // Prefer a finish, then favour squares that strengthen several unblocked lines.
  // A square belongs to at most 20 windows, so one stronger group always beats
  // any number of weaker groups.
  const weights = [1,40,1600,64000,2560000];
  function hint(board) {
    let best, value = -Infinity;
    for (const from of cells) {
      const color = board[from];
      if (!color) continue;
      const prev = reach(board,from);
      for (const to of cells) {
        if (board[to] || prev[to] < 0) continue;
        let score = 0;
        for (const run of windows[to]) {
          let count = 0;
          for (const i of run) {
            if (i === from || !board[i]) continue;
            if (board[i] !== color) { count = -1; break; }
            count++;
          }
          if (count >= 0) score += weights[count];
        }
        if (score > value) { value = score; best = {from,to}; }
      }
    }
    return best;
  }
  const marks = [
    '<circle cx="10" cy="10" r="6"/>',
    '<path d="M3 4h14v4H3zm0 8h14v4H3z"/>',
    '<path d="M10 1 19 17H1Z"/>',
    '<path d="M8 1h4v7h7v4h-7v7H8v-7H1V8h7z"/>',
    '<path d="M10 0 19 10 10 20 1 10Z"/>',
    '<circle cx="10" cy="10" r="7" stroke="#173540" stroke-width="4" fill="none"/>',
    '<path d="M10 0l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/>'
  ];
  const marble = c => c ? '<span aria-hidden="true" class="marble" data-c="'+c+'"><svg viewBox="0 0 20 20">'+marks[c-1]+'</svg></span>' : '';
  return { path, clear, start, move, hint, marble };
})();
if (typeof module !== 'undefined') module.exports = Lines;

if (typeof document !== 'undefined') (() => {
  const $ = id => document.getElementById(id), t = JSON.parse($('cfg').textContent);
  const grid = $('lines-board'), challenge = Soli.challenge(t,'lines'), key = 'solicards-lines';
  const {marble} = Lines;
  const cells = Array.from({length:81}, (_,i) => {
    const b = document.createElement('button');
    b.dataset.i = i; b.tabIndex = i ? -1 : 0;
    grid.append(b);
    return b;
  });
  let state;
  try { state = JSON.parse(Soli.store.getItem(key)); } catch {}
  if (!state?.stats) state = { stats:{ games:0, total:0, best:0 } };
  const valid = g => g?.board?.length === 81 && Array.isArray(g.board) && g.board.some(Boolean) &&
    g.next?.length === 3 && Array.isArray(g.next) && g.next.every(c => Number.isInteger(c) && c>0 && c<=7) &&
    g.board.every(c => Number.isInteger(c) && c>=0 && c<=7) && Number.isInteger(g.seed) && Number.isInteger(g.score);
  for (const name of ['regular','daily']) {
    if (!valid(state[name]?.game)) delete state[name];
    else if (!valid(state[name].previous)) delete state[name].previous;
  }
  let mode, slot, picked, target, press, animation, suggesting;
  const full = s => s?.game.board.every(Boolean);
  function save() {
    try { Soli.store.setItem(key,JSON.stringify(state)); } catch {}
  }
  // Keep the last result in each slot until replacement, so undo also restores the average.
  function count(stats,s) {
    if (!full(s)) return;
    stats.games++; stats.total += s.game.score;
    stats.best = Math.max(stats.best,s.game.score);
  }
  function open(daily, reset = false) {
    skip();
    mode = daily ? 'daily' : 'regular';
    const day = daily ? Soli.dealDate() : '';
    slot = state[mode];
    if (reset || !slot || slot.day !== day) {
      count(state.stats,slot);
      const seed = day ? Number(day.replaceAll('-','')) : Math.floor(Math.random()*4294967296);
      slot = state[mode] = { day, game:Lines.start(seed) };
    }
    state.mode = mode;
    $('day').setAttribute('aria-pressed',daily);
    $('new').textContent = daily ? t.replay : t.newGame;
    challenge(day);
    save(); draw();
  }
  function draw() {
    picked = target = -1; press = null;
    const {board,score,next} = slot.game, over = full(slot);
    const stats = {...state.stats};
    count(stats,state.daily); count(stats,state.regular);
    $('points').textContent = score;
    $('best').textContent = stats.games ? stats.best : '···';
    $('avg').textContent = stats.games ? (stats.total/stats.games).toLocaleString(document.documentElement.lang,{maximumFractionDigits:1}) : '···';
    const incoming = next.slice(0,board.filter(c => !c).length);
    $('next').innerHTML = incoming.map(marble).join('');
    $('next').setAttribute('aria-label',incoming.map(c => t.colors[c]).join(', '));
    $('incoming').hidden = over;
    if (over) {
      $('total').textContent = $('points').parentElement.textContent;
      EndShow.review(t,t.end,{board:grid,panel:$('resultBox')});
    } else EndShow.reset();
    if (over && slot.day) Soli.finish('lines',slot.day);
    $('undo').disabled = !slot.previous;
    $('hint').disabled = over;
    cells.forEach((b,i) => {
      b.toggleAttribute('data-final',over && (slot.final?.includes(i) || slot.previous?.board[i]===0));
      b.style.background = '';
      b.innerHTML = marble(board[i]);
      b.setAttribute('aria-label', (1+Math.floor(i/9))+', '+(1+i%9)+' · '+t.colors[board[i]]);
    });
    show(-1);
  }
  function show(to, tip = false) {
    suggesting = tip;
    const board = slot.game.board;
    target = board[to] === 0 && picked >= 0 ? to : -1;
    const route = Lines.path(board,picked,target);
    cells.forEach((b,i) => {
      const cls = i === picked ? 'picked' : i === target ? route.length ? 'trail target' : 'blocked' : route.includes(i) ? 'trail' : '';
      if (b.className !== cls) b.className = cls;
      if (b.getAttribute('aria-pressed') !== String(i === picked)) b.setAttribute('aria-pressed',i === picked);
    });
    $('note').textContent = full(slot) ? '' : target >= 0 && !route.length ? t.blocked : tip ? t.tip : picked >= 0 ? t.place : t.pick;
  }
  function skip() {
    clearTimeout(animation);
    grid.getAnimations({subtree:true}).forEach(a => a.cancel());
    if (animation) { animation = null; draw(); }
  }
  function play(to) {
    const result = Lines.move(slot.game,picked,to);
    if (!result) { show(to); return; }
    Soli.played();
    slot.started = true;
    slot.previous = slot.game;
    slot.game = result.game;
    if (full(slot)) slot.final = [to,...result.added];
    save(); draw();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const {route,added,gone,points,refill} = result;
    const duration = Math.min(205,35*route.length);
    // Reveal the refill after the old line fades, even if they share a square.
    for (const i of refill) cells[i].replaceChildren();
    for (const [i,c] of gone) {
      cells[i].innerHTML = marble(c);
      cells[i].style.background = '#ffce55';
    }
    // A new ball can land in the square just vacated.
    for (const i of added) cells[i].firstChild.animate([{scale:0},{scale:1}],{delay:duration,duration:125,fill:'backwards'});
    const size = grid.getBoundingClientRect().width/9;
    cells[to].firstChild.animate(route.map(i => ({
      transform:'translate('+(i%9-to%9)*size+'px,'+(Math.floor(i/9)-Math.floor(to/9))*size+'px)'
    })),duration);
    if (points) {
      $('note').textContent = '+'+points;
      for (const [i] of gone) cells[i].firstChild.animate([{opacity:1,scale:1},{opacity:0,scale:.4}],{delay:duration+300,duration:145,fill:'forwards'});
      animation = setTimeout(skip,duration+450);
    }
  }
  $('undo').onclick = () => {
    skip();
    if (!slot.previous) return;
    slot.game = slot.previous; delete slot.previous; delete slot.final;
    save(); draw();
  };
  $('hint').onclick = e => {
    skip();
    const hint = Lines.hint(slot.game.board);
    if (!hint) return;
    picked = hint.from;
    show(hint.to,true);
    if (!e.detail) focusCell(hint.to);
  };
  $('new').onclick = () => {
    const daily = mode === 'daily';
    if (!slot.started || full(slot) || confirm(daily ? t.restart : t.sure)) open(daily,true);
  };
  $('again').onclick = () => open(mode==='daily',true);
  $('day').onclick = () => open(mode !== 'daily' || slot.day !== Soli.dealDate());
  function at(e) {
    const el = document.elementFromPoint(e.clientX,e.clientY);
    return grid.contains(el) ? Number(el.closest('button')?.dataset.i ?? -1) : -1;
  }
  grid.onpointerdown = e => {
    if (press || e.button || !e.isPrimary || full(slot)) return;
    skip();
    const i = at(e);
    grid.setPointerCapture(e.pointerId);
    press = {id:e.pointerId, before:picked, i, suggesting};
    if (slot.game.board[i]) picked = i;
    show(i);
  };
  grid.onpointermove = e => {
    if (suggesting || picked < 0 || (press ? press.id !== e.pointerId : e.pointerType !== 'mouse')) return;
    const i = at(e);
    if (i !== target) show(i);
  };
  grid.onpointerleave = () => { if (!press && !suggesting && target >= 0) show(-1); };
  grid.onpointercancel = e => {
    if (press?.id === e.pointerId) { picked = press.before; press = null; show(-1); }
  };
  grid.onpointerup = e => {
    if (press?.id !== e.pointerId) return;
    const i = at(e), {before, i:start, suggesting:tip} = press;
    press = null;
    if (i < 0 || !tip && i === before && start === i) picked = -1;
    if (picked >= 0 && slot.game.board[i] === 0) play(i);
    else show(-1);
  };
  grid.onclick = e => {
    if (e.detail || full(slot)) return;
    skip();
    const i = +e.target.dataset.i;
    if (slot.game.board[i]) picked = picked === i ? -1 : i;
    else if (picked >= 0) return play(i);
    show(-1);
  };
  function focusCell(i) {
    grid.querySelector('[tabindex="0"]').tabIndex = -1;
    cells[i].tabIndex = 0;
    cells[i].focus();
  }
  grid.onkeydown = e => {
    const i = +e.target.dataset.i;
    if (e.key === 'Escape') { picked = -1; show(-1); }
    const step = {ArrowLeft:-1,ArrowRight:1,ArrowDown:9,ArrowUp:-9}[e.key];
    if (!step) return;
    e.preventDefault();
    const j = i+step;
    if (!cells[j] || Math.abs(j%9-i%9)>1) return;
    focusCell(j); show(j);
  };
  open(new URLSearchParams(location.search).has('daily') || state.mode === 'daily');
})();
