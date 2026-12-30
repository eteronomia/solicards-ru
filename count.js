(() => {
  try {
    const host = location.hostname, mirror = 'ru.solicards.com', home = 'solicards.com';
    if (window !== window.top || (host !== home && host !== mirror) || navigator.webdriver ||
        /bot|crawl|spider|headless|slurp|preview|lighthouse|facebookexternalhit/i.test(navigator.userAgent.replace(/cubot/ig,''))) return;
    const url = (host === mirror ? 'https://' + home : '') + '/api/count';
    const canonical = new URL(document.querySelector('[rel=canonical]').href).pathname;
    if (location.pathname.startsWith('/embed/')) return;
     
    const page = canonical === location.pathname ? canonical : 'other';
    const send = data => {
      try { return navigator.sendBeacon(url, JSON.stringify(data)); } catch { return false; }
    };
    const view = {page};
    let from;
    try { from = new URL(document.referrer).hostname.replace(/\.$/, ''); } catch {}
    const navigation = performance.getEntriesByType?.('navigation')[0]?.type;
    if (navigation !== 'reload' && navigation !== 'back_forward' &&
        from !== home && from !== mirror && from !== 'www.' + home) {
       
      const known = ["gemini.google.com","google.com","google.co.uk","google.de","google.it","google.fr","google.es","google.com.br","google.co.jp","bing.com","duckduckgo.com","yahoo.com","yandex.ru","yandex.com","baidu.com","ecosia.org","qwant.com","brave.com","naver.com","seznam.cz","startpage.com","sogou.com","rambler.ru","facebook.com","instagram.com","threads.net","t.co","x.com","twitter.com","youtube.com","youtu.be","pinterest.com","reddit.com","vk.com","ok.ru","tiktok.com","linkedin.com","bsky.app","t.me","whatsapp.com","wikipedia.org","chatgpt.com","perplexity.ai","claude.ai","msn.com","news.ycombinator.com"];
      view.source = !from ? 'direct' : known.find(h => from === h || from.endsWith('.' + h)) || 'other';
    }
    if (!send(view)) return;
    if (typeof Soli !== 'undefined') Soli.count = mark => send({page, ...mark});

     
    const marks = [['stayed', 30000, Infinity], ['lasted', 270000, 90000]];
    let left = marks[0][1], since, timer, touched;
    const inputs = ['touchstart','click','keydown'];
    function update(event) {
      const now = performance.now();
      if (since !== undefined) left -= now - since;
      clearTimeout(timer);
      since = undefined;
      if (!marks.length || document.hidden || event?.type === 'pagehide') return;
      if (left > 0) {
        since = now;
        timer = setTimeout(update, left);
        return;
      }
      const [mark, , fresh] = marks[0];
      if (!(now - touched < fresh)) return;
      send({page, [mark]:true});
      marks.shift();
      if (marks.length) {
        left = marks[0][1];
        update();
        return;
      }
      for (const type of inputs) removeEventListener(type, input, true);
      document.removeEventListener('visibilitychange', update);
      removeEventListener('pagehide', update);
      removeEventListener('pageshow', update);
    }
    function input(event) {
      if (document.hidden || !event.isTrusted) return;
      touched = performance.now();
      if (left <= 0) update();
    }
    for (const type of inputs) addEventListener(type, input, {capture:true, passive:true});
    document.addEventListener('visibilitychange', update);
    addEventListener('pagehide', update);
    addEventListener('pageshow', update);
    update();
  } catch {   }
})();
