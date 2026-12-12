/** link.mjs (LOOK LEDGER PICTURES 1): a name that is a link ("Go to ..." in the Shadow economy, Economics, owner's page,
 * town A) at rest, under the pointer, and holding the keyboard's focus (reached by Tab from the control before it), at
 * 1440 and 390, scale 2; with its drawn style read from the page. Appends to <out>/spec.json and figures.json.
 *   node link.mjs <out> */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium, serveAll, openTab, WIDTHS, S } from './ledgerApp.mjs';
const OUT = process.argv[2]; const P = join(OUT, '_panes');
const spec = JSON.parse(readFileSync(join(OUT, 'spec.json'))); const figures = JSON.parse(readFileSync(join(OUT, 'figures.json')));
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const servers = await serveAll();
const st = JSON.parse(readFileSync(join(S, 'town.json'), 'utf8')); const rows = [];
for (const w of ['desk', 'phone']) {
  const pane = { rest: {}, hover: {}, focus: {} };
  for (const side of ['live', 'twin']) {
    const { page, context } = await openTab(browser, servers, side, 'owner', WIDTHS[w], { dsf: 2, tab: 'Economics', st });
    const link = page.locator('[role=tabpanel] button', { hasText: /Underground network/ }).first();
    await link.scrollIntoViewIfNeeded(); await page.evaluate(() => scrollBy(0, -200));
    const read = () => link.evaluate((e) => { const cs = getComputedStyle(e); const inner = e.querySelector('*') ? getComputedStyle(e.querySelector('*')) : cs; return { text: e.textContent.trim(), colour: cs.color, weight: cs.fontWeight, family: cs.fontFamily.split(',')[0], size: cs.fontSize, underline: `${cs.textDecorationLine} ${cs.textDecorationThickness} ${cs.textDecorationColor}`, innerUnderline: `${inner.textDecorationLine} ${inner.textDecorationColor}`, background: cs.backgroundColor, outline: `${cs.outlineStyle} ${cs.outlineWidth} ${cs.outlineColor}` }; });
    await page.evaluate(() => { for (const e of document.querySelectorAll('body *')) { const p = getComputedStyle(e).position; if (p === 'fixed' || p === 'sticky') e.style.visibility = 'hidden'; } });
    const b = await link.boundingBox(); const vpw = page.viewportSize().width;
    const clip = { x: Math.max(0, b.x - 120), y: Math.max(0, b.y - 40) + await page.evaluate(() => scrollY), width: Math.min(vpw - Math.max(0, b.x - 120), b.width + 240), height: b.height + 80 };
    figures[`link-${w}-${side}`] = { rest: await read() }; pane.rest[side] = join(P, `link-${w}-${side}-rest.png`); await page.screenshot({ path: pane.rest[side], clip, fullPage: true });
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.waitForTimeout(250);
    figures[`link-${w}-${side}`].hover = await read(); pane.hover[side] = join(P, `link-${w}-${side}-hover.png`); await page.screenshot({ path: pane.hover[side], clip, fullPage: true });
    await page.mouse.move(0, 0); await page.locator('[role=tabpanel] summary, [role=tabpanel] button[aria-expanded]').filter({ hasText: /Shadow/ }).first().focus(); await page.keyboard.press('Tab'); await page.waitForTimeout(250);
    figures[`link-${w}-${side}`].focus = { ...(await read()), focused: await link.evaluate((e) => document.activeElement === e) }; pane.focus[side] = join(P, `link-${w}-${side}-focus.png`); await page.screenshot({ path: pane.focus[side], clip, fullPage: true });
    await context.close();
  }
  for (const k of ['rest', 'hover', 'focus']) rows.push({ title: `${WIDTHS[w].width} x ${WIDTHS[w].height}: ${{ rest: 'at rest', hover: 'under the pointer', focus: "holding the keyboard's focus (one Tab from the head before it)" }[k]}`, live: pane[k].live, twin: pane[k].twin });
}
spec.push({ out: join(OUT, '18-cut-link-states.png'), title: 'Economics, town A, owner\'s page: a name that is a link ("Underground network", in the Shadow economy); its drawn style is in figures.json', rows, scale: 2 });
writeFileSync(join(OUT, 'spec.json'), JSON.stringify(spec, null, 1)); writeFileSync(join(OUT, 'figures.json'), JSON.stringify(figures, null, 1));
await servers.close(); await browser.close(); console.log('ok');
