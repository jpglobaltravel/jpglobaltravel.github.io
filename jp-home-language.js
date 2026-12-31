/* Independently indexable localized pages. Detect language at the neutral homepage only. */
(function () {
  const selector = document.getElementById('site-language');
  if (!selector) return;
  const files = {es:'index.html',en:'index-en.html',pt:'index-pt.html',fr:'index-fr.html',it:'index-it.html',de:'index-de.html',zh:'index-zh.html',ru:'index-ru.html',tr:'index-tr.html',ja:'index-ja.html',ko:'index-ko.html'};
  const key = 'jpglobaltravel-language-preference';
  const has = lang => Object.prototype.hasOwnProperty.call(files,lang);
  function normalize(raw) {
    const code = String(raw || '').toLowerCase().split(/[-_]/)[0];
    return has(code) ? code : '';
  }
  function remember(lang) {
    try {
      localStorage.setItem(key, lang);
      localStorage.setItem('jpglobaltravel-language', lang);
    } catch (_) {}
  }
  const current = normalize(document.documentElement.dataset.homeLanguage);
  const url = new URL(window.location.href);
  const requested = normalize(url.searchParams.get('lang'));
  function target(lang) {
    const next = new URL(files[lang],window.location.href);
    next.search = window.location.search;
    next.searchParams.delete('lang');
    next.hash = window.location.hash;
    return next;
  }
  if (current) selector.value = current;
  selector.addEventListener('change',function () {
    const chosen = normalize(selector.value);
    if (!chosen) return;
    remember(chosen);
    window.location.assign(target(chosen).href);
  });
  if (requested) {
    remember(requested);
    const next = target(requested);
    if (next.href !== window.location.href) window.location.replace(next.href);
    return;
  }
  // Localized or linked pages remain exactly as requested. No redirects for anchors,
  // explicit URLs, or filtered searches. Only the neutral entry point is adaptive.
  if (url.pathname === '/' && !url.hash && !url.searchParams.has('pais') &&
      !url.searchParams.has('servicio') && !url.searchParams.has('mes')) {
    let preferred = '';
    try { preferred = normalize(localStorage.getItem(key)); } catch (_) {}
    if (!preferred) {
      const languages = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language];
      preferred = Array.from(languages).map(normalize).find(Boolean) || 'es';
    }
    if (preferred !== current) {
      window.location.replace(target(preferred).href);
      return;
    }
  }
  // Compatibility with older hotel/cruise pages. This is NOT the saved manual preference.
  if (current) {
    try { localStorage.setItem('jpglobaltravel-language',current); } catch (_) {}
  }
})();
