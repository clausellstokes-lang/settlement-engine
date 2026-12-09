// refusalRoom.mjs: THE PAPER FOLLOWS ITS CONTENT WITHOUT SCRIPT (SITE-GROUND 10, the chair's condition 3). On a served
// build, New password at each width: the room under the last thing (paperSize.mjs's measureInPage) before any line of
// refusal shows, after the first (the two fields unequal), after the second (the password too short); /terms whole at
// the same width beside it (the long page's room). Every attribute change on <main>, the painted wrapper and <html>
// during the steps is counted by a MutationObserver set before the first keystroke (0: nothing of a script moved the
// paper). The build's own form answers in the browser (an unconfigured, e2e build: no service is called, no account).
//
// node refusalRoom.mjs --base <url> [--widths 1440,800] [--route /set-new-password] [--ref /terms]   One line a step.
import { chromium, openPage, args } from './lib/open.mjs';
import { measureInPage } from './paperSize.mjs';

const a = args(process.argv.slice(2), { widths: '1440,800', route: '/set-new-password', ref: '/terms' });
const browser = await chromium.launch();
for (const w of a.widths.split(',').map(Number)) {
  { const { ctx, p } = await openPage(browser, { base: a.base, route: a.ref, width: w }); await p.setViewportSize({ width: w, height: 900 });
    const m = await p.evaluate(measureInPage); console.log(`${w}x900 ${a.ref} room=${m.room} last=${m.last} foot=${m.foot}`); await ctx.close(); }
  const { ctx, p } = await openPage(browser, { base: a.base, route: a.route, width: w });
  await p.setViewportSize({ width: w, height: 900 });
  await p.waitForTimeout(300);
  await p.evaluate(() => {
    window.__muts = [];
    const obs = new MutationObserver((l) => l.forEach((r) => window.__muts.push(`${r.target.tagName.toLowerCase()}${r.target.id ? '#' + r.target.id : ''} ${r.attributeName}`)));
    const main = document.querySelector('main#main-content');
    for (const t of [main, main.parentElement, document.documentElement]) obs.observe(t, { attributes: true });
    window.__obs = obs;
  });
  const step = async (label) => { const m = await p.evaluate(measureInPage); const muts = await p.evaluate(() => window.__muts.length);
    const alerts = await p.evaluate(() => [...document.querySelectorAll('main [role="alert"], main .alert, main [class*="alert"]')].map((e) => e.textContent.trim()).filter(Boolean).join(' | '));
    console.log(`${w}x900 ${a.route} ${label}: room=${m.room} last=${m.last} (${m.lastName}) foot=${m.foot} footer=${m.footer} mutations=${muts} refusal="${alerts}"`); };
  await step('before');
  const fields = p.locator('main input[type="password"]');
  console.log(`  fields: ${await fields.count()}; the press: "${(await p.locator('main button:not([aria-label])').last().textContent()).trim()}"`);
  await fields.nth(0).fill('longenough1'); await fields.nth(1).fill('longenough2');
  await p.locator('main button:not([aria-label])').last().click(); await p.waitForTimeout(600);
  await step('after "unequal"');
  await fields.nth(0).fill('abc'); await fields.nth(1).fill('abc');
  await p.locator('main button:not([aria-label])').last().click(); await p.waitForTimeout(600);
  await step('after "too short"');
  console.log(`  mutations seen: ${JSON.stringify(await p.evaluate(() => window.__muts.slice(0, 6)))}`);
  await ctx.close();
}
await browser.close();
