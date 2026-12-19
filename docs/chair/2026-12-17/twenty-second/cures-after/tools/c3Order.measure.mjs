// CURES AFTER 12, C3's measure: on each Compendium section page at 1440 (the built site), the sheet's parts in their order, each
// by its tag, its first classes and its first words, down to the first entry of the list. node c3Order.measure.mjs [url]. A record.
import { chromium } from '/home/user/settlement-engine/node_modules/playwright/index.mjs';
const BASE = process.argv[2] || 'http://localhost:4302';
const TABS = ['tiers', 'economy', 'powers', 'institutions', 'magic-and-religion', 'stress', 'calamity', 'neighbours', 'operations', 'living-world', 'a-z'];
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
for (const tab of TABS) {
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto(`${BASE}/compendium/${tab}`); await p.waitForTimeout(3000);
  const parts = await p.evaluate(() => {
    const sheet = document.querySelector('main .sg-sheet') || document.querySelector('main');
    const out = [];
    const walk = (el, depth) => {
      for (const c of el.children) {
        const t = (c.innerText || '').trim().replace(/\s+/g, ' ');
        const cls = (c.className && typeof c.className === 'string' ? c.className.split(' ').slice(0, 2).join('.') : '');
        const fs = getComputedStyle(c);
        const big = c.children.length > 3 && t.length > 300 && depth < 2;
        if (big) { out.push(`${'  '.repeat(depth)}<${c.tagName.toLowerCase()}.${cls}> [${c.children.length} children]`); walk(c, depth + 1); continue; }
        out.push(`${'  '.repeat(depth)}<${c.tagName.toLowerCase()}.${cls}>${fs.fontStyle === 'italic' ? ' ITALIC' : ''} ${fs.fontSize} "${t.slice(0, 70)}"`);
        if (out.length > 9) return;
      }
    };
    walk(sheet, 0);
    return out.slice(0, 9);
  });
  console.log(`=== ${tab}\n${parts.join('\n')}`);
  await p.close();
}
await b.close();
