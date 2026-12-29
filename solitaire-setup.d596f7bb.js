{
  const demo = document.querySelector('.deal-demo');
  const controls = demo.querySelector('.deal-controls');
  const [back,replay,next] = controls.querySelectorAll('button');
  const notes = document.querySelectorAll('.deal-guide li p');
  const cards = demo.querySelectorAll('[data-row]');
  const stage = document.getElementById('deal-stage');
  const note = document.getElementById('deal-note');
  const layout = stage.textContent, summary = note.textContent;
  let row = 0;
  function show(n) {
    row = n;
    let left = 52;
    for (const card of cards) {
      const turn = Number(card.dataset.row);
      card.hidden = n > 0 && turn > n;
      if (!card.hidden) left--;
      card.classList.toggle('dealt', turn === n);
    }
    demo.querySelector('.deal-stock b').textContent = left;
    stage.textContent = n ? 'Row ' + n + ' of ' + notes.length : layout;
    note.textContent = n ? notes[n-1].textContent : summary;
    back.disabled = replay.disabled = !n;
    next.textContent = !n ? 'Start' : n === notes.length ? 'Restart' : 'Next';
  }
  back.onclick = () => show(row-1);
  next.onclick = () => show(row % notes.length + 1);
  replay.onclick = () => {
    const current = demo.querySelectorAll('.dealt');
    for (const card of current) card.classList.remove('dealt');
     
    void demo.offsetWidth;
    show(row);
  };
  controls.hidden = false;
}
