(()=>{
  const $=id=>document.getElementById(id);
  const t=JSON.parse($('cfg').textContent), button=$('party-card');
  let deck=[],at;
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
  }
  function shuffle(){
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
    if(++at===deck.length) shuffle();
    else show();
  };
  $('party-print').onsubmit=e=>{e.preventDefault();window.print();};
  shuffle();
})();
