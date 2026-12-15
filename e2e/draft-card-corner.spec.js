/**
 * THE CARD OF NEXT STEPS AT THE OPPOSITE CORNER (DRAFT ACTIONS 3, unit 3; the chair's T-44 point 2 (d), the owner's to strike):
 * WITH THE BOOKMARKS AT THE RIGHT the card stands at the window's lower LEFT corner, so that it never lies under the box; with them
 * at the left it stands where it stands (the lower right). Its size, its words, its step and its height above the window's foot do
 * not move; a card the reader has dragged keeps the reader's place. At a phone's width the card is not the corner card and stands
 * as it stands, whatever the setting.
 *
 * Measured on a made draft (Create), a signed-in free maker, at 1,280, 1,440 and 1,920, scrolled to the head and to the middle,
 * and at 390. Positive controls: with the setting at the right the box stands at the sheet's right at the head; the card is found
 * and drawn. The card's words are compared with the town's name in its headline masked (each forge makes another town).
 */
import { test, expect } from '@playwright/test';

const FREE = {
  user: { id: 'mock-card-corner', email: 'maker@example.test', user_metadata: {} }, session: { access_token: 'mock-token' },
  tier: 'free', role: 'user', displayName: 'Maker', isFounder: false, needsVerification: false, emailNotifications: true,
};
const DESKS = [[1280, 800], [1440, 900], [1920, 1080]];
const PHONE = [390, 844];
const coach = (page) => page.getByRole('region', { name: 'What is next for this dossier' });

async function madeDraft(page, [width, height], side) {
  await page.setViewportSize({ width, height });
  await page.addInitScript((a) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch { /* private mode */ } }, FREE);
  if (side === 'right') {
    await page.goto('/account?section=preferences');
    await page.getByRole('radio', { name: 'Right side' }).check();
  }
  await page.goto('/create');
  await page.getByRole('button', { name: /^Forge a town/ }).click();
  await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 40_000 });
  await expect(coach(page)).toBeVisible({ timeout: 10_000 });
  await page.waitForTimeout(400);
}
const rect = (loc) => loc.evaluate((el) => { const b = el.getBoundingClientRect(); return { left: b.left, right: b.right, top: b.top, bottom: b.bottom, width: b.width, height: b.height }; });
const meets = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

/** The card's place, size and words, and the box's place where it stands, at the head and at the middle of the page. */
async function measure(page) {
  const out = [];
  for (const at of ['head', 'middle']) {
    await page.evaluate((w) => window.scrollTo(0, w === 'head' ? 0 : Math.round(document.documentElement.scrollHeight / 2)), at);
    await page.waitForTimeout(400);
    const card = await rect(coach(page));
    const box = page.locator('aside.lk-dr');
    const boxShown = (await box.count()) === 1 && await box.isVisible();
    out.push({
      at, card, vw: await page.evaluate(() => window.innerWidth),
      // the card's words, the town's name in its headline masked (each forge makes another town)
      words: (await coach(page).innerText()).trim().replace(/^.* is ready\.$/m, '(the town) is ready.'),
      box: boxShown ? await rect(box) : null,
      sheet: await rect(page.locator('.lk-sheet-place').first()),
    });
  }
  return out;
}

test.describe('THE CARD OF NEXT STEPS AT THE OPPOSITE CORNER', () => {
  for (const desk of DESKS) {
    test(`at ${desk[0]}: with the bookmarks at the right the card stands at the lower left, clear of the box; at the left, as it stands`, async ({ browser }) => {
      const left = await browser.newPage();
      await madeDraft(left, desk, 'left');
      const L = await measure(left);
      await left.close();
      const right = await browser.newPage();
      await madeDraft(right, desk, 'right');
      const R = await measure(right);
      await right.close();
      const faults = [];
      for (let i = 0; i < L.length; i += 1) {
        const l = L[i]; const r = R[i]; const where = `${desk[0]}@${l.at}`;
        const corner = l.vw - l.card.right;
        // positive controls: the card is drawn; at the right the box stands at the sheet's right
        if (!(l.card.width > 0 && r.card.width > 0)) faults.push(`${where}: no card drawn`);
        if (l.at === 'head' && (!r.box || r.box.left < r.sheet.right - 1)) faults.push(`${where}: the box does not stand at the sheet's right`);
        // the left setting: the card where it stands today, at the lower right
        if (!(corner > 0 && corner < 64)) faults.push(`${where}: at the left setting the card is not at the right corner (${corner})`);
        // the right setting: the card at the lower left, at the same distance from the window's edge, and clear of the box
        if (Math.abs(r.card.left - corner) > 1) faults.push(`${where}: at the right setting the card's left edge is ${r.card.left}, not ${corner}`);
        if (r.box && meets(r.card, r.box)) faults.push(`${where}: the card lies under the box`);
        // nothing else of the card moves: its height above the foot, its size, its words
        if (Math.abs(r.card.bottom - l.card.bottom) > 1) faults.push(`${where}: the card's foot moved (${l.card.bottom} -> ${r.card.bottom})`);
        if (Math.abs(r.card.width - l.card.width) > 1 || Math.abs(r.card.height - l.card.height) > 1) faults.push(`${where}: the card's size moved`);
        if (r.words !== l.words) faults.push(`${where}: the card's words moved`);
      }
      expect(faults).toEqual([]);
    });
  }

  test('at 390: the card stands as it stands, whatever the setting', async ({ browser }) => {
    const left = await browser.newPage();
    await madeDraft(left, PHONE, 'left');
    const L = await measure(left);
    await left.close();
    const right = await browser.newPage();
    await madeDraft(right, PHONE, 'right');
    const R = await measure(right);
    await right.close();
    for (let i = 0; i < L.length; i += 1) {
      expect(R[i].card.width).toBeGreaterThan(0);
      expect(Math.abs(R[i].card.left - L[i].card.left)).toBeLessThanOrEqual(1);
      expect(Math.abs(R[i].card.width - L[i].card.width)).toBeLessThanOrEqual(1);
      expect(R[i].words).toBe(L[i].words);
    }
  });
});
