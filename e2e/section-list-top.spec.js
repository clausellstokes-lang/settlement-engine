/**
 * "TOP", THE SECTION LIST'S FIRST ENTRY (the owner's words of 2026-12-15, X-2 point 3 (b) (ii); DRAFT ACTIONS 7, unit (a)). ITS WORDS
 * READ "Pages" (EDIT TABS 3, unit J5, the owner's word of 2026-12-19, "Tabs should be renamed to pages"; was "Top"): the three
 * pins of its words below are re-aimed; nothing else of the file changed.
 * The list gains a first entry, "Top", in the box and under the narrow row's "Jump to", drawn as the other entries. Pressed, the page
 * goes to its very top as the list's own jumps move, and the keyboard's focus goes to the selected tab; it is never the current
 * entry (the mark and the menu's value stay on a section). Where no list is drawn, none is added (held by
 * tests/ui/sectionListLive.test.jsx, unchanged).
 * RE-AIMED (2026-12-24): it goes to what its word names. Old, the page's very top, where the settlement's name and picture stand and
 * its pages may lie under the window's foot; new, the index of pages comes to the window's top, close under the site's header. The
 * focus, the address and the mark are as they were (its other half: tests/ui/dossierPagesEntry.test.jsx).
 * The real app through the repository's own browser seam (a free maker by `settlement_mock_auth`), a made draft on Create; where
 * the open tab prints fewer than four heads, four are laid into its column as e2e/dossier-bookmarks-box.spec.js lays them.
 */
import { test, expect } from '@playwright/test';

const MOCK_FREE_AUTH = {
  user: { id: 'mock-free-e2e', email: 'wanderer@example.test', user_metadata: {} },
  session: { access_token: 'mock-token' },
  tier: 'free', role: 'user', displayName: 'Wanderer', isFounder: false, needsVerification: false, emailNotifications: true,
};

async function madeDraftWithList(page) {
  await page.addInitScript((auth) => {
    try { localStorage.setItem('settlement_mock_auth', JSON.stringify(auth)); } catch { /* private mode */ }
  }, MOCK_FREE_AUTH);
  await page.goto('/create');
  await page.getByRole('button', { name: /^Forge a town/ }).click();
  await expect(page.locator('.lk-dr__verbs--draft')).toHaveCount(1, { timeout: 40_000 });
  await page.waitForTimeout(800);
  const heads = await page.locator('.lk-sl-column h2.lk-sechead__text[id]').count();
  if (heads < 4) {
    await page.evaluate(() => {
      const lay = document.createElement('div');
      lay.innerHTML = Array.from({ length: 4 }, (_, i) => `<div class="lk-sechead"><h2 class="lk-sechead__text" id="proof-head-${i + 1}">Section ${i + 1}</h2></div><p style="height:600px">.</p>`).join('');
      document.querySelector('.lk-sl-column').append(lay);
    });
  }
  await expect(page.locator('nav.lk-sl-list').first()).toBeAttached({ timeout: 10_000 });
}

const focusIsSelectedTab = (page) => page.evaluate(() => {
  const a = document.activeElement;
  return !!a && a.getAttribute('role') === 'tab' && a.getAttribute('aria-selected') === 'true';
});

/** How far under the foot of the site's header the index of pages stands (px), and whether all of it is in view. */
const indexAt = (page) => page.evaluate(() => {
  const r = document.querySelector('.lk-chrome-index .lk-tabs').getBoundingClientRect();
  return { under: Math.round(r.top - document.querySelector('header').getBoundingClientRect().bottom) || 0, seen: r.bottom <= window.innerHeight };
});

