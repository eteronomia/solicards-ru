 
 
function fitPartyText(faces,large,pair) {
  if (!faces.length) return;
  const max=Math.min(...faces.map(f=>Math.min(f.clientWidth*(pair ? .164 : .108),f.clientHeight*.31)));
  let low=16, high=Math.ceil(Math.min(large?76:54,max*(large?1.32:1)));
  const set=n=>faces.forEach(f=>f.style.fontSize=n+'px');
  faces.forEach(f=>f.style.overflowWrap='normal');
  while (low<high) {
    const mid=Math.ceil((low+high)/2);
    set(mid);
    if (faces.some(f=>f.scrollHeight>f.clientHeight || f.scrollWidth>f.clientWidth)) high=mid-1;
    else low=mid;
  }
  faces.forEach(f=>f.style.overflowWrap='anywhere');
  set(low);
  while (low>10 && faces.some(f=>f.scrollHeight>f.clientHeight || f.scrollWidth>f.clientWidth)) set(--low);
}
const OccasionBingo=(()=>{
  function shuffle(items) {
    const a=items.slice();
    for(let i=a.length-1;i>0;i--) {
      const j=Math.floor(Math.random()*(i+1));
      [a[i],a[j]]=[a[j],a[i]];
    }
    return a;
  }
  function cards(items,count,size=5) {
    const seen=new Set(), result=[];
    while(result.length<count) {
      const card=shuffle(items).slice(0,size===4?16:24), key=JSON.stringify(card);
      if(seen.has(key)) continue;
      seen.add(key);
      if(size===5) card.splice(12,0,null);
      result.push(card);
    }
    return result;
  }
  const lines=Array.from({length:5},(_,i)=>[0,1,2,3,4].map(j=>i*5+j));
  lines.push(...lines.map(row=>row.map(i=>i%5*5+Math.floor(i/5))));
  lines.push([0,6,12,18,24],[4,8,12,16,20]);
  const four=Array.from({length:4},(_,i)=>[0,1,2,3].map(j=>i*4+j));
  four.push(...four.map(row=>row.map(i=>i%4*4+Math.floor(i/4))),[0,5,10,15],[3,6,9,12]);
  function win(marked,mode) {
    if(mode==='four') return four.find(row=>row.every(i=>marked.has(i)));
    if(mode==='full') return marked.size===25?[...marked]:null;
    return lines.slice(0,mode==='straight'?10:12).find(row=>row.every(i=>marked.has(i)));
  }
  return {shuffle,cards,win};
})();
if(typeof module!=='undefined') module.exports=OccasionBingo;
(()=>{
  const $=id=>document.getElementById(id);
  const {games,t,topics,title,art,win}=JSON.parse($('cfg').textContent);
  const {shuffle,cards}=OccasionBingo;
  const stage=$('oc-game'), menu=$('oc-menu'), paper=$('oc-paper');
  const get=id=>games.find(g=>g.id===id);
  let current, face;
   
  $('oc-felt').addEventListener('pointerup',e=>e.stopPropagation());
  const node=(type,text='')=>{
    const el=document.createElement(type);
    el.textContent=text;
    return el;
  };
  function button(label,click){
    const b=node('button',label);
    b.onclick=click;
    return b;
  }
  function show(el){
    menu.hidden=el!==menu;
    stage.hidden=el!==stage;
    (el===menu?menu.querySelector('button'):el).focus({preventScroll:true});
    document.querySelector('.bar').scrollIntoView({block:'start'});
  }
  $('new').onclick=()=>show(menu);
  $('oc-print').onclick=()=>{
    $('oc-sheets').focus({preventScroll:true});
    $('oc-sheets').scrollIntoView();
  };
  for(const b of document.querySelectorAll('[data-play]')) b.onclick=()=>play(get(b.dataset.play));

  function play(g){
    Soli.played(true);
    Soli.round?.();
    current=g;
    face=null;
    stage.replaceChildren(node('h2',g.name));
    const guide=$('rules-'+g.id);
    if(!g.round){
      stage.append(...[...guide.querySelectorAll('p,ol')].map(e=>e.cloneNode(true)),button(t[0],()=>show(menu)));
    }else{
      const rules=node('details');
      const steps=guide.querySelector('ol').cloneNode(true);
      const lead=['shoe','know'].includes(g.id)?2:1;
      for(let i=0;i<lead;i++) steps.firstElementChild.remove();
      steps.start=lead+1;
      rules.append(node('summary',g.steps.slice(0,lead).join(' ')),steps,guide.querySelector('i').cloneNode(true));
      stage.append(rules);
      if(g.id==='bingo'||g.id==='call') bingo(g);
      else prompts(g);
    }
    show(stage);
    fit();
  }

  function bingo(g){
    const [ticket]=cards(g.round,1,4), marked=new Set(), bag=shuffle(g.round);
    const grid=node('div'),result=node('div'),history=node('div'),controls=node('div');
    grid.id='bingo-grid';
    result.setAttribute('role','status');
    history.setAttribute('aria-live','polite');
    const draw=button(t[7],()=>{
      const word=bag.pop();
      history.prepend(node('strong',word+' '));
      history.scrollTop=0;
      draw.disabled=!bag.length;
    });
    controls.append(draw,button(t[23],()=>play(g)));
    for(const [i,word] of ticket.entries()){
      const square=button(word,()=>{
        Soli.moved?.();
        if(marked.has(i)) marked.delete(i);
        else marked.add(i);
        square.setAttribute('aria-pressed',String(marked.has(i)));
        const line=OccasionBingo.win(marked,'four');
        [...grid.children].forEach((el,j)=>el.classList.toggle('bingo-win',!!line?.includes(j)));
        controls.hidden=!!line;
        result.replaceChildren();
        if(line){
          Soli.told?.(true);
          result.append(node('p',win+' '+line.map(j=>ticket[j]).join(' · ')),button(t[4],()=>play(g)));
          result.scrollIntoView({block:'nearest'});
        }
      });
      square.setAttribute('aria-pressed','false');
      grid.append(square);
    }
    history.className='oc-history';
    stage.append(grid,result,controls,history);
  }
  function fit(){
    if(face && face.offsetWidth) fitPartyText([face],false,false);
  }
  addEventListener('resize',fit);
  document.fonts.ready.then(fit);
  function prompts(g){
    const id=g.id, puzzle=id==='animals';
    const rows=['cards','draw'].includes(id)?shuffle(g.round):g.round;
    const body=node('div'),actions=node('div');
    body.setAttribute('aria-live','polite');
    actions.className='oc-actions';
    stage.append(body,actions);
    let at=0;
    function turn(){
      const row=rows[at], last=at===rows.length-1;
      const count=node('small',(at+1)+' / '+rows.length);
      const feedback=node('p');
      feedback.setAttribute('role','status');
      body.replaceChildren(count);
      actions.replaceChildren();
      function advance(){
        if(last){
          if (!puzzle) Soli.told?.(false);
          actions.replaceChildren(button(t[4],()=>play(g)));
          actions.lastChild.focus({preventScroll:true});
        }else{
          at++;
          turn();
          stage.focus({preventScroll:true});
        }
      }
      const next=button(last?t[13]:t[2],()=>{
        if(!puzzle) Soli.moved?.();
        advance();
      });
      if(id==='cards'){
        const card=node('div');
        card.className='pc-pile pc-open'+(last?' pc-last':'');
        card.innerHTML='<div class="pc-turn"><div class="pc-up"><strong></strong></div></div>';
        face=card.querySelector('strong');
        face.textContent=row;
        body.append(card);
        fit();
        actions.append(next);
      }else if(id==='draw'){
        const peek=button(t[22],()=>{
          peek.replaceWith(node('h3',row));
          actions.replaceChildren(next);
          next.focus({preventScroll:true});
        });
        body.append(peek);
        actions.append(button(t[3],advance));
      }else if(id==='words'){
         
        const word=node('h3',row[1]);
        word.style.visibility='hidden';
        body.append(node('h3',row[0]),word);
        actions.append(button(t[22],()=>{
          word.style.visibility='';
          actions.replaceChildren(next);
          next.focus({preventScroll:true});
        }));
      }else if(id==='shoe'){
        body.append(node('h3',row));
        actions.append(next);
      }else if(id==='letters'){
        body.append(node('h3',row),node('p',topics.join(' · ')));
        if(last) body.append(node('p',g.steps.at(-1)));
        actions.append(next);
      }else{
        const choices=node('div');
        choices.className='oc-choices';
        const options=puzzle?shuffle([row[1],...shuffle(rows.filter(r=>r!==row)).slice(0,3).map(r=>r[1])])
          :row;
        if(id!=='know') body.append(node('h3',puzzle?row[0]:row));
        body.append(choices,feedback);
        function answer(word){
          if (puzzle) Soli.round?.();
          if (word!=null) Soli.moved?.();
          if (puzzle) Soli.told?.(word===row[1]);
          for(const b of choices.children){
            b.setAttribute('aria-pressed',String(b.textContent===word));
            if(puzzle){
              b.disabled=true;
              b.classList.toggle('oc-right',b.textContent===row[1]);
            }
          }
          feedback.textContent=puzzle?(word==null?'':word===row[1]?'✓ ':'✗ ')+row.join(' → ')
            :g.steps.at(-1);
          if(last) advance();
          else {actions.replaceChildren(next);next.focus({preventScroll:true});}
        }
        for(const word of options){
          choices.append(button(word,()=>answer(word)));
        }
        actions.append(button(t[3],puzzle?()=>answer(null):advance));
      }
    }
    turn();
  }

  function sheet(name){
    const page=node('section'), heading=node('header'), ink=node('img');
    ink.src=art;
    ink.alt='';
    heading.append(ink,node('small',title),node('h2',name));
    page.append(heading);
    paper.append(page);
    return page;
  }
  function printGame(g){
    const id=g.id;
    const bingo=id==='bingo'||id==='call', cut=id==='cards'||id==='draw';
    const copies=bingo?cards(g.round,Number($('oc-count').value),4):[g.round];
    for(const [i,rows] of copies.entries()){
      const page=sheet(g.name+(bingo?' · '+(i+1):''));
      const instructions=node('p',cut?t[17]+' '+(id==='cards'?g.steps.slice(0,2):g.steps).join(' '):g.paper);
      const grid=node('div');
      grid.className=bingo?'oc-ticket':cut?'oc-cut':id==='letters'?'oc-letters':'oc-lines';
      page.append(instructions,grid);
      if(bingo) page.append(node('p',g.round.join(' · ')));
      if(id==='letters'){
        grid.append(node('b'),...topics.map(x=>node('b',x)));
        for(const letter of rows) grid.append(node('b',letter),node('span'),node('span'),node('span'));
      }else for(const row of rows){
        const line=node('div');
        if(id==='shoe') line.append(node('span',row),node('b','A / B / '+t[15]));
        else if(id==='know') line.append(...row.map(word=>node('span','○ '+word)));
        else if(Array.isArray(row)) line.append(node('span',row[0]),node('i'));
        else line.textContent=row;
        grid.append(line);
      }
    }
  }
  function prepare(id){
    paper.replaceChildren();
    if(id==='key') sheet(t[5]).append(...[...$('oc-key').children].map(el=>el.cloneNode(true)));
    else if(id==='all') games.filter(g=>g.round).forEach(printGame);
    else printGame(get(id));
  }
  for(const b of document.querySelectorAll('[data-print]')) b.onclick=()=>{
    prepare(b.dataset.print);
    window.print();
  };
  addEventListener('beforeprint',()=>{if(!paper.children.length) prepare(!stage.hidden&&current?.round?current.id:'all');});
  addEventListener('afterprint',()=>paper.replaceChildren());
})();
