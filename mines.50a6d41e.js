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
    $('opt').value = level; $('resultBox').close();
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
      const cls = state + (over && v === 2 && !mine ? ' wrong' : '') + (over && i === g.hit ? ' hit' : '') +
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
    $('back').hidden = win; $('resultBox').showModal();
  }
  function play(i, mark = flag) {
    if (over) return;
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
    $('resultBox').close(); over = flag = false; tip = null; delete g.hit;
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
