(()=>{
const crosswordRuns = function runs(mask) {
  const n = Math.sqrt(mask.length), entries = [];
  let number = 0;
  for (let i=0; i<mask.length; i++) {
    if (mask[i]==='#') continue;
    let start = false;
    for (const step of [1,n]) {
      const room = step===1 ? n-i%n : n-Math.floor(i/n);
      if (room<2 || mask[i+step]==='#' || (room<n && mask[i-step]!=='#')) continue;
      if (!start) number++;
      start = true;
      const cells = [];
      for (let j=i; cells.length<room && mask[j]!=='#'; j+=step) cells.push(j);
      entries.push({number,down:step!==1,cells});
    }
  }
  return entries;
};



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
  const $=id=>document.getElementById(id);
  const el=id=>$('cw-'+id);
  const t=JSON.parse($('cfg').textContent);
  const board=el('grid'), size=$('opt'), level=el('level'), result=el('result');
   
  const second=el('second') && JSON.parse(el('second').textContent), asked=new URLSearchParams(location.search);
  const tabs=[...document.querySelectorAll('.cw-formats a')];
   
  const early=asked.get('date') && !asked.has('v') ? 'classic' : '';
  const other=!!second && (asked.get('kind')||asked.get('daily')||early)===second.kind;
  if (other) {
    Object.assign(t,second);
    document.querySelector('.cw-paper').classList.toggle('cw-arrows',t.kind==='arrows');
    size.innerHTML=t.sizes.map(([w,h])=>`<option value="${w}">${w}×${h}</option>`).join('');
    for (const tab of tabs) {
      if (tab.dataset.kind===t.kind) tab.setAttribute('aria-current','page');
      else tab.removeAttribute('aria-current');
    }
  }
  const touch=matchMedia('(max-width:760px),(any-pointer:coarse)');
  const kana=t.code==='ja' && t.kind==='classic';
  const uk=t.code==='uk' && t.kind==='classic';
  const ar=t.code==='ar' && t.kind==='classic';
  const rtl=ar || t.code==='he' && t.kind==='classic';
  const ru=t.code==='ru' && t.kind==='classic';
  const hr=t.code==='hr' && t.kind==='classic';
  const greek=t.code==='el' && t.kind==='classic';
  const lithuanian=t.code==='lt' && t.kind==='classic';
  const bulgarian=t.code==='bg' && t.kind==='classic';
  const malay=t.code==='ms' && t.kind==='classic';
  const graded=greek || lithuanian || bulgarian || malay;
  const showAnswers=rtl || uk || ru || hr || graded;
  const display=c=>hr?c.normalize('NFKC'):c;
  const relaxed=ru?document.createElement('input'):null;
  const input=kana || showAnswers?document.createElement('input'):null;
  let composing=false;
  const edge=['fr','tr'].includes(t.code);
  const view=el('view'), zoom=el('zoom');
  const label=(index,down)=>t.code==='fr'&&!down?'I II III IV V VI VII VIII IX X XI XII XIII'.split(' ')[index]:String(index+1);
  let loading=false;
  let slot, grid, n, entries, cells, active, pos, done, selected;
  const fresh=(id,date)=>({id,date,letters:[...grid].map(c=>c==='#'?'#':''),undo:[],reveals:0});
  const empty=e=>e.cells.find(c=>!slot.letters[c]);
  let allowed;
  const correct=i=>ar ? !!slot.letters[i] && allowed[i].includes(slot.letters[i]) : slot.letters[i]===grid[i] || ru && slot.relaxed && grid[i]==='Ё' && slot.letters[i]==='Е';
  const missing=e=>e.cells.find(c=>!correct(c));
  const complete=()=>ar?slot.letters.every((c,i)=>c==='#' || correct(i)):ru?slot.letters.every((_,i)=>correct(i)):slot.letters.join('')===grid;
  const numbers=[];
   
  const typed=[];
  const errors=new Set();
   
  const arrow=down=>`<svg class="sign" viewBox="0 0 12 12" role="img" aria-label="${t.dirs[+down]}"><path d="${down?'M6 1.5v9M2.5 7 6 10.5 9.5 7':'M1.5 6h9M7 2.5 10.5 6 7 9.5'}"/></svg>`;
  const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const heading=solution=>'<h2>'+escape(solution?t.solution:t.name)+(t.code==='de'?'':' · SoliCards')+'</h2>';
   
  function open(e) {
    if(loading || done)return;
    typed.length=0;
    selected=true;
    jump(e);
    if(rtl)save();
    focusGrid();
  }

   
   
  const lists={
    save:'crossword-'+(t.code==='pt-PT'?'1':'2'), count:300, level:0,
    read(row) {
      n=Math.sqrt(grid.length);
      entries=crosswordRuns(grid);
      if(ar){
        const interior=new Set(entries.flatMap(e=>e.cells.slice(0,-1)));
        allowed=[...grid].map((c,i)=>arabicChoices(c,!interior.has(i)));
      }
      entries.forEach((e,i)=>{
        e.clues=row[i+1];
        if(showAnswers){
          const key=e.cells.map(j=>grid[j]).join('');
          e.spelling=ar?key:rtl?key.replace(/[כמנפצ]$/,c=>'ךםןףץ'['כמנפצ'.indexOf(c)]):t.spellings?.[key]||display(key).toLowerCase();
          if(malay && t.spellings?.[key]){
            const lengths=e.spelling.split(/[ -]/).map(w=>w.length).join(e.spelling.includes('-')?'-':',');
            e.enumeration=' ('+lengths+')';
            e.clues=e.clues.map(text=>text+e.enumeration);
          }
        }
      });
    },
    begin() {
      board.style.setProperty('--n',n+Number(edge));
      board.classList.toggle('edges',edge);
      for (const e of entries) {
        if(edge)e.number=label(e.down?e.cells[0]%n:Math.floor(e.cells[0]/n),e.down);
        else numbers[e.cells[0]]=e.number;
      }
      if(!malay)entries.sort((a,b)=>a.down-b.down || (edge && a.down?a.cells[0]%n-b.cells[0]%n:0));
    },
    draw(answers) {
      const corner=edge?'<em></em>'+Array.from({length:n},(_,i)=>'<em>'+label(i,true)+'</em>').join(''):'';
      return corner+[...grid].map((c,i)=>
        (edge && i%n===0?'<em>'+label(i/n,false)+'</em>':'')+
        (c==='#'?'<i></i>':'<span><small>'+(numbers[i]||'')+'</small><b'+
        (answers && hr && display(c).length===2?' class="cw-pair"':'')+'>'+(answers?display(c):'')+'</b></span>')).join('');
    },
    clues() {
      for (let d=0;d<2;d++) el('list'+d).replaceChildren();
      for (const e of entries) {
        const button=e.button=document.createElement('button');
        const list=el('list'+Number(e.down));
        let group=list.lastElementChild;
        if(!edge||!group||group.dataset.row!==e.number){
          group=document.createElement('div');
          group.dataset.row=e.number;
          group.innerHTML='<b>'+e.number+'</b><div></div>';
          list.append(group);
        }
        button.setAttribute('aria-label',e.number+' '+clue(e));
        button.innerHTML='<span></span>';
        button.lastChild.textContent=clue(e);
        button.onclick=()=>open(e);
        group.lastChild.append(button);
      }
      if (typeof ResizeObserver!=='undefined') for (const d of [0,1]) {
        const list=el('list'+d);
        const more=()=>list.parentElement.classList.toggle('cw-more',list.scrollTop+list.clientHeight<list.scrollHeight-1);
        list.onscroll=more;
        if (!list.resize) {
          list.resize=new ResizeObserver(more);
          list.resize.observe(list);
        }
        more();
      }
    },
    follow(played) {
      if(done){
        if(played)for(const d of [0,1])el('list'+d).scrollTop=0;
        return;
      }
      const list=el('list'+Number(active.down));
      const y=active.button.getBoundingClientRect().top-list.getBoundingClientRect().top;
      if (y<0 || y+active.button.offsetHeight>list.clientHeight) list.scrollTop+=y-list.clientHeight/3;
    },
    name:e=>e.number+' ',
    reword() {
      for (const e of entries) {
        e.button.lastChild.textContent=clue(e);
        e.button.setAttribute('aria-label',e.number+' '+clue(e));
      }
    },
    sheet(solution) {
      const groups=t.dirs.map((dir,d)=>{
        const lines=new Map();
        for(const e of entries.filter(e=>+e.down===d)){
          if(!lines.has(e.number))lines.set(e.number,[]);
          lines.get(e.number).push(escape(solution && showAnswers?e.spelling:clue(e)));
        }
        return '<h3>'+dir+'</h3>'+[...lines].map(([l,clues])=>'<div><b>'+l+'</b> '+clues.join(' · ')+'</div>').join('');
      }).join('');
      return `<article class="${entries.length>20?'dense':entries.length<8?'large-print':''}">${heading(solution)}<div class="cw-grid${edge?' edges':''}" style="--n:${n+Number(edge)}">${lists.draw(solution)}</div>${solution && !showAnswers?'':'<section>'+groups+'</section>'}</article>`;
    }
  };
   
  let marks=[];
  const word=answers=>'<strong>'+escape(t.final)+'</strong><div>'+marks.map((c,i)=>
    '<span><small>'+(i+1)+'</small><b>'+(answers?grid[c]:'')+'</b></span>').join('')+'</div>';
  const arrows={
    save:'arrowwords-1', count:180, level:2,
     
    read(row) {
      n=row[1];
      marks=row[2];
      entries=row[3].map(([start,length,lines,clues])=>({
        start,down:length<0,lines,clues,
        cells:Array.from({length:Math.abs(length)},(_,i)=>start+(i+1)*(length<0?n:1))
      }));
    },
    begin() {
      board.style.setProperty('--n',n);
      view.style.setProperty('--cols',n);
      view.style.setProperty('--rows',grid.length/n);
      marks.forEach((c,i)=>numbers[c]=i+1);
      el('final').hidden=false;
      el('final').innerHTML=word();
    },
    draw(answers) {
      const starts=new Map(entries.map(e=>[e.start,e])), joins=new Set();
      for(const e of entries)for(const c of e.cells.slice(1))joins.add(c+':'+Number(e.down));
      const letter=i=>grid[i]&&grid[i]!=='#';
      return [...grid].map((c,i)=>{
        const e=starts.get(i);
        if(e)return `<i data-flow="${e.down?'down':'across'}"><div>${e.lines.map(line=>'<div>'+escape(line)+'</div>').join('')}</div></i>`;
        if(c==='#')return '<i></i>';
         
        const left=i%n&&letter(i-1)&&!joins.has(i+':0')?' data-left':'';
        const top=letter(i-n)&&!joins.has(i+':1')?' data-top':'';
        return `<span${left}${top}><small>${numbers[i]||''}</small><b>${answers?c:''}</b></span>`;
      }).join('');
    },
    clues() {
      for(const e of entries){
        const cell=e.button=cells[e.start];
        cell.setAttribute('role','button');
        cell.setAttribute('aria-label',t.dirs[+e.down]+' '+e.clues[2]);
        cell.tabIndex=0;
        cell.onclick=()=>open(e);
        cell.onkeydown=event=>{
          if(event.key!=='Enter'&&event.key!==' ')return;
          event.preventDefault();
          event.stopPropagation();
          open(e);
        };
      }
    },
    follow() {
      el('final').querySelectorAll('b').forEach((box,i)=>{
        box.textContent=slot.letters[marks[i]];
        box.parentElement.classList.toggle('here',!done&&pos===marks[i]);
        box.parentElement.classList.toggle('error',errors.has(marks[i]));
      });
       
      const answer=el('answer');
      answer.hidden=done;
      answer.replaceChildren(...active.cells.map(i=>{
        const button=document.createElement('button');
        button.type='button';
        button.textContent=slot.letters[i];
        button.setAttribute('aria-label',cells[i].getAttribute('aria-label'));
        button.classList.toggle('here',i===pos);
        button.onclick=()=>select(i,active.down);
        return button;
      }));
    },
    name:()=>'',
    reword() {},  
     
    place:()=>innerWidth>innerHeight&&innerHeight<=500?'center':'nearest',
    sheet:solution=>`<article class="cw-arrows">${heading(solution)}<div class="cw-grid" style="--n:${n};--rows:${grid.length/n}">${arrows.draw(solution)}</div><div class="cw-word">${word(solution)}</div></article>`
  };
  const form=t.kind==='arrows'?arrows:lists;
  function showGrid() {
    errors.clear();
    typed.length=0;
    numbers.length=0;
    view.classList.toggle('large',n>=13);
    setZoom(false);
    form.begin();
    board.innerHTML=form.draw();
    cells=[...board.querySelectorAll('span,i')];
    cells.forEach((cell,i)=>{
      if (grid[i]==='#') return;
      cell.tabIndex=-1;
      cell.setAttribute('role','button');
      cell.onclick=()=>{
        select(i);
      };
    });
    form.clues();
    selected=false;
    if(graded && slot.cursor){
      const [i,k]=slot.cursor;
      if(entries[k]?.cells.includes(i)){
        active=entries[k];
        pos=i;
        render();
        return;
      }
    }
    if(rtl){
      const remembered=entries[slot.cursor?.[1]];
      active=remembered || entries.find(e=>e.number===1);
      pos=active.cells.includes(slot.cursor?.[0])?slot.cursor[0]:active.cells[0];
      selected=!!remembered;
      render();
    }else jump(entries.find(e=>empty(e)!=null)||entries[0]);
  }
  function setZoom(on){
    zoom?.setAttribute('aria-pressed',String(on));
    view.classList.toggle('zoomed',on);
    if(!on)view.scrollTo(0,0);
  }
  function track(){
    if(!view.classList.contains('zoomed'))return;
    const b=cells[pos].getBoundingClientRect(), box=view.getBoundingClientRect();
    if(b.left<box.left+2 || b.right>box.right-2)view.scrollLeft+=b.left-box.left-(box.width-b.width)/2;
    if(b.top<box.top+2 || b.bottom>box.bottom-2)view.scrollTop+=b.top-box.top-(box.height-b.height)/2;
  }
  function focusGrid() {
    track();
    if (input && !done) {
      const cell=cells[pos];
      if(input.parentNode!==cell)cell.prepend(input);
      input.setAttribute('aria-label',t.input+' '+cell.getAttribute('aria-label'));
      input.focus({preventScroll:true});
    } else cells[pos].focus({preventScroll:true});
    if (touch.matches || done) showPlay();
  }
  function showPlay() {
    if(rtl && touch.matches){
      const bar=document.querySelector('.bar'), end=el('play').getBoundingClientRect().bottom;
      if(bar && el('play').offsetHeight && end-bar.getBoundingClientRect().top<=innerHeight){
        if(end>innerHeight || bar.getBoundingClientRect().top<0)bar.scrollIntoView({block:'start',behavior:'instant'});
        return;
      }
    }
    el('play').scrollIntoView({block:form.place?.()||'nearest',behavior:'instant'});
  }
   
  matchMedia('(orientation:landscape)').addEventListener?.('change',()=>{
    if(touch.matches && board.contains(document.activeElement))requestAnimationFrame(showPlay);
  });
  function jump(e) {
    active=e;
    pos=e.cells[0];
    render();
  }
  function select(i,down) {
    typed.length=0;
    if(done || loading)return;
    const choices=entries.filter(e=>e.cells.includes(i));
    if (down==null) down=selected && i===pos?!active.down:active.down;
    active=choices.find(e=>e.down===down)||choices[0];
    pos=i;
    selected=true;
    render();
    if(rtl)save();
    focusGrid();
  }
  function next(step,skipFilled=false) {
    if(rtl && done)return;
    if (!skipFilled) typed.length=0;
    const at=entries.indexOf(active);
    for (let i=1;i<=entries.length;i++) {
      const e=entries[(at+step*i+entries.length)%entries.length];
      if (!skipFilled || empty(e)!=null) {
        jump(e);
        if(rtl && !skipFilled)save();
        return;
      }
    }
    render();
  }
  function render(played=false) {
    done=complete();
    if(graded){
      slot.cursor=[pos,entries.indexOf(active)];
      $('hint').disabled=done;
    }
    if(ru){
      relaxed.checked=!!slot.relaxed;
      relaxed.disabled=done;
       
      if(done && slot.relaxed)slot.letters=[...grid];
    }
    for (const [i,cell] of cells.entries()) {
      if (grid[i]==='#') continue;
      const text=display(slot.letters[i]);
      cell.lastChild.textContent=text;
      if(hr)cell.lastChild.classList.toggle('cw-pair',text.length===2);
      cell.className=(!done || graded || rtl) && i===pos?'here':(!done || rtl) && active.cells.includes(i)?'lit':'';
      if (errors.has(i)) cell.classList.add('error');
      cell.tabIndex=i===pos?0:-1;
      cell.setAttribute('aria-label',[(Math.floor(i/n)+1),i%n+1,text,errors.has(i)?t.bad:'',i===pos?clue(active):''].join(' '));
    }
    for (const e of entries) {
      const solved=(showAnswers?missing(e):empty(e))==null;
      e.button.className=active===e && !done?'lit':solved?'filled':'';
      if(showAnswers){
        const text=clue(e)+(solved?' · '+e.spelling:'');
        if(e.button.lastChild.textContent!==text){
          e.button.lastChild.textContent=text;
          e.button.setAttribute('aria-label',e.number+' '+text);
        }
      }
    }
    form.follow(played);
    el('label').innerHTML=form.name(active)+arrow(active.down)+(active.enumeration||' ('+active.cells.length+')');
    el('text').textContent=active.enumeration?clue(active).slice(0,-active.enumeration.length):clue(active);
    if(rtl){
      el('label').innerHTML='<bdi dir="ltr">'+active.number+'</bdi> '+t.dirs[+active.down]+' <bdi dir="ltr">('+active.cells.length+')</bdi>';
      if(missing(active)==null)el('text').textContent+=' · '+active.spelling;
      $('hint').disabled=el('prev').disabled=el('next').disabled=done;
    }
    el('status').textContent=!done && slot.letters.every(Boolean)?t.full:'';
    result.hidden=!done;
    slot.finished=done;
    if(done){ input?.remove(); setZoom(false); }
    el('current').hidden=done && !rtl;
    el('keys').hidden=done;
    $('undo').disabled=done || !slot.undo.length;
    el('reveal').disabled=done || (rtl?correct(pos):missing(active)==null);
    el('check').disabled=done || !slot.letters.some(c=>c && c!=='#');
    if (done) Soli.told?.(true);
    if (done && slot.date) Soli.finish(t.game||'crossword',slot.date);
  }
   
  function writeRun(value,reveal,backspace) {
    if(!sync() || done)return;
    const run=active.cells, start=run.indexOf(pos), before=[pos,entries.indexOf(active)];
    if(reveal)value=grid[pos];
    if(backspace && !slot.letters[pos] && start>0)pos=run[start-1];
    const changes=[];
    let at=start;
    for(const c of value.slice(0,run.length-start) || ['']){
      if(c)pos=run[at++];
      if(slot.letters[pos]!==c){
        changes.push([pos,slot.letters[pos]]);
        slot.letters[pos]=c;
        errors.delete(pos);
      }
    }
    if(changes.length){
      Soli.played(true);
      if(!reveal)Soli.moved?.();
      else {
        slot.reveals++;
        (slot.exposed?? (slot.exposed =[])).push(before[0]);
      }
      slot.undo.push([...before,changes,reveal]);
    }
    selected=true;
    const end=at, solved=complete();
    if(value && (solved || end===run.length)){
      pos=run[end-1];
      if(!solved)next(1,true);
      else render(true);
    }else {
      if(value)pos=run[end];
      render();
    }
    if(ar){
      typed.length=0;
      if(value && !reveal && changes.at(-1)?.[0]===run[end-1])typed.push([run[end-1]]);
    }
    save();
    focusGrid();
  }
  function edit(value,reveal=false,backspace=false) {
    if(rtl)return writeRun(value,reveal,backspace);
    if (!sync() || done || (reveal && missing(active)==null)) return;
    Soli.played(true);
    selected=true;
    const prev=[pos,entries.indexOf(active),slot.reveals];
     
    if (reveal && correct(pos)) pos=missing(active);
    if (reveal) value=grid[pos];
    if (reveal || (!value && !backspace)) typed.length=0;
     
    let stays=false;
    if (backspace && typed.length) [pos,active,stays]=typed.pop();
    else if (backspace && !slot.letters[pos]) pos=active.cells[Math.max(0,active.cells.indexOf(pos)-1)];
    if (stays || (!value && !slot.letters[pos])) {
      render();
      focusGrid();
      return;
    }
    const previous=slot.letters[pos];
    if (value && !reveal && previous!==value) Soli.moved?.();
    if (value && !reveal) typed.push([pos,active,previous===value]);
    if (previous!==value) {
      errors.delete(pos);
      slot.undo.push([...prev,pos,previous]);
      slot.letters[pos]=value;
    }
    if (reveal) slot.reveals++;
    if (value && !complete()) {
       
      const rest=active.cells.slice(active.cells.indexOf(pos)+1);
      const target=(reveal?rest.find(c=>!slot.letters[c]):rest[0])??empty(active);
      if (target==null) next(1,true);
      else { pos=target; render(); }
    } else render(true);
    save();
    focusGrid();
  }
  function croatianInput(value) {
    const letters=[...value.normalize('NFKC').toUpperCase()];
    if(!letters.length || !letters.every(c=>t.keys.some(row=>row.includes(c))))return;
     
    function pair(a,b,i,j) {
      if(!b || grid[i]===a && grid[j]===b)return;
      const code=spell(a+b);
      if(code.length===1 && (j!=null || grid[i]===code))return code;
    }
    if(letters.length===1){
      const c=letters[0];
      if(typed.length && (c==='J' || c==='Ž')){
         
         
        const [i,entry,stays]=typed.at(-1);
        const code=pair(slot.letters[i],c,i,entry.cells[entry.cells.indexOf(i)+1]);
        if(code){
          typed.pop();
          if(!stays && slot.undo.at(-1)?.[3]===i)slot.letters[i]=slot.undo.pop()[4];
          pos=i;
          active=entry;
          edit(code);
          return;
        }
      }
      edit(c);
      return;
    }
     
    const rest=active.cells.slice(active.cells.indexOf(pos)), units=[];
    for(let k=0;k<letters.length;k++){
      const code=pair(letters[k],letters[k+1],rest[units.length],rest[units.length+1]);
      units.push(code||letters[k]);
      if(code)k++;
    }
    if(units.length<=rest.length)for(const c of units)edit(c);
  }

  function greekInput(value) {
     
    if(/^[\u0301\u0308\u0344]+$/.test(value) && typed.length){
      const [i,entry,stays,raw]=typed.at(-1);
      const marked=(raw+value).normalize('NFC');
      if(!/^[άέήίόύώϊϋΐΰΆΈΉΊΌΎΏΪΫ]$/u.test(marked))return;
      if(spell(marked)===slot.letters[i]){
        typed.at(-1)[3]=marked;
        return;
      }
      typed.pop();
      if(!stays && slot.undo.at(-1)?.[3]===i)slot.letters[i]=slot.undo.pop()[4];
      pos=i;
      active=entry;
      value=marked;
    }
    const letters=[...value.normalize('NFC')];
    if(!letters.length || letters.length>active.cells.length-active.cells.indexOf(pos))return;
    if(!letters.every(c=>/^[Α-ΡΣ-Ωα-ωάέήίόύώϊϋΐΰΆΈΉΊΌΎΏΪΫ]$/u.test(c)))return;
    for(const c of letters){
      const last=typed.at(-1);
       
      const prev=last && last[1]===active && active.cells.indexOf(last[0])+1===active.cells.indexOf(pos)?last[3]:'';
      edit(spell((prev||'')+c).at(-1));
      typed.at(-1)[3]=c;
    }
  }

  function enter(value) {
    if (!sync() || done) return;
    if(rtl){
       
      if(ar && typed.length && /^[\u064b-\u0655\u0670]+$/u.test(value)){
        const [i]=typed[0], base=slot.letters[i];
        const joined=spell(base+value);
        if(joined!==base && /^[أإآؤئ]$/u.test(joined)){
          slot.letters[i]=joined;
          errors.delete(i);
          render(true);
          save();
        }
        return;
      }
      const letters=ar ? spell(value).replace(/[^ء-غف-يٱ]/g,'') : spell(value).replace(/[^א-ת]/g,'');
      if(letters)edit(letters);
      return;
    }
     
    if(ru && (value==='\u0308' || value==='\u0306') && typed.length){
      const [i,entry]=typed.at(-1);
      const letter=slot.letters[i]+value;
      if(letter==='Е\u0308' || letter==='И\u0306'){
        typed.pop();
        pos=i;
        active=entry;
        edit(spell(letter));
      }
      return;
    }
    if(uk && value==='\u0308' && typed.length){
      const [i,entry,unchanged]=typed.at(-1);
      if(slot.letters[i]==='І'){
         
        if(!unchanged && slot.undo.at(-1)?.[3]===i) slot.letters[i]=slot.undo.pop()[4];
        typed.pop();
        pos=i;
        active=entry;
        edit('Ї');
      }
      return;
    }
    if(typed.length && (bulgarian && value==='\u0306' && slot.letters[typed.at(-1)[0]]==='И' ||
        lithuanian && /^[\u0304\u0307\u030c\u0328]$/u.test(value))){
       
      const [i,entry,stays]=typed.at(-1);
      const marked=spell(slot.letters[i]+value);
      if(marked.length!==1 || !t.keys.join('').includes(marked))return;
      typed.pop();
      if(!stays && slot.undo.at(-1)?.[3]===i)slot.letters[i]=slot.undo.pop()[4];
      pos=i;
      active=entry;
      return edit(marked);
    }
    if(greek)return greekInput(value);
    if(hr)return croatianInput(value);
    const chars=spell(value);
    if(!chars || ![...chars].every(c=>t.keys.join('').includes(c)))return;
    if (input) {
       
      if(chars.length>active.cells.length-active.cells.indexOf(pos))return;
      for(const c of chars)edit(c);
      return;
    }
     
    if (chars.length===2) {
      if (pos===active.cells.at(-1)) return;
      edit(chars[0]);
    }
    edit(chars.at(-1));
  }
  $('undo').onclick=()=>{
    if (!sync() || done || !slot.undo.length) return;
    const [where,index,previous,i,letter]=slot.undo.pop();
    typed.length=0;
    if(rtl){
      for(const [cell,old] of previous){
        errors.delete(cell);
        slot.letters[cell]=old;
      }
    }else {
      errors.delete(i);
      slot.letters[i]=letter;
      slot.reveals=previous;
    }
    pos=where;
    active=entries[index];
    render();
    focusGrid();
    save();
  };
  if(ru){
    const label=document.createElement('label');
    label.id='cw-spelling';
    relaxed.type='checkbox';
    relaxed.disabled=true;
    label.append(relaxed,t.relaxed);
    el('reveal').after(label);
    relaxed.onchange=()=>{
      const checked=relaxed.checked;
      if(!sync() || done)return;
      slot.relaxed=checked;
      errors.clear();
      render();
      save();
      focusGrid();
    };
  }
  el('check').onclick=()=>{
    const wrong=[...grid].flatMap((c,i)=>c!=='#' && slot.letters[i] && !correct(i) ? i : []);
     
    const full=slot.letters.every(Boolean);
    for (const i of wrong) errors.add(i);
    if(full && wrong.length && !wrong.includes(pos)){
      typed.length=0;
      pos=wrong.find(i=>active.cells.includes(i))??wrong[0];
      if(!active.cells.includes(pos))active=entries.find(e=>e.cells.includes(pos));
      selected=true;
    }
    render();
    el('status').textContent=wrong.length?t.wrong.replace('{}',wrong.length.toLocaleString(document.documentElement.lang)):t.ok;
    focusGrid();
  };
  el('reveal').onclick=()=>edit('',true);
  el('prev').onclick=()=>{if(!slot||loading)return;next(-1); focusGrid();};
  el('next').onclick=()=>{if(!slot||loading)return;next(1); focusGrid();};
  if(graded){
    const hint=$('hint');
    hint.disabled=true;
    hint.onclick=()=>{
      if(done || loading || !slot)return;
      const crossing=i=>entries.find(e=>e!==active && e.cells.includes(i));
      const target=[pos,...active.cells].find(i=>!correct(i) && crossing(i)) ??
        active.cells.find(crossing);
      const other=crossing(target);
      render();
      cells[pos].classList.remove('here');
      for(const i of other.cells)cells[i].classList.add('lit');
      cells[target].classList.add('here');
      other.button.classList.add('lit');
      focusGrid();
    };
    const see=document.createElement('button'), details=document.createElement('dialog');
    see.id='cw-see';
    see.textContent=t.see;
    result.lastChild.before(see);
    details.id='cw-details';
    details.setAttribute('aria-label',t.see);
    const count=document.createElement('p'), revealed=document.createElement('p'), close=document.createElement('button');
    close.textContent=t.back;
    close.onclick=()=>details.close();
    details.append(count,revealed,close);
    document.body.append(details);
    see.onclick=()=>{
      const letters=slot.undo.filter((move,i)=>move[2]<(slot.undo[i+1]?.[2]??slot.reveals))
        .map(move=>grid[move[3]]);
      count.textContent=t.completed+': '+entries.length;
      revealed.textContent=t.revealed+': '+(letters.join(', ')||t.none);
      details.showModal();
    };
  }
  if(kana) {
    const note=document.createElement('small');
    note.textContent=t.note;
    el('status').before(note);
  }
  if(input) {
    input.id=showAnswers?'cw-'+t.code:'cw-kana';
    input.autocomplete='off';
    if(ar){
      input.lang='ar';
      input.dir='rtl';
      input.autocapitalize='off';
      input.setAttribute('autocorrect','off');
      input.onbeforeinput=e=>{
        if(composing || e.isComposing || e.inputType!=='deleteContentBackward')return;
        e.preventDefault();
        edit('',false,true);
      };
    }
    if(touch.matches)input.inputMode='none';
    input.spellcheck=false;
    input.tabIndex=-1;
     
    let committed;
    input.addEventListener('compositionstart',()=>{composing=true;committed=null;});
    input.addEventListener('compositionupdate',e=>{el('status').textContent=e.data;});
    input.addEventListener('compositionend',e=>{
      composing=false;
      input.value='';
      el('status').textContent=slot.letters.every(Boolean)?t.full:'';
      if(ar){
        committed=e.data;
        setTimeout(()=>{committed=null;},0);
      }
      if(e.data)enter(e.data);
    });
    input.oninput=e=>{
      if(composing || e.isComposing)return;
      const text=input.value;
      input.value='';
      if(ar && text===committed){committed=null;return;}
      if(text && e.inputType!=='insertFromComposition')enter(text);
    };
  }
  function accent(mark) {
    if(!sync() || done || !typed.length)return;
    const [where,entry]=typed.at(-1);
    const base=slot.letters[where].normalize('NFD')[0];
    const letter=(base+(mark==='゛'?'\u3099':'\u309a')).normalize('NFC');
    if(letter.length!==1 || !t.keys.at(-1).includes(letter))return;
    typed.pop();
    pos=where;
    active=entry;
    edit(letter===slot.letters[where]?base:letter);
  }
   
  const pad=kana?t.keys.slice(0,-1):t.keys;
  for (const row of pad) {
    const line=document.createElement('div');
    for (const c of row) {
      const button=document.createElement('button');
      button.textContent=c;
      if(kana && t.marks[c]){
        button.className='cw-mark';
        button.setAttribute('aria-label',t.marks[c]);
        button.onclick=()=>accent(c);
      }else if(hr)button.onclick=()=>c.length===2?edit(spell(c)):enter(c);
      else button.onclick=()=>rtl?enter(c):edit(c);
      line.append(button);
    }
    el('keys').append(line);
  }
  const erase=document.createElement('button');
  erase.setAttribute('aria-label',t.erase);
  erase.innerHTML='<svg class="sign wide" viewBox="0 0 16 12" aria-hidden="true"><path d="M5.5 1.5h9v9h-9L1.5 6ZM8 4l4 4m0-4L8 8"/></svg>';
  erase.onclick=()=>edit('',false,true);
  el('keys').lastChild.append(erase);
  document.addEventListener('keydown',e=>{
    if (loading || !slot || done || e.altKey || e.ctrlKey || e.metaKey) return;
    if (input && (composing || e.isComposing || e.keyCode===229))return;
    if (e.target!==input && e.target.closest('header,footer,dialog,input,textarea,a,[contenteditable]')) return;
    const letter=e.key.length===1 && /\p{L}/u.test(e.key);
    if (e.target.closest('select') && (!letter || (e.target!==size && e.target!==level))) return;
    const offsets={ArrowLeft:rtl?1:-1,ArrowRight:rtl?-1:1,ArrowUp:-n,ArrowDown:n};
    if(rtl && e.target.closest('dialog'))return;
    if (letter || ar && /^[\u0653-\u0655]$/u.test(e.key) || bulgarian && /^[Ии]?\u0306$/u.test(e.key) || lithuanian && /^\p{L}?[\u0304\u0307\u030c\u0328]$/u.test(e.key) || greek && /^[Α-Ωα-ω]?[\u0301\u0308\u0344]+$/u.test(e.key) || ru && /^([Ее]?[\u0308]|[Ии]?[\u0306])$/.test(e.key) || uk && /^(?:[Іі]?\u0308|['’])$/.test(e.key)) enter(e.key);
    else if (e.key==='Backspace' || e.key==='Delete') edit('',false,e.key==='Backspace');
    else if (e.target.closest('button')) return;
    else if (e.key==='Enter') {next(e.shiftKey?-1:1); focusGrid();}
    else if (e.key===' ') select(pos,!active.down);
    else if (offsets[e.key]) {
      const step=offsets[e.key],down=Math.abs(step)>1;
      let i=pos+step;
      while (grid[i]==='#') i+=step;
      if (grid[i] && (down || Math.floor(i/n)===Math.floor(pos/n))) select(i,down);
    } else return;
    e.preventDefault();
  });

  let spell, clue, sync=()=>true, save=()=>{};
  function onNew(next) {
    $('new').onclick=el('again').onclick=()=>{
      if (!sync()) return;
      if (!slot.date && !done && slot.undo.length) Soli.confirmNew(t,next);
      else next();
    };
  }
   
  if (t.game==='crossmaker') {
    const {play}=MakeWords;
    if (!play) return;
    spell=value=>letters(value,t.lang,true);
    clue=e=>play.clues[e.answer];
    grid=play.grid;
    n=play.n;
    entries=play.entries;
    function reset() {
      slot=fresh();
      Soli.round?.();
      showGrid();
    }
    onNew(reset);
    reset();
    return;
  }

   
  spell=value=>squares(t.code,value);
  clue=e=>e.clues[graded && state.brief?3:state.level];
  const legacy=t.code==='pt-PT';
  const key='solicards-'+form.save+'-'+Soli.edition;
  const sizes=[...size.options].map(o=>+o.value);
   
   
  function draw(n,previous){
    const bags=state.bags?? (state.bags ={});
    if(!bags[n]?.length){
      const ids=bags[n]=Array.from({length:222},(_,k)=>3*k+sizes.indexOf(n));
      for(let j=ids.length-1;j>0;j--){
        const k=Math.floor(Math.random()*(j+1));
        [ids[j],ids[k]]=[ids[k],ids[j]];
      }
      if(ids.at(-1)===previous)ids.unshift(ids.pop());
    }
    return bags[n].pop();
  }
  const first=n=>rtl?sizes.indexOf(n):legacy?sizes.indexOf(n)*16:366+sizes.indexOf(n);
  const nextId=(n,id)=>first(n)+(legacy?(id-first(n)+1)%16:(id-first(n)+3)%form.count);
  const dayId=day=>{
    if(rtl)return Soli.dayIndex(day,222)*3+sizes.indexOf(state.size);
    const i=Soli.dayIndex(day,legacy?32:366);
    return legacy?Math.floor(i/2)+i%2*16:i;
  };
   
  const dayLine=$('daily-line');
  if (typeof MutationObserver!=='undefined') new MutationObserver(()=>{
    if(dayLine.hidden || dayLine.classList.contains('earlier'))$('day').setAttribute('aria-pressed','false');
  }).observe(dayLine,{attributes:true,attributeFilter:['hidden','class']});
  let state={size:sizes[kana || showAnswers || innerWidth<=760?0:1],level:form.level,regular:{}};
  let snapshot;
  function read() {
    try {
      const raw=Soli.store.getItem(key);
      if (raw===snapshot) return;
      snapshot=raw;
      const saved=JSON.parse(raw);
      if (!sizes.includes(saved?.size) || !saved.regular) return;
      if(rtl && saved.daily?.date){
        const {date,letters}=saved.daily;
        saved.days?? (saved.days ={});
        (saved.days[date]?? (saved.days[date] ={}))[Math.sqrt(letters.length)]=saved.daily;
      }
      if(!Number.isInteger(saved.level)||!level.options[saved.level])saved.level=0;
      for(const n of sizes){
        const id=saved.regular[n]?.id;
        if(!Number.isInteger(id)||id<first(n)||id>=first(n)+(rtl?666:legacy?16:form.count)||!legacy&&(id-first(n))%3)delete saved.regular[n];
      }
      return saved;
    } catch {}
  }
  state=read()||state;
   
  if (sizes.includes(history.state?.crosswordSize)) state.size=history.state.crosswordSize;
  save=()=>{
    try {
      if(rtl && slot){
        slot.cursor=[pos,entries.indexOf(active)];
        if(slot.date)state.daily=slot;
      }
       
       
      const raw=JSON.stringify(state,rtl?(name,value)=>value===state.daily && name!=='daily'?undefined:value:null);
       
      const done=Soli.store.commit(key,[[key,snapshot]],raw);
      if (done==='changed') return void sync();
      if (done!=='saved') Soli.store.setItem(key,raw);
      snapshot=raw;
    } catch {}
  };
   
   
  if(graded && touch.matches && !location.hash){
    const bar=document.querySelector('.bar');
    const frame=()=>{
      if(!slot || done || !slot.date || !el('keys').offsetHeight)return;
      const top=bar.getBoundingClientRect().top;
      if(top<0 && el('keys').getBoundingClientRect().bottom-top<=innerHeight-4)
        bar.scrollIntoView({block:'start',behavior:'instant'});
    };
    const observer=new ResizeObserver(frame);
    observer.observe(document.querySelector('.felt'));
    const stop=()=>observer.disconnect();
    for(const event of ['pointerdown','wheel','keydown'])addEventListener(event,stop,{once:true,passive:true});
  }
  const challenge=Soli.challenge(t,null,()=>{
    const own=state.regular[state.size], begun=s=>s?.letters.some(c=>c && c!=='#');
    return {started:begun(slot),resume:begun(own) && !own.finished ? ()=>load(false) : null};
  });
   
  const resumeCount=()=>Soli.round?.(rtl?slot.undo.some(step=>!step[3]):slot.undo.length > (slot.reveals || 0));
   
   
  sync=()=>{
    if(loading || !slot)return false;
    const saved=read();
    if (!saved) return true;
    state.regular=saved.regular;
    state.daily=saved.daily;
    if(rtl){state.days=saved.days;state.bags=saved.bags;}
    const latest=slot.date?(rtl?state.days?.[slot.date]?.[n]:state.daily):state.regular[state.size];
    if (latest?.id!==slot.id || latest.date!==slot.date) {
      load(!!slot.date,false);
      return false;
    }
    const changed=JSON.stringify(slot)!==JSON.stringify(latest);
    slot=latest;
    if (changed) {
      resumeCount();
      typed.length=0;
      errors.clear();
      render();
    }
    return true;
  };
  addEventListener('storage',e=>{if (e.key===key) sync();});
  let yesterdayShown;
  async function load(daily,persist=true,id,date) {
    if(loading)return;
    const day=daily?(date || Soli.dealDate()):undefined;
    id?? (id =daily?dayId(day):state.regular[state.size]?.id??(rtl?draw(state.size):first(state.size)));
    loading=true;
    el('retry').hidden=true;
    const controls=[$('new'),$('undo'),$('day'),size,level,relaxed,el('print'),zoom,el('check'),el('reveal')].filter(Boolean);
    controls.forEach(b=>b.disabled=true);
    el('play').setAttribute('aria-busy','true');
    let row;
    try {
      const response=await fetch(t.files[Math.floor(id/t.batch)]);
      if(!response.ok)throw Error();
      row=(await response.json())[id%t.batch];
      if(!row)throw Error();
    } catch {
      el('retry').hidden=false;
      el('retry').onclick=()=>load(daily,persist,daily?undefined:id);
      if(slot){size.value=n; if(rtl || !slot.date)state.size=n;}

      return;
    } finally {
      loading=false;
      el('play').removeAttribute('aria-busy');
      if(row || slot)controls.forEach(b=>b.disabled=false);
      if(!row && slot){size.disabled=!rtl && !!slot.date;render();}
    }
    const switching=!!slot;
    grid=row[0];
    form.read(row);
    const latest=read();
    if(latest){state.daily=latest.daily;state.regular=latest.regular;}
    if(rtl && latest){state.days=latest.days;state.bags=latest.bags;}
    const old=daily?(rtl?state.days?.[day]?.[n]:state.daily):state.regular[n];
    const valid=old?.id===id && old.date===day && Array.isArray(old.letters) && old.letters.length===grid.length &&
      Array.isArray(old.undo) && old.letters.every((c,i)=>typeof c==='string' && (c==='#')===(grid[i]==='#'));
    slot=valid?old:fresh(id,day);
    resumeCount();
    state.day=!!daily;
    if(rtl)yesterdayShown=date && day!==Soli.dealDate()?day:null;
    if(rtl && daily){
      state.days?? (state.days ={});
      (state.days[day]?? (state.days[day] ={}))[n]=slot;
      for(const old of Object.keys(state.days).sort().slice(0,-2))delete state.days[old];
    }
    if(daily)state.daily=slot;
    else {state.size=n;state.regular[n]=slot;}
    const url=new URL(location.href);
    if (daily!==url.searchParams.has('daily') || other && !url.searchParams.has('kind') || history.state?.crosswordSize!==state.size) {
      if (daily && !url.searchParams.has('daily')) url.searchParams.set('daily','');
      if (!daily) url.searchParams.delete('daily');
      if (other) url.searchParams.set('kind',t.kind);
      history.replaceState({...history.state,crosswordSize:state.size},'',url);
    }
    $('day').setAttribute('aria-pressed',String(daily && (!rtl || day===Soli.dealDate())));
    challenge(slot.date,null,null,other?t.kind:'');
     
    for (const tab of tabs) {
      const to=new URL(tab.href), now=new URL(location.href).searchParams;
       
      if (second) {
        to.search='';
        to.hash='kind='+tab.dataset.kind;
      }
      const look=location.pathname.startsWith('/embed/')?[...now.keys()].filter(name=>name!=='kind'):[];
      for (const name of new Set(['daily','date','v',...look])) {
        if (now.has(name)) to.searchParams.set(name,name==='daily'?'':now.get(name));
        else to.searchParams.delete(name);
      }
       
      if (second && to.search) {
        to.hash='';
        to.searchParams.set('kind',tab.dataset.kind);
      }
      tab.href=to;
      tab.relList.toggle('nofollow',!!to.search);
    }

    size.value=n;
    size.disabled=daily && !rtl;
    $('new').textContent=daily?t.free:newLabel;
    el('again').textContent=t.again;
    level.selectedIndex=state.level;
    if(graded)level.disabled=!!state.brief;
    showGrid();
    if (persist) save();
    if (switching && touch.matches || input && !touch.matches && !done && (switching || document.activeElement===document.body)) focusGrid();
  }
  zoom.onclick=()=>{setZoom(!view.classList.contains('zoomed')); focusGrid();};
  if(graded){
    const brief=el('brief');
    $('style').onclick=()=>{
      if(!slot || loading)return;
      brief.checked=!!state.brief;
      el('style').showModal();
    };
    brief.onchange=()=>{
      state.brief=brief.checked;
      level.disabled=state.brief;
      form.reword();
      render();
      save();
    };
  }
  level.onchange=()=>{
    if(!sync())return;
    state.level=level.selectedIndex;
    form.reword();
    render();
    save();
    if(touch.matches || input)focusGrid();
  };
  onNew(()=>{
    const free=state.regular[state.size];
    const advance=free && (!slot.date || free.finished || ar && done);
    if(ar && done && slot.date && free && !free.finished && free.undo.length)
      return Soli.confirmNew(t,()=>load(false,true,draw(state.size,free.id)));
    load(false,true,advance?(rtl?draw(state.size,free.id):nextId(state.size,free.id)):undefined);
  });
  if(graded)el('again').onclick=()=>{
    if(!sync())return;
    const free=state.regular[state.size];
    load(false,true,free?nextId(state.size,free.id):first(state.size));
  };
  const newLabel=$('new').textContent;
  size.onchange=()=>{const n=+size.value; if(sync())load(false,true,state.regular[n]?.id??first(n));};
  $('day').onclick=()=>{if(sync())load(slot.date!==Soli.dealDate());};
  if(rtl){
    const options=el('options'), summary=el('summary'), difficulty=el('difficulty');
    if(ar){
      const native=el('native');
      native.checked=!!state.native;
      const mode=()=>{input.inputMode=native.checked || !touch.matches?'text':'none';};
      mode();
      native.onchange=()=>{
        if(!sync())return;
        state.native=native.checked;
        mode();
        save();
        options.close();
        focusGrid();
      };
    }
    const yesterday=()=>new Date(Date.parse(Soli.dealDate())-86400000).toISOString().slice(0,10);
    $('style').onclick=()=>{
      difficulty.selectedIndex=level.selectedIndex;
      el('yesterday').hidden=!state.days?.[yesterday()] || Soli.archive;
      options.showModal();
    };
    difficulty.onchange=()=>{
      options.close();
      level.selectedIndex=difficulty.selectedIndex;
      level.onchange();
    };
    size.onchange=()=>{
      options.close();
      if(!sync())return;
      state.size=+size.value;
      load(!!slot.date,true,undefined,slot.date);
    };
    el('yesterday').onclick=()=>{
      options.close();
      if(!sync())return;
      const day=yesterday(), previous=state.days[day];
      if(!previous[state.size])state.size=+Object.keys(previous)[0];
      load(true,true,undefined,day);
    };
    $('hint').onclick=()=>{
      if(!sync() || done)return;
      const other=entries.find(e=>e!==active && e.cells.includes(pos)) ||
        entries.find(e=>e!==active && e.cells.some(i=>active.cells.includes(i)));
      const joint=other.cells.find(i=>active.cells.includes(i));
      render();
      cells[joint].classList.add('joint');
      other.button.classList.add('lit');
      for(const i of other.cells)if(i!==pos)cells[i].classList.add('lit');
      focusGrid();
    };
    el('show').onclick=()=>{
      const exposed=new Set(slot.exposed);
      summary.querySelector('p').replaceChildren(t.correct+' '+entries.length,document.createElement('br'),t.helped+' '+exposed.size);
      summary.querySelector('ol').replaceChildren(...entries.map(e=>{
        const item=document.createElement('li');
        item.textContent=e.number+' '+t.dirs[+e.down]+' · '+clue(e)+' · ';
        e.cells.forEach((c,j)=>{
          const letter=document.createElement(exposed.has(c)?'mark':'b');
          letter.textContent=e.spelling[j];
          item.append(letter);
        });
        return item;
      }));
      summary.showModal();
      if(ar){
        const list=summary.querySelector('ol');
        list.scrollTop=0;
        list.onscroll=()=>{
          list.style.clipPath='';
          clearTimeout(rest);
          rest=setTimeout(whole,140);
        };
        whole();
      }
    };
    el('another').onclick=()=>{summary.close();el('again').click();};
    document.addEventListener('paste',event=>{
      if(done || loading || event.target.closest('dialog,textarea,[contenteditable]') || event.target!==input && event.target.closest('input'))return;
      event.preventDefault();
      enter(event.clipboardData.getData('text/plain'));
    });
    new MutationObserver(()=>{
      if(!loading && slot?.date && slot.date<Soli.dealDate() && slot.date!==yesterdayShown)load(true);
    }).observe(dayLine,{attributes:true,attributeFilter:['class']});
  }
   
  const clues=document.querySelector('.cw-lists');
  let rest;
  function whole() {
    const lists=[...clues.querySelectorAll('section>div')];
    if(ar && el('summary').open)lists.push(el('summary').querySelector('ol'));
    for (const list of lists) {
      const box=list.getBoundingClientRect(), seen=[...list.querySelectorAll(list.tagName==='OL'?'li':'button')].map(b=>b.getBoundingClientRect()).filter(r=>r.bottom>box.top+2 && r.top<box.bottom-2);
      const fits=seen.filter(r=>r.top>box.top-2 && r.bottom<box.bottom+2);
      list.style.clipPath=fits.length && fits.length<seen.length ? `inset(${Math.max(0,fits[0].top-box.top)}px 0 ${Math.max(0,box.bottom-fits.at(-1).bottom-1)}px)` : '';
    }
  }
  if (clues && typeof ResizeObserver!=='undefined') {
    clues.addEventListener('scroll',({target})=>{ target.style.clipPath=''; clearTimeout(rest); rest=setTimeout(whole,140); },true);
    const observer=new ResizeObserver(whole);
    observer.observe(clues);
    if(ar)observer.observe(el('summary').querySelector('ol'));
    new MutationObserver(whole).observe(clues,{childList:true,subtree:true});
  }
  function sheets() {
    if(grid)el('printout').innerHTML=[false,true].map(form.sheet).join('');
  }
  addEventListener('beforeprint',sheets);
  if (el('print')) el('print').onclick=()=>{sheets();window.print();};
   
  const left=state.day && state.daily?.date===Soli.dealDate() && !state.daily.finished && state.daily.letters?.some(c=>c && c!=='#');
  load(asked.has('daily') || (rtl?state.day!==false:!!left || graded && !history.state?.crosswordSize));
})();

})();