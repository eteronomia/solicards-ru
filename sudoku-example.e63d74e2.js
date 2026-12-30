(() => {
  const root = document.getElementById('su-example');
  const squares = [...root.querySelector('.su-board').children];
  const gaps = squares.filter(el=>el.hasAttribute('data-cell'));
  const keys = root.querySelector('.su-keys');
  const status = root.querySelector('[role=status]');
  const notes = root.querySelector('#su-notes');
  const toggle = on=>notes.setAttribute('aria-pressed',String(on));
  let current;
  function select(cell) {
    current = cell;
    for (const gap of gaps) gap.setAttribute('aria-pressed',String(cell===gap));
    squares.forEach((s,i)=>{
      s.classList.remove('su-conflict');
      s.classList.toggle('su-column',!!cell && i%9===cell.dataset.cell%9);
    });
    status.textContent = 'Which number fits the blue square?';
  }
  function reset() {
    for (const gap of gaps) {
      gap.textContent = '';
      gap.classList.remove('su-pencil');
      gap.disabled = false;
      gap.setAttribute('aria-label',gap.title);
    }
    toggle(false);
    select(gaps[0]);
    status.textContent = 'The top row needs 3 and 9. Look down the blue column.';
  }
  for (const gap of gaps) {
    gap.title = gap.getAttribute('aria-label');
    gap.onclick = ()=>select(gap);
  }
  const row = i=>Math.floor(i/9), column = i=>i%9;
  const box = i=>Math.floor(row(i)/3)*3+Math.floor(column(i)/3);
  function enter(digit) {
    if (!current) return;
    const i = Number(current.dataset.cell);
    const peers = squares.filter((s,j)=>s!==current && [row,column,box].some(f=>f(i)===f(j)));
    squares.forEach(s=>s.classList.remove('su-conflict'));
    if (notes.getAttribute('aria-pressed')==='true') {
      const marks = current.classList.contains('su-pencil') ? current.textContent.split(' ').filter(Boolean) : [];
      current.textContent = (marks.includes(digit)?marks.filter(n=>n!==digit):[...marks,digit].sort()).join(' ');
      current.classList.add('su-pencil');
      current.setAttribute('aria-label',current.title+', notes '+current.textContent);
      status.textContent = 'Tap Notes again to put in a number.';
      return;
    }
    const clash = peers.find(s=>!s.classList.contains('su-pencil') && s.textContent===digit);
    if (clash) {
      clash.classList.add('su-conflict');
      const j = squares.indexOf(clash);
      const where = column(i)===column(j)?'column':row(i)===row(j)?'row':'box';
      status.textContent = 'There’s already a '+digit+' in this '+where+'. Try another number.';
      return;
    }
    current.textContent = digit;
    current.classList.remove('su-pencil');
    current.setAttribute('aria-label',current.title+', '+digit);
    for (const s of peers.filter(s=>s.classList.contains('su-pencil'))) {
      s.textContent = s.textContent.replace(digit,'').trim();
      s.setAttribute('aria-label',s.title+', notes '+s.textContent);
    }
     
    select(gaps.find(s=>!s.textContent || s.classList.contains('su-pencil')));
    if (!current) {
      for (const s of gaps) s.disabled = true;
      toggle(false);
      status.textContent = 'All four squares fit. Every row and column has the numbers 1 to 9, and so does each box.';
    }
  }
  notes.onclick = ()=>{
    if (current) toggle(notes.getAttribute('aria-pressed')!=='true');
  };
  root.querySelector('#su-reset').onclick = reset;
  for (const b of keys.querySelectorAll('button:not([id])')) b.onclick = ()=>enter(b.textContent);
  root.onkeydown = e=>{ if (/^[389]$/.test(e.key)) enter(e.key); };
  reset();
  root.hidden = false;
})();
