 
 
 
function deckPick({ decks, now, choose, words }) {
  const sty = document.getElementById('sty'), open = document.getElementById('style'), felt = document.querySelector('.felt');
  if (!sty || decks.length < 2) return;
  const row = document.createElement('div');
  row.className = 'deck-choices'; row.dataset.caption = words[0]; row.style.setProperty('--n', decks.length === 4 ? 2 : Math.min(3, decks.length)); row.style.setProperty('--all', decks.length);
  sty.classList.toggle('many-decks', decks.length % 4 === 3 && decks.length > 3);
  const mark = () => { for (const b of row.children) b.setAttribute('aria-pressed', b.dataset.deck === now().id); };
  for (const d of decks) {
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.deck = d.id;
    b.innerHTML = `<img src="/img/finder/${d.pic}.webp" width="132" height="132" loading="lazy" alt="">`; b.append(d.name);
    b.onclick = ev => { ev.stopPropagation(); sty.close(); if (d.id !== now().id) choose(d); mark(); };
    row.append(b);
  }
   
  const backs = sty.querySelector('[data-k="back"]')?.parentElement;
  sty.prepend(row, ...(backs ? [backs] : [])); mark();
  open.addEventListener('click', mark, true);
  if (document.body.classList.contains('embed')) return;
  const way = document.createElement('button');
  way.type = 'button'; way.id = 'pick-cards';
  way.innerHTML = open.querySelector('svg').outerHTML; way.setAttribute('aria-label', words[0]);
  words.forEach((word, i) => { const s = document.createElement('span'); s.className = i ? 'brief' : 'long'; s.textContent = word; way.append(s); });
  way.onclick = () => open.click();
  felt.append(way);
}
