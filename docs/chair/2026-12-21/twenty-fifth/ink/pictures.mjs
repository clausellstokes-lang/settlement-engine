/** pictures.mjs: the places where the ink shows most (INK 1). node pictures.mjs --work <dir of e2e/> --out <dir> --tag old|new */
import { createServer } from 'node:http';
import { createReadStream, existsSync, mkdirSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';
import { pathToFileURL } from 'node:url';

const args = Object.fromEntries(process.argv.slice(2).reduce((a, x, i, all) => (x.startsWith('--') ? [...a, [x.slice(2), all[i + 1]]] : a), []));
const proof = await import(pathToFileURL(join(process.cwd(), 'e2e/support/pageProof.js')).href);
const { chromium } = await import('playwright');
const D = join(args.work, 'e2e'); mkdirSync(args.out, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
const s = createServer((q, r) => {
  const p = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  let f = [p, `${p}.html`, join(p, 'index.html')].map((t) => join(D, t)).find((x) => existsSync(x) && statSync(x).isFile());
  if (!f) { if (extname(p)) { r.writeHead(404); r.end(); return; } f = join(D, 'index.html'); }
  r.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream' }); createReadStream(f).pipe(r);
}).listen(0);
const st = await proof.makeSettlement(process.cwd());
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const SHOTS = [
  { id: '1-landing-hook', path: '/home', who: 'anon', at: (g) => g.getByText('NPC', { exact: true }).first() },
  { id: '2-roadmap-available', path: '/roadmap', who: 'anon', at: (g) => g.getByText('Available', { exact: true }).first() },
  { id: '3-account-saves', path: '/account?section=subscription', who: 'free', at: (g) => g.locator('.acct-list__value').last() },
  { id: '4-status-page', path: '/status.html', who: 'anon', at: (g) => g.locator('.pill-ok').first() },
];
for (const x of args.only === 'print' ? [] : SHOTS) for (const w of [390, 1280]) {
  const c = await b.newContext({ viewport: { width: w, height: 900 }, deviceScaleFactor: 2, reducedMotion: 'reduce', timezoneId: 'UTC' });
  const g = await c.newPage();
  try {
    await proof.prepare(g, { who: x.who, seed: [], server: 'e2e' }, st, x.id);
    await g.goto(`http://127.0.0.1:${s.address().port}${x.path}`); await proof.settle(g); if (x.act) await x.act(g);
    const el = x.at(g); await el.evaluate((e) => e.scrollIntoView({ block: 'center' })); await g.waitForTimeout(500);
    const r = await el.boundingBox();
    const W = Math.min(w, 1000); const X = Math.max(0, Math.min(w - W, r.x + r.width / 2 - W / 2)); const H = 300;
    await g.screenshot({ path: join(args.out, `${x.id}-${w}-${args.tag}.png`), clip: { x: X, y: Math.max(0, r.y - H / 2), width: W, height: H } });
  } catch (e) { console.log(x.id, w, String(e.message).split('\n')[0]); }
  await c.close();
}
if (args.print) {
  const c = await b.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true }); const g = await c.newPage();
  const m = await import(pathToFileURL(join(process.cwd(), 'scripts/generate-landing-fixture.mjs')).href);
  const city = JSON.parse(JSON.stringify(m.birthOnTheButtonsRoad(m.forgeConfigFor('city'), 'ink-1')));
  proof.AUTH.free.role = 'developer';
  await proof.prepare(g, { who: 'free', seed: ['save'], server: 'e2e' }, city, 'print');
  await g.goto(`http://127.0.0.1:${s.address().port}/settlements/proof-save-1`); await proof.settle(g);
  await g.getByRole('button', { name: /Export dossier/i }).first().click();
  const [d] = await Promise.all([g.waitForEvent('download', { timeout: 90000 }), g.getByRole('button', { name: /^Export (Draft|Canon|Timeline)/ }).first().click()]);
  await d.saveAs(join(args.out, `print-${args.tag}.pdf`)); await c.close();
}
await b.close(); s.close();
