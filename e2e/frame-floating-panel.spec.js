/**
 * THE FLOATING PANEL, IN A REAL BROWSER (FIRST SCREEN 1, unit 1, the twentieth chair, 2026-12-14), RE-AIMED BY FIRST SCREEN 2 TO
 * THE OWNER'S FORM OF T-26 point 2, where the opening over the page and the column of the frame's whole width on the maker's page
 * are STRUCK. WHAT STANDS, held here: A PAGE WITH NOTHING TO SHOW (a signed-out visitor's draft) KEEPS NO MARGIN, its column the
 * frame's whole width; on the maker's page THE PANEL AT REST COVERS NO LETTER of the page, and IT IS PINNED UNDER THE SITE'S HEADER
 * as the page scrolls. The bookmarks' own form: e2e/dossier-bookmarks.spec.js. The real app through the repository's own browser
 * seam: the e2e dev server's local data, a signed-in free account by the mock key (flow-c's way) for the maker's page.
 */
import { test, expect } from '@playwright/test';
import { standsOnCreate } from './support/savedOnCreate.js';

const MOCK_FREE_AUTH = {
  user: { id: 'mock-free-e2e', email: 'wanderer@example.test', user_metadata: {} },
  session: { access_token: 'mock-token' },
  tier: 'free', role: 'user', displayName: 'Wanderer', isFounder: false, needsVerification: false, emailNotifications: true,
};
const SAVES_KEY = 'dnd_settlement_saves';
const WIDTHS = [1366, 1920];

/** The frame's and the column's boxes, and every letter of the column under the panel or its ribbon as they stand at rest. */
function measure() {
  const box = (sel) => { const el = document.querySelector(sel); if (!el) return null; const b = el.getBoundingClientRect(); return { left: b.left, width: b.width }; };
  const covers = [];
  const drawn = [...document.querySelectorAll('.lk-dr > details > summary, .lk-dr__body')]
    .filter((el) => getComputedStyle(el).display !== 'none' && el.getBoundingClientRect().width > 0).map((el) => el.getBoundingClientRect());
  const walk = document.createTreeWalker(document.querySelector('.lk-sl-column'), NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    if (!n.textContent.trim()) continue;
    const range = document.createRange();
    range.selectNodeContents(n);
    for (const q of range.getClientRects()) {
      for (const R of drawn) {
        const x = Math.min(R.right, q.right) - Math.max(R.left, q.left);
        const y = Math.min(R.bottom, q.bottom) - Math.max(R.top, q.top);
        if (x > 0 && y > 0) covers.push(n.textContent.trim().slice(0, 24));
      }
    }
  }
  return { frame: box('.lk-dr-frame'), column: box('.lk-sl-column'), covers };
}

async function check(page, face, faults, whole = true) {
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 900 });
    await page.waitForTimeout(500);
    const { frame, column, covers } = await page.evaluate(measure);
    if (!frame || !column) { faults.push(`${face} ${width}: no frame`); continue; }
    if (whole && (Math.abs(column.left - frame.left) > 1 || Math.abs(column.width - frame.width) > 1)) {
      faults.push(`${face} ${width}: the column ${Math.round(column.left)}+${Math.round(column.width)} in the frame ${Math.round(frame.left)}+${Math.round(frame.width)}`);
    }
    if (covers.length) faults.push(`${face} ${width}: under the panel at rest: ${covers.join('; ')}`);
  }
}

