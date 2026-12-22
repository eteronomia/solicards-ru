// Built into the cached site script so even the first open works offline.
// Read the strip and make the dialog only when someone asks for it.
function openFinder(trigger, recent, keyboard, page) {
  const [search, last, solos, cards, boards, other, empty, close] = JSON.parse(trigger.dataset.words);
  const aliases = {
    klondike:'solitaire|solitario|patience|pasjans|косынка', mines:'minesweeper|buscaminas|campo minato|démineur',
    jigsaw:'jigsaw puzzles|puzzle|yapboz', lines:'color lines|kulki',
    wordsearch:'word search|wordsearch|suchsel|caça palavras|crucipuzzle|kelime avı|поиск слов|пошук слів|ワードサーチ',
    matches:'matches|match puzzle|streichhölzer|cerillos|fósforos|palillos|allumette|fiammifero|zapałki|kibrit',
    snake:'nokia|serpiente|viborita|cobrinha|serpent|schlange|wąż|yılan|змейка|змійка|貪吃蛇|뱀 게임|지렁이|ヘビゲーム|دودة|נחש|साँप',
    ludo:'parchís|parcheesi|pachisi|mensch ärgere dich nicht|petits chevaux|chińczyk|kızma birader',
    jackaroo:'jackaroo|jakaroo|tock|toc|dog|جكارو|جاكرو', gomoku:'tic tac toe|five in a row|caro', reversi:'othello', checkers:'draughts|damas',
    shogi:'japanese chess|将棋|しょうぎ|詰将棋|쇼기|日本將棋', xiangqi:'chinese chess', star:'chinese checkers', mill:'nine mens morris', mahjong:'mah jongg',
    freecell:'carta blanca', koikoi:'hanafuda', yatzy:'yahtzee|generala', basic:'rummy', gin:'gin rummy',
    tictactoe:'tic tac toe|noughts and crosses|xo|ox|gato|filetto|jogo do galo', seabattle:'морской бой|barquitos|touché coulé|schiffchen|vaporase', dots:'dots and boxes|quadratini|petits carrés|szewc',
    riichi:'4人麻雀|リーチ麻雀|マージャン|japanese mahjong|mah jongg'
  };
  const fold = s => s.toLowerCase().normalize('NFKD').replace(/\p{Diacritic}/gu,'')
    .replace(/ł/g,'l').replace(/ı/g,'i').replace(/ß/g,'ss').replace(/[^\p{L}\p{N}\p{M}]/gu,'');
  const board = ['backgammon','checkers','chess','shogi','dots','gomoku','jackaroo','ludo','mancala','mill','reversi','seabattle','snakes','sos','star','tictactoe','xiangqi'];
  const rest = ['domino','g2048','tombola','jigsaw','lines','logic','matches','mexicantrain','mines','okey','remiro','riichi','snake','sudoku','wordsearch','yatzy'];
  const games = new Map();
  const keysOf = ({id,name,url}) => [name,id,url.split('/').at(-2),...(aliases[id] || '').split('|')].map(fold);
  // The page with every game of a language has its list already: the same names and aliases filter it.
  if (page) {
    const status = page.nextElementSibling, groups = document.querySelectorAll('.group');
    const rows = [...document.querySelectorAll('.group li')].map(li => {
      const a = li.firstChild;
      return {li, a, keys:keysOf({id:a.dataset.id, name:a.querySelector('b').textContent, url:a.pathname})};
    });
    const find = () => {
      const q = fold(page.value);
      for (const {li,keys} of rows) li.hidden = !keys.some(s => s.includes(q));
      for (const section of groups) section.hidden = !section.querySelector('li:not([hidden])');
      const first = rows.find(({li}) => !li.hidden)?.a;
      status.textContent = first ? '' : status.dataset.none;
      return first;
    };
    page.oninput = find;
    page.form.onsubmit = e => { e.preventDefault(); if (page.value) find()?.click(); };
    return;
  }
  for (const a of trigger.nextElementSibling.querySelectorAll('a')) {
    const id = a.dataset.game;
    const group = board.includes(id) ? boards : rest.includes(id) ? other : a.dataset.cards ? cards : solos;
    games.set(id, {id, group, url:a.pathname, name:a.textContent, pair:a.dataset.cards});
  }
  for (const [id,url,name,sign] of JSON.parse(trigger.dataset.variants)) games.set(id,{id,url,name,sign,group:sign || ['today','brain'].includes(id) ? other : solos});

  // Tiny card fans use each game's ranks and suits, without fetching deck sheets.
  const pairs = {
    klondike:[12,1,11,0], spider:[12,0,11,0], freecell:[0,1,0,0], pyramid:[9,1,2,0],
    tripeaks:[4,2,5,1], golf:[12,1,0,2], yukon:[8,1,2,2], scorpion:[7,0,11,1],
    crescent:[12,2,0,1], addiction:[1,3,2,3], fortythieves:[3,0,2,0], canfield:[5,1,4,0],
    russian:[9,3,8,3], eightoff:[7,1,6,1], clock:[11,2,12,3], doubleklondike:[0,1,0,1],
    spider2:[12,0,11,1], spider4:[12,2,11,3], klondike3:[10,0,9,1], pyramid40:[6,3,5,2], klondike40:[0,3,6,0]
  };
  const symbols = {g2048:'2²', tombola:'90', wordsearch:'⌕', today:'▤', brain:'?', jigsaw:'🧩', lines:'🔵', logic:'▦', matches:'+', mahjong:'中', riichi:'東', mines:'⚑', yatzy:'⚄', okey:'12', remiro:'13', koikoi:'花',
    checkers:'⛀', chess:'♞', shogi:'王', sudoku:'▦', gomoku:'×○', xiangqi:'帥', reversi:'◐', backgammon:'▼▲', ludo:'⚄', jackaroo:'◉',
    mill:'⊞', mancala:'⠿', snakes:'⚂', star:'✡', domino:'⚃', mexicantrain:'⚃', tictactoe:'×○', seabattle:'×•', dots:'∷', sos:'SOS', snake:'♠'};
  function picture({id,pair}) {
    const icon = document.createElement('span');
    icon.setAttribute('aria-hidden','true');
    icon.dir = 'ltr';
    const {sign} = games.get(id);
    if (sign) { icon.textContent = sign; return icon; }
    if (symbols[id]) {
      icon.textContent = symbols[id];
      if (['backgammon','jackaroo','ludo','mill','mancala','logic','matches','snake','snakes','star','domino','mexicantrain','tictactoe','seabattle','dots','sos'].includes(id)) {
        const img = new Image();
        img.alt = '';
        img.onload = () => icon.replaceChildren(img);
        img.src = '/img/' + id + '.svg' + (id === 'mill' ? '#sample' : '');
      }
    } else {
      const p = pair ? pair.split(',').map(Number) : pairs[id] || [0,0,12,1];
      for (const i of [0,2]) {
        const face = document.createElement('i'), suit = p[i+1] || 0;
        face.textContent = (['A',2,3,4,5,6,7,8,9,10,'J','Q','K'][p[i]] || 'A') + '\n' + '♠♥♣♦'[suit % 4] + '\uFE0E';
        if (suit % 2) face.style.color = 'var(--color-red)';
        icon.append(face);
      }
    }
    return icon;
  }
  const dialog = document.createElement('dialog');
  dialog.id = 'finder';
  dialog.setAttribute('aria-label',trigger.textContent);
  dialog.innerHTML = '<div><input type="search" autocomplete="off" enterkeyhint="search"><button type="button">×</button></div><div class="find-list"></div><output></output>';
  const input = dialog.querySelector('input'), exit = dialog.querySelector('button');
  const list = dialog.querySelector('.find-list'), status = dialog.querySelector('output');
  input.placeholder = search;
  input.setAttribute('aria-label',search);
  exit.setAttribute('aria-label',close);
  // Don't cover the list with the phone keyboard when browsing by touch.
  (keyboard ? input : exit).autofocus = true;
  const groups = new Map();
  for (const label of [last,solos,cards,boards,other]) {
    const section = document.createElement('section'), heading = document.createElement('h2');
    heading.textContent = label;
    section.append(heading);
    list.append(section);
    groups.set(label,section);
  }
  const latest = recent.map(id => games.get(id)).filter(Boolean);
  for (const game of new Set([...latest,...games.values()])) {
    const {id,url,name,group} = game, link = document.createElement('a');
    link.href = url;
    if (id === trigger.dataset.current) link.setAttribute('aria-current','page');
    link.append(picture(game),name);
    if (id === 'today') list.prepend(link);
    else groups.get(latest.includes(game) ? last : group).append(link);
    game.link = link;
    game.keys = keysOf(game);
  }
  function filter() {
    const q = fold(input.value);
    let count = 0;
    for (const {link,keys} of games.values()) {
      link.hidden = !keys.some(s => s.includes(q));
      if (!link.hidden) count++;
    }
    for (const section of groups.values()) section.hidden = !section.querySelector('a:not([hidden])');
    list.scrollTop = 0;
    status.textContent = !count ? empty : q ? search + ' · ' + count.toLocaleString(document.documentElement.lang) : '';
    status.classList.toggle('found',!!count);
  }
  input.oninput = filter;
  filter();
  document.body.append(dialog);
  const dismiss = () => dialog.close();
  const resize = () => { if (!trigger.offsetWidth) dialog.close(); };
  exit.onclick = dismiss;
  dialog.onkeydown = e => {
    e.stopPropagation(); // Game shortcuts, including Undo, belong to the table.
    if (e.key === 'Escape') { e.preventDefault(); dialog.close(); }
  };
  dialog.onclick = e => {
    const link = e.target.closest('a');
    if (!link || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    // Replace the dialog's entry so Back from a game returns to the original page.
    e.preventDefault();
    location.replace(link.href);
  };
  dialog.onclose = () => {
    removeEventListener('popstate',dismiss);
    removeEventListener('resize',resize);
    dialog.remove();
    (trigger.offsetWidth ? trigger : document.querySelector('.brand')).focus({preventScroll:true});
    if (history.state?.finder) history.back();
  };
  history.pushState({finder:true},'');
  addEventListener('popstate',dismiss);
  addEventListener('resize',resize);
  dialog.showModal();
}
// What a phone needs around a table. The header, the title and the buttons take about 200 px, and an iPhone shows only
// 660 or so between its bars, so the end of the table (your hand, the die, the number keys) can start below the screen.
const Phone = (() => {
  const embed = document.body.classList.contains('embed');
  const bar = document.querySelector('.bar'), desk = embed || !bar ? null : document.querySelector('.desk'), felt = desk?.firstElementChild;
  const sideways = matchMedia('(orientation: landscape) and (max-height: 500px) and (pointer: coarse)'); // also in phone.css
  const narrow = matchMedia('(max-width: 760px)'), still = matchMedia('(prefers-reduced-motion: reduce)');

  // The height a table may plan with. Sideways there is room for the header or for the table, not for both: there the
  // table counts on the whole screen, and show() slides the page to it.
  function height() {
    if (embed) return innerHeight - 42;
    if (desk && sideways.matches) return innerHeight + desk.getBoundingClientRect().top + scrollY;
    const last = narrow.matches && document.getElementById('last-move'); // under the table on a phone
    return innerHeight - (last ? last.offsetHeight + 2 : 0);
  }

  const HANDS = '.duel:not(.chess, .checkers, .mill, .gomoku, .reversi, .xiangqi, .shogi, .star, .mancala, .ludo, .snakes, .backgammon, .yatzy)';
  // Slides the whole table into view when part of the board is off the screen: with the buttons above it if they fit too.
  let due = true, gliding;
  function show(now) {
    if (!desk || document.querySelector('dialog[open]')) return;
    const board = desk.querySelector('.ch-play, #board:not(.chess), .sdk, .rack, .tray, .j-table'), room = innerHeight;
    const part = (board?.offsetHeight ? board : felt).getBoundingClientRect(), box = felt.getBoundingClientRect(), top = box.top + scrollY;
    if (part.top >= -2 && part.bottom <= room + 2) return;
    const buttons = document.getElementById('new').getBoundingClientRect().top + scrollY - 4;
    let to = top + box.height - buttons <= room ? buttons : top;
    // Too tall for the screen: the hand matters most, so a card table shows its lower end and any other its top.
    // A long gallery stays where it is.
    if (box.height > room) {
      if (box.height > 2.2 * room) return;
      if (desk.querySelector(HANDS)) to = top + box.height - room;
      else if (box.top <= 0 && !now) return;
      if (Math.abs(to - scrollY) < 2) return;
    }
    due = false;
    scrollTo({ top: to, behavior: still.matches ? 'instant' : 'smooth' });
    if (still.matches) return;
    // A tap on a table that is still moving would land on the wrong card.
    desk.classList.add('gliding');
    clearTimeout(gliding);
    gliding = setTimeout(() => desk.classList.remove('gliding'), 450);
  }
  // Once, when somebody starts to play, and again after a visit to the buttons.
  if (desk && matchMedia('(pointer: coarse)').matches) {
    let playing;
    const soon = () => setTimeout(() => { if (due) show(); }, 120);
    desk.addEventListener('pointerup', () => { playing = true; soon(); });
    bar.addEventListener('click', e => { due = true; if (e.target.closest('#hint')) soon(); });
    // Turned in the middle of a game, the phone shows the table again, not the header.
    sideways.addEventListener('change', () => { if (playing) setTimeout(() => show(true), 250); });
  }

  // Small pieces under a thumb. Only touches come through here: a mouse and the keyboard work as before.
  if (desk) {
    // A full hand leaves 27 px a card. Press and slide along it: the card under the thumb rises, letting go plays that one,
    // and letting go outside the hand plays nothing.
    const HAND = '.table4 .card.mine.up, .br-hand button.card:enabled';
    let from, held, done = -1e3;
    const card = e => document.elementFromPoint(e.clientX, e.clientY)?.closest(HAND);
    const lift = c => { if (c === held) return; held?.classList.remove('held'); held = c; c?.classList.add('held'); };
    desk.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'touch' || !e.isPrimary) return;
      from = card(e);
      // The two-player tables already follow a dragged card: there the pressed one only rises.
      lift(from || e.target.closest('.duel:not(.table4) .card.mine.up'));
    });
    desk.addEventListener('pointermove', e => {
      if (from) lift(card(e));
      else if (held?.classList.contains('drag')) lift();
    });
    desk.addEventListener('pointercancel', () => { from = null; lift(); });
    desk.addEventListener('pointerup', () => {
      const c = from && held, own = from;
      from = null; lift();
      if (own) { done = performance.now(); c?.click(); }
    });
    const tap = e => {
      if (!e.isTrusted || !e.detail) return;
      if (performance.now() - done < 400) { if (e.target.closest(HAND)) e.stopImmediatePropagation(); return; }
      // Ludo: a tap beside a token goes to the nearest one that can move.
      const pawns = [...desk.querySelectorAll('.pawn.play')].map(b => {
        const r = b.getBoundingClientRect();
        return { b, d: Math.hypot(e.clientX - r.x - r.width / 2, e.clientY - r.y - r.height / 2) };
      }).sort((a, b) => a.d - b.d);
      if (pawns[0]?.d < 32 && !pawns[0].b.contains(e.target)) { e.stopPropagation(); return pawns[0].b.click(); }
      // Yatzy: the pad has 23 px rows. The first tap marks a row, the second writes it.
      const row = matchMedia('(pointer: coarse)').matches && e.target.closest('.yatzy .line.open');
      if (row && !row.classList.contains('aim')) {
        e.stopPropagation();
        const old = desk.querySelector('.line.aim'), box = r => r.querySelector('.possible');
        if (old) { old.classList.remove('aim'); box(old).textContent ||= '·'; }
        row.classList.add('aim');
        if (box(row).textContent === '·') box(row).textContent = '';
      }
    };
    desk.addEventListener('click', tap, true);
  }
  return { height, show, sideways: () => !!desk && sideways.matches };
})();
// Frames play in memory, even when the browser blocks third-party storage.
const Soli = (() => {
  const embed = document.body.classList.contains('embed'), lang = document.documentElement.lang;
  const bar = document.querySelector('.bar');
  if (bar) {
    const controls = bar.querySelector('.bar-controls');
    function fit() {
      bar.classList.remove('stacked','tight','compact');
      if (matchMedia('(max-width: 760px)').matches) return;
      const available = bar.clientWidth - 2 * parseFloat(getComputedStyle(bar).paddingInlineStart);
      if (controls.getBoundingClientRect().width > available) bar.classList.add('tight');
      if (controls.getBoundingClientRect().width > available) bar.classList.add('compact');
      const apart = () => !embed && bar.querySelector('h1').getBoundingClientRect().width + controls.getBoundingClientRect().width + parseFloat(getComputedStyle(bar).columnGap) > available + 0.1;
      // On a phone turned sideways a second row costs more than the words on a button.
      if (Phone.sideways() && apart()) bar.classList.add('tight','compact');
      if (apart()) bar.classList.add('stacked');
    }
    fit();
    addEventListener('resize', fit);
    document.fonts.ready.then(fit);
    // Hint counters and game-specific labels can change after the deal.
    new MutationObserver(changes => {
      if (changes.some(c => c.type === 'childList' || c.oldValue !== c.target.getAttribute(c.attributeName))) fit();
    }).observe(controls, { subtree:true, childList:true, attributeOldValue:true, attributeFilter:['data-n','aria-pressed'] });
  }
  // Games rebuild this dialog when a player switches decks or changes the rules.
  const rules = document.getElementById('rulesBox'), how = document.querySelector('#how h2');
  if (rules && how) {
    const link = document.createElement('a');
    link.href = '#how';
    link.textContent = how.textContent;
    link.onclick = () => rules.close();
    new MutationObserver(changes => {
      if (!rules.open) return;
      if (!rules.contains(link)) rules.prepend(link);
      // Focus the instructions on opening, but leave a deck change alone.
      if (changes.some(c => c.attributeName === 'open')) link.focus();
    }).observe(rules, { childList:true, attributeFilter:['open'] });
  }
  let store;
  if (!embed) try { store = window.localStorage; } catch {}
  const persistent = !!store;
  if (!store) { const data = new Map(); store = { getItem: (k) => data.get(k) ?? null, setItem: (k,v) => data.set(k,String(v)) }; }
  // Local calendar days, including the two clock changes each year.
  const key = 'solicards-play';
  function history() { try { return JSON.parse(store.getItem(key)) || {}; } catch { return {}; } }
  function date(offset = 0) {
    const d = new Date(); d.setDate(d.getDate() + offset);
    return [d.getFullYear(), d.getMonth()+1, d.getDate()].map((n) => String(n).padStart(2,'0')).join('-');
  }
  function week(label) {
    if (embed) return '';
    const { days = [], streak = 0 } = history();
    const n = days.includes(date()) || days.includes(date(-1)) ? streak : 0;
    return `<section class="week">${label.replace('{}',n.toLocaleString(lang))}<div>${Array.from({ length: 7 }, (_,i) => {
      const day = date(i-6);
      return `<time datetime="${day}"${days.includes(day) ? ' class="played"' : ''}>${Number(day.slice(-2)).toLocaleString(lang)}</time>`;
    }).join('')}</div></section>`;
  }
  // The shared deal changes with the counter at midnight UTC. Streaks stay local.
  const dealDate = () => new Date().toISOString().slice(0,10);

  // The counter may be unreachable. Keep completion independent of POST retries.
  function finish(game, day) {
    if (!embed && day === dealDate()) {
      try { store.setItem('solicards-finished-' + game, day); } catch {}
    }
  }
  const options = { mode:'same-origin', redirect:'error', credentials:'omit', referrerPolicy:'no-referrer', cache:'no-store' };
  async function totals(response) {
    if (!response.ok || !response.headers.get('content-type')?.startsWith('application/json')) return;
    const stats = await response.json();
    if (!stats || !Number.isSafeInteger(stats.plays) || !Number.isSafeInteger(stats.wins) ||
        stats.plays < 0 || stats.wins < 0 || stats.wins > stats.plays) return;
    return stats;
  }
  const counts = (game, day) => fetch('/api/daily?' + new URLSearchParams({game,day}), options).then(totals);

  const number = n => n.toLocaleString(lang);
  function label(template, n) {
    const [many, one] = template.split('~');
    const singular = n === 1 || (n === 0 && (lang === 'fr' || lang === 'pt'));
    return (singular && one ? one : many).replace('{}', number(n));
  }
  function summary([played, won], {plays,wins}) {
    return label(played,plays) + (won ? ' · ' + label(won,wins) : '');
  }
  function shareButton(button, share, copied, text, url) {
    button.textContent = share;
    button.onclick = async () => {
      if (navigator.share) {
        try { await navigator.share({text,url}); return; }
        catch (e) { if (e.name === 'AbortError') return; }
      }
      try {
        await navigator.clipboard.writeText(text + ' ' + url);
        button.textContent = '✓ ' + copied;
      } catch { window.prompt(share, text + ' ' + url); }
    };
  }

  // A robot that only opens the page is not a player: a play counts from the first real touch or key.
  let human = false, met;
  const touched = new Promise((r) => { met = r; });
  const meet = (e) => { if (e.isTrusted) { human = true; met(); for (const t of ['pointerdown','keydown']) removeEventListener(t, meet, true); } };
  for (const t of ['pointerdown','keydown']) addEventListener(t, meet, true);

  // Only game and day leave this browser, plus the time on a win.
  async function report(game, day, seconds) {
    if (seconds == null && !human) {
      touched.then(() => report(game, day)).catch(() => {});
      const now = await counts(game, day);
      return now && now.plays ? now : undefined;
    }
    const action = seconds == null ? 'play' : 'win';
    const key = 'solicards-daily-' + game + '-' + action;
    const claim = () => {
      if (store.getItem(key) === day) return false;
      store.setItem(key, day);
      return true;
    };
    const first = navigator.locks && persistent ? await navigator.locks.request(key, claim) : claim();
    const data = { game, day };
    if (seconds != null) data.seconds = seconds;
    let response;
    try {
      response = first
        ? await fetch('/api/daily', { ...options, method:'POST', headers:{ 'Content-Type':'application/json' },
            body:JSON.stringify({ ...data, action }), keepalive:true })
        : await fetch('/api/daily?' + new URLSearchParams(data), options);
    } finally {
      // Let a later visit retry a failed submission without clearing tomorrow's claim.
      if (first && !response?.ok && store.getItem(key) === day) store.setItem(key, '');
    }
    const stats = await totals(response);
    if (!stats || !stats.plays) return;
    if (stats.faster !== undefined && (action !== 'win' || stats.wins < 10 ||
        !Number.isInteger(stats.faster) || stats.faster < 0 || stats.faster > 100)) return;
    return stats;
  }

  function challenge(T, game) {
    const [same, played, won, faster, share, wonIn, moves] = T.challenge;
    const line = document.getElementById('daily-line'), totals = line.querySelector('.totals');
    const panel = document.getElementById('daily-stats'), button = document.getElementById('share');
    const date = line.querySelector('.date'), description = line.querySelector('.same');
    // Keep the deal name and both counts visible even with long translations.
    function fitLine() {
      date.hidden = description.hidden = false;
      if (line.scrollWidth > line.clientWidth) date.hidden = true;
      if (line.scrollWidth > line.clientWidth) {
        description.hidden = true;
        date.hidden = false;
        if (line.scrollWidth > line.clientWidth) date.hidden = true;
      }
    }
    if (window.ResizeObserver) new ResizeObserver(fitLine).observe(line);
    document.fonts.ready.then(fitLine);
    let version = 0, midnight;
    function show(day, seconds, count) {
      const current = ++version, win = seconds != null;
      clearTimeout(midnight);
      // A regular game started from a shared link should also survive a reload.
      const url = new URL(location.href);
      if (day !== dealDate() && url.searchParams.has('daily')) {
        url.searchParams.delete('daily');
        window.history.replaceState(window.history.state, '', url);
      }
      line.hidden = day !== dealDate();
      totals.hidden = true;
      if (panel) panel.hidden = true;
      if (button) button.hidden = line.hidden || !win;
      if (line.hidden) return;
      const d = new Date(day + 'T12:00:00');
      const short = d.toLocaleDateString(lang,{ month:'2-digit', day:'2-digit' });
      line.querySelector('.long').textContent = d.toLocaleDateString(lang,{ month:'long', day:'numeric' });
      line.querySelector('.short').textContent = short;
      date.hidden = false;
      description.textContent = ' · ' + same;
      const tomorrow = new Date();
      midnight = setTimeout(() => show(''), tomorrow.setUTCHours(24,0,0,0) - Date.now() + 1);
      if (win) {
        finish(game, day);
        const clock = Math.floor(seconds/60) + ':' + String(seconds%60).padStart(2,'0');
        const text = T.gameName + ' · ' + T.daily + ' ' + short + ' · ' + wonIn.replace('{}',clock) + (count == null ? '' : ' · ' + label(moves,count));
        const url = location.origin + location.pathname.replace(/^\/embed\//,'/') + '?daily';
        shareButton(button,share,T.copied,text,url);
      }
      report(game, day, seconds).then(stats => {
        if (!stats || version !== current) return;
        const { plays, wins, faster:percent } = stats;
        const description = summary([played,won],stats);
        totals.querySelector('.long').textContent = description;
        totals.querySelector('.short').setAttribute('aria-label',description);
        totals.title = description;
        totals.querySelector('.plays').textContent = number(plays);
        totals.querySelector('.wins').textContent = number(wins);
        totals.hidden = false;
        fitLine();
        if (win) {
          panel.hidden = false;
          panel.textContent = description;
          if (percent !== undefined) {
            const rank = document.createElement('b');
            // Italian elides the article before uno, otto, undici and ottanta.
            const phrase = lang === 'it' && /^(1|8|11|8[0-9])$/.test(percent) ? faster.replace('del {}', 'dell’{}') : faster;
            rank.textContent = phrase.replace('{}', (percent/100).toLocaleString(lang,{style:'percent'}));
            panel.append(rank);
          }
        }
      }).catch(() => {});
    }
    return show;
  }
  // The original key still holds the visible game. Park it before replacing it,
  // including when a shared link is the first visit after an upgrade.
  function games(key, T, open) {
    const read = suffix => { try { return JSON.parse(store.getItem(key + suffix)); } catch {} };
    const dateOf = s => s?.day || s?.date || '';
    const valid = s => !!(s?.P || s?.seen);
    const active = read('');
    const slots = { regular: read('-regular'), daily: read('-daily') };
    const slot = date => date ? 'daily' : 'regular';
    const linked = new URLSearchParams(location.search).has('daily');
    const formatDate = date => new Date(date + 'T12:00:00').toLocaleDateString(lang);
    const started = s => !!(s?.moves || s?.board || s?.seen?.includes(2));
    // A shared link or a tap from the regular table can replace an older daily save.
    function allowToday() {
      const previous = dateOf(slots.daily);
      return !started(slots.daily) || previous === dealDate() ||
        confirm(T.gameName + ' · ' + formatDate(previous) + '\n' + T.sure);
    }
    let current = dateOf(active);
    let unparked = valid(active) ? slot(current) : null;
    const buttons = ['daily-line','again'].map(id => {
      const button = document.createElement('button');
      button.type = 'button'; button.className = 'resume-game'; button.hidden = true;
      document.getElementById(id).after(button);
      button.onclick = () => open(dateOf(other()));
      return button;
    });
    function other() { return slots[current ? 'regular' : 'daily']; }
    function select(date) {
      current = date;
      const waiting = other(), pausedDate = dateOf(waiting);
      const label = !pausedDate ? T.resume : pausedDate === dealDate() ? T.resumeDay : T.resume + ' · ' + formatDate(pausedDate);
      for (const b of buttons) {
        b.hidden = !valid(waiting);
        b.textContent = label;
      }
      const s = slots[slot(date)];
      if (valid(s) && dateOf(s) === date) return s;
    }
    function save(value) {
      const name = slot(current);
      slots[name] = valid(value) ? value : null;
      // A long undo history can fill a small browser store. Keep the position
      // even if the history has to stay in memory until the next reload.
      function write(state) {
        const json = JSON.stringify(state);
        store.setItem(key + '-' + name, slots[name] ? json : 'null');
        if (unparked === name) unparked = null;
        // Never overwrite the original if its separate copy did not fit.
        if (!unparked) store.setItem(key, state ? json : '');
      }
      try { write(value); }
      catch { if (value?.past) try { write({ ...value, past: [] }); } catch {} }
    }
    // Migrate old single-slot saves before a ?daily visit can replace them.
    if (valid(active)) save(active);
    const initial = linked && allowToday() ? dealDate() : dateOf(valid(active) ? active : slots.regular || slots.daily);
    return { select, save, initial, active, allowToday, date: () => current, waiting: () => started(other()) };
  }
  function daily(T, daysWon, dailyKey, start, game, playing, games) {
    const show = challenge(T, game);
    const $ = id => document.getElementById(id);
    const cal = $('cal'), two = (n) => String(n).padStart(2, '0');
    function askNew(next, choice = '', changingLevel = false) {
      if (!playing() && !(changingLevel && games.date() && games.waiting())) return next();
      const box = document.createElement('dialog');
      box.className = 'sure';
      box.setAttribute('aria-labelledby', 'game-choice game-warning');
      const title = document.createElement('strong');
      title.id = 'game-choice'; title.textContent = choice;
      const warning = document.createElement('p');
      warning.id = 'game-warning'; warning.textContent = T.sure;
      const row = document.createElement('div');
      const keep = document.createElement('button'), go = document.createElement('button');
      keep.textContent = T.keep; keep.onclick = () => box.close();
      go.className = 'go'; go.textContent = T.neu;
      go.onclick = () => { box.close(); next(); };
      row.append(keep, go); box.append(title, warning, row);
      box.onclick = e => { if (e.target === box) box.close(); };
      box.onclose = () => box.remove();
      document.body.append(box);
      box.showModal();
    }
    function calendar(off) {
      const now = new Date(dealDate() + 'T12:00:00'), m = new Date(now.getFullYear(), now.getMonth() + off, 1), y = m.getFullYear(), lang = document.documentElement.lang, key = (d) => `${y}-${two(m.getMonth() + 1)}-${two(d)}`;
      const days = Array.from({ length: new Date(y, m.getMonth() + 1, 0).getDate() }, (_, i) => `<button type="button" data-day="${key(i + 1)}"${new Date(y, m.getMonth(), i + 1) > now ? ' disabled' : ''}${daysWon[dailyKey(key(i + 1))] ? ' class="won"' : ''}>${i + 1}</button>`).join('');
      cal.innerHTML = `<h2>${T.other}</h2>${week(T.streak)}<p><button type="button" data-m="${off - 1}" aria-label="-">\u2039</button><b>${m.toLocaleDateString(lang, { month: 'long', year: 'numeric' })}</b><button type="button" data-m="${off + 1}" aria-label="+"${off < 0 ? '' : ' disabled'}>\u203A</button></p><div>${Array.from({ length: 7 }, (_, i) => `<i>${new Date(2024, 0, 1 + i).toLocaleDateString(lang, { weekday: 'narrow' })}</i>`).join('')}${'<i></i>'.repeat((m.getDay() + 6) % 7)}${days}</div>`;
      if (!cal.open) cal.showModal();
    }
    cal.onclick = (ev) => {
      if (ev.target === cal) return cal.close();
      const b = ev.target.closest('button');
      if (!b) return;
      if (b.dataset.m) return calendar(Number(b.dataset.m));
      cal.close();
      const day = b.dataset.day;
      askNew(() => start(day), new Date(day + 'T12:00:00').toLocaleDateString(lang, { dateStyle:'long' }));
    };
    const today = () => start(dealDate());
    $('day').onclick = () => games.date() ? askNew(today, T.daily) : games.allowToday() && today();
    $('other').onclick = () => calendar(0);
    $('past').onclick = () => calendar(0);
    return {
      today, askNew,
      show(day, seconds, moves) {
        const won = seconds != null;
        show(day, seconds, moves);
        $('day').setAttribute('aria-pressed', !!day);
        $('other').hidden = !day;
        $('daily-win').hidden = !(day && won);
        if (day && won) $('last-week').innerHTML = week(T.streak);
      }
    };
  }
  const box = document.getElementById('install'), ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
  let prompt, last;
  function offer() {
    if (!box || !persistent || (!ios && !navigator.userAgentData?.mobile && !matchMedia('(max-width: 760px)').matches) || (!prompt && !ios) || navigator.standalone || matchMedia('(display-mode: standalone)').matches) return;
    const h = history();
    if (!(h.count >= 3) || h.offered) return;
    h.offered = true;
    try { store.setItem(key,JSON.stringify(h)); } catch { return; }
    document.querySelector('.desk').after(box);
    box.hidden = false;
    const button = box.firstElementChild;
    button.onclick = () => {
      if (ios) { const p = document.createElement('span'); p.textContent = button.dataset.help; button.replaceWith(p); }
      else { box.hidden = true; prompt.prompt(); prompt = null; }
    };
    box.lastElementChild.onclick = () => { box.hidden = true; };
    addEventListener('keydown',(e) => { if (e.key === 'Escape') box.hidden = true; });
  }
  // More games for two are offered when a match is over, not between two hands: under the button of the
  // end panel, or beside the rematch when two people played.
  const words = JSON.parse(document.getElementById('cfg')?.textContent || '{}').t, button = document.getElementById('endgo');
  if (button && words?.forTwo) {
    const link = document.createElement('a'), board = document.getElementById('board');
    link.className = 'for-two';
    [link.href, link.textContent] = words.forTwo;
    const offerMore = new MutationObserver(() => {
      if (board.dataset.friend === 'end') document.getElementById('friend-actions').append(link);
      else if (button.textContent === words.again) button.after(link);
      else link.remove();
    });
    offerMore.observe(button, { childList:true });
    offerMore.observe(board, { attributeFilter:['data-friend'] });
  }
  const finder = document.querySelector('.find-games');
  function recent() {
    try {
      const ids = JSON.parse(store.getItem('solicards-recent'));
      if (Array.isArray(ids)) return ids.slice(0,4);
    } catch {}
    return [];
  }
  if (finder) finder.onclick = e => openFinder(finder, recent(), !e.detail);
  const seek = finder && document.getElementById('seek');
  if (seek) openFinder(finder, [], false, seek);
  function played() {
    if (embed) return;
    const game = finder?.dataset.current;
    if (game) {
      const ids = recent();
      if (ids[0] !== game) try {
        store.setItem('solicards-recent', JSON.stringify([game,...ids.filter(id => id !== game).slice(0,3)]));
      } catch {}
    }
    const today = date(); if (today === last) return;
    const h = history(); h.days ||= [];
    if (!h.days.includes(today)) {
      h.streak = h.days.includes(date(-1)) ? h.streak + 1 : 1;
      h.days = [...h.days.slice(-6),today]; h.count = (h.count || 0) + 1;
      try { store.setItem(key,JSON.stringify(h)); } catch { return; }
    }
    last = today; offer();
  }
  if (!embed) {
    addEventListener('beforeinstallprompt',(e) => { e.preventDefault(); prompt = e; offer(); });
    addEventListener('appinstalled',() => { if (box) box.hidden = true; });
    if (ios) offer();
    if ('serviceWorker' in navigator) {
      const first = !navigator.serviceWorker.controller;
      navigator.serviceWorker.register('/sw.js').then(() => navigator.serviceWorker.ready).then(async ({active}) => {
        if (document.readyState !== 'complete') await new Promise((ok) => addEventListener('load',ok,{ once: true }));
        if (first) active.postMessage({ page: location.pathname, assets: performance.getEntriesByType('resource').map((r) => r.name).filter((url) => url.startsWith(location.origin + '/')) });
      }).catch(() => {});
    }
  }
  return { store, height:Phone.height, show:Phone.show, sideways:Phone.sideways, played, week, games, daily, dealDate, challenge, counts, summary, finish, shareButton };
})();
