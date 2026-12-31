import {unpack,today,continuations,answer} from '/chess-training.87cdbc71.js';
import {move,follow,goal,reason,solution,escape,launch} from '/chess-drills.1e051e10.js';

addEventListener('DOMContentLoaded',()=>{
  const C=Chess, $=id=>document.getElementById('cc-'+id);
  const {type,t,x,game,rows,phrases,words:w,daymatch,worker,uci,take}=JSON.parse($('data').textContent);
  const letters=['','',...w.letters], key='solicards-chess-'+type;
  const read=(k,fallback)=>{try{return JSON.parse(Soli.store.getItem(k))??fallback;}catch{return fallback;}};
  const save=(k,v)=>{try{Soli.store.setItem(k,JSON.stringify(v));}catch{}};
  const turn=s=>s.turn===1?x.whiteMoves:x.blackMoves;
  const run=(s,line)=>follow(C,s,line,letters);
  const board=ChessBoard($('board'),{words:w,onMove:m=>{Soli.played();return play(m);},onRefuse:(a,b)=>{
    $('feedback').textContent=x.refuse[ChessReason.refuse(board.position,a,b)];
  }});
  const actions=$('actions'),options=$('options'),feedback=$('feedback');
  let play,level=read('solicards-chess-practice-level',1),timer,revision=0;
  if(!Number.isInteger(level)||level<1||level>12)level=1;
  function button(id,text,fn,primary=false,box=actions){
    const el=document.createElement('button');
    el.id='cc-'+id;el.textContent=text;el.onclick=fn;
    if(primary)el.className='cc-go';
    box.append(el);return el;
  }
  function select(id,title,items,at,fn){
    const el=document.createElement('select');
    el.id='cc-'+id;el.setAttribute('aria-label',title);
    items.forEach((s,i)=>el.add(new Option(s,i)));
    el.value=at;el.onchange=()=>fn(+el.value);
    options.append(el);return el;
  }
  function continueGame(side,fen,line,starts){
    const link=document.createElement('a');
    const sync=()=>link.href=launch(C,game,fen,line,side,level);
    select('level',w.level,Array.from({length:12},(_,i)=>w.level+' '+(i+1)),level-1,n=>{
      level=n+1;save('solicards-chess-practice-level',level);sync();
    });
    if(starts){
      button('practice',t.practice,()=>{
        const start=starts[Math.floor(Math.random()*starts.length)];
        location.href=launch(C,game,start,[],side,level);
      },true,options);
      if(C.end(run(C.parse(fen),line).state))return;
    }
    sync();link.id='cc-continue';link.textContent=x.playOn;if(!starts)link.className='cc-go';
    options.append(link);
  }
  function clear(){
    clearTimeout(timer);revision++;
    actions.replaceChildren();options.replaceChildren();
    feedback.replaceChildren();
  }
  function draw(s,side,last,active,marks={},still=false){
    const king=s.turn===1?s.w:s.k;
    const legal=C.moves(s),check=C.check(s);
    board.set({position:s,side,movable:active?legal:[],selected:undefined,
      marks:{last,check:check?king:undefined,mate:check&&!legal.length?[king]:[],...marks}},{still});
  }
  function message(text,line=[]){
    if(line.length){
      const b=document.createElement('bdi');b.dir='ltr';b.textContent=line.join(' ');
      feedback.append(b);
    }
    if(text)feedback.append(document.createTextNode(text));
  }
  function arrow(m,kind='good'){return {from:C.from(m),to:C.to(m),kind};}
  function later(fn){timer=setTimeout(fn,480);}
  if(type==='puzzles')puzzles();
  else lessons();

  function puzzles(){
    const {rows:pool,daily,saves}=ChessPuzzles;
    const kind=$('kind'),diff=$('diff'),local=key+'-solved';
    const day=Soli.dealDate(),id=today(daily,new Date(day+'T12:00:00'))-1;
    const uncertain=new Set();
    const solved=new Set([read(local,[])].flat().filter(i=>Number.isInteger(i)));
    const params=new URLSearchParams(location.search);
    let activeDay=params.has('daily'), index,p,played=[],attempt=[],step=null,analysis;
    const dailyLine=Soli.challenge({daily:t.daily,daymatch},null,()=>({begun:!!(played.length||attempt.length)}));
    const matches=row=>(!kind.value||row[0]===String.fromCharCode(65+Number(kind.value)))&&(!diff.value||row[1]===diff.value);
    const filters=()=>{
      for(const opt of diff.options)if(opt.value)opt.disabled=!pool.some(r=>r[1]===opt.value&&(!kind.value||r[0]===String.fromCharCode(65+Number(kind.value))));
      if(diff.selectedOptions[0]?.disabled)diff.value='';
    };
    const storage=()=>activeDay?key+'-daily':key;
    function remember(){
      save(storage(),{index,day,played,step,kind:kind.value,diff:diff.value,activeDay});
    }
    if(!activeDay&&!Number.isInteger(read(key,{}).index))activeDay=true;
    const resume=read(storage(),{});
    const chosen=activeDay||!pool[resume.index]?id:resume.index;
    function start(i,restore=false){
      index=i;p=unpack(C,pool[i]);played=[];step=null;attempt=[];
      if(restore&&resume.index===i&&(!activeDay||resume.day===day)){
        if(!activeDay){kind.value=resume.kind||'';diff.value=resume.diff||'';}
        const prefix=Array.isArray(resume.played)?resume.played:[];
        if([p.line,...p.alternatives].some(a=>prefix.length<=a.length+Number(!!p.reply)&&prefix.every((u,n)=>u===(a[n]??p.reply))))played=prefix;
        if(Number.isInteger(resume.step)&&resume.step>0&&resume.step<=solution(p,[]).length)step=resume.step;
      }
      filters();
      dailyLine(activeDay?day:null);
      document.getElementById('day').hidden=activeDay;
      $('board').dataset.puzzle=i+1;
      render(true);
    }
    function next(){
      let fallback;
      for(let j=1;j<=pool.length;j++){
        const i=(index+j)%pool.length;
        if(!matches(pool[i])||uncertain.has(i))continue;
        fallback?? (fallback =i);
        if(!solved.has(i)){fallback=i;break;}
      }
      activeDay=false;start(fallback??index);
    }
    kind.onchange=diff.onchange=()=>{filters();next();};
    if($('print'))$('print').onclick=()=>print();
    const prefix=()=>step===null?played:solution(p,[]).slice(0,step);
    const complete=a=>!Object.keys(continuations(p,a)).length;
    function retry(){
      if(step!==null||complete(played))played=[];
      step=null;attempt=[];render(true);
    }
    function show(){
      if(step===null){step=0;played=[];}
      step++;attempt=[];render();
    }
    function hint(s){
      const m=move(C,s,Object.keys(continuations(p,played))[0]);
      draw(s,p.state.turn,0,true,{arrows:[{from:C.from(m),to:C.from(m),kind:'hint'}]});
      feedback.textContent=w.pieces[Math.abs(s.b[C.from(m)])-1]+' · '+C.name(C.from(m));
    }
    function render(still=false){
      clear();
      const a=prefix(),{state:s,moves,text}=run(p.state,a);
      const review=step!==null,done=review?a.length===solution(p,[]).length:complete(a);
      $('task').textContent=[turn(done?p.state:s),goal(p,t),solved.has(index)?'✓ '+t.solved:''].filter(Boolean).join(' · ');
      draw(s,p.state.turn,moves.at(-1),!review&&!done,{},still);
      if(done){
        const different=!p.kind.startsWith('mate')&&a[0]!==p.line[0];
        message(different?take.replace('{x}',x.win[Math.abs(p.state.b[C.index(a[2].slice(2,4))])-1]):reason(C,p,a,t),text);
        button('next',t.next,next,true);
        button('retry',t.retry,retry);
        if(!review&&a.length>1)button('show',t.solution,show);
      }else if(review){
        message(t.solution,text);
        button('prev',x.back,()=>{if(--step<=0)retry();else render();});
        button('show',x.forward,show,true);
        button('retry',t.retry,retry);
      }else{
        message('',text);
        button('hint',t.hint,()=>hint(s));
        button('show',t.solution,show);
        button('next',t.next,next);
      }
      remember();
    }
    function finish(){
      solved.add(index);
      save(local,[...new Set([...solved,...[read(local,[])].flat().filter(Number.isInteger)])]);
      if(activeDay)Soli.finish('chess-puzzles',day);
    }
     
    async function compare(s){
      try{
        analysis?? (analysis =import(uci).then(m=>m.connect(new AbortController().signal)));
        return await (await analysis).look({fen:C.fen(s),moves:[]},0,s,{positions:120000});
      }catch{
        return new Promise(resolve=>{
          const engine=new Worker(worker);
          const stop=m=>{engine.terminate();resolve({move:m});};
          engine.onerror=()=>stop(C.moves(s)[0]);
          engine.onmessage=e=>stop(e.data.move);
          engine.postMessage({s,ms:350,useBook:false});
        });
      }
    }
    function alternative(s,m,accepted){
      clear();
      const stamp=revision, u=C.uci(m),a=C.after(s,m),terminal=C.end(a);
      attempt=[u];
      draw(a,p.state.turn,m,false);
      message(terminal?'':w.thinking,[C.san(s,m,letters)]);
      button('retry',t.retry,retry);
      later(async()=>{
        let r,why=t.compare,score,best;
        if(terminal)why=w[terminal]||w.draw;
        else if(p.kind.startsWith('mate')){
          r=escape(C,a,+p.kind.at(-1)-1-played.length/2);
          why=t.miss;
        }else if(p.kind==='save'){
          r=move(C,a,saves[index]?.[u]);why=t.passed;
        }else{
          ({move:r,score,best}=await compare(a));
          if(stamp!==revision)return;
          const bad=ChessReason.bad(s,m,move(C,s,Object.keys(continuations(p,played))[0]));
          if(r&&C.end(C.after(a,r))==='mate')why=w.mate;
          else if(r&&bad?.key==='costs'&&a.b[C.to(r)]===bad.at[0])why=x.loses.replace('{x}',x.lose[Math.abs(bad.at[0])-1]);
          else if(r)why=x.they.replace('{m}',C.san(a,r,letters))+' '+t.compare;
        }
        if(r)attempt.push(C.uci(r));
        const {state:end,text,moves}=run(p.state,[...played,...attempt]);
         
        const target=p.line[2]?.slice(2,4);
        const equivalent=accepted===null&&(terminal==='mate'||
          (p.kind==='defence'?(!!terminal||score<=48):(u.slice(2,4)===target&&s.b[C.to(m)]===p.state.b[C.to(m)]&&score<=-200)));
        const continuation=best?.[0]?.line?.[1];
        const doubtful=accepted===null&&!equivalent&&!terminal&&
          (score==null||(p.kind==='defence'?score<220:score<-150));
        if(doubtful)uncertain.add(index);
         
        if(doubtful&&score<=-200&&target&&!played.length&&continuation?.slice(2,4)===target&&
          end.b[C.index(target)]===p.state.b[C.index(target)]&&move(C,end,continuation)){
          p.alternatives.push([...attempt,continuation]);
          played=attempt;attempt=[];render();return;
        }
        clear();
        draw(end,p.state.turn,moves.at(-1),false,{arrows:r?[arrow(r,'mine')]:[]});
        message(equivalent?(terminal==='mate'?w.mate:t.solved):why,text);
        if(equivalent)finish();
        if(equivalent||doubtful)button('next',t.next,next,true);
        button('retry',t.retry,retry,!equivalent&&!doubtful);
        button('show',t.solution,show);
      });
    }
    play=m=>{
      const s=board.position,u=C.uci(m),result=answer(p,played,u);
      if(!result.accepted){alternative(s,m,result.accepted);return;}
      clear();played.push(u);
      if(result.reply){
        const {state,text}=run(p.state,played);
        draw(state,p.state.turn,m,false);message(w.thinking,text);
        later(()=>{played.push(result.reply);if(complete(played))finish();render();});
      }else{finish();render();}
    };
    start(chosen,true);
  }

  function lessons(){
    const list=document.querySelector('.cc-list'),box=document.querySelector('.cc-play'),intro=document.querySelector('.cc-intro');
    const opening=type==='openings',ending=type==='endings';
    let row,side,line,at,mode,branch,step,shown,tip;
    function open(id,restore=false){
      clear();
      row=rows.find(r=>r.id===id);
      box.hidden=!row;list.hidden=intro.hidden=!!row;
      if(!row)return;
      const v=restore?read(key+'-'+id,{}):{};
      $('title').textContent=row.title;
      side=row.side==='b'?-1:1;
      branch=row.lines?.[v.branch]?v.branch:0;
      step=row.steps?.[v.step]?v.step:0;
      mode=v.mode==='practice'?'practice':'learn';
      line=opening?row.lines[branch]:ending?[row.steps[step][1]]:row.line;
      at=Number.isInteger(v.at)&&v.at>=0&&v.at<=line.length?v.at:row.guess?row.guess[0]-1:0;
      shown=tip='';
      if(row.guess)side=run(C.parse(),line.slice(0,row.guess[0]-1)).state.turn;
      render(true);
    }
    function go(id){
      history.pushState(null,'',location.pathname+(id?'#'+id:''));
      open(id);
      if(id&&matchMedia('(max-width:680px) and (orientation:portrait)').matches)box.scrollIntoView({block:'start'});
      else window.scrollTo(0,0);
    }
    list.onclick=e=>{
      const a=e.target.closest('a');if(!a||e.ctrlKey||e.metaKey)return;
      e.preventDefault();go(a.hash.slice(1));
    };
    $('all').onclick=()=>go('');
    addEventListener('popstate',()=>open(location.hash.slice(1),true));
    const initial=()=>C.parse(ending?row.steps[step][0]:undefined);
    function change(n){at=n;shown=tip='';render();}
    function selectLine(n,practice){
      branch=n;mode=practice?'practice':'learn';line=row.lines[n];
      at=practice&&side<0?1:0;shown=tip='';render(true);
    }
    function endingStep(n){
      step=n;line=[row.steps[n][1]];at=0;shown=tip='';render(true);
    }
    function forward(){
      if(ending&&at)endingStep(step+1);
      else change(at+1);
    }
    function prev(){
      if(ending&&!at)endingStep(step-1);
      else change(Math.max(0,at-(opening&&mode==='practice'?2:1)));
    }
    function render(still=false){
      clear();
      const s0=initial(),{state:s,moves,text,positions}=run(s0,line.slice(0,at)),done=at===line.length;
      const m=done?0:move(C,s,line[at]),training=opening&&mode==='practice';
      const guess=row.guess?.includes(at+1),study=opening&&!training;
      const active=!done&&(opening||ending||guess);
      const auto=training&&s.turn!==side&&!done;
      const suggest=m&&(study||tip);
      draw(s,side,moves.at(-1),active&&!auto,{arrows:suggest?[arrow(m,'hint')]:[]},still);
      const part=ending?(step+1)+' / '+row.steps.length:at+' / '+line.length;
      $('task').textContent=[part,done?row.result||'✓':turn(s),guess?t.guess:''].filter(Boolean).join(' · ');
      const last=text.slice(opening?0:-6);
      if(shown)message(shown,last);
      else if(ending)message(row.notes[step],last);
      else if(opening){
        const note=at&&ChessReason.good(positions.at(-2),moves.at(-1),{last:positions.at(-3)?.b[C.to(moves.at(-2))]?moves.at(-2):undefined});
        message(auto?w.thinking:at===5&&row.id==='italian'?row.notes[0]:phrases[note?.key]||row.notes[0],last);
      }else{
        const n=row.guess.indexOf(at);
        message(n>=0?row.notes[n+1]:at===row.guess[0]-1?row.notes[0]:done&&at-row.guess.at(-1)<3?row.notes.at(-1):'',last);
      }
      save(key+'-'+row.id,{at,mode,branch,step});
      if(auto){later(()=>change(at+1));return;}
      if(at>(training&&side<0?1:0)||ending&&step)button('prev',x.back,prev);
      if(training||guess){
        if(!done)button('hint',t.hint,()=>{tip=true;render();});
      }
      if(!done&&!training||ending&&step+1<row.steps.length)button('forward',guess||ending&&!at?t.solution:x.forward,forward,true);
      if(opening){
        if(training)button('learn',t.learn,()=>selectLine(branch,false));
        else button('practice',t.practice,()=>selectLine(branch||1,true));
        if(done||training)button('retry',t.retry,()=>selectLine(branch,training));
        const replies=row.lines.map((l,i)=>{
          const n=l.findIndex((u,j)=>row.lines[i?0:1][j]!==u);
          const before=run(C.parse(),l.slice(0,n)).state;
          return (1+(n>>1))+(n%2?'... ':'. ')+C.san(before,move(C,before,l[n]),letters);
        });
        select('branch',t.follow,replies,branch,n=>selectLine(n,training)).dir='ltr';
        continueGame(side,null,line.slice(0,at));
      }else if(ending){
        if(at)button('retry',t.retry,()=>endingStep(step));
        continueGame(side,C.fen(s0),line.slice(0,at),row.starts);
      }else{
        const next=row.guess.find(i=>i>at+1);
        if(next)button('skip',t.skip,()=>change(next-1));
        if(at)button('start',x.start,()=>change(0),false,options);
        if(at)button('retry',t.retry,()=>change((row.guess.filter(i=>i<=at).at(-1)||row.guess[0])-1),false,options);
      }
    }
    play=m=>{
      if(C.uci(m)===line[at])return forward();
      const s=board.position,expected=move(C,s,line[at]);
      if(row.guess){
        at++;shown=t.played+' · '+C.san(s,expected,letters)+' · '+row.notes[row.guess.indexOf(at)+1];tip='';render();
      }else{
        tip=true;shown=t.follow+' · '+C.san(s,expected,letters);render();
        return false;
      }
    };
    open(location.hash.slice(1),true);
  }
});
