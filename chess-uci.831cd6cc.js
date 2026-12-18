// Loaded on demand. Only UCI strings cross the Stockfish worker boundary.
export async function connect(signal) {
  const worker=new Worker('/stockfish/stockfish-17.1-lite-single-03e3232.js');
  let fail;
  function terminate() {
    worker.terminate();
    fail?.();
  }
  signal.addEventListener('abort',terminate,{once:true});
  worker.onerror=worker.onmessageerror=terminate;
  function command(text,reply,timeout) {
    return new Promise((resolve,reject)=>{
      const timer=setTimeout(terminate,timeout);
      let score;
      function done() {
        clearTimeout(timer);
        worker.onmessage=fail=null;
      }
      fail=()=>{done();reject(Error('Stockfish unavailable'));};
      worker.onmessage=({data})=>{
        if(data.startsWith(reply)) {
          done();
          resolve({uci:data.split(' ')[1],score});
        } else if(data.startsWith('info ')&&!data.includes('bound')) {
          const m=data.match(/ score (cp|mate) (-?\d+)/);
          if(m) score=m[1]==='mate'?Math.sign(+m[2])*30000:+m[2];
        }
      };
      worker.postMessage(text);
    });
  }
  await command('uci','uciok',30000);
  await command('isready','readyok',5000);
  async function search(g,positions,review,ms) {
    const line=g.moves.map(Chess.uci);
    const start=g.fen?'fen '+g.fen:'startpos';
    async function go(i,time,forced=false) {
      worker.postMessage('position '+start+(i?' moves '+line.slice(0,i).join(' '):''));
      const {uci,score}=await command('go movetime '+time+(forced?' searchmoves '+line[i]:''),'bestmove ',time+5000);
      const move=Chess.moves(positions[i]).find(m=>Chess.uci(m)===uci);
      if(!move||forced&&uci!==line[i]) throw Error('Invalid Stockfish move');
      return {move,score};
    }
    if(!review) return (await go(line.length,Math.floor(ms))).move;
    // Compare the best move and the played move from the same side.
    const errors=[],time=Math.min(150,Math.max(20,Math.ceil(3000/line.length)));
    const end=Date.now()+4000;
    for(let i=line.length-1;i>=0&&Date.now()<end;i--) {
      if(positions[i].turn!==g.me) continue;
      const best=await go(i,time);
      if(best.move===g.moves[i]||best.score===-30000) continue;
      const played=await go(i,time,true);
      const loss=best.score-played.score;
      if(loss>=50) errors.push({i,loss,move:best.move});
    }
    return errors.sort((a,b)=>b.loss-a.loss).slice(0,2);
  }
  return {search};
}
