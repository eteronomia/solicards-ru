const keep = {"de":"ÄÖÜ","da":"ÆØÅ","no":"ÆØÅ","sv":"ÅÄÖ","fi":"ÅÄÖ","es":"Ñ","ca":"Ç","tr":"ÇĞİÖŞÜ","pl":"ĄĆĘŁŃÓŚŹŻ","hu":"ÖÜÁÉÍÓÚŐŰ"};
function squares(code,word) {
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
  const touch=matchMedia('(max-width:760px),(any-pointer:coarse)');
  const edge=['fr','tr'].includes(t.code);
  const view=el('view'), zoom=el('zoom');
  const label=(index,down)=>t.code==='fr'&&!down?'I II III IV V VI VII VIII IX X XI XII XIII'.split(' ')[index]:String(index+1);
  let loading=false;
  let slot, grid, n, entries, cells, active, pos, done, selected;
  const fresh=(id,date)=>({id,date,letters:[...grid].map(c=>c==='#'?'#':''),undo:[],reveals:0});
  const empty=e=>e.cells.find(c=>!slot.letters[c]);
  const numbers=[];
   
  const typed=[];
  const errors=new Set();
   
  const arrow=down=>`<svg class="sign" viewBox="0 0 12 12" role="img" aria-label="${t.dirs[+down]}"><path d="${down?'M6 1.5v9M2.5 7 6 10.5 9.5 7':'M1.5 6h9M7 2.5 10.5 6 7 9.5'}"/></svg>`;
  function layout(answers=false) {
    const corner=edge?'<em></em>'+Array.from({length:n},(_,i)=>'<em>'+label(i,true)+'</em>').join(''):'';
    return corner+[...grid].map((c,i)=>
      (edge && i%n===0?'<em>'+label(i/n,false)+'</em>':'')+
      (c==='#'?'<i></i>':'<span><small>'+(numbers[i]||'')+'</small><b>'+(answers?c:'')+'</b></span>')).join('');
  }

  function showGrid() {
    errors.clear();
    typed.length=0;
    board.style.setProperty('--n',n+Number(edge));
    board.classList.toggle('edges',edge);
    view.classList.toggle('large',n>=13);
    setZoom(false);
    numbers.length=0;
    for (const e of entries) {
      if(edge)e.number=label(e.down?e.cells[0]%n:Math.floor(e.cells[0]/n),e.down);
      else numbers[e.cells[0]]=e.number;
    }
    entries.sort((a,b)=>a.down-b.down || (edge && a.down?a.cells[0]%n-b.cells[0]%n:0));
    board.innerHTML=layout();
    cells=[...board.querySelectorAll('span,i')];
    cells.forEach((cell,i)=>{
      if (grid[i]==='#') return;
      cell.tabIndex=-1;
      cell.setAttribute('role','button');
      cell.onclick=()=>{
        select(i);
      };
    });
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
      button.onclick=()=>{
        if(loading || done)return;
        typed.length=0;
        jump(e);
        focusGrid();
      };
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
    cells[pos].focus({preventScroll:true});
    if (touch.matches || done) el('play').scrollIntoView({block:'nearest',behavior:'instant'});
  }
  function jump(e) {
    active=e;
    pos=empty(e)??e.cells[0];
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
      e.button.className=active===e && !done?'lit':empty(e)==null?'filled':'';
      if (active===e && !done) {
        const list=el('list'+Number(e.down));
        const y=e.button.getBoundingClientRect().top-list.getBoundingClientRect().top;
        if (y<0 || y+e.button.offsetHeight>list.clientHeight) list.scrollTop+=y-list.clientHeight/3;
      }
    }
    el('label').innerHTML=active.number+' '+arrow(active.down)+' ('+active.cells.length+')';
    el('text').textContent=clue(active);
    el('status').textContent=!done && slot.letters.every(Boolean)?t.full:'';
    result.hidden=!done;
    slot.finished=done;
    if(done){
      setZoom(false);
      if(played)for(const d of [0,1])el('list'+d).scrollTop=0;
    }
    el('current').hidden=el('keys').hidden=done;
    $('undo').disabled=done || !slot.undo.length;
    el('reveal').disabled=done || slot.letters[pos]===grid[pos];
    el('check').disabled=done || !active.cells.some(i=>slot.letters[i]);
    if (done && slot.date) Soli.finish('crossword',slot.date);
  }
  function edit(value,reveal=false,backspace=false) {
    if (!sync() || done || (reveal && slot.letters[pos]===grid[pos])) return;
    Soli.played();
    selected=true;
    const prev=[pos,entries.indexOf(active),slot.reveals];
    if (reveal || (!value && !backspace)) typed.length=0;
    if (backspace && !slot.letters[pos]) {
      while (typed.at(-1)?.[0]===pos) typed.pop();
      if (typed.length) [pos,active]=typed.pop();
      else pos=active.cells[Math.max(0,active.cells.indexOf(pos)-1)];
    }
    if (!value && !slot.letters[pos]) {
      render();
      focusGrid();
      return;
    }
    if (value && !reveal) typed.push([pos,active]);
    errors.delete(pos);
    const previous=slot.letters[pos];
    slot.undo.push([...prev,pos,previous]);
    slot.letters[pos]=value;
    if (reveal) slot.reveals++;
    if (value && slot.letters.join('')!==grid) {
      const rest=active.cells.slice(active.cells.indexOf(pos)+1);
      const target=(previous && !reveal?rest[0]:rest.find(c=>!slot.letters[c]))??empty(active);
      if (target==null) next(1,true);
      else { pos=target; render(); }
    } else render(true);
    save();
    focusGrid();
  }
  function enter(value) {
    if (!sync() || done) return;
    const chars=spell(value);
    if(!chars || ![...chars].every(c=>t.keys.join('').includes(c)))return;
     
    if (chars.length===2) {
      const at=active.cells.indexOf(pos), before=active.cells[at-1];
       
      if (before!=null && !slot.letters[pos] && slot.letters[before]===chars[0] && typed.at(-1)?.[0]!==before) {
        return edit(chars[1]);
      }
      const second=active.cells[at+1];
      if (second==null) return;
      const word=active;
      edit(chars[0]);
      if (done || (pos!==second && slot.letters[second]===chars[1])) return;
      active=word;
      pos=second;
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
    const wrong=active.cells.filter(i=>slot.letters[i] && slot.letters[i]!==grid[i]);
    for (const i of wrong) errors.add(i);
    render();
    el('status').textContent=wrong.length?t.wrong:t.ok;
    focusGrid();
  };
  el('reveal').onclick=()=>edit(grid[pos],true);
  el('prev').onclick=()=>{if(!slot||loading)return;next(-1); focusGrid();};
  el('next').onclick=()=>{if(!slot||loading)return;next(1); focusGrid();};
  for (const row of t.keys) {
    const line=document.createElement('div');
    for (const c of row) {
      const button=document.createElement('button');
      button.textContent=c;
      button.onclick=()=>edit(c);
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
    if (loading || !slot || done || e.altKey || e.ctrlKey || e.metaKey || e.target.closest('header,footer,dialog,input,textarea,a,[contenteditable]')) return;
    const letter=e.key.length===1 && /\p{L}/u.test(e.key);
    if (e.target.closest('select') && (!letter || (e.target!==size && e.target!==level))) return;
    const offsets={ArrowLeft:-1,ArrowRight:1,ArrowUp:-n,ArrowDown:n};
    if (letter) enter(e.key);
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
      showGrid();
    }
    onNew(reset);
    reset();
    return;
  }

   
  spell=value=>squares(t.code,value);
  clue=e=>e.clues[state.level];
  const legacy=t.code==='pt-PT';
  const key='solicards-crossword-'+(legacy?'1':'2')+'-'+Soli.edition;
  const sizes=[...size.options].map(o=>+o.value);
  const first=n=>legacy?sizes.indexOf(n)*16:366+sizes.indexOf(n);
  const nextId=(n,id)=>first(n)+(legacy?(id-first(n)+1)%16:(id-first(n)+3)%300);
  const dayId=day=>{
    const i=Soli.dayIndex(day,legacy?32:366);
    return legacy?Math.floor(i/2)+i%2*16:i;
  };
   
  const dayLine=$('daily-line');
  if (typeof MutationObserver!=='undefined') new MutationObserver(()=>{
    if(dayLine.hidden || dayLine.classList.contains('earlier'))$('day').setAttribute('aria-pressed','false');
  }).observe(dayLine,{attributes:true,attributeFilter:['hidden','class']});
  let state={size:sizes[innerWidth<=760?0:1],level:0,regular:{}};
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
        if(!Number.isInteger(id)||id<first(n)||id>=first(n)+(legacy?16:300)||!legacy&&(id-first(n))%3)delete saved.regular[n];
      }
      return saved;
    } catch {}
  }
  state=read()||state;
   
  if (sizes.includes(history.state?.crosswordSize)) state.size=history.state.crosswordSize;
  save=()=>{
    try {
      const raw=JSON.stringify(state);
      Soli.store.setItem(key,raw);
      snapshot=raw;
    } catch {}
  };
  const challenge=Soli.challenge(t,null,()=>{
    const own=state.regular[state.size], begun=s=>s?.letters.some(c=>c && c!=='#');
    return {started:begun(slot),resume:begun(own) && !own.finished ? ()=>load(false) : null};
  });
   
   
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
    const controls=[$('new'),$('undo'),$('day'),size,level,el('print'),zoom,el('check'),el('reveal')];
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
    n=Math.sqrt(grid.length);
    const latest=read();
    if(latest){state.daily=latest.daily;state.regular=latest.regular;}
    const old=daily?state.daily:state.regular[n];
    const valid=old?.id===id && old.date===day && Array.isArray(old.letters) && old.letters.length===grid.length &&
      Array.isArray(old.undo) && old.letters.every((c,i)=>typeof c==='string' && (c==='#')===(grid[i]==='#'));
    slot=valid?old:fresh(id,day);
    if(daily)state.daily=slot;
    else {state.size=n;state.regular[n]=slot;}
    const url=new URL(location.href);
    if (daily!==url.searchParams.has('daily') || history.state?.crosswordSize!==state.size) {
      if (daily && !url.searchParams.has('daily')) url.searchParams.set('daily','');
      if (!daily) url.searchParams.delete('daily');
      history.replaceState({...history.state,crosswordSize:state.size},'',url);
    }
    $('day').setAttribute('aria-pressed',String(daily));
    challenge(slot.date);

    size.value=n;
    size.disabled=daily;
    $('new').textContent=daily?t.free:newLabel;
    el('again').textContent=t.again;
    level.selectedIndex=state.level;
    entries=crosswordRuns(grid);
    entries.forEach((e,i)=>e.clues=row[i+1]);
    showGrid();
    if (persist) save();
    if (switching && touch.matches) focusGrid();
  }
  zoom.onclick=()=>{setZoom(!view.classList.contains('zoomed')); focusGrid();};
  level.onchange=()=>{
    if(!sync())return;
    state.level=level.selectedIndex;
    for (const e of entries) {
      e.button.lastChild.textContent=clue(e);
      e.button.setAttribute('aria-label',e.number+' '+clue(e));
    }
    render();
    save();
    if(touch.matches)focusGrid();
  };
  onNew(()=>{
    const free=state.regular[state.size];
    load(false,true,free && (!slot.date || free.finished)?nextId(state.size,free.id):undefined);
  });
  const newLabel=$('new').textContent;
  size.onchange=()=>{const n=+size.value; if(sync())load(false,true,state.regular[n]?.id??first(n));};
  $('day').onclick=()=>{if(sync())load(slot.date!==Soli.dealDate());};
  function sheets() {
    if(!grid)return;
    const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
    const groups=t.dirs.map((dir,d)=>{
      const lines=new Map();
      for(const e of entries.filter(e=>+e.down===d)){
        if(!lines.has(e.number))lines.set(e.number,[]);
        lines.get(e.number).push(escape(clue(e)));
      }
      return '<h3>'+dir+'</h3>'+[...lines].map(([l,clues])=>'<div><b>'+l+'</b> '+clues.join(' · ')+'</div>').join('');
    }).join('');
    el('printout').innerHTML=[false,true].map(solution=>
      `<article class="${entries.length>20?'dense':entries.length<8?'large-print':''}"><h2>${solution?t.solution:t.name}${t.code==='de'?'':' · SoliCards'}</h2><div class="cw-grid${edge?' edges':''}" style="--n:${n+Number(edge)}">${layout(solution)}</div>${solution?'':'<section>'+groups+'</section>'}</article>`).join('');
  }
  addEventListener('beforeprint',sheets);
  el('print').onclick=()=>{sheets();window.print();};
  load(new URLSearchParams(location.search).has('daily'));
})();
