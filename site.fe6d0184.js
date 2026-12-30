 
(() => {
  function method(target,name,value) {
    if (!target[name]) Object.defineProperty(target,name,{value,writable:true,configurable:true});
  }
  function at(index) {
    const n=Math.trunc(index)||0, i=n<0 ? this.length+n : n;
    if (i>=0 && i<this.length) return this[i];
  }
  for (const prototype of [Array.prototype,String.prototype,Object.getPrototypeOf(Uint8Array.prototype)]) {
    method(prototype,'at',at);
    if (prototype===String.prototype) continue;
    method(prototype,'findLastIndex',function(test,that) {
      for (let i=this.length-1;i>=0;i--) if (test.call(that,this[i],i,this)) return i;
      return -1;
    });
    method(prototype,'findLast',function(test,that) {
      const i=this.findLastIndex(test,that);
      if (i>=0) return this[i];
    });
  }
  method(Object,'hasOwn',(o,k)=>Object.prototype.hasOwnProperty.call(o,k));
   
  method(globalThis,'structuredClone',value=>{
    const copies=new Map();
    function copy(x) {
      if (!x || typeof x!=='object') return x;
      if (copies.has(x)) return copies.get(x);
      if (ArrayBuffer.isView(x) || x instanceof ArrayBuffer) return x.slice();
      const out=Array.isArray(x)?new Array(x.length):{};
      copies.set(x,out);
      for (const k of Object.keys(x)) out[k]=copy(x[k]);
      return out;
    }
    return copy(value);
  });
})();
(() => {
  const sample=document.createElement('dialog');
  const native=!!(sample.showModal && sample.close);
  const stack=[];
  const top=()=>stack[stack.length-1];
  if (!('inert' in HTMLElement.prototype)) {
    Object.defineProperty(HTMLElement.prototype,'inert',{
      get(){return this.hasAttribute('inert');},
      set(value){this.toggleAttribute('inert',!!value);}
    });
    document.documentElement.classList.add('without-inert');
    addEventListener('focusin',e=>{
      if (e.target.closest('[inert]')) e.target.blur();
    },true);
    addEventListener('click',e=>{
      if (e.target.closest('[inert]')) { e.preventDefault(); e.stopImmediatePropagation(); }
    },true);
  }
  if (native) return;
  document.documentElement.classList.add('without-dialog');
  const proto=Object.getPrototypeOf(sample);
  const candidates=d=>[...d.querySelectorAll('button,a[href],input,select,textarea,[tabindex],summary')]
    .filter(b=>b.tabIndex>=0 && !b.disabled && !b.closest('[inert]') && b.getClientRects().length);
  function focus(d) {
    (d.querySelector('[autofocus]') || candidates(d)[0] || d).focus();
  }
  function showModal() {
    if (this.open) return;
    const entry={box:this,prior:document.activeElement,hidden:[]};
    stack.push(entry);
    this.setAttribute('role','dialog');
    this.setAttribute('aria-modal','true');
    this.setAttribute('open','');
    if (!this.hasAttribute('tabindex')) this.tabIndex=-1;
     
    for (let child=this;child && child!==document.body;child=child.parentElement) {
      for (const other of child.parentElement.children) if (other!==child && !other.inert) {
        other.inert=true;
        entry.hidden.push(other);
      }
    }
    focus(this);
  }
  function close(value) {
    if (!this.open) return;
    if (value!==undefined) this.returnValue=String(value);
    this.removeAttribute('open');
    const i=stack.findIndex(x=>x.box===this);
    if (i>=0) {
      const [entry]=stack.splice(i,1);
      for (const node of entry.hidden) node.inert=false;
      entry.prior?.focus();
    }
    setTimeout(()=>{
      const e=new Event('close');
      this.dispatchEvent(e);
      if (!('onclose' in proto)) this.onclose?.(e);
    });
  }
   
  for (const [k,fn] of Object.entries({showModal,close})) {
    Object.defineProperty(proto,k,{configurable:true,get(){if(this.localName==='dialog')return fn;}});
  }
  if (!('open' in sample)) Object.defineProperty(proto,'open',{
    configurable:true,get(){return this.hasAttribute('open');},set(v){this.toggleAttribute('open',!!v);}
  });
  addEventListener('keydown',e=>{
    const d=top()?.box;
    if (!d) return;
    if (e.key==='Escape') {
      e.preventDefault();e.stopImmediatePropagation();
      if (d.dispatchEvent(new Event('cancel',{cancelable:true}))) d.close();
    } else if (e.key==='Tab') {
      const a=candidates(d),i=a.indexOf(document.activeElement);
      if (i<0 || (e.shiftKey?i===0:i===a.length-1)) {
        e.preventDefault();(e.shiftKey?a.at(-1):a[0])?.focus();
      }
    }
  },true);
  addEventListener('focusin',e=>{
    const d=top()?.box;
    if (d && !d.contains(e.target)) focus(d);
  },true);
  addEventListener('submit',e=>{
    if (e.target.getAttribute('method')==='dialog' && !e.defaultPrevented) {
      e.preventDefault();e.target.closest('dialog')?.close(e.submitter?.value);
    }
  });
})();
 
 
(() => {
  const has=CSS.supports('selector(:has(*))'), color=CSS.supports('color','oklch(50% 0 0)');
  const height=CSS.supports('height','100svh'), move=CSS.supports('translate','1px');
  if (has && color && height && move) return;
  const checks=new Map();
  function relation(match,selector) {
    if (!checks.has(selector)) checks.set(selector,'data-contains-'+checks.size);
    return '['+checks.get(selector)+']';
  }
   
  function rgb(match,l,c,h,alpha=1) {
    const a=c*Math.cos(h*Math.PI/180), b=c*Math.sin(h*Math.PI/180);
    const x=(l/100+.39633778*a+.21580376*b)**3, y=(l/100-.10556135*a-.06385417*b)**3, z=(l/100-.08948418*a-1.29148555*b)**3;
    const channel=v=>Math.round(255*Math.min(1,Math.max(0,v<=.0031308 ? 12.92*v : 1.055*v**(1/2.4)-.055)));
    return 'rgba('+[channel(4.076742*x-3.307712*y+.230970*z),channel(-1.268438*x+2.609757*y-.341319*z),channel(-.004196*x-.703419*y+1.707615*z),alpha]+')';
  }
  function adapt(css) {
    if (!height) css=css.replace(/(\d)[sd]vh\b/g,'$1vh');
    if (!color) css=css.replace(/oklch\(([\d.]+)%\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+))?\)/g,rgb);
    if (!has) css=css.replace(/:has\(((?:[^()]|\([^()]*\))*)\)/g,relation).replace(/:focus-visible/g,':focus');
    if (!move) css=css.replace(/\{([^{}]+)\}/g,(block,body)=>{
      if (!/(?:^|;)\s*(translate|rotate|scale):/.test(body)) return block;
      const parts={};
      const rest=body.replace(/(^|;)\s*(translate|rotate|scale|transform):\s*([^;]+)/g,(_,separator,key,value)=>{
        if (value!=='none') parts[key]=key==='transform'?value:key+'('+value.replace(/\s+(?![^()]*\))/,',')+')';
        return separator;
      });
      return '{'+rest+';transform:'+([parts.translate,parts.rotate,parts.scale,parts.transform].filter(Boolean).join(' ')||'none')+'}';
    });
    return css;
  }
  function update() {
    pending=false;
    for (const [selector,mark] of checks) {
      const hits=new Set();
      for (const part of selector.split(/,(?![^()]*\))/)) {
        const rule=part.trim(), first=rule[0], query=rule.replace(/^[+>]\s*/,'');
        for (const node of document.querySelectorAll(query)) {
          if (first==='>') hits.add(node.parentElement);
          else if (first==='+') {
            const start=node.closest(query.split(/\s+/)[0]);
            hits.add(start?.previousElementSibling);
          } else for(let parent=node.parentElement;parent;parent=parent.parentElement) hits.add(parent);
        }
      }
      for (const node of document.querySelectorAll('['+mark+']')) if (!hits.has(node)) node.removeAttribute(mark);
      for (const node of hits) if (node && !node.hasAttribute(mark)) node.setAttribute(mark,'');
    }
  }
  let pending=false;
  function refresh() {
    if (!pending) { pending=true; requestAnimationFrame(update); }
  }
  async function load(link) {
    const response=await fetch(link.href,{cache:'force-cache'});
    if (!response.ok) return;
    const sheet=document.createElement('style');
    sheet.textContent=adapt(await response.text());
    link.after(sheet);
    if (sheet.sheet) link.disabled=true;
  }
  Promise.allSettled([...document.querySelectorAll('link[rel=stylesheet]')].filter(link=>new URL(link.href).origin===location.origin).map(load)).then(()=>{
    if (!checks.size) return;
    update();
    new MutationObserver(refresh).observe(document.body,{subtree:true,childList:true,attributeFilter:['class','hidden','disabled','open','checked']});
    addEventListener('change',refresh,true);
  });
})();
 
 
const Phone = (() => {
  const embed = document.body.classList.contains('embed');
  const bar = document.querySelector('.bar'), desk = embed || !bar ? null : document.querySelector('.desk'), felt = desk?.firstElementChild;
  const sideways = matchMedia('(orientation: landscape) and (max-height: 500px) and (min-width: 500px) and (pointer: coarse)');  
  const narrow = matchMedia('(max-width: 760px)');


   
   
  function height() {
    if (embed) return innerHeight - 42;
    if (desk && sideways.matches) return innerHeight + desk.getBoundingClientRect().top + scrollY;
     
    if (desk?.classList.contains('card-table') && innerHeight >= 1150) {
      const zoom = Number(getComputedStyle(desk).zoom) || 1;
      if (zoom !== 1) {
        const top = desk.getBoundingClientRect().top + scrollY;
        return top + (innerHeight - top) / zoom;
      }
    }
    const last = narrow.matches && document.getElementById('last-move');  
    return innerHeight - (last && getComputedStyle(last).position !== 'absolute' ? last.offsetHeight + 2 : 0);
  }

   
   
  const spare = () => desk && innerWidth > 1000 && !sideways.matches ? Math.max(0, Math.min(56, 900 - innerHeight)) : 0;

   
  const playingArea = '#board:is(.danskwhist,.ruletters,.chess,.checkers,.mill,.star,.oware,.congklak,.sungka,.mancala,.xiangqi,.shogi,.reversi,.go,.gomoku,.ludo,.pachisi,.ur,.senet,.oca,.snakes,.backgammon,.yatzy,.domino,.mexicantrain,.okey,.riichi,.jackaroo,.pencil,.ww), #play #stage, .mat, #logic-play, #tans, #sc-play, #cw-play, .j-table, .sdk, .mj #board';
  const HANDS = '.duel:not(.chess, .checkers, .mill, .go, .gomoku, .reversi, .xiangqi, .shogi, .star, .billiards, .carrom, .crokinole, .oware,.congklak,.sungka,.mancala, .ludo, .pachisi, .ur, .senet, .oca, .snakes, .backgammon, .yatzy)';
   
  let playing, returned = false;  
   
  const settled = () => !desk || !document.getElementById('new') || desk.querySelector('#board.finished:not(.danskwhist), #rb-make') || document.querySelector('dialog[open], .endbox:not([hidden], dialog), [data-result=inline]:not([hidden])');
  function show(now) {
    if (returned || settled()) return;
    const board = desk.querySelector('#cw-play, .ch-play, #board:not(.chess), .sdk, .rack, .tray, .j-table'), room = innerHeight;
     
     
    if (board?.matches('#cw-play:is(:lang(he),:lang(ar))') && board.offsetHeight) {
       
      const end=board.getBoundingClientRect().bottom+4;
      const first=[bar,document.getElementById('new'),board].map(e=>e.getBoundingClientRect().top).find(y=>end-y<=room);
      if(first!=null && (end>room || first<0))scrollBy({top:first,behavior:'instant'});
      return;
    }
    if (board?.matches('.sdk') && !sideways.matches) {
      const end = document.getElementById('keys').getBoundingClientRect().bottom + 6, from = [bar, bar.querySelector('.bar-controls'), felt].map(e => e.getBoundingClientRect().top).find(y => end - y <= room);
       
  if (end > room && from > 0) scrollTo({ top: scrollY + from - Math.min(8, room - end + from), behavior: 'instant' });
      return;
    }
    const box = felt.getBoundingClientRect(), top = box.top + scrollY;
    const game = desk.querySelector(playingArea);
    const part = sideways.matches && board?.matches('.sueca') || game && (box.height <= room || board?.matches('.okey,.riichi')) ? box : (board?.offsetHeight ? board : felt).getBoundingClientRect();
     
     
    const invite=bar.querySelector('#play-friend,#friend-start');
    if (!playing && !sideways.matches && invite?.offsetWidth) {
      const row=invite.getBoundingClientRect(), title=bar.getBoundingClientRect().top;
      if (row.top<0 || box.bottom>room) {
         
        const first=box.bottom-title<=room ? title : Math.min(row.top,document.getElementById('opt').getBoundingClientRect().top)-4;
        scrollTo({top:Math.max(0,scrollY+first),behavior:'instant'});
      }
      return;
    }
     
     
    if (board?.matches('.chess .ch-play') && narrow.matches && !sideways.matches) {
       
      if (desk.querySelector('.ch-sheet #friend-status') && !sideways.matches) {
        scrollTo({top,behavior:'instant'});
        return;
      }
       
      const row = bar.querySelector('#undo.raised'), first = row ? row.getBoundingClientRect().top - 4 : part.top;
      const bottom = [desk.querySelector('.ch-tools').getBoundingClientRect().bottom, part.bottom].find(y => y - first <= room);
      if (bottom) {
        if (bottom > room || first < 0) scrollBy({top:bottom > room ? bottom - room : first, behavior:'instant'});
        return;
      }
    }
     
    if (now && scrollY && desk.classList.contains('card-table') && top + box.height <= room) {
      scrollTo(0, 0);
      return;
    }
     
    const title = Math.min(document.getElementById('new').getBoundingClientRect().top - 4, bar.getBoundingClientRect().top) + scrollY, whole = top + box.height - title <= room;
    const bounds = sideways.matches && desk.classList.contains('card-table') ? box : part;
    if (!(now && whole && scrollY > title + 2) && bounds.top >= -2 && bounds.bottom <= room + 2 && (!now || box.bottom <= room + 2 && box.top >= -2)) return;
    const buttons = document.getElementById('new').getBoundingClientRect().top + scrollY - 4;
     
     
    if (board?.matches('.solo')) {
      const need = sideways.matches ? top : Math.min(buttons, Math.ceil(top + box.height - innerHeight));
      if (sideways.matches ? Math.abs(need - scrollY) > 1 : need > scrollY + 12) scrollTo({ top: need, behavior: 'instant' });
      return;
    }
     
    const edges = !sideways.matches && bar.querySelector('#undo:is(.take,.raised)') ? 6 : 0;
    let to = whole ? title : top + box.height - buttons <= room + edges ? buttons : top;
     
    const hand = board?.matches('.riichi') && desk.querySelector('#rm-hand');
    if (box.height > room && hand && hand.getBoundingClientRect().bottom+scrollY-buttons <= room) to = buttons;
     
     
    else if (box.height > room) {
      if (box.height > 2.2 * room) return;
      if (desk.querySelector(HANDS) && !board?.matches('.pencil')) to = top + box.height - room;
      else if (box.top <= 0 && !now) return;
      if (Math.abs(to - scrollY) < 2) return;
    }
     
    if (!playing && sideways.matches && document.body.classList.contains('snake')) to = Math.min(to, buttons);
    scrollTo({ top: to, behavior: 'instant' });
  }
   
   
  if (desk && matchMedia('(pointer: coarse)').matches && felt.id !== 'q-game' && !desk.querySelector('#m-case')) {
    let touched = false, below = false;
     
     
    const root = document.documentElement, place = 'solicards-below'+location.pathname;
    try { below = performance.getEntriesByType('navigation')[0]?.type !== 'navigate' && !!sessionStorage.getItem(place); } catch {}
    returned = below;  
    history.scrollRestoration = below || location.hash ? 'auto' : 'manual';
    if (!document.body.classList.contains('hiddenobjects')) addEventListener('pagehide', () => {
      try { felt.getBoundingClientRect().bottom < innerHeight * .6 ? sessionStorage.setItem(place,1) : sessionStorage.removeItem(place); } catch {}
    });
     
    if (!below) root.style.overflowAnchor = 'none';
     
    const frame = () => {
      if (below || location.hash || touched || settled()) return;
       
      if (desk.querySelector('#board.solo:empty')) return;
       
      if (scrollY) scrollTo({ top:0, behavior:'instant' });
      show(true);
    };
    const observer = new ResizeObserver(frame);
     
    for (const e of [felt,bar]) if (e) observer.observe(e);
    const stop = () => { touched = true; returned = false; observer.disconnect(); root.style.overflowAnchor = ''; };
    for (const event of ['pointerdown','wheel','keydown']) addEventListener(event,stop,{once:true,passive:true});
    addEventListener('load',() => setTimeout(stop,2000),{once:true});
    addEventListener('pageshow', () => requestAnimationFrame(frame), {once:true});
    document.fonts?.ready.then(() => requestAnimationFrame(frame));
    desk.addEventListener('pointerdown', () => { playing = true; });
     
     
    let near = true, turned = false, upright = scrollY, width = innerWidth, viewFrame;
    new IntersectionObserver(list => { near = list.at(-1).isIntersecting; }).observe(felt);
    addEventListener('scroll', () => { if (!turned && !sideways.matches && innerWidth === width) upright = scrollY; }, { passive:true });
    const view = () => {
      cancelAnimationFrame(viewFrame);
      viewFrame = requestAnimationFrame(() => {
        if (!turned || sideways.matches) return show(true);
        turned = false; scrollTo({ top:upright, behavior:'instant' });
      });
    };
    const turn = () => {
      if (sideways.matches) turned = true;
      if (near) view(); else if (!sideways.matches) turned = false;
    };
     
    const daily = desk.querySelector('.sdk') && desk.querySelector('#daily-line');
    if (daily) new MutationObserver(() => {
      if (!daily.hidden && bar.getBoundingClientRect().bottom > 0) turn();
    }).observe(daily, {attributes:true, attributeFilter:['hidden']});
     
    addEventListener('resize', () => {
      const changed = width !== innerWidth;
      width = innerWidth;
       
      if (changed && turned && near && !sideways.matches) scrollTo({ top:upright, behavior:'instant' });
      if (!changed || !playing || !desk.querySelector(playingArea)) return;
      const r = felt.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      view();
    });
    if (sideways.addEventListener) sideways.addEventListener('change',turn);
    else sideways.addListener(turn);
  }

   
  if (desk) {
     
     
    const HAND = '.table4 .card.mine.up, .br-hand button.card:enabled';
    let from, held, finger, done = -1e3;
    const card = e => document.elementFromPoint(e.clientX, e.clientY)?.closest(HAND);
    const lift = c => { if (c === held) return; held?.classList.remove('held'); held = c; c?.classList.add('held'); };
    desk.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'touch' || !e.isPrimary) return;
      finger = e.pointerId;
      from = card(e);
       
      lift(from || e.target.closest('.duel:not(.table4) .card.mine.up'));
    });
    desk.addEventListener('pointermove', e => {
      if (e.pointerId !== finger) return;
      if (from?.classList.contains('drag')) { from=null; lift(); }
      else if (from) lift(card(e));
      else if (held?.classList.contains('drag')) lift();
    });
    desk.addEventListener('pointercancel', e => {
      if (e.pointerId === finger) { finger = from = null; lift(); }
    });
    desk.addEventListener('pointerup', e => {
      if (e.pointerId !== finger) return;
      const own = from;
      finger = from = null; lift();
      if (!own) return;
      done = performance.now();
       
       
      const c = !own.classList.contains('drag') && card(e);
      if (c) {
        const r = c.getBoundingClientRect();
        if (e.clientY >= r.top && e.clientY <= r.bottom) c.click();
      }
    });
    const tap = e => {
      if (!e.isTrusted || !e.detail) return;
      if (performance.now() - done < 400) { if (e.target.closest(HAND)) e.stopImmediatePropagation(); return; }
    };
    desk.addEventListener('click', tap, true);
  }
   
   
  const grown = () => { const r = felt.getBoundingClientRect(); if (playing && r.top > 0) show(r.height <= innerHeight && r.bottom > innerHeight + 2); };
  return { height, spare, show, grown, get playing() { return !!playing; }, sideways: () => !!desk && sideways.matches };
})();
 
 
 
