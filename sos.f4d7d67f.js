// The game owns the final position and the score. Only this button opens the score.
const EndShow = (() => {
  const get = id => document.getElementById(id);
  let current;
  function reset() {
    if (!current) return;
    const {board, see, back} = current;
    board.classList.remove('finished');
    const review = get('handReview');
    if (review) {
      review.remove();
      if (current.scroll != null) scrollTo({top:current.scroll,behavior:'instant'});
    }
    current.hide();
    see.closest('.soloFinish,.boardFinish')?.remove(); see.remove(); back.remove(); get('trail')?.remove();
    current = null;
  }

  function gather(label, done) {
    const layer = document.createElement('button');
    layer.id = 'trail';
    layer.setAttribute('aria-label', label);
    layer.innerHTML = [-1.5,-.5,.5,1.5].map(i => '<i style="--offset:'+i+'"></i>').join('');
    document.body.append(layer);
    const finish = () => {
      if (!layer.isConnected) return;
      layer.remove(); done();
    };
    layer.onclick = finish;
    layer.onkeydown = e => { if (e.key === 'Escape') finish(); };
    layer.focus({preventScroll:true});
    setTimeout(finish, 950);
  }

  function present(words, line, won, solo = false, options = {}) {
    const {board = get('board'), panel = get(solo ? 'won' : 'end'), anchor, inline, bar} = options;
    const actions = solo || anchor ? null : bar || get('actions');
    if (!current) {
      const see = document.createElement('button'), back = document.createElement('button');
      const desk = board.closest('.desk'), dialog = panel instanceof HTMLDialogElement;
      function hide() {
        if (dialog) panel.close();
        else panel.hidden = true;
        if (!inline && !dialog) desk.inert = false;
        if (anchor && see.parentNode) see.parentNode.hidden = false;
      }
      current = {board, panel, see, back, hide, scroll:bar ? scrollY : null};
      board.classList.add('finished');
      see.id = 'seeResult'; see.textContent = words.see;
      back.id = 'seeTable'; back.textContent = words.back;
      if (anchor) {
        const bar = document.createElement('div'), why = document.createElement('span');
        bar.className = 'boardFinish'; bar.dir = 'auto'; why.setAttribute('role','status');
        current.why = why; bar.append(why,see); anchor.after(bar);
        panel.append(back);
      } else panel.querySelector(solo ? '#again' : '#endgo').after(back);
      // A tall table can grow as the last melds turn up. Keep the explanation
      // and its button on screen together, without hiding any part of the table.
      const reveal = () => requestAnimationFrame(() => {
        if (!see.isConnected || (dialog ? panel.open : !panel.hidden)) return;
        const top = board.getBoundingClientRect().top;
        // On a phone the home fleet sits beside the result button and can extend below it.
        const bottom = Math.max(see.getBoundingClientRect().bottom, board.querySelector('.seas .own')?.getBoundingClientRect().bottom || 0);
        if (bottom > innerHeight || top < 0 && bottom-top < innerHeight)
          scrollBy({top:Math.max(top-6,bottom-innerHeight+12),behavior:'instant'});
      });
      if (!solo) {
        // A restored hand can render before Chrome restores the scroll position.
        if (document.readyState === 'complete') reveal();
        else addEventListener('pageshow',() => document.fonts.ready.then(() => requestAnimationFrame(reveal)),{once:true});
      }
      let first = true;
      function open() {
        if (dialog) panel.showModal();
        else panel.hidden = false;
        if (inline) see.parentNode.hidden = true;
        else if (!dialog) desk.inert = true;
        back.focus({preventScroll:!inline}); panel.scrollTop = 0;
        if (bar) get('endb').scrollTop = 0;
        const list = panel.querySelector('.sk-list');
        if (list) list.scrollTop = list.scrollHeight;
      }
      back.onclick = () => {
        hide();
        see.focus({preventScroll:!solo});
        if (!solo) reveal();
      };
      see.onclick = () => {
        if (first && won && !matchMedia('(prefers-reduced-motion: reduce)').matches) gather(words.see,open);
        else open();
        first = false;
      };
      if (solo) {
        const bar = document.createElement('div');
        bar.className = 'soloFinish'; bar.setAttribute('role','status');
        bar.append(line,see); board.before(bar);
        bar.scrollIntoView({block:'nearest'});
      }
    }
    if (anchor) current.why.textContent = line;
    if (actions) {
      (bar ? bar.querySelector('p') : get('message')).textContent = line;
      if (!actions.contains(current.see)) actions.append(current.see);
    }
  }

  // A board can have its own score sheet, a native dialog, or the shared end panel.
  function review(T, line, {board = get('board'), anchor = board, panel = get('end'), inline = false, won = false} = {}) {
    if (current && (current.panel !== panel || !current.see.isConnected)) reset();
    present(T.ending,line,won,false,{board,anchor,panel,inline});
  }

  function hands(sets, names, points, face) {
    return '<div class="endHands">' + sets.map((hand,i) =>
      '<section><header>'+names[i]+' · '+points[i]+'</header><div>'+hand.map(c=>face(c)).join('')+'</div></section>'
    ).join('')+'</div>';
  }
  // The saved deal contains seat numbers only. Never copy a name into game state.
  function seats(T, key, read, write, refresh, positions) {
    const defaults = T.names.slice(), saved = read(key, []);
    const custom = Array.isArray(saved) ? saved : [];
    // These labels also appear in HTML attributes and move announcements.
    const clean = text => typeof text === 'string' ? text.replace(/[<>&"$]/g,'').trim().slice(0,20) : '';
    function labels(n) {
      if (positions) return positions(n);
      if (n === 2) return defaults.slice(0,2);
      const full = [defaults[0],T.firstSeat,defaults[2],defaults[3]];
      if (n === 3) full.splice(2,1);
      return full;
    }
    function apply(n) {
      T.seatLabels = labels(n);
      T.names = T.seatLabels.map((name,i) => clean(custom[i]) || name);
      T.tags = T.names.map((name,i) => {
        if (positions || innerWidth > 760 || !i || n === 2 || clean(custom[i]) || i === 2 && T.partner) return name;
        return T.shortSeats[n === 3 && i === 2 ? 2 : i-1];
      });
    }
    function edit(panel, n, describe = name => name) {
      const field = document.createElement('details'), title = document.createElement('summary');
      field.className = 'seatNames'; title.textContent = T.playerNames; field.append(title);
      labels(n).forEach((name,i) => {
        const label = document.createElement('label'), input = document.createElement('input');
        input.maxLength = 20; input.autocomplete = 'off'; input.value = clean(custom[i]);
        input.onchange = event => event.stopPropagation();
        input.oninput = () => { custom[i] = clean(input.value); write(key,custom); refresh(); };
        label.append(describe(name,i),input); field.append(label);
      });
      panel.querySelector('.seatNames')?.remove();
      panel.querySelector('.done').before(field);
    }
    return {apply,edit,name:(i,fallback) => clean(custom[i]) || fallback};
  }
  function boardSeats(T, labels, refresh) {
    const read = key => { try { return JSON.parse(Soli.store.getItem(key)); } catch {} };
    const write = (key,value) => { try { Soli.store.setItem(key,JSON.stringify(value)); } catch {} };
    const key = 'solicards-names-'+location.pathname;
    return seats({names:[],playerNames:T.playerNames},key,read,write,refresh,labels);
  }
  function tiles(S,T,line,tile,group,label,discard,c=S.result.c) {
    const {winners,p,pts,groups}=S.result;
    get('endb').insertAdjacentHTML('beforeend',hands(S.hand,T.names,pts,tile));
    const why=c>=0 ? line+' '+T.ending.last.replace('{}',label(c)) : line;
    present(T.ending,why,winners.length ? winners.length===1 && winners[0]===0 : p===0);
    get('rack').inert=true;
    get('sets').innerHTML=(groups || S.table).map(g=>{
      const closing=p>=0 && (groups || g.p===p || g.tiles.some(t=>S.fresh?.includes(t)));
      return '<button disabled class="'+(closing?'closing':'')+'">'+group(g)+'</button>';
    }).join('');
    if (c>=0) get(discard).classList.add('closing');
    get('sets').querySelector('.closing')?.scrollIntoView({block:'nearest'});
  }
  return {present, review, boardSeats, hands, reset, seats, tiles};
})();
// SOS on n × n squares. A move writes S (1) or O (2) into an empty square: square * 2 + letter - 1.
// Every SOS in a straight line, also diagonally, scores a point, and whoever scores writes again.
var Sos = (() => {
  const sizes = [6,8,10], boards = {};
  // All rows of three squares, and for each square the rows it lies in.
  function board(n) {
    if (boards[n]) return boards[n];
    const rows = [], through = Array.from({length:n*n}, () => []);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) for (const [dx,dy] of [[1,0],[0,1],[1,1],[-1,1]]) {
      if (x+2*dx < 0 || x+2*dx >= n || y+2*dy >= n) continue;
      const row = [0,1,2].map(k => (y+k*dy)*n + x+k*dx);
      rows.push(row);
      for (const i of row) through[i].push(row);
    }
    return boards[n] = { rows, through };
  }
  function start(o = {}) {
    const n = sizes.includes(+o.size) ? +o.size : 8;
    return { n, b:Array(n*n).fill(0), by:Array(n*n).fill(0), score:[0,0], lines:[], turn:1, last:-1, left:n*n, winner:null };
  }
  const legal = (s,m) => Number.isInteger(m) && s.winner == null && s.b[m >> 1] === 0;
  const scores = (b,[x,y,z]) => b[x] === 1 && b[y] === 2 && b[z] === 1;
  function gain(b,through,i,letter) {
    b[i] = letter;
    let n = 0;
    for (const row of through[i]) if (scores(b,row)) n++;
    b[i] = 0;
    return n;
  }
  function play(s,m) {
    if (!legal(s,m)) return false;
    const i = m >> 1, p = s.turn;
    s.b[i] = (m & 1)+1; s.by[i] = p; s.last = i; s.left--;
    const made = board(s.n).through[i].filter(row => scores(s.b,row));
    for (const row of made) s.lines.push([...row,p]);
    s.score[p-1] += made.length;
    if (!made.length) s.turn = 3-p;
    if (!s.left) s.winner = s.score[0] === s.score[1] ? 0 : s.score[0] > s.score[1] ? 1 : 2;
    return true;
  }

  const pick = (list,rand) => list[Math.floor(rand()*list.length)];
  // Would this letter let the other player score at once?
  function opens(b,through,i,letter) {
    b[i] = letter;
    let yes = false;
    for (const [x,y,z] of through[i]) {
      const p = b[x], q = b[y], r = b[z];
      if (!p && q === 2 && r === 1 || p === 1 && !q && r === 1 || p === 1 && q === 2 && !r) { yes = true; break; }
    }
    b[i] = 0;
    return yes;
  }
  const empty = b => b.flatMap((v,i) => v ? [] : [i]);
  function best(b,through,free) {
    let top = 0, list = [];
    for (const i of free) for (const letter of [1,2]) {
      const n = gain(b,through,i,letter);
      if (n > top) { top = n; list = []; }
      if (n && n === top) list.push(i*2+letter-1);
    }
    return [list,top];
  }
  function choose(s,level,rand = Math.random) {
    if (s.winner != null) return;
    const { through } = board(s.n), b = s.b.slice(), free = empty(b), [list] = best(b,through,free);
    const any = () => pick(free,rand)*2 + (rand() < .5 ? 1 : 0);
    if (list.length && (level > 1 || rand() < .6)) return level === 3 && free.length < 8 ? exact(b,through,free,rand) : pick(list,rand);
    if (level === 1) return any();
    const quiet = free.flatMap(i => [1,2].filter(letter => !opens(b,through,i,letter)).map(letter => i*2+letter-1));
    if (level === 2) return quiet.length ? pick(quiet,rand) : any();
    if (free.length < 8) return exact(b,through,free,rand);
    return compare(b,through,quiet.length ? quiet : free.flatMap(i => [i*2,i*2+1]),rand);
  }
  // The last squares are counted out completely.
  function exact(b,through,free,rand) {
    const known = new Map();
    function value(left) {
      if (!left.length) return 0;
      let key = 0;
      for (const i of free) key = key*3 + b[i];
      const seen = known.get(key);
      if (seen !== undefined) return seen;
      let top = -Infinity;
      for (const i of left) { const rest = left.filter(j => j !== i); for (const letter of [1,2]) top = Math.max(top,after(i,letter,rest)); }
      known.set(key,top);
      return top;
    }
    function after(i,letter,rest) {
      const n = gain(b,through,i,letter);
      b[i] = letter;
      const v = n ? n + value(rest) : -value(rest);
      b[i] = 0;
      return v;
    }
    let top = -Infinity, list = [];
    for (const i of free) { const rest = free.filter(j => j !== i); for (const letter of [1,2]) {
      const v = after(i,letter,rest);
      if (v > top) { top = v; list = []; }
      if (v === top) list.push(i*2+letter-1);
    } }
    return pick(list,rand);
  }
  // Play the game out from each candidate, both sides taking what is there and giving nothing away while they can.
  // Only called when nothing can be scored right now, so every chance comes from a letter written on the way.
  function compare(b,through,moves,rand) {
    const until = performance.now() + 90, copy = b.slice(), where = Array(b.length), free = [];
    if (moves.length > 24) moves = moves.map(m => [rand(),m]).sort((x,y) => x[0]-y[0]).slice(0,24).map(x => x[1]);
    const sum = moves.map(() => 0), tries = moves.map(() => 0);
    function run(m) {
      free.length = 0;
      for (let i = 0; i < b.length; i++) { copy[i] = b[i]; if (!b[i]) { where[i] = free.length; free.push(i); } }
      const chances = [];
      let mine = true, diff = 0, next = m;
      for (;;) {
        const i = next >> 1, n = gain(copy,through,i,(next & 1)+1), last = free.pop();
        copy[i] = (next & 1)+1;
        if (last !== i) { free[where[i]] = last; where[last] = where[i]; }
        if (n) diff += mine ? n : -n; else mine = !mine;
        if (!free.length) return diff;
        for (const [x,y,z] of through[i]) {
          const p = copy[x], q = copy[y], r = copy[z];
          if (!p && q === 2 && r === 1) chances.push(x*2);
          else if (p === 1 && !q && r === 1) chances.push(y*2+1);
          else if (p === 1 && q === 2 && !r) chances.push(z*2);
        }
        next = -1;
        while (chances.length) { const c = chances.splice(rand()*chances.length|0,1)[0]; if (!copy[c >> 1]) { next = c; break; } }
        for (let t = 0; next < 0 || t && t < 12 && opens(copy,through,next >> 1,(next & 1)+1); t++) next = free[rand()*free.length|0]*2 + (rand() < .5 ? 1 : 0);
      }
    }
    for (let round = 0; round < 60; round++) for (let k = 0; k < moves.length; k++) {
      if (round && performance.now() > until) { round = 60; break; }
      sum[k] += run(moves[k]); tries[k]++;
    }
    let top = -Infinity, move;
    sum.forEach((v,k) => { if (v/tries[k] > top) { top = v/tries[k]; move = moves[k]; } });
    return move;
  }
  return { sizes, board, start, legal, play, choose };
})();
if (typeof module !== 'undefined') module.exports = Sos;
// Shared by the paper and pencil games (tic-tac-toe, sea battle, dots and boxes, SOS): settings, the series,
// the dialogs, the end of a game and pens whose strokes draw themselves.
const Pencil = (() => {
  const $ = id => document.getElementById(id), cfg = JSON.parse($('cfg').textContent), T = cfg.t;
  const lang = document.documentElement.lang, key = 'solicards-'+cfg.game+'-'+lang, board = $('board');
  const read = (k,d) => { try { return JSON.parse(Soli.store.getItem(key+k)) ?? d; } catch { return d; } };
  const write = (k,v) => { try { Soli.store.setItem(key+k,JSON.stringify(v)); } catch { /* private window */ } };
  const rules = {...Object.fromEntries(cfg.options.map(o => [o.id,o.def])),...read('-rules',{})};
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const saved = read('',{});
  let level = read('-opt',2), series = saved.series || [0,0,0], starts = saved.starts || 0, game;
  board.classList.add('pencil');

  // Pens. Every path is one unit long, so one animation draws them all. Three hands take turns.
  const strokes = {
    x:[['M19 17C38 36 60 61 83 84','M81 16C62 37 39 60 17 83'],['M16 21C37 39 62 59 84 80','M83 19C60 38 41 62 20 85'],['M21 15C41 40 59 58 81 85','M85 21C64 41 37 58 16 80']],
    o:[['M57 15C32 11 14 30 16 53C18 75 37 87 56 84C77 81 88 63 84 43C80 24 65 14 47 16'],['M45 14C24 18 12 38 16 58C20 79 42 89 62 82C82 75 89 52 80 34C72 18 56 12 40 17'],['M61 17C39 9 17 23 15 47C13 70 31 87 53 85C75 83 88 65 85 44C82 26 69 14 52 15']],
    s:[['M73 27C65 12 36 12 30 29C25 44 43 48 53 51C68 55 79 62 72 77C64 90 33 88 26 72'],['M71 24C60 11 33 15 30 32C28 46 46 49 56 53C70 58 78 68 69 79C58 91 33 86 27 74'],['M75 29C68 14 40 10 31 26C24 41 41 47 52 50C66 54 77 60 74 74C69 90 37 90 25 75']]
  };
  const path = (d,n = 0) => `<path d="${d}" pathLength="1"${n ? ` style="--after:${n}"` : ''}/>`;
  const ink = (kind,i,cls = '') => `<svg class="ink ${cls}" viewBox="0 0 100 100" aria-hidden="true">${strokes[kind][(i*7+(i>>2))%3].map(path).join('')}</svg>`;
  // A ruler line that isn't quite straight, in any units.
  const rule = (x,y,X,Y,k = 0) => {
    const dx = X-x, dy = Y-y, bend = ((k*37%11)-5)/900;
    return path(`M${x} ${y}Q${(x+X)/2 + dy*bend} ${(y+Y)/2 - dx*bend} ${X} ${Y}`,k);
  };

  // Who begins: taking turns from game to game, always you, or always the computer.
  function first() {
    const you = rules.first === 1 || rules.first !== 2 && starts % 2 === 0;
    starts++;
    return you;
  }
  function count(result) { series[result]++; }
  const save = state => { if (!Friends.active) write('',{...state,series,starts}); };

  // A sure question before a game in progress is thrown away.
  const sure = document.createElement('dialog');
  let then;
  sure.className = 'sure';
  sure.innerHTML = `<p>${T.sure}</p><div><button>${T.keep}</button><button class="go">${T.neu}</button></div>`;
  document.body.append(sure);
  sure.onclick = e => {
    if (e.target === sure || e.target.closest('button')) sure.close();
    if (e.target.closest('.go')) then();
  };
  function ask(go) { if (game.busy()) { then = go; sure.showModal(); } else go(); }

  // Board sizes as buttons above the sheet, with one line that says what wins.
  const chips = cfg.options.find(o => o.chips), bar = document.createElement('div'), about = document.createElement('p');
  bar.className = 'chips'; about.className = 'about';
  if (chips) {
    bar.setAttribute('role','group'); bar.setAttribute('aria-label',chips.label);
    bar.innerHTML = chips.values.map((v,i) => `<button type="button" data-v="${v}">${chips.names?.[i] ?? v+' × '+v}</button>`).join('');
    bar.onclick = e => {
      const v = +e.target.dataset.v;
      if (!v || v === rules[chips.id]) return;
      ask(() => { rules[chips.id] = v; write('-rules',rules); game.fresh(); });
    };
  }
  function mark(value = rules[chips?.id]) {
    for (const b of bar.children) b.setAttribute('aria-pressed',+b.dataset.v === value);
    about.textContent = typeof T.about === 'string' ? T.about : T.about?.[value] ?? '';
    about.hidden = !about.textContent;
  }

  // Names, pens and the score of the series.
  const people = document.createElement('div');
  people.className = 'players';
  function players(list,label,value) {
    const one = p => `<span class="${p.pen}${p.on ? ' on' : ''}">${p.mark || ''}<em>${p.name}</em><b>${p.score}</b></span>`;
    people.innerHTML = one(list[0])+`<small>${label} <b dir="ltr">${value}</b></small>`+one(list[1]);
  }

  // The result takes the place of the status line. One tap starts the next game.
  const say = document.createElement('p'), end = $('end');
  say.className = 'tell'; say.setAttribute('role','status');
  end.setAttribute('role','status'); end.removeAttribute('aria-modal'); end.removeAttribute('aria-labelledby');
  end.querySelector('.fan').remove(); $('endb').remove();
  $('endgo').textContent = T.again;
  $('endgo').onclick = () => game.fresh();
  function tell(text,note = '') {
    // A room update (including a rematch request) must keep this player's review open.
    if (!Friends.active) { EndShow.reset(); end.hidden = true; }
    say.hidden = false; say.textContent = text;
    if (note) { const small = document.createElement('small'); small.textContent = note; say.append(small); }
  }
  function finish(text,detail) {
    say.hidden = true; $('endh').textContent = text;
    EndShow.review(T,[text,detail].filter(Boolean).join(' · '),{anchor:say,inline:true});
  }

  $('new').onclick = () => ask(() => game.fresh());
  $('opt').value = level;
  $('opt').onchange = e => write('-opt',level = +e.target.value);
  const panel = $('rulesBox');
  panel.innerHTML = `<h2>${T.rules}</h2>` + cfg.options.filter(o => !o.chips).map(o =>
    `<label class="opt"><span>${o.label}${o.note ? '<small>'+o.note+'</small>' : ''}</span><select data-o="${o.id}">${o.values.map((v,i) =>
      `<option value="${v}"${rules[o.id] === v ? ' selected' : ''}>${o.names?.[i] ?? v}</option>`).join('')}</select></label>`
  ).join('') + `<p class="note">${T.rulesNote}</p><button class="done">${T.done}</button>`;
  panel.onchange = e => {
    if (!e.target.dataset.o) return;
    rules[e.target.dataset.o] = +e.target.value;
    write('-rules',rules);
    if (!game.busy()) { if (e.target.dataset.o === 'first') starts = 0; game.fresh(); } // nothing played yet
  };
  panel.onclick = e => { if (e.target === panel || e.target.closest('.done')) panel.close(); };
  $('rules').onclick = () => panel.showModal();
  const sty = $('sty'), look = {table:'green',back:'red',cards:'classic'}, root = document.documentElement;
  try { Object.assign(look,JSON.parse(Soli.store.getItem('solicards-look'))); } catch { /* first visit */ }
  const paint = () => { for (const k in look) root.dataset[k] = look[k]; };
  paint();
  sty.innerHTML = '<div data-row="table">'+['green','blue','wine','night'].map(v =>
    `<button class="sw sw-table" data-v="${v}" aria-label="${T.styles?.table || 'Table'} ${T.styles?.[v] || v}"></button>`).join('')+'</div>';
  sty.onclick = e => {
    if (e.target === sty) return sty.close();
    if (!e.target.dataset.v) return;
    look.table = e.target.dataset.v; paint();
    try { Soli.store.setItem('solicards-look',JSON.stringify(look)); } catch { /* private window */ }
  };
  $('style').setAttribute('aria-label',T.style || 'Style');
  $('style').onclick = () => sty.showModal();

  // Arrow keys walk over a grid of buttons. The page keeps one tab stop per grid.
  function walk(grid,columns) {
    grid.addEventListener('keydown',e => {
      const step = { ArrowLeft:-1, ArrowRight:1, ArrowUp:-columns(), ArrowDown:columns() }[e.key];
      if (!step || !e.target.dataset.i) return;
      e.preventDefault();
      const list = [...grid.querySelectorAll('button')], from = list.indexOf(e.target), to = from+step;
      if (to < 0 || to >= list.length || Math.abs(step) === 1 && Math.floor(to/columns()) !== Math.floor(from/columns())) return;
      list[to].focus();
    });
  }
  // The computer waits a moment, so that your own stroke is finished first. When it goes on after a box, an SOS or a
  // hit, the whole turn counts as its last move.
  const think = (move,ms = 420,on = false) => {
    const wait = reduced.matches ? 70 : ms;
    return on ? setTimeout(move,Computer.delay(wait)) : Computer.schedule(move,wait);
  };

  // Friends: X and O, two colours, or plain players. The host stays on the left for the whole series.
  function pair(r) {
    const s = r.score || [0,0,0], done = r.end == null ? -1 : r.end < 0 ? 2 : r.end === r.host ? 0 : 1;
    const total = s.map((n,k) => n + (k === done ? 1 : 0)), host = r.host, mine = Friends.local || Friends.seat === host;
    const names = Friends.local ? [1,2].map(n => T.player.replace('{}',n)) : mine ? [T.you,T.friend] : [T.friend,T.you];
    const list = [{side:host+1,name:names[0],score:total[0]},{side:2-host,name:names[1],score:total[1]}];
    return { list:mine ? list : list.reverse(), draws:total[2] };
  }
  function begin(g) {
    game = g;
    board.append(tools,...(chips ? [bar,about] : []),people,...g.parts,say,end);
  }
  // "Play with a friend" and "Last move" sit among the other controls here, not above the sheet.
  const tools = document.createElement('div');
  tools.className = 'tools';
  function friends(...args) {
    Friends.mount(...args);
    tools.append($('friend-start'),$('last-move'));
  }
  return { $, cfg, T, lang, board, read, write, rules, saved, reduced, strokes, path, ink, rule, first, count, save, ask, mark, players, friends, tell, finish, walk, think, pair, begin,
    get level() { return level; }, get series() { return series; } };
})();
// SOS on squared paper: tap a square, then S or O. Each row scored is crossed through in its player's colour.
(() => {
  const P = Pencil, {$,T,board,rules} = P, sheet = document.createElement('div');
  sheet.className = 'sheet letters';
  sheet.innerHTML = '<div class="grid"></div><div class="choice" hidden><button type="button" data-l="1" aria-label="S"></button><button type="button" data-l="2" aria-label="O"></button></div>';
  const [grid,choice] = sheet.children;
  let {S,me = 1} = P.saved, timer, cells, art, shown = -1, room, armed = -1;
  const pen = p => (Friends.active ? p === 1 : p === me) ? 'x' : 'o', kind = v => v === 1 ? 's' : 'o';
  choice.querySelectorAll('button').forEach((b,k) => { b.innerHTML = `<svg class="ink" viewBox="0 0 100 100" aria-hidden="true">${P.path(P.strokes[kind(k+1)][0][0])}</svg>`; });

  function frame() {
    const n = S.n, rule = [];
    sheet.dataset.letters = n;
    grid.style.setProperty('--n',n);
    for (let k = 0; k <= n; k++) rule.push(P.rule(k,0,k,n,k),P.rule(0,k,n,k,k+3));
    grid.innerHTML = S.b.map((_,i) => `<button type="button" data-i="${i}"></button>`).join('')+
      `<svg class="frame" viewBox="0 0 ${n} ${n}" aria-hidden="true">${rule.join('')}</svg><svg class="rows" viewBox="0 0 ${n} ${n}" aria-hidden="true"></svg>`;
    cells = [...grid.querySelectorAll('button')]; art = grid.lastChild;
    shown = -1;
  }
  // Did the last letter score, so that the same player writes again?
  const scored = () => S.lines.length > 0 && S.lines.at(-1).slice(0,3).includes(S.last);
  function render(still = false) {
    const done = S.winner != null, side = Friends.active ? Friends.me() : me, mine = !done && S.turn === side, n = S.n;
    const fresh = !still && S.last >= 0 && S.last !== shown;
    close();
    for (const [i,e] of cells.entries()) {
      const v = S.b[i];
      if (v && (!e.firstChild || i === S.last && fresh || e.classList.contains('tip')))
        e.innerHTML = `<svg class="ink${i === S.last && fresh ? ' draw' : ''}" viewBox="0 0 100 100" aria-hidden="true">${P.path(P.strokes[kind(v)][(i*7+(i>>2))%3][0])}</svg>`;
      else if (!v && e.firstChild) e.innerHTML = '';
      e.className = (v ? pen(S.by[i]) : '')+(i === S.last ? ' last' : '');
      e.setAttribute('aria-label',String.fromCharCode(65+i%n)+((i/n|0)+1)+(v ? ' '+'SO'[v-1] : ''));
      e.setAttribute('aria-disabled',!mine || !!v);
    }
    if (art.children.length > S.lines.length) art.innerHTML = '';
    for (const [k,[a,,c,p]] of S.lines.entries()) {
      if (k < art.children.length) continue;
      const at = i => [i%n+.5,(i/n|0)+.5], [x,y] = at(a), [X,Y] = at(c), dx = (X-x)*.14, dy = (Y-y)*.14;
      art.insertAdjacentHTML('beforeend',`<g class="${pen(p)}${still ? '' : ' draw'}">${P.rule(x-dx,y-dy,X+dx,Y+dy,k)}</g>`);
    }
    shown = S.last;
    const mark = p => `<svg class="ink pen" viewBox="0 0 100 100" aria-hidden="true">${P.path('M16 22C30 18 70 18 84 22')}${P.path('M18 50C34 46 66 47 82 51')}${P.path('M16 79C36 75 64 75 84 79')}</svg>`;
    const who = (list,a,b) => P.players(list.map(p => ({...p,pen:pen(p.side),mark:mark(p.side),score:S.score[p.side-1],on:!done && S.turn === p.side})),T.wins,a+' : '+b);
    if (Friends.active) { const {list} = P.pair(room); who(list,list[0].score,list[1].score); }
    else who([{name:T.you,side:me},{name:T.cpu,side:3-me}],P.series[0],P.series[1]);
    P.mark(n);
    $('hint').disabled = !mine;
    if (!done) P.tell(Friends.active ? '' : !mine ? T.thinking : scored() ? T.more : T.turn,!Friends.active && mine && S.n**2-S.left < 2 && T.tap);
    else if (!Friends.active) P.finish(!S.winner ? T.draw : S.winner === me ? T.won : T.lost,S.score[me-1]+' : '+S.score[2-me]);
    else P.tell('');
    board.dataset.turn = done ? 'end' : mine ? 'me' : 'cpu';
  }
  function close() {
    choice.hidden = true;
    if (armed >= 0) cells[armed]?.classList.remove('armed');
    armed = -1;
  }
  function update(still) {
    clearTimeout(timer);
    P.save({S,me});
    render(still);
    if (S.winner == null && S.turn !== me) timer = P.think(() => play(Sos.choose(S,P.level)),480,scored());
  }
  function play(m) {
    if (Friends.play(m)) return;
    const mine = S.turn === me;
    if (!Sos.play(S,m)) return;
    if (mine) Soli.played();
    if (S.winner != null) P.count(!S.winner ? 2 : S.winner === me ? 0 : 1);
    update();
  }
  const turn = () => S.winner == null && S.turn === (Friends.active ? Friends.me() : me);
  // The two letters appear beside the square, above it or below it when there is no room.
  grid.onclick = e => {
    const b = e.target.closest('button');
    if (!b || !turn() || S.b[b.dataset.i]) return close();
    const i = +b.dataset.i, again = armed === i;
    close();
    if (again) return;
    armed = i; b.classList.add('armed');
    const box = b.getBoundingClientRect(), all = sheet.getBoundingClientRect();
    choice.hidden = false;
    choice.className = 'choice '+pen(S.turn);
    const w = choice.offsetWidth, h = choice.offsetHeight, up = box.top-all.top-h-6;
    choice.style.left = Math.max(2,Math.min(all.width-w-2,box.left-all.left+box.width/2-w/2))+'px';
    choice.style.top = (up > -8 ? up : box.bottom-all.top+6)+'px';
    if (!e.detail) choice.firstChild.focus();
  };
  choice.onclick = e => {
    const l = +e.target.closest('button')?.dataset.l, i = armed;
    if (l && i >= 0) { close(); play(i*2+l-1); if (!e.detail) cells[i].focus({preventScroll:true}); }
  };
  addEventListener('pointerdown',e => { if (armed >= 0 && !e.target.closest('.letters')) close(); });
  addEventListener('keydown',e => {
    const i = armed >= 0 ? armed : +(document.activeElement?.closest('.letters .grid button')?.dataset.i ?? -1);
    if (e.key === 'Escape') return close();
    const l = { s:1, o:2 }[e.key.toLowerCase()];
    if (l && i >= 0 && !e.ctrlKey && !e.metaKey && turn() && !S.b[i]) { e.preventDefault(); play(i*2+l-1); cells[i].focus(); }
  });
  P.walk(grid,() => S.n);
  $('hint').onclick = () => {
    for (const e of cells) if (e.classList.contains('tip')) { e.innerHTML = ''; e.classList.remove('tip'); }
    const m = Sos.choose(S,3), e = cells[m >> 1];
    e.innerHTML = `<svg class="ink draw" viewBox="0 0 100 100" aria-hidden="true">${P.path(P.strokes[kind((m & 1)+1)][0][0])}</svg>`;
    e.classList.add('tip');
  };
  function fresh() {
    Computer.reset();
    clearTimeout(timer);
    S = Sos.start({size:rules.size}); me = P.first() ? 1 : 2;
    frame(); update();
  }
  P.begin({ parts:[sheet], fresh, busy:() => S.winner == null && S.n*S.n-S.left > 3 });
  P.friends(Sos,rules,(s,r) => {
    clearTimeout(timer);
    const other = !S || s.n !== S.n || !cells || !room;
    S = s; room = r;
    if (other) frame();
    render(other);
  },() => '',[T.blue,T.red]);
  Friends.solo(() => { if (S) { frame(); update(true); } else fresh(); });
})();
