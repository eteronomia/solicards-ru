 
 
const Hunt = (() => {
  const wheres=['in','out','both'], ages=['small','big','mixed'], themes=['pirates','detectives','forest','birthday','winter'];
  const codes=['mirror','numbers','backwards','shifted','pictures'], forms=['small','big','mixed'], least=4;
   
  const rooms={
    kitchen:['fridge','table','chair','bread-bin','fruit-bowl','cooking-pot','oven','kettle','dishwasher'],
    living:['sofa','cushion','bookshelf','television','lamp','curtain','clock','plant-pot','window-sill','letterbox'],
    bedroom:['bed','pillow','wardrobe','drawer','sock','toy-box','teddy-bear','school-bag'],
    bath:['sink','mirror','bathtub','shower','toothbrush','towel','toilet-paper','washing-machine'],
    hall:['doormat','shoe','coat','umbrella','stairs'],
    garden:['tree','bush','flower-bed','fence','garden-gate','bench','swing','slide','sandpit','ball','bicycle','watering-can','garden-hose','bucket','woodpile','barbecue','big-stone','birdhouse','washing-line','shed','street-lamp','garage','car','doorbell']
  };
   
  function house(moved={}) {
    const plan=Object.entries(rooms).map(([room,ids])=>[room,ids.filter(id=>!moved[id] || moved[id]===room)]);
    for (const [id,room] of Object.entries(moved)) { const ids=plan.find(r=>r[0]===room)[1]; if (!ids.includes(id)) ids.push(id); }
    return plan;
  }
  const outside=id=>rooms.garden.includes(id);
  const shuffle=(list,random)=>{ const a=list.slice(); for (let i=a.length-1;i>0;i--) { const j=Math.floor(random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };

   
  const usual={
    in:['fridge','table','chair','cooking-pot','sofa','cushion','bookshelf','television','curtain','plant-pot','bed','pillow','wardrobe','toy-box','teddy-bear','mirror','towel','toothbrush','washing-machine','doormat','shoe','coat'],
    out:['tree','bush','flower-bed','fence','garden-gate','bench','ball','bicycle','watering-can','bucket','barbecue','big-stone','doorbell']
  };
  const twins=[['table','chair'],['sofa','cushion'],['bed','pillow'],['shoe','coat'],['mirror','toothbrush'],['bush','flower-bed'],['fence','garden-gate']];
  const count={small:7,mixed:8,big:11};
  function choose(where,age,random=Math.random) {
    const take=(side,n)=>{
      const got=[], used={}, room=id=>Object.keys(rooms).find(r=>rooms[r].includes(id));
      const pool=shuffle(usual[side],random);
      while (got.length<n) {
         
        const free=pool.filter(id=>!got.includes(id) && !twins.some(t=>t.includes(id) && t.some(x=>got.includes(x))));
        const next=(free.length?free:pool.filter(id=>!got.includes(id))).sort((a,b)=>(used[room(a)]||0)-(used[room(b)]||0))[0];
        got.push(next); used[room(next)]=(used[room(next)]||0)+1;
      }
      return got;
    };
    const n=count[age];
    return where==='both' ? [...take('in',Math.ceil(n/2)),...take('out',Math.floor(n/2))] : take(where,n);
  }

   
  const roomy=['sofa','bed','wardrobe','toy-box','washing-machine','bathtub','shower','table','chair','curtain','bookshelf','cooking-pot','school-bag','stairs','coat','tree','bush','flower-bed','bench','slide','sandpit','barbecue','shed','bucket','garage','big-stone','fence'];
  function route(ids,plan=house(),random=Math.random) {
    const order=plan.flatMap(r=>r[1]), room=id=>plan.find(r=>r[1].includes(id))[0];
     
    const near=(a,b)=>(Math.abs(order.indexOf(a)-order.indexOf(b))===1?3:0)+(!outside(a) && room(a)===room(b)?2:0);
    const walk=(list,last)=>{
      let best, cost=Infinity;
      for (let i=0;i<120 && cost;i++) {
        const a=shuffle(list,random), end=a.findLastIndex(id=>roomy.includes(id));
        if (last && end>=0) a.push(a.splice(end,1)[0]);
        const c=a.reduce((sum,id,n)=>sum+(n?near(a[n-1],id):0),0);
        if (c<cost) [best,cost]=[a,c];
      }
      return best;
    };
     
    const inner=ids.filter(id=>!outside(id)), outer=ids.filter(outside);
    if (!inner.length || !outer.length) return walk(ids,true);
    return random()<.5 ? [...walk(inner),...walk(outer,true)] : [...walk(outer),...walk(inner,true)];
  }
   
  function tasks(list,way,where,age,random=Math.random) {
    const used=new Set(), fits=t=>age==='mixed' || t.age==='all' || t.age===age;
    return way.map((_,i)=>{
      const side=i ? outside(way[i-1])?'out':'in' : where;
      const pool=shuffle(list.map((_,n)=>n),random).filter(n=>fits(list[n]) && (list[n].where==='both' || list[n].where===side));
      const fresh=pool.filter(n=>!used.has(n)), n=(fresh.find(n=>age==='mixed' && list[n].age==='all') ?? fresh[0]) ?? pool[0];
      used.add(n);
      return n;
    });
  }
  function make({where,age,theme,picked,code=null,task=false,names=''},{plan,list},random=Math.random) {
    const way=route(picked,plan,random);
    return {theme,where,age,code,task,names,route:way,clues:way.map(()=>age),tasks:tasks(list,way,where,age,random)};
  }
   
  const clue=(hunt,places,i)=>{
    const form=hunt.clues[i], p=places[hunt.route[i]];
    return typeof form==='object' ? [form.own] : form==='mixed' ? [p.small,p.big] : [p[form]];
  };

   
  const latin='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const alphabets={es:'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ',pl:'AĄBCĆDEĘFGHIJKLŁMNŃOÓPRSŚTUWYZŹŻ',da:latin+'ÆØÅ',no:latin+'ÆØÅ',sv:latin+'ÅÄÖ'};
  const alphabet=lang=>[...(alphabets[lang]||latin)];
   
  const instead={de:{'Ä':'AE','Ö':'OE','Ü':'UE'},pl:{Q:'KU',V:'W',X:'KS'},'':{'ß':'SS','ẞ':'SS','Æ':'AE','Œ':'OE','Ø':'O','Ł':'L','’':"'"}};
  function plain(text,lang) {
    const abc=alphabet(lang);
    return [...text.normalize('NFC').toUpperCase()].map(c=>{
      if (abc.includes(c)) return c;
      const other=instead[lang]?.[c] || instead[''][c];
      if (other) return other;
      const base=c.normalize('NFD')[0];
      return abc.includes(base) ? base : instead[lang]?.[base] || c;
    }).join('');
  }
  const letterwise=code=>['numbers','shifted','pictures'].includes(code);
   
  const words=(text,lang)=>plain(text,lang).replace(/[-–\s]+/g,' ').split(' ').map(w=>[...w].filter(c=>/[\p{L}\p{N}']/u.test(c))).filter(w=>w.some(c=>c!=="'"));
  function encode(code,text,lang) {
    const abc=alphabet(lang);
    if (code==='backwards') return [...text.normalize('NFC')].reverse().join('');
    if (code==='shifted') return [...plain(text,lang)].map(c=>abc.includes(c)?abc[(abc.indexOf(c)+1)%abc.length]:c).join('');
    if (code==='numbers' || code==='pictures') return words(text,lang).map(w=>w.map(c=>abc.includes(c)?abc.indexOf(c)+1:c));
    return text;
  }
  function decode(code,secret,lang) {
    const abc=alphabet(lang);
    if (code==='backwards') return [...secret].reverse().join('');
    if (code==='shifted') return [...secret].map(c=>abc.includes(c)?abc.at(abc.indexOf(c)-1):c).join('');
    if (code==='numbers' || code==='pictures') return secret.map(w=>w.map(c=>typeof c==='number'?abc[c-1]:c).join('')).join(' ');
    return secret;
  }
   
  function split(text,code) {
    if (!code) return [text,''];
    if (!letterwise(code)) return ['',text];
    const lines=text.split('\n').filter(s=>s.trim()), last=lines.pop()||'';
     
    const at=last.length>60 ? last.indexOf(' ',last.length-42) : -1;
    return at<0 ? [lines.join('\n'),last] : [[...lines,last.slice(0,at)].join('\n'),last.slice(at+1)];
  }

   
  const base64=s=>btoa(String.fromCharCode(...new TextEncoder().encode(s))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
  const pack=(h,ids)=>base64(JSON.stringify([1,themes.indexOf(h.theme),wheres.indexOf(h.where),ages.indexOf(h.age),codes.indexOf(h.code),h.task?1:0,h.names,
    h.route.map(id=>ids.indexOf(id)),h.clues.map(c=>typeof c==='object'?c.own:forms.indexOf(c)),h.tasks]));
  function unpack(text,ids,many) {
    try {
      const bytes=Uint8Array.from(atob(text.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
      const [v,theme,where,age,code,task,names,way,clues,jobs]=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
      if (v!==1) return null;
      const h={theme:themes[theme],where:wheres[where],age:ages[age],code:code===-1?null:codes[code],task:!!task,names,
        route:way.map(i=>ids[i]),clues:clues.map(c=>typeof c==='string'?{own:c}:forms[c]),tasks:jobs};
      return good(h,ids,many) ? h : null;
    } catch { return null; }
  }
   
  function good(h,ids,many) {
    return !!h && themes.includes(h.theme) && wheres.includes(h.where) && ages.includes(h.age) && (h.code===null || codes.includes(h.code)) && typeof h.task==='boolean' &&
      typeof h.names==='string' && h.names.length<=300 && Array.isArray(h.route) && h.route.length>=least && h.route.every(id=>ids.includes(id)) && new Set(h.route).size===h.route.length &&
      Array.isArray(h.clues) && h.clues.length===h.route.length && h.clues.every(c=>forms.includes(c) || c && typeof c.own==='string' && c.own.trim() && c.own.length<=400) &&
      Array.isArray(h.tasks) && h.tasks.length===h.route.length && h.tasks.every(n=>Number.isInteger(n) && n>=0 && n<many);
  }
   
  function signed(text) {
    const lines=text.trim().split(/\n+/).map(s=>s.trim()).filter(Boolean), sign=[];
    const after=lines.length>1 && /^P\.? ?S\b/.test(lines.at(-1)) ? lines.pop() : '';
    while (lines.length>1 && lines.at(-1).length<=45 && !/[.!?…:]["”»“’)]*$/u.test(lines.at(-1))) sign.unshift(lines.pop());
    const last=!sign.length && lines.at(-1).match(/^(.*[.!?…]["”»“’)]*)\s+([^.!?…]{2,45})$/su);
    if (last) { lines[lines.length-1]=last[1]; sign.push(last[2]); }
    return {lines:lines.flatMap(paragraphs),sign,after};
  }
   
  function paragraphs(line) {
    const parts=Math.round(line.length/230), ends=[...line.matchAll(/[.!?…]["”»“’)]*\s+(?=["„“«¡¿]?\p{Lu})/gu)].map(m=>m.index+m[0].length), cuts=[0];
    for (let i=1;i<parts;i++) {
      const at=ends.filter(n=>n>cuts.at(-1)+60 && n<line.length-60).sort((a,b)=>Math.abs(a-line.length*i/parts)-Math.abs(b-line.length*i/parts))[0];
      if (at) cuts.push(at);
    }
    return cuts.map((n,i)=>line.slice(n,cuts[i+1]).trim());
  }
   
  const children=(names,and)=>names.split(new RegExp('\\s*(?:[,;\\n]'+(and?'|\\s'+and+'\\s':'')+')\\s*','iu')).map(s=>s.trim()).filter(Boolean).slice(0,24);
  return {wheres,ages,themes,codes,least,rooms,house,outside,shuffle,choose,route,tasks,make,clue,alphabet,plain,letterwise,words,encode,decode,split,pack,unpack,good,signed,children};
})();
 
const Paper = (() => {
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
  const pic=(name,size=100,more='')=>`<img src="/img/hunt/${name}.webp" width="${size}" height="${size}" alt=""${more}>`;
   
  const frame='<span class="ht-frame">'+'<img src="/img/hunt-corner.svg" width="24" height="24" alt="">'.repeat(4)+'</span>';
  const leaf=(title,kind,inside)=>`<div class="ht-leaf"><p>${esc(title)}</p><div class="ht-sheet"><div class="ht-page ${kind}">${inside}</div></div></div>`;
   
   
  const broken=(box,z)=>z>12.4 && [...box.querySelectorAll('.ht-verse span')].some(s=>s.offsetHeight>z*2.6);
  const full=box=>{ const c=getComputedStyle(box), inner=box.firstElementChild; return inner.offsetHeight>box.clientHeight-parseFloat(c.paddingTop)-parseFloat(c.paddingBottom)+1 || inner.scrollHeight>inner.clientHeight+1 || inner.scrollWidth>inner.clientWidth+1; };
  function size(box,most,least) {
    const good=z=>{ box.style.setProperty('--z',z); return !full(box) && !broken(box,z); };
    let low=least*4, high=most*4;
    while (low<high) { const mid=Math.ceil((low+high)/2); if (good(mid/4)) low=mid; else high=mid-1; }
    box.style.setProperty('--z',low/4);
    return low/4;
  }
   
  function fit(root) {
    const groups={};
    for (const box of root.querySelectorAll('[data-fit]')) {
      const [most,least,group]=box.dataset.fit.split(' '), z=size(box,Number(most),Number(least));
      if (group) (groups[group]||=[]).push([box,z]);
    }
    const common={};
    for (const [name,list] of Object.entries(groups)) { const z=common[name]=Math.min(...list.map(x=>x[1])); for (const [box] of list) box.style.setProperty('--z',z); }
    return common;
  }
   
  function flow(root) {
    for (let page=root.querySelector('.ht-rows'); page;) {
      const list=page.querySelector('ol'), rest=[], over=()=>page.scrollHeight>page.clientHeight+1;
      for (let gap=3;gap>=0 && (list.style.setProperty('--gap',gap+'mm'), over());gap-=.25);
      while (list.children.length>2 && (over() || rest.length && list.lastElementChild.matches('.ht-leads'))) { rest.unshift(list.lastElementChild); list.lastElementChild.remove(); }
      if (!rest.length) return;
      list.style.setProperty('--gap','0mm');
      const leaf=page.closest('.ht-leaf'), next=leaf.cloneNode(true);
      next.querySelector('ol').replaceChildren(...rest);
      leaf.after(next);
      page=next.querySelector('.ht-rows');
    }
  }
   
  let letters, there=false;
  const load=()=>letters||=Promise.all(['400','italic 400','700'].map(f=>document.fonts.load(f+' 16px "Libre Caslon Text"','aąłő'))).catch(()=>{}).then(()=>{ there=true; });
  let turn=0, set=false;
   
  const roomy=10.5;
  function lay(root,html,then) {
    const mine=++turn, at=root.scrollLeft, paint=()=>{
      for (const per of [4,3,2]) { root.innerHTML=html(per); flow(root); if (!(fit(root).cards<roomy)) break; }
      root.scrollLeft=at;
    };
    const measured=there;
    set=false; paint();
    return ready=load().then(()=>{ if (mine!==turn) return; if (!measured) paint(); return Promise.all([...root.querySelectorAll('img')].map(i=>i.decode().catch(()=>{}))); }).then(()=>{ if (mine===turn) { set=true; then?.(); } });
  }
  let ready=Promise.resolve();
   
  const print=()=>set ? window.print() : ready.then(()=>window.print());
  async function share(url,button,copied) {
    try {
      if (navigator.share) return await navigator.share({url});
      await navigator.clipboard.writeText(url);
      copied();
    } catch (e) { if (e.name!=='AbortError') window.prompt(button.textContent.trim(),url); }
  }
  return {esc,pic,frame,leaf,lay,print,share};
})();
 
(() => {
  const C=JSON.parse(document.getElementById('cfg').textContent), T=C.t, $=id=>document.getElementById(id);
  const {esc,pic,frame,leaf}=Paper, key='solicards-huntlist-'+Soli.edition, form=$('hl-form'), list=$('hl-list'), strip=$('hl-strip'), names=$('hl-names'), each=$('hl-each');
  const kinds=[...C.kinds,'all'], sizes=[8,12,16,24], many=24, text=n=>C.lists[C.kinds[Math.floor(n/many)]][n%many];
   
  const dice=seed=>()=>(seed=(seed*1664525+1013904223)>>>0)/4294967296;
   
  function draw(kind,size,random) {
    const from=k=>Array.from({length:many},(_,i)=>C.kinds.indexOf(k)*many+i);
    if (kind!=='all') return (random ? Hunt.shuffle(from(kind),random) : from(kind)).slice(0,size);
    const piles=Hunt.shuffle(C.kinds,random).map(k=>Hunt.shuffle(from(k),random));
    return Hunt.shuffle(Array.from({length:size},(_,i)=>piles[i%6][Math.floor(i/6)]),random);
  }

  const whole=n=>Number.isInteger(n) && n>=0 && n<many*C.kinds.length;
  const okay=s=>!!s && kinds.includes(s.kind) && sizes.includes(s.size) && typeof s.names==='string' && s.names.length<=300 && typeof s.each==='boolean' && Number.isInteger(s.seed) && !!s.lists &&
    Object.entries(s.lists).every(([k,x])=>kinds.includes(k) && Array.isArray(x?.things) && sizes.includes(x.things.length) && x.things.every(whole) && new Set(x.things).size===x.things.length && Array.isArray(x.found) && x.found.every(n=>x.things.includes(n)));
  Soli.store.register?.(key,okay);
  const S={kind:C.kinds[0],size:12,names:'',each:false,seed:1,lists:{}};
  try { const s=JSON.parse(Soli.store.getItem(key)); if (okay(s)) Object.assign(S,s); } catch {}
  const save=()=>{ try { Soli.store.setItem(key,JSON.stringify(S)); } catch {} };
  const now=()=>S.lists[S.kind] ||= {things:draw(S.kind,S.size,S.kind==='all' ? Math.random : null),found:[]};

   
  function resize(size) {
    const x=now(), left=x.things.filter(n=>!x.found.includes(n));
    while (x.things.length>size) { const n=left.pop() ?? x.things.at(-1); x.things.splice(x.things.indexOf(n),1); x.found=x.found.filter(m=>m!==n); }
    for (const n of draw(S.kind,S.kind==='all' ? 24 : many,S.kind==='all' ? Math.random : null)) if (x.things.length<size && !x.things.includes(n)) x.things.push(n);
    S.size=size;
  }
  function count() {
    const x=now(), all=x.found.length===x.things.length;
    $('hl-count').innerHTML=`<bdi>${x.found.length} / ${x.things.length}</bdi>${all ? ' '+esc(T.done) : ''}`;
    list.classList.toggle('hl-all',all);
  }
  function show() {
    const x=now();
    form.elements.kind.value=S.kind; form.elements.size.value=S.size;
    Soli.write($('hl-name'),C.names[kinds.indexOf(S.kind)]);
    const html=x.things.map(n=>`<li><label><input type="checkbox" value="${n}"><span>${esc(text(n))}</span></label></li>`).join('');
    if ([...list.querySelectorAll('input')].map(b=>b.value).join()!==x.things.join()) list.innerHTML=html;
    for (const b of list.querySelectorAll('input')) b.checked=x.found.includes(Number(b.value));
    count();
  }

   
  const kids=()=>Hunt.children(S.names,C.and);
  function sheet(name,things) {
    const title=C.names[kinds.indexOf(S.kind)], who=esc(T.listFor).replace(/\{\w+\}/,()=>name ? esc(name) : '<i></i>');
    return leaf(title,'hl-sheet',`${frame}${pic(C.art[S.kind],110)}<h2>${esc(title)}</h2><p class="ht-for">${who}</p><div class="ht-fit" data-fit="18 10 things"><ol class="${things.length>12 ? 'hl-pair' : ''}">${things.map(n=>`<li><i></i>${esc(text(n))}</li>`).join('')}</ol></div>`);
  }
  let later;
  function paper() {
    clearTimeout(later);
    const all=kids(); $('hl-other').hidden=all.length<2; each.checked=S.each;
    Paper.lay(strip,()=>(all.length ? all : ['']).map((name,i)=>sheet(name,i && S.each ? draw(S.kind,S.size,dice(S.seed+i*7919)) : now().things)).join(''));
  }

  form.addEventListener('change',e=>{
    if (e.target.name==='size') resize(Number(e.target.value));
    else { S.kind=e.target.value; if (now().things.length!==S.size) resize(S.size); }
    save(); show(); paper();
  });
  list.addEventListener('change',e=>{
    const x=now(), n=Number(e.target.value);
    x.found=e.target.checked ? [...x.found,n] : x.found.filter(m=>m!==n);
    Soli.played(); save(); count();
  });
  $('hl-again').onclick=()=>{
    const x=now(), mix=()=>{ S.seed=Math.floor(Math.random()*1e6)+1; S.lists[S.kind]={things:draw(S.kind,S.size,Math.random),found:[]}; save(); show(); paper(); };
    if (x.found.length && x.found.length<x.things.length) Soli.confirmNew(T,mix,C.names[kinds.indexOf(S.kind)]); else mix();
  };
  names.oninput=()=>{ S.names=names.value; save(); clearTimeout(later); later=setTimeout(paper,350); };
  each.onchange=()=>{ S.each=each.checked; save(); paper(); };
  $('hl-print').onclick=()=>{ if (names.value!==S.names) S.names=names.value; Soli.played(); Paper.print(); };
  names.value=S.names;
  document.body.classList.add('ht-ready');
  show(); paper();
})();
