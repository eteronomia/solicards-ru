const DigitPlaces = (() => {
  function invalid(value,{size,zero}) {
    if(value.length!==size || /\D/.test(value)) return 'length';
    if(new Set(value).size!==size) return 'repeat';
    if(zero===0 && value.includes('0')) return 'badZero';
    if(zero===1 && value.startsWith('0')) return 'badFirst';
  }
  function pool({size,zero}) {
    const values=[];
    function add(prefix) {
      if(prefix.length===size) return values.push(prefix);
      for(let d=(zero===2 || (zero===1 && prefix))?0:1;d<=9;d++)
        if(!prefix.includes(d)) add(prefix+d);
    }
    add('');
    return values;
  }
  function score(secret,guess) {
    let exact=0, near=0;
    for(let i=0;i<guess.length;i++){
      if(secret[i]===guess[i]) exact++;
      else if(secret.includes(guess[i])) near++;
    }
    return {exact,near};
  }
  function narrow(values,{guess,exact,near}) {
    return values.filter(value=>{
      const s=score(value,guess);
      return s.exact===exact && s.near===near;
    });
  }
  function forced(values) {
    return [...(values[0]||'')].map((d,i)=>values.every(v=>v[i]===d)?d:null);
  }
  function play(secret,guess,rules,history) {
    const error=invalid(guess,rules);
    if(error) return {error};
    const row={guess,...score(secret,guess)};
    history.push(row);
    return {row,end:row.exact===rules.size?'win':history.length===rules.limit?'lose':null};
  }
  return {invalid,pool,score,narrow,forced,play};
})();
if(typeof module!=='undefined') module.exports=DigitPlaces;

