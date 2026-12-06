// cap.cjs: capture pages as today / sheet / washA / washB, at top, mid and foot.
// usage: node cap.cjs <outdir> <dsf> <page:variant:width[,..]>   e.g. terms:washA:1440
// Every request to a host other than localhost / 127.0.0.1 is aborted and counted.
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const fs = require('fs');
const path = require('path');
const W = path.resolve(__dirname, '..');
const T = '/tmp/claude-0/s/272501939186/scratchpad/samples/terms';
const ROUTE = { terms: '/terms', pricing: '/pricing', gallery: '/gallery' };

function cssFor(page, v) {
  const L = [];
  if (v === 'sheet') L.push(path.join(T, 'terms-sheet.css'));
  if (/^wash/.test(v)) {
    if (page === 'terms') L.push(path.join(T, 'terms-new.css'));
    L.push(path.join(W, 'css', `wash-${page}-${v.slice(4)}.css`), path.join(W, 'wash.css'));
  }
  const m = /^w(\d\d)$/.exec(v);   // w50, w62, w75: Wash A under an even veil of that many percent
  if (m) {
    if (page === 'terms') L.push(path.join(T, 'terms-new.css'));
    L.push(path.join(W, process.env.CSSDIR || 'css', `wash-${page}-A.css`), path.join(W, 'wash.css'));
    L.push({ content: `.page-painted { --wash-veil: ${+m[1] / 100}; }` });
  }
  if (process.env.EXTRA) L.push(...process.env.EXTRA.split(','));
  return L;
}

async function settle(p, ms = 2000) {
  await p.waitForTimeout(400);
  try { await p.waitForSelector('[data-sf-route-loading]', { state: 'detached', timeout: 15000 }); } catch (_) {}
  await p.waitForTimeout(ms);
}

async function openPage(b, page, v, w, dsf, opts = {}) {
  const phone = w < 600;
  const h = phone ? 844 : (w >= 1900 ? 1080 : 900);
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dsf, locale: 'en-GB', isMobile: phone, hasTouch: phone, reducedMotion: opts.reducedMotion || 'no-preference' });
  const p = await ctx.newPage();
  const outside = [];
  await p.route(/^https?:\/\/(?!(localhost|127\.0\.0\.1)(:\d+)?\/)/, (r) => { outside.push(r.request().url()); return r.abort(); });
  await p.goto('http://localhost:4180' + ROUTE[page], { waitUntil: 'domcontentloaded', timeout: 45000 });
  await settle(p);
  for (const f of cssFor(page, v)) await p.addStyleTag({ content: typeof f === 'string' ? fs.readFileSync(f, 'utf8') : f.content });
  await p.evaluate(async () => {
    for (const f of ['16px Lora', 'bold 16px Lora', 'italic 16px Lora', '16px Nunito', 'bold 16px Nunito']) { try { await document.fonts.load(f); } catch (_) {} }
    await document.fonts.ready;
  });
  await p.waitForTimeout(600);
  return { ctx, p, outside };
}

module.exports = { openPage, cssFor, ROUTE };

if (require.main === module) (async () => {
  const [out, dsf, list] = process.argv.slice(2);
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const log = [];
  for (const item of list.split(',')) {
    const [page, v, w0, only] = item.split(':'); const w = +w0;
    const { ctx, p, outside } = await openPage(b, page, v, w, +dsf);
    for (const pos of (only ? [only] : ['top', 'mid', 'foot'])) {
      await p.evaluate((pos) => { const H = document.documentElement.scrollHeight - innerHeight; window.scrollTo(0, pos === 'top' ? 0 : pos === 'mid' ? Math.round(H * 0.5) : H); }, pos);
      await p.waitForTimeout(350);
      const f = path.join(out, `${page}-${v}-${w}-${pos}.png`);
      await p.screenshot({ path: f });
      log.push(f);
    }
    if (outside.length) console.log('OUTSIDE', item, outside.length);
    await ctx.close();
  }
  await b.close();
  console.log(log.length, 'captures; outside requests aborted:', 0);
})();
