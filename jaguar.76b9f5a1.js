const Jaguar = (() => {
   
  const lines = [
    [0,1,2,3,4], [5,6,7,8,9], [10,11,12,13,14], [15,16,17,18,19], [20,21,22,23,24],
    [0,5,10,15,20], [1,6,11,16,21], [2,7,12,17,22,26,29], [3,8,13,18,23], [4,9,14,19,24],
    [0,6,12,18,24], [2,8,14], [10,16,22,27,30],
    [4,8,12,16,20], [2,6,10], [14,18,22,25,28],
    [25,26,27], [28,29,30]
  ];
  const points = Array.from({length:25},(_,i)=>[i%5,Math.floor(i/5)])
    .concat([[1,5],[2,5],[3,5],[0,6],[2,6],[4,6]]);
  const next=points.map(()=>[]), leaps=points.map(()=>[]), mask=points.map(()=>0);
  for(const line of lines) for(const row of [line,line.slice().reverse()]) {
    row.forEach((a,i)=>{
      const b=row[i+1], c=row[i+2];
      if(b!=null) { next[a].push(b); mask[a]|=1<<b; }
      if(c!=null) leaps[a].push([b,c]);
    });
  }
  const count = bits => {
    let n=0;
    for(;bits;bits&=bits-1) n++;
    return n;
  };
  const key = s => s.cat+'/'+s.dogs+'/'+s.turn;
  function start() {
    const s={cat:12,dogs:0x7fff^(1<<12),turn:0,round:0,path:[],last:[],result:null,seen:{}};
    s.seen[key(s)]=1;
    return s;
  }
  function jumps(cat,dogs) {
    return leaps[cat].filter(([b,c])=>dogs&1<<b && !(dogs&1<<c));
  }
  function trapped(cat,dogs) {
    return !(mask[cat]&~dogs) && !jumps(cat,dogs).length;
  }
  function moves(s) {
    if(s.result) return [];
    const moves=[], {cat,dogs}=s;
    if(s.turn) {
      for(let bits=dogs;bits;bits&=bits-1) {
        const from=31-Math.clz32(bits&-bits);
        for(const to of next[from]) if(to!==cat && !(dogs&1<<to)) moves.push({from,to});
      }
    } else {
      if(!s.path.length) for(const to of next[cat]) if(!(dogs&1<<to)) moves.push({from:cat,to});
      for(const [take,to] of jumps(cat,dogs)) moves.push({from:cat,to,take});
    }
    return moves;
  }
   
  function play(s,m) {
    if(s.result) throw Error('Game over');
    const t={...s};
    if(m==null) {
      if(!s.path.length) throw Error('No sequence');
    } else {
      const move=moves(s).find(x=>x.from===m.from && x.to===m.to);
      if(!move) throw Error('Illegal move');
      const {from,to,take}=move;
      t.last=s.path.length ? [...s.path,to] : [from,to];
      if(s.turn) t.dogs^=(1<<from)|(1<<to);
      else t.cat=to;
      if(take!=null) {
        t.dogs^=1<<take;
        if(count(t.dogs)===9) t.result='five';
        else if(jumps(to,t.dogs).length) { t.path=t.last; return t; }
      }
    }
    t.path=[];
    t.round++;
    t.turn^=1;
    if(!t.turn && trapped(t.cat,t.dogs)) t.result='closed';
    const k=key(t), times=(s.seen[k]||0)+1;
    t.seen={...s.seen,[k]:times};
    if(!t.result && times===3) t.result='draw';
    return t;
  }
   
  function branches(cat,dogs,turn,chain=false,deep=true) {
    const out=[];
    if(turn) {
      for(let bits=dogs;bits;bits&=bits-1) {
        const from=31-Math.clz32(bits&-bits);
        for(const to of next[from]) if(to!==cat && !(dogs&1<<to))
          out.push({cat,dogs:dogs^(1<<from)^(1<<to),move:{from,to}});
      }
    } else {
      function visit(a,d,first) {
        if(count(d)===9) return;
        for(const [take,to] of jumps(a,d)) {
          const left=d^(1<<take), move=first||{from:a,to,take};
          if(deep) visit(to,left,move);
          out.push({cat:to,dogs:left,move});
        }
      }
      visit(cat,dogs,null);
      if(chain) out.push({cat,dogs,move:null});
      else for(const to of next[cat]) if(!(dogs&1<<to)) out.push({cat:to,dogs,move:{from:cat,to}});
    }
    return out;
  }

   
  function freedom(cat,dogs) {
    let n=0;
    for(const to of next[cat]) if(!(dogs&1<<to) && ((mask[to]&~dogs&~(1<<cat)) || jumps(to,dogs).length)) n++;
    for(const [over,to] of leaps[cat]) if(dogs&1<<over && !(dogs&1<<to)) n++;
    return n;
  }
  function evaluate(cat,dogs,deep) {
    const left=count(dogs);
    if(left===9) return 10000;
    const free=freedom(cat,dogs);
    if(!free && trapped(cat,dogs)) return -10000;
    let value=(14-left)*100+free*5;
    if(!deep) value+=count(mask[cat]&~dogs);
    if(deep) {
       
      const exits=jumps(cat,dogs);
      if(cat>=25 && !(mask[cat]&~dogs&1<<22) && !exits.some(([,to])=>to<=22)) value-=25;
      value+=exits.length*15;
      for(const to of next[cat]) if(!(dogs&1<<to)) value+=count(mask[to]&~dogs);
      value-=Math.min(4,points[cat][1])*2;
    }
    return value;
  }
  function search(cat,dogs,turn,depth,deep,alpha,beta) {
    if(!depth || count(dogs)===9 || trapped(cat,dogs)) return evaluate(cat,dogs,deep);
    let score=turn?Infinity:-Infinity;
    for(const b of branches(cat,dogs,turn,false,deep)) {
      const v=search(b.cat,b.dogs,1-turn,depth-1,deep,alpha,beta);
      if(turn) { score=Math.min(score,v); beta=Math.min(beta,score); }
      else { score=Math.max(score,v); alpha=Math.max(alpha,score); }
      if(alpha>=beta) break;
    }
    return score;
  }
   
  const distance=points.map(([x,y])=>points.map(([u,v])=>Math.max(Math.abs(x-u),Math.abs(y-v))));
  function choose(s,level,random=Math.random) {
    const pick=list=>list[Math.floor(random()*list.length)];
    if(level===0) {
      const all=moves(s);
      const best=all.filter(m=>s.turn ? mask[s.cat]&1<<m.to : m.take!=null);
      return pick(best.length ? best : all);
    }
    const deep=level===2;
    let best=-Infinity, choices=[];
    for(const b of branches(s.cat,s.dogs,s.turn,!!s.path.length,deep)) {
      const repeats=s.seen[key({...b,turn:1-s.turn})]||0;
      const score=search(b.cat,b.dogs,1-s.turn,deep?3:1,deep,-Infinity,Infinity);
      let value=score*(s.turn?-1:1);
      if(Math.abs(score)<10000) {
        if(s.turn) {
          const d=distance[s.cat];
          value+=(d[b.move.from]-d[b.move.to])*1.5;
        }
         
        value+=repeats*(s.round>=100?50:deep?-40:-5);
      }
      if(value>best) { best=value; choices=[]; }
      if(value===best) choices.push(b.move);
    }
    return pick(choices);
  }
  const partner=s=>Math.floor(s.round/2)%2;
  return {lines,points,next,mask,leaps,count,jumps,trapped,key,start,moves,play,choose,partner};
})();
if(typeof module==='object') module.exports=Jaguar;

