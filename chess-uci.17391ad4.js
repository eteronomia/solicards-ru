 
 
 
export const LEVELS={11:{elo:1950,nodes:20000},12:{}};
export async function connect(signal) {
  const worker=new Worker('/stockfish/stockfish-17.1-lite-single-03e3232.js');
  let fail, queue=Promise.resolve(), strength='';
  function terminate() {
    worker.terminate();
    fail?.();
  }
  signal.addEventListener('abort',terminate,{once:true});
  worker.onerror=worker.onmessageerror=terminate;
  function command(text,reply,timeout) {
    return new Promise((resolve,reject)=>{
      const timer=setTimeout(terminate,timeout);
      const lines=[];
      function done() {
        clearTimeout(timer);
        worker.onmessage=fail=null;
      }
      fail=()=>{done();reject(Error('Stockfish unavailable'));};
      worker.onmessage=({data})=>{
        if(data.startsWith(reply)) {
          done();
          resolve({uci:data.split(' ')[1],lines});
        } else if(data.startsWith('info ')&&!data.includes('bound')) {
          const m=data.match(/ score (cp|mate) (-?\d+)/), line=data.match(/ pv (.+)/);
          if(m) lines[(+data.match(/ multipv (\d+)/)?.[1]||1)-1]={score:m[1]==='mate'?(+m[2]>0?30000-2*m[2]+1:-30000-2*m[2]):+m[2],line:line?.[1].split(' ')};
        }
      };
      worker.postMessage(text);
    });
  }
  await command('uci','uciok',90000);
  await command('isready','readyok',5000);
   
  function ask(g,n,s,go,ms,{elo=0,count=1}={}) {
    const start=g.fen?'fen '+g.fen:'startpos', line=g.moves.slice(0,n).map(Chess.uci);
    const find=u=>Chess.moves(s).find(m=>Chess.uci(m)===u);
    const answer=queue.then(async()=>{
      const wanted=elo+'/'+count;
      if(strength!==wanted) {
        worker.postMessage('setoption name UCI_LimitStrength value '+!!elo);
        if(elo) worker.postMessage('setoption name UCI_Elo value '+elo);
        worker.postMessage('setoption name MultiPV value '+count);
        strength=wanted;
      }
      worker.postMessage('position '+start+(line.length?' moves '+line.join(' '):''));
      const {uci,lines}=await command('go '+go,'bestmove ',ms+5000);
      const move=find(uci);
      if(!move) throw Error('Invalid Stockfish move');
      return {move,score:lines[0]?.score,best:lines.map(x=>({move:find(x.line?.[0]),score:x.score,line:x.line})).filter(x=>x.move)};
    });
    queue=answer.catch(()=>{});
    return answer;
  }
  return {
     
    play(g,s,level,ms) {
      const {elo,nodes}=LEVELS[level];
      return ask(g,g.moves.length,s,(nodes?'nodes '+nodes+' ':'')+'movetime '+ms,ms,{elo}).then(x=>x.move);
    },
     
    look(g,n,s,{positions=100000,forced,count}={}) {
      return ask(g,n,s,'nodes '+positions+' movetime 1500'+(forced?' searchmoves '+Chess.uci(forced):''),1500,{count});
    }
  };
}
