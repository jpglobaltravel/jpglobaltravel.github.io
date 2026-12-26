// JP Global Travel — editar únicamente esta configuración ante una nueva campaña.
// Condición: se muestra como promoción de productos seleccionados, nunca como descuento garantizado.
const JP_VIATOR_PROMO = {
  "enabled": true,
  "code": "ARCHGIFT",
  "start": "2026-12-21T05:00:00Z",
  "expires": "2026-12-29T05:00:00Z",
  "discount": 10,
  "timeZone": "America/New_York",
  "translations": {
    "es": {
      "text": "Si la experiencia es elegible, introduce este código al pagar en Viator y obtén un {discount}% de descuento. Se aplican exclusiones. Consulta las condiciones en Viator.",
      "expiryPrefix": "Válido hasta:",
      "copied": "Código copiado"
    },
    "pt": {
      "text": "Se a experiência for elegível, use este código no pagamento na Viator e obtenha {discount}% de desconto. Aplicam-se exclusões. Confira as condições na Viator.",
      "expiryPrefix": "Válido até:",
      "copied": "Código copiado"
    },
    "en": {
      "text": "If the experience is eligible, enter this code at Viator checkout for {discount}% off. Exclusions apply. Check the terms on Viator.",
      "expiryPrefix": "Valid until:",
      "copied": "Code copied"
    },
    "fr": {
      "text": "Si l’expérience est éligible, saisissez ce code lors du paiement sur Viator pour bénéficier de {discount} % de réduction. Des exclusions s’appliquent. Consultez les conditions sur Viator.",
      "expiryPrefix": "Valable jusqu’au :",
      "copied": "Code copié"
    },
    "it": {
      "text": "Se l’esperienza è idonea, inserisci questo codice al pagamento su Viator per ottenere uno sconto del {discount}%. Si applicano esclusioni. Consulta le condizioni su Viator.",
      "expiryPrefix": "Valido fino al:",
      "copied": "Codice copiato"
    }
  }
};
(function(){
  const el=document.getElementById('jp-viator-promo');
  if(!el) return;
  const c=JP_VIATOR_PROMO, now=Date.now(), start=Date.parse(c.start), expiry=Date.parse(c.expires);
  if(!c.enabled || !c.code || !Number.isFinite(start) || !Number.isFinite(expiry) || now<start || now>=expiry) return;
  const lang=el.dataset.lang, t=c.translations[lang] || c.translations.es;
  el.querySelector('[data-code]').textContent=c.code;
  el.querySelector('[data-terms]').textContent=t.text.replaceAll('{discount}',c.discount);
  const locale=lang==='pt'?'pt-BR':lang;
  el.querySelector('[data-expiry]').textContent=t.expiryPrefix+' '+new Intl.DateTimeFormat(locale,{dateStyle:'long',timeStyle:'short',timeZone:c.timeZone}).format(new Date(expiry-60000))+' (New York)';
  el.hidden=false;
  const copy=el.querySelector('button');
  copy.addEventListener('click',async()=>{
    try{await navigator.clipboard.writeText(c.code);el.querySelector('[role=status]').textContent=t.copied;}
    catch(e){const sel=window.getSelection(), range=document.createRange(); range.selectNodeContents(el.querySelector('[data-code]'));sel.removeAllRanges();sel.addRange(range);}
  });
  const left=expiry-now;
  if(left<2147483647) setTimeout(()=>{el.hidden=true},left);
})();
