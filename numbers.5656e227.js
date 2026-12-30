(() => {
  const table=document.querySelector('.game-stats');
  const body=table.tBodies[0];
  const text=new Intl.Collator(document.documentElement.lang,{numeric:true});
  for (const button of table.querySelectorAll('button')) {
    button.nextElementSibling.hidden=true;
    button.hidden=false;
    button.addEventListener('click',()=>{
      const index=Number(button.dataset.sort);
      const heading=button.parentElement;
      const direction=heading.getAttribute('aria-sort')==='ascending'?-1:1;
      for(const th of table.tHead.rows[0].cells) th.removeAttribute('aria-sort');
      heading.setAttribute('aria-sort',direction===1?'ascending':'descending');
      const value=row=>index!==0?Number(row.cells[index].dataset.rate):row.cells[index].textContent;
      const rows=Array.from(body.rows);
      rows.sort((a,b)=>direction*(index!==0?value(a)-value(b):text.compare(value(a),value(b))));
      body.append(...rows);
    });
  }
})();
