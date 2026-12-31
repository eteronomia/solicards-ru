 
const abc='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
export const kinds=['mate1','mate2','mate3','fork','pin','skewer','discovery','remove','overload','trap','save','defence'];
export function unpack(C,row){
  const [tag,body,paths,reply]=row.split(' ');
  let bit=0;
  function read(n){
    let x=0;
    for(let i=0;i<n;i++,bit++)x=x*2+((abc.indexOf(body[Math.floor(bit/6)])>>(5-bit%6))&1);
    return x;
  }
  const state=C.parse('8/8/8/8/8/8/8/8 w - - 0 1');
  state.turn=tag[2]==='w'?1:-1;
  state.mask=read(4);
  state.ep=read(1)?C.squares[read(6)]:-1;
  state.half=read(7);
  const occ=C.squares.filter(()=>read(1));
  for(const i of occ)state.b[i]=read(4)-6;
  state.w=state.b.indexOf(6);state.k=state.b.indexOf(-6);
  const [line,...alternatives]=paths.split(',').map(path=>path.split('.'));
  const kind=kinds[abc.indexOf(tag[0])];
  const puzzle={state,kind,difficulty:+tag[1],line,alternatives,reply};
  puzzle.objective=kind.startsWith('mate')?'Checkmate in '+kind.at(-1):
    kind==='save'?'Stop the pawn and draw':kind==='defence'?'Escape check and hold the position':
    'Win the '+piece(state.b[C.index(line[2].slice(2,4))])+' on '+line[2].slice(2,4)+' in two moves';
  puzzle.accepted=continuations(puzzle);
  puzzle.idea=explain(C,puzzle);
  return puzzle;
}
 
export function continuations({line,alternatives=[],reply},prefix=[]){
  const next={};
  for(const path of [line,...alternatives]){
    if(prefix.length>=path.length||prefix.some((u,i)=>u!==path[i]))continue;
    next[path[prefix.length]]=path[prefix.length+1]??reply??null;
  }
  return next;
}
 
 
export function answer(puzzle,prefix,u){
  const next=continuations(puzzle,prefix);
  if(Object.hasOwn(next,u))return {accepted:true,reply:next[u]};
  const exact=puzzle.kind.startsWith('mate')||puzzle.kind==='save';
  return {accepted:exact?false:null};
}

export function pack(C,{state:s,kind,difficulty,line,alternatives=[],reply}){
  let bits='';
  function write(v,n){bits+=v.toString(2).padStart(n,'0');}
  write(s.mask,4);write(+(s.ep>=0),1);
  if(s.ep>=0)write(C.squares.indexOf(s.ep),6);
  write(s.half,7);
  for(const i of C.squares)write(+!!s.b[i],1);
  for(const i of C.squares)if(s.b[i])write(s.b[i]+6,4);
  return abc[kinds.indexOf(kind)]+difficulty+(s.turn===1?'w':'b')+' '+
    (bits+'00000').match(/.{6}/g).map(x=>abc[parseInt(x,2)]).join('')+' '+[line,...alternatives].map(path=>path.join('.')).join(',')+(reply?' '+reply:'');
}
const piece=p=>['','pawn','knight','bishop','rook','queen','king'][Math.abs(p)];
export function explain(C,{state:s,kind,line}){
  const end=line.reduce((t,u)=>{
    const m=C.moves(t).find(m=>C.uci(m)===u);
    if(!m)throw Error('Illegal puzzle move '+u);
    return C.after(t,m);
  },s);
  const from=line[0].slice(0,2),to=line[0].slice(2,4),last=line.at(-1).slice(2,4);
  const actor=piece(s.b[C.index(from)]),king=C.name(end.turn===1?end.w:end.k);
  if(kind.startsWith('mate')){
    const checks=[];
    C.attacked(end.b,C.index(king),-end.turn,checks);
    if(!checks.length)throw Error('Missing check');
    const i=checks[0],guards=[];
    C.attacked(end.b,i,-end.turn,guards);
    if(checks.length===2)return 'Both the '+piece(end.b[i])+' and the '+piece(end.b[checks[1]])+' give check, and the king has nowhere to go.';
    if(guards.length&&Math.max(...[0,1].map(j=>Math.abs(C.name(i).charCodeAt(j)-king.charCodeAt(j))))===1)
      return 'The '+piece(end.b[guards[0]])+' on '+C.name(guards[0])+' guards '+C.name(i)+', so the king can’t take the '+piece(end.b[i])+'.';
    const blocked=C.squares.find(j=>Math.max(Math.abs((j&7)-(C.index(king)&7)),Math.abs((j>>4)-(C.index(king)>>4)))===1&&end.b[j]*end.turn>0);
    if(blocked!==undefined)return 'The '+piece(end.b[i])+' checks from '+C.name(i)+' and the king’s own '+piece(end.b[blocked])+' blocks '+C.name(blocked)+'.';
    return 'From '+C.name(i)+' the '+piece(end.b[i])+' checks the king on '+king+' and no piece can get in the way.';
  }
  const target=piece(s.b[C.index(last)]);
  return ({
    fork:'On '+to+' the '+actor+' checks the king and attacks the '+target+' on '+last+' at the same time.',
    pin:'The '+target+' on '+last+' shields the king, so it can’t step off the line of attack.',
    skewer:'Once the king moves out of check, the '+target+' behind it on '+last+' is in reach.',
    discovery:'Moving the '+actor+' off '+from+' opens a line to the '+target+' on '+last+'.',
    remove:'Taking the guard on '+to+' leaves the '+target+' on '+last+' short of help.',
    overload:'The same piece guards '+to+' and '+last+', and taking back on '+to+' costs the '+target+'.',
    trap:'After the '+actor+' moves to '+to+', the '+target+' on '+last+' has no safe square.',
    save:'Only the king move to '+to+' keeps the pawn from winning the game.',
    defence:actor==='king'?'The king can escape to '+to+' and keep the game level.':
      s.b[C.index(to)]?'Taking the '+piece(s.b[C.index(to)])+' on '+to+' with the '+actor+' gets you out of check and keeps the game level.':
      'The '+actor+' blocks the check on '+to+' and keeps the game level.'
  })[kind];
}

 
 
