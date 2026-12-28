 
 
 
 
(()=>{
const home='https://solicards.com', events=window.oops, sent=new Set(), taps=[];
if (location.origin!==home) return;  
 
const page=document.querySelector('[rel=canonical]').href.slice(home.length), round=ms=>Math.round(ms/50)*50;
let slow={ms:200};
const send=(kind,spot,words)=>{
  const line=JSON.stringify({kind,page,spot,words});
  if (sent.size<3 && sent.size<sent.add(line).size) navigator.sendBeacon('/api/oops',new Blob([line],{type:'application/json'}));
};
 
 
const fault=(kind,url,words)=>{
  const [before,file='']=(url+'').split(home+'/');
  if (before || !/^(?!count)[\w/.-]+(js:\d+:\d+)?$/.test(file)) return;
   
  if (kind!=='load') { const type=/^(?:Uncaught )?((?:Type|Range|Reference|Syntax|URI|Eval)Error)\b/.exec(words); words=type ? type[1] : 'Error'; }
  const report=()=>send(kind,file.replace(/\.[a-f0-9]{8}\./,'.'),words);
   
  if (kind==='error') report();
  else setTimeout(()=>document.hidden || !navigator.onLine || report(),1000);
};
const on={
  error(e) {
    const el=e.target, tag=el.localName;
    if (tag) fault('load',el.src||el.href,tag);
    else fault('error',[e.filename,e.lineno,e.colno].join(':'),e.message);
  },
  unhandledrejection(e) {
    const why=e.reason||{};
    if (why.name!=='AbortError') fault('promise',/[\w-]+:\/\/[^\s)]+\.js(?::\d+:\d+)?/.exec(why.stack),why.name+': '+why.message);
  },
   
  pointerdown(e) {
    const el=e.target.closest('button,a,[class]')||e.target, near=el.closest('#board,#stock');
    const tag=/^(a|button|div|i|img|input|label|select|span|svg)$/.test(el.localName) ? el.localName : 'other';
    taps.unshift({e,spot:(near ? `#${near.id} ` : '')+tag+(el.classList.contains('card') ? '.card' : ''),down:'',order:taps[0] ? 'later' : 'first'});
    taps.splice(9);
  },
  pointerup(e) {
    const t=taps[0];
    if (t) t.down=` down ${round(e.timeStamp-t.e.timeStamp)} ${Math.hypot(e.x-t.e.x,e.y-t.e.y)>10 ? 'drag' : 'tap'}`;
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
