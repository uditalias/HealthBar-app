/* Counts visits to this site with Google Analytics, only after the visitor agrees.
   Until then nothing is loaded from Google and no cookie is set. The apps are not involved. */
(() => {
  const ID = 'G-MGZH6FW961', KEY = 'count-visits', LIVE = location.hostname === 'gethealthbar.app';
  const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
  const write = v => { try { localStorage.setItem(KEY, v); } catch {} };

  const start = () => {
    if (!LIVE || window.gtag) return;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag('consent', 'default', {analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied'});
    gtag('js', new Date());
    gtag('config', ID, {allow_google_signals: false, allow_ad_personalization_signals: false, cookie_expires: 60 * 60 * 24 * 180});
    document.head.append(Object.assign(document.createElement('script'), {async: true, src: 'https://www.googletagmanager.com/gtag/js?id=' + ID}));
  };
  const stop = () => {
    for (const name of document.cookie.split('; ').map(c => c.split('=')[0]).filter(n => /^_ga/.test(n)))
      for (const domain of ['', '; domain=' + location.hostname, '; domain=.' + location.hostname]) document.cookie = `${name}=; path=/; max-age=0${domain}`;
    if (window.gtag) location.reload();                                  // the only way to unload Google's script
  };

  let box, from;
  const close = () => { box?.remove(); box = null; document.documentElement.classList.remove('asks'); from?.focus({preventScroll: true}); from = null; };
  const ask = () => {
    if (box) return;
    box = document.createElement('section');
    box.id = 'ask'; box.setAttribute('aria-label', 'Counting visits');
    box.innerHTML = `<p>May we count your visit with Google Analytics? It sets cookies. <a href="privacy.html#website">Privacy policy</a></p>
<div><button type="button" value="no">No</button><button type="button" value="yes">Yes</button></div>`;
    box.onclick = e => { const v = e.target.value; if (!v) return; write(v); close(); v === 'yes' ? start() : stop(); };
    document.body.append(box); document.documentElement.classList.add('asks');
  };

  document.head.append(Object.assign(document.createElement('style'), {textContent: `
#ask{box-sizing:border-box;position:fixed;z-index:7;left:16px;bottom:16px;width:min(360px,calc(100% - 32px));padding:14px 16px;border-radius:12px;font:15px/1.45 -apple-system,system-ui,sans-serif;color:light-dark(#1d1d1f,#f5f5f7);background:light-dark(#fafafb,#2a2a2d);border:1px solid light-dark(#d9d9de,#45454a);box-shadow:0 8px 28px #0002}
#ask p{margin:0}#ask a{color:inherit;text-underline-offset:3px}#ask div{display:flex;gap:10px;margin-top:12px}
#ask button{flex:1;min-height:44px;border-radius:9px;border:1px solid light-dark(#c9c9cf,#55555b);background:none;color:inherit;font:inherit;font-weight:600;cursor:pointer}
@media(max-width:600px){#ask{display:flex;gap:12px;align-items:center;left:12px;bottom:12px;width:calc(100% - 24px);padding:10px 12px;font-size:13.5px;line-height:1.35}#ask p{flex:1}#ask div{margin:0;gap:8px}#ask button{min-width:52px;padding:0 10px;font-size:15px}}
#ask button:hover{background:light-dark(#ececef,#38383c)}#ask button:focus-visible{outline:3px solid #8f79c9;outline-offset:2px}`}));
  for (const b of document.querySelectorAll('[data-visits]')) b.onclick = () => { from = b; ask(); box.querySelector('button').focus({preventScroll: true}); };

  const said = read();
  if (said === 'yes') start();
  else if (said !== 'no' && !navigator.globalPrivacyControl && document.getElementById('top')) {   // not over the policy itself
    // Asked after the opening, so that the question does not cover it.
    const later = () => { if (scrollY > innerHeight * .5) { removeEventListener('scroll', later); ask(); } };
    addEventListener('scroll', later, {passive: true}); later();
  }
})();
