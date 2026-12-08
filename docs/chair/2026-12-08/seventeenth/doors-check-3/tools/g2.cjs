// G2: every stage of the Surveyor's workshop, each action pressed, every request to the backend's functions counted.
// usage: node g2.cjs <server> <doors to open: none | custom-content> <out.json>
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { setup, newLog, settle } = require('./lib.cjs');
const [, , SERVER, OPEN = 'none', OUT = 'g2.json'] = process.argv;
const ROOT = path.resolve(__dirname, '../../../../../..');
const IDS = [{ n: 'visitor', tier: 'anon' }, { n: 'free', tier: 'free' }, { n: 'cartographer', tier: 'premium' }, { n: 'admin', tier: 'premium', role: 'admin' }];
const WIDTHS = [[1440, 900], [390, 844]];
const STAGES = ['Content', 'Build', 'Apply', 'Run', 'Corpus'];
(async () => {
  const { openDoors } = await import(path.join(ROOT, 'e2e/support/openDoors.js'));
  const b = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined, args: ['--headless=new', '--no-sandbox'] });
  const out = [];
  for (const id of IDS) for (const [w, h] of WIDTHS) {
    const ctx = await b.newContext({ viewport: { width: w, height: h } });
    const log = newLog(); await setup(ctx, id, log);
    const page = await ctx.newPage();
    if (OPEN !== 'none') await openDoors(page, OPEN.split(','));
    await page.goto(SERVER + '/create'); await settle(page, 800);
    const row = { id: id.n, w, tab: false, workshop: false, stages: {} };
    const tab = page.locator('button[aria-label="Ask the Surveyor"]');
    row.tab = (await tab.count()) > 0 && await tab.first().isVisible().catch(() => false);
    if (row.tab) {
      await tab.first().click();
      const box = page.locator('textarea').last();
      await box.fill('Draft a custom guild of salt traders for this town');
      await page.getByRole('button', { name: 'Take it to the Surveyor' }).click().catch(() => {});
      await settle(page, 800);
      const ow = page.getByRole('button', { name: 'Open the workshop' });
      if (await ow.count()) await ow.first().click().catch(() => {});
      await settle(page, 600);
      const seg = page.locator('[aria-label="Surveyor write stage"]');
      row.workshop = (await seg.count()) > 0;
      if (row.workshop) {
        const dialog = seg.locator('xpath=ancestor::*[@role="dialog"][1]');
        const scope = (await dialog.count()) ? dialog : page.locator('body');
        for (const st of STAGES) {
          log.at = st; const before = log.req.length;
          await seg.getByText(st, { exact: true }).first().click().catch(() => {});
          await settle(page, 500);
          for (const ta of await scope.locator('textarea, input[type="text"]').all()) await ta.fill('salt traders guild of the weir').catch(() => {});
          const pressed = [];
          for (const btn of await scope.locator('button').all()) {
            const name = ((await btn.textContent().catch(() => '')) || '').trim();
            if (!/draft|compile|generate|build|run|apply|send|start|propose/i.test(name) || STAGES.includes(name)) continue;
            if (!(await btn.isEnabled().catch(() => false)) || !(await btn.isVisible().catch(() => false))) continue;
            pressed.push(name.slice(0, 30)); await btn.click({ timeout: 2000 }).catch(() => {}); await page.waitForTimeout(500);
          }
          const seen = await scope.first().evaluate((el) => ({ door: !!el.querySelector('[data-under-development]'), price: /\b\d+\s*credits?\b/i.test(el.innerText) }));
          const reqs = log.req.slice(before);
          row.stages[st] = { pressed, ...seen, fns: reqs.filter((r) => r.p.startsWith('fn:')).map((r) => `${r.m} ${r.p}`), customContentPosts: reqs.filter((r) => r.p === 'fn:custom-content' && r.m === 'POST').length };
        }
      }
    }
    row.customContentPostsTotal = log.req.filter((r) => r.p === 'fn:custom-content' && r.m === 'POST').length;
    row.errors = log.errors.length;
    out.push(row); await ctx.close();
  }
  await b.close();
  fs.writeFileSync(OUT, JSON.stringify(out, null, 1));
  console.log(OUT, out.length);
})().catch((e) => { console.error(e); process.exit(1); });
