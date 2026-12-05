// Screenshot a public page for layout inspection, as an ordinary automated browser.
// No disguise: the browser's own user agent is sent, nothing is signed in to, no form is submitted
// unless the caller's own script does so as a visitor would. If the site refuses (HTTP 4xx/5xx or a
// bot wall), the tool reports REFUSED and stops; a refused site is not retried or worked around.
// usage: node shot.cjs <url> <outfile.png> <width> [maxHeight=6000] [waitMs=3000]
// prints one JSON line: {res:'OK'|'REFUSED'|'FAIL', status, out, height, failedHosts:{host:count}}
const { chromium } = require('playwright');
(async () => {
  const [url, out, w, maxH = '6000', wait = '3000'] = process.argv.slice(2);
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: +w, height: +w < 600 ? 844 : 900 }, deviceScaleFactor: 1, locale: 'en-GB' });
  const p = await ctx.newPage();
  const bad = {};
  p.on('requestfailed', (r) => { try { const h = new URL(r.url()).host; bad[h] = (bad[h] || 0) + 1; } catch (_) {} });
  let status = 0;
  try {
    const r = await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
    status = r ? r.status() : 0;
    const title = await p.title().catch(() => '');
    if (status >= 400 || /just a moment|attention required|access denied|are you a robot/i.test(title)) {
      console.log(JSON.stringify({ res: 'REFUSED', status, title, url })); await b.close(); return;
    }
    await p.waitForTimeout(+wait);
    for (const re of [/^reject (all|non-essential)/i, /^(decline|deny)/i, /^(dismiss|close)$/i]) {
      const btn = p.getByRole('button', { name: re }).first();
      try { if (await btn.isVisible({ timeout: 300 })) { await btn.click({ timeout: 1500 }); await p.waitForTimeout(400); } } catch (_) {}
    }
    const h = await p.evaluate((m) => Math.max(600, Math.min(document.documentElement.scrollHeight, m)), +maxH);
    await p.screenshot({ path: out, clip: { x: 0, y: 0, width: +w, height: h }, fullPage: true });
    console.log(JSON.stringify({ res: 'OK', status, out, height: h, finalUrl: p.url(), failedHosts: bad }));
  } catch (e) { console.log(JSON.stringify({ res: 'FAIL', status, err: String(e).slice(0, 240), failedHosts: bad })); }
  await b.close();
})();
