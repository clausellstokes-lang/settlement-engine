/* look.js: the look a page opens in, set before its first paint (the owner, 2026-12-25): "Light" or "Dark" as chosen on this device under Account,
   Preferences; where nobody has chosen, "Automatic": dark from eight in the evening to seven in the morning, by the device's own clock, which tells the
   hour of the place it is in. Nothing is asked of anybody and nothing is sent.
   Where the hour strikes while somebody reads, the page stands: it turns when they open another page or come back to this one. The site's content rule
   takes no script written into the page (vercel.json, script-src 'self'), so it stands in a file of its own. src/lib/look.js keeps the choice and says
   here when it changes; the night's colours are src/styles/night.css. */
(function () {
  var root = document.documentElement;
  var said = null; // the choice of this page's own life, for a browser that keeps nothing
  var place = window.location.pathname;
  function kept() { try { return window.localStorage.getItem('sf_look'); } catch (e) { return null; } }
  function evening() {
    if (window.navigator && window.navigator.webdriver) return false; // a browser that a program drives reads by day, so a test says the same at every hour
    var hour = new Date().getHours();
    return hour >= 20 || hour < 7;
  }
  function set() {
    var look = said || kept();
    if (look === 'dark' || (look !== 'light' && evening())) root.setAttribute('data-night', '');
    else root.removeAttribute('data-night');
  }
  function moved() { if (window.location.pathname !== place) { place = window.location.pathname; set(); } }
  set();
  window.addEventListener('sf:navigate', moved); // another page of the site (hooks/useRoute.js), by a link
  window.addEventListener('popstate', set); // or by Back
  window.addEventListener('sf-page', set); // another page of a settlement, whose address stays the same (lib/look.js :: pageTurned)
  window.addEventListener('pageshow', function (e) { if (e.persisted) set(); }); // a page the browser had put away whole
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') set(); }); // come back to
  window.addEventListener('storage', function (e) { if (!e.key || e.key === 'sf_look') { said = null; set(); } }); // chosen in another tab
  window.addEventListener('sf-look', function (e) { said = e.detail; set(); });
})();
