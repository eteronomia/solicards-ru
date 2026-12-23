(() => {
  const panel = document.querySelector('.langs');
  const footer = document.querySelector('#languages details');
  const picker = document.querySelector('#language');
  const atlas = document.querySelector('.atlas-top a[hreflang]')?.parentElement;
  const current = document.documentElement.lang;
  const label = footer.querySelector('h2').textContent;
  const links = new Map(Array.from(document.querySelectorAll('head link[hreflang]'),
    a => [a.hreflang, new URL(a.href).pathname]));
  const search = document.createElement('input');
  search.type = 'search';
  search.placeholder = label;
  search.setAttribute('aria-label',label);
  const fold = s => s.toLocaleLowerCase(current).normalize('NFD').replace(/\p{M}/gu,'');
  search.oninput = () => {
    const query = fold(search.value.trim());
    for (const a of panel.querySelectorAll('a')) a.hidden = !fold(a.textContent+' '+a.lang).includes(query);
  };
  panel.prepend(search);
  let loading = false;
  async function load() {
    if (loading) return;
    loading = true;
    try {
      const rows = await (await fetch('/languages.json')).json();
      const preferred = navigator.languages.map(x=>x.toLowerCase());
      const first = preferred.map(p=>rows.find(([c])=>c.toLowerCase()===p) ||
        rows.find(([c])=>c===p.split('-')[0])).find(Boolean);
      rows.sort((a,b)=>a===first?-1:b===first?1:a[1].localeCompare(b[1],current));
      function link([code,name,alt,home],href=links.get(alt)||home) {
        const a = document.createElement('a');
        a.lang = code;
        a.hreflang = alt;
        a.dir = 'auto';
        a.href = href;
        a.textContent = name;
        if (href===location.pathname) a.setAttribute('aria-current','true');
        return a;
      }
      const list = footer.querySelector('ul');
      list.replaceChildren();
      for (const row of rows) {
        const li = document.createElement('li');
        li.append(link(row));
        list.append(li);
      }
      if (!panel.contains(document.activeElement) || document.activeElement===search) {
        panel.querySelectorAll('a').forEach(a=>a.remove());
        panel.append(...rows.map(row=>link(row)));
        search.oninput();
      } else {
        for (const row of rows) if (!panel.querySelector('a[lang="'+row[0]+'"]')) panel.append(link(row));
      }
      if (atlas) atlas.replaceChildren(...rows.flatMap(row=>[link(row,row[4]),' ']));
      if (picker) {
        const selected = picker.value;
        picker.replaceChildren(...rows.map(([code,name])=>new Option(name,code,false,code===selected)));
      }
    } catch { loading=false; }
  }
  panel.parentElement.addEventListener('toggle',()=>{ if (panel.parentElement.open) load(); });
  footer.addEventListener('toggle',()=>{ if (footer.open) load(); });
  load();
})();
