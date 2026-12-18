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
    const options = { mode:'same-origin', redirect:'error', credentials:'omit', referrerPolicy:'no-referrer', cache:'no-store' };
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
    if (!response.ok || !response.headers.get('content-type')?.startsWith('application/json')) return;
    const stats = await response.json();
    if (!stats || !Number.isSafeInteger(stats.plays) || !Number.isSafeInteger(stats.wins) ||
        stats.plays < 1 || stats.wins < 0 || stats.wins > stats.plays) return;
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
    const number = n => n.toLocaleString(lang);
    function label(template, n) {
      const [many, one] = template.split('~');
      const singular = n === 1 || (n === 0 && (lang === 'fr' || lang === 'pt'));
      return (singular && one ? one : many).replace('{}', number(n));
    }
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
      totals.hidden = panel.hidden = true;
      button.hidden = line.hidden || !win;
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
        const clock = Math.floor(seconds/60) + ':' + String(seconds%60).padStart(2,'0');
        const text = T.gameName + ' · ' + T.daily + ' ' + short + ' · ' + wonIn.replace('{}',clock) + (count == null ? '' : ' · ' + label(moves,count));
        const url = location.origin + location.pathname.replace(/^\/embed\//,'/') + '?daily';
        button.textContent = share;
        button.onclick = async () => {
          if (navigator.share) {
            try { await navigator.share({text,url}); return; }
            catch (e) { if (e.name === 'AbortError') return; }
          }
          try {
            await navigator.clipboard.writeText(text + ' ' + url);
            button.textContent = '✓ ' + T.copied;
          } catch { window.prompt(share, text + ' ' + url); }
        };
      }
      report(game, day, seconds).then(stats => {
        if (!stats || version !== current) return;
        const { plays, wins, faster:percent } = stats;
        const summary = label(played,plays) + ' · ' + label(won,wins);
        totals.querySelector('.long').textContent = summary;
        totals.querySelector('.short').setAttribute('aria-label',summary);
        totals.title = summary;
        totals.querySelector('.plays').textContent = number(plays);
        totals.querySelector('.wins').textContent = number(wins);
        totals.hidden = false;
        fitLine();
        if (win) {
          panel.hidden = false;
          panel.textContent = summary;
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
  function daily(T, daysWon, dailyKey, start, game, playing) {
    const show = challenge(T, game);
    const $ = id => document.getElementById(id);
    const cal = $('cal'), two = (n) => String(n).padStart(2, '0');
    function askNew(next, choice = '') {
      if (!playing()) return next();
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
    $('day').onclick = () => askNew(today, T.daily);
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
  function played() {
    if (embed) return;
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
  return { store, height, played, week, daily, dealDate, challenge };
})();
