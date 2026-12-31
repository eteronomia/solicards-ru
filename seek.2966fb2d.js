 
(() => {
  function method(target,name,value) {
    if (!target[name]) Object.defineProperty(target,name,{value,writable:true,configurable:true});
  }
  function at(index) {
    const n=Math.trunc(index)||0, i=n<0 ? this.length+n : n;
    if (i>=0 && i<this.length) return this[i];
  }
  for (const prototype of [Array.prototype,String.prototype,Object.getPrototypeOf(Uint8Array.prototype)]) {
    method(prototype,'at',at);
    if (prototype===String.prototype) continue;
    method(prototype,'findLastIndex',function(test,that) {
      for (let i=this.length-1;i>=0;i--) if (test.call(that,this[i],i,this)) return i;
      return -1;
    });
    method(prototype,'findLast',function(test,that) {
      const i=this.findLastIndex(test,that);
      if (i>=0) return this[i];
    });
  }
  method(String.prototype,'replaceAll',function(find,put) {
    return this.replace(find instanceof RegExp ? find : new RegExp(String(find).replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'g'),put);
  });
  if (globalThis.Element) {
    for (const prototype of [Element.prototype,Document.prototype,DocumentFragment.prototype]) method(prototype,'replaceChildren',function(...nodes) {
      while (this.lastChild) this.removeChild(this.lastChild);
      this.append(...nodes);
    });
    method(Element.prototype,'getAnimations',()=>[]);
  }
  if (typeof Intl!=='undefined' && !Intl.Segmenter) Intl.Segmenter=class { segment(text) { return [...text].map(segment=>({segment})); } };
  method(Object,'hasOwn',(o,k)=>Object.prototype.hasOwnProperty.call(o,k));
   
  method(globalThis,'structuredClone',value=>{
    const copies=new Map();
    function copy(x) {
      if (!x || typeof x!=='object') return x;
      if (copies.has(x)) return copies.get(x);
      if (ArrayBuffer.isView(x) || x instanceof ArrayBuffer) return x.slice();
      const out=Array.isArray(x)?new Array(x.length):{};
      copies.set(x,out);
      for (const k of Object.keys(x)) out[k]=copy(x[k]);
      return out;
    }
    return copy(value);
  });
})();
const regionalNames={"cube":["Magic cube","Kostka magiczna","Cube magique","マジックキューブ","매직 큐브","Toverkubus","Magisk kub","Magisk kube","Magisk terning","Taikakuutio","Bűvös kocka","Магический кубик","Магічний кубик","Kouzelná kostka","Čarovná kocka","Cub magic","Магическо кубче","Μαγικός κύβος","Čarobna kocka","Čarobna kocka","Čarobna kocka","Magiškas kubas","Maģiskais kubs","Võlukuubik","Cub màgic","Töfrateningur","Kubus ajaib","Khối lập phương ma thuật","ลูกบาศก์มหัศจรรย์","المكعب السحري","मैजिक क्यूब"],"phom":["phỏm","tá lả","phom","ta la"],"go":["co vay","Go","หมากล้อมออนไลน์","โกะ"],"crossword":["teka silangkata","tekasilangkata","teka silang-kata","kryžiažodis","kryziazodziai","kryziazodis","кръстословица","krastoslovitsi","krastoslovici","σταυρόλεξο","σταυρολεξα","σταυρολεξο","stavrolexa","stavrolexo"],"finshed":["paska housu","paskahousupeli"],"riddles":["tapmaca","uşaq tapmacaları","usaq tapmacalari","tapmacalar cavabları ilə","ألغاز","حزازير","حجايات","Adivinhas","Charadas","Paheliyan","Paheli","पहेली","पहेलियां","Paheliyan with answer","Endevinetes","ধাঁধা উত্তর সহ","উত্তর সহ ধাঁধা","ধাঁধা উত্তরসহ","ধাধা উত্তর সহ","paheliyan in urdu","urdu paheliyan","چیستان با جواب","چیستان دری","چیستان با پاسخ","چيستان","فوازير"],"sevens":["7並べ","Fan Tan"],"konken":["konken oyna","konken nasıl oynanır","konken iskambil oyunu"],"hearts":["Kupa Kaçtı","Hearts"],"crazy8":["Olsen","Vri-åtter","Switch","Last Card"],"tafl":["Tafl","Hneftafl","Viking chess"],"digitplaces":["숫자 야구","숫자야구 게임","быки коровы","быки и коровы онлайн"],"onecard":["원 카드","One Card"],"president":["Røvhul","Scum","Rich Man, Poor Man","Capitalism","Warlords and Scumbags","Arsehole","Asshole","Arschloch","Bettler","Trou du cul","Trouduc","Klootzakken"],"danskwhist":["Esmakkerwhist","Whist","Es-makker whist","Dansk whist","Whist med esmakker"],"squarerace":["అష్టాచమ్మా","అష్టాచెమ్మా","అష్టా చమ్మా","Ashta Chamma","ಚೌಕ ಬಾರ","ಚೌಕಾ ಬಾರಾ","ಚೌಕಾಬಾರ","Chowka Bara","ashta chamma game","chowka bara game","Ashta Chemma","Chauka Bara","Chowkabara","Ashtachamma"],"pallanguzhi":["பல்லாங்குளி","பல்லங்குழி","Pallanguzhi","Pallankuzhi","Pallanguli","Pallanghuzi","பல்லாங்குழி"],"chaturanga":["chaturanga game","Chaturang","Chathuranga","Caturanga","चतुरंग"],"sortcolours":["sort the colors","sort colored balls","sort balls by color","Kugeln sortieren","Bälle nach Farben sortieren"],"fanorona":["Fanòrona","Fanoron-Sivy","Fanorona Sivy"],"thirtyone":["Scat","31","Ride the Bus"],"bluffcards":["Cheat","I Doubt It"],"ratmatch":["ERS"],"nertz":["Nerts","Pounce","Racing Demon"],"courtpiece":["Coat Piece","Seven Hands","कोट पीस","Court Piece","Rang","Rung","رنگ","کورٹ پیس"],"fivehundred":["500","500 cards"],"twentyfive":["25","45","Forty-five","25 and 45"],"clock":["Clock Patience"],"klondike":["Patience","Klondike","Solitaire","Solitário","Paciência"],"tombola":["Tambola","Housie"],"checkers":["Draughts"],"killer":["Sumdoku","Addoku","Sudoku Killer","Summen-Sudoku"],"liarsdice":["Pirate’s Dice","Dudo"],"yut":["Yutnori","Yunnori","윷놀이"],"pachisi":["Pacheesi","Pachhisi","पचीसी","Chaupar","pachisi game","pachisi board game","chopat","chausar","twenty-five","cowrie game"],"ur":["Twenty Squares","Game of Ur","لعبة اور الملكية","لعبة أور","لعبة العشرين مربعاً"],"senet":["Egyptian Senet","Senat","ancient Egyptian board game","لعبة السنت","سينيت","لعبة سينيت"],"morabaraba":["Umlabalaba","Mmela"],"farkle":["Ten Thousand","Zilch","Hot Dice","Greed","Zehntausend"],"shutbox":["Canoga","Batten Down the Hatches","Klappenspiel","Klappbox","Klappbrett"],"bunco":["Bunko"],"tictactoe":["Noughts and crosses","Xs and Os","Gato","Tatetí","Triqui","Michi","La vieja","Drei gewinnt","XXO","Tic-tac-toe","OXO","Jogo do galo","Jogo da velha","Križić-kružić","Iks-oks","圈圈叉叉","井字过三关","井字過三關","井字棋","Juego del gato"],"wordsearch":["Wordsearch","Find a Word","Word Find","Pupiletras","Mots cachés","Sopa de letras","Caça-palavras","Find a word","Word find"],"dots":["Squares","Boxes","Juego de los cuadraditos","Juego de los cuadritos","Los puntitos","Dots and Boxes","बिंदु जोड़ो","डॉट्स और बॉक्स"],"ohhell":["Nomination Whist"],"pcmime":["Dumb Charades"],"continental":["continental cartas","continental juego de cartas"],"freecell":["Carta Blanca","FreeCell","Carta blanca"],"namegame":["Alto el lápiz","Basta","Stop","Tutti frutti","Bachillerato","Adedanha","Jogo do Stop","Adedonha"],"pairs":["Memorama","Memotest","Memorice"],"seabattle":["Hundir la flota","Los barquitos","Touché-coulé"],"ludo":["Ludo","Eile mit Weile","Mens erger je niet","Ne ljuti se, čoveče","Čoveče, ne ljuti se","Čovječe, ne ljuti se","Nu te supăra, frate","Не се сърди, човече","Člověče, nezlob se","Človek, ne jezi se","Non t’arrabbiare","Človeče, nehnevaj sa","Γκρινιάρης","लुडो","Ludo game","Ludo online","लूडो गेम"],"rps":["Cachipún","Yan ken po","Schnick, Schnack, Schnuck","Roche, papier, ciseaux","Chifoumi","Blad, steen, schaar","Jokenpô","Цу-е-фа"],"coin":["Cara o sello","Cara o ceca","Águila o sol"],"schwimmen":["Knack","Schnauz","31","Einunddreißig"],"maexchen":["Meiern","Mäxle","Lügenmax","Lügenmäxchen","Schummelmax"],"maumau":["Tschau Sepp","Neunerln","Tschau Sepp (Mau-Mau)"],"romme":["Jolly","Jolly (Rommé)"],"snakes":["Leiterlispiel","Sobe e desce","Escadas e serpentes","Snakes and Ladders","साँप सीढ़ी","Saap Seedi","Saanp Sidhi"],"huit":["Huit américain"],"hangman":["Bonhomme pendu"],"jackaroo":["Tock"],"gin":["Gin rummy","ginrummy","gin-rummy","gin rommé"],"jaguar":["jogo da onça","jogo da onca","adugo"],"maubr":["Mau-Mau"],"mill":["Moinho","Firo","Trilha","Mlin","Mica","Mice","Moară"],"snake":["Jogo da cobra","Jogo da cobrinha"],"pctruthdare":["Verdade ou consequência","Verdade ou desafio"],"ruletters":["балда","игра балда","игра в слова","слова на поле","слова 5х5"],"backgammon":["Шеш-беш","Tavla","Narde"],"balkanremi":["Remi 51","Remi online","Rummy","Реми","Реми 51","Реми онлајн"],"tressette":["treseta","trešete","treseta online"],"tablic":["Tablanet"],"bela":["Belot"],"tabinet":["tabinet online","tablanet","tablă","cărți pe masă"],"gomoku":["Fem i rad"],"chess":["西洋棋","國際象棋"],"bigtwo":["鋤大D","鋤大弟"],"pinnacola":["pinacola","pinnacola a coppie","pinnacola in due"],"marianna":["briscola con gli accusi","briscola con le marianne"],"cinquecento":["500","briscola a 500","briscola con accuso"],"briscolacall":["briscola a chiamata","briscola in cinque","briscola a 5","briscola pazza","briscolone","subito al due"],"cirulla":["Ciapachinze","cirolla","cirulla genovese","cirulla ligure"],"sudoku":["Sudoku","सुडोकु","सूडोकू"],"twisters":["Tongue twisters in Hindi","Hindi tongue twisters","जीभ घुमाने वाले वाक्य","कच्चा पापड़ पक्का पापड़","Kaccha papad pakka papad","Travallengües"],"callbreak":["कॉल ब्रेक","Call Break"],"hokm":["Hokm","بازی حکم"],"escoba":["Escoba de 15"]}; 
const aliases = {
  lantern:'元宵燈謎|猜燈謎|字謎|猜字謎|燈謎',
  kasino:'kasino korttipeli|kasino-korttipeli|pelaa kasinoa|mökki|sista',
  riddles:'paheli|paheliyan|hindi paheliyan|mga bugtong|bugtong bugtong|bilmeceler|bilmece soruları|nazonazo',
  'book-hub-kids-cards':'old maid|satte pe satta',
  tombola:'tambola|housie|tambola tickets|housie tickets|tambola numbers|tambola number generator|number caller', snakes:'serpents et échelles',
  cube:'match the cube faces|cubo de seis cores|cubo a colori|cubo de colores',
  g2048:'double matching tiles|2048|۲۰۴۸|٢٠٤٨|২০৪৮',
  tangram:'tangram|七巧板|タングラム|칠교놀이|탱그램',
  hangman:'hangman|jogo da forca|adam asmaca|galgenmaennchen|ahorcado|impiccato|wisielec|pendu',
  billiards:'pool|8 ball|9 ball|blackball|billiards|carom|sinuca|bilhar|billard|biliardo|bilardo|billar|bilard|ビリヤード|당구',
  sugoroku:'すごろく|双六|絵双六|スゴロク|東海道五十三次|sugoroku',
  hyakunin:'百人一首|ひゃくにんいっしゅ|坊主めくり|散らし取り|かるた|hyakunin isshu',
  noutore:'脳トレ|今日の脳トレ|のうとれ|脳トレ無料|脳トレプリント|日替わりパズル',
  kanji:'和同開珎|漢字穴埋め|二字熟語|かんじパズル',
  'book-twenty-questions':'20 questions game',
  'book-shiritori':'shiritori', 'book-kkeunmaritgi':'kkeunmaritgi',
  online:'ألعاب', printables:'print|printable', hub:'card games', 'solo-list':'solitaire games',
  sudoku:'ナンバープレース|ナンプレ|数独|nanpure|sudoku oyna',
  samurai:'samurai sudoku|sudoku samurai|sudoku samouraï|gattai 5',
  pisti:'pişti nasıl oynanır|pişti oyna', okey:'okey oyna',
  chess:'satranç oyna|scacchi online|schach online|catur online',
  backgammon:'tavla oyna', tarot:'tarot en ligne',
  spider2:'spider solitaire 2 suits', spider4:'spider solitaire 4 suits',
  crosssums:'cross sum|crosssum|cross sums|number crossword|kreuzsummenrätsel|kreuzsummen rätsel|zahlenkreuzworträtsel',
  killer:'sudoku killer|killer su doku|sum sudoku|sumdoku|addoku|sudoku with sums|summen sudoku',
  bubbles:'bubble shooter|bubbles|bubble pop|jeux de bulles|sparabolle|spara bolle|burbujas|bolhas|balon patlatma|bublinky|kuplapeli',
  scramble:'anagram|anagrams|word scramble|unscramble|word jumble|anagrammi|anagramas|anagrammes|buchstabensalat|wortsalat|kelime karıştırma|анаграммы|アナグラム|文字並べ替え',
  pairs:'memory game|memory|memorama|matching pairs|concentration|pelmanism|jogo da memória|memotest|paare finden|gioco delle coppie|jeu des paires|jeu de mémoire|hafıza oyunu|eşleştirme|神経衰弱|めくりカード|짝맞추기|翻牌|мемори|найди пару|لعبة الذاكرة|משחק הזיכרון',
  connect:'mahjong connect|二角取り|사천성|麻将连连看|麻將連連看',
  crossword:'parole crociate|cruciverba|kreuzwortraetsel|printable crossword puzzles|crossword puzzles printable|crosswords|palavra cruzada|cruzadinha|kare bulmaca|krzyżówki|křížovky online|sanaristikko',
  namegame:'stadt land fluss|basta|alto el lapiz|adedonha|stop|petit bac|panstwa miasta|nomi cose citta|isim sehir hayvan|name place animal thing',
  pctruthdare:'truth or dare questions|truth and dare|obbligo o verità domande|wahrheit oder pflicht fragen|doen durven of de waarheid',
  pcnever:'never have i ever questions|ich hab noch nie fragen|yo nunca nunca|non ho mai domande|eu nunca',
  pcrather:'would you rather questions for kids|preferiresti domande|würdest du eher fragen|que prefieres',
  pcthis:'this or that questions|either or', pclikely:'who is most likely to questions',
  pctalk:'icebreaker questions|conversation starters|questions for couples|domande per conoscersi',
  coin:'coin flip|coin toss|heads or tails|testa o croce|cara o cruz|cara ou coroa|pile ou face|kopf oder zahl|münzwurf|orzeł czy reszka|yazı tura|kop of munt|kruis of munt|krona eller klave|орёл или решка|コイントス|동전 던지기|抛硬币|擲硬幣',
  dice:'dadu online|dice roller|d6|d20|dadi|dados|würfeln|rzut kostką|zar|tärning|terning|кубик|кости|サイコロ|주사위|骰子',
  animalpick:'random animal generator|animals to draw|random animals|animal picker',
  drawpick:'random things to draw|random object generator|drawing ideas|what to draw|random objects',
  wordpick:'random word generator|words to draw|drawing ideas generator|words to act out|guess the word',
  letterpick:'random letter generator|letter picker|letter wheel|random letter|word game categories|roleta de letras|sortear letra|temas para stop|buchstaben generator|buchstabengenerator|zufallsbuchstabe|kategorien|ruleta de letras|letra al azar|generatore di lettere|estrai lettera|lettre au hasard|lettre aléatoire|rastgele harf|harf seçici|losowanie liter|losuj literę',
  wheel:'spin the wheel|wheel of names|random name picker|wheel spinner|name wheel|yes or no wheel|glücksrad selbst erstellen|ruota dei nomi|ruleta de nombres|roue de la fortune|roleta da sorte|koło fortuny|çarkıfelek|рулетка|колесо фортуны|ルーレット|돌림판|룰렛|转盘|轉盤',
  lots:'random name picker|random team generator|name draw|draw straws|names out of a hat|random number generator|zufallsgenerator|losen|sorteggio|estrazione|sorteo|generador de equipos|tirage au sort|sorteio|losowanie|kura|ladder lottery|amidakuji|случайное число|жребий|あみだくじ|くじ引き|チーム分け|사다리타기|제비뽑기|팀 나누기|抽签|抽籤|分组',
  rps:'rock paper scissors|ro sham bo|roshambo|schnick schnack schnuck|ching chang chong|knobeln|morra cinese|carta forbice sasso|pedra papel tesoura|joquempo|jokenpo|piedra papel tijera|cachipun|pierre papier ciseaux|chifoumi|shifumi|steen papier schaar|papier kamień nożyce|sten sax påse|sten saks papir|kivi paperi sakset|цу е фа|камень ножницы бумага|janken|じゃんけん|グーチョキパー|가위바위보|剪刀石头布|剪刀石頭布|猜拳',
  bingo:'bingo caller|bingo card generator|printable bingo cards|bingo number generator|bingo spielen|bingozahlen|estrattore numeri bingo|cartones de bingo|bingo casero|cartelas de bingo|sorteador de bingo|loto cartons|tirage loto|bingokaart maken|karty do bingo|бинго карточки|лото|ビンゴカード 作成|ビンゴマシーン|빙고|宾果|賓果',
  hunt:'treasure hunt|scavenger hunt clues|scavenger hunt riddles|treasure hunt clues for kids|birthday party games|caccia al tesoro|indovinelli caccia al tesoro|caccia al tesoro indizi|compleanno|chasse au trésor|énigme chasse au trésor|jeu de piste|anniversaire|caça ao tesouro|pistas para caça ao tesouro|gincana|aniversário|gymkana|gincana|yincana|búsqueda del tesoro|cumpleaños|speurtocht kinderfeestje|speurtocht maken|schattenjacht|verjaardag|skattejagt|fødselsdag|poszukiwanie skarbów|podchody|urodziny|skattjakt|skattjakt ledtrådar|barnkalas|födelsedag|rebusløp|skattejakt|bursdag',
  huntlist:'scavenger hunt|scavenger hunt ideas|caccia al tesoro fotografica|chasse aux objets|chasse aux photos|lista de caça ao tesouro|caça às fotos|gymkana fotográfica|gymkana de objetos|zoeklijst|fotospeurtocht|skattejagt liste|fotojagt|podchody zadania|zadania na podchody|skattjakt lista|letarlista|fotojakt|let og finn|skattejakt liste',
  pcmime:'charades generator|charades ideas|ジェスチャーゲーム お題|gioco dei mimi|pantomime begriffe',
  reaction:'reaction time test|reflex test|reflex game|reaction speed|traffic light|reaktionszeit|reaktionsspiel|reflextest|ampeltest|test de reflejos|tiempo de reacción|juego de reflejos|teste de reação|tempo de reação|temps de réaction|test de réflexes|tempo di reazione|test di reazione|czas reakcji|refleks|время реакции|тест на рефлексы|скорость реакции|час реакції|швидкість реакції|tepki süresi|反応速度|反射神経ゲーム|10秒チャレンジ|반응속도|순발력',
  spacebar:'spacebar counter|space bar counter|space bar clicker|spacebar test|tap counter|tap speed test',
  clicks:'click speed test|clicks per second|cps|click test|click counter|jitter click|klicktest|klicks pro sekunde|clics por segundo|test de clics|cliques por segundo|teste de clique|clics par seconde|test de clic|clic al secondo|kliknięcia na sekundę|test klikania|клики в секунду|скорость кликов|кпс|кліки за секунду|saniyede tıklama|tıklama testi|連打|連打速度|クリック測定|클릭 속도|초당 클릭|연타',
  numbers:'schulte|schulte table|schulte grid|find the numbers|concentration game|speed reading|schulte tafel|konzentrationsspiel|tabla schulte|juego de concentración|tabela schulte|jogo de concentração|tableau de schulte|jeu de concentration|gioco di concentrazione|tablica schulte|gra na koncentrację|скорочтение|концентрация внимания|швидкочитання|концентрація уваги|hızlı okuma|dikkat oyunu|1から25|数字を順番に|숫자 찾기|집중력 게임',
  reasoning:'logical reasoning questions with answers|number series|blood relations|रीजनिंग प्रश्न उत्तर सहित|रीजनिंग के सवाल|तार्किक क्षमता|sözel mantık soruları|sayısal mantık soruları',
  mystery:'lateral thinking puzzles|situation puzzles|yes or no riddles|mystery riddles|ウミガメのスープ 問題|水平思考クイズ|だんご|海龜湯題目|情境猜謎|Laterale Rätsel|Rätselgeschichten|Ja Nein Geschichten|historias misteriosas para resolver|acertijos de pensamiento lateral|enigmas para resolver|pensamento lateral|énigmes policières|énigmes à résoudre|jeu d’énigmes oui ou non|zagadki detektywistyczne|zagadki kryminalne|enigmi da risolvere|misteri da risolvere|storie da risolvere|indovinelli gialli|загадки-детективи|загадки-данетки|детективные загадки|바다거북 수프|추리퀴즈|추리 게임',
  twisters:'tongue twisters for kids|hard tongue twisters|tonguetwisters|peter piper|早口言葉 難しい|はやくちことば|trabalenguas para niños|trabalenguas cortos|tekerleme|şaşırtmaca|scioglilingua difficili|zungenbrecher für kinder|trava lingua|tungevridere|tongtwisters|발음 연습 문장|kielenmurteet|hokemat|tungebrekkere|绕口令',
  klondike:'classic solitaire|solitaire|solitario|patience|réussite|réussites|pasjans|косынка', mines:'minesweeper|buscaminas|campo minato|démineur',
  jigsaw:'jigsaw puzzles|puzzle|yapboz', lines:'color lines|kulki',
  wordsearch:'word search|wordsearch|suchsel|caça palavras|crucipuzzle|kelime avı|поиск слов|пошук слів|ワードサーチ',
  matches:'matches|match puzzle|streichhölzer|cerillos|fósforos|palillos|allumette|fiammifero|zapałki|kibrit',
  snake:'snake game|serpiente|viborita|cobrinha|serpent|schlange|wąż|yılan|змейка|змійка|貪吃蛇|뱀 게임|지렁이|ヘビゲーム|دودة|נחש|साँप',
  parques:'parqués|parques juego|juego de parqués|parqués colombiano',
  pachisi:'pachisi game|pacheesi|chaupar|chausar|cowrie game|पच्चीसी|चौपड़|चौसर',
  senet:'senat|egyptian senet|ancient egyptian board game|لعبة السنت|السنت|سينيت|سنت',
  ur:'game of ur|royal game of ur|twenty squares|لعبة أور|لعبة اور الملكية|لعبة العشرين مربعاً',
  ludo:'parchís|parcheesi|petits chevaux|chińczyk|kızma birader',
  jackaroo:'jackaroo|jakaro|jackaro|جاكارو|jakaroo|tock|toc|kugelrennen|جكارو|جاكرو', go:'go game|baduk|weiqi|igo|囲碁|바둑|围棋|圍棋', gomoku:'tic tac toe|five in a row|caro', reversi:'othello', checkers:'draughts|damas|dames|saskes|даме|шашки|damspel|ドラフツ|דמקה|체커스',
  shogi:'japanese chess|将棋|しょうぎ|詰将棋|쇼기|日本將棋', xiangqi:'chinese chess', star:'chinese checkers', mill:'nine mens morris', mahjong:'mahjong kostenlos|mahjong gratuit|mah jongg|mahjong solitaire|shanghai|shanghai solitaire|mah jong',
  schwimmen:'knack|schnauz|einunddreißig|31 kartenspiel|hosn obi', thirtyone:'31|thirty one|scat|ride the bus',
  cardgolf:'six card golf|four card golf|nine card golf|8 card golf',
  garbage:'trash|trash card game|garbage card game',
  handfoot:'hand and foot|hand foot|hand & foot',
  sevens:'fan tan|parliament|7並べ|しちならべ',
  nertz:'nerts|nertz solitaire|pounce|racing demon|speed solitaire',
  ratmatch:'ers|egyptian ratscrew|egyptian rat slap|slap|beggar my neighbour',
  snapcards:'snap|animal snap|picture snap',
  bluffcards:'bs|bs card game|cheat|i doubt it|doubt|bluff|ダウト|だうと',
  oldmaid:'old bachelor|schwarzer peter|black peter|mistigri|pouilleux|vieux garçon|papaz kaçtı|papaz kimde|popa prostul|babanuki|jijinuki|ババ抜き|ばばぬき|ジジ抜き|お婆抜き|queen left over', freecell:'carta blanca', matgo:'화투|고스톱|맞고|hwatu|go stop|matgo', koikoi:'hanafuda', jamb:'yamb|jamb online|kockice|kocke', yatzy:'w kości|kosci|dadi|generala|dice game|würfelspiel', farkle:'farkel|10000|10,000|dix mille|zonk|six dice|würfelspiel', shutbox:'close the box|canoga|batten down|pub game|dice game|würfelspiel', liarsdice:'liar dice|liars dice|pirates dice|dudo|bluff dice|dice cups|dice bluffing', dicegames:'würfelspiele|wuerfelspiele|knobelspiele|hohe hausnummer|böse eins|jule|kreuze löschen|gute zehn|dice game|dice games|pig|going to boston|ship captain crew|round the clock|chicago', maexchen:'maxchen|maexle|meier|meiern|luegenmax|schummelmax|lügenwürfeln|einundzwanzig|würfelspiel', bunco:'bunko|bonko|dice party|score sheets', basic:'rummy', gin:'gin rummy',
  tictactoe:'tic tac toe|noughts and crosses|xs and os|xo|ox|gato|filetto|jogo do galo', seabattle:'sea battle|battleships|морской бой|barquitos|touché coulé|schiffchen|vaporase', dots:'dots and boxes|quadratini|petits carrés|szewc',
  'riichi-hands':'麻雀役一覧|マージャン役|役満|リーチ麻雀の役|riichi yaku|mahjong yaku list',
  'riichi-score':'麻雀点数計算|麻雀点数表|マージャン点数|符計算|riichi mahjong scoring|mahjong points chart',
  riichi:'麻雀無料ゲーム|4人麻雀|リーチ麻雀|マージャン|japanese mahjong|mah jongg'
};
const fold = s => s.toLowerCase().normalize('NFKD').replace(/[\p{Diacritic}\u0653-\u0655]/gu,'')
  .replace(/đ/g,'d').replace(/ł/g,'l').replace(/ı/g,'i').replace(/ß/g,'ss').replace(/[^\p{L}\p{N}\p{M}]/gu,'');
 
