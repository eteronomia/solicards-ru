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
 
const Caller = (() => {
  function squares(list,called,progress,label=String) {
    const seen=new Set(called);
    return list.map(n=>{
      const hit=seen.has(n), mark=hit?(n===called.at(-1)?'tb-hit tb-last':'tb-hit'):'';
      return `<span class="${mark}"${hit?' aria-label="'+label(n)+' · '+progress+'"':''}>${n?label(n):''}</span>`;
    }).join('');
  }
  function board(kind,called,caption) {
    const values=Array.from({length:kind},(_,i)=>i+1);
    if(kind===90)return squares(values,called,caption);
     
    const cols=values.map((_,i)=>Math.floor(i%15/3)*15+Math.floor(i/15)*3+i%3+1);
    return [...'BINGO'].map(c=>'<b>'+c+'</b>').join('')+squares(cols,called,caption);
  }
   
   
   
  function voice(lang,changed,own=false) {
    const synth=window.speechSynthesis, want={pt:'pt-br',zh:'zh-cn'}[lang]||lang.toLowerCase();
    let on=false, speaking, channel;
    function ready() {
      try {
        if (!window.SpeechSynthesisUtterance) return;
        const code=v=>v.lang.toLowerCase().replace('_','-');
        const rank=v=>(v.localService?4:0)+(code(v)===want?2:0)+(v.default?1:0);
         
        return synth.getVoices().filter(v=>(!own || v.localService) && code(v)!=='zh-hk' &&
          code(v).split('-')[0]===want.split('-')[0]).sort((a,b)=>rank(b)-rank(a))[0];
      } catch {}
    }
    function silence() {
      if (!speaking) return;
      speaking=null;
      try { synth.cancel(); } catch {}
    }
    function off() {
      silence();
      if (on) { on=false; changed(); }
    }
    function say(text) {
      if (!on || document.hidden || !text) return;
      silence();
      const chosen=ready();
      if (!chosen) return off();
      try {
        const words=speaking=new SpeechSynthesisUtterance(text);
        words.lang=chosen.lang;
        words.voice=chosen;
        words.onend=()=>{ if (speaking===words) speaking=null; };
        words.onerror=()=>{ if (speaking===words) off(); };
        synth.speak(words);
      } catch { off(); }
    }
    try {
      channel=new BroadcastChannel('solicards-voice');
      channel.onmessage=off;
    } catch {}
    synth?.addEventListener?.('voiceschanged',()=>{
      if (!ready()) off();
      changed(true);
    });
    addEventListener('pagehide',off);
    document.addEventListener('visibilitychange',()=>{ if (document.hidden) off(); });
    return {ready,say,silence,off,start() { channel?.postMessage('on'); on=true; },get on(){return on;}};
  }
  function start(draw,seconds=5) {
    return setInterval(draw,seconds*1000);
  }
  return {board,squares,voice,start};
})();
if(typeof module!=='undefined') module.exports=Caller;
 
 
const Bingo = (() => {
  const range = (n,first=0) => Array.from({length:n},(_,i)=>i+first);
  const words = text => [...new Set(text.split(/\r?\n/).map(s=>s.trim()).filter(Boolean))];
  const next = (size,called,random) => {
    const seen=new Set(called), left=range(size,1).filter(n=>!seen.has(n));
    return left.length ? left[random(left.length)] : null;
  };
  function card(id,kind,size=kind) {
     
    let seed=id;
    function pick(n) {
      let x;
      do {
        seed=(seed+0x9e3779b9)>>>0;
        x=Math.imul(seed ^ seed>>>16,0x21f0aaad);
        x=Math.imul(x ^ x>>>15,0x735a2d97);
        x=(x ^ x>>>15)>>>0;
      } while(x>=2**32-2**32%n);
      return x%n;
    }
    function sample(pool,n) {
      for(let i=0;i<n;i++) {
        const j=i+pick(pool.length-i);
        [pool[i],pool[j]]=[pool[j],pool[i]];
      }
      return pool.slice(0,n);
    }
    if(kind===90) {
      const out=Array(27).fill(null), columns=range(9);
      const rows=[sample(columns.slice(),5),sample(columns.slice(),5)];
       
      const used=[...new Set(rows.flat())], last=columns.filter(c=>!used.includes(c));
      rows.push(last.concat(sample(used,5-last.length)));
      for(const c of columns) {
        const places=range(3).filter(y=>rows[y].includes(c));
        const pool=range(!c?9:c===8?11:10,c*10||1);
        const numbers=sample(pool,places.length).sort((a,b)=>a-b);
        places.forEach((y,i)=>out[9*y+c]=numbers[i]);
      }
      return out;
    }
    if(kind===75) {
      const cols=range(5).map(c=>sample(range(15,15*c+1),5));
      return range(25).map(i=>i===12 ? 0 : cols[i%5][Math.floor(i/5)]);
    }
    if(size<8) throw RangeError('words');
    const count=size<16?8:size<24?16:24;
    const order=sample(range(size,1),count);
    if(count!==16)order.splice(count/2,0,0);
    return order;
  }
  function batch(n,kind,size,random) {
    const guard=typeof Decent==='undefined' ? require('./decent.js') : Decent;
    const ids=[], layouts=new Set();
    while(ids.length<n) {
      const id=100000+random(900000);
      if (guard.numbers([id])) continue;
      const layout=card(id,kind,size).join(',');
      if(layouts.has(layout)) continue;
      ids.push(id); layouts.add(layout);
    }
    return ids;
  }
  function check(ticket,called) {
    const seen=new Set([0,...called]), wide=ticket.length===27;
    const n=wide?9:Math.sqrt(ticket.length);
    const rows=range(wide?3:n).map(y=>range(n,y*n));
    if(!wide)rows.push(...range(n).map(x=>range(n).map(y=>x+y*n)),
      range(n).map(i=>i*(n+1)),range(n,1).map(i=>i*(n-1)));
    const lines=rows.map(row=>row.filter(i=>ticket[i]!==null)).filter(row=>row.every(i=>seen.has(ticket[i])));
    const missing=ticket.filter(n=>n && !seen.has(n));
    return {lines,missing,full:!missing.length};
  }
  return {words,next,card,batch,check};
})();
if(typeof module!=='undefined') module.exports=Bingo;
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
},function bingo({$,t,random,strike,int,print}) {
  const lang=document.documentElement.lang;
  const fresh=()=>({kind:75,history:[],text:'',ids:[],amount:6,per:6,paper:'A4',seconds:4});
  const pool=s=>s.kind||Bingo.words(s.text).length;
  function valid(s) {
    if(![0,75,90].includes(s.kind)||typeof s.text!=='string'||s.text.length>40000||
      !int(s.amount,60,1)||![1,2,4,6].includes(s.per)||!['A4','Letter'].includes(s.paper)||
      ![4,6,8,10].includes(s.seconds)||!Array.isArray(s.ids)||s.ids.length>60||
      !s.ids.every(n=>int(n,999999,100000))||new Set(s.ids).size!==s.ids.length||!Array.isArray(s.history))return false;
    const size=pool(s);
    return (size>=8||!s.ids.length&&!s.history.length) && s.history.length<=size &&
      s.history.every(n=>int(n,size,1)) && new Set(s.history).size===s.history.length;
  }
  const element=(tag,text='',cls='')=>{
    const el=document.createElement(tag);el.className=cls;el.textContent=text;return el;
  };
  const pageStyle=element('style'), sheets=element('div');
  sheets.id='bingo-sheets';
  document.head.append(pageStyle);
  document.body.append(sheets);
  let timer,current,words=[],drawNext;
   
  const speaker=Caller.voice(lang,voices,true);
  function voices() {
    $('voice').disabled=!speaker.ready();$('voice').checked=speaker.on;
  }
  const balls=[...$('drum').querySelectorAll('.load text')];
  const initial=balls.map(el=>Number(el.textContent));
  function loadDrum(kind,size,history) {
     
    const left=new Set(Array.from({length:size},(_,i)=>i+1));
    for(const n of history)left.delete(n);
    const order=[...new Set([...initial,...left])].filter(n=>left.has(n));
    const offset=Math.max(0,balls.length-order.length);
    balls.forEach((text,i)=>{
      const value=order[i-offset];
      text.parentNode.style.display=value?'':'none';
      text.textContent=kind&&value?value:'';
    });
  }
  const label=n=>n===0?t.free:n===null?'':current.kind?String(n):words[n-1];
  function stop() {
    clearInterval(timer);timer=null;$('auto').checked=false;
  }
  function speak() {
    const n=current.history.at(-1);
    if(n)speaker.say(label(n));
  }
  function draw(s) {
    Soli.moved?.();
    s.history.push(Bingo.next(pool(s),s.history,random));
    if(s.history.length===pool(s)) Soli.told?.(false);
  }
  async function animate() {
    const cage=$('drum').querySelector('.cage'), load=$('drum').querySelector('.load');
    const timing={duration:730,easing:'cubic-bezier(.15,.55,.31,1)'};
    for(let i=0;i<5;i++)strike(310-i*23,i*.115,.075);
    load.animate(['none','translateY(-21px) rotate(23deg)','translateY(-7px) rotate(-17deg)','translateY(-15px) rotate(8deg)','none'].map(transform=>({transform})),timing);
    await cage.animate(['rotate(0deg)','rotate(224deg)','rotate(368deg)','rotate(360deg)'].map(transform=>({transform})),timing).finished;
  }
   
  function fitText(root) {
    const cells=[...root.querySelectorAll('.fit-cell')];
    for(const cell of cells)cell.style.fontSize='';
    let active=cells;
    while(active.length) {
      const smaller=[];
      for(const cell of active) {
        const word=cell.firstChild;
        if(word.offsetHeight<=cell.clientHeight-2 && word.scrollWidth<=cell.clientWidth-2)continue;
        const size=parseFloat(getComputedStyle(cell).fontSize);
        if(size>1)smaller.push([cell,size*.9]);
      }
      active=smaller.map(([cell,size])=>{cell.style.fontSize=size+'px';return cell;});
    }
  }
  function ticket(id,marked=false) {
    const {kind,history}=current;
    const values=Bingo.card(id,kind,pool(current));
    const {lines,missing,full}=Bingo.check(values,marked?history:[]);
    const paper=element('section','','ticket'+(kind===90?' wide':''));
    paper.append(element('strong',t.cardNo.replace('{n}',id)));
    const grid=element('div','','squares');grid.dir='ltr';
    if(!kind)grid.style.gridTemplateColumns='repeat('+Math.sqrt(values.length)+',minmax(0,1fr))';
    if(kind===75) for(const c of 'BINGO')grid.append(element('b',c));
    const win=new Set(lines.flat());
    values.forEach((v,i)=>{
      const cell=element('div');
      if(!kind||v===0)cell.className='fit-cell';
      if(v===0||marked && history.includes(v))cell.classList.add('marked');
      if(win.has(i))cell.classList.add('line');
      const name=element('span',label(v));name.dir='auto';cell.append(name);grid.append(cell);
    });
    paper.append(grid);
    if(!marked)return paper;
    const result=element('div','','inspection');
    const row=lines.length?t.line+(lines.length>1?' × '+lines.length:''):'';
    if(full||row)result.append(element('b',full?t.fullcard:row));
    result.append(paper);
    if(!full){
      const need=values.filter(Boolean).length;
      if(kind)missing.sort((a,b)=>a-b);
      const list=element('div',missing.map(label).join(' · '));
      list.dir=kind?'ltr':'auto';
      result.append(element('p',t.fullcard+' · '+(need-missing.length)+' / '+need),
        element('strong',t.missing),list);
    }
    return result;
  }
  function prepare() {
    const {paper,per,ids}=current;
    if(!ids.length)return;
    pageStyle.textContent='@page {size:'+paper+' portrait;margin:9mm}';
    sheets.className=(paper==='A4'?'a4':'letter')+' per'+per;
    sheets.replaceChildren();
    for(let i=0;i<ids.length;i+=per) {
      const page=element('div','','print-page');
      for(const id of ids.slice(i,i+per))page.append(ticket(id));
      sheets.append(page);
    }
    fitText(sheets);
  }
  function deal(s) {s.ids=Bingo.batch(s.amount,s.kind,pool(s),random);}
  function preview() {
    $('preview').replaceChildren(ticket(current.ids[0],!$('amount')));
    fitText($('preview'));
  }
  function startAuto() {
    stop();
    $('auto').checked=true;
    timer=Caller.start(drawNext,current.seconds);
  }
  function bind(change,run) {
    drawNext=run;
    $('drum').onclick=run;
    $('kind').onchange=e=>change(s=>{
      stop();s.kind=+e.target.value;s.history=[];s.ids=[];sheets.replaceChildren();
    });
    $('entries').oninput=e=>change(s=>{
      stop();s.text=e.target.value;s.ids=[];s.history=[];sheets.replaceChildren();
    });
    $('seconds').onchange=e=>change(s=>{s.seconds=+e.target.value;if(timer)startAuto();});
    $('auto').onchange=e=>{
      if(!e.target.checked)return stop();
      startAuto();run();
    };
    document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
    voices();
    $('voice').onchange=e=>{if(e.target.checked){speaker.start();speak();}else speaker.off();};
    $('cards').onclick=()=>change(s=>{
      stop();if(!s.ids.length)deal(s);
      if ($('amount')) {
        $('amount').value=s.amount;
        $('shuffle').disabled=$('print-cards').disabled=false;
      } else $('shuffle').disabled=!!s.history.length;
      $('bingo-print').showModal();requestAnimationFrame(preview);
    });
    $('shuffle').onclick=()=>{change(deal);preview();};
    if ($('amount')) {
      $('amount').oninput=e=>{
        const ok=e.target.validity.valid;
        $('shuffle').disabled=!ok;
        $('print-cards').disabled=!ok;
        if(ok)change(s=>{
          s.amount=+e.target.value;
          if(s.amount<=s.ids.length)s.ids.length=s.amount;
          else deal(s);
        });
        if(ok)preview();
      };
      $('sheet-size').onchange=e=>change(s=>{s.per=parseInt(e.target.value);s.paper=e.target.value.slice(1);});
      $('print-cards').onclick=async()=>{
        await document.fonts.ready;
        prepare();$('bingo-print').close();print();
      };
      addEventListener('beforeprint',()=>{
        stop();
        if(!current.ids.length && pool(current)>=8)change(deal);
        prepare();
      });
    }
    $('check').onclick=()=>change(s=>{
      stop();
      $('number').value=s.ids[0]||'';
      $('checked').replaceChildren();
      $('inspect').showModal();
      $('number').select();
      if(s.ids.length)$('lookup').requestSubmit();
    });
    $('number').oninput=()=>$('checked').replaceChildren();
    $('lookup').onsubmit=e=>{
      e.preventDefault();
      $('checked').replaceChildren(ticket(+$('number').value,true));
      fitText($('checked'));
    };
    new ResizeObserver(entries=>{
      for(const {target} of entries)if(target.offsetWidth)fitText(target);
    }).observe($('recent'));
    addEventListener('resize',()=>{for(const id of ['preview','checked'])if($(id).offsetWidth)fitText($(id));});
  }
  function render(s) {
    if (!current || !s.history.length) Soli.round?.(s.history.length);
    const freshCall=current && current!==s && s.history.length>current.history.length;
    current=s;
    const {kind,history}=s, size=pool(s), count=history.length;
    words=kind?[]:Bingo.words(s.text);
    loadDrum(kind,size,history);
    $('kind').value=kind;$('word-list').hidden=!!kind;
    if($('entries').value!==s.text)$('entries').value=s.text;
    $('share-list').disabled=!size;
    const side=size<16?3:size<24?4:5;
    $('word-count').textContent=size<8?size+' / 8':size+' · '+side+'×'+side+
      ([8,16,24].includes(size)?' · '+t.fullcard+' ≥ '+(size+1):'');
    if ($('print-cards')) $('print-cards').textContent=t.print+' · '+(kind||side+'×'+side);
    $('caller').hidden=size<8;
    if(!s.ids.length)sheets.replaceChildren();
    $('go').textContent=kind?t.next:t.draw;
    $('cards').disabled=$('check').disabled=size<8;
    $('seconds').value=s.seconds;
    if ($('sheet-size')) $('sheet-size').value=s.per+s.paper;
    const end=count===size;
    if(end||size<8)stop();
    $('go').disabled=$('drum').disabled=end||size<8;
    $('drum').ariaLabel=$('go').textContent;
    $('auto').disabled=end;
    $('total').textContent=count+' / '+size;
    const board=$('called'), recent=$('recent');
    board.className='b'+kind;
    recent.replaceChildren(...history.slice(-5).reverse().map(n=>{
      const ball=element('div','','fit-cell');
      const text=element('span',label(n));text.dir='auto';ball.append(text);
      if(!kind && [...text.textContent].length<=8)text.style.whiteSpace='nowrap';
      if(kind===75)ball.dataset.letter='BINGO'[Math.floor((n-1)/15)];
      return ball;
    }));
    $('arena').classList.toggle('has-balls',!!count);
    fitText(recent);
    if(kind)board.innerHTML=Caller.board(kind,history,t.called);
    else {
      const numbers=Array.from({length:size},(_,i)=>i+1);
      const seen=new Set(history);
      board.replaceChildren(...numbers.map(n=>{
        const el=element('span',label(n),seen.has(n)?n===history.at(-1)?'tb-hit tb-last':'tb-hit':'');
        el.dir='auto';return el;
      }));
    }
    if(freshCall)speak();
  }
  const listLink=s=>({...fresh(),kind:0,text:s.text});
  const result=s=>s.history.length?{text:label(s.history.at(-1))}:null;
  return {fresh,valid,bind,draw,render,animate,stop,result,listLink};
});