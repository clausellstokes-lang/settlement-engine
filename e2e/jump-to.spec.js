/**
 * e2e/jump-to.spec.js: THE ROW "JUMP TO", PRESSED (components/nav/JumpTo.jsx; the owner, 2026-12-25: "at the top of every page there should be
 * a thematically appropriate jump to menu for each section ... they should be buttons and appropriately spaced out").
 *
 * On every page that has sections (the pages of running text, and the Compendium's with a row), at 320, 768, 1440 and 3440:
 *   1. the row stands once, near the page's head, and the page does not scroll sideways, folded or open;
 *   2. no two buttons touch, each is on the paper whole, and on a phone each is 44 px high;
 *   3. EVERY link lands: the address takes its hash, and the section's heading stands in the window, under the site's bar, with nothing over it.
 * Then, on one page of each kind (an id on the section, an id on the heading): the keyboard goes on from the section it was led to, and Back
 * returns to the row. The words and their order are held by tests/components/jumpTo.test.jsx.
 */
import { test, expect } from '@playwright/test';

const PAGES = ['/terms', '/refunds', '/privacy', '/about/what-this-is', '/about/guide', '/roadmap', '/compendium/a-z', '/compendium/economy',
  '/compendium/institutions', '/compendium/living-world', '/compendium/magic-and-religion', '/compendium/powers', '/compendium/stress'];
const WIDTHS = [[320, 568], [768, 1024], [1440, 900], [3440, 1440]];

async function open(page, path) {
  await page.goto(path);
  await page.locator('nav.sg-jump').waitFor({ timeout: 60_000 });
  await page.evaluate(() => document.fonts.ready);
}

/** In the page: the row unfolded, and what is wrong with its place, its buttons and the page's width. */
function readRow() {
  const faults = [];
  const sideways = (when) => { const w = document.documentElement.scrollWidth; if (w > window.innerWidth) faults.push(`scrolls sideways ${when}: ${w}`); };
  const rows = document.querySelectorAll('nav.sg-jump');
  if (rows.length !== 1) faults.push(`${rows.length} rows`);
  sideways('at rest');
  const fold = rows[0].querySelector('details');
  if (fold) fold.open = true;
  sideways('with the row open');
  const phone = window.innerWidth <= 600;
  const paper = document.querySelector('.sg-sheet').getBoundingClientRect();
  const boxes = [...rows[0].querySelectorAll('a')].map((a) => ({ t: a.textContent, r: a.getBoundingClientRect() }));
  boxes.forEach(({ t, r }, i) => {
    if (r.left < paper.left || r.right > paper.right) faults.push(`"${t}" leaves the paper`);
    if (phone && r.height < 44) faults.push(`"${t}" is ${r.height} px high`);
    for (const o of boxes.slice(i + 1)) if (r.left < o.r.right && o.r.left < r.right && r.top < o.r.bottom && o.r.top < r.bottom) faults.push(`"${t}" touches "${o.t}"`);
  });
  return { faults, links: boxes.length };
}

/** In the page: each link pressed in turn, and the ones that do not land. */
async function pressAll() {
  const faults = [];
  const bar = document.querySelector('header').getBoundingClientRect().height;
  for (const a of document.querySelectorAll('nav.sg-jump a')) {
    const id = a.getAttribute('href').slice(1);
    a.click();
    await new Promise((done) => { requestAnimationFrame(() => requestAnimationFrame(done)); });
    if (window.location.hash !== `#${id}`) faults.push(`#${id}: the address says "${window.location.hash}"`);
    const at = document.getElementById(id);
    // About's first section opens the page and has no heading of its own: its first words stand for it
    const head = !at ? null : at.matches('h2') ? at : at.querySelector('h2') || at.querySelector('p, svg');
    if (!head) { faults.push(`#${id}: nothing stands there`); continue; }
    const r = head.getBoundingClientRect();
    if (r.top < bar || r.bottom > window.innerHeight) { faults.push(`#${id}: its heading stands at ${Math.round(r.top)}`); continue; }
    const over = document.elementFromPoint(r.left + Math.min(12, r.width / 2), r.top + r.height / 2);
    if (!over || !(head.contains(over) || over.contains(head))) faults.push(`#${id}: under ${over?.tagName}.${over?.getAttribute('class')}`);
  }
  return faults;
}

test.describe('"Jump to", pressed', () => {
  test.beforeEach(({ page: _page }, testInfo) => { test.skip(testInfo.project.name === 'mobile-safari', 'the width is set by the case'); });

  for (const [width, height] of WIDTHS) {
    for (const path of PAGES) {
      test(`${path} at ${width}: the row stands, every link lands, nothing scrolls sideways`, async ({ page }) => {
        test.setTimeout(90_000);
        await page.setViewportSize({ width, height });
        await open(page, path);
        const row = await page.evaluate(readRow);
        expect(row.faults).toEqual([]);
        expect(row.links).toBeGreaterThan(1);
        expect(await page.evaluate(pressAll)).toEqual([]);
      });
    }
  }

  for (const [path, width] of [['/about/guide', 1440], ['/privacy', 1440], ['/roadmap', 390], ['/privacy', 390]]) {
    test(`${path} at ${width}: the keyboard goes on from the section, and Back returns to the row`, async ({ page }) => {
      test.setTimeout(90_000);
      await page.setViewportSize({ width, height: 844 });
      await open(page, path);
      const fold = page.locator('nav.sg-jump summary');
      if (await fold.count()) { await fold.focus(); await page.keyboard.press('Enter'); }
      const link = page.locator('nav.sg-jump a').nth(2);
      const id = (await link.getAttribute('href')).slice(1);
      await link.focus();
      const before = await page.evaluate(() => window.scrollY);
      await page.keyboard.press('Enter');
      await expect(page).toHaveURL(new RegExp(`${path}#${id}$`));
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(before + 100);
      await page.keyboard.press('Tab');
      expect(await page.evaluate((at) => {
        const next = document.activeElement;
        return next !== document.body && !next.closest('nav.sg-jump')
          && Boolean(document.getElementById(at).compareDocumentPosition(next) & Node.DOCUMENT_POSITION_FOLLOWING);
      }, id), 'the next stop stands after the heading').toBe(true);
      await page.goBack();
      await expect(page).toHaveURL(new RegExp(`${path}$`));
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(before);
    });
  }
});
