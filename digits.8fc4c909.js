 
(() => {
  const fa = document.documentElement.lang === 'fa';
  const skip = 'script,style,textarea,code,.card,.mini,.face,#squares,#record b,.ch-credit,.embed-code,.ws-credit bdi,.from bdi,.find-world a[lang],[lang="en"]' +
    (fa ? '' : ',#board:not(.duel),#grid,#keys,#print-grid,#tiles,#field,#clue,#choices,#steps,.ws-board');
  const numbers = fa ? '۰۱۲۳۴۵۶۷۸۹' : '০১২৩৪৫৬৭৮৯';
  const local = window.ownDigits = s => s.replace(/[0-9]/g, d=>numbers[d]);
  function display(node) {
    if (node.nodeType===3) {
      if (/\d/.test(node.data) && !node.parentElement?.closest(skip)) node.data=local(node.data);
      return;
    }
    if (node.nodeType!==1 || node.matches(skip)) return;
    for (const key of ['aria-label','title']) {
      const value = node.getAttribute(key);
      if (value && /\d/.test(value) && !node.closest(skip)) node.setAttribute(key,local(value));
    }
    for (const child of node.childNodes) display(child);
  }
  display(document.body);
  new MutationObserver(records=>{
    for (const r of records) {
      if (r.type==='childList') for (const child of r.addedNodes) display(child);
      else display(r.target);
    }
  }).observe(document.body,{subtree:true,childList:true,characterData:true,attributeFilter:['aria-label','title']});
})();
