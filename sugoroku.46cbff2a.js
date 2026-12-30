const Sugoroku = (() => {
  const effects = ['', '1回休み', '3マス進む', 'もう一回ふる', 'ふりだしにもどる'];
  const stations = '日本橋 品川 川崎 神奈川 保土ヶ谷 戸塚 藤沢 平塚 大磯 小田原 箱根 三島 沼津 原 吉原 蒲原 由比 興津 江尻 府中 鞠子 岡部 藤枝 島田 金谷 日坂 掛川 袋井 見付 浜松 舞阪 新居 白須賀 二川 吉田 御油 赤坂 藤川 岡崎 池鯉鮒 鳴海 宮 桑名 四日市 石薬師 庄野 亀山 関 坂下 土山 水口 石部 草津 大津 京都'.split(' ');
  const year = 'ふりだし 元日 初夢 _ 年賀状 _ 初詣 梅の花 _ 富士山 鏡もち _ 松の内 _ 福寿草 _ 初日の出 _ 大吉 あがり'.split(' ');
  function board(kind) {
    const road = kind === 'road';
    const moves = road ? {3:3,6:2,10:1,13:3,16:2,21:1,24:4,27:3,31:2,36:1,39:3,42:2,46:1,48:3,50:2}
      : kind === 'year' ? {3:2,5:1,8:3,11:4,13:2,15:1,17:3} : {};
    return (road ? stations : year).map((text,i) => [
      text === '_' || (kind === 'own' && i>0 && i<year.length-1) ? '' : text, moves[i] || 0
    ]);
  }

  function start(count) {
    return {positions:Array(count).fill(0), resting:Array(count).fill(false), turn:0, winner:null};
  }
  function walk(from, steps, last, exact) {
    const path = [];
    let direction = Math.sign(steps);
    for (let i=0; i<Math.abs(steps); i++) {
      from += direction;
      path.push(from);
      if (from === last) {
        if (!exact) break;
        direction = -1;
      }
    }
    return path;
  }
  function move(cells, from, die, exact) {
    const last = cells.length-1;
    const path = walk(from, die, last, exact);
    const landing = path.at(-1), effect = cells[landing][1];
     
    const extra = walk(landing, effect===2 ? 3 : effect===4 ? -landing : 0, last, exact);
    return {path, landing, effect, extra, to:extra.at(-1) ?? landing};
  }
  function play(game, cells, die, exact) {
    if (game.winner !== null || !Number.isInteger(die) || die<1 || die>6) throw Error('Invalid turn');
    const {turn} = game, result = move(cells, game.positions[turn], die, exact);
    const skipped = [];
    game.positions[turn] = result.to;
    if (result.to === cells.length-1) game.winner = turn;
    else if (result.effect !== 3) {
      if (result.effect === 1) game.resting[turn] = true;
      for (;;) {
        game.turn = (game.turn+1)%game.positions.length;
        if (!game.resting[game.turn]) break;
        game.resting[game.turn] = false;
        skipped.push(game.turn);
      }
    }
    return {...result, turn, skipped};
  }

   
  function playable(cells, exact) {
    const last = cells.length-1, reachable = new Set([0]), back = Array.from(cells,()=>[]);
    for (const i of reachable) if (i!==last) {
      for (let die=1; die<=6; die++) {
        const {to} = move(cells,i,die,exact);
        reachable.add(to);
        back[to].push(i);
      }
    }
    const finish = new Set([last]);
    for (const i of finish) for (const prev of back[i]) finish.add(prev);
    return finish.size === reachable.size && reachable.has(last);
  }
  const clean = text => Array.from(text.normalize('NFC').replace(/[\p{Cc}\p{Cs}\u061c\u200e\u200f\u2028-\u202e\u2066-\u2069]/gu,'')).slice(0,8).join('');
  function encode(cells) {
    const body = JSON.stringify(cells.slice(1,-1));
    return '#s1.'+btoa(String.fromCharCode(...new TextEncoder().encode(body)))
      .replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
  }
  function decode(hash) {
    if (hash.length>2048 || !/^#s1\.[a-zA-Z0-9_-]+$/.test(hash)) return null;
    try {
      const bytes = Uint8Array.from(atob(hash.slice(4).replaceAll('-','+').replaceAll('_','/')), c=>c.charCodeAt(0));
      const rows = JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
      const cells = board('own');
      if (!Array.isArray(rows) || rows.length!==cells.length-2) return null;
      for (const [i,row] of rows.entries()) {
        if (!Array.isArray(row) || row.length!==2) return null;
        const [text,n] = row;
        if (typeof text!=='string' || clean(text)!==text || !Number.isInteger(n) || n<0 || n>=effects.length) return null;
        cells[i+1] = row;
      }
      return cells;
    } catch { return null; }
  }
  return {effects, board, start, play, playable, clean, encode, decode};
})();
if (typeof module !== 'undefined') module.exports = Sugoroku;

(() => {
  const el = id => document.getElementById(id);
  const get = name => el('sg-'+name);
  const {t}=JSON.parse(el('cfg').textContent);
  const mode=get('mode'), people=get('people'), end=get('end'), board=el('board');
  const track=get('track'), editor=get('editor'), input=get('text'), choice=get('effect');
  const roll=get('roll'), action=get('action'), note=get('note'), caption=get('caption');
  const scene=get('scene'), gallery=get('gallery'), share=get('linkbox');
  const colors=['赤','青','緑','黄','紫','橙'];
  const names=['お正月すごろく','東海道五十三次','わたしのすごろく'];
  const readings={20:'まりこ',39:'ちりゅう'};
  const photo=i=>'/img/sugoroku/'+i+'.webp';
  const exact=()=>end.value==='exact';
  const cpu=()=>people.value==='cpu';
  const who=i=>cpu() ? (i?'コンピューター':'あなた') : colors[i];
  const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const own=Sugoroku.decode(location.hash);
  const layouts={year:Sugoroku.board('year'),road:Sugoroku.board('road'),own:own || Sugoroku.board('own')};
  let kind, cells, game, squares, pieces, editing, started, selection=1, showing=0;
  if (new URLSearchParams(location.search).has('friend')) people.value='2';

  function squareName(i) {
    return (i===0 ? 'ふりだし' : i===cells.length-1 ? 'あがり' : i+'マス目')+
      (cells[i][0] && (kind==='road' || i>0 && i<cells.length-1) ? ' '+cells[i][0] : '');
  }
  function position(square,i) {
    if (kind==='road') {
       
      for (const [prefix,cols,rows] of [['',11,5],['n',7,8]]) {
        const row=Math.floor(i/cols);
        const col=row%2 ? i%cols+1 : cols-i%cols;
        square.style.setProperty('--'+prefix+'x',col);
        square.style.setProperty('--'+prefix+'y',rows-row);
      }
    } else {
      const col=i<=5 ? 6-i : i<10 ? 1 : i<=15 ? i-9 : 6;
      const row=i<=5 ? 6 : i<10 ? 11-i : i<=15 ? 1 : i-14;
      square.style.setProperty('--x',col);
      square.style.setProperty('--y',row);
    }
  }
  function write(square,i) {
    const [label,effect]=cells[i], last=i===cells.length-1;
    const edge=!i || last;
    square.dataset.effect=effect;
    square.dataset.short=['','休','+3','再','戻'][effect];
    square.querySelector('.sg-number').textContent=edge ? (!i?'ふりだし':'あがり') : i;
    square.querySelector('.sg-text').textContent=edge && kind!=='road' ? '' : label;
    square.querySelector('.sg-mark').textContent=Sugoroku.effects[effect];
    square.setAttribute('aria-label',squareName(i)+' '+Sugoroku.effects[effect]);
  }
  function makeSquare(_,i) {
    const clickable=kind==='road' || editing && i>0 && i<cells.length-1;
    const square=document.createElement(clickable?'button':'div');
    square.className='sg-cell';
    square.innerHTML='<span class="sg-number"></span><b class="sg-text" dir="auto"></b><span class="sg-mark"></span><span class="sg-pieces"></span>';
    position(square,i);
    if (kind==='road') {
      const img=new Image();
      img.src=photo(i);
      img.alt='';
      square.prepend(img);
      square.onclick=()=>{ view(i); gallery.showModal(); };
    } else if (clickable) square.onclick=()=>select(i);
    write(square,i);
    track.append(square);
    return square;
  }
  function view(i) {
    showing=i;
    gallery.querySelector('img').src=photo(i);
    get('location').textContent=squareName(i)+(readings[i]?'（'+readings[i]+'）':'')+' '+Sugoroku.effects[cells[i][1]];
    get('prev').disabled=i===0;
    get('next').disabled=i===cells.length-1;
  }
  get('prev').onclick=()=>view(showing-1);
  get('next').onclick=()=>view(showing+1);

  function select(i) {
    squares[selection].removeAttribute('aria-current');
    selection=i;
    squares[i].setAttribute('aria-current','true');
    get('label').textContent=i+'マス目';
    input.value=cells[i][0];
    choice.value=cells[i][1];
  }
  function edit() {
    input.value=Sugoroku.clean(input.value);
    cells[selection]=[input.value,Number(choice.value)];
    write(squares[selection],selection);
    note.textContent='マスを押して書き込めます';
  }
  input.oninput=e=>{ if (!e.isComposing) edit(); };
  input.oncompositionend=choice.onchange=edit;
  editor.onsubmit=e=>{
    e.preventDefault();
    select(selection===cells.length-2 ? 1 : selection+1);
    input.focus();
  };
  function allowed() {
    if (Sugoroku.playable(cells,exact())) return true;
    note.textContent='あがりに着けません。「ふりだしにもどる」を減らしてください。';
    return false;
  }
  get('play').onclick=()=>{ if (allowed()) setup('own',false); };
  get('edit').onclick=()=>restart('own',true);
  get('share').onclick=()=>{
    if (!allowed()) return;
    const link=new URL('/ja/sugoroku/',location.origin);
    link.hash=Sugoroku.encode(cells);
    get('link').value=link.href;
    get('copied').textContent='';
    share.showModal();
    get('link').select();
  };
  get('copy').onclick=async()=>{
    try {
      await navigator.clipboard.writeText(get('link').value);
      get('copied').textContent='コピーしました';
    } catch {
      get('link').select();
      get('copied').textContent='選んだリンクをコピーしてください';
    }
  };
  function die(n) {
    const face=get('die');
    face.replaceChildren();
    for (const k of [[],[5],[1,9],[1,5,9],[1,3,7,9],[1,3,5,7,9],[1,3,4,6,7,9]][n]) {
      const pip=document.createElement('i');
      pip.style.gridArea=Math.ceil(k/3)+' / '+((k-1)%3+1);
      face.append(pip);
    }
    face.dataset.value=n;
  }
  function highlight(i) {
    track.querySelector('.sg-here')?.classList.remove('sg-here');
    squares[i].classList.add('sg-here');
  }
  function describe(i) {
    if (kind==='road') {
      scene.querySelector('img').src=photo(i);
      scene.lastElementChild.textContent=squareName(i)+' '+Sugoroku.effects[cells[i][1]];
    } else caption.textContent=squareName(i);
  }
  function place(piece,i,ms) {
    const old=piece.getBoundingClientRect();
    squares[i].lastElementChild.append(piece);
    if (ms && !reduced.matches) {
      const now=piece.getBoundingClientRect();
      piece.animate([{translate:(old.x-now.x)+'px '+(old.y-now.y)+'px'},{translate:'0 0'}],{duration:ms*.78,easing:'ease-in-out'});
    }
  }
  function turn(i) {
    const chip=pieces[i].cloneNode(true);
    get('turn').replaceChildren(chip,who(i)+'の番');
    action.textContent=cpu() && i ? '相手の番' : t.roll;
    roll.disabled=cpu() && i===1;
  }
  async function wait(ms) {
    await pause(ms);
    while (document.querySelector('dialog[open]')) {
      const dialog=document.querySelector('dialog[open]');
      await new Promise(resolve=>dialog.addEventListener('close',resolve,{once:true}));
    }
  }
  async function play() {
    const current=game, player=game.turn;
    started=true;
    if (!cpu() || !player) Soli.moved?.();
    people.disabled=end.disabled=roll.disabled=true;
    const n=1+Math.floor(Math.random()*6);
    track.querySelector('.departed')?.classList.remove('departed');
    squares[game.positions[player]].classList.add('departed');
    const result=Sugoroku.play(game,cells,n,exact());
    const piece=pieces[player];
    action.textContent=n+'の目';
    note.textContent=n+'マス進みます';
    die(n);
    await wait(380);
    for (const steps of [result.path,result.extra]) {
      if (!steps.length) continue;
      const speed=steps.length>6 ? 105 : 260;
      for (const i of steps) {
        if (game!==current) return;
        highlight(i);
        place(piece,i,speed);
        if (i===cells.length-1 && i!==result.to) note.textContent='あがりで折り返します';
        await wait(speed);
      }
      if (game!==current) return;
      const index=steps.at(-1);
      describe(index);
      if (steps===result.path && result.effect) {
        const mark=squares[index];
        mark.classList.add('sg-read');
        const rect=mark.querySelector('.sg-mark').getBoundingClientRect();
        mark.style.setProperty('--shift',Math.max(3-rect.left,Math.min(0,innerWidth-3-rect.right))+'px');
        note.textContent=Sugoroku.effects[result.effect];
        await wait(1250);
        mark.classList.remove('sg-read');
        mark.style.removeProperty('--shift');
      }
    }
    if (game!==current) return;
    if (game.winner!==null) {
      Soli.told?.(cpu() && game.winner===0);
      squares.at(-1).classList.add('sg-won');
      note.textContent='あがり！';
      await wait(620);
      if (game!==current) return;
      board.classList.add('sg-finished');
      get('turn').textContent=who(player)+'の勝ち';
      note.textContent=n+'の目'+(result.extra.length?'から3マス進んで':'で')+(kind==='road'?'京都に到着':'あがり');
      action.textContent=t.again;
      roll.disabled=people.disabled=end.disabled=false;
      return;
    }
    for (const i of result.skipped) {
      if (game!==current) return;
      get('turn').textContent=who(i)+'は1回休み';
      note.textContent='';
      highlight(game.positions[i]);
      await wait(950);
    }
    if (game!==current) return;
    note.textContent=result.skipped.length ? '次の番です' : (result.effect ? Sugoroku.effects[result.effect] : squareName(result.to));
    highlight(result.to);
    turn(game.turn);
    if (roll.disabled) {
      await wait(1150);
      if (current===game) play();
    }
  }

  function setup(next,editMode) {
    kind=mode.value=board.dataset.mode=next;
    cells=layouts[kind];
    editing=editMode;
    started=false;
    Soli.round?.();
    game=Sugoroku.start(cpu()?2:Number(people.value));
    people.disabled=end.disabled=false;
    get('edit').hidden=kind!=='own' || editing;
    get('share').hidden=kind!=='own';
    editor.hidden=!editing;
    board.classList.remove('sg-finished');
    board.classList.toggle('sg-editing',editing);
    scene.hidden=kind!=='road';
    get('title').hidden=editing;
    get('title').firstElementChild.textContent=names[mode.selectedIndex];
    caption.textContent='';
    track.querySelectorAll('.sg-cell').forEach(cell=>cell.remove());
    squares=cells.map(makeSquare);
    roll.hidden=editing;
    if (editing) {
      get('turn').textContent='自分で作る';
      note.textContent='マスを押して書き込めます';
      select(selection);
    } else {
      pieces=game.positions.map((_,i)=>{
        const piece=document.createElement('span');
        piece.className='sg-chip sg-c'+i;
        piece.textContent=i+1;
        piece.setAttribute('aria-label',colors[i]+'の'+(i+1)+'番');
        place(piece,0);
        return piece;
      });
      die(1);
      turn(0);
      if (kind==='road') describe(0);
      else caption.textContent='ふりだしから左へ進みます';
      note.textContent=kind==='road'?'絵を押すと拡大できます':exact()?'ぴったりであがり':'通り過ぎてもあがり';
    }
    get('paper').firstElementChild.textContent=names[mode.selectedIndex];
    get('paper').lastElementChild.textContent='番号順に進みます。'+(exact()?'あがりで余った目の数だけもどります。':'通り過ぎてもあがりです。');
  }
  function restart(next,editMode) {
    const reset=()=>setup(next,editMode);
    if (started && game.winner===null && !board.classList.contains('sg-finished')) {
      mode.value=kind;
      Soli.confirmNew({sure:'今のすごろくをやめますか？',keep:'続ける',neu:'やめる'},reset);
    } else reset();
  }
  roll.onclick=()=>{
    if (board.classList.contains('sg-finished')) setup(kind,false);
    else if (!roll.disabled) play();
  };
  mode.onchange=()=>restart(mode.value,mode.value==='own');
  people.onchange=end.onchange=()=>setup(kind,editing);
  el('new').onclick=()=>restart(kind,editing);
  el('rules').onclick=()=>el('rulesBox').showModal();
  get('print').onclick=()=>get('printbox').showModal();
  get('send').onclick=e=>{
    e.preventDefault();
    document.body.dataset.sgPaper=get('size').value;
    board.classList.toggle('sg-blank',get('blank').checked);
    get('printbox').close();
    window.print();
  };
   
  addEventListener('hashchange',()=>{ if (Sugoroku.decode(location.hash)) location.reload(); });
  const shared=own && Sugoroku.playable(own,true);
  setup(own?'own':'year',!!own && !shared);
  if (!shared && location.hash.startsWith('#s1.')) note.textContent=own?'あがりに着けません。マスを直してください。':'リンクを読み込めませんでした';
})();
