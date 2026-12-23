import { test, expect } from '@playwright/test';

/**
 * e2e/account-questions-on-paper.spec.js: CARDS 4, GROUP (f) (the chair's seating word of 2026-12-20). The question the account's
 * Data page asks before a deletion is requested (`AccountDataPrivacySection.jsx`) stands on the paper: no side bar, no ground,
 * no box; its field is a ruled line (the chair's word of 07:21 UTC, point (ii)); its words and its two answers stay. At 390 by 844
 * and 1440 by 900 (the account's pages are drawn at every width); signed in by the dev server's mock sign-in.
 */

test.skip(({ browserName }) => browserName !== 'chromium', 'Measured in Chromium');

const MAKER = {
  user: { id: 'mock-account', email: 'cartographer@example.test', user_metadata: {} }, session: { access_token: 'mock-token' },
  tier: 'premium', role: 'user', displayName: 'Cartographer', isFounder: false, needsVerification: false, emailNotifications: true,
};

for (const [w, h] of [[390, 844], [1440, 900]]) {
  test(`${w}: the question before an account's deletion stands on the paper`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await page.addInitScript((a) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch { /* private mode */ } }, MAKER);
    await page.goto('/account?section=data');
    // RE-AIMED: the act and its answer read "Delete account" (NEW WORDS 13, 25abe9e6cd; OLD "Request account deletion", "Delete my account")
    await page.getByRole('button', { name: 'Delete account', exact: true }).click();
    const label = page.locator('#delete-confirm-label');
    await expect(label, 'positive control: the question opens').toBeVisible();
    const found = await label.evaluate((el) => {
      const q = el.parentElement;
      const field = q.querySelector('#delete-confirm-phrase');
      const cs = getComputedStyle(q); const fs = getComputedStyle(field);
      const sides = (s) => ['Top', 'Right', 'Bottom', 'Left'].filter((k) => parseFloat(s[`border${k}Width`]) > 0 && s[`border${k}Style`] !== 'none');
      return {
        sides: sides(cs), ground: cs.backgroundColor,
        fieldSides: sides(fs), fieldGround: fs.backgroundColor,
        answers: [...q.querySelectorAll('button')].map((b) => b.innerText.trim()),
      };
    });
    expect(found.sides, 'no side bar, no box').toEqual([]);
    expect(found.ground, 'no ground of its own').toBe('rgba(0, 0, 0, 0)');
    expect(found.fieldSides, 'the field is a ruled line').toEqual(['Bottom']);
    expect(found.fieldGround, 'the field has no ground').toBe('rgba(0, 0, 0, 0)');
    expect(found.answers, 'its answers stay').toEqual(['Delete account', 'Cancel']);
  });
}
