 
const wordVersion=date=>date<'2026-12-31'?1:2;

 
function wordThemes(config,select,change) {
  const panel=document.getElementById('word-themes'), trigger=document.getElementById('word-choice');
   
  document.body.append(panel);
  const buttons=[...panel.querySelectorAll('[data-theme]')];
  const loaded=new Map([[0,config.first]]);
  function show(index,label,locked=false) {
    select.selectedIndex=index;
    trigger.textContent=label??select.options[index]?.textContent;
    trigger.disabled=locked;
    for (const button of buttons) button.setAttribute('aria-pressed',String(+button.dataset.theme===index));
  }
  trigger.onclick=()=>{
    panel.showModal();
    panel.scrollTop=0;
    panel.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest'});
  };
  panel.onclick=e=>{
    const button=e.target.closest('button');
    if (!button && e.target!==panel) return;
    panel.close();
    if (button?.hasAttribute('data-theme')) change(+button.dataset.theme);
  };
  function get(index) {
    if (!loaded.has(index)) {
      const url=index===-1?config.legacy:config.urls[index-1];
      loaded.set(index,fetch(url).then(response=>{
        if (!response.ok) throw Error(response.status);
        return response.json();
      }).then(value=>{ loaded.set(index,value); return value; })
        .catch(error=>{ loaded.delete(index); throw error; }));
    }
    return loaded.get(index);
  }
  return {show,get};
}
 
 
const Ballpoint = (() => {
  const {game} = JSON.parse(document.getElementById('cfg').textContent);
  const [cols,rows] = {hangman:[4,2], namegame:[8,5], tictactoe:[8,7], sos:[8,8], dots:[6,6], seabattle:[6,10]}[game];
  requestAnimationFrame(() => {
     
    const host = document.querySelector('#board.pencil') || document.body;
    host.insertAdjacentHTML('beforeend', `<svg width="0" height="0" style="position:absolute" aria-hidden="true">
      <defs><image id="pen-sheet" width="${cols}" height="${rows}" preserveAspectRatio="none"/></defs></svg>`);
    const sheet = document.getElementById('pen-sheet');
    sheet.onload = () => document.body.classList.add('pen-ready');
    sheet.setAttribute('href','/img/pen/'+game+'-v1.webp');
  });
  const tile = (i,x=0,y=0,w=1,h=1) => {
     
    const strip = game==='dots' && i>=12 && i<30;
    const top = (i/cols|0)+(strip?48/116:0);
    return `<svg class="pen-patch" x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${i%cols} ${top} 1 ${strip?20/116:1}" preserveAspectRatio="none" aria-hidden="true"><use href="#pen-sheet"/></svg>`;
  };
  return {tile};
})();
 
 
 
