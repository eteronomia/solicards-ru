(()=>{
 
 
 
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
 
 
const WordSearch = (() => {
  const reverse = s => s.split('').reverse().join('');
  const cache = new Map();
  function lines(n) {
    if (cache.has(n)) return cache.get(n);
    const all = [];
    for (const [dx,dy] of [[1,0],[0,1],[1,1],[-1,1]]) {
      for (let i=0; i<n*n; i++) {
        let x=i%n, y=Math.floor(i/n);
        if (x-dx>=0 && x-dx<n && y>=dy) continue;
        const line=[];
        for (; x>=0 && x<n && y<n; x+=dx,y+=dy) line.push(y*n+x);
        all.push(line);
      }
    }
    cache.set(n,all);
    return all;
  }

  const wordCount = n => n===8 ? 5 : n===10 ? 7 : 9;
  function make({alphabet,groups,blocked,plain},theme,n,seed) {
    function random(limit) {
      seed = (Math.imul(seed,1664525)+1013904223) >>> 0;
      return Math.floor(seed / 4294967296 * limit);
    }
    const group = groups[theme];
    const count = group.custom ? group.words.length : wordCount(n);
     
     
    const beginner = group.custom ? group.easy : n===8 && (group.levels || group.grades || seed<65536);
    const pool = (group.levels?.[n] || group.words).filter(w=>w.length<=n);
    const rank = new Map();
    if (group.grades) {
      const recent=group.recent || [];
      for (const [i,w] of group.words.entries()) {
        const grade=group.grades[i], age=recent.indexOf(w)+1;
        const hard=n===8 && grade===3;
        rank.set(w,Number(hard)*4*(recent.length+1)+4*age+Math.abs(grade-(n-6)/2));
      }
    }
    const index = Object.create(null);
    function add(s,id) {
      let node = index;
      for (const c of s) node = node[c] || (node[c] = {});
      node.id = id;
    }
    for (const s of blocked) add(s,-1);
     
    const bare = plain && alphabet.map((c,k)=>/^[A-Z]./.test(c.normalize('NFD')) ? alphabet.indexOf(c.normalize('NFD')[0]) : k);
    const grid = Array(n*n);
    const decode = c => alphabet[c.charCodeAt(0)-256];
     
     
    function check(fixed,paths) {
      const seen = new Set();
      for (const line of lines(n)) for (let i=0; i<line.length; i++) {
        let node=index;
        for (let j=i; j<line.length; j++) {
          node=node[grid[line[j]]];
          if (!node) break;
          if (node.id===undefined) continue;
           
           
          if (node.id===-1 && (group.levels || group.custom) && paths.some(path=>{
            const a=path.indexOf(line[i]), b=path.indexOf(line[j]);
            return a>=0 && b>=0 && Math.abs(a-b)===j-i;
          })) continue;
          const path=paths[node.id];
          if (path && (path[0]===line[i] && path.at(-1)===line[j] ||
                       path[0]===line[j] && path.at(-1)===line[i])) {
            seen.add(node.id);
            continue;
          }
          for (let k=j; k>=i; k--) if (!fixed[line[k]]) return line[k];
          return -1;
        }
      }
      return seen.size===count ? null : -1;
    }
    for (let round=0; round<(group.custom ? 36 : 300); round++) {
      grid.fill('');
      const paths=[], chosen=[];
      const order=pool.slice();
      for (let i=order.length-1;i>0;i--) {
        const j=random(i+1);
        [order[i],order[j]]=[order[j],order[i]];
      }
       
       
      if (group.grades && round<20) order.sort((a,b)=>rank.get(a)-rank.get(b));
      for (const w of order) {
        if (chosen.some(v=>[v,reverse(v)].some(r=>r.includes(w)||w.includes(r)))) continue;
        chosen.push(w);
        if (chosen.length===count) break;
      }
      if (chosen.length<count) continue;
      chosen.sort((a,b)=>b.length-a.length);
      for (const word of chosen) {
        for (let attempt=0; attempt<100; attempt++) {
          const [dx,dy]=[[1,0],[0,1],[1,1],[-1,1]][random(beginner ? 2 : 4)];
          const x=random(n-Math.abs(dx)*(word.length-1))+(dx<0 ? word.length-1 : 0);
          const y=random(n-dy*(word.length-1));
          const path=Array.from(word,(_,j)=>x+y*n+j*(dx+n*dy));
          if (!beginner && random(2)) path.reverse();
          if (path.some((p,j)=>grid[p] && grid[p]!==word[j])) continue;
          path.forEach((p,j)=>grid[p]=word[j]);
          paths.push(path);
          break;
        }
        if (paths.length!==chosen.indexOf(word)+1) break;
      }
      if (paths.length!==count) continue;
      chosen.forEach((w,i)=>{ add(w,i); add(reverse(w),i); });
      const fixed=grid.slice();
       
      const own=[...new Set(chosen.join(''))];
      const filler=()=>{
        const k=random(alphabet.length), c=String.fromCharCode(256+k);
        return !bare || bare[k]===k || own.includes(c) ? c : bare[k]<0 ? own[k%own.length] : String.fromCharCode(256+bare[k]);
      };
      for (let i=0;i<grid.length;i++) if (!grid[i]) grid[i]=filler();
      for (let k=0;k<100;k++) {
        const p=check(fixed,paths);
        if (p===null) return {n,theme,cells:grid.map(decode),paths,words:chosen.map(w=>[...w].map(decode).join(''))};
        if (p<0) break;
        grid[p]=filler();
      }
      chosen.forEach(w=>{ add(w,blocked.includes(w)?-1:undefined); add(reverse(w),blocked.includes(reverse(w))?-1:undefined); });
    }
    if (group.custom) return null;
    throw Error('Cannot place '+groups[theme].name+' on '+n);
  }
  const calendar = typeof nearby==='function' ? nearby : require('./season-dates.js');
  function daily(data,date,country=globalThis.soliCountry) {
    const day = Date.parse(date+'T00:00:00Z')/86400000;
    const civil=new Date(date+'T12:00:00');
    const active=calendar(civil,country), feast=calendar(civil,country,true);
    const ordinary=[], special=[];
    data.groups.forEach(({season},i)=>{
      if (!season) ordinary.push(i);
      else if (active.includes(season) && (feast.includes(season) || day%7===0)) special.push(i);
    });
    const index=special[0] ?? ordinary[(day%ordinary.length+ordinary.length)%ordinary.length];
    return make(data,index,10,day);
  }
   
  function schedule(date,holiday,country='') {
    const seed=Date.parse(date+'T00:00:00Z')/86400000;
    const active=calendar(new Date(date+'T12:00:00'),country);
    const ordinary=[0,7,18,1,16,5,21,3,22,10,17,6,9,25,11,15,20,8,29,27,13,28,19,23,24];
    const seasonal=active.includes('summer')?2:active.includes('spring')?14:active.includes('fall')?4:12;
    const festival=holiday && active.includes(holiday);
    const week=Math.floor(seed/7), day=seed-week*7;
    const i=week*6+day;
    const feast=offset=>{
      const civil=new Date(date+'T12:00:00');
      civil.setDate(civil.getDate()+offset);
      return calendar(civil,country,true).includes(holiday);
    };
    const exact=festival && feast(0) && !feast(-1);
    const special=festival && week%2===0 && !feast(-1) && !feast(1);
    const theme=exact?26:day===6?(special?26:seasonal):ordinary[(i%25+25)%25];
    return {version:2,date,theme,n:10,seed,found:[]};
  }
   
   
   
  const SERIES=32;
  function replay(data,{version,theme,n,seed,date}) {
    if (version!==2) throw Error('Unknown grid version');
    const group={...data.groups[0]};
    const grades=[1,2,3].map(g=>group.words.filter((w,i)=>w.length<=n && group.grades[i]===g));
    let order, turn;
    if (!date) {
      let state=Math.imul(Math.floor(seed/SERIES)+1,2654435761)>>>0;
      order=(n===8 ? [1,2] : n===10 ? [2,1,3] : [3,2,1]).flatMap(g=>{
        const words=grades[g-1].slice();
        for (let i=words.length-1;i>0;i--) {
          state=(Math.imul(state,1664525)+1013904223)>>>0;
          const j=Math.floor(state/4294967296*(i+1));
          [words[i],words[j]]=[words[j],words[i]];
        }
        return words;
      });
      turn=seed%SERIES;
    } else if ([2,4,12,14].includes(theme)) {
      order=group.words.flatMap((_,i)=>grades.map(list=>list[i]).filter(Boolean));
      turn=Math.floor(seed/7);
    }
    if (order) {
       
      const step=Math.min(wordCount(n)+2,Math.floor(order.length/2));
      const start=((turn*step)%order.length+order.length)%order.length;
      group.recent=order.slice(start).concat(order.slice(0,start));
    }
    const game=make({...data,groups:[group],plain:true},0,n,seed);
    game.theme=theme;
    game.ids=game.paths.map(path=>path.map(i=>String.fromCharCode(256+data.alphabet.indexOf(game.cells[i]))).join(''));
    if (group.forms) game.forms=game.ids.map(id=>group.forms[group.words.indexOf(id)]);
    return game;
  }
  return {make,daily,wordCount,schedule,replay,SERIES};
})();
if (typeof module !== 'undefined') module.exports = WordSearch;



const sizes=[10,14,20];
function letters(text,lang,cross) {
  let word=text.normalize().replace(/[ ’'-]/g,'').replaceAll('ß','ẞ').toUpperCase();
  if (!cross) return word;
  if (lang==='de') word=word.replaceAll('Ä','AE').replaceAll('Ö','OE').replaceAll('Ü','UE');
  return word.replaceAll('ẞ','SS').replaceAll('Œ','OE').replaceAll('Æ','AE')
    .replaceAll('Ñ',lang==='es'?'~':'N').normalize('NFD').replace(/\p{M}/gu,'').replaceAll('~','Ñ');
}

 
function pack(input) {
  return '1.'+btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(input))))
    .replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
}
function unpack(hash) {
  if(hash.length>2000 || !/^1\.[\w-]+$/.test(hash)) throw Error();
  const bytes=Uint8Array.from(atob(hash.slice(2).replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
  const a=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
  if(!Array.isArray(a)||a.length!==4||![0,1,2].includes(a[0])||typeof a[1]!=='boolean'||
    typeof a[2]!=='string'||typeof a[3]!=='string'||a[2].length>48||a[3].length>2600) throw Error();
  return a;
}

 
 
function crossword(words,n) {
  let seed=135, count=0, gridText;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let trial=0;trial<40 && count<words.length;trial++) {
    const grid=Array(n*n).fill('#'), placed=[], occupied=[];
    const order=words.slice();
    for(let i=order.length-1;i>0;i--) {
      const j=Math.floor(random()*(i+1));
      [order[i],order[j]]=[order[j],order[i]];
    }
    if(!trial) order.sort((a,b)=>b.length-a.length);
    function put(word,start,step) {
      placed.push(word);
      for(let j=0;j<word.length;j++) {
        const cell=start+j*step;
        if(grid[cell]==='#') occupied.push(cell);
        grid[cell]=word[j];
      }
    }
    const first=order.shift();
    put(first,Math.floor(n/2)*n+Math.floor((n-first.length)/2),1);
    function fit(word) {
      let choice, score=0;
      for(const cell of occupied) for(let j=word.indexOf(grid[cell]);j>=0;j=word.indexOf(grid[cell],j+1)) {
        for(const step of [1,n]) {
          const start=cell-j*step, along=step===1?cell%n:Math.floor(cell/n), left=along-j;
          const across=step===1?Math.floor(cell/n):cell%n, side=step===1?n:1;
          if(left<0 || left+word.length>n || left && grid[start-step]!=='#' ||
             left+word.length<n && grid[start+word.length*step]!=='#') continue;
          let hits=0, valid=true;
          for(let k=0;k<word.length;k++) {
            const p=start+k*step;
            if(grid[p]!=='#') {
              if(grid[p]!==word[k] || k && grid[p-step]!=='#' || k+1<word.length && grid[p+step]!=='#') valid=false;
              hits++;
            } else if(across && grid[p-side]!=='#' || across<n-1 && grid[p+side]!=='#') valid=false;
            if(!valid) break;
          }
          if(valid && hits+random()>score) {
            score=hits+random()*.9;
            choice=[start,step];
          }
        }
      }
      if(choice) put(word,...choice);
    }
    let previous;
    while(previous!==placed.length) {
      previous=placed.length;
      for(const word of order) if(!placed.includes(word)) fit(word);
    }
    if(placed.length>count) {
      count=placed.length;
      const shift=axis=>{
        const values=occupied.map(axis);
        return Math.floor((n-1-Math.min(...values)-Math.max(...values))/2);
      };
      const offset=shift(i=>i%n)+n*shift(i=>Math.floor(i/n));
      const centered=Array(n*n).fill('#');
      for(const i of occupied) centered[i+offset]=grid[i];
      gridText=centered.join('');
    }
  }
  const grid=gridText;
  const entries=crosswordRuns(grid).map(e=>({...e,answer:e.cells.map(i=>grid[i]).join('')}));
  return {n,grid,entries,words:entries.map(e=>e.answer)};
}

function search(words,n,easy,data) {
  const {alphabet,blocked}=data;
  const encode=w=>[...w].map(c=>String.fromCharCode(256+alphabet.indexOf(c))).join('');
  const chosen=[];
  for(const w of words.slice().sort((a,b)=>b.length-a.length))
    if(!chosen.some(v=>v.includes(w)||v.includes([...w].reverse().join('')))) chosen.push(w);
  while(chosen.length) {
    const group={custom:true,easy,words:chosen.map(encode)};
    const puzzle=WordSearch.make({alphabet:{...alphabet,length:26},blocked,groups:[group]},0,n,421);
    if(puzzle) return puzzle;
    chosen.pop();
  }
}

 
 
const date=/^(?:(?:0?[1-9]|[12]\d|3[01])[.-](?:0?[1-9]|1[0-2])[.-])?(?:1\d|20)\d\d(?: ?- ?(?:1\d|20)\d\d)?$/;
const contact=s=>/[\p{L}\d-]\.\p{L}{2,}|\d\.\d+\.\d+\.\d/u.test(s) || s.split(/\p{L}+/u).some(part=>{
  const run=part.replace(/[., ]000(?!\d)/g,'').replace(/^\D+/,'').replace(/\D+$/,'');
  return run.replace(/\D/g,'').length>6 && !date.test(run);
});
 
const ours=s=>s.normalize('NFKD').replace(/[^\p{L}]/gu,'').toLowerCase().includes('solicards');
const plain=(s,longest)=>s.length<=longest && /^[\p{Script=Latin} 0-9.,!?¿¡:;'"’“”«»()\-]+$/u.test(s) && !contact(s) && !ours(s);

function make({lang,cross,data},[size,easy,title,text]) {
  const n=sizes[size], words=[], clues={}, errors=[];
  const lines=text.normalize().split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
  if(title && !plain(title,48)) errors.push(['plain','']);
  if(lines.length>20 || text.length>2600) errors.push(['limit','']);
  for(const line of lines.slice(0,20)) {
    const colon=cross?line.indexOf(':'):-1;
    const raw=(colon<0?line:line.slice(0,colon)).trim();
    const word=letters(raw,lang,cross), clue=colon<0?'':line.slice(colon+1).trim();
    const label=raw.slice(0,32);
    if(!/^[a-zA-ZÀ-ÖØ-öø-ÿŒœẞ ’'-]+$/u.test(raw)||word.length<2 ||
       (cross?!/^[A-ZÑ]+$/.test(word):[...word].some(c=>!data.alphabet.includes(c)))) errors.push(['letters',label]);
    else if(word.length>n) errors.push(['long',label]);
    else if(words.includes(word)) errors.push(['duplicate',label]);
    else if(cross&&!clue) errors.push(['missing',label]);
    else if(cross && !plain(clue,90)) errors.push(['plain',label]);
    else { words.push(word); clues[word]=clue; }
  }
  const game=words.length && (cross?crossword(words,n):search(words,n,easy,data));
  for(const w of words) if(!game || !game.words.includes(w)) errors.push(['fit',w]);
  return {...game,clues,errors};
}
 
 
const fitLetters = places => {
  const pen=document.createElement('canvas').getContext('2d'), widths=new Map();
  pen.font='700 100px '+getComputedStyle(document.body).fontFamily;
  for (const el of places) {
    const c=el.textContent;
    if (!widths.has(c)) widths.set(c,pen.measureText(c).width/100);
    if (widths.get(c)>1.1) el.style.setProperty('--wide',widths.get(c).toFixed(2));
  }
};
const MakeWords=(()=>{
  const $=id=>document.getElementById(id);
  const t=JSON.parse($('cfg').textContent);
  const example=[1,true,t.topic,t.example];
  if(t.embed) {
    addEventListener('hashchange',()=>location.reload());
    try {
      const input=location.hash?unpack(location.hash.slice(1)):example;
      const play=make(t,input);
      if(!play.words?.length || play.errors.length) throw Error();
      $('mw-heading').textContent=input[2];
      $('mw-author').hidden=!location.hash;
      return {play};
    } catch {
      $('mw-heading').textContent=t.invalid;
      document.querySelector('.desk').hidden=document.querySelector('.bar').hidden=true;
      return {};
    }
  }

  const title=$('mw-title'), words=$('mw-words'), size=$('opt'), easy=$('mw-easy');
  const message=$('mw-message'), link=$('mw-link'), copy=$('new'), print=$('mw-print');
  let sample=true, puzzle, heading, href;
  function refresh() {
    heading=title.value.trim() || (sample?t.topic:'');
    const input=[+size.value,easy?.checked??true,heading,sample?t.example:words.value];
    puzzle=make(t,input);
    const ok=puzzle.words?.length && !puzzle.errors.length;
    $('mw-preview').innerHTML=puzzle.words?.length?preview(puzzle):'';
    const issues=new Map();
    for(const [key,word] of puzzle.errors) {
      if(!issues.has(key)) issues.set(key,[]);
      if(word) issues.get(key).push(word);
    }
    message.replaceChildren();
    for(const [key,labels] of issues) {
      const row=document.createElement('div');
      row.textContent=(labels.length?labels.join(', ')+'. ':'')+(key==='fit'?t.fit[+t.cross]:t[key]);
      message.append(row);
    }
    link.hidden=true;
    link.value='';
    href=ok?location.origin+'/embed'+location.pathname+'#'+pack(input):'';
    if(href.length>2000) message.textContent=t.oversize;
    if (print) print.disabled=!ok;
    copy.disabled=!ok || href.length>2000;
  }
  words.oninput=()=>{
    sample=false;
    words.placeholder=t.input[+t.cross];
    title.placeholder=t.titleLabel;
    refresh();
  };
  title.oninput=size.onchange=refresh;
  if(easy) easy.onchange=refresh;
  document.addEventListener('keydown',e=>{
    if(sample && e.target===document.body && !e.metaKey && !e.ctrlKey && !e.altKey && e.key.length===1) {
      e.preventDefault();
      words.focus();
      words.value=e.key;
      words.oninput();
    }
  });
  copy.onclick=async()=>{
    const current=href;
    try {
      await navigator.clipboard.writeText(current);
      if(href===current) message.textContent=t.copied;
    } catch {
      if(href!==current) return;
      link.hidden=false;
      link.value=current;
      link.select();
    }
  };
  if (print) print.onclick=()=>window.print();
  const sheets=$('mw-sheets');
  function add(parent,tag,text) {
    const node=document.createElement(tag);
    if(text) node.textContent=text;
    parent.append(node);
    return node;
  }
  addEventListener('beforeprint',()=>{
    sheets.replaceChildren();
    if(!print || print.disabled) return;
    for(const answer of [false,true]) {
      const page=add(sheets,'article');
      add(page,'h2',[heading||t.name,answer?t.solution:''].filter(Boolean).join(' · '));
      const board=add(page,'div');
      board.className='mw-grid';
      board.innerHTML=preview(puzzle,answer);
      if(t.cross && !answer) {
        const clues=add(page,'section');
        for(const [i,dir] of t.dirs.entries()) {
          const entries=puzzle.entries.filter(e=>+e.down===i);
          if(entries.length) add(clues,'h3',dir);
          for(const e of entries) {
            const row=add(clues,'div');
            add(row,'b',e.number+' ');
            add(row,'span',puzzle.clues[e.answer]);
          }
        }
        page.classList.toggle('mw-many',clues.textContent.length>600 || puzzle.words.length>14);
      } else if(!t.cross) {
        const list=add(page,'ul');
        for(const word of puzzle.words) add(list,'li',word);
        page.classList.toggle('mw-many',list.textContent.length>130);
      }
    }
  });
  addEventListener('afterprint',()=>sheets.replaceChildren());
  refresh();
})();
(() => {
  const $ = id=>document.getElementById(id);
  const t=JSON.parse($('cfg').textContent), lang=Soli.edition;
  const made=t.game==='searchmaker';
  if(made && !MakeWords.play) return;
  const board=$('ws-board'), list=$('ws-words'), theme=$('ws-theme'), size=$('opt'), big=$('ws-big');
  const config=t.data?.bank;
  const bank=config && wordThemes(config,theme,i=>{
    theme.selectedIndex=i;
    theme.onchange({currentTarget:theme});
  });
  const key='solicards-wordsearch-v1-'+lang;
  const current=t.banks?.at(-1);
  let state={};
   
  function fresh(theme=0,n=10) {
    const next=state.turn?.[theme]+1;
    const seed=!bank ? 10000+Math.floor(Math.random()*55536) :  
      next>0 && next%WordSearch.SERIES && next<32768 ? next : Math.floor(Math.random()*1024)*WordSearch.SERIES;
    return {bank:current,...(bank?{version:2}:{}),theme,n,seed,found:[]};
  }
  state.regular=fresh();
  if(!made) try {
    const saved=JSON.parse(Soli.store.getItem(key));
    const own=saved?.regular;
    if (!t.season && own && Number.isInteger(own.theme) && own.theme>=0 && own.theme<32 &&
        Number.isInteger(own.seed) && own.seed>=0 && own.seed<2**32 && [8,10,12].includes(own.n)) {
      own.bank ?? (own.bank = t.banks[0]);
      const valid=own.version ? bank && t.data.groups[own.theme] :
        own.bank!==current || (bank ? config.oldNames : t.data.groups)[own.theme];
      if (t.banks.includes(own.bank) && valid) state=saved;
    }
  } catch {}
  if (!Array.isArray(state.regular.found)) state.regular.found=[];
  let suspended;  
  const save=()=>{try { if (slot!==suspended && !made && !t.season && !slot?.shared) Soli.store.setItem(key,JSON.stringify(state)); } catch {}};
  let printing, game, slot, data=t.data, ticket=0, cells, marks, start, press, cursor=0, hint=-1;

  function stroke(a,b,color) {
    const n=game.n;
    return `<line x1="${a%n+.5}" y1="${Math.floor(a/n)+.5}" x2="${b%n+.5}" y2="${Math.floor(b/n)+.5}" stroke="${color}" stroke-width=".8" stroke-linecap="square"/>`;
  }
  function overlay(lines) {
    return `<svg viewBox="0 0 ${game.n} ${game.n}" aria-hidden="true">${lines}</svg>`;
  }
  function highlight(i) {
    const path=game.paths[i];
    return stroke(path[0],path.at(-1),['#83d9ae','#ffd47d','#99d4ec','#d3c1f5'][i%4]);
  }
  function aligned(a,b) {
    const dx=Math.abs(b%game.n-a%game.n);
    const dy=Math.abs(Math.floor(b/game.n)-Math.floor(a/game.n));
    return !dx || !dy || dx===dy;
  }
  let pencil;
  function paint(end=start,tip) {
    if (start!=null && pencil?.parentNode===marks) {
      const stop=aligned(start,end) ? end : start;
      const coords=[start%game.n,Math.floor(start/game.n),tip?.x ?? stop%game.n,tip?.y ?? Math.floor(stop/game.n)];
      ['x1','y1','x2','y2'].forEach((key,i)=>{
        const value=String(coords[i]+.5);
        if (pencil.getAttribute(key)!==value) pencil.setAttribute(key,value);
      });
      return;
    }
    let lines=slot.found.map(highlight).join('');
    if (start!=null) lines+=stroke(start,aligned(start,end) ? end : start,'#f9c657');
    marks.innerHTML=lines;
    pencil=start==null ? null : marks.lastElementChild;
  }
  function update() {
    if (start!=null) cells[start]?.removeAttribute('aria-pressed');
    start=press=null;
    paint();
    for (const [i,li] of [...list.children].entries()) {
      if (slot.found.includes(i) && !li.classList.contains('ws-found')) {
        li.classList.add('ws-found');
        li.setAttribute('aria-label','✓ '+game.words[i]);
      }
    }
    const done=slot.found.length===game.words.length;
    slot.done=done;
    $('hint').disabled=done;
    const message=done ? '✓ '+t.won : '';
    if ($('ws-status').textContent!==message) $('ws-status').textContent=message;
    if (done) {
      for (const i of game.paths[slot.found.at(-1)]) cells[i].classList.add('ws-last');
      if(made) { $('ws-result').hidden=false; return; }
      const panel=$('ws-result');
      const all=game.words.length+' / '+game.words.length;
      panel.querySelector('p').textContent=all;
      EndShow.review(t,all,{board,anchor:$('ws-status'),panel,won:true});
    }
    if (done && slot.date) Soli.finish('wordsearch',slot.date);
    save();
  }
  const challenge = !made && Soli.challenge(t,null,() => ({
    started:slot.found.length, resume:state.regular.found.length && !state.regular.done ? () => open(false) : null
  }));
  const wordList=(reading=true)=>game.words.map((word,i)=>{
    const form=reading && game.forms?.[i];
    return `<li>${word}${form && form!==word?'<small> ('+form+')</small>':''}</li>`;
  }).join('');
  const banks=new Map([[current,t.data]]);
  async function archive(id) {
    if (!banks.has(id)) {
      const response=await fetch('/word-grid-'+id+'.json');
      if (!response.ok) throw Error();
      banks.set(id,await response.json());
    }
    return banks.get(id);
  }
  let title;
  function open(daily, sheet, loaded) {
    const id=++ticket;
    const date=daily && Soli.dealDate();
    function resume(value) {
      if (id===ticket) open(daily,sheet,daily && date!==Soli.dealDate()?undefined:value);
    }
    function unavailable() {
      if (id!==ticket) return;
      if (!game) {
         
        if (daily) return open(false);
        const old=state.regular;
        state.regular=fresh();
        suspended=state.regular;
        open(false);
        state.regular=old;
      }
      else { theme.selectedIndex=game.theme; size.value=game.n; }
    }
    if (daily && state.daily?.date!==date) state.daily=bank && wordVersion(date)===2 ?
      WordSearch.schedule(date,config.holiday,globalThis.soliCountry || config.country) : {date,found:[]};
    const next=sheet?.shared ?? (daily?state.daily:state.regular);
    if (!made) {
      next.bank ?? (next.bank = daily && bank && !next.version ? t.banks[0] : current);
      if (next.version===2) next.bank=current;  
      if (next.bank!==current && !loaded) {
        archive(next.bank).then(resume).catch(unavailable);
        return;
      }
    }
    if (bank && daily && !next.version) next.country?? (next.country =globalThis.soliCountry || '');
    if (bank && !loaded) {
      const data=bank.get(next.version===2?next.theme:-1);
      if (data.then) return data.then(resume).catch(unavailable);
      loaded=data;
    }
    if(made) $('ws-result').hidden=true;
    else EndShow.reset();
    if (!sheet?.shared) state.active=daily;
    slot=next;
    Soli.round?.(slot.found.length);
    data=loaded || t.data;
    if (bank && slot.version===2) {
      game=sheet?.game ?? WordSearch.replay(data,slot);
      if (!daily && !slot.shared) (state.turn?? (state.turn ={}))[slot.theme]=slot.seed;
      title=data.groups[0].name;
    } else {
      game=sheet?.game ?? (daily ? WordSearch.daily(data,slot.date,slot.country) : WordSearch.make(data,slot.theme,slot.n,slot.seed));
      title=data?.groups?.[game.theme]?.name;
      if (daily) Object.assign(slot,{theme:game.theme,n:game.n,seed:Date.parse(slot.date+'T00:00:00Z')/86400000});
    }
     
    const words=JSON.stringify(game.words);
    if (slot.words && slot.words!==words || !Array.isArray(slot.found)) slot.found=[];
    slot.words=words;
    slot.found=[...new Set(slot.found.filter(i=>Number.isInteger(i) && i>=0 && i<game.paths.length))];
    if(!made) {
      const url=new URL(location.href), code=sheet?.code ?? SearchCode.of(slot);
      const link=$('ws-link');
      link.hidden=!code || !!t.season;  
      link.textContent=code;
      link.href=t.path+'#ws='+code;
      $('ws-error').textContent='';
      $('ws-code').value='';
      if (slot.shared) url.hash='ws='+code;
      else if (url.hash.startsWith('#ws=')) url.hash='';
      if (url.hash!==location.hash) history.replaceState(history.state,'',url);
      if (daily && !url.searchParams.has('daily')) {
        url.searchParams.set('daily','');
        history.replaceState(history.state,'',url);
      } else if (!daily && url.searchParams.has('daily')) {
        url.searchParams.delete('daily');
        history.replaceState(history.state,'',url);
      }
      $('day').setAttribute('aria-pressed',String(daily));
      challenge(slot.date);
      if (t.season) printing.activate(game,sheet,code,data.groups[game.theme]);
      theme.querySelector('[data-past]')?.remove();
      if (bank) bank.show(slot.version===2?game.theme:config.oldMap[game.theme],title);
      else if (slot.bank!==current) {
        const option=new Option(data.groups[game.theme].name);
        option.dataset.past='';
        option.disabled=true;
        theme.add(option);
        option.selected=true;
      } else theme.selectedIndex=game.theme;
      size.value=game.n;
    }
    board.style.setProperty('--n',game.n);
    board.innerHTML=overlay('')+game.cells.map((c,i)=>`<button tabindex="${i?-1:0}" aria-label="${c}, ${Math.floor(i/game.n)+1}, ${i%game.n+1}">${c}</button>`).join('');
    marks=board.firstElementChild;
    cells=[...board.querySelectorAll('button')];
    fitLetters(cells);
    cursor=0;
    hint=-1;
    list.innerHTML=wordList();
    update();
  }

  function focus(p) {
    cells[cursor].tabIndex=-1;
    cursor=p;
    cells[p].tabIndex=0;
    cells[p].focus({preventScroll:true});
    if (!press && Soli.keyboard && document.activeElement===cells[p]) cells[p].scrollIntoView({block:'nearest',inline:'nearest'});
  }
  function choose(a,b) {
    Soli.played(a==null || a===b);
    for (const cell of board.querySelectorAll('.ws-miss')) cell.classList.remove('ws-miss');
    if (a==null) {
      start=b;
      cells[b].setAttribute('aria-pressed','true');
      paint();
      return;
    }
    const i=game.paths.findIndex(path=>path[0]===a && path.at(-1)===b || path[0]===b && path.at(-1)===a);
    if (i<0 && a!==b) {
      for (const cell of [cells[a],cells[b]]) {
        cell.classList.add('ws-miss');
        setTimeout(()=>cell.classList.remove('ws-miss'),650);
      }
    } else if (i>=0 && !slot.found.includes(i)) {
      slot.found.push(i);
      if (hint===i) clearHint();
    }
    update();
    if ($('hint').disabled) $('ws-status').scrollIntoView({block:'nearest'});
  }
  function point(e,from,tip) {
    const r=press?.rect ?? board.getBoundingClientRect(), n=game.n;
    const x=(e.clientX-r.left)*n/r.width, y=(e.clientY-r.top)*n/r.height;
    const inside=x>=0 && y>=0 && x<n && y<n;
    const cell=inside ? Math.floor(x)+Math.floor(y)*n : null;
    if (from==null || from===cell) return cell;
     
    if (x<-1.5 || y<-1.5 || x>n+1.5 || y>n+1.5) return null;
    const col=from%n, row=Math.floor(from/n);
    const dx=x-col-.5, dy=y-row-.5, ax=Math.abs(dx), ay=Math.abs(dy);
     
    const slope=Math.tan(Math.PI/8);
    const sx=ax<ay*slope ? 0 : Math.sign(dx);
    const sy=ay<ax*slope ? 0 : Math.sign(dy);
    const distance=(dx*sx+dy*sy)/(sx*sx+sy*sy);
    const limit=(v,d)=>d<0 ? v : d>0 ? n-1-v : n;
    const steps=Math.max(0,Math.min(distance,limit(col,sx),limit(row,sy)));
    if (tip) { tip.x=col+steps*sx; tip.y=row+steps*sy; }
    const end=from+Math.round(steps)*(sx+sy*n);
    if (e.type!=='pointerup' || e.pointerType!=='touch' || steps<1) return end;
     
     
    const fits=i=>game.paths.some(path=>
      path[0]===from && path.at(-1)===i || path.at(-1)===from && path[0]===i);
    const next=from+Math.ceil(steps)*(sx+sy*n);
    const across=Math.abs(dx*sy-dy*sx)/Math.hypot(sx,sy);
    const reach=across<.25 ? .95 : .8;
    return next!==end && Math.ceil(steps)-steps<=reach && !fits(end) && fits(next) ? next : end;
  }
   
   
  const viewport=board.parentElement;
  const pan=new ResizeObserver(()=>{
    const x=viewport.scrollWidth>viewport.clientWidth, y=viewport.scrollHeight>viewport.clientHeight;
    board.style.touchAction=x && y ? 'manipulation' : x ? 'pan-x' : y ? 'pan-y' : 'none';
  });
  pan.observe(viewport);
  pan.observe(board);
  board.onpointerdown=e=>{
    if (!e.isPrimary || e.button || press) return;
    const p=point(e);
    if (p==null) return;
    e.preventDefault();
    focus(p);
    board.setPointerCapture(e.pointerId);
    press={id:e.pointerId,p,previous:start,rect:board.getBoundingClientRect()};
    if (start==null) start=p;
    paint(p);
  };
  board.onpointermove=e=>{
    if (press?.id!==e.pointerId) return;
    const tip={}, p=point(e,press.p,tip);
    if (p!==press.p) start=press.p;
    paint(p ?? press.p,tip);
  };
  board.onpointerup=e=>{
    if (press?.id!==e.pointerId) return;
     
     
    e.stopPropagation();
    const down=press, p=point(e,down.p);
    press=null;
    if (p==null) return update();
    choose(p===down.p ? down.previous : down.p,p);
  };
  board.onlostpointercapture=board.onpointercancel=e=>{
    if (press?.id!==e.pointerId) return;
    start=press.previous;
    press=null;
    paint();
  };
  board.onclick=e=>{
    if (!e.detail && cells.includes(e.target)) choose(start,cells.indexOf(e.target));
  };
  board.onkeydown=e=>{
    if (e.key==='Escape') { clearHint(); update(); return; }
    const n=game.n, x=cursor%n;
    const delta={ArrowLeft:x>0?-1:0,ArrowRight:x<n-1?1:0,ArrowUp:-n,ArrowDown:n}[e.key];
    if (delta==null) return;
    e.preventDefault();
    const p=cursor+delta;
    if (cells[p]) { focus(p); paint(p); }
  };
  function clearHint() {
    board.querySelector('.ws-tip')?.classList.remove('ws-tip');
    list.querySelector('.ws-tip')?.classList.remove('ws-tip');
  }
  $('hint').onclick=()=>{
    update();
    clearHint();
    do { hint=(hint+1)%game.words.length; } while (slot.found.includes(hint));
    const p=game.paths[hint][0];
    cells[p].classList.add('ws-tip');
    list.children[hint].classList.add('ws-tip');
    focus(p);
  };
  if(made) {
    $('new').onclick=$('again').onclick=()=>{
      state.regular=fresh();
      open(false,{game:MakeWords.play});
    };
    $('new').onclick();
    return;
  }
  $('day').onclick=()=>open(slot?.date!==Soli.dealDate());
  function startNew(e) {
    const own=state.regular, running=own.found.length && own.found.length<WordSearch.wordCount(own.n);
     
    if ((slot?.shared || slot?.date && running) && ![size,theme].includes(e.currentTarget)) return open(false);
    const legacy=t.data.bank && !own.version;
    const group=e.currentTarget===theme ? theme.selectedIndex : legacy ? t.data.bank.oldMap[own.theme] : own.theme;
    const n=e.currentTarget===size ? Number(size.value) : own.n;
    const replace=()=>{
      if (!t.data.bank) {
        state.regular=fresh(group,n);
        return open(false);
      }
      const id=++ticket;
      const ready=data=>{
        if (id!==ticket) return;
        state.regular=fresh(group,n);
        open(false,null,data);
      };
      const data=bank.get(group);
      if (data.then) data.then(ready,()=>{ if (id===ticket) size.value=game.n; });
      else ready(data);
    };
    if (!running) return replace();
    theme.selectedIndex=t.data.bank && !slot.version?t.data.bank.oldMap[game.theme]:game.theme;
    size.value=game.n;
    Soli.confirmNew(t,replace,(legacy?t.data.bank.oldNames[own.theme]:t.data.groups[own.theme].name)+' · '+own.n+'×'+own.n);
  }
  size.onchange=theme.onchange=$('new').onclick=$('again').onclick=startNew;
  big.checked=!!state.large;
  const large=()=>board.closest('.ws-paper').classList.toggle('ws-large',big.checked);
  large();
  big.onchange=()=>{
    large();
    if (t.season) printing.resize(big.checked);
    if (!slot.shared) { state.large=big.checked; save(); }
  };
  if (t.season) {
    printing=seasonalPrinting(t,sheet=>{
      state.regular={...fresh(sheet.game.theme,sheet.game.n),seed:sheet.seed};
      open(false,sheet);
    });
  }
  function normal() {
    if (t.season) printing.start();
    else open(new URLSearchParams(location.search).has('daily') || state.active===true && state.daily?.date===Soli.dealDate());
  }
  async function reopen(input) {
    const code=SearchCode.parse(input), request=++ticket;
    if (code && (code.version ? t.graded?.includes(code.bank) && t.data.groups[code.theme] : t.banks.includes(code.bank))) {
      try {
        const source=code.version ? await bank.get(code.theme) : bank && code.bank===current ? await bank.get(-1) :
          banks.get(code.bank) || await archive(code.bank);
        if (request!==ticket) return;
        if (code.version || source.groups[code.theme]) {
          const game=code.version ? WordSearch.replay(source,code) : WordSearch.make(source,code.theme,code.n,code.seed);
          if (t.catalog) document.querySelector('.sheet-table').hidden=false;
           
          open(false,{game,code:SearchCode.of(code),shared:{...code,date:undefined,found:[],shared:true}},source);
          cells[0].focus({preventScroll:true});
          board.scrollIntoView({block:'nearest'});
          return;
        }
      } catch {}
    }
    if (request!==ticket) return;
    if (!game) normal();
    const error=$('ws-error');
    error.textContent=t.error;
    const path=code && SearchCode.pages[code.bank];
    if (path && path!==t.path) {
      const link=document.createElement('a');
      link.href=path+'#ws='+input.trim().toUpperCase();
      link.dir='ltr';
      link.textContent=path;
      error.append(' ',link);
    }
    const fold=error.closest('details');
    if (fold) fold.open=true;
    error.scrollIntoView({block:'nearest'});
  }
  $('ws-codes').hidden=document.body.classList.contains('embed');
  $('ws-codes').onsubmit=e=>{e.preventDefault();reopen($('ws-code').value);};
  $('ws-code').oninput=()=>{ $('ws-error').textContent=''; };
  function fragment() {
    if (location.hash.startsWith('#ws=')) {
      const code=location.hash.slice(4);
      if (!slot?.shared || code!==$('ws-link').textContent) reopen(code);
    }
    else if (!game || slot.shared && !location.hash) normal();
  }
  addEventListener('hashchange',fragment);
  fragment();
  if (t.season || !$('ws-print')) return;
  $('ws-print').onclick=()=>window.print();
  addEventListener('beforeprint',()=>{
    if (!game) return;
    const heading=(slot.date?t.daily:t.name)+' · '+title;
    $('ws-sheets').classList.toggle('ws-large',big.checked);
    $('ws-sheets').innerHTML=[false,true].map(answer=>`<section>
      <h2>${answer?t.solution:heading}</h2>
      <div class="ws-address" dir="ltr">solicards.com${t.path} <b>${$('ws-link').textContent}</b></div>
      <div class="ws-board" dir="ltr" style="--n:${game.n}">${overlay(answer?game.paths.map((_,i)=>highlight(i)).join(''):'')}
      ${game.cells.map(c=>`<span>${c}</span>`).join('')}</div>
      <ul>${game.words.map(w=>`<li>${w}</li>`).join('')}</ul></section>`).join('');
    fitLetters($('ws-sheets').querySelectorAll('.ws-board span'));
  });
  addEventListener('afterprint',()=> $('ws-sheets').replaceChildren());
})();

})();