// lib/open.mjs: open one route of a served local build the way the sixteenth chair's samples did (grammar/mount.cjs,
// terms/work/run.cjs): 1440 x 900, or 390 x 844 as a phone (isMobile, hasTouch); requests off localhost aborted;
// settled when the route's loading mark is gone and the house faces are loaded. SITE-GROUND 1.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
let pw;
try { pw = require('playwright'); } catch { pw = require('/opt/node-tools/node_modules/playwright'); }
import { existsSync } from 'node:fs';
// The repository pins its own Playwright, whose browser build is not the one installed in these containers: launch
// the installed Chromium by path when it is there (--chromium <path> overrides; the environment's rule).
const CHROMIUM = process.argv.includes('--chromium') ? process.argv[process.argv.indexOf('--chromium') + 1]
  : (existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined);
export const chromium = { launch: (o = {}) => pw.chromium.launch({ ...(CHROMIUM ? { executablePath: CHROMIUM } : {}), ...o }) };

export function args(argv, defaults = {}) {
  const o = { ...defaults };
  for (let i = 0; i < argv.length; i++) {
    const m = /^--([\w-]+)(?:=(.*))?$/.exec(argv[i]);
    if (!m) continue;
    if (m[2] !== undefined) o[m[1]] = m[2];
    else if (argv[i + 1] !== undefined && !argv[i + 1].startsWith('--')) o[m[1]] = argv[++i];
    else o[m[1]] = true;
  }
  return o;
}

export async function openPage(browser, { base = 'http://localhost:4180', route = '/', width = 1440, dsf = 1, media = null } = {}) {
  const phone = +width < 600;
  const ctx = await browser.newContext({ viewport: { width: +width, height: phone ? 844 : 900 }, deviceScaleFactor: +dsf, locale: 'en-GB', isMobile: phone, hasTouch: phone });
  const p = await ctx.newPage();
  const outside = [];
  await p.route(/^https?:\/\/(?!(localhost|127\.0\.0\.1)(:\d+)?\/)/, (r) => { outside.push(r.request().url()); return r.abort(); });
  if (media) await p.emulateMedia({ media });
  await p.goto(base + route, { waitUntil: 'domcontentloaded', timeout: 45000 });
  try { await p.waitForSelector('[data-sf-route-loading]', { state: 'detached', timeout: 15000 }); } catch { /* none shown */ }
  await p.evaluate(async () => {
    for (const f of ['16px Lora', 'bold 16px Lora', 'italic 16px Lora', '16px Nunito', 'bold 16px Nunito', '800 16px Nunito']) { try { await document.fonts.load(f); } catch { /* absent */ } }
    await document.fonts.ready;
  });
  await p.waitForTimeout(1500);
  return { ctx, p, outside };
}

/**
 * Put a page on the wash WITHOUT a build that lists it (part 2's measure of the ground alone): the wrapper takes
 * the class and attributes App.jsx gives a listed view, main loses its inline padding, and the stylesheets are
 * injected as text. Used only to measure; the product does this from the config.
 */
export async function forceWash(p, { name, sheet = 'reading', css = [] }) {
  await p.evaluate(({ name, sheet }) => {
    const w = document.querySelector('.parchment-bg'); w.classList.add('page-wash'); w.setAttribute('data-wash', name); w.setAttribute('data-sheet', sheet);
    const m = document.querySelector('main#main-content'); for (const k of ['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft']) m.style[k] = '';
  }, { name, sheet });
  for (const f of css) await p.addStyleTag({ content: readFileSync(f, 'utf8') });
  await p.waitForTimeout(500);
}
