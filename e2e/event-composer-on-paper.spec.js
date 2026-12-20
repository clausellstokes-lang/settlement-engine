import { test, expect } from '@playwright/test';

/**
 * e2e/event-composer-on-paper.spec.js: CARDS 3, the chair's ruling of 10:31 UTC on 2026-12-20, point 2. Edit mode's event
 * composer ("Make changes", `EventComposer.jsx`) is a card: its own box and its own ground leave, and it stands on the
 * surface the edit panels beside it wear (their class, `lk-page lk-edit-panel`; no new ink, no new device). At 1440 by 900
 * (Edit mode is drawn at the desk and the tablet); a paid maker's saved town, Edit mode by the dev server's store seam.
 */

test.skip(({ browserName }) => browserName !== 'chromium', 'Measured in Chromium');

const PAID = {
  user: { id: 'mock-composer', email: 'cartographer@example.test', user_metadata: {} }, session: { access_token: 'mock-token' },
  tier: 'premium', role: 'user', displayName: 'Cartographer', isFounder: false, needsVerification: false, emailNotifications: true,
};

test('1440: the event composer stands on the edit panels\' surface, with no box and no ground of its own', async ({ page }) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.addInitScript((a) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch { /* private mode */ } }, PAID);
  await page.goto('/create');
  await page.getByRole('button', { name: /^Forge a town/ }).click();
  await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 40_000 });
  const more = page.locator('.lk-dr-row__more');
  if (await more.isVisible()) await more.locator('summary').click();
  await page.locator('.lk-dr__verbs--draft').filter({ visible: true }).getByRole('button', { name: /^Save to Library$/ }).click();
  await expect(page.getByRole('button', { name: /Saved to Library/ })).toBeVisible({ timeout: 10_000 });
  const id = await page.evaluate(() => (JSON.parse(localStorage.getItem('dnd_settlement_saves') || '[]')[0] || {}).id);
  await page.goto(`/settlements/${encodeURIComponent(String(id))}`);
  await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 15_000 });
  await page.evaluate(() => window.__store.getState().setEditMode(true));
  const composer = page.locator('[data-anchor="event-composer"]');
  await expect(composer, 'positive control: Edit mode draws the composer').toBeVisible({ timeout: 10_000 });
  const found = await composer.evaluate((el) => {
    const cs = getComputedStyle(el);
    const panel = [...document.querySelectorAll('.lk-edit-panel')].find((p) => p !== el && !p.contains(el) && !el.contains(p));
    return {
      panelClass: el.classList.contains('lk-page') && el.classList.contains('lk-edit-panel'),
      sides: ['Top', 'Right', 'Bottom', 'Left'].filter((s) => parseFloat(cs[`border${s}Width`]) > 0 && cs[`border${s}Style`] !== 'none'),
      ground: cs.backgroundColor, panelGround: panel ? getComputedStyle(panel).backgroundColor : null,
      words: el.innerText.trim().split('\n')[0],
    };
  });
  expect(found.panelClass, 'the edit panels\' class').toBe(true);
  expect(found.sides, 'no box of its own').toEqual([]);
  expect(found.ground, 'the edit panels\' ground, not one of its own').toBe(found.panelGround);
  expect(found.words.toUpperCase(), 'its head stays').toContain('MAKE CHANGES');
});
