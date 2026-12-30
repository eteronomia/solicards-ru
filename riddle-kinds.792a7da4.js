(() => {
  const $ = id => document.getElementById(id);
  const items = [...document.querySelectorAll('.rk-list details')];
  const kind = document.querySelector('.rk').dataset.kind;
  const key = 'solicards-riddles-known-'+Soli.edition;
  const button = $('rk-go'), known = $('rk-known'), note = $('rk-note');
  const read = () => {
    try { return JSON.parse(Soli.store.getItem(key)) || {}; }
    catch { return {}; }
  };
  const id = i => items[i].querySelector('strong').textContent;
  const last=read()[kind];
  let index = Math.max(0,items.findIndex(el=>el.querySelector('summary').textContent===last));
  const hint=$('rk-hint'), advance=$('rk-next');
  function show() {
    Soli.round?.();
    hint.hidden=button.hidden=false;
    hint.disabled=false;
    advance.hidden=true;
    const saved=read();
    items.forEach((el,i)=>el.classList.toggle('rk-done',saved['+'+id(i)]===true));
    known.checked=items[index].classList.contains('rk-done');
    $('r-label').textContent=(index+1)+' / '+items.length;
    $('r-question').textContent=items[index].querySelector('summary').textContent;
    note.replaceChildren();
  }
  function next() {
    const focus=document.activeElement===advance;
    index=(index+1)%items.length;
    show();
    if (focus) button.focus({preventScroll:true});
    const saved=read();
    saved[kind]=$('r-question').textContent;
    Soli.store.setItem(key,JSON.stringify(saved));
  }
  known.onchange=()=>{
    if (known.checked) { Soli.moved?.(); Soli.told?.(true); }
    const saved=read();
    saved['+'+id(index)]=known.checked;
    items[index].classList.toggle('rk-done',known.checked);
    Soli.store.setItem(key,JSON.stringify(saved));
  };
  hint.onclick=()=>{
    note.textContent=items[index].dataset.hint;
    hint.disabled=true;
  };
  button.onclick=()=>{
    note.replaceChildren(items[index].querySelector('p').cloneNode(true));
    hint.hidden=button.hidden=true;
    advance.hidden=false;
    advance.focus({preventScroll:true});
  };
  advance.onclick=next;
  $('new').onclick=next;
  show();
  const current=document.querySelector('.rk-links [aria-current]');
  const nav=current.closest('nav');
  const center=()=>{ nav.scrollLeft=current.offsetLeft+(current.offsetWidth-nav.clientWidth)/2; };
  center();
  new ResizeObserver(center).observe(nav);
  function sheet() {
    const rows=Array.from({length:20},(_,i)=>items[(index+i)%items.length]);
    document.querySelectorAll('#rk-paper ol').forEach((list,k)=>{
      list.replaceChildren(...rows.map(row=>{
        const li=document.createElement('li');
        li.textContent=row.querySelector(k?'strong':'summary').textContent;
        return li;
      }));
    });
  }
  if ($('sheet')) addEventListener('beforeprint',sheet);
  if ($('sheet')) $('sheet').onclick=()=>{ sheet(); window.print(); };
})();
