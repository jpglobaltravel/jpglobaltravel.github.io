
(function () {
  const key = 'jp_analytics_consent';
  let started = false;

  function startAnalytics() {
    if (started) return;
    started = true;

    // Google Analytics 4
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () {
      window.dataLayer.push(arguments);
    };

    gtag('consent', 'default', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });

    gtag('js', new Date());
    gtag('config', 'G-G1B6BJYH11');

    const google = document.createElement('script');
    google.async = true;
    google.src = 'https://www.googletagmanager.com/gtag/js?id=G-G1B6BJYH11';
    document.head.appendChild(google);

    // Microsoft Clarity
    window.clarity = window.clarity || function () {
      (window.clarity.q = window.clarity.q || []).push(arguments);
    };

    clarity('consentv2', {
      ad_Storage: 'denied',
      analytics_Storage: 'granted'
    });

    const microsoft = document.createElement('script');
    microsoft.async = true;
    microsoft.src = 'https://www.clarity.ms/tag/zqhwu767di';
    document.head.appendChild(microsoft);
  }

  function init() {
    const lang = (document.documentElement.lang || 'es').slice(0, 2);

    const translations = {
      es: ['Utilizamos herramientas de análisis para mejorar tu experiencia.', 'Aceptar', 'Rechazar', 'Privacidad'],
      en: ['We use analytics tools to improve your experience.', 'Accept', 'Decline', 'Privacy'],
      pt: ['Utilizamos ferramentas de análise para melhorar sua experiência.', 'Aceitar', 'Recusar', 'Privacidade'],
      fr: ['Nous utilisons des outils d’analyse pour améliorer votre expérience.', 'Accepter', 'Refuser', 'Confidentialité'],
      it: ['Utilizziamo strumenti di analisi per migliorare la tua esperienza.', 'Accetta', 'Rifiuta', 'Privacy']
    };

    const t = translations[lang] || translations.es;

    const banner = document.createElement('div');
    banner.style.cssText = 'position:fixed;bottom:20px;left:20px;right:20px;max-width:650px;margin:auto;background:#102438;color:#fff;padding:20px;border:1px solid #b9a477;border-radius:10px;z-index:99999;font:14px Arial;box-shadow:0 4px 20px #0003;';

    const message = document.createElement('p');
    message.textContent = t[0];
    banner.appendChild(message);

    function button(label, action) {
      const b = document.createElement('button');
      b.textContent = label;
      b.style.cssText = 'background:#fff;color:#102438;border:0;border-radius:5px;padding:10px 18px;margin:5px;cursor:pointer;font-size:14px;';
      b.onclick = action;
      return b;
    }

    function choose(value) {
      const previous = localStorage.getItem(key);
      localStorage.setItem(key, value);
      banner.hidden = true;

      if (value === 'yes') {
        startAnalytics();
      } else if (previous === 'yes') {
        location.reload();
      }
    }

    banner.appendChild(button(t[1], () => choose('yes')));
    banner.appendChild(button(t[2], () => choose('no')));
    document.body.appendChild(banner);

    const privacy = button(t[3], () => {
      banner.hidden = false;
    });

    privacy.style.cssText += 'position:fixed;bottom:5px;left:5px;z-index:99998;font-size:11px;padding:5px 9px;';
    document.body.appendChild(privacy);

    const saved = localStorage.getItem(key);
    banner.hidden = saved === 'yes' || saved === 'no';

    if (saved === 'yes') startAnalytics();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
