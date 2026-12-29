(() => {
  const page=document.querySelector('.sdk-sheets');
  function preview() {
    const [level,count,paper]=Array.from(page.querySelectorAll('select'),e=>e.value);
    const file='/print/sudoku-'+level+'-'+paper+(count==='4'?'':'-'+count);
    for (const img of page.querySelectorAll('img')) {
      img.width=paper==='a4'?595:612;
      img.height=paper==='a4'?842:792;
      img.src=file+(img.id==='answers'?'-answers':'')+'.svg';
    }
    page.querySelector('a').href=file+'.pdf';
  }
  page.addEventListener('change',preview);
  addEventListener('pageshow',preview);
})();