export function distance(C,data,s){
  const x=C.squares.find(i=>s.b[i]&&Math.abs(s.b[i])!==6);
  if(x==null)return 254;
  const p=Math.abs(s.b[x]),black=s.b[x]<0;
  if(p===2||p===3)return 254;
  const sq=i=>C.squares.indexOf(i^(black?112:0));
  const w=sq(black?s.k:s.w),k=sq(black?s.w:s.k);
  return data[2*((([5,4,1].indexOf(p)*64+w)*64+k)*64+sq(x))+(s.turn===(black?1:-1))];
}
export function best(C,data,s){
  const strong=s.b.some(p=>Math.abs(p)!==6&&p*s.turn>0);
  return C.moves(s).map(m=>{
    const d=distance(C,data,C.after(s,m));
    return {m,d:d<254&&C.promo(m)?0:d};
  }).sort((a,b)=>strong?a.d-b.d:b.d-a.d);
}
export function practice(C,data,lesson,rng=Math.random){
  const pick=a=>a[Math.floor(rng()*a.length)];
  if(!lesson.piece)return C.parse(pick(lesson.starts));
  for(let n=0;n<10000;n++){
    const [w,k,x]=Array.from({length:3},()=>pick(C.squares));
    if(new Set([w,k,x]).size!==3||lesson.piece===1&&(x<16||x>=112))continue;
    if(lesson.id==='edge'&&![0,7].includes(x&7))continue;
    if(lesson.id==='opposition'&&Math.max(Math.abs((x&7)-(w&7)),Math.abs((x>>4)-(w>>4)))>2)continue;
    const s=C.parse('8/8/8/8/8/8/8/8 '+lesson.side+' - - 0 1');
    s.w=w;s.k=k;s.b[w]=6;s.b[k]=-6;s.b[x]=lesson.piece;
    const d=distance(C,data,s);
    if(d===255||C.end(s)||C.check(s)||d<5||(d===254)!==(lesson.goal==='draw'))continue;
    if(lesson.goal==='draw'&&(best(C,data,s).every(a=>a.d===254)||C.moves(s).some(m=>C.to(m)===x)))continue;
    return s;
  }
  throw Error('No practice position for '+lesson.id);
}

 
 
export function study(C,opening){
  function read(s,x){
    const moves=C.moves(s);
    const m=moves.find(m=>C.san(s,m,undefined,moves)===x);
    if(!m)throw Error('Unknown move '+x);
    return m;
  }
  const lines=[opening.main,...opening.branches];
  const root={state:C.parse(),next:{}};
  for(const [j,l] of lines.entries()){
    let node=root,s=C.parse();
    for(const [i,x] of l.split(' ').entries()){
      const m=read(s,x),u=C.uci(m);
      s=C.after(s,m);
      node=node.next[u]?? (node.next[u] ={san:x,state:s,next:{}});
      if(!j)node.idea=opening.why[i];
    }
  }
  return {root,replies:node=>Object.keys(node.next)};
}
 
 
export function replayGame(C,game){
  let state=C.parse();
  const history=[];
  return game.moves.split(' ').map((san,i)=>{
    const moves=C.moves(state);
    const m=moves.find(m=>C.san(state,m,undefined,moves)===san);
    if(!m||C.end(state,history,moves))throw Error('Invalid score at '+(i+1));
    const turn={state,history:history.slice(),move:C.uci(m),guess:game.guess.includes(i+1),note:game.notes[i+1]};
    history.push(C.key(state));
    state=C.after(state,m);
    return turn;
  });
}
export function today(ids,date){
   
  const year=date.getFullYear(),start=Date.UTC(year,0,1);
  const day=(Date.UTC(year,date.getMonth(),date.getDate())-start)/86400000;
  const offset=(new Date(start).getUTCDay()+6)%7;
   
   
  const weekday=(day+offset)%7;
  if(day<364)return ids[7*((Math.floor(day/7)+26*(year%2))%52)+weekday];
   
  return ids[weekday===0||day===365&&offset!==0?364:365];
}
export async function defend(C,data,s,analyse){
  if(C.end(s))return null;
  if(s.b.filter(Boolean).length===3)return C.uci(best(C,data,s)[0].m);
  const u=await analyse(s);
  if(!C.moves(s).some(m=>C.uci(m)===u))throw Error('Illegal reply');
  return u;
}
