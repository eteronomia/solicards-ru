 
for (const link of document.querySelectorAll('[data-fold-regions]')) {
  const local = JSON.parse(link.dataset.foldRegions)[globalThis.soliCountry];
  if (!local) continue;
  const [url, name, line] = local;
  link.href = url;
  link.firstElementChild.textContent = name;
  link.lastChild.textContent = ' ' + line;
}
