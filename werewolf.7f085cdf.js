 
const VillageArt = (() => {
  const prints = ['wolf','bat','healer','seer','villager','village'];
  return (role, src='/img/village-ink.webp') => {
    const i = prints.indexOf(role);
    return `<svg aria-hidden="true" viewBox="0 0 120 130" xmlns="http://www.w3.org/2000/svg"><image href="${src}" x="${-120*(i%3)}" y="${-130*Math.floor(i/3)}" width="360" height="260"/></svg>`;
  };
})();
if(typeof module!=='undefined') module.exports=VillageArt;
 
const Werewolf = (() => {
  function create() {
    return {game:'werewolf',host:0,screen:true,phase:'lobby',turn:0,players:[],out:[],round:0};
  }
  function deal(players,pick) {
    const cards=players.map((_,i)=>i===0?'seer':i===1?'healer':i<2+Math.floor(players.length/4)?'wolf':'villager');
    for(let i=cards.length-1;i>0;i--) {
      const j=pick(i+1);
      [cards[i],cards[j]]=[cards[j],cards[i]];
    }
    return Object.fromEntries(players.map((p,i)=>[p,cards[i]]));
  }
  const alive=r=>r.players.filter(p=>!r.out.includes(p));
  const pack=r=>alive(r).filter(p=>r.roles[p]==='wolf');
  const agreed=r=>new Set(pack(r).map(p=>r.picks[p])).size===1 && !!r.picks[pack(r)[0]];
  const finished=(r,p)=>r.picks[p]!=null && (r.roles[p]!=='seer' || r.seen);
  function phase(r,next) {
    r.phase=next;
    r.turn++;
    delete r.until;
  }
  function night(r) {
    phase(r,'night');
    r.round++;
    r.picks={};
    r.seen=false;
    delete r.tally;
    delete r.left;
  }
  function resolve(r,left,now) {
    const night=r.phase==='night';
    if (night) {
       
      r.history.push({round:r.round,night:r.picks,left});
      if(r.history.length>64) r.history.shift();
    } else Object.assign(r.history.at(-1),{tally:r.tally,voted:left,...(r.ballots && {votes:r.picks})});
    r.left=left;
    if (left) r.out.push(left);
    r.picks={};
    const wolves=pack(r).length;
    if (!wolves || wolves*2>=alive(r).length) {
      r.winner=wolves?'wolves':'village';
      phase(r,'end');
    } else if(night) {
      phase(r,'talk');
      r.until=now+120000;
    } else phase(r,'count');
  }
   
  function close(r,now) {
    const live=alive(r);
    if(r.phase==='night') {
      if(!agreed(r) || !live.every(p=>finished(r,p))) return;
      const victim=r.picks[pack(r)[0]], protect=live.find(p=>r.roles[p]==='healer');
      resolve(r,r.picks[protect]===victim?0:victim,now);
    } else if(live.every(p=>r.picks[p])) {
      const tally=r.tally={};
      for(const p of live) tally[r.picks[p]]=(tally[r.picks[p]]||0)+1;
      const max=Math.max(...Object.values(tally)), top=live.filter(p=>tally[p]===max);
      resolve(r,top.length===1?top[0]:0,now);
    }
  }
   
   
  function without(r,gone,now) {
    r.out.push(gone);
    for(const p of Object.keys(r.picks)) if(+p===gone || r.picks[p]===gone) {
      delete r.picks[p];
      if(r.roles[p]==='seer') r.seen=false;
    }
    const wolves=pack(r).length;
    if(!wolves || wolves*2>=alive(r).length) {
      r.left=gone;
      r.picks={};
      delete r.tally;
      r.winner=wolves?'wolves':'village';
      phase(r,'end');
    } else close(r,now);
  }
  function change(r,seat,a,now,here,pick) {
    if (!Number.isInteger(seat) || !here[seat] || !a || a.turn!==r.turn ||
        Object.keys(a).some(k=>!['turn','kind','target'].includes(k))) return false;
    const {kind,target}=a;
    if (kind!=='pick' && kind!=='without' && kind!=='ballots' && target!==undefined) return false;
    if (seat===0) {
      if(kind==='ballots' && r.phase==='lobby' && typeof target==='boolean') r.ballots=target;
      else if(kind==='again' && r.phase!=='lobby') {
        const turn=r.turn+1;
        for(const k of Object.keys(r)) delete r[k];
        Object.assign(r,create(),{turn});
      } else if(kind==='start' && r.phase==='lobby') {
        const players=here.flatMap((on,p)=>on && p?[p]:[]);
        if(players.length<5 || players.length>40) return false;
        Object.assign(r,{players,roles:deal(players,pick),history:[]});
        night(r);
      } else if(kind==='vote' && r.phase==='talk') phase(r,'vote');
      else if(kind==='next' && r.phase==='count') night(r);
      else if(kind==='without' && ['night','vote'].includes(r.phase) && alive(r).includes(target) && !here[target]) without(r,target,now);
      else return false;
      return true;
    }
    const live=alive(r);
    if(!live.includes(seat)) return false;
    const role=r.roles[seat], valid=Number.isInteger(target) && live.includes(target);
    if(r.phase==='night') {
      if(kind==='ready' && role==='seer' && r.picks[seat] && !r.seen) r.seen=true;
      else if(kind==='ready' && role==='villager' && !r.picks[seat]) r.picks[seat]=true;
      else if(kind==='pick' && valid && role!=='villager' && (seat!==target || role==='healer') &&
          (role==='wolf' ? !agreed(r) && r.picks[seat]!==target : !r.picks[seat])) r.picks[seat]=target;
      else return false;
    } else if(r.phase==='vote' && kind==='pick' && valid && seat!==target && !r.picks[seat]) {
      r.picks[seat]=target;
    } else return false;
    close(r,now);
    return true;
  }
   
   
  function view(r,seat) {
    const {game,phase,turn,players,round,out,until,left,tally}=r;
    const v={game,phase,turn,players,round,out,until,left,tally};
    v.ballots=!!r.ballots;
    if(phase==='end') return {...v,winner:r.winner,roles:r.roles,history:r.history.map(({votes,...h})=>{
       
      if (votes && !h.tally) {
        h.tally={};
        for (const p of Object.values(votes)) h.tally[p]=(h.tally[p]||0)+1;
      }
      return votes && r.ballots ? {...h,votes} : h;
    })};
    if(phase==='lobby') return v;
    if(phase==='vote') v.done=Object.keys(r.picks).length;
    if(phase==='night') {
      const live=alive(r);
      v.done=Math.min(live.length-1,live.filter(p=>finished(r,p)).length);
    }
    if(!players.includes(seat)) return v;
    v.role=r.roles[seat];
    if(out.includes(seat)) return v;
    v.choice=r.picks[seat];
    if(phase==='night') {
      if(v.role==='seer' && v.choice && !r.seen) v.friend=r.roles[v.choice]!=='wolf';
      if(v.role==='wolf') {
        v.proposals=pack(r).map(p=>r.picks[p]).filter(Boolean).sort((a,b)=>a-b);
        v.agreed=agreed(r);
        v.mates=pack(r).filter(p=>p!==seat);  
      }
    }
    return v;
  }
  return {create,change,view,alive};
})();
if(typeof module!=='undefined') module.exports=Werewolf;
(() => {
  const $=id=>document.getElementById(id), board=$('board'), result=$('ww-result');
   
  if(/^ru\.solicards\.com$|\.github\.io$/.test(location.hostname)) {
    board.querySelector('[data-do="host"]').remove();
    $('ww-join').remove();
    board.querySelector('[data-do="local"]').className='ww-main';
  }
  const {t:T}=JSON.parse($('cfg').textContent), home=board.innerHTML;
  const button=(action,label,main=false,extra='')=>`<button data-do="${action}" ${main?'class="ww-main"':''} ${extra}>${label}</button>`;
  const line=text=>`<p>${text}</p>`, title=text=>`<h2>${text}</h2>`;
  const player=p=>T.player.replace('{}',p);
  const art=role=>VillageArt(role==='wolf' && document.documentElement.lang==='tr'?'bat':role);
  const print=role=>`<span class="ww-print">${art(role)}</span>`;
  const prompts={wolf:T.hunt,healer:T.protect,seer:T.check,villager:T.quiet};
  const help=$('ww-help');
  $('ww-guide').onclick=()=>{
    help.querySelector('.ww-guide-list').innerHTML=Object.entries(prompts).map(([role,description])=>
      `<div>${art(role)}<span><b>${T[role]}</b><br>${description}</span></div>`).join('');
    help.showModal();
  };
  help.onclick=e=>{ if(e.target===help || e.target.closest('button')) help.close(); };
  const list=a=>a.join(' · ');
  const pick=n=>{
    const word=new Uint32Array(1);
    do crypto.getRandomValues(word); while(word[0]>=4294967296-4294967296%n);
    return word[0]%n;
  };
  let local,r,seat=0,here=[],open=false,offset=0,clock,ws,retry,watch,version=0,guard=0;
   
  let since={}, lost;
  const host=()=>!!local || seat===0;
  const present=()=>here.flatMap((on,p)=>on && p?[p]:[]);
  const live=()=>Werewolf.alive(r);
  const stage=(html,wide=false)=>`<section class="ww-stack${wide?' ww-wide':''}">${html}</section>`;
  const ballots=checked=>`<label class="ww-ballots"><input type="checkbox" id="ww-ballots" ${checked?'checked':''}> ${T.ballots}</label>`;
  function setup() {
    board.innerHTML=stage(print('village')+line(T.number)+
      `<label>${T.players} <select id="ww-count">${Array.from({length:36},(_,i)=>`<option ${i===3?'selected':''}>${i+5}</option>`).join('')}</select></label>`+ballots(false)+button('deal',T.deal,true));
  }
  function lobby() {
    const people=present();
    return stage((host()?line(T.enter)+`<strong class="ww-code">${location.hash.slice(6)}</strong>`:
      title(player(seat))+line(T.wait))+line(T.group)+
      line(T.players+' ('+people.length+')'+(people.length?' · '+list(people):''))+
      (host()?ballots(r.ballots)+button('start',T.deal,true,people.length<5?'disabled':''):r.ballots?line(T.ballots):'')+button('leave',T.leave));
  }
  function targets() {
    return `<div class="ww-targets">${live().filter(p=>p!==seat && !(r.phase==='night' && r.mates?.includes(p)) || r.phase==='night' && r.role==='healer')
      .map(p=>button('pick',p,false,`data-p="${p}" aria-label="${player(p)}" ${r.choice===p?'disabled':''}`)).join('')}</div>`;
  }
  const done=()=>line(T.ready+' '+r.done+' / '+live().length);
  function night() {
    if(!seat) return print('village')+line(T.sleep)+done();
    if(!open) return print('village')+(local?line(T.handover.replace('{}',seat)):'')+button('show',T.show,true);
    const {role,choice,proposals,friend}=r;
    const card=`<div class="ww-role">${print(role)}<b>${T[role]}</b></div>`+(r.mates?.length?line(T.foe+' · '+list([seat,...r.mates].sort((a,b)=>a-b))):'');
    if(friend!=null) return card+title(player(choice)+' · '+(friend?T.friend:T.foe))+button('ready',T.hide,true);
    const choosing=role==='wolf' && !r.agreed;
    if(choice && !choosing) return card+(choice===true?'':line(T.choice+' · '+choice))+button('hide',T.hide);
    const prompt=prompts[role];
    return card+line(prompt)+(proposals?.length?line(T.pack+' · '+list(proposals)):'')+
      (role==='villager'?button('ready',T.hide,true):targets())+(choice?button('hide',T.hide):'');
  }
  function waiting() {
    return print('village')+line(T.others)+done()+(r.phase==='night'?button('show',T.show):'');
  }
  const story=()=>r.left?T.departed.replace('{}',r.left):r.tally?T.tie:T.saved;
  const tally=(counts=r.tally)=>line(T.votes)+`<div class="ww-counts">${Object.keys(counts).sort((a,b)=>counts[b]-counts[a])
    .map(p=>`<span>${player(p)} <b>· ${counts[p]}</b></span>`).join('')}</div>`;
  function play() {
    const away=live().filter(p=>!here[p]);
    const observing=seat && !live().includes(seat);
    const h=title((r.phase==='night'?T.night:r.phase==='talk'?T.day:T.vote)+' '+r.round+
      (seat?' · '+player(seat):''));
    let body;
    if(r.phase==='talk') body=title(story())+line(T.talk)+(r.ballots?line(T.ballots):'')+'<strong id="ww-time"></strong>'+(host()?button('vote',T.begin,true):'');
    else if(r.phase==='count') body=title(story())+tally()+(host()?button('next',T.next,true):'');
    else if(observing) body=print('village')+done();
    else if(r.phase==='vote') {
      if(!seat) body=line(T.ballot)+line(T.players+' · '+list(live()))+done();
      else if(r.choice) body=line(T.choice+' · '+r.choice)+waiting();
      else if(local && !open) body=line(T.handover.replace('{}',seat))+button('show',T.vote,true);
      else body=line(T.ballot)+targets();
    } else if(!local && !open && r.choice && r.friend==null && (r.role!=='wolf' || r.agreed)) body=waiting();
    else body=night();
    const gone=!local && !seat && ['night','vote'].includes(r.phase) ? away.filter(p=>Date.now()-since[p]>=30000).slice(0,3) : [];
    return stage(h+body+(observing?line(T.out):'')+(away.length?line(T.away+' · '+list(away)):'')+
      gone.map(p=>button('without',T.without.replace('{}',p),false,`data-p="${p}"`)).join(''));
  }
  function action(p,round,sep=' · ') {
    const target=round.night[p], vote=round.votes?.[p];
    const act={wolf:T.chose,healer:T.protected,seer:T.checked};
    return [target===true?T.silent:target?act[r.roles[p]]+' '+target:'',vote?T.voted+' '+vote:''].filter(Boolean).join(sep);
  }
  function end() {
    Soli.told?.(!local && !!seat && (r.roles[seat]==='wolf')===(r.winner==='wolves'));
    const cards=r.players.map(p=>{
      const round=r.history.findLast(h=>h.night[p]);
      return `<article class="ww-card${p===r.left?' ww-last':''}">
        <div class="ww-portrait">${art(r.roles[p])}${r.out.includes(p)?`<small>${T.gone}</small>`:''}</div>
        <div><strong aria-label="${player(p)} · ${T[r.roles[p]]}">${p} · ${T[r.roles[p]]}</strong>
        <small>${round?action(p,round,'<br>'):''}</small></div></article>`;
    });
    return stage(line(story())+title(T[r.winner])+`<div class="ww-cards">${cards.join('')}</div>`+button('result',T.ending.see,true),true);
  }
  function summary() {
    const rounds=r.history.slice().reverse().map(h=>`<section><h3>${T.night} ${h.round} · ${h.left?T.departed.replace('{}',h.left):T.saved}</h3>`+
      (h.tally?line(T.day+' '+h.round+' · '+(h.voted?T.departed.replace('{}',h.voted):T.tie))+tally(h.tally):'')+
      Object.keys(h.night).map(p=>`<p><b>${player(p)} · ${T[r.roles[p]]}</b><br>${action(p,h)}</p>`).join('')+'</section>');
    result.innerHTML=`<h2 id="ww-title">${T[r.winner]}</h2>`+
      '<div class="ww-log">'+rounds.join('')+'</div><div class="ww-actions">'+button('back',T.ending.back)+(host()?button('again',T.again,true):'')+'</div>';
    guard=performance.now()+350;
    result.showModal();
  }
  function tick() {
    const n=Math.max(0,Math.ceil((r.until-Date.now()-offset)/1000));
    Soli.write($('ww-time'),Math.floor(n/60)+':'+String(n%60).padStart(2,'0'));
    if(!n && local) act('vote');
  }
  let previous;
  function render() {
    clearInterval(clock);
    clearTimeout(lost);
    if(r.phase!=='end' && result.open) result.close();
    if(r.phase!=='lobby') {
      for(const p of live()) if(here[p]) delete since[p]; else since[p]?? (since[p] =Date.now());
      if(live().some(p=>Date.now()-since[p]<30000)) lost=setTimeout(render,31000);
    }
    const html=r.phase==='end'?end():r.phase==='lobby'?lobby():play();
    if(html!==previous) board.innerHTML=previous=html;
    if(r.phase==='talk') {
      clock=setInterval(tick,250);
      tick();
    }
  }
   
   
  function act(kind,target) {
    const a={kind,turn:r.turn,target};
    if (kind==='again') Soli.round?.();
    if (kind==='pick' || kind==='ready') Soli.moved?.();
    if(!local) {
      if(ws?.readyState===1) ws.send(JSON.stringify(a));
      return;
    }
    const before=r.turn;
    if(!Werewolf.change(local,seat,a,Date.now(),here,pick)) return;
    if(before!==local.turn) {
      seat=['night','vote'].includes(local.phase)?Werewolf.alive(local)[0]:0;
      open=false;
    } else if(r.phase!=='night' || r.role!=='seer' || kind!=='pick') return pass();
    r=Werewolf.view(local,seat);
    render();
  }
  function pass() {
    open=false;
    if(local) {
      const people=Werewolf.alive(local);
      seat=people[(people.indexOf(seat)+1)%people.length];
      r=Werewolf.view(local,seat);
    }
    render();
  }
  function deal(n) {
    local=Werewolf.create();
    if ($('ww-ballots')?.checked) local.ballots=true;
    here=Array(n+1).fill(true);
    seat=0;
    r=Werewolf.view(local,0);
    Soli.played(true); Soli.round?.();
    act('start');
  }
  function reset(error=false) {
    resumeSeat=null;
    version++;
    clearInterval(clock);
    clearTimeout(watch);
    clearTimeout(retry);
    clearTimeout(lost);
    since={};
    ws?.close();
    ws=r=local=previous=null;
    offset=seat=0;
    open=false;
    result.close();
    history.replaceState(null,'',location.pathname+location.search);
    board.innerHTML=home+(error?line(T.error):'');
  }
   
  function remember(id,value) {
    const group='solicards-seats', ref='werewolf.'+id;
    try {
      const seats=JSON.parse(Soli.store.getItem(group)||'{}'), now=Date.now();
      let changed=false;
      for (const k of Object.keys(seats)) if (!(seats[k]?.until>now)) { delete seats[k]; changed=true; }
      if (value) seats[ref]={key:value,until:now+1*3600000};
      if (changed || value!==undefined) {
        Soli.store.setItem(group,JSON.stringify(seats));
        Soli.expireSeats?.(group);
      }
      const saved=seats[ref]?.key;
      if (typeof saved==='string' && /^[a-f0-9]{32}$/.test(saved)) return saved;
    } catch {}
  }
  async function create() {
    const job=++version;
    board.innerHTML=stage(line(T.connecting));
    try {
      const response=await fetch('/api/room/werewolf',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({game:'werewolf'}),signal:Soli.roomTimeout(6000)});
      if(!response.ok) throw Error();
      const data=await response.json();
      if(job===version) connect(data.id,data.key);
    } catch { if(job===version) reset(true); }
  }
  let resumeSeat;
  Soli.watchRoom(()=>{
    if(local || !r || r.phase==='lobby' || !resumeSeat || ws?.readyState!==1) return;
    const job=++version, back=resumeSeat;
    clearTimeout(watch);
    clearInterval(clock);
    ws.close();
    return ()=>{ if(job===version) back(); };
  });
  function connect(id,key=remember(id),attempt=0) {
    const job=++version;
    previous=null;
    clearInterval(clock);
    board.innerHTML=stage(line(T.connecting));
    const own=key || Soli.newSeatKey();
    let socket;
    try { socket=ws=new WebSocket(location.origin.replace(/^http/,'ws')+'/api/room/'+id,key || ['werewolf',own]); }
    catch { return reset(true); }
    const late=()=>socket.close();
    watch=setTimeout(late,9000);
    socket.onmessage=e=>{
      if(job!==version) return;
      clearTimeout(watch);
      watch=setTimeout(()=>{
        if(socket.readyState===1) socket.send('ping');
        watch=setTimeout(late,8000);
      },24000);
      if(e.data==='pong') return;
      const msg=JSON.parse(e.data);
      if(msg.r.game!=='werewolf') return reset(true);
      attempt=0;
      key=msg.key;
      remember(id,key);
      resumeSeat=()=>connect(id,key);
      if(location.hash!=='#room='+id) history.replaceState(null,'','#room='+id);
      if(r?.turn!==msg.r.turn || r?.choice!==msg.r.choice || r?.agreed!==msg.r.agreed || r?.friend!==msg.r.friend) {
        open=msg.r.friend!=null || (open && msg.r.role==='wolf' && msg.r.choice && !msg.r.agreed && msg.r.phase==='night');
      }
      r=msg.r;
      seat=msg.seat;
      here=msg.here;
      offset=msg.now-Date.now();
      render();
    };
    socket.onclose=e=>{
      if(job!==version) return;
      clearTimeout(watch);
      clearInterval(clock);
      if([4001,4004,4008].includes(e.code) || (++attempt>5 && !resumeSeat)) return reset(true);
      board.innerHTML=stage(line(T.connecting));
      retry=setTimeout(()=>connect(id,key || ['werewolf',own],attempt),1000*Math.min(5,attempt));
    };
  }
  board.onsubmit=e=>{
    e.preventDefault();
    Soli.played(true);
    connect(e.target.querySelector('input').value);
  };
  board.onchange=e=>{ if(e.target.id==='ww-ballots' && r?.phase==='lobby') act('ballots',e.target.checked); };
  board.onclick=e=>{
    const b=e.target.closest('button[data-do]');
    if(!b) return;
    const kind=b.dataset.do;
    if(kind==='host') { Soli.played(true); return create(); }
    if(kind==='local') return setup();
    if(kind==='deal') return deal(+$('ww-count').value);
    if(kind==='leave') return reset();
    if(kind==='show') { open=true; return render(); }
    if(kind==='hide') return pass();
    if(kind==='result') return summary();
    act(kind,b.dataset.p?+b.dataset.p:undefined);
  };
  result.onclick=e=>{
    if(performance.now()<guard) return;
    const kind=e.target.dataset.do;
    if(kind==='back' || e.target===result) result.close();
    if(kind==='again') {
      result.close();
      if(local) deal(r.players.length);
      else act('again');
    }
  };
  $('new').onclick=()=>{
    if(!r && board.querySelector('.ww-start')) return setup();
    if(!r || r.phase==='lobby') return reset();
    Soli.confirmNew(T,()=>!local && host()?act('again'):reset());
  };
  const id=location.hash.match(/^#room=([1-9]\d{6})$/)?.[1];
  if(id) connect(id);
})();