test.describe('"Top", the section list\'s first entry (X-2 point 3 (b) (ii))', () => {
  test.beforeEach(async ({}, testInfo) => {
    test.skip(testInfo.project.name === 'mobile-safari', 'the windows are set by the case itself');
    test.setTimeout(180_000);
  });

  test('at 1440 the box\'s list opens with "Pages"; pressed, the index of pages comes to the window\'s top and focus to the selected tab', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await madeDraftWithList(page);
    const list = page.locator('aside.lk-dr nav.lk-sl-list');
    await expect(list).toBeVisible();
    const first = list.locator('ol > li').first().locator('a');
    await expect(first).toHaveText('Pages');
    // drawn as the other entries: the same tag, size, weight, ink and line as a section entry that is not the current one
    const look = await list.locator('ol > li a').evaluateAll((as) => [as[0], as.slice(1).find((a) => !a.hasAttribute('aria-current'))].map((a) => { const s = getComputedStyle(a); return [a.tagName, s.fontSize, s.fontWeight, s.color, s.lineHeight].join('|'); }));
    expect(look[0]).toBe(look[1]);
    await expect(first).not.toHaveAttribute('aria-current', /.*/);
    const hash = await page.evaluate(() => window.location.hash);
    await page.evaluate(() => window.scrollTo(0, 1200));
    await expect.poll(async () => (await indexAt(page)).under, 'positive control: read on, the index has left the window').toBeLessThan(-100);
    await first.click();
    await expect.poll(() => indexAt(page), { timeout: 5_000 }).toEqual({ under: 0, seen: true });
    expect(await focusIsSelectedTab(page)).toBe(true);
    expect(await page.evaluate(() => window.location.hash)).toBe(hash);
    await expect(first).not.toHaveAttribute('aria-current', /.*/);
    await expect(list.locator('a[aria-current]')).toHaveCount(1);
  });

  // RE-AIMED (the owner's words of 2026-12-25: "bring the jump to dropdown (on the same row as action) for each page in the dossier"): "Jump to" and
  // "Actions" stand at the end of the search's line at rest, docked under the site's header as one reads on; there is no field. Was: "Actions" alone, no "Pages"
  test('at 390 "Jump to" and "Actions" stand on the search\'s line and stay in reach while the page scrolls; "Jump to" opens with "Pages", which leads to the index of pages', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await madeDraftWithList(page);
    await expect(page.locator('.lk-sl-jump select')).toHaveCount(0);
    await expect(page.locator('nav.lk-sl-list'), 'the box\'s own list').toBeHidden();
    const jump = page.locator('.lk-sl-jump .lk-dr-row__more[data-part="sections"] > .lk-dr-row__ctl');
    const actions = page.locator('.lk-sl-jump .lk-dr-row__more[data-part="actions"] > .lk-dr-row__ctl');
    await expect(page.locator('.lk-sl-jump .lk-dr-row__ctl')).toHaveText(['Jump to', 'Actions']);
    await expect(jump).toBeVisible();
    await expect(actions).toBeVisible();
    await expect(page.getByRole('searchbox', { name: 'Search this dossier' })).toBeVisible({ timeout: 20_000 }); // its code comes after the page's
    const middles = () => page.evaluate(() => ['.lk-sl-jump .lk-dr-row__more[data-part="sections"] > .lk-dr-row__ctl', '.lk-sl-jump .lk-dr-row__more[data-part="actions"] > .lk-dr-row__ctl', '[role="search"] input'].map((q) => { const r = document.querySelector(q).getBoundingClientRect(); return (r.top + r.bottom) / 2; }));
    await expect.poll(async () => { const [j, a, field] = await middles(); return Math.max(Math.abs(j - field), Math.abs(a - field)); }, 'on the line of the search').toBeLessThanOrEqual(3);
    const underTheRow = () => page.evaluate(() => {
      const [row, tabs, head] = ['.lk-sl-jump', '.lk-chrome-index .lk-tabs', 'header'].map((q) => document.querySelector(q).getBoundingClientRect());
      return { gap: Math.round(tabs.top - row.bottom), docked: Math.abs(row.top - head.bottom) <= 12, seen: tabs.bottom <= window.innerHeight };
    });
    const atRest = await underTheRow();
    expect(atRest).toMatchObject({ docked: false, seen: true });
    await page.evaluate(() => window.scrollTo(0, 1500));
    await expect.poll(async () => (await indexAt(page)).under, 'positive control: read on, the index has left the window').toBeLessThan(-100);
    const under = await page.evaluate(() => document.querySelector('.lk-sl-jump').getBoundingClientRect().top - document.querySelector('header').getBoundingClientRect().bottom);
    expect(Math.abs(under), 'docked under the site\'s header').toBeLessThanOrEqual(12);
    await expect(page.locator('.lk-sl-jump')).toHaveAttribute('data-docked', '');
    await actions.click();
    await expect(page.locator('.lk-dr-row__menu[aria-label="Actions"] .lk-act__press').first(), 'its lines unfold in view').toBeInViewport();
    // "Jump to" opens in the place of "Actions": "Pages" first, then the sections, one of them current
    await jump.click();
    await expect(page.locator('.lk-dr-row__menu[aria-label="Actions"]'), 'the one that opens shuts the other').toBeHidden();
    const entries = page.locator('.lk-dr-row__menu[aria-label="Jump to"] .lk-dr-row__list a');
    await expect(entries.first()).toHaveText('Pages');
    await expect(entries.first(), 'its lines unfold in view').toBeInViewport();
    expect(await entries.count(), '"Pages" and the sections').toBeGreaterThan(4);
    await expect(entries.and(page.locator('[aria-current="location"]'))).toHaveCount(1);
    await expect(entries.first()).not.toHaveAttribute('aria-current', /.*/);
    await entries.first().click();
    await expect(entries, 'pressed, the list is folded').toHaveCount(0);
    // RE-AIMED 2026-12-25: the row of "Jump to" and "Actions" is docked under the header there, so the index stands right under that row, as it does at rest
    await expect.poll(async () => { const now = await underTheRow(); return { ...now, gap: Math.abs(now.gap - atRest.gap) <= 1 }; }, { timeout: 5_000 }).toEqual({ gap: true, docked: true, seen: true });
    expect(await focusIsSelectedTab(page)).toBe(true);
  });
});
