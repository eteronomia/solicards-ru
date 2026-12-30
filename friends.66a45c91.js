 
 
 
const FarHand = (() => {
   
  function trade(S,a,b) {
    if (a===b) return;
    for (const cards of [S.hand[1],S.deck]) cards.forEach((c,i)=>{ if (c===a) cards[i]=b; else if (c===b) cards[i]=a; });
  }
  const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b), alike=(a,b)=>same([...a].sort(),[...b].sort());
  function duel(game) {
    const fish=game==='scopa';
     
    function fill(v) {
      const open=[v.hand,...v.pile,fish ? v.table : v.trick.map(x=>x[1]),v.shown||[],v.top!=null ? [v.top] : []].flat();
      if (!fish && v.stock) open.push(v.trump);
      const known=new Set(open), free=Array.from({length:40},(_,c)=>c).filter(c=>!known.has(c));
      const S={g:game,o:v.o,hand:[v.hand.slice(),v.shown ? v.shown.slice() : free.splice(0,v.other)],pile:v.pile.map(a=>a.slice()),
        first:v.first,turn:v.turn,deck:free};
      if (fish) {
        Object.assign(S,{table:v.table.slice(),scope:v.scope.slice(),sweeps:v.sweeps.map(a=>a.slice()),last:v.last});
        if (v.capture) S.capture=v.capture;
        return S;
      }
      if (v.top!=null && v.top!==v.trump) S.deck.push(v.top);
      if (v.stock) S.deck.unshift(v.trump);
      Object.assign(S,{trump:v.trump,lead:v.lead,trick:v.trick.map(x=>x.slice())});
      if (v.closing) S.closing=v.closing;
      if (v.review) S.review=v.review.slice();
      return S;
    }
     
    function ready(S,v) {
      const {p,c}=v.move, n=S.deck.length;
      if (p && !S.hand[1].includes(c)) trade(S,S.hand[1][Math.floor(Math.random()*S.hand[1].length)],c);
      const put=(at,x)=>{ if (at>=0 && x!=null) trade(S,S.deck[at],x); };
      const mine=v.hand.filter(x=>!S.hand[0].includes(x));
      if (fish) mine.forEach((x,i)=>put(n-1-2*i-(S.first ? 1 : 0),x));
      else {
        put(n-1-(v.lead ? 1 : 0),mine[0]);
        if (v.shown) {
          put(n-1-(v.lead ? 0 : 1),v.shown.find(x=>!S.hand[1].includes(x)));
          put(v.stock-1,v.top);
        }
         
        if (v.review) S.review=v.review.slice(0,-1);
      }
    }
     
    function agree(S,v) {
      return alike(S.hand[0],v.hand) && S.hand[1].length===v.other && S.deck.length===v.stock && same(S.pile,v.pile) &&
        S.turn===v.turn && (!v.shown || alike(S.hand[1],v.shown)) &&
        (fish ? same([S.table,S.scope,S.sweeps,S.last],[v.table,v.scope,v.sweeps,v.last]) : same([S.trump,S.trick,S.lead],[v.trump,v.trick,v.lead]));
    }
     
    const empty=o=>({g:game,o,hand:[[],[]],pile:[[],[]],table:[],trick:[],scope:[0,0],sweeps:[[],[]],last:-1,trump:-1,
      deck:Array.from({length:40},(_,c)=>c),first:0,turn:-1,lead:-1});
    return {fill,ready,agree,empty};
  }

   
   
  function rummy(R) {
    const apart=['no','step','match','wins','done','over','move','hand','other','stock','pots','waiting','shown','waits'];
    const lying=v=>[v.hand,v.pile,v.removed || [],v.bottom ?? [],v.shown || [],v.waits || [],v.table.map(m=>m.cards)].flat(3);
    function fill(v) {
      const open=new Set(lying(v)), free=Array.from({length:110},(_,c)=>c).filter(c=>!open.has(c)), some=n=>free.splice(0,n);
      const S={active:[0,1],log:[],totals:v.match.slice(),hand:[v.hand.slice(),v.shown ? v.shown.slice() : some(v.other)]};
      for (const k of Object.keys(v)) if (!apart.includes(k)) S[k]=structuredClone(v[k]);
      S.o={...R.spec.defaults,...v.o};
      if (v.pots) S.pots=v.pots.map(some);
      if (v.waiting) S.waiting=v.waits ? structuredClone(v.waits) : v.waiting.map(some);
      S.stock=some(v.stock);
      return S;
    }
     
    function after(S,v) {
      const next=fill(v), mine=S.hand[0];
      next.hand[0]=[...mine.filter(c=>v.hand.includes(c)),...v.hand.filter(c=>!mine.includes(c))];
      for (const k of ['completed','retired']) if (S[k]) next[k]=S[k];
      return next;
    }
     
    const empty=rules=>{
       
      const o={...R.spec.defaults,...rules,players:2}, S=R.start(o);
      const n=[S.stock,S.pile,...S.hand,...S.table.map(m=>m.cards),...S.pots || []].reduce((sum,cards)=>sum+cards.length,S.bottom==null ? 0 : 1);
      return {...S,o,active:[0,1],log:[],totals:[0,0],hand:[[],[]],open:[false,false],stock:Array.from({length:n},(_,c)=>c),
        pile:[],table:[],turns:0,phase:'wait',turn:-1,dealer:0,must:-1,bottom:null,...(R.spec.team && {taken:[false,false],waiting:[[],[]],pots:[],stall:0})};
    };
    return {fill,after,empty};
  }

   
   
   
  function follow(table) {
    let shown, newest, queue=[], running=false, onward=false, alone=false;
    const seen=()=>document.hidden ? new Promise(ok=>document.addEventListener('visibilitychange',ok,{once:true})) : null;
    async function pump() {
      if (running) return;
      running=true;
      while (queue.length) {
         
        if (shown?.done && !shown.over && queue[0].no>shown.no && !onward) break;
         
        while (document.hidden) await seen();
         
        if (queue.length>2) { shown=queue.at(-2); table.set(shown); queue=queue.slice(-1); }
        const v=queue.shift();
        if (shown && v.no===shown.no && v.step===shown.step+1) await table.step(v);
        else table.set(v);
        if (v.no!==shown?.no) onward=false;
        shown=v;
      }
      running=false;
    }
    function update(v) {
      newest=v;
      if (!v) {
        if (!alone) table.wait();
        alone=true;
        return;
      }
      alone=false;
      const last=queue.at(-1) || shown;
      if (last && last.no===v.no && last.step===v.step && last.done===v.done) {
        if (running || queue.length) return;
        if (onward && v.done && !v.over) Friends.next();
        else table.free();
        return;
      }
      queue.push(v);
      return pump();
    }
     
    function go() {
      onward=true;
      if (queue.length) pump(); else Friends.next();
    }
    return {update,go,mine:()=>!!newest && !newest.done && newest.turn===0};
  }
  return {duel,rummy,follow};
})();
if (typeof module === 'object') module.exports = FarHand;
const Friends = (() => {
  const $=id=>document.getElementById(id), board=$('board')||$('signs'), lang=Soli.edition;
   
  const cfg=JSON.parse($('cfg').textContent), far=cfg.room;
  Object.assign(cfg,far);
  const {game,t:T,friends,many}=cfg, chess=game==='chess';
  const privateHand=!!far || game==='chinchon';
  const hangman=game==='hangman', scramble=game==='scramble', rps=game==='rps', paper=['tictactoe','seabattle','dots','sos','hangman','scramble'].includes(game), sea=game==='seabattle';
  const [forTwo,sameTwo,rotate,random,make,copy,offline,connected,left,waiting,retry,turnTwo,winsTwo,
    resign,draw,rematch,yes,no,white,black,resigned,again,cancel,declined,undo,share,copied,last,close,invalidInvite]=friends;
   
  const [title=forTwo,same=sameTwo,turnOf=T.toMove||turnTwo,winner=T.wins2||winsTwo,players,player,invite,start,fill,away,stand]=many||T.pairWords||[];
  const paired=game==='scopone';
  const cards=!far && FriendRules.cards(cfg), you=T.you;
  const parques=game==='parques';
  const gaple=game==='domino';
  const dice=paired || gaple || ['backgammon','ludo','parques','yatzy','farkle','shutbox','yut','pachisi','ur','senet'].includes(game);
   
  const sowing=game==='congklak'||game==='oware';
  const sungka=game==='sungka';
  const houses=game==='ninehouses';
  const ownResult=game==='janggi' || houses || game==='shogi' || game==='makruk';
  const pairedShots=game==='carrom'||game==='crokinole';
  const shotGame=pairedShots||game==='billiards';
  const match=parques?cfg.options.filter(o=>o.id==='all'):houses || sungka || game==='backgammon' || shotGame || game==='go' || game==='makruk'?cfg.options:[];
  const [short,leaveLabel,expired,full,clockRunning]=cfg.roomText||[];
  const names={undo,draw:game==='oware'?T.divide:draw,rematch:hangman?T.newWord:rematch,resign,yes,no};
  const sheet=$('hm-end') || $('end');  
  const panel=document.createElement('dialog'), status=document.createElement('div'), actions=document.createElement('div');
  panel.className='rules'; panel.id='friend-panel'; panel.setAttribute('aria-label',title);
  document.body.append(panel);
  status.id='friend-status'; status.setAttribute('role','status'); actions.id='friend-actions';
  const base=location.origin+location.pathname.replace(/^\/embed\//,'/');
  const choiceMode=new URLSearchParams(location.search).get('friend');
  const rotateBoard=!many && !paper && !['go','yut','pachisi','ur','senet','tafl'].includes(game);
  let C,options,apply,r,view,seat,local,auto,live,peer,link,id,key,socket,timeout,reconnect,offset=0;
  let fallback, labels, seatNames, moveLabel, pending=false, confirming=false;
  const localKey='together-'+location.pathname;
  let localSlot=localKey;
  let attempts=0, stable, halted=false, over=false, refused=false;
   
  let parked=false, sent=false;
  function park(on) {
    if (parked===on) return;
    parked=on;
    if (on) options.pause(); else options.resume();
  }
   
  let here=[], taken=[];
   
  let hidden=[], heading, endingDetail;
   
   
  let tape=[], step, beat, shown=0, playing=null;
   
  let edition=lang, guestSeat=false, draftUntil=0, inFlight;
  const group='solicards-seats', ref=guest=>id+(guest?'.guest':'');
   
   
  function seatRecord(guest,value,position) {
    const slot=ref(guest);
    try {
      const seats=JSON.parse(Soli.store.getItem(group)||'{}'), now=Date.now();
      let changed=false;
      for (const k of Object.keys(seats)) if (!(seats[k]?.until>now)) { delete seats[k]; changed=true; }
      if (value) {
        seats[slot]={key:value,until:now+720*3600000,lang:position?.lang};
        const saved=seats[slot+'.draft'];
        if (saved && position && saved.rev!==position.rev) delete seats[slot+'.draft'];
      }
      if (value===null) { delete seats[slot]; delete seats[slot+'.draft']; }
      if (changed || value!==undefined) {
        Soli.store.setItem(group,JSON.stringify(seats));
        Soli.expireSeats?.(group);
      }
      if (value===undefined && !seats[slot]) {
        const old=sessionStorage.getItem('seat-'+slot);
        if (old) sessionStorage.removeItem('seat-'+slot);
        if (/^[a-f0-9]{32}$/.test(old)) return {key:old};
      }
      return seats[slot];
    } catch {}
  }
   
   
  function draft(values) {
    if (!r || local || !id || !(draftUntil>Date.now())) return [];
    try {
      const seats=JSON.parse(Soli.store.getItem(group)||'{}'), slot=ref(guestSeat), name=slot+'.draft';
      if (seats[slot]?.key!==key) return [];
      const saved=seats[name], hand=r.table?.hand || r.deal?.hand[seat];
      if (values===undefined) {
        if (!saved || saved.rev!==r.rev || !Array.isArray(saved.items) || saved.until<=Date.now()) return [];
        return hand?saved.items.map(i=>hand[i]).filter(Number.isInteger):saved.items;
      }
      if (!values.length && !saved) return [];
      if (values.length) seats[name]={rev:r.rev,until:draftUntil,items:hand?values.map(c=>hand.indexOf(c)):values};
      else delete seats[name];
      Soli.store.setItem(group,JSON.stringify(seats));
      Soli.expireSeats?.(group);
    } catch {}
    return [];
  }
  const turn=()=>tape.length?step.turn:r.turn;
  const me=()=>view.sides[local?turn():seat], facing=(on=turn())=>view.sides[local&&auto?on:seat];
  const name=p=>labels[view.sides.indexOf(p)];
   
  const rest=()=>dice && !tape.length && r.end==null && view.s.result;
  const myTurn=()=>local || (sungka && view.s.pair ? !r.ready[seat] : seat===r.turn);
  const mayPlay=()=>!!r?.since && live && !pending && !tape.length && r.end==null && !rest() && myTurn();
  const count=()=>paired?4:pairedShots && +$('friend-family')?.value>=2?4:gaple?4:+$('friend-count')?.value||2;
   
  const land=()=>game==='checkers' && !options.big && options.variant && cfg.options.find(o=>o.id==='variant')?.sets?.[options.variant] || undefined;
  const config=()=>far?{game,lang,options:options.rules()}:privateHand?{game,lang}:rps?{game,lang,options:{target:+$('mode').value}}:({game,lang,
    options:{...options,...(land() && {set:land()}),...(many && {players:count(),level:+$('opt').value}),
      ...Object.fromEntries(match.map(o=>[o.id,o.values[$('friend-'+o.id)?.value]??options[o.id]??o.def]))},
    minutes:+$('friend-time')?.value||0,
    host:hangman || !$('friend-side')?0:$('friend-side').value==='?'?Math.floor(Math.random()*count()):+$('friend-side').value});
  const btn=(k,label=names[k])=>'<button type="button" data-f="'+k+'">'+label+'</button>';
  const question=s=>lang==='es'?'¿'+s+'?':s+(lang==='ar'?'؟':lang==='el'?';':lang==='fr'?' ?':/^(zh|ja)/.test(lang)?'？':'?');
  const choice=(id,label,values,names,pick)=>'<label class="opt">'+label+'<select id="'+id+'">'+
    values.map((v,i)=>'<option value="'+v+'"'+(v===pick?' selected':'')+'>'+names[i]+'</option>').join('')+'</select></label>';
  function show(html) {
    panel.innerHTML='<h2>'+title+'</h2>'+html+btn('close',close);
    if (!panel.open) panel.showModal();
    else panel.querySelector('input,select,button:enabled')?.focus();
  }
   
  function put(el,html) {
    if (el.html!==html) el.innerHTML=el.html=html;
  }
  function unavailable() {
    if (far && $('friend-url')) return show('<p role="status">'+offline+'</p>');
    if (!$('make-link')) return;
    $('make-link').outerHTML='<p role="status">'+offline+'</p>';
    const alternative=panel.querySelector('.friend-local');
    if (alternative) alternative.hidden=false;
  }
  const sides=all=>choice('friend-side',T.side||(cards?you:T.you),[...all.keys(),'?'],[...all,random]);
  const shared='solicards-parques-'+lang+'-family';
  function savedFamily() {
    try { return JSON.parse(Soli.store.getItem(shared)); } catch {}
  }
  function preview(all) {
    return '<p><strong>'+T.tables[+all]+'</strong></p><p>'+T.differences[+all]+'</p>';
  }
  const possible=()=>window.WebSocket && window.fetch && window.AbortController && !location.hostname.endsWith('github.io');
  function setup(problem) {
    if (far) {
       
      park(true);
      sent=false;
      invitation();
      return possible() ? create() : unavailable();
    }
    const n=many?Math.max(2,options.players):2;
    if (privateHand) {
      options.pause();
      show('<p>'+T.linkRules+'</p><p>'+T.parked+'</p><button class="done" id="make-link" data-f="create" disabled>'+make+'</button>');
    } else if (gaple) show('<p>'+T.inviteGaple+' · '+(options.passing?T.pass:T.discard)+'</p>'+sides(seatNames(4))+
      '<button class="done" id="make-link" data-f="create" disabled>'+make+'</button>');
    else if (rps) show('<button class="done" id="make-link" data-f="create" disabled>'+make+'</button>');
    else {
      const counts=cards && options.pack!==24 ? [2,3,4,5,6] : [2,3,4];
      show((many && !paired?choice('friend-count',players,counts,counts,n):'')+(hangman?'':sides(T.starters||seatNames(n)))+
      match.map(o=>choice('friend-'+o.id,o.label,[...o.values.keys()],o.names,o.values.indexOf(options[o.id]))).join('')+
      (parques?'<section id="friend-table">'+preview(options.all)+'</section>'+
        (savedFamily()?.r?.end==null && savedFamily()?.r?.since?btn('resume','Retomar en este celular'):''):'')+
      (chess?choice('friend-time',T.clock,[0,5,10,15],[T.none,5,10,15].map(n=>n+(n>0?' '+(T.minute||'min'):''))):'')+
      '<button class="done" id="make-link" data-f="create" disabled>'+make+'</button>'+
      (paired?'<p>'+T.pairs+'</p>':'<section class="friend-local"'+(inviting?' hidden':'')+'>'+btn('local',same)+
      (rotateBoard?'<label class="opt"><input id="friend-flip" type="checkbox" checked>'+rotate+'</label>':'')+'</section>'));
    }
    if (pairedShots) {
      const mode=$('friend-family');
      mode.onchange=()=>{ $('friend-side').closest('label').outerHTML=sides(seatNames(count())); };
      if (count()===4) mode.onchange();
    }
    if (parques) $('friend-all').onchange=e=>{ $('friend-table').innerHTML=preview(+e.target.value); };
    if (many && !paired && !gaple) $('friend-count').onchange=()=>{ $('friend-side').closest('label').outerHTML=sides(seatNames(count())); };
    if (problem) {
      const note=document.createElement('p');
      note.setAttribute('role','status');
      note.textContent=problem;
      panel.querySelector('h2')?.after(note);
    }
    if (chess) {
      const time=$('friend-time'), note=document.createElement('small');
      note.textContent=clockRunning;
      time.closest('label').after(note);
      time.onchange=()=>{ note.hidden=!+time.value; };
      time.onchange();
    }
    if (!possible()) return unavailable();
    const button=$('make-link');
     
    const ask=more=>fetch('/api/room',{cache:'no-store',signal:Soli.roomTimeout(4500)}).then(res=>{
      if (button!==$('make-link')) return;
      if (res.status!==204) unavailable();
      else button.disabled=false;
    }).catch(()=>{ if (button===$('make-link')) more ? ask(false) : unavailable(); });
    ask(true);
  }
  async function create() {
    const find=()=>$(far?'friend-url':'make-link'), button=find();
    if (!button || button.disabled) return;
    if (!far) button.disabled=true;
    try {
      const res=await fetch('/api/room',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify(config()),signal:Soli.roomTimeout(6000)});
      if (!res.ok) throw Error();
      const data=await res.json();
      if (!panel.open || local || button!==find()) return;
      id=data.id; key=data.key; edition=lang; inFlight=null; seatRecord(false,key); attempts=0; over=false;
      connect();
    } catch { if (button===find()) unavailable(); }
  }
  const table=()=>players+': '+taken.filter(Boolean).length+'\u00a0/\u00a0'+taken.length;
   
  const canStart=()=>!pairedShots && live && !r.since && here.filter(Boolean).length>1;
  function lobby() {
    if ($('friend-lobby')) put($('friend-lobby'),'<p><b>'+table()+'</b><small>'+(pairedShots?T.pairs:fill)+'</small></p>'+(canStart()?btn('start',start):''));
  }
  function invitation() {
    if (far) {
       
      if (!panel.open || !$('friend-url')) show('<p>'+far.send[0]+'</p><input readonly dir="ltr" id="friend-url" aria-label="'+make+'">'+
        '<div>'+btn('copy',copy)+(navigator.share?btn('share',share):'')+'</div>');
      const field=$('friend-url');
      field.value=link||'';
      field.onclick=()=>{ field.select(); sent=!!link; };
      for (const b of panel.querySelectorAll('[data-f=copy],[data-f=share]')) b.disabled=!link;
      return;
    }
    const group=taken.length>2;
    show((parques?preview(r.options.all):'')+(privateHand?'<p>'+T.linkRules+'</p>':'')+'<p>'+(privateHand?T.sendLink:group?invite:waiting)+'</p>'+(chess && r.minutes?'<small>'+clockRunning+'</small>':'')+'<input readonly dir="ltr" id="friend-url" aria-label="'+make+'">'+
      '<div>'+btn('copy',copy)+(navigator.share?btn('share',share):'')+'</div>'+(group?'<div id="friend-lobby"></div>':''));
    $('friend-url').value=link;
    $('friend-url').onclick=e=>e.target.select();
    lobby();
  }
   
  function callOff() {
    if (r && (r.since || sent)) return;
    if (r && live) send('cancel');
    const back=inviting && history.length>1 && document.referrer.startsWith(location.origin+'/');
    inviting=false;
    leaveHand();
    if (back) history.back();
  }
  function cancelJoin() {
    if (cards && r && !r.since && seat===r.host) send('cancel');  
    if (far) return callOff();
    if (inviting && !r?.since) {
      inviting=false;
      stop();
      id=null;
      if (history.length>1 && document.referrer.startsWith(location.origin+'/')) {
        asked=null;
        return history.back();
      }
      if (r) return location.replace(location.pathname);
    }
    if (cards && r && !r.since) {
      stop();
      return location.replace(location.pathname);
    }
    if (r) return;
    stop();
    id=null;
    if (location.hash.startsWith('#room=')) history.replaceState(null,'',location.pathname);
    if (fallback) { board.inert=false; fallback(); fallback=null; }
  }
  panel.oncancel=cancelJoin;
   
  let asked, inviting=false;
  panel.onclose=()=>{
    if (r) Soli.show(true);
    else if (!far) {
      if (privateHand) options.resume();
      if (asked) history.replaceState(null,'',location.pathname);
    }
  };
  panel.onclick=async e=>{
    const b=e.target.closest('button');
    if (e.target===panel) { cancelJoin(); return panel.close(); }
    if (!b) return;
    switch(b.dataset.f) {
      case 'create': return create();
      case 'start': return send('start');
      case 'copy':
        $('friend-url').select();
        sent=true;
        try { await navigator.clipboard.writeText(link); b.textContent=copied; }
        catch { if (document.execCommand('copy')) b.textContent=copied; }
        return;
      case 'share': sent=true; return navigator.share({url:link}).catch(()=>{});
      case 'join': return connect();
      case 'resume': return location.replace(location.pathname+'?familia#together');
      case 'local': return startLocal();
      case 'retry': attempts=0; connect(); return;
      case 'close': panel.close(); cancelJoin();
    }
  };
  function startLocal() {
    if (cards) {
      const n=count();
      cancelJoin();
      panel.close();
      return C.share(n);
    }
    stop(); over=halted=refused=inviting=false; link=fallback=null; local=live=true; auto=$('friend-flip')?.checked??rotateBoard; hidden=[];
    Soli.round?.();
    r=FriendRules.create(config(),Date.now()); FriendRules.begin(C,r,Date.now()); seat=r.host;
    history.replaceState({two:localSlot!==localKey},'',location.pathname+'#together');
    panel.close(); render();
  }
  let idle, pong;
  function watch(ws) {
    clearTimeout(idle);
    clearTimeout(pong);
    idle=setTimeout(()=>{
      if (socket!==ws) return;
      if (document.hidden || ws.readyState!==1) return watch(ws);
      ws.send('ping');
      pong=setTimeout(()=>{
        if (socket!==ws) return;
        stop();
        reconnect=setTimeout(connect,100);
        refresh();
      },7000);
    },25000);
  }
  function stop() {
    clearTimeout(idle); clearTimeout(pong);
    clearTimeout(timeout); clearTimeout(reconnect); clearTimeout(stable);
    const old=socket;
    socket=null; live=pending=false;
    old?.close();
  }
  function leaveHand() {
    stop();
    id=r=link=inFlight=null;
    history.replaceState(null,'',location.pathname+(far?'':location.search));
    if (panel.open) panel.close();
    actions.remove();
    document.body.classList.remove('with-friend');
    delete board.dataset.friend;
    delete board.dataset.peer;
    board.inert=false;
    if (!far) return options.resume();
    status.remove();
    document.body.classList.remove('far-hand');
    Object.assign($('new'),solitary);
    park(false);
  }
  function fail(final=false,problem=final?invalidInvite:offline) {
    stop();
    over=final;
    if (over) {
      inFlight=null;
      if (problem===expired || problem===full) seatRecord(location.hash.includes('.'),null);
      id=null;
      if (far) {
         
        if (r) leaveHand();
        else history.replaceState(null,'',location.pathname);
        park(true);
        return show('<p role="status">'+problem+'</p>');
      }
      if (privateHand) {
        leaveHand();
        fallback=null;
        return show('<p role="status">'+T.linkGone+'</p>');
      }
       
      if (r) return location.replace(location.pathname+(problem===expired?'?friend=expired':'?friend'));
      history.replaceState(null,'',location.pathname);
    }
    halted=true;
    if (r) {
      if (panel.open) panel.close();
      return refresh();
    }
    if (!over) return show('<p>'+offline+'</p>'+btn('retry',again));
     
    setup(problem);
  }
  function connect() {
    stop();
    halted=false;
    let ws;
     
    try { ws=socket=new WebSocket(location.origin.replace(/^http/,'ws')+'/api/room/'+id,[key,game+'.'+edition].flat()); }
    catch { return fail(); }
    timeout=setTimeout(()=>ws.onclose({code:1006}),8000);
    ws.onmessage=e=>{
      if (ws!==socket) return;
      watch(ws);
      if (e.data==='pong') return;
      clearTimeout(timeout);
      let data;
      try { data=JSON.parse(e.data); } catch { return fail(); }
      if (data?.r?.game!==game || data.r.lang!==edition) return fail(true);
      if (privateHand) {
        if (data.r.version!==1 || !!data.r.since!==!!data.r.table) return fail(true);
      } else if (!Array.isArray(data.r.moves)) return fail(true);
      else if (!r || r.rev!==data.r.rev) {
        try { FriendRules.replay(C,data.r); }
        catch { return fail(true); }
      }
      if (!live) stable=setTimeout(()=>{ attempts=0; },30000);
      key=data.key;
      guestSeat=!!data.guest;
      draftUntil=(data.expires??data.r.expires)-data.now+Date.now();
      seatRecord(guestSeat,key,data.r);
       
      const next=data.r;
      if (!r) {
        const moves=next.moves?.length;
         
        const played=next.ply || next.table?.step || next.table?.moves || next.ready?.[data.seat] ||
          (dice ? moves>1 : moves && (moves>1 || next.turn!==data.seat || rps));
        Soli.round?.(played);
        if (played && next.end==null && !dice && !privateHand) Soli.moved?.();
      } else if (r.end!=null && next.end==null || r.no!==next.no ||
                 r.table?.no!==next.table?.no || r.table?.result && !next.table?.result) Soli.round?.();
      if (data.accepted) Soli.played();
      const hash='#room='+id+(data.guest?'.guest':'');
      if (location.hash!==hash) {
        const query=privateHand && new URLSearchParams(location.search).has('daily')?location.search:'';
        history.replaceState(null,'',location.pathname+query+hash);
      }
      fallback=null;
      const first=!r, opened=!first && !r.since && data.r.since;
       
      const unchanged=r && (live || dice) && r.rev===data.r.rev && r.since===data.r.since && !pending;
      if (!privateHand && (!r || r.rev!==data.r.rev))
        refused=r?.offer && r.offer.seat===seat && !pending && !data.r.offer &&
          r.moves.length===data.r.moves.length && r.end===data.r.end;
       
       
      const resend=!live && inFlight && inFlight.rev===data.r.rev && seat===data.seat ? inFlight : null;
      inFlight=null;
      const asked=pending;
      r=data.r; seat=data.seat; peer=data.peer; live=true; pending=false;
      if (r.since) inviting=false;
      here=data.here||[]; taken=data.taken||[];
      if (sea) { hidden=data.fleets||[]; if (data.own) hidden[seat]=data.own; }
      offset=data.now-Date.now();
      link=data.invite?base+(parques?'?mesa='+Number(r.options.all):'')+'#room='+id+'.'+data.invite:null;
      if (first && link && !r.since) invitation();
      if ((!link || opened || first && r.since) && panel.open) panel.close();
      if ((first && r.since || chess && opened) && matchMedia('(pointer:coarse)').matches)
        requestAnimationFrame(()=>Soli.show(true));
      if (resend) return send(resend.kind,resend.move);
      if (!unchanged) return render(asked);
      if (!cards && r.crew && !pairedShots && !tape.length) apply();
      refresh();
    };
    ws.onclose=e=>{
      if (ws!==socket) return;
      stop();
      if (e.code===4001) return fail(true);
      if (e.code===4004) {
        const language=/^Language ([a-zA-Z-]+)$/.exec(e.reason)?.[1];
        const page=language && document.querySelector('link[hreflang="'+language+'"]');
        if (page && game==='go' && ['vi','th'].includes(lang) && ['vi','th'].includes(language) && edition!==language) {
          edition=language;
          return connect();
        }
        if (page) return location.replace(new URL(page.href).pathname+location.hash);
        return fail(true,e.reason==='Full'?full:e.reason==='Expired'?expired:offline);
      }
       
      if (e.code===4008) return fail();
      if (attempts>=3) {
        fail();
         
        if (id && !document.hidden) reconnect=setTimeout(connect,30000);
        return;
      }
      reconnect=setTimeout(connect,1800*2**attempts++);
      if (r) refresh();
    };
  }
  function send(kind,move) {
    if (!live || pending) return;
    const a={kind,move,rev:r.rev};
    if (local) {
       
      if (FriendRules.change(C,r,sea && !r.ready.every(Boolean)?+r.ready[0]:r.turn,a,Date.now(),true,{hidden})) {
        if (kind==='rematch' || kind==='next') Soli.round?.();
        if (['move','roll','place'].includes(kind)) Soli.played();
        render();
      }
    } else if (socket.readyState===1) {
      if (['move','roll','place','next'].includes(kind)) inFlight=a;
      pending=kind!=='sync'; socket.send(JSON.stringify(a));
      if (!hangman && !far && (kind==='move' || kind==='roll')) board.inert=true;
      clearTimeout(timeout);
      const ws=socket;
      timeout=setTimeout(()=>ws.onclose({code:1006}),7000);
    }
  }
  function play(m) {
    if (!r) return false;
    if (sungka) { if (mayPlay()) send('move',m); return true; }
    if (far) {
       
      if (!live || pending || r.table?.turn!==0 || r.table.done) return false;
      send('move',m);
      return true;
    }
    if (privateHand) {
      if (r.table?.turn===0 && !r.table.result) send('move',m);
      return true;
    }
    if (rps) { if (!board.inert) send('move',m); return true; }
    if (pairedShots && !mayPlay()) return true;
    if (game==='janggi' && C.wing(m)) {
      if (r.since && r.end==null && (local || C.wing(m)===1-2*seat) && FriendRules.replay(C,r).advance(m)) send('move',m);
      return true;
    }
    if ((dice || cards) ? mayPlay() : (local || seat===r.turn) && r.end==null && r.since && (hangman || FriendRules.replay(C,r).advance(m))) send('move',m);
    return true;
  }
   
  function record(asked) {
    const fresh=playing!==r.no;
    if (fresh) {
      clearTimeout(beat); beat=0;
      tape=[]; shown=playing===null?r.moves.length:0;
      playing=r.no;
    }
    const before=tape.length;
    view=FriendRules.replay(C,r,(s,f)=>{
       
      if (f.k>=shown && (f.last || game==='ludo' || s.bust || s.stuck || !local && f.by!==seat)) tape.push({...f,s:structuredClone(s)});
    });
    const news=tape.length>before;
    shown=r.moves.length;
     
    if (document.hidden || tape.length>40) tape=tape.slice(-1);
    if (news) { if (!beat) next(); }
     
    else if (!tape.length) apply(fresh || asked || r.end!=null ? structuredClone(view.s) : undefined);
  }
  function next() {
    beat=0;
    step=tape.shift();
    if (!step) return refresh();
    const wait=apply(step.s,step);
    refresh();
    if (tape.length) beat=setTimeout(next,Computer.delay(wait));
  }
  function leave() {
    stop();
    history.replaceState(null,'',location.pathname);
    location.reload();
  }
  function render(asked) {
    if (rps || privateHand) return refresh();
    if (dice || cards || pairedShots) labels=seatNames(r.options.players||2);
    if (local) { seat=r.host; offset=0; }
    if (dice) record(asked);
    else view=FriendRules.replay(C,r);
    if (local && parques && localSlot===localKey) try { Soli.store.setItem(shared,JSON.stringify({r})); } catch {}
    else if (game==='checkers') labels=view.sides[0]<0?[black,white]:[white,black];
    if (local && !hangman) try { sessionStorage.setItem(localSlot,JSON.stringify({r,auto,hidden})); } catch {}
    document.body.classList.add('with-friend');
    if (!chess && !hangman && !scramble) Computer.reset();
    if (!hangman && !ownResult && r.end==null && !rest()) EndShow.reset();
    if (!$('seeResult')) { if (!hangman && !scramble) sheet.hidden=true; board.closest('.desk').inert=false; }
    $('new').onclick=()=>{
      if (r.end!=null && !r.offer) return send('rematch');
      if (r.end==null && (r.ply || r.moves.length)) Soli.confirmNew(T,leave);
      else leave();
    };
    if (cards) {
      board.before(status);
      if (r.end==null) board.after(actions);
      else sheet.append(actions);
      apply(view.s,r,seat);
      return refresh();
    }
    const animation=!dice && apply(view.s,r,hidden);
    if (game==='mancala'||game==='mill'||game==='morabaraba'||game==='star'||game==='gomoku'||game==='reversi')
      board.classList.toggle('friend-flip',facing()===view.sides[1]);
    if (chess) { $('notice').before(status); $('notice').after(actions); }
    else { board.before(status); (game==='backgammon'?$('scoreline'):board).after(actions); }
     
    confirming=confirming && dice && r.end==null;
    if ((shotGame || houses || sungka || sowing) && animation) {
      const showing=view;
      if (houses || sungka || sowing) {
        put(status,houses || sungka?'':'<strong>'+turnOf.replace('{}',labels[view.s.last.p])+'</strong>');
        actions.inert=true;
      }
      animation.then(()=>{ if(view===showing) refresh(); });
    } else refresh();
  }
   
  function explainEnd(s,end,reason) {
    if (hangman) return s.cells?endingDetail(s):'';
    if (shotGame || (sungka || sowing) && s.winner!=null || gaple && s.result) return endingDetail(s).line;
    if (s.result && endingDetail) return endingDetail(s);
    if (reason) return reason;
    if (s.result?.why) return T[s.result.why];
    switch (game) {
      case 'yut': case 'pachisi': case 'ur': case 'senet': return s.winner==null?'':endingDetail(s);
      case 'parques': case 'ludo': return s.over ? T.ending.home : '';
      case 'yatzy': return s.instant!=null ? T.instant : s.sheets.map(x=>C.total(s.r,x)).join(' : ');
      case 'farkle': return s.scores.map(n=>n.toLocaleString(document.documentElement.lang)).join(' : ');
      case 'shutbox': return s.shut!=null ? '' : s.done.map(d=>d.rest).join(' : ');
      case 'seabattle': return s.winner ? T.ending.sunk : '';
      case 'star': return s.winner!=null ? T.ending.camp : '';
      case 'mancala': return s.variant===1 ? T.emptyRow : s.b[6]+' : '+s.b[13];
      case 'reversi': return C.count(s).slice(1).join(' : ');
      case 'mill': case 'morabaraba': case 'tafl':
        return T.ending[C.why(s)] || '';
      case 'checkers':
        if (end<0) {
          if (s.id==='es' && s.limit===24) return T.forzosa;
          const why=C.drawReason(s);
          return why==='fiveMoves' ? T.fiveMoves : T.ending[why] || '';
        }
        return s.b.some(v=>v*s.turn>0) ? T.ending.blocked : T.ending.captured;
      case 'gomoku':
      case 'tictactoe':
        if (!s.line.length) return '';
        return T.ending.row.replace('{}',game==='tictactoe' && s.kind!==9 ? C.lines[s.kind][0].length : s.line.length);
      default: return s.score?.join(' : ') || '';
    }
  }
   
  function refreshHand() {
    const {table,offer}=r, done=!!table?.result;
    const pause=halted?offline:!live?retry:!table?waiting:'';
    document.body.classList.add('with-friend');
    board.inert=false;
    board.dataset.peer=peer?'here':'away';
    board.dataset.friend=done?'end':pause?'wait':table.turn===0?'me':'other';
    apply(table,pause,r.rev,!peer && table?left:'');
    if (done) $('endgo').before(actions);
    else board.after(actions);
    put(actions,halted?btn('retry',again):link?btn('link',share):!done?'':pause?'<span>'+pause+'</span>':
      !offer?btn('rematch'):offer.seat===seat?rematch+'… '+btn('no',cancel):question(rematch)+' '+btn('yes')+btn('no'));
  }
   
  let solitary;
  function refreshTable() {
    const {table,offer}=r, out=$('new'), done=!!table?.over;
    document.body.classList.add('with-friend','far-hand');
    if (!status.isConnected) {
      solitary={textContent:out.textContent,onclick:out.onclick};
      out.before(status);
      out.textContent=leaveLabel;
      out.onclick=()=>{
        if (!r.since) { sent=false; callOff(); }
        else if (r.table.over) leave();
        else Soli.confirmNew({...T,sure:far.send[2],neu:leaveLabel},leave);
      };
    }
    const word=halted?offline:!live?retry:!r.since?waiting:peer?connected:left;
    put(status,'<span class="'+(live && peer?'online':'away')+(halted?' spoken-only':'')+'">'+word+'</span>');
    if (halted) status.after(actions);
    else if (done) $('endgo').before(actions);
    else board.after(actions);
    put(actions,halted?btn('retry',again):!live?'':link?btn('link',share):!done?'':
      !offer?btn('rematch'):offer.seat===seat?rematch+'… '+btn('no',cancel):question(rematch)+' '+btn('yes')+btn('no'));
    apply(table);
  }
  function refresh() {
    if (far) return refreshTable();
    if (houses || sungka || sowing) {
      if (board.dataset.turn==='sow') return;
      actions.inert=false;
    }
    if (privateHand) return refreshHand();
    if (rps) {
      board.inert=!live || !r.since || r.ready[seat] || r.end!=null || pending;
      const message=!live?retry:!r.since?waiting:!peer?left:r.ready[seat]?waiting:connected;
      put(actions,halted?btn('retry',again):!live?'':link?btn('link',share):
        r.end==null?'':!r.offer?btn('rematch'):r.offer.seat===seat?rematch+'… '+btn('no',cancel):
        question(rematch)+' '+btn('yes')+btn('no'));
      if (r.end!=null) Soli.told?.(!local && r.end===seat);
      apply(r,seat,message);
      return;
    }
     
    const busy=tape.length>0, {end}=busy?{}:r, s=busy?step.s:view.s, on=turn();
    const done=end!=null, can=live && !!r.since, between=rest(), crew=r.crew, n=view.sides.length;
    if (done && r.reason==='resign') Soli.round?.();
    else if (done || between) Soli.told?.(!local && (done ? end : between.p)===(paired ? seat%2 : seat));
    $('new').textContent=done && !r.offer?names.rematch:leaveLabel;
    const mine=(dice || cards)?mayPlay():!done && can && myTurn();
     
    board.inert=!paired && (dice || cards || scramble) && !mine && !(done && ['pachisi','ur','senet'].includes(game));
    board.dataset.ply=busy?step.k+1:(r.basePly||0)+(r.ply ?? r.moves.length);
    board.dataset.friend=done?'end':between?'next':!can?'wait':mine?'me':'other';
    const field=!dice && board.querySelector('.ch-play,.grid,.field,.tray,.squares,.wood');
    if (field) field.inert=!mine;
    const gone=crew ? view.sides.filter(p=>p!==seat && taken[p] && !here[p] && crew[p]!==1) : [];
    const presence=local?'':halted?offline:!live?retry:crew && n>2?gone.map(p=>away.replace('{}',labels[p])).join(' · '):
      peer?connected:r.since?left:waiting;
    if (cards) {
      const offer=r.offer, voted=offer?.yes?.includes(seat);
      const note=halted?offline:!live?retry:!r.since?waiting:presence===connected?'':presence;
      const turn=r.since && !done ? turnOf.replace('{}','№'+(on+1)) : '';
      put(status,[turn,you+' · №'+(seat+1),note,refused?declined:''].filter(Boolean).map(x=>'<span>'+x+'</span>').join(''));
      put(actions,halted?btn('retry',again):!live?'':done?
        (!offer?btn('rematch'):voted?rematch+'… '+btn('no',cancel):question(rematch)+' '+btn('yes')+btn('no')):
        (link?btn('link',share):'')+(!r.since && canStart()?btn('start',start):
          r.since && gone.includes(on) && !crew[on]?btn('stand',stand):''));
      lobby();
      return;
    }
    const doubles=pairedShots && n===4;
    const won=p=>p<0?T.draw:paired?p===seat%2?T.won:T.lost:winner.replace('{}',labels[p]);
    const gaveUp=hangman && done && r.reason==='resign';
    const headline=gaveUp?resigned:heading?.(r,{seat,local,done,can})??(done?won(end):between?won(between.p):(dice || doubles) && !r.since?n>2?table():waiting:turnOf.replace('{}',labels[on]));
    const loser=doubles?r.resigned:crew?crew.findIndex((c,p)=>c!==1 && p!==end):1-end;
    const points=r.options.target>1 && (between || done && view.s.result)?.points;
    if (game==='shogi') names.draw=C.impasse(s)?T.count:draw;
    const quitter=!sea ? labels[loser] : local ? T.player.replace('{}',loser===r.host?1:2) : loser===seat?T.you:T.friend;
    const reason=paired && r.reason==='resign'?resigned:gaveUp?'':done && r.reason==='resign'?quitter+' · '+resigned:points?'+'+points:done?T[r.reason]:'';
    const lastMove=dice?moveLabel(s):r.moves.length?moveLabel(view.s,r.moves.at(-1)):'';
    const disconnected=!local && !live && !done && !between;
    board.classList.toggle('disconnected',disconnected);
     
    const offer=r.offer, asked=offer && (offer.yes?.includes(seat) || offer.seat===seat);
    const prompt=disconnected?'':confirming?question(resign):offer&&!asked?question(offer.kind==='draw' && game!=='shogi' && game!=='oware'?T.draw:names[offer.kind]):'';
    const inlineWinner=game==='tictactoe' && done && !reason;
    status.hidden=inlineWinner && local && !offer;
    put(status,(inlineWinner || hangman && !disconnected && (done || !headline)?'':'<strong>'+(disconnected ? presence : headline)+'</strong>')+(reason?'<span>'+reason+'</span>':'')+
      (local?'':(sea || hangman?'':'<span>'+T.you+' · '+labels[seat]+(crew?.[seat]===1?' · '+resigned:'')+'</span>')+
        (!disconnected && presence && presence!==headline?'<span class="'+(live&&peer&&!gone.length?'online':'away')+'">'+presence+'</span>':''))+
      (chess && r.minutes && !done && !local && (!live || !peer) && r.since?'<span class="clock-running">'+clockRunning+'</span>':'')+
      (lastMove?'<span>'+last+' <b dir="ltr">'+lastMove+'</b></span>':'')+
      (refused?'<span>'+declined+'</span>':'')+
      (prompt?'<span class="spoken-only">'+prompt+'</span>':''));
     
    const absent=!doubles && can && !busy && !done && crew?.[r.turn]===0 && gone.includes(r.turn);
    const focused=actions.contains(document.activeElement) && document.activeElement.dataset.f;
    put(actions,halted?btn('retry',again):disconnected?'<span>'+retry+'</span>':(link?btn('link',share):'')+
      (!can?n>2 && canStart()?btn('start',start)+'<small>'+fill+'</small>':'':confirming?
      question(resign)+' '+btn('confirm',yes)+btn('cancel',no):offer?
      (asked?names[offer.kind]+'… '+btn('no',cancel):
        question(offer.kind==='draw' && game!=='shogi' && game!=='oware'?T.draw:names[offer.kind])+' '+btn('yes')+btn('no')):
      done?btn('rematch')+btn('leave',leaveLabel):(between?btn('next',T.nextGame):'')+(absent?btn('stand',stand):'')+
        (!dice && !sea && !hangman && !scramble && !sungka && game!=='billiards' && r.moves.length?btn('undo',T.cancel):'')+((!local||game==='oware'||game==='shogi'&&C.impasse(s))&&!dice&&!paper&&game!=='go'&&game!=='star' || game==='pachisi'&&can&&!busy&&C.mayDraw(s,on)&&(local||on===seat)?btn('draw'):'')+
        (crew && (crew[seat]===1 || local && n>2)?'':btn('resign'))));
    if ((game==='janggi' || game==='makruk') && $('undo')) {
      const undoMove=actions.querySelector('[data-f=undo]');
      $('undo').disabled=!undoMove;
      $('undo').onclick=()=>undoMove?.click();
    }
    if (focused && document.activeElement===document.body) actions.querySelector('[data-f="'+focused+'"]')?.focus({preventScroll:true});
    if (hangman) {
       
      sheet.hidden=!done;
      $('endgo').hidden=true;
      $('endh').textContent=done?headline:'';
      if (done && actions.parentNode!==sheet) sheet.append(actions);
    } else if (game==='go') {
       
      sheet.hidden=true;
    } else if (!ownResult && (done || between)) {
       
      const inline=paper || game==='gomoku' || game==='reversi';
      const detail=paired?reason:explainEnd(s,end,reason);
      $('endh').textContent=headline;
      if (paper && detail) $('endh').append(Object.assign(document.createElement('small'),{textContent:detail}));
      if (gaple && s.result) $('endb').innerHTML=endingDetail(s).table;
      else if (paired) $('endb').innerHTML=endingDetail(s).table;
      else if (shotGame || sowing && s.winner!=null) $('endb').innerHTML=endingDetail(s).table;
      else if ($('endb')) $('endb').textContent=[detail,!['pachisi','ur','senet'].includes(game) && lastMove].filter(Boolean).join(' · ');
      const line=sungka && detail?detail:[headline,detail].filter(Boolean).join(' · ');
      $('endgo').hidden=true;
      sheet.querySelector('.fan,.xqMedal')?.remove();
      sheet.append(actions);
      if (paired) CardReview.show(T,endingDetail(s).line || line,(done?end:between.p)===seat%2,'',!done);
      else EndShow.review(T,line,{inline,panel:sheet,plain:scramble,direct:game==='tictactoe' && end!==seat,won:pairedShots?false:(done?end:between.p)===seat,short:!done,anchor:chess?status:['pachisi','ur','senet'].includes(game)?board.querySelector('.pcHand,.urHand,.snHand'):inline && !scramble?board.querySelector('.tell,.status'):board});
    } else if (!ownResult) {
      EndShow.reset();
      $('endgo').hidden=false;
    }
    lobby();
  }
  actions.onclick=e=>{
    const k=e.target.closest('button[data-f]')?.dataset.f;
    if (!k) return;
    if (k==='retry') { attempts=0; connect(); refresh(); return; }
    if (k==='leave') return leave();
    if (k==='link') {
      if (!far) return invitation();
      sent=true;
      return navigator.share ? navigator.share({url:link}).catch(()=>{}) : invitation();
    }
    if (game==='oware' && local && k==='draw') {
      Soli.confirmNew({sure:T.agree,keep:T.keep,neu:T.divide},()=>send(k));
      return;
    }
    if (game==='shogi' && local && k==='draw') {
      const count=C.impasse(view.s);
      if (count) Soli.confirmNew({sure:question(T.count+' '+count.totals.join(' / ')),keep:T.keep,neu:T.count},()=>send(k));
      return;
    }
     
    if (game==='pachisi' && local && k==='draw') return Soli.confirmNew({sure:question(T.draw),keep:T.keep,neu:T.draw},()=>send(k));
    confirming=k==='resign';
    if (confirming || k==='cancel') {
      refresh();
      actions.querySelector('[data-f="'+(confirming?'cancel':'resign')+'"]')?.focus({preventScroll:true});
      return;
    }
    send(k==='confirm'?'resign':k,k==='stand'?r.turn:undefined);
  };
   
  function badge(p) {
    if (local || !r.crew || p===seat) return '';
    if (r.crew[p]) return '<svg class="seat-cpu" viewBox="0 0 24 24" role="img" aria-label="'+T.cpu+'"><path d="M3 4h18v12H3zM9 20h6M12 16v4"/></svg>';
    return taken[p]?'<i class="seat-dot '+(here[p]?'online':'away')+'" role="img" aria-label="'+(here[p]?connected:left)+'"></i>':'';
  }
  function mount(engine,rules,update,format,colors,headline,explain) {
    C=engine; options=rules; apply=update; moveLabel=format; heading=headline; endingDetail=explain;
    seatNames=typeof colors==='function'?colors:many?n=>Array.from({length:n},(_,i)=>player.replace('{}',i+1)):()=>colors||[white,black];
    labels=seatNames(2);
    const open=opener=()=>{
      document.querySelector('dialog[open]')?.close();
      setup(new URLSearchParams(location.search).get('friend')==='expired'?expired:undefined);
    };
    const entry=document.createElement('button');
    entry.id=game==='checkers' || dice || paper && !hangman && !scramble?'friend-start':'play-friend';
    entry.textContent=game==='crokinole'?T.friendsLabel:short||title;
    entry.setAttribute('aria-label',title);
    entry.title=title;
    entry.onclick=open;
    if (far) entry.remove();  
    else if (rps) {
      $('duel-link').onclick=open;
      $('signs').after(actions);
    }
    else if (privateHand) {
      entry.id='invite-hand'; entry.className='to-friend';
      entry.type='button';
      entry.textContent=T.inviteLabel;
      entry.removeAttribute('aria-label');
      entry.removeAttribute('title');
       
      const box=$('rulesBox');
      new MutationObserver(()=>{ if (!entry.isConnected) box.querySelector('.done').before(entry); }).observe(box,{childList:true});
    } else {
       
      const bar=document.body.classList.contains('embed') && $('day')?.closest('.bar-controls'), row=bar && bar.querySelector('#opt + .bar-actions');
      if (row) row.prepend(entry);
      else $('opt').after(entry);
    }
    document.addEventListener('click',e=>{
      if (!r && !id) return;
       
      const a=e.target.closest('.langs a[hreflang],#languages li a[hreflang]');
      if (a && r?.since && !local && !gaple && a.origin===location.origin &&
          Array.from(document.querySelectorAll('head link[hreflang]')).some(l=>new URL(l.href).pathname===a.pathname)) {
        const previous=a.hash;
        a.hash='#room='+id+(guestSeat?'.guest':'');
        setTimeout(()=>{ a.hash=previous; },0);
        return;
      }
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || !e.target.closest('a[href="#how"]')) return;
      e.preventDefault();
      $('how').scrollIntoView();
    });
    addEventListener('hashchange',()=>{ if (location.hash.startsWith('#room=')) location.reload(); });
    const room=location.hash.match(/^#room=([a-f0-9]{32})(?:\.(guest|[a-f0-9]{32}))?$/);
    if (room) {
      id=room[1];
      const host=seatRecord(false), saved=host || (room[2] && seatRecord(true));
      key=saved?.key;
       
       
      if (saved?.lang && !hangman && !scramble) edition=saved.lang;
      if (room[2] && room[2]!=='guest' && !host && !saved?.lang) {
         
        const own=key || Soli.newSeatKey();
        seatRecord(true,own);
        key=[room[2],own];
      }
      if (parques && Array.isArray(key)) {
        const all=new URLSearchParams(location.search).get('mesa')==='1';
        show(preview(all)+btn('join','Entrar a la partida'));
      } else if (key) connect(); else fail(true);
    } else if (!rps && !privateHand && !cards && !paired && (location.hash==='#together' || choiceMode==='local')) {
      const direct=choiceMode==='local';
      let saved;
      if (!hangman) try {
        saved=parques?savedFamily():JSON.parse(sessionStorage.getItem(localKey));
         
        if ((many || pairedShots) && (direct ? saved?.r?.options?.players>2 : history.state?.two)) {
          localSlot=localKey+'-two';
          saved=JSON.parse(sessionStorage.getItem(localSlot));
        }
        if (saved) FriendRules.replay(C,saved.r);
      } catch { saved=null; }
      if (hangman || direct && (!saved || saved.r.end!=null)) startLocal();
      else if (!saved) history.replaceState(null,'',location.pathname);
      else {
        Soli.round?.(saved.r.ply || saved.r.moves.length);
        r=saved.r; auto=saved.auto; hidden=saved.hidden||[]; seat=r.host; live=local=true; render();
        if (direct) history.replaceState({two:localSlot!==localKey},'',location.pathname+'#together');
      }
    } else if (choiceMode!==null) asked=()=>{
      open();
       
      const seats=$('friend-count');
      if (seats && !cards) { seats.value=2; seats.onchange(); }
    };
    function resume() {
      if (id && !local && !over && !socket && !document.hidden) { attempts=0; connect(); }
    }
    addEventListener('pagehide',()=>{ if (!local) stop(); });
    addEventListener('pageshow',e=>{ if (e.persisted) resume(); });
    addEventListener('offline',()=>{
      if (!local && socket && r?.since) {
        stop();
        reconnect=setTimeout(resume,30000);
        refresh();
      }
    });
    addEventListener('online',resume);
    document.addEventListener('visibilitychange',()=>{
       
      if (document.hidden && !local && r?.since) { stop(); return; }
      if (!document.hidden && !local && !pending && !over) {
        if (!socket) resume();
        else if (live && socket.readyState===1) send('sync');
      }
    });
  }
  let opener;
   
  function solo(start,preview) {
    if (r) return;
    if (far) {
      parked=true;  
      if (asked) { inviting=choiceMode==='invite'; asked(); }
      else if (!socket && !panel.open) park(false);
      return;
    }
    if (asked && choiceMode==='invite') {
      inviting=true;
      fallback=start;
      preview?.();
      asked();
    } else if (socket || (over || parques && id) && panel.open) {
      fallback=start;
      board.inert=true;
      preview?.();
    } else {
      start();
      asked?.();
    }
  }
   
  const place=ships=>send('place',ships);
  return {mount,solo,play,leaveHand,place,draft,open:()=>opener(),next:()=>send('next'),me,name,facing,badge,roll:keep=>{ if (mayPlay()) send('roll',keep); },
    get active(){return !!r;},get local(){return local;},get seat(){return seat;},get started(){return !!r?.since;},
    get mine(){return mayPlay();},get pending(){return pending;},get offset(){return offset;},tick:()=>send('timeout')};
})();
