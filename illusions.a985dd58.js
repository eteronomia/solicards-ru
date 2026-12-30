 
const Illusions = (() => {
  const across = 'left right same', stacked = 'top bottom same', binary = 'yes no';
  const items = Object.freeze([
    ['tips', stacked], ['dots', binary], ['circles', across], ['tiles', binary],
    ['vase', 'vase faces both'], ['rails', stacked], ['grey', across], ['fan', binary],
    ['gap', binary], ['bars', across], ['cube', 'top bottom both'], ['cuts', binary],
    ['rings', across], ['turn', binary], ['marks', across], ['corner', 'up flat same'],
    ['bands', stacked], ['mask', binary], ['fall', 'rise sink still'], ['disc', 'red cyan none']
  ].map(([id,keys]) => Object.freeze({id,choices:Object.freeze(keys.split(' '))})));
  const index = id => items.findIndex(x=>x.id===id);
  const start = () => ({v:1, at:0, picks:items.map(()=>null), proof:false, result:false});
  const done = s => s.picks.every(p=>p!==null);
  function valid(s) {
    return s?.v===1 && Number.isInteger(s.at) && !!items[s.at] &&
      Array.isArray(s.picks) && s.picks.length===items.length &&
      items.every(({choices},i)=>s.picks[i]===null || choices.includes(s.picks[i])) &&
      typeof s.proof==='boolean' && (!s.proof || s.picks[s.at]!==null) &&
      typeof s.result==='boolean' && (!s.result || done(s));
  }
  function restore(json) {
    try {
      const s=JSON.parse(json);
      if(valid(s)) return {v:1,at:s.at,picks:s.picks,proof:s.proof,result:s.result};
    } catch {}
    return start();
  }
  function play(s,action,value) {
    const {at,picks}=s, answered=picks[at]!==null;
    if(action==='open') {
      const i=index(value);
      return i<0?s:{...s,at:i,proof:picks[i]!==null};
    }
    if(action==='answer' && !answered && items[at].choices.includes(value)) {
      const copy=picks.slice();
      copy[at]=value;
      return {...s,picks:copy,proof:true};
    }
    if(action==='toggle' && answered) return {...s,proof:!s.proof};
    if(action==='next' && answered && !done(s)) {
      for(let n=1;n<items.length;n++) {
        const i=(at+n)%items.length;
        if(picks[i]===null) return {...s,at:i,proof:false};
      }
    }
    if(action==='result' && done(s)) return {...s,result:true};
    if(action==='again' && done(s)) return start();
    return s;
  }
  function review(s,ui) {
    return items.map(({id},i)=>({id,question:ui.cards[i][0],answer:ui[s.picks[i]]??null,fact:ui.cards[i][1]}));
  }
  return {items,index,start,valid,restore,done,play,review};
})();
if (typeof module !== 'undefined') module.exports = Illusions;

 
const IllusionArt = (() => {
  const ink='#182937', red='#bb392a', blue='#136982', paper='#fffdf6';
  const each=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const rect=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
  const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const path=(d,c,stroke='none',w=1)=>`<path d="${d}" fill="${c}" stroke="${stroke}" stroke-width="${w}"/>`;
  const line=(x,y,X,Y,c=ink,w=3)=>path(`M${x} ${y}L${X} ${Y}`,'none',c,w);
  const group=(t,body)=>`<g transform="${t}">${body}</g>`;
  const move=(x,y,body)=>group(`translate(${x} ${y})`,body);
  const levels=fn=>fn(61,1)+fn(159,-1);
  const centers=fn=>fn(84,0)+fn(236,1);
  const guides=(a,b)=>[a,b].map(x=>line(x,41,x,179,blue,1.5)).join('');
  function cube(front) {
    const square=(x,y,c)=>rect(x,y,106,106,c)+path(`M${x} ${y}h106v106h-106Z`,'none',ink,3);
    const a=square(80,82,front===1?'#9dd2df':'none'), b=square(134,32,front===2?'#f7ca78':'none');
    const edges=each(4,i=>{
      const x=80+106*(i%2), y=82+106*(i>>1);
      return line(x,y,x+54,y-50);
    });
    return front===1?b+edges+a:a+edges+b;
  }
  function vase(split) {
    const edge='M0 10H71 Q75 20 57 29 Q33 41 36 59 Q37 65 22 82 Q18 88 34 88 L30 97 Q27 101 37 104 Q28 109 34 112 L40 117 Q34 134 50 135 Q76 134 69 155 Q65 170 37 181 Q30 186 36 194 H73 V210 H0Z';
    const shape=path(edge.replace('M0 10','M-1 10').replace('H0Z','H-1Z'),ink);
    const pot=group('translate(160 0) scale(-1 1)',shape)+move(160,0,shape);
    if(!split) return pot;
    const side=path(edge.replace('M0 10','M126 10').replace('H0Z','H126Z'),blue);
    return pot+move(181,0,side)+group('translate(139 0) scale(-1 1)',side);
  }
  function beams(split) {
     
     
    const h=10*Math.sqrt(3);
    const side=[[-10,-6*h],[10,-6*h],[95,2.5*h],[-55,2.5*h],[-45,1.5*h],[65,1.5*h]];
    return each(3,i=>group(`translate(160 128) rotate(${120*i}) translate(${split?15:0} 0)`,
      path('M'+side.map(p=>p.join(' ')).join('L')+'Z',[blue,'#82c4ce',ink][i],ink,1.6)));
  }
  function image(id,proof=false,phase=0,clear=false) {
    let b='';
    switch(id) {
      case 'tips':
        b=levels((y,s)=>line(76,y,244,y,ink,4)+(proof?'':[76,244].map((x,i)=>
          dot(x,y,2,ink)+[-1,1].map(d=>line(x,y,x+s*(i?-30:30),y+d*23,ink,4)).join('')).join('')))+(proof?guides(76,244):'');
        break;
      case 'dots':
        b=rect(21,11,278,198,proof?'#dadee1':'#121315')+each(6,i=>rect(55+i*40,11,10,198,'#fff'))+
          each(4,i=>rect(21,45+i*40,278,10,'#fff'));
        break;
      case 'circles':
        b=centers((x,i)=>(proof?'':each(i?10:6,j=>{
          const t=2*Math.PI*j/(i?10:6), r=i?32:52;
          return dot(x+r*Math.cos(t),110+r*Math.sin(t),i?7:22,ink);
        }))+dot(x,110,19,red));
        if(proof) b+=line(58,91,262,91,blue,1)+line(58,129,262,129,blue,1);
        break;
      case 'tiles':
        b=rect(16,14,288,192,proof?paper:'#858585')+each(8,j=>{
          const y=14+j*24;
          if(proof) return line(16,y+23,304,y+23,ink,2);
          const offset=[0,12,24,12][j%4];
          return each(13,i=>{
            const x=i*24-offset, l=Math.max(0,x), r=Math.min(288,x+24);
            return r<=l?'':rect(16+l,y,r-l,22,i%2?ink:'#fff');
          });
        });
        break;
      case 'vase': b=vase(proof); break;
      case 'rails':
        b=(proof?guides(112,208):line(29,206,125,14)+line(291,206,195,14)+
           [21,34,50,73,103,140,184].map(y=>line(122-y/2,y,198+y/2,y,ink,3)).join(''))+
          levels(y=>line(112,y,208,y,red,9));
        break;
      case 'grey':
        b=(proof?rect(85,89,150,42,'#898989'):rect(10,30,150,160,'#191919')+rect(160,30,150,160,'#fff'))+
          rect(55,80,60,60,'#898989')+rect(205,80,60,60,'#898989');
        break;
      case 'fan':
        if(!proof) b=each(24,i=>{
          const t=i*Math.PI/24, k=Math.min(146/Math.abs(Math.cos(t)),96/Math.abs(Math.sin(t)));
          const dx=k*Math.cos(t),dy=k*Math.sin(t);
          return line(160-dx,110-dy,160+dx,110+dy,ink,1.5);
        });
        b+=line(13,77,307,77,red,4)+line(13,143,307,143,red,4);
        break;
      case 'gap':
        b=each(3,i=>group(`translate(160 132) rotate(${120*i}) translate(0 -86) rotate(${proof?180:0})`,
          path('M0 0 L-19 32.909 A38 38 0 1 1 19 32.909 Z',ink)));
        break;
      case 'bars':
        b=centers((x,i)=>proof?path(`M${x-60} 50h120v120h-120Z`,'none',ink,2):
          each(15,j=>i?rect(x-60+116*j/14,50,4,120,ink):rect(x-60,50+116*j/14,120,4,ink)));
        break;
      case 'cube':
        b=proof?group('translate(-45 23) scale(.78)',cube(1))+group('translate(115 23) scale(.78)',cube(2)):cube(0);
        break;
      case 'cuts':
        b=each(6,i=>{
          const x=45+i*46, d=i%2?12:-12;
          return line(x,17,x,203,ink,3)+(proof?'':each(10,j=>line(x-15,29+j*18-d,x+15,29+j*18+d,blue,2)));
        });
        break;
      case 'rings':
        b=centers((x,i)=>(proof?'':dot(x,110,i?69:33,ink)+dot(x,110,i?66:30,paper))+dot(x,110,24,red));
        if(proof) b+=line(48,86,272,86,blue,1)+line(48,134,272,134,blue,1);
        break;
      case 'turn': b=beams(proof); break;
      case 'marks':
        b=line(30,110,290,110,ink,2)+[30,160,290].map(x=>line(x,81,x,139,red,4)).join('')+
          (proof?'':each(9,i=>line(43+13*i,85,43+13*i,135,ink,2)));
        break;
      case 'corner':
        b=path('M88 38V182H232','none',ink,4);
        if(proof) b+=line(88,38,232,38,blue,2)+line(232,38,232,182,blue,2);
        break;
      case 'bands': {
        const band=path('M-100 0 A156.25 156.25 0 0 0 100 0 L68 -38.42 A106.25 106.25 0 0 1 -68 -38.42 Z',blue);
        b=move(144,70,band)+move(proof?144:176,146,band);
        if(proof) b+=line(44,55,44,165,blue,1.5)+line(244,55,244,165,blue,1.5);
        break;
      }
      case 'mask':
        b=line(48,194,272,26,red,4)+(proof?'':rect(121,13,78,194,ink));
        break;
      case 'fall': {
        const p=proof?0:((phase%36)+36)%36;
        b=rect(28,16,264,188,'#b3d5d9')+each(8,j=>{
          const y=-18+j*36+p, top=Math.max(16,y), bottom=Math.min(204,y+16);
          return bottom>top?rect(28,top,264,bottom-top,blue):'';
        })+dot(160,110,6,paper)+dot(160,110,3,ink);
        if(proof) b+=path('M151 167V88H130L160 52L190 88H169V167Z',paper,ink,2);
        break;
      }
      case 'disc':
        b=rect(10,10,300,200,'#fff')+(!clear&&!proof?dot(160,110,78,'#ed2222'):'')+dot(160,110,3,ink);
        break;
      default: throw RangeError('unknown figure');
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 320 220" preserveAspectRatio="xMidYMid meet">${rect(0,0,320,220,paper)}${b}</svg>`;
  }
  return image;
})();
if (typeof module !== 'undefined') module.exports = IllusionArt;

const IllusionView = (rules,draw) => {
  const esc = text=>String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const button=(act,word,key='',disabled=false)=>`<button${disabled?' disabled':''} type="button" data-iv="${act}" value="${key}">${esc(word)}</button>`;
  const link=(id,text,art='')=>`<a href="#i-${id}" data-picture="${id}">${art}${esc(text)}</a>`;
  function board(s,u,reduced=false,clear=false) {
    const {id,choices}=rules.items[s.at], [question,fact]=u.cards[s.at], picked=s.picks[s.at];
    const q=id==='fall' && reduced?u.stillQuestion:question;
    const waiting=(id==='fall' && !reduced) || (id==='disc' && !clear);
    const task=picked?
      `<p class="iv-explain" id="iv-fact" role="status"><span>${esc(u.choice)} · ${esc(u[picked])}</span> ${esc(fact)}</p>
      <div class="iv-buttons">${button('toggle',s.proof?u.original:u.proof)}${rules.done(s)?button('review',u.list):button('next',u.next)}</div>`:
      `<div class="iv-buttons" role="group" aria-labelledby="iv-q"${choices[0]==='left'?' dir="ltr"':''}>${choices.map(k=>button('answer',u[k],k,waiting)).join('')}</div>`;
    const control=s.proof?'':id==='fall'&&!reduced?button('flow',u.start):id==='disc'?button('clear',clear?u.original:u.clear):'';
    return `<div class="iv-stage" data-id="${id}">
      <div class="iv-paper" dir="ltr">${draw(id,s.proof,0,clear)}</div>
      <div class="iv-play"><h2 id="iv-q" tabindex="-1"${picked?' aria-describedby="iv-fact"':''}><bdi>${s.at+1} / 20</bdi> <span>${esc(q)}</span>${id==='fall'&&control?'<span class="iv-watch">'+esc(u.watch)+'</span>':''}</h2>
      <div class="iv-controls">${control}</div>${task}</div></div>`;
  }
  function review(s,u) {
    if(!rules.done(s)) return '';
    const rows=rules.review(s,u).map(({id,question,answer,fact})=>
      `<li><div>${link(id,question,s.result?draw(id,true):'')}<p>${esc(u.choice)} · ${esc(answer)}</p><p>${esc(u.fact)} · ${esc(fact)}</p></div></li>`).join('');
    return `<h2 tabindex="-1">${esc(u.list)}</h2><ol>${rows}</ol><div class="iv-buttons">${s.result?'':button('result',u.result)}${button('again',u.again)}</div>`;
  }
  function list(u,embed) {
    return `<section class="wrap text one iv-list" id="iv-list"><h2 tabindex="-1">${esc(u.list)}</h2>
      <ol>${rules.items.map(({id},i)=>`<li id="i-${id}"><div>${link(id,u.cards[i][0],draw(id))}${embed?'':`<details><summary>${esc(u.proof)}</summary><p>${esc(u.cards[i][1])}</p></details>`}</div></li>`).join('')}</ol></section>`;
  }
  return {board,review,list,esc};
};
if (typeof module !== 'undefined') module.exports = IllusionView;

(() => {
  const el=id=>document.getElementById(id);
  const {ui,copied}=JSON.parse(el('cfg').textContent);
  const key='solicards-illusions-1-'+Soli.edition;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const view=IllusionView(Illusions,IllusionArt);
  const table=el('iv-board'), review=el('iv-review'), list=el('iv-list'), copy=el('iv-copy');
   
  for(const item of list.querySelectorAll('li[id]')) item.removeAttribute('id');
  let s=Illusions.start(), cleared=false, frame=null;
  try { s=Illusions.restore(Soli.store.getItem(key)); } catch {}
  const current=()=>Illusions.items[s.at].id;
  function waitForStop(running) {
    for(const choice of table.querySelectorAll('[data-iv="answer"]')) choice.disabled=running;
  }
  function stop(){
    if(frame!==null) {
      cancelAnimationFrame(frame);
      frame=null;
       
      delete table.dataset.flow;
      waitForStop(false);
      const btn=table.querySelector('[data-iv="flow"]');
      if(btn) btn.textContent=ui.start;
    }
  }
  function flow(btn){
    if(reduced.matches || current()!=='fall' || frame!==null) return stop();
    const paper=table.querySelector('.iv-paper'), start=performance.now();
    btn.textContent=ui.stop;
    waitForStop(true);
    table.dataset.flow='on';
    function tick(now){
      if(reduced.matches || document.hidden) return stop();
      paper.innerHTML=IllusionArt('fall',false,(now-start)*.046);
      frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
  }
  function render(focus){
    stop();
    copy.replaceChildren();
    table.innerHTML=view.board(s,ui,reduced.matches,cleared);
    table.firstElementChild.id='i-'+current();
    review.innerHTML=view.review(s,ui);
    list.hidden=Illusions.done(s);
    if(focus) {
      const dest=focus==='result'?review:table;
      dest.querySelector('h2').focus({preventScroll:true});
      dest.scrollIntoView({block:['result','open','again'].includes(focus)?'start':'nearest',behavior:'instant'});
    }
  }
  function change(action,value){
    const next=Illusions.play(s,action,value);
    if(next===s) return;
    s=next;
    cleared=false;
    try { Soli.store.setItem(key,JSON.stringify(s)); } catch {}
    try { history.replaceState(history.state,'','#i-'+current()); } catch {}
    render(action);
  }
  function route(){
    if(location.hash.startsWith('#i-')) {
      const id=location.hash.slice(3);
      if(Illusions.index(id)>=0 && id!==current()) change('open',id);
    }
  }
  function showList(){
    const dest=list.hidden?review:list;
    dest.querySelector('h2').focus({preventScroll:true});
    dest.scrollIntoView({block:'start',behavior:'instant'});
  }
  for(const area of [list,review,table]) area.addEventListener('click',e=>{
    const a=e.target.closest('a[data-picture]');
    if(a && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
      e.preventDefault();
      change('open',a.dataset.picture);
      return;
    }
    const b=e.target.closest('button[data-iv]');
    if(!b) return;
    const act=b.dataset.iv;
    if(act==='review') return showList();
    if(act==='flow') return flow(b);
    if(act==='clear') {
      cleared=!cleared;
      render('clear');
      return;
    }
    change(act,b.value);
  });
  el('new').addEventListener('click',showList);
  el('iv-link').addEventListener('click',async()=>{
    const url=new URL(location.href);
    url.hash='i-'+current();
    url.search='';
    try {
      await navigator.clipboard.writeText(url.href);
      copy.textContent=copied;
    } catch {
      const input=document.createElement('input');
      input.readOnly=true;
      input.dir='ltr';
      input.value=url.href;
      input.setAttribute('aria-label',ui.link);
      copy.replaceChildren(input);
      input.select();
    }
  });
  addEventListener('hashchange',route);
  addEventListener('pagehide',stop);
  document.addEventListener('visibilitychange',()=>{if(document.hidden) stop();});
  reduced.addEventListener('change',()=>render());
  render();
  route();
  table.dataset.ready='true';
})();
