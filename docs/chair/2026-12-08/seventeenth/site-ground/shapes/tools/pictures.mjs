// pictures.mjs: TODAY BESIDE BALANCED (GROUND SHAPES 1, unit 5). The real page at 1440 by 900 (deviceScaleFactor 2),
// from the base and from the balanced build, side by side, a hairline on the window's centre drawn ON THE PICTURE by
// this tool (never in the product) in both panes. `--paper` draws the paper alone instead (black on white: the
// painting, the veil, the content and every other layer hidden in the page only), as paperCentre.mjs reads it.
// node pictures.mjs --base <url> --tip <url> --routes /terms,/privacy --out <dir> [--paper]
import { createRequire } from 'node:module';
import { chromium, args } from '../../tools/lib/open.mjs';
const require = createRequire(import.meta.url); const sharp = require('sharp');
const a = args(process.argv.slice(2), {});
const PAPER = `html, body, #root, .page-wash { background: #fff !important; }
.page-wash main#main-content::before { background: #000 !important; }
body *:not(#main-content) { visibility: hidden !important; } #main-content { visibility: visible !important; }
main#main-content > * { visibility: hidden !important; }`;
const W = 1440, H = 900, S = 2;
async function shot(browser, url) {
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: S, locale: 'en-GB' });
  const p = await ctx.newPage();
  await p.route(/^https?:\/\/(?!(localhost|127\.0\.0\.1)(:\d+)?\/)/, (r) => r.abort());
  await p.goto(url, { waitUntil: 'domcontentloaded' });
  try { await p.waitForSelector('[data-sf-route-loading]', { state: 'detached', timeout: 15000 }); } catch { /* none */ }
  await p.evaluate(async () => { await document.fonts.ready; });
  if (a.paper) await p.addStyleTag({ content: PAPER });
  await p.waitForTimeout(600);
  const png = await p.screenshot();
  await ctx.close();
  return png;
}
const line = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W * S}" height="${H * S}"><line x1="${W * S / 2}" y1="0" x2="${W * S / 2}" y2="${H * S}" stroke="#d0021b" stroke-width="2"/></svg>`);
const label = (t) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W * S}" height="64"><rect width="100%" height="100%" fill="#fff"/><text x="24" y="44" font-family="sans-serif" font-size="32" fill="#111">${t}</text></svg>`);
const browser = await chromium.launch();
for (const route of a.routes.split(',')) {
  const panes = [];
  for (const [tag, base] of [['Today', a.base], ['Balanced', a.tip]]) {
    const img = await sharp(await shot(browser, base + route)).composite([{ input: line }]).png().toBuffer();
    panes.push(await sharp({ create: { width: W * S, height: H * S + 64, channels: 3, background: '#fff' } })
      .composite([{ input: label(`${tag}: ${route}${a.paper ? ' (the paper alone)' : ''}, 1440 x 900; red: the window's centre`) , top: 0, left: 0 }, { input: img, top: 64, left: 0 }]).png().toBuffer());
  }
  const gap = 24;
  const out = `${a.out}/${route.replace(/\//g, '_').replace(/^_/, '')}${a.paper ? '-paper' : ''}.png`;
  await sharp({ create: { width: W * S * 2 + gap, height: H * S + 64, channels: 3, background: '#888' } })
    .composite([{ input: panes[0], left: 0, top: 0 }, { input: panes[1], left: W * S + gap, top: 0 }]).png({ compressionLevel: 9 }).toFile(out);
  console.log('wrote', out);
}
await browser.close();
