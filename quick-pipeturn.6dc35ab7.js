 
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
 
const PipeTurn = (() => {
  const turn = (p, step=1) => step===1 ? (p<<1 & 15) | (p>>3) : (p>>1) | (p<<3 & 15);
  const ports = [1,2,4,8];
  const degree = Array.from({length:16},(_,p)=>ports.filter(b=>p&b).length);
  const rotations = degree.map((_,p)=>{
    const row=[p];
    for (let q=turn(p);q!==p;q=turn(q)) row.push(q);
    return row;
  });
  function neighbors(n, wrap) {
    return Array.from({length:n*n},(_,i)=>{
      const x=i%n, y=Math.floor(i/n);
      return [y ? i-n : wrap ? i+n*(n-1) : -1,
        x<n-1 ? i+1 : wrap ? i-n+1 : -1,
        y<n-1 ? i+n : wrap ? x : -1,
        x ? i-1 : wrap ? i+n-1 : -1];
    });
  }

  function trace(board, near, source) {
    const open=board.slice(), seen=new Set([source]);
    let joins=0;
    for (let i=0;i<board.length;i++) {
      for (let d=0;d<4;d++) {
        const j=near[i][d];
        if ((board[i] & 1<<d) && j>=0 && (board[j] & 1<<(d^2))) {
          open[i] ^= 1<<d;
          if (i<j) joins++;
        }
      }
    }
    for (const i of seen) {
      for (let d=0;d<4;d++) if ((board[i]^open[i]) & 1<<d) seen.add(near[i][d]);
    }
    const solved=seen.size===board.length && joins===board.length-1 && !open.some(Boolean);
    return {seen,open,joins,solved};
  }

   
  function forest(board) {
    const root=board.map((_,i)=>i), remaining=board.map(p=>degree[p]);
    function find(i) {
      while (i!==root[i]) i=root[i];
      return i;
    }
    function join(i,j) {
      const a=find(i), b=find(j);
      if (a===b) return false;
      root[b]=a;
      remaining[a]+=remaining[b]-2;
      return true;
    }
    return {find,join,remaining};
  }
  function tree(near, random) {
    const board=near.map(()=>0), groups=forest(board), edges=[];
    near.forEach((row,i)=>{
      for (const d of [1,2]) if (row[d]>=0) edges.push([i,d]);
    });
    while (edges.length) {
      const k=Math.floor(random()*edges.length), [i,d]=edges[k], j=near[i][d];
      edges[k]=edges.at(-1);
      edges.pop();
      if (groups.join(i,j)) {
        board[i]|=1<<d;
        board[j]|=1<<(d^2);
      }
    }
    return board;
  }

   
   
  function edges(domains,near,steps) {
    let depth=0;
    while (true) {
      let changed=false;
      const next=domains.slice();
      for (let i=0;i<near.length;i++) {
        let options=domains[i];
        for (let d=0;d<4;d++) {
          const j=near[i][d], other=j<0 ? [0] : domains[j];
          const can=other.some(q=>q & 1<<(d^2)), must=other.every(q=>q & 1<<(d^2));
          if (can!==must) continue;
          const keep=options.filter(p=>!!(p & 1<<d)===must);
          if (!keep.length) return null;
          if (keep.length<options.length) {
            changed=true;
            if (keep.length===1) steps.push({i,d,goal:keep[0],rule:'edge'});
            options=keep;
          }
        }
        next[i]=options;
      }
      if (!changed) return {domains,depth};
      domains=next;
      depth++;
    }
  }

   
   
  function prune(board,near,domains,steps) {
    const fixed=domains.map(row=>row.reduce((p,q)=>p&q));
    const {find,join,remaining}=forest(board);
    let count=board.length;
    for (let i=0;i<near.length;i++) {
      for (const d of [1,2]) if (fixed[i] & 1<<d) {
        if (!join(i,near[i][d])) return false;
        count--;
      }
    }
    for (let i=0;i<near.length;i++) {
      if (domains[i].length===1) continue;
      let d,rule;
      const keep=domains[i].filter(p=>{
        const parts=[find(i)];
        let loose=remaining[parts[0]], last;
        for (let k=0;k<4;k++) if ((p^fixed[i]) & 1<<k) {
          const r=find(near[i][k]);
          last=k;
          if (parts.includes(r)) { d=k; rule='cycle'; return false; }
          parts.push(r);
          loose+=remaining[r]-2;
        }
        if (!loose && parts.length<count) { d=last; rule='island'; return false; }
        return true;
      });
      if (!keep.length) return false;
      if (keep.length===domains[i].length) continue;
      if (keep.length===1) steps.push({i,d,goal:keep[0],rule});
      domains[i]=keep;
      return true;
    }
    return false;
  }

  function prove(board,near) {
    const steps=[];
    let domains=board.map(p=>rotations[p]), advanced=0;
    while (true) {
      const pass=edges(domains,near,steps);
      if (!pass) return null;
      domains=pass.domains;
      if (domains.every(row=>row.length===1)) {
        const solution=domains.map(row=>row[0]);
        return trace(solution,near,0).solved ? {solution,steps,advanced,depth:pass.depth} : null;
      }
      if (!prune(board,near,domains,steps)) return null;
      advanced++;
    }
  }

  function scramble(solution,near,n,random) {
     
    const options=[];
    solution.forEach((p,i)=>{
      if (![3,6,9,12].includes(p)) return;
      const ends=near[i].filter((_,d)=>p & 1<<d);
      for (const source of ends) {
        if (source%n && source%n<n-1 && source>=n && source<n*(n-1) && degree[solution[source]]>1)
          options.push({source,i,far:ends.find(j=>j!==source)});
      }
    });
    while (options.length) {
      const [{source,i,far}]=options.splice(Math.floor(random()*options.length),1);
      const board=solution.map(p=>{
        const row=rotations[p];
        return row[Math.floor(random()*row.length)];
      });
      board[source]=solution[source];
      board[far]=solution[far];
      board[i]=turn(solution[i],-1);
      const before=trace(board,near,source);
      if (before.seen.has(i) || before.seen.has(far) || before.seen.size>n) continue;
      const after=board.slice();
      after[i]=solution[i];
      if (!trace(after,near,source).solved && board.filter((p,k)=>p!==solution[k]).length>=n*n/2)
        return {source,board};
    }
  }

  function daily(day,n,wrap) {
    let seed=0;
    for (const ch of day+'-'+n+'-'+wrap) seed=(Math.imul(seed,31)+ch.charCodeAt(0))>>>0;
    const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    const near=neighbors(n,wrap);
     
     
    for (let attempt=0;attempt<544;attempt++) {
      if (attempt===512) seed=0;
      const solution=tree(near,random);
      if (wrap && !solution.some((p,i)=> (i<n && (p&1)) || (i%n===0 && (p&8)))) continue;
       
       
      const proof=prove(solution,near);
      if (!proof || proof.solution.some((p,i)=>p!==solution[i])) continue;
      if (n===8 ? !proof.advanced : proof.advanced || (n===4 ? proof.depth>5 : proof.depth<6)) continue;
      const opening=scramble(solution,near,n,random);
      if (opening) return {...opening,...proof,near};
    }
    throw Error('No forced pipe puzzle');
  }
  return {turn,rotations,neighbors,trace,prove,daily};
})();

