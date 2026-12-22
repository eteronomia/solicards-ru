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
// The same deductions check a deal and explain a hint. Only read a number after opening its square.
function minefield(level) {
  const [w, h, count] = [[9, 9, 10], [16, 16, 40], [30, 16, 99]][level], size = w * h;
  const near = Array.from({ length: size }, (_, i) => {
    const a = [];
    for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) {
      const j = i + y * w + x;
      if (j >= 0 && j < size && i % w + x >= 0 && i % w + x < w && j !== i) a.push(j);
    }
    return a;
  });
  function solve(board, first, visible) {
    // 0 unknown, 1 open, 2 proven mine. Never assume a player's flags are correct.
    const state = new Uint8Array(size), todo = [], edge = new Set(), mines = [];
    let left = size - count, hint;
    function put(i, mine, a, b) {
      if (state[i]) return;
      if (visible && !mine && visible[i] !== 1) { hint ||= { i, a, b, mines }; return; }
      state[i] = mine ? 2 : 1;
      if (mine) mines.push(i);
      else { left--; todo.push(i); }
      for (const j of near[i]) if (state[j] === 1) todo.push(j);
    }
    if (visible) visible.forEach((v, i) => { if (v === 1) put(i, false); });
    else put(first, false);
    while (left && !hint) {
      while (todo.length && !hint) {
        const i = todo.pop(); let n = board[i], k = 0;
        for (const j of near[i]) { if (!state[j]) k++; else if (state[j] === 2) n--; }
        if (n && n < k) { edge.add(i); continue; }
        edge.delete(i);
        if (k) for (const j of near[i]) put(j, n > 0, i);
      }
      if (!left || hint) break;
      if (mines.length === count) {
        for (let i = 0; i < size; i++) put(i, false);
        break;
      }
      // If A needs d more mines than B and only d cells belong to A alone,
      // all d are mines. Any cells belonging to B alone must then be safe.
      const sets = [];
      for (const i of edge) {
        const u = []; let n = board[i];
        for (const j of near[i]) { if (!state[j]) u.push(j); else if (state[j] === 2) n--; }
        sets.push({ i, u, n });
      }
      for (const a of sets) for (const b of sets) {
        if (a === b || a.n < b.n || Math.abs(a.i - b.i) > 2 * w + 2) continue;
        let diff = a.n - b.n;
        for (const j of a.u) if (!b.u.includes(j) && --diff < 0) break;
        if (diff) continue;
        for (const j of a.u) if (!b.u.includes(j)) put(j, true, a.i, b.i);
        for (const j of b.u) if (!a.u.includes(j)) put(j, false, a.i, b.i);
        if (hint) return hint;
      }
      if (!todo.length) break;
    }
    return visible ? hint : left === 0;
  }
  function deal(first, seed) {
    const pool = near.map((_, i) => i).filter((i) => i !== first && !near[first].includes(i));
    for (;;) {
      const board = Array(size).fill(0);
      for (let i = 0; i < count; i++) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        const k = i + Math.floor(seed / 4294967296 * (pool.length - i));
        [pool[i], pool[k]] = [pool[k], pool[i]];
        board[pool[i]] = -1;
        for (const j of near[pool[i]]) if (board[j] >= 0) board[j]++;
      }
      if (solve(board, first)) return board;
    }
  }
  return { w, h, size, count, near, deal, solve };
}
if (typeof module !== 'undefined') module.exports = minefield;