test.describe('NOTHING TO SHOW, NO MARGIN; THE PANEL AT REST OVER NO LETTER, PINNED UNDER THE HEADER', () => {
  test.beforeEach(async ({}, testInfo) => {
    test.skip(testInfo.project.name === 'mobile-safari', 'the widths are set by the case itself');
    test.setTimeout(120_000);
  });

  test('a signed-out visitor\'s draft', async ({ page }) => {
    await page.goto('/create');
    // RE-AIMED (CURES BROWSER 3), as e2e/draft-actions-box.spec.js was: signed out the forge is the one gold button "Forge a
    // settlement" (CURES LOOK 3, unit (27)); a member's forge reads "Forge a town"
    await page.getByRole('button', { name: 'Forge a settlement', exact: true }).click();
    await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 40_000 });
    await expect(page.locator('.lk-dr-frame')).toHaveCount(1);
    const faults = [];
    await check(page, 'the visitor\'s draft', faults);
    expect(faults).toEqual([]);
  });

  test('the maker\'s saved page', async ({ page }) => {
    await page.addInitScript((auth) => {
      try { localStorage.setItem('settlement_mock_auth', JSON.stringify(auth)); } catch { /* private mode */ }
    }, MOCK_FREE_AUTH);
    await page.goto('/create');
    await page.getByRole('button', { name: /^Forge a town/ }).click();
    // THE SAVE STANDS AMONG THE BOOKMARKS' ACTIONS (DRAFT ACTIONS 1, T-35 point 2 (c)): in the box, or under the docked row's
    // "Actions" where the box does not stand.
    await expect(page.locator('.lk-dr__verbs--draft')).toHaveCount(1, { timeout: 40_000 });
    if (await page.locator('.lk-dr-row__more[data-part="actions"]').isVisible()) await page.locator('.lk-dr-row__more[data-part="actions"] > summary').click();
    const save = page.locator('.lk-dr__verbs--draft').getByRole('button', { name: /^Save to Library$/ });
    await expect(save).toBeVisible({ timeout: 40_000 });
    await save.click();
    await expect(standsOnCreate(page), 'saved: its own page stands on Create').toBeVisible({ timeout: 10_000 });
    const id = await page.evaluate((key) => String(JSON.parse(localStorage.getItem(key) || '[]')[0]?.id ?? ''), SAVES_KEY);
    expect(id).toBeTruthy();
    await page.goto(`/settlements/${encodeURIComponent(id)}`);
    await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 30_000 });
    await expect(page.locator('.lk-dr-frame')).toHaveCount(1);
    await expect(page.locator('aside.lk-dr')).toHaveCount(1);
    const faults = [];
    await check(page, 'the maker\'s page', faults, false);
    // THE PANEL IS PINNED UNDER THE SITE'S HEADER: open at rest; with the scroll it rises from its line and stays 48 px under the header's foot.
    await page.setViewportSize({ width: 1366, height: 768 });
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(page.locator('.lk-dr > details')).toHaveJSProperty('open', true);
    // its spot is its own top at scroll 0 (RE-AIMED BY CURES REDS 1: DOSSIER GROUND 9, unit C3 (iii), the twenty-first chair's ruling
    // C3, set the spot on the search line's rule, as e2e/bookmarks-one-spot.spec.js reads it; it replaced the dark bar's foot of
    // X-2 point 3 (b)). RE-AIMED 2026-12-25 (the owner's word, last-checks): it opens on the search line's line, rises with the first scroll and finds its place there
    const dock = await page.evaluate(() => document.querySelector('.lk-dr').getBoundingClientRect().top);
    await page.evaluate(() => window.scrollTo(0, 700));
    await page.waitForTimeout(400);
    const placed = () => page.evaluate(() => ({ top: document.querySelector('.lk-dr').getBoundingClientRect().top, head: document.querySelector('header').getBoundingClientRect().bottom }));
    const [first, further] = [await placed(), await page.evaluate(() => window.scrollTo(0, 1100)).then(() => page.waitForTimeout(400)).then(placed)];
    if (first.top > dock) faults.push(`the panel scrolled 700: its top ${Math.round(first.top)}, under its spot at rest ${Math.round(dock)}`);
    if (Math.abs(first.top - (first.head + 48)) > 1) faults.push(`the panel scrolled 700: its top ${Math.round(first.top)}, the header's foot ${Math.round(first.head)}`);
    if (Math.abs(further.top - first.top) > 1) faults.push(`the panel scrolled on: its top ${Math.round(further.top)}, before ${Math.round(first.top)}`);
    expect(faults).toEqual([]);
  });
});
