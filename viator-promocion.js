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
    },
    "de": {
      "text": "Wenn der Ausflug für die Aktion berechtigt ist, geben Sie diesen Code beim Bezahlen auf Viator ein und erhalten Sie {discount} % Rabatt. Es gelten Ausschlüsse. Einzelheiten finden Sie bei Viator.",
      "expiryPrefix": "Gültig bis:",
      "copied": "Code kopiert"
    },
    "zh": {
      "text": "若此体验符合活动条件，在Viator付款时输入此优惠码即可享受{discount}%折扣。部分项目除外，详情请参阅Viator条款。",
      "expiryPrefix": "有效期至：",
      "copied": "优惠码已复制"
    },
    "ru": {
      "text": "Если на экскурсию распространяется акция, введите этот код при оплате на Viator и получите скидку {discount}%. Действуют исключения. Ознакомьтесь с условиями на Viator.",
      "expiryPrefix": "Действует до:",
      "copied": "Код скопирован"
    },
    "tr": {
      "text": "Deneyim kampanyaya uygunsa Viator'da ödeme sırasında bu kodu girerek %{discount} indirim kazanın. İstisnalar geçerlidir. Koşulları Viator'da inceleyin.",
      "expiryPrefix": "Son geçerlilik tarihi:",
      "copied": "Kod kopyalandı"
    },
    "ja": {
      "text": "対象の体験の場合、Viatorでのお支払い時にこのコードを入力すると{discount}%割引になります。一部対象外があります。条件はViatorでご確認ください。",
      "expiryPrefix": "有効期限：",
      "copied": "コードをコピーしました"
    },
    "ko": {
      "text": "프로모션 적용 대상 체험인 경우 Viator 결제 시 이 코드를 입력하면 {discount}% 할인됩니다. 일부 제외 사항이 있으니 Viator에서 조건을 확인하세요.",
      "expiryPrefix": "유효 기간:",
      "copied": "코드가 복사되었습니다"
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
  const locale=lang==='pt'?'pt-BR':lang==='zh'?'zh-Hans':lang;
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
