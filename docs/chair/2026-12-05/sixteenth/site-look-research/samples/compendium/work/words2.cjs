// words.cjs: words old and new, by one count (letters-led tokens, as sample 1's run2.cjs), on main content only.
// old: main#main-content innerText (what shows) and textContent (all text); new: the fragment's text (all) and what shows with folds shut.
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const fs = require('fs'); const path = require('path');
const count = (s) => (s.match(/[A-Za-z][A-Za-z'’-]*/g) || []).length;
const strip = (h) => h.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&[a-z]+;/g, ' ');
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); const p = await ctx.newPage();
  await p.route(/^https?:\/\/(?!(localhost|127\.0\.0\.1)(:\d+)?\/)/, (r) => r.abort());
  const res = {};
  for (const [pg, r, f] of [['entry', '/compendium/tier-village', 'entry-new.html'], ['section', '/compendium/institutions', 'section-new.html'], ['hub', '/compendium', 'hub-new.html'], ['drawers', '/compendium', 'alt/hub-drawers.html']]) {
    await p.goto('http://localhost:4180' + r, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(3500);
    const old = await p.evaluate(() => { const m = document.querySelector('main#main-content'); const before = m.innerText; for (const e of m.querySelectorAll('[data-filter-entry]')) e.style.contentVisibility = 'visible'; const ph = Array.from(m.querySelectorAll('input[placeholder]')).map((i) => i.placeholder).join(' '); return { inner: before, all: m.innerText, ph }; });
    const html = fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
    const shut = html.replace(/<div class="cx-body">[\s\S]*?<\/div><\/details>/g, '</details>');
    const ph = (html.match(/placeholder="([^"]*)"/g) || []).join(' ').replace(/placeholder=|"/g, '');
    res[pg] = { oldShown: count(old.inner) + count(old.ph), oldAll: count(old.all) + count(old.ph), newAll: count(strip(html)) + count(ph), newShownFoldsShut: count(strip(shut)) + count(ph) };
    fs.writeFileSync(path.join(__dirname, 'raw2', `text-${pg}-old.txt`), old.inner);
  }
  console.log(JSON.stringify(res, null, 1)); fs.writeFileSync(path.join(__dirname, 'raw2', 'words.json'), JSON.stringify(res, null, 1));
  await b.close();
})();
