(() => {
  const $ = (id) => document.getElementById(id);
  const box = $('embed-box'), code = $('code'), copy = $('copy'), label = copy.textContent;
  const help = $('copy-help');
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
      if (box) {
        help.hidden = false;
        copy.hidden = true;
        code.setAttribute('aria-describedby', help.id);
      } else {
        copy.textContent = copy.dataset.manual;
      }
      code.focus();
      code.select();
    }
  };
  if (box) {
    $('embed-open').onclick = () => {
      const {path, name, size} = box.dataset;
      help.hidden = true;
      copy.hidden = false;
      code.removeAttribute('aria-describedby');
      show(path, name, size);
      box.showModal();
    };
    box.onkeydown = (event) => event.stopPropagation();
    return;
  }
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
