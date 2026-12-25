/**
 * e2e/compendium-wide.spec.js: THE COMPENDIUM ON THE WIDE PAPER (the owner's orders of 2026-12-25).
 *
 * - No sideways scroll and no line of text that ends short of the paper with nothing beside it (support/paperSpace.js), on the front
 *   page, three section pages and one entry's page, from a small phone to the widest screen; the search field fills the paper.
 * - An entry's name stands above its text; a row that opens opens under itself, and the rows over it do not move.
 * - The row "Jump to" and the search agree: every part offered is on the page, and every part on the page is offered.
 * - Back, one screen at a time: an entry, its section, the front page, each at the place it was left; and "Back to the Compendium"
 *   returns to the front page that is already behind, so that the browser's Back then leads on and not into the section again.
 */
import { test, expect } from '@playwright/test';
import { shortLines } from './support/paperSpace.js';

test.setTimeout(120_000);
test.beforeEach(({ page: _page }, testInfo) => { test.skip(testInfo.project.name === 'mobile-safari', 'the width is set by the case'); });

async function open(page, path) {
  await page.goto(path);
  await expect(page.locator('.sg-sheet h1')).toBeVisible({ timeout: 60_000 });
  await page.evaluate(() => document.fonts.ready);
}
const PAGES = ['/compendium', '/compendium/institutions', '/compendium/economy', '/compendium/stress', '/compendium/tier-town'];

for (const [width, height] of [[320, 568], [768, 1024], [1440, 900], [2560, 1440], [3440, 1440]]) {
  test(`${width} px: every line runs the paper's full length, and nothing scrolls sideways`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    for (const path of PAGES) {
      await open(page, path);
      // three institutions open; the words for a screen reader alone, drawn nowhere, are no second line, nor is the smaller "Core" on its name's own
      await page.evaluate(() => {
        for (const fold of [...document.querySelectorAll('details.cx-fold')].slice(0, 3)) fold.open = true;
        for (const unseen of document.querySelectorAll('.sg-sheet .sr-only, .sg-sheet .cx-core')) unseen.remove();
      });
      const texts = await page.locator('.sg-sheet p, .sg-sheet dd, .sg-sheet .cx-tile-name').count();
      expect(texts, `${path}: positive control, there is text to read`).toBeGreaterThan(5);
      expect(await page.evaluate(shortLines, '.sg-sheet'), path).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), path).toBeLessThanOrEqual(0);
      const [field, room] = await page.evaluate(() => {
        const sheet = document.querySelector('.sg-sheet');
        const at = getComputedStyle(sheet);
        return [document.querySelector('.cx-search').getBoundingClientRect().width, sheet.clientWidth - parseFloat(at.paddingLeft) - parseFloat(at.paddingRight)];
      });
      expect(Math.abs(field - room), `${path}: the search field is the paper's length`).toBeLessThan(2);
    }
  });
}

test('an entry: its name above its text; a row that opens moves none of the rows over it', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const [path, name, text] of [['/compendium/tiers', '.cx-side dt', '.cx-side dd'], ['/compendium/economy', '.cx-pair .cx-name', '.cx-pair .cx-body']]) {
    await open(page, path);
    const n = await page.locator(name).first().boundingBox();
    const t = await page.locator(text).first().boundingBox();
    expect(t.y, path).toBeGreaterThanOrEqual(n.y + n.height - 1);
    expect(Math.abs(t.x - n.x), path).toBeLessThan(2);
  }
  await open(page, '/compendium/institutions');
  const tops = () => page.locator('details.cx-fold').evaluateAll((all) => all.slice(0, 9).map((d) => Math.round(d.getBoundingClientRect().top + window.scrollY)));
  const before = await tops();
  await page.locator('details.cx-fold > summary').nth(4).click();
  await expect(page.locator('details.cx-fold .cx-body').nth(4)).toBeVisible();
  const after = await tops();
  expect(after.slice(0, 5)).toEqual(before.slice(0, 5));
  expect(new Set(after.slice(5).map((y, i) => y - before[i + 5])).size, 'the rows under it move down together').toBe(1);
  expect(after[5]).toBeGreaterThan(before[5]);
});

