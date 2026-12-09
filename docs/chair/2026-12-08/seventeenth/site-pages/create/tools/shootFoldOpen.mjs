// Pictures of one constraint fold of Create Advanced OPENED, at a desk (SITE-PAGE CREATE J, 2026-12-09):
// shootAdvancedWhole.mjs's opening of the page, then the fold named <title> opened by its head, Expand All pressed
// where the strip has it, the first row that prints "○ Allow" clicked twice (allow > force > exclude) and the second
// once (allow > force), so a forced and an excluded row both show; the fold's head scrolled to just under the site's
// header, the search strip in view. node shootFoldOpen.mjs <work> <out> <label> <title> [<height>]
import { createServer } from 'node:http';
import { createReadStream, existsSync, readFileSync, statSync, mkdirSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { createRequire } from 'node:module';
const REPO = '/home/user/settlement-engine';
const PP = await import(join(REPO, 'e2e/support/pageProof.js'));
const { PAGES } = await import(join(REPO, 'docs/chair/2026-12-08/seventeenth/rebuild-guard/tools/pages.mjs'));
const [work, out, label, title, height] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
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
const w = 1440; const h = +(height || 900);
const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, locale: 'en-GB', timezoneId: 'UTC', reducedMotion: 'reduce' });
const page = await ctx.newPage();
await PP.prepare(page, p, st, `create-advanced@${w}`);
await page.goto(srv.url + p.path, { waitUntil: 'load', timeout: 45000 });
await PP.settle(page); await PP.ACTIONS[p.action](page); await PP.settle(page);
await PP.loadEverything(page); await PP.settle(page); await PP.bringToRest(page); await PP.settle(page);
const FOLD = (t) => { const head = [...document.querySelectorAll('button[aria-expanded]')].find((b) => b.textContent.includes(t)); return head; };
await page.evaluate(([fs, t]) => { const head = new Function(`return (${fs})`)()(t); head.scrollIntoView({ block: 'center' }); head.click(); }, [FOLD.toString(), title]);
await PP.settle(page);
const acts = await page.evaluate(([fs, t]) => {
  const head = new Function(`return (${fs})`)()(t); const fold = head.parentElement; const log = [];
  const expand = [...fold.querySelectorAll('button')].find((b) => b.textContent === 'Expand All'); if (expand) { expand.click(); log.push('Expand All'); }
  return log;
}, [FOLD.toString(), title]);
await PP.settle(page);
// one click a step, the page settled between (React reads a row's state at each click)
const rowsNow = async () => page.evaluate(([fs, t]) => [...new Function(`return (${fs})`)()(t).parentElement.querySelectorAll('[role="button"]')].map((r) => r.textContent), [FOLD.toString(), title]);
const allowed = (await rowsNow()).filter((x) => /○ Allow$/.test(x)).map((x) => x.replace(/○ Allow$/, ''));
const click = async (name) => { await page.evaluate(([fs, t, n]) => { const r = [...new Function(`return (${fs})`)()(t).parentElement.querySelectorAll('[role="button"]')].find((x) => x.textContent.startsWith(n)); r.click(); }, [FOLD.toString(), title, name]); await PP.settle(page); };
await click(allowed[0]); await click(allowed[0]); await click(allowed[1]);
acts.push(`excluded: ${allowed[0]}`, `forced: ${allowed[1]}`);
acts.push(...(await rowsNow()).filter((x) => x.startsWith(allowed[0]) || x.startsWith(allowed[1])));
const top = await page.evaluate(([fs, t]) => {
  const head = new Function(`return (${fs})`)()(t); const hdr = document.querySelector('header'); const below = hdr ? hdr.getBoundingClientRect().bottom : 0;
  window.scrollBy(0, head.getBoundingClientRect().top - below - 16); return Math.round(window.scrollY);
}, [FOLD.toString(), title]);
await PP.settle(page);
const file = join(out, `${label}-${w}-${title.toLowerCase().replace(/[^a-z]+/g, '-')}-open.jpg`);
await page.screenshot({ path: file, type: 'jpeg', quality: 72, animations: 'disabled', caret: 'hide' });
console.log(label, title, 'scrollY', top, 'acts', JSON.stringify(acts), file);
await ctx.close(); await browser.close(); await srv.close();
