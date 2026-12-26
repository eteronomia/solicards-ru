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
       
      return Soli.store.getItem('solicards-finished-'+id) === day ||
        Soli.store.getItem('solicards-daily-'+id+'-win') === day;
    } catch { return false; }
  }
  function progress() {
    const names = [];
    for (const card of cards) {
      const id = card.dataset.id;
      const complete = finished(id==='mystery' ? id+'-'+Soli.edition : id, date.dateTime);  
      card.classList.toggle('finished',complete);
      const tick = card.querySelector('.tick');
      tick.textContent = complete ? '✓' : '';
      tick.setAttribute('aria-hidden',String(!complete));
      if (complete) names.push(card.querySelector('b').textContent);
    }
     
    done.textContent = names.length === cards.length ? number(names.length) + ' / ' + number(cards.length) : number(names.length);
    done.parentNode.hidden = !names.length;
    $('week').innerHTML = Soli.week(streak);
    $('all-done').hidden = names.length !== cards.length;
    if (!$('all-done').hidden) {
      const text = date.textContent + ' · ' + done.parentNode.textContent + '\n' +
        new Intl.ListFormat(Soli.script).format(names);
      Soli.shareButton(button,share,copied,text,location.origin+location.pathname);
    }
  }
  let observer, timer, version = 0;
  function refresh() {
    const day = Soli.dealDate(), current = ++version;
    date.dateTime = day;
    date.textContent = Soli.dateLabel(new Date(day+'T12:00:00'),'full',{dateStyle:'full'});
    if (art) {
      const id = art[Soli.dayIndex(day,art.length)];
      document.querySelector('[data-id="jigsaw"] img').src = '/img/jigsaw/'+id+'-s.webp';
    }
    progress();
    observer?.disconnect();
    function loadCount(card) {
      const id = card.dataset.id, line = card.querySelector('small');
      line.hidden = true;
      if (['wiezen','watten','bauernschnapsen','mus','guinote','burako','manillen','manille','botifarra'].includes(id) || id === 'mystery' || id === 'mazes' || id === 'wordsearch' || id === 'scramble' || id === 'hangman' || id === 'crossword' || id === 'twisters' || id === 'shogi') return;  
      Soli.counts(id,day).then(stats => {
        if (current !== version || !stats) return;
         
        line.textContent = Soli.summary(id === 'lines' || id === 'logic' ? [labels[0]] : labels,stats);
        line.hidden = false;
      }).catch(() => {});
    }
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver((entries, self) => {
        for (const entry of entries) if (entry.isIntersecting) {
          self.unobserve(entry.target);
          if (current === version) loadCount(entry.target);
        }
      }, {rootMargin:'200px'});
      for (const card of cards) {
        card.querySelector('small').hidden = true;
        observer.observe(card);
      }
    } else cards.forEach(loadCount);
     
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
