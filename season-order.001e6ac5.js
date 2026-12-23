function nearby(date) {
  const m=date.getMonth()+1,d=date.getDate();
  if (m===12 || m===1 && d<=6) return ['christmas','winter'];
  if (m===1) return ['winter'];
  if (m===2) return d<=14 ? ['valentines','carnival','winter'] : ['carnival','winter','valentines'];
  if (m<=4) return ['easter','spring'];
  if (m===5) return ['spring','summer'];
  if (m<=8) return m===6 ? ['junina','summer'] : ['summer'];
  if (m===9) return ['fall','halloween'];
  if (m===10) return d>=25 ? ['muertos','halloween','fall'] : ['halloween','fall'];
  return d<=2 ? ['muertos','thanksgiving','fall'] : ['thanksgiving','fall','christmas'];
}
if (typeof module!=='undefined') module.exports=nearby;
if (typeof document!=='undefined') {
  const ids=nearby(new Date());
  for (const list of document.querySelectorAll('[data-seasons]')) {
    const rank=e=>{const i=ids.indexOf(e.dataset.season);return i<0?ids.length:i;};
    const items=[...list.children].sort((a,b)=>rank(a)-rank(b));
    list.append(...items);
    if(list.hasAttribute('data-brief')) {
      const near=Math.max(1,items.filter(e=>ids.includes(e.dataset.season)).length);
      items.forEach((e,i)=>{e.hidden=i>=near;});
    }
  }
}
