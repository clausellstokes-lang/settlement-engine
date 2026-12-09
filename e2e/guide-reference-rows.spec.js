import { expect, test } from '@playwright/test';

/**
 * e2e/guide-reference-rows.spec.js: THE GUIDE'S EIGHT REFERENCE ROWS, IN A BROWSER (/about/guide, the Reference
 * part, components/HowToUse.jsx `CompendiumLink`, styles/guidePage.css `.sg-roll.guide-links`).
 *
 * GUARANTEED:
 *   1. ON HOVER THE LINE KEEPS ITS INK. At 1440, for each row, with the pointer on the label: the line's ink is its
 *      ink at rest, and the label takes the links' hover ink (the grammar's `--oc-ink-deepest`), as on the join
 *      4945e4495. Red on 8452b906b (the line darkened with the label).
 *   2. A PRESS ANYWHERE ON A ROW GOES TO ITS ADDRESS. At 1440 and at 390 (a phone), for each of the eight rows, a
 *      real click at each of six points of the row a person can press: its four corners 2 px inside the row's box
 *      and its hairlines (top left, top right, bottom left, bottom right), its middle, and the gap between the label
 *      and its line; each, on a freshly opened page, lands on `/compendium?tab=<key>`, the row's own key.
 *      Red on the join 4945e4495 (the link was the label alone, the line beside it), red when the link is laid
 *      inline (the plant P8: `display: inline` on `.sg .sg-roll.guide-links a`), which a test without layout cannot
 *      see, and red when a strip of one row (its bottom) is the item's and not the link's, or an unseen layer lies
 *      over part of one row (SITE-PAGE GUIDE 7: the second reader's two plants, green under the two-point guard).
 *
 * The eight keys and their order are the Reference's own (tests/components/guideGrammar.test.jsx, arm 5, holds the
 * names); this file holds what only a browser can: where a press lands and what a pointer changes.
 */

test.skip(({ browserName }) => browserName !== 'chromium', 'Chromium: the rows are laid out by the stylesheet alone');

const SPOTS = ['top left corner', 'top right corner', 'bottom left corner', 'bottom right corner', 'middle', 'gap'];
const KEYS = ['tiers', 'economy', 'power', 'arcane', 'living', 'stress', 'neighbour', 'institutions'];
const ROW = (key) => `#reference a[href="/compendium?tab=${key}"]`;
const DEEPEST = 'rgb(27, 20, 8)'; // --oc-ink-deepest, #1B1408 (styles/organicVars.css)

async function open(page) {
  await page.goto('/about/guide');
  await page.waitForFunction(() => !document.querySelector('[data-sf-route-loading]'));
  await expect(page.locator('#reference a[href^="/compendium?tab="]')).toHaveCount(8, { timeout: 20_000 });
  await page.evaluate(() => document.fonts.ready);
}

test.describe('on hover at 1440', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('guarantee 1, each row: with the pointer on the label, the label takes the hover ink and the line keeps its ink', async ({ page }) => {
    await open(page);
    for (const key of KEYS) {
      const where = await page.locator(ROW(key)).evaluate((link) => {
        link.scrollIntoView({ block: 'center' });
        const r = (link.querySelector('span') || link).getClientRects()[0];
        return [r.left + Math.min(r.width / 2, 20), r.top + r.height / 2];
      });
      const ink = () => page.locator(ROW(key)).evaluate((link) => {
        const line = link.closest('li').querySelector('.guide-after');
        return { label: getComputedStyle(link.querySelector('span') || link).color, line: getComputedStyle(line).color };
      });
      await page.mouse.move(1, 1);
      const rest = await ink();
      await page.mouse.move(where[0], where[1]);
      await expect.poll(async () => (await ink()).label, `${key}: the label's hover ink`).toBe(DEEPEST);
      expect((await ink()).line, `${key}: the line keeps its ink on hover`).toBe(rest.line);
    }
  });
});

/**
 * The points a press is tried at, in the page's own coordinates, once the row is scrolled to the middle and has
 * stopped moving (two readings 150 ms apart equal: a late layout shift once moved a press onto the row above).
 */
async function points(page, key) {
  const link = page.locator(ROW(key));
  await link.evaluate((a) => a.scrollIntoView({ block: 'center' }));
  let last = '';
  for (let i = 0; i < 20; i++) {
    await page.waitForTimeout(150);
    const now = await link.evaluate((a) => JSON.stringify(a.closest('li').getBoundingClientRect()));
    if (now === last) break;
    last = now;
  }
  return link.evaluate((link) => {
    const row = link.closest('li');
    const line = row.querySelector('.guide-after');
    const labelEl = link.querySelector('span') || link;
    const label = labelEl.getClientRects()[0];
    const first = line.getClientRects()[0];
    const o = row.getBoundingClientRect();
    const cs = getComputedStyle(row);
    const top = o.top + (parseFloat(cs.borderTopWidth) || 0);
    const bottom = o.bottom - (parseFloat(cs.borderBottomWidth) || 0);
    return {
      'top left corner': [o.left + 2, top + 2],
      'top right corner': [o.right - 2, top + 2],
      'bottom left corner': [o.left + 2, bottom - 2],
      'bottom right corner': [o.right - 2, bottom - 2],
      middle: [(o.left + o.right) / 2, (top + bottom) / 2],
      gap: [(label.right + first.left) / 2, label.top + label.height / 2],
    };
  });
}

for (const [width, height, phone] of [[1440, 900, false], [390, 844, true]]) {
  test.describe(`at ${width}`, () => {
    test.use({ viewport: { width, height }, isMobile: phone, hasTouch: phone });

    for (const key of KEYS) {
      test(`guarantee 2, the ${key} row: a click at each corner, the middle and the gap each reach its address`, async ({ page }) => {
        test.setTimeout(90_000);
        for (const spot of SPOTS) {
          await open(page);
          const pt = await points(page, key);
          const onRow = await page.locator(ROW(key)).evaluate((a, [x, y]) => document.elementFromPoint(x, y)?.closest('li') === a.closest('li'), pt[spot]);
          expect(onRow, `${key}: the ${spot} point is on this row`).toBe(true);
          await page.mouse.click(pt[spot][0], pt[spot][1]);
          await expect.soft(page, `${key}, a click at the ${spot}`).toHaveURL(new RegExp(`/compendium\\?tab=${key}$`), { timeout: 10_000 });
        }
      });
    }
  });
}
