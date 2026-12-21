// lib/landing.mjs: open the landing of a served local build, signed out or signed in, the way the measures of
// site-pages/landing want it (SITE-PAGES landing, part 0). Shared by netMeasure.mjs and pageMeasure.mjs.
//
//   - 1440 x 900 or 390 x 844 (isMobile, hasTouch under 600), deviceScaleFactor 1, en-GB;
//   - every request off localhost is aborted and counted;
//   - SIGNED IN without a hosted database: a build with no VITE_SUPABASE_URL runs the mock auth seam
//     (src/lib/auth.js, localStorage `settlement_mock_auth`); the record laid down before any script runs is the
//     free member of the proof tool (e2e/support/pageProof.js AUTH.free, "Wanderer"), as proofPages.mjs does;
//   - scrollThrough: the journey is sized in viewport heights, so the page is walked by REAL screens (innerHeight
//     steps), never by a tall viewport, waiting at each screen so the lazy parts mount (the sample's method,
//     site-look-research/samples/landing/MEASURES.md).
// The browser: lib/open.mjs of site-ground (the installed /opt/pw-browsers/chromium when present; --chromium <path>).
import { chromium, args } from '../../../../site-ground/tools/lib/open.mjs';
import { AUTH } from '../../../../../../../../e2e/support/pageProof.js';

export { chromium, args };

export async function openLanding(browser, { base = 'http://localhost:4181', route = '/', width = 1440, signed = false, beforeGoto = null, waitUntil = 'load' } = {}) {
  const phone = +width < 600;
  const ctx = await browser.newContext({ viewport: { width: +width, height: phone ? 844 : 900 }, deviceScaleFactor: 1, locale: 'en-GB', isMobile: phone, hasTouch: phone });
  if (signed) await ctx.addInitScript((rec) => { try { localStorage.setItem('settlement_mock_auth', rec); } catch { /* none */ } }, JSON.stringify(AUTH.free));
  const p = await ctx.newPage();
  const outside = [];
  await p.route(/^https?:\/\/(?!(localhost|127\.0\.0\.1)(:\d+)?\/)/, (r) => { outside.push(r.request().url()); return r.abort(); });
  let extra = null;
  if (beforeGoto) extra = await beforeGoto(ctx, p);
  await p.goto(base + route, { waitUntil, timeout: 60000 });
  return { ctx, p, outside, extra };
}

export async function settleFonts(p) {
  await p.evaluate(async () => {
    for (const f of ['16px Lora', 'bold 16px Lora', 'italic 16px Lora', '16px Nunito', 'bold 16px Nunito', '800 16px Nunito']) { try { await document.fonts.load(f); } catch { /* absent */ } }
    await document.fonts.ready;
  });
}

/** Walk the page by real screens (innerHeight), waiting `dwell` ms at each; call `at(i, y)` at each stop. */
export async function scrollThrough(p, { dwell = 900, at = null, back = true } = {}) {
  const vh = await p.evaluate(() => innerHeight);
  let i = 0; let y = 0;
  for (;;) {
    await p.evaluate((y) => window.scrollTo(0, y), y);
    await p.waitForTimeout(dwell);
    if (at) await at(i, await p.evaluate(() => scrollY));
    const { sy, max } = await p.evaluate(() => ({ sy: scrollY, max: document.documentElement.scrollHeight - innerHeight }));
    if (sy >= max - 1 || i > 60) break;
    i += 1; y = Math.min(y + vh, max);
  }
  if (back) { await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(dwell); }
  return i + 1;
}
