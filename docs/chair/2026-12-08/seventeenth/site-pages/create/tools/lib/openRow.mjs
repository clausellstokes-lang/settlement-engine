// lib/openRow.mjs: SITE-PAGE CREATE E. Open a row of the proof tool's list (rebuild-guard/tools/pages.mjs) on a proof
// tool build (`proofPages.mjs build --work <dir>`) the way `take` opens it (e2e/support/pageProof.js prepare, the
// row's action), for the ground lane's measures copied beside this folder. `a`: { work, id, width, dsf, media }.
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { PAGES } from '../../../../rebuild-guard/tools/pages.mjs';
import { ACTIONS, makeSettlement, prepare, settle } from '../../../../../../../../e2e/support/pageProof.js';
const ROOT = resolve(new URL('.', import.meta.url).pathname, '../../../../../../../..');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.woff2': 'font/woff2' };
function serve(dist) {
  const server = createServer((req, res) => {
    const q = decodeURIComponent(new URL(req.url, 'http://x').pathname); let file = null;
    for (const t of [q, `${q}.html`, join(q, 'index.html')]) { const abs = join(dist, t); if (abs.startsWith(dist) && existsSync(abs) && statSync(abs).isFile()) { file = abs; break; } }
    if (!file) { if (extname(q)) { res.writeHead(404); res.end(); return; } file = join(dist, 'index.html'); }
    res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' }); createReadStream(file).pipe(res);
  });
  return new Promise((ok) => server.listen(0, '127.0.0.1', () => { server.unref(); ok({ url: `http://127.0.0.1:${server.address().port}`, server }); }));
}
export async function openPage(browser, a) {
  const row = PAGES.find((x) => x.id === a.id); if (!row) throw new Error(`no page ${a.id}`);
  const srv = await serve(join(resolve(String(a.work)), row.server));
  const w = +a.width; const ctx = await browser.newContext({ viewport: { width: w, height: w < 600 ? 844 : 900 }, deviceScaleFactor: +a.dsf, locale: 'en-GB', timezoneId: 'UTC', isMobile: w < 600, hasTouch: w < 600 });
  const p = await ctx.newPage();
  if (a.media) await p.emulateMedia({ media: a.media });
  await prepare(p, row, await makeSettlement(ROOT), `${row.id}@${w}`);
  await p.goto(srv.url + row.path, { waitUntil: 'load', timeout: 45000 }); await settle(p);
  if (row.action) { await ACTIONS[row.action](p); await settle(p); }
  await p.waitForTimeout(1500); a.route = row.id;
  return { ctx, p, outside: [] };
}