function nearby(date, country=globalThis.soliCountry || '', feastOnly=false) {
  const holidays={
    2025:[304,420,420,129,1020,301,29],
    2026:[217,405,412,217,1108,218,30],
    2027:[209,328,502,206,1029,208,29],
    2028:[229,416,416,126,1017,128,29],
    2029:[213,401,408,213,1105,116,29],
    2030:[305,421,428,203,1026,105,30,1226,29],
    2031:[225,413,413,123,1114,1216,29],
    2032:[210,328,502,211,1102,1204,30],
    2033:[301,417,424,131,1022,1123,30],
    2034:[221,409,409,219,1110,1112,30],
    2035:[206,325,429,208,1030,1101,30]
  };
  const y=date.getFullYear(), m=date.getMonth(), d=date.getDate();
   
  const day=Date.UTC(y,m,d), ids=new Set();
  function include(id,mmdd,before=0,after=0,year=y) {
    if (!mmdd) return;
    const delta=(day-Date.UTC(year,Math.floor(mmdd/100)-1,mmdd%100))/86400000;
    if (feastOnly ? delta===0 : delta>=-before && delta<=after) ids.add(id);
  }
  const [carnival,easter,pascha,lunar,diwali]=holidays[y] || [];
  const orthodox=['RS','GE','RU','BY','MK','ME','MD','KZ','EG'].includes(country);
  const eastern=orthodox || ['GR','CY','RO','BG','UA'].includes(country);
  for (const year of [y-1,y,y+1]) {
    if (!orthodox) include('christmas',1225,24,12,year);
     
    include('christmas',107,orthodox?14:1,1,year);
    include('newyear',101,7,6,year);
    const row=holidays[year] || [];
    for (let i=5;i<row.length;i+=2) include('ramadan',row[i],0,row[i+1]-1,year);
  }
  if (!eastern) include('easter',easter,14,1);
  include('easter',pascha,eastern?14:6,1);
  include('lunar',lunar,7,14);
  include('diwali',diwali,7,2);
  include('nowruz',321,7,12);
  include('valentines',214,13);
  include('carnival',carnival,14);
  if (!country || country==='BR') include('junina',624,23,6);
  if (!country || country==='MX') include('muertos',1102,8);
  if (!country || country==='US' || country==='CA') {
    const [month,weekday,n]=country==='CA'?[10,1,2]:[11,4,4];
    const first=new Date(y,month-1,1).getDay();
    include('thanksgiving',month*100+1+(weekday+7-first)%7+7*(n-1),14,1);
  }
  include('halloween',1031,20);
  if (!feastOnly) {
    const south='AR AU BO BR CL EC ID NZ PE PY UY ZA NA ZW BW MZ AO MG MU RE FJ WS TO PF NC PG TL'.split(' ').includes(country);
    ids.add(['winter','spring','summer','fall'][Math.floor((m+1+(south?6:0))%12/3)]);
  }
  return [...ids];
}
if (typeof module!=='undefined') module.exports=nearby;
 
 
const fitLetters = places => {
  const pen=document.createElement('canvas').getContext('2d'), widths=new Map();
  pen.font='700 100px '+getComputedStyle(document.body).fontFamily;
  for (const el of places) {
    const c=el.textContent;
    if (!widths.has(c)) widths.set(c,pen.measureText(c).width/100);
    if (widths.get(c)>1.1) el.style.setProperty('--wide',widths.get(c).toFixed(2));
  }
};
// Adapted from LDNOOBW, © 2012-2020 Shutterstock, Inc., CC BY 4.0.
 
 
const Decent = (() => {
  const cache = new Map();
  function words(lang) {
    const list = require('./wordsearch/filter.json');
    const local = require('./languages.json')[lang]?.blocked.join(' ') ?? list[lang.split('-')[0]];
    if (!local) throw Error('Missing filter for '+lang);
    return [...new Set((local+' '+list.en).split(/\s+/).filter(Boolean))];
  }
   
  function dictionary(lang) {
    if (typeof document !== 'undefined') {
      const bytes = Uint8Array.from(atob(JSON.parse(document.getElementById('letter-filter').textContent)),c=>c.charCodeAt(0));
      return new TextDecoder().decode(bytes).split(' ');
    }
    return words(lang);
  }
   
  const small = lang => lang==='el'
    ? s=>s.toLowerCase().normalize('NFD').replace(/\u0301/g,'').replace(/ς/g,'σ')
    : s=>s.normalize().toLowerCase();
  function compile(lang) {
    if (cache.has(lang)) return cache.get(lang);
    const lower = small(lang);
    const dotted=lang==='tr'||lang==='az';
    const entries=dictionary(lang);
    if (dotted) entries.push(...entries.map(w=>w.toUpperCase()));
    const patterns = [...new Set(entries.map(lower))].map(s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));
    const match = new RegExp(patterns.join('|'),'u');
    const test=s=>match.test(lower(s)) || (dotted && match.test(s.normalize().toLocaleLowerCase(lang)));
    const blocked=cells=>test(cells.join('')) || test([...cells].reverse().join(''));
    cache.set(lang,blocked);
    return blocked;
  }
   
   
  function typed(lang) {
    const plain = lang==='en' ? [] : ['negro','jajko','saco'], lower = small(lang);
    const list = new Set(dictionary(lang).map(lower).filter(w=>!plain.includes(w)));
    return text=>[lower(text.normalize('NFKC')),lower(text.normalize('NFKC').toLocaleLowerCase(lang))]
      .some(s=>s.split(/[^\p{L}\p{M}]+/u).some(w=>list.has(w)));
  }
   
  function grid(cells,width,blocked) {
    for (const [dx,dy] of [[1,0],[0,1],[1,1],[-1,1]]) {
      for (let i=0;i<cells.length;i++) {
        const x=i%width;
        if (x-dx>=0 && x-dx<width && i>=dy*width) continue;
        const line=[];
        for (let j=i,col=x; j<cells.length && col>=0 && col<width; j+=dy*width+dx,col+=dx) line.push(cells[j]);
        if (blocked(line)) return true;
      }
    }
    return false;
  }
  function arrange(cells,blocked,random=Math.random) {
    const a=[...cells];
    for (let k=0;k<100;k++) {
      for (let i=a.length-1;i>0;i--) {
        const j=Math.floor(random()*(i+1));
        [a[i],a[j]]=[a[j],a[i]];
      }
      if (!blocked(a)) return a;
    }
    return null;
  }
   
  const digits = cells => /69|96|666|1488|8841|80085|58008|5318008|8008135|420|024/.test(cells.join(''));
   
  const numbers = cells => digits(cells) || (cells.length>1 && digits([...cells].reverse()));
  function numberGrid(width,random=Math.random) {
    const cells=Array.from({length:width*width},(_,i)=>i+1);
    const bad=a=>grid(a,width,numbers);
    const shuffled=arrange(cells,bad,random);
    if (shuffled) return shuffled;
     
    let seed=9430;
    const spare=arrange(cells,bad,()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    if (!spare) throw Error('No safe number grid');
    return spare;
  }
  function roomCode(pick) {
    let code;
    do code=String(1000000+pick(9000000)); while (numbers([code]));
    return code;
  }
   
   
  function cells(text,lang) {
    const out=[];
    for (const {segment} of new Intl.Segmenter(lang).segment(text)) {
      if (out.length && /[\u094d\u09cd\u0a4d\u0acd\u0c4d\u0ccd\u0d4d]$/.test(out.at(-1)) && /^\p{L}/u.test(segment)) out[out.length-1]+=segment;
      else out.push(segment);
    }
    return out;
  }
  return {words,compile,typed,grid,arrange,numbers,numberGrid,roomCode,cells};
})();
if (typeof module!=='undefined') module.exports=Decent;
 
