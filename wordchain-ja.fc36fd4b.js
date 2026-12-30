const WordChain = (() => {
  const small = 'ぁぃぅぇぉっゃゅょゎゕゖ';
  const large = 'あいうえおつやゆよわかけ';
  const vowels = ['あかがさざただなはばぱまやらわ','いきぎしじちぢにひびぴみりゐ',
    'うくぐすずつづぬふぶぷむゆるゔ','えけげせぜてでねへべぺめれゑ','おこごそぞとどのほぼぽもよろを'];
  const starts = {ja:['ねこ','りんご','しりとり','すいか','たまご','うさぎ','くるま','さくら'],
    ko:['기차','사과','학교','바다','다리','자동차','고기','나무']};

  function reading(lang, text) {
    const word = text.trim().normalize('NFC');
    return lang === 'ja' ? word.normalize('NFKC').replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96)) : word;
  }

  function ending(lang, key, alternate) {
    if (lang === 'ko') return key.at(-1);
    const long = key.endsWith('ー');
    const kana = key.at(long ? -2 : -1);
    const unit = large[small.indexOf(kana)] || kana;
    return long && alternate ? vowels.find(row=>row.includes(unit))[0] : unit;
  }

  function game(lang, list, alternate=false) {
    const words = new Map(), index = new Map(), common = new Set();
    let everyday = true;
    function add(initial, key) {
      if (!index.has(initial)) index.set(initial, []);
      index.get(initial).push(key);
    }
     
    for (const line of list.trim().split('\n')) {
       
      if (!line.trim()) { everyday = false; continue; }
      const [word, from] = line.trim().split('|');
      const key = reading(lang,word);
      if (from && (lang!=='ko' || !/^[가-힣]$/.test(from) || from===key[0])) throw Error(line);
      if (words.has(key) || !(lang === 'ja' ? /^[ぁ-ゖ][ぁ-ゖー]*$/ : /^[가-힣]{2,}$/).test(key)) throw Error(line);
      words.set(key,word);
      if (everyday) common.add(key);
      add(key[0],key);
      if (lang === 'ko' && alternate && from) add(from,key);
    }
    const last = key=>ending(lang,key,alternate);
    const replies = (chain, key=chain.at(-1)) => (index.get(last(key)) || []).filter(w=>w!==key && !chain.includes(w));
    function initials(chain) {
      const start = last(chain.at(-1));
      return [...new Set(replies(chain).map(w=>w[0]))].sort((a,b)=>Number(b===start)-Number(a===start));
    }

    function check(chain, text) {
      const key = reading(lang,text);
      if (lang==='ko' && !/^[가-힣]{2,}$/.test(key)) return {error:'syllables'};
      if (!words.has(key)) return {error:'unknown'};
      if (chain.includes(key)) return {error:'repeat'};
      if (!replies(chain).includes(key)) {
        const change = lang==='ko' && alternate && initials(chain).includes(key[0]);
        return {error:change ? 'ineligible' : 'wrong'};
      }
      return {key};
    }

    function result(chain) {
      if (last(chain.at(-1))==='ん') return 'nasal';
      if (!replies(chain).length) return 'empty';
    }

    function choose(chain, level, random=Math.random) {
      const options = replies(chain);
      const safe = options.filter(key=>last(key)!=='ん');
      if (!safe.length) return options[0];
       
      const counts = safe.map(key=>replies(chain,key).length);
      const min = Math.min(...counts);
      const pool = safe.filter((_,i)=>level===2 ? counts[i]===min : counts[i] >= (level===0 ? 3 : 1));
      const familiar = level===0 ? pool.filter(w=>common.has(w)) : [];
      const choices = familiar.length ? familiar : pool.length ? pool : safe;
      return choices[Math.floor(random()*choices.length)];
    }
    return {words, last, replies, initials, check, result, choose};
  }
  return {game, reading, ending, starts};
})();
if (typeof module!=='undefined') module.exports=WordChain;

