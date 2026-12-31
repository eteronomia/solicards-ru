 
 
 
 
const FriendRules = (() => {
  const DAY=86400000;
  const cards=({game})=>game==='durak' || game==='perevodnoy';
   
   
  const maxMoves=game=>['ludo','carrom','parques','pachisi','senet'].includes(game)?4096:cards({game})?1200:game==='go'||game==='backgammon'?2048:1024;
  const full=(r,kind)=>r.end==null && (r.ply ?? r.moves?.length)>=maxMoves(r.game) && ['roll','move','stand'].includes(kind);
   
  const paper=['tictactoe','seabattle','dots','sos','hangman','scramble'], noUndo=['sungka','billiards','seabattle','hangman','scramble'];
  const record=v=>v!==null && typeof v==='object' && !Array.isArray(v);
  const integer=v=>Number.isSafeInteger(v) && !Object.is(v,-0);
  function settings({game,lang,options:o={},minutes=0,host=0}) {
    if (!record(o)) throw Error('Invalid options');
    const one=(v,list)=>{ if (!list.includes(v)) throw Error(); return v; };
    let options={};
     
    const level=(...more)=>one(o.level,[1,2,3,...more]);
    switch(game) {
      case 'rps': options={target:one(o.target,[1,2,3,5])}; break;
      case 'scramble': options={...(o.version===2?{version:2}:{}),level:one(o.level,[1,2,3]),seed:crypto.getRandomValues(new Uint32Array(1))[0]}; break;
      case 'mill': options={fly:o.fly!==false,protect:!!o.protect,brazil:lang==='pt'}; break;
      case 'yut': one(lang,['ko','en']); break;
      case 'pachisi': one(lang,['en']); break;
      case 'ur': case 'senet': one(lang,['en','ar']); break;
      case 'tafl': one(lang,['en','no','sv']); break;
      case 'morabaraba': options={fly:o.fly!==false,protect:!!o.protect,back:o.back!==false}; break;
      case 'checkers':
        if (lang==='th') { options={twenty:o.twenty!==false}; break; }
        options={big:o.big===2?2:!!o.big};
        if (!o.big && ['en','ru','it','pt'].includes(o.set)) options.set=o.set;  
        break;
      case 'billiards': options={mode:one(o.mode,['eight','black','nine','free','three','jp','kr','pins'])}; break;
      case 'crokinole': {
        const family=one(o.family??0,[0,1,2]);
        options=family===2?{family,players:4,first:drawBreak().first}:{family,first:toss()%2};
        break;
      }
      case 'carrom': {
        const family=one(o.family??0,[0,1,2,3]);
        options=family>=2?{family,players:4,...drawBreak()}:{family,toss:toss()%2};
        break;
      }
      case 'sungka':
        one(lang,['fil','en']);
        options={full:one(o.full??false,[false,true])};
        break;
      case 'oware': one(lang,['en','fr']); break;
      case 'ninehouses':
        one(lang,['kk','ru']);
        options={first:one(o.first??0,[0,1])}; break;
      case 'congklak': one(lang,['id']); break;
      case 'mancala': options={stones:[3,6].includes(o.stones)?o.stones:4};
        if (lang==='ja' && o.variant===1 || ['da','sv'].includes(lang) && o.variant===2) options.variant=o.variant;
        break;
      case 'go':
        one(lang,['en','ja','ko','zh','zh-TW','fr','de','tr','vi','th']);
        options={size:one(o.size??9,[9,13,19])}; break;
      case 'gomoku': options={size:[11,13].includes(o.size)?o.size:15,limit:+!!o.limit}; break;
      case 'reversi': options={size:o.size===6?6:8};
        if (lang==='de' && o.single===1) options.single=1;
        break;
      case 'backgammon':
        options={game:one(o.game,['bg','tavla','portes','plakoto','fevga','tavli','tabla','tapa','gul','narde','moultezim','shesh']),
          target:one(o.target,[1,3,5,7]),cube:!!o.cube && o.game==='bg' && ['en','az','fa','ka','kk','uz'].includes(lang)};
        break;
      case 'durak': case 'perevodnoy': {
        const players=one(o.players,[2,3,4,5,6]);
        const transfer=o.transfer ?? (game==='perevodnoy');
        options={players,level:game==='durak'?level(0):level(),pack:one(o.pack,players>4?[36,52]:[24,36,52]),
          lead:one(o.lead,[0,1,2]),transfer:!!transfer,ticket:!!transfer && !!o.ticket,
          pairs:players===4 && !!o.pairs,five:!!o.five,after:o.after!==false,swap:o.swap!==false};
        break;
      }
      case 'parques':
        one(lang,['es']);
        options={players:one(o.players,[2,3,4]),level:level(),all:!!o.all};
        break;
      case 'domino':
        one(lang,['id']);
        options={mode:8,players:one(o.players,[4]),level:level(0,4),passing:!!o.passing,bandung:!!o.bandung};
        break;
      case 'ludo': case 'yatzy':
        options={players:one(o.players,[2,3,4]),level:level(),
          ...(game==='ludo' ? {second:!!o.second,forced:!!o.forced} : {order:+!!o.order,variant:+!!o.variant})};
        break;
      case 'scopone':
        options={players:4,level:level(),target:one(o.target,[11,21]),nine:!!o.nine,napola:!!o.napola};
        break;
      case 'farkle':
        options={players:one(o.players,[2,3,4]),level:level(),
          ones:one(o.ones,[1000,300]),entry:one(o.entry,[0,500,1000]),pair:+!!o.pair};
        break;
      case 'shutbox':
        options={players:one(o.players,[2,3,4]),level:level(),
          tiles:one(o.tiles,[9,12]),one:one(o.one,[0,1,2]),read:+!!o.read};
        break;
      case 'tictactoe': options={kind:[4,5,9].includes(o.kind)?o.kind:3}; break;
      case 'dots': options={size:[3,4,6].includes(o.size)?o.size:5,edge:!!o.edge}; break;
      case 'sos': options={size:[6,10].includes(o.size)?o.size:8}; break;
      case 'seabattle': options={fleet:[1,2].includes(o.fleet)?o.fleet:0,again:!!o.again,touch:!!o.touch}; break;
      case 'janggi': one(lang,['ko']); break;
      case 'makruk':
        one(lang,['th']);
        options={auto:one(o.auto??1,[0,1])}; break;
      case 'hangman': case 'chess': case 'shogi': case 'xiangqi': case 'star': break;
      default: throw Error();
    }
    const language=typeof lang==='string' && (game==='sungka' && lang==='fil' || /^(?:[a-z]{2}|zh-TW|pt-PT)$/.test(lang));
    if (!language || !integer(host) || host<0 ||
        host>=(options.players||2) || ![0,5,10,15].includes(minutes) || (minutes && game!=='chess')) throw Error();
    return {game,lang,options,minutes,host,turn:options.first??0};
  }
   
   
  function create(config,now) {
    const c=settings(config), n=c.options.players;
    return {...c,boardRules:1,rev:0,moves:[],times:[],left:[c.minutes*60000,c.minutes*60000],since:0,expires:now+DAY,
      ...(n && {crew:Array(n).fill(0)}),...(paper.includes(c.game) && {score:[0,0,0]}),
      ...(c.game==='rps' && {points:[0,0]}),
      ...(['seabattle','rps','sungka'].includes(c.game) && {ready:[false,false]})};
  }

   
   
  function drawBreak() {
    const [bits]=crypto.getRandomValues(new Uint8Array(1));
    return {first:bits&3,toss:bits>>2};
  }
  function toss() {
    const a=new Uint8Array(1);
    do crypto.getRandomValues(a); while (a[0]>251);
    return a[0]%6+1;
  }
   
   
  const ludoGame=(C,r)=>!r.boardRules && r.moves.length && r.lang==='de' ? 'pl' :
    !r.boardRules && r.moves.length && r.lang==='en' ? 'tr' : C.game(r.lang);
  let book;
   
   
   
  const leader=(C,s)=>{
    if (!s.end) return;
    const won=C.winners(s), p=won.indexOf(true);
    return p===won.lastIndexOf(true)?p:-1;
  };
  const dice={
    scopone:{
      start:(C,r)=>C.start(r.options,r.prev,r.deal?{hand:r.deal.hand.map(h=>h.slice()),table:r.deal.table.slice()}:{hand:[[],[],[],[]],table:[]}),
      open:(C,r,s)=>s,
      turn:s=>s.turn,
      winner:(C,s)=>s.result?.over?s.result.p:undefined,
      roll:()=>false,
      play:(C,s,m,see,logged)=>Array.isArray(m)?C.play(s,m,logged):undefined,
      computer:(C,s,level,crew)=>['move',C.choose(s,s.turn,crew[(s.turn+2)%4]===1?level:Math.max(2,level))]
    },
    yut:{
      start:C=>C.start(),
      open:(C,r,s)=>s,
      turn:s=>s.turn,
      winner:(C,s)=>s.winner,
      roll(C,s,die) {
        if (!s.cast) return false;
        let mask=0;
        for (let i=0;i<4;i++) {
          const n=die();
          if (!integer(n) || n<1 || n>6) return false;
          mask|=(n&1)<<i;
        }
        return C.roll(s,mask);
      },
      play:(C,s,m)=>C.play(s,m)?m:undefined
    },
     
    get ur() { return this.yut; },
    get senet() { return this.yut; },
     
    pachisi:{
      start:C=>C.start(),
      open:(C,r,s)=>s,
      turn:s=>s.p%2,
      winner:(C,s)=>s.winner,
      roll(C,s,die) {
        if (!s.cast) return false;
        let mask=0;
        for (let i=0;i<6;i++) {
          const n=die();
          if (!integer(n) || n<1 || n>6) return false;
          mask|=(n&1)<<i;
        }
        return C.roll(s,mask);
      },
      play:(C,s,m)=>C.play(s,m)?m:undefined
    },
    backgammon:{
      start:(C,r)=>C.start(r.options,r.prev),
      open(C,r,s,die) {
        C.open(s,die);
        return s;
      },
      turn:s=>s.offer?1-s.p:s.p,
      winner:(C,s)=>s.result?.over?s.result.p:undefined,
      roll(C,s,die,keep) {
        if (keep || s.dice.length || s.offer || s.result) return false;
        C.roll(s,die); return true;
      },
      play(C,s,m,see,logged) {
        const by=s.p;
        if (m==='double') {
          if (!C.canDouble(s)) return;
          s.offer=true; s.did={by,word:m};
        } else if (m==='take' || m==='drop') {
          if (!s.offer) return;
          s.did={by:1-by,word:m}; C.respond(s,m==='take');
        } else {
           
          if (!Array.isArray(m) || !s.dice.length || s.offer || s.result) return;
          const thrown=s.dice;
          for (let k=0;k<m.length;k+=2) {
            const i=m[k], d=m[k+1];
            if (!logged && !C.legal(s).some(x=>x.i===i && x.d===d)) return;
            C.move(s,{i,d,j:Math.max(0,i-d)}); see();
          }
          if (!logged && C.legal(s).length) return;
          s.did={by,dice:thrown,steps:m};
          C.done(s);
        }
        return m;
      }
    },
    parques:{
      start(C,r) { let d=6; return C.start(r.options,()=>d--); },
      open:(C,r,s,die)=>C.start(r.options,die),
      turn:s=>s.p,
      winner:(C,s)=>s.over?s.p:undefined,
      roll:(C,s,die,keep)=>!keep && C.roll(s,die),
      play(C,s,m) { if(C.move(s,m)) return m; },
      computer(C,s,level) {
        const m=C.choose(s,level);
        return m?['move',C.code(m)]:['roll',0];
      }
    },
    ludo:{
       
      start(C,r) {
        const game=ludoGame(C,r);
        if (!C.games[game]) throw Error();
        let n=6;
        return C.start({...r.options,game},()=>n--);
      },
      open:(C,r,s,die)=>C.start({...r.options,game:ludoGame(C,r)},die),
      turn:s=>s.p,
      winner:(C,s)=>s.over?s.rank[0]:undefined,
      pass(C,s,see) {
        if (s.over || !s.d || C.legal(s).length) return;
        see(); s.did={by:s.p,die:s.face}; C.move(s);
      },
      roll(C,s,die,keep,see) {
        if (keep || s.over || s.d || s.bonus) return false;
        C.roll(s,die); s.face=s.d; s.note='';
        this.pass(C,s,see); return true;
      },
      play(C,s,m,see) {
        const list=C.legal(s), said=JSON.stringify(m), x=list.find(x=>JSON.stringify(C.code(list,x))===said);
        if (!x) return;
        s.recent=x.i; s.note=C.note(s,x); s.did={by:s.p,die:s.face};
        m=C.code(list,x); C.move(s,x); this.pass(C,s,see);
        return m;
      },
      computer(C,s,level) {
        if (!s.d) return ['roll',0];
        const chance=()=>[1,2,3,4].reduce(x=>(x+toss()-1)/6,0);  
        return ['move',C.code(C.legal(s),C.choose(s,level,chance))];
      }
    },
    yatzy:{
      start:(C,r)=>C.start(r.options,r.lang),
      open:(C,r,s)=>s,
      turn:s=>s.turn,
      winner(C,s) {
        if (!s.end) return;
        if (s.instant!=null) return s.instant;
        const all=s.sheets.map(x=>C.total(s.r,x)), top=Math.max(...all), p=all.indexOf(top);
        return p===all.lastIndexOf(top)?p:-1;
      },
      roll(C,s,die,keep,see) {
        if (s.roll ? !C.play(s,{hold:keep}) : keep) return false;
        if (keep) see();
        return C.play(s,'roll',()=>(die()-.5)/6);
      },
      play(C,s,m) {
        const by=s.turn;
        if (!C.play(s,{box:m})) return;
        s.did={by,box:m};
        return m;
      },
       
      computer(C,s,level) {
        if (!s.roll) return ['roll',0];
        if (book?.key!==s.r.key) book={key:s.r.key,...C.book(s.r)};
        const m=book.choose(s,Math.min(level,2));
        return m.box==null?['roll',m.hold]:['move',m.box];
      }
    },
     
    farkle:{
      start:(C,r)=>C.start(r.options),
      open:(C,r,s)=>s,
      turn:s=>s.turn,
      winner:leader,
      roll(C,s,die,keep,see) {
        if (s.roll ? !keep || !C.play(s,{hold:keep}) : keep) return false;
        if (keep) see();
        if (!C.play(s,'roll',()=>(die()-.5)/6)) return false;
        if (s.bust) { see(); C.play(s,'next'); }
        return true;
      },
      play(C,s,m) {
        if (!integer(m) || !C.play(s,{hold:m}) || !C.play(s,'bank')) return;
        return m;
      },
      computer(C,s,level) {
        if (!s.roll) return ['roll',0];
        const m=C.choose(s,level);
        return [m.go==='roll'?'roll':'move',m.hold];
      }
    },
     
    shutbox:{
      start:(C,r)=>C.start(r.options),
      open:(C,r,s)=>s,
      turn:s=>s.turn,
      winner:leader,
      roll(C,s,die,keep,see) {
        const pick=keep&4095;
        if (s.dice.length ? !pick || !C.play(s,{pick}) : pick) return false;
        if (pick) see();
        if (!C.play(s,keep>4095?'one':'two',()=>(die()-.5)/6)) return false;
        if (s.stuck) { see(); C.play(s,'next'); }
        return true;
      },
      play(C,s,m) {
        if (!integer(m) || m!==s.open || !C.play(s,{pick:m}) || !s.end) return;
        return m;
      },
      computer(C,s,level) {
        const m=C.choose(s,level);
        return m.pick===s.open ? ['move',m.pick] : ['roll',m.pick|(m.go==='one'?4096:0)];
      }
    }
  };
   
   
  function table(C,r,see) {
    const G=dice[r.game], sides=r.crew?r.crew.map((c,p)=>p):[0,1];
    let s=G.start(C,r), k=0, by, winner;
    const frame=(roll,last)=>see?.(s,{k,by,roll,last,turn:G.turn(s),winner});
    const numbers=e=>{ const q=[...e]; return ()=>+q.shift(); };
    for (const e of r.moves) {
      const roll=typeof e==='string' && !/^[a-z]/.test(e), mid=()=>frame(roll,false);
      by=k?G.turn(s):undefined;
       
      if (roll && !r.boardRules && s.inherited) C.done(s);
      if (!k) s=G.open(C,r,s,numbers(e));
      else {
        const [thrown,keep]=roll?e.split('/'):[];
        if (roll ? !G.roll(C,s,numbers(thrown),+keep||0,mid) : G.play(C,s,e,mid,true)===undefined) throw Error('Invalid move');
      }
      winner=G.winner(C,s); frame(roll,true); k++;
    }
    return {get s(){return s;},sides,get turn(){return G.turn(s);},get winner(){return winner;},act(kind,m,die) {
      if (winner!=null || !k) return;
      const q=[], none=()=>{};
      let e;
      if (kind!=='roll') e=G.play(C,s,m,none);
      else if (G.roll(C,s,()=>{ const n=die(); q.push(n); return n; },m||0,none)) e=q.join('')+(m?'/'+m:'');
      if (e!==undefined) { winner=G.winner(C,s); k++; }
      return e;
    }};
  }
   
   
  function gapleView(r,seat) {
    const hide=(h,p)=>p===seat?h:Array(h.length).fill(null);
    return {...r,moves:r.moves.map(s=>!s || s.result?s:{...s,hand:s.hand.map(hide),dead:s.dead.map(hide)})};
  }
  function gapleStep(C,r,a) {
    const s=structuredClone(r.moves.at(-1));
    if(!C.play(s,a)) return false;
    r.moves.push(s);
    if(r.moves.length>4) r.moves[r.moves.length-5]=null;
    return true;
  }
   
  function settle(C,r,now,die,view) {
    if(r.game==='domino') {
      let s=r.moves.at(-1);
      while(!s.result && r.crew[s.turn] && r.moves.length<maxMoves(r.game)) {
        if(!gapleStep(C,r,C.choose(s,r.options.level))) throw Error('Invalid move');
        s=r.moves.at(-1);
      }
      r.turn=s.turn; r.end=s.result?.win; r.expires=now+DAY;
      return;
    }
    view?? (view =table(C,r));
    while (view.winner==null && !(r.game==='scopone' && view.s.result) && r.crew?.[view.turn] && r.moves.length<maxMoves(r.game)) r.moves.push(view.act(...dice[r.game].computer(C,view.s,r.options.level,r.crew),die));
    r.turn=view.turn; r.end=view.winner;
    if (view.s.instant!=null) r.reason='instant';  
    r.expires=now+DAY;
  }
   
   
  function cardTurn(C,r,move) {
    const s=r.deal;
    while (s.res==null && (move || r.crew[s.turn])) {
      const bout=s.table;
      C.play(s,move || C.choose(s,s.turn,r.options.level));
      move=null;
      if (++r.ply>=maxMoves(r.game) && s.res==null) s.res=-1;
      if (s.res!=null) {
        s.bout=bout;
        if (s.res>=0) s.losses.forEach((_,p)=>{
          if (p===s.res || s.o.pairs && p%2===s.res%2) s.losses[p]++;
        });
      }
    }
    r.turn=s.turn;
    r.end=s.res;
  }
   
   
  function visible(r,seat) {
    if (!cards(r) || !r.deal) return r;
    const {hand,deck,out,table,att,def,slot,ts,trump,turn,phase,limit,round,shown,swapped,
      history,losses,bout,res}=r.deal;
    const finished=res!=null;
    return {...r,deal:{table,att,def,slot,ts,trump,turn,phase,limit,round,shown,swapped,res,
      hand:hand.map((h,p)=>finished || p===seat ? h : Array(h.length).fill(null)),
      stock:deck.length,discard:out.length,...(finished && {history,losses,bout})}};
  }
  function begin(C,r,now,die=toss) {
    r.since=now; r.expires=now+DAY; r.boardRules=1;
    if (cards(r)) {
      const old=r.deal;
      r.deal=C.start(C.nextFirst(old,r.options),r.options);
      r.deal.history=[];
      r.deal.losses=old?.losses || r.crew.map(()=>0);
      r.ply=0;
      r.no=(r.no||0)+1;
      return cardTurn(C,r);
    }
    if (r.game==='ninehouses') r.turn=r.options.first;
    if (r.game==='congklak' || r.game==='sungka' || r.game==='oware') {
      const roll=die();
      if (!integer(roll) || roll<1 || roll>6) throw Error('Invalid draw');
      r.options.first=roll%2;
      r.turn=r.game==='sungka'?0:r.options.first;
    }
    if (r.game==='domino') {
      r.moves=[C.start(r.options,r.prev)];
      r.no=(r.no||0)+1;
      return settle(C,r,now,die);
    }
    if (r.game==='chess') r.started=now;
    const G=dice[r.game];
    if (!G) return;
    if (r.game==='scopone') r.deal=C.deal(((r.prev?.round??-1)+1)%4,r.options.nine);
    const q=[];
    G.open(C,r,G.start(C,r),()=>{ const n=die(); q.push(n); return n; });
    r.moves=[q.join('')]; r.no=(r.no||0)+1;
    settle(C,r,now,die);
  }

  function replay(C,r,see) {
    if (cards(r)) return {s:r.deal,sides:r.crew.map((_,p)=>p),turn:r.turn};
    if(r.game==='domino') {
      if(see) r.moves.forEach((s,k)=>{ if(s) see(s,{k,last:true,turn:s.turn}); });
      return {s:r.moves.at(-1)||{},sides:[0,1,2,3],turn:r.turn,winner:r.end};
    }
    if (r.game==='hangman') return {s:r.round||{},sides:[0,1]};
    if (r.game==='rps') return {s:r.moves,sides:[0,1],winner:r.end};
    if (dice[r.game]) return table(C,r,see);
    const {game,lang,options:o,moves}=r;
    let s, sides, winner, reason, history=[];
    switch(game) {
      case 'go': s=C.start(o.size); sides=[1,2]; break;
      case 'makruk': s=C.start(o); sides=[1,-1]; break;
      case 'chess': s=C.parse(); sides=[1,-1]; break;
      case 'janggi': case 'shogi': case 'xiangqi': s=C.start(); sides=[1,-1]; break;
      case 'checkers': s=C.start(o.set || C.board(lang,o.big),o.twenty); sides=[s.turn,-s.turn]; break;
      case 'star': s=C.start(2); sides=s.order; break;
      case 'mill': case 'morabaraba': case 'tafl': s=C.start(o); sides=[0,1]; break;
      case 'billiards': s=C.start(o.mode); sides=[0,1]; break;
      case 'crokinole':
        s=C.start(o.family,o.first);
        sides=o.players===4?[0,1,2,3]:[0,1];
        break;
      case 'carrom':
        s=C.start(o.family,[0,0],[],o.first??0,o.toss);
        sides=o.players===4?[0,1,2,3]:[0,1]; break;
      case 'sungka': s=r.refill||C.start(r.since?o.first:0,o.full); sides=[0,1]; break;
      case 'ninehouses': s=C.start(o.first); sides=[0,1]; break;
      case 'oware': case 'congklak': s=C.start(r.since?o.first:0); sides=[0,1]; break;
      case 'mancala': s=C.start(lang==='tr',o.stones,0,o.variant); sides=[0,1]; break;
      case 'tictactoe': case 'dots': case 'sos': case 'seabattle': s=C.start(o); sides=[1,2]; break;
      default: s=C.start(game,lang,o); sides=[1,2];
    }
    function play(m) {
      if (winner!=null) return false;
      const p=s.turn;
      let w;
      switch(game) {
        case 'chess':
          if (!C.moves(s).includes(m)) return false;
          history.push(C.key(s)); s=C.after(s,m);
          reason=C.end(s,history);
          if (reason) w=reason==='mate'?p:0;
          break;
        case 'janggi': case 'makruk': case 'shogi': case 'xiangqi':
          if (!C.play(s,m)) return false;
          w=s.result?.winner; reason=s.result?.why;
          if (game==='makruk' && reason==='mate' && C.finalReply(s)) reason='finalMate';
          break;
        case 'mill': case 'morabaraba': case 'checkers': case 'tafl': {
          const move=C.moves(s).find(x=>JSON.stringify(game==='checkers'?x.path:game==='tafl'?[x.from,x.to]:[x.from,x.to,x.take])===JSON.stringify(m));
          if (!move) return false;
          s=C.after(s,move); w=C.result(s); break;
        }
        case 'star': {
          const legal=C.moves(s);
          if (!Array.isArray(m)||m.length<2||!legal.list.some(x=>x[0]===m[0])) return false;
          const step=m.length===2 && C.options(s,[m[0]],legal).steps.includes(m[1]);
          if (!step && (!m.slice(1).every((j,i)=>C.options(s,m.slice(0,i+1),legal).hops.includes(j)) ||
              !C.options(s,m,legal).done)) return false;
          s=C.after(s,m); w=s.winner; break;
        }
        case 'sungka':
          if (!C.valid(s,m)) return false;
          s=C.after(s,m); w=s.winner; break;
        case 'ninehouses':
        case 'oware': case 'congklak':
          if (!C.moves(s).includes(m)) return false;
          s=C.after(s,m); w=s.winner; break;
        case 'reversi':
          if (!C.play(s,m)) return false;
          w=s.winner; break;
        case 'mancala':
          if (!C.moves(s).includes(m)) return false;
          s=C.after(s,m);
          if (s.end) w=[1,-1,0][1+C.result(s)];
          break;
        case 'billiards': case 'crokinole': case 'carrom': case 'scramble':
          if (!C.play(s,m)) return false;
          w=s.winner; break;
        case 'seabattle':
           
          if (!Array.isArray(m)) return C.legal(s,m);
          if (m.length!==2||!C.play(s,m[0],m[1])) return false;
          w=s.winner; break;
        default:
          if (!Number.isInteger(m)||!C.play(s,m)) return false;
          w=s.winner;
      }
      if (w!=null) winner=sides.indexOf(w);
      return true;
    }
    for (let m of moves) {
       
       
      if (!r.boardRules && game==='checkers' && s.id==='es' && !C.sets.es.cells.includes(m[0]))
        m=m.map(i=>i^7);
      if (!play(m)) throw Error('Invalid move');
    }
    if (game==='oware' && r.reason==='agreed') {
      s=C.settle(s,'agreed'); winner=s.winner;
    }
    return {s,sides,turn:sides.indexOf(s.turn),winner,reason,advance(m) {
      if (!play(m)) return;
      return {turn:sides.indexOf(s.turn),winner,reason};
    }};
  }
  function deadline(r,turn) {
    return r.minutes && r.since && r.end==null ? r.since+r.left[turn] : Infinity;
  }
   
  const drawOpen=(C,r,seat)=>r.game==='pachisi' && !!r.since && r.end==null && C.mayDraw(replay(C,r).s,seat);
   
  function change(C,r,seat,a,now,local=false,{here=[],taken=[],die=toss,hidden=[]}={}) {
    const {turn,crew}=r, gaple=r.game==='domino', G=dice[r.game];
    const doubles=['carrom','crokinole'].includes(r.game) && crew;
    if(doubles && (a?.kind==='start' || a?.kind==='stand')) return false;
    if (r.minutes) now=Math.max(now,r.since);
    if (!record(a) || !integer(seat) || (a.kind==='left' ? seat!==-1 : seat<0 || seat>=(crew?.length||2))) return false;
    if (cards(r) && !['move','start','stand','rematch','yes','no','left'].includes(a.kind)) return false;
    const m=a.move;
    if (a.kind==='move' && !(integer(m) || Array.isArray(m) && m.length<=121 && m.every(integer) ||
        r.game==='backgammon' && ['double','take','drop'].includes(m) ||
        r.game==='hangman' && typeof m==='string' && m.length<=96)) return false;
    if (a.kind==='roll' && m!==undefined && (!integer(m) || m<0 || m>({yatzy:30,farkle:63,shutbox:8191}[r.game]||0))) return false;
    if (r.game==='sungka' && a.kind==='move') {
      if (!r.since || r.end!=null || !integer(m) || !Array.isArray(hidden) || full(r,a.kind)) return false;
      const view=replay(C,r);
      if (view.s.pair) {
        if (r.ready[seat] || !C.moves(view.s,seat).includes(m)) return false;
         
        if (a.rev!==r.rev && !(r.ready[1-seat] && a.rev===r.rev-1)) return false;
        if (!r.ready[1-seat]) {
          hidden[seat]=m;
          r.ready[seat]=true;
          r.turn=1-seat;
          r.rev++; r.expires=now+DAY;
          return true;
        }
        const pair=seat?[hidden[0],m]:[m,hidden[1]];
        const next=view.advance(pair);
        if (!next) return false;
         
         
        if (r.moves.length) {
          r.refill=view.s;
          r.basePly=(r.basePly||0)+r.moves.length;
          r.moves=[];
        }
        r.moves.push(pair);
        r.ready.fill(false); hidden.length=0;
        r.turn=next.turn; r.end=next.winner;
        r.since=now; r.expires=now+DAY; r.rev++;
        delete r.offer;
        return true;
      }
    }
    if (r.game==='rps') {
       
      if (r.end==null) {
        if (!r.since || a.kind!=='move' || !integer(m) || m<0 || m>2 || r.ready[seat] || full(r,a.kind)) return false;
        if (a.rev!==r.rev && !(r.ready[1-seat] && a.rev===r.rev-1)) return false;
        hidden[seat]=m; r.ready[seat]=true;
        if (r.ready[1-seat]) {
          const [a,b]=hidden, winner=(a-b+3)%3===1?0:1;
          r.moves.push([a,b]);
          if (a!==b && ++r.points[winner]===r.options.target) r.end=winner;
          else if (r.moves.length===maxMoves(r.game)) r.end=-1;
          r.ready.fill(false); hidden.length=0;
        }
        r.rev++; r.expires=now+DAY;
        return true;
      }
      if (!['rematch','yes','no'].includes(a.kind)) return false;
    }
     
     
    if (a.kind==='place') {
      if (r.game!=='seabattle' || r.end!=null || r.ready[seat] || !C.valid(a.move,r.options.fleet,r.options.touch)) return false;
      const rev=a.rev===undefined ? 0 : a.rev;
      if (rev!==r.rev && !(r.ready[1-seat] && rev===r.rev-1)) return false;
      hidden[seat]=a.move.map(ship=>[...ship]);
      r.ready[seat]=true; r.expires=now+DAY; r.rev++;
      return true;
    }
     
    const sit=()=>crew && (r.crew=crew.map((c,p)=>local?0:!taken[p]?1:here[p]?0:2));
    if (deadline(r,turn)<=now) {
      const {s,sides}=replay(C,r);
      const other=sides[1-turn];
      r.end=s.b.some(v=>v*other>0 && v*other<6)?1-turn:-1;
      r.reason='timeout'; r.left[turn]=0;
    } else if (a.rev!==r.rev || !local && full(r,a.kind)) return false;
    else if (!r.since) {
      if (a.kind!=='start' || !crew || here.filter(Boolean).length<2) return false;
      sit(); begin(C,r,now,die);
    } else if (a.kind==='move' || G && a.kind==='roll') {
      const wing=r.game==='janggi' && C.wing(m);
      if (r.end!=null || (wing ? !local && wing!==1-2*seat : turn!==seat)) return false;
      if (cards(r)) {
        const move=integer(m) && C.moves(r.deal)[m];
        if (!move) return false;
        cardTurn(C,r,move);
      } else if (gaple) {
        if(!Array.isArray(m) || m.length>2) return false;
        const a=!m.length?{pass:true}:m.length===1?{dead:m[0]}:{c:m[0],side:m[1]};
        if(!gapleStep(C,r,a)) return false;
        settle(C,r,now,die);
      } else if (r.game==='hangman') {
        if (!C.move(r,a.move,hidden)) return false;
      } else if (G) {
        const view=table(C,r), e=view.act(a.kind,a.move,die);
        if (e===undefined) return false;
        r.moves.push(e);
        settle(C,r,now,die,view);
      } else {
        const before=replay(C,r);
        let move=a.move;
        if (r.game==='seabattle') {
          if (!r.ready.every(Boolean) || !C.legal(before.s,move)) return false;
          move=[move,C.answer(hidden[1-seat],before.s,move)];
        }
        const next=before.advance(move);
        if (!next) return false;
        r.turn=next.turn;
        r.moves.push(move);
        if (r.minutes) {
          r.times.push([...r.left]);
          r.left[turn]-=Math.max(0,now-r.since);
        }
        r.end=next.winner; r.reason=next.reason;
      }
      r.since=now; r.expires=now+DAY;
    } else if (a.kind==='next' && G && r.end==null) {
       
      const {round,score,result,crawford,post}=table(C,r).s;
      if (!result) return false;
      r.prev={round,score,result,crawford,post};
      begin(C,r,now,die);
    } else if (a.kind==='stand' && crew && r.end==null) {
      if (!integer(m) || crew[seat]!==0 || m!==turn || crew[m]!==0 || !taken[m] || here[m]) return false;
      crew[a.move]=2;
      if (cards(r)) { cardTurn(C,r); r.expires=now+DAY; }
      else settle(C,r,now,die);
    } else if (a.kind==='resign' && r.end==null && crew?.[seat]!==1) {
      if (r.minutes) r.left[turn]=deadline(r,turn)-now;
      if (doubles) {
        r.end=1-(seat&1); r.reason='resign'; r.resigned=seat;
      } else if (crew?.filter(c=>c!==1).length>2) {
        crew[seat]=1; settle(C,r,now,die);
      } else {
        r.end=crew?crew.findIndex((c,p)=>c!==1 && p!==seat):1-seat;
        if (r.game==='scopone') r.end=1-seat%2;
        r.reason='resign';
        if (r.game==='hangman' && hidden[0]) r.round=C.view(r.lang,hidden[0],r.moves,true);
      }
    } else if (a.kind==='no' && r.offer) {
      delete r.offer;
    } else {
      const k=local?a.kind:r.offer?.kind;
      if (!local && !['yes','left'].includes(a.kind)) {
        if (r.offer || !(r.end==null?
          !gaple && !G && (a.kind==='undo' && r.moves.length && !noUndo.includes(r.game) ||
            a.kind==='draw' && r.game!=='star' && r.game!=='go' && !paper.includes(r.game)) || a.kind==='draw' && drawOpen(C,r,seat):a.kind==='rematch')) return false;
        r.offer={kind:a.kind,seat,...(crew && {yes:[seat]})}; r.rev++; return true;
      }
      if (!local) {
         
        const yes=r.offer?.yes;
        if (a.kind==='yes' ? !r.offer || (yes?yes.includes(seat):seat===r.offer.seat) : !yes) return false;
        if (yes) {
          if (a.kind==='yes') yes.push(seat);
          if (here.filter(Boolean).length<(doubles?4:2) || here.some((h,p)=>h && !yes.includes(p))) {
            if (a.kind==='yes') r.rev++;
            return a.kind==='yes';
          }
        }
      }
      if (k==='undo' && !G && r.moves.length && !noUndo.includes(r.game)) {
        r.moves.pop(); r.turn=replay(C,r).turn;
        if (r.minutes) r.left=r.times.pop();
        r.since=now;
      } else if (k==='draw' && (r.game==='pachisi'?!local || drawOpen(C,r,seat):!G) && r.game!=='star' && r.game!=='go' && !paper.includes(r.game)) {
        if (r.minutes) r.left[turn]=deadline(r,turn)-now;
        r.end=-1;
        if (r.game==='oware') {
          r.reason='agreed'; r.end=replay(C,r).winner;
        }
        if (r.game==='shogi') {
          const result=C.impasse(replay(C,r).s);
          if (result) { r.end=[1,-1].indexOf(result.winner); r.reason=result.why; }
        }
      } else if (k==='rematch') {
         
        if (r.score) r.score[r.end<0?2:r.end===r.host?0:1]++;
        if (r.game==='hangman') { delete r.round; delete r.keyboard; hidden.length=0; }
        if (r.points) r.points.fill(0);
        if (r.ready) { r.ready=[false,false]; hidden.length=0; }
        if (r.game==='sungka') { delete r.refill; delete r.basePly; }
        if (r.game==='scramble') r.options.seed=crypto.getRandomValues(new Uint32Array(1))[0];
        if(gaple) r.prev={round:r.no,result:{win:r.end}};
        r.moves=[]; r.times=[]; r.left.fill(r.minutes*60000);
        r.turn=0; delete r.end; delete r.reason; if(!gaple) delete r.prev;
        sit();
        if (r.game==='crokinole') {
          r.turn=r.options.first;
          delete r.resigned;
        } else if (doubles) {
          Object.assign(r.options,drawBreak());
          r.turn=r.options.first;
          delete r.resigned;
        }
         
        if (!gaple && r.game!=='ludo' && !cards(r) && r.game!=='parques' && r.game!=='pachisi') {
          r.host=(r.host+1)%(crew?.length||2);
          if (crew) r.crew.unshift(r.crew.pop());
        }
        begin(C,r,now,die);
      } else return false;
    }
    delete r.offer;
    r.rev++;
    return true;
  }
  return {create,begin,replay,gapleView,deadline,change,toss,maxMoves,full,visible,cards};
})();
if (typeof module!=='undefined') module.exports=FriendRules;

