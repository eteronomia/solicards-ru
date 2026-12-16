// Frames play in memory, even when the browser blocks third-party storage.
const Soli = (() => {
  const embed = document.body.classList.contains('embed'), lang = document.documentElement.lang;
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
  return { store, height, played, week };
})();
