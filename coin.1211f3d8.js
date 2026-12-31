function coinRegion() {
  const zone=Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  if(zone==='Europe/London')return 'GB';
  if(/^Asia\/(Calcutta|Kolkata)$/.test(zone))return 'IN';
  if(zone.startsWith('Australia/'))return 'AU';
  if(/^America\/(Toronto|Vancouver|Halifax|Edmonton|Winnipeg|Regina|St_Johns|Moncton|Glace_Bay|Goose_Bay|Blanc-Sablon|Atikokan|Iqaluit|Resolute|Rankin_Inlet|Cambridge_Bay|Inuvik|Dawson|Dawson_Creek|Whitehorse|Fort_Nelson|Creston|Swift_Current)$/.test(zone))return 'CA';
  if(/^America\/|^Pacific\/Honolulu$/.test(zone))return 'US';
  return navigator.language.match(/-([A-Z]{2})$/)?.[1];
}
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
},function coin({$,t,random,strike,int}) {
  const sides=[t.heads,t.tails], origin=t.origin;
  const home=origin.regions?.[coinRegion()] || origin.coin;
  const order=[...new Set([home,origin.coin,...Object.values(origin.regions || {}),...Object.keys(t.collection)])];
  const fresh=()=>({n:1,mode:0,coin:home,names:['',''],score:[0,0],call:-1,guess:-1,
    values:[],history:[],counts:[0,0],run:0,longest:0});
  const bits=(a,n)=>Array.isArray(a)&&a.length<=n&&a.every(v=>int(v,1));
  const pair=(a,ok)=>Array.isArray(a)&&a.length===2&&a.every(ok);
  const valid=s=>[0,1,3,5,7].includes(s.mode) && (!s.mode||s.n===1) && typeof s.coin==='string' &&
    pair(s.names,v=>typeof v==='string'&&v.length<=24) && pair(s.score,v=>int(v,4)) &&
    int(s.call,1,-1)&&int(s.guess,1,-1)&&bits(s.values,s.n)&&(!s.values.length||s.values.length===s.n)&&
    bits(s.history,20)&&pair(s.counts,v=>int(v,1e12))&&int(s.run,1e12)&&int(s.longest,1e12);
  const won=s=>s.mode && Math.max(...s.score)>s.mode/2;
  const tally=([a,b])=>t.tally.replace('{heads}',a).replace('{tails}',b);
  const resetRound=s=>{s.score=[0,0];s.call=s.guess=-1;s.values=[];};
  function configure(s,n){
    s.n=n;if(n>1)s.mode=0;
    resetRound(s);
  }
  function bind(change) {
    $('mode').onchange=e=>change(s=>{s.mode=+e.target.value;configure(s,1);});
    for(const el of $('calls').children)el.onclick=()=>change(s=>{
      s.call=s.call===+el.dataset.call?-1:+el.dataset.call;
      s.guess=-1;
    });
    for(const i of [0,1])$('person'+i).oninput=e=>change(s=>{
      s.names[i]=e.target.value;resetRound(s);
    });
    $('another').onclick=()=>change(s=>{s.coin=order[(order.indexOf(s.coin)+1)%order.length];});
  }
  function draw(s) {
    if(won(s))resetRound(s);
    s.guess=s.call;s.call=-1;
    s.values=Array.from({length:s.n},()=>random(2));
    for(const v of s.values) {
      s.counts[v]++;
      if(s.mode)s.score[v]++;
      s.run=s.history.at(-1)===v?s.run+1:1;
      s.longest=Math.max(s.longest,s.run);
      s.history.push(v);
    }
    s.history=s.history.slice(-20);
  }
  const turn=a=>`rotateX(${a}deg)`;
   
  function rim(disk,metal) {
    const count=40;
    const edge=document.createElement('span');
    edge.className='rim '+metal;
    for(let i=0;i<count;i++){
      const facet=document.createElement('i'), angle=i*360/count;
      facet.style.transform=`rotateZ(${angle}deg) translateY(-.478em) rotateX(90deg)`;
      facet.style.filter=`brightness(${.78+.23*Math.cos((angle+30)*Math.PI/90)+.22*Math.cos(angle*Math.PI/45)})`;
      edge.append(facet);
    }
    disk.append(edge);
    return edge;
  }
  function render(s,run) {
     
    if(!order.includes(s.coin) || s.home!==home)s.coin=home;
    s.home=home;
    const [a,b,land,years]=t.collection[s.coin];
    const local=s.coin===origin.coin?origin:origin.alternatives?.[s.coin];
    const caption=local?.caption ||
      new Intl.DisplayNames(Soli.script,{type:'region'}).of(land)+' · '+years;
    $('caption').textContent=caption;
    $('mode').value=s.mode;
    $('mode').hidden=s.n>1;
    $('players').hidden=!s.mode;
    $('calls').hidden=!!s.mode||s.n>1;
    for(const i of [0,1]) {
      $('calls').children[i].ariaPressed=String(s.call===i);
      if($('person'+i).value!==s.names[i])$('person'+i).value=s.names[i];
    }
    const image=(v,alt='')=>{
      const img=new Image(), base='/img/chance/'+[a,b][v];
      img.alt=alt;img.draggable=false;
      img.srcset=base+'-s.webp 1x, '+base+'.webp 2x';img.src=base+'-s.webp';
      return img;
    };
    const pieces=$('pieces');
    if(pieces.dataset.coin!==s.coin||pieces.childElementCount!==s.n){
      pieces.replaceChildren();pieces.dataset.coin=s.coin;
      const key=$('coin-sides');
      if(key){
        key.textContent=local?.sides || '';
        key.parentElement.hidden=!local;
      }
       
      for(const i of [0,1]){
        for(const row of [$('calls'),$('players')]){
          const label=row.children[i];
          label.querySelector('img')?.remove();
          if(row===$('calls') || !local)label.prepend(image(i));
        }
      }
      for(let i=0;i<s.n;i++){
        const el=document.createElement('button'), disk=document.createElement('span');
        el.className='piece';el.onclick=run;
        disk.className='disk';disk.append(image(0),image(1));
        el.append(disk);pieces.append(el);
      }
    }
    [...pieces.children].forEach((el,i)=>{
      const v=s.values[i]||0;
      el.firstChild.style.transform=turn(v*180);
      el.ariaLabel=$('go').textContent+' · '+sides[v];
    });
    const v=s.values[0], tails=s.values.reduce((a,b)=>a+b,0);
    $('answer').textContent=v===undefined?'':s.n===1?sides[v]:tally([s.n-tails,tails]);
    const name=i=>s.names[i]?.trim()||sides[i];
    let verdict=s.guess>=0?(s.guess===v?t.right:t.wrong):'';
    if(s.mode && v!==undefined) {
      const result=won(s)?(s.mode===1?t.starts:t.wins).replace('{name}',()=>name(v)):'';
      verdict=[s.mode>1?name(0)+' '+s.score[0]+' : '+s.score[1]+' '+name(1):'',result].filter(Boolean).join(' · ');
    }
    $('verdict').textContent=verdict;
    $('totals').textContent=s.history.length?tally(s.counts)+' · '+t.streak.replace('{n}',s.longest):'';
    $('past').replaceChildren(...s.history.map(v=>image(v,sides[v])));
  }
  async function animate(prev,s) {
    await Promise.all([...$('pieces').children].map((el,i)=>{
      const start=(prev.values[i]||0)*180, end=start+(s.values[i]===(prev.values[i]||0)?1440:1260);
      const disk=el.firstChild, one=s.n===1, delay=i*64;
      const edge=rim(disk,t.collection[s.coin][4]||'silver');
      const frame=(offset,angle,h,tilt=0)=>{
        const lift=h*(one ? 6.1 : 4), zoom=1+h*(one ? .099 : .064);
        return {offset,transform:`translateY(${-lift}%) perspective(6em) rotateZ(${tilt}deg) ${turn(angle)} scale3d(${zoom},${zoom},${zoom})`};
      };
      const light=[];
      const arc=Array.from({length:49},(_,j)=>{
        const p=j/48, height=4*p*(1-p), angle=start+(end-start-16)*p;
         
        const rad=angle*Math.PI/180;
        light.push({offset:p*.8,filter:`brightness(${.79+.21*Math.abs(Math.cos(rad))+.23*Math.sin(2*rad)})`});
        return frame(p*.8,angle,height,14*height);
      });
      const timing={duration:1600,delay};
      light.push({offset:.86,filter:'brightness(1.09)'},{offset:.93,filter:'brightness(.94)'},{filter:'brightness(1)'});
      for(const face of disk.querySelectorAll('img'))face.animate(light,timing);
      if(window.KeyframeEffect && 'pseudoElement' in KeyframeEffect.prototype)el.animate([
        {offset:0,opacity:1,transform:'none'},
        {offset:.4,opacity:.27,transform:'translate(4%,21%) scale(.78,.57)'},
        {offset:.8,opacity:1,transform:'none'},
        {offset:.86,opacity:.66,transform:'translateY(4%) scale(.97,.88)'},
        {offset:.93,opacity:1,transform:'none'},{opacity:1,transform:'none'}
      ],{...timing,pseudoElement:'::before'});
      strike(2060,delay/1000,.065,.028);strike(1440,1.28+delay/1000,.137);strike(960,1.49+delay/1000,.08,.04);
      const flight=disk.animate([...arc,frame(.82,end+5,.42),frame(.86,end+18,.65),
        frame(.93,end-6,0),frame(.97,end+2,.06),frame(1,end,0)],{...timing,fill:'forwards'});
      return flight.finished.then(()=>{disk.style.transform=turn(end);flight.cancel();edge.remove();});
    }));
  }
  const result=s=>s.values.length?{text:$('answer').textContent}:null;
  return {fresh,valid,configure,bind,draw,render,animate,result};
});