const Saves = real => {
  const sign = 'solicards-rescue', shared = /^solicards-(look|record|play|recent|me|computer|names|seats|day|finished)/;
  const read = new Set(), checks = new Map();
  let off = false, leaving = false, touched = false, slips = 0;
  function rescue() {
    if (off || leaving) return;
     
    if (touched && ++slips < 2) return;
    try {
      let note = JSON.parse(sessionStorage.getItem(sign));
      if (note?.page !== location.pathname) note = { page: location.pathname, tries: 0, aside: {} };
      for (const k in note.aside) { real.setItem(k, note.aside[k]); read.add(k); }
      const all = [...read].filter(k => real.getItem(k) !== null), own = all.filter(k => !shared.test(k));
      const sets = [own, all.filter(k => shared.test(k)), all];
      while (note.tries < 3 && !sets[note.tries].length) note.tries++;
      note.aside = Object.fromEntries((sets[note.tries++] || []).map(k => [k, real.getItem(k)]));
      sessionStorage.setItem(sign, JSON.stringify(note));
      if (!Object.keys(note.aside).length) { off = true; return; }
      leaving = true;  
      for (const k in note.aside) real.removeItem(k);
      location.reload();
    } catch { off = true; }
  }
   
  addEventListener('error', e => {
    if (e.target !== window) { if (e.target.src?.startsWith(location.origin) && /\.\w{8}\.js$/.test(e.target.src)) off = true; return; }
     
    if (/^(Type|Range)?Error$/.test(e.error?.name) && e.filename.startsWith(location.origin)) rescue();
  }, true);
  addEventListener('unhandledrejection', e => {
    if (/^(Type|Range)Error$/.test(e.reason?.name) && !/fetch|load|network/i.test(e.reason.message) && e.reason.stack?.includes(location.origin)) rescue();
  });
  for (const kind of ['pointerdown', 'keydown']) addEventListener(kind, () => {
    if (!touched) setTimeout(() => { off = true; }, 20000);
    touched = true;
  }, true);
  return {
    register(k, check) { checks.set(k, check); },
    getItem(k) {
      const v = real.getItem(k);
      if (v === null) return null;
      if (checks.has(k)) {
        try { if (!checks.get(k)(JSON.parse(v))) return null; } catch { return null; }
      }
      read.add(k);
      return v;
    },
    setItem(k, v) {
      if (leaving) return;
      real.setItem(k, v);
      if (touched && !shared.test(k)) off = true;  
    }
  };
};
 
function fitToolbar(bar,embed,sideways) {
  const lang = document.documentElement.lang;
  const controls = bar.querySelector('.bar-controls');
   
  const arrow = () => controls.querySelector('#undo:is(.take,.raised)');
   
  const spaced = !/^(ja|zh|th)/.test(lang), pen = document.createElement('canvas').getContext('2d');
  const narrow = e => {
    const menu = e.matches('select,.drop'), c = getComputedStyle(e);
    const whole = e.classList.contains('whole');
    if (!e.offsetWidth || c.fontSize === '0px') return false;
    const words = e.tagName === 'SELECT' ? [e.selectedOptions[0]?.text || ''] : e.classList.contains('has-settings') ? e.innerText.split('\n') : spaced && !whole ? e.innerText.trim().split(/\s+/) : [e.innerText.trim()];
    pen.font = c.font;
    const sign = whole && e.querySelector('svg')?.getBoundingClientRect().width || 0;
     
    const room = e.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight) - (sign && sign + (parseFloat(c.columnGap) || 0)) - (c.flexGrow === '0' || whole ? -1 : 2);
    const width = Math.max(...words.map(w => pen.measureText(w).width));
    if (spaced || menu || whole) return width > room;
    return (words[0].length < 4 ? 1 : 2) * Math.floor(room * words[0].length / width) < words[0].length;
  };
  const cramped = () => [...controls.querySelectorAll('button:not(.help),select')].some(narrow);
   
  const lines = e => {
    const tops = new Set(), texts = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), range = document.createRange();
    while (texts.nextNode()) { range.selectNodeContents(texts.currentNode); for (const r of range.getClientRects()) if (r.width) tops.add(Math.round(r.top)); }
    return tops.size;
  };
  const folded = () => [...controls.querySelectorAll('button:not(.help,.drop)')].filter(e => lines(e) > 1).length;
  const rows = () => new Set([...controls.querySelectorAll('button,select')].filter(e => e.offsetWidth).map(e => { const r = e.getBoundingClientRect(); return Math.round((r.top + r.bottom) / 4); })).size;
  function fit() {
    const menus = controls.querySelectorAll('select,.drop');
    bar.classList.remove('day-words','stacked','short-title','tight','compact','fit-undo','fit-menu','fit-signs','fit-snug','fit-letters','fit-close','fit-least','fit-full','fit-whole','near');
    for (const e of menus) e.classList.remove('bare');
    for (const e of controls.querySelectorAll('.whole')) e.classList.remove('whole');
    const available = () => bar.clientWidth - 2 * parseFloat(getComputedStyle(bar).paddingInlineStart);
    if (matchMedia('(max-width: 760px)').matches) {
       
      const loose = () => embed && controls.getBoundingClientRect().width < available() - 1;
       
      const own = () => {
        for (const e of controls.querySelectorAll('select')) {
          const c = getComputedStyle(e); pen.font = c.font;
          e.style.setProperty('--word', Math.ceil(pen.measureText(e.selectedOptions[0]?.text || '').width + parseFloat(c.paddingLeft) + parseFloat(c.paddingRight)) + e.offsetWidth - e.clientWidth + 3 + 'px');
        }
      };
       
      const whole = () => {
        const title = bar.querySelector('h1');
        const buttons = [...controls.querySelectorAll('button:not(.help,.drop)')];
        own();
        const keep = names => {
          const height = title?.offsetHeight;
          bar.classList.add('fit-whole');
          for (const e of names) e.classList.add('whole');
          if (title?.offsetHeight > height || names.some(narrow) || !loose() && cramped()) for (const e of names) e.classList.remove('whole');
          if (!controls.querySelector('.whole')) bar.classList.remove('fit-whole');
        };
         
        for (const e of [...buttons, ...buttons]) if (!e.classList.contains('whole')) keep([e]);
         
        const broken = () => buttons.filter(e => !e.classList.contains('whole') && lines(e) > 1);
        const rest = broken();
        if (rest.length > 1) keep(rest);
        for (const e of broken()) for (const n of broken()) if (e !== n && lines(e) > 1 && lines(n) > 1) keep([e, n]);
         
        if (broken().length) keep(buttons.filter(e => lines(e) && !e.classList.contains('whole')));
      };
       
      const day = !embed && controls.querySelector('#day span');
      if (day && !day.offsetWidth) {
         
        const height = bar.offsetHeight, before = folded();
        bar.classList.add('day-words');
         
         
        if (!day.offsetWidth || bar.offsetHeight > height || bar.scrollWidth > bar.clientWidth+1 || cramped() || folded() > before ||
            [...controls.querySelectorAll('button,select')].some(e=>e.scrollWidth > e.clientWidth+1))
          bar.classList.remove('day-words');
      }
      whole();
      if (loose()) return;
       
       
       
      if (!spaced && arrow()) for (const step of ['fit-undo','fit-menu','fit-snug']) if (folded()) { bar.classList.add(step); whole(); }
      if (spaced && !cramped()) for (const steps of [...arrow() ? [['fit-undo'],['fit-undo','fit-snug']] : [['fit-snug']],['fit-snug','fit-signs']]) {
        if (!folded()) break;
        bar.classList.add(...steps); whole();
        if (folded() || cramped()) {
          bar.classList.remove(...steps, 'fit-whole');
          for (const e of controls.querySelectorAll('.whole')) e.classList.remove('whole');
          whole();
        }
      }
       
       
      const bare = () => { for (const e of menus) { e.classList.remove('bare'); if (narrow(e)) e.classList.add('bare'); } };
       
      for (const step of [...arrow() ? ['fit-undo','fit-menu'] : [],'fit-signs','fit-snug']) if (cramped()) bar.classList.add(step);
      bare();
      if (cramped()) whole();  
      if (cramped()) { bar.classList.add('fit-letters'); bare(); }
       
       
      const least = () => { menus.forEach(e => e.classList.add('bare')); bar.classList.add('fit-least'); };
      if (arrow()) for (const last of [bare, () => menus.forEach(e => e.classList.add('bare')), least]) if (cramped()) { bar.classList.add('fit-close'); last(); own(); }
      if (/fit-(undo|signs|snug|letters)/.test(bar.className)) whole();
       
      const over = () => { const b = bar.getBoundingClientRect(); return [...controls.querySelectorAll('button,select')].some(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > b.right - 6 || r.left < b.left + 6); }); };
      if (over()) { menus.forEach(e => e.classList.add('bare')); bar.classList.add('fit-full'); }
      return;
    }
    const apart = () => !embed && bar.querySelector('h1').getBoundingClientRect().width + controls.getBoundingClientRect().width + parseFloat(getComputedStyle(bar).columnGap) > available() + 0.1;
    if (innerHeight < 900 && !sideways() && apart()) {
      bar.classList.add('short-title');
      if (apart()) bar.classList.add('tight');
      if (apart()) bar.classList.remove('short-title','tight');
    }
    if (controls.getBoundingClientRect().width > available()) bar.classList.add('tight');
    if (controls.getBoundingClientRect().width > available()) bar.classList.add('compact');
     
    if (sideways() && apart()) bar.classList.add('tight','compact');
    if (apart()) {
      bar.classList.add('stacked');
       
      if (bar.classList.contains('compact') && controls.querySelector('#day span')) {
        bar.classList.remove('compact');
        if (controls.getBoundingClientRect().width > available()) bar.classList.add('compact');
      }
    }
     
    if (bar.classList.contains('compact') && rows() > 1) { bar.classList.add('near'); if (rows() > 1) bar.classList.remove('near'); }
  }
  addEventListener('resize', fit);
  document.fonts.ready.then(fit);
   
  addEventListener('load', () => { if (cramped()) fit(); });
   
   
  let change;
  controls.addEventListener('change', () => {
    clearTimeout(change);
    change = setTimeout(fit);
  });
  const changed = c => {
    if (c.type === 'attributes') {
      const value = c.target.getAttribute(c.attributeName);
      if (value === c.oldValue) return false;
       
       
      if (c.attributeName === 'aria-pressed' && c.oldValue !== null && value !== null &&
          c.target.matches('.yatzyPage #hint') && matchMedia('(max-width: 760px)').matches) return false;
      return true;
    }
    const a = c.addedNodes, b = c.removedNodes;
    return a.length !== 1 || b.length !== 1 || a[0].nodeType !== 3 || b[0].nodeType !== 3 || a[0].data !== b[0].data;
  };
  new MutationObserver(changes => {
    if (changes.some(changed)) {
      clearTimeout(change);
      fit();
    }
  }).observe(controls, { subtree:true, childList:true, attributeOldValue:true, attributeFilter:['data-n','aria-pressed','hidden'] });
   
  const levels = controls.querySelector('#opt');
  if (levels?.querySelector('[data-short]')) {
    const options = [...levels.options], full = options.map(o => o.text), phone = matchMedia('(max-width: 760px)');
    const label = open => options.forEach((o, i) => {
      const text = phone.matches && !open && o.selected ? o.dataset.variant || o.dataset.short : full[i];
      if (o.text !== text) o.text = text;
    });
    const value = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value');
    Object.defineProperty(levels, 'value', { get() { return value.get.call(this); }, set(v) { value.set.call(this, v); label(); } });
    for (const type of ['pointerdown','keydown']) levels.addEventListener(type, () => label(true));
     
    levels.addEventListener('change', () => setTimeout(label));
    levels.addEventListener('blur', () => label());
    addEventListener('pointerdown', e => { if (e.target !== levels) label(); }, true);
    phone.addEventListener('change', () => label());
    label();
  }
  fit();
}
 
