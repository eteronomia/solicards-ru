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
 
const Rebus = (() => {
  function sign(token) {
    const [main,sound] = token.replace(/^\[|\]$/g,'').split('~');
    if (token.startsWith('{')) {
      const [,kind,a,b,read] = token.match(/^\{(on|in|under|behind):([^:]+):([^=]+)=([^}]+)\}$/);
      return {kind,a,b,read};
    }
    if (!token.startsWith('[')) return {text:main,read:sound || main};
    const [id,label,...ops] = main.split(':'), [name,count] = label.split('*');
    if (!/^[a-z]+$/.test(id) || !/^\p{L}+$/u.test(name)) throw Error(token);
    const chars = [...name], changes = [];
    for (const op of ops) {
      if (op==='^') continue;
      const [,minus,first,last=first,to] = op.match(/^(-?)(\d+)(?:-(\d+))?(?:=(\p{L}+))?$/u);
      const start = +first-1, end = +last;
      if (start<0 || start>=end || end>name.length || !!minus===!!to) throw Error(token);
      changes.push({start,end,from:name.slice(start,end),to});
      chars.fill('',start,end);
      if (to) chars[start]=to;
    }
    const turn = ops.includes('^');
    if (turn) chars.reverse();
    return {id,name,count:+count || 1,turn,changes,read:sound || chars.join('')};
  }
  function parse(row) {
    const [type,level,answer,code,clue,why] = row.split('|').map(s=>s.trim());
    const [a,sound] = answer.split('~');
    if (type==='w') return {a,level:+level,clue,why,layout:code};
    const parts = code.match(/\[[^\]]+\]|\{[^}]+\}|\S+/g).map(sign);
    return {a,level:+level,clue,sound,parts};
  }
  function normalize(s,lang) {
    s=s.toLowerCase().normalize();
    if (['en','fr','it','nl','es'].includes(lang)) s=s.normalize('NFD').replace(/[\u0300-\u0302\u0308\u0327]/g,'').normalize();
    if (lang==='cs') s=s.normalize('NFD').replace(/[\u0301\u030a]/g,'').normalize();
    return s.replace(/ß/g,'ss').replace(/[^\p{L}\p{N}]/gu,'');
  }
  function explain(p) {
    return p.why || p.parts.map(x=>{
      const face=x.name || x.text;
      if (!face) return x.read;
      return normalize(face,'')===normalize(x.read,'') ? face : '('+face+' → '+x.read+')';
    }).join(' + ');
  }
  const lengths = a => '(' + a.match(/[\p{L}\p{N}]+/gu).map(w=>w.length).join(', ') + ')';
  function dictionary(deck,extra=[]) {
    const words=new Set(extra);
    for (const p of deck) for (const x of p.parts || []) if (x.id)
      words.add(x.id+':'+x.name+(x.count>1?'*'+x.count:''));
    return [...words].sort();
  }

   
   
  function propose(a,words,lang) {
    if (!/^[\p{L}\p{N} '’ʼ.,!?-]{1,60}$/u.test(a)) return [];
    const chunks=a.toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
    const lower=chunks.join('');
    if (lower.length<2 || lower.length>40) return [];
     
     
    const breaks=new Set();
    let offset=0;
    for (const chunk of chunks) breaks.add(offset+=chunk.length);
    const names=words.map(w=>[w,w.split(':')[1].split('*')[0].toLowerCase()]);
    const best = [];
    best[lower.length]=[{cost:0,list:[]}];
    for (let i=lower.length-1;i>=0;i--) {
      const choices=[];
      function add(n,token,cost,edited=false) {
        const picture=token.startsWith('[');
        if (edited) {
          for (let j=i+1;j<i+n;j++) if (breaks.has(j)) cost+=5;
        }
        for (const next of best[i+n]) {
          const list=next.list.slice();
           
          const fragment=edited && n<=3 && list.length && !list[0].startsWith('[') && !breaks.has(i+n);
          if (!picture && !breaks.has(i+1) && list.length && !list[0].startsWith('[') && list[0].length<5)
            list[0]=token+list[0];
          else list.unshift(token);
          choices.push({cost:cost+next.cost+(fragment?3:0),list});
        }
      }
      add(1,lower[i].toUpperCase(),4);
      for (const [key,name] of names) {
        const n=name.length;
        if (name===lower) continue;  
        if (lower.startsWith(name,i)) {
          add(n,'['+key+']',2);
          continue;
        }
        if (n<3) continue;
        const word=lower.slice(i,i+n);
        if (word.length===n) {
          let diff=-1;
          for (let j=0;j<n;j++) if (word[j]!==name[j]) {
            if (diff!==-1) { diff=-1; break; }
            diff=j;
          }
          if (diff>=0 && /\p{L}/u.test(word[diff])) add(n,'['+key+':'+(diff+1)+'='+word[diff]+']',lang==='it'?14:10,true);
        }
        for (let j=0;j<n;j++) if (lower.startsWith(name.slice(0,j)+name.slice(j+1),i))
          add(n-1,'['+key+':-'+(j+1)+']',lang==='it'?13:9,true);
      }
      best[i]=choices.sort((a,b)=>a.cost-b.cost).slice(0,8);
    }
    const seen=new Set(), results=[];
    for (const {list} of best[0]) {
      const parts=list.map(sign), key=parts.filter(s=>s.id).map(x=>x.id).join(',');
      if (!key || seen.has(key) || parts.length>14) continue;
      seen.add(key);
      results.push({a,parts});
    }
    return results.slice(0,3);
  }
  return {parse,normalize,explain,lengths,dictionary,propose};
})();
if (typeof module!=='undefined') module.exports=Rebus;
const RebusArt = (() => {
   
  const version2 = new Set('airplane anchor apple arrow blackberry cherry clock coffee colander comet crown cup dove dragon dune eagle fireplace fly hammock harp heart honey hook house lion llama magnet needle net padlock peacock piano pig pomegranate poppy raspberry scarf scythe ship shovel sled spear stairs star table tent train trumpet turnip violin wasp wheel'.split(' '));
  const version3 = new Set('cannon faucet flute funnel pliers scissors tower umbrella'.split(' '));
  function filename(id) {
    if (id === 'screw') return 'screw2';
    if (version3.has(id)) return id+'-3';
    return version2.has(id) ? id+'-2' : id;
  }
  const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
  const box = (w,h,svg) => ({w,h,svg});
  const move = (b,x=0,y=0,transform='') => `<g transform="translate(${x} ${y}) ${transform}">${b.svg}</g>`;
  const scale = (b,x,y=x) => box(b.w*x,b.h*y,move(b,0,0,`scale(${x} ${y})`));
  function run(list,vertical=false,gap=10) {
    const along=vertical?'h':'w', across=vertical?'w':'h';
    const size=Math.max(...list.map(b=>b[across]));
    let length=0;
    const svg=list.map(b=>{
      const offset=(size-b[across])/2;
      const out=vertical?move(b,offset,length):move(b,length,offset);
      length+=b[along]+gap;
      return out;
    }).join('');
    return vertical ? box(size,length-gap,svg) : box(length-gap,size,svg);
  }
  function text(s) {
    const w=[...s].reduce((n,c)=>n+(/[I1 .,:']/.test(c)?10:/[MW]/.test(c)?27:20),0);
    return box(w,36,`<text x="1" y="28" textLength="${w-2}" lengthAdjust="spacingAndGlyphs">${esc(s)}</text>`);
  }
  function parse(s) {
    const m=/^([a-z]+)\((.*)\)$/.exec(s.trim());
    if (!m) return s.trim();
    const args=[];
    let level=0, start=0;
    for (let i=0;i<=m[2].length;i++) {
      const c=m[2][i];
      if (!c || (c===';' && !level)) {
        args.push(parse(m[2].slice(start,i)));
        start=i+1;
      } else level+=(c==='(')-(c===')');
    }
    return {f:m[1],args};
  }
  const colors={red:'#bc221e',blue:'#154fa1',yellow:'#e9bf03',gold:'#ae7612',green:'#116338',pink:'#dc5389',brown:'#783c21',grey:'#727272'};
  function layout(expr) {
    if (typeof expr==='string') return text(expr);
    const {f,args}=expr, [s,t]=args;
    const b=layout(s), {w,h,svg}=b;
    switch(f) {
      case 'ink': {
        const inner=layout(t);
        return box(inner.w,inner.h,`<g fill="${colors[s]}">${inner.svg}</g>`);
      }
      case 'row': case 'col': case 'over': case 'gap': case 'line': {
        const items=args.map(layout);
        if (f==='line') {
          const width=Math.max(...items.map(x=>x.w))+18;
          items.splice(1,0,box(width,2,`<rect width="${width}" height="2"/>`));
        }
        return run(items,!['row','gap'].includes(f),f==='gap'?92:f==='row'?12:3);
      }
      case 'rep': return run(Array(+t).fill(b));
      case 'in': {
         
        const word=typeof s==='string'?s:s.args[1], mid=Math.ceil(word.length/2);
        const outer=x=>typeof s==='string'?text(x):layout({f:'ink',args:[s.args[0],x]});
        return run([outer(word.slice(0,mid)),scale(layout(t),.67),outer(word.slice(mid))],false,4);
      }
      case 'round': {
        const band=run([b,layout(t),b]);
        return run([b,band,b],true,4);
      }
      case 'ring': {
        const r=Math.max(50,s.length*5);
        return box(2*r+38,2*r+38,[...s].map((c,i)=>{
          const a=i*2*Math.PI/s.length, letter=text(c);
          return move(letter,19+r*(1+Math.sin(a))-letter.w/2,1+r*(1-Math.cos(a)));
        }).join(''));
      }
      case 'up': case 'down': return run([...(f==='up'?[...s].reverse():s)].map(text),true,-3);
      case 'rise': case 'fall': {
        const rise=f==='rise';
        return box(w+20,h+w*.5,move(b,rise?0:18,rise?w*.5:0,'rotate('+(rise?-30:30)+')'));
      }
      case 'back': return text([...s].reverse().join(''));
      case 'mirror': return box(w,h,move(b,w,0,'scale(-1 1)'));
      case 'flip': return box(w,h,move(b,w,h,'rotate(180)'));
      case 'tilt': return box(w+h*.35,h+w*.35,move(b,h*.35,0,'rotate(20)'));
      case 'wide': return scale(b,1.9,1);
      case 'thin': return scale(b,.48,1);
      case 'big': return scale(b,2);
      case 'small': return scale(b,.53);
      case 'bold': return box(w,h,`<g font-weight="800" stroke="currentColor" stroke-width="1">${svg}</g>`);
      case 'half': return box(w,h,`<svg width="${w}" height="${h*.52}" overflow="hidden">${svg}</svg>`);
      case 'cross': return box(w,h,svg+`<path d="M0 ${h/2}h${w}" stroke="#a51f18" stroke-width="3"/>`);
      case 'box': return box(w+16,h+16,`<rect x="2" y="2" width="${w+12}" height="${h+12}" fill="none" stroke="currentColor" stroke-width="2"/>`+move(b,8,8));
      case 'corner': case 'left': case 'right': case 'low': case 'high': {
        const pos=f==='corner'?t:{left:'cl',right:'cr',low:'bc',high:'tc'}[f];
        const width=w+200,height=h+90;
        return box(width,height,move(b,'lcr'.indexOf(pos[1])*100,'tcb'.indexOf(pos[0])*45));
      }
      default: throw Error('Unknown rebus layout '+f);
    }
  }
  function words(code,alt) {
    const {w,h,svg}=layout(parse(code)), width=Math.max(308,w+16), height=Math.max(138,h+12);
    return `<svg class="rb-layout" role="img" aria-label="${esc(alt)}" viewBox="${(w-width)/2} ${(h-height)/2} ${width} ${height}" font-size="30" font-weight="500">${svg}</svg>`;
  }
  function picture(part,lang,alt,index,show) {
    const {id,turn,name,count,changes}=part;
    let left='',right='';
    const notes=[];
    for (const {start,end,from,to} of changes) {
      if ((lang==='ru'||lang==='uk') && !to) {
        if (!start) { left+=','.repeat(end); continue; }
        if (end===name.length) { right+='’'.repeat(end-start); continue; }
      }
      const number=lang==='de' || name.toLowerCase().indexOf(from.toLowerCase())!==name.toLowerCase().lastIndexOf(from.toLowerCase());
      const key=number ? Array.from({length:end-start},(_,i)=>start+i+1).join(',') : esc(from.toLowerCase());
       
      notes.push(to ? key+' = '+esc(to) : '<span>− '+(number ? key : '<s>'+key+'</s>')+'</span>');
    }
    const label=show?name:alt+' '+index;
    const file=id==='hand' ? '/img/chance/hand-open.webp' : `/img/rebus/${filename(id)}.png`;
    const image=`<img alt="${esc(label)}" src="${file}">`;
    return `<span class="rb-sign"><span class="rb-drawing">${left}<span class="rb-group${turn?' rb-turn':''}" data-copies="${count}">${image.repeat(count)}</span>${right}</span>${notes.length?'<span class="rb-edit">'+notes.join(' · ')+'</span>':''}</span>`;
  }
  function draw(p,lang,alt,show=false) {
    if (p.layout) return words(p.layout,show?p.why:alt);
    let index=0;
    return '<div class="rb-line">'+p.parts.map(x=>{
      if (x.id) return picture(x,lang,alt,++index,show);
      if (x.text) return '<span class="rb-type">'+esc(x.text)+'</span>';
      return `<span class="rb-pos rb-${x.kind}" role="img" aria-label="${esc(show?x.read:alt)}"><b>${esc(x.a)}</b><b>${esc(x.b)}</b></span>`;
    }).join('')+'</div>';
  }
  return {draw,esc};
})();
if (typeof module!=='undefined') module.exports=RebusArt;
(() => {
  const $=id=>document.getElementById(id);
  const {game,t,words,signs,other}=JSON.parse($('cfg').textContent);
  const lang=document.documentElement.lang, maker=game==='rebusmaker';
  const art=$('rb-art'), sheet=$('sheet'), next=$('new'), length=$('rb-length');
  let current, printList=[];
  const draw=(p,names=false)=>RebusArt.draw(p,lang,t.picture,names);
  const paint=(p,names=false)=>{
    current=p;
    art.innerHTML=draw(p,names);
    Soli.write(length,Rebus.lengths(p.a));
  };
  function prepare(list) {
    printList=list;
    const [clues,answers]=document.querySelectorAll('#rb-print ol');
    const esc=RebusArt.esc;
    clues.innerHTML=list.map(p=>'<li><b>'+Rebus.lengths(p.a)+'</b>'+draw(p)+'</li>').join('');
    answers.innerHTML=list.map(p=>'<li><strong>'+esc(p.a)+'</strong><br>'+esc(Rebus.explain(p))+'</li>').join('');
  }
  if (sheet) sheet.onclick=async()=>{
    sheet.disabled=true;
    await Promise.all([...document.querySelectorAll('#rb-print img')].map(img=>img.decode().catch(()=>{})));
    sheet.disabled=false;
    if (printList.length) window.print();
  };
  if (maker) {
    const input=$('rb-input'), url=$('rb-url'), alt=$('rb-alt'), status=$('rb-status');
    let versions=[], index=0;
    function select(i) {
      index=i;
      const p=versions[index];
      status.textContent=p?'':t.empty;
      if (sheet) sheet.disabled=!p;
    next.disabled=art.hidden=length.hidden=$('rb-options').hidden=!p;
      url.hidden=true;
      alt.hidden=versions.length<2;
      if (!p) { prepare([]); return; }
      paint(p,true);
      $('rb-reading').textContent=Rebus.explain(p);
      Soli.write(alt,t.another+' · '+(i+1)+' / '+versions.length);
      prepare([p]);
    }
    function make() {
      versions=Rebus.propose(input.value.trim().normalize(),words,lang);
      select(0);
    }
    input.addEventListener('focus',()=>input.select(),{once:true});
    input.oninput=()=>{
      if (sheet) sheet.disabled=true;
    next.disabled=true;
      url.hidden=true;
      status.textContent='';
      $('rb-options').hidden=art.hidden=length.hidden=true;
      prepare([]);
    };
    $('rb-make').onsubmit=e=>{e.preventDefault();make();};
    alt.onclick=()=>select((index+1)%versions.length);
    next.onclick=async()=>{
      const payload=new TextEncoder().encode(current.a);
      url.value=location.origin+other+'#rb='+index+btoa(String.fromCharCode(...payload));
      try {
        await navigator.clipboard.writeText(url.value);
        status.textContent=t.copied;
      } catch {
        url.hidden=false;
        url.select();
      }
    };
    make();
    return;
  }
  const deck=t.deck.map(({a,clue,why},i)=>{
    const [kind,level,sound,code]=signs[i];
    return Rebus.parse([kind,level,a+(sound?'~'+sound:''),code,clue,why].join('|'));
  });
  const levels=[1,2,3].map(n=>deck.filter(p=>p.level===n));
  const opt=$('opt'), guess=$('guess'), tray=$('rb-tray'), note=$('rb-note'), end=$('rb-end');
   
  const clean=s=>s.replace(/[,!?]/g,'');
  const reset=Riddle.tray(guess,tray,$('letters'),()=>clean(current.a),lang,t.undo,()=>{});
  const daily=Soli.challenge(t,game,()=>({started:!end.hidden||!!guess.value}));
  let date='', start, hints, step, last=deck[0], protect=0;
  function show(p,today=false) {
    Soli.round?.();
    date=today?Soli.dealDate():'';
    if (!today && p.level) last=p;
    if (p.level && location.hash.startsWith('#rb=')) history.replaceState(history.state,'',location.pathname);
    const list=levels[p.level-1], i=list?.indexOf(p);
    opt.selectedIndex=(p.level||1)-1;
    opt.hidden=!list;
    $('day').setAttribute('aria-pressed',String(today));
    Soli.write($('rb-number'),list?opt.selectedOptions[0].text+' · '+(i+1)+' / '+list.length:t.gameName);
    document.querySelector('#rb-index [aria-current]')?.removeAttribute('aria-current');
    document.querySelector('#rb-index [data-index="'+deck.indexOf(p)+'"]')?.setAttribute('aria-current','true');
    paint(p);
    const pictures=p.parts?.filter(x=>x.id) || [];
    hints=[p.clue,...pictures.map((x,j)=>t.picture+' '+(j+1)+' · '+x.name),Riddle.hint(clean(p.a),t.hint)].filter(Boolean);
    step=0;
    guess.value=note.textContent='';
    $('hint').disabled=false;
    $('rb-names').hidden=!pictures.length && !p.layout;
    end.hidden=true;
    $('rb-play').hidden=false;
    reset();
    start=Date.now();
    daily(date);
    if (date && Soli.store.getItem('solicards-seen-'+Soli.dailyKey(game))===date) finish(false,false);
    prepare(list?Array.from({length:4},(_,j)=>list[(i+j)%list.length]):[p]);
  }
  function finish(ok,attempt) {
    if (attempt) Soli.told?.(ok);
    if (!end.hidden) return;
    $('rb-play').hidden=$('hint').disabled=true;
    end.hidden=false;
    const result=end.querySelector('strong');
    result.textContent=(ok?'✓ ':attempt?' → ':'')+current.a;
    if (attempt && !ok) {
      const wrong=document.createElement('span');
      wrong.textContent='✗ '+guess.value;
      result.prepend(wrong);
    }
    end.querySelector('p').textContent=Rebus.explain(current);
    protect=performance.now()+350;
    if (!ok && date) {
      Soli.store.setItem('solicards-seen-'+Soli.dailyKey(game),date);
      Soli.finish(game,date);
    }
    if (ok && date) daily(date,Math.min(86399,Math.max(1,Math.round((Date.now()-start)/1000))));
    $('again').focus({preventScroll:true});
  }
  $('rb-form').onsubmit=e=>{
    e.preventDefault();
    Soli.played(!guess.value.trim());
    if (guess.value.trim()) finish(Riddle.matches(clean(current.a),clean(guess.value),lang),true);
  };
  $('reveal').onclick=()=>{ Soli.played(true); Soli.round?.(); finish(false,false); };
  $('hint').onclick=()=>{
    note.textContent=hints[step++];
    $('hint').disabled=step>=hints.length;
  };
  $('rb-names').onclick=()=>{
    paint(current,true);
    note.textContent=current.layout?current.why:current.parts.filter(x=>x.id).map(x=>x.name).join(' · ');
  };
  function change(p,today=false) {
    const restore=()=>{opt.selectedIndex=(current.level||1)-1;};
    if (!end.hidden && performance.now()<protect) return restore();
    if (end.hidden && guess.value) Soli.confirmNew(t,()=>show(p,today),today?t.daily:t.gameName,restore);
    else show(p,today);
  }
  function day() { return Riddle.daily(deck,Soli.dealDate()); }
  $('day').onclick=()=>{ const go=date!==Soli.dealDate(); change(go?day():last,go); };
  opt.onchange=()=>change(levels[opt.selectedIndex][0]);
  $('again').onclick=next.onclick=()=>{
    const list=levels[current.level-1];
    change(list?list[(list.indexOf(current)+1)%list.length]:last);
  };
  $('rb-index').onclick=e=>{
    const button=e.target.closest('button');
    if (!button) return;
    $('rb-index').open=false;
    change(deck[+button.dataset.index]);
    document.querySelector('.bar').scrollIntoView({block:'start'});
  };
  function open() {
    const m=/^#rb=([012])([a-zA-Z0-9+/=]{1,360})$/.exec(location.hash);
    if (m) {
      try {
        const a=new TextDecoder().decode(Uint8Array.from(atob(m[2]),c=>c.charCodeAt(0)));
        const puzzle=Rebus.propose(a,Rebus.dictionary(deck,words),lang)[+m[1]];
        if (puzzle) return show(puzzle);
      } catch {   }
    }
    if (new URLSearchParams(location.search).has('daily')) show(day(),true);
    else show(last);
  }
  addEventListener('hashchange',()=>{if (location.hash.startsWith('#rb=')) open();});
  open();
})();
