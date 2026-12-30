(() => {
  const panel=document.querySelector('.downloads'), find=s=>panel.querySelector(s);
  const words=JSON.parse(document.getElementById('download-words').textContent);
  const rows=[...panel.querySelectorAll('li')], pack=find('[data-pack]'), clear=find('[data-clear]');
  const status=find('[role=status]'), install=find('[data-install]');
  const format=new Intl.NumberFormat(document.documentElement.lang,{maximumFractionDigits:2});
  const mb=n=>format.format(Math.ceil(n/10000)/100)+' MB';
  let running=false, pending=false, worker, channel;
  try {
    worker=navigator.serviceWorker;
    channel=new BroadcastChannel('downloads');
    channel.onmessage=()=>run('check');
  } catch {}
  const disable=()=>{
    for(const button of [pack,clear,...rows.map(row=>row.querySelector('button'))]) button.disabled=true;
  };
  function render({ready,bytes,total,sizes,saved,failed,update,upgrade}) {
    find('output').textContent=mb(bytes);
     
    find('h2').hidden=find('[data-note]').hidden=clear.hidden=!saved;
    clear.disabled=false;
    clear.onclick=()=>run('remove');
    pack.textContent=update ? words.retry+' · '+mb(upgrade) : total ? words.all+' · '+mb(total) : words.saved;
    pack.disabled=!total && !update;
    pack.hidden=pack.disabled;
    panel.classList.toggle('complete',pack.hidden);
    pack.onclick=()=>run(update?'update':'save');
    for(const row of rows) {
      const link=row.querySelector('a'), url=link.pathname, button=row.querySelector('button');
      const available=ready.includes(url);
      row.toggleAttribute('data-saved',available);
      row.querySelector('small').textContent=available ? words.saved : sizes[url] ? mb(sizes[url]) : '';
      button.textContent=available ? words.remove : words.save;
      button.setAttribute('aria-label',button.textContent+' '+link.querySelector('span').firstChild.textContent);
      button.disabled=!available && (!sizes[url] || update);
      button.onclick=()=>run(available?'remove':'save',url);
    }
    status.textContent=failed ? words.error : pack.hidden ? ready.length+'/'+rows.length+' · '+words.saved : '';
  }
  async function run(op,url) {
    if(running) { pending=true; return; }
    running=true;
    disable();
    if(op==='save' || op==='update') status.textContent=words.busy;
    const {port1,port2}=new MessageChannel();
    let timer, late=false;
    try {
      if(!worker) throw Error();
      const reply=await new Promise((resolve,reject)=>{
        const reset=()=>{
          clearTimeout(timer);
          timer=setTimeout(()=>{ late=true; reject(); },30000);
        };
        reset();
        port1.onmessage=({data})=>{
          if(late) {  
            if(!data.progress) { port1.close(); run('check'); }
          } else if(data.progress) {
            reset();
            status.textContent=words.busy+' '+data.progress+'/'+data.total;
          } else resolve(data);
        };
        worker.ready.then(({active})=>active.postMessage({op,url},[port2])).catch(reject);
      });
      if(reply.unavailable) throw Error();
      render(reply);
      if(['save','remove','update'].includes(op)) channel?.postMessage('check');
    } catch {
      for(const row of rows) {
        row.removeAttribute('data-saved');
        row.querySelector('small').textContent='';
      }
      pack.hidden=false;
      panel.classList.remove('complete');
      pack.textContent=words.all;
      find('output').textContent='';
      status.textContent=words.unavailable;
    } finally {
      clearTimeout(timer);
      if(!late) port1.close();
      running=false;
      if(pending) { pending=false; run('check'); }
    }
  }
  addEventListener('beforeinstallprompt',event=>{
    event.preventDefault();
    if(!/Android/.test(navigator.userAgent)) return;
    install.hidden=false;
    install.onclick=()=>{
      install.hidden=true;
      event.prompt();
    };
  });
  addEventListener('appinstalled',()=>install.hidden=true);
  if(/iPhone/.test(navigator.userAgent) && navigator.standalone===false && navigator.share) find('[data-share]').hidden=false;
  addEventListener('pageshow',()=>run('list'));
  addEventListener('online',()=>run('list'));
  addEventListener('focus',()=>run('check'));
  document.addEventListener('visibilitychange',()=>{ if(!document.hidden) run('check'); });
  worker?.addEventListener('controllerchange',()=>run('list'));
})();
