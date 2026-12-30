(() => {
  const form=document.querySelector('.book-filter');
  if(form){
    const groups=document.querySelectorAll('.book-group, .book-picks');
    const tags=new Map([...document.querySelectorAll('[data-fit]')].map(e=>[e,e.dataset.fit.split(' ')]));
    const all=[...form.querySelectorAll('select')],reset=form.querySelector('button');
    function fits([who,place,need],[people,where,gear]){
      return (!people || who==='any' || who===people ||
        (who==='many' && people!=='solo') || (who==='one-two' && people!=='group')) &&
        (!where || place==='both' || place===where) && (!gear || gear===need);
    }
    const apply=()=>{
       
      const values=['','',''];
      for(const select of all) values[select.dataset.tag]=select.value;
       
      all.forEach(select=>{
        for(const option of select.options){
          const choice=values.slice();
          choice[select.dataset.tag]=option.value;
          option.disabled=!!option.value && ![...tags.values()].some(t=>fits(t,choice));
        }
      });
      let count=0;
      for(const group of groups){
        const before=count;
        for(const entry of group.querySelectorAll('[data-fit]')){
          entry.hidden=!fits(tags.get(entry),values);
          if(!entry.hidden) count++;
        }
        group.hidden=before===count;
        const jump=document.querySelector('.book-jumps a[href="#'+group.id+'"]');
        if(jump) jump.hidden=group.hidden;
      }
      const active=values.some(Boolean);
      reset.hidden=!active;
      form.querySelector('output').textContent=active?count+' / '+tags.size:'';
      const intro=document.querySelector('.book-intro');
      if(intro) intro.hidden=active;
    };
    form.addEventListener('change',apply);
    form.addEventListener('reset',event=>{
      event.preventDefault();
      for(const select of all) select.selectedIndex=0;
      apply();
      all[0].focus();
    });
    addEventListener('pageshow',apply);
    return;
  }
  document.querySelector('.book-print').onclick=()=>window.print();
  const checkbox=document.querySelector('.book-awake input');
  checkbox.checked=false;
  if(!navigator.wakeLock)return;
  checkbox.parentElement.classList.add('available');
  let lock,requesting=false;
  async function sync(){
    if(!checkbox.checked || document.hidden){
      const previous=lock;
      lock=null;
      await previous?.release();
      return;
    }
    if(lock || requesting)return;
    requesting=true;
    try{
      const next=await navigator.wakeLock.request('screen');
      if(!checkbox.checked || document.hidden){await next.release();return}
      lock=next;
      next.addEventListener('release',()=>{
        if(lock!==next)return;
        lock=null;
        if(!document.hidden)checkbox.checked=false;
      });
    }catch{checkbox.checked=false}
    finally{requesting=false}
  }
  checkbox.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
})();
