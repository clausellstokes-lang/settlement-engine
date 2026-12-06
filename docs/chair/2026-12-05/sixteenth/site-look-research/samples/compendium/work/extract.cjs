// extract.cjs: read what the served pages print today (localhost only) into work/data.json
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const fs = require('fs'); const path = require('path');
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage(); let outside = 0;
  await p.route(/^https?:\/\/(?!(localhost|127\.0\.0\.1)(:\d+)?\/)/, (r) => { outside++; return r.abort(); });
  const out = {};
  await p.goto('http://localhost:4180/compendium/institutions', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(4000);
  out.institutions = await p.evaluate(() => Array.from(document.querySelectorAll('[data-filter-entry]')).map((c) => {
    const kids = Array.from(c.children);
    const name = c.querySelector('span').textContent.trim();
    const tags = Array.from(c.querySelectorAll('span')).filter((s) => s !== c.querySelector('span') && !s.closest('[data-inst-fact]')).map((s) => s.textContent.trim()).filter(Boolean);
    const facts = Array.from(c.querySelectorAll('[data-inst-fact]')).map((f) => [f.getAttribute('data-inst-fact'), f.textContent.replace(/^[^:]+:\s*/, '').trim()]);
    const descEl = kids.find((k) => k.tagName === 'DIV' && !k.hasAttribute('data-inst-fact') && !k.querySelector('span'));
    return { id: c.id, name, tags, desc: descEl ? descEl.textContent.trim() : '', facts };
  }));
  out.instLead = await p.evaluate(() => (document.querySelector('[data-compendium-filter-root]') || document.body).innerText.split('\n').slice(0, 4));
  await p.goto('http://localhost:4180/compendium', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(3000);
  out.hub = await p.evaluate(() => ({ text: document.querySelector('main').innerText, tiles: Array.from(document.querySelectorAll('[data-compendium-grid] a')).map((a) => ({ href: a.getAttribute('href'), kicker: (a.querySelector('[data-tile-kicker]') || {}).textContent || '', name: a.querySelector('[data-tile-name]').textContent, count: (a.querySelector('[data-tile-count]') || {}).textContent || '', extra: a.innerText })) }));
  await p.goto('http://localhost:4180/compendium/tier-village', { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(3000);
  out.entry = await p.evaluate(() => document.querySelector('main').innerText);
  out.outside = outside;
  fs.writeFileSync(path.join(__dirname, 'data.json'), JSON.stringify(out, null, 1));
  console.log(out.institutions.length, outside, JSON.stringify(out.institutions[0]), JSON.stringify(out.hub.tiles.slice(-2)));
  await b.close();
})();
