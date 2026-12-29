(() => {
  const $ = id => document.getElementById(id);
  const lang = document.documentElement.lang;
  const {streak,labels,art,share,copied} = JSON.parse($('edition').dataset.words);
  const cards = [...document.querySelectorAll('#edition a[data-id]')];
  const date = $('today-date'), picks = $('picks'), more = $('other-games');
  const starters = [...picks.children];
  const byId = new Map(cards.map(a=>[a.dataset.id,a]));
  function choose() {
    const ids = Soli.recent().map(id=>['klondike40','pyramid40'].includes(id) ? lang+'-'+id : id);
    let id = ids.find(id=>byId.has(id));
     
    if (['spider','spider2','spider4','klondike','klondike3'].includes(id)) {
      const key = 'solicards3-'+id;
      let level = Number(Soli.store.getItem(key+'-opt'));
      try {
        const save = JSON.parse(Soli.store.getItem(key));
        if (save?.opt) level = save.opt;
      } catch {}
      const variant = id.startsWith('spider') ? ['spider','spider2','spider4'] : ['klondike','klondike3','klondike3'];
      if (byId.has(variant[level-1])) id = variant[level-1];
    }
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
    for (const card of cards) card.search = Soli.dailyQuery(date.dateTime,card.dataset.id==='mazes' ? level : '');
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
      const id = card.dataset.id;
      const complete = finished(Soli.dailyKey(id), date.dateTime);
      card.classList.toggle('finished',complete);
      const tick = card.querySelector('.tick');
      tick.textContent = complete ? '✓' : '';
      tick.setAttribute('aria-hidden',String(!complete));
      if (complete) done = true;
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
        const id=card.dataset.id, stats=rows[id];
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
