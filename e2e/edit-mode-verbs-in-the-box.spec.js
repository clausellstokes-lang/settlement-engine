/**
 * EDIT MODE'S VERBS IN THE BOX (the twentieth chair's T-51 point 1 (i); DRAFT ACTIONS 6, unit 2b): on a saved settlement's page in edit
 * mode the head strip above the dossier is not drawn, as in read mode. The verbs it carried stand in the bookmarks' box's actions (on a
 * phone, the docked row's "Actions"), in the ruled order, each with its own words and its own handler: Stop Editing first and heaviest;
 * the narrative's verb the box held already; Session Mode where it stands; Export Dossier; the Gallery's verb. Mark Canon (and Reset)
 * live inside the phase badge with their own confirms and cannot reach the box without a change to that file: the badge stands whole on
 * one plain line in the strip's place, its chip printed once on the page. A paid maker's saved town (the mock seam), at 1,440 and 390.
 * Positive controls: the page is in edit mode (the narrative's verb of edit mode stands in the box); Stop Editing, pressed from the
 * box, leaves edit mode (the box offers Edit Dossier again).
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
    await (await actions(page)).getByRole('button', { name: /^Edit dossier$/ }).click();
    const box = await actions(page);
    await expect(box.getByRole('button', { name: /^Narrate with AI/ }), 'positive control: edit mode\'s narrative verb').toBeVisible({ timeout: 10_000 });

    // THE STRIP IS NOT DRAWN IN EDIT MODE: no "Back to list"; no verb of the strip stands outside the box
    await expect(page.getByRole('button', { name: /Back to list/i })).toHaveCount(0);
    for (const words of [/^Stop Editing$/, /^Export Dossier$/, /^Share$/, /^Session mode$/]) {
      const outside = await page.getByRole('button', { name: words }).evaluateAll((els) => els.filter((e) => !e.closest('.lk-dr__actions, .lk-dr-row__menu')).length);
      expect(outside, `${words} outside the box`).toBe(0);
    }

    // EVERY VERB IN THE RULED ORDER, by role and name
    // the lines' own presses (S3): a line's help mark ("?") is no action
    const said = (await box.locator('.lk-dr__act .lk-act__press').allTextContents()).map((s) => s.trim());
    // Mark Canon after the narrative's verb (no Revert to Raw on this unnarrated town): the badge's verb in the box (unit (c))
    const expected = ['Stop Editing', 'Narrate with AI', 'Mark Canon'];
    if (said.includes('Session mode')) expected.push('Session mode');
    expected.push('Export Dossier', 'Share');
    expect(said, 'the box\'s verbs in edit mode, in the ruled order').toEqual(expected);
    for (const words of expected) await expect(box.getByRole('button', { name: words, exact: true })).toBeVisible();
    await expect(box.getByRole('button', { name: /Export Image/ }), 'Export Image stays withheld').toHaveCount(0);

    // MARK CANON IN THE BOX (unit (c), replacing "on its plain line"), with the phase's chip printed once on the page, in the bar
    await expect(box.getByRole('button', { name: /^Mark Canon$/ })).toBeVisible();
    expect(await page.evaluate(() => [...document.querySelectorAll('.lk-db span[title^="In draft:"]')].filter((e) => e.offsetParent).length), 'the chip in the bar').toBe(1);
    const chips = await page.evaluate(() => [...document.querySelectorAll('main span[title^="In draft:"]')].filter((e) => e.offsetParent).length);
    expect(chips, 'the phase\'s chip once').toBe(1);

    // THE GALLERY'S VERB keeps its own state; STOP EDITING keeps its handler
    await box.getByRole('button', { name: 'Share', exact: true }).click();
    // the one word in every state (FRAME WORDS 1, W11): open, it is pressed
    await expect((await actions(page)).getByRole('button', { name: 'Share', exact: true })).toHaveAttribute('aria-pressed', 'true');
    await (await actions(page)).getByRole('button', { name: 'Stop Editing', exact: true }).click();
    await expect((await actions(page)).getByRole('button', { name: /^Edit dossier$/ }), 'positive control: edit mode left').toBeVisible();
    await expect(page.getByRole('button', { name: /^Mark Canon$/ }), 'read mode: the chip alone').toHaveCount(0);
  });
}
