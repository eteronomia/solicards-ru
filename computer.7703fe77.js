 
const Computer = (() => {
  const $ = id => document.getElementById(id);
  const board = $('board'), panel = $('rulesBox') || $('sty');
  const {computer} = JSON.parse($('cfg').textContent);
  const [title,slow,normal,fast,last] = computer;
  const key = 'solicards-computer-speed', speed = document.createElement('select');
  speed.id = 'computer-speed';
  for (const [value,name] of Object.entries({slow,normal,fast})) speed.add(new Option(name,value));
  speed.value = 'normal';
  try {
     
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
   
  new MutationObserver(() => {
    if (!panel.open || panel.contains(row)) return;
    const first = panel.querySelector('.done');
    if (first) first.before(row);
    else panel.append(row);
  }).observe(panel,{childList:true,attributeFilter:['open']});

  const button = document.createElement('button');
  button.id = 'last-move'; button.type = 'button'; button.hidden = true;
  button.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3.5"/></svg>';
  button.append(last);
  board.before(button);
  let frames = [], from = 0, recording = false, overlay, timeout;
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
  function begin(more) {
    if (more && recording) { from = frames.length; return; }
    from = 1;
    reset();
    frames.push(board.cloneNode(true));
    recording = true;
  }
  function capture() {
    const mine = ['me','you'].includes(board.dataset.turn);
    if (recording) {
       
      if (frames.length < from + 3) frames.push(board.cloneNode(true));
      else frames[frames.length-1] = board.cloneNode(true);
      if (mine) recording = false;
    }
    const finished = board.dataset.turn === 'end' && board.matches('.pencil, :has(.sheet)');
    button.hidden = !(mine || finished) || frames.length < 2;
    if (!mine) stop();
  }
  new MutationObserver(capture).observe(board,{attributeFilter:['data-turn']});
  button.onclick = () => {
    if (overlay) return stop();
    overlay = document.createElement('div');
    overlay.className = 'move-copy'; overlay.inert = true;
     
    const root = overlay.attachShadow({mode:'open'});
    for (const sheet of document.querySelectorAll('link[rel=stylesheet]')) root.append(sheet.cloneNode());
    const still = document.createElement('style');
    still.textContent = '* { animation: none !important; transition: none !important; }';
    const label = document.createElement('span');
    label.textContent = last;
    label.style.cssText = 'position:absolute;inset-block-start:2px;inset-inline-end:2px;z-index:1000;border-radius:20px;padding:4px 10px;background:var(--color-brass);color:#32220f;font-size:14px';
    root.append(still,label);
     
    let stage = root;
    const around = [];
    for (let e = board.parentElement; e; e = e.parentElement) around.unshift(e);
    for (const e of around) {
      const copy = e.cloneNode();
      copy.style.setProperty('display','contents','important');
      stage.append(copy);
      stage = copy;
    }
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
      timeout = setTimeout(next, i === 1 ? 650 : 1250);
    }
    next();
  };
  addEventListener('resize',stop);
  addEventListener('keydown',e => { if (e.key === 'Escape') stop(); });
   
  const back = $('undo');
  let past = [], way;
  const free = on => {
    if (!way || !back) return;
    back.disabled = !on || !past.length;
    back.toggleAttribute('data-none',!past.length);
  };
   
  function undo(look,go) {
    if (!back) return;
    way = {look,go};
     
    const place = () => {
      const goal = matchMedia('(max-width: 760px) and (orientation: portrait)').matches ? button : $('hint');
      if (goal.previousElementSibling !== back) goal.before(back);
    };
    addEventListener('resize',place); place(); free(false);
    back.onclick = () => {
      const was = past.pop();
      if (was) { reset(); go(JSON.parse(was)); }
    };
  }
  const keep = () => { if (way && past.push(JSON.stringify(way.look())) > 300) past.shift(); };
  const drop = () => past.pop(), forget = () => { past = []; };
  const delay = ms => ms * (speed.value === 'slow' ? 2 : speed.value === 'fast' ? .4 : 1);
  const schedule = (move,ms,more) => setTimeout(() => { begin(more); move(); },delay(ms));
  return { reset, begin, delay, schedule, undo, keep, drop, forget, free };
})();
