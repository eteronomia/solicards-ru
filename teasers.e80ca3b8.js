const Teasers = (() => {
  const ids = ['river','snail','island','boxes','jugs','squares','switches','nine','hats','fish','tower','bridge','ropes','foxes','domino','lamps','twelve'];
  const range = n => Array.from({length:n},(_,i)=>i);
  const group = mask => range(6).filter(i=>mask>>i&1);
  const times = [1,2,5,10];
  const hats = ['●●●','●●○','●○●','●○○','○●●','○●○','○○●'];
  const squares = [1,2,3].flatMap(n=>range(9).filter(i=>i%3+n<=3 && Math.floor(i/3)+n<=3).map(i=>10*n+i));
  const lamps = range(10).map(i=>(i+1)**2);
  const sizes = [5,3];
  const toggled = (set,i) => set.includes(i)?set.filter(x=>x!==i):set.concat(i);
  const equal = (a,b) => a.length===b.length && b.every(i=>a.includes(i));
  const color = i => (i+Math.floor(i/8))%2;
  const candidates = n => range(n).flatMap(i=>n===9?[i+1]:[i+1,-i-1]);
   
  const weighings = [
    [[1,3,4,5],[2,6,7,8]],
    [[1,6,7,8],[2,9,10,11]],
    [[2,3,8,11],[5,6,9,12]]
  ];
  function start(id) {
    if (id==='nine'||id==='twelve') return {possible:candidates(id==='nine'?9:12),log:[]};
    if (['river','bridge','foxes'].includes(id)) return {right:0,side:0,cost:0};
    if (id==='ropes') return {ends:0,left:[60,60],elapsed:0};
    if (id==='switches') return {bulbs:[0,0,0]};
    if (id==='tower') return {pegs:[[3,2,1],[],[]]};
    if (id==='jugs') return {water:[0,0]};
    return {marks:[]};
  }
  function weigh(s,a,limit) {
    const [l,r]=a;
    const all=l.concat(r);
    if (!l.length || l.length!==r.length || new Set(all).size!==all.length ||
        all.some(i=>!Number.isInteger(i)||i<1||i>(limit===2?9:12))) return 'equal';
     
    const tip=i=>Math.sign(i)*(l.includes(Math.abs(i))?1:r.includes(Math.abs(i))?-1:0);
    const groups=[1,-1,0].map(t=>s.possible.filter(i=>tip(i)===t)).sort((a,b)=>b.length-a.length);
    const possible=groups[0];
    if (possible.length>3**(limit-s.log.length-1)) return 'many';
    return {possible,log:s.log.concat([[l,r,tip(possible[0])]]),won:possible.length===1};
  }
  function cross(id,s,a) {
    const n={river:3,bridge:4,foxes:6}[id], all=(1<<n)-1;
    const moving=group(a), river=id==='river';
    if (a<0 || a>all || (a & (s.side?~s.right:s.right)) ||
        (river?moving.length>1:!a||moving.length>2)) return 'capacity';
    const right=s.right^a, side=1-s.side;
    let cost=s.cost;
    if (river) {
      const alone=side?all^right:right;
      if ((alone&3)===3) return 'wolf';
      if ((alone&6)===6) return 'goat';
    } else if (id==='foxes') {
      for (const bank of [right,all^right]) {
        const hens=group(bank&56).length;
        if (hens && group(bank&7).length>hens) return 'outnumber';
      }
    } else {
      cost+=Math.max(...moving.map(i=>times[i]));
      if (cost>17) return 'late';
    }
    return {right,side,cost,won:right===all};
  }
  function step(id,s,a) {
    if (!s || s.won) return 'wrong';
    if (id==='nine'||id==='twelve') {
      if (!Array.isArray(a)||a.length!==2||!a.every(Array.isArray)) return 'equal';
      return weigh(s,a,id==='nine'?2:3);
    }
    if (!Number.isInteger(a) || a<0) return 'wrong';
    if (['river','bridge','foxes'].includes(id)) return cross(id,s,a);
    const marks=s.marks;
    switch (id) {
      case 'tower': {
        const from=Math.floor(a/3), to=a%3;
        const pegs=s.pegs.map(p=>p.slice()), disc=pegs[from]?.pop();
        if (!disc || from===to || pegs[to].at(-1)<disc) return 'wrong';
        pegs[to].push(disc);
        return {pegs,won:pegs[2].length===3};
      }
      case 'snail':
        if (a<1||a>10) return 'wrong';
        return a+2<10?'short':a+2>10?'past':{marks:[a],won:true};
      case 'island':
      case 'boxes':
      case 'fish': {
        if (id==='boxes' && !s.draw) return a===2?{marks,draw:true}:'mixed';
        const values={island:[1,0],boxes:[1,2,0],fish:[2,1,0]}[id];
        const row=Math.floor(a/values.length), col=a%values.length;
        if (row>=values.length || values[row]!==col) return 'wrong';
        if (marks.includes(a)) return 'repeat';
        return {...s,marks:[...marks,a],won:marks.length+1===values.length};
      }
      case 'jugs': {
        if (a>5) return 'wrong';
        const water=s.water.slice(), i=a%2, j=1-i;
        if (a<2) water[i]=sizes[i];
        else if (a<4) water[i]=0;
        else {
          const amount=Math.min(water[i],sizes[j]-water[j]);
          water[i]-=amount;
          water[j]+=amount;
        }
        if (s.water[i]===water[i]) return 'dry';
        return {water,won:water[0]===4};
      }
      case 'squares':
        if (!squares.includes(a)) return 'edge';
        if (marks.includes(a)) return 'repeat';
        return {marks:[...marks,a],won:marks.length+1===squares.length};
      case 'switches': {
        if (a>3) return 'wrong';
        if (a===3) return new Set(s.bulbs).size===3?{...s,won:true}:'same';
        const bulbs=s.bulbs.slice();
        bulbs[a]=bulbs[a]===1?2:1;
        return {bulbs};
      }
      case 'hats':
        if (![1,3,5].includes(a)) return 'wrong';
        if (marks.includes(a)) return 'repeat';
        return {marks:[...marks,a],won:marks.length===2};
      case 'ropes': {
        if (a>4) return 'wrong';
        if (a<4) return !s.left[a>>1] || s.ends>>a&1?'repeat':{...s,ends:s.ends|1<<a};
        const rates=[0,1].map(i=>s.left[i]?group(s.ends>>(i*2)&3).length:0);
        const dt=Math.min(...rates.map((r,i)=>r?s.left[i]/r:Infinity));
        if (!isFinite(dt)) return 'wrong';
        const elapsed=s.elapsed+dt;
        if (elapsed>45) return 'late';
        return {...s,elapsed,left:s.left.map((l,i)=>l-dt*rates[i]),won:elapsed===45};
      }
      case 'domino': {
        if (a===64||a===65) return a===65?{marks,won:true}:'wrong';
        const i=Math.floor(a/100), j=a%100;
        if (i<1||j<1||i>=63||j>=63||Math.abs(i%8-j%8)+Math.abs((i>>3)-(j>>3))!==1 ||
            marks.includes(i)||marks.includes(j)) return 'pair';
        return {marks:[...marks,i,j]};
      }
      case 'lamps': {
        if (a<1||a>100) return 'wrong';
        const next=toggled(marks,a);
        return {marks:next,won:equal(next,lamps)};
      }
    }
    return 'wrong';
  }
  const paths={
    river:[2,0,1,2,4,0,2], snail:[8], island:[1,2], boxes:[2,6,1,5],
    jugs:[0,4,3,4,0,4], squares, switches:[0,0,1,3],
    nine:[[[1,2,3],[4,5,6]],[[1],[2]]], hats:[3,1,5], fish:[4,6,2],
    tower:[2,1,7,2,3,5,2], bridge:[3,1,12,2,3], ropes:[0,1,2,4,3,4], foxes:[3,1,5,1,24,10,40,4,3,1,5],
    domino:[65], lamps, twelve:weighings
  };
  return {ids,range,group,times,hats,squares,lamps,sizes,color,paths,start,step};
})();
if (typeof module!=='undefined') module.exports=Teasers;
const TeaserBoard = (() => {
  const T=typeof Teasers==='undefined'?require('./teasers-rules.js'):Teasers;
  const art=['boat','snail','island','apple-2','jug','window','lamp','coin','hat','fish','tower-3','bridge','rope','fox','chess','lamp','balance'];
  const file=name=>name==='lamp'?'/img/hunt/lamp.webp':['jug','balance'].includes(name)?'/img/teasers/'+name+'.jpg':'/img/rebus/'+name+'.png';
  const picture=(name,label='')=>'<img alt="'+label+'" src="'+file(name)+'">';
  const letters='ABC';
  const join=(n,f)=>T.range(n).map(f).join('');
  const row=html=>'<div class="bt-row">'+html+'</div>';
  const grid=(n,html,cls='')=>'<div class="bt-grid '+cls+'" style="--cols:'+n+'">'+html+'</div>';
  function board(id,s,t,p={}) {
    const button=(action,body,selected=false,label='',disabled=false)=>
      '<button data-do="'+action+'"'+(label?' aria-label="'+label+'"':'')+
      (selected?' class="bt-on"':'')+(disabled||s.won?' disabled':'')+'>'+body+'</button>';
    const marked=i=>s.marks.includes(i);
    const cell=(i,label)=>button(i,marked(i)?'✓':label,marked(i),label,marked(i));
    const apple=picture('apple-2',t.apple), pear=picture('pear',t.pear);
    const arrow=s.side?'←':'→';
    if (['river','bridge','foxes'].includes(id)) {
      const river=id==='river', bridge=id==='bridge';
      const items=river?['wolf','goat','cabbage']:bridge?T.times:['fox','fox','fox','hen','hen','hen'];
      const bank=side=>'<div class="bt-bank">'+items.map((name,i)=>{
        if ((s.right>>i&1)!==side) return '';
        const item=bridge?name+' min':picture(name,t[name]);
        return button((river?'':'pick')+(1<<i),item,!!(p.pick&1<<i),'',side!==s.side);
      }).join('')+'</div>';
      const vehicle=bridge?picture('bridge')+picture('lamp')+'<b>'+s.cost+' / 17 min</b>':picture('boat');
      return '<div class="bt-cross '+id+'">'+bank(0)+'<div class="bt-water" data-side="'+s.side+'">'+vehicle+
        button(river?0:'cross',(river?t.alone:t.cross)+' '+arrow)+'</div>'+bank(1)+'</div>';
    }
    if (id==='tower') return grid(3,join(3,i=>button('peg'+i,
      s.pegs[i].map(n=>'<span style="width:'+(n*25+20)+'%">'+n+'</span>').join(''),p.peg===i,letters[i])),'bt-tower');
    if (id==='snail') {
      const day=s.won?8:Math.min(8,p.day||1);
      return '<div class="bt-well">'+join(11,i=>'<span'+(i===Math.min(day+2,10)?' class="bt-level">'+picture('snail'):'>')+i+'</span>')+'</div>'+
        row(t.day+' '+day+' · '+(day-1)+' m → '+Math.min(day+2,10)+' m')+
        grid(5,join(10,i=>button(i+1,i+1,i+1===day)));
    }
    if (id==='island') return row(picture('island'))+grid(3,join(2,i=>'<strong>'+letters[i]+'</strong>'+cell(i*2,t.true)+cell(i*2+1,t.lies)));
    if (id==='boxes') {
      const fruit=[apple,pear,apple+pear];
      if (!s.draw) return grid(3,join(3,i=>button(i,fruit[i])));
      return grid(4,'<span></span>'+fruit.map(f=>'<span>'+f+'</span>').join('')+
        join(3,i=>'<span class="bt-label">'+fruit[i]+'</span>'+join(3,j=>button(i*3+j,marked(i*3+j)?'✓':'·',marked(i*3+j),[t.apple,t.pear,t.apple+' + '+t.pear][i]+' → '+[t.apple,t.pear,t.apple+' + '+t.pear][j],marked(i*3+j)))),'bt-matrix')+
        row(apple+pear+' → '+apple);
    }
    if (id==='jugs') return grid(2,join(2,i=>'<div class="bt-jug">'+picture('jug')+'<meter min="0" max="'+T.sizes[i]+'" value="'+s.water[i]+'"></meter>'+
      '<strong>'+s.water[i]+' / '+T.sizes[i]+' L</strong></div>')+join(4,i=>button(i,i<2?t.fill:t.empty))+
      button(4,'5 L → 3 L')+button(5,'3 L → 5 L'));
    if (id==='squares') {
      const size=p.size||1;
      return row(join(3,i=>button('size'+(i+1),(i+1)+' × '+(i+1),size===i+1)))+
        grid(3,join(9,i=>button(size*10+i,marked(size*10+i)?'✓':'',marked(size*10+i),String(i+1)))+
          (p.last?'<div class="bt-outline" style="width:'+size*100/3+'%;height:'+size*100/3+'%;left:'+(p.last%10%3)*100/3+'%;top:'+Math.floor(p.last%10/3)*100/3+'%"></div>':''),'bt-squares')+
        row('Σ '+s.marks.length);
    }
    if (id==='switches') return row(picture('lamp'))+grid(3,join(3,i=>button(i,letters[i]+'<br>'+[t.cold,t.lit,t.warm][s.bulbs[i]],s.bulbs[i]===1)))+row(button(3,t.look));
    if (id==='hats') return row(picture('hat')+' ● ● ●　○ ○')+grid(2,T.hats.map((h,i)=>button(i,marked(i)?'<s>'+h+'</s>':h,marked(i),'',marked(i))).join(''),'bt-hats');
    if (id==='fish') return grid(4,'<span></span>'+[apple,pear,picture('plum',t.plum)].map(x=>'<span>'+x+'</span>').join('')+
      ['cat','dog','fish'].map((name,i)=>'<span>'+picture(name,t[name])+'</span>'+join(3,j=>{
        const k=i*3+j, no=s.marks.some(a=>Math.floor(a/3)===i||a%3===j);
        return button('pet'+k,marked(k)?'✓':no||p.notes?.includes(k)?'×':'',marked(k),t[name]+' '+[t.apple,t.pear,t.plum][j],no);
      })).join(''),'bt-matrix');
    if (id==='ropes') return join(2,i=>row(button(i*2,'▷',s.ends>>i*2&1,letters[i]+' '+t.left,!s.left[i])+
      (s.left[i]?picture('rope'):'✓')+button(i*2+1,'◁',s.ends>>(i*2+1)&1,letters[i]+' '+t.right,!s.left[i])))+
      row(s.elapsed+' min '+button(4,'▶▶ '+t.nextStep));
    if (id==='domino') {
      const swatch=i=>'<span class="bt-color c'+i+'"></span>';
      return grid(8,join(64,i=>!i||i===63?'<span></span>':button('tile'+i,marked(i)?'<strong>'+ (1+(s.marks.indexOf(i)>>1))+'</strong>':swatch(T.color(i)),p.tile===i,String(i),marked(i))),'bt-chess')+
        row(button(64,swatch(0)+' ?',false,'●')+button(65,swatch(1)+(s.won?' 32 > 30':' ?'),s.won,'○'));
    }
    if (id==='lamps') return grid(10,join(100,i=>button(i+1,i+1,marked(i+1))),'bt-lamps')+row(picture('lamp')+button('check',t.check));
    const last=s.log.at(-1), pans=p.pans||last||[[],[]], coin=s.possible[0];
    const records=s.log.map(([a,b,tip])=>'<div>'+a.join(' ')+' '+(tip===1?'&gt;':tip===-1?'&lt;':'=')+' '+b.join(' ')+'</div>').join('');
    const pan=i=>'<span>'+[t.left,t.right][i]+'<br><b>'+((pans[i].join(' ')||'·')+(!p.pans&&last&&last[2]?(last[2]===(i?1:-1)?' ↑':' ↓'):''))+'</b></span>';
    return row(pan(0)+picture('balance')+pan(1))+
      grid(id==='nine'?3:4,join(id==='nine'?9:12,i=>{
        const n=i+1, side=p.pans?.[0].includes(n)?'←':p.pans?.[1].includes(n)?'→':'';
        return button('coin'+n,side+n,side||s.won&&n===Math.abs(coin));
      }),'bt-money')+row(s.won?'<strong>'+Math.abs(coin)+' · '+(coin>0?t.heavy:t.light)+'</strong>':button('weigh',t.weigh))+
      (last?'<div class="bt-log">'+records+'</div>':'');
  }
  return {board,file,art};
})();
if (typeof module!=='undefined') module.exports=TeaserBoard;
(() => {
  const T=Teasers, $=id=>document.getElementById(id);
  const config=JSON.parse($('cfg').textContent), {t,errors}=config;
  const key='solicards-teasers-v1-'+Soli.edition;
  const answers=[...document.querySelectorAll('[data-answer]')];
  const list=[...document.querySelectorAll('[data-open]')];
  const board=$('bt-board'), current=$('bt-current'), others=document.querySelector('.bt-answers');
  const book=read();
  function read() {
    try {
      const o=JSON.parse(Soli.store.getItem(key));
      if (o && typeof o==='object' && !Array.isArray(o)) return o;
    } catch {}
    return {};
  }
  let index,id,state,day,slot,history=[],demo=null,p={};
  const dailyLine=Soli.challenge(t,null,()=>({started:history.length>0,resume:book['board'+book.active]?.length?regular:null}));
  function save() {
    book[slot]=history;
    book[slot+'Draft']=p;
    if (!day) book.active=index;
    if (state.won) {
      book.best={...book.best,[id]:1};
      if (day) Soli.finish('teasers',day);
    }
    Soli.store.setItem(key,JSON.stringify(book));
  }
  function restore(moves) {
    state=T.start(id);
    p={};
    for (const a of moves) {
      const next=T.step(id,state,a);
      if (typeof next==='string') return false;
      state=next;
      if (id==='squares') p={last:a,size:Math.floor(a/10)};
    }
    return true;
  }
  function open(i,date='') {
    index=Number.isInteger(i)&&T.ids[i]?i:0;
    id=T.ids[index];
    day=date;
    slot=day?'daily':'board'+index;
    demo=null;
    history=day && book.date!==day?[]:book[slot];
    if (!Array.isArray(history) || !restore(history)) { history=[]; restore(history); }
    Soli.round?.(history.length);
    const draft=book[slot+'Draft'];
    if ((!day || book.date===day) && draft && typeof draft==='object' &&
        (!draft.pans || Array.isArray(draft.pans) && draft.pans.length===2 &&
         draft.pans.every(a=>Array.isArray(a)&&a.every(n=>Number.isInteger(n)&&n>=1&&n<=12))) &&
        (!draft.day || Number.isInteger(draft.day)) && (!draft.notes || Array.isArray(draft.notes)) && (!draft.size || [1,2,3].includes(draft.size))) p=draft;
    if (day) book.date=day;
    for (const a of answers) {
      a.open=false;
      (a===answers[index]?current:others).append(a);
    }
    $('bt-play').querySelector('h2').textContent=list[index].querySelector('span').textContent;
    $('bt-rule').textContent=answers[index].querySelector('p').textContent;
    $('day').setAttribute('aria-pressed',String(!!day));
    dailyLine(day,state.won?0:null);
    const url=new URL(location.href);
    if (day) url.searchParams.set('daily','');
    else url.searchParams.delete('daily');
    url.hash='';
    try { window.history.replaceState(window.history.state,'',url); } catch {}
    save();
    render();
  }
  function render(error='') {
    const showing=demo!==null;
    const active=document.activeElement?.dataset.do;
    board.dataset.id=id;
    board.innerHTML=TeaserBoard.board(id,state,t,p);
    board.inert=showing;
    if (active && !showing) board.querySelector('[data-do="'+active+'"]')?.focus({preventScroll:true});
    $('bt-status').textContent=error?errors[error]:state.won?
      (showing?'':t.solved+' · ')+answers[index].querySelectorAll('p')[1].textContent:
      showing?demo+' / '+T.paths[id].length:'';
    $('undo').disabled=!(showing?demo:history.length||p.notes?.length||p.pick||p.tile||p.peg!=null||p.pans?.flat().length);
    $('bt-next').hidden=!state.won;
    $('bt-step').hidden=state.won;
    $('bt-step').textContent=showing?t.nextStep:t.steps;
    $('bt-back').hidden=!showing;
    list.forEach((b,i)=>{
      b.lastElementChild.textContent=book.best?.[T.ids[i]]?'✓':'';
      b.setAttribute('aria-current',String(i===index));
    });
  }
  function move(a) {
    const next=T.step(id,state,a);
    if (typeof next==='string') { save(); return render(next); }
    history.push(a);
    state=next;
    const before=new Map([...board.querySelectorAll('.bt-bank button')].map(b=>[b.dataset.do,b.getBoundingClientRect()]));
    p=id==='squares'?{last:a,size:Math.floor(a/10)}:id==='fish'?{notes:p.notes}:{};
    Soli.played();
    if (state.won) Soli.told?.(true);
    save();
    render();
    if (before.size && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      for (const b of board.querySelectorAll('.bt-bank button')) {
        const old=before.get(b.dataset.do), now=b.getBoundingClientRect();
        if (old && old.left!==now.left) b.animate([{translate:(old.left-now.left)+'px '+(old.top-now.top)+'px'},{translate:'0 0'}],{duration:320,easing:'ease-in-out'});
      }
    }
  }
  board.onclick=e=>{
    const action=e.target.closest('button')?.dataset.do;
    if (!action || demo!==null || state.won) return;
    if (action==='cross') return move(p.pick||0);
    if (action==='check') return render('check');
    if (action==='weigh') return move(p.pans||[[],[]]);
    const [,op,value]=action.match(/^([a-z]*)(\d+)$/), i=+value;
    if (op==='peg') {
      if (p.peg!=null && p.peg!==i) {
        const a=p.peg*3+i;
        delete p.peg;
        return move(a);
      }
      p.peg=p.peg===i?null:i;
    } else if (op==='pick') {
      const pick=(p.pick||0)^i;
      if (T.group(pick).length>2) return render('capacity');
      p.pick=pick;
    } else if (op==='coin') {
      const [l,r]=p.pans?? (p.pans =[[],[]]);
      if (l.includes(i)) { l.splice(l.indexOf(i),1); r.push(i); }
      else if (r.includes(i)) r.splice(r.indexOf(i),1);
      else l.push(i);
    } else if (op==='pet') {
      p.notes?? (p.notes =[]);
      if (p.notes.includes(i)) {
        p.notes=p.notes.filter(x=>x!==i);
        return move(i);
      }
      p.notes.push(i);
    } else if (op==='tile') {
      if (p.tile && p.tile!==i) {
        const a=p.tile*100+i;
        delete p.tile;
        return move(a);
      }
      p.tile=p.tile?0:i;
    } else if (op==='size') p={size:i};
    else {
      if (id==='snail') p.day=i;
      return move(i);
    }
    save();
    render();
  };
  function regular() { open(book.active); }
  function today() { const d=Soli.dealDate(); open(Soli.dayIndex(d,T.ids.length),d); }
  $('day').onclick=()=>day===Soli.dealDate()?regular():today();
  $('undo').onclick=()=>{
    if (demo!==null) restore(T.paths[id].slice(0,--demo));
    else {
      if (p.pans?.flat().length) delete p.pans;
      else if (p.pick || p.tile || p.peg!=null) p={};
      else if (p.notes?.length && !state.won) p.notes.pop();
      else { history.pop(); restore(history); }
      save();
    }
    render();
  };
  $('new').onclick=()=>{
    demo=null;
    history=[];
    restore(history);
    answers[index].open=false;
    save();
    render();
  };
  $('bt-step').onclick=()=>{
    demo=(demo||0)+1;
    restore(T.paths[id].slice(0,demo));
    render();
  };
  $('bt-back').onclick=()=>{ demo=null; restore(history); p=book[slot+'Draft']||p; render(); };
  $('bt-list').onclick=()=>$('how').scrollIntoView();
  function select(i) { open(i); document.querySelector('.bar').scrollIntoView(); }
  list.forEach((b,i)=>b.onclick=()=>select(i));
  $('bt-next').onclick=()=>select((index+1)%list.length);
  if (new URL(location.href).searchParams.has('daily')) today();
  else regular();
})();
