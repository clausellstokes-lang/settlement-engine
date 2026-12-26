/**
 * A QUESTION BEFORE AN ACT IS ASKED IN PLACE (POP-UPS 1, unit (2); the owner's order of 13:01 UTC on 2026-12-20, "the only pop
 * up in the whole site is now just the sign in", and the plan's line (2): the line pressed becomes the question in its place,
 * with its two answers). On the maker's own saved town, at 1440 by 900 (the bookmark's box) and at 820 by 1180 (the docked
 * row's "Actions"): the editing page's Cancel with a field changed asks "Leave this page?", and an enhanced town's "Remove
 * enhancement" asks "Remove the enhancement?", each where its line stood in "Actions"; no layer stands above the page (no dialog,
 * nothing modal, and the point at the question's centre is the question's own); the answers keep their words and their acts.
 * Another reader: tests/ui/questionsInPlace.test.jsx.
 */
import { test, expect } from '@playwright/test';
import { standsOnCreate } from './support/savedOnCreate.js';

const MAKER = {
  user: { id: 'mock-questions', email: 'cartographer@example.test', user_metadata: {} }, session: { access_token: 'mock-token' },
  tier: 'premium', role: 'user', displayName: 'Cartographer', isFounder: false, needsVerification: false, emailNotifications: true,
};
const DESK = { width: 1440, height: 900 };
const TABLET = { width: 820, height: 1180 };

/** The bookmark's actions where they stand: the box's own list, or the docked row's menu opened. */
// THE CHAIR'S CURE 5 (R2): below 80rem the docked row's "Actions" menu holds the actions (the phone's and the tablet's menu, not a
// pop-up), and a question asked there stands in it; at 820 there is no falling back to the box.
async function actions(page) {
  await page.mouse.move(0, 0);
  const more = page.locator('.lk-dr-row__more[data-part="actions"]');
  if ((page.viewportSize()?.width ?? 1440) < 1280) await expect(more, 'below 80rem the docked row\'s "Actions" stands').toBeVisible();
  if (await more.isVisible()) {
    if (!(await more.evaluate((d) => d.open))) await more.locator('summary').click();
    return page.locator('.lk-dr-row__menu[aria-label="Actions"]'); // RE-AIMED (2026-12-24): under the row in the page's flow, no longer inside its press
  }
  return page.locator('aside.lk-dr .lk-dr__actions');
}
async function forgeAndKeep(page, viewport) {
  await page.setViewportSize(viewport);
  await page.addInitScript((a) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch { /* private mode */ } }, MAKER);
  await page.goto('/create');
  await page.getByRole('button', { name: /^Forge a town/ }).click();
  await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 60_000 });
  const more = page.locator('.lk-dr-row__more[data-part="actions"]');
  if (await more.isVisible()) await more.locator('summary').click();
  await page.locator('.lk-dr__verbs--draft').filter({ visible: true }).getByRole('button', { name: /^Save to Library$/ }).click();
  await expect(standsOnCreate(page), 'saved: its own page stands on Create').toBeVisible({ timeout: 15_000 });
  const id = await page.evaluate(() => (JSON.parse(localStorage.getItem('dnd_settlement_saves') || '[]')[0] || {}).id);
  expect(id, 'positive control: the town was saved').toBeTruthy();
  await page.goto(`/settlements/${encodeURIComponent(String(id))}`);
  await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 30_000 });
}
/** No layer above the page, and the question is what stands at its own centre. */
async function askedInPlace(page, where) {
  expect(await page.locator('[role="dialog"], [role="alertdialog"], [aria-modal]').count(), 'no dialog, nothing modal').toBe(0);
  const q = where.locator('[data-question]');
  await expect(q).toBeVisible();
  if ((page.viewportSize()?.width ?? 1440) < 1280) {
    expect(await q.evaluate((el) => !!el.closest('.lk-dr-row__menu[aria-label="Actions"]')), 'below 80rem the question stands in the row\'s "Actions" menu').toBe(true);
  }
  expect(await q.evaluate((el) => { const r = el.getBoundingClientRect(); const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!top && el.contains(top); }),
    'the point at the question\'s centre is the question\'s own').toBe(true);
  return q;
}
const said = (q) => q.evaluate((el) => { const out = []; const w = document.createTreeWalker(el, 4); for (let n = w.nextNode(); n; n = w.nextNode()) out.push(n.nodeValue); return out.join(' ').replace(/\s+/g, ' ').trim(); });