test('the row "Jump to" offers the parts that stand on the page, also under a search', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const read = () => page.evaluate(() => ({
    offered: [...document.querySelectorAll('nav.sg-jump a')].map((a) => decodeURIComponent(a.hash.slice(1))),
    standing: [...document.querySelectorAll('[data-compendium-filter-root] h2')].filter((h) => {
      const part = h.closest('section');
      const holds = [...part.children].some((el) => el !== h && el.getClientRects().length && el.textContent.trim());
      return h.getClientRects().length && holds;
    }).map((h) => h.id),
  }));
  for (const [slug, words] of Object.entries({
    tiers: ['village', 'sizes', 'winter', 'danger', 'terrain'], economy: ['grain', 'prices', 'flour'], powers: ['council', 'military', 'corruption'],
    institutions: ['mill', 'temple'], 'magic-and-religion': ['guild', 'temple', 'norse'], stress: ['siege', 'bread', 'walls'],
    'living-world': ['war', 'systems', 'trade'], 'a-z': ['guild', 'king'],
  })) {
    await open(page, `/compendium/${slug}`);
    const rest = await read();
    expect(rest.offered.length, `${slug}: a page with parts has the row`).toBeGreaterThan(1);
    expect(rest.offered, slug).toEqual(rest.standing);
    for (const word of words) {
      await page.locator('#cx-section-search').fill(word);
      await page.waitForTimeout(200);
      const { offered, standing } = await read();
      expect(standing.length, `${slug}, "${word}": positive control, something is found`).toBeGreaterThan(0);
      expect(offered, `${slug}, "${word}"`).toEqual(standing.length > 1 ? standing : []);
    }
  }
});

for (const [name, viewport] of [['a desk', { width: 1440, height: 900 }], ['a phone', { width: 390, height: 844 }]]) {
  test(`${name}: Back goes one screen at a time and keeps the place; "Back to the Compendium" adds none`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const where = () => { const u = new URL(page.url()); return u.pathname + u.hash; };
    const y = () => page.evaluate(() => Math.round(window.scrollY));
    const go = (n) => page.evaluate((by) => window.history.go(by), n);
    const near = async (to) => expect.poll(async () => Math.abs((await y()) - to) < 40).toBe(true);
    await open(page, '/about');
    await open(page, '/compendium');
    await page.evaluate(() => window.scrollTo(0, 120));
    await page.locator('main a[href="/compendium/a-z"]').click();
    await expect.poll(where).toBe('/compendium/a-z');
    const left = await page.locator('main a[href="/compendium/institutions#inst-blacksmith"]').evaluate((a) => { a.scrollIntoView({ block: 'center' }); return Math.round(window.scrollY); });
    expect(left, 'positive control: down the page').toBeGreaterThan(400);
    await page.locator('main a[href="/compendium/institutions#inst-blacksmith"]').click();
    await expect.poll(where).toBe('/compendium/institutions#inst-blacksmith');
    await expect(page.locator('#inst-blacksmith details')).toHaveAttribute('open', '');
    await go(-1);
    await expect.poll(where).toBe('/compendium/a-z');
    await near(left);
    // and Back pressed the moment the page has begun to go to the entry: a scroll still under way once took the page gone back to with it
    await page.evaluate(() => { const stood = window.scrollY; const look = () => { if (window.location.pathname.endsWith('/institutions') && Math.abs(window.scrollY - stood) > 2) window.history.back(); else requestAnimationFrame(look); }; look(); });
    await page.locator('main a[href="/compendium/institutions#inst-blacksmith"]').click();
    await expect.poll(where).toBe('/compendium/a-z');
    await expect(page.locator('main a[href="/compendium/institutions#inst-blacksmith"]')).toBeVisible();
    await page.waitForTimeout(1000); // longer than such a scroll runs
    await near(left);
    await go(-1);
    await expect.poll(where).toBe('/compendium');
    await expect(page.locator('h1')).toHaveText('Compendium');

    // a section, one of its parts, then the page's own button: the front page that is behind, and what stands before it
    await page.locator('main a[href="/compendium/tiers"]').click();
    await expect.poll(where).toBe('/compendium/tiers');
    await page.locator('nav.sg-jump a', { hasText: 'Terrain' }).click();
    await expect.poll(where).toBe('/compendium/tiers#terrain');
    await page.getByRole('button', { name: 'Back to the Compendium' }).click();
    await expect.poll(where).toBe('/compendium');
    await expect(page.locator('h1')).toHaveText('Compendium');
    await go(-1);
    await expect.poll(where).toMatch(/^\/about/);

    // a page opened by its address has no front page behind it: the button leads there, and Back returns
    await open(page, '/compendium/tier-town');
    await page.getByRole('button', { name: 'Back to the Compendium' }).click();
    await expect.poll(where).toBe('/compendium');
    await go(-1);
    await expect.poll(where).toBe('/compendium/tier-town');
  });
}

