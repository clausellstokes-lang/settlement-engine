// R7: the desk, 1440x900, base beside tip: the tab's computed drawing at rest, on hover, on
// keyboard focus, tucked, beside the grown log; the first-open composer and the grown log.
const { URLS, browser, context, settle, frames } = require('./pd-lib.cjs');
const PROPS = ['position', 'top', 'left', 'right', 'bottom', 'width', 'height', 'translate', 'transform', 'visibility', 'opacity', 'display', 'padding', 'margin', 'background-color', 'color', 'border', 'border-radius', 'z-index', 'pointer-events', 'font-size', 'line-height', 'box-shadow', 'min-height', 'min-width', 'overflow', 'cursor'];

function read(props) {
  const pick = (el) => { if (!el) return null; const cs = getComputedStyle(el); const r = el.getBoundingClientRect(); return { box: [r.left, r.top, r.width, r.height].map((v) => Math.round(v * 10) / 10), ...Object.fromEntries(props.map((p) => [p, cs.getPropertyValue(p)])) }; };
  const tab = document.querySelector('.sf-door-tab');
  const d = document.querySelector('.sf-door-panel');
  return {
    tabClass: tab && tab.className, tab: pick(tab), label: pick(tab && tab.querySelector('.sf-door-label')),
    chat: d ? { cls: d.className, box: pick(d).box, buttons: [...d.querySelectorAll('button')].map((b) => b.getAttribute('aria-label')), boxes: [...d.querySelectorAll('button, textarea')].map((b) => pick(b).box) } : null,
    active: document.activeElement && (document.activeElement.getAttribute('aria-label') || document.activeElement.tagName),
  };
}

(async () => {
  const b = await browser();
  const res = {};
  for (const tree of ['base', 'tip']) {
    const ctx = await context(b, { w: 1440, h: 900, phone: false, signedIn: true });
    const page = await ctx.newPage();
    await page.goto(URLS[tree] + '/create'); await settle(page);
    const r = {};
    r.rest = await page.evaluate(read, PROPS);
    const tab = page.getByRole('button', { name: 'Ask the Surveyor', exact: true });
    await tab.hover(); await page.waitForTimeout(400); r.hover = await page.evaluate(read, PROPS);
    await page.mouse.move(900, 600); await page.waitForTimeout(400);
    await page.evaluate(() => document.activeElement && document.activeElement.blur());
    for (let i = 0; i < 80; i += 1) {
      await page.keyboard.press('Tab');
      if (await page.evaluate(() => document.activeElement && document.activeElement.classList.contains('sf-door-tab'))) break;
    }
    await page.waitForTimeout(400); r.focus = await page.evaluate(read, PROPS);
    await page.keyboard.press('Enter'); await page.waitForTimeout(500); await frames(page);
    r.tucked = await page.evaluate(read, PROPS);
    await page.locator('.sf-door-panel textarea').first().fill('why is bread so expensive here?');
    await page.keyboard.press('Enter');
    await page.locator('.sf-door-panel--chat').first().waitFor({ timeout: 10000 }).catch(() => {});
    await page.waitForTimeout(800); await page.mouse.move(900, 600); await page.waitForTimeout(400);
    r.grown = await page.evaluate(read, PROPS);
    res[tree] = r;
    await ctx.close();
  }
  for (const k of ['rest', 'hover', 'focus', 'tucked', 'grown']) {
    const a = JSON.stringify(res.base[k]); const c = JSON.stringify(res.tip[k]);
    console.log(JSON.stringify({ state: k, equal: a === c, base: a === c ? undefined : res.base[k], tip: res.tip[k] }));
  }
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
