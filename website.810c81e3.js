 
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
  const $ = (id) => document.getElementById(id);
  const code = $('code'), copy = $('copy'), label = copy.textContent;
  let timer;
  function reset() {
    clearTimeout(timer);
    copy.textContent = label;
  }
  function show(path, title, size) {
    const frame = document.createElement('iframe');
    [frame.width, frame.height] = size.split('x');
    frame.title = title;
    frame.src = 'https://solicards.com/embed' + path;
    frame.style.cssText = 'display:block;max-width:100%;border:0';
    code.value = frame.outerHTML + '<a href="https://solicards.com' + path + '" target="_blank" rel="noopener">SoliCards</a>';
    reset();
  }
  copy.onclick = async () => {
    reset();
    try {
      await navigator.clipboard.writeText(code.value);
      copy.textContent = copy.dataset.done;
      timer = setTimeout(reset, 2000);
    } catch {
      copy.textContent = copy.dataset.manual;
      code.focus();
      code.select();
    }
  };
  const games = JSON.parse($('catalog').textContent);
  const lang = $('language'), game = $('game'), size = $('size'), preview = $('preview');
  function update() {
    const path = game.value, title = game.selectedOptions[0].text;
    [preview.width, preview.height] = size.value.split('x');
    preview.title = title;
    if (preview.getAttribute('src') !== '/embed' + path) preview.src = '/embed' + path;
    show(path, title, size.value);
  }
  lang.onchange = () => { game.replaceChildren(...games[lang.value].map(([path,name]) => new Option(name,path))); update(); };
  game.onchange = size.onchange = update; lang.onchange();
})();
