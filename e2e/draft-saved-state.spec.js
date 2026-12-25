/**
 * THE SAVE'S SAVED STATE WITHOUT ITS MARK, ON ONE LINE (the twentieth chair's T-42 point 5 (c) (ii); DRAFT ACTIONS 4): after a press
 * the save in the bookmarks' box read with a tick before its words and broke onto two lines. The mark leaves (no icon that is not a
 * logo); the words stand on one line in the box; the state (pressed and inert) and its spoken name otherwise unchanged. A signed-in
 * free maker's made draft, at 1,280, 1,440 and 1,920 in the box and at 390 in the docked row's "Actions". Positive controls: the save
 * is found by its words before the press, and the saved state is found by its words after it.
 */
import { test, expect } from '@playwright/test';
import { holdTheList } from './support/savedOnCreate.js';

const FREE = {
  user: { id: 'mock-saved-state', email: 'maker@example.test', user_metadata: {} }, session: { access_token: 'mock-token' },
  tier: 'free', role: 'user', displayName: 'Maker', isFounder: false, needsVerification: false, emailNotifications: true,
};

async function madeDraft(page, viewport) {
  await page.setViewportSize(viewport);
  await page.addInitScript((a) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch { /* private mode */ } }, FREE);
  await holdTheList(page); // SAVED ON CREATE: the draft's own saved state stands where the Library's list could not be read again
  await page.goto('/create');
  await page.getByRole('button', { name: /^Forge a town/ }).click();
  await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 40_000 });
  await expect(page.locator('.lk-dr__verbs--draft').first()).toBeAttached({ timeout: 10_000 });
}

/** The saved control's words, its spoken name, whether it is inert, and how many lines its words take. */
const readSaved = (loc) => loc.evaluate((b) => {
  const r = document.createRange();
  r.selectNodeContents(b);
  const tops = new Set([...r.getClientRects()].filter((x) => x.width > 0).map((x) => Math.round(x.top)));
  return { words: b.textContent.trim(), disabled: b.disabled, lines: tops.size };
});

for (const viewport of [{ width: 1280, height: 800 }, { width: 1440, height: 900 }, { width: 1920, height: 1080 }, { width: 390, height: 844 }]) {
  test(`at ${viewport.width} the saved state reads "Saved to Library" with no mark, on one line`, async ({ page }) => {
    await madeDraft(page, viewport);
    const more = page.locator('.lk-dr-row__more[data-part="actions"]');
    if (await more.isVisible()) await more.locator('summary').click();
    const actions = page.locator('.lk-dr__verbs--draft').filter({ visible: true });
    const save = actions.getByRole('button', { name: /^Save to Library$/ });
    await expect(save, 'positive control: the save is found by its words').toBeVisible();
    await save.click();
    const saved = actions.getByRole('button', { name: /Saved to Library/ });
    await expect(saved, 'positive control: the saved state is found by its words').toBeVisible({ timeout: 10_000 });
    const s = await readSaved(saved);
    expect(s.words, 'the words with no mark before them').toBe('Saved to Library');
    expect(await saved.getAttribute('aria-label') ?? s.words, 'its spoken name, its words').toBe('Saved to Library');
    expect(s.disabled, 'the saved state stays inert').toBe(true);
    expect(s.lines, 'the words stand on one line').toBe(1);
  });
}
