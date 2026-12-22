// Starts Cloudflare Web Analytics and, below it, our own record of each visit. Pages ask for /count.js and Vercel sends
// this file to every visitor except the office, which gets an empty file instead (OFFICE_IPS in build.mjs).
(function () {
  var s = document.createElement('script');
  s.defer = true;
  s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  s.setAttribute('data-cf-beacon', '{"token": "78e46f847b9240b88059ce792b2f29e1"}');
  document.head.appendChild(s);
})();

// Our own record of each visit. A tool copies this part from its master (see the README): never edit it here.
// The site's own record of each visit. It stores nothing on the device.
// Public: no company, person or account name.
;(function () {
try {
  const host = location.hostname
  const url = (host === 'ru.solicards.com' ? 'https://solicards.com' : '') + '/api/visit'
  let referrer
  try { referrer = new URL(document.referrer).hostname } catch {}
  if ([host, 'solicards.com', 'ru.solicards.com'].includes(referrer)) {
    if (window.top !== window) return // Game preview
    referrer = undefined
  }

  let id, action, played, depth, elapsed, countedAt, usedAt, sentAt, timer
  let hidden, lastWasHide, hideSent, frozen

  function on(name, handle, target = window) {
    target.addEventListener(name, event => {
      try { handle(event) } catch {}
    }, {passive: true})
  }
  function later(delay) {
    clearTimeout(timer)
    timer = setTimeout(() => { try { sign() } catch {} }, delay)
  }
  function scroll() {
    const height = Math.max(1, document.documentElement.scrollHeight - innerHeight)
    depth = Math.max(depth, Math.min(100, Math.round(100 * scrollY / height)))
  }
  function open() {
    id = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16))))
      .slice(0, 22).replace(/\+/g, '-').replace(/\//g, '_')
    countedAt = usedAt = sentAt = Date.now()
    elapsed = depth = 0
    lastWasHide = hideSent = frozen = false
    hidden = document.hidden
    action = played = undefined
    if (!hidden) later(20000)

    const page = {i: id, p: location.pathname}
    const query = new URLSearchParams(location.search)
    const campaign = ['source', 'medium', 'campaign'].map(key => query.get('utm_' + key)?.slice(0, 80) || null)
    if (campaign.some(Boolean)) page.c = campaign
    if (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1) page.k = 1
    if (navigator.webdriver) page.b = 1
    if (referrer && referrer.length <= 100 && !/^[\d.]+$|:/.test(referrer)) page.r = referrer

    fetch(url, {method: 'POST', body: JSON.stringify(page), keepalive: true})
      .then(response => response.text()).then(answer => {
        // A 1 allows reading the game's save.
        if (answer !== '1' || page.i !== id || page.p.startsWith('/embed/')) return
        const save = JSON.parse(localStorage.getItem('solicards-play')) || {}
        const date = new Date()
        const pad = number => String(number).padStart(2, '0')
        const today = [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())].join('-')
        const days = save.days
        const included = days && (Array.isArray(days) ? days.includes(today) : today in days)
        played = Math.min(5000, Math.max(0, (save.count | 0) - (included ? 1 : 0)))
      }).catch(() => {})
  }
  function count(now) {
    if (!hidden) elapsed += Math.max(0, Math.min(now, usedAt + 600000) - countedAt)
    countedAt = now
  }
  function sign(hiding, closing) {
    const now = Date.now()
    count(now)
    if (hiding) {
      hidden = true
      clearTimeout(timer)
      // Avoid reporting the same hide on pagehide.
      if (closing ? hideSent : lastWasHide && now - sentAt < 5000) return
    } else {
      later(120000)
      if (now - usedAt > 600000) return
    }
    scroll()
    const seconds = Math.min(86400, Math.floor(elapsed / 1000))
    const message = {i: id, t: seconds, s: depth, a: action, d: played, e: hiding}
    if (navigator.sendBeacon(url, JSON.stringify(message))) {
      sentAt = now
      lastWasHide = hideSent = hiding
    }
  }
  function expired(now) {
    // In sleep the server's 30 minutes can run out first.
    return now - usedAt >= 29 * 60000 || now - sentAt >= 30 * 60000
  }
  function visibility() {
    if (frozen) return
    if (document.hidden) return sign(1)
    if (expired(Date.now())) return open()
    hidden = hideSent = false
    countedAt = Date.now()
    later(5000)
  }
  function input(event) {
    if (!event.isTrusted || document.hidden) return
    const now = Date.now()
    if (expired(now)) open()
    count(now)
    usedAt = now
    action = 1
    if (now - sentAt > 150000) sign()
  }
  function start() {
    on('scroll', scroll)
    on('pagehide', () => { frozen = true; sign(1, true) })
    on('pageshow', event => { if (event.persisted) open() })
    on('visibilitychange', visibility, document)
    for (const name of ['pointerdown', 'keydown', 'wheel', 'touchstart']) on(name, input)
    open()
  }
  if (document.prerendering) on('prerenderingchange', start, document)
  else start()
} catch {}
})()