/** Chromium keeps an entry's state where a link to the page's own address replaces the entry; by the standard, and in Firefox, it is lost. */
const byTheStandard = (page) => page.addInitScript(() => {
  let at = window.location.href;
  window.addEventListener('popstate', (e) => {
    if (e.state === null && window.location.href === at) window.history.replaceState(null, '');
    at = window.location.href;
  }, true);
});

test('the same "Jump to" button pressed twice adds no step: the page\'s button, and Back from the next part, go where they say', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await byTheStandard(page);
  const where = () => { const u = new URL(page.url()); return u.pathname + u.hash; };
  const jump = (word) => page.locator('nav.sg-jump a', { hasText: word }).click();
  const y = () => page.evaluate(() => Math.round(window.scrollY));
  const entries = () => page.evaluate(() => window.history.length);
  for (const more of [false, true]) {
    await open(page, '/about');
    await open(page, '/compendium');
    await page.locator('main a[href="/compendium/tiers"]').click();
    await expect.poll(where).toBe('/compendium/tiers');
    await jump('Sizes');
    await expect.poll(where).toBe('/compendium/tiers#sizes');
    const [landed, count] = [await y(), await entries()];
    await page.evaluate(() => window.scrollTo(0, 0));
    await jump('Sizes');
    await expect.poll(async () => Math.abs((await y()) - landed), 'the second press goes to the part again').toBeLessThan(3);
    expect(await entries()).toBe(count);
    if (more) {
      await jump('Terrain');
      await expect.poll(where).toBe('/compendium/tiers#terrain');
      await page.evaluate(() => window.history.back());
      await expect.poll(where).toBe('/compendium/tiers#sizes');
    }
    await page.getByRole('button', { name: 'Back to the Compendium' }).click();
    await expect.poll(where).toBe('/compendium');
    await expect(page.locator('h1')).toHaveText('Compendium');
  }
});

test('an entry\'s facts: a label and its value stand on one baseline, however large the value', async ({ page }) => {
  for (const [width, height] of [[1440, 900], [2560, 1440]]) {
    await page.setViewportSize({ width, height });
    await open(page, '/compendium/stress');
    const off = await page.evaluate(() => {
      const base = (el) => { const mark = document.createElement('span'); mark.style.cssText = 'display:inline-block;width:0;height:0'; el.prepend(mark); const { bottom } = mark.getBoundingClientRect(); mark.remove(); return bottom; };
      return [...document.querySelectorAll('.cx-facts > div')].map((row) => Math.abs(base(row.querySelector('dt')) - base(row.querySelector('dd'))));
    });
    expect(off.length, 'positive control: there are facts').toBeGreaterThan(10);
    expect(Math.max(...off), `${width} px`).toBeLessThan(0.6);
  }
});
