/* Static, independently indexable home pages. Preserve legacy ?lang links and active filters. */
(function () {
  const selector = document.getElementById('site-language');
  if (!selector) return;
  const files = {es:'index.html',en:'index-en.html',pt:'index-pt.html',fr:'index-fr.html',it:'index-it.html',de:'index-de.html',zh:'index-zh.html',ru:'index-ru.html',tr:'index-tr.html',ja:'index-ja.html',ko:'index-ko.html'};
  const has = key => Object.prototype.hasOwnProperty.call(files,key);
  const current = document.documentElement.dataset.homeLanguage;
  const url = new URL(window.location.href);
  const alias = {'pt-BR':'pt','zh-Hans':'zh'};
  const raw = url.searchParams.get('lang');
  const requested = alias[raw] || raw;
  function target(lang) {
    const next = new URL(files[lang],window.location.href);
    next.search = url.search;
    next.searchParams.delete('lang');
    next.hash = window.location.hash;
    return next;
  }
  if (has(requested)) {
    const next = target(requested);
    if (next.href !== window.location.href) window.location.replace(next.href);
    return;
  }
  if (has(current)) {
    selector.value = current;
    try { localStorage.setItem('jpglobaltravel-language',current); } catch (_) {}
  }
  selector.addEventListener('change',function () {
    if (has(selector.value)) window.location.assign(target(selector.value).href);
  });
})();
