 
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
const Bricks = (() => {
   
  const patterns = [
     
    '....#..../...###.#./..######./.#######./#########/.#######./.#.###.#./.#######./.###.###./.###.###.',
    '...###.../..#####../.#######./#########/##..#..##/##..#..##/##..#..##/##..#..##',
    '.##...##./####.####/#########/#########/#########/.#######./..#####../...###.../....#....',
    '....#..../...##..../..###.#../.####.##./#####.###/....#..../#########/.#######./..#####..',
    '#.#...#.#/###.#.###/#########/#.#.#.#.#/#########/.#######./.###.###./.##...##./###...###',
     
    '....##.../...####.#/.######.#/##.#####./########./.######.#/...####.#/....##...',
    '....#..../...###.../..#####../...###.../..#####../.#######./..#####../.#######./#########/....#..../....#....',
    '........#/.......##/......###/.....####/....#####/...######/..#######/.########/#########',
    '..#####../.#######./#########/###...###/##.....##/##.....##/##.....##/##.....##/###...###',
    '....#..../...###.../..#####../...#.#.../..#####../...###.../...###.../..#####../..#####../.#######./#########',
     
    '.#######./##.#.#.##/#########/.#######./..#####../...###.../....#....',
    '#######../########./##...#.##/######.##/########./.#####.../..###..../........./#########',
    '#.......#/##.#.#.##/###.#.###/#########/.#######./...###.../.#######./###.#.###/##.....##',
    '....#..../#...#...#/##..#..##/###.#.###/#########/.#######./.#.###.#./.#######.',
    '...###.../...#.#.../...###.../..#####../....#..../#...#...#/##..#..##/###.#.###/.#######./...###...',
     
    '...###.../..#####../.##.####./###.##.##/######.##/#########/...###.../...###.../..#####..',
    '.....##../....##.../.###.###./#########/#########/#########/#########/.#######./..##.##..',
    '..###..../.#####.../##...##../##...##../.#####.../..###..../....#..../....####./....##.../....####.',
    '.#.....#./.##...##./.#######./.#######./.#.###.#./.#######./..#####../...###..#/..#####.#/..#######',
    '#########/.#######./..#####../...###.../....#..../...###.../..#...#../.#..#..#./.#######./#########',
     
    '....#..../..#####../.#######./#########/#.#.#.#.#/....#..../....#..../.#..#..../.####....',
    '..#.#.#../..#####../..#####../...###.../....#..../.#..#..#./.##.#.##./..#####../....#....',
    '....#..../...###.../...###.../..#####../..#####../.#######./.#######./#########/#########',
    '...#.#.../...#.#.../..#####../..#.#.#../.#######./#########/#.#.#.#.#/.#######./..#####..',
    '....#..../...###.../...###.../#########/.#######./..#####../..#####../.###.###./.##...##./.#.....#.',
     
    '....#..../...###.../...###.../..##.##../..#####../..#####../.#######./###.#.###/#..###..#/...#.#...',
    '##....###/.##..###./..####.../...###.../..#####../.###.###./###.#..##/...###.../..#####../..##.##..',
    '#.#...#.#/###...###/.#.#.#.#./.#######./#########/#########/.#######./##.....##/#.......#',
    '....#..../...###.../..#####../..#####../..#####../.#######./.#######./#########/#########/...###...',
    '..#....../.###..#../#####.##./##.#####./#.#######/#########/#########/#########/#########'
  ];
  const width=420, height=440, batY=360, half=52, radius=8, bw=44, bh=20;
  const speeds=[280,385,525], hz=240;
  const clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
   
  const day=date=>Date.parse(date)/86400000;
  function wall(level,date) {
    let seed=level || date;
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    let rows;
    if (level) rows=patterns[level-1].split('/');
    else {
      rows=Array.from({length:9},(_,i)=>{
        const left=Array.from({length:4},()=>random()<.58?'#':'.').join('');
        return left+(i===4 || random()<.7?'#':'.')+[...left].reverse().join('');
      });
    }
    const blocks=[];
    rows.forEach((row,j)=>[...row].forEach((v,i)=>{
      if (v!=='#') return;
      const dark=random()<.13;
      blocks.push({x:12+i*bw,y:24+j*bh,w:bw,h:bh,hp:dark?2:1,face:dark?12+Math.floor(random()*4):Math.floor(random()*12)});
    }));
    return blocks;
  }
  function game(level,speed,date) {
    const blocks=wall(level,date);
    const s={blocks,remaining:blocks.length,balls:3,score:0,bat:width/2,x:width/2,y:batY-radius,
      speed:speeds[speed],phase:'ready',turns:0,ticks:0,elapsed:0,axis:0};
    return s;
  }
  function move(s,x) {
    s.bat=clamp(x,half,width-half);
    if (s.phase==='ready') s.x=s.bat;
  }
  function serve(s) {
    s.phase='play';
    s.turns=0;
    s.vx=s.speed*(s.bat>width/2?-.31:.31);
    s.vy=-Math.sqrt(s.speed*s.speed-s.vx*s.vx);
  }
  function bounce(s) {
    if (++s.turns<12) return;
    s.turns=0;
     
    const targets=s.blocks.filter(b=>b.hp && b.y+bh/2<s.y);
    if (targets.length) {
      const b=targets[s.ticks%targets.length];
      const angle=clamp(Math.atan2(b.x+bw/2-s.x,s.y-b.y-bh/2),-1.22,1.22);
      s.vx=s.speed*Math.sin(angle);
      s.vy=-s.speed*Math.cos(angle);
    } else {
      s.vx=(s.x<width/2?1:-1)*s.speed*.41;
      s.vy=Math.sqrt(s.speed*s.speed-s.vx*s.vx);
    }
  }
  function step(s,event) {
    if (s.axis && (s.phase==='ready' || s.phase==='play')) move(s,s.bat+s.axis*610/hz);
    if (s.phase!=='play' && s.phase!=='out') return;
    const oldY=s.y;
    s.x+=s.vx/hz;
    s.y+=s.vy/hz;
    if (s.x<radius || s.x>width-radius) {
      s.x=clamp(s.x,radius,width-radius);
      s.vx=-s.vx;
      if (s.phase==='play') bounce(s);
    }
    if (s.phase==='out') {
      if (s.y>height+radius) {
        s.balls--;
        s.phase=s.balls?'ready':'lost';
        if (s.balls) {s.x=s.bat;s.y=batY-radius;}
        event?.('miss');
      }
      return;
    }
    if (s.y<radius) {
      s.y=radius;
      s.vy=Math.abs(s.vy);
      bounce(s);
    }
    if (oldY<=batY-radius && s.y>=batY-radius && s.vy>0) {
      const d=s.x-s.bat;
      if (Math.abs(d)>half+radius*.65) {s.phase='out';return;}
      const angle=clamp(d/half,-1,1)*70*Math.PI/180;
      s.y=batY-radius;
      s.vx=s.speed*Math.sin(angle);
      s.vy=-s.speed*Math.cos(angle);
      bounce(s);
      event?.('bat');
    }
     
    if (s.y>255) return;
    for (const b of s.blocks) {
      if (!b.hp || s.y<b.y-radius || s.y>b.y+bh+radius || s.x<b.x-radius || s.x>b.x+bw+radius) continue;
      const dx=s.x-clamp(s.x,b.x,b.x+bw),dy=s.y-clamp(s.y,b.y,b.y+bh);
      const d2=dx*dx+dy*dy, dot=dx*s.vx+dy*s.vy;
      if (d2>radius*radius || dot>=0) continue;
      const push=radius/Math.sqrt(d2)-1;
      s.x+=push*dx;s.y+=push*dy;
      s.vx-=2*dot*dx/d2;
      s.vy-=2*dot*dy/d2;
       
      if (Math.abs(s.vy)<s.speed*Math.sin(Math.PI/9)) {
        s.vy=(dy<0 || (!dy && s.vy<0)?-1:1)*s.speed*Math.sin(Math.PI/9);
        s.vx=Math.sign(s.vx)*s.speed*Math.cos(Math.PI/9);
      }
      s.turns=0;
      if (!--b.hp) {
        s.score++;
        if (!--s.remaining) s.phase='won';
      }
      event?.(b.hp?'crack':'break',b);
      break;
    }
  }
  function advance(s,ms,event) {
    s.elapsed+=ms;
    const end=Math.floor(s.elapsed*hz/1000+1e-7);
    while (s.ticks<end) {
      s.ticks++;
      step(s,event);
    }
  }
  return {game,wall,day,serve,move,advance,width,height,batY,radius,half,hz};
})();