const Soli = (() => {
  const embed = document.body.classList.contains('embed'), lang = document.documentElement.lang;
   
   
  function gameLink() {
    const option = location.hash.slice(1);
    if (/^(?:daily(?:=\d+)?(?:&date=20\d\d-\d\d-\d\d&v=\d+)?|friend(?:=local|=invite)?|rule=1|cells=[1-4]|case=[a-z]\d+|kind=(?:classic|arrows)|tur=koz|gaple|practice=[\w-]+|hand=[\w-]+(?:&solution)?)$/.test(option))
      return '?'+option;
  }
  const entry = gameLink();
  if (entry) {
    try { window.history.replaceState(window.history.state,'',entry); }
    catch { location.replace(entry); }  
  }
   
  addEventListener('hashchange',()=>{
    const next = gameLink();
    if (next) location.replace(next);
  });
   
  const digits = text => text.replace(/[٠-٩۰-۹०-९০-৯੦-੯૦-૯௦-௯౦-౯೦-೯൦-൯]/g,c=>{
    const n=c.charCodeAt(0);
    return n>=0x966 ? (n&127)-0x66 : n-(n>=0x6f0?0x6f0:0x660);
  });
  document.addEventListener('input',e=>{
    const el=e.target;
    if (!el.matches?.('input[inputmode=numeric]')) return;
    const value=digits(el.value);
    if (value!==el.value) {
      const cursor=el.selectionStart;
      el.value=value;
      if (cursor!=null) el.setSelectionRange(cursor,cursor);
    }
  },true);
   
  document.addEventListener('beforeinput',e=>{
    if (!e.data || !e.cancelable || !e.target.matches?.('input[type=number]')) return;
    const value=digits(e.data);
    if (value===e.data) return;
    e.preventDefault();
    document.execCommand('insertText',false,value);
  },true);
   
   
   
   
   
  let chosen;
  {
    const popovers = globalThis.CSS?.supports?.('selector(:popover-open)') ? ',:popover-open' : '';
    const windows = () => [...document.querySelectorAll('dialog[open],#end:not([hidden])'+popovers)];
    const sheet = w => popovers && w.popover === 'auto' && w.matches(':popover-open');
    const table = e => e.closest?.('.desk,#board'), duel = () => document.getElementById('board')?.classList.contains('duel');
     
    const under = e => {
      const button = e.closest?.('button,[role="button"]'), text = button?.textContent.trim();
      if (!/\p{L}/u.test(text || '') || button.matches('.holding [data-c][aria-pressed]') || button.closest('.card,.tile,.die,[role="grid"],[role="gridcell"]')) return {};
       
      return { button, text, words:button.hasAttribute('aria-pressed') ? '' : text.replace(/[\d\s]+/g,''), box:button.closest('.pick,dialog,.bar,.felt') };
    };
    const same = (a,b) => a.button === b.button ? a.words === b.words : !!a.button && a.box === b.box && a.text === b.text;
    let press, dead = false;
    addEventListener('pointerdown',e => {
      if (!e.isPrimary) return;
      const now = { x:e.clientX, y:e.clientY, time:e.timeStamp, open:windows(), tool:e.target.closest?.('.bar button'), ...under(e.target) }, last = press;
      if (e.spent) now.open.push(null);  
      const twice = last && now.time-last.time < 350 && Math.hypot(now.x-last.x,now.y-last.y) < 24;
       
      dead = !!twice && !(now.tool && now.tool === last.tool) && (last.open.length !== now.open.length || last.open.some((w,i) => w !== now.open[i]) || duel() && !same(last,now));
      if (dead) return;
      press = now;
      const button = e.target.closest?.('button');
      const b = chosen?.box, late = b && !now.open.length && now.time-chosen.time < 1200 && now.x > b.left && now.x < b.right && now.y > b.top && now.y < b.bottom;
      dead = !!table(e.target) && (late || now.open.some(w => !w || sheet(w) && !w.contains(e.target) && button?.popoverTargetElement !== w));
    },true);
    const stop = e => {
      if (e.type === 'click') {
        if (!e.detail) return;  
        if (press && !dead) {
          const gone = press.open.some(w => w && !(w.open || w.id === 'end' && !w.hidden || sheet(w)));
          dead = gone && !!table(e.target) && !press.open.some(w => w?.contains(e.target)) || duel() && !same(press,under(e.target));
        }
      }
      if (!dead) return;
      e.skipped = true;
      e.stopImmediatePropagation();
      if (e.type === 'click') e.preventDefault();
    };
    for (const name of ['pointerdown','pointerup','mousedown','mouseup','touchstart','touchend','click','dblclick']) addEventListener(name,stop,true);
  }
   
  function showQuestion() {
    const item=document.getElementById(location.hash.slice(1));
    if (item?.matches('.answers details[id]')) {
      item.open=true;
      item.scrollIntoView({block:'start'});
    }
  }
  if (document.querySelector('.answers details[id]')) {
    document.addEventListener('toggle',e=>{
      const item=e.target;
      if (!item.matches('.answers details[id]')) return;
      if (item.open || location.hash==='#'+item.id)
        window.history.replaceState(window.history.state,'','#'+(item.open?item.id:item.closest('section').id));
    },true);
    addEventListener('hashchange',showQuestion);
    if (location.hash) showQuestion();
  }
   
  if (lang==='mr') {
    const write = Number.prototype.toLocaleString;
    Number.prototype.toLocaleString = function(code,options) { return write.call(this,code,{numberingSystem:'latn',...options}); };
  }
   
  const region = globalThis.soliCountry;
   
  const script = lang==='sr' ? 'sr-Latn' : lang;
  const locale = lang==='sr' ? 'sr-Latn-'+(region || 'RS') : lang==='mr' ? 'mr-'+(region || 'IN')+'-u-nu-latn' : region ? lang.split('-')[0]+'-'+region : lang;
  const dateLocale = locale.startsWith('ar-') ? locale+'-u-ca-gregory' : locale;
  function weekStart() {
    try {
      const area = new Intl.Locale(locale);
      const info = area.getWeekInfo?.() || area.weekInfo;
      if (info) return info.firstDay%7;
    } catch {}
    const place = region || ({he:'IL',ar:'EG',fa:'IR',en:'US',hi:'IN',te:'IN',ta:'IN',mr:'IN',ml:'IN',kn:'IN',gu:'IN',pa:'IN',ja:'JP',ko:'KR',pt:'BR','zh-TW':'TW'})[lang];
    if ('AF BH DJ DZ EG IQ IR JO KW LY OM QA SD SY'.split(' ').includes(place)) return 6;
    if ('AR BR CA CO IL IN JP KR MX PE PH PT SA SG TW US VE ZA'.split(' ').includes(place)) return 0;
    return 1;
  }
  const bar = document.querySelector('.bar');
   
  const title = bar?.querySelector('h1');
  if (title && !embed && document.querySelector('.desk')) {
    const skip = document.createElement('a');
    skip.className = 'skip-game';
    skip.textContent = title.textContent;
    title.id ||= 'game-title';
    title.tabIndex = -1;
    skip.href = '#'+title.id;
    skip.onclick = e => { e.preventDefault(); title.focus(); };
    document.body.prepend(skip);
  }
   
  const upright = matchMedia('(max-width: 760px) and (orientation: portrait)'), raised = [];
  function raise() {
    for (const room of document.querySelectorAll('.bar-room')) {
      const button = document.getElementById(room.dataset.for);
      if (button && !raised.some(r => r.button === button)) raised.push({button,room,home:document.createComment('')});
    }
    for (const {button,room,home} of raised) {
      const up = button.classList.contains('raised');
      if (up === upright.matches) continue;
      if (up) { button.replaceWith(room); home.replaceWith(button); }
      else { button.replaceWith(home); room.replaceWith(button); }
      button.classList.toggle('raised',!up);
    }
  }
  raise(); addEventListener('resize',raise);
  if (bar && !bar.measured) fitToolbar(bar,embed,Phone.sideways);
   
  const sty = document.getElementById('sty');
  if (sty && bar) {
    const cfg = JSON.parse(document.getElementById('cfg')?.textContent || '{}');
    const names = cfg.styles || cfg.access?.styles || cfg.t?.styles;
    if (names) {
      sty.setAttribute('aria-labelledby','style');
      const close = document.createElement('button');
      close.type = 'button';
      close.className = 'style-close';
      close.textContent = '×';
      close.setAttribute('aria-label',sty.dataset.close);
      close.onclick = e => { e.stopPropagation(); sty.close(); };
       
      const title = document.createElement('h2'), rank = row => row.matches('.deck-choices') ? 0 : ['.sw-cards,.sw-tiles','.sw-back','.sw-table'].findIndex(q => row.querySelector(q)) + 1 || (row.dataset.caption ? 5 : 9);
      title.textContent = document.getElementById('style')?.getAttribute('aria-label') || '';
      const label = () => {
        const rows = [...sty.querySelectorAll(':scope > div')].filter(row => rank(row) < 9), sorted = [...rows].sort((a,b) => rank(a) - rank(b));
        const head = sty.firstElementChild === close ? close.nextElementSibling : sty.firstElementChild;
        if (rows.length && (head !== title || sorted.some((row,i) => row !== rows[i]))) sty.prepend(title,...sorted);
         
        const reds = sty.querySelector('.sw-back[data-v="red"]')?.parentElement;
        if (reds && !sty.classList.contains('tarotStyle') && !reds.querySelector('[data-v="tartan"]')) ['tartan','rings','lattice','scales'].forEach((v,i) => {
          const b = document.createElement('button');
          b.type = 'button'; b.className = 'sw sw-back'; b.dataset.k = 'back'; b.dataset.v = v;
          b.setAttribute('aria-label',names.back+' '+(5+i));
          reds.append(b);
        });
         
        const fourth = reds?.querySelector('[data-v="black"],[data-v="tint"]');
        if (fourth && !sty.classList.contains('tarotStyle') && !reds.querySelector('[data-v="grey"]')) for (const v of ['grey','net-red','net-blue','net-green']) {
          const b = document.createElement('button');
          b.type = 'button'; b.className = 'sw sw-back'; b.dataset.k = 'back'; b.dataset.v = v;
          b.setAttribute('aria-label',names.back+' · '+(names[v] || names[v.slice(4)]+' 2'));
          fourth.before(b);
        }
         
        for (const row of sty.querySelectorAll(':scope > div')) {
          const front = row.querySelector('.sw-cards[data-v="holdem"]'), swatch = front || row.querySelector('.sw-table,.sw-back,.sw-tiles');
          row.classList.toggle('sw-fronts', !!front);
          const name = swatch && names[swatch.dataset.k || 'table'];
          if (name) row.dataset.caption = name;
        }
        if (sty.dataset.close && sty.firstElementChild === title) sty.prepend(close);
        for (const b of sty.querySelectorAll('button[data-v]')) {
           
          const {k} = b.dataset, root = document.documentElement, tinted = k === 'back' && root.dataset.tint;
          if (k === 'back' && ['black','tint'].includes(b.dataset.v)) b.dataset.v = tinted ? 'tint' : 'black';
          const {v} = b.dataset, old = b.getAttribute('aria-label'), colour = tinted && {red:tinted,tint:'red'}[v] || v;
           
          if (tinted && v === 'red' && root.hasAttribute('data-fixedback')) b.setAttribute('aria-label',names.back+' 1');
          else if (names[colour] && (!old || old === v || old === k+': '+v || old === k+' '+v || k === 'back'))
            b.setAttribute('aria-label',[names[k],names[colour]].filter(Boolean).join(' · '));
          const row = b.parentElement;
          if (row !== sty && names[k || 'table']) row.dataset.label = names[k || 'table'];
           
          let chosen = root.dataset[k || 'table'] ?? document.getElementById('board')?.dataset[k || 'table'];
           
          if (k === 'back' && (chosen === (tinted || 'tint') || tinted && chosen === 'black' || root.hasAttribute('data-fixedback') && ['green','black'].includes(chosen))) chosen = 'red';
          if (k === 'back' && chosen && chosen === root.dataset.twin) chosen = chosen === 'scales' ? 'blue' : 'red';
          if (k === 'cards' && ![...row.children].some(e => e.dataset.v === chosen && !e.hidden)) chosen = 'classic';  
          if (k === 'back' && chosen && ![...row.children].some(e => e.dataset.v === chosen && getComputedStyle(e).display !== 'none')) chosen = 'red';
          if (chosen != null) b.setAttribute('aria-pressed',chosen === v);
        }
      };
      new MutationObserver(label).observe(sty,{childList:true,subtree:true});
       
      new MutationObserver(() => { if (sty.open) { sty.scrollTop = 0; label(); } }).observe(sty,{attributes:true,attributeFilter:['open']});
       
      addEventListener('DOMContentLoaded',() => {
        label();
        sty.addEventListener('click',() => queueMicrotask(label));
      });
    }
  }
   
  const fetched = new Set(); let coming;
  sty?.addEventListener('click', e => {
    const b = e.target.closest('.sw-cards'), v = b?.dataset.v, board = document.getElementById('board');
    if (!v || !board) return;
    if (!['holdem','four','old'].includes(v) || fetched.has(v)) { coming = ''; return; }  
    e.stopImmediatePropagation();
    if (coming === v) return;
    coming = v;
    for (const other of b.parentElement.children) other.setAttribute('aria-pressed',other === b);
    const load = (name, usual) => new Promise(done => {
      const now = getComputedStyle(board).getPropertyValue(name).replace(/\\/g,'').match(/url\(["']?([^"')]+)/)?.[1] || usual, img = new Image();
      if (!now) return done();
      img.onload = img.onerror = done;
      img.src = now.replace(/-(holdem|four|old)(?=(-s)?\.webp)/,'').replace(/(-s)?\.webp$/,`-${v}$1.webp`);
    });
     
    const all = Promise.all([load('--deck'), (v === 'old' || v === 'four' && board.classList.contains('indexed')) && load('--pips','/img/pips.webp'), v === 'old' && document.fonts?.load('700 20px "Old Signs"','\u2660')]);
    Promise.race([all, new Promise(done => setTimeout(done,3000))]).then(() => { if (coming !== v) return; fetched.add(v); b.click(); });
  }, true);
   
  sty?.addEventListener('click', e => {
    if (e.target.closest('button[data-v],button[data-deck]')) chosen = { time:e.timeStamp, box:sty.getBoundingClientRect() };
    if (e.target.closest('button[data-v]')) queueMicrotask(() => sty.close());
  }, true);
   
  const table = document.querySelector('#board.duel');
  if (table) {
    const aside = () => {
      const box = table.querySelector(':scope > .pick')?.getBoundingClientRect();
      for (const e of table.querySelectorAll(':scope > :is(.tag,.contract,.calling)')) {
        const r = box?.width && e.getBoundingClientRect();
        e.classList.toggle('aside', !!r && r.left < box.right && r.right > box.left && r.top < box.bottom && r.bottom > box.top);
      }
    };
    new MutationObserver(list => {
      if (list.some(m => [...m.addedNodes,...m.removedNodes].some(e => e.classList?.contains('pick')))) { aside(); requestAnimationFrame(aside); }
    }).observe(table,{childList:true});
  }
   
   
  function styleRow(k, useful, french = true, coloured = true) {
    const row = sty?.querySelector(`[data-k="${k}"]`)?.parentElement, big = french && row?.querySelector('[data-v="holdem"]') && row.querySelector('[data-v="big"]');
    if (big) { big.hidden = !useful; row.querySelector('[data-v="four"]').hidden = !coloured; }
    if (row) row.hidden = !big && !useful;
  }
   
  function front(src) {
    const chosen = document.documentElement.dataset.cards;
    return ['holdem','four','old'].includes(chosen) ? src.replace(/(-s)?\.webp$/, `-${chosen}$1.webp`) : src;
  }
   
  function back(pack) {
    const root = document.documentElement, own = `url(${pack.back || '/img/backs/solid-red.webp'})`;
    root.style.setProperty('--back', own); root.style.setProperty('--own', own);
    root.style.setProperty('--tint', pack.tint ? `url(${pack.tint})` : own);
    root.toggleAttribute('data-ownback', !/solid/.test(own));  
    if (pack.tint) root.dataset.tint = pack.ink || 'black'; else delete root.dataset.tint;
     
    const twin = /karo/.test(own) ? 'tartan' : /atlas|setka/.test(own) ? 'scales' : '';
    if (twin) root.dataset.twin = twin; else delete root.dataset.twin;
  }
   
   
  function ownPrint(national) {
    if (national) styleRow('cards', false, false);
    return !national && document.documentElement.dataset.cards === 'big';
  }
   
   
  function peek(board, printed, begin) {
    let timer = 0, finger = null, copy = null, held = false;
    const lower = () => {
      clearTimeout(timer); finger = null;
      if (copy) { copy.remove(); copy = null; held = true; }
    };
    const lift = card => {
       
      if (!card.isConnected) { const face = card.querySelector('.face').outerHTML; card = [...board.querySelectorAll('.card.up')].find(c => c.querySelector('.face')?.outerHTML === face); }
      if (!card) return lower();
      const g = getComputedStyle(card.querySelector('.face')), tall = card.offsetHeight / card.offsetWidth;
      const w = Math.min(Math.max(card.offsetWidth * 1.3, 104), innerWidth * .4, innerHeight * .6 / tall), h = w * tall;
      const above = finger.y - h - 26, left = above < 6 ? finger.x + (finger.x > innerWidth / 2 ? -w - 34 : 34) : finger.x - w / 2;
      copy = document.createElement('i'); copy.className = 'peek'; copy.setAttribute('aria-hidden','true');
      Object.assign(copy.style, { width:w + 'px', height:h + 'px', left:Math.max(6, Math.min(innerWidth - w - 6, left)) + 'px', top:Math.max(6, above) + 'px',
        backgroundImage:g.backgroundImage, backgroundSize:g.backgroundSize, backgroundPosition:g.backgroundPosition });
      document.body.append(copy); begin?.();
    };
    addEventListener('pointerdown', ev => {
      if (!ev.isPrimary) return;
      lower(); held = false;
      const card = board.contains(ev.target) && ev.target.closest('.card.up');
      if (!card || ev.button || !card.querySelector('.face') || !printed(card)) return;
      const r = card.getBoundingClientRect();
      const at = [.12,.5,.88];
      if (at.every(x => at.every(y => card.contains(document.elementFromPoint(r.left + r.width * x, r.top + r.height * y))))) return;
      finger = { id:ev.pointerId, x:ev.clientX, y:ev.clientY };
      timer = setTimeout(lift, 380, card);
    }, true);
    addEventListener('pointermove', ev => {
      if (finger?.id === ev.pointerId && !copy && Math.hypot(ev.clientX - finger.x, ev.clientY - finger.y) > 7) lower();
    }, true);
    for (const name of ['pointerup','pointercancel','blur']) addEventListener(name, e => { if (!finger || e.type === 'blur' || e.pointerId === finger.id) lower(); }, true);
     
    addEventListener('contextmenu', ev => { if (finger && !ev.ctrlKey) ev.preventDefault(); }, true);
    addEventListener('click', ev => { if (held) { held = false; ev.stopPropagation(); ev.preventDefault(); } }, true);
  }
   
  const roomy = matchMedia('(min-width: 761px) and (min-height: 501px)'), real = width => roomy.matches && width >= 52;
   
  function cardPrint(board, width) {
     
    const widths = width == null ? Array.from(board.querySelectorAll('.card.up, #tricks .slot'), e => parseFloat(getComputedStyle(e).width)) : [width];
    const small = widths.some(w => w < 84);
    board.classList.toggle('jumbo', small || document.documentElement.dataset.cards === 'big');
    styleRow('cards', !small || widths.some(real));
  }
   
 
 
 
 
 
 
 
 
  function faces(cards, cw, ch = cw * 1.454, least = cw) {
    let mark = cw, sign = cw * .7, number = 0;
    const chosen = document.documentElement.dataset.cards, large = roomy.matches && chosen === 'big';  
    const poker = chosen === 'holdem' && cw >= 34, printed = !large && real(cw) || poker, corners = poker ? [.26, .38] : [.2, .27];  
    const seen = cards.map(([e, x, y], i) => {
      let wide = cw, high = ch, free = printed;  
      for (let k = i + 1; k < cards.length; k++) {
        const dx = cards[k][1] - x, dy = cards[k][2] - y;
        if (Math.abs(dx) > cw - 1 || Math.abs(dy) > ch - 1) continue;
        if (dx < cw * corners[0] && dy < ch * corners[1]) free = false;
         
        if (dx >= cw * .75 || dy < 17 && dx / cw >= dy / ch) wide = Math.min(wide, Math.max(0, dx)); else high = Math.min(high, dy);
      }
      const room = high - ch * .05, corner = Math.min(wide * .8, large ? Math.max(24, cw * .36) : Math.max(20, cw * .27), room / 2.35);  
      const is = high >= ch * .7 && (wide >= cw * .75 || Math.min(wide, least) >= Math.max(cw * .65, 34)) || free && (wide >= cw * .75 || wide < 15) ? 'whole' :
        wide < (poker ? 10 : 15) || high < (poker ? 12 : 17) ? 'sliver' : wide >= cw * .75 && high < ch ? 'topcut' : 'overlap';
      if (e && is !== 'sliver') mark = Math.min(mark, is === 'whole' ? wide : is === 'topcut' ? Math.min(wide, room / .45) : corner / .4);
      if (e && is === 'whole') sign = Math.min(sign, wide * .7, high * .485);
      if (e && is === 'overlap') number = Math.min(number || corner, corner);
      return [is, Math.round(wide * 10) / 10, Math.round(high * 10) / 10, room];
    });
    if (number) seen.forEach(([is, , , room], i) => { if (cards[i][0] && is === 'topcut') number = Math.min(number, room * .89); });  
    cards.forEach(([e], i) => {
      const [is, wide, high] = seen[i], key = [is, wide, high, mark, sign, number, cw, poker].join(' ');
      if (!e || e.seen === key) return;
      e.seen = key;
      for (const name of ['overlap', 'topcut', 'sliver']) e.classList.toggle(name, is === name);
      e.classList.toggle('jack', e.querySelector('.face')?.style.getPropertyValue('--r').trim() === '10');
      const set = (name, value) => { if (value) e.style.setProperty(name, value + 'px'); else e.style.removeProperty(name); };
      set('--sight', wide < cw && wide);
      set('--under', is === 'whole' && high < ch && ch - high);
      set('--mark', mark < cw && mark);
      set('--sign', sign < cw * .7 && sign);
      set('--corner', is === 'overlap' && number);
      set('--number', number);
      set('--head', poker && is !== 'whole' && high < ch && high);
    });
  }
   
 
 
 
 
  function arrivals(remember = true) {
    const slot = 'solicards-new' + location.pathname;
    let before, news = new Set();
    return (hand) => {
      if (!before) {
        if (!hand.length) return news;  
        before = [];
        try {
          const [cards, last] = remember ? JSON.parse(sessionStorage.getItem(slot)) : [[],[]];
          if (cards.length === hand.length && hand.every((c) => cards.includes(c))) { before = cards; news = new Set(last); }
        } catch {}
      }
      const came = hand.filter((c) => !before.includes(c));
      if (came.length) news = new Set(came.length * 2 <= hand.length ? came : []);
      else if (hand.length < before.length) news = new Set();
      else return news;
      before = hand.slice();
      try { if (remember) sessionStorage.setItem(slot, JSON.stringify([before, [...news]])); } catch {}
      return news;
    };
  }
   
  document.getElementById('style')?.addEventListener('click', () => {
    const backs = [...document.querySelectorAll('#board .back')];
    if (backs.length) styleRow('back', backs.some(e => e.getClientRects().length && !e.closest('.up')));
  }, true);
   
  const help = document.querySelector('.bar a.help[href="#how"]'), told = document.getElementById('how'), closing = document.getElementById('sty')?.dataset.close;
  const cross = shut => {
    const e = document.createElement('button');
    e.type = 'button'; e.className = 'rules-close'; e.textContent = '\u00d7';
    e.setAttribute('aria-label',closing || '\u00d7');
    e.onclick = ev => { ev.stopPropagation(); shut(); };
    return e;
  };
  if (help && told?.closest('.guide')) help.onclick = e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    const box = document.createElement('dialog'), sheet = document.createElement('div'), guide = told.closest('.guide').cloneNode();
    box.className = 'rules over-table';
    box.setAttribute('aria-label',help.title);
    sheet.className = told.closest('.text')?.className.replace('wrap','') || 'text';
     
    const parts = [told];
    for (const e of told.closest('.text').querySelectorAll('section#rules, .rulebook')) {
      const part = e.closest('section'), whole = part && !part.contains(told) && part.firstElementChild !== e ? part : e;
      if (!parts.some(p => p.contains(whole)) && !whole.closest('.side,#faq')) parts.push(whole);
    }
    guide.append(...parts.map(e => e.cloneNode(true)));
    guide.querySelector('#how > *')?.after(...guide.querySelectorAll('.move'));  
    for (const e of guide.querySelectorAll('.play-links,#faq')) e.remove();
    for (const e of guide.querySelectorAll('[id]')) { e.dataset.part = e.id; e.removeAttribute('id'); }
    sheet.append(guide); box.append(cross(() => box.close()),sheet); document.body.append(box);
    box.onclick = e => { if (e.target === box) box.close(); };
    box.onclose = () => { box.remove(); help.focus({preventScroll:true}); };
    box.showModal();
    box.scrollTop = 0;
  };
   
  const choices = document.getElementById('rulesBox');
  if (choices) {
    const close = cross(() => choices.close());
    new MutationObserver(changes => {
      if (!choices.open || !choices.querySelector(':scope > .done')) return;
      if (!choices.contains(close)) choices.prepend(close);  
      if (changes.some(c => c.attributeName === 'open')) { close.focus({preventScroll:true}); choices.scrollTop = 0; }
    }).observe(choices,{childList:true,attributeFilter:['open']});
  }
  const params = new URLSearchParams(location.search);
   
  const puzzleVersion = '1';
  const unavailable = params.has('daily') && params.has('v') && params.get('v') !== puzzleVersion;
  const requested = !unavailable && params.has('daily') && params.get('date');
  if (unavailable && (document.getElementById('daily-line') || document.getElementById('edition'))) leaveDailyLink();
  function versionNotice(words) {
    if (!unavailable) return;
    const note = document.createElement('div'), link = document.createElement('a');
    note.className = 'day-unavailable';
    note.setAttribute('role','status');
    link.href = '#daily';
    link.textContent = words.fresh;
    note.append(words.unavailable+' ',link);
     
    const line = document.getElementById('daily-line');
    if (line) line.before(note);
    else editionPage.prepend(note);
  }
  const editionPage = document.getElementById('edition');
  if (unavailable && editionPage) versionNotice(JSON.parse(editionPage.dataset.words));
  const validDay = d => /^20\d{2}-\d{2}-\d{2}$/.test(d) && Number.isFinite(Date.parse(d)) && new Date(d).toISOString().startsWith(d);
  const archive = validDay(requested) && requested !== date() ? requested : '';
   
   
  function previous(k) {
    try {
       
      const current = localStorage.getItem(k);
      const saved = JSON.parse(current), then = o => [o?.day,o?.date,o?.today].includes(archive);
       
      if (then(saved) || Object.values(saved || {}).some(o => then(o) || then(o?.game) || then(o?.o))) return current;
      const parked = JSON.parse(localStorage.getItem(k+'-previous'));
      if (parked?.day===archive) return parked.value;
    } catch {}
    return null;
  }
  function keepPrevious(k,day,value) {
    return store.setItem(k+'-previous',JSON.stringify({day,value:JSON.stringify(value)}))!==false;
  }
  function parkDaily(k,day,value) {
    if (archive || !params.has('daily') || !validDay(day) || day===date()) return false;
    return keepPrevious(k,day,value);
  }
   
   
   
  function replacingDay(k,before,after) {
    const words = k.startsWith('solicards-wordsearch-v1-') && !k.endsWith('-previous'), ten = /^solicards-reasoning-2-(?!.*-(?:archive|previous)$)/.test(k);
    if (!words && !ten && !/^solicards-.+-(?:today|daily|day)$/.test(k)) return true;
    const dayOf = o => words ? o?.daily?.date : [o?.day,o?.today,(ten || k.endsWith('-day')) && o?.date,o?.S?.day,o?.S?.o?.day].find(validDay);
    let old;
    try { old = JSON.parse(before); } catch { return true; }
    const day = dayOf(old);
    if (!validDay(day) || day===date() || words && !old.daily.found?.length) return true;
    return dayOf(JSON.parse(after))!==date() || keepPrevious(k,day,old);
  }
  let disk;
  if (!embed && !document.body.classList.contains('hiddenobjects')) try {
    window.localStorage.getItem('solicards-play');
     
    const chosen = k => /^solicards-(look$|deck-|computer-speed$)/.test(k);
    disk = Saves(archive ? {
      getItem:k => chosen(k) ? localStorage.getItem(k) : sessionStorage.getItem(archive+'-'+k) ?? ((k==='solicards-daily-carrom-shot-'+archive || k==='solicards-daily-crokinole-shot-'+archive) ? localStorage.getItem(k) : previous(k)),
      setItem:(k,v) => chosen(k) ? localStorage.setItem(k,v) : sessionStorage.setItem(archive+'-'+k,v),
      removeItem:k => chosen(k) ? localStorage.removeItem(k) : sessionStorage.removeItem(archive+'-'+k)
    } : window.localStorage);
  } catch {}
  const persistent = !!disk;
  function unsaved() {
    const text = document.body.dataset.saveNote;
    if (!text || document.getElementById('save-note')) return;
    const line = document.createElement('div');
    line.id = 'save-note';
    line.setAttribute('role','status');
    (bar || document.querySelector('.frame-title') || document.body.firstElementChild).after(line);
    line.textContent = text;
    if (embed) {
      const link = document.createElement('a');
      link.href = location.pathname.replace(/^\/embed\//,'/');
      link.target = '_blank';
      link.rel = 'noopener';
      link.textContent = document.querySelector('.frame-title').textContent;
      line.append(' ',link);
    }
  }
  if (embed) unsaved();
   
   
   
   
  const seen = new Map(), memory = new Map();
  const opponent=document.querySelector('select[data-opponent]');
   
   
  const available=value=>[...opponent.options].some(o=>o.value===value && !o.disabled);
  function opponentLevel(value) {
    if (opponent.hasAttribute('data-numbered')) {
      if (/^[678]$/.test(value)) value='5';
    } else if (!available(value)) {
      if (value==='4') value='3';
      if (value==='0') value='1';
    }
    return available(value) ? value : null;
  }
  const askedLevel=opponent?.id==='opt' && !location.hash.startsWith('#room=') &&
    !params.has('daily') && opponentLevel(params.get('level'));
  let initialLevel=opponent?.id==='opt' ? askedLevel : embed && document.getElementById('opt')?.dataset.initial;
  if (askedLevel) {
    opponent.addEventListener('change',()=>{ initialLevel=null; },true);
    opponent.value=askedLevel;
    addEventListener('DOMContentLoaded',()=>{
      if (initialLevel && !opponent.disabled && opponent.value!==askedLevel && available(askedLevel)) {
        opponent.value=askedLevel;
        opponent.dispatchEvent(new Event('change',{bubbles:true}));
      }
    });
  }
  if (initialLevel && document.body.classList.contains('mj')) {
    memory.set('solicards3-mahjong-options',JSON.stringify({opt:+initialLevel,layout:[0,1,0,2][initialLevel]}));
  }
  const position = k => /^solicards3?-/.test(k) &&
    !/^solicards-(daily-|finished-|record-|quick-|names-|deck-|computer-speed$|record-freecell-|me$|play$|seats$|tombola$|recent$)/.test(k) &&
    !/-(opt|prefs|rules|stats|options|level|names|next)$/.test(k);
   
  const several = k => /^solicards-(look$|pegsolo|teasers|bubbles|cube|g2048|kanji|lines|mazes|crosssums|nonogram|snake$|matches|pairs|riddles|scramble|spotdiff-v2-|wordsearch)/.test(k);
   
   
  function join(mine, theirs, next, boards = true) {
    const record = o => o && typeof o==='object' && !Array.isArray(o);
    const plain = json => { try { const o=JSON.parse(json); return record(o) ? o : null; } catch { return null; } };
     
    const text = JSON.stringify, same = (x,y) => still(text(x))===still(text(y));
    const most = (x,y) => record(x) && record(y) ? Object.fromEntries(Object.keys({...x,...y}).map(k => [k,most(x[k],y[k])])) : x>y ? x : y ?? x;
    const a=plain(mine) || {}, b=plain(theirs), c=plain(next);
    if (!b || !c) return null;
     
    if (!boards) for (const [k,v] of Object.entries({table:'green',back:'red',cards:'classic',size:'normal',clock:'on',any:'off',rise:'on'})) a[k] ??= v;
    let kept = true;
    for (const n of new Set([...Object.keys(a),...Object.keys(b)])) {
      if (n==='active') continue;
      if (n==='best') { c[n]=most(b[n],c[n]); continue; }
      const twice = boards && !same(b[n],a[n]) && !same(c[n],a[n]) && !same(b[n],c[n]) && /^(board|regular|daily|one|two)/.test(n);
      if (twice) kept = false;
      else if (!same(c[n],a[n]) || same(b[n],a[n]) && text(c[n])!==text(a[n])) continue;
      if (n in b) c[n]=b[n]; else delete c[n];
    }
    return { json:JSON.stringify(c), kept };
  }
   
  let left = false, clearing = false;
  document.addEventListener('visibilitychange', () => {
    clearing = true;
    queueMicrotask(() => { clearing = false; });
  },true);
  for (const on of ['pagehide','pageshow']) addEventListener(on, () => { left = on==='pagehide'; }, true);
  const seatGroup=k=>!embed && !persistent && (k==='solicards-seats' || k==='solicards-tombola');
  const store = {
     
    register(k,check) { disk?.register(k,check); },
     
    saved(k) {
      try { if (persistent && !archive) return JSON.parse(window.localStorage.getItem(k)); } catch {}
    },
     
    getItem(k,adopt) {
      if (memory.has(k)) return memory.get(k);
      if (initialLevel && /-(opt|level)$/.test(k) && /^\d+$/.test(initialLevel)) return initialLevel;
      try {
        if (seatGroup(k)) return sessionStorage.getItem(k);
        const value = disk?.getItem(k) ?? null;
         
        if (value!=null && opponent?.id==='opt' && /-(opt|level)$/.test(k)) {
          return opponentLevel(value) ?? '2';
        }
        if (position(k) && (adopt || !seen.has(k))) seen.set(k,value);
        return value;
      } catch { return null; }
    },
     
     
    commit(k,before,value) {
      if (!persistent || archive) return 'failed';
      try {
        for (const [name,old] of before) {
          if (memory.has(name)) return 'failed';
          if (disk.getItem(name) !== old) return 'changed';
        }
        disk.setItem(k,value);
        if (disk.getItem(k) === value) return 'saved';
      } catch {}
      return 'failed';
    },
    setItem(k,v,compact) {
      v=String(v);
      try {
        if (seatGroup(k)) {
          sessionStorage.setItem(k,v);
          memory.delete(k);
          return;
        }
        const theirs = disk?.getItem(k) ?? null, before = seen.get(k);
         
        if (theirs===null && before && (left || clearing || still(v)===still(before))) return false;
        const own = !seen.has(k) || theirs===null || still(theirs)===still(before);
        const joined = own ? { json:v, kept:true } : several(k) && theirs !== null ? join(before,theirs,v,k!=='solicards-look') : null;
        if (disk && joined) {
          if (!archive && theirs && !replacingDay(k,theirs,joined.json)) throw Error('No room');
          let text = joined.json;
          try { disk.setItem(k,text); }
          catch (error) {
            if (!compact || text!==v) throw error;
            text = compact();
            disk.setItem(k,text);
          }
          if (position(k)) seen.set(k,joined.json===v ? text : v);
          if (joined.kept) {
            memory.delete(k);
            return;
          }
        }
      } catch {}
      memory.set(k,v);
      if ((position(k) || k.startsWith('solicards-daily-carrom-shot-') || k.startsWith('solicards-daily-crokinole-shot-')) && !left && !clearing && !/-(active|best|previous)$/.test(k)) unsaved();
      return false;
    }
  };
   
  function still(json) { return json?.replace(/"(sec|ms|flag)":([\d.]+|true|false),?|,"(sec|ms|flag)":([\d.]+|true|false)(?=})/g,''); }
  if (persistent) addEventListener('storage', e => {
    if (seen.has(e.key) && seen.get(e.key) === e.oldValue && still(e.oldValue) === still(e.newValue)) seen.set(e.key,e.newValue);
  });
   
  const key = 'solicards-play';
  function history() {
    try {
      const h=JSON.parse(store.getItem(key));
      if (Array.isArray(h?.days) && Number.isInteger(h.streak)) return h;
    } catch {}
    return {};
  }
  const two = n => String(n).padStart(2,'0');
   
  const dates = JSON.parse(document.body.dataset?.dates || 'null');
  function dateLabel(d, form, options) {
    if (!dates) return d.toLocaleDateString(dateLocale,options);
    const numeric = form==='short' || form==='numeric';
    const parts = {year:d.getFullYear(),month:numeric?two(d.getMonth()+1):dates.month[d.getMonth()],
      day:numeric?two(d.getDate()):d.getDate(),weekday:dates.weekday[d.getDay()]};
    return dates[form].replace(/\{(\w+)\}/g,(_,key)=>parts[key]);
  }
  function date(offset = 0) {
    const d = new Date(); d.setDate(d.getDate() + offset);
    return [d.getFullYear(), d.getMonth()+1, d.getDate()].map((n) => String(n).padStart(2,'0')).join('-');
  }
   
  const calendarKey = 'solicards-finished-days';
  function completedDays() {
    try {
      const days = JSON.parse(store.getItem(calendarKey));
      if (Array.isArray(days)) return days.filter(validDay);
    } catch {}
    return [];
  }
  function markDay(day) {
    if (embed || archive || !validDay(day) || day>date()) return;
    const days = completedDays();
    if (!days.includes(day)) store.setItem(calendarKey,JSON.stringify([...days,day].sort()));
  }
  function week(label, always) {
    if (embed) return '';
    const days = new Set(completedDays());
    if (!always && ![...days].some(day=>day>=date(-6) && day<=date())) return '';
    const offset = days.has(date()) ? 0 : -1;
    let n = 0;
    while (days.has(date(offset-n))) n++;
    return `<section class="week">${n ? label.replace('{}',n.toLocaleString(lang)) : ''}<div>${Array.from({ length: 7 }, (_,i) => {
      const day = date(i-6);
      return `<time datetime="${day}"${days.has(day) ? ' class="played"' : ''}>${lang==='fa' ? new Date(day+'T12:00:00').toLocaleDateString(lang,{day:'numeric'}) : Number(day.slice(-2)).toLocaleString(lang)}</time>`;
    }).join('')}</div></section>`;
  }
  const dealDate = () => archive || date();
   
  const edition = lang==='pt-BR' ? 'pt' : lang;
  const dailyKey = game => ['mystery','riddles','hangman','rebus','scramble','wordsearch','crossword','arrowwords','twisters'].includes(game) ? game+'-'+edition : game;
  const dailyQuery = (day,level='') => '?daily'+(level!=='' ? '='+level : '')+'&date='+day+'&v='+puzzleVersion;

   
  const practiceQuery = day => dailyQuery(day)+'&practice=1';
   
  function dayWon(game, day) {
    if (embed || !validDay(day)) return;
     
    const stores = [store];
    if (archive) try { stores.push(window.localStorage); } catch {}
    for (const from of stores) {
      try {
        const won = JSON.parse(from.getItem('solicards-me'))?.days?.[game+day];
        if (won?.opt) return won;
        const saved = JSON.parse(from.getItem('solicards3-'+game+'-daily'));
        if (saved?.won && saved.day===day) return saved;
        if (won) return {};
      } catch {}
    }
  }
   
  function practice(game, opt) {
    const asked = params.has('practice');
    if (!validDay(requested) || !asked && !archive) return;
    const won = dayWon(game,requested);
    if (!won && (persistent || !asked)) return;
    carry(practiceQuery(requested));
    return { day:requested, opt:won?.opt || opt, from:won?.from };
  }
   
  function dayIndex(day, length) {
    const index = Date.parse(day) / 86400000 % length;
    return index < 0 ? index + length : index;
  }

   
  let finishedDay = '';
  function finish(game, day) {
    finishedDay = day;
    if (!embed && day && (day===archive || day<=date())) {
      if (game!=='clock') markDay(day);
      const key='solicards-finished-' + dailyKey(game);
      if (day===dealDate() || (store.getItem(key) || '') < day) store.setItem(key, day);
    }
  }
  const options = { mode:'same-origin', redirect:'error', credentials:'omit', referrerPolicy:'no-referrer', cache:'no-store' };
  async function totals(response, collection) {
    if (!response.ok || !response.headers.get('content-type')?.startsWith('application/json')) return;
    const stats = await response.json();
    if (collection) return stats;
    if (!stats || !Number.isSafeInteger(stats.plays) || !Number.isSafeInteger(stats.wins) ||
        stats.plays < 0 || stats.wins < 0 || stats.wins > stats.plays) return;
    return stats;
  }
  function roomTimeout(ms) {
    if (window.AbortSignal?.timeout) return AbortSignal.timeout(ms);
    const controller=new AbortController();
    setTimeout(()=>controller.abort(),ms);
    return controller.signal;
  }
   
   
  const seatTimers=new Map();
  function expireSeats(group) {
    try {
      const storage=group==='ng-seats'?sessionStorage:store;
      const seats=JSON.parse(storage.getItem(group)||'{}');
      const now=Date.now();
      let next=Infinity,changed=false;
      for (const [k,v] of Object.entries(seats)) {
        if (v?.until>now) next=Math.min(next,v.until);
        else { delete seats[k]; changed=true; }
      }
      if (changed) storage.setItem(group,JSON.stringify(seats));
      clearTimeout(seatTimers.get(group));
      if (next<Infinity) seatTimers.set(group,setTimeout(()=>expireSeats(group),Math.min(2000000000,next-now)));
    } catch {}
  }
  if (!embed) {
    for (const group of ['solicards-seats','solicards-tombola','ng-seats']) expireSeats(group);
    try {
       
       
      const id=location.hash.match(/^#room=([a-f0-9]{32}|[1-9]\d{6})(?:\.|$)/)?.[1];
      for (let i=sessionStorage.length-1;i>=0;i--) {
        const k=sessionStorage.key(i);
        if (k==='ng-'+id || !persistent && (k==='tb-'+id || k==='seat-'+id || k==='seat-'+id+'.guest')) continue;
        if (/^(seat-[a-f0-9]{32}(\.guest)?|tb-\d{7}|ng-\d{7})$/.test(k)) sessionStorage.removeItem(k);
      }
    } catch {}
  }
   
  function watchRoom(pause) {
    let wake;
    document.addEventListener('visibilitychange',()=>{
      if (document.hidden) {
        if (!wake) wake=pause();
      } else if (wake) {
        const resume=wake;
        wake=null;
        resume();
      }
    });
  }
   
  function newSeatKey() {
    return Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
  }
   
  async function counter(url,init,collection=false) {
    const controller = window.AbortController && new window.AbortController();
    let timer;
    try {
      return await Promise.race([
        fetch(url,{...init,signal:controller?.signal}).then(r=>totals(r,collection)),
        new Promise(resolve => {
          timer=setTimeout(()=>{ controller?.abort(); resolve(); },6000);
        })
      ]);
    } finally { clearTimeout(timer); }
  }
   
  const FEW = 10;
  async function collection(day) {
    const rows = await counter('/api/daily?' + new URLSearchParams({game:'all-'+edition,day}), {...options,cache:'default'}, true);
    return Object.fromEntries(Object.entries(rows || {}).filter(([,s]) => Number.isSafeInteger(s?.plays) &&
      s.plays>=FEW && Number.isSafeInteger(s.wins) && s.wins>=0 && s.wins<=s.plays));
  }
  async function counts(game, day) {
    const now = await counter('/api/daily?' + new URLSearchParams({game,day}), options);
    return now?.plays >= FEW ? now : undefined;
  }

  const number = n => n.toLocaleString(lang);
  function label(template, n) {
    const [many, one] = template.split('~');
    const singular = n === 1 || (n === 0 && (lang === 'fr' || lang === 'pt-BR'));
    return (singular && one ? one : many).replace('{}', number(n));
  }
  function summary([played, won], {plays,wins}) {
    return label(played,plays) + (won ? ' · ' + label(won,wins) : '');
  }
   
  const allPoints = (T, all) => T.total.replace('{}',number(all));
   
   
  const dotted = html => html.replace(/[ \u00a0]· /g,'<span class="dot"><span> ·</span> </span>');
  function dots(root) {
    const walk = document.createTreeWalker(root,NodeFilter.SHOW_TEXT), found = [];
    while (walk.nextNode()) if (/[ \u00a0]· /.test(walk.currentNode.data) && !walk.currentNode.parentNode.closest('.dot,button,select,textarea')) found.push(walk.currentNode);
    for (const text of found) {
      const line = document.createElement('template');
      line.innerHTML = dotted(' · ');
      text.replaceWith(...text.data.split(/[ \u00a0]· /).flatMap((part,i) => i ? [line.content.cloneNode(true),part] : [part]));
    }
  }
  function shareButton(button, share, copied, text, url) {
    button.textContent = share;
    button.onclick = async () => {
      if (navigator.share) {
        try { await navigator.share({text,url}); return; }
        catch (e) { if (e.name === 'AbortError') return; }
      }
      try {
        await navigator.clipboard.writeText(text + ' ' + url);
        button.textContent = '✓ ' + copied;
      } catch { window.prompt(share, text + ' ' + url); }
    };
  }

   
  let onMove, activeDay;
  async function report(game, day, seconds) {
    if (archive || (embed && seconds != null) || day !== date()) return;
    const action = seconds == null ? 'play' : 'win';
    const key = 'solicards-daily-' + game + '-' + action;
    const claim = () => {
      if (day !== date()) return false;
      if (store.getItem(key) === day) return false;
      store.setItem(key, day);
      return true;
    };
    const first = navigator.locks && persistent ? await navigator.locks.request(key, claim) : claim();
    const data = { game, day };
    if (seconds != null) data.seconds = seconds;
    let stats;
    try {
      stats = first
        ? await counter('/api/daily', { ...options, method:'POST', referrerPolicy:'strict-origin', headers:{ 'Content-Type':'application/json' },
            body:JSON.stringify({ ...data, action }), keepalive:true })
        : await counter('/api/daily?' + new URLSearchParams(data), options);
    } finally {
       
      if (first && !stats && store.getItem(key) === day) store.setItem(key, '');
    }
    if (!(stats?.plays >= FEW)) return;
    if (stats.faster !== undefined && (action !== 'win' || stats.wins < 10 ||
        !Number.isInteger(stats.faster) || stats.faster < 0 || stats.faster > 100)) return;
     
    if (action === 'win') {
      const mark = day + '/' + seconds;
      if (first) store.setItem(key + '-time', mark);
      if (store.getItem(key + '-time') !== mark) delete stats.faster;
    }
    return stats;
  }

   
  function followDay(day) {
    const url = new URL(location.href);
    if (!url.searchParams.has('date') || url.searchParams.get('date') === day) return;
    url.searchParams.set('date',day);
    window.history.replaceState(window.history.state,'',url);
  }

  function leaveDailyLink() {
    const url = new URL(location.href);
    if (!url.searchParams.has('daily') && !url.searchParams.has('date')) return;
    url.searchParams.delete('date');
    url.searchParams.delete('v');
    url.searchParams.delete('daily');
    window.history.replaceState(window.history.state,'',url);
  }

  function dayHelp(T, line, status) {
    const trigger = document.getElementById('day') || document.getElementById('sg-daily');
    const words = T.daymatch || JSON.parse(trigger.dataset.match);
    versionNotice(words);
    const heading = trigger.getAttribute('aria-label') || T.daily;
    const help = document.createElement('button');
    help.type = 'button';
    help.id = 'day-help';
    help.textContent = '?';
    help.title = words.hint || trigger.title;
    help.setAttribute('aria-label',heading + ' · ' + help.title);
    help.setAttribute('aria-haspopup','dialog');
    line.append(help);
    const nav = window.history;
     
    if (nav?.state?.dayHelp) {
      const {dayHelp,...state} = nav.state;
      nav.replaceState(state,'');
    }
    let box;
    function open(from, state) {
      if (box?.open || line.hidden || document.querySelector('dialog[open], [role="dialog"]:not([hidden])')) return;
      state.pause?.();
      const sheet = box = document.createElement('dialog');
      sheet.id = 'daymatch';
      sheet.className = 'sure';
      sheet.setAttribute('aria-labelledby','day-title');
      sheet.setAttribute('aria-describedby','day-copy day-next');
      sheet.innerHTML = '<button type="button" class="cross" autofocus>\u00d7</button><h2 id="day-title"></h2><p id="day-copy"></p><p id="day-next"></p>';
      const [cross,title,copy,next] = sheet.children;
      cross.setAttribute('aria-label',words.close);
      title.textContent = heading;
      copy.textContent = [help.title,state.resume && words.wait].filter(Boolean).join(/^ja|^zh/.test(lang) ? '' : ' ');
      const tomorrow = new Date();
      tomorrow.setHours(24,0,0,0);
       
      const time = tomorrow.toLocaleTimeString(locale,{hour:'numeric',minute:'2-digit',...(dates && {hourCycle:'h23'})});
      next.textContent = words.next.replace('{}','\u2068' + time + '\u2069');
      const dismiss = () => sheet.close();
      cross.onclick = dismiss;
       
       
      let resume;
      const today = () => line.querySelector('a:not([hidden])');
      if (today() || state.resume) {
        const row = document.createElement('div'), button = (text,act) => {
          const b = document.createElement('button');
          b.type = 'button'; b.textContent = text; b.onclick = act;
          row.append(b); return b;
        };
        if (today() || !state.over && !(finishedDay && finishedDay === activeDay)) button(words.play,() => {
          const link = today();
          if (link) resume = () => location.assign(link.href);
          dismiss();
        }).className = 'go';
        if (state.resume) button(words.back,() => { resume = state.resume; dismiss(); });
        sheet.append(row);
      }
      sheet.onkeydown = e => e.stopPropagation();
      sheet.onclick = e => {
        if (e.target !== sheet) return;
        const r = sheet.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dismiss();
      };
      const restore = () => {
        if (line.hidden) leaveDailyLink();  
        resume?.();
        (resume || line.hidden ? trigger : from).focus({preventScroll:true});
      };
      sheet.onclose = () => {
        sheet.remove();
        removeEventListener('popstate',dismiss);
         
        if (nav.state?.dayHelp) {
          addEventListener('popstate',restore,{once:true});
          nav.back();
        } else restore();
      };
       
      try { nav.pushState({...nav.state,dayHelp:true},''); } catch {}
      addEventListener('popstate',dismiss);
      document.body.append(sheet);
      sheet.showModal();
      sheet.scrollTop = 0;
    }
    help.onclick = () => open(help,status());
    return (active,won) => {
      if (!active || won) box?.close();
    };
  }

   
  let carried = '', translations;
  function markLinks() {
    const index=document.getElementById('opt')?.selectedIndex;
    for (const link of document.querySelectorAll('.langs a, #languages li a[hreflang]')) {
      const modes=link.dataset.modes?.split('|');
      const base=modes?.[0] || link.pathname;
      if (carried && translations.has(base)) link.href=base+carried;
      else if (modes) link.href=modes[index+1] || base;
      else if (link.search) link.search='';
       
      link.relList.toggle('nofollow',!!link.search);
    }
  }
  function carry(search) {
    if (!bar || embed) return;
     
     
    if (search && (unavailable || !/^\?(?:daily(?:=\d+)?&date=20\d\d-\d\d-\d\d&v=\d+(?:&practice=1)?|maze=\d+|cells=[1-3])$/.test(search))) search='';
    if (!search && !carried && !document.querySelector('.langs [data-modes]')) return;
    carried=search;
    if (!translations) {
      translations = new Set([...document.querySelectorAll('head link[rel="alternate"][hreflang]')].map(link => new URL(link.href).pathname));
      const lists = new MutationObserver(markLinks);
      for (const list of document.querySelectorAll('.langs, #languages ul')) lists.observe(list,{childList:true});
    }
    markLinks();
  }

  function challenge(T, game, status) {
    const [same, played, won, faster, share, wonIn, moves] = T.challenge || [];
    const line = document.getElementById('daily-line'), totals = line.querySelector('.totals');
    const panel = document.getElementById('daily-stats'), button = document.getElementById('share');
    const dateBox = line.querySelector('.date'), description = line.querySelector('.same');
    const explain = dayHelp(T,line,status);
     
    function fitLine() {
      const overflows = () => line.scrollWidth > line.clientWidth || line.firstElementChild.scrollWidth > line.firstElementChild.clientWidth;
      line.classList.remove('compact-counts');
      dateBox.hidden = description.hidden = false;
      if (overflows()) dateBox.hidden = true;
      if (overflows()) {
        description.hidden = true;
        dateBox.hidden = false;
        if (overflows()) dateBox.hidden = true;
        if (overflows()) line.classList.add('compact-counts');
      }
    }
    if (window.ResizeObserver) new ResizeObserver(fitLine).observe(line);
    document.fonts.ready.then(fitLine);
    const fresh = document.createElement('a');
    fresh.textContent = (T.daymatch || JSON.parse(document.getElementById('day').dataset.match)).fresh;
    fresh.hidden = true;
    line.insertBefore(fresh,document.getElementById('day-help'));
    let version = 0, midnight, displayed, pending, level;
    function rollover() {
      if (line.hidden) return;
      fresh.hidden = displayed === date();
       
      fresh.href = dailyQuery(date(),level);
      fresh.rel = 'nofollow';
      line.classList.toggle('earlier',!fresh.hidden);
      fitLine();
      clearTimeout(midnight);
      midnight = setTimeout(rollover, new Date().setHours(24,0,0,0) - Date.now() + 1);
    }
    addEventListener('pageshow',rollover);
    addEventListener('focus',rollover);
    addEventListener('visibilitychange',rollover);
    function show(day, seconds, count, variant='') {
      const current = ++version, win = seconds != null;
      if (day!==displayed || !win) pending = null;
      activeDay = displayed = day;
      level = variant;
      onMove = null;
      clearTimeout(midnight);
      line.hidden = !day;
      if (!day) {
        leaveDailyLink();
        if (archive) location.replace(location.href);
      } else followDay(day);
      carry(day ? dailyQuery(day,level) : '');
      totals.hidden = true;
      if (panel) panel.hidden = true;
      if (button) button.hidden = line.hidden || !win;
      explain(!!day && day===date(),win);
      if (!day) return;
      const d = new Date(day + 'T12:00:00');
      const short = dateLabel(d,'short',{ month:'2-digit', day:'2-digit' });
      line.querySelector('.long').textContent = dateLabel(d,'day',{ month:'long', day:'numeric' });
      line.querySelector('.short').textContent = short;
      dateBox.hidden = false;
      if (same) description.textContent = ' · ' + same;
      rollover();
      if (!game) return;
      if (win) {
        finish(game, day);
        const clock = Math.floor(seconds/60) + ':' + String(seconds%60).padStart(2,'0');
        const text = T.gameName + ' · ' + T.daily + ' ' + short + ' · ' + wonIn.replace('{}',clock) + (count == null ? '' : ' · ' + label(moves,count));
        const url = location.origin + location.pathname.replace(/^\/embed\//,'/') + dailyQuery(day,level);
        shareButton(button,share,T.copied,text,url);
      }
      if (day!==date() || archive) return;
      const id = game+'-'+edition;
       
      const play = () => pending ||= report(id,day).catch(()=>{});
      if (!win) onMove = () => { onMove=null; play(); };
       
      const result = win ? (pending || Promise.resolve()).then(()=>store.getItem('solicards-daily-'+id+'-play')==='' && report(id,day)).then(()=>report(id,day,seconds)) : counts(id,day);
      result.then(stats => {
        if (!stats || version !== current) return;
        const { plays, wins, faster:percent } = stats;
        const description = summary([played,won],stats);
        totals.querySelector('.long').textContent = description;
        totals.querySelector('.short').setAttribute('aria-label',description);
        totals.title = description;
        totals.querySelector('.plays').textContent = number(plays);
        totals.querySelector('.wins').textContent = number(wins);
        totals.hidden = false;
        fitLine();
        if (win) {
          panel.hidden = false;
          panel.textContent = description;
          if (percent !== undefined && !document.querySelector('#board.table4, #board.rummy')) {
            const rank = document.createElement('b');
             
            const phrase = lang === 'it' && /^(1|8|11|8[0-9])$/.test(percent) ? faster.replace('del {}', 'dell’{}') : faster;
            rank.textContent = phrase.replace('{}', (percent/100).toLocaleString(lang,{style:'percent'}));
            panel.append(rank);
          }
        }
      }).catch(() => {});
    }
    return show;
  }
   
   
  function games(key, T, open) {
    const read = suffix => { try { return JSON.parse(store.getItem(key + suffix)); } catch {} };
     
    const dateOf = s => s?.friend ? '#' + s.friend : s?.day || s?.date || '';
    const valid = s => !!s?.P || Array.isArray(s?.seen);
    const slots = { regular: read('-regular'), daily: read('-daily'), friend: read('-friend') };
     
     
    const changed = new Set();
    if (persistent) addEventListener('storage', e => {
      for (const name of ['regular','daily','friend']) {
        if (e.key === key + '-' + name && still(e.oldValue) !== still(e.newValue)) changed.add(name);
      }
    });
    function parked(name) {
      if (changed.delete(name)) {
        memory.delete(key + '-' + name);
        seen.delete(key + '-' + name);
        slots[name] = read('-' + name);
      }
      return slots[name];
    }
    const saved = read('');
    const active = Object.hasOwn(slots,saved?.slot) ? slots[saved.slot] : saved;
    const slot = date => !date ? 'regular' : date[0]==='#' ? 'friend' : 'daily';
    const query = new URLSearchParams(location.search), linked = query.has('daily');
    const sent = /^[1-9]-[1-9]\d{0,9}$/.test(query.get('hand')) ? '#' + query.get('hand') : '';
    const formatDate = date => dateLabel(new Date(date + 'T12:00:00'),'numeric');
    const started = s => valid(s) && !s.won && !!(s.moves || s.board || Array.isArray(s.seen) && s.seen.includes(2));
     
    const older = () => started(parked('daily')) && dateOf(slots.daily) !== dealDate() ? dateOf(slots.daily) : '';
    function allowToday(next) {
      const previous = older();
      if (!previous) return next();
      const box = confirmNew(T, next, T.gameName + ' · ' + formatDate(previous));
       
      if (previous !== current) box.querySelector('button').addEventListener('click', () => open(previous));
    }
    let current = dateOf(active);
    let unparked = valid(active) ? slot(current) : null;
    function other() { return parked(current ? 'regular' : 'daily'); }
    function select(date) {
      current = date;
      const s = parked(slot(date));
      round(dateOf(s) === date && started(s));
      if (valid(s) && dateOf(s) === date) return s;
       
      if (slot(date) === 'daily') try {
        const aside = JSON.parse(store.getItem(key + '-daily-previous')), then = aside.day === date && JSON.parse(aside.value);
        if (valid(then) && dateOf(then) === date) { round(started(then)); return then; }
      } catch {}
    }
    function save(value) {
      const name = slot(current);
       
      if (changed.has(name) && (value?.P ? value.moves === slots[name]?.moves && value.P === slots[name].P :
          still(JSON.stringify(value))===still(seen.get(key + '-' + name)))) return;
      slots[name] = valid(value) ? value : null;
      changed.delete(name);
       
       
      function write(state) {
        const json = JSON.stringify(state);
        const compact = state?.past?.length ? () => JSON.stringify({...state,past:[]}) : null;
        if (store.setItem(key + '-' + name, slots[name] ? json : 'null', compact)===false) return;
        if (unparked === name) unparked = null;
         
         
         
        if (unparked) return;
         
        seen.delete(key);
        store.setItem(key, state ? json : '', slots[name] ? () => JSON.stringify({slot:name}) : null);
      }
      write(value);
    }
     
    if (valid(active)) {
       
      const currentSlot=slots[slot(current)];
      save(valid(currentSlot) && dateOf(currentSlot)===current ? currentSlot : active);
    }
    const ask = linked && !sent && older() && !parkDaily(key+'-daily',dateOf(slots.daily),slots.daily);
    const initial = sent || (linked && !ask ? dealDate() : dateOf(valid(active) ? active : slots.regular || slots.daily));
     
    if (ask) setTimeout(() => allowToday(() => open(dealDate())));
    const status = () => ({
      started: dateOf(slots.daily) === current && started(slots.daily),
      resume: started(parked('regular')) ? () => open('') : null
    });
    return { select, save, initial, sent, active, allowToday, status, date: () => current, waiting: () => started(other()) };
  }
  function confirmNew(T, next, choice = '', stay) {
    const box = document.createElement('dialog');
    let sure = false;
    box.className = 'sure';
    box.setAttribute('aria-labelledby', 'game-choice game-warning');
    const title = document.createElement('strong');
    title.id = 'game-choice'; title.textContent = choice;
    const warning = document.createElement('p');
    warning.id = 'game-warning'; warning.textContent = T.sure;
    const row = document.createElement('div');
    const keep = document.createElement('button'), go = document.createElement('button');
    keep.textContent = T.keep; keep.onclick = () => box.close();
    go.className = 'go'; go.textContent = T.neu;
    go.onclick = () => { sure = true; box.close(); next(); };
    row.append(keep, go); box.append(title, warning, row);
    box.onclick = e => { if (e.target === box) box.close(); };
    box.onclose = () => { box.remove(); if (!sure) stay?.(); };
    document.body.append(box);
    box.showModal();
    return box;
  }
  function daily(T, daysWon, dailyKey, start, game, playing, games, again) {
    const show = challenge(T, game, games.status);
    const $ = id => document.getElementById(id);
    const cal = $('cal'), words = T.daymatch || JSON.parse($('day').dataset.match), same = words.hint || $('day').title;
    function askNew(next, choice = '', changingLevel = false) {
      if (!playing() && !(changingLevel && games.date() && games.waiting())) return next();
      confirmNew(T, next, choice);
    }
    function calendar(off,arrow) {
      const now = new Date(dealDate() + 'T12:00:00');
      const persian = lang==='fa' && new Intl.DateTimeFormat('fa',{day:'numeric',numberingSystem:'latn'});
      const dayNumber = d => persian ? Number(persian.formatToParts(d).find(p=>p.type==='day').value) : d.getDate();
       
      const month = delta => {
        const d = new Date(now), first = () => d.setDate(d.getDate()+1-dayNumber(d));
        first();
        for (let i=0; i<Math.abs(delta); i++) { d.setDate(d.getDate()+(delta<0 ? -1 : 32)); first(); }
        return d;
      };
      const finished = new Set(completedDays());
      const m = month(off), cursor = new Date(m), days = [], firstDay = weekStart();
      do {
        const key = cursor.getFullYear()+'-'+two(cursor.getMonth()+1)+'-'+two(cursor.getDate());
        days.push(`<button type="button" data-day="${key}"${cursor > now ? ' disabled' : ''}${finished.has(key) || daysWon[dailyKey(key)] ? ' class="won"' : ''}${key === dealDate() ? ' aria-current="date"' : ''}>${(days.length+1).toLocaleString(lang)}</button>`);
        cursor.setDate(cursor.getDate()+1);
      } while (dayNumber(cursor) !== 1);
      const monthName = delta => dateLabel(month(off+delta),'heading',{month:'long',year:'numeric'});
      const weekday = i => dates?.narrow[(firstDay+i)%7] || new Date(2023,0,1+firstDay+i).toLocaleDateString(dateLocale,{ weekday:'narrow' });
      cal.setAttribute('aria-label',T.other+' · '+monthName(0));
      cal.innerHTML = `<button type="button" class="cross" aria-label="${words.close}">\u00d7</button><h2>${T.other}</h2><p>${same}</p>${week(T.streak)}<p><button type="button" data-m="${off - 1}" aria-label="${monthName(-1)}">\u2039</button><b>${monthName(0)}</b><button type="button" data-m="${off + 1}" aria-label="${monthName(1)}"${off < 0 ? '' : ' disabled'}>\u203A</button></p><div>${Array.from({ length: 7 }, (_, i) => `<i>${weekday(i)}</i>`).join('')}${'<i></i>'.repeat((m.getDay() + 7 - firstDay) % 7)}${days.join('')}</div>`;
      for (const b of cal.querySelectorAll('.won')) {
        b.setAttribute('aria-label',b.textContent+' ✓'+(again && daysWon[game+b.dataset.day] ? ' · '+again : ''));
      }
      if (!cal.open) cal.showModal();
      else (cal.querySelectorAll('[data-m]:enabled')[arrow] || cal.querySelector('[data-m]:enabled'))?.focus({preventScroll:true});
    }
    cal.onclick = (ev) => {
      if (ev.target === cal || ev.target.closest('.cross')) return cal.close();
      const b = ev.target.closest('button');
      if (!b) return;
      if (b.dataset.m) return calendar(Number(b.dataset.m),b.previousElementSibling ? 1 : 0);
      cal.close();
      const day = b.dataset.day;
       
      if (again && dayWon(game,day)) return location.assign(practiceQuery(day));
       
      askNew(() => archive && day!==archive ? location.assign(dailyQuery(day)) : start(day), dateLabel(new Date(day + 'T12:00:00'),'long', { dateStyle:'long' }));
    };
    const today = () => start(dealDate());
     
    $('day').onclick = () => games.date() === dealDate() ? start('') : /^\d/.test(games.date()) ? askNew(today, T.daily) : games.allowToday(today);
    $('other').onclick = () => calendar(0);
    $('past').onclick = () => calendar(0);
    return {
      today, askNew,
      show(day, seconds, moves) {
        const won = seconds != null;
        show(day, seconds, moves);
        $('day').setAttribute('aria-pressed', !!day);
        $('other').hidden = !day;
        $('daily-win').hidden = !(day && won);
        if (day && won) $('last-week').innerHTML = week(T.streak);
      }
    };
  }
  const box = document.getElementById('install'), ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
  let prompt, last;
   
  const page = document.querySelector('main'), dayLine = document.getElementById('daily-line');
  const offered = on => { box.hidden = !on; page.classList.toggle('offers',on); };
  const dated = () => page.classList.toggle('dated',!dayLine.hidden);
  if (page && dayLine && document.querySelector('.back-today')) { dated(); new MutationObserver(dated).observe(dayLine,{attributes:true,attributeFilter:['hidden']}); }
  function offer() {
    if (!box || !persistent || (!ios && !navigator.userAgentData?.mobile && !matchMedia('(max-width: 760px)').matches) || (!prompt && !ios) || navigator.standalone || matchMedia('(display-mode: standalone)').matches) return;
    const h = history();
    if (!(h.count >= 3) || h.offered) return;
    h.offered = true;
    try { store.setItem(key,JSON.stringify(h)); } catch { return; }
    document.querySelector('.desk').after(box);
    offered(true);
    const button = box.firstElementChild;
    button.onclick = () => {
      if (ios) { const p = document.createElement('span'); p.textContent = button.dataset.help; button.replaceWith(p); }
      else { offered(false); prompt.prompt(); prompt = null; }
    };
    box.lastElementChild.onclick = () => offered(false);
    addEventListener('keydown',(e) => { if (e.key === 'Escape') offered(false); });
  }
   
   
  const {t:words,worker:engine} = JSON.parse(document.getElementById('cfg')?.textContent || '{}'), button = document.getElementById('endgo');
  if (button && words?.forTwo) {
    const link = document.createElement('a'), board = document.getElementById('board');
    link.className = 'for-two';
    [link.href, link.textContent] = words.forTwo;
    const offerMore = new MutationObserver(() => {
      if (board.dataset.pairs === 'yes') return link.remove();
      if (board.dataset.friend === 'end') document.getElementById('friend-actions').append(link);
      else if (button.textContent === words.again) button.after(link);
      else link.remove();
    });
    offerMore.observe(button, { childList:true });
    offerMore.observe(board, { attributeFilter:['data-friend'] });
  }
   
  const twoList=document.querySelector('main.hub .two-ways')?.closest('main');
  if (twoList) {
    twoList.addEventListener('click',e=>{
      const action=e.target.closest('.two-ways a');
      if (!action || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button) return;
      window.history.replaceState({...window.history.state,twoAction:action.getAttribute('href')},'');
    });
    addEventListener('pageshow',()=>{
      const {twoAction,...rest}=window.history.state || {};
      if (!twoAction) return;
      window.history.replaceState(rest,'');
      for (const a of twoList.querySelectorAll('.two-ways a')) {
        if (a.getAttribute('href')!==twoAction) continue;
        a.focus({preventScroll:true});
        a.scrollIntoView({block:'nearest',behavior:'instant'});
        break;
      }
    });
  }
  const finder = document.querySelector('.find-games');
  if (finder && window.history.state?.finder) window.history.back();
  function recent() {
    try {
      const ids = JSON.parse(store.getItem('solicards-recent'));
      if (Array.isArray(ids)) return ids.slice(0,4);
    } catch {}
    return [];
  }
  let openGames;
  async function showGames(keyboard) {
    if (finder.hasAttribute('aria-busy')) return;
    if (!openGames) {
      finder.setAttribute('aria-busy','true');
      try {
        openGames = (await import(finder.dataset.finder)).openFinder;
      } catch {
         
        const menu = document.querySelector('.games .solo-menu > button');
        menu.focus();
        menu.click();
        return;
      } finally {
        finder.removeAttribute('aria-busy');
      }
    }
    if (!document.querySelector('dialog[open]')) openGames(finder, recent(), keyboard);
  }
  if (finder) finder.onclick = e => showGames(!e.detail);
  if (finder) addEventListener('keydown', e => {
    if (e.key !== '/' || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.isComposing ||
        e.target.isContentEditable || e.target.closest('input,textarea,select') || document.querySelector('dialog[open]')) return;
    e.preventDefault();
    showGames(true);
  });
   
  let keyboard = false, watching, restoreFrame;
  function forgetBoard() {
    watching?.disconnect();
    watching = null;
    cancelAnimationFrame(restoreFrame);
  }
  function returnToBoard(board, previous) {
    forgetBoard();
    if (!board || !keyboard) return;
    let restored;
    const old = previous?.closest('button,[tabindex]');
    const index = old && [...board.querySelectorAll('.card.mine')].indexOf(old);
    function restore() {
      const active = document.activeElement;
      if (active !== document.body && !board.contains(active)) return forgetBoard();
      if (board.closest('[inert], [hidden]') || board.classList.contains('finished')) return;
      const enabled = el => el.matches('button:enabled,[tabindex="0"]:not(:disabled)') &&
        !el.closest('[hidden],[inert],[aria-hidden=true]') && el.getClientRects().length;
       
       
      if (active !== document.body && enabled(active) &&
          !(active === restored && active.matches('.card.mine[aria-disabled=true]'))) return;
      const choices = [...board.querySelectorAll('button:enabled,[tabindex="0"]')].filter(el=>
        enabled(el) && !el.closest('.tools,.chips,[aria-disabled=true]'));
      const cards = choices.filter(e=>e.matches('.card.mine'));
      const same = choices.find(e=>e.id && e.id===old?.id ||
        ['i','c','side','move','bid'].some(k=>old?.dataset[k]!=null && e.dataset[k]===old.dataset[k]));
      const next = same || (index>=0 && cards[Math.min(index,cards.length-1)]) || choices[0];
      restored = next;
      next?.focus({preventScroll:true});
    }
    function queue() {
      cancelAnimationFrame(restoreFrame);
      restoreFrame = requestAnimationFrame(restore);
    }
    watching = new MutationObserver(queue);
    watching.observe(board,{subtree:true,childList:true,attributes:true,attributeFilter:['disabled','inert','hidden','tabindex','aria-disabled']});
    queue();
  }
   
   
  const walks = e => e.type==='click' || e.key==='Tab' || (e.key==='Enter' || e.key===' ') && e.target.matches?.('button,a,summary,.card,[role="gridcell"]');
  addEventListener('pointerdown',()=>{keyboard=false;delete document.documentElement.dataset.keys;forgetBoard();},true);
  function remember(e) {
    keyboard=true;
    if (walks(e)) document.documentElement.dataset.keys='';
    const board=e.target.closest?.('#board.duel');
    if (board) returnToBoard(board,e.target);
  }
  addEventListener('keydown',remember,true);
  addEventListener('click',e=>{ if (!e.detail && e.isTrusted) remember(e); },true);
   
  addEventListener('change',e=>{ if (!keyboard && e.target.matches?.('.bar select')) e.target.blur(); },true);
  addEventListener('focusin',e=>{ if (!e.target.closest?.('#board')) forgetBoard(); },true);
  function liveLine() {
    const line=document.createElement('span');
    line.className='spoken-only';
    line.setAttribute('role','status');
    line.setAttribute('aria-atomic','true');
    document.body.append(line);
    return line;
  }
  const speech = document.querySelector('.desk') && liveLine();
   
  function watchStatus(board) {
    const line=liveLine();
    function sync() {
      const text=[...board.querySelectorAll('[data-spoken]')].map(e=>[e.dataset.spoken,e.textContent.trim()].filter(Boolean).join(' · ')).filter(Boolean).join(' · ');
      if (line.textContent!==text) line.textContent=text;
    }
    new MutationObserver(sync).observe(board,{childList:true,subtree:true,characterData:true});
    sync();
  }
   
  const record = (T,wins,own) => [T.wins,T.losses].map((name,i) =>
    '<span'+(own ? '' : ' class="tally"')+'>'+name+' <b>'+wins[i]+'</b></span>').join('');
  function speak(...words) {
    if (speech) speech.textContent = words.filter(v=>v!=null && v!=='').join(' · ');
  }
  function gridKeys(grid,cells,columns) {
    grid.keyEvents?.abort();
    grid.keyEvents=new AbortController();
    const options={signal:grid.keyEvents.signal};
    cells.forEach((c,i)=>c.tabIndex=i ? -1 : 0);
    grid.addEventListener('focusin',e=>{
      if (cells.includes(e.target)) cells.forEach(c=>c.tabIndex=c===e.target ? 0 : -1);
    },options);
    grid.addEventListener('keydown',e=>{
      const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-columns,ArrowDown:columns}[e.key];
      const i=cells.indexOf(e.target), j=i+step;
      if (!step || i<0 || e.altKey || e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      if (Math.abs(step)===1 && Math.floor(i/columns)!==Math.floor(j/columns)) return;
      cells[j]?.focus();
    },options);
  }
  function hintFocus(el) {
    if (keyboard && el) el.focus({preventScroll:true});
  }
   
   
  addEventListener('resize',() => {
    const desk = document.querySelector('.desk'), lit = desk ? [...desk.querySelectorAll('.hint,.suggest')] : [];
    const again = lit.map(e => {
      const mark = e.classList.contains('hint') ? 'hint' : 'suggest', way = [];
      for (let p = e; p !== desk; p = p.parentElement) way.unshift([...p.parentElement.children].indexOf(p));
      return () => {
        let p = e.isConnected ? e : desk;
        if (p !== e) for (const i of way) p = p?.children[i];
        if (p && p.localName === e.localName && p.id === e.id && p.dataset.c === e.dataset.c && p.textContent === e.textContent) p.classList.add(mark);
      };
    });
    if (lit.length) requestAnimationFrame(() => again.forEach(f => f()));
  },true);
   
  const covered = () => document.hidden || !!document.querySelector('dialog[open]');
  function onCover(change) {
    document.addEventListener('visibilitychange',change);
    new MutationObserver(change).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
  }
  function gameKey(e,board) {
    if (e.target.closest?.('header,footer,.text,input,select,textarea,dialog,[contenteditable]') || document.querySelector('dialog[open]')) return false;
    if (board.contains(document.activeElement)) return true;
    const r = board.getBoundingClientRect();
    return r.bottom >= r.height / 2 && r.top <= innerHeight - r.height / 2;
  }
   
   
  let hand = 0;
  function round(started) { hand = started ? -1 : 0; }
  function outcome(won) {
    if (hand !== 1) return;
    hand = 2;
    Soli.count?.(won ? {ended:true, won:true} : {ended:true});
  }

  function moved() {
    if (!hand) Soli.count?.({begun:true});
    if (hand < 1) hand = 1;
  }
  function played(passive = false) {
    if (embed) return;
    if (!passive) moved();
    onMove?.();
    const game = finder?.dataset.current;
    if (game) {
      const ids = recent();
      if (ids[0] !== game) try {
        store.setItem('solicards-recent', JSON.stringify([game,...ids.filter(id => id !== game).slice(0,3)]));
      } catch {}
    }
    if (activeDay && activeDay!==date()) return;
    const today = date(); if (today === last) return;
    const h = history(); h.days ||= [];
    if (!h.days.includes(today)) {
      h.streak = h.days.includes(date(-1)) ? h.streak + 1 : 1;
      h.days = [...h.days.slice(-6),today]; h.count = (h.count || 0) + 1;
      try { store.setItem(key,JSON.stringify(h)); } catch { return; }
    }
    last = today; offer();
  }
  if (!embed) {
    addEventListener('beforeinstallprompt',(e) => { e.preventDefault(); prompt = e; offer(); });
    addEventListener('appinstalled',() => { if (box) box.hidden = true; });
    if (ios) offer();
     
    let worker;
    try { worker = navigator.serviceWorker; } catch {}
    if (worker) {
      addEventListener('online',()=>worker.controller?.postMessage({op:'online'}));
      const first = !worker.controller;
      worker.register('/sw.js').then(() => worker.ready).then(async ({active}) => {
        if (document.readyState !== 'complete') await new Promise((ok) => addEventListener('load',ok,{ once: true }));
         
         
        if (first) {
          const assets = performance.getEntriesByType('resource').map(r => r.name).filter(url => url.startsWith(location.origin + '/'));
          if (engine) assets.push(new URL(engine,location.origin).href);
          active.postMessage({page:location.pathname,assets});
        } else if (engine && !document.querySelector('link[rel="preload"][href="'+engine+'"]')) await fetch(engine);
      }).catch(() => {});
    }
  }
   
   
  function write(e, text) {
    const old = e.firstChild; text = String(text);
    if (globalThis.ownDigits) text = ownDigits(text);  
    if (old?.nodeType === 3 && !old.nextSibling) { if (old.data !== text) old.data = text; }
    else if (e.textContent !== text) e.textContent = text;
  }
   
  const ring = ':focus-visible', keyed = el => { try { return el.matches(ring); } catch { return el.matches(':focus'); } };
   
   
  function liftPiece(piece, dx, dy, e, zoom = 1) {
    const lift = e.pointerType === 'touch' ? Math.min(20/zoom, Math.hypot(dx,dy)*.55) : 0;
    piece.style.translate = dx+'px '+(dy-lift)+'px';
  }
  function nearDrop(e, choices) {
    if (e.pointerType !== 'touch') return;
    let gap = 8, target;
    for (const tile of choices) {
      const r = tile.getBoundingClientRect();
      if (!r.width) continue;
      const d = Math.hypot(Math.max(0,r.left-e.clientX,e.clientX-r.right),Math.max(0,r.top-e.clientY,e.clientY-r.bottom));
      if (d < gap) { gap = d; target = tile; }
    }
    return target;
  }
   
   
  function land(piece, from, zoom = 1) {
    if (!piece || !from || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const to = piece.getBoundingClientRect();
    const x = (from.left - to.left) / zoom, y = (from.top - to.top) / zoom;
    if (Math.hypot(x,y) < 1) return;
    piece.animate([{translate:x+'px '+y+'px'}, {translate:'0 0'}], {duration:150,easing:'ease-out',composite:'add'});
  }
   
   
  const kept=new WeakMap();
  function renew(box,list) {
    const had=kept.get(box) || new Map(), now=new Map(), form=document.createElement('template');
    for (const [html,child] of had) if (!list.includes(html)) child.remove();
    let at=box.firstChild;
    for (const html of list) {
      let child=now.has(html) ? null : had.get(html);
      if (child?.parentNode!==box) { form.innerHTML=html; child=form.content.firstChild; }
      if (child===at) at=at.nextSibling; else box.insertBefore(child,at);
      now.set(html,child);
    }
    while (at) { const next=at.nextSibling; at.remove(); at=next; }
    kept.set(box,now);
  }
  return { renew, covered, onCover, dots, dotted, liftPiece, nearDrop, land, faces, arrivals, record, raise, back, edition, dailyKey, script, write, keyed, dateLabel, get keyboard() { return keyboard; }, returnToBoard, speak, watchStatus, gridKeys, hintFocus, gameKey, digits, store, roomTimeout, expireSeats, watchRoom, newSeatKey, confirmNew, styleRow, ownPrint, peek, cardPrint, real, height:Phone.height, spare:Phone.spare, show:Phone.show, sideways:Phone.sideways, round, moved, told:outcome, played, recent, markDay, parkDaily, week, games, daily, dealDate, archive, dayIndex, challenge, counts, collection, dailyQuery, practiceQuery, practice, dayWon, summary, finish, shareButton, allPoints, carry, front };
})();
