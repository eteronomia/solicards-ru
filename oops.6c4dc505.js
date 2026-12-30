 
 
 
 
(()=>{
const home='https://solicards.com', events=window.oops, sent=new Set(), taps=[];
if (location.origin!==home) return;  
 
const page=document.querySelector('[rel=canonical]').href.slice(home.length), round=ms=>Math.round(ms/50)*50;
const find=s=>document.querySelector(s), board=()=>find('#board'), steps=[];
const release=+(find('meta[name=release]')||{}).content;
let slow={ms:200};
const send=(kind,spot,words)=>{
  if (sent.size>=3) return;
  const data={kind,page,spot,words}, key=JSON.stringify(data);
  if (sent.has(key)) return;
  if (release && kind!=='slow') {
    const b=board(), [running,n]=events.hand ? events.hand() : [!!b && b.dataset.turn!=='end' && !b.classList.contains('finished')];
    Object.assign(data,{release,steps:steps.join(' '),running,deal:/^(error|promise)$/.test(kind) && n>0 && n<1e10 ? n : 0});
  }
  sent.add(key);
  navigator.sendBeacon('/api/oops',new Blob([JSON.stringify(data)],{type:'application/json'}));
};
 
 
const fault=(kind,url,words)=>{
  const [before,file='']=(url+'').split(home+'/');
  if (before || !/^(?!count)[\w/.-]+(js:\d+:\d+)?$/.test(file)) return;
   
  if (kind!=='load') { const type=/^(?:Uncaught )?((?:Type|Range|Reference|Syntax|URI|Eval)Error)\b/.exec(words); words=type ? type[1] : 'Error'; }
  const report=()=>send(kind,file.replace(/\.[a-f0-9]{8}\./,'.'),words);
   
  if (kind!=='load') report();
  else setTimeout(()=>document.hidden || !navigator.onLine || report(),1000);
};
 
const other=b=>b && !b.dataset.friend && !b.classList.contains('finished') && (/^(cpu|other)$/.test(b.dataset.turn) ||
  !b.dataset.turn && b.querySelector('[data-seat].on,[data-seat].acting,[data-seat].active,.tag+.tag.on') &&
  !b.querySelector('[data-seat="0"].on,[data-seat="0"].acting,[data-seat="0"].active'));
const watch={attributes:true,childList:true,subtree:true,characterData:true};
let alarm, change=0, misses=[];
const cancel=()=>{ change++; misses=[]; observer.disconnect(); };
const changed=list=>list.some(m=>{
  const el=m.target.nodeType===1 ? m.target : m.target.parentElement;
  return !el || !el.closest('#time');
});
const observer=new MutationObserver(list=>{ if (changed(list)) cancel(); });
const start=()=>{
  const b=board();
  if (!b) return;
  const reset=()=>{
    clearTimeout(alarm);
    if (!document.hidden) alarm=setTimeout(()=>{
      if (document.hidden || !other(b)) return;
      if (events.thinking && events.thinking() || find('dialog[open],#end:not([hidden])')) reset();
      else send('halt','board','turn');
    },15000);
  };
  new MutationObserver(list=>{ if (changed(list)) reset(); }).observe(b,watch);
  addEventListener('visibilitychange',reset);
  reset();
};
if (document.readyState==='loading') addEventListener('DOMContentLoaded',start);
else start();
addEventListener('scroll',cancel,true);
addEventListener('visibilitychange',cancel);
addEventListener('pointercancel',cancel,true);

 
const press='button,[role=button],.card.mine.up:not(.no),.card.playable';
const step=el=>{
  const id=el.closest('[id]'), word=id && id.id;
  if (el.closest('#end,#won,#resultBox')) return 'result';
  if (el.closest('.pick,.decisions')) return 'answer';
  return /^(new|undo|hint|level|rules|menu|stock|answer|result|day|full|share|again|same)$/.test(word) ? word :
    /^(opt|style|setup|sty)$/.test(word) ? 'options' : word==='how' ? 'rules' : el.closest('.card') ? 'card' :
    el.closest('a') ? 'link' : el.closest('button,[role=button]') ? 'button' : el.closest('#board') ? 'board' : 'other';
};
 
const check=t=>{
  const {e,stamp}=t;
  if (stamp!==change || e.skipped || document.hidden || !navigator.onLine || !document.elementsFromPoint) return;
   
  if (!document.hasFocus() || e.target.closest('a[href]')) return;
  const el=e.target.closest(press) || document.elementsFromPoint(e.x,e.y).find(x=>x.matches(press));
  if (!el || el.closest(':disabled,[aria-disabled=true],[data-mode][aria-pressed=true],[inert],.card.no') || el.closest('#board') && other(board())) return;
  if (step(el)==='share') return;
  misses=misses.filter(x=>x.el===el && e.timeStamp-x.at<=3000);
  misses.push({el,at:e.timeStamp});
  send(misses.length===3 ? 'again' : 'dead',step(el),'tap');
};
const on={
  error(e) {
    const el=e.target, tag=el.localName;
    if (tag) fault('load',el.src||el.href,tag);
    else fault('error',[e.filename,e.lineno,e.colno].join(':'),e.message);
  },
  unhandledrejection(e) {
    const why=e.reason||{};
     
    const stack=String(why.stack||'').replace(why.message||'','').replace(/^[^\n]*Error:.*\n?/,'');
    if (why.name!=='AbortError') fault('promise',/[\w-]+:\/\/[^\s)]+\.js(?::\d+:\d+)?/.exec(stack),why.name+': '+why.message);
  },
   
  pointerdown(e) {
    const el=e.target.closest('button,a,[class]')||e.target, near=el.closest('#board,#stock');
    const tag=/^(a|button|div|i|img|input|label|select|span|svg)$/.test(el.localName) ? el.localName : 'other';
    steps.push(step(e.target));
    if (steps.length>8) steps.shift();
    const busy=near && other(near);
    if (!busy) observer.observe(document,watch);
    taps.unshift({e,stamp:busy ? -1 : change,spot:(near ? `#${near.id} ` : '')+tag+(el.classList.contains('card') ? '.card' : ''),down:'',order:taps[0] ? 'later' : 'first'});
    taps.splice(9);
  },
  pointerup(e) {
    const t=taps[0];
    if (!t || e.pointerId!==t.e.pointerId) return;
    if (e.button || Math.hypot(e.x-t.e.x,e.y-t.e.y)>10) cancel();
    else if (t.stamp===change) setTimeout(()=>check(t),700);
    t.down=` down ${round(e.timeStamp-t.e.timeStamp)} ${Math.hypot(e.x-t.e.x,e.y-t.e.y)>10 ? 'drag' : 'tap'}`;
  }
};
events.push=e=>on[e.type](e);
events.splice(0).forEach(events.push);
addEventListener('visibilitychange',()=>{
  const {t}=slow;
  if (!t || !document.hidden) return;
  send('slow',t.spot,`${slow.words}${t.down} ${t.order}`);
  slow={ms:1/0};
});
 
 
try {
  new PerformanceObserver(list=>list.getEntries().forEach((e,i,all)=>{
    const t=taps.find(t=>t.e.timeStamp<e.startTime+1), from=e.processingStart, end=e.startTime+e.duration;
    if (!t || !e.interactionId || !/^[cmpt]/.test(e.name) || e.duration<=slow.ms) return;
    const to=Math.max(e.processingEnd,...all.map(x=>x.processingStart<end-4 && x.processingEnd));
    slow={t,ms:e.duration,words:`${e.name} wait ${round(from-e.startTime)} code ${round(to-from)} draw ${round(end-to)}`};
  })).observe({type:'event',durationThreshold:40,buffered:true});
} catch(e) {   }
})();