function drawCourt(ctx,art,s,fragments=[],time=0) {
  const {width,height,radius,batY,half}=Bricks;
  ctx.clearRect(0,0,width,height);
  function face(b,x,y) {
    ctx.drawImage(art,b.face%4*120,Math.floor(b.face/4)*54,120,54,x,y,b.w,b.h);
  }
  for (const b of s.blocks) {
    if (!b.hp) continue;
    face(b,b.x,b.y);
    if (b.face>=12 && b.hp===1) {
      ctx.lineWidth=1.6;
      ctx.strokeStyle='#ffdeaa';
      ctx.beginPath();
      ctx.moveTo(b.x+24,b.y);
      ctx.lineTo(b.x+18,b.y+8);
      ctx.lineTo(b.x+25,b.y+12);
      ctx.lineTo(b.x+19,b.y+20);
      ctx.stroke();
    }
  }
  for (const {b,start,duration} of fragments) {
    const u=(time-start)/duration;
    if (u>=1) continue;
    ctx.save();
    ctx.globalAlpha=Math.min(1,2.4*(1-u));
    ctx.translate(b.x+22,b.y+10);
    for (const d of [-1,1]) {
      ctx.save();
      ctx.translate(d*u*17,76*u*u);
      ctx.rotate(d*u*.75);
      ctx.beginPath();
      ctx.moveTo(-2,-10);ctx.lineTo(22*d,-10);ctx.lineTo(22*d,10);
      ctx.lineTo(-2,10);ctx.lineTo(3,2);ctx.lineTo(-4,-2);
      ctx.clip();
      face(b,-22,-10);
      ctx.restore();
      ctx.fillStyle='#e2aa76';
      for (let i=0;i<5;i++) ctx.fillRect(d*(3+i*5+u*5),u*(10+i*6),2,2);
    }
    ctx.restore();
  }
  ctx.drawImage(art,0,231,360,45,s.bat-half,batY,2*half,14);
  if (s.phase!=='lost') {
    ctx.save();
    ctx.translate(s.x,s.y);
    ctx.rotate(s.x/32);
    ctx.drawImage(art,373,219,94,94,-radius,-radius,2*radius,2*radius);
    ctx.restore();
  }
}

