// G3: an account import in the page, per export, identity and door state: every write it sends and every line it prints.
// usage: node g3.cjs <server> <doors to open: none | custom-content> <dir with x-none.json x-empty.json x-holds.json> <out.json>
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { setup, newLog, settle } = require('./lib.cjs');
const [, , SERVER, OPEN = 'none', DIR, OUT = 'g3.json'] = process.argv;
const ROOT = path.resolve(__dirname, '../../../../../..');
const IDS = [{ n: 'free', tier: 'free' }, { n: 'cartographer', tier: 'premium' }];
(async () => {
  const { openDoors } = await import(path.join(ROOT, 'e2e/support/openDoors.js'));
  const b = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined, args: ['--headless=new', '--no-sandbox'] });
  const out = [];
  for (const x of ['none', 'empty', 'holds']) for (const id of IDS) {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
    const log = newLog(); await setup(ctx, id, log);
    const page = await ctx.newPage();
    if (OPEN !== 'none') await openDoors(page, OPEN.split(','));
    await page.goto(SERVER + '/account'); await settle(page, 800);
    const before = log.req.length;
    await page.locator('input[accept="application/json,.json"]').first().setInputFiles(path.join(DIR, `x-${x}.json`));
    await settle(page, 600);
    const preview = (await page.locator('body').innerText()).match(/[^\n]*(import|Import)[^\n]*/g) || [];
    const confirm = page.getByRole('button', { name: /^Import/ });
    if (await confirm.count()) { await confirm.first().click().catch(() => {}); await settle(page, 1500); }
    const text = await page.locator('body').innerText();
    const lines = text.split('\n').filter((l) => /import|Custom content|custom-content|premium|Cartographer|under development/i.test(l)).map((l) => l.trim()).filter(Boolean);
    const writes = log.req.slice(before).filter((r) => r.m !== 'GET' || r.p.startsWith('rest:rpc/') || r.p.startsWith('fn:')).map((r) => `${r.m} ${r.p}`);
    out.push({ x, id: id.n, writes, lines: [...new Set(lines)].slice(0, 12), preview: preview.slice(0, 4), errors: log.errors.length });
    await ctx.close();
  }
  await b.close();
  fs.writeFileSync(OUT, JSON.stringify(out, null, 1));
  console.log(OUT, out.length);
})().catch((e) => { console.error(e); process.exit(1); });
