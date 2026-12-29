 
 
const Computer = (() => {
  const $ = id => document.getElementById(id);
  const board = $('board'), panel = $('rulesBox') || $('sty');
  const {computer,t} = JSON.parse($('cfg').textContent);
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
   
   
  const table = board.parentElement, line = table.querySelector(':scope > .score');
  function middle() {
    if (!line?.offsetWidth || getComputedStyle(button).position !== 'absolute' || !matchMedia('(max-width: 760px) and (orientation: portrait)').matches) return;
    const box = table.getBoundingClientRect(), pad = parseFloat(getComputedStyle(table).paddingLeft), take = $('undo'), corner = take?.parentElement === table && take.getBoundingClientRect(), last = button.getBoundingClientRect();
    const left = (corner.width ? corner.right-box.left : 0)+8-pad, right = (last.width ? box.right-last.left : 0)+8-pad, room = box.width-2*pad, side = Math.max(left,right);
    const put = (from,to) => { line.style.setProperty('--from',from+'px'); line.style.setProperty('--to',to+'px'); return line.offsetHeight; };
    line.style.width = 'max-content'; const long = line.getBoundingClientRect().width+1; line.style.width = '';
    if (long <= room-2*side) put(side,side);
    else if (long <= room-left-right) right > left ? put(room-right-long,right) : put(left,room-left-long);
    else if (put(side,side) > put(left,right)) {  
      const rows = document.createRange(); rows.selectNodeContents(line);
      const free = room-left-right-rows.getBoundingClientRect().width-1;
      if (free > 0) put(left+(right > left ? free : 0),right+(right > left ? 0 : free));
    } else put(side,side);
  }
  if (line) new MutationObserver(middle).observe(line,{childList:true,characterData:true,subtree:true,attributeFilter:['data-whole']});
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(() => { table.style.setProperty('--look',button.offsetWidth+'px'); middle(); }).observe(button);
  addEventListener('resize',middle); document.fonts?.ready.then(middle);
  let frames = [], from = 0, recording = false, overlay, timeout;
  const trick = t?.tablePlay?.last || t?.trick;
  let previous;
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
    if (trick) return;
    if (more && recording) { from = frames.length; return; }
    from = 1;
    reset();
    frames.push(board.cloneNode(true));
    recording = true;
  }
  function capture() {
    if (trick) return;
    const mine = ['me','you'].includes(board.dataset.turn);
    if (recording) {
       
      if (frames.length < from + 3) frames.push(board.cloneNode(true));
      else frames[frames.length-1] = board.cloneNode(true);
      if (mine) recording = false;
    }
    const finished = board.dataset.turn === 'end' && (board.matches('.pencil') || !!board.querySelector('.sheet'));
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
    root.append(still);
     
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
      const frame = frames[i++], copy = frame.querySelector('#last-move');
      if (copy) { copy.hidden = false; copy.dataset.shown = ''; }  
      stage.replaceChildren(frame);
      timeout = setTimeout(next, i === 1 ? 650 : 1250);
    }
    next();
  };
  if (trick) {
    previous = document.createElement('div');
    previous.className = 'previousTrick';
    previous.setAttribute('popover','auto');
    previous.setAttribute('aria-label',trick);
    document.body.append(previous);
    button.lastChild.textContent = trick;
    button.onclick = null;
    button.popoverTargetElement = previous;
  }
  function review(draw) {
    if (!previous) return;
    button.hidden = !draw;
    if (!draw && previous.matches(':popover-open')) previous.hidePopover();
    previous.onbeforetoggle = event => {
      if (event.newState !== 'open' || !draw) return;
      const style = getComputedStyle(board), close = document.createElement('button');
      for (const name of ['--deck','--ratio','--cols']) previous.style.setProperty(name,style.getPropertyValue(name));
      previous.innerHTML = '<strong>'+trick+'</strong>'+draw();
      close.type = 'button'; close.className = 'rules-close'; close.textContent = '\u00d7';
      close.setAttribute('aria-label',$('sty')?.dataset.close || '\u00d7');
      close.onclick = () => previous.hidePopover();
      previous.prepend(close);
    };
  }
  addEventListener('resize',stop);
  addEventListener('keydown',e => { if (e.key === 'Escape') stop(); });
   
  const back = $('undo');
  let past = [], way;
   
  const same = (a,b) => a?.replace(/"cursor":\d+/,'') === b.replace(/"cursor":\d+/,'');
  const now = () => JSON.stringify(way.look());
  const keep = () => { if (way && past.push(now()) > 300) past.shift(); };
  const drop = () => past.pop(), forget = () => { past = []; };
   
  const skip = () => { if (way && same(past.at(-1),now())) past.pop(); };
   
  const free = (on,here) => {
    if (!way) return;
    if (here) { skip(); keep(); }
    const some = past.length > Number(!!here);
    back.disabled = !on || !some;
    back.toggleAttribute('data-none',!some);
  };
   
  function undo(look,go,before = []) {
    if (!back) return;
    way = {look,go}; past = before.map(s => JSON.stringify(s));
     
    const place = () => {
       
      const upright = matchMedia('(max-width: 760px) and (orientation: portrait)').matches;
      const goal = upright ? button.closest('#board') || button.closest('#board') || button : $('hint') || $('new');  
      if (goal.previousElementSibling !== back) { goal.before(back); middle(); }
    };
    addEventListener('resize',place); place(); free(false);
    back.onclick = () => {
      skip();
      const was = past.pop();
      if (was) { reset(); go(JSON.parse(was)); }
    };
  }
  const delay = ms => ms * (speed.value === 'slow' ? 2 : speed.value === 'fast' ? .4 : 1);
  const schedule = (move,ms,more) => setTimeout(() => {
    if (typeof Friends !== 'undefined' && Friends.active) return;
    begin(more); move();
  },delay(ms));
  return { reset, begin, delay, schedule, review, undo, keep, drop, skip, forget, free };
})();
