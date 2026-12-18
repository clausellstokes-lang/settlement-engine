import { chromium } from '/home/user/settlement-engine/node_modules/playwright/index.mjs';
import { readdirSync, readFileSync } from 'node:fs';
const [IN, OUT] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const page = await b.newPage({ deviceScaleFactor: 1 });
const names = [...new Set(readdirSync(IN).filter((f) => f.endsWith('-old.png')).map((f) => f.replace(/-old\.png$/, '')))];
for (const n of names) {
  const o = readFileSync(`${IN}/${n}-old.png`).toString('base64'); const w = readFileSync(`${IN}/${n}-new.png`).toString('base64');
  await page.setContent(`<html><body style="margin:0;background:#fff;font:14px sans-serif"><div style="display:flex;gap:16px;padding:8px;align-items:flex-start">
  <figure style="margin:0"><figcaption>OLD (2eaac2c441be)</figcaption><img src="data:image/png;base64,${o}"></figure>
  <figure style="margin:0"><figcaption>NEW (this lane)</figcaption><img src="data:image/png;base64,${w}"></figure></div></body></html>`);
  await page.waitForTimeout(100);
  await page.screenshot({ path: `${OUT}/z7-${n}-old-new.png`, fullPage: true });
}
await b.close();
console.log(names.length);