if (typeof document!=='undefined') {
  const {$,t,played,ring,restart,press}=Quick;
  const grid=$('pipe-board'), level=$('q-level'), wrap=$('pipe-wrap');
  const tools=$('pipe-actions'), undo=$('q-undo'), hint=$('q-show');
  const sides=t.pipeSides.split(',');
  let day,n,puzzle,board,locks,history,cells,tool,done,focus,clue;

  const arms=['M50 50V0','M50 50H100','M50 50V100','M50 50H0'];
  const bends={
    3:'M50 0V15Q50 50 85 50H100', 6:'M100 50H85Q50 50 50 85V100',
    12:'M50 100V85Q50 50 15 50H0', 9:'M0 50H15Q50 50 50 15V0'
  };
  function path(p) {
    return bends[p] || arms.filter((_,d)=>p & 1<<d).join('');
  }
  function pipe(p,connected,source) {
    const d=path(p);
    let art='<path class="pipe-line" d="'+d+'"/>';
    if (connected) art+='<path class="pipe-dash" d="'+d+'"/>';
    if (source || !(p & (p-1))) {
      art+='<circle class="pipe-end" cx="50" cy="50" r="'+(source?24:16)+'"/>';
      if (source) art+='<circle class="pipe-dot" cx="50" cy="50" r="13"/>';
    }
    return art;
  }
  const lock='<path class="pipe-lock" d="M75 15V12a7 7 0 0 1 14 0v3h4v17H71V15Zm5 0h4v-3a2 2 0 0 0-4 0Z" fill-rule="evenodd"/>';
  function drawCell(i,state) {
    const cell=cells[i], p=board[i], source=i===puzzle.source, linked=state.seen.has(i);
    const goal=clue?.i===i, neighbor=clue && puzzle.near[clue.i][clue.d]===i;
    const label=[t.pipeRow+' '+(Math.floor(i/n)+1)+', '+t.pipeColumn+' '+(i%n+1)];
    const list=mask=>sides.filter((_,d)=>mask & 1<<d).join(', ');
    label.push(list(p));
    if (source) label.push(t.pipeSource);
    if (linked) label.push(t.pipeLinked);
    if (locks[i]) label.push(t.pipeLocked);
    if (state.open[i]) label.push(t.pipeOpen+' '+list(state.open[i]));
    let art=pipe(p,linked,source);
    for (let d=0;d<4;d++) if (state.open[i] & 1<<d)
      art+='<path class="pipe-tip" transform="rotate('+d*90+' 50 50)" d="M39 4H61"/>';
    if (goal) {
      label.push(t.pipeGoal+' '+list(clue.goal),t.pipeEdge+' '+sides[clue.d]);
      art='<g opacity=".18">'+art+'</g>'+pipe(clue.goal,false,source);
    }
    if (goal || neighbor) {
      const match=clue.goal & 1<<clue.d;
      const d=goal ? clue.d : clue.d^2;
      art+='<g class="pipe-mark" transform="rotate('+d*90+' 50 50)">'+
        (match ? '<circle cx="50" cy="7" r="7"/>' : '<path d="M43 5l14 14m0-14L43 19"/>')+'</g>';
    }
    if (locks[i]) art+=lock;
    cell.classList.toggle('linked',linked);
    cell.classList.toggle('fixed',locks[i]);
    cell.classList.toggle('goal',goal);
    cell.classList.toggle('neighbor',!!neighbor);
    cell.setAttribute('aria-label',label.join('. '));
    cell.setAttribute('aria-pressed',locks[i]);
    if (cell.dataset.pipe!==String(p)) cell.dataset.pipe=p;
    const svg='<svg aria-hidden="true" viewBox="0 0 100 100">'+art+'</svg>';
    if (cell.picture!==svg) {
      cell.innerHTML=svg;
      cell.picture=svg;
    }
  }

  function draw() {
    const state=PipeTurn.trace(board,puzzle.near,puzzle.source);
    done=state.solved;
    for (let i=0;i<board.length;i++) drawCell(i,state);
    $('pipe-count').textContent=done ? t.pipeDone : [state.seen.size,t.pipeOf,board.length,t.pipeCount].join(' ');
    undo.disabled=!history.length || done;
    hint.disabled=done;
    grid.inert=tools.hidden=done;
    $('q-retry').hidden=!done;
    if (done) {
      Soli.finish('pipeturn',day);
      Soli.hintFocus($('q-retry'));
    }
  }

  function choose(action) {
    tool=action;
    for (const button of tools.children) button.setAttribute('aria-pressed',button.dataset.tool===tool);
  }
  function select(i,move=false) {
    cells[focus].tabIndex=-1;
    focus=i;
    cells[i].tabIndex=0;
    if (move) cells[i].focus({preventScroll:true});
  }
  function act(i,action,reverse=false) {
    if (done) return;
    select(i);
    if (action!=='lock' && (locks[i] || board[i]===15)) return;
    if (!history.length) played();
    history.push({i,p:board[i],locked:locks[i]});
    if (action==='lock') locks[i]=!locks[i];
    else board[i]=PipeTurn.turn(board[i],(action==='right')!==reverse?1:-1);
    clue=null;
    draw();
    ring(done,true);
  }

  function begin(replay=false) {
    if (!replay) {
      day=Soli.dealDate();
      n=Number(level.value);
      puzzle=PipeTurn.daily(day,n,wrap.checked);
    }
    board=puzzle.board.slice();
    locks=board.map(()=>false);
    history=[];
    clue=null;
    choose('right');
    $('pipe-day').textContent=(!Soli.archive && day===Soli.dealDate()?t.pipeToday:day)+' · '+n+' × '+n;
    grid.style.setProperty('--n',n);
    grid.classList.toggle('wrap-edges',wrap.checked);
    grid.replaceChildren();
    focus=puzzle.source;
    cells=board.map((_,i)=>{
      const cell=document.createElement('button');
      cell.tabIndex=i===focus?0:-1;
      cell.onfocus=()=>select(i);
      cell.onclick=e=>act(i,tool,e.shiftKey);
      grid.append(cell);
      return cell;
    });
    if (wrap.checked) for (let i=0;i<n;i++) {
      for (let d=0;d<4;d++) {
        const mark=document.createElement('span');
        mark.setAttribute('aria-hidden','true');
        mark.textContent=d%2 ? i+1 : String.fromCharCode(65+i);
        const pos=(i+.5)*100/n+'%';
        mark.style.left=[pos,'100%',pos,'0'][d];
        mark.style.top=['0',pos,'100%',pos][d];
        grid.append(mark);
      }
    }
    draw();
  }

  addEventListener('keydown',e=>{
    if (done || e.altKey || e.ctrlKey || e.metaKey || !Soli.gameKey(e,grid)) return;
    const d=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(e.key);
    if (d>=0) {
      e.preventDefault();
      const j=puzzle.near[focus][d];
      select(j<0?focus:j,true);
    } else if (e.key.toLowerCase()==='l' && grid.contains(e.target)) {
      e.preventDefault();
      if (!e.repeat) act(focus,'lock');
    }
  });
  for (const button of tools.children) button.onclick=()=>choose(button.dataset.tool);
  press(undo,()=>{
    if (!history.length || done) return;
    const {i,p,locked}=history.pop();
    board[i]=p;
    locks[i]=locked;
    clue=null;
    draw();
    select(i);
    Soli.hintFocus(cells[i]);
  });
  press(hint,()=>{
    if (done) return;
    clue=puzzle.steps.find(step=>board[step.i]!==step.goal);
    draw();
    select(clue.i);
    Soli.hintFocus(cells[focus]);
  });
  $('q-reset').onclick=()=>begin();
  restart(()=>{ begin(true); Soli.hintFocus(cells[focus]); });
  level.onchange=wrap.onchange=()=>begin();
  begin();
}
