// Only the cards are seeded. The caller never sends the next number over the wire.
const Tombola = (() => {
  const range = n => Array.from({length:n}, (_,i) => i);
  const numbers = range(90).map(i => i+1);
  function strip(seed) {
    // Reproducible shuffle so phones and the room can rebuild a sheet from its seed.
    function shuffle(a) {
      for (let i=a.length-1; i>0; i--) {
        seed = (Math.imul(seed,1664525)+1013904223) >>> 0;
        const j = Math.floor(seed / 4294967296 * (i+1));
        [a[i],a[j]] = [a[j],a[i]];
      }
      return a;
    }
    const columns = range(9).map(() => []);
    for (const n of numbers) columns[Math.min(8,Math.floor(n/10))].push(n);
    const cards = range(6).map(() => Array(27).fill(0));
    const size = cards.map(() => 0), rows = cards.map(() => [0,0,0]);
    // Start with one number in every column. Give extras to the shortest cards,
    // breaking ties at random. Lengths stay within one, so all six finish at 15.
    for (const c of shuffle(range(9))) {
      const pool = shuffle(columns[c]);
      const order = shuffle(range(6)).sort((a,b) => size[a]-size[b]);
      const extra = pool.length-6;
      for (const [k,i] of order.entries()) {
        const count = k<extra ? 2 : 1;
        size[i] += count;
        const values = pool.splice(0,count).sort((a,b) => a-b);
        const places = shuffle(range(3)).sort((a,b) => rows[i][a]-rows[i][b]).slice(0,count).sort();
        places.forEach((y,j) => { rows[i][y]++; cards[i][y*9+c] = values[j]; });
      }
    }
    return cards;
  }
  function deal(r,seat) {
    const cards = [];
    for (let i=0; i<r.counts[seat]; i+=6) {
      cards.push(...strip(r.seed + Math.imul(seat,0x9e3779b9) + Math.imul(i/6,0x85ebca6b)));
    }
    return cards.slice(0,r.counts[seat]);
  }
  function start(tr=false,count=0) {
    return {game:'tombola',tr,seed:crypto.getRandomValues(new Uint32Array(1))[0],counts:[count],called:[],wins:[]};
  }
  // Each stage belongs to the first call that completes it, including every tie.
  function score(card,called,tr) {
    const rows = [0,1,2].map(y => card.slice(9*y,9*y+9).filter(n => n && called.has(n)));
    const full = rows.filter(row => row.length===5);
    const best = rows.reduce((a,b) => b.length>a.length ? b : a);
    return tr ? full.map((_,i) => full.slice(0,i+1).flat())
      : [2,3,4,5].filter(n => best.length>=n).map(n => best.slice(0,n)).concat(full.length===3 ? [full.flat()] : []);
  }
  function over(r) { return r.called.length===90 || r.wins.length===(r.tr ? 3 : 5); }
  function draw(r,random=Math.random) {
    if (over(r)) return false;
    const called = new Set(r.called), left = numbers.filter(n => !called.has(n));
    const n = left[Math.floor(random()*left.length)];
    called.add(n);
    r.called.push(n);
    const stage = r.wins.length;
    r.counts.forEach((_,seat) => deal(r,seat).forEach((card,index) => {
      if (!card.includes(n)) return;
      const hits = score(card,called,r.tr)[stage];
      if (!hits) return;
      r.wins[stage] ??= {at:r.called.length, winners:[]};
      r.wins[stage].winners.push({seat,index,hits});
    }));
    return true;
  }
  return {numbers,start,strip,deal,score,draw,over};
})();
if (typeof module!=='undefined') module.exports=Tombola;
(() => {
  const T=Tombola, $=id=>document.getElementById(id);
  const {t}=JSON.parse($('cfg').textContent), lang=document.documentElement.lang;
  const board=$('board'), box=$('tb-box'), paper=$('tb-paper');
  const local='tombola-'+lang, storage=!document.body.classList.contains('embed');
  const read=k=>{ try { if (storage) return JSON.parse(sessionStorage.getItem(k)); } catch {} };
  const save=(k,v)=>{ try { if (storage) sessionStorage.setItem(k,JSON.stringify(v)); } catch {} };
  let r=read(local) || T.start(lang==='tr'), seat=0, cards=false, results=false, sheets=1;
  let code='', socket, retry, online=[], pending=false, auto, sound=false, printing=false;
  const action=(id,label,attrs='')=>`<button type="button" id="tb-${id}" ${attrs}>${label}</button>`;
  const pressed=b=>`aria-pressed="${!!b}"`;
  const disabled=b=>b?'disabled':'';
  const stages=()=>r.tr?t.turkish:t.stages;
  const name=n=>t.smorfia?.[n-1] || '';
  const count=()=>r.counts[seat];
  const limit=()=>code ? seat ? 12 : 120 : Infinity;
  const label=(s,i)=>`${s?t.player+' '+s+' · ':''}${t.card} ${i+1}`;
  const latest=()=>r.called.at(-1);
  function squares(list,blank=false) {
    return list.map(n=>{
      const hit=!blank && r.called.includes(n);
      const mark=hit?(n===latest()?'tb-hit tb-last':'tb-hit'):'';
      return `<span class="${mark}"${hit?' aria-label="'+n+' · '+t.progress+'"':''}>${n||''}</span>`;
    }).join('');
  }
  function ticket(card,i,s,blank=false) {
    const total=card.filter(n=>r.called.includes(n)).length;
    return `<div class="tb-ticket" data-color="${r.tr?i%3+1:0}">
      <div class="tb-caption">${label(s,i)} <span>${blank?(r.tr?'Tombala':'Tombola'):total+' / 15'}</span></div>
      <div class="tb-grid">${squares(card,blank)}</div></div>`;
  }
  function winners(summary) {
    return r.wins.map(({at,winners},i)=>{
      const list=winners.map(w=>label(w.seat,w.index)+(summary?`<small>${w.hits.join(' · ')}</small>`:'')).join(summary?'':' / ');
      return `<div><b>${stages()[i]} · ${r.called[at-1]}</b><span>${list}</span></div>`;
    }).join('');
  }
  function stop() { clearInterval(auto); auto=0; }
  function voice() {
    if (!sound) return;
    speechSynthesis.cancel();
    const say=new SpeechSynthesisUtterance(latest()+' '+name(latest()));
    say.lang=lang;
    speechSynthesis.speak(say);
  }
  function render(fresh=false) {
    const end=T.over(r), n=latest(), lastWin=r.wins.at(-1), done=end && lastWin;
    if (end) stop();
    if (fresh) voice();
    const history=r.called.slice(-5,-1).reverse();
    const focus=document.activeElement?.id;
    const voiceButton='speechSynthesis' in window ? action('voice',t.sound,pressed(sound)) : '';
    const announcement=!end && lastWin?.at===r.called.length ? `<div class="tb-news" role="status">${stages()[r.wins.length-1]} · ${lastWin.winners.map(w=>label(w.seat,w.index)).join(' / ')}</div>` : '';
    const invite=code ? `<div class="tb-row tb-link"><span>${t.code} <b id="tb-number">${code}</b></span>
      <span>${seat ? t.player+' '+seat : t.phones+' · '+online.slice(1).filter(Boolean).length}</span>
      ${!seat && !n?action('share',t.share):''}</div>` : '';
    const chip=`<div class="tb-recent" aria-live="polite" aria-atomic="true">
      <div class="tb-disc${fresh?' tb-fresh':''}">${n||'✶'}</div>
      <div class="tb-info"><div class="tb-name">${!n?(seat?t.wait:t.start):name(n)||t.progress+' · '+r.called.length+' / 90'}</div>
      <div class="tb-previous" aria-label="${t.last}">${history.map(k=>`<b title="${name(k)}">${k}</b>`).join('') || (n?t.last:t.progress+' · 0 / 90')}</div></div></div>`;
    const controls=`<div class="tb-row tb-controls">${end?action('result',results?t.back:t.result):seat?
      `<span>${online[0]?t.progress+' · '+r.called.length+' / 90':t.offline}</span>` :
      action('draw',t.draw,disabled(auto))+action('auto',auto?t.pause:t.auto,pressed(auto))}${voiceButton}</div>`;
    let surface='';
    if (results) {
      surface=`<div class="tb-summary"><h2>${t.result}</h2><div class="tb-log">${winners(true)||t.done}</div>
        ${seat?'':action('again',t.again)}</div>`;
    } else {
      if (done) surface=`<div class="tb-finish" role="status"><strong>${stages().at(-1)}!</strong> ${t.full}</div>`+
        lastWin.winners.map(w=>ticket(T.deal(r,w.seat)[w.index],w.index,w.seat)).join('');
      else if (end) surface=`<strong>${t.done}</strong>`;
      const adjust=cards && !n ? action('less','−',`aria-label="${t.less}" ${disabled(count()<=(seat?1:0))}`)+
        action('add','+ '+t.add,disabled(count()>=limit())) : '';
      surface+=announcement+`<div class="tb-row tb-tabs">${action('board',t.board,pressed(!cards))}${action('cards',t.cards+' · '+count(),pressed(cards)+' '+disabled(n && !count()))}
        ${adjust||`<span>${r.called.length} / 90</span>`}</div>`;
      if (cards) surface+=T.deal(r,seat).map((card,i)=>
        done && lastWin.winners.some(w=>w.seat===seat && w.index===i)?'':ticket(card,i,seat)).join('');
      else surface+=`<div class="tb-grid tb-board">${squares(T.numbers)}</div>`;
    }
    const log=!results && r.wins.length?`<div class="tb-log" aria-live="polite">${winners(false)}</div>`:'';
    board.innerHTML=invite+`<div class="tb-layout"><div class="tb-call">${chip}${controls}${log}</div><div class="tb-main">${surface}</div></div>`;
    board.dataset.tr=r.tr;
    $('new').textContent=seat?t.leave:t.neu;
    $('tb-print').hidden=!!seat;
    $('tb-room').disabled=!!n && !code;
    if (focus && board.contains($(focus))) $(focus).focus({preventScroll:true});
    if (fresh && end) {
      box.close();
      board.scrollIntoView({block:'start'});
    }
  }
  function change(kind,n) {
    if (pending) return;
    if (code) {
      if (socket?.readyState!==1) return;
      pending=true;
      socket.send(JSON.stringify({kind,n,turn:r.called.length,seed:r.seed}));
      return;
    }
    if (kind==='again') {
      r=T.start(lang==='tr',count());
      results=false;
    } else if (kind==='count') r.counts[0]=n;
    else if (!T.draw(r)) return;
    save(local,r);
    render(kind==='draw');
  }
  function dialog(title,content) {
    stop();
    render();
    box.innerHTML=`<div class="tb-row"><h2 id="tb-title">${title}</h2>${action('dismiss','×',`aria-label="${t.close}"`)}</div>${content}`;
    if (!box.open) box.showModal();
  }
  function rooms() {
    if (code) return dialog(t.code+' '+code,`<p>${t.phones} · ${online.slice(1).filter(Boolean).length}</p><div class="tb-row">
      ${latest()?'':action('share',t.share)}${action('leave',t.leave)}</div>`);
    dialog(t.room,`<p>${t.before}</p>${action('host',t.host,disabled(count()>120))}
      <form id="tb-join"><label for="tb-code">${t.seat}</label><div class="tb-row">
      <input id="tb-code" required inputmode="numeric" pattern="[1-9][0-9]{6}" maxlength="7" placeholder="${t.code}"><button>${t.join}</button></div></form>`);
    $('tb-join').onsubmit=e=>{e.preventDefault(); connect($('tb-code').value);};
  }
  const link=id=>location.origin+location.pathname.replace(/^\/embed\//,'/')+'#room='+id;
  function disconnect() {
    stop();
    clearTimeout(retry);
    const old=socket;
    socket=null;
    old?.close();
    pending=false;
    if (code) history.replaceState(null,'',location.pathname+location.search);
    code='';
    online=[];
    seat=0;
    results=cards=false;
    r=read(local)||T.start(lang==='tr');
    render();
  }
  async function host() {
    dialog(t.connecting,'');
    try {
      let response;
      for (let attempt=0;attempt<3;attempt++) {
        response=await fetch('/api/room/tombola',{method:'POST',headers:{'Content-Type':'application/json'},
          body:JSON.stringify({tr:r.tr,count:count(),seed:r.seed})});
        if (response.status!==409) break;
      }
      if (!response?.ok || !response.headers.get('content-type')?.includes('application/json')) throw Error();
      const {id,key}=await response.json();
      if (!/^[1-9]\d{6}$/.test(id) || !key) throw Error();
      if (box.open) connect(id,key);
    } catch { if (box.open) dialog(t.unavailable,''); }
  }
  function connect(id,key=read('tb-'+id)||'tombola',attempt=0) {
    code=id;
    dialog(t.connecting,'');
    let first=true;
    const ws=socket=new WebSocket(location.origin.replace(/^http/,'ws')+'/api/room/'+id,key);
    ws.onmessage=e=>{
      if (socket!==ws) return;
      const msg=JSON.parse(e.data);
      const fresh=!first && r.seed===msg.r.seed && r.called.length<msg.r.called.length;
      if (r.seed!==msg.r.seed) { results=false; if (printing) closePaper(); }
      key=msg.key;
      save('tb-'+id,key);
      if (first) {
        first=false;
        attempt=0;
        history.replaceState(null,'','#room='+id);
        cards=!!msg.seat;
        box.close();
      }
      pending=false;
      online=msg.here;
      seat=msg.seat;
      r=msg.r;
      if (printing && latest()) closePaper();
      render(fresh);
    };
    ws.onclose=e=>{
      if (socket!==ws) return;
      if (![4001,4004].includes(e.code) && attempt<4) {
        dialog(t.connecting,'');
        retry=setTimeout(()=>connect(id,key,attempt+1),1000*(attempt+1));
      } else {
        disconnect();
        dialog(t.unavailable,'');
      }
    };
  }
  function preview() {
    stop();
    printing=true;
    document.body.classList.add('tb-printing');
    const all=T.deal({...r,counts:{[seat]:sheets*6}},seat);
    const use=!seat && !latest();
    paper.innerHTML=`<div class="tb-settings"><h2>${t.preview}</h2>
      <div class="tb-row">${t.sheets} ${action('minus','−',`aria-label="${t.less}" ${disabled(sheets===1)}`)}${sheets}${action('plus','+',`aria-label="${t.add}" ${disabled(sheets*6>=limit())}`)}</div>
      ${use?`<p>${t.paper}</p>`:''}<div class="tb-row">${action('return',t.close)}${use?action('use',t.use):''}${action('pdf',t.print)}</div></div>`+
      Array.from({length:sheets},(_,i)=>`<div class="tb-sheet">${all.slice(i*6,i*6+6).map((card,j)=>ticket(card,i*6+j,seat,true)).join('')}</div>`).join('')+
      `<div class="tb-sheet tb-cut"><h2>${t.cut}</h2><div>${squares(T.numbers,true)}</div></div>`;
    paper.scrollIntoView({block:'start'});
  }
  function closePaper() {
    printing=false;
    document.body.classList.remove('tb-printing');
    paper.replaceChildren();
    render();
    window.scrollTo(0,0);
  }
  const handlers={
    draw:()=>change('draw'),
    auto:()=>{
      if (auto) stop();
      else { auto=setInterval(()=>change('draw'),5000); change('draw'); }
      render();
    },
    voice:()=>{ sound=!sound; if (!sound) speechSynthesis.cancel(); else if (latest()) voice(); render(); },
    board:()=>{cards=false;render();},
    cards:()=>{cards=true; if (!count() && !latest()) change('count',1); else render();},
    add:()=>change('count',count()+1),
    less:()=>{if(count()===1) cards=false; change('count',count()-1);},
    result:()=>{results=!results;render();board.scrollIntoView({block:'start'});},
    again:()=>{box.close();stop();change('again');},
    dismiss:()=>box.close(),
    close:()=>box.close(),
    room:rooms,host,
    leave:()=>{box.close();disconnect();},
    share:async button=>{
      try { await navigator.clipboard.writeText(link(code)); button.textContent=t.copied; }
      catch { dialog(t.code+' '+code,`<input readonly id="tb-url">`); $('tb-url').value=link(code); $('tb-url').select(); }
    },
    print:()=>{sheets=Math.max(1,Math.ceil(count()/6));preview();},
    minus:()=>{sheets--;preview();},
    plus:()=>{sheets++;preview();},
    pdf:()=>window.print(),
    use:()=>{change('count',sheets*6);cards=false;closePaper();},
    return:closePaper
  };
  document.addEventListener('click',e=>{
    const button=e.target.closest('button');
    if (!button) return;
    if (button.id==='new') {
      if (seat) rooms();
      else if ((!latest() && !count()) || T.over(r)) handlers.again();
      else dialog(t.sure,`<div class="tb-row">${action('close',t.keep)}${action('again',t.neu)}</div>`);
    } else if (button.id.startsWith('tb-')) handlers[button.id.slice(3)]?.(button);
  });
  box.addEventListener('close',()=>{
    if (code && !box.open && socket?.readyState!==1) disconnect();
  });
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden && auto) { stop();render(); }
  });
  render();
  const id=location.hash.match(/^#room=([1-9]\d{6})$/)?.[1];
  if (id) connect(id);
})();
