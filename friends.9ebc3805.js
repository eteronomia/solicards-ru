// The same move log drives both boards and the room. Seat zero moves first.
// Only the log is stored. Rebuild the position on wake, reconnect or undo.
const FriendRules = (() => {
  function settings({game,lang,options:o={},minutes=0,host=0}) {
    if (!/^[a-z]{2}(-TW)?$/.test(lang) || typeof lang!=='string' ||
        ![0,1].includes(host) || ![0,5,10,15].includes(minutes) || (minutes && game!=='chess')) throw Error();
    let options={};
    switch(game) {
      case 'mill': options={fly:o.fly!==false,protect:!!o.protect,brazil:lang==='pt'}; break;
      case 'checkers': options={big:!!o.big}; break;
      case 'mancala': options={stones:o.stones===3?3:4}; break;
      case 'gomoku': options={size:[11,13].includes(o.size)?o.size:15,limit:+!!o.limit}; break;
      case 'reversi': options={size:o.size===6?6:8}; break;
      case 'chess': case 'xiangqi': case 'star': break;
      default: throw Error();
    }
    return {game,lang,options,minutes,host,turn:0};
  }
  function create(config,now) {
    const c=settings(config);
    return {...c,rev:0,moves:[],times:[],left:[c.minutes*60000,c.minutes*60000],since:0,expires:now+86400000};
  }
  function replay(C,{game,lang,options:o,moves}) {
    let s, sides, winner, reason, history=[];
    switch(game) {
      case 'chess': s=C.parse(); sides=[1,-1]; break;
      case 'xiangqi': s=C.start(); sides=[1,-1]; break;
      case 'checkers': s=C.start(o.big?'nl':lang); sides=[s.turn,-s.turn]; break;
      case 'star': s=C.start(2); sides=s.order; break;
      case 'mill': s=C.start(o); sides=[0,1]; break;
      case 'mancala': s=C.start(lang==='tr',o.stones); sides=[0,1]; break;
      default: s=C.start(game,lang,o); sides=[1,2];
    }
    function play(m) {
      if (winner!=null) return false;
      const p=s.turn;
      let w;
      switch(game) {
        case 'chess':
          if (!C.moves(s).includes(m)) return false;
          history.push(C.key(s)); s=C.after(s,m);
          reason=C.end(s,history);
          if (reason) w=reason==='mate'?p:0;
          break;
        case 'xiangqi':
          if (!C.play(s,m)) return false;
          w=s.result?.winner; reason=s.result?.why;
          break;
        case 'mill': case 'checkers': {
          const move=C.moves(s).find(x=>JSON.stringify(game==='mill'?[x.from,x.to,x.take]:x.path)===JSON.stringify(m));
          if (!move) return false;
          s=C.after(s,move); w=C.result(s); break;
        }
        case 'star': {
          const legal=C.moves(s);
          if (!Array.isArray(m)||m.length<2||!legal.list.some(x=>x[0]===m[0])) return false;
          const step=m.length===2 && C.options(s,[m[0]],legal).steps.includes(m[1]);
          if (!step && (!m.slice(1).every((j,i)=>C.options(s,m.slice(0,i+1),legal).hops.includes(j)) ||
              !C.options(s,m,legal).done)) return false;
          s=C.after(s,m); w=s.winner; break;
        }
        case 'mancala':
          if (!C.moves(s).includes(m)) return false;
          s=C.after(s,m);
          if (s.end) w=[1,-1,0][1+C.result(s)];
          break;
        default:
          if (!Number.isInteger(m)||!C.play(s,m)) return false;
          w=s.winner;
      }
      if (w!=null) winner=sides.indexOf(w);
      return true;
    }
    for (const m of moves) if (!play(m)) throw Error('Invalid move');
    return {s,sides,turn:sides.indexOf(s.turn),winner,reason,advance(m) {
      if (!play(m)) return;
      return {turn:sides.indexOf(s.turn),winner,reason};
    }};
  }
  function deadline(r,turn) {
    return r.minutes && r.since && r.end==null ? r.since+r.left[turn] : Infinity;
  }
  function change(C,r,seat,a,now,local=false) {
    const {turn}=r;
    if (deadline(r,turn)<=now) {
      const {s,sides}=replay(C,r);
      const other=sides[1-turn];
      r.end=s.b.some(v=>v*other>0 && v*other<6)?1-turn:-1;
      r.reason='timeout'; r.left[turn]=0;
    } else if (a.rev!==r.rev || !r.since) return false;
    else if (a.kind==='move') {
      if (r.end!=null || turn!==seat) return false;
      const next=replay(C,r).advance(a.move);
      if (!next) return false;
      r.turn=next.turn;
      r.moves.push(a.move);
      if (r.minutes) {
        r.times.push([...r.left]);
        r.left[turn]-=Math.max(0,now-r.since);
      }
      r.since=now; r.expires=now+86400000;
      r.end=next.winner; r.reason=next.reason;
    } else if (a.kind==='resign' && r.end==null) {
      if (r.minutes) r.left[turn]=deadline(r,turn)-now;
      r.end=1-seat; r.reason='resign';
    } else if (a.kind==='no' && r.offer) {
      delete r.offer;
    } else {
      const k=local?a.kind:r.offer?.kind;
      if (!local && a.kind!=='yes') {
        if (r.offer || !(r.end==null?
          (a.kind==='undo' && r.moves.length || a.kind==='draw' && r.game!=='star'):a.kind==='rematch')) return false;
        r.offer={kind:a.kind,seat}; r.rev++; return true;
      }
      if (!local && seat===r.offer?.seat) return false;
      if (k==='undo' && r.moves.length) {
        r.moves.pop(); r.turn=replay(C,r).turn;
        if (r.minutes) r.left=r.times.pop();
        r.since=now;
      } else if (k==='draw' && r.game!=='star') {
        if (r.minutes) r.left[turn]=deadline(r,turn)-now;
        r.end=-1;
      } else if (k==='rematch') {
        r.moves=[]; r.times=[]; r.left.fill(r.minutes*60000);
        r.since=now; r.host=1-r.host; r.turn=0;
        delete r.end; delete r.reason;
      } else return false;
    }
    delete r.offer;
    r.rev++;
    return true;
  }
  return {create,replay,deadline,change};
})();
if (typeof module!=='undefined') module.exports=FriendRules;
const Friends = (() => {
  const $=id=>document.getElementById(id), board=$('board'), lang=document.documentElement.lang;
  const {game,t:T,friends}=JSON.parse($('cfg').textContent), chess=game==='chess';
  const [title,same,rotate,random,make,copy,offline,connected,left,waiting,retry,turn,wins,
    resign,draw,rematch,yes,no,white,black,resigned,again,cancel,declined,undo,share,copied,last,close]=friends;
  const names={undo,draw,rematch,resign,yes,no};
  const panel=document.createElement('dialog'), status=document.createElement('div'), actions=document.createElement('div');
  panel.className='rules'; panel.id='friend-panel'; panel.setAttribute('aria-label',title);
  document.body.append(panel);
  status.id='friend-status'; status.setAttribute('role','status'); actions.id='friend-actions';
  const base=location.origin+location.pathname.replace(/^\/embed\//,'/');
  let C,options,apply,r,view,seat,local,auto,live,peer,link,id,key,socket,timeout,reconnect,offset=0;
  let fallback, labels, moveLabel, pending=false, confirming=false;
  let attempts=0, stable, halted=false, refused=false;
  // Keep the seat on this browser. The public invitation is still single use.
  // A rematch changes colours, but the original host and guest stay the same.
  function seatKey(guest,data) {
    const ref=id+(guest?'.guest':'');
    let saved;
    try {
      const seats=JSON.parse(Soli.store.getItem('solicards-seats')||'{}');
      for (const [k,v] of Object.entries(seats)) if (v.until<=Date.now()) delete seats[k];
      if (data) seats[ref]={key:data.key,until:Date.now()+data.r.expires-data.now};
      saved=seats[ref]?.key;
      Soli.store.setItem('solicards-seats',JSON.stringify(seats));
    } catch {}
    try {
      if (data) sessionStorage.setItem('seat-'+ref,data.key);
      return saved || sessionStorage.getItem('seat-'+ref);
    } catch { return saved; }
  }
  const me=()=>view.sides[local?r.turn:seat], facing=()=>view.sides[local&&auto?r.turn:seat];
  const name=p=>labels[view.sides.indexOf(p)];
  const config=()=>({game,lang,options,minutes:+$('friend-time')?.value||0,
    host:$('friend-side').value==='?'?+(Math.random()<.5):+$('friend-side').value});
  const btn=(k,label=names[k])=>'<button type="button" data-f="'+k+'">'+label+'</button>';
  const question=s=>lang==='es'?'¿'+s+'?':s+(lang==='ar'?'؟':lang==='el'?';':lang==='fr'?' ?':/^(zh|ja)/.test(lang)?'？':'?');
  function show(html) {
    panel.innerHTML='<h2>'+title+'</h2>'+html+btn('close',close);
    if (!panel.open) panel.showModal();
  }
  function unavailable() {
    if (!$('make-link')) return;
    $('make-link').outerHTML='<p role="status">'+offline+'</p>';
  }
  function setup() {
    const clock=chess?'<label class="opt">'+T.clock+'<select id="friend-time">'+
      [0,5,10,15].map(n=>'<option value="'+n+'">'+(n?n+' '+(T.minute||'min'):T.none)+'</option>').join('')+'</select></label>':'';
    show('<label class="opt">'+(T.side||T.you)+'<select id="friend-side">'+
      [...labels,random].map((x,i)=>'<option value="'+(i===2?'?':i)+'">'+x+'</option>').join('')+'</select></label>'+clock+
      '<button class="done" id="make-link" data-f="create" disabled>'+make+'</button>'+
      '<label class="opt"><input id="friend-flip" type="checkbox" checked>'+rotate+'</label>'+btn('local',same));
    if (!window.WebSocket || !window.fetch || !window.AbortSignal?.timeout || location.hostname.endsWith('github.io')) return unavailable();
    fetch('/api/room',{cache:'no-store',signal:AbortSignal.timeout(4500)}).then(res=>{
      if (res.status!==204) unavailable();
      else if ($('make-link')) $('make-link').disabled=false;
    }).catch(unavailable);
  }
  async function create() {
    $('make-link').disabled=true;
    try {
      const res=await fetch('/api/room',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify(config()),signal:AbortSignal.timeout(6000)});
      if (!res.ok) throw Error();
      const data=await res.json();
      if (!panel.open || local) return;
      id=data.id; key=data.key; attempts=0;
      connect();
    } catch { unavailable(); }
  }
  function invitation() {
    show('<p>'+waiting+'</p><input readonly dir="ltr" id="friend-url" aria-label="'+make+'">'+
      '<div>'+btn('copy',copy)+(navigator.share?btn('share',share):'')+'</div>');
    $('friend-url').value=link;
    $('friend-url').onclick=e=>e.target.select();
  }
  panel.oncancel=()=>{ if (!r) stop(); };
  panel.onclick=async e=>{
    const b=e.target.closest('button');
    if (e.target===panel) { if (!r) stop(); return panel.close(); }
    if (!b) return;
    switch(b.dataset.f) {
      case 'create': return create();
      case 'copy':
        $('friend-url').select();
        try { await navigator.clipboard.writeText(link); b.textContent=copied; }
        catch { if (document.execCommand('copy')) b.textContent=copied; }
        return;
      case 'share': return navigator.share({url:link}).catch(()=>{});
      case 'local':
        stop(); halted=refused=false; link=null; local=live=true; auto=$('friend-flip').checked;
        r=FriendRules.create(config(),Date.now()); r.since=Date.now(); seat=r.host;
        history.replaceState(null,'',location.pathname+'#together');
        panel.close(); render(); return;
      case 'close': panel.close(); if (!r) stop();
    }
  };
  function stop() {
    clearTimeout(timeout); clearTimeout(reconnect); clearTimeout(stable);
    socket?.close(); socket=null; live=pending=false;
  }
  function fail() {
    stop();
    halted=true;
    if (r) return refresh();
    if (fallback) {
      board.inert=false;
      fallback();
      fallback=null;
    }
    setup(); unavailable();
  }
  function connect() {
    stop();
    halted=false;
    let ws;
    try { ws=socket=new WebSocket(location.origin.replace(/^http/,'ws')+'/api/room/'+id,key); }
    catch { return fail(); }
    timeout=setTimeout(()=>{ if (r) ws.close(); else fail(); },8000);
    ws.onmessage=e=>{
      if (ws!==socket) return;
      clearTimeout(timeout);
      const data=JSON.parse(e.data);
      if (data.r.game!==game || data.r.lang!==lang) return fail();
      if (!live) stable=setTimeout(()=>{ attempts=0; },30000);
      key=data.key;
      seatKey(data.guest,data);
      const hash='#room='+id+(data.guest?'.guest':'');
      if (location.hash!==hash) history.replaceState(null,'',location.pathname+hash);
      fallback=null;
      const first=!r;
      const unchanged=r && live && r.rev===data.r.rev && r.since===data.r.since && !pending;
      if (!r || r.rev!==data.r.rev)
        refused=r?.offer && r.offer.seat===seat && !pending && !data.r.offer &&
          r.moves.length===data.r.moves.length && r.end===data.r.end;
      r=data.r; seat=data.seat; peer=data.peer; live=true; pending=false;
      offset=data.now-Date.now();
      link=data.invite?base+'#room='+id+'.'+data.invite:null;
      if (first && link) invitation();
      if (!link && panel.open) panel.close();
      if (unchanged) refresh(); else render();
    };
    ws.onclose=e=>{
      if (ws!==socket) return;
      stop();
      if (!r || e.code===4004 || e.code===4001) return fail();
      if (attempts<3) reconnect=setTimeout(connect,1800*2**attempts++);
      else halted=true;
      refresh();
    };
  }
  function send(kind,move) {
    if (!live || pending) return;
    const a={kind,move,rev:r.rev};
    if (local) {
      if (FriendRules.change(C,r,r.turn,a,Date.now(),true)) render();
    } else if (socket.readyState===1) {
      pending=kind!=='sync'; socket.send(JSON.stringify(a));
      if (kind==='move') board.inert=true;
      clearTimeout(timeout);
      timeout=setTimeout(()=>socket.close(),7000);
    }
  }
  function play(m) {
    if (!r) return false;
    if ((local || seat===r.turn) && r.end==null && r.since && FriendRules.replay(C,r).advance(m)) send('move',m);
    return true;
  }
  function render() {
    view=FriendRules.replay(C,r);
    if (local) { seat=r.host; offset=0; }
    if (local) try { sessionStorage.setItem('together-'+location.pathname,JSON.stringify({r,auto})); } catch {}
    document.body.classList.add('with-friend');
    if (!chess) Computer.reset();
    $('end').hidden=true; board.closest('.desk').inert=false;
    $('new').onclick=()=>{
      if (r.end==null && r.moves.length && !confirm(T.sure)) return;
      stop();
      history.replaceState(null,'',location.pathname);
      location.reload();
    };
    apply(view.s,r);
    if (game==='mancala'||game==='mill'||game==='star'||game==='gomoku'||game==='reversi')
      board.classList.toggle('friend-flip',facing()===view.sides[1]);
    if (chess) { $('notice').before(status); $('notice').after(actions); }
    else { board.before(status); board.after(actions); }
    confirming=false; refresh();
  }
  function refresh() {
    const done=r.end!=null, can=live && !!r.since;
    board.inert=false;
    board.dataset.ply=r.moves.length;
    board.dataset.friend=done?'end':!can?'wait':local||seat===r.turn?'me':'other';
    const field=board.querySelector('.ch-play,.grid,.field,.tray,.squares,.wood');
    field.inert=done || !can || !local && seat!==r.turn;
    const presence=local?'':halted?offline:!live?retry:peer?connected:r.since?left:waiting;
    const headline=done?(r.end===-1?T.draw:wins.replace('{}',labels[r.end])):turn.replace('{}',labels[r.turn]);
    const reason=r.reason==='resign'?labels[1-r.end]+' · '+resigned:T[r.reason];
    const lastMove=r.moves.length?moveLabel(view.s,r.moves.at(-1)):'';
    status.innerHTML='<strong>'+headline+'</strong>'+(reason?'<span>'+reason+'</span>':'')+
      (local?'':'<span>'+T.you+' · '+labels[seat]+'</span><span class="'+(live&&peer?'online':'away')+'">'+presence+'</span>')+
      (lastMove?'<span>'+last+' <b dir="ltr">'+lastMove+'</b></span>':'')+
      (refused?'<span>'+declined+'</span>':'');
    const offer=r.offer;
    actions.innerHTML=halted?btn('retry',again):(link?btn('link',share):'')+(!can?'':confirming?
      question(resign)+' '+btn('confirm',yes)+btn('cancel',no):offer?
      (offer.seat===seat?names[offer.kind]+'… '+btn('no',cancel):
        question(offer.kind==='draw'?T.draw:names[offer.kind])+' '+btn('yes')+btn('no')):
      done?btn('rematch'):(r.moves.length?btn('undo',T.cancel):'')+(!local&&game!=='star'?btn('draw'):'')+btn('resign'));
  }
  actions.onclick=e=>{
    const k=e.target.dataset.f;
    if (k==='retry') { attempts=0; connect(); refresh(); return; }
    if (k==='link') return invitation();
    if (k==='resign'||k==='cancel') { confirming=k==='resign'; return refresh(); }
    if (k) send(k==='confirm'?'resign':k);
  };
  function mount(engine,rules,update,format,colors) {
    C=engine; options=rules; apply=update; moveLabel=format; labels=colors||[white,black];
    const open=()=>{ document.querySelector('dialog[open]')?.close(); setup(); };
    const entry=document.createElement('button');
    entry.id='play-friend'; entry.textContent=title; entry.onclick=open;
    const box=$('rulesBox');
    if (game==='checkers') {
      const start=entry.cloneNode(true);
      start.id='friend-start'; start.onclick=open;
      $('last-move').before(start);
    }
    if (chess) {
      $('ch-options').after(entry);
      const dialog=document.querySelector('.chess-options');
      new MutationObserver(()=>{
        if (!dialog.open || !dialog.querySelector('.ch-color') || dialog.querySelector('.friend-choice')) return;
        const choice=entry.cloneNode(true);
        choice.removeAttribute('id'); choice.className='friend-choice';
        choice.onclick=e=>{ e.stopPropagation(); open(); };
        dialog.append(choice);
      }).observe(dialog,{childList:true,attributeFilter:['open']});
    }
    else new MutationObserver(()=>{
      if (box.open && !box.contains(entry)) box.querySelector('h2').after(entry);
    }).observe(box,{childList:true,attributeFilter:['open']});
    const match=location.hash.match(/^#room=([a-f0-9]{32})(?:\.(guest|[a-f0-9]{32}))?$/);
    if (match) {
      id=match[1];
      key=seatKey(!!match[2]) || (match[2]!=='guest' && match[2]);
      if (key) connect(); else fail();
    } else if (location.hash==='#together') {
      try {
        const saved=JSON.parse(sessionStorage.getItem('together-'+location.pathname));
        if (saved) { r=saved.r; auto=saved.auto; seat=r.host; live=local=true; render(); }
      } catch {}
    }
    addEventListener('pagehide',()=>{ if (socket) stop(); });
    addEventListener('pageshow',e=>{ if (e.persisted && id && !local && !halted && !socket) connect(); });
    addEventListener('online',()=>{ if (r && !local && !live && !halted && !socket) connect(); });
    document.addEventListener('visibilitychange',()=>{
      if (!document.hidden && r && !local && !pending && !halted) {
        if (!socket) connect();
        else if (live && socket.readyState===1) send('sync');
      }
    });
  }
  // A direct link must never start the computer or advance a saved solo game.
  function solo(start) {
    if (r) return;
    if (socket) { fallback=start; board.inert=true; }
    else start();
  }
  return {mount,solo,play,me,name,facing,get active(){return !!r;},get local(){return local;},
    get offset(){return offset;},tick:()=>send('timeout')};
})();
