import { chromium } from '/home/user/settlement-engine/node_modules/playwright/index.mjs';
import { readFileSync, existsSync } from 'node:fs';
const [IN, OUT, BASE, TIP] = process.argv.slice(2);
const SCENES = ['library-frozen', 'pricing', 'account-subscription', 'dossier-actions', 'gallery', 'narrative', 'rumors', 'launch-dialog', 'campaign-menu'];
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
for (const W of [1440, 390]) {
  const colW = W === 1440 ? 640 : 390;
  const rows = SCENES.map((n) => {
    const img = (l) => { const f = `${IN}/${n}-${W}-${l}.png`; return existsSync(f) ? `<img style="width:${colW}px;max-height:${W === 1440 ? 1400 : 1700}px;object-fit:contain;object-position:top;border:1px solid #999" src="data:image/png;base64,${readFileSync(f).toString('base64')}">` : '<i>missing</i>'; };
    return `<h2 style="margin:18px 8px 6px">${n} at ${W}</h2><div style="display:flex;gap:16px;padding:0 8px;align-items:flex-start">
      <figure style="margin:0"><figcaption>BEFORE (the merged base ${BASE})</figcaption>${img('before')}</figure>
      <figure style="margin:0"><figcaption>AFTER (this lane ${TIP})</figcaption>${img('after')}</figure></div>`;
  }).join('');
  const page = await b.newPage({ deviceScaleFactor: 1, viewport: { width: colW * 2 + 48, height: 800 } });
  await page.setContent(`<html><body style="margin:0;background:#fff;font:15px sans-serif"><h1 style="margin:8px">P2, the launch skin hidden: before beside after at ${W}</h1>${rows}</body></html>`);
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${OUT}/contact-sheet-${W}.png`, fullPage: true });
  await page.close();
}
await b.close();
