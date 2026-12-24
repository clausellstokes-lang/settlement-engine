/**
 * The one button of /unsubscribe.html. The build writes the server's address into this file
 * (vite.config.js :: unsubscribePageAddress); the page itself never prints the link's token.
 */
(function () {
  var SERVER = '%VITE_SUPABASE_URL%';
  var heading = document.querySelector('h1');
  var line = document.getElementById('line');
  var button = document.getElementById('stop');
  // The mail's link carries the token behind a #, which no server is sent; read once, it leaves the address and the history.
  var link = new URLSearchParams(window.location.hash.slice(1));
  var token = link.get('token') || '';
  var category = link.get('category') || 'product_updates';
  window.history.replaceState(null, '', window.location.pathname);

  function say(title, words) {
    heading.textContent = title;
    line.textContent = words;
  }

  // A build that was given no server's address has nothing to post to: Account is the way that works.
  if (!SERVER || !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(token)) {
    say('This link does not work', 'Choose which emails you get in Account, under Preferences.');
    return;
  }

  button.hidden = false;
  button.addEventListener('click', function () {
    button.disabled = true;
    var asked = new URLSearchParams({ token: token, category: category });
    // No header of its own: the function answers a plain POST from this site.
    fetch(SERVER.replace(/\/$/, '') + '/functions/v1/unsubscribe?' + asked, { method: 'POST' })
      .then(function (answer) {
        return answer.text().then(function (text) {
          // Read as a document that is never shown: only its two sentences are taken, as text.
          var told = new DOMParser().parseFromString(text, 'text/html');
          var title = told.querySelector('h1');
          var words = told.querySelector('p');
          if (!title || !words) throw new Error('no answer to say');
          say(title.textContent, words.textContent);
          // A server that failed may do it at the next press; every other answer is final.
          button.hidden = answer.status < 500;
        });
      })
      .catch(function () {
        say('Unsubscribe', 'Check your connection, then try again.');
      })
      .then(function () { button.disabled = false; });
  });
})();
