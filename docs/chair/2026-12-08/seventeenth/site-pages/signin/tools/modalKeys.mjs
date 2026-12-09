#!/usr/bin/env node
/**
 * modalKeys.mjs: THE SIGN-IN POP-UP BY KEYBOARD ALONE (SITE-PAGE SIGNIN 7, unit 1).
 *
 * On a build served from a folder, at 1440 x 900 and 390 x 844, over /create: Tab from the top of the page until the
 * focus stands on the header's "Sign In" (counting the presses), Enter opens the dialog, the focused element inside it
 * is named, Escape is pressed (and where it does nothing, as today, Enter on the focused "Close"), and the focus is
 * named again once the dialog is gone: it must stand on the very "Sign In" it left from. Which key closed it is said.
 * Prints one line a width and exits 0 when, at both widths, the dialog opened by Enter, took the focus, closed by the
 * keyboard and gave the focus back to its trigger; 1 otherwise. --plant blurs the focus after the dialog closes, so the
 * return must FAIL: the negative control. Nothing leaves the machine.
 *
 * RUN: node modalKeys.mjs --dist <configured dist> [--plant]
 */
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.ico': 'image/x-icon' };

function serve(dir) {
  return new Promise((ok) => {
    const s = createServer((req, res) => {
      const p = decodeURIComponent(req.url.split('?')[0]);
      let f = join(dir, p);
      if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
      if (!existsSync(f)) f = join(dir, 'index.html');
      res.writeHead(200, { 'content-type': TYPES[extname(f)] || 'application/octet-stream' });
      createReadStream(f).pipe(res);
    });
    s.listen(0, () => ok(s));
  });
}

const s = await serve(resolve(opt('dist')));
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
let ok = true;
for (const [w, h] of [[1440, 900], [390, 844]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  await ctx.route((u) => !/^https?:\/\/(localhost|127\.0\.0\.1)/.test(u.toString()),
    (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
  const p = await ctx.newPage();
  await p.goto(`http://localhost:${s.address().port}/create`);
  await p.waitForLoadState('networkidle').catch(() => {});
  await p.waitForTimeout(600);
  const here = () => p.evaluate(() => {
    const a = document.activeElement;
    if (!a || a === document.body) return { name: '(the page)', inDialog: false, trigger: false };
    const name = `${a.tagName.toLowerCase()}${a.type && a.tagName === 'INPUT' ? `[${a.type}]` : ''} "${(a.getAttribute('aria-label') || a.innerText || '').replace(/\s+/g, ' ').trim()}"`;
    return { name, inDialog: !!a.closest('[role=dialog]'), trigger: a.dataset.keysTrigger === '1' };
  });
  let presses = 0; let at;
  for (; presses < 80; presses++) {
    at = await p.evaluate(() => {
      const a = document.activeElement;
      const words = (a?.getAttribute('aria-label') || a?.innerText || '').replace(/\s+/g, ' ').trim();
      if (a && a.tagName === 'BUTTON' && /^Sign[\s-]?In$/i.test(words) && !a.closest('[role=dialog]')) { a.dataset.keysTrigger = '1'; return true; }
      return false;
    });
    if (at) break;
    await p.keyboard.press('Tab');
  }
  if (!at) { console.log(`${w}: the header's "Sign In" was not reached in 80 presses of Tab`); ok = false; await ctx.close(); continue; }
  await p.keyboard.press('Enter');
  await p.waitForSelector('[role=dialog]', { timeout: 5000 }).catch(() => {});
  await p.waitForTimeout(500);
  const open = await p.locator('[role=dialog]').count();
  const inside = await here();
  await p.keyboard.press('Escape');
  await p.waitForTimeout(500);
  const byEscape = (await p.locator('[role=dialog]').count()) === 0;
  let how = 'Escape';
  if (!byEscape) {
    // Today the dialog's card stops every key's propagation (its key guard), so an Escape pressed inside never reaches
    // the trap's window listener. The keyboard's other way out is the band's "Close", which holds the focus: Enter.
    how = 'Escape did nothing; Enter on the focused "Close"';
    if ((await here()).name === 'button "Close"') { await p.keyboard.press('Enter'); await p.waitForTimeout(500); }
  }
  if (args.includes('--plant')) await p.evaluate(() => document.activeElement?.blur());
  const closed = (await p.locator('[role=dialog]').count()) === 0;
  const after = await here();
  const pass = open === 1 && inside.inDialog && closed && after.trigger;
  if (!pass) ok = false;
  console.log(`${w}: Tab x ${presses} to the header's "Sign In"; Enter: dialog ${open ? 'open' : 'NOT open'}, focus on ${inside.name}${inside.inDialog ? ' (inside)' : ' (OUTSIDE)'}; closed by ${how}: dialog ${closed ? 'closed' : 'STILL OPEN'}, focus on ${after.name}${after.trigger ? ' (the trigger)' : ' (NOT the trigger)'}: ${pass ? 'PASS' : 'FAIL'}`);
  await ctx.close();
}
await browser.close(); s.close();
process.exit(ok ? 0 : 1);
