// heads.cjs (second pass, order 2): each h2/h3 in main at 1440, its rendered lines, today and the sample. Off-localhost aborted.
const { chromium } = require('/opt/node-tools/node_modules/playwright'); const fs = require('fs'); const path = require('path');
const GRAMMAR = '/tmp/claude-0/s/272501939186/scratchpad/samples/grammar/site-grammar.css';
async function run(b, isNew) {
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 }, locale: 'en-GB' })).newPage();
  await p.route(/^https?:\/\/(?!(localhost|127\.0\.0\.1)(:\d+)?\/)/, (r) => r.abort());
  await p.goto('http://localhost:4180/', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(3000);
  const H = await p.evaluate(() => document.documentElement.scrollHeight); for (let y = 0; y < H; y += 600) { await p.evaluate((yy) => scrollTo(0, yy), y); await p.waitForTimeout(100); }
  if (isNew) { const html = fs.readFileSync(path.join(__dirname, '..', 'new.html'), 'utf8'); const edits = fs.readFileSync(path.join(__dirname, '..', 'new-edits.js'), 'utf8');
    await p.evaluate(`(${edits.replace(/^\/\/.*$/mg, '')})(${JSON.stringify({ variant: 'A', html })})`);
    await p.addStyleTag({ content: fs.readFileSync(GRAMMAR, 'utf8') }); await p.addStyleTag({ content: fs.readFileSync(path.join(__dirname, '..', 'extra.css'), 'utf8') }); }
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500);
  return p.evaluate(() => [...document.querySelector('main').querySelectorAll('h1, h2')].filter((h) => h.getClientRects().length).map((h) => {
    const lines = new Map(); const tw = document.createTreeWalker(h, NodeFilter.SHOW_TEXT); let n;
    while ((n = tw.nextNode())) { const re = /\S+/g; let m; while ((m = re.exec(n.nodeValue))) { const rg = document.createRange(); rg.setStart(n, m.index); rg.setEnd(n, m.index + m[0].length); const r = rg.getClientRects()[0]; if (!r) continue; const k = Math.round(r.top); if (!lines.has(k)) lines.set(k, []); lines.get(k).push(m[0]); } }
    return { tag: h.tagName, id: h.id, lines: [...lines.entries()].sort((a, b) => a[0] - b[0]).map((x) => x[1].join(' ')) }; }));
}
(async () => { const b = await chromium.launch(); const o = await run(b, false); const n = await run(b, true); await b.close();
  console.log('TODAY'); for (const h of o) console.log(' ', h.tag, h.id, JSON.stringify(h.lines));
  console.log('SAMPLE'); for (const h of n) console.log(' ', h.tag, h.id, JSON.stringify(h.lines)); })();
