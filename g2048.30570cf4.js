// A move reads from the leading edge. Once a pair is written, neither
// member can take part again. The same pass gives the paths for the slide.
const Tiles2048 = (() => {
  function slide(cells, direction) {
    const n = Math.sqrt(cells.length), out = cells.map(() => 0), paths = [], merged = [];
    const vertical = direction === 'Up' || direction === 'Down';
    const reverse = direction === 'Down' || direction === 'Right';
    for (let line = 0; line < n; line++) {
      const row = Array.from({length:n}, (_, i) => {
        const j = reverse ? n-1-i : i;
        return vertical ? j*n + line : line*n + j;
      });
      const occupied = row.filter(i => cells[i]);
      for (let i = 0, target = 0; i < occupied.length; i++) {
        const from = occupied[i], to = row[target++];
        paths.push({from, to});
        out[to] = cells[from];
        if (cells[from] === cells[occupied[i+1]]) {
          paths.push({from:occupied[++i], to});
          out[to] *= 2;
          merged.push(to);
        }
      }
    }
    return {cells:out, paths, merged, changed:paths.some(p => p.from !== p.to)};
  }

  function stuck(cells) {
    const n = Math.sqrt(cells.length);
    return cells.every((v,i) => v && v !== cells[i+n] && (i%n === n-1 || v !== cells[i+1]));
  }

  // Draw exactly twice per spawn. Different moves change which squares are
  // free, but everyone still draws the same values on the same UTC day.
  function spawn(g) {
    function draw() {
      g.seed = (Math.imul(g.seed, 1664525) + 1013904223) >>> 0;
      return g.seed / 4294967296;
    }
    const empty = g.cells.flatMap((v,i) => v ? [] : [i]);
    g.last = empty[Math.floor(draw()*empty.length)];
    g.cells[g.last] = draw() < .9 ? 2 : 4;
  }
  function start(n, day = '', seed = Math.floor(Math.random()*4294967296)) {
    if (day) { n = 4; seed = Date.parse(day+'T00:00:00Z') / 86400000; }
    const g = {day, seed, cells:Array(n*n).fill(0), points:0, counts:{}, moves:0, merged:[], end:''};
    spawn(g);
    spawn(g);
    g.last = -1;
    return g;
  }
  function move(g, direction) {
    if (g.end) return;
    const {cells, merged, paths, changed} = slide(g.cells, direction);
    if (!changed) return;
    const next = {...g, cells, merged, counts:{...g.counts}, moves:g.moves+1};
    for (const i of merged) {
      const v = cells[i];
      next.points += v;
      next.counts[v] = (next.counts[v] || 0) + 1;
    }
    spawn(next);
    if (!g.counts[2048] && next.counts[2048]) next.end = 'goal';
    else if (stuck(cells)) next.end = 'full';
    return {next, paths};
  }
  return {start, slide, move, stuck};
})();
if (typeof module !== 'undefined') module.exports = Tiles2048;
(() => {
  const $ = id => document.getElementById(id);
  const t = JSON.parse($('cfg').textContent), board = $('tiles'), dialog = $('resultBox');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const challenge = Soli.challenge(t, 'g2048'), key = 'solicards-g2048';
  const number = v => v.toLocaleString(document.documentElement.lang);
  let book = {}, game, before, size, slot, sliding, start;
  try { book = JSON.parse(Soli.store.getItem(key)) || {}; } catch {}
  // Reserve space for the actual header and the translated line below the board.
  const desk = document.querySelector('.desk');
  function fit() {
    const bottom = desk.getBoundingClientRect().bottom + scrollY;
    const available = Soli.height() - bottom + board.offsetHeight;
    board.style.setProperty('--side', Math.max(220,Math.floor(available)-4)+'px');
  }
  const resize = new ResizeObserver(fit);
  for (const el of document.querySelectorAll('.head,.bar,#daily-line,#tally,#notice')) resize.observe(el);
  addEventListener('resize', fit);

  function save() {
    book[slot] = {game, before};
    book.active = slot;
    if (!game.day) book.size = size;
    const best = book.best ??= {};
    const record = best[size] ??= {points:0, tile:0};
    record.points = Math.max(record.points,game.points);
    record.tile = Math.max(record.tile,...game.cells);
    try { Soli.store.setItem(key,JSON.stringify(book)); } catch {}
  }

  function open(n, day, fresh = false) {
    size = day ? 4 : n;
    slot = day ? 'daily' : 'board'+size;
    const old = book[slot];
    if (!fresh && old?.game?.day === day && old.game.cells?.length === size*size) {
      ({game,before} = old);
    } else {
      game = Tiles2048.start(size,day);
      before = null;
    }
    $('day').setAttribute('aria-pressed',!!day);
    $('opt').value = size;
    $('opt').disabled = !!day;
    board.style.setProperty('--n',size);
    challenge(day,game.seconds);
    save();
    paint();
  }

  const reason = () => game.end === 'goal' ? '1024 + 1024 = 2048' : t.full;
  function paint(animate = false) {
    const record = book.best[size];
    $('points').textContent = number(game.points);
    $('best').textContent = number(record.points);
    $('tile').textContent = record.tile;
    $('undo').disabled = !before;
    const message = game.end ? reason() : t.control;
    if ($('why').textContent !== message) $('why').textContent = message;
    $('see').hidden = !game.end;
    $('keep').hidden = game.end !== 'goal' || Tiles2048.stuck(game.cells);
    board.replaceChildren(...game.cells.map((v,i) => {
      const el = document.createElement('div');
      el.className = 'socket';
      if (v) {
        const tile = document.createElement('b');
        tile.className = 'counter';
        tile.textContent = v;
        tile.dataset.value = v;
        tile.style.setProperty('--digits',String(v).length);
        if (game.end && (game.end === 'goal' ? v === 2048 : i === game.last)) tile.classList.add('final');
        el.append(tile);
        if (animate && !reduced.matches) {
          if (game.merged.includes(i)) tile.animate({scale:['1','1.13','1']},145);
          else if (i === game.last) tile.animate({scale:['.45','1']},{duration:105,easing:'ease-out'});
        }
      }
      return el;
    }));
    if (game.end) {
      fit();
      if (animate) Soli.show();
    }
  }

  async function play(direction) {
    const result = Tiles2048.move(game,direction);
    if (!result) return;
    // The last move is already saved. Settle its visuals before starting
    // the next legal move so fast turns never overwrite one another.
    if (sliding) stop();
    Soli.played();
    before = game;
    game = result.next;
    game.started ??= Date.now();
    if (game.day && game.end === 'goal') {
      game.seconds = Math.min(86399,Math.max(1,Math.round((Date.now()-game.started)/1000)));
      challenge(game.day,game.seconds);
    }
    save();
    $('undo').disabled = false;
    const turn = sliding = [];
    if (!reduced.matches) {
      const positions = Array.from(board.children, el => el.getBoundingClientRect());
      for (const {from,to} of result.paths) {
        if (from === to) continue;
        const dx = positions[to].left-positions[from].left, dy = positions[to].top-positions[from].top;
        const tile = board.children[from].firstChild;
        tile.style.zIndex = 1;
        turn.push(tile.animate({transform:['none','translate('+dx+'px,'+dy+'px)']},
          {duration:100,easing:'cubic-bezier(.22,.62,.34,1)',fill:'forwards'}));
      }
      await Promise.allSettled(turn.map(a => a.finished));
    }
    if (turn !== sliding) return;
    sliding = null;
    paint(true);
  }

  function stop() {
    sliding?.forEach(a => a.cancel());
    sliding = start = null;
    paint();
  }
  const regular = () => [3,4,5].includes(book.size) ? book.size : 4;
  $('opt').onchange = e => { stop(); open(Number(e.target.value),''); board.focus({preventScroll:true}); };
  $('day').onclick = () => { stop(); open(regular(),game.day ? '' : Soli.dealDate()); };
  $('undo').onclick = () => {
    if (!before) return;
    stop();
    if (game.seconds && !before.seconds) challenge(before.day);
    game = before;
    before = null;
    save();
    paint();
  };
  $('new').onclick = () => {
    stop();
    if (!game.moves || game.end || confirm(t.sure)) open(size,game.day && Soli.dealDate(),true);
  };
  $('see').onclick = () => {
    $('outcome').textContent = reason();
    $('total').textContent = number(game.points);
    $('highest').textContent = Math.max(...game.cells);
    $('counting').replaceChildren(...Object.entries(game.counts).map(([v,n]) => {
      const row = document.createElement('div');
      row.textContent = n+' × '+v+' = '+number(n*v);
      return row;
    }));
    dialog.showModal();
  };
  $('back').onclick = () => dialog.close();
  $('again').onclick = () => { dialog.close(); open(size,game.day && Soli.dealDate(),true); };
  $('keep').onclick = () => { game.end = ''; save(); paint(); board.focus({preventScroll:true}); };

  document.addEventListener('keydown', e => {
    if (!['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'].includes(e.key) || e.altKey || e.ctrlKey || e.metaKey ||
        document.querySelector('dialog[open],.lang[open]') || e.target.closest('input,select,textarea,header,footer')) return;
    e.preventDefault();
    if (!e.repeat) play(e.key.slice(5));
  });
  board.onpointerdown = e => {
    if (!e.isPrimary || e.button !== 0) return;
    board.setPointerCapture(e.pointerId);
    start = e;
  };
  board.onpointercancel = e => { if (start?.pointerId === e.pointerId) start = null; };
  board.onpointermove = board.onpointerup = e => {
    if (start?.pointerId !== e.pointerId) return;
    const x = e.clientX-start.clientX, y = e.clientY-start.clientY;
    const distance = Math.max(Math.abs(x),Math.abs(y));
    // Start a clear swipe under the finger. Short flicks count on release.
    if (e.type === 'pointermove' && (distance < 28 || Math.abs(Math.abs(x)-Math.abs(y)) < 10)) return;
    start = null;
    if (distance < 18) return;
    play(Math.abs(x) > Math.abs(y) ? (x > 0 ? 'Right' : 'Left') : (y > 0 ? 'Down' : 'Up'));
  };
  const day = Soli.dealDate();
  open(regular(),new URLSearchParams(location.search).has('daily') ||
    (book.active === 'daily' && book.daily?.game?.day === day) ? day : '');
})();
