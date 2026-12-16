(() => {
  const $ = (id) => document.getElementById(id), games = JSON.parse($('catalog').textContent);
  const lang = $('language'), game = $('game'), size = $('size'), preview = $('preview'), code = $('code'), copy = $('copy'), label = copy.textContent;
  function show() {
    const [width,height] = size.value.split('x'), path = game.value, title = game.selectedOptions[0].text;
    preview.width = width; preview.height = height; preview.title = title;
    if (preview.getAttribute('src') !== '/embed' + path) preview.src = '/embed' + path;
    const frame = preview.cloneNode(false); frame.removeAttribute('id'); frame.src = 'https://solicards.com/embed' + path;
    frame.style.cssText = 'display:block;max-width:100%;border:0';
    code.value = frame.outerHTML + '<a href="https://solicards.com' + path + '" target="_blank" rel="noopener">SoliCards</a>';
    copy.textContent = label;
  }
  lang.onchange = () => { game.replaceChildren(...games[lang.value].map(([path,name]) => new Option(name,path))); show(); };
  game.onchange = size.onchange = show; lang.onchange();
  copy.onclick = async () => {
    try { await navigator.clipboard.writeText(code.value); copy.textContent = copy.dataset.done; }
    catch { code.focus(); code.select(); copy.textContent = copy.dataset.manual; }
  };
})();
