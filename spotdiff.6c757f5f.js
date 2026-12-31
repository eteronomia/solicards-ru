const SpotArt = [
  {"land":"NL","first":false,"title":"The Bedroom","year":"1889","museum":"Art Institute of Chicago","url":"https://www.artic.edu/artworks/28560","spots":[[89,28,11],[55,21,17],[145,15,11],[249,31,17],[119,80,15],[170,95,15],[224,114,16]],"level":0},
  {"land":"FR","first":true,"title":"Rue de Paris, temps de pluie","year":"1877","museum":"Art Institute of Chicago","url":"https://commons.wikimedia.org/?curid=21909139","spots":[[24,80,13],[91,50,13],[119,124,13],[182,70,12],[209,53,12],[255,20,13],[271,146,13]],"level":1},
  {"land":"ES","first":true,"title":"El quitasol","year":"1777","museum":"Museo del Prado","url":"https://commons.wikimedia.org/?curid=23211977","spots":[[53,117,14],[89,50,13],[119,123,13],[123,174,13],[166,158,13],[220,58,13],[266,130,14]],"level":1},
  {"land":"BE","first":true,"title":"Children’s Games","year":"1560","museum":"Kunsthistorisches Museum","url":"https://commons.wikimedia.org/?curid=4310484","spots":[[146,28,13],[60,63,13],[110,117,13],[238,112,13],[162,166,13],[63,149,13],[200,94,13]],"level":1},
  {"land":"BR","first":true,"title":"O violeiro","year":"1899","museum":"Pinacoteca de São Paulo","url":"https://commons.wikimedia.org/?curid=21938757","spots":[[51,54,13],[102,108,13],[163,57,13],[190,126,13],[228,57,14],[246,148,13],[68,170,13]],"level":1},
  {"land":"KR","first":true,"title":"평양감사향연도","year":"1700s","museum":"National Museum of Korea","url":"https://commons.wikimedia.org/?curid=25653842","spots":[[44,63,13],[81,48,13],[108,84,13],[95,143,13],[182,130,13],[239,54,13],[251,164,13]],"level":1},
  {"land":"CH","first":true,"title":"Das Schulexamen","year":"1862","museum":"Kunstmuseum Bern","url":"https://commons.wikimedia.org/?curid=4294884","spots":[[36,133,11],[67,63,11],[114,91,12],[146,116,11],[194,63,11],[216,135,11],[266,98,11]],"level":2},
  {"land":"DE","first":true,"title":"Promenade","year":"1913","museum":"Lenbachhaus","url":"https://commons.wikimedia.org/?curid=29848260","spots":[[52,65,15],[91,108,15],[112,56,15],[136,162,15],[165,83,16],[213,53,15],[252,150,15]],"level":0},
  {"land":"RU","first":true,"title":"Масленица","year":"1916","museum":"State Russian Museum","url":"https://commons.wikimedia.org/?curid=21854312","spots":[[32,102,15],[69,47,16],[106,154,15],[137,132,15],[177,42,16],[209,156,15],[252,110,15]],"level":0},
  {"land":"PL","first":true,"title":"Bociany","year":"1900","museum":"National Museum in Warsaw","url":"https://commons.wikimedia.org/?curid=70712051","spots":[[36,94,15],[72,30,15],[119,162,15],[155,128,15],[204,89,15],[252,119,15],[146,16,12]],"level":0},
  {"land":"AU","first":true,"title":"Bourke Street","year":"1885","museum":"National Gallery of Australia","url":"https://commons.wikimedia.org/?curid=99750952","spots":[[14,78,10],[76,60,13],[71,135,13],[152,148,13],[192,70,14],[226,102,13],[263,156,14]],"level":1},
  {"land":"DK","first":true,"title":"Midsummer’s Eve Bonfire on Skagen’s Beach","year":"1906","museum":"Skagens Museum","url":"https://commons.wikimedia.org/?curid=35246855","spots":[[37,90,11],[98,46,16],[85,151,12],[143,117,12],[194,80,11],[224,123,12],[268,72,12]],"level":2},
  {"land":"FI","first":true,"title":"Pariisin Luxembourgin puistossa","year":"1887","museum":"Ateneum","url":"https://commons.wikimedia.org/?curid=47993767","spots":[[40,142,13],[66,78,13],[115,116,14],[142,167,14],[195,107,14],[243,45,13],[256,124,13]],"level":1},
  {"land":"ID","first":true,"title":"View of Dieng Plateau","year":"1872","museum":"Commons","url":"https://commons.wikimedia.org/?curid=127173449","spots":[[46,65,12],[79,136,11],[124,96,11],[169,45,11],[176,149,11],[213,104,11],[252,85,12]],"level":2},
  {"land":"CN","first":true,"title":"Bianjing city gate","year":"1100s","museum":"Palace Museum","url":"https://commons.wikimedia.org/?curid=5446325","spots":[[40,111,11],[80,53,11],[100,130,11],[146,86,11],[178,137,12],[235,62,11],[261,123,11]],"level":2},
  {"land":"MX","first":true,"title":"Valle de México","year":"1877","museum":"Museo Nacional de Arte","url":"https://commons.wikimedia.org/?curid=167690123","spots":[[45,68,12],[95,108,11],[124,44,12],[77,160,11],[166,89,11],[218,126,11],[259,166,11]],"level":2},
  {"land":"IT","first":true,"title":"A Regatta on the Grand Canal","year":"1733-34","museum":"Royal Collection","url":"https://commons.wikimedia.org/?curid=92099257","spots":[[30,80,13],[82,120,13],[123,181,13],[153,56,14],[184,146,13],[235,89,13],[262,149,13]],"level":1},
  {"land":"NL","first":true,"title":"Winter Landscape with Skaters","year":"1608","museum":"Rijksmuseum","url":"https://commons.wikimedia.org/?curid=15883100","spots":[[34,107,15],[68,141,15],[108,55,15],[136,158,15],[165,104,15],[213,151,15],[254,120,15]],"level":0},
  {"land":"TR","first":true,"title":"View of Constantinople from Eyüp","year":"1857","museum":"Commons","url":"https://commons.wikimedia.org/?curid=29970011","spots":[[38,123,11],[72,164,12],[84,90,12],[147,142,12],[195,102,12],[230,154,12],[265,99,12]],"level":2},
  {"land":"SE","first":true,"title":"Namnsdag på härbret","year":"1898","museum":"Nationalmuseum","url":"https://commons.wikimedia.org/?curid=63072","spots":[[22,40,13],[39,116,13],[86,131,13],[138,66,13],[178,121,13],[217,44,13],[264,151,14]],"level":1},
  {"land":"GB","first":true,"title":"Ramsgate Sands","year":"1854","museum":"Royal Collection","url":"https://commons.wikimedia.org/?curid=7419607","spots":[[43,58,11],[62,138,11],[101,55,12],[158,136,11],[180,74,12],[218,56,11],[240,153,11]],"level":2},
  {"land":"UA","first":true,"title":"Жнива в Україні","year":"1896","museum":"Commons","url":"https://commons.wikimedia.org/?curid=3230297","spots":[[46,88,15],[86,114,15],[129,45,16],[156,132,15],[171,65,15],[235,104,15],[256,166,15]],"level":0},
  {"land":"KZ","first":true,"title":"Rich Nomads","year":"1880s","museum":"Central State Museum of the Republic of Kazakhstan","url":"https://commons.wikimedia.org/?curid=157180726","spots":[[21,108,15],[81,53,15],[91,140,15],[135,118,15],[183,83,15],[222,123,15],[262,48,15]],"level":0},
  {"land":"AZ","first":true,"title":"Elephant","year":"1915","museum":"National Library of Azerbaijan","url":"https://commons.wikimedia.org/?curid=52803775","spots":[[69,78,13],[92,129,13],[121,37,13],[130,101,13],[167,167,13],[188,78,13],[244,126,14]],"level":1},
  {"land":"JP","first":true,"title":"駿州江尻","year":"c. 1830","museum":"Commons","url":"https://commons.wikimedia.org/?curid=313195","spots":[[44,75,15],[49,145,15],[104,57,15],[122,144,15],[178,111,15],[224,128,15],[260,61,16]],"level":0},
  {"land":"PT","first":true,"title":"Volta do mercado","year":"1886","museum":"Museu do Chiado","url":"https://commons.wikimedia.org/?curid=15706397","spots":[[26,104,15],[71,147,15],[110,86,15],[143,43,15],[188,106,12],[211,83,12],[257,147,15]],"level":0},
  {"land":"AR","first":true,"title":"Los capataces","year":"1861","museum":"Commons","url":"https://commons.wikimedia.org/?curid=147736512","spots":[[40,68,12],[75,147,11],[99,114,11],[144,42,12],[163,120,11],[229,124,11],[258,61,12]],"level":2},
  {"land":"BG","first":true,"title":"Сватба в Момчиловци","year":"1885","museum":"Commons","url":"https://commons.wikimedia.org/?curid=5774088","spots":[[68,43,11],[73,145,11],[109,114,11],[158,61,12],[187,121,12],[213,76,11],[265,161,12]],"level":2},
  {"land":"IL","first":true,"title":"Market at Jaffa","year":"1877","museum":"Najd Collection","url":"https://commons.wikimedia.org/?curid=3779591","spots":[[35,60,11],[84,141,11],[113,82,11],[149,38,11],[173,143,12],[229,83,11],[266,58,11]],"level":2},
  {"land":"IN","first":true,"title":"Old Court House and Writers Building","year":"1786","museum":"Commons","url":"https://commons.wikimedia.org/?curid=9071199","spots":[[50,159,11],[77,78,12],[110,132,11],[162,108,11],[196,169,11],[225,63,11],[264,131,11]],"level":2},
  {"land":"LT","first":true,"title":"Bridges","year":"1904-05","museum":"Commons","url":"https://commons.wikimedia.org/?curid=18576521","spots":[[36,56,13],[63,143,13],[103,87,13],[154,133,13],[188,52,13],[212,109,14],[248,152,13]],"level":1},
  {"land":"LV","first":true,"title":"Italian Landscape","year":"1915","museum":"Private collection","url":"https://commons.wikimedia.org/?curid=15359677","spots":[[53,41,13],[79,131,13],[125,89,13],[174,161,13],[198,71,14],[241,115,13],[258,160,13]],"level":1},
  {"land":"PH","first":true,"title":"Tampuhan","year":"1895","museum":"Commons","url":"https://commons.wikimedia.org/?curid=9842066","spots":[[35,84,13],[38,161,13],[94,37,13],[124,123,13],[168,92,13],[179,156,13],[242,57,13]],"level":1},
  {"land":"SI","first":true,"title":"Sejalec","year":"1907","museum":"Moderna galerija","url":"https://commons.wikimedia.org/?curid=327835","spots":[[47,101,13],[87,48,13],[107,145,13],[145,95,13],[174,165,13],[220,58,13],[262,127,13]],"level":1},
  {"land":"SK","first":true,"title":"At the Iron Gate","year":"≤1919","museum":"Private collection, Budapest","url":"https://commons.wikimedia.org/?curid=17468014","spots":[[45,76,13],[72,124,13],[117,163,13],[128,93,14],[171,46,13],[222,93,13],[237,163,13]],"level":1},
  {"land":"TH","first":true,"title":"View of Bangkok","year":"1828","museum":"Commons","url":"https://commons.wikimedia.org/?curid=160244063","spots":[[37,136,13],[93,87,13],[136,145,13],[145,59,14],[203,139,13],[225,84,14],[258,169,13]],"level":1},
  {"land":"US","first":true,"title":"Tennis at Newport","year":"1919","museum":"Metropolitan Museum of Art","url":"https://commons.wikimedia.org/?curid=9027417","spots":[[37,149,11],[63,65,11],[96,117,11],[135,87,11],[177,140,11],[212,50,17],[243,117,11]],"level":2},
  {"land":"AT","first":true,"title":"Kinder armer Eltern","year":"1857","museum":"Belvedere","url":"https://commons.wikimedia.org/?curid=74314302","spots":[[42,52,11],[55,134,11],[86,41,12],[142,137,11],[171,45,12],[197,145,11],[243,85,11]],"level":2},
  {"land":"RO","first":true,"title":"Care cu boi","year":"1893-1900","museum":"Commons","url":"https://commons.wikimedia.org/?curid=59589626","spots":[[46,41,15],[77,124,15],[113,79,15],[134,149,15],[165,103,15],[216,139,15],[245,65,15]],"level":0},
  {"land":"CZ","first":true,"title":"Večer v zahradě","year":"1907-09","museum":"Commons","url":"https://commons.wikimedia.org/?curid=3688463","spots":[[52,57,16],[77,143,12],[101,34,12],[131,108,11],[178,62,12],[199,160,11],[257,122,11]],"level":2},
  {"land":"GR","first":true,"title":"Κάλαντα","year":"1872","museum":"Private collection","url":"https://commons.wikimedia.org/?curid=4524991","spots":[[32,85,13],[62,31,13],[100,138,13],[132,103,13],[188,145,13],[210,52,13],[246,93,13]],"level":1},
  {"land":"HU","first":true,"title":"Majális","year":"1873","museum":"Hungarian National Gallery","url":"https://commons.wikimedia.org/?curid=5460204","spots":[[55,80,16],[73,147,15],[127,111,15],[165,83,15],[183,147,15],[220,110,15],[250,45,15]],"level":0},
  {"land":"TW","first":true,"title":"淡水夕照","year":"≤1947","museum":"Commons","url":"https://commons.wikimedia.org/?curid=53658643","spots":[[40,88,15],[100,161,15],[106,62,15],[157,125,15],[184,43,15],[214,104,15],[243,150,15]],"level":0},
  {"land":"GE","first":true,"title":"Train in Kakhetia","year":"1895-1918","museum":"Art Museum of Georgia","url":"https://commons.wikimedia.org/?curid=10393601","spots":[[28,91,11],[84,34,11],[108,160,11],[157,105,11],[182,50,12],[210,146,11],[248,101,12]],"level":2},
  {"land":"PK","first":true,"title":"An Open-Air Restaurant, Lahore","year":"c. 1889","museum":"Private collection","url":"https://commons.wikimedia.org/?curid=7386954","spots":[[33,47,15],[62,159,16],[103,64,15],[130,134,15],[189,76,15],[213,171,15],[264,119,15]],"level":0},
  {"land":"IR","first":true,"title":"The Baghdadi Goldsmith","year":"1901","museum":"Islamic Consultative Assembly Museum of Iran","url":"https://commons.wikimedia.org/?curid=20105606","spots":[[35,113,11],[70,65,11],[97,145,11],[128,98,11],[182,126,12],[201,72,12],[252,121,11]],"level":2},
  {"land":"BD","first":true,"title":"Meeting at the Staircase","year":"1920-25","museum":"National Gallery of Modern Art","url":"https://commons.wikimedia.org/?curid=22496225","spots":[[46,40,13],[65,117,14],[110,65,13],[142,153,13],[172,102,13],[218,53,13],[247,147,13]],"level":1},
  {"land":"AL","first":true,"title":"Skódra","year":"1851","museum":"Commons","url":"https://commons.wikimedia.org/?curid=66474848","spots":[[58,57,15],[65,155,15],[97,108,15],[145,127,15],[177,55,15],[215,148,15],[260,113,15]],"level":0},
  {"land":"NO","first":true,"title":"Watermill","year":"1892","museum":"Commons","url":"https://commons.wikimedia.org/?curid=127998098","spots":[[27,39,12],[76,117,11],[114,49,12],[142,158,11],[191,65,11],[243,131,12],[255,36,11]],"level":2},
  {"land":"EE","first":true,"title":"Teel Viljandist Tartusse","year":"1915-16","museum":"Art Museum of Estonia","url":"https://commons.wikimedia.org/?curid=61409431","spots":[[42,90,15],[70,46,15],[97,143,15],[143,95,15],[164,156,15],[219,51,15],[249,112,15]],"level":0},
  {"land":"MY","first":true,"title":"View of Penang with Mount Erskine and George Town","year":"c. 1814-19","museum":"Asian Civilisations Museum","url":"https://commons.wikimedia.org/?curid=138693619","spots":[[33,41,12],[48,122,11],[116,146,11],[131,86,11],[178,43,12],[214,128,11],[254,87,11]],"level":2},
  {"land":"EG","first":true,"title":"The Carpet Bazaar, Cairo","year":"1843","museum":"Bristol City Museum & Art Gallery","url":"https://commons.wikimedia.org/?curid=164610959","spots":[[34,139,13],[74,54,13],[123,104,13],[155,150,13],[206,66,14],[225,128,13],[260,157,13]],"level":1},
  {"land":"IS","first":true,"title":"Þingvellir","year":"1900","museum":"National Gallery of Iceland","url":"https://commons.wikimedia.org/?curid=6839477","spots":[[48,111,16],[72,43,16],[102,136,15],[117,79,15],[162,132,15],[206,42,16],[254,116,15]],"level":0},
  {"land":"NP","first":true,"title":"Kumari Jatra","year":"1850-63","museum":"British Library","url":"https://commons.wikimedia.org/?curid=31453724","spots":[[34,96,15],[59,137,15],[90,64,15],[133,114,15],[174,33,16],[213,98,15],[255,147,15]],"level":0},
  {"land":"MK","first":true,"title":"Akhirida","year":"1848","museum":"Houghton Library","url":"https://commons.wikimedia.org/?curid=119146077","spots":[[40,106,15],[76,60,16],[99,156,15],[157,78,15],[186,154,15],[222,113,15],[262,46,16]],"level":0},
  {"land":"UZ","first":true,"title":"Самарканд","year":"1869","museum":"Serpukhov Historical-Art Museum","url":"https://commons.wikimedia.org/?curid=48866985","spots":[[21,71,12],[54,134,11],[101,55,11],[137,117,11],[175,79,11],[202,157,11],[254,92,12]],"level":2},
  {"land":"VN","first":true,"title":"Une rive du fleuve de Saïgon","year":"1860","museum":"Commons","url":"https://commons.wikimedia.org/?curid=74042839","spots":[[29,97,15],[62,147,15],[102,43,15],[134,120,15],[164,162,15],[218,78,15],[244,151,15]],"level":0},
  {"land":"TZ","first":true,"title":"Kilimanjaro","year":"1889 / 1899","museum":"Commons","url":"https://commons.wikimedia.org/?curid=131044550","spots":[[36,138,15],[72,75,15],[101,126,15],[129,30,15],[171,138,15],[222,80,15],[257,148,15]],"level":0},
  {"land":"RS","first":true,"title":"Šid under Snow","year":"1935","museum":"Spomen-zbirka","url":"https://commons.wikimedia.org/?curid=53685907","spots":[[39,66,13],[51,140,13],[97,51,13],[130,131,13],[170,81,13],[201,165,13],[259,115,13]],"level":1},
  {"land":"HR","first":true,"title":"On the coast by Vinodolski","year":"≤1930","museum":"Private collection","url":"https://commons.wikimedia.org/?curid=76667198","spots":[[34,36,12],[56,134,11],[112,98,11],[164,34,12],[178,147,11],[228,62,11],[251,161,11]],"level":2}
];

