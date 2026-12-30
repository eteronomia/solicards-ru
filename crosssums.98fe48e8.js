 
var DistinctSums = (() => {
  const digits = mask => [1,2,3,4,5,6,7,8,9].filter(d => mask & (1<<d));
  const size = Array.from({length:1024}, (_,x) => digits(x).length);
  const groups = new Map();
  for (let x=2;x<1024;x+=2) {
    const key = size[x]*46 + digits(x).reduce((a,d) => a+d,0);
    if (!groups.has(key)) groups.set(key,[]);
    groups.get(key).push(x);
  }
  for (const list of groups.values()) list.sort((a,b) => digits(a).join('')<digits(b).join('') ? -1 : 1);
  const sets = (n,sum,used=0) => sum>0 && sum<=45 ?
    (groups.get(n*46+sum) || []).filter(x => !(x & used)) : [];
  return {digits,size,sets};
})();
if (typeof module!=='undefined') module.exports = DistinctSums;
 
var CrossSums = (({digits,sets,size}) => {
  function read(line) {
    const side=Math.sqrt(line.length), n=side+1;
    if (![6,9].includes(n) || /[^.1-9]/.test(line)) throw Error('Invalid grid');
    const answer=Array(n*n).fill(0), runs=[], at=answer.map(()=>[]), clues=answer.map(()=>({}));
    for (let j=0;j<line.length;j++) if (line[j]!=='.') answer[n+1+j+Math.floor(j/side)]=+line[j];
    const cells=answer.flatMap((v,i)=>v?[i]:[]);
    for (const step of [1,n]) for (const i of cells) {
      if (answer[i-step]) continue;
      const run={start:i-step,step,cells:[],sum:0};
      const used=new Set();
      for (let j=i;answer[j];j+=step) {
        if (used.has(answer[j])) throw Error('Duplicate digit');
        used.add(answer[j]);
        run.cells.push(j);
        run.sum+=answer[j];
        at[j].push(run);
      }
      if (used.size<2 || used.size>9) throw Error('Invalid length');
      clues[i-step][step===1?'across':'down']=run;
      runs.push(run);
    }
    if (!cells.length) throw Error('Empty grid');
    return {n,answer,cells,runs,at,clues};
  }

  function remaining(run,values) {
    let used=0, sum=run.sum, bad=false;
    const open=[];
    for (const i of run.cells) {
      const d=values[i];
      if (d===0) { open.push(i); continue; }
      if (!Number.isInteger(d) || d<1 || d>9 || used & (1<<d)) bad=true;
      sum-=d;
      used|=1<<d;
    }
    const ways=bad?[]:open.length?sets(open.length,sum,used):sum===0?[0]:[];
    return {sum,open,ways,mask:ways.reduce((a,b)=>a|b,0)};
  }

   
  function orders({open,ways},masks) {
    const support=open.map(()=>0), path=[];
    function place(k,left) {
      if (k===open.length) {
        path.forEach((v,j)=>support[j]|=v);
        return true;
      }
      let found=false;
      for (let m=masks[open[k]] & left;m;m&=m-1) {
        const bit=m & -m;
        path[k]=bit;
        if (place(k+1,left^bit)) found=true;
      }
      return found;
    }
    return {support,ways:ways.filter(x=>place(0,x))};
  }

   
  function step(p,values,allowOrders=true,preferred) {
    const left=new Map(p.runs.map(r=>[r,remaining(r,values)]));
    const masks=values.map((d,i)=>d || !p.at[i].length ? 0 :
      left.get(p.at[i][0]).mask & left.get(p.at[i][1]).mask);
    const cuts=[];
    const cells=preferred==null?p.cells:[preferred,...p.cells.filter(i=>i!==preferred)];
    for (;;) {
      const i=cells.find(j=>size[masks[j]]===1);
      if (i!==undefined) {
        const pair=p.at[i].map(r=>left.get(r));
        return {i,d:digits(masks[i])[0],pair,cuts};
      }
      if (!allowOrders) return null;
      const before=cuts.length;
      for (const [run,state] of left) {
        if (!state.open.length) continue;
        const {support}=orders(state,masks);
        const changes=[];
        state.open.forEach((j,k)=>{
          if (support[k]!==masks[j]) {
            changes.push({i:j,from:masks[j],to:support[k]});
            masks[j]=support[k];
          }
        });
        if (changes.length) cuts.push({run,changes});
      }
      if (cuts.length===before) return null;
    }
  }

  function solve(p) {
    const values=p.answer.map(()=>0), trace=[];
    for (let k=0;k<p.cells.length;k++) {
      const next=step(p,values);
      if (!next) return null;
      values[next.i]=next.d;
      trace.push(next);
    }
    const hard=trace.some(s=>s.cuts.length);
    return {hard,trace,values};
  }
  const solved=(p,v)=>p.cells.every(i=>v[i]>=1 && v[i]<=9) && p.runs.every(r=>remaining(r,v).ways.length);
  function hint(p,v,preferred) {
    if (p.cells.some(i=>v[i] && v[i]!==p.answer[i])) return null;
    const next=step(p,v,true,preferred);
    if (!next?.cuts.length) return next;
     
    for (const [direction,state] of next.pair.entries()) {
      if (state.ways.length<2) continue;
      const available=state.open.reduce((mask,i)=>mask | remaining(p.at[i][1-direction],v).mask,0);
      const rejected=state.ways.find(set=>set & ~available);
      if (rejected) {
        next.exclusion={direction,sum:state.sum,set:digits(rejected),absent:digits(rejected & ~available)[0]};
        break;
      }
    }
    return next;
  }
  return {digits,sets,read,remaining,orders,step,solve,solved,hint};
})(typeof require==='function'?require('./distinct-sums.js'):DistinctSums);
if (typeof module!=='undefined') module.exports=CrossSums;

