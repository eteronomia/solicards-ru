(()=>{
function entries(grid,n){
  const result=[];
  for(let start=0;start<grid.length;start++){
    if(grid[start]!=='#')continue;
    for(const step of [1,n]){
      const end=step===1?start+n-start%n:grid.length;
      const cells=[];
      for(let j=start+step;j<end&&grid[j]!=='#';j+=step)cells.push(j);
      if(cells.length>=2)result.push({start,down:step===n,cells,word:cells.map(i=>grid[i]).join('')});
    }
  }
  return result;
}
function letters(code,word,exact=true){
  const upper=word.normalize('NFC').toLocaleUpperCase(code).normalize('NFC');
  if(code==='uk')return upper.replace(/['’ʼ‘]/gu,'');
  const standard=upper.replaceAll('Ş','Ș').replaceAll('Ţ','Ț');
  return exact?standard:standard.replace(/[ĂÂ]/g,'A').replaceAll('Î','I').replaceAll('Ș','S').replaceAll('Ț','T');
}
function queue(count,offset,last,random=Math.random){
  const ids=Array.from({length:count},(_,i)=>offset+i);
  for(let i=ids.length-1;i>0;i--){
    const j=Math.floor(random()*(i+1));
    [ids[i],ids[j]]=[ids[j],ids[i]];
  }
  if(ids.at(-1)===last)ids.reverse();
  return ids;
}
const $=id=>document.getElementById(id);
const el=name=>$('cw-'+name);
const t=JSON.parse($('cfg').textContent);
const key='solicards-arrowwords-2-'+Soli.edition;
const board=el('grid'),level=$('opt'),options=el('style');
const alphabet=t.keys.join('');
let state={level:0,size:8,free:{},queues:{}};
try{
  const saved=JSON.parse(Soli.store.getItem(key));
  if(saved?.free&&saved.queues&&[8,11].includes(saved.size)&&level.options[saved.level])state=saved;
}catch{}
let slot,n,answers,grid,cells,loading=false,marked=new Set();
const current=()=>answers[slot.entry];
const normalize=value=>letters(t.code,value,slot.exact);
const save=()=>Soli.store.setItem(key,JSON.stringify(state));
const challenge=Soli.challenge(t,null,()=>{
  const free=state.free[state.size];
  return {started:!!slot?.undo.length,resume:free?.undo.length&&!free.finished?()=>load(false):null};
});
const make=(tag,text)=>{
  const node=document.createElement(tag);
  if(text!=null)node.textContent=text;
  return node;
};
const button=(text,action)=>{
  const b=make('button',text);
  b.type='button';
  b.onclick=action;
  return b;
};
function draw(){
  board.style.setProperty('--n',n);
  board.style.setProperty('--rows',grid.length/n);
  cells=[...grid].map((c,i)=>{
    if(c==='#')return make('i');
    const cell=make('span');
    cell.append(make('b'));
    cell.setAttribute('role','button');
    cell.onclick=()=>{
      if(slot.finished||loading)return;
      const choices=answers.filter(e=>e.cells.includes(i));
      const down=i===slot.pos?!current().down:current().down;
      select(choices.find(e=>e.down===down)||choices[0],i);
    };
    return cell;
  });
  for(const entry of answers){
    const source=cells[entry.start];
    const clue=entry.button=button('',()=>select(entry));
    clue.dataset.flow=entry.down?'down':'across';
    const arrow=make('em');
    arrow.setAttribute('aria-hidden','true');
    clue.append(make('b'),arrow);
    source.append(clue);
    source.classList.toggle('split',source.children.length===2);
  }
  board.replaceChildren(...cells);
  wording();
}
function wording(){
  level.selectedIndex=state.level;
  for(const e of answers){
    const index=1+2*state.level;
    e.button.firstChild.textContent=e.text[index];
    e.clue=e.text[index+1];
    e.button.setAttribute('aria-label',t.dirs[+e.down]+' · '+e.clue);
  }
  fit();
}
function fit(){
  if(!answers)return;
   
  for(const e of answers){
    const b=e.button,label=b.firstChild;
    const w=b.clientWidth-2,h=b.clientHeight-1;
    if(!w||!h)continue;
    label.style.width='100%';
    let size=Math.min(17,h,Math.round((board.clientWidth/n)*.34));
    label.style.fontSize=size+'px';
    while(size>6.5&&(label.scrollWidth>w||label.offsetHeight>h)){
      size-=.5;
      label.style.fontSize=size+'px';
    }
    let full=Math.max(w,label.scrollWidth);
    while(label.offsetHeight>h&&full<w*2){
      full+=2;
      label.style.width=full+'px';
    }
    if(full>w)label.style.width=full+'px';
    label.style.setProperty('--scale',Math.min(1,w/full));
  }
}
new ResizeObserver(fit).observe(board);
document.fonts.ready.then(fit);
function select(e,pos=e.cells[0]){
  if(slot.finished||loading)return;
  slot.entry=answers.indexOf(e);
  slot.pos=pos;
  render();
  cells[pos].focus({preventScroll:true});
  save();
}
function render(status=''){
  const active=current(),done=slot.finished;
  for(const e of answers){
    e.button.className=e===active?'lit':'';
    e.button.setAttribute('aria-pressed',String(e===active));
  }
  for(const [i,cell] of cells.entries()){
    if(grid[i]==='#')continue;
    cell.firstChild.textContent=slot.letters[i];
    cell.className=i===slot.pos?'here':active.cells.includes(i)?'lit':'';
    cell.classList.toggle('error',marked.has(i));
    cell.tabIndex=i===slot.pos?0:-1;
    cell.setAttribute('aria-label',[Math.floor(i/n)+1,i%n+1,slot.letters[i],marked.has(i)?t.bad:''].join(' '));
  }
  el('label').textContent=status||t.dirs[+active.down]+' '+(active.down?'↓':'→')+' ('+active.cells.length+')';
  el('text').textContent=active.clue;
  $('undo').disabled=done||!slot.undo.length;
  $('hint').disabled=el('check').disabled=el('reveal').disabled=done;
  el('keys').hidden=done;
  el('result').hidden=!done;
}
function edit(value,reveal=false,back=false){
  if(!slot||slot.finished||loading)return;
  const e=current(),prev=[slot.entry,slot.pos,slot.reveals];
  let i=slot.pos;
  if(back&&!slot.letters[i])i=e.cells[Math.max(0,e.cells.indexOf(i)-1)];
  if(reveal){
    if(slot.letters[i]===grid[i])return;
    value=grid[i];
  }
  if(slot.letters[i]!==value){
    Soli.played(true);
    if(value&&!reveal)Soli.moved?.();
    slot.undo.push([...prev,i,slot.letters[i]]);
    if(reveal)slot.reveals++;
    slot.letters[i]=value;
    marked.delete(i);
  }
  slot.pos=i;
  if(slot.letters.join('')===grid){
    slot.finished=true;
    Soli.told?.(true);
    if(slot.date)Soli.finish(t.game,slot.date);
  }else if(value){
    const next=e.cells[e.cells.indexOf(i)+1];
    if(next!=null)slot.pos=next;
  }
  render();
  save();
}
function enter(value){
  if(!slot||loading||slot.finished)return;
  const chars=normalize(value.trim());
  if(!chars||![...chars].every(c=>alphabet.includes(c)))return;
  const room=current().cells.length-current().cells.indexOf(slot.pos);
  for(const c of chars.slice(0,room))edit(c);
}
$('undo').onclick=()=>{
  if(loading||slot.finished||!slot.undo.length)return;
  const [entry,pos,reveals,i,previous]=slot.undo.pop();
  Object.assign(slot,{entry,pos,reveals});
  slot.letters[i]=previous;
  marked.clear();
  render();
  save();
};
$('hint').onclick=()=>{
  if(loading||slot.finished)return;
  const e=current();
  e.button.classList.add('suggest');
  cells[e.cells[0]].classList.add('suggest');
};
el('check').onclick=()=>{
  marked=new Set(slot.letters.flatMap((c,i)=>c&&c!==grid[i]?[i]:[]));
  render(marked.size?t.wrong+' · '+marked.size:t.ok);
};
el('reveal').onclick=()=>edit('',true);
for(const [i,row] of t.keys.entries()){
  const line=make('div');
  for(const c of row)line.append(button(c,()=>enter(c)));
  if(i===t.keys.length-1){
    const erase=button('⌫',()=>edit('',false,true));
    erase.setAttribute('aria-label',t.erase);
    line.append(erase);
  }
  el('keys').append(line);
}
const unavailable=()=>!slot||loading||slot.finished||document.querySelector('dialog[open]');
addEventListener('paste',event=>{
  if(unavailable())return;
  event.preventDefault();
  enter(event.clipboardData.getData('text/plain'));
});
addEventListener('keydown',event=>{
  if(unavailable()||event.altKey||event.metaKey||event.ctrlKey||event.isComposing||event.target.closest('input,select,textarea'))return;
  const k=event.key;
  if(k==='Backspace'||k==='Delete')edit('',false,k==='Backspace');
  else if(k===' '||k==='Enter'){
    if(event.target.closest('button,a'))return;
    cells[slot.pos].click();
  }else if(['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(k)){
    const step={ArrowRight:1,ArrowLeft:-1,ArrowUp:-n,ArrowDown:n}[k];
    const i=slot.pos+step;
    const e=answers.find(e=>e.down===(Math.abs(step)>1)&&e.cells.includes(slot.pos)&&e.cells.includes(i));
    if(e)select(e,i);
  }else if(k.length===1&&alphabet.includes(normalize(k)))enter(k);
  else return;
  event.preventDefault();
});
function changeLevel(i){
  if(!slot||loading)return;
  state.level=i;
  wording();
  render();
  save();
}
level.onchange=()=>changeLevel(level.selectedIndex);
$('style').onclick=()=>{
  el('size').value=n;
  el('level').selectedIndex=state.level;
  if(el('exact'))el('exact').checked=slot.exact;
  options.showModal();
};
options.querySelector('form').onsubmit=event=>{
  if(event.submitter!==el('apply'))return;
  const size=+el('size').value,exact=!!el('exact')?.checked;
  changeLevel(el('level').selectedIndex);
  if(size!==n||exact!==slot.exact)load(false,true,size,exact);
};
el('details').onclick=()=>{
  el('score').textContent=t.solved+' · '+answers.length+' / '+answers.length+'\n'+t.helped+' · '+slot.reveals;
  el('words').textContent=answers.map(e=>e.text[0]).join(' · ');
  el('summary').showModal();
};
el('repeat').onclick=()=>load(false,true,n,slot.exact,slot.id);
function printout(){
  const pages=el('printout');
  pages.replaceChildren();
  for(const solution of [false,true]){
    const page=make('article'),sheet=board.cloneNode(true);
    sheet.removeAttribute('id');
    sheet.querySelectorAll('.lit,.here,.suggest,.error').forEach(cell=>cell.className='');
    sheet.querySelectorAll('[data-flow]').forEach(b=>b.firstChild.removeAttribute('style'));
    [...grid].forEach((c,i)=>{
      if(c!=='#')sheet.children[i].firstChild.textContent=solution?c:'';
    });
    page.append(make('h2',solution?t.solution:t.name),sheet);
    if(solution)page.append(make('p',answers.map(e=>e.text[0]).join(' · ')));
    pages.append(page);
  }
}
addEventListener('beforeprint',()=>{if(slot)printout();});
el('print').onclick=()=>{printout();window.print();};
async function load(daily,fresh=false,size=state.size,exact=!!state.exact,replay){
  if(loading)return;
  loading=true;
  const day=daily?Soli.dealDate():null;
  if(daily){size=8;exact=false;}
  const old=daily?state.daily:state.free[size];
  const pending=state.queues[size]?.length?[...state.queues[size]]:queue(t.count,size===8?0:t.count,old?.id);
  const id=daily?Soli.dayIndex(day,t.count):replay??(!fresh&&old?old.id:pending.pop());
  const controls=[level,$('style'),$('new'),$('day'),$('undo'),$('hint'),el('check'),el('reveal'),el('print')];
  controls.forEach(b=>b.disabled=true);
  el('play').setAttribute('aria-busy','true');
  el('retry').hidden=true;
  let row;
  try{
    const response=await fetch(t.files[Math.floor(id/t.batch)]);
    if(!response.ok)throw Error();
    row=(await response.json())[id%t.batch];
    if(!row)throw Error();
  }catch{
    el('retry').hidden=false;
    el('retry').onclick=()=>load(daily,fresh,size,exact,replay);
    return;
  }finally{
    loading=false;
    el('play').removeAttribute('aria-busy');
    if(row||slot)controls.forEach(b=>b.disabled=false);
    if(!row&&slot)render();
  }
  n=row[1];
  answers=entries(row[0],n);
  answers.forEach((e,i)=>e.text=row[2][i]);
  const resume=!fresh&&old?.date===day&&old.id===id&&old.letters?.length===row[0].length&&answers[old.entry]?.cells.includes(old.pos);
  slot=resume?old:{id,date:day,exact,entry:0,pos:answers[0].cells[0],undo:[],reveals:0,letters:[...row[0]].map(c=>c==='#'?c:'')};
  grid=normalize(row[0]);
  if(daily)state.daily=slot;
  else{
    state.queues[size]=pending;
    state.free[size]=slot;
    state.size=size;
    state.exact=slot.exact;
  }
  state.day=daily;
  $('day').setAttribute('aria-pressed',String(daily));
  el('free').textContent=t.free+(slot.exact?' · '+t.exact:'');
  el('free').hidden=daily;
  challenge(day);
  Soli.round?.(slot.undo.length>slot.reveals);
  marked.clear();
  draw();
  render();
  frame();
  save();
}
$('day').onclick=()=>load(slot.date!==Soli.dealDate());
$('new').onclick=el('again').onclick=()=>{
  const next=()=>load(false,true,slot.date?state.size:n);
  if(!slot.date&&!slot.finished&&slot.undo.length)Soli.confirmNew(t,next);
  else next();
};
 
function frame(){
  if(!matchMedia('(max-width:760px),(max-height:500px)').matches||location.hash)return;
  const bar=document.querySelector('.bar'),top=bar.getBoundingClientRect().top;
  const bottom=document.querySelector('.paired').getBoundingClientRect().bottom;
  if(bottom-top<=innerHeight&&(top<0||bottom>innerHeight-4))
    bar.scrollIntoView({block:'start',behavior:'instant'});
}
for(const dialog of [options,el('summary')])dialog.addEventListener('close',frame);
const requested=new URLSearchParams(location.search);
load(requested.has('daily')||requested.has('date')||state.day!==false||state.daily?.date!==Soli.dealDate());

})();