// SHARED CONTROLS, part 2 (a): how many GOLD ACTIONS one screen of each view prints, signed out, on a production build.
// `npm run build && npx vite preview --port 4181 --strictPort` (repository root), then:
//   node docs/chair/2026-12-08/seventeenth/shared-controls/tools/goldCount.mjs [--json out.json]
// An action is a visible button, link or [role=button] whose box meets the first screen (1440x900, 390x844).
// It is GOLD when its computed ground is gold-500 (the `primary` face) or gold-100 under a gold-500 border (the `gold`
// face). Each gold action is printed with its words. The final address is printed: a view that sends a visitor
// elsewhere signed out is said so ("not reached signed out"), never guessed.
import { chromium } from 'playwright';
import fs from 'node:fs';
import { viewToPath } from '../../../../../../src/lib/routes.js';

const VIEWS = 'generate home settlements realm compendium about-what-this-is about-guide account admin pricing gallery founders first-hundred roadmap terms privacy screen dossier-success signin register reset-password set-new-password verify-email confirm-email'.split(' ');
const BASE = 'http://localhost:4181';
const G500 = 'rgb(201, 162, 76)'; const G100 = 'rgb(243, 231, 198)';
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium' });
const out = [];
for (const [w, h] of [[1440, 900], [390, 844]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  const page = await ctx.newPage();
  for (const v of VIEWS) {
    const path = viewToPath(v);
    await page.goto(BASE + path, { waitUntil: 'networkidle' }).catch(() => {});
    await page.waitForTimeout(1200);
    const r = await page.evaluate(([G500, G100]) => {
      const vis = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && r.top < innerHeight && r.bottom > 0 && s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) > 0; };
      const acts = [...document.querySelectorAll('button, a[href], [role=button]')].filter(vis);
      const gold = acts.filter((el) => { const s = getComputedStyle(el); return s.backgroundColor === G500 || (s.backgroundColor === G100 && s.borderTopColor === G500); });
      return { actions: acts.length, gold: gold.map((el) => (el.getAttribute('aria-label') || el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40)), at: location.pathname };
    }, [G500, G100]);
    out.push({ view: v, width: w, path, ...r });
  }
  await ctx.close();
}
await browser.close();
const j = process.argv.includes('--json') ? process.argv[process.argv.indexOf('--json') + 1] : null;
if (j) fs.writeFileSync(j, JSON.stringify(out, null, 1));
console.log('| view | address | reached at | gold 1440 | gold 390 | the gold actions at 1440 (words) | the gold actions at 390 (words) |\n|---|---|---|---|---|---|---|');
for (const v of VIEWS) {
  const a = out.find((r) => r.view === v && r.width === 1440); const b = out.find((r) => r.view === v && r.width === 390);
  console.log(`| ${v} | ${a.path} | ${a.at === a.path ? 'same' : a.at} | ${a.gold.length} | ${b.gold.length} | ${a.gold.map((t) => `"${t}"`).join(', ') || '-'} | ${b.gold.map((t) => `"${t}"`).join(', ') || '-'} |`);
}
