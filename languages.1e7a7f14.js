function languageTarget(id,exact,home,tables) {
  if (!id || !tables) return {href:exact || home};
  if (id==='klondike40' || id==='pyramid40') {
    const [href,name,regional]=tables[id];
    return {href,notice:exact ? '' : name,modes:regional ? [href,...[1,2,3].map(n=>href+'?rule='+n)] : null};
  }
  if (id!=='home' && typeof tables[id]==='string') return {href:tables[id]};
  if (/^sudoku[0-4]$/.test(id)) return {href:tables.sudoku[Number(id.at(-1))+1]};
  if (id==='sudoku' || id==='spider' || id==='klondike') return {href:exact,modes:tables[id]};
  return exact ? {href:exact} : {href:home,notice:tables.home};
};const aliases={"en":"en","en-us":"en","en-gb":"en","en-ie":"en","en-ca":"en","en-au":"en","en-nz":"en","en-in":"en","en-ng":"en","en-ph":"en","en-za":"en","en-bd":"en","en-pk":"en","en-my":"en","en-sg":"en","en-gh":"en","es":"es","es-es":"es","es-mx":"es","es-ar":"es","es-cl":"es","es-co":"es","es-pe":"es","es-uy":"es","es-ec":"es","es-ve":"es","pt-br":"pt","pt":"pt","fr":"fr","fr-fr":"fr","fr-be":"fr","fr-ch":"fr","fr-ca":"fr","fr-tn":"fr","fr-ma":"fr","fr-dz":"fr","fr-ci":"fr","de":"de","de-de":"de","de-at":"de","de-ch":"de","de-li":"de","it":"it","it-it":"it","it-ch":"it","nl":"nl","nl-nl":"nl","nl-be":"nl","pl":"pl","pl-pl":"pl","sv":"sv","no":"no","nb":"no","nn":"no","da":"da","fi":"fi","cs":"cs","cs-cz":"cs","sk":"sk","sk-sk":"sk","hu":"hu","hu-hu":"hu","ro":"ro","ro-ro":"ro","mo":"ro","ro-md":"ro","bg":"bg","bg-bg":"bg","el":"el","el-gr":"el","hr":"hr","hr-hr":"hr","bs":"hr","bs-ba":"hr","sr":"sr","sr-ba":"sr","sr-me":"sr","cnr":"sr","sl":"sl","sl-si":"sl","lt":"lt","lv":"lv","lv-lv":"lv","et":"et","ca":"ca","ca-ad":"ca","ca-es":"ca","is":"is","uk":"uk","uk-ua":"uk","ru":"ru","ru-ru":"ru","tr":"tr","tr-tr":"tr","id":"id","vi":"vi","vi-vn":"vi","ja":"ja","ja-jp":"ja","ko":"ko","ko-kr":"ko","zh":"zh","zh-cn":"zh","zh-sg":"zh","zh-hans":"zh","zh-tw":"zh-TW","zh-hk":"zh-TW","zh-mo":"zh-TW","zh-hant":"zh-TW","th":"th","ar":"ar","ar-sa":"ar","ar-kw":"ar","ar-ae":"ar","ar-iq":"ar","ar-eg":"ar","ar-jo":"ar","ar-lb":"ar","ar-tn":"ar","ar-ma":"ar","he":"he","iw":"he","hi":"hi","hi-in":"hi","hi-np":"hi","az":"az","uz":"uz","bn":"bn","tl":"fil","fil-ph":"fil","fil":"fil","ms":"ms","ka":"ka","kk":"kk","fa":"fa","pt-pt":"pt-PT","pt-ao":"pt-PT","pt-mz":"pt-PT","pt-cv":"pt-PT","pt-gw":"pt-PT","pt-st":"pt-PT","sq":"sq","ne":"ne","ne-np":"ne","ur":"ur","te":"te","mk":"mk","mk-mk":"mk","sw":"sw","ta":"ta","mr":"mr","ml":"ml","kn":"kn","gu":"gu","pa":"pa"};(() => {
  const panel = document.querySelector('.langs');
  const footer = document.querySelector('#languages details');
  const picker = document.querySelector('#language');
  const atlas = document.querySelector('.atlas-top a[hreflang]')?.parentElement;
  const current = document.documentElement.lang;
  const label = footer.querySelector('h2').textContent;
  const links = new Map(Array.from(document.querySelectorAll('head link[hreflang]'),
    a => [a.hreflang, new URL(a.href).pathname]));
   
  document.addEventListener('click',event=>{
    if (!/^#room=[1-9]\d{6}$/.test(location.hash)) return;
    const a=event.target.closest('.langs a[hreflang],#languages li a[hreflang]');
    if (!a || a.origin!==location.origin || links.get(a.hreflang)!==a.pathname) return;
    const previous=a.hash;
    a.hash=location.hash;
    setTimeout(()=>{ a.hash=previous; },0);
  });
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
      const first = preferred.map(tag=>{
        const [base] = tag.split('-');
        const code = aliases[tag] || (base==='zh' && /-(hant|hk|mo|tw)\b/.test(tag) ? 'zh-TW' : aliases[base]);
        return rows.find(([c])=>c===code);
      }).find(Boolean);
       
      const pt = row=>row?.[2].startsWith('pt-');
      const together = pt(first) || current.startsWith('pt-');
      const priority = row=>together && pt(row) ? (row===first ? 0 : 1) : row===first ? 2 : 3;
      rows.sort((a,b)=>priority(a)-priority(b)||a[1].localeCompare(b[1],current));
      function link([code,name,alt,home,,,tables],url) {
        const {href,notice,modes}=url ? {href:url} : languageTarget(panel.dataset.ruleset,links.get(alt),home,tables);
        const a = document.createElement('a');
        a.lang = alt;
        a.hreflang = alt;
        a.dir = 'auto';
        a.href = href;
        a.textContent = name;
        a.rel = 'noreferrer';
        if (modes) a.dataset.modes=modes.join('|');
        if (notice) {
          const note=document.createElement('small');
          note.dir='auto';
          note.textContent=notice;
          a.append(note);
        }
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
        for (const row of rows) if (!panel.querySelector('a[lang="'+row[2]+'"]')) panel.append(link(row));
      }
      if (atlas) atlas.replaceChildren(...rows.flatMap(row=>[link(row,row[4]),' ']));
      if (picker) {
        const selected = picker.value;
        picker.replaceChildren(...rows.map(([code,name,lang])=>Object.assign(new Option(name,code,false,code===selected),{lang})));
      }
    } catch { loading=false; }
  }
  panel.parentElement.addEventListener('toggle',()=>{ if (panel.parentElement.open) load(); });
  footer.addEventListener('toggle',()=>{ if (footer.open) load(); });
  load();
})();
