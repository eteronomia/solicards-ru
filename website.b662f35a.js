 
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
  method(String.prototype,'replaceAll',function(find,put) {
    return this.replace(find instanceof RegExp ? find : new RegExp(String(find).replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'g'),put);
  });
  if (globalThis.Element) {
    for (const prototype of [Element.prototype,Document.prototype,DocumentFragment.prototype]) method(prototype,'replaceChildren',function(...nodes) {
      while (this.lastChild) this.removeChild(this.lastChild);
      this.append(...nodes);
    });
    method(Element.prototype,'getAnimations',()=>[]);
  }
  if (typeof Intl!=='undefined' && !Intl.Segmenter) Intl.Segmenter=class { segment(text) { return [...text].map(segment=>({segment})); } };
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
 
const FrameOptions = (() => {
  const palette = {green:'19553e', blue:'245188', wine:'752437', night:'323844', red:'851d2c', black:'242424'};
  const defaults = {table:'green', back:'red', accent:'wine'};
  const title = text => Array.from((text || '').replace(/[\p{Cc}\u202a-\u202e\u2066-\u2069]/gu,' ').trim()).slice(0,60).join('');
  const channels = hex => hex.match(/../g).map(x => parseInt(x,16));
  const linear = x => (x/=255) <= .04045 ? x/12.92 : ((x+.055)/1.055)**2.4;
  const light = ([r,g,b]) => .2126*linear(r)+.7152*linear(g)+.0722*linear(b);
   
   
  const limit = (light([247,243,234])+.05)/4.5-.05;
  function colour(value) {
    if (Object.prototype.hasOwnProperty.call(palette,value)) return palette[value];
    if (!/^[a-f0-9]{6}$/i.test(value || '')) return '';
    const rgb = channels(value);
    for (let n = 255; n >= 0; n--) {
      const shade = rgb.map(x => Math.round(x*n/255));
      if (light(shade) <= limit) return shade.map(x => x.toString(16).padStart(2,'0')).join('');
    }
  }
   
  function levelMenu(doc) {
    const menu = doc.querySelector('.bar #opt:not([hidden])');
    if (menu && (doc.querySelector('#board.duel,#cal') || menu.getAttribute('aria-label') === doc.body.dataset.levelLabel)) return menu;
  }
  return {title,colour,channels,defaults,levelMenu};
})();
 
