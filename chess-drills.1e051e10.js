import {kinds,continuations} from '/chess-training.87cdbc71.js';

export const move=(C,s,u)=>C.moves(s).find(m=>C.uci(m)===u);
export function follow(C,start,line,letters){
  const positions=[start],moves=[],text=[];
  let s=start;
  for(const u of line){
    const m=move(C,s,u);
    if(!m) throw Error('Invalid line at '+u);
    text.push(C.san(s,m,letters));
    moves.push(m);
    positions.push(s=C.after(s,m));
  }
  return {positions,moves,text,state:s};
}
export function solution(p,played){
  const line=[...played];
  while(true){
    const [u]=Object.keys(continuations(p,line));
    if(!u) return line;
    line.push(u);
    const reply=continuations(p,line.slice(0,-1))[u];
    if(!reply) return line;
    line.push(reply);
  }
}
const square=s=>'\u2066'+s+'\u2069';
export function goal(p,t){
  const i=kinds.indexOf(p.kind);
  return i<3?t.ideas[i]:i===10?t.stop:i===11?t.escape:t.take.replace('@',square(p.line[2].slice(2,4)));
}
export function reason(C,p,line,t){
  let i=kinds.indexOf(p.kind)-1, a=line[0].slice(2,4), b=line[2]?.slice(2,4);
  if(i<2){
    const s=follow(C,p.state,line).state,k=s.turn===1?s.w:s.k,checks=[],guards=[];
    C.attacked(s.b,k,-s.turn,checks);
    const x=checks[0];
    C.attacked(s.b,x,-s.turn,guards);
    i=guards.length && checks.length===1 && [1,15,16,17].includes(Math.abs(k-x)) ? 1 : 0;
    a=C.name(x);
    if(i) b=C.name(guards[0]);
  }else if(p.kind==='discovery') a=line[0].slice(0,2);
  return t.reasons[i].replace('@',square(a)).replace('%',square(b));
}

 
export function canMate(C,s,left){
  if(!left||s.half>=100||C.insufficient(s))return false;
  for(const m of C.pseudo(s)){
    const t=C.after(s,m);
    if(C.check(t,s.turn)||left===1&&!C.check(t))continue;
    const replies=C.moves(t);
    if(!replies.length?C.check(t):t.half<100&&replies.every(r=>canMate(C,C.after(t,r),left-1)))return true;
  }
  return false;
}
export function escape(C,s,left){
  return C.moves(s).find(r=>!canMate(C,C.after(s,r),left));
}
export function launch(C,path,fen,line,side,level){
  const moves=line.map(u=>u.replace(/[qrbn]$/,x=>x.toUpperCase())).join('');
  return path+'#game='+moves+(fen&&fen!==C.start?'&fen='+fen.replaceAll(' ','_'):'')+
    '&practice='+(side===1?'w':'b')+level;
}
