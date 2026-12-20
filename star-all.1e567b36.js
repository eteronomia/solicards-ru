// Axial coordinates. Seats run clockwise from the bottom. A hole holds
// seat + 1, or zero. The six projections measure depth towards each tip.
var Star = (() => {
  const cells=[], index=new Map(), seats=[0,1,2,3,4,5], opposite=p=>(p+3)%6;
  for (let r=-8;r<=8;r++) for (let q=-8;q<=8;q++) {
    const z=-q-r, depth=[r,-q,z,-r,q,-z];
    if (depth.filter(x=>x>4).length>1 || Math.abs(z)>8) continue;
    index.set(q+','+r,cells.length);
    cells.push({q,r,x:q+r/2,y:r*Math.sqrt(3)/2,depth,point:depth.findIndex(x=>x>4)});
  }
  const camps=seats.map(p=>cells.flatMap((c,i)=>c.point===p?[i]:[]));
  const links=cells.map(({q,r})=>[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]].map(([u,v])=>
    [index.get([q+u,r+v].join()),index.get([q+2*u,r+2*v].join())]).filter(([j])=>j!=null));
  const layouts=[,,[0,3],[0,2,4],[0,1,3,4],[0,1,2,4,5],seats];
  function start(n=2,first=0) {
    const order=layouts[n], b=cells.map(()=>0);
    for (const p of order) for (const i of camps[p]) b[i]=p+1;
    return {b,order,turn:order[first],last:null};
  }
  const home=(b,p)=>camps[opposite(p)].filter(i=>b[i]===p+1).length;
  function after({b,order,turn:p,recent=[]},path) {
    b=b.slice(); b[path[0]]=0; b[path.at(-1)]=p+1;
    recent=recent.slice(); recent[p]=path;
    return {b,order,recent,turn:order[(order.indexOf(p)+1)%order.length],last:path,winner:home(b,p)===10?p:null};
  }
  // Breadth first: jumping never changes the hurdles. Keep one route per
  // landing for search. The table can extend any prefix, including detours.
  function moves({b,turn:p},prefix=[],force) {
    const goal=opposite(p), contested=camps[p].some(i=>b[i]===goal+1);
    const all=[], clear=[], seen=new Uint8Array(121);
    for (let a=0;a<121;a++) {
      if (b[a]!==p+1 || prefix.length && a!==prefix[0]) continue;
      function add(path) {
        const c=cells[path.at(-1)];
        if (c.point>=0 && c.point!==p && c.point!==goal) return;
        if (contested && c.point===p && cells[a].point!==p) return;
        all.push(path);
        if (contested && cells[a].point===p && c.depth[p]<cells[a].depth[p]) clear.push(path);
      }
      const queue=[prefix.length?prefix:[a]];
      for (const i of queue[0]) seen[i]=a+1;
      if (prefix.length>1) add(prefix);
      for (let k=0;k<queue.length;k++) {
        const path=queue[k], i=path.at(-1);
        for (const [j,h] of links[i]) {
          if (!b[j]) {
            if (path.length===1) add([a,j]);
          } else if (j!==a && b[h]===0 && seen[h]!==a+1) {
            seen[h]=a+1;
            const next=path.concat(h);
            add(next); queue.push(next);
          }
        }
      }
    }
    const forced=force ?? !!clear.length;
    return {list:forced?clear:all,forced};
  }
  // Recheck each next hop independently so two routes to the same hole
  // remain playable. Never offer a detour with no legal stopping place.
  function options(s,path,{list,forced}=moves(s)) {
    const a=path[0], i=path.at(-1), steps=[], hops=[];
    if (path.length>1 && links[a].some(([j])=>j===path[1])) return {steps,hops,done:false};
    if (path.length===1) for (const m of list) if (m[0]===a && links[a].some(([j])=>j===m[1])) steps.push(m[1]);
    for (const [j,h] of links[i]) if (j!==a && s.b[j] && s.b[h]===0 && !path.includes(h) &&
      moves(s,path.concat(h),forced).list.length) hops.push(h);
    return {steps,hops,done:path.length>1 && list.some(m=>m[0]===a && m.at(-1)===i)};
  }
  const value=seats.map(p=>cells.map(c=>{
    const d=c.depth[p]+8, side=Math.abs(c.depth[(p+1)%6]-c.depth[(p+5)%6]);
    return d+.035*d*d+.14*side;
  }));
  function gain(path,p,hard) {
    const a=path[0], i=path.at(-1);
    return hard ? value[p][a]-value[p][i] : cells[a].depth[p]-cells[i].depth[p];
  }
  // Score future jump chains without allocating paths for each reply.
  const queue=new Uint8Array(121), seen=new Uint32Array(121);
  let stamp=0;
  function best(b,p) {
    let v=0;
    for (let a=0;a<121;a++) if (b[a]===p+1) {
      queue[0]=a; seen[a]=++stamp;
      for (let k=0,n=1;k<n;k++) {
        const adj=links[queue[k]];
        for (let d=0;d<adj.length;d++) {
          const j=adj[d][0], h=adj[d][1];
          if (!b[j] || j===a || b[h]!==0 || seen[h]===stamp) continue;
          seen[h]=stamp; queue[n++]=h;
          const c=cells[h].point;
          if (c<0 || c===p || c===opposite(p)) v=Math.max(v,value[p][a]-value[p][h]);
        }
      }
    }
    return v;
  }
  function choose(s,level,rand=Math.random,tune=1) {
    const {turn:p,b,order}=s, {list}=moves(s), hard=level===3;
    const goal=opposite(p), count=home(b,p);
    const back=s.recent?.[p];
    if (hard && list.length>10) {
      list.sort((a,b)=>gain(b,p,true)-gain(a,p,true));
      const keep=list.filter(m=>cells[m.at(-1)].point===goal && cells[m[0]].point!==goal);
      list.splice(10);
      for (const m of keep) if (!list.includes(m)) list.push(m);
    }
    let pick, high=-Infinity;
    for (const path of list) {
      const a=path[0], i=path.at(-1), enter=+(cells[i].point===goal)-+(cells[a].point===goal);
      if (count+enter===10) return path;
      let v=gain(path,p,hard)+enter*(count>=7?3:1)+rand()*(hard ? .45 : level===2 ? 1.8 : 5);
      if (back && a===back.at(-1) && i===back[0]) v-=4;
      if (hard) {
        const t=after(s,path);
        // Keep a bridge for stragglers and deny other colours long replies.
        const friends=j=>links[j].filter(([k])=>t.b[k]===p+1 && k!==i).length;
        v+=.16*(friends(i)-friends(a))+.38*Math.min(7,best(t.b,p));
        for (const q of order) if (q!==p) v-=tune*.36*Math.min(7,best(t.b,q))/(order.length-1);
      }
      if (v>high) { high=v; pick=path; }
    }
    return pick;
  }
  return {cells,camps,links,opposite,start,home,moves,options,after,choose};
})();
if (typeof module!=='undefined') module.exports=Star;
// The same board draws the overview miniature, share picture and table.
function starBoard(C,b) {
  const colors=['#1371cd','#b24792','#138060','#ce3632','#6744bb','#c06806'];
  const marks=['M0 -7L7 0 0 7 -7 0Z','M-6 -6H6V6H-6Z','M0 -8L7 5H-7Z',
    'M-6 0A6 6 0 1 0 6 0A6 6 0 1 0 -6 0','M-7 -2H-2V-7H2V-2H7V2H2V7H-2V2H-7Z','M-7 -5L0 0 7 -5V1L0 7 -7 1Z'];
  const outline='M0 277L80 139H240L160 0 240 -139H80L0 -277 -80 -139H-240L-160 0 -240 139H-80Z';
  const position=c=>[40*c.x,+(40*c.y).toFixed(2)];
  const lines=C.links.map((adj,i)=>adj.map(([j])=>j>i?'M'+position(C.cells[i])+'L'+position(C.cells[j]):'').join('')).join('');
  return '<svg viewBox="-270 -308 540 616" xmlns="http://www.w3.org/2000/svg"><defs>'+
    '<linearGradient id="maple" x2=".8" y2="1"><stop stop-color="#fff0c1"/><stop offset="1" stop-color="#deb074"/></linearGradient>'+
    '<linearGradient id="pit" x2="0" y2="1"><stop stop-color="#553018"/><stop offset="1" stop-color="#c3935b"/></linearGradient>'+
    colors.map((color,p)=>'<radialGradient id="glass'+p+'" cx=".34" cy=".24" r=".8"><stop stop-color="white"/><stop offset=".25" stop-color="'+color+'"/><stop offset=".72" stop-color="'+color+'"/><stop offset="1" stop-color="#231828"/></radialGradient>'+
      '<g id="ball'+p+'"><circle r="15" cy="2" fill="#432305" opacity=".65"/><circle r="15" fill="url(#glass'+p+')" stroke="#361d15"/><path fill="#fffdf3" d="'+marks[p]+'"/></g>').join('')+
    '</defs><g stroke-linejoin="round"><path d="'+outline+'" stroke="#4a210e" stroke-width="54"/><path d="'+outline+'" stroke="#95582b" stroke-width="50"/>'+
    '<path d="'+outline+'" fill="url(#maple)" stroke="url(#maple)" stroke-width="42"/></g>'+
    colors.map((color,p)=>'<path transform="rotate('+60*p+')" d="M-83 156H83L0 296Z" fill="'+color+'" opacity=".22"/>').join('')+
    '<path stroke="#79441c" opacity=".36" stroke-width="1.4" d="'+lines+'"/>'+
    C.cells.map((c,i)=>'<g transform="translate('+position(c)+')"><circle r="10" cy="1" fill="#fff1bc"/><circle r="10" fill="url(#pit)"/>'+
      (b?.[i]?'<use href="#ball'+(b[i]-1)+'"/>':'')+'</g>').join('')+
    '<g class="trail"></g><g class="pieces"></g></svg>';
}
if (typeof module!=='undefined') {
  const C=require('./star-rules.js');
  module.exports=starBoard(C,C.start(6).b);
} else (() => {
  const $=id=>document.getElementById(id), cfg=JSON.parse($('cfg').textContent), T=cfg.t, board=$('board');
  const key='solicards-star-'+document.documentElement.lang;
  const read=(k,d)=>{ try { return JSON.parse(Soli.store.getItem(key+k)) ?? d; } catch { return d; } };
  const write=(k,v)=>{ try { Soli.store.setItem(key+k,JSON.stringify(v)); } catch {} };
  const rules={players:2,length:1,...read('-rules',{})}, reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let {S,path=[],wins,length}=read('',{}), level=read('-opt',2), timer, legal, targets, hint;
  const save=()=>!Friends.active && write('',{S,path,wins,length});
  const ball=p=>'<svg aria-hidden="true" viewBox="-18 -18 36 36"><use href="#ball'+p+'"/></svg>';
  const name=p=>Friends.active?T.colors[p]:p?T.colors[p]:T.you;
  board.innerHTML='<div class="players"></div><div class="field">'+starBoard(Star)+'</div>'+
    '<div class="message"><span role="status"></span><button hidden>'+T.done+'</button></div>';
  const grid=board.querySelector('.pieces'), trail=board.querySelector('.trail'), done=board.querySelector('button');
  const title=()=>S.winner===0?T.won:T.winner.replace('{}',name(S.winner));
  function render() {
    const {turn:p,order,b,winner}=S, mine=p===(Friends.active?Friends.me():0) && winner==null, i=path.at(-1), chain=path.length>1;
    const starts=new Set(mine && !chain?legal.list.map(m=>m[0]):[]);
    targets=mine && path.length?Star.options(S,path,legal):{steps:[],hops:[]};
    const route=chain?path:!path.length?S.last:null;
    trail.innerHTML=route?'<polyline points="'+route.map(j=>{const c=Star.cells[j];return [40*c.x,40*c.y];}).join(' ')+'"/>':'';
    grid.innerHTML=Star.cells.map(({x,y},j)=>{
      const v=j===i?p+1:path[0]===j?0:b[j], target=targets.steps.includes(j)||targets.hops.includes(j);
      const ready=starts.has(j), enabled=ready||target;
      const cls=[ready?'ready':'',i===j?'chosen':'',target?'target':'',j===hint?'tip':'',route?.includes(j)?'visited':''].join(' ');
      return '<g data-i="'+j+'" class="'+cls+'" transform="translate('+40*x+' '+40*y+')"'+
        (enabled?' role="button" tabindex="0" aria-label="'+(v?name(v-1):T.land)+' '+(j+1)+'"':'')+'>'+
        '<circle r="19"/>'+(target?'<circle r="20" opacity="0"/>':'')+(v?'<use href="#ball'+(v-1)+'"/>':'')+'</g>';
    }).join('');
    board.firstChild.innerHTML=order.map(q=>'<span class="'+(p===q?'active':'')+'">'+ball(q)+(order.length<=3?name(q):'')+
      ' <b>'+Star.home(b,q)+'</b></span>').join('');
    board.querySelector('[role=status]').textContent=winner!=null?title():!mine?T.thinking.replace('{}',name(p)):
      chain?targets.done?targets.hops.length?T.chain:T.stop:T.through:i!=null?T.land:legal.forced?T.clear:T.tap;
    done.hidden=!targets.done;
    $('hint').disabled=!mine || chain && !targets.hops.length;
    $('scoreline').innerHTML=length===1?T.goal:'<span>'+T.wins+' / '+length+'</span>'+order.map(q=>'<span>'+ball(q)+wins[q]+'</span>').join('');
    board.dataset.turn=winner!=null?'end':mine?'me':'cpu';
  }
  function finish() {
    const end=$('end');
    end.querySelector('.fan').hidden=true;
    $('endh').textContent=title();
    $('endb').innerHTML='<div class="star-end">'+ball(S.winner)+'</div>'+(length>1?'<p>'+T.wins+' '+wins[S.winner]+' / '+length+'</p>':'');
    $('endgo').textContent=wins[S.winner]===length?T.again:T.nextGame;
    end.hidden=false; board.closest('.desk').inert=true; $('endgo').focus();
  }
  function update() {
    clearTimeout(timer);
    legal=Star.moves(S); hint=null; save(); render();
    if (S.winner!=null) timer=setTimeout(finish,850);
    else if (S.turn) timer=Computer.schedule(()=>{
      const m=Star.choose(S,level);
      path=[m[0]];
      function hop() {
        path.push(m[path.length]);
        if (path.length===m.length) return play();
        render(); timer=setTimeout(hop,reduced.matches?80:360);
      }
      hop();
    },reduced.matches?100:540);
  }
  function play() {
    if (Friends.play(path)) return;
    if (!S.turn) Soli.played();
    S=Star.after(S,path); path=[];
    if (S.winner!=null) wins[S.winner]++;
    update();
  }
  grid.onclick=e=>{
    const el=e.target.closest('[role=button]');
    if (!el) return;
    const i=+el.dataset.i;
    hint=null;
    if (targets.steps.includes(i)) { path.push(i); return play(); }
    if (targets.hops.includes(i)) path.push(i);
    else path=path[0]===i?[]:[i];
    save(); render();
    if (!e.detail) (grid.querySelector('.target') || (targets.done?done:grid.querySelector('[role=button]')))?.focus({preventScroll:true});
  };
  grid.onkeydown=e=>{
    if (e.key==='Enter'||e.key===' ') { e.preventDefault(); e.target.dispatchEvent(new MouseEvent('click',{bubbles:true})); }
  };
  done.onclick=play;
  $('hint').onclick=()=>{
    if (path.length<2) {
      const m=Star.choose(S,3);
      path=[m[0]]; hint=m[1];
    } else hint=targets.hops[0];
    save(); render();
  };
  function fresh(next=false) {
    Computer.reset();
    if (!next) { wins=Array(6).fill(0); length=rules.length; }
    const n=next?S.order.length:rules.players;
    S=Star.start(n,wins.reduce((a,b)=>a+b)%n); path=[]; update();
  }
  const sure = document.createElement('dialog');
  sure.className='sure';
  sure.innerHTML='<p>'+T.sure+'</p><div><button>'+T.keep+'</button><button class="go">'+T.neu+'</button></div>';
  document.body.append(sure);
  sure.onclick = e => {
    if (e.target===sure || e.target.closest('button')) sure.close();
    if (e.target.closest('.go')) fresh();
  };
  $('new').onclick = () => (S.last || path.length>1 || wins.some(Boolean)) && S.winner==null ? sure.showModal() : fresh();
  $('endgo').onclick = () => { $('end').hidden=true; board.closest('.desk').inert=false; fresh(wins[S.winner]<length); };
  $('opt').value=level;
  $('opt').onchange = e => { level=+e.target.value; write('-opt',level); };
  const panel=$('rulesBox');
  $('rules').onclick = () => {
    panel.innerHTML='<h2>'+T.rules+'</h2>'+cfg.options.map(o => '<label class="opt">'+
      '<span>'+o.label+'<small>'+o.note+'</small></span><select data-o="'+o.id+'">'+o.values.map((v,i)=>
        '<option value="'+v+'"'+(rules[o.id]===v?' selected':'')+'>'+o.names[i]+'</option>').join('')+'</select></label>').join('')+
      '<p class="note">'+T.rulesNote+'</p><button class="done">'+T.done+'</button>';
    panel.showModal();
  };
  panel.onchange = ({target:b}) => { rules[b.dataset.o]=+b.value; write('-rules',rules); };
  panel.onclick = e => { if (e.target===panel || e.target.closest('.done')) panel.close(); };
  const root=document.documentElement, sty=$('sty'), look={table:'green',back:'red',cards:'classic'};
  try { Object.assign(look,JSON.parse(Soli.store.getItem('solicards-look'))); } catch {}
  const paint = () => { for (const k in look) root.dataset[k]=look[k]; };
  paint();
  sty.innerHTML=Object.entries({table:['green','blue','wine','night'],back:['red','blue','green','black'],cards:['classic','big']}).map(([k,vs]) =>
    '<div data-row="'+k+'">'+vs.map(v=>'<button class="sw sw-'+k+'" data-k="'+k+'" data-v="'+v+'" aria-label="'+(T.styles?.[k]||k)+' '+(T.styles?.[v]||v)+'"></button>').join('')+'</div>').join('');
  sty.onclick = e => {
    if (e.target===sty) return sty.close();
    const b=e.target.closest('button'); if (!b) return;
    look[b.dataset.k]=b.dataset.v; paint();
    try { Soli.store.setItem('solicards-look',JSON.stringify(look)); } catch {}
  };
  if (T.style) $('style').setAttribute('aria-label',T.style);
  $('style').onclick=()=>sty.showModal();
  Friends.mount(Star,rules,s=>{
    clearTimeout(timer); S=s; path=[]; legal=Star.moves(S); length=1; hint=null; render();
  },(s,m)=>m.map(i=>i+1).join(' → '),[T.colors[0],T.colors[3]]);
  Friends.solo(()=>{ if (S) update(); else fresh(); });
})();
