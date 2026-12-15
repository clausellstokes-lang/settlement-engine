// THE ECHO'S MEASURE (SITE-PAGE CREATE R, cure (i); the reader's method, READ.md of CREATE SEARCH CHECK 1): the browser's
// own trace, not a clock in the page. Each key is sent by the input protocol without waiting on the page; its echo runs
// from the key's dispatch on the page's main thread (the keydown's EventDispatch) to the END of the first Paint on that
// thread after the key's input event. A production build, 1440 by 900, one warm-up and ten runs a case, the page drawn
// afresh each run. K1 "a" from rest; K2 "a" then "b" about 80 ms after; K3 the folds Institutions and Available Services
// opened by hand, then "a"; K4 every group of the three folds opened by hand, then "a".
// node echoMeasure.mjs <work> <out.json> [runs=10]
import { createServer } from 'node:http';
import { createReadStream, existsSync, readFileSync, statSync, mkdirSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { createRequire } from 'node:module';
const REPO = '/home/user/settlement-engine';
const PP = await import(join(REPO, 'e2e/support/pageProof.js'));
const { PAGES } = await import(join(REPO, 'docs/chair/2026-12-08/seventeenth/rebuild-guard/tools/pages.mjs'));
const [work, out, runsArg = '10'] = process.argv.slice(2);
const RUNS = Number(runsArg);
const info = JSON.parse(readFileSync(join(work, 'build.json'), 'utf8'));
const { chromium } = createRequire(join(REPO, 'package.json'))('playwright');
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2' };
function serve(dist) {
  const s = createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, 'http://x').pathname); let file = null;
    for (const t of [p, `${p}.html`, join(p, 'index.html')]) { const a = join(dist, t); if (a.startsWith(dist) && existsSync(a) && statSync(a).isFile()) { file = a; break; } }
    if (!file) { if (extname(p)) { res.writeHead(404); res.end(); return; } file = join(dist, 'index.html'); }
    res.writeHead(200, { 'content-type': T[extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' }); createReadStream(file).pipe(res);
  });
  return new Promise((ok) => s.listen(0, '127.0.0.1', () => ok({ url: `http://127.0.0.1:${s.address().port}`, close: () => new Promise((c) => s.close(c)) })));
}
const p = PAGES.find((x) => x.id === 'create-advanced');
const st = await PP.makeSettlement(info.tree);
const srv = await serve(join(resolve(work), p.server || 'configured'));
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const FIELD = 'Search institutions, services and goods';
async function fresh() {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, locale: 'en-GB', timezoneId: 'UTC' });
  const page = await ctx.newPage();
  await PP.prepare(page, p, st, 'create-advanced@1440');
  await page.goto(srv.url + p.path, { waitUntil: 'load', timeout: 45000 });
  await PP.settle(page); await PP.ACTIONS[p.action](page); await PP.settle(page);
  await PP.loadEverything(page); await PP.settle(page); await PP.bringToRest(page); await PP.settle(page);
  return { ctx, page };
}
async function openFold(page, name) { await page.locator('.sheet-fold-head', { hasText: name }).click(); await PP.settle(page); }
const SETUP = {
  K1: async () => {},
  K2: async () => {},
  K3: async (page) => { await openFold(page, 'Institutions'); await openFold(page, 'Available Services'); },
  K4: async (page) => {
    for (const [id, name] of [['institutions', 'Institutions'], ['services', 'Available Services'], ['trade', 'Trade Dynamics']]) {
      await openFold(page, name);
      const fold = page.locator(`[data-section-id="${id}"]`);
      if (id === 'institutions') { await fold.getByRole('button', { name: 'Collapse All' }).click(); await PP.settle(page); }
      await fold.getByRole('button', { name: 'Expand All' }).click(); await PP.settle(page);
    }
  },
};
const KEYS = { K1: ['a'], K2: ['a', 'b'], K3: ['a'], K4: ['a'] };
async function sendKey(cdp, ch) {
  const code = `Key${ch.toUpperCase()}`;
  cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: ch, code, text: ch, unmodifiedText: ch, windowsVirtualKeyCode: ch.toUpperCase().charCodeAt(0) });
  cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: ch, code, windowsVirtualKeyCode: ch.toUpperCase().charCodeAt(0) });
}
function echoes(events, n) {
  const main = events.filter((e) => e.name === 'EventDispatch' && e.args?.data?.type === 'keydown');
  const tid = main[0]?.tid; const pid = main[0]?.pid;
  const on = events.filter((e) => e.tid === tid && e.pid === pid).sort((a, b) => a.ts - b.ts);
  const out = [];
  const downs = on.filter((e) => e.name === 'EventDispatch' && e.args?.data?.type === 'keydown');
  for (let k = 0; k < n; k++) {
    const down = downs[k]; if (!down) { out.push(null); continue; }
    const input = on.find((e) => e.name === 'EventDispatch' && e.args?.data?.type === 'input' && e.ts >= down.ts);
    const paint = input && on.find((e) => e.name === 'Paint' && e.ts >= input.ts + (input.dur || 0));
    out.push(paint ? +((paint.ts + (paint.dur || 0) - down.ts) / 1000).toFixed(1) : null);
  }
  return out;
}
const result = { tree: info.head, runs: RUNS, cases: {} };
for (const kase of ['K1', 'K2', 'K3', 'K4']) {
  const got = [];
  for (let r = 0; r <= RUNS; r++) {
    const { ctx, page } = await fresh();
    await SETUP[kase](page);
    await page.getByRole('textbox', { name: FIELD }).focus(); await PP.settle(page);
    const cdp = await ctx.newCDPSession(page);
    await browser.startTracing(page, { categories: ['devtools.timeline', 'disabled-by-default-devtools.timeline'] });
    for (const [i, ch] of KEYS[kase].entries()) { if (i) await page.waitForTimeout(80); await sendKey(cdp, ch); }
    await page.waitForTimeout(1500);
    const buf = await browser.stopTracing();
    const events = JSON.parse(buf.toString()).traceEvents;
    const typed = await page.getByRole('textbox', { name: FIELD }).inputValue();
    const e = echoes(events, KEYS[kase].length);
    if (r > 0) got.push(e);
    process.stderr.write(`${kase} run ${r}${r ? '' : ' (warm-up)'}: ${JSON.stringify(e)} typed ${JSON.stringify(typed)}\n`);
    await ctx.close();
  }
  result.cases[kase] = got;
}
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s.length % 2 ? s[(s.length - 1) / 2] : +((s[s.length / 2 - 1] + s[s.length / 2]) / 2).toFixed(1); };
result.table = {};
for (const [k, runs] of Object.entries(result.cases)) {
  for (let i = 0; i < KEYS[k].length; i++) {
    const v = runs.map((r) => r[i]).filter((x) => x !== null);
    result.table[`${k} "${KEYS[k][i]}"`] = { median: med(v), worst: Math.max(...v), n: v.length };
  }
}
(await import('node:fs')).writeFileSync(out, JSON.stringify(result, null, 1));
console.log(JSON.stringify(result.table));
await browser.close(); await srv.close();
