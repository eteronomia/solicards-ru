 
 
const Phone = (() => {
  const embed = document.body.classList.contains('embed');
  const bar = document.querySelector('.bar'), desk = embed || !bar ? null : document.querySelector('.desk'), felt = desk?.firstElementChild;
  const sideways = matchMedia('(orientation: landscape) and (max-height: 500px) and (pointer: coarse)');  
  const narrow = matchMedia('(max-width: 760px)'), still = matchMedia('(prefers-reduced-motion: reduce)');

   
   
  function height() {
    if (embed) return innerHeight - 42;
    if (desk && sideways.matches) return innerHeight + desk.getBoundingClientRect().top + scrollY;
    const last = narrow.matches && document.getElementById('last-move');  
    return innerHeight - (last ? last.offsetHeight + 2 : 0);
  }

  const HANDS = '.duel:not(.chess, .checkers, .mill, .gomoku, .reversi, .xiangqi, .shogi, .star, .mancala, .ludo, .snakes, .backgammon, .yatzy)';
   
  let due = true, gliding;
  function show(now) {
    if (!desk || desk.querySelector('#board.finished') || document.querySelector('dialog[open]')) return;
    const board = desk.querySelector('.ch-play, #board:not(.chess), .sdk, .rack, .tray, .j-table'), room = innerHeight;
    const part = (board?.offsetHeight ? board : felt).getBoundingClientRect(), box = felt.getBoundingClientRect(), top = box.top + scrollY;
    if (part.top >= -2 && part.bottom <= room + 2) return;
    const buttons = document.getElementById('new').getBoundingClientRect().top + scrollY - 4;
    let to = top + box.height - buttons <= room ? buttons : top;
     
     
    if (box.height > room) {
      if (box.height > 2.2 * room) return;
      if (desk.querySelector(HANDS)) to = top + box.height - room;
      else if (box.top <= 0 && !now) return;
      if (Math.abs(to - scrollY) < 2) return;
    }
    due = false;
    scrollTo({ top: to, behavior: still.matches ? 'instant' : 'smooth' });
    if (still.matches) return;
     
    desk.classList.add('gliding');
    clearTimeout(gliding);
    gliding = setTimeout(() => desk.classList.remove('gliding'), 450);
  }
   
  if (desk && matchMedia('(pointer: coarse)').matches) {
    let playing;
    const soon = () => setTimeout(() => { if (due) show(); }, 120);
    desk.addEventListener('pointerup', () => { playing = true; soon(); });
    bar.addEventListener('click', e => { due = true; if (e.target.closest('#hint')) soon(); });
     
    sideways.addEventListener('change', () => { if (playing) setTimeout(() => show(true), 250); });
  }

   
  if (desk) {
     
     
    const HAND = '.table4 .card.mine.up, .br-hand button.card:enabled';
    let from, held, done = -1e3;
    const card = e => document.elementFromPoint(e.clientX, e.clientY)?.closest(HAND);
    const lift = c => { if (c === held) return; held?.classList.remove('held'); held = c; c?.classList.add('held'); };
    desk.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'touch' || !e.isPrimary) return;
      from = card(e);
       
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
       
      const pawns = [...desk.querySelectorAll('.pawn.play')].map(b => {
        const r = b.getBoundingClientRect();
        return { b, d: Math.hypot(e.clientX - r.x - r.width / 2, e.clientY - r.y - r.height / 2) };
      }).sort((a, b) => a.d - b.d);
      if (pawns[0]?.d < 32 && !pawns[0].b.contains(e.target)) { e.stopPropagation(); return pawns[0].b.click(); }
       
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
 
const Soli = (() => {
  const embed = document.body.classList.contains('embed'), lang = document.documentElement.lang;
  const bar = document.querySelector('.bar');
  if (bar) {
    const controls = bar.querySelector('.bar-controls');
     
    const spaced = !/^(ja|zh|th)/.test(lang), pen = document.createElement('canvas').getContext('2d');
    const cramped = () => [...controls.querySelectorAll('button:not(.help),select')].some(e => {
      if (!e.offsetWidth || !spaced && e.tagName === 'BUTTON' || getComputedStyle(e).fontSize === '0px') return false;
      const c = getComputedStyle(e), words = e.tagName === 'SELECT' ? [e.selectedOptions[0]?.text || ''] : e.innerText.trim().split(/\s+/);
      pen.font = c.font;
      return Math.max(...words.map(w => pen.measureText(w).width)) > e.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight) - 2;
    });
    function fit() {
      bar.classList.remove('stacked','tight','compact','brief','small','signs');
      if (matchMedia('(max-width: 760px)').matches) {
         
        for (const step of ['brief','small','signs']) if (cramped()) bar.classList.add(step);
        return;
      }
      const available = bar.clientWidth - 2 * parseFloat(getComputedStyle(bar).paddingInlineStart);
      if (controls.getBoundingClientRect().width > available) bar.classList.add('tight');
      if (controls.getBoundingClientRect().width > available) bar.classList.add('compact');
      const apart = () => !embed && bar.querySelector('h1').getBoundingClientRect().width + controls.getBoundingClientRect().width + parseFloat(getComputedStyle(bar).columnGap) > available + 0.1;
       
      if (Phone.sideways() && apart()) bar.classList.add('tight','compact');
      if (apart()) bar.classList.add('stacked');
    }
    fit();
    addEventListener('resize', fit);
    document.fonts.ready.then(fit);
     
    new MutationObserver(changes => {
      if (changes.some(c => c.type === 'childList' || c.oldValue !== c.target.getAttribute(c.attributeName))) fit();
    }).observe(controls, { subtree:true, childList:true, attributeOldValue:true, attributeFilter:['data-n','aria-pressed','hidden'] });
     
    const levels = controls.querySelector('#opt');
    if (levels?.querySelector('[data-short]')) {
      const options = [...levels.options], full = options.map(o => o.text), phone = matchMedia('(max-width: 760px)');
      const label = open => options.forEach((o, i) => {
        const text = phone.matches && !open && o.selected ? o.dataset.short : full[i];
        if (o.text !== text) o.text = text;
      });
      const value = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value');
      Object.defineProperty(levels, 'value', { get() { return value.get.call(this); }, set(v) { value.set.call(this, v); label(); } });
      for (const type of ['pointerdown','keydown']) levels.addEventListener(type, () => label(true));
       
      levels.addEventListener('change', () => setTimeout(label));
      levels.addEventListener('blur', () => label());
      addEventListener('pointerdown', e => { if (e.target !== levels) label(); }, true);
      phone.addEventListener('change', () => label());
      label();
    }
  }
   
  const rules = document.getElementById('rulesBox'), how = document.querySelector('#how h2');
  if (rules && how) {
    const link = document.createElement('a');
    link.href = '#how';
    link.textContent = how.textContent;
    link.onclick = () => rules.close();
    new MutationObserver(changes => {
      if (!rules.open) return;
      if (!rules.contains(link)) rules.prepend(link);
       
      if (changes.some(c => c.attributeName === 'open')) link.focus();
    }).observe(rules, { childList:true, attributeFilter:['open'] });
  }
  let store;
  if (!embed) try { store = window.localStorage; } catch {}
  const persistent = !!store;
  if (!store) { const data = new Map(); store = { getItem: (k) => data.get(k) ?? null, setItem: (k,v) => data.set(k,String(v)) }; }
   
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
   
  const dealDate = () => new Date().toISOString().slice(0,10);

   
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

   
  let human = false, met;
  const touched = new Promise((r) => { met = r; });
  const meet = (e) => { if (e.isTrusted) { human = true; met(); for (const t of ['pointerdown','keydown']) removeEventListener(t, meet, true); } };
  for (const t of ['pointerdown','keydown']) addEventListener(t, meet, true);

   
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
             
            const phrase = lang === 'it' && /^(1|8|11|8[0-9])$/.test(percent) ? faster.replace('del {}', 'dell’{}') : faster;
            rank.textContent = phrase.replace('{}', (percent/100).toLocaleString(lang,{style:'percent'}));
            panel.append(rank);
          }
        }
      }).catch(() => {});
    }
    return show;
  }
   
   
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
       
       
      function write(state) {
        const json = JSON.stringify(state);
        store.setItem(key + '-' + name, slots[name] ? json : 'null');
        if (unparked === name) unparked = null;
         
        if (!unparked) store.setItem(key, state ? json : '');
      }
      try { write(value); }
      catch { if (value?.past) try { write({ ...value, past: [] }); } catch {} }
    }
     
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
  let openGames;
  async function showGames(keyboard) {
    if (finder.hasAttribute('aria-busy')) return;
    if (!openGames) {
      finder.setAttribute('aria-busy','true');
      try {
        openGames = (await import(finder.dataset.finder)).openFinder;
      } catch {
         
        const menu = document.querySelector('.games .solo-menu > button');
        menu.focus();
        menu.click();
        return;
      } finally {
        finder.removeAttribute('aria-busy');
      }
    }
    if (!document.querySelector('dialog[open]')) openGames(finder, recent(), keyboard);
  }
  if (finder) finder.onclick = e => showGames(!e.detail);
  if (finder) addEventListener('keydown', e => {
    if (e.key !== '/' || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.isComposing ||
        e.target.isContentEditable || e.target.closest('input,textarea,select') || document.querySelector('dialog[open]')) return;
    e.preventDefault();
    showGames(true);
  });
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