const Spot = (() => {
   
  const radius = r => r+3;
  function hit(art,x,y) {
    return art.spots.findIndex(([a,b,r])=>Math.hypot(x-a,y-b)<=radius(r));
  }
  function first(lands,language,country) {
    const region = language.match(/-([A-Z]{2})$/)?.[1];
    for (const land of [region,country,...lands]) {
      if (!lands.includes(land)) continue;
      const i = SpotArt.findIndex(art=>art.land===land && art.first);
      if (i!==-1) return i;
    }
    return 0;
  }
  function today(day) {
    const index = Math.floor(Date.parse(day)/86400000);
    return (index%SpotArt.length+SpotArt.length)%SpotArt.length;
  }

   
   
  function clean(left,right,x,y,w) {
    const source = left.getImageData(x,y,w,w), edit = right.getImageData(x,y,w,w);
    const a = new Uint32Array(source.data.buffer), b = new Uint32Array(edit.data.buffer);
    const seen = new Uint8Array(a.length), queue = new Uint16Array(a.length);
    const steps = [-w-1,-w,-w+1,-1,1,w-1,w,w+1];
    let best = 0, size = 0, total = 0;
    for (let i=0;i<a.length;i++) {
      if (seen[i] || a[i]===b[i]) continue;
      const start = total;
      queue[total++] = i;
      seen[i] = 1;
      for (let j=start;j<total;j++) {
        for (const step of steps) {
          const p = queue[j]+step;
          if (seen[p] || a[p]===b[p]) continue;
          seen[p] = 1;
          queue[total++] = p;
        }
      }
      if (total-start>size) {
        size = total-start;
        best = start;
      }
    }
    if (size===total) return;
    for (let i=best;i<best+size;i++) a[queue[i]] = b[queue[i]];
    right.putImageData(source,x,y);
  }

   
   
  function draw(art,[scene,strip],canvases) {
    const [left,right] = canvases.map(el=>el.getContext('2d'));
    left.drawImage(scene,0,0);
    right.drawImage(canvases[0],0,0);
    const tile = document.createElement('canvas');
    tile.width = tile.height = 128;
    const c = tile.getContext('2d');
    const fade = c.createRadialGradient(64,64,53,64,64,63);
    fade.addColorStop(0,'black');
    fade.addColorStop(1,'transparent');
    art.spots.forEach(([x,y,r],j)=>{
      c.globalCompositeOperation = 'copy';
      c.drawImage(strip,j*128,0,128,128,0,0,128,128);
      c.globalCompositeOperation = 'destination-in';
      c.fillStyle = fade;
      c.fillRect(0,0,128,128);
      right.drawImage(tile,4*(x-r),4*(y-r),8*r,8*r);
      clean(left,right,4*(x-r)-1,4*(y-r)-1,8*r+2);
    });
  }
  return {first,today,draw,hit,radius};
})();
(() => {
  const $ = id => document.getElementById(id);
  const t = JSON.parse($('cfg').textContent), key = 'solicards-spotdiff-v2-'+Soli.edition;
  const daily = Soli.challenge(t,'spotdiff',()=>({started:!!game, resume:book.regular?.start && !book.regular.end ? ()=>resume('') : null}));
  const panes = [...document.querySelectorAll('.pane')];
  const sheets = panes.map(p => p.firstElementChild);
  const canvases = sheets.map(s => s.firstElementChild);
  let book = {}, game, ready, penaltyTimer;
  try { book = JSON.parse(Soli.store.getItem(key)) || {}; } catch {}
  function save() {
    book[game.day ? 'daily' : 'regular'] = game;
    book.active = !!game.day;
    try { Soli.store.setItem(key,JSON.stringify(book)); } catch {}
  }
  const clock = s => Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
  function tick() {
    const elapsed = game.start ? Math.max(0,Math.floor(((game.left||Date.now())-game.start)/1000)) : 0;
    const time = game.time ?? elapsed + game.cost;
    Soli.write($('clock'),clock(time));
    return time;
  }
   
  function away(gone) {
    if (!game?.start || game.end) return;
    if (gone) { game.left || (game.left = Date.now()); save(); }
    else if (game.left) { game.start += Date.now()-game.left; delete game.left; }
  }
  addEventListener('pagehide',()=>away(true));
  const look = () => away(!ready || Soli.covered());
  addEventListener('pageshow',look);
  Soli.onCover(look);
  function fit() {
    const pair = $('pair');
    const space = Soli.height() - pair.getBoundingClientRect().top - scrollY - 8;
    const stacked = getComputedStyle(pair).flexDirection === 'column';
    pair.style.setProperty('--width',Math.max(stacked ? 300 : 400, Math.floor((space-8)*(stacked ? .75 : 3)))+'px');
  }
  const observer = new ResizeObserver(fit);
  for (const el of document.querySelectorAll('.head,.bar,.spot-line,#daily-line')) observer.observe(el);
  addEventListener('resize',fit);

   
   
  let scale = 1, dx = 0, dy = 0;
  const fingers = new Map();
  function transform(z,x,y) {
    scale = z;
    dx = Math.min(0,Math.max(1-z,x));
    dy = Math.min(0,Math.max(1-z,y));
    for (const sheet of sheets) sheet.style.transform =
      'translate('+dx*100+'%,'+dy*100+'%) scale('+z+')';
    $('resetZoom').textContent = z === 1 ? '2×' : '1×';
  }
  function reset() { fingers.clear(); transform(1,0,0); }
  $('resetZoom').onclick = () => {
    if (!ready) return open(game.id,game.day,game);
    if (scale === 1) transform(2,-.5,-.5); else reset();
  };
  function geometry() {
    const [a,b=a] = fingers.values();
    return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)};
  }
  for (const pane of panes) {
    pane.onpointerdown = e => {
      if (!ready || e.button !== 0 || fingers.size >= 2 || (fingers.size && ![...fingers.values()].some(p=>p.pane===pane))) return;
      pane.setPointerCapture(e.pointerId);
      fingers.set(e.pointerId,{pane,x:e.clientX,y:e.clientY});
      if (fingers.size === 2) for (const point of fingers.values()) point.moved = true;
    };
    pane.onpointermove = e => {
      const point = fingers.get(e.pointerId);
      if (!point || (!point.moved && Math.hypot(point.x-e.clientX,point.y-e.clientY)<6)) return;
      const before = geometry(), r = point.pane.getBoundingClientRect();
      Object.assign(point,{x:e.clientX,y:e.clientY,moved:true});
      const after = geometry();
      const z = before.d ? Math.min(4,Math.max(1,scale*after.d/before.d)) : scale;
      transform(z,(after.x-r.x)/r.width-((before.x-r.x)/r.width-dx)*z/scale,
        (after.y-r.y)/r.height-((before.y-r.y)/r.height-dy)*z/scale);
    };
    pane.onpointercancel = e => fingers.delete(e.pointerId);
    pane.onpointerup = e => {
      pane.onpointermove(e);
      const point = fingers.get(e.pointerId);
      fingers.delete(e.pointerId);
      if (!point || point.moved || game.end) return;
      const r = pane.firstElementChild.getBoundingClientRect();
      mark(Spot.hit(SpotArt[game.id],(e.clientX-r.left)*300/r.width,(e.clientY-r.top)*200/r.height));
    };
  }
  function paint() {
    const found = game.marks.filter(Boolean).length;
    Soli.write($('found'),found+' / 7');
    $('dots').replaceChildren();
    for (const sheet of sheets) sheet.querySelectorAll('i').forEach(el => el.remove());
    const art = SpotArt[game.id];
    art.spots.forEach(([x,y,r],i) => {
      const kind = game.marks[i] || (game.end ? 'miss' : '');
      const dot = document.createElement('i');
      dot.className = kind;
      $('dots').append(dot);
      if (!kind) return;
      for (const sheet of sheets) {
        const ring = document.createElement('i');
        ring.className = kind;
        ring.style.cssText = 'left:'+x/3+'%;top:'+y/2+'%;width:'+Spot.radius(r)/1.5+'%';
        sheet.append(ring);
      }
    });
    $('hint').disabled = $('reveal').disabled = !ready || game.end;
    $('resetZoom').disabled = !ready;
    $('spot-end').hidden = !game.end;
    if (game.end) {
      const hints = game.marks.filter(m=>m==='hinted').length;
      Soli.write($('spot-score'),(found-hints)+' / 7');
      Soli.write($('hints'),hints);
      $('missed').hidden = found===7;
      Soli.write($('missed').lastElementChild,7-found);
      $('spot-credit').textContent = [art.title,art.year,art.museum].join(' · ');
      $('spot-credit').href = art.url;
    }
    tick();
    fit();
  }
  function finish() {
    if (!ready || game.end) return;
    reset();
    game.end = true;
    if (game.marks.every(Boolean)) Soli.told?.(true);
    game.time = Math.max(game.start ? 1 : 0,tick());
    if (game.day && game.marks.every(Boolean)) daily(game.day,game.time);
    save();
    paint();
    $('spot-end').scrollIntoView({block:'nearest'});
  }
  function mark(i,hint=false) {
    if (!ready || game.end || game.marks[i]) return;
    Soli.played(hint);
    game.start || (game.start = Date.now());
    if (i < 0) {
      game.cost += 5;
      $('cost').hidden = false;
      clearTimeout(penaltyTimer);
      penaltyTimer = setTimeout(()=> $('cost').hidden = true,950);
    } else {
      game.marks[i] = hint ? 'hinted' : 'found';
      if (hint) reset();
      if (game.marks.every(Boolean)) return finish();
    }
    save();
    paint();
  }
  function load(id) {
    return ['', '-details'].map(suffix=>{
      const image = new Image();
      image.src = '/img/spotdiff/'+id+suffix+'.webp';
      return image;
    });
  }
  let ahead;
  function nextId() {
    if (game.day && book.regular?.start && !book.regular.end) return book.regular.id;
    let id = (game.id+1)%SpotArt.length;
    while (game.filtered && SpotArt[id].level !== SpotArt[game.id].level) id = (id+1)%SpotArt.length;
    return id;
  }
  async function open(id,day='',previous,filtered=false) {
    reset();
    ready = false;
    if (game) away(true);
    game = previous || {id, day, filtered, marks:Array(7).fill(''), cost:0, end:false};
    Soli.round?.(game.marks.includes('found') || game.cost);
    const current = game;
    const pair = $('pair');
    pair.dataset.scene = id;
    pair.setAttribute('aria-busy','true');
    $('cost').hidden = true;
    $('opt').value = SpotArt[id].level;
    $('opt').disabled = !!day;
    $('day').setAttribute('aria-pressed',!!day);
    daily(day,game.marks.every(Boolean) ? game.time : undefined);
    save();
    paint();
    const image = ahead?.id === id ? ahead.image : load(id);
    ahead = null;
    try {
      await Promise.all(image.map(part=>part.decode()));
    } catch {
      if (game !== current) return;
      pair.setAttribute('aria-busy','false');
      for (const canvas of canvases) canvas.getContext('2d').clearRect(0,0,1200,800);
      $('resetZoom').disabled = false;
      $('resetZoom').textContent = '↻';
      return;
    }
    if (game !== current) return;
    Spot.draw(SpotArt[id],image,canvases);
    ready = true;
    look();
    pair.setAttribute('aria-busy','false');
    paint();
    ahead = {id:nextId(),image:load(nextId())};
  }
  $('hint').onclick = () => mark(game.marks.indexOf(''),true);
  $('reveal').onclick = finish;
  function resume(day) {
    const last = day ? book.daily : book.regular;
    if (last?.day === day && SpotArt[last.id] && last.marks?.length===7 && (!day || last.id===Spot.today(day)))
      open(last.id,day,last);
    else open(day ? Spot.today(day) : Spot.first(t.lands,navigator.language,globalThis.soliCountry),day);
  }
  $('day').onclick = () => resume(game.day === Soli.dealDate() ? '' : Soli.dealDate());
  function replace(next) {
    if (game.start && !game.end && !game.day) Soli.confirmNew(t,next);
    else next();
  }
  $('opt').onchange = e => {
    const level = Number(e.target.value);
    e.target.value = SpotArt[game.id].level;
    replace(()=>open(SpotArt.findIndex(s=>s.level===level),'',null,true));
  };
  function next() {
    const id = nextId();
    replace(()=>{
      if (game.day && book.regular?.id===id && book.regular.start && !book.regular.end) resume('');
      else open(id,'',null,game.filtered);
      document.querySelector('.bar').scrollIntoView({block:'nearest'});
    });
  }
  $('new').onclick = $('again').onclick = next;
  const day = Soli.dealDate();
  resume(new URLSearchParams(location.search).has('daily') || (book.active && book.daily?.day===day) ? day : '');
  setInterval(()=>{ if (game.start && !game.end) tick(); },500);
})();
