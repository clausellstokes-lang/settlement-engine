/**
 * EDIT MODE'S VERBS IN THE BOX (the twentieth chair's T-51 point 1 (i); DRAFT ACTIONS 6, unit 2b): on a saved settlement's page in edit
 * mode the head strip above the dossier is not drawn, as in read mode. The verbs it carried stand in the bookmarks' box's actions (on a
 * phone, the docked row's "Actions"), in the ruled order, each with its own words and its own handler: Stop Editing first and heaviest;
 * the narrative's verb the box held already; Session Mode where it stands; Export dossier; the Gallery's verb. Mark Canon (and Reset)
 * live inside the phase badge with their own confirms and cannot reach the box without a change to that file: the badge stands whole on
 * one plain line in the strip's place, its chip printed once on the page. A paid maker's saved town (the mock seam), at 1,440 and 390.
 * Positive controls: the page is in edit mode (the box offers Stop Editing); Stop Editing, pressed from the box, leaves edit mode
 * (the box offers Edit Dossier again).
 * RE-AIMED (EDIT PAGE 2, signed under N-96; old beside new in the lane's STATE): the narrative's verb and Export dossier are hidden
 * while purchases are closed (the owner's word of 2026-12-16, CURES LOOK 4 unit (k): DossierRail.jsx :: hideNotYetUsable), and
 * the Gallery's verb is gone from the box (the owner's design, point (7); EDIT PAGE 1, U2): sharing is the Community tab's.
 * RE-AIMED (EDIT PAGE 6, unit (A2); config/bookmarkLines.js): old, the paid editor was entered and left by its bookmark line
 * ("Edit dossier", which the kit renamed "Full editor"); new, that line is hidden while its switch is closed, so the case asserts
 * it is drawn in neither mode, enters the paid editor by the dev server's store seam (`window.__store`, main.jsx), and reads
 * leaving it by the store and by "Stop Editing" gone. Every other assertion is kept.
 */
import { test, expect } from '@playwright/test';
import { standsOnCreate } from './support/savedOnCreate.js';

const PAID = {
  user: { id: 'mock-edit-verbs', email: 'cartographer@example.test', user_metadata: {} }, session: { access_token: 'mock-token' },
  tier: 'premium', role: 'user', displayName: 'Cartographer', isFounder: false, needsVerification: false, emailNotifications: true,
};

/**
 * The box's actions where they stand: the box's own list, or the docked row's menu opened. In edit mode the dossier's card (with its
 * bar and its box) begins below edit mode's own panels, and the card clips the box: a reader scrolls the card's head into view first.
 */
async function actions(page) {
  await page.evaluate(() => { const c = document.querySelector('.lk-dossier-card'); if (c) window.scrollTo(0, c.getBoundingClientRect().top + window.scrollY - 8); });
  await page.mouse.move(0, 0); // no pointer resting over a verb, whose hint shows only under it
  const more = page.locator('.lk-dr-row__more[data-part="actions"]');
  if (await more.isVisible()) {
    if (!(await more.evaluate((d) => d.open))) await more.locator('summary').click();
    return page.locator('.lk-dr-row__menu[aria-label="Actions"]'); // RE-AIMED (2026-12-24): under the row in the page's flow, no longer inside its press
  }
  return page.locator('aside.lk-dr .lk-dr__actions');
}

async function savedPage(page, viewport) {
  await page.setViewportSize(viewport);
  await page.addInitScript((a) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch { /* private mode */ } }, PAID);
  await page.goto('/create');
  await page.getByRole('button', { name: /^Forge a town/ }).click();
  await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 40_000 });
  const more = page.locator('.lk-dr-row__more[data-part="actions"]');
  if (await more.isVisible()) await more.locator('summary').click();
  await page.locator('.lk-dr__verbs--draft').filter({ visible: true }).getByRole('button', { name: /^Save to Library$/ }).click();
  await expect(standsOnCreate(page), 'saved: its own page stands on Create').toBeVisible({ timeout: 10_000 });
  const id = await page.evaluate(() => (JSON.parse(localStorage.getItem('dnd_settlement_saves') || '[]')[0] || {}).id);
  expect(id, 'positive control: the town was saved').toBeTruthy();
  await page.goto(`/settlements/${encodeURIComponent(String(id))}`);
  await expect(page.locator('.lk-db')).toBeVisible({ timeout: 15_000 });
  await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 15_000 });
}

for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  // RE-AIMED (EDITOR OUT 1, the chair's ruling of 14:02 UTC on 2026-12-20): old title, "edit mode draws no head strip and its verbs stand in
  // the box, in the ruled order, each reached".
  test(`at ${viewport.width} the store's bit set by force draws no head strip and nothing of the old editor`, async ({ page }) => {
    test.setTimeout(90_000);
    await savedPage(page, viewport);
    // RE-AIMED (unit (A2)): was `(await actions(page)).getByRole('button', { name: /^Edit dossier$/ }).click()`
    await expect((await actions(page)).getByRole('button', { name: /^(Edit dossier|Full editor)$/ }), 'the paid editor\'s line hidden').toHaveCount(0);
    await page.evaluate(() => window.__store.getState().setEditMode(true));
    await expect.poll(() => page.evaluate(() => window.__store.getState().editMode), 'positive control: the store\'s bit is set by force').toBe(true);
    // RE-AIMED (the owner's order of 13:15 UTC, the chair's ruling of 14:02 UTC on 2026-12-20: the old paid editor left the site,
    // EDITOR OUT 1): old, with the bit on the box offered Stop Editing, Mark Canon and the strip's other verbs in the ruled order, and
    // Stop Editing left edit mode; new, with the bit set by force the page draws nothing of the old editor: no Stop Editing, no
    // Mark Canon, no panel of its stack; the box holds the read face's lines, and no phase's chip is drawn.
    const box = await actions(page);
    for (const words of [/^Stop editing$/, /^Mark Canon$/, /^Reset to draft$/, /^Remove narrative$/]) {
      await expect(page.getByRole('button', { name: words }), `${words} not drawn`).toHaveCount(0);
    }
    for (const words of [/Link a Neighbouring Settlement/, /^Edit Names$/, /Make Changes/i]) {
      await expect(page.getByText(words), `${words} not drawn`).toHaveCount(0);
    }
    await expect(box.getByRole('button', { name: /^(Edit dossier|Full editor)$/ }), 'the paid editor\'s line hidden').toHaveCount(0);

    // THE STRIP IS NOT DRAWN: no "Back to list"
    await expect(page.getByRole('button', { name: /Back to list/i })).toHaveCount(0);
    await expect(box.getByRole('button', { name: /Export Image/ }), 'Export Image stays withheld').toHaveCount(0);
    // RE-AIMED (the owner's order of 2026-12-23, "remove the word saved in the black bar"): a town not yet canon draws no phase's chip,
    // in the bar or out of it; the bar's end is the positive control
    await expect(page.locator('.lk-db .lk-db__updated'), 'positive control: the bar\'s end').toBeVisible();
    const chips = await page.evaluate(() => [...document.querySelectorAll('main span')].filter((e) => e.offsetParent && /^(Saved|Draft)$/.test(e.textContent.trim())).length);
    expect(chips, 'no phase\'s chip').toBe(0);
  });
}
