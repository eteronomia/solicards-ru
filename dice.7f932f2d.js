(function shared(random, game) {
  const $=id=>document.getElementById(id), t=JSON.parse($('cfg').textContent);
  const root=document.querySelector('.chance'), store=Soli.store, key='solicards-'+t.id+(t.id==='letterpick'||t.perEdition?'-'+Soli.edition:'');
  const still=matchMedia('(prefers-reduced-motion: reduce)');
  const read=k=>{try {return JSON.parse(store.getItem(k));} catch {}};
  const write=(k,v)=>{try {store.setItem(k,JSON.stringify(v));} catch {}};
  const look=()=>{const v=read('solicards-look');return v && typeof v==='object' && !Array.isArray(v)?v:{};};
  const sound=$('ch-sound'), full=$('ch-full'), share=$('ch-share'), go=$('go');
  sound.ariaPressed=String(look().sound===true);
  let audio,busy=false;
  function prepareSound(){
    if(sound.ariaPressed==='true') try {audio || (audio = new AudioContext());audio.resume();} catch {}
  }
  sound.onclick=()=>{
    const on=sound.ariaPressed!=='true';
    sound.ariaPressed=String(on);
    write('solicards-look',{...look(),sound:on});
  };
  function strike(hz,delay,duration,volume=.075) {
    if(!audio || sound.ariaPressed!=='true') return;
    const a=audio.currentTime+delay, osc=audio.createOscillator(), gain=audio.createGain();
    osc.type='triangle';osc.frequency.value=hz;
    gain.gain.setValueAtTime(volume,a);
    gain.gain.exponentialRampToValueAtTime(.0001,a+duration);
    osc.connect(gain).connect(audio.destination);osc.start(a);osc.stop(a+duration);
  }
  const expanded=()=>document.fullscreenElement || root.classList.contains('expanded');
  function mark(){full.ariaPressed=String(!!expanded());}
  document.addEventListener('fullscreenchange',mark);
  full.onclick=async()=>{
    if(document.fullscreenElement) return document.exitFullscreen();
    if(!expanded() && root.requestFullscreen) {
      try {await root.requestFullscreen();return;} catch {}
    }
    root.classList.toggle('expanded');mark();
  };
  function print(){ window.print(); }
  const int=(n,max,min=0)=>Number.isInteger(n)&&n>=min&&n<=max;
  function fit() {
     
    for(const box of [$('pieces'),$('kept')]) {
      const n=box?.childElementCount;
      if(!n || !box.clientWidth) continue;
      const w=box.clientWidth, h=box.clientHeight;
      let size=0,cols=1;
      for(let c=1;c<=n;c++) {
        const d=Math.min(w/c,h/Math.ceil(n/c));
        if(d>size){cols=c;size=d;}
      }
      const coin=t.id==='coin';
      const edge=Math.min(coin?280:158,Math.floor(size*(coin ? (n===1 ? .81 : .79) : .65)));
      const cell=Math.min(size,edge*(coin?1.27:1.55));
      const rows=Math.ceil(n/cols);
      [...box.children].forEach((el,i)=>{
        const row=Math.floor(i/cols), length=Math.min(cols,n-row*cols);
        const x=(i%cols-(length-1)/2)*cell, y=(row-(rows-1)/2)*cell;
        Object.assign(el.style,{fontSize:edge+'px',width:edge+'px',height:edge+'px',
          left:(w-edge)/2+x+'px',top:(h-edge)/2+y+'px'});
      });
    }
  }
  new ResizeObserver(fit).observe($('arena'));
  const api=game({$,t,random,strike,prepareSound,fit,int,print,still,send});
  const valid=s=>s && (!$('quantity')||int(s.n,10,1)) && api.valid(s);
  store.register?.(key,valid);
  let linked;
  if(location.hash.startsWith('#play=')){
    try {linked=JSON.parse(decodeURIComponent(location.hash.slice(6)));} catch {}
    history.replaceState(null,'',location.pathname+location.search);
  }
  if(api.result)addEventListener('hashchange',()=>{
    if(location.hash.startsWith('#play='))location.reload();
  });
  const saved=read(key);
  const local=valid(saved)?saved:api.fresh();
  const incoming=valid(linked);
  let s=incoming?(api.restore?.(linked,local)??linked):(api.local?.(local)??local);
  let shelf=api.shelf&&JSON.stringify(local.saved);
  function persist(state) {
    if(!incoming||!api.result)write(key,state);
    else if(api.shelf && JSON.stringify(state.saved)!==shelf){
      shelf=JSON.stringify(state.saved);
      write(key,{...local,saved:state.saved});
    }
  }
  function show(save=true) {
    if($('quantity'))$('quantity').value=s.n;
    api.render(s,run);
    if($('results'))$('results').hidden=!s.history.length;
    fit();
    if(save) persist(s);
  }
  function change(fn) {
    if(busy)return;
    fn(s);show();
  }
  api.bind(change,run);
  if($('quantity'))$('quantity').onchange=e=>change(state=>api.configure(state,+e.target.value));
  $('new').onclick=()=>{
    if(busy)return;
    const reset=()=>{api.stop?.();s=api.fresh(s);show();};
    if(s.history.length || s.names?.some(Boolean) || s.draft || s.prizeDraft || s.text || s.ids?.length) Soli.confirmNew({sure:t.reset,neu:t.reset,keep:t.keep},reset);
    else reset();
  };
  const canonical=document.querySelector('link[rel=canonical]')?.href||location.origin+location.pathname;
  const play=data=>({url:canonical+'#play='+encodeURIComponent(JSON.stringify(data))});
  share.onclick=()=>{
    if(busy)return;
     
    const link=api.link?api.link(s):s, data=api.result?api.result(s):link===null?null:play(link);
    send(data||{url:canonical},share);
  };
  if(api.listLink)$('share-list').onclick=()=>{
    if(!busy)send(play(api.listLink(s)),$('share-list'));
  };
  async function send(data,button) {
    const text=data.url||data.text;
    try {
      if(navigator.share) return await navigator.share(data);
      await navigator.clipboard.writeText(text);
      const note=document.createElement('span');note.className='copied';note.role='status';note.textContent=data.text?t.textCopied:t.copied;
      button.append(note);setTimeout(()=>note.remove(),1900);
    } catch(e) {
      if(e.name==='AbortError')return;
      const box=$('ch-link'), input=box.querySelector('textarea,input');
      input.value=text;box.showModal();input.select();
    }
  };
  async function run(choice){
    if(busy || go?.disabled)return;
    busy=true;
    Soli.played(t.id!=='rps');
    const next=JSON.parse(JSON.stringify(s));
    api.draw(next,choice);
    persist(next);
    prepareSound();
    $('arena').ariaBusy='true';
    if($('verdict'))$('answer').textContent=$('verdict').textContent='';
    const inputs=root.querySelectorAll('select:enabled,input:enabled,textarea:enabled,#duel-link:enabled');
    for(const el of inputs)el.disabled=true;
    try {
      if(!still.matches) await api.animate(s,next);
    } finally {
      s=next;
      busy=false;
      $('arena').ariaBusy='false';
      for(const el of inputs)el.disabled=false;
      show(false);
    }
  }
  if(go)go.onclick=()=>run();
  addEventListener('keydown',e=>{
    if(e.key==='Escape' && root.classList.contains('expanded'))return full.click();
    if(!go || e.altKey||e.ctrlKey||e.metaKey||e.isComposing||e.target.closest('input,textarea,select,dialog')||document.querySelector('dialog[open]'))return;
    const digit=Soli.digits(e.key), hold=api.keep && /^\d$/.test(digit);
    if((api.link||api.result) && !hold && e.target.closest('button:not(#go)'))return;
    if(api.keep && e.key==='Enter' && e.target.closest('.piece'))return;
    if(hold) {
      if(!e.repeat)change(state=>api.keep(state,(Number(digit)+9)%10));
    } else if((e.key===' '||e.key==='Enter') && !e.target.closest('a,summary,button:focus:not(#go):not(.piece)')) {
      e.preventDefault();
      if(!e.repeat)run();
    }
  });
   
  const first=()=>show(!!incoming&&!api.result);
  if(api.mount)api.mount(first); else first();
})(function randomBelow(n) {
  const size=2**32;
  if (!Number.isInteger(n) || n<1 || n>size) throw RangeError('range');
  const limit=size-size%n, word=new Uint32Array(1);
  do crypto.getRandomValues(word); while(word[0]>=limit);
  return word[0]%n;
},function dice({$,t,random,strike,int,fit}) {
  const fresh=()=>({n:2,sides:6,values:[],held:[],history:[]});
  const valid=s=>[4,6,8,10,12,20].includes(s.sides)&&Array.isArray(s.values)&&
    (!s.values.length||s.values.length===s.n)&&s.values.every(v=>int(v,s.sides,1))&&
    Array.isArray(s.held)&&s.held.every(v=>int(v,s.values.length-1))&&new Set(s.held).size===s.held.length&&
    Array.isArray(s.history)&&s.history.length<=10&&s.history.every(row=>Array.isArray(row)&&int(row.length,10,1)&&row.every(v=>int(v,20,1)));
  function configure(s,n){s.n=n;s.held=[];s.values=[];}
  let moved;
  function keep(s,i){
    if(!s.values[i])return;
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
      const el=$('arena').querySelector('[data-index="'+i+'"]');
      moved={el,from:el.getBoundingClientRect()};
    }
    if(s.held.includes(i))s.held.splice(s.held.indexOf(i),1);
    else s.held.push(i);
  }
  let toggle;
  function bind(change) {
    $('sides').onchange=e=>change(s=>{s.sides=+e.target.value;configure(s,s.n);});
    toggle=i=>change(s=>keep(s,i));
  }
  function draw(s){
    s.values=Array.from({length:s.n},(_,i)=>s.held.includes(i)?s.values[i]:1+random(s.sides));
    s.history.unshift(s.values);s.history.length=Math.min(10,s.history.length);
  }
   
  const faces=[[0,0],[0,90],[-90,0],[90,0],[0,-90],[0,180]];
  const pips=[[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]];
  const cube=()=>'<span class="cube">'+faces.map(([x,y],i)=>
    `<span class="core" style="transform:rotateX(${x}deg) rotateY(${y}deg) translateZ(.48em)"></span>`+
    `<span class="ivory" style="transform:rotateX(${x}deg) rotateY(${y}deg) translateZ(.496em)">${pips[i].map(j=>
      `<i style="grid-area:${1+Math.floor(j/3)}/${1+j%3}"></i>`).join('')}</span>`).join('')+'</span>';
  function solid(n,value) {
     
    const drawings={
      4:['50,3 97,87 3,87','50,3 50,61 3,87','50,61 97,87 50,3','3,87 50,61 97,87'],
      8:['50,2 94,26 94,74 50,98 6,74 6,26','6,26 94,26 50,98','6,26 94,26 50,2','50,98 94,26 94,74'],
      10:['50,2 89,20 98,58 74,91 26,91 2,58 11,20','50,2 79,39 50,80 21,39','50,2 79,39 89,20','79,39 98,58 74,91 50,80','21,39 2,58 26,91 50,80','2,58 11,20 21,39','79,39 98,58 89,20'],
      12:['50,1 79,10 97,35 97,65 79,90 50,99 21,90 3,65 3,35 21,10','50,17 81,40 69,77 31,77 19,40','19,40 3,35 21,10 50,1 50,17','50,17 50,1 79,10 97,35 81,40','69,77 81,40 97,35 97,65 79,90','31,77 69,77 79,90 50,99 21,90','19,40 31,77 21,90 3,65 3,35'],
      20:['50,1 94,25 94,75 50,99 6,75 6,25','50,10 85,70 15,70','50,10 6,25 15,70','50,10 94,25 85,70','15,70 50,99 85,70','6,25 6,75 15,70','85,70 94,75 94,25','6,25 50,1 50,10']
    };
    const y={4:37,8:51,10:47,12:53,20:53}[n];
    return `<svg class="solid" viewBox="0 0 100 100" aria-hidden="true">${drawings[n].map((points,i)=>
      `<polygon points="${points}" fill="${['#b19363','#ffedc5','#e7c78c','#d6ae77','#b59563','#f5d69f','#bb996d','#ffedcb'][i]}"/>`).join('')}
      <text x="50" y="${y}" font-size="${n===4?21:value>9?25:31}" text-anchor="middle" dominant-baseline="central">${value}</text></svg>`;
  }
  const total=row=>row.reduce((a,b)=>a+b,0);
  const tilt=(i,v)=>([ -12,11,6,-5,13,-8,3,-14,9,-3 ][i]+v%3);
  const pose=(n,i,v,spin=0)=>{
    const [x,y]=n===6?faces[v-1]:[0,0];
    return `rotateZ(${tilt(i,v)+spin}deg) rotateX(${n===6?-9:0}deg) rotateY(${n===6?8:0}deg) rotateY(${-y+spin}deg) rotateX(${-x+spin}deg)`;
  };
  function render(s) {
    $('sides').value=s.sides;
    $('answer').textContent=s.values.length?t.total+' '+total(s.values):'';
    $('verdict').textContent=s.values.length?t.hold:'';
    $('go').disabled=s.held.length===s.n;
    const kept=$('kept'), loose=$('pieces'), old=[...$('arena').querySelectorAll('button')];
    kept.hidden=!s.held.length;
    loose.hidden=s.held.length===s.n;
    for(const el of old)if(+el.dataset.index>=s.n)el.remove();
    for(let i=0;i<s.n;i++){
      const v=s.values[i]||[5,3,1,6,4,2,3,5,1,4][i]%s.sides+1;
      const button=old.find(el=>+el.dataset.index===i)||document.createElement('button');
      const held=s.held.includes(i),box=held?kept:loose;
      button.dataset.index=i;button.className='piece'+(s.values.length && !held?' move-paper':'');
      button.ariaPressed=String(held);button.ariaLabel=s.values.length?(i+1)%10+' · '+v+' · '+t.hold:$('go').textContent;
      button.onclick=()=>s.values.length?toggle(i):$('go').click();
      if(button.dataset.sides!==String(s.sides)||s.sides!==6)button.innerHTML=s.sides===6?cube():solid(s.sides,v);
      button.dataset.sides=s.sides;
      button.style.setProperty('--lean',tilt(i,v)+'deg');
      button.firstChild.style.transform=pose(s.sides,i,v);
      button.firstChild.dataset.up=v;
      if(button.parentNode!==box)box.insertBefore(button,[...box.children].find(el=>+el.dataset.index>i)||null);
    }
    $('past').replaceChildren(...s.history.map(row=>{
      const line=document.createElement('div');line.dir='ltr';
      for(const v of row){
        const cell=document.createElement('span');cell.textContent=v;line.append(cell);
      }
      const sum=document.createElement('b');sum.textContent=total(row);line.append(sum);
      return line;
    }));
    fit();
    if(moved){
      const {el,from}=moved,to=el.getBoundingClientRect();
      moved=null;
      el.animate([{transform:`translate(${from.left-to.left}px,${from.top-to.top}px)`},{transform:'none'}],
        {duration:185,easing:'ease-out'});
    }
  }
  async function animate(prev,s) {
    const box=$('pieces');
     
     
    const dice=[...box.children], duration=1050;
    await Promise.all(dice.map(el=>{
      const i=+el.dataset.index, v=s.values[i], d=el.offsetWidth;
      const x=parseFloat(el.style.left)+d/2;
      if(s.sides!==6)el.firstChild.outerHTML=solid(s.sides,v);
      const obj=el.firstChild, end=pose(s.sides,i,v);
      obj.style.transform=end;obj.dataset.up=v;
      el.style.setProperty('--lean',tilt(i,v)+'deg');
      const sign=i%2 ? 1 : -1;
      const path=[
         
        [0,-x*.29,0,-360-90*(i%3),.60],
        [.26,-x*.12,-.07*d,-180,.75],
        [.45,-x*.05,0,-83,.81],
        [.6,-x*.012,-.04*d,-32,.82],
        [.69,-x*.004,-.012*d,-11,.86],
        [.74,0,0,0,1],
        [.84,d*.035,-.018*d,4,1],
        [.93,-d*.012,0,-1.5,1],
        [1,0,0,0,1]
      ];
      const hop=el.animate(path.map(([offset,left,,,size])=>({
        offset,transform:`translateX(${left}px) scale(${size})`
      })),duration);
      const spin=obj.animate(path.map(([offset,,up,a,size])=>({
        offset,transform:`translateY(${up/size}px) ${pose(s.sides,i,v,a*sign)}`
      })),duration);
      for(const at of [.12,.45,.74])strike(335+37*i,at*duration/1000,.065,.09/s.n);
      return Promise.all([hop.finished,spin.finished]);
    }));
  }
  const result=s=>s.values.length?{text:s.values.join(' + ')+(s.n>1?' = '+s.values.reduce((a,b)=>a+b,0):'')}:null;
  return {fresh,valid,configure,bind,keep,draw,render,animate,result};
});