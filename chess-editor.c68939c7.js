 
 
export function edit({C,Board,dialog,T,X,letters,art,look,position,side,erase,close,icon}) {
  return new Promise(done=>{
    const home=C.parse(), ORDER=[6,5,4,3,2,1], castles=[[1,'O-O',6],[2,'O-O-O',6],[4,'O-O',-6],[8,'O-O-O',-6]];
    let s={...position,b:position.b.slice(),ep:-1}, rights=position.mask, hand=0, game, fault='';
    const word=v=>(v>0?T.white:T.black)+', '+T.pieces[Math.abs(v)-1], pick=(v,inside,name)=>'<button type="button" data-v="'+v+'" aria-label="'+name+'" aria-pressed="false">'+inside+'</button>';
    dialog.classList.add('ch-list','ch-setup');
    dialog.innerHTML=`<section><button type="button" class="ch-close" data-do="close" aria-label="${close}">×</button><h2>${X.setUp}</h2><div class="ch-place"></div>
      <div class="ch-tray">${[1,-1].map(p=>ORDER.map(a=>pick(a*p,art(a*p),word(a*p))).join('')).join('')}${pick(7,icon,erase)}</div>
      <div class="ch-quick"><button type="button" data-do="start">${X.start}</button><button type="button" data-do="empty">${X.empty}</button></div>
      <div class="ch-turns">${[1,-1].map(p=>`<label><input type="radio" name="ch-turn" value="${p}"><span>${p>0?X.whiteMoves:X.blackMoves}</span></label>`).join('')}</div>
      <div class="ch-castles" role="group" aria-label="${X.castling}"><b>${X.castling}</b>${castles.map(([bit,text,v])=>`<label><input type="checkbox" value="${bit}" aria-label="${(v>0?T.white:T.black)+' '+text}">${art(v)}<span dir="ltr">${text}</span></label>`).join('')}</div>
      <label class="ch-text"><span>${X.paste}</span><input dir="ltr" autocomplete="off" autocapitalize="off" spellcheck="false"></label>
      <div class="ch-foot"><p role="alert"></p><div class="ch-quick"><button type="button" class="go" data-do="play">${X.playOn}</button></div></div></section>`;
    const $=q=>dialog.querySelector(q), text=$('.ch-text input'), say=x=>{$('[role=alert]').textContent=fault=x;};
    const board=Board($('.ch-place'),{position:s,side,movable:'free',art,look,words:{white:T.white,black:T.black,pieces:T.pieces},onPlace:(i,j,v)=>{
       
      if(i<0&&j<0) return hold(hand===v?0:v);
      const b=s.b.slice();
      if(i<0) b[j]=v===7||b[j]===v?0:v; else { b[i]=0; if(j>=0) b[j]=v; }
      change({b});
    }});
    function hold(v) {
      hand=v; board.hold(v);
      for(const b of dialog.querySelectorAll('.ch-tray button')) b.setAttribute('aria-pressed',+b.dataset.v===v);
    }
     
    const possible=b=>castles.reduce((m,[bit],n)=>m|(b[n<2?4:116]===(n<2?6:-6)&&b[[7,0,119,112][n]]===(n<2?4:-4)?bit:0),0);
    function change(more,played) {
      game=played; if(fault) say('');
      s={...s,ep:-1,half:0,full:1,...more};
      const can=possible(s.b); s.mask=played?s.mask:rights&can;
      board.set({position:s});
      for(const e of dialog.querySelectorAll('.ch-castles input')) { e.disabled=!(can&e.value); e.checked=!!(s.mask&e.value); }
      for(const e of dialog.querySelectorAll('.ch-turns input')) e.checked=+e.value===s.turn;
      if(document.activeElement!==text||!played) text.value=C.fen(s);
    }
    function paste() {
       
      const r=(/^\s*\[\w+\s+"/.test(text.value)&&C.read(text.value))||C.read(text.value,['','',...letters]);
      if(!r) return say(text.value.trim()?X.badText:'');
      let p=C.parse(r.fen);
      if(r.fen&&!C.fault(p)) r.fen=C.fen(p);  
      for(const m of r.moves) {
        if(!C.moves(p).includes(m)) return say(X.badText);
        p=C.after(p,m);
      }
      rights=p.mask; change(p,r);
    }
    text.onchange=paste; text.onpaste=()=>setTimeout(paste); text.onfocus=()=>text.select();
    $('.ch-tray').onpointerdown=e=>{
      const v=+e.target.closest('button')?.dataset.v;
      if(v&&v!==7&&e.button===0) { e.preventDefault(); board.carry(v,e); }
    };
    let answer;
    dialog.onchange=e=>{
      if(e.target.name==='ch-turn') change({turn:+e.target.value});
      else if(e.target.type==='checkbox') { rights^=+e.target.value; change({}); }
    };
    dialog.onclick=e=>{
      const b=e.target.closest('button'), what=b?.dataset.do, v=+b?.dataset.v;
      if(v&&(v===7||!e.detail)) hold(hand===v?0:v);
      if(what==='start') { rights=15; hold(0); change({b:home.b.slice(),turn:1}); }
      if(what==='empty') { rights=15; hold(0); change({b:s.b.map(v=>Math.abs(v)===6?v:0)}); }
      if(what==='close'||e.target===dialog) dialog.close();
      if(what==='play') {
        if(fault===X.badText) return text.focus();  
        const p={...s,b:s.b.slice()}, bad=C.fault(p);
        if(bad) return say(X[{kings:'badKings',pawns:'badPawns',check:'badCheck'}[bad]]);
        const over=C.end(p);
        if(over) return say(T[over]);
        answer=game?.moves.length?{fen:game.fen,moves:game.moves}:{fen:C.fen(p),moves:[]};
        dialog.close();
      }
    };
     
    const gone=()=>{ if(dialog.open) return; dialog.removeEventListener('close',gone); dialog.classList.remove('ch-list','ch-setup'); dialog.onchange=null; dialog.innerHTML=''; done(answer); };
    dialog.addEventListener('close',gone);
    change({...position,b:s.b});  
    if(!dialog.open) dialog.showModal();
  });
}
