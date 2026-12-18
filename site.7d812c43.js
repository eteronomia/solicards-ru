// Built into the cached site script so even the first open works offline.
// Read the strip and make the dialog only when someone asks for it.
function openFinder(trigger, recent, keyboard) {
  const [search, last, solos, cards, boards, other, empty, close] = JSON.parse(trigger.dataset.words);
  const aliases = {
    klondike:'solitaire|solitario|patience|pasjans|косынка', mines:'minesweeper|buscaminas|campo minato|démineur',
    jigsaw:'jigsaw puzzles|puzzle|yapboz', lines:'color lines|kulki',
    ludo:'parchís|parcheesi|pachisi|mensch ärgere dich nicht|petits chevaux|chińczyk|kızma birader',
    gomoku:'tic tac toe|five in a row|caro', reversi:'othello', checkers:'draughts|damas',
    xiangqi:'chinese chess', star:'chinese checkers', mill:'nine mens morris', mahjong:'mah jongg',
    freecell:'carta blanca', koikoi:'hanafuda', yatzy:'yahtzee|generala', basic:'rummy', gin:'gin rummy'
  };
  const fold = s => s.toLowerCase().normalize('NFKD').replace(/\p{Diacritic}/gu,'')
    .replace(/ł/g,'l').replace(/ı/g,'i').replace(/ß/g,'ss').replace(/[^\p{L}\p{N}\p{M}]/gu,'');
  const board = ['backgammon','checkers','chess','gomoku','ludo','mancala','mill','reversi','snakes','star','xiangqi'];
  const rest = ['domino','jigsaw','lines','mexicantrain','mines','okey','remiro','sudoku','yatzy'];
  const games = new Map();
  for (const a of trigger.nextElementSibling.querySelectorAll('a')) {
    const id = a.dataset.game;
    const group = board.includes(id) ? boards : rest.includes(id) ? other : a.dataset.cards ? cards : solos;
    games.set(id, {id, group, url:a.pathname, name:a.textContent, pair:a.dataset.cards});
  }
  for (const [id,url,name] of JSON.parse(trigger.dataset.variants)) games.set(id,{id,url,name,group:['today','brain'].includes(id) ? other : solos});

  // Tiny card fans use each game's ranks and suits, without fetching deck sheets.
  const pairs = {
    klondike:[12,1,11,0], spider:[12,0,11,0], freecell:[0,1,0,0], pyramid:[9,1,2,0],
    tripeaks:[4,2,5,1], golf:[12,1,0,2], yukon:[8,1,2,2], scorpion:[7,0,11,1],
    crescent:[12,2,0,1], addiction:[1,3,2,3], fortythieves:[3,0,2,0], canfield:[5,1,4,0],
    russian:[9,3,8,3], eightoff:[7,1,6,1], clock:[11,2,12,3], doubleklondike:[0,1,0,1],
    spider2:[12,0,11,1], spider4:[12,2,11,3], klondike3:[10,0,9,1], pyramid40:[6,3,5,2], klondike40:[0,3,6,0]
  };
  const symbols = {today:'▤', brain:'?', jigsaw:'🧩', lines:'🔵', mahjong:'中', mines:'⚑', yatzy:'⚄', okey:'12', remiro:'13', koikoi:'花',
    checkers:'⛀', chess:'♞', sudoku:'▦', gomoku:'×○', xiangqi:'帥', reversi:'◐', backgammon:'▼▲', ludo:'⚄',
    mill:'⊞', mancala:'⠿', snakes:'⚂', star:'✡', domino:'⚃', mexicantrain:'⚃'};
  function picture({id,pair}) {
    const icon = document.createElement('span');
    icon.setAttribute('aria-hidden','true');
    icon.dir = 'ltr';
    if (symbols[id]) {
      icon.textContent = symbols[id];
      if (['backgammon','ludo','mill','mancala','snakes','star','domino','mexicantrain'].includes(id)) {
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
    game.keys = [name,id,url.split('/').at(-2),...(aliases[id] || '').split('|')].map(fold);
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
      if (!embed && bar.querySelector('h1').getBoundingClientRect().width + controls.getBoundingClientRect().width + parseFloat(getComputedStyle(bar).columnGap) > available + 0.1) bar.classList.add('stacked');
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
  const height = () => innerHeight - (embed ? 42 : 0);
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

  // Only game and day leave this browser, plus the time on a win.
  async function report(game, day, seconds) {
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
  const finder = document.querySelector('.find-games');
  function recent() {
    try {
      const ids = JSON.parse(store.getItem('solicards-recent'));
      if (Array.isArray(ids)) return ids.slice(0,4);
    } catch {}
    return [];
  }
  if (finder) finder.onclick = e => openFinder(finder, recent(), !e.detail);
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
  return { store, height, played, week, games, daily, dealDate, challenge, counts, summary, finish, shareButton };
})();
