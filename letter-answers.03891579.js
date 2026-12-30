(() => {
  const $=id=>document.getElementById(id);
  const {answers}=JSON.parse($('cfg').textContent);
  const theme=$('lp-theme'), initial=$('lp-initial'), guess=$('lp-guess');
  const lookup=$('lp-lookup'), practice=$('lp-practice'), examples=$('lp-examples');
  const fields=[...practice.querySelectorAll('input')], themes=Object.keys(answers);
  const fold=s=>s.trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[\s\u2010\u2011-]+/g,' ');
  const matches=word=>fold(word).startsWith(initial.value.toLowerCase());

  function check(category,value) {
    if(!value.trim()) return 'Em branco.';
    if(!matches(value)) return 'Precisa começar com '+initial.value+'.';
    const key=fold(value), word=answers[category].find(w=>fold(w)===key);
    return word?'Está na lista: '+word+'.':'Não deu para confirmar. Pode valer mesmo assim.';
  }

  function clear() {
    examples.open=false;
    $('lp-feedback').textContent='';
  }
  function choose() {
    clear();
    guess.value='';
    const words=answers[theme.value].filter(matches);
    $('lp-words').textContent=words.join(' · ') || 'Ainda não temos exemplo para essa letra neste tema.';
    $('lp-hint').hidden=theme.value!=='Animal' || initial.value!=='N';
    $('lp-play').textContent='Jogar com '+initial.value;
  }
   
  $('palavras').addEventListener('keydown',e=>{
    if(e.key===' ' || e.key==='Enter') e.stopPropagation();
  });
  theme.onchange=initial.onchange=choose;
  guess.oninput=clear;
  examples.ontoggle=()=>{
    examples.querySelector('summary').textContent=examples.open?'Esconder exemplos':'Ver exemplos';
  };
  $('lp-check').onclick=()=>{
    if(!guess.value.trim()) guess.focus();
    $('lp-feedback').textContent=guess.value.trim()?check(theme.value,guess.value):'Escreva uma palavra para conferir.';
  };
  guess.onkeydown=e=>{
    if(e.key==='Enter' && !e.isComposing) {
      e.preventDefault();
      $('lp-check').click();
    }
  };

  function showRound(playing) {
    choose();
    lookup.hidden=playing;
    practice.hidden=!playing;
    $('palavras').setAttribute('aria-labelledby',playing?'lp-round':'lp-heading');
    $('lp-round').textContent='Rodada com '+initial.value;
    $('lp-done').textContent='';
    $('lp-finish').hidden=false;
    fields.forEach(field=>{
      field.value='';
      field.readOnly=false;
      field.nextElementSibling.textContent='';
    });
    (playing?$('lp-round'):theme).focus({preventScroll:true});
    $('palavras').scrollIntoView({block:'start'});
  }
  $('lp-play').onclick=()=>{
    Soli.played(true); Soli.round?.();
    showRound(true);
  };
  $('lp-back').onclick=()=>showRound(false);
  fields.forEach((field,i)=>{
    field.addEventListener('input',()=>Soli.moved?.());
    field.onkeydown=e=>{
      if(e.key!=='Enter' || e.isComposing || field.readOnly) return;
      e.preventDefault();
      (fields[i+1]||$('lp-finish')).focus();
    };
  });
  $('lp-finish').onclick=()=>{
    Soli.told?.(false);
    fields.forEach((field,i)=>{
      field.readOnly=true;
      field.nextElementSibling.textContent=check(themes[i],field.value);
    });
    $('lp-done').textContent='Fim da rodada. A turma decide o que vale.';
    $('lp-finish').hidden=true;
    $('lp-back').focus({preventScroll:true});
    $('palavras').scrollIntoView({block:'start'});
  };
  choose();
})();