;(function roomLanguages(rules, installed) {
  const create = rules.create;
  rules.create = (config, now) => {
    const {lang} = config;
    if (typeof lang!=='string' || Array.isArray(config)) throw Error('Invalid room');
    if (/^(?:[a-z]{2}|zh-TW|pt-PT)$/.test(lang)) return create(config, now);
    if (!installed.has(lang)) throw Error('Language unavailable');
    return {...create({...config,lang:'en'},now),lang};
  };
})(FriendRules,new Set([document.documentElement.lang]));
const Friends = (() => {
  const $=id=>document.getElementById(id), board=$('board')||$('signs'), lang=Soli.edition;
   
  const cfg=JSON.parse($('cfg').textContent), far=cfg.room;
  Object.assign(cfg,far);
  const {game,t:T,friends,many}=cfg, chess=game==='chess';
  const privateHand=!!far || game==='chinchon';
  const hangman=game==='hangman', scramble=game==='scramble', rps=game==='rps', paper=['tictactoe','seabattle','dots','sos','hangman','scramble'].includes(game), sea=game==='seabattle';
  const [forTwo,sameTwo,rotate,random,make,copy,offline,connected,left,waiting,retry,turnTwo,winsTwo,
    resign,draw,rematch,yes,no,white,black,resigned,again,cancel,declined,undo,share,copied,last,close,invalidInvite]=friends;
   
  const [title=forTwo,same=sameTwo,turnOf=T.toMove||turnTwo,winner=T.wins2||winsTwo,players,player,invite,start,fill,away,stand]=many||T.pairWords||[];
  const paired=game==='scopone';
  const cards=!far && FriendRules.cards(cfg), you=T.you;
  const parques=game==='parques';
  const gaple=game==='domino';
  const dice=paired || gaple || ['backgammon','ludo','parques','yatzy','farkle','shutbox','yut','pachisi','ur','senet'].includes(game);
   
  const sowing=game==='congklak'||game==='oware';
  const sungka=game==='sungka';
  const houses=game==='ninehouses';
  const ownResult=game==='janggi' || houses || game==='shogi' || game==='makruk';
  const pairedShots=game==='carrom'||game==='crokinole';
  const shotGame=pairedShots||game==='billiards';
  const match=parques?cfg.options.filter(o=>o.id==='all'):houses || sungka || game==='backgammon' || shotGame || game==='go' || game==='makruk'?cfg.options:[];
  const [short,leaveLabel,expired,full,clockRunning]=cfg.roomText||[];
  const names={undo,draw:game==='oware'?T.divide:draw,rematch:hangman?T.newWord:rematch,resign,yes,no};
  const sheet=$('hm-end') || $('end');  
  const panel=document.createElement('dialog'), status=document.createElement('div'), actions=document.createElement('div');
  panel.className='rules'; panel.id='friend-panel'; panel.setAttribute('aria-label',title);
  document.body.append(panel);
  status.id='friend-status'; status.setAttribute('role','status'); actions.id='friend-actions';
  const base=location.origin+location.pathname.replace(/^\/embed\//,'/');
  const choiceMode=new URLSearchParams(location.search).get('friend');
  const rotateBoard=!many && !paper && !['go','yut','pachisi','ur','senet','tafl'].includes(game);
  let C,options,apply,r,view,seat,local,auto,live,peer,link,id,key,socket,timeout,reconnect,offset=0;
  let fallback, labels, seatNames, moveLabel, pending=false, confirming=false;
  const localKey='together-'+location.pathname;
  let localSlot=localKey;
  let attempts=0, stable, halted=false, over=false, refused=false;
   
  let parked=false, sent=false;
  function park(on) {
    if (parked===on) return;
    parked=on;
    if (on) options.pause(); else options.resume();
  }
   
  let here=[], taken=[];
   
  let hidden=[], heading, endingDetail;
   
   
  let tape=[], step, beat, shown=0, playing=null;
   
  let edition=lang, guestSeat=false, draftUntil=0, inFlight;
  const group='solicards-seats', ref=guest=>id+(guest?'.guest':'');
   
   
  function seatRecord(guest,value,position) {
    const slot=ref(guest);
    try {
      const seats=JSON.parse(Soli.store.getItem(group)||'{}'), now=Date.now();
      let changed=false;
      for (const k of Object.keys(seats)) if (!(seats[k]?.until>now)) { delete seats[k]; changed=true; }
      if (value) {
        seats[slot]={key:value,until:now+720*3600000,lang:position?.lang};
        const saved=seats[slot+'.draft'];
        if (saved && position && saved.rev!==position.rev) delete seats[slot+'.draft'];
      }
      if (value===null) { delete seats[slot]; delete seats[slot+'.draft']; }
      if (changed || value!==undefined) {
        Soli.store.setItem(group,JSON.stringify(seats));
        Soli.expireSeats?.(group);
      }
      if (value===undefined && !seats[slot]) {
        const old=sessionStorage.getItem('seat-'+slot);
        if (old) sessionStorage.removeItem('seat-'+slot);
        if (/^[a-f0-9]{32}$/.test(old)) return {key:old};
      }
      return seats[slot];
    } catch {}
  }
   
   
  function draft(values) {
    if (!r || local || !id || !(draftUntil>Date.now())) return [];
    try {
      const seats=JSON.parse(Soli.store.getItem(group)||'{}'), slot=ref(guestSeat), name=slot+'.draft';
      if (seats[slot]?.key!==key) return [];
      const saved=seats[name], hand=r.table?.hand || r.deal?.hand[seat];
      if (values===undefined) {
        if (!saved || saved.rev!==r.rev || !Array.isArray(saved.items) || saved.until<=Date.now()) return [];
        return hand?saved.items.map(i=>hand[i]).filter(Number.isInteger):saved.items;
      }
      if (!values.length && !saved) return [];
      if (values.length) seats[name]={rev:r.rev,until:draftUntil,items:hand?values.map(c=>hand.indexOf(c)):values};
      else delete seats[name];
      Soli.store.setItem(group,JSON.stringify(seats));
      Soli.expireSeats?.(group);
    } catch {}
    return [];
  }
  const turn=()=>tape.length?step.turn:r.turn;
  const me=()=>view.sides[local?turn():seat], facing=(on=turn())=>view.sides[local&&auto?on:seat];
  const name=p=>labels[view.sides.indexOf(p)];
   
  const rest=()=>dice && !tape.length && r.end==null && view.s.result;
  const myTurn=()=>local || (sungka && view.s.pair ? !r.ready[seat] : seat===r.turn);
  const mayPlay=()=>!!r?.since && live && !pending && !tape.length && r.end==null && !rest() && myTurn();
  const count=()=>paired?4:pairedShots && +$('friend-family')?.value>=2?4:gaple?4:+$('friend-count')?.value||2;
   
  const land=()=>game==='checkers' && !options.big && options.variant && cfg.options.find(o=>o.id==='variant')?.sets?.[options.variant] || undefined;
  const config=()=>far?{game,lang,options:options.rules()}:privateHand?{game,lang}:rps?{game,lang,options:{target:+$('mode').value}}:({game,lang,
    options:{...options,...(land() && {set:land()}),...(many && {players:count(),level:+$('opt').value}),
      ...Object.fromEntries(match.map(o=>[o.id,o.values[$('friend-'+o.id)?.value]??options[o.id]??o.def]))},
    minutes:+$('friend-time')?.value||0,
    host:hangman || !$('friend-side')?0:$('friend-side').value==='?'?Math.floor(Math.random()*count()):+$('friend-side').value});
  const btn=(k,label=names[k])=>'<button type="button" data-f="'+k+'">'+label+'</button>';
  const question=s=>lang==='es'?'¿'+s+'?':s+(lang==='ar'?'؟':lang==='el'?';':lang==='fr'?' ?':/^(zh|ja)/.test(lang)?'？':'?');
  const choice=(id,label,values,names,pick)=>'<label class="opt">'+label+'<select id="'+id+'">'+
    values.map((v,i)=>'<option value="'+v+'"'+(v===pick?' selected':'')+'>'+names[i]+'</option>').join('')+'</select></label>';
  function show(html) {
    panel.innerHTML='<h2>'+title+'</h2>'+html+btn('close',close);
    if (!panel.open) panel.showModal();
    else panel.querySelector('input,select,button:enabled')?.focus();
  }
   
  function put(el,html) {
    if (el.html!==html) el.innerHTML=el.html=html;
  }
  function unavailable() {
    if (far && $('friend-url')) return show('<p role="status">'+offline+'</p>');
    if (!$('make-link')) return;
    $('make-link').outerHTML='<p role="status">'+offline+'</p>';
    const alternative=panel.querySelector('.friend-local');
    if (alternative) alternative.hidden=false;
  }
  const sides=all=>choice('friend-side',T.side||(cards?you:T.you),[...all.keys(),'?'],[...all,random]);
  const shared='solicards-parques-'+lang+'-family';
  function savedFamily() {
    try { return JSON.parse(Soli.store.getItem(shared)); } catch {}
  }
  function preview(all) {
    return '<p><strong>'+T.tables[+all]+'</strong></p><p>'+T.differences[+all]+'</p>';
  }
  const possible=()=>window.WebSocket && window.fetch && window.AbortController && !location.hostname.endsWith('github.io');
  function setup(problem) {
    if (far) {
       
      park(true);
      sent=false;
      invitation();
      return possible() ? create() : unavailable();
    }
    const n=many?Math.max(2,options.players):2;
    if (privateHand) {
      options.pause();
      show('<p>'+T.linkRules+'</p><p>'+T.parked+'</p><button class="done" id="make-link" data-f="create" disabled>'+make+'</button>');
    } else if (gaple) show('<p>'+T.inviteGaple+' · '+(options.passing?T.pass:T.discard)+'</p>'+sides(seatNames(4))+
      '<button class="done" id="make-link" data-f="create" disabled>'+make+'</button>');
    else if (rps) show('<button class="done" id="make-link" data-f="create" disabled>'+make+'</button>');
    else {
      const counts=cards && options.pack!==24 ? [2,3,4,5,6] : [2,3,4];
      show((many && !paired?choice('friend-count',players,counts,counts,n):'')+(hangman?'':sides(T.starters||seatNames(n)))+
      match.map(o=>choice('friend-'+o.id,o.label,[...o.values.keys()],o.names,o.values.indexOf(options[o.id]))).join('')+
      (parques?'<section id="friend-table">'+preview(options.all)+'</section>'+
        (savedFamily()?.r?.end==null && savedFamily()?.r?.since?btn('resume','Retomar en este celular'):''):'')+
      (chess?choice('friend-time',T.clock,[0,5,10,15],[T.none,5,10,15].map(n=>n+(n>0?' '+(T.minute||'min'):''))):'')+
      '<button class="done" id="make-link" data-f="create" disabled>'+make+'</button>'+
      (paired?'<p>'+T.pairs+'</p>':'<section class="friend-local"'+(inviting?' hidden':'')+'>'+btn('local',same)+
      (rotateBoard?'<label class="opt"><input id="friend-flip" type="checkbox" checked>'+rotate+'</label>':'')+'</section>'));
    }
    if (pairedShots) {
      const mode=$('friend-family');
      mode.onchange=()=>{ $('friend-side').closest('label').outerHTML=sides(seatNames(count())); };
      if (count()===4) mode.onchange();
    }
    if (parques) $('friend-all').onchange=e=>{ $('friend-table').innerHTML=preview(+e.target.value); };
    if (many && !paired && !gaple) $('friend-count').onchange=()=>{ $('friend-side').closest('label').outerHTML=sides(seatNames(count())); };
    if (problem) {
      const note=document.createElement('p');
      note.setAttribute('role','status');
      note.textContent=problem;
      panel.querySelector('h2')?.after(note);
    }
    if (chess) {
      const time=$('friend-time'), note=document.createElement('small');
      note.textContent=clockRunning;
      time.closest('label').after(note);
      time.onchange=()=>{ note.hidden=!+time.value; };
      time.onchange();
    }
    if (!possible()) return unavailable();
    const button=$('make-link');
     
    const ask=more=>fetch('/api/room',{cache:'no-store',signal:Soli.roomTimeout(4500)}).then(res=>{
      if (button!==$('make-link')) return;
      if (res.status!==204) unavailable();
      else button.disabled=false;
    }).catch(()=>{ if (button===$('make-link')) more ? ask(false) : unavailable(); });
    ask(true);
  }
  async function create() {
    const find=()=>$(far?'friend-url':'make-link'), button=find();
    if (!button || button.disabled) return;
    if (!far) button.disabled=true;
    try {
      const res=await fetch('/api/room',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify(config()),signal:Soli.roomTimeout(6000)});
      if (!res.ok) throw Error();
      const data=await res.json();
      if (!panel.open || local || button!==find()) return;
      id=data.id; key=data.key; edition=lang; inFlight=null; seatRecord(false,key); attempts=0; over=false;
      connect();
    } catch { if (button===find()) unavailable(); }
  }
  const table=()=>players+': '+taken.filter(Boolean).length+'\u00a0/\u00a0'+taken.length;
   
  const canStart=()=>!pairedShots && live && !r.since && here.filter(Boolean).length>1;
  function lobby() {
    if ($('friend-lobby')) put($('friend-lobby'),'<p><b>'+table()+'</b><small>'+(pairedShots?T.pairs:fill)+'</small></p>'+(canStart()?btn('start',start):''));
  }
  function invitation() {
    if (far) {
       
      if (!panel.open || !$('friend-url')) show('<p>'+far.send[0]+'</p><input readonly dir="ltr" id="friend-url" aria-label="'+make+'">'+
        '<div>'+btn('copy',copy)+(navigator.share?btn('share',share):'')+'</div>');
      const field=$('friend-url');
      field.value=link||'';
      field.onclick=()=>{ field.select(); sent=!!link; };
      for (const b of panel.querySelectorAll('[data-f=copy],[data-f=share]')) b.disabled=!link;
      return;
    }
    const group=taken.length>2;
    show((parques?preview(r.options.all):'')+(privateHand?'<p>'+T.linkRules+'</p>':'')+'<p>'+(privateHand?T.sendLink:group?invite:waiting)+'</p>'+(chess && r.minutes?'<small>'+clockRunning+'</small>':'')+'<input readonly dir="ltr" id="friend-url" aria-label="'+make+'">'+
      '<div>'+btn('copy',copy)+(navigator.share?btn('share',share):'')+'</div>'+(group?'<div id="friend-lobby"></div>':''));
    $('friend-url').value=link;
    $('friend-url').onclick=e=>e.target.select();
    lobby();
  }
   
  function callOff() {
    if (r && (r.since || sent)) return;
    if (r && live) send('cancel');
    const back=inviting && history.length>1 && document.referrer.startsWith(location.origin+'/');
    inviting=false;
    leaveHand();
    if (back) history.back();
  }
  function cancelJoin() {
    if (cards && r && !r.since && seat===r.host) send('cancel');  
    if (far) return callOff();
    if (inviting && !r?.since) {
      inviting=false;
      stop();
      id=null;
      if (history.length>1 && document.referrer.startsWith(location.origin+'/')) {
        asked=null;
        return history.back();
      }
      if (r) return location.replace(location.pathname);
    }
    if (cards && r && !r.since) {
      stop();
      return location.replace(location.pathname);
    }
    if (r) return;
    stop();
    id=null;
    if (location.hash.startsWith('#room=')) history.replaceState(null,'',location.pathname);
    if (fallback) { board.inert=false; fallback(); fallback=null; }
  }
  panel.oncancel=cancelJoin;
   
  let asked, inviting=false;
  panel.onclose=()=>{
    if (r) Soli.show(true);
    else if (!far) {
      if (privateHand) options.resume();
      if (asked) history.replaceState(null,'',location.pathname);
    }
  };
  panel.onclick=async e=>{
    const b=e.target.closest('button');
    if (e.target===panel) { cancelJoin(); return panel.close(); }
    if (!b) return;
    switch(b.dataset.f) {
      case 'create': return create();
      case 'start': return send('start');
      case 'copy':
        $('friend-url').select();
        sent=true;
        try { await navigator.clipboard.writeText(link); b.textContent=copied; }
        catch { if (document.execCommand('copy')) b.textContent=copied; }
        return;
      case 'share': sent=true; return navigator.share({url:link}).catch(()=>{});
      case 'join': return connect();
      case 'resume': return location.replace(location.pathname+'?familia#together');
      case 'local': return startLocal();
      case 'retry': attempts=0; connect(); return;
      case 'close': panel.close(); cancelJoin();
    }
  };
  function startLocal() {
    if (cards) {
      const n=count();
      cancelJoin();
      panel.close();
      return C.share(n);
    }
    stop(); over=halted=refused=inviting=false; link=fallback=null; local=live=true; auto=$('friend-flip')?.checked??rotateBoard; hidden=[];
    Soli.round?.();
    r=FriendRules.create(config(),Date.now()); FriendRules.begin(C,r,Date.now()); seat=r.host;
    history.replaceState({two:localSlot!==localKey},'',location.pathname+'#together');
    panel.close(); render();
  }
  let idle, pong;
  function watch(ws) {
    clearTimeout(idle);
    clearTimeout(pong);
    idle=setTimeout(()=>{
      if (socket!==ws) return;
      if (document.hidden || ws.readyState!==1) return watch(ws);
      ws.send('ping');
      pong=setTimeout(()=>{
        if (socket!==ws) return;
        stop();
        reconnect=setTimeout(connect,100);
        refresh();
      },7000);
    },25000);
  }
  function stop() {
    clearTimeout(idle); clearTimeout(pong);
    clearTimeout(timeout); clearTimeout(reconnect); clearTimeout(stable);
    const old=socket;
    socket=null; live=pending=false;
    old?.close();
  }
  function leaveHand() {
    stop();
    id=r=link=inFlight=null;
    history.replaceState(null,'',location.pathname+(far?'':location.search));
    if (panel.open) panel.close();
    actions.remove();
    document.body.classList.remove('with-friend');
    delete board.dataset.friend;
    delete board.dataset.peer;
    board.inert=false;
    if (!far) return options.resume();
    status.remove();
    document.body.classList.remove('far-hand');
    Object.assign($('new'),solitary);
    park(false);
  }
  function fail(final=false,problem=final?invalidInvite:offline) {
    stop();
    over=final;
    if (over) {
      inFlight=null;
      if (problem===expired || problem===full) seatRecord(location.hash.includes('.'),null);
      id=null;
      if (far) {
         
        if (r) leaveHand();
        else history.replaceState(null,'',location.pathname);
        park(true);
        return show('<p role="status">'+problem+'</p>');
      }
      if (privateHand) {
        leaveHand();
        fallback=null;
        return show('<p role="status">'+T.linkGone+'</p>');
      }
       
      if (r) return location.replace(location.pathname+(problem===expired?'?friend=expired':'?friend'));
      history.replaceState(null,'',location.pathname);
    }
    halted=true;
    if (r) {
      if (panel.open) panel.close();
      return refresh();
    }
    if (!over) return show('<p>'+offline+'</p>'+btn('retry',again));
     
    setup(problem);
  }
  function connect() {
    stop();
    halted=false;
    let ws;
     
    try { ws=socket=new WebSocket(location.origin.replace(/^http/,'ws')+'/api/room/'+id,[key,game+'.'+edition].flat()); }
    catch { return fail(); }
    timeout=setTimeout(()=>ws.onclose({code:1006}),8000);
    ws.onmessage=e=>{
      if (ws!==socket) return;
      watch(ws);
      if (e.data==='pong') return;
      clearTimeout(timeout);
      let data;
      try { data=JSON.parse(e.data); } catch { return fail(); }
      if (data?.r?.game!==game || data.r.lang!==edition) return fail(true);
      if (privateHand) {
        if (data.r.version!==1 || !!data.r.since!==!!data.r.table) return fail(true);
      } else if (!Array.isArray(data.r.moves)) return fail(true);
      else if (!r || r.rev!==data.r.rev) {
        try { FriendRules.replay(C,data.r); }
        catch { return fail(true); }
      }
      if (!live) stable=setTimeout(()=>{ attempts=0; },30000);
      key=data.key;
      guestSeat=!!data.guest;
      draftUntil=(data.expires??data.r.expires)-data.now+Date.now();
      seatRecord(guestSeat,key,data.r);
       
      const next=data.r;
      if (!r) {
        const moves=next.moves?.length;
         
        const played=next.ply || next.table?.step || next.table?.moves || next.ready?.[data.seat] ||
          (dice ? moves>1 : moves && (moves>1 || next.turn!==data.seat || rps));
        Soli.round?.(played);
        if (played && next.end==null && !dice && !privateHand) Soli.moved?.();
      } else if (r.end!=null && next.end==null || r.no!==next.no ||
                 r.table?.no!==next.table?.no || r.table?.result && !next.table?.result) Soli.round?.();
      if (data.accepted) Soli.played();
      const hash='#room='+id+(data.guest?'.guest':'');
      if (location.hash!==hash) {
        const query=privateHand && new URLSearchParams(location.search).has('daily')?location.search:'';
        history.replaceState(null,'',location.pathname+query+hash);
      }
      fallback=null;
      const first=!r, opened=!first && !r.since && data.r.since;
       
      const unchanged=r && (live || dice) && r.rev===data.r.rev && r.since===data.r.since && !pending;
      if (!privateHand && (!r || r.rev!==data.r.rev))
        refused=r?.offer && r.offer.seat===seat && !pending && !data.r.offer &&
          r.moves.length===data.r.moves.length && r.end===data.r.end;
       
       
      const resend=!live && inFlight && inFlight.rev===data.r.rev && seat===data.seat ? inFlight : null;
      inFlight=null;
      const asked=pending;
      r=data.r; seat=data.seat; peer=data.peer; live=true; pending=false;
      if (r.since) inviting=false;
      here=data.here||[]; taken=data.taken||[];
      if (sea) { hidden=data.fleets||[]; if (data.own) hidden[seat]=data.own; }
      offset=data.now-Date.now();
      link=data.invite?base+(parques?'?mesa='+Number(r.options.all):'')+'#room='+id+'.'+data.invite:null;
      if (first && link && !r.since) invitation();
      if ((!link || opened || first && r.since) && panel.open) panel.close();
      if ((first && r.since || chess && opened) && matchMedia('(pointer:coarse)').matches)
        requestAnimationFrame(()=>Soli.show(true));
      if (resend) return send(resend.kind,resend.move);
      if (!unchanged) return render(asked);
      if (!cards && r.crew && !pairedShots && !tape.length) apply();
      refresh();
    };
    ws.onclose=e=>{
      if (ws!==socket) return;
      stop();
      if (e.code===4001) return fail(true);
      if (e.code===4004) {
        const language=/^Language ([a-zA-Z-]+)$/.exec(e.reason)?.[1];
        const page=language && document.querySelector('link[hreflang="'+language+'"]');
        if (page && game==='go' && ['vi','th'].includes(lang) && ['vi','th'].includes(language) && edition!==language) {
          edition=language;
          return connect();
        }
        if (page) return location.replace(new URL(page.href).pathname+location.hash);
        return fail(true,e.reason==='Full'?full:e.reason==='Expired'?expired:offline);
      }
       
      if (e.code===4008) return fail();
      if (attempts>=3) {
        fail();
         
        if (id && !document.hidden) reconnect=setTimeout(connect,30000);
        return;
      }
      reconnect=setTimeout(connect,1800*2**attempts++);
      if (r) refresh();
    };
  }
  function send(kind,move) {
    if (!live || pending) return;
    const a={kind,move,rev:r.rev};
    if (local) {
       
      if (FriendRules.change(C,r,sea && !r.ready.every(Boolean)?+r.ready[0]:r.turn,a,Date.now(),true,{hidden})) {
        if (kind==='rematch' || kind==='next') Soli.round?.();
        if (['move','roll','place'].includes(kind)) Soli.played();
        render();
      }
    } else if (socket.readyState===1) {
      if (['move','roll','place','next'].includes(kind)) inFlight=a;
      pending=kind!=='sync'; socket.send(JSON.stringify(a));
      if (!hangman && !far && (kind==='move' || kind==='roll')) board.inert=true;
      clearTimeout(timeout);
      const ws=socket;
      timeout=setTimeout(()=>ws.onclose({code:1006}),7000);
    }
  }
  function play(m) {
    if (!r) return false;
    if (sungka) { if (mayPlay()) send('move',m); return true; }
    if (far) {
       
      if (!live || pending || r.table?.turn!==0 || r.table.done) return false;
      send('move',m);
      return true;
    }
    if (privateHand) {
      if (r.table?.turn===0 && !r.table.result) send('move',m);
      return true;
    }
    if (rps) { if (!board.inert) send('move',m); return true; }
    if (pairedShots && !mayPlay()) return true;
    if (game==='janggi' && C.wing(m)) {
      if (r.since && r.end==null && (local || C.wing(m)===1-2*seat) && FriendRules.replay(C,r).advance(m)) send('move',m);
      return true;
    }
    if ((dice || cards) ? mayPlay() : (local || seat===r.turn) && r.end==null && r.since && (hangman || FriendRules.replay(C,r).advance(m))) send('move',m);
    return true;
  }
   
  function record(asked) {
    const fresh=playing!==r.no;
    if (fresh) {
      clearTimeout(beat); beat=0;
      tape=[]; shown=playing===null?r.moves.length:0;
      playing=r.no;
    }
    const before=tape.length;
    view=FriendRules.replay(C,r,(s,f)=>{
       
      if (f.k>=shown && (f.last || game==='ludo' || s.bust || s.stuck || !local && f.by!==seat)) tape.push({...f,s:structuredClone(s)});
    });
    const news=tape.length>before;
    shown=r.moves.length;
     
    if (document.hidden || tape.length>40) tape=tape.slice(-1);
    if (news) { if (!beat) next(); }
     
    else if (!tape.length) apply(fresh || asked || r.end!=null ? structuredClone(view.s) : undefined);
  }
  function next() {
    beat=0;
    step=tape.shift();
    if (!step) return refresh();
    const wait=apply(step.s,step);
    refresh();
    if (tape.length) beat=setTimeout(next,Computer.delay(wait));
  }
  function leave() {
    stop();
    history.replaceState(null,'',location.pathname);
    location.reload();
  }
  function render(asked) {
    if (rps || privateHand) return refresh();
    if (dice || cards || pairedShots) labels=seatNames(r.options.players||2);
    if (local) { seat=r.host; offset=0; }
    if (dice) record(asked);
    else view=FriendRules.replay(C,r);
    if (local && parques && localSlot===localKey) try { Soli.store.setItem(shared,JSON.stringify({r})); } catch {}
    else if (game==='checkers') labels=view.sides[0]<0?[black,white]:[white,black];
    if (local && !hangman) try { sessionStorage.setItem(localSlot,JSON.stringify({r,auto,hidden})); } catch {}
    document.body.classList.add('with-friend');
    if (!chess && !hangman && !scramble) Computer.reset();
    if (!hangman && !ownResult && r.end==null && !rest()) EndShow.reset();
    if (!$('seeResult')) { if (!hangman && !scramble) sheet.hidden=true; board.closest('.desk').inert=false; }
    $('new').onclick=()=>{
      if (r.end!=null && !r.offer) return send('rematch');
      if (r.end==null && (r.ply || r.moves.length)) Soli.confirmNew(T,leave);
      else leave();
    };
    if (cards) {
      board.before(status);
      if (r.end==null) board.after(actions);
      else sheet.append(actions);
      apply(view.s,r,seat);
      return refresh();
    }
    const animation=!dice && apply(view.s,r,hidden);
    if (game==='mancala'||game==='mill'||game==='morabaraba'||game==='star'||game==='gomoku'||game==='reversi')
      board.classList.toggle('friend-flip',facing()===view.sides[1]);
    if (chess) { $('notice').before(status); $('notice').after(actions); }
    else { board.before(status); (game==='backgammon'?$('scoreline'):board).after(actions); }
     
    confirming=confirming && dice && r.end==null;
    if ((shotGame || houses || sungka || sowing) && animation) {
      const showing=view;
      if (houses || sungka || sowing) {
        put(status,houses || sungka?'':'<strong>'+turnOf.replace('{}',labels[view.s.last.p])+'</strong>');
        actions.inert=true;
      }
      animation.then(()=>{ if(view===showing) refresh(); });
    } else refresh();
  }
   
  function explainEnd(s,end,reason) {
    if (hangman) return s.cells?endingDetail(s):'';
    if (shotGame || (sungka || sowing) && s.winner!=null || gaple && s.result) return endingDetail(s).line;
    if (s.result && endingDetail) return endingDetail(s);
    if (reason) return reason;
    if (s.result?.why) return T[s.result.why];
    switch (game) {
      case 'yut': case 'pachisi': case 'ur': case 'senet': return s.winner==null?'':endingDetail(s);
      case 'parques': case 'ludo': return s.over ? T.ending.home : '';
      case 'yatzy': return s.instant!=null ? T.instant : s.sheets.map(x=>C.total(s.r,x)).join(' : ');
      case 'farkle': return s.scores.map(n=>n.toLocaleString(document.documentElement.lang)).join(' : ');
      case 'shutbox': return s.shut!=null ? '' : s.done.map(d=>d.rest).join(' : ');
      case 'seabattle': return s.winner ? T.ending.sunk : '';
      case 'star': return s.winner!=null ? T.ending.camp : '';
      case 'mancala': return s.variant===1 ? T.emptyRow : s.b[6]+' : '+s.b[13];
      case 'reversi': return C.count(s).slice(1).join(' : ');
      case 'mill': case 'morabaraba': case 'tafl':
        return T.ending[C.why(s)] || '';
      case 'checkers':
        if (end<0) {
          if (s.id==='es' && s.limit===24) return T.forzosa;
          const why=C.drawReason(s);
          return why==='fiveMoves' ? T.fiveMoves : T.ending[why] || '';
        }
        return s.b.some(v=>v*s.turn>0) ? T.ending.blocked : T.ending.captured;
      case 'gomoku':
      case 'tictactoe':
        if (!s.line.length) return '';
        return T.ending.row.replace('{}',game==='tictactoe' && s.kind!==9 ? C.lines[s.kind][0].length : s.line.length);
      default: return s.score?.join(' : ') || '';
    }
  }
   
  function refreshHand() {
    const {table,offer}=r, done=!!table?.result;
    const pause=halted?offline:!live?retry:!table?waiting:'';
    document.body.classList.add('with-friend');
    board.inert=false;
    board.dataset.peer=peer?'here':'away';
    board.dataset.friend=done?'end':pause?'wait':table.turn===0?'me':'other';
    apply(table,pause,r.rev,!peer && table?left:'');
    if (done) $('endgo').before(actions);
    else board.after(actions);
    put(actions,halted?btn('retry',again):link?btn('link',share):!done?'':pause?'<span>'+pause+'</span>':
      !offer?btn('rematch'):offer.seat===seat?rematch+'… '+btn('no',cancel):question(rematch)+' '+btn('yes')+btn('no'));
  }
   
  let solitary;
  function refreshTable() {
    const {table,offer}=r, out=$('new'), done=!!table?.over;
    document.body.classList.add('with-friend','far-hand');
    if (!status.isConnected) {
      solitary={textContent:out.textContent,onclick:out.onclick};
      out.before(status);
      out.textContent=leaveLabel;
      out.onclick=()=>{
        if (!r.since) { sent=false; callOff(); }
        else if (r.table.over) leave();
        else Soli.confirmNew({...T,sure:far.send[2],neu:leaveLabel},leave);
      };
    }
    const word=halted?offline:!live?retry:!r.since?waiting:peer?connected:left;
    put(status,'<span class="'+(live && peer?'online':'away')+(halted?' spoken-only':'')+'">'+word+'</span>');
    if (halted) status.after(actions);
    else if (done) $('endgo').before(actions);
    else board.after(actions);
    put(actions,halted?btn('retry',again):!live?'':link?btn('link',share):!done?'':
      !offer?btn('rematch'):offer.seat===seat?rematch+'… '+btn('no',cancel):question(rematch)+' '+btn('yes')+btn('no'));
    apply(table);
  }
  function refresh() {
    if (far) return refreshTable();
    if (houses || sungka || sowing) {
      if (board.dataset.turn==='sow') return;
      actions.inert=false;
    }
    if (privateHand) return refreshHand();
    if (rps) {
      board.inert=!live || !r.since || r.ready[seat] || r.end!=null || pending;
      const message=!live?retry:!r.since?waiting:!peer?left:r.ready[seat]?waiting:connected;
      put(actions,halted?btn('retry',again):!live?'':link?btn('link',share):
        r.end==null?'':!r.offer?btn('rematch'):r.offer.seat===seat?rematch+'… '+btn('no',cancel):
        question(rematch)+' '+btn('yes')+btn('no'));
      if (r.end!=null) Soli.told?.(!local && r.end===seat);
      apply(r,seat,message);
      return;
    }
     
    const busy=tape.length>0, {end}=busy?{}:r, s=busy?step.s:view.s, on=turn();
    const done=end!=null, can=live && !!r.since, between=rest(), crew=r.crew, n=view.sides.length;
    if (done && r.reason==='resign') Soli.round?.();
    else if (done || between) Soli.told?.(!local && (done ? end : between.p)===(paired ? seat%2 : seat));
    $('new').textContent=done && !r.offer?names.rematch:leaveLabel;
    const mine=(dice || cards)?mayPlay():!done && can && myTurn();
     
    board.inert=!paired && (dice || cards || scramble) && !mine && !(done && ['pachisi','ur','senet'].includes(game));
    board.dataset.ply=busy?step.k+1:(r.basePly||0)+(r.ply ?? r.moves.length);
    board.dataset.friend=done?'end':between?'next':!can?'wait':mine?'me':'other';
    const field=!dice && board.querySelector('.ch-play,.grid,.field,.tray,.squares,.wood');
    if (field) field.inert=!mine;
    const gone=crew ? view.sides.filter(p=>p!==seat && taken[p] && !here[p] && crew[p]!==1) : [];
    const presence=local?'':halted?offline:!live?retry:crew && n>2?gone.map(p=>away.replace('{}',labels[p])).join(' · '):
      peer?connected:r.since?left:waiting;
    if (cards) {
      const offer=r.offer, voted=offer?.yes?.includes(seat);
      const note=halted?offline:!live?retry:!r.since?waiting:presence===connected?'':presence;
      const turn=r.since && !done ? turnOf.replace('{}','№'+(on+1)) : '';
      put(status,[turn,you+' · №'+(seat+1),note,refused?declined:''].filter(Boolean).map(x=>'<span>'+x+'</span>').join(''));
      put(actions,halted?btn('retry',again):!live?'':done?
        (!offer?btn('rematch'):voted?rematch+'… '+btn('no',cancel):question(rematch)+' '+btn('yes')+btn('no')):
        (link?btn('link',share):'')+(!r.since && canStart()?btn('start',start):
          r.since && gone.includes(on) && !crew[on]?btn('stand',stand):''));
      lobby();
      return;
    }
    const doubles=pairedShots && n===4;
    const won=p=>p<0?T.draw:paired?p===seat%2?T.won:T.lost:winner.replace('{}',labels[p]);
    const gaveUp=hangman && done && r.reason==='resign';
    const headline=gaveUp?resigned:heading?.(r,{seat,local,done,can})??(done?won(end):between?won(between.p):(dice || doubles) && !r.since?n>2?table():waiting:turnOf.replace('{}',labels[on]));
    const loser=doubles?r.resigned:crew?crew.findIndex((c,p)=>c!==1 && p!==end):1-end;
    const points=r.options.target>1 && (between || done && view.s.result)?.points;
    if (game==='shogi') names.draw=C.impasse(s)?T.count:draw;
    const quitter=!sea ? labels[loser] : local ? T.player.replace('{}',loser===r.host?1:2) : loser===seat?T.you:T.friend;
    const reason=paired && r.reason==='resign'?resigned:gaveUp?'':done && r.reason==='resign'?quitter+' · '+resigned:points?'+'+points:done?T[r.reason]:'';
    const lastMove=dice?moveLabel(s):r.moves.length?moveLabel(view.s,r.moves.at(-1)):'';
    const disconnected=!local && !live && !done && !between;
    board.classList.toggle('disconnected',disconnected);
     
    const offer=r.offer, asked=offer && (offer.yes?.includes(seat) || offer.seat===seat);
    const prompt=disconnected?'':confirming?question(resign):offer&&!asked?question(offer.kind==='draw' && game!=='shogi' && game!=='oware'?T.draw:names[offer.kind]):'';
    const inlineWinner=game==='tictactoe' && done && !reason;
    status.hidden=inlineWinner && local && !offer;
    put(status,(inlineWinner || hangman && !disconnected && (done || !headline)?'':'<strong>'+(disconnected ? presence : headline)+'</strong>')+(reason?'<span>'+reason+'</span>':'')+
      (local?'':(sea || hangman?'':'<span>'+T.you+' · '+labels[seat]+(crew?.[seat]===1?' · '+resigned:'')+'</span>')+
        (!disconnected && presence && presence!==headline?'<span class="'+(live&&peer&&!gone.length?'online':'away')+'">'+presence+'</span>':''))+
      (chess && r.minutes && !done && !local && (!live || !peer) && r.since?'<span class="clock-running">'+clockRunning+'</span>':'')+
      (lastMove?'<span>'+last+' <b dir="ltr">'+lastMove+'</b></span>':'')+
      (refused?'<span>'+declined+'</span>':'')+
      (prompt?'<span class="spoken-only">'+prompt+'</span>':''));
     
    const absent=!doubles && can && !busy && !done && crew?.[r.turn]===0 && gone.includes(r.turn);
    const focused=actions.contains(document.activeElement) && document.activeElement.dataset.f;
    put(actions,halted?btn('retry',again):disconnected?'<span>'+retry+'</span>':(link?btn('link',share):'')+
      (!can?n>2 && canStart()?btn('start',start)+'<small>'+fill+'</small>':'':confirming?
      question(resign)+' '+btn('confirm',yes)+btn('cancel',no):offer?
      (asked?names[offer.kind]+'… '+btn('no',cancel):
        question(offer.kind==='draw' && game!=='shogi' && game!=='oware'?T.draw:names[offer.kind])+' '+btn('yes')+btn('no')):
      done?btn('rematch')+btn('leave',leaveLabel):(between?btn('next',T.nextGame):'')+(absent?btn('stand',stand):'')+
        (!dice && !sea && !hangman && !scramble && !sungka && game!=='billiards' && r.moves.length?btn('undo',T.cancel):'')+((!local||game==='oware'||game==='shogi'&&C.impasse(s))&&!dice&&!paper&&game!=='go'&&game!=='star' || game==='pachisi'&&can&&!busy&&C.mayDraw(s,on)&&(local||on===seat)?btn('draw'):'')+
        (crew && (crew[seat]===1 || local && n>2)?'':btn('resign'))));
    if ((game==='janggi' || game==='makruk') && $('undo')) {
      const undoMove=actions.querySelector('[data-f=undo]');
      $('undo').disabled=!undoMove;
      $('undo').onclick=()=>undoMove?.click();
    }
    if (focused && document.activeElement===document.body) actions.querySelector('[data-f="'+focused+'"]')?.focus({preventScroll:true});
    if (hangman) {
       
      sheet.hidden=!done;
      $('endgo').hidden=true;
      $('endh').textContent=done?headline:'';
      if (done && actions.parentNode!==sheet) sheet.append(actions);
    } else if (game==='go') {
       
      sheet.hidden=true;
    } else if (!ownResult && (done || between)) {
       
      const inline=paper || game==='gomoku' || game==='reversi';
      const detail=paired?reason:explainEnd(s,end,reason);
      $('endh').textContent=headline;
      if (paper && detail) $('endh').append(Object.assign(document.createElement('small'),{textContent:detail}));
      if (gaple && s.result) $('endb').innerHTML=endingDetail(s).table;
      else if (paired) $('endb').innerHTML=endingDetail(s).table;
      else if (shotGame || sowing && s.winner!=null) $('endb').innerHTML=endingDetail(s).table;
      else if ($('endb')) $('endb').textContent=[detail,!['pachisi','ur','senet'].includes(game) && lastMove].filter(Boolean).join(' · ');
      const line=sungka && detail?detail:[headline,detail].filter(Boolean).join(' · ');
      $('endgo').hidden=true;
      sheet.querySelector('.fan,.xqMedal')?.remove();
      sheet.append(actions);
      if (paired) CardReview.show(T,endingDetail(s).line || line,(done?end:between.p)===seat%2,'',!done);
      else EndShow.review(T,line,{inline,panel:sheet,plain:scramble,direct:game==='tictactoe' && end!==seat,won:pairedShots?false:(done?end:between.p)===seat,short:!done,anchor:chess?status:['pachisi','ur','senet'].includes(game)?board.querySelector('.pcHand,.urHand,.snHand'):inline && !scramble?board.querySelector('.tell,.status'):board});
    } else if (!ownResult) {
      EndShow.reset();
      $('endgo').hidden=false;
    }
    lobby();
  }
  actions.onclick=e=>{
    const k=e.target.closest('button[data-f]')?.dataset.f;
    if (!k) return;
    if (k==='retry') { attempts=0; connect(); refresh(); return; }
    if (k==='leave') return leave();
    if (k==='link') {
      if (!far) return invitation();
      sent=true;
      return navigator.share ? navigator.share({url:link}).catch(()=>{}) : invitation();
    }
    if (game==='oware' && local && k==='draw') {
      Soli.confirmNew({sure:T.agree,keep:T.keep,neu:T.divide},()=>send(k));
      return;
    }
    if (game==='shogi' && local && k==='draw') {
      const count=C.impasse(view.s);
      if (count) Soli.confirmNew({sure:question(T.count+' '+count.totals.join(' / ')),keep:T.keep,neu:T.count},()=>send(k));
      return;
    }
     
    if (game==='pachisi' && local && k==='draw') return Soli.confirmNew({sure:question(T.draw),keep:T.keep,neu:T.draw},()=>send(k));
    confirming=k==='resign';
    if (confirming || k==='cancel') {
      refresh();
      actions.querySelector('[data-f="'+(confirming?'cancel':'resign')+'"]')?.focus({preventScroll:true});
      return;
    }
    send(k==='confirm'?'resign':k,k==='stand'?r.turn:undefined);
  };
   
  function badge(p) {
    if (local || !r.crew || p===seat) return '';
    if (r.crew[p]) return '<svg class="seat-cpu" viewBox="0 0 24 24" role="img" aria-label="'+T.cpu+'"><path d="M3 4h18v12H3zM9 20h6M12 16v4"/></svg>';
    return taken[p]?'<i class="seat-dot '+(here[p]?'online':'away')+'" role="img" aria-label="'+(here[p]?connected:left)+'"></i>':'';
  }
  function mount(engine,rules,update,format,colors,headline,explain) {
    C=engine; options=rules; apply=update; moveLabel=format; heading=headline; endingDetail=explain;
    seatNames=typeof colors==='function'?colors:many?n=>Array.from({length:n},(_,i)=>player.replace('{}',i+1)):()=>colors||[white,black];
    labels=seatNames(2);
    const open=opener=()=>{
      document.querySelector('dialog[open]')?.close();
      setup(new URLSearchParams(location.search).get('friend')==='expired'?expired:undefined);
    };
    const entry=document.createElement('button');
    entry.id=game==='checkers' || dice || paper && !hangman && !scramble?'friend-start':'play-friend';
    entry.textContent=game==='crokinole'?T.friendsLabel:short||title;
    entry.setAttribute('aria-label',title);
    entry.title=title;
    entry.onclick=open;
    if (far) entry.remove();  
    else if (rps) {
      $('duel-link').onclick=open;
      $('signs').after(actions);
    }
    else if (privateHand) {
      entry.id='invite-hand'; entry.className='to-friend';
      entry.type='button';
      entry.textContent=T.inviteLabel;
      entry.removeAttribute('aria-label');
      entry.removeAttribute('title');
       
      const box=$('rulesBox');
      new MutationObserver(()=>{ if (!entry.isConnected) box.querySelector('.done').before(entry); }).observe(box,{childList:true});
    } else {
       
      const bar=document.body.classList.contains('embed') && $('day')?.closest('.bar-controls'), row=bar && bar.querySelector('#opt + .bar-actions');
      if (row) row.prepend(entry);
      else $('opt').after(entry);
    }
    document.addEventListener('click',e=>{
      if (!r && !id) return;
       
      const a=e.target.closest('.langs a[hreflang],#languages li a[hreflang]');
      if (a && r?.since && !local && !gaple && a.origin===location.origin &&
          Array.from(document.querySelectorAll('head link[hreflang]')).some(l=>new URL(l.href).pathname===a.pathname)) {
        const previous=a.hash;
        a.hash='#room='+id+(guestSeat?'.guest':'');
        setTimeout(()=>{ a.hash=previous; },0);
        return;
      }
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || !e.target.closest('a[href="#how"]')) return;
      e.preventDefault();
      $('how').scrollIntoView();
    });
    addEventListener('hashchange',()=>{ if (location.hash.startsWith('#room=')) location.reload(); });
    const room=location.hash.match(/^#room=([a-f0-9]{32})(?:\.(guest|[a-f0-9]{32}))?$/);
    if (room) {
      id=room[1];
      const host=seatRecord(false), saved=host || (room[2] && seatRecord(true));
      key=saved?.key;
       
       
      if (saved?.lang && !hangman && !scramble) edition=saved.lang;
      if (room[2] && room[2]!=='guest' && !host && !saved?.lang) {
         
        const own=key || Soli.newSeatKey();
        seatRecord(true,own);
        key=[room[2],own];
      }
      if (parques && Array.isArray(key)) {
        const all=new URLSearchParams(location.search).get('mesa')==='1';
        show(preview(all)+btn('join','Entrar a la partida'));
      } else if (key) connect(); else fail(true);
    } else if (!rps && !privateHand && !cards && !paired && (location.hash==='#together' || choiceMode==='local')) {
      const direct=choiceMode==='local';
      let saved;
      if (!hangman) try {
        saved=parques?savedFamily():JSON.parse(sessionStorage.getItem(localKey));
         
        if ((many || pairedShots) && (direct ? saved?.r?.options?.players>2 : history.state?.two)) {
          localSlot=localKey+'-two';
          saved=JSON.parse(sessionStorage.getItem(localSlot));
        }
        if (saved) FriendRules.replay(C,saved.r);
      } catch { saved=null; }
      if (hangman || direct && (!saved || saved.r.end!=null)) startLocal();
      else if (!saved) history.replaceState(null,'',location.pathname);
      else {
        Soli.round?.(saved.r.ply || saved.r.moves.length);
        r=saved.r; auto=saved.auto; hidden=saved.hidden||[]; seat=r.host; live=local=true; render();
        if (direct) history.replaceState({two:localSlot!==localKey},'',location.pathname+'#together');
      }
    } else if (choiceMode!==null) asked=()=>{
      open();
       
      const seats=$('friend-count');
      if (seats && !cards) { seats.value=2; seats.onchange(); }
    };
    function resume() {
      if (id && !local && !over && !socket && !document.hidden) { attempts=0; connect(); }
    }
    addEventListener('pagehide',()=>{ if (!local) stop(); });
    addEventListener('pageshow',e=>{ if (e.persisted) resume(); });
    addEventListener('offline',()=>{
      if (!local && socket && r?.since) {
        stop();
        reconnect=setTimeout(resume,30000);
        refresh();
      }
    });
    addEventListener('online',resume);
    document.addEventListener('visibilitychange',()=>{
       
      if (document.hidden && !local && r?.since) { stop(); return; }
      if (!document.hidden && !local && !pending && !over) {
        if (!socket) resume();
        else if (live && socket.readyState===1) send('sync');
      }
    });
  }
  let opener;
   
  function solo(start,preview) {
    if (r) return;
    if (far) {
      parked=true;  
      if (asked) { inviting=choiceMode==='invite'; asked(); }
      else if (!socket && !panel.open) park(false);
      return;
    }
    if (asked && choiceMode==='invite') {
      inviting=true;
      fallback=start;
      preview?.();
      asked();
    } else if (socket || (over || parques && id) && panel.open) {
      fallback=start;
      board.inert=true;
      preview?.();
    } else {
      start();
      asked?.();
    }
  }
   
  const place=ships=>send('place',ships);
  return {mount,solo,play,leaveHand,place,draft,open:()=>opener(),next:()=>send('next'),me,name,facing,badge,roll:keep=>{ if (mayPlay()) send('roll',keep); },
    get active(){return !!r;},get local(){return local;},get seat(){return seat;},get started(){return !!r?.since;},
    get mine(){return mayPlay();},get pending(){return pending;},get offset(){return offset;},tick:()=>send('timeout')};
})();