function jaguarArt(G) {
  const xy=i=>[50+G.points[i][0]*61,50+G.points[i][1]*47];
  const line=path=>path.map(i=>xy(i).join(',')).join(' ');
  const dog='<circle r="19" fill="#192d3c" stroke="#1b1512" stroke-width="1.5"/><circle r="15.7" fill="#275274" stroke="#ffe8b6" stroke-width="1.8"/><path fill="#fff1d2" fill-rule="evenodd" d="M0-12 5-5 12 0 5 5 0 12-5 5-12 0-5-5Z M0-5 5 0 0 5-5 0Z"/>';
  const cat='<path fill="#faab28" stroke="#461e0d" stroke-width="2.4" d="M-10-21H10L21-10V10L10 21H-10L-21 10V-10Z"/><path fill="#572707" d="M0-9 9 0 0 9-9 0Z"/>'+
    Array.from({length:8},(_,i)=>`<circle transform="rotate(${i*45})" cy="-14" r="3" fill="#48200c"/>`).join('');
  const token=side=>`<svg class="jg-token" viewBox="-24 -24 48 48" aria-hidden="true">${side?dog:cat}</svg>`;
  const graph=G.lines.map(p=>`<polyline points="${line(p)}"/>`).join('');
  const labels=[...'ABCDE'].map((c,i)=>`<text x="${50+i*61}" y="22">${c}</text>`).join('')+
    Array.from({length:7},(_,i)=>`<text x="14" y="${54+i*47}">${i+1}</text>`).join('');
  function diagram(kind) {
    const {points,start}=G;
    const opening=kind==='start' || kind==='step';
    const catAt=opening?12:28;
    const dogs=opening ? points.map((_,i)=>i).filter(i=>start().dogs&1<<i) :
      kind==='corner' ? [25,29,30] : kind==='chain' ? [25,23] : [25];
    const route={step:[12,17],take:[28,22],chain:[28,22,24],corner:[28,22]}[kind];
    const piece=(i,mark)=>`<g transform="translate(${xy(i)})">${mark}</g>`;
    const arrows=route?route.slice(1).map((b,j)=>{
      const [x,y]=xy(route[j]),[u,v]=xy(b);
      const angle=Math.atan2(v-y,u-x)*180/Math.PI;
      return `<path transform="translate(${u} ${v}) rotate(${angle})" d="M-20-10 0 0-20 10" fill="none" stroke="#ad2815" stroke-width="7"/>`;
    }).join(''):'';
    return `<rect width="344" height="376" fill="#edca91" rx="6"/><g stroke="#75441f" stroke-width="3" fill="none">${graph}</g>`+
      points.map((_,i)=>piece(i,'<circle r="5" fill="#63361b"/>')).join('')+
      (route?`<polyline points="${line(route)}" fill="none" stroke="#ad2815" stroke-width="6"/>`:'')+arrows+
      dogs.map(i=>piece(i,dog)).join('')+piece(catAt,cat)+
      (kind==='corner'?labels.replaceAll('<text ','<text fill="#63361b" text-anchor="middle" font-size="23" font-weight="bold" '):'');
  }
  return {xy,line,token,graph,labels,diagram};
}
if(typeof module==='object') module.exports=jaguarArt(require('./jaguar-rules.js'));
else
(() => {
  const G=Jaguar, $=id=>document.getElementById(id), el=id=>$('jg-'+id);
  const {t}=JSON.parse($('cfg').textContent);
  const grid=el('grid'), settings=el('settings'), result=el('result'), level=el('level');
  const coord=i=>'ABCDE'[G.points[i][0]]+(1+G.points[i][1]);
  const {xy,line,token,graph,labels}=jaguarArt(G);
  let mode=new URLSearchParams(location.search).get('friend')==='local'?2:0;
  let s,history,from,tip,timer;
  const mine=()=>!s.result && (mode>1 || mode===s.turn);
  function render() {
    const moves=G.moves(s), selected=s.path.length?s.cat:from;
    const acting=mine(), taken=14-G.count(s.dogs);
    $('undo').disabled=!history.length || (!acting && !s.result);
    $('hint').disabled=!acting;
    level.disabled=mode>1;
    el('players').innerHTML=t.names.map((name,i)=>{
      const active=!s.result && s.turn===i;
      const n=1+Math.floor((s.round+1-i)/2)%2;
      const title=mode===3 ? t.pairs[i]+' · '+n : name+(mode<2?' · '+(mode===i?t.you:t.cpu):'');
      return `<strong class="${active?'on':''}">${token(i)}${title}</strong>`;
    }).join('');
    el('taken').innerHTML=`${t.taken} <b>${taken}/5</b> ${token(1).repeat(taken)}`;
    el('stop').hidden=!(s.path.length && acting);
    el('status').textContent=s.result?t[s.result]:'';
    el('players').hidden=!!s.result;
    el('see').hidden=!s.result;
    const trace=s.last.length?`<polyline class="jg-trace" points="${line(s.last)}"/>`:'';
    grid.innerHTML=`<svg viewBox="0 0 344 376" aria-hidden="true"><g>${graph}</g>${labels}${trace}</svg>`;
    for(let i=0;i<G.points.length;i++) {
      const side=s.cat===i?0:s.dogs&1<<i?1:-1;
      const btn=document.createElement('button'), [x,y]=xy(i);
      const source=acting && moves.some(m=>m.from===i);
      const target=acting && moves.some(m=>m.from===selected && m.to===i);
      btn.dataset.i=i;
      btn.disabled=!(source || target) || !!s.path.length && source;
      btn.setAttribute('aria-label',(side<0?t.empty:side?t.dog:t.names[0])+' '+coord(i));
      btn.style.left=x/344*100+'%';
      btn.style.top=y/376*100+'%';
      btn.classList.toggle('jg-from',i===s.last[0]);
      btn.classList.toggle('jg-last',i===s.last.at(-1));
      btn.classList.toggle('jg-dim',!s.result && side!==s.turn);
      btn.classList.toggle('jg-selected',i===selected);
      btn.classList.toggle('jg-target',target);
      btn.classList.toggle('jg-hint',tip?.from===i || tip?.to===i);
      if(side>=0) btn.innerHTML=token(side);
      grid.append(btn);
    }
  }
  function update() {
    clearTimeout(timer);
    from=-1; tip=null;
    render();
    if(!mine() && !s.result) timer=setTimeout(()=>move(G.choose(s,+level.value)),600);
  }
  function move(m) {
    if(mine() && !s.path.length) history.push(s);
    if(mine()) Soli.played();
    s=G.play(s,m);
    if(s.result) Soli.told((mode===0 && s.result==='five') || (mode===1 && s.result==='closed'));
    update();
    if(m && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const [x,y]=xy(m.from), [u,v]=xy(m.to);
      const dx=(x-u)*grid.clientWidth/344, dy=(y-v)*grid.clientHeight/376;
      grid.querySelector('.jg-last svg').animate([{transform:`translate(${dx}px,${dy}px)`},{transform:'none'}],210);
    }
  }
  grid.onclick=e=>{
    const b=e.target.closest('button');
    if(!mine() || !b || b.disabled) return;
    const i=+b.dataset.i;
    tip=null;
    if(b.classList.contains('jg-target')) move({from:s.path.length?s.cat:from,to:i});
    else { from=from===i?-1:i; render(); }
    if(!e.detail) grid.querySelector('.jg-target,button:enabled')?.focus({preventScroll:true});
  };
  $('hint').onclick=()=>{
    if(!mine()) return;
    tip=G.choose(s,2);
    if(!tip) tip=G.moves(s)[0];
    from=tip.from;
    render();
  };
  $('undo').onclick=()=>{ if(history.length) { s=history.pop(); update(); } };
  el('stop').onclick=()=>move(null);
  function fresh() {
    Soli.round();
    history=[];
    s=G.start();
    update();
  }
  $('new').onclick=()=>s.round || s.path.length ? Soli.confirmNew(t,fresh) : fresh();
  el('options').onclick=()=>{
    el('mode').value=mode;
    settings.returnValue='';
    settings.showModal();
  };
  settings.onclose=()=>{
    if(settings.returnValue==='apply') { mode=+el('mode').value; fresh(); }
  };
  el('see').onclick=()=>{
    const closed=s.result==='closed', points=closed?G.next[s.cat]:s.last;
    result.querySelector('h2').textContent=t[s.result];
    const [left,path]=result.querySelectorAll('p');
    left.textContent=t.left+' · '+G.count(s.dogs);
    path.textContent=(closed?t.exits:s.result==='five'?t.path:t.last)+' · '+points.map(coord).join(closed?', ':' → ');
    result.showModal();
  };
  result.querySelector('button').onclick=()=>result.close();
  fresh();
})();
