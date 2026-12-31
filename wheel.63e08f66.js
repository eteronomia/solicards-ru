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
},ctx=>{const list=(function lists(random) {
  const limit=1000;
  const parse=text=>text.split(/[\r\n]+/).map(v=>v.trim()).filter(Boolean);
  function editor($,box) {
    const split=$('split'), preview=$('split-preview'), proposal=$('proposal');
    const parts=()=>parse(box.value.replace(/[,，،、]/gu,'\n'));
    split.onclick=()=>{
      const rows=parts();
      proposal.textContent=rows.join('\n');
      $('apply-split').disabled=false;
      $('split-count').textContent=rows.length>limit?$('entry-limit').dataset.first.replace('{n}',limit):rows.length+' / '+limit;
      preview.showModal();
    };
    $('apply-split').onclick=()=>{
      box.value=proposal.textContent;
      preview.close();
      box.dispatchEvent(new Event('input'));
    };
    return (sample,count,accepted=0,max=limit)=>{
      split.hidden=sample||!(/[,，،、]/u.test(box.value)&&parts().length>parse(box.value).length);
      const note=$('entry-limit');
      const blocked=count>max && !accepted;
      note.hidden=count<=max;
      note.textContent=note.hidden?'':blocked?'⚠ '+count+' / '+max:note.dataset.first.replace('{n}',accepted);
      $('share-list').hidden=sample||!count;
      $('share-list').disabled=blocked;
      return blocked;
    };
  }
  function shuffle(items) {
    const a=items.slice();
    for(let i=a.length-1;i>0;i--){
      const j=random(i+1);
      [a[i],a[j]]=[a[j],a[i]];
    }
    return a;
  }
  const indices=n=>Array.from({length:n},(_,i)=>i);
  const list=a=>Array.isArray(a)&&a.length<=limit&&a.every(v=>typeof v==='string'&&v.trim());
  return {parse,limit,editor,shuffle,indices,list};
})(ctx.random);return (function wheel({$,t,strike,prepareSound,int,still,parse,editor,limit,shuffle,indices,list,spin,colour,pegs}) {
  const dial=$('dial'), canvas=dial.querySelector('canvas'), lift=$('lift'), tongue=$('tongue');
  const box=$('entries'), preset=$('preset'), shelf=$('saved'), naming=$('naming');
  const controls=editor($,box), rangeLimit=300;
  const paints=['#963932','#e9ba62','#285b58','#f4e1b0','#36536a','#c66643'];
  const ink='#341f15', gold='#efbb65', ivory='#fff1cc', rad=Math.PI/180;
  const fresh=old=>({names:t.start,preset:'pNames',edition:Soli.edition,from:1,to:10,winner:-1,angle:0,history:[],saved:old?.saved||[]});
  const validSet=v=>v && list(v.names)&&['entries','pGames','pNumbers','pNames','pYesNo'].includes(v.preset)
    &&int(v.from,999999999,-999999999)&&int(v.to,999999999,-999999999);
  const valid=s=>validSet(s)&&(s.draft===undefined||typeof s.draft==='string')&&int(s.winner,s.names.length-1,-1)&&Number.isFinite(s.angle)&&Math.abs(s.angle)<=360
    &&Array.isArray(s.history)&&Array.isArray(s.saved)&&s.saved.every(v=>validSet(v)&&typeof v.label==='string'&&v.label.length<=80);
  const pack=({names,preset,from,to,edition})=>({names,preset,from,to,edition});
  const presets=()=>({pNames:t.start,pYesNo:[t.yes,t.no],pGames:t.games.map(g=>g[0])});
  function local(s) {
    const names=presets()[s.preset];
     
    if(names && s.edition!==Soli.edition){
      if(!s.edition && s.names.every(name=>names.includes(name)))s.edition=Soli.edition;
      else choose(s,names,s.preset);
    }
    return s;
  }
  const listLink=s=>({...fresh(),names:s.names,preset:s.preset==='pGames'?'pGames':'entries'});
  const result=s=>s.winner<0?null:{text:$('answer').textContent};
  const restore=(s,local)=>({...fresh(),...pack(s),saved:local.saved.slice()});
  let angle=0, motion, selected='', drag, painting='', current, closing=false;
   
  for(const side of ['left','right']){
    const trim=document.createElement('span');
    trim.className='trim';
    trim.style[side]='16px';
    for(const paint of paints){
      const strip=document.createElement('i');
      strip.style.background=paint;
      trim.append(strip);
    }
    $('ribbon').append(trim);
  }
  const turn=a=>'rotate('+a+'deg)';
   
   
  const phase=(angle,n,sign)=>pegs(n)*(sign*angle/360+.5/n);
  function bend(position,n,sign) {
    const gap=360/pegs(n), fraction=position-Math.floor(position);
    const contact=Math.min(.38,4/gap);
    const press=Math.max(0,1-(1-fraction)/contact);
    const spring=Math.max(0,1-fraction/contact);
    tongue.style.transform=turn(sign*Math.min(22,4*gap)*(spring**3*.36-press));
  }
  function click(pin,n,delay=0){
    strike(pin%2?840:760,delay,.034,.11/Math.sqrt(Math.max(1,pegs(n)/18)));
  }
  const [rim,nail]=['rim','nail'].map(name=>{
    const img=new Image();
    img.onload=()=>{ painting=''; if(current)redraw(current); };
    img.src='/img/wash/'+name+'.webp';
    return img;
  });
  function paint(names) {
    const n=names.length, size=Math.max(1000,Math.min(3000,Math.ceil(canvas.clientWidth*devicePixelRatio)));
    const stamp=JSON.stringify([names,size]);
    if(stamp===painting)return;
    painting=stamp;
    canvas.width=canvas.height=size;
    const c=canvas.getContext('2d');
    c.scale(size/400,size/400);c.translate(200,200);
    function disc(radius,fill,x=0,y=0){
      c.beginPath();c.arc(x,y,radius,0,Math.PI*2);c.fillStyle=fill;c.fill();
    }
    function line(path,stroke,width=1){
      c.lineWidth=width;c.strokeStyle=stroke;c.stroke(new Path2D(path));
    }
    if(rim.naturalWidth)c.drawImage(rim,-200,-200,400,400);
    disc(179,ink);
    const step=2*Math.PI/n;
    const family=getComputedStyle(document.documentElement).getPropertyValue('--font-display').trim()||'serif';
    const split=typeof Intl.Segmenter==='function'?new Intl.Segmenter():null;
    const font=n>=40?Math.min(14,800/n):Math.min(26,Math.max(15,390/n));
    c.font='700 '+font+'px '+family;
    c.textAlign='right';c.textBaseline='middle';
    for(let i=0;i<n;i++){
      const index=colour(i,n), pale=[1,3].includes(index), contrast=pale?ink:ivory;
      c.save();c.rotate(i*step-Math.PI/2);
      c.fillStyle=paints[index];c.strokeStyle='#4b271c';c.lineWidth=n>60?.45:1.4;
      c.beginPath();if(n>1)c.moveTo(0,0);c.arc(0,0,177,-step/2,step/2);c.closePath();c.fill();c.stroke();
      c.strokeStyle=pale?'#8f5829':'#ffdb98';c.lineWidth=1;
      if(n===1){
        for(const radius of [171,166,45]){c.beginPath();c.arc(0,0,radius,0,2*Math.PI);c.stroke();}
        c.rotate(Math.PI/2);c.fillStyle=contrast;c.textAlign='center';
        const label=Array.from(names[i]);
        c.fillText(label.length>16?label.slice(0,15).join('')+'…':names[i],0,-93,235);
        c.restore();continue;
      }
      if(n<50){
        c.beginPath();c.arc(0,0,171,-step/2+.011,step/2-.011);c.stroke();
        c.save();c.rotate(-step/2+.009);line('M30 0H171',c.strokeStyle,.85);c.restore();
      }
      if(n<=20){
        for(const side of [-1,1]){
          c.save();c.rotate(side*(step/2-.067));
          line('M151 0l6 -2 6 2-6 2Z',c.strokeStyle,1.3);disc(1.35,c.strokeStyle,146,0);c.restore();
        }
      }
       
      const end=n>40?172:163;
      let width=end-Math.max(39,font*n/6.1);
      let label=names[i];
      if(n<40 && c.measureText(label).width>width){
        const small=Math.min(font,Math.max(14,font*.73));
        c.font='700 '+small+'px '+family;
        width=end-Math.max(39,small*n/6.1);
      }
      if(c.measureText(label).width>width){
        let short='';
        for(const item of split?split.segment(label):label){
          const more=short+(item.segment??item);
          if(c.measureText(more+'…').width>width)break;
          short=more;
        }
        label=short+'…';
      }
      c.fillStyle=contrast;c.fillText(label,end,1,width);
      c.restore();
    }
     
    const pins=pegs(n);
    for(let i=0;i<pins;i++){
      const a=i*2*Math.PI/pins-step/2;
      const r=Math.min(6.7,480/pins);
      if(nail.naturalWidth)c.drawImage(nail,187*Math.sin(a)-r,-187*Math.cos(a)-r,2*r,2*r);
    }
    disc(34,ink);disc(32,gold);disc(30,'#77331e');disc(27,'#f1cb80');disc(25,'#253f3b');
    for(let i=0;i<8;i++){
      c.rotate(Math.PI/4);c.fillStyle=i%2?gold:ivory;
      c.fill(new Path2D('M0 -24L5 -7H-5Z'));line('M0 -20v10','#a0763f');
    }
    if(nail.naturalWidth)c.drawImage(nail,-10,-10,20,20);
  }
  function choose(s,names,k='entries'){
    Object.assign(s,{names,preset:k,edition:Soli.edition,winner:-1,angle:0});
    delete s.draft;
    selected='';
  }
  function bind(change) {
    box.oninput=()=>change(s=>{
      const names=parse(box.value);
      choose(s,names.slice(0,limit));
      if(names.length>limit)s.draft=box.value;
    });
    const range=s=>{
      const count=Math.abs(s.to-s.from)+1;
      return count>rangeLimit?[]:indices(count).map(i=>String(s.from+i*Math.sign(s.to-s.from)));
    };
    preset.onchange=()=>change(s=>{
      const k=preset.value;
      choose(s,k==='pNumbers'?range(s):presets()[k]||[],k);
      if(k==='entries')box.focus();
    });
    for(const id of ['from','to'])$(id).onchange=e=>change(s=>{
      if(!e.target.validity.valid)return;
      s[id]=+e.target.value;
      choose(s,range(s),'pNumbers');
    });
    $('shuffle').onclick=()=>change(s=>choose(s,shuffle(s.names),s.preset));
    $('take').onclick=()=>change(s=>{
      const step=360/s.names.length, centre=s.angle+s.winner*step;
      const seam=(s.winner-.5)*360/(s.names.length-1);
      closing=!still.matches && s.names.length>2 && {seam,step};
      choose(s,s.names.filter((_,i)=>i!==s.winner),s.preset==='pGames'?'pGames':'entries');
      if(s.names.length===1)s.winner=0;
      else s.angle=(centre-seam)%360;
    });
    $('save').onclick=()=>{
      if($('arena').ariaBusy==='true')return;
      naming.querySelector('input').value=selected;
      naming.showModal();
    };
    naming.querySelector('form').onsubmit=e=>{
      if(e.submitter?.value==='cancel')return;
      const label=naming.querySelector('input').value.trim();
      if(!label){e.preventDefault();return;}
      change(s=>{
        s.saved=s.saved.filter(v=>v.label!==label);
        s.saved.push({...pack(s),label});selected=label;
      });
    };
    shelf.onchange=()=>change(s=>{
      const item=s.saved[shelf.selectedIndex-1];
      if(item){delete s.draft;Object.assign(s,pack(local({...item})),{winner:item.names.length===1?0:-1,angle:0});selected=item.label;}
      else selected='';
    });
    $('remove').onclick=()=>change(s=>{s.saved=s.saved.filter(v=>v.label!==selected);selected='';});
     
    dial.onpointerdown=e=>{
      if(!e.isPrimary||e.button||canvas.style.visibility||$('go').disabled||$('arena').ariaBusy==='true')return;
      const b=canvas.getBoundingClientRect();
      const at=p=>Math.atan2(p.clientY-b.y-b.height/2,p.clientX-b.x-b.width/2);
      drag={at,a:at(e),time:e.timeStamp,speed:0,id:e.pointerId};
      prepareSound();
      dial.setPointerCapture(e.pointerId);
    };
    dial.onpointermove=e=>{
      if(drag?.id!==e.pointerId)return;
      const a=drag.at(e),delta=Math.atan2(Math.sin(a-drag.a),Math.cos(a-drag.a));
      drag.speed=drag.speed*.4+.6*delta*1000/Math.max(4,e.timeStamp-drag.time);
      drag.a=a;drag.time=e.timeStamp;
      if(delta&&!still.matches){
        const n=current.names.length,sign=Math.sign(delta),before=phase(angle,n,sign);
        angle+=delta/rad;canvas.style.transform=turn(angle);lift.hidden=$('ribbon').hidden=true;
        const after=phase(angle,n,sign);
        bend(after,n,sign);
        if(Math.floor(before)<Math.floor(after))click(Math.floor(after),n);
      }
    };
    dial.onpointerup=e=>{
      if(drag?.id!==e.pointerId)return;
      if(drag.at(e)!==drag.a) dial.onpointermove(e);
      const speed=e.timeStamp-drag.time<140?drag.speed:0;drag=null;start(speed);
    };
    dial.onpointercancel=e=>{if(drag?.id===e.pointerId){drag=null;render(current,start);}};
    dial.onclick=e=>{if(!e.detail)start();};
    new ResizeObserver(()=>{if(current&&$('arena').ariaBusy!=='true')redraw(current);}).observe(dial);
    document.fonts.ready.then(()=>{painting='';if(current)redraw(current);});
  }
  let start;
  function redraw(s){
    paint(s.names.length?s.names:['']);
    canvas.style.transform=turn(angle);
    lift.hidden=s.winner<0||s.names.length===1;
    if(!lift.hidden){
      const step=360/s.names.length, centre=s.winner*step;
      lift.width=lift.height=canvas.width;
      lift.getContext('2d').drawImage(canvas,0,0);
      const points=[];
      for(const r of [44,8.5])for(let i=-40;i<=40;i++){
        const a=(centre+step*i/80*(r>10?1:-1))*rad;
        points.push((50+r*Math.sin(a))+'% '+(50-r*Math.cos(a))+'%');
      }
      lift.style.clipPath='polygon('+points.join(',')+')';
      lift.style.transform=turn(angle);
    }
  }
  function render(s,run) {
    current=s;start=run;
    if(!s.saved.some(v=>v.label===selected&&v.names.length===s.names.length&&v.names.every((name,i)=>name===s.names[i])))selected='';
    shelf.replaceChildren(new Option(t.saved,''),...s.saved.map(v=>new Option(v.label,v.label)));
    shelf.value=selected;$('shelf').hidden=!s.saved.length;$('remove').hidden=!selected;
    preset.value=s.preset;
    $('range').hidden=s.preset!=='pNumbers';
    for(const id of ['from','to'])$(id).value=s[id];
    const sample=s.preset==='pNames';
    if(document.activeElement!==box)box.value=s.draft??s.names.join('\n');
    const count=s.draft?parse(s.draft).length:s.preset==='pNumbers'?Math.abs(s.from-s.to)+1:s.names.length;
    const over=controls(sample,count,s.draft?s.names.length:0,s.preset==='pNumbers'?rangeLimit:limit);
    angle=s.angle;tongue.style.transform='';
    redraw(s);
    if(closing){
       
      const {seam,step}=closing;
      closing=false;
      const halves=[-1,1].map(side=>{
        const half=canvas.cloneNode();
        half.getContext('2d').drawImage(canvas,0,0);
        const point=a=>(50+50*Math.sin(a*rad))+'% '+(50-50*Math.cos(a*rad))+'%';
        half.style.clipPath='polygon(50% 50%,'+indices(65).map(i=>point(seam+side*i*180/64)).join(',')+')';
        canvas.after(half);
        return half;
      });
      canvas.style.visibility='hidden';
      Promise.all(halves.map((half,i)=>half.animate([
        {transform:turn(angle+(i-.5)*step)}, {transform:turn(angle)}
      ],{duration:350,easing:'ease-out'}).finished)).then(()=>{
        for(const half of halves)half.remove();
        canvas.style.visibility='';
      });
    }
    const empty=s.names.length<2, won=s.winner>=0;
    dial.disabled=$('go').disabled=$('shuffle').disabled=empty||over;
    $('save').disabled=over||empty&&!won;
    $('go').hidden=empty&&won;
    $('go').textContent=won?t.again:t.spin;
    $('take').hidden=empty||!won;
    $('ribbon').hidden=over||!won&&!empty;
    $('answer').textContent=empty?t.empty:'';
    if(won){
      const name=s.names[s.winner], game=s.preset==='pGames'&&t.games.find(v=>v[0]===name);
      const el=document.createElement(game?'a':'bdi'), [a,b]=t.says.split('{x}');
      el.dir='auto';el.textContent=name;
      if(game){
        el.href=game[1];el.id='winner';
        const group=document.createElement('span');
        const quote=a.match(/[«「“‘"]$/u)?.[0]||'';
        group.className='game-choice';
        group.append(quote,el,b);
        $('answer').replaceChildren(a.slice(0,a.length-quote.length),group);
      }else $('answer').replaceChildren(a,el,b);
    }
  }
  function draw(s,push){
    motion=spin(s.names.length,angle,push);
    s.winner=motion.winner;s.angle=motion.end%360;
  }
  async function animate(prev,s){
    $('ribbon').hidden=lift.hidden=true;
    const {end,duration}=motion, n=s.names.length,step=360/pegs(n);
    const from=angle, travel=end-from, sign=Math.sign(travel);
    const anim=canvas.animate([{transform:turn(from),easing:'cubic-bezier(.333333,.666667,.666667,1)'},
      {transform:turn(end)}],duration);
     
     
    const first=phase(from,n,sign), count=Math.abs(travel)/step;
    let pin=Math.floor(first)+1, raf;
    function tick(){
      const ms=anim.currentTime||0;
      while(pin<=first+count){
        const at=duration*(1-Math.sqrt(Math.max(0,1-(pin-first)/count)));
        if(at-ms>55)break;
        if(at-ms>-12)click(pin,n,Math.max(0,at-ms)/1000);
        pin++;
      }
      const p=Math.min(1,ms/(duration));
      bend(first+count*(1-(1-p)**2),n,sign*(1-p**16));
      raf=requestAnimationFrame(tick);
    }
    tick();
    await anim.finished;cancelAnimationFrame(raf);tongue.style.transform='';
    lift.animate([{translate:'0 0'},{translate:'0 -1%'}],150);
    for(const trim of $('ribbon').querySelectorAll('.trim'))
      trim.animate([{scale:'1 0'},{scale:'1 1'}],{duration:290,easing:'ease-out'});
  }
  return {fresh,valid,bind,draw,render,animate,result,listLink,restore,local,shelf:true};
})({...ctx,...list,...(function wheelRules(random) {
  const colour=(i,n)=>i===n-1 && i%6===0 ? 2 : i%6;
  const pegs=n=>n*Math.ceil(12/n);
  function spin(n,start,push=0) {
    const winner=random(n), direction=Math.sign(push)||1, force=push?Math.min(1,Math.abs(push)/12):.53;
    const step=360/n;
     
    const spacing=360/pegs(n);
     
     
    let offset=(random(901)-450)/1000*step;
    const nearest=Math.round((offset+step/2)/spacing)*spacing-step/2;
    const clearance=Math.min(3.2,spacing*.15);
    if(Math.abs(offset-nearest)<clearance)
      offset=nearest+(offset>nearest||nearest===-step/2?1:-1)*clearance;
    const stop=-winner*step+offset;
    const travel=(((stop-start)*direction%360)+360)%360;
    const end=start+direction*(360*(3+Math.round(force*5))+travel);
    return {winner,end,duration:4000+Math.round(2000*force)};
  }
  return {spin,colour,pegs};
})(ctx.random,list)});});