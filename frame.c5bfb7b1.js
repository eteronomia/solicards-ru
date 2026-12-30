 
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
 
(() => {
  const params = new URLSearchParams(location.search);
  const controls = {level:'opt',style:'style',rules:'rules',hint:'hint',undo:'undo',daily:'day',sound:'sound'};
  const heading = document.querySelector('.frame-title');
  const menu = FrameOptions.levelMenu(document);
  const level = params.get('level');
   
  if (menu && !menu.hasAttribute('data-opponent') && /^[1-9]\d?$/.test(level) && menu.options[level-1]?.disabled === false) {
    const index = level-1;
    menu.selectedIndex = index;
    menu.dataset.initial = menu.value;
     
    addEventListener('DOMContentLoaded', () => {
      if (menu.selectedIndex !== index && menu.options[index]?.disabled === false) {
        menu.selectedIndex = index;
        menu.dispatchEvent(new Event('change',{bubbles:true}));
      }
    });
  }

   
   
  function ink(hex) {
    let matrix = document.getElementById('back-ink');
    if (!matrix) {
      const svg = name => document.createElementNS('http://www.w3.org/2000/svg',name);
      const defs = svg('svg'), filter = svg('filter');
      defs.setAttribute('width',0);
      defs.setAttribute('height',0);
      defs.style.position = 'absolute';
      defs.setAttribute('aria-hidden','true');
      filter.id = 'frame-ink';
      filter.setAttribute('color-interpolation-filters','sRGB');
      matrix = svg('feColorMatrix');
      matrix.id = 'back-ink';
      filter.append(matrix);
      defs.append(filter);
      document.body.append(defs);
    }
    const rows = FrameOptions.channels(hex).map(x => {
      const scale = (255-x)/(252-30);
      return [0,scale,0,0,(x-30*scale)/255];
    });
    matrix.setAttribute('values', [...rows.flat(),0,0,0,1,0].join(' '));
  }
  const name = heading.textContent, original = document.title;
  function paint(query) {
    const title = FrameOptions.title(query.get('title'));
    heading.textContent = title || name;
    heading.classList.toggle('named',!!title);
    document.title = title || original;
    const table = FrameOptions.colour(query.get('table'));
    const accent = FrameOptions.colour(query.get('accent'));
    const back = FrameOptions.colour(query.get('back'));
    const style = document.body.style;
    style.setProperty('--color-baize', table && '#'+table);
    style.setProperty('--color-baize-2', table && 'color-mix(in srgb, #'+table+' 77%, black)');
    style.setProperty('--color-accent', accent && '#'+accent);
    style.setProperty('--color-accent-2', accent && 'color-mix(in srgb, #'+accent+' 83%, black)');
    if (back) ink(back);
    document.body.classList.toggle('inked',!!back);
    const hide = (query.get('hide') || '').split(',');
    for (const [part,id] of Object.entries(controls)) {
      if (part === 'level' && !menu) continue;
      document.getElementById(id)?.classList.toggle('frame-hidden',hide.includes(part));
    }
  }
  paint(params);
  document.addEventListener('click', event => {
    const key = event.target.closest('#sty [data-k]')?.dataset.k;
    if (key === 'table') {
      document.body.style.removeProperty('--color-baize');
      document.body.style.removeProperty('--color-baize-2');
    }
    if (key === 'back') document.body.classList.remove('inked');
  });
   
  window.paintFrame = search => {
    paint(new URLSearchParams(search));
    dispatchEvent(new Event('resize'));
  };
})();
