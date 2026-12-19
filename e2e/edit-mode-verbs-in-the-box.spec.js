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
  const more = page.locator('.lk-dr-row__more');
  if (await more.isVisible()) {
    if (!(await more.evaluate((d) => d.open))) await more.locator('summary').click();
    return more.locator('.lk-dr-row__menu');
  }
  return page.locator('aside.lk-dr .lk-dr__actions');
}

async function savedPage(page, viewport) {
  await page.setViewportSize(viewport);
  await page.addInitScript((a) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch { /* private mode */ } }, PAID);
  await page.goto('/create');
  await page.getByRole('button', { name: /^Forge a town/ }).click();
  await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 40_000 });
  const more = page.locator('.lk-dr-row__more');
  if (await more.isVisible()) await more.locator('summary').click();
  await page.locator('.lk-dr__verbs--draft').filter({ visible: true }).getByRole('button', { name: /^Save to Library$/ }).click();
  await expect(page.getByRole('button', { name: /Saved to Library/ })).toBeVisible({ timeout: 10_000 });
  const id = await page.evaluate(() => (JSON.parse(localStorage.getItem('dnd_settlement_saves') || '[]')[0] || {}).id);
  expect(id, 'positive control: the town was saved').toBeTruthy();
  await page.goto(`/settlements/${encodeURIComponent(String(id))}`);
  await expect(page.locator('.lk-db')).toBeVisible({ timeout: 15_000 });
  await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 15_000 });
}

for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  test(`at ${viewport.width} edit mode draws no head strip and its verbs stand in the box, in the ruled order, each reached`, async ({ page }) => {
    test.setTimeout(90_000);
    await savedPage(page, viewport);
    // RE-AIMED (unit (A2)): was `(await actions(page)).getByRole('button', { name: /^Edit dossier$/ }).click()`
    await expect((await actions(page)).getByRole('button', { name: /^(Edit dossier|Full editor)$/ }), 'the paid editor\'s line hidden').toHaveCount(0);
    await page.evaluate(() => window.__store.getState().setEditMode(true));
    const box = await actions(page);
    await expect(box.getByRole('button', { name: /^Stop Editing$/ }), 'positive control: edit mode entered').toBeVisible({ timeout: 10_000 });

    // THE STRIP IS NOT DRAWN IN EDIT MODE: no "Back to list"; no verb of the strip stands outside the box
    await expect(page.getByRole('button', { name: /Back to list/i })).toHaveCount(0);
    for (const words of [/^Stop Editing$/, /^Export dossier$/, /^Share$/, /^Session mode$/]) {
      const outside = await page.getByRole('button', { name: words }).evaluateAll((els) => els.filter((e) => !e.closest('.lk-dr__actions, .lk-dr-row__menu')).length);
      expect(outside, `${words} outside the box`).toBe(0);
    }

    // EVERY VERB IN THE RULED ORDER, by role and name
    // the lines' own presses (S3): a line's help mark ("?") is no action
    const said = (await box.locator('.lk-dr__act .lk-act__press').allTextContents()).map((s) => s.trim());
    // Mark Canon after Stop Editing (no Revert to Raw on this unnarrated town): the badge's verb in the box (unit (c)). The
    // narrative's verb and Export dossier are hidden while purchases are closed; the Gallery's verb is gone (both re-aimed)
    const expected = ['Stop Editing', 'Mark Canon'];
    if (said.includes('Session mode')) expected.push('Session mode');
    expect(said, 'the box\'s verbs in edit mode, in the ruled order').toEqual(expected);
    for (const words of [/^Narrate with AI/, /^Export dossier$/, /^Share$/]) await expect(box.getByRole('button', { name: words }), `${words} not in the box`).toHaveCount(0);
    for (const words of expected) await expect(box.getByRole('button', { name: words, exact: true })).toBeVisible();
    await expect(box.getByRole('button', { name: /Export Image/ }), 'Export Image stays withheld').toHaveCount(0);

    // MARK CANON IN THE BOX (unit (c), replacing "on its plain line"), with the phase's chip printed once on the page, in the bar
    await expect(box.getByRole('button', { name: /^Mark Canon$/ })).toBeVisible();
    expect(await page.evaluate(() => [...document.querySelectorAll('.lk-db span[title^="In draft:"]')].filter((e) => e.offsetParent).length), 'the chip in the bar').toBe(1);
    const chips = await page.evaluate(() => [...document.querySelectorAll('main span[title^="In draft:"]')].filter((e) => e.offsetParent).length);
    expect(chips, 'the phase\'s chip once').toBe(1);

    // THE GALLERY'S VERB: none in the box (re-aimed: was "keeps its own state", pressed when open); STOP EDITING keeps its handler
    await expect((await actions(page)).getByRole('button', { name: 'Share', exact: true })).toHaveCount(0);
    await (await actions(page)).getByRole('button', { name: 'Stop Editing', exact: true }).click();
    // RE-AIMED (unit (A2)): was `expect(... { name: /^Edit dossier$/ }, 'positive control: edit mode left').toBeVisible()`
    await expect.poll(() => page.evaluate(() => window.__store.getState().editMode), 'positive control: edit mode left').toBe(false);
    await expect((await actions(page)).getByRole('button', { name: /^Stop Editing$/ }), 'edit mode left: no Stop Editing').toHaveCount(0);
    await expect((await actions(page)).getByRole('button', { name: /^(Edit dossier|Full editor)$/ }), 'the paid editor\'s line hidden').toHaveCount(0);
    await expect(page.getByRole('button', { name: /^Mark Canon$/ }), 'read mode: the chip alone').toHaveCount(0);
  });
}
