/**
 * A NOTE UNFOLDS IN PLACE (POP-UPS 1, unit (3); the owner's order of 13:01 UTC on 2026-12-20, "the only pop up in the whole site
 * is now just the sign in", and the plan's line (3)). At 1440 by 900 and at 820 by 1180: in the Library, a kept town's health
 * word unfolds its glossary note right after the word; no layer stands above the page (no dialog, nothing modal, and the point at
 * the note's centre is the note's own); a press inside the note leaves the Library where it stands; Escape folds it.
 * Another reader: tests/ui/notesInPlace.test.jsx.
 */
import { test, expect } from '@playwright/test';

const MAKER = {
  user: { id: 'mock-notes', email: 'cartographer@example.test', user_metadata: {} }, session: { access_token: 'mock-token' },
  tier: 'premium', role: 'user', displayName: 'Cartographer', isFounder: false, needsVerification: false, emailNotifications: true,
};
const DESK = { width: 1440, height: 900 };
const TABLET = { width: 820, height: 1180 };

async function forgeAndKeep(page, viewport) {
  await page.setViewportSize(viewport);
  await page.addInitScript((a) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch { /* private mode */ } }, MAKER);
  await page.goto('/create');
  await page.getByRole('button', { name: /^Forge a town/ }).click();
  await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 60_000 });
  const more = page.locator('.lk-dr-row__more');
  if (await more.isVisible()) await more.locator('summary').click();
  await page.locator('.lk-dr__verbs--draft').filter({ visible: true }).getByRole('button', { name: /^Save to Library$/ }).click();
  await expect(page.getByRole('button', { name: /Saved to Library/ })).toBeVisible({ timeout: 15_000 });
}
async function noLayerAt(page, el) {
  expect(await page.locator('[role="dialog"], [role="alertdialog"], [aria-modal]').count(), 'no dialog, nothing modal').toBe(0);
  expect(await el.evaluate((n) => { const r = n.getBoundingClientRect(); const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!top && n.contains(top); }),
    'the point at the note\'s centre is the note\'s own').toBe(true);
}

for (const viewport of [DESK, TABLET]) {
  test(`at ${viewport.width} by ${viewport.height}: the Library's health word unfolds its glossary note in place, no layer`, async ({ page }) => {
    test.setTimeout(240_000);
    await forgeAndKeep(page, viewport);
    await page.goto('/settlements');
    const word = page.getByRole('button', { name: /what is/i }).first();
    await expect(word, 'positive control: a health word stands').toBeVisible({ timeout: 30_000 });
    await word.click();
    const note = page.locator('.lk-note');
    await expect(note).toBeVisible();
    expect(await word.evaluate((w) => w.nextElementSibling?.classList.contains('lk-note')), 'the note right after the word').toBe(true);
    await expect(note).toContainText('What am I reading?');
    await expect(note.getByRole('link', { name: 'Read more in the Compendium' })).toBeVisible();
    await noLayerAt(page, note);
    const at = page.url();
    await note.locator('span').nth(2).click();
    expect(page.url(), 'a press inside the note leaves the Library where it stands').toBe(at);
    await page.keyboard.press('Escape');
    await expect(note).toHaveCount(0);
  });
}

// N4 (POP-UPS 4): a config field's "?" on Create's Designer form unfolds its Compendium note under its label, in the page's flow.
for (const viewport of [DESK, TABLET]) {
  test(`at ${viewport.width} by ${viewport.height}: a config field's "?" unfolds its note under its label, no layer`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.addInitScript((a) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch { /* private mode */ } }, MAKER);
    await page.goto('/create');
    await page.getByRole('button', { name: 'Designer mode' }).click();
    const mark = page.getByRole('button', { name: 'Help: Size' });
    await expect(mark, 'positive control: the Size field\'s "?" stands').toBeVisible({ timeout: 30_000 });
    await mark.click();
    const note = page.locator('[role="tooltip"].sf-help-note');
    await expect(note).toBeVisible();
    await expect(note.getByRole('link', { name: 'Go to the Compendium' })).toBeVisible();
    await note.evaluate((el) => el.scrollIntoView({ block: 'center' })); // clear of the site's fixed foot
    await noLayerAt(page, note);
    const [m, n] = [await mark.boundingBox(), await note.boundingBox()];
    expect(n.y, 'the note stands under the mark\'s row').toBeGreaterThanOrEqual(m.y + m.height - 1);
    expect(await note.evaluate((el) => { const cs = getComputedStyle(el); return [cs.position, cs.backgroundColor, cs.borderTopWidth, cs.boxShadow]; }),
      'placed by nothing, boxed by nothing').toEqual(['static', 'rgba(0, 0, 0, 0)', '0px', 'none']);
    await page.keyboard.press('Escape');
    await expect(note).toHaveCount(0);
    await expect(mark, 'the writing mark back on the "?"').toBeFocused();
  });
}
