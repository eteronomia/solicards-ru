// One outstanding request per table. A move interrupts a search, and only the
// exact move shown consumes a step of the saved line.
function hintButtonFor(cfg, request, show, clear, spend) {
  const hint = document.getElementById('hint'), joker = document.getElementById('use-joker');
  const message = document.getElementById('hint-message');
  let worker, line = [];
  function cancel() {
    worker?.terminate();
    worker = null;
    hint.removeAttribute('aria-busy');
  }
  addEventListener('pagehide', cancel);
  document.addEventListener('visibilitychange', () => { if (document.hidden) cancel(); });
  function display() {
    if (line.length) return show(line[0]);
    message.textContent = cfg.noWay + (document.getElementById('undo').disabled ? '' : cfg.retry);
  }
  hint.onclick = () => {
    if (worker || document.hidden) return;
    const state = request();
    if (!state) return;
    message.textContent = '';
    if (line.length) return display();
    const ms = matchMedia('(pointer:coarse), (max-width:760px)').matches ? 1400 : 460;
    hint.setAttribute('aria-busy','true');
    try {
      const current = worker = new Worker(cfg.hints);
      current.onmessage = ({ data }) => {
        if (worker !== current) return;
        cancel(); line = data; display();
      };
      current.onerror = () => { if (worker === current) { cancel(); display(); } };
      current.postMessage({ ...state, ms, scripts:cfg.rules, cfg:{ game:cfg.game, seeds:!!cfg.seeds, decks:!!cfg.decks } });
    } catch { cancel(); display(); }
  };
  joker.onclick = spend;
  return {
    count(n) {
      if (joker.dataset.n === String(n || '')) return;
      joker.hidden = !n;
      joker.dataset.n = n || '';
      joker.setAttribute('aria-label',joker.title+' '+n);
    },
    changed(move) {
      cancel(); clear(); message.textContent = '';
      if (move && line.length && line[0].every((v,i)=>move[i] === v)) line.shift();
      else line = [];
    }
  };
}
(() => {
  const M = Mahjong, $ = (id) => document.getElementById(id), cfg = JSON.parse($('cfg').textContent), T = cfg.t, L = cfg.labels;
  const board = $('board'), pick = $('opt'), shape = $('shape'), sty = $('sty'), KEY = 'solicards3-mahjong';
  const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches, narrow = () => innerWidth < 720;
  const read = (k) => { try { return JSON.parse(Soli.store.getItem(k)) || {}; } catch { return {}; } };
  const write = (k,v) => { try { Soli.store.setItem(k, JSON.stringify(v)); } catch { /* private window */ } };
  const me = read('solicards-me'), look = { table: 'green', tiles: 'green', ...read('solicards-look') };
  me.pts ||= 0; me.days ||= {};
  const prefs = read(KEY + '-options'), dailyKey = (date) => 'mahjong' + date;
  let opt = prefs.opt || 2, layout = prefs.layout || 0, day = '', moves = 0, sec = 0, timer, won = false, banked = false;
  let g, P, past = [], selected = -1, els = [], width, height, hintTimer;
  const hints = hintButtonFor(cfg, () => !won && { P, grid:g }, showPair, clearHint,
    () => { if (!won && P.jok.length) shuffle(); });
  const score = () => P.tiles.filter((t) => !t).length * 10 * opt;
  const save = () => games.save(won ? null : { P, past, day, moves, sec, opt, layout });
  const count = () => P.tiles.filter(Boolean).length;
  const daily = (date) => M.seed(date + 'mahjong');
  const deck = new Image(); deck.src = '/img/mahjong.webp';
  function bank(extra = 0) {
    if (banked || !moves) return;
    const latest = read('solicards-me');
    Object.assign(me.days, latest.days);
    me.pts = (latest.pts ?? me.pts) + score() + extra;
    banked = true; write('solicards-me', { ...latest, pts: me.pts, days: me.days });
  }
  function tick() { if (!timer) timer = setInterval(() => { if (!document.hidden && !won) { sec++; stats(); if (sec % 5 === 0) save(); } }, 1000); }
  const clock = () => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
  function stats() { const all = me.pts + (banked ? 0 : score()); $('pts').textContent = all.toLocaleString(document.documentElement.lang); $('lvl').textContent = 1 + Math.floor(all / 1000); $('moves').textContent = moves; $('time').textContent = clock(); $('undo').disabled = !past.length || won; }
  function deal(date = '', level = opt, index = layout) {
    if (day && !date && !won && !banked) { save(); banked = true; }
    games.select(date); bank(); clearInterval(timer); timer = 0; $('trail')?.remove(); $('won').hidden = true; stuck.close();
    opt = level; layout = index; day = date; moves = sec = 0; past = []; won = banked = false;
    if (!day) write(KEY + '-options', { opt, layout });
    const tall = narrow(); g = M.layout(M.layouts[layout], tall);
    P = { ...M.deal(g, day ? daily(day) : Math.random), tall, jok: opt === 3 ? [1,1,1] : [] };
    calendar.show(day); save(); mount();
    if (!quiet) els.forEach((e,i) => {
      const ms = g.spots[i].y*18;
      e.classList.add('dealing');
      e.animate([{scale:'1 1'},{scale:'.05 1'}],{duration:110,delay:ms}).onfinish = () => {
        e.classList.remove('dealing'); e.animate([{scale:'.05 1'},{scale:'1 1'}],110);
      };
    });
  }
  function mount() {
    hints.changed();
    selected = -1; pick.value = opt; shape.value = layout;
    g = M.layout(M.layouts[layout], narrow());
    if (P.tall !== narrow()) {
      // Changing orientation during a game retains the exact remaining set, score and history.
      const left = count(), a = P.tiles.filter(Boolean);
      const alt = { tiles: P.tiles, proof: P.proof };
      const next = P.alt || (left === g.spots.length && day ? M.deal(g,daily(day)) :
        M.deal(g, M.seed(P.tiles.join(',')), g.spots.map((_,i) => a[i] || 0)));
      P = { ...P, ...next, alt, tall: narrow() };
      save();
    }
    board.replaceChildren();
    els = g.spots.map(({z},i) => {
      const e = document.createElement('button'); e.type = 'button'; e.dataset.i = i; e.className = 'tile';
      e.innerHTML = '<i class="mj-face"></i>'; e.style.setProperty('--light', .88 + z*.045);
      e.onclick = () => tap(i); board.append(e); return e;
    });
    size(); draw();
  }
  function size() {
    const w = board.clientWidth, top = board.getBoundingClientRect().top + scrollY;
    const flat = Soli.sideways(), h = Math.max(flat ? 240 : 370, Soli.height() - top - (flat ? 40 : narrow() ? 55 : 78)), d = g.depth;
    width = Math.floor(Math.min((w-6)/(g.w+d*.075), Math.max(flat ? 28 : narrow() ? 39 : 38, h/(g.h*1.315+d*.115)), 108));
    height = Math.round(width * 1.315);
    const dx = Math.round(width*.075), dy = Math.round(width*.115);
    board.style.height = (height*g.h + d*dy + 6) + 'px'; board.style.setProperty('--tw', width+'px'); board.style.setProperty('--th', height+'px');
    els.forEach((e,i) => {
      const {x,y,z} = g.spots[i];
      e.style.left = Math.round((w-g.w*width-d*dx)/2 + x*width + (d-z-1)*dx)+'px';
      e.style.top = Math.round(3+y*height+(d-z-1)*dy)+'px'; e.style.zIndex = 1+z*1000+y*30+x*2;
    });
  }
  function draw() {
    const lit = look['free'+opt] ?? (opt === 1);
    hints.count(P.jok.length);
    board.classList.toggle('light', lit); board.classList.toggle('indices', !!look.indices); stats();
    els.forEach((e,i) => {
      const t = P.tiles[i]; e.hidden = !t; if (!t) return;
      const f = e.firstChild, label = t < 28 ? String((t-1)%9+1) : 'ESWN'[t-28] || '';
      f.style.setProperty('--col',(t-1)%9); f.style.setProperty('--row',Math.floor((t-1)/9));
      e.dataset.mark = label; e.classList.toggle('blocked', !M.free(g,P.tiles,i));
      e.setAttribute('aria-label', String.fromCodePoint(0x1f000 + (t < 28 ? [7,25,16][Math.floor((t-1)/9)]+(t-1)%9 : t < 35 ? t-28 : t-1)) + ' ' + label);
      e.setAttribute('aria-pressed',selected === i);
    });
  }
  const stuck = document.createElement('dialog'); stuck.className = 'sure'; stuck.id = 'stuck';
  stuck.innerHTML = '<p></p><div><button></button><button class="go"></button></div>';
  stuck.firstChild.textContent = L.stuck; stuck.querySelector('button').textContent = cfg.undo; stuck.querySelector('.go').textContent = L.shuffle;
  stuck.querySelector('button').onclick = undo; stuck.querySelector('.go').onclick = shuffle;
  document.body.append(stuck);
  function check() {
    if (!count()) return win();
    if (!M.pair(g,P.tiles)) { stuck.querySelector('button').disabled = !past.length; stuck.showModal(); }
  }
  function after() { Soli.played(); moves++; tick(); selected = -1; save(); draw(); check(); }
  function tap(i) {
    if (won || !P.tiles[i]) return;
    const e = els[i], j = selected;
    if (!M.free(g,P.tiles,i)) {
      if (!quiet) e.animate([0,-3,3,-2,2,0].map((x) => ({ translate: x+'px' })), 210);
      return;
    }
    els.forEach((b) => b.classList.remove('lit'));
    if (i === j || j < 0 || M.kind(P.tiles[i]) !== M.kind(P.tiles[j])) {
      selected = i === j ? -1 : i; draw(); return;
    }
    hints.changed([Math.min(i,j), Math.max(i,j)]);
    past.push(P);
    const tiles = P.tiles.slice(); tiles[i] = tiles[j] = 0;
    const proof = P.proof.filter((p) => !p.includes(i) && !p.includes(j));
    P = { ...P, alt: null, tiles, proof: proof.length === P.proof.length-1 ? proof : [] };
    if (!quiet) for (const k of [i,j]) {
      const ghost = els[k].cloneNode(true); ghost.classList.add('vanish'); ghost.tabIndex = -1; board.append(ghost);
      ghost.animate([{opacity:1},{opacity:0,translate:'0 -8px',scale:.84}],180).onfinish = () => ghost.remove();
    }
    after();
  }
  function undo() {
    if (!past.length || won) return;
    stuck.close(); P = past.pop(); moves++; mount(); save(); check();
  }
  function shuffle() {
    hints.changed(); stuck.close(); past.push(P);
    P = { ...P, alt: null, ...M.deal(g, Math.random, P.tiles), jok: P.jok.slice(1) };
    const j = $('joker'); j.hidden = false; j.animate([{ opacity: 0, transform: 'translate(-50%,-30%) rotate(-14deg) scale(.7)' }, { opacity: 1, transform: 'translate(-50%,-50%) rotate(0deg)', offset: 0.2 }, { opacity: 1, transform: 'translate(-50%,-50%) rotate(2deg)', offset: 0.75 }, { opacity: 0, transform: 'translate(-50%,-80%) rotate(9deg) scale(.9)' }], { duration: quiet ? 700 : 1500, easing: 'ease-out' }).onfinish = () => { j.hidden = true; };
    after();
  }
  function clearHint() {
    clearTimeout(hintTimer);
    els.forEach(e => e.classList.remove('lit'));
  }
  function showPair(pair) {
    selected = -1; draw(); clearTimeout(hintTimer);
    els.forEach((e,i) => e.classList.toggle('lit', pair.includes(i)));
    hintTimer = setTimeout(() => els.forEach((e) => e.classList.remove('lit')), 1800);
  }
  function win() {
    hints.changed();
    if (day) me.days[dailyKey(day)] = 1; bank(Math.max(0,600-sec)*opt); won = true; clearInterval(timer); save(); stats();
    $('result').textContent = T.time+' '+clock()+' · '+T.moves+' '+moves;
    calendar.show(day, sec, moves);
    const show = () => { $('won').hidden = false; $('again').focus({ preventScroll: true }); };
    if (quiet || !deck.naturalWidth) return show();
    scrollTo({top:0,behavior:'instant'});
    const cv = document.createElement('canvas'), x = cv.getContext('2d'), w = Math.max(58,width), h = w*4/3;
    cv.id = 'trail'; cv.width = innerWidth; cv.height = innerHeight; document.body.append(cv);
    let fly = [], n = 0, nextFrame;
    function end() {
      clearTimeout(timeout); cancelAnimationFrame(nextFrame);
      if (cv.isConnected) { cv.remove(); show(); }
    }
    const timeout = setTimeout(end, 5000);
    cv.onclick = end;
    (function frame() {
      if (!cv.isConnected) return end();
      if (n++ % 6 === 0) fly.push({ t: Math.floor(Math.random()*42), x: innerWidth/2, y: innerHeight*.25, vx: (Math.random()-.5)*16, vy: -Math.random()*6 });
      for (const c of fly) {
        c.x += c.vx; c.y += c.vy += .6;
        if (c.y+h > cv.height) { c.y = cv.height-h; c.vy *= -.86; }
        x.drawImage(deck,c.t%9*216,Math.floor(c.t/9)*288,216,288,c.x,c.y,w,h);
      }
      fly = fly.filter((c) => c.x > -w && c.x < cv.width); nextFrame = requestAnimationFrame(frame);
    })();
  }
  const paint = () => {
    document.documentElement.dataset.table = look.table; board.dataset.tiles = look.tiles;
    sty.querySelectorAll('.sw').forEach((b) => b.setAttribute('aria-pressed', look[b.dataset.k] === b.dataset.v));
  };
  sty.innerHTML = Object.entries({table:['green','blue','wine','night'], tiles:['green','blue','bamboo']}).map(([k,v]) =>
    '<div>'+v.map((x,i) => `<button class="sw sw-${k}" data-k="${k}" data-v="${x}" aria-label="${x}" style="--col:${6+i}"></button>`).join('')+'</div>').join('') +
    `<label><input type="checkbox" id="bright"> ${L.free}</label><label><input type="checkbox" id="indices"> ${L.indices}</label>`;
  $('style').onclick = () => { $('bright').checked = look['free'+opt] ?? (opt === 1); $('indices').checked = !!look.indices; sty.showModal(); };
  sty.onclick = (ev) => {
    const b = ev.target;
    if (b === sty) return sty.close();
    if (b.dataset.k) look[b.dataset.k] = b.dataset.v;
    else if (b.matches('input')) look[b.id === 'bright' ? 'free'+opt : b.id] = b.checked;
    else return;
    write('solicards-look',look); paint(); draw();
  };
  paint();
  const games = Soli.games(KEY,T,openGame);
  const calendar = Soli.daily(T, me.days, dailyKey, openGame, 'mahjong', () => moves && !won, games);
  function openGame(date) {
    if (P && !won) save();
    const s = games.select(date);
    if (P && !!day !== !!date) banked = true;
    if (s?.P && (!P || day !== date)) {
      clearInterval(timer); timer = 0; $('trail')?.remove(); $('won').hidden = true; stuck.close();
      ({ P, past = [], day = '', moves, sec, opt, layout } = s);
      won = banked = false;
      calendar.show(day); mount(); save(); if (moves) tick(); check();
    } else if (date) deal(date, 2, 0);
    else deal();
  }
  const ordinary = () => day ? openGame('') : deal();
  $('new').onclick = () => calendar.askNew(ordinary); $('again').onclick = ordinary; $('undo').onclick = undo;
  pick.onchange = () => {
    const level = +pick.value, label = pick.selectedOptions[0].textContent;
    pick.value = opt;
    calendar.askNew(() => deal('',level,[0,1,0,2][level]), label, true);
  };
  shape.onchange = () => {
    const index = +shape.value, label = shape.selectedOptions[0].textContent;
    shape.value = layout;
    calendar.askNew(() => deal('',[2,1,3,2,2,2][index],index), label, true);
  };
  addEventListener('keydown', (ev) => { if ((ev.ctrlKey || ev.metaKey) && ev.key === 'z') { ev.preventDefault(); undo(); } });
  addEventListener('resize', () => { if (narrow() !== P.tall && !won) { stuck.close(); mount(); check(); } else size(); });
  const url = new URL(location.href);
  if (url.searchParams.has('daily')) {
    url.searchParams.delete('daily');
    history.replaceState(history.state, '', url);
  }
  openGame(games.initial);
  document.fonts.ready.then(size);
})();
