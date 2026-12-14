// Where does the strip of the three constraint panels hold while its list scrolls? (SITE-PAGE CREATE J, 2026-12-09,
// the chair's ruling on I's note "the strip is no longer sticky".) On a proof tool build of a tree, Create Advanced at
// 1440 x 900, for each fold (Institutions, Available Services, Trade Dynamics): the fold opened, Expand All pressed;
// the strip found (the element holding the button "Force All" that is a child of the fold's body or of the panel); its
// nearest ancestor that clips or scrolls (overflow not visible); then the PAGE scrolled from the fold's head at the
// window's top to the fold's end in 60 px steps, and at each step the strip's top in the window beside where it would
// lie unstuck (its offset under the fold's head, measured at rest). Every scroller INSIDE the fold that holds rows is
// also scrolled through (it is no ancestor of the strip, or it is, and then the same measure). Out: JSON lines.
// node measureStrip.mjs <work> <out.json>
import { createServer } from 'node:http';
import { createReadStream, existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { createRequire } from 'node:module';
const REPO = '/home/user/settlement-engine';
const PP = await import(join(REPO, 'e2e/support/pageProof.js'));
const { PAGES } = await import(join(REPO, 'docs/chair/2026-12-08/seventeenth/rebuild-guard/tools/pages.mjs'));
const [work, outFile] = process.argv.slice(2);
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
const result = { tree: info.tree, folds: [] };
for (const title of ['Institutions', 'Available Services', 'Trade Dynamics']) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, locale: 'en-GB', timezoneId: 'UTC', reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await PP.prepare(page, p, st, 'create-advanced@1440');
  await page.goto(srv.url + p.path, { waitUntil: 'load', timeout: 45000 });
  await PP.settle(page); await PP.ACTIONS[p.action](page); await PP.settle(page);
  await PP.loadEverything(page); await PP.settle(page); await PP.bringToRest(page); await PP.settle(page);
  await page.evaluate((t) => {
    window.__head = [...document.querySelectorAll('button[aria-expanded]')].find((b) => b.textContent.includes(t));
    window.__head.click();
  }, title);
  await PP.settle(page);
  await page.evaluate(() => { const b = [...window.__head.parentElement.querySelectorAll('button')].find((x) => x.textContent === 'Expand All'); if (b) b.click(); });
  await PP.settle(page);
  const r = await page.evaluate(async () => {
    const head = window.__head; const fold = head.parentElement;
    const force = [...fold.querySelectorAll('button')].find((x) => x.textContent === 'Force All');
    let strip = force; while (strip && strip.parentElement && !strip.querySelector('input')) strip = strip.parentElement;
    for (let a = strip; a && a !== fold; a = a.parentElement) if (getComputedStyle(a).position === 'sticky') { strip = a; break; } // the sticky line, where one is
    const cs = getComputedStyle(strip);
    const clips = []; for (let a = strip.parentElement; a && a !== document.documentElement; a = a.parentElement) { const c = getComputedStyle(a); if (c.overflowX !== 'visible' || c.overflowY !== 'visible') clips.push({ tag: a.tagName, cls: a.className.toString().slice(0, 60), overflow: `${c.overflowX}/${c.overflowY}`, scrolls: a.scrollHeight > a.clientHeight + 1, isFold: a === fold }); }
    const hdr = document.querySelector('header'); const hdrBottom = hdr ? Math.round(hdr.getBoundingClientRect().bottom) : 0;
    const frame = () => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)));
    window.scrollBy(0, head.getBoundingClientRect().top - 40); await frame();
    const rest = strip.getBoundingClientRect().top - head.getBoundingClientRect().bottom;
    const steps = []; const end = fold.getBoundingClientRect().bottom + window.scrollY;
    for (let i = 0; i < 400; i += 1) {
      const s = strip.getBoundingClientRect(); const h = head.getBoundingClientRect();
      steps.push({ y: Math.round(window.scrollY), stripTop: Math.round(s.top), unstuck: Math.round(h.bottom + rest), held: Math.abs(s.top - (h.bottom + rest)) > 1 });
      if (window.scrollY + 120 > end || window.scrollY + innerHeight >= document.documentElement.scrollHeight) break;
      window.scrollBy(0, 60); await frame();
    }
    // the scrollers inside the fold that hold rows (Trade's two lists; any other): scrolled to their end
    const inner = [...fold.querySelectorAll('*')].filter((e) => { const c = getComputedStyle(e); return /(auto|scroll)/.test(c.overflowY) && e.scrollHeight > e.clientHeight + 1; });
    window.scrollBy(0, head.getBoundingClientRect().top - 40); await frame();
    const innerSteps = [];
    for (const e of inner) { const before = Math.round(strip.getBoundingClientRect().top); e.scrollTop = e.scrollHeight; await frame(); innerSteps.push({ scroller: `${e.tagName}.${e.className.toString().slice(0, 40)} ${e.clientHeight}/${e.scrollHeight}`, containsStrip: e.contains(strip), stripTopBefore: before, stripTopAfter: Math.round(strip.getBoundingClientRect().top) }); e.scrollTop = 0; }
    return { position: cs.position, top: cs.top, zIndex: cs.zIndex, stripTag: `${strip.tagName}.${strip.className.toString().slice(0, 40)}`, hdrBottom, rest: Math.round(rest), clips, held: steps.filter((s) => s.held).length, steps: steps.length, first: steps[0], last: steps[steps.length - 1], heldSteps: steps.filter((s) => s.held).slice(0, 5), innerSteps };
  });
  result.folds.push({ title, ...r });
  console.log(title, JSON.stringify({ position: r.position, top: r.top, clips: r.clips, held: r.held, steps: r.steps, innerSteps: r.innerSteps }));
  await ctx.close();
}
writeFileSync(outFile, JSON.stringify(result, null, 1));
await browser.close(); await srv.close();