const crossBanks=[["8965.3521....21.9875.79..","...7218.5169.93.598..68..","..92..975.17.1338.3925...","..92...839.2718315..93...","...93...61.145.9278.859..","..31..172512.3123...45...","..81...93..732179.6398...","..95..784961.1593...82...","..98...798.2315598..98...","..17...59721.839715..98..","..241.4123.731.29...18...","...79.1798135..328...89..","..289.2135.489.29...15...","86...97.79.9857.513...21.","..94..251684.28216...39..","..12...41338.691243..17..",".84...127317.5189.82...95",".13...791.34.2312.52...31","..127..5395241.84...91...","..21..938741.2997...85...","..37...18389.526879..39..",".21..132..95.19.1245..13.","...1338.291623..25...91..",".17...413.3521.12.59...23","..48..713295.97869...97..",".13..5216.93.95..984..251",".12..854..94.21.2543..13.","..84..895615.147982..79..","..71..597876.29897...89..","..26..215385.97731...12..","..79...95861.899826..21..","...3197.128394..17...68.."],["..839..613.492.937..31...",".61...321.31.4889.21...32","..521.7983.98..986..86...","..214.3162.43..924..31...","..213.1429.296.34...13...",".12..1362.35.89...18...34","..498.127398...835...21..",".86...912.75.8296.71...94","..87..214.17.5928.8749...",".26...89..9578.51.13...24","784..8957.95.42..215..13.",".23..5172.94.69...56...18","..34..213565.1881...93...",".36...524.7213.51.29...18","..59.4512.28.58.9876.31..","..978.835969.9797...86...","..21..9638.5142713..98...",".67...395.92.1689.49...28","..894.574226.61172...94..","..98..523141.94128..234..","...9742.5863.89.126..89..",".89..3271.89.71..452..23.","..39..217.83.5191.6267...","2531.5986....89.5123.12..","..98.9685.89.15.8479.79..","..17..128.95.9883.6752...","...28..679..3165123.13...",".78..1623.59.71...94...82",".95..957..38.95.7831..41.","..124..419.123712...23...",".31..8679.61.87.2849..97.",".97..9587.68.61...93...85"],["..412.37..968.89.97..96.85..78..98.896...716......271.....798...","79..98..986.798...915.98.154.24132..51..136.956...968.79...17.98","..721.....897....89.9678896..98624..98...52.859...31..57..15..89","95...12.412.4897..978.81..89.......89....9864...241.896.17...89.",".17..126.29.7689..694.1892.789..31...75..49.589...162.84...31.71","....13..96..214.51.54.13.213..29..214....15.95..32..734.13...12.",".38..31..597.82.62.869..412.978...498.61..15.896....89......97..",".312.21..689.13221.89.79321.412...4213....21.48.......71......95","91......83.13...52.86.127689.135..7398..769.623.98.98.51...74.95","...689.....125....23.895.81...31.53.79..79.593..1723.751..31..97","...589..18.1352.798...31.738.412...213....213...321.....174.....","91.89...72.578...317.91...29.54..13.873973.39.586231......12....","..98..79.879.98589.316..76..386.97.32.97..79..89123.....31......",".97..52..789.21...5123...89.413.96.91.1689.53.59..26......13....","...95.....489....12.89...512.24112.39.13236.412...3978....98....","..896.....1324.......16.59..123.97.95.13.897.126.58.13......32..",".598.....215....31.749..142.15....142.98.137.98713.215..32.13...","...95......589....27.879..589.98.41.89..39...6971352..89..21....","...89.....6312...689.31..89.615....21.382513.124698.12..18..24..",".53...51.21.798231.896..6789.81...975.31987.132479..25..86......",".598.12..124.34.14.91.31321.9312..4321....21.......48......59...","...17.41..789.12.89.362.79..89..953..896..251.89...632.....421..",".5879....2153...83.986..413..89...13.75...21..79124...8379......","..86......789.97.19.678912.281..4321.52...479.12241.3241496..13.","61.12...95.312..82...37..34.859...369.89..89.267...896......41..","......12312...41759.132.12.124...398.12...67..12798...4198......",".25.79...47.241...968.216987.23812..13......216.......97......89","....17.....968....98..89.27...78.389.89.98.897..81..6918......89",".62...13251..869985.97...9487......9875...97.21.897.....97......",".....59821...24113..13...21.2135..214.98.975....97.627..58..39..","...12.....731.56.46...98.79.587998.214..7968.98...21..97......59",".69..31..978.93.98.241..134.829...145.78.938..8986.98...98.79..."],["1527.98.2134.79....968...9587....79.379..869.152..172.89...89...","....71.....4987...93.29..67...89.3617.6875.241..92..9438.....215","968.86..312.24....91.59....3125...152.89479..17319.134..26.54...","..79..13..982.47.98.342.68.852..1462.32...89..59.....436.....948","..251.....389....97..89.2713.95.14.17.84489.8975..6897....89....","..968....9387.2813..984748...91....786....215....15.97...21.69..","....12.....241..3261.31.649...432173.371...289....879.....316...",".69..3162135.26913.96.28421.973...3945...847.89.14.87.8979.59.47",".97..13.9768.21.62.93.21....9857...679...241.79..12...79......82","58.31...21.24...13.127...26..315..89.937.8956.2693..785989..42..",".92...12.713..238569.24198.874......95.....3512..496..51.241..73","...798..32.986..13...93..13...13.512.879...125....341.....136...","39..95..16.2731..758.95...178.76214.974813.478...981.98..41..31.","..49.82..123.61..41.19..92.42.128591.234..4215..958.593.51..271.",".125.32..869.69712.68.6924..968....542....31......269.....124...","..8469....6231...19.869.76....829874.461.968.87.....79......17..","..79.....541.94..896.72.13....13695.9758..6489...712.81..12..52.","...958....5897...21..697.329..3131.3895.96..75.....26......19...","......21859..213217.21...2614......21.....9538..798..17.986..98.","..689.....597.69.67..19397..948.895.85....896....1624....79.....","....812..95.978..8795...13.1453.879..31...895.68...89.21...28...","...69.26..512.19.798.978718.18..98.835...597.61...897.32...69.21","95...12.82..958.71.98.62.473.213..9784....589...976.....86......",".314.....721....71.21.27829.9578..89.869...7598....82......51...","..357.....1293...26.421.31....6874....24.31..64...7859.....412..","...12...95.3152.631.785.824...31.163.517...134......13......21..","....241..13.193.539...217489.142...123......1824......17......69","..412....6235.23781...1295....51897.483...8469....91.698.....219",".78...84.897.29735.421..896.135...98.82..479..18128.653959..79..","21......1523..91.3127.83....974....231..8759.314791...2596......","..124.....4987...32..85.31...96812.98.8927.8759.....91......43..","59...12418..8316.6894.59..48.238.79.61..28..739.79.85.8935.79.47"]];
(() => {
  const C=CrossSums, $=id=>document.getElementById(id), grid=$('cs-grid');
  const t=JSON.parse($('cfg').textContent), key='solicards-crosssums-v1-'+Soli.edition;
  const format=(s,...args)=>args.reduce((a,x)=>a.replace('{}',x),s);
  const list=m=>C.digits(m).join(', ');
   
  const first=[13,21,11,3];
  let book={}, p, mode, index, day, slot, values, notes, undo, focus, pencil, done, sets=false, message='', aid, error;
  try {
    const saved=JSON.parse(Soli.store.getItem(key));
    if (saved && typeof saved==='object' && !Array.isArray(saved)) book=saved;
  } catch {}
  const started=()=>values.some(Boolean) || notes.some(Boolean);
  const dailyLine=Soli.challenge(t,null,()=>({started:started()}));

  function save() {
    if (!day) book.mode=mode;
    book[slot]={day,index,values,notes,undo,focus,pencil};
    Soli.store.setItem(key,JSON.stringify(book));
  }
  function valid(a) {
    return Array.isArray(a) && a.length===3 && p.cells.includes(a[0]) &&
      Number.isInteger(a[1]) && a[1]>=0 && a[1]<=9 && Number.isInteger(a[2]) && (a[2]&1022)===a[2] && !(a[1] && a[2]);
  }
  function load(level,date='',fresh) {
    mode=Number.isInteger(level) && crossBanks[level]?level:0;
    day=date;
    slot=day?'daily':'grid'+mode;
    const saved=book[slot], bank=crossBanks[mode];
    index=fresh ?? (Number.isInteger(saved?.index) && bank[saved.index]?saved.index:first[mode]);
    p=C.read(bank[index]);

    const resume=saved?.index===index && saved.day===day && Array.isArray(saved.values) &&
      Array.isArray(saved.notes) && p.cells.every(i=>valid([i,saved.values[i],saved.notes[i]]));
    values=p.answer.map((v,i)=>resume && v?saved.values[i]:0);
    notes=p.answer.map((v,i)=>resume && v?saved.notes[i]:0);
    Soli.round?.(started());
    undo=resume && Array.isArray(saved.undo)?saved.undo.filter(valid).slice(-200):[];
    focus=resume && p.cells.includes(saved.focus)?saved.focus:C.step(p,values)?.i ?? p.cells[0];
    pencil=resume && saved.pencil===true;
    done=C.solved(p,values);
    sets=false;
    message=''; aid=null;
    error=null;
    $('opt').value=mode;
    $('day').setAttribute('aria-pressed',!!day);
    dailyLine(day,done?0:null);
    const url=new URL(location.href);
    if (day) url.searchParams.set('daily','1');
    else url.searchParams.delete('daily');
    try { history.replaceState(history.state,'',url); } catch {}
    draw(grid);
    render();
    if ($('cs-paper')) paper();
    save();
  }

  function today() {
    const date=Soli.dealDate(), number=Math.floor(Date.parse(date)/86400000);
    const level=[0,2,1,3][number%4];
    load(level,date,Math.floor(number/4)%crossBanks[level].length);
  }
  function next() {
    const old=book['grid'+mode], bank=crossBanks[mode];
    const prior=Number.isInteger(old?.index) && bank[old.index]?old.index:index;
    const change=()=>load(mode,'',(prior+1+(day && (prior+1)%bank.length===index?1:0))%bank.length);
    const unfinished=Array.isArray(old?.values) && Array.isArray(old.notes) &&
      (old.values.some(Boolean) || old.notes.some(Boolean)) && !C.solved(C.read(bank[prior]),old.values);
    if (unfinished) Soli.confirmNew(t,change,t.another);
    else change();
  }
  $('new').onclick=$('again').onclick=next;
  $('opt').onchange=e=>load(+e.target.value);
  $('day').onclick=()=>day===Soli.dealDate()?load(book.mode):today();

  function draw(target,answer=false) {
    target.style.setProperty('--n',p.n);
    target.replaceChildren(...p.clues.map(({across,down},i)=>{
      const white=!!p.answer[i];
      const el=document.createElement(white && target===grid?'button':'div');
      if (white) {
        el.className='cs-white';
        if (answer) el.textContent=p.answer[i];
        if (target===grid) el.onclick=()=>select(i);
      } else {
        el.className='cs-black';
        el.setAttribute('aria-hidden','true');
        if (across || down) {
          el.innerHTML='<svg viewBox="0 0 100 100"><path d="M0 0L100 100"/></svg>';
          for (const [run,direction] of [[across,'across'],[down,'down']]) if (run) {
            const clue=document.createElement('span');
            clue.className='cs-'+direction;
            clue.textContent=run.sum;
            el.append(clue);
          }
        }
      }
      return el;
    }));
  }
  function paper() {
    $('cs-paper').replaceChildren(...[false,true].map(answer=>{
      const sheet=document.createElement('section'), title=document.createElement('h2');
      const subtitle=document.createElement('p'), board=document.createElement('div');
      title.textContent=t.name+(answer?' · '+t.answer:'');
      subtitle.textContent=(day?day+' · ':'')+$('opt').selectedOptions[0].text+' · #'+(index+1);
      board.className='cs-grid';
      draw(board,answer);
      sheet.append(title,subtitle,board);
      if (!answer) {
        const rule=document.createElement('p');
        rule.textContent=t.paper;
        sheet.append(rule);
      }
      return sheet;
    }));
  }
  if ($('cs-print')) $('cs-print').onclick=()=>window.print();

  function render() {
    const pair=p.at[focus], left=new Map(p.runs.map(r=>[r,C.remaining(r,values)]));
    const broken=p.runs.filter(r=>!left.get(r).ways.length);
    for (const el of grid.querySelectorAll('.cs-lit')) el.classList.remove('cs-lit');
    for (const r of pair) grid.children[r.start].querySelector(r.step===1?'.cs-across':'.cs-down').classList.add('cs-lit');
    for (const i of p.cells) {
      const el=grid.children[i], digit=values[i], mask=notes[i];
      const [a,b]=p.at[i], picked=i===focus;
      el.tabIndex=picked?0:-1;
      el.setAttribute('aria-pressed',picked);
      el.classList.toggle('cs-pencil',!!mask);
      el.classList.toggle('cs-line',a===pair[0] || b===pair[1]);
      el.classList.toggle('cs-bad',i===error || !!digit && broken.some(r=>r.cells.includes(i)));
      const label=format(t.cell,1+Math.floor(i/p.n),1+i%p.n);
      el.setAttribute('aria-label',[label,digit || (mask?t.notes+' '+list(mask):t.blank),t.across+' '+a.sum,t.down+' '+b.sum].join('. '));
      el.textContent=digit || '';
      if (mask) for (const d of C.digits(mask)) {
        const mark=document.createElement('small');
        mark.style.gridArea=(1+Math.floor((d-1)/3))+' / '+(1+(d-1)%3);
        mark.textContent=d;
        el.append(mark);
      }
    }
    grid.parentElement.classList.toggle('cs-done',done);
    $('cs-tools').inert=done;
    $('hint').disabled=done;
    $('cs-finish').hidden=!done;
    if (done) {
      $('cs-finish').querySelector('span').textContent=format(t.result,values[focus],pair[0].sum,pair[1].sum);
    }
    $('cs-notes').setAttribute('aria-pressed',pencil);
    $('cs-sets').setAttribute('aria-pressed',sets);
    $('cs-clear').disabled=!values[focus] && !notes[focus];
    $('undo').disabled=!undo.length;
    for (const el of $('cs-pad').children) {
      el.disabled=pencil && !!values[focus];
      el.classList.toggle('cs-mark',pencil && !!(notes[focus] & (1<<el.dataset.digit)));
      el.classList.toggle('cs-aid',+el.dataset.digit===aid);
    }
    $('cs-clear').classList.toggle('cs-aid',aid===0);
    $('cs-sums').replaceChildren(...pair.map((r,j)=>{
      const el=document.createElement('span'), rest=left.get(r);
      el.textContent=(j?'↓ ':'→ ')+r.sum+' · '+(!rest.ways.length?'×':rest.open.length?format(t.left,rest.sum):'✓');
      return el;
    }));
    const info=$('cs-info');
    info.textContent=message || (broken.length?t.wrong:'');
    if (done) return;
    if (sets && !message) {
      const masks=p.at.map(r=>r.length?left.get(r[0]).mask & left.get(r[1]).mask:0);
      info.replaceChildren(...pair.map((r,j)=>{
        const el=document.createElement('div'), state=left.get(r);
        const ways=C.orders(state,masks).ways;
        el.textContent=(j?'↓ ':'→ ')+r.sum+'   '+(ways.length?ways.map(x=>x?C.digits(x).join('+'):'✓').join('   /   '):t.none);
        return el;
      }));
    }
  }
  function showInfo() {
    render();
    const info=$('cs-info');
    if (info.textContent && info.getBoundingClientRect().bottom>innerHeight) {
      info.scrollIntoView({block:'nearest',behavior:'instant'});
    }
  }

  function select(i,keyboard=false) {
    if (done) return;
    focus=i;
    message=''; aid=null;
    error=null;
    render();
    if (keyboard) grid.children[i].focus();
    save();
  }
  function change(d) {
    if (done || d && pencil && values[focus]) return;
    const note=pencil && d?notes[focus]^(1<<d):0;
    const value=pencil?0:d;
    if (notes[focus]===note && values[focus]===value) return;
    undo.push([focus,values[focus],notes[focus]]);
    if (undo.length>200) undo.shift();
    notes[focus]=note;
    values[focus]=value;
    message=''; aid=null;
    error=null;
    Soli.played();
    done=C.solved(p,values);
    if (done) Soli.told?.(true);
    if (done && day) {
      Soli.finish('crosssums',day);
      dailyLine(day,0);
    }
    render();
    save();
  }
  for (const el of $('cs-pad').children) el.onclick=()=>change(+el.dataset.digit);
  $('cs-clear').onclick=()=>change(0);
  $('cs-notes').onclick=()=>{ pencil=!pencil; render(); save(); };
  $('cs-sets').onclick=()=>{ sets=!sets; message=''; showInfo(); };
  $('undo').onclick=()=>{
    if (!undo.length || done) return;
    const [i,d,m]=undo.pop();
    values[i]=d;
    notes[i]=m;
    select(i);
  };
  $('hint').onclick=()=>{
    sets=false;
    pencil=false;
    const step=C.hint(p,values,focus);
    if (!step) {
      error=p.cells.find(i=>values[i] && values[i]!==p.answer[i]);
      focus=error;
      message=t.blocked;
    } else {
      const {i,d,pair,cuts,exclusion}=step;
      focus=i;
      error=null;
      const firstHint=exclusion && format(t.exclude,exclusion.direction?t.down:t.across,
        format(t.left,exclusion.sum),exclusion.set.join(' + '),exclusion.absent);
      if (firstHint && message!==firstHint) message=firstHint;
      else if (cuts.length) {
        const cut=cuts.find(c=>c.changes.some(v=>v.i===i && v.to===1<<d));
        const removed=cut.changes.find(v=>v.i===i).from & ~(1<<d);
        const along=cut.run.step===1?t.across:t.down;
        message=format(t.cut,along,cut.run.sum,list(removed),d);
      } else if (pair.some(r=>r.open.length===1)) {
        const direction=pair.findIndex(r=>r.open.length===1);
        message=format(t.last,direction?t.down:t.across,p.at[i][direction].sum,d);
      } else if (pair.every(r=>r.open.length===2 && r.ways.length===1)) {
        const [a,b]=pair.map(r=>C.digits(r.mask).join(' + '));
        message=format(t.pairs,pair[0].sum,a,pair[1].sum,b,d);
      } else message=format(t.meet,list(pair[0].mask),list(pair[1].mask),d);
    }
     
    aid=step?step.d:0;
    if (step) { Soli.speak(message); message=''; }  
    showInfo();
    save();
  };
  document.addEventListener('keydown',e=>{
    if (done || e.altKey || !Soli.gameKey(e,grid)) return;
    const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-p.n,ArrowDown:p.n}[e.key];
    if (e.ctrlKey || e.metaKey) {
      if (e.key.toLowerCase()!=='z') return;
      $('undo').click();
    } else if (delta) {
      let i=focus;
      do { i+=delta; } while (i>=0 && i<p.answer.length && !p.answer[i]);
      if (p.answer[i] && (Math.abs(delta)>1 || Math.floor(i/p.n)===Math.floor(focus/p.n))) select(i,true);
    } else if (/^[1-9]$/.test(e.key)) change(+e.key);
    else if (['Backspace','Delete'].includes(e.key)) change(0);
    else if (e.key.toLowerCase()==='n') $('cs-notes').click();
    else return;
    e.preventDefault();
  });
  if (new URLSearchParams(location.search).has('daily')) today();
  else load(book.mode);
})();