const wordsOf = name => name.split(/[^\p{L}\p{N}\p{M}]+/u).map((_,i,all) => fold(all.slice(i).join(''))).filter(Boolean);
const keysOf = ({id,name,url}) => [name,id,url.split('/').at(-2),...(regionalNames[id] || []),
  ...(url==='/ar/crosswords/' ? 'كلمات متقاطعة|الكلمات المتقاطعة|كلمات متقاطعه|شبكة اليوم'.split('|') : []),
  ...(url==='/he/crosswords/' ? 'תשבץ|תשבצים|תשבץ יומי|תשבצים בעברית|תשבצים להדפסה'.split('|') : []),...(aliases[id] || '').split('|')].flatMap(wordsOf);
 
const fits = (keys,q) => keys.some(q.length<4 && /^[\p{Script=Latin}\p{Script=Cyrillic}\p{Script=Greek}]/u.test(q) ? s=>s.startsWith(q) : s=>s.includes(q));
 
const slips = (keys,q) => {
  let best = 99;
  for (const s of keys) {
    if (s[0]!==q[0]) continue;
    let row = Array.from({length:Math.min(s.length,q.length+2)+1},(_,i) => i);
    for (let i=1; i<=q.length; i++) {
      const next = [i];
      for (let j=1; j<row.length; j++) next[j] = Math.min(row[j]+1,next[j-1]+1,row[j-1]+(q[i-1]!==s[j-1]));
      row = next;
    }
    best = Math.min(best,...row);
  }
  return best;
};
 
