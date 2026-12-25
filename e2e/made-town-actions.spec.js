/**
 * e2e/made-town-actions.spec.js: A MADE TOWN'S ACTIONS KEEP THE SAVE, SHARE AND THE EXPORT ALONE (the owner's words of 19:43:58 and
 * 19:48:48 UTC on 2026-12-20: "Why is edit, start over, and forge again in the action those should be removed entirely", "And remove
 * how it was made"; the chair's M-ACT (1) and (2), "Change settings" the chair's addition). At a desk of 1,440 by 900, a tablet of
 * 820 by 1,180 and a phone of 390 by 844, in the real app through the repository's own browser seam:
 *   (1) a made town's Actions, signed out and signed in, hold none of "Edit", "Forge again", "Sign in to forge again", "Start over",
 *       "How it was made" and "Change settings", and the save stands among them; nothing of those words is a control anywhere on
 *       the page;
 *   (2) the Gallery visitor's page draws no "How it was made" (the configured server, its backend stubbed).
 */
import { test, expect } from '@playwright/test';
import { makeSettlement, stubGalleryBackend } from './support/pageProof.js';

const FREE = {
  user: { id: 'mock-made-town-actions', email: 'maker@example.test', user_metadata: {} }, session: { access_token: 'mock-token' },
  tier: 'free', role: 'user', displayName: 'Maker', isFounder: false, needsVerification: false, emailNotifications: true,
};
const GONE = ['Edit', 'Forge again', 'Sign in to forge again', 'Start over', 'How it was made', 'Change settings'];
const SIZES = [{ width: 1440, height: 900 }, { width: 820, height: 1180 }, { width: 390, height: 844 }];

/** The words of every line the draft's actions draw, wherever they stand (the box, or the docked row's menu opened). */
async function actionWords(page) {
  const more = page.locator('.lk-dr-row__more[data-part="actions"]');
  if (await more.isVisible() && !(await more.evaluate((d) => d.open))) await more.locator('summary').click();
  return page.locator('.lk-dr__verbs--draft').first().locator('.lk-act__words').allTextContents();
}

test.describe('A MADE TOWN\'S ACTIONS (M-ACT (1))', () => {
  test.beforeEach(async ({}, testInfo) => {
    test.skip(testInfo.project.name === 'mobile-safari', 'the windows are set by the case itself');
    test.setTimeout(180_000);
  });
  for (const viewport of SIZES) {
    for (const [who, auth] of [['signed out', null], ['signed in', FREE]]) {
      test(`at ${viewport.width} by ${viewport.height}, ${who}: none of the six lines, the save among them`, async ({ page }) => {
        await page.setViewportSize(viewport);
        if (auth) await page.addInitScript((a) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch { /* private mode */ } }, auth);
        await page.goto('/create');
        await page.getByRole('button', auth ? { name: /^Forge a town/ } : { name: 'Forge a settlement', exact: true }).click();
        await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 40_000 });
        await expect(page.locator('.lk-dr__verbs--draft')).toHaveCount(1);
        const words = await actionWords(page);
        expect(words, 'positive control: the save stands among the actions').toContain('Save to Library');
        for (const w of GONE) expect(words, `no "${w}" (${words.join(' | ')})`).not.toContain(w);
        for (const w of GONE) await expect(page.getByRole('button', { name: w, exact: true }), `no "${w}" control on the page`).toHaveCount(0);
        await expect(page.getByRole('dialog', { name: 'How it was made' })).toHaveCount(0);
      });
    }
  }
});

test.describe('THE GALLERY VISITOR\'S PAGE (M-ACT (2))', () => {
  test.use({ baseURL: 'http://localhost:5174' });
  test.beforeEach(async ({}, testInfo) => {
    test.skip(testInfo.project.name === 'mobile-safari', 'the windows are set by the case itself');
    test.setTimeout(180_000);
  });
  for (const viewport of SIZES) {
    test(`at ${viewport.width} by ${viewport.height}: no "How it was made"`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await stubGalleryBackend(page, await makeSettlement(process.cwd()));
      await page.goto('/gallery/dunham');
      await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 30_000 });
      const more = page.locator('.lk-dr-row__more[data-part="actions"]');
      if (await more.isVisible()) await more.locator('summary').click();
      await expect(page.locator('.lk-act__press').filter({ hasText: /^Share$/ }).first(), 'positive control: the visitor\'s actions stand').toBeAttached();
      await expect(page.getByRole('button', { name: 'How it was made' })).toHaveCount(0);
      await expect(page.getByText('How it was made', { exact: true })).toHaveCount(0);
    });
  }
});

/**
 * M-ACT (3) (POP-UPS 2; the owner's "Yes:" of about 19:58 UTC on 2026-12-20): THE SITE BAR'S FORGE ON A MADE TOWN is the way back.
 * At the same three sizes (the bottom bar's Forge on the phone), signed out and signed in: pressed, an unsaved town asks "Leave
 * without saving?" in place (no dialog), the mark on its one answer (2026-12-25); Escape keeps the town; pressed again and "Discard",
 * Forge's first screen stands and the town is gone.
 */
test.describe('THE SITE BAR\'S FORGE ON A MADE TOWN (M-ACT (3))', () => {
  test.beforeEach(async ({}, testInfo) => {
    test.skip(testInfo.project.name === 'mobile-safari', 'the windows are set by the case itself');
    test.setTimeout(180_000);
  });
  for (const viewport of SIZES) {
    for (const [who, auth] of [['signed out', null], ['signed in', FREE]]) {
      test(`at ${viewport.width} by ${viewport.height}, ${who}: asked in place, then back to Forge's first screen`, async ({ page }) => {
        await page.setViewportSize(viewport);
        if (auth) await page.addInitScript((a) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch { /* private mode */ } }, auth);
        await page.goto('/create');
        const first = page.getByRole('button', auth ? { name: /^Forge a town/ } : { name: 'Forge a settlement', exact: true });
        await first.click();
        await expect(page.locator('.lk-dr__verbs--draft')).toHaveCount(1, { timeout: 40_000 });
        const forge = page.locator('nav[aria-label="Primary"]').getByRole('button', { name: 'Forge', exact: true }).filter({ visible: true }).first();
        await forge.click();
        const q = page.locator('[data-question]');
        await expect(q).toBeVisible();
        await expect(q).toContainText('Leave without saving?');
        await expect(page.locator('[role="dialog"], [role="alertdialog"], [aria-modal]'), 'no dialog').toHaveCount(0);
        await expect(q.getByRole('button', { name: 'Discard', exact: true })).toBeFocused();
        await page.keyboard.press('Escape');
        await expect(q).toHaveCount(0);
        await expect(page.locator('.lk-dr__verbs--draft'), 'Escape keeps the town').toHaveCount(1);
        await forge.click();
        await page.locator('[data-question]').getByRole('button', { name: 'Discard', exact: true }).click();
        await expect(page.locator('.lk-dr__verbs--draft'), 'the town gone').toHaveCount(0, { timeout: 15_000 });
        await expect(page.locator('section[aria-label="Forge a settlement"]').first(), 'Forge\'s first screen').toBeVisible({ timeout: 15_000 });
      });
    }
  }
});
