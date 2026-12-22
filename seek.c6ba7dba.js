 
const aliases = {
  klondike:'classic solitaire|solitaire|solitario|patience|pasjans|косынка', mines:'minesweeper|buscaminas|campo minato|démineur',
  jigsaw:'jigsaw puzzles|puzzle|yapboz', lines:'color lines|kulki',
  wordsearch:'word search|wordsearch|suchsel|caça palavras|crucipuzzle|kelime avı|поиск слов|пошук слів|ワードサーチ',
  matches:'matches|match puzzle|streichhölzer|cerillos|fósforos|palillos|allumette|fiammifero|zapałki|kibrit',
  snake:'nokia|serpiente|viborita|cobrinha|serpent|schlange|wąż|yılan|змейка|змійка|貪吃蛇|뱀 게임|지렁이|ヘビゲーム|دودة|נחש|साँप',
  ludo:'parchís|parcheesi|pachisi|mensch ärgere dich nicht|petits chevaux|chińczyk|kızma birader',
  jackaroo:'jackaroo|jakaroo|tock|toc|dog|جكارو|جاكرو', gomoku:'tic tac toe|five in a row|caro', reversi:'othello', checkers:'draughts|damas|dames',
  shogi:'japanese chess|将棋|しょうぎ|詰将棋|쇼기|日本將棋', xiangqi:'chinese chess', star:'chinese checkers', mill:'nine mens morris', mahjong:'mah jongg|mahjong solitaire|shanghai|shanghai solitaire|mah jong',
  freecell:'carta blanca', koikoi:'hanafuda', yatzy:'yahtzee|generala', basic:'rummy', gin:'gin rummy',
  tictactoe:'tic tac toe|noughts and crosses|xo|ox|gato|filetto|jogo do galo', seabattle:'морской бой|barquitos|touché coulé|schiffchen|vaporase', dots:'dots and boxes|quadratini|petits carrés|szewc',
  riichi:'4人麻雀|リーチ麻雀|マージャン|japanese mahjong|mah jongg'
};
const fold = s => s.toLowerCase().normalize('NFKD').replace(/\p{Diacritic}/gu,'')
  .replace(/ł/g,'l').replace(/ı/g,'i').replace(/ß/g,'ss').replace(/[^\p{L}\p{N}\p{M}]/gu,'');
const keysOf = ({id,name,url}) => [name,id,url.split('/').at(-2),...(aliases[id] || '').split('|')].map(fold);
const page = document.getElementById('seek');
const status = page.nextElementSibling, groups = document.querySelectorAll('.group');
const rows = [...document.querySelectorAll('.group li')].map(li => {
  const a = li.firstChild;
  return {li, a, keys:keysOf({id:a.dataset.id, name:a.querySelector('b').textContent, url:a.pathname})};
});
const find = () => {
  const q = fold(page.value);
  for (const {li,keys} of rows) li.hidden = !keys.some(s => s.includes(q));
  for (const section of groups) section.hidden = !section.querySelector('li:not([hidden])');
  const first = rows.find(({li}) => !li.hidden)?.a;
  status.textContent = first ? '' : status.dataset.none;
  return first;
};
page.oninput = find;
page.form.onsubmit = e => { e.preventDefault(); if (page.value) find()?.click(); };
