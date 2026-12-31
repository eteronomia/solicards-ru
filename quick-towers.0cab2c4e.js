 
const Quick = (() => {
  const $ = id => document.getElementById(id);
  const {game,t} = JSON.parse($('cfg').textContent);
  const lang = document.documentElement.lang;
  const formats = [];
  function number(n,digits=0) {
    formats[digits] || (formats[digits] = new Intl.NumberFormat(lang,{minimumFractionDigits:digits,maximumFractionDigits:digits,useGrouping:false}));
    return formats[digits].format(n);
  }
  const say = (key,n) => t[key].replace(/\{(n|name)\}/,()=>n);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const sound = $('q-sound'), soundKey = 'solicards-quick-sound';
  function load(k) { try { return Soli.store.getItem(k); } catch { return null; } }
  function keep(k,v) { try { Soli.store.setItem(k,v); } catch {} }
  Soli.store.register?.(soundKey,v=>v===0 || v===1);
  let audio, enabled = load(soundKey)==='1';
  sound.setAttribute('aria-pressed',enabled);
  function unlock() {
    if (!enabled) return;
    try {
      audio || (audio = new AudioContext());
      if (audio.state==='suspended') audio.resume().catch(()=>{});
    } catch {}
  }
  function ring(bell=false,wood=false) {
    if (!enabled || !audio) return;
    const at = audio.currentTime;
    for (const pitch of bell ? [870,1743,2240] : wood ? [326,786,1592] : [460]) {
      const o=audio.createOscillator(), gain=audio.createGain(), end=at+(bell ? .58 : .04);
      o.frequency.value=pitch;
      if (wood) o.frequency.exponentialRampToValueAtTime(pitch*.72,end);
      gain.gain.setValueAtTime(.055,at);
      gain.gain.exponentialRampToValueAtTime(.0001,end);
      o.connect(gain).connect(audio.destination);
      o.start(at);
      o.stop(end);
    }
  }
  sound.onclick = () => {
    enabled=!enabled;
    sound.setAttribute('aria-pressed',enabled);
    keep(soundKey,enabled?'1':'0');
    unlock();
    ring();
  };
  function played(passive) {
    unlock();
    Soli.played(passive);
  }
  function records(mode,format,score,higher=false,day=new Date().toDateString()) {
    const key='solicards-quick-'+game+'-'+mode;
    const daily=mode.startsWith?.('daily'), fair=n=>Number.isFinite(n) && (n>=0 || game==='mole');
    Soli.store.register?.(key,v=>v && typeof v.day==='string' && fair(v.best) && Array.isArray(v.last) && v.last.length<6 && v.last.every(fair));
    const kept=JSON.parse(load(key));
    let row=daily && kept?.day!==day ? null : kept;  
    if (score!==undefined) {
      const best = row?.day===day ? (higher ? Math.max : Math.min)(row.best,score) : score;
      row={day,best,last:[score,...(row?.last||[]).slice(0,4)]};
      if (!daily || !(Date.parse(kept?.day)>Date.parse(day))) keep(key,JSON.stringify(row));
    }
    const log=$('q-records');
    log.hidden=!row;
    log.replaceChildren();
    if (!row) return;
     
    const previous=score===undefined ? row.last : row.last.slice(1);
    for (const [label,value] of [[t.best,row.day===day && format(row.best)],[t.last,previous.map(v=>format(v)).join(' · ')]]) {
      if (!value) continue;
      const item=document.createElement('span'), b=document.createElement('b');
      b.textContent=value;
      item.append(label+' ',b);
      log.append(item);
    }
  }
  function report(message='',done=false) {
    $('q-report').hidden=!message;
    $('q-report').textContent=message;
    $('q-retry').hidden=!done;
  }
  function restart(fn) { $('q-retry').onclick=fn; }
   
  function stamp(e) {
    const ts=e.timeStamp;
    return ts>1e12 ? ts-performance.timeOrigin : ts;
  }
  function press(el,fn,keyboard=fn) {
    el.addEventListener('pointerdown',e=>{
      if (e.button!==0) return;
      e.preventDefault();
      if (document.activeElement!==el) el.focus({preventScroll:true});
      fn(stamp(e),e);
    });
    el.oncontextmenu=e=>e.preventDefault();
     
    el.onkeydown=e=>{
      if (e.key!==' ' && e.key!=='Enter') return;
      e.preventDefault();
      if (!e.repeat) keyboard(stamp(e),e);
    };
    el.onclick=e=>{ if (!e.detail && !e.pointerType) fn(stamp(e),e); };
  }
  function keys(fn) {
    addEventListener('keydown',e=>{
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.isComposing ||
          document.querySelector('dialog[open]') || e.target.closest('input,textarea,select,a,button:not(.q-pad),summary')) return;
      if ([' ','Enter','ArrowLeft','ArrowRight'].includes(e.key)) {
        e.preventDefault();
        if (!e.repeat) fn(stamp(e),e.key);
      }
    });
  }
  return {$,t,number,say,motion,played,ring,records,report,restart,stamp,press,keys,stamp};
})();
 
