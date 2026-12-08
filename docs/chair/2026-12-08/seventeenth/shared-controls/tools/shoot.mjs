// SHARED CONTROLS, part 3: the proposal's pictures, TODAY BESIDE PROPOSED, every part in every state, on the paper and
// on a painting, at 1440 and at 390. Dev server first (`npx vite --port 4190 --strictPort`), then:
//   node docs/chair/2026-12-08/seventeenth/shared-controls/tools/shoot.mjs
// Hover, focus and pressed are forced on each cell's control by the browser's own state forcing (CDP CSS.forcePseudoState),
// so every state is in one still picture. At 1440 TODAY is above PROPOSED; at 390 they stand side by side.
import { chromium } from 'playwright';
import path from 'node:path';

const OUT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../pictures');
const URL0 = 'http://localhost:4190/docs/chair/2026-12-08/seventeenth/shared-controls/sample/board.html';
const SETS = [
  ['buttons', 'the buttons'], ['chosen', 'a chosen state'], ['marks', 'the help mark, the launch words and the badges'],
  ['fields', 'the sign-in fields'], ['frames', 'the notices and frames'],
];
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium' });

async function shot(set, width, proposal, scale) {
  const page = await browser.newPage({ viewport: { width, height: 900 }, deviceScaleFactor: scale });
  await page.goto(`${URL0}?set=${set}${proposal ? '&proposal=1' : ''}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1600);
  await page.evaluate(() => document.querySelectorAll('[data-force]').forEach((c) => {
    const t = c.querySelector('button, input, select, a[href], [tabindex]:not([tabindex="-1"])'); if (t) t.dataset.target = c.dataset.force;
  }));
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('DOM.enable'); await cdp.send('CSS.enable');
  const { root } = await cdp.send('DOM.getDocument', { depth: -1 });
  for (const [k, classes] of [['hover', ['hover']], ['focus', ['focus', 'focus-visible']], ['active', ['active', 'hover']]]) {
    const { nodeIds } = await cdp.send('DOM.querySelectorAll', { nodeId: root.nodeId, selector: `[data-target=${k}]` });
    for (const nodeId of nodeIds) await cdp.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: classes });
  }
  await page.waitForTimeout(400);
  const png = await page.screenshot({ fullPage: true, animations: 'disabled' });
  await page.close();
  return png.toString('base64');
}

let n = 0;
for (const [width, scale, where] of [[1440, 1, 'at a desk 1440'], [390, 2, 'on a phone 390']]) {
  for (const [set, words] of SETS) {
    const [a, b] = [await shot(set, width, false, scale), await shot(set, width, true, scale)];
    const page = await browser.newPage({ viewport: { width: width === 1440 ? 1440 : 800, height: 900 }, deviceScaleFactor: scale });
    const flow = width === 1440 ? 'column' : 'row';
    await page.setContent(`<body style="margin:0;background:#FBF5E6"><div style="display:flex;flex-direction:${flow};gap:10px;align-items:flex-start">
      <img style="width:${width}px" src="data:image/png;base64,${a}"><img style="width:${width}px;border-${flow === 'column' ? 'top' : 'left'}:4px solid #1B1408" src="data:image/png;base64,${b}"></div></body>`);
    await page.waitForTimeout(300);
    n += 1;
    const name = `${String(n).padStart(2, '0')} ${words} ${where} today then proposed`.replace(/[^A-Za-z0-9 ]/g, '').replace(/\s+/g, '-').toLowerCase() + '.jpg';
    await page.screenshot({ path: path.join(OUT, name), fullPage: true, type: 'jpeg', quality: 80 });
    await page.close();
    console.log(name);
  }
}
await browser.close();
