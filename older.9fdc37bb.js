 
 
window.older=(() => {
  const sizes=new Map([['[style*="--old-shape:"]',false]]), rows=new Set(['[style*="gap:"]']), set=new WeakMap(), spaced=new WeakMap(), sized=new WeakMap(), tall=new WeakMap(), rtl=document.documentElement.dir==='rtl';
   
  function split(text,space) {
    const out=[]; let depth=0, from=0;
    for (let i=0;i<text.length;i++) {
      const c=text[i];
      if (c==='(' || c==='[') depth++;
      else if (c===')' || c===']') depth--;
      else if (!depth && (space ? /\s/.test(c) : c===',')) { out.push(text.slice(from,i)); from=i+1; }
    }
    out.push(text.slice(from));
    return out.map(s=>s.trim()).filter(Boolean);
  }
   
  function apart(text) {
    const out=[]; let depth=0;
    for (const c of text) {
      if (!depth && /[\s>+~]/.test(c)) return null;
      if (!depth && /[.#:[]/.test(c) || !out.length) out.push('');
      out[out.length-1]+=c;
      if (c==='(' || c==='[') depth++;
      else if (c===')' || c===']') depth--;
    }
    return out;
  }
  const marked=new Map();
  function mark(selector) {
    if (!marked.has(selector)) marked.set(selector,'data-is-'+marked.size);
    return '['+marked.get(selector)+']';
  }
  function marks() {
    for (const [selector,name] of marked) {
      const hits=new Set(document.querySelectorAll(selector));
      for (const node of document.querySelectorAll('['+name+']')) if (!hits.has(node)) node.removeAttribute(name);
      for (const node of hits) if (!node.hasAttribute(name)) node.setAttribute(name,'');
    }
  }
   
  function weight(text) {
    const s=text.replace(/::[\w-]+/g,''), n=re=>(s.match(re) || []).length;
    return [n(/#[\w-]+/g),n(/\.[\w-]+|\[[^\]]*\]|:(?!not\()[\w-]+/g),n(/(^|[\s>+~(])[a-z][\w-]*/gi)];
  }
   
  function plain(selector) {
    const at=/:(is|where|not)\(/g;
    for (let m;m=at.exec(selector);) {
      const start=m.index+m[0].length; let end=start, depth=1;
      for (;end<selector.length && depth;end++) depth+=selector[end]==='(' ? 1 : selector[end]===')' ? -1 : 0;
      const parts=split(selector.slice(start,end-1)), before=selector.slice(0,m.index), after=selector.slice(end);
      if (m[1]==='not') {
         
        let chains=[''], changed=parts.length>1;
        for (const part of parts.flatMap(plain)) {
          const single=apart(part), choices=single ? single.map(one=>`:NOT(${one})`) : [`:NOT(${mark(part)})`];
          if (!single || single.length>1) changed=true;
          chains=chains.flatMap(chain=>choices.map(choice=>chain+choice));
        }
        if (!changed && chains[0]===`:NOT(${parts[0]})`) continue;
        return chains.flatMap(chain=>plain(before+chain+after)).map(s=>s.replace(/:NOT\(/g,':not('));
      }
       
      const cut=Math.max(...[' ','>','+','~'].map(c=>before.lastIndexOf(c)))+1, far=before.slice(0,cut), near=before.slice(cut);
       
      const own=m[1]==='is' ? parts.map(part=>weight(plain(part)[0] || '')) : [], most=own.reduce((a,b)=>(a[0]-b[0] || a[1]-b[1] || a[2]-b[2])<0 ? b : a,[0,0,0]);
      return parts.flatMap((part,i)=>{
        const step=/^(.*[\s>+~])?([^\s>+~]+)$/.exec(part.replace(/\([^()]*\)/g,s=>s.replace(/[\s>+~]/g,'\u0001'))), last=step ? part.slice(step[1]?.length || 0) : part, first=part.slice(0,part.length-last.length);
        const word=/^[a-z*]/i.test(last) && near ? (/^[a-z*]/i.test(near) ? null : last.replace(/^([a-z][\w-]*|\*)(.*)$/i,(_,tag,rest)=>tag+near+rest)) : near+last;
        if (word===null) return [];
        const heavy=own[i] && own[i].every((n,k)=>n<=most[k]) ? ['#x','.x','x'].map((x,k)=>`:not(${x})`.repeat(most[k]-own[i][k])).join('') : '';
         
        const fronts=!first || !far ? [first+far] : [.../\s$/.test(far) && !/[>+~]\s*$/.test(far) ? [far+first] : [],...!/[>+~]\s*$/.test(first) ? [first+far] : []];
        return fronts.flatMap(front=>plain(front+word+heavy+after));
      });
    }
    return [selector];
  }
   
  const known=new Map();
  function readable(selector) {
    if (!known.has(selector)) {
      let ok=true;
      try { document.createDocumentFragment().querySelector(selector.replace(/::[\w-]+(\([^)]*\))?/g,'') || '*'); } catch { ok=false; }
      known.set(selector,ok);
    }
    return known.get(selector);
  }
  const first=rtl?'right':'left', last=rtl?'left':'right', side={'inset-inline-start':first,'inset-inline-end':last,'inset-block-start':'top','inset-block-end':'bottom'};
  const corner={'start-start':'top-'+first,'start-end':'top-'+last,'end-start':'bottom-'+first,'end-end':'bottom-'+last};
  function body(text) {
    return text.replace(/(^|[;\s])(inset(?:-[a-z]+)*):\s*([^;}]+)/g,(all,lead,name,value)=>{
      const end=/!important/.test(value) ? '!important' : '', v=split(value.replace('!important',''),true);
      if (side[name]) return lead+side[name]+':'+v[0]+end;
      if (name==='inset-inline') return lead+'left:'+v[0]+end+';right:'+(v[1] ?? v[0])+end;
      if (name==='inset-block') return lead+'top:'+v[0]+end+';bottom:'+(v[1] ?? v[0])+end;
      return lead+`top:${v[0]+end};right:${(v[1] ?? v[0])+end};bottom:${(v[2] ?? v[0])+end};left:${(v[3] ?? v[1] ?? v[0])+end}`;
    }).replace(/(^|[;\s])(margin|padding)-(inline|block):\s*([^;}]+)/g,(all,lead,name,way,value)=>{
      const end=/!important/.test(value) ? '!important' : '', v=split(value.replace('!important',''),true), [a,b]=way==='inline' ? [first,last] : ['top','bottom'];
      return `${lead}${name}-${a}:${v[0]+end};${name}-${b}:${(v[1] ?? v[0])+end}`;
    }).replace(/(^|[;\s])border-(inline|block):\s*([^;}]+)/g,(all,lead,way,value)=>way==='inline' ? `${lead}border-left:${value};border-right:${value}` : `${lead}border-top:${value};border-bottom:${value}`)
      .replace(/(^|[;\s])border-(start-start|start-end|end-start|end-end)-radius:/g,(all,lead,at)=>`${lead}border-${corner[at]}-radius:`)
      .replace(/(^|[;\s])((?:justify|align|place)-(?:content|items|self)):\s*([^;}]+)/g,(all,lead,name,value)=>lead+name+':'+value.replace(/\bsafe\s+/g,'').replace(/(^|\s)(start|end)\b/g,'$1flex-$2'))
      .replace(/(^|[;\s])aspect-ratio:\s*/g,'$1--old-shape:').replace(/(^|[;\s])((?:row-|column-)?gap):\s*([^;}]+)/g,(all,lead,name,value)=>{
        const end=/!important/.test(value) ? '!important' : '', v=split(value.replace('!important',''),true);
        const size=v.map(one=>/^(0|normal)$/.test(one) ? '0px' : one);
        return `${lead}${name}:${value};`+(name==='gap' ? `--old-row:${size[0]+end};--old-column:${(size[1] ?? size[0])+end}` : `--old-${name.slice(0,-4)}:${size[0]+end}`);
      }).replace(/(^|[;\s])flex-(direction|flow):\s*([^;}]+)/g,(all,lead,name,value)=>{
        const down=/column/.test(value), end=/!important/.test(value) ? '!important' : '';
        return `${all};--old-down:${(down ? 1 : 0)+end};--old-across:${(down ? 0 : 1)+end}`;
      })
      .replace(/(^|[;\s])appearance:/g,'$1-webkit-appearance:').replace(/(^|[;\s])(overflow(?:-[xy])?):\s*clip\b/g,'$1$2:hidden').replace(/(^|[;\s])mask(-image|-size|-position|-repeat)?:/g,'$1-webkit-mask$2:');
  }
  function style(css) {
    return css.replace(/([^{};]+)\{([^{}]*)\}/g,(all,head,text)=>{
      const selector=head.trim();
      if (!selector || selector[0]==='@' || /^(from|to|[\d.]+%)/.test(selector)) return all;
      const list=/:(is|where|not)\(/.test(selector) ? split(selector).flatMap(plain) : split(selector), good=list.filter(readable);
      if (!good.length) return '';
      const inside=body(text), bare=()=>good.filter(s=>!s.includes('::')).join(',');
      if (/--old-shape:/.test(inside) && bare()) sizes.set(bare(),/(^|[;\s])height:/.test(inside));
      if (/--old-(row|column):/.test(inside) && bare()) rows.add(bare());
      return good.join(',')+'{'+inside+'}';
    });
  }
   
  const wrote=new WeakMap();
  function written() {
    for (const el of document.querySelectorAll('[style*="gap:"],[style*="inset"],[style*="aspect-ratio:"],[style*="-inline:"],[style*="-block:"],[style*="safe "],[style*="flex-direction:"],[style*="flex-flow:"]')) {
      const text=el.getAttribute('style');
      if (wrote.get(el)===text) continue;
      el.setAttribute('style',body(text));
      wrote.set(el,el.getAttribute('style'));
    }
  }
   
  for (const key of ['inset','paddingInline','paddingBlock','marginInline','marginBlock','aspectRatio']) if (!(key in document.documentElement.style)) Object.defineProperty(CSSStyleDeclaration.prototype,key,{configurable:true,
    set(value) {
      for (const one of body(key.replace(/[A-Z]/g,c=>'-'+c.toLowerCase())+':'+(value || '0')).split(';')) {
        const at=one.indexOf(':');
        if (value) this.setProperty(one.slice(0,at),one.slice(at+1)); else this.removeProperty(one.slice(0,at));
      }
    }});
  const free=(el,k,otherwise)=>el.computedStyleMap ? String(el.computedStyleMap().get(k))==='auto' : otherwise;
  function shape(list) {
    const jobs=[];
    for (const el of list) if (set.has(el)) { el.style[set.get(el)]=''; set.delete(el); }
    for (const el of list) {
      const [w,h=1]=getComputedStyle(el).getPropertyValue('--old-shape').split('/').map(parseFloat);
      if (!(w/h>0)) continue;
      const k=free(el,'height',!tall.get(el)) ? 'height' : free(el,'width',tall.get(el)) ? 'width' : '';
      if (k) jobs.push([el,k,k==='height' ? el.offsetWidth*h/w : el.offsetHeight*w/h]);
    }
    for (const [el,k,size] of jobs) { el.style[k]=size+'px'; set.set(el,k); }
    for (const [el] of jobs) sized.set(el,el.offsetWidth+'x'+el.offsetHeight);
  }
  const watch=window.ResizeObserver && new ResizeObserver(list=>{
    const changed=list.map(entry=>entry.target).filter(el=>sized.get(el)!==el.offsetWidth+'x'+el.offsetHeight);
    if (changed.length) shape(changed);
  });
   
  function gaps() {
    const box=document.createElement('div');
    box.style.cssText='display:flex;flex-direction:column;row-gap:1px;position:absolute;visibility:hidden';
    box.append(document.createElement('i'),document.createElement('i'));
    document.body.append(box);
    const known=box.scrollHeight===1;
    box.remove();
    return known;
  }
   
  function items(el) {
    return [...el.childNodes].flatMap(kid=>{
      if (kid.nodeType===3) return kid.data.trim() ? [kid] : [];
      if (kid.nodeType!==1) return [];
      const c=getComputedStyle(kid);
      return c.display==='contents' ? items(kid) : c.display==='none' || c.position==='absolute' || c.position==='fixed' ? [] : [kid];
    });
  }
   
   
  const other={marginLeft:'marginRight',marginRight:'marginLeft',marginTop:'marginBottom',marginBottom:'marginTop'};
  function row(list) {
    const jobs=[], plan=[];
    for (const el of list) {
      const s=getComputedStyle(el), old=spaced.get(el);
      if (!/flex/.test(s.display)) continue;
      const back=/reverse/.test(s.flexDirection), column=/column/.test(s.flexDirection);
      const x=(back && !column)!==(s.direction==='rtl') ? 'marginRight' : 'marginLeft', y=back && column ? 'marginBottom' : 'marginTop', kids=items(el);
       
      const shown=side=>{ const c=getComputedStyle(el,side); return !/^(none|normal)$/.test(c.content) && c.display!=='none' && c.position!=='absolute' && c.position!=='fixed'; };
      if (shown('::before')) kids.unshift(null);
      if (shown('::after')) kids.push(null);
      if (!column && s.flexWrap!=='nowrap') wraps.add(el); else wraps.delete(el);
      let level=0;
      for (let up=el.parentElement;up;up=up.parentElement) level++;
      level%=3;
      if (old && old.x===x && old.y===y && old.level===level && old.kids.length===kids.length && old.kids.every((kid,i)=>kid===kids[i])) continue;
      if (old) { even(el); for (const [kid,place] of old.marks) kid.style[place]=''; }
      spaced.set(el,{x,y,level,kids,marks:[]});
      jobs.push([el,kids,x,y,level]);
    }
    for (const [el,kids,x,y,level] of jobs) kids.forEach((kid,i)=>{
      if (!i) return;
       
      const fixed=(one,place)=>one?.nodeType===1 && !free(one,place.replace('margin','margin-').toLowerCase(),false);
      for (const [place,amount] of [[x,'--old-x'+level],[y,'--old-y'+level]]) {
        const pair=[[kid,place],[kids[i-1],other[place]]].find(([one,at])=>fixed(one,at));
        if (pair) plan.push([el,...pair,`calc(${getComputedStyle(pair[0])[pair[1]]} + var(${amount})${pair[0]===kid && place===x ? '*var(--old-start,1)' : ''})`]);
      }
    });
    for (const [el,,,,level] of jobs) el.setAttribute('data-spaced',level);
    for (const [el,kid,place,value] of plan) { kid.style[place]=value; spaced.get(el).marks.push([kid,place]); }
    return jobs.some(([el])=>el.closest('.bar,.head'));
  }
   
   
  const wraps=new Set(), lowered=new WeakMap();
  function even(el) {
    const old=lowered.get(el);
    if (!old) return;
    for (const [kid,before] of old.down) kid.style.marginTop=before;
    for (const kid of old.starts) kid.style.removeProperty('--old-start');
    lowered.delete(el);
  }
   
   
  function clear() {
    for (const el of wraps) if (el.closest('.bar,.head')) even(el);
    for (const line of document.querySelectorAll('.score')) for (const name of ['--from','--to']) line.style.removeProperty(name);
  }
  function lines() {
    const restless=new Set();
    for (let round=0;round<4;round++) {
      const plan=[];
      for (const el of wraps) {
        if (!el.isConnected) { wraps.delete(el); continue; }
        const s=getComputedStyle(el), way=(s.direction==='rtl')!==/reverse/.test(s.flexDirection) ? -1 : 1, down=[], starts=[], old=lowered.get(el) || {down:new Map(),starts:[]};
        let last=null, bottom=0;
        for (const kid of items(el)) {
          if (kid.nodeType!==1) continue;
          const at=kid.getBoundingClientRect(), left=at.left*way;
          if (last!==null && (left<last-1 || at.height && at.top>=bottom-1)) { bottom=at.bottom; starts.push(kid); }
          else bottom=last===null ? at.bottom : Math.max(bottom,at.bottom);
          last=left;
          if (starts.length) down.push(kid);
        }
         
        for (const kid of old.starts) if (round && !starts.includes(kid)) restless.add(kid);
        const heads=starts.filter(kid=>!restless.has(kid));
        if (old.down.size!==down.length || down.some(kid=>!old.down.has(kid)) || heads.length!==old.starts.length || heads.some(kid=>!old.starts.includes(kid))) plan.push([el,down,heads]);
      }
      if (!plan.length) return;
      for (const [el] of plan) even(el);
      const values=plan.map(([el,down])=>down.map(kid=>[kid.style.marginTop,`calc(${getComputedStyle(kid).marginTop} + var(--old-w${spaced.get(el)?.level ?? 0}))`]));
      plan.forEach(([el,down,heads],i)=>{
        lowered.set(el,{down:new Map(down.map((kid,j)=>[kid,values[i][j][0]])),starts:heads});
        down.forEach((kid,j)=>{ kid.style.marginTop=values[i][j][1]; });
        for (const kid of heads) kid.style.setProperty('--old-start','0');
      });
    }
  }
  const rowStyle=[0,1,2].map(n=>`[data-spaced="${n}"]{--old-x${n}:calc(var(--old-column,0px)*var(--old-across,1));--old-y${n}:calc(var(--old-row,0px)*var(--old-down,0));--old-w${n}:var(--old-row,0px)}`).join('');
  let spacing;
  function layout() {
    spacing ?? (spacing = gaps());
    let bar=false;
    if (!spacing && rows.size) { bar=row(new Set([...rows].flatMap(list=>[...document.querySelectorAll(list)]))); lines(); }
    const fresh=[];
    for (const [list,given] of sizes) for (const el of document.querySelectorAll(list)) if (!tall.has(el)) { tall.set(el,given); fresh.push(el); watch?.observe(el); }
    if (fresh.length) shape(fresh);
    return bar;  
  }
  return {plain:s=>split(s).flatMap(plain),style,rowStyle,marks,layout,written,clear};
})();
 
 
(() => {
  const has=CSS.supports('selector(:has(*))'), color=CSS.supports('color','oklch(50% 0 0)');
  const height=CSS.supports('height','100svh'), move=CSS.supports('translate','1px'), young=CSS.supports('aspect-ratio','1');
  if (has && color && height && move && young) return;
  const checks=new Map();
  function relation(match,selector) {
    if (!young && window.older) selector=older.plain(selector).join(',');
    if (!checks.has(selector)) checks.set(selector,'data-contains-'+checks.size);
    return '['+checks.get(selector)+']';
  }
   
  function rgb(match,l,c,h,alpha=1) {
    const a=c*Math.cos(h*Math.PI/180), b=c*Math.sin(h*Math.PI/180);
    const x=(l/100+.39633778*a+.21580376*b)**3, y=(l/100-.10556135*a-.06385417*b)**3, z=(l/100-.08948418*a-1.29148555*b)**3;
    const channel=v=>Math.round(255*Math.min(1,Math.max(0,v<=.0031308 ? 12.92*v : 1.055*v**(1/2.4)-.055)));
    return 'rgba('+[channel(4.076742*x-3.307712*y+.230970*z),channel(-1.268438*x+2.609757*y-.341319*z),channel(-.004196*x-.703419*y+1.707615*z),alpha]+')';
  }
   
  const boxes=new Set(), part=CSS.supports('width','1cqw'), told=new WeakSet();
  const size=!part && window.ResizeObserver && new ResizeObserver(list=>{
    for (const {target:el,contentRect:box} of list) { el.style.setProperty('--cqw',box.width/100+'px'); el.style.setProperty('--cqh',box.height/100+'px'); }
  });
  function measure() {
    for (const list of boxes) try { for (const el of document.querySelectorAll(list)) if (!told.has(el)) { told.add(el); size.observe(el); } } catch {}
  }
   
  const still={translate:'translate(0,0)',rotate:'rotate(0deg)',scale:'scale(1)',transform:'translate(0,0)'}, kinds=Object.keys(still);
  function turn(key,text) {
    const value=text.replace('!important','').trim(), axis=/^([xyz])\s+(.+)$/.exec(value);
    if (value==='none') return still[key];
    if (key==='transform') return value;
    if (axis) return `rotate${axis[1].toUpperCase()}(${axis[2]})`;
    let depth=0;
    return `${key}(${value.replace(/[()]|\s+/g,c=>c==='(' ? (depth++,c) : c===')' ? (depth--,c) : depth ? c : ',')})`;
  }
  const whole=own=>kinds.map(key=>own[key] || `var(--part-${key},${still[key]})`).join(' ');
  if (!move) for (const key of ['translate','rotate','scale']) if (!(key in document.documentElement.style)) Object.defineProperty(CSSStyleDeclaration.prototype,key,{configurable:true,
    get() { return this.getPropertyValue('--set-'+key); },
    set(value) {
      if (value) { this.setProperty('--set-'+key,value); this.setProperty('--part-'+key,turn(key,String(value))); }
      else { this.removeProperty('--set-'+key); this.removeProperty('--part-'+key); }
      const own={};
      for (const one of kinds) { const v=this.getPropertyValue('--part-'+one); if (v) own[one]=v; }
      if (Object.keys(own).length) this.setProperty('transform',whole(own)); else this.removeProperty('transform');
    }});
   
  function written() {
    for (const el of document.querySelectorAll('[style*="translate:"],[style*="rotate:"],[style*="scale:"]')) {
      for (const [,key,value] of [...el.getAttribute('style').matchAll(/(?:^|;)\s*(translate|rotate|scale):\s*([^;]+)/g)]) el.style[key]=value;
    }
  }
  function adapt(css) {
    if (!height) css=css.replace(/(\d)[sd]vh\b/g,'$1vh');
    if (!color) css=css.replace(/oklch\(([\d.]+)%\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+))?\)/g,rgb);
    if (!has) css=css.replace(/:has\(((?:[^()]|\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\))*)\)/g,relation).replace(/:focus-visible/g,':focus');
    if (!move) css=css.replace(/([^{};]*)\{([^{}]+)\}/g,(block,head,body)=>{
      const step=/^\s*(from|to|[\d.]+%)/.test(head), moves=/(?:^|;)\s*(translate|rotate|scale):/.test(body);
      if (!moves && (step || !/(?:^|;)\s*transform:/.test(body))) return block;
      const own={}, end=/!important/.test(body) ? '!important' : '';
      const rest=body.replace(/(^|;)\s*(translate|rotate|scale|transform):\s*([^;]+)/g,(_,separator,key,value)=>{ own[key]=turn(key,value); return separator; });
      if (!moves && own.transform===still.transform) return block;
      const parts=!step ? Object.entries(own).map(([key,value])=>`--part-${key}:${value+end};`).join('') : '';
      return `${head}{${rest};${parts}transform:${whole(own)+end}}`;
    });
    if (!young && window.older) css=older.style(css)+older.rowStyle;
    if (size) css=css.replace(/([^{};]+)\{([^{}]*\bcontainer(?:-type)?:[^{}]*)\}/g,(block,head)=>{
      if (!/^\s*@/.test(head)) boxes.add(head.trim());
      return block;
    }).replace(/(\d*\.?\d+)cq([wih])\b/g,(_,n,way)=>`calc(${n} * var(--cq${way==='h' ? 'h,1vh' : 'w,1vw'}))`);
    return css;
  }
   
  function choices(text) {
    const out=['']; let depth=0;
    for (const c of text) {
      if (c==='(') depth++;
      else if (c===')') depth--;
      if (c===',' && !depth) out.push('');
      else out[out.length-1]+=c;
    }
    return out;
  }
   
  const back={
    ' ':node=>{ const all=[]; for (let up=node.parentElement;up;up=up.parentElement) all.push(up); return all; },
    '>':node=>node.parentElement ? [node.parentElement] : [],
    '+':node=>node.previousElementSibling ? [node.previousElementSibling] : [],
    '~':node=>{ const all=[]; for (let one=node.previousElementSibling;one;one=one.previousElementSibling) all.push(one); return all; }
  };
  function holders(rule) {
    const steps=[]; let way=' ';
    for (const part of rule.match(/[>+~]|(?:\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\)|\[[^\]]*\]|[^\s>+~([])+/g) || []) {
      if (back[part]) way=part;
      else { steps.push([way,part]); way=' '; }
    }
    let found=new Set(document.querySelectorAll(steps[steps.length-1][1]));
    for (let i=steps.length-1;i>=0;i--) {
      const before=new Set();
      for (const node of found) for (const other of back[steps[i][0]](node)) if (!i || other.matches(steps[i-1][1])) before.add(other);
      found=before;
    }
    return found;
  }
  function update() {
    const begun=performance.now();
    pending=false;
    if (!young && window.older) { older.marks(); older.written(); }
    if (!move) written();
    for (const [selector,mark] of checks) {
      const hits=new Set();
      for (const part of choices(selector)) {
         
        try { for (const node of holders(part.trim())) hits.add(node); } catch {}
      }
      for (const node of document.querySelectorAll('['+mark+']')) if (!hits.has(node)) node.removeAttribute(mark);
      for (const node of hits) if (node && !node.hasAttribute(mark)) node.setAttribute(mark,'');
    }
    if (!young && window.older && older.layout() && ready) {
      const now=performance.now();
      tries=tries.filter(t=>now-t<4000);
      if (tries.length<4) { tries.push(now); again(); }
    }
    if (size) measure();
    cost=performance.now()-begun;
  }
   
   
  function again() {
    const kept=['innerWidth','innerHeight'].map(k=>[k,Object.getOwnPropertyDescriptor(window,k),window[k]]);
    for (const [k,own,now] of kept) if (own?.configurable) Object.defineProperty(window,k,{value:now-1,configurable:true,writable:true});
    window.older?.clear();
    dispatchEvent(new Event('resize'));
    setTimeout(()=>{
      window.older?.clear();
      for (const [k,own] of kept) if (own?.configurable) Object.defineProperty(window,k,own);
      dispatchEvent(new Event('resize'));
    },350);
  }
   
  const alone=[...move ? [] : kinds.map(key=>'--part-'+key),...young ? [] : ['--old-shape','--old-row','--old-column','--old-down','--old-across','--old-start']];
  if (alone.length) {
    const base=document.createElement('style');
    base.textContent='*,::before,::after{'+alone.map(name=>name+':initial').join(';')+'}';
    document.head.prepend(base);
  }
   
  let pending=false, cost=0, tries=[], ready=false;
  function refresh() {
    if (pending) return;
    pending=true;
    if (cost>8) setTimeout(()=>requestAnimationFrame(update),Math.min(400,3*cost)); else requestAnimationFrame(update);
  }
  async function load(link) {
    const response=await fetch(link.href,{cache:'force-cache'});
    if (!response.ok) return;
    const sheet=document.createElement('style');
    sheet.textContent=adapt(await response.text());
    link.after(sheet);
    if (sheet.sheet) link.disabled=true;
  }
  Promise.allSettled([...document.querySelectorAll('link[rel=stylesheet]')].filter(link=>new URL(link.href).origin===location.origin).map(load)).then(()=>{
    if (!checks.size && young && move) return;
    update();
    ready=true;
    requestAnimationFrame(again);
    new MutationObserver(refresh).observe(document.body,{subtree:true,childList:true,attributeFilter:['class','hidden','disabled','open','checked']});
    addEventListener('change',refresh,true);
    if (!young) addEventListener('resize',refresh);
  });
})();
