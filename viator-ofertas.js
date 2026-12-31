/* JP Global Travel — dated offers. Explicit timestamps use absolute time; legacy date-only offers remain visible through their local end date. */
(function () {
  "use strict";
  let timer;
  function update() {
    clearTimeout(timer);
    const now = new Date(), time = now.getTime();
    const today = now.getFullYear() + "-" + String(now.getMonth()+1).padStart(2,"0") + "-" + String(now.getDate()).padStart(2,"0");
    let delay = 60000;
    document.querySelectorAll(".jp-viator-deal[data-jp-expires-at], .jp-viator-deal[data-jp-until]").forEach(function (el) {
      if (el.hasAttribute("data-jp-expires-at")) {
        const raw = el.getAttribute("data-jp-expires-at");
        const end = /(?:Z|[+-]\d{2}:\d{2})$/.test(raw) ? Date.parse(raw) : NaN;
        el.hidden = !Number.isFinite(end) || time >= end;
        if (!el.hidden) delay = Math.min(delay, end-time);
      } else {
        el.hidden = today > el.dataset.jpUntil;
      }
    });
    timer = setTimeout(update, Math.max(1, delay));
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", update, {once:true});
  else update();
  window.addEventListener("pageshow", update);
  document.addEventListener("visibilitychange", update);
})();
