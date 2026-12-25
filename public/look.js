/* look.js: the look a page opens in, set before its first paint (the owner, 2026-12-25): "Light" or "Dark" as chosen on this device under Account,
   Preferences; where nobody has chosen, as the device itself is set. The site's content rule takes no script written into the page (vercel.json,
   script-src 'self'), so it stands in a file of its own. src/lib/look.js keeps the choice and says here when it changes; the night's colours are
   src/styles/night.css. */
(function () {
  var root = document.documentElement;
  var device = typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  var said = null; // the choice of this page's own life, for a browser that keeps nothing
  function kept() { try { return window.localStorage.getItem('sf_look'); } catch (e) { return null; } }
  function set() {
    var look = said || kept();
    if (look === 'dark' || (look !== 'light' && device && device.matches)) root.setAttribute('data-night', '');
    else root.removeAttribute('data-night');
  }
  set();
  if (device && device.addEventListener) device.addEventListener('change', set);
  window.addEventListener('storage', function (e) { if (!e.key || e.key === 'sf_look') { said = null; set(); } }); // chosen in another tab
  window.addEventListener('sf-look', function (e) { said = e.detail; set(); });
})();
