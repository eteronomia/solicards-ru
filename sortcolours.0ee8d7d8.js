const SortColours=(()=>{
   
  function move(board,i,j) {
    const a=board[i], b=board[j];
    if (!a || i===j || b==null || b.length>=4 || b && a.at(-1)!==b.at(-1)) return null;
    const next=board.slice();
    next[j]+=a.at(-1);
    next[i]=a.slice(0,-1);
    return next;
  }
  const complete=s=>s.length===4 && s===s[0].repeat(4);
  const won=b=>b.every(s=>!s || complete(s));
   
  function bound(b) {
    const runs=Array(7).fill(0);
    let count=0;
    for (const s of b) if (s) {
      let k=1;
      while(s[k]===s[0]) k++;
      runs[s[0]]=Math.max(k,runs[s[0]]);
      count+=s.length;
    }
    return count-runs.reduce((a,x)=>a+x,0);
  }
  function solve(board,max=Infinity) {
    const path=[], seen=new Map();
    function visit(b,left) {
      if (won(b)) return true;
      if (left<bound(b)) return false;
      const key=b.slice().sort().join('.');
      if (seen.get(key)>=left) return false;
      seen.set(key,left);
      const empty=b.indexOf('');
      for (let pass=0;pass<2;pass++) {
        const used=new Set();
        for (let i=0;i<b.length;i++) {
          const s=b[i];
          if (!s || complete(s) || used.has(s)) continue;
          used.add(s);
          for (let j=0;j<b.length;j++) {
            if (pass ? j!==empty || s.length===1 : !b[j]) continue;
            const next=move(b,i,j);
            if (!next) continue;
            path.push([i,j]);
            if (visit(next,left-1)) return true;
            path.pop();
          }
        }
      }
      return false;
    }
    for (let d=bound(board);d<=max;d++) {
      if (visit(board,d)) return path;
       
      if (max===Infinity && d>=bound(board)+4) {
        seen.clear();
        return visit(board,Infinity) ? path : null;
      }
    }
    return null;
  }
  function reverse(n,seed) {
    function pick(a) {
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      return a[Math.floor(seed/4294967296*a.length)];
    }
    const b=Array.from({length:n},(_,i)=>String(i).repeat(4)).concat('','');
    const indices=b.map((_,i)=>i);
    for(let k=0;k<80;k++) {
      const donors=indices.filter(i=>b[i] && b[i]===b[i][0].repeat(b[i].length));
      if(!donors.length) break;
      const i=pick(donors);
      const targets=indices.filter(j=>j!==i && b[j].length<4 && (b[j] || b[i].length>1));
      if(!targets.length) break;
      const mixed=targets.filter(j=>b[j] && !donors.includes(j));
      const j=pick(mixed.length && k>n*2 ? mixed : targets);
      const prev=b.join('.');
      b[j]+=b[i].at(-1);
      b[i]=b[i].slice(0,-1);
      if(move(b,j,i)?.join('.')!==prev) throw Error('Invalid inverse');
      if(b.filter(s=>s.length===4 && !complete(s)).length===n) return b.filter(Boolean).concat('','');
    }
    return null;
  }
   
  const seeds=[
    [1, 2, 5, 7, 13, 19, 21, 30, 33, 37, 40, 42, 45, 48, 49, 58, 63, 69, 70, 73, 83, 97, 107, 108, 131, 139, 145, 150, 162, 165, 175, 186, 187, 202, 223, 224, 227, 231, 237, 238],
    [2, 3, 12, 13, 19, 22, 23, 30, 31, 38, 51, 60, 64, 66, 69, 71, 73, 76, 77, 79, 80, 87, 90, 103, 109, 111, 114, 128, 129, 133, 135, 140, 141, 143, 144, 146, 150, 151, 157, 171, 173, 174, 176, 187, 188, 190, 192, 193, 194, 196, 197, 199, 201, 204, 205, 209, 210, 212, 217, 227, 228, 232, 234, 243, 246, 250, 251, 254, 260, 261, 262, 265, 268, 282, 284, 298, 299, 301, 312, 317, 330, 342, 343, 347, 356, 357, 358, 359, 363, 367, 368, 369, 372, 373, 374, 376, 378, 387, 393, 403, 404, 406, 409, 424, 425, 427, 430, 433, 434, 435, 440, 461, 469, 474, 480, 483, 486, 488, 489, 492, 494, 499, 500, 510, 530, 534, 539, 540, 543, 545, 550, 561, 565, 569, 574, 580, 584, 594, 608, 610, 615, 618, 619, 621, 625, 626, 631, 636, 638, 642, 644, 645, 647, 652, 654, 657, 658, 672, 675, 678, 681, 688, 689, 695, 696, 701, 702, 706, 707, 711, 713, 717, 733, 737, 749, 752, 754, 757, 761, 764, 767, 771, 777, 780, 796, 797, 800, 805, 807, 818, 821, 824, 831, 839, 844, 845, 848, 856, 859, 861, 863, 866, 867, 873, 876, 885, 894, 895, 916, 917, 921, 930, 934, 936, 937, 948, 951, 953, 959, 960, 965, 975, 976, 978, 979, 987, 990, 995, 996, 999, 1007, 1009, 1016, 1018, 1019, 1020, 1031, 1038, 1039, 1040, 1044, 1052, 1054, 1056, 1059, 1065, 1068, 1079, 1083, 1084, 1085, 1086, 1092, 1094, 1097, 1098],
    [20, 23, 82, 172, 199, 202, 225, 248, 250, 286, 291, 298, 385, 398, 408, 467, 523, 540, 583, 595, 631, 677, 717, 766, 804, 809, 820, 831, 848, 854, 857, 873, 879, 880, 933, 936, 952, 958, 978, 1013, 1017, 1027, 1052, 1054, 1111, 1124, 1135, 1138, 1169, 1181, 1190, 1214, 1217, 1275, 1287, 1291, 1293, 1299, 1318, 1326, 1358, 1361, 1446, 1460, 1472, 1484, 1541, 1544, 1569, 1633, 1747, 1780, 1790, 1798, 1811, 1842, 1850, 1882, 1906, 1912, 1913, 1916, 1932, 1952, 2014, 2036, 2043, 2049, 2076, 2091, 2102, 2170, 2188, 2199, 2226, 2296, 2313, 2319, 2371, 2391, 2431, 2472, 2497, 2500, 2509, 2514, 2515, 2536, 2577, 2618, 2621, 2652, 2656, 2668, 2682, 2686, 2726, 2736, 2743, 2745, 2797, 2808, 2836, 2858, 2873, 2882, 2895, 2923, 2926, 2997, 3098, 3114, 3218, 3259, 3273, 3284, 3362, 3373, 3390, 3392, 3414, 3436, 3453, 3467, 3471, 3487, 3504, 3509, 3512, 3574, 3618, 3659, 3676, 3678, 3685, 3697, 3740, 3813, 3880, 3894, 3923, 3963, 3964, 3971, 3989, 4032, 4034, 4060, 4063, 4064, 4070, 4089, 4096, 4113, 4142, 4149, 4151, 4169, 4178, 4191, 4208, 4229, 4263, 4283, 4304, 4307, 4354, 4379, 4412, 4414, 4481, 4524, 4545, 4579, 4602, 4644, 4662, 4754, 4820, 4882, 4909, 4942, 5070, 5195, 5244, 5303, 5329, 5341, 5353, 5358, 5362, 5377, 5379, 5413, 5444, 5463, 5475, 5496, 5505, 5521, 5524, 5585, 5598, 5601, 5630, 5686, 5693, 5710, 5719, 5727, 5731, 5817, 5821, 5831, 5852, 5853, 5857, 5859, 5880, 5917, 5936, 5940, 5964, 6019, 6031, 6056, 6070, 6086, 6089, 6111, 6114, 6219, 6230, 6276, 6302, 6350]
  ];
  function daily(level,day=new Date()) {
    const d=typeof day==='string'?new Date(day+'T12:00:00'):new Date(day);
    const n=Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000;
    return n%seeds[level].length;
  }
  const deal=(level,index)=>reverse(3+2*level,seeds[level][index]);
  return {move,complete,won,bound,solve,reverse,seeds,daily,deal};
})();
if(typeof module!=='undefined') module.exports=SortColours;
(()=>{
  const R=SortColours,$=id=>document.getElementById(id);
  const {t,noWay}=JSON.parse($('cfg').textContent);
  const board=$('sc-board'),level=$('opt');
  const shapes=[
    '<circle cx="20" cy="20" r="9" fill="none" stroke="currentColor" stroke-width="4"/>',
    '<path d="M20 8l12 21H8z"/>',
    '<path d="M20 6l4 9 10 1-8 7 3 10-9-6-9 6 3-10-8-7 10-1z"/>',
    '<rect x="11" y="11" width="18" height="18" rx="2"/>',
    '<path d="M16 8h8v8h8v8h-8v8h-8v-8H8v-8h8z"/>',
    '<path d="M9 18h5v12H9zm8-8h6v20h-6zm9 0h5v12h-5z" transform="rotate(35 20 20)"/>',
    '<path d="M20 6l11 14-11 14L9 20z"/>'
  ];
  let b,mode,selected=-1,hint,nowhere=false,history=[];
  const dailyLine=Soli.challenge(t,null,()=>({started:history.length>0}));
  function render() {
    const done=R.won(b),last=history.at(-1);
    $('sc-status').textContent=done?t.won:nowhere?noWay:(mode.daily?'':t.free+' · ')+t.moves+' '+history.length;
    $('day').setAttribute('aria-pressed',mode.daily);
    $('undo').disabled=!history.length;
    $('undo').classList.toggle('hint',nowhere);
    $('sc-info').classList.toggle('sc-stuck',nowhere);
    $('hint').disabled=done;
    $('see').hidden=!done;
    level.value=mode.level;
    b.forEach((s,i)=>{
      const col=board.children[i];
      col.className=i===hint?.[1]?'sc-target':i===hint?.[0]?'sc-source':'';
      col.setAttribute('aria-pressed',selected===i);
      col.setAttribute('aria-label',t.column+' '+(i+1)+', '+(s?t.topBall+', '+[...s].reverse().map(c=>t.balls[c]).join(', '):t.empty));
      col.innerHTML=[...s].map((c,k)=>`<svg aria-hidden="true" class="sc-ball sc-${c}${last?.to===i && k===s.length-1?' sc-last':''}" viewBox="0 0 40 40">${shapes[c]}</svg>`).join('');
    });
  }
  function tap(i) {
    if(R.won(b)) return;
    hint=null;
    nowhere=false;
    if(selected===i) selected=-1;
    else if(selected<0) selected=b[i]?i:-1;
    else {
      const next=R.move(b,selected,i);
      if(next) {
        history.push({b,to:i});
        b=next;
        selected=-1;
        Soli.played();
        if(R.won(b)) {
          Soli.told(true);
          if(mode.day) {
            Soli.finish('sortcolours',mode.day);
            dailyLine(mode.day,0);
          }
        }
      }
    }
    render();
  }
  function start(next) {
    Soli.round();
    mode=next;
    dailyLine(mode.day);
    b=R.deal(mode.level,mode.index);
    selected=-1;
    history=[];
    hint=null;
    nowhere=false;
    board.dataset.count=b.length;
    board.replaceChildren(...b.map((_,i)=>{
      const button=document.createElement('button');
      button.onclick=()=>tap(i);
      return button;
    }));
    render();
  }
  function choose(l,daily) {
    const size=R.seeds[l].length;
    const day=daily?Soli.dealDate():null;
    const index=daily?R.daily(l,day):((mode?.index??0)+1+Math.floor(Math.random()*(size-1)))%size;
    const next={level:l,daily,index,day};
    if(history.length && !R.won(b)) {
      level.value=mode.level;
      Soli.confirmNew(t,()=>start(next));
    } else start(next);
  }
  level.onchange=()=>choose(+level.value,mode.daily);
  $('day').onclick=()=>{
    if(mode.day===Soli.dealDate() && !history.length) return;
    choose(mode.level,true);
  };
  $('new').onclick=()=>choose(mode.level,false);
  $('restart').onclick=()=>start(mode);
  $('undo').onclick=()=>{
    b=history.pop().b;
    selected=-1;
    hint=null;
    nowhere=false;
    render();
  };
  $('hint').onclick=()=>{
    selected=-1;
    hint=R.solve(b)?.[0];
    nowhere=!hint;
    render();
  };
  $('see').onclick=()=>{
    const result=$('sc-result');
    result.querySelector('p').textContent=t.moves+' '+history.length+'\n'+t.finished+'\u00a0'+b.filter(R.complete).length;
    result.showModal();
  };
  const sty=$('sty');
  let look;
  try { look=JSON.parse(Soli.store.getItem('solicards-look')); } catch {}
  look=look || {};
  function felt() {
    document.documentElement.dataset.table=look.table || 'green';
    sty.querySelectorAll('[data-v]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===document.documentElement.dataset.table));
  }
  $('style').onclick=()=>sty.showModal();
  sty.onclick=e=>{
    if (e.target===sty) sty.close();
    if (!e.target.dataset.v) return;
    look.table=e.target.dataset.v;
    felt();
    Soli.store.setItem('solicards-look',JSON.stringify(look));
  };
  felt();
  choose(0,true);
})();