const nearest = (rows,q) => {
  if (q.length<4) return [];
  const all = rows.map(row => [slips(row.keys,q),row]), best = Math.min(q.length<6 ? 1 : 2,...all.map(([n]) => n));
  return all.filter(([n]) => n===best).slice(0,3).map(([,row]) => row);
};
const page = document.getElementById('seek');
const status = page.nextElementSibling, groups = document.querySelectorAll('.group');
const rows = [...document.querySelectorAll('.group li')].map(li => {
  const a = li.firstChild;
  return {li, a, keys:keysOf({id:a.dataset.id, name:a.querySelector('b').textContent, url:a.pathname})};
});
const find = () => {
  const q = fold(page.value);
  for (const {li,keys} of rows) li.hidden = !fits(keys,q);
   
  const none = !rows.some(({li}) => !li.hidden), near = none ? nearest(rows,q) : [];
  if (none) for (const row of near.length ? near : rows) row.li.hidden = false;
  for (const section of groups) section.hidden = !section.querySelector('li:not([hidden])');
  const first = none ? near[0]?.a : rows.find(({li}) => !li.hidden)?.a;
  status.textContent = none ? status.dataset.none : '';
  return first;
};
page.oninput = find;
page.form.onsubmit = e => { e.preventDefault(); if (page.value) find()?.click(); };
