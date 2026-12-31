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
},function rps({$,t,random,int,strike,still,prepareSound}) {
  const signs=[t.rock,t.paper,t.scissors], wins=[t.r1,t.r2,t.r3];
  const sides=[$('side0'),$('side1')], arms=sides.map(el=>el.firstChild);
  const buttons=[...$('signs').children].sort((a,b)=>a.dataset.sign-b.dataset.sign);
  const fresh=()=>({target:1,history:[]});
  const valid=s=>[1,2,3,5].includes(s.target) && Array.isArray(s.history) && s.history.length<=1024 &&
    s.history.every(p=>Array.isArray(p)&&p.length===2&&p.every(n=>int(n,2)));
  const winner=([a,b])=>a===b?-1:(a-b+3)%3===1?0:1;
  function score(s) {
    const points=[0,0];
    for(const pair of s.history) {
      if(points.includes(s.target)) points.fill(0);
      const n=winner(pair);
      if(n!==-1)points[n]++;
    }
    return points;
  }
   
  let computer=random(3), room, inflight=false;
  function draw(s,m) {
    s.history.push([m,computer]);
    if(s.history.length>1024)s.history=s.history.slice(-1);
    computer=random(3);
  }
  function bind(change,run) {
    $('rematch').onclick=()=>{
      change(s=>{s.history=[];});
      buttons[0].focus({preventScroll:true});
    };
    $('mode').onchange=e=>change(s=>{s.target=+e.target.value;s.history=[];});
    buttons.forEach((b,i)=>b.onclick=()=>{
      if(inflight || $('arena').ariaBusy==='true')return;
      if(Friends.active) {
        prepareSound();
        b.classList.add('picked');
      }
      if(!Friends.play(i)) { Soli.round?.(); run(i); }
    });
  }
  const drawing=(i,n)=>(i?'#blue':'#pose')+n;
  function pose(i,n) {
    const svg=arms[i].firstChild;
    svg.setAttribute('viewBox',buttons[n].firstChild.getAttribute('viewBox'));
    svg.querySelector('use').setAttribute('href',drawing(i,n));
    arms[i].dataset.pose=n;
  }
  function render(s) {
    const p=s.history.at(-1), points=score(s), w=p?winner(p):-1;
    $('mode').value=s.target;
    const finished=room?s.finished:s.target>1 && points.includes(s.target);
    if (!room && p) Soli.told?.(w===0);
    $('signs').hidden=finished;
    $('rematch').hidden=!!room || !finished;
    if(!s.waiting)for(const button of buttons)button.classList.remove('picked');
    for(let i=0;i<2;i++) {
      pose(i,p?.[i]??0);
      const label=$('player'+i);
      label.querySelector('b').textContent=points[i];
      label.classList.toggle('won',i===w);
      label.classList.toggle('match',points[i]===s.target);
      label.title=p?signs[p[i]]:'';
    }
    $('answer').textContent=!p?'':w===-1?t.tie:w===0?t.youWin:t.youLose;
    $('verdict').textContent=w===-1?'':wins[p[w]];
    $('past').replaceChildren(...s.history.slice().reverse().map(pair=>{
      const row=document.createElement('div');row.dir='ltr';
      for(const [i,n] of pair.entries()){
        const mini=buttons[n].firstChild.cloneNode(true);
        mini.querySelector('use').setAttribute('href',drawing(i,n));
        mini.removeAttribute('aria-hidden');mini.setAttribute('role','img');
        mini.setAttribute('aria-label',signs[n]);mini.classList.toggle('won',winner(pair)===i);
        row.append(mini);
      }
      return row;
    }));
    $('results').hidden=!p;
  }
  function count(tie) {
    const lang=Soli.edition;
    const beats={ja:tie?['あい','こで','しょ！']:['じゃん','けん','ぽん！'],ko:['가위','바위','보!'],pt:['Jo','quem','pô!']};
    const parts=beats[lang]||t.count.match(/[^\s,،、-]+[,،、-]?\s*/gu)||[];
    return parts.length===3?parts:[parts[0],parts[1],parts.slice(2).join('')];
  }
  async function animate(prev,s) {
    const pair=s.history.at(-1), w=winner(pair), last=prev.history.at(-1);
    const beats=count(last&&winner(last)===-1);
    $('answer').textContent=$('verdict').textContent='';
    for(const i of [0,1]) {
      pose(i,0);
      $('player'+i).classList.remove('match','won');
    }
    const play=(el,frames,duration)=>el.animate(frames,{duration,easing:'ease-in-out'}).finished;
    for(let j=0;j<3;j++){
      $('answer').textContent=beats.slice(0,j+1).join('').trim();
      strike(185+j*20,.23,.095);
      await Promise.all(arms.map(el=>play(el,[
        {transform:'none'},{offset:.37,transform:'rotate(-14deg) translateX(-6%)'},
        {offset:.78,transform:'rotate(3deg) translateX(2%)'},{transform:'none'}],340)));
    }
    pair.forEach((n,i)=>pose(i,n));
    if(w<0)return;
    const hand=arms[w], other=arms[1-w], sign=pair[w];
    sides[w].style.zIndex=1;
    const reach=['translateX(21%) rotate(6deg)','translate(39%,-8%) rotate(14deg)','translateX(25%)'][sign];
    const recoil=['translateX(-15%) rotate(12deg)','translateX(-4%) rotate(-5deg)','translateX(-8%) rotate(12deg)'][sign];
    strike([132,265,580][sign],.19,.12);
    const blade=hand.querySelector('use');
    if(sign===2)setTimeout(()=>blade.setAttribute('href',drawing(w,3)),175);
    try {
      await Promise.all([play(hand,[{transform:'none'},{offset:.36,transform:reach},
        {offset:.61,transform:sign===1?'translate(40%,6%) rotate(22deg)':reach},{transform:'none'}],500),
        play(other,[{transform:'none'},{offset:.34,transform:'none'},{offset:.59,transform:recoil},{transform:'none'}],500)]);
    } finally {sides[w].style.zIndex='';pose(w,sign);}
  }
  async function update(r,seat,message) {
    $('mode').disabled=true;
    for(const button of buttons)button.disabled=$('signs').inert;
    $('duel-link').hidden=$('ch-share').hidden=true;
    $('presence').hidden=false;
    $('presence').textContent=message;
    $('player1').querySelector('span').textContent=t.players[1-seat];
    $('new').onclick=()=>{location.replace(location.pathname);};
    const before=room;
    room={target:r.options.target,finished:r.end!=null,waiting:r.ready[seat],history:r.moves.map(p=>[p[seat],p[1-seat]])};
    if(inflight)return;
    if(before && room.history.length>before.history.length && !still.matches) {
      inflight=true;
      $('friend-actions').hidden=true;
      try {await animate(before,room);} finally {inflight=false;$('friend-actions').hidden=false;}
    }
    render(room);
  }
  function mount(start) {
    Friends.mount(null,{},update);
    Friends.solo(start);
  }
  return {fresh,valid,draw,bind,render,animate,mount};
});