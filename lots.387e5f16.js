(function shared(random, game) {
  const $=id=>document.getElementById(id), t=JSON.parse($('cfg').textContent);
  const root=document.querySelector('.chance'), store=Soli.store, key='solicards-'+t.id+(t.id==='letterpick'?'-'+Soli.edition:'');
  const still=matchMedia('(prefers-reduced-motion: reduce)');
  const read=k=>{try {return JSON.parse(store.getItem(k));} catch {}};
  const write=(k,v)=>{try {store.setItem(k,JSON.stringify(v));} catch {}};
  const look=()=>{const v=read('solicards-look');return v && typeof v==='object' && !Array.isArray(v)?v:{};};
  const sound=$('ch-sound'), full=$('ch-full'), share=$('ch-share'), go=$('go');
  sound.ariaPressed=String(look().sound===true);
  let audio,busy=false;
  function prepareSound(){
    if(sound.ariaPressed==='true') try {audio ||= new AudioContext();audio.resume();} catch {}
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
  const saved=read(key);
  const local=valid(saved)?saved:api.fresh();
  let s=valid(linked)?(api.restore?.(linked,local)??linked):local;
  function show(save=true) {
    if($('quantity'))$('quantity').value=s.n;
    api.render(s,run);
    if($('results'))$('results').hidden=!s.history.length;
    fit();
    if(save) write(key,s);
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
    if(s.history.length || s.names?.some(Boolean) || s.text || s.ids?.length) Soli.confirmNew({sure:t.reset,neu:t.reset,keep:t.keep},reset);
    else reset();
  };
  share.onclick=()=>{
    if(busy)return;
    const url=document.querySelector('link[rel=canonical]').href+'#play='+encodeURIComponent(JSON.stringify(api.link?.(s)??s));
    send({url},share);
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
    Soli.played();
    const next=JSON.parse(JSON.stringify(s));
    api.draw(next,choice);
    write(key,next);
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
    if(api.link && e.target.closest('button:not(#go)'))return;
    if(api.keep && e.key==='Enter' && e.target.closest('.piece'))return;
    const digit=Soli.digits(e.key);
    if(/^\d$/.test(digit) && api.keep) {
      if(!e.repeat)change(state=>api.keep(state,(Number(digit)+9)%10));
    } else if((e.key===' '||e.key==='Enter') && !e.target.closest('a,summary,button:focus:not(#go,.piece)')) {
      e.preventDefault();
      if(!e.repeat)run();
    }
  });
   
  const first=()=>show(!!valid(linked));
  if(api.mount)api.mount(first); else first();
})(function randomBelow(n) {
  const size=2**32;
  if (!Number.isInteger(n) || n<1 || n>size) throw RangeError('range');
  const limit=size-size%n, word=new Uint32Array(1);
  do crypto.getRandomValues(word); while(word[0]>=limit);
  return word[0]%n;
},ctx=>{const list=(function lists(random) {
  function parse(text) {
    return text.split(/[\r\n,;，、،\t]+/u).map(v=>v.trim().replace(/^(?:\(?\d+[.):-]\s*|[•*-]\s+)/u,'').trim())
      .filter(Boolean).slice(0,200);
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
  const list=a=>Array.isArray(a)&&a.length<=200&&a.every(v=>typeof v==='string'&&v.trim()&&v.length<=2000);
  return {parse,shuffle,indices,list};
})(ctx.random);return (function lots({$,t,strike,int,parse,shuffle,indices,list,draw:pick,teams,numbers,ladder,follow,send,print}) {
  const box=$('entries'),prizes=$('prizes'),board=$('ladder'),vessel=$('vessel'),slip=$('slip');
  const tabs=[...$('modes').children],ns='http://www.w3.org/2000/svg';
  const reset=names=>({names,history:[],order:[],teams:[],prizes:indices(names.length).map(i=>String(i+1)),
    ...ladder(names.length),opened:[]});
  const initial=names=>({...reset(names),mode:t.tabs[0],count:2,per:false,from:1,to:10,amount:1,once:true,values:[]});
  const fresh=()=>initial(t.start);
  function valid(s){
    if(!list(s.names)||!list(s.prizes)||!t.tabs.includes(s.mode))return false;
    const n=s.names.length;
    const subset=a=>Array.isArray(a)&&a.length<=n&&new Set(a).size===a.length&&a.every(i=>int(i,n-1));
    const permutation=a=>subset(a)&&a.length===n;
    return subset(s.history)&&subset(s.opened)&&(!s.opened.length||n===s.prizes.length)&&permutation(s.covers)
      &&Array.isArray(s.bars)&&s.bars.length<=2000&&s.bars.every((v,i)=>Array.isArray(v)&&int(v[0],n-2)
        &&int(v[1],99,1)&&(!i||s.bars[i-1][1]<=v[1]))
      &&subset(s.order)&&(!s.order.length||s.order.length===n)
      &&Array.isArray(s.teams)&&s.teams.length<=n&&s.teams.every(a=>subset(a)&&a.length)&&(!s.teams.length||permutation(s.teams.flat()))
      &&int(s.count,200,1)&&typeof s.per==='boolean'&&int(s.from,999999999,-999999999)&&int(s.to,999999999,s.from)
      &&int(s.amount,200,1)&&typeof s.once==='boolean'&&Array.isArray(s.values)&&(!s.values.length||s.values.length===s.amount)
      &&(!s.once||s.amount<=s.to-s.from+1&&new Set(s.values).size===s.values.length)&&s.values.every(i=>int(i,s.to,s.from));
  }
   
  const bag=({mode,from,to,amount,once,values})=>({mode,from,to,amount,once,values});
  function link(s) {
    if(s.mode==='numbers')return {...initial([]),...bag(s)};
    const data={...initial(s.names),mode:s.mode};
    if(s.mode==='draw')data.history=s.history;
    if(s.mode==='order')data.order=s.order;
    if(s.mode==='teams')Object.assign(data,{teams:s.teams,count:s.count,per:s.per});
    if(s.mode==='ladder')Object.assign(data,{prizes:s.prizes,bars:s.bars,covers:s.covers,opened:s.opened});
    return data;
  }
  const restore=(s,local)=>s.mode==='numbers'?{...local,...bag(s)}:s;
  let current,start;
  const teamLabel=i=>t.team.replace('{n}',i+1);
  const el=(tag,text,cls='')=>{
    const node=document.createElement(tag);node.textContent=text;node.className=cls;node.dir='auto';return node;
  };
  const path=(tag,attrs)=>{
    const node=document.createElementNS(ns,tag);
    for(const k in attrs)node.setAttribute(k,attrs[k]);
    return node;
  };
  function bind(change) {
    for(const tab of tabs)tab.onclick=()=>change(s=>s.mode=tab.dataset.mode);
    $('modes').onkeydown=e=>{
      if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
      const i=tabs.indexOf(e.target),step=(e.key==='ArrowRight'?1:-1)*(document.dir==='rtl'?-1:1);
      const tab=tabs[(i+step+tabs.length)%tabs.length];tab.focus();tab.click();
    };
    box.oninput=()=>change(s=>{
      const before=s.prizes, names=parse(box.value);
      Object.assign(s,reset(names));
      if(before.some((v,i)=>v!==String(i+1)))s.prizes=before;
    });
    prizes.oninput=()=>change(s=>{
      if(s.opened.length)s.covers=shuffle(indices(s.names.length));
      s.prizes=parse(prizes.value);s.opened=[];
    });
    for(const [input,key] of [[box,'names'],[prizes,'prizes']])input.onblur=()=>input.value=current[key].join('\n');
    $('hat').onclick=()=>{
      if(!current.names.length){box.focus();return;}
      box.blur();$('go').focus({preventScroll:true});
      $('arena').scrollIntoView({block:'center'});
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
        vessel.animate([{rotate:'0deg'},{rotate:'-6deg'},{rotate:'4deg'},{rotate:'0deg'}],360);
    };
    $('method').onchange=e=>change(s=>{s.per=!!e.target.selectedIndex;s.teams=[];});
    for(const id of ['count','from','to','amount','once'])$(id).onchange=e=>change(s=>{
      if(!e.target.validity.valid)return;
      s[id]=id==='once'?e.target.checked:+e.target.value;
      if(id==='count')s.teams=[];
      else{
        if(s.to<s.from){if(id==='to')s.from=s.to;else s.to=s.from;}
        if(s.once)s.amount=Math.min(s.to-s.from+1,s.amount);
        s.values=[];
      }
    });
    if ($('print')) $('print').onclick=print;
    $('send').onclick=()=>send({text:$('printout').textContent},$('send'));
     
    board.onpointerdown=e=>{
      const svg=e.target.closest('svg');
      if(!svg||current.opened.length)return;
      const b=svg.getBoundingClientRect(), n=current.names.length;
      const column=p=>n*(p.clientX-b.x)/b.width;
      const first=column(e);
      svg.setPointerCapture(e.pointerId);
      svg.onpointerup=p=>{
        if(p.pointerId!==e.pointerId)return;
        const x=Math.floor((column(p)+first)/2+.5)-1, y=Math.round(100*(p.clientY-b.y)/b.height);
        if(!int(x,n-2)||!int(y,98,2))return;
        change(s=>{
          const same=s.bars.findIndex(([a,b])=>x===a&&Math.abs(y-b)<4);
          if(same>=0)s.bars.splice(same,1);
          else if(s.bars.length<2000&&!s.bars.some(([a,b])=>Math.abs(x-a)<2&&Math.abs(y-b)<4)){
            s.bars.push([x,y]);s.bars.sort((a,b)=>a[1]-b[1]);
          }
        });
      };
    };
  }
  function draw(s,choice){
    const n=s.names.length;
    switch(s.mode){
      case 'draw':s.history.push(pick(n,s.history));break;
      case 'order':s.order=shuffle(indices(n));break;
      case 'teams':s.teams=teams(n,s.per?Math.ceil(n/s.count):Math.min(n,s.count));break;
      case 'numbers':s.values=numbers(s.from,s.to,s.amount,s.once);break;
      case 'ladder':
        if(s.opened.length===n){Object.assign(s,ladder(n));s.opened=[];}
        else s.opened.push(choice??indices(n).find(i=>!s.opened.includes(i)));
    }
  }
  function trace(s,i){
    const {points}=follow(s,i);
    return path('polyline',{points:points.map(([x,y])=>(x+.5)*100+','+y*3).join(' '),
      fill:'none',stroke:'#ad3324','stroke-width':4,'stroke-linecap':'round','stroke-linejoin':'round','vector-effect':'non-scaling-stroke'});
  }
  function reveal(column,width){
    const x=(column+.5)*width, edge=Math.min(width,board.clientWidth/2);
    if(x<board.scrollLeft+edge)board.scrollLeft=x-edge;
    else if(x>board.scrollLeft+board.clientWidth-edge)board.scrollLeft=x+edge-board.clientWidth;
  }
  function diagram(s) {
    const n=s.names.length, ready=n>1&&n===s.prizes.length;
    const paper=el('div','','ladder-paper');paper.dir='ltr';
    paper.style.minWidth=n*55+'px';
    const row=el('div','','rungs'),foot=el('div','','rungs');
    row.dir=foot.dir='ltr';
    const svg=path('svg',{viewBox:'0 0 '+n*100+' 300',preserveAspectRatio:'none','aria-hidden':true});
    const lines=indices(n).map(i=>'M'+(i*100+50)+' 0v300').concat(s.bars.map(([x,y])=>'M'+(x*100+50)+' '+y*3+'h100'));
    svg.append(path('path',{d:lines.join(''),stroke:'#493c31','stroke-width':2,'vector-effect':'non-scaling-stroke'}));
    for(const [i,name] of s.names.entries()){
      const button=el('button',name);
      button.disabled=!ready||s.opened.includes(i);
      button.onclick=()=>start(i);
      row.append(button);foot.append(el('span','?'));
    }
    for(const i of s.opened){
      const {column,result}=follow(s,i);
      const cell=foot.children[column];
      cell.textContent=s.prizes[result];cell.className=row.children[i].className='open';
      if(i===s.opened.at(-1)){
        svg.append(trace(s,i));cell.className=row.children[i].className='open traced';
      }
    }
    paper.append(row,svg,foot);board.replaceChildren(paper);
    if(s.opened.length&&board.scrollWidth>board.clientWidth)
      reveal(follow(s,s.opened.at(-1)).column,svg.getBoundingClientRect().width/n);
  }
  function results(s) {
    const name=i=>s.names[i],mode=s.mode;
    const rows=$('dealt'),title=$('record').querySelector('h2');
    const words=[];
    rows.replaceChildren();
    rows.className=mode;
    title.textContent=mode==='draw'?t.drawn:t[mode];
    if(mode==='teams'){
      s.teams.forEach((group,i)=>{
        const pile=el('div','','pile-team');
        pile.append(el('strong',teamLabel(i)));
        words.push(teamLabel(i));
        for(const v of group){
          pile.append(el('span',name(v),'ticket'));
          words.push(name(v));
        }
        words.push('');rows.append(pile);
      });
    } else {
      const values=mode==='draw'?s.history.map(name):mode==='order'?s.order.map(name):
        mode==='numbers'?s.values:s.opened.map(i=>name(i)+' → '+s.prizes[follow(s,i).result]);
      for(const [i,value] of values.entries()){
        const cell=el('span',value,mode==='numbers'?'counter':'ticket');
        if(mode==='order')cell.prepend(el('b',(i+1)+'. '));
        words.push(cell.textContent);rows.append(cell);
      }
    }
    $('record').hidden=!rows.childElementCount;
    $('printout').textContent=title.textContent+'\n\n'+words.join('\n');
  }
  function showRecord(){
    const record=$('record'), bounds=record.getBoundingClientRect();
    if(bounds.bottom>innerHeight)record.scrollIntoView({block:bounds.height>innerHeight?'start':'end'});
  }
  function render(s,run) {
    current=s;start=run;
    const mode=s.mode,n=s.names.length, line=mode==='ladder', nums=mode==='numbers', hat=mode==='draw';
    const remain=n-s.history.length;
    for(const tab of tabs){
      tab.setAttribute('aria-selected',tab.dataset.mode===mode);
      tab.tabIndex=tab.dataset.mode===mode?0:-1;
    }
    if(document.activeElement!==box)box.value=s.names.join('\n');
    if(document.activeElement!==prizes)prizes.value=s.prizes.join('\n');
    $('prize-pad').hidden=!line;$('hat').hidden=!hat;
    box.closest('.notebook').hidden=nums;
    $('team-options').hidden=mode!=='teams';$('number-options').hidden=!nums;
    $('method').selectedIndex=Number(s.per);$('count').ariaLabel=s.per?t.perTeam:t.teamsN;
    for(const k of ['from','to','amount','count'])$(k).value=s[k];
    $('once').checked=s.once;
    const disabled=!nums&&(n<(hat?1:2)||line&&s.prizes.length!==n||hat&&!remain);
    $('go').disabled=vessel.disabled=disabled;
    $('go').textContent=line?(n&&s.opened.length===n?t.again:t.follow):nums?(s.amount===1?t.draw:t.numbers+' × '+s.amount):t[mode];
    vessel.hidden=line;
    vessel.firstChild.style.display=nums?'none':'';
    vessel.lastChild.style.display=nums?'block':'none';
    vessel.onclick=()=>start();vessel.ariaLabel=$('go').textContent;
    for(const [i,node] of [...$('tickets').children].entries())node.style.display=i<(hat?remain:n)?'':'none';
    board.hidden=!line;
    if(line&&n)diagram(s);else board.replaceChildren();
    $('left').textContent=hat?t.left.replace('{n}',remain):disabled?line&&n>=2?t.result+' '+s.prizes.length+' / '+n:t.empty:'';
    slip.hidden=!hat||!s.history.length;slip.dir='auto';
    slip.textContent=slip.hidden?'':s.names[s.history.at(-1)];
    results(s);
    if($('arena').ariaBusy==='false' && ['teams','order','numbers'].includes(mode) && !$('record').hidden)showRecord();
  }
  async function animate(prev,s){
    if(s.mode==='ladder'){
      const i=s.opened.at(-1);
      if(i===undefined)return;
      const svg=board.querySelector('svg');
      svg.querySelector('polyline')?.remove();
      for(const old of board.querySelectorAll('.traced'))old.classList.remove('traced');
      board.querySelector('.rungs').children[i].classList.add('open','traced');
      const p=trace(s,i);
      svg.append(p);
       
       
      const bounds=svg.getBoundingClientRect();
      const width=bounds.width/s.names.length,points=follow(s,i).points;
      const length=bounds.height+(points.length-2)/2*width;
      p.style.strokeDasharray=length;
      strike(550,0,.045);
      const line=p.animate([{strokeDashoffset:length},{strokeDashoffset:0}],{duration:1250,easing:'ease-in-out'});
      if(board.scrollWidth>board.clientWidth){
         
        let next=1;
        reveal(i,width);
        const track=()=>{
          const distance=line.effect.getComputedTiming().progress*length;
          while(next<points.length-1 && distance>=points[next][1]*bounds.height/100+(next-1)/2*width){
            reveal(points[next+1][0],width);next+=2;
          }
          if(next<points.length-1 && line.playState!=='finished')requestAnimationFrame(track);
        };
        requestAnimationFrame(track);
      }
      await line.finished;
      strike(810,0,.08);return;
    }
    const hat=s.mode==='draw';
    slip.hidden=true;
    strike(314,0,.08);
    await vessel.animate([{rotate:'0deg'},{rotate:'-6deg'},{rotate:'4deg'},{rotate:'-1deg'},{rotate:'0deg'}],330).finished;
    if(hat){
      slip.textContent=s.names[s.history.at(-1)];slip.hidden=false;
      strike(475,.22,.07);
       
      for(const side of ['left','right']){
        const flap=el('i','','flap');
        flap.style[side]='0';
        flap.style.transformOrigin=side+' center';
        slip.append(flap);
        flap.animate([{transform:'rotateY(0)'},{transform:'rotateY('+(side==='left'?-128:128)+'deg)'}],
          {duration:255,delay:220,fill:'both',easing:'ease-out'});
      }
      await slip.animate([{transform:'translateY(145%) rotate(-12deg) scale(.38,.47)',opacity:0},
        {offset:.33,transform:'translateY(-28%) rotate(5deg) scale(.62,.54)',opacity:1},
        {offset:.75,transform:'perspective(220px) rotateX(-15deg) scale(1.03)'},{transform:'none'}],
        {duration:590,easing:'ease-out'}).finished;
    }else{
      results(s);
      showRecord();
      const rows=$('dealt'),pieces=[...rows.querySelectorAll('.ticket,.counter')];
      if(s.mode==='teams'){
        const piles=[...rows.children];
        pieces.splice(0,pieces.length,...indices(s.names.length).map(i=>piles[i%piles.length].children[1+Math.floor(i/piles.length)]));
      }
      const from=vessel.getBoundingClientRect(),gap=Math.min(145,2700/pieces.length);
      await Promise.all(pieces.map((piece,i)=>{
        const r=piece.getBoundingClientRect(),delay=i*gap;
        if(gap>30)strike(360+i%4*30,delay/1000+.24,.048,.045);
        return piece.animate([{opacity:0,transform:'translate('+(from.x+from.width/2-r.x-r.width/2)+'px,'+(from.y+from.height*.32-r.y-r.height/2)+'px) rotate(-17deg) scale(.45)'},
          {opacity:1,offset:.55},{opacity:1,transform:'none'}],{duration:310,delay,fill:'backwards',easing:'ease-out'}).finished;
      }));
    }
  }
  return {fresh,valid,bind,draw,render,animate,link,restore};
})({...ctx,...list,...(function lotRules(random,{indices,shuffle}) {
  const draw=(n,out)=>indices(n).filter(i=>!out.includes(i))[random(n-out.length)];
  function teams(n,count) {
    const groups=indices(count).map(()=>[]);
    shuffle(indices(n)).forEach((v,i)=>groups[i%count].push(v));
    return groups;
  }
   
  function numbers(from,to,count,once) {
    const bag=new Map(),size=to-from+1;
    return indices(count).map(i=>{
      const left=once?size-i:size, at=random(left), v=bag.get(at)??at;
      if(once)bag.set(at,bag.get(left-1)??left-1);
      return from+v;
    });
  }
   
   
  function ladder(n) {
    const covers=shuffle(indices(n)), bars=[];
    for(let i=0;i<8;i++){
      for(let j=random(2);j<n-1;j+=2)if(random(4))bars.push([j,8+i*12]);
    }
    return {bars,covers};
  }
  function follow({bars,covers},i){
    const points=[[i,0]];
    for(const [x,y] of bars)if(i===x||i===x+1){
      points.push([i,y]);i=i===x?x+1:x;points.push([i,y]);
    }
    points.push([i,100]);
    return {column:i,result:covers[i],points};
  }
  return {draw,teams,numbers,ladder,follow};
})(ctx.random,list)});});