if (document.getElementById('catalog')) {
  const select = document.getElementById('language');
  const catalog = document.getElementById('catalog');
  const games = JSON.parse(catalog.textContent);
  select.addEventListener('change',async event=>{
    const code = select.value;
    if (games[code]) return;
    event.stopImmediatePropagation();
    const entries = await (await fetch('/catalog-'+code+'.json')).json();
    if (code===select.value) {
      const game = document.getElementById('game');
      game.replaceChildren(...entries.map(([path,name])=>new Option(name,path)));
      game.onchange();
    }
  },true);
}
(() => {
  const $ = id => document.getElementById(id);
  const code = $('code'), copy = $('copy'), label = copy.textContent;
  const games = JSON.parse($('catalog').textContent);
  const lang = $('language'), game = $('game'), size = $('size'), preview = $('preview');
  const name = $('frame-name'), level = $('level'), colours = Object.keys(FrameOptions.defaults).map($);
  const hidden = [...document.querySelectorAll('#extras input')];
  const preset = document.createElement('label'), daily = document.createElement('input');
  daily.type = 'checkbox';
  daily.id = 'start-daily';
  const coloursRow = document.querySelector('.colours');
  const language = document.documentElement.lang.split('-')[0];
  const start = {en:'Start with today’s puzzle',es:'Empezar con el reto de hoy'};
  preset.append(daily, start[language] || hidden.find(input => input.value === 'daily').parentElement.textContent);
  game.closest('.fields').after(preset);
  const minimum = document.createElement('p');
  minimum.id = 'daily-size';
  minimum.textContent = {en:'Allow at least 266 × 576 px inside the article.',es:'Deja al menos 266 × 576 px dentro del artículo.'}[language] || '≥ 266 × 576 px';
  document.querySelector('.snippet').after(minimum);
  const compact = matchMedia('(max-width: 880px)');
  function layout() {
    if (compact.matches) $('extras').querySelector('summary').after($('custom'));
    else $('extras').before($('custom'));
    if (compact.matches && daily.checked) $('custom').after(coloursRow);
    else $('extras').before(coloursRow);
  }
  compact.addEventListener('change',layout);
  let timer;
  function reset() {
    clearTimeout(timer);
    copy.textContent = label;
  }
  copy.onclick = async () => {
    reset();
    const text = code.value;
    try {
      await navigator.clipboard.writeText(text);
      if (code.value !== text) return;
      copy.textContent = copy.dataset.done;
      timer = setTimeout(reset, 2000);
    } catch {
      $('extras').open = true;
      copy.textContent = copy.dataset.manual;
      code.focus();
      code.select();
    }
  };
  code.onclick = () => code.select();
  for (const input of colours) {
    input.value = '#'+FrameOptions.colour(FrameOptions.defaults[input.id]);
    input.onchange = () => {
      input.value = '#'+FrameOptions.colour(input.value.slice(1));
      update();
    };
  }
  function update(reload = false) {
    const params = new URLSearchParams(), title = FrameOptions.title(name.value);
    if (title) params.set('title', title);
    for (const input of colours) {
      if (!input.parentElement.hidden) params.set(input.id,FrameOptions.colour(input.value.slice(1)));
    }
    minimum.hidden = !daily.checked;
    if (daily.checked) params.set('daily','');
    else if (level.value) params.set('level',level.value);
    const hide = hidden.filter(input => input.checked && !input.parentElement.hidden);
    if (hide.length) params.set('hide',hide.map(input => input.value).join(','));
    const path = '/embed'+game.value;
    const url = path + (params.size ? '?'+params : '');
    const frame = document.createElement('iframe');
    [frame.width, frame.height] = size.value.split('x');
    frame.title = title || game.selectedOptions[0].text;
    frame.src = 'https://solicards.com'+url;
    frame.style.cssText = 'display:block;max-width:100%;border:0';
    if (daily.checked) frame.style.height = 'clamp(576px, 100svh - 64px, '+frame.height+'px)';
    code.value = frame.outerHTML;
    reset();
    preview.width = frame.width;
    preview.height = frame.height;
    preview.title = frame.title;
    preview.classList.toggle('daily',daily.checked);
    if (reload) preview.src = url;
    else if (preview.contentWindow.location.pathname === path) preview.contentWindow.paintFrame?.(params.toString());
  }
   
  preview.onload = () => {
    const doc = preview.contentDocument;
    if (doc?.location.pathname !== '/embed'+game.value) return;
    preview.classList.toggle('tall',!!doc.querySelector('#board.duel'));
    const opt = FrameOptions.levelMenu(doc);
    level.parentElement.hidden = !opt || daily.checked;
    if (opt && !daily.checked) {
      level.replaceChildren(...Array.from(opt.options,(o,i) => {
        const item = new Option(o.dataset.short || o.text,opt.hasAttribute('data-opponent') ? o.value : String(i+1));
        item.disabled = o.disabled;
        return item;
      }));
      level.selectedIndex = opt.selectedIndex;
      opt.addEventListener('change',() => {
        level.selectedIndex = opt.selectedIndex;
        update();
      });
    }
    $('back').parentElement.hidden = !doc.querySelector('#sty .sw-back,.card .back') ||
      doc.documentElement.hasAttribute('data-fixedback') || !!doc.querySelector('.tarot');
    $('table').parentElement.hidden = !doc.querySelector('.felt');
    for (const input of hidden) {
      const part = input.value;
      const id = part === 'daily' ? 'day' : part;
      const areas = preset.hidden ? ['.bar'] : ['.bar','.sdk-tools'];
      input.parentElement.hidden = part === 'level' ? !opt : !doc.querySelector(areas.map(area=>area+' #'+id+':not([hidden])').join());
    }
    document.querySelector('#extras fieldset').hidden = hidden.every(input => input.parentElement.hidden);
    update();
  };
  function choose() {
    preset.hidden = game.value !== '/es/sudoku/';
    daily.checked = false;
    layout();
    name.placeholder = game.selectedOptions[0].text;
    game.lang = level.lang = lang.selectedOptions[0].lang || lang.value;
    level.replaceChildren();
    level.parentElement.hidden = true;
    update(true);
  }
  lang.onchange = () => {
    game.replaceChildren(...games[lang.value].map(([path,title]) => new Option(title,path)));
    choose();
  };
  game.onchange = choose;
  daily.onchange = () => { layout(); update(true); };
  size.onchange = () => update();
  level.onchange = () => update(true);
  for (const input of [name,...colours,...hidden]) input.oninput = () => update();
  lang.onchange();
})();
