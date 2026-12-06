// Load a public page as an ordinary automated browser (no disguise) and report its status and
// which hosts it asked for, split into reached and failed. Used to learn the exact asset hosts.
// usage: node probe.cjs <url> [outfile.png]
const { chromium } = require('playwright');
(async () => {
  const [url, out] = process.argv.slice(2);
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, locale: 'en-GB' });
  const p = await ctx.newPage();
  const ok = new Map(), bad = new Map();
  const host = (u) => { try { return new URL(u).host; } catch (_) { return '?'; } };
  p.on('requestfinished', (r) => { const h = host(r.url()); ok.set(h, (ok.get(h) || 0) + 1); });
  p.on('requestfailed', (r) => { const h = host(r.url()); bad.set(h, (bad.get(h) || 0) + 1 ); });
  let status = 0, err = '';
  try {
    const r = await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
    status = r ? r.status() : 0;
    await p.waitForTimeout(5000);
    if (out && status < 400) await p.screenshot({ path: out });
  } catch (e) { err = String(e).slice(0, 160); }
  const title = await p.title().catch(() => '');
  console.log(JSON.stringify({ url, status, title: title.slice(0, 80), err, reached: [...ok.keys()], failed: Object.fromEntries(bad) }));
  await b.close();
})();
