// phone-diff.cjs (second pass): every text node on the landing at 390, today and the sample, with its size; then the diff.
// Every request off localhost is aborted.
const { chromium } = require('/opt/node-tools/node_modules/playwright'); const fs = require('fs'); const path = require('path');
const variant = process.argv[2] || 'A';
const GRAMMAR = '/tmp/claude-0/s/272501939186/scratchpad/samples/grammar/site-grammar.css';
async function nodes(b, isNew) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, locale: 'en-GB', isMobile: true, hasTouch: true });
  const p = await ctx.newPage(); let out = 0;
  await p.route(/^https?:\/\/(?!(localhost|127\.0\.0\.1)(:\d+)?\/)/, (r) => { out++; return r.abort(); });
  await p.goto('http://localhost:4180/', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(3500);
  if (isNew) {
    const html = fs.readFileSync(path.join(__dirname, '..', 'new.html'), 'utf8'); const edits = fs.readFileSync(path.join(__dirname, '..', 'new-edits.js'), 'utf8');
    console.error('done', JSON.stringify(await p.evaluate(`(${edits.replace(/^\/\/.*$/mg, '')})(${JSON.stringify({ variant, html })})`)));
    await p.addStyleTag({ content: fs.readFileSync(GRAMMAR, 'utf8') }); await p.addStyleTag({ content: fs.readFileSync(path.join(__dirname, '..', 'extra.css'), 'utf8') });
  }
  await p.waitForTimeout(800);
  const r = await p.evaluate(() => { const o = []; const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
    while ((n = tw.nextNode())) { const t = n.nodeValue.trim(); if (!t) continue; const e = n.parentElement; if (!e.getClientRects().length) continue; const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden') continue;
      const r = e.getBoundingClientRect();
      o.push({ t, size: s.fontSize, w: s.fontWeight, fam: s.fontFamily.split(',')[0].replace(/"/g, ''), where: e.closest('main') ? 'main' : 'shell', top: Math.round(r.top + scrollY), tag: e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className ? '.' + e.className.split(' ')[0] : '') }); }
    return { o, H: document.documentElement.scrollHeight, words: (document.querySelector('main').innerText.match(/\S+/g) || []).length }; });
  await ctx.close(); return { ...r, out };
}
(async () => {
  const b = await chromium.launch(); const o = await nodes(b, false); const n = await nodes(b, true); await b.close();
  const key = (x) => [x.t, x.size, x.w, x.fam, x.where].join(' | ');
  const ko = o.o.map(key), kn = n.o.map(key);
  console.log('old nodes', ko.length, 'new nodes', kn.length, 'H', o.H, n.H, 'main words (split on space)', o.words, n.words, 'outside', o.out, n.out);
  console.log('ONLY OLD:'); for (const k of ko) if (!kn.includes(k)) console.log('  -', k);
  console.log('ONLY NEW:'); for (const k of kn) if (!ko.includes(k)) console.log('  +', k);
  console.log('UNDER 12:'); for (const x of n.o) if (parseFloat(x.size) < 12) console.log('  ', key(x), x.tag, x.top);
  fs.writeFileSync(path.join(__dirname, 'm2', 'phone-nodes-' + variant + '.json'), JSON.stringify({ old: o, new: n }, null, 1));
})();