for (const viewport of [DESK, TABLET]) {
  test(`at ${viewport.width} by ${viewport.height}: the editing page's "Leave this page?" stands in the Cancel line's place, no layer`, async ({ page }) => {
    test.setTimeout(240_000);
    await forgeAndKeep(page, viewport);
    // by the keyboard: at 820 the docked row may stand over the first quill
    await page.locator('button.ek-mark--quill').filter({ visible: true }).first().focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('[data-edit-kit-page]')).toBeVisible({ timeout: 15_000 });
    const field = page.locator('[data-edit-kit-page] [contenteditable="true"]').first();
    await field.click();
    await page.keyboard.type(' changed');
    let where = await actions(page);
    await where.getByRole('button', { name: 'Cancel', exact: true }).click();
    const q = await askedInPlace(page, where);
    expect(await said(q)).toBe('Leave this page? Your changes are not saved and will be lost. Keep editing Discard changes');
    await expect(q.getByRole('button', { name: 'Keep editing' })).toBeFocused();
    await q.getByRole('button', { name: 'Keep editing' }).click();
    await expect(page.locator('[data-edit-kit-page]')).toBeVisible();
    where = await actions(page);
    await where.getByRole('button', { name: 'Cancel', exact: true }).click();
    await (await askedInPlace(page, where)).getByRole('button', { name: 'Discard changes' }).click();
    await expect(page.locator('[data-edit-kit-page]')).toHaveCount(0);
  });

  test(`at ${viewport.width} by ${viewport.height}: a narrated town's "Remove the enhancement?" stands in its line's place, no layer`, async ({ page }) => {
    test.setTimeout(240_000);
    await forgeAndKeep(page, viewport);
    await page.evaluate(() => window.__store.setState({ aiSettlement: { narrated: true } }));
    const where = await actions(page);
    const line = where.getByRole('button', { name: /^Remove enhancement/ });
    await expect(line, 'positive control: the line stands').toBeVisible();
    await line.click();
    const q = await askedInPlace(page, where);
    // RE-AIMED (2026-12-26, the owner's order): "Enhance again" asks nothing in the bookmark any more, it opens the page "Enhancement"; the line that asks is "Remove enhancement"
    expect(await said(q)).toBe('Remove the enhancement? The enhanced text and the Guidance page are deleted; the simulated text stays. This cannot be undone. Cancel Remove enhancement');
    await expect(q.getByRole('button', { name: 'Cancel', exact: true })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(where.locator('[data-question]')).toHaveCount(0);
    await expect(where.getByRole('button', { name: /^Remove enhancement/ })).toBeVisible();
  });
}

// THE CHAIR'S CURE 1 (its second read of 5125390a, 21:17 UTC on 2026-12-20; cure 4's browser case): "Actions" folded through the
// device's memory (`sf:dossier:folds`), Back with a change shows the question with the mark on "Keep editing"; folded again and
// Back again, the question is shown and takes the mark again.
test('at 1440 by 900, "Actions" folded: every Back opens it again and puts the mark on "Keep editing"', async ({ page }) => {
  test.setTimeout(240_000);
  await forgeAndKeep(page, DESK);
  await page.evaluate(() => localStorage.setItem('sf:dossier:folds', 'actions'));
  await page.reload();
  await expect(page.locator('button.ek-mark--quill').filter({ visible: true }).first(), 'positive control: the maker\'s page with its quills').toBeVisible({ timeout: 30_000 });
  await page.locator('button.ek-mark--quill').filter({ visible: true }).first().focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-edit-kit-page]')).toBeVisible({ timeout: 15_000 });
  const field = page.locator('[data-edit-kit-page] [contenteditable="true"]').first();
  await field.click();
  await page.keyboard.type(' changed');
  // the editing page's Save and Cancel are the actions now; "Actions" stands folded by the device's memory
  const head = page.locator('aside.lk-dr details[data-part="actions"]');
  await expect(head, 'positive control: "Actions" folded by the device\'s memory').toHaveJSProperty('open', false);
  const keep = page.locator('aside.lk-dr [data-question]').getByRole('button', { name: 'Keep editing' });
  for (const round of ['first', 'second']) {
    await page.evaluate(() => window.history.back());
    await expect(keep, `${round} Back: the question shown`).toBeVisible();
    await expect(head, `${round} Back: "Actions" open`).toHaveJSProperty('open', true);
    await expect(keep, `${round} Back: the mark on "Keep editing"`).toBeFocused();
    await head.locator('summary').click();
    await expect(head).toHaveJSProperty('open', false);
    await field.click();
  }
});

// THE SECOND READ'S CURE 13 (POP-UPS 3): at the page's end the bookmark's box stays in sight, a question standing in it too (the box
// faded there until the owner's order of 2026-12-23). Raised by the pointer, then the page scrolled to its end: the question is seen.
test('at 1440 by 900, scrolled to the page\'s end: the question in the box stays in sight', async ({ page }) => {
  test.setTimeout(240_000);
  await forgeAndKeep(page, DESK);
  await page.locator('button.ek-mark--quill').filter({ visible: true }).first().click();
  await expect(page.locator('[data-edit-kit-page]')).toBeVisible({ timeout: 15_000 });
  await page.locator('[data-edit-kit-page] [contenteditable="true"]').first().click();
  await page.keyboard.type(' changed');
  await page.locator('aside.lk-dr').getByRole('button', { name: 'Cancel', exact: true }).click();
  const q = page.locator('aside.lk-dr [data-question]');
  await expect(q).toHaveCount(1);
  await page.mouse.move(700, 300);
  await page.mouse.wheel(0, 20000);
  await expect.poll(() => page.evaluate(() => window.scrollY >= document.documentElement.scrollHeight - innerHeight - 1), 'positive control: at the page\'s end').toBe(true);
  await page.waitForTimeout(500);
  expect(await q.evaluate((el) => getComputedStyle(el.closest('.lk-dr')).opacity), 'the box not faded').toBe('1');
  await askedInPlace(page, page.locator('aside.lk-dr'));
});
