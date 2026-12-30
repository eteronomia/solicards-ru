 
 
const Impostor=(()=>{
  const maxOdd=n=>Math.max(1,Math.floor((n-1)/3));
  function create(lang,options={}) {
    const {pair=false,hint=false,points=true,clock=0,odd=1}=options;
    if (![pair,hint,points].every(v=>typeof v==='boolean') ||
        ![0,1,2,3,5,10].includes(clock) || !Number.isInteger(odd) || odd<1 || odd>maxOdd(20)) throw Error();
    return {game:'impostor',lang,host:0,leader:0,phase:'lobby',turn:0,
      options:{pair,hint,points,clock,odd},players:[],bags:{},scores:{}};
  }
  function draw(bags,pair,pick) {
     
    const size=pair?120:300;
    if(!bags[size]?.length) bags[size]=Array.from({length:size},(_,i)=>i);
    const bag=bags[size], i=pick(bag.length), item=bag[i];
    bag[i]=bag[bag.length-1];
    bag.pop();
    const row=Math.floor(item/(pair?12:30));
    const col=1+(pair?2*(item%12):item%30);
    return pair && pick(2)?[row,col+1,col]:[row,col,pair?col+1:0];
  }
  function deal(r,players,pick) {
    const shuffled=players.slice(), n=players.length;
    const count=Math.min(maxOdd(n),r.options.odd);
    for(let i=0;i<count;i++) {
      const j=i+pick(n-i);
      [shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]];
    }
    Object.assign(r,{players,odd:shuffled.slice(0,count),first:players[pick(n)],
      word:draw(r.bags,r.options.pair,pick),phase:'peek',choices:{},until:0,
      accused:null,won:null,turn:r.turn+1});
  }
  function tally({players,choices}) {
    return players.map(p=>Object.values(choices).filter(q=>q===p).length);
  }
  function finish(r,won) {
    r.won=won;
    r.phase='end';
    if(r.options.points) for(const p of r.players)
      r.scores[p]=(r.scores[p]||0)+Number(r.odd.includes(p)===won);
  }
  function answer(text,lang) {
    const clean=text.normalize('NFKC').toLocaleLowerCase(lang).replace(/[\s'’‐-]/gu,'');
    if(lang==='ar') return clean.replace(/[\u0640\u064B-\u065F]/gu,'').replace(/[أإآ]/gu,'ا');
    if(lang==='ja') return clean.replace(/[ァ-ヶ]/gu,c=>String.fromCharCode(c.charCodeAt(0)-96));
    return clean.replace(/ё/gu,'е');
  }
  function change(r,seat,a,now,here,pick,themes) {
    if(a.turn!==r.turn || !here[seat]) return false;
    const {phase,players,options,choices}=r, host=seat===r.leader;
    if(a.kind==='reset' && (host || !here[r.leader])) {
      r.leader=seat;
      r.phase='lobby';
      r.players=[];
      r.turn++;
      return true;
    }
    if(host && (phase==='lobby' && a.kind==='start' || phase==='end' && a.kind==='next')) {
      const group=here.flatMap((on,i)=>on?[i]:[]);
      if(group.length<3 || group.length>20) return false;
      deal(r,group,pick);
      return true;
    }
    if(!players.includes(seat)) return false;
    if(phase==='talk' && host && a.kind==='vote') {
      r.phase='vote';
      r.choices={};
    } else if(phase==='guess' && seat===r.accused && a.kind==='guess') {
      if(typeof a.target!=='string' || a.target.length>80 || !a.target.trim()) return false;
      const [row,col]=r.word;
      finish(r,answer(a.target,r.lang)===answer(themes[row][col],r.lang));
    } else {
      if(choices[seat]!=null) return false;
      if(phase==='peek' && a.kind==='ready') choices[seat]=true;
      else if(phase==='vote' && a.kind==='pick' && players.includes(a.target) && seat!==a.target)
        choices[seat]=a.target;
      else return false;
      if(!players.every(p=>choices[p]!=null)) return true;
      if(phase==='peek') {
        r.phase='talk';
        r.until=options.clock?now+60000*options.clock:0;
      } else {
        const counts=tally(r);
        const top=players.filter((_,i)=>counts[i]===Math.max(...counts));
        r.accused=top.length===1?top[0]:null;
        if(!r.odd.includes(r.accused)) finish(r,true);
        else if(options.pair) finish(r,false);
        else r.phase='guess';
      }
    }
    r.turn++;
    return true;
  }
  function view(r,seat,themes) {
    const {game,lang,leader,phase,players,turn,options}=r;
    const v={game,lang,leader,phase,players,turn,options};
    if(phase==='lobby' || !players.includes(seat)) return v;
    const [row,common,other]=r.word, list=themes[row];
    if(phase==='peek' || phase==='vote') {
      v.done=Object.keys(r.choices).length;
      v.ready=r.choices[seat]!=null;
      if(phase==='peek' && !v.ready) {
        const index=r.odd.includes(seat)?other:common;
        v.secret=index?list[index]:null;
        v.hint=!index && options.hint?list[0]:null;
      }
    } else if(phase==='talk') {
      v.first=r.first;
      v.until=r.until;
    } else {
      v.accused=r.accused;
      if(phase!=='guess') {
        v.common=list[common];
        v.other=other?list[other]:null;
        v.odd=r.odd;
        v.totals=Object.fromEntries(tally(r).map((count,i)=>[players[i],count]));
        v.won=r.won;
        if(options.points) v.scores=Object.fromEntries(players.map(p=>[p,r.scores[p]]));
      }
    }
    return v;
  }
  return {create,change,view,maxOdd,draw};
})();
if(typeof module!=='undefined') module.exports=Impostor;
(()=>{
  const $=id=>document.getElementById(id), board=$('board'), options=$('ip-options');
  const {lang,t,pair,words}=JSON.parse($('cfg').textContent);
  const key='solicards-impostor-'+Soli.edition;
  const rooms=!/^ru\.solicards\.com$|\.github\.io$/.test(location.hostname);
  if(!rooms) board.querySelector('[data-do="room"]').remove();
  const home=board.innerHTML;
  const escape=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const button=(action,label=t[action],main=false,props='')=>
    `<button data-do="${action}" ${main?'class="ip-main"':''} ${props}>${label}</button>`;
  const line=s=>'<p>'+s+'</p>', title=s=>'<h2>'+s+'</h2>';
  const stack=s=>'<div class="ip-stack">'+s+'</div>';
  const read=k=>{try{return JSON.parse(Soli.store.getItem(k))}catch{return null}};
  const pick=n=>{
    const a=new Uint32Array(1);
    do crypto.getRandomValues(a); while(a[0]>=4294967296-4294967296%n);
    return a[0]%n;
  };
  let n=8, prefs={pair,clock:0,points:true,odd:1,hint:false};
  let local, themes, r, seat=0, here=[], socket, retry, watch, version=0, offset=0, clock;
  let holding, voting=false, previous='';
  const player=p=>t.player.replace('{}',p+1);
  const fraction=(i,total)=>'<bdi dir="ltr">'+i+' / '+total+'</bdi>';
  const label=(pattern,p)=>pattern.replace('{}',()=>player(p));
  const lead=()=>local || seat===r.leader;
  function save() {
    Soli.store.setItem(key,JSON.stringify({n,prefs,local,bags:local?.bags || read(key)?.bags || {}}));
  }
  function setup(error=false) {
    resumeSeat=null;
    const room=!!socket || location.hash.startsWith('#room=');
    version++;
    clearInterval(clock);
    clearTimeout(retry);
    clearTimeout(watch);
    socket?.close();
    socket=r=local=null;
    offset=seat=0;
    previous='';
    options.hidden=false;
    if(location.hash.startsWith('#room=')) history.replaceState(null,'',location.pathname+location.search);
    board.innerHTML=home+(error?line(t.offline):'');
    $('ip-mode').value=prefs.pair?'pair':'classic';
    count(n,!room);  
  }
  function count(value,keep=true) {
    n=Math.max(3,Math.min(20,value));
    $('ip-n').value=n;
    board.querySelector('[data-do="less"]').disabled=n===3;
    board.querySelector('[data-do="more"]').disabled=n===20;
    prefs.odd=Math.min(prefs.odd,Impostor.maxOdd(n));
    if(keep) save();
  }
  function settings() {
    const select=(k,list)=>`<label>${t[k]} <select data-pref="${k}">${list.map(i=>
      `<option value="${i}" ${prefs[k]===i?'selected':''}>${i||'×'}</option>`).join('')}</select></label>`;
    const check=k=>`<label><input type="checkbox" data-pref="${k}" ${prefs[k]?'checked':''}>${t[k]}</label>`;
    board.innerHTML=stack(title(t.options)+select('odd',Array.from({length:Impostor.maxOdd(n)},(_,i)=>i+1))+
      (prefs.pair?'':check('hint'))+select('clock',[0,1,2,3,5,10])+check('points')+
      button('back',t.ready,true));
  }
  options.onclick=()=>$('ip-n')?settings():setup();
  board.oninput=e=>{
    const el=e.target,{pref}=el.dataset;
    if(pref) prefs[pref]=el.type==='checkbox'?el.checked:+el.value;
    else if(el.id==='ip-mode') prefs.pair=el.value==='pair';
    else if(el.id==='ip-n') return count(+el.value);
    else return;
    save();
  };
  function lobby() {
    const total=here.filter(Boolean).length;
    return title(player(seat))+line(t.players+' · '+fraction(total,20))+line(r.options.pair?t.pair:t.classic)+
      (lead()?button('link')+`<input readonly id="ip-link" dir="ltr" aria-label="${t.link}" value="${escape(location.href)}">`+
      button('start',t.start,true,total<3?'disabled':''):line(t.wait));
  }
  function result() {
    const winner=title((r.accused==null?t.tie+' · ':'')+(r.won?t.win:t.lose));
    const cells=(a,b,c)=>`<tr><th scope="row">${a}</th><td>${b}</td>${r.scores?'<td>'+c+'</td>':''}</tr>`;
    const rows=r.players.map(p=>cells(player(p),r.totals[p],r.scores?.[p])).join('');
    const caught=!r.options.pair && r.odd.includes(r.accused);
    return winner+line(t.all+' · <strong>'+escape(r.common)+'</strong>')+
      line((r.other?t.other+' · <strong>'+escape(r.other)+'</strong>':t.odd)+' · '+r.odd.map(player).join(', '))+
      (r.accused!=null?line(player(r.accused)+(caught?' · '+(r.won?t.right:t.wrong):' · '+t.most)):'')+
      `<table class="ip-votes"><thead><tr><th>${t.players}</th><th>${t.votes}</th>${r.scores?'<th>'+t.score+'</th>':''}</tr></thead><tbody>${rows}</tbody></table>`+
      (lead()?button('next',t.next,true,!local && here.filter(Boolean).length<3?'disabled':''):line(t.wait));
  }
  function play() {
    if(r.phase==='lobby') return lobby();
    if(!r.players.includes(seat)) return line(t.wait);
    const who=title(player(seat));
    if(r.phase==='peek' || r.phase==='vote') {
      const progress=line((r.phase==='peek'?t.ready:t.vote)+' · '+fraction(r.done,r.players.length));
      if(r.ready) return who+line(t.wait)+progress;
      const pass=local && r.done?title(label(t.pass,seat)):who;
      if(r.phase==='peek') return pass+
        `<button id="ip-hold" class="ip-fold" aria-label="${t.hold}"><img src="/img/rebus/fox.png" width="296" height="110" alt="" draggable="false"><span aria-live="polite">${t.hold}</span></button>`+
        button('look',t.look,false,'aria-controls="ip-hold"')+progress;
      if(local && !voting) return pass+button('ballot',t.vote,true)+progress;
      return who+line(t.pick)+'<div class="ip-targets">'+r.players.filter(p=>p!==seat).map(p=>
        button('pick',p+1,false,`data-p="${p}" aria-label="${t.player.replace('{}',p+1)}"`)).join('')+'</div>'+progress;
    }
    if(r.phase==='talk') return title(label(t.first,r.first))+line(t.clue)+
      (r.until?'<strong id="ip-time"></strong>':'')+(lead()?button('vote',t.vote,true):who);
    if(r.phase==='guess') {
      if(!local && seat!==r.accused) return who+line(player(r.accused)+' · '+t.wait);
      const question=label(t.guess,r.accused);
      return title(question)+`<form id="ip-guess" class="ip-stack" autocomplete="off">
        <input aria-label="${escape(question)}" dir="auto" maxlength="80" required spellcheck="false">
        <button type="submit" class="ip-main">${t.submit}</button></form>`;
    }
    return result();
  }
  function tick() {
    const left=Math.max(0,Math.ceil((r.until-Date.now()-offset)/1000));
    $('ip-time').textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
    if(!left && lead()) { clearInterval(clock); act('vote'); }
  }
  function render() {
    clearInterval(clock);
    options.hidden=true;
    const gone=local?[]:r.players.filter(p=>!here[p]);
    const away=gone.length?line(t.offline+' · '+gone.map(player).join(', ')):'';
    const recover=!local && (!here[r.leader] || lead() && gone.length)?button('reset'):'';
    if (r.phase==='end') Soli.told?.(!local && r.odd?.includes(seat)===r.won);
    const html=stack(play()+away+recover+(!local?button('leave'):''));
    const draft=$('ip-guess')?.querySelector('input');
     
    if(!holding && html!==previous) {
      board.innerHTML=previous=html;
      if(draft && $('ip-guess')) $('ip-guess').querySelector('input').value=draft.value;
      const rect=board.getBoundingClientRect();
      if(rect.top<0 || rect.bottom>innerHeight && r.phase==='end')
        board.scrollIntoView({block:'start'});
    }
    if(r.phase==='talk' && r.until) {
      clock=setInterval(tick,250);
      tick();
    }
  }
  function resume() {
    here=Array(n).fill(true);
    if(local.phase==='guess') seat=local.accused;
    else if(['peek','vote'].includes(local.phase)) seat=local.players.find(p=>local.choices[p]==null);
    else seat=local.leader;
    r=Impostor.view(local,seat,themes);
    voting=false;
    render();
  }
  function act(kind,target) {
    const action={kind,target,turn:r.turn};
    if (kind==='next' || kind==='start') Soli.round?.();
    if (['ready','pick','guess'].includes(kind)) Soli.moved?.();
    if(local) {
      if(Impostor.change(local,seat,action,Date.now(),here,pick,themes)) {
        save();
        resume();
      }
    } else if(socket?.readyState===1) socket.send(JSON.stringify(action));
  }
  async function begin(state) {
    Soli.round?.(state && (state.phase!=='peek' || Object.values(state.choices || {}).some(x=>x!=null)));
    const job=++version;
    board.innerHTML=stack(line(t.wait));
    options.hidden=true;
    try {
      if(!themes) {
        const response=await fetch(words);
        if(!response.ok) throw Error();
        themes=await response.json();
      }
      if(job!==version) return;
      local=state || Impostor.create(lang,prefs);
      if(state) return resume();
      local.bags=read(key)?.bags || {};
      here=Array(n).fill(true);
      seat=0;
      r=local;
      act('start');
    } catch { if(job===version) setup(true); }
  }
   
   
  function hold(el,id,timed=false) {
    if(holding || !r || r.phase!=='peek' || r.ready) return;
    const job=holding={el,id};
    const reveal=()=>{
      if(holding!==job || !el.isConnected || document.hidden) return;
      if(local) {
        if(!Impostor.change(local,seat,{kind:'ready',turn:r.turn},Date.now(),here,pick,themes)) return;
        Soli.moved?.();
        save();
      }
      job.seen=true;
      el.classList.add('ip-open');
      el.querySelector('span').textContent=(r.secret || t.secret)+(r.hint?' · '+r.hint:'');
      if(timed) {
        const control=board.querySelector('[data-do="look"]');
        control.textContent=t.hide;
        job.timer=setTimeout(cover,5000);
      }
    };
    if(timed) reveal();
    else job.timer=setTimeout(reveal,180);
  }
  function cover() {
    if(!holding) return;
    const {el,seen,timer}=holding;
    clearTimeout(timer);
    holding=null;
    if(!seen) return render();
    const control=board.querySelector('[data-do="look"]');
    control.textContent=t.look;
    el.querySelector('span').textContent=t.hold;
    el.classList.remove('ip-open');
    if(local) resume();
    else {
      el.disabled=control.disabled=true;
      act('ready');
    }
  }
  board.onpointerdown=e=>{
    const el=e.target.closest('#ip-hold');
    if(!el || !e.isPrimary || e.button!==0) return;
    e.preventDefault();
    if(holding) return cover();
    el.setPointerCapture(e.pointerId);
    hold(el,e.pointerId);
  };
  for(const type of ['pointerup','pointercancel','lostpointercapture'])
    addEventListener(type,e=>{if(holding?.id===e.pointerId) cover()},true);
  board.oncontextmenu=e=>{if(e.target.closest('#ip-hold')) e.preventDefault()};
  board.onkeydown=e=>{
    if(e.target.id!=='ip-hold' || ![' ','Enter'].includes(e.key)) return;
    e.preventDefault();
    if(!e.repeat) hold(e.target,e.key);
  };
  addEventListener('keyup',e=>{if(holding?.id===e.key) cover()});
  for(const type of ['blur','pagehide','orientationchange','resize','popstate']) addEventListener(type,cover);
  screen.orientation?.addEventListener('change',cover);
  document.addEventListener('visibilitychange',cover);
  document.addEventListener('freeze',cover);
  board.addEventListener('focusout',cover);
  addEventListener('pageshow',e=>{if(e.persisted) location.reload()});

  function remember(id,value) {
    const group='solicards-seats', ref='impostor.'+id;
    try {
      const seats=JSON.parse(Soli.store.getItem(group)||'{}'), now=Date.now();
      let changed=false;
      for (const k of Object.keys(seats)) if (!(seats[k]?.until>now)) { delete seats[k]; changed=true; }
      if (value) seats[ref]={key:value,until:now+1*3600000};
      if (changed || value!==undefined) {
        Soli.store.setItem(group,JSON.stringify(seats));
        Soli.expireSeats?.(group);
      }
      return seats[ref]?.key;
    } catch {}
  }
  async function create() {
    const job=++version;
    options.hidden=true;
    board.innerHTML=stack(line(t.wait));
    try {
      const response=await fetch('/api/room/impostor',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({game:'impostor',lang,options:prefs}),signal:Soli.roomTimeout(6000)});
      if(!response.ok) throw Error();
      const data=await response.json();
      if(job===version) connect(data.id,data.key);
    } catch { if(job===version) setup(true); }
  }
  let resumeSeat;
  Soli.watchRoom(()=>{
    if(local || !r || r.phase==='lobby' || !resumeSeat || socket?.readyState!==1) return;
    const job=++version, back=resumeSeat;
    clearTimeout(watch);
    clearInterval(clock);
    socket.close();
    return ()=>{ if(job===version) back(); };
  });
  function connect(id,saved=remember(id),attempt=0) {
    const job=++version;
    previous='';
    options.hidden=true;
    board.innerHTML=stack(line(t.wait)+button('leave'));
    let protocol=saved || ['impostor',Soli.newSeatKey()];
    let ws;
    try { ws=socket=new WebSocket(location.origin.replace(/^http/,'ws')+'/api/room/'+id,protocol); }
    catch { return setup(true); }
    watch=setTimeout(()=>ws.close(),9000);
    ws.onmessage=e=>{
      if(job!==version) return;
      clearTimeout(watch);
      watch=setTimeout(()=>{
        if(ws.readyState===1) ws.send('ping');
        watch=setTimeout(()=>ws.close(),8000);
      },24000);
      if(e.data==='pong') return;
      const msg=JSON.parse(e.data);
      if(msg.r.game!=='impostor') return setup(true);
      attempt=0;
      protocol=msg.key;
      remember(id,protocol);
      resumeSeat=()=>connect(id,protocol);
      if(location.hash!=='#room='+id) history.replaceState(null,'','#room='+id);
      if(holding && (msg.r.turn!==r.turn || msg.r.ready)) cover();
      r=msg.r;
      seat=msg.seat;
      here=msg.here;
      offset=msg.now-Date.now();
      render();
    };
    ws.onclose=e=>{
      if(job!==version) return;
      cover();
      clearTimeout(watch);
      clearInterval(clock);
      if([4001,4004,4008].includes(e.code) || (++attempt>5 && !resumeSeat)) return setup(true);
      board.innerHTML=stack(line(t.offline)+button('leave'));
      retry=setTimeout(()=>connect(id,protocol,attempt),1000*Math.min(5,attempt));
    };
  }
  function leave() {
    cover();
    setup();
  }
  $('new').onclick=()=>{
    cover();
    if(!r || r.phase==='end') leave();
    else Soli.confirmNew(t,leave);
  };
  board.onsubmit=e=>{
    e.preventDefault();
    if(e.target.id!=='ip-guess') return;
    const input=e.target.querySelector('input');
    if(input.value.trim()) act('guess',input.value);
  };
  board.onclick=async e=>{
    const b=e.target.closest('button[data-do]');
    if(!b) return;
    if(b.dataset.do==='look') return holding?cover():hold($('ip-hold'),'look',true);
    if(holding) return;
    const {do:kind,p}=b.dataset;
    if(kind==='less' || kind==='more') return count(n+(kind==='more'?1:-1));
    if(kind==='back' || kind==='leave') return leave();
    if(kind==='link') {
      try { await navigator.clipboard.writeText(location.href); b.textContent=t.copied; }
      catch { $('ip-link')?.select(); }
      return;
    }
    if(kind==='ballot') { voting=true; return render(); }
    if(!r) {
      Soli.played(true);
      if(kind==='room') return create();
      if(kind==='start') return begin();
    } else act(kind,p==null?undefined:+p);
  };
  const saved=read(key);
  if(saved && Number.isInteger(saved.n) && saved.n>=3 && saved.n<=20) {
    n=saved.n;
    if('names' in saved) { delete saved.names; Soli.store.setItem(key,JSON.stringify(saved)); }
    try { prefs=Impostor.create(lang,saved.prefs).options; } catch {}
  }
  const id=location.hash.match(/^#room=([1-9]\d{6})$/)?.[1];
  if(id && rooms) connect(id);
  else if(saved?.local?.game==='impostor' && saved.local.lang===lang) begin(saved.local);
  else setup();
})();