(() => {
  const R=DigitPlaces, $=id=>document.getElementById(id), dp=id=>$('dp-'+id);
  const {t}=JSON.parse($('cfg').textContent), ko=Soli.edition==='ko';
  const board=$('board'), pad=dp('pad'), cells=dp('cells'), send=dp('send'), log=dp('log');
  const settings=dp('settings'), history=dp('history'), level=dp('level');
  let rules={size:+level.value,zero:ko?0:1,limit:ko?9:Infinity,friend:false};
  let secret, entry, moves, values, phase, setter, guesser, forced;
  const number=(s,n)=>s.replace('%d',n);
  const player=(s,p)=>s.replace('%s',p);
  const focus=()=>board.focus({preventScroll:true});
  const span=s=>Object.assign(document.createElement('span'),{textContent:s});
  function count(n,forms) {
    return n+(ko?'':' ')+forms.split('|')[ko?0:n===1?0:n>=2 && n<=4?1:2];
  }
  function line({guess,exact,near},index) {
    const row=document.createElement('div');
    row.className='dp-row';
    row.append(span(index+1),span(guess));
    if(ko && !exact && !near) row.append(span('0 · '+t.out),span(count(0,t.nearForms)));
    else row.append(span(count(exact,t.exactForms)),span(count(near,t.nearForms)));
    return row;
  }
  function begin(swap=false) {
    Soli.round?.();
    setter=rules.friend?(swap && setter===t.seat1?t.seat2:t.seat1):t.cpu;
    guesser=rules.friend?(setter===t.seat1?t.seat2:t.seat1):t.self;
    values=R.pool(rules);
    secret=rules.friend?'':values[Math.floor(Math.random()*values.length)];
    phase=rules.friend?'set':'play';
    moves=[]; entry=''; forced=[];
    log.replaceChildren();
    dp('rows').replaceChildren();
    for(const key of pad.children) key.hidden=key.textContent==='0' && !rules.zero;
    draw();
    focus();
  }
  function draw() {
    const play=phase==='play', pass=phase==='pass', done=phase==='win'||phase==='lose';
    const turn=dp('turn');
    turn.textContent=done?player(t[phase==='win' && rules.friend && !ko?'friendWin':phase],phase==='win'?guesser:setter):
      pass?player(t.pass,guesser):phase==='set'?setter:guesser;
    dp('head').hidden=log.hidden=!play && !done;
    dp('round').textContent=play?number(t.round,moves.length+1):phase==='set'?t.enter:'';
    pad.hidden=pass || done;
    send.hidden=done;
    send.textContent=play?t.send:pass?t.apply:t.cover;
    dp('finish').hidden=!done;
    dp('swap').hidden=!rules.friend;
    dp('error').textContent='';
    cells.replaceChildren();
    if(done) {
      const last=moves.at(-1).guess;
      cells.append(span(t.guess+' '+last),span(t.answer+' '+secret));
    } else if(!pass) {
      for(let i=0;i<rules.size;i++){
        const cell=span(entry[i]||'');
        cell.className='dp-cell';
        cell.setAttribute('aria-label',number(t.slots,i+1)+' '+cell.textContent);
        cell.classList.toggle('current',i===entry.length);
        cells.append(cell);
      }
    }
    for(const key of pad.children) {
      key.classList.remove('lit');
      key.classList.toggle('used',entry.includes(key.textContent));
    }
    $('undo').disabled=!entry;
    $('hint').disabled=!play || !forced.some((d,i)=>d && entry[i]!==d);
    log.scrollTop=log.scrollHeight;
  }
  function add(d) {
    if(!['play','set'].includes(phase)) return;
    let error=entry.includes(d)?'repeat':d==='0' && !rules.zero?'badZero':
      d==='0' && !entry && rules.zero===1?'badFirst':entry.length>=rules.size?'length':null;
    if(error) return warn(error);
    entry+=d;
    draw();
    const key=[...pad.children].find(k=>k.textContent===d);
    const target=cells.children[entry.length-1];
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
      const a=key.getBoundingClientRect(), b=target.getBoundingClientRect();
      target.animate([{translate:(a.x+a.width/2-b.x-b.width/2)+'px '+(a.y-b.y)+'px'}, {translate:'0px 0px'}],{duration:170,easing:'ease-out'});
    }
  }
  function warn(key) {
    dp('error').textContent=key==='length' && rules.size===5 && !ko?t.five:number(t[key],rules.size);
  }
  function submit() {
    if(phase==='pass') { phase='play'; draw(); focus(); return; }
    if(!['play','set'].includes(phase)) return;
    const error=R.invalid(entry,rules);
    if(error) return warn(error);
    if(phase==='set') {
      secret=entry;
      phase='pass';
    } else {
      Soli.played();
      const {row,end}=R.play(secret,entry,rules,moves);
      log.append(line(row,moves.length-1));
      values=R.narrow(values,row);
      forced=R.forced(values);
      if(end) { phase=end; Soli.told?.(end==='win' && !rules.friend); }
    }
    entry='';
    draw();
    focus();
  }
  for(const d of '1234567890'){
    const key=document.createElement('button');
    key.textContent=d;
    key.onclick=()=>{add(d);focus()};
    pad.append(key);
  }
  $('hint').onclick=()=>{
    const i=forced.findIndex((d,i)=>d && entry[i]!==d);
    if(i<0) return;
    cells.children[i].classList.add('lit');
    [...pad.children].find(k=>k.textContent===forced[i]).classList.add('lit');
    focus();
  };
  $('undo').onclick=()=>{entry=entry.slice(0,-1);draw();focus()};
  send.onclick=submit;
  addEventListener('keydown',e=>{
    if(e.ctrlKey || e.metaKey || e.altKey || e.isComposing || document.querySelector('dialog[open]') ||
      e.target.closest('input,textarea,select,[contenteditable]') || !['play','set','pass'].includes(phase)) return;
    if(/^\d$/.test(e.key)) add(e.key);
    else if(e.key==='Backspace') $('undo').click();
    else if(e.key==='Enter' && !e.target.closest('button,a')) { if(!e.repeat) submit(); }
    else return;
    e.preventDefault();
  });
  dp('result').onclick=()=>{
    dp('rows').replaceChildren(...moves.map(line));
    history.showModal();
    history.scrollTop=history.scrollHeight;
  };
  history.querySelector('button').onclick=()=>history.close();
  dp('swap').onclick=()=>begin(true);
  dp('options').onclick=()=>{
    dp('setter').selectedIndex=Number(rules.friend);
    dp('zero').selectedIndex=rules.zero;
    dp('limit').selectedIndex=Number(rules.limit!==9);
    settings.returnValue='';
    settings.showModal();
  };
  settings.onclose=()=>{
    if(settings.returnValue!=='apply') return;
    rules={size:+level.value,friend:!!dp('setter').selectedIndex,zero:dp('zero').selectedIndex,limit:dp('limit').selectedIndex?Infinity:9};
    begin();
  };
  function reset(){
    const restart=()=>{rules.size=+level.value;begin()};
    if(!moves.length || phase!=='play') return restart();
    Soli.confirmNew(t,restart,'',()=>level.value=rules.size);
  }
  $('new').onclick=level.onchange=reset;
  const sty=$('sty');
  $('style').onclick=()=>sty.showModal();
  sty.onclick=e=>{
    if(e.target.dataset.v) document.documentElement.dataset.table=e.target.dataset.v;
    if(e.target===sty || e.target.dataset.v) sty.close();
  };
  begin();
})();
