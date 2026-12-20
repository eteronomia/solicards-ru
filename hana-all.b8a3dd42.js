// 花札 こいこい. Card = (month - 1) * 4 + row in the picture. Nintendo scoring, see world/koikoi.json.
var Hana = (() => {
  const month = (c) => (c >> 2) + 1, cards = Array.from({ length: 48 }, (_, i) => i);
  const lights = [0,8,28,40,44], animals = [4,12,16,20,24,29,32,36,41], ribbons = [1,5,9,13,17,21,25,33,37,42];
  const kind = cards.map((c) => lights.includes(c) ? 0 : animals.includes(c) ? 1 : ribbons.includes(c) ? 2 : 3);
  const groups = (h) => {
    const g = [[],[],[],[]];
    for (const c of h) { g[kind[c]].push(c); if (c === 32) g[3].push(c); }
    return g;
  };
  const dryLights = lights.filter((c) => c !== 40);
  const sets = [[8,32],[28,32],[24,36,20],[1,5,9],[21,33,37]], redBlue = sets[3].concat(sets[4]);
  const examples = [lights, dryLights, [0,8,28,40], [0,8,28], ...sets, redBlue, animals.slice(0,5), ribbons.slice(0,5),
    cards.filter((c) => kind[c] === 3).slice(0,10), [0,1,2,3], [0,2,5,6,8,9,24,26]];
  const names = ['五光','四光','雨四光','三光','花見で一杯','月見で一杯','猪鹿蝶','赤短','青短','赤短・青短の重複','たね','たん','かす','手四','くっつき'];
  const points = [10,8,7,5,5,5,5,5,5,10,1,1,1,6,6];
  const role = (id, cards, extra = 0) => ({ id, name: names[id], cards, pts: points[id] + extra });
  function yaku(h, o = {}) {
    const g = groups(h), light = g[0], rain = light.includes(40), n = light.length, out = [];
    if (n === 5 || n === 4 || (n === 3 && !rain)) out.push(role(n === 5 ? 0 : n === 3 ? 3 : rain ? 2 : 1, light));
    const both = redBlue.every((c) => h.includes(c));
    for (let i = o.cup === false ? 2 : 0; i < (both ? 3 : 5); i++) if (sets[i].every((c) => h.includes(c))) out.push(role(i + 4, sets[i]));
    if (both) out.push(role(9, redBlue));
    for (let i = 1; i <= 3; i++) {
      const extra = g[i].length - (i === 3 ? 10 : 5);
      if (extra >= 0) out.push(role(9 + i, g[i], extra));
    }
    return out;
  }
  function near(h, other, o) {
    const out = [], g = groups(h);
    const add = (i,n) => { if (n > 0 && n <= 2) out.push([n,i]); };
    for (let i = o.cup ? 0 : 2; i < sets.length; i++) {
      const set = sets[i], have = set.filter((c) => h.includes(c)).length;
      if (have && !set.some((c) => other.includes(c))) add(4+i,set.length-have);
    }
    const dry = g[0].filter((x) => x !== 40).length;
    if (dryLights.filter((c) => !other.includes(c)).length >= 3) add(3,3-dry);
    if (!other.some((c) => kind[c] === 0)) { add(1,4-dry); add(0,5-g[0].length); }
    if (dry < 4 && !other.includes(40) && other.filter((c) => kind[c] === 0).length < 2) add(2,4-g[0].length);
    for (let i = 1; i <= 3; i++) add(9+i,(i === 3 ? 10 : 5)-g[i].length);
    return out.sort((a,b) => a[0]-b[0]).slice(0,2).map(([n,i]) => names[i] + ' あと' + n + '枚');
  }
  function opening(h) {
    const four = h.find((c) => matches(h, c).length === 4);
    if (four != null) return role(13, matches(h, four));
    if (h.length === 8 && h.every((c) => matches(h, c).length === 2)) return role(14, h);
  }
  const matches = (h, c) => h.filter((a) => month(a) === month(c));
  const sum = (list) => list.reduce((v, y) => v + y.pts, 0);
  function score(list, o, counter) {
    const base = sum(list), double = base >= 7 && o.double !== false;
    return { base, double, counter, pts: base * (double ? 2 : 1) * (counter ? 2 : 1) };
  }
  function shuffle(d) {
    for (let i = d.length - 1; i; i--) { const j = Math.floor(Math.random() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
    return d;
  }
  function start(o = {}, prev, pack = () => shuffle(cards.slice())) {
    const dealer = prev ? (prev.result.win < 0 ? 1 - prev.dealer : prev.result.win) : Math.floor(Math.random() * 2);
    const S = { o: prev ? prev.o : { rounds: 6, cup: true, double: true, months: true, ...o }, dealer, turn: dealer,
      history: prev ? prev.history.slice() : [], totals: prev ? prev.totals.slice() : [0,0], won: [[],[]], called: [0,0], phase: 'hand' };
    do {
      S.deck = pack(); S.table = []; S.hand = [[],[]];
      for (let i = 0; i < 4; i++) for (const h of [S.table,S.hand[1-dealer],S.hand[dealer]]) h.push(...S.deck.splice(0,2));
    } while (S.table.some((c) => matches(S.table,c).length === 4));
    for (const h of S.hand) h.sort((a,b) => a-b);
    const first = S.hand.map(opening);
    if (first.some(Boolean)) finish(S, first.every(Boolean) ? -1 : first[0] ? 0 : 1, first.filter(Boolean));
    return S;
  }
  function finish(S, win, list = []) {
    const result = win < 0 ? score([],S.o,false) : score(list,S.o,!!S.called[1-win]);
    if (win >= 0) S.totals[win] += result.pts;
    S.history.push(S.totals.slice());
    S.phase = 'end'; S.result = { ...result, win, list, over: S.history.length === S.o.rounds };
  }
  // At each reveal, pause with the card face up. Only two matches require a choice.
  function play(S, a) {
    const p = S.turn, h = S.hand[p];
    if (S.phase === 'hand') {
      if (!h.includes(a)) throw Error('Missing card');
      h.splice(h.indexOf(a), 1); S.face = a; S.phase = 'played'; return;
    }
    if (S.phase === 'call') {
      if (a === 'stop') return finish(S, p, S.list);
      if (a !== 'koi') throw Error('Expected decision');
      S.called[p] = sum(S.list);
    } else {
      if (!['played','draw'].includes(S.phase)) throw Error('Round over');
      let take = matches(S.table, S.face);
      if (take.length === 2) { if (!take.includes(a)) throw Error('Expected match'); take = [a]; }
      if (!take.length) S.table.push(S.face);
      else { S.won[p].push(S.face, ...take); S.table = S.table.filter((c) => !take.includes(c)); }
      if (S.phase === 'played') { S.face = S.deck.pop(); S.phase = 'draw'; return; }
      delete S.face;
      const list = yaku(S.won[p], S.o);
      // The scoring families only grow. Every replacement increases the combined score.
      if (sum(list) > S.called[p]) {
        if (!h.length) return finish(S, p, list);
        S.phase = 'call'; S.list = list; return;
      }
    }
    delete S.list;
    if (!S.hand[1-p].length) return finish(S, -1);
    S.turn = 1-p; S.phase = 'hand';
  }

  // This is the entire input to the player. The exposed draw is public, the remaining stock and opposing hand are absent.
  function view(S) {
    const { turn: p, phase, table, face, o, list, history } = S;
    return { phase, table, face, o, list, hand: S.hand[p], mine: S.won[p], theirs: S.won[1-p], counter: !!S.called[1-p],
      gap: S.totals[p] - S.totals[1-p], last: history.length === o.rounds - 1 };
  }
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  function choose(V, level) {
    const { phase, face, hand, table, mine, theirs, o } = V;
    if (phase === 'call') {
      if (level === 1) return Math.random() < .75 ? 'koi' : 'stop';
      if (level === 2) return 'stop';
      return risk(V) ? 'koi' : 'stop';
    }
    const lead = phase === 'hand', options = lead ? hand : matches(table, face);
    if (!lead && options.length !== 2) return null;
    if (options.length === 1 || (level === 1 && Math.random() < .75)) return pick(options);
    const hard = level === 3, own = groups(mine), opp = groups(theirs), base = sum(yaku(mine,o));
    const unseen = hard && cards.filter((c) => c !== face && !hand.includes(c) && !table.includes(c) && !mine.includes(c) && !theirs.includes(c));
    // Fixed sets lose their value once split. Value the last card especially highly, on either side.
    function value(c, h, other, g) {
      let v = [.45,.32,.32,.16][kind[c]];
      if (kind[c] === 0 && c !== 40 && dryLights.filter((x) => !other.includes(x)).length >= 3) v += [.6,1.4,4,3][g[0].filter((x) => x !== 40).length];
      for (const set of sets) if (set.includes(c) && (o.cup || !set.includes(32)) && !set.some((x) => other.includes(x))) {
        const need = set.filter((x) => !h.includes(x)).length;
        v += [0,5,1.65,.55][need];
      }
      for (let i = 1; i <= 3; i++) if (kind[c] === i || (c === 32 && i === 3)) v += 1 / Math.max(1,(i === 3 ? 10 : 5) - g[i].length);
      return v;
    }
    let best, max = -Infinity;
    for (const a of options) {
      const c = lead ? a : face, targets = lead ? matches(table,c) : [a];
      for (const take of targets.length === 2 ? targets.map((x) => [x]) : [targets]) {
        const gain = [c,...take], pts = take.length ? sum(yaku(mine.concat(gain),o)) - base : 0;
        let v = pts * 4;
        if (!hard) v += (take.length ? 1 : -1) * gain.reduce((n,x) => n + [1,.7,.5,.2][kind[x]],0);
        else {
          const left = matches(unseen,c);
          const attack = gain.reduce((n,x) => n + value(x,mine,theirs,own),0);
          const block = gain.reduce((n,x) => n + value(x,theirs,mine,opp),0);
          if (take.length) v += attack + (left.length ? .85 * block : -attack * .5);
          else v -= left.length ? attack + block + left.reduce((n,x) => n + value(x,theirs,mine,opp),0) / left.length : 0;
        }
        if (v > max) { best = a; max = v; }
      }
    }
    return best;
  }
  // Count live replies and guaranteed follow-ups. A lead in the last round is worth protecting.
  function risk(V) {
    const { mine, theirs, table, hand, o, last, gap, counter, list } = V;
    const bank = score(list,o,counter);
    if (last && gap + bank.pts !== 0) return gap + bank.pts < 0;
    const unseen = cards.filter((c) => !hand.includes(c) && !table.includes(c) && !mine.includes(c) && !theirs.includes(c));
    function next(h, c) {
      const t = matches(table,c);
      if (!t.length) return 0;
      const gain = (a) => sum(yaku(h.concat(c,a),o));
      return t.length === 2 ? Math.max(...t.map(gain)) : gain(t);
    }
    const danger = sum(yaku(theirs,o)), threats = unseen.filter((c) => next(theirs,c) > danger).length;
    const safe = hand.some((c) => next(mine,c) > bank.base && !matches(unseen,c).length);
    if (safe && !threats) return true;
    const outs = hand.filter((c) => next(mine,c) > bank.base).length;
    return !counter && !threats && bank.base < 7 && outs > 0 && hand.length > 1;
  }
  return { month, kind, groups, examples, names, points, yaku, near, opening, score, start, matches, play, view, choose };
})();
if (typeof module !== 'undefined') module.exports = Hana;
// SoliCards: 花札 こいこい. Save at every reveal, including a choice on the turned card.
(() => {
  const localStorage = Soli.store;
  const H = Hana, $ = (id) => document.getElementById(id), cfg = JSON.parse($('cfg').textContent), T = cfg.t, pack = cfg.decks[0];
  const board = $('board'), end = $('end'), key = 'solicards-' + cfg.game, root = document.documentElement;
  const read = (k, def) => { try { return JSON.parse(localStorage.getItem(k)) ?? def; } catch { return def; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private window */ } };
  const rules = { ...Object.fromEntries(cfg.options.map((o) => [o.id,o.def])), ...read(key + '-rules',{}) };
  const player = [T.you,T.rival], names = T.names || H.names;
  const round = (n) => T.round.replace('{}',n);
  const points = (n) => n + (n === 1 ? T.point : T.pointsUnit);
  // near() returns Japanese progress messages. Keep the saved game and rules language independent.
  const progress = new Map();
  if (T.near) H.names.forEach((name,i) => {
    for (const n of [1,2]) progress.set(name + ' あと' + n + '枚', names[i] + T.near.replace('{}',n));
  });
  let S = read(key)?.S || H.start(rules), level = read(key + '-opt',2), timer, waiting;
  board.innerHTML = '<div class="top"><b id="rival"></b><div id="backs"></div><button id="guide">' + T.list + '</button></div><div id="theirs"></div><div id="field"></div><div id="mine"></div><div id="message" aria-live="polite"></div><div id="hand"></div>';
  board.insertAdjacentHTML('afterend','<dialog id="book" class="rules"><header><h2>' + T.heading + '</h2><button>' + T.done + '</button></header></dialog><dialog id="callBox" class="rules" aria-label="' + T.callLabel + '"></dialog>');
  const book = $('book'), box = $('callBox');
  book.append(document.querySelector('.yaku').cloneNode(true));
  function guide() {
    book.querySelectorAll('[data-yaku="4"],[data-yaku="5"]').forEach((el) => el.classList.toggle('off',!S.o.cup));
    book.showModal(); book.scrollTop = 0;
  }
  $('guide').onclick = guide;
  book.onclick = (e) => { if (e.target === book || e.target.closest('button')) book.close(); };
  const flower = (c) => pack.flowers[c >> 2];
  const label = (c) => pack.labels[c];
  const card = (c) => `<i role="img" aria-label="${label(c)}" class="hf" style="--r:${c >> 2};--s:${c % 4}">${H.month(c)}</i>`;
  const button = (c, cls, enabled) => `<button data-id="${c}" aria-label="${label(c)}" class="${cls}"${enabled ? '' : ' disabled'}>${card(c)}</button>`;
  function captures(p) {
    const h = S.won[p], groups = H.groups(h), near = H.near(h,S.won[1-p],S.o);
    const row = groups.map((a,i) => `<div><span>${pack.suits[i]} <b>${a.length}</b></span><div style="--n:${Math.max(1,a.length-1)}">${a.map(card).join('')}</div></div>`);
    return `<div class="takes">${row.join('')}</div><small>${S.called[p] ? '<b>' + T.active + '</b>' + T.gap : ''}${near.map((msg) => progress.get(msg) || msg).join(T.gap)}</small>`;
  }
  function layout() {
    const top = board.getBoundingClientRect().top + scrollY, w = board.clientWidth;
    const h = Math.min(780,Math.max(405,Soli.height() - top - (innerWidth <= 760 ? 44 : 74)));
    const hand = Math.max(Math.min(42,w/8),Math.min((w-35)/8,h*.122,86)), mini = Math.min(h*.054,40);
    board.style.cssText = `height:${h}px;--hand:${hand}px;--mini:${mini}px`;
    const field = $('field'), gap = w < 600 ? 6 : 10;
    const twoRows = (field.clientHeight-gap-10)/3.28;
    const one = w > 600 && (w-gap)/(S.table.length+1)-gap > twoRows;
    const n = Math.max(4,one ? S.table.length : Math.ceil(S.table.length/2));
    const width = Math.min(110,(w-gap*(n+1))/(n+1),one ? (field.clientHeight-40)/1.64 : twoRows);
    field.classList.toggle('single',one);
    field.style.cssText = `--n:${n};--w:${width}px;--gap:${gap}px`;
  }
  function render() {
    const { turn:p, phase, face, table, hand, o, dealer, history, totals } = S, lead = phase === 'hand';
    const targets = face == null ? [] : H.matches(table,face), pick = !p && targets.length === 2;
    waiting = !p && (lead || pick || phase === 'call');
    board.dataset.turn = waiting ? 'me' : 'wait';
    board.dataset.phase = phase;
    root.classList.toggle('noMonths',!o.months);
    $('rival').textContent = player[1] + (dealer ? T.dealer : '');
    $('backs').innerHTML = '<i></i>'.repeat(hand[1].length);
    $('theirs').innerHTML = captures(1); $('mine').innerHTML = captures(0);
    $('field').innerHTML = `<div class="stock">${face == null ? '<i></i>' : card(face)}<span>${phase === 'played' ? T.hand : T.stock + S.deck.length}</span></div><div class="spread">` +
      table.map((c) => button(c,targets.includes(c) ? 'lit' : '',pick && targets.includes(c))).join('') + '</div>';
    $('message').textContent = pick ? T.pick : lead ? (p ? T.theirTurn : T.turn) :
      phase === 'call' ? T.made[p] : face == null ? '' :
      (targets.length ? (targets.length === 3 ? T.takeFour : T.takeTwo) : T.play)[p] + T.gap + flower(face);
    $('hand').innerHTML = hand[0].map((c) => button(c,lead && !p && H.matches(table,c).length ? 'ready' : '',lead && !p)).join('');
    $('scoreline').innerHTML = `<span>${round(history.length + +!S.result)}${T.of.replace('{}',o.rounds)}</span><span>${T.you}${dealer ? '' : T.dealer} <b>${totals[0]}</b></span><span>${T.rival} <b>${totals[1]}</b></span>`;
    $('hint').disabled = !waiting;
    layout();
  }
  function hint() {
    if (!waiting) return;
    const a = H.choose(H.view(S),3);
    const b = S.phase === 'call' ? $(a) : board.querySelector('button:enabled[data-id="' + a + '"]');
    if (b) {
      (S.phase === 'call' ? $('advice') : $('message')).textContent = T.suggest + (S.phase === 'call' ? b.textContent : label(a));
      b.classList.add('best');
    }
  }
  $('hint').onclick = hint;
  function preview(c) {
    if (S.phase !== 'hand' || !waiting) return;
    for (const b of board.querySelectorAll('.spread button')) b.classList.toggle('lit',c != null && H.month(+b.dataset.id) === H.month(c));
  }
  for (const type of ['pointerover','pointerdown','focusin']) $('hand').addEventListener(type,(e) => {
    const b = e.target.closest('button'); if (b) preview(+b.dataset.id);
  });
  for (const type of ['pointerleave','pointercancel','focusout']) $('hand').addEventListener(type,() => preview());
  board.addEventListener('click',(e) => {
    const b = e.target.closest('button[data-id]:enabled');
    if (waiting && b) move(+b.dataset.id);
  });
  const roles = (list) => list.map((y) => `<div class="made"><strong>${names[y.id]}${T.gap}${points(y.pts)}</strong><div style="--n:${Math.max(1,y.cards.length-1)}">${y.cards.map(card).join('')}</div></div>`).join('');
  function decision() {
    const { pts } = H.score(S.list,S.o,!!S.called[1-S.turn]);
    box.innerHTML = `<div>${roles(S.list)}</div>` + (S.turn ? '<p>' + T.thinking + '</p>' :
      `<p>${T.risk}</p><div class="buttons"><button id="koi">${T.koi}</button><button id="stop">${T.stop}${points(pts)}</button></div><div class="tools"><button id="look">${T.list}</button><button id="advice">${T.hint}</button></div>`);
    if (!S.turn) {
      $('look').onclick = guide; $('advice').onclick = hint;
      for (const a of ['koi','stop']) $(a).onclick = () => move(a);
    }
    box.showModal();
  }
  box.oncancel = (e) => e.preventDefault();
  function finish() {
    const { win, list, over, base, double, counter, pts } = S.result, [a,b] = S.totals;
    const victory = (p) => p < 0 ? T.draw : T.victory[p];
    $('endh').textContent = over ? victory(a === b ? -1 : +(a < b)) : round(S.history.length) + T.gap + victory(win);
    const calc = win < 0 ? (list.length ? T.both : T.neither) :
      (over ? player[win] + T.gap : '') + (double || counter ? points(base) + (double ? T.seven : '') + (counter ? T.counter : '') + T.equals : T.sum) + points(pts);
    $('endb').innerHTML = roles(list) + `<p>${calc}</p><table><thead><tr><th>${T.totals}</th><th>${T.you}</th><th>${T.rival}</th></tr></thead><tbody>` +
      S.history.map(([x,y],i) => `<tr><th>${round(i+1)}</th><td>${x}</td><td>${y}</td></tr>`).join('') + '</tbody></table>';
    $('endgo').textContent = over ? T.again : T.next;
    $('endgo').onclick = () => { end.hidden = true; board.closest('.desk').inert = false; deal(over); };
    end.hidden = false; board.closest('.desk').inert = true; $('endgo').focus();
  }
  end.className = 'hanaEnd'; end.querySelector('.fan').hidden = true;
  function move(a) {
    if (box.open) box.close();
    if (!S.turn) Soli.played();
    H.play(S,a); run(a === 'koi');
  }
  function run(called = false) {
    write(key,{ S }); render();
    if (S.result) return finish();
    if (called) $('message').textContent = T.called[1-S.turn];
    if (S.phase === 'call') decision();
    if (waiting) return;
    const ms = S.phase === 'call' ? 1550 : called ? 1150 : S.phase === 'hand' ? 520 : 900;
    function next() {
      if (book.open || $('rulesBox').open || $('sty').open) { timer = setTimeout(next,250); return; }
      move(H.choose(H.view(S),level));
    }
    timer = Computer.schedule(next,ms);
  }
  function deal(fresh) {
    Computer.reset(); clearTimeout(timer); S = H.start(rules,fresh ? null : S); run(); }
  $('new').onclick = () => { if (!S.result && confirm(T.sure)) deal(true); };
  $('opt').value = level;
  $('opt').onchange = () => { level = +$('opt').value; write(key + '-opt',level); };
  const panel = $('rulesBox');
  $('rules').onclick = () => {
    panel.innerHTML = `<h2>${T.rules}</h2>` + cfg.options.map(({id,label,note,values,names}) => `<label class="opt">` +
      (values ? `<span>${label}</span><select data-o="${id}">${values.map((v,i) => `<option value="${v}"${rules[id] === v ? ' selected' : ''}>${names[i]}</option>`).join('')}</select>` :
        `<input type="checkbox" data-o="${id}"${rules[id] ? ' checked' : ''}><span>${label}<small>${note}</small></span>`) + '</label>').join('') +
      `<p class="note">${T.rulesNote}</p><button class="done">${T.done}</button><p class="credit">${pack.credit}</p>`;
    panel.showModal();
  };
  panel.onclick = (e) => { if (e.target === panel || e.target.closest('.done')) panel.close(); };
  panel.onchange = ({target:b}) => {
    rules[b.dataset.o] = b.type === 'checkbox' ? b.checked : +b.value; write(key + '-rules',rules);
    if (b.dataset.o === 'months') { S.o.months = rules.months; write(key,{ S }); root.classList.toggle('noMonths',!rules.months); }
  };
  const sty = $('sty'), look = read('solicards-look',{});
  root.dataset.table = look.table || 'green';
  sty.innerHTML = '<div>' + ['green','blue','wine','night'].map((x) => `<button class="sw sw-table" data-v="${x}" aria-label="${T.styles[x]}"></button>`).join('') + '</div>';
  $('style').setAttribute('aria-label',T.style);
  $('style').onclick = () => sty.showModal();
  sty.onclick = (e) => {
    const x = e.target.dataset.v;
    if (x) { root.dataset.table = look.table = x; write('solicards-look',look); }
    if (x || e.target === sty) sty.close();
  };
  addEventListener('resize',layout);
  document.fonts.ready.then(layout);
  run();
})();
