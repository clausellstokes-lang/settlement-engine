// G1: every closed door, every identity, four widths; the request and chunk logs; every click the door page offers.
const { chromium } = require('playwright');
const { setup, watchChunks, newLog, settle, doorsHere } = require('./lib.cjs');
const BASE = process.argv[2] || 'http://localhost:4173';
const IDS = [{ n: 'visitor', tier: 'anon' }, { n: 'free', tier: 'free' }, { n: 'premium', tier: 'premium' }, { n: 'admin', tier: 'premium', role: 'admin' }];
const WIDTHS = [[1440, 900], [1024, 768], [768, 1024], [390, 844]];
const ALLQ = '?view=map&slug=x&section=custom&tab=maps&mode=custom&cat=deities&session_id=x&product=premium&checkout=success&dt=x&message=x';
const ADDR = [
  ['realm', '/realm'], ['realm', '/map'], ['realm', '/realm/'], ['realm', '/realm' + ALLQ + '#map'], ['realm', '/?view=realm'], ['realm', '/?view=map'], ['realm', '/map?view=map#x'],
  ['custom-content', '/compendium/custom'], ['custom-content', '/compendium?mode=custom'], ['custom-content', '/compendium?cat=deities'], ['custom-content', '/compendium/custom' + ALLQ + '#x'],
  ['share-maps', '/gallery', 'Maps'], ['share-maps', '/gallery?tab=maps#maps', 'Maps'], ['share-campaign', '/gallery', 'Campaigns'],
];
const out = [];
(async () => {
  const b = await chromium.launch();
  for (const id of IDS) for (const [w, h] of WIDTHS) {
    const ctx = await b.newContext({ viewport: { width: w, height: h } });
    const log = newLog(); await setup(ctx, id, log);
    const page = await ctx.newPage(); watchChunks(page, log);
    for (const [door, addr, tab] of ADDR) {
      log.at = `${id.n}@${w} ${addr}${tab ? ' [' + tab + ']' : ''}`;
      const r0 = log.req.length;
      await page.goto(BASE + addr); await settle(page);
      if (tab) { const t = page.getByRole('tab', { name: new RegExp('^' + tab, 'i') }).or(page.getByRole('button', { name: new RegExp('^' + tab + '$', 'i') })); if (await t.count()) { await t.first().click(); await settle(page, 400); } else log.errors.push(log.at + ' NO TAB ' + tab); }
      const d = await doorsHere(page);
      const reqs = log.req.slice(r0).map((r) => r.m + ' ' + r.p);
      out.push({ at: log.at, door, ok: d.doors.some((x) => x.door === door), doors: d.doors, marks: d.marks, header: d.header, footer: d.footer, nav: d.nav.length, iframes: d.iframes, overflow: d.overflow, path: d.path, reqs: [...new Set(reqs)], text });
    }
    out.push({ at: `${id.n}@${w} SUMMARY`, closedChunks: log.closedChunks, errors: log.errors.slice(0, 5), off: [...new Set(log.off)].slice(0, 5) });
    await ctx.close();
  }
  await b.close();
  require('fs').writeFileSync('g1-out.json', JSON.stringify(out, null, 1));
  // Compact summary
  console.log('visits', out.filter((o) => o.door).length, 'failing', bad.length);
  for (const o of bad.slice(0, 20)) console.log('BAD', o.at, JSON.stringify({ ok: o.ok, doors: o.doors, h: o.header, f: o.footer, ov: o.overflow, ifr: o.iframes, marks: o.marks, path: o.path }));
  const reqU = {}; for (const o of out.filter((o) => o.door)) for (const r of o.reqs) (reqU[r] ||= new Set()).add(o.door);
  console.log('requests seen on door pages:'); for (const [r, s] of Object.entries(reqU)) console.log('  ', r, '<-', [...s].join(','));
  for (const o of out.filter((o) => o.at.endsWith('SUMMARY'))) if (o.closedChunks.length || o.errors.length || o.off.length) console.log(o.at, JSON.stringify(o));
  const lw = {}; for (const o of out.filter((o) => o.door)) for (const d of o.doors) { const k = o.at.split(' ')[0].split('@')[1]; lw[k] = (lw[k] || new Set()).add(d.w + '/' + d.letterW); }
  console.log('panel/lettering widths by viewport:', Object.fromEntries(Object.entries(lw).map(([k, v]) => [k, [...v].join(' ')])));
})();
