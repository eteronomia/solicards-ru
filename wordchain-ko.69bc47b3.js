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

WordChain.list = "강아지\n고양이\n토끼\n돼지\n송아지\n호랑이\n사자\n코끼리\n기린\n원숭이\n다람쥐\n여우\n염소\n하마\n생쥐\n병아리\n오리\n참새\n비둘기\n까치\n펭귄\n부엉이\n수탉\n고래\n상어\n문어\n오징어\n조개\n새우\n꽃게\n금붕어\n나비\n개미\n꿀벌\n거미\n개구리\n달팽이\n매미\n잠자리\n거북이\n사과\n딸기\n포도\n수박\n바나나\n참외\n감귤\n복숭아\n땅콩\n당근\n오이\n감자\n고구마\n배추\n양파\n고추\n마늘\n호박\n토마토\n옥수수\n버섯\n김치\n김밥\n라면\n떡볶이\n만두\n불고기\n비빔밥\n치킨\n피자\n식빵\n치즈\n달걀\n돈가스\n짜장면\n햄버거\n국수\n사탕\n과자\n초콜릿\n케이크\n아이스크림\n우유\n주스\n젤리\n도넛\n솜사탕\n팝콘\n쿠키\n침대\n의자\n창문\n시계\n거울\n베개\n이불\n우산\n칫솔\n비누\n수건\n전화기\n열쇠\n거실\n소파\n텔레비전\n화장실\n숟가락\n젓가락\n포크\n접시\n냄비\n냉장고\n식탁\n물병\n주전자\n설탕\n소금\n빨대\n그릇\n바지\n치마\n모자\n양말\n장갑\n신발\n단추\n잠옷\n목도리\n안경\n반지\n티셔츠\n운동화\n한복\n장화\n머리\n얼굴\n어깨\n무릎\n손가락\n발가락\n배꼽\n손톱\n이마\n입술\n주먹\n엉덩이\n다리\n하늘\n구름\n바람\n무지개\n번개\n천둥\n태양\n지구\n우주\n햇빛\n소나기\n눈송이\n바다\n호수\n파도\n모래\n바위\n폭포\n언덕\n연못\n동굴\n사막\n얼음\n화산\n시냇물\n나무\n장미\n개나리\n민들레\n해바라기\n무궁화\n튤립\n벚꽃\n선인장\n단풍잎\n씨앗\n새싹\n잔디\n학교\n병원\n시장\n공원\n약국\n은행\n빵집\n도서관\n놀이터\n아파트\n편의점\n경찰서\n소방서\n신호등\n우체국\n마트\n유치원\n버스\n기차\n택시\n비행기\n자전거\n자동차\n지하철\n트럭\n구급차\n소방차\n경찰차\n헬리콥터\n잠수함\n가방\n바퀴\n텐트\n킥보드\n연필\n지우개\n공책\n책상\n칠판\n색종이\n교실\n숙제\n필통\n친구\n운동장\n책가방\n축구\n야구\n농구\n수영\n태권도\n스키\n스케이트\n썰매\n달리기\n줄넘기\n금메달\n줄다리기\n홈런\n피구\n운동회\n피아노\n기타\n피리\n탬버린\n실로폰\n마이크\n동요\n자장가\n영화\n박수\n노래\n망치\n집게\n사다리\n도끼\n벽돌\n자석\n양동이\n밧줄\n아침\n저녁\n오늘\n내일|래\n어제\n여름\n가을\n겨울\n월요일\n일요일\n기차표\n차표\n표범\n범인\n공룡\n기차역\n장난감\n나무꾼\n고기\n차례\n사과나무\n과일\n과학\n교사\n교문\n리본\n이유|리\n역사|력\n달력\n기력\n고무줄\n어린이\n학생\n입구\n리듬\n전기\n다리미\n사진\n공기\n도시\n도로\n이름\n산책\n배구\n아기\n하루\n교환\n\n망아지\n얼룩말\n늑대\n너구리\n사슴\n판다\n캥거루\n코알라\n낙타\n치타\n고릴라\n침팬지\n햄스터\n당나귀\n박쥐\n두더지\n코뿔소\n북극곰\n까마귀\n제비\n독수리\n갈매기\n앵무새\n거위\n타조\n공작\n백조\n올빼미\n기러기\n뻐꾸기\n칠면조\n돌고래\n물개\n불가사리\n해파리\n고등어\n갈치\n멸치\n연어\n잉어\n붕어\n바다거북\n참치\n올챙이\n메뚜기\n모기\n무당벌레\n귀뚜라미\n지렁이\n악어\n사마귀\n애벌레\n오렌지\n레몬\n키위\n멜론\n망고\n자두\n앵두\n체리\n파인애플\n호두\n홍시\n블루베리\n곶감\n상추\n시금치\n콩나물\n가지\n양배추\n깻잎\n대파\n생강\n브로콜리\n피망\n완두콩\n후추\n인삼\n냉면\n잡채\n삼겹살\n갈비\n순두부\n떡국\n미역국\n삼계탕\n짬뽕\n탕수육\n볶음밥\n칼국수\n우동\n카레\n초밥\n샌드위치\n소시지\n된장찌개\n김치전\n어묵\n주먹밥\n김치찌개\n오므라이스\n송편\n붕어빵\n호떡\n팥빙수\n요구르트\n사이다\n콜라\n녹차\n커피\n코코아\n푸딩\n와플\n인절미\n호두과자\n보리차\n부엌\n욕실\n현관\n계단\n지붕\n옷장\n서랍\n커튼\n청소기\n세탁기\n선풍기\n에어컨\n빗자루\n쓰레기통\n휴지\n치약\n샴푸\n리모컨\n베란다\n초인종\n액자\n도마\n국자\n주걱\n밥솥\n프라이팬\n전자레인지\n앞치마\n도시락\n행주\n고무장갑\n쟁반\n수세미\n간장\n고추장\n식초\n참기름\n밀가루\n된장\n주머니\n외투\n청바지\n반바지\n원피스\n스웨터\n조끼\n슬리퍼\n구두\n샌들\n목걸이\n귀걸이\n팔찌\n넥타이\n수영복\n비옷\n저고리\n손바닥\n발바닥\n눈썹\n팔꿈치\n허리\n가슴\n손목\n발목\n엄지\n머리카락\n보조개\n심장\n콧구멍\n겨드랑이\n안개\n보름달\n초승달\n반달\n태풍\n장마\n노을\n고드름\n이슬\n별똥별\n은하수\n함박눈\n로켓\n우박\n별자리\n들판\n해변\n계곡\n갯벌\n절벽\n빙하\n자갈\n논밭\n샘물\n온천\n정글\n진흙\n초원\n웅덩이\n수평선\n산꼭대기\n메아리\n진달래\n소나무\n은행잎\n대나무\n코스모스\n나팔꽃\n토끼풀\n갈대\n뿌리\n줄기\n꽃다발\n도토리\n국화\n수국\n동물원\n박물관\n미술관\n영화관\n식당\n서점\n미용실\n문구점\n꽃집\n백화점\n분수대\n목욕탕\n수영장\n세탁소\n횡단보도\n주차장\n카페\n골목\n빌딩\n노래방\n놀이공원\n지도\n공항\n정류장\n오토바이\n유람선\n배낭\n여권\n호텔\n사진기\n운전대\n기념품\n굴착기\n터널\n휴게소\n케이블카\n안전벨트\n캠핑카\n교과서\n물감\n시험\n급식\n컴퓨터\n형광펜\n볼펜\n색연필\n일기장\n사전\n받아쓰기\n구구단\n소풍\n실내화\n졸업식\n탁구\n씨름\n양궁\n배드민턴\n테니스\n골프\n볼링\n마라톤\n체조\n골키퍼\n라켓\n심판\n호루라기\n골대\n계주\n투수\n바이올린\n드럼\n장구\n가야금\n리코더\n트럼펫\n하모니카\n캐스터네츠\n트라이앵글\n탈춤\n발레\n합창\n악보\n연극\n무대\n인형극\n부채춤\n트로트\n안전모\n나사\n드라이버\n호미\n물뿌리개\n손수레\n줄자\n드릴\n철사\n페인트\n유리|류\n고무\n플라스틱\n건전지\n전선\n지게\n토요일\n수요일\n금요일\n점심\n오전\n오후\n새벽\n한밤중\n주말\n계절\n내년|래\n모레\n작년\n차도\n차선\n차고\n차창\n차비\n차이\n차림\n차장\n차돌\n차단기\n차선책\n차나무\n차고지\n차림표\n차종\n차량\n차원\n차별\n차체\n차바퀴\n표지\n표지판\n표정\n표면\n표본\n표준\n표현\n표어\n표적\n표시\n표고버섯\n표류\n표창\n표백제\n표기\n표지석\n표결\n범죄\n범위\n범선\n범고래\n범퍼\n범주\n범칙금\n범람\n범행\n인형\n인사\n인구\n인연\n인물\n인생\n인어\n인감\n인기\n인내\n인공위성\n입장\n입학\n입김\n입맛\n입원\n입장권\n자동\n자물쇠\n자리\n자식\n자연\n자랑\n자유\n자음\n자장면\n자전거길\n자판기\n자수\n자격\n자몽\n자신\n자매\n자원\n자율\n자전\n자본\n자녀\n거리\n거북\n거품\n거인\n거짓말\n거북선\n거미줄\n거름\n거절\n거치대\n거래\n거스름돈\n거주지\n기름\n기계\n기둥\n기상\n기침\n기술\n기분\n기구\n기회\n기호\n기숙사\n기억\n기록\n기상청\n기쁨\n기지\n기적\n기념일\n기사\n기온\n기상대\n기도\n기장\n기한\n기초\n기수\n리어카\n리터\n리그\n리더\n리조트\n리허설\n리튬\n리포터\n리필\n이발|리\n이발소|리\n이용|리\n이론|리\n이해|리\n이익|리\n이성\n이웃\n이야기\n이사\n이빨\n이모\n이끼\n이자\n이력|리\n이별|리\n이상\n이발기|리\n역도|력\n역전\n역기|력\n역장\n역무원\n역량|력\n역설\n역적\n역류\n역풍\n역할\n역대|력\n역학|력\n역전승\n역사책|력\n중력\n실력\n노력\n능력\n권력\n체력\n학력\n순발력\n상상력\n집중력\n마력\n전력\n화력\n시력\n수력\n풍력\n매력\n가속력\n기억력\n경력\n양심|량\n양식\n양털\n양봉\n양쪽\n양치질\n양산\n양보\n양념\n양복\n양손\n양모\n양치\n양초\n요리|료\n요금|료\n요리사|료\n요리책|료\n요일\n요정\n요가\n요소\n요약\n요술\n요새\n요트\n요리법|료\n유행|류\n유학|류\n유성|류\n유도\n유물\n유리창|류\n유자\n유령\n유산\n유전자\n유형\n유래\n유아\n유원지\n유치\n유채꽃\n유학생|류\n유통|류\n유산균\n유머\n유적\n유리병|류\n내과\n내장\n내리막길\n냇물\n노인|로\n노동|로\n노선|로\n노인정|로\n노동자|로\n노트\n노란색\n노루\n노래책\n노트북\n노점|로\n노을빛\n노른자\n로봇\n로프\n로비\n로터리\n로션\n로고\n로봇팔\n루비\n루머\n루트\n루페\n루프\n여자|녀\n여성|녀\n여왕|녀\n여학생|녀\n여행\n여유\n여동생|녀\n여자아이|녀\n여관\n열차|렬\n열매\n열기\n열대\n열대야\n열정\n열차표|렬\n연말|년\n연도|년\n연꽃\n연기\n연습\n연주\n연휴\n연령|년\n연초|년\n연료\n연속\n연필깎이\n연탄\n연락\n나침반|라\n나열|라\n나라\n나이\n나팔\n나물\n나뭇잎\n나무늘보\n나루터\n나뭇가지\n나비넥타이\n나무젓가락\n나무토막\n나무집\n나들이\n나방\n나사못\n라디오\n라이터\n라일락\n라벨\n라인\n라임\n라떼\n라운드\n라디에이터\n라이트\n낙엽|락\n낙하산|락\n낙서\n낙원|락\n낙지\n낙하|락\n낙농|락\n낙찰|락\n영토|령\n영수증|령\n영양\n영웅\n영상\n영하\n영혼\n영광\n영업\n영장|령\n영점\n율동|률\n율법|률\n임업|림\n임금\n임무\n임시\n임신\n임야|림\n예절|례\n예의|례\n예식|례\n예문|례\n예시|례\n예외|례\n예술\n예감\n예산\n예방\n예보\n예금\n예매\n예고\n사랑\n사람\n사과즙\n사거리\n사무실\n사장\n사과문\n사계절\n사회\n사촌\n사슴벌레\n사물\n사과꽃\n사과주스\n사과잼\n사자성어\n사정\n사자자리\n사냥\n사찰\n사원\n사과파이\n사각형\n사각\n사기\n사슬\n사과씨\n과목\n과제\n과거\n과정\n과수원\n과일주스\n과학자\n과학관\n과외\n과일가게\n과실\n과수\n과일나무\n과일즙\n과일차\n동물\n동전\n동화\n동생\n동네\n동쪽\n동료\n동시\n동작\n동그라미\n동아리\n동화책\n동영상\n동물병원\n운동\n운전\n운전자\n운전사\n운명\n운송\n운전면허\n운동복\n운동선수\n학원\n학년\n학습\n학자\n학급\n학부모\n학용품\n학교생활\n학과\n학교장\n교장\n교복\n교통\n교회\n교육\n교실문\n교차로\n교통수단\n교통사고\n교통비\n교재\n교정\n교수\n교대\n교과목\n바구니\n바닥\n바늘\n바보\n바닷가\n바닷물\n바둑\n바깥\n바다표범\n바닷새\n바지락\n바늘구멍\n바다사자\n바람개비\n다이아몬드\n다락방\n다이어리\n다짐\n다방\n다락\n다시마\n다리뼈\n다이빙\n다과\n다림질\n다툼\n다음\n다수\n가위\n가족\n가게\n가로등\n가수\n가구\n가면\n가로수\n가시\n가루\n가죽\n가방끈\n가죽신\n가죽가방\n가스\n가전제품\n가격\n가락\n가락지\n가마\n가마솥\n가사\n가정\n가로\n가속도\n가죽장갑\n가발\n가로수길\n방울\n방학\n방송\n방석\n방문\n방패\n방망이\n방귀\n방안\n방법\n방향\n방수\n방범\n방지\n방울토마토\n방송국\n방울새\n방어\n방송사\n방송인\n방충망\n방청객\n방해\n방음\n갑옷\n갑판\n갑각류\n게장\n게임\n게으름\n게살\n게이트\n게자리\n게맛살\n곡식\n곡물\n곡선\n곰돌이\n곰팡이\n곰탕\n곰인형\n관객\n관광\n관리\n관찰\n관심\n관계\n관장\n관절\n광고\n광장\n광산\n광선\n광대\n광합성\n광경\n광택\n궁전\n궁금증\n궁궐\n권투\n권리\n권한\n귤껍질\n귤나무\n극장\n극장표\n극본\n극단\n근육\n근처\n근무\n근거\n근심\n글자\n글씨\n글쓰기\n글쓴이\n깨소금\n깨알\n깨달음\n끼니\n끼어들기\n낭비\n낭만\n널빤지\n누나\n누룽지\n누에\n누리집\n누에고치\n니트\n니켈\n닥나무\n더위\n더하기\n더미\n덕분\n덕담\n둥지\n등대\n등산\n등불\n등록\n등교\n등받이\n등산로\n등산화\n디자인\n디저트\n디지털카메라\n디스크\n럭비\n린스\n릴레이\n링거\n링크\n레시피\n레스토랑\n레일\n레이저\n레슬링\n레벨\n레슨\n레코드\n레저\n막대\n막대기\n막내\n막차\n막걸리\n막대사탕\n말벌\n말투\n말소리\n말다툼\n말장난\n말씨\n말씀\n말머리\n말하기\n말뚝\n말풍선\n말차\n말동무\n먹이\n먹거리\n먹물\n먹구름\n멍게\n멍멍이\n면도기\n면도\n면적\n면허\n면접\n면역\n면발\n면장갑\n면봉\n못자리\n묵사발\n묵은지\n밭일\n벌레\n벌집\n벌금\n벌꿀\n벌판\n벌목\n벌점\n변기\n변호사\n변화\n변신\n변명\n변압기\n빛깔\n빛줄기\n뽕나무\n뽕잎\n살구\n살얼음\n살림\n살코기\n살구나무\n살결\n석류\n석유\n석탄\n석양\n석상\n석고\n솔방울\n솔잎\n솔개\n솔바람\n솥뚜껑\n쇠고기\n쇠막대\n쇠사슬\n술잔\n술집\n술래\n술래잡기\n술병\n술빵\n싹수\n울음\n울타리\n울음소리\n울림\n위성\n위치\n위기\n위험\n위로\n위생\n위원\n위장\n위쪽\n위층\n위인\n육지\n육수\n육군\n육상\n육류\n육아\n육회\n은하\n은색\n은행나무\n음식\n음악\n음료\n음료수\n음표\n음성\n음절\n음반\n음향\n음정\n잎사귀\n잎맥\n종이\n종이컵\n종이비행기\n종이접기\n종소리\n종류\n종점\n종교\n종일\n종합\n종목\n종아리\n중학교\n중학생\n중심\n중앙\n중간\n중고\n중독\n중식\n중고차\n쥐덫\n쥐구멍\n찌개\n찌꺼기\n찌르레기\n채소\n채널\n채점\n채찍\n채소밭\n추억\n추위\n추석\n추리\n추천\n추수\n축제\n축구공\n축하\n춤꾼\n춤사위\n컨테이너\n컨디션\n콘서트\n콘센트\n콘크리트\n크기\n크림\n크레용\n크리스마스\n큰아버지\n큰어머니\n큰딸\n톤수\n톱니\n톱니바퀴\n톱밥\n통장\n통로\n통신\n통화\n통조림\n통계\n통나무\n통학\n통역\n통증\n통풍\n통일\n통행\n팬케이크\n팬티\n팬클럽\n퍼즐\n퍼레이드\n퍼센트\n펜촉\n펜팔\n폰트\n풀잎\n풀밭\n풀꽃\n풀벌레\n풀장\n품질\n품목\n품종\n풍선\n풍경\n풍차\n풍속\n항공\n항구\n항아리\n항공기\n항공사\n항목\n험담\n회장\n회의\n회사\n회원\n회전\n회색\n회로\n회관\n회복\n회전문\n회화\n회전목마\n흙길\n흙탕물\n끝말잇기\n끝말\n시작\n시작점\n시간\n시소\n시골\n시인\n시내\n시청\n시절\n시선\n여름철\n실내\n실수\n실험\n실망\n실감\n실천\n실종\n실장\n전화\n전화번호\n전철\n전구\n전설\n전통\n전투\n전시\n전시회\n전자\n전쟁\n전국\n국어\n국가\n국물\n국제\n국기\n국민\n국밥\n국립공원\n국경\n국악\n국토\n어머니\n어부\n어른\n어항\n어둠\n어린이집\n언어\n얼룩\n얼음물\n얼음판\n아버지\n아들\n아이\n아내\n아저씨\n아줌마\n아기새\n아주머니\n아빠\n아가씨\n아지랑이\n지갑\n지하\n지진\n지역\n지방\n지름길\n지식\n지각\n지점\n지문\n지하도\n지하수\n지리\n지혜\n지팡이\n구멍\n구슬\n구경\n구역\n구름다리\n구조\n구호\n구청\n구이\n구석\n구두쇠\n구분\n구기\n구장\n구리\n구입\n구급상자\n장수\n장어\n장작\n장점\n장식\n장난\n장사\n장바구니\n장기\n장미꽃\n장독\n장비\n장면\n장소\n장난꾸러기\n장수풍뎅이\n산소\n산길\n산불\n산맥\n산악\n산골\n산책로\n산새\n산호\n산수\n산딸기\n산양\n책장\n책갈피\n책방\n책꽂이\n책상다리\n책표지\n책상보\n도둑\n도장\n도구\n도자기\n도전\n도착\n도마뱀\n도화지\n도깨비\n도움\n도서\n도입\n도형\n도망\n도덕\n공장\n공사\n공주\n공부\n공놀이\n공통점\n공연\n공간\n공중\n공휴일\n공공장소\n공식\n공예\n공중전화\n공무원\n공사장\n공구\n공감\n수도\n수업\n수학\n수저\n수수께끼\n수도꼭지\n수술\n수리\n수첩\n수면\n수학여행\n수상\n수족관\n수풀\n수다\n수산물\n수제비\n수입\n수레\n수비\n수박씨\n수영모\n수영선수\n수프\n수염\n박사\n박스\n박자\n박람회\n박하\n박새\n박하사탕\n박력\n강물\n강의\n강가\n강당\n강철\n강수량\n강풍\n강점\n강변\n강아지풀\n강사\n강변도로\n강낭콩\n꽃잎\n꽃병\n꽃씨\n꽃가루\n꽃밭\n꽃말\n꽃나무\n꽃무늬\n꽃봉오리\n꽃송이\n물고기\n물음표\n물방울\n물건\n물놀이\n물음\n물통\n물결\n물약\n물리\n물소\n물티슈\n물안경\n물속\n물줄기\n물기\n물가\n물새\n미소\n미술\n미역\n미래\n미로\n미끄럼틀\n미세먼지\n미디어\n미나리\n미인\n미움\n미니버스\n고향\n고등학교\n고장\n고속도로\n고모\n고슴도치\n고개\n고무신\n고등학생\n개울\n개밥\n개집\n개학\n개수\n개념\n개구쟁이\n개미집\n개성\n개미핥기\n우리\n우표\n우체통\n우물\n우정\n우주선\n우비\n우편\n우편물\n우주인\n우표집\n우산꽂이\n우승\n우주복\n비밀\n비탈\n비디오\n비용\n비교\n비행\n비상\n비서\n비닐\n비상구\n비행장\n비행사\n비밀번호\n소리\n소녀\n소년\n소식\n소원\n소설\n소고기\n소문\n소중함\n소리꾼\n소방관\n소화기\n원인\n원리\n원장\n원소\n원형\n원두\n원반\n원자\n원주민\n원룸\n원서\n마차\n경기\n차력\n무기\n무역\n무게\n무늬\n무용\n무리\n무더위\n선물\n환자\n환기\n환승\n환영\n환경\n환상\n재료\n재미\n재주\n재산\n재채기\n재활용\n재봉틀\n재능\n짐승\n짐차\n짐꾼\n짐수레\n뼈대\n뼈다귀\n질서\n질문\n질병\n질투\n질감\n억양\n억새\n본문\n본인\n본부\n본체\n본보기\n본명\n준비\n준비물\n준결승\n수준\n적금\n적도\n적성\n적응\n적군\n적자\n결혼\n결과\n결정\n결승\n결승선\n결석\n결말\n결제\n성격\n성적\n성공\n성장\n성인\n성냥\n성별\n용기\n용돈\n용도\n용서\n용어\n용수철\n용암\n싱크대\n";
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
