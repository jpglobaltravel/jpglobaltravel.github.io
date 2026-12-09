
window.dataLayer = window.dataLayer || [];

function gtag() {
  window.dataLayer.push(arguments);
}

gtag('consent', 'default', {
  analytics_storage: 'denied',
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied'
});

gtag('js', new Date());

gtag('config', 'G-G1B6BJYH11');

const googleAnalytics = document.createElement('script');
googleAnalytics.async = true;
googleAnalytics.src =
  'https://www.googletagmanager.com/gtag/js?id=G-G1B6BJYH11';

document.head.appendChild(googleAnalytics);
