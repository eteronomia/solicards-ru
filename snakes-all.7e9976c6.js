// The keys are the only squares that trigger a climb or a slide.
var Snakes=(()=>{
  const jumps={2:23,5:25,12:33,48:69,31:50,36:78,46:66,60:81,73:94,
    30:9,40:20,43:17,54:27,85:56,89:70,98:62};
  const cell=n=>{ const row=Math.floor((n-1)/10), x=(n-1)%10; return [row%2?9-x:x,9-row]; };
  function start({players=2,exact=false,friends=false,mx=false}={}) {
    return {players,mx,exact,friends,b:Array(players).fill(1),wait:Array(players).fill(false),p:0,sixes:0,over:false};
  }
  // The same single draw for every seat. Return the walk separately from the forced jump.
  function roll(s,random=Math.random) {
    if(s.over) return;
    const p=s.p, from=s.b[p], d=1+Math.floor(random()*6), walk=[];
    s.sixes=d===6?s.sixes+1:0;
    let to=from, note='';
    if(s.mx && s.sixes===3) {
      to=1; s.wait[p]=true; note='reset';
    } else if(s.wait[p] && d!==6) note='waitSix';
    else {
      s.wait[p]=false;
      if(s.mx && s.exact && from+d>100) note='stay';
      else {
        for(let i=1;i<=d;i++) {
          const n=from+i;
          walk.push(n>100?200-n:n);
          if(n===100 && !s.exact) break;
        }
        const land=walk.at(-1);
        to=jumps[land]||land;
        if(to!==land) note=to>land?'ladder':'snake';
      }
    }
    s.b[p]=to;
    s.over=to===100;
    if(!s.over && (d!==6 || note==='reset')) {
      s.p=(p+1)%s.b.length; s.sixes=0;
    }
    return s.last={p,d,from,walk,to,note};
  }
  return {start,roll,jumps,cell};
})();
if(typeof module!=='undefined') module.exports=Snakes;
(()=>{
  const G=Snakes, $=id=>document.getElementById(id), cfg=JSON.parse($('cfg').textContent), T=cfg.t;
  const root=document.documentElement, key='solicards-snakes-'+root.lang, board=$('board'), panel=$('rulesBox'), sty=$('sty');
  const read=(k,d)=>{ try { return JSON.parse(Soli.store.getItem(k))??d; } catch { return d; } };
  const write=(k,v)=>{ try { Soli.store.setItem(k,JSON.stringify(v)); } catch {} };
  const look={table:'green',...read('solicards-look',{})}, quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const defaults={mx:root.lang==='es',...Object.fromEntries(cfg.options.map(o=>[o.id,o.def]))};
  let S=read(key,null)||G.start(defaults), timer, moving=false;
  const colors=['#d12b39','#165ac5','#ffbd18','#138353'];
  const marks=['<circle r="19"/>','<path d="M0 -26 26 19H-26Z"/>','<path d="M0 -26 25 0 0 26 -25 0Z"/>','<rect x="-18" y="-18" width="36" height="36"/>'];
  const token=p=>'<svg viewBox="-50 -50 100 100" aria-hidden="true"><circle r="46" fill="'+colors[p]+'" stroke="#311b12" stroke-width="7"/><circle r="38" fill="none" stroke="#fff9" stroke-width="5"/><g fill="'+(p===2?'#49280b':'#fff9e6')+'">'+marks[p]+'</g></svg>';
  const xy=n=>{ const [x,y]=G.cell(n); return [x*100+68,y*100+67]; };
  function field() {
    let tiles='', numbers='', routes='', k=0;
    for(let n=1;n<=100;n++) {
      const [x,y]=G.cell(n), fill=n===100||n===1?'#ffcd61':(x+y)%2?'#fff5d8':['#abe2d0','#b6dded','#ffccad','#cfe6a3'][(x+2*y)%4];
      tiles+='<rect x="'+x*100+'" y="'+y*100+'" width="100" height="100" fill="'+fill+'"/>';
      const right=[18,12,52,36,57,73].includes(n);
      numbers+='<text x="'+(x*100+(n===100?50:right?74:25))+'" y="'+(y*100+34)+'" stroke="'+fill+'">'+n+'</text>';
    }
    for(const [a,b] of Object.entries(G.jumps)) {
      let [x,y]=xy(+a), [u,v]=xy(b);
      if(b>a && x!==u) { x-=18; u-=18; }
      const len=Math.hypot(u-x,v-y);
      const path=(d,c,w,attr='')=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" '+attr+'/>';
      const route=d=>path(d,'transparent',1,'id="route'+a+'"');
      routes+='<g id="link'+a+'">';
      if(b>a) {
        const angle=Math.atan2(u-x,y-v)*180/Math.PI, count=Math.round(len/31);
        let wood='M-13 6V-'+len+'M13 6V-'+len;
        for(let i=0;i<count;i++) wood+='M-13 -'+((i+.5)*len/count)+'h26';
        routes+=route('M'+x+' '+y+'L'+u+' '+v)+'<g transform="translate('+x+' '+y+') rotate('+angle+')">'+path(wood,'#713716',11)+path(wood,'#ef9534',6)+path(wood,'#ffd77e',2)+'</g>';
      } else {
        const [edge,skin]=[['#872027','#ef5341'],['#472474','#9855c9'],['#00535b','#0eaa9b']][k++%3];
        // Bends pass between the printed numbers.
        const bends={
          30:'C930 838 1002 834 945 871 S835 858 868 967',
          40:'C44 739 103 749 68 782 S83 847 68 867',
          43:'C248 698 393 646 369 719 S399 810 368 867',
          54:'C710 538 628 551 662 589 S657 698 668 767',
          85:'C497 242 408 254 463 299 S459 395 468 467',
          89:'C829 275 957 239 969 296 S938 342 968 367',
          98:'C276 220 140 119 172 219 S157 305 168 367'
        };
        const d='M'+x+' '+y+bends[a];
        routes+=route(d)+path(d,edge,31)+path(d,skin,23)+path(d,'#fff0ad',8,'stroke-dasharray="2 24"')+
          '<g transform="translate('+x+' '+y+') rotate(20)"><path d="M-25 5l-13 9m-6 -4 6 4v7" stroke="#b22038" stroke-width="5"/><ellipse rx="29" ry="22" fill="'+skin+'" stroke="'+edge+'" stroke-width="5"/>'+
          [-12,11].map(cx=>'<circle cx="'+cx+'" cy="-9" r="10" fill="white"/><circle cx="'+(cx-3)+'" cy="-8" r="5" fill="#28162b"/>').join('')+'<path d="M-13 6q9 10 18 2" stroke="'+edge+'" stroke-width="4"/></g>';
      }
      routes+='</g>';
    }
    return '<svg viewBox="0 0 1000 1000" aria-hidden="true">'+tiles+'<g fill="none" stroke-linecap="round" stroke-linejoin="round">'+routes+'</g><g font-size="36" font-weight="700" fill="#302b24" text-anchor="middle" paint-order="stroke" stroke-width="6">'+numbers+'</g></svg>';
  }
  board.innerHTML='<div class="track">'+field()+'<div id="men"></div></div><div class="players"></div><div class="turn"><button id="roll"></button><div aria-live="polite"></div></div>';
  const find=name=>board.querySelector('.'+name), label=p=>S.friends||p?T.colors[p]:T.you;
  const cpu=()=>!S.friends && S.p!==0;
  function pieces(b,point) {
    $('men').innerHTML=b.map((n,p)=>{
      const group=b.flatMap((m,i)=>m===n?[i]:[]), j=group.indexOf(p), many=group.length>2;
      const [x,y]=point && p===S.last.p?point:xy(n);
      const dx=group.length===1?-18:many?(j%2)*30-33:j*43-39, dy=many?(j>>1)*27-12:0;
      return '<div style="left:'+(x+dx)/10+'%;top:'+(y+dy)/10+'%;width:'+(many?2.85:group.length>1?4.3:5.7)+'%">'+token(p)+'</div>';
    }).join('');
  }
  function paint() {
    const m=S.last, p=moving?m.p:S.p, d=m?.d||5, dots=['','5','19','159','1379','13579','134679'][d];
    const b=S.b.slice(); if(moving) b[p]=m.from;
    pieces(b);
    find('players').innerHTML=b.map((n,i)=>'<span class="'+(p===i?'on':'')+'">'+token(i)+label(i)+' <b>'+n+'</b></span>').join('');
    const button=$('roll'), action=moving?T.skip:cpu()?T.auto:S.wait[p]?T.waitSix:S.sixes?T.againRoll:T.roll;
    button.disabled=!moving && (cpu()||S.over);
    board.dataset.turn = !moving && !cpu() && !S.over ? 'me' : '';
    button.innerHTML='<span class="'+(moving?'spin':'')+'">'+[...dots].map(x=>'<i style="grid-area:'+Math.ceil(x/3)+'/'+((x-1)%3+1)+'"></i>').join('')+'</span>';
    button.setAttribute('aria-label',action+' '+d);
    const note=m?.note, jump=note==='snake'||note==='ladder';
    const result=!m?'':token(m.p)+(note==='waitSix'||note==='stay'
      ?T.stay
      :(note?T[note]+' ':'')+(jump?m.walk.at(-1):m.from)+' → '+m.to);
    find('turn').lastChild.innerHTML='<strong>'+label(p)+' · '+action+'</strong><small>'+(moving?T.rolling+' · '+d:result|| (S.exact?T.exactOn:T.normal))+'</small>';
    board.querySelector('.lit')?.classList.remove('lit');
    if(jump && !moving) $('link'+m.walk.at(-1)).classList.add('lit');
  }
  function finish() {
    $('end').querySelector('.fan').innerHTML=token(S.p);
    $('endh').textContent=S.friends||S.p?T.winner.replace('{}',S.mx?label(S.p).toLowerCase():label(S.p)):T.won;
    $('endb').innerHTML='<table>'+S.b.map((n,i)=>'<tr><th>'+token(i)+label(i)+'</th><td>'+n+'</td></tr>').join('')+'</table>';
    $('endgo').textContent=T.again; $('end').hidden=false;
    board.closest('.desk').inert=true; $('endgo').focus({preventScroll:true});
  }
  function ready() {
    clearTimeout(timer); moving=false; paint();
    if(S.over) return finish();
    if(cpu() && !panel.open && !sty.open) timer=Computer.schedule(roll,S.last.note?900:500);
  }
  function roll() {
    if(moving||S.over||panel.open||sty.open) return;
    if(!cpu()) Soli.played();
    const m=G.roll(S), b=S.b.slice(), land=m.walk.at(-1), path=$('route'+land);
    write(key,S);
    if(quiet) return ready();
    moving=true; paint();
    let i=0, step=0;
    function walk() {
      if(i<m.walk.length) {
        b[m.p]=m.walk[i++]; pieces(b);
        timer=setTimeout(walk,i===m.walk.length?190:95);
      } else if(path && step<16) {
        const {x,y}=path.getPointAtLength(path.getTotalLength()*++step/16);
        pieces(b,[x,y]); timer=setTimeout(walk,25);
      } else ready();
    }
    timer=setTimeout(walk,m.walk.length?210:400);
  }
  board.onclick=e=>{ if(moving) ready(); else if(!cpu() && e.target.closest('#roll')) roll(); };
  function fresh(options=S) {
    Computer.reset(); S=G.start(options); write(key,S); ready(); }
  $('new').onclick=()=>{ if(!S.last || confirm(T.sure)) fresh(); };
  $('endgo').onclick=()=>{ $('end').hidden=true; board.closest('.desk').inert=false; fresh(); };
  $('rules').onclick=()=>{
    panel.innerHTML='<h2>'+T.rules+'</h2>'+cfg.options.map(o=>'<label class="opt"><span>'+o.label+'</span><select data-o="'+o.id+'">'+o.values.map((v,i)=>
      '<option value="'+i+'"'+(S[o.id]===v?' selected':'')+'>'+o.names[i]+'</option>').join('')+'</select></label>').join('')+'<button class="done">'+T.start+'</button>';
    panel.showModal();
  };
  panel.onclick=e=>{
    if(e.target===panel) panel.close();
    if(e.target.closest('.done') && (!S.last || confirm(T.sure))) {
      const options={...defaults};
      for(const o of cfg.options) options[o.id]=o.values[panel.querySelector('[data-o="'+o.id+'"]').value];
      panel.close(); fresh(options);
    }
  };
  function resume() { if(!moving && !S.over && cpu() && !panel.open && !sty.open) ready(); }
  panel.onclose=sty.onclose=resume;
  function dress() { root.dataset.table=look.table; }
  sty.innerHTML='<div data-row="table">'+['green','blue','wine','night'].map(v=>'<button class="sw sw-table" data-v="'+v+'" aria-label="'+(T.styles?.[v]||v)+'"></button>').join('')+'</div>';
  sty.onclick=({target:b})=>{ if(b===sty) sty.close(); if(b.dataset.v) { look.table=b.dataset.v; dress(); write('solicards-look',look); } };
  $('style').onclick=()=>sty.showModal();
  board.closest('main').classList.add('snakes-page');
  dress(); ready();
  // From the page of games for two: the same choices, with one device for everyone already set.
  if (new URLSearchParams(location.search).has('friend') && !S.friends) {
    $('rules').onclick();
    panel.querySelector('[data-o=friends]').value=1;
  }
})();
