
(function () {
  const key = 'jp_analytics_consent';
  let started = false;

  function startAnalytics() {
    if (started) return;
    started = true;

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
    gtag('config', 'G-G1B6BJYH11', {
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });

    const google = document.createElement('script');
    google.async = true;
    google.src = 'https://www.googletagmanager.com/gtag/js?id=G-G1B6BJYH11';
    document.head.appendChild(google);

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
    const translations = {
      es: [
        'Tu privacidad',
        'Con tu permiso, utilizamos cookies de análisis y medición de navegación para mejorar nuestra web. Puedes navegar sin aceptarlas.',
        'Aceptar', 'Rechazar', 'Privacidad'
      ],
      en: [
        'Your privacy',
        'With your permission, we use analytics cookies and interaction measurement to improve our website. You can browse without accepting.',
        'Accept', 'Decline', 'Privacy'
      ],
      pt: [
        'Sua privacidade',
        'Com sua autorização, utilizamos cookies de análise e medição de navegação para melhorar nosso site. Você pode navegar sem aceitar.',
        'Aceitar', 'Recusar', 'Privacidade'
      ],
      fr: [
        'Votre confidentialité',
        'Avec votre accord, nous utilisons des cookies analytiques et des mesures de navigation pour améliorer notre site. Vous pouvez naviguer sans accepter.',
        'Accepter', 'Refuser', 'Confidentialité'
      ],
      it: [
        'La tua privacy',
        'Con il tuo consenso utilizziamo cookie analitici e misurazioni della navigazione per migliorare il sito. Puoi navigare senza accettare.',
        'Accetta', 'Rifiuta', 'Privacy'
      ]
    };

    function getConsent() {
      try {
        return localStorage.getItem(key);
      } catch (e) {
        return null;
      }
    }

    function saveConsent(value) {
      try {
        localStorage.setItem(key, value);
        return true;
      } catch (e) {
        return false;
      }
    }

    const style = document.createElement('style');

    style.textContent = `
      #jp-privacy-banner {
        position: fixed;
        bottom: 16px;
        left: 16px;
        width: calc(100% - 100px);
        max-width: 370px;
        box-sizing: border-box;
        background: #faf8f3;
        color: #263746;
        border: 1px solid #c8b797;
        border-radius: 8px;
        padding: 14px;
        box-shadow: 0 3px 16px rgba(0,0,0,.09);
        font: 12px/1.5 Arial, sans-serif;
        z-index: 99999;
      }

      #jp-privacy-banner[hidden] {
        display: none !important;
      }

      #jp-privacy-banner h2 {
        font: 500 16px Georgia, serif;
        margin: 0 0 6px;
        color: #102438;
      }

      #jp-privacy-banner p {
        margin: 0 0 10px;
        color: #52606b;
      }

      .jp-privacy-actions {
        display: flex;
        gap: 8px;
      }

      .jp-privacy-actions button {
        flex: 1;
        background: transparent;
        color: #263746;
        border: 1px solid #b8b3a8;
        border-radius: 4px;
        padding: 8px 6px;
        font: 12px Arial, sans-serif;
        cursor: pointer;
      }

      .jp-privacy-actions button:hover {
        background: #eee9df;
      }

      #jp-privacy-settings {
        position: fixed;
        bottom: 5px;
        left: 8px;
        background: #faf8f3;
        color: #52606b;
        border: 1px solid #ded8cb;
        border-radius: 4px;
        padding: 5px 8px;
        font: 11px Arial, sans-serif;
        cursor: pointer;
        z-index: 99998;
      }

      @media (max-width: 480px) {
        #jp-privacy-banner {
          bottom: 14px;
          left: 10px;
          width: calc(100% - 90px);
          padding: 12px;
        }
      }
    `;

    document.head.appendChild(style);

    const banner = document.createElement('aside');
    banner.id = 'jp-privacy-banner';
    banner.setAttribute('aria-labelledby', 'jp-privacy-title');

    const title = document.createElement('h2');
    title.id = 'jp-privacy-title';

    const message = document.createElement('p');
    const actions = document.createElement('div');
    actions.className = 'jp-privacy-actions';

    const accept = document.createElement('button');
    const reject = document.createElement('button');
    const settings = document.createElement('button');

    accept.type = 'button';
    reject.type = 'button';
    settings.type = 'button';
    settings.id = 'jp-privacy-settings';

    function updateLanguage() {
      const lang = (document.documentElement.lang || 'es')
        .toLowerCase().slice(0, 2);

      const t = translations[lang] || translations.es;

      title.textContent = t[0];
      message.textContent = t[1];
      accept.textContent = t[2];
      reject.textContent = t[3];
      settings.textContent = t[4];
    }

    function removeAnalyticsCookies() {
      document.cookie.split(';').forEach(function (cookie) {
        const name = cookie.split('=')[0].trim();

        if (/^(_ga($|_)|_gid$|_gat|_clck$|_clsk$)/.test(name)) {
          ['', location.hostname, 'jpglobaltravel.com',
            '.jpglobaltravel.com'].forEach(function (domain) {
            document.cookie = name +
              '=; Max-Age=0; path=/' +
              (domain ? '; domain=' + domain : '');
          });
        }
      });
    }

    accept.onclick = function () {
      saveConsent('yes');
      banner.hidden = true;
      startAnalytics();
    };

    reject.onclick = function () {
      saveConsent('no');
      banner.hidden = true;

      if (started) {
        window['ga-disable-G-G1B6BJYH11'] = true;

        if (window.gtag) {
          gtag('consent', 'update', {
            analytics_storage: 'denied',
            ad_storage: 'denied',
            ad_user_data: 'denied',
            ad_personalization: 'denied'
          });
        }

        if (window.clarity) {
          clarity('consentv2', {
            ad_Storage: 'denied',
            analytics_Storage: 'denied'
          });
        }

        removeAnalyticsCookies();
        location.reload();
      } else {
        removeAnalyticsCookies();
      }
    };

    settings.onclick = function () {
      updateLanguage();
      banner.hidden = !banner.hidden;
    };

    actions.append(accept, reject);
    banner.append(title, message, actions);
    document.body.append(banner, settings);

    updateLanguage();

    new MutationObserver(updateLanguage).observe(
      document.documentElement,
      { attributes: true, attributeFilter: ['lang'] }
    );

    const saved = getConsent();
    banner.hidden = saved === 'yes' || saved === 'no';

    if (saved === 'yes') startAnalytics();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

/* Functional language selection, independent of analytics consent.
   Store only a visitor's explicit language change, never browsing history.
   The homepage reads this preference on a neutral entry. */
(function () {
  const supported = new Set(['es','en','pt','fr','it','de','zh','ru','tr','ja','ko']);
  function remember(raw) {
    const lang = String(raw || '').toLowerCase().split(/[-_]/)[0];
    if (!supported.has(lang)) return;
    try {
      localStorage.setItem('jpglobaltravel-language-preference',lang);
      localStorage.setItem('jpglobaltravel-language',lang);
    } catch (_) {}
  }
  document.addEventListener('click',function (event) {
    const anchor = event.target.closest && event.target.closest('a[hreflang][lang]');
    if (!anchor || !anchor.closest('header,nav') || anchor.origin !== location.origin) return;
    remember(anchor.hreflang);
  },true);
  document.addEventListener('change',function (event) {
    const field = event.target;
    if (field && field.id === 'site-language') remember(field.value);
  },true);
})();
