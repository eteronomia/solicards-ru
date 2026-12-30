const Pallanguzhi = (() => {
   
  const side = i => i < 7 ? 0 : 1;
  const sum = row => row.reduce((a,b)=>a+b,0);
  const remaining = s => [sum(s.pits.slice(0,7)),sum(s.pits.slice(7))];
  const capacity = (s,n) => Math.min(7,Math.floor(n/s.rate));
  function deal(rate, pasu, match, starter, round, totals) {
    const open=totals.map(n=>Math.min(7,Math.floor(n/rate)));
    const pits=Array.from({length:14},(_,i)=>i%7<open[side(i)]?rate:0);
    const bank=totals.map((n,p)=>n-rate*open[p]);
    return {rate,pasu,match,starter,round,turn:starter,pits,open,bank,carry:bank.slice(),quiet:0};
  }
  function start(rate=6,pasu=true,match=true,starter=0) {
    return deal(rate,pasu,match,starter,1,[7*rate,7*rate]);
  }
  function refill(s) {
    if(s.end && s.end.reason==='round')
      return deal(s.rate,s.pasu,s.match,1-s.starter,s.round+1,s.end.totals);
  }
  function moves(s) {
    const a=[];
    if(!s.end) for(let i=s.turn*7;i<s.turn*7+s.open[s.turn];i++) if(s.pits[i]) a.push(i);
    return a;
  }
  function next(s,i) {
    return i%7+1<s.open[side(i)] ? i+1 : (1-side(i))*7;
  }
  function play(before,origin,frames) {
    const p=before.turn;
    if(before.end || !before.pits[origin] || side(origin)!==p) return;
    const pits=before.pits.slice(), bank=before.bank.slice(), s={...before,pits,bank};
    const last=s.last={origin,pasu:[0,0],capture:0};
    let i=origin, hand=0;
    function frame(kind) {
      if(frames) frames.push({...s,kind,i,hand,pits:pits.slice(),bank:bank.slice(),
        last:{...last,pasu:last.pasu.slice()}});
    }
    for(;;) {
      hand=pits[i]; pits[i]=0;
      frame('lift');
      while(hand) {
        i=next(s,i); hand--; pits[i]++;
        frame('drop');
        if(s.pasu && pits[i]===4) {
          pits[i]=0; bank[side(i)]+=4; last.pasu[side(i)]+=4;
          frame('pasu');
        }
      }
      last.drop=i;
      i=next(s,i);
      if(!pits[i]) break;
    }
    last.gap=i;
    frame('gap');
    i=last.target=next(s,i);
    last.capture=pits[i]; bank[p]+=pits[i]; pits[i]=0;
    frame(last.capture?'capture':'empty');
    s.turn=1-p;
    s.quiet=bank[0]===before.bank[0] && bank[1]===before.bank[1] ? s.quiet+1 : 0;
    if(s.quiet>=30 || !moves(s).length) {
       
      const left=remaining(s), totals=left.map((n,k)=>n+bank[k]);
      const reason=!s.match?'count':Math.min(...totals)<s.rate?'short':s.round>=12?'count':'round';
      const winner=reason==='round' || totals[0]===totals[1] ? null : +(totals[1]>totals[0]);
      s.end={left,totals,reason,winner};
    }
    return s;
  }

  function score(s,p) {
    if(s.end && s.end.reason!=='round')
      return s.end.winner==null ? 0 : s.end.winner===p ? 1000 : -1000;
    const left=remaining(s);
    function value(k) {
      const total=s.bank[k]+left[k];
      const available=s.match ? capacity(s,total) : 0;
      return s.bank[k]+(s.end?1:.42)*left[k]+1.6*available;
    }
    return value(p)-value(1-p);
  }
  function search(s,p,depth,alpha,beta) {
    if(!depth || s.end) return score(s,p);
    const max=s.turn===p;
    let best=max?-Infinity:Infinity;
    for(const i of moves(s)) {
      const v=search(play(s,i),p,depth-1,alpha,beta);
      if(max) { best=Math.max(best,v); alpha=Math.max(alpha,best); }
      else { best=Math.min(best,v); beta=Math.min(beta,best); }
      if(alpha>=beta) break;
    }
    return best;
  }
  function choose(s,level,random=Math.random) {
    const a=moves(s),p=s.turn;
    for(let i=a.length-1;i>0;i--) {
      const j=Math.floor(random()*(i+1));
      [a[i],a[j]]=[a[j],a[i]];
    }
    let choice=a[0],best=-Infinity;
    for(const i of a) {
      const after=play(s,i);
      const gain=after.bank[p]-s.bank[p];
      if(!level) { if(gain) return i; continue; }
      const v=level===1 ? gain-(after.bank[1-p]-s.bank[1-p]) : search(after,p,2,best,Infinity);
      if(v>best) { best=v; choice=i; }
    }
    return choice;
  }
  return {start,moves,next,play,refill,choose,remaining,capacity,side};
})();
if(typeof module==='object') module.exports=Pallanguzhi;

