const keep = {"de":"ÄÖÜ","da":"ÆØÅ","no":"ÆØÅ","sv":"ÅÄÖ","fi":"ÅÄÖ","es":"Ñ","ca":"Ç","tr":"ÇĞİÖŞÜ","pl":"ĄĆĘŁŃÓŚŹŻ","hu":"ÖÜÁÉÍÓÚŐŰ"};
function squares(code,word) {
  if(code==='uk')return word.normalize('NFC').toUpperCase().replace(/['’ʼ]/g,'');
  if(code==='ja') {
    const small='ァィゥェォッャュョヮヵヶ';
    return word.normalize('NFKC')
      .replace(/[ぁ-ゖ]/g,c=>String.fromCharCode(c.charCodeAt(0)+96))
      .replace(/[ァィゥェォッャュョヮヵヶ]/g,c=>'アイウエオツヤユヨワカケ'[small.indexOf(c)])
      .normalize('NFC');
  }
  let out='';
  for(const c of word.toLocaleUpperCase(code).replaceAll('·','')) {
    if(keep[code]?.includes(c)) out+=c;
    else out+=({ẞ:'SS',Ł:'L',Ø:'O',Æ:'AE',Œ:'OE',Ĳ:'IJ'}[c]||c.normalize('NFD').replace(/\p{M}/gu,''));
  }
  return out;
}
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
  const input=kana || uk?document.createElement('input'):null;
  let composing=false;
  const edge=['fr','tr'].includes(t.code);
  const view=el('view'), zoom=el('zoom');
  const label=(index,down)=>t.code==='fr'&&!down?'I II III IV V VI VII VIII IX X XI XII XIII'.split(' ')[index]:String(index+1);
  let loading=false;
  let slot, grid, n, entries, cells, active, pos, done, selected;
  const fresh=(id,date)=>({id,date,letters:[...grid].map(c=>c==='#'?'#':''),undo:[],reveals:0});
  const empty=e=>e.cells.find(c=>!slot.letters[c]);
  const missing=e=>e.cells.find(c=>slot.letters[c]!==grid[c]);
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
    focusGrid();
  }

   
   
  const lists={
    save:'crossword-'+(t.code==='pt-PT'?'1':'2'), count:300, level:0,
    read(row) {
      n=Math.sqrt(grid.length);
      entries=crosswordRuns(grid);
      entries.forEach((e,i)=>{
        e.clues=row[i+1];
        if(uk){
          const key=e.cells.map(j=>grid[j]).join('');
          e.spelling=t.spellings?.[key]||key.toLowerCase();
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
      entries.sort((a,b)=>a.down-b.down || (edge && a.down?a.cells[0]%n-b.cells[0]%n:0));
    },
    draw(answers) {
      const corner=edge?'<em></em>'+Array.from({length:n},(_,i)=>'<em>'+label(i,true)+'</em>').join(''):'';
      return corner+[...grid].map((c,i)=>
        (edge && i%n===0?'<em>'+label(i/n,false)+'</em>':'')+
        (c==='#'?'<i></i>':'<span><small>'+(numbers[i]||'')+'</small><b>'+(answers?c:'')+'</b></span>')).join('');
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
          lines.get(e.number).push(escape(solution && uk?e.spelling:clue(e)));
        }
        return '<h3>'+dir+'</h3>'+[...lines].map(([l,clues])=>'<div><b>'+l+'</b> '+clues.join(' · ')+'</div>').join('');
      }).join('');
      return `<article class="${entries.length>20?'dense':entries.length<8?'large-print':''}">${heading(solution)}<div class="cw-grid${edge?' edges':''}" style="--n:${n+Number(edge)}">${lists.draw(solution)}</div>${solution && !uk?'':'<section>'+groups+'</section>'}</article>`;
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
    jump(entries.find(e=>empty(e)!=null)||entries[0]);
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
    focusGrid();
  }
  function next(step,skipFilled=false) {
    if (!skipFilled) typed.length=0;
    const at=entries.indexOf(active);
    for (let i=1;i<=entries.length;i++) {
      const e=entries[(at+step*i+entries.length)%entries.length];
      if (!skipFilled || empty(e)!=null) return jump(e);
    }
    render();
  }
  function render(played=false) {
    done=slot.letters.join('')===grid;
    for (const [i,cell] of cells.entries()) {
      if (grid[i]==='#') continue;
      cell.lastChild.textContent=slot.letters[i];
      cell.className=!done && i===pos?'here':!done && active.cells.includes(i)?'lit':'';
      if (errors.has(i)) cell.classList.add('error');
      cell.tabIndex=i===pos?0:-1;
      cell.setAttribute('aria-label',[(Math.floor(i/n)+1),i%n+1,slot.letters[i],errors.has(i)?t.bad:'',i===pos?clue(active):''].join(' '));
    }
    for (const e of entries) {
      const solved=(uk?missing(e):empty(e))==null;
      e.button.className=active===e && !done?'lit':solved?'filled':'';
      if(uk){
        const text=clue(e)+(solved?' · '+e.spelling:'');
        if(e.button.lastChild.textContent!==text){
          e.button.lastChild.textContent=text;
          e.button.setAttribute('aria-label',e.number+' '+text);
        }
      }
    }
    form.follow(played);
    el('label').innerHTML=form.name(active)+arrow(active.down)+' ('+active.cells.length+')';
    el('text').textContent=clue(active);
    el('status').textContent=!done && slot.letters.every(Boolean)?t.full:'';
    result.hidden=!done;
    slot.finished=done;
    if(done){ input?.remove(); setZoom(false); }
    el('current').hidden=el('keys').hidden=done;
    $('undo').disabled=done || !slot.undo.length;
    el('reveal').disabled=done || missing(active)==null;
    el('check').disabled=done || !slot.letters.some(c=>c && c!=='#');
    if (done) Soli.told?.(true);
    if (done && slot.date) Soli.finish(t.game||'crossword',slot.date);
  }
  function edit(value,reveal=false,backspace=false) {
    if (!sync() || done || (reveal && missing(active)==null)) return;
    Soli.played(true);
    selected=true;
    const prev=[pos,entries.indexOf(active),slot.reveals];
     
    if (reveal && slot.letters[pos]===grid[pos]) pos=missing(active);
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
    if (value && slot.letters.join('')!==grid) {
       
      const rest=active.cells.slice(active.cells.indexOf(pos)+1);
      const target=(reveal?rest.find(c=>!slot.letters[c]):rest[0])??empty(active);
      if (target==null) next(1,true);
      else { pos=target; render(); }
    } else render(true);
    save();
    focusGrid();
  }
  function enter(value) {
    if (!sync() || done) return;
     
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
    const [where,index,helps,i,letter]=slot.undo.pop();
    typed.length=0;
    errors.delete(i);
    slot.letters[i]=letter;
    slot.reveals=helps;
    pos=where;
    active=entries[index];
    render();
    focusGrid();
    save();
  };
  el('check').onclick=()=>{
    const wrong=[...grid].flatMap((c,i)=>c!=='#' && slot.letters[i] && slot.letters[i]!==c ? i : []);
     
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
  if(kana) {
    const note=document.createElement('small');
    note.textContent=t.note;
    el('status').before(note);
  }
  if(input) {
    input.id=uk?'cw-uk':'cw-kana';
    input.autocomplete='off';
    if(touch.matches)input.inputMode='none';
    input.spellcheck=false;
    input.tabIndex=-1;
     
    input.addEventListener('compositionstart',()=>{composing=true;});
    input.addEventListener('compositionupdate',e=>{el('status').textContent=e.data;});
    input.addEventListener('compositionend',e=>{
      composing=false;
      input.value='';
      el('status').textContent=slot.letters.every(Boolean)?t.full:'';
      if(e.data)enter(e.data);
    });
    input.oninput=e=>{
      if(composing || e.isComposing)return;
      const text=input.value;
      input.value='';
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
      }else button.onclick=()=>edit(c);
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
    const offsets={ArrowLeft:-1,ArrowRight:1,ArrowUp:-n,ArrowDown:n};
    if (letter || uk && /^(?:[Іі]?\u0308|['’])$/.test(e.key)) enter(e.key);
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
  clue=e=>e.clues[state.level];
  const legacy=t.code==='pt-PT';
  const key='solicards-'+form.save+'-'+Soli.edition;
  const sizes=[...size.options].map(o=>+o.value);
  const first=n=>legacy?sizes.indexOf(n)*16:366+sizes.indexOf(n);
  const nextId=(n,id)=>first(n)+(legacy?(id-first(n)+1)%16:(id-first(n)+3)%form.count);
  const dayId=day=>{
    const i=Soli.dayIndex(day,legacy?32:366);
    return legacy?Math.floor(i/2)+i%2*16:i;
  };
   
  const dayLine=$('daily-line');
  if (typeof MutationObserver!=='undefined') new MutationObserver(()=>{
    if(dayLine.hidden || dayLine.classList.contains('earlier'))$('day').setAttribute('aria-pressed','false');
  }).observe(dayLine,{attributes:true,attributeFilter:['hidden','class']});
  let state={size:sizes[kana || uk || innerWidth<=760?0:1],level:form.level,regular:{}};
  let snapshot;
  function read() {
    try {
      const raw=Soli.store.getItem(key);
      if (raw===snapshot) return;
      snapshot=raw;
      const saved=JSON.parse(raw);
      if (!sizes.includes(saved?.size) || !saved.regular) return;
      if(!Number.isInteger(saved.level)||!level.options[saved.level])saved.level=0;
      for(const n of sizes){
        const id=saved.regular[n]?.id;
        if(!Number.isInteger(id)||id<first(n)||id>=first(n)+(legacy?16:form.count)||!legacy&&(id-first(n))%3)delete saved.regular[n];
      }
      return saved;
    } catch {}
  }
  state=read()||state;
   
  if (sizes.includes(history.state?.crosswordSize)) state.size=history.state.crosswordSize;
  save=()=>{
    try {
      const raw=JSON.stringify(state);
       
      const done=Soli.store.commit(key,[[key,snapshot]],raw);
      if (done==='changed') return void sync();
      if (done!=='saved') Soli.store.setItem(key,raw);
      snapshot=raw;
    } catch {}
  };
  const challenge=Soli.challenge(t,null,()=>{
    const own=state.regular[state.size], begun=s=>s?.letters.some(c=>c && c!=='#');
    return {started:begun(slot),resume:begun(own) && !own.finished ? ()=>load(false) : null};
  });
   
  const resumeCount=()=>Soli.round?.(slot.undo.length > (slot.reveals || 0));
   
   
  sync=()=>{
    if(loading || !slot)return false;
    const saved=read();
    if (!saved) return true;
    state.regular=saved.regular;
    state.daily=saved.daily;
    const latest=slot.date?state.daily:state.regular[state.size];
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
  async function load(daily,persist=true,id) {
    if(loading)return;
    const day=daily?Soli.dealDate():undefined;
    id??=daily?dayId(day):state.regular[state.size]?.id??first(state.size);
    loading=true;
    el('retry').hidden=true;
    const controls=[$('new'),$('undo'),$('day'),size,level,el('print'),zoom,el('check'),el('reveal')].filter(Boolean);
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
      if(slot){size.value=n; if(!slot.date)state.size=n;}

      return;
    } finally {
      loading=false;
      el('play').removeAttribute('aria-busy');
      if(row || slot)controls.forEach(b=>b.disabled=false);
      if(!row && slot){size.disabled=!!slot.date;render();}
    }
    const switching=!!slot;
    grid=row[0];
    form.read(row);
    const latest=read();
    if(latest){state.daily=latest.daily;state.regular=latest.regular;}
    const old=daily?state.daily:state.regular[n];
    const valid=old?.id===id && old.date===day && Array.isArray(old.letters) && old.letters.length===grid.length &&
      Array.isArray(old.undo) && old.letters.every((c,i)=>typeof c==='string' && (c==='#')===(grid[i]==='#'));
    slot=valid?old:fresh(id,day);
    resumeCount();
    state.day=!!daily;
    if(daily)state.daily=slot;
    else {state.size=n;state.regular[n]=slot;}
    const url=new URL(location.href);
    if (daily!==url.searchParams.has('daily') || other && !url.searchParams.has('kind') || history.state?.crosswordSize!==state.size) {
      if (daily && !url.searchParams.has('daily')) url.searchParams.set('daily','');
      if (!daily) url.searchParams.delete('daily');
      if (other) url.searchParams.set('kind',t.kind);
      history.replaceState({...history.state,crosswordSize:state.size},'',url);
    }
    $('day').setAttribute('aria-pressed',String(daily));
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
    size.disabled=daily;
    $('new').textContent=daily?t.free:newLabel;
    el('again').textContent=t.again;
    level.selectedIndex=state.level;
    showGrid();
    if (persist) save();
    if (switching && touch.matches || input && !touch.matches && !done && (switching || document.activeElement===document.body)) focusGrid();
  }
  zoom.onclick=()=>{setZoom(!view.classList.contains('zoomed')); focusGrid();};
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
    load(false,true,free && (!slot.date || free.finished)?nextId(state.size,free.id):undefined);
  });
  const newLabel=$('new').textContent;
  size.onchange=()=>{const n=+size.value; if(sync())load(false,true,state.regular[n]?.id??first(n));};
  $('day').onclick=()=>{if(sync())load(slot.date!==Soli.dealDate());};
   
  const clues=document.querySelector('.cw-lists');
  let rest;
  function whole() {
    for (const list of clues.querySelectorAll('section>div')) {
      const box=list.getBoundingClientRect(), seen=[...list.querySelectorAll('button')].map(b=>b.getBoundingClientRect()).filter(r=>r.bottom>box.top+2 && r.top<box.bottom-2);
      const fits=seen.filter(r=>r.top>box.top-2 && r.bottom<box.bottom+2);
      list.style.clipPath=fits.length && fits.length<seen.length ? `inset(${Math.max(0,fits[0].top-box.top)}px 0 ${Math.max(0,box.bottom-fits.at(-1).bottom-1)}px)` : '';
    }
  }
  if (clues && typeof ResizeObserver!=='undefined') {
    clues.addEventListener('scroll',({target})=>{ target.style.clipPath=''; clearTimeout(rest); rest=setTimeout(whole,140); },true);
    new ResizeObserver(whole).observe(clues);
    new MutationObserver(whole).observe(clues,{childList:true,subtree:true});
  }
  function sheets() {
    if(grid)el('printout').innerHTML=[false,true].map(form.sheet).join('');
  }
  addEventListener('beforeprint',sheets);
  if (el('print')) el('print').onclick=()=>{sheets();window.print();};
   
  const left=state.day && state.daily?.date===Soli.dealDate() && !state.daily.finished && state.daily.letters?.some(c=>c && c!=='#');
  load(new URLSearchParams(location.search).has('daily') || !!left);
})();
