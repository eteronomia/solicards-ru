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
const separators = /[\s'’ʼ.״׳"־\-]/gu;
 
const uzLetters = text => text.replace(/([og])['’‘ʻʼ`‛]/giu,'$1‘');
const serbian = {
  а:'a', б:'b', в:'v', г:'g', д:'d', ђ:'đ', е:'e', ж:'ž', з:'z', и:'i',
  ј:'j', к:'k', л:'l', љ:'lj', м:'m', н:'n', њ:'nj', о:'o', п:'p', р:'r',
  с:'s', т:'t', ћ:'ć', у:'u', ф:'f', х:'h', ц:'c', ч:'č', џ:'dž', ш:'š'
};
const Riddle = {
  daily(deck, date) {
    const n = Math.floor(Date.parse(date)/86400000) % deck.length;
    return deck[n<0 ? n+deck.length : n];  
  },
  shuffle(chars) {
    for (let i=chars.length-1;i>0;i--) {
      const j = Math.floor(Math.random()*(i+1));
      [chars[i],chars[j]] = [chars[j],chars[i]];
    }
    return chars;
  },
  mix(chars,lang,widths) {
     
    widths ?? (widths = Array.from({length:Math.max(0,chars.length-4)},(_,i)=>i+4));
    const guard=typeof Decent==='undefined' ? require('./decent.js') : Decent;
    const blocked=guard.compile(lang);
    const original=chars.join('');
    const unsafe=a=>a.join('')===original || blocked(a) ||
      widths.some(width=>guard.grid(a,width,blocked));
    return guard.arrange(chars,unsafe);
  },
  fold(text, lang, keepMarks=false) {
    if (lang==='az') return text.toLocaleLowerCase('az').normalize('NFC').trim().replace(/[!?]+$/u,'').replace(separators,'');
    let s = text.normalize('NFKC').toLocaleLowerCase(lang).trim().replace(/^[¿¡]+|[!?؟！。]+$/gu,'');
     
    if (lang === 'pt-PT') s = s.replace(/^(?:o|a|os|as|um|uma|uns|umas)\s+/u,'');
    if (lang === 'ca') s = s.replace(/^(?:(?:el|la|els|les|un|una|uns|unes|es|sa|ses|ets|lo|los)\s+|[ls]['’])(?=\S)/u,'');
    if (lang === 'ro') s = s.replace(/^(?:un|o|niște|niste)\s+/u,'');
    if (lang === 'ur' || lang === 'fa') return s.replace(/[ـ\u200c\u200d\u064b-\u0652\u0670]/gu,'').replace(/ك/g,'ک').replace(/ي/g,'ی').replace(separators,'');
    if (lang === 'uz') return uzLetters(s).replace(separators,'');
    s = s.replace(separators,'');
     
    if (lang === 'th') return s.replace(/\u0e4d([่-๋])า/gu,'$1\u0e4dา');
    if (keepMarks || lang === 'kk') return s;
     
    if (lang === 'es') return s.normalize('NFD').replace(/(n\u0303)|\p{M}/gu,'$1').normalize();
    if (lang === 'da' || lang === 'no') return s.normalize('NFD').replace(/(a\u030a)|\p{M}/gu,'$1').normalize();
    if (lang === 'ja') return s.replace(/[ァ-ヶ]/g,c => String.fromCharCode(c.charCodeAt(0)-96));
    if (lang === 'ru') return s.replace(/ё/g,'е').replace(/\p{M}/gu,'');
    if (lang === 'ar') return s.normalize('NFD').replace(/[\p{M}ـ]/gu,'').replace(/ى/g,'ي').replace(/ة/g,'ه');
    if (lang === 'sr') s = s.replace(/\p{Script=Cyrillic}/gu,c=>serbian[c] ?? c);
     
    if (['te','ta','kn','ne','bn'].includes(lang)) return s.replace(/[\u200c\u200d]/gu,'');
     
    if (lang === 'ml') return s.replace(/[\u200c\u200d]/gu,'').replace(/[ൺൻർൽൾൿ]/g,c=>'ണനരലളക'['ൺൻർൽൾൿ'.indexOf(c)]+'്').replace(/ൌ/g,'ൗ');
     
    if (lang === 'pa') return s.replace(/[\u200c\u200d\u0a3c\u0a71]/gu,'').replace(/[ਁੰ]/g,'ਂ');
    if (lang === 'gu') return s.replace(/[\u200c\u200d\u0abc]/gu,'').replace(/ઁ/g,'ં');
    if (lang === 'mr') return s.replace(/र्\u200d/g,'ऱ्').replace(/[\u200c\u200d]/gu,'').replace(/ँ/g,'ं');
    if (lang === 'hi') return s.replace(/[\u200c\u200d़]/gu,'').replace(/ँ/gu,'ं');
    if (lang === 'ko' || lang.startsWith('zh')) return s;
    return s.normalize('NFD').replace(/\p{M}/gu,'').replace(/ł/g,'l').replace(/ı/g,'i').replace(/ß/g,'ss')
      .replace(/ς/g,'σ').replace(/ґ/g,'г').replace(/đ/g,'d').replace(/œ/g,'oe').replace(/ø/g,'o').replace(/æ/g,'ae')
      .replace(/[ךםןףץ]/g,c=>'כמנפצ'['ךםןףץ'.indexOf(c)]);
  },
  matches(answer, guess, lang) {
    if (lang === 'ar') {  
      const forms = (x) => [this.fold(x,lang), this.fold(x,lang).replace(/^ال(?=..)/,'')];
      return forms(answer).some((x) => forms(guess).includes(x));
    }
     
    const marked = lang === 'vi' && this.fold(guess,lang,true) !== this.fold(guess,lang);
    return this.fold(answer,lang,marked) === this.fold(guess,lang,marked);
  },
   
  parts(answer,lang) {
     
    if (lang==='th') return answer.match(/[เ-ไ]?[ก-ฮ](?:\p{M}*ํ[่-๋]?า|\p{M}*ำ?)|./gu) || [];
    if (lang==='fa') return answer.match(/[\u200c\u200dـ]*.[\p{M}\u200c\u200dـ]*/gu) || [];
    if (lang==='ur') return answer.match(/.\p{M}*(?:ھ\p{M}*)?/gu) || [];
     
    const text = lang==='bn' ? answer : answer.normalize();
    if (lang==='uz') return uzLetters(text).match(/[og]‘|sh|ch|ng|./giu) || [];
    if (!/[\u0900-\u0d7f]/.test(text)) return [...text];
    return (typeof Decent==='undefined' ? require('./decent.js') : Decent).cells(text,'hi');
  },
  letters(answer,lang) {
    if (lang==='fa' || lang==='az') return [...this.fold(answer,lang)];
    if (lang==='ur' || lang==='uz' || lang==='th') return this.parts(answer,lang).filter(c=>!/\s|-/u.test(c));
    return this.parts(answer.normalize().replace(separators,''));
  },
  hint(answer, pattern, lang, count=1) {
    const chars = this.letters(answer,lang);
    return pattern.replace('{a}',chars.slice(0,count).join('')).replace('{n}',chars.length);
  },
   
  pool(forms,lang) {
    const pool=[];
    for (const word of forms) {
      const left=pool.slice();
      for (const c of this.letters(word,lang)) {
        const i=left.indexOf(c);
        if (i<0) pool.push(c);
        else left.splice(i,1);
      }
    }
    return pool;
  },
  tray(guess,tray,toggle,answer,lang,undo,note,forms) {
    let used, chars;
    function fillGuess() {
       
      const letters = used.map(b=>b.textContent);
      let value = '', i = 0;
      const prefix = forms && Riddle.fold(letters.join(''),lang);
      const word = forms?.().find(a=>Riddle.fold(a,lang).startsWith(prefix)) || answer();
      for (const c of Riddle.parts(word,lang)) {
        if (i===letters.length) break;
        value += Riddle.letters(c,lang).length ? letters[i++] : c;
      }
      guess.value = value + letters.slice(i).join('');
    }
    function tiles() {
      used = [];
      function tile(label,fn) {
        const b = document.createElement('button');
        b.textContent = label;
        b.onclick = () => { fn(b); fillGuess(); note(); };
        tray.append(b);
        return b;
      }
      tray.replaceChildren();
      for (const c of chars) tile(c,b=>{ used.push(b); b.disabled = true; });
      tile('⌫',()=>{ if (used.length) used.pop().disabled = false; }).setAttribute('aria-label',undo);
    }
    function mode(on) {
      const text = guess.value;
      tray.hidden = !on;
      guess.readOnly = on;
      toggle.setAttribute('aria-pressed',String(on));
      if (!on) return;
      tiles();
      for (const c of Riddle.letters(text,lang)) {
        const available = [...tray.children].slice(0,-1).filter(b=>!b.disabled);
        const next = available.find(b=>b.textContent===c) || available.find(b=>Riddle.matches(b.textContent,c,lang));
        if (!next) {
           
          if (forms) { used.push({textContent:c}); continue; }
          guess.value=''; tiles(); break;
        }
        used.push(next);
        next.disabled=true;
      }
      fillGuess();
    }
    toggle.onclick = () => { mode(tray.hidden); if (forms) note(); if (tray.hidden) guess.focus(); };
     
    guess.onpointerdown = guess.onfocus = () => { if (!tray.hidden) mode(false); };
    return () => {
      chars = Riddle.mix(forms ? Riddle.pool(forms(),lang) : Riddle.letters(answer(),lang),lang);
      toggle.hidden = !chars;
      mode(!!chars && !tray.hidden);
    };
  },
  explanation({a,why}) { return a+' · '+why; }
};
if (typeof module !== 'undefined') module.exports = Riddle;
(() => {
  const $=id=>document.getElementById(id);
  const t=JSON.parse($('cfg').textContent), guess=$('guess'), tray=$('r-tray');
  const mode=$('mode'), level=$('opt'), score=$('score');
  const clean=value=>value.normalize('NFC').replace(/\s/gu,'');
  const date=()=>{
    const now=new Date();
    return new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10);
  };
  const sets=t.levels.map((_,i)=>t.deck.slice(i*40,i*40+40));
  const daily=[], free=[];
  let run, card, turn, typing=false, composing=false;
  const dailyKey=i=>'solicards-lantern-'+i;
  function dailyRun(i,day,set) {
    const puzzle=Riddle.daily(set,day);
    const state={day,order:[puzzle],index:0,solved:0,revealed:0};
    let saved;
    try { saved=JSON.parse(Soli.store.getItem(dailyKey(i))); } catch {}
    if(saved?.day!==day || saved.id!==puzzle.id) return state;
    const {done,value}=saved;
    if(done!=='revealed' && !(done==='solved' && [puzzle.a,...puzzle.also].includes(value))) return state;
    state[done]=1;
    state.turn={done,value:done==='solved'?value:'',tiles:[],used:[]};
    return state;
  }
  function open() {
    const i=level.selectedIndex, day=date(), set=sets[i];
    if(mode.selectedIndex) {
      if(!free[i]) {
        const order=Riddle.shuffle(set.slice());
        if(order[0]===daily[i]?.order[0]) [order[0],order[1]]=[order[1],order[0]];
        free[i]={order,index:0,solved:0,revealed:0};
      }
      run=free[i];
    } else {
      if(daily[i]?.day!==day) daily[i]=dailyRun(i,day,set);
      run=daily[i];
    }
    card=run.order[run.index];
    turn=run.turn || (run.turn = {tiles:Riddle.shuffle([...card.a,...card.others]),value:'',used:[]});
    Soli.round(turn.tried);
    composing=false;
    guess.value=turn.value;
    $('lantern').dataset.id=card.id;
    const count=['','一','二','三','四'][card.a.length];
    const category=card.category+(card.a.length===1?'':'（'+count+'字）');
    $('target').replaceChildren(...[run.day?'':(run.index+1)+' / 40',category,card.operation].filter(Boolean).map(label=>{
      const part=document.createElement('span');
      part.textContent=label;
      return part;
    }));
    const start=card.q.indexOf(card.cue), cue=document.createElement('span');
    cue.id='cue';
    cue.textContent=card.cue;
    $('r-question').replaceChildren(card.q.slice(0,start),cue,card.q.slice(start+card.cue.length));
    tray.replaceChildren(...turn.tiles.map((char,i)=>{
      const b=document.createElement('button');
      b.textContent=char;
      b.onclick=()=>{
        if(turn.done || turn.used.includes(i) || turn.used.length>=card.a.length) return;
        turn.used.push(i);
        edit(turn.value+char);
      };
      return b;
    }));
    $('note').textContent='';
    draw();
  }
  function draw() {
    const done=!!turn.done, full=turn.used.length>=card.a.length;
    $('entry').hidden=done;
    $('finish').hidden=!done;
    $('lantern').classList.toggle('long',card.q.length>24);
    $('lantern').classList.toggle('finished',done);
    $('undo').disabled=done || composing || !turn.value;
    $('hint').disabled=done;
    $('new').disabled=!done;
    $('cue').classList.toggle('hint',!!turn.hint || done);
    if(done) {
      const last=!run.day && run.index===run.order.length-1;
      $('again').textContent=$('new').textContent=last?'再玩一輪':t.next;
      $('answer').textContent=turn.done==='solved'?turn.value:card.a;
      $('why-text').textContent='謎解　'+card.why;
      $('outcome').textContent=turn.done==='solved'?'這題你猜對了！':'這題你看了答案。';
      return;
    }
    $('new').textContent=t.next;
    $('letters').textContent=typing?$('letters').dataset.tray:'打字';
    guess.hidden=!typing;
    tray.hidden=typing;
    $('submit').disabled=composing || turn.used.length!==card.a.length;
    $('letters').disabled=composing;
    $('reveal').disabled=composing;
    $('slots').replaceChildren(...[...card.a].map((_,i)=>{
      const slot=document.createElement('span');
      slot.textContent=[...turn.value][i]||'';
      slot.classList.toggle('hint',!!turn.hint && card.slot===i);
      return slot;
    }));
    [...tray.children].forEach((b,i)=>{
      const used=turn.used.includes(i);
      b.setAttribute('aria-pressed',used);
      b.disabled=used || full;
    });
  }
  function edit(value) {
    const caret=clean(value.slice(0,guess.selectionStart)).length;
    turn.value=clean(value);
    if(guess.value!==turn.value) {
      guess.value=turn.value;
      if(document.activeElement===guess) guess.setSelectionRange(caret,caret);
    }
    const used=[];
    [...turn.value].forEach((ch,n)=>{
      const prev=turn.used[n];
      used.push(turn.tiles[prev]===ch && !used.includes(prev)?prev:
        turn.tiles.findIndex((v,i)=>v===ch && !used.includes(i)));
    });
    turn.used=used;
    $('note').textContent=used.length>card.a.length?'多了一些字，請對照空格。':'';
    draw();
  }
  function finish(kind) {
    if(turn.done || composing) return;
    run[kind]++;
    turn.done=kind;
    Soli.told(kind==='solved');
    if(run.day) Soli.store.setItem(dailyKey(level.selectedIndex),JSON.stringify({
      day:run.day,id:card.id,done:kind,value:kind==='solved'?turn.value:''
    }));
    guess.blur();
    draw();
  }
  $('hint').onclick=()=>{turn.hint=true;draw()};
  $('undo').onclick=()=>edit([...turn.value].slice(0,-1).join(''));
  $('letters').onclick=()=>{
    typing=!typing;
    draw();
    if(typing) guess.focus();
  };
  guess.addEventListener('compositionstart',()=>{composing=true;draw()});
  guess.addEventListener('compositionend',()=>{
    composing=false;
    if(!midnight()) edit(guess.value);
  });
  guess.oninput=e=>{if(!composing && !e.isComposing) edit(guess.value)};
  $('submit').onclick=()=>{
    if(turn.done || composing) return;
    if(turn.tried) Soli.moved();
    else Soli.played();
    turn.tried=true;
    if([card.a,...card.also].some(a=>clean(a)===turn.value)) finish('solved');
    else $('note').textContent=t.retry;
  };
  $('reveal').onclick=()=>finish('revealed');
  $('result').onclick=()=>{
    score.querySelector('h2').textContent=t.levels[level.selectedIndex]+' · '+(run.day?t.day:t.free);
    score.querySelector('p').textContent='猜對 '+run.solved+' 題，查看答案 '+run.revealed+' 題';
    score.showModal();
  };
  score.querySelector('button').onclick=()=>score.close();
  $('again').onclick=$('new').onclick=()=>{
    if(!turn.done) return;
    if(run.day) {
      mode.selectedIndex=1;
      if(!free[level.selectedIndex]?.turn?.done) return open();
      run=free[level.selectedIndex];
    }
    if(++run.index===run.order.length) free[level.selectedIndex]=null;
    else run.turn=null;
    open();
  };
  mode.onchange=level.onchange=open;
  function midnight() {
    if(!run.day || run.day===date() || composing || score.open || sty.open) return false;
    open();
    return true;
  }
  document.addEventListener('visibilitychange',midnight);
  function scheduleMidnight() {
    const next=new Date();
    next.setHours(24,0,0,0);
    setTimeout(()=>{midnight();scheduleMidnight()},next-new Date()+10);
  }
  scheduleMidnight();
  function showInput() {
    if(document.activeElement!==guess) return;
    const view=window.visualViewport;
    const bottom=guess.getBoundingClientRect().bottom+12;
    if(view && bottom>view.offsetTop+view.height) window.scrollBy(0,bottom-view.offsetTop-view.height);
  }
  guess.addEventListener('focus',()=>requestAnimationFrame(showInput));
  window.visualViewport?.addEventListener('resize',showInput);

  const sty=$('sty');
  $('style').onclick=()=>{
    for(const b of sty.querySelectorAll('[data-v]')) b.setAttribute('aria-pressed',b.dataset.v===(document.documentElement.dataset.table||'green'));
    sty.showModal();
  };
  for(const dialog of [score,sty]) dialog.addEventListener('close',midnight);
  sty.onclick=e=>{
    if(!e.target.dataset.v) return;
    document.documentElement.dataset.table=e.target.dataset.v;
    sty.close();
  };
  open();
})();
