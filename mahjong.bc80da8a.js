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
    games.select(date); bank(); clearInterval(timer); timer = 0; EndShow.reset(); $('won').hidden = true; stuck.close();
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
      const t = won ? past.at(-1)?.tiles[i] : P.tiles[i]; e.hidden = !t; if (!t) return;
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
    if (count() && !quiet) for (const k of [i,j]) {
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
    // Leave the last pair face up in the places it was taken from.
    past.at(-1)?.tiles.forEach((v,i) => {
      if (!v) return;
      const e = els[i]; e.hidden = false; e.disabled = true;
      e.classList.add('decisive'); e.setAttribute('aria-pressed',false);
    });
    const pairs = P.tiles.length/2;
    EndShow.present(T.ending,$('wonh').textContent+' · '+pairs+'/'+pairs,true,true);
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
      clearInterval(timer); timer = 0; EndShow.reset(); $('won').hidden = true; stuck.close();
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
