/**
 * e2e/dossier-uses-the-screen.spec.js: THE DOSSIER USES THE SCREEN IT IS SHOWN ON (the owner's words of 2026-12-25: "the text run the full
 * length of the page unless stopped by a column ... or something already there using that space"; "it should scale with either zoom,
 * screen dimensions, etc so that on any device all of it ... should efficiently and effectively use the space").
 *
 * One saved village, its maker's own page, every page of it, at 390, 768, 1024, 1440, 1920 and 2560 px, and at 200 percent zoom on a laptop
 * (720 by 450 at a scale of 2): no page moves sideways, no text of two lines or more ends short of the paper with nothing beside it
 * (support/paperSpace.js), the bookmark's box stands beside the paper and never over it, and "Jump to" and "Actions", where no box stands, take
 * no row of their own: they are on the line of the search, "Jump to" on every page. Then the size: the same dossier seen nearer on a wide screen, by one number
 * (src/styles/dossierFrame.css): 18 px letters on a desk of 1440, 21 at 2560, and nothing wider than 1480 px at 3440.
 * And an editing page: its lines run on to the paper's end while no name is listed beside them, its right column stands inside the paper.
 *
 * CONTROLS: each page read is the page asked for and holds words; the measure finds a short line where one is made.
 */
import { test, expect } from '@playwright/test';
import { makeSettlement, prepare, settle } from './support/pageProof.js';
import { shortLines } from './support/paperSpace.js';

const SIZES = [
  { name: '390', width: 390, height: 844 }, { name: '768', width: 768, height: 1024 }, { name: '1024', width: 1024, height: 768 },
  { name: '1440', width: 1440, height: 900 }, { name: '1920', width: 1920, height: 1080 }, { name: '2560', width: 2560, height: 1440 },
  { name: '1440 at 200 percent', width: 720, height: 450, scale: 2 },
];
const PAGE = '.lk-page';

let town;
test.beforeAll(async () => { town = await makeSettlement(process.cwd()); });
test.beforeEach(({}, testInfo) => { test.skip(testInfo.project.name !== 'chromium', 'the window is set by each case itself'); });

async function open(page) {
  await prepare(page, { id: 'screen', path: '/settlements/proof-save-1', who: 'free', seed: ['save'], server: 'e2e' }, town, 'screen');
  await page.goto('/settlements/proof-save-1');
  await expect(page.getByRole('searchbox', { name: 'Search this dossier' })).toBeVisible({ timeout: 60_000 });
  await settle(page);
}
/** The page of the tab asked for is drawn, and nothing of it still loads. */
async function drawn(page, name) {
  await page.waitForFunction((asked) => {
    const panel = [...document.querySelectorAll('[role="tabpanel"][id^="sf-panel-"]')].find((p) => p.getBoundingClientRect().height > 0);
    const tab = panel && document.getElementById(panel.getAttribute('aria-labelledby'));
    return !!tab && tab.textContent.trim() === asked && !document.querySelector('.lk-dossier-card [aria-busy="true"]') && panel.innerText.length > 10;
  }, name, { timeout: 20_000 });
  await settle(page);
}
/** How the page lies in the window: its sideways room, the paper, the box, the row's "Jump to" and "Actions" and the search's field. */
const layOut = (page) => page.evaluate(() => {
  const box = (q) => {
    const el = [...document.querySelectorAll(q)].find((e) => e.getBoundingClientRect().height > 0);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width };
  };
  const text = document.querySelector('[role="tabpanel"] .lk-page');
  return {
    sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth, window: document.documentElement.clientWidth,
    paper: box('.lk-dossier-card'), bookmark: box('.lk-dr'), jump: box('.lk-dr-row__more[data-part="sections"] > .lk-dr-row__ctl'), actions: box('.lk-dr-row__more[data-part="actions"] > .lk-dr-row__ctl'), field: box('[role="search"] input'),
    column: box('[role="tabpanel"] .lk-page'), letters: text ? parseFloat(getComputedStyle(text).fontSize) : 0,
  };
});
const names = (page, q) => page.locator(q).evaluateAll((els) => els.map((e) => e.textContent.trim()));

