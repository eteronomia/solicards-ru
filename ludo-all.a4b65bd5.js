// Distances from each colour's start. -1 is the yard. Only the outer track is shared.
// The gate is square zero of each quarter, immediately before the private lane.
var Ludo=(()=>{
  const games={
    pt:{q:13,start:2,lane:51,end:56,one:true,bounce:true,towers:true},
    tr:{q:13,start:2,lane:51,end:56},
    pl:{q:10,start:1,lane:40,end:43,slots:true},
    es:{q:17,start:5,lane:64,end:71,parchis:true}
  };
  const game=lang=>({de:'pl',hu:'pl',vi:'pt',fr:'tr',en:'tr',id:'tr',ar:'tr'})[lang]||lang;
  function start({game='pt',players=4,second=false,forced=false}={},die=()=>1+Math.floor(Math.random()*6)) {
    const b=Array(players*4).fill(-1), seats=players===2?[0,2]:[0,1,2,3].slice(0,players);
    let pool=seats.map((_,p)=>p);
    while(pool.length>1) {
      const rolls=pool.map(()=>die()), top=Math.max(...rolls);
      pool=pool.filter((_,i)=>rolls[i]===top);
    }
    return {game,...games[game],players,second,forced,b,seats,p:pool[0],rank:[],six:0,tries:0,d:0,bonus:0,last:-1,over:false};
  }
  const owner=i=>i>>2;
  const square=(s,p,d)=>d<s.lane ? (s.q*s.seats[p]+s.start+d)%(4*s.q) : 100+10*p+d-s.lane;
  const safe=(s,x)=>x>=100 || x%s.q===s.start || s.parchis && (x%17===0 || x%17===12);
  const home=(s,d)=>d>=(s.slots?s.lane:s.end);
  const note=(s,m)=>m?.take.length?'hit':m && home(s,m.to)?'finish':'';
  // The piece is enough for a log, unless a player in Parchis picks which rival goes home.
  const code=(list,m)=>list.filter(x=>x.i===m.i).length>1?[m.i,m.take[0]]:m.i;
  function count(s,p) {
    let n=0;
    for(let i=p*4;i<p*4+4;i++) if(home(s,s.b[i])) n++;
    return n;
  }
  function roll(s,die=()=>1+Math.floor(Math.random()*6)) {
    if(s.over || s.d || s.bonus) return;
    s.d=die();
    if(s.d===6) s.six++;
    s.penalty=-1;
    if(s.parchis && s.six===3 && s.last>=0 && s.b[s.last]<s.lane) {
      s.penalty=s.last; s.b[s.last]=-1;
    }
  }
  function legal(s) {
    const {b,p,parchis,bonus,d}=s;
    if(s.over || !d || parchis && s.six===3) return [];
    const at=[], moves=[], yard=[], begin=p*4, stop=begin+4;
    for(let i=0;i<b.length;i++) {
      if(b[i]<0) { if(i>=begin && i<stop) yard.push(i); continue; }
      if(b[i]===s.end && !s.slots) continue;
      const x=square(s,owner(i),b[i]);
      (at[x]??=[]).push(i);
    }
    const step=bonus || (parchis && d===6 && !yard.length ? 7 : d);
    const barrier=x=>x<68 && x%17===5 && at[x]?.length===2 && at[x].every(i=>b[i]===0);
    const waiting=s.slots && yard.length && b.slice(begin,stop).every(a=>a<0 || home(s,a));
    for(let i=begin;i<stop;i++) {
      const a=b[i];
      if(a<0) {
        if(bonus || (parchis ? d!==5 : d!==6 && !(s.one && d===1))) continue;
      } else if(waiting || a===s.end) continue;
      let to=a<0?0:a+step;
      if(to>s.end && s.bounce) to=2*s.end-to;
      if(to>s.end) continue;
      const x=square(s,p,to), group=at[x]||[], friends=group.filter(j=>owner(j)===p), enemies=group.filter(j=>owner(j)!==p);
      const add=(take=[],pair=-1,open=false)=>moves.push({i,to,take,pair,open});
      if(to===s.end && !s.slots && !parchis) { add([],-1,!!s.towers && at[square(s,p,a)].length===2); continue; }
      if(parchis) {
        if(a<0) {
          if(yard.length===4) add(enemies,yard.find(j=>j!==i));
          else if(group.length<2) add();
          else for(const j of enemies) add([j]);
          continue;
        }
        let blocked=false;
        for(let k=a+1;k<=to && k<s.lane;k++) if(barrier(square(s,p,k))) { blocked=true; break; }
        if(!blocked && group.length<2) add(safe(s,x)?[]:enemies,-1,a===0 && barrier(square(s,p,0)));
      } else if(s.towers) {
        const mate=at[square(s,p,a)]?.find(j=>j!==i && owner(j)===p);
        if(enemies.length===2 && mate!=null && !safe(s,x)) add(enemies,mate,true);
        else if(group.length<2 && (!enemies.length || !safe(s,x))) add(enemies,-1,mate!=null);
      } else if(!friends.length) add(safe(s,x)?[]:enemies);
    }
    if(parchis && !bonus) {
      if(d===5 && (yard.length===4 || s.forced) && moves.some(m=>b[m.i]<0)) return moves.filter(m=>b[m.i]<0);
      if(d===6 && moves.some(m=>m.open)) return moves.filter(m=>m.open);
    }
    return s.towers && moves.some(m=>m.open) ? moves.filter(m=>m.open) : moves;
  }
  function move(s,m) {
    const {b,p,d,bonus}=s;
    s.bonus=0;
    if(!bonus) s.last=m?.i??-1;
    if(m) {
      const out=b[m.i]<0;
      for(const j of m.take) b[j]=-1;
      b[m.i]=m.to;
      if(m.pair>=0) b[m.pair]=m.to;
      if(count(s,p)===4) {
        s.rank.push(p);
        if(!s.second || s.rank.length===2 || s.players===2) {
          if(s.players===2 && s.second) s.rank.push(1-p);
          s.over=true; return;
        }
      } else if(s.parchis && !out) {
        s.bonus=m.take.length?20:m.to===s.end?10:0;
        if(s.bonus) return;
      }
    }
    s.d=0;
    if(!s.rank.includes(p)) {
      if(d===6 && !(s.parchis && s.six===3)) { s.tries=0; return; }
      if(s.slots && !m && b.slice(4*p,4*p+4).every(a=>a<0 || home(s,a)) && ++s.tries<3) return;
    }
    s.six=s.tries=0; s.last=-1;
    do s.p=(s.p+1)%s.players; while(s.rank.includes(s.p));
  }
  // Score only visible pieces. For each possible next die take the best legal reply.
  function gain(s,m) {
    const a=s.b[m.i];
    let score=a<0?(s.one?4:14)*(1+(m.pair>=0)):m.to-a;
    for(const j of m.take) score+=s.b[j]+10;
    if(m.to===s.end || s.slots && m.to>=s.lane && a<s.lane) score+=6;
    if(s.parchis && a>=0) score+=m.take.length?20:m.to===s.end?10:0;
    return score;
  }
  function reply(s,p,d) {
    const t={...s,p,d,six:d===6?(p===s.actor?s.six:0)+1:0};
    let best=0;
    for(const m of legal(t)) {
      let v=p===s.actor?gain(t,m):0;
      if(p!==s.actor) for(const j of m.take) if(owner(j)===s.actor) v+=s.b[j]+12+(s.parchis?20:0);
      best=Math.max(best,v);
    }
    return best;
  }
  function value(s,m,risk) {
    const {game,players,second,forced,seats,p,six,tries,d,bonus,last}=s;
    const t={game,...games[game],players,second,forced,seats,p,six,tries,d,bonus,last,b:s.b.slice(),rank:s.rank.slice(),actor:p};
    move(t,m);
    if(t.rank.includes(s.p)) return 1e5;
    let v=gain(s,m);
    if(t.bonus) return v+reply(t,t.p,t.d)-(t.bonus);
    if(t.p===s.p) for(let d=1;d<=6;d++) v+=reply(t,t.p,d)/6;
    for(let p=0;p<s.players;p++) if(p!==s.p && !s.rank.includes(p))
      for(let d=1;d<=6;d++) v-=risk*reply(t,p,d)/6;
    return v;
  }
  function choose(s,level,rand=Math.random,risk=1) {
    const moves=legal(s);
    if(moves.length<2) return moves[0];
    if(level===1) return moves[Math.floor(rand()*moves.length)];
    let best=-Infinity, pick;
    const seen=new Set();
    for(const m of moves) {
      const a=s.b[m.i], key=a+':'+m.take;
      if(seen.has(key)) continue;
      seen.add(key);
      const v=level===2 ? (m.take.length?100:0)+(a<0?5:0) : value(s,m,risk);
      if(v>best) { best=v; pick=m; }
    }
    return pick;
  }
  return {games,game,start,square,safe,count,note,code,roll,legal,move,choose};
})();
if(typeof module!=='undefined') module.exports=Ludo;
(()=>{
  const L=Ludo, $=id=>document.getElementById(id), cfg=JSON.parse($('cfg').textContent), T=cfg.t;
  const root=document.documentElement, lang=root.lang, key='solicards-ludo-'+lang, board=$('board'), panel=$('rulesBox'), sty=$('sty');
  const read=(k,d)=>{ try { return JSON.parse(Soli.store.getItem(k))??d; } catch { return d; } };
  const write=(k,v)=>{ try { Soli.store.setItem(k,JSON.stringify(v)); } catch {} };
  const rules={game:L.game(lang),...Object.fromEntries(cfg.options.map(o=>[o.id,o.def])),...read(key+'-rules',{})};
  const look={table:'green',...read('solicards-look',{})}, quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let S=read(key,null)||L.start(rules), level=read(key+'-opt',2), timer, hint, moves, choice;
  const colors=['#c43332','#138059','#edae21','#1969b2'], order=S.parchis?[2,3,0,1]:[0,1,2,3];
  const color=p=>order[S.seats[p]], label=p=>(Friends.active?Friends.local||p!==Friends.seat:p)?T.colors[S.seats[p]]:T.you;
  const turn=()=>(Friends.active?Friends.mine:!S.p) && !S.over;
  const marks=['<circle r="23"/>','<path d="M0 -29 27 21H-27Z"/>','<path d="M0 -29 29 0 0 29 -29 0Z"/>','<rect x="-21" y="-21" width="42" height="42"/>'];
  const token=c=>'<svg viewBox="-50 -50 100 100" aria-hidden="true"><circle r="47" fill="'+colors[c]+'" stroke="#422516" stroke-width="5"/><circle r="40" fill="url(#lustre)" stroke="#fff9" stroke-width="3"/><g fill="'+(c===2?'#49280b':'#fff9e6')+'">'+marks[c]+'</g></svg>';
  const w=S.parchis?2:1, side=S.parchis?22:S.slots?11:15, r=(side-1)/2, pos=[], yards=[];
  function field() {
    const center=S.slots?.5:1.5*w, edge=side/2, size=edge-(S.slots?1.5:center), z=edge-size/2, gap=size*.18;
    let svg='<defs><linearGradient id="lustre" x2="25%" y2="100%"><stop stop-color="#fff" stop-opacity=".48"/><stop offset=".46" stop-opacity="0"/><stop offset="1" stop-opacity=".24"/></linearGradient></defs>';
    for(let k=0;k<4;k++) {
      const col=colors[order[k]], mirror=S.parchis?1:-1;
      function xy(x,y) {
        for(let i=0;i<k;i++) [x,y]=[y,-x];
        return [mirror*x,y];
      }
      const [cx,cy]=xy(z,z);
      svg+='<rect x="'+(cx-size/2)+'" y="'+(cy-size/2)+'" width="'+size+'" height="'+size+'" fill="'+col+'"/>';
      svg+='<rect x="'+(cx-size*.38)+'" y="'+(cy-size*.38)+'" width="'+size*.76+'" height="'+size*.76+'" rx=".35" fill="#fff5dc" stroke="#43231188" stroke-width=".08"/>';
      yards[k]=[];
      for(let j=0;j<4;j++) {
        const a=cx+(j%2?gap:-gap), b=cy+(j<2?-gap:gap);
        yards[k].push([a,b]);
        svg+='<circle cx="'+a+'" cy="'+b+'" r="'+size*.145+'" fill="'+col+'" fill-opacity=".16" stroke="'+col+'" stroke-width=".055"/>';
      }
      svg+='<path d="M0 0L'+xy(-center,center)+' '+xy(center,center)+'Z" fill="'+col+'"/>';
      let n=k*S.q;
      function cell(x,y,horizontal=false,lane=false) {
        const [a,b]=xy(x,y), dx=horizontal?w:1, dy=horizontal?1:w, width=k%2?dy:dx, height=k%2?dx:dy;
        const out=!lane && n%S.q===S.start, safe=!lane && L.safe(S,n);
        if(lane) {
          const p=S.seats.indexOf(k);
          if(p>=0) pos[L.square(S,p,S.lane+r-1-y)]=[a,b];
        } else pos[n]=[a,b];
        const ink=out && order[k]!==2?'#fff':'#3e2d1f';
        svg+='<g transform="translate('+a+' '+b+')"><rect x="'+(-width/2)+'" y="'+(-height/2)+'" width="'+width+'" height="'+height+'" fill="'+(out||lane?col:'#fff8e6')+'" fill-opacity="'+(lane?.78:1)+'" stroke="#745437" stroke-width=".036"/>';
        if(!lane && S.parchis) {
          if(safe && !out) svg+='<circle r=".47" fill="#ead6ad" stroke="#573817" stroke-width=".045"/>';
          svg+='<text fill="'+ink+'" transform="rotate('+(width<height?-90:0)+')" font-size=".78" font-weight="600" text-anchor="middle" y=".26">'+(n||68)+'</text>';
        } else if(out) svg+='<path fill="'+ink+'" d="M0 -.39 .1 -.13 .38 -.12 .16 .06 .24 .35 0 .19 -.24 .35 -.16 .06 -.38 -.12 -.1 -.13Z"/>';
        else if(!lane && n%S.q===0) svg+='<path d="M-.29 .15 0 -.16 .29 .15" fill="none" stroke="'+col+'" stroke-width=".14" transform="rotate('+(-90*k*mirror)+')"/>';
        svg+='</g>';
        if(!lane) n++;
      }
      cell(0,r,true);
      for(let y=r;y>center;y--) cell(w,y,true);
      for(let x=S.slots?2:center+.5;x<=r;x++) cell(x,w);
      for(let y=r-1;y>center;y--) cell(0,y,true,true);
    }
    return '<svg class="track" viewBox="'+[-edge,-edge,side,side].join(' ')+'" aria-hidden="true">'+svg+'</svg>';
  }
  let drawn;
  function setup() {
    drawn=S.players;
    board.innerHTML='<div class="race"><div class="seats"></div><div class="cross">'+field()+'<div class="men"></div></div><div class="turn"></div></div>';
  }
  const find=name=>board.querySelector('.'+name);
  function paint(rolling=false) {
    const mine=turn(), on=!Friends.active || Friends.started;
    moves=mine && S.d?L.legal(S):[];
    find('seats').innerHTML=S.seats.map((k,p)=>'<span class="'+(p===S.p && on?'active':'')+'">'+token(color(p))+label(p)+(Friends.active?Friends.badge(p):'')+' <b>'+L.count(S,p)+'/4</b></span>').join('');
    const piles={};
    S.b.forEach((a,i)=>{
      if(a===S.end && !S.slots) return;
      const x=a<0?-1-i:L.square(S,i>>2,a);
      (piles[x]??=[]).push(i);
    });
    let html='';
    for(const [x,pile] of Object.entries(piles)) {
      const yard=x<0, [a,b]=yard?yards[S.seats[pile[0]>>2]][pile[0]%4]:pos[x];
      pile.forEach((i,j)=>{
        const p=i>>2, play=choice?choice.some(m=>m.take.includes(i)):moves.some(m=>m.i===i);
        const shift=(j-(pile.length-1)/2)*(S.parchis?.89:.48), vertical=S.parchis && Math.abs(a)>Math.abs(b);
        const dx=a+(pile.length>2?(j%2-.5)*.51:vertical?0:shift), dy=b+(pile.length>2?((j>>1)-.5)*.51:vertical?shift:0);
        const scale=yard?(S.slots?1.03:1.59):pile.length>2?.55:pile.length>1?.83:.98;
        const piece=!Friends.active && T.pieces?.[S.seats[p]] || label(p)+(T.piece?' '+T.piece:'');
        html+='<button class="pawn'+(S.recent===i?' recent':'')+(play?' play':'')+(hint===i?' tip':'')+'" data-i="'+i+'" style="left:'+(50+100*dx/side)+'%;top:'+(50+100*dy/side)+'%;width:'+100*scale/side+'%" aria-label="'+piece+' '+(i%4+1)+'" '+(play?'':'disabled')+'>'+token(color(p))+'</button>';
      });
    }
    find('men').innerHTML=html;
    const can=mine && !S.d, d=S.d||S.face||6;
    const seven=S.parchis && S.d===6 && !S.b.slice(S.p*4,S.p*4+4).includes(-1);
    const msg=choice?T.victim:S.six===3 && S.parchis?T.penalty:S.bonus||seven?(mine?T.bonus+' ':label(S.p)+' +')+(S.bonus||7):
      Friends.active && !mine?friendly():!mine?label(S.p):can?S.six?T.againRoll:T.roll:moves.length?T.tap:T.pass;
    const dots=['','5','19','159','1379','13579','134679'][d];
    const note=S.note && S.recent!=null?token(color(S.recent>>2))+(S.note==='hit'?T.hit:T.finish):'';
    find('turn').innerHTML='<button id="roll" aria-label="'+T.roll+(T.dieFace?'. '+T.dieFace:'')+' '+d+'" '+(can?'':'disabled')+' class="'+(rolling?'spin':'')+'">'+[...dots].map(x=>'<i style="grid-area:'+Math.ceil(x/3)+'/'+((x-1)%3+1)+'"></i>').join('')+'</button><div aria-live="polite">'+msg+(note?'<small>'+note+'</small>':'')+'</div>';
    $('hint').disabled=!moves.length || !!choice;
    board.dataset.turn = mine ? 'me' : '';
  }
  const places=()=>S.rank.map((p,i)=>'<p>'+(i+1)+'. '+label(p)+'</p>').join('');
  // A friend moves, the game hasn't started, or this throw has no move.
  function friendly() {
    if(S.over) return places();
    return !Friends.started?'':S.d && (Friends.local || S.p===Friends.seat)?T.pass:label(S.p);
  }
  function finish() {
    $('end').querySelector('.fan').outerHTML='<div class="fan ludo-winner">'+token(color(S.rank[0]))+'</div>';
    $('endh').textContent=S.rank[0]?T.place:T.won;
    $('endb').innerHTML=places();
    $('endgo').textContent=T.again; $('end').hidden=false;
    board.closest('.desk').inert=true; $('endgo').focus({preventScroll:true});
  }
  function roll() {
    if(Friends.active) return Friends.roll();
    L.roll(S); S.face=S.d; S.note='';
    update(true);
  }
  function play(m) {
    if(Friends.active) return Friends.play(L.code(moves,m));
    S.recent=m?.i; S.note=L.note(S,m);
    L.move(S,m); update();
  }
  function advanceLudo() { S.d?play(L.choose(S,level)):roll(); }
  function update(rolling=false) {
    clearTimeout(timer); hint=choice=null; write(key,S); paint(rolling);
    if(S.over) return finish();
    if(S.p || S.d && !moves.length)
      timer=Computer.schedule(advanceLudo,quiet?10:S.d?650:510);
  }
  board.onclick=e=>{
    const b=e.target.closest('button');
    if(!b || b.disabled || !turn()) return;
    if(b.id==='roll') return roll();
    const i=+b.dataset.i;
    const list=choice?choice.filter(m=>m.take.includes(i)):moves.filter(m=>m.i===i);
    if(list.length>1) { choice=list; hint=null; return paint(); }
    if(list.length) { if(!Friends.active) Soli.played(); play(list[0]); }
  };
  $('hint').onclick=()=>{ hint=L.choose(S,3).i; paint(); };
  function fresh() {
    Computer.reset(); S=L.start(rules); setup(); update(); }
  $('new').onclick=()=>{ if(!S.face || confirm(T.sure)) fresh(); };
  $('endgo').onclick=()=>{ $('end').hidden=true; board.closest('.desk').inert=false; fresh(); };
  $('opt').value=level;
  $('opt').onchange=()=>write(key+'-opt',level=+$('opt').value);
  $('rules').onclick=()=>{
    panel.innerHTML='<h2>'+T.rules+'</h2>'+cfg.options.map(o=>'<label class="opt"><span>'+o.label+'</span><select data-o="'+o.id+'">'+o.values.map((v,i)=>
      '<option value="'+i+'"'+(rules[o.id]===v?' selected':'')+'>'+o.names[i]+'</option>').join('')+'</select></label>').join('')+'<p class="note">'+T.rulesNote+'</p><button class="done">'+T.done+'</button>';
    panel.showModal();
  };
  panel.onchange=({target:b})=>{ const id=b.dataset.o; rules[id]=cfg.options.find(o=>o.id===id).values[b.value]; write(key+'-rules',rules); };
  panel.onclick=e=>{ if(e.target===panel||e.target.closest('.done')) panel.close(); };
  function dress() { root.dataset.table=look.table; }
  if(T.styleLabel) $('style').setAttribute('aria-label',T.styleLabel);
  sty.innerHTML='<div data-row="table">'+['green','blue','wine','night'].map(v=>'<button class="sw sw-table" data-v="'+v+'" aria-label="'+T.styles[v]+'"></button>').join('')+'</div>';
  sty.onclick=({target:b})=>{ if(b===sty) sty.close(); if(b.dataset.v) { look.table=b.dataset.v; dress(); write('solicards-look',look); } };
  $('style').onclick=()=>sty.showModal();
  $('scoreline').hidden=true;
  board.closest('main').classList.add('ludo-page');
  dress(); setup();
  // A throw without a move stays on the table for a moment, as it does against the computer.
  Friends.mount(L,rules,(s,step)=>{
    clearTimeout(timer);
    if(s) { S=s; hint=choice=null; if(drawn!==S.players) setup(); }
    paint(step?.roll && !!S.d);
    return step?.roll?650:510;
  },({did:m})=>m?T.colors[S.seats[m.by]]+' '+m.die:'',n=>(n===2?[0,2]:[0,1,2,3].slice(0,n)).map(k=>T.colors[k]));
  Friends.solo(update);
})();
