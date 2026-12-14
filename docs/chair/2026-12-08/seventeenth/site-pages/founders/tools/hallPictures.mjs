#!/usr/bin/env node
// hallPictures.mjs: the owner's pictures of the Founders' Hall, base beside tip (SITE-PAGE FOUNDERS 2; the chair's
// ruling on the Hall, PICTURES: at most fourteen files).
//
//   node hallPictures.mjs --base <proof work dir of the base> --tip <proof work dir of the tip> --out <dir>
//
// It serves each tree's CONFIGURED build (the proof tool's `build` makes it: Supabase pointed at the mock host
// mock.supabase.co, so the Hall asks the server for its chairs) and answers that one call by a ROUTE STUB:
//   today: the call fails (as the deployed site answers while the chair projection is undeployed), so the Hall prints
//          no count and no list, as a visitor sees it now;
//   held:  the call answers a fixture of three held chairs (the tests' own: I Ada, IV Brannoc a Developer, IX unnamed).
// Every other request off this machine is refused. For each width (1440 x 900 at dsf 1; 390 x 844 at dsf 2) and each
// build: the top of the Hall today; the held roll (scrolled so the counter line stands under the header); and Seat
// IV's drawer open. Plus ONE picture at 1440 of the tip, today, with the dark alternative MOUNTED by an override
// stylesheet injected here (the sheet and its text in the Hall's dark ground, FIELD_INK): never in the product.
// A viewport each, never a whole page; JPEG at quality 70; motion reduced; fonts awaited.
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';

const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const work = { base: resolve(arg('base')), tip: resolve(arg('tip')) };
const out = resolve(arg('out'));

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.woff2': 'font/woff2', '.json': 'application/json', '.ico': 'image/x-icon' };
function serve(dist) {
  const server = createServer((req, res) => {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let f = join(dist, path);
    if (!existsSync(f) || statSync(f).isDirectory()) f = existsSync(join(f, 'index.html')) ? join(f, 'index.html') : join(dist, 'index.html');
    res.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream' });
    res.end(readFileSync(f));
  });
  return new Promise((ok) => server.listen(0, '127.0.0.1', () => ok({ url: `http://127.0.0.1:${server.address().port}`, server })));
}

const HELD = [
  { chair_number: 1, display_name: 'Ada', seated_at: '2026-03-01T00:00:00Z', bio: 'Mapped the first river delta.' },
  { chair_number: 4, display_name: 'Brannoc', role: 'developer', seated_at: '2026-04-01T00:00:00Z', bio: 'Keeps small towns and long winters.' },
  { chair_number: 9, seated_at: '2026-05-01T00:00:00Z' },
];

// THE DARK ALTERNATIVE, mounted for one picture only: the tip's paper sheet and its text in the Hall's dark ground
// (FIELD_INK, src/design/organic/ink.js: ground #211B12, ink #ECE0C6, body #D8C8A8, secondary #C0AE8A, hairline
// #5A4E38; the ceremonial gold-500 #C9A24C for the rubric voices). Never committed to the product.
const DARK = `.sg.sg-hall .sg-sheet { background: #211B12; color: #D8C8A8;
  --oc-ink-deepest: #ECE0C6; --oc-ink-strong: #ECE0C6; --oc-ink-body: #D8C8A8; --oc-ink-secondary: #C0AE8A;
  --oc-ink-hairline: #5A4E38; --oc-rubric: #C9A24C; }
.sg.sg-hall .sg-sheet h1, .sg.sg-hall .sg-sheet h2 { color: #ECE0C6; }
.sg.sg-hall .sg-sheet .sg-kicker, .sg.sg-hall .sg-sheet h2 { color: #C9A24C; }
.sg.sg-hall .sg-btn--main { color: #211B12; }`;

const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const servers = { base: await serve(join(work.base, 'configured')), tip: await serve(join(work.tip, 'configured')) };

async function shoot(which, w, h, dsf, state, part, { dark = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dsf, reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  await p.route('**/*', (r) => (/^http:\/\/127\.0\.0\.1/.test(r.request().url()) ? r.continue() : r.abort()));
  await p.route('**/rest/v1/rpc/list_founder_chairs_public**', (r) => (state === 'held'
    ? r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(HELD) })
    : r.abort()));
  await p.goto(`${servers[which].url}/founders`, { waitUntil: 'networkidle' });
  await p.evaluate(async () => { await document.fonts.ready; });
  if (dark) await p.addStyleTag({ content: DARK });
  await p.mouse.move(w - 1, h - 1);
  await p.waitForTimeout(500);
  if (state === 'held') {
    await p.waitForFunction(() => [...document.querySelectorAll('[aria-live="polite"]')].some((e) => /chairs held$/.test(e.textContent)));
    await p.evaluate(() => {
      const c = [...document.querySelectorAll('[aria-live="polite"]')].find((e) => /chairs held$/.test(e.textContent));
      window.scrollTo(0, Math.max(0, c.getBoundingClientRect().top + window.scrollY - 140));
    });
    await p.waitForTimeout(300);
    if (part === 'drawer') {
      await p.click('button[aria-label^="Seat IV"]');
      await p.waitForSelector('[role="dialog"]');
      await p.mouse.move(w - 1, h - 1);
      await p.waitForTimeout(400);
    }
  }
  const f = `${out}/hall-${w}-${which}-${part}${dark ? '-dark-alternative' : ''}.jpg`;
  await p.screenshot({ path: f, type: 'jpeg', quality: 70 });
  console.log(f, statSync(f).size);
  await ctx.close();
}

for (const [w, h, dsf] of [[1440, 900, 1], [390, 844, 2]]) {
  for (const which of ['base', 'tip']) {
    await shoot(which, w, h, dsf, 'today', 'today');
    await shoot(which, w, h, dsf, 'held', 'roll');
    await shoot(which, w, h, dsf, 'held', 'drawer');
  }
}
await shoot('tip', 1440, 900, 1, 'today', 'today', { dark: true });
for (const s of Object.values(servers)) s.server.close();
await browser.close();