const Hangman = (() => {
  const latin='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const alphabets={
    sq:'ABCÇDEËFGHIJKLMNOPQRSTUVXYZ',sw:'ABCDEFGHIJKLMNOPRSTUVWYZ',
    mk:'АБВГДЃЕЖЗЅИЈКЛЉМНЊОПРСТЌУФХЦЧЏШ',ur:'آابپتٹثجچحخدڈذرڑزژسشصضطظعغفقکگلمنںوؤہھءیئے',
    en:latin,es:'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ',pt:latin,'pt-PT':latin,fr:latin,de:latin+'ÄÖÜẞ',it:latin,nl:latin,
    pl:'AĄBCĆDEĘFGHIJKLŁMNŃOÓPRSŚTUWYZŹŻ',tr:'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ',
    ru:'АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ',el:'ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ',
    sv:latin+'ÅÄÖ',no:latin+'ÆØÅ',da:latin+'ÆØÅ',fi:latin+'ÅÄÖ',
    cs:'AÁBCČDĎEÉĚFGHIÍJKLMNŇOÓPQRŘSŠTŤUÚŮVWXYÝZŽ',
    sk:'AÁÄBCČDĎEÉFGHIÍJKLĹĽMNŇOÓÔPQRŔSŠTŤUÚVWXYÝZŽ',
    hu:'AÁBCDEÉFGHIÍJKLMNOÓÖŐPQRSTUÚÜŰVWXYZ',ro:'AĂÂBCDEFGHIÎJKLMNOPQRSȘTȚUVWXYZ',
    bg:'АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЬЮЯ',hr:'ABCČĆDĐEFGHIJKLMNOPRSŠTUVZŽ',
    sr:'ABCČĆDĐEFGHIJKLMNOPRSŠTUVZŽ',sl:'ABCČDEFGHIJKLMNOPRSŠTUVZŽ',
    lt:'AĄBCČDEĘĖFGHIĮYJKLMNOPRSŠTUŲŪVZŽ',lv:'AĀBCČDEĒFGĢHIĪJKĶLĻMNŅOPRSŠTUŪVZŽ',
    et:'ABCDEFGHIJKLMNOPQRSŠZŽTUVWÕÄÖÜXY',ca:latin+'Ç',is:'AÁBDÐEÉFGHIÍJKLMNOÓPRSTUÚVXYÝÞÆÖ',
    uk:'АБВГҐДЕЄЖЗИІЇЙКЛМНОПРСТУФХЦЧШЩЬЮЯ',id:latin,vi:'AĂÂBCDĐEÊGHIKLMNOÔƠPQRSTUƯVXY',
    ar:'ابتثجحخدذرزسشصضطظعغفقكلمنهويءةىؤئ',he:'אבגדהוזחטיכלמנסעפצקרשת',
    az:'ABCÇDEƏFGĞHXIİJKQLMNOÖPRSŞTUÜVYZ',fil:'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ',ms:latin,
    uz:[...'ABCDEFG','Gʻ',...'HIJKLMNO','Oʻ',...'PQRSTUVXYZ'],
    ka:'აბგდევზთიკლმნოპჟრსტუფქღყშჩცძწჭხჯჰ',kk:'АӘБВГҒДЕЁЖЗИЙКҚЛМНҢОӨПРСТУҰҮФХҺЦЧШЩЪЫІЬЭЮЯ',
    fa:'ابپتثجچحخدذرزژسشصضطظعغفقکگلمنوهی'
  };
   
  const scripts={ja:/^[ぁ-ゖー]+$/,ko:/^[가-힣]+$/,zh:/^\p{Script=Han}+$/u,
    th:/^[ก-ฮะ-ฺเ-๎]+$/,hi:/^[\u0900-\u0963]+$/,bn:/^[\u0980-\u09e3]+$/};
  scripts.ne=scripts.hi;
  scripts.te=/^[\u0c00-\u0c63]+$/;
  scripts.mr=scripts.hi;
  scripts.ta=/^[\u0b82-\u0bd7]+$/;
  scripts.ml=/^[\u0d00-\u0d63\u0d7a-\u0d7f]+$/;
  scripts.kn=/^[\u0c80-\u0ce3]+$/;
  scripts.gu=/^[\u0a80-\u0ae3]+$/;
  scripts.pa=/^[\u0a00-\u0a5e\u0a70-\u0a75]+$/;
  scripts['zh-TW']=scripts.zh;
  const fillers={ja:'あいうえおかきくけこさしすせそたちつてとなにぬねの',
    ko:'가나다라마바사아자차카타파하우유사과수박비별산꽃밤물',
    zh:'山水花鸟天空白云小猫太阳月亮星光石头风雨草木鱼虫红大',
    'zh-TW':'山水花鳥天空白雲小貓太陽月亮星光石頭風雨草木魚蟲紅大',
    th:'กขคงจฉชซดตถทนบปผพฟมยรลวสหอ',hi:'कखगघचछजझटठडढतथदधनपफबभमयरलवसह',
    bn:'কখগঘচছজঝটঠডঢতথদধনপফবভমযরলশসহ'};
  fillers.ne=fillers.hi;
  fillers.te='కగచజటడతదనపబమయరలవశసహ';
  fillers.mr='कखगघचछजझटठडतथदधनपफबभमयरलवसहळ';
  fillers.ta='அஆஇஉஎகசடதநனபமயரறலளவழ';
  fillers.ml='കഗചജടഡതദനപബമയരലവശസഹളഴറ';
  fillers.kn='ಕಗಚಜಟಡಣತದನಪಬಮಯರಲವಶಸಹಳ';
  fillers.gu='કખગઘચછજઝટઠડતથદધનપબભમયરલવસહળ';
  fillers.pa='ਸਹਕਖਗਘਚਛਜਝਟਠਡਤਥਦਧਨਪਫਬਭਮਰਲਵ';
  function key(lang,c) {
    if (['es','fil'].includes(lang) && c==='Ñ' || lang==='ca' && c==='Ç') return c;
    if (['en','es','pt','pt-PT','it','nl','ca','id','el','fr','fil','ms'].includes(lang))
      return c.normalize('NFD').replace(/\p{M}/gu,'').replace('Œ','O').replace('Æ','A');
    if (lang==='vi') return c.normalize('NFD').replace(/[\u0300\u0301\u0303\u0309\u0323]/g,'').normalize();
    if (lang==='ar') return c.replace(/[أإآٱ]/g,'ا');
    if (lang==='fa') return c.replace(/[أإآٱ]/g,'ا').replace('ئ','ی').replace('ؤ','و').replace(/[ةۀ]/g,'ه');
    if (lang==='he') return ({ך:'כ',ם:'מ',ן:'נ',ף:'פ',ץ:'צ'})[c]||c;
    if (lang==='ru') return c.replace('Ё','Е');
    if (lang==='tr') return c.replace('Â','A').replace('Û','U').replace('Î','İ');
    const alphabet=alphabets[lang];
    if (alphabet && !alphabet.includes(c)) {
      const plain=c.normalize('NFD').replace(/\p{M}/gu,'');
      if (alphabet.includes(plain)) return plain;
    }
    return c;
  }
  function letters(lang,input) {
    if (typeof input!=='string' || input.length>96 || !Object.hasOwn({...alphabets,...scripts},lang)) return [];
     
    if (lang==='uz') input=input.replace(/([og])['’‘ʼ`´ʻ]/gi,'$1ʻ');
     
    if (lang==='mr') input=input.replace(/र्\u200d/g,'ऱ्');
    let word=input.replace(/[\s'’‘ʼ`´׳״"·‧・\-‐‑\u200c]/gu,'').normalize().replaceAll('ß','ẞ');
     
    word=lang==='ka' ? word.toLowerCase() : word.toLocaleUpperCase(lang);
     
    if (lang==='tr') word=word.replaceAll('İ\u0307','İ');
    if (lang==='ja') word=word.replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
    if (lang==='nl') word=word.replaceAll('Ĳ','IJ');
    if (lang==='ro') word=word.replaceAll('Ş','Ș').replaceAll('Ţ','Ț');
    if (lang==='fa' || lang==='ur') word=word.replaceAll('ي','ی').replaceAll('ك','ک');
    if (['ar','he','fa','ur'].includes(lang)) word=word.replace(/\p{M}/gu,'');
    if (scripts[lang] && !scripts[lang].test(word)) return [];
    const guard=typeof Decent==='undefined' ? require('./decent.js') : Decent;
    const cells=lang==='uz' ? word.match(/[OG]ʻ|./gu) || [] : guard.cells(word,lang);
    return cells.every(c=>/^\p{L}[\p{M}\p{L}]*$/u.test(c) && c.length<=8 &&
      (scripts[lang] || [...alphabets[lang]].includes(key(lang,c)))) ? cells : [];
  }
  const han='一二三四五六七八九十百千人大小男女子老少父母兄弟姐妹家好手心耳目口舌牙毛身足鼻眼睛嘴笑哭吃喝走跑跳坐立站睡起看想找用做玩拿放打拍推拉送穿唱叫洗吹在有是我你他她它的了不也上下左右前中外高低快慢多冷早晚春夏秋冬日月星光明天地山水火土木石金雨雪冰河海沙浪湖江泉森林竹草花果茶菜瓜米豆肉蛋牛羊狗兔虎象鹿猴熊鼠蛇蝶桃李梅梨荷松柏香甜酸白青黑灰紫粉色彩亮暗夜午年期分秒今昨每次方正角平安公田村市城路街店屋房窗床桌椅杯碗筷瓶布衣帽鞋球船汽油行自巴空西南北世界新古生友同文字本故事音歌舞工力作真美可病院肚糖包葡萄莓蕉腐被鞭炮糕拜校狸狐枕微虹蝴原野池塘流洞井岸台港峰砂泥岩晴晨露季根枝杏茄玉菇奶狼豚蜜蜂尾羽哥叔朋班室客板主王情容希望勇敢再很都能把己就以去要出些才已知和';
  const chinese={zh:han+'猫狮长颈鸭苹饭面鸡条马铃饺门户时钟镜头柜发钥树云阳风朵红灯笼联烟龙东电车飞鸟鱼书画笔纸脑乐园听说读写见爱学宝贝蓝绿黄气脸脚轻软声热买卖钱进开关国这来还问动场队边远桥后叶卫铁银报网师圆虫医药点兴盐宽给过么们万辆厂机',
    'zh-TW':han+'貓獅長頸鴨蘋飯麵雞條馬鈴餃門戶時鐘鏡頭櫃發鑰樹雲陽風朵紅燈籠聯煙龍東電車飛鳥魚書畫筆紙腦樂園聽說讀寫見愛學寶貝藍綠黃氣臉腳輕軟聲熱買賣錢進開關國這來還問動場隊邊遠橋後葉衛鐵銀報網師圓蟲醫藥點興鹽寬給過麼們萬輛廠機'};
  function alternatives(lang,c) {
    if (chinese[lang]) return [...chinese[lang]];
    if (lang==='ja') return Array.from({length:86},(_,i)=>String.fromCharCode(0x3041+i)).concat('ー');
    if (lang==='ko') return Array.from({length:19},(_,i)=>String.fromCharCode(0xac00+i*588+(c.charCodeAt(0)-0xac00)%588));
     
    if (lang==='ml' && 'ൺൻർൽൾ'.includes(c)) return [...'ൺൻർൽൾ'];
    const [vowels,consonants]={
      th:['ะาำเแโใไๅ','กขคฆงจฉชซฌญฎฏฐฑฒณดตถทธนบปผฝพฟภมยรลวศษสหฬอฮ'],
      te:['అఆఇఈఉఊఋఎఏఐఒఓఔ','కఖగఘఙచఛజఝఞటఠడఢణతథదధనపఫబభమయరలవశషసహళ'],
      mr:['अआइईउऊएऐओऔ','कखगघचछजझटठडढणतथदधनपफबभमयरलवशसहळ'],
      ta:['அஆஇஈஉஊஎஏஐஒஓ','கசஞடணதநபமயரலவழளறன'],
      ml:['അആഇഈഉഊഎഏഐഒഓ','കഖഗഘചഛജഞടഡണതഥദധനപബഭമയരലവശഷസഹളഴറ'],
      kn:['ಅಆಇಈಉಊಎಏಐಒಓ','ಕಖಗಘಚಛಜಟಠಡಣತಥದಧನಪಬಭಮಯರಲವಶಷಸಹಳ'],
      gu:['અઆઇઈઉઊએઐઓઔ','કખગઘચછજઝટઠડઢણતથદધનપફબભમયરલવશસહળ'],
      pa:['ਅਆਇਈਉਊਏਐਓਔ','ਸਹਕਖਗਘਚਛਜਝਟਠਡਢਣਤਥਦਧਨਪਫਬਭਮਯਰਲਵੜ'],
      hi:['अआइईउऊऋएऐओऔऑऍ','कखगघङचछजझञटठडढणतथदधनपफबभमयरलवशषसह'],
      bn:['অআইঈউঊঋএঐওঔ','কখগঘঙচছজঝঞটঠডঢণতথদধনপফবভমযরলশষসহ']}[lang==='ne'?'hi':lang];
    const list=[...(vowels.includes(c[0])?vowels:consonants)];
     
    if (['ta','mr','ml','kn','gu','pa'].includes(lang) && c[0]===c[2] && /\p{M}/u.test(c[1])) return list.map(b=>b+c[1]+b+c.slice(3));
    return list.map(b=>b+c.slice(1));
  }
   
  function keyboard(lang,word,pool,random=Math.random,left=12) {
    if (alphabets[lang]) return [...alphabets[lang]];
    const guard=typeof Decent==='undefined' ? require('./decent.js') : Decent;
    const blocked=guard.compile(lang);
    const keys=[...new Set(word)];
    if (keys.some(c=>blocked([c]))) return [];
    const arrange=()=>{
      const width=Math.ceil(keys.length/Math.ceil(keys.length/9));
      return guard.arrange(keys,a=>guard.grid(a,width,blocked),random);
    };
    const shuffle=a=>{
      for (let i=a.length-1;i>0;i--) {
        const j=Math.floor(random()*(i+1));
        [a[i],a[j]]=[a[j],a[i]];
      }
      return a;
    };
    if (!pool) {
       
      const options=shuffle(keys.map(c=>shuffle(alternatives(lang,c).filter(k=>!blocked([k])))));
       
      const size=['ko','hi','ne','te','th','bn','ta','mr','ml','kn','gu','pa'].includes(lang)?Math.max(18,word.length*2):18;
      while (keys.length<size && options.some(a=>a.length)) {
        for (const a of options) {
          while (a.length && keys.includes(a.at(-1))) a.pop();
          if (a.length && keys.length<size) keys.push(a.pop());
        }
      }
       
       
      if (keys.length>=18) return arrange() || keyboard(lang,word,[],random,left);
      pool=fillers[lang];
    }
     
    const all=[...new Set([...Object.values(pool).filter(c=>typeof c==='string'),...fillers[lang]])];
    for (const c of shuffle(all)) if (keys.length<18 && !keys.includes(c) && !blocked([c])) keys.push(c);
    return arrange() || (left ? keyboard(lang,word,pool,random,left-1) : []);
  }
  function view(lang,word,guesses,show=false) {
    const keys=word.map(c=>key(lang,c)), missed=guesses.filter(c=>!keys.includes(c));
    const found=keys.map(c=>guesses.includes(c)), win=found.every(Boolean);
    const result=win ? 1 : missed.length>=6 ? 0 : null;
    return {missed,found,result,cells:word.map((c,i)=>found[i] || show || result!=null ? c : '')};
  }
   
  function levels(lang,{alphabet,groups}) {
    const words=groups.map(g=>g.words.map(w=>[...w].map(c=>alphabet[c.charCodeAt(0)-256])));
    const count=new Map(), units=w=>[...new Set(w.map(c=>key(lang,c)))];
    for (const w of words.flat()) for (const c of units(w)) count.set(c,(count.get(c)||0)+1);
     
    const score=w=>units(w).reduce((n,c)=>n+1+8/Math.sqrt(count.get(c)),0);
    return words.map(list=>{
      list.sort((a,b)=>score(a)-score(b) || a.length-b.length);
      return [0,1,2].map(i=>list.slice(Math.floor(i*list.length/3),Math.floor((i+1)*list.length/3)));
    });
  }
  function daily(groups,date) {
    const day=Date.parse(date+'T00:00:00Z')/86400000;
    const unique=new Map();
    groups.forEach((g,theme)=>g.forEach((list,level)=>list.forEach(word=>{
      unique.set(word.join(''),{theme,level,word});
    })));
    const cycle=[...unique.values()];
    let seed=1;
    for (let i=cycle.length-1;i>0;i--) {
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const j=Math.floor(seed/4294967296*(i+1));
      [cycle[i],cycle[j]]=[cycle[j],cycle[i]];
    }
    return cycle[(day%cycle.length+cycle.length)%cycle.length];  
  }
  function secret(lang,input) {
    if (typeof input!=='string' || input.length>96) return [];
    const text=lang==='uz' ? input.replace(/([og])['’‘ʼ`´ʻ]/gi,'$1ʻ') : input;
    const parts=text.trim().split(/[ \p{Zs}’'‘ʼ׳״·‧・‐‑-]+/u);
    if (parts.length>3 || parts.some(p=>!/^\p{L}[\p{L}\p{M}\u200c]*$/u.test(p))) return [];
    const cells=letters(lang,text);
    if (cells.length<2 || cells.length>12) return [];
    const guard=typeof Decent==='undefined' ? require('./decent.js') : Decent;
     
    const blocked=guard.typed(lang), bare=p=>letters(lang,p).map(c=>key(lang,c)).join('');
     
    if (!alphabets[lang] && cells.some(c=>guard.compile(lang)([c]))) return [];
    return [text,parts.map(bare).join(' '),parts.join(''),bare(parts.join(''))].some(blocked) ? [] : cells;
  }
   
  function move(r,m,hidden) {
    if (!r.turn) {
      const word=secret(r.lang,m);
      if (word.length<2 || word.length>12) return false;
      const keys=keyboard(r.lang,word);
      if (!keys.length) return false;
      hidden[0]=word;
      r.keyboard=keys;
      r.turn=1;
    } else {
      if (!r.keyboard.includes(m) || r.moves.includes(m)) return false;
      r.moves.push(m);
    }
    r.round=view(r.lang,hidden[0],r.moves);
    r.end=r.round.result;
    return true;
  }
  return {letters,secret,key,keyboard,view,levels,daily,move};
})();
if (typeof module!=='undefined') module.exports=Hangman;
(() => {
  const $=id=>document.getElementById(id);
  const {t,data,bank,friends:{21:retryText}}=JSON.parse($('cfg').textContent), lang=Soli.edition;
  const theme=$('hm-theme'), level=$('opt'), keys=$('hm-keys'), word=$('hm-word');
  const input=$('hm-input'), form=$('hm-set'), parts=document.querySelectorAll('#hm-sketch .hm-part');
  const chooser=bank && wordThemes(bank,theme,index=>{
    theme.selectedIndex=index;
    theme.onchange();
  });
  let groups=bank?[]:Hangman.levels(lang,data);
  const storage='solicards-hangman-'+lang;
  let book={}, slot, answer, round, activeKeys, soloKeys;
   
  function load() {
    try {
      const saved=JSON.parse(Soli.store.getItem(storage,true));
      if (saved && typeof saved==='object' && !Array.isArray(saved)) book=saved;
    } catch {}
  }
  function save() {
    if (slot.version===2) slot.done=Hangman.view(lang,answer,slot.guesses).result!=null;
    if (slot.day) book.daily=slot;
    else book.regular=slot;
    try { Soli.store.setItem(storage,JSON.stringify(book)); } catch {}
  }
  const count=s=>t.miss+' \u2066'+s.missed.length+' / 6\u2069';
  const why=s=>s.result?t.win:t.loss;
  const challenge=Soli.challenge(t,null,()=>({
    started:slot.guesses.length,resume:kept() && kept().guesses.length ? ()=>open(false) : null
  }));
  const keyOf=c=>Hangman.key(lang,c);
  function paint(s,guesses,alphabet,done) {
    round=s;
    keys.hidden=done;
    $('hm-end').hidden=!done;
    $('hm-count').querySelector('bdi').textContent=s.missed.length+' / 6';
    parts.forEach((g,i)=>g.setAttribute('opacity',Number(i<s.missed.length)));
    const last=guesses.at(-1);
    word.style.setProperty('--length',s.cells.length);
    word.replaceChildren(...s.cells.map((c,i)=>{
      const el=document.createElement('span');
      el.textContent=c;
      if (c && !s.found[i]) el.className='hm-missing';
      else if (c && keyOf(c)===last) el.className='hm-last';
      return el;
    }));
    fitLetters(word.children);
    $('hm-status').textContent=s.cells.map(c=>c || t.blank).join(', ')+'. '+count(s);
    if (!activeKeys || alphabet.length!==activeKeys.length || alphabet.some((c,i)=>activeKeys[i]!==c)) {
      activeKeys=alphabet;
      keys.style.setProperty('--cols',Math.ceil(alphabet.length/Math.ceil(alphabet.length/9)));
      keys.replaceChildren(...alphabet.map(c=>{
        const button=document.createElement('button');
        button.textContent=c;
        button.onclick=()=>{ if (button.getAttribute('aria-disabled')!=='true') guess(c); };
        return button;
      }));
      fitLetters(keys.children);
    }
    for (const b of keys.children) {
      const c=b.textContent, used=guesses.includes(c);
      b.disabled=!used && (done || (Friends.active && !Friends.mine));
      b.setAttribute('aria-disabled',String(used || b.disabled));
      if (used) b.setAttribute('aria-label',c+', '+(s.missed.includes(c)?t.wrong:t.hit));
      else b.removeAttribute('aria-label');
      b.className=used?s.missed.includes(c)?'hm-wrong':'hm-right':'';
      b.classList.toggle('hm-recent',last===c);
    }
  }
  function show() {
    const s=Hangman.view(lang,answer,slot.guesses);
    paint(s,slot.guesses,soloKeys,s.result!=null);
    if (s.result==null) return;
    Soli.told?.(s.result);
    if (slot.day) Soli.finish('hangman',slot.day);
    $('endh').textContent=why(s)+(slot.form?' · '+slot.form:'');
  }
  const mark=w=>w?.map(c=>[...c].map(x=>x.codePointAt(0).toString(16)).join('.')).join('-');
  function dailyPick(day,source=data) {
    const active=nearby(new Date(day+'T12:00:00'));
    return Hangman.daily(groups.map((group,i)=>{
      const season=source.groups[i].season;
      return !season || active.includes(season) ? group : [];
    }),day);
  }
  function draw(themeId,levelId) {
    const old=book.regular;
    const previous=mark(groups[old?.theme]?.[old?.level]?.[old?.index]);
    const today=book.daily?.day===Soli.dealDate()?mark(dailyPick(book.daily.day).word):null;
    if (!book.played || typeof book.played!=='object' || Array.isArray(book.played)) book.played={};
    const history=book.played;
    const seen=new Set(Array.isArray(history[levelId])?history[levelId]:[]);
    if (old?.level===levelId && previous) seen.add(previous);
    const manual=old && (old.theme!==themeId || old.level!==levelId);
     
    for (let n=0;n<=groups.length;n++) {
      const theme=(themeId+n)%groups.length, list=groups[theme][levelId];
      const available=list.filter(w=>mark(w)!==today && mark(w)!==previous);
      let choices=available.filter(w=>!seen.has(mark(w)));
      if (!choices.length && (manual || n===groups.length)) {
        if (manual) for (const w of list) seen.delete(mark(w));
        else seen.clear();
        choices=available;
      }
      if (!choices.length) continue;
      const pick=choices[Math.floor(Math.random()*choices.length)];
      seen.add(mark(pick));
      history[levelId]=[...seen];
      return {theme,level:levelId,index:list.indexOf(pick),guesses:[]};
    }
  }
   
  const themeIndex=s=>bank && s && !s.version?bank.oldMap[s.theme]:s?.theme;
  let request=0, stuck=false;
  async function fromBank(daily,fresh,token) {
    const day=Soli.dealDate(), number=Date.parse(day)/86400000;
    const old=daily?book.daily:book.regular;
    if (!fresh && (daily && wordVersion(day)===1 || old && (!daily || old.day===day) && !old.version)) {
      const legacy=await chooser.get(-1);
      if (token!==request || Friends.active) return;
      groups=Hangman.levels(lang,legacy);
      data.alphabet=legacy.alphabet;
      if (daily || groups[old.theme]?.[old.level]?.[old.index]) {
        open(daily,false,legacy);
        return;
      }
    }
    const resume=!fresh && old?.version===2 && (!daily || old.day===day);
    const count=data.groups.length;
    const start=resume?old.theme:daily?((number%count)+count)%count:theme.selectedIndex;
    const difficulty=resume?old.level:level.selectedIndex;
    const history=book.recent?? (book.recent ={});
    if (book.regular?.mark && !book.regular.version) history[book.regular.mark]=number;
    const ahead=index=>(index-number%count+count)%count;
    let oldest, pick;
    for (let step=0;step<count && !pick;step++) {
      const index=(start+step)%count;
      const list=await chooser.get(index);
      if (token!==request || Friends.active) return;
      const cycle=Math.floor(number/count);
      const dailyAt=n=>((n%list.length)+list.length)%list.length;
      const choices=list.map(([cells,hint,grade,form],i)=>({
        version:2,theme:index,level:grade-1,index:i,
        mark:mark(cells),cells,hint,form,guesses:[]
      }));
      if (resume) pick=choices.find(e=>e.mark===old.mark);
      if (daily) pick?? (pick =choices[dailyAt(cycle)]);
      if (pick) break;
       
      const offset=ahead(index);
      const reserved=offset<14?dailyAt(Math.floor((number+offset)/count)):-1;
      const pool=choices.filter(e=>e.level===difficulty && e.index!==reserved && e.mark!==book.regular?.mark);
      const available=pool.filter(e=>!(history[e.mark]>number-14));
      if (available.length) pick=available[Math.floor(Math.random()*available.length)];
      for (const e of pool) if (!oldest || history[e.mark]<history[oldest.mark]) oldest=e;
    }
    pick?? (pick =oldest);
    const {cells,hint,...chosen}=pick;
    slot=chosen;
    if (daily) slot.day=day;
    if (resume && old.mark===slot.mark && Array.isArray(old.guesses)) slot.guesses=old.guesses;
    answer=cells;
    history[slot.mark]=number;
    for (const id of Object.keys(history)) if (history[id]<=number-14) delete history[id];
    $('hm-hint').textContent=hint;
    finishOpen(daily,daily?day:null);
  }
  function open(daily,fresh=false,legacy) {
    const token=++request;
    load();
    if (bank && !legacy) {
      if (!daily && slot?.day) {
        theme.selectedIndex=themeIndex(book.regular)??0;
        level.selectedIndex=book.regular?.level??0;
      }
      return fromBank(daily,fresh,token).catch(()=>{
        if (token!==request || Friends.active) return;
        if (slot) { theme.selectedIndex=themeIndex(slot); level.selectedIndex=slot.level; }
        else if (!fresh && (daily || book.regular)) {
           
          const retry=document.createElement('button');
          retry.textContent=retryText; retry.onclick=()=>open(daily);
          $('hm-hint').replaceChildren(retry); stuck=true;
        }
        else if (!fresh || theme.selectedIndex!==0) { theme.selectedIndex=0; open(false,true); }
      });
    }
    if (bank) $('hm-hint').textContent='';
    const old=book.regular;
    if (old && !old.version && (![old.theme,old.level,old.index].every(Number.isInteger) ||
        !groups[old.theme]?.[old.level]?.[old.index])) delete book.regular;
    const day=daily?Soli.dealDate():null;
    $('endh').textContent='';
    if (daily) {
      const pick=dailyPick(day,legacy);
      slot={...book.daily,day,theme:pick.theme,level:pick.level};
      if (book.daily?.day!==day || book.daily.theme!==pick.theme || book.daily.level!==pick.level) slot.guesses=[];
      answer=pick.word;
    } else {
      if (slot?.day) {
        theme.selectedIndex=book.regular?.theme??0;
        level.selectedIndex=book.regular?.level??0;
      }
      const themeId=theme.selectedIndex, difficulty=level.selectedIndex;
      if (fresh || !groups[book.regular?.theme]?.[book.regular?.level]?.[book.regular?.index]) {
        book.regular=draw(themeId,difficulty);
      }
      slot=book.regular;
      answer=groups[slot.theme][slot.level][slot.index];
    }
    finishOpen(daily,day);
  }
  function finishOpen(daily,day) {
    Soli.round?.(slot.guesses.length);
    $('endh').textContent='';
    if (!Array.isArray(slot.guesses) || slot.mark!==mark(answer)) slot.guesses=[];
    slot.mark=mark(answer);
    if (bank) chooser.show(slot.version?slot.theme:bank.oldMap[slot.theme],slot.version?undefined:bank.oldNames[slot.theme],daily);
    else theme.selectedIndex=slot.theme;
    level.selectedIndex=slot.level;
    theme.disabled=level.disabled=daily;
    $('day').setAttribute('aria-pressed',String(daily));
    const url=new URL(location.href);
    if (url.searchParams.has('daily')!==daily) {
      if (daily) url.searchParams.set('daily',''); else url.searchParams.delete('daily');
      history.replaceState(history.state,'',url);
    }
    challenge(day);
     
    let seed=day?Date.parse(day)/86400000:slot.index+1;
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
     
    soloKeys=Hangman.keyboard(lang,answer,slot.version?undefined:data.alphabet,random);
    slot.guesses=[...new Set(slot.guesses.filter(c=>soloKeys.includes(c)))];
    save();
    show();
  }
  let waiting=[];
  function guess(c) {
    if (!activeKeys?.includes(c) || round.result!=null || form.hidden===false) return;
    if (Friends.active) {
      if (Friends.mine) Friends.play(c);
       
      else if (Friends.pending && !waiting.includes(c)) waiting.push(c);
      return;
    }
    if (!slot || slot.guesses.includes(c)) return;
     
    load();
    const latest=slot.day?book.daily:book.regular;
    if (latest && latest!==slot) {
      if (latest.day!==slot.day || latest.mark!==slot.mark || !Array.isArray(latest.guesses))
        return open(!!slot.day);
      if (latest.guesses.length!==slot.guesses.length || latest.guesses.some((k,i)=>k!==slot.guesses[i])) {
        slot.guesses=latest.guesses;
        if (slot.guesses.includes(c) || Hangman.view(lang,answer,slot.guesses).result!=null) return show();
      }
    }
    Soli.played();
    slot.guesses.push(c);
    save();
    show();
  }
  document.addEventListener('keydown',e=>{
    if (e.ctrlKey || e.metaKey || (e.altKey && !/^(Mac|iP)/.test(navigator.platform)) || e.isComposing ||
        e.target.matches('input,textarea,select') || document.querySelector('dialog[open]')) return;
    const typed=Hangman.letters(lang,e.key);
    if (typed.length===1) {
       
      if (!e.repeat && !['hi','ne','te','th','bn','ta','mr','ml','kn','gu','pa'].includes(lang)) guess(keyOf(typed[0]));
    }
  });
   
  function kept() {
    const old=book.regular;
    if (old?.version===2) return old.done?null:old;
    if (!Array.isArray(old?.guesses) || !/^[\da-f]{2,5}([.-][\da-f]{2,5})*$/.test(old.mark)) return null;
    const w=old.mark.split('-').map(c=>String.fromCodePoint(...c.split('.').map(x=>parseInt(x,16))));
    const there=!groups.length || mark(groups[old.theme]?.[old.level]?.[old.index])===old.mark;
    return there && Hangman.view(lang,w,old.guesses).result==null && old;
  }
  function again() {
    load();
    const old=kept();
    open(false,!slot.day || !(old && (old.guesses.length || old.mark!==slot.mark)));
  }
  $('day').onclick=()=>open(slot?.day!==Soli.dealDate());
  $('new').onclick=theme.onchange=level.onchange=()=>{
    if (!slot) return stuck?open(false,true):undefined;
    if (slot.day) return again();
    const next=()=>{ load(); open(false,true); };
    if (round.result!=null || !slot.guesses.length) next();
    else Soli.confirmNew(t,next,'',()=>{ theme.selectedIndex=themeIndex(slot); level.selectedIndex=slot.level; });
  };
  $('endgo').onclick=again;
  if ($('hm-print')) $('hm-print').onclick=()=>window.print();
  const valid=()=>Hangman.secret(lang,input.value).length>0;
  input.oninput=()=>{
    const ok=valid();
    form.querySelector('button').disabled=!ok;
    $('hm-error').hidden=ok || !input.value;
    if ($('hm-error').hidden) input.removeAttribute('aria-describedby');
    else input.setAttribute('aria-describedby','hm-error');
    input.setAttribute('aria-invalid',String(!$('hm-error').hidden));
  };
  const reveal=$('hm-show');
  reveal.onchange=()=>input.classList.toggle('hm-masked',Friends.local && !reveal.checked);
  function clearSecret() {
    input.value='';
    input.oninput();
    input.blur();
  }
  form.onsubmit=e=>{
    e.preventDefault();
    if (!Friends.mine || !valid()) return;
    Friends.play(input.value);
  };
  function together(s,r) {
    request++;
    if (bank) $('hm-hint').textContent='';
    challenge('');
    $('hm-reveal').hidden=!Friends.local;
    reveal.checked=false;
    reveal.onchange();
    const setting=!r.round;
    form.hidden=!setting || !Friends.mine || r.end!=null;
     
    if (form.hidden && input.value) clearSecret();
    $('hm-count').hidden=word.hidden=keys.hidden=setting;
    $('hm-end').hidden=r.end==null;
    if (setting) {
      $('endh').textContent='';
      $('hm-status').textContent='';
      keys.replaceChildren();
      activeKeys=null;
      word.replaceChildren();
      parts.forEach(g=>g.setAttribute('opacity',0));
    } else paint(s,r.moves,r.keyboard,r.end!=null);
    waiting=setting || r.end!=null ? [] : waiting.filter(c=>!r.moves.includes(c));
    if (waiting.length) queueMicrotask(()=>{ if (Friends.mine && waiting.length) Friends.play(waiting.shift()); });
  }
  const roles=[t.secret,t.guess];
  Friends.mount(Hangman,{},together,()=>'',roles,
    (r,{done,seat,local,can})=>done?r.reason?'':why(r.round):!can || !r.round && (local || seat===r.turn)?'':local || seat===r.turn?roles[r.turn]:t.waiting,
    count);
  Friends.solo(()=>open(new URLSearchParams(location.search).has('daily')));
})();
