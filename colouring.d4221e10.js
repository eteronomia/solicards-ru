(() => {
  const $=id=>document.getElementById(id);
  const cfg=JSON.parse($('cfg').textContent);
   
   
  const locale=navigator.languages.find(s=>s.toLowerCase().startsWith(cfg.code+'-'));
  const country=locale?.split('-').at(-1).toUpperCase();
  for(const [lands,words] of cfg.regions||[]) if(lands.split(' ').includes(country)) {
    const local=text=>Object.entries(words).reduce((s,[from,to])=>s.replaceAll(from,to),text);
    for(const k of ['ui','colors','steps']) cfg.t[k]=cfg.t[k].map(local);
    for(const part of document.querySelectorAll('.ink-bar,.ink-gallery,.ink-tools,#print-choice,.guide,.rest')) {
      const reader=document.createTreeWalker(part,NodeFilter.SHOW_TEXT);
      while(reader.nextNode()) reader.currentNode.data=local(reader.currentNode.data);
      for(const b of part.querySelectorAll('[title]')) {
        b.title=local(b.title);
        b.setAttribute('aria-label',b.title);
      }
    }
    document.title=local(document.title);
  }
  const {ids,answers,keyed,trace,t:{ui,colors,steps}}=cfg;
  const canvas=$('drawing'), ctx=canvas.getContext('2d',{willReadFrequently:true});
  const viewport=$('viewport'), status=$('instruction'), N=canvas.width;
  const paint=['#d53e34','#ffcf33','#3265ba','#418451','#955832','#f28a25','#ed81af','#8b55a2','#22b5ae','#86c9ee','#f7bc93','#ffffff'];
  const rgb=paint.map(hex=>hex.slice(1).match(/../g).map(s=>parseInt(s,16)));
  const swatches=[], store=Soli.store;
  let id, key, moves, history, fields, dots, selected=1, ready=false, serial=0, focus=0;
  let regions, pixels, image, original, caption;
  const drawing=()=>trace && moves.length<dots.length;
  const sum=n=>Math.floor(n/2)+'+'+Math.ceil(n/2);
  const label=n=>cfg.fr && keyed ? sum(n) : String(n);
  const marked=f=>moves.some(([r])=>r===f.r);
  const finished=()=>keyed?fields.every(marked):trace&&!drawing();

   
   
   
  function partition() {
    image=ctx.getImageData(0,0,N,N);
    const size=N*N, map=new Int32Array(size), queue=new Int32Array(size);
    const starts=[0];
    for(let i=0;i<size;i++) if(image.data[4*i]<128) map[i]=-1;
    let tail=0;
    for(let i=0;i<size;i++) {
      if(map[i]) continue;
      const r=starts.length;
      let head=tail;
      queue[tail++]=i;
      map[i]=r;
      while(head<tail) {
        const p=queue[head++];
        if(!map[p-1] && p%N) {map[p-1]=r;queue[tail++]=p-1;}
        if(!map[p+1] && (p+1)%N) {map[p+1]=r;queue[tail++]=p+1;}
        if(p>=N && !map[p-N]) {map[p-N]=r;queue[tail++]=p-N;}
        if(p<size-N && !map[p+N]) {map[p+N]=r;queue[tail++]=p+N;}
      }
      starts.push(tail);
    }
    regions=map;
    pixels={queue,starts};
  }
   
   
  let areas;
  function spots() {
    if(keyed) return fields.filter(f=>!marked(f));
    if(areas?.of===regions) return areas;
    const {queue,starts}=pixels;
    areas=[]; areas.of=regions;
    for(let r=1;r<starts.length;r++) {
      const list=queue.subarray(starts[r-1],starts[r]);
      if(list.length<200) continue;
      let x=0,y=0,p=list[0],best=Infinity;
      for(const i of list) {x+=i%N;y+=Math.floor(i/N);}
      x/=list.length;y/=list.length;
      for(const i of list) {const d=(i%N-x)**2+(Math.floor(i/N)-y)**2;if(d<best) {best=d;p=i;}}
      areas.push({r,x:p%N,y:Math.floor(p/N)});
    }
    return areas.sort((a,b)=>Math.round(a.y/90)-Math.round(b.y/90)||a.x-b.x);
  }
  function fill(r,c) {
    const {queue,starts}=pixels, [red,green,blue]=rgb[c-1];
    for(let i=starts[r-1];i<starts[r];i++) {
      const p=queue[i]*4;
      image.data[p]=red; image.data[p+1]=green; image.data[p+2]=blue;
    }
  }
  function dotPage(count) {
    ctx.save();
    ctx.scale(N/360,N/360);
    ctx.fillStyle='white';ctx.fillRect(0,0,360,360);
    ctx.strokeStyle='#191919';ctx.lineWidth=2.8;ctx.lineJoin='round';
    ctx.beginPath();
    for(let i=0;i<count;i++) ctx.lineTo(dots[i][0],dots[i][1]);
    ctx.stroke();
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 15px sans-serif';
    dots.forEach(([x,y,u,v],i)=>{
      ctx.fillStyle=i<count?'#256149':'#111';
      ctx.beginPath();ctx.arc(x,y,4,0,Math.PI*2);ctx.fill();
      ctx.fillText(i+1,u,v);
    });
    ctx.restore();
  }
  function render(blank=false) {
    if(trace && (blank || drawing())) dotPage(blank?0:moves.length);
    else {
      if(blank) ctx.drawImage(original,0,0);
      else ctx.putImageData(image,0,0);
      if(keyed) {
        ctx.fillStyle='#111';ctx.textAlign='center';ctx.textBaseline='middle';
        ctx.font='bold 54px sans-serif';
        for(const f of fields) if(blank||!marked(f)) ctx.fillText(label(f.c),f.x,f.y,86);
      }
    }
  }
  function refresh(message='') {
    const done=finished();
    if (done) Soli.told?.(true);
    render();
    $('ink-caption').textContent=drawing()?'':caption;
    $('inks').hidden=drawing()||keyed&&done;
    for(const [i,b] of swatches.entries()) {
      const c=i+1, full=keyed&&fields.filter(f=>f.c===c).every(marked);
      b.hidden=keyed&&!fields.some(f=>f.c===c);
      b.setAttribute('aria-pressed',String(c===selected));
      b.textContent=keyed ? c+(full?' ✓':'') : c===selected?'✓':'';
    }
    $('undo').disabled=!history.length;
    $('new').disabled=!moves.length;
    const hint=drawing()?ui[13]+' '+(moves.length+1):done?ui[keyed?11:12]:steps[0];
    status.textContent=message||hint;
    canvas.setAttribute('aria-label',$('ink-caption').textContent+' '+status.textContent);
    canvas.dataset.moves=moves.length;
    canvas.dataset.done=String(done);
  }
  function restore() {
    for(let r=1;r<pixels.starts.length;r++) fill(r,12);
    for(const [r,c] of moves) if(r>0) fill(r,c);
    refresh();
  }
  function save() {
    store.setItem(key,JSON.stringify(moves));
    Soli.played(!moves.length);
  }
  function change(next) {
    history.push(moves);
    if(history.length>128) history.shift();
    moves=next;
    save();
  }
  function choose(n) {
    if(!ready||swatches[n-1]?.hidden) return;
    selected=n;
    refresh();
  }
  colors.forEach((name,i)=>{
    const b=document.createElement('button');
    b.title=name;b.setAttribute('aria-label',(keyed?i+1+' ':'')+name);
    b.style.backgroundColor=paint[i];
    b.style.color=[1,3,4,5,8].includes(i+1)?'white':'#152022';
    b.onclick=()=>choose(i+1);
    $('inks').append(b);
    swatches.push(b);
  });
  function act(x,y) {
    if(!ready) return;
    if(drawing()) {
      const [a,b,u,v]=dots[moves.length], dx=x*360/N,dy=y*360/N;
      if(Math.min(Math.hypot(a-dx,b-dy),Math.hypot(u-dx,v-dy))>17) return;
      change([...moves,[0,0]]);
      refresh();
      return;
    }
    const r=regions[Math.floor(y)*N+Math.floor(x)];
    if(r<=0 || selected===12&&!moves.some(([field])=>field===r) || moves.some(([field,c])=>field===r&&c===selected)) return;
    if(keyed) {
      const f=fields.find(item=>item.r===r);
      if(!f||marked(f)) return;
      if(f.c!==selected) {
        refresh((cfg.fr?label(f.c)+' = '+f.c+' · ':'')+ui[10]+' '+f.c);
        return;
      }
    }
     
    const before=moves.find(([field])=>field===r)?.[1];
    change([...moves.filter(([field])=>field!==r),before?[r,selected,before]:[r,selected]]);
    fill(r,selected);
    refresh();
  }
  $('undo').onclick=()=>{
    if(!ready||!history.length) return;
    moves=history.pop();save();restore();
  };
  $('new').onclick=()=>{
    if(!ready||!moves.length) return;
    Soli.round?.();
    change([]);restore();
  };
  function magnify(on) {
    viewport.classList.toggle('enlarged',on);
    $('magnify').setAttribute('aria-pressed',String(on));
    viewport.scrollLeft=(viewport.scrollWidth-viewport.clientWidth)/2;
    viewport.scrollTop=(viewport.scrollHeight-viewport.clientHeight)/2;
  }
  $('magnify').onclick=()=>magnify(!viewport.classList.contains('enlarged'));
  let gesture;
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0) return;
    gesture={id:e.pointerId,x:e.clientX,y:e.clientY,l:viewport.scrollLeft,t:viewport.scrollTop};
  });
  canvas.addEventListener('pointermove',e=>{
    if(gesture?.id!==e.pointerId) return;
    const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
    if(Math.hypot(dx,dy)>(e.pointerType==='touch'?10:7)) gesture.drag=true;
    if(gesture.drag && e.pointerType==='mouse') {
      viewport.scrollLeft=gesture.l-dx;
      viewport.scrollTop=gesture.t-dy;
    }
  });
  canvas.addEventListener('pointercancel',e=>{ if(gesture?.id===e.pointerId) gesture=null; });
  function dab(e) {
    const down=gesture;
    gesture=null;
    if(!down||down.drag||Math.hypot(e.clientX-down.x,e.clientY-down.y)>10) return;
    const rect=canvas.getBoundingClientRect();
    act((down.x-rect.left)*N/rect.width,(down.y-rect.top)*N/rect.height);
  }
  canvas.addEventListener('pointerup',e=>{
    if(gesture?.id===e.pointerId && e.pointerType==='touch') dab(e);
  });
  canvas.addEventListener('click',dab);
  canvas.addEventListener('keydown',e=>{
    if(!ready||e.altKey||e.ctrlKey||e.metaKey) return;
    if(keyed && /^[1-5]$/.test(e.key)) choose(Number(e.key));
    if(!['Enter',' ','ArrowLeft','ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    if(drawing()) {
      if(!e.key.startsWith('Arrow')) act(...dots[moves.length].slice(0,2).map(p=>p*N/360));
    } else if(!keyed || !finished()) {
      const todo=spots(), arrow=e.key.startsWith('Arrow');
      if(arrow) focus+=e.key==='ArrowRight'?1:-1;
      focus=(focus+todo.length)%todo.length;
      const f=todo[focus];
      if(!arrow) act(f.x,f.y); else refresh();
      if(keyed && !arrow) return;
      ctx.strokeStyle='#145baa';ctx.lineWidth=6;
      if(keyed) ctx.strokeRect(f.x-54,f.y-38,108,76);
      else ctx.strokeRect(f.x-30,f.y-30,60,60);
      status.textContent=keyed ? ui[10]+' '+label(f.c) : (focus+1)+' / '+todo.length;
    }
  });
  function valid(list) {
    if(!Array.isArray(list)||list.length>pixels.starts.length+dots.length) return false;
    const seen=new Set();
    return list.every((m,i)=>{
      if(!Array.isArray(m)||m.length<2||m.length>3) return false;
      const [r,c,before=1]=m;
      if(i<dots.length) return r===0&&c===0;
      if(!Number.isInteger(r)||r<=0||r>=pixels.starts.length||seen.has(r)) return false;
      seen.add(r);
      return [c,before].every(n=>Number.isInteger(n)&&n>=1&&n<=12)&&(!keyed||fields.some(f=>f.r===r&&f.c===c));
    });
  }
  async function open(idToLoad) {
    const seq=++serial;
    ready=false;
    id=idToLoad;
    delete canvas.dataset.plate;
    magnify(false);
    const card=document.querySelector('[data-plate="'+id+'"]');
    document.querySelector('[data-plate][aria-current]')?.removeAttribute('aria-current');
    card.setAttribute('aria-current','true');
    caption=card.textContent;
    $('ink-caption').textContent='';
    ctx.clearRect(0,0,N,N);
    const source=new Image();
    source.src='/img/colouring/'+id+'.png';
    try { await source.decode(); } catch {
      if(seq!==serial) return;
      const retry=document.createElement('button');
      retry.textContent=ui[14]; retry.onclick=()=>open(id); status.replaceChildren(retry);
      return;
    }
    if(seq!==serial) return;
    original=source;
    ctx.fillStyle='white';ctx.fillRect(0,0,N,N);
    ctx.imageSmoothingEnabled=false;
    if(trace) ctx.drawImage(source,70,70,1060,1060);
    else ctx.drawImage(source,0,0);
    partition();
    fields=keyed?answers[id].map(([x,y,c])=>({x,y,c,r:regions[y*N+x]})):[];
    dots=trace?answers[id]:[];
    selected=1;focus=0;history=[];
    key='solicards-ink-v1-'+id;
    store.register(key,valid);
    moves=JSON.parse(store.getItem(key,true))||[];
    if(!valid(moves)) moves=[];
    Soli.round?.(moves.length);
    if(moves.length) {
      const [r,,before]=moves.at(-1);
      history.push([...moves.slice(0,-1),...before?[[r,before]]:[]]);
    }
    $('paper-key').textContent=colors.map((name,i)=>fields.some(f=>f.c===i+1)?(i+1)+' '+name:'').filter(Boolean).join('     ');
    ready=true;
    restore();
    canvas.dataset.plate=id;
  }
  function show(next) {
    window.history.replaceState(null,'','#'+next);
    open(next);
    document.querySelector('.ink-bar').scrollIntoView({block:'start'});
  }
  $('advance').onclick=()=>show(ids[(ids.indexOf(id)+1)%ids.length]);
  $('sheets').onclick=()=>{$('pictures').focus({preventScroll:true});$('pictures').scrollIntoView();};
  $('pictures').addEventListener('click',e=>{
    const a=e.target.closest('[data-plate]');
    if(!a||!ids.includes(a.dataset.plate)||e.metaKey||e.ctrlKey||e.shiftKey) return;
    e.preventDefault();show(a.dataset.plate);
    if(!e.detail) canvas.focus();
  });
   
  const choice=$('print-choice');
  if (choice) {
    let blankCopy=false;
    $('ink-print').onclick=()=>{
      if(!ready) return;
      if(moves.length) choice.showModal();
      else window.print();
    };
    $('print-close').onclick=()=>choice.close();
    $('print-current').onclick=$('print-blank').onclick=e=>{
      choice.close();
      blankCopy=e.currentTarget.id==='print-blank';
      window.print();
    };
    addEventListener('beforeprint',()=>{if(ready) render(blankCopy);});
    addEventListener('afterprint',()=>{
      blankCopy=false;
      if(ready) render();
    });
  }
  $('ink-save').onclick=()=>{
    if(!ready) return;
    refresh();
    const a=document.createElement('a');
    a.download='SoliCards-'+id+'.png';
    a.href=canvas.toDataURL();a.click();
  };
  addEventListener('hashchange',()=>{
    const next=location.hash.slice(1);
    if(ids.includes(next)&&next!==id) open(next);
  });
  open(ids.includes(location.hash.slice(1))?location.hash.slice(1):cfg.start);
})();
