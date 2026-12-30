 
var Banqi = (() => {
  const COVER = 8, GENERAL = 1, CANNON = 6, SOLDIER = 7;
  const counts = [0,1,2,2,2,2,2,5];
  const ranks = [-7,-6,-5,-4,-3,-2,-1,1,2,3,4,5,6,7];
  const pieces = ranks.flatMap(p => Array(counts[Math.abs(p)]).fill(p));
  const rays = Array.from({length:32}, (_,i) => [-4,4,-1,1].map(step => {
    const line = [];
    for (let j=i+step; j>=0 && j<32; j+=step) {
      if (Math.abs(step)===1 && (i>>2)!==(j>>2)) break;
      line.push(j);
    }
    return line;
  }));
  const side = s => s.red===null ? 0 : s.red===s.turn ? 1 : -1;
  const key = s => s.turn + String.fromCharCode(...s.board.map(p => 72+p));

  function deal(random=Math.random) {
    const faces = pieces.slice();
    for (let i=31; i>0; i--) {
      const j = Math.floor(random()*(i+1));
      [faces[i],faces[j]] = [faces[j],faces[i]];
    }
    const unseen = Object.fromEntries(ranks.map(p => [p,counts[Math.abs(p)]]));
    const state = {board:Array(32).fill(COVER), unseen, taken:[], turn:0, red:null,
      quiet:0, positions:[], last:null, result:null};
    return {faces,state};
  }

  function takes(p,q) {
    if (!p || !q || p===COVER || q===COVER || p*q>0) return false;
    const a=Math.abs(p), b=Math.abs(q);
    if (a===CANNON || (a===GENERAL && b===SOLDIER)) return false;
    return a<=b || (a===SOLDIER && b===GENERAL);
  }

   
  function targets(board,i) {
    const p=board[i], out=[];
    if (!p || p===COVER) return out;
    for (const line of rays[i]) {
      if (!line.length) continue;
      const j=line[0];
      if (!board[j] || takes(p,board[j])) out.push(j);
      if (Math.abs(p)!==CANNON) continue;
      let screen=false;
      for (const k of line) {
        if (!board[k]) continue;
        if (screen) {
          if (board[k]!==COVER && p*board[k]<0) out.push(k);
          break;
        }
        screen=true;
      }
    }
    return out;
  }

  function moves(s) {
    const out=[], color=side(s);
    if (s.result) return out;
    s.board.forEach((p,from) => {
      if (p===COVER) out.push({from,to:from});
      else if (p*color>0) for (const to of targets(s.board,from)) out.push({from,to});
    });
    return out;
  }

  function moved(board,{from,to},face) {
    const copy=board.slice();
    copy[from]=0;
    copy[to]=from===to ? face : board[from];
    return copy;
  }

   
  function play({faces,state:s},move) {
    const {from,to}=move, flip=from===to;
    if (!moves(s).some(m=>m.from===from && m.to===to)) throw Error('Illegal move');
    const capture=!flip && s.board[to], board=moved(s.board,move,faces[to]);
    const next={...s,board,turn:1-s.turn,last:{from,to,capture:capture || 0}};
    if (flip) {
      const p=board[to];
      if (s.red===null) next.red=p>0 ? s.turn : next.turn;
      next.unseen={...s.unseen,[p]:s.unseen[p]-1};
    }
    if (capture) next.taken=s.taken.concat(capture);
    next.quiet=flip || capture ? 0 : s.quiet+1;
    const id=key(next);
    next.positions=next.quiet ? s.positions.concat(id) : [id];
    if (capture && next.taken.filter(p=>p*capture>0).length===16)
      next.result={winner:s.turn,reason:'gone'};
    else if (!board.includes(COVER) && !moves(next).length)
      next.result={winner:s.turn,reason:'blocked'};
    else if (next.quiet>=60) next.result={winner:null,reason:'quiet'};
    else if (next.positions.filter(k=>k===id).length>=3) next.result={winner:null,reason:'repeat'};
    return {faces,state:next};
  }

   
  const value = p => [0,10,7,5,4,3,6,2][Math.abs(p)];
  function attacks(board,color) {
    const hit=new Set();
    board.forEach((p,i) => {
      if (p!==COVER && p*color>0)
        for (const j of targets(board,i)) if (board[j]) hit.add(j);
    });
    return hit;
  }
  const loss = (board,hit) => Math.max(0,...Array.from(hit,i=>value(board[i])));
  function pressure(board,color) {
    const hit=attacks(board,-color), own=attacks(board,color);
    return .18*loss(board,own)-loss(board,hit)-.15*hit.size;
  }
  function distribution(s) {
    const total=Object.values(s.unseen).reduce((a,b)=>a+b,0);
    return ranks.filter(p=>s.unseen[p]).map(p=>[p,s.unseen[p]/total]);
  }

   
   
  function exposure(board,color,odds) {
    let risk=0;
    board.forEach((q,i) => {
      if (q!==COVER) return;
      for (const [p,chance] of odds) {
        if (p*color>0) continue;
        board[i]=p;
        const values=targets(board,i).filter(j=>board[j]).map(j=>value(board[j])).sort((a,b)=>b-a);
        risk+=chance*((values[0] || 0)*.12+(values[1] || 0));
      }
      board[i]=COVER;
    });
    return risk;
  }

  function choices(s,level) {
    const color=side(s), odds=distribution(s);
    return moves(s).map(move => {
      const {from,to}=move, flip=from===to, gain=flip ? 0 : value(s.board[to]);
      if (flip) {
        let score=.65;
        if (level===3 && color) {
          for (const [p,chance] of odds) score+=chance*pressure(moved(s.board,move,p),color);
        }
        return {move,score,flip};
      }
      const board=moved(s.board,move), replies=attacks(board,-color);
      const safe=!replies.has(to);
      let score=gain;
      if (level===2) score-=loss(board,replies);
      if (level===3) {
        score+=pressure(board,color)-exposure(board,color,odds);
        if (!gain) {
          const foes=board.flatMap((p,i)=>p!==COVER && p*color<0 ? [i] : []);
          const distance=i=>Math.abs((i>>2)-(to>>2))+Math.abs(i%4-to%4);
          score-=.025*Math.min(12,...foes.map(distance));
        }
      }
      if (level>1 && gain && s.taken.filter(p=>p*color<0).length===15) score=100;
      if (level>1 && !gain && s.positions.includes(key({board,turn:1-s.turn}))) score-=.45;
      return {move,score,safe,flip};
    });
  }

  function choose(s,level=2,random=Math.random) {
    const options=choices(s,level), best=Math.max(...options.map(o=>o.score));
    const tied=options.filter(o=>Math.abs(o.score-best)<1e-8);
    return tied[Math.floor(random()*tied.length)]?.move;
  }
  return {COVER,pieces,deal,side,targets,moves,play,choices,choose};
})();
if (typeof module==='object') module.exports=Banqi;
(() => {
  const $=id=>document.getElementById(id);
  const cfg=JSON.parse($('cfg').textContent), T=cfg.t, B=Banqi;
  const key='solicards-banqi-'+Soli.edition;
  function read(k,fallback) {
    try { return JSON.parse(Soli.store.getItem(k)) ?? fallback; } catch { return fallback; }
  }
  function save(k,value) {
    try { Soli.store.setItem(k,JSON.stringify(value)); } catch {   }
  }
  let game=read(key,null) || B.deal(), level=read(key+'-level',2);
  let guides=read(key+'-moves',1), picked=-1, hint=null, timer;
  const board=$('board'), menu=$('opt');
  const portrait=matchMedia('(max-aspect-ratio: 1/1)');
  const glyph=p=>T.glyphs[p>0 ? 0 : 1][Math.abs(p)-1];
  const color=p=>p>0 ? T.red : T.black;
  const piece=p=>color(p)+glyph(p);
  const name=seat=>level ? (seat ? T.cpu : T.you) : (seat ? T.second : T.first);
  const seatName=seat=>name(seat)+(game.state.red===null ? '' : ' · '+(game.state.red===seat ? T.red : T.black));
  const human=()=>!game.state.result && (!level || !game.state.turn);
  const disc=p=>p===B.COVER ? '<span class="disc bqBack"></span>' :
    '<span class="disc'+(p>0 ? ' vermilion' : '')+'">'+glyph(p)+'</span>';

  board.innerHTML='<div class="xiangqi"><div class="bqSeats"><b data-seat="0"></b><b data-seat="1"></b></div>'+
    '<div class="bqLayout"><div class="bqTray" role="group"></div><div class="wood" dir="ltr"></div>'+
    '<div class="bqTray" role="group"></div></div><div class="bqStatus" role="status"></div></div>';
  const wood=board.querySelector('.wood'), seats=board.querySelectorAll('[data-seat]');
  const trays=board.querySelectorAll('.bqTray'), status=board.querySelector('.bqStatus');
  const cells=Array.from({length:32},(_,i)=>{
    const cell=document.createElement('button');
    cell.type='button';
    cell.onclick=()=>tap(i);
    wood.append(cell);
    return cell;
  });

  function describe({last,turn,result,board:b}) {
    if (result) {
      const title=result.winner===null ? T.draw : T.victory.replace('{}',seatName(result.winner));
      return title+'，'+T[result.reason];
    }
    if (!last) return T.opening;
    const {from,to,capture}=last;
    const action=from===to ? T.turned.replace('{}',piece(b[to])) : capture ?
      T.took.replace('{}',glyph(b[to])).replace('{}',glyph(capture)) : T.walked.replace('{}',glyph(b[to]));
    return action+'，'+T.nextTurn.replace('{}',name(turn));
  }

  function render() {
    const s=game.state, active=human(), targets=picked<0 ? [] : B.targets(s.board,picked);
    seats.forEach((seat,i)=>{
      seat.textContent=seatName(i);
      seat.classList.toggle('on',!s.result && i===s.turn);
      const taken=s.taken.filter(p=>p>0 ? i!==s.red : i===s.red);
      trays[i].setAttribute('aria-label',T.tray.replace('{}',name(i)));
      trays[i].innerHTML=taken.map(disc).join('');
    });
    cells.forEach((cell,i)=>{
      const p=s.board[i], legal=targets.includes(i), own=p!==B.COVER && p*B.side(s)>0;
      const row=portrait.matches ? i>>2 : i%4, column=portrait.matches ? i%4 : i>>2;
      const label=[T.cell.replace('{}',row+1).replace('{}',column+1),
        p===B.COVER ? T.covered : p ? piece(p) : T.empty];
      if (p===B.COVER && active) label.push(T.flip);
      if (legal) label.push(!p ? T.target : Math.abs(s.board[picked])===6 ? T.jump : T.capture);
      if (picked===i) label.push(T.selected);
      cell.setAttribute('aria-label',label.join('，'));
      cell.setAttribute('aria-disabled',String(!active || !(own || legal || p===B.COVER)));
      cell.classList.toggle('chosen',picked===i);
      cell.classList.toggle('legal',!!guides && legal);
      cell.classList.toggle('suggest',hint?.from===i || hint?.to===i);
      cell.classList.toggle('recent',s.last?.to===i || s.last?.from===i);
      cell.innerHTML=p ? disc(p) : '';
    });
    const text=describe(s);
    if (status.textContent!==text) status.textContent=text;
    $('hint').disabled=!active;
    Computer.free(active || !!s.result);
  }

  function update() {
    clearTimeout(timer);
    picked=-1; hint=null;
    save(key,game);
    render();
    if (!game.state.result && !human()) {
      timer=setTimeout(()=>play(B.choose(game.state,level)),Computer.delay(1100));
    }
  }

  function play(move) {
    if (human()) {
      Computer.keep();
      Soli.played();
    }
    game=B.play(game,move);
    update();
  }

  function tap(i) {
    if (!human()) return;
    const s=game.state, p=s.board[i];
    if (p===B.COVER) return play({from:i,to:i});
    if (picked>=0 && B.targets(s.board,picked).includes(i)) return play({from:picked,to:i});
    hint=null;
    picked=picked!==i && p*B.side(s)>0 ? i : -1;
    render();
  }

  Computer.undo(()=>game.state,state=>{ game.state=state; update(); });
  $('hint').onclick=()=>{
    if (!human()) return;
    picked=-1;
    hint=B.choose(game.state,3);
    render();
  };
  function fresh() {
    Computer.reset();
    Computer.forget();
    game=B.deal();
    update();
  }
  $('new').onclick=()=>game.state.last && !game.state.result ? Soli.confirmNew(T,fresh) : fresh();
  menu.value=level;
  menu.onchange=()=>{
    const next=+menu.value;
    if (!!level!==!!next) Computer.forget();
    level=next;
    save(key+'-level',level);
    update();
  };
  const panel=$('rulesBox'), moves=cfg.options[0];
  $('rules').onclick=()=>{
    panel.innerHTML='<h2>'+T.rules+'</h2><label class="opt"><span>'+moves.label+'<small>'+moves.note+
      '</small></span><select>'+moves.values.map((v,i)=>'<option value="'+v+'">'+moves.names[i]+'</option>').join('')+
      '</select></label><button class="done">'+T.done+'</button>';
    const list=panel.querySelector('select');
    list.value=guides;
    list.onchange=()=>{ guides=+list.value; save(key+'-moves',guides); render(); };
    panel.showModal();
  };
  panel.onclick=e=>{ if (e.target===panel || e.target.closest('.done')) panel.close(); };
  const sty=$('sty'), look=read('solicards-look',{table:'green'});
  const paint=()=>{ document.documentElement.dataset.table=look.table || 'green'; };
  $('style').setAttribute('aria-label',T.style);
  sty.innerHTML='<div>'+['green','blue','wine','night'].map(v=>
    '<button class="sw sw-table" data-v="'+v+'" aria-label="'+T.styles[v]+'"></button>').join('')+'</div>';
  sty.onclick=e=>{
    if (e.target===sty) sty.close();
    if (e.target.dataset.v) {
      look.table=e.target.dataset.v;
      save('solicards-look',look);
      paint();
    }
  };
  $('style').onclick=()=>sty.showModal();
  portrait.addEventListener('change',render);
  paint();
  update();
})();