function pallanguzhiArt() {
  const seed='<ellipse rx="5.6" ry="3.9" fill="#ffebae" stroke="#632d16" stroke-width=".8"/><path d="M-3 -1Q0 2 3 -1" stroke="#a44a25" stroke-width="1.6" fill="none"/>';
  function seeds(n) {
    const ring=(count,r,phase)=>Array.from({length:count},(_,i)=>{
      const angle=Math.round(360*i/count)+phase;
      return '<g transform="rotate('+angle+') translate(0 -'+r+') rotate(20)">'+seed+'</g>';
    }).join('');
    if(n<=1) return n?seed:'';
    if(n<=7) return ring(n,n<4?8:12,10);
    if(n<=11) return ring(8,14,0)+ring(n-8,5,30);
     
    const scale=(3.05/Math.sqrt(n)).toFixed(3);
    return Array.from({length:n},(_,i)=>{
      const r=(18.5*Math.sqrt((i+.5)/n)).toFixed(2);
      return '<g transform="rotate('+(i*137.508).toFixed(1)+') translate(0 -'+r+') scale('+scale+')">'+seed+'</g>';
    }).join('');
  }
  function diagram(kind) {
    const start=kind==='start', pasu=kind==='pasu', gap=kind==='gap';
    const pits=start?Array(14).fill(6):[0,0,0,0,0,0,pasu||gap?0:2,pasu?4:gap?0:3,gap?2:1,0,5,0,0,0];
    const x=i=>30+54*(i<7?i:13-i);
    let art='<rect x="0" y="0" width="384" height="128" rx="10" fill="#bd713b" stroke="#6b331c" stroke-width="3"/>';
    pits.forEach((v,i)=>{
      const highlight=!start && (gap?i===10:pasu?i===7:i===6);
      art+='<g transform="translate('+x(i)+' '+(i<7?94:34)+')"><circle r="23" fill="#472313" stroke="'+(highlight?'#ffee69':'#edb372')+'" stroke-width="3"/>'+seeds(v)+'</g>';
    });
    if(!start) art+='<path d="'+(gap?'M282 34H210m8 -7l-8 7 8 7':'M354 88V49m-7 7 7-7 7 7')+'" stroke="#85fff1" fill="none" stroke-width="3.5"/>';
    return art;
  }
  return {seed,seeds,diagram};
}
if(typeof module==='object') module.exports=pallanguzhiArt();
else (() => {
  const G=Pallanguzhi, art=pallanguzhiArt();
  const $=id=>document.getElementById(id), el=id=>$('pg-'+id);
  const {t}=JSON.parse($('cfg').textContent);
  const grid=el('grid'), settings=el('settings'), result=el('result');
  const shared=new URLSearchParams(location.search).get('friend')==='local';
  let mode=+shared, s=G.start(), history=[], timer, tip, moving=false;
  const name=p=>mode?t.names[p]:p?t.cpu:t.you;
  const manual=()=>mode || !s.turn;
  const pits=[];
  for(const i of [13,12,11,10,9,8,7,0,1,2,3,4,5,6]) {
    const b=document.createElement('button');
    b.dataset.i=i;
    b.innerHTML='<svg viewBox="-24 -24 48 48" aria-hidden="true"></svg><b></b>';
    b.onclick=()=>play(i);
    grid.append(b);
    pits[i]=b;
  }
  const movingSeed=el('seed');
  movingSeed.innerHTML=art.seed;
  function outcome() {
    const e=s.end;
    if(e.reason==='round') return t.ended;
    return e.winner===null?t.draw.replace('{}',e.totals[0]):t[e.reason].replace('{}',name(e.winner)).replace('{}',s.rate);
  }
  function paint(f=s) {
    const active=!moving && !s.end && manual(), legal=active?G.moves(s):[];
    const last=f.last;
    for(const p of [0,1]) {
      const row=el('side'+p), bank=f.bank[p];
      row.querySelector('strong').textContent=name(p);
      row.classList.toggle('on',!s.end && p===s.turn);
      row.querySelector('.pg-bank').textContent=t.bank+' '+bank;
      const fill=row.querySelector('.pg-fill');
      const count=f.open[p];
      fill.hidden=count===7;
      fill.textContent=fill.hidden?'':count+' '+t.fills[count===1?0:1];
      const gains=[];
      if(last?.pasu[p]) gains.push(t.pasu+' +'+last.pasu[p]);
      if(last?.capture && p===(moving?s.turn:1-s.turn)) gains.push(t.capture+' +'+last.capture);
      row.querySelector('.pg-gain').textContent=gains.join(' · ');
    }
    pits.forEach((b,i)=>{
      const p=G.side(i), n=f.pits[i], blocked=i%7>=f.open[p];
      b.disabled=!legal.includes(i);
      b.classList.toggle('closed',blocked);
      b.classList.toggle('origin',i===last?.origin);
      b.classList.toggle('current',i===f.i || (!moving && i===last?.drop));
      b.classList.toggle('gap',i===last?.gap);
      b.classList.toggle('taken',i===last?.target && !!last.capture);
      b.classList.toggle('tip',!!tip && tip.includes(i));
      const svg=b.firstChild;
      if(svg.dataset.n!==String(n)) {
        svg.innerHTML=art.seeds(n);
        svg.dataset.n=n;
      }
      b.lastChild.textContent=blocked?'×':n;
      b.setAttribute('aria-label',name(p)+', '+t.pit+' '+(1+i%7)+', '+(blocked?t.blocked:n));
    });
    grid.dataset.turn=s.end?'':s.turn;
    el('round').textContent=t.round+' '+s.round+(s.match?' / 12':'');
    el('hand').textContent=moving?t.hand+' '+f.hand:'';
    el('status').textContent=s.end?outcome():moving?(t[f.kind]||t.sowing):
      !manual()?t.waiting:t.choose;
    el('see').hidden=!s.end;
    el('next').hidden=s.end?.reason!=='round';
    $('undo').disabled=!history.length || (!manual() && !s.end);
    $('hint').disabled=!active;
    el('level').disabled=!!mode;
  }
  function settle() {
    moving=false;
    paint();
    if(!s.end && !manual()) timer=setTimeout(()=>play(G.choose(s,+el('level').value)),850);
  }
  function play(i) {
    if(moving || !G.moves(s).includes(i)) return;
    if(manual()) { history.push(s); Soli.played(); }
    const frames=[],after=G.play(s,i,frames);
    tip=null;
    moving=true;
    let k=0;
    function advance() {
      if(k===frames.length) {
        s=after;
        if(s.end && s.end.reason!=='round') Soli.told(!mode && s.end.winner===0);
        settle();
        return;
      }
      const f=frames[k++], from=frames[k-2]?.i;
      const delay=f.kind==='drop'?(frames.length>45?125:195):f.kind==='lift'?315:500;
      if(f.kind==='drop' && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const point=i=>{
          const rect=pits[i].firstChild.getBoundingClientRect(), box=grid.getBoundingClientRect();
          return 'translate('+(rect.x+rect.width/2-box.x)+'px,'+(rect.y+rect.height/2-box.y)+'px)';
        };
        movingSeed.animate([{transform:point(from),opacity:1},{transform:point(f.i),opacity:1}],delay*.78);
        timer=setTimeout(()=>{ paint(f); timer=setTimeout(advance,delay*.22); },delay*.78);
      } else {
        paint(f);
        timer=setTimeout(advance,delay);
      }
    }
    advance();
  }
  function reset(state) {
    clearTimeout(timer);
    movingSeed.getAnimations().forEach(a=>a.cancel());
    s=state; tip=null;
    settle();
  }
  $('hint').onclick=()=>{
    const i=G.choose(s,2);
    tip=[i,G.next(s,i)];
    paint();
  };
  $('undo').onclick=()=>reset(history.pop());
  el('next').onclick=()=>reset(G.refill(s));
  function fresh(rate=s.rate,pasu=s.pasu,match=s.match) {
    Soli.round();
    history=[];
    reset(G.start(rate,pasu,match));
  }
  $('new').onclick=()=>history.length && (!s.end || s.end.reason==='round')?
    Soli.confirmNew(t,()=>fresh()):fresh();
  el('options').onclick=()=>{
    el('mode').selectedIndex=mode;
    el('rate').value=s.rate;
    el('length').selectedIndex=+!s.match;
    el('pasu').checked=s.pasu;
    settings.showModal();
  };
  settings.onclose=()=>{
    if(settings.returnValue==='apply') {
      settings.returnValue='';
      mode=el('mode').selectedIndex;
      fresh(+el('rate').value,el('pasu').checked,!el('length').selectedIndex);
    }
  };
  el('see').onclick=()=>{
    result.querySelector('h2').textContent=outcome();
    const rows=[['',name(0),name(1)],[t.previous,...s.carry],
      [t.taken,...s.bank.map((v,p)=>v-s.carry[p])],[t.left,...s.end.left],[t.total,...s.end.totals]];
    const table=result.querySelector('table');
    table.replaceChildren();
    for(const row of rows) {
      const tr=table.insertRow();
      for(const value of row) tr.insertCell().textContent=value;
    }
    result.showModal();
  };
  result.querySelector('button').onclick=()=>result.close();
  settle();
})();