WordChain.list = "いぬ\nねこ\nウサギ\nゾウ\nキリン\nさる\nくま\nうし\nうま\nぶた\nひつじ\nパンダ\nライオン\nとら\nキツネ\nタヌキ\nネズミ\nスズメ\nカラス\nハト\nニワトリ\nひよこ\nペンギン\nアヒル\nフクロウ\nイカ\nタコ\nカニ\nエビ\nクジラ\nイルカ\nサメ\nマグロ\nきんぎょ\nクラゲ\nアリ\nセミ\nチョウチョ\nトンボ\nカエル\nカメ\nヘビ\nカブトムシ\nテントウムシ\nハチ\nリンゴ\nミカン\nバナナ\nイチゴ\nブドウ\nもも\nスイカ\nメロン\nサクランボ\nレモン\nニンジン\nトマト\nキュウリ\nナス\nだいこん\nキャベツ\nたまねぎ\nじゃがいも\nさつまいも\nカボチャ\nトウモロコシ\nピーマン\nおにぎり\nすし\nカレー\nラーメン\nうどん\nそば\nみそしる\nハンバーグ\nオムライス\nからあげ\nたまごやき\nパン\nチーズ\nピザ\nたこやき\nごはん\nおもち\nケーキ\nアイス\nチョコレート\nクッキー\nプリン\nドーナツ\nだんご\nぎゅうにゅう\nジュース\nおちゃ\nゼリー\nせんべい\nポップコーン\nガム\nいす\nドア\nまど\nベッド\nテレビ\nとけい\nおふろ\nトイレ\nふとん\nまくら\nかぎ\nかがみ\nタオル\nはぶらし\nせっけん\nテーブル\nでんわ\nかさ\nでんき\nおはし\nスプーン\nフォーク\nコップ\nおさら\nなべ\nフライパン\nれいぞうこ\nストロー\nすいとう\nべんとうばこ\nケチャップ\nくつ\nぼうし\nくつした\nてぶくろ\nズボン\nスカート\nシャツ\nセーター\nマフラー\nパジャマ\nながぐつ\nみずぎ\nボタン\nうわばき\nはな\nみみ\nくち\nあし\nかお\nうで\nあたま\nおなか\nゆび\nくび\nせなか\nおへそ\nつめ\nひざ\nそら\nたいよう\nくも\nあめ\nつき\nほし\nにじ\nゆき\nかぜ\nかみなり\nロケット\nちきゅう\nゆうやけ\nうちゅう\nやま\nかわ\nうみ\nいけ\nもり\nしま\nいし\nすな\nつち\nどろ\nはたけ\nたんぼ\nなみ\nみずたまり\nさくら\nひまわり\nたんぽぽ\nチューリップ\nあさがお\nはっぱ\nくさ\nたね\nどんぐり\nバラ\nえだ\nもみじ\nみち\nこうえん\nしんごう\nびょういん\nほんや\nぱんや\nはなや\nスーパー\nコンビニ\nどうぶつえん\nポスト\nベンチ\nはし\nビル\nくるま\nでんしゃ\nバス\nじてんしゃ\nひこうき\nふね\nパトカー\nしょうぼうしゃ\nきゅうきゅうしゃ\nトラック\nしんかんせん\nえき\nさんりんしゃ\nそり\nがっこう\nえんぴつ\nけしごむ\nノート\nランドセル\nつくえ\nはさみ\nクレヨン\nえのぐ\nふでばこ\nきゅうしょく\nしゅくだい\nサッカー\nやきゅう\nすもう\nすいえい\nなわとび\nてつぼう\nとびばこ\nつなひき\nボール\nバット\nかけっこ\nスキー\nゴール\nピアノ\nたいこ\nふえ\nすず\nうた\nギター\nえいが\nおどり\nカスタネット\nタンバリン\nもっきん\nラッパ\nかなづち\nくぎ\nのこぎり\nはしご\nシャベル\nじょうろ\nバケツ\nロープ\nいた\nてつ\nはりがね\nむしめがね\nでんち\nあさ\nひる\nよる\nはる\nなつ\nあき\nふゆ\nきょう\nあした\nきのう\nどようび\nにちようび\nじかん\nまっちゃ\nしゃしん\nばしゃ\nきしゃ\nかいしゃ\nコアラ\nゴリラ\nコーヒー\nおんがく\n\nしか\nヤギ\nリス\nカンガルー\nシマウマ\nサイ\nラクダ\nオオカミ\nモグラ\nハムスター\nシロクマ\nイノシシ\nチーター\nコウモリ\nチンパンジー\nカワウソ\nモルモット\nツバメ\nはくちょう\nインコ\nクジャク\nフラミンゴ\nダチョウ\nカモメ\nワシ\nタカ\nウグイス\nカモ\nキツツキ\nタイ\nサケ\nサンマ\nコイ\nウナギ\nヒトデ\nアザラシ\nラッコ\nメダカ\nフグ\nアサリ\nヤドカリ\nザリガニ\nマンボウ\nアジ\nイワシ\nサバ\nバッタ\nカタツムリ\nダンゴムシ\nホタル\nクワガタ\nミツバチ\nカマキリ\nワニ\nトカゲ\nケムシ\nかき\nなし\nくり\nキウイ\nパイナップル\nマンゴー\nオレンジ\nピーナッツ\nブルーベリー\nグレープフルーツ\nレタス\nホウレンソウ\nはくさい\nネギ\nゴボウ\nレンコン\nしいたけ\nたけのこ\nブロッコリー\nもやし\nニンニク\nえだまめ\nオクラ\nわさび\nしょうが\nごま\nだいず\nやきそば\nてんぷら\nとんかつ\nぎょうざ\nおでん\nさしみ\nなっとう\nとうふ\nコロッケ\nすきやき\nサンドイッチ\nスパゲッティ\nぎゅうどん\nちゃーはん\nソーセージ\nやきとり\nおかゆ\nシチュー\nうめぼし\nグラタン\nめだまやき\nのりまき\nステーキ\nかきごおり\nわたあめ\nホットケーキ\nどらやき\nたいやき\nだいふく\nカステラ\nシュークリーム\nココア\nこうちゃ\nキャラメル\nパフェ\nむぎちゃ\nクレープ\nグミ\nさくらもち\nこたつ\nたたみ\nげんかん\nかいだん\nソファ\nカーテン\nそうじき\nせんたくき\nエアコン\nせんぷうき\nドライヤー\nもうふ\nだいどころ\nほんだな\nごみばこ\nほうき\nやね\nシャンプー\nティッシュ\nぞうきん\nかべ\nナイフ\nちゃわん\nおわん\nほうちょう\nまないた\nやかん\nすいはんき\nしゃもじ\nおたま\nオーブン\nトースター\nスポンジ\nミキサー\nマグカップ\nしお\nさとう\nしょうゆ\nでんしれんじ\nみそ\nマヨネーズ\nサンダル\nスニーカー\nワンピース\nコート\nきもの\nゆかた\nげた\nネクタイ\nベルト\nゆびわ\nネックレス\nポケット\nハンカチ\nうわぎ\nめがね\nうでどけい\nせいふく\nリボン\nエプロン\nかた\nひじ\nこし\nかみのけ\nまゆげ\nまつげ\nほっぺ\nおでこ\nあご\nくちびる\nのど\nかかと\nてのひら\nほね\nしんぞう\nおやゆび\nこゆび\nおおあめ\nたいふう\nゆうだち\nみかづき\nまんげつ\nながれぼし\nにゅうどうぐも\nひこうきぐも\nつらら\nふぶき\nつゆ\nてんきよほう\nみずうみ\nたき\nたに\nおか\nいわ\nはやし\nすなはま\nさばく\nかざん\nおんせん\nどうくつ\nがけ\nジャングル\nかせき\nさんちょう\nそうげん\nまつぼっくり\nたけ\nつくし\nつぼみ\nはなびら\nねっこ\nクローバー\nあじさい\nサボテン\nコスモス\nなのはな\nきく\nイチョウ\nスミレ\nゆり\nカーネーション\nススキ\nねこじゃらし\nとしょかん\nすいぞくかん\nゆうえんち\nこうばん\nゆうびんきょく\nしょうぼうしょ\nぎんこう\nえいがかん\nデパート\nレストラン\nおてら\nじんじゃ\nふんすい\nエスカレーター\nおうだんほどう\nくすりや\nやおや\nこうじょう\nタクシー\nバイク\nちかてつ\nヘリコプター\nききゅう\nボート\nヨット\nくうこう\nみなと\nふみきり\nトンネル\nきっぷ\nちず\nおみやげ\nリュック\nスーツケース\nヘルメット\nきょうしつ\nこくばん\nきょうかしょ\nじょうぎ\nテスト\nさんすう\nこくご\nりか\nたいいくかん\nしたじき\nじしょ\nパソコン\nボールペン\nじかんわり\nじゅうどう\nけんどう\nからて\nたっきゅう\nテニス\nバレー\nバスケット\nドッジボール\nマラソン\nリレー\nたいそう\nスケート\nゴルフ\nラケット\nグローブ\nまわし\nせんしゅ\nボウリング\nかぶき\nらくご\nまんざい\nにんぎょうげき\nかみしばい\nリコーダー\nハーモニカ\nバイオリン\nオルガン\nドラム\nがくふ\nぶたい\nバレエ\nマイク\nトライアングル\nねじ\nドライバー\nペンキ\nはけ\nくわ\nかま\nおの\nくまで\nじしゃく\nものさし\nまきじゃく\nホース\nれんが\nねんど\nきゃたつ\nゆうがた\nしょうご\nまよなか\nげつようび\nすいようび\nたんじょうび\nなつやすみ\nしゅうまつ\nらいねん\nみらい\nいちねん\nきせつ\nごぜん\nカレンダー\nぬいぐるみ\nぬの\nぬりえ\nぬま\nぬか\nぬのじ\nるす\nるすばん\nるり\nルビー\nルール\nルーペ\nルーレット\nルーム\nルート\nルッコラ\nルアー\nルー\nぱんつ\nパイ\nパイプ\nパセリ\nパズル\nパスタ\nパラソル\nパーティー\nパトロール\nパイロット\nパプリカ\nパンケーキ\nらっきょう\nラジオ\nランプ\nライム\nライト\nライバル\nラベル\nライチ\nらくがき\nこめ\nこま\nこむぎ\nこども\nこおり\nこな\nこぶた\nこけし\nこたえ\nこころ\nことば\nことり\nこえ\nこいぬ\nこねこ\nこや\nコンセント\nコーン\nコーラ\nこしょう\nこうさてん\nこづつみ\nごみ\nごむ\nごちそう\nゴーグル\nゴーヤ\nごうう\nごかい\nしりとり\nりゆう\nりょうり\nりょこう\nりゅう\nりく\nりかい\nりかしつ\nリモコン\nリング\nリズム\nりんどう\nりきし\nすいどう\nすなば\nすべりだい\nスマホ\nスープ\nスイッチ\nストーブ\nスリッパ\nスポーツ\nずこう\nずかん\nずつう\nズッキーニ\nぞうり\nぞうに\nぞうき\nびわ\nビール\nビデオ\nビスケット\nびん\nびじゅつかん\nおもちゃ\nやさい\nやきいも\nやきにく\nやど\nやじるし\nやくそく\nようふく\nようちえん\nよこ\nよつば\nようかん\nよみもの\nゆめ\nゆきだるま\nゆうびん\nゆのみ\nゆか\nゆうひ\nゆず\nひと\nひるね\nひも\nひな\nひかり\nひらがな\nひらめ\nひろば\nひげ\nひみつ\nいと\nいえ\nいろ\nいのち\nいなりずし\nいも\nいなずま\nいちば\nいんさつ\nねこぜ\nねぶくろ\nねだん\nねいろ\nねつ\nねむけ\nねこじた\nねんがじょう\nぎん\nぎゅうにく\nぎんが\nぎしき\nきのこ\nきって\nきんにく\nきり\nきんこ\nきもち\nきなこ\nきょうだい\nうめ\nうえき\nうでわ\nうわさ\nうちわ\nうきわ\nうら\nうんどう\nうつわ\nくすり\nくうき\nくるみ\nくちぶえ\nくびわ\nクイズ\nクリーム\nくじ\nぶり\nぶんぼうぐ\nブランコ\nブラシ\nブーツ\nプール\nプラスチック\nプレゼント\nプラモデル\nプロペラ\nピクニック\nピンポン\nペン\nペット\nページ\nペットボトル\nぽんず\nポテト\nポスター\nポンプ\nポテトチップス\nべんとう\nベル\nべんきょう\nべに\nぼう\nぼくじょう\nぼうえんきょう\nわた\nわら\nわかめ\nわかば\nわごむ\nわがし\nじしん\nじてん\nじどうしゃ\nじどうはんばいき\nじゅうたん\nじむしょ\nジャム\nだるま\nだいがく\nだんぼーる\nダイヤ\nダンス\nダイヤモンド\nどく\nどうろ\nどうぶつ\nドレス\nめだま\nめざましどけい\nめん\nめだる\nむし\nむぎ\nむら\nむらさき\nむね\nむすめ\nむすこ\nむかで\nむしば\nちから\nちょう\nちくわ\nちり\nちゃいろ\nチョコ\nチャイム\nふで\nふうせん\nふろ\nふく\nふくろ\nふうとう\nふじ\nへや\nへそ\nへい\nへんじ\nほん\nほっぺた\nほうせき\nほのお\nほこり\nホテル\nホーム\nろうそく\nろば\nろうか\nろじ\nろくおん\nロボット\nロッカー\nロールケーキ\nでぐち\nでんとう\nデザート\nでんせん\nぐんて\nぐあい\nグラス\nグラウンド\nグリーンピース\nぐんかん\nれきし\nれんしゅう\nレール\nレジ\nレシピ\nレインコート\nえほん\nえがお\nえんそく\nえんぴつけずり\nエレベーター\nエンジン\nあんこ\nあさごはん\nあお\nあか\nあかちゃん\nあくび\nあさひ\nあおぞら\nあぶら\nあずき\nあんぱん\nあんず\nおに\nおかし\nおかね\nおと\nおとうと\nおんなのこ\nおとこのこ\nおみせ\nおまつり\nなまえ\nなみだ\nなわ\nなかま\nぬのぶくろ\nのり\nのりもの\nのはら\nのうか\nのみもの\nのうじょう\nのぞみ\nにく\nにわ\nにんぎょう\nにおい\nにもつ\nにっき\nニュース\nとり\nともだち\nとびら\nとうだい\nトースト\nとち\nたまご\nたんす\nたから\nたべもの\nたま\nつる\nつり\nつみき\nつの\nつばさ\nつな\nばしょ\nばんごう\nバター\nさかな\nさか\nさいふ\nさんぽ\nさんかく\nさら\nさき\nサラダ\nさつき\nすみ\nかい\nかみ\nかばん\nからだ\nかんづめ\nかいもの\nかるた\nかんじ\nカメラ\nカード\nけいと\nけむり\nけいさつ\nけしき\nけが\nけいさん\nけんだま\nみず\nみどり\nみせ\nみやげ\nミルク\nもち\nもじ\nもの\nもくようび\nもよう\nモモンガ\nまめ\nまつり\nまる\nまんが\nまつ\nまほう\nまち\nまゆ\nまいご\nマスク\nマッチ\nがくせい\nがいこく\nがっき\nがようし\nガラス\nガソリン\nがぞう\nげき\nげんこつ\nゲーム\nざる\nざぶとん\nざっし\nぜんざい\nぜんそく\nぜんまい\nゼロ\nせかい\nせんせい\nせき\nせんろ\nせんす\nせんたく\nせんしゃ\nそと\nそふ\nそぼ\nそらまめ\nそうじ\nそで\nてがみ\nてんき\nてら\nてちょう\nてんごく\nテント\nしっぽ\nしろ\nしんぶん\nしあい\nしょうがっこう\nしずく\nはた\nはこ\nはね\nはなび\nはなみ\nはみがき\nはんこ\nハンバーガー\nいしゃ\nキャンディー\nしゅうまい\nしょくぱん\nとしょ\nりんごあめ\nすずり\nタイヤ\nかみひこうき\nひこうじょう\nいなか\nたけうま\nはちみつ\nキャンプ\nアイスクリーム\nおにごっこ\nすずむし\nすいせん\nかたかな\n";
(() => {
  const $ = id=>document.getElementById(id);
  const {t} = JSON.parse($('cfg').textContent), lang = Soli.edition;
  const mode = $('wc-mode'), rule = $('wc-rule'), input = $('wc-entry');
  const error = $('wc-error'), replies = $('wc-replies'), show = $('wc-show');
  const seeds = WordChain.starts[lang];
  let game, chain, first, level, alternate, outcome, timer, composing = false;
  const seat = ()=>(first+chain.length-1)%2;
  const name = i=>level<0 ? [t.seat1,t.seat2][i] : [t.self,t.cpu][i];
  const computer = ()=>level>=0 && seat()===1;
  const waiting = ()=>outcome || computer();
  const previous = ()=>chain.at(-1);

  function start(seed, starter) {
    Soli.round?.();
    outcome = null;
    level = mode.selectedIndex-1;
    alternate = rule.selectedIndex===1;
    game = WordChain.game(lang,WordChain.list,alternate);
    chain = [seed];
    first = starter;
    draw();
  }

  function draw() {
    clearTimeout(timer);
    input.value = '';
    input.blur();
    composing = false;
    error.textContent = '';
    suggestions(false);
    const key = previous(), word = game.words.get(key);
    const unit = document.createElement('strong');
    const end = word.endsWith('ー') ? -2 : -1;
    unit.textContent = word.slice(end);
    $('wc-last').replaceChildren(word.slice(0,end),unit);
    $('wc-next').hidden = !!outcome;
    $('wc-reason').hidden = !outcome;
    $('wc-play').hidden = !!outcome;
    $('again').hidden = !outcome;
    $('wc-turn').textContent = outcome ? t.winner.replace('{}',name(outcome.winner)) :
      lang==='ko' && level>=0 && !computer() ? t.myTurn : t.turn.replace('{}',name(seat()));
    if (outcome) {
      Soli.told?.(level>=0 && outcome.winner===0);
      $('wc-reason').textContent = t[outcome.reason].replace('{}',outcome.reason==='resigned' ? name(seat()) : game.last(key));
    } else {
      $('wc-initials').textContent = game.initials(chain).join(' / ');
    }
    const list = $('wc-chain');
    list.replaceChildren(...chain.map(key=>{
      const li = document.createElement('li');
      li.textContent = game.words.get(key);
      return li;
    }));
    list.scrollTop = list.scrollHeight;
    $('undo').disabled = !!outcome || chain.length <= (level>=0 ? 1+first : 1);
    for (const b of $('wc-play').querySelectorAll('input,button')) b.disabled = !!waiting();
    if (!outcome && computer()) timer = setTimeout(()=>play(game.choose(chain,level)),950);
  }

  function play(key) {
    const mover = seat();
    if (!computer()) Soli.played();
    chain.push(key);
    const reason = game.result(chain);
    if (reason) outcome = {reason,winner:reason==='nasal' ? 1-mover : mover};
    draw();
  }

  function suggestions(open) {
    show.setAttribute('aria-expanded',String(open));
    show.textContent = open ? t.hide : t.show;
    replies.hidden = !open;
    replies.replaceChildren();
    if (!open) return;
    const prefix = WordChain.reading(lang,input.value);
    const legal = game.replies(chain);
    const matches = legal.filter(key=>key.startsWith(prefix));
    for (const key of matches.length ? matches : legal) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = game.words.get(key);
      button.onclick = ()=>{
        input.value = button.textContent;
        error.textContent = '';
        suggestions(false);
        input.focus({preventScroll:true});
      };
      replies.append(button);
    }
    replies.scrollTop = 0;
  }
  show.onclick = ()=>suggestions(replies.hidden);
  for (const control of [show,replies]) {
    control.onmousedown = e=>{ if (document.activeElement===input) e.preventDefault(); };
  }
  input.onfocus = ()=>input.select();
  input.oncompositionstart = ()=>{ composing = true; };
  input.oncompositionend = ()=>{ composing = false; };
  input.onkeydown = e=>{
    if (e.key==='Enter' && e.keyCode===229 && !e.isComposing) e.preventDefault();
  };
  input.oninput = ()=>{
    error.textContent = '';
    if (!replies.hidden) suggestions(true);
  };
  $('wc-form').onsubmit = e=>{
    e.preventDefault();
    if (composing || waiting()) return;
    const move = game.check(chain,input.value);
    if (move.error) {
      error.textContent = t[move.error].replace('{}',game.initials(chain).join(' / '));
      input.focus({preventScroll:true});
      input.select();
    } else play(move.key);
  };
  $('wc-pass').onclick = ()=>{
    if (waiting()) return;
    outcome = {reason:'resigned',winner:1-seat()};
    draw();
  };
  $('undo').onclick = ()=>{
    chain.pop();
    if (computer()) chain.pop();
    draw();
  };

  function reset(newSeed) {
    const restart = ()=>{
      const seed = newSeed ? seeds[(seeds.indexOf(chain[0])+1)%seeds.length] : chain[0];
      const starter = outcome ? 1-first : 0;
      start(seed,starter);
    };
    if (chain.length===1 || outcome) return restart();
    clearTimeout(timer);
    Soli.confirmNew(t,restart,'',()=>{
      mode.selectedIndex = level+1;
      rule.selectedIndex = Number(alternate);
      if (computer()) draw();
    });
  }
  $('new').onclick = $('again').onclick = ()=>reset(true);
  mode.onchange = rule.onchange = ()=>reset(false);
  const sty = $('sty');
  $('style').onclick = ()=>sty.showModal();
  sty.onclick = e=>{
    if (e.target===sty) sty.close();
    if (!e.target.dataset.v) return;
    document.documentElement.dataset.table = e.target.dataset.v;
    sty.close();
  };

   
  function fit() {
    const view = window.visualViewport;
    const keyboard = document.activeElement===input && view && (view.height<innerHeight-60 || view.height<430);
    $('wc').classList.toggle('wc-typing',!!keyboard);
    if (keyboard) {
      $('wc').style.setProperty('--wc-visible',view.height+'px');
      $('wc-state').scrollIntoView({block:'start'});
    }
  }
  input.addEventListener('focus',fit);
  input.addEventListener('blur',()=>$('wc').classList.remove('wc-typing'));
  window.visualViewport?.addEventListener('resize',fit);
  addEventListener('pagehide',()=>{ clearTimeout(timer); input.value=''; });
  addEventListener('pageshow',e=>{
    if (e.persisted) start(seeds[0],0);
  });
  mode.selectedIndex = rule.selectedIndex = 0;
  start(seeds[0],0);
})();