if (typeof document!=='undefined') (() => {
  const {$,t,number,motion,played,ring,records,report,restart,press,keys}=Quick;
  const canvas=$('q-court'), ctx=canvas.getContext('2d'), art=new Image();
  ctx.scale(2,2);
  const level=$('q-wall'), speed=$('q-speed'), go=$('q-go');
  const {width}=Bricks;
  let s,mode,day,frame,last,paused,fragments,finished;
  function reset() {
    Soli.round?.();
    cancelAnimationFrame(frame);
    const date=Bricks.day(Soli.dealDate());
    day=+level.value ? undefined : new Date(Soli.dealDate()+'T12:00:00').toDateString();  
    mode=(+level.value || 'daily')+'-'+speed.value;
    s=Bricks.game(+level.value,+speed.value,date);
    fragments=[];
    paused=finished=false;
    report();
    records(mode,number,undefined,true,day);
    $('q-score').textContent=number(0);
    $('q-balls').textContent=number(3);
    action(t.launch);
    paint();
  }
  function action(label) {
    go.hidden=!label;
    go.textContent=label || '';
    go.toggleAttribute('data-playing',label===t.pause);
  }
  function paint(now=performance.now()) {
    if (art.naturalWidth) drawCourt(ctx,art,s,fragments,now);
  }
  function finish() {
    if (finished) return;
    finished=true;
    const won=s.phase==='won';
    action();
    report((won?t.cleared:t.lost)+' · '+t.points+' '+number(s.score),true);
    $('q-retry').textContent=won && +level.value<30?t.nextWall:t.again;
    Soli.told?.(won);
    if (won) records(mode,number,s.score,true,day);
  }
  function tick(now) {
    const dt=Math.max(0,now-last);
    last=now;
    if (dt>500 && s.phase==='play') {pause();return;}
    Bricks.advance(s,dt,(kind,b)=>{
      if (kind==='break') {
        if (!motion.matches) fragments.push({b,start:now,duration:s.remaining?275:920});
        $('q-score').textContent=number(s.score);
        if (!s.remaining) action();
        ring(!s.remaining);
      } else if (kind==='miss') {
        $('q-balls').textContent=number(s.balls);
        action(s.balls?t.launch:null);
         
        if (!s.balls) { records(mode,number,s.score,true,day); finish(); }
      } else ring();
    });
    if (fragments.length) fragments=fragments.filter(f=>now-f.start<f.duration);
    paint(now);
    if (s.phase==='won' && !fragments.length) finish();
    else if (s.phase==='play' || s.phase==='out' || fragments.length || (s.phase==='ready' && s.axis)) frame=requestAnimationFrame(tick);
  }
  function run(now) {
    cancelAnimationFrame(frame);
    last=now;
    frame=requestAnimationFrame(tick);
  }
  function pause() {
    s.axis=0;
    if (s.phase!=='play' && s.phase!=='out') return;
    paused=true;
    cancelAnimationFrame(frame);
    action(t.continueGame || t.on);
  }
  function activate(now) {
    if (s.phase==='ready' || paused) {
      if (!paused) {played();Bricks.serve(s);}
      paused=false;
      canvas.focus({preventScroll:true});
      report();
      action(t.pause);
      run(now);
    } else pause();
  }
  function point(e) {
    const r=canvas.getBoundingClientRect();
    Bricks.move(s,(e.clientX-r.left)*width/r.width);
    if (s.phase==='ready') paint();
  }
  press(canvas,(now,e)=>{
    if (finished || e.isPrimary===false) return;
    if (!e.pointerType) {activate(now);return;}
    canvas.setPointerCapture(e.pointerId);
    if (s.phase==='ready') point(e);
    if (paused || s.phase==='ready') activate(now);
    else if (s.phase==='play') point(e);
  },activate);
  canvas.onpointermove=e=>{
    if (e.isPrimary && !paused && (s.phase==='play' || s.phase==='ready') &&
        (e.pointerType==='mouse' || canvas.hasPointerCapture(e.pointerId))) point(e);
  };
  press(go,activate);
  keys((now,key)=>{
    if (key.startsWith('Arrow')) {
      if (paused) return;
      s.axis=key==='ArrowLeft'?-1:1;
      if (s.phase==='ready') run(now);
    } else activate(now);
  });
  addEventListener('keyup',e=>{
    if (e.key==='ArrowLeft' || e.key==='ArrowRight') s.axis=0;
  });
  addEventListener('blur',pause);
  Soli.onCover(()=>{if (Soli.covered()) pause();});
  restart(()=>{
    if (s.phase==='won' && +level.value<30) level.value=+level.value+1;
    reset();
  });
  level.onchange=speed.onchange=reset;
  art.onload=()=>paint();
  art.src='/img/quick-materials.webp';
  reset();
})();
