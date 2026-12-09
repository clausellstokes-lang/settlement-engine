// The whole page's words at /screen with nothing open (the shell's header, nav and footer with the screen's own), per identity and width.
// usage: node shell.cjs <server> <tree root> <none|realm> <out.json>
const fs = require('fs'); const path = require('path');
const { chromium } = require('playwright');
const L = require('/home/user/dc4/docs/chair/2026-12-08/seventeenth/doors-check-3/tools/lib.cjs');
const [, , SERVER, ROOT, OPEN = 'none', OUT] = process.argv;
const IDS = [{ n: 'visitor', tier: 'anon' }, { n: 'free', tier: 'free' }, { n: 'cartographer', tier: 'premium' }, { n: 'admin', tier: 'premium', role: 'admin' }];
(async () => {
  const { openDoors } = await import(path.join(ROOT, 'e2e/support/openDoors.js'));
  const b = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined, args: ['--headless=new', '--no-sandbox'] });
  const out = [];
  for (const w of [1440, 390]) for (const id of IDS) {
    const ctx = await b.newContext({ viewport: { width: w, height: w === 390 ? 844 : 900 } });
    const log = L.newLog(); await L.setup(ctx, id, log);
    const page = await ctx.newPage(); L.watchChunks(page, log);
    if (OPEN !== 'none') await openDoors(page, OPEN.split(','));
    await page.goto(SERVER + '/screen'); await L.settle(page, 900);
    const r = await page.evaluate(() => {
      const main = document.querySelector('main');
      const outside = [...document.body.querySelectorAll('header, nav, footer, [role=banner], [role=contentinfo]')].filter((e) => !main || !main.contains(e));
      return { body: document.body.innerText.split('\n').map((s) => s.trim()).filter(Boolean), shell: [...new Set(outside.flatMap((e) => e.innerText.split('\n').map((s) => s.trim()).filter(Boolean)))] };
    });
    const d = await L.doorsHere(page);
    out.push({ w, id: id.n, body: r.body, shell: r.shell, doors: d.doors.map((x) => x.door), marks: d.marks, closedChunks: log.closedChunks.length, errors: log.errors.length });
    await ctx.close();
  }
  await b.close();
  fs.writeFileSync(OUT, JSON.stringify(out, null, 1));
  console.log(OUT, out.length);
})().catch((e) => { console.error(e); process.exit(1); });
