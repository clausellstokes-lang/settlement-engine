// read.cjs: read a public page's own text as an ordinary automated browser (no disguise). A refusal is final.
// usage: node read.cjs <url> [maxChars=20000] [waitMs=2500]
// prints: a first line of JSON {res:'OK'|'REFUSED'|'FAIL', status, title, finalUrl, chars}, then the page's visible text.
const { chromium } = require('playwright');
(async () => {
  const [url, max = '20000', wait = '2500'] = process.argv.slice(2);
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 1280, height: 900 }, locale: 'en-GB' })).newPage();
  let status = 0;
  try {
    const r = await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
    status = r ? r.status() : 0;
    const title = await p.title().catch(() => '');
    if (status >= 400 || /just a moment|attention required|access denied|are you a robot/i.test(title)) { console.log(JSON.stringify({ res: 'REFUSED', status, title, url })); await b.close(); return; }
    await p.waitForTimeout(+wait);
    const text = await p.evaluate(() => (document.body.innerText || '').replace(/\n{3,}/g, '\n\n'));
    console.log(JSON.stringify({ res: 'OK', status, title, finalUrl: p.url(), chars: text.length }));
    console.log(text.slice(0, +max));
  } catch (e) { console.log(JSON.stringify({ res: 'FAIL', status, url, err: String(e).slice(0, 200) })); }
  await b.close();
})();
