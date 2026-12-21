(() => {
  const $ = id => document.getElementById(id);
  const lang = document.documentElement.lang;
  const {streak,labels,copied,art} = JSON.parse($('edition').dataset.words);
  const cards = [...document.querySelectorAll('#edition a[data-id]')];
  const button = $('all-done').querySelector('button'), share = button.textContent;
  const date = $('today-date'), done = $('finished');
  const number = n => n.toLocaleString(lang);
  function finished(id, day) {
    try {
      // Successful reports also cover wins saved before the collection existed.
      return Soli.store.getItem('solicards-finished-'+id) === day ||
        Soli.store.getItem('solicards-daily-'+id+'-win') === day;
    } catch { return false; }
  }
  function progress() {
    const names = [];
    for (const card of cards) {
      const complete = finished(card.dataset.id, date.dateTime);
      card.classList.toggle('finished',complete);
      const tick = card.querySelector('.tick');
      tick.textContent = complete ? '✓' : '';
      tick.setAttribute('aria-hidden',String(!complete));
      if (complete) names.push(card.querySelector('b').textContent);
    }
    done.textContent = number(names.length) + ' / ' + number(cards.length);
    $('week').innerHTML = Soli.week(streak);
    $('all-done').hidden = names.length !== cards.length;
    if (!$('all-done').hidden) {
      const text = date.textContent + ' · ' + done.parentNode.textContent + '\n' +
        new Intl.ListFormat(lang).format(names);
      Soli.shareButton(button,share,copied,text,location.origin+location.pathname);
    }
  }
  let timer, version = 0;
  function refresh() {
    const day = Soli.dealDate(), current = ++version;
    date.dateTime = day;
    date.textContent = new Date(day).toLocaleDateString(lang,{dateStyle:'full',timeZone:'UTC'});
    if (art) {
      const id = art[Math.floor(Date.parse(day)/86400000)%art.length];
      document.querySelector('[data-id="jigsaw"] img').src = '/img/jigsaw/'+id+'-s.webp';
    }
    progress();
    for (const card of cards) {
      const id = card.dataset.id, line = card.querySelector('small');
      line.hidden = true;
      if (id === 'wordsearch' || id === 'shogi') continue; // Untimed puzzles only record completion locally.
      Soli.counts(id,day).then(stats => {
        if (current !== version || !stats) return;
        // These games count plays only.
        line.textContent = Soli.summary(id === 'lines' || id === 'logic' ? [labels[0]] : labels,stats);
        line.hidden = false;
      }).catch(() => {});
    }
    // Deals change at midnight UTC, while the play history uses local dates.
    clearTimeout(timer);
    const midnight = Math.min(new Date().setHours(24,0,0,0),new Date().setUTCHours(24,0,0,0));
    timer = setTimeout(refresh,midnight-Date.now()+10);
  }
  addEventListener('storage',progress);
  addEventListener('pageshow',e => { if (e.persisted) refresh(); });
  document.addEventListener('visibilitychange',() => {
    if (!document.hidden && date.dateTime !== Soli.dealDate()) refresh();
  });
  refresh();
})();
