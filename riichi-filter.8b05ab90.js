(() => {
  const filters=document.querySelector('.rg-filters');
  function filter(n) {
    for(const b of filters.children) b.setAttribute('aria-pressed',String(b.dataset.filter===n));
    for(const item of document.querySelectorAll('.rg-list article'))
      item.hidden=n!=='0' && !item.dataset.shape.split(' ').includes(n);
    for(const section of document.querySelectorAll('.rg-section')) {
      section.hidden=!section.querySelector('article:not([hidden])');
      document.querySelector('.rg-index a[href="#'+section.id+'"]').hidden=section.hidden;
    }
  }
  filters.onclick=e=>{ if(e.target.dataset.filter) filter(e.target.dataset.filter); };
})();
