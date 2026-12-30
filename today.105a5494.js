(() => {
  const $ = id => document.getElementById(id);
  const lang = document.documentElement.lang;
  const {streak,labels,art,share,copied,practice} = JSON.parse($('edition').dataset.words);
  const cards = [...document.querySelectorAll('#edition a[data-id]')];
  const date = $('today-date'), picks = $('picks'), more = $('other-games');
  const starters = [...picks.children];
  const byId = new Map(cards.flatMap(a=>[a.dataset.id,...levels(a).map(([id])=>id)].map(id=>[id,a])));
   
  function levels(card) { return JSON.parse(card.dataset.levels || '[]'); }
  const key = card => card.dataset.key || card.dataset.id;
  function choose() {
    const ids = Soli.recent().map(id=>['klondike40','pyramid40'].includes(id) ? lang+'-'+id : id);
    for (const card of cards) {
      const own = levels(card), id = ids.find(id=>byId.get(id)===card);
      if (!own.length || !id) continue;
      const save = 'solicards3-'+id;
      let level = Number(Soli.store.getItem(save+'-opt'));
      try { level = JSON.parse(Soli.store.getItem(save))?.opt || level; } catch {}
      [card.dataset.key,card.pathname] = own[level-1] || own.find(([x])=>x===id) || own[0];
    }
    const id = ids.find(id=>byId.has(id));
    const first = byId.get(id);
    const chosen = first ? [first.parentNode] : starters;
    if (picks.children.length!==chosen.length || chosen.some((li,i)=>li!==picks.children[i])) {
      picks.replaceChildren(...chosen);
      more.replaceChildren(...cards.map(a=>a.parentNode).filter(li=>!chosen.includes(li)));
    }
    let level = '';
    try {
      const book = JSON.parse(Soli.store.getItem('solicards-mazes-v1'));
      const n = book?.[book.active]?.id;
      if (Number.isInteger(n) && n>0) level = (n-1)%4;
    } catch {}
    for (const card of cards) card.hash = Soli.dailyQuery(date.dateTime,card.dataset.id==='mazes' ? level : '').slice(1);
  }
  function finished(id, day) {
    try {
       
      return Soli.store.getItem('solicards-finished-'+id) === day ||
        Soli.store.getItem('solicards-daily-'+id+'-win') === day;
    } catch { return false; }
  }
  function progress() {
    let done = false;
    for (const card of cards) {
      const complete = [card.dataset.id,...levels(card).map(([id])=>id)].some(id => finished(Soli.dailyKey(id), date.dateTime));
      card.classList.toggle('finished',complete);
      const tick = card.querySelector('.tick');
      tick.textContent = complete ? '✓' : '';
      tick.setAttribute('aria-hidden',String(!complete));
      if (complete) done = true;
    }
     
    const freecell = byId.get('freecell');
    if (freecell) {
      let day = Soli.store.getItem('solicards-finished-freecell');
       
      if (!Soli.dayWon('freecell',day)) try {
        day = Object.keys(JSON.parse(Soli.store.getItem('solicards-me')).days).filter(k => /^freecell2/.test(k)).sort().pop().slice(8);
      } catch {}
      let link = $('practice');
      if (Soli.dayWon('freecell',day)) {
        if (!link) {
          link = document.createElement('a');
          link.id = 'practice';
          freecell.after(link);
        }
        link.href = freecell.pathname + Soli.practiceQuery(day);
        link.rel = 'nofollow';
        link.textContent = practice+' · '+Soli.dateLabel(new Date(day+'T12:00:00'),'long',{dateStyle:'long'});
      } else link?.remove();
    }
     
    if (done) Soli.markDay(date.dateTime);
    $('week').innerHTML = Soli.week(streak);
    document.querySelector('#edition .lead').hidden = !!$('week').querySelector('time.played:last-child');
    const complete = $('all-done');
    complete.hidden = !cards.every(card=>card.classList.contains('finished'));
    if (!complete.hidden) {
      const text = date.textContent + ' · ' + complete.querySelector('span').textContent;
      Soli.shareButton(complete.querySelector('button'),share,copied,text,location.origin+location.pathname+Soli.dailyQuery(date.dateTime));
    }
  }
  let timer, version = 0;
  function refresh() {
    const day = Soli.dealDate(), current = ++version;
    date.dateTime = day;
    date.textContent = Soli.dateLabel(new Date(day+'T12:00:00'),'full',{dateStyle:'full'});
    if (art) {
      const id = art[Soli.dayIndex(day,art.length)];
      document.querySelector('[data-id="jigsaw"] img').src = '/img/jigsaw/'+id+'-s.webp';
    }
    choose();
    progress();
    for (const card of cards) {
      card.querySelector('small').hidden = true;
    }
    Soli.collection(day).then(rows=>{
      if (current !== version) return;
      for (const card of cards) {
        const id=key(card), stats=rows[id];
        if (!stats) continue;
        const line=card.querySelector('small');
        line.textContent=Soli.summary(['lines','logic','reasoning'].includes(id) ? [labels[0]] : labels,stats);
        line.hidden=false;
      }
    }).catch(()=>{});
    clearTimeout(timer);
    const midnight = new Date().setHours(24,0,0,0);
    timer = setTimeout(refresh,midnight-Date.now()+10);
  }
  addEventListener('storage',e=>{
    if (!e.key || e.key.startsWith('solicards-finished-') || e.key.startsWith('solicards-daily-')) progress();
    if (!e.key || e.key==='solicards-recent' || /-opt$/.test(e.key)) choose();
  });
  addEventListener('pageshow',e => { if (e.persisted) refresh(); });
  document.addEventListener('visibilitychange',() => {
    if (document.hidden) return;
    if (date.dateTime !== Soli.dealDate()) refresh();
    else { choose(); progress(); }
  });
  refresh();
})();
