/* Le tag Google permet à AdSense de servir le message publié dans le compte.
   Les demandes d'annonces restent en pause pendant le réexamen. */
(function () {
  if (location.origin !== 'https://leguidedupadel.fr' &&
      location.origin !== 'https://www.leguidedupadel.fr') return;

  const client = document.querySelector('meta[name="google-adsense-account"]')?.content;
  if (!/^ca-pub-\d{16}$/.test(client || '')) return;

  (window.adsbygoogle = window.adsbygoogle || []).pauseAdRequests = 1;

  const boutons = document.querySelectorAll('[data-reglages-google]');
  const googlefc = window.googlefc = window.googlefc || {};
  const fileCallbacks = googlefc.callbackQueue = googlefc.callbackQueue || [];

  fileCallbacks.push({
    CONSENT_API_READY: function () {
      if (typeof googlefc.showRevocationMessage !== 'function' ||
          typeof window.__tcfapi !== 'function') return;

      window.__tcfapi('addEventListener', 0, function (data, success) {
        const disponible = success && data && data.gdprApplies === true;
        boutons.forEach(function (bouton) { bouton.hidden = !disponible; });
      });
    }
  });

  boutons.forEach(function (bouton) {
    bouton.addEventListener('click', function () {
      fileCallbacks.push({
        CONSENT_API_READY: function () { googlefc.showRevocationMessage(); }
      });
    });
  });

  const tag = document.createElement('script');
  tag.async = true;
  tag.crossOrigin = 'anonymous';
  tag.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + client;
  document.head.appendChild(tag);
}());