const TowerPuzzle = (() => {
  const list = (n,fn) => Array.from({length:n},(_,i)=>fn(i));
  const heights = n => list(n,i=>i+1);
  const line = (n,k) => list(n,j=>k<n ? k*n+j : j*n+k-n);
  const view = (n,e) => {
    const cells=line(n,e>>1);
    return e%2 ? cells.reverse() : cells;
  };

  function sight(row) {
    let high=0, unknown=false;
    const visible=[], hidden=[];
    for (const h of row) {
      if (!h) unknown=true;
      else if (h<=high) hidden.push([h,high]);
      else {
        if (!unknown) visible.push(h);
        high=h;
      }
    }
    return {visible,hidden};
  }

  const count = row => sight(row).visible.length;
  const edges = (n,grid) => list(4*n,e=>count(view(n,e).map(i=>grid[i])));
  const matches = (row,a,b) => (!a || count(row)===a) && (!b || count([...row].reverse())===b);

  const cache=[];
  function orders(n) {
    function permute(rest) {
      return rest.length ? rest.flatMap(h=>permute(rest.filter(v=>v!==h)).map(tail=>[h,...tail])) : [[]];
    }
    return cache[n] || (cache[n] = permute(heights(n)));
  }
  function candidates({n,clues},grid,k,side) {
    const cells=line(n,k);
    return orders(n).filter(row=>cells.every((i,j)=>!grid[i] || grid[i]===row[j]) &&
      matches(row,side===1 ? 0 : clues[2*k],side===0 ? 0 : clues[2*k+1]));
  }

   
   
  function solutions({n,clues,given}) {
    const rows=list(n,r=>orders(n).filter(row=>row.every((v,c)=>!given[r*n+c] || given[r*n+c]===v)
      && matches(row,clues[2*r],clues[2*r+1])));
    const prefixes=list(n,c=>{
      const a=clues[2*(n+c)], b=clues[2*(n+c)+1];
      const keys=new Set();
      for (const col of orders(n)) {
        if (!matches(col,a,b)) continue;
        let key=0;
        for (const h of col) keys.add(key=key*10+h);
      }
      return keys;
    });
    const columns=Array(n).fill(0);
    let found=0;
    function search(r) {
      if (r===n) {
        found++;
        return;
      }
      for (const row of rows[r]) {
        if (row.some((v,c)=>!prefixes[c].has(columns[c]*10+v))) continue;
        row.forEach((v,c)=>columns[c]=columns[c]*10+v);
        search(r+1);
        row.forEach((_,c)=>columns[c]=Math.floor(columns[c]/10));
        if (found===2) return;
      }
    }
    search(0);
    return found;
  }

   
   
  function prove(p,grid=p.given) {
    const {n,clues}=p, cells=list(2*n,k=>line(n,k));
    const pool=cells.map((_,k)=>candidates(p,grid,k));
    const result=grid.slice(), steps=[], cuts=[];
    while (true) {
      if (pool.some(rows=>!rows.length)) return null;
      if (!result.includes(0)) return {result,steps,cuts};
      const allowed=pool.map(rows=>list(n,j=>heights(n).filter(v=>rows.some(row=>row[j]===v))));
      const forced=[];
      result.forEach((v,i)=>{
        if (v) return;
        const r=Math.floor(i/n), c=i%n, a=allowed[r][c], b=allowed[n+c][r];
        const both=a.filter(h=>b.includes(h));
        if (both.length!==1) return;
        const k=b.length<a.length || (a.length===b.length && !clues[2*r] && !clues[2*r+1]) ? n+c : r;
        const near=clues[2*k], far=clues[2*k+1];
        const edge=2*k+Number(!near || far===n || (far===1 && i===cells[k][n-1]));
        forced.push({i,h:both[0],edge,row:a,column:b,depth:cuts.length});
      });
      if (forced.length) {
         
        const weight=s=>clues[s.edge]===1 && view(n,s.edge)[0]===s.i ? 0 :
          clues[s.edge]===n ? 1 : Math.min(s.row.length,s.column.length)===1 ? 2 : 3;
        forced.sort((a,b)=>weight(a)-weight(b));
        for (const step of forced) {
          steps.push(step);
          result[step.i]=step.h;
        }
        cells.forEach((ids,k)=>{
          pool[k]=pool[k].filter(row=>ids.every((i,j)=>!result[i] || result[i]===row[j]));
        });
        continue;
      }
      const removed=[];
      cells.forEach((ids,k)=>{
        pool[k]=pool[k].filter(row=>{
          const j=row.findIndex((v,j)=>!allowed[k<n ? n+j : j][k%n].includes(v));
          if (j<0) return true;
          removed.push({k,row,i:ids[j]});
          return false;
        });
      });
      if (!removed.length) return null;
      cuts.push(removed);
    }
  }

  function puzzle(n,day,round=0) {
    let seed=0;
    for (const ch of [day,n,round].join('/')) seed=(Math.imul(31,seed)+ch.charCodeAt(0))>>>0;
    function pick(size) {
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      return Math.floor(size*seed/4294967296);
    }
    function shuffle(values) {
      const copy=values.slice();
      for (let i=copy.length-1;i>0;i--) {
        const j=pick(i+1);
        [copy[i],copy[j]]=[copy[j],copy[i]];
      }
      return copy;
    }
     
     
    const first=1+((day+round)%n+n)%n;
    for (let trial=0;trial<64;trial++) {
      if (trial===32) seed=0;
      const square=[];
      for (let r=0;r<n;r++) {
        const choices=orders(n).filter(row=>(r || row[0]===first) &&
          row.every((v,c)=>square.every(prev=>prev[c]!==v)));
        square.push(choices[pick(choices.length)]);
      }
      const result=square.flat(), clues=edges(n,result), given=result.map(()=>0);
      if (n===3 && !clues.includes(n)) continue;
      if (n===5) {
        const i=pick(n*n);
        given[i]=result[i];
      }
      const p={n,clues,given};
      if (!prove(p)) continue;
      const priority=h=>n===3 ? Number(h!==2) : Number(h!==n && h!==1);
      const order=shuffle(clues.map((_,i)=>i)).sort((a,b)=>priority(clues[a])-priority(clues[b]));
      for (const e of order) {
        const old=clues[e];
        if (n===3 && old!==2 && clues.filter(h=>h===old).length===1) continue;
        clues[e]=0;
        const path=prove(p);
        if (!path || (n===4 && path.cuts.length) || solutions(p)!==1) clues[e]=old;
      }
      const proof=prove(p);
      if (n===3 && clues.includes(2)) continue;
      if (n===4 && (proof.cuts.length || !proof.steps.some(s=>s.row.length>1 && s.column.length>1))) continue;
      if (n===5 && !proof.cuts.length) continue;
      return {...p,proof};
    }
    throw new Error("No deduction path");
  }
  return {heights,line,view,sight,edges,matches,candidates,prove,solutions,puzzle};
})();

