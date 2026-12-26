 
const huntSigns = [
  '<circle cx="12" cy="12" r="4.2" fill="currentColor"/><path d="M18.6 12L21.8 12M16.7 16.7L18.9 18.9M12 18.6L12 21.8M7.3 16.7L5.1 18.9M5.4 12L2.2 12M7.3 7.3L5.1 5.1M12 5.4L12 2.2M16.7 7.3L18.9 5.1" stroke-width="2"/>',
  '<path d="M15.8 3.2A9.3 9.3 0 1 0 21 16.6 7.8 7.8 0 0 1 15.8 3.2z" fill="currentColor"/>',
  '<path d="M12 2.6L14.5 9.1L21.5 9.5L16.1 13.9L17.9 20.7L12 16.9L6.1 20.7L7.9 13.9L2.5 9.5L9.5 9.1z" fill="currentColor"/>',
  '<path d="M12 20.8C5.2 15.7 2.8 12.3 2.8 8.8a4.7 4.7 0 0 1 9.2-1.5 4.7 4.7 0 0 1 9.2 1.5c0 3.5-2.4 6.9-9.2 12z" fill="currentColor"/>',
  '<path d="M2.8 12 12 3.5 21.2 12M5.5 10v10.5h13V10M10 20.5V14h4v6.5"/>',
  '<path d="M12 2 7 9h2.5L5.5 14H8l-4 5h16l-4-5h2.5l-4-5H17z" fill="currentColor"/><path d="M12 19v3.5" stroke-width="2.4"/>',
  '<path d="M2.5 16.5h19L18 21H6z" fill="currentColor"/><path d="M11 16.5V2.5l8.5 11H11M8.5 13.5V6l-5 7.5z"/>',
  '<circle cx="7.5" cy="7.5" r="4.5"/><path d="M10.8 10.8 20.8 20.8M20 20l2-2M16.7 16.7l2.4-2.4" stroke-width="2"/>',
  '<path d="M4.5 17.5h15c-2.2-2-2.2-4.5-2.2-7.5a5.3 5.3 0 0 0-10.6 0c0 3 0 5.5-2.2 7.5z" fill="currentColor"/><path d="M10 20.2a2.1 2.1 0 0 0 4 0M12 4.5V2.5"/>',
  '<path d="M3.5 6.5h13V14a5 5 0 0 1-5 5h-3a5 5 0 0 1-5-5zM16.5 9h1.7a2.9 2.9 0 0 1 0 5.8h-1.9M3 21.8h14"/>',
  '<path d="M2.8 13a9.2 9 0 0 1 18.4 0c-1.7-1.8-4.3-1.8-6 0-1.7-1.8-4.7-1.8-6.4 0-1.7-1.8-4.3-1.8-6 0z" fill="currentColor"/><path d="M12 4V2.2M12 12v7.3a2.1 2.1 0 0 0 4.2 0"/>',
  '<path d="M12 8.2C9.5 6.3 4 7 4 12.8 4 17.5 7.3 21.5 9.8 21.5c.9 0 1.4-.5 2.2-.5s1.3.5 2.2.5c2.5 0 5.8-4 5.8-8.7C20 7 14.5 6.3 12 8.2zM12 8c0-2.3.6-4 2.3-5.5"/>',
  '<path d="M2.8 12.5a9.2 9 0 0 1 18.4 0z" fill="currentColor"/><path d="M9.3 12.5c.4 3-.3 5.8-1 8.5h7.4c-.7-2.7-1.4-5.5-1-8.5"/>',
  '<path d="M8.8 21.5V11.5h6.4v10zM12 11.5V9.2M4.5 21.5h15"/><path d="M12 8.8C9.6 7.3 10.4 4.8 12 2c1.6 2.8 2.4 5.3 0 6.8z" fill="currentColor"/>',
  '<path d="M7.5 2v20M16.5 2v20M7.5 6h9M7.5 10h9M7.5 14h9M7.5 18h9" stroke-width="2"/>',
  '<path d="M2.5 12h18M14 5l7 7-7 7" stroke-width="2.6"/>',
  '<path d="M3.8 17.5 2.3 6.5l5.5 5L12 4l4.2 7.5 5.5-5-1.5 11zM3.8 21.2h16.4" fill="currentColor"/>',
  '<circle cx="12" cy="4.7" r="2.2"/><path d="M12 7v14M7.8 10h8.4M3.5 13.5c.5 4.8 4 7.5 8.5 7.5s8-2.7 8.5-7.5l-3 1.8M3.5 13.5l3 1.8"/>',
  '<path d="M6.5 18.5a4.7 4.7 0 0 1-.4-9.4A6.2 6.2 0 0 1 18 8.3a5.1 5.1 0 0 1-.4 10.2z"/>',
  '<path d="M14 1.8 4.8 13.5H11L9.5 22.2 19.2 9.5h-6.5z" fill="currentColor"/>',
  '<path d="M12 2.2C8 8 5.3 11.5 5.3 15.2a6.7 6.7 0 0 0 13.4 0C18.7 11.5 16 8 12 2.2z"/>',
  '<path d="M4.5 19.5C2.5 9.5 9.5 3 21 3c.5 11.5-6 18.5-16.5 16.5z"/><path d="M2.5 21.5 14 10M9 15v-4.5M9 15h4.5"/>',
  '<circle cx="12" cy="12" r="9.2"/><path d="M12 2.8c5 5 5 13.4 0 18.4M12 2.8c-5 5-5 13.4 0 18.4"/>',
  '<path d="M5 22V2.5" stroke-width="2"/><path d="M5 3.5c5-2.5 9 2.5 15 0V13c-6 2.5-10-2.5-15 0z" fill="currentColor"/>',
  '<path d="M5 2.8h14M5 21.2h14M7 3c0 5.8 4 6.3 4 9s-4 3.2-4 9M17 3c0 5.8-4 6.3-4 9s4 3.2 4 9"/><path d="M8.3 20.5c.4-2.6 2-3.5 3.7-5.5 1.7 2 3.3 2.9 3.7 5.5z" fill="currentColor"/>',
  '<path d="M2.8 5.5h18.4v13.5H2.8zM3 6l9 7.8L21 6"/>',
  '<path d="M6.8 4h10.4l4.3 5.7L12 21 2.5 9.7zM2.5 9.7h19M8.8 9.7 12 21l3.2-11.3M8.8 9.7 12 4l3.2 5.7"/>',
  '<path d="M12.3 12.2 12.3 12.3 12.3 12.5 12.2 12.7 12 12.9 11.7 13 11.4 13.1 11 13 10.7 12.8 10.4 12.4 10.2 12 10.1 11.5 10.2 10.9 10.4 10.4 10.8 9.9 11.4 9.5 12 9.2 12.8 9.2 13.6 9.4 14.3 9.8 14.9 10.4 15.4 11.1 15.7 12.1 15.7 13.1 15.4 14.1 14.9 15 14.1 15.8 13.1 16.3 11.9 16.6 10.7 16.6 9.5 16.2 8.3 15.5 7.4 14.5 6.8 13.3 6.5 11.9 6.6 10.4 7 9 7.9 7.7 9.1 6.6 10.6 5.9 12.2 5.6 13.9 5.7 15.5 6.3 17 7.3 18.2 8.7 19 10.4 19.3 12.2 19.2 14.2 18.5 16.1 17.3 17.7 15.7 19 13.8 19.9 11.7 20.3 9.5 20 7.4 19.2 5.6 17.9 4.1 16.1 3.2 14 2.8 11.6 3.1 9.2 4 6.9" stroke-width="1.9"/>',
  '<path d="M2 8.5c1.7-3 3.3-3 5 0s3.3 3 5 0 3.3-3 5 0 3.3 3 5 0M2 15.5c1.7-3 3.3-3 5 0s3.3 3 5 0 3.3-3 5 0 3.3 3 5 0" stroke-width="2"/>',
  '<g><circle cx="12" cy="6.7" r="3.5"/><circle cx="17" cy="10.4" r="3.5"/><circle cx="15.1" cy="16.3" r="3.5"/><circle cx="8.9" cy="16.3" r="3.5"/><circle cx="7" cy="10.4" r="3.5"/></g><circle cx="12" cy="12" r="2.2" fill="currentColor"/>',
  '<path d="M12 1.8 18.2 9 12 17.2 5.8 9zM12 1.8v15.4M5.8 9h12.4M12 17.2c2.6 1.6-2.6 3 0 5"/>',
  '<circle cx="12" cy="12" r="9.2"/><circle cx="12" cy="12" r="2" fill="currentColor"/><path d="M12 12L20.3 15.4M12 12L15.4 20.3M12 12L8.6 20.3M12 12L3.7 15.4M12 12L3.7 8.6M12 12L8.6 3.7M12 12L15.4 3.7M12 12L20.3 8.6" stroke-width="1.4"/>'
];
 
 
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
  const {esc,pic,frame,leaf}=Paper, lang=C.lang, key='solicards-hunt-'+lang, form=$('ht-form'), strip=$('ht-strip'), trail=$('ht-trail'), scene=$('ht-scene');
  const fill=(s,x)=>s.replace(/\{\w+\}/,()=>x), art=id=>C.art[id]||id, place=id=>C.places[id], capital=s=>s.charAt(0).toLocaleUpperCase(lang)+s.slice(1);
  const boxes=[...form.querySelectorAll('[name=place]')], count=$('ht-count');

   
  const blank={view:'form',where:'in',age:'small',theme:'pirates',picked:[],hunt:null,step:0};
  const okay=s=>!!s && ['form','result','play'].includes(s.view) && Hunt.wheres.includes(s.where) && Hunt.ages.includes(s.age) && Hunt.themes.includes(s.theme) &&
    Array.isArray(s.picked) && s.picked.every(id=>C.ids.includes(id)) && (s.hunt===null ? s.view==='form' : Hunt.good(s.hunt,C.ids,C.tasks.length)) && Number.isInteger(s.step) && s.step>=0 && s.step<=2*(s.hunt?.route.length||0)+1;
  Soli.store.register?.(key,okay);
  const kept=()=>{ try { const s=JSON.parse(Soli.store.getItem(key)); return okay(s) ? s : null; } catch { return null; } };
  let S={...blank,...kept()}, guest=false;
  const save=()=>{ if (!guest) try { Soli.store.setItem(key,JSON.stringify(S)); } catch {} };
   
  const linked=()=>location.hash.startsWith('#h=') ? location.hash.slice(3) : '';
  const mine=()=>{ guest=false; if (linked()) history.replaceState(null,'',location.pathname+location.search); };
  function invited() {
    const h=linked() && Hunt.unpack(linked(),C.ids,C.tasks.length), own=kept()?.hunt;
    if (!h || own && Hunt.pack(own,C.ids)===linked()) return false;
    guest=!!own;
    S={...blank,view:'result',where:h.where,age:h.age,theme:h.theme,picked:h.route.slice(),hunt:h};
    save();
    return true;
  }

   
  const near=box=>S.where==='both' || Hunt.outside(box.value)===(S.where==='out');
  const picked=()=>boxes.filter(b=>b.checked && near(b)).map(b=>b.value);
  function tally() { count.classList.remove('ht-few'); Soli.write(count,fill(T.stations,picked().length)); }
  function sides() { for (const s of form.querySelectorAll('[data-side]')) s.hidden=S.where!=='both' && s.dataset.side!==S.where; }
  function restore() {
    for (const name of ['where','age','theme']) form.elements[name].value=S[name];
    for (const b of boxes) b.checked=S.picked.includes(b.value);
    sides(); tally();
  }
  form.addEventListener('change',()=>{
    for (const name of ['where','age','theme']) S[name]=form.elements[name].value;
    sides(); S.picked=picked(); tally(); mine(); save();
  });
  $('ht-pick').onclick=()=>{ const some=Hunt.choose(S.where,S.age); for (const b of boxes) b.checked=some.includes(b.value); S.picked=some; tally(); mine(); save(); };
  form.onsubmit=e=>{
    e.preventDefault();
    const ids=picked(), old=S.hunt;
    if (ids.length<Hunt.least) {
      count.classList.add('ht-few'); count.textContent=fill(T.needMore,Hunt.least);
      const y=$('ht-which').getBoundingClientRect().top;  
      if (y>innerHeight/2) scrollBy({top:y-16,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth'});
      return;
    }
    S.picked=ids; S.step=0; mine(); Soli.played();
     
    if (old && old.where===S.where && old.age===S.age && old.route.length===ids.length && old.route.every(id=>ids.includes(id))) old.theme=S.theme;
    else S.hunt=build(ids,old);
    show('result');
  };
  function build(ids,old) {
    const h=Hunt.make({where:S.where,age:S.age,theme:S.theme,picked:ids,code:old?.code||null,task:!!old?.task,names:old?.names||''},{plan:C.house,list:C.tasks});
     
    h.route.forEach((id,i)=>{ const at=old ? old.route.indexOf(id) : -1; if (at>=0 && (old.age===h.age || old.clues[at].own)) h.clues[i]=old.clues[at]; });
    return h;
  }

   
  const verse=text=>`<p class="ht-verse">${text.split('\n').map(s=>`<span>${esc(s)}</span>`).join('')}</p>`;
  const sign=n=>`<svg viewBox="0 0 24 24" aria-hidden="true">${huntSigns[n-1]}</svg>`;
  function secret(text,code) {
    if (code==='mirror') return `<div class="ht-mirror">${verse(text)}</div>`;
    if (code==='backwards') return verse(Hunt.encode(code,text,lang));
    const mark=s=>esc(s.replaceAll("'",'’'));
    const [open,last]=Hunt.split(text,code), words=Hunt.encode(code,last,lang);
    const spans=code==='shifted' ? words.split(/\s+/).map(mark)
      : code==='numbers' ? words.map(w=>mark(w.join('-').replaceAll("-'-","'"))) : words.map(w=>w.map(c=>typeof c==='number' ? sign(c) : mark(c)).join(''));
    return (open ? verse(open) : '')+`<p class="ht-secret ht-${code}">${spans.map(s=>`<span>${s}</span>`).join(' ')}</p>`;
  }
  const alphabet=()=>`<div class="ht-key" style="--half:${Math.ceil(Hunt.alphabet(lang).length/2)}">${Hunt.alphabet(lang).map((c,i)=>`<span>${sign(i+1)}<b>${c}</b></span>`).join('')}</div>`;
  const job=(h,i)=>h.task ? `<p class="ht-job">${esc(C.tasks[h.tasks[i]].text)}</p>` : '';
  const texts=(h,i,code)=>{
    const list=Hunt.clue(h,C.places,i), one=t=>code ? secret(t,code) : verse(t);
    return list.length===1 ? one(list[0]) : `<div><small>${esc(T.small)}</small>${verse(list[0])}</div><div><small>${esc(T.big)}</small>${one(list[1])}</div>`;
  };
  const card=(h,i)=>texts(h,i,h.code)+(h.code ? `<p class="ht-hint">${esc(C.codes[h.code].hint)}</p>` : '');

   
  const list=new Intl.ListFormat(lang), kids=h=>Hunt.children(h.names,C.and);
  function prose(text,first) {
    const {lines,sign,after}=Hunt.signed(text), big=first ? lines.findIndex(s=>s.length>62) : -1;
    return `<div class="ht-prose">${lines.map((s,i)=>`<p${i===big ? ' class="ht-initial"' : ''}>${esc(s)}</p>`).join('')}${sign.map(s=>`<p class="ht-sign">${esc(s)}</p>`).join('')}${after ? `<p>${esc(after)}</p>` : ''}</div>`;
  }
  const start=h=>{ const s=C.letters[h.theme].start; return h.where==='in' ? s.replace(C.safety,'').replace(/ {2,}/g,' ').replace(/ *\n */g,'\n') : s; };
  function letter(h) {
    return leaf(T.letter,'ht-start',`${frame}${pic(C.writers[h.theme],200)}<h2>${esc(C.letters[h.theme].title)}</h2>${kids(h).length ? `<p class="ht-for">${esc(fill(T.forNames,list.format(kids(h))))}</p>` : ''}
<div class="ht-fit" data-fit="19 11">${prose(start(h),true)}</div><img class="ht-way" src="/img/hunt-trail.svg" width="400" height="52" alt="">`);
  }
  const scissors='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="6" cy="6.5" r="2.7"/><circle cx="6" cy="17.5" r="2.7"/><path d="M8.3 8 21 17M8.3 16 21 7"/></svg>';
   
  function cards(h,per) {
    const pages=[[]], room=i=>i===0 && h.code==='pictures' && per>2 ? 2 : 1, used=n=>n.reduce((sum,i)=>sum+room(i),0);
    h.route.forEach((_,i)=>{ if (used(pages.at(-1))+room(i)>per) pages.push([]); pages.at(-1).push(i); });
    return pages.map(p=>leaf(T.cards,'ht-cards',`<p class="ht-cut">${scissors}${esc(T.cut)}</p>`+p.map(i=>
      `<section class="ht-card" style="height:${252/per*room(i)}mm;--key:${per===3 ? 17 : 13}pt"><div>${frame}${pic(C.emblems[h.theme],120)}<div class="ht-fit" data-fit="21 8.5${h.clues[i].own ? '' : ' cards'}"><div class="ht-text">${card(h,i)}${i===0 && h.code==='pictures' ? alphabet() : ''}${job(h,i)}</div></div><b><img src="/img/hunt-number.svg" width="24" height="24" alt=""><span>${i+1}</span></b></div></section>`
    ).join(''))).join('');
  }
   
  const opening=(h,i)=>{ const lines=Hunt.clue(h,C.places,i)[0].split('\n').filter(s=>s.trim()), two=lines.slice(0,2).join(' '); return two.length>130 ? two.slice(0,125).replace(/\s+\S*$/,'')+' …' : lines.length>2 ? two.replace(/[\s,;:.–-]+$/,'')+' …' : two; };
  function parents(h) {
    const row=(mark,picture,text)=>`<li><i></i><b>${mark}</b>${picture}<p${picture ? '' : ' class="ht-first"'}>${text}</p></li>`, end=h.route.length-1;
    const where=(id,what,card=true)=>`<small>${esc(what)}</small><b>${esc(place(id).name)}</b>${card ? '<br>'+esc(place(id).where) : ''}`;  
    return leaf(T.parents,'ht-list ht-rows',`<div class="ht-title"><h2>${esc(T.parents)}</h2>${pic(C.emblems[h.theme],80)}</div><ol>`+
      row(1,'',`<b>${esc(T.give)}</b>`)+h.route.map((id,i)=>`<li class="ht-leads"><p>${esc(opening(h,i))}</p></li>`+
        (i===end ? row(chest,pic(art(id),70),where(id,T.treasure,false)) : row(i+2,pic(art(id),70),where(id,fill(T.hide,i+2))))).join('')+'</ol>');
  }
  const chest='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M3 11V9.5a5 5 0 0 1 5-5h8a5 5 0 0 1 5 5V11M3 11h18v8.5H3zM10 11v3.5h4V11"/></svg>';
  function last(h) {
    const L=C.letters[h.theme], names=kids(h), award=name=>`<section class="ht-award">${frame}${pic(C.emblems[h.theme],100)}<h2>${esc(T.award)}</h2><p class="ht-name">${name ? esc(name) : '&nbsp;'}</p><div class="ht-fit" data-fit="17 10 award">${prose(L.award)}</div></section>`;
    const halves=[`<section class="ht-chest">${frame}${pic(C.chest,200)}<div class="ht-fit" data-fit="18 10">${prose(L.found)}</div></section>`,...(names.length ? names : ['']).map(award)], pages=[];
    while (halves.length) pages.push(halves.splice(0,2));
    return pages.map(p=>leaf(T.award,'ht-last',p.join(''))).join('');
  }
  let later;
  const paper=()=>{ clearTimeout(later); const h=S.hunt; Paper.lay(strip,per=>letter(h)+cards(h,per)+parents(h)+last(h)); };
  const soon=()=>{ clearTimeout(later); later=setTimeout(paper,350); };

   
  function spot(id,small,card=true) { return `<div class="ht-spot">${pic(art(id),58)}<p><small>${esc(small)}</small><b>${esc(place(id).name)}</b>${card ? `<small>${esc(place(id).where)}</small>` : ''}</p></div>`; }
  function way() {
    const h=S.hunt, end=h.route.length-1;
    trail.innerHTML=h.route.map((id,i)=>`<li><i>${i+1}</i>${i ? spot(h.route[i-1],fill(T.hide,i+1)) : `<div class="ht-spot"><p><b>${esc(T.give)}</b></p></div>`}<div class="ht-clue">${
      h.clues[i].own ? `<textarea rows="4" maxlength="400" data-write="${i}" aria-label="${esc(T.own)}">${esc(h.clues[i].own)}</textarea>` : texts(h,i)}${job(h,i)}<div class="ht-mini"><button type="button" data-swap="${i}">${esc(T.swap)}</button>${
      h.clues[i].own ? '' : `<button type="button" data-own="${i}">${esc(T.own)}</button>`}</div></div></li>`).join('')+`<li><i>${chest}</i>${spot(h.route[end],T.treasure,false)}</li>`;
  }
  function result() {
    const h=S.hunt;
    $('ht-theme').value=h.theme; $('ht-code').value=h.code||''; $('ht-task').checked=h.task;
    if ($('ht-names').value!==h.names) $('ht-names').value=h.names;
    Soli.write($('ht-sum'),fill(T.stations,h.route.length));
    $('ht-kept').hidden=guest;
    way(); paper();
  }
  const change=(what,redraw=true)=>{ what(S.hunt); mine(); save(); if (redraw) way(); };
  $('ht-theme').onchange=e=>{ change(h=>{ h.theme=S.theme=e.target.value; }); paper(); };
  $('ht-code').onchange=e=>{ change(h=>{ h.code=e.target.value||null; }); paper(); };
  $('ht-task').onchange=e=>{ change(h=>{ h.task=e.target.checked; }); paper(); };
  $('ht-names').oninput=e=>{ change(h=>{ h.names=e.target.value; },false); soon(); };
  $('ht-again').onclick=()=>{ S.step=0; S.hunt=build(S.hunt.route.slice(),S.hunt); mine(); save(); result(); };
  trail.addEventListener('click',e=>{
    const b=e.target.closest('button'); if (!b) return;
    const i=Number(b.dataset.swap ?? b.dataset.own), forms=S.hunt.age==='mixed' ? ['mixed','small','big'] : S.hunt.age==='small' ? ['small','big'] : ['big','small'];
    change(h=>{ h.clues[i]=b.dataset.own ? {own:Hunt.clue(h,C.places,i).at(-1)} : h.clues[i].own ? forms[0] : forms[(forms.indexOf(h.clues[i])+1)%forms.length]; });
    paper();
    const next=trail.querySelector(b.dataset.own ? `[data-write="${i}"]` : `[data-swap="${i}"]`);
    next.focus({preventScroll:true});
  });
  trail.addEventListener('input',e=>{ const i=e.target.dataset.write, own=e.target.value; if (i!==undefined && own.trim()) { change(h=>{ h.clues[i]={own}; },false); soon(); } });
  $('ht-back').onclick=()=>{ restore(); show('form'); };
  $('ht-print').onclick=()=>{ mine(); save(); Paper.print(); };
  $('ht-share').onclick=()=>Paper.share((document.querySelector('link[rel=canonical]')?.href || location.origin+location.pathname)+'#h='+Hunt.pack(S.hunt,C.ids),$('ht-share'),()=>{
    const note=$('ht-note'); note.hidden=false; Soli.write(note,T.copied); setTimeout(()=>{ note.hidden=true; },2500);
  });

   
   
  $('ht-phone').onclick=()=>{ mine(); S.step=0; show('play'); };
  $('ht-leave').onclick=()=>{ if (S.step===0) return show('result'); S.step--; save(); play(); top(); };
  function play() {
    const h=S.hunt, n=h.route.length, step=S.step, i=(step-2)>>1, L=C.letters[h.theme], go=text=>`<div class="ht-buttons"><button type="button" class="ht-main" data-go>${esc(text)}</button></div>`;
    scene.classList.remove('ht-shown');
    Soli.write($('ht-step'),step<2 ? '' : Math.min(i+1,n)+' / '+n);
    scene.innerHTML=
      step===0 ? `<h2>${esc(T.parents)}</h2>${pic(art(h.route[n-1]),200)}<p>${esc(T.treasure)}<br><b>${esc(capital(place(h.route[n-1]).name))}</b></p>${go(T.letter)}`
      : step===1 ? `${pic(C.writers[h.theme],200)}<h2>${esc(L.title)}</h2><div class="ht-text ht-letter-text">${prose(start(h))}</div>${go(T.next)}`
      : step===2*n+1 ? `${pic(C.chest,200)}<div class="ht-text ht-letter-text">${prose(L.found)}</div><div class="ht-buttons"><button type="button" data-end>${esc(T.close)}</button></div>`
      : step%2 ? `${pic(art(h.route[i]),200)}<h2>${esc(place(h.route[i]).name)}</h2>${go(T.next)}`
      : `${pic(C.emblems[h.theme],76,' class="ht-emblem"')}<div class="ht-text">${card(h,i)}${h.code==='pictures' ? alphabet() : ''}${job(h,i)}</div><p class="ht-peek" hidden><b>${esc(capital(place(h.route[i]).name))}</b></p><div class="ht-buttons"><button type="button" class="ht-main" data-go>${esc(T.found)}</button><button type="button" data-peek aria-expanded="false">${esc(T.show)}</button></div>`;
    large();
  }
   
  function large() {
    const text=S.view==='play' && scene.querySelector('.ht-text:not(.ht-letter-text)');
    if (!text) return;
    const room=Math.max(innerHeight-96,parseFloat(getComputedStyle(scene).minHeight)||0)+1;
    for (let z=26;z>=17;z--) { text.style.fontSize=z+'px'; if (scene.scrollHeight<=room && ![...text.querySelectorAll('.ht-verse span')].some(s=>s.offsetHeight>z*2.2)) break; }
  }
  addEventListener('resize',()=>{
    large();
    if (S.view!=='play') return;
    requestAnimationFrame(()=>{
      const r=$('ht').getBoundingClientRect();
      if (r.top<innerHeight && r.bottom>0 && (r.top<0 || r.bottom>innerHeight)) top();
    });
  });
  scene.addEventListener('click',e=>{
    const b=e.target.closest('button'); if (!b) return;
    if ('peek' in b.dataset) { const p=scene.querySelector('.ht-peek'); p.hidden=!p.hidden; scene.classList.toggle('ht-shown',!p.hidden); b.setAttribute('aria-expanded',String(!p.hidden)); return; }
    if ('end' in b.dataset) { S.step=0; return show('result'); }
    S.step++; save(); play(); top();
    (scene.querySelector('[data-go]')||$('ht-leave')).focus({preventScroll:true});
  });

   
   
  function top() { const y=$('ht').getBoundingClientRect().top; if (y<0 || S.view==='play') scrollBy({top:y-8,behavior:'instant'}); }
  function show(view,first) {
    S.view=view; if (!first) save();
    form.hidden=view!=='form'; $('ht-result').hidden=view!=='result'; $('ht-play').hidden=view!=='play';
    document.body.classList.toggle('ht-ready',view==='result');
    if (view==='result') result();
    if (view==='play') { play(); document.fonts.ready.then(large); }
    if (!first) { top(); (view==='form' ? $('ht-make') : view==='result' ? $('ht-back') : scene.querySelector('[data-go]')||$('ht-leave')).focus({preventScroll:true}); }
  }
  invited(); restore(); show(S.view,true);
  addEventListener('hashchange',()=>{ if (invited()) { restore(); show('result'); } });
})();
