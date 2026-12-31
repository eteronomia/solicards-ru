(() => {
  const $ = (s) => document.querySelector(s), root = $('.atlas'), country = $('#country'), region = $('#region');
  const list = [...root.querySelectorAll('article')], tiles = [...root.querySelectorAll('.wall a')];
  let current;
  function show() {
    const id = location.hash.slice(1), n = list.findIndex((a) => a.id === id);
    if (n < 0 && current && id) return;
    current = list[n]; country.value = current?.id || '';
    for (const a of list) a.hidden = a !== current;
    $('.selection').hidden = !current;
    for (const a of root.querySelectorAll('.chart a,.wall a')) {
      if (current && a.hash === location.hash) a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    }
    if (!current) return;
    for (const [sel,step] of [['#prev',-1],['#next',1]]) {
      const other = list[(n+step+list.length)%list.length], a = $(sel), label = other.querySelector('h2').textContent;
      a.href = '#' + other.id; a.textContent = step < 0 ? '← ' + label : label + ' →';
    }
    current.focus({preventScroll:true}); $('.selection').scrollIntoView();
  }
  function visit(hash) {
    if (hash !== location.hash) history.pushState(null,'',hash);
    show();
  }
  root.addEventListener('click', async (e) => {
    const a = e.target.closest('a'), b = e.target.closest('.copy');
    if (a && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && list.some((x) => '#'+x.id === a.hash)) {
      e.preventDefault(); visit(a.hash);
    }
    if (!b) return;
    const url = new URL(root.dataset.path + current.id + '/', location.origin).href;
    try {
      await navigator.clipboard.writeText(url);
      b.dataset.original || (b.dataset.original = b.textContent); b.textContent = b.dataset.copied;
      clearTimeout(b.timer); b.timer = setTimeout(() => b.textContent = b.dataset.original, 2000);
    } catch { window.prompt(b.textContent,url); }
  });
  country.onchange = () => { visit(country.value ? '#'+country.value : location.pathname+location.search); };
  region.onchange = () => {
    for (const a of tiles) a.hidden = region.value !== '0' && !a.dataset.regions.split(' ').includes(region.value);
  };
  $('#shuffle').onclick = () => {
    const rest = list.filter((a) => a !== current);
    visit('#'+rest[Math.floor(Math.random()*rest.length)].id);
  };
  $('#enlarge').onclick = (e) => {
    const b = e.currentTarget, open = $('.maps').classList.toggle('zoom');
    b.setAttribute('aria-expanded',open); b.textContent = open ? b.dataset.out : b.dataset.in;
    $('.pan').scrollLeft = ($('.pan').scrollWidth - $('.pan').clientWidth)/2;
    $('.maps').scrollIntoView();
  };
  root.classList.add('active');
  addEventListener('popstate',show); show();
})();
