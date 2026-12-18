// Replay the visible table only. Never run a move again or roll the dice twice.
const Computer = (() => {
  const $ = id => document.getElementById(id);
  const board = $('board'), panel = $('rulesBox') || $('sty');
  const [title,slow,normal,fast,last] = JSON.parse($('cfg').textContent).computer;
  const key = 'solicards-computer-speed', speed = document.createElement('select');
  speed.id = 'computer-speed';
  for (const [value,name] of Object.entries({slow,normal,fast})) speed.add(new Option(name,value));
  speed.value = 'normal';
  try {
    // The Speed card game stores its hand at solicards-speed.
    const value = Soli.store.getItem(key);
    if (value === 'slow' || value === 'fast') speed.value = value;
  } catch {}
  const row = document.createElement('label');
  row.className = 'opt computer-speed';
  const label = document.createElement('span');
  label.textContent = title;
  row.append(label,speed);
  row.onclick = e => e.stopPropagation();
  row.onchange = e => {
    e.stopPropagation();
    try { Soli.store.setItem(key,speed.value); } catch {}
  };
  // Some engines rebuild the options on every opening or deck change.
  new MutationObserver(() => {
    if (!panel.open || panel.contains(row)) return;
    const first = panel.querySelector('.decks') ? panel.querySelector('h2') : panel.querySelector('.opt, .note, .done');
    if (first) first.before(row);
    else panel.append(row);
  }).observe(panel,{childList:true,attributeFilter:['open']});

  const button = document.createElement('button');
  button.id = 'last-move'; button.type = 'button'; button.hidden = true;
  button.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 5v6h6M3 11a9 9 0 1 1 3 8"/></svg>';
  button.append(last);
  board.before(button);
  let frames = [], recording = false, overlay, timeout;
  function stop() {
    clearTimeout(timeout);
    if (!overlay) return;
    overlay.remove(); overlay = null;
    board.inert = false;
    button.removeAttribute('aria-busy');
  }
  function reset() {
    stop(); frames = []; recording = false; button.hidden = true;
  }
  function begin() {
    reset();
    frames.push(board.cloneNode(true));
    recording = true;
  }
  function capture() {
    const mine = ['me','you'].includes(board.dataset.turn);
    if (recording) {
      // Keep the drop visible even when the trick is collected before the next turn.
      if (frames.length < 4) frames.push(board.cloneNode(true));
      else frames[3] = board.cloneNode(true);
      if (mine) recording = false;
    }
    button.hidden = !mine || frames.length < 2;
    if (!mine) stop();
  }
  new MutationObserver(capture).observe(board,{attributeFilter:['data-turn']});
  button.onclick = () => {
    if (overlay) return stop();
    overlay = document.createElement('div');
    overlay.className = 'move-copy'; overlay.inert = true;
    // Keep card IDs and controls out of the game's document queries.
    const root = overlay.attachShadow({mode:'open'});
    for (const sheet of document.querySelectorAll('link[rel=stylesheet]')) root.append(sheet.cloneNode());
    const still = document.createElement('style');
    still.textContent = '* { animation: none !important; transition: none !important; }';
    root.append(still);
    const stage = document.createElement('div');
    // Several game styles are scoped to a class on main or body.
    stage.className = document.body.className + ' ' + board.closest('main').className;
    stage.style.height = '100%';
    root.append(stage);
    board.parentNode.append(overlay);
    overlay.style.top = board.offsetTop+'px';
    overlay.style.left = board.offsetLeft+'px';
    overlay.style.width = board.offsetWidth+'px';
    overlay.style.height = board.offsetHeight+'px';
    board.inert = true;
    button.setAttribute('aria-busy','true');
    let i = 0;
    function next() {
      if (i === frames.length) return stop();
      stage.replaceChildren(frames[i++]);
      timeout = setTimeout(next, i === 1 ? 650 : 900);
    }
    next();
  };
  addEventListener('resize',stop);
  addEventListener('keydown',e => { if (e.key === 'Escape') stop(); });
  const delay = ms => ms * (speed.value === 'slow' ? 2 : speed.value === 'fast' ? .4 : 1);
  const schedule = (move,ms) => setTimeout(() => { begin(); move(); },delay(ms));
  return { reset, begin, delay, schedule };
})();