for (const size of SIZES) {
  test.describe(`at ${size.name}`, () => {
    test.use({ viewport: { width: size.width, height: size.height }, deviceScaleFactor: size.scale ?? 1 });
    test('every page: no sideways scroll, no short line, the bookmark beside the paper, "Jump to" and "Actions" on the search\'s line', async ({ page }) => {
      test.setTimeout(150_000);
      await open(page);
      let read = 0; let withActions = 0;
      for (const group of await names(page, '.lk-tabs__group')) {
        await page.getByRole('tab', { name: group, exact: true }).click();
        await expect(page.getByRole('tab', { name: group, exact: true })).toHaveAttribute('aria-selected', 'true');
        for (const name of await names(page, '.lk-tabs__sub')) {
          await page.getByRole('tab', { name, exact: true }).click();
          await drawn(page, name);
          const at = await layOut(page);
          expect.soft(at.sideways, `${name}: sideways`).toBeLessThanOrEqual(0);
          expect.soft(await page.evaluate(shortLines, PAGE), `${name}: a line that ends short`).toEqual([]);
          if (at.window >= 1280) {
            expect.soft(at.bookmark, `${name}: the bookmark stands`).not.toBeNull();
            expect.soft(at.bookmark.right, `${name}: the bookmark over the paper`).toBeLessThanOrEqual(at.paper.left + 2);
            expect.soft(at.bookmark.left, `${name}: the bookmark past the window`).toBeGreaterThanOrEqual(0);
          } else {
            // RE-AIMED (the owner's words of 2026-12-25: "bring the jump to dropdown (on the same row as action) for each page in the dossier"): every
            // page has the row; one that hands no action has "Jump to" alone. Was: such a page had no row
            expect.soft(at.jump, `${name}: "Jump to" stands`).not.toBeNull();
            const middle = (b) => (b.top + b.bottom) / 2;
            for (const [what, at_] of [['Jump to', at.jump], ['Actions', at.actions]]) {
              if (!at_) continue;
              expect.soft(Math.abs(middle(at_) - middle(at.field)), `${name}: "${what}" off the search's line`).toBeLessThanOrEqual(3);
              expect.soft(at_.right, `${name}: "${what}" past the field's end`).toBeLessThanOrEqual(at.field.right + 3);
            }
            if (at.actions) {
              withActions += 1;
              expect.soft(at.jump?.right, `${name}: "Jump to" stands before "Actions"`).toBeLessThanOrEqual(at.actions.left);
            }
          }
          read += 1;
        }
      }
      expect(read, 'control: the pages of the dossier were read').toBeGreaterThanOrEqual(19);
      if (size.width < 1280) expect(withActions, 'control: "Actions" was read').toBeGreaterThan(5);
      // the measure sees: a line held short is found (at a phone's width no line can be held that short)
      await page.locator('[role="tabpanel"] .lk-page').first().evaluate((el) => { const p = document.createElement('p'); p.textContent = 'one word and another '.repeat(12); p.style.width = '14em'; p.style.maxWidth = '14em'; el.append(p); });
      expect((await page.evaluate(shortLines, PAGE)).length, 'control: a short line is found').toBeGreaterThan(size.width < 400 ? -1 : 0);
    });
  });
}

test('one number carries the size: a desk as it was, a wide screen the same dossier seen nearer, a last size', async ({ page }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page);
  await drawn(page, 'Overview');
  /** @type {Record<string, any>} */
  const at = {};
  for (const width of [1280, 1440, 1920, 2560, 3440]) {
    await page.setViewportSize({ width, height: 1000 });
    await settle(page);
    at[width] = await layOut(page);
  }
  expect([at[1280].paper.width, at[1440].paper.width].map(Math.round), 'a common desk: the window less the bookmark\'s two bands, as it was').toEqual([832, 992]);
  expect([at[1280].letters, at[1440].letters].map(Math.round)).toEqual([18, 18]);
  expect(at[1920].paper.width).toBeGreaterThan(1300);
  expect(at[1920].letters).toBeGreaterThan(19);
  for (const width of [2560, 3440]) {
    expect(at[width].paper.width, `${width}: the paper`).toBeGreaterThan(1470);
    expect(at[width].paper.width, `${width}: the paper's most`).toBeLessThanOrEqual(1482);
    expect(at[width].letters).toBeCloseTo(21, 0);
    // the bookmark, the paper and the letters by one number
    expect(at[width].bookmark.width / at[1440].letters, 'the bookmark grew').toBeGreaterThan(12);
  }
  for (const a of Object.values(at)) expect(Math.abs(a.paper.left - (a.window - a.paper.right)), 'the paper stands in the middle').toBeLessThanOrEqual(2);
});