if (typeof document !== 'undefined') (() => {
  const $ = (id) => document.getElementById(id), t = JSON.parse($('cfg').textContent), grid = $('field'), key = 'solicards-mines';
  const read = (suffix = '') => { try { return JSON.parse(Soli.store.getItem(key + suffix)); } catch { return null; } };
  const write = (suffix, x) => { try { Soli.store.setItem(key + suffix, JSON.stringify(x)); } catch { /* private window */ } };
  const challenge = Soli.challenge(t, 'mines');
  const best = read('-best') || {}, clock = (s) => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  const icon = (id) => '<svg aria-hidden="true"><use href="#' + id + '"/></svg>';
  const phone = matchMedia('(max-width:760px)');
  let f, g, cells, flag, over, tip, order, past, start, clockTimer;
  const games = Soli.games(key,t,openGame);
  const save = () => games.save(over ? { level: g.level } : { ...g, past });
  function openGame(date) {
    if (g && !over) save();
    const s = games.select(date);
    fresh(s?.level ?? (date ? 1 : games.active?.level || 0), date, s);
  }
  function fresh(level, date = '', saved) {
    games.select(date);
    clearInterval(clockTimer); clockTimer = 0;
    f = minefield(level);
    g = saved || { level, date, board: null, seen: Array(f.size).fill(0), sec: 0 };
    past = saved?.past || []; over = flag = false; tip = null;
    $('opt').value = level; EndShow.reset(); $('resultBox').close();
    challenge(g.date);
    $('day').setAttribute('aria-pressed', !!g.date);
    $('mine-week').innerHTML = saved && g.date ? Soli.week(t.streak) : '';
    cells = g.seen.map((_, i) => {
      const e = document.createElement('button'); e.dataset.i = i; e.tabIndex = i ? -1 : 0; return e;
    });
    layout(); draw();
    if (date && !saved) { play(7 * f.w + 7); past = []; stats(); save(); }
    else save();
  }
  function layout() {
    const turn = phone.matches && g.level === 2, cols = turn ? f.h : f.w;
    order = cells.map((_, i) => turn ? Math.floor(i / cols) + i % cols * f.w : i);
    grid.style.setProperty('--cols', cols); grid.className = 'level' + g.level;
    grid.replaceChildren(...order.map((i) => cells[i]));
    const hard = $('opt').options[2];
    hard.textContent = hard.textContent.replace(/30×16|16×30/, turn ? '16×30' : '30×16');
    $('pan').scrollTo(0, 0);
  }
  phone.onchange = layout;
  function stats() {
    $('time').textContent = clock(g.sec);
    $('left').textContent = f.count - g.seen.filter((v) => v === 2).length;
    $('best').textContent = best[g.level] == null ? '· · ·' : clock(best[g.level]);
    $('flag').setAttribute('aria-pressed', flag); $('flag').disabled = $('hint').disabled = !!over;
    $('undo').disabled = !past.length || over === 'win';
  }
  function draw() {
    syncClock();
    stats();
    const proven = new Set(tip?.mines);
    cells.forEach((e, i) => {
      const v = g.seen[i], n = g.board?.[i], mine = over && n === -1;
      const state = v === 1 ? 'open' : v === 2 || over === 'win' ? 'marked' : mine ? 'mine' : 'closed';
      const cls = state + (over==='win' && i===g.last ? ' decisive' : '') + (over && v === 2 && !mine ? ' wrong' : '') + (over && i === g.hit ? ' hit' : '') +
        (tip?.i === i ? ' safe' : tip?.a === i || tip?.b === i ? ' clue' : proven.has(i) ? ' proven' : '');
      if (e.className === cls) return;
      e.className = cls;
      if (v === 1) { e.dataset.n = n; e.textContent = n || (tip?.a === i ? '0' : ''); }
      else e.innerHTML = state === 'closed' ? '' : icon(state === 'marked' ? 'pennant' : 'bomb');
      e.setAttribute('aria-label', (1 + Math.floor(i / f.w)) + ', ' + (1 + i % f.w) + ' · ' + (v === 1 ? n : state === 'marked' ? t.flag : mine ? t.mine : t.closed));
    });
    $('note').textContent = tip ? (g.seen[tip.i] === 2 ? t.remove + ' ' : '') +
      (!g.board ? t.first : tip.b != null ? t.pair : tip.a != null ? t.full.replace('{}', g.board[tip.a]) : t.all) :
      over ? (over === 'win' ? t.won : t.lost) : g.date && g.date !== Soli.dealDate() ? t.daily + ' · ' + g.date : t.logic;
  }
  function finish(win) {
    over = win ? 'win' : 'lost';
    if (win && (best[g.level] == null || best[g.level] > g.sec)) { best[g.level] = g.sec; write('-best', best); }
    if (win) challenge(g.date, g.sec);
    $('outcome').textContent = win ? t.won : t.lost;
    $('badge').innerHTML = icon(win ? 'pennant' : 'bomb');
    $('result').textContent = t.time + ' ' + clock(g.sec) + (best[g.level] != null ? ' · ' + t.best + ' ' + clock(best[g.level]) : '');
    $('back').hidden = win; const safe = f.size-f.count;
    EndShow.review(t,$('outcome').textContent+' · '+g.seen.filter(v=>v===1).length+'/'+safe,
      {board:grid,anchor:grid.closest('.tray'),panel:$('resultBox')});
  }
  function play(i, mark = flag) {
    if (over) return;
    g.last=i;
    const s = g.seen, around = f.near[i], v = s[i], chord = v === 1;
    if (chord && (!g.board[i] || around.filter((j) => s[j] === 2).length !== g.board[i] || !around.some((j) => !s[j]))) return;
    if (!chord && !mark && v === 2) return;
    Soli.played();
    if (g.date && !$('mine-week').hasChildNodes()) $('mine-week').innerHTML = Soli.week(t.streak);
    tip = null;
    if (!g.board && !mark) {
      g.board = f.deal(i, g.date ? Number(g.date.replaceAll('-', '')) : Math.random() * 4294967296);
    }
    past.push(s.slice());
    if (mark && !chord) s[i] = v ? 0 : 2;
    else {
      const q = chord ? around.slice() : [i];
      while (q.length) {
        const j = q.pop();
        if (s[j]) continue;
        if (g.board[j] < 0) { g.hit = j; finish(false); break; }
        s[j] = 1;
        if (!g.board[j]) q.push(...f.near[j]);
      }
      if (!over && s.filter((x) => x === 1).length === f.size - f.count) finish(true);
    }
    draw(); save();
  }
  function undo() {
    if (!past.length || over === 'win') return;
    EndShow.reset(); $('resultBox').close(); over = flag = false; tip = null; delete g.hit;
    g.seen = past.pop();
    if (!g.seen.includes(1)) g.board = null;
    draw(); save();
  }
  $('undo').onclick = $('back').onclick = undo;
  $('flag').onclick = () => { flag = !flag; stats(); };
  $('hint').onclick = () => {
    flag = false;
    const middle = Math.floor(f.h / 2) * f.w + Math.floor(f.w / 2);
    tip = g.board ? f.solve(g.board, null, g.seen) : { i: g.seen[middle] ? g.seen.indexOf(0) : middle };
    if (tip.i < 0) tip.i = middle;
    draw(); cells[tip.i].scrollIntoView({ block: 'nearest', inline: 'center' });
  };
  function ask(level, date) {
    const replacing = !date && g.date ? games.waiting() : !over && (g.board || g.seen.includes(2));
    if (!replacing || confirm(t.sure)) fresh(level, date);
    else $('opt').value = g.level;
  }
  $('new').onclick = () => g.date ? openGame('') : ask(g.level);
  $('again').onclick = () => fresh(g.level, g.date);
  $('opt').onchange = () => ask(Number($('opt').value));
  $('day').onclick = () => g.date === Soli.dealDate() ? ask(1, g.date) : games.allowToday() && openGame(Soli.dealDate());

  // Native scrolling owns a drag. A cancelled pointer or long press must never also open a tile.
  let press, timer, ignore = false;
  function stop() { clearTimeout(timer); press = null; }
  grid.onpointerdown = (e) => {
    stop(); ignore = false;
    const el = e.target.closest('button');
    if (!el || e.button || !e.isPrimary) return;
    press = e;
    if (e.pointerType !== 'mouse' && g.seen[el.dataset.i] !== 1) timer = setTimeout(() => {
      ignore = true; play(+el.dataset.i, true); stop();
    }, 470);
  };
  grid.onpointermove = (e) => { if (press && Math.hypot(e.clientX - press.clientX, e.clientY - press.clientY) > 8) { ignore = true; stop(); } };
  grid.onpointercancel = () => { ignore = true; stop(); };
  addEventListener('pointerup', stop);
  grid.oncontextmenu = (e) => {
    e.preventDefault(); const el = e.target.closest('button');
    if (el && e.pointerType !== 'touch' && !ignore && g.seen[el.dataset.i] !== 1) play(+el.dataset.i, true);
  };
  grid.onclick = (e) => { const el = e.target.closest('button'); if (el && (!ignore || !e.detail)) play(+el.dataset.i); };
  grid.onkeydown = (e) => {
    const i = +e.target.dataset.i, step = { ArrowRight: 1, ArrowLeft: -1, ArrowUp: -Number(grid.style.getPropertyValue('--cols')), ArrowDown: Number(grid.style.getPropertyValue('--cols')) }[e.key];
    if (e.key === 'f' && g.seen[i] !== 1) play(i, true);
    if (!step) return;
    e.preventDefault(); const next = cells[order[order.indexOf(i) + step]];
    if (next) { grid.querySelector('[tabindex="0"]').tabIndex = -1; next.tabIndex = 0; next.focus(); }
  };
  function syncClock() {
    if (!g.board || over || document.hidden) {
      clearInterval(clockTimer); clockTimer = 0;
    } else if (!clockTimer) {
      start = performance.now(); clockTimer = setInterval(tick, 250);
    }
  }
  function tick() {
    const dt = Math.floor((performance.now() - start) / 1000);
    if (dt) { g.sec += dt; start += dt * 1000; stats(); if (!(g.sec % 5)) save(); }
  }
  document.addEventListener('visibilitychange', () => { syncClock(); if (document.hidden) save(); });
  addEventListener('pagehide', save);
  openGame(games.initial);
})();
