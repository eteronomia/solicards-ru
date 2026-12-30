(()=>{
  const $=id=>document.getElementById(id);
  const t=JSON.parse($('cfg').textContent), button=$('party-card');
  let deck=[],at;
   
  const key='solicards-occasion-'+Soli.edition+'-'+location.pathname.split('/').filter(Boolean).pop();
  function save() {
    try { Soli.store.setItem(key,JSON.stringify({deck:deck.map(d=>d.join('|')),at,opt:$('opt').value})); } catch {}
  }
  function restore() {
    try {
      const s=JSON.parse(Soli.store.getItem(key));
      if(!s.deck.length || !s.deck.every(x=>t.items.includes(x)) || !Number.isInteger(s.at) || !s.deck[s.at] || ![...$('opt').options].some(o=>o.value===s.opt)) return false;
      deck=s.deck.map(x=>x.split('|')); at=s.at; $('opt').value=s.opt;
      show();
      return true;
    } catch { return false; }
  }
  function show() {
    button.replaceChildren();
    const [first,second]=deck[at];
    function line(tag,words) {
      const part=document.createElement(tag);
      part.textContent=words;
      button.append(part);
    }
    if(t.kind==='mime') {
      line('small',t.levels[+second-1]);
      line('strong',first);
    } else {
      line('small','Would you rather');
      line('strong',first);
      line('small','or');
      line('strong',second+'?');
    }
    line('span',(at+1)+' / '+deck.length+'  ·  '+(at+1===deck.length?'Shuffle':'Next')+' →');
    save();
  }
  function shuffle(){
    Soli.round?.();
    deck=t.items.map(s=>s.split('|')).filter(([,level])=>!+$('opt').value || level===$('opt').value);
    for(let i=deck.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [deck[i],deck[j]]=[deck[j],deck[i]];
    }
    at=0;
    show();
  }
  $('opt').onchange=$('new').onclick=shuffle;
  button.onclick=()=>{
    Soli.played();
    if(++at===deck.length) { Soli.told?.(false); shuffle(); }
    else show();
  };
  $('party-print').onsubmit=e=>{e.preventDefault();window.print();};
  if(!restore()) shuffle(); else Soli.round?.(at);
})();