for (const width of [1024, 1440, 2560]) {
  test(`the editing pages at ${width}: the lines run on, and what stands at the right stands on the paper`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width, height: 900 });
    await open(page);
    await drawn(page, 'Overview');
    await page.getByRole('button', { name: 'Edit the arrival scene', exact: true }).click();
    await expect(page.locator('.ek-page__heading')).toHaveText('Arrival scene');
    await settle(page);
    // "What changes" stands in the right column from the first moment (the order of 2026-12-25) and stays in view as one scrolls: a line may end at
    // that column, a gap before it, and nowhere sooner
    const room = await page.evaluate(() => {
      const [text, side] = document.querySelector('.ek-page__body').children;
      return side?.innerText.trim() && side.getBoundingClientRect().top < text.getBoundingClientRect().bottom && side.getBoundingClientRect().left > text.getBoundingClientRect().right
        ? side.getBoundingClientRect().right - text.getBoundingClientRect().right : 0;
    });
    expect((await page.evaluate(shortLines, PAGE)).filter((l) => l.free - l.w > room + 4), 'a line that ends short').toEqual([]);
    const words = page.locator('.ek-field__words').first();
    const whole = await words.evaluate((el) => el.getBoundingClientRect().width);
    // a name is looked for: the names found stand beside the words, on the paper
    await words.click();
    await page.keyboard.press('Control+End');
    await page.keyboard.type(' #a');
    const found = page.locator('[data-ek-found]');
    await expect(found).toBeVisible();
    const lay = await page.evaluate(() => {
      const r = (q) => { const b = document.querySelector(q).getBoundingClientRect(); return { left: b.left, right: b.right }; };
      return { found: r('[data-ek-found]'), words: r('.ek-field__words'), paper: r('.lk-dossier-card'), sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth };
    });
    expect(lay.found.left, 'the names lie on the words').toBeGreaterThan(lay.words.right);
    expect(lay.found.right, 'the names past the paper').toBeLessThanOrEqual(lay.paper.right);
    expect(lay.sideways).toBeLessThanOrEqual(0);
    await page.keyboard.press('Escape');
    await expect(found).toHaveCount(0);
    expect(await words.evaluate((el) => el.getBoundingClientRect().width), 'the words stand as they stood').toBeCloseTo(whole, 0);
  });
  test(`an NPC's page at ${width}: each field runs to the column that tells what changes, and does not move as names are found`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width, height: 900 });
    await open(page);
    await page.getByRole('tab', { name: 'World', exact: true }).click();
    await page.getByRole('tab', { name: 'NPCs', exact: true }).click();
    await drawn(page, 'NPCs');
    await page.locator('[role="tabpanel"] .ek-mark[aria-label^="Edit "]').first().click();
    await expect(page.locator('.tp-page[data-town-page="person"]')).toBeVisible();
    await settle(page);
    /** How far each field that ends its line stops short of the page's inner edge. */
    const short = () => page.evaluate(() => {
      const paper = document.querySelector('.tp-page'); const c = getComputedStyle(paper);
      // "What changes" stands at the right from the first moment (the order of 2026-12-25), so a field ends at that column, a gap before it
      const column = document.querySelector('.tp-pick'); const told = column?.innerText.trim() && column.getBoundingClientRect().left > paper.getBoundingClientRect().left + 100;
      const edge = told ? column.getBoundingClientRect().left - parseFloat(getComputedStyle(column.parentElement).columnGap) : paper.getBoundingClientRect().right - parseFloat(c.paddingRight);
      return [...document.querySelectorAll('.tp-sheet .tp-line-edit')].filter((f) => !f.closest('.tp-namerow')).map((f) => Math.round(edge - f.getBoundingClientRect().right));
    });
    const free = await short();
    expect(free.length, 'control: the fields were read').toBeGreaterThan(3);
    expect(Math.max(...free), 'a field that ends short').toBeLessThanOrEqual(1);
    const field = page.locator('.tp-sheet textarea.tp-line-edit').nth(2);
    await field.click();
    await page.keyboard.press('Control+End');
    await page.keyboard.type(' #a');
    const found = page.locator('[data-ek-found]');
    await expect(found).toBeVisible();
    const [names, words] = [await found.boundingBox(), await field.boundingBox()];
    expect(names.x, 'the names lie on the words').toBeGreaterThan(words.x + words.width);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    await page.keyboard.press('Escape');
    await expect(found).toHaveCount(0);
    expect(Math.max(...await short()), 'the fields stand as they stood').toBeLessThanOrEqual(1);
  });
}
