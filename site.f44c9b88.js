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
  function daily(T, daysWon, dailyKey, start) {
    const $ = id => document.getElementById(id);
    const cal = $('cal'), two = (n) => String(n).padStart(2, '0');
    function calendar(off) {
      const now = new Date(), m = new Date(now.getFullYear(), now.getMonth() + off, 1), y = m.getFullYear(), lang = document.documentElement.lang, key = (d) => `${y}-${two(m.getMonth() + 1)}-${two(d)}`;
      const days = Array.from({ length: new Date(y, m.getMonth() + 1, 0).getDate() }, (_, i) => `<button type="button" data-day="${key(i + 1)}"${new Date(y, m.getMonth(), i + 1) > now ? ' disabled' : ''}${daysWon[dailyKey(key(i + 1))] ? ' class="won"' : ''}>${i + 1}</button>`).join('');
      cal.innerHTML = `<h2>${T.other}</h2>${week(T.streak)}<p><button type="button" data-m="${off - 1}" aria-label="-">\u2039</button><b>${m.toLocaleDateString(lang, { month: 'long', year: 'numeric' })}</b><button type="button" data-m="${off + 1}" aria-label="+"${off < 0 ? '' : ' disabled'}>\u203A</button></p><div>${Array.from({ length: 7 }, (_, i) => `<i>${new Date(2024, 0, 1 + i).toLocaleDateString(lang, { weekday: 'narrow' })}</i>`).join('')}${'<i></i>'.repeat((m.getDay() + 6) % 7)}${days}</div>`;
      if (!cal.open) cal.showModal();
    }
    cal.onclick = (ev) => { const b = ev.target.closest('button'); if (!b) { if (ev.target === cal) cal.close(); } else if (b.dataset.m) calendar(Number(b.dataset.m)); else { cal.close(); start(b.dataset.day); } };
    const today = () => start(date());
    $('day').onclick = today;
    $('other').onclick = () => calendar(0);
    $('past').onclick = () => calendar(0);
    return {
      today,
      show(day, won) {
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
  return { store, height, played, week, daily };
})();
