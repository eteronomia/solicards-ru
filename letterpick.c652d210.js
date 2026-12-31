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
function letterPicker({normal,alphabet,groups},random,Decent,lang) {
  const blocked=Decent.compile(lang);
  const words=new Set(groups.flat());
  const pool=s=>s.all?alphabet:normal;
  const left=s=>[...pool(s)].filter(c=>!s.history.includes(c));
  function draw(s) {
    const last=s.history.at(-1);
    const choices=left(s);
    if(!choices.length) s.history=[];
     
     
    const available=choices.length?choices:[...pool(s)];
    const order=Decent.arrange(available,tail=>tail[0]===last ||
      blocked([...s.history,...tail]),()=>random(2**32)/2**32);
    let next=order?.[0];
    if(!next) {
      next=available.filter(c=>c!==last)[0];
      const used=Decent.arrange(s.history,a=>blocked([...a,next]));
      if(used)s.history=used;
    }
    s.history.push(next);
    s.until=s.seconds?Date.now()+1000*s.seconds:0;
  }
  function changeRows(s,index) {
    const candidates=groups[s.mode].filter(word=>!s.rows.includes(word));
    s.rows=s.rows.map((word,i)=>(index===undefined?!s.pins[i]:i===index && !s.pins[i])
      ?candidates.splice(random(candidates.length),1)[0]:word);
  }
  function fresh() {
    const s={all:false,mode:0,history:[],seconds:0,until:0,
      rows:groups[0].slice(0,5),pins:Array(5).fill(false)};
    draw(s);
    return s;
  }
  function valid(s) {
    const five=a=>Array.isArray(a)&&a.length===5;
    return s && typeof s.all==='boolean' && Number.isInteger(s.mode) && !!groups[s.mode] &&
      [0,30,60,90].includes(s.seconds) && Number.isSafeInteger(s.until) && s.until>=0 && s.until<=Date.now()+90000 &&
      Array.isArray(s.history) && s.history.length>0 && s.history.length<=alphabet.length &&
      new Set(s.history).size===s.history.length && s.history.every(c=>typeof c==='string' && c.length===1 && alphabet.includes(c)) &&
      !blocked(s.history) &&
      five(s.pins) && s.pins.every(p=>typeof p==='boolean') &&
      five(s.rows) && new Set(s.rows).size===5 && s.rows.every(w=>words.has(w));
  }
  return {fresh,valid,draw,changeRows,left};
}
if(typeof module!=='undefined')module.exports=letterPicker;
(function shared(random, game) {
  const $=id=>document.getElementById(id), t=JSON.parse($('cfg').textContent);
  const root=document.querySelector('.chance'), store=Soli.store, key='solicards-'+t.id+(t.id==='letterpick'||t.perEdition?'-'+Soli.edition:'');
  const still=matchMedia('(prefers-reduced-motion: reduce)');
  const read=k=>{try {return JSON.parse(store.getItem(k));} catch {}};
  const write=(k,v)=>{try {store.setItem(k,JSON.stringify(v));} catch {}};
  const look=()=>{const v=read('solicards-look');return v && typeof v==='object' && !Array.isArray(v)?v:{};};
  const sound=$('ch-sound'), full=$('ch-full'), share=$('ch-share'), go=$('go');
  sound.ariaPressed=String(look().sound===true);
  let audio,busy=false;
  function prepareSound(){
    if(sound.ariaPressed==='true') try {audio || (audio = new AudioContext());audio.resume();} catch {}
  }
  sound.onclick=()=>{
    const on=sound.ariaPressed!=='true';
    sound.ariaPressed=String(on);
    write('solicards-look',{...look(),sound:on});
  };
  function strike(hz,delay,duration,volume=.075) {
    if(!audio || sound.ariaPressed!=='true') return;
    const a=audio.currentTime+delay, osc=audio.createOscillator(), gain=audio.createGain();
    osc.type='triangle';osc.frequency.value=hz;
    gain.gain.setValueAtTime(volume,a);
    gain.gain.exponentialRampToValueAtTime(.0001,a+duration);
    osc.connect(gain).connect(audio.destination);osc.start(a);osc.stop(a+duration);
  }
  const expanded=()=>document.fullscreenElement || root.classList.contains('expanded');
  function mark(){full.ariaPressed=String(!!expanded());}
  document.addEventListener('fullscreenchange',mark);
  full.onclick=async()=>{
    if(document.fullscreenElement) return document.exitFullscreen();
    if(!expanded() && root.requestFullscreen) {
      try {await root.requestFullscreen();return;} catch {}
    }
    root.classList.toggle('expanded');mark();
  };
  function print(){ window.print(); }
  const int=(n,max,min=0)=>Number.isInteger(n)&&n>=min&&n<=max;
  function fit() {
     
    for(const box of [$('pieces'),$('kept')]) {
      const n=box?.childElementCount;
      if(!n || !box.clientWidth) continue;
      const w=box.clientWidth, h=box.clientHeight;
      let size=0,cols=1;
      for(let c=1;c<=n;c++) {
        const d=Math.min(w/c,h/Math.ceil(n/c));
        if(d>size){cols=c;size=d;}
      }
      const coin=t.id==='coin';
      const edge=Math.min(coin?280:158,Math.floor(size*(coin ? (n===1 ? .81 : .79) : .65)));
      const cell=Math.min(size,edge*(coin?1.27:1.55));
      const rows=Math.ceil(n/cols);
      [...box.children].forEach((el,i)=>{
        const row=Math.floor(i/cols), length=Math.min(cols,n-row*cols);
        const x=(i%cols-(length-1)/2)*cell, y=(row-(rows-1)/2)*cell;
        Object.assign(el.style,{fontSize:edge+'px',width:edge+'px',height:edge+'px',
          left:(w-edge)/2+x+'px',top:(h-edge)/2+y+'px'});
      });
    }
  }
  new ResizeObserver(fit).observe($('arena'));
  const api=game({$,t,random,strike,prepareSound,fit,int,print,still,send});
  const valid=s=>s && (!$('quantity')||int(s.n,10,1)) && api.valid(s);
  store.register?.(key,valid);
  let linked;
  if(location.hash.startsWith('#play=')){
    try {linked=JSON.parse(decodeURIComponent(location.hash.slice(6)));} catch {}
    history.replaceState(null,'',location.pathname+location.search);
  }
  if(api.result)addEventListener('hashchange',()=>{
    if(location.hash.startsWith('#play='))location.reload();
  });
  const saved=read(key);
  const local=valid(saved)?saved:api.fresh();
  const incoming=valid(linked);
  let s=incoming?(api.restore?.(linked,local)??linked):(api.local?.(local)??local);
  let shelf=api.shelf&&JSON.stringify(local.saved);
  function persist(state) {
    if(!incoming||!api.result)write(key,state);
    else if(api.shelf && JSON.stringify(state.saved)!==shelf){
      shelf=JSON.stringify(state.saved);
      write(key,{...local,saved:state.saved});
    }
  }
  function show(save=true) {
    if($('quantity'))$('quantity').value=s.n;
    api.render(s,run);
    if($('results'))$('results').hidden=!s.history.length;
    fit();
    if(save) persist(s);
  }
  function change(fn) {
    if(busy)return;
    fn(s);show();
  }
  api.bind(change,run);
  if($('quantity'))$('quantity').onchange=e=>change(state=>api.configure(state,+e.target.value));
  $('new').onclick=()=>{
    if(busy)return;
    const reset=()=>{api.stop?.();s=api.fresh(s);show();};
    if(s.history.length || s.names?.some(Boolean) || s.draft || s.prizeDraft || s.text || s.ids?.length) Soli.confirmNew({sure:t.reset,neu:t.reset,keep:t.keep},reset);
    else reset();
  };
  const canonical=document.querySelector('link[rel=canonical]')?.href||location.origin+location.pathname;
  const play=data=>({url:canonical+'#play='+encodeURIComponent(JSON.stringify(data))});
  share.onclick=()=>{
    if(busy)return;
     
    const link=api.link?api.link(s):s, data=api.result?api.result(s):link===null?null:play(link);
    send(data||{url:canonical},share);
  };
  if(api.listLink)$('share-list').onclick=()=>{
    if(!busy)send(play(api.listLink(s)),$('share-list'));
  };
  async function send(data,button) {
    const text=data.url||data.text;
    try {
      if(navigator.share) return await navigator.share(data);
      await navigator.clipboard.writeText(text);
      const note=document.createElement('span');note.className='copied';note.role='status';note.textContent=data.text?t.textCopied:t.copied;
      button.append(note);setTimeout(()=>note.remove(),1900);
    } catch(e) {
      if(e.name==='AbortError')return;
      const box=$('ch-link'), input=box.querySelector('textarea,input');
      input.value=text;box.showModal();input.select();
    }
  };
  async function run(choice){
    if(busy || go?.disabled)return;
    busy=true;
    Soli.played(t.id!=='rps');
    const next=JSON.parse(JSON.stringify(s));
    api.draw(next,choice);
    persist(next);
    prepareSound();
    $('arena').ariaBusy='true';
    if($('verdict'))$('answer').textContent=$('verdict').textContent='';
    const inputs=root.querySelectorAll('select:enabled,input:enabled,textarea:enabled,#duel-link:enabled');
    for(const el of inputs)el.disabled=true;
    try {
      if(!still.matches) await api.animate(s,next);
    } finally {
      s=next;
      busy=false;
      $('arena').ariaBusy='false';
      for(const el of inputs)el.disabled=false;
      show(false);
    }
  }
  if(go)go.onclick=()=>run();
  addEventListener('keydown',e=>{
    if(e.key==='Escape' && root.classList.contains('expanded'))return full.click();
    if(!go || e.altKey||e.ctrlKey||e.metaKey||e.isComposing||e.target.closest('input,textarea,select,dialog')||document.querySelector('dialog[open]'))return;
    const digit=Soli.digits(e.key), hold=api.keep && /^\d$/.test(digit);
    if((api.link||api.result) && !hold && e.target.closest('button:not(#go)'))return;
    if(api.keep && e.key==='Enter' && e.target.closest('.piece'))return;
    if(hold) {
      if(!e.repeat)change(state=>api.keep(state,(Number(digit)+9)%10));
    } else if((e.key===' '||e.key==='Enter') && !e.target.closest('a,summary,button:focus:not(#go):not(.piece)')) {
      e.preventDefault();
      if(!e.repeat)run();
    }
  });
   
  const first=()=>show(!!incoming&&!api.result);
  if(api.mount)api.mount(first); else first();
})(function randomBelow(n) {
  const size=2**32;
  if (!Number.isInteger(n) || n<1 || n>size) throw RangeError('range');
  const limit=size-size%n, word=new Uint32Array(1);
  do crypto.getRandomValues(word); while(word[0]>=limit);
  return word[0]%n;
},({$,t,random,print,strike})=>{
  const rules=letterPicker(t,random,Decent,Soli.edition);
  const rows=[...document.querySelectorAll('.lp-paper > div')];
  const headings=document.querySelectorAll('#lp-sheet th');
  const face=$('lp-face');
  let timer;
  function clock(s) {
    clearTimeout(timer);
    const remaining=Math.max(0,Math.ceil((s.until-Date.now())/1000));
    Soli.write($('lp-time'),remaining?Math.floor(remaining/60)+':'+String(remaining%60).padStart(2,'0'):'');
    Soli.write($('lp-end'),s.seconds&&!remaining?t.timeout:'');
    if(remaining)timer=setTimeout(()=>clock(s),s.until-Date.now()-(remaining-1)*1000+5);
  }
  function bind(change,run) {
    $('lp-tile').onclick=()=>run();
    $('lp-all').onchange=e=>change(s=>s.all=e.target.checked);
    if ($('lp-print')) $('lp-print').onclick=print;
    $('lp-duration').onchange=e=>change(s=>{
      s.seconds=Number(e.target.value);
      s.until=s.seconds?Date.now()+s.seconds*1000:0;
    });
    $('lp-mode').onchange=e=>change(s=>{
      s.mode=Number(e.target.value);
      rules.changeRows(s);
    });
    $('lp-swap').onclick=()=>change(s=>rules.changeRows(s));
    rows.forEach((row,i)=>{
      row.firstElementChild.onclick=()=>change(s=>s.pins[i]=!s.pins[i]);
      row.lastElementChild.onclick=()=>change(s=>rules.changeRows(s,i));
    });
  }
  function showLetter(s) {
    const c=s.history.at(-1);
    face.classList.toggle('lp-wide',/[QW]|[^A-Z]/.test(c));
    Soli.write(face,c);
  }
  function render(s) {
    if(t.answers) {
      $('lp-examples').open=false;
      $('lp-guess').value='';
      $('lp-feedback').textContent='';
    }
    showLetter(s);
    $('lp-tile').setAttribute('aria-label',t.letter+' '+s.history.at(-1)+'. '+t.next);
    $('lp-all').checked=s.all;
    $('lp-duration').value=s.seconds;
    $('lp-mode').value=s.mode;
    $('lp-swap').disabled=s.pins.every(Boolean);
    const past=s.history.slice(0,-1);
    Soli.write($('lp-used'),past.length?t.used+' · '+past.join(' '):'');
    rows.forEach((row,i)=>{
      const [pin,,replace]=row.children, word=s.rows[i];
      const input=row.querySelector('input'), label=row.querySelector('span');
      if (input && (input.dataset.letter!==s.history.at(-1) || label.textContent!==word)) {
        input.dataset.letter=s.history.at(-1);
        input.value='';
      }
      Soli.write(label,word);
      if (headings.length) Soli.write(headings[i+1],word);
      pin.ariaPressed=String(s.pins[i]);
      Soli.write(pin,s.pins[i]?'★':'☆');
      replace.disabled=s.pins[i];
      pin.title=pin.ariaLabel=t.pin+' '+word;
      replace.title=replace.ariaLabel=t.change+' '+word;
    });
    clock(s);
  }
  async function animate(old,s) {
    const tile=$('lp-tile');
    const turn=(from,to,easing)=>tile.animate([{transform:'rotateY('+from+'deg)'},{transform:'rotateY('+to+'deg)'}],{duration:145,easing}).finished;
    await turn(0,90,'ease-in');
    showLetter(s);
    strike(410,0,.06);
    await turn(-90,0,'ease-out');
  }
   
  const labels=new Map(t.groups.flat().map(w=>[w.replace(/ …$/,'…').toLowerCase(),w]));
  function valid(s) {
    if(Array.isArray(s?.rows)) s.rows=s.rows.map(w=>typeof w==='string'?labels.get(w.replace(/ …$/,'…').toLowerCase())??w:w);
    return rules.valid(s);
  }
  return {...rules,valid,render,bind,animate,link:s=>({...s,seconds:0,until:0})};
});