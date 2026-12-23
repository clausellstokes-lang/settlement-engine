/**
 * THE LIBRARY'S DATE STANDS ON ONE LINE ON A PHONE (FIXES 4, unit (LD); the twenty-third chair's order of 17:12 UTC on 2026-12-19).
 * At 390 by 844 on `/settlements` each card's saved-on date ("Nov 28, 2026, 10:45 AM") broke after its time, "AM" alone on a second
 * line, once the floors of size (FIXES 1, row i-41) drew it at 14 px; on the eighteenth merge it stood on one line at 12 px. The date
 * stands on one line at 14 px, the time and its "AM" or "PM" together, and the page gains no sideways scroll. No word and no date
 * form changes.
 * The real app through the repository's own browser seam (a free maker by `settlement_mock_auth`), a town forged and saved at the desk as
 * e2e/bookmarks-one-spot.spec.js saves one, the window then a phone's; its saved-on time then set to the widest the form draws, in a window on UTC.
 */
import { test, expect } from '@playwright/test';

const MOCK_FREE_AUTH = {
  user: { id: 'mock-free-e2e', email: 'wanderer@example.test', user_metadata: {} },
  session: { access_token: 'mock-token' },
  tier: 'free', role: 'user', displayName: 'Wanderer', isFounder: false, needsVerification: false, emailNotifications: true,
};

test('at 390 each Library card\'s date stands on one line, with no sideways scroll; at 1440 its hour stands beside it on that line', async ({ browser }, testInfo) => {
  test.skip(testInfo.project.name === 'mobile-safari', 'the window is set by the case itself');
  test.setTimeout(120_000);
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, timezoneId: 'UTC', locale: 'en-US' });
  const page = await context.newPage();
  await page.addInitScript((auth) => {
    try { localStorage.setItem('settlement_mock_auth', JSON.stringify(auth)); } catch { /* private mode */ }
  }, MOCK_FREE_AUTH);
  await page.goto('/create');
  await page.getByRole('button', { name: /^Forge a town/ }).click();
  await expect(page.locator('aside.lk-dr .lk-dr__verbs--draft')).toHaveCount(1, { timeout: 40_000 });
  await page.locator('aside.lk-dr .lk-dr__verbs--draft .lk-act__press', { hasText: /^Save to Library$/ }).click();
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('dnd_settlement_saves') || '[]').length), { timeout: 10_000 }).toBe(1);
  // the widest time the form draws: two-figure day, hour and minute ("Nov 28, 2026, 10:45 AM")
  await page.evaluate(() => {
    const saves = JSON.parse(localStorage.getItem('dnd_settlement_saves'));
    saves[0].savedAt = Date.UTC(2026, 10, 28, 10, 45);
    localStorage.setItem('dnd_settlement_saves', JSON.stringify(saves));
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/settlements');
  // RE-AIMED (3b20eb2712, words group 3; 4f2bfb7111 and the phone's day alone, 2026-12-22): old, "Nov 28, 2026, 10:45 AM"; new, "Updated" and the British day, and on a
  // phone the day alone; the desk keeps the hour beside it, read below
  const date = page.locator('td div:not(:has(*))', { hasText: /^Updated 28 Nov 2026$/ });
  await expect(date, 'positive control: the card\'s date is drawn').toHaveCount(1, { timeout: 30_000 });
  const read = (el) => {
    const r = document.createRange();
    r.selectNodeContents(el);
    const tops = new Set([...r.getClientRects()].map((x) => Math.round(x.top)));
    return { lines: tops.size, size: getComputedStyle(el).fontSize, scroll: document.documentElement.scrollWidth, width: window.innerWidth };
  };
  const got = await date.evaluate(read);
  expect(got.size, 'the floor kept: 14 px').toBe('14px');
  expect(got.lines, 'the date on one line').toBe(1);
  expect(got.scroll, 'no sideways scroll').toBeLessThanOrEqual(got.width);
  await page.setViewportSize({ width: 1440, height: 900 });
  const desk = page.locator('td div:not(:has(*))', { hasText: /^Updated 28 Nov 2026, 10:45$/ });
  await expect(desk, 'at a desk the day and its hour').toHaveCount(1);
  expect((await desk.evaluate(read)).lines, 'at a desk the day and its hour on one line').toBe(1);
  await context.close();
});