if (typeof Quick!=='undefined') (() => {
  const {$,t}=Quick;
  const {puzzle,heights,line,view,sight,candidates,prove}=TowerPuzzle;
  const root=$('q-towers'), grid=$('tower-grid'), keys=$('tower-keys'), info=$('tower-info');
  const dialog=$('tower-dialog'), level=$('q-level'), notes=$('tower-notes');
  const sides=t.towerSides.split(',');
  const side=e=>sides[(e<2*n ? 0 : 2)+e%2];
  const label=k=>(k<n ? t.towerRow : t.towerColumn)+' '+(k%n+1);
  const position=i=>label(Math.floor(i/n))+', '+label(n+i%n);
  const format=(str,values)=>str.replace(/%(\w+)/g,(_,key)=>values[key]);
  let n,board,values,marks,history,selected,edge,hint,pencil,done,round;
  let cells,buttons;
  const today=()=>{
    const now=new Date();
    return Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000;
  };

  function button(parent,action) {
    const el=document.createElement('button');
    el.onclick=action;
    parent.append(el);
    return el;
  }

  function start(next=0,replay=false) {
    n=Number(level.value);
    round=next;
    if (!replay) board=puzzle(n,today(),round);
    values=board.given.slice();
    marks=values.map(()=>0);
    Soli.round?.();
    history=[];
    selected=n===3 ? view(n,board.clues.indexOf(1))[0] : values.indexOf(0);
    edge=hint=null;
    pencil=false;
    root.style.setProperty('--n',n);
    grid.replaceChildren();
    cells=values.map((_,i)=>{
      const el=button(grid,()=>choose(i));
      el.style.gridArea=(2+Math.floor(i/n))+' / '+(2+i%n);
      return el;
    });
    buttons=board.clues.map((h,e)=>{
      const el=button(grid,()=>{
        hint=null;
        edge=edge===e ? null : e;
        draw();
      });
      const row=e<2*n, offset=2+((e>>1)%n), end=e%2 ? n+2 : 1;
      el.style.gridArea=row ? offset+' / '+end : end+' / '+offset;
      el.dataset.side=side(e);
      el.innerHTML=(h || '')+'<i></i>';
      el.setAttribute('aria-label',[t.towerLook,label(e>>1),side(e),h ? t.towerClue+' '+h : ''].join(' '));
      return el;
    });
    keys.replaceChildren();
    heights(n).forEach(h=>{
      const el=button(keys,()=>enter(h));
      el.textContent=h;
      el.setAttribute('aria-label',t.towerHeight+' '+h);
    });
    draw();
  }

   
  function elevation(row,from,clue) {
    const {visible,hidden}=sight(row);
    const blocks=row.map((h,j)=>{
      if (!h) return '<span class="gap">?</span>';
      const lit=visible.includes(h) && row.indexOf(h)===j;
      let end=j+1;
      if (lit) while (row[end] && row[end]<h) end++;
      const kind=lit ? 'seen' : hidden.some(([v])=>v===h) ? 'behind' : '';
      return `<span class="${kind}" style="--h:${h};--reach:${end-j-1}">${h}</span>`;
    }).join('');
    const why=hidden.map(([b,a])=>format(t.towerHides,{a,b})).join(' ');
    const partial=clue===1 ? t.towerStart : clue===n ? t.towerRise : t.towerMore;
    const caption=row.includes(0) ? partial : new Set(row).size<n ? t.towerRepeat :
      format(t.towerVisible,{count:visible.length,side:from})+' '+why;
    return `<div class="tower-view" aria-label="${format(t.towerAlong,{side:from})}">
      <i aria-hidden="true">→</i>${blocks}</div><div>${caption}</div>`;
  }

  function draw() {
    const bad=new Set(), lit=new Set(), guide=new Set();
    const focus=hint ? hint.step.edge : edge;
    if (hint) {
      const {i}=hint.step;
      for (const k of [Math.floor(i/n),n+i%n]) {
        for (const j of line(n,k)) guide.add(j);
      }
    } else if (edge!==null) {
      const ids=view(n,edge), row=ids.map(i=>values[i]);
      const {visible}=sight(row);
      ids.forEach((i,j)=>{
        if (row[j] && visible.includes(row[j]) && row.indexOf(row[j])===j) lit.add(i);
      });
    }
    if (hint) values.forEach((v,i)=>{ if (v!==hint.clean[i]) bad.add(i); });
    let conflict=false;
    for (let k=0;k<2*n;k++) {
      const ids=line(n,k), row=ids.map(i=>values[i]);
      const repeats=ids.filter(i=>values[i] && row.indexOf(values[i])!==row.lastIndexOf(values[i]));
      repeats.forEach(i=>bad.add(i));
      const full=!row.includes(0);
      for (const e of [2*k,2*k+1]) {
        const h=board.clues[e], el=buttons[e];
        const mismatch=h && !candidates(board,values,k,e%2).length;
        if (mismatch) conflict=true;
        const state=mismatch ? 'wrong' : h && full && !repeats.length ? 'match' : '';
        const marked=hint && h && (k===Math.floor(selected/n) || k===n+selected%n);
        el.className='tower-edge '+state+(marked || e===focus ? ' looking' : '');
        el.setAttribute('aria-pressed',edge===e);
      }
    }
    done=!values.includes(0) && !bad.size && !conflict;
    if (done) Soli.told?.(true);
    cells.forEach((el,i)=>{
      const h=values[i], fixed=board.given[i];
      const list=heights(n).filter(v=>marks[i] & (1<<v));
      el.className='tower-cell'+(fixed?' given':'')+(bad.has(i)?' wrong':'')+
        (lit.has(i)?' seen':'')+(guide.has(i)?' guide':'')+
        (i===selected && edge===null && !done ? ' chosen' : '');
      el.textContent=h || '';
      if (list.length) el.innerHTML='<small>'+list.join(' ')+'</small>';
      const text=h ? t.towerHeight+' '+h : list.length ? t.towerNotes+' '+list.join(', ') : t.towerBlank;
      el.setAttribute('aria-label',position(i)+', '+text+(fixed?', '+t.towerFixed:''));
      el.setAttribute('aria-pressed',i===selected && edge===null && !done);
      el.tabIndex=i===selected ? 0 : -1;
    });
    $('q-undo').disabled=!history.length;
    $('q-show').disabled=done;
    root.classList.toggle('viewing',edge!==null);
    $('tower-input').hidden=done || edge!==null;
    $('tower-finish').hidden=!done;
    $('tower-why').hidden=!hint;
    $('tower-rule').textContent=done || edge!==null ? '' : format(t.towerRule,{n});
    notes.setAttribute('aria-pressed',pencil);
    $('tower-erase').disabled=!!board.given[selected] || !(values[selected] || marks[selected]);
    [...keys.children].forEach((el,j)=>{
      const out=hint && hint.step.h!==j+1;
      el.className=out ? 'out' : hint ? 'fits' : '';
      el.disabled=!!board.given[selected] || (pencil && !!values[selected]);
      el.setAttribute('aria-pressed',pencil ? !!(marks[selected] & (1<<(j+1))) : values[selected]===j+1);
      el.setAttribute('aria-label',t.towerHeight+' '+(j+1)+(out?', '+t.towerOut:''));
    });
    info.replaceChildren();
    if (edge!==null) info.innerHTML=elevation(view(n,edge).map(i=>values[i]),side(edge),board.clues[edge]);
    else if (!hint) {
      if (bad.size) info.textContent=t.towerConflict;
      else if (conflict) info.textContent=t.towerWrong;
      else info.textContent=t.towerTap;
    }
  }

  function choose(i) {
    selected=i;
    hint=edge=null;
    draw();
  }

  function enter(h) {
    const i=selected;
    if (done || board.given[i] || (h && pencil && values[i])) return;
    const value=pencil ? 0 : h, mark=pencil && h ? marks[i]^(1<<h) : 0;
    if (values[i]===value && marks[i]===mark) return;
    Soli.moved?.();
    history.push({i,value:values[i],mark:marks[i]});
    values[i]=value;
    marks[i]=mark;
    hint=edge=null;
    draw();
  }

  function showHint() {
    const clean=values.slice();
    let proof=prove(board,clean);
    if (!proof) {
       
      for (const {i,h} of board.proof.steps) if (clean[i]!==h) clean[i]=0;
      proof=prove(board,clean);
    }
    const step=proof.steps[0];
    hint={step,clean,cuts:proof.cuts.slice(0,step.depth)};
    selected=step.i;
    edge=null;
    pencil=false;
    draw();
  }

   
  function explain() {
    const {step,clean,cuts}=hint, {i,h,edge:e}=step;
    const r=Math.floor(i/n), c=n+i%n, clue=board.clues[e];
    const reason=$('tower-reason');
    const add=(parent,tag,text)=>{
      const node=document.createElement(tag);
      node.textContent=text;
      parent.append(node);
      return node;
    };
    reason.replaceChildren();
    if (values.some((v,j)=>v!==clean[j])) add(reason,'p',t.towerCheck);
    if (clue===n || (clue===1 && view(n,e)[0]===i)) {
      add(reason,'p',format(t.towerAlong,{side:side(e)})+' '+format(clue===1?t.towerOne:t.towerAll,{n}));
    }
    add(reason,'strong',t.towerLeft);
    for (const [k,allowed] of [[r,step.row],[c,step.column]]) {
      const section=add(reason,'details','');
      add(section,'summary',label(k)+' · '+allowed.join(', '));
      const retained=candidates(board,clean,k).filter(row=>
        !cuts.some(pass=>pass.some(cut=>cut.k===k && cut.row===row)));
      add(section,'p',t.towerOrder);
      for (const row of retained) add(section,'div',row.join(' '));
    }
    add(reason,'p',format(t.towerOnly,{h}));
    cuts.forEach((pass,j)=>{
      const section=add(reason,'details','');
      add(section,'summary',t.towerRound+' '+(j+1));
      for (const cut of pass) {
        const cross=cut.k<n ? n+cut.i%n : Math.floor(cut.i/n);
        const v=cut.row[line(n,cut.k).indexOf(cut.i)];
        add(section,'p',label(cut.k)+'. '+format(t.towerCut,{order:cut.row.join(' '),line:label(cross),h:v}));
      }
    });
    openDialog(position(i),false);
  }

  function openDialog(heading,options) {
    $('tower-heading').textContent=heading;
    $('tower-options').hidden=!options;
    $('tower-reason').hidden=options;
    dialog.showModal();
  }
  $('style').onclick=()=>openDialog(t.towerOptions,true);
  $('tower-today').onclick=()=>{ dialog.close(); start(); };
  $('tower-restart').onclick=()=>{ dialog.close(); start(round,true); };
  $('tower-why').onclick=explain;
  $('q-show').onclick=showHint;
  $('q-reset').onclick=()=>start(round+1);
  level.onchange=()=>start();
  $('tower-erase').onclick=()=>enter(0);
  notes.onclick=()=>{ pencil=!pencil; hint=null; draw(); };
  $('q-undo').onclick=()=>{
    const {i,value,mark}=history.pop();
    values[i]=value;
    marks[i]=mark;
    choose(i);
  };
  document.addEventListener('keydown',ev=>{
    if (ev.altKey || ev.metaKey || ev.ctrlKey || ev.target.closest('select, input, textarea, dialog, [contenteditable]') ||
        document.querySelector('dialog[open]')) return;
    if (!root.contains(ev.target) && ev.target!==document.body && !ev.target.closest('.q-bar')) return;
    const dx={ArrowRight:1,ArrowLeft:-1,ArrowUp:-n,ArrowDown:n}[ev.key];
    if (dx) {
      const i=selected+dx;
      if (cells[i] && (Math.abs(dx)===n || Math.floor(selected/n)===Math.floor(i/n))) {
        choose(i);
        cells[i].focus({preventScroll:true});
      }
    } else if (/^[1-5]$/.test(ev.key) && +ev.key<=n) enter(+ev.key);
    else if (['Backspace','Delete','0'].includes(ev.key)) enter(0);
    else return;
    if (!dx && !pencil) cells[selected].focus({preventScroll:true});
    ev.preventDefault();
  });
  start();
})();
